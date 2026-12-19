from __future__ import annotations

import hashlib
import io
import json
import os
import re
import secrets
import shutil
import tempfile
import threading
import time
import unicodedata
from datetime import datetime
from functools import wraps
from pathlib import Path

from flask import Flask, abort, jsonify, render_template, request, send_file, session
from werkzeug.middleware.proxy_fix import ProxyFix
from werkzeug.security import check_password_hash, generate_password_hash

from catalogue_seed import build_seed_products
from pricing import (
    CATEGORIES,
    CATEGORY_BY_ID,
    calculate_price_options,
    infer_pricing_type,
    normalize_unit,
    validate_pricing_config,
)

ROOT = Path(__file__).resolve().parent
DATA = ROOT / "data"
BACKUPS = ROOT / "backups"
CATALOGUE_VERSION = 3
IS_VERCEL = bool(os.environ.get("VERCEL"))
DATABASE_URL = (
    os.environ.get("DATABASE_URL")
    or os.environ.get("POSTGRES_URL")
    or os.environ.get("POSTGRES_URL_NON_POOLING")
)
RUNTIME_DATA = (Path(tempfile.gettempdir()) / "arasu-maligai") if (IS_VERCEL and not DATABASE_URL) else DATA
if not DATABASE_URL:
    RUNTIME_DATA.mkdir(parents=True, exist_ok=True)
    if not IS_VERCEL:
        BACKUPS.mkdir(exist_ok=True)


def _derive_secret_key() -> str:
    env_secret = os.environ.get("ARASU_SECRET_KEY")
    if env_secret:
        return env_secret
    if DATABASE_URL:
        return hashlib.sha256((DATABASE_URL + "|ARASU_MALIGAI_SESSION").encode()).hexdigest()
    if IS_VERCEL:
        seed_parts = [
            os.environ.get("VERCEL_PROJECT_ID", ""),
            os.environ.get("VERCEL_GIT_REPO_ID", ""),
            str(ROOT),
        ]
        try:
            seed_parts.append((DATA / "settings.json").read_text(encoding="utf-8"))
        except OSError:
            pass
        return hashlib.sha256(("||".join(seed_parts) + "|ARASU_MALIGAI_VERCEL").encode()).hexdigest()
    secret_file = DATA / ".secret_key"
    try:
        if secret_file.exists():
            stored = secret_file.read_text(encoding="utf-8").strip()
            if stored:
                return stored
        generated = secrets.token_hex(32)
        secret_file.write_text(generated, encoding="utf-8")
        return generated
    except OSError:
        return secrets.token_hex(32)


app = Flask(__name__, static_folder="public/static", static_url_path="/static")
app.wsgi_app = ProxyFix(app.wsgi_app, x_for=1, x_proto=1, x_host=1)
app.secret_key = _derive_secret_key()
app.config.update(
    SESSION_COOKIE_HTTPONLY=True,
    SESSION_COOKIE_SAMESITE="Lax",
    SESSION_COOKIE_SECURE=os.environ.get("VERCEL_ENV") in ("production", "preview"),
)
FILES = {
    "products": RUNTIME_DATA / "products.json",
    "settings": RUNTIME_DATA / "settings.json",
    "stats": RUNTIME_DATA / "search_stats.json",
    "categories": RUNTIME_DATA / "categories.json",
}
SEED_FILES = {
    "products": DATA / "products.json",
    "settings": DATA / "settings.json",
    "stats": DATA / "search_stats.json",
    "categories": DATA / "categories.json",
}
_DB_READY = False
_DB_LOCK = threading.Lock()
_FILE_LOCK = threading.Lock()


def now() -> str:
    return datetime.now().astimezone().isoformat(timespec="seconds")


def atomic_write(path: Path, value):
    with _FILE_LOCK:
        path.parent.mkdir(parents=True, exist_ok=True)
        fd, tmp = tempfile.mkstemp(dir=path.parent, suffix=".tmp")
        try:
            with os.fdopen(fd, "w", encoding="utf-8") as f:
                json.dump(value, f, ensure_ascii=False, indent=2)
                f.flush()
                os.fsync(f.fileno())
            os.replace(tmp, path)
        finally:
            if os.path.exists(tmp):
                os.unlink(tmp)


def _load_json_file(path: Path, fallback):
    try:
        with path.open(encoding="utf-8") as f:
            return json.load(f)
    except (OSError, ValueError):
        return fallback


def read_json(key, fallback):
    if DATABASE_URL:
        try:
            return _db_read(key, fallback)
        except Exception:
            if not IS_VERCEL and FILES[key].exists():
                return _load_json_file(FILES[key], fallback)
            raise
    if FILES[key].exists():
        return _load_json_file(FILES[key], fallback)
    if SEED_FILES[key].exists():
        return _load_json_file(SEED_FILES[key], fallback)
    return fallback


def _db_connect():
    import psycopg

    return psycopg.connect(DATABASE_URL, connect_timeout=8)


def _default_settings() -> dict:
    return {
        "store_name": "ARASU MALIGAI",
        "password_hash": generate_password_hash("1234"),
        "currency": "INR",
        "catalogue_version": CATALOGUE_VERSION,
    }


def _seed_value(key, fallback):
    if SEED_FILES[key].exists():
        return _load_json_file(SEED_FILES[key], fallback)
    return _load_json_file(FILES[key], fallback)


def _norm_key(s) -> str:
    return "".join(
        ch
        for ch in unicodedata.normalize("NFKC", str(s)).casefold().strip()
        if unicodedata.category(ch)[0] in ("L", "M", "N")
    )


def _merge_missing_seed_products(existing_rows: list[dict], stamp: str) -> tuple[list[dict], int]:
    merged = list(existing_rows)
    existing_ids = {str(p.get("id")) for p in merged if p.get("id")}
    existing_keys = {
        (
            p.get("category_id"),
            _norm_key(p.get("name_en", "")),
            _norm_key(p.get("name_ta", "")),
            float(p.get("base_quantity") or 0),
            normalize_unit(p.get("base_unit")),
        )
        for p in merged
    }
    added = 0
    for item in build_seed_products(stamp):
        key = (
            item.get("category_id"),
            _norm_key(item.get("name_en", "")),
            _norm_key(item.get("name_ta", "")),
            float(item.get("base_quantity") or 0),
            normalize_unit(item.get("base_unit")),
        )
        if item["id"] in existing_ids or key in existing_keys:
            continue
        merged.append(item)
        existing_ids.add(item["id"])
        existing_keys.add(key)
        added += 1
    return merged, added


def _db_ensure():
    global _DB_READY
    if _DB_READY:
        return
    with _DB_LOCK:
        if _DB_READY:
            return
        from psycopg.types.json import Jsonb

        defaults = {
            "products": [],
            "settings": _default_settings(),
            "stats": {"search_counts": {}},
            "categories": CATEGORIES,
        }
        with _db_connect() as conn:
            conn.execute("SELECT pg_advisory_xact_lock(72819402)")
            conn.execute(
                "CREATE TABLE IF NOT EXISTS arasu_app_data (key TEXT PRIMARY KEY, value JSONB NOT NULL, updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW())"
            )
            conn.execute(
                "CREATE TABLE IF NOT EXISTS arasu_product_backups (id BIGSERIAL PRIMARY KEY, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), value JSONB NOT NULL)"
            )
            for key in FILES:
                value = _seed_value(key, defaults[key])
                if key == "products" and not value:
                    value = build_seed_products(now())
                if key == "categories":
                    value = CATEGORIES
                if key == "settings" and (not isinstance(value, dict) or not value.get("password_hash")):
                    value = defaults["settings"]
                conn.execute(
                    "INSERT INTO arasu_app_data (key,value) VALUES (%s,%s) ON CONFLICT (key) DO NOTHING",
                    (key, Jsonb(value)),
                )
            conn.execute(
                "INSERT INTO arasu_app_data (key,value,updated_at) VALUES ('categories',%s,NOW()) ON CONFLICT (key) DO UPDATE SET value=EXCLUDED.value,updated_at=NOW()",
                (Jsonb(CATEGORIES),),
            )

            settings_row = conn.execute("SELECT value FROM arasu_app_data WHERE key='settings'").fetchone()
            settings_val = dict(settings_row[0]) if settings_row and isinstance(settings_row[0], dict) else _default_settings()
            current_ver = int(settings_val.get("catalogue_version", 1))
            if current_ver < 2:
                # Safe one-time migration from temporary sample products (v1) to official catalogue (v2).
                old_products = conn.execute("SELECT value FROM arasu_app_data WHERE key='products'").fetchone()
                if old_products:
                    conn.execute("INSERT INTO arasu_product_backups (value) VALUES (%s)", (Jsonb(old_products[0]),))
                new_products = build_seed_products(now())
                settings_val["catalogue_version"] = CATALOGUE_VERSION
                conn.execute(
                    "INSERT INTO arasu_app_data (key,value,updated_at) VALUES ('products',%s,NOW()) ON CONFLICT (key) DO UPDATE SET value=EXCLUDED.value,updated_at=NOW()",
                    (Jsonb(new_products),),
                )
                conn.execute(
                    "INSERT INTO arasu_app_data (key,value,updated_at) VALUES ('stats',%s,NOW()) ON CONFLICT (key) DO UPDATE SET value=EXCLUDED.value,updated_at=NOW()",
                    (Jsonb({"search_counts": {}}),),
                )
                conn.execute(
                    "INSERT INTO arasu_app_data (key,value,updated_at) VALUES ('categories',%s,NOW()) ON CONFLICT (key) DO UPDATE SET value=EXCLUDED.value,updated_at=NOW()",
                    (Jsonb(CATEGORIES),),
                )
                conn.execute(
                    "INSERT INTO arasu_app_data (key,value,updated_at) VALUES ('settings',%s,NOW()) ON CONFLICT (key) DO UPDATE SET value=EXCLUDED.value,updated_at=NOW()",
                    (Jsonb(settings_val),),
                )
            elif current_ver < CATALOGUE_VERSION:
                # Non-destructive additive sync: keep all existing products/prices/history and append new catalogue items.
                old_products = conn.execute("SELECT value FROM arasu_app_data WHERE key='products'").fetchone()
                existing_rows = list(old_products[0]) if old_products and isinstance(old_products[0], list) else []
                merged, added = _merge_missing_seed_products(existing_rows, now())
                if added > 0 and old_products:
                    conn.execute("INSERT INTO arasu_product_backups (value) VALUES (%s)", (Jsonb(old_products[0]),))
                    conn.execute(
                        "INSERT INTO arasu_app_data (key,value,updated_at) VALUES ('products',%s,NOW()) ON CONFLICT (key) DO UPDATE SET value=EXCLUDED.value,updated_at=NOW()",
                        (Jsonb(merged),),
                    )
                settings_val["catalogue_version"] = CATALOGUE_VERSION
                conn.execute(
                    "INSERT INTO arasu_app_data (key,value,updated_at) VALUES ('settings',%s,NOW()) ON CONFLICT (key) DO UPDATE SET value=EXCLUDED.value,updated_at=NOW()",
                    (Jsonb(settings_val),),
                )
        _DB_READY = True


def _db_read(key, fallback):
    _db_ensure()
    with _db_connect() as conn:
        row = conn.execute("SELECT value FROM arasu_app_data WHERE key=%s", (key,)).fetchone()
    value = row[0] if row else fallback
    if not IS_VERCEL and not FILES[key].exists():
        atomic_write(FILES[key], value)
    return value


def write_json(key, value):
    if DATABASE_URL:
        from psycopg.types.json import Jsonb

        _db_ensure()
        with _db_connect() as conn:
            if key == "products":
                old = conn.execute("SELECT value FROM arasu_app_data WHERE key='products'").fetchone()
                if old:
                    conn.execute("INSERT INTO arasu_product_backups (value) VALUES (%s)", (Jsonb(old[0]),))
            conn.execute(
                "INSERT INTO arasu_app_data (key,value,updated_at) VALUES (%s,%s,NOW()) ON CONFLICT (key) DO UPDATE SET value=EXCLUDED.value,updated_at=NOW()",
                (key, Jsonb(value)),
            )
        if not IS_VERCEL:
            atomic_write(FILES[key], value)
        return
    atomic_write(FILES[key], value)


def write_products(rows):
    if DATABASE_URL:
        write_json("products", rows)
        return
    if not IS_VERCEL and FILES["products"].exists():
        stamp = datetime.now().strftime("%Y%m%d-%H%M%S-%f")
        shutil.copy2(FILES["products"], BACKUPS / f"products-{stamp}.json")
    write_json("products", rows)


def init_data():
    if DATABASE_URL:
        return

    existing_cats = _load_json_file(FILES["categories"], None)
    if existing_cats != CATEGORIES:
        atomic_write(FILES["categories"], CATEGORIES)

    settings = _load_json_file(FILES["settings"], None)
    if not isinstance(settings, dict) or not settings.get("password_hash"):
        seed_settings = _load_json_file(SEED_FILES["settings"], None) if FILES["settings"] != SEED_FILES["settings"] else None
        settings = dict(seed_settings) if (isinstance(seed_settings, dict) and seed_settings.get("password_hash")) else _default_settings()
        atomic_write(FILES["settings"], settings)

    current_ver = int(settings.get("catalogue_version", 1))
    if current_ver < 2:
        if not IS_VERCEL and FILES["products"].exists():
            stamp = datetime.now().strftime("%Y%m%d-%H%M%S-%f")
            shutil.copy2(FILES["products"], BACKUPS / f"products-v1-migrated-{stamp}.json")
        seed_products = _load_json_file(SEED_FILES["products"], None) if FILES["products"] != SEED_FILES["products"] else None
        if isinstance(seed_products, list) and seed_products and "category_id" in seed_products[0]:
            atomic_write(FILES["products"], seed_products)
        else:
            atomic_write(FILES["products"], build_seed_products(now()))
        atomic_write(FILES["stats"], {"search_counts": {}})
        atomic_write(FILES["categories"], CATEGORIES)
        settings["catalogue_version"] = CATALOGUE_VERSION
        atomic_write(FILES["settings"], settings)
        return

    if current_ver < CATALOGUE_VERSION:
        existing_rows = _load_json_file(FILES["products"], [])
        if not isinstance(existing_rows, list):
            existing_rows = []
        merged, added = _merge_missing_seed_products(existing_rows, now())
        if added > 0:
            if not IS_VERCEL and FILES["products"].exists():
                stamp = datetime.now().strftime("%Y%m%d-%H%M%S-%f")
                shutil.copy2(FILES["products"], BACKUPS / f"products-v{current_ver}-synced-{stamp}.json")
            atomic_write(FILES["products"], merged)
        settings["catalogue_version"] = CATALOGUE_VERSION
        atomic_write(FILES["settings"], settings)

    if not FILES["products"].exists():
        seed_products = _load_json_file(SEED_FILES["products"], None) if FILES["products"] != SEED_FILES["products"] else None
        if isinstance(seed_products, list) and seed_products:
            atomic_write(FILES["products"], seed_products)
        else:
            atomic_write(FILES["products"], build_seed_products(now()))

    if not FILES["stats"].exists():
        seed_stats = _load_json_file(SEED_FILES["stats"], None) if FILES["stats"] != SEED_FILES["stats"] else None
        atomic_write(FILES["stats"], seed_stats if isinstance(seed_stats, dict) else {"search_counts": {}})


init_data()

# Common spoken Tanglish spellings for Tamil letters.
VOWELS = {"அ": "a", "ஆ": "aa", "இ": "i", "ஈ": "ee", "உ": "u", "ஊ": "oo", "எ": "e", "ஏ": "e", "ஐ": "ai", "ஒ": "o", "ஓ": "o", "ஔ": "au"}
SIGNS = {"ா": "a", "ி": "i", "ீ": "ee", "ு": "u", "ூ": "oo", "ெ": "e", "ே": "e", "ை": "ai", "ொ": "o", "ோ": "o", "ௌ": "au"}
CONS = {"க": "k", "ங": "ng", "ச": "s", "ஞ": "nj", "ட": "t", "ண": "n", "த": "th", "ந": "n", "ப": "p", "ம": "m", "ய": "y", "ர": "r", "ல": "l", "வ": "v", "ழ": "zh", "ள": "l", "ற": "r", "ன": "n", "ஜ": "j", "ஷ": "sh", "ஸ": "s", "ஹ": "h", "ஃ": "h"}
PULLI = "்"


def romanize(text):
    out = []
    i = 0
    while i < len(text):
        ch = text[i]
        if ch in VOWELS:
            out.append(VOWELS[ch])
        elif ch in CONS:
            base = CONS[ch]
            if i + 1 < len(text) and text[i + 1] == PULLI:
                out.append(base)
                i += 1
            elif i + 1 < len(text) and text[i + 1] in SIGNS:
                out.append(base + SIGNS[text[i + 1]])
                i += 1
            else:
                out.append(base + "a")
        elif ch in SIGNS or ch == PULLI:
            pass
        else:
            out.append(ch)
        i += 1
    return "".join(out).casefold()


def norm(s):
    return "".join(
        ch
        for ch in unicodedata.normalize("NFKC", str(s)).casefold().strip()
        if unicodedata.category(ch)[0] in ("L", "M", "N")
    )


def _split_tokens(text: str) -> list[str]:
    return [norm(tok) for tok in re.split(r"[\s/()\-.,]+", str(text or "")) if norm(tok)]


def search_rank(product: dict, q: str):
    """Return a sort key tuple if product matches q, else None.

    Priority order:
      1. Match tier: exact (0) < name starts-with (1) < word starts-with (2) < substring (3, len >= 2 only)
      2. Language: Tanglish (0) < English (1) < Tamil (2)
      3. Source within Tanglish: explicit tanglish_name (0) < romanized Tamil (1)
      4. Match position / token index
    """
    query = norm(q)
    if not query:
        return (0, 0, 0, 0)

    tanglish = (product.get("tanglish_name") or "").strip() or romanize(product.get("name_ta", ""))
    candidates = [
        (0, 0, tanglish),
        (1, 0, product.get("name_en", "")),
        (2, 0, product.get("name_ta", "")),
    ]

    best = None
    allow_substring = len(query) >= 2
    for lang_rank, source_rank, raw_field in candidates:
        field_norm = norm(raw_field)
        if not field_norm:
            continue
        if field_norm == query:
            cand = (0, lang_rank, source_rank, 0)
        elif field_norm.startswith(query):
            cand = (1, lang_rank, source_rank, 0)
        else:
            tokens = _split_tokens(raw_field)
            word_idx = next((idx for idx, tok in enumerate(tokens[1:], 1) if tok.startswith(query)), None)
            if word_idx is not None:
                cand = (2, lang_rank, source_rank, word_idx)
            elif allow_substring and query in field_norm:
                cand = (3, lang_rank, source_rank, field_norm.index(query))
            else:
                continue
        if best is None or cand < best:
            best = cand
    return best


def matches(product, q):
    return search_rank(product, q) is not None


def serialize_product(p: dict, include_history: bool = False) -> dict:
    cat_id = p.get("category_id") or "spices-groceries"
    cat = CATEGORY_BY_ID.get(cat_id) or {"id": cat_id, "name_en": cat_id, "name_ta": cat_id, "order": 99}
    base_unit = normalize_unit(p.get("base_unit") or p.get("unit") or "kg")
    base_qty = p.get("base_quantity") if p.get("base_quantity") is not None else 1
    pricing_type = p.get("pricing_type") or infer_pricing_type(base_unit)
    base_price = p.get("base_price") if "base_price" in p else p.get("price")
    bag_weight = p.get("bag_weight")
    options = calculate_price_options(pricing_type, base_qty, base_unit, base_price, bag_weight)

    out = {
        "id": p["id"],
        "name_en": p.get("name_en", ""),
        "tanglish_name": p.get("tanglish_name", ""),
        "name_ta": p.get("name_ta", ""),
        "name_tanglish": p.get("tanglish_name") or romanize(p.get("name_ta", "")),
        "category_id": cat["id"],
        "category_en": cat["name_en"],
        "category_ta": cat["name_ta"],
        "pricing_type": pricing_type,
        "base_quantity": base_qty,
        "base_unit": base_unit,
        "base_price": base_price,
        "bag_weight": bag_weight,
        "has_price": base_price is not None,
        "price_options": options,
        "active": bool(p.get("active", True)),
        "created_at": p.get("created_at", ""),
        "updated_at": p.get("updated_at", ""),
    }
    if include_history:
        out["history"] = p.get("history", [])
    return out


MESSAGES = {
    "auth_required": ("Admin login required", "நிர்வாகி உள்நுழைவு தேவை"),
    "csrf_failed": ("Security verification failed. Please refresh the page.", "பாதுகாப்பு சரிபார்ப்பு தோல்வியடைந்தது. பக்கத்தை புதுப்பிக்கவும்."),
    "not_found": ("Product not found", "பொருள் கிடைக்கவில்லை"),
    "wrong_password": ("Incorrect password. Please try again.", "தவறான கடவுச்சொல். மீண்டும் முயற்சிக்கவும்."),
    "name_required": ("English and Tanglish names are required", "ஆங்கிலம் மற்றும் Tanglish பெயர்கள் கட்டாயம்"),
    "name_too_long": ("Name must be 120 characters or fewer", "பெயர் 120 எழுத்துகளுக்குள் இருக்க வேண்டும்"),
    "invalid_category": ("Please select a valid category", "சரியான வகையைத் தேர்ந்தெடுக்கவும்"),
    "invalid_quantity": ("Base quantity must be greater than zero", "அடிப்படை அளவு பூஜ்ஜியத்தை விட அதிகமாக இருக்க வேண்டும்"),
    "invalid_price": ("Price must be greater than zero", "விலை பூஜ்ஜியத்தை விட அதிகமாக இருக்க வேண்டும்"),
    "invalid_bag_weight": ("Bag weight must be greater than zero", "மூட்டை எடை பூஜ்ஜியத்தை விட அதிகமாக இருக்க வேண்டும்"),
    "invalid_unit": ("Invalid unit selected", "அலகு செல்லாது"),
    "invalid_pricing_type": ("Invalid pricing type", "விலை வகை செல்லாது"),
    "unit_pricing_mismatch": ("Selected unit does not match the pricing type", "தேர்ந்தெடுக்கப்பட்ட அலகு விலை வகையுடன் பொருந்தவில்லை"),
    "duplicate_product": ("This product with the same quantity and unit already exists in this category", "இதே அளவு மற்றும் அலகுடன் பொருள் இந்த வகையில் ஏற்கனவே உள்ளது"),
    "invalid_backup_file": ("Please select a valid JSON backup file", "சரியான JSON backup கோப்பைத் தேர்ந்தெடுக்கவும்"),
    "invalid_backup_data": ("Invalid backup data; current products were not changed", "Backup தரவு தவறானது; தற்போதைய தரவு மாற்றப்படவில்லை"),
    "current_password_wrong": ("Current password is incorrect", "தற்போதைய கடவுச்சொல் தவறு"),
    "new_password_short": ("New password must be at least 4 characters", "புதிய கடவுச்சொல் குறைந்தது 4 எழுத்துகள் இருக்க வேண்டும்"),
    "bill_empty": ("Add at least one item before generating a bill", "பில் உருவாக்க குறைந்தது ஒரு பொருளையாவது சேர்க்கவும்"),
    "invalid_bill_item": ("Invalid bill item or unit price", "தவறான பில் பொருள் அல்லது விலை"),
}


def msg(key):
    req_lang = request.headers.get("X-Lang") or request.args.get("lang") or "en"
    idx = 1 if str(req_lang).lower().startswith("ta") else 0
    return MESSAGES[key][idx]


ADMIN_IDLE_TIMEOUT_SECONDS = 900


def admin_required(fn):
    @wraps(fn)
    def wrapped(*args, **kwargs):
        if not session.get("admin"):
            return jsonify(error=msg("auth_required")), 401
        last_seen = session.get("admin_at")
        now_ts = time.time()
        if not last_seen or (now_ts - float(last_seen)) > ADMIN_IDLE_TIMEOUT_SECONDS:
            session.pop("admin", None)
            session.pop("admin_at", None)
            return jsonify(error=msg("auth_required")), 401
        session["admin_at"] = now_ts
        return fn(*args, **kwargs)

    return wrapped


def products():
    return read_json("products", [])


def find_product(pid):
    return next((p for p in products() if p["id"] == pid), None)


def csrf_ok():
    token = session.get("csrf_token")
    header = request.headers.get("X-CSRF-Token")
    return bool(token) and bool(header) and secrets.compare_digest(str(header), str(token))


def csrf_required(fn):
    @wraps(fn)
    def wrapped(*args, **kwargs):
        if not csrf_ok():
            return jsonify(error=msg("csrf_failed")), 403
        return fn(*args, **kwargs)

    return wrapped


def _sort_key(p: dict):
    cat_order = CATEGORY_BY_ID.get(p.get("category_id", ""), {}).get("order", 99)
    return (cat_order, norm(p.get("name_en", "")), norm(p.get("base_unit", "")), p.get("base_quantity") or 0)


@app.get("/")
def home():
    # Moving back to the home page locks any active admin session.
    session.pop("admin", None)
    session.pop("admin_at", None)
    return render_template("index.html")


@app.get("/admin")
def admin_page():
    return render_template("admin.html")


@app.get("/service-worker.js")
def service_worker():
    return send_file(ROOT / "public" / "service-worker.js", mimetype="application/javascript")


@app.get("/manifest.webmanifest")
def manifest():
    return send_file(ROOT / "public" / "manifest.webmanifest", mimetype="application/manifest+json")


@app.get("/icons/<path:filename>")
def icons(filename):
    icon_dir = (ROOT / "public" / "icons").resolve()
    target = (icon_dir / filename).resolve()
    if icon_dir not in target.parents or not target.is_file():
        abort(404)
    return send_file(target)


@app.get("/api/health")
def health():
    if DATABASE_URL:
        _db_ensure()
        return jsonify(ok=True, storage="postgres")
    if IS_VERCEL:
        return jsonify(ok=True, storage="vercel-tmp")
    return jsonify(ok=True, storage="local-json")


@app.get("/api/session")
def session_info():
    if not session.get("csrf_token"):
        session["csrf_token"] = secrets.token_urlsafe(24)
    return jsonify(admin=bool(session.get("admin")), csrf_token=session["csrf_token"])


@app.get("/api/categories")
def api_categories():
    return jsonify(CATEGORIES)


def _filtered_sorted_products(cat_id: str, q: str, active_only: bool = True, include_history: bool = False) -> list[dict]:
    q_clean = norm(q)
    matched = []
    for p in products():
        if active_only and not p.get("active", True):
            continue
        if cat_id and p.get("category_id") != cat_id:
            continue
        if q_clean:
            rank = search_rank(p, q)
            if rank is None:
                continue
            matched.append((rank, _sort_key(p), p))
        else:
            matched.append(((0, 0, 0, 0), _sort_key(p), p))
    matched.sort(key=lambda item: (item[0], item[1]))
    return [serialize_product(item[2], include_history=include_history) for item in matched]


@app.get("/api/products")
def api_products():
    cat_id = (request.args.get("category") or "").strip()
    q = request.args.get("q", "")
    return jsonify(_filtered_sorted_products(cat_id, q, active_only=True))


@app.get("/api/products/search")
def search_products():
    q = request.args.get("q", "")
    cat_id = (request.args.get("category") or "").strip()
    return jsonify(_filtered_sorted_products(cat_id, q, active_only=True))


@app.get("/api/products/frequent")
def frequent():
    counts = read_json("stats", {"search_counts": {}}).get("search_counts", {})
    rows = [p for p in products() if p.get("active", True)]
    rows.sort(key=lambda p: (-counts.get(p["id"], 0), _sort_key(p)))
    return jsonify([serialize_product(p) for p in rows[:8]])


@app.get("/api/products/recent")
def recent_products():
    rows = [p for p in products() if p.get("active", True) and p.get("base_price") is not None]
    rows.sort(key=lambda p: p.get("updated_at", ""), reverse=True)
    return jsonify([serialize_product(p) for p in rows[:5]])


@app.get("/api/products/<pid>")
def product_detail(pid):
    p = find_product(pid)
    if not p or not p.get("active", True):
        return jsonify(error=msg("not_found")), 404
    return jsonify(serialize_product(p))


@app.post("/api/products/<pid>/search")
def count_search(pid):
    p = find_product(pid)
    if not p or not p.get("active", True):
        return jsonify(error=msg("not_found")), 404
    stats = read_json("stats", {"search_counts": {}})
    counts = stats.setdefault("search_counts", {})
    counts[pid] = int(counts.get(pid, 0)) + 1
    write_json("stats", stats)
    return jsonify(ok=True)


@app.post("/api/admin/login")
@csrf_required
def login():
    settings = read_json("settings", {})
    if not isinstance(settings, dict) or not settings.get("password_hash"):
        settings = _load_json_file(SEED_FILES["settings"], {})
    data = request.get_json(silent=True)
    password = str(data.get("password", "")) if isinstance(data, dict) else ""
    pw_hash = settings.get("password_hash", "") if isinstance(settings, dict) else ""
    if not pw_hash or not check_password_hash(pw_hash, password):
        return jsonify(error=msg("wrong_password")), 401
    session.clear()
    session["admin"] = True
    session["admin_at"] = time.time()
    session["csrf_token"] = secrets.token_urlsafe(24)
    return jsonify(ok=True, csrf_token=session["csrf_token"])


@app.post("/api/admin/logout")
@admin_required
@csrf_required
def logout():
    session.clear()
    return jsonify(ok=True)


@app.post("/api/admin/lock")
@csrf_required
def lock_admin():
    session.pop("admin", None)
    session.pop("admin_at", None)
    return jsonify(ok=True)


@app.get("/api/admin/products")
@admin_required
def admin_products():
    cat_id = (request.args.get("category") or "").strip()
    q = request.args.get("q", "")
    return jsonify(_filtered_sorted_products(cat_id, q, active_only=False, include_history=True))


@app.get("/api/admin/stats")
@admin_required
def admin_stats():
    rows = products()
    today = datetime.now().astimezone().date().isoformat()
    cat_stats = []
    for cat in CATEGORIES:
        c_rows = [p for p in rows if p.get("category_id") == cat["id"]]
        cat_stats.append(
            {
                "id": cat["id"],
                "name_en": cat["name_en"],
                "name_ta": cat["name_ta"],
                "total": len(c_rows),
                "missing_price": sum(1 for p in c_rows if p.get("base_price") is None),
            }
        )
    return jsonify(
        total=len(rows),
        active=sum(1 for p in rows if p.get("active", True)),
        unavailable=sum(1 for p in rows if not p.get("active", True)),
        priced=sum(1 for p in rows if p.get("base_price") is not None),
        missing_price=sum(1 for p in rows if p.get("base_price") is None),
        updated_today=sum(1 for p in rows if p.get("updated_at", "").startswith(today)),
        categories=cat_stats,
    )


@app.post("/api/admin/pricing-preview")
@admin_required
def pricing_preview():
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        data = {}
    cfg, err_key = validate_pricing_config(
        data.get("pricing_type"),
        data.get("base_quantity"),
        data.get("base_unit"),
        data.get("base_price"),
        data.get("bag_weight"),
    )
    if err_key:
        return jsonify(error=msg(err_key)), 400
    options = calculate_price_options(
        cfg["pricing_type"],
        cfg["base_quantity"],
        cfg["base_unit"],
        cfg["base_price"],
        cfg["bag_weight"],
    )
    return jsonify(valid=True, config=cfg, price_options=options)


def validate_payload(data, existing=None):
    if not isinstance(data, dict):
        data = {}
    name_en = str(data.get("name_en", "")).strip()
    tanglish = str(data.get("tanglish_name", "")).strip()
    name_ta = str(data.get("name_ta", "")).strip()
    cat_id = str(data.get("category_id", "")).strip()
    if not name_en or not tanglish:
        return None, msg("name_required")
    if len(name_en) > 120 or len(tanglish) > 120 or len(name_ta) > 120:
        return None, msg("name_too_long")
    if cat_id not in CATEGORY_BY_ID:
        return None, msg("invalid_category")

    cfg, err_key = validate_pricing_config(
        data.get("pricing_type"),
        data.get("base_quantity"),
        data.get("base_unit"),
        data.get("base_price"),
        data.get("bag_weight"),
    )
    if err_key:
        return None, msg(err_key)

    active = bool(data.get("active", True))
    return {
        "name_en": name_en,
        "tanglish_name": tanglish,
        "name_ta": name_ta,
        "category_id": cat_id,
        "pricing_type": cfg["pricing_type"],
        "base_quantity": cfg["base_quantity"],
        "base_unit": cfg["base_unit"],
        "base_price": cfg["base_price"],
        "bag_weight": cfg["bag_weight"],
        "active": active,
    }, None


def _is_duplicate(rows: list[dict], candidate: dict, exclude_id: str | None = None) -> bool:
    for other in rows:
        if exclude_id and other.get("id") == exclude_id:
            continue
        if (
            other.get("category_id") == candidate["category_id"]
            and norm(other.get("name_en", "")) == norm(candidate["name_en"])
            and norm(other.get("name_ta", "")) == norm(candidate["name_ta"])
            and float(other.get("base_quantity") or 0) == float(candidate["base_quantity"])
            and normalize_unit(other.get("base_unit")) == candidate["base_unit"]
        ):
            return True
    return False


@app.post("/api/admin/products")
@admin_required
@csrf_required
def add_product():
    body, error = validate_payload(request.get_json(silent=True))
    if error:
        return jsonify(error=error), 400
    rows = products()
    if _is_duplicate(rows, body):
        return jsonify(error=msg("duplicate_product")), 409
    stamp = now()
    body.update(id="prod_" + secrets.token_hex(6), created_at=stamp, updated_at=stamp, history=[])
    rows.append(body)
    write_products(rows)
    return jsonify(serialize_product(body, include_history=True)), 201


@app.put("/api/admin/products/<pid>")
@admin_required
@csrf_required
def update_product(pid):
    rows = products()
    p = next((item for item in rows if item["id"] == pid), None)
    if not p:
        return jsonify(error=msg("not_found")), 404
    body, error = validate_payload(request.get_json(silent=True), p)
    if error:
        return jsonify(error=error), 400
    if _is_duplicate(rows, body, exclude_id=pid):
        return jsonify(error=msg("duplicate_product")), 409

    old_price = p.get("base_price")
    new_price = body["base_price"]
    if old_price != new_price:
        p.setdefault("history", []).insert(
            0, {"old_price": old_price, "new_price": new_price, "updated_at": now()}
        )
    p.update(body)
    p["updated_at"] = now()
    write_products(rows)
    return jsonify(serialize_product(p, include_history=True))


@app.delete("/api/admin/products/<pid>")
@admin_required
@csrf_required
def delete_product(pid):
    rows = products()
    idx = next((i for i, item in enumerate(rows) if item["id"] == pid), None)
    if idx is None:
        return jsonify(error=msg("not_found")), 404
    rows.pop(idx)
    write_products(rows)
    return jsonify(ok=True)


def archive_action(pid, active):
    rows = products()
    p = next((item for item in rows if item["id"] == pid), None)
    if not p:
        return jsonify(error=msg("not_found")), 404
    p["active"] = active
    p["updated_at"] = now()
    write_products(rows)
    return jsonify(ok=True)


@app.post("/api/admin/products/<pid>/archive")
@admin_required
@csrf_required
def archive(pid):
    return archive_action(pid, False)


@app.post("/api/admin/products/<pid>/restore")
@admin_required
@csrf_required
def restore(pid):
    return archive_action(pid, True)


@app.get("/api/admin/products/<pid>/history")
@admin_required
def history(pid):
    p = find_product(pid)
    return jsonify(p.get("history", [])) if p else (jsonify(error=msg("not_found")), 404)


@app.get("/api/admin/backup")
@admin_required
def backup():
    return send_file(
        io.BytesIO(json.dumps(products(), ensure_ascii=False, indent=2).encode("utf-8")),
        as_attachment=True,
        download_name="arasu-maligai-products.json",
        mimetype="application/json",
    )


@app.post("/api/admin/restore-backup")
@admin_required
@csrf_required
def restore_backup():
    upload = request.files.get("file")
    if not upload or not upload.filename.lower().endswith(".json"):
        return jsonify(error=msg("invalid_backup_file")), 400
    try:
        rows = json.load(upload.stream)
        if not isinstance(rows, list):
            raise ValueError()
        cleaned = []
        ids = []
        for item in rows:
            if not isinstance(item, dict) or not item.get("id"):
                raise ValueError()
            body, err = validate_payload(item)
            if err:
                raise ValueError()
            ids.append(str(item["id"]))
            body.update(
                id=str(item["id"]),
                created_at=str(item.get("created_at") or now()),
                updated_at=str(item.get("updated_at") or now()),
                history=item.get("history") if isinstance(item.get("history"), list) else [],
            )
            cleaned.append(body)
        if len(set(ids)) != len(ids):
            raise ValueError()
    except (ValueError, UnicodeDecodeError):
        return jsonify(error=msg("invalid_backup_data")), 400
    write_products(cleaned)
    return jsonify(ok=True)


@app.post("/api/admin/password")
@admin_required
@csrf_required
def change_password():
    body = request.get_json(silent=True)
    if not isinstance(body, dict):
        body = {}
    old = str(body.get("old_password", ""))
    new = str(body.get("new_password", ""))
    settings = read_json("settings", {})
    if not isinstance(settings, dict) or not settings.get("password_hash"):
        settings = _load_json_file(SEED_FILES["settings"], {})
    if not isinstance(settings, dict) or not check_password_hash(settings.get("password_hash", ""), old):
        return jsonify(error=msg("current_password_wrong")), 400
    if len(new) < 4 or len(new) > 128:
        return jsonify(error=msg("new_password_short")), 400
    settings["password_hash"] = generate_password_hash(new)
    write_json("settings", settings)
    return jsonify(ok=True)


@app.after_request
def prevent_api_cache(response):
    if request.path.startswith("/api/"):
        response.headers["Cache-Control"] = "no-store, max-age=0"
    return response


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=False)

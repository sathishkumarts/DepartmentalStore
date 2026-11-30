from __future__ import annotations

import json
import hashlib
import io
import os
import re
import secrets
import shutil
import tempfile
import threading
import unicodedata
from datetime import datetime
from functools import wraps
from pathlib import Path

from flask import Flask, abort, jsonify, render_template, request, send_file, session
from werkzeug.middleware.proxy_fix import ProxyFix
from werkzeug.security import check_password_hash, generate_password_hash

ROOT = Path(__file__).resolve().parent
DATA = ROOT / "data"
BACKUPS = ROOT / "backups"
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
        # Derive a deterministic secret across Vercel serverless workers when ARASU_SECRET_KEY is unset.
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
}
SEED_FILES = {
    "products": DATA / "products.json",
    "settings": DATA / "settings.json",
    "stats": DATA / "search_stats.json",
}
_DB_READY = False
_DB_LOCK = threading.Lock()
_FILE_LOCK = threading.Lock()

SAMPLES = [
    ("பச்சரிசி", "Raw Rice", "Rice", 60, "kg", ""),
    ("புழுங்கல் அரிசி", "Boiled Rice", "Rice", 58, "kg", ""),
    ("துவரம் பருப்பு", "Toor Dal", "Dal", 150, "kg", ""),
    ("உளுந்து", "Urad Dal", "Dal", 130, "kg", ""),
    ("கடலை பருப்பு", "Chana Dal", "Dal", 90, "kg", ""),
    ("சர்க்கரை", "Sugar", "Essentials", 45, "kg", ""),
    ("கோதுமை", "Wheat", "Grains", 42, "kg", ""),
    ("ரவை", "Rava", "Flour", 48, "kg", ""),
    ("மைதா", "Maida", "Flour", 40, "kg", ""),
    ("கடலை எண்ணெய்", "Groundnut Oil", "Oil", 180, "litre", ""),
]
TANGLISH_NAMES = {
    "பச்சரிசி": "Pacharisi", "புழுங்கல் அரிசி": "Puzhungal arisi",
    "துவரம் பருப்பு": "Thuvaram paruppu", "உளுந்து": "Ulundhu",
    "கடலை பருப்பு": "Kadalai paruppu", "சர்க்கரை": "Sakkarai",
    "கோதுமை": "Gothumai", "ரவை": "Rava", "மைதா": "Maida",
    "கடலை எண்ணெய்": "Kadalai ennai",
}

def now():
    return datetime.now().astimezone().isoformat(timespec="seconds")

def atomic_write(path: Path, value):
    with _FILE_LOCK:
        path.parent.mkdir(parents=True, exist_ok=True)
        fd, tmp = tempfile.mkstemp(dir=path.parent, suffix=".tmp")
        try:
            with os.fdopen(fd, "w", encoding="utf-8") as f:
                json.dump(value, f, ensure_ascii=False, indent=2)
                f.flush(); os.fsync(f.fileno())
            os.replace(tmp, path)
        finally:
            if os.path.exists(tmp): os.unlink(tmp)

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
            # The local copy is a read-only offline cache when running outside Vercel.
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

def _seed_value(key, fallback):
    if SEED_FILES[key].exists():
        return _load_json_file(SEED_FILES[key], fallback)
    return _load_json_file(FILES[key], fallback)

def _db_ensure():
    global _DB_READY
    if _DB_READY: return
    with _DB_LOCK:
        if _DB_READY: return
        from psycopg.types.json import Jsonb
        defaults={"products":[],"settings":{"store_name":"ARASU MALIGAI","password_hash":generate_password_hash("1234"),"currency":"INR"},"stats":{"search_counts":{}}}
        with _db_connect() as conn:
            conn.execute("SELECT pg_advisory_xact_lock(72819402)")
            conn.execute("CREATE TABLE IF NOT EXISTS arasu_app_data (key TEXT PRIMARY KEY, value JSONB NOT NULL, updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW())")
            conn.execute("CREATE TABLE IF NOT EXISTS arasu_product_backups (id BIGSERIAL PRIMARY KEY, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), value JSONB NOT NULL)")
            for key in FILES:
                value=_seed_value(key, defaults[key])
                if key=="products" and not value:
                    stamp=now(); value=[dict(id=f"prod_{i:03}",name_ta=n,name_en=e,category=c,price=p,unit=u,notes=note,active=True,created_at=stamp,updated_at=stamp,history=[]) for i,(n,e,c,p,u,note) in enumerate(SAMPLES,1)]
                if key=="settings" and (not isinstance(value, dict) or not value.get("password_hash")):
                    value=defaults["settings"]
                conn.execute("INSERT INTO arasu_app_data (key,value) VALUES (%s,%s) ON CONFLICT (key) DO NOTHING",(key,Jsonb(value)))
        _DB_READY=True

def _db_read(key, fallback):
    _db_ensure()
    with _db_connect() as conn:
        row=conn.execute("SELECT value FROM arasu_app_data WHERE key=%s",(key,)).fetchone()
    value=row[0] if row else fallback
    # Keep a fresh local cache for local runs with a cloud database configured.
    if not IS_VERCEL and not FILES[key].exists():
        atomic_write(FILES[key],value)
    return value

def write_json(key, value):
    if DATABASE_URL:
        from psycopg.types.json import Jsonb
        _db_ensure()
        with _db_connect() as conn:
            if key=="products":
                old=conn.execute("SELECT value FROM arasu_app_data WHERE key='products'").fetchone()
                if old: conn.execute("INSERT INTO arasu_product_backups (value) VALUES (%s)",(Jsonb(old[0]),))
            conn.execute("INSERT INTO arasu_app_data (key,value,updated_at) VALUES (%s,%s,NOW()) ON CONFLICT (key) DO UPDATE SET value=EXCLUDED.value,updated_at=NOW()",(key,Jsonb(value)))
        if not IS_VERCEL:
            atomic_write(FILES[key],value)
        return
    atomic_write(FILES[key],value)

def write_products(products):
    if DATABASE_URL:
        write_json("products",products)
        return
    if not IS_VERCEL and FILES["products"].exists():
        stamp = datetime.now().strftime("%Y%m%d-%H%M%S-%f")
        shutil.copy2(FILES["products"], BACKUPS / f"products-{stamp}.json")
    write_json("products", products)

def init_data():
    if DATABASE_URL: return
    if not FILES["products"].exists():
        seed_products = _load_json_file(SEED_FILES["products"], None) if FILES["products"] != SEED_FILES["products"] else None
        if isinstance(seed_products, list) and seed_products:
            atomic_write(FILES["products"], seed_products)
        else:
            stamp = now()
            atomic_write(FILES["products"], [dict(id=f"prod_{i:03}", name_ta=n, name_en=e, category=c, price=p, unit=u, notes=note, active=True, created_at=stamp, updated_at=stamp, history=[]) for i,(n,e,c,p,u,note) in enumerate(SAMPLES,1)])
    if not FILES["settings"].exists():
        seed_settings = _load_json_file(SEED_FILES["settings"], None) if FILES["settings"] != SEED_FILES["settings"] else None
        if isinstance(seed_settings, dict) and seed_settings.get("password_hash"):
            atomic_write(FILES["settings"], seed_settings)
        else:
            atomic_write(FILES["settings"], {"store_name":"ARASU MALIGAI", "password_hash":generate_password_hash("1234"), "currency":"INR"})
    if not FILES["stats"].exists():
        seed_stats = _load_json_file(SEED_FILES["stats"], None) if FILES["stats"] != SEED_FILES["stats"] else None
        atomic_write(FILES["stats"], seed_stats if isinstance(seed_stats, dict) else {"search_counts":{}})
init_data()

# Common spoken Tanglish spellings for Tamil letters. This is intentionally
# lightweight and accepts the common double-consonant spelling in paruppu.
VOWELS = {"அ":"a", "ஆ":"aa", "இ":"i", "ஈ":"ee", "உ":"u", "ஊ":"oo", "எ":"e", "ஏ":"e", "ஐ":"ai", "ஒ":"o", "ஓ":"o", "ஔ":"au"}
SIGNS = {"ா":"a", "ி":"i", "ீ":"ee", "ு":"u", "ூ":"oo", "ெ":"e", "ே":"e", "ை":"ai", "ொ":"o", "ோ":"o", "ௌ":"au"}
CONS = {"க":"k", "ங":"ng", "ச":"s", "ஞ":"nj", "ட":"t", "ண":"n", "த":"th", "ந":"n", "ப":"p", "ம":"m", "ய":"y", "ர":"r", "ல":"l", "வ":"v", "ழ":"zh", "ள":"l", "ற":"r", "ன":"n", "ஜ":"j", "ஷ":"sh", "ஸ":"s", "ஹ":"h", "ஃ":"h"}
PULLI = "்"
def romanize(text):
    out=[]; i=0
    while i < len(text):
        ch=text[i]
        if ch in VOWELS: out.append(VOWELS[ch])
        elif ch in CONS:
            base=CONS[ch]
            if i+1<len(text) and text[i+1]==PULLI: out.append(base); i+=1
            elif i+1<len(text) and text[i+1] in SIGNS: out.append(base+SIGNS[text[i+1]]); i+=1
            else: out.append(base+"a")
        elif ch in SIGNS or ch==PULLI: pass
        else: out.append(ch)
        i+=1
    return "".join(out).casefold()

def norm(s): return "".join(ch for ch in unicodedata.normalize("NFKC", str(s)).casefold().strip() if ch.isalnum())

def matches(product, q):
    query=norm(q)
    if not query: return True
    fields=[product.get("name_ta", ""), product.get("name_en", ""), product.get("category", ""), product.get("tanglish_name", ""), TANGLISH_NAMES.get(product.get("name_ta", ""), ""), romanize(product.get("name_ta", ""))]
    return any(query in norm(field) for field in fields)

def public_product(p):
    out={k:v for k,v in p.items() if k not in ("history", "active")}
    out["name_tanglish"] = p.get("tanglish_name") or TANGLISH_NAMES.get(p.get("name_ta", "")) or romanize(p.get("name_ta", ""))
    if p.get("unit")=="kg":
        out["price_500g"]=round(float(p["price"])/2,2); out["price_250g"]=round(float(p["price"])/4,2)
    return out

MESSAGES = {
    "auth_required": ("Admin login required", "நிர்வாகி உள்நுழைவு தேவை"),
    "csrf_failed": ("Security verification failed. Please refresh the page.", "பாதுகாப்பு சரிபார்ப்பு தோல்வியடைந்தது. பக்கத்தை புதுப்பிக்கவும்."),
    "not_found": ("Product not found", "பொருள் கிடைக்கவில்லை"),
    "wrong_password": ("Incorrect password. Please try again.", "தவறான கடவுச்சொல். மீண்டும் முயற்சிக்கவும்."),
    "name_required": ("Tamil product name is required", "தமிழ் பெயர் கட்டாயம்"),
    "name_too_long": ("Name must be 100 characters or fewer", "பெயர் 100 எழுத்துகளுக்குள் இருக்க வேண்டும்"),
    "invalid_price": ("Price must be greater than zero", "விலை பூஜ்ஜியத்தை விட அதிகமாக இருக்க வேண்டும்"),
    "invalid_unit": ("Invalid unit", "அலகு செல்லாது"),
    "duplicate_name": ("A product with this Tamil name already exists", "இந்த தமிழ் பெயரில் பொருள் ஏற்கனவே உள்ளது"),
    "invalid_backup_file": ("Please select a valid JSON backup file", "சரியான JSON backup கோப்பைத் தேர்ந்தெடுக்கவும்"),
    "invalid_backup_data": ("Invalid backup data; current products were not changed", "Backup தரவு தவறானது; தற்போதைய தரவு மாற்றப்படவில்லை"),
    "current_password_wrong": ("Current password is incorrect", "தற்போதைய கடவுச்சொல் தவறு"),
    "new_password_short": ("New password must be at least 4 characters", "புதிய கடவுச்சொல் குறைந்தது 4 எழுத்துகள் இருக்க வேண்டும்"),
}

def msg(key):
    req_lang = request.headers.get("X-Lang") or request.args.get("lang") or "en"
    idx = 1 if str(req_lang).lower().startswith("ta") else 0
    return MESSAGES[key][idx]

def admin_required(fn):
    @wraps(fn)
    def wrapped(*args, **kwargs):
        if not session.get("admin"): return jsonify(error=msg("auth_required")), 401
        return fn(*args, **kwargs)
    return wrapped

def products(): return read_json("products", [])
def valid_price(value):
    try: n=float(value); return n if n>0 and n<1e9 else None
    except (TypeError, ValueError): return None
def find_product(pid): return next((p for p in products() if p["id"]==pid), None)
def csrf_ok():
    token = session.get("csrf_token")
    header = request.headers.get("X-CSRF-Token")
    return bool(token) and bool(header) and secrets.compare_digest(str(header), str(token))

def csrf_required(fn):
    @wraps(fn)
    def wrapped(*args, **kwargs):
        if not csrf_ok(): return jsonify(error=msg("csrf_failed")), 403
        return fn(*args, **kwargs)
    return wrapped

@app.get("/")
def home(): return render_template("index.html")

@app.get("/admin")
def admin_page(): return render_template("admin.html")

@app.get("/service-worker.js")
def service_worker(): return send_file(ROOT/"public"/"service-worker.js",mimetype="application/javascript")

@app.get("/manifest.webmanifest")
def manifest(): return send_file(ROOT/"public"/"manifest.webmanifest",mimetype="application/manifest+json")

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
        return jsonify(ok=True,storage="postgres")
    if IS_VERCEL:
        return jsonify(ok=True,storage="vercel-tmp")
    return jsonify(ok=True,storage="local-json")

@app.get("/api/session")
def session_info():
    if not session.get("csrf_token"): session["csrf_token"]=secrets.token_urlsafe(24)
    return jsonify(admin=bool(session.get("admin")), csrf_token=session["csrf_token"])

@app.get("/api/products")
def api_products():
    rows=sorted((public_product(p) for p in products() if p.get("active",True)),key=lambda p:norm(p.get("name_ta","")))
    return jsonify(rows)

@app.get("/api/products/search")
def search_products():
    q=request.args.get("q", "")
    rows=sorted((public_product(p) for p in products() if p.get("active",True) and matches(p,q)),key=lambda p:norm(p.get("name_ta","")))
    return jsonify(rows)

@app.get("/api/products/frequent")
def frequent():
    counts=read_json("stats",{"search_counts":{}}).get("search_counts",{})
    rows=[p for p in products() if p.get("active",True)]
    rows.sort(key=lambda p:(-counts.get(p["id"],0), norm(p["name_ta"])))
    return jsonify([public_product(p) for p in rows[:8]])

@app.get("/api/products/recent")
def recent_products():
    rows=[p for p in products() if p.get("active",True)]
    rows.sort(key=lambda p:p.get("updated_at", ""), reverse=True)
    return jsonify([public_product(p) for p in rows[:5]])

@app.get("/api/products/<pid>")
def product_detail(pid):
    p=find_product(pid)
    if not p or not p.get("active",True): return jsonify(error=msg("not_found")),404
    return jsonify(public_product(p))

@app.post("/api/products/<pid>/search")
def count_search(pid):
    p=find_product(pid)
    if not p or not p.get("active",True): return jsonify(error=msg("not_found")),404
    stats=read_json("stats",{"search_counts":{}}); counts=stats.setdefault("search_counts",{}); counts[pid]=int(counts.get(pid,0))+1; write_json("stats",stats)
    return jsonify(ok=True)

@app.post("/api/admin/login")
@csrf_required
def login():
    settings=read_json("settings",{})
    if not isinstance(settings, dict) or not settings.get("password_hash"):
        settings=_load_json_file(SEED_FILES["settings"], {})
    data=request.get_json(silent=True)
    password=str(data.get("password", "")) if isinstance(data, dict) else ""
    pw_hash=settings.get("password_hash", "") if isinstance(settings, dict) else ""
    if not pw_hash or not check_password_hash(pw_hash, password):
        return jsonify(error=msg("wrong_password")),401
    session.clear(); session["admin"]=True; session["csrf_token"]=secrets.token_urlsafe(24)
    return jsonify(ok=True,csrf_token=session["csrf_token"])

@app.post("/api/admin/logout")
@admin_required
@csrf_required
def logout(): session.clear(); return jsonify(ok=True)

@app.get("/api/admin/products")
@admin_required
def admin_products(): return jsonify([dict(p, name_tanglish=p.get("tanglish_name") or TANGLISH_NAMES.get(p.get("name_ta", "")) or romanize(p.get("name_ta", ""))) for p in products()])

@app.get("/api/admin/stats")
@admin_required
def admin_stats():
    rows=products(); today=datetime.now().astimezone().date().isoformat()
    return jsonify(active=sum(1 for p in rows if p.get("active",True)),archived=sum(1 for p in rows if not p.get("active",True)),total=len(rows),updated_today=sum(1 for p in rows if p.get("updated_at","").startswith(today)))

def validate_payload(data, existing=None):
    if not isinstance(data, dict): data={}
    name=str(data.get("name_ta", "")).strip(); english=str(data.get("name_en", "")).strip(); unit=str(data.get("unit", "kg")).lower().strip()
    price=valid_price(data.get("price"))
    if not name: return None,msg("name_required")
    if len(name)>100 or len(english)>100: return None,msg("name_too_long")
    if price is None: return None,msg("invalid_price")
    if unit not in ("kg","litre","piece","packet"): return None,msg("invalid_unit")
    return {"name_ta":name,"name_en":english,"tanglish_name":str(data.get("tanglish_name", "")).strip()[:100],"category":str(data.get("category", "")).strip()[:80],"price":price,"unit":unit,"notes":str(data.get("notes", "")).strip()[:500]},None

@app.post("/api/admin/products")
@admin_required
@csrf_required
def add_product():
    body,error=validate_payload(request.get_json(silent=True))
    if error: return jsonify(error=error),400
    rows=products()
    if any(norm(p.get("name_ta", ""))==norm(body["name_ta"]) for p in rows): return jsonify(error=msg("duplicate_name")),409
    stamp=now(); body.update(id="prod_"+secrets.token_hex(6),active=True,created_at=stamp,updated_at=stamp,history=[]); rows.append(body); write_products(rows)
    return jsonify(body),201

@app.put("/api/admin/products/<pid>")
@admin_required
@csrf_required
def update_product(pid):
    rows=products(); p=next((p for p in rows if p["id"]==pid),None)
    if not p: return jsonify(error=msg("not_found")),404
    body,error=validate_payload(request.get_json(silent=True),p)
    if error: return jsonify(error=error),400
    if any(other["id"]!=pid and norm(other.get("name_ta", ""))==norm(body["name_ta"]) for other in rows): return jsonify(error=msg("duplicate_name")),409
    if float(body["price"]) != float(p["price"]): p.setdefault("history",[]).insert(0,{"old_price":p["price"],"new_price":body["price"],"updated_at":now()}); p["updated_at"]=now()
    p.update(body); write_products(rows); return jsonify(p)

def archive_action(pid,active):
    rows=products(); p=next((p for p in rows if p["id"]==pid),None)
    if not p: return jsonify(error=msg("not_found")),404
    p["active"]=active; write_products(rows); return jsonify(ok=True)
@app.post("/api/admin/products/<pid>/archive")
@admin_required
@csrf_required
def archive(pid): return archive_action(pid,False)
@app.post("/api/admin/products/<pid>/restore")
@admin_required
@csrf_required
def restore(pid): return archive_action(pid,True)

@app.get("/api/admin/products/<pid>/history")
@admin_required
def history(pid):
    p=find_product(pid)
    return (jsonify(p.get("history",[])) if p else (jsonify(error=msg("not_found")),404))

@app.get("/api/admin/backup")
@admin_required
def backup(): return send_file(io.BytesIO(json.dumps(products(),ensure_ascii=False,indent=2).encode("utf-8")),as_attachment=True,download_name="arasu-maligai-products.json",mimetype="application/json")

@app.post("/api/admin/restore-backup")
@admin_required
@csrf_required
def restore_backup():
    upload=request.files.get("file")
    if not upload or not upload.filename.lower().endswith(".json"): return jsonify(error=msg("invalid_backup_file")),400
    try:
        rows=json.load(upload.stream)
        if not isinstance(rows,list) or any(not isinstance(p,dict) or not p.get("id") or not p.get("name_ta") or valid_price(p.get("price")) is None or p.get("unit") not in ("kg","litre","piece","packet") for p in rows): raise ValueError()
        ids=[p["id"] for p in rows]
        if len(set(ids))!=len(ids): raise ValueError()
    except (ValueError,UnicodeDecodeError): return jsonify(error=msg("invalid_backup_data")),400
    write_products(rows); return jsonify(ok=True)

@app.post("/api/admin/password")
@admin_required
@csrf_required
def change_password():
    body=request.get_json(silent=True)
    if not isinstance(body, dict): body={}
    old=str(body.get("old_password","")); new=str(body.get("new_password",""))
    settings=read_json("settings",{})
    if not isinstance(settings, dict) or not settings.get("password_hash"):
        settings=_load_json_file(SEED_FILES["settings"], {})
    if not isinstance(settings, dict) or not check_password_hash(settings.get("password_hash",""),old): return jsonify(error=msg("current_password_wrong")),400
    if len(new)<4 or len(new)>128: return jsonify(error=msg("new_password_short")),400
    settings["password_hash"]=generate_password_hash(new); write_json("settings",settings); return jsonify(ok=True)

@app.after_request
def prevent_api_cache(response):
    if request.path.startswith("/api/"):
        response.headers["Cache-Control"]="no-store, max-age=0"
    return response

if __name__=="__main__": app.run(host="127.0.0.1",port=5000,debug=False)

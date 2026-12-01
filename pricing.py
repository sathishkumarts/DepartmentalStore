from __future__ import annotations

import math

CATEGORIES = [
    {"id": "pooja-items", "name_en": "Pooja Items", "name_ta": "பூஜை பொருட்கள்", "order": 1},
    {"id": "cooking-oils", "name_en": "Cooking Oils", "name_ta": "சமையல் எண்ணெய்", "order": 2},
    {"id": "rice-varieties", "name_en": "Rice Varieties", "name_ta": "அரிசி வகைகள்", "order": 3},
    {"id": "spices-groceries", "name_en": "Spices & Groceries", "name_ta": "மளிகைப் பொருட்கள்", "order": 4},
    {"id": "shampoo-personal-care", "name_en": "Shampoo & Personal Care", "name_ta": "தனிப்பட்ட பராமரிப்பு", "order": 5},
    {"id": "animal-feed-bran", "name_en": "Animal Feed & Bran", "name_ta": "கால்நடை தீவனம்", "order": 6},
    {"id": "cleaning-products", "name_en": "Cleaning Products", "name_ta": "சுத்தம் செய்யும் பொருட்கள்", "order": 7},
    {"id": "vegetables", "name_en": "Vegetables", "name_ta": "காய்கறிகள்", "order": 8},
    {"id": "others", "name_en": "Others", "name_ta": "மற்றவை", "order": 9},
]

CATEGORY_BY_ID = {c["id"]: c for c in CATEGORIES}

PRICING_TYPES = ("weight", "volume", "fixed", "bulk")

UNITS_BY_TYPE = {
    "weight": ("g", "kg"),
    "volume": ("ml", "L"),
    "fixed": ("sachet", "packet", "bottle", "piece"),
    "bulk": ("bag",),
}

ALL_UNITS = ("g", "kg", "ml", "L", "sachet", "packet", "bottle", "bag", "piece")

STANDARD_WEIGHT_OPTIONS = (
    (50.0, "g"),
    (100.0, "g"),
    (250.0, "g"),
    (500.0, "g"),
    (1.0, "kg"),
)

STANDARD_VOLUME_OPTIONS = (
    (50.0, "ml"),
    (100.0, "ml"),
    (250.0, "ml"),
    (500.0, "ml"),
    (1.0, "L"),
)


def normalize_unit(unit: str | None) -> str:
    raw = str(unit or "").strip()
    low = raw.lower()
    if low in ("l", "lt", "ltr", "litre", "litres", "liter", "liters"):
        return "L"
    if low in ("g", "gm", "gms", "gram", "grams"):
        return "g"
    if low in ("kg", "kgs", "kilo", "kilogram", "kilograms"):
        return "kg"
    if low in ("ml", "millilitre", "millilitres", "milliliter", "milliliters"):
        return "ml"
    if low in ("sachet", "sachets"):
        return "sachet"
    if low in ("packet", "packets", "pkt"):
        return "packet"
    if low in ("bottle", "bottles"):
        return "bottle"
    if low in ("bag", "bags"):
        return "bag"
    if low in ("piece", "pieces", "pc", "pcs"):
        return "piece"
    return low


def infer_pricing_type(unit: str) -> str:
    u = normalize_unit(unit)
    for ptype, units in UNITS_BY_TYPE.items():
        if u in units:
            return ptype
    return "fixed"


def _clean_number(value) -> float | None:
    if value is None or value == "":
        return None
    try:
        num = float(value)
    except (TypeError, ValueError):
        return None
    if not math.isfinite(num):
        return None
    return num


def format_quantity_number(qty: float) -> str:
    if float(qty).is_integer():
        return str(int(qty))
    return f"{qty:g}"


def format_unit_label(unit: str) -> str:
    u = normalize_unit(unit)
    if u in ("sachet", "packet", "bottle", "bag", "piece"):
        return u.capitalize()
    return u


def _to_base_units(qty: float, unit: str, pricing_type: str) -> float:
    u = normalize_unit(unit)
    if pricing_type == "weight":
        return qty * 1000.0 if u == "kg" else qty
    if pricing_type == "volume":
        return qty * 1000.0 if u == "L" else qty
    return qty


def validate_pricing_config(pricing_type, base_quantity, base_unit, base_price, bag_weight=None):
    u = normalize_unit(base_unit)
    if u not in ALL_UNITS:
        return None, "invalid_unit"

    ptype = str(pricing_type or "").strip().lower() or infer_pricing_type(u)
    if ptype not in PRICING_TYPES:
        return None, "invalid_pricing_type"

    if u not in UNITS_BY_TYPE[ptype]:
        return None, "unit_pricing_mismatch"

    qty = _clean_number(base_quantity)
    if qty is None or qty <= 0 or qty >= 1e6:
        return None, "invalid_quantity"

    if base_price is None or str(base_price).strip() == "":
        price = None
    else:
        price = _clean_number(base_price)
        if price is None or price <= 0 or price >= 1e9:
            return None, "invalid_price"

    bw = None
    if ptype == "bulk" and bag_weight not in (None, ""):
        bw = _clean_number(bag_weight)
        if bw is None or bw <= 0 or bw >= 1e6:
            return None, "invalid_bag_weight"

    return {
        "pricing_type": ptype,
        "base_quantity": int(qty) if float(qty).is_integer() else round(qty, 3),
        "base_unit": u,
        "base_price": round(price, 2) if price is not None else None,
        "bag_weight": (int(bw) if float(bw).is_integer() else round(bw, 2)) if bw is not None else None,
    }, None


def calculate_price_options(
    pricing_type: str,
    base_quantity: float,
    base_unit: str,
    base_price: float | None,
    bag_weight: float | None = None,
) -> list[dict]:
    if base_price is None:
        return []

    ptype = str(pricing_type or "").strip().lower() or infer_pricing_type(base_unit)
    u = normalize_unit(base_unit)
    qty = _clean_number(base_quantity)
    price = _clean_number(base_price)
    if qty is None or qty <= 0 or price is None or price <= 0:
        return []

    if ptype == "weight" and u in UNITS_BY_TYPE["weight"]:
        base_grams = _to_base_units(qty, u, "weight")
        options_spec = list(STANDARD_WEIGHT_OPTIONS)
        if not any(math.isclose(_to_base_units(q, unit, "weight"), base_grams, rel_tol=1e-9) for q, unit in options_spec):
            options_spec.append((qty, u))
            options_spec.sort(key=lambda pair: _to_base_units(pair[0], pair[1], "weight"))
        out = []
        for req_q, req_u in options_spec:
            req_grams = _to_base_units(req_q, req_u, "weight")
            calc = round((req_grams / base_grams) * price, 2)
            out.append({
                "key": f"{format_quantity_number(req_q)}-{req_u}",
                "label": f"{format_quantity_number(req_q)} {req_u}",
                "quantity": req_q,
                "unit": req_u,
                "price": calc,
                "is_base": math.isclose(req_grams, base_grams, rel_tol=1e-9),
            })
        return out

    if ptype == "volume" and u in UNITS_BY_TYPE["volume"]:
        base_ml = _to_base_units(qty, u, "volume")
        options_spec = list(STANDARD_VOLUME_OPTIONS)
        if not any(math.isclose(_to_base_units(q, unit, "volume"), base_ml, rel_tol=1e-9) for q, unit in options_spec):
            options_spec.append((qty, u))
            options_spec.sort(key=lambda pair: _to_base_units(pair[0], pair[1], "volume"))
        out = []
        for req_q, req_u in options_spec:
            req_ml = _to_base_units(req_q, req_u, "volume")
            calc = round((req_ml / base_ml) * price, 2)
            out.append({
                "key": f"{format_quantity_number(req_q)}-{req_u}",
                "label": f"{format_quantity_number(req_q)} {req_u}",
                "quantity": req_q,
                "unit": req_u,
                "price": calc,
                "is_base": math.isclose(req_ml, base_ml, rel_tol=1e-9),
            })
        return out

    # Fixed and bulk products are never converted proportionally into g/ml.
    label = f"{format_quantity_number(qty)} {format_unit_label(u)}"
    if ptype == "bulk" and bag_weight:
        label = f"{label} ({format_quantity_number(bag_weight)} kg)"
    return [
        {
            "key": f"{format_quantity_number(qty)}-{u}",
            "label": label,
            "quantity": qty,
            "unit": u,
            "price": round(price, 2),
            "is_base": True,
        }
    ]

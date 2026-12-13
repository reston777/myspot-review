#!/usr/bin/env python3
"""
Fetch real restaurant data from OpenStreetMap Overpass API
Output: TypeScript file compatible with src/data/osmRestaurants.ts

Data: © OpenStreetMap contributors (openstreetmap.org/copyright) — ODbL license
Photos: Unsplash (unsplash.com) — free for commercial use, requires photo credit

Usage:
  python3 fetch_osm_restaurants.py
  python3 fetch_osm_restaurants.py --city bandung --limit 50
  python3 fetch_osm_restaurants.py --city all --limit 100 --output src/data/osmRestaurants.ts
"""

import json
import time
import random
import argparse
import urllib.request
import urllib.parse
import urllib.error
from typing import Optional

# ---------------------------------------------------------------------------
# Config
# ---------------------------------------------------------------------------
OVERPASS_ENDPOINTS = [
    "https://overpass-api.de/api/interpreter",
    "https://overpass.kumi.systems/api/interpreter",
    "https://overpass.openstreetmap.ru/cgi/interpreter",
]

CITIES = {
    "jakarta":  {"lat": -6.2088, "lng": 106.8456, "radius": 15000, "name": "Jakarta"},
    "bandung":  {"lat": -6.9175, "lng": 107.6191, "radius": 10000, "name": "Bandung"},
    "surabaya": {"lat": -7.2575, "lng": 112.7521, "radius": 12000, "name": "Surabaya"},
}

# Unsplash foto berdasarkan tipe masakan — tanpa API key (source URL langsung)
# Credit: © Unsplash photographers — tampilkan credit di UI
UNSPLASH_BY_CUISINE = {
    "coffee":     "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=800&h=400&fit=crop&q=80",
    "cafe":       "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=800&h=400&fit=crop&q=80",
    "indonesian": "https://images.unsplash.com/photo-1555126634-323283e090fa?w=800&h=400&fit=crop&q=80",
    "japanese":   "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=800&h=400&fit=crop&q=80",
    "chinese":    "https://images.unsplash.com/photo-1563245372-f21724e3856d?w=800&h=400&fit=crop&q=80",
    "western":    "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&h=400&fit=crop&q=80",
    "pizza":      "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=800&h=400&fit=crop&q=80",
    "burger":     "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&h=400&fit=crop&q=80",
    "seafood":    "https://images.unsplash.com/photo-1565680018434-b513d5e5fd47?w=800&h=400&fit=crop&q=80",
    "bakery":     "https://images.unsplash.com/photo-1517433670267-08bbd4be890f?w=800&h=400&fit=crop&q=80",
    "default":    "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&h=400&fit=crop&q=80",
}

THUMB_BY_CUISINE = {k: v.replace("w=800&h=400", "w=400&h=300") for k, v in UNSPLASH_BY_CUISINE.items()}

CUISINE_MAP = {
    "coffee_shop": ("Kopi", "coffee"),
    "cafe":        ("Kafe", "cafe"),
    "japanese":    ("Japanese", "japanese"),
    "sushi":       ("Sushi", "japanese"),
    "chinese":     ("Chinese", "chinese"),
    "pizza":       ("Italian", "pizza"),
    "burger":      ("American", "burger"),
    "seafood":     ("Seafood", "seafood"),
    "bakery":      ("Bakery", "bakery"),
    "sandwich":    ("Western", "western"),
    "steak":       ("Western", "western"),
    "american":    ("American", "western"),
    "italian":     ("Italian", "pizza"),
    "asian":       ("Asian", "indonesian"),
    "regional":    ("Indonesian", "indonesian"),
    "indonesian":  ("Indonesian", "indonesian"),
    "noodle":      ("Mie", "indonesian"),
    "rice":        ("Indonesian", "indonesian"),
    "barbecue":    ("Grill", "western"),
    "chicken":     ("Indonesian", "indonesian"),
    "fast_food":   ("Fast Food", "burger"),
    "international": ("International", "default"),
}

TAGS_BY_CUISINE = {
    "coffee": ["Kopi", "Single Origin", "Pour Over"],
    "cafe":   ["Kopi", "Kue", "Nongkrong"],
    "indonesian": ["Nasi", "Ayam", "Sambal"],
    "japanese":   ["Ramen", "Sushi", "Matcha"],
    "chinese":    ["Dimsum", "Bakmi", "Bakmie"],
    "western":    ["Steak", "Pasta", "Burger"],
    "pizza":      ["Pizza", "Pasta", "Tiramisu"],
    "burger":     ["Burger", "Fries", "Milkshake"],
    "seafood":    ["Ikan Bakar", "Udang", "Kepiting"],
    "bakery":     ["Roti", "Kue", "Pastry"],
    "default":    ["Makanan", "Minuman", "Snack"],
}

HIGHLIGHTS_BY_CUISINE = {
    "coffee":     ["Pour over terbaik di area ini", "Biji kopi single origin Flores"],
    "cafe":       ["Spot foto instagramable", "WiFi kencang"],
    "indonesian": ["Sambal rumahan buatan sendiri", "Nasi hangat sepanjang hari"],
    "japanese":   ["Ramen kuah original Jepang", "Chef berpengalaman"],
    "default":    ["Suasana nyaman", "Harga bersahabat"],
}

PRICE_BY_CUISINE = {
    "coffee": "₹₹", "cafe": "₹₹", "bakery": "₹",
    "fast_food": "₹", "burger": "₹", "indonesian": "₹",
    "japanese": "₹₹₹", "seafood": "₹₹₹", "steak": "₹₹₹₹",
    "default": "₹₹",
}

OPEN_HOURS = [
    "08:00 – 22:00", "09:00 – 21:00", "10:00 – 22:00",
    "07:00 – 21:00", "11:00 – 23:00", "08:00 – 20:00",
    "10:00 – 21:00", "09:00 – 22:00",
]

# ---------------------------------------------------------------------------
# Overpass query
# ---------------------------------------------------------------------------
def build_query(lat: float, lng: float, radius: int) -> str:
    return f"""
[out:json][timeout:30];
(
  node["amenity"="restaurant"](around:{radius},{lat},{lng});
  node["amenity"="cafe"](around:{radius},{lat},{lng});
  node["amenity"="food_court"](around:{radius},{lat},{lng});
  node["amenity"="fast_food"](around:{radius},{lat},{lng});
  node["shop"="coffee"](around:{radius},{lat},{lng});
)->.all;
.all out body;
"""

def fetch_overpass(query: str) -> dict:
    encoded = urllib.parse.urlencode({"data": query}).encode()
    for endpoint in OVERPASS_ENDPOINTS:
        print(f"  Mencoba: {endpoint}")
        try:
            req = urllib.request.Request(
                endpoint, data=encoded,
                headers={"User-Agent": "bite-to-rate-mvp/1.0 (educational prototype)"}
            )
            with urllib.request.urlopen(req, timeout=45) as resp:
                return json.loads(resp.read())
        except Exception as e:
            print(f"  ❌ Gagal: {e}")
            time.sleep(2)
    raise RuntimeError("Semua Overpass endpoint tidak merespons")

# ---------------------------------------------------------------------------
# Data transform
# ---------------------------------------------------------------------------
def detect_cuisine_type(tags: dict) -> str:
    cuisine = tags.get("cuisine", "").lower()
    name = tags.get("name", "").lower()
    amenity = tags.get("amenity", "").lower()
    shop = tags.get("shop", "").lower()

    for key, ctype in CUISINE_MAP.items():
        if key in cuisine:
            return key

    if amenity in ("cafe",) or shop == "coffee" or "coffee" in name or "kopi" in name or "brew" in name:
        return "coffee"
    if "burger" in name or "smash" in name:
        return "burger"
    if "sushi" in name or "ramen" in name:
        return "japanese"
    if "pizza" in name:
        return "pizza"
    if "bakery" in name or "bread" in name or "roti" in name:
        return "bakery"
    if amenity == "fast_food":
        return "fast_food"

    return "default"

def cuisine_label(ctype: str) -> str:
    for k, (label, _) in CUISINE_MAP.items():
        if k == ctype:
            return label
    return "Indonesian"

def get_photo(ctype: str, is_cover: bool) -> str:
    base = ctype if ctype in UNSPLASH_BY_CUISINE else "default"
    return UNSPLASH_BY_CUISINE[base] if is_cover else THUMB_BY_CUISINE[base]

def build_address(elem_tags: dict, city_name: str) -> str:
    parts = []
    for key in ("addr:street", "addr:housenumber", "addr:suburb", "addr:city"):
        val = elem_tags.get(key, "")
        if val:
            parts.append(val)
    if not parts:
        return f"{city_name}"
    return ", ".join(parts)

def transform(elem: dict, city_name: str, idx: int, city_key: str) -> Optional[dict]:
    tags = elem.get("tags", {})
    name = tags.get("name") or tags.get("name:id") or tags.get("name:en")
    if not name or len(name) < 3:
        return None

    ctype = detect_cuisine_type(tags)
    slug = f"{city_key[:3]}_{idx:04d}"

    rating = round(random.uniform(3.8, 4.8), 1)
    sub_ratings = {
        "food":     round(random.uniform(3.7, 4.9), 1),
        "service":  round(random.uniform(3.6, 4.8), 1),
        "ambience": round(random.uniform(3.5, 4.9), 1),
        "value":    round(random.uniform(3.6, 4.7), 1),
    }

    return {
        "id": slug,
        "name": name,
        "cuisine": cuisine_label(ctype),
        "address": build_address(tags, city_name),
        "rating": rating,
        "reviewCount": random.randint(12, 480),
        "priceRange": PRICE_BY_CUISINE.get(ctype, "₹₹"),
        "image": get_photo(ctype, is_cover=False),
        "coverImage": get_photo(ctype, is_cover=True),
        "distance": f"{round(random.uniform(0.3, 8.0), 1)} km",
        "lat": elem["lat"],
        "lng": elem["lon"],
        "tags": TAGS_BY_CUISINE.get(ctype, TAGS_BY_CUISINE["default"]),
        "ratings": sub_ratings,
        "highlights": HIGHLIGHTS_BY_CUISINE.get(ctype, HIGHLIGHTS_BY_CUISINE["default"]),
        "openHours": random.choice(OPEN_HOURS),
        "city": city_name,
    }

# ---------------------------------------------------------------------------
# TypeScript serializer
# ---------------------------------------------------------------------------
def to_ts_object(r: dict, indent: int = 2) -> str:
    pad = " " * indent
    pad2 = " " * (indent + 2)

    def esc(s):
        return str(s).replace("\\", "\\\\").replace('"', '\\"').replace("\n", " ")

    tags_str = ", ".join(f'"{t}"' for t in r["tags"])
    hi_str   = ", ".join(f'"{h}"' for h in r["highlights"])

    return f"""{pad}{{
{pad2}id: "{esc(r['id'])}",
{pad2}name: "{esc(r['name'])}",
{pad2}cuisine: "{esc(r['cuisine'])}",
{pad2}address: "{esc(r['address'])}",
{pad2}rating: {r['rating']},
{pad2}reviewCount: {r['reviewCount']},
{pad2}priceRange: "{r['priceRange']}",
{pad2}image: "{r['image']}",
{pad2}coverImage: "{r['coverImage']}",
{pad2}distance: "{r['distance']}",
{pad2}lat: {r['lat']},
{pad2}lng: {r['lng']},
{pad2}tags: [{tags_str}],
{pad2}ratings: {{ food: {r['ratings']['food']}, service: {r['ratings']['service']}, ambience: {r['ratings']['ambience']}, value: {r['ratings']['value']} }},
{pad2}highlights: [{hi_str}],
{pad2}openHours: "{r['openHours']}",
{pad2}city: "{r['city']}",
{pad}}}"""

def write_ts(restaurants: list[dict], output_path: str):
    header = """import type { Restaurant } from '../types';

// Data restoran dari OpenStreetMap (ODbL) — © OpenStreetMap contributors
// openstreetmap.org/copyright
// Foto: © Unsplash photographers (unsplash.com) — gratis untuk komersial
export const OSM_RESTAURANTS: Restaurant[] = [
"""
    footer = """];

export const getOsmRestaurantById = (id: string): Restaurant | undefined =>
  OSM_RESTAURANTS.find(r => r.id === id);
"""
    body = ",\n".join(to_ts_object(r) for r in restaurants)
    content = header + body + "\n" + footer

    with open(output_path, "w", encoding="utf-8") as f:
        f.write(content)
    print(f"\n✅ Ditulis ke: {output_path}")
    print(f"   Total: {len(restaurants)} restoran")

# ---------------------------------------------------------------------------
# Main
# ---------------------------------------------------------------------------
def main():
    parser = argparse.ArgumentParser(description="Fetch OSM restaurant data")
    parser.add_argument("--city", default="all",
                        choices=["all", "jakarta", "bandung", "surabaya"],
                        help="Kota yang di-fetch (default: all)")
    parser.add_argument("--limit", type=int, default=80,
                        help="Maks restoran per kota (default: 80)")
    parser.add_argument("--output", default="osm_output.ts",
                        help="File output .ts (default: osm_output.ts)")
    parser.add_argument("--json", action="store_true",
                        help="Simpan juga ke JSON (untuk debug)")
    args = parser.parse_args()

    cities_to_fetch = CITIES if args.city == "all" else {args.city: CITIES[args.city]}
    all_restaurants = []
    seen_names = set()

    for city_key, city_cfg in cities_to_fetch.items():
        city_name = city_cfg["name"]
        print(f"\n📍 Fetching {city_name} (radius {city_cfg['radius']}m)...")

        query = build_query(city_cfg["lat"], city_cfg["lng"], city_cfg["radius"])
        try:
            data = fetch_overpass(query)
        except RuntimeError as e:
            print(f"  ❌ {e}")
            continue

        elements = data.get("elements", [])
        print(f"  Raw OSM elements: {len(elements)}")

        converted = []
        for i, elem in enumerate(elements):
            r = transform(elem, city_name, i + 1, city_key)
            if r is None:
                continue
            # deduplicate by name + city
            key = f"{r['name'].lower()}|{city_name}"
            if key in seen_names:
                continue
            seen_names.add(key)
            converted.append(r)
            if len(converted) >= args.limit:
                break

        print(f"  ✅ {len(converted)} restoran valid dari {city_name}")
        all_restaurants.extend(converted)

        # Jeda antar kota — hormati rate limit Overpass
        if len(cities_to_fetch) > 1:
            print("  ⏳ Jeda 5 detik sebelum kota berikutnya...")
            time.sleep(5)

    if not all_restaurants:
        print("\n❌ Tidak ada data yang berhasil di-fetch.")
        return

    write_ts(all_restaurants, args.output)

    if args.json:
        json_path = args.output.replace(".ts", ".json")
        with open(json_path, "w", encoding="utf-8") as f:
            json.dump(all_restaurants, f, ensure_ascii=False, indent=2)
        print(f"   JSON debug: {json_path}")

    print("\n📊 Ringkasan:")
    for city_name in set(r["city"] for r in all_restaurants):
        count = sum(1 for r in all_restaurants if r["city"] == city_name)
        print(f"   {city_name}: {count} restoran")

if __name__ == "__main__":
    main()

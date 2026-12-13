"""Build tests/vectors.json, the test cases both packages must pass.

Expected coordinates come from PROJ (pyproj), an independent implementation,
not from this library. Run: pip install pyproj && python tools/make_vectors.py
"""
import json
import os
import random

from pyproj import Transformer

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "tests", "vectors.json")
TO_UTM = Transformer.from_crs(4326, 32640, always_xy=True)
TO_LL = Transformer.from_crs(32640, 4326, always_xy=True)
COLS, ROWS = "ABCDEFGH", "ABCDEFGHJKLMNPQRSTUV"

# Coarse boxes used only to draw random test points (the library has its own region)
BOXES = [  # lon0, lat0, lon1, lat1, weight
    (55.05, 24.95, 55.45, 25.30, 6),   # main city
    (54.95, 24.85, 55.20, 25.05, 2),   # Jebel Ali, Dubai South
    (55.30, 24.70, 55.60, 25.10, 1),   # inland
    (56.08, 24.76, 56.18, 24.84, 1),   # Hatta
]


def rnd_point(r):
    b = r.choices(BOXES, weights=[x[4] for x in BOXES])[0]
    return round(r.uniform(b[1], b[3]), 6), round(r.uniform(b[0], b[2]), 6)


def grid(lat, lon):
    e, n = TO_UTM.transform(lon, lat)
    e, n = int(e + 0.5), int(n + 0.5)
    sq = COLS[e // 100000 - 1] + ROWS[(n // 100000 + 5) % 20]
    return e, n, sq


def main():
    r = random.Random(20261213)
    encode = []
    fixed = [
        {"lat": 25.2646373680001, "lon": 55.3121682890001, "note": "Dubai Municipality web-service manual sample (main office), official Makani"},
        {"lat": 25.2647474540001, "lon": 55.3115426040001, "note": "Dubai Municipality web-service manual sample (second entrance), official Makani"},
        {"lat": 25.049095, "lon": 55.275528, "note": "Point from the Stack Overflow answer on Makani and MGRS"},
    ]
    pts = fixed + [{"lat": a, "lon": b} for a, b in (rnd_point(r) for _ in range(300))]
    for p in pts:
        e, n, sq = grid(p["lat"], p["lon"])
        row = dict(p)
        row["makani"] = "%05d %05d" % (e % 100000, n % 100000)
        row["mgrs"] = "40R %s %05d %05d" % (sq, e % 100000, n % 100000)
        encode.append(row)
    assert encode[0]["makani"] == "30032 95320" and encode[1]["makani"] == "29969 95333"

    decode = []
    for p in encode:
        mk = p["makani"]
        e = int(p["mgrs"].split()[2]) + (COLS.index(p["mgrs"].split()[1][0]) + 1) * 100000
        n_row = None
        for row in (27, 28):
            if ROWS[(row + 5) % 20] == p["mgrs"].split()[1][1]:
                n_row = row
        n = n_row * 100000 + int(mk[6:])
        lon, lat = TO_LL.transform(e, n)
        decode.append({"makani": mk, "lat": round(lat, 7), "lon": round(lon, 7), "square": p["mgrs"].split()[1],
                       "hatta": p["lon"] > 56})

    data = {
        "about": "Shared test cases for the makani npm and PyPI packages. Coordinates are WGS 84 degrees; "
                 "expected values come from PROJ (EPSG:32640), not from this library. "
                 "Source: Taza (https://taza.ae), makani.",
        "tolerance_deg": 2e-7,
        "encode": encode,
        "decode": decode,
        "decode_ambiguous": [
            {"makani": "10000 45000", "squares": ["CN", "DN"], "note": "Hatta (DN) and the inland desert of CN share these digits"},
        ],
        "decode_outside": ["50000 20000", "70000 10000", "60000 99000"],
        "parse": [
            {"in": "26036 71492", "out": "26036 71492"},
            {"in": "2603671492", "out": "26036 71492"},
            {"in": "26036-71492", "out": "26036 71492"},
            {"in": " 26036  71492 ", "out": "26036 71492"},
            {"in": "٢٦٠٣٦ ٧١٤٩٢", "out": "26036 71492"},
            {"in": "Makani No. 26036 71492", "out": "26036 71492"},
            {"in": "مكاني 26036 71492", "out": "26036 71492"},
            {"in": "26036 7149", "out": None},
            {"in": "26036 714921", "out": None},
            {"in": "abcde fghij", "out": None},
            {"in": "", "out": None},
        ],
        "mgrs": [
            {"in": "40R CN 26036 71492", "makani": "26036 71492"},
            {"in": "40RCN3003295320", "makani": "30032 95320"},
        ],
        "urls": [
            {"makani": "30032 95320", "makani_url": "https://www.makani.ae/q?l=E&m=30032%2095320"},
        ],
        "taza_url": [
            {"lat": 25.2646, "lon": 55.3122, "out": "https://taza.ae/map/#@25.26460,55.31220,16z"},
        ],
        "emirate": [
            {"in": "Dubai", "code": "AE-DU"}, {"in": "DXB", "code": "AE-DU"}, {"in": "دبي", "code": "AE-DU"},
            {"in": "إمارة دبيّ", "code": "AE-DU"}, {"in": "AE-DU", "code": "AE-DU"}, {"in": "ae-du", "code": "AE-DU"},
            {"in": "Abu Dhabi", "code": "AE-AZ"}, {"in": "abu-dhabi", "code": "AE-AZ"}, {"in": "أبو ظبي", "code": "AE-AZ"},
            {"in": "Emirate of Abu Dhabi", "code": "AE-AZ"}, {"in": "Sharjah", "code": "AE-SH"}, {"in": "الشارقة", "code": "AE-SH"},
            {"in": "Ajman", "code": "AE-AJ"}, {"in": "Umm al-Quwain", "code": "AE-UQ"}, {"in": "UAQ", "code": "AE-UQ"},
            {"in": "ام القيوين", "code": "AE-UQ"}, {"in": "RAK", "code": "AE-RK"}, {"in": "Ras al-Khaimah", "code": "AE-RK"},
            {"in": "رأس الخيمة", "code": "AE-RK"}, {"in": "Fujairah", "code": "AE-FU"}, {"in": "الفجيرة", "code": "AE-FU"},
            {"in": "Muscat", "code": None}, {"in": "", "code": None},
        ],
        "po_box": [
            {"in": "P.O. Box 12345", "out": "12345"}, {"in": "PO BOX 9440", "out": "9440"},
            {"in": "P O Box 1", "out": "1"}, {"in": "Box 4712, Dubai, UAE", "out": "4712"},
            {"in": "ص.ب 12345", "out": "12345"}, {"in": "ص ب ١٢٣٤٥", "out": "12345"},
            {"in": "صندوق بريد 777", "out": "777"}, {"in": "123456", "out": "123456"},
            {"in": "1234567", "out": None}, {"in": "0", "out": None}, {"in": "12a", "out": None},
            {"in": "", "out": None},
        ],
        "format_address": [
            {"fields": {"name": "Layla Hassan", "unit": "Apartment 1203", "building": "Example Tower", "street": "Al Marsa Street",
                        "area": "Dubai Marina", "makani": "2603671492", "po_box": "12345", "emirate": "dxb"},
             "lang": "en",
             "out": ["Layla Hassan", "Apartment 1203, Example Tower", "Al Marsa Street", "Dubai Marina",
                     "Makani 26036 71492", "P.O. Box 12345", "Dubai", "United Arab Emirates"]},
            {"fields": {"name": "ليلى حسن", "area": "دبي مارينا", "makani": "26036 71492", "po_box": "12345", "emirate": "Dubai"},
             "lang": "ar",
             "out": ["ليلى حسن", "دبي مارينا", "مكاني 26036 71492", "ص.ب 12345", "دبي", "الإمارات العربية المتحدة"]},
        ],
    }
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=1)
        f.write("\n")
    print("wrote", OUT, len(encode), "encode cases")


if __name__ == "__main__":
    main()

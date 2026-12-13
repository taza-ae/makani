"""Runs the shared tests/vectors.json (the JS package runs the same file)."""
import json
import os
import random
import unittest

import makani
from makani import address

HERE = os.path.dirname(os.path.abspath(__file__))
_candidates = [os.path.join(HERE, "..", "..", "tests", "vectors.json"), os.path.join(HERE, "vectors.json")]
with open(next(p for p in _candidates if os.path.exists(p)), encoding="utf-8") as f:
    V = json.load(f)
TOL = V["tolerance_deg"]


class Encode(unittest.TestCase):
    def test_encode(self):
        for c in V["encode"]:
            self.assertEqual(makani.encode(c["lat"], c["lon"]), c["makani"], c)

    def test_to_mgrs(self):
        for c in V["encode"]:
            self.assertEqual(makani.to_mgrs(c["lat"], c["lon"]), c["mgrs"], c)

    def test_official_samples(self):
        self.assertEqual(makani.encode(25.2646373680001, 55.3121682890001), "30032 95320")
        self.assertEqual(makani.encode(25.2647474540001, 55.3115426040001), "29969 95333")

    def test_outside_zone(self):
        for lat, lon in ((25.2, 53.9), (23.9, 55.3), (51.5, -0.1)):
            with self.assertRaises(makani.MakaniError):
                makani.encode(lat, lon)


class Decode(unittest.TestCase):
    def test_decode(self):
        for c in V["decode"]:
            d = makani.decode(c["makani"])
            hit = [x for x in d["candidates"] if abs(x["lat"] - c["lat"]) <= TOL and abs(x["lon"] - c["lon"]) <= TOL]
            self.assertTrue(hit, c)
            self.assertEqual(hit[0]["square"], c["square"])
            if c["hatta"]:
                self.assertEqual(hit[0]["region"], "hatta")
            else:
                self.assertIs(hit[0], d["candidates"][0], c)

    def test_ambiguous(self):
        for c in V["decode_ambiguous"]:
            d = makani.decode(c["makani"])
            self.assertTrue(d["ambiguous"])
            self.assertEqual([x["square"] for x in d["candidates"]], c["squares"])

    def test_outside(self):
        for mk in V["decode_outside"]:
            self.assertFalse(makani.is_valid_makani(mk), mk)
            with self.assertRaises(makani.MakaniError):
                makani.decode(mk)

    def test_round_trip_1000(self):
        r = random.Random(7)
        n = 0
        while n < 1000:
            lat, lon = r.uniform(24.6, 25.4), r.uniform(54.8, 56.25)
            if not makani.in_dubai(lat, lon):
                continue
            n += 1
            mk = makani.encode(lat, lon)
            self.assertTrue(makani.is_valid_makani(mk))
            d = makani.decode(mk)
            best = min(d["candidates"], key=lambda x: abs(x["lat"] - lat) + abs(x["lon"] - lon))
            self.assertLess(abs(best["lat"] - lat), 1e-5)
            self.assertLess(abs(best["lon"] - lon), 1e-5)
            self.assertEqual(makani.encode(best["lat"], best["lon"]), mk)


class Text(unittest.TestCase):
    def test_parse(self):
        for c in V["parse"]:
            if c["out"] is None:
                with self.assertRaises(makani.MakaniError):
                    makani.format_makani(c["in"])
                self.assertFalse(makani.is_valid_makani(c["in"]))
            else:
                self.assertEqual(makani.format_makani(c["in"]), c["out"])

    def test_mgrs(self):
        for c in V["mgrs"]:
            self.assertEqual(makani.from_mgrs(c["in"])["makani"], c["makani"])
            d = makani.from_mgrs(c["in"])
            self.assertEqual(makani.encode(d["lat"], d["lon"]), c["makani"])

    def test_urls(self):
        for c in V["urls"]:
            self.assertEqual(makani.makani_url(c["makani"]), c["makani_url"])
        for c in V["taza_url"]:
            self.assertEqual(makani.taza_url(c["lat"], c["lon"]), c["out"])
        self.assertTrue(makani.taza_url("30032 95320").startswith("https://taza.ae/map/#@25.26464,55.31217,"))


class Address(unittest.TestCase):
    def test_emirate(self):
        for c in V["emirate"]:
            e = address.emirate(c["in"])
            self.assertEqual(e["code"] if e else None, c["code"], c)
        self.assertEqual(len(address.EMIRATES), 7)

    def test_po_box(self):
        for c in V["po_box"]:
            self.assertEqual(address.parse_po_box(c["in"]), c["out"], c)
            self.assertEqual(address.is_valid_po_box(c["in"]), c["out"] is not None)
        self.assertEqual(address.format_po_box("12345", "ar"), "ص.ب 12345")

    def test_format_address(self):
        for c in V["format_address"]:
            self.assertEqual(address.format_address(c["fields"], lang=c["lang"]), c["out"])

    def test_postcode(self):
        self.assertFalse(address.HAS_POSTAL_CODES)
        self.assertEqual(address.postal_code_value(), "")
        self.assertEqual(address.postal_code_value(required=True), "00000")


if __name__ == "__main__":
    unittest.main()

"""Checks that the Python and JS packages give identical answers.

Run from the repo root: node tools/crosscheck.mjs | python tools/crosscheck.py
"""
import json
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "python", "src"))
import makani  # noqa: E402

rows = json.load(sys.stdin)
bad = 0
for r in rows:
    py = {"mk": makani.encode(r["lat"], r["lon"]), "mgrs": makani.to_mgrs(r["lat"], r["lon"]),
          "in": makani.in_dubai(r["lat"], r["lon"])}
    try:
        d = makani.decode(py["mk"])
    except makani.MakaniError:
        d = None
    same = all(py[k] == r[k] for k in py) and (d is None) == (r["d"] is None)
    if same and d:
        same = (d["square"] == r["d"]["square"] and d["ambiguous"] == r["d"]["ambiguous"]
                and len(d["candidates"]) == len(r["d"]["candidates"])
                and all(abs(a["lat"] - b["lat"]) < 2e-7 and abs(a["lon"] - b["lon"]) < 2e-7 and a["square"] == b["square"]
                        for a, b in zip(d["candidates"], r["d"]["candidates"])))
    if not same:
        bad += 1
        if bad < 5:
            print("differs:", r, py, d)
print("%d inputs, %d differ" % (len(rows), bad))
sys.exit(1 if bad else 0)

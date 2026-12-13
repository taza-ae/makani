// Prints the JS outputs for 5,000 seeded inputs; tools/crosscheck.py compares them with Python.
import * as makani from "../js/src/index.js";

let seed = 13;
const rand = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
const rows = [];
for (let i = 0; i < 5000; i++) {
  const lat = 24.55 + rand() * 0.9, lon = 54.7 + rand() * 1.6;
  const mk = makani.encode(lat, lon);
  let d = null;
  try {
    d = makani.decode(mk);
  } catch (e) {
    d = null;
  }
  rows.push({ lat, lon, mk, mgrs: makani.toMgrs(lat, lon), in: makani.inDubai(lat, lon), d });
}
process.stdout.write(JSON.stringify(rows));

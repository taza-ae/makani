// Runs the shared tests/vectors.json (the Python package runs the same file).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import * as makani from "../src/index.js";

const { address } = makani;
const here = new URL(".", import.meta.url);
const file = [new URL("../../tests/vectors.json", here), new URL("./vectors.json", here)].find((u) => existsSync(u));
const V = JSON.parse(readFileSync(file, "utf8"));
const TOL = V.tolerance_deg;

test("encode", () => {
  for (const c of V.encode) assert.equal(makani.encode(c.lat, c.lon), c.makani, JSON.stringify(c));
});

test("toMgrs", () => {
  for (const c of V.encode) assert.equal(makani.toMgrs(c.lat, c.lon), c.mgrs);
});

test("official Dubai Municipality samples", () => {
  assert.equal(makani.encode(25.2646373680001, 55.3121682890001), "30032 95320");
  assert.equal(makani.encode(25.2647474540001, 55.3115426040001), "29969 95333");
});

test("outside zone 40R throws", () => {
  for (const [lat, lon] of [[25.2, 53.9], [23.9, 55.3], [51.5, -0.1]]) {
    assert.throws(() => makani.encode(lat, lon), makani.MakaniError);
  }
});

test("decode", () => {
  for (const c of V.decode) {
    const d = makani.decode(c.makani);
    const hit = d.candidates.filter((x) => Math.abs(x.lat - c.lat) <= TOL && Math.abs(x.lon - c.lon) <= TOL);
    assert.ok(hit.length, JSON.stringify(c));
    assert.equal(hit[0].square, c.square);
    if (c.hatta) assert.equal(hit[0].region, "hatta");
    else assert.equal(hit[0], d.candidates[0]);
  }
});

test("ambiguous Hatta numbers", () => {
  for (const c of V.decode_ambiguous) {
    const d = makani.decode(c.makani);
    assert.equal(d.ambiguous, true);
    assert.deepEqual(d.candidates.map((x) => x.square), c.squares);
  }
});

test("numbers outside Dubai", () => {
  for (const mk of V.decode_outside) {
    assert.equal(makani.isValidMakani(mk), false);
    assert.throws(() => makani.decode(mk), makani.MakaniError);
  }
});

test("round trip on 1000 random points", () => {
  let seed = 7;
  const rand = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
  let n = 0;
  while (n < 1000) {
    const lat = 24.6 + rand() * 0.8, lon = 54.8 + rand() * 1.45;
    if (!makani.inDubai(lat, lon)) continue;
    n++;
    const mk = makani.encode(lat, lon);
    assert.ok(makani.isValidMakani(mk));
    const d = makani.decode(mk);
    const best = d.candidates.reduce((a, b) => (Math.abs(a.lat - lat) + Math.abs(a.lon - lon) <= Math.abs(b.lat - lat) + Math.abs(b.lon - lon) ? a : b));
    assert.ok(Math.abs(best.lat - lat) < 1e-5 && Math.abs(best.lon - lon) < 1e-5);
    assert.equal(makani.encode(best.lat, best.lon), mk);
  }
});

test("parse and format", () => {
  for (const c of V.parse) {
    if (c.out === null) {
      assert.throws(() => makani.formatMakani(c.in), makani.MakaniError);
      assert.equal(makani.isValidMakani(c.in), false);
    } else assert.equal(makani.formatMakani(c.in), c.out);
  }
});

test("MGRS", () => {
  for (const c of V.mgrs) {
    const d = makani.fromMgrs(c.in);
    assert.equal(d.makani, c.makani);
    assert.equal(makani.encode(d.lat, d.lon), c.makani);
  }
});

test("links", () => {
  for (const c of V.urls) assert.equal(makani.makaniUrl(c.makani), c.makani_url);
  for (const c of V.taza_url) assert.equal(makani.tazaUrl(c.lat, c.lon), c.out);
  assert.ok(makani.tazaUrl("30032 95320").startsWith("https://taza.ae/map/#@25.26464,55.31217,"));
});

test("emirates", () => {
  for (const c of V.emirate) {
    const e = address.emirate(c.in);
    assert.equal(e ? e.code : null, c.code, c.in);
  }
  assert.equal(address.EMIRATES.length, 7);
});

test("PO Box", () => {
  for (const c of V.po_box) {
    assert.equal(address.parsePoBox(c.in), c.out, c.in);
    assert.equal(address.isValidPoBox(c.in), c.out !== null);
  }
  assert.equal(address.formatPoBox("12345", "ar"), "ص.ب 12345");
});

test("address template", () => {
  for (const c of V.format_address) assert.deepEqual(address.formatAddress(c.fields, { lang: c.lang }), c.out);
});

test("postcode field", () => {
  assert.equal(address.HAS_POSTAL_CODES, false);
  assert.equal(address.postalCodeValue(), "");
  assert.equal(address.postalCodeValue(true), "00000");
});

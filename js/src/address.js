// UAE address helpers: emirates (EN/AR, ISO 3166-2), PO Box, postcode field, templates.
// The Python twin lives in python/src/makani/address.py; both pass tests/vectors.json.
// Source: Taza (https://taza.ae), makani. MIT licence.

import { MakaniError, formatMakani, westernDigits } from "./makani.js";

/** The seven emirates with ISO 3166-2 codes, English and Arabic names. */
export const EMIRATES = Object.freeze([
  { code: "AE-AZ", en: "Abu Dhabi", ar: "أبوظبي" },
  { code: "AE-DU", en: "Dubai", ar: "دبي" },
  { code: "AE-SH", en: "Sharjah", ar: "الشارقة" },
  { code: "AE-AJ", en: "Ajman", ar: "عجمان" },
  { code: "AE-UQ", en: "Umm Al Quwain", ar: "أم القيوين" },
  { code: "AE-RK", en: "Ras Al Khaimah", ar: "رأس الخيمة" },
  { code: "AE-FU", en: "Fujairah", ar: "الفجيرة" },
].map(Object.freeze));

export const COUNTRY = Object.freeze({ code: "AE", en: "United Arab Emirates", ar: "الإمارات العربية المتحدة" });

const ALIASES = {
  "AE-AZ": ["az", "ad", "auh", "abudhabi", "abuzaby", "abuzabi", "ابوظبي"],
  "AE-DU": ["du", "dxb", "dubai", "dubayy", "دبي"],
  "AE-SH": ["sh", "shj", "sharjah", "sharijah", "ashshariqah", "الشارقه", "شارقه"],
  "AE-AJ": ["aj", "ajm", "ajman", "عجمان"],
  "AE-UQ": ["uq", "uaq", "ummalquwain", "ummalqaiwain", "ummalqaywayn", "ummalquwwain", "امالقيوين"],
  "AE-RK": ["rk", "rak", "rasalkhaimah", "rasalkhaymah", "raskhaimah", "راسالخيمه"],
  "AE-FU": ["fu", "fuj", "fujairah", "fujeirah", "alfujairah", "الفجيره", "فجيره"],
};

const MARKS = /[̀-ͯؐ-ًؚ-ٰٟۖ-ۭ]/g;

function key(text) {
  let s = String(text).normalize("NFKD").toLowerCase();
  s = s.replace(MARKS, "").replace(/ـ/g, "");
  s = s.replace(/[أإآٱ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي");
  s = s.trim().replace(/^(the\s+)?emirate\s+of\s+|^ae-|^امار[هة]\s*/, "");
  s = s.replace(/\s*(emirate|امار[هة])$/, "");
  return s.replace(/[\s\-'’`.]+/g, "");
}

const LOOKUP = new Map();
for (const e of EMIRATES) {
  for (const a of [...ALIASES[e.code], e.en, e.ar, e.code]) LOOKUP.set(key(a), e);
}

/** Find an emirate by ISO code, English or Arabic name or common short form. */
export function emirate(text) {
  const e = LOOKUP.get(key(text));
  return e ? { ...e } : null;
}

// P.O. Box
const PO_PREFIX = /^\s*(p\.?\s*o\.?\s*b(ox)?\.?|post\s*office\s*box|po\s*box|box|ص\s*\.?\s*ب\.?|صندوق\s*بريد)\s*(no\.?|number|#|:)?\s*/i;

/**
 * Return the box number as a string of digits, or null if it is not a PO Box.
 * A format check (1-6 digits) only: it does not tell whether Emirates Post issued the box.
 */
export function parsePoBox(text) {
  if (text === null || text === undefined) return null;
  let s = westernDigits(String(text)).replace(PO_PREFIX, "").trim();
  s = s.replace(/[\s,]+(dubai|abu dhabi|sharjah|ajman|uae|u\.a\.e\.?|united arab emirates).*$/i, "");
  if (!/^\d{1,6}$/.test(s) || Number(s) === 0) return null;
  return String(Number(s));
}

/** True if the text is a well-formed UAE PO Box (1-6 digits, not zero). */
export const isValidPoBox = (text) => parsePoBox(text) !== null;

/** "P.O. Box 12345" or "ص.ب 12345". */
export function formatPoBox(text, lang = "en") {
  const n = parsePoBox(text);
  if (n === null) throw new Error(`not a PO Box number: ${JSON.stringify(text)}`);
  return (lang === "ar" ? "ص.ب " : "P.O. Box ") + n;
}

// Postcode field
/** The UAE has no postal codes. */
export const HAS_POSTAL_CODES = false;

export const POSTAL_CODE_GUIDANCE =
  "The UAE has no postal codes. Hide the postcode field for AE or make it optional " +
  "and send it empty. Ask for the emirate, area, street and building instead, and " +
  "optionally a Makani number and a P.O. Box. If a third-party form will not accept " +
  "an empty postcode, '00000' is the usual stand-in; it is a convention, not an " +
  "official code.";

/** What to send in a postcode field for a UAE address: "" or, if forced, "00000". */
export const postalCodeValue = (required = false) => (required ? "00000" : "");

// Address template
const LABELS = { en: { makani: "Makani" }, ar: { makani: "مكاني" } };

/**
 * Format a UAE address as an array of lines, top to bottom.
 * fields: name, organisation, unit, building, street, area, makani, poBox (or po_box), emirate.
 */
export function formatAddress(fields, { lang = "en", country = true } = {}) {
  const f = {};
  for (const [k, v] of Object.entries(fields || {})) f[k === "poBox" ? "po_box" : k] = v === null || v === undefined ? "" : String(v).trim();
  const lab = LABELS[lang === "ar" ? "ar" : "en"];
  const lines = [];
  for (const k of ["name", "organisation"]) if (f[k]) lines.push(f[k]);
  const ub = [f.unit, f.building].filter(Boolean).join(", ");
  if (ub) lines.push(ub);
  for (const k of ["street", "area"]) if (f[k]) lines.push(f[k]);
  if (f.makani) {
    try {
      lines.push(`${lab.makani} ${formatMakani(f.makani)}`);
    } catch (e) {
      if (e instanceof MakaniError) throw new Error(`makani: not a 10-digit Makani number: ${JSON.stringify(f.makani)}`);
      throw e;
    }
  }
  if (f.po_box) lines.push(formatPoBox(f.po_box, lang));
  if (f.emirate) {
    const e = emirate(f.emirate);
    lines.push(e ? (lang === "ar" ? e.ar : e.en) : f.emirate);
  }
  if (country) lines.push(lang === "ar" ? COUNTRY.ar : COUNTRY.en);
  return lines;
}

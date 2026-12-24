# Changelog

## 1.0.2 (24.12.2026)

- The npm and PyPI packages catch up with the repository: their pages link the demo, the full documentation, the
  changelog and Taza's other open data. The conversion code is the same as in 1.0.0.
- The documentation says which errors the address helpers raise.
- A link check runs on every push.

## 1.0.1 (17.12.2026)

- First release archived on Zenodo, with a DOI. The code and the npm and PyPI packages stay at 1.0.0.
- README: short FAQ, BibTeX, a link to the demo page and to the rest of Taza's open data. No code changed.
- The animated map starts with the first example on screen.

## 1.0.0 (14.12.2026)

First release.

- `decode`, `decodeAll`/`decode_all`, `encode`, `toMgrs`/`to_mgrs`, `fromMgrs`/`from_mgrs`, `isValidMakani`/`is_valid_makani`,
  `formatMakani`/`format_makani`, `parseMakani`/`parse_makani`, `inDubai`/`in_dubai`, `makaniUrl`/`makani_url`,
  `tazaUrl`/`taza_url`, `toUtm`/`to_utm`, `fromUtm`/`from_utm` in JavaScript and Python.
- Numbers are rounded to the nearest metre, as Dubai Municipality does; checked on 1,761 of its published entrances
  (all within 1.3 m) and the two samples of its web-service manual (exact).
- Hatta numbers that also fit the inland desert of square CN come back with `ambiguous: true` and both places.
- `address`: the seven emirates (EN/AR, ISO 3166-2), P.O. Box parsing and formatting, postcode-field guidance, address
  template in English and Arabic.
- Shared test vectors from PROJ; CI runs both packages and a JS/Python cross-check.

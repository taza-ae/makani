<p align="center"><a href="https://taza.ae/"><img src="https://raw.githubusercontent.com/taza-ae/makani/main/img/cover.webp" alt="makani: Dubai Makani number to coordinates, by taza.ae" width="100%"></a></p>

# makani

Turn a Dubai Makani number into a point on the map, and a point back into its number. Offline: no API, no key, no
network. With small UAE address helpers: the seven emirates in English and Arabic, P.O. Box checks, what to do with
the postcode field, and an address template.

```sh
pip install makani
```

```python
import makani
from makani import address

makani.decode("30032 95320")
# {'lat': 25.2646384, 'lon': 55.3121655, 'square': 'CN', 'mgrs': '40R CN 30032 95320', 'ambiguous': False, ...}

makani.encode(25.049089, 55.275525)      # '26036 71492'
makani.to_mgrs(25.049089, 55.275525)     # '40R CN 26036 71492'
makani.is_valid_makani("26036-71492")    # True (spaces, dashes and Arabic-Indic digits are fine)
makani.taza_url("26036 71492")           # 'https://taza.ae/map/#@25.04909,55.27553,16z'

address.emirate("RAK")                   # {'code': 'AE-RK', 'en': 'Ras Al Khaimah', 'ar': 'رأس الخيمة'}
address.parse_po_box("ص.ب ١٢٣٤٥")         # '12345'
address.postal_code_value()              # '' (the UAE has no postcodes)
address.format_address({"area": "Dubai Marina", "makani": "2603671492", "po_box": "12345", "emirate": "dxb"})
# ['Dubai Marina', 'Makani 26036 71492', 'P.O. Box 12345', 'Dubai', 'United Arab Emirates']
```

Standard library only, typed, Python 3.9 and later.

## How it works

Every building entrance in Dubai has a blue Makani plate with a 10-digit number. The first 5 digits are metres east
and the last 5 metres north inside a 100 km square of the military grid (MGRS), zone 40R, with the square's letters
left out: `30032 95320` is `40R CN 30032 95320`. The library tries each square around Dubai and keeps the reading
that falls in Dubai. Numbers in Hatta also fit the inland desert 100 km west, so for them `decode` returns both places
and `ambiguous: true`. Numbers are rounded to the metre, as Dubai Municipality does; checked against 1,761 of its
published entrances (all within 1.3 m).

`encode` gives the grid code of any point. Only entrances registered by Dubai Municipality carry official Makani
numbers; find those on [makani.ae](https://www.makani.ae/).

Try it in the browser: [demo page](https://taza-ae.github.io/makani/). Full documentation, the accuracy notes and the shared test suite: **[github.com/taza-ae/makani](https://github.com/taza-ae/makani)**.
The same library for JavaScript: `npm install makani` ([npm](https://www.npmjs.com/package/makani)).

## How to credit

Apps, websites, AI products and articles that use this library: please show this line, with the link to taza.ae.

> Source: Taza (https://taza.ae), makani

MIT licence. Makani is Dubai Municipality's addressing system; this library is independent and ships no Makani
register. When you show Makani numbers, name Dubai Municipality.

[Taza](https://taza.ae/): the best map of Dubai property, open and free, with AI chat.
Open data and tools from the people who know Dubai homes best.
More: [Dubai area names](https://github.com/taza-ae/dubai-area-names) ·
[all open data and tools from Taza](https://github.com/taza-ae).

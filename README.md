# Millennium Dawn division templates, 2000–2030

Build sheets for the Hearts of Iron IV mod **Millennium Dawn** (with **Outer Limits Division Designer** and **Millennium Dawn New Companies Expanded**). Each of 23 nations has a page with a year slider from 2000 to 2030 that shows the templates in use at each reform era, drawn like the in-game designer, plus an Army HQ template.

Live site: GitHub Pages, served from `docs/`.

## How it is built

- `data/*.js` – each nation's 2000 templates; `data/eras/*.js` – later reform eras.
- `data/md-units.json` – unit names, groups and slot rules read from the mod files (`tools/scan_units.py`).
- `gen.js` – converts and checks every template against Millennium Dawn's slot rules and writes `out/<nation>.html`.
- `hub.js` – the nation index.
- `data/md-equipment.json` – every equipment type, role, hull and designer slot in the playset, after load order (`tools/scan_equipment.py`).
- `data/md-designs.json` – Millennium Dawn's named designs, module tech years and each nation's 2000 order of battle (`tools/scan_variants.py`, `tools/scan_designs.py`).
- `data/equip-later.txt` – designs each nation adopts after 2000, and retirements.
- `data/equip-alt.txt` – real designs a nation did not field (losing bids, cancelled programmes, prototypes, concepts, export models), with a one-line history. `build_equipment.py` adds made-up but plausible designs (supplier bids, upgrades, national prototypes, all labelled *Made up*) until every type has about three designs per time period. Periods are the slider's eras, from `data/eras.json` (`node tools/eras.js`).
- `data/nation-equipment.json` – per nation, per vehicle type, the design for each year (`python -I tools/build_equipment.py`), shown on each nation page's Equipment designs tab.
- `build-pages.js` – copies everything into `docs/` for GitHub Pages.

```
node tools/eras.js
python -I tools/build_equipment.py
node gen.js
node hub.js
node build-pages.js
```

`gen.js` stops with a list of problems if any template breaks a designer rule (column types, regiment support, slot counts).

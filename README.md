# Millennium Dawn division templates, 2000–2030

Build sheets for the Hearts of Iron IV mod **Millennium Dawn** (with **Outer Limits Division Designer** and **Millennium Dawn New Companies Expanded**). Each of 23 nations has a page with a year slider from 2000 to 2030 that shows the templates in use at each reform era, drawn like the in-game designer, plus an Army HQ template.

Live site: GitHub Pages, served from `docs/`.

## How it is built

- `data/*.js` – each nation's 2000 templates; `data/eras/*.js` – later reform eras.
- `data/md-units.json` – unit names, groups and slot rules read from the mod files (`tools/scan_units.py`).
- `gen.js` – converts and checks every template against Millennium Dawn's slot rules and writes `out/<nation>.html`.
- `hub.js` – the nation index.
- `data/md-equipment.json` – every equipment type, role, hull and designer slot in the playset, after load order (`tools/scan_equipment.py`).
- `equip.js` – builds the Equipment types page from it.
- `build-pages.js` – copies everything into `docs/` for GitHub Pages.

```
node gen.js
node build-pages.js
```

`gen.js` stops with a list of problems if any template breaks a designer rule (column types, regiment support, slot counts).

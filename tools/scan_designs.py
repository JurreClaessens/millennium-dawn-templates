# Reads what the per-nation Equipment tab needs from the playset (load order applies):
#  - modules: every designer module, its category, English name and the earliest tech year that unlocks it
#  - hulls: tech year of every equipment (from the techs that enable it)
#  - oob: what each nation fields on 1 January 2000 (force_equipment_variants, ships, air wings,
#    stockpiles in its 2000 order-of-battle files), by type, producer, design name and amount
# Usage: python -I tools/scan_designs.py <workshop dir> <variants.json> <out.json> <tags,comma> <mod ids...>
import sys, os, re, glob, json
sys.path.insert(0, os.path.dirname(__file__))
from pdx import parse, get
from loc import effective_loc

W, VAR, OUT, TAGS, mods = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4].split(','), sys.argv[5:]

def effective(sub):
    files = {}
    for m in mods:
        base = os.path.join(W, m)
        for f in glob.glob(os.path.join(base, sub, '**', '*.txt'), recursive=True):
            files[os.path.relpath(f, base).replace('\\', '/').lower()] = (m, f)
    return files

def P(f): return parse(open(f, encoding='utf-8-sig', errors='replace').read())
loc, _ = effective_loc(W, mods)
clean = lambda t: re.sub(r'§.|£\S+|\$\w+\$', '', t or '').strip()

# modules
modules = {}
for rel, (m, f) in effective('common/units/equipment/modules').items():
    for k, _, v in P(f):
        if k != 'equipment_modules' or not isinstance(v, list): continue
        for mid, _, b in v:
            if isinstance(b, list):
                modules[mid] = dict(cat=get(b, 'category'), name=clean(loc.get(mid)) or mid, mod=m, year=None)

# tech years for modules and equipment
eqyear = {}
def tech_year(b):
    y = get(b, 'start_year')
    try: return int(y)
    except (TypeError, ValueError): return None
for rel, (m, f) in effective('common/technologies').items():
    for k, _, v in P(f):
        if k != 'technologies' or not isinstance(v, list): continue
        for tid, _, b in v:
            if not isinstance(b, list): continue
            y = tech_year(b)
            if y is None: continue
            for key, store in (('enable_equipment_modules', None), ('enable_equipments', eqyear)):
                lst = get(b, key)
                if not isinstance(lst, list): continue
                for x, _, _ in lst:
                    if key == 'enable_equipment_modules':
                        if x in modules and (modules[x]['year'] is None or y < modules[x]['year']): modules[x]['year'] = y
                    elif x not in eqyear or y < eqyear[x]: eqyear[x] = y

# order of battle on 1 January 2000
def scan_equipment(block, out, src):
    for k, _, v in block:
        if not isinstance(v, list): continue
        name = get(v, 'version_name') or get(v, 'variant_name')
        if name and k not in ('add_equipment_to_stockpile',):
            out.append(dict(type=k, owner=get(v, 'owner') or get(v, 'creator') or get(v, 'producer'), name=name,
                            amount=float(get(v, 'amount') or 1), src=src))
        elif k == 'add_equipment_to_stockpile' and (get(v, 'variant_name') or get(v, 'version_name')):
            out.append(dict(type=get(v, 'type'), owner=get(v, 'producer'), name=get(v, 'variant_name') or get(v, 'version_name'),
                            amount=float(get(v, 'amount') or 1), src=src))
        else:
            scan_equipment(v, out, src)
units = effective('history/units')
oob = {}
for tag in TAGS:
    rows = []
    for kind in ('nsb', 'bba', 'naval_mtg'):
        hit = units.get(f'history/units/{tag.lower()}_2000_{kind}.txt')
        if hit: scan_equipment(P(hit[1]), rows, kind)
    # stockpiles given in the country history file itself
    for rel, (m, f) in effective('history/countries').items():
        if os.path.basename(rel).upper().startswith(tag + ' '): scan_equipment(P(f), rows, 'history')
    for r in rows:
        if not r['owner']: r['owner'] = tag
    oob[tag] = rows

variants = json.load(open(VAR, encoding='utf-8'))
json.dump(dict(modules=modules, eqyear=eqyear, oob=oob, variants=variants), open(OUT, 'w', encoding='utf-8'), ensure_ascii=False)
print(len(modules), 'modules,', sum(1 for x in modules.values() if x['year']), 'with a tech year;', len(eqyear), 'equipment years')
for t in TAGS: print(t, len(oob[t]), 'oob rows,', len({(r['owner'], r['name']) for r in oob[t]}), 'designs')

# Lists every equipment type that the playset loads, from the files that win.
# usage: python -I scan_equipment.py <workshop dir> <out.json> <mod id>... (load order, MD first)
import sys, os, glob, json, re
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pdx import parse, get, getall
W, OUT, mods = sys.argv[1], sys.argv[2], sys.argv[3:]
files = {}
for m in mods:
    for f in glob.glob(os.path.join(W, m, 'common/units/equipment/*.txt')):
        files[os.path.basename(f)] = (m, f)          # later mods replace same path
from loc import effective_loc
loc, _ = effective_loc(W, mods)
eq = {}; roles = {}
for name, (m, f) in sorted(files.items()):
    root = parse(open(f, encoding='utf-8-sig', errors='replace').read())
    for k, _, v in root:
        if k == 'duplicate_archetypes' and isinstance(v, list):
            for rid, _, b in v:
                if isinstance(b, list):
                    t = get(b, 'type'); t = [x for x, _, _ in t] if isinstance(t, list) else [t]
                    roles[rid] = dict(file=name, mod=m, name=loc.get(rid, '') or loc.get(rid.replace('chassis', 'equipment').replace('airframe', 'equipment'), ''), base=get(b, 'archetype'), type=t)
        if k != 'equipments' or not isinstance(v, list): continue
        for eid, _, b in v:
            if not isinstance(b, list): continue
            slots = get(b, 'module_slots')
            sl = {}
            if isinstance(slots, list):
                for sk, _, sv in slots:
                    if isinstance(sv, list):
                        cats = get(sv, 'allowed_module_categories') or []
                        sl[sk] = {'req': get(sv, 'required') == 'yes', 'cats': [c for c, _, _ in cats] if isinstance(cats, list) else []}
            eq[eid] = dict(file=name, mod=m, name=loc.get(eid, ''), arch=get(b, 'is_archetype') == 'yes',
                parent=get(b, 'archetype') or get(b, 'parent'), year=get(b, 'year'), type=get(b, 'type'),
                group=get(b, 'group_by'), produced=get(b, 'can_be_produced') is None, slots=sl,
                default=get(b, 'default_modules') and [ (a, c) for a, _, c in get(b, 'default_modules') ] or [])
# which sub-units (battalions, companies, air wings) need each equipment type
used = {}
for m in mods[:1] + [x for x in mods if x == '3271021304']:
    for f in glob.glob(os.path.join(W, m, 'common/units/*.txt')):
        for k, _, v in parse(open(f, encoding='utf-8-sig', errors='replace').read()):
            if k != 'sub_units' or not isinstance(v, list): continue
            for uid, _, b in v:
                if not isinstance(b, list) or uid.startswith(('smol_', 'XS_', 'Team_')) or any(t in uid for t in ('zombie', 'walker', 'HACS', 'ALN_', 'space_', 'fake', 'HOL_')): continue
                need = get(b, 'need')
                if isinstance(need, list):
                    for e, _, _ in need: used.setdefault(e, set()).add(loc.get(uid, uid))
slotloc = {}
for e in eq.values():
    for sk in e['slots']: slotloc[sk] = loc.get(sk, '')
names = {}
for m in mods:
    try:
        for line in open(os.path.join(W, m, 'descriptor.mod'), encoding='utf-8-sig', errors='replace'):
            mm = re.match(r'name\s*=\s*"(.*)"', line)
            if mm: names[m] = mm.group(1)
    except OSError: pass
json.dump({'mods': names, 'slotloc': slotloc, 'used': {k: sorted(v) for k, v in used.items()}, 'files': {k: v[0] for k, v in files.items()}, 'roles': roles, 'equipment': eq}, open(OUT, 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
print(len(files), 'files,', len(eq), 'equipment,', len(roles), 'roles')

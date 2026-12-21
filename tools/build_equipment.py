# Builds data/nation-equipment.json: for each nation, per vehicle type, a timeline of designs.
#  - 2000: the design the nation fields at the start (its 2000 order-of-battle files), with the
#    exact modules of Millennium Dawn's own design of that name.
#  - later: data/equip-later.txt. Modules come from Millennium Dawn's design of the same name if
#    there is one; otherwise from the base design, moved to the newest hull and module of each
#    family unlocked by that year.
# Run from the repo folder: python -I tools/build_equipment.py
import json, re, sys, os
from collections import defaultdict
sys.path.insert(0, os.path.dirname(__file__))
from eqlib import E, R, ROLES, BYROLE, role_of, base_arch, hull_of

D = json.load(open('data/md-designs.json', encoding='utf-8'))
MOD, EQY = D['modules'], D['eqyear']
NATIONS = {'us': 'USA', 'ru': 'SOV', 'cn': 'CHI', 'uk': 'ENG', 'fr': 'FRA', 'de': 'GER', 'tr': 'TUR', 'ir': 'PER', 'il': 'ISR',
           'in': 'RAJ', 'pk': 'PAK', 'jp': 'JAP', 'kr': 'KOR', 'pl': 'POL', 'it': 'ITA', 'es': 'SPR', 'nl': 'HOL', 'ua': 'UKR',
           'sy': 'SYR', 'iq': 'IRQ', 'sa': 'SAU', 'kp': 'NKO', 'tw': 'TAI'}
errs = []

# --- Millennium Dawn designs by name
byname = defaultdict(list)
for v in D['variants']:
    if v['name'] and '\n' not in v['name']: byname[v['name']].append(v)
def md_design(name, owner=None, role=None):
    l = [v for v in byname.get(name, []) if role is None or role_of(v['type']) == role]
    for ok in (lambda v: v['tag'] == owner and v['modules'], lambda v: v['modules'], lambda v: v['tag'] == owner, lambda v: True):
        x = [v for v in l if ok(v)]
        if x: return x[-1]   # the last one defined is the newest refit in MD's files

# --- hulls
def hull_year(h):
    y = EQY.get(h) or (E.get(h) or {}).get('year')
    return int(y) if y else 0
HULLS = defaultdict(list)   # base archetype -> [(year, hull id)]
for k, v in E.items():
    if not v['arch'] and v['parent'] in E and E[v['parent']]['arch'] and v['parent'] not in R and v['file'] not in ('MD_x_tank_chassis.txt', 'MD_x_plane_airframes.txt'):
        if re.search(r'_\d+$', k): HULLS[v['parent']].append((hull_year(k), k))
for l in HULLS.values(): l.sort()
def newest_hull(role, year, at_least):
    b = base_arch(role); best = at_least
    for y, h in HULLS.get(b, []):
        if y and y <= year and y >= hull_year(best or ''): best = h
    return best
def role_type(role, hull):   # medium_tank_chassis_3 -> medium_tank_flame_chassis_3 for the IFV role
    b = base_arch(role)
    return role + hull[len(b):] if role != b and hull and hull.startswith(b) else hull

# --- module families: x_gen1, x_gen2 ... / x, x_2, x_3
def family(mid):
    m = re.match(r'^(.*?)(?:_gen_?|_)(\d+)$', mid)
    return (m.group(1), int(m.group(2))) if m else (mid, 1)
FAM = defaultdict(list)
for mid, m in MOD.items(): FAM[family(mid)[0]].append((family(mid)[1], mid))
def modernize(mid, year):
    if mid == 'empty' or mid not in MOD: return mid
    f, lv = family(mid); cat = MOD[mid]['cat']; best = mid
    for l2, m2 in sorted(FAM[f]):
        y = MOD[m2]['year']
        if l2 > lv and MOD[m2]['cat'] == cat and y and y <= year: best = m2
    return best

# Categories each slot takes: the equipment file's list plus what MD's own designs put there.
SEEN = defaultdict(set)
for v in D['variants']:
    r = role_of(v['type'] or '')
    if r:
        for s, m in v['modules'].items():
            if m in MOD: SEEN[(base_arch(r), s)].add(MOD[m]['cat'])
def fit(role, mods):
    """Keep only modules the target designer accepts in that slot."""
    b = base_arch(role); S = (E.get(b) or {}).get('slots', {})
    ok = lambda s, m: m == 'empty' or (MOD.get(m) or {}).get('cat') in set(S[s]['cats']) | SEEN[(b, s)]
    return {s: m for s, m in mods.items() if s in S and ok(s, m)}
def slots_of(role):
    return list((E.get(base_arch(role)) or {}).get('slots', {}).keys())

def entry(year, name, role, modules, hull, src, base=None, planned=False, others=None):
    sl = slots_of(role)
    mods = [(s, modules[s]) for s in sl if s in modules and modules[s] != 'empty'] + \
           [(s, m) for s, m in modules.items() if s not in sl and m != 'empty']
    return dict(y=year, n=name, src=src, base=base, plan=planned, hull=hull, hy=hull_year(hull or ''),
                hn=(E.get(hull) or {}).get('name') or hull, m=[[s, m] for s, m in mods], o=others or [])

# --- start of the game
def start(tag):
    agg = defaultdict(float)
    for r in D['oob'][tag]:
        ro = role_of(r['type'])
        if ro in BYROLE and r['name'] and '\n' not in r['name']: agg[(BYROLE[ro], r['owner'], r['name'], r['type'])] += r['amount']
    by = defaultdict(list)
    for (c, o, n, t), a in agg.items(): by[c].append(dict(owner=o, name=n, type=t, amount=a, hy=hull_year(hull_of(t) or '')))
    out = {}
    for c, l in by.items():
        tot = sum(x['amount'] for x in l)
        cand = sorted([x for x in l if x['amount'] >= 0.03 * tot] or l, key=lambda x: (x['hy'], x['amount']), reverse=True)
        m = cand[0]; v = md_design(m['name'], m['owner'], ROLES[c][0])
        hull = hull_of(m['type'])
        others = [[x['name'], round(x['amount'])] for x in sorted(l, key=lambda x: -x['amount']) if x is not m][:5]
        out[c] = [entry(2000, m['name'], ROLES[c][0], (v or {}).get('modules', {}), hull, 'start', planned=False, others=others)]
        out[c][0]['maker'] = m['owner'] if m['owner'] != tag else None
    return out

# --- later designs
later = defaultdict(list); cur = None
for ln in open('data/equip-later.txt', encoding='utf-8'):
    ln = ln.strip()
    if not ln or ln.startswith('#'): continue
    if ln.startswith('['): cur = ln.strip('[]'); continue
    if re.match(r'^\d{4} \w+ -$', ln):   # retired: "2006 BB -"
        y, c, _ = ln.split(); later[cur].append(dict(plan=False, y=int(y), c=c, n=None, base=None)); continue
    m = re.match(r'^(\?)?(\d{4}) (\w+) (.+?)(?: < (.+))?$', ln)
    if not m: errs.append('bad line: ' + ln); continue
    later[cur].append(dict(plan=bool(m.group(1)), y=int(m.group(2)), c=m.group(3), n=m.group(4), base=m.group(5)))

result = {}
for code, tag in NATIONS.items():
    T = start(tag)
    for L in sorted(later[tag], key=lambda x: x['y']):
        c = L['c']
        if c not in ROLES: errs.append(f'{tag}: unknown type {c}'); continue
        role = ROLES[c][0]
        if L['n'] is None:
            if c not in T: errs.append(f'{tag}: retires {c} it never had')
            else: T[c].append(dict(y=L['y'], n=None, m=[], src='retired', hull=None, o=[]))
            continue
        prev = next((e for e in reversed(T.get(c, [])) if e['n']), None)
        own = md_design(L['n'], tag, role)
        anyrole = md_design(L['n'], tag)
        if not own and anyrole and anyrole['modules'] and BYROLE.get(role_of(anyrole['type'])):
            errs.append(f'{tag} {L["n"]}: MD has this design as {BYROLE[role_of(anyrole["type"])]}, not {c}')
        if own and own['modules'] and not L['base']:
            mods, hull, src, basename = own['modules'], hull_of(own['type']), 'md', None
        else:
            if L['base']:
                b = md_design(L['base'], tag, role)
                if not b:
                    # a design of this page already (an earlier line, or the start design)
                    pe = next((e for es in T.values() for e in es if e['n'] == L['base']), None)
                    if pe and pe['m'] and BYROLE.get(role_of(pe['hull'] or '')) is not None or (pe and pe['m']):
                        b = dict(modules=dict(pe['m']), type=pe['hull'], name=pe['n'], tag=tag)
                if not b or not b.get('modules'):
                    errs.append(f'{tag} {L["y"]} {L["n"]}: base "{L["base"]}" not found as a {c} design with modules'); continue
                br = role_of(b['type']) if b.get('type') else role
                naval = ROLES[c][2] == 'Naval' and BYROLE.get(br) and ROLES[BYROLE[br]][2] == 'Naval'
                if br not in (role, base_arch(role)) and BYROLE.get(br) != c and not naval:
                    errs.append(f'{tag} {L["n"]}: base "{L["base"]}" is a {br}, not {role}'); continue
                bm, bh, basename = b['modules'], hull_of(b['type']) if b.get('type') else None, L['base']
            elif own:
                bm, bh, basename = own['modules'], hull_of(own['type']), None
            elif prev and prev['m']:
                bm, bh, basename = dict(prev['m']), prev['hull'], prev['n']
            else:
                errs.append(f'{tag} {L["y"]} {L["n"]}: no base design for {c}'); continue
            year = min(L['y'], 2030)
            mods = fit(role, {s: modernize(x, year) for s, x in bm.items()})
            hull, src = newest_hull(role, year, bh), 'derived'
        T.setdefault(c, []).append(entry(L['y'], L['n'], role, mods, hull, src, basename, L['plan']))
    for c, es in T.items():
        for e in es:
            e['t'] = role_type(ROLES[c][0], e['hull']) if e.get('hull') else None
    result[code] = {c: T[c] for c in ROLES if c in T}

names = {mid: MOD[mid]['name'] for es in result.values() for t in es.values() for e in t for _, mid in e['m'] if mid in MOD}
slotn = json.load(open('data/md-equipment.json', encoding='utf-8'))['slotloc']
json.dump(dict(roles={k: [v[1], v[2]] for k, v in ROLES.items()}, modname=names, slotname=slotn, nations=result),
          open('data/nation-equipment.json', 'w', encoding='utf-8'), ensure_ascii=False)
n = sum(len(t) for es in result.values() for t in es.values())
print(f'{n} designs for {len(result)} nations')
if errs: print('PROBLEMS:\n' + '\n'.join(errs)); sys.exit(1)

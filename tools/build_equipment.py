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


# ===================== Alternatives: about 3 designs per type per time period =====================
# Time periods are the slider's eras (data/eras.json, from tools/eras.js). Each period of each type shows
# the designs in service then, real designs that were not fielded (data/equip-alt.txt) and, to reach
# three, made-up but plausible ones: a bid from a real supplier nation, an upgrade in the nation's own
# naming style, or a national prototype.
import zlib
ERAS = json.load(open('data/eras.json', encoding='utf-8'))
TAG_OF = NATIONS
CODE_OF = {t: c for c, t in NATIONS.items()}
COUNTRY = {'us': 'the United States', 'ru': 'Russia', 'cn': 'China', 'uk': 'the United Kingdom', 'fr': 'France', 'de': 'Germany',
           'tr': 'Turkey', 'ir': 'Iran', 'il': 'Israel', 'in': 'India', 'pk': 'Pakistan', 'jp': 'Japan', 'kr': 'South Korea',
           'pl': 'Poland', 'it': 'Italy', 'es': 'Spain', 'nl': 'the Netherlands', 'ua': 'Ukraine', 'sy': 'Syria', 'iq': 'Iraq',
           'sa': 'Saudi Arabia', 'kp': 'North Korea', 'tw': 'Taiwan'}
# Who could plausibly bid for each nation's orders: (nation, from, to)
SUP = {
 'us': ['de', 'uk', 'il', 'kr', 'fr', 'it'], 'ru': [], 'cn': ['ru', ('ua', 2000, 2013)],
 'uk': ['us', 'de', 'fr', 'it', 'kr'], 'fr': ['de', 'us', 'uk', 'it'], 'de': ['fr', 'us', 'uk', 'it', 'kr'],
 'tr': ['us', 'de', 'kr', 'it', 'fr', 'il'], 'ir': ['ru', 'cn', 'kp'], 'il': ['us', 'de'],
 'in': ['ru', 'fr', 'us', 'il', 'uk', 'de', 'kr'], 'pk': ['cn', 'tr', ('us', 2001, 2030), 'ua'], 'jp': ['us', 'uk', 'it'],
 'kr': ['us', 'de', 'fr', 'uk'], 'pl': ['us', 'de', 'kr', 'uk', 'it', 'fr'], 'it': ['de', 'us', 'fr', 'uk'],
 'es': ['de', 'fr', 'us', 'it', 'uk'], 'nl': ['de', 'us', 'uk', 'fr', 'kr'],
 'ua': [('ru', 2000, 2013), 'pl', 'tr', ('us', 2014, 2030), ('de', 2014, 2030), ('uk', 2014, 2030), ('fr', 2014, 2030)],
 'sy': ['ru', 'cn', 'ir', 'kp'], 'iq': ['ru', 'cn', 'ua', ('us', 2004, 2030), ('kr', 2004, 2030), 'fr'],
 'sa': ['us', 'uk', 'fr', 'de', 'cn', 'tr'], 'kp': ['ru', 'cn'], 'tw': ['us', 'fr', 'de'],
}
SOVIET = {'ru', 'ua', 'sy', 'iq', 'kp', 'ir'}
KIND_ORDER = ['lost', 'cancelled', 'proto', 'concept', 'export']

def salt(*a): return zlib.crc32('|'.join(map(str, a)).encode())
def live(es, a, b):
    """Designs of a timeline in service at some point in [a, b]."""
    out = []; before = None
    for e in es:
        if e['y'] <= a: before = e
        elif e['y'] <= b and e['n']: out.append(e)
    return ([before] if before and before['n'] else []) + out
def at(es, y):
    cur = None
    for e in es:
        if e['y'] <= y: cur = e
    return cur if cur and cur['n'] else None

# Modules a rival maker would pick: in some slots, another family of the same category, newest by that year.
BYCAT = defaultdict(list)
for mid, m in MOD.items():
    if m.get('year'): BYCAT[m['cat']].append(mid)
def vary(role, mods, year, s):
    out = dict(mods); i = 0
    for slot, mid in mods.items():
        i += 1
        if mid not in MOD or not (s >> i) & 1: continue
        f = family(mid)[0]
        best = {}
        for m2 in BYCAT[MOD[mid]['cat']]:
            f2, l2 = family(m2)
            if f2 != f and MOD[m2]['year'] <= year and (f2 not in best or l2 > family(best[f2])[1]): best[f2] = m2
        c = sorted(best.values(), key=lambda m: -MOD[m]['year'])[:3]
        if c: out[slot] = c[s % len(c)]
    return fit(role, out)
def older(mods):
    out = {}
    for slot, mid in mods.items():
        f, lv = family(mid)
        lower = [m for l, m in FAM.get(f, []) if l == lv - 1 and m in MOD and MOD[m]['cat'] == MOD[mid]['cat']] if mid in MOD else []
        out[slot] = lower[0] if lower else mid
    return out

# --- names in each nation's own style
def bump_token(name, code):
    m = re.search(r'SEPv(\d)', name)
    if m: return name[:m.start(1)] + str(int(m.group(1)) + 1) + name[m.end(1):]
    if re.search(r'\bSEP\b', name): return re.sub(r'\bSEP\b', 'SEPv2', name, count=1)
    m = re.search(r'\b(Blk|Block) (\d+)', name)
    if m: return name[:m.start(2)] + str(int(m.group(2)) + 10) + name[m.end(2):]
    m = re.search(r'(Flight|Batch|Block|Mk|Mark|Tranche)\s*(\d+)', name)
    if m: return name[:m.start(2)] + str(int(m.group(2)) + (10 if m.group(1) == 'Block' and int(m.group(2)) >= 10 else 1)) + name[m.end(2):]
    m = re.search(r'\bM(\d+)A(\d+)', name)
    if m: return name[:m.start(2)] + str(int(m.group(2)) + 1) + name[m.end(2):]
    m = re.search(r'(\d)A(\d+)\b', name)            # Leopard 2A4 -> 2A5
    if m: return name[:m.start(2)] + str(int(m.group(2)) + 1) + name[m.end(2):]
    return None
LOCAL = {'pl': 'PL', 'tr': 'T', 'it': 'IT', 'es': 'E', 'nl': 'NL', 'sa': 'SA', 'in': 'I', 'pk': 'P', 'kr': 'K', 'jp': 'J', 'tw': 'T',
         'il': 'I', 'iq': 'IQ', 'sy': 'S', 'ua': 'U', 'ir': 'I', 'uk': 'UK', 'de': 'G', 'fr': 'F', 'us': 'US', 'ru': 'R', 'cn': 'C', 'kp': 'K'}
def local_name(name, code):
    """A foreign design adapted at home: F-16C -> F-16PL, Leopard 2A4 -> Leopard 2PL."""
    w = name.split(' ')
    for i, x in enumerate(w):
        m = re.match(r'^([A-Za-z]+-?\d+)[A-Z]*\d*\+?$', x) or re.match(r'^(\d+)A\d+$', x)
        if m: w[i] = m.group(1) + LOCAL[code]; return ' '.join(w)
    return None
def upgrade_name(name, code, group, foreign=False):
    if foreign and group != 'Naval':
        n = local_name(name, code)
        if n and n != name: return n
    cls = re.search(r'\s+[Cc]lass\b', name)
    if group == 'Naval' and cls:
        b = bump_token(name, code)
        if b: return b
        stem = name[:cls.start()]
        if code in SOVIET: return stem + ' II Class'
        if code == 'cn' and re.search(r'Type \d+[A-Z]?$', stem): return stem + ('A' if stem[-1].isdigit() else chr(ord(stem[-1]) + 1)) + ' Class'
        return stem + {'us': ' Class Flight II', 'uk': ' Class Batch 2', 'jp': ' Kai Class', 'kr': ' Class Batch-II',
                       'tw': ' Class Batch 2', 'in': ' Class (P-II)'}.get(code, ' Class (mid-life update)')
    b = bump_token(name, code)
    if b: return b
    tok = re.search(r'\b([A-Z][A-Za-z]{0,4}-?\d+[A-Za-z]*\d?)\b', name)   # T-72B, BMP-2, Su-27S, J-10, ZBD-04, K9
    if code in SOVIET and tok:
        t = tok.group(1); t2 = t + ('2' if t.endswith('M') else 'M')
        return name[:tok.start()] + t2 + name[tok.end():]
    if code == 'cn' and tok:
        t = tok.group(1); t2 = t + 'A' if t[-1].isdigit() else t[:-1] + chr(min(ord(t[-1]) + 1, ord('Z')))
        return name[:tok.start()] + t2 + name[tok.end():]
    if code == 'jp': return name + ' Kai'
    if code in ('us', 'tw', 'tr', 'kr', 'sa') and group in ('Air', 'Carrier air'): return name + ' Block II'
    if code == 'fr': return name + ' Rénové'
    if code in ('in', 'pk', 'il', 'uk'): return name + ' Mk 2'
    if code in ('de', 'pl', 'it', 'es', 'nl'): return name + ' NG'
    if code == 'kr' and group == 'Ground': return name + ' PIP'
    return name + ' II'
US_PRE = {'Ground': 'XM', 'AH': 'YAH-', 'TH': 'YUH-', 'BMB': 'XB-', 'TRA': 'YC-', 'MTRA': 'YC-', 'UAV': 'XQ-', 'CVUAV': 'XQ-'}
US_NAV = {'PB': 'PC(X)', 'CORV': 'LCS(X)', 'SCORV': 'LCS(X)', 'FF': 'FFG(X)', 'SFF': 'FFG(X)', 'DD': 'DDG(X)', 'SDD': 'DDG(X)', 'CG': 'CG(X)',
          'BC': 'CG(X)', 'BB': 'BBG(X)', 'LHD': 'LHA(X)', 'CV': 'CVN(X)', 'SSK': 'SSN(X)', 'SSBN': 'SSBN(X)'}
CN_PRE = {'MBT': 'ZTZ-', 'IFV': 'ZBD-', 'APC': 'ZSL-', 'LT': 'ZTQ-', 'SPG': 'PLZ-', 'MLRS': 'PHL-', 'SPAA': 'PGZ-', 'AH': 'Z-', 'TH': 'Z-'}
def proto_name(code, c, group, main, s):
    n = s % 89 + 11
    if code == 'us':
        if group == 'Naval': return US_NAV.get(c, 'X-ship') + ' Concept ' + 'ABCD'[s % 4]
        if group == 'Ground': return f'XM{1300 + s % 600}'
        if c in US_PRE: return US_PRE[c] + str(70 + s % 25)
        return f'YF-{60 + s % 30}'
    if code in ('ru', 'ua', 'kp') or (code in SOVIET and code != 'ir'):
        if group == 'Naval': return f'Project {20000 + s % 9000}'
        if group == 'Ground': return f'Object {100 + s % 900}'
        if group == 'Helicopters': return f'Mil project {n}'
        return f'Sukhoi T-{n}' if c in ('LF', 'LMR', 'MRF', 'ASF', 'CVMR', 'CVF', 'CVL', 'CVLF') else f'Izdeliye {100 + s % 900}'
    if code == 'cn':
        if group == 'Naval': return f'Type 0{50 + s % 49} Class'
        if c in CN_PRE: return CN_PRE[c] + str(n)
        return {'Air': 'J-X', 'Carrier air': 'J-X'}.get(group, 'X-') + str(s % 9 + 1)
    if code == 'jp': return f'Type {n} (prototype)'
    if code == 'kr': return f'K{100 + s % 800} (prototype)'
    if code == 'uk' and group == 'Ground': return f'FV{400 + s % 600} (prototype)'
    stem = re.sub(r'\s+[Cc]lass\b.*', '', main)
    stem = re.split(r'[\s(]', stem)[0] if group != 'Naval' else stem
    if group == 'Naval': return ('Future ' + stem + ' Class') if s % 2 else (stem + ' NG Class')
    return stem + ' ' + ['NG', 'Evolution', 'Next', 'Plus', 'XR'][s % 5]

def mk(kind, y, name, role, mods, hull, note, maker=None, base=None, p=0):
    e = entry(y, name, role, mods, hull, 'alt', base)
    e.update(k=kind, nt=note, p=p, maker=maker)
    e['t'] = role_type(role, hull) if hull else None
    return e

def any_design(c, y, prefer=()):
    """A design of this type with modules from any nation near year y (to build a real alternative on)."""
    best = None
    for code in list(prefer) + list(result):
        e = at(result.get(code, {}).get(c, []), y)
        if e and e['m']: return e
    return best

altfile = defaultdict(list); cur = None
for ln in open('data/equip-alt.txt', encoding='utf-8'):
    ln = ln.strip()
    if not ln or ln.startswith('#'): continue
    if ln.startswith('['): cur = ln.strip('[]'); continue
    m = re.match(r'^(\d{4}) (\w+) (\w+) (.+?)(?: < (.+?))?\s*\|\s*(.+)$', ln)
    if not m: errs.append('bad alt line: ' + ln); continue
    y, c, k, n, b, nt = m.groups()
    if c not in ROLES: errs.append(f'{cur} alt {n}: unknown type {c}'); continue
    if k not in KIND_ORDER: errs.append(f'{cur} alt {n}: unknown kind {k}'); continue
    altfile[cur].append(dict(y=int(y), c=c, k=k, n=n, base=b, nt=nt))

ALTS = {}; nreal = nmade = 0; short = 0
for code, tag in NATIONS.items():
    T = result[code]; periods = ERAS[code]; A = defaultdict(list)
    own_names = {e['n'] for es in T.values() for e in es if e['n']}
    pix = lambda y: next(i for i, (a, b, _) in enumerate(periods) if a <= y <= b)
    # real ones
    for L in altfile.get(tag, []):
        c, role = L['c'], ROLES[L['c']][0]
        if L['n'] in own_names: errs.append(f'{tag} alt {L["n"]}: already in service on this page'); continue
        md = md_design(L['n'], tag, role) or md_design(L['n'], None, role)
        if md and md['modules'] and not L['base']:
            mods, hull, base = md['modules'], hull_of(md['type']), None
        else:
            if L['base']:
                bd = md_design(L['base'], None, role)
                b = dict(m=list(bd['modules'].items()), hull=hull_of(bd['type']), n=L['base']) if bd and bd['modules'] else \
                    next((e for es in result.values() for e in es.get(c, []) if e['n'] == L['base'] and e['m']), None)
                if not b: errs.append(f'{tag} alt {L["n"]}: base "{L["base"]}" not found'); continue
            else:
                b = at(T.get(c, []), L['y'])
                if not b or not b['m']: b = any_design(c, L['y'], [x if isinstance(x, str) else x[0] for x in SUP[code]])
            if b and b['m']:
                mods = fit(role, {s: modernize(x, L['y']) for s, x in dict(b['m']).items()})
                if L['k'] == 'export': mods = older(mods)
                else: mods = vary(role, mods, L['y'], salt(L['n']))
                hull, base = newest_hull(role, L['y'], b['hull']), b['n']
            else:   # fixed models (transport helicopters): no designer
                b = at(T.get(c, []), L['y']) or any_design(c, L['y'])
                mods, hull, base = {}, newest_hull(role, L['y'], (b or {}).get('hull')), None
        A[c].append(mk(L['k'], L['y'], L['n'], role, mods, hull, L['nt'], base=base, p=pix(L['y']))); nreal += 1
    # fill each period to three designs
    for c in T:
        role, group = ROLES[c][0], ROLES[c][2]
        used = set()
        for i, (a, b, _) in enumerate(periods):
            ins = live(T[c], a, b)
            if not ins: continue
            have = len(ins) + sum(1 for x in A[c] if x['p'] == i)
            names = {e['n'] for e in ins} | {x['n'] for x in A[c] if x['p'] == i}
            main = ins[-1]; mid = (a + b) // 2
            plan = []
            # bids from supplier nations
            for sp in SUP[code]:
                s_code, f, t = (sp, 2000, 2030) if isinstance(sp, str) else sp
                if not (f <= b and a <= t): continue
                d = at(result[s_code].get(c, []), min(max(mid, f), t)) or at(result[s_code].get(c, []), min(b, t))
                if d and d['n'] not in names and d['n'] not in own_names and (d.get('hy') or 0) >= (main.get('hy') or 0) - 5: plan.append(('bid', s_code, d))
            ups = ('upgrade', None, None); pro = ('rival', None, None)
            if plan: k = i % len(plan); plan = plan[k:] + plan[:k]
            fresh = [x for x in plan if x[2]['n'] not in used]; stale = [x for x in plan if x[2]['n'] in used]
            order = fresh[:1] + [ups] + fresh[1:2] + [pro] + fresh[2:] + [('rival', k, None) for k in range(1, 6)] + stale
            for kind, s_code, d in order:
                if have >= 3: break
                s = salt(code, c, i, kind, s_code)
                if kind == 'bid' and d['n'] in names: continue
                if kind == 'bid':
                    note = (f"Made up: an imagined bid by {COUNTRY[s_code]} with its {d['n']}, which lost to the {main['n']}.")
                    x = dict(d); x.update(k='made', nt=note, p=i, y=max(a, d['y']), maker=TAG_OF[s_code], src='alt', base=None, o=[])
                    x['bid'] = s_code
                elif kind == 'upgrade':
                    w0 = main['n'].split(' ')[0]
                    foreign = any((e['n'] == main['n'] or (re.search(r'\d', w0) and e['n'] and e['n'].split(' ')[0] == w0)) and e['y'] < main['y'] for oc, es in result.items() if oc != code for e in es.get(c, []))
                    n = upgrade_name(main['n'], code, group, foreign or bool(main.get('maker')))
                    if not n or n in names or n in own_names or n in used: continue
                    yr = min(b, 2030)
                    if main['m']:
                        mods = fit(role, {sl: modernize(m, yr) for sl, m in main['m']})
                        if mods == dict(main['m']): mods = vary(role, mods, yr, s)
                    else: mods = {}
                    hull = newest_hull(role, yr, main['hull'])
                    x = mk('made', mid, n, role, mods, hull, f"Made up: an upgrade of the {main['n']} that could have been proposed in this period but was not ordered. Newest hull and modules unlocked by {yr}.", base=main['n'], p=i)
                else:
                    n = proto_name(code, c, group, main['n'], s)
                    if n in names or n in own_names or n in used: continue
                    mods = vary(role, fit(role, {sl: modernize(m, mid) for sl, m in main['m']}), mid, s | 1) if main['m'] else {}
                    hull = newest_hull(role, mid, main['hull'])
                    x = mk('made', mid, n, role, mods, hull, f"Made up: a plausible national prototype that competed with the {main['n']} and lost, using different makers' modules.", base=main['n'], p=i)
                A[c].append(x); names.add(x['n']); used.add(x['n']); have += 1; nmade += 1
            if have < 3: short += 1
            used |= {x['n'] for x in A[c] if x['p'] == i}
    for c in A: A[c].sort(key=lambda x: (x['p'], KIND_ORDER.index(x['k']) if x['k'] in KIND_ORDER else 9, x['y']))
    ALTS[code] = dict(A)
print(f'alternatives: {nreal} real, {nmade} made up; {short} type-periods still under three')

names = {mid: MOD[mid]['name'] for src in (result, ALTS) for es in src.values() for t in es.values() for e in t for _, mid in e['m'] if mid in MOD}
slotn = json.load(open('data/md-equipment.json', encoding='utf-8'))['slotloc']
json.dump(dict(roles={k: [v[1], v[2]] for k, v in ROLES.items()}, modname=names, slotname=slotn, nations=result, alts=ALTS),
          open('data/nation-equipment.json', 'w', encoding='utf-8'), ensure_ascii=False)
n = sum(len(t) for es in result.values() for t in es.values())
print(f'{n} designs for {len(result)} nations')
if errs: print('PROBLEMS:\n' + '\n'.join(errs)); sys.exit(1)

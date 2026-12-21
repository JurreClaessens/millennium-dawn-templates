# Finds every named equipment design (create_equipment_variant) in the playset's mods and
# records who gets it and where: start-date history, scripted effects, focuses, decisions, events.
# Usage: python -I tools/scan_variants.py <workshop dir> <out.json> <mod ids...>
import sys, os, re, glob, json
sys.path.insert(0, os.path.dirname(__file__))
from pdx import parse, get

W, OUT, mods = sys.argv[1], sys.argv[2], sys.argv[3:]
TAGRE = re.compile(r'^[A-Z][A-Z0-9]{2}$')

def cond_text(b):
    """Flatten a limit/trigger block to short text (has_dlc, tags) for the DLC branch label."""
    out = []
    for k, _, v in b:
        if isinstance(v, list): out += cond_text(v) if k in ('limit', 'AND', 'OR', 'NOT', None) else []
        elif k in ('has_dlc', 'original_tag', 'tag'): out.append(f'{k}={v}')
    return out

found = []
def walk(block, ctx, path):
    neg = False
    for k, _, v in block:
        if not isinstance(v, list): continue
        if k == 'create_equipment_variant':
            mods_ = get(v, 'modules'); up = get(v, 'upgrades')
            found.append(dict(ctx, name=get(v, 'name'), type=get(v, 'type'),
                              parent_version=get(v, 'parent_version'), obsolete=get(v, 'obsolete') == 'yes',
                              modules={a: b for a, _, b in mods_} if isinstance(mods_, list) else {},
                              upgrades={a: b for a, _, b in up} if isinstance(up, list) else {},
                              icon=get(v, 'icon'), path=list(path), cond=list(ctx_cond(path))))
            continue
        np = path + [(k, cond_text(get(v, 'limit', []) or []) if k in ('if', 'else_if') else [])]
        if k == 'else':   # mark that this branch is the negation of the previous if
            np[-1] = ('else', ['NOT(' + ','.join(path_last_if.get(id(block), [])) + ')'])
        if k in ('if', 'else_if'): path_last_if[id(block)] = cond_text(get(v, 'limit', []) or [])
        sub_ctx = ctx
        if TAGRE.match(k or ''): sub_ctx = dict(ctx, tag=k)
        walk(v, sub_ctx, np)
path_last_if = {}
def ctx_cond(path):
    for k, c in path:
        for x in c: yield x

for m in mods:
    base = os.path.join(W, m)
    for f in glob.glob(os.path.join(base, '**', '*.txt'), recursive=True):
        try: text = open(f, encoding='utf-8-sig', errors='replace').read()
        except OSError: continue
        if 'create_equipment_variant' not in text: continue
        rel = os.path.relpath(f, base).replace('\\', '/')
        root = parse(text)
        if rel.startswith('history/countries/'):
            walk(root, dict(mod=m, file=rel, kind='history', tag=os.path.basename(f)[:3], where='start'), [])
        elif rel.startswith('common/national_focus/'):
            for k, _, v in root:
                if not isinstance(v, list): continue
                for fk, _, fv in v:
                    if fk == 'focus' and isinstance(fv, list):
                        walk(fv, dict(mod=m, file=rel, kind='focus', tag=None, where=get(fv, 'id')), [])
                    elif isinstance(fv, list) and fk == 'shared_focus':
                        walk(fv, dict(mod=m, file=rel, kind='focus', tag=None, where=get(fv, 'id')), [])
                if k in ('focus', 'shared_focus'):
                    walk(v, dict(mod=m, file=rel, kind='focus', tag=None, where=get(v, 'id')), [])
        elif rel.startswith('common/decisions/'):
            for k, _, v in root:
                if isinstance(v, list):
                    for dk, _, dv in v:
                        if isinstance(dv, list): walk(dv, dict(mod=m, file=rel, kind='decision', tag=None, where=dk), [])
        elif rel.startswith('events/'):
            for k, _, v in root:
                if isinstance(v, list): walk(v, dict(mod=m, file=rel, kind='event', tag=None, where=get(v, 'id')), [])
        else:
            for k, _, v in root:
                if isinstance(v, list): walk(v, dict(mod=m, file=rel, kind='effect', tag=None, where=k), [])

# A focus or decision's owner: the tag prefix of its id (USA_..., SOV_...) when there is one.
for d in found:
    if not d['tag'] and d['where']:
        mm = re.match(r'^([A-Z][A-Z0-9]{2})_', str(d['where']))
        if mm: d['tag'] = mm.group(1)
json.dump(found, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
from collections import Counter
print(len(found), 'designs;', Counter(d['kind'] for d in found))
print(Counter(d['tag'] for d in found).most_common(70))

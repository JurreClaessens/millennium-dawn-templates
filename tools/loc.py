# English localisation as the game sees it: a mod file at the same relative path as an
# earlier mod's file replaces it (load order = playset order); then keys are merged.
import os, re, glob
def effective_loc(W, mods):
    files = {}
    for m in mods:
        base = os.path.join(W, m)
        for f in glob.glob(os.path.join(base, 'localisation', '**', '*l_english.yml'), recursive=True):
            files[os.path.relpath(f, base).replace('\\', '/').lower()] = f
    loc = {}
    for rel in sorted(files, key=lambda r: ('/replace/' not in r, r)):   # replace/ first, then by path
        for line in open(files[rel], encoding='utf-8-sig', errors='replace'):
            mm = re.match(r'\s*([A-Za-z0-9_\.\-]+):\d*\s*"(.*)"\s*$', line)
            if mm and mm.group(1) not in loc: loc[mm.group(1)] = mm.group(2)
    return loc, files

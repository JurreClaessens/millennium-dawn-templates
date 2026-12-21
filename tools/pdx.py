# Minimal Paradox script parser: returns a list of (key, op, value) where value is a str or a list.
import re
TOK = re.compile(r'"[^"]*"|[{}]|[<>]=?|=|[^\s{}=<>"]+')
def parse(text):
    text = re.sub(r'#[^\n]*', '', text)
    toks = TOK.findall(text); i = 0
    def block():
        nonlocal i
        out = []
        while i < len(toks):
            t = toks[i]
            if t == '}': i += 1; return out
            if t == '{': i += 1; out.append((None, None, block())); continue
            if i + 1 < len(toks) and toks[i + 1] in ('=', '<', '>', '<=', '>='):
                op = toks[i + 1]; i += 2
                if i < len(toks) and toks[i] == '{': i += 1; out.append((t, op, block()))
                else: out.append((t, op, toks[i].strip('"') if i < len(toks) else None)); i += 1
            else: out.append((t.strip('"'), None, None)); i += 1
        return out
    return block()
def get(b, k, d=None):
    for kk, _, v in b:
        if kk == k: return v
    return d
def getall(b, k): return [v for kk, _, v in b if kk == k]

import sys,re,os,glob,json
def strip(t): return re.sub(r'#[^\n]*','',t)
def items(t):
    # yield (key, body) for depth-1 entries inside sub_units = { }
    out=[]
    for m in re.finditer(r'sub_units\s*=\s*\{',t):
        i=m.end(); d=1; key=None; start=None
        for mm in re.finditer(r'(\w+)\s*=\s*\{|\{|\}',t[i:]):
            s=mm.group(0)
            if mm.group(1):
                if d==1: key=mm.group(1); start=i+mm.end()
                d+=1
            elif s=='{': d+=1
            else:
                d-=1
                if d==1 and key: out.append((key,t[start:i+mm.start()])); key=None
                if d==0: break
    return out
def lst(body,k):
    m=re.search(k+r'\s*=\s*\{([^}]*)\}',body); return m.group(1).split() if m else []
def val(body,k):
    m=re.search(r'\n\s*'+k+r'\s*=\s*([\w\.\-]+)',body); return m.group(1) if m else None
res={}
for src,d in [(a.split('=')[0],a.split('=')[1]) for a in sys.argv[1:]]:
    for f in sorted(glob.glob(os.path.join(d,'*.txt'))):
        t=strip(open(f,encoding='utf-8-sig',errors='replace').read())
        for k,b in items(t):
            need=re.search(r'need\s*=\s*\{([^}]*)\}',b)
            res.setdefault(k,[]).append(dict(src=src,file=os.path.basename(f),group=val(b,'group'),cats=lst(b,'categories'),abg=lst(b,'allowed_battalion_groups'),need=' '.join(need.group(1).split()) if need else '',width=val(b,"combat_width"),active=val(b,"active"),div=val(b,"divisional"),reg=val(b,"regimental")))
json.dump(res,open(os.environ['TEMP']+'/hoi/units.json','w'),indent=0)
print(len(res))

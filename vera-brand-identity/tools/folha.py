import json, os, sys
HERE=os.path.dirname(os.path.abspath(__file__)); D=os.path.join(HERE,'..','estudos')
meta=json.load(open(os.path.join(D,'estudos.json')))
sel=sys.argv[1].split(',') if len(sys.argv)>1 else None
rows=[]
for m in meta:
    if sel and m['code'] not in sel: continue
    s=open(os.path.join(D,m['arquivo'])).read()
    dark=s.replace('#05060A','#F2EFE8')
    inner=lambda x: x[x.index('>')+1:]
    rows.append(f'''<div class=c><div class=big>{s}</div><div class=sm><span style="width:32px">{dark}</span><span style="width:24px">{dark}</span><span style="width:16px">{dark}</span><span style="width:16px;filter:blur(.6px)">{dark}</span><span class=mono style="width:32px">{s.replace('#D96C2F','#05060A')}</span></div><b>{m['code']} {m['nome']}</b><i>{m['territorio']}</i></div>''')
html=f'''<!doctype html><meta charset=utf-8><style>body{{margin:0;background:#E8E4DC;font:12px system-ui;display:grid;grid-template-columns:repeat(6,1fr);gap:8px;padding:8px}}.c{{background:#F2EFE8;padding:8px}}.big svg{{width:100%;height:auto;display:block}}.sm{{background:#05060A;display:flex;gap:10px;align-items:center;padding:8px}}.sm span{{display:block;line-height:0}}.sm span svg{{width:100%;height:auto}}.sm .mono{{background:#F2EFE8}}b{{display:block;margin-top:4px}}i{{color:#666}}</style>{''.join(rows)}'''
open(os.path.join(D,'_folha.html'),'w').write(html)

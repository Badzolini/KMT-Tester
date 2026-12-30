import json,os
import os; OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../data/keyboards/')
F=['F%d'%i for i in range(1,13)]; EF=['Escape']+F
R={'n':'Backquote Digit1 Digit2 Digit3 Digit4 Digit5 Digit6 Digit7 Digit8 Digit9 Digit0 Minus Equal'.split(),
'q':'KeyQ KeyW KeyE KeyR KeyT KeyY KeyU KeyI KeyO KeyP BracketLeft BracketRight'.split(),
'a':'KeyA KeyS KeyD KeyF KeyG KeyH KeyJ KeyK KeyL Semicolon Quote'.split(),
'z':'KeyZ KeyX KeyC KeyV KeyB KeyN KeyM Comma Period Slash'.split()}
SOFT={'Fn','Power','Fingerprint','Perf','RogApp','SoftLock'}
def r2(v): v=round(v+0.0,2); return int(v) if v==int(v) else v
def save(id,name,form,keys,source,license,note='',extra=None):
    mx=min(k[1] for k in keys); my=min(k[2] for k in keys)
    ks=[]
    for k in keys:
        o=[k[0],r2(k[1]-mx),r2(k[2]-my),r2(k[3]),r2(k[4])]
        if (len(k)>5 and k[5]) or k[0] in SOFT: o.append('soft')
        ks.append(o)
    d={'id':id,'name':name,'form':form,'source':source,'license':license}
    if note: d['note']=note
    if extra: d.update(extra)
    d['keys']=ks
    s=json.dumps({k:v for k,v in d.items() if k!='keys'},ensure_ascii=False,indent=2)[:-2]+',\n  "keys": [\n'
    rows=[];cur=None
    for k in ks:
        if cur is None or k[2]!=cur: rows.append([]);cur=k[2]
        rows[-1].append(json.dumps(k,ensure_ascii=False))
    s+=',\n'.join('    '+', '.join(r) for r in rows)+'\n  ]\n}\n'
    json.loads(s); open(OUT+id+'.json','w',encoding='utf8').write(s)
    W=max(k[1]+k[3] for k in ks);H=max(k[2]+k[4] for k in ks); print(f'{id:28} {form:5} {len(ks):4} {W:.2f}x{H:.2f}')

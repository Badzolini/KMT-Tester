# Run last. Half height arrows measured a bit too tall: meet in the middle of the overlap.
import json,sys
from common import OUT as KB
# rs.json: the Serbian Cyrillic keycap next to left Shift is Dze, xkeyboard-config gives Zhe
q=KB+'../languages/rs.json'; t=open(q,encoding='utf8').read(); open(q,'w',encoding='utf8').write(t.replace('"KeyZ": "Ж"','"KeyZ": "Ѕ"'))
PAIRS=[('ArrowUp','ArrowDown'),('PageUp','ArrowLeft'),('PageDown','ArrowRight')]
for n in ['asus-ga401q','framework','generic-13','tuxedo-aura-14','tuxedo-ibp14-gen7','tuxedo-ibp14-gen9']:
    t=open(KB+n+'.json',encoding='utf8').read(); d=json.loads(t); K={k[0]:k for k in d['keys'] if len(k)<6}
    for a,b in PAIRS:
        a,b=K.get(a),K.get(b)
        if a and b and min(a[1]+a[3],b[1]+b[3])-max(a[1],b[1])>.1 and 0<a[2]+a[4]-b[2]<.4:
            m=round((a[2]+a[4]+b[2])/2,2); e=b[2]+b[4]; a[4]=round(m-a[2],2); b[2]=m; b[4]=round(e-m,2)
    head={k:v for k,v in d.items() if k!='keys'}
    s=json.dumps({**head,'keys':0},ensure_ascii=False,indent=2).replace('"keys": 0','"keys": [\n'+',\n'.join('    '+json.dumps(k,ensure_ascii=False) for k in d['keys'])+'\n  ]')+'\n'
    json.loads(s); open(KB+n+'.json','w',encoding='utf8').write(s)

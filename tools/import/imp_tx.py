import cv2,numpy as np
from common import *
B=['ControlLeft','Fn','MetaLeft','AltLeft','Space','AltRight']; N=R['n']+['Backspace']; Q=['Tab']+R['q']+['Enter']; A=['CapsLock']+R['a']+['Backslash']; Z=['ShiftLeft','IntlBackslash']+R['z']+['ShiftRight']
LDR=['ArrowLeft','ArrowDown','ArrowRight']; k=lambda s:['Numpad'+x for x in s]; M=['ContextMenu','ControlRight']; D='Divide Multiply Subtract'.split()
NAV=['PrintScreen','Insert','Delete','Home','End','PageUp','PageDown']
S={
0:('tuxedo-aura-14','TUXEDO Aura 14',[EF+['PrintScreen','Pause','Insert','Delete'],N,Q,A,Z+['Fn'],B+['ControlRight','PageUp/ArrowLeft','ArrowUp/ArrowDown','PageDown/ArrowRight']]),
9:('tuxedo-ibp14-gen7','TUXEDO InfinityBook Pro 14 (Gen6 to Gen8)',[EF+['Delete','Power'],N,Q,A,Z,B+['ControlRight','ArrowLeft','ArrowUp|ArrowDown','ArrowRight']]),
10:('tuxedo-ibp14-gen9','TUXEDO InfinityBook Pro 14 (Gen9, Gen10)',[EF+['PrintScreen','Delete'],N,Q,A,Z,B+['ControlRight','ArrowLeft','ArrowUp|ArrowDown','ArrowRight']]),
11:('tuxedo-ibp15-gen9','TUXEDO InfinityBook Pro 15 (Gen9, Gen10)',[EF+NAV,N+['NumLock']+k(D),Q+k('789')+['NumpadAdd'],A+k('456'),Z+k('123')+['NumpadEnter'],B+['ControlRight','ArrowUp','Numpad0','NumpadDecimal'],LDR]),
13:('tuxedo-ibp16','TUXEDO InfinityBook Pro 16',[EF+['PrintScreen','Delete','NumpadSubtract','NumpadAdd','Power'],N+['NumLock']+k(D[:2]),Q+k('789'),A+k('456'),Z+['ArrowUp']+k('123'),B+M+LDR+['Numpad0','NumpadDecimal']]),
14:('tuxedo-ibs14','TUXEDO InfinityBook S 14',[EF+['PrintScreen','Pause','Insert','Delete'],N,Q,A,Z,B+['ControlRight','PageUp/ArrowLeft','ArrowUp/ArrowDown','PageDown/ArrowRight']]),
17:('tuxedo-flex14','TUXEDO InfinityFlex 14',[EF+['PrintScreen','Delete'],N+['Home'],Q+['PageUp'],A+['PageDown'],Z+['ArrowUp','End'],B+M+LDR]),
18:('tuxedo-polaris15','TUXEDO Polaris 15',[EF+['PrintScreen','Pause','Insert','Delete']+k(D[:2]),N+['NumpadDecimal','NumpadAdd','NumpadSubtract'],Q+k('789'),A+k('456'),Z+['ArrowUp']+k('123'),B+M+LDR+['Numpad0','NumpadEnter']]),
19:('tuxedo-polaris17','TUXEDO Polaris 17',[EF+NAV,N+['NumLock']+k(D),Q+k('789')+['NumpadAdd'],A+k('456'),Z+['ArrowUp']+k('123')+['NumpadEnter'],B+M+LDR+['Numpad0','NumpadDecimal']]),
20:('tuxedo-pulse14-gen1','TUXEDO Pulse 14 (Gen1)',[EF+['PrintScreen','Insert','Delete'],N,Q,A,Z,B+['ControlRight','ArrowLeft','ArrowUp|ArrowDown','ArrowRight']]),
21:('tuxedo-pulse14-gen3','TUXEDO Pulse 14 (Gen3, Gen4)',[EF+['PrintScreen','Delete','Power'],N,Q,A,Z,B+['ControlRight','ArrowLeft','ArrowUp|ArrowDown','ArrowRight']]),
22:('tuxedo-pulse15','TUXEDO Pulse 15',[EF+['Pause','PrintScreen','Insert','Delete'],N+['Home'],Q+['PageUp'],A+['PageDown'],Z+['ArrowUp','End'],B+M+LDR]),
23:('tuxedo-sirius16','TUXEDO Sirius 16',[EF+['Perf','PrintScreen','Delete','Home','End','PageDown','PageUp'],N+['NumLock']+k(D),Q+k('789')+['NumpadAdd'],A+k('456'),Z+k('123')+['NumpadEnter'],['ArrowUp'],B+M+['Numpad0','NumpadDecimal'],LDR]),
24:('tuxedo-stellaris15','TUXEDO Stellaris 15',[EF+['Pause','PrintScreen','Delete','NumpadSubtract','NumpadAdd'],N+['NumLock']+k(D[:2]),Q+k('789'),A+k('456'),Z+['ArrowUp']+k('123'),B+M+LDR+['Numpad0','NumpadDecimal']]),
25:('tuxedo-stellaris16','TUXEDO Stellaris 16',[EF+['PageUp','PageDown','Delete','PrintScreen','NumpadAdd','NumpadSubtract'],N+['NumLock']+k(D[:2]),Q+k('789'),A+k('456'),Z+['ArrowUp']+k('123'),B+M+LDR+['Numpad0','NumpadDecimal']]),
26:('tuxedo-stellaris17-gen3','TUXEDO Stellaris 17 (Gen3)',[EF+['Insert','Delete','Home','End','PageUp','PageDown'],N+['NumLock']+k(D),Q+k('789')+['NumpadAdd'],A+k('456'),Z+['ArrowUp']+k('123')+['NumpadEnter'],B+M+LDR+['Numpad0','NumpadDecimal']]),
34:('tuxedo-xmg-fusion15','XMG / TUXEDO Fusion 15',[EF+['Insert','PrintScreen','Delete'],N+['Home'],Q+['PageUp'],A+['PageDown'],Z+['ArrowUp','End'],B+M+LDR])}
def regions(i):
    im=cv2.imread(f'txo/{i:02d}g.png',0); fr=(im>150).astype(np.uint8); H,W=fr.shape
    n,l,st,c=cv2.connectedComponentsWithStats(fr,connectivity=4); o=[]
    for j in range(1,n):
        x,y,w,h,a=st[j]
        if x==0 or y==0 or x+w>=W or y+h>=H: continue
        if w<50 or h<28 or a<.55*w*h or w>W*.6: continue
        o.append((x,y,w,h))
    o=[b for b in o if not any(b is not q and q[0]<=b[0]+1 and q[1]<=b[1]+1 and q[0]+q[2]>=b[0]+b[2]-1 and q[1]+q[3]>=b[1]+b[3]-1 and q[2]*q[3]>b[2]*b[3] for q in o)]
    return o
for i,(id,name,rows) in S.items():
    g=regions(i); med=np.median([b[3] for b in g]); g.sort(key=lambda b:b[1]); cl=[]
    # spoji polovine po koloni (ArrowUp|ArrowDown) i donji deo Entera kasnije
    for b in g:
        if cl and b[1]-cl[-1][0][1]<med*.17: cl[-1].append(b)
        else: cl.append([b])
    for c in cl: c.sort()
    cnt=[len(c) for c in cl]; print(i,id,cnt,[len(r) for r in rows])
    json.dump([[list(map(int,b)) for b in c] for c in cl],open(f'txo/{i:02d}.json','w'))
print('---')
LIC='CC-BY-4.0'
for i,(id,name,rows) in S.items():
    cl=json.load(open(f'txo/{i:02d}.json')); last=rows[-1]
    if i in(0,14): rows=rows[:-1]+[B+['ControlRight','PageUp','ArrowUp','PageDown'],LDR]
    if any('|' in c for c in last): rows=rows[:-1]+[B+['ControlRight','ArrowLeft','ArrowUp','ArrowRight'],['ArrowDown']]
    ar=[r for r,x in enumerate(rows) if 'CapsLock' in x][0]; qr=ar-1
    ent=None
    # Enter iz dva dela: donji deo je visak u redu A ili sam za sebe
    if len(cl)>len(rows) and len(cl[qr+1])==1: ent=cl.pop(qr+1)[0]
    elif len(cl[ar])==len(rows[ar])+1: ent=cl[ar].pop(13)
    assert [len(c) for c in cl]==[len(r) for r in rows],(id,[len(c) for c in cl],[len(r) for r in rows])
    m={}
    for c,r in zip(cl,rows):
        for b,co in zip(c,r): m.setdefault(co,[]).append(b)
    d=[m[c][0] for c in R['n'][1:]]; u=np.median(np.diff([b[0] for b in d])); gx=u-np.median([b[2] for b in d])
    py=m['KeyA'][0][1]-m['KeyQ'][0][1]; gy=py-m['KeyQ'][0][3]
    if ent:
        e=m['Enter'][0]; x1=max(e[0]+e[2],ent[0]+ent[2]); m['Enter'][0]=[e[0],e[1],x1-e[0],ent[1]+ent[3]-e[1]]
    keys=[]
    for c,r in zip(cl,rows):
        for co in r:
            b=m[co].pop(0); keys.append((co,(b[0]-gx/2)/u,(b[1]-gy/2)/u,(b[2]+gx)/u,(b[3]+gy)/u,co=='Fn' or co in SOFT))
    save(id,name,'iso',keys,'https://github.com/tuxedocomputers/keyboard-layouts',LIC)

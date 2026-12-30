import re
from common import *
XK={'ESC':'Escape','TLDE':'Backquote','BKSP':'Backspace','TAB':'Tab','CAPS':'CapsLock','RTRN':'Enter','LFSH':'ShiftLeft','RTSH':'ShiftRight','LCTL':'ControlLeft','RCTL':'ControlRight','LALT':'AltLeft','RALT':'AltRight','ALGR':'AltRight','SPCE':'Space','BKSL':'Backslash','AC12':'Backslash','LSGT':'IntlBackslash','PRSC':'PrintScreen','SCLK':'ScrollLock','PAUS':'Pause','INS':'Insert','DELE':'Delete','HOME':'Home','END':'End','PGUP':'PageUp','PGDN':'PageDown','UP':'ArrowUp','DOWN':'ArrowDown','LEFT':'ArrowLeft','RGHT':'ArrowRight','LWIN':'MetaLeft','RWIN':'MetaRight','LMTA':'MetaLeft','RMTA':'MetaRight','COMP':'ContextMenu','MENU':'ContextMenu','NMLK':'NumLock','KPDV':'NumpadDivide','KPMU':'NumpadMultiply','KPSU':'NumpadSubtract','KPAD':'NumpadAdd','KPEN':'NumpadEnter','KPDL':'NumpadDecimal','KPEQ':'NumpadEqual','AE00':'Backquote','VLUP':'AudioVolumeUp','VLDN':'AudioVolumeDown','POWR':'Power','AB11':'IntlRo','FN':'Fn','I0E':'Fn','MUTE':'AudioVolumeMute','VOL-':'AudioVolumeDown','VOL+':'AudioVolumeUp'}
for i in range(1,13): XK[f'FK{i:02d}']=f'F{i}'
for i in range(10): XK[f'KP{i}']=f'Numpad{i}'
for i,c in enumerate(R['n'][1:]): XK[f'AE{i+1:02d}']=c
for r,p in(('q','AD'),('a','AC'),('z','AB')):
    for i,c in enumerate(R[r]): XK[f'{p}{i+1:02d}']=c
G='/usr/share/X11/xkb/geometry/'
def tok(s): return re.findall(r'"[^"]*"|<[^>]*>|-?\d+\.?\d*|[A-Za-z_][\w.]*|[{}\[\]();=,+-]',re.sub(r'//.*','',s))
def block(f,n):
    s=open(G+f).read(); i=s.index(f'xkb_geometry "{n}"'); t=tok(s[i:]); t=t[2:]; d=0
    for j,x in enumerate(t):
        if x=='{': d+=1
        if x=='}': d-=1
        if d==0: return t[1:j]
def parse(t,env,sec):
    i=0
    def skip(i):
        d=0
        while not (t[i]==';' and d==0):
            if t[i]=='{': d+=1
            if t[i]=='}': d-=1
            i+=1
        return i+1
    def body(i): # t[i]=='{'
        d=0;j=i
        while 1:
            if t[j]=='{': d+=1
            if t[j]=='}':
                d-=1
                if d==0: return t[i+1:j],j+1
            j+=1
    while i<len(t):
        x=t[i]
        if x=='include':
            m=re.match(r'"(\w+)\((\w+)\)"',t[i+1]); parse(block(m[1],m[2]),env,sec); i+=2
            if i<len(t) and t[i]==';': i+=1
        elif x=='shape' and i+1<len(t) and t[i+1].startswith('"'):
            b,i=body(i+2); pts=re.findall(r'\[ (-?[\d.]+) , (-?[\d.]+) \]',' '.join(b).replace('+ ','')); 
            # prva kontura je spoljna
            q=' '.join(b); k=q.index('['); first=q[k:q.index('}',k)]; pts=[(float(a),float(c)) for a,c in re.findall(r'\[ (-?[\d.]+) , (-?[\d.]+) \]',first)]
            if len(pts)==1: pts=[(0,0)]+pts
            env['shapes'][t[i-len(b)-3]]=(min(p[0] for p in pts),min(p[1] for p in pts),max(p[0] for p in pts),max(p[1] for p in pts))
            i+=1 if i<len(t) and t[i]==';' else 0
        elif x=='section' and t[i+1].startswith('"'):
            b,i=body(i+2); sec.append(b); i+=1 if i<len(t) and t[i]==';' else 0
        elif x in('section.top','section.left','row.top','row.left','key.shape','key.gap','row.vertical') and t[i+1]=='=':
            env[x]=t[i+2]; i=skip(i)
        else: i=skip(i)
def keysof(f,n):
    env={'shapes':{},'section.top':'0','section.left':'0','row.top':'0','row.left':'0','key.gap':'0','key.shape':None}; sec=[]; parse(block(f,n),env,sec); out=[]
    for b in sec:
        e=dict(env); i=0
        def run(b,e,lv,ox,oy):
            i=0
            while i<len(b):
                x=b[i]
                if x in('top','left') and b[i+1]=='=': e[x+str(lv)]=float(b[i+2]); i+=4
                elif x in('row.top','row.left','key.shape','key.gap') and b[i+1]=='=': e[x]=b[i+2]; i+=4
                elif x=='row':
                    d=0;j=i+1
                    while 1:
                        if b[j]=='{': d+=1
                        if b[j]=='}':
                            d-=1
                            if d==0: break
                        j+=1
                    r=b[i+2:j]; q=dict(e); T=float(e['row.top']);Lf=float(e['row.left']); k=0; ks=None
                    while k<len(r):
                        if r[k] in('top','left') and r[k+1]=='=':
                            if r[k]=='top': T=float(r[k+2])
                            else: Lf=float(r[k+2])
                            k+=4
                        elif r[k] in('key.shape','key.gap'): q[r[k]]=r[k+2]; k+=4
                        elif r[k]=='keys':
                            d=0;m=k+1
                            while 1:
                                if r[m]=='{': d+=1
                                if r[m]=='}':
                                    d-=1
                                    if d==0: break
                                m+=1
                            ks=r[k+2:m]; k=m+2
                        else: k+=1
                    top=float(e.get('top1',e['section.top'])); left=float(e.get('left1',e['section.left'])); X=left+Lf; Y=top+T
                    # stavke razdvojene zarezom na nultom nivou
                    items=[];cur=[];d=0
                    for z in ks or []:
                        if z in'{[(' : d+=1
                        if z in'}])': d-=1
                        if z==',' and d==0: items.append(cur);cur=[]
                        else: cur.append(z)
                    if cur: items.append(cur)
                    for it in items:
                        nm=next((z for z in it if z.startswith('<')),None)
                        if not nm: continue
                        sh=q['key.shape']; gap=float(q['key.gap'])
                        strs=[z for z in it if z.startswith('"')]
                        for a in range(len(it)):
                            if it[a]=='shape' and it[a+1]=='=': sh=it[a+2]
                            elif it[a].startswith('"') and it[a-1]!='=': sh=it[a]
                        nums=[z for a,z in enumerate(it) if re.fullmatch(r'-?[\d.]+',z)]
                        if nums: gap=float(nums[0])
                        S=env['shapes'][sh]; X+=gap; out.append([nm[1:-1],X+S[0],Y+S[1],S[2]-S[0],S[3]-S[1]]); X+=S[2]
                    i=j+2
                elif x in('overlay','text','outline','solid','indicator','shape','logo'):
                    d=0;j=i
                    while j<len(b) and not(b[j]==';' and d==0):
                        if b[j]=='{': d+=1
                        if b[j]=='}': d-=1
                        j+=1
                    i=j+1
                else:
                    while i<len(b) and b[i]!=';': i+=1
                    i+=1
        run(b,e,1,0,0)
    return out
T=[('thinkpad','us','thinkpad-600','IBM ThinkPad 600, 560Z','ansi'),('dell','latitude','dell-latitude-c','Dell Latitude (old, 87 keys)','ansi'),('dell','dell65','dell-m65-old','Dell Precision M65 and similar','ansi'),('hp','omnibook','hp-omnibook','HP OmniBook','ansi'),('hp','mini110','hp-mini110','HP Mini 110','ansi'),('hp','dv5','hp-dv5','HP Pavilion dv5','ansi'),('macintosh','macbook78','apple-macbook-old','Apple MacBook, MacBook Pro (old)','ansi'),('everex','STEPnote','everex-stepnote','Everex STEPnote','ansi'),('winbook','XP5','winbook-xp5','WinBook XP5','ansi')]
from draw import sheet
import numpy as np
ds=[]
for f,n,id,name,form in T:
    try: k=keysof(f,n)
    except Exception as ex: print('X',f,n,repr(ex)); continue
    un=[a[0] for a in k if a[0] not in XK]; k2=[[XK.get(a[0],'?'+a[0]),*a[1:]] for a in k]; m={a[0]:a for a in k2}
    if 'Digit1' not in m: print('preskačem',id,len(k),un[:12]); continue
    d=[m[c][1] for c in R['n'][1:11]]; u=float(np.median(np.diff(d))); gx=u-m['Digit3'][3]; py=m['KeyA'][2]-m['KeyQ'][2]; gy=py-m['KeyQ'][4]
    ks=[[a,(b-gx/2)/u,(c-gy/2)/u,(w+gx)/u,(h+gy)/u] for a,b,c,w,h in k2]; print(id,len(ks),'nepoznati',un,'u',u); ds.append({'id':id,'keys':ks,'name':name})
for q in ds:
    if q['id'] in('thinkpad-600','hp-mini110'): save(q['id'],q['name'],'ansi',q['keys'],'https://gitlab.freedesktop.org/xkeyboard-config/xkeyboard-config','MIT',extra={'stick':[6.75,round([k for k in q['keys'] if k[0]=='KeyZ'][0][2]-min(k[2] for k in q['keys']),2)]} if q['id']=='thinkpad-600' else None)
json.dump(ds,open('txo/xkb.json','w')); sheet(ds,'txo/xkb.png',U=40)

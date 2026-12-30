import json,re,glob,subprocess
from common import *
# ---------- KLE (System76, Framework) ----------
SH={'~|`':'Backquote','!|1':'Digit1','@|2':'Digit2','#|3':'Digit3','$|4':'Digit4','%|5':'Digit5','^|6':'Digit6','&|7':'Digit7','*|8':'Digit8','(|9':'Digit9',')|0':'Digit0','_|-':'Minus','+|=':'Equal','{|[':'BracketLeft','}|]':'BracketRight','||\\':'Backslash','|\\':'Backslash',':|;':'Semicolon','"|\'':'Quote','<|,':'Comma','>|.':'Period','?|/':'Slash','Backspace':'Backspace','Tab':'Tab','Caps Lock':'CapsLock','Enter':'Enter','Fn':'Fn','Super':'MetaLeft','Win':'MetaLeft','App':'ContextMenu','':'Space','Up':'ArrowUp','Down':'ArrowDown','Left':'ArrowLeft','Right':'ArrowRight','↑':'ArrowUp','↓':'ArrowDown','←':'ArrowLeft','→':'ArrowRight','Home':'Home','End':'End','PgUp':'PageUp','PgDn':'PageDown','PgUp|Pause':'PageUp','PgDn|Break':'PageDown','PrtSc':'PrintScreen','PrtSc|SysRq':'PrintScreen','Del':'Delete','Delete':'Delete','Pause|Break':'Pause','Insert|NumLk':'Insert','Insert|ScrLk':'Insert','Esc':'Escape','Num|Lk':'NumLock','/':'NumpadDivide','*':'NumpadMultiply','-':'NumpadSubtract','+':'NumpadAdd','0|Ins':'Numpad0','.|Del':'NumpadDecimal','7|Home':'Numpad7','8|Up':'Numpad8','9|PgUp':'Numpad9','4|Left':'Numpad4','5':'Numpad5','6|Right':'Numpad6','1|End':'Numpad1','2|Down':'Numpad2','3|PgDn':'Numpad3'}
def kle(d,gap=0):
    keys=[];y=0;seen={}
    for r in d:
        if not isinstance(r,list): continue
        x=0;w=h=1;
        for t in r:
            if isinstance(t,dict): x+=t.get('x',0); y+=t.get('y',0); w=t.get('w',w) if 'w' in t else w; h=t.get('h',h) if 'h' in t else h; continue
            L=t.replace('\n','|'); c=SH.get(L) or ('Key'+L if re.fullmatch('[A-Z]',L) else L if re.fullmatch(r'F\d+',L) else None)
            if L in('Shift','Ctrl','Alt'): c={'Shift':'Shift','Ctrl':'Control','Alt':'Alt'}[L]+('Right' if L in seen else 'Left'); seen[L]=1
            if L=='Enter' and L in seen: c='NumpadEnter'
            if L=='Enter': seen[L]=1
            assert c,L
            if gap: keys.append((c,(x)/(1+gap),(y)/(1+gap),(w+gap)/(1+gap),(h+gap)/(1+gap)))
            else: keys.append((c,x,y,w,h))
            x+=w; w=h=1
        y+=1
    return keys
S7={'14in_81':'System76 14-inch, 81 keys','14in_83':'System76 14-inch, 83 keys (Clevo)','14in_86':'System76 14-inch, 86 keys (Clevo)','15in_102':'System76 15 and 17-inch, 102 keys (Clevo)','18H9LHA04':'System76 16-inch, 102 keys (18H9LHA04)','18H9LHA05':'System76 17-inch, 102 keys (18H9LHA05)'}
same={}
for n,name in S7.items():
    d=json.load(open(glob.glob(f'pop-os*/layouts/keyboards/system76/{n}/physical.json')[0]))
    save('system76-'+n.lower().replace('_','-'),name,'ansi',kle(d[1:]),'https://github.com/pop-os/keyboard-configurator','GPL-3.0-or-later')
fw=json.loads(subprocess.check_output(['git','-C','fw16','show','HEAD:keyboards/framework/kle/ansi_layout.json']))
save('framework','Framework Laptop','ansi',kle(fw,.25),'https://github.com/FrameworkComputer/qmk_firmware','GPL-2.0-or-later')
# ---------- MNT Reform ----------
L=json.load(open('qmk/keyboards/mntre/keyboard.json'))['layouts']['LAYOUT']['layout']
C=(EF+['Fn']+R['n']+['Backspace','Tab']+R['q']+['Backslash','ControlLeft','ContextMenu']+R['a']+['Enter','ShiftLeft','Delete']+R['z']+['ArrowUp','ShiftRight','MetaRight','MetaLeft','ControlRight','Space','AltLeft','AltRight','Space','PageUp','PageDown','ArrowLeft','ArrowDown','ArrowRight'])
assert len(C)==len(L),(len(C),len(L)); sp=0; ks=[]
for c,k in zip(C,L):
    s=False
    if c=='Space': sp+=1; s=sp==2
    ks.append((c,k['x'],k['y'],k.get('w',1),k.get('h',1),s))
save('mnt-reform','MNT Reform','ansi',ks,'https://github.com/qmk/qmk_firmware','GPL-2.0-or-later')
# ---------- ASUS ROG / TUF ----------
AS={'Esc':'Escape','Del':'Delete','Tilde':'Backquote','Hyphen':'Minus','Equals':'Equal','Backspace':'Backspace','Tab':'Tab','LBracket':'BracketLeft','RBracket':'BracketRight','BackSlash':'Backslash','Caps':'CapsLock','SemiColon':'Semicolon','Quote':'Quote','Return':'Enter','LShift':'ShiftLeft','Rshift':'ShiftRight','Comma':'Comma','Period':'Period','FwdSlash':'Slash','LCtrl':'ControlLeft','RCtrl':'ControlRight','LFn':'Fn','RFn':'Fn','Meta':'MetaLeft','LAlt':'AltLeft','RAlt':'AltRight','Spacebar':'Space','PrtSc':'PrintScreen','Up':'ArrowUp','Down':'ArrowDown','Left':'ArrowLeft','Right':'ArrowRight','VolUp':'AudioVolumeUp','VolDown':'AudioVolumeDown','MicMute':'MicrophoneMuteToggle','RogApp':'RogApp','RogFan':'Perf','PgUp':'PageUp','PgDn':'PageDown','Home':'Home','End':'End','Pause':'Pause','MediaPlay':'MediaPlayPause','MediaStop':'MediaStop','MediaNext':'MediaTrackNext','MediaPrev':'MediaTrackPrevious','NumLock':'NumLock','Star':'NumpadMultiply','NumPadPlus':'NumpadAdd','NumPadEnter':'NumpadEnter','NumPadPrtSc':'PrintScreen','NumPadPause':'Pause','NumPadHome':'Home','NumPadDel':'Delete'}
def ron(f):
    s=re.sub(r'//.*','',open(f).read()); sh={}
    for n,t,b in re.findall(r'"([a-z_0-9]+)":\s*(Led|Blank)\(([^)]*)\)',s): sh[n]=(t,{k:float(v) for k,v in re.findall(r'(\w+):\s*(-?[\d.]+)',b)})
    y=0;keys=[];un=set()
    for part in s[s.index('key_rows'):].split('row: [')[1:]:
        row=re.findall(r'\((\w+),\s*"([a-z_0-9]+)"\)',part); x=0;H=0
        for c,n in row:
            t,p=sh[n]; w=p['width']+p.get('pad_left',0)+p.get('pad_right',0); hh=p['height']+p.get('pad_top',0)+p.get('pad_bottom',0)
            if t=='Led' and not c.startswith(('Lightbar','LidLogo','Spacing','Blocking')):
                k=AS.get(c) or ('Digit'+c[1] if re.fullmatch(r'N\d',c) else 'Key'+c if re.fullmatch('[A-Z]',c) else c if re.fullmatch(r'F\d+',c) else None)
                if not k and re.search(r'\d_\d$',c):
                    b=re.sub(r'\d_\d$','',c); k=AS[b]; pv=next((q for q in reversed(keys) if q[0]==k and abs(q[2]-(y+p['pad_top']-.1))<.3),None)
                    if pv: pv[3]=x+w-pv[1]; x+=w; H=max(H,hh); continue
                if not k: un.add(c)
                keys.append([k,x+p['pad_left']-.1,y+p['pad_top']-.1,p['width']+.2,p['height']+.2])
            x+=w; H=max(H,hh)
        y+=H
    return keys,un
NP={**{f'Digit{i}':f'Numpad{i}' for i in range(10)},'Slash':'NumpadDivide','Minus':'NumpadSubtract','Delete':'NumpadDecimal','Period':'NumpadDecimal'}
if __name__=='__main__':
  from draw import sheet; ds=[]
  for f in sorted(glob.glob('flukejones_asusctl/rog-aura/data/layouts/*_US.ron')):
    n=f.split('/')[-1][:-7]; k,u=ron(f)
    if u: print('??',n,u)
    k=[[a,b/1.2,c/1.2,d/1.2,e/1.2] for a,b,c,d,e in k]
    by=next(a[2] for a in k if a[0]=='Backspace')
    be=max(a[1]+a[3] for a in k if a[0]=='Backspace')
    for a in k:
        if a[0] in NP and a[1]>be-.2 and a[2]>by-.2: a[0]=NP[a[0]]
    json.dump(k,open(f'txo/asus-{n}.json','w')); ds.append({'id':n,'keys':k})
    ks=[(a,round(b,2),round(c,2)) for a,b,c,d,e in k]; from collections import Counter
    dup=[a for a,v in Counter(a for a,*_ in k).items() if v>1]; print(n,len(k),'dup',dup)
  AN={'fa506i':'ASUS TUF Gaming, FA506 type','fa507':'ASUS TUF Gaming, FA507 type','fa608':'ASUS TUF Gaming, FA608 type','fx505d':'ASUS TUF Gaming, FX505 type','g512':'ASUS ROG Strix G15, G512 type','g513i-per-key':'ASUS ROG Strix G15, G513 per-key RGB type','g513i':'ASUS ROG Strix G15, G513 type','g533q-per-key':'ASUS ROG Strix Scar 15, G533 per-key RGB type','g533q':'ASUS ROG Strix Scar 15, G533 type','g614pr-per-key':'ASUS ROG Strix G16, G614PR type','g634j-per-key':'ASUS ROG Strix Scar 16, G634 type','g635l-per-key':'ASUS ROG Strix Scar 16, G635 type','g733pz-per-key':'ASUS ROG Strix Scar 17, G733 type','g814ji-per-key':'ASUS ROG Strix G18, G814 type','ga401q':'ASUS ROG Zephyrus, GA401 type','gl503':'ASUS ROG Strix, GL503 type','gx502':'ASUS ROG Zephyrus S, GX502 type'}
  for d in ds:
    if d['id'] not in AN: continue
    seen=set(); ks=[]
    for a in d['keys']:
        c=a[0]; al=[q for q in d['keys'] if q[0]=='AltRight']
        if c=='AltRight' and len(al)==3: c=['AltRight','ContextMenu','AltRight'][[q is a for q in al].index(True)]
        ks.append([c,*a[1:],c in seen or c in SOFT or c.startswith(('Audio','Micro'))]); seen.add(c)
    save('asus-'+d['id'].replace('-per-key','-rgb'),AN[d['id']],'ansi',ks,'https://github.com/OpenGamingCollective/asusctl','MPL-2.0')
  sheet(ds[:10],'txo/as0.png',U=40); sheet(ds[10:],'txo/as1.png',U=40)

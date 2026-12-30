# Tastature nacrtane po fotografijama: polozaj i sirina izmereni sa slike, u sirinama tastera
from common import *
NC='https://www.notebookcheck.net/'
def kb(id,name,E,top,bottom,arrows,src,a=.66,h=.66,col=None,colx=None,num=None,N=None,nw=1,note='',mac=False):
    K=[];add=lambda c,x,y,w=1,hh=1,s=False:K.append((c,x,y,w,hh,s))
    x=0
    for c,w in top:
        if c=='>': x=w; continue
        add(c,x,0,w,h,c in SOFT or c.startswith(('Audio','Media','LaunchApp','Clear','NumpadChange','NumpadBack'))); x+=w
    T=h+.04
    for i,c in enumerate(R['n']): add(c,i,T)
    add('Backspace',13,T,E-13); add('Tab',0,T+1,1.5)
    for i,c in enumerate(R['q']): add(c,1.5+i,T+1)
    add('Backslash',13.5,T+1,E-13.5); add('CapsLock',0,T+2,1.75)
    for i,c in enumerate(R['a']): add(c,1.75+i,T+2)
    add('Enter',12.75,T+2,E-12.75); add('ShiftLeft',0,T+3,2.25)
    for i,c in enumerate(R['z']): add(c,2.25+i,T+3)
    add('ShiftRight',12.25,T+3,E-12.25); B=T+4; x=0
    for c,w in bottom: add(c,x,B,w); x+=w
    kind,ax,ws=arrows
    if kind=='T6':   # gornji red PgUp Up PgDn, donji strelice
        p=ax
        for c,d,w in zip(['PageUp','ArrowUp','PageDown'],['ArrowLeft','ArrowDown','ArrowRight'],ws): add(c,p,B,w,a); add(d,p,B+a,w,a); p+=w
    if kind=='half': # Left i Right pune visine, Up i Down pola
        add('ArrowLeft',ax,B,ws[0]); add('ArrowUp',ax+ws[0],B,ws[1],.5); add('ArrowDown',ax+ws[0],B+.5,ws[1],.5); add('ArrowRight',ax+ws[0]+ws[1],B,ws[2])
    if kind=='macT': add('ArrowLeft',ax,B+.5,ws[0],.5); add('ArrowUp',ax+ws[0],B,ws[1],.5); add('ArrowDown',ax+ws[0],B+.5,ws[1],.5); add('ArrowRight',ax+ws[0]+ws[1],B+.5,ws[2],.5)
    if col:
        for i,c in enumerate(col): add(c,colx,T+i)
    if num:
        g=[[ 'NumLock','NumpadDivide','NumpadMultiply','NumpadSubtract'],['Numpad7','Numpad8','Numpad9'],['Numpad4','Numpad5','Numpad6'],['Numpad1','Numpad2','Numpad3']] if num==4 else [['NumpadSubtract','NumpadAdd','NumLock'],['Numpad7','Numpad8','Numpad9'],['Numpad4','Numpad5','Numpad6'],['Numpad1','Numpad2','Numpad3'],['Numpad0','NumpadDecimal','NumpadEnter']]
        for r,l in enumerate(g):
            for i,c in enumerate(l): add(c,N+i*nw,T+r,nw)
        if num==4: add('NumpadAdd',N+3*nw,T+1,nw,2); add('NumpadEnter',N+3*nw,T+3,nw,2); add('Numpad0',N,B,2*nw); add('NumpadDecimal',N+2*nw,B,nw)
    save(id,name,'ansi',K,src,'CC0-1.0',note)
eq=lambda l,w:[(c,w) for c in l]
S=lambda s:[(p.split(':')[0],float(p.split(':')[1])) for p in s.split()]
kb('dell-latitude-e6x','Dell Latitude E6400 to E6440 type',15,[('Escape',1.1)]+eq(F+['Home','End','Insert'],.85)+[('Delete',1.15)],S('ControlLeft:1.35 Fn:1 MetaLeft:1 AltLeft:1.25 Space:5.15 AltRight:1.1 ControlRight:1.15'),('T6',12,[1,1,1]),NC+'Review-Dell-Latitude-E6430-Notebook.81780.0.html',a=.88)
kb('dell-latitude-7490','Dell Latitude 7480, 7490 type',14.35,eq(EF+['PrintScreen','Insert','Delete'],14.35/16),S('ControlLeft:1.15 Fn:1 MetaLeft:1 AltLeft:1 Space:5 AltRight:1 ControlRight:1'),('T6',11.15,[1.07,1.18,.95]),NC+'Dell-Latitude-7490-i7-8650U-FHD-Touchscreen-Laptop-Review.294460.0.html')
D5=S('ControlLeft:1.25 Fn:1 MetaLeft:1 AltLeft:1 Space:5 AltRight:1 ControlRight:1'); d5=NC+'Dell-Latitude-5500-Review-A-business-laptop-with-many-options.434050.0.html'
kb('dell-latitude-5500','Dell Latitude 5500 type, numeric keypad',14.4,eq(EF+['Insert','Delete'],.96)+[('>',14.6)]+eq(['LaunchApp2','ClearEntry','NumpadChangeSign','NumpadBackspace'],.98),D5,('T6',11.25,[1.05,1.1,1]),d5,num=4,N=14.6,nw=.98)
kb('dell-latitude-5400','Dell Latitude 5400 type',14.4,eq(EF+['Insert','Delete'],.96),D5,('T6',11.25,[1.05,1.1,1]),d5,note='Drawn from the 5500 without the numeric keypad.')
NAVC=['Home','PageUp','PageDown','End']; HB=S('ControlLeft:1.2 Fn:1 MetaLeft:1 AltLeft:1.05 Space:5.15 AltRight:1 ContextMenu:1.05 ControlRight:1.05')
kb('hp-probook-6460b','HP ProBook 6460b, EliteBook 8460p type',14.6,eq(EF+['ScrollLock','Pause','Insert','Delete'],15.6/17),HB,('half',12.5,[1,1.15,.95]),NC+'Review-HP-ProBook-6460b-LG645EA-Notebook.57638.0.html',col=NAVC,colx=14.6)
kb('hp-elitebook-840-g3','HP EliteBook 840 G1 to G4 type',14.6,eq(EF+['Insert','PrintScreen','Delete'],15.6/16),HB,('half',12.5,[1,1.15,.95]),NC+'HP-EliteBook-840-G3-Notebook-Review.163267.0.html',col=NAVC,colx=14.6)
kb('hp-elitebook-840-g8','HP EliteBook 840 G7, G8 type',14.6,eq(EF+['PrintScreen','Power','Delete'],15.6/16),HB,('half',12.5,[1,1.15,.95]),NC+'HP-EliteBook-840-Aero-G8-review-Possibly-the-quietest-Intel-EVO-laptop-we-ve-ever-seen.552866.0.html',col=NAVC,colx=14.6)
kb('hp-probook-450-g5','HP ProBook 450 G5 type, numeric keypad',14.45,eq(EF+['PrintScreen','Delete'],14.45/15)+[('>',14.55)]+eq(['Home','End','PageUp','PageDown'],.97),S('ControlLeft:1.05 Fn:1 MetaLeft:1 AltLeft:1 Space:5.05 AltRight:1 ControlRight:1'),('half',11.1,[1,1.4,.95]),NC+'HP-ProBook-450-G5-i5-8250U-FHD-Laptop-Review.286846.0.html',num=4,N=14.55,nw=.97)
kb('acer-aspire-15','Acer Aspire 5 A515 type, 3 column keypad',14.6,eq(EF+['PrintScreen','Pause','Insert','Delete'],14.6/17)+[('>',14.7)]+[('NumpadDivide',.9),('NumpadMultiply',.9),('Power',.9)],S('ControlLeft:1.15 Fn:1 MetaLeft:1.05 AltLeft:1.05 Space:4.95 AltRight:.9 ContextMenu:.85 ControlRight:.85'),('half',11.8,[.9,1.15,.75]),NC+'Acer-Aspire-5-A515-in-review-A-look-at-a-Tiger-Lake-laptop.517936.0.html',num=3,N=14.7,nw=.9)
kb('lenovo-ideapad-15','Lenovo IdeaPad 5 15 type, numeric keypad',14.4,[('Escape',.98)]+eq(F+['BrowserFavorites','PrintScreen'],.89)+[('Delete',.96)]+eq(['MediaPlayPause','MediaStop','MediaTrackPrevious','MediaTrackNext'],.84),S('ControlLeft:1.1 Fn:1 MetaLeft:1 AltLeft:1 Space:5 AltRight:1 ControlRight:1'),('half',11.1,[1.1,1.1,1.1]),NC+'Lenovo-IdeaPad-5-15ALC05-in-review-15-6-inch-laptop-convinces-and-surprises.555082.0.html',num=4,N=14.4,nw=.84)
AP=NC+'Apple-MacBook-Air-2020-M1-Entry-Review-Apple-M1-CPU-humbles-Intel-and-AMD.508057.0.html'; MB=S('Fn:1 ControlLeft:1 AltLeft:1 MetaLeft:1.25 Space:5 MetaRight:1.25 AltRight:1')
kb('apple-macbook','Apple MacBook, inverted T arrows',14.5,eq(EF+['Power'],14.5/14),MB,('macT',11.5,[1,1,1]),AP)
kb('apple-macbook-butterfly','Apple MacBook 2015 to 2019, full height side arrows',14.5,eq(EF+['Power'],14.5/14),MB,('half',11.5,[1,1,1]),'drawn from memory',note='Not checked against a photo yet.')
kb('apple-macbook-touchbar','Apple MacBook Pro with Touch Bar',14.5,[('>',13.5),('Power',1)],MB,('half',11.5,[1,1,1]),'drawn from memory',note='Esc and F1 to F12 are on the Touch Bar on 2016 to 2018 models. Not checked against a photo yet.')

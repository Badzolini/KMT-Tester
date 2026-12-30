import json,sys
from PIL import Image,ImageDraw,ImageFont
f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',11); f2=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',16)
AB={'Numpad':'n','Arrow':'','Audio':'','Digit':'','Key':'','Bracket':'Br','Control':'Ctl','Backslash':'\\','Backquote':'`','PrintScreen':'PrSc','ContextMenu':'Menu','Microphone':'Mic','Intl':'I','Semicolon':';','Quote':"'",'Comma':',','Period':'.','Backspace':'BkSp'}
def one(d,U=42):
    ks=d['keys']; W=max(k[1]+k[3] for k in ks);H=max(k[2]+k[4] for k in ks)
    im=Image.new('RGB',(int(W*U)+8,int(H*U)+26),'white'); g=ImageDraw.Draw(im); g.text((4,2),d.get('id',''),fill='red',font=f2)
    for k in ks:
        x,y=4+k[1]*U,22+k[2]*U; g.rectangle((x+1,y+1,x+k[3]*U-2,y+k[4]*U-2),outline='black',fill='#ddd' if len(k)>5 else '#fff')
        t=k[0] or '?'
        for a,b in AB.items(): t=t.replace(a,b)
        g.text((x+3,y+3),t[:max(3,int(k[3]*6))],fill='black',font=f)
    return im
def sheet(ds,out,cols=2,U=42):
    ims=[one(d,U) for d in ds]; cw=max(i.width for i in ims)+10; rows=[ims[i:i+cols] for i in range(0,len(ims),cols)]
    O=Image.new('RGB',(cw*cols,sum(max(i.height for i in r)+8 for r in rows)),'white'); y=0
    for r in rows:
        for j,i in enumerate(r): O.paste(i,(j*cw,y))
        y+=max(i.height for i in r)+8
    O.save(out); print(O.size)

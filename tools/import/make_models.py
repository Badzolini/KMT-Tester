import json,re,glob,subprocess
from common import OUT as KB
import os; O=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../data/models/'); T=json.load(open('txo/tpid.json')); raw=json.load(open('txo/tp.json'))['series']
def exp(s):
    o=[]
    for it in s.split(','):
        it=it.strip(); g=re.match(r'^(.* Gen )(\d+)-(\d+)$',it)
        o+= [g[1]+str(i) for i in range(int(g[2]),int(g[3])+1)] if g else [it]
    return o
def grp(years,kb,pad,models,status='estimate',**ver):
    d={'years':years.replace('-','–'),'keyboard':kb,'pad':pad,'status':status,'models':exp(models) if isinstance(models,str) else models}
    v={k:x for k,x in ver.get('verified',{}).items()}
    if v: d['verified']=v
    import os; assert os.path.exists(KB+kb+'.json'),kb
    return d
PRE={('dell','Latitude'):'Latitude ',('hp','EliteBook'):'EliteBook '}
def put(id,brand,series,**x):
    for n,gs in series.items():
        p=PRE.get((id,n.split()[0]))
        if p:
            for q in gs:
                q['models']=[p+m for m in q['models']]
                if 'verified' in q: q['verified']={p+m:v for m,v in q['verified'].items()}
    s=json.dumps({'id':id,'brand':brand,**x},ensure_ascii=False,indent=2)[:-2]+',\n  "series": {\n'
    ss=[]
    for n,g in series.items(): ss.append('    '+json.dumps(n,ensure_ascii=False)+': [\n'+',\n'.join('      '+json.dumps(q,ensure_ascii=False) for q in g)+'\n    ]')
    s+=',\n'.join(ss)+'\n  }\n}\n'; json.loads(s); open(O+id+'.json','w',encoding='utf8').write(s)
    m=[y for g in series.values() for q in g for y in q['models']]; assert len(m)==len(set(m)),(id,[a for a in m if m.count(a)>1]); print(id,len(m)); return len(m)
# ThinkPad
PHOTO='T42 X220 W500 W701 E520 T540p T440p T470p T580 P51|T14 Gen 5|T14 Gen 7|T16 Gen 3|X1 Carbon Gen 13|X1 Carbon Gen 14'.split('|'); PHOTO=PHOTO[0].split()+PHOTO[1:]
S={}
S['560 / 600']=[grp('1998–2000','thinkpad-600','tp','560Z,600,600E','source')]
for name,body in re.findall(r"(?:^|\n)'?([^:'\n`]+)'?:`([^`]*)`",raw):
    g=[]
    for l in body.split('\n'):
        y,kb,pad,ms=l.split('|'); by={}
        for it in ms.split(','):
            n,_,num=it.partition('#'); by.setdefault(num,[]).append(n)
        for num,ns in by.items():
            m=exp(','.join(ns)); g.append(grp(y,T[kb+('-'+num if num else '')],pad,m,verified={x:'photo' for x in m if x in PHOTO}|{x:'source' for x in m if x in('T60','T61')}))
    S[name]=g
old=S.pop('560 / 600'); S['560 / 600']=old
n=put('lenovo-thinkpad','Lenovo ThinkPad',S)
put('lenovo-ideapad','Lenovo IdeaPad',{'IdeaPad 5':[grp('2020–2021','lenovo-ideapad-15','none','IdeaPad 5 15IIL05,IdeaPad 5 15ARE05,IdeaPad 5 15ITL05,IdeaPad 5 15ALC05',verified={'IdeaPad 5 15ALC05':'photo'})],'IdeaPad 3':[grp('2020–2021','lenovo-ideapad-15','none','IdeaPad 3 15IIL05,IdeaPad 3 15ARE05,IdeaPad 3 15ITL6,IdeaPad 3 15ALC6')]})
put('dell','Dell',{'Latitude E':[grp('2008–2013','dell-latitude-e6x','old','E4300,E4310,E5400,E5410,E5420,E5430,E6220,E6230,E6320,E6330,E6400,E6410,E6420,E6430,E6430s,E6440',verified={'E6430':'photo'})],
 'Latitude 5000':[grp('2015–2018','dell-latitude-7490','old','E5450,E5470,5480,5490,5280,5290'),grp('2019–2020','dell-latitude-5400','old','5400,5410,5401,5411,5300,5310'),grp('2019–2020','dell-latitude-5500','old','5500,5510,5501,5511',verified={'5500':'photo'})],
 'Latitude 7000':[grp('2015–2018','dell-latitude-7490','old','E7250,E7450,E7270,E7470,7280,7290,7380,7390,7480,7490',verified={'7490':'photo'})],
 'Precision':[grp('2019–2020','dell-latitude-5500','old','Precision 3540,Precision 3541,Precision 3550,Precision 3551')]})
put('hp','HP',{'EliteBook':[grp('2011–2012','hp-probook-6460b','two','8460p,8460w,8470p,8470w'),grp('2014–2017','hp-elitebook-840-g3','hp4','820 G3,820 G4,840 G1,840 G2,840 G3,840 G4,745 G2,745 G3,745 G4',verified={'840 G3':'photo'}),grp('2018–2019','hp-elitebook-840-g5','hp4','840 G5,840 G6,830 G5,830 G6,735 G5,735 G6,745 G5,745 G6',verified={'840 G6':'device','840 G5':'source'}),grp('2020–2021','hp-elitebook-840-g8','hp2','830 G7,830 G8,835 G7,835 G8,840 G7,840 G8,840 Aero G8,845 G7,845 G8',verified={'840 Aero G8':'photo'})],
 'ZBook':[grp('2014–2017','hp-elitebook-840-g3','hp4','ZBook 14 G1,ZBook 14 G2,ZBook 14u G4')],
 'ProBook':[grp('2011–2012','hp-probook-6460b','two','ProBook 6460b,ProBook 6465b,ProBook 6470b,ProBook 6475b',verified={'ProBook 6460b':'photo'}),grp('2017–2018','hp-probook-450-g5','none','ProBook 450 G5,ProBook 455 G5,ProBook 450 G6,ProBook 455 G6',verified={'ProBook 450 G5':'photo'})],
 'Mini':[grp('2009–2010','hp-mini110','two','Mini 110','source')]})
put('acer','Acer',{'Aspire 5':[grp('2019–2022','acer-aspire-15','none','A515-54,A515-55,A515-56,A515-57',verified={'A515-56':'photo'})],'Aspire 3':[grp('2020–2022','acer-aspire-15','none','A315-23,A315-34,A315-56,A315-58')],'Extensa':[grp('2020–2022','acer-aspire-15','none','Extensa 215-52,Extensa 215-54')]})
MB='MacBook Air 13 (2020 Intel);MacBook Air 13 (M1);MacBook Air 13 (M2);MacBook Air 13 (M3);MacBook Air 15 (M2);MacBook Pro 14 (M1 Pro);MacBook Pro 16 (M1 Pro);MacBook Pro 14 (M3);MacBook Pro 16 (M3 Pro)'.split(';')
put('apple','Apple',{'MacBook Air':[grp('2008–2017','apple-macbook','none',['MacBook Air 11 (2010–2015)','MacBook Air 13 (2010–2017)']),grp('2018–2019','apple-macbook-butterfly','none',['MacBook Air 13 (2018)','MacBook Air 13 (2019)']),grp('2020–','apple-macbook','none',[m for m in MB if 'Air' in m],verified={'MacBook Air 13 (M1)':'photo'})],
 'MacBook Pro':[grp('2008–2015','apple-macbook','none',['MacBook Pro 13 (2009–2015)','MacBook Pro 15 (2008–2015)','MacBook Pro 17 (2009–2011)']),grp('2016–2017','apple-macbook-butterfly','none',['MacBook Pro 13 (2016, no Touch Bar)','MacBook Pro 13 (2017, no Touch Bar)']),grp('2016–2019','apple-macbook-touchbar','none',['MacBook Pro 13 (2016–2019, Touch Bar)','MacBook Pro 15 (2016–2019)']),grp('2021–','apple-macbook','none',[m for m in MB if 'Pro 1' in m])],
 'MacBook':[grp('2006–2010','apple-macbook','none',['MacBook 13 (2006–2010)']),grp('2015–2017','apple-macbook-butterfly','none',['MacBook 12 (2015–2017)'])]})
# ASUS iz asusctl
s=open('flukejones_asusctl/rog-aura/data/aura_support.ron').read(); by={}
for n,l in re.findall(r'device_name: "([^"]+)",\s*product_id: "[^"]*",\s*layout_name: "([^"]+)"',s):
    if n.startswith(('RC7','GZ','GV3','GX651')) or l.startswith('gx531'): continue
    by.setdefault((n[:2],l.replace('-per-key','-rgb')),[]).append(n)
SN={'G':'ROG Strix','GA':'ROG Zephyrus','GU':'ROG Zephyrus','GX':'ROG Zephyrus','GV':'ROG Flow','GM':'ROG Zephyrus','GL':'ROG (GL)','FA':'TUF Gaming','FX':'TUF Gaming'}
A={}; seen=set()
for (p,l),ms in sorted(by.items()):
    ms=[m for m in ms if m not in seen]; seen|=set(ms)
    if ms: A.setdefault(SN.get(p,SN['G']),[]).append(grp('','asus-'+l,'none',sorted(set(ms)),'source'))
put('asus','ASUS',A)
# System76
G={}
for f in sorted(glob.glob('pop-os*/layouts/system76/*/meta.json')):
    c=f.split('/')[-2]; j=json.load(open(f))
    if c.startswith('launch'): continue
    k='system76-'+j['keyboard'].split('/')[1].lower().replace('_','-').replace('-nkey',''); G.setdefault(k,[]).append(f"{j['display_name']} ({c})")
put('system76','System76',{'System76':[grp('',k,'none',v,'source') for k,v in G.items()]})
C='system76-15in-102'
put('tuxedo','TUXEDO',{'InfinityBook':[grp('','tuxedo-ibp14-gen7','none','InfinityBook Pro 14 Gen 6-8','source'),grp('','tuxedo-ibp14-gen9','none','InfinityBook Pro 14 Gen 9-10','source'),grp('',C,'none','InfinityBook Pro 15 v4,InfinityBook Pro 15 v5,InfinityBook S 17','source'),grp('','tuxedo-ibp15-gen9','none','InfinityBook Pro 15 Gen 9-10','source'),grp('','tuxedo-ibp16','none','InfinityBook Pro 16 Gen 7-8','source'),grp('','tuxedo-ibs14','none','InfinityBook S 14','source'),grp('','tuxedo-flex14','none','InfinityFlex 14 Gen 1','source')],
 'Pulse':[grp('','tuxedo-pulse14-gen1','none','Pulse 14 Gen 1','source'),grp('','tuxedo-pulse14-gen3','none','Pulse 14 Gen 3-4','source'),grp('','tuxedo-pulse15','none','Pulse 15 Gen 1-2','source')],
 'Aura / BM / Gemini':[grp('','tuxedo-aura-14','none','Aura 14 Gen 3','source'),grp('',C,'none','Aura 15 Gen 1,Aura 15 Gen 3,BM15 Gen 1,Gemini 16 Gen 2,Gemini 17 Gen 3,Gemini 17 Gen 4','source')],
 'Polaris / Sirius':[grp('','tuxedo-polaris15','none','Polaris 15','source'),grp('','tuxedo-polaris17','none','Polaris 17','source'),grp('','tuxedo-sirius16','none','Sirius 16 Gen 1-2','source')],
 'Stellaris':[grp('','tuxedo-stellaris15','none','Stellaris 15','source'),grp('','tuxedo-stellaris15','none','Stellaris 17 Gen 4'),grp('','tuxedo-ibp15-gen9','none','Stellaris Slim 15 Gen 6','source'),grp('','tuxedo-stellaris16','none','Stellaris 16 Gen 5,Stellaris 17 Gen 6','source'),grp('','tuxedo-stellaris17-gen3','none','Stellaris 17 Gen 3','source')],
 'XMG / XP':[grp('','tuxedo-xmg-fusion15','none','Fusion 15','source'),grp('',C,'none','XP15,XP17','source')]})
put('framework','Framework',{'Framework':[grp('2021–','framework','none','Framework Laptop 16','source'),grp('2021–','framework','none','Framework Laptop 12,Framework Laptop 13')]})
put('mnt','MNT',{'MNT':[grp('2020–','mnt-reform','none','MNT Reform','source')]})
put('other','Other',{'Any laptop':[grp('13"','generic-13','none',['Small laptop, no Home and End']),grp('14"','generic-14','none',['14 inch, PgUp and PgDn next to the arrows']),grp('14"','generic-14-column','none',['14 inch, Home to End column on the right']),grp('15"','generic-15-numpad4','none',['15 inch, 4 column keypad']),grp('15"','generic-15-numpad3','none',['15 inch, 3 column keypad']),grp('15"','generic-15-clevo','none',['15 inch, full size arrows and 4 column keypad'])]},nameSr='Drugi laptop')

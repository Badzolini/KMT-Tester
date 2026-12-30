import json,unicodedata,re,sys
from langs import get
import os; OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../data/languages/')
E={}
for l in open('/usr/share/X11/xkb/rules/evdev.lst').read().split('! layout')[1].split('! variant')[0].strip().split('\n'):
    a,b=l.split(None,1); E[a]=b
SR='al albanski|et amharski|am jermenski|ara arapski|eg arapski (Egipat)|iq arapski (Irak)|ma arapski (Maroko)|sy arapski (Sirija)|az azerbejdžanski|ml bambara|bd bengalski|by beloruski|be belgijski|dz berberski (Alžir)|ba bosanski|bg bugarski|mm burmanski|cn kineski|hr hrvatski|cz češki|dk danski|af dari|mv dhivehi|nl holandski|bt dzongkha|au engleski (Australija)|cm engleski (Kamerun)|gh engleski (Gana)|nz engleski (Novi Zeland)|ng engleski (Nigerija)|za engleski (Južna Afrika)|gb engleski (Britanija)|us engleski (SAD)|epo esperanto|ee estonski|fo farski|ph filipinski|fi finski|fr francuski|ca francuski (Kanada)|cd francuski (Kongo)|tg francuski (Togo)|ge gruzijski|de nemački|at nemački (Austrija)|ch nemački (Švajcarska)|gr grčki|il hebrejski|hu mađarski|is islandski|in hindi|id indonežanski|ie irski|it italijanski|jp japanski|kz kazaški|kh kmerski|kr korejski|kg kirgiski|la laoski|lv letonski|lt litvanski|mk makedonski|my malajski (džavi)|mt malteški|md moldavski|mn mongolski|me crnogorski|np nepalski|gn n’ko|no norveški|ir persijski|pl poljski|pt portugalski|br portugalski (Brazil)|ro rumunski|ru ruski|rs srpski, ćirilica|lk sinhala|sk slovački|si slovenački|es španski|latam španski (Latinska Amerika)|ke svahili (Kenija)|tz svahili (Tanzanija)|se švedski|tw tajvanski|tj tadžički|th tajlandski|bw cvana|tm turkmenski|tr turski|ua ukrajinski|pk urdu|uz uzbečki|vn vijetnamski|sn volof'
SR=dict(x.split(' ',1) for x in SR.split('|'))
VAR=[('rs','latin','Serbian, Latin','srpski, latinica'),('us','intl','English (US International)','engleski (US International)'),('us','dvorak','English, Dvorak','engleski, Dvorak'),('us','colemak','English, Colemak','engleski, Colemak'),('us','colemak_dh','English, Colemak-DH','engleski, Colemak-DH'),('us','workman','English, Workman','engleski, Workman'),('de','neo','German, Neo 2','nemački, Neo 2'),('fr','bepo','French, BÉPO','francuski, BÉPO'),('ch','fr','French (Switzerland)','francuski (Švajcarska)'),('ca','multix','Canadian Multilingual','kanadski višejezični'),('cz','qwerty','Czech, QWERTY','češki, QWERTY'),('tr','f','Turkish F','turski F'),('bg','phonetic','Bulgarian, phonetic','bugarski, fonetski'),('pl','qwertz','Polish, QWERTZ','poljski, QWERTZ')]
ANSI=set('us cn in id kr th tw ph vn au nz za nl pl ru by kz ge am az bd np lk mm la kh mn my mv pk af iq sy eg ara kg tj tm uz bt et ng gh cm ke tz bw epo il ir ie_'.split())
GL=set('de at ch fr be es it pt dk no se fi latam cz sk hu is nl_ ee_ lu fo br tr_ si_'.split())
W=lambda s:dict(p.split('=',1) for p in s.split(';'))
LAB={'de':W('ControlLeft=Strg;ControlRight=Strg;AltRight=Alt Gr;PrintScreen=Druck;ScrollLock=Rollen;Insert=Einfg;Delete=Entf;Home=Pos1;End=Ende;PageUp=Bild ↑;PageDown=Bild ↓;NumLock=Num;NumpadDecimal=,|Entf;Numpad0=0|Einfg;Numpad1=1|Ende;Numpad3=3|Bild ↓;Numpad7=7|Pos1;Numpad9=9|Bild ↑'),
'fr':W('Escape=Échap;PrintScreen=Imp écr;ScrollLock=Arrêt;Insert=Inser;Delete=Suppr;Home=Début;End=Fin;PageUp=PgPréc;PageDown=PgSuiv;NumLock=Verr|Num;Enter=Entrée;NumpadEnter=Entrée;NumpadDecimal=.|Suppr;Numpad0=0|Inser;Numpad1=1|Fin;Numpad3=3|PgSv;Numpad7=7|Début;Numpad9=9|PgPr'),
'es':W('PrintScreen=ImpPt;ScrollLock=Bloq|Despl;Pause=Pausa;Delete=Supr;Home=Inicio;End=Fin;PageUp=RePág;PageDown=AvPág;NumLock=Bloq|Num;NumpadEnter=Intro;NumpadDecimal=.|Supr;Numpad0=0|Ins;Numpad1=1|Fin;Numpad3=3|AvPg;Numpad7=7|Inicio;Numpad9=9|RePg'),
'it':W('PrintScreen=Stamp;ScrollLock=BlScor;Pause=Pausa;Insert=Ins;Delete=Canc;Home=↖;End=Fine;PageUp=Pag ↑;PageDown=Pag ↓;NumLock=Bloc|Num;NumpadEnter=Invio;NumpadDecimal=.|Canc;Numpad0=0|Ins;Numpad1=1|Fine;Numpad3=3|Pag ↓;Numpad7=7|↖;Numpad9=9|Pag ↑')}
LAB['at']=LAB['de']; LAB['latam']=LAB['es']
KO=dict(zip(['Key'+c for c in 'QWERTYUIOPASDFGHJKLZXCVBNM'],'ㅂㅈㄷㄱㅅㅛㅕㅑㅐㅔㅁㄴㅇㄹㅎㅗㅓㅏㅣㅋㅌㅊㅍㅠㅜㅡ'))
US=get('us'); n=0; idx=[]
def isl(c): return bool(c) and 'LATIN' in unicodedata.name(c[-1],'')
def clean(m):
    o={}
    for c,(a,b) in m.items():
        if b and a and b==a.upper() and len(b)==1 and b!=a: o[c]=b            # jedno slovo na tasteru
        elif a.isalpha() and b and b.lower()==a and a!=b: o[c]=b
        elif not b or a==b: o[c]=a.upper() if isl(a) and len(a.upper())==1 and a.isalpha() else a
        else: o[c]=[a,b]
    return o
def write(id,name,sr,lay,var=''):
    global n
    m=get(lay,var)
    if not m or len(m)<30: print('preskačem',id,m and len(m)); return
    q=m.get('KeyQ',['',''])[0] or m.get('KeyA',['',''])[0]; dual=not isl(q) if q else False
    if q and not q.isalpha() and lay in('us','fr'): dual=False
    form='jis' if lay=='jp' else 'abnt2' if lay=='br' else 'ansi' if lay in ANSI else 'iso'
    if (lay,var)==('us','intl'): form='iso'
    d={'id':id,'name':name,'nameSr':sr,'form':form}
    if lay=='rs' : d['desktopForm']='ansi'
    d['source']=f"xkeyboard-config: {lay}{'('+var+')' if var else ''}"; d['license']='MIT'
    if lay in GL and not var in('intl',): d['glyphs']=True
    if lay in LAB: d['labels']=LAB[lay]
    let=clean(m)
    if (lay,var)==('rs','latin'): let['Backquote']=['¸','¨']
    if lay=='rs' and not var: dual=False
    if lay=='kr': let.update({k:[v,US[k][1]] for k,v in KO.items()}); 
    if lay=='jp':
        k=get('jp','kana'); d['second']={c:v[0] for c,v in k.items() if v[0] and c!='IntlBackslash'}; let['IntlYen']=['¥','|']; let['IntlRo']=['\\','_']; let['Backslash']=[']','}']
    if form in('ansi','jis'): let.pop('IntlBackslash',None)
    if form not in('jis',) : let.pop('IntlYen',None)
    if form not in('jis','abnt2'): let.pop('IntlRo',None)
    if dual: d['latin']=True    # uz domaca slova stoje i latinicna
    d['letters']=let
    s=json.dumps({k:v for k,v in d.items() if k!='letters'},ensure_ascii=False,indent=2)[:-2]+',\n  "letters": {\n'
    it=[f'{json.dumps(k)}: {json.dumps(v,ensure_ascii=False)}' for k,v in let.items()]
    s+=',\n'.join('    '+', '.join(it[i:i+7]) for i in range(0,len(it),7))+'\n  }\n}\n'; json.loads(s)
    open(OUT+id+'.json','w',encoding='utf8').write(s); n+=1; idx.append((id,form,dual))
for l,en in E.items():
    if l in('custom','brai'): continue
    write(l,en,SR[l],l)
for l,v,en,sr in VAR: write(l+'-'+v.replace('_','-'),en,sr,l,v)
print(n); print([i for i in idx if i[2]]); print([i[0] for i in idx if not i[2]])

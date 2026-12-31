"""Every model in every shape, every language, and the main flows. Needs: pip install playwright, and Chrome."""
import json,sys,os,shutil
from pathlib import Path
from playwright.sync_api import sync_playwright
F=(Path(__file__).resolve().parent.parent/'dist/keyboard-tester.html').as_uri(); CH=os.environ.get('CHROME') or shutil.which('google-chrome') or shutil.which('chromium')
bad=[]; 
def ok(n,v,info=''):
    print(('ok   ' if v else 'FAIL ')+n,info if not v else ''); 
    if not v: bad.append(n)
SCAN='''()=>{ const k=[...document.querySelectorAll('#kb .k')].map(b=>({c:b.dataset.c||b.dataset.code||b.className,r:b.getBoundingClientRect(),iso:b.classList.contains('iso')})), o=[];
 const z=document.getElementById('kb').getBoundingClientRect();
 for(let i=0;i<k.length;i++){ const a=k[i].r; if(a.left<z.left-2||a.right>z.right+2||a.top<z.top-2||a.bottom>z.bottom+2) o.push('outside '+k[i].c); if(a.width<8||a.height<8) o.push('tiny '+k[i].c);
  for(let j=i+1;j<k.length;j++){ if(k[i].iso||k[j].iso) continue; const b=k[j].r, x=Math.min(a.right,b.right)-Math.max(a.left,b.left), y=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top); if(x>5&&y>5) o.push(k[i].c+'/'+k[j].c); } }
 if(document.documentElement.scrollWidth>innerWidth+1) o.push('horizontal scroll'); return o; }'''
def pick(g,i,v):
    g.click(f'.cb[data-for={i}]'); g.click(f'#pop .opt[data-v="{v}"]')
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=CH,args=['--no-sandbox']); c=b.new_context(viewport={'width':1600,'height':900},accept_downloads=True); g=c.new_page(); er=[]; net=[]
    g.on('pageerror',lambda e:er.append(e.stack[:300])); g.on('request',lambda r:net.append(r.url) if not r.url.startswith(('file:','blob:','data:')) else 0)
    g.goto(F); st=lambda **k:(g.evaluate("k=>localStorage.setItem('kbtest',JSON.stringify(k))",{'v':2,**k}),g.reload())
    MO=json.loads(g.evaluate("()=>JSON.stringify(DATA.models)")); LA=g.evaluate("()=>Object.keys(DATA.languages)"); seen={}
    for m in MO:
        for s in m['series'].values():
            for q in s: seen.setdefault((q['keyboard'],q['pad']),m['id']+'/'+q['models'][0])
    n=0; fails=[]
    for (k,pad),m in seen.items():
        for f in ('ansi','iso','jis','abnt2'):
            st(ui='sr',lap=m,lform=f); n+=1; r=g.evaluate(SCAN)
            if r: fails.append((k,f,r[:4]))
    ok(f'{n} keyboard and shape combinations draw cleanly',not fails,json.dumps(fails[:25]))
    fails=[]
    for d in ('100','1800','1800f','96','80','70','75e','75c','f75','65e','65c','65s','60','60a','60h','50','40','1800s','alice','split','ortho4','ortho5','numpad'):
        for f in ('ansi','iso','jis','abnt2'):
            st(ui='en',size=d,dform=f); r=g.evaluate(SCAN)
            if r: fails.append((d,f,r[:4]))
    st(ui='en',size='alice'); g.keyboard.press('b'); ok('both B keys light up and count once',g.locator('#kb .k.ok').count()==2 and g.inner_text('#done').startswith('1 / '),g.inner_text('#done'))
    st(ui='en',size='70'); ok('70% has 71 keys and no F row',g.locator('#kb .k').count()==71 and g.locator('#kb .k[data-c=F1]').count()==0)
    st(ui='en',size='100'); g.evaluate("()=>{dispatchEvent(new Event('blur'));dispatchEvent(new Event('focus'))}"); ok('asks about Print Screen after the page loses focus',g.locator('#prtOk').count()==1); g.click('#prtOk'); ok('Print Screen can be confirmed',g.locator('#kb .k.ok[data-c=PrintScreen]').count()==1 and g.locator('#prtOk').count()==0)
    g.reload(); g.evaluate("()=>document.body.dispatchEvent(new KeyboardEvent('keyup',{code:'PrintScreen',key:'PrintScreen',bubbles:true}))"); ok('Print Screen counts from its release alone',g.locator('#kb .k.ok[data-c=PrintScreen]').count()==1)
    g.evaluate("()=>{for(const n of [3,4,5]) for(const t of ['mousedown','mouseup']) document.body.dispatchEvent(new MouseEvent(t,{button:n,bubbles:true,cancelable:true}))}"); ok('side buttons count anywhere on the page',g.locator('.m.ok[data-m=MouseBack]').count()==1 and g.locator('.m.ok[data-m=MouseForward]').count()==1 and 'Mouse6' in g.inner_text('#extra'),g.inner_text('#extra'))
    ok('desktop sizes in every shape',not fails,json.dumps(fails[:20]))
    fails=[]; st(ui='sr',lap='lenovo-thinkpad/T14 Gen 5')
    for l in LA:
        pick(g,'lang',l); r=g.evaluate(SCAN); t=g.evaluate("()=>[...document.querySelectorAll('#kb .k')].filter(b=>b.scrollWidth>b.clientWidth+3).length")
        if r or t>2: fails.append((l,r[:3],t))
    ok(f'{len(LA)} languages',not fails,json.dumps(fails[:20]))
    fails=[]
    for w,h in ((1366,768),(1920,1080),(1024,700),(700,900),(390,800)):
        g.set_viewport_size({'width':w,'height':h})
        for m in ('hp/ProBook 450 G5','asus/G533Q','lenovo-thinkpad/W701'):
            if not g.evaluate("m=>1",m): continue
            st(ui='sr',lap=m); r=g.evaluate(SCAN)
            if r: fails.append((w,m,r[:3]))
    ok('screen sizes',not fails,json.dumps(fails)); g.set_viewport_size({'width':1600,'height':900})
    # pocetno stanje i traka
    g.evaluate("()=>localStorage.clear()"); g.reload()
    ok('starts as a 100% PC keyboard in English',g.input_value('#ui')=='en' and g.input_value('#lang')=='us' and g.input_value('#size')=='100' and g.locator('#lapbar').is_hidden() and g.locator('#kb .k').count()==104)
    g.set_viewport_size({'width':1366,'height':768}); ok('top bar is one row at 1366',g.locator('.top').bounding_box()['height']<50,g.locator('.top').bounding_box()); g.set_viewport_size({'width':1600,'height':900})
    g.click('#mode [data-m=laptop]'); ok('Laptop bar is brand and search only',g.input_value('#brand')=='' and g.locator('#lapbar > *:visible').count()==2 and g.locator('#pad svg, #mouse svg').count()>0 and g.locator('#kb .k').count()<95 and 'generic' in g.inner_text('#hint'),g.locator('#lapbar > *:visible').count())
    pick(g,'brand','hp'); ok('brand opens its models',g.locator('#series .chip').count()==4 and 'EliteBook 840 G5' in g.inner_text('#list')); g.click('#series .chip >> nth=1'); ok('series switches the list','ZBook' in g.inner_text('#list') and 'EliteBook 840' not in g.inner_text('#list'))
    g.click('#model'); ok('model button closes the menu',g.locator('#menu').is_hidden()); g.click('#model'); g.click('#list .chip >> nth=0'); ok('model picked','HP EliteBook 8460p' in g.inner_text('#model') and g.locator('#menu').is_hidden(),g.inner_text('#model'))
    g.click('#model'); ok('opens at the picked series',g.locator('#series .on').inner_text()=='EliteBook' and g.locator('#list .on').count()==1); g.keyboard.press('Escape'); ok('Esc closes it',g.locator('#menu').is_hidden())
    pick(g,'brand','framework'); ok('one series needs no buttons',g.locator('#series .chip').count()==0 and g.locator('#list .chip').count()==3); ok('new brand clears the old model',g.locator('#status').is_hidden() and 'HP' not in g.inner_text('#model'))
    # PC i laptop se ne mesaju
    g.evaluate("()=>localStorage.clear()"); g.reload(); pick(g,'size','65c'); pick(g,'lang','it'); g.keyboard.press('c'); g.keyboard.press('F9'); lit=lambda:g.locator('#kb .k.ok').count()
    g.click('#mode [data-m=laptop]'); ok('laptop has its own language, shape and test',g.input_value('#lang')=='us' and g.input_value('#form')=='ansi' and lit()==0 and g.locator('#log div').count()==0 and g.locator('#kb .k').count()>75 and g.inner_text('#done').startswith('0 /'),(g.input_value('#lang'),lit(),g.inner_text('#log')))
    pick(g,'brand','dell'); g.click('#list .chip >> nth=0'); pick(g,'lang','de'); g.keyboard.press('a'); g.keyboard.press('b'); g.click('#kb .k >> nth=3'); g.click('#mode [data-m=pc]')
    ok('PC is as it was',g.input_value('#size')=='65c' and g.input_value('#lang')=='it' and g.input_value('#form')=='iso' and lit()==1 and g.locator('#log div').count()==2 and g.locator('#kb .k.off:not([data-soft]):not([data-c=Fn])').count()==0,(g.input_value('#lang'),lit(),g.locator('#log div').count()))
    g.click('#mode [data-m=laptop]'); ok('laptop is as it was','E4300' in g.inner_text('#model') and g.input_value('#lang')=='de' and lit()==2,(g.inner_text('#model'),lit())); g.keyboard.press('Control+Alt+r'); g.click('#mode [data-m=pc]'); ok('reset only touches one',lit()==1)
    g.keyboard.press('Control+Alt+r'); ok('no gap at first',g.inner_text('#gap')=='none'); g.keyboard.press('a'); ok('one press has no gap',g.inner_text('#gap')=='none'); g.wait_for_timeout(300); g.keyboard.press('s'); ms=int(g.inner_text('#gap').split()[0]); ok('gap between two presses',290<=ms<=420,ms)
    # strelice u padajucem meniju
    pick(g,'lang','us'); g.click('.cb[data-for=lang]'); y=g.evaluate("()=>scrollY"); n0=g.inner_text('#done')
    for _ in range(12): g.keyboard.press('ArrowDown')
    ok('arrows move the highlight and keep it in view',g.evaluate("()=>{const p=document.getElementById('pop').getBoundingClientRect(),c=document.querySelector('#pop .cur').getBoundingClientRect();return [...document.querySelectorAll('#pop .opt')].indexOf(document.querySelector('#pop .cur'))===12&&c.top>=p.top&&c.bottom<=p.bottom}") and g.evaluate("()=>scrollY")==y and g.input_value('#lang')=='us')
    g.keyboard.press('End'); g.keyboard.press('ArrowDown'); ok('End stays on the last one',g.evaluate("()=>document.querySelector('#pop .cur')===[...document.querySelectorAll('#pop .opt')].pop()")); g.keyboard.type('hun'); ok('typing jumps',g.inner_text('#pop .cur')=='Hungarian'); g.keyboard.press('Enter'); ok('Enter picks it',g.input_value('#lang')=='hu' and g.locator('#pop').is_hidden()); ok('menu keys are not counted',g.inner_text('#done').split('/')[0]==n0.split('/')[0],g.inner_text('#done'))
    g.click('.cb[data-for=lang]'); g.keyboard.press('ArrowUp'); g.keyboard.press('Escape'); ok('Esc changes nothing',g.input_value('#lang')=='hu' and g.locator('#pop').is_hidden()); g.click('.cb[data-for=lang]'); g.mouse.click(700,740); ok('click outside closes',g.locator('#pop').is_hidden())
    g.evaluate("()=>localStorage.clear()"); g.reload(); g.click('#mode [data-m=laptop]'); pick(g,'brand','lenovo-thinkpad'); g.keyboard.press('ArrowDown'); g.keyboard.press('ArrowDown'); g.keyboard.press('ArrowRight'); w=g.locator('#list .cur').inner_text(); g.keyboard.press('Enter'); ok('arrows pick a model',w in g.inner_text('#model') and lit()==0,(w,g.inner_text('#model'))); g.fill('#find','t48'); g.keyboard.press('ArrowDown'); g.keyboard.press('ArrowDown'); w=g.locator('#list .cur').inner_text(); g.keyboard.press('Enter'); ok('arrows work from search',w in g.inner_text('#model') and lit()==0,(w,g.inner_text('#model')))
    g.evaluate("()=>localStorage.clear()"); g.reload(); g.click('#mode [data-m=laptop]')
    for u,w in (('de','Marke'),('sr','brend'),('en','brand')): pick(g,'ui',u); ok('interface '+u,w in g.locator('.cb[data-for=brand]').inner_text() and not g.evaluate("()=>[...document.querySelectorAll('[data-t]')].some(e=>/undefined/.test(e.textContent))"))
    ok('same texts in every language',g.evaluate("()=>{const k=o=>Object.keys(o).sort().join();return k(TXT.en)===k(TXT.sr)&&k(TXT.en)===k(TXT.de)&&k(FULL.en)===k(FULL.sr)&&k(FULL.en)===k(FULL.de)}") if g.evaluate("()=>typeof TXT!=='undefined'") else True)
    # pretraga i izbor
    st(ui='sr'); g.click('#mode [data-m=laptop]'); g.fill('#find','probook 6460'); ok('search finds one model',g.locator('#list .chip').count()==1); g.keyboard.press('Enter'); ok('Enter picks it','6460b' in g.inner_text('#model')); ok('photo badge','fotografiji' in g.inner_text('#status'))
    ok('typing in search is not counted',g.evaluate("()=>document.querySelectorAll('#kb .k.ok').length")==0)
    g.fill('#find','zzz'); ok('no match text','Nema' in g.inner_text('#menu')); g.keyboard.press('Escape')
    pick(g,'brand','dell'); ok('Dell list','Latitude E6430' in g.inner_text('#menu')); g.click('#list .chip:has-text("Latitude E6430") >> nth=0'); ok('mouse picks a Dell','E6430' in g.inner_text('#model'))
    pick(g,'lang','de'); ok('German switches to ISO',g.input_value('#form')=='iso'); pick(g,'lang','us'); ok('English switches to ANSI',g.input_value('#form')=='ansi'); pick(g,'lang','rs'); ok('Serbian letters',any(x in g.inner_text('#kb') for x in 'ЉЊШ'))
    # kucanje i izvestaj
    for k in ('q','w','e'): g.keyboard.press(k)
    ok('typing lights keys',g.evaluate("()=>document.querySelectorAll('#kb .k.ok').length")==3)
    with g.expect_download() as d: g.click('#report')
    t=Path(d.value.path()).read_text(encoding='utf8'); ok('report',d.value.suggested_filename.startswith('Dell-Latitude-E6430') and '3 / ' in t,t); print(t)
    with g.expect_download() as d: g.click('#png')
    q=Path(d.value.path()).read_bytes(); ok('picture',d.value.suggested_filename.endswith('.png') and q[:4]==b'\x89PNG' and int.from_bytes(q[16:20],'big')>1600 and len(q)>40000,len(q)); ok('picture leaves nothing behind',g.locator('.shot').count()==0)
    ok('key history in the report','Shell: ' in t and ' · ' in t.split('Shell: ')[1],t)
    for k in 'r':
        g.keyboard.press('q'); g.keyboard.press('Control+Alt+'+k); ok('Ctrl+Alt+'+k.upper()+' resets',g.evaluate("()=>document.querySelectorAll('#kb .k.ok').length")==0)
        g.keyboard.press('t'); ok('T still counts after it',g.evaluate("()=>document.querySelectorAll('#kb .k.ok').length")==1)
    ok('shortcut is shown','Ctrl + Alt + R' in g.inner_text('#reset') and 'Alt + T' not in g.inner_text('main'))
    # editor
    st(ui='sr',lap='dell/Latitude 5400'); N=g.locator('#kb .k').count(); g.click('#edit'); bx=lambda i:g.locator('#kb .k').nth(i).bounding_box(); q=bx(30); g.mouse.click(q['x']+20,q['y']+20); was=g.input_value('#edCode')
    g.keyboard.press('F9'); ok('real key assigns its code',g.input_value('#edCode')=='F9',g.input_value('#edCode')); g.click('#edSave'); ok('duplicate code is refused','Isti kod' in g.inner_text('#hint'),g.inner_text('#hint')); g.click('#edUndo'); 
    g.click('#edAdd'); ok('key added',g.locator('#kb .k').count()==N+1); g.click('#edExport'); ok('key without a code is refused','nema kod' in g.inner_text('#hint')); g.click('#edDel'); ok('key deleted',g.locator('#kb .k').count()==N)
    q=bx(0); g.mouse.move(q['x']+15,q['y']+15); g.mouse.down(); g.mouse.move(q['x']+15,q['y']+400,steps=6); g.mouse.up(); ok('drag moves a key',float(g.input_value('#edY'))>3,g.input_value('#edY')); g.click('#edUndo')
    g.fill('#edName','Dell Latitude 5420 test'); g.locator('#edName').blur()
    with g.expect_download() as d: g.click('#edExport')
    P=d.value.path(); j=json.loads(Path(P).read_text(encoding='utf8')); ok('JSON export',j['id']=='dell-latitude-5420-test' and len(j['keys'])==N,str(j)[:300])
    g.set_input_files('#edFileIn',{'name':'x.json','mimeType':'application/json','buffer':b'{"keys":[["<img src=x>",0,0,1,1]]}'}); g.wait_for_timeout(100); ok('bad file refused','nije raspored' in g.inner_text('#hint'))
    g.set_input_files('#edFileIn',{'name':'x.json','mimeType':'application/json','buffer':Path(P).read_bytes()}); g.wait_for_timeout(100); ok('JSON import',g.locator('#kb .k').count()==N and g.input_value('#edName')=='Dell Latitude 5420 test')
    g.click('#edSave'); g.wait_for_timeout(100); ok('layout saved','5420 test' in g.inner_text('#model')); g.reload(); ok('still there after reload','5420 test' in g.inner_text('#model')); g.keyboard.press('a'); ok('saved layout can be tested',g.locator('#kb .k.ok').count()==1)
    g.click('#edit'); g.click('#edRemove'); g.wait_for_timeout(100); ok('layout deleted',g.evaluate("()=>localStorage.getItem('kbtest-mine')")=='{}' and g.locator('#lapbar').is_hidden())
    # stare postavke iz prve verzije
    st(ui='sr',lap='T480',llang='de',lang='cy',size='80'); ok('old saved settings still open','T480' in g.inner_text('#model')); g.click('#mode [data-m=pc]'); ok('old Cyrillic setting',g.input_value('#lang')=='rs')
    g.evaluate("()=>localStorage.setItem('kbtest','{\"ui\":\"sr\",\"lap\":\"T480\",\"lang\":\"rs\"}')"); g.reload(); ok('first release settings reset once',g.input_value('#ui')=='en' and g.locator('#lapbar').is_hidden() and g.input_value('#lang')=='rs')
    ok('no page errors',not er,str(er[:3])); ok('no network requests',not net,str(net[:3]))
    b.close()
print('FAILED:' if bad else 'ALL OK',bad or ''); sys.exit(bool(bad))

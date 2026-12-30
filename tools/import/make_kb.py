# ThinkPad, obicne tastature, HP 840 G5 i opste laptop tastature
import json
from common import *
import imp_hp
d=json.load(open('txo/tp.json'))
def full(ks): return [(k['c'],k['x'],k['y'],k['w'],k['h'],bool(k.get('soft'))) for k in ks]
QMK='https://github.com/qmk/qmk_firmware'
NM={'ibm0':('thinkpad-classic-2000','ThinkPad 7-row, no Win key, no Back/Forward'),'ibm':('thinkpad-classic-nowin','ThinkPad 7-row, no Win key'),'old':('thinkpad-classic','ThinkPad 7-row with Win key'),'tall':('thinkpad-classic-tall','ThinkPad 7-row, tall Esc and Delete'),'edge':('thinkpad-edge','ThinkPad Edge, first generation'),'edgeM':('thinkpad-edge-small','ThinkPad Edge and X100, small'),'sixv':('thinkpad-2012','ThinkPad 6-row 2012, volume buttons on top'),'six':('thinkpad-precision','ThinkPad 6-row, 2013 to 2023'),'ada':('thinkpad-adaptive','ThinkPad X1 Carbon 2014, adaptive row'),'new':('thinkpad-2024','ThinkPad 2024, Ctrl before Fn, Copilot'),'fp':('thinkpad-fingerprint','ThinkPad with fingerprint key'),'cfp':('thinkpad-copilot-fingerprint','ThinkPad with Copilot and fingerprint keys'),'pwr':('thinkpad-2026-power','ThinkPad 2026, power key on the keyboard')}
SF={'':('',''),'a':('-numpad-launch',', keypad with calculator, lock, browser, folder'),'b':('-numpad-volume',', keypad with volume keys'),'c':('-numpad',', numeric keypad'),'n':('-numpad',', numeric keypad')}
PH={'old':'https://commons.wikimedia.org/wiki/File:Keyboard_of_Lenovo_ThinkPad_W_500_(German_version).jpg','tall':'https://commons.wikimedia.org/wiki/File:Lenovo_ThinkPad_X220_7-row_keyboard_US_International_layout.jpg','ibm':'https://commons.wikimedia.org/wiki/File:Keyboard_IBM_ThinkPad_T42_(German_layout).jpg','six':'https://commons.wikimedia.org/wiki/File:ThinkPad_T470p_keyboard_20170724a.jpg','new':'https://www.notebookcheck.net/Lenovo-ThinkPad-T14-Gen-5-Intel-laptop-review-Upgradeable-RAM-returns-to-the-T-series.879395.0.html','cfp':'https://www.notebookcheck.net/Lenovo-ThinkPad-X1-Carbon-Gen-13-Aura-Edition-laptop-review-The-X1-Carbon-is-finally-back.924998.0.html','edge':'https://www.notebookcheck.net/Review-Lenovo-Thinkpad-Edge-E520-Notebook.60703.0.html','pwr':'https://www.notebookcheck.net/What-was-old-is-new-again-Hands-on-with-the-new-Lenovo-ThinkPad-X1-Carbon-Gen-14.1201280.0.html','ada':'https://www.notebookcheck.net/Review-Lenovo-ThinkPad-X1-Carbon-Touch-20A8-003UGE-Ultrabook.111817.0.html'}
TPID={}
for k,v in d['kb'].items():
    b,_,s=k.partition('-'); id=NM[b][0]+SF[s][0]; TPID[k]=id
    note='' if b in PH else 'Built from written descriptions, not checked against a photo yet.'
    save(id,NM[b][1]+SF[s][1],'ansi',full(v['K']),PH.get(b,'written descriptions'),'CC0-1.0',note,{'stick':[6.75,round(v['tp']['y']-min(q['y'] for q in v['K']),2)]})
json.dump(TPID,open('txo/tpid.json','w'))
DN={'75e':'75%, exploded','75c':'75%, compact','65e':'65%, exploded','65c':'65%, compact'}
order=[]
for l,q in d['desk']:
    id='desktop-'+l[0]; order.append(id); save(id,DN.get(l[0],l[1]),'ansi',full(q['K']),'standard layout','CC0-1.0','',{'leds':[18.9,.3]} if l[0]=='100' else None)
# HP 840 G5/G6
h=json.load(open('SzaZo-Halycomp_keyboard_tester/templates/hp_elitebook_840_g5_g6_hu.json')); K=[]; y=0
for i,r in enumerate(h['rows']):
    x=0; hh=.7 if i==0 else 1
    for k in r:
        if 'x' in k: x=k['x']
        w=k.get('w',1); c=(k.get('codes') or ['-'])[0].replace('KEY_','')
        if k.get('mirror_of'): x+=w; continue
        c='Fn' if c=='-' else 'DisplaySwitch' if c.startswith('SCAN') else imp_hp.M.get(c,'Key'+c)
        s=c in('Fn','DisplaySwitch','PickupPhone','HangupPhone')
        Y=y; H=hh
        if c=='Enter': H=2
        if c=='ArrowUp': H=.5
        if c=='ArrowDown': Y=y-.5; H=.5
        K.append((c,x,Y,w,H,s)); x+=w
    y+=hh
    if i==0: y+=.04
save('hp-elitebook-840-g5','HP EliteBook 840 G5, G6 type','iso',K,'https://github.com/SzaZo-Halycomp/keyboard_tester','MIT','Tested on a real 840 G6 by the author of keyboard_tester.',{'stick':[6.75,.74+3]})
# stikovi i na ostalim poslovnim tastaturama
for id in('dell-latitude-e6x','dell-latitude-7490','dell-latitude-5500','dell-latitude-5400','hp-elitebook-840-g3','hp-elitebook-840-g8'):
    p=OUT+id+'.json'; j=json.load(open(p)); a=next(k for k in j['keys'] if k[0]=='KeyZ'); keys=[tuple(k[:5])+(len(k)>5,) for k in j['keys']]
    save(id,j['name'],j['form'],keys,j['source'],j['license'],j.get('note',''),{'stick':[6.75,a[2]]})
# opste tastature za laptop koga nema na spisku
def gen(src,id,name):
    j=json.load(open(OUT+src+'.json')); save(id,name,j['form'],[tuple(k[:5])+(len(k)>5,) for k in j['keys']],j['source'],j['license'],'Generic, use when your model is not listed.')
gen('system76-14in-83','generic-14','Laptop, PgUp and PgDn next to the arrows')
gen('hp-elitebook-840-g3','generic-14-column','Laptop, Home to End column on the right')
gen('hp-probook-450-g5','generic-15-numpad4','Laptop, 4 column keypad')
gen('acer-aspire-15','generic-15-numpad3','Laptop, 3 column keypad')
gen('system76-15in-102','generic-15-clevo','Laptop, full size arrows and 4 column keypad')
gen('framework','generic-13','Small laptop, no Home, End, PgUp or PgDn')

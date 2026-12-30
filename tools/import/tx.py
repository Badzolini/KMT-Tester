import glob,asyncio,os,re,json
from playwright.async_api import async_playwright
dirs=sorted(set(os.path.dirname(f) for f in glob.glob('tuxedocomputers_keyboard-layouts/*/*/*.svg')+glob.glob('tuxedocomputers_keyboard-layouts/*/*/*/*.svg')))
os.makedirs('txo',exist_ok=True)
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); g=await b.new_page(viewport={'width':1000,'height':600})
    out={}
    for i,d in enumerate(dirs):
      fs=sorted(os.listdir(d)); fs=[f for f in fs if f.endswith('.svg') and os.path.exists(d+'/'+f)]
      if not fs: print('nema',d); continue
      pick=next((f for k in ['DE ISO.svg','DE-DE.svg','DE.svg','DE ','DE'] for f in fs if k in f),fs[0])
      s=open(d+'/'+pick,encoding='utf8').read(); s=s[s.index('<svg'):]
      await g.set_content('<body style="margin:0;background:#fff">'+s+'</body>')
      try:
        bb=await g.evaluate('''()=>{const v=document.querySelector('svg');const G=[...v.querySelectorAll('g')].filter(x=>/grid/i.test(x.getAttribute('inkscape:label')||''));
        let X0=1e9,Y0=1e9,X1=-1e9,Y1=-1e9;const R=v.getScreenCTM().inverse();
        for(const e of (G.length?G:[v]).flatMap(q=>[...q.querySelectorAll('path,rect')])){const r=e.getBoundingClientRect();if(!r.width&&!r.height)continue;const p=new DOMPoint(r.left,r.top).matrixTransform(R),q=new DOMPoint(r.right,r.bottom).matrixTransform(R);X0=Math.min(X0,p.x);Y0=Math.min(Y0,p.y);X1=Math.max(X1,q.x);Y1=Math.max(Y1,q.y)}
        const w=X1-X0,h=Y1-Y0;v.setAttribute('viewBox',[X0-w*.01,Y0-w*.01,w*1.02,h+w*.02].join(' '));v.setAttribute('width',2400);v.setAttribute('height',2400*(h+w*.02)/(w*1.02));v.style='display:block';return [X0,Y0,w,h,2400*(h+w*.02)/(w*1.02),G.length]}''')
      except Exception as e: print(d,e); continue
      await g.set_viewport_size({'width':2400,'height':max(300,min(2400,int(bb[4])+2))})
      await g.screenshot(path=f'txo/{i:02d}.png')
      await g.evaluate('''()=>{const v=document.querySelector('svg');for(const g of v.children){if(g.tagName=='g'&&!/grid/i.test(g.getAttribute('inkscape:label')||'')&&[...v.children].some(x=>/grid/i.test(x.getAttribute&&x.getAttribute('inkscape:label')||'')))g.style.display='none'};const s=document.createElement('style');s.textContent='svg text{display:none!important}svg path,svg rect{fill:none!important;stroke:#000!important;stroke-width:var(--sw)!important;opacity:1!important}';document.head.append(s)}''')
      await g.screenshot(path=f'txo/{i:02d}g.png')
      out[i]=[d.split('/',1)[1],pick]; print(i,d.split('/',1)[1],pick,[round(x) for x in bb])
    json.dump(out,open('txo/idx.json','w')); await b.close()
asyncio.run(m())

// Checks every file in data/. Run: node tools/check.mjs
import {readdirSync,readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('..',import.meta.url)), errors=[], warn=[];
export function load(kind){ const d=root+'data/'+kind+'/', out={}; for(const f of readdirSync(d).filter(f=>f.endsWith('.json')).sort()){ let j; try{ j=JSON.parse(readFileSync(d+f,'utf8')); }catch(e){ errors.push(`${kind}/${f}: not valid JSON (${e.message})`); continue; } if(j.id+'.json'!==f) errors.push(`${kind}/${f}: id "${j.id}" does not match the file name`); out[j.id]=j; } return out; }
export function check(){
  const kb=load('keyboards'), la=load('languages'), mo=load('models'), num=v=>typeof v==='number'&&isFinite(v);
  for(const k of Object.values(kb)){ const at='keyboards/'+k.id+': ';
    for(const f of ['name','source','license']) if(!k[f]) errors.push(at+'missing "'+f+'"');
    if(!['ansi','iso','jis','abnt2'].includes(k.form)) errors.push(at+'form must be ansi, iso, jis or abnt2');
    if(!Array.isArray(k.keys)||!k.keys.length){ errors.push(at+'no keys'); continue; }
    const seen=new Set();
    for(const q of k.keys){ if(typeof q[0]!=='string'||![1,2,3,4].every(i=>num(q[i]))||q[1]<0||q[2]<0||q[3]<.2||q[4]<.2){ errors.push(at+'bad key '+JSON.stringify(q)); continue; }
      if(q[5]==='twin'){ if(!seen.has(q[0])) errors.push(at+'twin without a first key: '+q[0]); }
      else if(q[5]!=='soft'){ if(seen.has(q[0])) errors.push(at+'code used twice: '+q[0]); seen.add(q[0]); } }
    const r=k.keys; for(let a=0;a<r.length;a++) for(let b=a+1;b<r.length;b++){ const [,ax,ay,aw,ah]=r[a],[,bx,by,bw,bh]=r[b], ox=Math.min(ax+aw,bx+bw)-Math.max(ax,bx), oy=Math.min(ay+ah,by+bh)-Math.max(ay,by);
      if(ox>.12&&oy>.12){ const p=[r[a][0],r[b][0]].sort().join(); if(p==='Backslash,Enter'&&k.form!=='ansi') continue; errors.push(at+`${r[a][0]} and ${r[b][0]} overlap by ${ox.toFixed(2)} x ${oy.toFixed(2)}`); } } }
  for(const l of Object.values(la)) for(const f of ['name','nameSr','form','source','license','letters']) if(!l[f]) errors.push('languages/'+l.id+': missing "'+f+'"');
  const R=['europe','asia','africa','northamerica','southamerica','oceania','other']; for(const l of Object.values(la)) if(!R.includes(l.region)) errors.push('languages/'+l.id+': region must be one of '+R.join(', '));
  const used=new Set(), S=['device','photo','source','estimate']; let models=0; const by={};
  for(const b of Object.values(mo)){ const seen=new Set(); for(const s in b.series) for(const g of b.series[s]){ const at=`models/${b.id} / ${s}: `;
    if(!kb[g.keyboard]) errors.push(at+'unknown keyboard "'+g.keyboard+'"'); used.add(g.keyboard); if(!S.includes(g.status)) errors.push(at+'bad status "'+g.status+'"');
    for(const m of g.models){ models++; const st=(g.verified||{})[m]||g.status; by[st]=(by[st]||0)+1; if(seen.has(m)) errors.push(at+'model listed twice: '+m); seen.add(m); }
    for(const m in g.verified||{}){ if(!g.models.includes(m)) errors.push(at+'verified model not in the list: '+m); if(!S.includes(g.verified[m])) errors.push(at+'bad status for '+m); } } }
  for(const k in kb) if(!used.has(k)&&!k.startsWith('desktop-')) warn.push('keyboards/'+k+' is not used by any model');
  return {kb,la,mo,errors,warn,stats:{keyboards:Object.keys(kb).length,languages:Object.keys(la).length,brands:Object.keys(mo).length,models,by}}; }
if(process.argv[1]===fileURLToPath(import.meta.url)){ const r=check(); r.warn.forEach(w=>console.log('note: '+w)); r.errors.forEach(e=>console.log('ERROR: '+e)); console.log(JSON.stringify(r.stats)); process.exit(r.errors.length?1:0); }

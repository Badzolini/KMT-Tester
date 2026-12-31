// Packs src/ and data/ into one offline file. Run: node tools/build.mjs
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {check} from './check.mjs';
const root=fileURLToPath(new URL('..',import.meta.url)), src=f=>readFileSync(root+'src/'+f,'utf8');
const r=check(); if(r.errors.length){ r.errors.forEach(e=>console.error('ERROR: '+e)); process.exit(1); }
const pick=(o,ks)=>Object.fromEntries(ks.filter(k=>o[k]!==undefined).map(k=>[k,o[k]])), map=(o,f)=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,f(v)]));
const order=['lenovo-thinkpad','dell','hp','lenovo-ideapad','asus','acer','apple','framework','system76','tuxedo','mnt'], pos=b=>b.id==='other'?99:order.includes(b.id)?order.indexOf(b.id):50;
const data={keyboards:map(r.kb,k=>pick(k,['form','source','stick','leds','keys'])),languages:map(r.la,l=>pick(l,['name','nameSr','nameDe','region','form','desktopForm','glyphs','labels','latin','second','letters'])),models:Object.values(r.mo).sort((a,b)=>pos(a)-pos(b)||a.brand.localeCompare(b.brand))};
const json=JSON.stringify(data).replace(/</g,'\\u003c');
const html=src('index.html').replace('/*CSS*/',()=>src('style.css').trim()).replace('/*DATA*/',()=>json).replace('/*JS*/',()=>src('app.js').trim());
mkdirSync(root+'dist',{recursive:true}); writeFileSync(root+'dist/keyboard-tester.html',html);
console.log('dist/keyboard-tester.html',Math.round(html.length/1024)+' KB',JSON.stringify(r.stats));

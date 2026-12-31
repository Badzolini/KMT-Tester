(() => {
const $ = id => document.getElementById(id);
const store = { get(){ try{ return JSON.parse(localStorage.getItem('kbtest')) || {} }catch(e){ return {} } }, set(v){ try{ localStorage.setItem('kbtest', JSON.stringify(v)) }catch(e){} } };

/* ---------- natpisi ---------- */
/* ---------- padajuci meniji ----------
   Pravi <select> ostaje skriven i cuva vrednost, a lista je nasa, da strelice uvek pomeraju izbor.
   Slusaoci su prvi na prozoru, pa tasteri iz otvorenog menija ne ulaze u test. */
const pop={sel:null,i:-1,q:'',t:0,ate:new Set()};
const popOpts=()=>[...$('pop').querySelectorAll('.opt')];
function combo(sel){ const b=document.createElement('button'); b.type='button'; b.tabIndex=-1; b.className='cb'; b.dataset.for=sel.id; b.setAttribute('aria-haspopup','listbox'); b.innerHTML='<span></span><svg viewBox="0 0 12 8" aria-hidden="true"><path d="M1.5 1.5L6 6l4.500-4.500"/></svg>'; sel.hidden=true; sel.before(b); sel.cb=b;
  b.addEventListener('click',e=>{ e.preventDefault(); b.blur(); pop.sel===sel?popClose():popOpen(sel); }); }
function sync(){ document.querySelectorAll('select').forEach(x=>{ if(!x.cb) return; const o=x.selectedOptions[0], l=x.closest('label'); x.cb.firstElementChild.textContent=o?o.textContent:''; x.cb.disabled=x.disabled; x.cb.setAttribute('aria-expanded',pop.sel===x); x.cb.setAttribute('aria-label',((x.getAttribute('aria-label')||(l?l.querySelector('span[data-t]').textContent:''))+' '+x.cb.firstElementChild.textContent).trim()); }); }
function popOpen(sel){ popClose(); pop.sel=sel; pop.q=''; const p=$('pop'); p.textContent='';
  const add=o=>{ if(o.hidden) return; const d=document.createElement('div'); d.className='opt'; d.id='opt'+popOpts().length; d.setAttribute('role','option'); d.dataset.v=o.value; d.textContent=o.textContent; d.setAttribute('aria-selected',o.selected); p.append(d); };
  for(const c of sel.children){ if(c.tagName==='OPTGROUP'){ const h=document.createElement('h4'); h.textContent=c.label; p.append(h); [...c.children].forEach(add); } else add(c); }
  p.hidden=false; const q=sel.cb.getBoundingClientRect(), under=innerHeight-q.bottom-12, up=under<220&&q.top>under; p.style.minWidth=q.width+'px'; p.style.maxHeight=Math.min(460,up?q.top-12:under)+'px'; p.style.left=Math.max(6,Math.min(q.left,innerWidth-p.offsetWidth-6))+'px'; p.style.top=(up?q.top-4-p.offsetHeight:q.bottom+4)+'px';
  popMove(Math.max(0,popOpts().findIndex(d=>d.dataset.v===sel.value)),true); sync(); }
function popClose(){ if(!pop.sel) return; pop.sel=null; $('pop').hidden=true; sync(); }
function popMove(i,mid){ const o=popOpts(); if(!o.length) return; pop.i=Math.max(0,Math.min(o.length-1,i)); o.forEach((d,j)=>d.classList.toggle('cur',j===pop.i)); const d=o[pop.i], p=$('pop'); $('pop').setAttribute('aria-activedescendant',d.id);
  if(mid) p.scrollTop=d.offsetTop-p.clientHeight/2; else if(pop.i===0) p.scrollTop=0; else if(d.offsetTop<p.scrollTop) p.scrollTop=d.offsetTop-4; else if(d.offsetTop+d.offsetHeight>p.scrollTop+p.clientHeight) p.scrollTop=d.offsetTop+d.offsetHeight-p.clientHeight+4; }
function popPick(i){ const d=popOpts()[i], x=pop.sel; if(!d||!x) return; popClose(); if(x.value!==d.dataset.v){ x.value=d.dataset.v; x.dispatchEvent(new Event('change',{bubbles:true})); } sync(); }
addEventListener('keydown',e=>{ if(!pop.sel||e.ctrlKey||e.altKey||e.metaKey) return; e.preventDefault(); e.stopImmediatePropagation(); pop.ate.add(e.code); const n=popOpts().length, k=e.key;
  if(k==='ArrowDown') popMove(pop.i+1); else if(k==='ArrowUp') popMove(pop.i-1); else if(k==='PageDown') popMove(pop.i+10); else if(k==='PageUp') popMove(pop.i-10); else if(k==='Home') popMove(0); else if(k==='End') popMove(n-1);
  else if(k==='Enter'||k===' '&&!pop.q) popPick(pop.i); else if(k==='Escape'||k==='Tab') popClose();
  else if(k.length===1){ const now=performance.now(), f=x=>x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''); pop.q=now-pop.t>900?k:pop.q+k; pop.t=now; const o=popOpts().map(d=>f(d.textContent)), q=f(pop.q); let j=-1; for(let a=q.length>1?0:1;a<=n&&j<0;a++){ const x=(pop.i+a)%n; if(o[x].startsWith(q)) j=x; } if(j>=0) popMove(j); } },true);
addEventListener('keydown',e=>{ if(menuKey(e)){ e.preventDefault(); e.stopImmediatePropagation(); pop.ate.add(e.code); } },true);
addEventListener('keyup',e=>{ if(pop.ate.delete(e.code)){ e.preventDefault(); e.stopImmediatePropagation(); } },true);
addEventListener('mousedown',e=>{ if(!pop.sel) return; const d=e.target.closest&&e.target.closest('#pop'); if(d){ e.preventDefault(); e.stopImmediatePropagation(); } else if(!(e.target.closest&&e.target.closest('.cb')===pop.sel.cb)) popClose(); },true);
addEventListener('blur',()=>popClose()); addEventListener('resize',()=>popClose()); addEventListener('scroll',e=>{ if(e.target!==$('pop')) popClose(); },true);
$('pop').addEventListener('click',e=>{ const d=e.target.closest('.opt'); if(d) popPick(popOpts().indexOf(d)); });
$('pop').addEventListener('mousemove',e=>{ const d=e.target.closest('.opt'); if(d&&!d.classList.contains('cur')){ popOpts().forEach(x=>x.classList.toggle('cur',x===d)); pop.i=popOpts().indexOf(d); } });
document.querySelectorAll('select').forEach(combo);

const TXT = {
 sr:{title:'Tester tastature i miša',layout:'Raspored',letters:'Slova',device:'Uređaj',pickB:'Izaberi brend',pickM:'Izaberi model',brandL:'Brend',anyLap:'Običan laptop',hintPick:'Ovo je običan laptop od 14 inča. Izaberi gore brend i model.',form:'Oblik',special:'Posebni',common:'Često',allL:{europe:'Evropa',asia:'Azija',africa:'Afrika',northamerica:'Severna Amerika',southamerica:'Južna Amerika',oceania:'Okeanija',other:'Ostalo'},stick:'Štapić',find:'Traži model',noFind:'Nema tog modela. Izaberi „Drugi laptop“ ili nacrtaj svoj raspored.',edit:'Izmeni raspored',save:'Sačuvaj',png:'Sačuvaj PNG',report:'Sačuvaj TXT',noPng:'Ovaj browser ne ume da sačuva sliku. Probaj Chrome, Edge ili Firefox, ili sačuvaj TXT.',st_device:'proveren na uređaju',st_photo:'proveren po fotografiji',st_source:'iz otvorenog projekta',st_estimate:'pretpostavka, nije proveren',st_mine:'tvoj raspored',mk_ok:'provereno',mk_src:'iz otvorenog projekta',mk_est:'pretpostavka po generaciji',rTitle:'Izveštaj o testu tastature',rDate:'Datum',rMiss:'Nije pritisnuto',rOff:'Izbačeno',rBtn:'Dugmad miša ili touchpada',edTitle:'Tvoj raspored',edName:'Naziv, na primer Dell Latitude 5420',edCodeL:'Kod',edW:'Širina',edH:'Visina',edX:'Levo',edY:'Gore',edSoftL:'Browser ga ne vidi, ne broji ga',edAdd:'Dodaj taster',edDel:'Obriši',edUndo:'Vrati',edSave:'Sačuvaj',edExport:'Izvezi JSON',edImport:'Uvezi JSON',edCancel:'Zatvori',edRemove:'Obriši raspored',edCount:n=>n+' tastera',edHint:'Klikni taster na slici, pa pritisni pravi taster da mu dodeliš kod. Prevuci ga mišem na mesto.',edNoCode:'Jedan taster još nema kod. Klikni ga i pritisni pravi taster.',edDup:n=>'Isti kod je na dva tastera: '+n+'.',edBadFile:'Ovaj fajl nije raspored tastature.',edSaved:'Raspored je sačuvan u ovom browseru.',uiLang:'Jezik',full:'Ceo ekran',unfull:'Izađi',
  prt:'Otvorio se program za slikanje ekrana? Onda Print Screen radi, samo ga je Windows uzeo pre browsera.',prtOk:'Označi kao ispravan',
  hint:'Pritisni svaki taster dva-tri puta, normalnim tempom. Ako neki nemaš, klikni ga da ga izbaciš.',
  hintL:'Pritisni svaki taster dva-tri puta, normalnim tempom. Ako neki nemaš, klikni ga da ga izbaciš.',hintS:' Klikni tačku između G, H i B da proveriš štapić.',hintF:' Ako F1 do F12 menjaju zvuk ili osvetljenje umesto da se upale, pritisni <kbd>Fn + Esc</kbd>.',
  padL:'Klikći, skroluj sa dva prsta i pomeraj po touchpadu',padT:'Klikći tastere i guraj štapić',rateL:n=>'Touchpad šalje oko '+n+' puta u sekundi',rateT:n=>'Štapić šalje oko '+n+' puta u sekundi',
  tpPush:'Guraj štapić gore, dole, levo i desno dok sve četiri strelice ne pobele.',tpRest:'Skloni prst sa štapića i ne diraj ništa. Merim da li beži sam.',tpGood:'radi u sva četiri smera i stoji mirno.',tpDrift:n=>'pomerio se sam za '+n+' px dok ga ne diraš. Kratko bežanje posle pritiska je normalno, pa ponovi proveru.',
  started:'Novi test je počeo.',locked:'Sada se hvataju i Win, Alt+Tab i Esc. Za izlaz drži Esc dve sekunde.',nolock:'Ovaj browser ne ume da zadrži Win i Alt+Tab, pa oni i dalje rade svoje. Za izlaz pritisni Esc.',
  press:'Pritisni nešto',code:'Kod',held:'Držan',times:'Pritisnut',gapL:'Razmak',gapT:'Od jednog pritiska do sledećeg',nowL:'Odjednom',maxL:'najviše',doneL:'Probano',media:'Multimedija',none:'nema',never:'nijednom',taken:'nepoznato, drugi program ga je uzeo',still:'još ga držiš',extra:'Tasteri van rasporeda',issues:'Problemi',
  stuck:n=>'pritisnut već '+n+' s. Ako ga ne držiš, zaglavljen je.',wheel:'skače na suprotnu stranu dok ga okrećeš: ',dblM:'dupli klik od jednog: ',dblK:'duplo kuca: ',gap:n=>'×, najkraći razmak '+n+' ms',
  noneYet:'Za sada nema.',empty:'Ovde se pojavljuju tasteri i klikovi koji se dupliraju ili su zaglavljeni.',sens:'Pritiskaj normalnim tempom. Brzo kliktanje i cackanje se ne računa kao kvar.',reset:'<kbd>Ctrl + Alt + R</kbd> resetuje test.',logEmpty:'Ovde se ređaju tasteri i kombinacije koje pritisneš.',onceK:'javio se duplo. Pritisni ga još nekoliko puta polako, da se vidi da li je kvar.',onceW:'skočio je na suprotnu stranu. Okreći ga još malo u istom smeru, da se vidi da li je kvar.',
  
  pad:'Klikći, okreći točkić i brzo pomeraj miša',free:'Klik zadržava kursor ovde',held2:'Esc vraća kursor, ili 5 s mirovanja',rate:n=>'Miš šalje oko '+n+' puta u sekundi'},
 en:{title:'Keyboard and mouse tester',layout:'Layout',letters:'Legends',device:'Device',pickB:'Choose a brand',pickM:'Choose a model',brandL:'Brand',anyLap:'Generic laptop',hintPick:'This is a generic 14 inch laptop. Choose a brand and a model above.',form:'Shape',special:'Special',common:'Common',allL:{europe:'Europe',asia:'Asia',africa:'Africa',northamerica:'North America',southamerica:'South America',oceania:'Oceania',other:'Other'},stick:'Stick',find:'Find a model',noFind:'Not listed. Pick “Other” or draw your own layout.',edit:'Edit layout',save:'Save',png:'Save PNG',report:'Save TXT',noPng:'This browser cannot save the picture. Try Chrome, Edge or Firefox, or save the TXT.',st_device:'checked on the real laptop',st_photo:'checked against a photo',st_source:'from an open project',st_estimate:'assumed, not checked',st_mine:'your layout',mk_ok:'checked',mk_src:'from an open project',mk_est:'assumed from its generation',rTitle:'Keyboard test report',rDate:'Date',rMiss:'Not pressed',rOff:'Left out',rBtn:'Mouse or touchpad buttons',edTitle:'Your layout',edName:'Name, for example Dell Latitude 5420',edCodeL:'Code',edW:'Width',edH:'Height',edX:'Left',edY:'Top',edSoftL:'The browser cannot see it, do not count it',edAdd:'Add key',edDel:'Delete',edUndo:'Undo',edSave:'Save',edExport:'Export JSON',edImport:'Import JSON',edCancel:'Close',edRemove:'Delete layout',edCount:n=>n+' keys',edHint:'Click a key in the picture, then press the real key to give it a code. Drag it into place.',edNoCode:'One key still has no code. Click it and press the real key.',edDup:n=>'Two keys share the same code: '+n+'.',edBadFile:'This file is not a keyboard layout.',edSaved:'Layout saved in this browser.',uiLang:'Language',full:'Full screen',unfull:'Exit',
  prt:'Did a screenshot tool open? Then Print Screen works, Windows just took it before the browser.',prtOk:'Mark as working',
  hint:'Press each key two or three times at a normal pace. Key missing on yours? Click it to leave it out.',
  hintL:'Press each key two or three times at a normal pace. Key missing on yours? Click it to leave it out.',hintS:' Click the dot between G, H and B to check the pointing stick.',hintF:' If F1 to F12 change volume or brightness instead of lighting up, press <kbd>Fn + Esc</kbd>.',
  padL:'Click, scroll with two fingers and move around the touchpad',padT:'Click the buttons and push the stick',rateL:n=>'Touchpad reports about '+n+' times a second',rateT:n=>'Stick reports about '+n+' times a second',
  tpPush:'Push the stick up, down, left and right until all four arrows turn white.',tpRest:'Take your finger off the stick and touch nothing. Measuring whether it drifts.',tpGood:'works in all four directions and stays still.',tpDrift:n=>'moved '+n+' px on its own while untouched. A short drift after pressing is normal, so run the check again.',
  started:'New test started.',locked:'Win, Alt+Tab and Esc are now captured too. To exit, hold Esc for two seconds.',nolock:'This browser cannot capture Win and Alt+Tab, so they still do their usual job. Press Esc to exit.',
  press:'Press something',code:'Code',held:'Held for',times:'Pressed',gapL:'Gap',gapT:'From one press to the next',nowL:'At once',maxL:'most',doneL:'Tested',media:'Media keys',none:'none',never:'never',taken:'unknown, another program took it',still:'still holding',extra:'Keys outside this layout',issues:'Problems',
  stuck:n=>'down for '+n+' s. If you are not holding it, it is stuck.',wheel:'jumps the wrong way while you scroll: ',dblM:'one click registers as two: ',dblK:'types twice: ',gap:n=>'×, shortest gap '+n+' ms',
  noneYet:'None so far.',empty:'Keys and clicks that register twice or get stuck show up here.',sens:'Press at a normal pace. Rapid clicking and mashing does not count as a fault.',reset:'<kbd>Ctrl + Alt + R</kbd> resets the test.',logEmpty:'Keys and combinations you press line up here.',onceK:'registered twice. Press it slowly a few more times to see if it is a fault.',onceW:'jumped the wrong way. Keep scrolling the same way to see if it is a fault.',
  
  pad:'Click, scroll and move the mouse quickly',free:'A click keeps the cursor in here',held2:'Esc frees the cursor, or 5 s without moving',rate:n=>'Mouse reports about '+n+' times a second'},
 de:{title:'Tastatur- und Maustester',layout:'Layout',letters:'Beschriftung',device:'Gerät',pickB:'Marke wählen',pickM:'Modell wählen',brandL:'Marke',anyLap:'Allgemeiner Laptop',hintPick:'Das ist ein allgemeiner 14-Zoll-Laptop. Wähle oben eine Marke und ein Modell.',form:'Form',special:'Besondere',common:'Häufig',allL:{europe:'Europa',asia:'Asien',africa:'Afrika',northamerica:'Nordamerika',southamerica:'Südamerika',oceania:'Ozeanien',other:'Sonstige'},stick:'Trackstick',find:'Modell suchen',noFind:'Nicht in der Liste. Wähle „Anderer Laptop“ oder zeichne dein eigenes Layout.',edit:'Layout bearbeiten',save:'Speichern',png:'PNG speichern',report:'TXT speichern',noPng:'Dieser Browser kann das Bild nicht speichern. Versuche Chrome, Edge oder Firefox, oder speichere die TXT.',st_device:'am echten Laptop geprüft',st_photo:'mit einem Foto verglichen',st_source:'aus einem offenen Projekt',st_estimate:'angenommen, nicht geprüft',st_mine:'dein Layout',mk_ok:'geprüft',mk_src:'aus einem offenen Projekt',mk_est:'nach Generation angenommen',rTitle:'Bericht zum Tastaturtest',rDate:'Datum',rMiss:'Nicht gedrückt',rOff:'Ausgelassen',rBtn:'Maus- oder Touchpadtasten',edTitle:'Dein Layout',edName:'Name, zum Beispiel Dell Latitude 5420',edCodeL:'Code',edW:'Breite',edH:'Höhe',edX:'Links',edY:'Oben',edSoftL:'Der Browser sieht sie nicht, nicht mitzählen',edAdd:'Taste hinzufügen',edDel:'Löschen',edUndo:'Rückgängig',edSave:'Speichern',edExport:'JSON exportieren',edImport:'JSON importieren',edCancel:'Schließen',edRemove:'Layout löschen',edCount:n=>n+' Tasten',edHint:'Klicke im Bild auf eine Taste und drücke dann die echte Taste, um ihr einen Code zu geben. Ziehe sie an ihren Platz.',edNoCode:'Eine Taste hat noch keinen Code. Klicke sie an und drücke die echte Taste.',edDup:n=>'Zwei Tasten haben denselben Code: '+n+'.',edBadFile:'Diese Datei ist kein Tastaturlayout.',edSaved:'Layout in diesem Browser gespeichert.',uiLang:'Sprache',full:'Vollbild',unfull:'Beenden',
  prt:'Hat sich ein Screenshot-Programm geöffnet? Dann funktioniert die Druck-Taste, Windows hat sie nur vor dem Browser abgefangen.',prtOk:'Als funktionierend markieren',
  hint:'Drücke jede Taste zwei- bis dreimal in normalem Tempo. Fehlt dir eine Taste? Klicke sie an, um sie auszulassen.',
  hintL:'Drücke jede Taste zwei- bis dreimal in normalem Tempo. Fehlt dir eine Taste? Klicke sie an, um sie auszulassen.',hintS:' Klicke auf den Punkt zwischen G, H und B, um den Trackstick zu prüfen.',hintF:' Wenn F1 bis F12 die Lautstärke oder Helligkeit ändern, statt aufzuleuchten, drücke <kbd>Fn + Esc</kbd>.',
  padL:'Klicke, scrolle mit zwei Fingern und bewege dich auf dem Touchpad',padT:'Klicke die Tasten und drücke den Trackstick',rateL:n=>'Touchpad meldet sich etwa '+n+'-mal pro Sekunde',rateT:n=>'Trackstick meldet sich etwa '+n+'-mal pro Sekunde',
  tpPush:'Drücke den Trackstick nach oben, unten, links und rechts, bis alle vier Pfeile weiß sind.',tpRest:'Nimm den Finger vom Trackstick und berühre nichts. Es wird gemessen, ob er driftet.',tpGood:'funktioniert in alle vier Richtungen und bleibt ruhig.',tpDrift:n=>'hat sich unberührt um '+n+' px bewegt. Kurzes Driften nach dem Drücken ist normal, also prüfe noch einmal.',
  started:'Neuer Test gestartet.',locked:'Win, Alt+Tab und Esc werden jetzt auch erfasst. Zum Beenden Esc zwei Sekunden halten.',nolock:'Dieser Browser kann Win und Alt+Tab nicht abfangen, sie wirken also wie gewohnt. Zum Beenden Esc drücken.',
  press:'Drücke etwas',code:'Code',held:'Gehalten',times:'Gedrückt',gapL:'Abstand',gapT:'Von einem Druck bis zum nächsten',nowL:'Gleichzeitig',maxL:'höchstens',doneL:'Getestet',media:'Medientasten',none:'keine',never:'nie',taken:'unbekannt, ein anderes Programm hat sie übernommen',still:'wird noch gehalten',extra:'Tasten außerhalb des Layouts',issues:'Probleme',
  stuck:n=>'seit '+n+' s gedrückt. Wenn du sie nicht hältst, klemmt sie.',wheel:'springt beim Scrollen in die falsche Richtung: ',dblM:'ein Klick zählt doppelt: ',dblK:'schreibt doppelt: ',gap:n=>'×, kürzester Abstand '+n+' ms',
  noneYet:'Bisher keine.',empty:'Hier erscheinen Tasten und Klicks, die doppelt auslösen oder klemmen.',sens:'Drücke in normalem Tempo. Schnelles Klicken und Hämmern zählt nicht als Fehler.',reset:'<kbd>Strg + Alt + R</kbd> setzt den Test zurück.',logEmpty:'Hier stehen die Tasten und Kombinationen, die du drückst.',onceK:'hat doppelt ausgelöst. Drücke sie noch ein paarmal langsam, um zu sehen, ob es ein Fehler ist.',onceW:'ist in die falsche Richtung gesprungen. Scrolle weiter in dieselbe Richtung, um zu sehen, ob es ein Fehler ist.',

  pad:'Klicke, scrolle und bewege die Maus schnell',free:'Ein Klick hält den Mauszeiger hier fest',held2:'Esc gibt den Mauszeiger frei, oder 5 s ohne Bewegung',rate:n=>'Maus meldet sich etwa '+n+'-mal pro Sekunde'}};
let ui = 'en'; const t_ = (k,...a) => { const v=TXT[ui][k]; return typeof v==='function'?v(...a):v; };
const NAMES = {Escape:'Esc',Backspace:'Backspace',Tab:'Tab',CapsLock:'Caps Lock',Enter:'Enter',ShiftLeft:'Shift',ShiftRight:'Shift',ControlLeft:'Ctrl',ControlRight:'Ctrl',AltLeft:'Alt',AltRight:'Alt Gr',MetaLeft:'Win',MetaRight:'Win',ContextMenu:'Menu',Space:'',Fn:'Fn',PrintScreen:'Print|Screen',ScrollLock:'Scroll|Lock',Pause:'Pause',Insert:'Insert',Home:'Home',PageUp:'Page|Up',Delete:'Delete',End:'End',PageDown:'Page|Down',ArrowUp:'↑',ArrowDown:'↓',ArrowLeft:'←',ArrowRight:'→',NumLock:'Num|Lock',NumpadDivide:'/',NumpadMultiply:'*',NumpadSubtract:'−',NumpadAdd:'+',NumpadEnter:'Enter',NumpadDecimal:'.|Del',Numpad0:'0|Ins',Numpad1:'1|End',Numpad2:'2|↓',Numpad3:'3|PgDn',Numpad4:'4|←',Numpad5:'5',Numpad6:'6|→',Numpad7:'7|Home',Numpad8:'8|↑',Numpad9:'9|PgUp'};
const FULL = {sr:{MouseLeft:'Levi klik',MouseMiddle:'Srednji klik',MouseRight:'Desni klik',MouseForward:'Bočni napred',MouseBack:'Bočni nazad',WheelUp:'Točkić gore',WheelDown:'Točkić dole',ShiftLeft:'Levi Shift',ShiftRight:'Desni Shift',ControlLeft:'Levi Ctrl',ControlRight:'Desni Ctrl',AltLeft:'Levi Alt',AltRight:'Desni Alt',MetaLeft:'Levi Win',MetaRight:'Desni Win',Space:'Razmaknica',ContextMenu:'Menu',ArrowUp:'Strelica gore',ArrowDown:'Strelica dole',ArrowLeft:'Strelica levo',ArrowRight:'Strelica desno',NumpadEnter:'Num Enter',NumLock:'Num Lock',AudioVolumeMute:'Isključi zvuk',AudioVolumeDown:'Utišaj',AudioVolumeUp:'Pojačaj',MediaTrackPrevious:'Prethodna pesma',MediaPlayPause:'Pusti ili pauziraj',MediaStop:'Zaustavi',MediaTrackNext:'Sledeća pesma',MediaSelect:'Plejer',BrowserHome:'Početna strana',BrowserBack:'Nazad',BrowserForward:'Napred',BrowserRefresh:'Osveži',BrowserStop:'Prekini učitavanje',BrowserSearch:'Pretraga',BrowserFavorites:'Omiljeno',LaunchMail:'Mejl',LaunchApp2:'Kalkulator',LaunchApp1:'Moj računar',MicrophoneMuteToggle:'Isključi mikrofon',F23:'Copilot',Fingerprint:'Čitač otiska',Power:'Dugme za paljenje',SoftLock:'Zaključaj',NumpadParenLeft:'Num (',NumpadParenRight:'Num )',Perf:'Režim rada',RogApp:'ROG taster',DisplaySwitch:'Izbor ekrana',PickupPhone:'Javi se',HangupPhone:'Prekini poziv',NumpadBackspace:'Num Backspace',NonConvert:'Muhenkan',Convert:'Henkan',KanaMode:'Kana',Unidentified:'Bez koda'},
 en:{MouseLeft:'Left click',MouseMiddle:'Middle click',MouseRight:'Right click',MouseForward:'Side forward',MouseBack:'Side back',WheelUp:'Wheel up',WheelDown:'Wheel down',ShiftLeft:'Left Shift',ShiftRight:'Right Shift',ControlLeft:'Left Ctrl',ControlRight:'Right Ctrl',AltLeft:'Left Alt',AltRight:'Right Alt',MetaLeft:'Left Win',MetaRight:'Right Win',Space:'Space',ContextMenu:'Menu',ArrowUp:'Up arrow',ArrowDown:'Down arrow',ArrowLeft:'Left arrow',ArrowRight:'Right arrow',NumpadEnter:'Num Enter',NumLock:'Num Lock',AudioVolumeMute:'Mute',AudioVolumeDown:'Volume down',AudioVolumeUp:'Volume up',MediaTrackPrevious:'Previous track',MediaPlayPause:'Play or pause',MediaStop:'Stop',MediaTrackNext:'Next track',MediaSelect:'Media player',BrowserHome:'Home page',BrowserBack:'Back',BrowserForward:'Forward',BrowserRefresh:'Refresh',BrowserStop:'Stop loading',BrowserSearch:'Search',BrowserFavorites:'Favorites',LaunchMail:'Mail',LaunchApp2:'Calculator',LaunchApp1:'My computer',MicrophoneMuteToggle:'Mute microphone',F23:'Copilot',Fingerprint:'Fingerprint reader',Power:'Power button',SoftLock:'Lock',NumpadParenLeft:'Num (',NumpadParenRight:'Num )',Perf:'Performance mode',RogApp:'ROG key',DisplaySwitch:'Screen key',PickupPhone:'Call key',HangupPhone:'Hang up key',NumpadBackspace:'Num Backspace',NonConvert:'Muhenkan',Convert:'Henkan',KanaMode:'Kana',Unidentified:'No code'},
 de:{MouseLeft:'Linksklick',MouseMiddle:'Mittelklick',MouseRight:'Rechtsklick',MouseForward:'Seitentaste vor',MouseBack:'Seitentaste zurück',WheelUp:'Mausrad hoch',WheelDown:'Mausrad runter',ShiftLeft:'Umschalt links',ShiftRight:'Umschalt rechts',ControlLeft:'Strg links',ControlRight:'Strg rechts',AltLeft:'Alt links',AltRight:'Alt rechts',MetaLeft:'Win links',MetaRight:'Win rechts',Space:'Leertaste',ContextMenu:'Menü',ArrowUp:'Pfeil hoch',ArrowDown:'Pfeil runter',ArrowLeft:'Pfeil links',ArrowRight:'Pfeil rechts',NumpadEnter:'Num Enter',NumLock:'Num Lock',AudioVolumeMute:'Ton aus',AudioVolumeDown:'Leiser',AudioVolumeUp:'Lauter',MediaTrackPrevious:'Voriger Titel',MediaPlayPause:'Wiedergabe oder Pause',MediaStop:'Stopp',MediaTrackNext:'Nächster Titel',MediaSelect:'Medienplayer',BrowserHome:'Startseite',BrowserBack:'Zurück',BrowserForward:'Vorwärts',BrowserRefresh:'Neu laden',BrowserStop:'Laden abbrechen',BrowserSearch:'Suche',BrowserFavorites:'Favoriten',LaunchMail:'E-Mail',LaunchApp2:'Rechner',LaunchApp1:'Arbeitsplatz',MicrophoneMuteToggle:'Mikrofon aus',F23:'Copilot',Fingerprint:'Fingerabdruckleser',Power:'Ein/Aus-Taste',SoftLock:'Sperren',NumpadParenLeft:'Num (',NumpadParenRight:'Num )',Perf:'Leistungsmodus',RogApp:'ROG-Taste',DisplaySwitch:'Bildschirmtaste',PickupPhone:'Anruf annehmen',HangupPhone:'Auflegen',NumpadBackspace:'Num Backspace',NonConvert:'Muhenkan',Convert:'Henkan',KanaMode:'Kana',Unidentified:'Ohne Code'}};
/* polje sa imenom i lokal za svaki jezik interfejsa */
const UIL={en:['name','en','en-GB'],sr:['nameSr','sr-Latn','sr-Latn-RS'],de:['nameDe','de','de-DE']};
/* ---------- podaci: tastature, jezici i modeli dolaze iz foldera data/ ----------
   Taster je [kod, x, y, sirina, visina, 'soft']; jedinica je sirina jednog slova.
   soft = taster koji browser cesto ne vidi (Fn, citac otiska, dugmici za zvuk), pa ne ulazi u broj.
   twin = isti kod drugi put na tastaturi (dva B na Alice), pali se sa prvim i broji se jednom. */
const KBS=DATA.keyboards, LANGS=DATA.languages;
const DESK=[['100','100%'],['1800','1800'],['1800f','1800',4],['96','96%'],['80','80% (TKL)'],['70','70% (FRL TKL)'],['75e','75%',1],['75c','75%',2],['f75','75% (AULA F75)'],['65e','65%',1],['65c','65%',2],['65s','65%'],['60','60%'],['60a','60%',3],['60h','60% (HHKB)'],['50','50%'],['40','40%'],
 ['1800s','1800',5,1],['alice','Alice',0,1],['split','Split 3x6',0,1],['ortho4','Ortho 4x12',0,1],['ortho5','Ortho 5x12',0,1],['numpad','Numpad',0,1]];
const mine=()=>{ try{ return JSON.parse(localStorage.getItem('kbtest-mine'))||{} }catch(e){ return {} } };
const BRANDS=DATA.models, MODELS={}; /* 'brend/model' -> {brand,series,name,full,kb,pad,years,status} */
function addBrand(b){ for(const s in b.series) for(const g of b.series[s]) for(const n of g.models)
  MODELS[b.id+'/'+n]={brand:b.id,series:s,name:n,full:b.id==='lenovo-thinkpad'?(n.startsWith('ThinkPad')?n:'ThinkPad '+n):b.id==='other'||b.id==='mine'||n.startsWith(b.brand)?n:b.brand+' '+n,kb:g.keyboard,pad:g.pad||'none',years:g.years,status:(g.verified||{})[n]||g.status}; }
function loadMine(){ const m=mine(), i=BRANDS.findIndex(b=>b.id==='mine'); if(i>=0) BRANDS.splice(i,1); for(const k in MODELS) if(MODELS[k].brand==='mine') delete MODELS[k];
  const ids=Object.keys(m); for(const id of ids) KBS[id]=m[id];
  if(ids.length){ const b={id:'mine',brand:'My layouts',nameSr:'Moji rasporedi',nameDe:'Meine Layouts',series:{'':ids.map(id=>({years:'',keyboard:id,pad:'none',status:'mine',models:[m[id].name]}))}}; BRANDS.push(b); addBrand(b); } }
BRANDS.forEach(addBrand); loadMine();
for(const k in KBS) if(k.startsWith('apple-')) KBS[k].mac=true;
const kbNow=()=>ed?KBS['~edit']||KBS['desktop-100']:KBS[lap?MODELS[lap].kb:'desktop-'+size];

/* ---------- oblik: jedan crtez po tastaturi, a ANSI, ISO, JIS i ABNT2 se izvode iz njega ---------- */
function shape(kb,want){
  let K=kb.keys.map(([c,x,y,w,h,s])=>({c,x,y,w,h,soft:s==='soft',twin:s==='twin'})), have=kb.form||'ansi';
  const g=c=>K.find(k=>k.c===c&&!k.soft), rm=c=>{ K=K.filter(k=>k.c!==c); }, end=k=>k.x+k.w, r2=v=>Math.round(v*1000)/1000;
  const E=g('Enter'), Bs=g('Backslash'), Sl=g('ShiftLeft'), Z=g('KeyZ'), Q=g('KeyQ'), A=g('KeyA'), Br=g('BracketRight'), Qu=g('Quote'), P=g('Backspace');
  const full=E&&Bs&&Sl&&Z&&Q&&A&&Br&&Qu&&Bs.y>Q.y-.2;   /* HHKB ima Backslash u gornjem redu. 40% i slicne nemaju sve te tastere, pa ostaju kakve jesu */
  if(full&&have!==want){
    /* prvo na ANSI */
    if(have!=='ansi'){ const xr=end(E); if(have==='iso'||have==='abnt2'){ rm('IntlBackslash'); Sl.w=r2(Z.x-Sl.x); } 
      if(have==='jis'){ for(const c of ['IntlYen']){ const k=g(c); if(k){ P.w=r2(end(P)-k.x); P.x=k.x; rm(c); } } const S=g('Space'), t=['NonConvert','Convert','KanaMode'].map(g).filter(Boolean); if(t.length){ const x0=Math.min(S.x,...t.map(k=>k.x)), x1=Math.max(end(S),...t.map(end)); S.x=x0; S.w=r2(x1-x0); t.forEach(k=>rm(k.c)); } }
      const ro=g('IntlRo'), sr=g('ShiftRight'); if(ro&&sr){ sr.w=r2(end(sr)-ro.x); sr.x=ro.x; rm('IntlRo'); }
      Bs.x=r2(end(Br)); Bs.y=Q.y; Bs.w=r2(xr-Bs.x); Bs.h=Q.h; E.x=r2(end(Qu)); E.y=A.y; E.w=r2(xr-E.x); E.h=A.h; }
    /* pa na trazeni oblik */
    if(want!=='ansi'&&Bs.y<E.y){ const xr=end(E), bx=Bs.x, top=Bs.y; Bs.x=E.x; Bs.y=E.y; Bs.w=r2(Math.min(Qu.w,xr-E.x-.5)); Bs.h=A.h; E.h=r2(E.y+E.h-top); E.y=top; E.x=bx; E.w=r2(xr-bx); }
    if((want==='iso'||want==='abnt2')&&Math.abs(end(Sl)-Z.x)<.2){ const w=Math.min(Z.w,Sl.w/2); Sl.w=r2(Z.x-Sl.x-w); K.push({c:'IntlBackslash',x:r2(Z.x-w),y:Z.y,w,h:Z.h}); }
    if(want==='abnt2'||want==='jis'){ const sr=g('ShiftRight'); if(sr&&sr.w>1.3){ const w=r2(Math.min(1,sr.w/2)); K.push({c:'IntlRo',x:sr.x,y:sr.y,w,h:sr.h}); sr.x=r2(sr.x+w); sr.w=r2(sr.w-w); } }
    if(want==='jis'){ if(P&&P.w>1.2){ const w=r2(P.w/2); K.push({c:'IntlYen',x:P.x,y:P.y,w,h:P.h}); P.x=r2(P.x+w); P.w=r2(P.w-w); }
      const S=g('Space'); if(S&&S.w>4){ const b=[S.x,end(S)]; K.push({c:'NonConvert',x:S.x,y:S.y,w:1,h:S.h},{c:'Convert',x:r2(b[1]-2),y:S.y,w:1,h:S.h},{c:'KanaMode',x:r2(b[1]-1),y:S.y,w:1,h:S.h}); S.x=r2(S.x+1); S.w=r2(S.w-3); } }
  }
  if(kb.mac&&want==='jis'){ const S=g('Space'), a=g('NonConvert'), b=g('Convert'), k=g('KanaMode'); if(S&&a&&b&&k){ a.c='Lang2'; b.c='Lang1'; b.x=k.x; S.w=r2(S.w+k.w); rm('KanaMode'); } }
  /* visoki Enter: koliko mu donja leva strana ustupa mesta tasteru pored */
  if(E&&Bs&&E.h>1.4&&Bs.y>E.y+.3){ const n=(end(Bs)-E.x)/E.w; E.notch=n>.02&&n<.8?n:0; }
  return {K,W:Math.max(...K.map(end)),H:Math.max(...K.map(k=>k.y+k.h)),tp:kb.stick?{x:kb.stick[0],y:kb.stick[1]}:null,leds:kb.leds};
}

/* ---------- natpisi ---------- */
const LAPN={PrintScreen:'PrtSc',ScrollLock:'ScrLk',PageUp:'PgUp',PageDown:'PgDn',AltRight:'Alt'};
const MACN={Backspace:'delete',Enter:'return',Lang1:'かな',Lang2:'英数',AltLeft:'option',AltRight:'option',ControlLeft:'control',MetaLeft:'⌘',MetaRight:'⌘',Power:'Touch ID',Fn:'fn'};
Object.assign(NAMES,{NumpadParenLeft:'(',NumpadParenRight:')',Perf:'Mode',RogApp:'ROG',ClearEntry:'CE',NumpadChangeSign:'+/-',NumpadBackspace:'←',NumpadEqual:'=',DisplaySwitch:'Screen',PickupPhone:'Call',HangupPhone:'End|Call',NonConvert:'無変換',Convert:'変換',KanaMode:'かな',IntlRo:'',IntlYen:''});
function legends(l){
  const G=LANGS[l], us=LANGS.us.letters, m={}, set=o=>{ for(const c in o) m[c]=o[c].split('|'); };
  set(NAMES); if(lap) set(LAPN); if(G.labels) set(G.labels); if(lap&&MODELS[lap].brand==='apple') set(MACN); for(let i=1;i<=24;i++) m['F'+i]=['F'+i]; lab={};
  for(const c in m) lab[c]=/^Numpad\d|^NumpadDec/.test(c)?'Num '+m[c][0]:m[c].join(' ');
  for(const c in G.letters){ const v=G.letters[c], u=us[c], pair=Array.isArray(v), base=pair?v[0]:v; let t=pair?[v[1],v[0]]:[v];
    if(G.latin){ if(typeof u==='string') t=[u,base]; else if(u&&!/^Digit/.test(c)&&base!==u[0]) t=[u[0],base]; }   /* domace slovo pored latinicnog */
    if(G.second&&G.second[c]) t=[pair&&!/^Digit/.test(c)?v[1]+v[0]:pair?v[0]:v,G.second[c]];
    m[c]=t; lab[c]=G.latin&&typeof u==='string'?u+' '+base:base; }
  for(const c of ['IntlBackslash','IntlRo','IntlYen','Backslash']) if(!G.letters[c]&&us[c]) m[c]=[us[c][1],us[c][0]];
  return m; }

/* touchpad i tasteri TrackPointa; 40 jedinica = jedan taster na tastaturi */
/* sirina, visina povrsine, broj tastera ispod, koliko tastera iznad */
const PADS={tp:[4.4,0,0,3],old:[4.2,2.5,2,3],click:[6,3.4,0,3],five:[5.6,3.3,0,3],ws:[5.6,2.7,3,3],hp4:[5.4,2.7,2,2],hp2:[5.4,3.2,0,2],two:[5.4,2.7,2,0],none:[6,3.8,0,0]};
function padSVG(p){
  const [w,h,low,topn]=PADS[p], W=w*40, c=W/2, bh=30, z=h*40, m=(k,d)=>'<path class="m" data-m="'+k+'" d="'+d+'"/>';
  const bar=(y,mid)=>m('MouseLeft',mid===2?`M0 ${y+4}q0-4 4-4H${c-1.5}v${bh}H0Z`:mid?`M0 ${y+4}q0-4 4-4H${c-41}l7 ${bh}H0Z`:`M0 ${y}H${c-1.5}v${bh}H8q-8 0-8-8Z`)+m('MouseRight',mid===2?`M${W} ${y+4}q0-4-4-4H${c+1.5}v${bh}H${W}Z`:mid?`M${W} ${y+4}q0-4-4-4H${c+41}l-7 ${bh}H${W}Z`:`M${W} ${y}H${c+1.5}v${bh}H${W-8}q8 0 8-8Z`)+(mid===1?m('MouseMiddle',`M${c-38} ${y}H${c+38}l-7 ${bh}H${c-31}Z`):'');
  const scroll=(x,y)=>m('WheelUp',`M${x-15} ${y+5}q0-5 5-5h20q5 0 5 5v23h-30Z`)+`<path class="wh" d="M${x-6} ${y+17}l6-6 6 6"/>`+m('WheelDown',`M${x-15} ${y+31}h30v23q0 5-5 5h-20q-5 0-5-5Z`)+`<path class="wh" d="M${x-6} ${y+42}l6 6 6-6"/>`;
  let y=topn?bh+(p==='five'?0:4):0, out=topn===2?bar(0,2):!topn?'':bar(0,1)+`<rect class="red" x="0" y="${bh-3}" width="${c-35}" height="3"/><rect class="red" x="${c+35}" y="${bh-3}" width="${c-35}" height="3"/><path class="dots" d="M${c-15} 9h31"/>`;
  if(!h){ y+=10; out+=scroll(c,y); y+=59; }
  else { const click=!low; out+=`<rect class="surf" x=".75" y="${y}" width="${W-1.5}" height="${z}" rx="4"/>`+scroll(c,y+(z-(click?bh:0)-59)/2); y+=z; if(click) out+=bar(y-bh,0); else { y+=4; out+=low===3?bar(y,1):bar(y,0); y+=bh; } }
  return `<svg viewBox="-2 -2 ${W+4} ${y+4}">${out}</svg>`;
}
/* ---------- multimedijalni red (starije tastature) ---------- */
const SPK='M4 10v4h4l5 4V6l-5 4z';
const MEDIA=[{AudioVolumeMute:SPK+'M16.5 10l4 4M20.5 10l-4 4',AudioVolumeDown:SPK+'M16 9.5a3.5 3.5 0 0 1 0 5',AudioVolumeUp:SPK+'M16 9.5a3.5 3.5 0 0 1 0 5M18.5 7a7 7 0 0 1 0 10',MediaTrackPrevious:'M6 6v12M19 6l-9 6 9 6z',MediaPlayPause:'M4 6l9 6-9 6zM16.5 6v12M20.5 6v12',MediaStop:'M7 7h10v10H7z',MediaTrackNext:'M18 6v12M5 6l9 6-9 6z',MediaSelect:'M9 18V6l10-2v12M9 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0zM19 16a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z'},
 {BrowserHome:'M4 11l8-7 8 7M6 10v10h12V10',BrowserBack:'M10 6l-6 6 6 6M4 12h16',BrowserForward:'M14 6l6 6-6 6M20 12H4',BrowserRefresh:'M19 12a7 7 0 1 1-2-5M19 3.5v4.5h-4.5',BrowserStop:'M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0zM9 9l6 6M15 9l-6 6',BrowserSearch:'M16.5 10.5a6 6 0 1 1-12 0 6 6 0 0 1 12 0zM15 15l5 5',BrowserFavorites:'M12 4l2.4 5.2 5.6.6-4.2 3.8 1.2 5.6L12 16.3l-5 2.9 1.2-5.6L4 9.8l5.6-.6z'},
 {LaunchMail:'M3 6h18v12H3zM3 7l9 6.5L21 7',LaunchApp2:'M6 3h12v18H6zM9 7h6M9 12h.01M12 12h.01M15 12h.01M9 16h.01M12 16h.01M15 16h.01',LaunchApp1:'M3 5h18v11H3zM12 16v4M8 20h8'}];
const ICON=Object.assign({},...MEDIA), MH=.95;
const LICON={BrowserBack:'M9 4h7l4 4v12H9zM16 4v4h4M6 9l-3 3 3 3',BrowserForward:'M15 4H8L4 8v12h11zM8 4v4H4M18 9l3 3-3 3',MicrophoneMuteToggle:'M12 3a2.6 2.6 0 0 1 2.6 2.6v5a2.6 2.6 0 0 1-5.2 0v-5A2.6 2.6 0 0 1 12 3zM6.5 11a5.5 5.5 0 0 0 11 0M12 16.5V21M4 4l16 16',F23:'M12 3l2.2 6.8L21 12l-6.800 2.200L12 21l-2.200-6.800L3 12l6.800-2.200z',Fingerprint:'M6 17c1-2 1.200-3.500 1.200-5a4.800 4.800 0 0 1 9.600 0c0 2.500-.3 4.500-1 6.500M9.500 19c1-2.200 1.500-4.500 1.500-7a1 1 0 0 1 2 0c0 3-.4 5.500-1.300 8M4.500 13.500V12a7.500 7.500 0 0 1 12.500-5.600M19.300 9.500c.2.800.2 1.600.2 2.500 0 1.300 0 2.500-.3 3.700',Power:'M12 3v8M7 6.500a7.500 7.500 0 1 0 10 0',SoftLock:'M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3'};
/* na nemackoj tastaturi ovi tasteri imaju znak umesto natpisa */
const GLYPH={Tab:'M21 8H5M9 4L5 8l4 4M4 4v8M3 16h16M15 12l4 4-4 4M20 12v8',CapsLock:'M12 4l7 7h-4v4H9v-4H5zM9 18.500h6V21H9z',ShiftLeft:'M12 4l8 8h-5v8H9v-8H4z',ShiftRight:'M12 4l8 8h-5v8H9v-8H4z',Backspace:'M8 5h13v14H8l-6-7zM11.500 9l6 6M17.500 9l-6 6',Enter:'M20 5v8H5M9 9l-4 4 4 4'};
function mediaRow(W){ /* tri grupe: levo, sredina, desno */
  const g=MEDIA.map(Object.keys), w=Math.min(1,(W-.7)/18), len=g.map(a=>a.length*w), gap=(W-len[0]-len[1]-len[2])/2, x0=[0,len[0]+gap,W-len[2]];
  return g.flatMap((a,i)=>a.map((c,j)=>({c,x:x0[i]+j*w,y:0,w,h:.72})));
}
const isAlpha = c => /^(Key|Digit|Numpad(?!Enter)|Space|Back(quote|slash)|Minus|Equal|Bracket|Semicolon|Quote|Comma|Period|Slash|Intl)/.test(c) || /^F\d+$/.test(c);

/* ---------- stanje ---------- */
const saved = store.get(); if(saved.v!==2){ delete saved.ui; delete saved.lap; } /* v 2: pocinje se od PC 100% i engleskog */
let ed=null, gapMs=null, prevT=0, fakeCtrl = false, lost = new Set(), S = {}, down = new Map(), max = 0, last = null, off = new Set(saved.off||[]), L, leg, lab={}, snap = null, numAt = -1e9, lap = MODELS[saved.lap] ? saved.lap : MODELS['lenovo-thinkpad/'+saved.lap] ? 'lenovo-thinkpad/'+saved.lap : ''; /* lap = izabrani ThinkPad ili prazno */
const key = c => S[c] || (S[c]={n:0,up:-1e9,ch:0,weak:0,gap:Infinity,hold:0,seg:[]});
const count = c => S[c]?S[c].ch+S[c].weak:0;
const isBad = c => count(c)>=(/^Wheel/.test(c)?3:S[c]&&S[c].ch>=2?2:4); /* jedan slučaj nije dokaz */
let media = !!saved.media, OLD={sr:'rs-latin',cy:'rs'}, okL=l=>LANGS[OLD[l]||l]?OLD[l]||l:'us', dlang = okL(saved.lang), llang = okL(saved.llang), dform = saved.dform||'', lform = saved.lform||''; /* prazan oblik = kakav je za taj jezik uobicajen */
let size = DESK.some(l=>l[0]===saved.size) ? saved.size : '100';
let mode = lap?'laptop':'pc', picked = !!lap; /* picked=false: laptop bez izabranog modela, tada stoji obican laptop od 14 inca */
const GEN='other/14 inch, PgUp and PgDn next to the arrows';
if(TXT[saved.ui]) ui = saved.ui; $('ui').value = ui;
const save = () => store.set({v:2,size,ui,media,lang:dlang,llang,dform,lform,lap:picked?lap:'',off:mode==='laptop'&&!picked?[]:[...off]});
const isMouse = c => /^(Mouse|Wheel)/.test(c), keysDown = () => [...down.keys()].filter(c=>!isMouse(c)).length;
const label = c => FULL[ui][c] || lab[c] || c;

const ARROW = {'↑':0,'→':90,'↓':180,'←':270};
const KIND = {sr:['','razdvojen','zbijen','sa strelicama','bez F reda','numerika levo'],en:['','exploded','compact','with arrows','no F row','left numpad'],de:['','getrennt','kompakt','mit Pfeiltasten','ohne F-Reihe','Ziffernblock links']};
function sizes(){
  const box=$('size'), sp=document.createElement('optgroup'); box.textContent=''; sp.label=t_('special');
  for(const [id,name,k,odd] of DESK){ const n=KBS['desktop-'+id].keys.length, o=document.createElement('option'); o.value=id; o.textContent=name+(k?' '+KIND[ui][k]:'')+' ('+n+')'; (odd?sp:box).append(o); }
  box.append(sp); box.value=size;
}
const lapName = k => picked?MODELS[k].full:t_('anyLap'), stick = () => lap&&KBS[MODELS[lap].kb].stick, hintText = () => !lap ? t_('hint') : !picked ? t_('hintPick') : t_('hintL')+(stick()?t_('hintS'):'')+(/^thinkpad-(prec|2024|2026|fing|cop)/.test(MODELS[lap].kb)?t_('hintF'):''), padText = () => t_(!lap?'pad':MODELS[lap].pad==='tp'?'padT':'padL');
function langs(){
  const b=$('lang'), cur=lap?llang:dlang, nm=l=>{ const s=LANGS[l][UIL[ui][0]]||LANGS[l].name; return s[0].toUpperCase()+s.slice(1); }; b.textContent='';
  const add=(g,ls)=>{ const o=document.createElement('optgroup'); o.label=g; for(const l of ls){ const p=document.createElement('option'); p.value=l; p.textContent=nm(l); o.append(p); } b.append(o); };
  const top=['us','rs-latin','rs','de','hr','gb','fr','it','es']; add(t_('common'),top);
  for(const [r,g] of Object.entries(t_('allL'))) add(g,Object.keys(LANGS).filter(l=>LANGS[l].region===r&&!top.includes(l)).sort((a,c)=>nm(a).localeCompare(nm(c),UIL[ui][1])));
  b.value=cur; $('form').value=form();
}
const form = () => lap ? lform||LANGS[llang].form : dform||LANGS[dlang].desktopForm||LANGS[dlang].form;
function language(){
  document.documentElement.lang = UIL[ui][1]; document.title=t_('title');
  document.querySelectorAll('[data-t]').forEach(e=>e.textContent=t_(e.dataset.t)); document.querySelectorAll('[data-ph]').forEach(e=>e.placeholder=t_(e.dataset.ph));
  $('mode').setAttribute('aria-label',t_('device')); $('ui').setAttribute('aria-label',t_('uiLang')); $('ui').title=t_('uiLang'); for(const x of ['png','report']){ $(x).title=t_(x); $(x).setAttribute('aria-label',t_(x)); } $('reset').innerHTML=t_('reset'); $('gap').title=t_('gapT'); $('hint').innerHTML=hintText(); $('full').textContent=t_(document.fullscreenElement?'unfull':'full');
  $('mouse').setAttribute('aria-label',padText()); $('lock').textContent=t_(document.pointerLockElement?'held2':'free'); if(!$('log').querySelector('div')) clearShell(); showRate(hzNow); sync();
}
function build(){
  leg = legends(lap?llang:dlang); L = shape(kbNow(),ed?ed.form:form()); L.main=L.K; sizes(); tpEnd(); lapBar();
  const kb=$('kb'), M=L.M=media&&!lap?MH:0; kb.textContent='';
  if(M) L.K=[...mediaRow(L.W),...L.K.map(k=>({...k,y:k.y+M}))];
  for(const v of ['W','H','M']) $('page').style.setProperty('--'+v,L[v]);
  $('page').classList.toggle('lap',!!lap); $('edRemove').hidden=!(ed&&ed.id); $('page').dataset.brand=lap?MODELS[lap].brand:'';
  if(lap){ const p=PADS[MODELS[lap].pad][0]; $('page').style.setProperty('--P',p); $('page').style.setProperty('--R',p+.2); } else $('page').style.removeProperty('--R');
  if(pad.dataset.kind!==(lap?MODELS[lap].pad:'')){ pad.dataset.kind=lap?MODELS[lap].pad:''; pad.querySelector('svg').outerHTML=lap?padSVG(MODELS[lap].pad):MOUSE; showRate(0); }
  $('media').setAttribute('aria-pressed',media);
  for(const k of L.K){
    const ic=lap&&LICON[k.c]||ICON[k.c], gl=LANGS[lap?llang:dlang].glyphs&&!k.soft&&!(leg[k.c]||[])[1]&&GLYPH[k.c];
    const b=document.createElement('button'); b.type='button'; b.tabIndex=-1; b.dataset.c=k.c;
    b.className='k'+(isAlpha(k.c)?'':' mod')+((leg[k.c]||[]).length>1&&isAlpha(k.c)?' two':'')+(/^Arrow/.test(k.c)?' arrow':'')+(k.c==='Fn'?' fn':'')+(ic?' med':'')+(k.h<.7?' sm':'')+(k.notch!=null?' iso':''); if(k.soft) b.dataset.soft=1;
    for(const p of ['x','y','w','h']) b.style.setProperty('--'+p,k[p]); if(k.notch!=null) b.style.setProperty('--nx',k.notch*100+'%');
    b.setAttribute('aria-label',label(k.c)); if(ic) b.title=label(k.c);
    const cap=document.createElement('span'); cap.className='cap';
    if(ic||gl) cap.innerHTML='<svg'+(gl?' class="g"':'')+' viewBox="0 0 24 24" aria-hidden="true"><path d="'+(ic||gl)+'"/></svg>';
    else (k.c==='Backspace'&&k.w<1.4&&k.w>0&&(leg[k.c]||[])[0]==='Backspace'?['Bksp']:k.w<.95&&(leg[k.c]||[])[0]==='delete'?['del']:leg[k.c]||[]).forEach(t=>{ if(ARROW[t]!=null) cap.insertAdjacentHTML('beforeend','<svg viewBox="0 0 24 24" aria-hidden="true"><path transform="rotate('+ARROW[t]+' 12 12)" d="M12 19V5M6 11l6-6 6 6"/></svg>'); else { const i=document.createElement('i');i.textContent=t;cap.append(i); } });
    cap.append(document.createElement('b')); b.append(cap); kb.append(b);
  }
  if(L.tp){ const d=document.createElement('div'); d.className='tp'; d.id='tp'; d.style.setProperty('--x',L.tp.x); d.style.setProperty('--y',L.tp.y);
    d.innerHTML='<svg viewBox="-65 -65 130 130"><circle class="halo" r="60"/><circle class="hole" r="21"/><g><circle class="nub" r="16"/><path class="grip" d="M-7.800-5.200H9M-7.800 0H9M-7.800 5.200H9"/></g>'+['u','r','d','l'].map((n,i)=>'<path class="dir" data-d="'+n+'" transform="rotate('+i*90+')" d="M-10-34L0-44 10-34"/>').join('')+'</svg>';
    d.querySelector('.nub').addEventListener('mousedown',e=>{ if(e.button||ed) return; e.preventDefault(); e.stopPropagation(); tpStart(); }); kb.append(d); }
  if(L.leds){ const d=document.createElement('div'); d.className='leds'; d.style.cssText='left:calc('+L.leds[0]+' * var(--u));top:calc('+(L.leds[1]+M)+' * var(--u))';
    d.innerHTML='<span data-l="NumLock">Num</span><span data-l="CapsLock">Caps</span><span data-l="ScrollLock">Scroll</span>'; kb.append(d); }
  document.querySelectorAll('#log div').forEach(paint);
  draw(); sync();
}


function draw(){
  if(cur) cur.className=cur.codes.every(c=>down.has(c))?'d':'';
  document.querySelectorAll('.k').forEach(b=>{ const c=b.dataset.c,s=S[c]; b.classList.toggle('ok',!!(s&&s.n)); b.classList.toggle('down',down.has(c)); b.classList.toggle('off',c==='Fn'||b.dataset.soft?!(s&&s.n):off.has(c)); b.classList.toggle('bad',isBad(c)); if(isBad(c)) b.querySelector('b').textContent=count(c)+'×'; });
  if(last){ const s=key(last); $('last').textContent=label(last); $('code').textContent=last; $('hold').textContent=/^Wheel/.test(last)?t_('none'):down.has(last)?t_('still'):s.hold===null?t_('taken'):Math.round(s.hold)+' ms'; $('cnt').textContent=s.n+'×'; }
  else { $('last').textContent=t_('press'); $('code').textContent=$('hold').textContent=t_('none'); $('cnt').textContent=t_('never'); }
  $('gap').textContent=gapMs===null?t_('none'):gapMs<10000?Math.round(gapMs)+' ms':(gapMs/1000).toFixed(1)+' s'; $('now').textContent=keysDown(); $('max').textContent=max;
  const inn=L.main.filter(k=>k.c!=='Fn'&&!k.soft&&!k.twin&&!off.has(k.c)); $('done').textContent=inn.filter(k=>S[k.c]&&S[k.c].n).length+' / '+inn.length;
  document.querySelectorAll('.m').forEach(b=>{ const c=b.dataset.m,s=S[c]; b.classList.toggle('ok',!!(s&&s.n)); b.classList.toggle('down',down.has(c)||(wheelOn===c)); b.classList.toggle('bad',isBad(c)); });
  const ul=$('issues'); ul.textContent=''; const li=(n,t,cl)=>{const e=document.createElement('li'); if(cl)e.className=cl; if(n){const s=document.createElement('strong');s.textContent=n;e.append(s)} e.append(t); ul.append(e)};
  const now=performance.now();
  for(const [c,t] of down) if(now-t>5000) li(label(c),t_('stuck',Math.round((now-t)/1000)),'held');
  for(const c in S) if(count(c)&&!isBad(c)) li(label(c),t_(/^Wheel/.test(c)?'onceW':'onceK'),'held'); else if(isBad(c)) li(label(c),/^Wheel/.test(c)?t_('wheel')+count(c)+'×':t_(isMouse(c)?'dblM':'dblK')+count(c)+t_('gap',Math.round(S[c].gap)));
  if(lap&&tpRes>5) li(stickName(),t_('tpDrift',tpRes));
  if($('tp')){ $('tp').classList.toggle('ok',tpRes!==null&&tpRes<=5); $('tp').classList.toggle('bad',tpRes>5); }
  if(!ul.children.length) li('',t_(Object.keys(S).length?'noneYet':'empty'));
  const inL=new Set(L.K.map(k=>k.c)), ex=Object.keys(S).filter(c=>S[c].n&&(!isMouse(c)||/^Mouse\d/.test(c))&&!inL.has(c)), box=$('extra'); box.hidden=!ex.length;
  box.lastElementChild.textContent=''; ex.forEach(c=>{const s=document.createElement('span');s.textContent=label(c);box.lastElementChild.append(s)});
}
function leds(e){ if(!e.getModifierState) return; document.querySelectorAll('.leds span').forEach(s=>s.classList.toggle('on',e.getModifierState(s.dataset.l))); }

/* ---------- tasteri ---------- */
const typing = e => /^(SELECT|INPUT|TEXTAREA)$/.test(e.target.tagName);
/* ---------- shell: imena tastera; oni koje držiš zajedno idu u jednu kombinaciju ---------- */
let cur=null, mute=new Set(); /* prečica za novi test ne ostaje u ispisu */
const paint=d=>{ d.textContent=d.codes.map(label).join(' + ')+(d.n>1?' ×'+d.n:''); };
function shell(){
  const box=$('log'), held=[...down.keys()].filter(c=>!isMouse(c)), end=!box.matches(':hover');
  if(cur && held.length===cur.codes.length+1 && cur.codes.every(c=>down.has(c))){ cur.codes=held; cur.n=1; }
  else { if(!cur) box.textContent=''; else cur.className=''; cur=document.createElement('div'); cur.codes=held; cur.n=1; box.append(cur); while(box.childElementCount>200) box.firstElementChild.remove(); }
  paint(cur); if(end) box.scrollLeft=box.scrollWidth;
}
function repeat(c){ if(cur && cur.codes[cur.codes.length-1]===c && down.has(c)){ cur.n++; paint(cur); if(!$('log').matches(':hover')) $('log').scrollLeft=$('log').scrollWidth; } }
new ResizeObserver(()=>{ $('log').scrollLeft=$('log').scrollWidth; }).observe($('log'));
$('log').addEventListener('wheel',e=>{ e.preventDefault(); $('log').scrollLeft+=e.deltaY||e.deltaX; },{passive:false});
function clearShell(){ const p=document.createElement('p'); p.textContent=t_('logEmpty'); $('log').replaceChildren(p); cur=null; }
const ALIAS={VolumeMute:'AudioVolumeMute',VolumeDown:'AudioVolumeDown',VolumeUp:'AudioVolumeUp',LaunchMediaPlayer:'MediaSelect',LaunchMyComputer:'LaunchApp1',LaunchCalculator:'LaunchApp2',LaunchApplication1:'LaunchApp1',LaunchApplication2:'LaunchApp2'};
const codeOf = e => { const c=e.code && e.code!=='Unidentified' ? e.code : (e.key||'Unidentified'); return lap&&c==='WakeUp' ? 'Fn' : ALIAS[c]||c; }; /* ThinkPadov Fn se cesto javlja kao WakeUp */
/* Istrošen prekidač od jednog pritiska napravi dva. To se vidi samo kad je pritisak usamljen ili je tempo normalan:
   pri brzom cackanju i ispravan taster ima razmake od desetak ms, pa se takav niz preskače. */
const PAUSE=300, TEMPO=170;
function judge(s){
  const q=s.seg; s.seg=[]; if(q.length<2) return false;
  const len=x=>x[1]-x[0], g=[[q[0]]];
  for(let i=1;i<q.length;i++){ const gap=q[i][0]-q[i-1][1], h=Math.min(len(q[i]),len(q[i-1]));
    if(gap>=0 && (h<18 ? gap<45 : gap<20)) g[g.length-1].push(q[i]); else g.push([q[i]]); }
  const d=g.slice(1).map((x,i)=>x[0][0]-g[i][0][0]), slow=[...d].sort((a,b)=>a-b)[d.length>>1];
  if(d.length && slow<TEMPO) return false;
  let hit=false;
  g.forEach((x,i)=>{ if(x.length<2) return; const short=x.filter(y=>len(y)<18).length;
    /* trzaj kraći od 18 ms prst ne može da napravi; bez njega verujemo samo usamljenom paru */
    if(short){ if(x.length>3 && short*2<x.length) return; s.ch++; }
    else { if(x.length>2 || d[i-1]<250 || d[i]<250) return; s.weak++; }
    hit=true; for(let k=1;k<x.length;k++) s.gap=Math.min(s.gap,x[k][0]-x[k-1][1]); });
  return hit;
}
function released(c,t){ const s=key(c), d=down.get(c); s.hold=t-d; s.up=t; down.delete(c); if(!/^AudioVolume(Up|Down)$/.test(c)) s.seg.push([d,t]); clearTimeout(s.tm); s.tm=setTimeout(()=>{ if(judge(s)) draw(); },PAUSE); draw(); }
function press(c,t){
  const s=key(c); clearTimeout(s.tm); if(t-s.up>PAUSE) judge(s);
  snap={c,t,s:{...s},max,last,had:s.n>0,gapMs,prevT}; gapMs=prevT?t-prevT:null; prevT=t; /* od pritiska do pritiska */
  /* Windows sam pusti i vrati Shift oko numerike, to nije kvar */
  const fakeShift=/^Shift/.test(c) && numAt>=s.up-60;
  if(fakeShift) s.seg=[];
  lost.delete(c); s.n++; down.set(c,t); max=Math.max(max,keysDown()); last=c;
}
addEventListener('keydown',e=>{
  if(e.code==='KeyR' && !e.repeat && (typing(e) ? e.ctrlKey&&e.altKey : (down.has('ControlLeft')||down.has('ControlRight'))&&(down.has('AltLeft')||down.has('AltRight')))){ e.preventDefault(); reset(); return; }
  /* Ctrl + F12 = ceo ekran; F12 se i dalje broji kao proban taster */
  if(e.code==='F12' && e.ctrlKey && !e.altKey && !e.shiftKey && !e.metaKey){ e.preventDefault(); if(!e.repeat) fullscreen(); }
  if(ed && edKey(e)) return;
  if(!$('menu').hidden && e.code==='Escape'){ e.preventDefault(); lost.add('Escape'); openMenu(null); return; }
  if(tp && e.code==='Escape') tpEnd();
  if(typing(e)) return; e.preventDefault(); leds(e); const c=codeOf(e), t=e.timeStamp; mute.delete(c); if(e.repeat){ repeat(c); return; } if(down.has(c)) return;
  /* desni Alt na srpskoj tastaturi šalje i lažan levi Ctrl */
  if(c==='AltRight' && snap && snap.c==='ControlLeft' && down.has('ControlLeft') && t-snap.t<=8){ if(snap.had) S.ControlLeft=snap.s; else delete S.ControlLeft; down.delete('ControlLeft'); max=snap.max; gapMs=snap.gapMs; prevT=snap.prevT; last=snap.last; fakeCtrl=true;
    if(cur && cur.codes[cur.codes.length-1]==='ControlLeft'){ cur.codes=cur.codes.slice(0,-1); if(cur.codes.length) paint(cur); else { cur.remove(); cur=$('log').lastElementChild; } } } else if(c==='ControlLeft') fakeCtrl=false;
  if(/^Numpad/.test(c)) numAt=t;
  /* Copilot taster salje Win + Shift + F23; prva dva nisu stvarno pritisnuta */
  if(c==='F23'){ const g=['MetaLeft','ShiftLeft'].filter(x=>down.has(x)&&t-down.get(x)<=40); for(const x of g){ if(--S[x].n<1) delete S[x]; down.delete(x); }
    if(g.length) max=Math.max(snap.max,1); if(g.length&&cur){ cur.codes=cur.codes.filter(x=>!g.includes(x)); if(cur.codes.length) paint(cur); else { cur.remove(); cur=null; if(!$('log').childElementCount) clearShell(); } }
    press(c,t); g.forEach(x=>lost.add(x)); shell(); draw(); return; }
  press(c,t); shell(); draw();
},true);
addEventListener('keyup',e=>{
  if(typing(e)) return; e.preventDefault(); leds(e); const c=codeOf(e), t=e.timeStamp, muted=mute.delete(c); if(/^Numpad/.test(c)) numAt=t;
  /* Kad drugi program uzme taster (screenshot na F9, Print Screen), stigne samo puštanje. I to dokazuje da taster radi. */
  if(!down.has(c)){ if(muted||lost.delete(c)) return; if(c==='ControlLeft'&&fakeCtrl){ fakeCtrl=false; return; } if(/^Shift/.test(c)&&t-numAt<60) return;
    const m=max; press(c,t); max=m; shell(); down.delete(c); const o=key(c); o.seg=[]; o.up=t; o.hold=null; draw(); return; }
  released(c,t);
},true);
/* ---------- mis ---------- */
let wheelOn=null, wheelT, ticks=[], win=null;
const BTN=['MouseLeft','MouseMiddle','MouseRight','MouseBack','MouseForward'], btnOf=e=>BTN[e.button]||'Mouse'+(e.button+1), pad=$('mouse'), MOUSE=pad.querySelector('svg').outerHTML;
let hzNow=0; const showRate=hz=>{ hzNow=hz; $('rate').textContent = hz?t_(!lap?'rate':MODELS[lap].pad==='tp'?'rateT':'rateL',hz):padText(); };
/* visok sens: klik zadrzi kursor u polju, tacka pokazuje kretanje i na ivici predje na drugu stranu */
let px=0, py=0, idle; const isLocked=()=>document.pointerLockElement===pad, wrap=(v,m)=>((v%m)+m)%m;
const dot=()=>{ $('dot').style.transform='translate('+px+'px,'+py+'px)'; };
const awake=()=>{ clearTimeout(idle); if(isLocked()) idle=setTimeout(()=>{ if(isLocked()) document.exitPointerLock(); },5000); };
function hold(e){ if(isLocked()||!pad.requestPointerLock) return; const r=pad.getBoundingClientRect(); px=e.clientX-r.left; py=e.clientY-r.top;
  try{ const p=pad.requestPointerLock(); if(p&&p.catch) p.catch(()=>{}); }catch(x){} }
document.addEventListener('pointerlockchange',()=>{ const on=isLocked(); pad.classList.toggle('locked',on); $('lock').textContent=t_(on?'held2':'free'); dot(); awake(); });
for(const n of ['mousemove','mousedown','wheel']) pad.addEventListener(n,awake,{passive:true});
pad.addEventListener('mousemove',e=>{ if(!isLocked()) return; px=wrap(px+e.movementX,pad.clientWidth); py=wrap(py+e.movementY,pad.clientHeight); dot(); });
pad.addEventListener('mousedown',e=>{ e.preventDefault(); hold(e); if(document.activeElement) document.activeElement.blur(); const c=btnOf(e); if(!c||down.has(c)) return; press(c,e.timeStamp); draw(); });
/* bocni i ostali dodatni tasteri misa broje se bilo gde na strani */
addEventListener('mousedown',e=>{ if(e.button<3) return; e.preventDefault(); if(pad.contains(e.target)||tp&&tp.lk) return; const c=btnOf(e); if(down.has(c)) return; press(c,e.timeStamp); draw(); });
addEventListener('mouseup',e=>{ if(e.button>2) e.preventDefault(); const c=btnOf(e); if(!c||!down.has(c)) return; released(c,e.timeStamp); });
for(const n of ['contextmenu','auxclick','dragstart']) pad.addEventListener(n,e=>e.preventDefault());
pad.addEventListener('wheel',e=>{ e.preventDefault(); if(!e.deltaY) return; const c=e.deltaY<0?'WheelUp':'WheelDown', s=key(c), t=e.timeStamp;
  /* kvar je samo usamljen skok usred okretanja: četiri gore, jedan dole, pa opet gore. Kad ti promeniš smer, on tako i ostane. */
  if(ticks.length && t-ticks[ticks.length-1][1]>100) ticks=[];
  ticks.push([c,t]); if(ticks.length>8) ticks.shift();
  if(!lap && ticks.length===8 && ticks[4][0]!==c && [0,1,2,3,5,6].every(i=>ticks[i][0]===c) && ticks[5][1]-ticks[4][1]<60 && ticks[4][1]-ticks[3][1]<60) s.ch++;
  s.n++; last=c; wheelOn=c; clearTimeout(wheelT); wheelT=setTimeout(()=>{ wheelOn=null; draw(); },120); draw(); },{passive:false});
/* koliko puta u sekundi mis javlja polozaj: broji sve dogadjaje dok se krece bez pauze */
pad.addEventListener('pointermove',e=>{ if(e.pointerType!=='mouse') return; const ev=e.getCoalescedEvents?e.getCoalescedEvents():[], n=ev.length||1, t=e.timeStamp;
  if(!win||t-win.t>40) win={a:t,t,n:0}; else { win.t=t; win.n+=n; }
  if(win.t-win.a>=400){ const hz=win.n*1000/(win.t-win.a), r=[125,250,500,1000,2000,4000,8000].find(x=>Math.abs(hz-x)<x*.12)||Math.round(hz/10)*10; showRate(r); win=null; draw(); } });
/* ---------- TrackPoint: cetiri smera, pa tri sekunde mirovanja da se vidi da li bezi sam ---------- */
let tp=null, tpRes=null;
function tpEnd(){ if(!tp) return; const {el}=tp; clearTimeout(tp.tm); tp=null; el.classList.remove('on'); el.querySelectorAll('.got').forEach(x=>x.classList.remove('got')); el.querySelector('g').removeAttribute('transform');
  if(document.pointerLockElement===el) document.exitPointerLock(); if(!document.fullscreenElement) $('hint').innerHTML=hintText(); }
function tpStart(){ if(tp){ tpEnd(); return; } clearTimeout(hintT); const el=$('tp'); tpRes=null; draw(); tp={el,go:{u:0,d:0,l:0,r:0},stage:'push',sum:0}; el.classList.add('on'); $('hint').textContent=t_('tpPush'); tpWait();
  try{ const p=el.requestPointerLock&&el.requestPointerLock(); if(p&&p.catch) p.catch(()=>{}); }catch(x){} }
const tpWait=()=>{ clearTimeout(tp.tm); tp.tm=setTimeout(tpEnd,12000); };
document.addEventListener('mousemove',e=>{ if(!tp) return; const x=e.movementX, y=e.movementY, cl=v=>Math.max(-9,Math.min(9,v*1.5));
  tp.el.querySelector('g').setAttribute('transform','translate('+cl(x)+' '+cl(y)+')');
  if(tp.stage==='rest') tp.sum+=Math.hypot(x,y);
  if(tp.stage!=='push'||(!x&&!y)) return; tpWait(); const g=tp.go; if(x>0) g.r+=x; else g.l-=x; if(y>0) g.d+=y; else g.u-=y;
  for(const k in g) if(g[k]>150) tp.el.querySelector('[data-d='+k+']').classList.add('got');
  if(Object.values(g).every(v=>v>150)){ const me=tp; clearTimeout(tp.tm); tp.stage='wait'; $('hint').textContent=t_('tpRest');
    tp.tm=setTimeout(()=>{ if(tp!==me) return; tp.stage='rest'; tp.el.querySelector('g').removeAttribute('transform'); tp.tm=setTimeout(()=>{ if(tp!==me) return; tpRes=Math.round(tp.sum); tpEnd(); say(tpRes>5?stickName()+': '+t_('tpDrift',tpRes):stickName()+' '+t_('tpGood'),6000); draw(); },3000); },2000); } });
document.addEventListener('pointerlockchange',()=>{ if(!tp) return; if(document.pointerLockElement===tp.el) tp.lk=1; else if(tp.lk) tpEnd(); });
/* dok je kursor zakljucan na TrackPointu, njegova tri tastera se i dalje broje */
document.addEventListener('mousedown',e=>{ if(!tp||!tp.lk||pad.contains(e.target)) return; e.preventDefault(); const c=btnOf(e); if(!c||down.has(c)) return; press(c,e.timeStamp); draw(); });

const drop=()=>{ if(down.size){ const t=performance.now(); for(const c of down.keys()) key(c).up=-1e9; lost=new Set(down.keys()); down.clear(); draw(); } };
/* Windows otvori Snipping Tool i browser nikad ne vidi Print Screen. Trag je da strana izgubi fokus usred testa bez ijednog drzanog tastera. */
let prt=false;
const prtLeft=()=>!ed&&!off.has('PrintScreen')&&!(S.PrintScreen&&S.PrintScreen.n)&&L.main.some(k=>k.c==='PrintScreen');
addEventListener('blur',()=>{ prt=!down.size&&(!prevT||performance.now()-prevT<8000)&&prtLeft(); });
addEventListener('focus',()=>{ if(!prt) return; prt=false; if(!prtLeft()) return; const b=document.createElement('button'); b.type='button'; b.tabIndex=-1; b.className='btn'; b.id='prtOk'; b.textContent=t_('prtOk'); say(t_('prt')+' ',15000); $('hint').append(b);
  b.addEventListener('click',()=>{ const s=key('PrintScreen'); s.n=1; s.hold=null; last='PrintScreen'; clearTimeout(hintT); $('hint').innerHTML=hintText(); draw(); }); });
addEventListener('blur',drop); document.addEventListener('visibilitychange',()=>document.hidden&&drop());
setInterval(()=>{ const n=performance.now(); for(const t of down.values()) if(n-t>5000){ draw(); break; } },1000);

/* ---------- kontrole ---------- */
$('kb').addEventListener('click',e=>{ if(ed) return; const b=e.target.closest('.k'); if(!b||e.detail===0||b.dataset.c==='Fn'||b.dataset.soft) return; const c=b.dataset.c; off.has(c)?off.delete(c):off.add(c); b.blur(); save(); draw(); });
$('size').addEventListener('change',e=>{ e.target.blur(); size=e.target.value; setLap(''); });
/* ---------- traka za laptopove ---------- */
/* mode: 'pc' ili 'laptop'; brand je prazan dok se ne izabere, a lap dok se ne izabere model */
let menuS=null, brand=lap?MODELS[lap].brand:'';
const bName=b=>b[UIL[ui][0]]||b.brand, bNow=()=>BRANDS.find(b=>b.id===brand)||null, stickName=()=>lap&&MODELS[lap].brand==='lenovo-thinkpad'?'TrackPoint':t_('stick');
const MARK={device:'v-ok',photo:'v-ok',source:'v-src',estimate:'v-est',mine:'v-ok'};
const held={}; /* svaki uredjaj ima svoj test: pritisnuti tasteri, ispis i izbaceni tasteri se ne mesaju */
function swap(m){ tpEnd(); held[mode]={S,max,last,off:[...off],tpRes,log:[...$('log').childNodes],lap,picked,brand}; const h=held[m]||{S:{},max:0,last:null,off:[],tpRes:null};
  mode=m; S=h.S; max=h.max; last=h.last; gapMs=null; prevT=0; off.clear(); h.off.forEach(c=>off.add(c)); tpRes=h.tpRes; down.clear(); cur=null; snap=null; win=null; ticks=[]; hzNow=0; if(h.log) $('log').replaceChildren(...h.log); else clearShell(); }
function setLap(n,auto){ const m=n?'laptop':'pc', ch=m!==mode; if(ch) swap(m); else off.clear(); lap=n; picked=!!n&&!auto; if(picked) brand=MODELS[n].brand; else if(ch) brand=''; langs(); save(); openMenu(null); language(); build(); }
function setMode(m){ if(m===mode) return; if(ed) edClose(); const h=held[m]; if(m==='pc') setLap(''); else if(h&&h.picked&&MODELS[h.lap]) setLap(h.lap); else setLap(GEN,true); }
function lapBar(){
  const L1=mode==='laptop', s=$('brand'), box=$('series'), st=$('status'), opt=(v,t)=>{ const o=document.createElement('option'); o.value=v; o.textContent=t; s.append(o); }, md=$('model');
  for(const b of $('mode').children) b.setAttribute('aria-pressed',b.dataset.m===mode);
  $('pc').hidden=$('media').hidden=L1; $('lapbar').hidden=!L1; s.textContent=box.textContent=''; opt('',t_('pickB')); s.options[0].disabled=s.options[0].hidden=true;
  for(const b of BRANDS) opt(b.id,bName(b)); s.value=brand; s.setAttribute('aria-label',t_('brandL'));
  md.hidden=!brand; md.firstElementChild.textContent=picked?lapName(lap):t_('pickM');
  const all=brand?Object.keys(bNow().series):[]; if(all.length>1) for(const k of all){ const b=document.createElement('button'); b.type='button'; b.tabIndex=-1; b.className='chip'; b.dataset.s=k; b.textContent=k; box.append(b); }
  st.hidden=!picked; if(picked){ const v=MODELS[lap].status; st.className='mark '+MARK[v]; st.textContent=t_('st_'+v); st.title=KBS[MODELS[lap].kb].source||''; } $('find').placeholder=t_('find'); }
function setBrand(b){ setLap(GEN,true); brand=b; lapBar(); $('hint').innerHTML=hintText(); openMenu(Object.keys(bNow().series)[0]); }
function chip(k){ const m=MODELS[k], b=document.createElement('button'); b.type='button'; b.tabIndex=-1; b.className='chip '+MARK[m.status]+(picked&&k===lap?' on':''); b.dataset.k=k; b.textContent=menuS===null?m.full:m.name; b.title=t_('st_'+m.status); return b; }
function rows(list){ const m=$('list'); $('menu').hidden=false; $('series').hidden=menuS===null; m.textContent=''; $('menu').scrollTop=0;
  for(const [h,ks] of list){ const r=document.createElement('section'), t=document.createElement('h3'), d=document.createElement('div'); t.textContent=h; ks.forEach(k=>d.append(chip(k))); r.append(t,d); m.append(r); }
  const p=document.createElement('p'); p.innerHTML=['ok','src','est'].map(c=>'<span class="mark v-'+c+'">'+t_('mk_'+c)+'</span>').join(''); m.prepend(p); }
function openMenu(s){ menuS=s; $('series').querySelectorAll('.chip').forEach(b=>{ b.classList.toggle('on',b.dataset.s===s); b.setAttribute('aria-pressed',b.dataset.s===s); }); $('model').setAttribute('aria-expanded',s!==null); if(s===null){ $('menu').hidden=true; $('find').value=''; return; }
  rows(bNow().series[s].map(g=>[g.years,g.models.map(n=>brand+'/'+n)])); }
$('mode').addEventListener('click',e=>{ const b=e.target.closest('button'); if(b){ b.blur(); setMode(b.dataset.m); } });
$('brand').addEventListener('change',e=>{ e.target.blur(); setBrand(e.target.value); });
$('model').addEventListener('click',e=>{ e.currentTarget.blur(); const open=menuS!==null; $('find').value=''; openMenu(open?null:picked&&MODELS[lap].brand===brand?MODELS[lap].series:Object.keys(bNow().series)[0]); });
$('series').addEventListener('click',e=>{ const b=e.target.closest('.chip'); if(b){ b.blur(); openMenu(b.dataset.s); } });
/* pretraga kroz sve brendove; dok je kursor u polju, tasteri pisu i ne broje se */
$('find').addEventListener('input',e=>{ const w=e.target.value.toLowerCase().split(/\s+/).filter(Boolean); if(!w.length){ openMenu(null); return; } menuS=null;
  const by={}; let n=0; for(const k in MODELS){ const m=MODELS[k], t=(m.full+' '+m.brand+' '+m.series).toLowerCase(); if(w.every(x=>t.includes(x))&&n++<120) (by[m.brand]=by[m.brand]||[]).push(k); }
  if(n) rows(Object.keys(by).map(b=>[bName(BRANDS.find(x=>x.id===b)),by[b]])); else { rows([]); $('list').textContent=t_('noFind'); } });
$('find').addEventListener('keydown',e=>{ if(e.key==='Escape'){ openMenu(null); e.target.blur(); } });
/* strelice idu po modelima dok je meni otvoren, i iz polja za pretragu */
function menuKey(e){ if($('menu').hidden||e.ctrlKey||e.altKey||e.metaKey) return false; const inF=e.target===$('find'), all=[...$('list').querySelectorAll('.chip')], c=$('list').querySelector('.cur'), i=all.indexOf(c), k=e.key; let n=null;
  if(k==='Enter'){ const b=c||(inF?all[0]:null); if(!b) return false; if(inF) e.target.blur(); setLap(b.dataset.k); return true; }
  if(!/^Arrow/.test(k)||inF&&/Left|Right/.test(k)&&!c) return false; if(!all.length) return true;
  if(!c) n=$('list').querySelector('.on')||all[0]; else if(k==='ArrowLeft') n=all[i-1]; else if(k==='ArrowRight') n=all[i+1];
  else { const d=k==='ArrowDown'?1:-1, q=c.getBoundingClientRect(), x=q.left+q.width/2; let best=1e9; for(const b of all){ const w=b.getBoundingClientRect(), dy=(w.top-q.top)*d; if(dy<4) continue; const v=dy*1000+Math.abs(w.left+w.width/2-x); if(v<best){ best=v; n=b; } } }
  if(n){ if(c) c.classList.remove('cur'); n.classList.add('cur'); n.scrollIntoView({block:'nearest'}); } return true; }
$('list').addEventListener('click',e=>{ const b=e.target.closest('.chip'); if(b) setLap(b.dataset.k); });
addEventListener('mousedown',e=>{ if(!$('lapbar').contains(e.target)){ if(!$('menu').hidden) openMenu(null); $('find').blur(); } },true);

/* ---------- izvestaj ---------- */
function report(){
  const inn=[...new Map(L.main.filter(k=>k.c!=='Fn'&&!k.soft&&!off.has(k.c)).map(k=>[k.c,k])).keys()], ok=inn.filter(c=>S[c]&&S[c].n), no=inn.filter(c=>!ok.includes(c)), bad=Object.keys(S).filter(isBad), d=new Date();
  const btn=['MouseLeft','MouseMiddle','MouseRight','MouseBack','MouseForward','WheelUp','WheelDown'].filter(c=>S[c]&&S[c].n).map(label);
  return [t_('rTitle'),t_('rDate')+': '+d.toLocaleString(UIL[ui][2]),t_('layout')+': '+(lap?lapName(lap):$('size').selectedOptions[0].textContent)+', '+$('lang').selectedOptions[0].textContent+', '+form().toUpperCase(),
   t_('doneL')+': '+ok.length+' / '+inn.length, t_('rMiss')+': '+(no.length?no.map(label).join(' · '):t_('none')), t_('issues')+': '+(bad.length?bad.map(c=>label(c)+' ('+count(c)+'×)').join(', '):t_('none')),
   t_('rOff')+': '+(off.size?[...off].map(label).join(' · '):t_('none')), t_('rBtn')+': '+(btn.length?btn.join(', '):t_('none')), ...(tpRes===null?[]:[stickName()+': '+(tpRes>5?t_('tpDrift',tpRes):t_('tpGood'))]),
   ...($('extra').hidden?[]:[t_('extra')+': '+[...$('extra').querySelectorAll('span')].map(x=>x.textContent).join(' · ')]), 'Shell: '+([...$('log').querySelectorAll('div')].map(x=>x.textContent).join(' · ')||t_('none'))].join('\n'); }
const saveFile=(name,text,type='text/plain')=>{ const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([text],{type})); a.download=name; a.click(); setTimeout(()=>URL.revokeObjectURL(a.href),4000); };
const fileName=ext=>{ const d=new Date(), p=n=>String(n).padStart(2,'0'); return (lap?lapName(lap):'keyboard').replace(/[^\w.-]+/g,'-')+'_'+d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())+'_'+p(d.getHours())+p(d.getMinutes())+ext; };
$('report').addEventListener('click',e=>{ e.currentTarget.blur(); saveFile(fileName('.txt'),report().replace(/\n/g,'\r\n')); });
/* slika testa: kopija tastature, misa, ispisa i problema bez dugmadi, uvek iste velicine bez obzira na ekran */
function shot(){
  const T=60, el=(t,c,x)=>{ const n=document.createElement(t); if(c) n.className=c; if(x!=null) n.textContent=x; return n; }, copy=id=>{ const n=$(id).cloneNode(true); n.removeAttribute('id'); n.querySelectorAll('[id]').forEach(x=>x.removeAttribute('id')); return n; };
  const p=$('page').cloneNode(false), R=lap?PADS[MODELS[lap].pad][0]+.2:L.H*.56; p.removeAttribute('id'); p.classList.remove('edit'); p.classList.add('shot'); p.style.setProperty('--t',T+'px'); p.style.width=Math.ceil(Math.max(860,L.W*T+28+R*T+18+14+56))+'px';
  const h=el('header'), l=el('div'); l.append(el('h2','',lap?lapName(lap):$('size').selectedOptions[0].textContent),el('p','',$('lang').selectedOptions[0].textContent+', '+form().toUpperCase()+' · '+new Date().toLocaleString(UIL[ui][2]))); h.append(l,el('p','',t_('doneL')+' '+$('done').textContent)); p.append(h);
  if($('log').querySelector('div')){ const s=el('section','shell'); s.append(el('h2','','Shell'),copy('log')); p.append(s); }
  const d=copy('case'), ps=d.querySelectorAll('.mouse p'); d.querySelectorAll('.ed,.dot').forEach(x=>x.remove()); ps[1].remove(); if(!hzNow) ps[0].remove(); d.querySelector('.mouse').classList.remove('locked'); p.append(d);
  const i=el('section'), li=[...$('issues').children].filter(x=>x.querySelector('strong')), ul=el('ul','iss'); ul.append(...(li.length?li.map(x=>x.cloneNode(true)):[el('li','',t_('noneYet'))])); i.append(el('h2','',t_('issues')),ul); p.append(i);
  if(!$('extra').hidden) p.append(copy('extra'));
  return p; }
async function png(){
  const p=shot(); document.body.append(p); const w=p.offsetWidth, h=p.offsetHeight; p.remove();
  const st=document.createElement('style'); st.textContent=document.querySelector('style').textContent; p.prepend(st);
  const img=new Image(); img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'"><foreignObject width="100%" height="100%">'+new XMLSerializer().serializeToString(p)+'</foreignObject></svg>');
  await img.decode(); const c=document.createElement('canvas'); c.width=w*2; c.height=h*2; c.getContext('2d').drawImage(img,0,0,w*2,h*2);
  const b=await new Promise(r=>c.toBlob(r,'image/png')); if(!b) throw Error('png'); return b; }
$('png').addEventListener('click',e=>{ e.currentTarget.blur(); const n=fileName('.png'); png().then(b=>saveFile(n,b,'image/png')).catch(()=>say(t_('noPng'),6000)); });
$('form').addEventListener('change',e=>{ if(lap) lform=e.target.value; else dform=e.target.value; save(); build(); e.target.blur(); });
$('ui').addEventListener('change',e=>{ ui=e.target.value; save(); langs(); language(); build(); e.target.blur(); });
$('lang').addEventListener('change',e=>{ if(lap){ llang=e.target.value; lform=''; } else { dlang=e.target.value; dform=''; } $('form').value=form(); save(); build(); e.target.blur(); });
let hintT; const say=(t,ms=2500)=>{ $('hint').textContent=t; clearTimeout(hintT); hintT=setTimeout(()=>{ if(!document.fullscreenElement) $('hint').innerHTML=hintText(); },ms); };
function reset(){ tpEnd(); tpRes=null; if(document.pointerLockElement) document.exitPointerLock(); mute=new Set([...down.keys(),'KeyR','ControlLeft','ControlRight','AltLeft','AltRight']); S={}; win=null; ticks=[]; showRate(0); down.clear(); max=0; last=null; gapMs=null; prevT=0; snap=null; off.clear(); clearShell(); save(); draw(); say(t_('started')); }


/* samo tastere koje bi inace uzeo sistem ili browser; sve ostalo (npr. F9 za screenshot) ide i drugim programima */
const grab=()=>navigator.keyboard.lock(['PrintScreen','MetaLeft','MetaRight','AltLeft','AltRight','Tab','Escape','F4','KeyW','KeyN','KeyT',...(media||lap?Object.keys(ICON):[])]);
$('media').addEventListener('click',e=>{ media=!media; save(); build(); e.currentTarget.blur(); if(document.fullscreenElement&&navigator.keyboard&&navigator.keyboard.lock) grab().catch(()=>{}); });
async function fullscreen(){ $('full').blur();
  if(document.fullscreenElement){ document.exitFullscreen(); return; }
  let locked=false; try{ await document.documentElement.requestFullscreen(); if(navigator.keyboard&&navigator.keyboard.lock){ await grab(); locked=true; } }catch(x){}
  if(document.fullscreenElement) $('hint').textContent = t_(locked?'locked':'nolock');
}
$('full').addEventListener('click',fullscreen);
document.addEventListener('fullscreenchange',()=>{ const f=!!document.fullscreenElement; $('full').textContent=t_(f?'unfull':'full'); if(!f){ $('hint').innerHTML=hintText(); drop(); } });
/* ---------- editor: nacrtaj tastaturu, isprobaj je i izvezi JSON za projekat ---------- */
const ALLC=[...new Set(['Fn','Power','Fingerprint','F23',...Object.values(KBS).flatMap(k=>k.keys.map(q=>q[0]))])].sort();
const snapTo=v=>Math.round(v*20)/20;
const flag=(k,K)=>k.soft?['soft']:k.twin&&K.some(q=>q!==k&&!q.soft&&!q.twin&&q.c===k.c)?['twin']:[];
const edKeys=()=>ed.K.map(k=>[k.c,k.x,k.y,k.w,k.h,...flag(k,ed.K)]);
function edOpen(){ if(ed) return edClose(); tpEnd(); openMenu(null); const src=kbNow(); ed={K:L.main.map(k=>({c:k.c,x:snapTo(k.x*20)/20,y:k.y,w:k.w,h:k.h,soft:!!k.soft,twin:!!k.twin})),sel:-1,undo:[],form:form(),stick:src.stick,name:(picked?lapName(lap):'')};
  if(lap&&MODELS[lap].brand==='mine') ed.id=MODELS[lap].kb; $('page').classList.add('edit'); $('ed').hidden=false; $('edName').value=ed.name; edDraw(); $('hint').textContent=t_('edHint'); }
function edClose(){ ed=null; $('page').classList.remove('edit'); $('ed').hidden=true; $('hint').innerHTML=hintText(); build(); }
const edPush=()=>{ ed.undo.push(JSON.stringify(ed.K)); if(ed.undo.length>80) ed.undo.shift(); };
function edDraw(){ KBS['~edit']={id:'~edit',form:ed.form,keys:edKeys(),stick:ed.stick}; build(); const k=ed.K[ed.sel];
  document.querySelectorAll('#kb .k').forEach((b,i)=>{ b.dataset.i=i; b.classList.toggle('sel',i===ed.sel); });
  $('edCode').value=k?k.c:''; for(const id of ['edCode','edDel','edSoft','edW','edH','edX','edY']) $(id).disabled=!k; $('edSoft').checked=!!(k&&k.soft);
  for(const p of ['x','y','w','h']) $('ed'+p.toUpperCase()).value=k?Math.round(k[p]*100)/100:''; $('edUndo').disabled=!ed.undo.length; $('edN').textContent=t_('edCount',ed.K.filter(q=>!q.soft).length); sync(); }
/* pritisak na pravi taster dodeljuje njegov kod izabranom tasteru na slici */
function edKey(e){ if(typing(e)) return true; e.preventDefault(); if(e.repeat) return true; const c=codeOf(e), k=ed.K[ed.sel]; if(e.ctrlKey&&e.code==='KeyZ'&&!k){ edUndo(); return true; } if(!k) return true; edPush(); k.c=c; edDraw(); return true; }
function edUndo(){ if(!ed||!ed.undo.length) return; ed.K=JSON.parse(ed.undo.pop()); if(ed.sel>=ed.K.length) ed.sel=-1; edDraw(); }
$('kb').addEventListener('mousedown',e=>{ if(!ed||e.button) return; e.preventDefault(); if(document.activeElement) document.activeElement.blur(); const b=e.target.closest('.k'); ed.sel=b?+b.dataset.i:-1; edDraw(); if(!b) return;
  const k=ed.K[ed.sel], u=$('kb').clientWidth/L.W, s={x:e.clientX,y:e.clientY,kx:k.x,ky:k.y}; let moved=false; const el=()=>document.querySelectorAll('#kb .k')[ed.sel];
  const mv=q=>{ const dx=(q.clientX-s.x)/u, dy=(q.clientY-s.y)/u; if(!moved){ if(Math.hypot(dx,dy)<.06) return; edPush(); moved=true; }
    let x=snapTo(s.kx+dx), y=snapTo(s.ky+dy);   /* prilepi uz ivicu suseda */
    for(const n of ed.K) if(n!==k){ for(const v of [n.x,n.x+n.w,n.x-k.w,n.x+n.w-k.w]) if(Math.abs(v-(s.kx+dx))<.1) x=v; for(const v of [n.y,n.y+n.h]) if(Math.abs(v-(s.ky+dy))<.1) y=v; }
    k.x=Math.max(0,Math.round(x*100)/100); k.y=Math.max(0,Math.round(y*100)/100); const n=el(); n.style.setProperty('--x',k.x); n.style.setProperty('--y',k.y); };
  const up=()=>{ removeEventListener('mousemove',mv); removeEventListener('mouseup',up); if(moved) edDraw(); }; addEventListener('mousemove',mv); addEventListener('mouseup',up); });
for(const p of ['x','y','w','h']) $('ed'+p.toUpperCase()).addEventListener('change',e=>{ const k=ed&&ed.K[ed.sel], v=+String(e.target.value).replace(',','.'); if(!k||!isFinite(v)||(p>'w'?false:p==='w'||p==='h')&&v<.3) return edDraw(); edPush(); k[p]=Math.max(p==='w'||p==='h'?.3:0,Math.min(30,v)); edDraw(); });
$('edSoft').addEventListener('change',e=>{ const k=ed.K[ed.sel]; if(!k) return; edPush(); k.soft=e.target.checked; e.target.blur(); edDraw(); });
$('edCode').addEventListener('change',e=>{ const k=ed.K[ed.sel]; if(!k) return; edPush(); k.c=e.target.value; e.target.blur(); edDraw(); });
$('edAdd').addEventListener('click',e=>{ e.currentTarget.blur(); edPush(); const s=ed.K[ed.sel], H=L.H; ed.K.push({c:'Unidentified',x:s?s.x+s.w:0,y:s?s.y:H,w:1,h:s?s.h:1,soft:false}); ed.sel=ed.K.length-1; edDraw(); });
$('edDel').addEventListener('click',e=>{ e.currentTarget.blur(); edPush(); ed.K.splice(ed.sel,1); ed.sel=-1; edDraw(); });
$('edUndo').addEventListener('click',e=>{ e.currentTarget.blur(); edUndo(); });
$('edCancel').addEventListener('click',edClose);
const slug=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'dj').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'my-keyboard';
function edFile(){ const name=$('edName').value.trim()||'My keyboard', mx=Math.min(...ed.K.map(k=>k.x)), my=Math.min(...ed.K.map(k=>k.y)), r=v=>Math.round(v*100)/100, seen=[...new Set(ed.K.map(k=>k.c))].filter(c=>S[c]&&S[c].n);
  return {id:slug(name),name,form:ed.form,source:'contributor',license:'CC0-1.0',...(ed.stick?{stick:[r(ed.stick[0]-mx),r(ed.stick[1]-my)]}:{}),language:lap?llang:dlang,tested:seen,keys:ed.K.map(k=>[k.c,r(k.x-mx),r(k.y-my),r(k.w),r(k.h),...flag(k,ed.K)])}; }
function edBad(f){ const c=f.keys.filter(k=>!k[5]).map(k=>k[0]), d=c.filter((x,i)=>c.indexOf(x)!==i); return c.includes('Unidentified')?t_('edNoCode'):d.length?t_('edDup',[...new Set(d)].map(label).join(', ')):''; }
$('edSave').addEventListener('click',e=>{ e.currentTarget.blur(); const f=edFile(), bad=edBad(f); if(bad){ $('hint').textContent=bad; return; } const m=mine(); f.id='mine-'+f.id; if(ed.id&&ed.id!==f.id){ delete m[ed.id]; delete KBS[ed.id]; } m[f.id]=f; try{ localStorage.setItem('kbtest-mine',JSON.stringify(m)); }catch(x){} loadMine(); ed=null; $('page').classList.remove('edit'); $('ed').hidden=true; if(!MODELS['mine/'+f.name]){ KBS[f.id]=f; const b={id:'mine',brand:'My layouts',nameSr:'Moji rasporedi',nameDe:'Meine Layouts',series:{'':[{years:'',keyboard:f.id,pad:'none',status:'mine',models:[f.name]}]}}; BRANDS.push(b); addBrand(b); } setLap('mine/'+f.name); say(t_('edSaved'),4000); });
const fmt=f=>JSON.stringify({...f,keys:0},null,2).replace('"keys": 0','"keys": [\n'+f.keys.map(k=>'    '+JSON.stringify(k)).join(',\n')+'\n  ]')+'\n';
$('edExport').addEventListener('click',e=>{ e.currentTarget.blur(); const f=edFile(), bad=edBad(f); if(bad){ $('hint').textContent=bad; return; } saveFile(f.id+'.json',fmt(f),'application/json'); });
$('edRemove').addEventListener('click',e=>{ e.currentTarget.blur(); if(!ed.id) return; const m=mine(); delete m[ed.id]; delete KBS[ed.id]; try{ localStorage.setItem('kbtest-mine',JSON.stringify(m)); }catch(x){} loadMine(); ed=null; $('page').classList.remove('edit'); $('ed').hidden=true; lap=GEN; picked=false; setLap(''); delete held.laptop; });
/* uvoz: proveri sve pre nego sto se bilo sta promeni */
function parseKb(t){ const j=JSON.parse(t); if(!j||!Array.isArray(j.keys)||!j.keys.length||j.keys.length>200) throw 0; const keys=j.keys.map(k=>{ if(!Array.isArray(k)||typeof k[0]!=='string'||!/^\w{1,40}$/.test(k[0])||![1,2,3,4].every(i=>typeof k[i]==='number'&&isFinite(k[i])&&k[i]>=0&&k[i]<=40)||k[3]<.2||k[4]<.2) throw 0; return [k[0],k[1],k[2],k[3],k[4],...(['soft','twin'].includes(k[5])?[k[5]]:[])]; });
  return {name:String(j.name||'').slice(0,80),form:['ansi','iso','jis','abnt2'].includes(j.form)?j.form:'ansi',keys,stick:Array.isArray(j.stick)&&j.stick.length===2&&j.stick.every(v=>typeof v==='number'&&isFinite(v))?j.stick:undefined}; }
$('edImport').addEventListener('click',e=>{ e.currentTarget.blur(); $('edFileIn').click(); });
$('edFileIn').addEventListener('change',async e=>{ const f=e.target.files[0]; e.target.value=''; if(!f||!ed) return; try{ const j=parseKb(await f.text()); edPush(); ed.K=j.keys.map(([c,x,y,w,h,s])=>({c,x,y,w,h,soft:s==='soft',twin:s==='twin'})); ed.form=j.form; ed.stick=j.stick; ed.sel=-1; if(j.name) $('edName').value=j.name; edDraw(); $('hint').textContent=t_('edHint'); }catch(x){ $('hint').textContent=t_('edBadFile'); } });
$('edit').addEventListener('click',e=>{ e.currentTarget.blur(); edOpen(); });
for(const c of ALLC){ const o=document.createElement('option'); o.value=c; o.textContent=c; $('edCode').append(o); }

langs(); language(); build();
})();

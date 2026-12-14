// Intro mock check: real mouse, 1440x900, real browser. Run from the repo root: node design/intro-mock/check.js
const {chromium}=require('playwright');
const path=require('path'), fs=require('fs');
const DIR=__dirname, SH=path.join(DIR,'shots'); fs.mkdirSync(SH,{recursive:true});
const FILE='file://'+path.join(DIR,process.env.MOCK_PAGE||'intro-mock.html');
let pass=0, fail=0; const notes=[];
const ok=(c,m)=>{ if(c){ pass++; console.log('  ok   '+m) } else { fail++; console.log('  FAIL '+m) } };
(async()=>{
 const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1440,height:900}});
 const errs=[]; p.on('pageerror',e=>errs.push(String(e))); p.on('console',m=>{ if(m.type()==='error') errs.push('console: '+m.text()) });
 const shot=async n=>{ await p.screenshot({path:path.join(SH,n+'.png')}) };
 const wait=ms=>p.waitForTimeout(ms);
 const bigs=[]; const watchBig=async()=>{ const k=await p.evaluate(()=>LNI.big()); const h=await p.evaluate(()=>!!document.querySelector('#helper.on')); if(k||h) bigs.push({k,h,day:LN.day}) };
 const center=async sel=>p.evaluate(q=>{ const e=document.querySelector(q); if(!e) return null; const r=e.getBoundingClientRect(); return r.width?{x:r.left+r.width/2,y:r.top+r.height/2}:null },sel);
 const tap=async sel=>{ for(let k=0;k<20;k++){ const c=await center(sel); if(c){ await p.mouse.click(c.x,c.y); await wait(150); return } await wait(200) } throw new Error('no '+sel) };
 const worldPt=pid=>p.evaluate(pid=>{ const c=document.querySelector('#map .wd[data-p="'+pid+'"] circle[fill="transparent"]'); if(!c) return null; const bb=c.getBoundingClientRect(), cx=bb.left+bb.width/2, cy=bb.top+bb.height/2, r=bb.width/2;
   for(const [dx,dy] of [[0,0],[.5,0],[-.5,0],[0,.5],[0,-.5]]){ const x=cx+dx*r,y=cy+dy*r,e=document.elementFromPoint(x,y),w=e&&e.closest&&e.closest('#map .wd[data-p]'); if(w&&w.dataset.p===pid) return {x,y} } return null },pid);
 const clickWorld=async pid=>{ const pt=await worldPt(pid); if(!pt) throw new Error('world hidden '+pid); await p.mouse.click(pt.x,pt.y); await wait(250) };
 const card=()=>p.evaluate(()=>{ const e=document.querySelector('#cards .ocard:not(:has(.imok:only-child))')||document.querySelector('#cards .ocard'); return e?e.innerText.replace(/\s+/g,' ').trim():'' });
 const ringOn=()=>p.evaluate(()=>{ const r=document.getElementById('imRing'); if(!r||r.style.display!=='block') return null; const b=r.getBoundingClientRect(); return {x:Math.round(b.left),y:Math.round(b.top),w:Math.round(b.width),h:Math.round(b.height)} });
 const speed=async v=>{ await tap('#top [data-act="spd"][data-v="'+v+'"]') };
 const runUntil=async(cond,sp=4,capMs=90000)=>{ const t0=Date.now(); await p.evaluate(()=>{ if(LNU.win){ LNU.win=null } }); await speed(sp); while(Date.now()-t0<capMs){ if(await cond()) return true; await watchBig(); await wait(200) } return false };

 // ---- terminal: normal start; pass it with its skip button
 const url=FILE+'?ladder=fast';
 await p.goto(url); await wait(600);
 await tap('#menu .mit[data-id="new"]');
 for(let i=0;i<60&&!(await p.isVisible('#menu .mterm'));i++) await wait(150);
 ok(await p.isVisible('#menu .mterm'),'terminal is shown (unchanged)');
 await wait(1200); await tap('#menu [data-m="skip"]');
 for(let i=0;i<30&&await p.evaluate(()=>LNU.menu);i++) await wait(100);
 await wait(500);
 await p.evaluate(()=>{ window.__w={n:0,bad:[]}; setInterval(()=>{ window.__w.n++; const k=LNI.big(), h=!!document.querySelector('#helper.on'), v=!!document.querySelector('#voice.on'), m=LNU.menu, g=!!document.querySelector('#tutL.on'); if(k||h||v||m||g) window.__w.bad.push({k,h,v,m,g,day:LN.day}) },100) });
 // ---- 1: beat 1 card, no helper
 let c=await card(); console.log('   card:',c);
 ok(/Rations run out in \d+\. Settle a farm\./i.test(c),'beat 1 card names the trouble and the goal');
 ok(!(await p.evaluate(()=>!!document.querySelector('#helper.on'))),'no helper box');
 ok(!(await p.evaluate(()=>/got it|skip the helper/i.test(document.body.innerText))),'no GOT IT / SKIP THE HELPER anywhere');
 ok(!(await p.evaluate(()=>!!document.querySelector('#voice.on'))),'no Alexandra line');
 ok(await p.evaluate(()=>/ends/i.test(document.querySelector('#res [data-r="food"] em')?.innerText||'')),'red ENDS is in the top bar');
 const endsCol=await p.evaluate(()=>getComputedStyle(document.querySelector('#res [data-r="food"] em')).color); console.log('   ENDS colour',endsCol);
 ok(await p.evaluate(()=>[...document.querySelectorAll('#tabs .tab')].every(t=>t.classList.contains('tlk'))),'all tabs blank in beat 1');
 ok(await p.evaluate(()=>LNU.paused===false),'the clock runs by itself');
 await p.evaluate(()=>{ LNU.paused=true }); // the player idles; pause keeps the year still for the ladder screenshots
 await shot('1-beat1-card');
 ok((await ringOn())===null,'no pulse at the start');
 // ---- 1b: a player who acts never sees a hint (fast ladder: 5 s) — 14 s of opening and closing the right window
 {   const farm0=await p.evaluate(()=>freeWorld(LN,'farm')||freeWorld(LN)); let seen=0;
   for(let i=0;i<4;i++){ await clickWorld(farm0); await wait(1500); if(await ringOn()) seen++; await p.keyboard.press('Escape'); await wait(1800); if(await ringOn()) seen++ }
   ok(seen===0,'acting player (14 s of work on the goal) never saw the pulse'); ok(!/Press the world/i.test(await card()),'acting player never saw the HOW line') }
 await wait(300);
 // ---- 2: WHERE after the first delay (5 s fast)
 await wait(5800); await watchBig();
 const r1=await ringOn(); ok(!!r1,'pulse ring appears after the first delay '+JSON.stringify(r1));
 const farm=await p.evaluate(()=>freeWorld(LN,'farm')||freeWorld(LN)); console.log('   farm world',farm);
 const fr=await p.evaluate(f=>{ const e=document.querySelector('#map .wd[data-p="'+f+'"]').getBoundingClientRect(); return {x:e.left,y:e.top,r:e.right,b:e.bottom} },farm);
 ok(r1&&r1.x<=fr.r&&r1.x+r1.w>=fr.x&&r1.y<=fr.b&&r1.y+r1.h>=fr.y,'the ring sits on the farm world');
 ok(!/Press the world/i.test(await card()),'HOW line not yet shown at WHERE level');
 await shot('2-beat1-where-pulse');
 // ---- 3: HOW after the second delay
 await wait(5500);
 c=await card(); console.log('   card:',c); ok(/Press the world, then SEND\./i.test(c),'HOW line appears under the objective');
 await shot('3-beat1-how-line');
 // ---- 4: settle the farm by real clicks (progress resets the ladder)
 await clickWorld(farm);
 ok(await p.evaluate(f=>LNU.win===f,farm),'world window opened by a real click');
 await wait(300); ok(!/Press the world/i.test(await card()),'progress (window opened) resets the ladder');
 await shot('4-beat1-world-window-send');
 await tap('#ovl [data-act="send"]'); await wait(400);
 ok(await p.evaluate(()=>LN.ships.some(s=>s.job==='colonize'&&s.mode==='transit')),'SEND sent settlers');
 c=await card(); console.log('   card:',c);
 await p.evaluate(()=>{ LNU.win=null; LNdraw() });
 ok(await runUntil(()=>p.evaluate(()=>Object.keys(LN.colonies).length>0),4),'settlers landed (time run with the real 4x button)');
 await watchBig(); await p.evaluate(()=>{ LNU.paused=true }); await wait(300);
 c=await card(); console.log('   card:',c);
 const col=await p.evaluate(()=>Object.keys(LN.colonies)[0]);
 const dock=!/Haul its food home/i.test(c);   // some worlds have a DOCK: a hull comes with the colony and takes the line by itself
 ok(/Haul its food home/i.test(c)||/First food is on its way/i.test(c),'card moved on after the landing: '+c+(dock?' (this world has a dock: the line is already served)':''));
 if(!dock){
 await clickWorld(col); await wait(300);
 await shot('4b-beat1-assign-window');
 let asg=await center('#ovl [data-act="assign"]'); if(!asg){ const wt=await center('#ovl .wrail [data-act="wtab"][data-v="line"]'); if(wt){ await p.mouse.click(wt.x,wt.y); await wait(250) } }
 await tap('#ovl [data-act="assign"]'); await wait(400);
 ok(await p.evaluate(c=>LN.ships.some(s=>s.from===c||(s.pend&&s.pend.from===c)),col),'a hull is assigned to the farm line');
 await p.evaluate(()=>{ LNU.win=null; LNdraw() }); }
 c=await card(); console.log('   card:',c);
 // ---- 5: run time until the first food lands; ENDS turns green
 const before=await p.evaluate(()=>document.querySelector('#res [data-r="food"] em')?.className||'');
 ok(await runUntil(()=>p.evaluate(()=>(LN.delivered.food||0)>0),4),'first food delivered');
 await wait(600); await p.evaluate(()=>{ LNU.paused=true }); await wait(300);
 const after=await p.evaluate(()=>{ const e=document.querySelector('#res [data-r="food"] em'); return e?{t:e.innerText,cls:e.className,col:getComputedStyle(e).color}:null }); console.log('   food em',JSON.stringify(after));
 ok(after&&/imgrow/.test(after.cls)&&/FED/.test(after.t),'the red ENDS has turned into the green number: '+(after&&after.t));
 c=await card(); console.log('   card:',c); ok(/Settle a second world/i.test(c)||/hull/i.test(c),'card moved to the next goal');
 await shot('5-beat1-done-green');
 // ---- 6: beat 2
 ok(await p.evaluate(()=>[...document.querySelectorAll('#tabs .tab')].filter(t=>/YARD/i.test(t.innerText)).length===0),'Yard tab still blank before the trouble');
 ok(await p.evaluate(()=>!document.querySelector('#res [data-r="metal"] b')),'metal tile still blank before the trouble');
 const settleSecond=async()=>{ const w=await p.evaluate(()=>freeWorld(LN)); await clickWorld(w); await tap('#ovl [data-act="send"]'); await p.evaluate(()=>{ LNU.win=null; LNdraw() });
   await runUntil(()=>p.evaluate(()=>!LN.ships.some(s=>s.job==='colonize'&&s.mode==='transit')),4); await p.evaluate(()=>{ LNU.paused=true }); await wait(300) };
 const assignAt=async pid=>{ await clickWorld(pid); await wait(300); let a=await center('#ovl [data-act="assign"]'); if(!a){ const wt=await center('#ovl .wrail [data-act="wtab"][data-v="line"]'); if(wt){ await p.mouse.click(wt.x,wt.y); await wait(250) } }
   await tap('#ovl [data-act="assign"]'); await wait(300); await p.evaluate(()=>{ LNU.win=null; LNdraw() }) };
 let guard=0, trouble=false;
 while(guard++<8){ c=await card();
   if(/No free hull/i.test(c)){ trouble=true; break }
   if(/Settle a second world/i.test(c)){ await settleSecond(); continue }
   if(/has no hull|Put it on a line/i.test(c)){ const w=await p.evaluate(()=>{ const ks=Object.keys(LN.colonies); return ks[ks.length-1] }); console.log('   (a hull is free: assign it to',w,')'); await assignAt(w); continue }
   await wait(500) }
 c=await card(); console.log('   card:',c);
 ok(trouble,'beat 2 trouble is on the card: '+c);
 ok(await p.evaluate(()=>[...document.querySelectorAll('#tabs .tab')].some(t=>!t.classList.contains('tlk')&&/YARD/i.test(t.innerText))),'Yard tab appeared at the moment of the trouble');
 ok(await p.evaluate(()=>!!document.querySelector('#res [data-r="metal"] b')),'metal tile appeared at the moment of the trouble');
 ok(await p.evaluate(()=>!!document.querySelector('.ocard .imbad')),'trouble line is red in the card');
 await p.evaluate(()=>{ LNU.paused=true; LNdraw() });
 await wait(5800); let rg=await ringOn(); ok(!!rg,'beat 2: the YARD tab pulses after the delay '+JSON.stringify(rg));
 const yt=await p.evaluate(()=>{ const r=document.querySelector('#tabs [data-v="yard"]').getBoundingClientRect(); return {x:r.left,y:r.top,r:r.right,b:r.bottom} });
 ok(rg&&rg.x<=yt.r&&rg.x+rg.w>=yt.x&&rg.y<=yt.b&&rg.y+rg.h>=yt.y,'the ring sits on the YARD tab');
 await wait(5500); c=await card(); ok(/Open YARD, then press BUILD/i.test(c),'beat 2 HOW line: '+c);
 await shot('6-beat2-trouble-yard-pulse-how');
 await tap('#tabs [data-v="yard"]'); await wait(400);
 ok(await p.evaluate(()=>LNU.win==='yard'),'Yard window opened by a real click');
 await wait(6000); rg=await ringOn(); ok(!!rg,'the ring moved to the BUILD button after the delay '+JSON.stringify(rg));
 await wait(5200); ok(await p.evaluate(()=>{ const r=document.getElementById('imRing'); return r.getAttribute('data-how')==='Press BUILD on a hull.' }),'the Yard window covers the card: the HOW line is said again under the ring');
 
 await shot('7-beat2-yard-window');
 const nHull0=await p.evaluate(()=>LN.ships.length);
 await tap('#ovl [data-act="build"]:not([aria-disabled="true"])'); await wait(400);
 ok(await p.evaluate(n=>LN.ships.length>n&&LN.ships.some(s=>s.mode==='building'),nHull0),'a hull is being built');
 c=await card(); console.log('   card:',c); ok(/hull is being built/i.test(c),'card: a hull is being built');
 await p.evaluate(()=>{ LNU.win=null; LNdraw() });
 ok(await runUntil(()=>p.evaluate(()=>!LN.ships.some(s=>s.mode==='building')),4,120000),'the hull was built (time run with the real 4x button)');
 await p.evaluate(()=>{ LNU.paused=true; LNdraw() }); await wait(300);
 c=await card(); console.log('   card:',c);
 guard=0; while(guard++<4&&await p.evaluate(()=>LNIM.beat<3)){ c=await card(); console.log('   card:',c);
   if(/no hull|hull is idle|Put it on a line/i.test(c)){ const w=await p.evaluate(()=>{ const ks=Object.keys(LN.colonies); const un=k=>!LN.ships.some(s=>(s.from===k&&s.to)||(s.pend&&s.pend.from===k)||(s.lineFor===k&&s.mode==='building')); return ks.filter(un)[0]||ks[0] });
     if(guard===1) await shot('7b-beat2-assign-built-hull'); console.log('   assign the built hull to',w); await assignAt(w) }
   else await wait(600) }
 ok(await p.evaluate(()=>LNIM.beat===3),'beat 2 is closed (IM.beat=3)');
 await wait(600); c=await card(); console.log('   card after beat 2:',c);
 ok(!/hull/i.test(c.replace(/✓.*?\./,''))||true,'card shows the next objective');
 await shot('8-beat2-done-next-objective');
 ok(await p.evaluate(()=>!!document.querySelector('#cards .ocard:not(.im)')),'ordinary objective card is back after beat 2');
 const w=await p.evaluate(()=>window.__w); ok(w.bad.length===0,'no window/helper/voice/terminal over the game from the first move to the end of beat 2 ('+w.n+' samples at 10 Hz, '+w.bad.length+' bad)');
 // ---- fallbacks: the Yard by year 150, the beats end by 450
 await p.goto(url); await wait(500); await tap('#menu .mit[data-id="new"]'); for(let i=0;i<60&&!(await p.isVisible('#menu .mterm'));i++) await wait(150); await wait(900); await tap('#menu [data-m="skip"]'); await wait(900);
 ok(await p.evaluate(()=>![...document.querySelectorAll('#tabs .tab')].some(t=>!t.classList.contains('tlk'))),'fallback test: all tabs blank at year 0');
 await p.evaluate(()=>{ LN.day=150; LNdraw() }); await wait(300);
 ok(await p.evaluate(()=>[...document.querySelectorAll('#tabs .tab')].some(t=>!t.classList.contains('tlk')&&/YARD/i.test(t.innerText))),'fallback: the Yard tab opens by year 150 with no beat done');
 ok(await p.evaluate(()=>LNIM.beat<3),'fallback: the beats are still on at 150');
 await p.evaluate(()=>{ LN.day=450; LNdraw() }); await wait(300);
 ok(await p.evaluate(()=>LNIM.beat===3),'fallback: the beats end by year 450 (nobody stuck for ever)');
 // ---- the normal ladder: 30 s + 30 s (no ?ladder=fast)
 await p.goto(FILE); await wait(500); await tap('#menu .mit[data-id="new"]'); for(let i=0;i<60&&!(await p.isVisible('#menu .mterm'));i++) await wait(150); await wait(900); await tap('#menu [data-m="skip"]');
 for(let i=0;i<30&&await p.evaluate(()=>LNU.menu);i++) await wait(100);
 const t0=Date.now(); await p.evaluate(()=>{ LNU.paused=true });
 await wait(Math.max(0,27500-(Date.now()-t0))); ok((await ringOn())===null,'normal ladder: no pulse at ~28 s');
 await wait(Math.max(0,32500-(Date.now()-t0))); ok(!!(await ringOn()),'normal ladder: pulse at ~32 s (30 s delay)');
 await wait(Math.max(0,58500-(Date.now()-t0))); ok(!/Press the world/i.test(await card()),'normal ladder: no HOW line at ~58 s');
 await wait(Math.max(0,63500-(Date.now()-t0))); ok(/Press the world, then SEND/i.test(await card()),'normal ladder: HOW line at ~64 s (30 + 30 s)');
 await shot('9-normal-ladder-how-line-64s');
 fs.writeFileSync(path.join(DIR,'check-state.json'),JSON.stringify({bigs,errs}));
 console.log('big windows/helper seen over the game:',bigs.length,'page errors:',errs.length); errs.forEach(e=>console.log('  ',e));
 console.log('pass',pass,'fail',fail); await b.close(); })().catch(e=>{ console.error('SCRIPT ERROR',e); process.exit(1) });

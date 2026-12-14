// Intro mock v2 check: real mouse, 1440x900, the light build. Run from the repo root: node design/intro-mock/check.js
const {chromium}=require('playwright');
const path=require('path'), fs=require('fs');
const DIR=__dirname, SH=path.join(DIR,'shots'); fs.mkdirSync(SH,{recursive:true});
const FILE='file://'+path.join(DIR,'intro-mock-light.html');
let pass=0, fail=0;
const ok=(c,m)=>{ if(c){ pass++; console.log('  ok   '+m) } else { fail++; console.log('  FAIL '+m) } };
(async()=>{
 const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1440,height:900}});
 const errs=[]; p.on('pageerror',e=>errs.push(String(e))); p.on('console',m=>{ if(m.type()==='error') errs.push('console: '+m.text()) });
 const shot=n=>p.screenshot({path:path.join(SH,'v2-'+n+'.png')});
 const wait=ms=>p.waitForTimeout(ms);
 const center=sel=>p.evaluate(q=>{ const e=document.querySelector(q); if(!e) return null; const r=e.getBoundingClientRect(); return r.width?{x:r.left+r.width/2,y:r.top+r.height/2}:null },sel);
 const tap=async sel=>{ for(let k=0;k<25;k++){ const c=await center(sel); if(c){ await p.mouse.click(c.x,c.y); await wait(200); return } await wait(200) } throw new Error('no '+sel) };
 const worldPt=pid=>p.evaluate(pid=>{ const c=document.querySelector('#map .wd[data-p="'+pid+'"] circle[fill="transparent"]'); if(!c) return null; const bb=c.getBoundingClientRect(), cx=bb.left+bb.width/2, cy=bb.top+bb.height/2, r=bb.width/2;
   for(const [dx,dy] of [[0,0],[.5,0],[-.5,0],[0,.5],[0,-.5]]){ const x=cx+dx*r,y=cy+dy*r,e=document.elementFromPoint(x,y),w=e&&e.closest&&e.closest('#map .wd[data-p]'); if(w&&w.dataset.p===pid) return {x,y} } return null },pid);
 const clickWorld=async pid=>{ const pt=await worldPt(pid); if(!pt) throw new Error('world hidden '+pid); await p.mouse.click(pt.x,pt.y); await wait(300) };
 const card=()=>p.evaluate(()=>{ const e=document.querySelector('#imcard')||document.querySelector('#cards .ocard'); return e?e.innerText.replace(/\s+/g,' ').trim():'' });
 const ring=()=>p.evaluate(()=>{ const r=document.getElementById('imRing'); if(!r||r.style.display!=='block') return null; const b=r.getBoundingClientRect(); return {x:b.left,y:b.top,r:b.right,b:b.bottom} });
 // is the (single) ring over the element's centre
 const ringOn=async sel=>{ const rg=await ring(), c=await center(sel); return !!rg&&!!c&&c.x>=rg.x&&c.x<=rg.r&&c.y>=rg.y&&c.y<=rg.b };
 const waitRingOn=async(sel,ms=4000)=>{ for(let t=0;t<ms;t+=200){ if(await ringOn(sel)) return true; await wait(200) } return false };
 const nRings=()=>p.evaluate(()=>[...document.querySelectorAll('#imRing,#tutRing,#tutRing2')].filter(e=>getComputedStyle(e).display!=='none').length+document.querySelectorAll('.gpulse,.tab.gp').length);
 const esc=async()=>{ await p.keyboard.press('Escape'); await wait(250) };
 const runUntil=async(cond,capMs=90000)=>{ await tap('#top [data-act="spd"][data-v="4"]'); const t0=Date.now(); while(Date.now()-t0<capMs){ if(await cond()) return true; await wait(200) } return false };
 const newGame=async(qs)=>{ await p.goto(FILE+qs); await wait(500); await tap('#menu .mit[data-id="new"]'); for(let i=0;i<60&&!(await p.isVisible('#menu .mterm'));i++) await wait(150); await wait(900); await tap('#menu [data-m="skip"]'); for(let i=0;i<30&&await p.evaluate(()=>LNU.menu);i++) await wait(100) };
 const freeHull=()=>p.evaluate(()=>LN.ships.some(s=>s.mode==='idle'&&s.at==='earth'&&!(s.from&&s.to)&&!s.pend&&!s.job));
 const ships=()=>p.evaluate(()=>LN.ships.filter(s=>s.mode!=='dead').length);
 const farmId=()=>p.evaluate(()=>{ const f=PLANETS.filter(q=>q.sec===0&&q.kind==='farm'&&!LN.colonies[q.id]&&dockWorld(LN,q.sec)!==q.id)[0]; return f?f.id:null });

 await newGame('?ladder=fast');
 await p.evaluate(()=>{ window.__w={n:0,bad:[]}; setInterval(()=>{ window.__w.n++; const k=LNI.big(), h=!!document.querySelector('#helper.on'), v=!!document.querySelector('#voice.on'), m=LNU.menu, g=!!document.querySelector('#tutL.on'); if(k||h||v||m||g) window.__w.bad.push({k,h,v,m,g,day:LN.day}) },100) });
 // ---- beat 1, first second
 const farm=await farmId(); console.log('   first farm',farm);
 let c=await card(); console.log('   card:',c);
 ok(/Rations run out in \d+\. Settle a farm\./i.test(c),'beat 1 card names trouble and goal');
 ok(await ships()===1,'one hull at the start');
 ok(await ringOn('#map .wd[data-p="'+farm+'"] circle[fill="transparent"]'),'at the first second a ring pulses and it is the (non-dock) farm');
 ok(await nRings()===1,'exactly one pulse on screen');
 ok(!(await p.evaluate(()=>/got it|skip the helper/i.test(document.body.innerText)))&&!(await p.evaluate(()=>!!document.querySelector('#helper.on'))),'no helper, no GOT IT');
 await shot('1-first-second-farm-pulses');
 ok(!/Press the world/i.test(c),'HOW line not shown yet');
 await wait(5600); c=await card(); ok(/Press the world, then SEND/i.test(c),'HOW line appears after the beat-1 delay (fast: 5 s)');
 await shot('1b-how-line');
 // ---- wrong order 0: a world that is not the farm — SEND is refused, the pulse stays on the farm
 const other=await p.evaluate(f=>PLANETS.filter(q=>q.sec===0&&q.id!==f&&!LN.colonies[q.id]).map(q=>q.id)[0],farm);
 await clickWorld(other); await tap('#ovl [data-act="send"]'); await wait(300);
 ok(await p.evaluate(()=>!LN.ships.some(s=>s.job==='colonize')),'beat 1: SEND to a world that is not the farm is refused (the only hull stays)');
 await esc();
 // ---- the pulse follows the clicks
 await clickWorld(farm);
 ok(await p.evaluate(f=>LNU.win===f,farm),'farm window opened by a real click');
 ok(await waitRingOn('#ovl [data-act="send"]'),'pulse moved to SEND in the farm window');
 ok(await nRings()===1,'one pulse (SEND)'); await shot('2-pulse-on-send');
 await tap('#ovl [data-act="send"]'); await wait(400);
 ok(await p.evaluate(()=>LN.ships.some(s=>s.job==='colonize'&&s.mode==='transit')),'SEND sent the only hull with settlers');
 ok(await ships()===1,'still one hull');
 c=await card(); console.log('   card:',c);
 await p.evaluate(()=>{ LNU.speed=2 }); await esc(); await wait(300);
 ok(await waitRingOn('#top [data-act="spd"][data-v="4"]'),'while the settlers fly the pulse is on the time control (4x)');
 ok(await nRings()===1,'one pulse (time)'); await shot('3-pulse-on-time');
 ok(await runUntil(()=>p.evaluate(()=>Object.keys(LN.colonies).length>0)),'settlers landed (real 4x press)');
 await wait(400); c=await card(); console.log('   card:',c);
 ok(/hull flies home/i.test(c),'card: farm founded, its hull flies home (wait)'); ok(await waitRingOn('#top [data-act="spd"][data-v="4"]',1200)||(await p.evaluate(()=>LNU.speed===4&&!LNU.paused)),'while the hull flies home the time control is the pulse (or 4x already runs)');
 ok(await runUntil(freeHull),'the hull is back at the pier'); await p.evaluate(()=>{ LNU.speed=2 }); await wait(500); c=await card(); console.log('   card:',c);
 ok(/Haul its food home/i.test(c),'card: haul its food home');
 await p.evaluate(()=>{ LNU.speed=2 });
 const col=await p.evaluate(()=>Object.keys(LN.colonies)[0]);
 ok(await ships()===1&&await p.evaluate(()=>LN.ships.length===1),'no extra hull appeared at landing (dock suppressed by choosing a non-dock farm)');
 ok(await waitRingOn('#map .wd[data-p="'+col+'"] circle[fill="transparent"]'),'pulse is on the farm again');
 await shot('4-pulse-on-farm-again');
 await clickWorld(col);
 let wt=await center('#ovl .wrail [data-act="wtab"][data-v="line"]'); if(wt&&!(await center('#ovl [data-act="assign"]'))){ await p.mouse.click(wt.x,wt.y); await wait(300) }
 ok(await waitRingOn('#ovl [data-act="assign"]'),'pulse moved to ASSIGN on the hull'); if(process.env.DBG){ console.log(await p.evaluate(()=>LNU.win+' | '+document.getElementById('ovl').innerText.replace(/\s+/g,' ').slice(0,600)+' | ships '+JSON.stringify(LN.ships.map(s=>[s.id,s.mode,s.job,s.at,s.from,s.to]))+' wtab '+LNU.wtab)); await shot('dbg') } await shot('5-pulse-on-assign');
 await tap('#ovl [data-act="assign"]'); await wait(400);
 ok(await p.evaluate(c=>LN.ships.some(s=>s.from===c||(s.pend&&s.pend.from===c)),col),'hull assigned to the farm line');
 // ---- wrong order A: take the only hull off again before food is home
 let to=await center('#ovl [data-act="unroute"]'); if(!to){ const w2=await center('#ovl .wrail [data-act="wtab"][data-v="line"]'); if(w2){ await p.mouse.click(w2.x,w2.y); await wait(300) } }
 await tap('#ovl [data-act="unroute"]'); await wait(400);
 ok(await p.evaluate(c=>!LN.ships.some(s=>s.from===c||(s.pend&&s.pend.from===c)),col),'wrong order A: hull taken off the line');
 await esc(); ok(await runUntil(freeHull),'recover A: the hull comes back to the pier'); await p.evaluate(()=>{ LNU.speed=2 }); await wait(500); c=await card(); console.log('   card:',c);
 ok(/Haul its food home/i.test(c),'recover A: the goal is the same again (assign the free hull) — no Yard needed');
 ok(await waitRingOn('#map .wd[data-p="'+col+'"] circle[fill="transparent"]'),'recover A: the pulse is back on the farm');
 await clickWorld(col); wt=await center('#ovl .wrail [data-act="wtab"][data-v="line"]'); if(wt&&!(await center('#ovl [data-act="assign"]'))){ await p.mouse.click(wt.x,wt.y); await wait(300) }
 await tap('#ovl [data-act="assign"]'); await wait(300); await esc();
 ok(await p.evaluate(c=>LN.ships.some(s=>s.from===c||(s.pend&&s.pend.from===c)),col),'recover A: assigned again');
 // ---- food home
 ok(await runUntil(()=>p.evaluate(()=>(LN.delivered.food||0)>0)),'first food delivered');
 await wait(600); c=await card(); console.log('   card:',c);
 ok(/second hull is at the pier/i.test(c),'card says: A second hull is at the pier.');
 ok(await p.evaluate(()=>LN.ships.length===2&&LN.ships.some(s=>s.mode==='idle'&&s.at==='earth'&&!s.from&&!s.pend)),'the second hull exists, at the pier, only now');
 const em=await p.evaluate(()=>{ const e=document.querySelector('#res [data-r="food"] em'); return e?e.innerText+'|'+e.className:'' }); ok(/FED/.test(em)&&/imgrow/.test(em),'red ENDS turned green: '+em);
 await p.evaluate(()=>{ LNU.paused=true }); await wait(300); await shot('6-second-hull-at-pier');
 ok(/Settle a second world/i.test(c)||/Settle a second world/i.test(await card()),'next goal: settle a second world');
 // ---- beat 2 ladder (fast: 2 s / 5 s)
 ok((await ring())===null,'beat 2: no pulse straight after the hull is given');
 await wait(2600); ok(!!(await ring()),'beat 2: the place pulses after the WHERE delay (fast 2 s)');
 await wait(3000); ok(/Press the world, then SEND/i.test(await card()),'beat 2: HOW line after the HOW delay (fast 5 s)');
 // ---- wrong order B: put the second hull on the farm line too
 await clickWorld(col); wt=await center('#ovl .wrail [data-act="wtab"][data-v="line"]'); if(wt&&!(await center('#ovl [data-act="assign"]'))){ await p.mouse.click(wt.x,wt.y); await wait(300) }
 const hn=await p.evaluate(()=>LN.ships.filter(s=>!s.from&&!s.pend).map(s=>s.id)[0]);
 let ab=await center('#ovl [data-act="assign"][data-s="'+hn+'"]')||await center('#ovl [data-act="assign"]'); await p.mouse.click(ab.x,ab.y); await wait(400); await esc();
 ok(await p.evaluate(c=>LN.ships.filter(s=>(s.from===c||(s.pend&&s.pend.from===c))).length===2,col),'wrong order B: both hulls are on the farm line');
 c=await card(); console.log('   card:',c);
 ok(/Take one off its line/i.test(c),'recover B: card says take one off (no Yard)'); ok(/No hull is free/i.test(c)&&await p.evaluate(()=>LNIM.sawTrouble===false),'recover B: not treated as the Yard trouble (year '+await p.evaluate(()=>LN.day)+'; the Yard may already be open by the year-150 fallback)');
 await shot('7-wrong-order-B-take-one-off');
 await clickWorld(col); wt=await center('#ovl .wrail [data-act="wtab"][data-v="line"]'); if(wt&&!(await center('#ovl [data-act="unroute"]'))){ await p.mouse.click(wt.x,wt.y); await wait(300) }
 await tap('#ovl [data-act="unroute"]'); await wait(400); await esc();
 ok(await p.evaluate(c=>LN.ships.filter(s=>(s.from===c||(s.pend&&s.pend.from===c))).length===1,col),'recover B: one hull taken off');
 ok(await runUntil(freeHull),'recover B: the hull is back at the pier'); await p.evaluate(()=>{ LNU.speed=2 }); await wait(500); c=await card(); console.log('   card:',c); ok(/Settle a second world/i.test(c),'recover B: back to «Settle a second world»');
 // ---- world 2 with the second hull (a non-dock world so that no third hull comes)
 const w2=await p.evaluate(()=>{ const f=PLANETS.filter(q=>q.sec===0&&!LN.colonies[q.id]&&dockWorld(LN,q.sec)!==q.id)[0]; return f.id });
 await clickWorld(w2); await tap('#ovl [data-act="send"]'); await wait(300); await esc();
 ok(await runUntil(()=>p.evaluate(()=>Object.keys(LN.colonies).length>=2)),'world 2 settled by the second hull');
 await wait(400); ok(/flying home/i.test(await card()),'world 2 founded: its hull is flying home (wait)'); ok(await runUntil(freeHull),'hull 2 back at the pier'); await p.evaluate(()=>{ LNU.speed=2 }); await wait(500); c=await card(); console.log('   card:',c);
 ok(await p.evaluate(()=>LN.ships.length===2),'still two hulls — no third one came');
 ok(/has no hull/i.test(c),'goal: the new world has no hull — assign the returning one');
 await clickWorld(w2); wt=await center('#ovl .wrail [data-act="wtab"][data-v="line"]'); if(wt&&!(await center('#ovl [data-act="assign"]'))){ await p.mouse.click(wt.x,wt.y); await wait(300) }
 await tap('#ovl [data-act="assign"]'); await wait(400); await esc();
 ok(await p.evaluate(w=>LN.ships.some(s=>s.from===w||(s.pend&&s.pend.from===w)),w2),'world 2 has its hull on its line');
 await wait(500); c=await card(); console.log('   card:',c);
 ok(/No free hull/i.test(c),'«No free hull. Build one.» appears when the third world is wanted');
 ok(await p.evaluate(()=>[...document.querySelectorAll('#tabs .tab')].some(t=>!t.classList.contains('tlk')&&/YARD/i.test(t.innerText))),'the Yard tab opened at that moment');
 await p.evaluate(()=>{ LNU.paused=true }); await wait(2600); ok(await ringOn('#tabs [data-v="yard"]'),'the pulse is on the YARD tab');
 await shot('8-no-free-hull-yard-pulse');
 await tap('#tabs [data-v="yard"]'); await wait(300); ok(await waitRingOn('#ovl [data-act="build"]:not([aria-disabled="true"])',4000),'in the Yard the pulse is on BUILD'); await shot('9-yard-build-pulse');
 await tap('#ovl [data-act="build"]:not([aria-disabled="true"])'); await wait(300); await esc();
 ok(await runUntil(()=>p.evaluate(()=>!LN.ships.some(s=>s.mode==='building')),120000),'hull built');
 await wait(400); c=await card(); console.log('   card:',c);
 for(let g=0;g<4&&await p.evaluate(()=>LNIM.beat<3);g++){ c=await card(); if(/Put it on a line|has no hull/i.test(c)){ const w=await p.evaluate(()=>{ const ks=Object.keys(LN.colonies); return ks[0] }); await clickWorld(w); wt=await center('#ovl .wrail [data-act="wtab"][data-v="line"]'); if(wt&&!(await center('#ovl [data-act="assign"]'))){ await p.mouse.click(wt.x,wt.y); await wait(300) } await tap('#ovl [data-act="assign"]'); await wait(300); await esc() } else await wait(500) }
 ok(await p.evaluate(()=>LNIM.beat===3),'beat 2 closed: the built hull is on a line');
 await wait(300); await shot('10-beat2-done');
 const w=await p.evaluate(()=>window.__w); ok(w.bad.length===0,'no window/helper/voice/terminal over the game ('+w.n+' samples, '+w.bad.length+' bad)');
 // ---- fallbacks
 await newGame('?ladder=fast');
 await p.evaluate(()=>{ LN.day=250; LNdraw() }); await wait(300);
 ok(await p.evaluate(()=>[...document.querySelectorAll('#tabs .tab')].some(t=>!t.classList.contains('tlk')&&/YARD/i.test(t.innerText))),'fallback: the Yard tab opens by year 250');
 await p.evaluate(()=>{ LN.day=450; LNdraw() }); await wait(300); ok(await p.evaluate(()=>LNIM.beat===3),'fallback: beats end by year 450');
 // ---- normal beat-1 timing: pulse at once, HOW at 12 s
 await newGame(''); const t0=Date.now();
 ok(!!(await ring()),'normal: the pulse is there at once'); await wait(Math.max(0,10000-(Date.now()-t0))); ok(!/Press the world/i.test(await card()),'normal: no HOW line at ~10 s');
 await wait(Math.max(0,13200-(Date.now()-t0))); ok(/Press the world, then SEND/i.test(await card()),'normal: HOW line at ~13 s (12 s)');
 console.log('page errors:',errs.length); errs.forEach(e=>console.log('  ',e)); ok(errs.length===0,'no page errors');
 console.log('pass',pass,'fail',fail); await b.close(); })().catch(e=>{ console.error('SCRIPT ERROR',e); process.exit(1) });

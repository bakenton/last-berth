// Mine-first Beat 1 mockup check: REAL mouse, 1440x900 (+ one 390x844 pass for overflow). Run from the repo root: node design/intro-mock-mine/check.js
const {chromium}=require('playwright'); const path=require('path'), fs=require('fs');
const DIR=__dirname, SH=path.join(DIR,'shots'); fs.mkdirSync(SH,{recursive:true});
const FILE='file://'+path.join(DIR,'intro-mock-mine.html');
const mkLib=require('./lib.js');
let pass=0, fail=0; const ok=(c,m)=>{ if(c){ pass++; console.log('  ok   '+m) } else { fail++; console.log('  FAIL '+m) } };
const MOCK_KEYS=['need','start','ship','send','time','filler','landed','home','line','wait'];
const watchdog=()=>{ window.__w={bad:[],keys:{}}; setInterval(()=>{ const W=window.__w; const k=LNI.big(), h=!!document.querySelector('#helper.on'), v=!!document.querySelector('#voice.on'), g=!!document.querySelector('#tutL.on'), m=LNU.menu&&0; if(k||h||v||g) W.bad.push({k,h,v,g,day:LN.day}); LNAX.log.forEach(l=>{ W.keys[l.key]=l.text }) },100) };
(async()=>{
 const b=await chromium.launch(); const errs=[];
 const run=async(vp,full,speedHold)=>{
  const p=await b.newPage({viewport:vp}); p.on('pageerror',e=>errs.push(String(e))); p.on('console',m=>{ if(m.type()==='error') errs.push('console: '+m.text()) });
  const H=mkLib(p), wait=H.wait, shot=n=>p.screenshot({path:path.join(SH,n+'.png')}), st=()=>p.evaluate(()=>({paused:LNU.paused,sp:LNU.speed,win:LNU.win,day:LN.day,dm:LN.delivered.metal}));
  await H.newGame(FILE); await p.evaluate(watchdog);
  const mine=await p.evaluate(()=>LNMM.mine||PLANETS.filter(q=>q.sec===0&&q.kind==='mine').sort((a,b)=>a.dist-b.dist)[0].id);
  const W='#map .wd[data-p="'+mine+'"] circle[fill="transparent"]';
  if(!full){ // small viewport: screenshots + overflow only
   await wait(5500); await shot('mobile-1-start');
   const ov0=await p.evaluate(()=>({sw:document.documentElement.scrollWidth,iw:innerWidth,bw:document.body.scrollWidth}));
   const pt=await H.worldPt(mine); if(pt){ await p.mouse.click(pt.x,pt.y); await wait(500); await shot('mobile-2-world-open') } else console.log('   (mobile: mine hidden, no window shot)');
   const ov1=await p.evaluate(()=>({sw:document.documentElement.scrollWidth,iw:innerWidth,aw:(document.querySelector('#ovl .win')||{getBoundingClientRect:()=>({right:0})}).getBoundingClientRect().right}));
   console.log('   mobile overflow',JSON.stringify(ov0),JSON.stringify(ov1)); ok(ov0.sw<=ov0.iw&&ov1.sw<=ov1.iw,'390x844: no horizontal page overflow'); await p.close(); return }
  // ---------- step 1: paused, one blinking world, Alexandra's two lines
  const price=await p.evaluate(()=>HULLS[0].metal);
  const c1=await H.card(); console.log('   card:',c1);
  ok(new RegExp('costs '+price+' metal\\. settle a mine\\.','i').test(c1),'step 1: the goal card shows the hull price ('+price+' metal) and the goal');
  ok((await st()).paused&&(await st()).day===0,'step 1: the game starts PAUSED (day 0)');
  ok(await H.waitRingOn(W),'step 1: the ring blinks on the first world (a mine in ring I): '+mine);
  ok(await H.nBlink()===1,'step 1: exactly one blinking target');
  ok(await p.evaluate(m=>PLANETS.find(q=>q.id===m).kind==='mine'&&PLANETS.find(q=>q.id===m).sec===0,mine),'step 1: that world is a mine in sector 0');
  let a=await H.waitAlex(/almost dry/i,3000); ok(/Earth's own mines are almost dry\. We need a new one\./.test(a),'step 1: Alexandra: '+a);
  ok(await p.evaluate(()=>Math.round(LN.earth.metal)===70&&K.EARTH_METAL===1.6),'step 1: Earth starts with 70 metal, own output 1.6');
  ok(await p.evaluate(()=>!document.querySelector('.tab[data-v="yard"]')),'step 1: the Yard tab is closed');
  a=await H.waitAlex(/Start from your first world/,8000); ok(/Start from your first world\./.test(a),'step 1: then Alexandra: '+a);
  ok(await p.evaluate(()=>getComputedStyle(document.getElementById('alexFrame')).display==='none'),'step 1: no second outline besides the blinking ring');
  ok(await H.ringOn(W),'step 1: ring still on the world while she speaks');
  await wait(900); await shot('step-1');
  // ---------- step 2: world panel, the ship blinks, then SEND
  await H.clickWorld(mine); ok((await st()).win===mine,'step 2: the click on the mine opens its panel');
  ok(await H.waitRingOn('#ovl [data-act="who"]'),'step 2: the ship row blinks in the panel'); ok(await H.nBlink()===1,'step 2: one blinking target');
  a=await H.waitAlex(/our ship/i,3000); ok(/This is our ship\./.test(a),'step 2: Alexandra: '+a); ok((await st()).paused,'step 2: time still paused');
  await shot('step-2');
  await H.tap('#ovl [data-act="who"]'); ok(await H.waitRingOn('#ovl [data-act="send"]'),'step 2: after choosing the ship, SEND SETTLERS blinks');
  a=await H.waitAlex(/Send it/i,3000); ok(/Send it with the settlers\./.test(a),'step 2: Alexandra: '+a);
  await shot('step-2b-send'); await H.tap('#ovl [data-act="send"]');
  ok(await p.evaluate(()=>LN.ships.some(s=>s.mode==='transit'&&s.job==='colonize')),'step 2: the ship is sent with settlers'); ok((await st()).paused,'step 2: time still paused after SEND');
  // ---------- step 3: pause / speed controls blink
  ok(await H.waitRingOn('#top .spd'),'step 3: the pause / speed controls blink'); ok(await H.nBlink()===1,'step 3: one blinking target');
  a=await H.waitAlex(/Start time here/,3000); ok(/Start time here\. Adjust speed also here\./.test(a),'step 3: Alexandra: '+a);
  console.log('   card:',await H.card()); await shot('step-3');
  // the player starts time at the DEFAULT speed (2x is the game's default button)
  const defSp=await p.evaluate(()=>LNU.speed); const t0=Date.now(); await H.tap('#top [data-act="spd"][data-v="'+defSp+'"]');
  let s=await st(); ok(!s.paused&&s.win===null,'step 3: time runs and the world panel closed (speed x'+s.sp+')');
  // ---------- step 4: flight
  ok(await H.nBlink()===0,'step 4: nothing blinks right after the start');
  const filler=await H.waitAlex(/Faster time/,9000); ok(/Faster time, faster metal\./.test(filler),'step 4: filler line during the flight: '+filler);
  ok(await H.waitRingOn('#top [data-act="spd"][data-v="4"]',3000),'step 4: the speed control blinks (x4)'); ok(await H.nBlink()===1,'step 4: one blinking target');
  console.log('   card:',await H.card()); await shot('step-4');
  let landedAt=0; for(let i=0;i<400;i++){ if(await p.evaluate(()=>Object.keys(LN.colonies).length>0)){ landedAt=Date.now(); break } await wait(100) }
  const fl=await p.evaluate(()=>LNMM.flight); const wall=(landedAt-t0)/1000;
  console.log('   FLIGHT: default speed x'+defSp+' → '+wall.toFixed(1)+' s wall (page timer: '+(fl.ms/1000).toFixed(1)+' s, '+fl.days+' game years)');
  ok(fl.days>0,'step 4: the ship landed ('+fl.days+' years)');
  // ---------- step 5: landed → ship flies home → mine blinks → assign
  a=await H.waitAlex(/flies home/,3000); ok(/We landed\. The ship flies home first\./.test(a),'step 5: Alexandra at landing: '+a);
  console.log('   card:',await H.card()); await shot('step-5-landed');
  await wait(2500); ok(await p.evaluate(m=>{ const c=LN.colonies[m]; return !!c&&(c.store.metal>0||LN.reserves[m]<LN.reserves[m]+1)&&c.store.metal>0 },mine),'step 5: the mine already produces on its own (metal in its store without any button): '+await p.evaluate(m=>LN.colonies[m].store.metal,mine));
  ok(await H.waitRingOn('#top [data-act="spd"][data-v="4"]',4000),'step 5: while the ship flies home the speed control blinks'); await H.tap('#top [data-act="spd"][data-v="4"]');
  let homeAt=0; for(let i=0;i<400;i++){ if(await p.evaluate(()=>LN.ships.some(s=>s.mode==='idle'&&s.at==='earth'))){ homeAt=1; break } await wait(100) }
  ok(homeAt===1,'step 5: the ship is home'); ok(await H.waitRingOn(W,3000),'step 5: the MINE blinks'); ok(await H.nBlink()===1,'step 5: one blinking target');
  a=await H.waitAlex(/ship is home/,3000); ok(/The ship is home\. Open the mine\./.test(a),'step 5: Alexandra: '+a); console.log('   card:',await H.card()); await shot('step-5');
  await H.clickWorld(mine); ok((await st()).win===mine,'step 5: the mine opens');
  ok(await H.waitRingOn('#ovl [data-act="assign"]'),'step 5: ASSIGN (the existing line action) blinks'); ok(await H.nBlink()===1,'step 5: one blinking target');
  a=await H.waitAlex(/line/i,3000); ok(/Put the ship on a line\. It carries the metal home\./.test(a),'step 5: Alexandra: '+a); await shot('step-5b-assign');
  await H.tap('#ovl [data-act="assign"]'); ok(await p.evaluate(m=>LN.ships.some(s=>(s.from&&s.to)||s.pend||s.lineFor),mine),'step 5: the ship stands on a line (setLine via ASSIGN, no new button)');
  ok((await st()).win===null,'step 5: the panel closes, time runs');
  // ---------- step 6: first metal home
  console.log('   card:',await H.card()); a=await H.waitAlex(/mine works by itself/,3000); ok(/The mine works by itself\. The ship brings the metal\./.test(a),'step 6: Alexandra while waiting: '+a);
  const t6=Date.now(); for(let i=0;i<900;i++){ if(await p.evaluate(()=>LN.delivered.metal>0)) break; await wait(100); if(i===60) await H.tap('#top [data-act="spd"][data-v="4"]').catch(()=>{}) }
  console.log('   line trip to first metal home: '+((Date.now()-t6)/1000).toFixed(1)+' s (x4 after the first 6 s)');
  ok(await p.evaluate(()=>LN.delivered.metal>0),'step 6: first metal delivered to Earth (delivered '+Math.round(await p.evaluate(()=>LN.delivered.metal))+')');
  { let y=false; for(let i=0;i<30&&!y;i++){ y=await p.evaluate(()=>!!document.querySelector('.tab[data-v="yard"]')); if(!y) await wait(100) } ok(y,'step 6: the Yard tab opens after the first metal'); }
  await wait(600); ok(await p.evaluate(()=>document.getElementById('mmEnd').className==='on'&&/beat 1 done/i.test(document.getElementById('mmEnd').innerText)),'step 6: the end card "Beat 1 done"'); await shot('step-6');
  const W2=await p.evaluate(()=>window.__w); ok(W2.bad.length===0,'no old helper / voice / tutorial window / modal at any moment ('+JSON.stringify(W2.bad.slice(0,2))+')');
  const stray=Object.keys(W2.keys).filter(k=>!MOCK_KEYS.includes(k)); ok(stray.length===0,'Alexandra said only mock lines (stray keys: '+stray.join(',')+')');
  ok(!(await p.evaluate(()=>/got it|rations first/i.test(document.body.innerText))),'no GOT IT / "Rations first" text');
  await p.close(); return {wall,fl,defSp} };
 const r=await run({width:1440,height:900},true);
 // the same flight at x1 (measurement only)
 { const p=await b.newPage({viewport:{width:1440,height:900}}); p.on('pageerror',e=>errs.push(String(e))); const H=mkLib(p); await H.newGame(FILE); await H.wait(800);
   const mine=await p.evaluate(()=>PLANETS.filter(q=>q.sec===0&&q.kind==='mine').sort((a,b)=>a.dist-b.dist)[0].id);
   await H.clickWorld(mine); await H.tap('#ovl [data-act="who"]'); await H.tap('#ovl [data-act="send"]'); const t0=Date.now(); await H.tap('#top [data-act="spd"][data-v="1"]');
   for(let i=0;i<700;i++){ if(await p.evaluate(()=>Object.keys(LN.colonies).length>0)) break; await H.wait(100) } const w1=(Date.now()-t0)/1000; console.log('   FLIGHT: speed x1 → '+w1.toFixed(1)+' s wall'); ok(w1>0,'measured x1'); await p.close(); r.w1=w1 }
 await run({width:390,height:844},false);
 ok(errs.length===0,'zero page errors '+(errs.length?JSON.stringify(errs.slice(0,3)):''));
 console.log('\n'+pass+' ok, '+fail+' failed'); await b.close(); process.exit(fail?1:0) })();

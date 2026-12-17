// pw85 — v5.49 (Nikita 10–14.12): PERSONAL FILES and LOSSES are gone; the PATH tab waits for the second ring.
//  The core opens TWO rings at the start (SECTORS.length===2); the helper keeps ring 2 off the chart until its ring2 step (visRings()).
//  «The second ring» is therefore: with the helper — its ring2 step; with the helper skipped the chart shows both rings from year 0 and so does the tab.
//  1  helper on, year 0: six blank slots, no PATH tab; the run moved to year 700, the helper walked to its ring2 step by real presses:
//     the tab is there, the helper points at it (mPath), a real click opens the path screen
//  2  helper skipped (everything open), year 0: the tab is there with the other five
//  3  events that used to raise a personal file (forced words: the date of the Night) and losses (hull written off, depleted, colony failed, hub lost):
//     no PERSONAL FILES / LOSSES button, no window, no red badge, no «new» mark, the clock keeps running
//  4  no strip at the foot of the map at all (a crew word, the ark drive, doomsday, the door): nothing queued, no G.letters, the clock runs
//  5  screenshots 1440×900 in work/playtest/v549/, no page errors
const {chromium}=require(process.env.LB_PLAYWRIGHT||'playwright');
const UI=require('./pw-ui.js');
const path=require('path');
const SHOTS=path.join(process.env.LB_WORK||path.join(__dirname,'..','work'),'playtest','v549');
const out=[]; const ok=(n,c,x)=>out.push((c?'PASS ':'FAIL ')+n+(!c&&x!==undefined?' — '+String(x).slice(0,400):''));
const SEED=309573272;
const tabs=p=>p.evaluate(()=>({n:document.querySelectorAll('#tabs [data-act="tab"]').length,blank:document.querySelectorAll('#tabs .tab.tlk').length,path:!!document.querySelector('#tabs [data-v="path"]'),
  rings:SECTORS.length,vis:(LNI.tut().lock&&!LNI.tut().open.includes('ring2'))?1:SECTORS.length}));
const seen=p=>p.evaluate(()=>{ const t=document.body.innerText;
  return {files:/PERSONAL FILES/i.test(t),loss:/LOSSES/i.test(t),btn:!!document.querySelector('.ltarch,[data-v="letters"],[data-v="loss"]'),
    win:!!document.querySelector('.pfbox,#pfL.full,#pop .lss'),pf:!!LNU.pf,badgeRed:!!document.querySelector('#pfL .bdg'),big:LNI.big(),
    unreadMark:!!document.querySelector('.ltr')} });
const clean=s=>!s.files&&!s.loss&&!s.btn&&!s.win&&!s.pf&&!s.badgeRed&&!s.unreadMark;

async function run(b,vp){
  const p=await UI.newPage(b,{vp}); const U=UI.ui(p);
  const shot=async n=>{ await p.mouse.move(700,60); await p.waitForTimeout(250); await p.screenshot({path:path.join(SHOTS,n+'.png')}) };
  // ---- 1 the helper on: year 0, then its ring2 step
  const q=await UI.newPage(b,{vp}); const Q=UI.ui(q);
  await Q.start(null,undefined,{tut:true}); await Q.menuNew('en'); await q.waitForTimeout(600);
  let t=await tabs(q);
  ok('1: helper on, year 0 — six blank slots, no PATH tab, one ring on the chart', !t.path&&t.n===0&&t.blank===6&&t.vis===1&&t.rings===2, JSON.stringify(t));
  await q.evaluate(()=>{ LNU.tut.q=[]; LNdraw() }); await q.screenshot({path:path.join(SHOTS,'1-helper-year0-no-path.png')});
  await q.evaluate(()=>{ LNU.shiftStop=false; LN.earth.food=1e6; LN.day=700; LNU.tut.q=[]; LN.pauseNow=false; LNdraw() });
  let gotPath=false, pathAt=null, early=false;
  for(let i=0;i<160;i++){ const s=await q.evaluate(()=>{ LNdraw(); return {tut:LNI.tut(),big:LNI.big(),path:!!document.querySelector('#tabs [data-v="path"]'),tx:LNAX.cur?LNAX.cur.text:''} });   // v5.50: the old rules are lines of her box (tut.line is the key of the one she is saying)
    if(s.tut.line==='mPath'&&!s.tut.open.includes('ring2')) early=true;
    if(s.tut.line==='mPath'){ gotPath=true; pathAt=s.tx; break }
    if(!s.tut.open.includes('ring2')&&s.path){ pathAt='EARLY'; break }
    if(s.big) await Q.clear(); else if(s.tut.line){ await q.waitForTimeout(330); await Q.tap('#alex.on').catch(()=>{}) } else { await q.evaluate(()=>{ LNAX.lastExpAt=0 }); await q.waitForTimeout(150) } }   // she speaks once in 10 s: the bot resets that gap and clears each line with a press on her box
  t=await tabs(q);
  ok('1: the helper reached its ring2 step — the PATH tab is there and the helper points at it (mPath)', gotPath&&t.path&&t.vis>=2, JSON.stringify([t,pathAt]));
  ok('1: nothing pointed the player at the PATH tab before it stood there', !early&&pathAt!=='EARLY', pathAt);
  await q.screenshot({path:path.join(SHOTS,'2-helper-ring2-path-tab.png')});
  await Q.tap('#alex.on').catch(()=>{}); await q.waitForTimeout(400);
  for(let i=0;i<6;i++){ const s=await q.evaluate(()=>({tut:LNI.tut(),big:LNI.big()})); if(!s.tut.line&&!s.tut.q.length&&!s.big) break;
    if(s.big) await Q.clear(); else if(s.tut.line) await Q.tap('#alex.on').catch(()=>{}); await q.waitForTimeout(400) }
  await Q.clear(); await q.waitForTimeout(300);
  const pre=await q.evaluate(()=>({win:LNU.win,tab:LNU.tab,big:LNI.big(),msg:LNI.tut().line,top:(()=>{ const e=document.querySelector('#tabs [data-v="path"]'); const r=e.getBoundingClientRect(); const t=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2); return t?(t.id||t.className||t.tagName):null })()}));
  await Q.tap('#tabs [data-act="tab"][data-v="path"]'); await q.waitForTimeout(700);
  ok('1: a real click on it opens the path screen', await q.evaluate(()=>LNU.win==='path'&&!!document.querySelector('#ovl .win.path')), JSON.stringify([pre,await q.evaluate(()=>({win:LNU.win,msg:LNI.tut().line,big:LNI.big()}))]));
  await q.screenshot({path:path.join(SHOTS,'3-path-screen.png')});
  await q.close();
  // ---- 2 helper skipped: everything open, both rings on the chart from year 0 — the tab with the others
  await U.start('en',SEED); await U.pause();
  t=await tabs(p);
  ok('2: helper skipped, year 0 — both rings on the chart, so six tabs with PATH (the other tabs are open too)', t.path&&t.n===6&&t.vis===2&&t.rings===2, JSON.stringify(t));
  await shot('4-skipped-year0');
  // ---- 3 a fresh game: the events that used to raise a file and a loss
  await U.start('en',SEED+1); await U.pause();
  const s0=await seen(p);
  ok('3: before the events — clean', clean(s0), JSON.stringify(s0));
  await p.evaluate(()=>{ const G=LN, pid=Object.keys(G.colonies)[0]; LNU.voiceLast=-1000;
    log(G,'night_dated',{y:G.day+3000}); log(G,'ship_written_off',{n:77,c:4}); log(G,'depleted',{p:pid}); log(G,'colony_failed',{n:5,p:pid});
    log(G,'hub_lost',{p:pid}); LN.pauseNow=true; LNdraw() });
  await p.waitForTimeout(400);
  const d0=await p.evaluate(()=>LN.day);
  await U.play(2); await p.waitForTimeout(1800);
  const d1=await p.evaluate(()=>({day:LN.day,paused:LNU.paused,halted:LNI.halted()}));
  const s1=await seen(p);
  ok('3: after the events — no button, no window, no badge, no «new» mark', clean(s1), JSON.stringify(s1));
  ok('3: the clock runs on (day advances, not paused, not halted)', d1.day>d0&&!d1.paused&&!d1.halted, JSON.stringify([d0,d1]));
  await shot('3-after-events');
  await U.pause();
  // ---- 4 v5.49 (Nikita 14.12: «delete strips too»): no strip at the foot of the map, not even a forced word; the journal keeps the line
  const strip=await p.evaluate(()=>{ log(LN,'colony_failed',{n:6,p:Object.keys(LN.colonies)[0]}); LN.night=LN.day+500; LN.nightSeen=true; log(LN,'ark_drive',{g:3,w:60,y:LN.night}); log(LN,'doomsday',{n:900,b:600,h:1000}); log(LN,'door_opened',{y:LN.night,n:10,r:'VII',d:20}); LNdraw();
    return {strip:!!document.querySelector('.ltr'),txt:(document.getElementById('pfL')||{innerText:''}).innerText.trim(),letters:!!LN.letters,big:LNI.big()} });
  ok('4: after a crew word, the ark drive, doomsday and the door — no strip, nothing queued, no G.letters', !strip.strip&&!strip.txt&&!strip.letters, JSON.stringify(strip));
  for(let i=0;i<4&&await p.evaluate(()=>LNI.big()==='note');i++) await U.tap('[data-act="noteok"]');
  await U.play(2); await p.waitForTimeout(1200); await U.pause();
  ok('4: a second later — still none, the clock ran on', !(await p.$('.ltr'))&&!(await p.evaluate(()=>LN.letters)), '');
  await shot('4-no-strip');
  ok('5: no page errors', !p.errs.length, p.errs.join(' | '));
  await p.close() }

(async()=>{ try{
  require('fs').mkdirSync(SHOTS,{recursive:true});
  const b=await chromium.launch({executablePath:process.env.LB_CHROMIUM||undefined,args:['--use-angle=d3d11']});
  await run(b,{width:1440,height:900});
  await b.close();
}catch(e){ ok('scenario ran', false, e&&e.stack||e) }
console.log(out.join('\n')); if(out.some(l=>l.startsWith('FAIL'))) process.exit(1) })();

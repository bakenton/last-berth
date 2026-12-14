// pw85 — v5.49 (Nikita 10–14.12): PERSONAL FILES and LOSSES are gone; the PATH tab waits for the first ring the player charts.
//  1  year 0: five tabs, the last slot is blank (.tlk), no PATH tab — with the helper skipped and with the helper on
//  2  ring 3 charted with the real button (#ringbtn): the PATH tab is there and opens the path screen
//  3  events that used to raise a personal file (forced words: the date of the Night) and losses (hull written off, depleted, colony failed):
//     no PERSONAL FILES / LOSSES button, no window, no red badge, no «new» mark, the clock keeps running
//  4  a quiet word is still a strip at the foot of the map; a press opens it, a second puts it away; no archive
//  5  screenshots 1440×900 in work/playtest/v549/, no page errors
const {chromium}=require(process.env.LB_PLAYWRIGHT||'playwright');
const UI=require('./pw-ui.js');
const path=require('path');
const SHOTS=path.join(process.env.LB_WORK||path.join(__dirname,'..','work'),'playtest','v549');
const out=[]; const ok=(n,c,x)=>out.push((c?'PASS ':'FAIL ')+n+(!c&&x!==undefined?' — '+String(x).slice(0,400):''));
const SEED=309573272;
const tabs=p=>p.evaluate(()=>({n:document.querySelectorAll('#tabs [data-act="tab"]').length,path:!!document.querySelector('#tabs [data-v="path"]'),
  last:(document.querySelector('#tabs').lastElementChild||{}).className||'',rings:SECTORS.length}));
const seen=p=>p.evaluate(()=>{ const t=document.body.innerText;
  return {files:/PERSONAL FILES/i.test(t),loss:/LOSSES/i.test(t),btn:!!document.querySelector('.ltarch,[data-v="letters"],[data-v="loss"]'),
    win:!!document.querySelector('.pfbox,#pfL.full,#pop .lss'),pf:!!LNU.pf,badgeRed:!!document.querySelector('#pfL .bdg'),big:LNI.big(),
    unreadMark:!!document.querySelector('.ltr.unread')} });
const clean=s=>!s.files&&!s.loss&&!s.btn&&!s.win&&!s.pf&&!s.badgeRed&&!s.unreadMark;

async function run(b,vp){
  const p=await UI.newPage(b,{vp}); const U=UI.ui(p);
  const shot=async n=>{ await p.mouse.move(700,60); await p.waitForTimeout(250); await p.screenshot({path:path.join(SHOTS,n+'.png')}) };
  // ---- 1 year 0, helper skipped
  await U.start('en',SEED); await U.pause();
  let t=await tabs(p);
  ok('1: helper skipped, year 0 — five tabs, no PATH, the last slot blank', t.n===5&&!t.path&&/tlk/.test(t.last)&&t.rings===2, JSON.stringify(t));
  await shot('1-year0-no-path');
  // ---- 1b helper on
  const q=await UI.newPage(b,{vp}); const V=UI.ui(q);
  await V.start(null,undefined,{tut:true}); await V.menuNew('en'); await q.waitForTimeout(600);
  t=await tabs(q);
  ok('1: helper on, year 0 — no PATH tab', !t.path&&t.n<=5, JSON.stringify(t));
  await q.screenshot({path:path.join(SHOTS,'1b-helper-year0.png')}); await q.close();
  // ---- 2 chart ring 3 with the real button
  // six settled worlds by the game's own landing (as pw84), then the resources: the survey asks for both
  await p.evaluate(()=>{ GOD.maxAll();
    const ids=PLANETS.filter(x=>!LN.colonies[x.id]&&x.sec<=1).sort((a,b)=>a.dist-b.dist).slice(0,7).map(x=>x.id);
    ids.forEach(k=>{ LNU.win=k; GOD.settle(); LNU.win=null });
    for(let i=0;i<6000&&Object.keys(LN.colonies).length<6;i++){ tick(LN); LN.pauseNow=false }
    LN.earth.metal=LN.earth.food=LN.earth.fuel=90000; LN.earth.people=Math.max(LN.earth.people,3000); LNU.notes=[]; LNdraw() }); await p.waitForTimeout(500);
  await U.clear();
  const sb='#ringbtn [data-act="survey"]';
  ok('2: the survey button stands on the chart', await p.isVisible(sb), await p.evaluate(()=>document.getElementById('ringbtn').innerText));
  await U.tap(sb); await p.waitForTimeout(500);
  t=await tabs(p); const dbg=await p.evaluate(()=>({toast:document.getElementById('toasts').innerText,btn:document.getElementById('ringbtn').innerText,why:(document.querySelector('#ringbtn [data-act="survey"]')||{}).dataset,sv:canSurvey(LN),dis:(document.querySelector('#ringbtn [data-act="survey"]')||{}).className}));
  ok('2: ring 3 charted — the PATH tab is there (6 tabs)', t.rings>=3&&t.path&&t.n===6, JSON.stringify([t,dbg]));
  await U.clear();
  await U.tap('#tabs [data-act="tab"][data-v="path"]'); await p.waitForTimeout(600);
  ok('2: a click on it opens the path screen', await p.evaluate(()=>LNU.win==='path'&&!!document.querySelector('#ovl .win.path')));
  await shot('2-path-tab-open');
  await U.tap('#tabs [data-act="tab"][data-v="path"]'); await p.waitForTimeout(200);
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
  // ---- 4 strips stay
  const strip=await p.evaluate(()=>{ LNU.voiceLast=-1000; log(LN,'colony_failed',{n:6,p:Object.keys(LN.colonies)[0]}); LNdraw(); return !!document.querySelector('#pfL.low .ltr') });
  ok('4: a crew word is a strip at the foot of the map', strip);
  await p.waitForTimeout(200); await shot('4-strip');
  const cnt=()=>p.evaluate(()=>document.querySelectorAll('#pfL .ltr').length);
  const n0=await cnt();
  await U.tap('#pfL .ltr'); await p.waitForTimeout(200);
  ok('4: a press opens it, no archive button beside it', await p.isVisible('#pfL .ltr.open')&&!(await p.$('#pfL .ltarch')));
  await shot('4-strip-open');
  await U.tap('#pfL .ltr.open'); await p.waitForTimeout(200);
  ok('4: a second press puts it away', (await cnt())===n0-1&&!(await p.$('#pfL .ltr.open')), n0+' → '+await cnt());
  ok('5: no page errors', !p.errs.length, p.errs.join(' | '));
  await p.close() }

(async()=>{ try{
  require('fs').mkdirSync(SHOTS,{recursive:true});
  const b=await chromium.launch({executablePath:process.env.LB_CHROMIUM||undefined,args:['--use-angle=d3d11']});
  await run(b,{width:1440,height:900});
  await b.close();
}catch(e){ ok('scenario ran', false, e&&e.stack||e) }
console.log(out.join('\n')); if(out.some(l=>l.startsWith('FAIL'))) process.exit(1) })();

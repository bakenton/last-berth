// pw88 — v5.51 NO NIGHT: the ark program (design/NO-NIGHT.md). Real mouse, 1440×900, desktop only.
//  1  start: nothing about the end in the top bar; no «night» anywhere on screen
//  2  the third ring: the ark program opens, the message «Your empire is big enough…» is ON SCREEN (a window), then the top bar says ARK PROGRAM and the ark's level
//  3  the door: «This cannot be undone.» and what follows, the hold, then LAUNCH IN 500 (years left = G.night − G.day)
//  4  early launch, colonies alive: the warning with the number of people who stay, the hold; the end screen says «launched early», how early, and who stayed (not «on schedule»)
//  5  the basic ark: the end screen reads as an ark that carried people (not nothing)
//  6  the normal launch on the countdown: a launch line, no «Night»
//  7  Alexandra (the helper on, after the beats): the ark program (ring 3), the door, the countdown, the launch row, a ring going dark — once each, in her list; the three events silent since v5.49
//  8  a scan of everything on screen (text, aria-labels, titles) for /\bnight\b/i at every point
// Screenshots: work/playtest/v551/. Run alone: node tools/pw88.js
const {chromium}=require(process.env.LB_PLAYWRIGHT||'playwright');
const path=require('path'), fs=require('fs'), UI=require('./pw-ui.js');
const SH=path.join(UI.WORK,'playtest','v551'); fs.mkdirSync(SH,{recursive:true});
const out=[]; const ok=(n,c,x)=>out.push((c?'PASS ':'FAIL ')+n+(!c&&x!==undefined?' — '+String(x).slice(0,400):''));
const SEED=309573272;
const txt=(p,sel)=>p.evaluate(s=>{ const e=document.querySelector(s); return e?e.innerText.replace(/\s+/g,' ').trim():null },sel);
// everything the player can read: the visible text plus the labels and tooltips
const readable=p=>p.evaluate(()=>{ const a=[document.body.innerText]; document.querySelectorAll('[aria-label],[title],[data-why]').forEach(e=>{ a.push(e.getAttribute('aria-label')||'',e.getAttribute('title')||'') }); return a.join(' | ') });
const quiet=p=>p.evaluate(()=>{ LNU.gifts=[]; LNU.notes=[]; document.getElementById('toasts').innerHTML=''; LNdraw() });

async function run(b){
  const p=await UI.newPage(b,{vp:{width:1440,height:900}}); const U=UI.ui(p);
  const shot=async n=>{ await p.mouse.move(700,300); await p.waitForTimeout(150); await p.screenshot({path:path.join(SH,n+'.png')}) };
  const scan=async w=>{ const t=await readable(p); const m=/\bnight\b/i.exec(t); ok('8: no «night» on screen — '+w, !m, m&&t.slice(Math.max(0,m.index-80),m.index+80)) };
  const top=()=>txt(p,'#top');
  const toArk=async()=>{ await p.evaluate(()=>{ LNU.win='ark'; LNdraw() }); await p.waitForTimeout(250) };
  // ---- 1 start
  await U.start('en',SEED); await U.pause(); await quiet(p);
  let t=await top();
  ok('1: the top bar at the start says nothing about the end', !/ark program|launch|night|dark/i.test(t||'')&&!(await p.$('#top .night')), t);
  await shot('1-start'); await scan('start');
  await p.evaluate(()=>{ LNU.win='earth'; LNdraw() }); await p.waitForTimeout(200);
  ok('1: the Earth window has no end row at the start', !/launch|ark program/i.test(await txt(p,'#ovl')||''), await txt(p,'#ovl'));
  await p.evaluate(()=>{ LNU.help='earth'; LNdraw() }); await p.waitForTimeout(150);
  ok('1: the Earth help sheet has no end line at the start', !/Launch —/.test(await txt(p,'#hsheet')||''), await txt(p,'#hsheet'));
  await scan('start, Earth help'); await p.evaluate(()=>{ LNU.help=null; LNU.win=null; LNdraw() });
  // every text row of the build (the terminal, the journal, the voices, the help pages…): no «night» in any English line
  const rows=JSON.parse(fs.readFileSync(path.join(UI.WORK,'page.html'),'utf8').match(/<script type="application\/json" id="lb-texts"[^>]*>([\s\S]*?)<\/script>/)[1]);
  const bad=rows.filter(r=>/\bnights?\b/i.test(r[2]||'')).map(r=>r[0]+'.'+r[1]);
  ok('8: no English text row of the build says «night» ('+rows.length+' rows)', !bad.length, bad.join(' '));
  const tm=rows.filter(r=>r[0]==='UI'&&/^tm_p2[56]$/.test(r[1])).map(r=>r[2]).join(' / ');
  ok('1: the opening terminal speaks of the galaxy and the ark program', /GALAXY/.test(tm)&&/ARK PROGRAM/.test(tm), tm);

  // ---- 2 the third ring
  await U.start('en',SEED+1); await U.pause(); await quiet(p);
  await p.evaluate(()=>{ while(SECTORS.length<K.NIGHT_TRIGGER_SECTORS) openSector(LN); LNdraw() });
  ok('2: before the next year the ark program is not open', await p.evaluate(()=>!LN.arkOpen));
  await U.play(4);
  for(let i=0;i<40&&!(await p.evaluate(()=>LN.arkOpen&&LNI.big()==='night'));i++) await p.waitForTimeout(150);
  const msg=await txt(p,'#noteL');
  ok('2: the message is on screen in a window: «Your empire is big enough… Build the ark.»', /Your empire is big enough/.test(msg||'')&&/Build the ark/.test(msg||'')&&/Ark program/i.test(msg||''), msg);
  await shot('2-ring3-message'); await scan('ark open, the message');
  await U.tap('#noteL [data-act="nightok"]'); await U.pause(); await quiet(p);
  t=await top();
  ok('2: the top bar says ARK PROGRAM and the ark level', /ARK PROGRAM\s*0\s*ARK LEVEL/i.test(t||''), t);
  await shot('2-ring3-topbar'); await scan('ark open, the game');
  await p.evaluate(()=>{ LNU.pop='night'; LNdraw() }); await p.waitForTimeout(200);
  ok('2: the card under the tile speaks of the program, not of a night', /ark program/i.test(await txt(p,'#pop')||'')&&/not set yet/.test(await txt(p,'#pop')||''), await txt(p,'#pop'));
  await scan('the ark-program card'); await p.evaluate(()=>{ LNU.pop=null; LNdraw() });
  await p.evaluate(()=>{ LNU.win='goals'; LNdraw() }); await p.waitForTimeout(200); await scan('the goals journal'); await p.evaluate(()=>{ LNU.win=null; LNdraw() });
  await toArk(); await scan('the ark window, before the door');
  ok('2: the ark window has no launch row before the door', !(await p.$('#leaverow')));
  await p.evaluate(()=>{ LNU.win=null; LNdraw() });

  // ---- 3 the door
  await p.evaluate(()=>{ while(SECTORS.length<K.RING_LAST) openSector(LN); LNU.tab=null; LNdraw() }); await U.clear();
  await p.evaluate(()=>{ LNU.win='door'; LNdraw() }); await p.waitForTimeout(250);
  const dw=await txt(p,'#ovl');
  ok('3: before the door: «This cannot be undone.», the launch year, 500 years, the rings go dark from the edge in', /This cannot be undone\./i.test(dw||'')&&/500 years from today/.test(dw||'')&&/from the edge in/.test(dw||'')&&/Hold to open the door/i.test(dw||''), dw);
  await shot('3-door'); await scan('the door window');
  await U.hold('#doorhold',400); ok('3: a short press does not open the door', await p.evaluate(()=>!LN.night));
  await U.hold('#doorhold',2400); await p.waitForTimeout(300); await U.clear();
  const dd=await p.evaluate(()=>({n:LN.night,d:LN.day,door:!!LN.door}));
  ok('3: held — the door is open, 500 years', dd.door&&dd.n-dd.d===500, JSON.stringify(dd));
  await U.pause(); await quiet(p); t=await top();
  ok('3: the top bar says LAUNCH IN 500 and the year', /LAUNCH IN\s*500\s*year\s*\d+/i.test(t||''), t);
  await shot('3-launch-in'); await scan('the door open');
  await p.evaluate(()=>{ LNU.win='goals'; LNdraw() }); await p.waitForTimeout(200); await scan('the goals journal after the door'); await p.evaluate(()=>{ LNU.win=null; LNdraw() });

  // ---- 4 early launch with colonies alive
  await p.evaluate(()=>{ GOD.maxAll();
    const free=PLANETS.filter(x=>!LN.colonies[x.id]&&x.sec<=1).sort((a,b)=>a.dist-b.dist);
    const ids=free.filter(x=>x.kind!=='works').slice(0,2).map(x=>x.id); window.__ids=ids;
    ids.forEach(k=>{ LNU.win=k; GOD.settle(); LNU.win=null }); });
  await p.evaluate(()=>{ for(let i=0;i<4000&&!window.__ids.every(k=>LN.colonies[k]);i++){ tick(LN); LN.pauseNow=false } window.__ids.forEach(k=>{ if(LN.colonies[k]) LN.colonies[k].pop=Math.max(LN.colonies[k].pop,40) }); LN.night=LN.day+300; LNdraw() });
  await quiet(p); await U.clear(); await toArk();
  const row=await txt(p,'#leaverow'), lost=await p.evaluate(()=>{ const c=leaveCost(LN); return c.people+c.crews });
  ok('4: the launch row: the ark launches in 300 years, the hold', /The ark launches in 300 years\./.test(row||'')&&/Hold to launch now/i.test(row||''), row);
  ok('4: colonies alive — the warning with the number «N people stay behind and are lost.»', lost>0&&new RegExp(String(lost).replace(/(\d)(?=(\d{3})+$)/g,'$1\\s?')+' people stay behind and are lost\\.').test(row||''), row+' | '+lost);
  ok('4: the button is not disabled (a hold, not a refusal)', await p.evaluate(()=>document.querySelector('#leaverow [data-hold]').getAttribute('aria-disabled')!=='true'));
  await shot('4-launch-warning'); await scan('the ark window with the launch row and the warning');
  await U.hold('#leaverow [data-hold]',250); ok('4: a short press does nothing', await p.evaluate(()=>!LN.over));
  const early=await p.evaluate(()=>LN.night-LN.day);
  await U.hold('#leaverow [data-hold]',1500); await p.waitForTimeout(400);
  let end=await txt(p,'#noteL');
  const st=await p.evaluate(()=>({over:LN.over,early:LN.leftEarly,lost:LN.stats.lostLeave,basic:!!LN.basic,b:LN.boarded}));
  ok('4: held — the run is over, early by the years left', st.over==='night'&&st.early>=early-1&&st.early<=early, JSON.stringify([st,early]));
  ok('4: the end screen says it launched early, how many years, who stayed — not «on schedule»', /Launched early\s*\d+ years/.test(end||'')&&/stayed behind/.test(end||'')&&/Lost to the early launch/.test(end||'')&&!/on schedule/i.test(end||''), end);
  await shot('4-end-early'); await scan('the end screen, early');

  // ---- 5 the basic ark (no ark ready at the end)
  await U.start('en',SEED+2); await U.pause(); await quiet(p);
  await p.evaluate(()=>{ LN.arkOpen=1; LN.nightSeen=true; LN.arkMark=3; LN.driveLvl=0; LN.night=LN.day+60; LNdraw() }); await U.clear(); await toArk();
  await U.hold('#leaverow [data-hold]',1500); await p.waitForTimeout(400);
  end=await txt(p,'#noteL'); const bs=await p.evaluate(()=>({basic:!!LN.basic,b:LN.boarded,w:LN.souls,over:LN.over}));
  ok('5: the end screen: a basic ark that carried N people (not nothing)', bs.basic&&bs.b>0&&new RegExp('basic ark sailed with '+String(bs.b).replace(/(\d)(?=(\d{3})+$)/g,'$1\\s?')+' aboard','i').test(end||'')&&/Basic ark\s*level 1/i.test(end||'')&&!/nobody|nothing/i.test(end||''), end+' '+JSON.stringify(bs));
  await shot('5-end-basic'); await scan('the end screen, basic ark');
  // the same by the countdown itself (no hold): the basic ark leaves on the day
  await U.start('en',SEED+3); await U.pause(); await quiet(p);
  await p.evaluate(()=>{ LN.arkOpen=1; LN.nightSeen=true; LN.arkMark=3; LN.driveLvl=0; LN.night=LN.day+2; LN.earth.food=1e6; LNdraw() }); await U.clear();
  await U.play(4); for(let i=0;i<60&&!(await p.evaluate(()=>LN.over));i++){ await U.clear(); await p.waitForTimeout(250) }
  end=await txt(p,'#noteL');
  ok('5: on the countdown: the basic ark launched with people aboard, and no «early»', await p.evaluate(()=>LN.over==='night'&&LN.basic&&LN.boarded>0)&&!/early/i.test(end||''), end);

  // ---- 6 the normal launch on the countdown
  await U.start('en',SEED+4); await U.pause(); await quiet(p);
  await p.evaluate(()=>{ const E=LN.earth; E.people=900; E.metal=1e5; E.parts=1e5; E.fuel=1e5; E.food=1e6; LN.arkOpen=1; LN.nightSeen=true; LN.arkMark=0; LN.driveLvl=0; LN.hackGate=false; arkBuy(LN,1); LN.night=LN.day+3; LNdraw() }); await U.clear();
  await U.play(4); for(let i=0;i<60&&!(await p.evaluate(()=>LN.over));i++){ await U.clear(); await p.waitForTimeout(250) }
  end=await txt(p,'#noteL'); const nl=await p.evaluate(()=>({over:LN.over,basic:!!LN.basic,b:LN.boarded,early:LN.leftEarly||0,ready:arkReady(LN)}));
  ok('6: the countdown ends the run with the ark that was built', nl.over==='night'&&!nl.basic&&nl.b>0&&nl.early===0&&nl.ready, JSON.stringify(nl));
  ok('6: the end screen: «The launch», aboard, a launch line — no Night, no «on schedule», no «early»', /The launch/i.test(end||'')&&/aboard/i.test(end||'')&&/The ark launched\./i.test(end||'')&&!/on schedule|early/i.test(end||''), end);
  await shot('6-end-launch'); await scan('the end screen, the launch');
  ok('9: no page errors', !p.errs.length, p.errs.join(' | '));
  await p.close() }

// ---- 7 Alexandra
async function alex(b){
  const p=await UI.newPage(b,{vp:{width:1440,height:900}}); const U=UI.ui(p);
  const shot=async n=>{ await p.mouse.move(700,300); await p.waitForTimeout(150); await p.screenshot({path:path.join(SH,n+'.png')}) };
  const next=()=>p.evaluate(()=>{ LNAX.cur=null; LNAX.lastExpAt=0; LNdraw() });
  const said=async re=>{ for(let i=0;i<120;i++){ const a=await p.evaluate(()=>{ const e=document.querySelector('#alex.on .vtx'); return e?e.innerText:'' }); if(re.test(a)) return a;
    if(a&&i%6===5) await next();   // another of her lines (the older steps wait in the same queue) is cleared: the one asked for comes next
    await p.waitForTimeout(150) } return null };
  await U.start('en',SEED+5); await U.pause(); await quiet(p);
  // the helper on, after the beats, everything the steps before the ark program opened already told
  await p.evaluate(()=>{ const t=LNU.tut; t.help=true; t.lock=false; LNIM.beat=3; t.step=10; t.q=[]; LNAX.on=true; LNAX.heard={}; LNAX.said2=[]; LNdraw() });
  await p.evaluate(()=>{ while(SECTORS.length<K.NIGHT_TRIGGER_SECTORS) openSector(LN); LNdraw() });
  await U.play(4);
  for(let i=0;i<40&&!(await p.evaluate(()=>LN.arkOpen&&LNI.big()==='night'));i++) await p.waitForTimeout(150);
  await U.tap('#noteL [data-act="nightok"]'); await U.pause();
  let a=await said(/galaxy is dying/i);
  ok('7: ring 3 — Alexandra says once why: the galaxy is dying (the ark program)', !!a, a);
  await shot('7-alex-ark-program');
  await next(); await p.evaluate(()=>{ while(SECTORS.length<K.RING_LAST) openSector(LN); LNU.tab=null; LNU.win=null; LNdraw() }); await U.clear();
  a=await said(/cannot be undone/i); ok('7: the door becomes available — she says it cannot be undone and why', !!a, a); await shot('7-alex-door');
  await next(); await p.evaluate(()=>{ LNU.win='door'; LNdraw() }); await p.waitForTimeout(250);
  await U.hold('#doorhold',2400); await p.waitForTimeout(300); await U.clear(); await U.pause();
  ok('7: the door is open', await p.evaluate(()=>!!LN.night));
  await next(); a=await said(/years until the ark leaves/i); ok('7: after the door — the countdown explained', !!a, a); await shot('7-alex-countdown');
  await next(); await p.evaluate(()=>{ LNU.win='ark'; LNdraw() }); await p.waitForTimeout(250);
  a=await said(/Holding LAUNCH/i); ok('7: the launch row first on screen — she explains the early launch', !!a, a); await shot('7-alex-launch');
  await next(); await p.evaluate(()=>{ LNU.win=null; LNdraw() });
  // a ring going dark: the first warning
  await p.evaluate(()=>{ const d=LN.door.dark[SECTORS.length-1]; LN.day=d-K.DARK_WARN-1; for(let i=0;i<3;i++){ tick(LN); LN.pauseNow=false } LNdraw() }); await U.clear();
  ok('7: the core warned of a ring going dark', await p.evaluate(()=>LN.log.some(e=>e.code==='ring_dark_near')));
  a=await said(/goes dark on the year/i); ok('7: the first ring warning — she says each ring goes dark on its year', !!a, a); await shot('7-alex-dark');
  // the three events silent since v5.49
  await next(); await p.evaluate(()=>{ log(LN,'ark_drive',{g:3,w:50,y:LN.night}); LNdraw() }); a=await said(/Generation \w+ drive is done/); ok('7: ark_drive — a line of hers on screen', !!a, a);
  await next(); await p.evaluate(()=>{ log(LN,'doomsday',{n:100,b:10,h:50}); LNdraw() }); a=await said(/100 years to launch/); ok('7: doomsday — a line of hers on screen', !!a, a);
  await next(); const sid=await p.evaluate(()=>{ const s=LN.ships.find(x=>x.mode!=='dead'); LN.night=LN.day+2; s.total=Math.max(s.total||0,50); log(LN,'launch_colony',{n:s.id,p:'x',people:5}); LNdraw(); return s.id });
  a=await said(/cannot be back before the launch/); ok('7: last_flight — a line of hers on screen', !!a, a); await shot('7-alex-last-flight');
  // the list «What Alexandra said»
  const titles=await p.evaluate(()=>LNAX.said2.map(x=>x.title));
  ok('7: once each, with titles for the ≡ list: the ark program, the door, the countdown, launching early, the rings', ['The ark program','The door','The countdown','Launching early','The rings go dark'].every(x=>titles.filter(y=>y===x).length===1), JSON.stringify(titles));
  await p.evaluate(()=>{ LNU.pop='alexsaid'; LNdraw() }); await p.waitForTimeout(250);
  ok('7: the ≡ list shows them', /The ark program/i.test(await txt(p,'#pop')||'')&&/Launching early/i.test(await txt(p,'#pop')||''), await txt(p,'#pop'));
  await shot('7-alex-list');
  const t7=await readable(p); ok('8: no «night» in her lines and list', !/\bnight\b/i.test(t7+' '+(await p.evaluate(()=>LNAX.log.map(x=>x.text).join(' | ')))));
  // helper off: nothing is said (and nothing is spent)
  await U.start('en',SEED+6); await U.pause(); await quiet(p);   // the scenarios' helper is off (LNtut.off)
  await p.evaluate(()=>{ while(SECTORS.length<K.NIGHT_TRIGGER_SECTORS) openSector(LN); LNdraw() }); await U.play(4);
  for(let i=0;i<40&&!(await p.evaluate(()=>LN.arkOpen&&LNI.big()==='night'));i++) await p.waitForTimeout(150);
  await U.tap('#noteL [data-act="nightok"]'); await p.waitForTimeout(1500);
  ok('7: the helper off — she says nothing, the window is the message', !(await p.isVisible('#alex.on')));
  ok('9: no page errors', !p.errs.length, p.errs.join(' | '));
  await p.close() }

(async()=>{ try{
  const b=await chromium.launch({executablePath:process.env.LB_CHROMIUM||undefined});
  await run(b); await alex(b);
  await b.close();
}catch(e){ ok('scenario ran', false, e&&e.stack||e) }
console.log(out.join('\n')); if(out.some(l=>l.startsWith('FAIL'))) process.exit(1) })();

// pw83 — v5.47, the PATH screen and the expansion ship (Nikita 30.11: the mock-up G2c). Real mouse, 1440×900.
//  1  year 0: the last tab is PATH and opens by the mouse; two goal boxes, the third box, no ship column
//  2  no resource amounts in the goal boxes; no «ark», «escape», «Night» on the screen
//  3  the gifts shown are what the core would pay (mileRingDue, mileGenDue, K.MILE_GEN_HULLS); a resource not met is not shown
//  4  the state line names what is missing; TO TECH opens Tech
//  5  a running programme: a bar, no numbers
//  6  the generation reached: its box done, 1 / 2
//  7  ring III charted: the tab is HYPERION with its flag, one plate; the pair grows in once, a redraw does not restart it, a press skips it
//  8  TO THE SHIP opens the ark window, BACK returns; HELM's word gives way to the hive, the flag is gone
//  9  the growth ends by itself and never plays again; a ring that must come first is marked
// 10  opened by the year (two rings): the message does not claim three rings
// 11  screenshots at 1440×900 and 1920×1080 (work/playtest/path-v547/), no page errors
const {chromium}=require(process.env.LB_PLAYWRIGHT||'playwright');
const UI=require('./pw-ui.js');
const path=require('path');
const SHOTS=path.join(process.env.LB_WORK||path.join(__dirname,'..','work'),'playtest','path-v547');
const out=[]; const ok=(n,c,x)=>out.push((c?'PASS ':'FAIL ')+n+(!c&&x!==undefined?' — '+String(x).slice(0,300):''));
const SEED=309573272, TAB='#tabs [data-act="tab"][data-v="path"]';

const tab=p=>p.evaluate(()=>{ const e=document.querySelector('#tabs [data-v="path"]'); if(!e) return null;
  return {label:e.querySelector('span').innerText.trim(),last:e===document.querySelector('#tabs').lastElementChild,flag:!!e.querySelector('.bdg'),title:e.getAttribute('title')||''} });
// everything the screen says, box by box
const screen=p=>p.evaluate(()=>{ const q=s=>document.querySelector('#ovl '+s), tx=e=>e?e.innerText.replace(/\s+/g,' ').trim():'';
  const card=k=>{ const c=q('.pa-card[data-card="'+k+'"]'); if(!c) return null; const bare=c.cloneNode(true); bare.querySelectorAll('.pa-gives,.pa-nd').forEach(e=>e.remove());
    return {cls:c.className,text:tx(c),bare:bare.textContent,needs:[...c.querySelectorAll('.pa-nd li')].map(e=>e.dataset.need),
      gifts:Object.fromEntries([...c.querySelectorAll('.pa-gf')].map(e=>[e.dataset.g,+e.dataset.n])),state:tx(c.querySelector('.pa-state')),stateDigits:/\d/.test(tx(c.querySelector('.pa-state'))),
      bar:!!c.querySelector('.pa-bar u'),barW:c.querySelector('.pa-bar u')?c.querySelector('.pa-bar u').style.width:'',go:!!c.querySelector('[data-act="totech"]'),tick:!!c.querySelector('.pa-tick')} };
  const w=q('.win.path'); if(!w) return null;
  return {all:w.innerText.replace(/\s+/g,' '),stages:[...w.querySelectorAll('.pa-where [data-stage]')].map(e=>tx(e)),ring:card('ring'),gen:card('gen'),
    third:{text:tx(q('.pa-third')),dial:q('.pa-dial text')?q('.pa-dial text').textContent:'',tiles:Object.fromEntries([...w.querySelectorAll('.pa-tile')].map(e=>[e.dataset.pay,+e.dataset.n]))},
    ship:tx(q('.pa-ship')),msg:tx(q('.pa-msg')),toShip:!!q('[data-act="toship"]'),link:tx(q('.pa-brk em')),trail:tx(q('.pa-trail')),
    clipped:[...w.querySelectorAll('.pa-card,.pa-third,.pa-ship,.pa-msg')].filter(e=>e.scrollHeight>e.clientHeight+1).map(e=>e.className),
    scroll:(()=>{ const b=w.querySelector('.bd'); return b.scrollHeight-b.clientHeight })()} });
// what the core would pay, as the screen should show it
const due=(p,r,g)=>p.evaluate(([r,g])=>{ const clean=o=>Object.fromEntries(Object.entries(o).filter(([k,v])=>v>0));
  const ring=clean(mileRingDue(LN,r-1)), gen=Object.assign(clean(mileGenDue(LN,g-2)),{hull:K.MILE_GEN_HULLS});
  const sum={}; [ring,gen].forEach(o=>Object.entries(o).forEach(([k,v])=>sum[k]=(sum[k]||0)+v)); return {ring,gen,sum} },[r,g]);
const same=(a,b)=>JSON.stringify(Object.keys(a).sort().map(k=>[k,a[k]]))===JSON.stringify(Object.keys(b).sort().map(k=>[k,b[k]]));
const open=async(p,U)=>{ await U.clear(); if(await p.evaluate(()=>LNU.win!=='path')) await U.tap(TAB); await p.waitForTimeout(150) };
const settle=async(p,U)=>{ for(let i=0;i<40&&await p.evaluate(()=>!!document.getElementById('pathfx'));i++) await p.waitForTimeout(150) };
const shut=async p=>{ await p.evaluate(()=>{ LNU.win=null; LNU.tab=null; LNdraw() }) };
const quiet=p=>p.evaluate(()=>{ LNU.gifts=[]; LNU.notes=[]; document.getElementById('toasts').innerHTML=''; LNdraw() });

// worlds by the game's own landing: a works world with hands and three others, Earth full (as pw82)
async function works(p,U){
  const ids=await p.evaluate(()=>{ GOD.maxAll();
    const free=PLANETS.filter(x=>!LN.colonies[x.id]&&x.sec<=1).sort((a,b)=>a.dist-b.dist);
    const ids=[free.filter(x=>x.kind==='works')[0].id].concat(free.filter(x=>x.kind!=='works').slice(0,3).map(x=>x.id));
    ids.forEach(k=>{ LNU.win=k; GOD.settle(); LNU.win=null }); return ids });
  await p.evaluate(ids=>{ for(let i=0;i<4000&&!ids.every(k=>LN.colonies[k]);i++){ tick(LN); LN.pauseNow=false }
    ids.forEach(k=>{ if(LN.colonies[k]) LN.colonies[k].pop=Math.max(LN.colonies[k].pop,K.DRIVE_POP+15) });
    LN.earth.parts=0; for(const k in LN.colonies) LN.colonies[k].store.parts=0;
    LN.earth.metal=LN.earth.food=LN.earth.fuel=50000; LN.earth.people=Math.max(LN.earth.people,3000); LNdraw() },ids);
  await quiet(p); await U.clear(); await p.waitForFunction(()=>!document.querySelector('.gfly'),null,{timeout:8000}).catch(()=>{}); await p.waitForTimeout(2500) }   // the worlds' own gifts have flown
// the states, in the order of the run; each leaves the game where the next one starts
const settledAtLeast=(p,n)=>p.evaluate(n=>{ LN.settled=LN.settled||{}; for(const q of PLANETS){ if(settledCount(LN)>=n) break; LN.settled[q.id]=1 } LNdraw() },n);
const markUp=p=>p.evaluate(()=>{ driveMark(LN); LN.drive=null; LN.driveWork=0; LNdraw() });
const chartRing=async(p,U)=>{ await settledAtLeast(p,await p.evaluate(()=>K.SURVEY_REACH*SECTORS.length));
  const r=await p.evaluate(()=>{ const c=surveyCost(SECTORS.length), E=LN.earth; E.metal=Math.max(E.metal,c.metal+500); E.food=Math.max(E.food,c.food+5000); E.fuel=Math.max(E.fuel,c.fuel+500); E.parts=Math.max(E.parts,c.parts+50); E.people=Math.max(E.people,c.people+K.EARTH_KEEP+500);
    const r=survey(LN); tick(LN); LN.pauseNow=false; LNdraw(); return r });
  return r };

async function run(b,vp,check){
  const tag=vp.width, p=await UI.newPage(b,{vp}); const U=UI.ui(p);
  const shot=async n=>{ await p.waitForTimeout(150); await p.screenshot({path:path.join(SHOTS,n+'-'+tag+'.png')}) };
  const C=(n,c,x)=>{ if(check) ok(n,c,x) };
  await U.start('en',SEED); await U.pause(); await quiet(p);
  // 1 — year 0
  let t=await tab(p);
  C('1: year 0 — the last tab says PATH', t&&t.label==='PATH'&&t.last&&!t.flag, JSON.stringify(t));
  await U.tap(TAB);
  let s=await screen(p);
  C('1: it opens by the mouse and time stands', !!s&&await p.evaluate(()=>LNU.win==='path'&&LNI.halted()), JSON.stringify(s));
  C('1: stage 1 only — the future is not named', s.stages.length===1&&/BUILD COLONIES/i.test(s.stages[0])&&!/EXPANSION SHIP/i.test(s.all), JSON.stringify(s.stages));
  C('1: two goal boxes (ring III, generation II) and the third box at 0 / 2, no ship', /Chart ring III/i.test(s.ring.text)&&/Generation II\b/.test(s.gen.text)&&/DEVELOP YOUR EMPIRE/i.test(s.third.text)&&s.third.dial==='0 / 2'&&/NEW GOALS FOLLOW/i.test(s.third.text)&&!s.ship&&!s.toShip, JSON.stringify({r:s.ring.text,g:s.gen.text,t:s.third.text}));
  C('1: the pair may be done in any order', /either one first/i.test(s.link), s.link);
  // 2 — no amounts, no forbidden words
  C('2: the boxes hold no numbers outside the conditions and the gifts', !/\d/.test(s.ring.bare)&&!/\d/.test(s.gen.bare), JSON.stringify([s.ring.bare,s.gen.bare]));
  C('2: the only conditions are worlds and the works world\'s people', s.ring.needs.join()==='pa_worlds'&&s.gen.needs.join()==='pa_worlds,pa_host', JSON.stringify([s.ring.needs,s.gen.needs]));
  C('2: no «ark», «escape» or «Night» on the screen', !/\bark\b|escape|night/i.test(s.all), s.all);
  C('2: nothing is cut off or scrolls', !s.clipped.length&&s.scroll<=1, JSON.stringify([s.clipped,s.scroll]));
  // 3 — gifts
  let d=await due(p,3,2);
  C('3: the gifts in the boxes and the tiles are the core\'s', same(s.ring.gifts,d.ring)&&same(s.gen.gifts,d.gen)&&same(s.third.tiles,d.sum)&&d.ring.metal>0&&d.gen.fuel>0, JSON.stringify({s:[s.ring.gifts,s.gen.gifts,s.third.tiles],d}));
  C('4: the state lines name what is missing', s.ring.state==='More worlds first'&&s.gen.state==='More worlds first', s.ring.state+' · '+s.gen.state);
  await shot('1-start');
  await p.evaluate(()=>{ delete LN.opened.fuel; LNdraw() });
  const s2=await screen(p); d=await due(p,3,2);
  C('3: a resource not met is not shown at all (fuel closed)', s2&&!('fuel' in s2.ring.gifts)&&!('fuel' in s2.gen.gifts)&&!('fuel' in s2.third.tiles)&&same(s2.third.tiles,d.sum)&&!/fuel/i.test(s2.third.text), JSON.stringify(s2&&s2.third));
  await p.evaluate(()=>{ openRes(LN,'fuel'); LNdraw() });
  await U.tap('#ovl .pa-card[data-card="ring"] [data-act="totech"]'); await p.waitForTimeout(200);
  C('4: TO TECH closes the screen and opens Tech, time still stopped', await p.evaluate(()=>!LNU.win&&LNU.tab==='tech'&&LNU.paused&&!!document.querySelector('#side [data-act="survey"]')));
  await U.tap('#tabs [data-act="tab"][data-v="tech"]');
  // 5 — a running programme
  await works(p,U); await settledAtLeast(p,await p.evaluate(()=>driveReachFor(LN)));
  await open(p,U); s=await screen(p);
  C('5: hands, worlds and the price covered — «Ready to start»', s.gen.state==='Ready to start', s.gen.state);
  await p.evaluate(()=>{ LN.earth.metal=0; LNdraw() }); s=await screen(p);
  C('5: no metal — «Not enough metal», no amount', s.gen.state==='Not enough metal'&&!s.gen.stateDigits, s.gen.state);
  const started=await p.evaluate(()=>{ LN.earth.metal=50000; const r=startDrive(LN); LN.driveWork=Math.round(driveWorkFor(LN)*0.4); LNdraw(); return r });
  s=await screen(p);
  C('5: the programme running shows a bar with no numbers', started==='ok'&&s.gen.state==='Programme running'&&s.gen.bar&&/^4\d(\.\d)?%$/.test(s.gen.barW)&&!s.gen.stateDigits&&!/\d/.test(s.gen.bare), JSON.stringify({started,g:s.gen}));
  await shot('2-programme');
  // 6 — generation II reached, ring III not
  await markUp(p); await quiet(p); await U.clear(); await shut(p); await open(p,U); await settle(p,U); s=await screen(p);
  C('6: the generation box is done with what it gave, the circle at 1 / 2', s.gen.tick&&/Generation II reached/i.test(s.gen.text)&&/gave/i.test(s.gen.text)&&!s.gen.go&&s.third.dial==='1 / 2'&&/one done, one to go/i.test(s.link), JSON.stringify({g:s.gen,t:s.third.dial,l:s.link}));
  await shot('3-gen-done');
  // 7 — ring III: the ship is opened
  await shut(p); await quiet(p);
  const sv=await chartRing(p,U);
  await U.clear(); await p.waitForTimeout(200);
  const plate=await p.evaluate(()=>[...document.querySelectorAll('#toasts .toast')].map(e=>e.innerText).join('|'));
  // the ring's gift and the opening arrive in one draw: the ship's plate goes first, the gift waits behind it
  C('7: the ship\'s plate comes first, the ring\'s gift after it', await p.evaluate(()=>!!document.querySelector('#toasts .pa-note')&&(LNU.gifts||[]).map(g=>g.code).join()==='gift_ring'), plate+' · '+await p.evaluate(()=>JSON.stringify((LNU.gifts||[]).map(g=>g.code))));
  // with nothing to pay for, the flag is the opening's own; with a ship ring affordable that older flag stands instead
  await p.evaluate(()=>{ window._food=LN.earth.food; LN.earth.food=300; LNdraw() });
  t=await tab(p);
  await p.evaluate(()=>{ LN.earth.food=window._food; LNdraw() });
  C('7: ring III charted — the tab is HYPERION with its flag', sv==='ok'&&t.label==='HYPERION'&&t.flag&&/expansion ship is open/i.test(t.title), JSON.stringify({sv,t}));
  await p.waitForFunction(()=>/Hyperion/i.test(document.getElementById('toasts').innerText),null,{timeout:12000}).catch(()=>{});
  C('7: a short plate says it, no new window', await p.evaluate(()=>!!document.querySelector('#toasts .pa-note')&&!LNU.win), plate);
  await quiet(p);
  await U.tap(TAB); await p.waitForTimeout(500);
  const g1=await p.evaluate(()=>{ const f=document.getElementById('pathfx'), c=document.querySelector('#ovl .pa-pair>[data-card="ring"]'), a=c&&c.getAnimations()[0];
    return {fx:!!f,ghost:!!(f&&f.querySelector('.pa-ghost')),fly:f?f.querySelectorAll('.pa-fly').length:0,t:a?a.currentTime:null,step:LN.pathStep} });
  C('7: the closed pair hands over to the next one, its gifts flying up', g1.fx&&g1.ghost&&g1.fly>=2&&g1.t>300&&g1.step===2, JSON.stringify(g1));
  await shot('4a-growing');
  // one more settled world changes the markup, so the window is rewritten under the movement
  const t2=await p.evaluate(()=>{ const old=document.querySelector('#ovl .pa-pair>[data-card="ring"]'); LN.settled.pw83=1; LNdraw();
    const c=document.querySelector('#ovl .pa-pair>[data-card="ring"]'), a=c&&c.getAnimations()[0]; delete LN.settled.pw83; return {rewritten:c!==old,t:a?a.currentTime:null,layers:document.querySelectorAll('#pathfx').length} });
  C('7: a redraw gives the new nodes the same moment — no new start, one layer', t2.rewritten&&t2.layers===1&&t2.t>=g1.t&&t2.t<2900, JSON.stringify([g1.t,t2]));
  const x=await p.evaluate(()=>{ const r=document.querySelector('#ovl .xb').getBoundingClientRect(); return {x:r.left+r.width/2,y:r.top+r.height/2} });
  await p.mouse.click(x.x,x.y); await p.waitForTimeout(150);
  C('7: a press skips to the end and does nothing else', await p.evaluate(()=>!document.getElementById('pathfx')&&LNU.win==='path'));
  s=await screen(p); d=await due(p,4,3);
  C('7: stage 2 is named, stage 1 ticked; the new pair is ring IV and generation III', s.stages.length===2&&/✓/.test(s.stages[0])&&/BUILD THE EXPANSION SHIP/i.test(s.stages[1])&&/Chart ring IV/i.test(s.ring.text)&&/Generation III/.test(s.gen.text)&&same(s.third.tiles,d.sum), JSON.stringify({s:s.stages,r:s.ring.text,g:s.gen.text}));
  C('7: HELM\'s word in the ship\'s column, with the three rings', /THE EXPANSION SHIP HYPERION/i.test(s.ship)&&/THE EMPIRE IS BIG ENOUGH/i.test(s.msg)&&/Three rings charted/.test(s.msg)&&s.toShip, s.ship);
  C('7: so far — the start and the step with its gifts', /Start/.test(s.trail)&&/Ring III · Generation II/.test(s.trail)&&/\+\d/.test(s.trail), s.trail);
  C('7: still no forbidden word, nothing cut off', !/\bark\b|escape|night/i.test(s.all)&&!s.clipped.length&&s.scroll<=1, JSON.stringify([s.clipped,s.scroll,s.all]));
  await shot('4-ring-three-message');
  if(check){ await p.setViewportSize({width:1280,height:720}); await p.waitForTimeout(250); await p.evaluate(()=>LNdraw()); const n=await screen(p);
    C('7: on a short laptop screen (1280×720) nothing is cut off or scrolls', n&&!n.clipped.length&&n.scroll<=1, JSON.stringify(n&&[n.clipped,n.scroll]));
    await p.screenshot({path:path.join(SHOTS,'4-ring-three-message-1280.png')}); await p.setViewportSize(vp); await p.waitForTimeout(250); await p.evaluate(()=>LNdraw()) }
  // 8 — to the ship and back
  await U.tap('#ovl [data-act="toship"]');
  C('8: TO THE SHIP opens the ark window', await p.evaluate(()=>LNU.win==='ark'&&!!document.querySelector('#ovl .win.wide .hold')));
  await shot('5-ship-window');
  await U.tap('#ovl [data-act="topath"]'); s=await screen(p); t=await tab(p);
  C('8: BACK returns to the screen', await p.evaluate(()=>LNU.win==='path')&&!!s, JSON.stringify(t));
  C('8: once she was visited the column shows the hive, the next ship ring and one state line', !s.msg&&/rings 0 · berths 0 · convoy 0 \/ \d+/i.test(s.ship)&&/Build ship ring I\b/i.test(s.ship)&&/Ready to build|Not enough/.test(s.ship)&&s.toShip, s.ship);
  await U.tap(TAB); t=await tab(p);
  C('8: the tab closes the screen; the flag of the opening is gone', await p.evaluate(()=>!LNU.win)&&!/expansion ship is open/i.test(t.title), JSON.stringify(t));
  await U.tap(TAB); await p.waitForTimeout(250);
  C('9: seen once — no growth on the next opening', await p.evaluate(()=>!document.getElementById('pathfx')));
  await shot('6-ship-column');
  // 9 — a whole step closed out of sight: it grows by itself and ends by itself
  await shut(p); await markUp(p); await chartRing(p,U); await quiet(p); await U.clear();
  await U.tap(TAB); await p.waitForTimeout(250);
  const g2=await p.evaluate(()=>({fx:!!document.getElementById('pathfx'),step:LN.pathStep}));
  await p.waitForTimeout(3200);
  C('9: the next step grows in and ends by itself within 2.9 s', g2.fx&&g2.step===3&&await p.evaluate(()=>!document.getElementById('pathfx')&&LNU.win==='path'), JSON.stringify(g2));
  // ring first: generation IV may not run ahead of ring V (arkMark's exception taken away, as in the mock-up's state)
  await p.evaluate(()=>{ LN.arkMark=null; LNdraw() }); await settle(p,U); s=await screen(p);
  C('9: ring first — the mark, the locked generation box, no button on it', /ring V first, then the generation/i.test(s.link)&&/FIRST/.test(s.ring.text)&&/pa-locked/.test(s.gen.cls)&&/AFTER RING V/i.test(s.gen.text)&&!s.gen.go&&!s.gen.state, JSON.stringify({l:s.link,r:s.ring.text,g:s.gen}));
  await shot('7-ring-first');
  // 10 — opened by the year
  await U.start('en',22); await U.pause(); await quiet(p);
  await p.evaluate(()=>{ LN.earth.food=1e6; LN.day=K.NIGHT_TRIGGER_YEAR-1; for(let i=0;i<3&&!nightKnown(LN);i++){ tick(LN); LN.pauseNow=false } LNdraw() });
  await U.clear(); await quiet(p); await open(p,U); await settle(p,U); s=await screen(p);
  C('10: opened by the year with two rings — the message does not claim three', await p.evaluate(()=>SECTORS.length===2)&&/THE EMPIRE IS BIG ENOUGH/i.test(s.msg)&&!/Three rings/i.test(s.msg)&&/Her name is Hyperion/.test(s.msg), s.msg);
  await shot('8-by-year');
  // 12 — the end of the way: the chart full (K.RING_LAST) and the drive full (K.GEN_LAST), each without the other and both
  const edge=async(rings,lvl)=>{ await shut(p);
    await p.evaluate(([rings,lvl])=>{ while(SECTORS.length<rings) openSector(LN); LN.driveLvl=lvl; LN.gen=lvl; ensureGen(lvl); LN.pathStep=Math.max(1,Math.min(rings-2,lvl)+1); LN.pathShipRead=1; LN.pathShipSeen=1; LNdraw() },[rings,lvl]);
    await quiet(p); await open(p,U); await settle(p,U);
    return Object.assign(await screen(p),await p.evaluate(()=>({follow:!!document.querySelector('#ovl .pa-next'),end:(document.querySelector('#ovl .pa-end')||{}).textContent||'',lead:!!document.querySelector('#ovl .pa-lead'),tilesN:document.querySelectorAll('#ovl .pa-tile').length}))) };
  const K_=await p.evaluate(()=>({r:K.RING_LAST,g:K.GEN_LAST}));
  // the order below only ever raises rings and drive
  s=await edge(K_.r-1,K_.g-2);
  C('12: one ring and two generations short of the end — more goals follow', s.follow&&!s.end&&s.third.dial==='0 / 2'&&/Chart ring VII\b/.test(s.ring.text), JSON.stringify([s.ring.text,s.gen.text,s.third.text]));
  s=await edge(K_.r,K_.g-2);
  C('12: the last ring charted, two generations short — the ring box done, a goal still follows', s.ring.tick&&/Ring VII charted/.test(s.ring.text)&&s.third.dial==='1 / 2'&&s.follow&&!s.end, JSON.stringify([s.ring.text,s.gen.text,s.third.text]));
  s=await edge(K_.r,K_.g-1);
  C('12: the chart full, the last generation to go — 1 / 2, no promise of more, only its gift', /All rings charted/i.test(s.ring.text)&&s.ring.tick&&/Generation VII\b/.test(s.gen.text)&&!s.gen.tick&&s.third.dial==='1 / 2'&&/one done, one to go/i.test(s.link)&&!s.follow&&!/NEW GOALS FOLLOW/i.test(s.all)&&s.tilesN===3, JSON.stringify([s.ring.text,s.gen.text,s.third.text,s.link]));
  s=await edge(K_.r,K_.g);
  C('12: both full — 2 / 2, no gifts to come, one quiet line, no note on the bracket', s.third.dial==='2 / 2'&&s.ring.tick&&s.gen.tick&&!s.follow&&!s.lead&&s.tilesN===0&&/every generation reached/i.test(s.end)&&!s.link&&!/NEW GOALS FOLLOW|What this step gives|one to go/i.test(s.all)&&!/\bark\b|escape|night/i.test(s.all)&&!s.clipped.length&&s.scroll<=1, JSON.stringify([s.third.text,s.link,s.end,s.clipped,s.scroll]));
  await shot('9-end');
  // the drive full first, the last ring still to chart
  await U.start('en',33); await U.pause(); await quiet(p);
  await p.evaluate(()=>{ LN.arkOpen=1; LN.nightSeen=true; LN.arkMark=3 });
  s=await edge(K_.r-1,K_.g);
  C('12: the drive full, the last ring to chart — 1 / 2, no promise of more', s.third.dial==='1 / 2'&&/Chart ring VII\b/.test(s.ring.text)&&s.gen.tick&&!s.follow&&!s.end, JSON.stringify([s.ring.text,s.gen.text,s.third.text]));
  // 13 — the note «a ship ring can be paid»: its button opens the ship window
  await U.start('en',33); await U.pause(); await quiet(p);
  await p.evaluate(()=>{ LN.arkOpen=1; LN.day=Math.max(1,LN.day); LN.nightSeen=true; LN.arkMark=3; LN.sig={hub:1,drive:1}; LNU.ringNoted=99; GOD.maxAll(); LNdraw() });
  for(let i=0;i<4&&!(await p.isVisible('#noteL [data-act="notego"][data-v="ark"]'));i++){ if(await p.isVisible('#noteL [data-act="noteok"]')) await U.tap('#noteL [data-act="noteok"]'); else await p.waitForTimeout(200) }
  await U.tap('#noteL [data-act="notego"][data-v="ark"]'); await p.waitForTimeout(150);
  C('13: the note\'s button opens the ship window, no empty side panel', await p.evaluate(()=>LNU.win==='ark'&&!LNU.tab&&!!document.querySelector('#ovl .win.wide .hold')&&!document.getElementById('side').classList.contains('on')), await p.evaluate(()=>JSON.stringify({w:LNU.win,t:LNU.tab})));
  C('11: no page errors', !p.errs.length, p.errs.join(' | '));
  if(!check) ok('11: the states ran at '+tag+' with no page errors', !p.errs.length, p.errs.join(' | '));
  await p.close() }

(async()=>{ try{
  require('fs').mkdirSync(SHOTS,{recursive:true});
  const b=await chromium.launch({executablePath:process.env.LB_CHROMIUM||undefined,args:['--use-angle=d3d11']});
  await run(b,{width:1440,height:900},true);
  if(process.env.LB_SHOTS||!process.env.LB_PLAYWRIGHT) await run(b,{width:1920,height:1080},false);
  await b.close();
}catch(e){ ok('scenario ran', false, e&&e.stack||e) }
console.log(out.join('\n')); if(out.some(l=>l.startsWith('FAIL'))) process.exit(1) })();

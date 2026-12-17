// pw-tut — проводник по вступлению v5.50 для pw41 (EN) и pw42: новый игрок с карты после терминала до Ночи, мышью.
// Удары 1–2 (карточка цели, пульс): бот читает карточку и делает то, что она просит — мир → SEND, ASSIGN, YARD → BUILD, TAKE OFF — настоящей мышью,
// время между действиями — ×10 хуком. Дальше старые шаги идут строками Александры (без кнопки): бот закрывает строку нажатием на её рамку.
// Остальная игра (поселить свободный мир, поставить свободное судно на линию, подкормить Землю) — через ядро, чтобы забег дожил до Ночи;
// с удара 3 — прокрутка ядром по FF лет (кнопки Пропуска нет с v4.50). Строка Александры выходит не чаще раза в 10 с — бот сбрасывает этот счётчик
// (LNAX.lastExpAt=0), иначе проход занял бы минуты настоящего времени.
const FF=20;   // years per wind of the clock (v4.50, instead of Skip)
async function drive(p,U,{cap=260,deadline=Date.now()+110000,shots=null}={}){
  const seen=[], marks={cards:[]};   // seen — что сказано по порядку (ключи строк Александры); marks — проверки по ходу
  const box=sel=>p.evaluate(q=>{ const e=document.querySelector(q); if(!e) return null; e.scrollIntoView({block:'nearest'}); const r=e.getBoundingClientRect(); return r.width?{x:r.left+r.width/2,y:r.top+r.height/2}:null },sel);
  const click=async sel=>{ const bb=await box(sel); if(!bb) return false; await p.mouse.click(bb.x,bb.y); await p.waitForTimeout(140); return true };
  const st=()=>p.evaluate(()=>Object.assign(LNI.tut(),{day:LN.day,big:LNI.big(),win:LNU.win,tab:LNU.tab,halted:LNI.halted(),pf:!!(LNU.pf),over:LN.over,
    ax:LNAX.cur?{key:LNAX.cur.key,text:LNAX.cur.text}:null,card:((document.querySelector('#imcard .tt')||{}).innerText||'').replace(/\s+/g,' ').trim()}));
  const shot=async nm=>{ if(shots) await p.screenshot({path:shots+'-'+nm+'.png'}) };
  // the run goes on by itself (from beat 3): a free hull settles the nearest visible free world or joins a line without hulls; Earth is fed
  const play=()=>p.evaluate(()=>{ const G=LN; G.earth.food=Math.max(G.earth.food,400); G.earth.people=Math.max(G.earth.people,160); G.earth.fuel=Math.max(G.earth.fuel,300); G.earth.metal=Math.max(G.earth.metal,500);
    if(LNIM.beat<3) return;   // the first worlds and their lines are the player's (clicks)
    const free=G.ships.filter(s=>s.mode==='idle'&&s.at==='earth'&&!(s.from&&s.to)&&!s.pend&&!s.job&&!s.mutiny&&!s.crewWait);
    for(const s of free){ const empty=Object.keys(G.colonies).filter(k=>!onLine(G,k).length&&canReachSector(s,planet(k).sec))[0];
      if(empty){ setLine(G,s.id,empty,'earth'); continue }
      const vis=LNU.tut.lock&&!LNU.tut.open.ring2?0:9, w=PLANETS.filter(q=>q.sec<=vis&&q.sec<SECTORS.length&&!G.colonies[q.id]&&!(G.ghost&&G.ghost[q.id])&&!enRoute(G,q.id)&&canReachSector(s,q.sec)).sort((a,b)=>a.dist-b.dist)[0];
      if(w) colonize(G,s.id,w.id,foundParty(G,s,w.id),0) }
    if(LNU.tut.open.order||!LNU.tut.lock){ const lines=Object.keys(G.colonies); if(G.ships.filter(s=>s.mode!=='dead').length<3+lines.length&&lines.length) orderFor(G,lines[G.day%lines.length],'courier') } });
  const world=async pid=>{ for(let k=0;k<3;k++){ if(await U.openWorld(pid)) return true; if(await click('#alex.on')) continue; break } return false };
  const lineTab=async()=>{ if(!(await box('#ovl [data-act="assign"]'))&&!(await box('#ovl [data-act="unroute"]'))) await click('#ovl .wrail [data-act="wtab"][data-v="line"]') };
  // beats 1–2: do what the card asks, as a player
  const beat=async s=>{ const c=s.card;
    if(!marks.cards.includes(c)&&c) marks.cards.push(c);
    const pick=k=>p.evaluate(k=>{ const w=PLANETS.filter(q=>q.sec===0&&(k?q.kind===k:q.kind!=='works')&&!LN.colonies[q.id]&&!(LN.ghost&&LN.ghost[q.id])&&!enRoute(LN,q.id)).sort((a,b)=>a.dist-b.dist)[0]; return w?w.id:null },k||null);
    if(/Settle a farm/i.test(c)){ const f=await pick('farm'); if(f&&await world(f)){ marks.fuelInPrice=await p.evaluate(()=>document.querySelectorAll('#ovl .prow .pr').length); await click('#ovl [data-act="send"]'); await p.keyboard.press('Escape'); return true } }
    else if(/Settle a (second|third) world/i.test(c)){ const f=await pick(null); if(f&&await world(f)){ await click('#ovl [data-act="send"]'); await p.keyboard.press('Escape'); return true } }
    else if(/Haul its food|has no hull|Put a hull|Put it on a line/i.test(c)){ const k=await p.evaluate(()=>Object.keys(LN.colonies).filter(k=>!onLine(LN,k).length)[0]||Object.keys(LN.colonies)[0]); if(k&&await world(k)){ await lineTab(); if(await click('#ovl [data-act="assign"]')){ await p.keyboard.press('Escape'); return true } await p.keyboard.press('Escape') } }
    else if(/Build one/i.test(c)){ if(!(await p.evaluate(()=>LNU.win==='yard'))) await click('#tabs [data-v="yard"]'); await p.waitForTimeout(120); if(await click('#ovl [data-act="build"]:not([aria-disabled="true"])')){ await p.keyboard.press('Escape'); marks.built=(marks.built||0)+1; return true } await p.keyboard.press('Escape') }
    else if(/Take one off/i.test(c)){ const k=await p.evaluate(()=>Object.keys(LN.colonies).sort((a,b)=>onLine(LN,b).length-onLine(LN,a).length)[0]); if(k&&await world(k)){ await lineTab(); await click('#ovl [data-act="unroute"]'); await p.keyboard.press('Escape'); return true } }
    return false };
  // what she said, from her log (a line can come and go between two looks of the bot): the order of the lines, their texts, the parts at home when it came
  const sync=async()=>{ const lg=await p.evaluate(()=>LNAX.log.filter(l=>!/^replay/.test(l.key)).map(l=>({k:l.key,t:l.text,parts:LN.earth.parts+(LN.delivered.parts||0)})));
    for(const l of lg){ if(!seen.includes(l.k)) seen.push(l.k); if(!marks['h_'+l.k]) marks['h_'+l.k]={text:l.t,halted:false,parts:l.parts,btn:false}; if(!marks['v_'+l.k]) marks['v_'+l.k]=l.t } };
  for(let it=0;it<cap&&Date.now()<deadline;it++){
    await sync();
    const s=await st(); if(process.env.TUT_DEBUG) console.log(it,JSON.stringify(s).slice(0,240)); if(s.over){ marks.over=s.over; break }
    if(marks.ring2Before===undefined) marks.ring2Before=await p.evaluate(()=>document.querySelectorAll('#map .wd[data-p]').length);   // ring II is not on the chart until its step
    if(s.ax){ const k=s.ax.key; if(!seen.includes(k)) seen.push(k); await sync();
      if(await p.evaluate(()=>!!document.querySelector('#alex button,#alex [data-act],#alex a'))) marks['h_'+k]=Object.assign(marks['h_'+k]||{text:s.ax.text,parts:0},{btn:true});
      await shot(k);
      if(s.beat<3&&!/^(m|N)/.test(k)){ /* a reaction or an explanation of the beats: leave it, act */ } else { await click('#alex.on'); await p.evaluate(()=>{ LNAX.lastExpAt=0 }); continue } }
    if(s.big==='shift'){ if(!seen.includes('N04')){ seen.push('N04'); marks.n04=await p.evaluate(()=>document.getElementById('noteL').textContent.replace(/\s+/g,' ')); await shot('N04') } await click('#noteL [data-act="shiftok"]'); continue }
    if(s.big==='night'){ seen.push('N09'); marks.n09=await p.evaluate(()=>document.getElementById('noteL').textContent.replace(/\s+/g,' ')); await shot('N09'); await click('#noteL [data-act="nightok"]'); continue }
    if(s.big==='note'){ await click('#noteL [data-act="noteok"]'); continue }
    if(s.pf){ if(!(await click('#pfL [data-act="pfok"]'))) await p.evaluate(()=>{ LNU.pf=null; LNdraw() }); continue }
    if(s.beat<3){ await play(); const acted=await beat(s); if(!acted){ if(s.win||s.pop) await p.keyboard.press('Escape'); await p.evaluate(()=>{ LNU.speed=10; LNU.paused=false }); await p.waitForTimeout(350) } continue }
    if(s.step>=11&&!s.q.length&&!s.ax) break;
    // the first look into Earth: the 'time stops' rule (by occasion)
    if(s.open.includes('earth')&&!marks.earthOpened){ marks.earthOpened=true; marks.earthDot=await p.evaluate(()=>!!document.querySelector('#tabs [data-v="earth"] .new')); await click('#tabs [data-v="earth"]'); await p.waitForTimeout(300); continue }
    if(s.win==='earth'){ marks.earthDotAfter=await p.evaluate(()=>!!document.querySelector('#tabs [data-v="earth"] .new')); await p.evaluate(()=>{ LNAX.lastExpAt=0 }); await p.waitForTimeout(500); await click('#tabs [data-v="earth"]'); continue }
    if(s.win){ await p.keyboard.press('Escape'); await p.waitForTimeout(80); continue }
    // v5.32: the first upgrade package is an objective on the card, not a task that holds the screen — the guide reads the card and orders it the player's way: card → journal → SHOW → ORDER
    if(!marks.oKit){ const ok=await p.evaluate(()=>{ const o=objectives(LN).now.filter(o=>o.code==='o_kit')[0], e=document.querySelector('#cards .ocard .tt'); return o&&LNU.tut.open.machines&&e?{p:o.p,card:e.innerText.replace(/\s+/g,' ').trim(),first:objectives(LN).now[0].code}:null });
      if(ok){ marks.oKit=ok; await shot('oKit');
        if(await click('#cards .ocard')&&await click('#goals .orow [data-act="goal"]')){
          marks.oKit.tab=await p.evaluate(()=>LNU.wtab); marks.oKit.clicked=await click('#pkg [data-act="kit"]'); marks.oKit.ordered=await p.evaluate(k=>{ const c=LN.colonies[k]; return !!c&&(!!c.kit||!!c.kitShip||!!c.tier) },ok.p) }
        continue } }
    if(s.step>=10&&marks.ring2After===undefined) marks.ring2After=await p.evaluate(()=>document.querySelectorAll('#map .wd[data-p]').length);
    await play();
    // v4.50: no Skip any more. The guide winds the clock through the core by FF years at a time, stopping as Skip did on a shift, the Night or the end;
    // her next line comes on the next frame and is read at the top of the loop
    await p.evaluate(()=>{ LNAX.lastExpAt=0 });
    await p.evaluate(n=>{ LNU.paused=true; for(let i=0;i<n&&!LN.over;i++){ tick(LN); LN.pauseNow=false; if(LN.shiftOpen) LN.shiftOpen=false; /* v5.43: the shift does not stop the clock (no window) */ if(LN.night&&!LN.nightSeen) break } LNdraw() },FF); await p.waitForTimeout(150);
    if(await p.evaluate(()=>LNAX.cur)) continue;
    await p.waitForTimeout(250);
  }
  await sync(); marks.final=await st();
  return {seen,marks} }
module.exports={drive};

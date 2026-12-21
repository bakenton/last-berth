// pw41 — v5.50 вступление и старые шаги (design/INTRO-v2.md), EN: новый игрок из главного меню (v4.40) проходит удары 1–2 (карточка цели, пульс, Александра) и
// все 12 шагов до Ночи — мышью (проводник tools/pw-tut.js); дальше ≡ Helper off/on, старое сохранение без U.tut. Строки старых шагов идут в рамке Александры без кнопки GOT IT.
// Подробности ударов 1–2 — pw87. Скриншоты ключевых шагов — при LB_SHOTS (regress.sh --shots) в work/.run/pw41-*.png.
const {chromium}=require(process.env.LB_PLAYWRIGHT||'playwright');
const UI=require('./pw-ui.js'), TUT=require('./pw-tut.js');
const out=[]; const ok=(n,c,x)=>out.push((c?'PASS ':'FAIL ')+n+(x!==undefined?' — '+String(x).slice(0,300):''));
(async()=>{ const T0=Date.now(); try{
  const b=await chromium.launch({executablePath:process.env.LB_CHROMIUM||undefined});
  // 1. a new player, the whole way to the Night
  const p=await UI.newPage(b,{vp:{width:1440,height:900}}); const U=UI.ui(p);
  await U.start(null,undefined,{tut:true});
  ok('helper on for a first game: beat 1', await p.evaluate(()=>LNI.tut().lock&&LNI.tut().help&&LNI.tut().beat===1));
  // v4.40: the main menu first, then the start-up terminal (the launch screen N-01 is gone)
  ok('main menu first, the clock stands', await p.isVisible('#menu .mit[data-id="new"]')&&await p.evaluate(()=>LNU.menu&&LNI.halted()));
  const mn=await U.menuNew('en');
  ok('New game: the dive, then the terminal of HELM', mn.term&&/^\*\* helm \d+\.\d+ · cold start \*\*$/.test(mn.first)&&mn.halted, JSON.stringify(mn));
  await p.waitForTimeout(600);
  ok('SKIP in the terminal: the map, the card, her first line, no helper box', mn.gone&&await p.evaluate(()=>LNI.tut().beat===1&&/Settle a farm/i.test(document.querySelector('#imcard .tt').innerText)&&!!document.querySelector('#alex.on')&&!document.querySelector('#helper')&&!/got it/i.test(document.body.innerText)), JSON.stringify(mn));
  ok('at the start only rations and people are seen', await p.evaluate(()=>[...document.querySelectorAll('#res .rc[data-r]')].map(e=>e.dataset.r).join()==='food,people'));
  ok('at the start no tab is open — the PATH tab waits for ring 2 (v5.49, Nikita 14.12: «2nd ring»)', await p.evaluate(()=>document.querySelectorAll('#tabs [data-act="tab"]').length===0));
  // v5.26: the Night is in the top bar from year 0 with no date, the ark is a shut outline among the blank tabs
  ok('at the start nothing of the end is in the top bar, the last tab is blank (v5.49, v5.51)', await p.evaluate(()=>{ const e=document.querySelector('#top .yr.night'), t=document.querySelector('#tabs').lastElementChild; return !e&&t.classList.contains('tlk')&&!document.getElementById('topwake') }));
  // v5.10: the Night step grew (m28 «WAKE · SLEEP ON» between m18 and m19, the Ark window's m27/m20) — more steps, more time
  const r=await TUT.drive(p,U,{cap:260,deadline:T0+200000,shots:process.env.LB_SHOTS?'pw41':null});
  const S=r.seen, M=r.marks, F=M.final;
  ok('all 12 steps open, to the Night and the ark', F.step===11, 'step '+F.step+' day '+F.day+' over '+M.over+' · '+S.join(' '));
  const want=['mO','m10','m14','m15','N07','m17','N08','m16','mPath','m18','m19'];   // m12 waits for the first parts at home; m28 comes with the date of the Night; the beats (1–2) are told by the card and her reactions, not by rules
  const miss=want.filter(x=>!S.includes(x)); ok('every rule and story block of the steps was shown', !miss.length, 'missing '+miss.join(' ')+' · '+S.join(' '));
  // v4.40: the events story (N07, m17) waits for the first event in the sky — a soft step opened early has no sector to name
  const order=want.filter(x=>S.includes(x)&&x!=='N07'&&x!=='m17').map(x=>S.indexOf(x)); ok('in the order of the steps', order.every((v,i)=>!i||v>order[i-1]), S.join(' '));
  ok('m28 (WAKE · SLEEP ON) comes between m18 and m19 when it is told', !S.includes('m28')||(S.indexOf('m28')>S.indexOf('m18')&&S.indexOf('m19')>S.indexOf('m28')), S.join(' '));
  ok('N07 after m15, m17 right after N07', S.indexOf('N07')>S.indexOf('m15')&&S.indexOf('m17')===S.indexOf('N07')+1, S.join(' '));
  ok('N07 names the sector (no «Space over  flows»)', /^Space over [A-Z]/.test(M.v_N07||''), M.v_N07);
  ok('m12 «Parts are home» only with parts at home', !S.includes('m12')||(M.h_m12&&M.h_m12.parts>0), JSON.stringify(M.h_m12||null));
  ok('beat 1: the card named the trouble and the goal (year of the rations)', (M.cards[0]||'')&&/^Rations run out in \d+\. Settle a farm\.$/i.test(M.cards[0]), JSON.stringify(M.cards.slice(0,3)));
  // (that the clock never stands for her is pw87's check on a running game: the guide here winds the clock itself)
  ok('no button in her box at any line', Object.keys(M).filter(k=>k.startsWith('h_')).every(k=>!M[k].btn), Object.keys(M).filter(k=>k.startsWith('h_')&&M[k].btn).join(' '));
  ok('beats 1–2 ran to their end: the Yard was used, the card went through its states', (M.built||0)>=1&&M.cards.some(c=>/No free hull/i.test(c))&&M.cards.some(c=>/Build one/i.test(c)), M.cards.join(' | '));
  ok('FUEL shows in the settlers\' price once the first world is sent', M.fuelInPrice===2, M.fuelInPrice);
  ok('her reaction at the first landing (beat 1)', !!M.v_founded&&/landed/i.test(M.v_founded), M.v_founded);
  ok('v5.43: no shift window on the way — the shift passes without a stop', !S.includes('N04'), S.join(' '));
  ok('the ark-program window (v5.51): the empire is big enough, the galaxy is collapsing from the edge in, no date', /Your empire is big enough/i.test(M.n09||'')&&/collapsing from the edge in/.test(M.n09||'')&&!/\bnight\b/i.test(M.n09||''), (M.n09||'').slice(0,160));
  ok('v5.41: m18 — the Night is up there, its year behind the door', /behind the door/.test((M.h_m18||{}).text||''), (M.h_m18||{}).text);
  ok('a new tab shows a yellow dot until opened', M.earthDot===true&&M.earthDotAfter===false, M.earthDot+' '+M.earthDotAfter);
  // by occasion: the first look into Earth tells time stops (m7) — checked below on a quiet queue
  // v5.32: the first upgrade package is an objective on the card (v5.31: a task of the helper, mK, that held the screen) — when the run reaches the packages with a world that can take one
  ok('v5.32: she never gives the first-package task (no mK), the screen is never held for it', !S.includes('mK'), S.join(' '));
  ok('v5.32: if the run reached the packages, the objective card named the first one and the guide ordered it by the card → SHOW → ORDER', !M.oKit||(/upgrade package/i.test(M.oKit.card||'')||M.oKit.first!=='o_kit')&&(M.oKit.ordered||!M.oKit.clicked), M.oKit?JSON.stringify(M.oKit):'not reached in this run (kitOpen '+await p.evaluate(()=>kitOpen(LN))+')');
  ok('ring II hidden until its step, then shown', M.ring2Before>0&&M.ring2After>M.ring2Before, M.ring2Before+' → '+M.ring2After);
  ok('at the end every resource, tab and the Night counter are seen', await p.evaluate(()=>document.querySelectorAll('#res .rc[data-r]').length===5&&document.querySelectorAll('#tabs [data-act="tab"]').length===6&&!!document.querySelector('#top .night')));
  ok('the core opened every resource the run met', await p.evaluate(()=>['metal','fuel','parts'].every(k=>LN.opened[k]!==undefined)), await p.evaluate(()=>JSON.stringify(LN.opened)));
  ok('no hull lost before the advisor step (G.safe)', await p.evaluate(()=>LN.safe===false));
  ok('no page errors (tutorial run)', p.errs.length===0, p.errs.join(' | '));
  // by occasion, on a quiet queue: the first look into Earth tells «time stops» (m7) and what «?» is (mH); the Ark window's words on its first opening — m27 (the hive) and m20 (the convoy ring)
  const looks=async(tab,want)=>{ await U.clear(); await p.evaluate(()=>{ LNU.tut.q=[]; LNAX.cur=null; LNAX.lastExpAt=0; ['m7','mH','m27','m20'].forEach(k=>delete LNU.tut.seen[k]) });
    const n0=await p.evaluate(()=>LNAX.log.length); await U.tab(tab); let btn=false;
    for(let i=0;i<30;i++){ await p.evaluate(()=>{ LNAX.lastExpAt=0 }); await p.waitForTimeout(350);
      btn=btn||await p.evaluate(()=>!!document.querySelector('#alex button,#alex [data-act],#alex a'));
      const keys=await p.evaluate(n=>LNAX.log.slice(n).map(l=>l.key),n0); if(want.every(w=>keys.includes(w))) break;
      if(await p.isVisible('#alex.on')){ await p.waitForTimeout(250); await U.tap('#alex.on').catch(()=>{}) } }   // the next line comes when this one is cleared: here it is the player's press on her box
    const got=(await p.evaluate(n=>LNAX.log.slice(n).map(l=>({id:l.key,text:l.text})),n0)).map(h=>Object.assign(h,{btn:btn})); return got };
  const lookE=await looks('earth',['m7','mH']);
  ok('by occasion: the first look into Earth tells time stops (m7) and what «?» is (mH), in her box, no button', lookE.some(h=>h.id==='m7'&&/Time stops/i.test(h.text))&&lookE.some(h=>h.id==='mH')&&lookE.every(h=>!h.btn), lookE.map(h=>h.id).join(' '));
  const seenArk=await looks('ark',['m27','m20']);
  ok('v5.10: the Ark window names the hive (m27) and the convoy ring (m20) in her box, no button', seenArk.some(h=>h.id==='m27'&&/Press the hive/i.test(h.text||''))&&seenArk.some(h=>h.id==='m20'&&/Press the ring/i.test(h.text||''))&&seenArk.every(h=>!h.btn), seenArk.map(h=>h.id+':'+(h.text||'').slice(0,40)).join(' | '));
  await U.clear();
  // 2. save in the middle of the tutorial, load: the lock and what was said stay
  const sv=await p.evaluate(()=>LNsave()); await p.evaluate(s=>LNload(s),sv);
  ok('a save keeps the tutorial state', await p.evaluate(()=>{ const t=LNI.tut(); return t.lock&&t.step===11&&t.help }));
  await p.close();
  // 3. SKIP in the terminal, then ≡ Helper off (there is no box with SKIP THE HELPER any more)
  const q=await UI.newPage(b,{vp:{width:1280,height:800}}); const V=UI.ui(q);
  await V.start(null,undefined,{tut:true}); await V.menuNew('en'); await q.waitForTimeout(500);
  ok('SKIP in the terminal goes to the map, the card and her first line', await q.evaluate(()=>LNI.tut().beat===1&&LNI.tut().help&&!!document.querySelector('#alex.on')&&!document.querySelector('#helper')));
  await V.tap('[data-act="pop"][data-v="menu"]'); await V.tap('#pop [data-act="help"]'); await V.tap('[data-act="pop"][data-v="menu"]'); await q.waitForTimeout(300);
  ok('helper skipped: everything open at once, nothing said, one hull', await q.evaluate(()=>{ const t=LNI.tut(); return !t.lock&&!t.help&&t.beat===3&&LN.ships.length===1&&document.querySelectorAll('#res .rc[data-r]').length===5&&document.querySelectorAll('#tabs [data-act="tab"]').length===6&&!document.querySelector('#top [data-act="skip"]')&&!!document.querySelector('#top [data-act="spd"]')&&!document.querySelector('#alex.on') }));   // v4.50: no Skip, the speeds are there
  ok('…and the core opened every resource', await q.evaluate(()=>['metal','fuel','parts'].every(k=>LN.opened[k]===0)&&LN.safe===false));
  // skipped means no Alexandra: the first landing is not told
  const nHer=await q.evaluate(()=>LNAX.log.length);   // (what she said before the helper was skipped stays in the log)
  await q.evaluate(()=>{ const s=LN.ships.find(x=>x.mode==='idle'&&x.at==='earth'); const f=PLANETS.filter(w=>w.sec===0&&w.kind==='farm')[0]; colonize(LN,s.id,f.id,foundParty(LN,s,f.id),0); for(let i=0;i<60&&!Object.keys(LN.colonies).length;i++){ tick(LN); LN.pauseNow=false } LNdraw(); LNdraw(); LNdraw() }); await q.waitForTimeout(600);
  ok('…and she says nothing at the first landing (the story goes through her box only with the helper on)', await q.evaluate(n=>!LNAX.cur&&LNAX.log.length===n&&!document.querySelector('#alex.on'),nHer));
  ok('the clock is the player\'s: it runs only when he starts it', await q.evaluate(()=>LNU.paused===true||!LNI.halted()));
  // ≡ Helper off / on
  await V.tap('[data-act="pop"][data-v="menu"]');
  ok('≡ shows Helper off', /Helper\s*off/i.test(await q.evaluate(()=>document.querySelector('#pop [data-act="help"]').textContent)));
  await V.tap('#pop [data-act="help"]');
  ok('≡ Helper on: the rules speak again, nothing is hidden', await q.evaluate(()=>{ const t=LNI.tut(); return t.help&&!t.lock }));
  ok('…the choice is for this run only: nothing kept in the browser', await q.evaluate(()=>localStorage.getItem('lb.help')===null));
  // 4. a save from before v4.36 (no U.tut): everything open, no helper, the story goes on from here
  const old=await q.evaluate(()=>{ const o=JSON.parse(LNsave()); delete o.U.tut; return JSON.stringify(o) });
  await q.evaluate(s=>LNload(s),old);
  ok('old save: everything open, no helper, nothing told again', await q.evaluate(()=>{ const t=LNI.tut(); return !t.lock&&!t.help&&!t.q.length&&t.step>=2&&document.querySelectorAll('#tabs [data-act="tab"]').length===6 }), JSON.stringify(await q.evaluate(()=>LNI.tut())));
  ok('no page errors (skip, menu, old save)', q.errs.length===0, q.errs.join(' | '));
  // 5. v4.41 (Никита 24.10): обучение есть в каждой новой игре — SKIP THE HELPER выключает его только на эту партию
  const w=await UI.newPage(b,{vp:{width:1280,height:800}}); const X=UI.ui(w);
  await X.start(null,undefined,{tut:true}); await X.menuNew('en'); await w.waitForTimeout(300);
  await X.tap('[data-act="pop"][data-v="menu"]'); await X.tap('#pop [data-act="help"]'); ok('≡ Helper off: off for this run', await w.evaluate(()=>!LNI.tut().help));
  await X.tap('#pop [data-act="new"]'); await w.waitForTimeout(400);   // the ≡ list stays open after the switch
  ok('the next new game starts with the helper anyway', await w.evaluate(()=>{ const t=LNI.tut(); return t.help&&t.lock&&t.beat===1 }));
  ok('no page errors (helper again)', w.errs.length===0, w.errs.join(' | ')); await w.close();
  await b.close();
}catch(e){ out.push('FAIL scenario ran to the end — '+e.message.split('\n')[0]) }
  console.log(out.join('\n')); console.log(out.filter(x=>x.startsWith('PASS')).length+'/'+out.filter(x=>/^(PASS|FAIL)/.test(x)).length);
})();

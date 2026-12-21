// pw-ui — общий путь по интерфейсу v4.35 для браузерных сценариев (новый DOM, см. side-session-notes/dom-v435.md).
// Клики — настоящей мышью по центру элемента (или по точке, где элемент действительно под курсором).
// Сценарии подключают: const UI=require('./pw-ui.js'). regress.sh копирует pw*.js в work/.run вместе с ним.
const path=require('path');
const WORK=process.env.LB_WORK||path.resolve(__dirname,'..','work');
const URL=()=>require('url').pathToFileURL(WORK).href;

// страница с ошибками и помощниками; file — имя сборки в work/ (page.html = long-night.html)
async function newPage(b,{vp={width:1600,height:1000},file='page.html'}={}){
  const p=await b.newPage({viewport:vp}); p.errs=[]; p.on('pageerror',e=>p.errs.push(String(e)));
  /* v5.51: the old dating call (revealNight) is gone from the core; a scenario that needs a dated end far away uses this: the same state (G.night, the ark's mark), no door */
  await p.addInitScript(()=>{ window.LNdate=function(G){ if(G.night) return; G.night=G.day+3300; G.pauseNow=true; if(G.arkMark===null||G.arkMark===undefined) G.arkMark=Math.min(K.GEN_LAST,Math.max(K.ARK_DRIVE_MIN,(G.driveLvl||0)+K.ARK_ABOVE)); log(G,'night_dated',{y:G.night,n:3300}) } });
  p.file=file; return p }

function ui(p){
  // клик по центру элемента; элемент прокручивается; ждёт появления (панели перерисовываются каждый тик)
  // v5.13: the world card has tabs — a target on a hidden tab is reached the player's way, by pressing its tab on the rail first
  const tap=async sel=>{ for(let k=0;;k++){ const bb=await p.evaluate(q=>{ const e=document.querySelector(q); if(!e) return null;
      const wp=!e.getClientRects().length&&e.closest('[data-pan][hidden]'), pq=wp&&wp.dataset.pan.split(':'); if(wp){ const t=document.querySelector('[data-act="'+pq[0]+'"][data-v="'+pq[1]+'"]'); if(t){ const r=t.getBoundingClientRect(); return {x:r.left+r.width/2,y:r.top+r.height/2,tab:1} } }
      e.scrollIntoView({block:'nearest'}); const r=e.getBoundingClientRect(); return r.width?{x:r.left+r.width/2,y:r.top+r.height/2}:null },sel);
    if(bb&&bb.tab){ await p.mouse.click(bb.x,bb.y); await p.waitForTimeout(120); continue }
    if(bb){ await p.mouse.click(bb.x,bb.y); await p.waitForTimeout(120); return } if(k>=8) throw new Error('no '+sel); await p.waitForTimeout(150) } };
  // v5.47: a held button (data-hold) — the mouse goes down on it, stays past its time, comes up
  const hold=async(sel,ms=1400)=>{ const bb=await p.evaluate(q=>{ const e=document.querySelector(q); if(!e) return null; e.scrollIntoView({block:'nearest'}); const r=e.getBoundingClientRect(); return {x:r.left+r.width/2,y:r.top+r.height/2} },sel);
    if(!bb) throw new Error('no '+sel); await p.mouse.move(bb.x,bb.y); await p.mouse.down(); await p.waitForTimeout(ms); await p.mouse.up(); await p.waitForTimeout(150) };
  // v5.13: open a tab of the world card with the mouse ('world' | 'line' | 'up' | 'hub')
  const wtab=async v=>{ await tap('#ovl .wrail [data-act="wtab"][data-v="'+v+'"]') };
  // клик по координатам (для карты и мест, где центр закрыт другим элементом)
  const at=async(x,y)=>{ await p.mouse.click(x,y); await p.waitForTimeout(120) };
  // большие окна, которые останавливают время: смена (с остановкой), событие, Ночь, личное дело
  const closeBig=async()=>{ for(let i=0;i<8;i++){ await p.evaluate(()=>LNdraw());   // окно могло открыться в ядре (botRun), а отрисовка ещё не прошла
      const k=await p.evaluate(()=>LNI.big());
      if(k==='shift') await tap('[data-act="shiftok"]'); else if(k==='night') await tap('[data-act="nightok"]'); else if(k==='note') await tap('[data-act="noteok"]'); else break } };
  const clear=async()=>{ await closeBig() };   // v5.49: no personal file to close
  // v4.42: the player has 1/2/4 — a scenario's 10 is set through the hook (no button any more), the rest are pressed
  const speed=async v=>{ if(v===0){ if(!(await p.evaluate(()=>LNU.paused))) await tap('#top [data-act="spd"][data-v="0"]') } else if(v===10) await p.evaluate(()=>{ LNU.speed=10; LNU.paused=false; LNdraw() }); else await tap('#top [data-act="spd"][data-v="'+v+'"]') };
  const pause=()=>speed(0);
  const play=async(v=10)=>{ await speed(v) };
  // идти вперёд на скорости v, закрывая окна, пока cond() истинно не станет; cap — число итераций по ~250 мс
  const until=async(cond,cap=400,v=10)=>{ await play(v); for(let t=0;t<cap;t++){ if(await cond()) return true; await clear(); if(await p.evaluate(()=>LNU.paused)) await play(v); await p.waitForTimeout(250) } return !!(await cond()) };
  // v4.40: главное меню как игрок — язык пунктом «Язык» (если нужен другой), «Новая игра» → нырок → терминал → SKIP.
  // Возвращает, что видели: меню, терминал, его первую строку; после — меню закрыто, язык выбран.
  const menuNew=async(lang)=>{ const seen={menu:await p.isVisible('#menu .mit[data-id="new"]')};
    seen.lang=await p.evaluate(()=>LNU.lang);
    await tap('#menu .mit[data-id="new"]');
    for(let i=0;i<80&&!(await p.isVisible('#menu .mterm'));i++) await p.waitForTimeout(150);
    seen.term=await p.isVisible('#menu .mterm');
    for(let i=0;i<60&&!(await p.evaluate(()=>[...document.querySelectorAll('#menu .mterm .bl')].some(e=>e._t&&!e._typing)));i++) await p.waitForTimeout(150);
    seen.first=await p.evaluate(()=>{ const e=document.querySelector('#menu .mterm .bl'); return e?e._t:'' });
    seen.halted=await p.evaluate(()=>LNI.halted());
    await tap('#menu [data-m="skip"]'); for(let i=0;i<20&&await p.evaluate(()=>LNU.menu);i++) await p.waitForTimeout(100);
    seen.gone=await p.evaluate(()=>!LNU.menu&&LNU.langPicked&&document.getElementById('menu').hidden); return seen };
  // идти N лет (по LN.day) на скорости v
  const years=async(n,v=10,cap=600)=>{ const d0=await p.evaluate(()=>LN.day); const ok=await until(async()=>(await p.evaluate(()=>LN.day))>=d0+n||!!(await p.evaluate(()=>LN.over)),cap,v); await pause(); return ok };
  // точка на карте, по которой мышь попадает в мир pid (центр круга, иначе края); null — мир полностью закрыт другим
  const point=pid=>p.evaluate(pid=>{ const c=document.querySelector('#map .wd[data-p="'+pid+'"] circle[fill="transparent"]'); if(!c) return null;
      const bb=c.getBoundingClientRect(), cx=bb.left+bb.width/2, cy=bb.top+bb.height/2, r=bb.width/2;
      for(const [dx,dy] of [[0,0],[0.5,0],[-0.5,0],[0,0.5],[0,-0.5],[0.5,0.5],[-0.5,-0.5],[0.5,-0.5],[-0.5,0.5]]){ const x=cx+dx*r, y=cy+dy*r, e=document.elementFromPoint(x,y), w=e&&e.closest&&e.closest('#map .wd[data-p]');
        if(w&&w.dataset.p===pid) return {x:x,y:y} } return null },pid);
  // открыть окно мира мышью (если окно уже открыто — не трогаем: клик мимо окна его закрывает)
  const openWorld=async pid=>{ await clear(); if(await p.evaluate(p=>LNU.win===p,pid)) return true;
    if(await p.evaluate(()=>!!LNU.win)) { await p.keyboard.press('Escape'); await p.waitForTimeout(60) }   // чужое окно мира закрыть, иначе клик мимо окна уходит в фон
    const pt=await point(pid); if(!pt) return false; await at(pt.x,pt.y); return await p.evaluate(p=>LNU.win===p,pid) };
  const closeWin=()=>p.keyboard.press('Escape');
  // вкладка: клик по кнопке (повторный клик закрывает)
  // v5.47: ковчег открывается с экрана пути (последняя вкладка PATH / HYPERION) кнопкой TO THE SHIP; повторный вызов закрывает, как у прочих вкладок
  const tab=async v=>{ await clear();   // личное дело на весь экран закрывает вкладки: сначала закрыть
    if(v!=='ark') return tap('#tabs [data-act="tab"][data-v="'+v+'"]');
    const P='#tabs [data-act="tab"][data-v="path"]';
    if(await p.evaluate(()=>LNU.win==='ark')){ await tap(P); await tap(P); return }   // назад на путь и закрыть
    if(!(await p.evaluate(()=>LNU.win==='path'))) await tap(P);
    if(await p.$('#pathfx')) await tap('#ovl .win.path .wh b');   // первый заход после открытия корабля: экран растёт, нажатие пропускает
    await tap('#ovl [data-act="toship"]') };
  const tabOn=async v=>p.evaluate(v=>{ const b=document.querySelector('#tabs [data-act="tab"][data-v="'+v+'"]'); return !!b&&b.classList.contains('on') },v);
  const day=()=>p.evaluate(()=>LN.day);
  // язык и новая игра с сидом через меню ≡ (как игрок)
  // v4.36: обучение и нарратив выключены хуком «всё открыто» (LNtut.off): без экрана запуска, голоса и помощника; сценарий обучения — pw41
  // hack:true — взлом Пульта включён и при «всё открыто» (сценарий pw51); без него сценарии взлома не видят
  // v5.50: the real game starts with ONE hull (core K.START_HULLS); the second comes with the first food home (hull2Gift). About seventy
  // scenarios were written for the classic start with two free hulls at the pier, so by default start() brings the fleet to that start:
  // the second hull is added the way the core does it (startHull, the crew taken from Earth's people, hull2Given set so the gift is not given again).
  // {slow:true} leaves the real one-hull start; the scenarios about the start and the introduction (smoke, pw41, pw62, pw85, pw87, pw-tut) use it or the tutorial.
  const start=async(lang,seed,{tut=false,hack=false,slow=false}={})=>{ await p.goto(URL()+'/'+p.file); await p.waitForTimeout(300);
    if(!tut) await p.evaluate(()=>window.LNtut&&LNtut.off());
    if(hack) await p.evaluate(()=>{ window.LBHACKTEST=true });
    if(lang) await tap('[data-lang]');   // v5.05: English only — the start window has one button; lang is kept for the callers
    if(seed!==undefined){ await tap('[data-act="pop"][data-v="menu"]'); await p.fill('#seedin',String(seed)); await tap('[data-act="new"]') }
    /* v5.43: no shift window — nothing to switch off */
    if(!tut&&!slow) await p.evaluate(()=>{ if(LN.hull2Given!==true&&LN.ships.length<2){ LN.earth.people-=HULLS[0].crew; startHull(LN) } LN.hull2Given=true; LNdraw() }) };
  return {tap,hold,at,closeBig,clear,speed,pause,play,until,years,point,openWorld,closeWin,tab,tabOn,day,start,menuNew,wtab} }

module.exports={newPage,ui,WORK,URL};

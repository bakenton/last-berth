// v3.9 personal files: voices in the journal, the window at the moments that matter, the portrait
// v5.49: личных дел и полосок экипажа нет — голоса только в LN.log
const {chromium}=require(process.env.LB_PLAYWRIGHT||'playwright');
const fs=require('fs');
const UI=require('./pw-ui.js');
const BOT=fs.readFileSync('pw11.js','utf8').split('const BOT=`')[1].split('`;')[0];
(async()=>{
  const b=await chromium.launch({executablePath:process.env.LB_CHROMIUM||undefined});
  const p=await UI.newPage(b); const U=UI.ui(p);
  // v5.49 (Nikita 14.12: «delete strips too»): no personal file, no strip — the crews' words stay in the journal (LN.log) only; nothing at the foot of the map
  const strips=()=>p.evaluate(()=>({n:document.querySelectorAll('#pfL .ltr, .ltr').length,txt:(document.getElementById('pfL')||{innerText:''}).innerText.trim(),big:LNI.big(),pf:!!LNU.pf}));
  const redraw=async()=>{ await p.evaluate(()=>LNdraw()) };
  await U.start('ru',519788167); await p.addScriptTag({content:BOT});
  await U.speed(10);
  let seen=0;
  for(let i=0;i<6;i++){ await p.evaluate(()=>botRun(50)); await redraw(); await U.closeBig(); const s=await strips(); if(s.n||s.txt) seen++ }
  await U.pause();
  const vo=await p.evaluate(()=>window.LN.log.filter(e=>e.code==='voice').map(e=>e.day+' '+e.d.role+' '+e.d.name+' '+e.d.k));
  console.log('voice lines in 300y:', vo.length, vo.slice(0,8).join(' | '));
  console.log('strips seen in 300y:', seen);
  // the date, a last flight, the pier — the events that used to raise a forced word
  await p.evaluate(()=>{ const G=window.LN; G.nightSeen=true; revealNight(G); }); await redraw();
  let s=await strips(); console.log('night_dated strips:', s.n, JSON.stringify(s.txt));
  await p.evaluate(()=>{ const G=window.LN; G.night=G.day+20; }); await redraw();
  const k=await p.evaluate(()=>{const G=window.LN; const fr=G.ships.find(s=>s.mode==='idle'&&s.at==='earth'&&!(s.from&&s.to)); const w=Object.keys(G.colonies).find(k=>fr&&canReachSector(fr,planet(k).sec)); return {w,s:fr&&fr.id}});
  if(k.w){ await p.evaluate(x=>{ window.LN.earth.fuel=1000; },0); await U.openWorld(k.w);
    await p.evaluate(x=>{ setLine(window.LN,x.s,x.w,'earth'); LNdraw() },k); await p.waitForTimeout(150); }
  await U.closeWin(); await redraw(); s=await strips(); console.log('last_flight strips:', s.n, JSON.stringify(s.txt));
  await p.evaluate(()=>{ const G=window.LN; G.night=G.day+26; tick(G); G.pauseNow=false; LNdraw(); });
  await U.closeBig(); s=await strips(); console.log('ark_closed strips:', s.n, JSON.stringify(s.txt));
  console.log('errors:', p.errs.length?p.errs:'none');
  await b.close();
})();

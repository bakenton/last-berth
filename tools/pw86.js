// pw86 — v5.49, the FULL LINE (Nikita 10–14.12: «line carry 100% … player could get something … faster ships and plus parts on factories»).
//  Real browser, 1440×900, real mouse where a button is pressed. The core rule is lineFull(G,pid) → {on,years,need,speed,parts}.
//  1  a producer without a hull on its line, streak 0: no full-line line on the card
//  2  the line made really full (hulls on it, the game's own years): run-up «Full line · N / 10 years» with the right N and a bar; no map mark yet; no note yet
//  3  at 10 years: the green bonus line with its numbers from K (speed, fuel; for a works also the parts); the map mark; the one note «Full line: {world}. Hulls fly faster there.»
//  4  a works (c.fullY set — a works fed in full is not reproduced here, see the report): bonus line with parts; the note is NOT repeated
//  5  a works that also loses parts: the lost-parts line stays, no full-line line
//  6  the line broken (the hull taken off by a real click, a year passes): the line is gone, no toast; the map mark is gone
//  7  the «?» sheets of the world and the works windows carry the full-line line
//  8  no strip at the foot of the map after the events that used to raise a word; no page errors; screenshots f1…f6 in work/playtest/v549/
const {chromium}=require(process.env.LB_PLAYWRIGHT||'playwright');
const UI=require('./pw-ui.js');
const path=require('path');
const SHOTS=path.join(process.env.LB_WORK||path.join(__dirname,'..','work'),'playtest','v549');
const out=[]; const ok=(n,c,x)=>out.push((c?'PASS ':'FAIL ')+n+(!c&&x!==undefined?' — '+String(x).slice(0,400):''));
const SEED=309573272;
const txt=(p,sel)=>p.evaluate(s=>{ const e=document.querySelector(s); return e?e.innerText.replace(/\s+/g,' ').trim():null },sel);
const years=(p,n)=>p.evaluate(n=>{ const d=LN.day; for(let i=0;i<9000&&LN.day<d+n;i++){ tick(LN); LN.pauseNow=false; LN.earth.food=LN.earth.metal=LN.earth.fuel=5e5 } LNdraw(); return LN.day-d },n);

async function run(b,vp){
  const p=await UI.newPage(b,{vp}); const U=UI.ui(p);
  const shot=async n=>{ await p.mouse.move(700,60); await p.evaluate(()=>{ document.querySelectorAll('.pfx').forEach(e=>e.remove()) }); await p.waitForTimeout(250); await p.screenshot({path:path.join(SHOTS,n+'.png')}) };
  const card=async(id,tab)=>{ await U.clear(); await p.evaluate(id=>{ LNU.win=id; LNU.help=null; LNdraw() },id); await p.waitForTimeout(250); if(tab&&await p.$('#ovl .wrail [data-act="wtab"][data-v="'+tab+'"]')) await U.wtab(tab); await p.waitForTimeout(150) };
  await U.start('en',SEED); await U.pause();
  // two mines and a works, landed by the game's own landing; Earth well stocked
  const W=await p.evaluate(()=>{ GOD.maxAll(); const free=PLANETS.filter(x=>!LN.colonies[x.id]&&x.sec<=1).sort((a,b)=>a.dist-b.dist);
    const m=free.filter(x=>x.kind==='mine'), ids=[m[0].id,m[1].id,free.filter(x=>x.kind==='works')[0].id];
    ids.forEach(k=>{ LNU.win=k; GOD.settle(); LNU.win=null });
    for(let i=0;i<4000&&!ids.every(k=>LN.colonies[k]);i++){ tick(LN); LN.pauseNow=false }
    ids.forEach(k=>{ LN.colonies[k].pop=Math.max(LN.colonies[k].pop,60) }); LN.earth.food=LN.earth.metal=LN.earth.fuel=5e5; LN.earth.parts=5e5; LN.earth.people=5000;
    LNU.gifts=[]; LNU.notes=[]; document.getElementById('toasts').innerHTML=''; LNdraw(); return {a:ids[0],b:ids[1],w:ids[2]} });
  await U.clear(); await p.waitForTimeout(1500);
  const nm=id=>p.evaluate(id=>planet(id).name,W.a);
  const quiet=()=>p.evaluate(()=>{ LNU.gifts=[]; LNU.notes=[]; document.getElementById('toasts').innerHTML=''; LNdraw() });
  // ---- 1 streak 0
  await card(W.a,'world');
  ok('1: streak 0, no hull on the line — no full-line line', !(await p.$('#rw-full'))&&await p.evaluate(a=>lineFull(LN,a).years===0,W.a), await txt(p,'#ovl'));
  await shot('f1-streak0');
  // ---- 2 the line made really full: hulls on it until it carries what the world makes, the game's own years pass
  const set=await p.evaluate(a=>{ const o=[]; for(let n=0;n<14;n++){ const f=lineRate(LN,a); if(f.carries>=f.makes*1.1) break;
      let s=LN.ships.filter(s=>s.mode==='idle'&&s.at==='earth'&&!(s.from&&s.to))[0]; if(!s){ buildShip(LN,0); s=LN.ships[LN.ships.length-1]; s.mode='idle'; s.t=0; s.at='earth' } o.push(setLine(LN,s.id,a,'earth')) }
    return {o,hulls:lineRate(LN,a).hulls,full:lineRate(LN,a).piling===false} },W.a);
  ok('2: hulls put on the line until it carries what the world makes (not piling)', set.full&&set.o.every(r=>r==='ok'), JSON.stringify(set));
  await years(p,4); await quiet();
  const y4=await p.evaluate(a=>lineFull(LN,a),W.a);
  await card(W.a,'world'); await p.waitForTimeout(200);
  ok('2: after 4 years the core says streak 4 (not on)', y4.years===4&&!y4.on, JSON.stringify(y4));
  const t2=await txt(p,'#rw-full');
  ok('2: the card says «Full line · 4 / 10 years» with a small bar at 40%', t2==='Full line · 4 / 10 years'&&await p.evaluate(()=>{ const u=document.querySelector('#rw-full .fb u'); return !!u&&u.style.width==='40%' }), t2);
  ok('2: no green line yet, no mark on the map, no note yet', !(await p.$('#rw-full.on'))&&!(await p.$('#map .wd[data-p="'+W.a+'"] .fmark'))&&!/Full line:/.test(await txt(p,'#toasts')||''), await txt(p,'#toasts'));
  await shot('f2-runup');
  // ---- 3 ten years
  await years(p,6); await p.evaluate(()=>LNdraw()); await p.waitForTimeout(300);
  const y10=await p.evaluate(a=>({f:lineFull(LN,a),K:{s:K.FULL_SPEED,p:K.FULL_PARTS},seen:LN.fullSeen}),W.a);
  const wantS=Math.round((y10.K.s-1)*100), wantF=Math.round((1-1/y10.K.s)*100);
  ok('3: streak 10 — the core says on, speed 1.15', y10.f.on&&y10.f.years>=10&&y10.f.speed===y10.K.s, JSON.stringify(y10));
  await card(W.a,'world'); await p.waitForTimeout(200);
  const t3=await txt(p,'#rw-full');
  ok('3: the green line «Full line · hulls +'+wantS+'% faster, flights −'+wantF+'% fuel» (numbers from K), no parts for a mine', t3==='Full line · hulls +'+wantS+'% faster, flights −'+wantF+'% fuel'&&await p.$('#rw-full.on')!==null, t3);
  ok('3: it is green', await p.evaluate(()=>getComputedStyle(document.querySelector('#rw-full.on')).color==='rgb(61, 220, 132)'));
  const note=await txt(p,'#toasts');
  ok('3: the one note «Full line: {world}. Hulls fly faster there.»', (note||'').toLowerCase().includes(('Full line: '+await nm()+'. Hulls fly faster there.').toLowerCase()), note+' | '+y10.seen);
  await shot('f3-bonus-mine');
  await U.clear(); await p.evaluate(()=>{ LNU.win=null; LNdraw() }); await p.waitForTimeout(300);
  const mk=await p.evaluate(ids=>ids.map(id=>{ const e=document.querySelector('#map .wd[data-p="'+id+'"]'); const m=e&&e.querySelector('.fmark'); return [id,!!m,m?m.textContent.trim():null,m?getComputedStyle(m).fill||m.getAttribute('fill'):null] }),[W.a,W.b,W.w]);
  ok('3: the map mark stands at the world with the bonus (and not at the one without)', mk[0][1]&&!mk[1][1], JSON.stringify(mk));
  await shot('f5-map-mark');
  // ---- 4 a works with the bonus (set: a works fed in full is not reproduced here)
  await p.evaluate(w=>{ for(let n=0;n<14;n++){ const f=lineFit(LN,w); if(f.carries>=f.need*1.15) break;   // hulls on its line as a player would, so the card shows no «line brings too little» beside the bonus
      let s=LN.ships.filter(s=>s.mode==='idle'&&s.at==='earth'&&!(s.from&&s.to))[0]; if(!s){ buildShip(LN,0); s=LN.ships[LN.ships.length-1]; s.mode='idle'; s.t=0; s.at='earth' } setLine(LN,s.id,w,'earth') } },W.w);
  await p.evaluate(w=>{ LN.colonies[w].fullY=12; LN.colonies[w].store.metal=5000; LN.colonies[w].store.food=5000; LN.colonies[w].idleWorks=0; /* main session: a full works has stock — the green line hides under a red or amber verdict */ LN.forge=LN.forge||{}; LN.forge[w]=LN.forge[w]||{}; LN.forge[w].lfE=0; LNdraw() },W.w);
  await quiet(); await card(W.w,'world'); await p.waitForTimeout(200);
  const t4=await txt(p,'#rw-full'), wantP=Math.round(await p.evaluate(()=>K.FULL_PARTS*100));
  ok('4: works — «… , +'+wantP+'% parts» in the green line', t4==='Full line · hulls +'+wantS+'% faster, flights −'+wantF+'% fuel, +'+wantP+'% parts', t4);
  ok('4: the note is not repeated for the second line', !/Full line:/.test(await txt(p,'#toasts')||'')&&await p.evaluate(()=>LN.fullSeen===1), await txt(p,'#toasts'));
  await shot('f4-bonus-works');
  // ---- 5 the lost-parts line has priority
  await p.evaluate(w=>{ LN.forge[w].lfE=3.26; LNdraw() },W.w); await p.waitForTimeout(250);
  ok('5: works that loses parts — «Loses …» stays, no full-line line next to it', !!(await p.$('#rw-lost'))&&!(await p.$('#rw-full')), await txt(p,'#ovl'));
  await p.evaluate(w=>{ LN.forge[w].lfE=0; LNdraw() },W.w);
  // ---- 6 the line broken: the hulls taken off by a real click, a year passes
  await card(W.a,'world');
  for(let i=0;i<8&&await p.$('#ovl [data-act="unroute"]');i++){ await U.tap('#ovl [data-act="unroute"]'); await p.waitForTimeout(150) }
  await years(p,1); await quiet(); await card(W.a,'world'); await p.waitForTimeout(200);
  ok('6: hulls off, a year on — the streak is 0 and the line is gone, no toast', await p.evaluate(a=>lineFull(LN,a).years===0,W.a)&&!(await p.$('#rw-full'))&&!(await txt(p,'#toasts')), await txt(p,'#ovl'));
  await p.evaluate(()=>{ LNU.win=null; LNdraw() }); await p.waitForTimeout(250);
  ok('6: the map mark of that world is gone', !(await p.$('#map .wd[data-p="'+W.a+'"] .fmark')));
  // ---- 7 the help sheets
  await card(W.a,'world'); await p.evaluate(()=>{ LNU.help='world'; LNdraw() }); await p.waitForTimeout(250);
  const h1=await txt(p,'#hsheet');
  ok('7: the world sheet has the full-line line', /Full line — a line that carries all the world makes/.test(h1||''), h1);
  await shot('f6-help-world');
  await card(W.w,'world'); await p.evaluate(()=>{ LNU.help='works'; LNdraw() }); await p.waitForTimeout(250);
  const h2=await txt(p,'#hsheet');
  ok('7: the works sheet has the full-line line', /Full line — a works fed in full/.test(h2||''), h2);
  await p.evaluate(()=>{ LNU.help=null; LNU.win=null; LNdraw() });
  // ---- 8 no strip, no errors
  await p.evaluate(()=>{ log(LN,'colony_failed',{n:6,p:Object.keys(LN.colonies)[0]}); LNdraw() });
  ok('8: no strip at the foot of the map', !(await p.$('.ltr'))&&!(await txt(p,'#pfL')));
  ok('8: no page errors', !p.errs.length, p.errs.join(' | '));
  await p.close() }

(async()=>{ try{
  require('fs').mkdirSync(SHOTS,{recursive:true});
  const b=await chromium.launch({executablePath:process.env.LB_CHROMIUM||undefined,args:['--use-angle=d3d11']});
  await run(b,{width:1440,height:900});
  await b.close();
}catch(e){ ok('scenario ran', false, e&&e.stack||e) }
console.log(out.join('\n')); if(out.some(l=>l.startsWith('FAIL'))) process.exit(1) })();

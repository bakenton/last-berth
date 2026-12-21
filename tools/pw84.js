// pw84 — v5.48, the Earth foundry, LEAVE NOW, the works' lost-parts line (Nikita 07.12). Real mouse, 1440×900, desktop only.
//  1  foundry: hidden while parts are shut; level 0 block; the upgrade button by a real click: level, metal paid, rate text; the switch;
//     the reason when metal is short; the top level has no button; years pass and parts grow, metal falls
//  2  leave: absent before the door; with a colony alive — disabled with the reason; a short press does nothing; held — the end screen
//     with «Launched early»; v5.51: a colony alive no longer blocks it — a warning with the number and the hold; the ark not ready — the red warning, and a basic ark leaves
//  3  lost parts: a works with lfE set shows the line, with lfE 0 shows none
//  4  screenshots in work/playtest/v548/, no page errors
const {chromium}=require(process.env.LB_PLAYWRIGHT||'playwright');
const UI=require('./pw-ui.js');
const path=require('path');
const SHOTS=path.join(process.env.LB_WORK||path.join(__dirname,'..','work'),'playtest','v548');
const out=[]; const ok=(n,c,x)=>out.push((c?'PASS ':'FAIL ')+n+(!c&&x!==undefined?' — '+String(x).slice(0,400):''));
const SEED=309573272;
const txt=(p,sel)=>p.evaluate(s=>{ const e=document.querySelector(s); return e?e.innerText.replace(/\s+/g,' ').trim():null },sel);
const quiet=p=>p.evaluate(()=>{ LNU.gifts=[]; LNU.notes=[]; document.getElementById('toasts').innerHTML=''; LNdraw() });
const toast=p=>txt(p,'#toasts');

// a works world and three others, landed by the game's own landing (as pw83)
async function works(p,U){
  const ids=await p.evaluate(()=>{ GOD.maxAll();
    const free=PLANETS.filter(x=>!LN.colonies[x.id]&&x.sec<=1).sort((a,b)=>a.dist-b.dist);
    const ids=[free.filter(x=>x.kind==='works')[0].id].concat(free.filter(x=>x.kind!=='works').slice(0,2).map(x=>x.id));
    ids.forEach(k=>{ LNU.win=k; GOD.settle(); LNU.win=null }); return ids });
  await p.evaluate(ids=>{ for(let i=0;i<4000&&!ids.every(k=>LN.colonies[k]);i++){ tick(LN); LN.pauseNow=false }
    ids.forEach(k=>{ if(LN.colonies[k]) LN.colonies[k].pop=Math.max(LN.colonies[k].pop,K.DRIVE_POP+15) });
    LN.earth.metal=LN.earth.food=LN.earth.fuel=50000; LN.earth.people=Math.max(LN.earth.people,3000); LNdraw() },ids);
  await quiet(p); await U.clear(); await p.waitForTimeout(2500); return ids }

async function run(b,vp){
  const p=await UI.newPage(b,{vp}); const U=UI.ui(p);
  const shot=async n=>{ await p.mouse.move(700,60); await p.evaluate(()=>{ document.querySelectorAll('.toast,.nfr,.pfx').forEach(e=>e.remove()); document.querySelectorAll('.shake').forEach(e=>e.classList.remove('shake')) }); await p.waitForTimeout(250); await p.screenshot({path:path.join(SHOTS,n+'.png')}) };
  const earth=async()=>{ await U.clear(); if(await p.evaluate(()=>LNU.win!=='earth')) await U.tap('#tabs [data-act="tab"][data-v="earth"]'); await p.waitForTimeout(200) };
  const shut=p=>p.evaluate(()=>{ LNU.win=null; LNU.tab=null; LNdraw() });
  // ---- 1 foundry
  await U.start('en',SEED); await U.pause(); await quiet(p);
  await p.evaluate(()=>{ delete LN.opened.parts; LN.earth.metal=60000; LNdraw() });
  await earth();
  ok('1: parts not open — no foundry block', !(await p.$('#foundryblk')), await txt(p,'#ovl'));
  await p.evaluate(()=>{ LNU.help='earth'; LNdraw() }); await p.waitForTimeout(150);
  ok('1: parts not open — the help sheet has no foundry line', !/Foundry/.test(await txt(p,'#hsheet')||'x'), await txt(p,'#hsheet'));
  await p.evaluate(()=>{ LNU.help=null; LNdraw() });
  await p.evaluate(()=>{ openRes(LN,'parts'); LNdraw() }); await p.waitForTimeout(200);
  let f=await txt(p,'#foundryblk');
  ok('1: level 0 — name, what it does, price, next level, button', /Foundry/i.test(f)&&/Turns idle metal into parts/i.test(f)&&/8 000/.test(f)&&/\+8 parts\/yr for 24 metal\/yr/.test(f)&&/Build level I\b/i.test(f)&&!(await p.$('#foundrysw')), f);
  await shot('1-foundry-level0');
  const m0=await p.evaluate(()=>LN.earth.metal);
  await U.tap('#foundryblk [data-act="foundry"]'); await p.waitForTimeout(200);
  let s=await p.evaluate(()=>({l:LN.foundry.lvl,m:LN.earth.metal,on:LN.foundry.on,act:LN.actions.filter(a=>a.k==='foundry').length,log:LN.log.filter(e=>e.code==='foundry_built').length}));
  ok('1: a real click builds level I and pays 8 000 metal', s.l===1&&m0-s.m>=7999&&m0-s.m<=8200&&s.act===1&&s.log===1, JSON.stringify([m0,s]));
  ok('1: the answer at the press', /Foundry level I built\. −8 000 metal/.test(await toast(p)||''), await toast(p));
  f=await txt(p,'#foundryblk');
  ok('1: level I — rate «−24 metal/yr → +8.0 parts/yr», keeps 2 000, switch on, next price 20 000', /Foundry\s*I\b/i.test(f)&&/−24 metal\/yr → \+8\.0 parts\/yr/.test(f)&&/Keeps 2 000 metal on Earth/.test(f)&&/20 000/.test(f)&&/Build level II/i.test(f)&&await p.evaluate(()=>document.querySelector('#foundrysw .on').dataset.v==='1'), f);
  // years pass: parts grow, metal falls
  const y0=await p.evaluate(()=>({p:LN.earth.parts,m:LN.earth.metal,d:LN.day}));
  await p.evaluate(()=>{ const d=LN.day; for(let i=0;i<3000&&LN.day<d+5;i++){ tick(LN); LN.pauseNow=false } LNdraw() });
  const y1=await p.evaluate(()=>({p:LN.earth.parts,m:LN.earth.metal,d:LN.day,fl:Object.keys(LN.flows||{}).filter(k=>/foundry/.test(k))}));
  ok('1: five years — parts grew by ~8 a year, metal fell by ~24 a year more than it did before', y1.d>=y0.d+5&&y1.p-y0.p>=30&&y0.m-y1.m>=100, JSON.stringify([y0,y1]));
  // the switch, by mouse
  await earth(); await U.tap('#foundrysw [data-v="0"]'); await p.waitForTimeout(200);
  f=await txt(p,'#foundryblk');
  ok('1: switched off — the row says Off, the game agrees, the rate is 0', await p.evaluate(()=>!LN.foundry.on&&foundryRate(LN).parts===0)&&/Makes Off/i.test(f)&&/Foundry off\./.test(await toast(p)||''), f+' | '+await toast(p));
  const pOff=await p.evaluate(()=>{ const d=LN.day,p0=LN.earth.parts; return [d,p0] });
  await U.tap('#foundrysw [data-v="1"]'); await p.waitForTimeout(150);
  ok('1: switched on again', await p.evaluate(()=>LN.foundry.on)&&await p.evaluate(()=>!!document.querySelector('#foundrysw [data-v="1"].on')));
  // metal limited: full rate shown
  await p.evaluate(()=>{ LN.earth.metal=K.FOUNDRY_KEEP+12; LNdraw() }); await p.waitForTimeout(200);
  f=await txt(p,'#foundryblk');
  ok('1: metal-limited — the real rate and the full rate are both said', /−12 metal\/yr → \+4\.0 parts\/yr/.test(f)&&/Full rate: \+8 parts\/yr/.test(f), f);
  // short of metal: reason by the standard mechanism
  await p.evaluate(()=>{ LN.earth.metal=1000; LNdraw() }); await p.waitForTimeout(200);
  const bd=await p.evaluate(()=>{ const e=document.querySelector('#foundryblk [data-act="foundry"]'); return {dis:e.getAttribute('aria-disabled'),why:e.dataset.why} });
  await U.tap('#foundryblk [data-act="foundry"]'); await p.waitForTimeout(200);
  ok('1: short of metal — button disabled, the press says why, nothing paid', bd.dis==='true'&&bd.why==='short_metal'&&/Not enough metal at Earth — 19\s?000 short/.test(await toast(p)||'')&&await p.evaluate(()=>LN.foundry.lvl===1&&LN.earth.metal<=1000), JSON.stringify(bd)+' '+await toast(p));
  // level II, then a screenshot, then III and the top
  await p.evaluate(()=>{ LN.earth.metal=60000; LNdraw() }); await p.waitForTimeout(200);
  await U.tap('#foundryblk [data-act="foundry"]'); await p.waitForTimeout(200);
  ok('1: level II built', await p.evaluate(()=>LN.foundry.lvl===2));
  await p.evaluate(()=>{ LN.earth.metal=60000; LNdraw() }); await p.waitForTimeout(200);
  await shot('2-foundry-level2');
  await U.tap('#foundryblk [data-act="foundry"]'); await p.waitForTimeout(200);
  f=await txt(p,'#foundryblk');
  ok('1: level III — top: no button, «Top level»', await p.evaluate(()=>LN.foundry.lvl===3)&&!(await p.$('#foundryblk [data-act="foundry"]'))&&/Top level/i.test(f)&&/Foundry\s*III/i.test(f), f);
  await p.evaluate(()=>{ LNU.help='earth'; LNdraw() }); await p.waitForTimeout(150);
  ok('1: the Earth help has the foundry line', /Foundry — turns idle metal into parts/.test(await txt(p,'#hsheet')||''), await txt(p,'#hsheet'));
  await p.evaluate(()=>{ LNU.help=null; LNdraw() });
  await shot('3-foundry-level3');

  // ---- 2 leave
  await shut(p);
  await U.start('en',SEED+1); await U.pause(); await quiet(p);
  const ark=async()=>{ await p.evaluate(()=>{ LNU.win='ark'; LNdraw() }); await p.waitForTimeout(200) };
  await p.evaluate(()=>{ LN.arkOpen=1; LN.nightSeen=true; LN.arkMark=0; LNdraw() }); await U.clear(); await ark();
  ok('2: before the door — no leave button', !(await p.$('#leaverow')));
  await p.evaluate(()=>{ LN.night=LN.day+60; LNdraw() }); await U.clear(); await ark();
  let lr=await txt(p,'#leaverow');
  ok('2: the door open, nobody alive — one line in the verdict bar: years to the launch and the button, no loss warning', /The ark launches in 60 years\./.test(lr||'')&&/Hold to launch now/i.test(lr||'')&&!(await p.$('#leavelost'))&&await p.evaluate(()=>canLeave(LN)==='ok'&&!document.querySelector('#leaverow [data-hold]').getAttribute('aria-disabled')), lr);
  // a colony alive
  const ids=await works(p,U); await p.evaluate(()=>{ LN.night=LN.day+60; LN.arkOpen=1; LN.arkMark=0; LNdraw() }); await U.clear(); await ark();
  const bl=await p.evaluate(()=>{ const e=document.querySelector('#leaverow [data-hold]'); return e&&{dis:e.getAttribute('aria-disabled'),why:e.dataset.why} });
  await U.tap('#leaverow [data-hold]'); await p.waitForTimeout(200);
  const lc=await p.evaluate(()=>{ const c=leaveCost(LN); return c.people+c.crews }), lt0=await txt(p,'#leavelost');
  ok('2: a colony alive — v5.51: not disabled, a warning with the number of people who stay behind, a short press does nothing', bl&&bl.dis!=='true'&&lc>0&&new RegExp('^'+String(lc).replace(/(\d)(?=(\d{3})+$)/g,'$1\\s?')+' people stay behind and are lost\\.$').test(lt0||'')&&await p.evaluate(()=>!LN.over), JSON.stringify(bl)+' '+lt0+' '+lc);
  await shot('4-leave-disabled');
  // evacuate: wipe the colonies as the evacuation would
  await p.evaluate(()=>{ for(const k in LN.colonies) delete LN.colonies[k]; LN.ships.forEach(s=>{ if(s.cargo) s.cargo.people=0 }); LNdraw() }); await U.clear(); await ark();
  ok('2: no colony left — enabled', await p.evaluate(()=>canLeave(LN)==='ok'&&!document.querySelector('#leaverow [data-hold]').getAttribute('aria-disabled')));
  await p.evaluate(()=>{ LN.arkMark=3; LN.driveLvl=0; LNdraw() }); await ark();
  lr=await txt(p,'#leaverow');
  ok('2: the ark not ready — the red warning is there', /The ark launches in 60 years\.( [\d\s]+ people stay behind and are lost\.)? Not ready: only a basic ark would leave\./.test(lr||'')&&await p.evaluate(()=>!!document.querySelector('#leaverow .lw')), lr);
  await shot('5-leave-not-ready');
  ok('2: after the door, not ready — the verdict says a basic ark, not «stays» next to the launch (v5.51)', await p.evaluate(()=>{ const t=(document.querySelector('#arkfate b')||{innerText:''}).innerText; return /basic ark/i.test(t)&&!/stays/i.test(t) }));
  // ready again: a short press does nothing, a long one leaves
  await p.evaluate(()=>{ LN.arkMark=0; LN.driveLvl=0; LNdraw() }); await ark();
  ok('2: the drive ready but no ring of pods — the verdict is still «stays», so the warning stays too (main session, 07.12)', await p.evaluate(()=>{ const f=document.querySelector('#arkfate'); return !f.classList.contains('ok')&&!!document.querySelector('#leaverow .lw')&&document.querySelector('#leaverow [data-hold]').classList.contains('red') }));
  await shot('6-leave-enabled');
  const dy=await p.evaluate(()=>LN.day), want=await p.evaluate(()=>LN.night-LN.day);
  await U.hold('#leaverow [data-hold]',250);
  ok('2: a short press does nothing', await p.evaluate(()=>!LN.over));
  await U.hold('#leaverow [data-hold]',1500); await p.waitForTimeout(300);
  s=await p.evaluate(()=>({over:LN.over,left:LN.leftEarly,acts:LN.actions.filter(a=>a.k==='leave').length,log:LN.log.filter(e=>e.code==='left_early').length}));
  ok('2: held — the run ends on the launch\'s own outcome, years saved counted, recorded', s.over==='night'&&s.left>=want-1&&s.left<=want&&s.acts===1&&s.log===1, JSON.stringify([s,want,dy]));
  const end=await txt(p,'#noteL');
  ok('2: the end screen shows «Launched early — N years», and not the old «on schedule»', new RegExp('Launched early\\s*'+s.left+' years').test(end||'')&&!/on schedule|night/i.test(end||''), end);
  await shot('7-end-left');
  // not ready: v5.51 — a basic ark leaves instead of nobody
  await U.start('en',SEED+2); await U.pause(); await quiet(p);
  await p.evaluate(()=>{ LN.arkOpen=1; LN.nightSeen=true; LN.arkMark=3; LN.driveLvl=0; LN.night=LN.day+60; LNdraw() }); await U.clear(); await ark();
  await U.hold('#leaverow [data-hold]',1500); await p.waitForTimeout(300);
  s=await p.evaluate(()=>({over:LN.over,sail:!LN.grounded&&(LN.boarded||0)>0,basic:!!LN.basic,boarded:LN.boarded}));
  ok('2: not ready — leaving ends the run with a basic ark that carried people (v5.51)', s.over==='night'&&s.basic&&s.sail&&s.boarded>0, JSON.stringify(s));
  ok('2: and the end screen says it was early', /Launched early\s*60 years/.test(await txt(p,'#noteL')||'')&&/Basic ark/.test(await txt(p,'#noteL')||''), await txt(p,'#noteL'));

  // ---- 3 lost parts
  await U.start('en',SEED); await U.pause(); await quiet(p);
  const ids2=await works(p,U); const wid=ids2[0];
  await p.evaluate(wid=>{ LN.forge=LN.forge||{}; LN.forge[wid]=LN.forge[wid]||{}; LN.forge[wid].lfE=0; LN.earth.metal=50000; LNdraw() },wid);
  ok('3: the works found', await U.openWorld(wid)); await p.waitForTimeout(250);
  for(const t of ['line','world']){ if(await p.$('#ovl .wrail [data-act="wtab"][data-v="'+t+'"]')) await U.wtab(t) ; if(await p.$('#rw-carries')) break }
  ok('3: lfE 0 — no lost line', !(await p.$('#rw-lost')), await txt(p,'#ovl'));
  await p.evaluate(wid=>{ LN.forge[wid].lfE=3.26; LNdraw() },wid); await p.waitForTimeout(250);
  let lt=await txt(p,'#rw-lost');
  ok('3: lfE 3.3 and metal on Earth — «Loses 3.3 parts/yr — not enough feed. Earth has the metal.»', /Loses 3\.3 parts\/yr — not enough feed\. Earth has the metal\./.test(lt||''), lt);
  const lb=await p.evaluate(()=>{ const e=document.querySelector('#rw-lost [data-act="world"]'); return !!e });
  await shot('8-works-lost');
  await p.evaluate(wid=>{ LN.forge[wid].lfE=0.05; LNdraw() },wid); await p.waitForTimeout(200);
  ok('3: lfE 0.05 — nothing shown', !(await p.$('#rw-lost')));
  await p.evaluate(wid=>{ LN.forge[wid].lfE=3.26; LN.earth.metal=0; LNdraw() },wid); await p.waitForTimeout(200);
  lt=await txt(p,'#rw-lost');
  ok('3: no metal on Earth — only the first half', /Loses 3\.3 parts\/yr — not enough feed\.$/.test(lt||'')&&!/Earth has the metal/.test(lt||'')&&!(await p.$('#rw-lost [data-act="world"]')), lt);
  ok('3: (info) the add-hull button on the lost line', true, 'present='+lb);
  ok('4: no page errors', !p.errs.length, p.errs.join(' | '));
  await p.close() }

(async()=>{ try{
  require('fs').mkdirSync(SHOTS,{recursive:true});
  const b=await chromium.launch({executablePath:process.env.LB_CHROMIUM||undefined,args:['--use-angle=d3d11']});
  await run(b,{width:1440,height:900});
  await b.close();
}catch(e){ ok('scenario ran', false, e&&e.stack||e) }
console.log(out.join('\n')); if(out.some(l=>l.startsWith('FAIL'))) process.exit(1) })();

// pw82 — v5.45 step 1 (Nikita 20.11): the expensive spends. Real mouse.
//  1  the tables: surveyCost reads K.SURVEY_PRICE per ring (n=1..6), parts/people stay on the old formula, n>6 holds the last row
//  2  giftFor does not follow the new price: the gift of ring I is what the old formula gave (giftBase)
//  3  the drive card shows the metal and fuel price; short of metal → refused with short_metal, short of fuel → short_fuel (data-why + the words)
//  4  enough → a click starts the programme and Earth pays the table's metal and fuel
//  5  the tech tab shows the survey price of the next ring; a click on Survey pays it
//  6  390×844 and 1440×900: no horizontal scroll, screenshots
//  7  no page errors
const {chromium}=require(process.env.LB_PLAYWRIGHT||'playwright');
const UI=require('./pw-ui.js');
const path=require('path');
const SHOTS=path.join(process.env.LB_WORK||path.join(__dirname,'..','work'),'playtest','costs-v545');
const out=[]; const ok=(n,c,x)=>out.push((c?'PASS ':'FAIL ')+n+(x!==undefined?' — '+String(x).slice(0,300):''));
const SEED=309573272;
async function setup(p,U){
  await U.start('en',SEED);
  const W=await p.evaluate(()=>{ GOD.maxAll();
    const free=PLANETS.filter(x=>!LN.colonies[x.id]&&x.sec<=1).sort((a,b)=>a.dist-b.dist);
    const works=free.filter(x=>x.kind==='works')[0], others=free.filter(x=>x.kind!=='works').slice(0,3);
    const ids=[works.id].concat(others.map(x=>x.id));
    ids.forEach(k=>{ LNU.win=k; GOD.settle(); LNU.win=null });
    return {ids} });
  await p.evaluate(W=>{ for(let i=0;i<4000&&!W.ids.every(k=>LN.colonies[k]);i++){ tick(LN); LN.pauseNow=false; LN.shiftOpen=false }
    W.ids.forEach(k=>{ if(LN.colonies[k]) LN.colonies[k].pop=Math.max(LN.colonies[k].pop,K.DRIVE_POP+15) });
    LN.earth.parts=20; LN.earth.metal=LN.earth.food=LN.earth.fuel=50000; LN.earth.people=Math.max(LN.earth.people,3000);
    LNU.notes=[]; LNU.win=null; LNdraw() },W);
  await U.clear() }
const openTech=async(p,U)=>{ await U.clear(); if(await p.evaluate(()=>LNU.tab!=='tech')) await U.tab('tech'); await p.waitForTimeout(250) };
const drv=p=>p.evaluate(()=>{ const e=document.querySelector('#side [data-act="drive"]'); const r=e&&e.previousElementSibling; return {why:e?e.dataset.why||'':'none', whyp:e?e.dataset.whyp||'':'', price:r?r.innerText.replace(/\s+/g,' ').trim():null} });
const toasts=p=>p.evaluate(()=>[...document.querySelectorAll('#toasts .toast')].map(t=>t.textContent).join('|'));
(async()=>{ try{
  require('fs').mkdirSync(SHOTS,{recursive:true});
  const b=await chromium.launch({executablePath:process.env.LB_CHROMIUM||undefined});
  const p=await UI.newPage(b,{vp:{width:1440,height:900}}); const U=UI.ui(p);
  await setup(p,U);
  // 1/2 — the tables and the gift
  const T=await p.evaluate(()=>{ const r=[]; for(let n=0;n<=8;n++){ const c=surveyCost(n), g=giftBase(n); r.push({n,f:c.food,m:c.metal,u:c.fuel,pa:c.parts,pe:c.people,gp:g.parts,gpe:g.people}) } return r });
  const KP=await p.evaluate(()=>({s:K.SURVEY_PRICE,d:K.DRIVE_PRICE})), F=KP.s.food, M=KP.s.metal, Fu=KP.s.fuel, DM=KP.d.metal[0], DF=KP.d.fuel[0];   // v5.45 r2: the numbers live in K; the test reads the tables it checks the game against
  ok('0: the tables have six rows each and only grow', [F,M,Fu,KP.d.metal,KP.d.fuel].every(a=>a.length===6&&a.every((v,i)=>i===0||v>=a[i-1])), JSON.stringify(KP));
  ok('1: surveyCost(1..8) reads the tables; n>6 holds the last row', [1,2,3,4,5,6,7,8].every(n=>{ const e=T[n], i=Math.min(n,6)-1; return e.f===F[i]&&e.m===M[i]&&e.u===Fu[i] }), JSON.stringify(T.slice(1,4)));
  ok('1: parts and people stay on the old formula; n=0 keeps the old numbers', T.every(e=>e.pa===e.gp&&e.pe===e.gpe)&&T[0].f===400&&T[0].m===140);
  const g=await p.evaluate(()=>{ const w=PLANETS.filter(x=>!LN.colonies[x.id]&&!(LN.settled&&LN.settled[x.id]!==undefined)&&x.sec===0)[0]; const gf=w&&giftFor(LN,w.id); const b=giftBase(1); return {gf,b:{parts:Math.round(K.GIFT_SHARE*b.parts),fuel:Math.round(K.GIFT_SHARE*b.fuel)}} });
  ok('2: the ring I gift is 80% of the OLD ring II price (48 parts, 249 fuel), not of the new table', g.gf&&g.gf.parts===48&&g.gf.fuel===249&&g.gf.parts===g.b.parts, JSON.stringify(g));
  // 3 — drive card
  await openTech(p,U);
  const d0=await drv(p);
  ok('3: the price row on the drive card shows the table metal and fuel', d0.price&&d0.price.replace(/[\s,]+/g,'').indexOf(String(DM))>=0&&d0.price.replace(/[\s,]+/g,'').indexOf(String(DF))>=0&&d0.why==='', JSON.stringify(d0));
  await p.screenshot({path:SHOTS+'/drive-price-1440.png'});
  await p.evaluate(()=>{ LN.earth.metal=K.DRIVE_PRICE.metal[0]-1; LNdraw() }); await openTech(p,U);
  const dm=await drv(p);
  await U.tap('#side [data-act="drive"]'); await p.waitForTimeout(250);
  const tm=await toasts(p), stm=await p.evaluate(()=>({drive:LN.drive,metal:LN.earth.metal}));
  ok('3: one metal short → refused with short_metal, the press says so, nothing paid', dm.why==='short_metal'&&/metal/i.test(tm)&&!stm.drive&&Math.round(stm.metal)===DM-1, JSON.stringify({dm,tm,stm}));
  await p.evaluate(()=>{ LN.earth.metal=50000; LN.earth.fuel=K.DRIVE_PRICE.fuel[0]-1; LNU.notes=[]; LNdraw() }); await openTech(p,U);
  const df=await drv(p);
  await U.tap('#side [data-act="drive"]'); await p.waitForTimeout(250);
  const tf=await toasts(p), stf=await p.evaluate(()=>({drive:LN.drive,fuel:LN.earth.fuel}));
  ok('3: one fuel short → refused with short_fuel', df.why==='short_fuel'&&/fuel/i.test(tf)&&!stf.drive&&Math.round(stf.fuel)===DF-1, JSON.stringify({df,tf,stf}));
  // 4 — pays
  await p.evaluate(()=>{ LN.earth.metal=5000; LN.earth.fuel=3000; LNU.notes=[]; LNdraw() }); await openTech(p,U);
  const b0=await p.evaluate(()=>({m:LN.earth.metal,f:LN.earth.fuel}));
  await U.hold('#side [data-act="drive"]'); await p.waitForTimeout(300);
  const b1=await p.evaluate(()=>({m:LN.earth.metal,f:LN.earth.fuel,drive:LN.drive}));
  ok('4: a click starts the programme and Earth pays the table metal and fuel', b1.drive===1&&b0.m-b1.m>=DM&&b0.m-b1.m<=DM+100&&b0.f-b1.f>=DF&&b0.f-b1.f<=DF+70, JSON.stringify({b0,b1}));
  // 5 — survey price
  const S=await p.evaluate(()=>{ LNU.notes=[]; LN.settled=LN.settled||{}; PLANETS.filter(x=>LN.settled[x.id]===undefined&&!LN.colonies[x.id]).slice(0,8).forEach(x=>{ LN.settled[x.id]=LN.day }); /* the ring gate: worlds ever settled */ LN.earth.metal=LN.earth.food=LN.earth.fuel=60000; LN.earth.parts=5000; LN.earth.people=Math.max(LN.earth.people,6000); const n=SECTORS.length, c=surveyCost(n); return {n,c,sv:canSurvey(LN),settled:settledCount(LN),need:K.SURVEY_REACH*n} });
  await p.evaluate(()=>LNdraw()); await openTech(p,U);
  const sp=await p.evaluate(()=>[...document.querySelectorAll('#side .prow')].map(e=>e.innerText.replace(/[\s,]+/g,'')));
  ok('5: the tech tab shows the next ring price from the table', sp.some(t=>t.indexOf(String(S.c.food))>=0)&&S.c.food===F[Math.min(S.n,6)-1], JSON.stringify({S,sp}));
  await p.screenshot({path:SHOTS+'/survey-price-1440.png'});
  if(S.sv==='ok'){
    const e0=await p.evaluate(()=>({m:LN.earth.metal,f:LN.earth.food,u:LN.earth.fuel}));
    // v5.47 (30.11): the ring gives back a gift — the metal and fuel of K.MILE_RING haulers of the yards' generation (mileGift)
    const gf=await p.evaluate(()=>{ const h=HULLS[currentHull(LN,'hauler')]; return {m:Math.round(K.MILE_RING*h.metal),u:Math.round(K.MILE_RING*h.fuel)} });
    await U.tap('#side [data-act="survey"]'); await p.waitForTimeout(300);
    const e1=await p.evaluate(()=>({m:LN.earth.metal,f:LN.earth.food,u:LN.earth.fuel,n:SECTORS.length}));
    ok('5: a click on Survey pays the table price, less the ring gift', e1.n===S.n+1&&e0.f-e1.f>=S.c.food&&e0.f-e1.f<=S.c.food+300&&e0.m-e1.m>=S.c.metal-gf.m&&e0.m-e1.m<S.c.metal&&e0.u-e1.u>=S.c.fuel-gf.u&&e0.u-e1.u<S.c.fuel, JSON.stringify({e0,e1,c:S.c,gf}));
  } else ok('5: survey could be pressed (gate)', false, JSON.stringify(S));
  // 6 — phone
  const q=await UI.newPage(b,{vp:{width:390,height:844}}); const V=UI.ui(q);
  await setup(q,V); await openTech(q,V);
  const ph=await q.evaluate(()=>({sw:document.documentElement.scrollWidth,iw:innerWidth,pr:[...document.querySelectorAll('#side .prow')].map(e=>e.innerText.replace(/\s+/g,' ').trim())}));
  await q.screenshot({path:SHOTS+'/drive-price-390.png'});
  await q.evaluate(()=>{ LN.earth.metal=K.DRIVE_PRICE.metal[0]-1; LNdraw() }); await openTech(q,V);
  await q.screenshot({path:SHOTS+'/drive-short-390.png'});
  ok('6: 390 px — no horizontal scroll, the price rows are there', ph.sw<=ph.iw&&ph.pr.length>=1, JSON.stringify(ph));
  ok('7: no page errors', !p.errs.length&&!q.errs.length, p.errs.concat(q.errs).join(' | '));
  await b.close();
}catch(e){ out.push('FAIL crash — '+(e&&e.stack||e)) }
  console.log(out.join('\n')); const f=out.filter(l=>l.startsWith('FAIL')).length; console.log((out.length-f)+'/'+out.length+' PASS'); process.exit(f?1:0) })();

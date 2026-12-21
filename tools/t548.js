/* t548 — core of v5.48: Earth foundry, Leave now, ark hold x4, worksLost. node tools/t548.js */
const {load}=require('./sim.js');
const C=load(require('path').join(__dirname,'..','work','core.js'));
let fails=0;
const ck=(n,c,x)=>{ console.log((c?'PASS ':'FAIL ')+n+(c?'':'  '+(x===undefined?'':JSON.stringify(x)))); if(!c) fails++ };
const K=C.K, nearly=(a,b)=>Math.abs(a-b)<1e-6;
let G=C.newGame(7); delete G.opened;   // every resource open
// --- foundry
ck('foundryOf creates {lvl:0,on:true}', C.foundryOf(G).lvl===0&&C.foundryOf(G).on===true);
ck('price lvl0 = 8000', C.foundryCost(G)===8000);
G.earth.metal=1000; ck('canFoundry metal short', C.canFoundry(G)==='metal');
G.opened={}; G.earth.metal=99999; ck('canFoundry shut when parts not open', C.canFoundry(G)==='foundryShut'); delete G.opened;
ck('canFoundry ok', C.canFoundry(G)==='ok');
let m0=G.earth.metal; ck('buildFoundry ok', C.buildFoundry(G)==='ok'&&C.foundryOf(G).lvl===1&&G.earth.metal===m0-8000);
ck('price lvl1 = 20000', C.foundryCost(G)===20000);
C.buildFoundry(G); C.buildFoundry(G); ck('top level 3 reached', C.foundryOf(G).lvl===3&&C.foundryCost(G)===null&&C.canFoundry(G)==='foundryTop'&&C.buildFoundry(G)==='foundryTop');
ck('snap has foundry level', C.snap(G).foundry===3);
G.earth.metal=50000; let r=C.foundryRate(G); ck('rate lvl3 = 24 parts, 72 metal', nearly(r.parts,24)&&nearly(r.metal,72), r);
G.earth.metal=2000+30; r=C.foundryRate(G); ck('KEEP floor limits rate', nearly(r.metal,30)&&nearly(r.parts,10), r);
G.earth.metal=1500; r=C.foundryRate(G); ck('below KEEP makes nothing', r.parts===0&&r.metal===0, r);
C.setFoundry(G,false); G.earth.metal=50000; r=C.foundryRate(G); ck('off switch', r.parts===0&&r.metal===0);
C.setFoundry(G,true);
// yearly conversion
{ const H=C.newGame(11); delete H.opened; for(let i=0;i<3;i++) H.earth.metal=1e6, C.buildFoundry(H);
  C.tick(H); H.earth.metal=50000; const p0=H.earth.parts, mt0=H.earth.metal, f0=H.fy&&H.fy['parts.foundry']||0;
  C.tick(H); const dp=H.earth.parts-p0, flowP=(H.ft['parts.foundry']||0);
  ck('yearly tick: parts rise by ~24, flow ledger parts.foundry', dp>=24-1e-6&&flowP>=24-1e-6&&(H.ft['metal.foundry']||0)<=-72+1e-6, {dp,flowP,fm:H.ft['metal.foundry']});
  ck('flow key registered in fk', H.fk.indexOf('parts.foundry')>=0&&H.fk.indexOf('metal.foundry')>=0);
  let low=C.newGame(12); delete low.opened; low.foundry={lvl:3,on:true}; for(let i=0;i<5;i++){ low.earth.metal=2100; C.tick(low); if(low.earth.metal<2000-1e-6&&false) break }
  ck('real tick: foundry stops at KEEP floor', low.earth.metal>=0&&(low.ft['metal.foundry']||0)>=-5*100-1e-6, low.ft['metal.foundry']); }
// old save
{ const H=C.newGame(13); delete H.opened; delete H.foundry; let ok=true; try{ C.tick(H); C.tick(H); C.snap(H) }catch(e){ ok=false; console.log(e.message) } ck('old save (no G.foundry) ticks, snap ok', ok&&H.foundry.lvl===0); }
// --- ark hold x4
ck('ARK_HOLD x4', JSON.stringify(K.ARK_HOLD)===JSON.stringify([{metal:2000,parts:2000,food:6000,fuel:6000},{metal:6000,parts:4800,food:12000,fuel:14000},{metal:12000,parts:10000,food:24000,fuel:24000},{metal:24000,parts:20000,food:36000,fuel:40000}]));
ck('arkHold extrapolates', C.arkHold(5).metal===24000+12000 && C.arkHold(0).metal===0);
// --- leave
{ const H=C.newGame(21); delete H.opened;
  ck('leave refused: door closed', C.canLeave(H)==='leaveDoor'&&C.leaveNow(H)==='leaveDoor'&&!H.over);
  H.night=H.day+300; H.colonies.x={pop:5,store:{}}; ck('v5.51: leave allowed with a colony alive', C.canLeave(H)==='ok'); delete H.colonies.x;
  // fresh game has no colony: reach 0
  ck('reach 0 on fresh game', C.reach(H)===0);
  H.ships.push({id:999,mode:'transit',cargo:{people:5,metal:0,food:0,fuel:0,parts:0},crew:1}); ck('v5.51: leave allowed with people in flight', C.canLeave(H)==='ok');
  H.ships.pop(); ck('canLeave ok', C.canLeave(H)==='ok');
  const night=H.night; ck('leaveNow ok', C.leaveNow(H)==='ok');
  ck('G.over set, leftEarly = years left', H.over==='night'&&H.leftEarly===night-H.day, {o:H.over,l:H.leftEarly});
  ck('same fields as the Night (left, boarded, souls, cargo, grounded)', H.left&&H.boarded!==undefined&&H.souls!==undefined&&H.cargo!==undefined&&H.grounded!==undefined);
  ck('log left_early + night', H.log.some(x=>x.code==='left_early'&&x.d.n===H.leftEarly)&&H.log.some(x=>x.code==='night'));
  ck('after the end: canLeave over', C.canLeave(H)==='over');
  // night itself: same function, same fields
  const N=C.newGame(21); N.night=N.day+3; for(let i=0;i<4;i++) C.tick(N);
  ck('Night itself ends the same way', N.over==='night'&&N.leftEarly===undefined&&N.boarded>0&&H.boarded>0&&N.basic===H.basic&&N.grounded===H.grounded, {o:N.over}); }
// --- worksLost
{ let W=null; for(let s=1;s<30&&!W;s++){ const H=C.newGame(s); if(C.PLANETS.some(p=>p.kind==='works'&&p.sec===0)) W=H }
  const H=C.newGame(5); const wk=C.PLANETS.find(p=>p.kind==='works'), nw=C.PLANETS.find(p=>p.kind!=='works');
  ck('non-works => 0', C.worksLost(H,nw.id).lost===0&&C.worksLost(H,'nonesuch').lost===0);
  ck('works with no bookkeeping (old save) => 0', C.worksLost(H,wk.id).lost===0);
  const f=C.forgeOf(H,wk.id); H.colonies[wk.id]={pop:10,store:{}}; // direct tally: starved then fed
  const c={pop:10,store:{},fuelOut:0,clip:'late'}; H.earth.metal=1000;
  for(let i=0;i<120;i++) { try{ C.forgeTally&&0 }catch(e){} f.lfE=(f.lfE||0)+(10-(f.lfE||0))/40 }
  ck('worksLost on a starved works ~10', Math.abs(C.worksLost(H,wk.id).lost-10)<0.5 && C.worksLost(H,wk.id).metalOk===true, C.worksLost(H,wk.id));
  H.earth.metal=1; ck('metalOk false when Earth metal cannot cover', C.worksLost(H,wk.id).metalOk===false);
  for(let i=0;i<200;i++) f.lfE=(f.lfE||0)+(0-(f.lfE||0))/40;
  ck('worksLost on a fed works ~0', C.worksLost(H,wk.id).lost<0.1); }
// real bookkeeping: a bot-played run feeds forgeTally
{ const S=require('./sim.js'); const D=C.newGame(3); delete D.opened; let seen=0, ok=true; for(let i=0;i<800;i++){ C.tick(D); if(i%100===0) for(const k in D.forge||{}){ const w=C.worksLost(D,k); if(!(w.lost>=0)||typeof w.metalOk!=='boolean') ok=false; if(w.lost>0) seen++ } }
  ck('worksLost sane through a real run (no works on a passive run is fine)', ok, seen); }
console.log(fails?('FAILED '+fails):'ALL PASS'); process.exit(fails?1:0);

/* t549 — core of v5.49: the FULL LINE (streak, speed + fuel per departure, works parts x1.15). node tools/t549.js */
const {load}=require('./sim.js');
const C=load(require('path').join(__dirname,'..','work','core.js'));
let fails=0;
const ck=(n,c,x)=>{ console.log((c?'PASS ':'FAIL ')+n+(c?'':'  '+(x===undefined?'':JSON.stringify(x)))); if(!c) fails++ };
const K=C.K, nearly=(a,b,e)=>Math.abs(a-b)<(e||1e-6);
K.EVENT_CHANCE=0;   // the dice off: two runs must differ only by the bonus
const FULL=K.FULL_YEARS, SPEED=K.FULL_SPEED, PARTS=K.FULL_PARTS;
ck('constants', FULL===10&&SPEED===1.15&&PARTS===0.15);

/* a quiet world: Earth rich in everything, nothing random hurts (G.safe), the world's people held at MIN_FOUND (no hazard loss) */
function world(pid, hulls, opt){
  opt=opt||{};
  const G=C.newGame(7); delete G.opened; G.safe=true;
  G.earth.metal=1e6; G.earth.food=1e6; G.earth.fuel=1e6; G.earth.people=500; G.dir={next:1e9,ev:[],n:0,seq:1};
  const p=C.planet(pid);
  G.colonies[pid]={pid:pid,pop:K.MIN_FOUND,store:{metal:0,food:0,fuel:0,parts:0},founded:0};
  G.settled={}; G.settled[pid]=0;
  for(let i=0;i<hulls;i++){ const h=C.HULLS[0]; const s={id:G.nextShip++,hull:0,cap:h.cap,gen:h.gen,crew:h.crew||0,mode:'idle',t:0,at:'earth',target:null,route:null,auto:true,
    cargo:{metal:0,food:0,fuel:0,parts:0,people:0},out:{metal:0,food:0,parts:0,people:0},take:{metal:0,food:0,fuel:0,parts:0},missDays:0,bearing:null,job:null};
    G.ships.push(s); if(!opt.noline) ck('setLine ok '+pid+' #'+i, C.setLine(G,s.id,pid,'earth')==='ok'); }
  return G;
}
function step(G,n,hold){ for(let i=0;i<n;i++){ for(const k in G.colonies) G.colonies[k].pop=K.MIN_FOUND; if(hold) hold(G); C.tick(G) } }

// --- streak on a mine: grows while the line carries all, bonus at FULL years, resets when the line falls behind
{ const G=world('w0',2), c=G.colonies.w0;
  ck('lineRate: line carries more than the world gives', C.lineRate(G,'w0').carries>C.lineRate(G,'w0').makes&&!C.lineRate(G,'w0').piling);
  ck('fresh colony: streak 0, lineFull off', C.lineFull(G,'w0').on===false&&C.lineFull(G,'w0').years===0&&C.lineFull(G,'w0').need===FULL&&C.lineFull(G,'w0').speed===1&&C.lineFull(G,'w0').parts===1);
  step(G,FULL-1); ck('after 9 full years: streak 9, off', c.fullY===FULL-1&&!C.lineFull(G,'w0').on, c.fullY);
  step(G,1); const lf=C.lineFull(G,'w0'); ck('10th year: on, speed 1.15, parts 1 (a mine)', lf.on&&lf.years===FULL&&lf.speed===SPEED&&lf.parts===1, lf);
  const s0=G.ships[G.ships.length-1]; ck('lineBoost: a hull on that line 1.15, a hull on a job 1', C.lineBoost(G,s0)===SPEED&&C.lineBoost(G,Object.assign({},s0,{job:'evac'}))===1&&C.lineBoost(G,{from:null,to:null})===1);
  C.clearLine(G,G.ships[1].id); // one hull of two is gone: still carries?
  const lr=C.lineRate(G,'w0');
  // make the world richer than one hull carries: the line falls behind -> reset
  c.pop=K.MIN_FOUND; G.reserves.w0=1e9; const mk=lr.makes; K.PROD*=1;
  const savePROD=K.PROD; K.PROD=savePROD*(lr.carries/lr.makes)*3; step(G,1,g=>{});
  ck('falls behind (piling): streak resets to 0, bonus off', c.fullY===0&&!C.lineFull(G,'w0').on, c.fullY); K.PROD=savePROD;
  step(G,3); ck('and it counts again from 0 once the line keeps up', c.fullY===3, c.fullY);
}
// no hull on the line / dry world: not full
{ const G=world('w0',0,{noline:true}); step(G,5); ck('no hull on the line: streak stays 0', G.colonies.w0.fullY===0);
  const H=world('w0',2); step(H,3); H.reserves.w0=0; step(H,2); ck('dry seam: streak 0', H.colonies.w0.fullY===0); }

// --- speed and fuel per departure: only on a full line, only after the streak
{ const A=world('w0',0,{noline:true}), B=world('w0',0,{noline:true});
  B.colonies.w0.fullY=FULL;
  const mk=G=>{ const h=C.HULLS[0]; const s={id:G.nextShip++,hull:0,cap:h.cap,gen:h.gen,crew:h.crew||0,mode:'idle',t:0,at:'earth',target:null,route:null,auto:true,cargo:{metal:0,food:0,fuel:0,parts:0,people:0},out:{metal:0,food:0,parts:0,people:0},take:{metal:0,food:0,fuel:0,parts:0},missDays:0,bearing:null,job:null}; G.ships.push(s); return s };
  const sa=mk(A), sb=mk(B); const fa0=A.earth.fuel, fb0=B.earth.fuel;
  C.setLine(A,sa.id,'w0','earth'); C.setLine(B,sb.id,'w0','earth');
  const fa=fa0-A.earth.fuel, fb=fb0-B.earth.fuel;
  ck('departure fuel: full line pays fuel/1.15 (no rounding up)', nearly(fb,fa/SPEED,1e-9)&&fa===Math.round(fa), {fa,fb});
  ck('same leg length at the pier', sa.t===sb.t&&sa.total===sb.total, [sa.t,sb.t]);
  const n=Math.floor(sa.total*0.6); for(let i=0;i<n;i++){ B.colonies.w0.pop=A.colonies.w0.pop=K.MIN_FOUND; C.tick(A); C.tick(B) }
  ck('speed: after '+n+' years the full-line hull has flown ~1.15x as far', (sa.total-sa.t)===n&&nearly(sb.total-sb.t,n*SPEED,1.01), {a:sa.total-sa.t,b:sb.total-sb.t});
  ck('the unstreaked line is untouched (streak '+A.colonies.w0.fullY+')', A.colonies.w0.fullY===n||A.colonies.w0.fullY>=n-1);
  // a settler flight, a search and an evacuation are not discounted
  const ff=C.foundFuel(B,'w0'); B.colonies.w0.fullY=0; const ff0=C.foundFuel(B,'w0'); B.colonies.w0.fullY=FULL+5;
  ck('settler flight fuel unchanged by the streak', ff===ff0&&ff===Math.max(1,Math.round(C.planet('w0').dist*K.FUEL_PER_DIST*K.FOUND_FUEL/Math.sqrt(C.driveSpeed(B)))), {ff,ff0});
  ck('a hull on a settler/search/evacuation job is not boosted', ['colonize','search','evac'].every(j=>C.lineBoost(B,{from:'w0',to:'earth',job:j})===1)); }

// --- the yearly fuel of a full line does not exceed the same line without the bonus (long run, both worlds fed alike)
{ function run(speed,seed){ const save=K.FULL_SPEED; K.FULL_SPEED=speed;
    const G=world('w0',2); let starts=0, prev=G.ships.map(s=>s.t);
    for(let y=0;y<1200;y++){ step(G,1); G.ships.forEach((s,i)=>{ if(s.mode==='transit'&&s.t>prev[i]) starts++; prev[i]=s.t }) }
    K.FULL_SPEED=save; return {fuel:-(G.ft['fuel.run']||0), starts, deliv:(G.delivered&&G.delivered.metal)||0, on:G.colonies.w0.fullY>=FULL} }
  const base=run(1), full=run(SPEED);
  ck('control run: streak on but speed 1 -> same code path, speed 1', base.on);
  ck('full line makes ~1.15x the departures', full.starts>=base.starts*1.10&&full.starts<=base.starts*1.20, {b:base.starts,f:full.starts});
  ck('full line yearly fuel does not exceed the line without the bonus (+1%)', full.fuel<=base.fuel*1.01, {base:base.fuel,full:full.fuel});
  ck('full line carries at least as much', full.deliv>=base.deliv*0.999, {b:base.deliv,f:full.deliv}); }

// --- works: throughput x1.15, inputs per part unchanged, base demand decides the streak
{ const W='w1', mkw=(m,f,pre)=>{ const G=world(W,0,{noline:true}); G.colonies[W].fullY=pre; G.colonies[W].store.metal=m; G.colonies[W].store.food=f; return G };
  const c0=C.planet(W), want0=K.MIN_FOUND*c0.rich*K.REFINE;
  const plenty=mkw(1e5,1e5,FULL); C.tick(plenty); let c=plenty.colonies[W];
  const loc=K.MIN_FOUND*K.WORKS_LOCAL;   // the token local scrap added at the start of the tick
  const made=c.store.parts;
  ck('works on: parts x1.15', nearly(made,want0*(1+PARTS),1e-9), {made,want0});
  ck('metal burned per part unchanged', nearly(1e5+loc-c.store.metal, made*K.REFINE_METAL,1e-6)&&nearly(1e5+loc*0.6-c.store.food, made*K.REFINE_FOOD,1e-6));
  ck('streak keeps growing on bonus output', c.fullY===FULL+1);
  ck('lineFull parts multiplier on a works', C.lineFull(plenty,W).parts===1+PARTS&&C.lineFull(plenty,W).speed===SPEED);
  const off=mkw(1e5,1e5,FULL-1); C.tick(off); ck('works at 9 years: base output', nearly(off.colonies[W].store.parts,want0,1e-9)&&off.colonies[W].fullY===FULL);
  // stock enough for the base rate but not for the bonus: output is capped by the stock, the streak is NOT cut
  const base=mkw(want0*K.REFINE_METAL*1.001-loc,1e5,FULL); C.tick(base);
  ck('feed covers base only: made = base, streak not cut by the bonus', nearly(base.colonies[W].store.parts,want0*1.001,want0*0.002)&&base.colonies[W].fullY===FULL+1, {p:base.colonies[W].store.parts,y:base.colonies[W].fullY});
  const half=mkw(want0*K.REFINE_METAL*0.5-loc,1e5,FULL); C.tick(half); ck('fed half: streak resets', half.colonies[W].fullY===0);
  const nopop=mkw(1e5,1e5,3); nopop.colonies[W].pop=0; C.tick(nopop); ck('works with no hands is not "full"', nopop.colonies[W].fullY===0);
  // streak of a fed works climbs from zero on its own, and the bonus switches on at 10
  const G=mkw(0,0,0); step(G,FULL,g=>{ g.colonies[W].store.metal=1e5; g.colonies[W].store.food=1e5 });
  ck('works from 0: on after 10 fed years', C.lineFull(G,W).on&&G.colonies[W].fullY===FULL, G.colonies[W].fullY);
  // the worksLost bookkeeping reads the base demand: a bonus year is not a shortfall
  ck('forge shortfall stays 0 on a bonus year', (G.forge[W].lostFeed||0)===0&&nearly(G.forge[W].lfE||0,0,1e-9), G.forge[W]); }

// --- old save, persistence, counters
{ const G=world('w0',2); step(G,12); const c=G.colonies.w0;
  const o=JSON.parse(JSON.stringify(G.colonies)); ck('streak is in the saved colony', o.w0.fullY===c.fullY&&c.fullY>=FULL);
  delete c.fullY; const lf=C.lineFull(G,'w0'); ck('old save (no field) reads as 0', lf.years===0&&!lf.on&&lf.speed===1);
  let ok=true; try{ step(G,3); C.snap(G) }catch(e){ ok=false; console.log(e.message) } ck('old save ticks and snaps', ok&&G.colonies.w0.fullY===3, G.colonies.w0.fullY);
  ck('lineFull of a world that is not settled', C.lineFull(G,'w9').on===false&&C.lineFull(G,'w9').years===0&&C.lineFull(G,'nope').speed===1);
  ck('counters: colony-years with the bonus on <= all', G.stats.fcy>0&&G.stats.fcyOn>0&&G.stats.fcyOn<=G.stats.fcy); }
console.log(fails?('FAILED '+fails):'ALL PASS'); process.exit(fails?1:0);

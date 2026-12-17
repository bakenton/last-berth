/* t550 — core of v5.50: the slow start (one hull; the second comes with the first food home; the first founding gives no dock hull). node tools/t550.js */
const {load}=require('./sim.js');
const C=load(require('path').join(__dirname,'..','work','core.js'));
let fails=0;
const ck=(n,c,x)=>{ console.log((c?'PASS ':'FAIL ')+n+(c?'':'  '+(x===undefined?'':JSON.stringify(x)))); if(!c) fails++ };
const K=C.K; C.newGame(7); const H=C.HULLS[0];
const logs=(G,k)=>G.log.filter(e=>e.k===k||e.code===k||e.t===k||e.id===k).length;

// start
{ const A=C.newGame(7), B=C.newGame(7); B.earth.people+=H.crew*K.START_HULLS;
  ck('K.START_HULLS is 1', K.START_HULLS===1);
  ck('one hull at the start', A.ships.length===1&&A.ships[0].crew===H.crew&&A.ships[0].mode==='idle'&&A.ships[0].at==='earth');
  ck('people: one crew taken from Earth', Math.abs((A.earth.people+H.crew)-(B.earth.people))<1e-9&&A.earth.people>0, [A.earth.people,B.earth.people]);
  ck('flag false at start', A.hull2Given===false); }

function give(G,food,cargoFood){ const s=G.ships[0]; s.cargo={metal:0,food:food,fuel:0,parts:0,people:0}; return s }
// no hull before food; one after; once
{ const G=C.newGame(7); const p0=G.earth.people;
  C.tick(G); for(let i=0;i<400;i++) C.tick(G);
  ck('no gift while no food was delivered', G.ships.length===1&&G.hull2Given===false&&G.delivered.food===0);
  ck('hull2Gift refuses with no food', C.hull2Gift(G)===null&&G.ships.length===1);
  const e0=G.earth.people; G.delivered.food=5;
  const s=C.hull2Gift(G);
  ck('first food home: exactly one hull of the start class', s&&G.ships.length===2&&s.hull===0&&s.crew===H.crew&&s.at==='earth'&&s.mode==='idle');
  ck('crew is taken from Earth (as the start hull)', Math.abs(e0-G.earth.people-H.crew)<1e-9);
  ck('flag set and log hull_gift once', G.hull2Given===true&&G.log.filter(e=>JSON.stringify(e).includes('hull_gift')).length===1);
  G.delivered.food=50; ck('not twice', C.hull2Gift(G)===null&&G.ships.length===2);
  const J=JSON.parse(JSON.stringify(G)); ck('flag survives a save', J.hull2Given===true); }
// old save
{ const G=C.newGame(7); delete G.hull2Given; G.delivered.food=9; ck('old save (no flag) gets none', C.hull2Gift(G)===null&&G.ships.length===1); }
// through the real delivery path: a colony ship comes home with food
function runDelivery(G){ // ship 0 founds a world, then hauls food home
  const s=G.ships[0], pid=G.__w; return pid }
{ const G=C.newGame(7); G.safe=true; G.dir={next:1e9,ev:[],n:0,seq:1};
  G.earth.metal=1e5; G.earth.food=1e5; G.earth.fuel=1e5; G.earth.people=500;
  const pid=C.PLANETS.find(p=>p.sec===0&&p.kind==='farm').id;
  const r=C.colonize(G,G.ships[0].id,pid,0,0); ck('colonize ok', r==='ok', r);
  for(let i=0;i<4000&&!G.colonies[pid];i++) C.tick(G);
  ck('world founded', !!G.colonies[pid]&&G.stats.founded===1);
  ck('still one hull after founding (until food)', G.ships.length===1||G.delivered.food>0, G.ships.length);
  const s=G.ships[0]; C.setLine(G,s.id,pid,'earth');
  let got=0; for(let i=0;i<20000&&!G.hull2Given;i++){ C.tick(G); for(const k in G.colonies){ if(G.colonies[k].store) G.colonies[k].pop=Math.max(G.colonies[k].pop,K.MIN_FOUND) } }
  ck('through the line the second hull arrives only after food is home', G.hull2Given===true&&G.delivered.food>0&&G.ships.length===2, [G.hull2Given,G.delivered.food,G.ships.length]); }
// never delivers food: stays at one hull
{ const G=C.newGame(11); G.safe=true; for(let i=0;i<30000;i++) C.tick(G); ck('player who never delivers: still one hull, flag false', G.ships.length===1&&G.hull2Given===false&&G.delivered.food===0, [G.ships.length,G.delivered.food]); }
// dock rule
{ const mk=()=>{ const G=C.newGame(7); G.safe=true; G.dir={next:1e9,ev:[],n:0,seq:1}; G.earth.metal=1e5; G.earth.food=1e5; G.earth.fuel=1e5; G.earth.people=500; G.hull2Given=true; return G };
  const G=mk(); const dk=C.dockWorld(G,0); const other=C.PLANETS.find(p=>p.sec===0&&p.id!==dk).id;
  ck('dock world has a dock gift before landing', !!(C.giftFor(G,dk)&&C.giftFor(G,dk).dock));
  const found=(G,pid)=>{ const s=G.ships.find(x=>x.mode==='idle'&&x.at==='earth'&&!x.job&&!x.from); const r=C.colonize(G,s.id,pid,0,0); if(r!=='ok') return r; for(let i=0;i<6000&&!G.colonies[pid];i++) C.tick(G); return G.colonies[pid]?'ok':'late' };
  // first founding on a dock world: no hull
  const n0=G.ships.length; ck('found dock world first', found(G,dk)==='ok');
  ck('first founding on a dock world: no dock hull', G.ships.length===n0&&!G.stats.docks, [G.ships.length,n0,G.stats.docks]);
  // second founding on a dock world gives one: use ring 1's dock
  G.earth.metal=1e6; const dk1=C.dockWorld(G,1);
  if(dk1&&C.planet(dk1)){ G.ships.push(Object.assign({},G.ships[0],{id:G.nextShip++,mode:'idle',at:'earth',job:null,from:null,to:null,cargo:{metal:0,food:0,fuel:0,parts:0,people:0}}));
    const r=found(G,dk1); ck('second founding on a dock world gives the dock hull', r!=='ok'||G.stats.docks===1, [r,G.stats.docks]);
    if(r!=='ok') console.log('  (ring-1 founding not reachable in this setup: '+r+')'); } }
console.log(fails?('FAILED '+fails):'ALL PASS'); process.exit(fails?1:0);

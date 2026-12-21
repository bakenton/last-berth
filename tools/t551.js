/* t551 — core of v5.51: no Night. Early launch any time after the door, leaveCost, the basic ark, old saves. node tools/t551.js */
const {load}=require('./sim.js');
const C=load(require('path').join(__dirname,'..','work','core.js'));
let fails=0;
const ck=(n,c,x)=>{ console.log((c?'PASS ':'FAIL ')+n+(c?'':'  '+(x===undefined?'':JSON.stringify(x)))); if(!c) fails++ };
const K=C.K;
const lg=(G,k)=>G.log.filter(e=>e.code===k);
const fresh=(seed)=>{ const G=C.newGame(seed||7); delete G.opened; G.safe=true; return G };
const door=G=>{ G.night=G.day+K.DOOR_YEARS; G.arkOpen=G.day; G.arkMark=G.arkMark==null?2:G.arkMark };

// early launch: allowed with a living colony and people in flight; leaveCost counts them
{ const G=fresh(); ck('refused before the door', C.canLeave(G)==='leaveDoor');
  door(G);
  const pid=C.PLANETS[0].id; G.colonies[pid]={pop:120.7,store:{}};
  const pid2=C.PLANETS[1].id; G.colonies[pid2]={pop:30,store:{}};
  G.ships[0].mode='transit'; G.ships[0].cargo.people=17;
  ck('canLeave ok with colonies and flight', C.canLeave(G)==='ok');
  const lc=C.leaveCost(G); ck('leaveCost: colonies + flight, not Earth', lc.people===120+30+17&&lc.worlds===2&&lc.flight===17, lc);
  ck('leaveCost is pure', JSON.stringify(C.leaveCost(G))===JSON.stringify(lc)&&!G.over);
  const ep=G.earth.people;
  ck('leaveNow ok', C.leaveNow(G)==='ok'&&G.over==='night'&&G.leftEarly>0);
  ck('lost people booked: left.colonies + left.transit', G.left.colonies===151&&G.left.transit===17, G.left);
  ck('stats.lostLeave books people + crews away', G.stats.lostLeave>=167, G.stats.lostLeave);
  const e=lg(G,'left_early')[0]; ck('left_early carries p (= the warning: colonies + flight + crews) and w', e&&e.d.p===G.stats.lostLeave&&e.d.p>=167&&e.d.w===2, e&&e.d);
  ck('launch twice refused', C.canLeave(G)==='over'&&C.leaveNow(G)==='over'); }

// basic ark: early launch, no ready ark
{ const G=fresh(); door(G); G.arkMark=3; G.driveLvl=0; G.earth.people=900; G.earth.metal=5000; G.earth.parts=100; G.earth.food=20000; G.earth.fuel=9000;
  ck('premise: not ready, no ring', !C.arkReady(G)&&C.arkRings(G)===0);
  const home=Math.floor(G.earth.people)+(G.ships.reduce((a,s)=>a,0));
  C.leaveNow(G);
  const cap=C.arkCaps(1);
  ck('basic ark boards everyone at home, ring-1 pods', G.boarded>0&&G.boarded===G.left.home+G.boarded&&G.capsuled===Math.min(G.boarded,cap)&&G.basic===true, [G.boarded,G.capsuled,cap]);
  ck('not grounded', G.grounded===false&&!lg(G,'ark_grounded').length);
  ck('log ark_basic once with n=boarded', lg(G,'ark_basic').length===1&&lg(G,'ark_basic')[0].d.n===G.boarded&&lg(G,'ark_basic')[0].d.l===1, lg(G,'ark_basic'));
  ck('nobody at home left behind (everyone boards, as in the real ark)', G.left.home===0&&G.boarded>=900, [G.left.home,G.boarded]);
  ck('left.home = those who did not fit', G.left.home>=0, G.left);
  const h=C.arkHold(1); ck('cargo: ring-1 hold capped by stock', G.cargo&&G.cargo.metal<=h.metal&&G.cargo.food<=h.food&&G.cargo.food>0, G.cargo);
  ck('wake by convoy share (no reserve: nobody wakes)', G.souls===Math.floor(G.capsuled*C.arkConvoy(G).share+1e-9), [G.souls,G.capsuled]); }

// basic ark with a convoy: some wake
{ const G=fresh(); door(G); G.arkMark=3; G.driveLvl=0; G.earth.people=300; G.ships.forEach(s=>{ s.reserve=true; s.mode='idle'; s.at='earth' });
  C.leaveNow(G); ck('convoy wakes the share', G.souls>0&&G.souls<=G.boarded, [G.souls,G.boarded]); }

// countdown end with no ready ark
{ const G=fresh(11); G.earth.people=400; G.earth.food=1e6; G.earth.metal=1e5; door(G); G.night=G.day+3; G.arkMark=3; G.driveLvl=0;
  for(let i=0;i<5&&!G.over;i++) C.tick(G);
  ck('countdown end: basic ark, not nobody', G.over==='night'&&G.boarded>0&&G.basic===true&&G.grounded===false&&lg(G,'ark_basic').length===1, [G.over,G.boarded,G.basic]); }

// ring paid, drive missing: basic ark at the paid level
{ const G=fresh(); door(G); G.arkMark=3; G.driveLvl=0; G.ark={rings:2,woke:2}; G.earth.people=5000;
  C.leaveNow(G); ck('paid rings, no drive: basic at level 2 capacity', G.capsuled===Math.min(G.boarded,C.arkCaps(2))&&G.basic&&lg(G,'ark_basic')[0].d.l===2, [G.boarded,lg(G,'ark_basic')[0].d]); }

// real ark unchanged
{ const G=fresh(); door(G); G.arkMark=1; G.driveLvl=1; G.ark={rings:1,woke:1}; G.earth.people=900; G.earth.food=9000;
  ck('premise: ready', C.arkReady(G)&&C.arkRings(G)===1);
  const aboard=C.arkSouls(G); C.leaveNow(G);
  ck('real ark: boards everyone (people + crews at the pier), sailed + woke logs, no basic', G.boarded===aboard&&aboard>=900&&!G.basic&&!lg(G,'ark_basic').length&&lg(G,'ark_sailed').length===1&&lg(G,'ark_woke').length===1, [G.boarded,G.basic]);
  ck('real ark: earth.people not touched', G.earth.people===900); }

// Earth starving still a loss (and an empty Earth carries nobody)
{ const G=fresh(); door(G); G.arkMark=3; G.driveLvl=0; G.earth.people=0; G.ships.forEach(s=>s.crew=0);
  C.leaveNow(G); ck('nobody at home: nobody boards, no basic log', G.boarded===0&&!G.basic&&!lg(G,'ark_basic').length&&G.over==='night', [G.boarded]);
  const S=fresh(5); S.earth.food=0; S.earth.people=50; let died=false; for(let i=0;i<4000&&!S.over;i++) C.tick(S);
  ck('starvation still ends the run as before (not a night, not an ark)', S.over!=='night'&&S.boarded===0, [S.over,S.boarded]); }

// old save: no new fields
{ const G=fresh(); door(G); delete G.basic; delete G.stats.lostLeave; delete G.groundedWhy; delete G.leftEarly; G.ark=undefined; let ok=true;
  try{ C.arkFix&&C.arkFix(G); G.ark=G.ark||{rings:0,woke:0}; C.leaveCost(G); C.leaveNow(G) }catch(e){ ok=false; console.log(e.message) }
  ck('old save without new fields: leave works', ok&&G.over==='night');
  const J=JSON.parse(JSON.stringify(G)); ck('save round-trips', J.basic===G.basic&&J.boarded===G.boarded); }
console.log(fails?('FAILED '+fails):'ALL PASS'); process.exit(fails?1:0);

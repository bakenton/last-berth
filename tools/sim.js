/* LONG NIGHT — headless balance harness.
   node sim.js <core.js> <days> [seeds]
   Bots (F-20, Nikita 05.10): idle and greedy are the floor — they must lose. The rest are STYLES of play, all manning lines by hand (v4.34):
     rush    — Nikita: settle everything in reach at once, chart and run the drive as early as allowed, biggest hulls
     serial  — the tester: one live world per trade; when it runs dry, evacuate and settle the next
     ark     — v4.29: the ark runner — buys the next capsule ring (v5.10; was: level) as soon as the larder keeps a reserve after it, stops growing 1200 years out
     bank    — v4.29: the saver — level 1 as insurance, then saves and buys the best level it can pay for in the last 100 years, stops growing 600 years out
     (v4.29, Nikita 09.10: the yearly deposits are gone from the game — every style pays for a level in one go; rush and serial
      buy like `ark` does, without the early stop. All four put the fleet in the convoy at the end (v5.10: arkWant / step 7).)
   (visitor / hoarder dropped 06.10 by Nikita: two player styles + the ark runner.)
     lazy    — Nikita 10.11: «часто пропускает уведомления, линии возят мало или слишком много». Looks at the desk one year in
               `every` (25), on a visit overlooks a world with chance `miss` (1/3: its line is not sized, a spent world is not lifted),
               and sizes lines by eye (`sloppy`): a third of the worlds keep one hull for good («мало»), a third get three at once
               («слишком много»). Not in the default list (the baseline is six bots): BOTS=lazy. Numbers are Claude's, set before the first run.
   Legacy bots (expand / pro / tidy / late) still run with BOTS=expand,pro,tidy,late. */
/* v5.51 (no Night; a basic ark): the report adds, per style, med.board (median people boarded over all runs, 0 where no ark left) and basic (runs
   that ended on a basic ark — no ready drive / no ring). PROPOSED pass rule (not enforced, no rebaseline): over the same seeds idle and greedy
   must have the lowest med.board (they never open the door: 0) and each real style (rush / serial / ark / bank) a med.board at least 5x the
   larger of the two floors and at least 1000, with basic <= half the seeds. */
/* v5.41 (the door): the Night has no date until the player opens the door past the last ring. Every style opens it `doorWait`
   years after the last ring is charted once the ark's drive is there (twice as long if it is not); the ark and its drive are bought
   from the day the ark is known (the third ring), as they were from the day of the date. After the door each world is lifted by its
   own deadline — the year its ring goes dark — not the Night's. Numbers — Claude's, set before the first run. */
const STYLES={
  rush:   {hands:30, keep:60,   sFood:30,  sMetal:120,  big:true, evac:true, deep:true, doorWait:150},
  serial: {hands:30, keep:260,  sFood:90,  sMetal:300,  serial:true, evac:true, doorWait:300},
  ark:    {hands:30, keep:60,   sFood:30,  sMetal:120,  big:true, evac:true, ark:true, arkLeft:1200, deep:true, doorWait:200},
  bank:   {hands:30, keep:60,   sFood:30,  sMetal:120,  big:true, evac:true, ark:true, arkLeft:600, saver:true, doorWait:300},
  lazy:   {hands:30, keep:60,   sFood:30,  sMetal:120,  big:true, evac:true, every:+(process.env.LAZY_EVERY||25), miss:+(process.env.LAZY_MISS||1/3), sloppy:true}
};
const fs=require('fs');
function load(path){
  const src=fs.readFileSync(path,'utf8');
  const names=['newGame','tick','K','SECTORS','PLANETS','HULLS','planet','reach','settledCount','buildShip','colonize',
    'setLine','survey','canSurvey','startDrive','scrap','shipById','canDepart','canReachSector',
    'sectorLimit','hullGen','popCap','surveyCost','driveReachFor','driveWorkFor','lineRate','snap','ensureGen',
    'arkBuy','arkRings','arkCaps','arkSouls','arkOwed','arkReady','arkConvoy','setReserve','nightLeft','abandon','clearLine','leftBehind',
    'orderKit','canKit','kitCost','lineHold','kitOpen','kitTier','exportLog','orderFor','orderCheck','orderHull','moveLine','onLine','pileLeft','currentHull','lineCount','legDays','mutinyForecast','foodForecast','foodShort',
    'setVia','lineOk','isHub','lineTo','hubCheck','feedersOf','buildHub','hubBuildCheck','hubCount','hubCap','hubCost',   // hubs (nodes-1.00, in work/ since v5.01)
    'exchange','exchangeCheck','exchangeCost',
    'nightKnown','canDoor','openDoor','worldLeft','ringOut','orderTake','ordersOf',
    'foundryOf','foundryCost','canFoundry','buildFoundry','setFoundry','foundryRate','canLeave','leaveNow','leaveCost','endNight','worksLost','arkHold','forgeOf','lineFull','lineBoost','foundFuel','driveSpeed','dockWorld','giftFor','hull2Gift'];   // v5.41: the door   // exchange (nodes-1.02, in work/ since v5.01)
  const f=new Function(src+'\n;return {'+names.map(n=>n+':(typeof '+n+'!=="undefined"?'+n+':undefined)').join(',')+'};');
  return f();
}
function freeHulls(G){return G.ships.filter(s=>s.mode==='idle'&&s.at==='earth'&&!(s.from&&s.to)&&!s.mutiny&&!s.reserve)}   // v4.29: the ark reserve is not free
const CLS=['courier','hauler','freighter'];
/* lazy: a fixed coin per game, world and visit — the same seed plays the same game */
function lazyCoin(G,k,n){ let x=((G.seed|0)^0x9e3779b9)>>>0; const s=k+':'+n; for(let i=0;i<s.length;i++){ x^=s.charCodeAt(i); x=Math.imul(x,16777619)>>>0 } x^=x>>>15; x=Math.imul(x,2246822519)>>>0; x^=x>>>13; return (x>>>0)/4294967296 }
let noFreeWellNow=G=>true;
function lined(G,pid){return G.ships.some(s=>s.mode!=='dead'&&s.from===pid)}
/* nodes-1.00: with hubs in the core, whether a hull can serve a line is the core's lineOk (a feeder's range counts from her hub,
   no courier on a hub's line to Earth); a dead hub with feeders is not spent. Without hubs both are the old checks. */
const lineFits=(C,G,s,k)=>C.lineOk?C.lineOk(G,s,k):C.canReachSector(s,C.planet(k).sec);
const notHub=(C,G,k)=>!(C.isHub&&C.isHub(G,k));
/* nodes-1.01 (Nikita 05.11): the network. A hub is built (dear, HUB_BASE + drive generation of them) on the world that would gather the most
   neighbours of any trade (at least HUB_MIN): a nearer world, a courier hop away, the leg at most HUB_HALF of the way to Earth. Then each world that
   fits goes to its nearest hub. With HUB_NO_COURIER the hub is built only when its line to Earth keeps a big hull (one there, or a hauler the yards
   can build now — the plan asks for it). NOHUB=1: the same core and bot without hubs (the control). */
const HUB_FROM=+(process.env.HUB_FROM||2), HUB_HALF=+(process.env.HUB_HALF||0.75), HUB_MIN=+(process.env.HUB_MIN||2);   // nodes-1.01: a hub is built for at least HUB_MIN feeders
function hubPlan(C,G,st){
  if(!C.setVia||process.env.NOHUB) return;
  const E=G.earth, need=G.need||{}, big=h=>C.onLine(G,h).some(s=>C.HULLS[s.hull].key!=='courier');
  const alive=k=>G.reserves[k]>0||C.pileLeft(G,k)>=1;
  // would world k feed hub h: a nearer hub, a courier hop away, the leg at most HUB_HALF of the way to Earth
  const fits=(k,h)=>{ const p=C.planet(k), hp=C.planet(h), ck=G.colonies[k];
    if(k===h||!ck||ck.via||ck.hub||p.kind==='works'||p.sec<HUB_FROM||!alive(k)) return false;
    if(hp.dist>=p.dist||p.sec-hp.sec>C.K.HUB_HOP) return false;
    return C.legDays(G,k,h,{hull:0})<=HUB_HALF*C.legDays(G,k,'earth',{hull:0}) };
  // 1. build: when a hub is allowed and Earth keeps YARD_KEEP years of metal after paying, the world that gathers the most neighbours
  st.hubShort=null;
  if(C.hubCount(G)<C.hubCap(G)){ const k0=C.hubCost(G);
    if(C.exchange&&!(E.metal-k0.metal>=(need.metal||0)*YARD_KEEP+500&&E.parts>=k0.parts+PARTS_KEEP)){   // nodes-1.02: Earth cannot pay — is there a site worth it?
      for(const h in G.colonies){ const r=C.hubBuildCheck(G,h); if((r!=='ok'&&r!=='metal'&&r!=='parts')||!alive(h)) continue;
        if(C.K.HUB_NO_COURIER&&!big(h)&&yardOk(C,G,h,'hauler')!=='ok') continue;
        let n=0; for(const k in G.colonies) if(fits(k,h)) n++;
        if(n>=HUB_MIN){ st.hubShort={metal:k0.metal+(need.metal||0)*YARD_KEEP+500-E.metal, parts:k0.parts+PARTS_KEEP-E.parts}; break } } }   // what the exchange would have to bring
    else if(E.metal-k0.metal>=(need.metal||0)*YARD_KEEP+500&&E.parts>=k0.parts+PARTS_KEEP){
      let best=null, bn=0;
      for(const h in G.colonies){ if(C.hubBuildCheck(G,h)!=='ok'||!alive(h)) continue;
        if(C.K.HUB_NO_COURIER&&!big(h)&&yardOk(C,G,h,'hauler')!=='ok') continue;   // its line to Earth must keep a big hull
        let n=0; for(const k in G.colonies) if(fits(k,h)) n++;
        if(n>bn){ bn=n; best=h } }
      if(best&&bn>=HUB_MIN&&C.buildHub(G,best)==='ok'&&C.K.HUB_NO_COURIER&&!big(best)){ setW(C,G,st,best,'courier',0); setW(C,G,st,best,'hauler',Math.max(1,wantN(st,best,'hauler'))) } } }
  // 2. send each world that fits to the nearest hub
  for(const k in G.colonies){ let best=null, bd=1e9;
    for(const h in G.colonies){ if(!G.colonies[h].hub||!fits(k,h)) continue; const d=C.legDays(G,k,h,{hull:0}); if(d<bd){ bd=d; best=h } }
    if(best) C.setVia(G,k,best) }
}
/* nodes-1.02 (Nikita 05.11): Earth's exchange — get one resource for two others. The bot trades only what it has above EX_YEARS of
   Earth's burn (and its own floors), and only for what the next hull on a line or the next hub lacks; one exchange a year, as a player
   would click it. The first want it finds wins: lines in plan order, then the hub. NOEX=1: the same core without the exchange. */
const EX_YEARS=+(process.env.EX_YEARS||100);
/* the floor counts the bot's other plans too (EX_NAIVE=1: without them): the next ring's survey and, once the Night is known, the next ark
   level over the reserve the ark buyer itself demands — a bot that traded them away reached the Night with no ark (k=3: rush 4/8, serial
   2/8, bank 2/8 sailed; with the level alone but not the reserve bank still 3/8: its insurance level never came) */
/* v5.10 (design/ARK.md 2g): everyone on Earth boards, a capsule wakes one. The next ring is wanted while the rings held do not
   cover those who could board on the day — Earth and every crew (the colonists do not board). 0 — none wanted */
function boardable(G){ let n=Math.floor(G.earth.people); for(const s of G.ships){ if(s.mode!=='dead'&&s.mode!=='missing') n+=(s.crew||0) } return n }
function arkWant(C,G){ const rg=C.arkRings(G); return C.arkCaps(rg)<boardable(G) ? rg+1 : 0 }
function exFloor(C,G,r){ const nd=G.need||{};
  let f=r==='metal'?(nd.metal||0)*(EX_YEARS+YARD_KEEP)+500:r==='food'?(nd.food||0)*EX_YEARS:r==='fuel'?(G.fuelRate||0)*EX_YEARS+C.K.FEED_FUEL_FLOOR+500:PARTS_KEEP;
  if(process.env.EX_NAIVE) return f;
  f+=C.surveyCost(C.SECTORS.length)[r]||0;
  if(G.night&&C.arkOwed){ const sc=C.surveyCost(C.SECTORS.length), nl=C.nightLeft(G);
    // the ark buyer's own rule (step 7): a level is bought only if the larder keeps keepAfter after it — the exchange keeps it too
    const keep=r==='metal'?Math.max(500,sc.metal+200)+(nd.metal||0)*300:r==='food'?sc.food+(nd.food||0)*((nl<=600?nl+30:30)+300):r==='fuel'?sc.fuel+300:0;
    f=Math.max(f,keep);
    const wk=arkWant(C,G); if(wk){ const o=C.arkOwed(G,wk); f+=Math.ceil((o&&o[r])||0) } }
  return f }
function exNeed(C,G,st){ const E=G.earth, nd=G.need||{};
  for(const k in st.want){ const L=st.want[k]; if(!G.colonies[k]) continue;
    for(const cls of CLS){ if(C.lineCount(G,k,cls)>=(L[cls]||0)) continue; const y=yardOk(C,G,k,cls), hi=C.orderHull(G,cls,k); if(hi===null) continue; const h=C.HULLS[hi];
      if(y==='parts'||y==='keep') return {r:'parts',n:(h.parts||0)+(y==='keep'?PARTS_KEEP:0)-E.parts};
      if(y==='metal') return {r:'metal',n:h.metal+(nd.metal||0)*YARD_KEEP-E.metal};
      if(y==='fuel') return {r:'fuel',n:h.fuel+C.K.FEED_FUEL_FLOOR-E.fuel} } }
  const hs=st.hubShort; if(hs){ if(hs.parts>0) return {r:'parts',n:hs.parts}; if(hs.metal>0) return {r:'metal',n:hs.metal} }
  return null }
function exPlan(C,G,st){ const w=exNeed(C,G,st); if(!w||w.n<1) return; const n=Math.ceil(w.n), E=G.earth;
  let best=null, bm=-1;
  const R=['metal','food','fuel','parts'].filter(r=>r!==w.r);
  for(let i=0;i<R.length;i++) for(let j=i+1;j<R.length;j++){ const a=R[i], b=R[j];
    if(C.exchangeCheck(G,w.r,a,b,n)!=='ok') continue; const c=C.exchangeCost(G,w.r,a,b,n);
    const m=Math.min(E[a]-c[a]-exFloor(C,G,a), E[b]-c[b]-exFloor(C,G,b)); if(m>=0&&m>bm){ bm=m; best=[a,b,c] } }
  if(!best) return;
  if(C.exchange(G,w.r,best[0],best[1],n)==='ok') (st.ex||(st.ex=[])).push({d:G.day,r:w.r,n,a:best[0],x:best[2][best[0]],b:best[1],y:best[2][best[1]]}) }
/* v4.34 (Nikita, 14–15.10): the core has no standing orders — lines are manned by hand. The planner keeps its own plan per
   world (st.want: what the v4.6 standing order used to hold) and each year does by hand what the yards did on their own:
   a free hull at Earth goes first (the newest generation), else a new hull is ordered for the line — never below YARD_KEEP
   years of Earth's metal burn or the fuel floor (the old yards' rule, now the bot's). No renewal: the planner never used it.
   Every core call is a player's action — tools/load.js counts them. */
const YARD_KEEP=10;
let PARTS_KEEP=0;   // v4.43: parts the line orders leave for the convoy (set each year in step)
function plan(st,k){ return st.want[k]||null }
function wantN(st,k,c){ const L=st.want[k]; return L?(L[c]||0):0 }
function wantSum(L){ return L?(L.courier||0)+(L.hauler||0)+(L.freighter||0):0 }
/* the plan for one class on one world; fewer than on the line — the oldest come off (they come home free) */
function setW(C,G,st,k,cls,n){
  if(!G.colonies[k]) return 'nocolony';
  if(n>0&&G.reserves[k]<=0&&C.planet(k).kind!=='works'&&C.pileLeft(G,k)<1&&notHub(C,G,k)) return 'depleted';
  n=Math.max(0,Math.min(12,Math.round(n)));
  const L=st.want[k]||(st.want[k]={courier:0,hauler:0,freighter:0});
  const had=C.lineCount(G,k,cls); L[cls]=n;
  if(n<had){ const ships=C.onLine(G,k).filter(o=>C.HULLS[o.hull].key===cls).sort((a,b)=>C.hullGen(a)-C.hullGen(b));
    for(let i=0;i<had-n&&i<ships.length;i++) C.clearLine(G,ships[i].id) }
  if(!wantSum(L)) delete st.want[k];
  return 'ok';
}
/* why the planner would not order this class for this line now (the v4.6 yards' check: metal floor, fuel floor, parts, crew) */
/* v4.43 (Nikita, 25.10: «чини»): the bot orders what the yards offer a player since v4.42 — C.orderHull, the generation before
   while the current one wants parts Earth has not got. Before, it saw only the current generation and waited for its parts. */
function yardOk(C,G,k,cls){
  const hi=C.orderHull(G,cls,k); if(hi===null) return 'locked';
  const h=C.HULLS[hi], p=C.planet(k); if(!p) return 'noplanet';
  if(!lineFits(C,G,{hull:hi},k)) return 'range';
  if(C.reach(G)<h.reach) return 'locked';
  if(G.night&&C.nightLeft(G)<h.days+C.K.MUTINY_MIN*C.legDays(G,k,C.lineTo?C.lineTo(G,k):'earth',{hull:hi})*2) return 'mutiny';
  const nd=G.need||{};
  if(G.earth.metal-h.metal<(nd.metal||0)*YARD_KEEP) return 'metal';
  if(G.earth.fuel-h.fuel<C.K.FEED_FUEL_FLOOR) return 'fuel';
  if(G.earth.parts<(h.parts||0)) return 'parts';
  if((h.parts||0)>0&&G.earth.parts-h.parts<PARTS_KEEP&&!(p.kind==='farm'&&G.foodFc)) return 'keep';   // v4.43: the convoy's parts are not for the lines — unless Earth's rations run out (whoever starves will not fly)
  if(G.earth.people-C.K.EARTH_KEEP<(h.crew||0)) return 'crew';
  return 'ok';
}
/* the hands on the lines, once a year, after the planner has decided: one hull per class per line at most */
function fillLines(C,G,st){
  for(const k in st.want){ const L=st.want[k];
    if(!G.colonies[k]){ delete st.want[k]; continue }
    const p=C.planet(k);
    for(const cls of CLS){ const want=L[cls]||0; if(C.lineCount(G,k,cls)>=want) continue;
      if(G.reserves[k]<=0&&p.kind!=='works'&&C.pileLeft(G,k)<1&&notHub(C,G,k)) continue;
      let idle=null; for(const o of G.ships){ if(o.mode==='idle'&&o.at==='earth'&&!(o.from&&o.to)&&!o.pend&&!o.mutiny&&!o.job&&!o.reserve&&C.HULLS[o.hull].key===cls&&lineFits(C,G,o,k)&&(!idle||C.hullGen(o)>C.hullGen(idle))) idle=o }
      if(idle){ const r=C.setLine(G,idle.id,k,'earth'); if(r==='ok'||r==='queued') continue }
      if(yardOk(C,G,k,cls)==='ok') C.orderFor(G,k,cls,C.orderHull(G,cls,k)) } }
}
/* a hull the planner puts on a line by hand joins the plan (the v4.6 counter followed the hand) */
function assign(C,G,st,sid,k){ const s=C.shipById(G,sid), r=C.setLine(G,sid,k,'earth');
  if((r==='ok'||r==='queued')&&s){ const L=st.want[k]||(st.want[k]={courier:0,hauler:0,freighter:0}), c=C.HULLS[s.hull].key, n=C.lineCount(G,k,c); if(n>(L[c]||0)) L[c]=n }
  return r }

/* v4.27: one year of the bot — the same head drives the sim and the browser bot (playtest.js --brain sim) */
function step(C,G,bot,d,st){
  const {PLANETS,HULLS,K}=C; const idleY=st.idleY, fuelHist=st.fuelHist;
  noFreeWellNow=G=>!PLANETS.some(p=>p.kind==='well'&&p.sec<C.SECTORS.length&&!G.colonies[p.id]&&!G.ghost[p.id]);
  const reachOK=(s,p)=>C.canReachSector(s,p.sec);
    if(bot==='idle') return;
    const E=G.earth;
    PARTS_KEEP=0;   // v5.10: the convoy is the fleet itself — no hull is built for it, no parts are held back (was v4.43)
    const maxSec = bot==='greedy' ? 1 : 99;
    const P=STYLES[bot]||{hands:30, keep:(bot==='pro'||bot==='tidy'||bot==='late')?260:60, sFood:90, sMetal:300, evac:bot==='tidy'||bot==='late', legacy:true};
    const pro = !P.legacy||bot==='pro'||bot==='tidy'||bot==='late';   // v4.15: 'tidy' = pro that also evacuates spent worlds, as a player does
    if(P.every&&d%P.every!==0) return;                    // a visitor is away between visits
    const per=n=>!!P.every||d%n===0;                         // on a visit every periodic chore is due
    const need=G.need||{food:5,metal:3};
    st.want=st.want||{};
    const visit=P.every?Math.floor(d/P.every):d;
    const missed=k=>!!P.miss&&lazyCoin(G,k,visit)<P.miss;                                  // lazy: this world is overlooked on this visit
    const bias=k=>{ if(!P.sloppy) return 'ok'; const c=lazyCoin(G,k,'b'); return c<1/3?'thin':c<2/3?'fat':'ok' };   // lazy: the line sized by eye
    for(let rep=0;rep<(P.reps||1);rep++){

    // 1. every settled world wants a line.
    //    pro (v4.27 planner, Nikita 07.10 'боты тупые'): a standing order sized to what the world makes, in the class
    //    the yards can fill; renewal off (parts buy hulls, not replacements); a dead world's order is released;
    //    wells first when Earth is short of fuel, farms first when short of rations, works always.
    //    `unfilled` = hulls the yards still owe — while it is high, nothing else is bought.
    let unfilled=0, farmNeed=false, wellNeed=false, kindNeed={}, resv={metal:0,fuel:0,food:0}, fuelRunway=1e9, fuelTight=false;
    if(pro){
      // hands are the scarce currency: a hull idle on the pier for 15 years gives its crew back (scrap), the yards
      // never take Earth below EARTH_KEEP+hands, and a class is only ordered if two crews of it fit the pool
      for(const sh of G.ships){ if(sh.mode==='idle'&&sh.at==='earth'&&!sh.reserve){ idleY[sh.id]=(idleY[sh.id]||0)+1; if(idleY[sh.id]>=15){ C.clearLine(G,sh.id); C.scrap(G,sh.id); delete idleY[sh.id] } } else delete idleY[sh.id] }
      // what Earth lives on: for each trade, the income of lined worlds whose seam will last, against the burn.
      // a trade with no lasting world behind it is 'needed' — settled first, its line served first, and it may
      // break the fleet gate and the survey gate (fuel comes only from wells; no fuel, no survey, no wells)
      const inc={food:0,fuel:0,metal:0}, lasting={food:0,fuel:0,metal:0};
      for(const k in G.colonies){ const p=C.planet(k), lr=C.lineRate(G,k); if(!lr||lr.dry||!lined(G,k)) continue;
        const dep=p.kind==='farm'?'food':p.kind==='well'?'fuel':p.kind==='mine'?'metal':null; if(!dep) continue;
        inc[dep]+=(lr.own!=null?lr.own:lr.makes); if(G.reserves[k]>Math.max(3000,lr.makes*300)) lasting[dep]++ }   // nodes-1.00: a hub's line also carries its feeders — count each world once
      const nl=G.night?C.nightLeft(G):9999, late=nl<=600;
      const worksLined=Object.keys(G.colonies).some(k=>C.planet(k).kind==='works'&&lined(G,k));
      farmNeed=inc.food<need.food*1.5||!lasting.food;
      wellNeed=(inc.fuel<4&&E.fuel<4000)||!lasting.fuel;
      const mineNeed=(inc.metal<need.metal*1.5+4&&E.metal<6000)||!lasting.metal;
      kindNeed={farm:farmNeed,well:wellNeed,mine:mineNeed,works:!worksLined};
      let wellLeft=0; for(const k in G.colonies){ if(C.planet(k).kind==='well') wellLeft+=Math.max(0,G.reserves[k]||0) }
      const scF=C.surveyCost(C.SECTORS.length).fuel;
      fuelRunway=E.fuel+wellLeft; fuelTight=fuelRunway<scF*3+1500;   // the ring after this one still has to be paid for in fuel
      // reserves: the next survey must stay affordable (fuel comes only from wells — no fuel, no ring, no well),
      // and from 600 years out the larder must carry Earth to the Night, because the lines stop one by one (mutiny)
      const sc=C.surveyCost(C.SECTORS.length);
      resv={metal:Math.max(500,sc.metal+200), fuel:sc.fuel+300, food:sc.food+need.food*(late?nl+30:30)};
      const fuelShort=E.fuel<Math.max(1500,resv.fuel)||wellNeed, foodShort=E.food<Math.max(need.food*60,resv.food)||farmNeed, metalShort=E.metal<1500||mineNeed;
      // freeze: when a reserve is broken, standing orders that do not haul the short trade stop growing (the yards spend it)
      if(E.metal<resv.metal||E.fuel<resv.fuel){ for(const k in G.colonies){ const L=plan(st,k); if(!L) continue; const p=C.planet(k);
        const helps=(E.metal<resv.metal&&p.kind==='mine')||(E.fuel<resv.fuel&&p.kind==='well'); if(helps) continue;
        for(const c of CLS){ const have=C.lineCount(G,k,c); if((L[c]||0)>have) setW(C,G,st,k,c,have) } } }
      hubPlan(C,G,st);
      const order=[];
      for(const k in G.colonies){ const p=C.planet(k), lr=C.lineRate(G,k); if(!lr) continue; let L=plan(st,k);
        if(missed(k)) continue;
        if(lr.dry&&lr.sitting<1){ if(L){ for(const c of CLS) if(L[c]) setW(C,G,st,k,c,0) } continue }
        if(L){ for(const c of CLS){ const w=L[c]||0, have=C.lineCount(G,k,c); if(w>have){ const yc=yardOk(C,G,k,c);
          if(yc==='range'||yc==='locked'||yc==='mutiny'||yc==='keep') setW(C,G,st,k,c,have); else unfilled+=w-have } } }   // v4.43: a hull held back for the convoy is not a debt of the yards
        L=plan(st,k);
        if(!wantSum(L)){ setW(C,G,st,k,(C.setVia&&CLS.find(c=>{ const y=yardOk(C,G,k,c); return y!=='range'&&y!=='locked' }))||'courier',bias(k)==='fat'?3:1); if(plan(st,k)) unfilled+=wantSum(plan(st,k)); continue }   // nodes-1.00: no courier on a hub's line
        const pri=(p.kind==='well'&&fuelShort?3:0)+(p.kind==='farm'&&foodShort?3:0)+(p.kind==='mine'&&metalShort?2.5:0)+(p.kind==='works'?2:0)+Math.min(1,lr.sitting/3000);
        if(lr.piling&&(lr.sitting>1500||lr.hulls===0)&&bias(k)!=='thin') order.push({k,pri}) }
      order.sort((a,b)=>b.pri-a.pri);
      const prelude=C.SECTORS.length<3;
      let crewOut=0; for(const sh of G.ships){ if(sh.mode!=='dead') crewOut+=(sh.crew||0) }
      const crewBudget=(E.people+crewOut)*0.6;
      if(d%25===0) fuelHist.push(E.fuel); const fuelFalling=fuelHist.length>=3&&E.fuel<fuelHist[fuelHist.length-3]&&E.fuel<6000;
      if(E.fuel<C.K.FEED_FUEL_FLOOR+300&&!lasting.fuel){ for(const k in G.colonies){ if(C.planet(k).kind==='well') continue;   // no fuel and no well: the lines stop until a well is lined
        for(const sh of G.ships){ if(sh.mode!=='dead'&&sh.from&&sh.to&&(sh.from===k||sh.to===k)) C.clearLine(G,sh.id) } } }
      if(fuelFalling){ for(let i=order.length-1;i>=0;i--){ if(C.planet(order[i].k).kind!=='well') order.splice(i,1) } }
      if(prelude){ for(let i=order.length-1;i>=0;i--){ const kind=C.planet(order[i].k).kind; if(kind==='mine'&&E.metal>sc.metal+300) order.splice(i,1) } }
      if(order.length&&per(5)&&unfilled<=2&&!(fuelTight&&noFreeWellNow(G))&&!(prelude&&E.fuel<sc.fuel+200)&&plan(st,order[0].k)){ const k=order[0].k, L=plan(st,k);   // v4.29: a world whose order was just released has no line (null) — three sweeps crashed here
        const classes=P.big?['freighter','hauler','courier']:['hauler','courier'];
        const crewOf=c=>{ let b=null; for(const h of HULLS){ if(h.key===c&&h.gen<=(G.gen||0)&&(!b||h.gen>b.gen)) b=h } return b?b.crew:999 };
        const fits=c=>E.people-K.EARTH_KEEP-P.hands>2*crewOf(c)&&crewOut+crewOf(c)<=crewBudget;
        // v4.43: no more «the class it cannot pay parts for» — the big styles ordered freighters with no parts in sight, the order
        // hung for centuries, `unfilled` stayed at 3+ and shut the rest (seeds 103/118/132: Earth starved by a full farm)
        const cls=classes.find(c=>fits(c)&&yardOk(C,G,k,c)==='ok')||(fits('courier')&&!(C.setVia&&yardOk(C,G,k,'courier')==='range')?'courier':null);
        if(cls&&wantSum(L)<8) setW(C,G,st,k,cls,(L[cls]||0)+1) }
    } else for(const k in G.colonies){
      if(lined(G,k)) continue;
      const p=C.planet(k);
      const s=freeHulls(G).find(s=>reachOK(s,p));
      if(s) C.setLine(G,s.id,k,'earth');
    }
    // 2. settle the best free world we can reach (deeper is richer)
    const arkOnly=G.night&&C.nightLeft(G)<=(P.ark?P.arkLeft:(pro?600:0));              // v4.27: every style stops growing before the end (the ark runner earlier) — the fleet shrinks, the tank fills
    const anyNeed=!!(kindNeed.farm||kindNeed.well||kindNeed.mine||kindNeed.works);
    if(!arkOnly&&E.people>K.EARTH_KEEP+P.hands&&!(P.foodYears&&E.food<need.food*P.foodYears)&&(!pro||unfilled<=2||anyNeed)){
      let best=null,bv=-1e9;
      for(let i=0;i<PLANETS.length;i++){
        const p=PLANETS[i];
        if(p.sec>=C.SECTORS.length||p.sec>maxSec) continue;
        if(G.colonies[p.id]||G.ghost[p.id]) continue;
        if(P.serial&&!kindNeed[p.kind]&&Object.keys(G.colonies).some(k=>C.planet(k).kind===p.kind&&(p.kind==='works'||G.reserves[k]>0))) continue;   // one live world per trade (a second when the first cannot keep Earth)
        if(pro&&G.night&&C.nightLeft(G)<=600&&!kindNeed[p.kind]) continue;   // 600 years out: only what Earth is short of
        if(pro&&unfilled>2&&!kindNeed[p.kind]) continue;   // the fleet is behind: only what Earth starves for
        const s=freeHulls(G).find(s=>reachOK(s,p));
        if(!s) continue;
        let v = -p.dist;   // nearest first: the chart fills outward on its own
        if(pro){ const liveWell=Object.keys(G.colonies).some(k=>C.planet(k).kind==='well'&&G.reserves[k]>0);
          if(!liveWell&&p.kind==='well') v+=1000;
          if(p.kind==='farm'&&E.food>(G.need?G.need.food:5)*80) v-=500;
          if(p.kind==='farm'&&E.food<(G.need?G.need.food:5)*40) v+=800;
          if(kindNeed[p.kind]) v+=(p.kind==='farm'?2000:p.kind==='well'?1800:p.kind==='works'?1600:1500); }
        if(v>bv){bv=v;best={p,s}}
      }
      if(best) C.colonize(G,best.s.id,best.p.id,26,0);
    }
    // 1b. v4.4: a world whose stockyard is filling faster than the line carries gets a second hull (pro)
    if(pro&&P.legacy&&per(15)){
      for(const k in G.colonies){ const c=G.colonies[k]; if(!lined(G,k)) continue;
        const lr=C.lineRate(G,k); if(!lr||!lr.piling) continue;
        if((c.store[lr.dep]||0)<3000) continue;   // v4.5: the yard is bottomless; a pile this big means the line is thin
        // v4.6: one more hull on the standing order — a hauler if the class reaches, else a courier
        const cls=(yardOk(C,G,k,'hauler')!=='range'&&yardOk(C,G,k,'hauler')!=='locked')?'hauler':'courier';
        if(wantN(st,k,cls)<4){ setW(C,G,st,k,cls,wantN(st,k,cls)+1); break }   // v4.34: renewal is gone with the standing orders
      }
    }
    // 3. yards — cheapest hull that can serve the deepest world wanting service
    const prelude2=pro&&C.SECTORS.length<3;
    if(!arkOnly&&freeHulls(G).length<(pro?(prelude2?1:2):1)&&(!pro||unfilled===0)&&!(prelude2&&E.fuel<C.surveyCost(C.SECTORS.length).fuel+150)){
      let want=0;
      for(const k in G.colonies){ if(!lined(G,k)) want=Math.max(want,C.planet(k).sec);
        else if(pro){ const lr=C.lineRate(G,k); if(lr&&lr.piling&&(G.colonies[k].store[lr.dep]||0)>3000) want=Math.max(want,C.planet(k).sec) } }
      for(let i=0;i<PLANETS.length;i++){ const p=PLANETS[i];
        if(p.sec<C.SECTORS.length&&p.sec<=maxSec&&!G.colonies[p.id]&&!G.ghost[p.id]) want=Math.max(want,p.sec) }
      const keep = P.keep;
      const cands=HULLS.map((h,i)=>({h,i}))
        .filter(x=>x.h.gen<=(G.gen||0)&&x.h.gen>=(G.gen||0)-K.GEN_OVERLAP)   // v4.27: the yard window, not only the newest — parts grow ×3.4 a generation
        .filter(x=>bot==='greedy'?x.h.key==='courier':true)
        .filter(x=>(x.h.reach||0)<=C.reach(G))
        .filter(x=>C.sectorLimit? true:true);
      // range-aware: prefer the cheapest class that actually reaches `want`
      const fits=cands.filter(x=>{
        const probe={hull:x.i};
        return C.canReachSector(probe,want);
      });
      // v4.5: a pile that a courier cannot clear wants a hauler — pro reaches for the class, not the cheapest hull
      let bulk=0; if(pro) for(const k in G.colonies){ const lr=C.lineRate(G,k); if(lr&&lr.piling&&lined(G,k)) bulk=Math.max(bulk,G.colonies[k].store[lr.dep]||0) }
      const pool0=(fits.length?fits:cands);
      const pool=((bulk>3000||P.big)&&pool0.some(x=>x.h.key==='hauler') ? pool0.filter(x=>x.h.key!=='courier') : pool0).sort((a,b)=>(a.h.parts||0)-(b.h.parts||0)||a.h.metal-b.h.metal);
      let laid=false;
      for(const x of pool){
        if(E.metal-x.h.metal<keep) continue;
        if(pro&&E.people-K.EARTH_KEEP-P.hands<2*(x.h.crew||0)) continue;
        if(pro&&(E.metal-x.h.metal<resv.metal||E.fuel-x.h.fuel<resv.fuel)) continue;
        if(C.buildShip(G,x.i)==='ok'){ laid=true; break }
      }
      if(!laid&&pool0.length){ const x=pool0.sort((a,b)=>(a.h.parts||0)-(b.h.parts||0)||a.h.metal-b.h.metal)[0]; if(E.metal-x.h.metal>=keep) C.buildShip(G,x.i) }   // a courier beats nothing
    }
    // 3b (v4.27, pinning a parts-starved order to the older generation) is gone with v4.31: the yards build the current generation only
    // 4. the drive programme
    const partsStarved=pro&&Object.keys(G.colonies).some(k=>{ const L=plan(st,k); return L&&CLS.some(c=>(L[c]||0)>C.lineCount(G,k,c)&&yardOk(C,G,k,c)==='parts') });
    // v4.27: the ark mark is set from the drive held on the day the Night is dated (arkMark = driveLvl + ARK_ABOVE):
    //         a mark run before that day only raises the bar and the price of every hull after it. So: none before the
    //         Night; after it, up to the mark, and only while the yards owe nothing
    //         v4.29: the wake ladder (0.3/0.6/0.85/1.0) pays for every mark past the ark mark — `deep` styles (rush, ark) keep
    //         running the programme after it while the yards owe nothing; serial and bank stop at the mark (the 'lazy' path)
    //         ...and never while the convoy is short: the programme swallows every part, and a freighter costs a thousand
    const known=C.nightKnown?C.nightKnown(G):!!G.night;
    const driveWanted=!pro || (known&&unfilled<=1&&((G.driveLvl||0)<G.arkMark||P.deep));
    if(bot!=='greedy'&&bot!=='expand'&&!G.drive&&driveWanted&&!partsStarved){
      for(const k in G.colonies){ const p=C.planet(k);
        if(p.kind==='works'&&G.colonies[k].pop>=K.DRIVE_POP&&(C.settledCount||C.reach)(G)>=C.driveReachFor(G)){
          if(C.startDrive(G)==='ok') break; } }   // v5.44: the programme has no host world — the loop only asks whether one works stands with hands enough
    }
    // 4b. v4.4 kits: pro invests in the richest lined world whose seam will outlast the kit; if no hull on
    //     that line can carry it, buy the cheapest current-generation hull that can and put it there
    if(pro&&C.kitOpen(G)&&per(10)){
      let best=null,bv=0;
      const liveWell2=Object.keys(G.colonies).some(k=>C.planet(k).kind==='well'&&G.reserves[k]>0);
      for(const k in G.colonies){ const c=G.colonies[k], p=C.planet(k); if(!lined(G,k)) continue;
        if(E.fuel<800||!liveWell2) break;                       // the machines drink fuel: no well, no kit
        if(p.kind==='farm'&&E.food>(G.need?G.need.food:5)*60) continue;
        if(C.canKit(G,k)!=='ok') continue;
        const kc=C.kitCost(c);
        if(G.reserves[k]!==Infinity && G.reserves[k] < c.pop*p.rich*K.PROD*Math.pow(K.KIT_OUT,kc.tier)*200) continue;
        if(E.metal-kc.metal<Math.max(400,resv.metal+500)) continue;
        if(!P.legacy&&E.fuel<resv.fuel+800) continue;
        if(!P.legacy&&C.SECTORS.length<3) continue;   // nothing drinks fuel before ring 3 is charted
        let v=c.pop*p.rich/(kc.tier); if(p.kind==='works'&&!P.legacy){ let pin=0; for(const k2 in G.colonies){ if(C.planet(k2).kind==='works'&&lined(G,k2)){ const l2=C.lineRate(G,k2); if(l2) pin+=l2.makes } } if(pin<20) v*=4 }
        if(v>bv){bv=v;best={k,kc,p}} }
      if(best){
        if(C.lineHold(G,best.k)>=best.kc.w) C.orderKit(G,best.k);
        else {
          const cands=HULLS.map((h,i)=>({h,i})).filter(x=>x.h.gen===(G.gen||0)&&x.h.cap>=best.kc.w&&C.canReachSector({hull:x.i},best.p.sec)).sort((a,b)=>a.h.metal-b.h.metal);
          const free=freeHulls(G).find(s=>s.cap>=best.kc.w&&reachOK(s,best.p));
          if(free){ assign(C,G,st,free.id,best.k); C.orderKit(G,best.k) }
          else if(cands.length&&E.metal-cands[0].h.metal-best.kc.metal>400) C.buildShip(G,cands[0].i);
        }
      }
    }
    // 4b. v4.15 'tidy': a spent world (seam dry, stockyard empty) is evacuated — people come home, the ghost stays on the chart
    if(P.evac&&per(25)){
      for(const k in G.colonies){ const c=G.colonies[k]; const p=C.planet(k);
        if(p.kind==='works'||!(G.reserves[k]<=0)||!notHub(C,G,k)||missed(k)) continue;   // nodes-1.00: a dead hub still takes its feeders
        const dep=p.dep; if(((c.store&&c.store[dep])||0)>=1) continue;
        const s=freeHulls(G).find(s=>reachOK(s,p)&&C.HULLS[s.hull].key==='courier'); if(s){ C.abandon(G,s.id,k); break } }   // v4.18: only a courier lifts a settlement
    }
    // 5. chart further out
    const noFreeWell=!PLANETS.some(p=>p.kind==='well'&&p.sec<C.SECTORS.length&&!G.colonies[p.id]&&!G.ghost[p.id]);
    const starved=pro&&(Object.keys(kindNeed).some(kind=>kindNeed[kind]&&!PLANETS.some(p=>p.kind===kind&&p.sec<C.SECTORS.length&&!G.colonies[p.id]&&!G.ghost[p.id]))
      ||(fuelTight&&noFreeWell)||C.SECTORS.length<3);   // ring 3 is charted as soon as the desk can: it dates the Night and holds the next wells
    if(bot!=='greedy'&&!(bot==='late'&&G.day<1600)&&!arkOnly&&C.canSurvey(G)==='ok'&&(!pro||((unfilled<=1||starved)&&(!(G.night&&C.nightLeft(G)<=600)||starved)))){   // 'late' = tidy that does not chart before year 1600: a player who misses the window
      const nd=G.need||{food:4,metal:3};
      const sc=C.surveyCost(C.SECTORS.length);
      if((E.food-sc.food>nd.food*Math.max(P.sFood,60)&&E.metal>P.sMetal)||starved) C.survey(G);   // v4.27: the survey eats rations ×1.52 a ring
    }
    // 6b. v5.41: the door — doorWait years after the last ring, once the ark's drive is there (or twice the wait)
    if(C.canDoor&&bot!=='greedy'&&C.canDoor(G)==='ok'){ st.r7=st.r7===undefined?d:st.r7; const w=P.doorWait||300;
      if(d-st.r7>=w&&(C.arkReady(G)||d-st.r7>=w*2)) C.openDoor(G) }
    // 7. the Long Night: expand and pro buy berths; only pro takes the empire apart in time
    if((C.nightKnown?C.nightKnown(G):G.night)&&C.arkBuy&&bot!=='greedy'){
      const left=G.night?C.nightLeft(G):99999;
      if(pro){
        // v5.10 (design/ARK.md 2g): capsule rings for food and metal. The buyer takes the next ring while the rings held do not
        // cover those who would board (arkWant), once the screen says the rations last to the Night after the purchase (2g p. 6:
        // foodForecast with the price taken out — the same line the player reads) and, far from the Night, the larder also keeps
        // its reserve (the survey plus 300 years of Earth's own burn). The saver (bank) insures ring 1 the same way, then holds
        // out. In the last 100 years Earth needs no reserve past the Night: every wanted ring that leaves the rations whole is
        // bought, in one purchase; ring 1 — whatever the larder says (no ring, no ark).
        const rg=C.arkRings(G), wk=arkWant(C,G);
        const keepAfter={metal:resv.metal+need.metal*300, food:resv.food+need.food*300};
        const afford=(k,strict)=>{ const o=C.arkOwed(G,k); if(E.metal-o.metal<(strict?keepAfter.metal:0)||E.food-o.food<(strict?keepAfter.food:0)) return false;
          return (k===1&&!strict)||!C.foodForecast(G,o.food) };
        if(wk&&(per(10)||left<=100)){
          if(left<=100){ const board=boardable(G); let top=rg; while(top<rg+8&&C.arkCaps(top)<board) top++;
            for(let k=top;k>rg;k--){ if(afford(k,false)&&C.arkBuy(G,k)==='ok') break } }
          else if(P.saver){ if(rg<1&&afford(1,true)) C.arkBuy(G,1) }
          else if(afford(wk,true)) C.arkBuy(G,wk);
        }
        // the convoy: woken = capsules x the share of the fleet standing in it on the day. A hull whose crew refused to fly goes
        // in at once (it will not fly, it does board); in the last 100 years — every hull idle at the pier (was: broken up);
        // a hull on a line is called home when the years left are its way home with a margin — a line runs as long as it can.
        for(const s of G.ships){ if(s.mode==='dead'||s.mode==='missing'||s.mode==='building'||s.reserve||s.job) continue;
          const docked=s.mode==='idle'&&s.at==='earth'&&!(s.from&&s.to)&&!s.pend;
          if(docked){ if(s.mutiny||left<=100) C.setReserve(G,s.id,true); continue }
          const a=s.from||(s.pend&&s.pend.from), b=s.to||(s.pend&&s.pend.to); if(!a||!b) continue;
          const far=a==='earth'?b:a, home=C.legDays(G,far,'earth',s);
          if(left<=C.legDays(G,a,b,s)*2+home+10) C.setReserve(G,s.id,true) }
      }
      if(pro&&left<=1500){
        // v4.27: the lines run until their crews refuse (the larder carries Earth after that); a world is lifted in the
        // window where a courier still signs for the round trip; hulls idle on the pier give their crews back
        for(const k in G.colonies){ const p=C.planet(k), wl=C.worldLeft?C.worldLeft(G,k):left;   // v5.41: the world's own deadline — its ring going dark
          const cands=HULLS.map((h,i)=>({h,i})).filter(x=>x.h.key==='courier'&&x.h.gen<=(G.gen||0)&&x.h.gen>=(G.gen||0)-K.GEN_OVERLAP&&C.canReachSector({hull:x.i},p.sec)).sort((a,b)=>(a.h.parts||0)-(b.h.parts||0));
          if(!cands.length) continue;
          const rt=C.legDays(G,k,'earth',{hull:cands[0].i})*2;
          if(wl<=3.2*rt+60){ const s=freeHulls(G).find(s=>reachOK(s,p)&&HULLS[s.hull].key==='courier'&&left>=(K.MUTINY_MIN+K.MUTINY_SPREAD)*C.legDays(G,k,'earth',s)*2+2&&wl>C.legDays(G,'earth',k,s)+2);
            if(s){ if(C.abandon(G,s.id,k)!=='ok') continue }
            else if(per(5)&&E.metal-cands[0].h.metal>=300&&E.parts>=(cands[0].h.parts||0)) C.buildShip(G,cands[0].i) } }
        if(left<=100) freeHulls(G).forEach(s=>C.scrap(G,s.id));
      }
    }
    // 6. break up hulls the yards no longer build (legacy bots; the planner scraps by idle years)
    if(pro&&P.legacy&&per(120)) G.ships.filter(s=>s.mode==='idle'&&s.at==='earth'&&!(s.from&&s.to)&&!s.reserve&&C.hullGen(s)===(G.gen||0)-2).forEach(s=>C.scrap(G,s.id));   // v4.34: no 'scrap idle Gen N' — hull by hull
    }
    if(pro&&C.exchange&&!process.env.NOEX) exPlan(C,G,st);   // nodes-1.02
    if(pro) fillLines(C,G,st);   // v4.34: what the yards did at the start of the next year, by hand at the end of this one
}

function play(C,seed,days,bot,hook){
  const G=C.newGame(seed);
  const {PLANETS,HULLS,K}=C; const idleY={}; const fuelHist=[];
  noFreeWellNow=G=>!PLANETS.some(p=>p.kind==='well'&&p.sec<C.SECTORS.length&&!G.colonies[p.id]&&!G.ghost[p.id]);
  const reachOK=(s,p)=>C.canReachSector(s,p.sec);
  const st={idleY,fuelHist};
  for(let d=0;d<days&&!G.over;d++){ C.tick(G); G.pauseNow=false; step(C,G,bot,d,st) }
  if(process.env.DUMP&&bot==='pro'&&seed==+process.env.DUMP){ require('fs').writeFileSync(require('os').tmpdir()+'/dump.json',C.exportLog(G)) }
  if(hook) hook(G);
  let worlds=0, depth=0, couriers=0, big=0, tiers=0;
  for(const k in G.colonies){ worlds++; depth+=1+C.planet(k).sec*0.5; tiers+=(G.colonies[k].tier||0) }
  G.ships.forEach(s=>{ if(s.mode==='dead')return; const h=C.HULLS[s.hull]; if(h.key==='courier')couriers++; else big++ });
  let crew=0; G.ships.forEach(s=>{ if(s.mode!=='dead') crew+=(s.crew||0) });
  const souls = G.over==='night' ? (G.souls||0) : 0;
  return {seed, bot, day:G.day, over:G.over||'alive', worlds, sectors:C.SECTORS.length, gen:G.gen||0,
    souls, berths:G.ark?C.arkRings(G):0, night:G.night||0, door:G.door?G.door.at:0, dark:(G.stats&&G.stats.dark)||0, aboard:G.boarded||0, basic:!!G.basic, caps:G.ark?C.arkCaps(C.arkRings(G)):0, convoy:G.convoy?G.convoy.have+'/'+G.convoy.all:'-', food:Math.round(G.earth.food),
    idlePeople:Math.round(G.earth.people), crew, out:+(1+0).toFixed(2),
    score:+(depth+ (G.gen||0)*3 + C.SECTORS.length*2 + tiers*0.5).toFixed(1), couriers, big, tiers,
    deepest:Math.max(0,...Object.keys(G.colonies).map(k=>C.planet(k).sec))};
}

module.exports={STYLES,load,play,step,CLS};
if(require.main===module){
  const corePath=process.argv[2]||'core.js';
  const days=+(process.argv[3]||2600);
  const seeds=(process.argv[4]||'11,22,33,44,55,66,77,88').split(',').map(Number);
  const bots=(process.env.BOTS?process.env.BOTS.split(','):['idle','greedy','rush','serial','ark','bank']);
  const agg={};
  const med=a=>{ const b=a.slice().sort((x,y)=>x-y), n=b.length; return n?(n%2?b[(n-1)/2]:Math.round((b[n/2-1]+b[n/2])/2)):0 };
  for(const bot of bots){
    const rows=seeds.map(sd=>play(load(corePath),sd,days,bot));
    if(process.env.ARK_ROWS) require('fs').appendFileSync(process.env.ARK_ROWS,rows.map(r=>[bot,r.seed,r.over,r.day,r.idlePeople,r.crew,r.berths,r.caps,r.aboard,r.convoy,r.souls,r.food].join(String.fromCharCode(9))).join(String.fromCharCode(10))+String.fromCharCode(10));   // v5.10: one line a run — home, crew, rings, capsules, aboard, convoy, woke, food left
    const avg=f=>+(rows.reduce((a,r)=>a+f(r),0)/rows.length).toFixed(1);
    agg[bot]={score:avg(r=>r.score), worlds:avg(r=>r.worlds), sectors:avg(r=>r.sectors), gen:avg(r=>r.gen),
      deepest:avg(r=>r.deepest), day:avg(r=>r.day), alive:rows.filter(r=>r.over==='alive').length,
      courier:avg(r=>r.couriers), big:avg(r=>r.big), home:avg(r=>r.idlePeople), crew:avg(r=>r.crew),
      souls:avg(r=>r.souls), berths:avg(r=>r.berths), sailed:rows.filter(r=>r.over==='night'&&r.souls>0).length, medBoard:med(rows.map(r=>r.over==='night'?r.aboard:0)), basic:rows.filter(r=>r.basic).length, /* v4.29: a grounded ark (no drive, no convoy, no level) did not sail */ night:avg(r=>r.night), tiers:avg(r=>r.tiers||0)};
  }
  console.log(corePath, days+'d', seeds.length+' seeds');
  console.log(['bot','score','worlds','sect','gen','deep','end yr','alive','courier','big','home','crew','night@','berths','souls','sailed','tiers','med.board','basic'].join('\t'));
  for(const b of bots){const a=agg[b];
    console.log([b,a.score,a.worlds,a.sectors,a.gen,a.deepest,a.day,a.alive+'/'+seeds.length,a.courier,a.big,a.home,a.crew,a.night,a.berths,a.souls,a.sailed+'/'+seeds.length,a.tiers,a.medBoard,a.basic+'/'+seeds.length].join('\t'));}
}

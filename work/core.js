/* LONG NIGHT — core simulation. No DOM. Pure state + pure-ish mutators. */

var VERSION={v:'5.50'};   // v4.40: the build's version — the run log and the main menu show it; tools/close-iter.js bump writes it here
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

/* ---------- the chart builds itself ----------
   Sectors are generated on demand and never run out. Each one sits further
   out, digs richer and kills more often than the last. Sector 0 is gentle
   on purpose: it is where the player learns the loop. */
var SECTORS=[];
var PLANETS=[];
/* v4.21 (F-21): the chart is cut into six lobes of 60 degrees, the sides of the world. Lobe 0 is centred on twelve o'clock; ang grows clockwise on screen. */
var LOBES=6, LOBE_ARC=Math.PI*2/6;
function lobeOf(ang){ var a=((ang+LOBE_ARC*2)%(Math.PI*2)+Math.PI*2)%(Math.PI*2); return Math.floor(a/LOBE_ARC)%LOBES }
function lobeEdge(i){ return -LOBE_ARC*2+i*LOBE_ARC }
function lobeMid(i){ return -Math.PI/2+i*LOBE_ARC }

/* v4.21 (Nikita, 06.10): rings carry a number and the name of an Italian figure — generals, artists, politicians, Romans. The pool is long;
   past its end the names come round again with a numeral, so the chart never runs out. */
var RING_NAMES=['Caesar', 'Augustus', 'Scipio', 'Cicero', 'Cato', 'Brutus', 'Sulla', 'Marius', 'Pompey', 'Agrippa', 'Trajan', 'Hadrian', 'Vespasian', 'Constantine', 'Seneca', 'Virgil', 'Ovid', 'Horace', 'Livy', 'Tacitus', 'Pliny', 'Aurelius', 'Gracchus', 'Cincinnatus', 'Fabius', 'Camillus', 'Crassus', 'Lepidus', 'Tiberius', 'Claudius', 'Dante', 'Petrarch', 'Boccaccio', 'Giotto', 'Leonardo', 'Michelangelo', 'Raphael', 'Botticelli', 'Titian', 'Donatello', 'Brunelleschi', 'Caravaggio', 'Bernini', 'Tintoretto', 'Veronese', 'Canaletto', 'Machiavelli', 'Medici', 'Borgia', 'Sforza', 'Galileo', 'Columbus', 'Vespucci', 'Polo', 'Garibaldi', 'Cavour', 'Mazzini', 'Crispi', 'Giolitti', 'Gasperi', 'Verdi', 'Vivaldi', 'Puccini', 'Rossini', 'Paganini', 'Monteverdi', 'Fermi', 'Marconi', 'Volta', 'Galvani', 'Colleoni', 'Gattamelata', 'Montefeltro', 'Malatesta', 'Doria', 'Cadorna', 'Savoy', 'Mantegna', 'Bellini', 'Giorgione', 'Masaccio', 'Cimabue', 'Correggio', 'Parmigianino', 'Tiepolo', 'Modigliani', 'Canova', 'Cellini', 'Gramsci', 'Moro', 'Berlinguer', 'Alberti', 'Palladio', 'Bramante', 'Vasari', 'Cabot', 'Torricelli', 'Cassini', 'Cesalpino', 'Ariosto', 'Tasso', 'Goldoni', 'Manzoni', 'Leopardi', 'Carducci', 'Pirandello', 'Fellini'];
var W_NAMES=['Tallow','Brine','Cinder','Marrow','Solace','Vesper','Gallows','Ferrous','Hollow','Threnody','Kiln','Lantern',
 'Tinder','Ossuary','Harrow','Wick','Pale','Grist','Anvil','Vigil','Loam','Sallow','Cairn','Ember',
 'Mire','Tallowfen','Rook','Quarrel','Dross','Scupper','Bracken','Gannet','Sump','Fallow','Reave','Clinker',
 'Winnow','Barrow','Skein','Tarn','Flense','Culvert','Nettle','Scrim','Lees','Chaff','Coom','Slake'];
var DESIGS=['LV','HD','NR','KX','QT','ZD','BC','GR','TS','WN','PX','MV','AR','EL','SH','UM'];

function secName(i){ var n=RING_NAMES.length, cyc=Math.floor(i/n), nm=RING_NAMES[i%n].toUpperCase(); return (i+1)+' · '+nm+(cyc?' '+(['','II','III','IV','V','VI','VII','VIII','IX','X'][cyc]||(cyc+1)):'') }
function secRadius(i){ return 170+i*88 }

/* every sector gets one of each trade, so the player is never starved of fuel
   the way the hand-built chart starved them (one well in twelve worlds). */
function genSector(rnd, i){
  var kinds = ['mine','mine','farm','well','works'];
  if(rnd()<0.62) kinds.push(rnd()<0.62?'mine':'farm');
  var inner = 16+i*46, outer = 46+i*62;
  var worlds=[], used=[];
  for(var j=0;j<kinds.length;j++){
    var t=(j+rnd()*0.7)/kinds.length;
    var ang=(t*Math.PI*2+rnd()*0.4)%(Math.PI*2);
    var dist=Math.round(inner+(outer-inner)*(0.25+rnd()*0.75));
    var kind=kinds[j];
    var rich = (0.75+i*0.62)*(0.80+rnd()*0.55);
    var hab  = kind==='farm' ? 0.65+rnd()*0.32 : (kind==='works'? 0.12+rnd()*0.22 : 0.18+rnd()*0.45);
    var haz  = Math.min(0.42, 0.04+i*0.031+rnd()*0.07);
    worlds.push({sec:i, dist:dist, kind:kind, rich:+rich.toFixed(2),
                 hab:+hab.toFixed(2), haz:+haz.toFixed(2), ang:+ang.toFixed(3),
                 dep: kind==='mine'?'metal':(kind==='farm'?'food':(kind==='well'?'fuel':'parts'))});
  }
  worlds.sort(function(a,b){return a.dist-b.dist});
  return worlds;
}

/* Appends one more sector to the chart. Called at world-gen and on every survey. */
function openSector(G){
  var i=SECTORS.length;
  var rnd=mulberry32((G.seed^0x9E3779B9)+i*7919);
  SECTORS.push({name:secName(i), r:secRadius(i)});
  var ws=genSector(rnd,i);
  for(var j=0;j<ws.length;j++){
    var w=ws[j], n=PLANETS.length;
    w.id='w'+n;
    w.name=W_NAMES[n%W_NAMES.length]+(n>=W_NAMES.length?' '+(Math.floor(n/W_NAMES.length)+1):'');
    w.desig=DESIGS[(n*5+i)%DESIGS.length]+'-'+(1+(n*7)%97);
    PLANETS.push(w);
    if(G.reserves) G.reserves[w.id]= w.kind==='works' ? Infinity
      : Math.round(w.rich*K.RESERVE_BASE*Math.pow(K.RESERVE_GROW,i)*(w.kind==='farm'?1.5:1));
    if(G.reserves&&w.kind!=='works') w.res0=G.reserves[w.id];   // v5.17: the seam it was born with — the map tells what is left in percent
  }
  G.sectors=SECTORS.length;
  return i;
}

/* what it costs to push the chart one sector further out */
/* v5.45: the old formula, kept as it was — the gift a world gives on settling (giftFor) still reads THIS, so it does not grow with the new prices */
function giftBase(n){
  return { metal: Math.round(140*Math.pow(1.40,n)),
           food:  Math.round(400*Math.pow(1.52,n)),
           fuel:  Math.round(210*Math.pow(1.48,n)),
           parts: Math.round(40*Math.pow(1.50,n)),   // v3.2: parts were the one gate on every survey
           people: Math.round(K.SURVEY_PEOPLE*Math.pow(K.SURVEY_PEOPLE_GROW,n)) };
}
function surveyCost(n){
  var c=giftBase(n), P=K.SURVEY_PRICE, i=Math.min(n,P.food.length)-1;   // n=0 (the start ring) keeps the old numbers; past the table the last row stands
  if(i>=0){ c.food=P.food[i]; c.metal=P.metal[i]; c.fuel=P.fuel[i] }
  return c;
}
/* v3.2: the chart is no longer bounded by what the fleet can reach. You may
   chart a sector you cannot yet fly to — seeing the prize before you can take
   it is the pressure the drive programme is supposed to relieve. */
function canSurvey(G){
  var n=SECTORS.length, c=surveyCost(n), E=G.earth;
  if(n>=K.RING_LAST) return 'last';   // v5.41: past the last ring — the door
  if(settledCount(G)<K.SURVEY_REACH*n) return 'settled';
  if(E.metal<c.metal) return 'metal';
  if(E.food<c.food) return 'food';
  if(E.fuel<c.fuel) return 'fuel';
  if(E.parts<c.parts) return 'parts';
  if(E.people-K.EARTH_KEEP<c.people) return 'people';
  return 'ok';
}
function survey(G){
  var chk=canSurvey(G); if(chk!=='ok') return chk;
  var c=surveyCost(SECTORS.length);
  G.earth.metal-=c.metal; G.earth.food-=c.food; G.earth.fuel-=c.fuel; G.earth.parts-=c.parts; openPaid(G,c);
  G.earth.people-=c.people;                       // the survey party stays out there
  fl(G,'metal.survey',-c.metal); fl(G,'food.survey',-c.food); fl(G,'fuel.survey',-c.fuel); fl(G,'parts.survey',-c.parts); fl(G,'people.survey',-c.people);   // v5.44: the flow ledger
  G.ledger.metalSurvey=(G.ledger.metalSurvey||0)+c.metal;
  G.ledger.peopleSurvey=(G.ledger.peopleSurvey||0)+c.people;
  var i=openSector(G);
  G.pauseNow=true;
  log(G,'surveyed',{s:secName(i)});
  var mg=mileGift(G,c,K.MILE_RING);   // v5.47 (Nikita 30.11): the gift for the ring, after its price is paid — the survey's own metal and fuel back
  if(mg.metal||mg.fuel) log(G,'gift_ring',{s:secName(i),m:mg.metal,f:mg.fuel});
  if(i===5) log(G,'old_night',{});
  if(SECTORS.length>=K.RING_LAST&&G.orders&&!Array.isArray(G.orders)&&G.orders.offer) G.orders.offer=G.orders.offer.filter(function(o){ return o.k!=='survey' });   // Nikita 07.12 («ring 8 but we dont have ring 8»): an order offered before the last ring was charted asked for the ring after it
  return 'ok';
}

/* ---------- hull generations ----------
   Three hulls per generation: small/fast/cheap, middle, big/slow/dear. Each
   generation costs about x5 the last, carries x2.6, and is the ONLY way to
   reach the sectors beyond the previous generation's range. Old hulls keep
   flying where they always flew, but the yards stop building them — that is
   the OpenTTD rule, and it is what makes the game feel like it has eras. */
/* v4.5 (Nikita, 26.09, run 768210301: 'курьеры 5–6 поколений имбовые, тягачи и грузовозы бессмысленны'):
   every class used to grow its hold ×2.4 a generation, so a Generation V courier was a Generation II hauler
   with a courier's speed. Now the classes grow apart — grow: hold per generation; burn: fuel per departure
   relative to a courier (a freighter drinks more per trip, far less per ton).
   v4.46 (Nikita, 03.11, run 316286103: «ёмкость оверкил, никакая планета столько не добывает»): one Freighter VI held 130 799
   and carried ~1500 a year where a world makes 4–19 (up to ~120 with machines). Every class now grows GEN_CAP ×1.5 a
   generation (v5.45 step 2: ×2.0 — far worlds make PROD_RING^ring more and the piles on their surfaces were 200-700 years of output; Nikita 21.11 kept 2.0 for every generation: a jump only for the elder ones (1.5 up to IV, then x2.5-3.5; six variants) does not hold the bots' floor, because serial and bank never leave IV and rush and ark reach V too late. It undoes part of 03.11): a new generation buys speed and reach, the newest hull of a class carries about one world. */
var HULL_BASE=[
  {key:'courier',  cap:70,  speed:1.70, metal:40,  fuel:14,  parts:0,  days:7,  reach:0, crew:8,  burn:1.0},
  {key:'hauler',   cap:240, speed:1.05, metal:100, fuel:45,  parts:26, parts0:0, days:13, reach:3, crew:20, burn:1.6},   // v4.49 (Nikita 04.11): Generation I — 100 metal (was 130), no parts (parts0; was 26)
  {key:'freighter',cap:760, speed:0.80, metal:320, fuel:120, parts:85, days:21, reach:6, crew:45, burn:2.2}
];
var HULLS=[];
function genHull(gen,j){
  var b=HULL_BASE[j], g=gen;
  return {id:HULLS.length, key:b.key, gen:g,
    cap:Math.round(b.cap*Math.pow(K.GEN_CAP,g)),
    burn:b.burn||1,
    speed:+(b.speed*Math.pow(K.GEN_SPEED,g)).toFixed(2),
    metal:Math.round(b.metal*Math.pow(K.GEN_COST,g)),
    fuel:Math.round(b.fuel*Math.pow(K.GEN_FUEL,g)),
    parts:(g===0&&b.parts0!==undefined)?b.parts0:Math.round((b.parts||(g?12:0))*Math.pow(K.GEN_PARTS,g)),
    crew:Math.round(b.crew*Math.pow(K.GEN_CREW,g)),
    days:b.days+g*4, reach:g?0:b.reach};
}
function ensureGen(gen){ while(HULLS.length<(gen+1)*3){ var g=Math.floor(HULLS.length/3); for(var j=0;j<3;j++) HULLS.push(genHull(g,j)); } }
/* ---------- range ----------
   v3.2 (Nikita, 22.09): range used to depend on generation alone, with a step of
   +3 sectors per mark. Drive marks arrive faster than the chart grows — mark II
   landed on day 350 of his run with two sectors on the board — so the limit was
   never once reached in 1843 days. It was dead code, and with it the courier was
   strictly the best hull per metal (968 hold / 1310 metal against the hauler's
   3318 / 4260), so 28 of his 36 hulls were couriers.
   Now the CLASS carries the range and the generation shifts it: a small fast
   courier is a short-legged hull, a freighter is the one with the tankage.
   The frontier belongs to the big hulls; the inner rings are courier work. */
var CLASS_RANGE={courier:1, hauler:2, freighter:3};
function classRange(key,gen){ return (CLASS_RANGE[key]||1)+gen }
function hullRange(h){ return h? classRange(h.key,h.gen||0) : 0 }
/* the furthest sector ANY hull of this generation can fly to (the freighter) */
function sectorLimit(gen){ return classRange('freighter',gen) }
function hullGen(s){ return (HULLS[s.hull]&&HULLS[s.hull].gen)||0 }
function shipRange(s){ return hullRange(HULLS[s.hull]) }
function canReachSector(s,sec){ return sec<=shipRange(s) }
/* ---------- nodes-1.00 (Nikita, 03.11): hubs ----------
   A world's line runs to Earth or to a hub: a settled world of the same trade on a nearer ring, not a works. The hub takes
   what its feeders bring into its own stockyard (one trade, so one pile) and its own line carries it all to Earth.
   Structural limits, not a counter: a hub feeds only Earth, a feeder cannot be a hub, no courier on a hub's line to Earth,
   a courier feeds a hub from HUB_HOP rings out at most. c.via: this world's hub; c.wait: hands at a hub for its feeders.
   Claude (awaits Nikita): no separate transfer store with a ceiling — the hub's pile is the signal that its line falls behind. */
function lineTo(G,pid){ var c=G.colonies[pid]; return (c&&c.via&&G.colonies[c.via])?c.via:'earth' }
function feedersOf(G,pid){ var out=[]; for(var k in G.colonies){ if(G.colonies[k].via===pid) out.push(k) } return out }
function isHub(G,pid){ var c=G.colonies[pid]; return !!(c&&c.hub) }
function hubCount(G){ var n=0; for(var k in G.colonies) if(G.colonies[k].hub) n++;
  for(var i=0;i<G.ships.length;i++) if(G.ships[i].hubFound&&G.ships[i].mode!=='dead') n++;   // v5.35: a hub on its way to a worked-out world is one already
  return n }
function hubCap(G){ return K.HUB_BASE+(G.gen||0) }
function hubCost(G){ var g=Math.pow(K.HUB_GROW,hubCount(G)); return {metal:Math.round(K.HUB_METAL*g), parts:Math.round(K.HUB_PARTS*g)} }
/* why this world cannot become a hub now; 'ok' when it can */
function hubBuildCheck(G,pid){ var c=G.colonies[pid], p=planet(pid); if(!c||!p) return 'nocolony';
  if(p.kind==='works') return 'hubKind'; if(c.hub) return 'samenode'; if(c.via) return 'hubChain';
  if(hubCount(G)>=hubCap(G)) return 'hubCap';
  var k=hubCost(G); if(G.earth.metal<k.metal) return 'metal'; if(G.earth.parts<k.parts) return 'parts';
  return 'ok' }
function buildHub(G,pid){ var r=hubBuildCheck(G,pid); if(r!=='ok') return r;
  var k=hubCost(G), c=G.colonies[pid]; G.earth.metal-=k.metal; G.earth.parts-=k.parts; G.ledger.metalYards+=k.metal; openPaid(G,{metal:k.metal,parts:k.parts}); fl(G,'metal.hub',-k.metal); fl(G,'parts.hub',-k.parts);
  c.hub=true; c.hubPaid={metal:k.metal,parts:k.parts}; c.exHub=false;
  for(var i=0;i<G.ships.length;i++){ var s=G.ships[i]; if(s.mode==='dead') continue;   // couriers come off the hub's line to Earth
    if(s.from===pid&&!lineOk(G,s,pid)){ s.from=null; s.to=null } if(s.pend&&s.pend.from===pid&&!lineOk(G,s,pid)) s.pend=null }
  log(G,'hub_built',{p:pid,m:k.metal,t:k.parts}); return 'ok' }
/* v5.35 (Nikita's run 16.11, p.21: «Хочу мочь кликнуть на планету, которую уже эвакуировали и мочь построить там хаб. Как бы переоткрыть
   заново»; on the answer 16.11: «Хочу чтобы можно было построить там хаб задним числом. То есть мир уже все, но на него можно кликнуть и
   заселить хабом так сказать»): a worked-out world, lifted (G.ghost), is settled again as a hub — one order: the settlers' hull takes off
   with the hub's price paid at Earth (hubCost, the cap counts it at once), and on landing the world is a hub on a dead seam (v5.31: a
   working hub). A hull lost on the way or a landing that fails gives the price back: nothing was built */
function canHubFound(G,shipId,pid){ var p=planet(pid); if(!p) return 'nocolony';
  if(!(G.ghost&&G.ghost[pid])) return 'hubFoundGhost';
  if(p.kind==='works') return 'hubKind';
  if(enRoute(G,pid)) return 'enroute';
  if(hubCount(G)>=hubCap(G)) return 'hubCap';
  var k=hubCost(G); if(G.earth.metal<k.metal) return 'metal'; if(G.earth.parts<k.parts) return 'parts';
  var sh=shipById(G,shipId); if(!sh) return 'noship';
  return canDepart(G,sh,pid,true,true) }
function hubFound(G,shipId,pid){ var r=canHubFound(G,shipId,pid); if(r!=='ok') return r;
  var k=hubCost(G); r=colonize(G,shipId,pid,0,0,true); if(r!=='ok') return r;
  var sh=shipById(G,shipId); G.earth.metal-=k.metal; G.earth.parts-=k.parts; G.ledger.metalYards+=k.metal; openPaid(G,{metal:k.metal,parts:k.parts}); fl(G,'metal.hub',-k.metal); fl(G,'parts.hub',-k.parts);
  sh.hubFound={metal:k.metal,parts:k.parts}; log(G,'hub_found_go',{p:pid,n:sh.id}); return 'ok' }
function hubFoundBack(G,s){ if(!s.hubFound) return; G.earth.metal+=s.hubFound.metal; G.earth.parts+=s.hubFound.parts; fl(G,'metal.refund',s.hubFound.metal); fl(G,'parts.refund',s.hubFound.parts); s.hubFound=null }
/* v5.02: a hub's feeders go back to Earth with their hulls, as setVia does; a hull that cannot fly to Earth stands down */
function feedersHome(G,hub){ var fdr=feedersOf(G,hub);
  for(var fi=0;fi<fdr.length;fi++){ var fk=fdr[fi]; G.colonies[fk].via=null;
    for(var fq=0;fq<G.ships.length;fq++){ var fo=G.ships[fq]; if(fo.mode==='dead') continue;
      if(fo.from===fk){ fo.to='earth'; if(!lineOk(G,fo,fk)){ fo.from=null; fo.to=null } }
      if(fo.pend&&fo.pend.from===fk){ fo.pend.to='earth'; if(!lineOk(G,fo,fk)) fo.pend=null } } }
  return fdr }
/* v5.12 (Nikita 11.11: «снести хаб и получить четверть тех ресурсов, что я в него вложил»): a quarter of this hub's own price back
   (a save from before v5.12 has no price on the hub: the price of the last hub bought stands in). The feeders go home to Earth,
   the hands waiting for them stay on the world, and what lies in the depot still goes to Earth (c.exHub) until it is gone. */
function hubRefund(G,pid){ var c=G.colonies[pid]; if(!c||!c.hub) return null;
  var k=c.hubPaid||(function(){ var g=Math.pow(K.HUB_GROW,Math.max(0,hubCount(G)-1)); return {metal:Math.round(K.HUB_METAL*g), parts:Math.round(K.HUB_PARTS*g)} })();
  return {metal:Math.floor(k.metal*K.HUB_REFUND), parts:Math.floor(k.parts*K.HUB_REFUND)} }
function razeHub(G,pid){ var c=G.colonies[pid]; if(!c||!c.hub) return 'nohub';
  var r=hubRefund(G,pid), fdr=feedersHome(G,pid);
  G.earth.metal+=r.metal; G.earth.parts+=r.parts; fl(G,'metal.refund',r.metal); fl(G,'parts.refund',r.parts);
  c.pop+=Math.floor(c.wait||0); c.wait=0; c.hub=false; delete c.hubPaid; c.exHub=true;
  for(var i=0;i<G.ships.length;i++){ var s=G.ships[i]; if(s.mode==='dead') continue;   // couriers may fly the line to Earth again; one a hub line refused before is not put back
    if(s.from===pid&&!lineOk(G,s,pid)){ s.from=null; s.to=null } }
  log(G,'hub_razed',{p:pid,m:r.metal,t:r.parts,n:fdr.length}); return 'ok' }
/* a hub, or a world that was one: Earth takes the whole depot — less the fuel its own machines drink */
function depotKinds(G,pid){ var c=G.colonies[pid], p=planet(pid); if(!c||!p) return [];
  var dep=p.kind==='works'?'parts':p.dep;
  if(c.hub) return ['metal','food','fuel','parts'];
  if(!c.exHub) return [dep];
  return ['metal','food','fuel','parts'].filter(function(q){ return q===dep||!(p.kind==='works'&&(q==='metal'||q==='food')) }) }   // v5.23: fuel is not kept back for the machines — they burn Earth's
/* v5.12 (Nikita 11.11, a spent hub sold a tier for +0 that burnt fuel): machines on a dead seam have nothing to dig — they stand and drink nothing */
function kitIdle(G,pid){ var p=planet(pid); return !!p&&p.kind!=='works'&&G.reserves[pid]!==Infinity&&G.reserves[pid]<=0 }
function kitDrinks(G,pid){ return kitTier(G.colonies[pid])>0&&!kitIdle(G,pid) }
function lineOk(G,s,pid){ var p=planet(pid), h=HULLS[s.hull]; if(!p||!h) return false;
  var to=lineTo(G,pid);
  if(h.key==='courier'&&p.sec>=K.COURIER_FREE&&!(K.COURIER_FEED_FREE&&to!=='earth')&&s.from!==pid&&!(s.pend&&s.pend.from===pid)&&lineCount(G,pid,'courier')>=K.COURIER_LINE) return false;   // nodes-1.01: the line is full of couriers
  if(to==='earth') return canReachSector(s,p.sec)&&!(K.HUB_NO_COURIER&&h.key==='courier'&&isHub(G,pid));
  var hop=Math.max(0,p.sec-planet(to).sec);
  return h.key==='courier' ? hop<=K.HUB_HOP : hop<=shipRange(s) }
/* nodes-1.01 UI getter: why lineOk refuses this hull on this world's line — a MSG code; 'ok' when it flies. Mirrors lineOk, decides nothing */
function lineRefuse(G,s,pid){ if(lineOk(G,s,pid)) return 'ok'; var p=planet(pid), h=HULLS[s.hull]; if(!p||!h) return 'range';
  var to=lineTo(G,pid);
  if(h.key==='courier'&&to==='earth'&&K.HUB_NO_COURIER&&isHub(G,pid)) return 'hubCourier';
  if(to==='earth'&&!canReachSector(s,p.sec)) return 'range';   // a hull that cannot fly there is short of range, whatever the line holds
  if(h.key==='courier'&&p.sec>=K.COURIER_FREE&&!(K.COURIER_FEED_FREE&&to!=='earth')&&lineCount(G,pid,'courier')>=K.COURIER_LINE) return 'courierLine';
  if(h.key==='courier'&&to!=='earth') return 'hubHop';
  return 'range' }
function hubCheck(G,pid,hub){
  var c=G.colonies[pid], p=planet(pid); if(!c||!p) return 'nocolony';
  if(!hub||hub==='earth') return 'ok';
  var hc=G.colonies[hub], hp=planet(hub); if(!hc||!hp) return 'nocolony';
  if(hub===pid) return 'samenode';
  if(p.kind==='works'||!hc.hub) return 'hubKind';   // nodes-1.01: a hub takes any trade; it has to be built first
  if(hp.dist>=p.dist) return 'hubRing';
  if(hc.via||isHub(G,pid)) return 'hubChain';
  return 'ok' }
function setVia(G,pid,hub){
  var r=hubCheck(G,pid,hub); if(r!=='ok') return r;
  if(hub==='earth') hub=null;
  var c=G.colonies[pid]; if((c.via||null)===(hub||null)) return 'ok';
  c.via=hub||null;
  // the hulls of this line follow it; one that cannot fly the new line stands down and comes home
  for(var i=0;i<G.ships.length;i++){ var s=G.ships[i]; if(s.mode==='dead') continue;
    if(s.from===pid){ s.to=lineTo(G,pid); if(!lineOk(G,s,pid)){ s.from=null; s.to=null } }
    if(s.pend&&s.pend.from===pid){ s.pend.to=lineTo(G,pid); if(!lineOk(G,s,pid)) s.pend=null }
  }
  log(G,hub?'hub_set':'hub_clear',{p:pid,h:hub||'earth'});
  return 'ok' }
/* hands a hub's line brings from Earth for its feeders: what they lack, less those already waiting at the hub */
function hubHands(G,hub){ var n=0, f=feedersOf(G,hub); for(var i=0;i<f.length;i++){ n+=Math.max(0,popWant(planet(f[i]))-G.colonies[f[i]].pop) }
  return Math.max(0,n-((G.colonies[hub]&&G.colonies[hub].wait)||0)) }
/* a feeder at her hub: the kit, then hands (v5.23: no fuel in the hold — the machines burn Earth's stock where they stand) */
function hubLoad(G,s,hub,w){
  var hc=G.colonies[hub], wc=G.colonies[w]; if(!wc||!hc) return; var room=s.cap;
  if(wc.kit&&room>=wc.kit.w){ s.cargo.kit=wc.kit; room-=wc.kit.w; wc.kitShip=s.id; wc.kit=null; log(G,'kit_loaded',{p:w,n:s.id,t:s.cargo.kit.tier}) }
  var send=Math.min(Math.floor(popWant(planet(w))-wc.pop),room,Math.floor(hc.wait||0));
  if(send>0){ hc.wait-=send; s.cargo.people=send } }
/* cheapest class that can serve a sector at this generation; null = nothing can */
function classFor(sec,gen){
  var order=['courier','hauler','freighter'];
  for(var i=0;i<order.length;i++) if(classRange(order[i],gen)>=sec) return order[i];
  return null;
}
/* generation needed before any hull can reach this sector */
function genForSector(sec){ return Math.max(0, sec-CLASS_RANGE.freighter) }

var K={
  HUB_HOP:1,           // nodes-1.00: a courier feeds a hub from this many rings out at most
  HUB_BASE:0,          // nodes-1.01 (Nikita 05.11: «кол-во хабов зависит от поколения двигателя»): hubs allowed = HUB_BASE + drive generation (Gen I: none)
  HUB_METAL:2500, HUB_PARTS:750, HUB_GROW:1.5,   // nodes-1.03 (Nikita 05.11: «хабы слишком дешёвые», первый 5 тыс. металла, детали ×5; was 800/150); v5.32 (Nikita 16.11, his own run: «Первый хаб за 5000 металла чот нереально дорого… Может раза в два по металлу»): metal 5000 → 2500, parts and growth as they were; the n-th costs BASE x GROW^(n-1) (grow: Claude, awaits Nikita)
  HUB_REFUND:0.5,      // v5.12 (Nikita 11.11): a hub pulled down gives back a quarter of what was paid for it; v5.34 (Nikita 16.11, p.9: «половину от того что вложено было»): half — one rule with the machines of a world lifted (KIT_BACK)
  KIT_BACK:0.5,        // v5.34: a world lifted gives back half of what its installed packages cost (a hub's half too, HUB_REFUND)
  HUB_NO_COURIER:1,    // 1: no courier on a hub's line to Earth (nodes-1.00); 0: only the per-line limit below
  COURIER_FREE:2,      // nodes-1.01 (Nikita 05.11: «первые два кольца сколько влезет, дальше лимит»): rings I..COURIER_FREE take any number of couriers
  COURIER_FEED_FREE:1, // 1: the limit holds only on lines to Earth — a courier feeding a hub is free (her job)
  COURIER_LINE:4,      // ...further out a line to Earth takes at most this many couriers (Claude, by the bots 05.11: 2 lost serial, 4 holds; awaits Nikita)
  APPETITE:520,        // Earth's daily burn grows with the calendar
  DECAY_KNEE:2400,     // ...and then faster than linear, so no plateau is ever safe
  EVENT_CHANCE:0.006,  // roughly one event every 170 days per run
  EARTH_EAT:3.4,       // rations Earth burns every day per baseline crew
  EARTH_BURN:1.0,      // metal Earth burns every day per baseline crew (v4.23: 2.6 -> 1.0, linear age; Nikita 07.10)
  STARVE_KILL:0.045,   // share of Earth's people lost per day with empty larders
  MEND:0.004,          // share of the dead made good per day once fed again
  QUOTA_PERIOD:40,
  Q_METAL:55, Q_FOOD:45, Q_PARTS:26, Q_PARTS_FROM:5, Q_GROW_M:1.105, Q_GROW_F:1.115, Q_GROW_P:1.12,
  EARTH_DECAY:0.96,
  EARTH_METAL:3.2, EARTH_FOOD:4.3, EARTH_FUEL:1.6, EARTH_PEOPLE:2.0,   // v4.8 (Nikita, 27.09, run 468256117: people stuck at ~80 from year 1400, 14 worlds, cannot expand) 1.5 → 2.0
  EARTH_CREW:70,       // hands at home that give Earth its baseline output
  /* v3.3 (Nikita, 22.09: "людей как-то копится много, будто бы они нафиг не нужны").
     Earth's output used to cap at x1.55, which is reached at 260 hands; his run
     sat at 1377 for the last 1200 days with every extra hand doing nothing, and
     nothing ever spent them. Now hands are the third currency: a hull holds its
     crew for its whole service life, a survey burns a party outright, and the
     output curve keeps paying, with diminishing returns and no ceiling worth
     hitting. Hands at home or hulls in the dark - that is the decision. */
  GEN_CREW:1.15,       // crew per hull scales with the generation (v4.29: 1.6 → 1.3; bots: the crews of late hulls ate a third of the souls, 1.0 gave +30–45%); v5.36 (Nikita's run on v5.29, p.29: «В конце игры у меня тупо не хватало людей. Это косяк»; 16.11 «да»): 1.3 → 1.15 — on his fleet of 66 hulls ≈ −520 people in crews
  OUT_MAX:1.05, OUT_K:260,   // output = 1 + OUT_MAX*(1-e^(-hands/OUT_K)); matches the old curve at 260
  SURVEY_PEOPLE:40, SURVEY_PEOPLE_GROW:1.35,   // a survey party does not come back
  /* ---- the Long Night (v3.4, Nikita 23.09) ----
     The run used to have no end but starvation. Now the sun is dying on a
     schedule. The date is not known from the start: it is the deep survey (the
     third sector) that brings back the spectra, and from that moment the desk
     has NIGHT_YEARS to build an ark. The ark leaves on the day with whoever is
     standing at home. Hands on hulls, hands on colonies, hands in transit stay.
     So the last act of the game is taking the empire apart: lines released,
     colonies lifted, hulls broken up so their crews walk home. Score = souls. */
  NIGHT_TRIGGER_SECTORS:3, NIGHT_TRIGGER_YEAR:1000,   // dated on the third sector, or by year 1000 regardless
  NIGHT_YEARS:3300,                                   // v4.4 (Nikita 25.09, run 381774366: drive IV at 1794, Night 2994 — 1200 empty years): ×1.5, filled by kits
  ARK_ABOVE:2,                                        // v4.4: the ark drive is this many marks above the one you hold on the day of the date (was 1)
  /* v5.41 — the door (Nikita 16–17.11: «Точка невозврата и все… Если ты перешёл границу дальше только ночь»; «ночь… дата ночи будет
     известна только после того, как мы откроем эту дверь… нужно задать какой-то отрезок времени… за это время игрок должен будет разобрать
     всю свою империю и посадить все в ковчег»; «7-е кольцо последнее, 8-го нет»; «выше 6 поколения невозможно» — the cap is one above, VII).
     The chart ends at RING_LAST; the drive at GEN_LAST (driveLvl 6 = Generation VII). Past the last ring there is no survey, only the
     door: the player opens it when ready, and the Night is dated DOOR_YEARS ahead. The rings go dark from the edge in, DOOR_DARK[i]
     years after the door for ring index i (0 = ring I): a world on a dark ring is lost with its people, a hull there or bound there
     with her crew. A warning DARK_WARN years before each. Numbers — Claude's, to be checked with the bots. */
  RING_LAST:7, GEN_LAST:6, DOOR_YEARS:500, DOOR_DARK:[480,450,410,360,300,230,150], DARK_WARN:25,
  /* v5.42 (Nikita 17.11, scope «Да»): the ring shakes for TREMOR_YEARS before it goes dark — its worlds give TREMOR_OUT of their
     output, a hull bound there goes missing TREMOR_HAZ times as often; said, never sudden (no ring goes dark before its date).
     p.15 «За каждой блок капсул нужно давать бонусы» («по твоему решению»): every ark ring paid brings a ready courier of the yards'
     generation to the pier, with her own crew — for the last lifts. Numbers — Claude's */
  TREMOR_YEARS:50, TREMOR_OUT:0.5, TREMOR_HAZ:3,
  NIGHT_NEAR:400,                                     // the desk pauses again this close to the end
  DUSK_YEARS:1000,                                    // v4.1: inside this the chronicle turns to the end
  DOOMSDAY_AT:900,                                    // v4.1: the desk logs what Earth has become, once
  /* v3.6 (Nikita, 23.09: "добавить нарратива или стиля"): the chronicle. The desk is an
     institution; every SHIFT_YEARS a new shift takes it and writes one line about what it
     inherited. Lifted worlds get an epitaph, the ark and the famine get a last entry.
     No characters, no dialogue — the log is the story. */
  SHIFT_YEARS:80,
  ORDER_YEARS:100, ORDER_DELIVER:1.5,   /* v5.47 (Nikita 30.11: «60 years seems short», then «100 years»): was 60; now longer than a shift (SHIFT_YEARS 80), so an order still running at the next shift gets no new offer there */ /* v5.47 (Nikita 30.11: «deliver target yes»): ORDER_DELIVER was 1.25 — over 100 years that is exactly the pace of the 80-year shift before, so the order was done with no effort; 1.5 asks about 20% more */ORDER_PEOPLE:0.5, ORDER_RW_MIN:{metal:100,fuel:50,parts:30},   // v5.44 (Nikita 19.11, p.8): a pile of a resource as a reward — what a hauler of the yards' generation costs in it, but not less than this; v5.37 (p.13): an order of the shift is done in this many years; a delivery asks this much over what came the shift before; people as a reward — this share of the next ring's survey party
  /* v5.10 (design/ARK.md 2g, Nikita 10.11): the ark is a hive of waking capsules, bought ring by ring. Ring k holds ARK_RING*k
     capsules (600, 1 200, 1 800...). v5.44 (Nikita 19.11: «5 кольцо ковчега чот гига супер мега дорого», then «Цены понизить. Потолок 50 тысяч
     любого ресурса, считай», «Сделай прогрессию плавнее»): the price is set per RING, not per capsule — ARK_PRICE.food / .metal, ring I first;
     past the end of the table every ring costs ARK_CAP, and no ring costs more than that of any resource.
       ring   food: was → now           metal: was → now          (was: the capsule ladder ARK_FOOD / ARK_METAL / ARK_STEP / *_GROW)
       I        1 800 → 1 800              600 → 600
       II       5 200 → 5 200            2 000 → 2 000
       III     11 800 → 11 800           6 400 → 6 000
       IV      29 200 → 22 000          22 000 → 13 000
       V       93 000 → 34 000          85 000 → 24 000
       VI     351 600 → 43 000         410 000 → 36 000
       VII  1 542 600 → 48 000       2 370 600 → 45 000
       VIII+  x3.8-5.4 → 50 000       x4.8-7.4 → 50 000   (the growth ring on ring: food x2.9 2.3 1.9 1.55 1.26 1.12 1.04, metal x3.3 3.0 2.2 1.85 1.5 1.25 1.11)
     The levels I-IV, their prices (ARK_LEVELS, ARK_FOOD_X, ARK_PARTS_X), the wake shares (ARK_WAKE, ARK_LVL_WAKE) and the 3-2-1 convoy (ARK_CONVOY)
     are gone.
     Everyone on Earth boards; woken = capsules x the share of the fleet standing in the convoy; the rest sleep on.
     ARK_HOLD — what of Earth's stock rides along, by rings held: the old level caps for rings 1-4, every further ring adds the
     last step (Claude — awaiting review). ARK_CELLS — the cells of the convoy ring on the screen. */
  ARK_RING:600, ARK_CAP:50000,
  /* v5.45 step 1 (Nikita 20.11: «ресурсов слишком много, тратить не на что»): charting a ring and launching a drive generation cost real stock now.
     SURVEY_PRICE — food / metal / fuel of charting the ring AFTER the n-th (n = SECTORS.length, 1..6 → rings II..VII), by table like ARK_PRICE;
     parts and people stay on the old formulas. DRIVE_PRICE — metal and fuel Earth pays when the programme of generation II..VII starts (by driveLvl 0..5),
     on top of the parts. Past the table's end the last entry stands (surveyCost / drivePrice are safe past RING_LAST). */
  SURVEY_PRICE:{food:[900,1400,2100,5200,9000,15000], metal:[300,410,580,5200,9000,15000], fuel:[350,520,760,1700,2900,4300]},
  DRIVE_PRICE:{metal:[300,500,800,2200,3800,6000], fuel:[150,300,500,1300,2300,3900]},
  ARK_PRICE:{food:[1800,5200,11800,22000,34000,43000,48000], metal:[600,2000,6000,13000,24000,36000,45000]},
  ARK_HOLD:[
    {metal:2000,  parts:2000,  food:6000, fuel:6000},
    {metal:6000, parts:4800, food:12000, fuel:14000},
    {metal:12000, parts:10000, food:24000, fuel:24000},
    {metal:24000, parts:20000, food:36000, fuel:40000}],
  FOUNDRY_PRICE:[8000,20000,45000],   // v5.48: metal, paid once per level (Earth foundry)
  FOUNDRY_OUT:8,                      // parts a year per level
  FOUNDRY_METAL:3,                    // metal burned per part
  FOUNDRY_KEEP:2000,                  // the foundry never takes Earth's metal below this
  ARK_CELLS:36,
  HACK_TOP:6,          // the hack (web/hack.js): the serpent's level is the generation it opens, 1…HACK_TOP (Nikita, 04.11)
  PROD:0.105,
  PROD_RING:1.5,         // v5.45 step 2: a non-works world's output grows this much more per ring on top of its richness (prodOf) — the far rings must pay for the dearer charting
  REFINE:0.075,        // parts per pop per rich per day on a works world
  REFINE_COST:1.2,     // metal burned per part
  REFINE_METAL:1.0,    // metal burned per part
  REFINE_FOOD:0.4,     // rations burned per part
  FARM_RATE:0.55,      // rations come easily; they should not flood Earth
  POP_BASE:35, POP_HAB:70,   // a world's carrying capacity
  EXPORT_AT:55,        // (unused; kept so old saves parse)
  EARTH_KEEP:25,       // hands Earth will never ship out
  UPKEEP:0,        // metal every colony burns per pop per day just to function
  STARVED_OUT:0.60,    // output multiplier when a colony has no metal on site
  STARVED_GRACE:15,    // days a colony coasts on scrap before output drops
  WORKS_LOCAL:0.006,   // token local scrap only; a factory lives on what you haul in
  EAT:0.025,           // notional ration size, used for display only
  GROW:0.0055,         // pop growth per day when calm
  STORE_CAP:400,
  FUEL_PER_DIST:0.135, // charged on every departure (a long line drinks fuel)
  FOUND_FUEL:10,       // v5.32 (Nikita 16.11, «Да, ставим»): a departure with settlers costs this many times the fuel (by distance: a world of ring 1 costs 39-60, of ring 2 100-110; was 4-6 and 10-11 against a gift of 249-368). FUEL_PER_DIST itself is not touched: x2 on every run is on the edge, x3 breaks the game (design/PLAYTEST-v529-nikita.md)
  MIN_FOUND:10,
  RESERVE_BASE:2100, RESERVE_GROW:1.85,   // a seam in sector n holds BASE * GROW^n * richness; v5.45 step 2: 2.15 -> 1.85 beside PROD_RING 1.5, so a seam lasts ~170-300 years in rings I-III and ~300-1100 further out (it was 400 to 30 000)
  SURVEY_REACH:3,      // reach needed per sector already open before the next can be charted
  RARE_CHANCE:0.6, RARE_FOLK:0.6, RARE_CORE:0.25,   // v5.35 (p.17): a ring holds a second rare find with this chance; survivors — this share of the next ring's survey party; an engine core — this share of the next drive mark's work
  GIFT_SHARE:0.8,      // v5.27 (Nikita 13.11: «Да, 80%»): a world settled for the first time gives Earth this share of what charting the NEXT ring costs, in parts and in fuel (giftFor)
  GIFT_FUEL_RINGS:2,   // ...fuel only from the worlds of the first rings (I–II): further out Earth's stock outgrows it, parts stay short the whole run (bots 13.11, design/START.md)
  MILE_RING:1,         // v5.47 (Nikita 30.11: «i wanna receive anything when i reach new ring, new engine gen and etc… there are duty without sweet thing», «resources and next gen ship»; later «reward … must be big like a sum what you paid for or more»): a ring charted gives Earth back this share of the survey's metal and fuel (not the food, not the people) — mileGift
  MILE_GEN:1,          // v5.47 (Nikita 30.11): a drive mark gives back this share of the programme's launch price (metal and fuel)
  START_HULLS:1,       // v5.50 (Nikita 14.12: «i can spent all ships for first world and cant settle new world… if we give player opportunity - lets do this steady and slow. If player has a lot he cant use them properly at his first steps»): one hull at the start; the second comes with the first food home (hull2Gift)
  MILE_GEN_HULLS:2,    // v5.47 (Nikita 30.11): ...and this many free haulers of the new generation, with crews, idle at Earth (was 1 until the «big like a sum» word)
  DEAD_DAYS:260,       // days of famine before the home world is finished
  DRIVE_STEP:1.55,     // each drive mark cuts crossing times again
  /* v4.2 (Nikita's run 820909096: "13k for a freighter is unreachable"): metal cost used to grow x3.2 a
     generation against x2.4 hold, so every new generation was a worse hull per metal and he bought
     couriers for 2800 years. Metal now grows with the hold; the gate on late generations is parts,
     which sat at 12k unused in that run. Bots: pro 38.4 -> 46.9, invariant holds. Claude — awaiting review.
     v4.46 (Nikita, 03.11): the hold grows ×1.5 and metal with it (hold per metal stays flat); parts keep ×3.4 — the late sink. */
  GEN_CAP:2.0, GEN_SPEED:1.12, GEN_COST:1.5, GEN_FUEL:2.2, GEN_PARTS:3.4,   // hull generation scaling
  SCRAP_METAL:0.5, SCRAP_PARTS:0.35,   // what the breakers pay
  GEN_OVERLAP:1,       // a generation stays buildable this many generations after the next one lands
  /* range now lives in CLASS_RANGE above: sector limit = class base + generation */
  DRIVE_WORK:110, DRIVE_WORK_GROW:2.4,    // parts-worth of work per mark, and how fast that grows
  DRIVE_REACH:4, DRIVE_REACH_GROW:4,      // reach needed for mark 1, and per mark after
  DRIVE_POP:25,        // an industrial world needs this much labour to host the programme
  DISMISS_YEARS:150,   // v3.8.1: how long a dismissed warning stays quiet
  /* v4.20 (Nikita, 06.10, F-21 'Pulse of the empire'): the middle of the game gets crises. Earth announces that for PULSE_LEN
     years it will burn PULSE_MULT times its usual of one resource, PULSE_WARN years ahead. Food and metal are the burns Earth
     already has; fuel and parts get a drain of the same size (half / a quarter of the metal burn). An unpaid drain kills hands. */
  DIR_FIRST:600, DIR_GAP_MIN:200, DIR_GAP_MAX:300, DIR_MAX:2, EV_WARN:20, CRISIS_WARN:30, CRISIS_LEN:40, FOLD_SPEED:2, DRAG_SPEED:0.6,
  PULSE_MULT:2, PULSE_SHARE:0.6,
  /* nodes-1.02 (Nikita 05.11, F-55: «Вероятно умнее будет требовать два ресурса на обмен. Но в любой комбинации»): Earth's exchange
     replaces the workshop. The player picks what to get (metal, rations, fuel, parts) and pays with TWO other resources, half the
     price's worth in each. A unit is worth EX_V<RES> metal (metal / rations / fuel / parts ≈ 1 / 0.8 / 1.2 / 4 — the inverse of what the
     bots' Earth takes in a year, 8 seeds to year 3000: 19.5 / 24.5 / 16 / 5); the price is EX_K times the worth (Claude, awaits Nikita) */
  EX_K:3, EX_VMETAL:1, EX_VFOOD:0.8, EX_VFUEL:1.2, EX_VPARTS:4,
  EARTH_METAL_KEEP:25, // v3.8.1: years of Earth's own burn a works line may not take away
  /* v4.0 — two dates (Nikita, 23.09: "why not just leave at once?" — the technology is not there).
     The ark sails only on a drive of generation ARK_DRIVE_MIN or better, and never on the drive you
     already had when the date came: the spectra and the ark drive are one discovery. The header
     carries two years — the Night, and when that drive is ready at the pace the works are keeping.
     v5.10: the drive is only the condition of sailing — a generation past the needed one gives the ark nothing, only
     hulls (Nikita, 10.11). Score = the ones who wake. */
  ARK_DRIVE_MIN:3,              // driveLvl 3 = the Generation IV drive in the UI
  PARTS_EMA:40,                 // years the works-output pace is averaged over for the forecast
  /* v4.2 — mutiny (Nikita, 24.09: "хочу, чтобы суда бунтовали и валили на Землю вопреки приказам").
     A crew can count. When the years left to the Night are fewer than (MUTINY_MIN + temper) round
     trips of its line, the crew refuses the next run and brings the hull home; temper is 0..MUTINY_SPREAD
     from the hull's seed, so two captains on the same line break at different years. A mutinied hull
     docks at Earth, its crew stands on the pier (it boards if there is a berth), and it takes no more
     orders. Only the breakers will have it. Far lines break first. Claude — awaiting review. */
  MUTINY_MIN:1.0, MUTINY_SPREAD:0.5,   // v5.32 (Nikita 16.11: «мне кажется дырой за 400 лет до ночи начинают бунтовать экипажи»): 1-1.5 round trips, was 1.5-3 (MIN 1.5, SPREAD 1.5)
  LIFT_WARN:80,        // v4.33 (Nikita, 13.10): years before a world's last lift that the desk starts saying so
  /* v5.49 (Nikita, 10-14.12: «i think could be good if line carry 100% of mining player could get something. Its like your effectivity is high. Motivation for player» ·
     «could running on the line faster?» · 14.12: «both, faster ships and plus parts on factories»): the FULL LINE. A world whose line carried everything it gave (a works: was
     fed in full at the base rate) for FULL_YEARS years running (c.fullY) gets, until the first year it is not full:
     B (every world) its hulls fly FULL_SPEED times faster and each line departure burns that much less fuel (so the yearly bill does not rise);
     A (works only) the parts output is x(1+FULL_PARTS), the metal and rations per part unchanged. Settler, search and evacuation flights are not touched. */
  FULL_YEARS:10, FULL_SPEED:1.15, FULL_PARTS:0.15,
  MUTINY_WARN:100,     // v4.27 (Nikita, 07.10: 'за 100 лет до начала бунтов сказать игроку, что дата идёт и суда начнут саботировать'): years before the first refusal the desk is told
  /* v4.4 — extraction kits (Nikita, 25.09, run 381774366: a mine gives 15/yr, Earth burns 20/yr, the ark
     wants 15.7k; the hauler IV at 3318 never fills because a stockyard holds 1200; sector-5 seams last
     15,000 years). A kit is cargo: ordered at Earth, it rides out in the hold of a hull on that world's
     line, and only a hull big enough will carry it. Each tier multiplies what the world makes and what
     its stockyard holds, and burns fuel every year — no fuel on site, the machines stand. */
  KIT_METAL:100, KIT_PARTS:90, KIT_GROW:2.0,   // tier k+1 costs BASE × GROW^k; the kit weighs metal+parts. v4.5: parts, not metal — 20k parts sat idle while Earth had 7 metal
  KIT_MAX:4,
  KIT_OUT:1.6,          // output per tier
  KIT_FUEL:2.2,         // fuel a tier burns per year
  KIT_GRACE:15,         // years the machines run on the dregs before they stop
  KIT_GATE_DRIVE:2,     // the engineering programme opens with the Generation III yards (drive mark 2)
  FEED_BUFFER:1.5,      // v4.4: a line brings what the far end burns until the next hull, times this
  FEED_FUEL_FLOOR:200,  // Earth keeps this much fuel back from the machines
  /* v4.7 (Nikita, 26.09: 'людей в лейте слишком много' — 1,800 idle at the pier, 3,500 left behind). Two sinks:
     Earth empties (hands per year decay with age), and the crossings kill (a share of every crew is lost per
     round trip and the hull re-crews from the pier before it sails again — no hands, no departure). */
  HANDS_HALF:10000,     // hands per year = EARTH_PEOPLE / (1 + year/HANDS_HALF). v4.8: 4000 → 10000 — the decay was biting by 1500, not in the late game
  CREW_LOSS:0.015,      // share of the crew lost per round trip; v5.36 (p.29, «да»): 0.03 → 0.015 — his run lost 1 186 to wear by the year 3000
  CREW_MIN:0.5,         // a hull sails short-handed down to this share of a full crew
  FOUND_KEEP:10,        // v4.7: a founding party leaves this many hands at home on top of EARTH_KEEP — they crew the hulls. v4.8: 25 → 10
  /* v4.10 (Nikita, 27.09: 'люди — переменная сама по себе'): births follow the larder — 0.5× on an empty one,
     1.5× with FED_YEARS of rations in store. Colonies do not breed (rule); hazard takes a share every year and
     the line brings replacements. */
  FED_MIN:0.5, FED_MAX:1.5, FED_YEARS:80,
  COLONY_LOSS:0.006,    // share of a colony lost per year per unit of hazard (haz 0.15 → 0.09%/yr; 0.02 starved the bots of settlers)
  FOOD_HORIZON:400,     // v4.28 (F-11, Nikita 08.10): the larder forecast warns when Earth's rations run out within this many years (a far farm — survey, landing, line — is ~300; events eat ~100 of the lead)
  FOOD_HORIZON_SPAN:1200, // ...and looks this far ahead before the Night is dated (after it: to the Night)
  FOOD_PAUSE_FROM:600,    // the journal pause waits for the first farm lines to settle; before that the advisor alone carries it (bots: 7/8 false early calls at ~200-290)
  FOOD_WARN_YEARS:60    // v4.10: rations below this many years with no farm on a line → the yellow block
};

function planet(id){for(var i=0;i<PLANETS.length;i++)if(PLANETS[i].id===id)return PLANETS[i];return null}

/* how many people a world can hold, and how many it wants before it digs at full rate */
function popCap(p){ return Math.round(K.POP_BASE+K.POP_HAB*p.hab) }
function popWant(p){ return popCap(p) }
/* ---------- v4.4: extraction kits ---------- */
function kitTier(c){ return (c&&c.tier)||0 }
function kitLive(c){ return kitTier(c)>0 && !(c.fuelOut>=K.KIT_GRACE) }          // machines standing = no multiplier
function rateMult(c){ return kitLive(c)? Math.pow(K.KIT_OUT,kitTier(c)) : 1 }
/* v4.5 (Nikita, 26.09: 'не хочу, чтобы ресурсы сгорали'): a world's stockyard has no ceiling. What the
   line does not carry waits; the pace of the world is its tier, not its yard. */
function storeCap(c){ return Infinity }
function kitBurn(c){ return K.KIT_FUEL*kitTier(c) }
/* v5.23 (Nikita 13.11: «топливо сделать полностью абстрактным»): fuel is hauled to Earth only and burnt from her stock wherever it is
   needed — a hull's departure (sail) and, from this version, the machines. No fuel rides in a hold or lies on a world. The machines
   take only what stands above this floor, as the lines that used to carry it did: the fleet flies first. Short for KIT_GRACE years —
   they stand, world by world */
function kitFloor(G){ return Math.max(K.FEED_FUEL_FLOOR,(G.fuelRate||0)*K.EARTH_METAL_KEEP) }
/* v4.31 (Nikita, 13.10, F-37): what the next kit does to this world in numbers — output a year now and with it, fuel a year more */
function kitGain(G,pid){ var c=G.colonies[pid], p=planet(pid); if(!c||!p) return null;
  var base=(p.kind==='works' ? c.pop*p.rich*K.REFINE : (G.reserves[pid]>0 ? c.pop*p.rich*prodOf(p) : 0));
  var tq=tremorMult(G,p.sec);   // v5.42 (the reviewer)
  return {now:base*rateMult(c)*tq, with:base*Math.pow(K.KIT_OUT,kitTier(c)+1)*tq, fuel:K.KIT_FUEL, res:p.kind==='works'?'parts':p.dep} }
function kitCost(c){ var t=kitTier(c)+1, m=Math.round(K.KIT_METAL*Math.pow(K.KIT_GROW,t-1)), p=Math.round(K.KIT_PARTS*Math.pow(K.KIT_GROW,t-1));
  return {tier:t, metal:m, parts:p, w:m+p} }
function kitOpen(G){ return (G.driveLvl||0)>=K.KIT_GATE_DRIVE }
/* v5.34 (Nikita's run 16.11, p.9: «когда эвакуирешь планету, то upgrade package тоже с собой забирали в ресурсах. Половину от того что
   вложено было»): what the installed packages of this world cost, tier by tier — and what comes back when it is lifted: half of that,
   and half of the hub if it is one (the same share a hub pulled down gives, HUB_REFUND) */
function kitPaid(c){ var m=0, p=0, t; for(t=1;t<=kitTier(c);t++){ m+=Math.round(K.KIT_METAL*Math.pow(K.KIT_GROW,t-1)); p+=Math.round(K.KIT_PARTS*Math.pow(K.KIT_GROW,t-1)) } return {metal:m,parts:p} }
function liftBack(G,pid){ var c=G.colonies[pid]; if(!c) return null;
  var k=kitPaid(c), o={metal:Math.floor(k.metal*K.KIT_BACK), parts:Math.floor(k.parts*K.KIT_BACK)}, h=c.hub?hubRefund(G,pid):null;
  if(h){ o.metal+=h.metal; o.parts+=h.parts }
  return o }
/* the biggest hold on this world's line; 0 if nothing runs there */
function lineHold(G,pid){ var best=0; for(var i=0;i<G.ships.length;i++){ var s=G.ships[i]; if(s.mode==='dead'||s.mode==='missing') continue;
  if(s.from===pid&&s.to) best=Math.max(best,s.cap) } return best }
function canKit(G,pid){
  var c=G.colonies[pid]; if(!c) return 'nocolony';
  if(!kitOpen(G)) return 'kitgate';
  if(kitIdle(G,pid)) return 'kitDry';
  if(kitTier(c)>=K.KIT_MAX) return 'tiermax';
  if(c.kit||c.kitShip) return 'kitpending';
  var k=kitCost(c);
  if(G.earth.metal<k.metal) return 'metal';
  if(G.earth.parts<k.parts) return 'parts';
  return 'ok';
}
function orderKit(G,pid){
  var r=canKit(G,pid); if(r!=='ok') return r;
  var c=G.colonies[pid], k=kitCost(c);
  G.earth.metal-=k.metal; G.earth.parts-=k.parts; G.ledger.metalYards+=k.metal; openPaid(G,{metal:k.metal,parts:k.parts}); fl(G,'metal.kit',-k.metal); fl(G,'parts.kit',-k.parts);
  c.kit={tier:k.tier,metal:k.metal,parts:k.parts,w:k.w,day:G.day};
  log(G,'kit_ordered',{p:pid,t:k.tier,w:k.w});
  return 'ok';
}
/* what a world burns per year that Earth has to send it: works eat metal and rations (v5.23: the machines' fuel is not sent — see kitFloor) */
function feedRates(G,node){
  var c=G.colonies[node], p=planet(node), r={}; if(!c||!p) return r;
  if(p.kind==='works'){ var want=c.pop*p.rich*K.REFINE*rateMult(c)*tremorMult(G,p.sec); r.metal=want*K.REFINE_METAL; r.food=want*K.REFINE_FOOD }   // v5.42 (the reviewer): a shaking works wants half
  return r;
}
/* Earth's own output rides on the people left at home — but only so far.
   Past about 170 hands the extra mouths cost more than the extra work,
   which is the pressure that keeps the player settling worlds forever. */
function fedMult(G){ var nd=G.need||earthNeed(G); var yrs=G.earth.food/Math.max(0.1,nd.food||1); return Math.max(K.FED_MIN,Math.min(K.FED_MAX,K.FED_MIN+yrs/K.FED_YEARS)) }   // v4.10: a fed Earth raises more
function handsRate(G){ return K.EARTH_PEOPLE/(1+G.day/K.HANDS_HALF)*fedMult(G) }   // v4.7: Earth empties
function earthOutput(G){
  var h=Math.max(0,G.earth.people-K.EARTH_CREW);
  return 1 + K.OUT_MAX*(1-Math.exp(-h/K.OUT_K));
}
/* hands currently riding hulls rather than working at home */
function crewOut(G){ var n=0; for(var i=0;i<G.ships.length;i++){ var s=G.ships[i]; if(s.mode!=='dead') n+=(s.crew||0) } return n }
/* v3.9.1 (log 519788167: 1562 hands sat on hulls idle at Earth and were counted as left behind): a crew
   whose hull is docked at Earth is standing on the pier. Only hulls away from Earth keep their crews out. */
function crewAway(G){ var n=0; for(var i=0;i<G.ships.length;i++){ var s=G.ships[i]; if(s.mode==='dead') continue; if(s.mode==='idle'&&s.at==='earth') continue; n+=(s.crew||0) } return n }
function crewDocked(G){ return crewOut(G)-crewAway(G) }
/* G.earth.people is the pool of hands Earth can still put on a ship, not the
   billions living there — so it must NOT drive Earth's appetite, or feeding the
   home world well makes it hungrier and every good run eats itself.
   Appetite rises with the calendar alone, faster than linear, so a chart that
   stops growing eventually starves however rich it got. */
function earthNeed(G){
  var d=G.day;
  var age=1 + d/K.APPETITE + (d/K.DECAY_KNEE)*(d/K.DECAY_KNEE);
  /* v4.23 (Nikita, 07.10): metal is the working currency — its burn grows with the calendar only, not squared (food keeps the squared knee).
     v4.34 (Nikita, 15.10, option B): and only from the day metal is open — the age counts from that day, so the burn starts small */
  return { food:K.EARTH_EAT*age, metal:isOpen(G,'metal')?K.EARTH_BURN*burnAge(G,'metal'):0 };
}
/* v4.34 (Nikita, 15.10: 'игрок должен всё получать постепенно', option B): a resource is open from the day the player first meets it —
   a price paid in it, a load of it taken from or brought to Earth. Earth's own burn of it and a crisis on it start that day.
   Rations are open from the start. The tutorial will open a resource when it first shows a price (it calls openRes too). */
function openRes(G,res){ if(!G.opened) G.opened={food:0,metal:0,fuel:0,parts:0}; if(G.opened[res]===undefined) G.opened[res]=G.day }   // no G.opened = a save from before v4.34: everything was open from day 0
function isOpen(G,res){ return res==='food'||!G.opened||G.opened[res]!==undefined }   // a save from before v4.34 has every resource open
function burnAge(G,res){ return 1+Math.max(0,G.day-((G.opened&&G.opened[res])||0))/K.APPETITE }
function openPaid(G,c){ for(var r in c){ if(r!=='people'&&r!=='food'&&(c[r]||0)>0) openRes(G,r) } }
/* v4.20: what Earth takes a year while a crisis runs — at least the doubled burn, and PULSE_SHARE of what the empire
   has been bringing home of that resource, so the crisis grows with the empire (a fixed number is nothing to a big one) */
function pulseDrain(G,res){
  var nd=earthNeed(G), base= res==='food'?nd.food : res==='metal'?nd.metal : K.EARTH_BURN*burnAge(G,res)*(res==='fuel'?0.5:0.25);   // v4.34: fuel and parts age from their own opening
  return Math.max(base*(K.PULSE_MULT-1), K.PULSE_SHARE*((G.inRate&&G.inRate[res])||0));
}
/* v4.21 (Nikita, 06.10, F-21): the director. Events come in three families, each told before it happens:
     fold  (good)  space in a lobe folds — hulls fly FOLD_SPEED times faster there
     drag  (bad)   space in a lobe thickens — hulls fly DRAG_SPEED times as fast
     storm (bad)   space weather in a lobe — nothing can land there, hulls hold in orbit and the stockyards fill
     crisis (bad)  Earth: a breakdown or lost stores — it burns more of one resource (pulseDrain)
   The chance is random, but leans on how rich the player is: many worlds -> more bad, few -> more good; the good pays more than the bad costs. */
function lobeCount(G,lobe){ var n=0; for(var k in G.colonies){ var p=planet(k); if(p&&lobeOf(p.ang)===lobe) n++ } return n }
function lobeEvents(G,lobe){ var out=[]; var E=(G.dir&&G.dir.ev)||[]; for(var i=0;i<E.length;i++) if(E[i].lobe===lobe) out.push(E[i]); return out }
function activeCrisis(G){ var E=(G.dir&&G.dir.ev)||[]; for(var i=0;i<E.length;i++) if((E[i].type==='crisis'||E[i].type==='spoil')&&E[i].state==='active') return E[i]; return null }
/* v5.49 the full line: what the interface reads. on — the streak has reached FULL_YEARS; years — the streak; speed / parts — the multipliers applied now (parts is 1 for a world that is not a works) */
function fullOn(c){ return !!c&&(c.fullY||0)>=K.FULL_YEARS }
function fullCount(G,on,works){ var st=G.stats; st.fcy=(st.fcy||0)+1; if(on) st.fcyOn=(st.fcyOn||0)+1; if(works){ st.fwy=(st.fwy||0)+1; if(on) st.fwyOn=(st.fwyOn||0)+1 } }   // counters for the designer only: colony-years, and those with the bonus on
function lineFull(G,pid){ var c=G.colonies[pid], p=planet(pid), on=fullOn(c);
  return {on:on, years:c?(c.fullY||0):0, need:K.FULL_YEARS, speed:on?K.FULL_SPEED:1, parts:(on&&p&&p.kind==='works')?1+K.FULL_PARTS:1} }
/* the factor a hull flies and burns by on a full line: only a hull working her line (no settler / search / evacuation job) */
function lineBoost(G,s){ if(s.job||!s.from||!s.to) return 1; var pid=s.from==='earth'?s.to:s.from; return fullOn(G.colonies[pid])?K.FULL_SPEED:1 }
/* how fast a hull moves right now: set by the lobe of the world at the other end of its trip */
function shipSpeed(G,s){
  var node=s.dest==='earth'?s.origin:s.dest; if(!node||node==='earth') return 1;
  var p=planet(node); if(!p) return 1;
  var E=lobeEvents(G,lobeOf(p.ang)), f=1;
  for(var i=0;i<E.length;i++){ if(E[i].state!=='active') continue; if(E[i].type==='fold') f*=K.FOLD_SPEED; else if(E[i].type==='drag') f*=K.DRAG_SPEED }
  return f;
}
function stormAt(G,node){
  if(!node||node==='earth') return false; var p=planet(node); if(!p) return false;
  var E=lobeEvents(G,lobeOf(p.ang)); for(var i=0;i<E.length;i++) if(E[i].type==='storm'&&E[i].state==='active') return true;
  return false;
}
function directorStep(G){
  var D=G.dir; if(!D) D=G.dir={next:K.DIR_FIRST,ev:[],n:0,seq:1};
  var R=G.rnd, i, e;
  for(i=D.ev.length-1;i>=0;i--){ e=D.ev[i];
    if(e.state==='warn'&&G.day>=e.start){ e.state='active'; log(G,e.type+'_start',{lobe:e.lobe,dep:e.res,n:e.end-G.day,id:e.id}) }
    else if(e.state==='active'&&G.day>=e.end){ log(G,e.type+'_end',{lobe:e.lobe,dep:e.res,id:e.id}); D.ev.splice(i,1); D.n++; if(e.type==='crisis'||e.type==='spoil') G.pulseShort=false }
  }
  if(G.day<D.next||D.ev.length>=K.DIR_MAX) return;
  if(G.night&&nightLeft(G)<K.NIGHT_NEAR+K.CRISIS_LEN+K.CRISIS_WARN) return;
  var live=reach(G), w=Math.min(1,live/10), badP=0.35+0.3*w;
  var bad=R()<badP && !G.hungry;                            // no new misfortune while Earth is already starving
  var free=[], k, l;
  for(l=0;l<LOBES;l++) if(!lobeEvents(G,l).length) free.push(l);
  var withCol=free.filter(function(x){return lobeCount(G,x)>0});
  var ev=null, id=D.seq++;
  if(!bad){
    var pool=withCol.length?withCol:[];                       // a fold over empty space helps nobody
    if(pool.length){ var lg=pool[Math.floor(R()*pool.length)]; ev={type:'fold',lobe:lg,warn:K.EV_WARN,len:60+Math.floor(R()*61)} }
  } else {
    var kinds=['crisis'];
    if(withCol.length){ kinds.push('drag'); kinds.push('storm') }
    var kd=kinds[Math.floor(R()*kinds.length)];
    if(kd==='crisis'){
      var opts=['food'];
      if(isOpen(G,'metal')) opts.push('metal');   // v4.34: no crisis on a resource the player has not met
      if(isOpen(G,'fuel')&&Object.keys(G.colonies).some(function(k2){ return planet(k2).kind==='well'&&G.reserves[k2]>0 })) opts.push('fuel');
      if(isOpen(G,'parts')&&(G.partsRate||0)>0.05) opts.push('parts');
      var rs=opts[Math.floor(R()*opts.length)];
      ev={type:rs==='food'?'spoil':'crisis',res:rs,warn:K.CRISIS_WARN,len:K.CRISIS_LEN};   // food: lost stores; the rest: broken infrastructure
    } else {
      // punish where the player is rich: the lobe with the most worlds, ties by chance
      var best=-1, cand=[]; withCol.forEach(function(x){ var c=lobeCount(G,x); if(c>best){best=c;cand=[x]} else if(c===best) cand.push(x) });
      ev={type:kd,lobe:cand[Math.floor(R()*cand.length)],warn:K.EV_WARN,len:kd==='storm'?30+Math.floor(R()*31):60+Math.floor(R()*61)};
    }
  }
  if(!ev){ D.next=G.day+40; return }                         // nothing fit; look again soon
  ev.id=id; ev.state='warn'; ev.start=G.day+ev.warn; ev.end=ev.start+ev.len;
  D.ev.push(ev);
  log(G,ev.type+'_warn',{lobe:ev.lobe,dep:ev.res,y:ev.start,n:ev.len,l:ev.warn,id:id});
  D.next=G.day+K.DIR_GAP_MIN+Math.floor(R()*(K.DIR_GAP_MAX-K.DIR_GAP_MIN+1));
}
/* crossings and signal lag both shrink with every drive mark earned */
function driveSpeed(G){ return 1+ (G.driveLvl||0)*(K.DRIVE_STEP-1) }
function driveWorkFor(G){ return Math.round(K.DRIVE_WORK*Math.pow(K.DRIVE_WORK_GROW,G.driveLvl||0)) }
function driveReachFor(G){ return K.DRIVE_REACH+K.DRIVE_REACH_GROW*(G.driveLvl||0) }
/* v5.34 (Nikita's run 16.11, p.12: «программа двигателя должна иди в ровень с кольцами… Чтобы игрок случайно не слил все детали в неё
   и не сидел с носом, когда лететь некуда»; on the answer «предупреждение, а не запрет» — «Пойдет»): the next mark runs ahead of the
   chart when its number is above the rings charted less two (ring III — mark I, ring VIII — mark VI: what the bots of v5.33 hold at
   their peak). Not the marks the packages open with (KIT_GATE_DRIVE) nor those the ark wants (arkMark). 0 — not ahead; else the ring
   (counted from 1) to chart first.
   v5.47 (Nikita 30.11: «also i want hold button for next gen and also next gen must with next ring like in one step. I dont wanna allow
   to go farther then you could do because i could just click a lot and open new gen, but you dont have enough resources for next gen
   ships»): no longer a warning — startDrive refuses ('driveahead') while this is not 0. Same threshold, same two exceptions.
   v5.47, Claude's decision 30.11, awaiting Nikita's word: the ring asked for is never past RING_LAST — with the old threshold the top
   mark asked for a ring that cannot be charted; now it needs the last ring charted and nothing more */
function driveAhead(G){ var nx=(G.driveLvl||0)+1, ring=Math.min(nx+2,K.RING_LAST);
  if(nx<=K.KIT_GATE_DRIVE||nx<=(G.arkMark||0)||SECTORS.length>=ring) return 0;
  return ring }

function newGame(seed){
  seed = seed||((Math.random()*1e9)|0);
  var G={
    seed:seed, rnd:mulberry32(seed), day:0, over:null,
    earth:{metal:430, food:230, fuel:240, parts:0, people:128, lost:0, lostCrew:0,
           pMetal:K.EARTH_METAL, pFood:K.EARTH_FOOD, pFuel:K.EARTH_FUEL},
    colonies:{}, ships:[], orders:{offer:[],on:null}, log:[], nextShip:1, nextMissing:1, opened:{food:0},   // v4.34: the day each resource was first met (openRes)
    driveLvl:0, gen:0, drive:null, driveWork:0, sectors:0, dismissed:{}, actions:[], ghost:{}, settled:{},
    night:null, nightSeen:false, ark:{rings:0,woke:0}, souls:0, arkMark:null, partsRate:0, boarded:0, grounded:false,
    pauseNow:false, ledger:{metalOut:0,metalYards:0,metalIn:0,metalSurvey:0}, reserves:{}, delivered:{metal:0,food:0,fuel:0,parts:0,people:0},
    stats:{founded:0,lost:0,recovered:0,peak:0,mutinies:0}
  };
  SECTORS.length=0; PLANETS.length=0; HULLS.length=0; ensureGen(0);
  openSector(G); openSector(G);              // two sectors to start; the rest are surveyed
  G.earth.people-=HULLS[0].crew*K.START_HULLS;   // the hull you start with is already manned: her crew is taken from Earth's people
  for(var i=0;i<K.START_HULLS;i++) startHull(G);
  G.hull2Given=false;                          // v5.50: false = the gift hull is still to come; undefined (an old save) = nobody gets a surprise hull
  return G;
}
function startHull(G){ var s={id:G.nextShip++,hull:0,cap:HULLS[0].cap,crew:HULLS[0].crew,mode:'idle',t:0,at:'earth',
    target:null,route:null,auto:true, cargo:{metal:0,food:0,fuel:0,parts:0,people:0},out:{metal:0,food:0,parts:0,people:0}, take:{metal:0,food:0,fuel:0,parts:0},missDays:0,bearing:null,job:null};
  G.ships.push(s); return s }
/* v5.50 (Nikita 14.12, 17.12): the second hull. The first food delivered to Earth from a colony brings one more hull of the starting class to the pier,
   free, once per game. Its crew is taken from Earth's people exactly as the start hull's is (so the pier is manned and Earth pays in people, not the gift). */
function hull2Gift(G){ if(G.hull2Given!==false||!(G.delivered.food>0)) return null;
  G.hull2Given=true; G.earth.people-=HULLS[0].crew; fl(G,'people.crew',-HULLS[0].crew); var s=startHull(G); log(G,'hull_gift'); return s }

/* reach = live settlements. The relay used to add +2; it is gone (Nikita, 23.09: orders no longer carry anything, so halving lag bought nothing). */
function reach(G){var r=0;for(var k in G.colonies){r+=1}return r}
/* v4.15 (Nikita, 04.10): the gates on PROGRESS — charting a sector, each drive mark — count worlds EVER settled, not worlds held.
   reach() only falls (seams run dry, the colony is evacuated, a ghost cannot be resettled), so a gate on it closes for good:
   in the v4.14 log (seed 966268745) charting needed 6 live colonies, the run peaked at 6 and never stood there again.
   Hull classes keep reach(). A set, not stats.founded: that counts every founding, so a resettled world would count twice. */
/* v5.27 (Nikita 13.11: «как минимум тупо за открытие планеты надо давать немного ресурсов. Тех же деталей или топлива, которых мало»;
   «плюшки надо давать всегда… она должна расти согласно прогрессу игрока»; size — «Да, 80%»; design/START.md, «Плюшки»): what a world gives
   Earth the first time it is settled — GIFT_SHARE of the price of charting the next ring out (surveyCost), so the gift grows with the ring
   as the way further does. Parts from any ring, fuel from the first GIFT_FUEL_RINGS only. Never a resource the player has not met
   (isOpen), and the gift opens none. v5.29: `dock` — see dockWorld. null — nothing to give: the world was settled before (G.settled), is lived on, was abandoned, or
   nothing it would give is open yet. One function for the rule (step) and for the window and the chart, so the number shown before the
   landing is the number that lands. */
/* v5.29 (Nikita 14.11: редкие награды — «добавляем», первой док; объём — «Да, делаем»; design/START.md, «Решения Никиты 14.11»): the first
   rare gift. One world of every ring holds a dock — which one is the seed's choice (its own stream: the worlds of a ring are what they
   were). The first settlers find a hull standing in it: she goes on that world's line at once — no price, no years in the yards; the
   cheapest class that flies to that ring (classFor), of the generation the yards build. Her crew comes with her — no hands are taken
   from Earth for it (Claude — awaits Nikita). On top of the parts and the fuel, not instead of them. giftFor names it as `dock` (the
   class), so the sign on the chart, the line in the window and the hull that comes are one answer. */
function dockWorld(G,sec){ var d=G.docks||(G.docks={});
  if(d[sec]===undefined){ var ws=PLANETS.filter(function(q){ return q.sec===sec }); if(!ws.length) return null;
    d[sec]=ws[Math.floor(mulberry32((G.seed^0x0D0C0D0C)+sec*7919)()*ws.length)].id }
  return d[sec] }
function dockHull(G,pid,cls){ var hi=currentHull(G,cls), h=hi===null?null:HULLS[hi]; if(!h) return null;
  var s={id:G.nextShip++, hull:hi, cap:h.cap, gen:h.gen, crew:(h.crew||0), mode:'idle', t:0, at:'earth', dock:pid,
         target:null, route:null, auto:true, cargo:{metal:0,food:0,fuel:0,parts:0,people:0}, out:{metal:0,food:0,parts:0,people:0}, take:{metal:0,food:0,fuel:0,parts:0}, missDays:0, bearing:null, job:null};
  G.ships.push(s); G.stats.docks=(G.stats.docks||0)+1; log(G,'dock_hull',{n:s.id,p:pid,k:cls,g:h.gen});
  var r=setLine(G,s.id,pid,'earth'); if(r!=='ok'){ s.waiting=true; log(G,'awaiting',{n:s.id}) }   // as a hull out of the yards that could not sail: she waits at the pier
  return s }
/* v5.35 (Nikita's run 16.11, p.17: «Редкие плюшки надо добавлять тоже дальше»; on the answer 16.11: «Нужно что-то материальное, а не
   ресурсы. Да»): two more rare finds beside the dock. On every ring, with the chance RARE_CHANCE, one world that is not the dock holds
   one: survivors (folk) — people who join Earth on the landing, RARE_FOLK of the party charting the next ring takes; or an engine core
   (core) — RARE_CORE of the work of the next drive mark, put into the programme (kept in G.driveBank while none runs, taken at its
   start). The seed chooses, on its own stream, as for the dock (Claude — awaiting review: the chance and the shares) */
function rareWorld(G,sec){ var d=G.rares||(G.rares={});
  if(d[sec]===undefined){ var dk=dockWorld(G,sec), ws=PLANETS.filter(function(q){ return q.sec===sec&&q.id!==dk }); if(!ws.length) return null;
    var rnd=mulberry32((G.seed^0x5A3E1177)+sec*7919);
    d[sec]=rnd()<K.RARE_CHANCE?{p:ws[Math.floor(rnd()*ws.length)].id,k:rnd()<0.5?'folk':'core'}:null }
  return d[sec] }
function giftFor(G,pid){
  var p=planet(pid); if(!p||(G.settled&&G.settled[pid]!==undefined)||G.colonies[pid]||(G.ghost&&G.ghost[pid])) return null;
  var c=giftBase(p.sec+1), g={}, n=0, dk;   // v5.45: the old formula — the gift does not grow with the survey price
  if(dockWorld(G,p.sec)===pid&&(dk=classFor(p.sec,G.gen||0))){ g.dock=dk; n++ }   // v5.29: the ring's dock — the class of the hull that stands in it
  var rw=rareWorld(G,p.sec);   // v5.35: survivors or an engine core
  if(rw&&rw.p===pid){ if(rw.k==='folk'){ g.folk=Math.max(1,Math.round(K.RARE_FOLK*c.people)); n++ } else if(isOpen(G,'parts')){ g.core=Math.max(1,Math.round(K.RARE_CORE*driveWorkFor(G))); n++ } }
  if(isOpen(G,'parts')){ g.parts=Math.round(K.GIFT_SHARE*c.parts); n++ }
  if(p.sec<K.GIFT_FUEL_RINGS&&isOpen(G,'fuel')){ g.fuel=Math.round(K.GIFT_SHARE*c.fuel); n++ }
  return n?g:null }
/* v5.47 (Nikita 30.11: «i wanna receive anything when i reach new ring, new engine gen and etc. Need gifts for doing this… there are duty
   without sweet thing»; «resources and next gen ship»): the gift of a milestone — metal and fuel straight into Earth's stores. Like
   giftFor it never gives a resource the player has not met, and it opens nothing. Booked as the '.gift' article. Returns {metal, fuel} —
   what really came */
/* v5.47, later the same day (Nikita 30.11: «I want that reward for new ring and next gen must be big like a sum what you paid for or more»;
   to «the metal and fuel you paid come back, not the food» — «okay. Need to test»): the pile is no longer a hauler's price — it is the
   metal and fuel just PAID for the milestone (paid: the survey's cost, the programme's launch), times mult */
function mileDue(G,paid,mult){ var got={metal:0,fuel:0};   // what a milestone would pay for this price — reads only
  ['metal','fuel'].forEach(function(r){ if(!paid||!isOpen(G,r)) return; var n=Math.round(mult*(paid[r]||0)); if(n>0) got[r]=n });
  return got }
function mileGift(G,paid,mult){ var got=mileDue(G,paid,mult);
  ['metal','fuel'].forEach(function(r){ if(got[r]){ G.earth[r]+=got[r]; fl(G,r+'.gift',got[r]) } });
  return got }
/* the PATH screen (Nikita 30.11, «With numbers»): the gifts shown ahead of time, by the same rules that pay them. Read only.
   mileRingDue — charting when n rings are open. mileGenDue — the mark that takes the drive from level l to l+1 (a programme already
   paid gives back what it really cost, G.drivePaid, as driveMark does); its ships are K.MILE_GEN_HULLS */
function mileRingDue(G,n){ return mileDue(G,surveyCost(n),K.MILE_RING) }
function mileGenDue(G,l){ var paid=(l===(G.driveLvl||0)&&G.drivePaid)||drivePrice(G,l); return mileDue(G,paid,K.MILE_GEN) }
function settledCount(G){ var seen=G.settled||{}, n=0, k; for(k in seen) n++; for(k in G.colonies) if(!seen[k]) n++; return n }
function sectorOpen(G,s){return s<SECTORS.length}
function travelDays(G,dist,ship){
  var sp=(ship&&HULLS[ship.hull]&&HULLS[ship.hull].speed)||1;
  return Math.max(1,Math.round(dist/(sp*driveSpeed(G))));
}
function legDays(G,a,b,ship){ return travelDays(G,legDist(a,b),ship) }
function legDist(a,b){
  if(a===b) return 0;
  if(a==='earth') return planet(b).dist;
  if(b==='earth') return planet(a).dist;
  var pa=planet(a), pb=planet(b);
  var ax=Math.cos(pa.ang)*pa.dist, ay=Math.sin(pa.ang)*pa.dist;
  var bx=Math.cos(pb.ang)*pb.dist, by=Math.sin(pb.ang)*pb.dist;
  return Math.max(6, Math.round(Math.sqrt((ax-bx)*(ax-bx)+(ay-by)*(ay-by))));
}

function needsOf(G,node){
  if(node==='earth') return null;
  var p=planet(node), c=G.colonies[node], out=[];
  /* v4.4: machines run on fuel. v4.46 (Nikita, 03.11: «постоянно не хватает топлива»): the hold is filled in this order and
     fuel used to go last, so a thin line stopped the machines first. Fuel is 2–9 a year against tens of metal and food */
  if(p.kind==='works') out.push('metal','food');
  return out.length?out:null;
}
function exportsOf(G,node){
  if(node==='earth') return ['metal','food'];
  return [planet(node).dep];
}
function loadAt(G,s,node){
  s.cargo={metal:0,food:0,fuel:0,parts:0,people:0};   // v4.4: cargo.kit rides alongside
  var other = node===s.from ? s.to : s.from;
  var wants = needsOf(G,other);
  var room=s.cap;
  if(node==='earth'){
    var cc0=other!=='earth'&&G.colonies[other];
    /* v4.4: the kit rides out first, and only if the whole thing fits */
    if(cc0&&cc0.kit&&room>=cc0.kit.w){ s.cargo.kit=cc0.kit; room-=cc0.kit.w; cc0.kitShip=s.id; cc0.kit=null; log(G,'kit_loaded',{p:other,n:s.id,t:s.cargo.kit.tier}) }
    if(wants&&cc0){
      /* v4.4 (Nikita, run 381774366: works stockyards full of metal that nobody burns): the hold carries what
         the far end will burn until the next hull calls, times FEED_BUFFER, minus what is already there.
         Before this the metal share was a fixed 37.5% of the hold regardless of need (v3.9.1). */
      var rates=feedRates(G,other), nd=G.need||earthNeed(G);
      var hulls=0, rt=Math.max(1,legDays(G,other,lineTo(G,other),s)*2);
      for(var q=0;q<G.ships.length;q++){ var o=G.ships[q]; if(o.mode==='dead'||o.mode==='missing') continue; if(o.from===other&&o.to) hulls++ }
      var interval=rt/Math.max(1,hulls), cuts={};
      for(var i=0;i<wants.length;i++){ var kk=wants[i];
        var need=Math.ceil(Math.max(0,(rates[kk]||0)*interval*K.FEED_BUFFER-(cc0.store[kk]||0)));
        var floor= kk==='fuel' ? Math.max(K.FEED_FUEL_FLOOR,(G.fuelRate||0)*K.EARTH_METAL_KEEP) : Math.max(0,(nd[kk]||0)*K.EARTH_METAL_KEEP);     // Earth keeps this many years of its own burn — fuel included, or the machines ground the fleet
        var got=Math.min(need,room,Math.floor(G.earth[kk]-floor));
        if(got<need) cuts[kk]=room<need?'room':'earth';
        if(got>0){ G.earth[kk]-=got; fl(G,kk+'.feed',-got); openRes(G,kk); s.cargo[kk]=got; room-=got; var lk='metal'===kk?'metalOut':(kk+'Out'); G.ledger[lk]=(G.ledger[lk]||0)+got }
      }
      forgeLoad(G,other,cc0,cuts);
    }
    // spare hold goes to hands: a world short of people digs slower than it could
    var cc=other!=='earth'&&G.colonies[other];
    if(cc&&room>0){
      var short=Math.floor(popWant(planet(other))-cc.pop+hubHands(G,other));   // nodes-1.00: and the hub's feeders
      var send=Math.min(short,room,Math.floor(G.earth.people-K.EARTH_KEEP));
      if(send>0){ G.earth.people-=send; fl(G,'people.hands',-send); s.cargo.people=send; G.ledger.peopleOut=(G.ledger.peopleOut||0)+send }
    }
    return;
  }
  var c=G.colonies[node]; if(!c) return;
  if(s.to===node){ hubLoad(G,s,node,other); return }   // nodes-1.00: at the hub a feeder takes the kit, its fuel and hands for her world
  // only load if the far end can actually use it; otherwise fly back empty
  var list;
  if(other!=='earth'&&s.to===other) list=[planet(node).dep];   // nodes-1.00: a feeder carries her world's trade to the hub
  else if(wants) list=wants.slice();                       // the far end is a works world
  else if(other==='earth') list=depotKinds(G,node).filter(function(q){ return (c.store[q]||0)>=1 });   // Earth takes anything; nodes-1.01: a hub sends the whole depot
  else return;
  if(!list.length) list=[planet(node).dep];   // an empty depot loads its own trade (nothing)                                        // a mine has no use for parts

  var each2=Math.floor(room/list.length), tot2=0; for(var j0=0;j0<list.length;j0++) tot2+=Math.floor(c.store[list[j0]]||0);
  var took=0;
  s.lastHaul={metal:0,food:0,fuel:0,parts:0};
  for(var j=0;j<list.length;j++){ var k2=list[j];
    var have=Math.floor(c.store[k2]||0);
    var g=Math.min(list.length>1?(isHub(G,node)&&tot2>0?Math.floor(room*have/Math.max(tot2,1)):each2):room, have);
    if(g>0){ c.store[k2]-=g; fl(G,'s.'+k2+'.haul',-g); s.cargo[k2]=g; room-=g; took+=g; s.lastHaul[k2]=g }
  }
  /* v4.11: dead seam and nothing left on the surface — this hull goes home for good */
  if(G.reserves[node]<=0&&planet(node).kind!=='works'&&!isHub(G,node)){ var left=0; for(var j2=0;j2<list.length;j2++) left+=Math.floor(c.store[list[j2]]||0); if(left<1){ s.homeOnly=node } }
  if(took>0){
    c.lastHaul=s.lastHaul; c.lastHaulDay=G.day;
    c.hauledOut=c.hauledOut||{metal:0,food:0,fuel:0,parts:0};
    for(var k3 in s.lastHaul) c.hauledOut[k3]+=s.lastHaul[k3];
    log(G,'pickup',{n:s.id,p:node,q:Math.round(took),dep:list[0]});
  }
  // a world past its ceiling has mouths it cannot use — send them home
  var ceil=popCap(planet(node));
  if(room>0&&c.pop>ceil){ var ex=Math.min(Math.floor(c.pop-ceil),room); c.pop-=ex; s.cargo.people=ex }
}
function unload(G,s,node){
  var any=s.cargo.metal+s.cargo.food+s.cargo.fuel+s.cargo.parts+s.cargo.people;
  if(node==='earth'){
    openPaid(G,s.cargo);   // v4.34: the first load home opens what it carries
    G.earth.metal+=s.cargo.metal; G.earth.food+=s.cargo.food; G.earth.fuel+=s.cargo.fuel;
    G.earth.parts+=s.cargo.parts; G.earth.people+=s.cargo.people;
    fl(G,'metal.deliver',s.cargo.metal); fl(G,'food.deliver',s.cargo.food); fl(G,'fuel.deliver',s.cargo.fuel); fl(G,'parts.deliver',s.cargo.parts); fl(G,'people.deliver',s.cargo.people);
    /* v4.7: the crossing took its share of the crew */
    if(s.crew>0){ s.crewDebt=(s.crewDebt||0)+s.crew*K.CREW_LOSS; var lost=Math.min(Math.floor(s.crewDebt),Math.max(0,s.crew-1)); if(lost>0){ s.crewDebt-=lost; s.crew-=lost; G.earth.lostCrew=(G.earth.lostCrew||0)+lost; G.stats.attrition=(G.stats.attrition||0)+lost; log(G,'crew_lost',{n:s.id,c:lost}) } }
    G.ledger.metalIn+=s.cargo.metal;
    G.delivered.metal+=s.cargo.metal; G.delivered.food+=s.cargo.food;
    G.delivered.fuel+=s.cargo.fuel; G.delivered.parts+=s.cargo.parts; G.delivered.people+=s.cargo.people;
    hull2Gift(G);   // v5.50
    if(any>0) log(G,'delivered',{n:s.id,m:Math.round(s.cargo.metal),f:Math.round(s.cargo.food),u:Math.round(s.cargo.fuel),t:Math.round(s.cargo.parts),p:Math.round(s.cargo.people)});
  } else {
    var c=G.colonies[node];
    if(c){ fl(G,'s.metal.feed',s.cargo.metal); fl(G,'s.food.feed',s.cargo.food); fl(G,'s.fuel.feed',s.cargo.fuel); fl(G,'s.parts.feed',s.cargo.parts);
      c.store.metal=(c.store.metal||0)+s.cargo.metal; c.store.food=(c.store.food||0)+s.cargo.food;
           c.store.fuel=(c.store.fuel||0)+s.cargo.fuel;
           c.store.parts=(c.store.parts||0)+s.cargo.parts; c.pop+=s.cargo.people;
           if(s.from===node&&isHub(G,node)){ var hcap=popWant(planet(node)); if(c.pop>hcap){ c.wait=(c.wait||0)+c.pop-hcap; c.pop=hcap } }   // nodes-1.00: hands for the feeders wait at the hub
           if(any>0) log(G,'dropped',{n:s.id,p:node,m:Math.round(s.cargo.metal),f:Math.round(s.cargo.food),u:Math.round(s.cargo.fuel)});
           if(s.cargo.kit){ c.tier=s.cargo.kit.tier; c.kitShip=null; c.fuelOut=0; G.stats.kits=(G.stats.kits||0)+1; G.pauseNow=true;
             log(G,'kit_built',{p:node,t:c.tier,n:s.id,x:Math.pow(K.KIT_OUT,c.tier).toFixed(1)}) } }
    else if(s.cargo.kit){ log(G,'kit_lost',{p:node,t:s.cargo.kit.tier}) }
  }
  s.cargo={metal:0,food:0,fuel:0,parts:0,people:0};
}
function temper(G,s){ var h=((s.id*2654435761)^(G.seed|0))>>>0; return K.MUTINY_SPREAD*((h%1000)/1000) }
/* would this crew refuse the run that starts here? (the desk can ask the same question) */
function mutinyDue(G,s,round,pid){ if(!G.night||s.mutiny) return false; var left=nightLeft(G), t=K.MUTINY_MIN+temper(G,s); if(left<t*round) return true;
  var wl=pid&&G.door?worldLeft(G,pid):null; return wl!==null&&wl<t*round*0.5 }   // v5.41: nor a run that lands after the world's ring goes dark
/* v4.27: the first crew that will refuse, by the same count the crews make — year, line, and the rations Earth
   needs from that day to the Night (the lines stop one by one after it; a larder is the only answer) */
function mutinyForecast(G){ if(!G.night) return null; var best=null;
  for(var i=0;i<G.ships.length;i++){ var s=G.ships[i]; if(s.mode==='dead'||s.mutiny||!s.from||!s.to) continue;
    var pid=s.from==='earth'?s.to:s.from; if(!G.colonies[pid]) continue;
    var tm=K.MUTINY_MIN+temper(G,s), rt=legDays(G,pid,'earth',s)*2, y=Math.floor(Math.min(G.night-tm*rt,worldEnd(G,pid)-tm*rt*0.5));
    if(!best||y<best.y) best={y:y,pid:pid} }
  if(!best) return null; var nd=G.need||earthNeed(G);
  best.n=Math.max(0,best.y-G.day); best.f=Math.round(nd.food*Math.max(0,G.night-best.y)); return best }
/* v4.33 (Nikita, 13.10: 'не устраивает ощущение, что людей бросают… те люди на планетах обречены, ничего не сделать'):
   the last lift — the year a courier must leave Earth for this world to be home before the Night, by the fastest
   courier that still takes orders. After it the world is cut off: nobody is sent, the people stay. st: open | none (no courier of the fleet makes it, the yards still could) | cut | going. */
function lastLift(G,pid){ var p=planet(pid), c=G.colonies[pid]; if(!G.night||!p||!c) return null;
  var y=null, rt=null, i, s, pop=Math.floor(c.pop);
  for(i=0;i<G.ships.length;i++){ s=G.ships[i]; if(s.job==='evac'&&s.dest===pid&&s.mode==='transit') return {st:'going',pop:pop} }
  for(i=0;i<G.ships.length;i++){ s=G.ships[i]; if(s.mode==='dead'||s.mode==='missing'||s.mutiny||shipClass(s)!=='courier'||!canReachSector(s,p.sec)) continue;
    /* she has to be at the pier first: the years until she is home (or off the slip) come out of her own deadline */
    var w = s.mode==='building' ? s.t : (s.mode==='transit' ? (s.dest==='earth' ? s.t : s.t+legDays(G,s.dest,'earth',s)) : (s.at==='earth' ? 0 : legDays(G,s.at,'earth',s)));
    var d=legDays(G,'earth',pid,s)*2, ys=Math.floor(Math.min(G.night-d,worldEnd(G,pid)-d/2));
    if(G.day+w>ys) continue;
    if(y===null||ys>y){ y=ys; rt=d } }
  if(y===null){   // nobody in the fleet makes it: cut off, unless a courier laid down today still would
    var nh=currentHull(G,'courier'), nl=nh===null?0:legDays(G,'earth',pid,{hull:nh}), late = nh===null || G.day>Math.floor(Math.min(G.night-nl*2,worldEnd(G,pid)-nl)-HULLS[nh].days);
    return {st:late?'cut':'none', n:0, pop:pop} }
  return {st:'open', y:y, n:y-G.day, rt:rt, pop:pop} }
/* v4.28 (F-11, Nikita 08.10: the quiet famine — farms ran dry 440 years before the end and the larder warning came 60
   years before zero). The desk now runs the larder forward: Earth's own output held at today's rate, every farm line
   at what it delivers (makes or carries, the smaller) until its seam and its pile are gone, works worlds fed off Earth,
   against an appetite that keeps growing with the calendar. No events, no surveys, no ark deposits — a floor, not a
   promise. Returns the year the rations run out inside the span, or null. Cached once a year as G.foodFc. */
function foodForecast(G,less){   // v5.10: `less` — food taken out today (the ark's price), to see the larder after a purchase
  var E=G.earth, d0=G.day, span=G.night?Math.max(1,G.night-d0):K.FOOD_HORIZON_SPAN;
  var own=E.pFood||K.EARTH_FOOD, sinks=0, farms=[], k, i;
  for(k in G.colonies){ var p=planet(k); if(!p) continue;
    var lr=lineRate(G,k); if(!lr||!lr.hulls||lr.carries<=0) continue;
    if(p.kind==='farm'){
      var left=(G.reserves[k]===Infinity?Infinity:Math.max(0,G.reserves[k]))+lr.sitting;
      var r=lr.makes>0?Math.min(lr.makes,lr.carries):lr.carries;
      if(r>0&&left>0) farms.push({r:r,until:left/r});
    } else if(p.kind==='works') sinks+=(feedRates(G,k).food||0);
  }
  var f=E.food-(less||0);
  for(var t=1;t<=span;t++){ var d=d0+t, need=K.EARTH_EAT*(1+d/K.APPETITE+(d/K.DECAY_KNEE)*(d/K.DECAY_KNEE));
    var inc=own; for(i=0;i<farms.length;i++) if(t<=farms[i].until) inc+=farms[i].r;
    f+=inc-need-sinks; if(f<0) return {y:d,n:t,farms:farms.length} }
  return null;
}
/* short = the rations run out inside FOOD_HORIZON years. ('Not reaching the Night' was tried and dropped: once the date is
   known the span is ~2800 years and today's lines never cover it — the advisor was on 40-70% of a winning run.) */
function foodShort(G){ var ff=G.foodFc; return !!ff&&ff.n<=K.FOOD_HORIZON }
/* v5.09 (Nikita 10.11: «делаем, чтоб судно не ходило пустым»): a world whose seam is dead and whose surface is bare — not a works, not a hub.
   The same test loadAt uses for the hull that takes the last load (homeOnly); here it stops the OTHER hulls of the line from flying out for nothing. */
function spentWorld(G,pid){ var p=planet(pid), c=G.colonies[pid];
  return !!(p&&c&&p.kind!=='works'&&G.reserves[pid]!==Infinity&&G.reserves[pid]<=0&&!isHub(G,pid)&&pileLeft(G,pid)<1) }
function sail(G,s){
  var here=s.at, dest = here===s.from ? s.to : s.from;
  if(s.mutiny) return 'mutiny';
  if(dest!=='earth'&&!G.colonies[dest]){ s.from=null;s.to=null; return 'nocolony' }
  /* v5.09: her line's world is spent — she does not go out; the line is dropped where she stands (at Earth she is free at once,
     at a hub she flies home with no line, as a hull released in flight does) */
  if(dest===s.from&&spentWorld(G,dest)){ var sw=s.from; s.from=null; s.to=null;
    if(here==='earth'&&!s.pend&&!s.moveTo){ s.waiting=true; log(G,'nothing_left',{n:s.id,p:sw}) }
    return 'spent' }
  if(G.night&&here==='earth'&&mutinyDue(G,s,legDays(G,here,dest,s)*2,dest)){
    // the crew will not go out again: the line is dropped on the pier
    s.mutiny=true; s.from=null; s.to=null; s.pend=null; s.waiting=true; G.stats.mutinies=(G.stats.mutinies||0)+1;
    G.pauseNow=true; log(G,'mutiny',{n:s.id,p:dest,at:'earth'}); return 'mutiny';
  }
  if(here==='earth'){                            // v4.7: sign on replacements for the ones the last crossing took
    var full=(HULLS[s.hull]&&HULLS[s.hull].crew)||0, need=full-(s.crew||0);
    if(need>0){ var can=Math.max(0,Math.min(need,Math.floor(G.earth.people-K.EARTH_KEEP))); if(can>0){ G.earth.people-=can; fl(G,'people.crew',-can); s.crew+=can; need-=can }
      /* short-handed she still sails, down to CREW_MIN of a full crew; below that she waits on the pier */
      if(need>0&&(s.crew||0)<full*K.CREW_MIN){ if(!s.crewWait){ s.crewWait=true; log(G,'crew_wait',{n:s.id,c:need}) } return 'crew' }
      if(s.crewWait){ s.crewWait=false; log(G,'crew_signed',{n:s.id}) } }
  }
  var d=legDist(here,dest);
  var f=Math.max(1,Math.round(d*K.FUEL_PER_DIST*((HULLS[s.hull]&&HULLS[s.hull].burn)||1)/Math.sqrt(driveSpeed(G))));   // v4.5: by class
  f/=lineBoost(G,s);   // v5.49: a full line flies faster and burns less per departure — the yearly bill stays put (no re-rounding, or a 2-ton run would not get cheaper)
  if(G.earth.fuel<f&&here==='earth') return 'fuel';
  if(here==='earth'){ G.earth.fuel-=f; fl(G,'fuel.run',-f) } else { fl(G,'fuel.run',-Math.min(G.earth.fuel,f*0.5)); G.earth.fuel=Math.max(0,G.earth.fuel-f*0.5) }
  if(f>0) openRes(G,'fuel');
  G.fuelSpent=(G.fuelSpent||0)+(here==='earth'?f:f*0.5);   // v4.4: the year's departures, for the fuel floor
  loadAt(G,s,here);
  s.waiting=false; s.origin=here; s.dest=dest; s.at=null;
  s.mode='transit'; s.dir = dest==='earth'?'in':'out';
  s.t=legDays(G,here,dest,s); s.total=s.t;
  return 'ok';
}

/* chronicle lines never roll off the cap: the log forgets traffic, not history */
var CHRON={shift:1,first_landfall:1,epitaph:1,old_night:1,ark_sailed:1,ark_basic:1,desk_silent:1,night_dated:1,ark_drive:1,ark_grounded:1,ark_woke:1,doomsday:1};
function log(G,code,d){G.logSeq=(G.logSeq||0)+1;G.log.push({day:G.day,code:code,d:d||{},seq:G.logSeq});
  if(DONE[code]) (G.done=G.done||[]).push({day:G.day,code:code,d:d||{}});   // v5.21: the objectives' list of what is done
  if(G.log.length>400){ for(var i=0;i<G.log.length;i++){ if(!CHRON[G.log[i].code]){ G.log.splice(i,1); break } } }}
/* F-14 (Nikita, 02.11: 'кузницам не хватает топлива — в лог не идёт'): the run log keeps every world's machines and every
   works' feed, year by year, so a stall can be read after the run. Counters only: nothing in the rules reads them. */
function forgeOf(G,k){ G.forge=G.forge||{}; return G.forge[k]||(G.forge[k]={y:0,short:0,down:0,dregs:0,made:0,lostFeed:0,lostKit:0,why:{},downWhy:{},clips:{},loads:0}) }
function forgeEv(G,k,code){ G.forgeEv=G.forgeEv||[]; if(G.forgeEv.length<4000) G.forgeEv.push({day:G.day,p:k,code:code}) }
function feedWhy(G,k,c){ if(!onLine(G,k).length) return 'noline'; if(c.clip==='room'){ var fit=lineFit(G,k); if(fit&&fit.gap>0){ var ft=forgeOf(G,k); ft.thinR=(ft.thinR||0)+fit.carries/Math.max(0.01,fit.need); ft.thinN=(ft.thinN||0)+1; return 'thin' } return 'room' } return c.clip||'late' }
function forgeTally(G,k,c,p,want,made){
  var f=forgeOf(G,k), w; f.y++;
  if(c.fuelOut>0&&c.fuelOut<K.KIT_GRACE) f.dregs++;
  if(kitTier(c)>0&&c.fuelOut>=K.KIT_GRACE){ f.down++; w='earth'; f.downWhy[w]=(f.downWhy[w]||0)+1 }   // v5.23: the only reason left — Earth has none to spare
  if(p.kind!=='works') return;
  var top=c.pop*p.rich*K.REFINE*Math.pow(K.KIT_OUT,kitTier(c))*tremorMult(G,p.sec);
  f.made+=made; f.lostFeed+=Math.max(0,want-made); f.lostKit+=Math.max(0,top-want);
  f.lfE=(f.lfE||0)+(Math.max(0,want-made)-(f.lfE||0))/10;   // v5.48: the recent shortfall for worksLost; 10 years, not 40 (reviewer, 07.12): the line on the card must follow a fixed feed within decades, not a century
  if(made<want*0.99){ f.short++; w=feedWhy(G,k,c); f.why[w]=(f.why[w]||0)+1 }
  f.store={m:Math.round(c.store.metal||0),f:Math.round(c.store.food||0),u:Math.round(c.store.fuel||0)};
}
function forgeLoad(G,k,c,cuts){ var f=forgeOf(G,k), res; f.loads++; c.clip=null; for(res in cuts){ f.clips[res+'_'+cuts[res]]=(f.clips[res+'_'+cuts[res]]||0)+1; c.clip=cuts[res] } }
/* player actions, kept whole for post-run analysis (exported from the UI) */
function act(G,kind,d,res){ var a={day:G.day,k:kind,d:d||{},r:res||'ok'}; if(G.clock) a.s=Math.round(G.clock.ms/1000); G.actions.push(a) }
/* v4.46 (Nikita, 03.11: «лог должен писать время партии с нажатия на New Game»): wall-clock of the run, kept by the interface
   (G.clock: ms since the press, run = the calendar moving, sp = run by speed, menu/pause/windows count as stopped).
   Actions and snapshots carry s — seconds since the press. None in the bots: they have no clock */
function clockOut(G){ var c=G.clock; if(!c) return null; var sp={}, k; for(k in c.sp) sp[k+'x']=Math.round(c.sp[k]/1000);
  return {from:c.from, at:c.at, fromYear:c.year||0, total:Math.round(c.ms/1000), running:Math.round(c.run/1000), stopped:Math.round((c.ms-c.run)/1000), bySpeed:sp} }
/* ---------- v5.44 (Nikita 19.11: «Да, нужен лог вообще всего. Как я понимаю многое щас не учитывается + сдерац лог на каждый лог»): the flow ledger ----------
   Every change of Earth's four stocks and its people is booked under an article: fl(G,'<res>.<article>',±n) — + into Earth, - out of it.
   The stores of the colonies (the four resources, summed over all worlds) are booked the same way under 's.<res>.<article>'.
   Articles, Earth:   own (Earth's own output; people: hands) · deliver (a hull unloads at Earth) · reward (order) · exch (exchange, both sides) ·
     scrap (hull taken apart; people: her crew) · refund (hub, kit and machines coming back to the yards) · gift (a world's gift on the founding)
     yard (a hull laid down, her crew with her) · hub · kit · survey · drive (parts to the ark drive) · ark (rings) · feed (the works line takes metal
     and rations) · hands (people sent to a world) · send (cargo of a launched hull: evac, kit) · found (fuel and people of a settling party) ·
     run (fuel of a departure) · kitburn (the machines drink fuel) · crew (replacements sign on) · eat · burn (Earth's own appetite: rations, metal) ·
     pulse (a crisis) · famine (people lost to hunger).
   Articles, colonies: close (a world is closed: what stayed on its surface) · mine (the seam digs) · local (a works world's own metal and rations) · refine (works: metal, rations -> parts) · feed (arrives
     from Earth or a feeder) · haul (a hull loads at the world) · event (a rich pocket / a wreck) · drive (parts of a works world into the ark drive).
   G.fy — what came since the last row of the year ledger, G.ft — all the run. flowEnd(G) closes a year: a row in G.years (format at exportLog). */
function fl(G,k,n){ if(!(n>0||n<0)) return; var Y=G.fy||(G.fy={}), T=G.ft||(G.ft={}); Y[k]=(Y[k]||0)+n; T[k]=(T[k]||0)+n }
var FLOW_RES=['people','metal','food','fuel','parts'];
/* a world closes (evacuated, or its ring went dark): what lay on its surface leaves the stores — the part a hull took into her hold is a haul, the rest is closed */
function flowClose(G,c,cargo){ ['metal','food','fuel','parts'].forEach(function(r){ var have=c.store[r]||0, took=Math.min(have,(cargo&&cargo[r])||0); fl(G,'s.'+r+'.haul',-took); fl(G,'s.'+r+'.close',-(have-took)) }) }
function flowEarth(G){ var E=G.earth; return [E.people,E.metal,E.food,E.fuel,E.parts] }
function flowStores(G){ var o=[0,0,0,0], k, c; for(k in G.colonies){ c=G.colonies[k].store; o[0]+=c.metal||0; o[1]+=c.food||0; o[2]+=c.fuel||0; o[3]+=c.parts||0 } return o }
function flowEnd(G){
  var e=flowEarth(G), st=flowStores(G), Y=G.fy||{}, i, k, ix, f=[], r=[0,0,0,0,0], rs=[0,0,0,0], rl;
  if(!G.fp){ G.fp=e; G.fsp=st; G.fy={}; return }   // the first year (or a save from before v5.44): the books open here
  G.fk=G.fk||[]; G.years=G.years||[];
  for(k in Y){ ix=G.fk.indexOf(k); if(ix<0){ ix=G.fk.length; G.fk.push(k) }
    f.push(ix,Math.round(Y[k]*10)/10);
    if(k.charAt(0)==='s'&&k.charAt(1)==='.'){ rl=['metal','food','fuel','parts'].indexOf(k.split('.')[1]); if(rl>=0) rs[rl]+=Y[k] }
    else { rl=FLOW_RES.indexOf(k.split('.')[0]); if(rl>=0) r[rl]+=Y[k] } }
  for(i=0;i<5;i++) r[i]=Math.round((e[i]-G.fp[i]-r[i])*10)/10;      // what moved without an article: should be 0
  for(i=0;i<4;i++) rs[i]=Math.round((st[i]-G.fsp[i]-rs[i])*10)/10;
  var g=[], gi=[], gt=[], col=0, pop=0, crew=0, bld=0, sh, h;
  for(i=0;i<G.ships.length;i++){ sh=G.ships[i]; if(sh.mode==='dead') continue; h=hullGen(sh); while(g.length<=h){ g.push(0); gi.push(0); gt.push(0) }
    g[h]++; if(sh.mode==='idle'&&sh.at==='earth'&&!(sh.from&&sh.to)) gi[h]++; else if(sh.mode==='transit') gt[h]++; else if(sh.mode==='building') bld++;
    crew+=sh.crew||0 }
  for(k in G.colonies){ col++; pop+=G.colonies[k].pop }
  G.years.push({d:G.day, e:e.map(Math.round), s:st.map(Math.round), f:f, r:r, rs:rs, g:[g,gi,gt], b:bld, c:[col,Math.round(pop),Math.round(crew)]});
  G.fp=e; G.fsp=st; G.fy={} }
function tick(G){ if(G.over) return; tickCore(G); flowEnd(G) }
/* v5.44 interface (Nikita 19.11, p.12: «чтобы игра говорила, что происходит у тебя с ресурсами»): what moved in Earth's stock of res, a year on the average
   of the last `years` closed rows of the ledger (the colonies' stores, 's.…', are not Earth's and are left out). Reads only; the rules do not use it.
   inn / out — [article, a year] sorted by size, both positive; net = the stock's change over those years (the sum of every article in a young run); n — the rows really averaged (fewer than asked in a young run) */
function flowRecent(G,res,years){ var Y=G.years||[], FK=G.fk||[], n=Math.min(years||10,Y.length), pre=res+'.', m={}, inn=[], out=[], si=0, so=0, net=0, ri, i, j, f, k, v;
  for(i=Y.length-n;i<Y.length;i++){ f=Y[i].f||[]; for(j=0;j<f.length;j+=2){ k=FK[f[j]]; if(k&&k.indexOf(pre)===0){ k=k.slice(pre.length); m[k]=(m[k]||0)+f[j+1] } } }
  for(k in m){ v=m[k]/Math.max(1,n); net+=v; if(v>=0.05){ inn.push([k,v]); si+=v } else if(v<=-0.05){ out.push([k,-v]); so-=v } }
  ri=FLOW_RES.indexOf(res); if(ri>=0&&Y.length>n&&n>0) net=(Y[Y.length-1].e[ri]-Y[Y.length-1-n].e[ri])/n;   // the net is the stock's own change (the articles are kept to a tenth a year, and a constant one rounds the same way every year)
  inn.sort(function(a,b){ return b[1]-a[1] }); out.sort(function(a,b){ return b[1]-a[1] });
  return {n:n,inn:inn,out:out,sin:si,sout:so,net:net} }
function snap(G){
  var E=G.earth, cols=0, pop=0, dry=0;
  for(var k in G.colonies){ var c=G.colonies[k]; cols++; pop+=c.pop; if(G.reserves[k]<=0) dry++ }
  var fleet=G.ships.filter(function(s){return s.mode!=='dead'});
  var idle=fleet.filter(function(s){return s.mode==='idle'&&s.at==='earth'&&!(s.from&&s.to)}).length;
  return {day:G.day, people:Math.round(E.people), metal:Math.round(E.metal), food:Math.round(E.food),
    fuel:Math.round(E.fuel), parts:Math.round(E.parts), needF:+(G.need?G.need.food:0).toFixed(1),
    needM:+(G.need?G.need.metal:0).toFixed(1), cols:cols, pop:Math.round(pop), dry:dry,
    ships:fleet.length, idle:idle, crew:crewOut(G), out:+earthOutput(G).toFixed(2), hands:+handsRate(G).toFixed(2), attrition:G.stats.attrition||0,
    night:G.night||0, door:G.door?G.door.at:0, berths:arkSouls(G), arkLv:arkRings(G), arkMark:G.arkMark, pace:+(G.partsRate||0).toFixed(2),
    arkY:(G.night&&!arkReady(G))?(function(f){return f.st==='ok'?f.y:f.st})(driveForecast(G,G.arkMark)):null,
    sectors:SECTORS.length, drive:G.driveLvl||0, reach:reach(G), settled:settledCount(G),
    hungry:!!G.hungry, famine:G.famine||0, foundry:foundryOf(G).lvl};
}
/* v4.4 (Nikita, 25.09): the run log is JSON — the designer reads it with a script, not with his eyes
   v5.44: + flowKeys, flowTotal, years (the book of every year). snaps (every 50 years) are as they were.
     flowKeys   — the articles: 'metal.deliver' (Earth) / 's.metal.mine' (the colonies' stores summed); the signs: + into the pool, - out of it
     flowTotal  — {article: the sum over the whole run}
     years[]    — one row a year: {d: year, e: [people,metal,food,fuel,parts] Earth at the end of the year, s: [metal,food,fuel,parts] the stores of the
                  colonies, f: [i,v,i,v…] the articles of the year (i — an index into flowKeys, v — the amount; what the player did between two
                  ticks is in the next row), r: [5] — Earth's change minus the sum of its articles (0 = every ton booked), rs: [4] — the same for
                  the stores, g: [by generation: [hulls], [idle at Earth], [in transit]], b: hulls on the slips, c: [worlds, people in them, crews aboard]} */
function exportLog(G){
  var chart=PLANETS.map(function(p){ var c=G.colonies[p.id];
    return {id:p.id,desig:p.desig,name:p.name,sec:p.sec,kind:p.kind,dist:p.dist,rich:p.rich,hab:p.hab,haz:p.haz,
      seam:G.reserves[p.id]===Infinity?'inf':Math.round(G.reserves[p.id]), ghost:G.ghost[p.id]||null,
      colony:c?{pop:Math.round(c.pop),tier:c.tier||0,kit:c.kit?c.kit.tier:0,kitShip:c.kitShip||null,fuelOut:c.fuelOut||0,founded:c.founded||0,
        store:{m:Math.round(c.store.metal||0),f:Math.round(c.store.food||0),u:Math.round(c.store.fuel||0),p:Math.round(c.store.parts||0)}}:null } });
  var fleet=G.ships.filter(function(s){return s.mode!=='dead'}).map(function(s){ return {id:s.id,hull:HULLS[s.hull].key,gen:hullGen(s),cap:s.cap,mode:s.mode,line:s.from||null,pend:!!s.pend,mutiny:!!s.mutiny,kit:!!(s.cargo&&s.cargo.kit)} });
  var J={game:'LAST BERTH', v:VERSION.v, constants:K, seed:G.seed, year:G.day, over:G.over||null, clock:clockOut(G),
    night:G.night?{year:G.night,berths:arkSouls(G),arkRings:arkRings(G),capsules:arkCaps(arkRings(G)),convoy:arkConvoy(G),arkPaid:arkPaid(G),cargo:G.cargo||null,souls:G.over==='night'?G.souls:arkWakeN(G),arkDriveGen:G.arkMark+1,ready:arkReady(G),wake:Math.round(arkWake(G)*100),grounded:!!G.grounded,boarded:G.boarded}:null,
    earth:snap(G), stats:G.stats, chart:chart, actions:G.actions, snaps:G.snaps||[], flowKeys:G.fk||[], flowTotal:(function(T){ var o={}, k; for(k in T) o[k]=Math.round(T[k]*10)/10; return o })(G.ft||{}), years:G.years||[], fleet:fleet, log:G.log.map(function(l){return {day:l.day,code:l.code,d:l.d}}),
    forges:Object.keys(G.forge||{}).map(function(k){ var p=planet(k), f=G.forge[k], o={id:k,name:p.name,kind:p.kind,dist:p.dist,rich:p.rich}, a; for(a in f) o[a]=(a==='made'||a==='lostFeed'||a==='lostKit')?Math.round(f[a]):f[a]; return o }), forgeEv:G.forgeEv||[] };
  return JSON.stringify(J);
}
function exportLogText(G){
  var L=[]; L.push('LAST BERTH run log · seed '+G.seed+' · year '+G.day+(G.over?' · '+G.over:'')+
    (G.night?' · night '+G.night+' · ark rings '+arkRings(G)+' ('+arkCaps(arkRings(G))+' capsules) · convoy '+arkConvoy(G).have+'/'+arkConvoy(G).all+' · aboard '+arkSouls(G)+' · souls '+(G.over==='night'?G.souls:arkWakeN(G))+
      ' · ark drive gen '+(G.arkMark+1)+(arkReady(G)?' ready, wake '+Math.round(arkWake(G)*100)+'%':' not ready')+(G.grounded?' · GROUNDED':'')+
      (G.over==='night'&&!G.grounded?' · boarded '+G.boarded:''):''));
  L.push('');
  L.push('CHART');
  for(var i=0;i<PLANETS.length;i++){ var p=PLANETS[i], c=G.colonies[p.id];
    L.push('  '+p.desig+' '+p.name+' s'+p.sec+' '+p.kind+' d'+p.dist+' r'+p.rich+' hab'+p.hab+' haz'+p.haz+
      (c?(' | pop '+Math.round(c.pop)+' store '+JSON.stringify({m:Math.round(c.store.metal||0),f:Math.round(c.store.food||0),u:Math.round(c.store.fuel||0),p:Math.round(c.store.parts||0)})+' seam '+(G.reserves[p.id]===Infinity?'inf':Math.round(G.reserves[p.id]))):' | unsettled')); }
  L.push('');
  L.push('ACTIONS');
  for(var a=0;a<G.actions.length;a++){ var x=G.actions[a]; L.push('  d'+String(x.day).padStart(4)+' '+x.k+' '+JSON.stringify(x.d)+(x.r!=='ok'?' -> '+x.r:'')); }
  L.push('');
  L.push('SNAPSHOTS (every 50 years)');
  var S=G.snaps||[];
  for(var s=0;s<S.length;s++){ L.push('  '+JSON.stringify(S[s])); }
  L.push('');
  L.push('FLEET NOW');
  for(var f=0;f<G.ships.length;f++){ var sh=G.ships[f]; if(sh.mode==='dead') continue;
    L.push('  hull '+sh.id+' '+HULLS[sh.hull].key+' '+sh.mode+(sh.from?' '+sh.from+'<->earth':'')+(sh.pend?' pend':'')+(sh.mutiny?' MUTINY':'')); }
  L.push('');
  L.push('LAST 60 LOG LINES');
  var lg=G.log.slice(-60);
  for(var g=0;g<lg.length;g++){ L.push('  d'+String(lg[g].day).padStart(4)+' '+lg[g].code+' '+JSON.stringify(lg[g].d)); }
  return L.join('\n');
}

/* ---------- actions ---------- */

function buildShip(G,hullId){
  var h=HULLS[hullId]; if(!h) return 'locked';
  if(h.gen>(G.gen||0)) return 'locked';
  if(h.gen<(G.gen||0)-K.GEN_OVERLAP) return 'retired';
  if(reach(G)<h.reach) return 'locked';
  if(G.earth.metal<h.metal||G.earth.fuel<h.fuel||G.earth.parts<(h.parts||0)) return 'cost';
  if(G.earth.people-K.EARTH_KEEP<(h.crew||0)) return 'crew';
  G.earth.metal-=h.metal; G.earth.fuel-=h.fuel; G.earth.parts-=(h.parts||0); openPaid(G,{metal:h.metal,fuel:h.fuel,parts:h.parts||0});
  G.earth.people-=(h.crew||0); fl(G,'metal.yard',-h.metal); fl(G,'fuel.yard',-h.fuel); fl(G,'parts.yard',-(h.parts||0)); fl(G,'people.yard',-(h.crew||0));                     // she signs on for the life of the hull
  G.ledger.metalYards+=h.metal;
  var s={id:G.nextShip++, hull:hullId, cap:h.cap, gen:h.gen, crew:(h.crew||0), mode:'building', t:h.days, at:'earth',
         target:null, route:null, auto:true, cargo:{metal:0,food:0,fuel:0,parts:0,people:0}, out:{metal:0,food:0,parts:0,people:0}, take:{metal:0,food:0,fuel:0,parts:0}, missDays:0, bearing:null, job:null};
  G.ships.push(s); log(G,'ship_ordered',{n:s.id});
  G.stats.yardBuilt=(G.stats.yardBuilt||0)+1;     // every hull laid down — free ones from the ВЕРФЬ tab too (was only orderFor; playtest 04.11)
  return 'ok';
}

/* scrapping: an idle hull at Earth comes apart for part of what it cost.
   Old generations pile up (Nikita hit 21 idle couriers by day 600) and
   need a way out that is not "let them rot in the list". */
function scrapValue(h){ return {metal:Math.round(h.metal*K.SCRAP_METAL), parts:Math.round((h.parts||0)*K.SCRAP_PARTS)} }
function scrap(G,shipId){
  var s=shipById(G,shipId); if(!s) return 'noship';
  if(s.mode==='dead') return 'noship';
  if(!(s.mode==='idle'&&s.at==='earth')) return 'busy';
  var v=scrapValue(HULLS[s.hull]);
  G.earth.metal+=v.metal; G.earth.parts+=v.parts; openPaid(G,v);
  G.earth.people+=(s.crew||0); fl(G,'metal.scrap',v.metal); fl(G,'parts.scrap',v.parts); fl(G,'people.scrap',s.crew||0);                     // the crew walks off and goes home
  G.ledger.metalScrap=(G.ledger.metalScrap||0)+v.metal;
  var cw=s.crew||0;
  s.mode='dead'; s.crew=0; s.from=null; s.to=null; s.pend=null; s.scrapped=G.day;
  log(G,'scrapped',{n:s.id,m:v.metal,t:v.parts,c:cw});
  return 'ok';
}
function shipById(G,id){for(var i=0;i<G.ships.length;i++)if(G.ships[i].id===id)return G.ships[i];return null}

function canDepart(G,s,pid,found,hubTo){   // hubTo (v5.35) — settlers founding a hub on a worked-out world   // found — she carries settlers (v5.32: their departure costs K.FOUND_FUEL times the fuel)
  var p=planet(pid);
  if(!p) return 'noplanet';
  if(!sectorOpen(G,p.sec)) return 'sector';
  if(ringOut(G,p.sec)) return 'ringDark';   // v5.41
  if(G.ghost&&G.ghost[pid]&&!hubTo) return 'ghost';
  if(!canReachSector(s,p.sec)) return 'range';
  if(s.mutiny) return 'mutiny';
  if(s.mode!=='idle'||s.at!=='earth') return 'busy';
  var f=found?foundFuel(G,pid):Math.round(p.dist*K.FUEL_PER_DIST/Math.sqrt(driveSpeed(G)));
  if(G.earth.fuel<f) return 'fuel';
  return 'ok';
}
/* v5.32 (Nikita's run 16.11, pp. 3 and 7: «цена топливом за отправку вообще никакая. Надо больше намного… дальше летишь — больше сжигаешь»):
   what a hull with settlers burns to leave — the departure price x K.FOUND_FUEL. The one place the price is counted: canDepart(…,true),
   colonize, the window of a free world and the bots all ask here. The evacuation courier, a search and every run of a line pay the old price. */
function foundFuel(G,pid){ var p=planet(pid); return p?Math.max(1,Math.round(p.dist*K.FUEL_PER_DIST*K.FOUND_FUEL/Math.sqrt(driveSpeed(G)))):0 }

function launch(G,s,pid,job,cargo){
  var p=planet(pid);
  var f=Math.round(p.dist*K.FUEL_PER_DIST/Math.sqrt(driveSpeed(G)));
  G.earth.fuel-=f; fl(G,'fuel.run',-f); if(f>0) openRes(G,'fuel');
  s.cargo={metal:0,food:0,fuel:0,parts:0,people:0};
  for(var k in cargo){s.cargo[k]=cargo[k]; G.earth[k==='people'?'people':k]-=cargo[k]; fl(G,k+'.send',-cargo[k]);}
  G.ledger.metalOut+=(cargo.metal||0);
  s.waiting=false; s.from=null; s.to=null; s.pend=null;
  s.origin='earth'; s.dest=pid; s.target=pid;
  s.mode='transit'; s.at=null; s.dir='out'; s.t=legDays(G,'earth',pid,s); s.total=s.t; s.job=job; s.reserve=false;
}

/* v4.14: when no free hull at Earth can lift a world — the nearest rated hull on its way home, or null */
function nextHome(G,pid,cls){ var p=planet(pid), best=null; if(!p) return null;
  for(var i=0;i<G.ships.length;i++){ var s=G.ships[i]; if(s.mode==='dead'||s.mode==='missing'||s.mutiny) continue; if(!canReachSector(s,p.sec)) continue; if(cls&&HULLS[s.hull].key!==cls) continue;
    var t = s.mode==='building' ? s.t : (s.mode==='transit' ? (s.dest==='earth' ? s.t : s.t+legDays(G,s.dest,'earth',s)) : (s.at==='earth' ? 0 : legDays(G,s.at,'earth',s)));
    if(best===null||t<best.t) best={id:s.id,t:t} }
  return best }
function enRoute(G,pid){ for(var i=0;i<G.ships.length;i++){ var o=G.ships[i]; if(o.mode==='transit'&&o.job==='colonize'&&o.dest===pid) return o } return null }
function foundParty(G,s,pid){ return Math.max(0,Math.floor(Math.min(popCap(planet(pid)), s.cap, G.earth.people-K.EARTH_KEEP-K.FOUND_KEEP))) }
function colonize(G,shipId,pid,people,food,hubTo){
  var s=shipById(G,shipId); if(!s) return 'noship';
  var chk=canDepart(G,s,pid,true,hubTo); if(chk!=='ok') return chk;
  if(G.colonies[pid]) return 'taken';
  if(enRoute(G,pid)) return 'enroute';   // v4.8 (Nikita, 27.09: prologue soft-lock — two founding hulls to the same farm)
  /* v4.4 (Nikita, 25.09: "зачем мне выбирать, сколько посадить — ненужное действие"): the founding party
     is as many as the world can use, the hold can carry and Earth can spare. The old arguments are ignored. */
  people=foundParty(G,s,pid);
  if(people<K.MIN_FOUND) return 'people';
  var f=foundFuel(G,pid);
  G.earth.fuel-=f; G.earth.people-=people; fl(G,'fuel.found',-f); fl(G,'people.found',-people); openRes(G,'fuel');   // v4.34: fuel opens with the first settlers' price
  s.cargo={metal:0,food:0,fuel:0,parts:0,people:people};
  s.job='colonize'; s.origin='earth'; s.dest=pid; s.at=null; s.waiting=false;
  s.mode='transit'; s.dir='out'; s.t=legDays(G,'earth',pid,s); s.total=s.t;
  log(G,'launch_colony',{n:s.id,p:pid,people:people});
  return 'ok';
}

/* A line is always world <-> Earth. Only Earth consumes, so a leg between two
   colonies was a second way to do the same thing and doubled the UI for nothing
   (Nikita, 22.09). `to` is accepted and ignored so old calls still work. */
function setLine(G,shipId,from,to){
  var s=shipById(G,shipId); if(!s) return 'noship';
  if(from==='earth') from=to;                  // tolerate either argument order
  if(!from||from==='earth') return 'samenode';
  to=lineTo(G,from);   // nodes-1.00: to Earth or to the world's hub
  if(from!=='earth'&&!G.colonies[from]) return 'nocolony';
  if(to!=='earth'&&!G.colonies[to]) return 'nocolony';
  if(s.mode==='dead') return 'noship';
  if(s.mode==='missing') return 'lost';
  if(s.mutiny) return 'mutiny';
  if(!lineOk(G,s,from)) return 'range';
  if(s.mode==='building'||s.mode==='transit'){ s.pend={from:from,to:to}; s.lineFor=null; s.moveTo=null; return 'queued' }   // v4.34: one line at a time
  if(from!=='earth'&&G.reserves[from]<=0&&planet(from)&&planet(from).kind!=='works'&&pileLeft(G,from)<1&&!isHub(G,from)) return 'depleted';   // v4.9/v4.11
  s.pend=null; s.from=from; s.to=to; s.auto=true; s.policy=null; s.homeOnly=null; s.reserve=false;
  if(s.mode==='idle'){ if(!s.at) s.at='earth'; var r=sail(G,s); if(r!=='ok') return r }
  return 'ok';
}
/* v3.8.1 (log 57539013, tester: "нельзя было снять судно"): a line ordered while the hull was in transit
   sat in s.pend, and Release only cleared from/to — the hull came home and took the queued line anyway.
   v4.34: a hull still in the yards for a line comes out free. */
function clearLine(G,shipId){var s=shipById(G,shipId);if(s){ s.from=null;s.to=null;s.pend=null;s.moveTo=null;s.lineFor=null }return 'ok'}
/* v4.31 (Nikita, 13.10, F-36): 'move to → world' under a hull of the line panel — off its line and onto the other world's line.
   A refusal leaves the hull where it was: the cheap checks run first, a refusal from sail() is rolled back. */
function moveLine(G,shipId,pid){
  var s=shipById(G,shipId); if(!s||s.mode==='dead') return 'noship';
  if(s.mode==='missing') return 'lost';
  if(s.mutiny) return 'mutiny';
  var p=planet(pid); if(!p||!G.colonies[pid]) return 'nocolony';
  if((s.from||(s.pend&&s.pend.from))===pid) return 'samenode';
  if(!lineOk(G,s,pid)) return 'range';
  if(G.reserves[pid]<=0&&p.kind!=='works'&&pileLeft(G,pid)<1&&!isHub(G,pid)) return 'depleted';
  /* v4.32 (Nikita, 13.10: 'перевод по готовности, никаких очередей или наслоений'): a hull in flight only remembers the order
     (s.moveTo) and changes line when she docks — see the docking step in tick. */
  if(s.mode==='transit'){ s.moveTo=pid; return 'queued' }
  s.moveTo=null;
  var snap={from:s.from,to:s.to,pend:s.pend,lineFor:s.lineFor,auto:s.auto,policy:s.policy,homeOnly:s.homeOnly,reserve:s.reserve,waiting:s.waiting};
  clearLine(G,shipId); var r=setLine(G,shipId,pid,'earth');
  if(r!=='ok'&&r!=='queued'){ if(!s.mutiny){ for(var f in snap) s[f]=snap[f] } return r }   // sail refused (fuel, crew…): the hull goes back where it was
  return r }
/* ---------- v4.34: lines are manned by hand (Nikita, 14–15.10) ----------
   The v4.6 standing order ('two haulers on Mire', the yards filling it, renewal, retiring the extra hulls) is gone.
   A line is the hulls on it: the player puts a free hull on it, moves one from another line, or orders a new hull for it.
   A hull that is lost, refuses the Night or comes home from a spent world is not replaced by anyone. */
var CLASSES=['courier','hauler','freighter'];
function pileLeft(G,pid){ var c=G.colonies[pid], p=planet(pid); if(!c||!p) return 0; if(c.exHub) return depotKinds(G,pid).reduce(function(a,q){ return a+Math.floor(c.store[q]||0) },0); return Math.floor(c.store[p.kind==='works'?'parts':p.dep]||0) }   // v4.11: what is still on the surface
function shipClass(s){ return HULLS[s.hull]?HULLS[s.hull].key:'courier' }
function onLine(G,pid){ var out=[]; for(var i=0;i<G.ships.length;i++){ var o=G.ships[i]; if(o.mode==='dead') continue;
  if((o.from===pid&&o.to)||(o.pend&&o.pend.from===pid)||(o.lineFor===pid&&o.mode==='building')) out.push(o) } return out }
function lineCount(G,pid,cls){ var n=0, ships=onLine(G,pid); for(var i=0;i<ships.length;i++){ if(shipClass(ships[i])===cls) n++ } return n }
/* the hull of a given generation. v4.31 (Nikita, 13.10, F-36): an order always takes the current generation */
function hullAt(cls,gen){ for(var i=0;i<HULLS.length;i++){ if(HULLS[i].key===cls&&HULLS[i].gen===gen) return i } return null }
function currentHull(G,cls){ var best=null; for(var i=0;i<HULLS.length;i++){ var h=HULLS[i]; if(h.key!==cls) continue; if(h.gen>(G.gen||0)) continue; if(best===null||h.gen>HULLS[best].gen) best=i } return best }
/* why a new hull of this class cannot be ordered for this line right now; 'ok' when it can */
/* v4.42 (Nikita, 24.10): the hull the yards offer in this class — the current generation, or the one before it while the
   current one wants more parts than Earth holds (a new drive eats the parts; the yards must not stand idle for it).
   pid: the line's world — the older hull must reach it. Falls back to the current hull when the older one does not help. */
function orderHull(G,cls,pid){ var hi=currentHull(G,cls); if(hi===null) return null; var h=HULLS[hi];
  if(G.earth.parts>=(h.parts||0)) return hi;
  var best=null; for(var i=0;i<HULLS.length;i++){ var o=HULLS[i];
    if(o.key!==cls||o.gen>=h.gen||o.gen<(G.gen||0)-K.GEN_OVERLAP||G.earth.parts<(o.parts||0)||reach(G)<o.reach) continue;
    if(pid&&!lineOk(G,{hull:i},pid)) continue;
    if(best===null||o.gen>HULLS[best].gen) best=i }
  return best===null?hi:best }
function orderCheck(G,pid,cls,hull){
  if(!G.colonies[pid]) return 'nocolony';
  if(CLASSES.indexOf(cls)<0) return 'noclass';
  var hi=(hull===undefined||hull===null)?currentHull(G,cls):hull; if(hi===null||!HULLS[hi]||HULLS[hi].key!==cls) return 'locked';
  if(HULLS[hi].gen<(G.gen||0)-K.GEN_OVERLAP) return 'retired';
  var h=HULLS[hi], p=planet(pid);
  if(reach(G)<h.reach) return 'locked';
  if(!lineOk(G,{hull:hi},pid)) return 'range';
  if(G.reserves[pid]<=0&&p.kind!=='works'&&pileLeft(G,pid)<1&&!isHub(G,pid)) return 'depleted';   // nothing to carry: the seam is dead and the pile is gone
  for(var i=0;i<G.ships.length;i++){ var o=G.ships[i]; if(o.job==='evac'&&o.dest===pid&&o.mode==='transit') return 'evacuating' }   // the world is being lifted
  if(G.night&&nightLeft(G)<h.days+K.MUTINY_MIN*legDays(G,pid,lineTo(G,pid),{hull:hi})*2) return 'orderNight';   // no crew would sign — the yard time counts too (v4.14)
  if(G.earth.metal<h.metal||G.earth.fuel<h.fuel||G.earth.parts<(h.parts||0)) return 'cost';
  if(G.earth.people-K.EARTH_KEEP<(h.crew||0)) return 'crew';
  return 'ok';
}
/* order a new hull of the current generation for this line: paid now, she takes the line when she leaves the yards */
function orderFor(G,pid,cls,hull){   // hull: v4.42 — the one orderHull offers; by default the current generation
  var hi=(hull===undefined||hull===null)?currentHull(G,cls):hull;
  var r=orderCheck(G,pid,cls,hi); if(r!=='ok') return r;
  r=buildShip(G,hi); if(r!=='ok') return r;
  var ns=G.ships[G.ships.length-1]; ns.lineFor=pid; ns.pend={from:pid,to:'earth'};
  log(G,'yard_line',{n:ns.id,p:pid,g:hullGen(ns)});
  return 'ok';
}
/* v4.34: a save from before manual lines — the standing orders are dropped, the hulls on the lines stay where they are */
/* nodes-1.02: Earth's exchange — get n of one resource for two others, at once. G.stats.ex: exchanges made */
var EX_RES=['metal','food','fuel','parts'];
function exVal(r){ return K['EX_V'+String(r).toUpperCase()] }
function exchangeCost(G,get,a,b,n){ var w=n*exVal(get)*K.EX_K/2, o={}; o[a]=Math.ceil(w/exVal(a)); o[b]=Math.ceil(w/exVal(b)); return o }
function exchangeCheck(G,get,a,b,n){
  if(EX_RES.indexOf(get)<0||EX_RES.indexOf(a)<0||EX_RES.indexOf(b)<0) return 'exRes';
  if(get===a||get===b||a===b) return 'exSame';
  if(!isOpen(G,get)||!isOpen(G,a)||!isOpen(G,b)) return 'exClosed';
  if(!(n>=1)) return 'exNone';
  var c=exchangeCost(G,get,a,b,n);
  if(G.earth[a]<c[a]) return a; if(G.earth[b]<c[b]) return b;
  return 'ok' }
function exchange(G,get,a,b,n){ n=Math.floor(n); var r=exchangeCheck(G,get,a,b,n); if(r!=='ok') return r;
  var c=exchangeCost(G,get,a,b,n), E=G.earth; E[a]-=c[a]; E[b]-=c[b]; E[get]+=n; fl(G,a+'.exch',-c[a]); fl(G,b+'.exch',-c[b]); fl(G,get+'.exch',n);
  G.stats.ex=(G.stats.ex||0)+1;
  log(G,'exchange',{r:get,n:n,a:a,x:c[a],b:b,y:c[b]});
  return 'ok' }
function upgradeSave(G){
  if(!G.opened) G.opened={food:0,metal:0,fuel:0,parts:0};   // v4.34: an older save burns as it did — every resource open from day 0
  if(G.lines===undefined) return;   // every save since v4.6 carries G.lines; a v4.34 game never does
  delete G.lines;
  for(var i=0;i<G.ships.length;i++){ var s=G.ships[i]; if(s.retire!==undefined) delete s.retire; if(s.replaces!==undefined) delete s.replaces; if(s.successor!==undefined) delete s.successor }
}
function setAuto(G,shipId,pid){ return setLine(G,shipId,'earth',pid) }
function setAutoOld(G,shipId,pid){
  var s=shipById(G,shipId); if(!s) return 'noship';
  if(!G.colonies[pid]) return 'nocolony';
  s.route=pid; s.auto=true; s.policy=null;
  if(s.mode==='idle'&&s.at==='earth'){ var r=runRoute(G,s); if(r!=='ok') return r }
  return 'ok';
}
function setPolicy(G,shipId,pid,deliver,collect){
  var s=shipById(G,shipId); if(!s) return 'noship';
  if(!G.colonies[pid]) return 'nocolony';
  s.route=pid; s.auto=false;
  s.policy={ deliver:{metal:(deliver&&deliver.metal)|0, food:(deliver&&deliver.food)|0,
                      parts:(deliver&&deliver.parts)|0, people:(deliver&&deliver.people)|0},
             collect:{metal:(collect&&collect.metal)|0, food:(collect&&collect.food)|0,
                      fuel:(collect&&collect.fuel)|0, parts:(collect&&collect.parts)|0} };
  if(s.mode==='idle'&&s.at==='earth'){ var r=runRoute(G,s); if(r!=='ok') return r }
  return 'ok';
}
function setRoute(G,shipId,pid,out,take){
  var s=shipById(G,shipId); if(!s) return 'noship';
  if(!G.colonies[pid]) return 'nocolony';
  s.route=pid;
  s.out={metal:(out&&out.metal)|0, food:(out&&out.food)|0, parts:(out&&out.parts)|0, people:(out&&out.people)|0};
  var d={metal:0,food:0,fuel:0,parts:0};
  if(take){ for(var tk in d) d[tk]=Math.max(0,(take[tk]|0)) }
  else { d[planet(pid).dep]=s.cap }
  s.take=d;
  
  if(s.mode==='idle'&&s.at==='earth'){var r=runRoute(G,s); if(r!=='ok'){return r}}
  return 'ok';
}
function dispatch(G,shipId,pid,out,take){
  var s=shipById(G,shipId); if(!s) return 'noship';
  if(s.mode!=='idle'||s.at!=='earth') return 'busy';
  var r=setRoute(G,shipId,pid,out,take);
  return r;
}
function repeatRun(G,shipId){
  var s=shipById(G,shipId); if(!s) return 'noship';
  if(!s.route) return 'noroute';
  if(s.mode!=='idle'||s.at!=='earth') return 'busy';
  return runRoute(G,s);
}
function clearRoute(G,shipId){var s=shipById(G,shipId);if(s)s.route=null;return 'ok'}

function runRoute(G,s){
  var pid=s.route; if(!pid) return 'noroute';
  var chk=canDepart(G,s,pid); if(chk!=='ok') return chk;
  launch(G,s,pid,'haul',{});
  return 'ok';
}



function abandon(G,shipId,pid){
  var s=shipById(G,shipId); if(!s) return 'noship';
  if(!HULLS[s.hull]||HULLS[s.hull].key!=='courier') return 'evacCourier';   // v4.18 (Nikita, 04.10): only a courier lifts a settlement
  var c=G.colonies[pid]; if(!c) return 'nocolony';
  for(var i=0;i<G.ships.length;i++){ var o=G.ships[i]; if(o.job==='evac'&&o.dest===pid&&o.mode==='transit') return 'evacuating' }
  var chk=canDepart(G,s,pid); if(chk!=='ok') return chk;
  var lt=liftLate(G,pid,s); if(lt) return lt;   // v4.33: she would not be home before the Night; v5.41: nor there before her ring goes dark
  if(c.kit){ G.earth.metal+=c.kit.metal; G.earth.parts+=c.kit.parts; fl(G,'metal.refund',c.kit.metal); fl(G,'parts.refund',c.kit.parts); c.kit=null }   // v4.4: a kit not yet shipped goes back to the yards
  launch(G,s,pid,'evac',{});
  if(c.evacQ){ delete c.evacQ; delete c.evacWait }
  log(G,'launch_evac',{n:s.id,p:pid});
  return 'ok';
}
/* v5.34 (Nikita's run 16.11, p.9: «хочу, чтобы можно было поставить эвакуацию на очередь… Нажал эвакуация и как только всё вывезутся
   сразу же вылетит курьер забирать людей»; on the answer, 16.11: «Я хочу нажать эвакуация и курьер заберёт людей когда надо. Когда
   планета совсем опустеет»): an evacuation put in the queue. The line keeps hauling; on the day the seam is dead and the surface bare,
   the free courier that lifts the most of them, soonest, sails on her own. A works never empties and a world already bare needs no
   queue — those are lifted at once, as before.
   evacPick: the free courier at Earth that can lift everyone and gets there first, else the biggest; none that would miss the Night
   (the window's choice, moved here from ui.js so the queue picks the same hull) */
function evacPick(G,pid){ var c=G.colonies[pid], p=planet(pid), pop=c?Math.floor(c.pop):0; if(!p) return null;
  var list=G.ships.filter(function(s){ return s.mode==='idle'&&s.at==='earth'&&!s.mutiny&&!s.crewWait&&!(s.from&&s.to)&&!s.pend&&!s.job&&canReachSector(s,p.sec)&&
    shipClass(s)==='courier'&&!liftLate(G,pid,s) });
  if(!list.length) return null;
  var rs=function(s){ return s.reserve?1:0 };   // v4.50 (Claude's playtest 04.11): a hull kept for the ark goes last (Claude — awaiting review)
  var fit=list.filter(function(s){ return s.cap>=pop }).sort(function(a,b){ return rs(a)-rs(b)||legDays(G,pid,'earth',a)-legDays(G,pid,'earth',b)||a.cap-b.cap });
  if(fit.length) return fit[0];
  return list.sort(function(a,b){ return rs(a)-rs(b)||b.cap-a.cap })[0] }
function evacBare(G,pid){ var p=planet(pid), c=G.colonies[pid]; if(!p||!c||p.kind==='works'||G.reserves[pid]===Infinity||G.reserves[pid]>0) return false;
  var pile=c.hub?depotKinds(G,pid).reduce(function(a,q){ return a+Math.floor(c.store[q]||0) },0):pileLeft(G,pid);   // a hub: its whole depot (the reviewer of v5.34: the queue lost a hub's store)
  return pile<1 }
function canQueueEvac(G,pid){ var c=G.colonies[pid], p=planet(pid); if(!c||!p) return 'nocolony';
  if(p.kind==='works'||G.reserves[pid]===Infinity) return 'evacQWorks';
  if(c.evacQ) return 'evacQueued';
  for(var i=0;i<G.ships.length;i++){ var o=G.ships[i]; if(o.job==='evac'&&o.dest===pid&&o.mode==='transit') return 'evacuating' }
  if(evacBare(G,pid)) return 'evacQBare';
  return 'ok' }
function queueEvac(G,pid){ var r=canQueueEvac(G,pid); if(r!=='ok') return r;
  G.colonies[pid].evacQ=G.day; log(G,'evac_queued',{p:pid}); return 'ok' }
function unqueueEvac(G,pid){ var c=G.colonies[pid]; if(!c||!c.evacQ) return 'evacNotQueued';
  delete c.evacQ; delete c.evacWait; log(G,'evac_unqueued',{p:pid}); return 'ok' }
/* every day: a queued world that is bare sends for its courier; none free (or not fuel enough) — it waits, said once */
function evacQueueTick(G){ for(var k in G.colonies){ var c=G.colonies[k]; if(!c.evacQ||!evacBare(G,k)) continue;
  var s=evacPick(G,k), r=s?abandon(G,s.id,k):'evacNoHull';
  if(!s&&G.night&&G.ships.some(function(o){ return o.mode==='idle'&&o.at==='earth'&&!o.job&&shipClass(o)==='courier'&&!(o.from&&o.to) })) r='evacLate';   // couriers at home, none back before the Night
  if(r==='ok'){ log(G,'evac_auto',{p:k,n:s.id}); continue }
  if(r==='evacuating'){ delete c.evacQ; delete c.evacWait; continue }
  if(c.evacWait!==r){ c.evacWait=r; log(G,'evac_wait',{p:k,k:Math.floor(c.pop)}) } } }


function search(G,shipId,missId){
  var s=shipById(G,shipId); if(!s) return 'noship';
  var m=null;for(var i=0;i<G.ships.length;i++)if(G.ships[i].id===missId&&G.ships[i].mode==='missing')m=G.ships[i];
  if(!m) return 'nomissing';
  var where = m.dest&&m.dest!=='earth' ? m.dest : (m.origin&&m.origin!=='earth' ? m.origin : m.target);
  if(!where||!planet(where)) return 'noplanet';
  var chk=canDepart(G,s,where); if(chk!=='ok') return chk;
  launch(G,s,where,'search',{});
  s.searchFor=missId;
  log(G,'launch_search',{n:s.id,m:missId});
  return 'ok';
}

/* the drive programme is repeatable: every mark cuts crossings and signal lag
   again, costs more parts than the last, and demands more reach. There is no
   final mark, which is where the endless half of the progression lives. */
function drivePrice(G,lvl){   // v5.45: metal and fuel of launching the next generation — only of what the player has already opened; v5.47: lvl — the price of another mark (the gift's fallback)
  var l=Math.min(lvl===undefined?(G.driveLvl||0):Math.max(0,lvl),K.DRIVE_PRICE.metal.length-1), c={};
  if(isOpen(G,'metal')) c.metal=K.DRIVE_PRICE.metal[l];
  if(isOpen(G,'fuel')) c.fuel=K.DRIVE_PRICE.fuel[l];
  return c }
function startDrive(G){   // v5.44 (Nikita 19.11, p.17): the programme is the empire's, not a world's — no works world is named; G.drive is a flag (an old save holds a world's id: truthy all the same)
  if(G.drive) return 'running';
  if((G.driveLvl||0)>=K.GEN_LAST) return 'genlast';   // v5.41: Generation VII is the last
  if(hackWait(G,'drive')) return 'hack';
  if(driveAhead(G)) return 'driveahead';   // v5.47 (Nikita 30.11): chart first — the ring is driveAhead(G), counted from 1
  if(settledCount(G)<driveReachFor(G)) return 'settled';
  var hasW=false, hasPop=false;   // the rule stays: some works world stands with hands enough — which one is nobody's choice
  for(var wk0 in G.colonies){ if(planet(wk0).kind==='works'){ hasW=true; if(G.colonies[wk0].pop>=K.DRIVE_POP) hasPop=true } }
  if(!hasW) return 'notworks';
  if(!hasPop) return 'pop';
  var dp=drivePrice(G);   // v5.45: the last gate — Earth pays metal and fuel to launch the generation
  if(dp.metal&&G.earth.metal<dp.metal) return 'metal';
  if(dp.fuel&&G.earth.fuel<dp.fuel) return 'fuel';
  if(dp.metal){ G.earth.metal-=dp.metal; fl(G,'metal.drive',-dp.metal) }
  if(dp.fuel){ G.earth.fuel-=dp.fuel; fl(G,'fuel.drive',-dp.fuel) }
  G.drivePaid={metal:dp.metal||0,fuel:dp.fuel||0};   // v5.47: what this launch really cost — the mark's gift gives it back (driveMark)
  G.drive=1; G.driveWork=G.driveBank||0; G.driveBank=0;   // v5.35: an engine core found on a world waits for the programme
  for(var wk in G.colonies){ if(planet(wk).kind==='works'){
    fl(G,'s.parts.drive',-(G.colonies[wk].store.parts||0)); G.driveWork+=(G.colonies[wk].store.parts||0); G.colonies[wk].store.parts=0 } }
  var fromHome=Math.min(G.earth.parts, Math.max(0,driveWorkFor(G)-G.driveWork));   // the yards ship their stock to the programme; v5.35 (the reviewer): no more than it still needs
  G.earth.parts-=fromHome; fl(G,'parts.drive',-fromHome); G.driveWork+=fromHome; if(fromHome>0) openRes(G,'parts');
  log(G,'drive_started',{n:G.driveLvl+1});
  if(G.driveWork>=driveWorkFor(G)) driveDone(G);
  return 'ok';
}
function driveDone(G){
  G.driveWork=0; G.drive=null;
  if(G.hackGate){ hackPush(G,{k:'drive',g:(G.driveLvl||0)+1}); return }
  driveMark(G) }
function driveMark(G){
  G.driveLvl=(G.driveLvl||0)+1;
  G.gen=G.driveLvl; ensureGen(G.gen);
  G.pauseNow=true; log(G,'drive_mark',{n:G.driveLvl+1,s:sectorLimit(G.gen)});
  /* v5.47 (Nikita 30.11, «resources and next gen ship»): the gift of a new generation. Here, not in driveDone: with the hack gate on the
     mark takes hold only at hackWin, so both paths give it once */
  var gh=[], mi, gs; for(mi=0;mi<K.MILE_GEN_HULLS;mi++){ gs=giveHull(G,'hauler')||giveHull(G,'courier'); if(gs) gh.push(gs) }
  var mg=mileGift(G,G.drivePaid||drivePrice(G,G.driveLvl-1),K.MILE_GEN); G.drivePaid=null;   // an old save in mid-programme, or the debug button: the table price of this mark
  if(gh.length||mg.metal||mg.fuel) log(G,'gift_gen',{g:G.gen,c:gh.length?shipClass(gh[0]):'',n:gh.length?gh[0].id:0,k:gh.length,m:mg.metal,f:mg.fuel});
  if(G.arkMark!==null&&G.arkMark!==undefined&&G.driveLvl>=G.arkMark)
    log(G,'ark_drive',{g:G.driveLvl,w:Math.round(arkWake(G)*100),y:G.night});
}
function researchHyper(G){ return 'notworks' }

/* ---------- the hack: the Helm wakes the crew that runs what was just won ----------
   Nikita, 04.11: «мини игра, которая появляется, когда ты открываешь новое поколение двигателя + думаю за уровень ковчега надо
   тоже». A finished drive mark and a paid ark level do not take hold until the hack is won (web/hack.js, the serpent). Losing
   costs nothing and has no way around it (Nikita, 04.11: «обязателен, без обхода»); the clock stands while it is open.
   The gate is on only in a run the interface started (G.hackGate) — the bots, fuzz and the core scenarios never meet it.
   G.hackQ — the hacks waiting, oldest first: {k:'drive',g} (g — the generation index it opens) | {k:'ark',l} (l — the ring the purchase reaches);
   G.hacks — hacks won this run; the next one is at level hacks+1, up to K.HACK_TOP */
function hackPush(G,h){ (G.hackQ=G.hackQ||[]).push(h); G.pauseNow=true }
function hackNext(G){ return (G.hackQ&&G.hackQ[0])||null }
function hackWait(G,k){ return (G.hackQ||[]).some(function(h){ return h.k===k }) }
function hackLevel(G){ return Math.min(K.HACK_TOP,(G.hacks||0)+1) }
function hackWin(G){
  var h=hackNext(G); if(!h) return 'nohack';
  G.hackQ.shift(); G.hacks=(G.hacks||0)+1;
  if(h.k==='drive') driveMark(G);
  else G.ark.woke=Math.max(G.ark.woke||0,h.l);
  return 'ok' }

/* ---------- the Long Night and the ark ----------
   v5.41: the third ring (or the year 1000) no longer dates the Night — it opens the ark (openArk: the hive can be bought, the ark's drive
   mark is set as the date used to set it). The date comes with the door (openDoor). nightKnown — the ark chapter is open (either way);
   G.night — the Night has a date. revealNight stays: an old save's way, and the scenarios' hook for a dated Night */
var RING_RN=['I','II','III','IV','V','VI','VII','VIII','IX','X'];
function ringRn(i){ return RING_RN[i]||String(i+1) }   // v5.41: «ring VII» in the door's lines
function nightKnown(G){ return !!(G.night||G.arkOpen) }
function openArk(G){ if(nightKnown(G)) return;
  G.arkOpen=G.day; G.pauseNow=true;
  G.arkMark=Math.min(K.GEN_LAST,Math.max(K.ARK_DRIVE_MIN,(G.driveLvl||0)+K.ARK_ABOVE));
  log(G,'night_known',{r:ringRn(K.RING_LAST-1)}) }
function canDoor(G){ if(G.over) return 'over'; if(G.night) return 'doorOpen'; if(SECTORS.length<K.RING_LAST) return 'doorRings'; return 'ok' }
function openDoor(G){ var r=canDoor(G); if(r!=='ok') return r;
  if(!nightKnown(G)) openArk(G);
  G.night=G.day+K.DOOR_YEARS; G.nightSeen=true; G.pauseNow=true;
  var D=G.door={at:G.day,dark:{},out:{}}, L=K.DOOR_DARK;
  for(var i=0;i<SECTORS.length;i++) D.dark[i]=G.day+(i<L.length?L[i]:L[L.length-1]);
  log(G,'door_opened',{y:G.night,n:K.DOOR_YEARS,r:ringRn(SECTORS.length-1),d:D.dark[SECTORS.length-1]-G.day});
  return 'ok' }
function ringShakes(G,sec){ var d=ringDarkAt(G,sec); return d!==null&&!ringOut(G,sec)&&d-G.day<=K.TREMOR_YEARS }
function tremorMult(G,sec){ return ringShakes(G,sec)?K.TREMOR_OUT:1 }
function ringOut(G,sec){ return !!(G.door&&G.door.out[sec]!==undefined) }
function ringDarkAt(G,sec){ return G.door&&G.door.dark[sec]!==undefined ? G.door.dark[sec] : null }
/* the day a world is lost: its ring going dark, or the Night */
function worldEnd(G,pid){ if(!G.night) return null; var p=planet(pid), d=p?ringDarkAt(G,p.sec):null; return d===null?G.night:Math.min(d,G.night) }
function worldLeft(G,pid){ var e=worldEnd(G,pid); return e===null?null:Math.max(0,e-G.day) }
function ringWorlds(G,sec){ var c=0, h=0; for(var k in G.colonies){ if(planet(k).sec===sec){ c++; h+=Math.floor(G.colonies[k].pop) } } return {c:c,h:h} }
/* hulls a dark ring would take: idle at one of its worlds, or flying to one (as ringDark counts them) */
function ringHulls(G,sec){ var n=0; for(var i=0;i<G.ships.length;i++){ var s=G.ships[i]; if(s.mode==='dead'||s.mode==='building') continue;
    var here = s.mode==='idle'&&s.at&&s.at!=='earth' ? s.at : ((s.mode==='transit'||s.mode==='missing')&&s.dest&&s.dest!=='earth' ? s.dest : null), ph=here&&planet(here);
    if(ph&&ph.sec===sec) n++ } return n }
function doorTick(G){ var D=G.door; for(var i in D.dark){ if(D.out[i]!==undefined) continue; var left=D.dark[i]-G.day;
    if(left===K.TREMOR_YEARS){ var tw=ringWorlds(G,+i); log(G,'ring_tremor',{r:ringRn(+i),n:left,c:tw.c,h:tw.h,s:ringHulls(G,+i)}) }   // v5.42; s — the UI toasts it only when something is there
    if(left===K.DARK_WARN){ var w=ringWorlds(G,+i); if(w.c||ringHulls(G,+i)) G.pauseNow=true; log(G,'ring_dark_near',{r:ringRn(+i),n:left,c:w.c,h:w.h}) }   // an empty ring: in the log, no toast
    if(left<=0) ringDark(G,+i) } }
function ringDark(G,sec){ G.door.out[sec]=G.day; var lw=0, lp=0, ls=0, lc=0, k, i, s, o;
  for(k in G.colonies){ if(planet(k).sec!==sec) continue; var c=G.colonies[k]; lw++; lp+=Math.floor(c.pop);
    flowClose(G,c); delete G.colonies[k]; feedersHome(G,k);
    for(i=0;i<G.ships.length;i++){ o=G.ships[i]; if(o.from===k||o.to===k){ o.from=null; o.to=null } if(o.pend&&o.pend.from===k) o.pend=null; if(o.lineFor===k) o.lineFor=null; if(o.moveTo===k) o.moveTo=null }
    log(G,'world_dark',{p:k,n:Math.floor(c.pop)}) }
  for(i=0;i<G.ships.length;i++){ s=G.ships[i]; if(s.mode==='dead'||s.mode==='building') continue;
    var here = s.mode==='idle'&&s.at&&s.at!=='earth' ? s.at : ((s.mode==='transit'||s.mode==='missing')&&s.dest&&s.dest!=='earth' ? s.dest : null), ph=here&&planet(here);
    if(!ph||ph.sec!==sec) continue;
    var cr=s.crew||0; lc+=cr; ls++; lp+=Math.floor((s.cargo&&s.cargo.people)||0);
    s.mode='dead'; s.crew=0; s.from=null; s.to=null; s.pend=null; s.job=null; G.stats.lost++; hubFoundBack(G,s); G.earth.lostCrew=(G.earth.lostCrew||0)+cr }
  G.stats.dark=(G.stats.dark||0)+lp+lc; if(lw||ls) G.pauseNow=true;   // an empty ring goes dark in the log only
  log(G,'ring_dark',{r:ringRn(sec),c:lw,h:lp,s:ls,k:lc}) }
/* a lift that comes too late: she would reach the world after its ring went dark, or be home after the Night */
function liftLate(G,pid,s){ if(!G.night) return false; var l=legDays(G,'earth',pid,s), e=worldEnd(G,pid);
  if(G.day+l>=e&&e<G.night) return 'evacDark';   // the reviewer: its own reason — the ring goes dark before she is there
  return G.day+l>=e||G.day+l*2>G.night ? 'evacLate' : false }
function revealNight(G){
  if(G.night) return;
  G.night=G.day+K.NIGHT_YEARS; G.pauseNow=true;
  if(G.arkMark===null||G.arkMark===undefined) G.arkMark=Math.min(K.GEN_LAST,Math.max(K.ARK_DRIVE_MIN,(G.driveLvl||0)+K.ARK_ABOVE));   // v4.4: two marks above, not one; v5.41: set once, capped
  log(G,'night_dated',{y:G.night,n:K.NIGHT_YEARS});
}
/* ---------- v4.0: the second date ---------- */
function workAt(l){ return Math.round(K.DRIVE_WORK*Math.pow(K.DRIVE_WORK_GROW,l)) }
function reachAt(l){ return K.DRIVE_REACH+K.DRIVE_REACH_GROW*l }
function arkReady(G){ return G.arkMark!==null&&G.arkMark!==undefined&&(G.driveLvl||0)>=G.arkMark }
/* when the drive reaches generation index `target` at the pace the works keep now.
   st: done | ok (y = year) | reach (the next mark wants more worlds) | host (no works world can host) | stalled (no parts coming in).
   rn = the reach the last mark on the way will want; the date assumes you get there. */
function driveForecast(G,target){
  var lvl=G.driveLvl||0;
  if(lvl>=target) return {st:'done'};
  var r=settledCount(G), rn=reachAt(target-1);
  if(!G.drive){
    if(r<reachAt(lvl)) return {st:'settled',n:reachAt(lvl),r:r,rn:rn};
    var host=false; for(var k in G.colonies){ var c=G.colonies[k]; if(planet(k).kind==='works'&&c.pop>=K.DRIVE_POP) host=true }
    if(!host) return {st:'host',rn:rn};
  }
  var have=G.drive? G.driveWork : G.earth.parts;
  if(!G.drive) for(var k2 in G.colonies){ if(planet(k2).kind==='works') have+=(G.colonies[k2].store.parts||0) }
  var left=Math.max(0,workAt(lvl)-have);
  for(var l=lvl+1;l<target;l++) left+=workAt(l);
  var rate=G.partsRate||0;
  if(rate<0.05) return {st:'stalled',rn:rn};
  return {st:'ok',y:G.day+Math.ceil(left/rate),left:Math.round(left),rate:rate,rn:rn};
}
/* v5.48: the end of the run on the Night (or earlier, by leaveNow): one rule for both. Sets G.over='night', boarded / souls / cargo / grounded. */
function endNight(G){
  G.left=leftBehind(G); G.over='night';
  var cv=arkConvoy(G);
  if(!arkReady(G)||arkRings(G)<1){
    /* v5.51 (Nikita 21.12, «If player forgot he receive basic level of arc but not nothing»): no ready ark is no longer nobody.
       A basic ark leaves at the lowest level held (ring 1 at least): it takes who the hive holds (arkCaps), from Earth's people
       first and the crews at the pier after; they wake by the convoy's share as in the real ark; a small cargo (arkHold of that level).
       Earth with no people and no crews at the pier carries nobody (the old 'no ark'). */
    var lv=Math.max(1,arkRings(G)), bd=Math.min(arkBoard(G),arkCaps(lv));
    G.grounded=false; G.groundedWhy=null; G.basic=bd>0;
    if(bd<=0){ G.boarded=0; G.souls=0; G.wake=0; G.capsuled=0; G.cargo=null; log(G,'night',{s:0}); return }
    var take=Math.min(bd,Math.floor(G.earth.people)); G.earth.people=Math.max(0,G.earth.people-take);
    G.left.home=Math.max(0,G.left.home+arkSouls(G)-bd);   // leftBehind counted a ring-less ark as taking nobody: the basic ark takes bd
    G.boarded=bd; G.capsuled=Math.min(bd,arkCaps(lv)); G.souls=Math.floor(G.capsuled*cv.share+1e-9); G.wake=G.souls/G.boarded; G.convoy={have:cv.have,all:cv.all};
    G.cargo=arkCargo(G,lv);
    log(G,'night',{s:G.boarded});
    log(G,'ark_basic',{n:G.boarded,w:G.souls,l:lv,d:arkReady(G)?1:0});
    return;
  }
  G.boarded=arkSouls(G); G.souls=arkWakeN(G); G.wake=G.boarded>0?G.souls/G.boarded:0; G.capsuled=arkCapsuled(G); G.convoy={have:cv.have,all:cv.all};
  G.cargo=G.boarded>0?arkCargo(G):null;
  log(G,'night',{s:G.boarded});
  /* v4.14 (run 398763448 review): with no ark or nobody at home there is no departure to chronicle */
  if(G.boarded>0){ log(G,'ark_sailed',{s:G.boarded,b:G.left.home+G.left.hulls+G.left.colonies+G.left.transit});
    log(G,'ark_woke',{w:G.souls,s:G.boarded,g:G.driveLvl||0}) }
}
/* v5.51 (Nikita 21.12, «launch in 500 but player could launch early if he want»): the door open and the run not over — the ark may leave
   now. Nothing stops it: what stays on the colonies and in flight is lost (leaveCost says how many; the interface asks for a hold). */
function canLeave(G){ if(G.over) return 'over'; if(!G.night) return 'leaveDoor'; return 'ok' }
/* people lost if the ark left now: on living colonies and carried in flight (not Earth's own, who board; hulls' crews away are `crews`) */
function leaveCost(G){ var col=0, w=0, tr=0, k, i;
  for(k in G.colonies){ var pp=Math.floor(G.colonies[k].pop); col+=pp; if(pp>0) w++ }   // worlds with people on them, not worked-out ones
  for(i=0;i<G.ships.length;i++){ var s=G.ships[i]; if(s.mode==='dead') continue; tr+=Math.floor((s.cargo&&s.cargo.people)||0) }
  return { people:col+tr, worlds:w, colonies:col, flight:tr, crews:crewAway(G) } }
function leaveNow(G){ var r=canLeave(G); if(r!=='ok') return r;
  var lc=leaveCost(G);
  G.leftEarly=Math.max(0,G.night-G.day); G.stats.lostLeave=(G.stats.lostLeave||0)+lc.people+lc.crews;   // the books: the people the early launch leaves, as the dark rings book theirs (stats.dark)
  endNight(G); log(G,'left_early',{n:G.leftEarly,p:lc.people,w:lc.worlds}); return 'ok' }
/* v5.48 (Nikita 07.12, «wanna mega factory»): the Earth foundry turns Earth's idle metal into parts. Levels 0..3, each paid once. */
function foundryOf(G){ return G.foundry||(G.foundry={lvl:0,on:true}) }
function foundryCost(G){ var l=foundryOf(G).lvl; return l>=K.FOUNDRY_PRICE.length?null:K.FOUNDRY_PRICE[l] }
function canFoundry(G){ if(G.over) return 'over'; if(!isOpen(G,'parts')) return 'foundryShut';
  var c=foundryCost(G); if(c===null) return 'foundryTop'; if(G.earth.metal<c) return 'metal'; return 'ok' }
function buildFoundry(G){ var r=canFoundry(G); if(r!=='ok') return r;
  var c=foundryCost(G), F=foundryOf(G); G.earth.metal-=c; fl(G,'metal.foundry_build',-c);
  F.lvl++; log(G,'foundry_built',{l:F.lvl,m:c}); return 'ok' }
function setFoundry(G,on){ foundryOf(G).on=!!on }
function foundryRate(G){ var F=foundryOf(G); if(!F.on||F.lvl<1) return {parts:0,metal:0};
  var p=Math.min(F.lvl*K.FOUNDRY_OUT,Math.max(0,G.earth.metal-K.FOUNDRY_KEEP)/K.FOUNDRY_METAL);
  return {parts:p,metal:p*K.FOUNDRY_METAL} }
/* v5.48: what a works fails to make for lack of feed, a year, on a 10-year average (forge.lfE, kept by forgeTally); metalOk — Earth's metal could cover the burn of that shortfall */
function worksLost(G,pid){ var p=planet(pid), f=G.forge&&G.forge[pid]; if(!p||p.kind!=='works'||!f) return {lost:0,metalOk:true};
  var l=Math.max(0,f.lfE||0); return {lost:l,metalOk:G.earth.metal>=l*K.REFINE_METAL} }
function nightLeft(G){ return G.night? Math.max(0,G.night-G.day) : null }
var ARK_RES=['metal','parts','food','fuel'], ARK_PAY=['food','metal'];
/* v5.10: the hive. G.ark.rings — rings paid for; G.ark.woke — rings whose hack is won (a run the interface started) */
function arkCaps(k){ return K.ARK_RING*k*(k+1)/2 }   // capsules in k rings
function ringOf(i){ var k=1; while(arkCaps(k)<=i) k++; return k }   // the ring that holds capsule No. i (from 0)
function arkPrice1(r,k){ var T=K.ARK_PRICE[r]; return Math.min(K.ARK_CAP, k<=T.length?T[k-1]:K.ARK_CAP) }   // what ring k costs in this resource
function arkUnit(r,i){ var k=ringOf(i); return arkPrice1(r,k)/(K.ARK_RING*k) }   // v5.44: a capsule of ring k is the ring's price over its capsules (the capsule ladder is gone; nothing in the UI reads it)
function arkRingPrice(k){ return {food:arkPrice1('food',k), metal:arkPrice1('metal',k)} }
function arkPaid(G){ return (G.ark&&G.ark.rings)||0 }
/* the rings that hold: paid, and (the hack) their crew woken */
function arkRings(G){ return G.hackGate? Math.min(arkPaid(G),G.ark.woke||0) : arkPaid(G) }
/* what it costs to bring the hive up to ring k: the rings not yet paid, summed */
function arkOwed(G,k){ var o={food:0,metal:0}; for(var j=arkPaid(G)+1;j<=k;j++){ var p=arkRingPrice(j); o.food+=p.food; o.metal+=p.metal } return o }
function arkHold(k){ var H=K.ARK_HOLD, n=H.length, o={}, i, r;
  for(i=0;i<4;i++){ r=ARK_RES[i]; o[r]= k<1?0 : (k<=n? H[k-1][r] : H[n-1][r]+(k-n)*(H[n-1][r]-H[n-2][r])) }
  return o }
/* a purchase brings the hive up to ring k in one go. 'ok' or why */
function arkCheck(G,k){
  if(!nightKnown(G)) return 'night';
  if(!(k>=1)||k!==Math.floor(k)||k>arkPaid(G)+20) return 'arklevel';
  if(k<=arkRings(G)) return 'arkhave';
  if(hackWait(G,'ark')) return 'hack';
  return 'ok' }
function arkBuy(G,k){
  var w=arkCheck(G,k); if(w!=='ok') return w;
  var o=arkOwed(G,k), E=G.earth, i, r;
  for(i=0;i<ARK_PAY.length;i++){ r=ARK_PAY[i]; if(E[r]<o[r]) return r }
  for(i=0;i<ARK_PAY.length;i++){ r=ARK_PAY[i]; E[r]-=o[r]; fl(G,r+'.ark',-o[r]); if(o[r]>0) openRes(G,r) }
  var from=arkPaid(G);
  G.ark.rings=k;
  var gc=0, gg=0; for(var j=from+1;j<=k;j++){ var gs=giveHull(G,'courier'); if(gs){ gc++; gg=gs.gen||0 } }   // v5.42 (p.15): a courier for each ring paid
  if(gc) log(G,'ark_gift',{l:k,c:gc,g:gg});   // one line for the purchase (the reviewer: three toasts for three rings)
  if(G.hackGate) hackPush(G,{k:'ark',l:k}); else G.ark.woke=k;   // every purchase is a hack; its hive is as hard as the ring reached
  log(G,'ark_bought',{l:k,n:arkCaps(k)}); return 'ok' }
/* a save from before v5.10 held levels I-IV: a level becomes a ring (Claude — awaiting review) */
function arkFix(G){ var a=G.ark||{}; if(a.rings===undefined){ var lv=a.lv||0; G.ark={rings:lv,woke:Math.min(lv,a.woke===undefined?lv:a.woke)} } return G }
/* v5.10: the convoy — the hulls the player set aside for the ark (s.reserve). Its share is those of them standing at the pier
   over every hull of the fleet, flying or docked, counted by the piece (no class weight; Nikita, 10.11). A hull called home and
   still on its way is `way`: shown, not counted. No generation is asked and nothing stops the ark from sailing without it —
   but nobody wakes without a convoy. `lit` — the cells of the ring that are full. */
function fleetHull(s){ return s.mode!=='dead'&&s.mode!=='missing'&&s.mode!=='building' }
function convoyHull(G,s){ return !!s.reserve&&s.mode==='idle'&&s.at==='earth'&&!(s.from&&s.to) }
function arkConvoy(G){
  var all=0, have=0, way=0;
  for(var i=0;i<G.ships.length;i++){ var s=G.ships[i]; if(!fleetHull(s)) continue; all++; if(s.reserve){ if(convoyHull(G,s)) have++; else way++ } }
  var share=all? have/all : 0;
  return {all:all, have:have, way:way, share:share, cells:K.ARK_CELLS, lit:share>=1?K.ARK_CELLS:Math.floor(K.ARK_CELLS*share), ok:all>0&&have===all} }
/* v4.29: a hull set aside for the ark — the yards neither break it up for idling nor take it for a line; a line or
   a flight ordered by hand releases it. Setting it aside pulls the hull off its line (it comes home and waits). */
function setReserve(G,shipId,on){
  var s=shipById(G,shipId); if(!s||s.mode==='dead') return 'noship';
  if(s.mode==='missing') return 'lost';
  if(on){ if(s.from||s.pend) clearLine(G,shipId); s.reserve=true } else s.reserve=false;
  return 'ok' }
/* who boards if the ark left today: everyone on Earth and the crews at the pier — once there is a hive to board (a ring that holds) */
function arkBoard(G){ return Math.max(0,Math.floor(G.earth.people)+crewDocked(G)) }   // everyone on Earth and the crews at the pier
function arkSouls(G){ return arkRings(G)>=1 ? arkBoard(G) : 0 }
/* of them, who has a capsule; and who wakes: the capsuled, by the convoy's share. 0 until the ark drive is there */
function arkCapsuled(G){ return Math.min(arkSouls(G),arkCaps(arkRings(G))) }
function arkWakeN(G){ return arkReady(G) ? Math.floor(arkCapsuled(G)*arkConvoy(G).share+1e-9) : 0 }
function arkWake(G){ var b=arkSouls(G); return b>0 ? arkWakeN(G)/b : 0 }   // the share of those aboard who wake
/* what rides along: what is left on Earth, up to the hold of the rings held */
function arkCargo(G,k){ var cap=arkHold(k||arkRings(G)), out={}; for(var i=0;i<4;i++){ var r=ARK_RES[i]; out[r]=Math.max(0,Math.min(Math.floor(G.earth[r]),cap[r])) } return out }
function leftBehind(G){
  var col=0; for(var k in G.colonies) col+=G.colonies[k].pop;
  var tr=0; for(var i=0;i<G.ships.length;i++) tr+=(G.ships[i].cargo.people||0);
  return { home:Math.max(0,Math.floor(G.earth.people)+crewDocked(G)-arkSouls(G)), hulls:crewAway(G), colonies:Math.round(col), transit:Math.round(tr) };
}

/* ---------- the chronicle ----------
   One line per shift. The mood is picked by what the new shift walks into, worst first. */
function chronShift(G,cols){
  var E=G.earth, idle=0;
  for(var i=0;i<G.ships.length;i++){ var s=G.ships[i]; if(s.mode==='idle'&&s.at==='earth'&&!(s.from&&s.to)) idle++ }
  var no=Math.round(G.day/K.SHIFT_YEARS)+1, left=nightLeft(G), k;
  /* v4.1: the world lives by the date. The first shift after the date, then every other shift, writes
     about the era rather than the chart: 'dated' once, 'long' while the Night is far, 'dusk' inside the
     last thousand years. The other shifts keep reporting worlds, so the chronicle still carries facts. */
  var era=null;
  if(left!==null&&left>K.NIGHT_NEAR){
    if(!G.datedShift){ G.datedShift=no; era='dated' }
    else if((no-G.datedShift)%2===1) era= left<=K.DUSK_YEARS ? 'dusk' : 'long';
  }
  if(G.hungry) k='hungry';
  else if(left!==null&&left<=K.NIGHT_NEAR) k='night';
  else if(era) k=era;
  else if(!cols) k='empty';
  else if(idle>=4) k='idle';
  else if(cols>(G.lastShiftCols||0)) k='grow';
  else if(cols<(G.lastShiftCols||0)) k='shrink';
  else k='calm';
  G.lastShiftCols=cols;
  log(G,'shift',{n:no,k:k,c:cols,h:Math.round(E.people),i:idle,n2:left||0,b:arkCaps(arkRings(G))});   // v5.10: b — the pods (the shift lines say «berths for {b}»)
  /* v4.5 (Nikita, 26.09: 'менеджмент, но не такой быстрый'): the shift is the unit of the game. Every
     SHIFT_YEARS the desk stops and hands the new shift a report of the eighty years just gone; the UI
     decides whether to actually pause (never inside the prologue, never for bots). */
  var m=G.shiftMark||{delivered:{metal:0,food:0,fuel:0,parts:0,people:0},founded:0,lost:0,mutinies:0,kits:0,sectors:2,drive:0,cols:0,evac:0,berths:0,arkLv:0,day:0};
  var ev=0; for(var q in G.ghost) ev++; for(var q2 in G.reserves){ } 
  G.shiftReport={no:no,k:k,day:G.day,years:G.day-(m.day||0),
    d:{metal:Math.round(G.delivered.metal-m.delivered.metal),food:Math.round(G.delivered.food-m.delivered.food),fuel:Math.round(G.delivered.fuel-m.delivered.fuel),parts:Math.round(G.delivered.parts-m.delivered.parts),people:Math.round(G.delivered.people-m.delivered.people)},
    founded:G.stats.founded-m.founded, lost:G.stats.lost-m.lost, mutinies:(G.stats.mutinies||0)-m.mutinies, kits:(G.stats.kits||0)-m.kits,
    sectors:SECTORS.length-m.sectors, drive:(G.driveLvl||0)-m.drive, cols:cols, colsWas:m.cols, idle:idle, hands:Math.round(E.people),
    berths:arkCaps(arkRings(G)), berthsWas:m.berths, arkLv:arkRings(G), left:left, hungry:!!G.hungry,
    built:(G.stats.yardBuilt||0)-(m.built||0),
    attrition:(G.stats.attrition||0)-(m.attrition||0), handsRate:+handsRate(G).toFixed(2)};
  G.shiftMark={delivered:{metal:G.delivered.metal,food:G.delivered.food,fuel:G.delivered.fuel,parts:G.delivered.parts,people:G.delivered.people},
    founded:G.stats.founded,lost:G.stats.lost,mutinies:G.stats.mutinies||0,kits:G.stats.kits||0,sectors:SECTORS.length,drive:G.driveLvl||0,cols:cols,berths:arkCaps(arkRings(G)),arkLv:arkRings(G),day:G.day,built:G.stats.yardBuilt||0,attrition:G.stats.attrition||0};
  orderOffer(G,no);   // v5.37: two orders for the new shift to choose from
  G.shiftOpen=true;
}

/* v5.37 (Nikita's run 16.11, p.13: «Нужны подзадания, чтобы игроку было интересно между делом что-то делать и чего-то добиваться. Там
   построить столько-то судов такого-то типа. Чтобы на линии ходили только суда такого типа и тд»; on the answer: приказы смены, выбор
   из двух, награда — то, чего не хватает: люди или готовое судно — «Хорошо»; the scope — «да»): every new shift offers two orders read
   off the run as it stands; the player takes one or none. The first pays in people (who join Earth), the second in a hull of the
   generation the yards build (her crew comes with her, as a dock's). Done within ORDER_YEARS — the reward; not done — nothing is lost.
   An order is { k: kind, n: how many, at: the counter when taken, r / c / s: what of, rw: the reward }.
   Kinds: deliver — bring n of a resource home (G.delivered); hulls — n more hulls of a class on lines; pure — one more line run by that
   class alone (Nikita's «только суда такого типа»); settle — a world on ring s; survey — chart the next ring; kit — install a package */
function ordersOf(G){ if(!G.orders||Array.isArray(G.orders)) G.orders={offer:[],on:null}; return G.orders }   // a save of v5.36 and before held an empty array here (the reviewer of v5.37: the order was lost on a save)
function orderCur(G,o){ var i, n=0, k;
  if(o.k==='deliver') return G.delivered[o.r]||0;
  if(o.k==='hulls'){ for(i=0;i<G.ships.length;i++){ var h=G.ships[i]; if(h.mode!=='dead'&&h.from&&h.to&&shipClass(h)===o.c&&h.id>=(o.sid||0)) n++ } return n }   // new hulls only: built after the order was taken
  if(o.k==='pure'){ for(k in G.colonies){ var L=onLine(G,k); if(L.length&&L.every(function(x){ return shipClass(x)===o.c })) n++ } return n }
  if(o.k==='settle'){ for(k in (G.settled||{})){ var p=planet(k); if(p&&p.sec===o.s) n++ } return n }
  if(o.k==='survey') return SECTORS.length;
  if(o.k==='kit') return G.stats.kits||0;
  return 0 }
function orderLeft(G,o){ return Math.max(0,Math.min(o.n,o.n-Math.max(0,orderCur(G,o)-o.at))) }
/* v5.44 (Nikita 19.11, p.8: «Награды за каждые 60 лет надо разнообразить. Сейчас это люди и курьеры. Надо что-то другое тоже»; he agreed:
   «хватит существующих ресурсов — топливо, металл, детали, ускорение стройки на верфи»): the reward of an order is one of
     people {people:n}   — as before: half of the next ring's survey party
     hull   {hull:cls}   — as before: a hull of the generation the yards build, her crew with her
     metal | fuel | parts {metal:n}  — a pile of that resource lands on Earth: what one hauler of the generation the yards build costs
                           in it (ORDER_RW_MIN at the least — a hauler of generation 0 has no parts in her), so a pile is worth a hull. Only a
                           resource the player has met (isOpen) and only while the store is not already 20 piles deep
     yard   {yard:1, fb:cls} — every hull still in the yards is done next year; with none in the yards when the order is done —
                           the hull fb instead (nothing is lost). Offered only while a hull is building
   Two offered orders pay in two different things (orderRewards picks two of the pool). */
function rwPile(G,r){ var hi=currentHull(G,'hauler'), h=hi===null?null:HULLS[hi], n=h?(h[r]||0):0, f=K.ORDER_RW_MIN[r];
  return Math.max(f,Math.round(n/(r==='parts'?5:10))*(r==='parts'?5:10)) }
function orderRewards(G,rnd){ var pool=[], i, build=false;
  pool.push({people:Math.max(10,Math.round(K.ORDER_PEOPLE*surveyCost(SECTORS.length).people))});
  pool.push({hull:classFor(Math.max(0,SECTORS.length-1),G.gen||0)||'freighter'});
  ['metal','fuel','parts'].forEach(function(r){ if(!isOpen(G,r)) return; var n=rwPile(G,r); if(G.earth[r]<20*n){ var o={}; o[r]=n; pool.push(o) } });
  for(i=0;i<G.ships.length;i++) if(G.ships[i].mode==='building'){ build=true; break }
  if(build) pool.push({yard:1,fb:classFor(Math.max(0,SECTORS.length-1),G.gen||0)||'freighter'});
  var a=Math.floor(rnd()*pool.length), b=Math.floor(rnd()*(pool.length-1)); if(b>=a) b++;
  return [pool[a],pool[b]] }
function orderOffer(G,no){ var O=ordersOf(G);
  O.offer=[]; if(O.on||(G.stats.founded||0)<2||G.over) return;
  var c=[], d=(G.shiftReport&&G.shiftReport.d)||{}, have={}, i;
  for(i=0;i<G.ships.length;i++){ var h=G.ships[i]; if(h.mode!=='dead') have[shipClass(h)]=1 }
  ['metal','food','parts'].forEach(function(r){ if(isOpen(G,r)&&(d[r]||0)>50){ var n=Math.round(d[r]*K.ORDER_DELIVER/50)*50; c.push({k:'deliver',r:r,n:n}) } });
  CLASSES.forEach(function(cl){ if(have[cl]&&currentHull(G,cl)!==null){ c.push({k:'hulls',c:cl,n:2}); if(cl!=='courier') c.push({k:'pure',c:cl,n:1}) } });
  var fw=null; for(i=0;i<PLANETS.length;i++){ var p=PLANETS[i]; if(p.sec>=SECTORS.length||p.sec>sectorLimit(G.gen||0)||G.colonies[p.id]||(G.ghost&&G.ghost[p.id])||enRoute(G,p.id)) continue;
    var pdk=ringDarkAt(G,p.sec); if(pdk!==null&&pdk-G.day<K.ORDER_YEARS+30) continue;   // v5.41 (the reviewer): not a ring that is dark or goes dark inside the order's years
    if(fw===null||p.sec>fw) fw=p.sec }
  if(fw!==null&&fw>0) c.push({k:'settle',s:fw,n:1});
  var sv0=canSurvey(G); if(sv0!=='settled'&&sv0!=='last') c.push({k:'survey',n:1});   // v5.41 (the reviewer): no ring past the last   // the worlds are there for it: only the stores stand between
  if(kitOpen(G)&&Object.keys(G.colonies).some(function(k){ var r=canKit(G,k); return r==='ok'||r==='metal'||r==='parts' })) c.push({k:'kit',n:1});
  if(c.length<2) return;
  var rnd=mulberry32((G.seed^0x0DE125)+no*7919), a=Math.floor(rnd()*c.length), b=Math.floor(rnd()*(c.length-1)); if(b>=a) b++;
  if(c[a].k===c[b].k&&c.length>2){ for(i=0;i<c.length;i++) if(c[i].k!==c[a].k){ b=i; break } }   // two different kinds when there are
  var rws=orderRewards(G,rnd);   // v5.44: drawn after the two orders, so the choice of orders is as it was
  [c[a],c[b]].forEach(function(o,j){ o.rw=rws[j]; o.no=no; O.offer.push(o) }) }
function orderTake(G,i){ var O=ordersOf(G); if(!O.offer||!O.offer[i]) return 'orderNone'; if(O.on) return 'orderOn';
  var o=O.offer[i]; o.sid=G.nextShip; o.at=orderCur(G,o); o.from=G.day; o.due=G.day+K.ORDER_YEARS; O.on=o; O.offer=[];
  log(G,'order_taken',{k:o.k,n:o.n,y:o.due}); return 'ok' }
function giveHull(G,cls){ var hi=currentHull(G,cls), h=hi===null?null:HULLS[hi]; if(!h) return null;
  var s={id:G.nextShip++, hull:hi, cap:h.cap, gen:h.gen, crew:(h.crew||0), mode:'idle', t:0, at:'earth',
         target:null, route:null, auto:true, cargo:{metal:0,food:0,fuel:0,parts:0,people:0}, out:{metal:0,food:0,parts:0,people:0}, take:{metal:0,food:0,fuel:0,parts:0}, missDays:0, bearing:null, job:null};
  G.ships.push(s); return s }
function orderTick(G){ var O=G.orders, o=O&&!Array.isArray(O)&&O.on; if(!o) return;
  if(orderLeft(G,o)<=0){ var rw=o.rw||{}, sh=null, code='order_done_hull', i, n=0, res=null;
    ['metal','fuel','parts'].forEach(function(k){ if(rw[k]) res=k });
    if(rw.people){ G.earth.people+=rw.people; fl(G,'people.reward',rw.people); code='order_done_people' }
    else if(res){ G.earth[res]+=rw[res]; fl(G,res+'.reward',rw[res]); code='order_done_'+res }   // v5.44: log order_done_metal / _fuel / _parts {k,h: the pile}
    else if(rw.yard){ for(i=0;i<G.ships.length;i++) if(G.ships[i].mode==='building'){ G.ships[i].t=1; n++ }
      if(n){ code='order_done_yard' } else { sh=giveHull(G,rw.fb||'courier') } }   // v5.44: log order_done_yard {k,n: hulls done} — none in the yards: a hull, order_done_hull
    else sh=giveHull(G,rw.hull);
    G.stats.orders=(G.stats.orders||0)+1; O.on=null; O.last={k:o.k,ok:true,day:G.day};
    log(G,code,{k:o.k,h:rw.people||(res?rw[res]:0),c:rw.hull||rw.fb||'',n:code==='order_done_yard'?n:(sh?sh.id:0)}); G.pauseNow=true; return }
  if(G.day>=o.due){ O.on=null; O.last={k:o.k,ok:false,day:G.day}; log(G,'order_failed',{k:o.k}) } }

/* ---------- tick ---------- */

/* v5.45 step 2: output per pop per rich a year of a mine / farm / well in this world's ring (works keep REFINE) */
function prodOf(p){ return K.PROD*Math.pow(K.PROD_RING,p.sec||0) }
function lineRate(G,pid){
  var p=planet(pid), c=G.colonies[pid]; if(!c) return null;
  var makes = (p.kind==='works' ? c.pop*p.rich*K.REFINE
            : (G.reserves[pid]>0 ? c.pop*p.rich*prodOf(p) : 0))*rateMult(c)*tremorMult(G,p.sec);   // v4.4: kits; v5.42: a shaking ring
  var own=makes, feed=0; for(var fk in G.colonies){ if(fk!==pid&&G.colonies[fk].via===pid){ var fr0=lineRate(G,fk); if(fr0) feed+=fr0.own } } makes+=feed;   // nodes-1.00
  // count the hulls actually standing on a line that touches this world.
  // (this used to test s.route, which lines have not set since v0.9 — every
  //  running line reported "carries nothing", so the panel, the map marker and
  //  the advisor all claimed the ships were idle while they were hauling.)
  var hulls=0, carries=0, trip=0;
  for(var i=0;i<G.ships.length;i++){ var s=G.ships[i];
    if(s.mode==='dead'||s.mode==='missing') continue;
    if(!(s.from&&s.to)) continue;
    if(s.from!==pid) continue;   // nodes-1.00: a feeder coming into a hub is her own world's line
    var rt=Math.max(1,legDays(G,s.from,s.to,s)*2);
    hulls++; carries+=s.cap/rt;
    if(!trip||rt<trip) trip=rt;
  }
  var dep = p.kind==='works'?'parts':p.dep;
  var sitting = isHub(G,pid) ? (c.store.metal||0)+(c.store.food||0)+(c.store.fuel||0)+(c.store.parts||0) : (c.store[dep]||0);
  return {makes:makes, own:own, feed:feed, carries:carries, hulls:hulls, trip:trip, dep:dep,
          sitting:sitting, dry:(G.reserves[pid]!==Infinity&&G.reserves[pid]<=0&&!feed),
          short: makes-carries, piling: makes>carries+0.01};
}

/* ---------- v4.38 (Nikita, 19.10): the line's fit — which hull to add, which one runs half empty ----------
   «игра предлагает, какое судно построить, если линия не справляется; предупреждает, что судов больше, чем вывоз;
   предлагает перенести с другой линии или взять судно, которое стоит без дела». Option A: one action, in this order —
   a free hull at Earth, a spare hull off another line, the smallest new hull that closes the gap. Pure; the advisor reads it. */
var FIT_PILE=120,   // a surface pile this big is the line falling behind, and spare hulls are still clearing it
    FIT_SPARE=1.2;  // a hull is spare when the line carries this many times what it must without her
/* what one hull carries a year on this world's line, at her speed; a hull number or {hull:i} for one not yet built */
function hullYield(G,pid,s){ var h=HULLS[s.hull]; return (s.cap!=null?s.cap:(h?h.cap:0))/Math.max(1,legDays(G,pid,lineTo(G,pid),s)*2) }
/* what the line must carry a year (the world's output, or what a works or a kit burns if that is more) against what its
   hulls carry — the ones in the yards or on their way to the line counted, they are coming; a hull told to move (s.moveTo,
   she changes line when she docks) counts for the line she is going to */
function lineFit(G,pid){
  var lr=lineRate(G,pid); if(!lr) return null;
  var fr=feedRates(G,pid), need=Math.max(lr.makes,(fr.metal||0)+(fr.food||0)+(fr.fuel||0));
  var hs=onLine(G,pid).filter(function(s){ return s.mode!=='missing'&&(!s.moveTo||s.moveTo===pid) }), carries=0;   // a missing hull carries nothing (reviewer v4.38)
  G.ships.forEach(function(s){ if(s.moveTo===pid&&s.mode!=='dead'&&s.mode!=='missing'&&hs.indexOf(s)<0) hs.push(s) });
  for(var i=0;i<hs.length;i++) carries+=hullYield(G,pid,hs[i]);
  return {need:need, carries:carries, gap:need-carries, hulls:hs, sitting:lr.sitting, dep:lr.dep};
}
/* the hulls this line can lose and still carry FIT_SPARE times what it must, the biggest first. None while the world still
   takes settlers, waits for a kit, has a pile to clear or a dead seam — the extra hold is working there */
function lineSpare(G,pid){
  var c=G.colonies[pid], p=planet(pid), f=lineFit(G,pid); if(!c||!f) return [];
  if(c.kit||c.pop<popWant(p)*0.95||f.sitting>FIT_PILE) return [];
  if(p.kind!=='works'&&G.reserves[pid]!==Infinity&&G.reserves[pid]<=0&&!isHub(G,pid)) return [];
  var left=f.carries, out=[];
  f.hulls.filter(function(s){ return s.mode!=='building'&&s.mode!=='missing'&&!s.mutiny&&!s.job&&!s.moveTo })
    .sort(function(a,b){ return hullYield(G,pid,b)-hullYield(G,pid,a)||hullGen(a)-hullGen(b) })
    .forEach(function(s){ var y=hullYield(G,pid,s); if(left-y>=f.need*FIT_SPARE){ left-=y; out.push(s) } });
  return out;
}
/* what to do about a line that falls behind: {kind:'free'|'move'|'build', sid|cls, add, gap}, or null when the hulls
   coming close it. opt.noMove — the player cannot move hulls yet; opt.cls(cls) — the classes the player can order;
   opt.used — hull ids already named for another line. In the Night no hull whose crew would refuse the round trip */
function lineHelp(G,pid,opt){
  opt=opt||{};
  var f=lineFit(G,pid), p=planet(pid); if(!f||f.gap<=0.01) return null;
  var gap=f.gap, y=function(s){ return hullYield(G,pid,s) }, used=opt.used||[];
  var sails=function(s){ return used.indexOf(s.id)<0&&!(G.night&&nightLeft(G)<K.MUTINY_MIN*legDays(G,pid,lineTo(G,pid),s)*2) };
  // the smallest that closes the gap, else the biggest there is
  function best(list){ var fit=list.filter(function(o){ return y(o)>=gap }).sort(function(a,b){ return y(a)-y(b) });
    return fit[0]||list.sort(function(a,b){ return y(b)-y(a) })[0]||null }
  var b=best(G.ships.filter(function(s){ return s.mode==='idle'&&s.at==='earth'&&!(s.from&&s.to)&&!s.pend&&!s.job&&!s.mutiny&&!s.crewWait&&!s.reserve&&lineOk(G,s,pid)&&sails(s) }));
  if(b) return {kind:'free', sid:b.id, add:y(b), gap:gap};
  if(!opt.noMove){ var spare=[];
    for(var k in G.colonies){ if(k!==pid) lineSpare(G,k).forEach(function(s){ if(lineOk(G,s,pid)&&sails(s)) spare.push(s) }) }
    b=best(spare); if(b) return {kind:'move', sid:b.id, from:b.from||(b.pend&&b.pend.from), add:y(b), gap:gap} }
  var hs=[]; CLASSES.forEach(function(cls){ var hi=orderHull(G,cls,pid); if(hi===null||(opt.cls&&!opt.cls(cls))) return;   // v4.42: what the yards offer now
    if(reach(G)<HULLS[hi].reach||!lineOk(G,{hull:hi},pid)||orderCheck(G,pid,cls,hi)==='orderNight') return; hs.push({hull:hi,cls:cls}) });
  b=best(hs); if(b) return {kind:'build', cls:b.cls, hull:b.hull, add:y(b), gap:gap};
  return null;
}

function tickCore(G){
  if(G.over) return;
  G.day++;
  if(G.day%50===0){ G.snaps=G.snaps||[]; var sn=snap(G), adv=advice(G); sn.warn={}; for(var ai=0;ai<adv.length;ai++) if(adv[ai].sev!=='ok') sn.warn[adv[ai].code]=(sn.warn[adv[ai].code]||0)+1; if(G.clock) sn.s=Math.round(G.clock.ms/1000); G.snaps.push(sn) }
  G.inRate=G.inRate||{}; G._dl=G._dl||{};                 // v4.20: EMA of what arrives home per year, per resource
  ['metal','food','fuel','parts'].forEach(function(k){ var cur=(G.delivered&&G.delivered[k])||0, dd=cur-(G._dl[k]||0); G._dl[k]=cur; G.inRate[k]=(G.inRate[k]||0)*0.98+dd*0.02 });
  G.fuelRate=(G.fuelRate||0)*0.95+(G.fuelSpent||0)*0.05; G.fuelSpent=0;   // v4.4: EMA of fuel the fleet burns per year
  var E=G.earth, R=G.rnd;

  var ef=earthOutput(G)*(G.cold?0.7:1);        // no metal at home, the yards run slow
  E.crewF=ef;
  E.pMetal=K.EARTH_METAL*ef; E.pFood=K.EARTH_FOOD*ef; E.pFuel=K.EARTH_FUEL*ef;
  E.metal+=E.pMetal; E.food+=E.pFood; E.fuel+=E.pFuel; fl(G,'metal.own',E.pMetal); fl(G,'food.own',E.pFood); fl(G,'fuel.own',E.pFuel);
  if(!G.hungry){ var hr=handsRate(G); E.people+=hr; fl(G,'people.own',hr) }        // v4.7: a fed home world keeps turning out colonists, fewer every century

  upgradeSave(G);   // v4.34: a pre-manual-lines save loses its standing orders on the first tick
  // ---- ships ----
  for(var i=0;i<G.ships.length;i++){
    var s=G.ships[i];
    if(s.mode==='building'){s.t--;if(s.t<=0){s.mode='idle';s.at='earth';log(G,'ship_ready',{n:s.id});
        if(s.pend&&G.colonies[s.pend.from]){ var pf=s.pend.from; s.pend=null; var pr=setLine(G,s.id,pf,'earth'); s.lineFor=null; if(pr!=='ok'){ s.waiting=true; G.pauseNow=true; log(G,'awaiting',{n:s.id}) } continue }
      }continue}
    if(s.mode==='missing'){
      s.missDays++;
      var p1=R();
      if(p1<0.025){ s.bearing=Math.round(R()*100); log(G,'fragment',{n:s.id,b:s.bearing}); }
      else if(p1<0.050){ s.mode='transit'; s.dir='in'; s.t=Math.max(3,Math.round(s.total*0.7)); s.total=s.t; G.pauseNow=true; log(G,'ship_returns',{n:s.id,d:s.missDays}); }
      else if(p1<0.054||s.missDays>300){ var cl=s.crew||0; s.mode='dead'; s.crew=0; G.stats.lost++; hubFoundBack(G,s);
        G.earth.lostCrew=(G.earth.lostCrew||0)+cl; log(G,'ship_written_off',{n:s.id,c:cl});
        if(s.cargo&&s.cargo.kit){ for(var kc in G.colonies) if(G.colonies[kc].kitShip===s.id){ G.colonies[kc].kitShip=null; log(G,'kit_lost',{p:kc,t:s.cargo.kit.tier}) } } }
      continue;
    }
    if(s.mode==='idle'){ if(s.from&&s.to) sail(G,s); else if(s.at&&s.at!=='earth'){ s.origin=s.at; s.dest='earth'; s.at=null; s.mode='transit'; s.dir='in'; s.t=legDays(G,s.origin,'earth',s); s.total=s.t } continue }
    if(s.mode!=='transit') continue;
    /* v5.09: the world she is bound for was stripped while she was on the way out — she turns back from where she is (the way home
       is as long as the way flown), brings her hold back and stands down there (homeOnly → nothing_left). A kit, a settlers', an
       evacuation or a search flight goes on. */
    if(s.dir==='out'&&!s.job&&s.dest===s.from&&!(s.cargo&&s.cargo.kit)&&spentWorld(G,s.dest)){ var tb=s.dest, bk=s.origin;
      s.origin=tb; s.dest=bk; s.dir=bk==='earth'?'in':'out'; s.t=Math.max(1,s.total-s.t); s.homeOnly=tb }

    if(s.t===s.total){
      var pd = s.dest==='earth' ? null : planet(s.dest);
      if(s.dest!=='earth'&&!pd){ s.dest='earth'; s.dir='in'; pd=null }   // lost its destination: limp home
      var hz = (pd ? pd.haz : 0.02) * Math.pow(0.7, hullGen(s)) * (pd&&ringShakes(G,pd.sec)?K.TREMOR_HAZ:1);   // v5.42
      if(!G.safe&&R()<hz*0.085){ s.mode='missing'; s.missDays=0; G.pauseNow=true; log(G,'ship_missing',{n:s.id,p:s.dest==='earth'?s.origin:s.dest}); continue; }
    }
    var sp=shipSpeed(G,s)*lineBoost(G,s);                     // v4.21: folded or thickened space; v5.49: a full line
    if(sp===1&&!s.acc) s.t--;
    else { s.acc=(s.acc||0)+sp; var stp=Math.floor(s.acc); s.acc-=stp; if(stp<1) continue; s.t-=stp }
    if(s.t>0) continue;
    if(s.dest!=='earth'&&stormAt(G,s.dest)){ s.t=1; s.held=(s.held||0)+1; continue }   // v4.21: a storm — no landing, hold in orbit

    // arrived
    var node=s.dest;
    s.at=node; s.mode='idle'; s.dir=null;
    if(s.job==='colonize'&&node==='earth'){ s.job=null; hubFoundBack(G,s) }   // v5.35: a hub's price comes home with a hull that never landed   // v4.49 (playtest bot 04.11, seed 309573272): a settler hull found by a search came home still on its founding job — 'haz' of null, clock held
    if(s.job==='colonize'){
      var p=planet(node);
      if(!G.safe&&R()<p.haz*0.5){ var cf=s.crew||0; s.mode='dead'; s.crew=0; G.stats.lost++;
        G.earth.lostCrew=(G.earth.lostCrew||0)+cf; hubFoundBack(G,s); log(G,'colony_failed',{n:s.id,p:node}); continue }
      var gf=giftFor(G,node);   // v5.27: asked before the world is written down as settled
      G.colonies[node]={pid:node,pop:s.cargo.people,
        store:{metal:0,food:0,fuel:0,parts:0},founded:G.day};
      if(gf){ G.earth.parts+=gf.parts||0; G.earth.fuel+=gf.fuel||0; fl(G,'parts.gift',gf.parts||0); fl(G,'fuel.gift',gf.fuel||0); G.colonies[node].gift=gf }   // straight into Earth's stores; the colony remembers what it gave
      G.stats.founded++; (G.settled=G.settled||{})[node]=G.day;
      log(G,'colony_founded',gf?{p:node,pop:Math.round(s.cargo.people),gift:gf}:{p:node,pop:Math.round(s.cargo.people)});
      if(G.stats.founded===1) log(G,'first_landfall',{p:node});
      if(gf&&gf.dock&&G.stats.founded>1) dockHull(G,node,gf.dock);   // v5.29: the hull that stood in the dock takes this world's line; v5.50: not on the very first founding of a game (one hull at a time; was: if(gf&&gf.dock))
      if(gf&&gf.folk){ G.earth.people+=gf.folk; fl(G,'people.gift',gf.folk); G.stats.folk=(G.stats.folk||0)+gf.folk; log(G,'rare_folk',{p:node,k:gf.folk}) }   // v5.35
      if(gf&&gf.core){ if(G.drive){ G.driveWork=(G.driveWork||0)+gf.core; if(G.driveWork>=driveWorkFor(G)) driveDone(G) } else G.driveBank=(G.driveBank||0)+gf.core; log(G,'rare_core',{p:node,k:gf.core}) }
      if(s.hubFound){ var nc=G.colonies[node]; nc.hub=true; nc.hubPaid=s.hubFound; nc.exHub=false; s.hubFound=null; if(G.ghost) delete G.ghost[node]; log(G,'hub_built',{p:node,m:nc.hubPaid.metal,t:nc.hubPaid.parts}) }   // v5.35
      s.cargo={metal:0,food:0,fuel:0,parts:0,people:0};
      s.job=null; s.from=null; s.to=null; s.origin=node; s.dest='earth';
      s.mode='transit'; s.dir='in'; s.t=legDays(G,node,'earth',s); s.total=s.t;
      continue;
    }
    if(s.job==='evac'){
      var ce=G.colonies[node];
      if(ce){
        var lift=Math.min(Math.floor(ce.pop),s.cap);
        s.cargo={metal:0,food:0,fuel:0,parts:0,people:lift};
        // whatever was on the surface goes with them, as far as the hold allows
        var roomE=Math.max(0,s.cap-lift);
        ['metal','food','fuel','parts'].forEach(function(kk){ var g=Math.min(roomE,Math.floor(ce.store[kk]||0)); if(g>0){ s.cargo[kk]=g; roomE-=g } });
        var lb=liftBack(G,node);   // v5.34: half of the machines (and of the hub) comes back to the yards
        if(lb&&(lb.metal>0||lb.parts>0)){ G.earth.metal+=lb.metal; G.earth.parts+=lb.parts; fl(G,'metal.refund',lb.metal); fl(G,'parts.refund',lb.parts); log(G,'lift_back',{p:node,m:lb.metal,k:lb.parts}) }
        flowClose(G,ce,s.cargo); delete G.colonies[node];
        var fdr=feedersHome(G,node);   // v5.02: a hull already flying into the hub brings her hold home (below, on arrival)
        if(ce.hub) log(G,'hub_lost',{p:node,n:fdr.length});
        if(G.reserves[node]!==Infinity&&G.reserves[node]<=0){ G.ghost[node]=G.day }
        for(var q=0;q<G.ships.length;q++){ var o=G.ships[q]; if(o.from===node||o.to===node){ o.from=null; o.to=null } if(o.pend&&o.pend.from===node) o.pend=null; if(o.lineFor===node) o.lineFor=null; if(o.moveTo===node) o.moveTo=null }
        log(G,lift<ce.pop-0.5?'evac_partial':'evacuated',{p:node,pop:lift});
        var ho=ce.hauledOut||{}, pe=planet(node), qd=pe.kind==='works'?'parts':pe.dep;
        log(G,'epitaph',{p:node,f:ce.founded||0,y:G.day,n:G.day-(ce.founded||0),q:Math.round(ho[qd]||0),dep:qd,pop:lift});
      }
      s.job=null; s.origin=node; s.dest='earth'; s.mode='transit'; s.dir='in'; s.t=legDays(G,node,'earth',s); s.total=s.t;
      continue;
    }
    if(s.job==='search'){
      var found=null;
      for(var q2=0;q2<G.ships.length;q2++){ var m2=G.ships[q2]; if(m2.id===s.searchFor&&m2.mode==='missing') found=m2 }
      if(found&&R()<0.55){ found.job=null; found.mode='transit'; found.dir='in'; found.origin=node; found.dest='earth'; found.t=legDays(G,node,'earth',found); found.total=found.t; log(G,'search_found',{n:found.id}) }
      else log(G,'search_empty2',{p:node});
      s.job=null; s.searchFor=null; s.origin=node; s.dest='earth'; s.mode='transit'; s.dir='in'; s.t=legDays(G,node,'earth',s); s.total=s.t;
      continue;
    }
    /* v5.02: the world was abandoned while she was on the way — nobody to take the hold; she turns home with it, her line kept */
    if(node!=='earth'&&!G.colonies[node]){
      if(s.cargo.kit){ log(G,'kit_lost',{p:node,t:s.cargo.kit.tier}); delete s.cargo.kit }
      s.origin=node; s.dest='earth'; s.mode='transit'; s.dir='in'; s.t=legDays(G,node,'earth',s); s.total=s.t;
      continue;
    }
    unload(G,s,node);
    if(node!=='earth'&&s.from&&s.to&&!s.mutiny&&mutinyDue(G,s,legDays(G,node,'earth',s)*2)){
      // v4.2: the crew loads, sails home, and will not come back. The word goes out from the far end.
      s.mutiny=true; s.pend=null; s.lineFor=null; s.moveTo=null; G.stats.mutinies=(G.stats.mutinies||0)+1;
      log(G,'mutiny',{n:s.id,p:node,at:'far'});
      loadAt(G,s,node);                       // they take what is on the ground; the line is still set here
      s.from=null; s.to=null; s.origin=node; s.dest='earth'; s.mode='transit'; s.dir='in'; s.t=legDays(G,node,'earth',s); s.total=s.t;
      continue;
    }
    /* v4.34 (reviewer): a hull from a spent world stands down at Earth — unless the player has already given her another line */
    var home=node==='earth'||(!!s.from&&s.to===node);   // v5.30: the home end of her line — Earth, or the hub her world ships to
    if(s.homeOnly){ var hp=s.homeOnly; s.homeOnly=null; s.from=null; s.to=null;
      if(!s.pend&&!s.moveTo){
        if(node!=='earth'){ s.origin=node; s.dest='earth'; s.mode='transit'; s.dir='in'; s.t=legDays(G,node,'earth',s); s.total=s.t; continue }
        s.waiting=true; log(G,'nothing_left',{n:s.id,p:hp}); continue } }
    /* v4.34 (reviewer: a hull docking at the far end flew world→world past Earth, and one from a spent world was left idle at a
       foreign pier for good): a new line is taken only at the home end of the old one — at the far end she loads and comes home first.
       v5.30 (Nikita's run 16.11, seed 945235311: three hulls of a world that shipped to a hub hung «moves to …» for 461 years — the
       order was read only at Earth, and a world→hub line never touches Earth): the home end is Earth or the line's hub. At the hub
       she takes the new line where she stands if it ends at this hub — a sister feeder, or the hub's own line to Earth. Any other
       line she leaves the old one for at once and takes at Earth (the order rides with her in s.pend): Earth is where a crew signs
       on, the fuel is paid in full and the Night is asked, and a hull flying hub → a foreign world would load the hub's depot for it.
       A line taken at the hub is flown as every feeder's line is: half the fuel, no pier of Earth, the Night asked at the far end. */
    if(home){
      if(s.moveTo){ var mt=s.moveTo, mp=planet(mt); s.moveTo=null;   // v4.32: the move ordered in flight — she is at the pier now
        if(mp&&G.colonies[mt]&&s.from!==mt&&!s.mutiny&&lineOk(G,s,mt)&&!(G.reserves[mt]<=0&&mp.kind!=='works'&&pileLeft(G,mt)<1&&!isHub(G,mt))) s.pend={from:mt,to:lineTo(G,mt)} }
      if(s.pend){ var pf2=s.pend.from;
        if(!G.colonies[pf2]) s.pend=null;
        else if(node==='earth'||pf2===node||lineTo(G,pf2)===node){ s.from=pf2; s.to=lineTo(G,pf2); s.auto=true; s.policy=null; s.pend=null; log(G,'reassigned',{n:s.id,a:s.from,b:s.to}) }
        else { s.from=null; s.to=null } }   // at a hub, for a line that does not end here: home to Earth with the order
    }
    if(s.from&&s.to) sail(G,s);
    else if(node!=='earth'){ s.origin=node; s.dest='earth'; s.mode='transit'; s.dir='in'; s.t=legDays(G,node,'earth',s); s.total=s.t }   // v4.14: a hull released in flight lands with no line — it heads home; the yards only see hulls at Earth
    else { s.waiting=true; G.pauseNow=true; log(G,'awaiting',{n:s.id}) }
  }

  // ---- colonies ----
  var partsMade=0;   // v4.0: the pace the ark-drive forecast reads
  for(var k in G.colonies){
    var c=G.colonies[k], p=planet(k);

    // works worlds convert; everyone else digs or grows from a finite seam
    // v4.10: hazard takes its share; the line brings the replacements
    if(c.pop>K.MIN_FOUND){ c.lossDebt=(c.lossDebt||0)+c.pop*p.haz*K.COLONY_LOSS; var cl=Math.floor(c.lossDebt); if(cl>0){ c.lossDebt-=cl; c.pop=Math.max(K.MIN_FOUND,c.pop-cl); G.stats.colonyLoss=(G.stats.colonyLoss||0)+cl } }
    // v4.4: the machines drink first; dry for KIT_GRACE years and they stand. v5.23: they drink from Earth's stock, above kitFloor
    if(kitDrinks(G,k)){ var burn=kitBurn(c);
      if(E.fuel-kitFloor(G)>=burn){ E.fuel-=burn; fl(G,'fuel.kitburn',-burn); openRes(G,'fuel'); G.ledger.fuelOut=(G.ledger.fuelOut||0)+burn; G.kitFuel=(G.kitFuel||0)+burn;
        if(c.fuelOut>=K.KIT_GRACE){ log(G,'kit_running',{p:k,t:c.tier}); forgeEv(G,k,'kit_running') } c.fuelOut=0 }
      else { c.fuelOut=(c.fuelOut||0)+1; if(c.fuelOut===K.KIT_GRACE){ log(G,'kit_starved',{p:k,t:c.tier}); forgeEv(G,k,'kit_starved') } } }
    var mult=rateMult(c)*tremorMult(G,p.sec);   // v5.42: a shaking ring gives half
    if(p.kind==='works'){
      c.store.metal=(c.store.metal||0)+c.pop*K.WORKS_LOCAL; fl(G,'s.metal.local',c.pop*K.WORKS_LOCAL);
      c.store.food=(c.store.food||0)+c.pop*K.WORKS_LOCAL*0.6; fl(G,'s.food.local',c.pop*K.WORKS_LOCAL*0.6);
      var want0=c.pop*p.rich*K.REFINE*mult, wOn=fullOn(c), want=wOn?want0*(1+K.FULL_PARTS):want0;   // v5.49: base demand decides the streak, the bonus is throughput on top
      var canM=(c.store.metal||0)/K.REFINE_METAL, canF=(c.store.food||0)/K.REFINE_FOOD;
      var made=Math.min(want,canM,canF);
      c.fullY=(want0>0.0001&&made>=want0*0.99)?(c.fullY||0)+1:0;   // v5.49: fed in full at the BASE rate — so the bonus never cuts its own streak
      fullCount(G,wOn,true);
      if(made>0.0001){
        c.store.metal-=made*K.REFINE_METAL; c.store.food-=made*K.REFINE_FOOD; fl(G,'s.metal.refine',-made*K.REFINE_METAL); fl(G,'s.food.refine',-made*K.REFINE_FOOD); if((c.idleWorks||0)>90) forgeEv(G,k,'feed_back'); c.idleWorks=0; partsMade+=made;
        if(G.drive){
          G.driveWork+=made; fl(G,'s.parts.refine',made); fl(G,'s.parts.drive',-made);
          if(G.driveWork>=driveWorkFor(G)) driveDone(G);
        } else { c.store.parts=(c.store.parts||0)+made; fl(G,'s.parts.refine',made) }
      } else { c.idleWorks=(c.idleWorks||0)+1; if(c.idleWorks===91) forgeEv(G,k,'feed_slow'); if(c.idleWorks===120){ log(G,'works_idle',{p:k}) } }
      forgeTally(G,k,c,p,want0,made);   // v5.49: the shortfall is read against the base demand
    } else {
      if(kitTier(c)>0) forgeTally(G,k,c,p,0,0);
      var out=Math.min(c.pop*p.rich*prodOf(p)*mult, G.reserves[k]);
      G.reserves[k]-=out;
      c.store[p.dep]=(c.store[p.dep]||0)+out; fl(G,'s.'+p.dep+'.mine',out); c.mined=(c.mined||0)+out;
      if(G.reserves[k]<=0&&!c.dry){c.dry=true;G.pauseNow=true;log(G,'depleted',{p:k})}
      /* v5.49: full = the line carries all the world gives, by the same numbers the card shows (lineRate: makes against carries); a dead seam, or no hull on the line, is not full */
      var lrF=lineRate(G,k); fullCount(G,fullOn(c),false);
      c.fullY=(lrF&&lrF.hulls>0&&lrF.makes>0.0001&&!lrF.piling)?(c.fullY||0)+1:0;
      /* v4.11 (Nikita, 28.09: 'судно снимается с линии, хотя на складе ещё что-то лежит'): the seam is dead but the
         pile is carried out to the last ton; a hull stands down only when it lands and finds nothing (loadAt) */
    }
    // colonies do not breed. Hands arrive on ships or they do not arrive at all.
  }

  var fr=foundryRate(G); if(fr.parts>0){ E.metal-=fr.metal; E.parts+=fr.parts; fl(G,'metal.foundry',-fr.metal); fl(G,'parts.foundry',fr.parts); partsMade+=fr.parts }   // v5.48: the Earth foundry
  G.partsRate=(G.partsRate||0)+(partsMade-(G.partsRate||0))/K.PARTS_EMA;

  // ---- Earth burns to stay alive ----
  directorStep(G);
  var nd=earthNeed(G);
  G.need=nd;
  var pa=activeCrisis(G);
  if(pa){                                                      // v4.20: the crisis drain, any of the four
    var dr=pulseDrain(G,pa.res);
    if(E[pa.res]>=dr){ E[pa.res]-=dr; fl(G,pa.res+'.pulse',-dr); G.pulseShort=false }
    else { fl(G,pa.res+'.pulse',-E[pa.res]); E[pa.res]=0; var d2=Math.max(0.2,E.people*K.STARVE_KILL*0.5); fl(G,'people.famine',-Math.min(d2,E.people)); E.people=Math.max(0,E.people-d2); E.lost=(E.lost||0)+d2;
      if(!G.pulseShort){ G.pulseShort=true; G.pauseNow=true; log(G,'pulse_short',{dep:pa.res}) } }
  }
  var hungry=false, cold=false;
  if(E.food>=nd.food){ E.food-=nd.food; fl(G,'food.eat',-nd.food) } else { fl(G,'food.eat',-E.food); E.food=0; hungry=true }
  if(E.metal>=nd.metal){ E.metal-=nd.metal; fl(G,'metal.burn',-nd.metal) } else { fl(G,'metal.burn',-E.metal); E.metal=0; cold=true }
  G.hungry=hungry; G.cold=cold;
  if(hungry){                                   // no rations: the home world buries people
    var died=Math.max(0.4,E.people*K.STARVE_KILL);
    fl(G,'people.famine',-Math.min(died,E.people)); E.people=Math.max(0,E.people-died); E.lost=(E.lost||0)+died;
    if(!G.lacking){G.lacking=true;G.pauseNow=true;log(G,'earth_short',{})}
  } else {
    G.lacking=false;
    if(E.lost>0.5){ var back=Math.min(E.lost,E.people*K.MEND+0.2); E.lost-=back }  // recovery is slow
  }

  // ---- something happens out there ----
  if(R()<K.EVENT_CHANCE){
    var keys=Object.keys(G.colonies).filter(function(k){return G.reserves[k]>0});   // v4.11: a dead seam has no pockets and no surprises
    if(keys.length){
      var k=keys[Math.floor(R()*keys.length)], c=G.colonies[k], p=planet(k), roll=R();
      if(roll<0.42){
        var b=Math.round(c.pop*p.rich*prodOf(p)*40*(0.6+R()));
        c.store[p.dep]=(c.store[p.dep]||0)+b; fl(G,'s.'+p.dep+'.event',b);
        log(G,'ev_rich',{p:k,q:b,dep:p.dep}); G.pauseNow=true;
      } else if(roll<0.58&&G.reserves[k]!==Infinity&&G.reserves[k]>0){
        /* v4.1 (Nikita, 24.09: "жила оказалась больше или меньше, чем планировали"): the mirror of ev_seam */
        var cut=Math.round(G.reserves[k]*(0.25+R()*0.3));
        G.reserves[k]=Math.max(1,G.reserves[k]-cut);
        log(G,'ev_short',{p:k,q:cut,dep:p.dep}); G.pauseNow=true;
      } else if(roll<0.74){
        var lost=Math.round((c.store[p.dep]||0)*(0.25+R()*0.4));
        fl(G,'s.'+p.dep+'.event',-Math.min(lost,c.store[p.dep]||0)); c.store[p.dep]=Math.max(0,(c.store[p.dep]||0)-lost);
        log(G,'ev_wreck',{p:k,q:lost,dep:p.dep}); G.pauseNow=true;
      } else if(roll<0.88){
        var died=Math.round(c.pop*(0.10+R()*0.15));
        c.pop=Math.max(4,c.pop-died);
        log(G,'ev_disaster',{p:k,q:died}); G.pauseNow=true;
      } else {
        var seam=Math.round(K.RESERVE_BASE*Math.pow(K.RESERVE_GROW,p.sec)*p.rich*(0.15+R()*0.25));
        if(G.reserves[k]!==Infinity){ G.reserves[k]+=seam; c.dry=false; log(G,'ev_seam',{p:k,q:seam,dep:p.dep}); G.pauseNow=true }
      }
    }
  }

  var settled=0; for(var k in G.colonies) settled++;
  if(settled>G.stats.peak) G.stats.peak=settled;
  if(G.day%K.SHIFT_YEARS===0) chronShift(G,settled);

  evacQueueTick(G);   // v5.34: the evacuations put in the queue
  orderTick(G);       // v5.37: the order of the shift
  // ---- the larder forecast (v4.28, F-11) ----
  if(G.day>=200){ var ff=foodForecast(G); G.foodFc=ff;
    if(foodShort(G)){ if(!G.foodWarned&&G.day>=K.FOOD_PAUSE_FROM){ G.foodWarned=true; G.pauseNow=true; log(G,'food_horizon',{y:ff.y,n:ff.n,h:Math.round(E.food),k:ff.farms}) } }
    else if(G.foodWarned&&(!ff||ff.n>K.FOOD_HORIZON*1.5)) G.foodWarned=false; }   // re-armed once the horizon clears, so a second slide is told again
  // ---- the Long Night ----
  if(!nightKnown(G)&&(SECTORS.length>=K.NIGHT_TRIGGER_SECTORS||G.day>=K.NIGHT_TRIGGER_YEAR)) openArk(G);   // v5.41: the ark, not a date
  if(G.door) doorTick(G);
  if(G.night){
    var left=G.night-G.day;
    if(left===K.NIGHT_NEAR||left===100||left===25){ G.pauseNow=true; log(G,'night_near',{n:left,s:arkSouls(G)}) }
    if(!G.mutinyWarned){ var mf=mutinyForecast(G); if(mf&&mf.n<=K.MUTINY_WARN){ G.mutinyWarned=true; G.pauseNow=true; log(G,'mutiny_warn',{n:mf.n,p:mf.pid,f:mf.f,h:Math.round(E.food)}) } }
    for(var ck in G.colonies){ var cc=G.colonies[ck]; var ll=lastLift(G,ck); if(!ll) continue; if(ll.st==='cut'){ if(!cc.cut){ cc.cut=true; log(G,'world_cut',{p:ck,n:ll.pop}) } } else if(ll.st==='open'&&cc.cut) cc.cut=false }   // v4.33: said once, the year the last lift is missed; a faster drive can open the world again
    if(left===K.DOOMSDAY_AT) log(G,'doomsday',{n:left,b:arkCaps(arkRings(G)),h:Math.round(E.people)});   // v5.10: b — the pods (was: who would board)
    if(left<=0){ endNight(G); return }
  }
  // there is no victory screen any more — the chart runs as far as you can push it.
  // The only ending is the home world going quiet, and it has to actually arrive.
  if(hungry){
    G.famine=(G.famine||0)+1;
    if(G.famine===1||G.famine===Math.round(K.DEAD_DAYS*0.6)){ G.pauseNow=true; log(G,'earth_dead',{n:K.DEAD_DAYS-G.famine}) }
    if(G.famine>=K.DEAD_DAYS){ G.over='lose'; log(G,'lose',{}); log(G,'desk_silent',{n:K.DEAD_DAYS}) }
  } else if(G.famine) G.famine=Math.max(0,G.famine-1);   // fed days pay famine back one for one, no faster
}

/* ---------- the advisor: the game does the arithmetic and says what wants a decision ----------
   Pure. Returns [{code, sev, pid?, sid?, hull?, n?}] ordered worst-first. */
function advice(G){
  var out=[], E=G.earth, i, k;
  var nd=G.need||earthNeed(G);

  var fd=Math.floor(E.food/Math.max(0.1,nd.food)), md=Math.floor(E.metal/Math.max(0.1,nd.metal));
  if(G.hungry) out.push({code:'a_starving',sev:'bad',n:Math.round(E.people)});
  else if(fd<25) out.push({code:'a_food',sev:fd<10?'bad':'warn',n:fd});
  else if(foodShort(G)) out.push({code:'a_foodhor',sev:G.foodFc.n<=120?'bad':'warn',n:G.foodFc.n,y:G.foodFc.y,h:G.foodFc.farms});   // v4.28 F-11
  if(G.cold) out.push({code:'a_cold',sev:'bad'});
  else if(md<25) out.push({code:'a_metal',sev:md<10?'bad':'warn',n:md});
  var hasWell=false; for(k in G.colonies){ var pw=planet(k); if(pw&&pw.kind==='well'&&G.reserves[k]>0) hasWell=true }
  if(!hasWell&&E.fuel<260&&Object.keys(G.colonies).length>=2) out.push({code:'a_nowell',sev:E.fuel<60?'bad':'warn',n:Math.round(E.fuel)});
  else if(E.fuel<30) out.push({code:'a_fuel',sev:E.fuel<12?'bad':'warn',n:Math.round(E.fuel)});
  // hulls of a retired generation sitting idle are metal on the slipway
  var oldIdle=G.ships.filter(function(s){return s.mode==='idle'&&s.at==='earth'&&!(s.from&&s.to)&&!s.reserve&&hullGen(s)<(G.gen||0)}).length;   // v4.29: the ark reserve is not idle metal
  if(oldIdle>=4) out.push({code:'a_scrap',sev:'ok',n:oldIdle,g:(G.gen||0)});

  for(k in G.colonies){
    var c=G.colonies[k], p=planet(k);
    if(!p) continue;
    var lines=G.ships.filter(function(s){return s.mode!=='dead'&&s.from&&s.to&&(s.from===k||s.to===k)});
    var lr=lineRate(G,k);
    var dep = p.kind==='works'?'parts':p.dep;
    var sitting = Math.round(c.store[dep]||0);
    var dry = G.reserves[k]!==Infinity && G.reserves[k]<=0;

    var cap=popCap(p), miss=Math.floor(cap-c.pop);

    // a worked-out seam with a full warehouse still has something to haul.
    // never tell the player there is nothing to take while the store is full.
    if(dry&&sitting>20){ out.push({code:'a_lastload',sev:'warn',pid:k,n:sitting}); continue }
    if(dry){ if(lines.length) out.push({code:'a_dry',sev:'bad',pid:k,n:lines.length}); continue }

    // v4.4: kits
    if(c.kit&&lines.length&&lineHold(G,k)<c.kit.w) out.push({code:'a_kithold',sev:'warn',pid:k,n:c.kit.w,t:c.kit.tier});
    if(c.kit&&!lines.length) out.push({code:'a_kithold',sev:'warn',pid:k,n:c.kit.w,t:c.kit.tier});
    if(kitTier(c)>0&&(c.fuelOut||0)>=K.KIT_GRACE) out.push({code:'a_kitfuel',sev:'warn',pid:k,t:c.tier});
    if(!lines.length){
      // one message, not three: no line means nothing leaves and no hands arrive
      out.push({code: miss>cap*0.3?'a_nolineShort':'a_noline', sev:'warn', pid:k, n:miss});
    } else {
      if(lr&&lr.piling&&sitting>120) out.push({code:'a_pile',sev:'warn',pid:k,n:sitting});
      // a factory with a line is being fed; only speak up if it has sat idle a long while
      if(p.kind==='works'&&(c.idleWorks||0)>90) out.push({code:'a_feedslow',sev:'warn',pid:k,n:c.idleWorks});
    }
    if(p.kind==='works'&&!lines.length&&(c.store.metal<2||c.store.food<2)) out.push({code:'a_feed',sev:'bad',pid:k});
  }

  var idle=G.ships.filter(function(s){return s.mode==='idle'&&s.at==='earth'&&!(s.from&&s.to)&&!s.reserve});   // v4.29: reserved hulls wait on purpose
  if(idle.length&&idle.length-oldIdle>0) out.push({code:'a_idle',sev:'warn',n:idle.length,sid:idle[0].id});

  var free=null, fleetLim=sectorLimit(G.gen||0);
  for(i=0;i<PLANETS.length;i++){ var pp=PLANETS[i];
    if(!G.colonies[pp.id]&&!G.ghost[pp.id]&&sectorOpen(G,pp.sec)&&!ringOut(G,pp.sec)&&pp.sec<=fleetLim){ free=pp.id; break } }
  if(free&&idle.length&&E.people>=K.MIN_FOUND+K.EARTH_KEEP) out.push({code:'a_settle',sev:'ok',pid:free,sid:idle[0].id});

  for(i=HULLS.length-1;i>=0;i--){ var h=HULLS[i];
    if(h.gen!==(G.gen||0)) continue;
    if(reach(G)>=h.reach&&E.metal>=h.metal&&E.fuel>=h.fuel&&E.parts>=(h.parts||0)&&E.people-K.EARTH_KEEP>=(h.crew||0)){ out.push({code:'a_build',sev:'ok',hull:i}); break } }
  // v4.4: one kit suggestion at a time — the richest world with a line that can carry it and a seam worth it
  if(kitOpen(G)){ var bk=null, bv=0;
    for(k in G.colonies){ var ck=G.colonies[k], pk=planet(k); if(!pk) continue; if(canKit(G,k)!=='ok') continue;
      var kk2=kitCost(ck); if(lineHold(G,k)<kk2.w) continue;
      if(G.reserves[k]!==Infinity&&G.reserves[k]<ck.pop*pk.rich*prodOf(pk)*Math.pow(K.KIT_OUT,kk2.tier)*150) continue;   // seam would be gone inside 150 years
      var v=ck.pop*pk.rich; if(v>bv){ bv=v; bk={pid:k,t:kk2.tier} } }
    if(bk){ var kg=kitGain(G,bk.pid); out.push({code:'a_kit',sev:'ok',pid:bk.pid,t:bk.t,kx:Math.round(kg.now),ky:Math.round(kg.with)}) } }
  // v4.4: rations pile up for the ark — say so, or the player reads it as waste
  if(G.night&&fd>60) out.push({code:'a_foodpile',sev:'ok',n:fd});
  // v4.10 (Nikita, 27.09): a flock of couriers where one hauler would do
  for(k in G.colonies){ var nc=lineCount(G,k,'courier'); if(nc<3) continue;
    var hi=currentHull(G,'hauler'); if(hi===null||!canReachSector({hull:hi},planet(k).sec)||reach(G)<HULLS[hi].reach) continue;
    out.push({code:'a_bigger',sev:'ok',pid:k,n:nc}); break }
  // v4.7: hulls on the pier with no hands to sign
  var cw=0; for(i=0;i<G.ships.length;i++){ if(G.ships[i].crewWait&&G.ships[i].mode==='idle') cw++ }
  if(cw) out.push({code:'a_crew',sev:'bad',n:cw});
  // hands with nothing to do: the v3.3 problem, said out loud
  if(E.people-K.EARTH_KEEP>420) out.push({code:'a_idlehands',sev:'ok',n:Math.round(E.people)});
  // the Long Night
  if(G.night){
    var nl=nightLeft(G), souls=arkSouls(G), lb=leftBehind(G);
    if(nl<=K.NIGHT_NEAR){
      if(lb.hulls+lb.colonies>souls*0.25) out.push({code:'a_nightrecall',sev:'bad',n:nl,h:lb.hulls,c:lb.colonies});
    }
    if(!arkReady(G)){
      /* two thousand years of a red line nobody can act on yet is noise: it turns bad inside 2×NIGHT_NEAR */
      var fc=driveForecast(G,G.arkMark), gm=G.arkMark, sv2=nl<=K.NIGHT_NEAR*2?'bad':'warn';
      if(fc.st==='ok'&&fc.y>G.night) out.push({code:'a_arkd_late',sev:sv2,gr:gm,y:fc.y,l:fc.y-G.night});
      else if(fc.st==='ok'&&fc.y>G.night-K.NIGHT_NEAR/2) out.push({code:'a_arkd_tight',sev:'warn',gr:gm,y:fc.y,l:G.night-fc.y});
      else if(fc.st==='settled') out.push({code:'a_arkd_reach',sev:sv2,gr:gm,n:fc.n,r:fc.r});
      else if(fc.st==='host') out.push({code:'a_arkd_host',sev:sv2,gr:gm,n:K.DRIVE_POP});
      else if(fc.st==='stalled') out.push({code:'a_arkd_stall',sev:sv2,gr:gm});
    }
    /* v4.5 (run 768210301: nine Generation V couriers bought in the last 300 years never sailed once — every
       crew refused). Say it before the metal is spent: the shortest line still open already refuses. */
    var minRt=null; for(k in G.colonies){ var probe={hull:HULLS.length-3};
      var rt=legDays(G,k,'earth',probe)*2; if(minRt===null||rt<minRt) minRt=rt }
    if(minRt!==null&&nl<K.MUTINY_MIN*minRt) out.push({code:'a_lastbuild',sev:'warn',n:Math.round(minRt),l:nl});
    var mfc=mutinyForecast(G); if(mfc&&mfc.n>0&&mfc.n<=K.MUTINY_WARN) out.push({code:'a_mutinysoon',sev:mfc.n<=30?'bad':'warn',n:mfc.n,pid:mfc.pid,l:mfc.f,h:Math.round(G.earth.food)});
    var lf=null, lfk=0; for(k in G.colonies){ var lk=lastLift(G,k); if(lk&&lk.st==='open'&&lk.n<=K.LIFT_WARN){ lfk++; if(!lf||lk.n<lf.n){ lf=lk; lf.pid=k } } }   // v4.33: the nearest last lift, and how many more are inside the window
    if(lf) out.push({code:'a_lastlift',sev:lf.n<=25?'bad':'warn',pid:lf.pid,n:lf.n,y:lf.y,h:lf.pop,k:lfk,l:K.LIFT_WARN});
    var mut=0; for(i=0;i<G.ships.length;i++){ if(G.ships[i].mutiny&&G.ships[i].mode==='idle') mut++ }
    if(mut) out.push({code:'a_mutiny',sev:'warn',n:mut});
    if(arkRings(G)<1) out.push({code:'a_ark',sev:nl<=K.NIGHT_NEAR?'warn':'ok'});   // nothing paid yet
    if(G.door){ var nd0=null; for(var dsec in G.door.dark){ if(G.door.out[dsec]!==undefined) continue; var dw=ringWorlds(G,+dsec); if(!dw.c) continue;   // v5.41: the next ring to go dark with people on it
        if(!nd0||G.door.dark[dsec]<nd0.y) nd0={y:G.door.dark[dsec],sec:+dsec,c:dw.c,h:dw.h} }
      if(nd0) out.push({code:'a_ringdark',sev:nd0.y-G.day<=K.DARK_WARN*2?'bad':'warn',r:ringRn(nd0.sec),n:nd0.y-G.day,c:nd0.c,h:nd0.h}) }
    var cvA=arkConvoy(G); if(!cvA.ok&&nl<=K.NIGHT_NEAR*2) out.push({code:'a_convoy',sev:nl<=K.NIGHT_NEAR?'bad':'warn',n:cvA.have,k:cvA.all});   // v5.10: the convoy is a share of the fleet — said when the end is near
  } else if(nightKnown(G)&&arkRings(G)<1) out.push({code:'a_ark',sev:'ok'});   // v5.41: the ark before the door

  if(!G.drive&&settledCount(G)>=driveReachFor(G)){
    for(k in G.colonies){ if(planet(k)&&planet(k).kind==='works'&&G.colonies[k].pop>=K.DRIVE_POP){
      out.push({code:'a_drive',sev:'ok',n:(G.driveLvl||0)+1}); break } }
  }
  var sv=canSurvey(G);
  if(sv==='ok') out.push({code:'a_survey',sev:'ok',n:SECTORS.length+1});

  /* v3.2: the chart may now run past the fleet. Two different messages:
     nothing left within range (build the next generation) and nothing left
     at all (chart further out). */
  var freeNear=0, freeFar=0;
  for(i=0;i<PLANETS.length;i++){ var pz=PLANETS[i];
    if(G.colonies[pz.id]||G.ghost[pz.id]||ringOut(G,pz.sec)) continue;   // v5.41: a dark ring has no worlds to settle
    if(pz.sec<=fleetLim) freeNear++; else freeFar++; }
  if(!freeNear&&freeFar) out.push({code:'a_genwall',sev:'warn',n:(G.gen||0)+2});
  if(!freeNear&&!freeFar&&sv!=='ok') out.push({code:'a_chartfull',sev:'ok'});

  var rank={bad:0,warn:1,ok:2};
  out.forEach(function(x,n){ x.key=x.code+':'+(x.pid||x.hull||''); });
  /* v3.8.1 (log 57539013): a_metal was dismissed in year 108 and never seen again; Earth ran dry for the
     last 1100 years of the run with the warning silenced. A dismissal now lasts K.DISMISS_YEARS, and a
     warning that has turned bad ignores it. */
  out=out.filter(function(x){ var d=G.dismissed[x.key]; if(d===undefined) return true; if(x.sev==='bad') return true; return G.day-d>K.DISMISS_YEARS });
  out.sort(function(a,b){return rank[a.sev]-rank[b.sev]});
  return out;
}

/* ---------- v5.21: OBJECTIVES — the next thing worth doing, read off the gates that already exist ----------
   Nikita 12.11 (a live playtest of v5.20: «ему не хватает цели… нужен какой-то журнал квестов»). Nothing here is a rule:
   no reward, no state but the list of what is done (G.done, kept by log()). `now` is in order of urgency — its first entry
   is what the card on the chart names; `drive` and `ark` are the two long bars under it (Claude — awaiting review:
   the order of `now`, and the convoy named only inside 2×NIGHT_NEAR, as its flag is). v5.22: inside that window the ark comes first. */
var FEED_THIN=0.75;   // ui.js FORGE_WARN: a works' line that brings under this share of what it burns
var DONE={first_landfall:1,surveyed:1,drive_mark:1,night_dated:1,ark_bought:1,ark_drive:1};
function freeWorld(G,kind){ var lim=Math.min(SECTORS.length,sectorLimit(G.gen||0)), best=null;
  for(var i=0;i<PLANETS.length;i++){ var p=PLANETS[i]; if(p.sec>=lim||(kind&&p.kind!==kind)||ringOut(G,p.sec)) continue;
    if(G.colonies[p.id]||(G.ghost&&G.ghost[p.id])||enRoute(G,p.id)) continue;
    if(!best||p.sec<best.sec||(p.sec===best.sec&&p.dist<best.dist)) best=p }
  return best?best.id:null }
/* v5.31 → v5.32. The first upgrade package (Nikita's run 16.11, p.10: «когда можно строить upgrade package хочу чтобы игра дала такое
   задание и показала, что это круто и надо делать»). v5.31 made it a task of the helper that held the screen until the package was ordered;
   Nikita 16.11: «В табло задач вывести» — it is an objective now (o_kit), seen with the helper and without her, and nothing is locked.
   The world: the packages are open (kitOpen), none was ever ordered or installed, a world can take one (its seam alive) with a hull on its
   line that lifts it; Earth may still be short of the price. A mine, farm or well before a works (a works' package eats more metal and rations); the biggest gain first. */
function kitFirst(G){ if(!kitOpen(G)||((G.stats&&G.stats.kits)||0)>0) return null; var k, best=null, bv=-1;
  for(k in G.colonies){ var c=G.colonies[k]; if(kitTier(c)||c.kit||c.kitShip) return null }
  for(k in G.colonies){ var ck=canKit(G,k); if((ck!=='ok'&&ck!=='metal'&&ck!=='parts')||lineHold(G,k)<kitCost(G.colonies[k]).w) continue;   // short of metal or parts at home it still stands (reviewer v5.32: it blinked with Earth's stock) — the button on UPGRADE says what is short
    var g=kitGain(G,k), v=(g?g.with-g.now:0)+(planet(k).kind==='works'?0:1e6); if(v>bv){ bv=v; best=k } }
  return best }
function objectives(G){
  var now=[], lvl=G.driveLvl||0, s=settledCount(G), need=driveReachFor(G), nc=reach(G), k, p, c, i;
  function add(code,o){ o=o||{}; o.code=code; now.push(o) }
  var works=[], host=null, big=null, idle=null, bare=null, bareFarm=null;
  for(k in G.colonies){ p=planet(k); c=G.colonies[k]; if(!p) continue;
    if(p.kind==='works'){ works.push(k); if(!big||c.pop>G.colonies[big].pop) big=k;
      if(c.pop>=K.DRIVE_POP&&(!host||c.pop>G.colonies[host].pop)) host=k;
      var lf=lineFit(G,k); if(!idle&&(!lf||(lf.need>0.001&&lf.carries<lf.need*FEED_THIN))) idle=k }   // a works never quite stands (local scrap) — «unfed» is a thin line, as the advisor has it
    else if(G.reserves[k]>0&&!onLine(G,k).length&&!c.evacQ){ if(!bare) bare=k; if(p.kind==='farm'&&!bareFarm) bareFarm=k } }
  var farm=freeWorld(G,'farm'), any=freeWorld(G), flying=false, ring=SECTORS.length+1;
  for(i=0;i<G.ships.length;i++) if(G.ships[i].mode==='transit'&&G.ships[i].job==='colonize') flying=true;
  /* first the larder and what stands still */
  if(!nc){ if(flying) add('o_time'); else add('o_first',{p:farm||any}) }
  else if(G.hungry||foodShort(G)){ if(bareFarm) add('o_line',{p:bareFarm}); else if(farm) add('o_farm',{p:farm}); else add('o_food') }
  else if(nc===1&&bare) add('o_line',{p:bare});
  var head=now.length;   // v5.22: what the ark still lacks goes in here when the Night is near
  var kf=kitFirst(G), kg=kf&&kitGain(G,kf); if(kg) add('o_kit',{p:kf,a:kg.now,b:kg.with,r:kg.res});   // v5.32: the first package — after the larder, before the hack and the works (Claude — awaiting review)
  var hk=hackNext(G); if(hk) add('o_hack',{k:hk.k});
  if(idle) add('o_feed',{p:idle});
  /* the drive: worlds, a works, hands at it, the programme, its parts */
  var d=null;
  if(G.drive) d={code:'o_parts',n:Math.floor(G.driveWork||0),k:driveWorkFor(G)};
  else if(hackWait(G,'drive')) d=null;
  else if(lvl>=K.GEN_LAST) d=null;   // v5.41: Generation VII is the last
  else if(s<need) d=any?{code:'o_settle',p:any,n:need-s}:{code:'o_survey',n:ring};
  else if(!works.length){ var fw=freeWorld(G,'works'); d=fw?{code:'o_works',p:fw}:{code:'o_survey',n:ring} }
  else if(!host) d={code:'o_grow',p:big,n:K.DRIVE_POP};
  else if(driveAhead(G)) d={code:'o_survey',n:ring};   // v5.34: the drive does not run ahead of the chart on the card's say-so
  else d={code:'o_drive'};
  if(!nc&&d&&d.code==='o_settle') d=null;   // the first world is that objective already
  if(d&&d.code==='o_survey'&&SECTORS.length>=K.RING_LAST) d=null;   // v5.41: no ring past the last — the door is its own objective
  if(d) d.g=lvl+2;
  /* the ark: a first ring, its drive, pods for everyone, the convoy when the end is near */
  var A=null;
  if(nightKnown(G)){ var rings=arkRings(G), paid=arkPaid(G), board=arkBoard(G), caps=arkCaps(rings), cv=arkConvoy(G), left=G.night?nightLeft(G):Infinity, ready=arkReady(G);   // v5.41: from the day the ark is known; no date — never near
    var pods=paid<1?{code:'o_ark'}:(caps<board&&paid<=rings?{code:'o_pods',n:caps,k:board}:null);
    var conv=(!cv.ok&&left<=K.NIGHT_NEAR*2)?{code:'o_convoy',n:cv.have,k:cv.all}:null;
    /* v5.22 (a mouse run of v5.21 to the Night: 286 years left, not a pod bought, 46 000 metal at home — and the card said
       «Feed the works»): inside 2×NIGHT_NEAR whatever the ark lacks — a first ring, pods for everyone, the convoy, the drive she
       cannot sail without — stands right after the larder, before the hack and the works. A first ring before the convoy:
       with no pod the convoy wakes nobody. Further from the Night the order is as it was */
    var near=left<=K.NIGHT_NEAR*2, seq=[], urgent=[];
    if(pods&&pods.code==='o_ark'){ seq.push(pods); pods=null }
    if(conv&&left<=K.NIGHT_NEAR){ seq.push(conv); conv=null }
    if(ready){ if(pods) seq.push(pods); if(d) seq.push(d) } else { if(d) seq.push(d); if(pods) seq.push(pods) }
    if(conv) seq.push(conv);
    for(i=0;i<seq.length;i++){ var q=seq[i];
      if(near&&(q.code==='o_ark'||q.code==='o_pods'||q.code==='o_convoy'||(q===d&&!ready))) urgent.push(q); else now.push(q) }
    for(i=urgent.length-1;i>=0;i--) now.splice(head,0,urgent[i]);
    A={night:G.night||0,near:left<=K.NIGHT_NEAR*2,board:board,caps:caps,wake:arkWakeN(G),have:cv.have,all:cv.all,convoy:cv.ok,ready:ready,mark:G.arkMark,lvl:lvl};
  } else if(d) now.push(d);
  if(canSurvey(G)==='ok'&&!now.some(function(o){ return o.code==='o_survey' })) add('o_survey',{n:ring});
  if(canDoor(G)==='ok') add('o_door',{n:SECTORS.length,k:K.DOOR_YEARS});   // v5.41: the last objective — when the player is ready
  if(!now.length) add('o_time');
  return {now:now, drive:{g:lvl+2,settled:s,need:need,work:Math.floor(G.driveWork||0),workNeed:driveWorkFor(G),running:!!G.drive}, ark:A, done:G.done||[]} }

function dismiss(G,key){ G.dismissed[key]=G.day; return 'ok' }
function undismissAll(G){ G.dismissed={}; return 'ok' }

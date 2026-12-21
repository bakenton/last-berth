# MAP — оглавление core.js / ui.js / menu.js

Сгенерировано `python3 tools/map.py > MAP.md` после каждой правки кода. Не править руками.
Навигация: `grep -n <имя> MAP.md` → `sed -n "<строка-40>,<строка+40>p" work/<файл>`. Код целиком не открывать.
Формат: `строка  имя(аргументы) [длина]  назначение`. «≈ …» = комментария нет, показано начало кода.

## core.js (2435 строк)

```
    3  var VERSION  LONG NIGHT — core simulation. No DOM. Pure state + pure-ish mutators.
    4  mulberry32(a) [1]  ≈ return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>

    6  ## THE CHART BUILDS ITSELF
   10  var SECTORS  ≈ [];
   11  var PLANETS  ≈ [];
   13  var LOBES  v4.21 (F-21): the chart is cut into six lobes of 60 degrees, the sides of the world. Lobe 0 is centred on twel
   14  lobeOf(ang) [1]  ≈ var a=((ang+LOBE_ARC*2)%(Math.PI*2)+Math.PI*2)%(Math.PI*2); return Math.floor(a/LOBE_ARC)%
   15  lobeEdge(i) [1]  ≈ return -LOBE_ARC*2+i*LOBE_ARC }
   16  lobeMid(i) [1]  ≈ return -Math.PI/2+i*LOBE_ARC }
   20  var RING_NAMES  v4.21 (Nikita, 06.10): rings carry a number and the name of an Italian figure — generals, artists, politicians
   21  var W_NAMES  ≈ ['Tallow','Brine','Cinder','Marrow','Solace','Vesper','Gallows','Ferrous','Hollow','Threno
   25  var DESIGS  ≈ ['LV','HD','NR','KX','QT','ZD','BC','GR','TS','WN','PX','MV','AR','EL','SH','UM'];
   27  secName(i) [1]  ≈ var n=RING_NAMES.length, cyc=Math.floor(i/n), nm=RING_NAMES[i%n].toUpperCase(); return (i+
   28  secRadius(i) [1]  ≈ return 170+i*88 }
   32  genSector(rnd,i) [20]  every sector gets one of each trade, so the player is never starved of fuel
   54  openSector(G) [18]  Appends one more sector to the chart. Called at world-gen and on every survey.
   75  giftBase(n) [7]  v5.45: the old formula, kept as it was — the gift a world gives on settling (giftFor) still reads THIS, so it 
   82  surveyCost(n) [5]  n=0 (the start ring) keeps the old numbers; past the table the last row stands
   90  canSurvey(G) [11]  v3.2: the chart is no longer bounded by what the fleet can reach. You may
  101  survey(G) [17]  ≈ var chk=canSurvey(G); if(chk!=='ok') return chk;

  119  ## HULL GENERATIONS
  132  var HULL_BASE  v4.5 (Nikita, 26.09, run 768210301: 'курьеры 5–6 поколений имбовые, тягачи и грузовозы бессмысленны'):
  137  var HULLS  ≈ [];
  138  genHull(gen,j) [12]  ≈ var b=HULL_BASE[j], g=gen;
  150  ensureGen(gen) [1]  ≈ while(HULLS.length<(gen+1)*3){ var g=Math.floor(HULLS.length/3); for(var j=0;j<3;j++) HULL

  151  ## RANGE
  161  var CLASS_RANGE  ≈ {courier:1, hauler:2, freighter:3};
  162  classRange(key,gen) [1]  ≈ return (CLASS_RANGE[key]||1)+gen }
  163  hullRange(h) [1]  ≈ return h? classRange(h.key,h.gen||0) : 0 }
  165  sectorLimit(gen) [1]  the furthest sector ANY hull of this generation can fly to (the freighter)
  166  hullGen(s) [1]  ≈ return (HULLS[s.hull]&&HULLS[s.hull].gen)||0 }
  167  shipRange(s) [1]  ≈ return hullRange(HULLS[s.hull]) }
  168  canReachSector(s,sec) [1]  ≈ return sec<=shipRange(s) }

  169  ## NODES-1.00 (NIKITA, 03.11): HUBS
  175  lineTo(G,pid) [1]  ≈ var c=G.colonies[pid]; return (c&&c.via&&G.colonies[c.via])?c.via:'earth' }
  176  feedersOf(G,pid) [1]  ≈ var out=[]; for(var k in G.colonies){ if(G.colonies[k].via===pid) out.push(k) } return out
  177  isHub(G,pid) [1]  ≈ var c=G.colonies[pid]; return !!(c&&c.hub) }
  178  hubCount(G) [3]  v5.35: a hub on its way to a worked-out world is one already
  181  hubCap(G) [1]  ≈ return K.HUB_BASE+(G.gen||0) }
  182  hubCost(G) [1]  ≈ var g=Math.pow(K.HUB_GROW,hubCount(G)); return {metal:Math.round(K.HUB_METAL*g), parts:Mat
  184  hubBuildCheck(G,pid) [5]  why this world cannot become a hub now; 'ok' when it can
  189  buildHub(G,pid) [6]  ≈ var r=hubBuildCheck(G,pid); if(r!=='ok') return r;
  200  canHubFound(G,shipId,pid) [8]  v5.35 (Nikita's run 16.11, p.21: «Хочу мочь кликнуть на планету, которую уже эвакуировали и мочь построить там
  208  hubFound(G,shipId,pid) [4]  ≈ var r=canHubFound(G,shipId,pid); if(r!=='ok') return r;
  212  hubFoundBack(G,s) [1]  ≈ if(!s.hubFound) return; G.earth.metal+=s.hubFound.metal; G.earth.parts+=s.hubFound.parts; 
  214  feedersHome(G,hub) [6]  v5.02: a hub's feeders go back to Earth with their hulls, as setVia does; a hull that cannot fly to Earth stan
  223  hubRefund(G,pid) [3]  v5.12 (Nikita 11.11: «снести хаб и получить четверть тех ресурсов, что я в него вложил»): a quarter of this hu
  226  razeHub(G,pid) [7]  ≈ var c=G.colonies[pid]; if(!c||!c.hub) return 'nohub';
  234  depotKinds(G,pid) [5]  a hub, or a world that was one: Earth takes the whole depot — less the fuel its own machines drink
  240  kitIdle(G,pid) [1]  v5.12 (Nikita 11.11, a spent hub sold a tier for +0 that burnt fuel): machines on a dead seam have nothing to 
  241  kitDrinks(G,pid) [1]  ≈ return kitTier(G.colonies[pid])>0&&!kitIdle(G,pid) }
  242  lineOk(G,s,pid) [6]  nodes-1.01: the line is full of couriers
  249  lineRefuse(G,s,pid) [7]  nodes-1.01 UI getter: why lineOk refuses this hull on this world's line — a MSG code; 'ok' when it flies. Mirr
  256  hubCheck(G,pid,hub) [9]  ≈ var c=G.colonies[pid], p=planet(pid); if(!c||!p) return 'nocolony';
  265  setVia(G,pid,hub) [12]  ≈ var r=hubCheck(G,pid,hub); if(r!=='ok') return r;
  278  hubHands(G,hub) [2]  hands a hub's line brings from Earth for its feeders: what they lack, less those already waiting at the hub
  281  hubLoad(G,s,hub,w) [5]  a feeder at her hub: the kit, then hands (v5.23: no fuel in the hold — the machines burn Earth's stock where t
  287  classFor(sec,gen) [5]  cheapest class that can serve a sector at this generation; null = nothing can
  293  genForSector(sec) [1]  generation needed before any hull can reach this sector
  295  var K  ≈ {
  506  planet(id) [1]  ≈ for(var i=0;i<PLANETS.length;i++)if(PLANETS[i].id===id)return PLANETS[i];return null}
  509  popCap(p) [1]  how many people a world can hold, and how many it wants before it digs at full rate
  510  popWant(p) [1]  ≈ return popCap(p) }

  511  ## V4.4: EXTRACTION KITS
  512  kitTier(c) [1]  ≈ return (c&&c.tier)||0 }
  513  kitLive(c) [1]  machines standing = no multiplier
  514  rateMult(c) [1]  ≈ return kitLive(c)? Math.pow(K.KIT_OUT,kitTier(c)) : 1 }
  517  storeCap(c) [1]  v4.5 (Nikita, 26.09: 'не хочу, чтобы ресурсы сгорали'): a world's stockyard has no ceiling. What the
  518  kitBurn(c) [1]  ≈ return K.KIT_FUEL*kitTier(c) }
  523  kitFloor(G) [1]  v5.23 (Nikita 13.11: «топливо сделать полностью абстрактным»): fuel is hauled to Earth only and burnt from her
  525  kitGain(G,pid) [4]  v4.31 (Nikita, 13.10, F-37): what the next kit does to this world in numbers — output a year now and with it, 
  529  kitCost(c) [2]  ≈ var t=kitTier(c)+1, m=Math.round(K.KIT_METAL*Math.pow(K.KIT_GROW,t-1)), p=Math.round(K.KIT
  531  kitOpen(G) [1]  ≈ return (G.driveLvl||0)>=K.KIT_GATE_DRIVE }
  535  kitPaid(c) [1]  v5.34 (Nikita's run 16.11, p.9: «когда эвакуирешь планету, то upgrade package тоже с собой забирали в ресурсах
  536  liftBack(G,pid) [4]  ≈ var c=G.colonies[pid]; if(!c) return null;
  541  lineHold(G,pid) [2]  the biggest hold on this world's line; 0 if nothing runs there
  543  canKit(G,pid) [11]  ≈ var c=G.colonies[pid]; if(!c) return 'nocolony';
  554  orderKit(G,pid) [8]  ≈ var r=canKit(G,pid); if(r!=='ok') return r;
  563  feedRates(G,node) [5]  what a world burns per year that Earth has to send it: works eat metal and rations (v5.23: the machines' fuel 
  571  fedMult(G) [1]  Earth's own output rides on the people left at home — but only so far.
  572  handsRate(G) [1]  v4.7: Earth empties
  573  earthOutput(G) [4]  ≈ var h=Math.max(0,G.earth.people-K.EARTH_CREW);
  578  crewOut(G) [1]  hands currently riding hulls rather than working at home
  581  crewAway(G) [1]  v3.9.1 (log 519788167: 1562 hands sat on hulls idle at Earth and were counted as left behind): a crew
  582  crewDocked(G) [1]  ≈ return crewOut(G)-crewAway(G) }
  588  earthNeed(G) [7]  G.earth.people is the pool of hands Earth can still put on a ship, not the
  598  openRes(G,res) [1]  v4.34 (Nikita, 15.10: 'игрок должен всё получать постепенно', option B): a resource is open from the day the p
  599  isOpen(G,res) [1]  a save from before v4.34 has every resource open
  600  burnAge(G,res) [1]  ≈ return 1+Math.max(0,G.day-((G.opened&&G.opened[res])||0))/K.APPETITE }
  601  openPaid(G,c) [1]  ≈ for(var r in c){ if(r!=='people'&&r!=='food'&&(c[r]||0)>0) openRes(G,r) } }
  604  pulseDrain(G,res) [4]  v4.20: what Earth takes a year while a crisis runs — at least the doubled burn, and PULSE_SHARE of what the em
  614  lobeCount(G,lobe) [1]  v4.21 (Nikita, 06.10, F-21): the director. Events come in three families, each told before it happens:
  615  lobeEvents(G,lobe) [1]  ≈ var out=[]; var E=(G.dir&&G.dir.ev)||[]; for(var i=0;i<E.length;i++) if(E[i].lobe===lobe) 
  616  activeCrisis(G) [1]  ≈ var E=(G.dir&&G.dir.ev)||[]; for(var i=0;i<E.length;i++) if((E[i].type==='crisis'||E[i].ty
  618  fullOn(c) [1]  v5.49 the full line: what the interface reads. on — the streak has reached FULL_YEARS; years — the streak; spe
  619  fullCount(G,on,works) [1]  counters for the designer only: colony-years, and those with the bonus on
  620  lineFull(G,pid) [2]  ≈ var c=G.colonies[pid], p=planet(pid), on=fullOn(c);
  623  lineBoost(G,s) [1]  the factor a hull flies and burns by on a full line: only a hull working her line (no settler / search / evacu
  625  shipSpeed(G,s) [7]  how fast a hull moves right now: set by the lobe of the world at the other end of its trip
  632  stormAt(G,node) [5]  ≈ if(!node||node==='earth') return false; var p=planet(node); if(!p) return false;
  637  directorStep(G) [41]  ≈ var D=G.dir; if(!D) D=G.dir={next:K.DIR_FIRST,ev:[],n:0,seq:1};
  679  driveSpeed(G) [1]  crossings and signal lag both shrink with every drive mark earned
  680  driveWorkFor(G) [1]  ≈ return Math.round(K.DRIVE_WORK*Math.pow(K.DRIVE_WORK_GROW,G.driveLvl||0)) }
  681  driveReachFor(G) [1]  ≈ return K.DRIVE_REACH+K.DRIVE_REACH_GROW*(G.driveLvl||0) }
  692  driveAhead(G) [3]  v5.34 (Nikita's run 16.11, p.12: «программа двигателя должна иди в ровень с кольцами… Чтобы игрок случайно не 
  696  newGame(seed) [19]  ≈ seed = seed||((Math.random()*1e9)|0);
  715  startHull(G) [3]  ≈ var s={id:G.nextShip++,hull:0,cap:HULLS[0].cap,crew:HULLS[0].crew,mode:'idle',t:0,at:'eart
  720  hull2Gift(G) [2]  v5.50 (Nikita 14.12, 17.12): the second hull. The first food delivered to Earth from a colony brings one more 
  724  reach(G) [1]  reach = live settlements. The relay used to add +2; it is gone (Nikita, 23.09: orders no longer carry anything
  742  dockWorld(G,sec) [4]  v5.29 (Nikita 14.11: редкие награды — «добавляем», первой док; объём — «Да, делаем»; design/START.md, «Решения
  746  dockHull(G,pid,cls) [6]  ≈ var hi=currentHull(G,cls), h=hi===null?null:HULLS[hi]; if(!h) return null;
  757  rareWorld(G,sec) [5]  v5.35 (Nikita's run 16.11, p.17: «Редкие плюшки надо добавлять тоже дальше»; on the answer 16.11: «Нужно что-т
  762  giftFor(G,pid) [9]  v5.45: the old formula — the gift does not grow with the survey price
  778  mileDue(G,paid,mult) [3]  v5.47, later the same day (Nikita 30.11: «I want that reward for new ring and next gen must be big like a sum 
  781  mileGift(G,paid,mult) [3]  ≈ var got=mileDue(G,paid,mult);
  787  mileRingDue(G,n) [1]  the PATH screen (Nikita 30.11, «With numbers»): the gifts shown ahead of time, by the same rules that pay them
  788  mileGenDue(G,l) [1]  ≈ var paid=(l===(G.driveLvl||0)&&G.drivePaid)||drivePrice(G,l); return mileDue(G,paid,K.MILE
  789  settledCount(G) [1]  ≈ var seen=G.settled||{}, n=0, k; for(k in seen) n++; for(k in G.colonies) if(!seen[k]) n++;
  790  sectorOpen(G,s) [1]  ≈ return s<SECTORS.length}
  791  travelDays(G,dist,ship) [4]  ≈ var sp=(ship&&HULLS[ship.hull]&&HULLS[ship.hull].speed)||1;
  795  legDays(G,a,b,ship) [1]  ≈ return travelDays(G,legDist(a,b),ship) }
  796  legDist(a,b) [9]  ≈ if(a===b) return 0;
  806  needsOf(G,node) [8]  ≈ if(node==='earth') return null;
  814  exportsOf(G,node) [4]  ≈ if(node==='earth') return ['metal','food'];
  818  loadAt(G,s,node) [65]  v4.4: cargo.kit rides alongside
  883  unload(G,s,node) [28]  ≈ var any=s.cargo.metal+s.cargo.food+s.cargo.fuel+s.cargo.parts+s.cargo.people;
  911  temper(G,s) [1]  ≈ var h=((s.id*2654435761)^(G.seed|0))>>>0; return K.MUTINY_SPREAD*((h%1000)/1000) }
  913  mutinyDue(G,s,round,pid) [2]  would this crew refuse the run that starts here? (the desk can ask the same question)
  917  mutinyForecast(G) [7]  v4.27: the first crew that will refuse, by the same count the crews make — year, line, and the rations Earth
  927  lastLift(G,pid) [13]  v4.33 (Nikita, 13.10: 'не устраивает ощущение, что людей бросают… те люди на планетах обречены, ничего не сдел
  945  foodForecast(G,less) [17]  v4.28 (F-11, Nikita 08.10: the quiet famine — farms ran dry 440 years before the end and the larder warning ca
  964  foodShort(G) [1]  short = the rations run out inside FOOD_HORIZON years. ('Not reaching the Night' was tried and dropped: once t
  967  spentWorld(G,pid) [2]  v5.09 (Nikita 10.11: «делаем, чтоб судно не ходило пустым»): a world whose seam is dead and whose surface is b
  969  sail(G,s) [34]  ≈ var here=s.at, dest = here===s.from ? s.to : s.from;
 1005  var CHRON  chronicle lines never roll off the cap: the log forgets traffic, not history
 1006  log(G,code,d) [3]  v5.21: the objectives' list of what is done
 1011  forgeOf(G,k) [1]  F-14 (Nikita, 02.11: 'кузницам не хватает топлива — в лог не идёт'): the run log keeps every world's machines 
 1012  forgeEv(G,k,code) [1]  ≈ G.forgeEv=G.forgeEv||[]; if(G.forgeEv.length<4000) G.forgeEv.push({day:G.day,p:k,code:code
 1013  feedWhy(G,k,c) [1]  ≈ if(!onLine(G,k).length) return 'noline'; if(c.clip==='room'){ var fit=lineFit(G,k); if(fit
 1014  forgeTally(G,k,c,p,want,made) [11]  ≈ var f=forgeOf(G,k), w; f.y++;
 1025  forgeLoad(G,k,c,cuts) [1]  ≈ var f=forgeOf(G,k), res; f.loads++; c.clip=null; for(res in cuts){ f.clips[res+'_'+cuts[re
 1027  act(G,kind,d,res) [1]  player actions, kept whole for post-run analysis (exported from the UI)
 1031  clockOut(G) [2]  v4.46 (Nikita, 03.11: «лог должен писать время партии с нажатия на New Game»): wall-clock of the run, kept by 

 1033  ## V5.44 (NIKITA 19.11: «ДА, НУЖЕН ЛОГ ВООБЩЕ ВСЕГО. КАК Я ПОНИМАЮ МНОГОЕ ЩАС НЕ УЧИТЫВАЕТСЯ + СДЕРАЦ ЛОГ НА КАЖДЫЙ ЛОГ»): THE FLOW LEDGER
 1045  fl(G,k,n) [1]  ≈ if(!(n>0||n<0)) return; var Y=G.fy||(G.fy={}), T=G.ft||(G.ft={}); Y[k]=(Y[k]||0)+n; T[k]=(
 1046  var FLOW_RES  ≈ ['people','metal','food','fuel','parts'];
 1048  flowClose(G,c,cargo) [1]  a world closes (evacuated, or its ring went dark): what lay on its surface leaves the stores — the part a hull
 1049  flowEarth(G) [1]  ≈ var E=G.earth; return [E.people,E.metal,E.food,E.fuel,E.parts] }
 1050  flowStores(G) [1]  ≈ var o=[0,0,0,0], k, c; for(k in G.colonies){ c=G.colonies[k].store; o[0]+=c.metal||0; o[1]
 1051  flowEnd(G) [17]  the first year (or a save from before v5.44): the books open here
 1068  tick(G) [1]  ≈ if(G.over) return; tickCore(G); flowEnd(G) }
 1072  flowRecent(G,res,years) [6]  v5.44 interface (Nikita 19.11, p.12: «чтобы игра говорила, что происходит у тебя с ресурсами»): what moved in 
 1078  snap(G) [14]  ≈ var E=G.earth, cols=0, pop=0, dry=0;
 1100  exportLog(G) [13]  v4.4 (Nikita, 25.09): the run log is JSON — the designer reads it with a script, not with his eyes
 1113  exportLogText(G) [27]  ≈ var L=[]; L.push('LAST BERTH run log · seed '+G.seed+' · year '+G.day+(G.over?' · '+G.over

 1141  ## ACTIONS
 1143  buildShip(G,hullId) [16]  ≈ var h=HULLS[hullId]; if(!h) return 'locked';
 1163  scrapValue(h) [1]  scrapping: an idle hull at Earth comes apart for part of what it cost.
 1164  scrap(G,shipId) [13]  ≈ var s=shipById(G,shipId); if(!s) return 'noship';
 1177  shipById(G,id) [1]  ≈ for(var i=0;i<G.ships.length;i++)if(G.ships[i].id===id)return G.ships[i];return null}
 1179  canDepart(G,s,pid,found,hubTo) [13]  hubTo (v5.35) — settlers founding a hub on a worked-out world // found — she carries settlers (v5.32: their de
 1195  foundFuel(G,pid) [1]  v5.32 (Nikita's run 16.11, pp. 3 and 7: «цена топливом за отправку вообще никакая. Надо больше намного… дальше
 1197  launch(G,s,pid,job,cargo) [11]  ≈ var p=planet(pid);
 1210  nextHome(G,pid,cls) [5]  v4.14: when no free hull at Earth can lift a world — the nearest rated hull on its way home, or null
 1215  enRoute(G,pid) [1]  ≈ for(var i=0;i<G.ships.length;i++){ var o=G.ships[i]; if(o.mode==='transit'&&o.job==='colon
 1216  foundParty(G,s,pid) [1]  ≈ return Math.max(0,Math.floor(Math.min(popCap(planet(pid)), s.cap, G.earth.people-K.EARTH_K
 1217  colonize(G,shipId,pid,people,food,hub) [17]  ≈ var s=shipById(G,shipId); if(!s) return 'noship';
 1238  setLine(G,shipId,from,to) [17]  A line is always world <-> Earth. Only Earth consumes, so a leg between two
 1258  clearLine(G,shipId) [1]  v3.8.1 (log 57539013, tester: "нельзя было снять судно"): a line ordered while the hull was in transit
 1261  moveLine(G,shipId,pid) [16]  v4.31 (Nikita, 13.10, F-36): 'move to → world' under a hull of the line panel — off its line and onto the othe

 1277  ## V4.34: LINES ARE MANNED BY HAND (NIKITA, 14–15.10)
 1281  var CLASSES  ≈ ['courier','hauler','freighter'];
 1282  pileLeft(G,pid) [1]  v4.11: what is still on the surface
 1283  shipClass(s) [1]  ≈ return HULLS[s.hull]?HULLS[s.hull].key:'courier' }
 1284  onLine(G,pid) [2]  ≈ var out=[]; for(var i=0;i<G.ships.length;i++){ var o=G.ships[i]; if(o.mode==='dead') conti
 1286  lineCount(G,pid,cls) [1]  ≈ var n=0, ships=onLine(G,pid); for(var i=0;i<ships.length;i++){ if(shipClass(ships[i])===cl
 1288  hullAt(cls,gen) [1]  the hull of a given generation. v4.31 (Nikita, 13.10, F-36): an order always takes the current generation
 1289  currentHull(G,cls) [1]  ≈ var best=null; for(var i=0;i<HULLS.length;i++){ var h=HULLS[i]; if(h.key!==cls) continue; 
 1294  orderHull(G,cls,pid) [7]  v4.42 (Nikita, 24.10): the hull the yards offer in this class — the current generation, or the one before it w
 1301  orderCheck(G,pid,cls,hull) [15]  ≈ if(!G.colonies[pid]) return 'nocolony';
 1317  orderFor(G,pid,cls,hull) [8]  order a new hull of the current generation for this line: paid now, she takes the line when she leaves the yar
 1327  var EX_RES  nodes-1.02: Earth's exchange — get n of one resource for two others, at once. G.stats.ex: exchanges made
 1328  exVal(r) [1]  ≈ return K['EX_V'+String(r).toUpperCase()] }
 1329  exchangeCost(G,get,a,b,n) [1]  ≈ var w=n*exVal(get)*K.EX_K/2, o={}; o[a]=Math.ceil(w/exVal(a)); o[b]=Math.ceil(w/exVal(b));
 1330  exchangeCheck(G,get,a,b,n) [8]  ≈ if(EX_RES.indexOf(get)<0||EX_RES.indexOf(a)<0||EX_RES.indexOf(b)<0) return 'exRes';
 1338  exchange(G,get,a,b,n) [5]  ≈ n=Math.floor(n); var r=exchangeCheck(G,get,a,b,n); if(r!=='ok') return r;
 1343  upgradeSave(G) [6]  v4.34: an older save burns as it did — every resource open from day 0
 1349  setAuto(G,shipId,pid) [1]  ≈ return setLine(G,shipId,'earth',pid) }
 1350  setAutoOld(G,shipId,pid) [7]  ≈ var s=shipById(G,shipId); if(!s) return 'noship';
 1357  setPolicy(G,shipId,pid,deliver,collect) [11]  ≈ var s=shipById(G,shipId); if(!s) return 'noship';
 1368  setRoute(G,shipId,pid,out,take) [13]  ≈ var s=shipById(G,shipId); if(!s) return 'noship';
 1381  dispatch(G,shipId,pid,out,take) [6]  ≈ var s=shipById(G,shipId); if(!s) return 'noship';
 1387  repeatRun(G,shipId) [6]  ≈ var s=shipById(G,shipId); if(!s) return 'noship';
 1393  clearRoute(G,shipId) [1]  ≈ var s=shipById(G,shipId);if(s)s.route=null;return 'ok'}
 1395  runRoute(G,s) [6]  ≈ var pid=s.route; if(!pid) return 'noroute';
 1404  abandon(G,shipId,pid) [13]  v4.18 (Nikita, 04.10): only a courier lifts a settlement
 1424  evacPick(G,pid) [8]  v5.34 (Nikita's run 16.11, p.9: «хочу, чтобы можно было поставить эвакуацию на очередь… Нажал эвакуация и как 
 1432  evacBare(G,pid) [3]  a hub: its whole depot (the reviewer of v5.34: the queue lost a hub's store)
 1435  canQueueEvac(G,pid) [6]  ≈ var c=G.colonies[pid], p=planet(pid); if(!c||!p) return 'nocolony';
 1441  queueEvac(G,pid) [2]  ≈ var r=canQueueEvac(G,pid); if(r!=='ok') return r;
 1443  unqueueEvac(G,pid) [2]  ≈ var c=G.colonies[pid]; if(!c||!c.evacQ) return 'evacNotQueued';
 1446  evacQueueTick(G) [6]  every day: a queued world that is bare sends for its courier; none free (or not fuel enough) — it waits, said 
 1454  search(G,shipId,missId) [12]  ≈ var s=shipById(G,shipId); if(!s) return 'noship';
 1470  drivePrice(G,lvl) [5]  the drive programme is repeatable: every mark cuts crossings and signal lag
 1475  startDrive(G) [25]  v5.44 (Nikita 19.11, p.17): the programme is the empire's, not a world's — no works world is named; G.drive is
 1500  driveDone(G) [4]  ≈ G.driveWork=0; G.drive=null;
 1504  driveMark(G) [12]  ≈ G.driveLvl=(G.driveLvl||0)+1;
 1516  researchHyper(G) [1]  ≈ return 'notworks' }

 1518  ## THE HACK: THE HELM WAKES THE CREW THAT RUNS WHAT WAS JUST WON
 1525  hackPush(G,h) [1]  ≈ (G.hackQ=G.hackQ||[]).push(h); G.pauseNow=true }
 1526  hackNext(G) [1]  ≈ return (G.hackQ&&G.hackQ[0])||null }
 1527  hackWait(G,k) [1]  ≈ return (G.hackQ||[]).some(function(h){ return h.k===k }) }
 1528  hackLevel(G) [1]  ≈ return Math.min(K.HACK_TOP,(G.hacks||0)+1) }
 1529  hackWin(G) [6]  ≈ var h=hackNext(G); if(!h) return 'nohack';

 1536  ## THE LONG NIGHT AND THE ARK
 1540  var RING_RN  ≈ ['I','II','III','IV','V','VI','VII','VIII','IX','X'];
 1541  ringRn(i) [1]  v5.41: «ring VII» in the door's lines
 1542  nightKnown(G) [1]  ≈ return !!(G.night||G.arkOpen) }
 1543  openArk(G) [4]  ≈ if(nightKnown(G)) return;
 1547  canDoor(G) [1]  ≈ if(G.over) return 'over'; if(G.night) return 'doorOpen'; if(SECTORS.length<K.RING_LAST) re
 1548  openDoor(G) [7]  ≈ var r=canDoor(G); if(r!=='ok') return r;
 1555  ringShakes(G,sec) [1]  ≈ var d=ringDarkAt(G,sec); return d!==null&&!ringOut(G,sec)&&d-G.day<=K.TREMOR_YEARS }
 1556  tremorMult(G,sec) [1]  ≈ return ringShakes(G,sec)?K.TREMOR_OUT:1 }
 1557  ringOut(G,sec) [1]  ≈ return !!(G.door&&G.door.out[sec]!==undefined) }
 1558  ringDarkAt(G,sec) [1]  ≈ return G.door&&G.door.dark[sec]!==undefined ? G.door.dark[sec] : null }
 1560  worldEnd(G,pid) [1]  the day a world is lost: its ring going dark, or the Night
 1561  worldLeft(G,pid) [1]  ≈ var e=worldEnd(G,pid); return e===null?null:Math.max(0,e-G.day) }
 1562  ringWorlds(G,sec) [1]  ≈ var c=0, h=0; for(var k in G.colonies){ if(planet(k).sec===sec){ c++; h+=Math.floor(G.colo
 1564  ringHulls(G,sec) [3]  hulls a dark ring would take: idle at one of its worlds, or flying to one (as ringDark counts them)
 1567  doorTick(G) [4]  v5.42; s — the UI toasts it only when something is there
 1571  ringDark(G,sec) [12]  ≈ G.door.out[sec]=G.day; var lw=0, lp=0, ls=0, lc=0, k, i, s, o;
 1584  liftLate(G,pid,s) [3]  a lift that comes too late: she would reach the world after its ring went dark, or be home after the Night
 1587  revealNight(G) [6]  ≈ if(G.night) return;

 1593  ## V4.0: THE SECOND DATE
 1594  workAt(l) [1]  ≈ return Math.round(K.DRIVE_WORK*Math.pow(K.DRIVE_WORK_GROW,l)) }
 1595  reachAt(l) [1]  ≈ return K.DRIVE_REACH+K.DRIVE_REACH_GROW*l }
 1596  arkReady(G) [1]  ≈ return G.arkMark!==null&&G.arkMark!==undefined&&(G.driveLvl||0)>=G.arkMark }
 1600  driveForecast(G,target) [17]  when the drive reaches generation index `target` at the pace the works keep now.
 1618  endNight(G) [26]  v5.48: the end of the run on the Night (or earlier, by leaveNow): one rule for both. Sets G.over='night', boar
 1646  canLeave(G) [1]  v5.51 (Nikita 21.12, «launch in 500 but player could launch early if he want»): the door open and the run not 
 1648  leaveCost(G) [4]  people lost if the ark left now: on living colonies and carried in flight (not Earth's own, who board; hulls' 
 1652  leaveNow(G) [4]  the books: the people the early launch leaves, as the dark rings book theirs (stats.dark)
 1657  foundryOf(G) [1]  v5.48 (Nikita 07.12, «wanna mega factory»): the Earth foundry turns Earth's idle metal into parts. Levels 0..3
 1658  foundryCost(G) [1]  ≈ var l=foundryOf(G).lvl; return l>=K.FOUNDRY_PRICE.length?null:K.FOUNDRY_PRICE[l] }
 1659  canFoundry(G) [2]  ≈ if(G.over) return 'over'; if(!isOpen(G,'parts')) return 'foundryShut';
 1661  buildFoundry(G) [3]  ≈ var r=canFoundry(G); if(r!=='ok') return r;
 1664  setFoundry(G,on) [1]  ≈ foundryOf(G).on=!!on }
 1665  foundryRate(G) [3]  ≈ var F=foundryOf(G); if(!F.on||F.lvl<1) return {parts:0,metal:0};
 1669  worksLost(G,pid) [2]  v5.48: what a works fails to make for lack of feed, a year, on a 10-year average (forge.lfE, kept by forgeTall
 1671  nightLeft(G) [1]  ≈ return G.night? Math.max(0,G.night-G.day) : null }
 1672  var ARK_RES  ≈ ['metal','parts','food','fuel'], ARK_PAY=['food','metal'];
 1674  arkCaps(k) [1]  v5.10: the hive. G.ark.rings — rings paid for; G.ark.woke — rings whose hack is won (a run the interface start
 1675  ringOf(i) [1]  the ring that holds capsule No. i (from 0)
 1676  arkPrice1(r,k) [1]  what ring k costs in this resource
 1677  arkUnit(r,i) [1]  v5.44: a capsule of ring k is the ring's price over its capsules (the capsule ladder is gone; nothing in the U
 1678  arkRingPrice(k) [1]  ≈ return {food:arkPrice1('food',k), metal:arkPrice1('metal',k)} }
 1679  arkPaid(G) [1]  ≈ return (G.ark&&G.ark.rings)||0 }
 1681  arkRings(G) [1]  the rings that hold: paid, and (the hack) their crew woken
 1683  arkOwed(G,k) [1]  what it costs to bring the hive up to ring k: the rings not yet paid, summed
 1684  arkHold(k) [3]  ≈ var H=K.ARK_HOLD, n=H.length, o={}, i, r;
 1688  arkCheck(G,k) [6]  a purchase brings the hive up to ring k in one go. 'ok' or why
 1694  arkBuy(G,k) [11]  ≈ var w=arkCheck(G,k); if(w!=='ok') return w;
 1706  arkFix(G) [1]  a save from before v5.10 held levels I-IV: a level becomes a ring (Claude — awaiting review)
 1711  fleetHull(s) [1]  v5.10: the convoy — the hulls the player set aside for the ark (s.reserve). Its share is those of them standin
 1712  convoyHull(G,s) [1]  ≈ return !!s.reserve&&s.mode==='idle'&&s.at==='earth'&&!(s.from&&s.to) }
 1713  arkConvoy(G) [5]  ≈ var all=0, have=0, way=0;
 1720  setReserve(G,shipId,on) [5]  v4.29: a hull set aside for the ark — the yards neither break it up for idling nor take it for a line; a line 
 1726  arkBoard(G) [1]  who boards if the ark left today: everyone on Earth and the crews at the pier — once there is a hive to board 
 1727  arkSouls(G) [1]  ≈ return arkRings(G)>=1 ? arkBoard(G) : 0 }
 1729  arkCapsuled(G) [1]  of them, who has a capsule; and who wakes: the capsuled, by the convoy's share. 0 until the ark drive is there
 1730  arkWakeN(G) [1]  ≈ return arkReady(G) ? Math.floor(arkCapsuled(G)*arkConvoy(G).share+1e-9) : 0 }
 1731  arkWake(G) [1]  the share of those aboard who wake
 1733  arkCargo(G,k) [1]  what rides along: what is left on Earth, up to the hold of the rings held
 1734  leftBehind(G) [5]  ≈ var col=0; for(var k in G.colonies) col+=G.colonies[k].pop;

 1740  ## THE CHRONICLE
 1742  chronShift(G,cols) [39]  ≈ var E=G.earth, idle=0;
 1790  ordersOf(G) [1]  v5.37 (Nikita's run 16.11, p.13: «Нужны подзадания, чтобы игроку было интересно между делом что-то делать и че
 1791  orderCur(G,o) [8]  new hulls only: built after the order was taken
 1799  orderLeft(G,o) [1]  ≈ return Math.max(0,Math.min(o.n,o.n-Math.max(0,orderCur(G,o)-o.at))) }
 1810  rwPile(G,r) [2]  v5.44 (Nikita 19.11, p.8: «Награды за каждые 60 лет надо разнообразить. Сейчас это люди и курьеры. Надо что-то
 1812  orderRewards(G,rnd) [8]  ≈ var pool=[], i, build=false;
 1820  orderOffer(G,no) [17]  ≈ var O=ordersOf(G);
 1837  orderTake(G,i) [3]  ≈ var O=ordersOf(G); if(!O.offer||!O.offer[i]) return 'orderNone'; if(O.on) return 'orderOn'
 1840  giveHull(G,cls) [4]  ≈ var hi=currentHull(G,cls), h=hi===null?null:HULLS[hi]; if(!h) return null;
 1844  orderTick(G) [11]  ≈ var O=G.orders, o=O&&!Array.isArray(O)&&O.on; if(!o) return;

 1856  ## TICK
 1859  prodOf(p) [1]  v5.45 step 2: output per pop per rich a year of a mine / farm / well in this world's ring (works keep REFINE)
 1860  lineRate(G,pid) [24]  ≈ var p=planet(pid), c=G.colonies[pid]; if(!c) return null;

 1885  ## V4.38 (NIKITA, 19.10): THE LINE'S FIT — WHICH HULL TO ADD, WHICH ONE RUNS HALF EMPTY
 1889  var FIT_PILE  ≈ 120, // a surface pile this big is the line falling behind, and spare hulls are still clea
 1892  hullYield(G,pid,s) [1]  what one hull carries a year on this world's line, at her speed; a hull number or {hull:i} for one not yet bui
 1896  lineFit(G,pid) [8]  what the line must carry a year (the world's output, or what a works or a kit burns if that is more) against w
 1906  lineSpare(G,pid) [10]  the hulls this line can lose and still carry FIT_SPARE times what it must, the biggest first. None while the w
 1919  lineHelp(G,pid,opt) [18]  what to do about a line that falls behind: {kind:'free'|'move'|'build', sid|cls, add, gap}, or null when the h
 1938  tickCore(G) [278]  ≈ if(G.over) return;

 2217  ## THE ADVISOR: THE GAME DOES THE ARITHMETIC AND SAYS WHAT WANTS A DECISION
 2219  advice(G) [135]  ≈ var out=[], E=G.earth, i, k;

 2355  ## V5.21: OBJECTIVES — THE NEXT THING WORTH DOING, READ OFF THE GATES THAT ALREADY EXIST
 2360  var FEED_THIN  ≈ 0.75; // ui.js FORGE_WARN: a works' line that brings under this share of what it burns
 2361  var DONE  ≈ {first_landfall:1,surveyed:1,drive_mark:1,night_dated:1,ark_bought:1,ark_drive:1};
 2362  freeWorld(G,kind) [5]  ≈ var lim=Math.min(SECTORS.length,sectorLimit(G.gen||0)), best=null;
 2372  kitFirst(G) [5]  v5.31 → v5.32. The first upgrade package (Nikita's run 16.11, p.10: «когда можно строить upgrade package хочу 
 2377  objectives(G) [55]  ≈ var now=[], lvl=G.driveLvl||0, s=settledCount(G), need=driveReachFor(G), nc=reach(G), k, p
 2433  dismiss(G,key) [1]  ≈ G.dismissed[key]=G.day; return 'ok' }
 2434  undismissAll(G) [1]  ≈ G.dismissed={}; return 'ok' }
```

## ui.js (3124 строк)

```

   12  ## TEXTS
   18  var TXT  ≈ {src:'baked',n:0,at:null};
   19  var TXT_EL  ≈ document.getElementById('lb-texts');
   20  var TXT_BAKED  ≈ JSON.parse(TXT_EL.textContent);
   21  var TXT_URL  ≈ TXT_EL.getAttribute('data-url')||'';
   22  applyTexts(rows,src) [24]  ≈ var T2={UI:{en:{},ru:{}},LOG:{en:{},ru:{}},MSG:{en:{},ru:{}},RES:{en:{},ru:{}},VOICE:{en:{
   48  parseCSV(txt) [13]  RFC 4180 CSV, enough for a Google Sheets export: quoted cells, doubled quotes, newlines in cells
   62  parseTSV(txt) [1]  Google publishes TSV as plain tab-separated lines (no quoting) — the link Nikita shared is ?output=tsv
   63  sheetRows(txt) [14]  ≈ var first=txt.split(/\r?\n/,1)[0]||'';
   77  reloadTexts() [10]  ≈ if(!TXT_URL){ say('textsNoUrl'); return }
   87  textsVisible() [1]  ≈ return !!TXT_URL || /[?&]dev\b/.test(location.search) }
   90  var TONE  ≈ {ring_tremor:'bd',ark_gift:'gd',night_known:'bd',door_opened:'bd',ring_dark:'bd',ring_dark
   93  var KIND  ≈ {mine:'kMine',farm:'kFarm',well:'kWell',works:'kWorks'};
   94  var RES  ≈ ['metal','food','fuel','parts','people'];
   96  var C  v3.7 (Nikita, 23.09): a world is drawn in the colour of what it gives — the same colour its resource has every
   97  var KCOL  v5.04 (Nikita 06.11, 3D-map drafts): parts are blue (#5B82F0, the gear), metal stays light grey — a works and 
   99  var CLSCOL  v4.35 (Nikita 15.10, design/ships-v3 option B): hulls are the game's silhouettes, filled with the colour of th
  100  var EVCOL  ≈ {fold:'91,192,235',storm:'255,138,31'};

  102  ## ICONS (DESIGN/ICONS-V1.HTML, ACCEPTED 14.10)
  103  var ST  ≈ 'fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linec
  104  gp(d,x) [1]  ≈ return '<path d="'+d+'" '+(x||'')+' '+ST+'/>' }
  105  fp(d,x) [1]  ≈ return '<path d="'+d+'" '+(x||'')+' '+FL+'/>' }
  106  var I  ≈ {
  165  ic(k,sz,col) [1]  ≈ sz=sz||16; return '<svg class="ic" viewBox="0 0 24 24" width="'+sz+'" height="'+sz+'"'+(co
  166  var RESI  ≈ {metal:'metalA',food:'foodA',fuel:'fuelA',parts:'partsA',people:'peopleA'};
  167  resIc(k,sz) [1]  ≈ return ic(RESI[k],sz||14,C[k]) }
  168  shipIc(cls,sz) [1]  ≈ sz=sz||34; return '<svg class="gi" viewBox="0 0 64 40" width="'+sz+'" height="'+(sz*40/64)
  169  var WMARK  ≈ {mine:'<circle r="6"/>',farm:'<rect x="-5.5" y="-5.5" width="11" height="11"/>',well:'<pat
  170  wmark(kind,on,sz) [2]  ≈ sz=sz||14; var m=WMARK[kind].replace('/>',on?' fill="currentColor"/>':' fill="none" stroke

  173  ## STATE
  176  var U  U.tut / can(key): the tutorial decides what the player may see; with its lock off everything is open.
  178  var G  ≈ null;
  179  can(k) [1]  ≈ return !U.tut.lock||!!U.tut.open[k] }
  180  T(k,p) [1]  ≈ var s=(L[U.lang][k]!==undefined?L[U.lang][k]:k); return fill(s,p) }
  181  var YRS  ≈ {en:['year','years','years'],ru:['год','года','лет']};
  182  yrs(n) [3]  ≈ n=Math.abs(Math.round(+n||0)); var a=YRS[U.lang]||YRS.en;
  185  fill(s,p) [3]  ≈ if(!p) return s; return String(s).replace(/\{(\w+)\}/g,function(_,k){
  188  el(id) [1]  ≈ return document.getElementById(id) }
  190  var HTMLCACHE  v4.8 (Nikita, 27.09: 'игра подтормаживает'): a panel is only rewritten when its markup changed
  192  setHTML(id,html,key) [5]  v4.35 (reviewer): a panel rewritten on every tick kept losing its scroll — the scroll of its lists is carried 
  197  esc(s) [1]  ≈ return String(s).replace(/[&<>]/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;'}[
  199  num(x) [1]  numbers read in groups of three: 27 920
  200  dec(x) [1]  ≈ return (Math.abs(x)<10?x.toFixed(1):num(x)) }
  201  var ROMAN  ≈ ['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII'];
  202  roman(n) [1]  ≈ return ROMAN[n]||String(n+1) }
  203  genB(g,old) [1]  ≈ return '<span class="gen'+(old?' old':'')+'">'+roman(g)+'</span>' }
  204  pname(id) [1]  ≈ var p=planet(id); return p?p.name.toUpperCase():id }
  205  hullName(h) [1]  v4.20: class + Greek name
  206  hname(s) [1]  ≈ return T(shipClass(s))+' '+roman(hullGen(s))+' '+fill(T('hullNo'),{n:s.id}) }
  207  kindWord(k) [1]  ≈ return T(KIND[k]) }

  209  ## PRICES: THE ICON AND THE NUMBER, THE SHORT PART RED; A RESOURCE THE PLAYER HAS NOT MET IS NOT SHOWN
  210  haveOf(k,E) [1]  ≈ return k==='people'?E.people-K.EARTH_KEEP:E[k] }
  211  price(c,E,sz) [4]  ≈ var out='';
  216  shortWhy(c,E) [4]  the first thing Earth is short of, as a why-code with the shortfall
  221  off(code,p) [1]  v4.12: a blocked button is never mute — off(code,p) marks it, and a press on it says why
  222  offW(w) [1]  ≈ return typeof w==='string'?off(w):off(w[0],w[1]) }
  223  whyText(code,p) [1]  ≈ return fill(MSG[U.lang][code]||code,p||null) }
  224  btn(label,act,data,kind,icon,dis) [2]  ≈ var d=''; for(var k in (data||{})) d+=' data-'+k+'="'+attr(data[k])+'"';

  227  ## V5.27: WHAT A WORLD GIVES WHEN IT IS FIRST SETTLED
  232  var GIFT_RES  Nikita 13.11 («как минимум тупо за открытие планеты надо давать немного ресурсов»; the look — draft «A · on tw
  233  giftKeys(g) [1]  ≈ return g?GIFT_RES.filter(function(k){ return g[k]>0&&can(k) }):[] }
  234  giftChip(k,v) [1]  ≈ return resIc(k,12)+'+'+num(v) }
  239  var RARE_HEX  v5.29 (Nikita 14.11, the first rare gift — the dock; draft «A · on two rings»: the rare one is a yellow hexago
  240  rareIc(k,px) [1]  ≈ return '<svg class="ric" viewBox="0 0 48 48" width="'+px+'" height="'+px+'" style="color:'
  242  giftUi(pid) [1]  v5.50: the first founding of a game gives no dock hull (core), so no world shows the dock before it: the badge
  243  dockRow(g) [1]  ≈ return g&&g.dock?'<div class="gfr" data-g="dock"><span class="gi">'+rareIc('dock',26)+'</s
  244  dockSeen() [1]  ≈ return !!(G.rareSeen&&G.rareSeen.dock) }
  246  var RARE_I  v5.35 (p.17): the rare finds — the dock, survivors, an engine core: which one a gift holds, its sign, its word
  247  rareKind(g) [1]  ≈ return !g?null:g.dock?'dock':g.folk?'folk':g.core?'core':null }
  248  rareSeen(k) [1]  ≈ return !!(G.rareSeen&&G.rareSeen[k]) }
  249  rareRow(g) [4]  ≈ if(!g) return '';
  253  giftBlock(g) [2]  ≈ var ks=giftKeys(g), dr=dockRow(g)+rareRow(g); if(!ks.length&&!dr) return '';
  259  giftTick(k) [1]  the landing: the chips leave the world for the strip and the counters there click. Nothing stops and there is 
  260  giftFly(pid,g) [11]  ≈ var ks=giftKeys(g); if(!ks.length||U.ff) return;

  272  ## 
  276  var GIFT_MS  ≈ 9000;
  277  giftRes(d) [1]  ≈ return ['metal','fuel'].filter(function(k){ return d[k==='metal'?'m':'f']>0 }).map(functio
  278  giftWords(d) [3]  ≈ var l=giftRes(d).map(function(r){ return num(r.n)+' '+T(r.k).toLowerCase() });
  281  giftHullTxt(d,inLog) [2]  v5.47: a mark gives K.MILE_GEN_HULLS ships — two and more are counted, one is named by its number
  283  giftHtml(g) [4]  ≈ var d=g.d, ring=g.code==='gift_ring';
  287  giftFlush() [5]  a window first; one gift at a time

  293  ## MESSAGES
  298  toast(html,cls,ms,snd,at) [8]  v4.9 / v4.12 (Nikita, 30.09: 'когда я нажал кнопку, я хочу видеть подтверждение'): every order answers — a fil
  309  var PRESS  PRESS — the click being handled (set by the document's click handler, for that click only); NOTE — the plate s
  310  noteSpace() [1]  ≈ var r=el('app').getBoundingClientRect(), z=appZoom(); return {x:r.left,y:r.top,z:z,w:r.wid
  311  noteBox(S,e) [1]  ≈ var r=e.getBoundingClientRect(); return {l:(r.left-S.x)/S.z,t:(r.top-S.y)/S.z,w:r.width/S.
  312  noteHit(e) [1]  ≈ return e&&e.closest?e.closest('button,[data-act],#map .wd'):null }
  313  noteSig(e) [1]  ≈ var d=e.dataset; return [e.tagName,e.id,d.act,d.v,d.p,d.s,d.c,d.d,d.r,d.l,d.i].join('|') }
  315  pressMark(ev,t) [7]  a very large target (a whole panel) or none: the plate stands at the pointer, with no frame
  325  var NOTE_HOSTS  v5.47 (Nikita 30.11: «i see them when i close tab where i clicked button with this notification»): where the p
  326  noteHost(t) [1]  ≈ for(var i=0;i<NOTE_HOSTS.length;i++) if(t.closest(NOTE_HOSTS[i])) return NOTE_HOSTS[i]; re
  327  noteView(host) [1]  ≈ return host==='#ovl .win'?U.win+'|'+(planet(U.win)?U.wtab:''):(host==='#side'?U.tab+'|'+(U
  328  noteAbout(h) [2]  ≈ var d=h&&h.dataset; if(!d) return null;
  331  noteWorld(S,pid) [2]  the world's mark on the chart, when nothing lies over it
  334  noteStays(p,on) [2]  is the plate's button, or at least its window, still where the press was
  337  noteRing(S,i) [2]  a surveyed ring's place on the chart, when the chart is what shows there
  339  noteAway(N,S) [6]  ≈ var d=N.el, box=el('toasts'), w=N.p.about?noteWorld(S,N.p.about):(N.p.ring!=null?noteRing(
  345  noteClear() [1]  ≈ var box=el('toasts'); box.innerHTML=''; box.className=''; NOTE=null }
  347  noteBlocks(S,p) [5]  what a plate must not lie on: her box, the pulse and her outline, a resource's breakdown — unless the press wa
  353  noteSettle() [14]  where the plate stands, and whether its button is still under it; run again after every redraw
  368  var GOOD_CODES  the notes at the top of the chart wait while she speaks; the answer to a press is shown, clear of her
  371  var GEN_WHY  v5.47: a refusal only the next drive mark lifts (the hub limit, a ring no hull reaches), pressed while the pro
  373  whyWay(code) [1]  the way a refusal plate can carry: [action, sign, word]
  374  say(code,p,snd) [4]  ≈ var good=GOOD_CODES[code]||/^ok_/.test(code), go=whyWay(code);
  378  logText(e) [10]  v4.42: head counts as on the end window («4 151», not «4151»); years stay as they are
  391  var LOSS  v5.43 (Nikita 18.11: «уведомления либо незаметные, либо бесят, либо графоманские»): the log no longer pops up 
  392  isLoss(e) [1]  an empty ring going dark is no loss
  394  logKey(e) [1]  shift lines rotate between variants so a long calm run does not read as one sentence pasted ten times
  396  var SFX  ≈ (function(){
  435  var MUS  at the end of the page (build.py, web/music/*.mp3), turned into a Blob only when the track is due. Through the
  472  pressFx(x,y,kind) [2]  v4.12: the press mark — a square that blooms where the pointer hit, so a click is seen even when the
  475  attr(v) [1]  v4.12: a blocked button is never mute — off(code,p) marks it, and a click on it says why (see the click handle

  477  ## THE CREWS' WORDS (JOURNAL LINES ONLY; V5.49: NO STRIP, NO WINDOW, NO ARCHIVE)
  482  var CAPT_TENURE  ≈ 30;
  483  hash32(a,b) [1]  ≈ var h=(a|0)^0x9E3779B9; h=Math.imul(h^(b|0),0x85EBCA6B); h^=h>>>13; h=Math.imul(h,0xC2B2AE
  484  personName(seed) [1]  ≈ var pool=(T('names')||'').split(/\s+/).filter(Boolean); if(!pool.length) return '—'; retur
  485  serviceNo(seed) [1]  ≈ return 1000+(Math.abs(hash32(seed,77))%9000) }
  486  voiceKeys(trigger) [1]  ≈ return Object.keys(VOICE.en||{}).filter(function(k){ return k.indexOf(trigger+'.')===0 }) 
  487  voice(trigger,role,d,o) [7]  ≈ o=o||{}; var keys=voiceKeys(trigger); if(!keys.length) return;
  495  voiceLine(e) [1]  ≈ var v=VOICE[U.lang]||{}; var d={}; for(var q in e.d.d) d[q]=e.d.d[q]; if(d.p&&planet(d.p))
  497  voiceWatch() [63]  what the log said since last time, and who answers it

  561  ## THE CHART IN 3D (V5.05, NIKITA 06.11: «КАРКАС», «ПЕРЕНОСИ В ИГРУ» — DESIGN/MAP3D/E-HYBRID.HTML V3)
  568  var CAM  ≈ {tx:0,tz:0,yaw:0,pitch:52,dist:1700,fov:38}, CFIT=true, CFITK='', MAPDRAGGED=false;
  569  var M3D  ≈ {W:1,H:1,VP:null,dpr:1,fk:'',ok:'',HX:null,HXR:0,LAY:null,NEB:null,last:0,dirty:true};
  570  var P3  ≈ {}, P3N=-1, POS_GAP=28, H0=14, HK=1.0, HSTEM=60, RS=11, RF=8, HEXR=46, HUBC='#E040FB', PAR
  571  p3(p) [1]  ≈ if(P3N!==PLANETS.length||!P3[p.id]) layout3(); return P3[p.id] }
  572  layout3() [6]  ≈ var Ls=PLANETS.map(function(q){ var R=SECTORS[q.sec].r; return {id:q.id,x:Math.cos(q.ang)*
  579  seamLeftP(q) [1]  v5.17 (Nikita 12.11: «вместо населения возле имени планеты писать процентаж жилы и чтобы цвет менялся»): what 
  580  seamPct(q) [1]  ≈ var v=seamLeftP(q); return v===null?'':' '+v+'%' }
  581  seamCol(q) [1]  ≈ var v=seamLeftP(q); return v>=50?C.food:v>=20?C.people:v>0?C.red:C.mid }
  583  wH(pid) [1]  v5.19 (Nikita 12.11: «кол-во людей на планете вообще погоды не делает» → «ровные»): every settled world stands
  584  node3(n) [1]  ≈ if(!n) return null; if(n==='earth') return [0,0,0]; var pp=planet(n); if(!pp) return null;
  585  outerR() [1]  ≈ return secRadius(Math.max(0,visRings()-1)) }
  588  m3persp(fov,asp,n,f) [1]  matrices, column-major as GL
  589  m3sub(a,b) [1]  ≈ return [a[0]-b[0],a[1]-b[1],a[2]-b[2]] } function m3dot(a,b){ return a[0]*b[0]+a[1]*b[1]+a
  590  m3cross(a,b) [1]  ≈ return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]] } function m3norm(a){
  591  m3look(e,c,u) [2]  ≈ var z=m3norm(m3sub(e,c)), x=m3norm(m3cross(u,z)), y=m3cross(z,x);
  593  m3mul(a,b) [1]  ≈ var o=new Array(16); for(var c=0;c<4;c++) for(var r=0;r<4;r++){ var s=0; for(var k=0;k<4;k
  594  camUpdate() [4]  ≈ var ph=CAM.pitch*Math.PI/180, th=CAM.yaw*Math.PI/180;
  599  prj(p) [3]  a point of the plane's space → desk px inside the map box (w: the depth, for sizes)
  602  pxPer(w) [1]  ≈ return M3D.H/(2*w*Math.tan(CAM.fov*Math.PI/360)) }
  604  m3size() [4]  v5.08: the box's size comes from a ResizeObserver — reading clientWidth every frame of a turn made the browser
  609  camFit() [8]  the visible chart in the frame with room for the names: aim at its middle, back off until every world and its 
  617  camTurn(dx,dy) [1]  ≈ CAM.yaw-=dx*0.25; CAM.pitch=Math.max(14,Math.min(89.5,CAM.pitch+dy*0.25)); CFIT=false }
  618  camPan(dx,dy) [3]  ≈ camUpdate(); var s=1/pxPer(CAM.dist), th=CAM.yaw*Math.PI/180, sp=Math.max(0.35,Math.sin(CA
  621  camZoom(f) [1]  ≈ CAM.dist=Math.max(220,Math.min(12000,CAM.dist*f)); CFIT=false }

  623  ## THE STATE OF A WORLD, AS THE MAP, THE LIST AND THE ADVISOR SEE IT
  624  isDead(pid) [1]  ≈ var p=planet(pid); return !!G.colonies[pid]&&!G.colonies[pid].hub&&p.kind!=='works'&&G.res
  628  dryHub(pid) [1]  v5.31 (Nikita's run 16.11, p.24: «когда планета стала хабом, но истощилась. Она должна поменять свой шарик по 
  629  isDry(pid) [1]  ≈ var p=planet(pid); return !!G.colonies[pid]&&p.kind!=='works'&&G.reserves[pid]!==Infinity&
  630  worksHungry(pid) [3]  ≈ var p=planet(pid), c=G.colonies[pid]; if(!c||p.kind!=='works') return null;
  634  feedSplit(pid) [3]  what the works burn a year and what the line brings of each, in the order the hold is filled (needsOf: fuel, m
  640  lineSoon(pid) [5]  v5.30 (Nikita's run 16.11, p.2: «когда начинаю строить судно для линии я хочу, чтобы ползунок… тоже сразу запо
  648  lineGain(pid,s) [2]  v5.31 (Nikita 16.11 on v5.30: «ограничиваем»): what a hull would ADD to the line a year, not what she can carr
  650  gainTag(pid,s) [1]  ≈ var g=lineGain(pid,s); return '<b class="ay'+(g<0.05?' z':'')+'">'+esc(fill(T('u_lineAdds'
  654  lineLeave(pid) [4]  v5.44 (Nikita 19.11: «когда перевожу судно на другую планету, ползунок пропускаемости линии пусть тоже отнимае
  662  var COVER  v5.47 (Nikita 30.11: «when line brings bar is 100 or more i wanna see any nice look notification and sound»). 
  663  lineCovered(pid,now) [2]  ≈ var c=G.colonies[pid]; if(!c||(isDry(pid)&&!c.hub)) return null; var f=lineFit(G,pid); if(
  668  lineSug(pid) [3]  v5.47 (Nikita 30.11: «suggestion from the game like assign or build this ship … light weight and not like a so
  671  sugTag(h) [1]  ≈ return '<em class="sugm">'+esc(T(h.fit?'u_sugFit':'u_sugMost'))+'</em>' }
  672  leaveTag(v) [1]  ≈ return v>0.005?'<span class="soon leave" title="'+attr(T('u_lineLeave'))+'"><i></i>−'+dec(
  673  soonTag(v) [1]  ≈ return v>0.005?'<span class="soon" title="'+attr(T('u_lineSoon'))+'"><i></i>+'+dec(v)+'</s
  674  wst(pid) [10]  v5.35: settlers on their way to found a hub there
  687  var THIN_WARN  Nikita, 26.10 («линия возит меньше или больше на 1 единицу, а уже уведомление»): a line speaks when it matters
  688  earthRunout(res) [1]  ≈ var t=trend(res); return t!==null&&t<-0.05&&G.earth[res]/-t<RUNOUT_YEARS }
  689  lineThin(pid) [3]  v4.38: a hull in the yards for the line counts
  692  seamYears(pid) [1]  ≈ var c=G.colonies[pid], p=planet(pid); if(!c||p.kind==='works'||G.reserves[pid]===Infinity|
  693  var BAD_ST  ≈ {dead:1,cut:1,starve:1};

  695  ## THE MAP
  696  m3rgb(h) [1]  ≈ return parseInt(h.slice(1,3),16)+','+parseInt(h.slice(3,5),16)+','+parseInt(h.slice(5,7),1
  697  m3ring(cx,cy,cz,rad,n,a0,a1) [1]  ≈ var p=[]; a0=a0||0; a1=a1===undefined?Math.PI*2:a1; for(var i=0;i<=n;i++){ var a=a0+(a1-a0
  698  m3path(x,pts,close) [4]  prj's math inline: no object a point (hot)
  703  m3pathRing(x,cx,cy,cz,rad,n,close) [4]  a horizontal circle straight into a path (the same points as m3path(x,m3ring(…)), without the arrays)
  707  m3glow(x,col,b,post) [1]  ≈ x.shadowColor='rgba('+col+',.9)'; x.shadowBlur=b; x._post=!!post }
  709  m3rnd(seed) [1]  space: three star layers and a nebula, made once per size; drawn each frame with a little parallax on turning
  710  m3space() [11]  ≈ var T=1024;
  721  m3hexes(FR) [3]  ≈ if(M3D.HX&&M3D.HXR>=FR) return M3D.HX; var L=[], n=Math.ceil(FR/(HEXR*1.5))+2;

  724  ## V5.08: THE CHART THROUGH WEBGL
  732  var GLR  ≈ null;
  733  var M3SH  ≈ {
  763  m3glInit() [15]  ≈ var cv=el('map3d'), gl=null;
  779  var M3COL  a recorder: the part of the canvas 2D interface the scene uses, into triangles (x, y device px; d, hw: the lin
  780  m3col(s) [4]  ≈ var c=M3COL[s]; if(c) return c; var m;
  784  M3R() [2]  ≈ this.buf=new ArrayBuffer(1<<18); this.f=new Float32Array(this.buf); this.u8=new Uint8Array
  808  m3dash(S,D,k) [7]  a dash pattern (desk px, as the canvas: scaled with the transform) cut along a subpath; it starts again at eac
  817  var M3LP  a polyline as a strip: mitred joins (limit 4), butt ends, a 1 px soft edge on both sides; thinner than 1 px — 
  818  m3line(R,S,closed,hw,c,a) [18]  ≈ var n0=S.length>>1, P=M3LP, M=M3LM, n=0, i;
  837  m3draw(R,rec,res) [7]  a recorder's triangles to the GPU (uploaded again only after a reset) and drawn
  844  m3off(gl) [1]  ≈ for(var i=0;i<4;i++) gl.disableVertexAttribArray(i) }
  846  m3target(R,w,h) [5]  render targets at half size for the glow
  851  m3targets(R,W,H) [3]  ≈ var w=Math.max(1,Math.ceil(W/2)), h=Math.max(1,Math.ceil(H/2)); if(R.T&&R.T.w===w&&R.T.h==
  854  m3quad(R,prog) [1]  ≈ var gl=R.gl; gl.bindBuffer(gl.ARRAY_BUFFER,R.quad); gl.enableVertexAttribArray(prog.a.a_p)
  857  var M3SIG  one glow phase: per size class, its strokes into g, blurred across into t, along into a (over what is there); 
  858  m3wts(sg) [2]  ≈ var k=sg.toFixed(3); if(M3W[k]) return M3W[k]; var r=Math.min(12,Math.ceil(sg*3)), w=new F
  860  m3glowPass(R,recs,post,W,H,dst) [18]  ≈ var gl=R.gl, T=m3targets(R,W,H), B=R.P.blur, c, jobs=[], U=[1e9,1e9,-1e9,-1e9];
  879  m3tex(R,key,cv,rep) [5]  a canvas as a texture (premultiplied), kept by key
  888  var SKY_TURN  v5.38 (Nikita's v5.29 feedback p.19: «вращение космоса на бекграунде + добавить какие-то космические явления. 
  889  var M3MQ  ≈ window.matchMedia?window.matchMedia('(prefers-reduced-motion: reduce)'):null;
  890  skyStill() [1]  ≈ return !!(M3MQ&&M3MQ.matches) }
  891  skyAng(t) [1]  ≈ return skyStill()?0:(t%SKY_TURN)/SKY_TURN*Math.PI*2 }
  892  skyNext(k,t) [1]  ≈ var r=SKY_EV[k]; return t+r[0]+Math.random()*(r[1]-r[0]) }
  893  skySpawn(S,k,t) [7]  ≈ var W=M3D.W, H=M3D.H, r=Math.random, a, sp, o;
  904  m3skyEmit(x,t,pass) [18]  v5.44 (Nikita 19.11: «кометы и звёзды на беке переходят на передний план и отображаются некорректно»): they we
  922  m3skyGL(R,W,H,t) [9]  ≈ if(!M3D.NEB) m3space(); var gl=R.gl, X=R.P.sky, k=M3D.dpr, w=M3D.W, h=M3D.H, span=w*0.4, N
  932  m3hexGL(R,FR,W,H) [16]  the plates: built when the floor's reach changes (a centre, a corner, a side, a fade per vertex), drawn by the
  949  m3floorEmit(fa,fb) [7]  the floor's lines: the darkening rims (under the plates) and the rings and the lobes (over them) — again only 
  957  m3sphere(x,cx,cy,cz,rad,col,spin,alph) [7]  a world's sphere, wire (Nikita 06.11: «каркас»): three parallels, four meridians turning slowly, a dark body, 
  965  m3orbit(x,a,h,front,col) [5]  the works' orbital ring, tilted: the half behind the sphere before it, the half in front after it
  971  m3dbl(x,a,b,col,wd) [3]  a double line on the floor: a hub's (to Earth, magenta) and a feeder's (to its hub, in its trade's colour)
  974  m3wcol(kind) [1]  ≈ return m3rgb(KCOL[kind]) }
  976  m3obEmit(x,vis) [14]  the footprints and the lines on the floor: again when the camera or the chart changes (who is settled, settlin
  991  m3waveEmit(x,t,OUT) [8]  the moving floor: the quiet wave and the events' lobes
 1000  m3dynEmit(x,t,vis) [26]  the hulls and the worlds, every frame
 1028  m3prep() [1]  the camera for this size and chart: the SVG needs it at once, the canvas draws on the next frame
 1029  var M3RS  ≈ {fa:null,fb:null,ob:null,wv:null,dy:null,sk:null,sk2:null};
 1030  draw3d(now) [28]  ≈ if(!G||!el('map3d')) return; m3prep(); var R=GLR===null?m3glInit():GLR; if(!R||R.lost) ret
 1061  var SV  the SVG on top: a .wd per world at its sphere (hit, alarms, the open one, its name and people), Earth's, the l
 1062  drawMap() [84]  ≈ if(!G) return; m3prep(); M3D.dirty=true; var i, W=M3D.W, H=M3D.H, S={s:'',k:'',n:-1,V:[]};
 1150  nextRing() [1]  v5.34 (Nikita's run 16.11, p.5: «когда кольцо все заселено, то надо показывать следующее, но без планет и чтоб
 1152  ringSpot(R,side) [5]  the nearest point of a ring that is inside the chart: low on the screen and to the left — the toasts and the z
 1157  ringBtn() [13]  a tab or a window over the chart: the Tech tab has the same order
 1170  drawTip(g) [12]  ≈ var tip=el('tip'); if(!g||!G){ tip.className=''; return }
 1182  drawEvBar() [5]  ≈ var E=(can('events')&&G.dir&&G.dir.ev)||[], h='', live=false;

 1187  ## V5.21: THE OBJECTIVE — A CARD ON THE CHART (DRAFT B3 OF DESIGN/ORDERS/ROUND2.HTML) AND ITS JOURNAL
 1190  var OBJ_CAN  ≈ {o_kit:'machines',o_food:'tech',o_feed:'parts',o_settle:'tech',o_works:'tech',o_grow:'tech
 1191  var OBJ_GO  ≈ {o_door:'door',o_drive:'tech',o_survey:'tech',o_parts:'tech',o_ark:'ark',o_pods:'ark',o_co
 1192  var HEXI  ≈ '<svg viewBox="0 0 12 12" width="11" height="11" aria-hidden="true"><path d="M6 .5 11 3.3v
 1195  objNow(O) [3]  v5.26: «Chart ring 3» is the way to the date of the Night — named as soon as the helper has shown the rings an
 1198  objT(pre,o) [1]  ≈ return fill(T(pre+o.code.slice(2)),{g:roman((o.g||1)-1),n:o.n===undefined?'':num(o.n),k:o.
 1201  kitNum(o) [1]  v5.32 (Nikita 16.11 on the helper's task of v5.31 that held the screen: «В табло задач вывести»; on the object
 1202  objSub(o) [6]  ≈ var p=o.p&&planet(o.p);
 1208  objBar(l,v,share,col) [1]  ≈ return '<div>'+esc(l)+'<b'+(col?' style="color:'+col+'"':'')+'>'+v+'</b><div class="bar"><
 1209  objFoot(O) [4]  red is an alarm: only when the Night is near (as the ark's flag and the advisor have it)
 1217  ordText(o) [2]  v5.37 (Nikita's run 16.11, p.13): the order of the shift — its words, its reward, how far it is
 1219  ordRw(o) [1]  ≈ return '<i class="rwh">'+esc(T('ord_rw'))+'</i>'+rwIc(o.rw)+esc(ordRwT(o)) }
 1220  ordProg(o) [1]  ≈ var done=Math.min(o.n,o.n-orderLeft(G,o)); return fill(T('ord_left'),{a:num(done),n:num(o.
 1224  ordBlock() [6]  v5.47 (Nikita 30.11: «task for 60 years need redesign», both the look and the rules): the running order is a b
 1230  ordOffer() [3]  ≈ var O=G.orders; if(!O||O.on||!O.offer||!O.offer.length) return '';
 1237  rwKind(r) [1]  v5.44 (Nikita 19.11, p.8: «Награды за каждые 60 лет надо разнообразить»): six kinds of reward — people, a hull
 1238  rwIc(r) [1]  ≈ var k=rwKind(r); return k==='hull'?shipIc(r.hull,18):k==='yard'?shipIc(r.fb||'courier',18)
 1239  ordRwS(o) [1]  ≈ var r=o.rw||{}, k=rwKind(r); return k==='hull'?shipIc(r.hull,18)+'+1':k==='yard'?shipIc(r.
 1240  var RW_TXT  ≈ {people:'ord_rwPeople',metal:'ord_rwMetal',fuel:'ord_rwFuel',parts:'ord_rwParts'};
 1241  ordRwT(o) [1]  ≈ var r=o.rw||{}, k=rwKind(r); return k==='hull'?fill(T('ord_rwHull'),{c:T(r.hull).toLowerCa
 1243  ordFlashRw(code,d) [2]  what came, from the log line of the order's end: the chip of the flash (the slips with none building end as a 
 1245  var ORDF_MS  ≈ 6500;
 1246  ordFlash() [2]  ≈ var f=U.ordFlash; if(!f||Date.now()>f.until) return '';
 1248  ordCard() [3]  ≈ var O=G&&!G.over&&G.orders; if(!O||O.on||!O.offer||!O.offer.length) return '';
 1255  goalSync() [1]  v5.44 (Nikita 19.11: «подсветить действия на экране, которые висят в журнале. Заселить мир — мир моргает. Откр
 1256  goalTargets() [4]  ≈ var out=[]; if(!G||G.over||IM.beat<3) return out; if(U.seenFor!==G||!U.seenGoal){ U.seenGo
 1260  goalPress(kind,v) [1]  ≈ (U.goalT||[]).forEach(function(t){ if((kind==='p'&&t.p===v)||(kind==='tab'&&t.tab===v)) U.
 1261  goalHas(kind,v) [1]  ≈ return (U.goalT||[]).some(function(t){ return kind==='p'?t.p===v:kind==='tab'?t.tab===v:!!
 1262  objCard() [4]  ≈ if(!G||G.over) return ''; var O=U.objO||objectives(G), l=U.objL||objNow(O), o=l[0], s2=l[1
 1266  objDone(e) [2]  ≈ var d=e.d||{}, g=e.code==='ark_drive'?(d.g||0):(d.n||1)-1;
 1268  winGoals() [23]  v5.37: the order of the shift — taken, or the two on offer
 1291  objGo(i) [6]  ≈ var o=objNow(objectives(G))[i]; if(!o) return; var go=OBJ_GO[o.code];
 1299  building() [1]  v4.35: what the yards are building, top right of the map — the three nearest, and how many more
 1300  hullProgress(s) [1]  ≈ var h=HULLS[s.hull], tot=Math.max(1,h?h.days:1); return Math.max(0,Math.min(1,1-(s.t||0)/t
 1301  forWorld(s) [1]  ≈ return s.lineFor||(s.pend&&s.pend.from)||null }
 1302  drawCards() [11]  v5.21: the objective is the first card

 1314  ## TOP: THE YEAR, THE NIGHT, THE ADVISOR, THE CLOCK
 1317  winPause() [1]  v4.49 (Claude's playtest 04.11): a world window stops the clock too — at 4× up to 9 years went by while one wa
 1318  winLight() [1]  ≈ return !!U.win&&!!planet(U.win) }
 1319  bigKind() [1]  v5.43: no shift window — its orders are on the objective card
 1320  modal() [1]  ≈ return !!U.menu||!!bigKind()||!el('logbox').hidden||hackOn() }
 1325  hackOn() [1]  the hack (web/hack.js, Nikita 04.11): a finished drive mark or a paid ark level waits for it (core.js «the hac
 1326  hackWho(h) [1]  ≈ return h.k==='drive'? fill(T('hk_cGen'),{g:roman(h.g)}) : fill(T('hk_cArk'),{l:roman(h.l-1
 1327  hackCheck() [9]  v5.09: the two hacks are told apart — a drive mark meets the serpent at the number of the generation it opens 
 1336  halted() [1]  ≈ return U.paused||winPause()||modal() }
 1339  pauseToggle() [1]  ❚❚ / Space: a toggle only when the player's own pause is all that holds the clock. With a tab, card or helper 
 1342  winOnly() [1]  v5.44 (Nikita 19.11: «кликая на две палочки время не начинает идти, пока я не закрою вкладку с планетой»): whe
 1343  runClock() [1]  ≈ if(winOnly()){ U.win=null; U.pop=null; U.help=null; U.scrapArm=null } U.paused=false }
 1344  var SPEEDS  ≈ [1,2,4]; // v4.42 (Nikita, 24.10): no 10× — presses were lost to the redraw at that pace
 1346  drawTop() [18]  v4.46 (Nikita, 03.11: «уведомление вверху не нужно, удалить»): the WAKE number of v4.45 is gone from the top b
 1366  var TREND_YEARS  v3.7 (Nikita, 23.09): a resource that is being spent faster than it comes in must say so. The trend is the rea
 1367  trendTick() [5]  ≈ var E=G.earth, h=U.hist;
 1373  trendYears() [1]  v5.44: the breakdown under a tile averages the very years the tile's trend does, so the two numbers are one (t
 1374  trend(k) [1]  ≈ var h=U.hist; if(h.length<6) return null; var a=h[Math.max(0,h.length-1-TREND_YEARS)], b=h
 1377  peopleRate() [1]  v4.42: people are not a stockpile — the settlers and crews you send are a choice, not a trend (year 14 showed 
 1380  birthX() [1]  v4.49 (Claude's playtest 04.11, Nikita: «а это»): the births multiplier is the main lever of the score and was
 1381  birthCol(x) [1]  ≈ return x>=K.FED_MAX-0.005?C.food:(x>=1?C.people:C.red) }
 1382  birthTxt(x) [1]  ≈ return '×'+x.toFixed(2) }
 1383  drawRes() [12]  ≈ var E=G.earth, nd=G.need||earthNeed(G), h='';

 1396  ## TABS AND THEIR FLAGS
 1399  var TABS  BRIEF (Nikita 14.10): the flags speak of Earth, the yard, the fleet and the ark; the advisor is for worlds onl
 1400  freeAtPier() [1]  ≈ return G.ships.filter(function(s){ return s.mode==='idle'&&s.at==='earth'&&!(s.from&&s.to)
 1401  flags() [28]  Earth: hunger, then the larder, then metal and fuel
 1429  drawTabs() [10]  v5.49 (Nikita 14.12: «path icon almost at start» — «2nd ring»): the PATH tab is blank until the second ring is

 1440  ## PATH: THE WAY OF THE RUN (NIKITA 30.11: HIS DRAWING, THE MOCK-UP G2C OF DESIGN/MOMENTS-MOCK R4)
 1445  var PATH_MS  ≈ 2900;
 1446  pathOpen() [1]  v5.49 (Nikita 14.12: «2nd ring»): the tab is blank until the second ring is on the player's chart — visRings()
 1447  pathShip() [1]  ≈ return !!G&&nightKnown(G)&&can('ark') }
 1448  pathModel() [11]  ≈ var rings=SECTORS.length, lvl=G.driveLvl||0, step=Math.max(1,Math.min(rings-2,lvl)+1), r=s
 1460  pathGiftList(due,hulls) [1]  the gifts of a pair: [{k:'metal'|'fuel'|'hull', n}] — a resource not met yet is left out
 1461  pathRingGift(r) [1]  ring r, counted from 1: charted when r−1 are open
 1462  pathGenGift(g) [1]  Generation g: the mark from level g−2 to g−1
 1463  pathPairGift(r,g) [2]  ≈ var sum={}; pathRingGift(r).concat(pathGenGift(g)).forEach(function(x){ sum[x.k]=(sum[x.k]
 1465  pathIc(k,sz) [1]  ≈ return k==='hull'?'<span class="pa-hull">'+ic('paHull',sz)+'</span>':resIc(k,sz) }
 1466  pathChips(list) [3]  ≈ return list.map(function(x){
 1469  pathGives(key,list) [1]  ≈ return '<div class="pa-gives">'+(list.length?'<span>'+esc(T(key))+'</span>'+pathChips(list
 1470  pathNeed(key,icon,have,want) [2]  ≈ var ok=have>=want, f=Math.max(0,Math.min(1,want?have/want:1));
 1472  pathShort(res) [1]  ≈ return can(res)?fill(T('pa_stShort'),{r:T(res).toLowerCase()}):T('pa_stShortAny') }
 1474  pathRingState() [4]  the state line of a goal: what is missing, in the core's own order of refusals, with no amounts
 1478  pathGenState() [8]  ≈ var w=startDriveWhy(), c=typeof w==='string'?w:w[0];
 1486  pathStateHtml(s) [1]  ≈ return '<div class="pa-state'+(s.ok?' pa-ready':'')+'"><i></i><b>'+esc(s.t)+'</b>'+(s.bar!
 1487  pathGo(v) [1]  ≈ return '<button type="button" class="pa-go" data-act="totech" data-v="'+v+'"'+(can('tech')
 1488  pathDoneCard(card,small,title,gift) [1]  ≈ return '<div class="pa-card pa-done" data-card="'+card+'"><small>'+esc(small)+'</small><h3
 1489  pathRingCard(m) [5]  ≈ var small=T('pa_newRing');
 1494  pathGenCard(m) [5]  ≈ var small=T('pa_nextGen'), title=fill(T('pa_gen'),{g:roman(m.g-1)});
 1501  pathThird(m) [7]  the third box: what comes after — the two goals counted, what the step gives, and that new goals follow. At th
 1509  pathHive(paid,cv) [7]  the ship's own column: HELM's word until the player has been to her, then the hive in small and what the next 
 1516  pathShipState(k) [2]  ≈ var w=arkCheck(G,k); if(w==='hack') return {ok:1,t:T('pa_stHack')}; if(w!=='ok') return {t
 1518  pathShipBox() [7]  ≈ var head='<small>'+esc(T('pa_shipKind'))+'</small><h3>'+esc(T('u_tabShip'))+'</h3>', go=fu
 1526  pathWhere(m) [3]  where the run stands, and the quiet line of what is behind
 1529  pathTrail(m) [5]  ≈ var rows=[{name:T('pa_start'),sub:T('pa_startSub'),gift:[]}], s, l, y;
 1534  winPath() [5]  ≈ var m=pathModel(), done=m.ringDone||m.genDone;

 1540  ## THE STEP CLOSES AND THE NEXT PAIR GROWS IN: ONCE, 2.9 S, A PRESS SKIPS IT
 1544  var GROW  ≈ null;
 1545  pathAnim() [7]  ≈ if(GROW&&(U.win!=='path'||GROW.G!==G)){ growEnd(); return }
 1552  growEnd() [1]  ≈ if(!GROW) return; clearTimeout(GROW.timer); GROW.anims.forEach(function(a){ a.cancel() });
 1553  growA(node,kf,at,d,easing) [2]  ≈ if(!node||node._grow===GROW) return; node._grow=GROW;
 1555  var GROW_RISE  ≈ [{opacity:0,transform:'translateY(20px)'},{opacity:1,transform:'none'}], GROW_POP=[{opacit
 1556  appBox(e) [1]  ≈ var r=e.getBoundingClientRect(), a=el('app').getBoundingClientRect(), z=appZoom(); return 
 1558  growLayer() [16]  the closed pair as it stood, the gifts that leave it for Earth's stores, the old PATH tab fading off the ship'
 1574  growLay() [9]  the ship first: her column must have its size before anything moves against it

 1586  ## WINDOW PIECES
 1590  xb(act,v) [1]  v5.24 (Nikita 13.11, a live player: «некоторые окна не понять, как закрываются… чтобы все окна, у них был крес
 1595  hHex(col,full) [1]  v5.25 (Nikita 13.11, a live player: «хочу открыть какое-то меню, и там была какая-нибудь подсказка… что вот в 
 1596  hDot(col) [1]  ≈ return '<i class="hdot" style="background:'+col+'"></i>' }
 1597  hWm(kind) [1]  ≈ return '<span style="color:'+KCOL[kind]+'">'+wmark(kind,true,14)+'</span>' }
 1598  hDep() [1]  ≈ var p=planet(U.win); return resIc(p&&p.kind!=='works'?p.dep:'metal',15) }
 1599  fullHelpIc() [1]  ≈ return '<b class="htx" style="color:'+C.food+'">'+FULL_G+'</b>' }
 1600  var HELP  ≈ {
 1611  helpSheet(k) [4]  v5.29: [sign, words] — a line that is there only sometimes
 1615  head(title,sub,icon,what,hk) [3]  ≈ var on=hk&&U.help===hk;
 1618  sec(l,r,id) [1]  ≈ return '<div class="sec"'+(id?' id="'+id+'"':'')+'><span>'+l+'</span>'+(r!==undefined&&r!=
 1619  row(l,v,col,id) [1]  ≈ return '<div class="rw"'+(id?' id="'+id+'"':'')+'><span>'+l+'</span><b'+(col?' style="colo
 1620  hint(t,cls) [1]  ≈ return '<div class="hint'+(cls?' '+cls:'')+'">'+t+'</div>' }
 1621  alertBox(icon,t,warn) [1]  ≈ return '<div class="alert'+(warn?' warn':'')+'">'+ic(icon,16,warn?C.people:C.red)+'<span>'

 1623  ## EARTH: ONLY HOME AND ITS BURN (BRIEF)
 1625  var EX_N  nodes-1.02 (Nikita 05.11): Earth's exchange — what to get, which two resources pay, how much; the price in num
 1626  exOpen() [1]  ≈ return EX_RES.filter(function(k){ return can(k)&&isOpen(G,k) }) }
 1627  exBlock() [15]  ≈ var rs=exOpen(); if(rs.length<3) return '';
 1644  foundryShown() [1]  v5.48 (Nikita 07.12, «pay big amount of metal for mega factory… extra parts output»): the Earth foundry — idle
 1645  foundryBlock() [14]  ≈ if(!foundryShown()) return '';
 1659  winEarth() [21]  ≈ var E=G.earth, nd=G.need||earthNeed(G), t=peopleRate(), h='';

 1681  ## BIG WINDOWS: LANGUAGE, THE END, THE NIGHT, THE SHIFT, NOTES — ONE AT A TIME, TIME STANDS
 1683  nearVoice(e,d) [4]  v5.49: the two voices of the Night's approach (100 and 25 years) only write their journal line now; false — th
 1687  var NOTE_CODES  ≈ {drive_mark:'noteDrive',mutiny_warn:'noteArk',food_horizon:'noteEarth',night_near:'noteArk
 1688  evName(t) [1]  ≈ return T('ev'+t.charAt(0).toUpperCase()+t.slice(1)) }
 1689  note(o) [1]  v5.50: no window over the game in beats 1–2
 1690  chronLines(k) [4]  ≈ var out='', n=0;
 1694  rw2(k,v,cls) [1]  ≈ return '<div class="rw"><span>'+k+'</span><b class="'+(cls||'')+'">'+v+'</b></div>' }
 1695  bigHtml(kind) [31]  ≈ if(kind==='lang') return '<div class="nwin" id="lang"><svg class="lmark2" viewBox="0 0 120
 1726  drawBig() [2]  ≈ var k=bigKind(), L0=el('noteL');
 1731  freeWorlds() [1]  the Night stop, the no-free-worlds stop and the ring note — v4.30/v4.16, now as notes that open the Tech tab
 1732  watchRings() [16]  v5.49: the first line of the run to earn the full-line bonus — said once (G.fullSeen travels with the save, as
 1749  hubAfford() [2]  what Earth can pay for now — the flags and the notes above
 1751  arkAfford() [2]  ≈ if(!nightKnown(G)) return false; var k=arkPaid(G)+1; if(arkCheck(G,k)!=='ok') return false
 1753  driveAfford() [1]  ≈ return can('tech')&&!G.drive&&!hackWait(G,'drive')&&!driveAhead(G)&&startDriveWhy()==='ok'

 1754  ## THE TUTORIAL AND THE STORY (V4.36; DESIGN/UI-V7.HTML, BRIEF «ОБУЧЕНИЕ» AND «НАРРАТИВ В МАКЕТЕ»)
 1767  var TUTX  TUTX: off/story — this run goes without the helper and the voices (Test play, the scenarios' hook); hook — the
 1768  helpPref() [1]  ≈ return !TUTX.off }
 1769  var OPEN_ALL  ≈ ['people','food','line','speed','fuel','earth','metal','order','yard','fleet','parts','mac
 1770  var TAB_KEYS  ≈ {earth:1,worlds:1,tech:1,yard:1,fleet:1,ark:1};
 1771  tutBlank() [1]  ≈ return {lock:false,help:false,open:{},fresh:{},seen:{},step:-1,seq:0,q:[],msg:null,nar:nul
 1772  secVis(sec) [1]  ≈ return sectorOpen(G,sec)&&!ringOut(G,sec)&&(!U.tut.lock||can('ring2')||sec<1) }
 1773  visRings() [1]  ≈ return U.tut.lock&&!can('ring2')?Math.min(1,SECTORS.length):SECTORS.length }
 1774  ringFree(sec,kind) [1]  ≈ return PLANETS.filter(function(p){ return p.sec===sec&&(!kind||p.kind===kind)&&!G.colonies
 1775  firstCol() [1]  ≈ var t=U.tut; if(t.col&&G.colonies[t.col]) return t.col; return Object.keys(G.colonies)[0]|
 1776  builtHulls() [1]  ≈ return G.ships.filter(function(s){ return s.mode!=='dead'&&s.mode!=='building' }).length }
 1777  halfWorld() [1]  ≈ return Object.keys(G.colonies).filter(function(k){ return wst(k)==='half' })[0]||null }
 1778  lineless() [2]  ≈ var ks=Object.keys(G.colonies); if(!ks.length) return null;
 1780  fcYear() [1]  ≈ var f=G.foodFc||foodForecast(G); return f?f.y:'—' }
 1781  freeHullAtPier() [1]  ≈ return freeAtPier().some(function(s){ return !s.mutiny&&!s.crewWait&&!s.job }) }
 1783  offLine() [1]  a hull that is on no line: free at the pier, or flying home after it set settlers down
 1790  var EX_SPARE  v5.31 (p.27: «я попробовал обменник. Классно перекидал ненужное в нужное… Но игра нигде не учит нас его исполь
 1791  exLow(r) [1]  ≈ var nd=G.need||earthNeed(G), t=trend(r); return (nd[r]||0)>0&&t!==null&&t<-0.05&&G.earth[r
 1792  exPair(get,n,spare) [6]  ≈ var rs=exOpen(); if(rs.length<3||rs.indexOf(get)<0||!(n>=1)) return null;
 1798  exWant(get,n,spare) [2]  ≈ var t=U.tut; if(!t.help||t.seen.mX||!can('earth')||(G.stats.ex||0)>0) return false;
 1800  exHint(code,p) [1]  a refused press draws nothing by itself — her word would wait for the next frame of the game
 1804  var TMSG  the rules: what she says, and the thing she outlines. v5.50: no rule holds the screen and none has a button — 
 1843  var NAR  the story: Claude's clean copy 15.10 (awaits Nikita), texts in the sheet. v5.50: the lines go through her box 
 1852  var STEPS  the steps, one after another; each opens by the state of the run, and by a year (Claude — awaits review), so n
 1866  stepReady(i) [1]  ≈ var s=STEPS[i]; if(!s) return false; return s.when()||(!!s.soft&&stepReady(i+1)) }
 1867  var STEP_SAFE  ≈ 8; // HANDOFF: no hull is lost before the advisor step (G.safe)
 1868  tutOpen(keys) [3]  ≈ var t=U.tut; if(!t.lock) return;
 1871  tutOpenAll() [1]  ≈ var t=U.tut; OPEN_ALL.forEach(function(k){ t.open[k]=1 }); t.fresh={}; ['metal','fuel','pa
 1872  tutPush(id,p) [2]  ≈ var t=U.tut; if(!t.help) return; if(NAR[id]&&!TUTX.story) return; if(!TMSG[id]&&!NAR[id]) 
 1874  tutStep(i) [1]  ≈ var t=U.tut, s=STEPS[i]; t.step=i; tutOpen(s.opens); if(s.go) s.go(); s.q.forEach(function
 1875  evOn() [1]  v4.40: a soft step opened early has no sector to name — N07 said «Space over flows…»
 1876  partsHome() [1]  ≈ return (G.delivered.parts||0)>0||G.earth.parts>0 }
 1879  tutNew() [3]  a new game (the main menu and its terminal come before it). With the helper: the beats of the introduction (im
 1883  tutQuiet() [8]  a run already under way (an old save, or the helper turned on in the middle): what has happened is not told ag
 1891  tutLog() [7]  ≈ var t=U.tut, mx=t.seq;
 1898  tutJit() [20]  ≈ var t=U.tut, w=U.win, quiet=!AX.cur&&!t.q.length;
 1920  var LEG_BASE_S  the old rules and the story, through her box (v5.50): one line at a time, never over another line, never insid
 1921  legHold(text) [1]  ≈ return Math.min(LEG_MAX_S,Math.round(LEG_BASE_S+LEG_CHAR_S*text.length)) }
 1922  tutNext() [3]  ≈ var t=U.tut; if(!t.q.length||!U.langPicked||G.over||!axLive()||modal()) return;
 1925  axLegacy(it) [7]  ≈ var t=U.tut, m=TMSG[it.id], N=NAR[it.id], p, i=it.i||0, key, sel=null, pose='talk', text;
 1932  var LEG_DEF  a rule whose thing is on screen is over when the player opens a window or a tab
 1934  tutOff() [1]  SKIP THE HELPER (the ≡ menu's Helper off): everything opens at once, the beats end, she is silent. Test play a
 1935  tutOn() [1]  ≈ var t=U.tut; if(t.help) return; t.help=true; tutQuiet(); act(G,'helper',{on:true}) }
 1936  tutTick() [7]  the beats go before the old steps
 1944  tutTarget(m) [3]  the thing a pulse or an outline is on: what its selector finds; a thing on a hidden tab of the world card or o
 1947  tutKey(e) [3]  ≈ var t=U.tut;
 1951  tutAct(a,v) [1]  after a press went through: a tab loses its dot
 1953  alx(s) [2]  Alexandra's line under the Institute's in a big window; her face — by the key whose text it is (the callers pa
 1958  var FACE  her face (Nikita 04.11, design/ALEXANDRA-FACES.md): the pose by the key of her line — the last line with a pos
 1960  faceOf(keys) [1]  ≈ var f='talk'; keys.forEach(function(k){ if(FACE[k]) f=FACE[k] }); return f }
 1961  faceCls(f) [1]  ≈ return f==='full'?'hav afull':'hav fc fc-'+f }
 1962  icap(right) [1]  ≈ return '<div class="icap">'+esc(T('tut_inst'))+'<span>'+esc(right)+'</span></div>' }
 1965  var TUT_KEEP  in the save: what is open and what was said; the queue is not kept — what the current step has not said yet is
 1966  tutSave() [4]  ≈ var t=U.tut, o={}; TUT_KEEP.forEach(function(k){ if(t[k]!==undefined) o[k]=t[k] });
 1970  tutLoad(o) [8]  a save from before v4.36: everything open, no helper, the story goes on from here
 1978  tutState() [1]  ≈ var t=U.tut; return {lock:t.lock,help:t.help,step:t.step,beat:IM.beat,line:AX.cur&&AX.cur.
 1986  var IM_HOW1_S  ===== THE INTRODUCTION, beats 1–2 (v5.50; design/INTRO-v2.md, the mock v4 of design/intro-mock/ approved by Ni
 1987  var LADDER_WHERE_S  ≈ 8, LADDER_HOW_S=20; // beat 2 on: seconds without progress → the pulse (WHERE) / the HOW l
 1988  var IM_YARD_YEAR  ≈ 250; // fallback: the Yard opens by this year at the latest (as the old yard step: day 150
 1989  var IM_END_YEAR  ≈ 450; // fallback: nobody stays in the beats for ever — the game goes on as it was
 1991  var IM  ≈ {beat:3,idle:0,level:1,sig:'',flash:0,okMsg:'',okUntil:0,sawTrouble:false,built:[],started
 1993  imReset(on) [2]  ≈ IM.beat=on?1:3; IM.idle=0; IM.level=1; IM.sig=''; IM.flash=0; IM.okMsg=''; IM.okUntil=0; I
 1995  imTransit() [1]  ≈ return G.ships.some(function(s){ return s.job==='colonize'&&s.mode==='transit' }) }
 1996  imBuilding() [1]  ≈ return G.ships.some(function(s){ return s.mode==='building' }) }
 1998  imAssignable() [1]  a hull the player can assign now: free at the pier (the settlers' hull must first come home — the world window
 1999  imHoming() [1]  a hull flying home after it set settlers down
 2000  imLineless() [1]  ≈ return Object.keys(G.colonies).filter(function(k){ var p=planet(k); return p&&p.kind!=='wo
 2001  imOnLine(id) [1]  ≈ var s=shipById(G,id); return !!s&&s.mode!=='dead'&&!!((s.from&&s.to)||s.pend) }
 2002  imW(pid) [1]  ≈ return '#map .wd[data-p="'+pid+'"] circle[fill="transparent"]' }
 2004  imFarms() [1]  the first world is a farm — the nearest of the first ring (any farm will do: the first founding gives no dock 
 2005  imFarm() [1]  ≈ var f=imFarms()[0]; return f?f.id:freeWorld(G) }
 2006  imOkFarm(pid) [1]  ≈ var q=planet(pid); return !imFarms().length||!!(q&&q.kind==='farm') }
 2007  imSpeedAt() [1]  ≈ return (U.speed===4&&!halted())?null:'#top [data-act="spd"][data-v="4"]' }
 2009  imEval() [24]  what the card says now: {bad (the trouble, red), goal, how, win (the window the target is in), at (selector or
 2034  imEnd(msg,sec) [1]  the beats end: the real objective card, the things the beats did not open, and the first of the old rules (the
 2036  imTick() [12]  called from tutTick on every draw: moves the beats on, opens what a beat needs
 2053  var ALEX_EXPLAIN_S  ===== ALEXANDRA: a friendly voice that never blocks. One box, one line at a time, no button, no pause; a click
 2054  var ALEX_LINE_S  seconds; a HOW line stays ALEX_HOW_X times longer; a musing comes after ALEX_MUSE_S s of quiet waiting
 2056  var AX  ≈ {on:true,cur:null,quiet:0,muse:0,prev:null,log:[],heard:{},said2:[],lastExpAt:0,last:null,
 2058  var ALEXP  the face of a reaction; its text is ax_<key>
 2059  axLive() [1]  ≈ return !!G&&!G.over&&AX.on&&!!U.tut&&U.tut.help }
 2060  alexSay(key,text,pose,mult,o) [8]  its action has just happened: it is over, the reaction may speak
 2068  alexHide() [1]  ≈ AX.cur=null; alexDraw() }
 2069  alexDraw() [4]  ≈ var e=el('alex'); if(!e) return; var c=AX.cur;
 2074  alexFrame() [7]  the calm frame: a thin steady outline around the thing she talks about (not on a thing a window covers)
 2082  alexPlace() [8]  she stands at the foot of the map; if that spot is taken (the pulse, the outline, a window, the card column) s
 2090  axPlace() [1]  ≈ imPlace(); alexFrame() }
 2101  imKindOpen() [1]  ===== EXPLANATIONS: said once per game, at the first contact, with the calm frame around the thing she talks a
 2102  imFirst() [1]  ≈ return firstCol() }
 2103  var EXP  ≈ [
 2135  expTry() [7]  her explanations: the first contact decides; a click-opened thing is said at once, the rest wait EXP_GAP_S sin
 2142  alexReplay() [1]  ≈ var L=AX.last; if(!axLive()||!L) return; var d0=EXP.filter(function(e){ return e.k===L.key
 2144  popAlexSaid() [3]  ≈ var h='<div class="menu alxs"><div class="alxh">'+esc(T('u_mAlexSaid'))+'</div>';
 2148  alexWatch() [10]  her reactions: read from the state, at most one per frame; the later of two events replaces the earlier
 2160  imBase() [1]  the ladder clock: real seconds, only while the page is seen, no menu and no terminal; a progress or a change o
 2170  imTarget(ev) [1]  ≈ if(ev.wait) return IM.beat===1?imSpeedAt():(halted()?'#top .spd':null); return ev.at }
 2171  imOkBar() [1]  ≈ return Date.now()<IM.okUntil&&IM.okMsg?'<div class="ocard im"><div class="imok"><i>✓</i>'+
 2172  imCard() [5]  ≈ var ev=imEval(), now=Date.now(), h='<div class="ocard im" id="imcard"><div class="hd"><spa
 2178  dotsMark() [1]  the «…» mark on the objective card: what she said last, again
 2179  imPlace() [10]  the ≡ menu is open: the ring and its hint do not draw over it

 2190  ## RENDER
 2191  appZoom() [1]  ≈ return +(el('app').dataset.z||1) }
 2192  drawSide() [3]  v4.42: the chart gives way to the panel instead of hiding under it
 2195  drawWin() [3]  ≈ var w=U.win, h='';
 2199  popNight() [4]  v5.47: what the Night is in two lines (the Helm's words, not the whole story), what is known, where the date c
 2203  drawPop() [5]  ≈ var p=U.pop, h='', cls='';
 2209  flashFix() [2]  v5.47: the covered line's bar flashes once; a redraw in the middle picks the flash up where it was
 2211  focusFix() [4]  ≈ var now=Date.now();
 2216  var NIGHT_FX  Nikita, 02.11: «хочется ближе к концу накала» — static and dark over the map for the last NIGHT_FX years, grow
 2217  drawNightFx() [4]  ≈ var e=el('mapbox'); if(!e) return; var left=G.night&&can('night')?nightLeft(G):Infinity, o
 2221  draw() [7]  PATH: a run already under way is not shown steps it passed long ago

 2229  ## HULLS: WHERE EACH ONE IS, IN ONE LINE
 2230  hullSt(s) [22]  ≈ var wl=forWorld(s);
 2252  stRow(s,noT) [3]  v5.14: the world card drops « · N years»
 2255  hullRow(s,acts,id,noT) [2]  ≈ var g=hullGen(s);
 2259  pctUp(a,b) [1]  Nikita, 12.11 (F-feedback 11.11, «поколение выше летит чуть быстрее»): no speed number — a percent against the
 2260  specIcons(h) [2]  ≈ var pv=h.gen>0;
 2262  hullCost(h) [1]  ≈ return {metal:h.metal,fuel:h.fuel,parts:h.parts||0,people:h.crew||0} }
 2263  clsSeen(cls) [1]  v4.36: a hull that costs parts shows up once parts are open

 2265  ## THE WORLD WINDOW
 2266  stepOrder(pid) [3]  ≈ var col=!!G.colonies[pid];
 2269  openWorld(pid,focus) [4]  v4.38: the advisor names a hull — open the tab she is on and light her
 2273  var FOCUS  ≈ {evac:'#ovl [data-act="evac"]',add:'#addblk',lift:'#rw-lift',ord:'#ordblk',mach:'#mach'};
 2274  var KW  ≈ {mine:'u_kMine',farm:'u_kFarm',well:'u_kWell',works:'u_kWorks'};
 2275  wsub(p,extra) [1]  ≈ return esc((T(KW[p.kind])+' · '+fill(T('u_ringN'),{n:p.sec+1})+(extra?' · '+extra:'')).toU
 2276  sendFuel(p) [1]  v5.32: the settlers' departure price is counted in the core, in one place
 2277  lobeTxt(p) [1]  ≈ var lb=lobeOf(p.ang), ev=lobeEvents(G,lb); return T('lobe'+lb).toUpperCase()+' · '+(ev.len
 2278  assignable(pid) [2]  ≈ var p=planet(pid);
 2281  pickCourier(pid) [1]  v4.18: the free courier that can lift everyone and gets there first; else the biggest one; v4.33: none that wo
 2282  evacGoing(pid) [1]  ≈ return G.ships.some(function(o){ return o.job==='evac'&&o.dest===pid&&o.mode==='transit' }
 2283  evacW(pid) [1]  ≈ var nh=nextHome(G,pid,'courier'); if(nh&&nh.t<=0) return fill(T('u_evacW_line'),{n:nh.id})
 2284  evacBlock(p) [15]  ≈ var c=G.colonies[p.id];
 2299  liftRow(p) [3]  v5.14 (Nikita 11.11): no «· N years», the colour warns
 2303  var HUB_RES  nodes-1.01 (Nikita 05.11): the hub — build one here, or send this world's goods to one; on a hub, its depot an
 2304  hubCapP() [1]  ≈ return {m:hubCap(G),g:roman((G.gen||0)+1)} }
 2305  hubBlock(p,c,deadW) [16]  ≈ if(p.kind==='works') return '';
 2324  hubStock(c) [1]  v5.31 (Nikita's run 16.11, p.22: «хочу в меню планеты видеть ёмкость хаба, сколько хаб сейчас имеет ресурсов н
 2326  viaSeg(p,c) [6]  v5.17 (Nikita 12.11: «доставка куда земля или хаб была во вкладке линии, а то не ясно куда и как перевести суд
 2333  lineWhyP(code) [1]  nodes-1.01: a hull a line will not take says why — the courier limit, a hub's run to Earth, a hub too far for 
 2334  lineWhyShort(code) [1]  ≈ return code==='range'?T('u_outReach'):fill(T('u_lw_'+code),lineWhyP(code)) }
 2335  machines(p,c) [14]  before the Gen III yards the block is only noise
 2352  pkgCard(p,c,kc,kr,hold) [11]  v5.13 (Nikita 11.11: «ярусы надо поменять на upgrade package, который показывает, сколько он даст сверху и ско
 2365  ghostHub(p) [10]  v5.35 (Nikita's run 16.11, p.21: «заселить хабом задним числом»): a worked-out world founds a hub — the settle
 2377  var FULL_G  v5.49 (Nikita 10.12: «if line carry 100% … player could get something»): the full line — one quiet line on the
 2378  fullLine(pid,lost) [4]  ≈ var f=lineFull(G,pid); if(!f.years||lost) return '';
 2382  winWorld(pid) [113]  ≈ var p=planet(pid), c=G.colonies[pid], st=wst(pid), L0='', R='';
 2496  seamShort(pid) [1]  v4.10 (Nikita, 27.09: 'слишком много непонятных цифр'): the seam is told in years at the current pace
 2497  seamLeft(pid) [3]  ≈ var res=G.reserves[pid], c=G.colonies[pid], p=planet(pid);
 2501  picker() [8]  the hull picker: send a free hull, or move one off its line; closed by «keep it where it is» or a press beside
 2511  genPick(cls,pid) [4]  Nikita, 26.10 («мочь строить предыдущее поколение») and F-56: both generations are named with their parts, the
 2515  genSeg(cls,g) [2]  ≈ if(g.prev===null) return ''; var b=function(i){ var h=HULLS[i]; return '<button type="butt
 2518  olderWhy(cls,hi) [2]  v4.42: under a card that offers the generation before — why: the current one wants parts Earth has not got

 2520  ## YARD: WHAT IS BEING BUILT, A FREE HULL OF THE CURRENT GENERATION, THE PIER
 2522  winYard() [18]  v4.49 (Claude's playtest 04.11): the order cards come first — under the list of what is building they slid dow

 2541  ## FLEET: EVERY HULL AND WHERE IT IS (NO PAUSE)
 2542  sideFleet() [12]  ≈ var all=G.ships.filter(function(s){ return s.mode!=='dead' });
 2554  searchFuel(m) [1]  ≈ var w=m.dest&&m.dest!=='earth'?m.dest:(m.origin&&m.origin!=='earth'?m.origin:m.target), p=
 2555  bestSearch(m) [2]  ≈ var where=m.dest&&m.dest!=='earth'?m.dest:(m.origin&&m.origin!=='earth'?m.origin:m.target)

 2558  ## WORLDS: THE LIST, WORST FIRST
 2559  var SEV  ≈ {dead:0,cut:1,starve:2,noline:3,half:4,dry:5,ok:6,settling:7,free:8};
 2560  sideWorlds() [8]  ≈ var list=PLANETS.filter(function(p){ return secVis(p.sec)&&!(G.ghost&&G.ghost[p.id]) }).ma

 2569  ## TECH: THE HULL GENERATION (THE DRIVE PROGRAMME), THE NEXT GENERATION'S SPECS, THE RINGS
 2572  steps(n,of,col) [3]  BRIEF: the rule of the drive does not change — the gate is worlds ever settled (4 + 4·l), the programme runs a
 2575  worksList() [1]  ≈ return Object.keys(G.colonies).filter(function(k){ return planet(k).kind==='works' }) }
 2577  driveHost() [2]  v5.17 (Nikita 12.11: «зачем выбирать, если автоматически это происходит») — no «Run the programme at»: the wor
 2579  startDriveWhy() [8]  v5.41
 2588  driveHelpOn() [1]  Nikita, 26.10: «непонятно что за программа двигателя» — a note that opens and closes any time; the choice stay
 2589  driveHelp(work) [2]  ≈ return '<div class="dhelp"><p>'+esc(T('u_dh1'))+'</p><p>'+esc(T('u_dh2'))+'</p><p>'+esc(fi
 2593  techGains(g,lvl) [7]  v5.16 (Nikita 12.11, draft A of design/tech/tabs.html): Tech on three tabs — OVERVIEW (the programme, what the
 2602  nextHulls(g) [2]  v5.47 (Nikita 30.11: «you dont have enough resources for next gen ships»): what a hull of each class of the ne
 2604  sideTech() [39]  ≈ var g=G.gen||0, lvl=G.driveLvl||0, s=settledCount(G), need=driveReachFor(G), work=driveWor

 2644  ## ARK: THE NIGHT, THE CAPSULE RINGS, THE CONVOY, THE VERDICT
 2646  arkDriveTxt() [6]  v5.41: no date yet — not late
 2653  homeList() [1]  Nikita, 02.11 (35 presses at the end of run 221175121): every hull on a line, in one press — the same two orde
 2655  pierOut() [1]  the hulls at the pier that are not in the convoy yet
 2660  var HIVE_D  v5.10 (design/ARK.md 2g p. 5, drafts design/ark-menu hex-F1/F2/F3 — one window in three states: at rest, the c
 2661  hivePts(cx,cy,r) [1]  ≈ var a=[]; for(var i=0;i<6;i++){ var t=Math.PI/3*i; a.push((cx+r*Math.cos(t)).toFixed(1)+',
 2662  hiveRings() [1]  ≈ var need=1, ab=arkBoard(G); while(arkCaps(need)<ab&&need<12) need++; return Math.max(need,
 2663  hiveSvg(sel) [15]  ≈ var rg=arkRings(G), paid=arkPaid(G), N=hiveRings(), rc=Math.max(6,N+2), r=19*6/rc, cx=262,
 2678  hiveLg(cls,key) [1]  ≈ return '<span><svg width="16" height="14" viewBox="0 0 16 14"><polygon class="hx '+cls+'" 
 2681  var DOOR_HOLD  v5.41 (Nikita 16–17.11: «Точка невозврата… буквально игроку показать, что дальнейшие действия нельзя отменить»
 2682  winDoor() [11]  ≈ var r=canDoor(G), last=SECTORS.length-1, L=K.DOOR_DARK, d=last<L.length?L[last]:L[L.length

 2693  ## A BUTTON THAT ACTS ONLY WHEN HELD
 2700  var HOLD  v5.41 the door; v5.47 (Nikita 30.11: «also i want hold button for next gen … i could just click a lot and open
 2701  var HOLD_ACT  ≈ {
 2705  holdBtn(label,act,key,ms,kind,icon,d) [1]  ≈ return btn(label,act,{hold:key,ms:ms},'hbtn'+(kind?' '+kind:''),icon,dis) }
 2706  holdEl(k) [1]  ≈ var e=document.querySelector('[data-hold="'+k+'"]'); return e&&e.getClientRects().length&&
 2707  holdStart(b,by) [2]  ≈ if(HOLD||b.getAttribute('aria-disabled')==='true') return false;
 2709  holdStop() [1]  ≈ if(!HOLD) return; var e=holdEl(HOLD.k); if(e) e.style.removeProperty('--p'); HOLD=null }
 2710  holdTick() [4]  a redraw drops the focus
 2725  winArk() [34]  ≈ if(!nightKnown(G)) return '<div class="win sm">'+head(esc(T('u_tabArk').toUpperCase()),esc
 2760  var LEAVE_HOLD  v5.48 (Nikita 07.12, «when player evacuated all of them before night date he can immediately start stage 2»): 
 2761  leaveRow(bad) [3]  bad: the verdict on the left says the ark stays or nobody wakes — any of its reasons, not the drive alone

 2765  ## THE ADVISOR: WORLDS ONLY, WORST FIRST (NIKITA 15.10: «НЕ ПОНИМАЮ, ЧТО ДЕЛАТЬ»)
 2771  var QUIET_YEARS  v4.50 (Nikita 05.11, «Да»): a mine, farm or well with no line is grey and out of the count while Earth's stock
 2772  quietDep(p,dep) [2]  no trend yet (first years, after a load): Earth's own burn alone
 2774  advRows() [22]  v4.38: a hull named for one line is not offered to the next
 2798  lineFix(pid,used) [5]  v4.38 (Nikita, 19.10, option A): the one fix for a line that falls behind — a free hull, a spare one off anoth
 2804  var ADV_T  Nikita, 02.11 («всё сливается и глазу тяжело»): five kinds, each with its own mark and colour; the worst kind 
 2808  var FLOW_TOP  v5.44 (Nikita 19.11, p.12 and p.15: «игра говорила о том, что происходит у тебя с ресурсами… кредит с дебетом 
 2809  flowRows(l,sg,col) [2]  ≈ var top=l.slice(0,FLOW_TOP), rest=l.slice(FLOW_TOP).reduce(function(a,r){ return a+r[1] },
 2811  var flowRes  ≈ '';
 2812  flowLbl(a) [1]  ≈ var k='fl_'+a+(a==='own'&&flowRes==='people'?'_people':''); return T(k) }
 2813  popFlow(k) [7]  ≈ var f=flowRecent(G,k,trendYears()); flowRes=k;
 2820  popAdv() [5]  v4.50: a group of grey rows is grey, its count is the top bar's.filter(function(g){ return g.rows.length }).so
 2825  popMenu() [10]  ≈ return '<div class="menu"><button type="button" data-act="sfx">'+ic('speed',15)+esc(T('u_m

 2836  ## THE MAIN MENU (WORK/MENU.JS, V4.40): IN FRONT OF A NEW RUN WHOSE CLOCK STANDS; ITS TERMINAL TELLS THE START
 2839  menuLang() [1]  v5.05 (Nikita 06.11: «удали смену языка в игре, пусть интерфейс будет только на английском»): the game speaks 
 2840  menuOpen() [11]  ≈ U.menu=true; draw();

 2852  ## SAVE AND LOAD: A FILE, AND THE LAST AUTOSAVE IN THIS BROWSER
 2853  var SAVE_KEY  ≈ 'lb.save';
 2854  dump() [2]  ≈ return JSON.stringify({v:1,G:G,SECTORS:SECTORS,PLANETS:PLANETS,HULLS:HULLS,U:{hist:U.hist,
 2856  undump(t) [11]  ≈ var o=JSON.parse(t,function(k,v){ return v==='__inf'?Infinity:(v==='__-inf'?-Infinity:v) }
 2867  autosave() [1]  ≈ try{ localStorage.setItem(SAVE_KEY,dump()) }catch(e){} }
 2868  loadAuto() [2]  ≈ var t0=null; try{ t0=localStorage.getItem(SAVE_KEY) }catch(e){} if(!t0) return false;
 2870  saveFile() [2]  ≈ var data=dump(), name='last-berth-'+G.seed+'-y'+G.day+'.json';

 2876  ## RUN LOG
 2877  showLog() [1]  ≈ act(G,'export',{}); el('logtxt').value=exportLog(G); el('loghead').textContent=T('runLog')
 2879  saveLog() [5]  v4.11 (Nikita, 28.09: 'экспорт JSON-файла'): the page asks the viewer to save the file; where the runtime is a
 2884  copyLog() [3]  ≈ var ta=el('logtxt'); ta.focus(); ta.select(); var done=false;

 2890  ## PRESSES
 2892  var lineWhy  v4.35 (reviewer): setLine puts the hull on the line and then sails it — no fuel or crew keeps her at the pier 
 2893  lineRes(res,sid,pid) [1]  ≈ var s=shipById(G,sid); if((res==='fuel'||res==='crew')&&s&&s.from===pid){ lineWhy[sid]=res
 2894  lineWait(sid) [1]  ≈ return lineWhy[sid]?whyText(lineWhy[sid]):'' }
 2895  resLeft(sid) [1]  ≈ toast(esc(fill(T('u_resLeft'),{n:sid})),'warn',6000,false) }
 2896  doAct(a,b) [103]  v5.47: was the line short before this order
 3004  pressed(ev,t) [18]  ≈ var hitb=t.closest('button,[data-act],#map .wd');

 3034  ## THE MAP TURNS, MOVES AND ZOOMS (V5.05): DRAG = TURN, RIGHT DRAG / SHIFT / TWO FINGERS = MOVE, WHEEL / PINCH = ZOOM
 3058  var UI_STEPS  desktop first (Nikita 16.10): below 1180×700 the whole desk is scaled down, nothing reflows.
 3059  uiScale() [1]  ≈ if(U.uiScale===undefined){ U.uiScale=1; try{ var v=+localStorage.getItem('lb.uiScale'); if
 3060  uiScaleNext() [2]  ≈ var i=UI_STEPS.indexOf(uiScale()); U.uiScale=UI_STEPS[(i+1)%UI_STEPS.length];
 3062  fit() [3]  ≈ var a=el('app'), w=window.innerWidth, h=window.innerHeight, zmax=Math.min(w/1180,h/700),

 3067  ## LOOP
 3069  var MS  v4.31 (Nikita, 13.10, F-45: '4x too fast'): 1x 1.5 s, 2x 1.0 s, 4x 0.6 s, 10x 0.2 s a year
 3072  clockOn(from) [1]  v4.46: the run's clock (G.clock, see clockOut in core.js) — starts at the New Game press, saved with the run. 
 3073  clockTick(dt) [2]  ≈ var c=G&&G.clock; if(!c||G.over||document.hidden) return; dt=Math.min(dt,1000); c.ms+=dt;
 3076  m3frame(ts) [1]  v5.05: the 3D chart turns its spheres and sends its wave between the years, 20 a second; v5.07: at once when t
 3077  frame(ts) [24]  ≈ if(!U.last) U.last=ts;
 3102  tutMute() [1]  everything open, no beats, no Alexandra: the scenarios' hook and the menu's Test play
 3103  start(seed) [13]  a new game: the helper and the voices again (Test play muted only its own run)
```

## menu.js (399 строк)

```
    6  var LBMENU  LAST BERTH — the main menu and the start-up terminal. v4.40 (Nikita 23–24.10: design/menu-v1.html variant 5 — 
    7  var O  ≈ null, ROOT=null, UI=null, CV=null, GLX=null, OPEN=false, SEL=1, BUSY=false;
    8  T(k,p) [1]  ≈ return O.T(k,p) }
    9  snd() [1]  ≈ return !!(O&&O.sound()) }
   10  esc(s) [1]  ≈ return String(s).replace(/[&<>"]/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;',
   11  mark() [1]  ≈ return '<svg class="mmk" viewBox="0 0 120 120" aria-hidden="true"><use href="#i-markf"/></
   12  phone() [1]  ≈ return !!(ROOT&&ROOT.classList.contains('phone')) }

   14  ## THE SCENE: A FIELD OF HEX COLUMNS RUNNING AT THE CAMERA (WEBGL2), THE STARS OVER IT
   15  var PAL  ≈ {ink:'#F2F1EC',mid:'#9C9B95',dim:'#5E5D58',ppl:'#FFD23F',earth:'#4FA3FF',food:'#3DDC84',fu
   16  rgba(hex,a) [1]  ≈ var n=parseInt(hex.slice(1),16); return 'rgba('+(n>>16)+','+((n>>8)&255)+','+(n&255)+','+a
   17  rng(s) [1]  ≈ return function(){ s=(s*1664525+1013904223)%4294967296; return s/4294967296 } }
   18  hsh(n) [1]  ≈ n=Math.sin(n)*43758.5453; return n-Math.floor(n) }
   19  vn3(x,y,z) [4]  ≈ var xi=Math.floor(x), yi=Math.floor(y), zi=Math.floor(z), xf=x-xi, yf=y-yi, zf=z-zi, f=fun
   23  skyStars(c,w,h,t,st,yMax,n) [2]  ≈ if(st.reset||!st.sk||st.skn!==n){ var rg=rng(99); st.sk=[]; st.skn=n; for(var i=0;i<n;i++)
   25  fbm2(x,y,z) [1]  ≈ return (vn3(x,y,z)*.55+vn3(x*2.1+7.3,y*2.1+1.9,z*1.3)*.3+vn3(x*4.3+3.1,y*4.3+8.8,z*1.7)*.1
   27  hexGround(c,w,h,t,st,ph,mode) [18]  the same field flat, for a browser without WebGL2. hex ground in perspective: the world is a hexagonal field, 
   45  hexRelief2D(c,w,h,t,st,ph) [1]  ≈ hexGround(c,w,h,t,st,ph,'relief') }
   48  var PTR  the camera leans after the pointer; a new item flashes the field (PULSE)
   49  ptrMove(e) [1]  ≈ PTR.tx=(e.clientX/innerWidth-.5)*2; PTR.ty=(e.clientY/innerHeight-.5)*2 }
   50  ptrLoop() [1]  ≈ if(!OPEN) return; PTR.x+=(PTR.tx-PTR.x)*.05; PTR.y+=(PTR.ty-PTR.y)*.05; requestAnimationFr
   51  pulseAge() [1]  ≈ return (performance.now()-PULSE.at)/1000 }
   53  sceneStart(cv) [9]  the scene runs while its canvas is in the page and rests under the terminal; without WebGL2 the same field is 
   62  flatStart(cv,t0) [6]  ≈ var c2=document.createElement('canvas'); c2.className='mcv'; cv.parentNode.replaceChild(c2

   69  ## THE MENU: WHAT THE GAME CAN DO AT ITS START (CONTINUE THE AUTOSAVE, A NEW RUN, A SAVE FILE, LANGUAGE, SOUND)
   70  items() [6]  ≈ var s=O.save(); return [
   76  firstOn() [1]  ≈ var I=items(); for(var i=0;i<I.length;i++) if(!I[i].off) return i; return 0 }
   77  drawUI() [4]  ≈ if(!UI) return; var I=items(); if(I[SEL]&&I[SEL].off) SEL=firstOn();
   81  select(i) [1]  ≈ if(i===SEL) return; SEL=i; PULSE.at=performance.now(); UI.querySelectorAll('.mit').forEach
   82  act(i) [6]  v4.46: the run's clock starts at the press, the terminal included
   88  test() [1]  ≈ if(BUSY) return; diveThen(function(){ O.test(); fadeOut() }) }
   90  var NOTE  a word in the menu itself (a save that would not load): the game's toasts are under the menu
   91  note(txt) [1]  ≈ var m=UI&&UI.querySelector('.mmsg'); if(!m) return; m.textContent=txt; m.classList.add('on

   93  ## THE DIVE: THE CAMERA SPEEDS OVER THE FIELD, PAST ITS EDGE AND INTO SPACE; THEN BLACK
   94  var DIVE  ≈ {at:Infinity,back:-1e9}, DIVE_MS=4200;
   95  diveBack() [1]  ≈ DIVE.at=Infinity; DIVE.back=performance.now(); BUSY=false; ROOT.classList.remove('diving')
   96  diveThen(fn) [3]  ≈ if(BUSY) return; BUSY=true; if(!GLX){ fn(); return }
   99  smst(a,b,x) [1]  ≈ var t=Math.max(0,Math.min(1,(x-a)/(b-a))); return t*t*(3-2*t) }
  101  var HEX_VS  ≈ `#version 300 es
  130  var HEX_FS  ≈ `#version 300 es
  160  var SKY_VS  ≈ `#version 300 es
  162  var SKY_FS  ≈ `#version 300 es
  186  glProg(gl,vs,fs) [2]  ≈ function sh(t,s){ var o=gl.createShader(t); gl.shaderSource(o,s); gl.compileShader(o); if(
  188  hexMesh() [6]  ≈ var P=[], N=[], k, a0, a1, R=.94;
  196  hexScene(gl,ph) [17]  the scene; null when a shader does not compile (the flat field takes over)

  215  ## SOUND: THE MENU'S LOW DRONE (TICKS ON HOVER, A SOFT CHORD ON A CHOICE), DUCKED UNDER THE TERMINAL
  216  var MA  ≈ {c:null,m:null,duck:false};
  217  maSet() [1]  ≈ if(!MA.c) return; MA.m.gain.setTargetAtTime((snd()&&!MA.duck)?.5:0,MA.c.currentTime,.35) }
  218  maStart() [6]  ≈ if(MA.c||!snd()) return; try{ var c=new (window.AudioContext||window.webkitAudioContext)()
  224  maTone(f,dur,g,type,delay,slide) [1]  ≈ if(!MA.c||!snd()||MA.duck) return; var c=MA.c, t=c.currentTime+(delay||0), o=c.createOscil
  225  maClick(kind) [1]  ≈ if(kind==='hover'){ maTone(1180,.07,.05,'sine') } else if(kind==='select'){ maTone(70,.5,.
  226  maDuck(on) [1]  ≈ MA.duck=on; maSet() }
  227  maStop() [1]  ≈ var c=MA.c; MA.c=null; MA.duck=false; if(c){ try{ c.close() }catch(e){} } }
  230  auStart() [13]  the terminal's sound: a fan, a 50 Hz buzz, a whining disk; it rises while the machine works and calms as the s
  243  auLevel() [3]  ≈ var a=BT.au; if(!a) return; var t=a.c.currentTime, ns=BT.ns, w=BT.act;
  246  auClick(v) [1]  ≈ var a=BT.au; if(!a) return; var c=a.c, s=c.createBufferSource(), g=c.createGain(), t=c.cur
  247  auBeep(f,ms,vol) [1]  ≈ var a=BT.au; if(!a) return; var c=a.c, o=c.createOscillator(), g=c.createGain(), t=c.curre
  248  auTone(type,f0,f1,dur,g,delay) [3]  ≈ var a=BT.au; if(!a) return; var c=a.c, t=c.currentTime+(delay||0), o=c.createOscillator(),
  251  auNoise(f0,f1,dur,g,q,delay) [3]  ≈ var a=BT.au; if(!a) return; var c=a.c, t=c.currentTime+(delay||0), s=c.createBufferSource(
  254  auPad(type,f0,f1,dur,g,delay) [1]  ≈ var a=BT.au; if(!a) return; var c=a.c, t=c.currentTime+(delay||0), o=c.createOscillator(),
  255  auClickAt(v,delay) [1]  ≈ setTimeout(function(){ auClick(v) },delay*1000) }
  256  auWork(k,d) [8]  ≈ var i, notes;
  264  auLoc(k) [1]  ≈ if(k===1){ auNoise(250,1500,1.6,.06,.8); auPad('sine',150,300,1.8,.05); auTone('sine',880,
  265  auLine(cls,sp) [1]  ≈ if(!BT.au) return; if(cls==='f'){ auTone('sine',165,150,.16,.05); auTone('sine',110,110,.2
  266  auErr() [1]  ≈ auBeep(196,110,.035); setTimeout(function(){ auBeep(147,170,.035) },180) }
  267  auPost() [1]  ≈ auBeep(620,140,.03) }
  268  auSend() [1]  ≈ auClick(.03); auTone('triangle',392,392,.09,.05); auTone('triangle',587,587,.14,.05,.075) 
  269  auDegauss() [1]  ≈ auTone('sine',55,22,.7,.22); auNoise(100,900,.5,.09,.6) }
  270  auCalm() [1]  ≈ auTone('sine',220,220,2.6,.03,.1); auTone('sine',330,330,2.4,.022,.2); auTone('sine',440,4
  271  auStop() [1]  ≈ var a=BT.au; BT.au=null; if(!a) return; try{ a.m.gain.setTargetAtTime(0,a.c.currentTime,.2

  273  ## 
  278  var PRE  the run before the first question: l — a line (class, key), w — a pause, t — a working bar (key, ms), loc — th
  282  var SYS  the six systems, in order: their sound, the right verb (of four), how many lines the start-up prints
  283  sk(s,f,n) [1]  ≈ return 'tm_'+s.k+'_'+f+(n||'') }
  284  var NOISE  ≈ [1,.85,.66,.48,.32,.16,0], GLY='▒░▓█#@%&?/\\<>|01ΞΨ§¤µ¦ƒ';
  285  var PF  ≈ {def:{bp:350,wh:124,fan:.026},air:{bp:540,wh:150,fan:.05},hatch:{bp:150,wh:62,fan:.03},tap
  286  var BT  ≈ {pf:PF.def,timers:[],run:0,fin:null,ask:null,busy:false,box:null,q:null,ov:null,ns:1,act:f
  289  planetSVG() [11]  the panel on the right: the sector grid, the system with its lit orbit, the wireframe Earth
  300  locRows() [1]  ≈ return '<div class="loc"><div class="lr r1"><span>'+esc(T('tm_sector'))+'</span><b>00/AE</
  301  var BLIPS  ≈ [[-30,-25],[22,-38],[40,12],[-8,32],[-44,14],[10,-4]];
  302  addBlip(k) [1]  ≈ var g=BT.ov&&BT.ov.querySelector('.blips'), p=BLIPS[k-1]; if(!g||!p) return; g.insertAdjac
  303  trimBox() [1]  ≈ var box=BT.box; if(!box) return; while(box.scrollHeight>box.clientHeight+2&&box.children.l
  305  hudTick() [3]  the clock in the corner and the wait under the question
  308  glyph() [1]  ≈ return GLY.charAt((Math.random()*GLY.length)|0) }
  309  scrambleAll() [6]  ≈ var box=BT.box; if(!box) return; var ns=BT.ns+(BT.act?.45:0), k;
  315  setNoise(n) [1]  ≈ BT.ns=NOISE[Math.min(6,n)]; auLevel() }
  316  termClear() [1]  ≈ BT.run++; BT.timers.forEach(clearTimeout); BT.timers=[]; clearInterval(BT.tick); clearInte
  317  newLine(cls,text) [1]  ≈ var box=BT.box, d=document.createElement('div'); d.className='bl '+cls; d._t=text; d._typi
  318  btype(cls,text,done,sp) [4]  ≈ var d=newLine(cls,text), run=BT.run, i=0, tm, b=sp?sp*3.6:38;
  322  memtest(done) [4]  ≈ var d=newLine('',''), run=BT.run, n=0, tm, end=T('tm_mtEnd'); d._typing=true;
  326  think(label,ms,done,sig) [10]  ≈ if(sig) auWork(sig,ms/1000); var run=BT.run, th=newLine('tk',''), hx=newLine('hx',''), t0=
  336  seq(list,fn,done) [1]  ≈ var k=0; (function go(){ if(k>=list.length){ done(); return } var it=list[k++]; fn(it,go,k
  338  termAsk(s,next) [10]  one system asks for its verb: a wrong one is refused with the reason and asked again; the right one starts it
  348  termPlay() [16]  ≈ maDuck(true); ROOT.classList.remove('diving'); termClear();
  365  termEnd() [1]  the end of the terminal, by its last line, SKIP or Esc: the run begins, the black lifts off the map
  366  termKey(e) [3]  ≈ if(e.key==='Escape'){ termEnd(); return }

  370  ## OPEN, CLOSE, PRESSES
  371  onClick(e) [4]  ≈ if(!OPEN) return; e.stopPropagation(); var t=e.target; maStart();
  375  onOver(e) [1]  ≈ if(!OPEN||BUSY||BT.ov) return; var it=e.target.closest&&e.target.closest('.mit[data-i]'); 
  377  onKey(e) [8]  the keys belong to the menu while it is up: nothing reaches the game under it
  385  onResize() [1]  ≈ if(ROOT) ROOT.classList.toggle('phone',innerWidth<720) }
  386  onVis() [1]  ≈ [MA.c,BT.au&&BT.au.c].forEach(function(c){ if(!c) return; if(document.hidden) c.suspend();
  387  var WIRED  ≈ false;
  388  open(opts) [4]  ≈ O=opts; ROOT=document.getElementById('menu'); if(!ROOT) return; OPEN=true; BUSY=false; SEL
  393  close() [3]  gone at once (the scenarios' hook, a file loaded) or lifting off the map
  396  fadeOut() [1]  ≈ if(!OPEN) return; ROOT.classList.add('out'); setTimeout(close,650) }
```


// Inline patches over the CURRENT work/ (copied to a temp dir by build.js). Each anchor must occur exactly once.
const SEED="(function(){ var m=/[?&]seed=(\\d+)/.exec(location.search); return m?+m[1]:4 })()";

/* the mock's Beat 1 controller: mine first. Texts are inline here, English only (design mockup, not in the texts sheet). */
const MM=String.raw`
/* ===== MOCK: Beat 1 with a MINE as the first world (design/intro-mock-mine; Nikita 21.12.2026). State is read from the game, nothing is stored but timings. ===== */
var MM={mine:null,started:false,landed:false,done:false,t0:0,day0:0,sp0:0,flight:null,filler:!/[?&]filler=0/.test(location.search),fillT:0,log:[]};
window.LNMM=MM;
document.addEventListener('click',function(e){ var t=e.target; if(t&&t.closest&&t.closest('#ovl [data-act="who"]')) MM.shipTapped=true },true);   // the ship row was pressed (the panel pre-selects the only hull, so the choice itself is not a signal)
var MMX={need:"Earth's own mines are almost dry. We need a new one.", start:'Start from your first world.', ship:'This is our ship.', send:'Send it with the settlers.',
  time:'Start time here. Adjust speed also here.', filler:'Faster time, faster metal.', landed:'We landed. The ship flies home first.', home:'The ship is home. Open the mine.', line:'Put the ship on a line. It carries the metal home.',
  wait:'The mine works by itself. The ship brings the metal.', first:'First metal is home.'};
function mmBad(){ return 'A new hull costs '+HULLS[0].metal+' metal.' }
function mmWait(sub,bad,goal){ if(MM.waitSub!==sub){ MM.waitSub=sub; MM.fillT=Date.now()+3000 }   // a long wait: after 3 s the speed control blinks (unless ?filler=0)
  var f=MM.filler&&Date.now()>MM.fillT&&U.speed<4&&!halted();
  return {sub:sub,bad:bad,goal:goal,wait:true,at:f?'#top [data-act="spd"][data-v="4"]':null,fill:f} }
function mmEval(nc,tr){ var m=MM.mine||(MM.mine=imFarm()), bad=mmBad(), g='Settle a mine.';
  if(!nc&&!tr){
    if(U.win!==m) return {sub:'m1',bad:bad,goal:g,win:m,at:imW(m)};
    if(!MM.shipTapped) return {sub:'m2a',bad:bad,goal:g,win:m,at:'#ovl [data-act="who"]'};
    return {sub:'m2b',bad:bad,goal:g,win:m,at:'#ovl [data-act="send"]'} }
  if(!nc){
    if(U.paused) return {sub:'m3',bad:bad,goal:'Start time.',at:'#top .spd'};
    return mmWait('m4',bad,'Wait for the ship.') }
  if(!onLine(G,m).length){
    if(!freeHullAtPier()) return mmWait('m5w',bad,'Wait for the ship to come home.');
    if(U.win!==m) return {sub:'m5a',bad:bad,goal:'Open the mine.',win:m,at:imW(m)};
    return {sub:'m5b',bad:bad,goal:'Put the ship on a line.',win:m,at:'#ovl [data-act="assign"]'} }
  return mmWait('m6',bad,'Wait for the first metal.') }
function mmTick(){ var tr=imTransit(), nc=reach(G), now=Date.now();
  if(tr&&!U.paused&&!MM.started){ MM.started=true; MM.t0=now; MM.day0=G.day; MM.sp0=U.speed; if(U.win){ U.win=null; draw() } }   // time is started: the world window closes, the ship leaves
  if(nc>0&&!MM.landed){ MM.landed=true; MM.flight={ms:now-MM.t0,days:G.day-MM.day0,speed:U.speed}; tutOpen(['metal']) }
  if(MM.landed&&!MM.lineShut&&MM.mine&&onLine(G,MM.mine).length&&U.win===MM.mine){ MM.lineShut=true; U.win=null; draw() }   // the ship is on its line: the mine's window closes and time runs on
  if(G.delivered.metal>0&&!MM.done){ MM.done=true; U.paused=true; mmEnd() } }
function mmEnd(){ var e=document.getElementById('mmEnd'); if(!e){ e=document.createElement('div'); e.id='mmEnd'; document.body.appendChild(e) }
  e.innerHTML='<div class="mmc"><small>MOCKUP</small><b>Beat 1 done</b><span>First metal delivered to Earth. Metal in store: '+Math.round(G.earth.metal)+'.</span></div>'; e.className='on' }
function mmSeeded(k,fn){ return fn }
(function(){ EXP.length=0; var N=function(o){ EXP.push(o) }, free=function(){ return reach(G)===0&&!imTransit() };
 N({k:'need',pose:'talk',hold:4.5,when:function(){ return IM.beat===1&&free()&&U.win!==MM.mine },sel:function(){ return null },text:function(){ return MMX.need },end:function(){ return U.win===MM.mine||!free() }});
 N({k:'start',pose:'smile',hold:30,when:function(){ return IM.beat===1&&free()&&U.win!==MM.mine&&!!AX.heard.need },sel:function(){ return null },text:function(){ return MMX.start },end:function(){ return U.win===MM.mine||!free() }});
 N({k:'ship',pose:'talk',click:true,when:function(){ return IM.beat===1&&free()&&U.win===MM.mine&&!MM.shipTapped&&!!document.querySelector('#ovl [data-act="who"]') },sel:function(){ return null },text:function(){ return MMX.ship },end:function(){ return !!MM.shipTapped||!free() }});
 N({k:'send',pose:'talk',click:true,when:function(){ return IM.beat===1&&free()&&U.win===MM.mine&&!!MM.shipTapped&&!!document.querySelector('#ovl [data-act="send"]') },sel:function(){ return null },text:function(){ return MMX.send },end:function(){ return !free() }});
 N({k:'time',pose:'smile',click:true,hold:30,when:function(){ return IM.beat===1&&reach(G)===0&&imTransit()&&U.paused&&!MM.started },sel:function(){ return null },text:function(){ return MMX.time },end:function(){ return MM.started||!U.paused }});
 N({k:'filler',pose:'happy',click:true,hold:8,when:function(){ return IM.beat===1&&MM.filler&&MM.started&&reach(G)===0&&imTransit()&&MM.waitSub==='m4'&&Date.now()>MM.fillT&&U.speed<4 },sel:function(){ return null },text:function(){ return MMX.filler },end:function(){ return U.speed>=4||reach(G)>0 }});
 N({k:'landed',pose:'happy',click:true,hold:8,when:function(){ return IM.beat===1&&MM.landed&&!freeHullAtPier()&&!onLine(G,MM.mine).length },sel:function(){ return null },text:function(){ return MMX.landed },end:function(){ return freeHullAtPier() }});
 N({k:'home',pose:'happy',click:true,hold:30,when:function(){ return IM.beat===1&&MM.landed&&freeHullAtPier()&&U.win!==MM.mine&&!onLine(G,MM.mine).length },sel:function(){ return null },text:function(){ return MMX.home },end:function(){ return U.win===MM.mine||onLine(G,MM.mine).length>0 }});
 N({k:'line',pose:'talk',click:true,hold:30,when:function(){ return IM.beat===1&&MM.landed&&U.win===MM.mine&&!onLine(G,MM.mine).length&&!!document.querySelector('#ovl [data-act="assign"]') },sel:function(){ return null },text:function(){ return MMX.line },end:function(){ return onLine(G,MM.mine).length>0||U.win!==MM.mine }});
 N({k:'wait',pose:'smile',click:true,hold:9,when:function(){ return IM.beat===1&&MM.landed&&onLine(G,MM.mine).length>0&&G.delivered.metal<=0 },sel:function(){ return null },text:function(){ return MMX.wait },end:function(){ return G.delivered.metal>0 }});
})();
`;

module.exports={
 'core.js':[   // Godot spec 21-22.12 (Nikita): start metal 70, Earth's own metal 1.6, no second-hull gift
  ['earth:{metal:430,','earth:{metal:70,'],
  ['EARTH_METAL:3.2,','EARTH_METAL:1.6,'],
  ['function hull2Gift(G){','function hull2Gift(G){ return null;']
 ],
 'ui.js':[
  ["ends=fc?'<em>'","ends=false&&fc?'<em>'"],   // no ENDS sign on rations (Nikita 21.12: 'delete this sign')
  ['function can(k){ return','function can(k){ if(k===\'yard\'&&typeof MM!==\'undefined\'&&MM) return !!MM.done; return'],   // Yard closed until the mine guide is done (intro only)
  ['G=newGame(seed||undefined); tutNew();','G=newGame(seed||'+SEED+'); tutNew();'],
  // the first world is the nearest free MINE (was: farm); the beat-1 send guard follows (imOkFarm)
  ["function imFarms(){ return ringFree(0,'farm') }","function imFarms(){ return ringFree(0,'mine') }"],
  ["!!(q&&q.kind==='farm') }","!!(q&&q.kind==='mine') }"],
  // the game stays paused until the player starts time (was: the clock ran by itself after the terminal)
  ['if(!IM.started&&!U.menu){ IM.started=true; U.paused=false }','if(!IM.started&&!U.menu){ IM.started=true; U.paused=true }'],
  ['  expTry(); alexWatch(); G.safe=true }','  mmTick(); expTry(); alexWatch(); G.safe=true }'],
  ['  if(IM.beat===1){\n    if(!nc&&!tr){ pf=imFarm();','  if(IM.beat===1){ return mmEval(nc,tr);\n    if(!nc&&!tr){ pf=imFarm();'],
  ['function imTarget(ev){ if(ev.wait)','function imTarget(ev){ if(IM.beat===1) return ev.at||null; if(ev.wait)'],
  ['var IM_HOW1_S=12; ','var IM_HOW1_S=1e9; '],
  ['var ALEX_EXPLAIN_S=20, EXP_GAP_S=10,','var ALEX_EXPLAIN_S=20, EXP_GAP_S=0,'],
  ['function alexWatch(){ if(!axLive()||U.menu) return;','function alexWatch(){ return; if(!axLive()||U.menu) return;'],
  ['||AX.muse>=3||','||AX.muse>=0||'],
  ["alexSay(e.k,e.text?e.text():T('ax_x_'+e.k),e.pose,1,{exp:true,","alexSay(e.k,e.text?e.text():T('ax_x_'+e.k),e.pose,1,{holdS:e.hold,exp:true,"],
  ['/* her explanations: the first contact decides;',MM+'\n/* her explanations: the first contact decides;'],
 ],
 'web/ui.css':[],
 'web/shell.html':[
  ['<div id="imRing"></div>','<div id="imRing"></div><div id="mmTag">MOCKUP · mine-first Beat 1 · not the game</div><style>#mmTag{position:fixed;right:6px;bottom:6px;z-index:90;padding:3px 8px;background:#000;border:1px solid var(--ppl);color:var(--ppl);font:600 10px var(--h);letter-spacing:.14em;text-transform:uppercase;pointer-events:none}#mmEnd{display:none;position:fixed;inset:0;z-index:95;background:rgba(0,0,0,.78);align-items:center;justify-content:center}#mmEnd.on{display:flex}#mmEnd .mmc{background:#141417;border:1px solid var(--ppl);border-left:3px solid var(--ppl);padding:26px 40px;text-align:center;max-width:420px}#mmEnd small{display:block;font:600 10px var(--h);letter-spacing:.2em;color:var(--ppl);margin-bottom:10px}#mmEnd b{display:block;font:600 26px var(--h);letter-spacing:.08em;text-transform:uppercase;color:#fff}#mmEnd span{display:block;margin-top:10px;font:400 14px var(--h);color:var(--mid)}</style>']]};

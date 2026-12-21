/* LAST BERTH — interface layer. Depends on core.js globals.
   v4.35 (Nikita, 14–16.10: «начинаем полный перенос на новый интерфейс»): the layout of design/ui-v7.html — the map is the
   main screen; six tabs on the left (Earth · Worlds · Tech · Yard · Fleet · Ark), each closed by its own button; a world
   window in the middle, closed by a press beside it, ‹ › to the next world; the strip of resources on top. Earth, the Yard
   and the Ark stop the clock while they are open. Hulls are put on lines by hand only (core v4.34). The prologue is gone:
   the interface opens with everything unlocked; U.tut / can(key) is where the tutorial module plugs in (BRIEF, «Обучение»).
   v4.36 (Nikita 16.10: «модуль tut с Александрой, нарратив и кадры вступления по ui-v7»): the tutorial and the story — see «the
   tutorial and the story» below; a new game opens step by step with the helper, unless the player skipped her. */
(function(){
"use strict";

/* ---------- texts ----------
   v3.6.2 (Nikita, 23.09: "таблица в гугле, в которую будешь грузить все диалоги и реплики"):
   every string the player reads lives in the Google Sheet "LAST BERTH — тексты игры".
   The build bakes it into <script id="lb-texts">; the Earth tab can pull a fresh copy from the
   published CSV when the build carries its link. Code never holds a sentence again. */
var L,LOG,MSG,DEP,GUIDE,VOICE;
var TXT={src:'baked',n:0,at:null};
var TXT_EL=document.getElementById('lb-texts');
var TXT_BAKED=JSON.parse(TXT_EL.textContent);
var TXT_URL=TXT_EL.getAttribute('data-url')||'';
function applyTexts(rows,src){
  var T2={UI:{en:{},ru:{}},LOG:{en:{},ru:{}},MSG:{en:{},ru:{}},RES:{en:{},ru:{}},VOICE:{en:{},ru:{}}};
  var G2={en:[],ru:[]}, n=0;
  rows.forEach(function(r){
    var t=r[0], k=r[1], v={en:r[2],ru:r[3]};
    if(t==='GUIDE'){
      var m=/^p(\d+)\.(title|kicker|b(\d+))$/.exec(k); if(!m) return;
      ['en','ru'].forEach(function(lg){ if(!v[lg]) return;
        var pg=G2[lg][+m[1]-1]=G2[lg][+m[1]-1]||{t:'',k:'',b:[]};
        if(m[2]==='title') pg.t=v[lg]; else if(m[2]==='kicker') pg.k=v[lg]; else pg.b[+m[3]-1]=v[lg]; });
      n++; return;
    }
    if(!T2[t]) return;
    if(v.en) T2[t].en[k]=v.en;
    if(v.ru) T2[t].ru[k]=v.ru;
    n++;
  });
  for(var t in T2){ for(var k in T2[t].en) if(T2[t].ru[k]===undefined) T2[t].ru[k]=T2[t].en[k] }
  function pages(a){ return a.filter(Boolean).map(function(p){ return {t:p.t,k:p.k,b:p.b.filter(function(x){return x!==undefined})} }) }
  L=T2.UI; LOG=T2.LOG; MSG=T2.MSG; DEP=T2.RES; VOICE=T2.VOICE;
  GUIDE={en:pages(G2.en), ru:pages(G2.ru)};
  if(!GUIDE.ru.length) GUIDE.ru=GUIDE.en;
  TXT={src:src, n:n, at:new Date()};
}
applyTexts(TXT_BAKED,'baked');
/* RFC 4180 CSV, enough for a Google Sheets export: quoted cells, doubled quotes, newlines in cells */
function parseCSV(txt){
  var out=[], row=[], cell='', q=false, i=0, c;
  txt=txt.replace(/^﻿/,'');
  for(;i<txt.length;i++){ c=txt[i];
    if(q){ if(c==='"'){ if(txt[i+1]==='"'){ cell+='"'; i++ } else q=false } else cell+=c; continue }
    if(c==='"') q=true;
    else if(c===','){ row.push(cell); cell='' }
    else if(c==='\n'||c==='\r'){ if(c==='\r'&&txt[i+1]==='\n') i++; row.push(cell); out.push(row); row=[]; cell='' }
    else cell+=c;
  }
  if(cell!==''||row.length){ row.push(cell); out.push(row) }
  return out;
}
/* Google publishes TSV as plain tab-separated lines (no quoting) — the link Nikita shared is ?output=tsv */
function parseTSV(txt){ return txt.replace(/^\ufeff/,'').split(/\r?\n/).filter(function(l){return l.length}).map(function(l){return l.split('\t')}) }
function sheetRows(txt){
  var first=txt.split(/\r?\n/,1)[0]||'';
  var a=first.indexOf('\t')>=0?parseTSV(txt):parseCSV(txt); if(!a.length) return [];
  var h=a[0].map(function(x){return x.trim().toLowerCase()}), ix={};
  ['table','key','en','ru','status'].forEach(function(c){ ix[c]=h.indexOf(c) });
  if(ix.table<0||ix.key<0||ix.en<0) return [];
  var ph=function(s){ return (String(s||'').match(/\{\w+\}/g)||[]).sort().join() };
  var base={}; TXT_BAKED.forEach(function(r){ base[r[0]+'.'+r[1]]=r });
  return a.slice(1).filter(function(r){ var st=ix.status>=0?(r[ix.status]||'').trim():'live'; return r[ix.key]&&(st===''||st==='live') })
    .map(function(r){ var row=[r[ix.table].trim(),r[ix.key].trim(),r[ix.en]||'',ix.ru>=0?(r[ix.ru]||''):''], b=base[row[0]+'.'+row[1]];
      // a cell that lost or gained a placeholder would print {n} to the player: keep the built-in one
      if(b){ if(row[2]&&ph(row[2])!==ph(b[2])) row[2]=''; if(row[3]&&ph(row[3])!==ph(b[3])) row[3]='' }
      return row });
}
function reloadTexts(){
  if(!TXT_URL){ say('textsNoUrl'); return }
  var done=false, timer=setTimeout(function(){ if(!done){ done=true; say('textsFail') } },8000);
  fetch(TXT_URL+(TXT_URL.indexOf('?')<0?'?':'&')+'t='+Date.now(),{cache:'no-store'})
    .then(function(r){ if(!r.ok) throw new Error(r.status); return r.text() })
    .then(function(txt){ if(done) return; done=true; clearTimeout(timer);
      var rows=sheetRows(txt); if(!rows.length) throw new Error('empty');
      applyTexts(TXT_BAKED.concat(rows),'sheet'); TXT.n=rows.length; draw(); say('textsOk') })
    .catch(function(){ if(done) return; done=true; clearTimeout(timer); say('textsFail') });
}
function textsVisible(){ return !!TXT_URL || /[?&]dev\b/.test(location.search) }


var TONE={ring_tremor:'bd',ark_gift:'gd',night_known:'bd',door_opened:'bd',ring_dark:'bd',ring_dark_near:'bd',world_dark:'bd',voice:'vo',shift:'ch',first_landfall:'ch',epitaph:'ch',old_night:'ch',left_early:'ch',ark_basic:'ch',ark_sailed:'ch',ark_woke:'ch',ark_grounded:'ch',ark_noconvoy:'ch',ark_drive:'gd',desk_silent:'ch',night_dated:'bd',night_near:'bd',mutiny_warn:'bd',world_cut:'bd',food_horizon:'bd',ark_block:'gd',crash:'bd',reassigned:'hi',surveyed:'gd',drive_mark:'gd',earth_dead:'bd',colony_founded:'gd',delivered:'gd',awaiting:'hi',quota_ok:'gd',relay_up:'gd',ship_returns:'gd',search_found:'gd',punitive_ok:'gd',hyper:'gd',relief_done:'gd',evacuated:'hi',
 quota_miss:'bd',ship_missing:'bd',colony_failed:'bd',ship_written_off:'bd',depleted:'hi',works_idle:'hi',starved:'bd',earth_short:'bd',ev_rich:'gd',ev_seam:'gd',ev_short:'bd',mutiny:'bd',ev_wreck:'bd',ev_disaster:'bd',doomsday:'ch',dropped:'dim',drive_started:'gd',hub_lost:'bd',fragment:'hi',order_sent:'hi'};

var KIND={mine:'kMine',farm:'kFarm',well:'kWell',works:'kWorks'};
var RES=['metal','food','fuel','parts','people'];
/* v3.7 (Nikita, 23.09): a world is drawn in the colour of what it gives — the same colour its resource has everywhere else */
var C={metal:'#C9CFD6',food:'#3DDC84',fuel:'#FF8A1F',parts:'#5B82F0',people:'#FFD23F',red:'#FF2A1A',ark:'#B48CFF',earth:'#4FA3FF',ink:'#F2F1EC',mid:'#9C9B95',dim:'#5E5D58',bg:'#0B0B0C'};
var KCOL={mine:C.metal,farm:C.food,well:C.fuel,works:C.parts};   // v5.04 (Nikita 06.11, 3D-map drafts): parts are blue (#5B82F0, the gear), metal stays light grey — a works and a mine were the same white
/* v4.35 (Nikita 15.10, design/ships-v3 option B): hulls are the game's silhouettes, filled with the colour of their class */
var CLSCOL={courier:'#45D4E8',hauler:'#FF6FB5',freighter:'#F2F1EC'};
var EVCOL={fold:'91,192,235',storm:'255,138,31'};

/* ---------- icons (design/icons-v1.html, accepted 14.10) ---------- */
var ST='fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"', FL='fill="currentColor"';
function gp(d,x){ return '<path d="'+d+'" '+(x||'')+' '+ST+'/>' }
function fp(d,x){ return '<path d="'+d+'" '+(x||'')+' '+FL+'/>' }
var I={
 hold:gp('M3 7 H21 V17 H3 Z')+gp('M7.5 7 V17 M12 7 V17 M16.5 7 V17'),
 speed:gp('M4 17 A8 8 0 1 1 20 17')+gp('M12 16 L16 10'),
 range:gp('M12 12 m-2 0 a2 2 0 1 0 4 0 a2 2 0 1 0 -4 0')+gp('M12 12 m-6 0 a6 6 0 1 0 12 0 a6 6 0 1 0 -12 0','stroke-dasharray="2.5 2"')+gp('M12 12 m-10 0 a10 10 0 1 0 20 0 a10 10 0 1 0 -20 0','stroke-dasharray="1.5 2.5" opacity=".6"'),
 lift:gp('M6 3 H18 M6 21 H18 M7 3 C7 9 17 9 17 12 C17 15 7 15 7 21 M17 3 C17 9 7 9 7 12')+fp('M9 19 L12 16 L15 19 Z'),
 night:gp('M12 12 m-8.5 0 a8.5 8.5 0 1 0 17 0 a8.5 8.5 0 1 0 -17 0')+fp('M12 12 m-3 0 a3 3 0 1 0 6 0 a3 3 0 1 0 -6 0'),   // v5.51: the ark program's sign (a ring and its centre) — was a moon
 ark:fp('M2 12 L7 7 H18 L22 12 L18 17 H7 Z')+gp('M10 7 V17 M14 7 V17','stroke="#0B0B0C"'),
 drive:fp('M3 8 H11 V16 H3 Z')+fp('M11 8 L16 5 V19 L11 16 Z')+gp('M18 8 H22 M18 12 H23 M18 16 H22'),
 mine:gp('M5 19 L15 9')+gp('M9 5 C13 3 18 5 20 10 C16 8 13 7 9 5 Z')+fp('M3 20 H9 V22 H3 Z'),
 well:gp('M8 21 L12 4 L16 21 M9.5 15 H14.5 M10.5 10 H13.5')+fp('M12 4 L15 7 H9 Z')+gp('M4 21 H20'),
 farm:gp('M12 21 V6')+fp('M12 6 C9 6 8 3 8 2 C10 2 12 3 12 6 Z M12 10 C9 10 7.5 7.5 7.5 6 C10 6 12 7.5 12 10 Z M12 10 C15 10 16.5 7.5 16.5 6 C14 6 12 7.5 12 10 Z M12 14 C9 14 7.5 11.5 7.5 10 C10 10 12 11.5 12 14 Z M12 14 C15 14 16.5 11.5 16.5 10 C14 10 12 11.5 12 14 Z'),
 works:gp('M12 12 m-3.5 0 a3.5 3.5 0 1 0 7 0 a3.5 3.5 0 1 0 -7 0')+gp('M12 2.5 V5.5 M12 18.5 V21.5 M2.5 12 H5.5 M18.5 12 H21.5 M5.3 5.3 L7.4 7.4 M16.6 16.6 L18.7 18.7 M5.3 18.7 L7.4 16.6 M16.6 7.4 L18.7 5.3','stroke-width="2.6"'),
 free:gp('M12 12 m-7 0 a7 7 0 1 0 14 0 a7 7 0 1 0 -14 0','stroke-dasharray="3 2.5"')+gp('M12 9 V15 M9 12 H15'),
 workedout:gp('M3 19 H21')+gp('M6 19 L12 11 L18 19','stroke-dasharray="2.5 2"')+gp('M5 5 L19 17','stroke="#FF2A1A"'),
 cutoff:gp('M6 3 H18 M6 21 H18 M7 3 C7 9 17 9 17 12 C17 15 7 15 7 21 M17 3 C17 9 7 9 7 12')+gp('M3 3 L21 21','stroke="#FF2A1A" stroke-width="2.4"'),
 starving:fp('M12 21 C5 18 4 12 6 7 C8 4 11 3 12 3 C13 3 16 4 18 7 C20 12 19 18 12 21 Z','opacity=".9"')+gp('M4 20 L20 4','stroke="#0B0B0C" stroke-width="4"')+gp('M4 20 L20 4','stroke="#FF2A1A" stroke-width="2.2"'),
 settlers:fp('M7 4 m-2.5 0 a2.5 2.5 0 1 0 5 0 a2.5 2.5 0 1 0 -5 0')+fp('M2.5 14 C2.5 9.5 11.5 9.5 11.5 14 Z')+gp('M13 17 H21 M18 14 L21 17 L18 20'),
 evac:fp('M12 5 m-2.5 0 a2.5 2.5 0 1 0 5 0 a2.5 2.5 0 1 0 -5 0')+fp('M7.5 15 C7.5 10.5 16.5 10.5 16.5 15 Z')+gp('M12 23 V17.5 M9 20 L12 17 L15 20'),
 fold:gp('M2 12 H9 M6 9 L9 12 L6 15 M22 12 H15 M18 9 L15 12 L18 15'),
 stretch:gp('M9 12 H2 M5 9 L2 12 L5 15 M15 12 H22 M19 9 L22 12 L19 15'),
 storm:fp('M13 2 L5 13 H11 L9 22 L19 9 H13 L15 2 Z'),
 ring:gp('M3 21 A18 18 0 0 1 21 3','stroke-dasharray="3 2.5"')+gp('M3 21 A12 12 0 0 1 15 9')+gp('M15 17 H21 M18 14 V20'),
 loading:gp('M4 12 H20 V20 H4 Z')+gp('M12 2 V10 M9 7 L12 10 L15 7'),
 unloading:gp('M4 12 H20 V20 H4 Z')+gp('M12 10 V2 M9 5 L12 2 L15 5'),
 toEarth:fp('M18 12 m-3.5 0 a3.5 3.5 0 1 0 7 0 a3.5 3.5 0 1 0 -7 0')+gp('M2 12 H11 M8 9 L11 12 L8 15'),
 toWorld:fp('M19 8.5 L22.5 12 L19 15.5 L15.5 12 Z')+gp('M2 12 H11 M8 9 L11 12 L8 15'),
 pier:gp('M12 4 V21 M7 8 H17 M4 15 C4 19 8 21 12 21 C16 21 20 19 20 15')+gp('M12 4 m-2 0 a2 2 0 1 0 4 0'),
 overdue:gp('M12 13 m-8 0 a8 8 0 1 0 16 0 a8 8 0 1 0 -16 0')+gp('M12 8 V13.5')+fp('M11 16 H13 V18 H11 Z')+gp('M9 2 H15'),
 mutiny:fp('M8 4 m-2.5 0 a2.5 2.5 0 1 0 5 0 a2.5 2.5 0 1 0 -5 0')+fp('M3.5 14 C3.5 9.5 12.5 9.5 12.5 14 Z')+gp('M15 6 L21 12 M21 6 L15 12','stroke="#FF2A1A" stroke-width="2.4"')+gp('M3 19 H13'),
 reserve:fp('M2 13 L6 9 H15 L18 13 L15 17 H6 Z')+gp('M18 4 V10 M15.5 4 H20.5','stroke-width="2.2"'),
 kit:gp('M3 8 H21 V20 H3 Z')+gp('M12 14 m-2.5 0 a2.5 2.5 0 1 0 5 0 a2.5 2.5 0 1 0 -5 0')+gp('M12 9.5 V11 M12 17 V18.5 M7.5 14 H9 M15 14 H16.5'),
 movesTo:gp('M4 18 V12 C4 8 7 6 11 6 H19 M16 3 L19 6 L16 9'),
 assign:fp('M2 12 L6 8 H13 L16 12 L13 16 H6 Z')+gp('M18 12 H23 M20.5 9.5 V14.5'),
 move:gp('M3 8 H19 M16 5 L19 8 L16 11 M21 16 H5 M8 13 L5 16 L8 19'),
 takeoff:fp('M2 12 L6 8 H13 L16 12 L13 16 H6 Z')+gp('M18 12 H23'),
 scrap:fp('M2 12 L6 8 H10 L11.5 10 L10 12 L11.5 14 L10 16 H6 Z')+fp('M13 9 H16 L20 12 L16 15 H13 L14.5 13 L13 12 L14.5 11 Z','transform="translate(2 1)"'),
 upgrade:gp('M10 13 m-3 0 a3 3 0 1 0 6 0 a3 3 0 1 0 -6 0')+gp('M10 5 V7.5 M10 18.5 V21 M2 13 H4.5 M15.5 13 H18','stroke-width="2.4"')+gp('M19 9 V2 M16 5 L19 2 L22 5'),
 survey:gp('M3 21 A18 18 0 0 1 21 3')+gp('M3 21 L16 8','stroke-width="2.4"')+fp('M17 15 m-2 0 a2 2 0 1 0 4 0 a2 2 0 1 0 -4 0'),
 send:fp('M6 4 m-2.5 0 a2.5 2.5 0 1 0 5 0 a2.5 2.5 0 1 0 -5 0')+fp('M1.5 14 C1.5 9.5 10.5 9.5 10.5 14 Z')+fp('M13 12 L17 9 H21 L23 12 L21 15 H17 Z'),
 dock:gp('M4 4 V20 H20 V4')+fp('M12 5 L17 16 H7 Z'),   // v5.29: a hull standing in a dock (design/start/rewards.html)
 hub:gp('M12 2.5 L20.2 7.25 V16.75 L12 21.5 L3.8 16.75 V7.25 Z')+fp('M12 12 m-3 0 a3 3 0 1 0 6 0 a3 3 0 1 0 -6 0'),
 tEarth:fp('M12 12 m-9 0 a9 9 0 1 0 18 0 a9 9 0 1 0 -18 0')+gp('M3 12 H21 M12 3 C8 7 8 17 12 21 C16 17 16 7 12 3','stroke="#0B0B0C" stroke-width="1.4"'),
 tWorlds:gp('M12 12 m-9 0 a9 9 0 1 0 18 0 a9 9 0 1 0 -18 0','stroke-dasharray="2 2.5"')+fp('M12 12 m-2.5 0 a2.5 2.5 0 1 0 5 0 a2.5 2.5 0 1 0 -5 0')+fp('M18.4 5.6 m-2 0 a2 2 0 1 0 4 0 a2 2 0 1 0 -4 0 M4 16 H8 V20 H4 Z'),
 tFleet:fp('M2 7 L5 4 H12 L14 7 L12 10 H5 Z M8 14 L11 11 H18 L20 14 L18 17 H11 Z M3 20 L5 18 H9 L10 20 L9 22 H5 Z'),
 tTech:gp('M5 12 L12 6 L19 12 M5 18 L12 12 L19 18','stroke-width="2.2"')+gp('M5 6 H19','opacity=".5"'),
 warn:fp('M12 3 L22 20 H2 Z')+gp('M12 9 V14 M12 16.5 V17','stroke="#0B0B0C" stroke-width="2.2"'),
 metalA:fp('M3 18 H21 L18 9 H6 Z')+fp('M7 8 H17 L16 5 H8 Z','opacity=".55"'),
 foodA:gp('M12 22 V8')+fp('M12 8 C10 8 9.5 5 12 2 C14.5 5 14 8 12 8 Z M12 12.5 C9 12.5 7 10.5 7 8.5 C10 8.5 12 10 12 12.5 Z M12 12.5 C15 12.5 17 10.5 17 8.5 C14 8.5 12 10 12 12.5 Z M12 17 C9 17 7 15 7 13 C10 13 12 14.5 12 17 Z M12 17 C15 17 17 15 17 13 C14 13 12 14.5 12 17 Z'),
 fuelA:fp('M12 2 C17 9 19 12.5 19 15 A7 7 0 0 1 5 15 C5 12.5 7 9 12 2 Z'),
 partsA:fp('M12 2 L20.5 7 V17 L12 22 L3.5 17 V7 Z')+fp('M12 12 m-3.5 0 a3.5 3.5 0 1 0 7 0 a3.5 3.5 0 1 0 -7 0','fill="#0B0B0C"'),
 peopleA:fp('M12 6 m-3.5 0 a3.5 3.5 0 1 0 7 0 a3.5 3.5 0 1 0 -7 0')+fp('M4 21 C4 13 20 13 20 21 Z'),
 menu:gp('M4 7 H20 M4 12 H20 M4 17 H20')
};
I.build=gp('M3 3 H21 V21 H3 Z','opacity=".45"')+gp('M3 9 H21 M3 15 H21 M9 3 V21 M15 3 V21','opacity=".25" stroke-width="1"')+gp('M5 13 L7.5 10 H15 L18.5 13 L16 16 H7.5 Z');
I.tYard=I.build;
/* the PATH screen (design/moments-mock r4, G2c): the branching way, and the expansion ship once she is opened */
I.tPath=gp('M12 3 V21 M12 9 H18 M12 15 H6')+fp('M12 3 m-2.6 0 a2.6 2.6 0 1 0 5.2 0 a2.6 2.6 0 1 0 -5.2 0 M18 9 m-2.4 0 a2.4 2.4 0 1 0 4.8 0 a2.4 2.4 0 1 0 -4.8 0 M6 15 m-2.4 0 a2.4 2.4 0 1 0 4.8 0 a2.4 2.4 0 1 0 -4.8 0 M12 21 m-2.6 0 a2.6 2.6 0 1 0 5.2 0 a2.6 2.6 0 1 0 -5.2 0');
I.tShip=gp('M12 2 L20.5 7 V17 L12 22 L3.5 17 V7 Z')+fp('M12 7.5 L16 9.8 V14.2 L12 16.5 L8 14.2 V9.8 Z');
I.paHull=fp('M2 12 L7 7 H18 L22 12 L18 17 H7 Z');   // a ship as a gift
function ic(k,sz,col){ sz=sz||16; return '<svg class="ic" viewBox="0 0 24 24" width="'+sz+'" height="'+sz+'"'+(col?' style="color:'+col+'"':'')+' aria-hidden="true">'+(I[k]||'')+'</svg>' }
var RESI={metal:'metalA',food:'foodA',fuel:'fuelA',parts:'partsA',people:'peopleA'};
function resIc(k,sz){ return ic(RESI[k],sz||14,C[k]) }
function shipIc(cls,sz){ sz=sz||34; return '<svg class="gi" viewBox="0 0 64 40" width="'+sz+'" height="'+(sz*40/64).toFixed(1)+'" style="color:'+CLSCOL[cls]+'" aria-hidden="true"><use href="#i-'+cls+'"/></svg>' }
var WMARK={mine:'<circle r="6"/>',farm:'<rect x="-5.5" y="-5.5" width="11" height="11"/>',well:'<path d="M0-7L7 0L0 7L-7 0Z"/>',works:'<path d="M0-7L7 5.5H-7Z"/>'};
function wmark(kind,on,sz){ sz=sz||14; var m=WMARK[kind].replace('/>',on?' fill="currentColor"/>':' fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="2.5 2"/>');
  return '<svg viewBox="-9 -9 18 18" width="'+sz+'" height="'+sz+'" style="color:'+(on?KCOL[kind]:C.mid)+';flex:none" aria-hidden="true">'+m+'</svg>' }

/* ---------- state ---------- */
/* U.tut / can(key): the tutorial decides what the player may see; with its lock off everything is open.
   A resource is opened in the core (openRes) the moment the interface shows it — so the tutorial controls Earth's burn. */
var U={tut:tutBlank(), hist:[], wtab:'world', ttab:'over', lang:'en', langPicked:false, menu:false, speed:2, paused:false, acc:0, last:0, ff:false,
  tab:null, win:null, pop:null, filter:'all', addTab:'free', who:{}, scrapArm:null, focus:null, notes:[], ovlOff:false};
var G=null;
function can(k){ return !U.tut.lock||!!U.tut.open[k] }
function T(k,p){ var s=(L[U.lang][k]!==undefined?L[U.lang][k]:k); return fill(s,p) }
var YRS={en:['year','years','years'],ru:['год','года','лет']};
function yrs(n){ n=Math.abs(Math.round(+n||0)); var a=YRS[U.lang]||YRS.en;
  if(U.lang==='ru'){ var m=n%10, h=n%100; if(h>=11&&h<=14) return a[2]; if(m===1) return a[0]; if(m>=2&&m<=4) return a[1]; return a[2] }
  return n===1?a[0]:a[1] }
function fill(s,p){ if(!p) return s; return String(s).replace(/\{(\w+)\}/g,function(_,k){
  if(k==='yr') return yrs(p.n); if(k==='yrt') return yrs(p.t); if(k==='yrl') return yrs(p.l); if(k==='yrd') return yrs(p.d);
  return p[k]!==undefined?p[k]:'{'+k+'}' }) }
function el(id){ return document.getElementById(id) }
/* v4.8 (Nikita, 27.09: 'игра подтормаживает'): a panel is only rewritten when its markup changed */
var HTMLCACHE={};
/* v4.35 (reviewer): a panel rewritten on every tick kept losing its scroll — the scroll of its lists is carried over while it shows the same thing (key) */
function setHTML(id,html,key){ if(HTMLCACHE[id]===html) return false; HTMLCACHE[id]=html; var e=el(id), keep=null;
  if(key!==undefined&&e._k===key){ keep=[]; e.querySelectorAll('.lst,.bd,.tbl').forEach(function(x){ keep.push(x.scrollTop) }) }
  e._k=key; e.innerHTML=html;
  if(keep&&keep.length){ var n=e.querySelectorAll('.lst,.bd,.tbl'); for(var i=0;i<n.length&&i<keep.length;i++) n[i].scrollTop=keep[i] }
  return true }
function esc(s){ return String(s).replace(/[&<>]/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;'}[c] }) }
/* numbers read in groups of three: 27 920 */
function num(x){ var n=Math.round(+x||0), s=String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g,' '); return (n<0?'−':'')+s }
function dec(x){ return (Math.abs(x)<10?x.toFixed(1):num(x)) }
var ROMAN=['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII'];
function roman(n){ return ROMAN[n]||String(n+1) }
function genB(g,old){ return '<span class="gen'+(old?' old':'')+'">'+roman(g)+'</span>' }
function pname(id){ var p=planet(id); return p?p.name.toUpperCase():id }
function hullName(h){ return fill(T('hullFmt'),{t:T(h.key),n:T('hullNm_'+h.key),g:roman(h.gen||0)}) }   // v4.20: class + Greek name
function hname(s){ return T(shipClass(s))+' '+roman(hullGen(s))+' '+fill(T('hullNo'),{n:s.id}) }
function kindWord(k){ return T(KIND[k]) }

/* ---------- prices: the icon and the number, the short part red; a resource the player has not met is not shown ---------- */
function haveOf(k,E){ return k==='people'?E.people-K.EARTH_KEEP:E[k] }
function price(c,E,sz){ var out='';
  RES.forEach(function(k){ if(!c[k]||!can(k)) return; var sh=E&&haveOf(k,E)<c[k];
    out+='<span class="pr'+(sh?' short':'')+'">'+resIc(k,sz||13)+num(c[k])+'</span>' });
  return out }
/* the first thing Earth is short of, as a why-code with the shortfall */
function shortWhy(c,E){
  for(var i=0;i<RES.length;i++){ var k=RES[i]; if(!c[k]) continue; var have=haveOf(k,E);
    if(have<c[k]) return ['short_'+k,{n:Math.ceil(c[k]-have),k:K.EARTH_KEEP}] }
  return ['ok',null] }
/* v4.12: a blocked button is never mute — off(code,p) marks it, and a press on it says why */
function off(code,p){ return (code&&code!=='ok') ? ' aria-disabled="true" data-why="'+attr(code)+'"'+(p?' data-whyp="'+attr(JSON.stringify(p))+'"':'') : '' }
function offW(w){ return typeof w==='string'?off(w):off(w[0],w[1]) }
function whyText(code,p){ return fill(MSG[U.lang][code]||code,p||null) }
function btn(label,act,data,kind,icon,dis){ var d=''; for(var k in (data||{})) d+=' data-'+k+'="'+attr(data[k])+'"';
  return '<button class="b'+(kind?' '+kind:'')+'" type="button"'+(act?' data-act="'+act+'"':'')+d+(dis||'')+'>'+(icon?ic(icon,15):'')+label+'</button>' }

/* ---------- v5.27: what a world gives when it is first settled ---------- */
/* Nikita 13.11 («как минимум тупо за открытие планеты надо давать немного ресурсов»; the look — draft «A · on two rings» of
   design/start/rewards.html, «Да, годится»; «когда нажимаешь на саму планету, там показывается, какие конкретно награды, в каких
   количествах»): giftUi(pid) of the core is the one number — the window of a world not settled yet (FOUND HERE), the chips by the world on the chart
   and the landing itself all read it. Said in the signs of the strip, and only in those the strip shows (can). */
var GIFT_RES=['parts','fuel'];
function giftKeys(g){ return g?GIFT_RES.filter(function(k){ return g[k]>0&&can(k) }):[] }
function giftChip(k,v){ return resIc(k,12)+'+'+num(v) }
/* v5.28 (Nikita 14.11: «награду уже после открытия показывать не надо»): only before the landing — a free world and one the settlers are
   flying to. The settled world's card does not say what it gave (c.gift and the log still hold it). */
/* v5.29 (Nikita 14.11, the first rare gift — the dock; draft «A · on two rings»: the rare one is a yellow hexagon with its sign, seen on
   the chart by every world that holds it until it is settled, and the first line of FOUND HERE) */
var RARE_HEX='M24 3 L42.2 13.5 V34.5 L24 45 L5.8 34.5 V13.5 Z';
function rareIc(k,px){ return '<svg class="ric" viewBox="0 0 48 48" width="'+px+'" height="'+px+'" style="color:'+C.people+'" aria-hidden="true"><path d="'+RARE_HEX+'" fill="'+C.bg+'" stroke="'+C.people+'" stroke-width="1.6" stroke-linejoin="round"/><g transform="translate(12 12)">'+I[k]+'</g></svg>' }
/* v5.50: the first founding of a game gives no dock hull (core), so no world shows the dock before it: the badge, the row and the hint wait */
function giftUi(pid){ var g=giftFor(G,pid); if(g&&g.dock&&!(G.stats.founded>0)){ delete g.dock; if(!Object.keys(g).length) g=null } return g }
function dockRow(g){ return g&&g.dock?'<div class="gfr" data-g="dock"><span class="gi">'+rareIc('dock',26)+'</span><b>'+esc(T('u_dock'))+'</b><small>'+esc(fill(T('u_dockLine'),{c:T(g.dock).toLowerCase()}))+'</small></div>':'' }
function dockSeen(){ return !!(G.rareSeen&&G.rareSeen.dock) }
/* v5.35 (p.17): the rare finds — the dock, survivors, an engine core: which one a gift holds, its sign, its word on the chart */
var RARE_I={dock:'dock',folk:'settlers',core:'drive'}, RARE_T={dock:'u_dock',folk:'u_folk',core:'u_core'};
function rareKind(g){ return !g?null:g.dock?'dock':g.folk?'folk':g.core?'core':null }
function rareSeen(k){ return !!(G.rareSeen&&G.rareSeen[k]) }
function rareRow(g){ if(!g) return '';
  if(g.folk) return '<div class="gfr" data-g="folk"><span class="gi">'+rareIc('settlers',26)+'</span><b>'+esc(T('u_folk'))+'</b><small>'+esc(fill(T('u_folkLine'),{n:num(g.folk)}))+'</small></div>';
  if(g.core) return '<div class="gfr" data-g="core"><span class="gi">'+rareIc('drive',26)+'</span><b>'+esc(T('u_core'))+'</b><small>'+esc(fill(T('u_coreLine'),{n:num(g.core)}))+'</small></div>';
  return '' }
function giftBlock(g){ var ks=giftKeys(g), dr=dockRow(g)+rareRow(g); if(!ks.length&&!dr) return '';
  return '<div id="gift" class="gift">'+sec(esc(T('u_giftSec')))+dr+ks.map(function(k){ return '<div class="rw gf" data-g="'+k+'"><span>'+resIc(k,15)+esc(T(k))+'</span><b>+'+num(g[k])+'</b></div>' }).join('')+'</div>' }
/* v5.34 (Nikita 16.11, p.8: «Пусть награда выводится при наведении. А когда открыл меню мира награда только в меню, как сейчас»): the chips
   that hung under the name of the world whose window is open are gone — the window's FOUND HERE says it; the tip on hover shows them (drawTip) */
/* the landing: the chips leave the world for the strip and the counters there click. Nothing stops and there is nothing to press;
   a fast-forward, a hidden page and «reduce motion» get the click alone */
function giftTick(k){ U.gtick=U.gtick||{}; U.gtick[k]=Date.now()+700; if(G) drawRes(); setTimeout(function(){ if(G) drawRes() },760) }
function giftFly(pid,g){ var ks=giftKeys(g); if(!ks.length||U.ff) return;
  var app=el('app'), z=+app.dataset.z||1, ar=app.getBoundingClientRect(), w=document.querySelector('#map .wd[data-p="'+pid+'"] circle'), lay=el('gfly');
  if(!lay){ lay=document.createElement('div'); lay.id='gfly'; lay.setAttribute('aria-hidden','true'); app.appendChild(lay) }
  var still=document.hidden||!lay.animate||(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  ks.forEach(function(k,i){ var t=document.querySelector('#res .rc[data-r="'+k+'"] b');
    if(!w||!t||still){ giftTick(k); return }
    var a=w.getBoundingClientRect(), b=t.getBoundingClientRect(), x0=(a.left+a.width/2-ar.left)/z+(i-ks.length/2)*66, y0=(a.bottom-ar.top)/z+4, x1=(b.left-ar.left)/z, y1=(b.top-ar.top)/z;
    var c=document.createElement('span'); c.className='gch'; c.dataset.g=k; c.innerHTML=giftChip(k,g[k]); c.style.left=x0.toFixed(0)+'px'; c.style.top=y0.toFixed(0)+'px'; lay.appendChild(c);
    var an=c.animate([{transform:'translate(0,8px) scale(.7)',opacity:0},{transform:'translate(0,0) scale(1.12)',opacity:1,offset:.1},{transform:'translate(0,0) scale(1)',opacity:1,offset:.42},
      {transform:'translate('+(x1-x0).toFixed(0)+'px,'+(y1-y0).toFixed(0)+'px) scale(.9)',opacity:1}],{duration:1600,delay:i*240,easing:'cubic-bezier(.5,0,.25,1)',fill:'both'});
    an.onfinish=function(){ if(c.parentNode) c.parentNode.removeChild(c); giftTick(k) } }) }

/* ---------- v5.47 (Nikita 30.11: «i wanna receive anything when i reach new ring, new engine gen … there are duty without sweet thing»):
   the gifts for a surveyed ring and for a new drive mark (core: gift_ring, gift_gen) — a filled plate that lists what came, with the signs,
   as «Found here» does. The ring's gift comes in the same moment its price is paid, so it names the ring and says «gift»; it stands at the
   survey button, else at the new ring on the chart. A mark takes hold with its own window up (and after the hack): the plate waits its turn ---------- */
var GIFT_MS=9000;
function giftRes(d){ return ['metal','fuel'].filter(function(k){ return d[k==='metal'?'m':'f']>0 }).map(function(k){ return {k:k,n:d[k==='metal'?'m':'f']} }) }
function giftWords(d){ var l=giftRes(d).map(function(r){ return num(r.n)+' '+T(r.k).toLowerCase() });
  if(d.k>0&&d.c) l.unshift(giftHullTxt(d,1));
  return l.join(', ') }
function giftHullTxt(d,inLog){ var c=T(d.c).toLowerCase();   // v5.47: a mark gives K.MILE_GEN_HULLS ships — two and more are counted, one is named by its number
  return d.k>1?fill(T(inLog?'giftHullsLog':'giftHulls'),{k:d.k,c:c}):fill(T(inLog?'giftHullLog':'giftHull'),{c:c,n:d.n}) }
function giftHtml(g){ var d=g.d, ring=g.code==='gift_ring';
  return '<div class="mgp" data-gift="'+g.code+'"><b>'+HEXI+esc(ring?fill(T('giftRingTitle'),{s:d.s}):fill(T('giftGenTitle'),{g:roman(d.g)}))+'</b><div class="mgl">'+
    (!ring&&d.k>0&&d.c?'<span class="mgs">'+shipIc(d.c,26)+esc(giftHullTxt(d))+'</span>':'')+
    giftRes(d).map(function(r){ return '<span data-g="'+r.k+'">'+resIc(r.k,15)+'+'+num(r.n)+'<small>'+esc(T(r.k))+'</small></span>' }).join('')+'</div></div>' }
function giftFlush(){ var q=U.gifts; if(!q||!q.length||!G||G.over) return;
  if(bigKind()||U.menu||hackOn()||Date.now()<(U.giftBusy||0)) return;   // a window first; one gift at a time
  var g=q.shift(); U.giftBusy=q.length?Date.now()+GIFT_MS:0; if(q.length) setTimeout(function(){ if(G) draw() },GIFT_MS+60);
  if(g.code==='ship') toast('<div class="pa-note" data-ship="1">'+ic('tShip',18)+'<b>'+esc(T('pa_noteShip'))+'</b></div>','good gift',GIFT_MS,'evgood');
  else toast(giftHtml(g),'good gift',GIFT_MS,'evgood',g.mark) }

/* ---------- messages ---------- */
/* v4.9 / v4.12 (Nikita, 30.09: 'когда я нажал кнопку, я хочу видеть подтверждение'): every order answers — a filled plate,
   green with what happened, red with why not. Nothing here stops the clock.
   Nikita 27.11 («close as possible at button which i clicked … easy to see like contrast», variant 2): the answer to a press is
   stuck to the pressed button, which wears a frame of the same colour; a note nobody pressed for stays at the top of the chart */
function toast(html,cls,ms,snd,at){ var box=el('toasts'); if(!box) return;
  var t=document.createElement('div'), f=null; t.className='toast'+(cls?' '+cls:''); t.innerHTML=html; box.insertBefore(t,box.firstChild);
  if(snd!==false) SFX.play(snd||(cls==='bad'?'warn':'info'));
  while(box.children.length>1) box.removeChild(box.lastChild);   // v5.43: one line at a time — the newest answer
  box.className=at?(U.pop&&U.pop.indexOf('flow:')===0?'at fl':'at'):''; NOTE=null;   // fl: pressed with a breakdown open
  if(at){ f=document.createElement('div'); f.className='nfr'+(cls?' '+cls:''); box.appendChild(f); NOTE={el:t,fr:f,p:at}; noteSettle() }
  setTimeout(function(){ t.classList.add('gone'); if(f) f.classList.add('gone');
    setTimeout(function(){ if(!t.parentNode) return; box.removeChild(t); if(f&&f.parentNode) box.removeChild(f); if(NOTE&&NOTE.el===t) NOTE=null; box.className='' },400) }, ms||6000) }
/* PRESS — the click being handled (set by the document's click handler, for that click only); NOTE — the plate stuck to a button.
   All numbers are the desk's own pixels: #app is scaled, so position:fixed would not work inside it. A press outside the desk
   (the run log) leaves its note at the top */
var PRESS=null, NOTE=null;
function noteSpace(){ var r=el('app').getBoundingClientRect(), z=appZoom(); return {x:r.left,y:r.top,z:z,w:r.width/z,h:r.height/z} }
function noteBox(S,e){ var r=e.getBoundingClientRect(); return {l:(r.left-S.x)/S.z,t:(r.top-S.y)/S.z,w:r.width/S.z,h:r.height/S.z} }
function noteHit(e){ return e&&e.closest?e.closest('button,[data-act],#map .wd'):null }
function noteSig(e){ var d=e.dataset; return [e.tagName,e.id,d.act,d.v,d.p,d.s,d.c,d.d,d.r,d.l,d.i].join('|') }
/* a very large target (a whole panel) or none: the plate stands at the pointer, with no frame */
function pressMark(ev,t){ if(!el('app').contains(t)) return null;
  var S=noteSpace(), h=noteHit(t), r=h?noteBox(S,h):null, cx=ev.clientX, cy=ev.clientY;
  var host=noteHost(t), from={host:host, view:noteView(host), about:noteAbout(h)};
  if(r&&(!r.w||r.w>=700||r.h>=160)) r=null;
  if(!r){ if(!cx&&!cy) return null; return Object.assign(from,{r:{l:(cx-S.x)/S.z-1,t:(cy-S.y)/S.z-18,w:2,h:36},sig:null,x:cx,y:cy}) }
  if(!cx&&!cy){ cx=S.x+(r.l+r.w/2)*S.z; cy=S.y+(r.t+r.h/2)*S.z }   // pressed from the keyboard
  return Object.assign(from,{r:r,sig:noteSig(h),x:cx,y:cy}) }
/* v5.47 (Nikita 30.11: «i see them when i close tab where i clicked button with this notification»): where the press was made — the window,
   the panel or the bar, and what it was showing — and the world it is about. A plate must not hang over the empty map: once its window
   or tab is gone it goes to that world on the chart, else to the top of the chart, and stays there */
var NOTE_HOSTS=['#ovl .win','#side','#pop','#cards','#top','#res','#tabs'];
function noteHost(t){ for(var i=0;i<NOTE_HOSTS.length;i++) if(t.closest(NOTE_HOSTS[i])) return NOTE_HOSTS[i]; return null }
function noteView(host){ return host==='#ovl .win'?U.win+'|'+(planet(U.win)?U.wtab:''):(host==='#side'?U.tab+'|'+(U.tab==='tech'?U.ttab:''):(host==='#pop'?String(U.pop):'')) }
function noteAbout(h){ var d=h&&h.dataset; if(!d) return null;
  var p=d.p||(d.act==='pickgo'?String(d.v).split(':')[2]:null)||(U.win&&planet(U.win)?U.win:null); return p&&planet(p)?p:null }
/* the world's mark on the chart, when nothing lies over it */
function noteWorld(S,pid){ var w=document.querySelector('#map .wd[data-p="'+pid+'"]'); if(!w) return null; var c=w.querySelector('circle')||w, b=c.getBoundingClientRect(); if(!b.width) return null;
  var top=document.elementFromPoint(b.left+b.width/2,b.top+b.height/2); return top&&top.closest('#map')?noteBox(S,c):null }
/* is the plate's button, or at least its window, still where the press was */
function noteStays(p,on){ if(noteView(p.host)!==p.view) return false; if(on) return true;
  return !!p.host&&document.elementsFromPoint(p.x,p.y).some(function(e){ return !!e.closest(p.host) }) }
/* a surveyed ring's place on the chart, when the chart is what shows there */
function noteRing(S,i){ var q=ringSpot(secRadius(i),0.68); if(!q) return null; var m=noteBox(S,el('mapbox')), x=m.l+q.x, y=m.t+q.y, top=document.elementFromPoint(S.x+x*S.z,S.y+y*S.z);
  return top&&top.closest('#mapbox')?{l:x-1,t:y-1,w:2,h:2}:null }
function noteAway(N,S){ var d=N.el, box=el('toasts'), w=N.p.about?noteWorld(S,N.p.about):(N.p.ring!=null?noteRing(S,N.p.ring):null);
  N.fr.style.display='none';
  d.style.width=d.style.maxWidth=d.style.left=d.style.top=d.style.bottom='';
  if(!w){ box.className=U.pop&&U.pop.indexOf('flow:')===0?'fl':''; return }   // the normal place at the top of the chart
  box.className='at'; var mw=d.offsetWidth, h=d.offsetHeight;
  d.style.left=Math.max(8,Math.min(S.w-8-mw,w.l+w.w/2-mw/2))+'px'; d.style.top=(w.t-h-14>=100?w.t-h-14:w.t+w.h+30)+'px' }   // over the world; under its name when the top bar is near
function noteClear(){ var box=el('toasts'); box.innerHTML=''; box.className=''; NOTE=null }
/* what a plate must not lie on: her box, the pulse and her outline,  a resource's breakdown — unless the press was there */
function noteBlocks(S,p){ var l=[], px=(p.x-S.x)/S.z, py=(p.y-S.y)/S.z, add=function(e){ if(!e) return; var b=noteBox(S,e); if(b.w&&b.h&&!(px>=b.l&&px<=b.l+b.w&&py>=b.t&&py<=b.t+b.h)) l.push(b) };
  ['alex'].forEach(function(id){ var e=el(id); if(e.classList.contains('on')) add(e) });
  ['imRing','alexFrame'].forEach(function(id){ var e=el(id); if(e.style.display==='block') add(e) });
  if(U.pop&&U.pop.indexOf('flow:')===0&&el('pop').classList.contains('p-flow')) add(el('pop').querySelector('.flw'));
  return l }
/* where the plate stands, and whether its button is still under it; run again after every redraw */
function noteSettle(){ var N=NOTE; if(!N) return; var d=N.el, p=N.p, r=p.r, S=noteSpace(), wide=r.w>=260;
  if(N.away){ noteAway(N,S); return }
  var k=p.sig?noteHit(document.elementFromPoint(p.x,p.y)):null, q=k&&noteSig(k)===p.sig?noteBox(S,k):null,
    on=!!q&&Math.abs(q.l-r.l)<4&&Math.abs(q.t-r.t)<2&&Math.abs(q.w-r.w)<2&&Math.abs(q.h-r.h)<2;   // 4 sideways: a refused button shakes
  if(!noteStays(p,on)){ N.away=true; noteAway(N,S); return }
  d.style.maxWidth=Math.min(wide?r.w:380,S.w-16)+'px'; if(wide) d.style.width=Math.min(r.w,S.w-16)+'px';
  var w=d.offsetWidth, h=d.offsetHeight, x=Math.max(8,Math.min(S.w-8-w,wide?r.l:r.l+r.w/2-w/2)), bl=noteBlocks(S,p);
  var tries=[r.t-h,r.t+r.h].concat(bl.map(function(b){ return b.t-h-4 }),bl.map(function(b){ return b.t+b.h+4 }));
  var free=function(y){ return y>=6&&y+h<=S.h-6&&!bl.some(function(b){ return x<b.l+b.w&&b.l<x+w&&y<b.t+b.h&&b.t<y+h }) };
  var y=tries.filter(free)[0]; if(y===undefined) y=Math.max(6,Math.min(S.h-6-h,r.t-h<6?r.t+r.h:r.t-h));
  d.style.left=x+'px';
  if(y===r.t-h){ d.style.top='auto'; d.style.bottom=(S.h-r.t)+'px' } else { d.style.bottom='auto'; d.style.top=y+'px' }   // from the bottom: the edge lies on the button's, whatever the plate's height rounds to
  N.fr.style.display=on?'block':'none';
  if(on){ N.fr.style.left=r.l+'px'; N.fr.style.top=r.t+'px'; N.fr.style.width=r.w+'px'; N.fr.style.height=r.h+'px' } }
/* the notes at the top of the chart wait while she speaks; the answer to a press is shown, clear of her */
var GOOD_CODES={ok:1,lineSet:1,policySet:1,copied:1,saved:1,textsOk:1,queued:1};
/* v5.47: a refusal only the next drive mark lifts (the hub limit, a ring no hull reaches), pressed while the programme can start:
   the plate says the generation is needed and carries the way to Tech */
var GEN_WHY={hubCap:'hubCapGo',needgen:'needgen'};
/* the way a refusal plate can carry: [action, sign, word] */
function whyWay(code){ return code==='driveahead'?['gosurvey','survey','u_toSurvey']:(GEN_WHY[code]&&driveAfford()?['gotech','tTech','u_toTech']:null) }
function say(code,p,snd){ var good=GOOD_CODES[code]||/^ok_/.test(code), go=whyWay(code);
  toast(esc(whyText(go&&GEN_WHY[code]?GEN_WHY[code]:code,p))+(go?'<button type="button" class="tgo" data-act="'+go[0]+'">'+ic(go[1],14)+esc(T(go[2]))+'</button>':''),
    good?'good':(code==='halted'?'':'bad'), go?9000:(good?3200:4200), false, PRESS);
  SFX.play(snd||(good?'ok':(code==='halted'?'info':'deny'))) }
function logText(e){ var tpl=LOG[U.lang][logKey(e)]; if(!tpl) return '';
  var d={}; for(var q in e.d) d[q]=e.d[q]; if(d.p&&planet(d.p)) d.p=pname(d.p); if(typeof d.h==='string'&&planet(d.h)) d.h=pname(d.h); if(e.code==='drive_mark'&&typeof d.n==='number') d.n=roman(d.n-1);
  ['s','b','w','h'].forEach(function(k){ if(typeof d[k]==='number'&&Math.abs(d[k])>=1000) d[k]=num(d[k]) });   // v4.42: head counts as on the end window («4 151», not «4151»); years stay as they are
  if(d.dep) d.dep=DEP[U.lang][d.dep]||d.dep; if(d.lobe!==undefined) d.lobe=T('lobe'+d.lobe); if(d.g!==undefined) d.g=roman(d.g); if(d.t!==undefined&&String(e.code).slice(0,4)==='kit_') d.t=roman(d.t-1);
  if(e.code==='gift_ring'||e.code==='gift_gen') d.r=giftWords(e.d);   // v5.47: only what came — a resource not met yet is 0
  if(e.code==='dock_hull') d.k=T(d.k).toLowerCase();   // v5.29: the class by its name
  if(e.code==='order_done_hull') d.c=T(d.c).toLowerCase();   // v5.37
  if(e.code==='exchange'){ d.r=T(d.r); d.a=T(d.a); d.b=T(d.b); d.n=num(d.n); d.x=num(d.x); d.y=num(d.y) }   // nodes-1.02
  if(e.code==='voice'){ var v=voiceLine(e); return v.who+' '+v.name+': '+v.line }
  return fill(tpl,d) }
/* v5.43 (Nikita 18.11: «уведомления либо незаметные, либо бесят, либо графоманские»): the log no longer pops up as toasts. What a
   state of things says is the tabs' badges and the advisor; what was lost is the chronicle's and the sound's (v5.49: the LOSSES button is gone); the toast
   is left for the answer to the player's own press, one line at the top of the chart */
var LOSS={ship_written_off:1,colony_failed:1,world_dark:1,ring_dark:1,hub_lost:1,depleted:1,pulse_short:1,earth_short:1};
function isLoss(e){ return !!(e&&LOSS[e.code])&&!(e.code==='ring_dark'&&!(e.d&&(e.d.c||e.d.s))) }   // an empty ring going dark is no loss
/* shift lines rotate between variants so a long calm run does not read as one sentence pasted ten times */
function logKey(e){ if(e.code!=='shift') return e.code; var b='shift_'+e.d.k, v=(e.d.n||0)%3; return (v&&LOG[U.lang][b+(v+1)])?b+(v+1):b }

var SFX=(function(){
  var ctx=null, master=null, on=true, lastAt={};
  try{ on=localStorage.getItem('lb.sfx')!=='0' }catch(e){}
  function ac(){ if(ctx) return ctx; var C=window.AudioContext||window.webkitAudioContext; if(!C) return null;
    ctx=new C(); master=ctx.createGain(); master.gain.value=0.5; master.connect(ctx.destination); return ctx }
  function unlock(){ var c=ac(); if(c&&c.state==='suspended') c.resume() }
  function tone(f,t0,dur,type,vol,f2){ var c=ac(); if(!c) return; var o=c.createOscillator(), g=c.createGain();
    o.type=type||'square'; o.frequency.setValueAtTime(f,t0); if(f2) o.frequency.exponentialRampToValueAtTime(f2,t0+dur);
    g.gain.setValueAtTime(0.0001,t0); g.gain.exponentialRampToValueAtTime(vol||0.2,t0+0.006); g.gain.exponentialRampToValueAtTime(0.0001,t0+dur);
    o.connect(g); g.connect(master); o.start(t0); o.stop(t0+dur+0.02) }
  function noise(t0,dur,vol){ var c=ac(); if(!c) return; var n=Math.floor(c.sampleRate*dur), b=c.createBuffer(1,n,c.sampleRate), d=b.getChannelData(0);
    for(var i=0;i<n;i++) d[i]=(Math.random()*2-1)*(1-i/n);
    var src=c.createBufferSource(); src.buffer=b; var hp=c.createBiquadFilter(); hp.type='highpass'; hp.frequency.value=2500;
    var g=c.createGain(); g.gain.value=vol||0.15; src.connect(hp); hp.connect(g); g.connect(master); src.start(t0) }
  var P={
    click:function(t){ noise(t,0.018,0.14); tone(1900,t,0.025,'square',0.05) },
    tab:  function(t){ tone(1000,t,0.035,'square',0.06) },
    ok:   function(t){ tone(660,t,0.06,'square',0.11); tone(990,t+0.07,0.1,'square',0.11) },
    deny: function(t){ tone(170,t,0.09,'square',0.15); tone(120,t+0.1,0.13,'square',0.13) },
    info: function(t){ tone(880,t,0.09,'sine',0.14) },
    warn: function(t){ tone(560,t,0.09,'square',0.13); tone(440,t+0.12,0.16,'square',0.13) },
    bad:  function(t){ for(var i=0;i<3;i++) tone(220,t+i*0.17,0.11,'sawtooth',0.17) },
    crit: function(t){ for(var i=0;i<4;i++) tone(360,t+i*0.24,0.16,'sawtooth',0.2,200) },
    voice:function(t){ tone(1320,t,0.05,'sine',0.1); tone(1760,t+0.06,0.14,'sine',0.1) },
    evgood:function(t){ tone(523,t,0.12,'triangle',0.15); tone(659,t+0.11,0.12,'triangle',0.15); tone(784,t+0.22,0.2,'triangle',0.15) },   // v4.21: an event for the better — three rising notes
    evbad: function(t){ tone(330,t,0.2,'triangle',0.17); tone(247,t+0.22,0.28,'triangle',0.17,196) }   // …and for the worse — two falling ones
  };
  function play(k){ if(!on) return; var c=ac(); if(!c||c.state!=='running') return;
    var now=performance.now(); if(lastAt[k]&&now-lastAt[k]<45) return; lastAt[k]=now; var f=P[k]; if(f) f(c.currentTime) }
  function set(v){ on=!!v; try{ localStorage.setItem('lb.sfx',on?'1':'0') }catch(e){} }
  document.addEventListener('pointerdown',unlock,true); document.addEventListener('keydown',unlock,true);
  return {play:play,set:set,isOn:function(){return on},ctx:ac};
})();
/* v5.40 (Nikita's v5.29 feedback p.20: «Ещё надо в игру добавить какую-то музыку на бекграунд. Поищи чот без лицензии в стоках… чтобы по
   стилю зашло. А то скучно»; 17.11: «вшиваем всё в файл»): Scott Buckley, CC-BY 4.0 (the credit under ≡ Music). Four calm tracks — piano
   and strings — in a shuffled round with a crossfade; from the Night on, Fading, looped. Its own switch (≡ Music, lb.mus), quiet under the
   interface's sounds, the same through every speed and a pause; silent in the main menu and on a hidden page. The files are base64 blocks
   at the end of the page (build.py, web/music/*.mp3), turned into a Blob only when the track is due. Through the sound's AudioContext
   (a gain per player: iOS ignores an element's volume); without one — the element's volume */
var MUS=(function(){
  var CALM=['sleep','place','cobalt','meanwhile'], NIGHT='fading', VOL=0.3, FADE=6;
  var on=true, url={}, P=[null,null], cur=-1, order=[], oi=0, last=null, lastT=0, held=false;
  try{ on=localStorage.getItem('lb.mus')!=='0' }catch(e){}
  function has(){ return !!document.getElementById('mus-'+CALM[0]) }
  function src(id){ if(url[id]) return url[id]; var e=document.getElementById('mus-'+id); if(!e) return null;
    var b=atob(e.textContent.trim()), n=b.length, u=new Uint8Array(n), i; for(i=0;i<n;i++) u[i]=b.charCodeAt(i);
    return (url[id]=URL.createObjectURL(new Blob([u],{type:e.dataset.mime||'audio/mpeg'}))) }
  function player(i){ if(P[i]) return P[i]; var a=new Audio(), p={a:a,g:null,id:null,vol:0,to:0}, c=SFX.ctx(); a.preload='auto';
    if(c&&c.createMediaElementSource){ try{ var sn=c.createMediaElementSource(a); p.g=c.createGain(); p.g.gain.value=0; sn.connect(p.g); p.g.connect(c.destination) }catch(e){ p.g=null } }
    if(!p.g) a.volume=0; return (P[i]=p) }
  function setv(p,v){ p.vol=v; if(p.g) p.g.gain.value=v*VOL; else p.a.volume=Math.max(0,Math.min(1,v*VOL)) }
  function night(){ return !!(G&&(G.night||G.over)) }
  function pick(){ if(night()) return NIGHT; if(oi>=order.length){ order=CALM.slice(); for(var i=order.length-1;i>0;i--){ var j=Math.floor(Math.random()*(i+1)), t=order[i]; order[i]=order[j]; order[j]=t }
      if(order[0]===last) order.push(order.shift()); oi=0 } return order[oi++] }
  function play(p){ var r; try{ r=p.a.play() }catch(e){} if(r&&r.catch) r.catch(function(){}) }
  function start(id){ var i=cur<0?0:1-cur, p=player(i), s=src(id); if(!s) return; if(cur>=0) P[cur].to=0;
    if(p.id!==id){ p.a.src=s; p.id=id } try{ p.a.currentTime=0 }catch(e){} p.a.loop=id===NIGHT; p.to=1; cur=i; last=id; play(p) }
  function should(){ return on&&has()&&!!G&&!U.menu&&!document.hidden }
  function tick(now){ if(now-lastT<250) return; var dt=lastT?Math.min(0.5,(now-lastT)/1000):0.25; lastT=now; var p=cur>=0?P[cur]:null, i;
    if(!should()){ if(p&&p.to>0){ p.to=0; held=true } }
    else if(held&&p){ held=false; p.to=1; play(p) }
    else if(!p||p.to===0) start(pick());
    else if(night()!==(p.id===NIGHT)) start(pick());
    else if(p.id!==NIGHT&&p.a.duration&&(p.a.ended||p.a.currentTime>p.a.duration-FADE)) start(pick());
    else if(p.a.paused&&!p.a.ended) play(p);
    for(i=0;i<2;i++){ var q=P[i]; if(!q) continue; var v=q.vol+(q.to>q.vol?1:-1)*dt/FADE; v=q.to>q.vol?Math.min(q.to,v):Math.max(q.to,v); setv(q,v);
      if(q.vol<=0&&q.to<=0&&!q.a.paused) q.a.pause() } }
  function kick(){ var p=cur>=0?P[cur]:null; if(p&&p.to>0&&p.a.paused&&should()) play(p) }   // iOS: a play() inside a gesture
  function set(v){ on=!!v; try{ localStorage.setItem('lb.mus',on?'1':'0') }catch(e){} }
  document.addEventListener('pointerdown',kick,true);
  return {tick:tick,set:set,isOn:function(){ return on },has:has,
    state:function(){ return P.map(function(q,i){ return q&&{i:i,id:q.id,vol:+q.vol.toFixed(3),to:q.to,paused:q.a.paused,t:+(q.a.currentTime||0).toFixed(2),dur:+(q.a.duration||0).toFixed(1),gain:!!q.g} }).filter(Boolean).concat([{cur:cur,on:on,should:should()}]) },
    seek:function(t){ var p=cur>=0?P[cur]:null; if(p&&p.a.duration) p.a.currentTime=Math.max(0,p.a.duration-t) }};
})();
/* v4.12: the press mark — a square that blooms where the pointer hit, so a click is seen even when the
   panel under it is redrawn in the same frame */
function pressFx(x,y,kind){ if(!(x>0||y>0)) return; var d=document.createElement('div'); d.className='pfx'+(kind?' '+kind:'');
  d.style.left=x+'px'; d.style.top=y+'px'; document.body.appendChild(d); setTimeout(function(){ if(d.parentNode) d.parentNode.removeChild(d) },400) }
/* v4.12: a blocked button is never mute — off(code,p) marks it, and a click on it says why (see the click handler) */
function attr(v){ return String(v).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;') }

/* ---------- the crews' words (journal lines only; v5.49: no strip, no window, no archive) ----------
   v3.9 (Nikita, 23.09: "симулятор безликого логиста", "люди сменяются чаще, чем корабли приходят,
   личности ничто, винтики"). Roles and hulls persist; people do not. At a few moments the desk gets a
   face: a procedural portrait, a role, a name, a service number, one line from the VOICE table. The line
   goes to the journal. Nothing here touches the core. */
var CAPT_TENURE=30;
function hash32(a,b){ var h=(a|0)^0x9E3779B9; h=Math.imul(h^(b|0),0x85EBCA6B); h^=h>>>13; h=Math.imul(h,0xC2B2AE35); return (h^(h>>>16))|0 }
function personName(seed){ var pool=(T('names')||'').split(/\s+/).filter(Boolean); if(!pool.length) return '—'; return pool[Math.abs(seed)%pool.length].toUpperCase() }
function serviceNo(seed){ return 1000+(Math.abs(hash32(seed,77))%9000) }
function voiceKeys(trigger){ return Object.keys(VOICE.en||{}).filter(function(k){ return k.indexOf(trigger+'.')===0 }) }
function voice(trigger,role,d,o){
  o=o||{}; var keys=voiceKeys(trigger); if(!keys.length) return;
  var seed=hash32(G.seed^(o.day!==undefined?o.day:G.day), (o.seed||0)^((o.seq||0)*7919));
  var k=keys[Math.abs(hash32(seed,3))%keys.length];
  var name=personName(seed), no=serviceNo(seed);
  log(G,'voice',{k:k,role:role,name:name,no:no,d:d||{}});
}
['fold','drag','storm','crisis','spoil'].forEach(function(t){ var g=t==='fold'; TONE[t+'_warn']=g?'gd':'bd'; TONE[t+'_start']=g?'gd':'bd'; TONE[t+'_end']='gd' }); TONE.pulse_short='bd';   // v4.21: the director's events
function voiceLine(e){ var v=VOICE[U.lang]||{}; var d={}; for(var q in e.d.d) d[q]=e.d.d[q]; if(d.p&&planet(d.p)) d.p=pname(d.p); if(d.dep) d.dep=DEP[U.lang][d.dep]||d.dep; if(d.lobe!==undefined) d.lobe=T('lobe'+d.lobe); return {who:v[e.d.role]||e.d.role,name:e.d.name,line:fill(v[e.d.k]||e.d.k,d)} }
/* what the log said since last time, and who answers it */
function voiceWatch(){
  if(!G) return;
  U.voiceSeq=U.voiceSeq||0; U.voy=U.voy||{}; U.capt=U.capt||{}; U.founded=U.founded||0;
  var i, e, maxSeq=U.voiceSeq;
  /* v4.2 fix: voice() pushes to G.log, and a full log (400) drops its oldest entry on every push — so
     iterating G.log itself skipped every second new entry once the log was full. Snapshot first. */
  var fresh=[]; for(i=0;i<G.log.length;i++){ if((G.log[i].seq||0)>U.voiceSeq) fresh.push(G.log[i]) }
  for(i=0;i<fresh.length;i++){ e=fresh[i]; if(e.seq>maxSeq) maxSeq=e.seq;
    var d=e.d||{};
    /* v4.1 (Nikita, 24.09: "хочу больше сообщений с лором и переживаниями"): the Institute physicist
       brings the date and the drive; the shift chief reports what Earth becomes; captains and heads
       speak on losses and on the seams. Windows only for the date, the ark drive, the square and a lost
       hull; everything else is a journal line. */
    if(e.code==='colony_founded'&&d.gift) giftFly(d.p,d.gift);   // v5.27: what the world gave flies to the strip
    if(e.code==='gift_ring'||e.code==='gift_gen') (U.gifts=U.gifts||[]).push({code:e.code, d:d,
      mark:e.code==='gift_ring'&&PRESS?Object.assign({},PRESS,{ring:SECTORS.length-1,about:null}):null});   // v5.47: shown by giftFlush
    if(isLoss(e)) SFX.play('warn');   // v5.43: a loss sounds once (was a toast for hub_lost, dock_hull, ark_gift, ring_tremor)
    if(e.code.indexOf('order_done_')===0||e.code==='order_failed'){ var okO=e.code!=='order_failed';   // v5.44 (Nikita 19.11: «когда выполняется задание смены, игра об этом говорит как-то. Надо подизайнить»): not a toast any more — a flash on the card, with the reward as the chip
      U.ordFlash={ok:okO,rw:okO?ordFlashRw(e.code,d):'',until:Date.now()+ORDF_MS}; SFX.play(okO?'ok':'info'); setTimeout(function(){ if(G) draw() },ORDF_MS+60) }
   // v5.43 (reviewer): the order the player took answers with its result — the one line at the top
    if(e.code==='night_dated'){ var f0=driveForecast(G,G.arkMark);
      /* v4.14: {fy} is a whole sentence — a year at this pace, or why there is no year yet */
      var fy0= f0.st==='ok' ? fill(T('fyOk'),{y:f0.y}) : fill(T('fyNone'),{w: f0.st==='settled'?fill(T('arkdReach'),{n:f0.n,r:f0.r}):(f0.st==='host'?fill(T('arkdHost'),{n:K.DRIVE_POP}):T('arkdStall'))});
      voice('night_dated','role_sci',{y:d.y,g:roman(G.arkMark),fy:fy0},{force:true,day:e.day,seq:e.seq}) }
    else if(e.code==='night_known'){ (U.gifts=U.gifts||[]).unshift({code:'ship'});   // PATH: the ship is opened — one plate, after whatever window stands (giftFlush), ahead of a ring's gift still waiting
      voice('night_known','role_sci',{r:roman(K.RING_LAST-1),g:roman(G.arkMark)},{force:true,day:e.day,seq:e.seq}) }   // v5.41
    else if(e.code==='door_opened') voice('door_opened','role_sci',{y:d.y,r:d.r,d:d.d},{force:true,day:e.day,seq:e.seq});
    else if(e.code==='ark_drive'){ voice('ark_drive','role_sci',{g:roman(d.g),w:d.w,y:d.y},{force:true,day:e.day,seq:e.seq});
      alexSay('ark_drive',fill(T('ax_ark_drive'),{g:roman(d.g)}),'happy',1.6,{force:true}) }   // v5.51: the three events silent since v5.49 speak through her box too
    else if(e.code==='doomsday'){ voice('doomsday','role_chief',{n:d.n,b:d.b,h:d.h},{force:true,day:e.day,seq:e.seq});
      alexSay('doomsday',fill(T('ax_doomsday'),{n:d.n}),'sad',1.6,{force:true}) }
    else if(e.code==='shift'&&d.k==='dated') voice('date_shift','role_chief',{y:G.night},{quiet:true,day:e.day,seq:e.seq});
    else if(e.code==='mutiny') voice('mutiny','role_captain',{hull:d.n,p:d.p},{seed:hash32(0x5c,d.n),day:e.day,seq:e.seq,sub:fill(T('pfHull'),{n:d.n,k:U.capt[d.n]||1})});
    else if(e.code==='colony_failed') voice('crash','role_captain',{hull:d.n,p:d.p},{seed:hash32(0x56,d.n),day:e.day,seq:e.seq,sub:fill(T('pfHull'),{n:d.n,k:U.capt[d.n]||1})});
    else if(e.code==='ship_written_off') voice('written_off','role_duty',{hull:d.n,crew:d.c},{quiet:true,day:e.day,seq:e.seq});
    else if(e.code==='ev_seam') voice('seam_more','role_head',{p:d.p,q:d.q,dep:d.dep},{quiet:true,seed:hash32(0x57,(+String(d.p).slice(1)||0)),day:e.day,seq:e.seq});
    else if(e.code==='ev_short') voice('seam_less','role_head',{p:d.p,q:d.q,dep:d.dep},{quiet:true,seed:hash32(0x58,(+String(d.p).slice(1)||0)),day:e.day,seq:e.seq});
    else if(e.code==='ev_rich') voice('seam_rich','role_head',{p:d.p,q:d.q,dep:d.dep},{quiet:true,seed:hash32(0x59,(+String(d.p).slice(1)||0)),day:e.day,seq:e.seq});
    else if(e.code==='ev_wreck') voice('wreck','role_head',{p:d.p,q:d.q,dep:d.dep},{quiet:true,seed:hash32(0x5a,(+String(d.p).slice(1)||0)),day:e.day,seq:e.seq});
    else if(e.code==='ev_disaster') voice('disaster','role_head',{p:d.p,q:d.q},{quiet:true,seed:hash32(0x5b,(+String(d.p).slice(1)||0)),day:e.day,seq:e.seq});
    else if(/^(fold|drag|storm|crisis|spoil)_(warn|start)$/.test(e.code)){ var dd={}; for(var qq in d) dd[qq]=d[qq]; if(dd.dep) dd.dep=DEP[U.lang][dd.dep]||dd.dep; if(dd.lobe!==undefined) dd.lobe=T('lobe'+dd.lobe);
      var evt=e.code.split('_')[0], evg=evt==='fold', evtxt=fill(LOG[U.lang][e.code],dd);
      /* v4.30 (Nikita, 11.10): the warning stops the desk on the whole screen; while the event runs, the bar on the chart blinks */
      if(/_warn$/.test(e.code)&&!U.ff) note({k:T('noteEvent'),title:evName(evt)+' · '+(d.lobe!==undefined?T('lobe'+d.lobe):T('earthNode')),body:evtxt,cls:evg?'good':'bad',snd:evg?'evgood':'evbad'});
      else SFX.play(evg?'evgood':'evbad') }   // v5.43: the event's start is the bar on the chart, no toast
    else if(e.code==='night_near'&&nearVoice(e,d)){}   // reviewer, 14.12: the journal line is written, and the warning itself goes on to the note below — with the strips gone the two voices had swallowed it
    else if(NOTE_CODES[e.code]&&!U.ff){ var nd={}; for(var nq in d) nd[nq]=d[nq]; if(nd.p&&planet(nd.p)) nd.p=pname(nd.p); if(e.code==='drive_mark'&&typeof nd.n==='number') nd.n=roman(nd.n-1);   // v4.42: «GENERATION II», as in the title — was «GENERATION 2»
      note(e.code==='drive_mark' ? {k:T('noteDrive'),title:fill(T('newGenTitle'),{g:roman(G.gen||0)}),body:fill(LOG[U.lang][e.code],nd)+' '+T('u_newGenBody'),cls:'good',snd:'evgood'}
                                 : {k:T('noteWarn'),title:T(NOTE_CODES[e.code]),body:fill(LOG[U.lang][e.code],nd),cls:'bad',snd:'crit'}) }
    else if(e.code==='kit_built') voice('kit_built','role_head',{p:d.p,t:roman(d.t-1),x:d.x},{quiet:true,seed:hash32(0x5d,(+String(d.p).slice(1)||0)+d.t*7),day:e.day,seq:e.seq});
    else if(e.code==='kit_starved') voice('kit_starved','role_head',{p:d.p,t:roman(d.t-1)},{quiet:true,seed:hash32(0x5e,(+String(d.p).slice(1)||0)),day:e.day,seq:e.seq});
    else if(e.code==='colony_founded'){ U.founded++; voice('colony_founded','role_head',{pop:d.pop,p:d.p},{seed:hash32(0x51,(+String(d.p).slice(1)||0)),day:e.day,seq:e.seq}) }
    else if(e.code==='ship_missing'){ var sm=shipById(G,d.n); voice('ship_missing','role_duty',{hull:d.n,crew:sm?sm.crew:0},{day:e.day,seq:e.seq}) }
    else if(e.code==='evacuated'||e.code==='evac_partial') voice('evacuated','role_head',{pop:d.pop,p:d.p},{seed:hash32(0x52,(+String(d.p).slice(1)||0)),day:e.day,seq:e.seq});
    else if((e.code==='launch_colony'||e.code==='launch_evac')&&G.night){ var sh=shipById(G,d.n); if(sh&&sh.total*2>nightLeft(G)){ voice('last_flight','role_captain',{hull:d.n},{force:true,seed:hash32(0x54,d.n),day:e.day,seq:e.seq,sub:fill(T('pfHull'),{n:d.n,k:U.capt[d.n]||1})});
      if(!AX.heard.last_flight){ AX.heard.last_flight=true; alexSay('last_flight',T('ax_last_flight'),'sad',1.6,{force:true}) } } }   // said once: a hull that cannot be back is not news every time
  }
  U.voiceSeq=maxSeq;
  // captains: a crossing longer than a career hands the hull to the next one
  for(i=0;i<G.ships.length;i++){ var s=G.ships[i];
    if(s.mode==='transit'){ if(!U.voy[s.id]) U.voy[s.id]=G.day }
    else if(s.mode==='idle'&&s.at==='earth'&&U.voy[s.id]){ var dur=G.day-U.voy[s.id]; delete U.voy[s.id];
      if(dur>=CAPT_TENURE){ U.capt[s.id]=(U.capt[s.id]||1)+1; voice('captain_new','role_captain',{hull:s.id,k:U.capt[s.id]},{seed:hash32(0x55,s.id*1000+U.capt[s.id]),sub:fill(T('pfHull'),{n:s.id,k:U.capt[s.id]})}) } }
    else if(s.mode==='dead'||s.mode==='missing'){ delete U.voy[s.id] }
  }
}

/* ---------- the chart in 3D (v5.05, Nikita 06.11: «каркас», «переноси в игру» — design/map3d/e-hybrid.html v3) ----------
   A canvas (#map3d) under the SVG (#map): space, a floor of hex plates with the rings and the lobes on it, the lines foot to foot, the hulls,
   the worlds on stems (height = people) with wire spheres. The SVG on top keeps what the player clicks and reads: one .wd per world at its
   sphere, its name and its people, its alarms — the tip, the tutorial's cut-outs and the scenarios find the worlds where they always did.
   Plane: X right, Z toward the viewer (the old chart's y), Y up; Earth at 0. A world stands on a circle of its ring at its angle, pushed
   apart at POS_GAP (v4.35). The camera: a target on the plane, yaw, pitch (90° = straight down), distance; it fits the visible rings by itself
   until the player turns, moves or zooms it (− + ALL: ALL fits again). */
var CAM={tx:0,tz:0,yaw:0,pitch:52,dist:1700,fov:38}, CFIT=true, CFITK='', MAPDRAGGED=false;
var M3D={W:1,H:1,VP:null,dpr:1,fk:'',ok:'',HX:null,HXR:0,LAY:null,NEB:null,last:0,dirty:true};
var P3={}, P3N=-1, POS_GAP=28, H0=14, HK=1.0, HSTEM=60, RS=11, RF=8, HEXR=46, HUBC='#E040FB', PARTS_BODY='#2F5BD3';
function p3(p){ if(P3N!==PLANETS.length||!P3[p.id]) layout3(); return P3[p.id] }
function layout3(){ var Ls=PLANETS.map(function(q){ var R=SECTORS[q.sec].r; return {id:q.id,x:Math.cos(q.ang)*R,z:Math.sin(q.ang)*R} });
  for(var it=0;it<40;it++){ var moved=false;
    for(var i=0;i<Ls.length;i++) for(var j=i+1;j<Ls.length;j++){ var a=Ls[i], b=Ls[j], dx=b.x-a.x, dz=b.z-a.z, d=Math.hypot(dx,dz)||0.01;
      if(d<POS_GAP){ var k=(POS_GAP-d)/2/d; a.x-=dx*k; a.z-=dz*k; b.x+=dx*k; b.z+=dz*k; moved=true } }
    if(!moved) break }
  P3={}; Ls.forEach(function(o){ P3[o.id]={x:o.x,z:o.z} }); P3N=PLANETS.length }
/* v5.17 (Nikita 12.11: «вместо населения возле имени планеты писать процентаж жилы и чтобы цвет менялся»): what is left of the seam it was born with */
function seamLeftP(q){ var r=G.reserves[q.id]; return (isHub(G,q.id)||q.kind==='works'||!q.res0||r===Infinity)?null:Math.max(0,Math.min(100,Math.round(r/q.res0*100))) }
function seamPct(q){ var v=seamLeftP(q); return v===null?'':' '+v+'%' }
function seamCol(q){ var v=seamLeftP(q); return v>=50?C.food:v>=20?C.people:v>0?C.red:C.mid }
/* v5.19 (Nikita 12.11: «кол-во людей на планете вообще погоды не делает» → «ровные»): every settled world stands on a stem of one height; a free one lies low over its footprint */
function wH(pid){ var c=G.colonies[pid]; return c?H0+HSTEM*HK+RS:RF }
function node3(n){ if(!n) return null; if(n==='earth') return [0,0,0]; var pp=planet(n); if(!pp) return null; var q=p3(pp); return [q.x,0,q.z] }
function outerR(){ return secRadius(Math.max(0,visRings()-1)) }

/* matrices, column-major as GL */
function m3persp(fov,asp,n,f){ var t=1/Math.tan(fov/2), nf=1/(n-f); return [t/asp,0,0,0, 0,t,0,0, 0,0,(f+n)*nf,-1, 0,0,2*f*n*nf,0] }
function m3sub(a,b){ return [a[0]-b[0],a[1]-b[1],a[2]-b[2]] } function m3dot(a,b){ return a[0]*b[0]+a[1]*b[1]+a[2]*b[2] }
function m3cross(a,b){ return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]] } function m3norm(a){ var l=Math.hypot(a[0],a[1],a[2])||1; return [a[0]/l,a[1]/l,a[2]/l] }
function m3look(e,c,u){ var z=m3norm(m3sub(e,c)), x=m3norm(m3cross(u,z)), y=m3cross(z,x);
  return [x[0],y[0],z[0],0, x[1],y[1],z[1],0, x[2],y[2],z[2],0, -m3dot(x,e),-m3dot(y,e),-m3dot(z,e),1] }
function m3mul(a,b){ var o=new Array(16); for(var c=0;c<4;c++) for(var r=0;r<4;r++){ var s=0; for(var k=0;k<4;k++) s+=a[k*4+r]*b[c*4+k]; o[c*4+r]=s } return o }
function camUpdate(){ var ph=CAM.pitch*Math.PI/180, th=CAM.yaw*Math.PI/180;
  var e=[CAM.tx+CAM.dist*Math.cos(ph)*Math.sin(th), CAM.dist*Math.sin(ph), CAM.tz+CAM.dist*Math.cos(ph)*Math.cos(th)];
  var up=CAM.pitch>89?[-Math.sin(th),0,-Math.cos(th)]:[0,1,0];
  M3D.VP=m3mul(m3persp(CAM.fov*Math.PI/180,M3D.W/M3D.H,20,30000),m3look(e,[CAM.tx,0,CAM.tz],up)) }
/* a point of the plane's space → desk px inside the map box (w: the depth, for sizes) */
function prj(p){ var m=M3D.VP, x=p[0],y=p[1],z=p[2];
  var cx=m[0]*x+m[4]*y+m[8]*z+m[12], cy=m[1]*x+m[5]*y+m[9]*z+m[13], cw=m[3]*x+m[7]*y+m[11]*z+m[15];
  if(cw<=1) return null; return {x:(cx/cw+1)/2*M3D.W, y:(1-cy/cw)/2*M3D.H, w:cw} }
function pxPer(w){ return M3D.H/(2*w*Math.tan(CAM.fov*Math.PI/360)) }
/* v5.08: the box's size comes from a ResizeObserver — reading clientWidth every frame of a turn made the browser lay the page out again */
function m3size(){ var mb=el('mapbox'), cv=el('map3d');
  if(!M3D.ro&&window.ResizeObserver){ M3D.ro=new ResizeObserver(function(){ M3D.bw=mb.clientWidth; M3D.bh=mb.clientHeight; M3D.dirty=true; if(G) drawMap() }); M3D.ro.observe(mb); M3D.bw=mb.clientWidth; M3D.bh=mb.clientHeight }
  var W=Math.max(1,M3D.ro?M3D.bw:mb.clientWidth), H=Math.max(1,M3D.ro?M3D.bh:mb.clientHeight), dpr=Math.min(window.devicePixelRatio||1,2)*appZoom();
  if(W!==M3D.W||H!==M3D.H||Math.abs(dpr-M3D.dpr)>0.01||cv.width!==Math.round(W*dpr)){ M3D.W=W; M3D.H=H; M3D.dpr=dpr; cv.width=Math.round(W*dpr); cv.height=Math.round(H*dpr); M3D.fk=''; M3D.ok=''; M3D.NEB=null } }
/* the visible chart in the frame with room for the names: aim at its middle, back off until every world and its footprint sit inside */
function camFit(){ var vis=PLANETS.filter(function(q){ return secVis(q.sec) }), R=outerR();
  var xs=[0,-R*0.6,R*0.6], zs=[0,-R*0.6,R*0.6]; vis.forEach(function(q){ var a=p3(q); xs.push(a.x); zs.push(a.z) });
  CAM.tx=(Math.min.apply(null,xs)+Math.max.apply(null,xs))/2; CAM.tz=(Math.min.apply(null,zs)+Math.max.apply(null,zs))/2;
  CAM.yaw=0; CAM.pitch=M3D.W/M3D.H<0.8?70:52; CAM.dist=300;
  var side=Math.min(110,M3D.W*0.1), top=40, bot=30;
  for(var it=0;it<120;it++){ camUpdate(); var ok=true;
    vis.forEach(function(q){ if(!ok) return; var a=p3(q); [prj([a.x,wH(q.id),a.z]),prj([a.x,0,a.z])].forEach(function(s){ if(!s||s.x<side||s.x>M3D.W-side||s.y<top||s.y>M3D.H-bot) ok=false }) });
    if(ok) break; CAM.dist*=1.05 } }
function camTurn(dx,dy){ CAM.yaw-=dx*0.25; CAM.pitch=Math.max(14,Math.min(89.5,CAM.pitch+dy*0.25)); CFIT=false }
function camPan(dx,dy){ camUpdate(); var s=1/pxPer(CAM.dist), th=CAM.yaw*Math.PI/180, sp=Math.max(0.35,Math.sin(CAM.pitch*Math.PI/180));
  CAM.tx-=(dx*Math.cos(th)+dy*Math.sin(th)/sp)*s; CAM.tz-=(-dx*Math.sin(th)+dy*Math.cos(th)/sp)*s;
  var r=Math.hypot(CAM.tx,CAM.tz), lim=outerR()+200; if(r>lim){ CAM.tx*=lim/r; CAM.tz*=lim/r } CFIT=false }
function camZoom(f){ CAM.dist=Math.max(220,Math.min(12000,CAM.dist*f)); CFIT=false }

/* ---------- the state of a world, as the map, the list and the advisor see it ---------- */
function isDead(pid){ var p=planet(pid); return !!G.colonies[pid]&&!G.colonies[pid].hub&&p.kind!=='works'&&G.reserves[pid]!==Infinity&&G.reserves[pid]<=0&&pileLeft(G,pid)<1 }
/* v5.31 (Nikita's run 16.11, p.24: «когда планета стала хабом, но истощилась. Она должна поменять свой шарик по цвету. Сейчас она просит
   эвакуации и говорит, что жилы нет»): a hub on a dead seam goes on working as a hub — her sphere, stem and footprint take the hub's colour,
   the advisor and the Worlds list do not call her a dead seam, the card's dot is not red. The rule of the evacuation is not touched */
function dryHub(pid){ var c=G.colonies[pid]; return !!c&&!!c.hub&&isDry(pid) }
function isDry(pid){ var p=planet(pid); return !!G.colonies[pid]&&p.kind!=='works'&&G.reserves[pid]!==Infinity&&G.reserves[pid]<=0 }
function worksHungry(pid){ var p=planet(pid), c=G.colonies[pid]; if(!c||p.kind!=='works') return null;
  var fr=feedRates(G,pid), ym=(c.store.metal||0)/Math.max(0.01,fr.metal||0), yf=(c.store.food||0)/Math.max(0.01,fr.food||0);
  return {metal:ym, food:yf, low:Math.min(ym,yf), idle:(c.idleWorks||0)} }
/* what the works burn a year and what the line brings of each, in the order the hold is filled (needsOf: fuel, metal, food) */
function feedSplit(pid){ var fr=feedRates(G,pid), f=lineFit(G,pid), left=f?f.carries:0, out={};
  (needsOf(G,pid)||[]).forEach(function(k){ var n=fr[k]||0, b=Math.min(n,left); left-=b; out[k]={need:n,brings:b} });
  return out }
/* v5.30 (Nikita's run 16.11, p.2: «когда начинаю строить судно для линии я хочу, чтобы ползунок… тоже сразу заполнился. Так кажется
   будто ничего не происходит»): what the hulls coming to this line will carry a year — the ones in the yards for it, the ones told to take
   it or to move here. A hull that already flies the line is lineRate's; this is drawn apart from it (hatched), not added to it */
function lineSoon(pid){ var y=0;
  G.ships.forEach(function(s){ if(s.mode==='dead'||s.mode==='missing'||s.mutiny||(s.from===pid&&s.to)) return;
    if(s.moveTo&&s.moveTo!==pid) return;   // told to move elsewhere after she was queued here: lineFit does not count her either (reviewer v5.30)
    if((s.pend&&s.pend.from===pid)||(s.lineFor===pid&&s.mode==='building')||s.moveTo===pid) y+=hullYield(G,pid,s) });
  return y }
/* v5.31 (Nikita 16.11 on v5.30: «ограничиваем»): what a hull would ADD to the line a year, not what she can carry — on a world that gives
   4.1 a hull of 8.8 said «+8.8». No more than what the line still lacks (lineFit: what the world gives, or what a works burns, less the
   hulls flying it and the ones coming); on a dead seam the pile on the surface is what is left to carry. 0 = the line carries it all */
function lineGain(pid,s){ var y=hullYield(G,pid,s), f=lineFit(G,pid), lr=lineRate(G,pid); if(!f||!lr) return y;
  return Math.max(0,Math.min(y,lr.dry?lr.sitting-f.carries:f.gap)) }
function gainTag(pid,s){ var g=lineGain(pid,s); return '<b class="ay'+(g<0.05?' z':'')+'">'+esc(fill(T('u_lineAdds'),{n:dec(g)}))+'</b>' }
/* v5.44 (Nikita 19.11: «когда перевожу судно на другую планету, ползунок пропускаемости линии пусть тоже отнимается, а то я не понимаю сколько ушло»):
   a hull told to move (s.moveTo) keeps flying her old line until she docks (core, v4.32) — the old line's bar took her off only then. What she
   carries a year is taken off the figure and the bar at once and drawn hatched, grey, the way the coming ones are drawn on the new line */
function lineLeave(pid){ var y=0;
  G.ships.forEach(function(s){ if(s.mode==='dead'||s.mode==='missing'||s.from!==pid||!s.to||!s.moveTo||s.moveTo===pid) return;
    y+=s.cap/Math.max(1,legDays(G,s.from,s.to,s)*2) });
  return y }
/* v5.47 (Nikita 30.11: «when line brings bar is 100 or more i wanna see any nice look notification and sound»). The planned figure of the
   line — the hulls on it and the ones coming (lineFit), as the works' «Line brings» counts it: true — covered, false — short, null —
   nothing to carry (no world yet, a dead seam without a hub). now: by the hulls already flying alone. Asked only around the player's own
   order (doAct): lines cross 100% all the time, a background event would be noise */
var COVER=0.995;   // the share the screen rounds to 100%
function lineCovered(pid,now){ var c=G.colonies[pid]; if(!c||(isDry(pid)&&!c.hub)) return null; var f=lineFit(G,pid); if(!f||f.need<=0.001) return null;
  return f.carries-(now?lineSoon(pid):0)>=f.need*COVER }
/* v5.47 (Nikita 30.11: «suggestion from the game like assign or build this ship … light weight and not like a solid tip or rule»): one quiet
   mark on one hull — the advisor's own choice (core lineHelp): a free hull at Earth, else a spare one off another line, else the smallest
   new one that can be ordered now. fit: it closes the gap alone. Nothing is selected for the player */
function lineSug(pid){ if(lineCovered(pid)!==false) return null;
  var h=lineHelp(G,pid,{noMove:!can('fleet'),cls:function(k){ return can('order')&&clsSeen(k)&&orderCheck(G,pid,k,orderHull(G,k,pid))==='ok' }});
  if(h) h.fit=h.add>=h.gap*COVER; return h }
function sugTag(h){ return '<em class="sugm">'+esc(T(h.fit?'u_sugFit':'u_sugMost'))+'</em>' }
function leaveTag(v){ return v>0.005?'<span class="soon leave" title="'+attr(T('u_lineLeave'))+'"><i></i>−'+dec(v)+'</span>':'' }
function soonTag(v){ return v>0.005?'<span class="soon" title="'+attr(T('u_lineSoon'))+'"><i></i>+'+dec(v)+'</span>':'' }
function wst(pid){ var c=G.colonies[pid];
  if(G.ghost&&G.ghost[pid]) return enRoute(G,pid)?'settling':'ghost';   // v5.35: settlers on their way to found a hub there
  if(!c) return enRoute(G,pid)?'settling':'free';
  if(isDead(pid)) return 'dead';
  var ll=lastLift(G,pid); if(ll&&ll.st==='cut') return 'cut';
  var wh=worksHungry(pid); if(wh&&wh.idle>5) return 'starve';
  if(!onLine(G,pid).length) return 'noline';
  if(isDry(pid)&&!c.hub) return 'dry';
  if(lineThin(pid)) return 'half';
  return 'ok' }
/* Nikita, 26.10 («линия возит меньше или больше на 1 единицу, а уже уведомление»): a line speaks when it matters. Short: it carries
   under half of what it must, or Earth's stock of this resource runs out soon at today's pace. Works: under FORGE_WARN of what they burn,
   at once and not after 90 idle years (forge-stat, 02.11: a thin line is the main reason the works stand). Too many hulls: SPARE_WARN times the need */
var THIN_WARN=0.5, RUNOUT_YEARS=100, FORGE_WARN=FEED_THIN, SPARE_WARN=2, SEAM_YEARS=80;
function earthRunout(res){ var t=trend(res); return t!==null&&t<-0.05&&G.earth[res]/-t<RUNOUT_YEARS }
function lineThin(pid){ var f=lineFit(G,pid), lr=lineRate(G,pid); if(!f||!lr||f.gap<=0.01) return false;
  if(planet(pid).kind==='works') return f.carries<f.need*FORGE_WARN;   // v4.38: a hull in the yards for the line counts
  return lr.piling&&lr.sitting>FIT_PILE&&(f.carries<f.need*THIN_WARN||earthRunout(lr.dep)) }
function seamYears(pid){ var c=G.colonies[pid], p=planet(pid); if(!c||p.kind==='works'||G.reserves[pid]===Infinity||G.reserves[pid]<=0) return Infinity; var r=c.pop*p.rich*prodOf(p)*rateMult(c); return r>0.001?G.reserves[pid]/r:Infinity }
var BAD_ST={dead:1,cut:1,starve:1};

/* ---------- the map ---------- */
function m3rgb(h){ return parseInt(h.slice(1,3),16)+','+parseInt(h.slice(3,5),16)+','+parseInt(h.slice(5,7),16) }
function m3ring(cx,cy,cz,rad,n,a0,a1){ var p=[]; a0=a0||0; a1=a1===undefined?Math.PI*2:a1; for(var i=0;i<=n;i++){ var a=a0+(a1-a0)*i/n; p.push([cx+Math.cos(a)*rad,cy,cz+Math.sin(a)*rad]) } return p }
function m3path(x,pts,close){ x.beginPath(); var on=false, m=M3D.VP, W2=M3D.W/2, H2=M3D.H/2;   // prj's math inline: no object a point (hot)
  for(var i=0;i<pts.length;i++){ var p=pts[i], X=p[0], Y=p[1], Z=p[2], cw=m[3]*X+m[7]*Y+m[11]*Z+m[15]; if(cw<=1){ on=false; continue }
    var sx=((m[0]*X+m[4]*Y+m[8]*Z+m[12])/cw+1)*W2, sy=(1-(m[1]*X+m[5]*Y+m[9]*Z+m[13])/cw)*H2; if(on) x.lineTo(sx,sy); else x.moveTo(sx,sy); on=true }
  if(close) x.closePath() }
/* a horizontal circle straight into a path (the same points as m3path(x,m3ring(…)), without the arrays) */
function m3pathRing(x,cx,cy,cz,rad,n,close){ x.beginPath(); var on=false, m=M3D.VP, W2=M3D.W/2, H2=M3D.H/2;
  for(var i=0;i<=n;i++){ var an=Math.PI*2*i/n, X=cx+Math.cos(an)*rad, Z=cz+Math.sin(an)*rad, cw=m[3]*X+m[7]*cy+m[11]*Z+m[15]; if(cw<=1){ on=false; continue }
    var sx=((m[0]*X+m[4]*cy+m[8]*Z+m[12])/cw+1)*W2, sy=(1-(m[1]*X+m[5]*cy+m[9]*Z+m[13])/cw)*H2; if(on) x.lineTo(sx,sy); else x.moveTo(sx,sy); on=true }
  if(close) x.closePath() }
function m3glow(x,col,b,post){ x.shadowColor='rgba('+col+',.9)'; x.shadowBlur=b; x._post=!!post }
/* space: three star layers and a nebula, made once per size; drawn each frame with a little parallax on turning */
function m3rnd(seed){ return function(){ seed=(seed*16807)%2147483647; return seed/2147483647 } }
function m3space(){ var T=1024;
  if(!M3D.LAY) M3D.LAY=[{k:.10,n:420,a:.35,sz:.8,seed:11},{k:.22,n:160,a:.55,sz:1.2,seed:23},{k:.40,n:45,a:.85,sz:1.7,seed:37}].map(function(L){
    var c=document.createElement('canvas'); c.width=c.height=T; var g=c.getContext('2d'), r=m3rnd(L.seed*7919);
    for(var i=0;i<L.n;i++){ var px=r()*T, py=r()*T, q=r(), a=L.a*(.4+q*.6), s=L.sz*(q>.9?1.6:1), tint=r();
      g.fillStyle=tint<.15?'rgba(190,205,255,'+a+')':(tint<.25?'rgba(255,225,190,'+a+')':'rgba(242,241,236,'+a+')'); g.fillRect(px,py,s,s);
      if(L.k>.3&&q>.8){ var gr=g.createRadialGradient(px,py,0,px,py,s*4); gr.addColorStop(0,'rgba(242,241,236,'+(a*.25)+')'); gr.addColorStop(1,'rgba(242,241,236,0)'); g.fillStyle=gr; g.fillRect(px-s*4,py-s*4,s*8,s*8) } }
    return {c:c,k:L.k,T:T} });
  var W=M3D.W, H=M3D.H, N=M3D.NEB=document.createElement('canvas'); N.width=Math.round(W*1.4); N.height=Math.round(H*1.4); var n=N.getContext('2d'), r=m3rnd(4242);
  n.fillStyle='#050506'; n.fillRect(0,0,N.width,N.height);
  [['70,40,120',.13],['40,70,130',.10],['90,40,110',.08],['30,50,90',.10],['60,30,100',.07]].forEach(function(c){ var cx=r()*N.width, cy=r()*N.height*.8, rad=(.25+r()*.35)*Math.max(N.width,N.height);
    var g=n.createRadialGradient(cx,cy,0,cx,cy,rad); g.addColorStop(0,'rgba('+c[0]+','+c[1]+')'); g.addColorStop(.5,'rgba('+c[0]+','+(c[1]*.4)+')'); g.addColorStop(1,'rgba('+c[0]+',0)'); n.fillStyle=g; n.fillRect(0,0,N.width,N.height) }) }
function m3hexes(FR){ if(M3D.HX&&M3D.HXR>=FR) return M3D.HX; var L=[], n=Math.ceil(FR/(HEXR*1.5))+2;
  for(var r=-n;r<=n;r++) for(var q=-2*n;q<=2*n;q++){ var hx=Math.sqrt(3)*HEXR*(q+r/2), hz=1.5*HEXR*r, d=Math.hypot(hx,hz); if(d<FR) L.push([hx,hz,d]) }
  M3D.HX=L; M3D.HXR=FR; return L }
/* ---------- v5.08: the chart through WebGL ----------
   Nikita 09.11 («на планшете в Chrome лагает… при поворотах лагает нереально… Переводи. Я не хочу костыли с проблемами»): the 2D canvas
   gave the GPU a command for every line, plate and shadow — thousands a frame, a shadow a pass of its own. The scene is the same code as
   before, in the same order, but it draws into M3R recorders that turn it into triangles: a line is a strip with mitred joins and a 1 px
   soft edge, a fill a fan, a dash is cut on the way. A frame is a handful of draw calls. The ~1000 plates are built once (M3D.HX) and
   projected by the GPU. The glow is the glowing strokes' own triangles drawn into a half-size buffer and blurred there (sizes as the old
   shadows: 4, 6, 8–10, 12–14), under the sharp strokes, or over them for what was drawn after a sphere's body (pre / post).
   Space: the nebula and three star layers as textures. No WebGL — no chart canvas (the names and alarms on the SVG stay). */
var GLR=null;
var M3SH={
 line:['attribute vec2 a_p; attribute vec2 a_dh; attribute vec4 a_c; uniform vec2 u_res; varying vec4 v_c; varying vec2 v_dh;'+
   'void main(){ gl_Position=vec4(a_p.x/u_res.x*2.0-1.0,1.0-a_p.y/u_res.y*2.0,0.0,1.0); v_c=a_c; v_dh=a_dh; }',
   'precision mediump float; varying vec4 v_c; varying vec2 v_dh;'+
   'void main(){ float a=v_c.a*clamp(v_dh.y+0.5-abs(v_dh.x),0.0,1.0); gl_FragColor=vec4(v_c.rgb*a,a); }'],
 hex:['attribute vec2 a_c; attribute vec3 a_j; uniform mat4 u_vp; uniform vec2 u_css; uniform float u_dpr; uniform vec2 u_hv[6]; uniform float u_mode; uniform float u_hw; uniform float u_al;'+
   'varying float v_a; varying vec2 v_dh;'+
   'vec3 pj(vec2 p){ vec4 c=u_vp*vec4(p.x,0.0,p.y,1.0); return vec3((c.x/c.w+1.0)*0.5*u_css.x*u_dpr,(1.0-c.y/c.w)*0.5*u_css.y*u_dpr,c.w); }'+
   'void main(){ float bad=0.0; for(int i=0;i<6;i++){ vec4 c=u_vp*vec4(a_c.x+u_hv[i].x,0.0,a_c.y+u_hv[i].y,1.0); if(c.w<=1.0) bad=1.0; }'+
   ' int j=int(a_j.x+0.5), jp=int(mod(a_j.x+5.0,6.0)+0.5), jn=int(mod(a_j.x+1.0,6.0)+0.5); vec3 p1=pj(a_c+u_hv[j]); vec2 pos=p1.xy; v_dh=vec2(0.0,10000.0);'+
   ' if(u_mode>0.5){ vec3 p0=pj(a_c+u_hv[jp]), p2=pj(a_c+u_hv[jn]); vec2 e0=normalize(p1.xy-p0.xy), e1=normalize(p2.xy-p1.xy), n0=vec2(-e0.y,e0.x), n1=vec2(-e1.y,e1.x), m=normalize(n0+n1);'+
   '   float o=u_hw+1.0; pos=p1.xy+m*(o/max(dot(m,n1),0.25))*a_j.y; v_dh=vec2(o*a_j.y,u_hw); }'+
   ' v_a=u_al*a_j.z; vec2 r=u_css*u_dpr; gl_Position=bad>0.5?vec4(2.0,2.0,2.0,1.0):vec4(pos.x/r.x*2.0-1.0,1.0-pos.y/r.y*2.0,0.0,1.0); }',
   'precision mediump float; uniform vec3 u_col; varying float v_a; varying vec2 v_dh;'+
   'void main(){ float a=v_a*clamp(v_dh.y+0.5-abs(v_dh.x),0.0,1.0); gl_FragColor=vec4(u_col*a,a); }'],
 tex:['attribute vec2 a_p; uniform vec4 u_rect; uniform vec2 u_res; uniform vec4 u_uv; varying vec2 v_t;'+
   'void main(){ vec2 p=u_rect.xy+a_p*u_rect.zw; gl_Position=vec4(p.x/u_res.x*2.0-1.0,1.0-p.y/u_res.y*2.0,0.0,1.0); v_t=u_uv.xy+a_p*u_uv.zw; }',
   'precision mediump float; uniform sampler2D u_t; varying vec2 v_t; void main(){ gl_FragColor=texture2D(u_t,v_t); }'],
 blur:['attribute vec2 a_p; varying vec2 v_t; void main(){ gl_Position=vec4(a_p*2.0-1.0,0.0,1.0); v_t=a_p; }',
   'precision mediump float; uniform sampler2D u_t; uniform vec2 u_d; uniform float u_w[13]; uniform float u_r; uniform float u_k; varying vec2 v_t;'+
   'void main(){ vec4 acc=texture2D(u_t,v_t)*u_w[0]; for(int i=1;i<13;i++){ if(float(i)>u_r) break; acc+=(texture2D(u_t,v_t+u_d*float(i))+texture2D(u_t,v_t-u_d*float(i)))*u_w[i]; } gl_FragColor=min(acc*u_k,vec4(1.0)); }'],
 sky:['attribute vec2 a_p; void main(){ gl_Position=vec4(a_p*2.0-1.0,0.0,1.0); }',
   'precision mediump float; uniform sampler2D u_n; uniform sampler2D u_l0; uniform sampler2D u_l1; uniform sampler2D u_l2; uniform vec2 u_res; uniform float u_dpr; uniform vec4 u_nr; uniform vec2 u_o0; uniform vec2 u_o1; uniform vec2 u_o2;'+
   'uniform vec2 u_rc; uniform vec2 u_cs;'+
   'vec4 ov(vec4 b,vec4 t){ return t+b*(1.0-t.a); }'+
   // v5.38 (п. 19): the sky turns slowly about the middle of the chart; the nebula fades out at its own edge (it had a seam there)
   'void main(){ vec2 p0=vec2(gl_FragCoord.x,u_res.y-gl_FragCoord.y), d=p0-u_rc; vec2 p=u_rc+vec2(d.x*u_cs.x-d.y*u_cs.y,d.x*u_cs.y+d.y*u_cs.x);'+
   ' vec2 nu=(p-u_nr.xy)/u_nr.zw; vec4 c=vec4(5.0/255.0,5.0/255.0,6.0/255.0,1.0);'+
   ' vec2 e=smoothstep(0.0,0.1,nu)*smoothstep(0.0,0.1,1.0-nu); c=mix(c,texture2D(u_n,clamp(nu,0.0,1.0)),e.x*e.y); vec2 q=p/u_dpr/1024.0;'+
   ' c=ov(c,texture2D(u_l0,q+u_o0)); c=ov(c,texture2D(u_l1,q+u_o1)); c=ov(c,texture2D(u_l2,q+u_o2)); gl_FragColor=c; }']};
function m3glInit(){ var cv=el('map3d'), gl=null;
  try{ gl=cv.getContext('webgl',{alpha:false,antialias:false,depth:false,stencil:false,premultipliedAlpha:true,preserveDrawingBuffer:false}) }catch(e){}
  if(!gl){ GLR=false; return false }
  function sh(t,src){ var o=gl.createShader(t); gl.shaderSource(o,src); gl.compileShader(o); if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o }
  function prog(k){ var p=gl.createProgram(); gl.attachShader(p,sh(gl.VERTEX_SHADER,M3SH[k][0])); gl.attachShader(p,sh(gl.FRAGMENT_SHADER,M3SH[k][1])); gl.linkProgram(p);
    if(!gl.getProgramParameter(p,gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); var u={}, a={}, i, n;
    n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS); for(i=0;i<n;i++){ var nm=gl.getActiveUniform(p,i).name.replace('[0]',''); u[nm]=gl.getUniformLocation(p,nm) }
    n=gl.getProgramParameter(p,gl.ACTIVE_ATTRIBUTES); for(i=0;i<n;i++){ var an=gl.getActiveAttrib(p,i).name; a[an]=gl.getAttribLocation(p,an) } return {p:p,u:u,a:a} }
  var R={gl:gl,P:{line:prog('line'),hex:prog('hex'),tex:prog('tex'),blur:prog('blur'),sky:prog('sky')},quad:gl.createBuffer(),hexV:gl.createBuffer(),hexI:gl.createBuffer(),hexN:0,hexR:-1,
    tex:{},T:null,lost:false};
  gl.bindBuffer(gl.ARRAY_BUFFER,R.quad); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,0,1,1,0,1,1]),gl.STATIC_DRAW);
  cv.addEventListener('webglcontextlost',function(e){ e.preventDefault(); R.lost=true });
  cv.addEventListener('webglcontextrestored',function(){ GLR=null; M3D.fk=''; M3D.ok=''; M3D.dirty=true });
  gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  GLR=R; return R }
/* a recorder: the part of the canvas 2D interface the scene uses, into triangles (x, y device px; d, hw: the line's soft edge; rgba bytes) */
var M3COL={};
function m3col(s){ var c=M3COL[s]; if(c) return c; var m;
  if(s.charAt(0)==='#') c=[parseInt(s.slice(1,3),16),parseInt(s.slice(3,5),16),parseInt(s.slice(5,7),16),1];
  else if((m=/rgba?\(([^)]*)\)/.exec(s))){ var p=m[1].split(','); c=[+p[0],+p[1],+p[2],p.length>3?+p[3]:1] } else c=[255,255,255,1];
  M3COL[s]=c; return c }
function M3R(){ this.buf=new ArrayBuffer(1<<18); this.f=new Float32Array(this.buf); this.u8=new Uint8Array(this.buf); this.n=0; this.vbo=null; this.up=-1;
  this.k=1; this.P=[]; this.S=null; this.lineWidth=1; this.strokeStyle='#000'; this.fillStyle='#000'; this.globalAlpha=1; this.dash=[]; this.shadowBlur=0; this.shadowColor='rgba(0,0,0,0)'; this._post=false; this.G=null; this.bx=[1e9,1e9,-1e9,-1e9] }
M3R.prototype={
  reset:function(){ this.n=0; this.up=-1; this.bx=[1e9,1e9,-1e9,-1e9]; this.P=[]; this.S=null; this.dash=[]; this.shadowBlur=0; this._post=false; this.globalAlpha=1; if(this.G) for(var k in this.G) this.G[k].reset() },
  room:function(v){ if((this.n+v)*20<=this.buf.byteLength) return; var nb=new ArrayBuffer(Math.max(this.buf.byteLength*2,(this.n+v)*20*2)); new Uint8Array(nb).set(this.u8.subarray(0,this.n*20)); this.buf=nb; this.f=new Float32Array(nb); this.u8=new Uint8Array(nb) },
  v:function(x,y,d,hw,c,a){ var i=this.n*5, b=this.n*20+16; this.f[i]=x; this.f[i+1]=y; this.f[i+2]=d; this.f[i+3]=hw; this.u8[b]=c[0]; this.u8[b+1]=c[1]; this.u8[b+2]=c[2]; this.u8[b+3]=Math.max(0,Math.min(255,Math.round(a*255))); this.n++ },
  setTransform:function(a){ this.k=a }, beginPath:function(){ this.P=[]; this.S=null },
  moveTo:function(x,y){ this.S=[x*this.k,y*this.k]; this.P.push(this.S) },
  lineTo:function(x,y){ if(!this.S) return this.moveTo(x,y); this.S.push(x*this.k,y*this.k) },
  closePath:function(){ if(this.S) this.S.closed=true },
  arc:function(cx,cy,r,a0,a1){ var k=this.k, full=Math.abs(a1-a0)>=Math.PI*2-1e-6, n=Math.max(16,Math.min(96,Math.ceil(r*k*0.7))), i, e=full?a0+Math.PI*2:a1;
    if(!this.S||full){ this.S=[]; this.P.push(this.S) } for(i=0;i<=n-(full?1:0);i++){ var a=a0+(e-a0)*i/n; this.S.push((cx+Math.cos(a)*r)*k,(cy+Math.sin(a)*r)*k) } if(full) this.S.closed=true },
  setLineDash:function(d){ this.dash=d.slice() }, getLineDash:function(){ return this.dash.slice() },
  fillRect:function(x,y,w,h){ var k=this.k, c=m3col(this.fillStyle), a=c[3]*this.globalAlpha; this.room(6); x*=k; y*=k; w*=k; h*=k;
    this.v(x,y,0,1e4,c,a); this.v(x+w,y,0,1e4,c,a); this.v(x,y+h,0,1e4,c,a); this.v(x,y+h,0,1e4,c,a); this.v(x+w,y,0,1e4,c,a); this.v(x+w,y+h,0,1e4,c,a) },
  fill:function(){ var c=m3col(this.fillStyle), a=c[3]*this.globalAlpha, i, j;
    for(i=0;i<this.P.length;i++){ var S=this.P[i], n=S.length/2; if(n<3) continue; this.room((n-2)*3);
      for(j=1;j<n-1;j++){ this.v(S[0],S[1],0,1e4,c,a); this.v(S[j*2],S[j*2+1],0,1e4,c,a); this.v(S[j*2+2],S[j*2+3],0,1e4,c,a) } } },
  stroke:function(){ var c=m3col(this.strokeStyle), a=c[3]*this.globalAlpha, hw=this.lineWidth*this.k/2, i, g=null, gc, ga, ghw;
    if(this.shadowBlur>0){ var b=this.shadowBlur, cls=b<5?0:(b<7?1:(b<11?2:3)), key=(this._post?'p':'q')+cls; this.G=this.G||{}; g=this.G[key]||(this.G[key]=new M3R()); g.cls=cls; g.post=this._post;
      var sc=m3col(this.shadowColor); gc=sc; ghw=Math.max(hw,1); ga=sc[3]*a*hw/ghw*0.5 }   // ×0.5: added up in the glow buffer, doubled after the blur
    for(i=0;i<this.P.length;i++){ var S=this.P[i]; if(S.length<4) continue; var parts=this.dash.length?m3dash(S,this.dash,this.k):[S];
      for(var j=0;j<parts.length;j++){ var pp=parts[j], cl=!this.dash.length&&!!S.closed; m3line(this,pp,cl,hw,c,a); if(g) m3line(g,pp,cl,ghw,gc,ga) } } } };
/* a dash pattern (desk px, as the canvas: scaled with the transform) cut along a subpath; it starts again at each subpath */
function m3dash(S,D,k){ var out=[], cur=null, di=0, left=D[0]*k, on=true, n=S.length/2, i, closed=!!S.closed;
  function pt(x,y){ if(!cur){ cur=[x,y]; out.push(cur) } else cur.push(x,y) }
  for(i=0;i<(closed?n:n-1);i++){ var x0=S[i*2], y0=S[i*2+1], i1=(i+1)%n, x1=S[i1*2], y1=S[i1*2+1], L=Math.hypot(x1-x0,y1-y0), t=0;
    if(on) pt(x0,y0);
    while(L-t>left){ t+=left; var px=x0+(x1-x0)*t/L, py=y0+(y1-y0)*t/L; if(on){ pt(px,py); cur=null } else pt(px,py); on=!on; di=(di+1)%D.length; left=D[di]*k }
    left-=L-t; if(on) pt(x1,y1) }
  return out.filter(function(p){ return p.length>=4 }) }
/* a polyline as a strip: mitred joins (limit 4), butt ends, a 1 px soft edge on both sides; thinner than 1 px — 1 px and fainter.
   Hot (every stroke of every frame): no allocations, the vertices written straight into the recorder's buffer */
var M3LP=new Float64Array(512), M3LM=new Float64Array(512);
function m3line(R,S,closed,hw,c,a){ var n0=S.length>>1, P=M3LP, M=M3LM, n=0, i;
  if(P.length<n0*2){ P=M3LP=new Float64Array(n0*4); M=M3LM=new Float64Array(n0*4) }
  for(i=0;i<n0;i++){ var x=S[i*2], y=S[i*2+1]; if(n&&Math.abs(P[n*2-2]-x)<1e-3&&Math.abs(P[n*2-1]-y)<1e-3) continue; P[n*2]=x; P[n*2+1]=y; n++ }
  if(closed&&n>2&&Math.abs(P[0]-P[n*2-2])<1e-3&&Math.abs(P[1]-P[n*2-1])<1e-3) n--; if(n<2) return; if(n<3) closed=false;
  if(hw<0.5){ a*=hw*2; hw=0.5 } var o=hw+1;
  for(i=0;i<n;i++){ var hp=closed||i>0, hn=closed||i<n-1, ip=i>0?i-1:n-1, inx=i<n-1?i+1:0, n0x=0, n0y=0, n1x=0, n1y=0, l, ex, ey;
    if(hp){ ex=P[i*2]-P[ip*2]; ey=P[i*2+1]-P[ip*2+1]; l=Math.sqrt(ex*ex+ey*ey)||1; n0x=-ey/l; n0y=ex/l }
    if(hn){ ex=P[inx*2]-P[i*2]; ey=P[inx*2+1]-P[i*2+1]; l=Math.sqrt(ex*ex+ey*ey)||1; n1x=-ey/l; n1y=ex/l }
    if(!hp){ n0x=n1x; n0y=n1y } if(!hn){ n1x=n0x; n1y=n0y }
    var mx=n0x+n1x, my=n0y+n1y, ml=Math.sqrt(mx*mx+my*my); if(ml<1e-6){ mx=n1x; my=n1y; ml=1 } mx/=ml; my/=ml;
    var dt=mx*n1x+my*n1y, sc=o/(dt>0.25?dt:0.25); M[i*2]=mx*sc; M[i*2+1]=my*sc }
  var B=R.bx; for(i=0;i<n;i++){ var qx=P[i*2], qy=P[i*2+1]; if(qx-o<B[0]) B[0]=qx-o; if(qy-o<B[1]) B[1]=qy-o; if(qx+o>B[2]) B[2]=qx+o; if(qy+o>B[3]) B[3]=qy+o }
  var segs=closed?n:n-1; R.room(segs*6);
  var F=R.f, U=R.u8, v=R.n, cr=c[0], cg=c[1], cb=c[2], ca=Math.max(0,Math.min(255,Math.round(a*255)));
  function put(x,y,d){ var k=v*5, q=v*20+16; F[k]=x; F[k+1]=y; F[k+2]=d; F[k+3]=hw; U[q]=cr; U[q+1]=cg; U[q+2]=cb; U[q+3]=ca; v++ }
  for(i=0;i<segs;i++){ var j=i<n-1?i+1:0, ax=P[i*2], ay=P[i*2+1], bx=P[j*2], by=P[j*2+1], amx=M[i*2], amy=M[i*2+1], bmx=M[j*2], bmy=M[j*2+1];
    put(ax+amx,ay+amy,o); put(ax-amx,ay-amy,-o); put(bx+bmx,by+bmy,o); put(bx+bmx,by+bmy,o); put(ax-amx,ay-amy,-o); put(bx-bmx,by-bmy,-o) }
  R.n=v }
/* a recorder's triangles to the GPU (uploaded again only after a reset) and drawn */
function m3draw(R,rec,res){ if(!rec.n) return; var gl=R.gl, L=R.P.line;
  if(!rec.vbo) rec.vbo=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,rec.vbo); if(rec.up!==rec.n){ gl.bufferData(gl.ARRAY_BUFFER,new Uint8Array(rec.buf,0,rec.n*20),gl.DYNAMIC_DRAW); rec.up=rec.n }
  gl.useProgram(L.p); gl.uniform2f(L.u.u_res,res[0],res[1]);
  gl.enableVertexAttribArray(L.a.a_p); gl.vertexAttribPointer(L.a.a_p,2,gl.FLOAT,false,20,0);
  gl.enableVertexAttribArray(L.a.a_dh); gl.vertexAttribPointer(L.a.a_dh,2,gl.FLOAT,false,20,8);
  gl.enableVertexAttribArray(L.a.a_c); gl.vertexAttribPointer(L.a.a_c,4,gl.UNSIGNED_BYTE,true,20,16);
  gl.drawArrays(gl.TRIANGLES,0,rec.n); m3off(gl) }
function m3off(gl){ for(var i=0;i<4;i++) gl.disableVertexAttribArray(i) }
/* render targets at half size for the glow */
function m3target(R,w,h){ var gl=R.gl, t={w:w,h:h,tex:gl.createTexture(),fb:gl.createFramebuffer()};
  gl.bindTexture(gl.TEXTURE_2D,t.tex); gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.bindFramebuffer(gl.FRAMEBUFFER,t.fb); gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t.tex,0); return t }
function m3targets(R,W,H){ var w=Math.max(1,Math.ceil(W/2)), h=Math.max(1,Math.ceil(H/2)); if(R.T&&R.T.w===w&&R.T.h===h) return R.T;
  var gl=R.gl; if(R.T) ['g','t','a'].forEach(function(k){ gl.deleteTexture(R.T[k].tex); gl.deleteFramebuffer(R.T[k].fb) });
  R.T={w:w,h:h,g:m3target(R,w,h),t:m3target(R,w,h),a:m3target(R,w,h)}; return R.T }
function m3quad(R,prog){ var gl=R.gl; gl.bindBuffer(gl.ARRAY_BUFFER,R.quad); gl.enableVertexAttribArray(prog.a.a_p); gl.vertexAttribPointer(prog.a.a_p,2,gl.FLOAT,false,0,0); gl.drawArrays(gl.TRIANGLES,0,6); m3off(gl) }
/* one glow phase: per size class, its strokes into g, blurred across into t, along into a (over what is there); a over the frame.
   All inside the box of the strokes plus the blur's reach (scissor): g is cleared wider than t, t than a, so no stale pixel is read */
var M3SIG=[2,3,4.5,6.6], M3W={};
function m3wts(sg){ var k=sg.toFixed(3); if(M3W[k]) return M3W[k]; var r=Math.min(12,Math.ceil(sg*3)), w=new Float32Array(13), t=0, i;
  for(i=0;i<=r;i++){ w[i]=Math.exp(-i*i/(2*sg*sg)); t+=i?2*w[i]:w[i] } for(i=0;i<=r;i++) w[i]/=t; return (M3W[k]={w:w,r:r}) }
function m3glowPass(R,recs,post,W,H,dst){ var gl=R.gl, T=m3targets(R,W,H), B=R.P.blur, c, jobs=[], U=[1e9,1e9,-1e9,-1e9];
  function grow(b,p){ return [b[0]-p,b[1]-p,b[2]+p,b[3]+p] }
  function half(b){ var x0=Math.max(0,Math.floor(b[0]/2)), y0=Math.max(0,Math.floor((H-b[3])/2)), x1=Math.min(T.w,Math.ceil(b[2]/2)+1), y1=Math.min(T.h,Math.ceil((H-b[1])/2)+1); gl.scissor(x0,y0,Math.max(0,x1-x0),Math.max(0,y1-y0)) }
  for(c=0;c<4;c++){ var key=(post?'p':'q')+c, list=recs.map(function(r){ return r.G&&r.G[key] }).filter(function(g){ return g&&g.n }); if(!list.length) continue;
    var bb=[1e9,1e9,-1e9,-1e9]; list.forEach(function(g){ bb=[Math.min(bb[0],g.bx[0]),Math.min(bb[1],g.bx[1]),Math.max(bb[2],g.bx[2]),Math.max(bb[3],g.bx[3])] });
    var rd=Math.ceil(M3SIG[c]*3)+2, box=grow(bb,rd); jobs.push({c:c,list:list,box:box,rd:rd}); U=[Math.min(U[0],box[0]),Math.min(U[1],box[1]),Math.max(U[2],box[2]),Math.max(U[3],box[3])] }
  if(!jobs.length) return;
  gl.enable(gl.SCISSOR_TEST); gl.clearColor(0,0,0,0);
  gl.bindFramebuffer(gl.FRAMEBUFFER,T.a.fb); gl.viewport(0,0,T.w,T.h); half(U); gl.clear(gl.COLOR_BUFFER_BIT);
  jobs.forEach(function(j){ var wt=m3wts(M3SIG[j.c]/2);
    gl.bindFramebuffer(gl.FRAMEBUFFER,T.g.fb); half(grow(j.box,j.rd*2+4)); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.blendFunc(gl.ONE,gl.ONE); j.list.forEach(function(g){ m3draw(R,g,[W,H]) }); gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);   // the shadows of the old canvas added up where strokes crowd (a sphere's wire): so here
    gl.useProgram(B.p); gl.uniform1i(B.u.u_t,0); gl.activeTexture(gl.TEXTURE0); gl.uniform1fv(B.u.u_w,wt.w); gl.uniform1f(B.u.u_r,wt.r);
    gl.bindFramebuffer(gl.FRAMEBUFFER,T.t.fb); half(grow(j.box,j.rd+2)); gl.bindTexture(gl.TEXTURE_2D,T.g.tex); gl.uniform2f(B.u.u_d,1/T.w,0); gl.uniform1f(B.u.u_k,1); gl.disable(gl.BLEND); m3quad(R,B); gl.enable(gl.BLEND);
    gl.bindFramebuffer(gl.FRAMEBUFFER,T.a.fb); half(j.box); gl.bindTexture(gl.TEXTURE_2D,T.t.tex); gl.uniform2f(B.u.u_d,0,1/T.h); gl.uniform1f(B.u.u_k,2); m3quad(R,B) });
  gl.bindFramebuffer(gl.FRAMEBUFFER,dst||null); gl.viewport(0,0,W,H); gl.scissor(Math.max(0,Math.floor(U[0])),Math.max(0,Math.floor(H-U[3])),Math.max(0,Math.ceil(U[2]-U[0])),Math.max(0,Math.ceil(U[3]-U[1])));
  var X=R.P.tex; gl.useProgram(X.p); gl.uniform1i(X.u.u_t,0); gl.bindTexture(gl.TEXTURE_2D,T.a.tex);
  gl.uniform2f(X.u.u_res,W,H); gl.uniform4f(X.u.u_rect,0,H,W,-H); gl.uniform4f(X.u.u_uv,0,0,1,1); m3quad(R,X); gl.disable(gl.SCISSOR_TEST) }
/* a canvas as a texture (premultiplied), kept by key */
function m3tex(R,key,cv,rep){ var gl=R.gl, t=R.tex[key]; if(t&&t.src===cv) return t.tex; if(t) gl.deleteTexture(t.tex);
  var tex=gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D,tex); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true); gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,cv); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,rep?gl.REPEAT:gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,rep?gl.REPEAT:gl.CLAMP_TO_EDGE);
  R.tex[key]={tex:tex,src:cv}; return tex }
/* space as before (the nebula with a little parallax, three star layers tiled 1024 desk px a tile), in one pass over the frame */
/* v5.38 (Nikita's v5.29 feedback p.19: «вращение космоса на бекграунде + добавить какие-то космические явления. Кометы и тд. Чтобы чуть
   поживее было»): v5.44 (Nikita 19.11: «движение бекграунда хочется быстрее, почти не видно»): 1200 → 240 s, 5× faster. The sky turns once in SKY_TURN seconds of real time (the clock of the run does not matter: a paused chart is alive too),
   and now and then a comet crosses it, a meteor flashes, a far star flares: over the floor's plates, under the worlds. «Reduce motion» — a still sky, as before */
var SKY_TURN=240, SKY_EV={c:[55,120],m:[12,30],f:[45,100]};
var M3MQ=window.matchMedia?window.matchMedia('(prefers-reduced-motion: reduce)'):null;
function skyStill(){ return !!(M3MQ&&M3MQ.matches) }
function skyAng(t){ return skyStill()?0:(t%SKY_TURN)/SKY_TURN*Math.PI*2 }
function skyNext(k,t){ var r=SKY_EV[k]; return t+r[0]+Math.random()*(r[1]-r[0]) }
function skySpawn(S,k,t){ var W=M3D.W, H=M3D.H, r=Math.random, a, sp, o;
  if(k==='c'){ a=r()*Math.PI*2; sp=22+r()*26; o={k:k,t0:t,d:10+r()*6,L:100+r()*110,cv:(r()-.5)*0.25,col:'205,222,255',w:1.6};
    var px=W*(.15+.7*r()), py=H*(.08+.5*r()); o.vx=Math.cos(a)*sp; o.vy=Math.sin(a)*sp; o.x=px-o.vx*o.d/2; o.y=py-o.vy*o.d/2 }
  else if(k==='m'){ a=(25+r()*40)*Math.PI/180; sp=380+r()*260; var sd=r()<.5?-1:1;
    o={k:k,t0:t,d:.7+r()*.5,L:60+r()*70,cv:0,col:'232,238,255',w:1.1,x:W*(.1+.8*r()),y:H*(.03+.35*r()),vx:Math.cos(a)*sp*sd,vy:Math.sin(a)*sp} }
  else o={k:k,t0:t,d:4.5,x:W*(.05+.9*r()),y:H*(.05+.6*r()),col:'225,232,255'};
  o.yw=CAM.yaw; o.pt=CAM.pitch; S.list.push(o); return o }
/* v5.44 (Nikita 19.11: «кометы и звёзды на беке переходят на передний план и отображаются некорректно»): they were drawn once, over the plates, so
   a comet crossed the plates, the ring lines and the names like a marker, and stood still on the screen while the camera turned. Now they belong to
   the sky: drawn with the stars, under the plates (pass 0, full), and once more over the plates as a faint ghost (pass 1, AK=.28 — the plates are
   .9 opaque, a comet should still read through them, as a far thing and not as a mark); they follow the camera like the farthest star layer */
function m3skyEmit(x,t,pass){ x.setTransform(M3D.dpr,0,0,M3D.dpr,0,0); var S=M3D.SKY, k, i, j, AK=pass?0.28:1;
  if(!S) S=M3D.SKY={list:[],at:{c:t+15+Math.random()*20,m:t+6+Math.random()*10,f:t+30+Math.random()*30}};
  if(skyStill()){ S.list.length=0; return }
  if(!pass){ for(k in S.at) if(t>=S.at[k]){ skySpawn(S,k,t); S.at[k]=skyNext(k,t) }
    S.list=S.list.filter(function(o){ return t-o.t0<o.d }) }   // a frame's time can be a little before a spawn's (rAF stamps the frame's start)
  function seg(x0,y0,x1,y1,w,col,a){ x.beginPath(); x.moveTo(x0,y0); x.lineTo(x1,y1); x.lineWidth=w; x.strokeStyle='rgba('+col+','+(a*AK).toFixed(3)+')'; x.stroke() }
  function disc(cx,cy,rd,col,a){ x.beginPath(); x.arc(cx,cy,rd,0,Math.PI*2); x.fillStyle='rgba('+col+','+(a*AK).toFixed(3)+')'; x.fill() }
  for(i=0;i<S.list.length;i++){ var o=S.list[i], ag=Math.max(0,t-o.t0), cx0=(CAM.yaw-(o.yw===undefined?CAM.yaw:o.yw))*1.2, cy0=-(CAM.pitch-(o.pt===undefined?CAM.pitch:o.pt))*0.8;   // the farthest layer's drift (m3skyGL: k .10, 12 and 8 px per degree)
    if(o.k==='f'){ var e=Math.pow(Math.sin(Math.PI*ag/o.d),2), l=2+12*e;
      var fx=o.x+cx0, fy=o.y+cy0; seg(fx-l,fy,fx+l,fy,1,o.col,.8*e); seg(fx,fy-l,fx,fy+l,1,o.col,.8*e); var l2=l*.4;
      seg(fx-l2,fy-l2,fx+l2,fy+l2,1,o.col,.35*e); seg(fx-l2,fy+l2,fx+l2,fy-l2,1,o.col,.35*e); disc(fx,fy,3.2,o.col,.18*e); disc(fx,fy,1.5,o.col,.95*e); continue }
    var f=Math.max(0,Math.min(1,ag/(o.d*.2),(o.d-ag)/(o.d*.3))), hx=o.x+o.vx*ag+cx0, hy=o.y+o.vy*ag+cy0, v=Math.hypot(o.vx,o.vy)||1, ux=-o.vx/v, uy=-o.vy/v, n=10, P=[];
    for(j=0;j<=n;j++){ var s=j/n, b=o.cv*o.L*s*s; P.push([hx+ux*o.L*s-uy*b,hy+uy*o.L*s+ux*b]) }
    for(j=0;j<n;j++){ var s0=j/n, fa=f*Math.pow(1-s0,1.5); seg(P[j][0],P[j][1],P[j+1][0],P[j+1][1],o.w*3.5*(1-s0*.6),o.col,.10*fa) }
    for(j=0;j<n;j++){ var s1=j/n, fb=f*Math.pow(1-s1,1.5); seg(P[j][0],P[j][1],P[j+1][0],P[j+1][1],o.w*(1-s1*.7),o.col,.75*fb) }
    if(o.k==='c'){ disc(hx,hy,4.5,o.col,.10*f); disc(hx,hy,2.6,o.col,.25*f) } disc(hx,hy,o.k==='c'?1.3:0.9,'250,250,255',.95*f);
    if(o.k==='m'&&!pass) M3D.dirty=true }   // a meteor is fast: every frame while it lives, not 20 a second
}
function m3skyGL(R,W,H,t){ if(!M3D.NEB) m3space(); var gl=R.gl, X=R.P.sky, k=M3D.dpr, w=M3D.W, h=M3D.H, span=w*0.4, N=M3D.NEB, i, sa=skyAng(t||0);
  var nx=-(((CAM.yaw*1.2)%span)+span)%span-w*0.05, ny=-(h*0.2)+(CAM.pitch-50)*0.6;
  gl.useProgram(X.p); gl.disable(gl.BLEND);
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D,m3tex(R,'neb',N,false)); gl.uniform1i(X.u.u_n,0);
  for(i=0;i<3;i++){ var L=M3D.LAY[i], ox=((-CAM.yaw*L.k*12)%L.T+L.T)%L.T, oy=((CAM.pitch*L.k*8)%L.T+L.T)%L.T;
    gl.activeTexture(gl.TEXTURE1+i); gl.bindTexture(gl.TEXTURE_2D,m3tex(R,'lay'+i,L.c,true)); gl.uniform1i(X.u['u_l'+i],1+i); gl.uniform2f(X.u['u_o'+i],ox/L.T,oy/L.T) }
  gl.uniform2f(X.u.u_res,W,H); gl.uniform1f(X.u.u_dpr,k); gl.uniform4f(X.u.u_nr,nx*k,ny*k,N.width*k,N.height*k);
  gl.uniform2f(X.u.u_rc,W/2,H/2); gl.uniform2f(X.u.u_cs,Math.cos(sa),Math.sin(sa));
  m3quad(R,X); gl.enable(gl.BLEND); gl.activeTexture(gl.TEXTURE0) }
/* the plates: built when the floor's reach changes (a centre, a corner, a side, a fade per vertex), drawn by the GPU from the camera */
function m3hexGL(R,FR,W,H){ var gl=R.gl, X=R.P.hex, j;
  if(R.hexR!==FR){ R.hexR=FR; var hx=m3hexes(FR).filter(function(h){ var f=(FR-h[2])/(FR*0.5); return h[2]<FR&&Math.min(1,f)>=0.02 }), V=[], I=[], b=0;
    hx.forEach(function(h){ var f=Math.max(0,Math.min(1,(FR-h[2])/(FR*0.5))); for(j=0;j<6;j++){ V.push(h[0],h[1],j,0,f) } for(j=1;j<5;j++) I.push(b,b+j,b+j+1); b+=6 });
    R.hexFill=I.length; hx.forEach(function(h){ var f=Math.max(0,Math.min(1,(FR-h[2])/(FR*0.5))); for(j=0;j<6;j++){ V.push(h[0],h[1],j,1,f, h[0],h[1],j,-1,f) }
      for(j=0;j<6;j++){ var a=b+j*2, c=b+((j+1)%6)*2; I.push(a,a+1,c, c,a+1,c+1) } b+=12 });
    R.hexN=I.length; if(b>65535){ R.hexN=0; R.hexFill=0 }
    gl.bindBuffer(gl.ARRAY_BUFFER,R.hexV); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(V),gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,R.hexI); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(I),gl.STATIC_DRAW) }
  if(!R.hexN) return; gl.useProgram(X.p);
  var hv=[]; for(j=0;j<6;j++){ var ha=Math.PI/3*j+Math.PI/6; hv.push(Math.cos(ha)*HEXR*.94,Math.sin(ha)*HEXR*.94) }
  gl.uniformMatrix4fv(X.u.u_vp,false,new Float32Array(M3D.VP)); gl.uniform2f(X.u.u_css,M3D.W,M3D.H); gl.uniform1f(X.u.u_dpr,M3D.dpr); gl.uniform2fv(X.u.u_hv,new Float32Array(hv));
  gl.bindBuffer(gl.ARRAY_BUFFER,R.hexV); gl.enableVertexAttribArray(X.a.a_c); gl.vertexAttribPointer(X.a.a_c,2,gl.FLOAT,false,20,0); gl.enableVertexAttribArray(X.a.a_j); gl.vertexAttribPointer(X.a.a_j,3,gl.FLOAT,false,20,8);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,R.hexI);
  gl.uniform1f(X.u.u_mode,0); gl.uniform1f(X.u.u_al,0.9); gl.uniform3f(X.u.u_col,26/255,26/255,30/255); gl.uniform1f(X.u.u_hw,0); gl.drawElements(gl.TRIANGLES,R.hexFill,gl.UNSIGNED_SHORT,0);
  gl.uniform1f(X.u.u_mode,1); gl.uniform1f(X.u.u_al,0.32); gl.uniform3f(X.u.u_col,165/255,162/255,155/255); gl.uniform1f(X.u.u_hw,1.1*M3D.dpr/2); gl.drawElements(gl.TRIANGLES,R.hexN-R.hexFill,gl.UNSIGNED_SHORT,R.hexFill*2);
  m3off(gl) }
/* the floor's lines: the darkening rims (under the plates) and the rings and the lobes (over them) — again only when the camera moves */
function m3floorEmit(fa,fb){ fa.setTransform(M3D.dpr,0,0,M3D.dpr,0,0); fb.setTransform(M3D.dpr,0,0,M3D.dpr,0,0);
  var OUT=outerR(), FR=OUT+420, k, i;
  for(k=0;k<10;k++){ m3pathRing(fa,0,0,0,FR*(1-k*0.075),72,true); fa.fillStyle='rgba(7,7,8,.16)'; fa.fill() }
  fb.setLineDash([2,5]); for(i=0;i<visRings();i++){ m3pathRing(fb,0,0,0,SECTORS[i].r,140); fb.strokeStyle='rgba(235,220,170,.30)'; fb.lineWidth=1; fb.stroke() }
  var nr=nextRing(); if(nr>=0){ fb.setLineDash([8,7]); m3pathRing(fb,0,0,0,secRadius(nr),160); fb.strokeStyle='rgba(120,214,140,.55)'; fb.lineWidth=1.4; fb.stroke(); fb.setLineDash([2,5]) }   // v5.34 (p.5)
  if(can('sectors')) for(i=0;i<LOBES;i++){ var e=lobeEdge(i); m3path(fb,[[Math.cos(e)*34,0,Math.sin(e)*34],[Math.cos(e)*(OUT+44),0,Math.sin(e)*(OUT+44)]]); fb.strokeStyle='rgba(235,220,170,.18)'; fb.stroke() }
  fb.setLineDash([]) }
/* a world's sphere, wire (Nikita 06.11: «каркас»): three parallels, four meridians turning slowly, a dark body, a glowing limb */
function m3sphere(x,cx,cy,cz,rad,col,spin,alpha,bl,body){ var s=prj([cx,cy,cz]); if(!s) return null; var pr=rad*pxPer(s.w), i, m;
  m3glow(x,col,bl); x.strokeStyle='rgba('+col+','+alpha+')'; x.lineWidth=1;
  [-0.55,0,0.55].forEach(function(la){ m3pathRing(x,cx,cy+Math.sin(la*1.2)*rad,cz,Math.cos(la*1.2)*rad,24); x.stroke() });
  for(m=0;m<4;m++){ var a0=spin+m*Math.PI/4, pts=[]; for(i=0;i<=20;i++){ var b=-Math.PI/2+i/20*Math.PI; pts.push([cx+Math.cos(b)*Math.cos(a0)*rad,cy+Math.sin(b)*rad,cz+Math.cos(b)*Math.sin(a0)*rad]) } m3path(x,pts); x.stroke() }
  x.shadowBlur=0; x.beginPath(); x.arc(s.x,s.y,pr,0,7); x.fillStyle=body!==col?'rgba('+body+',.28)':'rgba(7,7,6,.55)'; x.fill();
  m3glow(x,col,bl*1.4,true); x.strokeStyle='rgba('+col+','+Math.min(1,alpha*1.5)+')'; x.lineWidth=1.4; x.stroke(); x.shadowBlur=0;
  return {x:s.x,y:s.y,r:pr,w:s.w} }
/* the works' orbital ring, tilted: the half behind the sphere before it, the half in front after it */
function m3orbit(x,a,h,front,col){ var rr=RS*1.75, tilt=0.38, c=prj([a.x,h,a.z]), P=[], i; if(!c) return;
  for(i=0;i<=40;i++){ var an=Math.PI*2*i/40, ox=Math.cos(an)*rr, oz=Math.sin(an)*rr; P.push(prj([a.x+ox,h+oz*Math.sin(tilt),a.z+oz*Math.cos(tilt)])) }
  m3glow(x,col,6,front); x.strokeStyle='rgba('+col+',.9)'; x.lineWidth=1.5; x.beginPath();
  for(i=0;i<40;i++){ var p=P[i], q=P[i+1]; if(!p||!q) continue; if(((p.w+q.w)/2<c.w)!==front) continue; x.moveTo(p.x,p.y); x.lineTo(q.x,q.y) }
  x.stroke(); x.shadowBlur=0 }
/* a double line on the floor: a hub's (to Earth, magenta) and a feeder's (to its hub, in its trade's colour) */
function m3dbl(x,a,b,col,wd){ var p=prj(a), q=prj(b); if(!p||!q) return; var dx=q.x-p.x, dy=q.y-p.y, l=Math.hypot(dx,dy)||1, nx=-dy/l*2.2, ny=dx/l*2.2;
  m3glow(x,col,6); x.strokeStyle='rgba('+col+',.95)'; x.lineWidth=wd;
  x.beginPath(); x.moveTo(p.x+nx,p.y+ny); x.lineTo(q.x+nx,q.y+ny); x.moveTo(p.x-nx,p.y-ny); x.lineTo(q.x-nx,q.y-ny); x.stroke(); x.shadowBlur=0 }
function m3wcol(kind){ return m3rgb(KCOL[kind]) }
/* the footprints and the lines on the floor: again when the camera or the chart changes (who is settled, settling, abandoned, a hub, whose line goes where) */
function m3obEmit(x,vis){ var hubc=m3rgb(HUBC), k, p, a; x.setTransform(M3D.dpr,0,0,M3D.dpr,0,0);
  // footprints: settled — two rings in the trade's colour; free — dashed grey; settling — dashed yellow; abandoned — ×
  vis.forEach(function(q){ var st=wst(q.id), on=!!G.colonies[q.id], col=on?(dryHub(q.id)?hubc:m3wcol(q.kind)):(st==='settling'?m3rgb(C.people):'156,155,149'); a=p3(q);
    if(st==='ghost') return;   // its × is in the SVG
    if(!on) x.setLineDash([3,3]); if(on) m3glow(x,col,6); m3pathRing(x,a.x,0,a.z,13,32); x.strokeStyle='rgba('+col+','+(on||st==='settling'?.85:.45)+')'; x.lineWidth=1.3; x.stroke();
    if(on){ m3pathRing(x,a.x,0,a.z,19,32); x.strokeStyle='rgba('+col+',.25)'; x.lineWidth=1; x.stroke() } x.setLineDash([]); x.shadowBlur=0;
    if(on&&G.colonies[q.id].hub){ var hp=[]; for(k=0;k<=6;k++){ var ha=Math.PI/3*k; hp.push([a.x+Math.cos(ha)*27,0,a.z+Math.sin(ha)*27]) } x.setLineDash([5,3]); m3glow(x,hubc,8); m3path(x,hp); x.strokeStyle='rgba('+hubc+',.95)'; x.lineWidth=1.8; x.stroke(); x.setLineDash([]); x.shadowBlur=0 } });
  // lines, still: Earth → a world in its trade's colour; Earth → a hub double magenta; a hub → its feeder double in the feeder's colour
  for(k in G.colonies){ p=planet(k); if(!secVis(p.sec)) continue; var lt=lineTo(G,k), A=node3(lt==='earth'?'earth':lt), B=node3(k); if(!A||!B) continue;
    var L=Math.hypot(B[0]-A[0],B[2]-A[2])||1, hubA=lt!=='earth', hubB=!!G.colonies[k].hub, ua=(lt==='earth'?26:27)/L, ub=1-(hubB?27:14)/L; if(ua>=ub) continue;
    var A2=[A[0]+(B[0]-A[0])*ua,0,A[2]+(B[2]-A[2])*ua], B2=[A[0]+(B[0]-A[0])*ub,0,A[2]+(B[2]-A[2])*ub], col=m3wcol(p.kind);
    if(hubA) m3dbl(x,A2,B2,col,1.3); else if(hubB) m3dbl(x,A2,B2,hubc,1.3);
    else { m3path(x,[A2,B2]); m3glow(x,col,4); x.strokeStyle='rgba('+col+',.45)'; x.lineWidth=1.3; x.stroke(); x.shadowBlur=0 } }
}
/* the moving floor: the quiet wave and the events' lobes */
function m3waveEmit(x,t,OUT){ x.setTransform(M3D.dpr,0,0,M3D.dpr,0,0);
  // the quiet wave: one soft ring out of Earth every 9 s
  var wr=((t%9)/9)*(OUT+200); m3pathRing(x,0,0,0,wr,90); x.strokeStyle='rgba(255,210,63,'+(0.10*(1-wr/(OUT+200))).toFixed(3)+')'; x.lineWidth=6; x.stroke();
  // v4.21 (F-21): an event lights its lobe — dashed while announced (blinking), a translucent wedge while it runs
  if(can('events')) (G.dir&&G.dir.ev||[]).forEach(function(ev){ if(ev.lobe===undefined) return; var ec=EVCOL[ev.type]||'255,42,26', a0=lobeEdge(ev.lobe), pts=[[0,0,0]].concat(m3ring(0,0,0,OUT+44,16,a0,a0+LOBE_ARC));
    var bl=ev.state==='warn'?0.45+0.55*Math.abs(Math.sin(t*Math.PI/1.6)):1; m3path(x,pts,true);
    if(ev.state==='active'){ x.fillStyle='rgba('+ec+',.10)'; x.fill() } x.setLineDash(ev.state==='warn'?[6,5]:[3,4]); x.strokeStyle='rgba('+ec+','+(0.7*bl).toFixed(3)+')'; x.lineWidth=1.4; x.stroke(); x.setLineDash([]) });
}
/* the hulls and the worlds, every frame */
function m3dynEmit(x,t,vis){ var i, k; x.setTransform(M3D.dpr,0,0,M3D.dpr,0,0);
  if(goalHas('ring')&&nextRing()>=0){ var ga=skyStill()?0.55:0.22+0.4*(0.5+0.5*Math.sin(t*2.4));   // v5.44: the next ring, the one to chart, breathes
    x.setLineDash([8,7]); m3pathRing(x,0,0,0,secRadius(nextRing()),160); x.strokeStyle='rgba(120,214,140,'+ga.toFixed(3)+')'; x.lineWidth=2.4; x.stroke(); x.setLineDash([]) }
  // hulls: the figure of the class (3, 4, 6 sides) in its colour, the yellow nose along the leg; a missing one — a red ring with ?
  for(i=0;i<G.ships.length;i++){ var sh=G.ships[i]; if(sh.mode!=='transit'&&sh.mode!=='missing') continue;
    var SA=node3(sh.origin), SB=node3(sh.dest||sh.target); if(!SA||!SB) continue;
    var f=sh.total?(1-sh.t/sh.total):0; if(sh.mode==='missing') f=sh.lastT!==undefined?sh.lastT:0.55; else sh.lastT=f;
    var f2=Math.min(1,f+0.01), sp=prj([SA[0]+(SB[0]-SA[0])*f,0,SA[2]+(SB[2]-SA[2])*f]), sq=prj([SA[0]+(SB[0]-SA[0])*f2,0,SA[2]+(SB[2]-SA[2])*f2]); if(!sp||!sq) continue;
    var kk=Math.max(.5,Math.min(1,pxPer(sp.w)*1.4));
    if(sh.mode==='missing'){ x.setLineDash([2,3]); x.beginPath(); x.arc(sp.x,sp.y,8*kk,0,7); x.strokeStyle=C.red; x.lineWidth=1; x.stroke(); x.setLineDash([]); continue }   // its ? is in the SVG
    var scls=shipClass(sh), n=scls==='courier'?3:(scls==='hauler'?4:6), ang=Math.atan2(sq.y-sp.y,sq.x-sp.x); x.beginPath();
    for(k=0;k<n;k++){ var aa=ang+Math.PI*2*k/n+(n===4?Math.PI/4:0), rr=(k===0&&n===3?7.5:5.5)*kk, px=sp.x+Math.cos(aa)*rr, py=sp.y+Math.sin(aa)*rr; if(k) x.lineTo(px,py); else x.moveTo(px,py) } x.closePath();
    x.fillStyle='rgba(7,7,6,.8)'; x.fill(); m3glow(x,m3rgb(CLSCOL[scls]),6); x.strokeStyle=CLSCOL[scls]; x.lineWidth=1.5; x.stroke(); x.shadowBlur=0; x.fillStyle=C.people; x.fillRect(sp.x+Math.cos(ang)*7*kk-1.5,sp.y+Math.sin(ang)*7*kk-1.5,3,3) }
  // Earth and the worlds, far first: stems of one height with a tick for every upgrade package, the works' orbit, the sphere
  var list=vis.filter(function(q){ return wst(q.id)!=='ghost' }).map(function(q){ var b=p3(q), s=prj([b.x,wH(q.id),b.z]); return s?{q:q,s:s}:null }).filter(Boolean);
  var es=prj([0,22,0]); if(es) list.push({earth:1,s:es}); list.sort(function(u,v){ return v.s.w-u.s.w });
  list.forEach(function(o){
    if(o.earth){ m3sphere(x,0,22,0,22,m3rgb(C.earth),t*0.3,.8,10); m3pathRing(x,0,0,0,26,40); m3glow(x,'255,210,63',8,true); x.strokeStyle='rgba(255,210,63,.7)'; x.lineWidth=1.4; x.stroke(); x.shadowBlur=0; return }
    var q=o.q, b=p3(q), on=!!G.colonies[q.id], h=wH(q.id), col=on?(dryHub(q.id)?m3rgb(HUBC):m3wcol(q.kind)):'156,155,149', body=on&&q.kind==='works'?m3rgb(PARTS_BODY):col, rad=on?RS:RF, works=on&&q.kind==='works';
    if(on){ m3glow(x,col,6); m3path(x,[[b.x,0,b.z],[b.x,h-rad,b.z]]); x.strokeStyle='rgba('+col+',.75)'; x.lineWidth=1.6; x.stroke(); x.shadowBlur=0;
      var kt=kitTier(G.colonies[q.id]), top=h-rad-4, sp=kt?Math.min(6,Math.max(2,top-2)/kt):0;   // v5.17 (Nikita 12.11): the ticks are the upgrade packages, not people
      for(var tk=0;tk<kt;tk++){ var tp=prj([b.x,top-tk*sp,b.z]); if(!tp) continue; var tl=5*pxPer(tp.w)+3; x.beginPath(); x.moveTo(tp.x-tl,tp.y); x.lineTo(tp.x+tl,tp.y); x.strokeStyle='rgba(255,210,63,.95)'; x.lineWidth=2.2; x.stroke() } }
    if(works) m3orbit(x,b,h,false,col);
    m3sphere(x,b.x,h,b.z,rad,col,t*0.5+(q.ang*7%6.28),on?.85:.38,on?9:0,body);
    if(works) m3orbit(x,b,h,true,col) })
}
/* the whole scene; the SVG on top is drawn by drawMap from the same camera */
/* the camera for this size and chart: the SVG needs it at once, the canvas draws on the next frame */
function m3prep(){ m3size(); if(CFIT){ var fk=visRings()+'|'+M3D.W+'|'+M3D.H; if(fk!==CFITK){ CFITK=fk; camFit() } } camUpdate() }
var M3RS={fa:null,fb:null,ob:null,wv:null,dy:null,sk:null,sk2:null};
function draw3d(now){ if(!G||!el('map3d')) return; m3prep(); var R=GLR===null?m3glInit():GLR; if(!R||R.lost) return;
  var gl=R.gl, cv=el('map3d'), W=cv.width, H=cv.height, t=(now||performance.now())/1000, OUT=outerR(), FR=OUT+420, vis=PLANETS.filter(function(q){ return secVis(q.sec) });
  var Q=M3RS; if(!Q.fa){ Q.fa=new M3R(); Q.fb=new M3R(); Q.ob=new M3R(); Q.wv=new M3R(); Q.dy=new M3R(); Q.sk=new M3R(); Q.sk2=new M3R() }
  var key=[CAM.tx,CAM.tz,CAM.yaw,CAM.pitch,CAM.dist].map(function(v){ return v.toFixed(2) }).join()+'|'+W+'|'+H+'|'+visRings()+'|'+(can('sectors')?1:0)+'|'+nextRing();
  var bgNew=key!==M3D.fk; if(bgNew){ M3D.fk=key; Q.fa.reset(); Q.fb.reset(); m3floorEmit(Q.fa,Q.fb) }
  var sig=key+'#'+vis.map(function(q){ var id=q.id, c=G.colonies[id]; return id+(G.ghost&&G.ghost[id]?'g':c?'c'+(c.hub?(dryHub(id)?'H':'h'):'')+lineTo(G,id):enRoute(G,id)?'s':'f') }).join();
  var obNew=sig!==M3D.ok; if(obNew){ M3D.ok=sig; Q.ob.reset(); m3obEmit(Q.ob,vis) }
  Q.wv.reset(); m3waveEmit(Q.wv,t,OUT); Q.dy.reset(); m3dynEmit(Q.dy,t,vis);
  // the floor changes only with the camera, the footprints and the floor's lines with the camera or the chart: while they move they are
  // drawn straight into the frame; once still, each is baked into a full-size texture and laid down as one quad a frame. v5.38: space
  // turns, so it is no longer baked with the floor — one quad of its own each frame, the floor's texture over it
  function blit(t){ var X=R.P.tex; gl.useProgram(X.p); gl.uniform1i(X.u.u_t,0); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D,t.tex); gl.uniform2f(X.u.u_res,W,H); gl.uniform4f(X.u.u_rect,0,H,W,-H); gl.uniform4f(X.u.u_uv,0,0,1,1); m3quad(R,X) }
  function floorDraw(){ m3draw(R,Q.fa,[W,H]); m3hexGL(R,FR,W,H); m3draw(R,Q.fb,[W,H]) }
  if(R.bg&&(R.bg.w!==W||R.bg.h!==H)){ ['bg','obt'].forEach(function(k){ if(R[k]){ gl.deleteTexture(R[k].tex); gl.deleteFramebuffer(R[k].fb); R[k]=null } }); R.bgOK=false; R.obOK=false }
  if(bgNew||R.bgFR!==FR){ R.bgFR=FR; R.bgOK=false }
  gl.bindFramebuffer(gl.FRAMEBUFFER,null); gl.viewport(0,0,W,H); m3skyGL(R,W,H,t);
  Q.sk.reset(); m3skyEmit(Q.sk,t,0); m3draw(R,Q.sk,[W,H]);   // v5.44: the comets with the stars, under the plates
  if(R.bgOK) blit(R.bg);
  else if(!bgNew){ if(!R.bg) R.bg=m3target(R,W,H); gl.bindFramebuffer(gl.FRAMEBUFFER,R.bg.fb); gl.viewport(0,0,W,H); gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT); floorDraw(); R.bgOK=true;
    gl.bindFramebuffer(gl.FRAMEBUFFER,null); gl.viewport(0,0,W,H); blit(R.bg) }
  else floorDraw();
  Q.sk2.reset(); m3skyEmit(Q.sk2,t,1); m3draw(R,Q.sk2,[W,H]);   // and a faint ghost of them over the plates (they hide nine tenths of the sky), under the worlds and hulls
  m3draw(R,Q.wv,[W,H]);
  if(obNew) R.obOK=false;
  if(!R.obOK&&!obNew){ if(!R.obt) R.obt=m3target(R,W,H); gl.bindFramebuffer(gl.FRAMEBUFFER,R.obt.fb); gl.viewport(0,0,W,H); gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT);
    m3glowPass(R,[Q.ob],false,W,H,R.obt.fb); gl.bindFramebuffer(gl.FRAMEBUFFER,R.obt.fb); m3draw(R,Q.ob,[W,H]); R.obOK=true; gl.bindFramebuffer(gl.FRAMEBUFFER,null); gl.viewport(0,0,W,H) }
  if(R.obOK) blit(R.obt); else m3draw(R,Q.ob,[W,H]);
  m3glowPass(R,R.obOK?[Q.dy]:[Q.ob,Q.dy],false,W,H); m3draw(R,Q.dy,[W,H]); m3glowPass(R,[Q.dy],true,W,H) }
/* the SVG on top: a .wd per world at its sphere (hit, alarms, the open one, its name and people), Earth's, the lobe and ring names.
   v5.08 (Nikita 09.11: turning lags on the tablet): built as text with its positions apart (S.k — the text without them); when only the
   positions changed (the camera turned), the nodes already there get the new numbers instead of a new innerHTML (and its style and layout) */
var SV={k:'',N:null,vb:'',sel:null};   // sel (v5.27): where the name of the world whose window is open stands — the gift chips hang under it
function drawMap(){
  if(!G) return; m3prep(); M3D.dirty=true; var i, W=M3D.W, H=M3D.H, S={s:'',k:'',n:-1,V:[]};
  function so(tag){ S.n++; S.s+='<'+tag; S.k+='<'+tag }
  function sa(n,v){ var t=' '+n+'="'+v+'"'; S.s+=t; S.k+=t }
  function sp(n,v){ S.s+=' '+n+'="'+v+'"'; S.k+=' '+n+'=""'; S.V.push(S.n,n,String(v)) }
  function sr(t){ S.s+=t; S.k+=t }
  var vb='0 0 '+W+' '+H; if(vb!==SV.vb){ SV.vb=vb; el('map').setAttribute('viewBox',vb) }
  so('rect'); sa('x',0); sa('y',0); sp('width',W); sp('height',H); sa('fill','none'); sa('pointer-events','all'); sr('/>');
  var OUT=outerR(), es=prj([0,22,0]), ef=prj([0,0,0]), er=es?22*pxPer(es.w):20;
  // v4.21 (F-21): the six lobes, a name at the rim, lit by its event
  if(can('sectors')) for(i=0;i<LOBES;i++){ var me=lobeMid(i), lp=prj([Math.cos(me)*(OUT+70),0,Math.sin(me)*(OUT+70)]); if(!lp) continue;
    var le=lobeEvents(G,i), lit=le.length?'rgb('+(EVCOL[le[0].type]||'255,42,26')+')':null, ddx=ef?lp.x-ef.x:0;
    so('text'); sp('x',lp.x.toFixed(1)); sp('y',(lp.y+4).toFixed(1)); sa('fill',lit||C.mid); sa('font-size',12); sa('letter-spacing',2.4); sp('text-anchor',ddx>20?'start':(ddx<-20?'end':'middle')); sa('class','nm'); sa('pointer-events','none'); sr('>'+esc(T('lobe'+i).toUpperCase())+'</text>') }
  // ring names, on the near side of each ring
  var th=CAM.yaw*Math.PI/180;
  for(i=0;i<visRings();i++){ var rq=prj([Math.sin(th)*SECTORS[i].r,0,Math.cos(th)*SECTORS[i].r]); if(!rq) continue;
    var rdA=ringDarkAt(G,i), rdO=ringOut(G,i), rdN=rdA===null?null:rdA-G.day, rdT=rdO?' · '+T('u_ringDarkDone'):(rdN!==null?' · '+fill(T('u_ringDarkIn'),{n:rdN}):'');   // v5.41: after the door each ring says when it goes dark
    so('text'); sp('x',rq.x.toFixed(1)); sp('y',(rq.y+13).toFixed(1)); sa('fill',rdO?C.mid:(rdN!==null&&rdN<=K.DARK_WARN*2?C.red:(rdN!==null?C.people:C.dim))); sa('font-size',9); sa('letter-spacing',1.6); sa('text-anchor','middle'); sa('class','nm'); sa('pointer-events','none'); sr('>'+esc(SECTORS[i].name+rdT)+'</text>') }
  // the worlds: where their spheres are; names never over a world, never off the map, never on each other (v4.25)
  var boxes=[], L=[];
  if(es) boxes.push({x0:es.x-er,x1:es.x+er,y0:es.y-er,y1:es.y+er+6});
  /* v5.29: the dock's sign — up and away from Earth; the word DOCK beside it until the player has opened a world that holds one
     (G.rareSeen: the run remembers). Names keep clear of both. */
  var wg0=U.win&&planet(U.win)?rareKind(giftUi(U.win)):null; if(wg0&&!rareSeen(wg0)) (G.rareSeen=G.rareSeen||{})[wg0]=1;   // v5.35: every rare kind has its word until seen
  var GH=[];
  PLANETS.forEach(function(q){ if(!secVis(q.sec)) return; var b=p3(q), on=!!G.colonies[q.id], st=wst(q.id); if(st==='ghost'){ var gp=prj([b.x,0,b.z]); if(gp){ gp.id=q.id; GH.push(gp) } return }
    var sp3=prj([b.x,wH(q.id),b.z]); if(!sp3) return; var sr3=(on?RS:RF)*pxPer(sp3.w), rr=sr3*(on&&q.kind==='works'?1.8:1);
    var rk=on?null:rareKind(giftUi(q.id)), o1={q:q,s:sp3,r:sr3,rr:rr,on:on,st:st,dk:!!rk,rk:rk,wd:rk&&!rareSeen(rk)?T(RARE_T[rk]).toUpperCase():''}, dkWord=o1.wd, dkW=dkWord.length*7.4;
    boxes.push({x0:sp3.x-rr,x1:sp3.x+rr,y0:sp3.y-sr3,y1:sp3.y+sr3});
    if(o1.dk){ o1.lf=!!es&&sp3.x<es.x; o1.hx=(o1.lf?-1:1)*(sr3+13); o1.hy=-(sr3+8); var bx0=sp3.x+o1.hx, by0=sp3.y+o1.hy;
      boxes.push({x0:bx0-12,x1:bx0+12,y0:by0-12,y1:by0+12}); if(dkWord) boxes.push(o1.lf?{x0:bx0-15-dkW,x1:bx0-12,y0:by0-8,y1:by0+6}:{x0:bx0+12,x1:bx0+15+dkW,y0:by0-8,y1:by0+6}) }
    L.push(o1) });
  L.sort(function(u,v){ return (v.on-u.on)||(u.s.w-v.s.w) }).forEach(function(o){
    var q=o.q, nm=q.name.toUpperCase(), pop=o.on?seamPct(q):'', tw=(nm.length*7.2+pop.length*6.6+(o.on&&fullOn(G.colonies[q.id])?14:0)), g=(U.win===q.id?9:5)+(o.rr-o.r), ok=null, sx=o.s.x, sy=o.s.y;
    var cs=[[sx+o.r+g,sy+4],[sx-o.r-g-tw,sy+4],[sx-tw/2,sy-o.r-g-4],[sx-tw/2,sy+o.r+16]];
    for(var j=0;j<cs.length&&!ok;j++){ var bx={x0:cs[j][0]-2,x1:cs[j][0]+tw+2,y0:cs[j][1]-11,y1:cs[j][1]+3}; if(bx.x0<2||bx.x1>W-2) continue;
      if(!boxes.some(function(z){ return bx.x0<z.x1&&z.x0<bx.x1&&bx.y0<z.y1&&z.y0<bx.y1 })) ok=bx }
    o.lab=ok||{x0:cs[0][0]-2,y1:cs[0][1]+3,hidden:true}; if(ok) boxes.push(ok) });
  SV.sel=null; L.forEach(function(o){ if(o.q.id!==U.win) return; var lb=o.lab, under=lb.hidden||lb.y1<o.s.y-o.r;   // a name above its world, or none: under the sphere, centred
    SV.sel=under?{p:o.q.id,x:o.s.x,y:o.s.y+o.r+15,c:1}:{p:o.q.id,x:lb.x0+2,y:lb.y1+5} });
  L.forEach(function(o){ var q=o.q, st=o.st, lab=o.lab;
    so('g'); sa('class','wd'); sa('data-p',q.id); sp('transform','translate('+o.s.x.toFixed(1)+' '+o.s.y.toFixed(1)+')'); sr('>');
    so('circle'); sp('r',Math.max(12,o.rr+4).toFixed(1)); sa('fill','transparent'); sr('/>');
    if(BAD_ST[st]){ so('circle'); sp('r',(o.rr+7).toFixed(1)); sa('fill','none'); sa('stroke',C.red); sa('stroke-width',2); sa('class','alarm'); sr('/>') }
    else if(st==='noline'||st==='half'){ so('circle'); sp('r',(o.rr+7).toFixed(1)); sa('fill','none'); sa('stroke',C.people); sa('stroke-width',1.6); sa('class','alarm'); sr('/>') }
    if(U.win===q.id){ so('circle'); sp('r',(o.rr+11).toFixed(1)); sa('fill','none'); sa('stroke',C.people); sa('stroke-width',2); sr('/>') }
    else if(goalHas('p',q.id)){ so('circle'); sp('r',(o.rr+14).toFixed(1)); sa('fill','none'); sa('stroke',C.food); sa('stroke-width',1.6); sa('stroke-opacity',0.6); sa('class','gpulse'); sa('pointer-events','none'); sr('/>') }   // v5.44: the world the card points at
    /* v5.44 (Nikita 19.11: «значок выработанного мира почти незаметен»): the red ring only blinks and a grey «0%» says little — a worked-out world wears a
       badge, steady, at the shoulder of its sphere: a crossed disc, red when nothing is left to carry (dead), amber while a pile still waits (dry) */
    if(st==='dead'||(st==='dry')){ var wbx=o.rr*0.8+5, wby=-(o.rr*0.8+5), wbc=st==='dead'?C.red:C.people;
      so('circle'); sp('cx',wbx.toFixed(1)); sp('cy',wby.toFixed(1)); sa('r',8); sa('fill',C.bg); sa('stroke',wbc); sa('stroke-width',2); sa('pointer-events','none'); sr('/>');
      so('path'); sp('d','M'+(wbx-3.2).toFixed(1)+' '+(wby-3.2).toFixed(1)+'l6.4 6.4M'+(wbx+3.2).toFixed(1)+' '+(wby-3.2).toFixed(1)+'l-6.4 6.4'); sa('fill','none'); sa('stroke',wbc); sa('stroke-width',2); sa('stroke-linecap','round'); sa('pointer-events','none'); sr('/>') }
    if(o.dk){ so('circle'); sa('class','rping'); sp('cx',o.hx.toFixed(1)); sp('cy',o.hy.toFixed(1)); sa('r',13); sa('fill','none'); sa('stroke',C.people); sa('stroke-width',1); sr('/>');
      so('svg'); sa('class','rsign'); sa('data-rare',o.rk); sp('x',(o.hx-11).toFixed(1)); sp('y',(o.hy-11).toFixed(1)); sa('width',22); sa('height',22); sa('viewBox','0 0 48 48'); sa('style','color:'+C.people); sr('>');
      so('path'); sa('d',RARE_HEX); sa('fill',C.bg); sa('stroke',C.people); sa('stroke-width',1.6); sa('stroke-linejoin','round'); sr('/>');
      so('g'); sa('transform','translate(12 12)'); sr('>');
      if(o.rk==='dock'){ so('path'); sa('d','M4 4 V20 H20 V4'); sa('fill','none'); sa('stroke','currentColor'); sa('stroke-width',1.9); sa('stroke-linejoin','round'); sa('stroke-linecap','round'); sr('/>');
        so('path'); sa('d','M12 5 L17 16 H7 Z'); sa('fill','currentColor'); sr('/></g></svg>') }
      else { S.n+=(I[RARE_I[o.rk]].match(/<[a-z]/g)||[]).length; sr(I[RARE_I[o.rk]]+'</g></svg>') }   // v5.35: survivors and the engine core wear their own sign (the SVG's node count kept)
      var dkWord=o.wd;
      if(dkWord){ so('text'); sa('class','nm rword'); sp('x',(o.hx+(o.lf?-14:14)).toFixed(1)); sp('y',(o.hy+3.5).toFixed(1)); sp('text-anchor',o.lf?'end':'start'); sa('fill',C.people); sa('font-size',9.5); sa('letter-spacing',1); sr('>'+esc(dkWord)+'</text>') } }
    if(!lab.hidden){ so('text'); sp('x',(lab.x0+2-o.s.x).toFixed(1)); sp('y',(lab.y1-3-o.s.y).toFixed(1)); sa('fill',o.on?C.ink:C.mid); sa('font-size',10.5); sa('letter-spacing',1); sa('class','nm'); sr('>'+esc(q.name.toUpperCase()));
      var sq=o.on?seamPct(q):''; if(sq){ so('tspan'); sa('fill',seamCol(q)); sr('>'+esc(sq)+'</tspan>') }
      if(o.on&&fullOn(G.colonies[q.id])){ so('tspan'); sa('fill',C.food); sa('class','fmark'); sr('> '+FULL_G+'</tspan>') } sr('</text>') }
    sr('</g>') });
  // v5.08: the letters the chart canvas drew before WebGL — an abandoned world's ×, a missing hull's ?
  /* v5.35 (p.21): the grave marker takes a press — its window founds a hub there */
  GH.forEach(function(gp){ so('g'); sa('class','wd gh'); sa('data-p',gp.id); sp('transform','translate('+gp.x.toFixed(1)+' '+gp.y.toFixed(1)+')'); sr('>');
    so('circle'); sa('r',11); sa('fill','transparent'); sr('/>');
    so('text'); sa('y',4); sa('fill',U.win===gp.id?C.ink:'rgba(94,93,88,.8)'); sa('font-size',13); sa('font-family','Geist Mono,monospace'); sa('text-anchor','middle'); sa('pointer-events','none'); sr('>×</text></g>') });
  G.ships.forEach(function(sh){ if(sh.mode!=='missing') return; var SA=node3(sh.origin), SB=node3(sh.dest||sh.target); if(!SA||!SB) return; var f=sh.lastT!==undefined?sh.lastT:0.55, mp=prj([SA[0]+(SB[0]-SA[0])*f,0,SA[2]+(SB[2]-SA[2])*f]); if(!mp) return;
    so('text'); sp('x',mp.x.toFixed(1)); sp('y',(mp.y+3.5).toFixed(1)); sa('fill',C.red); sa('font-size',10); sa('font-family','Geist Mono,monospace'); sa('text-anchor','middle'); sa('pointer-events','none'); sr('>?</text>') });
  // earth
  var nearNight=G.night&&nightLeft(G)<=K.NIGHT_NEAR, crisis=can('events')&&(G.dir&&G.dir.ev||[]).some(function(ev){ return ev.lobe===undefined });
  if(es){ so('g'); sa('class','wd'); sa('data-act','tab'); sa('data-v','earth'); sp('transform','translate('+es.x.toFixed(1)+' '+es.y.toFixed(1)+')'); sr('>');
    so('circle'); sp('r',(er+5).toFixed(1)); sa('fill','transparent'); sr('/>');
    if(nearNight){ so('circle'); sp('r',(er+8).toFixed(1)); sa('fill','none'); sa('stroke',C.red); sa('stroke-width',2); sa('class','alarm'); sr('/>') }
    if(crisis){ so('circle'); sa('class','evearth'); sp('r',(er+12).toFixed(1)); sa('fill','none'); sa('stroke',C.red); sa('stroke-width',2); sa('pointer-events','none'); sr('/>') }
    sr('</g>') }
  ringBtn();
  if(S.k===SV.k&&SV.N&&SV.N.length===S.n+1&&SV.N[0]&&SV.N[0].isConnected){ var N=SV.N, V=S.V; for(i=0;i<V.length;i+=3){ var e=N[V[i]]; if(e.getAttribute(V[i+1])!==V[i+2]) e.setAttribute(V[i+1],V[i+2]) } return }
  el('map').innerHTML=S.s; SV.k=S.k; SV.N=el('map').querySelectorAll('*');
  if(el('tip').className) drawTip(document.querySelector('#map .wd[data-p]:hover'));   // the node under the pointer was just replaced
}
/* v5.34 (Nikita's run 16.11, p.5: «когда кольцо все заселено, то надо показывать следующее, но без планет и чтобы весела кнопка вроде
   discover»; on the answer: «Хочу чтобы просто кольцо следующее было на карте, но на нём весела кнопка разведать. Это проще визуально
   понять»): the next ring, dashed and green, on the floor (m3floorEmit) and on it the order of the Tech tab — the ring's name, the button
   with its reason, the price. It stands at the nearest point of the ring that is inside the box; the tab keeps its own block */
function nextRing(){ return G&&!G.over&&can('tech')&&visRings()===SECTORS.length&&!(SECTORS.length>=K.RING_LAST&&G.night)?SECTORS.length:-1 }   // v5.41: past the last ring — the door's place, gone once it is open
/* the nearest point of a ring that is inside the chart: low on the screen and to the left — the toasts and the zoom keys live bottom right */
function ringSpot(R,side){ var best=null, i, a, q; side=side||0.32;
  for(i=0;i<72;i++){ a=i/72*Math.PI*2; q=prj([Math.cos(a)*R,0,Math.sin(a)*R]); if(!q) continue;
    if(q.x<80||q.x>M3D.W-80||q.y<56||q.y>M3D.H-96) continue;
    q.sc=q.y-Math.abs(q.x-M3D.W*side)*0.35; if(!best||q.sc>best.sc) best=q }
  return best }
function ringBtn(){ var n=nextRing(), b=el('ringbtn');
  if(!b){ b=document.createElement('div'); b.id='ringbtn'; b.hidden=true; el('mapbox').appendChild(b) }
  if(n<0||U.tab||U.win){ b.hidden=true; return }   // a tab or a window over the chart: the Tech tab has the same order
  var R=secRadius(n), best;
  best=ringSpot(R);
  if(!best){ b.hidden=true; return }
  var sv=canSurvey(G), sn=K.SURVEY_REACH*SECTORS.length, s0=settledCount(G), sc=surveyCost(SECTORS.length);
  if(sv==='last'){ setHTML('ringbtn','<small>'+esc(T('u_doorRing'))+'</small>'+btn(esc(T('u_doorBtn')),'doorwin',null,'pri door','night'));   // v5.41: the door
    b.hidden=false; b.classList.add('isdoor'); b.style.left=best.x.toFixed(0)+'px'; b.style.top=best.y.toFixed(0)+'px'; return }
  b.classList.remove('isdoor');
  var sw=sv==='settled'?['needsettled',{n:sn,r:s0}]:(sv==='ok'?'ok':shortWhy(sc,G.earth));
  setHTML('ringbtn','<small>'+esc(secName(n))+'</small>'+btn(esc(sv==='settled'?fill(T('u_surveyMore'),{n:sn-s0}):T('u_survey')),'survey',null,'pri'+(sv==='ok'?' go':''),'survey',offW(sw))+'<div class="prow">'+price(sc,G.earth)+'</div>');
  b.hidden=false; b.style.left=best.x.toFixed(0)+'px'; b.style.top=best.y.toFixed(0)+'px' }
function drawTip(g){ var tip=el('tip'); if(!g||!G){ tip.className=''; return }
  var pid=g.dataset.p, p=planet(pid); if(!p){ tip.className=''; return }
  var c=G.colonies[pid], dep=p.kind==='works'?'parts':p.dep, h='';
  h+=wmark(p.kind,!!c)+'<b>'+esc(p.name.toUpperCase())+'</b><span>'+esc(kindWord(p.kind).toUpperCase())+'</span>';
  if(p.kind!=='works'&&isFinite(G.reserves[pid])) h+='<em>'+resIc(dep,12)+num(Math.max(0,G.reserves[pid]))+'</em>';
  if(c) h+='<em>'+resIc('people',12)+num(c.pop)+'</em><em>'+shipIc('hauler',18)+onLine(G,pid).length+'</em>';
  else { var tg=giftUi(pid), trk=rareKind(tg); if(trk) h+='<em class="tg">'+rareIc(RARE_I[trk],14)+(tg.folk?'+'+num(tg.folk):tg.core?'+'+num(tg.core):'')+'</em>';   // v5.34 (p.8): what the world gives, on hover
    giftKeys(tg).forEach(function(k){ h+='<em class="tg">'+giftChip(k,tg[k])+'</em>' }) }
  if(ringShakes(G,p.sec)) h+='<em class="tq">'+esc(T('u_tremor'))+'</em>';   // v5.42: the ring is failing
  tip.innerHTML=h;
  var r=g.getBoundingClientRect(), mb=el('mapbox').getBoundingClientRect(), z=appZoom();
  tip.style.left=((r.right-mb.left)/z+8)+'px'; tip.style.top=((r.top-mb.top)/z-6)+'px'; tip.className='on' }
function drawEvBar(){
  var E=(can('events')&&G.dir&&G.dir.ev)||[], h='', live=false;
  E.forEach(function(ev){ var on=ev.state==='active'; if(on) live=true; var col='rgb('+(EVCOL[ev.type]||'255,42,26')+')';
    h+='<div class="evc'+(on?' on':'')+'" style="border-color:'+col+'">'+ic(ev.type==='fold'?'fold':(ev.type==='drag'?'stretch':'storm'),16,col)+'<b style="color:'+col+'">'+esc((evName(ev.type)+' · '+(ev.lobe!==undefined?T('lobe'+ev.lobe):T('earthNode'))).toUpperCase())+'</b><span>'+esc(fill(T(on?'evLeft':'evIn'),{n:Math.max(0,(on?ev.end:ev.start)-G.day)}))+'</span></div>' });
  setHTML('evbar',h); el('evbar').classList.toggle('blink',live) }
/* ---------- v5.21: THE OBJECTIVE — a card on the chart (draft B3 of design/orders/round2.html) and its journal ----------
   Nikita 12.11 (a live playtest of v5.20: «он тупо не понимает что делать… нужен какой-то журнал квестов»). The list is core's
   objectives(G); here it is cut to what the helper has opened (nothing names a tab or a resource the player does not see yet). */
var OBJ_CAN={o_kit:'machines',o_food:'tech',o_feed:'parts',o_settle:'tech',o_works:'tech',o_grow:'tech',o_drive:'tech',o_parts:'tech',o_ark:'ark',o_pods:'ark',o_convoy:'ark'};
var OBJ_GO={o_door:'door',o_drive:'tech',o_survey:'tech',o_parts:'tech',o_ark:'ark',o_pods:'ark',o_convoy:'ark',o_food:'tech',o_hack:'hack'};
var HEXI='<svg viewBox="0 0 12 12" width="11" height="11" aria-hidden="true"><path d="M6 .5 11 3.3v5.4L6 11.5 1 8.7V3.3z" fill="currentColor"/></svg>';
/* v5.26: «Chart ring 3» is the way to the date of the Night — named as soon as the helper has shown the rings and the Tech tab
   (it waited for the Night step, which only opens once the date is known); the rings after it wait for that step as before */
function objNow(O){ var l=O.now.filter(function(o){ return o.code==='o_survey'?(can('ring2')&&can('tech')&&(o.n<=K.NIGHT_TRIGGER_SECTORS||can('ring3'))):o.code==='o_hack'?can(o.k==='ark'?'ark':'tech'):(!OBJ_CAN[o.code]||can(OBJ_CAN[o.code])) });
  if(!l.length){ var w=freeWorld(G); l=[w?{code:'o_more',p:w}:{code:'o_time'}] }
  return l }
function objT(pre,o){ return fill(T(pre+o.code.slice(2)),{g:roman((o.g||1)-1),n:o.n===undefined?'':num(o.n),k:o.k===undefined?'':num(o.k)}) }
/* v5.32 (Nikita 16.11 on the helper's task of v5.31 that held the screen: «В табло задач вывести»; on the objective card: «Да»): the first
   upgrade package is an objective — core's o_kit. The card and the journal carry the number: what the package makes of that world */
function kitNum(o){ return {w:pname(o.p),x:String(K.KIT_OUT),a:dec(o.a),b:dec(o.b),r:T(o.r).toLowerCase()} }
function objSub(o){ var p=o.p&&planet(o.p);
  if(o.code==='o_kit') return fill(T('os_kit'),kitNum(o));
  if(o.code==='o_parts') return num(o.n)+' / '+num(o.k);
  if(o.code==='o_pods'||o.code==='o_convoy') return objT('os_',o);
  if(p) return fill(T('o_at'),{w:pname(o.p),n:p.sec+1});
  return objT('os_',o) }
function objBar(l,v,share,col){ return '<div>'+esc(l)+'<b'+(col?' style="color:'+col+'"':'')+'>'+v+'</b><div class="bar"><u style="width:'+Math.round(Math.max(0,Math.min(1,share))*100)+'%'+(col?';background:'+col:'')+'"></u></div></div>' }
function objFoot(O){ var D=O.drive, A=O.ark, ft='', dl=fill(T('o_fDrive'),{g:roman(D.g-1)});
  if(can('tech')) ft+=D.running?objBar(dl,num(D.work)+' / '+num(D.workNeed),D.work/Math.max(1,D.workNeed),C.parts):objBar(dl,Math.min(D.settled,D.need)+' / '+D.need,D.settled/Math.max(1,D.need));
  if(A&&can('ark')) ft+=objBar(T('u_wake'),num(A.wake)+' / '+num(A.board),A.board?A.wake/A.board:0,A.wake>0||!A.near?C.ark:C.red);   // red is an alarm: only when the Night is near (as the ark's flag and the advisor have it)
  return ft }
/* v5.33 (Nikita 16.11, on «the card does not light a new objective»: «Можно сделать главную цель и ниже подцель»): the card carries two —
   the first objective of the list large, as before, and the next one under it, smaller, with the line it would have had as the first.
   The list and its order are core's and are not touched; «N more» counts what is left after the two (Claude's reading — awaiting review) */
/* v5.37 (Nikita's run 16.11, p.13): the order of the shift — its words, its reward, how far it is */
function ordText(o){ var sx=o.s!==undefined?o.s:(o.k==='survey'?(o.at!==undefined?o.at:SECTORS.length):null);
  return fill(T('ord_'+o.k),{n:num(o.n),r:o.r?T(o.r).toLowerCase():'',c:o.c?T(o.c).toLowerCase():'',s:sx!==null?secName(sx):''}) }
function ordRw(o){ return '<i class="rwh">'+esc(T('ord_rw'))+'</i>'+rwIc(o.rw)+esc(ordRwT(o)) }
function ordProg(o){ var done=Math.min(o.n,o.n-orderLeft(G,o)); return fill(T('ord_left'),{a:num(done),n:num(o.n),y:Math.max(0,o.due-G.day)}) }
/* v5.47 (Nikita 30.11: «task for 60 years need redesign», both the look and the rules): the running order is a block of its own under the
   objective — what to do, the time left as a number and a shrinking bar (K.ORDER_YEARS), done of needed as a bar, and the whole reward on as
   many lines as it takes. A missed order costs nothing: no warning tone. A press opens the journal, as on the objective */
function ordBlock(){ var o=G&&!G.over&&G.orders&&G.orders.on; if(!o) return '';
  var done=Math.max(0,Math.min(o.n,o.n-orderLeft(G,o))), left=Math.max(0,o.due-G.day), tm=Math.min(1,left/Math.max(1,K.ORDER_YEARS));
  return '<button class="ordb" type="button" data-act="tab" data-v="goals"><div class="hd"><span>'+HEXI+esc(T('ord_head'))+'</span><em>'+esc(fill(T('u_ordTime'),{y:left}))+'</em></div>'+
    '<div class="tm"><u style="width:'+(tm*100).toFixed(1)+'%"></u></div><div class="what">'+esc(ordText(o))+'</div>'+
    '<div class="pg"><div class="bar"><u style="width:'+Math.round(done/Math.max(1,o.n)*100)+'%"></u></div><b>'+esc(fill(T('u_ordDone'),{a:num(done),n:num(o.n)}))+'</b></div>'+
    '<div class="rwf">'+ordRw(o)+'</div></button>' }
function ordOffer(){ var O=G.orders; if(!O||O.on||!O.offer||!O.offer.length) return '';
  return '<div class="ordo">'+sec(esc(T('ord_offerH')),esc(fill(T('ord_offerSub'),{y:K.ORDER_YEARS})))+O.offer.map(function(o,j){
    return '<div class="orr"><div><b>'+esc(ordText(o))+'</b><small>'+ordRw(o)+'</small></div>'+btn(esc(T('ord_take')),'ordtake',{i:j},'pri')+'</div>' }).join('')+'</div>' }
/* v5.43 (Nikita 18.11, the notices after Clash of Clans: «задания смены — как задания сезона»): the shift's two orders under the
   objective card — what, the reward as an icon and a number (its words on hover), TAKE. Not taken, they go with the next shift (core) */
/* v5.44 (Nikita 19.11, p.8: «Награды за каждые 60 лет надо разнообразить»): six kinds of reward — people, a hull, a pile of metal / fuel / parts, the yards' slips.
   The chip is the icon and a number (the slips: the hull icon and a short word); the full words are the hover and the card line */
function rwKind(r){ r=r||{}; return r.people?'people':r.metal?'metal':r.fuel?'fuel':r.parts?'parts':r.yard?'yard':r.hull?'hull':'' }
function rwIc(r){ var k=rwKind(r); return k==='hull'?shipIc(r.hull,18):k==='yard'?shipIc(r.fb||'courier',18):k?resIc(k,12):'' }
function ordRwS(o){ var r=o.rw||{}, k=rwKind(r); return k==='hull'?shipIc(r.hull,18)+'+1':k==='yard'?shipIc(r.fb||'courier',18)+esc(T('ord_rwYardS')):k?resIc(k,12)+'+'+num(r[k]):'' }
var RW_TXT={people:'ord_rwPeople',metal:'ord_rwMetal',fuel:'ord_rwFuel',parts:'ord_rwParts'};
function ordRwT(o){ var r=o.rw||{}, k=rwKind(r); return k==='hull'?fill(T('ord_rwHull'),{c:T(r.hull).toLowerCase(),g:roman(G.gen||0)}):k==='yard'?fill(T('ord_rwYard'),{c:T(r.fb||'courier').toLowerCase()}):k?fill(T(RW_TXT[k]),{n:num(r[k])}):'' }
/* what came, from the log line of the order's end: the chip of the flash (the slips with none building end as a hull — the log says order_done_hull) */
function ordFlashRw(code,d){ var k=code.slice(11);
  return k==='people'||k==='metal'||k==='fuel'||k==='parts'?resIc(k,12)+'+'+num(d.h||0):k==='yard'?shipIc(d.c||'courier',18)+'+'+num(d.n||0):k==='hull'?shipIc(d.c||'courier',18)+'+1':'' }
var ORDF_MS=6500;
function ordFlash(){ var f=U.ordFlash; if(!f||Date.now()>f.until) return '';
  return '<div class="ordf '+(f.ok?'ok':'no')+'"><i>'+(f.ok?'✓':'✗')+'</i><b>'+esc(T(f.ok?'ord_doneS':'ord_missS'))+'</b>'+(f.rw?'<span class="rw">'+f.rw+'</span>':'')+'</div>' }
function ordCard(){ var O=G&&!G.over&&G.orders; if(!O||O.on||!O.offer||!O.offer.length) return '';
  return '<div class="ordc"><div class="hd"><span>'+HEXI+esc(fill(T('ord_cardH'),{n:O.offer[0].no||''}))+'</span><em>'+K.ORDER_YEARS+' '+esc(yrs(K.ORDER_YEARS))+'</em></div>'+
    O.offer.map(function(o,j){ return '<div class="orc"><b>'+esc(ordText(o))+'</b><span class="rw" title="'+attr(ordRwT(o))+'">'+ordRwS(o)+'</span>'+btn(esc(T('ord_take')),'ordtake',{i:j},'pri')+'</div>' }).join('')+'</div>' }
/* v5.44 (Nikita 19.11: «подсветить действия на экране, которые висят в журнале. Заселить мир — мир моргает. Открыть кольцо — моргает следующее кольцо»):
   what the two rows of the objective card point at — a world, the next ring, the tab the button leads to (OBJ_GO) — breathes slowly on the screen:
   a green ring about the world (.gpulse), the next ring on the floor, the tab button. It goes out at the player's first press on that target
   (U.seenGoal, by objective and target) and is quieter than the red alarms (thin, slow, green). Not while the helper holds the screen */
function goalSync(){ var O=objectives(G); U.objO=O; U.objL=objNow(O); U.goalT=goalTargets() }
function goalTargets(){ var out=[]; if(!G||G.over||IM.beat<3) return out; if(U.seenFor!==G||!U.seenGoal){ U.seenGoal={}; U.seenFor=G }
  (U.objL||[]).slice(0,2).forEach(function(o){ var key=o.code+'|'+(o.p||o.n||''), g=OBJ_GO[o.code], t={key:key,p:o.p&&planet(o.p)?o.p:null,tab:(g==='tech'||g==='ark')&&can(g)&&(g!=='ark'||pathOpen())?g:null,ring:o.code==='o_survey'&&nextRing()>=0};
    if(!U.seenGoal[key]&&(t.p||t.tab||t.ring)) out.push(t) });
  return out }
function goalPress(kind,v){ (U.goalT||[]).forEach(function(t){ if((kind==='p'&&t.p===v)||(kind==='tab'&&t.tab===v)) U.seenGoal[t.key]=1; if(kind==='tab'&&v==='tech'&&t.ring) U.seenGoal[t.key]=1; if(kind==='ring'&&t.ring) U.seenGoal[t.key]=1 }) }
function goalHas(kind,v){ return (U.goalT||[]).some(function(t){ return kind==='p'?t.p===v:kind==='tab'?t.tab===v:!!t.ring }) }
function objCard(){ if(!G||G.over) return ''; var O=U.objO||objectives(G), l=U.objL||objNow(O), o=l[0], s2=l[1], ft=objFoot(O);
  return '<button class="ocard" type="button" data-act="tab" data-v="goals"><div class="hd"><span>'+HEXI+esc(T('o_head'))+'</span>'+dotsMark()+(l.length>2?'<em>'+esc(fill(T('o_also'),{n:l.length-2}))+'</em>':'')+'</div>'+
    '<div class="tt">'+esc(objT('o_',o))+'<small>'+esc(objSub(o))+'</small></div>'+
    (s2?'<div class="sg"><i></i><div><b>'+esc(objT('o_',s2))+'</b><small>'+esc(objSub(s2))+'</small></div></div>':'')+(ft?'<div class="ft">'+ft+'</div>':'')+'</button>' }
function objDone(e){ var d=e.d||{}, g=e.code==='ark_drive'?(d.g||0):(d.n||1)-1;
  return fill(T('od_'+e.code),{w:d.p?pname(d.p):'',s:d.s||'',g:roman(g),y:d.y||'',l:d.l||'',n:d.n===undefined?'':num(d.n)}) }
function winGoals(){ var O=objectives(G), l=objNow(O), D=O.drive, A=O.ark, h='';
  var on=G.orders&&G.orders.on; if(on){ h+=sec(esc(T('ord_head')),esc(fill(T('ord_dueY'),{y:on.due})))+'<div class="opg">'+objBar(ordText(on),esc(ordProg(on)),(on.n-orderLeft(G,on))/Math.max(1,on.n),C.people)+'</div><div class="ogv">'+ordRw(on)+'</div>' }
  else h+=ordOffer();   // v5.37: the order of the shift — taken, or the two on offer
  h+=sec(esc(T('o_jNow')));
  l.slice(0,3).forEach(function(o,i){ var go=OBJ_GO[o.code]||(o.p?'w':'');
    h+='<div class="orow'+(i?' alt':'')+'"><i></i><div><b>'+esc(objT('o_',o))+(o.p&&planet(o.p)?' — '+esc(pname(o.p)):'')+'</b><span>'+esc(o.code==='o_survey'&&!nightKnown(G)?T('ow_surveyDate'):o.code==='o_kit'?fill(T('ow_kit'),kitNum(o)):objT('ow_',o))+'</span></div>'+
      (go?'<button type="button" class="b" data-act="goal" data-v="'+i+'">'+esc(T('o_show'))+'</button>':'')+'</div>' });
  if(can('tech')){ h+=sec(esc(fill(T('o_jNext'),{g:roman(D.g-1)})));
    h+='<div class="opg">'+objBar(fill(T('o_jWorlds'),{n:D.need}),Math.min(D.settled,D.need)+' / '+D.need,D.settled/Math.max(1,D.need))+objBar(T('o_jParts'),num(D.work)+' / '+num(D.workNeed),D.work/Math.max(1,D.workNeed),C.parts)+'</div>'+
      '<div class="ogv">'+esc(T('o_jGives'))+'</div>' }
  /* v5.26: the Night is in the journal from year 0 — no date; the way to it (the ring that dates it, core's NIGHT_TRIGGER_SECTORS)
     is named once the rings and the Tech tab are open. No rule and no reward. */
  if(!G.night&&nightKnown(G)){ h+=sec(esc(T('o_jNight')),esc(T('u_nightNo')));   // v5.41: the date is behind the door, past the last ring; v5.51: said only once the ark program is open
    if(can('tech')&&can('ring2')) h+='<div class="ock yet"><i>✗</i><b>'+esc(T('o_jDate'))+'</b><span>'+esc(fill(T('o_jDateV'),{n:roman(K.RING_LAST-1),a:SECTORS.length,k:K.RING_LAST}))+'</span></div>' }
  if(A&&can('ark')){ if(G.night) h+=sec(esc(T('o_jNight')),esc(fill(T('o_jYear'),{y:A.night}))); else h+=sec(esc(T('u_tabArk')));
    h+='<div class="ah-big"><div class="wk"><small>'+esc(T('u_wake'))+'</small><b>'+num(A.wake)+'</b></div><div class="sl"><small>'+esc(T('u_sleepOn'))+'</small><b>'+num(Math.max(0,A.board-A.wake))+'</b></div></div>';
    var ck=function(ok,name,v){ return '<div class="ock '+(ok?'ok':A.near?'no':'yet')+'"><i>'+(ok?'✓':'✗')+'</i><b>'+esc(name)+'</b><span>'+esc(v)+'</span></div>' };
    h+=ck(A.caps>=A.board&&A.caps>0,T('o_jPods'),fill(T('o_jPodsV'),{n:num(A.caps),k:num(A.board)}))+
       ck(A.convoy,T('o_jConvoy'),fill(T('os_convoy'),{n:A.have,k:A.all}))+
       ck(A.ready,T('o_jArkDrive'),fill(T('o_jArkDriveV'),{g:roman(A.mark),h:roman(A.lvl)})) }
  if(O.done.length){ h+=sec(esc(T('o_jDone')),String(O.done.length));
    O.done.slice().reverse().forEach(function(e){ h+='<div class="odn"><b>'+e.day+'</b><span>'+esc(objDone(e))+'</span></div>' }) }
  return '<div class="win sm" id="goals">'+head(esc(T('o_jTitle')),'',HEXI)+'<div class="bd">'+h+'</div></div>' }
function objGo(i){ var o=objNow(objectives(G))[i]; if(!o) return; var go=OBJ_GO[o.code];
  U.pop=null;
  if(go==='hack'){ U.win=null; U.hackGo=true }
  else if(go==='tech'){ U.win=null; U.tab='tech'; U.ttab='over' }
  else if(go){ U.tab=null; U.win=go }
  else if(o.p&&planet(o.p)) openWorld(o.p,o.code==='o_line'||o.code==='o_feed'?'add':o.code==='o_kit'?'mach':null) }

/* v4.35: what the yards are building, top right of the map — the three nearest, and how many more */
function building(){ return G.ships.filter(function(s){ return s.mode==='building' }).sort(function(a,b){ return a.t-b.t }) }
function hullProgress(s){ var h=HULLS[s.hull], tot=Math.max(1,h?h.days:1); return Math.max(0,Math.min(1,1-(s.t||0)/tot)) }
function forWorld(s){ return s.lineFor||(s.pend&&s.pend.from)||null }
function drawCards(){ var b=can('yard')?building():[], h=IM.beat<3?imCard():imOkBar()+objCard()+ordBlock()+ordFlash()+ordCard(), hk=IM.beat<3?null:hackNext(G);   // v5.21: the objective is the first card
  if(hk&&!hackOn()) h+='<button class="bcard hk" type="button" data-act="hack"><b>'+esc(T('hk_card'))+'</b><span>'+esc(hackWho(hk))+'</span><i>'+esc(T('hk_cardGo'))+'</i></button>';   // v5.09 (Nikita 10.11): the hack never opens by itself — this card, the Tech tab or the Ark window start it
  /* v5.44 (Nikita 19.11: «в правой части экрана показывает какие суда сейчас строятся. Хочу, чтобы это было в отдельном блоке что-то вроде shipyard progress/building»):
     the yards' hulls are one block of their own under the objective's — BUILDING, the count, and a timer row for each (name, where to, years left, the bar), as the builder timers of Clash of Clans */
  if(b.length){ h+='<div class="bblk"><div class="hd"><span>'+ic('tYard',13,C.mid)+esc(T('u_building'))+'</span><em>'+b.length+'</em></div>';
    b.slice(0,3).forEach(function(s){ var w=forWorld(s);
      h+='<button class="bcard" type="button" data-act="tab" data-v="yard">'+shipIc(shipClass(s),26)+'<b>'+esc(T(shipClass(s))+' '+roman(hullGen(s)))+'</b><span>→ '+esc(w?pname(w):T('u_freeHull'))+'</span><i>'+s.t+' '+yrs(s.t)+'</i><u style="width:'+Math.round(hullProgress(s)*100)+'%"></u></button>' });
    if(b.length>3) h+='<div class="more">'+esc(fill(T('u_moreYard'),{n:b.length-3}))+'</div>';
    h+='</div>' }
  setHTML('cards',h);
  setHTML('zoom',can('zoom')?'<button type="button" data-act="zoom" data-v="out">−</button><button type="button" data-act="zoom" data-v="in">+</button><button type="button" data-act="zoom" data-v="fit">'+esc(T('u_fit'))+'</button>':'') }

/* ---------- top: the year, the Night, the advisor, the clock ---------- */
/* v4.49 (Claude's playtest 04.11): a world window stops the clock too — at 4× up to 9 years went by while one was read, and the
   redraw every year ate presses in it. A world window still closes on a click outside it (winLight); the tabs do not */
function winPause(){ return !!U.win }
function winLight(){ return !!U.win&&!!planet(U.win) }
function bigKind(){ if(!U.langPicked) return U.menu?null:'lang'; if(G.over) return 'over'; if(nightKnown(G)&&!G.nightSeen) return 'night'; if(U.notes.length) return 'note'; return null }   // v5.43: no shift window — its orders are on the objective card
function modal(){ return !!U.menu||!!bigKind()||!el('logbox').hidden||hackOn() }
/* the hack (web/hack.js, Nikita 04.11): a finished drive mark or a paid ark level waits for it (core.js «the hack»).
   v5.09 (Nikita 10.11: «взлом происходит как-то неожиданно… Игрок должен сам решить, когда взламывать»): it never opens by itself.
   A waiting hack shows a card top right (drawCards), a flag on the tab and a button in the Tech panel / the Ark window; any of them
   sets U.hackGo and the hack opens on the next frame. The clock runs while it waits and stands while it is open. */
function hackOn(){ return !!(window.LBhack&&window.LBhack.isOpen()) }
function hackWho(h){ return h.k==='drive'? fill(T('hk_cGen'),{g:roman(h.g)}) : fill(T('hk_cArk'),{l:roman(h.l-1)}) }
function hackCheck(){ var h=G&&!G.over&&hackNext(G); if(!h||!U.hackGo||!window.LBhack||hackOn()||modal()) return; U.hackGo=false;
  var m=(G.hacks||0)+1, n=h.k==='drive'?Math.min(K.HACK_TOP,Math.max(1,h.g||1)):Math.max(1,h.l||1);   // v5.09: the two hacks are told apart — a drive mark meets the serpent at the number of the generation it opens (II → 1: h.g counts from 1), the ark meets the hive with as many rings as the level
  act(G,'hack_open',{k:h.k,lv:n});
  window.LBhack.open({T:T,kind:h.k==='drive'?'serpent':'hive',level:n,who:hackWho(h),seed:G.seed+m*7919,
    lore:T(L[U.lang]['hk_m'+m]!==undefined?'hk_m'+m:'hk_m0'),
    unlock:h.k==='drive'? fill(T('hk_unGen'),{g:roman(h.g)}) : fill(T('hk_unArk'),{l:roman(h.l-1)}),
    onTry:function(r){ if(r.k!=='start') act(G,'hack_'+r.k,{lv:r.lv,t:r.t,hp:r.hp}) },
    onWin:function(){ hackWin(G); autosave(); draw() },
    onLater:function(){ U.hackGo=false; act(G,'hack_later',{lv:n}); draw() } }) }
function halted(){ return U.paused||winPause()||modal() }
/* ❚❚ / Space: a toggle only when the player's own pause is all that holds the clock. With a tab, card or helper holding it
   too the press pins the pause — it used to flip a hidden U.paused, so closing the tab set the clock running (playtest 04.11) */
function pauseToggle(){ if(winOnly()){ runClock(); return } U.paused=!(U.paused&&!winPause()&&!modal()) }
/* v5.44 (Nikita 19.11: «кликая на две палочки время не начинает идти, пока я не закрою вкладку с планетой»): when only a window
   holds the clock (no card that needs a decision, no helper), the press on ❚❚ / 1× / 2× / 4× / Space closes it and starts the clock */
function winOnly(){ return winPause()&&!modal() }
function runClock(){ if(winOnly()){ U.win=null; U.pop=null; U.help=null; U.scrapArm=null } U.paused=false }
var SPEEDS=[1,2,4];   // v4.42 (Nikita, 24.10): no 10× — presses were lost to the redraw at that pace
/* v4.46 (Nikita, 03.11: «уведомление вверху не нужно, удалить»): the WAKE number of v4.45 is gone from the top bar; the ark tab keeps it */
function drawTop(){
  var h='<div class="logo"><svg class="mk" viewBox="0 0 120 120" aria-hidden="true"><use href="#i-mark"/></svg>LAST BERTH</div><div class="yr"><small>'+esc(T('u_year'))+'</small><b>'+G.day+'</b></div>';
  /* v5.26 (Nikita 13.11: «если сразу будет ночь, то это хороший хук, но когда — пока неизвестно»; a live player left at year 405
     without ever seeing what the game is about): the Night stands up here from year 0, with or without the helper — no year
     until the door dates it (.nd before it), then the years left */
  /* v5.47 (Nikita 30.11: «i wanna have opportunity to click night and little understand what is it»): the tile is a button, a small card under it */
  var nb=function(cls){ return '<button type="button" class="yr night'+cls+(U.pop==='night'?' on':'')+'" data-act="pop" data-v="night" aria-label="'+attr(T('u_night'))+'">' };
  /* v5.51 (Nikita 21.12, «remove all nights mentions»): nothing about the end at the start; from the ark program's opening (ring 3 or year 1000) the tile says
     ARK PROGRAM and the ark's level; behind the door it counts the years to the launch (G.night - G.day) and names the year */
  if(G.night) h+=nb('')+'<small>'+ic('night',11,C.red)+esc(T('u_launchIn'))+'</small><b>'+nightLeft(G)+'</b><span>'+esc(fill(T('o_jYear'),{y:G.night}))+'</span></button>';
  else if(nightKnown(G)) h+=nb(' nd')+'<small>'+ic('night',11,C.ark)+esc(T('u_night'))+'</small><b>'+arkRings(G)+'</b><span>'+esc(T('u_arkLvlSub'))+'</span></button>';
  if(can('ark')&&nightKnown(G)){ var twk=arkWakeN(G), tab_=arkSouls(G); h+='<div class="yr wso" id="topwake"><small>'+esc(T('u_topWake'))+'</small><b style="color:'+C.food+'">'+num(twk)+'</b><span>·</span><b style="color:'+C.ark+'">'+num(Math.max(0,tab_-twk))+'</b></div>' }
  if(can('advisor')){ var n=advRows().filter(function(r){ return r[0]!==C.mid }).length; h+='<button class="adv'+(U.pop==='adv'?' on':'')+(n?'':' calm')+'" type="button" data-act="pop" data-v="adv">'+ic('warn',15)+'<span>'+esc(T('u_needs'))+'</span><b>'+n+'</b></button>' }
  var hz=halted();
  h+='<div class="spd">'+(hz?'<span class="pz">'+esc(T('u_paused'))+'</span>':'');
  if(can('speed')){ h+='<button type="button" data-act="spd" data-v="0" class="'+(hz?'on pzb':'')+'" title="Space">❚❚</button>';
    SPEEDS.forEach(function(v,i){ h+='<button type="button" data-act="spd" data-v="'+v+'" class="'+(!hz&&U.speed===v?'on':'')+'" title="'+(i+1)+'">'+v+'×</button>' }) }
  h+='<button type="button" data-act="pop" data-v="menu" class="'+(U.pop==='menu'?'on':'')+'" aria-label="menu">≡</button></div>';
  setHTML('top',h);
}
/* v3.7 (Nikita, 23.09): a resource that is being spent faster than it comes in must say so. The trend is the real change of the
   stockpile over the last TREND_YEARS, deliveries included. */
var TREND_YEARS=60;
function trendTick(){ var E=G.earth, h=U.hist;
  if(h.length&&h[h.length-1].day===G.day) return;
  if(h.length&&h[h.length-1].day>G.day) U.hist=h=[];
  h.push({day:G.day,metal:E.metal,food:E.food,fuel:E.fuel,parts:E.parts,people:E.people});
  if(h.length>TREND_YEARS+5) h.splice(0,h.length-(TREND_YEARS+5)) }
/* v5.44: the breakdown under a tile averages the very years the tile's trend does, so the two numbers are one (the span of U.hist, up to TREND_YEARS) */
function trendYears(){ var h=U.hist; if(h.length<6) return TREND_YEARS; var y=h[h.length-1].day-h[Math.max(0,h.length-1-TREND_YEARS)].day; return y>=5?y:TREND_YEARS }
function trend(k){ var h=U.hist; if(h.length<6) return null; var a=h[Math.max(0,h.length-1-TREND_YEARS)], b=h[h.length-1]; var y=b.day-a.day; if(y<5) return null; return (b[k]-a[k])/y }
/* v4.42: people are not a stockpile — the settlers and crews you send are a choice, not a trend (year 14 showed «▼ −2.3» while
   Earth grew). The strip and the Earth window show what Earth raises a year, as the shift report does. */
function peopleRate(){ return G.hungry?0:handsRate(G) }
/* v4.49 (Claude's playtest 04.11, Nikita: «а это»): the births multiplier is the main lever of the score and was invisible —
   ×FED_MIN on an empty larder up to ×FED_MAX with FED_YEARS of food in store; 0 while Earth starves */
function birthX(){ return G.hungry?0:fedMult(G) }
function birthCol(x){ return x>=K.FED_MAX-0.005?C.food:(x>=1?C.people:C.red) }
function birthTxt(x){ return '×'+x.toFixed(2) }
function drawRes(){ var E=G.earth, nd=G.need||earthNeed(G), h='';
  trendTick();
  RES.forEach(function(k){
    if(!can(k)){ h+='<div class="rc off"></div>'; return }
    var t=k==='people'?peopleRate():trend(k), tt='';
    if(t!==null){ var up=t>=0.05, dn=t<=-0.05; tt='<span class="'+(up?'up':(dn?'dn':'fl'))+'">'+(up?'▲ +':(dn?'▼ −':'— '))+Math.abs(t).toFixed(1)+esc(T('u_perYr'))+'</span>' }
    var bad=(k==='food'&&(G.hungry||E.food/Math.max(0.1,nd.food)<25))||(k==='metal'&&(G.cold||E.metal/Math.max(0.1,nd.metal)<25))||(k==='fuel'&&E.fuel<30);
    var fc=k==='food'?(G.foodFc||(G.day<200?foodForecast(G):null)):null, ends=fc?'<em>'+esc(fill(T('u_ends'),{y:fc.y}))+'</em>':'';   // v4.36: the core forecasts from year 200; the strip shows the end from year 0
    if(k==='food'&&(!fc||fc.n>K.FOOD_HORIZON)&&IM.beat===2&&(G.delivered.food||0)>0){ var tg_=trend('food'); ends='<em class="imgrow'+(Date.now()<IM.flash?' fl':'')+'">'+esc(tg_!==null&&tg_>0.05?fill(T('im_fedUp'),{t:tg_.toFixed(1)}):T('im_fed'))+'</em>' }   // v5.50: in beat 2 the red ENDS turns into the green number once food is home
    if(k==='people'){ var bx=birthX(); ends='<em style="color:'+birthCol(bx)+'" title="'+attr(fill(T('u_birthsHint'),{lo:birthTxt(K.FED_MIN),hi:birthTxt(K.FED_MAX),n:K.FED_YEARS,y:Math.floor(E.food/Math.max(0.1,nd.food||1))}))+'">'+esc(fill(T('u_birthTop'),{x:birthTxt(bx)}))+'</em>' }
    h+='<div class="rc'+(bad?' bad':'')+(U.gtick&&U.gtick[k]>Date.now()?' tk':'')+(U.pop==='flow:'+k?' on':'')+'" data-r="'+k+'" data-act="pop" data-v="flow:'+k+'"><small>'+resIc(k,13)+esc(T(k).toUpperCase())+ends+'</small><b style="color:'+C[k]+'">'+num(E[k])+'</b>'+tt+'</div>' });
  setHTML('res',h) }

/* ---------- tabs and their flags ---------- */
/* BRIEF (Nikita 14.10): the flags speak of Earth, the yard, the fleet and the ark; the advisor is for worlds only.
   v4.35: Tech gets a flag too when a ring can be charted or the drive programme can start (Claude — awaiting review). */
var TABS=[['earth','tEarth','u_tabEarth',C.earth],['worlds','tWorlds','u_tabWorlds',C.metal],['tech','tTech','u_tabTech',C.ink],['yard','tYard','u_tabYard',C.ink],['fleet','tFleet','u_tabFleet',C.ink],['path','tPath','u_tabPath',C.ink]];   // the last one: PATH from year 0, HYPERION once the ship is opened
function freeAtPier(){ return G.ships.filter(function(s){ return s.mode==='idle'&&s.at==='earth'&&!(s.from&&s.to)&&!s.pend }) }
function flags(){ var F={}, E=G.earth, nd=G.need||earthNeed(G);
  // Earth: hunger, then the larder, then metal and fuel
  if(G.hungry) F.earth=[T('u_flHungry'),C.red];
  else if(foodShort(G)) F.earth=[fill(T('u_flFood'),{y:G.foodFc.y}),C.red];
  else if(G.cold||E.metal/Math.max(0.1,nd.metal)<25) F.earth=[T('u_flMetal'),C.red];
  else if(E.fuel<60) F.earth=[T('u_flFuel'),C.people];
  if(!F.earth&&nd.food>0){ var yf=E.food/Math.max(0.1,nd.food), fm=0; for(var fk in G.colonies){ if(planet(fk).kind==='farm'&&G.reserves[fk]>0&&onLine(G,fk).length) fm++ }
    if(yf<K.FOOD_WARN_YEARS&&!fm) F.earth=[fill(T('u_alertFoodBody'),{n:Math.round(yf)}),C.red] }   // v5.43: the rations warning was a toast once a shift — now the Earth tab's red badge
  var b=building().length; if(b) F.yard=[fill(T('u_flYard'),{n:b}),C.ink,b];
  var fr=freeAtPier(), idle=fr.filter(function(s){ return !s.reserve&&!s.mutiny }).length, mut=fr.filter(function(s){ return s.mutiny }).length, cw=G.ships.filter(function(s){ return s.crewWait&&s.mode==='idle' }).length;
  if(cw) F.fleet=[fill(T('u_flCrew'),{n:cw}),C.red,cw];
  else if(idle) F.fleet=[fill(T('u_flIdle'),{n:idle}),C.people,idle];
  else if(mut) F.fleet=[fill(T('u_flMutiny'),{n:mut}),C.red,mut];
  if(G.night){ var cv=arkConvoy(G);
    if(arkRings(G)<1) F.ark=[T('u_flArkNone'),C.ark];
    else if(!arkReady(G)) F.ark=[T('u_flArkDrive'),C.ark];
    else if(cv.ok) F.ark=[T('u_flConvoyOk'),C.food];
    else if(nightLeft(G)<=K.NIGHT_NEAR*2) F.ark=[fill(T('u_flConvoy'),{n:cv.have,k:cv.all}),C.ark] }   // v5.10: the convoy is a share of the fleet — flagged when the end is near
  if(can('ark')&&arkAfford()&&!(G.night&&!arkConvoy(G).ok&&nightLeft(G)<=K.NIGHT_NEAR*2)) F.ark=[fill(T('u_flArkRing'),{n:roman(arkPaid(G))}),C.food];   // v5.34 (p.11)
  if(can('parts')&&hubAfford()) F.worlds=[T('u_flHub'),C.food];
  /* v5.47 (Nikita 30.11: «Game just say you can but i dont need them. So when i need i forgot»): the drive has no window — its mark
     stays on Tech as long as the programme can start. Several things there are counted on the one badge, none hides another */
  var tf=[]; if(canSurvey(G)==='ok') tf.push([fill(T('u_flSurvey'),{n:SECTORS.length+1}),C.food]);
  if(driveAfford()) tf.push([T('u_flDrive'),C.food]);
  var hkF=hackNext(G); if(hkF&&!hackOn()){ if(hkF.k==='drive') tf.push([T('u_flHack'),C.people]); else F.ark=[T('u_flHack'),C.people] }   // v5.09: a waiting hack flags its tab
  if(tf.length) F.tech=tf.length>1?[tf.map(function(x){ return x[0] }).join(' · '),tf[0][1],tf.length]:tf[0];
  if(!F.ark&&pathShip()&&!G.pathShipSeen) F.ark=[T('u_flShip'),C.people];   // the moment the ship is opened: the flag stays until her column has been seen (a flag that asks for something comes first)
  return F }
function drawTabs(){ var F=flags(), h='';
  TABS.forEach(function(t){ var k=t[0], path=k==='path', ship=path&&pathShip();
    if(path?!pathOpen():!can(k)){ h+='<div class="tab tlk"></div>'; return }   // v5.49 (Nikita 14.12: «path icon almost at start» — «2nd ring»): the PATH tab is blank until the second ring is charted; the others stay blank until their step
    /* the ship's own flags and card marks keep their old key (ark): the ship is reached through this tab */
    var key=path?'ark':k, on=path?(U.win==='path'||U.win==='ark'):(U.win===k||U.tab===k), f=F[key], col=ship?C.ark:t[3];
    /* v5.43 (Nikita 18.11, the notices after Clash of Clans): the flag is a badge on the button — a number, or «!»; red is an alarm,
       yellow is something to do; its words are the button's hover title. The fresh-tab dot gives way to it */
    h+='<button class="tab'+(on?' on':'')+(!on&&goalHas('tab',key)?' gp':'')+(ship?' tship':'')+'" type="button" data-act="tab" data-v="'+k+'"'+(f?' title="'+attr(f[0])+'"':'')+'>'+ic(ship?'tShip':t[1],30,on?(k==='earth'?col:'#000'):col)+'<span>'+esc(T(ship?'u_tabShip':t[2]).toUpperCase())+'</span>'+(U.tut.fresh[key]&&!on&&!f?'<i class="new"></i>':'')+
      (f&&!on?'<em class="bdg'+(f[1]===C.red?' red':'')+'">'+(f[2]?num(f[2]):'!')+'</em>':'')+'</button>' });
  setHTML('tabs',h) }

/* ---------- PATH: the way of the run (Nikita 30.11: his drawing, the mock-up G2c of design/moments-mock r4) ----------
   A step is a pair — ring r and drive generation r−1, as driveAhead() holds them; it is closed when both are done, and then the next
   pair grows in (once, G.pathStep). The goal boxes name only the conditions that are not resources, with their numbers, and one line
   that says what is missing; prices live in Tech («no need amount of resources»). The gifts are counted by the core (mileRingDue,
   mileGenDue), and a resource the player has not met is not shown. The future is not shown: the stage names appear as they come */
var PATH_MS=2900;
function pathOpen(){ return !!G&&(visRings()>=2||pathShip()) }   // v5.49 (Nikita 14.12: «2nd ring»): the tab is blank until the second ring is on the player's chart — visRings(): the helper keeps ring 2 back until its ring2 step; with the helper skipped the core's two rings are both open from year 0, and so is the tab
function pathShip(){ return !!G&&nightKnown(G)&&can('ark') }
function pathModel(){ var rings=SECTORS.length, lvl=G.driveLvl||0, step=Math.max(1,Math.min(rings-2,lvl)+1), r=step+2, g=step+1;
  var worlds=settledCount(G), host=0; for(var k in G.colonies){ if(planet(k).kind==='works') host=Math.max(host,Math.floor(G.colonies[k].pop)) }
  var m={step:step,r:r,g:g,rings:rings,lvl:lvl,ship:pathShip(),worlds:worlds,host:host,
    ringNone:r>K.RING_LAST, ringDone:rings>=r||r>K.RING_LAST, genDone:lvl>=g-1};   // no ring past the last: that goal counts as done
  m.end=m.ringDone&&m.genDone;   // both done and the step did not move on — only at the very end of the way
  /* is anything left after this pair? a ring past it that is not charted, or a generation past it that is not reached */
  m.more=K.RING_LAST>Math.max(r,rings)||K.GEN_LAST>Math.max(g-1,lvl);
  /* which must come first, as the rule stands: driveAhead() — 0, or the ring to chart before the next mark */
  var ahead=(m.genDone||G.drive||hackWait(G,'drive'))?0:driveAhead(G);
  m.locked=ahead>0&&!m.ringDone; m.after=ahead?roman(ahead-1):'';
  return m }
/* the gifts of a pair: [{k:'metal'|'fuel'|'hull', n}] — a resource not met yet is left out */
function pathGiftList(due,hulls){ var out=[]; ['metal','fuel'].forEach(function(r){ if(due[r]>0&&can(r)) out.push({k:r,n:due[r]}) }); if(hulls) out.push({k:'hull',n:hulls}); return out }
function pathRingGift(r){ return r>K.RING_LAST?[]:pathGiftList(mileRingDue(G,r-1),0) }                 // ring r, counted from 1: charted when r−1 are open
function pathGenGift(g){ return g>K.GEN_LAST+1?[]:pathGiftList(mileGenDue(G,g-2),K.MILE_GEN_HULLS) }   // Generation g: the mark from level g−2 to g−1
function pathPairGift(r,g){ var sum={}; pathRingGift(r).concat(pathGenGift(g)).forEach(function(x){ sum[x.k]=(sum[x.k]||0)+x.n });
  return ['metal','fuel','hull'].filter(function(k){ return sum[k] }).map(function(k){ return {k:k,n:sum[k]} }) }
function pathIc(k,sz){ return k==='hull'?'<span class="pa-hull">'+ic('paHull',sz)+'</span>':resIc(k,sz) }
function pathChips(list){ return list.map(function(x){
  var t=x.k==='hull'?esc(fill(T(x.n===1?'pa_hauler1':'pa_haulers'),{n:x.n})):'+'+num(x.n);
  return '<i class="pa-gf" data-g="'+x.k+'" data-n="'+x.n+'" title="'+attr(T(x.k==='hull'?'hauler':x.k))+'">'+pathIc(x.k,13)+t+'</i>' }).join('') }
function pathGives(key,list){ return '<div class="pa-gives">'+(list.length?'<span>'+esc(T(key))+'</span>'+pathChips(list):'')+'</div>' }
function pathNeed(key,icon,have,want){ var ok=have>=want, f=Math.max(0,Math.min(1,want?have/want:1));
  return '<li class="'+(ok?'pa-ok':'')+'" data-need="'+key+'">'+ic(icon,15)+'<span>'+esc(T(key))+'</span><b>'+(ok?'✓ ':'')+num(Math.min(have,want))+' / '+num(want)+'</b><u style="width:'+Math.round(f*100)+'%"></u></li>' }
function pathShort(res){ return can(res)?fill(T('pa_stShort'),{r:T(res).toLowerCase()}):T('pa_stShortAny') }
/* the state line of a goal: what is missing, in the core's own order of refusals, with no amounts */
function pathRingState(){ var c=canSurvey(G);
  if(c==='ok') return {ok:1,t:T('pa_stSurvey')};
  if(c==='settled') return {t:T('pa_stWorlds')};
  return {t:pathShort(c)} }
function pathGenState(){ var w=startDriveWhy(), c=typeof w==='string'?w:w[0];
  if(c==='ok') return {ok:1,t:T('pa_stStart')};
  if(c==='running') return {ok:1,t:T('pa_stRunning'),bar:Math.max(0,Math.min(1,(G.driveWork||0)/driveWorkFor(G)))};
  if(c==='hack') return {ok:1,t:T('pa_stHack')};
  if(c==='needsettled') return {t:T('pa_stWorlds')};
  if(c==='nohost') return {t:T(worksList().length?'pa_stGrow':'pa_stWorks')};
  if(c.indexOf('short_')===0) return {t:pathShort(c.slice(6))};
  return {t:whyText(c,typeof w==='string'?null:w[1])} }
function pathStateHtml(s){ return '<div class="pa-state'+(s.ok?' pa-ready':'')+'"><i></i><b>'+esc(s.t)+'</b>'+(s.bar!==undefined?'<span class="pa-bar"><u style="width:'+(s.bar*100).toFixed(1)+'%"></u></span>':'')+'</div>' }
function pathGo(v){ return '<button type="button" class="pa-go" data-act="totech" data-v="'+v+'"'+(can('tech')?'':off('path_notech'))+'>'+esc(T('pa_toTech'))+'</button>' }
function pathDoneCard(card,small,title,gift){ return '<div class="pa-card pa-done" data-card="'+card+'"><small>'+esc(small)+'</small><h3>'+esc(title)+'</h3><div class="pa-tick">✓</div>'+pathGives('pa_gave',gift)+'</div>' }
function pathRingCard(m){ var small=T('pa_newRing');
  if(m.ringNone) return pathDoneCard('ring',small,T('pa_allRings'),[]);
  if(m.ringDone) return pathDoneCard('ring',small,fill(T('pa_ringDone'),{r:roman(m.r-1)}),pathRingGift(m.r));
  return '<div class="pa-card pa-open" data-card="ring"><small>'+esc(small)+(m.locked?'<em>'+esc(T('pa_first'))+'</em>':'')+'</small><h3>'+esc(fill(T('pa_chart'),{r:roman(m.r-1)}))+'</h3>'+
    '<ul class="pa-nd">'+pathNeed('pa_worlds','tWorlds',m.worlds,K.SURVEY_REACH*m.rings)+'</ul><div class="pa-fill"></div>'+pathStateHtml(pathRingState())+'<div class="pa-fill"></div>'+pathGives('pa_gives',pathRingGift(m.r))+pathGo('ring')+'</div>' }
function pathGenCard(m){ var small=T('pa_nextGen'), title=fill(T('pa_gen'),{g:roman(m.g-1)});
  if(m.genDone) return pathDoneCard('gen',small,fill(T('pa_genDone'),{g:roman(m.g-1)}),pathGenGift(m.g));
  var list='<ul class="pa-nd">'+pathNeed('pa_worlds','tWorlds',m.worlds,driveReachFor(G))+pathNeed('pa_host','works',m.host,K.DRIVE_POP)+'</ul>';
  if(m.locked) return '<div class="pa-card pa-locked" data-card="gen"><small>'+esc(small)+'</small><h3>'+esc(title)+'</h3><div class="pa-lock">'+esc(fill(T('pa_after'),{r:m.after}))+'</div>'+list+'<div class="pa-fill"></div>'+pathGives('pa_gives',pathGenGift(m.g))+'</div>';
  return '<div class="pa-card pa-open" data-card="gen"><small>'+esc(small)+'</small><h3>'+esc(title)+'</h3>'+list+'<div class="pa-fill"></div>'+pathStateHtml(pathGenState())+'<div class="pa-fill"></div>'+pathGives('pa_gives',pathGenGift(m.g))+pathGo('gen')+'</div>' }
/* the third box: what comes after — the two goals counted, what the step gives, and that new goals follow. At the end of the way
   (both done) no gifts to come and no promise of more: one quiet line */
function pathThird(m){ var n=(m.ringDone?1:0)+(m.genDone?1:0), r=52, len=2*Math.PI*r;
  var dial='<svg class="pa-dial" viewBox="0 0 128 128" aria-hidden="true"><circle cx="64" cy="64" r="'+r+'" class="pa-dbg"/>'+
    (n?'<circle cx="64" cy="64" r="'+r+'" class="pa-dfg" stroke-dasharray="'+(len*n/2).toFixed(1)+' '+len.toFixed(1)+'" transform="rotate(-90 64 64)"/>':'')+'<text x="64" y="72">'+n+' / 2</text></svg>';
  var box='<div class="pa-third"><h3>'+esc(T('pa_develop'))+'</h3>';
  if(m.end) return box+'<div class="pa-fill"></div>'+dial+'<p class="pa-end">'+esc(T('pa_allDone'))+'</p><div class="pa-fill"></div></div>';
  var tiles=pathPairGift(m.r,m.g).map(function(x){ return '<div class="pa-tile" data-pay="'+x.k+'" data-n="'+x.n+'">'+pathIc(x.k,26)+'<b>'+(x.k==='hull'?'':'+')+num(x.n)+'</b><span>'+esc(x.k==='hull'?T(x.n===1?'pa_hull1':'pa_hulls'):T(x.k).toLowerCase())+'</span></div>' }).join('');
  return box+'<p class="pa-lead">'+esc(T('pa_stepGives'))+'</p>'+dial+'<div class="pa-tiles">'+tiles+'</div><div class="pa-fill"></div>'+(m.more?'<div class="pa-next">'+esc(T('pa_follow'))+'</div>':'')+'</div>' }
/* the ship's own column: HELM's word until the player has been to her, then the hive in small and what the next ring gives */
function pathHive(paid,cv){ var N=paid+1, rc=Math.max(N+2,4), r=118/(rc*1.75), cx=130, cy=130;
  var at=function(q,rr){ return [cx+r*1.5*q,cy+r*HIVE_S3*(rr+q/2)] }, out='<polygon class="h core" points="'+hivePts(cx,cy,r-1)+'"/>';
  for(var ring=1;ring<=N;ring++){ var q=0, rr=-ring;
    for(var side=0;side<6;side++) for(var j=0;j<ring;j++){ var xy=at(q,rr); out+='<polygon class="h '+(ring<=paid?'on':'next')+'" points="'+hivePts(xy[0],xy[1],r-1.1)+'"/>'; q+=HIVE_D[side][0]; rr+=HIVE_D[side][1] } }
  var q2=0, r2=-rc, lit=Math.floor(36*(cv.all?cv.have/cv.all:0));
  for(var s2=0;s2<6;s2++){ for(var j2=0;j2<6;j2++){ var f=j2/6*rc, xy2=at(q2+HIVE_D[s2][0]*f,r2+HIVE_D[s2][1]*f); out+='<polygon class="h cv'+(s2*6+j2<lit?' on':'')+'" points="'+hivePts(xy2[0],xy2[1],Math.min(r-1.1,7))+'"/>' } q2+=HIVE_D[s2][0]*rc; r2+=HIVE_D[s2][1]*rc }
  return '<svg class="pa-hive" viewBox="0 0 260 260" aria-hidden="true">'+out+'</svg>' }
function pathShipState(k){ var w=arkCheck(G,k); if(w==='hack') return {ok:1,t:T('pa_stHack')}; if(w!=='ok') return {t:whyText(w)};
  var sw=shortWhy(arkOwed(G,k),G.earth); return sw[0]==='ok'?{ok:1,t:T('pa_stBuild')}:{t:pathShort(sw[0].slice(6))} }
function pathShipBox(){ var head='<small>'+esc(T('pa_shipKind'))+'</small><h3>'+esc(T('u_tabShip'))+'</h3>', go=function(cls){ return '<button type="button" class="pa-go'+cls+'" data-act="toship">'+esc(T('pa_toShip'))+'</button>' };
  if(!G.pathShipRead) return '<div class="pa-ship" data-card="ship">'+head+'<div class="pa-msg"><div class="pa-from"><svg width="30" height="30" viewBox="0 0 120 120" aria-hidden="true"><use href="#i-mark"/></svg><b>'+esc(T('pa_helm'))+'</b></div><h4>'+esc(T('pa_msgTitle'))+'</h4><p>'+
    esc(T(SECTORS.length>=K.NIGHT_TRIGGER_SECTORS?'pa_msgRings':'pa_msgYears'))+'</p>'+go(' pa-yes')+'</div></div>';
  var paid=arkPaid(G), k=paid+1, cv=arkConvoy(G);
  return '<div class="pa-ship" data-card="ship">'+head+pathHive(paid,cv)+'<div class="pa-sum">'+esc(fill(T('pa_sum'),{n:paid,b:num(arkCaps(paid)),a:cv.have,c:cv.all}))+'</div>'+
    '<div class="pa-snext"><b>'+esc(fill(T('pa_buildRing'),{r:roman(k-1)}))+'</b>'+pathStateHtml(pathShipState(k))+'</div><div class="pa-fill"></div>'+
    '<div class="pa-gives"><span>'+esc(T('pa_gives'))+'</span><i class="pa-gf" data-g="people">'+resIc('people',13)+esc(fill(T('pa_berths'),{n:num(arkCaps(k)-arkCaps(paid))}))+'</i><i class="pa-gf" data-g="hull">'+pathIc('hull',13)+esc(T('pa_courier'))+'</i></div>'+go('')+'</div>' }
/* where the run stands, and the quiet line of what is behind */
function pathWhere(m){ var h='', block=m.ship?2:1, names=['pa_stage1','pa_stage2'];
  for(var i=1;i<=block;i++) h+=(i>1?'<s></s>':'')+'<span class="'+(i===block?'pa-cur':'pa-past')+'" data-stage="'+i+'"><i>'+(i<block?'✓':i)+'</i>'+esc(T(names[i-1]))+'</span>';
  return '<div class="pa-where">'+h+'<em>'+esc(fill(T('pa_sumRings'),{r:roman(m.rings-1),g:roman(m.lvl)}))+(m.ship?' · '+esc(fill(T('pa_sumShip'),{n:arkPaid(G)})):'')+'</em></div>' }
function pathTrail(m){ var rows=[{name:T('pa_start'),sub:T('pa_startSub'),gift:[]}], s, l, y;
  for(s=1;s<m.step;s++) rows.push({name:fill(T('pa_trPair'),{r:roman(s+1),g:roman(s)}),gift:pathPairGift(s+2,s+1)});
  for(l=m.g;l<=m.lvl;l++) rows.push({name:fill(T('pa_gen'),{g:roman(l)}),sub:T('pa_aheadRing'),gift:pathGenGift(l+1)});
  for(y=m.r+1;y<=m.rings;y++) rows.push({name:fill(T('pa_ring'),{r:roman(y-1)}),sub:T('pa_aheadGen'),gift:pathRingGift(y)});
  return '<div class="pa-trail"><small>'+esc(T('pa_soFar'))+'</small><ul>'+rows.map(function(t){ return '<li><i></i><b>'+esc(t.name)+'</b>'+(t.sub?'<span>'+esc(t.sub)+'</span>':'')+(t.gift.length?'<span>'+pathChips(t.gift)+'</span>':'')+'</li>' }).join('')+'</ul></div>' }
function winPath(){ var m=pathModel(), done=m.ringDone||m.genDone;
  var note=m.end?'':(m.locked?fill(T('pa_ringFirst'),{r:roman(m.r-1)}):T(done?'pa_oneLeft':'pa_either'));
  var goals='<div class="pa-goals"><div class="pa-brk"><span>'+esc(T('pa_goals'))+'</span>'+(note?'<em class="'+(m.locked?'pa-must':'')+'">'+esc(note)+'</em>':'')+'</div><div class="pa-pair">'+pathRingCard(m)+(m.locked?'<div class="pa-then" aria-hidden="true">›</div>':'')+pathGenCard(m)+'</div></div>';
  return '<div class="win path'+(m.ship?' pa-has':'')+'" data-step="'+m.step+'">'+head(esc(T(m.ship?'u_tabShip':'u_tabPath').toUpperCase()),esc(T('u_timePaused')),ic(m.ship?'tShip':'tPath',18,m.ship?C.ark:C.ink),null)+
    '<div class="bd"><div class="pa-stack">'+pathWhere(m)+'<div class="pa-row">'+(m.ship?pathShipBox():'')+goals+'<div class="pa-arrow"><u></u></div>'+pathThird(m)+'</div>'+pathTrail(m)+'</div></div></div>' }

/* ---------- the step closes and the next pair grows in: once, 2.9 s, a press skips it ----------
   The animations are laid on the screen after it is drawn and taken from one clock (GROW.t0): a redraw that rewrites the window gives
   the new nodes the same moment of the same movement, never a new start. The closed pair and the flying gifts live in their own layer
   (#pathfx), which no redraw touches. What was seen is kept in the run (G.pathStep, G.pathShipSeen), so it never plays twice */
var GROW=null;
function pathAnim(){
  if(GROW&&(U.win!=='path'||GROW.G!==G)){ growEnd(); return }
  if(U.win!=='path'||modal()) return;
  if(!GROW){ var m=pathModel(), step=m.step>(G.pathStep||1), ship=m.ship&&!G.pathShipSeen; G.pathStep=m.step; if(!step&&!ship) return;
    GROW={t0:Date.now(),G:G,step:step,ship:ship}; if(ship){ G.pathShipSeen=1; drawTabs() }
    GROW.timer=setTimeout(growEnd,PATH_MS); GROW.anims=[]; growLayer() }
  growLay() }
function growEnd(){ if(!GROW) return; clearTimeout(GROW.timer); GROW.anims.forEach(function(a){ a.cancel() }); GROW=null; var f=el('pathfx'); if(f&&f.parentNode) f.parentNode.removeChild(f) }
function growA(node,kf,at,d,easing){ if(!node||node._grow===GROW) return; node._grow=GROW;
  var a=node.animate(kf,{duration:d,delay:at,fill:'both',easing:easing||'cubic-bezier(.4,0,.2,1)'}); a.currentTime=Date.now()-GROW.t0; GROW.anims.push(a) }
var GROW_RISE=[{opacity:0,transform:'translateY(20px)'},{opacity:1,transform:'none'}], GROW_POP=[{opacity:0,transform:'scale(.4)'},{opacity:1,transform:'scale(1.2)',offset:.7},{opacity:1,transform:'scale(1)'}];
function appBox(e){ var r=e.getBoundingClientRect(), a=el('app').getBoundingClientRect(), z=appZoom(); return {x:(r.left-a.left)/z,y:(r.top-a.top)/z,w:r.width/z,h:r.height/z} }
/* the closed pair as it stood, the gifts that leave it for Earth's stores, the old PATH tab fading off the ship's */
function growLayer(){ var lay=document.createElement('div'); lay.id='pathfx'; lay.setAttribute('aria-hidden','true'); el('app').appendChild(lay);
  var cards=document.querySelectorAll('#ovl .pa-pair>[data-card]');
  if(GROW.step&&cards.length===2){ var a=appBox(cards[0]), b=appBox(cards[1]), m=pathModel(), s=m.step-1, g=document.createElement('div');
    g.className='pa-ghost'; g.style.cssText='left:'+a.x+'px;top:'+a.y+'px;width:'+(b.x+b.w-a.x)+'px;height:'+a.h+'px';
    g.innerHTML=pathDoneCard('ring',T('pa_newRing'),fill(T('pa_ringDone'),{r:roman(s+1)}),pathRingGift(s+2))+pathDoneCard('gen',T('pa_nextGen'),fill(T('pa_genDone'),{g:roman(s)}),pathGenGift(s+1));
    lay.appendChild(g);
    g.querySelectorAll('.pa-tick').forEach(function(t,n){ growA(t,GROW_POP,100+n*150,400) });
    var chips=g.querySelectorAll('.pa-gf'); chips.forEach(function(c,n){ growA(c,GROW_POP,300+n*70,300);
      var k=c.dataset.g, aim=(k==='metal'||k==='fuel')&&document.querySelector('#res .rc[data-r="'+k+'"] b'); if(!aim) return;
      var from=appBox(c), to=appBox(aim), f=document.createElement('div'); f.className='pa-fly'; f.innerHTML=c.outerHTML; f.style.left=from.x+'px'; f.style.top=from.y+'px'; lay.appendChild(f);
      var d='translate('+(to.x-from.x)+'px,'+(to.y-from.y+18)+'px)';
      growA(f,[{opacity:0,transform:'translate(0px,0px) scale(1)'},{opacity:1,transform:'translate(0px,0px) scale(1.6)',offset:.15},{opacity:1,transform:d+' scale(1.2)',offset:.9},{opacity:0,transform:d+' scale(.6)'}],650+n*60,750) });
    growA(g,[{opacity:1},{opacity:0}],950,350) }
  var tab=GROW.ship&&document.querySelector('#tabs [data-v="path"]');
  if(tab){ var t=appBox(tab), gh=document.createElement('div'); gh.className='tab on pa-oldtab'; gh.style.cssText='left:'+t.x+'px;top:'+t.y+'px;width:'+t.w+'px;height:'+t.h+'px';
    gh.innerHTML=ic('tPath',30,'#000')+'<span>'+esc(T('u_tabPath').toUpperCase())+'</span>'; lay.appendChild(gh); growA(gh,[{opacity:1},{opacity:0}],1450,200) } }
function growLay(){ var q=function(s){ return document.querySelectorAll('#ovl '+s) };
  /* the ship first: her column must have its size before anything moves against it */
  if(GROW.ship){ q('.pa-ship').forEach(function(n){ growA(n,[{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0% 0 0)'}],1350,800,'cubic-bezier(.35,0,.2,1)') });
    q('.pa-where [data-stage="2"]').forEach(function(n){ growA(n,GROW_RISE,1100,450) });
    q('.pa-msg>*').forEach(function(n,k){ growA(n,GROW_RISE,1850+k*140,420) });
    var tab=document.querySelector('#tabs [data-v="path"]'); if(tab) growA(tab,[{transform:'scale(1)',boxShadow:'0 0 0 0 rgba(180,140,255,0)'},{transform:'scale(1.12)',boxShadow:'0 0 0 10px rgba(180,140,255,.55)',offset:.35},{transform:'scale(1)',boxShadow:'0 0 0 0 rgba(180,140,255,0)'}],1500,800) }
  if(GROW.step){ q('.pa-pair>[data-card]').forEach(function(c,n){ growA(c,GROW_RISE,1200+n*120,420) });
    var tr=q('.pa-trail li'); if(tr.length>1) growA(tr[tr.length-1],GROW_POP,1300,450);
    q('.pa-third>*:not(h3)').forEach(function(n){ growA(n,[{opacity:0},{opacity:1}],1450,420) }) } }
/* a press while it plays skips to the end — and does nothing else */
window.addEventListener('click',function(ev){ if(GROW&&ev.isTrusted){ ev.stopPropagation(); ev.preventDefault(); growEnd() } },true);

/* ---------- window pieces ---------- */
/* v5.24 (Nikita 13.11, a live player: «некоторые окна не понять, как закрываются… чтобы все окна, у них был крестик в правом верхнем углу…
   нажимаешь, и любое окно в игре закрывается»): one cross, the same place, every window. `what` says what it shuts: win | tab | pop, or
   the acknowledging press of a whole-screen notice (nightok, shiftok, noteok). Yellow — red is the colour of an alarm here */
function xb(act,v){ return '<button type="button" class="xb" data-act="'+(act||'x')+'"'+(v?' data-v="'+v+'"':'')+' aria-label="'+esc(T('u_close'))+'" title="'+esc(T('u_close'))+'"><svg viewBox="0 0 14 14" width="14" height="14" aria-hidden="true"><path d="M2 2 12 12M12 2 2 12" stroke="currentColor" stroke-width="2.2" fill="none"/></svg></button>' }
/* v5.25 (Nikita 13.11, a live player: «хочу открыть какое-то меню, и там была какая-нибудь подсказка… что вот в этом меню происходит»;
   draft H1 of design/help; «в справке должны быть значки… в игре много значков и некоторые не ясно что значат»): a «?» in the header, by
   the cross, opens a sheet about this window — what it is, what to do first, and what is what, each line led by the very sign the
   window uses. HELP[key]() gives those signs in order; the words are h_<key>_w, h_<key>_f and h_<key>_1…n («Name — what it means») */
function hHex(col,full){ return '<svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true"><path d="M8 1.5 13.6 4.75v6.5L8 14.5 2.4 11.25v-6.5Z" '+(full?'fill="'+col+'"':'fill="none" stroke="'+col+'" stroke-width="1.4"')+'/></svg>' }
function hDot(col){ return '<i class="hdot" style="background:'+col+'"></i>' }
function hWm(kind){ return '<span style="color:'+KCOL[kind]+'">'+wmark(kind,true,14)+'</span>' }
function hDep(){ var p=planet(U.win); return resIc(p&&p.kind!=='works'?p.dep:'metal',15) }
function fullHelpIc(){ return '<b class="htx" style="color:'+C.food+'">'+FULL_G+'</b>' }
var HELP={
  earth:function(){ var a=[resIc('people',15),resIc('food',15)]; if(nightKnown(G)) a.push([ic('night',15,C.red),T('h_earth_3')]); a.push([resIc('metal',15),T('h_earth_4')],[resIc('parts',15),T('h_earth_5')]); if(foundryShown()) a.push([resIc('parts',15),T('h_earth_6')]); return a },   // v5.48: the foundry's line only when its block is there
  yard:function(){ return [ic('hold',15,C.mid),ic('speed',15,C.mid),ic('range',15,C.mid),resIc('metal',15),genB(G.gen||0),shipIc('courier',26),ic('pier',15,C.people)] },
  ark:function(){ return [hHex(C.ark,true),hHex(C.mid,false),hHex(CLSCOL.courier,true),hDot(C.food),hDot(C.ark),ic('drive',15,C.ark)] },
  worlds:function(){ return [hWm('mine'),hWm('farm'),hWm('well'),hWm('works'),ic('range',15,C.mid),'<b class="htx">%</b>'] },
  tech:function(){ return [genB(G.gen||0),ic('tWorlds',15,C.food),resIc('parts',15),ic('ring',15,C.food),ic('ark',15,C.ark)] },
  fleet:function(){ return [shipIc('courier',26),genB(G.gen||0),ic('pier',15,C.people),ic('toEarth',15,C.mid),ic('tWorlds',15,C.mid)] },
  world:function(){ return [hDep(),ic('toEarth',15,C.mid),hWm((planet(U.win)||{}).kind||'mine'),resIc('people',15),ic('lift',15,C.people),ic('upgrade',15,C.people),[fullHelpIc(),T('h_world_7')]] },
  works:function(){ return [resIc('metal',15),resIc('parts',15),ic('toEarth',15,C.mid),resIc('people',15),ic('upgrade',15,C.people),[fullHelpIc(),T('h_works_6')]] },
  free:function(){ var a=[hDep(),resIc('people',15),ic('hold',15,C.mid),resIc('fuel',15)], g=giftUi(U.win); if(giftKeys(g).length) a.push(['<b class="htx">+</b>',T('h_free_5')]); if(g&&g.dock) a.push([rareIc('dock',18),T('h_free_dock')]); return a }   // v5.27: «Found here», when the world has it
};
function helpSheet(k){ var ics=HELP[k]&&HELP[k](); if(!ics) return '';
  var li=ics.map(function(icn,i){ var t=typeof icn==='string'?T('h_'+k+'_'+(i+1)):icn[1], j=t.indexOf(' — '); if(typeof icn!=='string') icn=icn[0];   /* v5.29: [sign, words] — a line that is there only sometimes */ return '<li><span class="hi">'+icn+'</span><span>'+(j>0?'<b>'+esc(t.slice(0,j))+'</b>'+esc(t.slice(j)):esc(t))+'</span></li>' }).join('');
  return '<div class="hsheet" id="hsheet"><div class="hc"><div class="hk">'+esc(T('h_what'))+'</div><p>'+esc(T('h_'+k+'_w'))+'</p><div class="hk">'+esc(T('h_first'))+'</div><p>'+esc(T('h_'+k+'_f'))+'</p></div>'+
    '<div class="hc"><div class="hk">'+esc(T('h_signs'))+'</div><ul>'+li+'</ul></div></div>' }
function head(title,sub,icon,what,hk){ var on=hk&&U.help===hk;
  return '<div class="wh">'+(icon||'')+'<b>'+title+'</b><small>'+(sub||'')+'</small>'+
    (hk&&HELP[hk]?'<button type="button" class="qb'+(on?' on':'')+'" data-act="whelp" data-v="'+hk+'" aria-label="'+esc(T('u_help'))+'" title="'+esc(T('u_help'))+'">?</button>':'')+xb('x',what||'win')+'</div>'+(on?helpSheet(hk):'') }
function sec(l,r,id){ return '<div class="sec"'+(id?' id="'+id+'"':'')+'><span>'+l+'</span>'+(r!==undefined&&r!==''?'<span>'+r+'</span>':'')+'</div>' }
function row(l,v,col,id){ return '<div class="rw"'+(id?' id="'+id+'"':'')+'><span>'+l+'</span><b'+(col?' style="color:'+col+'"':'')+'>'+v+'</b></div>' }
function hint(t,cls){ return '<div class="hint'+(cls?' '+cls:'')+'">'+t+'</div>' }
function alertBox(icon,t,warn){ return '<div class="alert'+(warn?' warn':'')+'">'+ic(icon,16,warn?C.people:C.red)+'<span>'+t+'</span></div>' }

/* ---------- Earth: only home and its burn (BRIEF) ---------- */
/* nodes-1.02 (Nikita 05.11): Earth's exchange — what to get, which two resources pay, how much; the price in numbers, the refusal with its reason */
var EX_N={parts:[10,50,200],metal:[50,200,1000],food:[50,200,1000],fuel:[50,200,1000]};
function exOpen(){ return EX_RES.filter(function(k){ return can(k)&&isOpen(G,k) }) }
function exBlock(){ var rs=exOpen(); if(rs.length<3) return '';
  if(rs.indexOf(U.exGet)<0) U.exGet=rs.indexOf('parts')>=0?'parts':rs[0];
  var get=U.exGet, pay=rs.filter(function(k){ return k!==get }), pairs=[];
  for(var i=0;i<pay.length;i++) for(var j=i+1;j<pay.length;j++) pairs.push(pay[i]+'+'+pay[j]);
  if(pairs.indexOf(U.exPay)<0) U.exPay=pairs[0];
  var ns=EX_N[get]; if(ns.indexOf(U.exN)<0) U.exN=ns[0];
  var ab=U.exPay.split('+'), n=U.exN, c=exchangeCost(G,get,ab[0],ab[1],n), w=exchangeCheck(G,get,ab[0],ab[1],n);
  if(w===ab[0]||w===ab[1]) w=shortWhy(c,G.earth);
  var segB=function(act,v,on,lab){ return '<button type="button" data-act="'+act+'" data-v="'+v+'" class="'+(on?'on':'')+'">'+lab+'</button>' };
  var h=sec(esc(T('u_ex')),'');
  h+='<div class="lab">'+esc(T('u_exGet'))+'</div><div class="seg wide exs" id="exget" style="padding:2px 0 6px">'+rs.map(function(k){ return segB('exget',k,k===get,resIc(k,13)) }).join('')+'</div>';
  h+='<div class="lab">'+esc(T('u_exPay'))+'</div><div class="seg wide exs" id="expay" style="padding:2px 0 6px">'+pairs.map(function(pr){ var q=pr.split('+'); return segB('expay',pr,pr===U.exPay,resIc(q[0],13)+'+'+resIc(q[1],13)) }).join('')+'</div>';
  h+='<div class="seg wide exs" id="exn" style="padding:2px 0 6px">'+ns.map(function(x){ return segB('exn',x,x===n,'+'+num(x)) }).join('')+'</div>';
  h+='<div class="prow"><span class="lab">'+esc(T('u_price'))+'</span>'+price(c,G.earth)+'</div>';
  return h+btn(resIc(get,13)+' +'+num(n),'exgo',{r:get,a:ab[0],b:ab[1],n:n},'pri full',null,offW(w)) }
/* v5.48 (Nikita 07.12, «pay big amount of metal for mega factory… extra parts output»): the Earth foundry — idle metal into parts.
   Hidden until parts are open to the player (and no level is built); at level 1+ a switch; the next level is bought by a plain button */
function foundryShown(){ var F=foundryOf(G); return F.lvl>=1||canFoundry(G)!=='foundryShut' }
function foundryBlock(){ if(!foundryShown()) return '';
  var F=foundryOf(G), why=canFoundry(G), c=foundryCost(G), h=sec(esc(T('u_foundry')),F.lvl?esc(roman(F.lvl-1)):'');
  if(F.lvl>=1){ var fr=foundryRate(G), full=F.lvl*K.FOUNDRY_OUT, lim=F.on&&fr.parts<full-0.05;
    h+=row(esc(T('u_foundryMakes')),F.on?esc(fill(T('u_foundryNow'),{m:dec(fr.metal),p:dec(fr.parts)})):esc(T('u_swOff')),lim?C.people:null);
    if(lim) h+=hint(esc(fill(T('u_foundryLim'),{p:num(full)})));
    h+=hint(esc(fill(T('u_foundryKeep'),{n:num(K.FOUNDRY_KEEP)})));
    h+='<div class="seg fsw" id="foundrysw"><button type="button" data-act="foundryset" data-v="1" class="'+(F.on?'on':'')+'">'+esc(T('u_swOn'))+'</button><button type="button" data-act="foundryset" data-v="0" class="'+(F.on?'':'on')+'">'+esc(T('u_swOff'))+'</button></div>' }
  else h+=hint(esc(T('u_foundryAbout')));
  if(c===null) h+=hint(esc(T('u_foundryTopL')));
  else { var w=why==='ok'?'':(why==='metal'?offW(shortWhy({metal:c},G.earth)):off(why));
    h+=hint(esc(fill(T('u_foundryNext'),{p:K.FOUNDRY_OUT,m:K.FOUNDRY_OUT*K.FOUNDRY_METAL})))+
      '<div class="prow"><span class="lab">'+esc(T('u_price'))+'</span>'+price({metal:c},G.earth)+'</div>'+
      btn(esc(fill(T('u_foundryBuy'),{l:roman(F.lvl)})),'foundry',null,'pri full',null,w) }
  return '<div id="foundryblk">'+h+'</div>' }
function winEarth(){ var E=G.earth, nd=G.need||earthNeed(G), t=peopleRate(), h='';
  h+=sec(esc(T('u_home')))+'<div class="hero" style="color:'+C.people+'">'+num(E.people)+'<span>'+esc(T('u_peopleW'))+(t!==null?' · '+(t>=0?'+':'−')+Math.abs(t).toFixed(1)+esc(T('u_perYr')):'')+'</span></div>';
  var bx=birthX(); h+=row(resIc('people',13)+esc(T('u_births')),birthTxt(bx),birthCol(bx))+hint(esc(fill(T('u_birthsHint'),{lo:birthTxt(K.FED_MIN),hi:birthTxt(K.FED_MAX),n:K.FED_YEARS,y:Math.floor(E.food/Math.max(0.1,nd.food||1))})));
  h+=row(resIc('food',13)+esc(T('u_foodUntil')),G.foodFc?'≈ '+G.foodFc.y:esc(T(G.night?'u_foodPastNight':'u_foodLong')),G.foodFc?C.red:null);
  if(nightKnown(G)) h+=G.night?row(ic('night',13,C.red)+esc(T('u_launchIn')),nightLeft(G)+' · '+esc(fill(T('o_jYear'),{y:G.night})),C.red):row(ic('night',13,C.ark)+esc(T('u_night')),esc(T('u_nightNo')),C.mid);   // v5.26: the row is there before the date too (the «?» sheet names it)
  h+=row(esc(T('u_liveWorlds')),reach(G))+row(esc(T('u_crossings')),'×'+driveSpeed(G).toFixed(2));
  var pop=0, tr=0; for(var ck in G.colonies) pop+=G.colonies[ck].pop; for(var i=0;i<G.ships.length;i++) tr+=(G.ships[i].cargo.people||0);
  h+=row(esc(T('u_onHulls')),num(crewOut(G)+tr))+row(esc(T('u_onWorlds')),num(pop));
  if(G.hungry) h+=alertBox('starving',esc(T('u_alHungry')));
  else if(G.night&&G.foodFc&&G.foodFc.y<G.night) h+=alertBox('starving',esc(fill(T('u_alFoodNight'),{n:G.night-G.foodFc.y})));
  else if(foodShort(G)) h+=alertBox('starving',esc(fill(T('u_alFood'),{y:G.foodFc.y})));
  if(G.cold) h+=alertBox('warn',esc(T('u_alCold')));
  h+=sec(esc(T('u_burns')));
  RES.forEach(function(k){ if(k==='people'||!can(k)) return; var fm=k==='metal'?foundryRate(G).metal:0, v=(k==='food'?nd.food:(k==='metal'?nd.metal+fm:(nd[k]||0)));   // reviewer, 07.12: the foundry's burn is part of what Earth uses — the row and the foundry said two different rates
    if(k!=='food'&&k!=='metal'&&!v) return;
    var y=fm>0? Math.max(0,E.metal-K.FOUNDRY_KEEP)/v+Math.min(E.metal,K.FOUNDRY_KEEP)/Math.max(0.01,nd.metal) : E[k]/Math.max(0.01,v);   // the foundry stops at its reserve; below it only Earth's own need burns
    h+=row(resIc(k,13)+esc(T(k)),dec(v)+esc(T('u_perYr'))+' · '+(v>0?esc(fill(T('u_yearsN'),{n:Math.floor(y)})):'—'),C[k]) });
  var ap=activeCrisis(G); if(ap) h+=alertBox('warn',esc(fill(T('u_alCrisis'),{r:T(ap.res),n:Math.max(0,ap.end-G.day)})),true);
  h+=foundryBlock();
  var xb=exBlock(); if(xb) h+='<div id="exblk">'+xb+'</div>';   // v5.01: the tutorial points here (m26)
  return '<div class="win sm">'+head(esc(T('u_tabEarth').toUpperCase()),esc(T('u_timePaused')),ic('tEarth',18,C.earth),null,'earth')+'<div class="bd">'+h+'</div></div>' }

/* ---------- big windows: language, the end, the Night, the shift, notes — one at a time, time stands ---------- */
/* v5.49: the two voices of the Night's approach (100 and 25 years) only write their journal line now; false — the caller goes on to the note */
function nearVoice(e,d){
  if(d.n===100){ var big=null; for(var kk in G.colonies){ if((!big||G.colonies[kk].pop>G.colonies[big].pop)) big=kk } if(big) voice('left_behind','role_head',{p:big},{force:true,seed:hash32(0x53,(+big.slice(1)||0)),day:e.day,seq:e.seq}) }
  else if(d.n===25){ var lb=leftBehind(G); voice('ark_closed','role_chief',{left:lb.home+lb.hulls+lb.colonies+lb.transit},{force:true,day:e.day,seq:e.seq}) }
  return false }
var NOTE_CODES={drive_mark:'noteDrive',mutiny_warn:'noteArk',food_horizon:'noteEarth',night_near:'noteArk'};
function evName(t){ return T('ev'+t.charAt(0).toUpperCase()+t.slice(1)) }
function note(o){ if(IM.beat<3) return; U.notes.push(o) }   // v5.50: no window over the game in beats 1–2
function chronLines(k){ var out='', n=0;
  for(var i=G.log.length-1;i>=0&&n<k;i--){ var e=G.log[i]; if(TONE[e.code]!=='ch') continue; var t=logText(e); if(!t) continue;
    out='<div><b>'+String(e.day).padStart(4,'0')+'</b>'+esc(t)+'</div>'+out; n++ }
  return out?'<div class="chron">'+out+'</div>':'' }
function rw2(k,v,cls){ return '<div class="rw"><span>'+k+'</span><b class="'+(cls||'')+'">'+v+'</b></div>' }
function bigHtml(kind){
  if(kind==='lang') return '<div class="nwin" id="lang"><svg class="lmark2" viewBox="0 0 120 120" aria-hidden="true"><use href="#i-markf"/></svg><div class="icap">LAST BERTH<span>'+(U.saveDay!==null&&U.saveDay!==undefined?'':'')+'</span></div><div class="langrow"><button class="b pri" type="button" data-lang="en">Start</button></div>'+
    (U.saveDay!==null&&U.saveDay!==undefined?'<button class="b full" type="button" data-act="loadauto">'+esc(fill(L.en.u_continue||'',{y:U.saveDay}))+'</button>':'')+'</div>';
  /* v4.36: the end, the Night and the shift speak in the Institute's voice, Alexandra's line under it (NAR N-13, N-09, N-04) */
  if(kind==='over'){ var btns='<div class="nbtn">'+btn(esc(T('exportLog')),'export')+btn(esc(T('newGame')),'new',null,'pri')+'</div>';
    if(G.over==='night'){ var sl=G.souls||0, lb=G.left||leftBehind(G), tier=sl<=0?0:(sl<300?1:(sl<1200?2:3)), behind=lb.home+lb.hulls+lb.colonies+lb.transit;
      var sailed=!G.grounded&&(G.boarded||0)>0, why='', noWake=sailed?G.boarded-sl:0, early=(G.leftEarly||0)>0, lostE=(G.stats&&G.stats.lostLeave)||0;
      if(!sailed){ if(G.grounded) why=fill(T('nar_rsDrive'),{g:roman(G.arkMark)}); else why=T('nar_rsLevel') }
      /* v5.51: a basic ark (no ready one at the launch) is an ark that carried people; an early launch says so, how early and who stayed; the countdown's own launch is just the launch */
      var sayEnd=G.basic?fill(T('nar_N13basic'),{n:num(G.boarded)}):(early?fill(T('nar_N13early'),{y:G.leftEarly,n:num(G.boarded),p:num(lostE)}):fill(T('nar_N13a'),{n:num(G.boarded)}));
      return '<div class="nwin '+(sailed&&tier?'good':'bad')+'">'+icap(T('u_year')+' '+G.day+' · '+T(early?'u_endEarly':'u_theNight'))+
        (sailed?'<div class="nbig" style="color:'+C.ark+'"><small>'+esc(T('nar_aboard'))+'</small><b>'+num(G.boarded)+'</b></div><p>'+esc(sayEnd)+'</p>'
               :'<p>'+esc(fill(T('nar_N13b'),{reason:why}))+'</p>')+'<div class="rws">'+
        rw2(esc(T('statSouls')),num(G.boarded||0),(G.boarded||0)?'good':'bad')+
        rw2(esc(T('statWoke')),G.grounded?esc(T('arkNoDrive')):num(sl)+' · '+Math.round((G.wake||0)*100)+'%',tier?'good':'bad')+(noWake>0?rw2(esc(T('statNoWake')),num(noWake),'warn'):'')+
        (G.basic?rw2(esc(T('statBasic')),esc(fill(T('statBasicV'),{l:Math.max(1,arkRings(G))})),'warn'):'')+rw2(esc(T('statBerths')),Math.max(arkRings(G),G.basic?1:0)+' · '+num(arkCaps(Math.max(arkRings(G),G.basic?1:0))))+(G.convoy?rw2(esc(T('statConvoy')),G.convoy.have+' / '+G.convoy.all):'')+(G.cargo?rw2(esc(T('statCargo')),price(G.cargo,null)):'')+
        rw2(esc(T('statLeft')),num(behind)+' · '+lb.hulls+' '+esc(T('lbHulls'))+' · '+lb.colonies+' '+esc(T('lbCol')),'warn')+
        (early?rw2(esc(T('u_leftEarly')),esc(fill(T('u_yearsN'),{n:G.leftEarly}))):'')+(early&&lostE>0?rw2(esc(T('u_lostLeave')),num(lostE),'warn'):'')+
        rw2(esc(T('statDay')),G.day)+rw2(esc(T('statSec')),SECTORS.length)+rw2(esc(T('statPeak')),G.stats.peak)+rw2(esc(T('statDrive')),G.driveLvl||0)+(G.stats.mutinies?rw2(esc(T('statMutiny')),G.stats.mutinies,'warn'):'')+'</div>'+
        chronLines(3)+alx(T(sailed?'nar_N13a_a':'nar_N13b_a'))+btns+'</div>' }
    return '<div class="nwin bad">'+icap(T('u_year')+' '+G.day)+'<div class="nbig" style="color:'+C.red+'"><small>'+esc(T('food'))+'</small><b>0</b></div><p>'+esc(T(G.night?'nar_N13c':'nar_N13d'))+'</p><div class="rws">'+
      rw2(esc(T('statDay')),G.day)+rw2(esc(T('statSec')),SECTORS.length)+rw2(esc(T('statCol')),G.stats.founded)+rw2(esc(T('statPeak')),G.stats.peak)+rw2(esc(T('statDrive')),G.driveLvl||0)+rw2(esc(T('statLost')),G.stats.lost)+'</div>'+
      chronLines(3)+alx(T(G.night?'nar_N13c_a':'nar_N13d_a'))+btns+'</div>' }
  if(kind==='night') return '<div class="nwin ark">'+xb('nightok')+icap(T('u_year')+' '+G.day)+'<div class="nbig" style="color:'+C.ark+'"><small>'+esc(T('u_night'))+'</small></div>'+
    ['nar_arkP1','nar_N09n_1','nar_N09_3'].map(function(k){ return '<p>'+esc(T(k))+'</p>' }).join('')+
    '<div class="rws">'+rw2(ic('drive',13,C.ark)+esc(T('u_arkDrive')),esc(fill(T('u_genPlus'),{g:roman(G.arkMark)})),'warn')+'</div>'+'<div class="nbtn">'+btn(esc(T('u_continueBtn')),'nightok',null,'pri')+'</div></div>';
  /* v5.43 (Nikita 18.11: «Смена смены пульта пока фигня полная. Каждые 80 лет и перекрывает весь экран и даёт метрики, которые я даже не
     смотрю. Там щас одно полезно — два задания на смену»): no shift window; the two orders sit on the objective card (ordCard) */
  if(kind==='note'){ var n=U.notes[0];
    if(!n.shown){ n.shown=true; SFX.play(n.snd||'info') }
    return '<div class="nwin '+(n.cls||'')+'">'+xb('noteok')+'<div class="icap">'+esc(n.k)+'<span>'+G.day+'</span></div><h2>'+esc(n.title)+'</h2><p>'+esc(n.body)+'</p><div class="nbtn">'+
      (n.go?btn(esc(n.goL||T('u_open')),'notego',{v:n.go},'pri'):'')+btn(esc(T(n.go?'noFreeLater':'noteOk')),'noteok',null,n.go?'':'pri')+'</div></div>' }
  return '' }
function drawBig(){ var k=bigKind(), L0=el('noteL');
  var h=k?bigHtml(k):''; setHTML('noteL',h); L0.className=h?'on':'' }


/* the Night stop, the no-free-worlds stop and the ring note — v4.30/v4.16, now as notes that open the Tech tab */
function freeWorlds(){ var out=[]; for(var i=0;i<PLANETS.length;i++){ var p=PLANETS[i]; if(!sectorOpen(G,p.sec)||ringOut(G,p.sec)) continue; if(G.colonies[p.id]||(G.ghost&&G.ghost[p.id])) continue; out.push(p) } return out }
function watchRings(){
  /* v5.49: the first line of the run to earn the full-line bonus — said once (G.fullSeen travels with the save, as rareSeen) */
  if(G&&!G.over&&!G.fullSeen){ for(var fk in G.colonies){ if(fullOn(G.colonies[fk])){ G.fullSeen=1; say('ok_fullFirst',{world:pname(fk)}); break } } }
  if(U.gk!==G){ U.gk=G; U.noFreeAt=null; U.ringNoted=undefined; U.notes=[] }
  if(G.over||!U.langPicked||!can('tech')) return;
  if(!freeWorlds().length&&U.noFreeAt!==SECTORS.length&&!(G.night&&!G.nightSeen)){ U.noFreeAt=SECTORS.length; note({k:T('noteRing'),title:T('noFreeTitle'),body:T('u_noFreeBody'),cls:'bad',snd:'crit',go:'tech',goL:T('u_toTech')}) }
  if(U.ringNoted===undefined) U.ringNoted=SECTORS.length-1+(canSurvey(G)==='ok'?1:0);
  if(canSurvey(G)==='ok'&&U.ringNoted<SECTORS.length&&!U.ff){ U.ringNoted=SECTORS.length; note({k:T('noteRing'),title:fill(T('ringSignTitle'),{s:secName(SECTORS.length)}),body:T('u_ringBody'),cls:'good',snd:'evgood',go:'tech',goL:T('u_toTech')}) }
  /* v5.34 (Nikita's run 16.11, p.11: «Хочу чтобы хватило ресурсов на первый хаб игра это сказала сразу. Ну и в принципе когда хватает
     ресурсов на важные вещи - капсулы, кольцо, поколение, чтобы игра сигнализировала»): the first time Earth can pay for a hub, an ark
     ring, the next generation — one note each, once a run (G.sig keeps it across a save); after that the tab's flag says it while it lasts.
     The ring has its note above, every ring. v5.47: the generation has no note any more — only the mark on Tech (flags) */
  if(U.ff) return; var S=G.sig=G.sig||{};
  if(!S.hub&&can('parts')&&hubAfford()){ S.hub=1; note({k:T('noteSig'),title:T('sigHubTitle'),body:T('u_sigHubBody'),cls:'good',snd:'evgood',go:'worlds',goL:T('u_toWorlds')}) }
  else if(!S.ark&&can('ark')&&arkAfford()){ S.ark=1; note({k:T('noteSig'),title:fill(T('sigArkTitle'),{n:roman(arkPaid(G))}),body:T('u_sigArkBody'),cls:'good',snd:'evgood',go:'ark',goL:T('u_toArk')}) }
}
/* what Earth can pay for now — the flags and the notes above */
function hubAfford(){ if(hubCount(G)>=hubCap(G)) return false; var k=hubCost(G); if(G.earth.metal<k.metal||G.earth.parts<k.parts) return false;
  for(var pid in G.colonies) if(!G.colonies[pid].evacQ&&hubBuildCheck(G,pid)==='ok') return true; return false }
function arkAfford(){ if(!nightKnown(G)) return false; var k=arkPaid(G)+1; if(arkCheck(G,k)!=='ok') return false;
  var o=arkOwed(G,k); return ARK_PAY.every(function(r){ return G.earth[r]>=(o[r]||0) }) }
function driveAfford(){ return can('tech')&&!G.drive&&!hackWait(G,'drive')&&!driveAhead(G)&&startDriveWhy()==='ok' }
/* ---------- the tutorial and the story (v4.36; design/ui-v7.html, BRIEF «Обучение» and «Нарратив в макете») ----------
   A step opens by the state of the run, never by a timer, and a later step that is ready pulls the earlier ones with it —
   nobody gets stuck. While Alexandra speaks a rule, time stops, the screen dims and only the lit thing is bright: 'do' — only
   the lit thing can be pressed (a miss shakes the ring); 'see' — GOT IT or any press. A 'do' whose button is refused or gone
   turns into a 'see'. A resource shows up the moment it is first needed, and the tutorial opens it in the core then (openRes):
   no price and no burn uses a resource the player cannot see yet. The story (NAR) goes through the same queue — never at
   once with a rule, the story first. V — her voice (no dim, time runs, 8 s or a press; Claude: time
   stands while a rule waits right behind it); W — a big window (the shift, the Night, the end — bigHtml).
   U.tut: lock — what is not open is hidden; help — the rules speak; the story speaks either way. v4.41 (Nikita 24.10): every new
   game starts with the helper; turned off in the game, it is off for that run only (nothing is kept in the browser). An old save
   without U.tut has everything open and no helper. */
/* TUTX: off/story — this run goes without the helper and the voices (Test play, the scenarios' hook); hook — the scenarios' hook
   (LNtut.off): it holds for every next run of the page, Test play only for its own */
var TUTX={story:true,off:false,hook:false};
function helpPref(){ return !TUTX.off }
var OPEN_ALL=['people','food','line','speed','fuel','earth','metal','order','yard','fleet','parts','machines','tech','advisor','worlds','sectors','events','ring2','zoom','ring3','night','ark','reserve','lift','evac'];
var TAB_KEYS={earth:1,worlds:1,tech:1,yard:1,fleet:1,ark:1};
function tutBlank(){ return {lock:false,help:false,open:{},fresh:{},seen:{},step:-1,seq:0,q:[],msg:null,nar:null} }
function secVis(sec){ return sectorOpen(G,sec)&&!ringOut(G,sec)&&(!U.tut.lock||can('ring2')||sec<1) }
function visRings(){ return U.tut.lock&&!can('ring2')?Math.min(1,SECTORS.length):SECTORS.length }
function ringFree(sec,kind){ return PLANETS.filter(function(p){ return p.sec===sec&&(!kind||p.kind===kind)&&!G.colonies[p.id]&&!(G.ghost&&G.ghost[p.id])&&!enRoute(G,p.id) }).sort(function(a,b){ return a.dist-b.dist }) }
function firstCol(){ var t=U.tut; if(t.col&&G.colonies[t.col]) return t.col; return Object.keys(G.colonies)[0]||null }
function builtHulls(){ return G.ships.filter(function(s){ return s.mode!=='dead'&&s.mode!=='building' }).length }
function halfWorld(){ return Object.keys(G.colonies).filter(function(k){ return wst(k)==='half' })[0]||null }
function lineless(){ var ks=Object.keys(G.colonies); if(!ks.length) return null;
  return ks.slice().sort(function(a,b){ return onLine(G,a).length-onLine(G,b).length||(G.colonies[b].day||0)-(G.colonies[a].day||0) })[0] }
function fcYear(){ var f=G.foodFc||foodForecast(G); return f?f.y:'—' }
function freeHullAtPier(){ return freeAtPier().some(function(s){ return !s.mutiny&&!s.crewWait&&!s.job }) }
/* a hull that is on no line: free at the pier, or flying home after it set settlers down */
function offLine(){ return G.ships.some(function(s){ return s.mode!=='dead'&&s.mode!=='missing'&&s.mode!=='building'&&!(s.from&&s.to)&&!s.pend&&!s.lineFor&&!s.mutiny&&!s.crewWait }) }
/* v5.31 (p.27: «я попробовал обменник. Классно перекидал ненужное в нужное… Но игра нигде не учит нас его использовать. Я кликнул на землю
   и только тогда игра показал, что он вообще есть»): she leads to Earth's exchange once, at the moment it helps — a press on a button refused
   for want of a resource (exHint), or a stock of Earth's that is falling and holds under RUNOUT_YEARS of her own burn (exLow, tutJit;
   not the trend alone — one big purchase bends it, and she said «short of metal» over 2 400 of it: reviewer v5.31) — and only when two other resources can
   pay for it `spare` times over (a pile, not the last of them), neither of them running out itself, rations never while a famine is forecast.
   Not after the first exchange made. The numbers EX_SPARE / EX_SPARE_Q are Claude's — awaiting review */
var EX_SPARE=3, EX_SPARE_Q=6;
function exLow(r){ var nd=G.need||earthNeed(G), t=trend(r); return (nd[r]||0)>0&&t!==null&&t<-0.05&&G.earth[r]<nd[r]*RUNOUT_YEARS }
function exPair(get,n,spare){ var rs=exOpen(); if(rs.length<3||rs.indexOf(get)<0||!(n>=1)) return null;
  var pay=rs.filter(function(k){ return k!==get }), best=null, bv=0;
  for(var i=0;i<pay.length;i++) for(var j=i+1;j<pay.length;j++){ var a=pay[i], b=pay[j];
    if(earthRunout(a)||earthRunout(b)||((a==='food'||b==='food')&&(G.hungry||G.foodFc))) continue;
    var c=exchangeCost(G,get,a,b,n), v=Math.min(G.earth[a]/c[a],G.earth[b]/c[b]); if(v>=spare&&v>bv){ bv=v; best=a+'+'+b } }
  return best }
function exWant(get,n,spare){ var t=U.tut; if(!t.help||t.seen.mX||!can('earth')||(G.stats.ex||0)>0) return false;
  var pr=exPair(get,n,spare); if(!pr) return false; t.ex={get:get,pay:pr,n:n}; tutPush('mX'); return true }
function exHint(code,p){ var m=/^short_(metal|food|fuel|parts)$/.exec(code||''); if(m&&p&&p.n>0&&exWant(m[1],Math.ceil(p.n),EX_SPARE)) setTimeout(draw,0) }   // a refused press draws nothing by itself — her word would wait for the next frame of the game
/* the rules: what she says, and the thing she outlines. v5.50: no rule holds the screen and none has a button — each one is a line of her box
   (axLegacy), cleared by the player's next press on a window or tab, a press on her box, or its time. A rule that used to open a window
   for the player does not any more: the window stops the clock. The first five (the opening) are the beats of the introduction now (imTick) */
var TMSG={
 mO:{at:'#cards .ocard',k:'tut_mO',pre:function(){ return el('cards')&&el('cards').querySelector('.ocard')?{}:null }},   // v5.21: the objective card (told when the beats are over and the real card comes)
 m10:{at:'#tabs [data-v="fleet"]',k:'tut_m10'},
 m11:{at:'#rw-carries',k:'tut_m11',pre:function(){ var pid=halfWorld(); if(!pid) return null; var lr=lineRate(G,pid); return {p:pname(pid),m:dec(lr.makes),c:dec(lr.carries)} }},
 m12:{at:'#res [data-r="parts"]',k:'tut_m12',pre:function(){ return partsHome()?{}:null }},
 m14:{at:'#tabs [data-v="tech"]',k:'tut_m14'},
 m15:{at:'#top .adv',k:'tut_m15'},
 m17:{at:'#evbar',k:'tut_m17'},
 m16:{at:function(){ return '#map .wd[data-p="'+U.tut.r2+'"]' },k:'tut_m16',
   pre:function(){ var w=PLANETS.filter(function(p){ return p.sec===1&&!(G.ghost&&G.ghost[p.id]) }).sort(function(a,b){ return a.dist-b.dist })[0]; U.tut.r2=w?w.id:null; CFIT=true; CFITK=''; return {} }},
 m18:{at:'#top .night',k:'tut_m18'},
 m28:{at:'#topwake',k:'tut_m28'},   // v5.10: WAKE · SLEEP ON in the top bar, told with the date of the Night
 m19:{at:'#tabs [data-v="path"]',k:'tut_m19'},   // the ship is reached through the last tab
 mPath:{at:'#tabs [data-v="path"]',k:'tut_mPath',pre:function(){ return pathOpen()?{}:null }},   // v5.49: told when the tab appears (the ring2 step), not with the Tech step
 /* by occasion: once each, when the thing first happens */
 m7:{at:'#ovl .wh small',k:'tut_m7'},
 mH:{at:'#ovl .wh .qb',k:'tut_mH'},   // v5.25: the «?» of a window
 m13:{at:'#mach',k:'tut_m13'},
 m27:{at:'#ovl .hold',k:'tut_m27'},   // v5.10: the hive, the first time the Ark window shows it
 m20:{at:'#cvring',k:'tut_m20'},   // v5.10: the convoy is the ring around the hive
 m21:{at:'#rw-lift',k:'tut_m21'},
 m22:{at:'#ovl [data-act="evac"]',k:'tut_m22'},
 m25:{at:'#hubblk',k:'tut_m25'},   // v5.01: the hub, the first time a world card shows it
 m26:{at:'#exblk',k:'tut_m26'},   // v5.01: Earth's exchange, the first time the Earth tab shows it
 mX:{at:'#exblk',k:'tut_mX',   // v5.31: the exchange, led to — what is short is already chosen in Earth's window, which the player opens himself
   pre:function(){ var x=U.tut.ex; if(!x||!can('earth')||exOpen().indexOf(x.get)<0) return null; var ab=x.pay.split('+');
     U.exGet=x.get; U.exPay=x.pay; U.exN=EX_N[x.get].filter(function(v){ return v>=x.n&&exchangeCheck(G,x.get,ab[0],ab[1],v)==='ok' })[0]||EX_N[x.get][0];
     U.tut.seen.m26=1; return {r:T(x.get).toLowerCase(),a:T(ab[0]).toLowerCase(),b:T(ab[1]).toLowerCase()} }},
 m24:{at:function(){ return '#hr-'+U.tut.late },k:'tut_m24'},
 m23:{at:function(){ return '#hr-'+U.tut.mut },k:'tut_m23'},
 /* v5.42 (Nikita 17.11: «игра учит всему что мы добавили?» — «Да, делай одним куском»): what came after v5.33 and had no word of the helper */
 mDoor:{at:'#ringbtn',k:'tut_mDoor',pre:function(){ return canDoor(G)==='ok'?{}:null }},   // v5.41: the door, the first time it stands on the chart
 mDark:{at:'#top .night',k:'tut_mDark',pre:function(){ return G.door?{}:null }},   // v5.41: the rings go dark; v5.51: told at the first ring's warning (DARK_WARN years before it), not at the door
 mCount:{at:'#top .night',k:'tut_mCount',pre:function(){ return G.night?{}:null }},   // v5.51: the clock behind the door — the years to the launch
 mLaunch:{at:'#leaverow',k:'tut_mLaunch',pre:function(){ return G.night&&!G.over?{}:null }},   // v5.51: the launch row of the ark window, the first time it is on screen
 mOrd:{at:'#cards .ordc',k:'tut_mOrd',pre:function(){ var O=G.orders; if(!O||O.on||!O.offer||!O.offer.length) return null; return {} }},   // v5.37: the orders of the shift; v5.43: on the card, not in the journal
 mGhost:{at:function(){ return '#map .wd.gh[data-p="'+U.tut.gh+'"]' },k:'tut_mGhost',pre:function(){ return U.tut.gh&&G.ghost&&G.ghost[U.tut.gh]?{}:null }},   // v5.35: a hub on a worked-out world
 mRare:{at:'#map .rsign',k:'tut_mRare',pre:function(){ return document.querySelector('#map .rsign')?{}:null }}   // v5.35: a rare find on the chart
};
/* the story: Claude's clean copy 15.10 (awaits Nikita), texts in the sheet. v5.50: the lines go through her box like the rules (one line, then the next);
   N02 and N03 (the first landing and the first cargo) are the beats' reactions now */
var NAR={
 N05:{k:['nar_N05_1','nar_N05_2']}, N06:{k:['nar_N06_1','nar_N06_2']},
 N07:{k:['nar_N07'],pre:function(){ var ev=(G.dir&&G.dir.ev||[])[0]; return {sector:ev?(ev.lobe!==undefined?T('lobe'+ev.lobe):T('earthNode')).toUpperCase():''} }},
 N08:{k:['nar_N08']}, N10:{k:['nar_N10_1','nar_N10_2']}, N11:{k:['nar_N11']},
 N12a:{k:['nar_N12a']}, N12b:{k:['nar_N12b']}, N12c:{k:['nar_N12c']}
};
/* the steps, one after another; each opens by the state of the run, and by a year (Claude — awaits review), so nobody waits forever for a thing
   that will not happen; a soft step is passed when the next one is ready (it has nothing that the next one needs). v5.50: the first five are the
   beats' work (hunger, time, line, home, yard — they open what the beats open, in imTick) and say nothing; the later ones speak through her box */
var STEPS=[
 {t:'hunger',opens:['people','food','line'],q:[]},
 {t:'time',opens:['speed'],q:[],when:function(){ return reach(G)>0||G.ships.some(function(s){ return s.job==='colonize' })||G.day>0 }},
 {t:'line',opens:['fuel'],q:[],when:function(){ return reach(G)>0||G.day>=40 }},
 {t:'home',opens:['earth'],q:[],soft:1,when:function(){ return (G.delivered.food||0)>0||G.day>=80 }},
 {t:'yard',opens:['metal','order','yard'],q:[],when:function(){ return (reach(G)>=2&&Object.keys(G.colonies).some(function(k){ return !onLine(G,k).length })&&!freeHullAtPier())||(reach(G)>0&&!offLine())||G.day>=150 }},
 {t:'fleet',opens:['fleet'],q:['m10'],soft:1,when:function(){ return builtHulls()>=4||G.day>=300 }},
 {t:'slow',opens:[],q:['m11'],soft:1,when:function(){ return !!halfWorld()||G.day>=400 }},
 {t:'parts',opens:['parts','machines','tech'],q:['m12','m14'],when:function(){ var h=currentHull(G,'hauler'); return (G.delivered.parts||0)>0||G.earth.parts>0||(h!==null&&reach(G)>=HULLS[h].reach)||G.day>=450 }},
 {t:'advisor',opens:['advisor','worlds'],q:['m15'],soft:1,when:function(){ return reach(G)>=5||advRows().length>0||G.day>=500 }},
 {t:'events',opens:['sectors','events'],q:['N07','m17'],soft:1,when:function(){ return evOn()||G.day>=700 }},
 {t:'ring2',opens:['ring2','zoom'],q:['N08','m16','mPath'],when:function(){ return !ringFree(0).length||settledCount(G)>=5||G.day>=700||!!G.night }},
 {t:'night',opens:['ring3','night','ark','reserve','lift','evac'],q:['m18','m28','m19'],when:function(){ return nightKnown(G)&&!!G.nightSeen }}
];
function stepReady(i){ var s=STEPS[i]; if(!s) return false; return s.when()||(!!s.soft&&stepReady(i+1)) }
var STEP_SAFE=8;   // HANDOFF: no hull is lost before the advisor step (G.safe)
function tutOpen(keys){ var t=U.tut; if(!t.lock) return;
  keys.forEach(function(k){ if(t.open[k]) return; t.open[k]=1; if(TAB_KEYS[k]) t.fresh[k]=1;
    if(k==='metal'||k==='fuel'||k==='parts') openRes(G,k) }) }
function tutOpenAll(){ var t=U.tut; OPEN_ALL.forEach(function(k){ t.open[k]=1 }); t.fresh={}; ['metal','fuel','parts'].forEach(function(k){ openRes(G,k) }) }
function tutPush(id,p){ var t=U.tut; if(!t.help) return; if(NAR[id]&&!TUTX.story) return; if(!TMSG[id]&&!NAR[id]) return;
  if(t.seen[id]) return; t.seen[id]=1; t.q.push({id:id,p:p||null,i:0}) }
function tutStep(i){ var t=U.tut, s=STEPS[i]; t.step=i; tutOpen(s.opens); if(s.go) s.go(); s.q.forEach(function(id){ if(id==='m12'&&!partsHome()) return; if((id==='N07'||id==='m17')&&!evOn()) return; tutPush(id) }) }
function evOn(){ return !!(G.dir&&G.dir.ev&&G.dir.ev.length) }   // v4.40: a soft step opened early has no sector to name — N07 said «Space over  flows…»
function partsHome(){ return (G.delivered.parts||0)>0||G.earth.parts>0 }
/* a new game (the main menu and its terminal come before it). With the helper: the beats of the introduction (imTick), the map, the clock and the
   larder open; skipped: everything open, no beats, no Alexandra. Either way the game has one hull (core: K.START_HULLS) */
function tutNew(){ var on=helpPref(); U.tut=tutBlank(); var t=U.tut; t.lock=on; t.help=on; imReset(on); t.step=0;
  if(on) tutOpen(['people','food','line','speed']); else tutOpenAll();
  t.seq=G.log.length?G.log[G.log.length-1].seq||0:0 }
/* a run already under way (an old save, or the helper turned on in the middle): what has happened is not told again */
function tutQuiet(){ var t=U.tut, i;
  i=Math.max(0,t.step); while(i+1<STEPS.length&&stepReady(i+1)) i++; t.step=i;
  for(var k=0;k<=t.step;k++) STEPS[k].q.forEach(function(id){ t.seen[id]=1 });
  if(Object.keys(G.colonies).some(isDead)){ t.seen.N06=1; t.seen.m22=1 }
  if(G.ships.some(function(s){ return s.mode==='missing' })){ t.seen.m24=1 }
  if(canDoor(G)==='ok') t.seen.mDoor=1; if(G.door) t.seen.mCount=1; if(G.door&&Object.keys(G.door.dark).some(function(i){ return G.door.dark[i]-G.day<=K.DARK_WARN })) t.seen.mDark=1; if(G.orders&&(G.orders.on||(G.orders.offer&&G.orders.offer.length))) t.seen.mOrd=1;   // v5.42 (the reviewer): a run under way is not told the things it already has
  if(Object.keys(G.ghost||{}).length) t.seen.mGhost=1; if(Object.keys(G.colonies).length>3) t.seen.mRare=1;
  t.seq=G.log.length?G.log[G.log.length-1].seq||0:0 }
function tutLog(){ var t=U.tut, mx=t.seq;
  for(var i=0;i<G.log.length;i++){ var e=G.log[i], d=e.d||{}; if((e.seq||0)<=t.seq) continue; if(e.seq>mx) mx=e.seq;
    if(e.code==='ship_written_off'){ var s=shipById(G,d.n); tutPush('N05',{ship:s?hname(s):fill(T('hullNo'),{n:d.n}),n:num(d.c||0)}) }
    else if(e.code==='world_cut') tutPush('N10',{world:pname(d.p),n:num(d.n||0)});
    else if(e.code==='mutiny'&&!t.seen.N11){ t.mut=d.n; var sm=shipById(G,d.n); tutPush('N11',{ship:sm?hname(sm):fill(T('hullNo'),{n:d.n})}); tutPush('m23') }
    else if(e.code==='night_near'){ var nn={400:'N12a',100:'N12b',25:'N12c'}[d.n]; if(nn) tutPush(nn) }
    else if(e.code==='ring_dark_near') tutPush('mDark') }
  t.seq=mx }
function tutJit(){ var t=U.tut, w=U.win, quiet=!AX.cur&&!t.q.length;
  if(!t.seen.N06||!t.seen.m22){ var dk=Object.keys(G.colonies).filter(isDead)[0]; if(dk){ t.dead=dk; tutPush('N06',{world:pname(dk),n:num(G.colonies[dk].pop)}); tutPush('m22') } }
  if(!t.seen.m24){ var ms=G.ships.filter(function(s){ return s.mode==='missing' })[0]; if(ms){ t.late=ms.id; tutPush('m24') } }
  if(quiet&&t.help&&t.step>=7&&!t.seen.m12&&partsHome()) tutPush('m12');
  if(quiet&&t.step>=9&&!t.seen.N07&&evOn()){ tutPush('N07'); tutPush('m17') }   // v4.40: the events step told when the first event comes
  if(quiet&&t.help&&!t.seen.mX&&can('earth')&&!(G.stats.ex>0)){ var xr=exOpen().filter(exLow)[0]; if(xr) exWant(xr,EX_N[xr][1],EX_SPARE_Q) }   // v5.31: a stock running out, two piles beside it
  if(quiet&&t.help&&!U.win&&!U.tab&&t.step>=4){   // v5.42 (after the yard step — the opening stays as it was): the things after v5.33, each told once, the first time it is there
    if(!t.seen.mDoor&&canDoor(G)==='ok'&&el('ringbtn')&&!el('ringbtn').hidden) tutPush('mDoor');
    else if(!t.seen.mCount&&G.night&&!G.over) tutPush('mCount');
    else if(!t.seen.mOrd&&G.orders&&!G.orders.on&&G.orders.offer&&G.orders.offer.length&&!G.shiftOpen) tutPush('mOrd');
    else if(!t.seen.mGhost&&can('parts')&&hubCap(G)>=1){ var gk=Object.keys(G.ghost||{}).filter(function(k){ var q=planet(k); return q&&q.kind!=='works'&&secVis(q.sec) })[0]; if(gk&&document.querySelector('#map .wd.gh[data-p="'+gk+'"]')){ t.gh=gk; tutPush('mGhost') } }
    else if(!t.seen.mRare&&document.querySelector('#map .rsign')) tutPush('mRare') }
  if(!t.help||!quiet||!w) return;   // the window ones speak only while that window is up
  var c=planet(w)&&G.colonies[w], ll=c&&lastLift(G,w);
  if(w==='earth'||w==='yard'||w==='ark'){ tutPush('m7'); tutPush('mH') }
  if(w==='ark'&&nightKnown(G)&&can('ark')){ if(G.night&&document.querySelector('#leaverow')) tutPush('mLaunch'); tutPush('m27'); tutPush('m20') }
  if(c&&can('machines')&&(kitOpen(G)||kitTier(c))) tutPush('m13');
  if(c&&can('lift')&&ll&&ll.st!=='going') tutPush('m21');
  if(c&&can('parts')&&planet(w).kind!=='works') tutPush('m25');
  if(w==='earth'&&exOpen().length>=3) tutPush('m26') }
/* the old rules and the story, through her box (v5.50): one line at a time, never over another line, never inside the rate limit of an explanation,
   not while a big window stands. A rule is one line; a block of the story says its lines one after another, each when the one before is cleared or has timed out */
var LEG_BASE_S=10, LEG_CHAR_S=0.09, LEG_MAX_S=40;   // seconds a legacy line stays: a base and a share per character (the longest of them, 164 characters, stays ~25 s)
function legHold(text){ return Math.min(LEG_MAX_S,Math.round(LEG_BASE_S+LEG_CHAR_S*text.length)) }
function tutNext(){ var t=U.tut; if(!t.q.length||!U.langPicked||G.over||!axLive()||modal()) return;
  if(AX.cur||Date.now()-AX.lastExpAt<EXP_GAP_S*1000) return;
  while(t.q.length){ if(axLegacy(t.q.shift())) return } }
function axLegacy(it){ var t=U.tut, m=TMSG[it.id], N=NAR[it.id], p, i=it.i||0, key, sel=null, pose='talk', text;
  if(m){ p=m.pre?m.pre():{}; if(p===null) return false; key=m.k; sel=typeof m.at==='function'?m.at():m.at }
  else { p=it.p||(N.pre?N.pre():{}); if(p===null) return false; key=N.k[i]; pose=faceOf([key]);
    if(i+1<N.k.length) t.q.unshift({id:it.id,p:p,i:i+1}) }
  text=fill(T(key),p);
  alexSay(it.id+(i?'_'+i:''),text,pose,1,{exp:true,sel:sel,title:T('ax_ti_'+it.id),holdS:legHold(text),leg:true,def:sel&&document.querySelector(sel)?LEG_DEF:null});   // a thing that is not on screen yet (the exchange of Earth's window) is outlined when the player opens it: the line waits for that
  return true }
var LEG_DEF={end:function(c){ return (AX.winN||0)!==c.w0 }};   // a rule whose thing is on screen is over when the player opens a window or a tab
/* SKIP THE HELPER (the ≡ menu's Helper off): everything opens at once, the beats end, she is silent. Test play and the scenarios' hook do the same (tutMute) */
function tutOff(){ var t=U.tut; if(t.lock){ G.safe=false; t.lock=false; tutOpenAll() } t.help=false; t.q=[]; IM.beat=3; alexHide(); act(G,'helper',{on:false}) }
function tutOn(){ var t=U.tut; if(t.help) return; t.help=true; tutQuiet(); act(G,'helper',{on:true}) }
function tutTick(){ var t=U.tut; if(!U.langPicked||G.over) return;
  if(IM.beat<3){ imTick(); if(IM.beat<3) return }   // the beats go before the old steps
  tutLog();
  if(t.step>=0&&stepReady(t.step+1)) tutStep(t.step+1);
  tutJit();
  if(t.lock) G.safe=t.step<STEP_SAFE;
  tutNext() }
/* the thing a pulse or an outline is on: what its selector finds; a thing on a hidden tab of the world card or of Tech (v5.13/5.16) is led to — the tab opens */
function tutTarget(m){ var s=typeof m.at==='function'?m.at():m.at, e=s?document.querySelector(s):null;
  if(e&&!e.getClientRects().length){ var wp=e.closest&&e.closest('[data-pan][hidden]'), q=wp&&wp.dataset.pan.split(':'); if(q&&U[q[0]]!==q[1]){ U[q[0]]=q[1]; setTimeout(draw,0) } }
  return e&&e.getClientRects().length?e:null }
function tutKey(e){ var t=U.tut;
  if(t.lock&&!can('speed')&&(e.code==='Space'||/^[1-4]$/.test(e.key))) return true;
  return false }
/* after a press went through: a tab loses its dot */
function tutAct(a,v){ var t=U.tut; if(a==='tab'&&t.fresh[v]) delete t.fresh[v]; if(a==='tab'&&v==='path') delete t.fresh.ark }
/* Alexandra's line under the Institute's in a big window; her face — by the key whose text it is (the callers pass the text) */
function alx(s){ var k=''; for(var q in FACE) if(T(q)===s){ k=q; break } var f=faceOf([k]);
  return '<div class="alx'+(f==='full'?' full':'')+'"><div class="'+faceCls(f)+'"></div><div><div class="hnm">'+esc(T('tut_name'))+'</div><p>'+esc(s)+'</p></div></div>' }
/* her face (Nikita 04.11, design/ALEXANDRA-FACES.md): the pose by the key of her line — the last line with a pose wins (N05: calm,
   then grief); a key not here is talk. The pictures are web/alexandra (build.py: .fc-<pose>, .afull — full height, the finale).
   The helper keeps the bust (.ava): a rule has no face. N04 and N13 are not in FACES.md — Claude's choice, awaits Nikita. */
var FACE={nar_N02:'happy',nar_N03:'happy',nar_N05_2:'grief',nar_N06_2:'sad',nar_N07:'surprised',nar_N08:'confused',nar_N10_1:'smile',nar_N10_2:'smile',
  nar_N11:'crossed',nar_N12b:'crossed',nar_N12c:'alarm',nar_N04a_a:'smile',nar_N13a_a:'full',nar_N13b_a:'full',nar_N13c_a:'full',nar_N13d_a:'full'};
function faceOf(keys){ var f='talk'; keys.forEach(function(k){ if(FACE[k]) f=FACE[k] }); return f }
function faceCls(f){ return f==='full'?'hav afull':'hav fc fc-'+f }
function icap(right){ return '<div class="icap">'+esc(T('tut_inst'))+'<span>'+esc(right)+'</span></div>' }
/* in the save: what is open and what was said; the queue is not kept — what the current step has not said yet is said again.
   v5.50: also the beat she is at, and her side — the switch, the list of what she explained, the last one (for the «…» mark) */
var TUT_KEEP=['lock','help','open','fresh','seen','step','seq','farm','col','dead','late','mut','r2'];
function tutSave(){ var t=U.tut, o={}; TUT_KEEP.forEach(function(k){ if(t[k]!==undefined) o[k]=t[k] });
  var sn={}; for(var k in t.seen) sn[k]=1; t.q.forEach(function(x){ delete sn[x.id] });
  o.seen=sn; o.im={beat:IM.beat,sawTrouble:IM.sawTrouble,built:IM.built.slice()};
  o.ax={on:AX.on,heard:AX.heard,said2:AX.said2,last:AX.last,muse:AX.muse}; return o }
function tutLoad(o){ U.tut=tutBlank(); var t=U.tut; imReset(false); IM.started=true;
  if(!o){ tutOpenAll(); t.step=0; tutQuiet(); return }   // a save from before v4.36: everything open, no helper, the story goes on from here
  TUT_KEEP.forEach(function(k){ if(o[k]!==undefined) t[k]=o[k] });
  if(!t.lock) tutOpenAll();
  if(o.im&&t.help&&t.lock&&o.im.beat<3){ IM.beat=o.im.beat; IM.sawTrouble=!!o.im.sawTrouble; IM.built=(o.im.built||[]).slice() }   // a run saved in the beats goes on in them
  if(!o.ax) AX.heard.metal=true;   // a run from before v5.50 has had its metal tile for a long time
  if(o.ax){ AX.on=o.ax.on!==false; AX.heard=o.ax.heard||{}; AX.said2=o.ax.said2||[]; AX.last=o.ax.last||null; AX.muse=o.ax.muse||0 }
  var st=STEPS[t.step]; if(st) st.q.forEach(function(id){ tutPush(id) }) }
function tutState(){ var t=U.tut; return {lock:t.lock,help:t.help,step:t.step,beat:IM.beat,line:AX.cur&&AX.cur.key,q:t.q.map(function(x){ return x.id }),open:Object.keys(t.open),fresh:Object.keys(t.fresh)} }

/* ===== THE INTRODUCTION, beats 1–2 (v5.50; design/INTRO-v2.md, the mock v4 of design/intro-mock/ approved by Nikita 17.12) =====
   The objective card is the WHAT («Rations run out in N. Settle a farm.»); the next thing to press pulses (the WHERE); Alexandra says the HOW, explains each
   new thing once with the thing outlined, and answers what the player does. Nothing holds the clock and nothing has a button.
   Beat 1: the pulse is there from the first second and follows the player click by click; the HOW comes after IM_HOW1_S.
   Beat 2 on: a player who makes no progress sees the pulse after LADDER_WHERE_S and the HOW after LADDER_HOW_S (real seconds, from the last progress).
   ?ladder=fast shortens these (the scenarios' clock; the game as played does not use it). */
var IM_HOW1_S=12;                            // beat 1: seconds without progress before the HOW line
var LADDER_WHERE_S=8, LADDER_HOW_S=20;       // beat 2 on: seconds without progress → the pulse (WHERE) / the HOW line
var IM_YARD_YEAR=250;    // fallback: the Yard opens by this year at the latest (as the old yard step: day 150)
var IM_END_YEAR=450;     // fallback: nobody stays in the beats for ever — the game goes on as it was
if(/[?&]ladder=fast/.test(location.search)){ IM_HOW1_S=5; LADDER_WHERE_S=2; LADDER_HOW_S=5 }
var IM={beat:3,idle:0,level:1,sig:'',flash:0,okMsg:'',okUntil:0,sawTrouble:false,built:[],started:true};
window.LNIM=IM;   // hook for the scenarios
function imReset(on){ IM.beat=on?1:3; IM.idle=0; IM.level=1; IM.sig=''; IM.flash=0; IM.okMsg=''; IM.okUntil=0; IM.sawTrouble=false; IM.built=[]; IM.started=!on;
  AX.on=true; AX.prev=null; AX.muse=0; AX.quiet=0; AX.cur=null; AX.log=[]; AX.heard={}; AX.said2=[]; AX.lastExpAt=0; AX.last=null; AX.everWin=false; alexDraw() }
function imTransit(){ return G.ships.some(function(s){ return s.job==='colonize'&&s.mode==='transit' }) }
function imBuilding(){ return G.ships.some(function(s){ return s.mode==='building' }) }
/* a hull the player can assign now: free at the pier (the settlers' hull must first come home — the world window offers only hulls at the pier) */
function imAssignable(){ return freeHullAtPier() }
function imHoming(){ return G.ships.some(function(s){ return s.mode==='transit'&&s.job!=='colonize'&&!(s.from&&s.to)&&!s.pend&&!s.lineFor&&!s.mutiny }) }   // a hull flying home after it set settlers down
function imLineless(){ return Object.keys(G.colonies).filter(function(k){ var p=planet(k); return p&&p.kind!=='works'&&!onLine(G,k).length&&G.reserves[k]>0 })[0]||null }
function imOnLine(id){ var s=shipById(G,id); return !!s&&s.mode!=='dead'&&!!((s.from&&s.to)||s.pend) }
function imW(pid){ return '#map .wd[data-p="'+pid+'"] circle[fill="transparent"]' }
/* the first world is a farm — the nearest of the first ring (any farm will do: the first founding gives no dock hull, core) */
function imFarms(){ return ringFree(0,'farm') }
function imFarm(){ var f=imFarms()[0]; return f?f.id:freeWorld(G) }
function imOkFarm(pid){ var q=planet(pid); return !imFarms().length||!!(q&&q.kind==='farm') }
function imSpeedAt(){ return (U.speed===4&&!halted())?null:'#top [data-act="spd"][data-v="4"]' }
/* what the card says now: {bad (the trouble, red), goal, how, win (the window the target is in), at (selector or null), wait, sub} */
function imEval(){
  var nc=reach(G), tr=imTransit(), W=imLineless(), first=firstCol(), asg=imAssignable(), pf;
  if(IM.beat===1){
    if(!nc&&!tr){ pf=imFarm();
      return {sub:'1a',bad:fill(T('im_bad_rations'),{y:fcYear()}),goal:T('im_g_farm'),how:T(U.win===pf?'im_h_send':'im_h_worldSend'),win:pf,at:U.win===pf?'#ovl [data-act="send"]':imW(pf)} }
    if(!nc) return {sub:'1b',goal:T('im_g_sail'),how:T('im_h_time'),wait:true};
    if(first&&!onLine(G,first).length&&!asg&&imHoming()) return {sub:'1h',goal:T('im_g_homing1'),how:T('im_h_time'),wait:true};
    if(first&&!onLine(G,first).length)
      return {sub:'1c',goal:T('im_g_haul'),how:T(U.win===first?'im_h_assignHull':'im_h_farmAssign'),win:first,at:U.win===first?'#ovl [data-act="assign"]':imW(first)};
    return {sub:'1d',goal:T('im_g_food'),how:T('im_h_time'),wait:true} }
  /* beat 2 */
  if(IM.sawTrouble) G.ships.forEach(function(s){ if(s.mode==='building'&&IM.built.indexOf(s.id)<0) IM.built.push(s.id) });
  var late=IM.built.filter(function(id){ return !imOnLine(id) }).length>0;   // a hull the player built that stands on no line yet
  if(imBuilding()&&IM.sawTrouble) return {sub:'2d',goal:T('im_g_building'),how:T('im_h_time'),wait:true};
  if(tr) return {sub:'2w',goal:T('im_g_sail'),how:T('im_h_time'),wait:true};
  if(!asg&&imHoming()) return {sub:'2h',goal:T('im_g_homing2'),how:T('im_h_time'),wait:true};
  if(asg&&(W||late)){ var lw=W||lineless();
    return {sub:'2c',bad:W?fill(T('im_bad_nohull'),{w:pname(W)}):'',goal:T(W?'im_g_putLine':'im_g_putBuilt'),how:U.win===lw?T('im_h_assignHull'):(W?fill(T('im_h_worldAssign'),{w:pname(W)}):T('im_h_anyAssign')),win:lw,at:U.win===lw?'#ovl [data-act="assign"]':imW(lw)} }
  if(!asg&&(W||nc>=2)) return {sub:'2b',bad:T('im_bad_nofree'),goal:T('im_g_build'),how:T(U.win==='yard'?'im_h_build':'im_h_openYard'),win:'yard',
    at:U.win==='yard'?'#ovl [data-act="build"]:not([aria-disabled="true"])':'#tabs [data-v="yard"]'};
  if(!asg&&nc>=1){ var fw=Object.keys(G.colonies).sort(function(a,b){ return onLine(G,b).length-onLine(G,a).length })[0];   // both hulls work one line: take one off (no Yard needed)
    return {sub:'2f',bad:T('im_bad_nohullFree'),goal:T('im_g_takeOff'),how:U.win===fw?T('im_h_takeOffHull'):fill(T('im_h_worldTake'),{w:pname(fw)}),win:fw,at:U.win===fw?'#ovl [data-act="unroute"]':imW(fw)} }
  pf=freeWorld(G);
  return {sub:'2a',goal:T(nc<2?'im_g_second':'im_g_third'),how:T(U.win===pf?'im_h_send':'im_h_worldSend'),win:pf,at:pf?(U.win===pf?'#ovl [data-act="send"]':imW(pf)):null} }
/* the beats end: the real objective card, the things the beats did not open, and the first of the old rules (the card) */
function imEnd(msg,sec){ var t=U.tut; IM.beat=3; IM.okMsg=msg||''; IM.okUntil=msg?Date.now()+sec*1000:0; tutOpen(['earth','fuel','metal','order','yard']); t.step=Math.max(t.step,4); tutPush('mO') }
/* called from tutTick on every draw: moves the beats on, opens what a beat needs */
function imTick(){ var ev;
  if(!IM.started&&!U.menu){ IM.started=true; U.paused=false }   // the terminal is over: the clock runs by itself from the first moment
  if(IM.beat===1&&(G.delivered.food||0)>0){ IM.beat=2; IM.flash=Date.now()+4500; IM.okMsg=T('im_okHull'); IM.okUntil=Date.now()+10000; IM.idle=0; IM.level=0; SFX.play('evgood') }   // the first food is home: the core has given the second hull (hull2Gift)
  if(IM.beat===1&&(imTransit()||reach(G)>0||(U.win&&planet(U.win)))) tutOpen(['fuel']);   // the cost of the voyage is a thing to see: the fuel is in the price of SEND, so its tile comes with the first world's window (as the old SEND rule did)
  if(IM.beat<3&&G.day>=IM_YARD_YEAR) tutOpen(['metal','order','yard']);   // fallback: the Yard opens by this year whatever the player has done
  if(IM.beat<3&&G.day>=IM_END_YEAR){ imEnd('',0); return }   // fallback: the beats end
  if(IM.beat===2){
    ev=imEval();
    if(ev.sub==='2b'&&!IM.sawTrouble){ IM.sawTrouble=true; tutOpen(['metal','order','yard']) }   // the Yard opens at the moment of the trouble, not before
    var done=IM.sawTrouble&&IM.built.length>0&&!imBuilding()&&IM.built.every(imOnLine);   // the built hull sails on a line
    if(done){ alexSay('done'); imEnd(T('im_okLine'),7); return } }
  expTry(); alexWatch(); G.safe=true }

/* ===== ALEXANDRA: a friendly voice that never blocks. One box, one line at a time, no button, no pause; a click on it closes it.
   A reaction stays ALEX_LINE_S plus ALEX_CHAR_S per character, then fades; an explanation stays until the action it talks about or ALEX_EXPLAIN_S;
   a rule of the old steps stays by its length (legHold). A new line replaces the old one at once. The HOW step of the ladder is her line.
   The ≡ menu's switch silences all of it (the HOW is then the small text under the card). She speaks only with the helper on. ===== */
var ALEX_EXPLAIN_S=20, EXP_GAP_S=10, MUSE_AFTER_EXP_S=30;   // an explanation stays until the next action or ALEX_EXPLAIN_S; one per EXP_GAP_S (unless the player's click opened the thing); no musing within MUSE_AFTER_EXP_S of one
var ALEX_LINE_S=7, ALEX_CHAR_S=0.05, ALEX_HOW_X=2, ALEX_MUSE_S=14;   // seconds; a HOW line stays ALEX_HOW_X times longer; a musing comes after ALEX_MUSE_S s of quiet waiting
if(/[?&]ladder=fast/.test(location.search)) ALEX_MUSE_S=4;
var AX={on:true,cur:null,quiet:0,muse:0,prev:null,log:[],heard:{},said2:[],lastExpAt:0,last:null,everWin:false,winN:0};
window.LNAX=AX;
var ALEXP={sent:'smile',founded:'happy',done:'smile',w2_farm:'smile',w2_mine:'talk',w2_well:'talk',w2_works:'surprised',strand:'confused',built:'happy',muse1:'sad',muse2:'talk',muse3:'eureka'};   // the face of a reaction; its text is ax_<key>
function axLive(){ return !!G&&!G.over&&AX.on&&!!U.tut&&U.tut.help }
function alexSay(key,text,pose,mult,o){ if(!axLive()) return; o=o||{}; var c0=AX.cur;
  if(!o.exp&&c0&&c0.exp&&c0.def&&c0.def.end){ var dn=false; try{ dn=!!c0.def.end(c0) }catch(x){} if(dn){ AX.cur=null; c0=null } }   // its action has just happened: it is over, the reaction may speak
  if(!o.exp&&!o.force&&c0&&c0.exp) return;   // a reaction never replaces an explanation: it is dropped, not queued
  var t=text||T('ax_'+key), n=Date.now(); pose=pose||ALEXP[key]||'talk';
  AX.cur={key:key,text:t,pose:pose,t0:n,hold:o.exp?(o.holdS||ALEX_EXPLAIN_S)*1000:(ALEX_LINE_S+ALEX_CHAR_S*t.length)*(mult||1)*1000,exp:!!o.exp,sel:o.sel||null,def:o.def||null}; AX.cur.w0=AX.winN||0; if(o.def&&o.def.start) o.def.start(AX.cur);
  AX.quiet=0; AX.log.push({key:key,t:n,text:t,exp:!!o.exp,click:!!o.click});
  if(o.exp&&!o.replay){ AX.lastExpAt=n; AX.heard[key]=true; AX.said2.push({k:key,title:o.title||key,text:t,why:o.why||''}); AX.last={key:key,text:t,sel:o.sel||null,pose:pose,title:o.title||key,leg:!!o.leg} }
  alexDraw() }
function alexHide(){ AX.cur=null; alexDraw() }
function alexDraw(){ var e=el('alex'); if(!e) return; var c=AX.cur;
  if(!c||!axLive()){ e.className=''; e._k=''; e.innerHTML=''; alexFrame(); return }
  var k=c.t0+c.key; e.classList.toggle('exp',!!c.exp); if(e._k!==k){ e._k=k; e.innerHTML='<div class="'+faceCls(c.pose)+'"></div><div><div class="hnm">'+esc(T('tut_name'))+'</div><div class="vtx">'+esc(c.text)+'</div></div><i class="vbar" style="animation-duration:'+(c.hold/1000).toFixed(1)+'s"></i>'; e.className='on'+(c.exp?' exp':'') }
  alexPlace() }
/* the calm frame: a thin steady outline around the thing she talks about (not on a thing a window covers) */
function alexFrame(){ var F=el('alexFrame'); if(!F) return; var c=AX.cur, tg=(c&&c.exp&&c.sel&&axLive())?tutTarget({at:c.sel}):null;
  if(!tg){ F.style.display='none'; return }
  var cr=tg.getBoundingClientRect(), hit=document.elementFromPoint(cr.left+cr.width/2,cr.top+cr.height/2);
  if(hit&&!tg.contains(hit)&&!hit.contains(tg)&&!(tg.closest&&tg.closest('#map'))===false&&(el('ovl').className||'').indexOf('on')>=0){ F.style.display='none'; return }   // covered by a window: no outline over the window
  var ar=el('app').getBoundingClientRect(), z=appZoom(), r=tg.getBoundingClientRect(), P=5, W=ar.width/z, H=ar.height/z;
  var x0=Math.max(0,(r.left-ar.left)/z-P), y0=Math.max(0,(r.top-ar.top)/z-P), x1=Math.min(W,(r.right-ar.left)/z+P), y1=Math.min(H,(r.bottom-ar.top)/z+P);
  F.style.display='block'; F.style.left=x0+'px'; F.style.top=y0+'px'; F.style.width=(x1-x0)+'px'; F.style.height=(y1-y0)+'px' }
/* she stands at the foot of the map; if that spot is taken (the pulse, the outline, a window, the card column) she moves to the top, then to the right */
function alexPlace(){ var e=el('alex'); if(!e||!AX.cur) return; alexFrame(); var obs=[];
  ['imRing','alexFrame'].forEach(function(id){ var r=el(id); if(r&&r.style.display==='block') obs.push(r.getBoundingClientRect()) });
  var w=document.querySelector('#ovl .win'); if(w&&w.getClientRects().length) obs.push(w.getBoundingClientRect()); var cd=el('cards'); if(cd) obs.push(cd.getBoundingClientRect());
  var cands=['','top','right'], pick='', best=1e12;   // the first spot with nothing under her (4 px of grace); else the one with the least
  for(var i=0;i<cands.length;i++){ e.classList.remove('top','right'); if(cands[i]) e.classList.add(cands[i]); var a=e.getBoundingClientRect(), ov=0;
    obs.forEach(function(r){ var w=Math.min(a.right,r.right)-Math.max(a.left,r.left)-4, h=Math.min(a.bottom,r.bottom)-Math.max(a.top,r.top)-4; if(w>0&&h>0) ov+=w*h });
    if(ov<best){ best=ov; pick=cands[i] } if(!ov) break }
  e.classList.remove('top','right'); if(pick) e.classList.add(pick) }
function axPlace(){ imPlace(); alexFrame() }
document.addEventListener('click',function(ev){ var t=ev.target; if(t&&t.closest&&t.closest('#alex')){ ev.stopPropagation(); alexHide() } },true);
/* an explanation clears on the action it talks about (its end()), on a click on her box, or after its time; an unrelated click does not clear it */
setInterval(function(){ var c=AX.cur, e=el('alex'); if(!e) return; if(!c){ if(e.className) alexDraw(); if(G&&IM.beat>=3&&axLive()&&!modal()){ tutLog(); tutJit(); tutNext() } return }   // a stopped clock draws nothing: what waits to be pushed or said (the 10 s gap, the next of a window's lines) is looked at from here too
  var age=Date.now()-c.t0;
  if(c.exp&&c.def&&c.def.end&&age>600){ var done=false; try{ done=!!c.def.end(c) }catch(x){} if(done){ alexHide(); return } }
  if(age>=c.hold){ alexHide(); return } e.classList.toggle('out',age>c.hold-600); alexPlace() },200);

/* ===== EXPLANATIONS: said once per game, at the first contact, with the calm frame around the thing she talks about.
   {k, pose, when(), sel() (the thing outlined), click (the player's own click opened it: no rate limit), end() (the action it talks about)}.
   The title, the one sentence (what it is and why, no number that can go stale) and the extra «why» sentence of the ≡ list are ax_t_/ax_x_/ax_y_<k> ===== */
function imKindOpen(){ var w=U.win; if(!w||!planet(w)||G.colonies[w]) return null; return planet(w).kind }
function imFirst(){ return firstCol() }
var EXP=[
 {k:'rations',pose:'talk',when:function(){ return IM.beat===1&&reach(G)===0&&!imTransit()&&!AX.everWin },sel:function(){ return '#res [data-r="food"]' },
  end:function(){ return AX.everWin||reach(G)>0||imTransit() }},
 {k:'map',pose:'smile',when:function(){ var f=imFarm(); return IM.beat===1&&reach(G)===0&&!imTransit()&&!AX.everWin&&!!AX.heard.rations&&!!f&&!!document.querySelector(imW(f)) },sel:function(){ return imW(imFarm()) },
  end:function(){ return AX.everWin||reach(G)>0||imTransit() }},
 {k:'send',pose:'talk',click:true,when:function(){ return IM.beat===1&&reach(G)===0&&!imTransit()&&U.win===imFarm()&&!!document.querySelector('#ovl [data-act="send"]') },sel:function(){ return '#ovl [data-act="send"]' },
  end:function(){ return imTransit()||reach(G)>0||!U.win }},
 {k:'time',pose:'talk',when:function(){ return IM.beat===1&&imEval().sub==='1b' },sel:function(){ return '#top .spd' },
  start:function(c){ c.sp0=U.speed; c.pz0=U.paused }, end:function(c){ return U.speed!==c.sp0||U.paused!==c.pz0||imEval().sub!=='1b' }},
 {k:'pier',pose:'talk',when:function(){ return IM.beat===1&&imEval().sub==='1h' },sel:function(){ return '#map g.wd[data-v="earth"]' },
  end:function(){ return imEval().sub!=='1h' }},
 {k:'line',pose:'talk',click:true,when:function(){ var f=imFirst(); return IM.beat===1&&!!f&&U.win===f&&!!document.querySelector('#ovl [data-act="assign"]') },sel:function(){ return '#ovl [data-act="assign"]' },
  end:function(){ var f=imFirst(); return !f||onLine(G,f).length>0||U.win!==f }},
 {k:'seam',pose:'smile',when:function(){ var f=imFirst(); return !!f&&IM.beat<3&&onLine(G,f).length>0&&!U.win&&!!document.querySelector('#map .wd[data-p="'+f+'"] text.nm tspan') },sel:function(){ return '#map .wd[data-p="'+imFirst()+'"] text.nm' },
  end:function(c){ return (AX.winN||0)!==c.w0 }},
 {k:'fed',pose:'happy',when:function(){ return IM.beat===2&&(G.delivered.food||0)>0&&!!document.querySelector('#res [data-r="food"] em.imgrow') },sel:function(){ return '#res [data-r="food"] em' },
  end:function(c){ return (AX.winN||0)!==c.w0||imTransit() }},
 {k:'hull2',pose:'happy',when:function(){ return IM.beat===2&&G.hull2Given===true&&G.ships.length===2&&freeHullAtPier() },sel:function(){ return '#map g.wd[data-v="earth"]' },
  end:function(c){ return (AX.winN||0)!==c.w0||imTransit() }},
 {k:'kind_mine',pose:'talk',click:true,when:function(){ return imKindOpen()==='mine' },sel:function(){ return '#ovl .wh small' },end:function(){ return !U.win||imTransit() }},
 {k:'kind_well',pose:'talk',click:true,when:function(){ return imKindOpen()==='well' },sel:function(){ return '#ovl .wh small' },end:function(){ return !U.win||imTransit() }},
 {k:'kind_works',pose:'surprised',click:true,when:function(){ return imKindOpen()==='works' },sel:function(){ return '#ovl .wh small' },end:function(){ return !U.win||imTransit() }},
 {k:'yardtab',pose:'talk',when:function(){ return IM.beat===2&&imEval().sub==='2b'&&!U.win&&!!document.querySelector('#tabs [data-v="yard"]') },sel:function(){ return '#tabs [data-v="yard"]' },
  end:function(c){ return U.win==='yard'||(AX.winN||0)!==c.w0 }},
 {k:'yard',pose:'talk',click:true,when:function(){ return U.win==='yard'&&!!document.querySelector('#ovl [data-act="build"]') },sel:function(){ return '#ovl .oc' },
  text:function(){ var b=document.querySelector('#ovl [data-act="build"]'), m=b&&/(\d+)/.exec(b.innerText); return m?fill(T('ax_x_yard'),{n:m[1]}):T('ax_x_yard0') },   // the one number: read from the BUILD button at that moment
  end:function(){ return imBuilding()||U.win!=='yard' }},
 {k:'metal',pose:'talk',when:function(){ return !!document.querySelector('#res [data-r="metal"]') },sel:function(){ return '#res [data-r="metal"]' },
  end:function(){ return imBuilding() }}
];
/* her explanations: the first contact decides; a click-opened thing is said at once, the rest wait EXP_GAP_S since the last one and for the current one to end.
   After the beats only the metal tile, which the Yard brings, may still be told */
function expTry(){ if(!axLive()||U.menu) return;
  if(U.win&&planet(U.win)) AX.everWin=true;
  var now=Date.now(), showing=AX.cur&&(AX.cur.exp||AX.cur.key==='how');   // a HOW hint is not pushed away by an explanation
  for(var i=0;i<EXP.length;i++){ var e=EXP[i]; if(AX.heard[e.k]) continue; if(IM.beat>=3&&e.k!=='metal') continue; var ok=false; try{ ok=!!e.when() }catch(x){ ok=false } if(!ok) continue;
    if(!e.click&&(showing||now-AX.lastExpAt<EXP_GAP_S*1000)) continue;
    if(!e.click&&U.win&&/^#map/.test(e.sel())) continue;   // a thing on the map is not told while a window lies over it
    alexSay(e.k,e.text?e.text():T('ax_x_'+e.k),e.pose,1,{exp:true,click:!!e.click,sel:e.sel(),title:T('ax_t_'+e.k),why:T('ax_y_'+e.k),def:e}); return } }
function alexReplay(){ var L=AX.last; if(!axLive()||!L) return; var d0=EXP.filter(function(e){ return e.k===L.key })[0]||(L.leg&&L.sel?LEG_DEF:null); alexSay('replay:'+L.key,L.text,L.pose,1,{exp:true,replay:true,sel:L.sel,title:L.title,def:d0,holdS:L.leg?legHold(L.text):0}) }
setInterval(function(){ if(G&&axLive()&&(IM.beat<3||!AX.heard.metal)) expTry() },400);
function popAlexSaid(){ var h='<div class="menu alxs"><div class="alxh">'+esc(T('u_mAlexSaid'))+'</div>';
  h+=AX.said2.length?AX.said2.map(function(x){ return '<div class="alxi"><b>'+esc(x.title)+'</b><span>'+esc(x.text)+'</span>'+(x.why?'<span class="why">'+esc(x.why)+'</span>':'')+'</div>' }).join(''):'<div class="alxi"><span>'+esc(T('im_none'))+'</span></div>';
  return h+'</div>' }
/* her reactions: read from the state, at most one per frame; the later of two events replaces the earlier */
function alexWatch(){ if(!axLive()||U.menu) return; var nc=reach(G), ks=Object.keys(G.colonies), lined=ks.filter(function(k){ return onLine(G,k).length }).length, tr=imTransit(), ev=imEval(), bld=imBuilding(), P=AX.prev, key=null;
  if(!P){ AX.prev={nc:nc,lined:lined,tr:tr,sub:ev.sub,bld:bld,beat:IM.beat}; return }
  if(IM.beat===1){
    if(tr&&!P.tr&&nc===0) key='sent'; else if(nc>P.nc) key='founded' }
  else if(IM.beat===2){
    if(nc>P.nc&&nc===2){ var kd=planet(ks[ks.length-1]).kind; if(!AX.heard['kind_'+kd]) key='w2_'+(ALEXP['w2_'+kd]?kd:'farm') }   // one line about a world, not two: the kind was explained when its window opened
    else if(ev.sub==='2f'&&P.sub!=='2f') key='strand';
    else if(!bld&&P.bld&&IM.sawTrouble) key='built' }
  if(key) alexSay(key);
  AX.prev={nc:nc,lined:lined,tr:tr,sub:ev.sub,bld:bld,beat:IM.beat} }
/* the ladder clock: real seconds, only while the page is seen, no menu and no terminal; a progress or a change of the goal starts it again.
   Beat 1 keeps the pulse on from the first second (level 1); the HOW line is level 2 */
function imBase(){ return IM.beat===1?1:0 }
setInterval(function(){ if(!G||IM.beat>=3||!U.langPicked||U.menu||G.over||document.visibilityState!=='visible') return;
  var ev=imEval(), rel=ev.win!==undefined&&ev.win!==null&&U.win===ev.win, sig=ev.sub+'|'+(rel?1:0)+'|'+(ev.wait?(halted()?'h':'r'):'');
  if(sig!==IM.sig){ IM.sig=sig; IM.idle=0; if(IM.level!==imBase()){ IM.level=imBase(); draw() } return }
  if(ev.wait&&!halted()){ IM.idle=0; if(IM.level!==imBase()){ IM.level=imBase(); draw() } return }   // time is running and there is nothing to press: no hint
  IM.idle+=0.25; var l=IM.beat===1?(IM.idle>=IM_HOW1_S?2:1):(IM.idle>=LADDER_HOW_S?2:(IM.idle>=LADDER_WHERE_S?1:0));
  if(l!==IM.level){ IM.level=l; if(l===2&&axLive()&&ev.how) alexSay('how',fill(T(IM.beat===1?'im_how1':'im_how2'),{h:ev.how.charAt(0).toLowerCase()+ev.how.slice(1)}),'talk',ALEX_HOW_X,{force:true}); draw() } },250);
setInterval(function(){ if(!G||IM.beat>=3||!axLive()||U.menu||document.visibilityState!=='visible'||AX.cur) { AX.quiet=0; return }   // a musing: only while time runs, nothing is to be pressed, and no hint is due
  var ev=imEval(); if(!(ev.wait&&!halted())||AX.muse>=3||Date.now()-AX.lastExpAt<MUSE_AFTER_EXP_S*1000){ AX.quiet=0; return } AX.quiet+=0.25; if(AX.quiet>=ALEX_MUSE_S){ AX.muse++; alexSay('muse'+AX.muse) } },250);
setInterval(function(){ if(G&&IM.beat<3) imPlace() },400);
function imTarget(ev){ if(ev.wait) return IM.beat===1?imSpeedAt():(halted()?'#top .spd':null); return ev.at }
function imOkBar(){ return Date.now()<IM.okUntil&&IM.okMsg?'<div class="ocard im"><div class="imok"><i>✓</i>'+esc(IM.okMsg)+'</div></div>':'' }
function imCard(){ var ev=imEval(), now=Date.now(), h='<div class="ocard im" id="imcard"><div class="hd"><span>'+HEXI+esc(T('o_head'))+'</span>'+dotsMark()+'</div>';
  if(now<IM.okUntil&&IM.okMsg) h+='<div class="imok"><i>✓</i>'+esc(IM.okMsg)+'</div>';
  h+='<div class="tt">'+(ev.bad?'<span class="imbad">'+esc(ev.bad)+'</span> ':'')+esc(ev.goal)+'</div>';
  if(IM.level>=2&&!axLive()) h+='<div class="imhow">'+esc(ev.how)+'</div>';
  return h+'</div>' }
/* the «…» mark on the objective card: what she said last, again */
function dotsMark(){ return axLive()&&AX.last?'<em class="imdots" data-act="alexreplay" title="'+attr(T('im_replay'))+'">…</em>':'' }
function imPlace(){ var R=el('imRing'), ev, tg, sel; if(!R) return;
  if(!G||IM.beat>=3||IM.level<1||U.menu||U.pop==='menu'||U.pop==='alexsaid'){ R.style.display='none'; return }   // the ≡ menu is open: the ring and its hint do not draw over it
  ev=imEval(); sel=imTarget(ev); tg=sel?tutTarget({at:sel}):null;
  if(!tg){ R.style.display='none'; return }
  var ar=el('app').getBoundingClientRect(), z=appZoom(), r=tg.getBoundingClientRect(), P=6, W=ar.width/z, H=ar.height/z;
  var x0=Math.max(0,(r.left-ar.left)/z-P), y0=Math.max(0,(r.top-ar.top)/z-P), x1=Math.min(W,(r.right-ar.left)/z+P), y1=Math.min(H,(r.bottom-ar.top)/z+P);
  var cc=el('imcard'), cov=false;   // a wide window (the Yard) lies over the card: the HOW line is said again under the ring
  if(IM.level>=2&&cc&&!axLive()){ var cr=cc.getBoundingClientRect(), hit=document.elementFromPoint(cr.left+24,cr.bottom-10); cov=!!hit&&!hit.closest('#cards') }
  if(cov) R.setAttribute('data-how',ev.how); else R.removeAttribute('data-how');
  R.style.display='block'; R.style.left=x0+'px'; R.style.top=y0+'px'; R.style.width=(x1-x0)+'px'; R.style.height=(y1-y0)+'px' }

/* ---------- render ---------- */
function appZoom(){ return +(el('app').dataset.z||1) }
function drawSide(){ var t=U.tab, h='';
  if(t==='worlds') h=sideWorlds(); else if(t==='tech') h=sideTech(); else if(t==='fleet') h=sideFleet();
  setHTML('side',h,t+':'+U.filter); el('side').className=t?'on':''; el('app').classList.toggle('sideon',!!t) }   // v4.42: the chart gives way to the panel instead of hiding under it
function drawWin(){ var w=U.win, h='';
  if(w==='earth') h=winEarth(); else if(w==='yard') h=winYard(); else if(w==='ark') h=winArk(); else if(w==='path') h=winPath(); else if(w==='door') h=winDoor(); else if(w==='goals') h=winGoals(); else if(w&&planet(w)) h=winWorld(w);
  setHTML('ovl',h,w); el('ovl').className=h?(w==='path'?'on full':'on'):'' }
/* v5.47: what the Night is in two lines (the Helm's words, not the whole story), what is known, where the date comes from (v5.41: behind the door) */
function popNight(){ var known=!!G.night;
  return '<div class="nightc">'+sec(ic('night',13,C.red)+esc(T('u_night')),xb('x','pop'))+'<p>'+esc(T('u_nightWhat1'))+'<br>'+esc(T('u_nightWhat2'))+'</p>'+
    row(esc(T('u_nightKnows')),esc(known?fill(T('u_nightWhen'),{y:G.night,n:nightLeft(G)}):T('u_nightNo')),known?C.red:C.mid,'nightknown')+
    '<p class="nfrom">'+esc(T(known?'u_nightCame':'u_nightFrom'))+'</p></div>' }
function drawPop(){ var p=U.pop, h='', cls='';
  if(p==='night'){ h=popNight(); cls='p-night' } else if(p==='adv'){ h=popAdv(); cls='p-adv' } else if(p==='menu'){ h=popMenu(); cls='p-menu' } else if(p==='alexsaid'){ h=popAlexSaid(); cls='p-menu p-alex' } else if(p&&p.indexOf('pick:')===0){ h=picker(); cls='p-center' } else if(p&&p.indexOf('flow:')===0&&can(p.slice(5))&&RES.indexOf(p.slice(5))>=0){ h=popFlow(p.slice(5)); cls='p-flow f'+RES.indexOf(p.slice(5)) }
  if(!h) U.pop=null;
  setHTML('pop',h,p); el('pop').className=h?'on '+cls:''
  var nt=p==='night'&&document.querySelector('#top .yr.night'); el('pop').style.left=nt?nt.offsetLeft+'px':'' }   // v5.47: the Night's card hangs under its tile
/* v5.47: the covered line's bar flashes once; a redraw in the middle picks the flash up where it was */
function flashFix(){ var F=U.flash; if(!F) return; var gone=Date.now()-F.t; if(gone>1400){ U.flash=null; return } if(U.win!==F.p) return;
  var e=document.querySelector('#ovl .fed .bar,#ovl .bar.flow'); if(e&&!e.classList.contains('covflash')){ e.style.animationDelay=-gone+'ms'; e.classList.add('covflash') } }
function focusFix(){ var now=Date.now();
  if(U.focus){ U.focusK=U.focus; U.focusT=now; U.focus=null; var e0=document.querySelector(U.focusK); if(e0) e0.scrollIntoView({block:'nearest'}) }
  if(!U.focusK) return; if(now-U.focusT>3000){ U.focusK=null; return }
  var e=document.querySelector(U.focusK); if(e&&!e.classList.contains('focus')){ e.style.animationDelay=-(now-U.focusT)+'ms'; e.classList.add('focus') } }
/* Nikita, 02.11: «хочется ближе к концу накала» — static and dark over the map for the last NIGHT_FX years, growing to the end. Looks only: the layer takes no clicks and lies under the cards */
var NIGHT_FX=300, NIGHT_FX_LAST=50;   // v4.46 (Nikita, 03.11): from 300 years out
function drawNightFx(){ var e=el('mapbox'); if(!e) return; var left=G.night&&can('night')?nightLeft(G):Infinity, on=left<=NIGHT_FX, last=left<=NIGHT_FX_LAST;
  e.classList.toggle('nfon',on); e.classList.toggle('nflast',last); e.classList.toggle('nfstill',on&&halted()); if(!on) return;
  e.style.setProperty('--nf',(0.1+0.9*(1-Math.max(0,left)/NIGHT_FX)).toFixed(3));
  e.style.setProperty('--nl',(last?Math.pow(1-Math.max(0,left)/NIGHT_FX_LAST,0.7):0).toFixed(3)) }
function draw(){
  if(!G) return;
  if(G.pathStep===undefined) G.pathStep=G.day>0?pathModel().step:1;   // PATH: a run already under way is not shown steps it passed long ago
  voiceWatch(); watchRings(); tutTick();
  goalSync(); drawTop(); drawRes(); drawTabs(); drawMap(); drawNightFx(); drawEvBar(); drawCards(); drawSide(); drawWin(); drawPop(); drawBig(); focusFix(); flashFix(); pathAnim(); axPlace(); noteSettle(); giftFlush();
  var m=el('map'); if(m.pauseAnimations){ if(halted()) m.pauseAnimations(); else m.unpauseAnimations() }
}

/* ---------- hulls: where each one is, in one line ---------- */
function hullSt(s){
  var wl=forWorld(s);
  if(s.mode==='building') return ['build',fill(T('u_stYard'),{n:s.t,p:wl?pname(wl):T('u_freeHull')}),C.mid];
  if(s.mode==='missing') return ['overdue',fill(T('u_stMissing'),{n:s.missDays||0}),C.red];
  if(s.mutiny) return ['mutiny',T('u_stMutiny'),C.red];
  if(s.mode==='transit'){
    if(s.job==='colonize') return ['settlers',fill(T('u_stSettlers'),{n:num(s.cargo.people||0),p:pname(s.dest),t:s.t}),C.people];
    if(s.job==='evac') return s.dest==='earth'?['evac',fill(T('u_stEvacHome'),{n:num(s.cargo.people||0),t:s.t}),C.people]:['evac',fill(T('u_stEvacOut'),{p:pname(s.dest),t:s.t}),C.people];
    if(s.job==='search') return ['overdue',fill(T('u_stSearch'),{p:pname(s.dest==='earth'?s.origin:s.dest),t:s.t}),C.mid];
    if(s.cargo&&s.cargo.kit) return ['kit',fill(T('u_stKit'),{k:roman(s.cargo.kit.tier-1),t:s.t}),C.people];
    if(s.dest==='earth') return ['toEarth',fill(T('u_stHome'),{t:s.t}),C.mid];
    return ['toWorld',fill(T('u_stOut'),{p:pname(s.dest),t:s.t}),C.mid];
  }
  if(s.at==='earth'||!s.at){
    if(s.crewWait) return ['mutiny',T('u_stCrew'),C.red];
    if(s.reserve) return ['reserve',T('u_stReserve'),C.ark];
    if(s.from&&s.to) return ['unloading',T('u_stAtEarth'),C.mid];
    if(s.pend) return ['pier',fill(T('u_stPend'),{p:pname(s.pend.from)}),C.people];
    return ['pier',T('u_stFree'),C.people];
  }
  return ['loading',fill(T('u_stLoading'),{p:pname(s.at)}),C.mid];
}
function stRow(s,noT){ var a=hullSt(s), t=noT&&s.mode==='transit'?a[1].replace(/ · \d+ \S+$/,''):a[1];   // v5.14: the world card drops « · N years»
  return '<span class="hst" style="color:'+a[2]+'">'+ic(a[0],15,a[2])+esc(t)+'</span>'+
    (s.moveTo&&planet(s.moveTo)?'<span class="hst" style="color:'+C.ink+'">'+ic('movesTo',15)+esc(fill(T('u_stMoveTo'),{p:pname(s.moveTo)}))+'</span>':'') }
function hullRow(s,acts,id,noT){ var g=hullGen(s);
  return '<div class="hr"'+(id?' id="'+id+'"':'')+'>'+shipIc(shipClass(s),30)+genB(g,g<(G.gen||0)-1)+'<span class="hn">'+esc(T(shipClass(s))+' '+fill(T('hullNo'),{n:s.id}))+'</span><span class="hs">'+stRow(s,noT)+'</span><span class="ha">'+(acts||'')+'</span></div>' }
/* the speed a hull flies at: its own times the drive's — the drive now, or at mark `at` (v4.49: Tech showed the bare hull speed, the Yard this one) */
/* Nikita, 12.11 (F-feedback 11.11, «поколение выше летит чуть быстрее»): no speed number — a percent against the generation before; the first generation shows none */
function pctUp(a,b){ return '+'+Math.round((b/a-1)*100)+'%' }
function specIcons(h){ var pv=h.gen>0;
  return '<span>'+ic('hold',15,C.mid)+num(h.cap)+'</span>'+(pv?'<span>'+ic('speed',15,C.mid)+pctUp(1,K.GEN_SPEED)+'</span>':'')+'<span>'+ic('range',15,C.mid)+esc(fill(T('u_ringN'),{n:hullRange(h)+1}))+'</span>' }
function hullCost(h){ return {metal:h.metal,fuel:h.fuel,parts:h.parts||0,people:h.crew||0} }
function clsSeen(cls){ return cls==='courier'||can('parts') }   // v4.36: a hull that costs parts shows up once parts are open

/* ---------- the world window ---------- */
function stepOrder(pid){ var col=!!G.colonies[pid];
  return PLANETS.filter(function(p){ return secVis(p.sec)&&!(G.ghost&&G.ghost[p.id])&&(!!G.colonies[p.id])===col })
    .sort(function(a,b){ return a.sec-b.sec||a.ang-b.ang }).map(function(p){ return p.id }) }
function openWorld(pid,focus){ AX.winN=(AX.winN||0)+1; goalPress('p',pid); U.pop=null; U.win=pid; U.scrapArm=null; var f=(focus||'').split(':');
  if(f[1]&&(f[0]==='free'||f[0]==='other')) U.addTab=f[0];   // v4.38: the advisor names a hull — open the tab she is on and light her
  U.focus=!focus?null:f[1]?'#'+{free:'ah',other:'ah',oc:'oc',hr:'hr'}[f[0]]+'-'+f[1]:FOCUS[focus];
  if(focus) U.wtab=f[1]?'world':({evac:'world',lift:'world',add:'world',ord:'world',mach:'up'}[focus]||U.wtab) }   // v5.13: the card's tabs
var FOCUS={evac:'#ovl [data-act="evac"]',add:'#addblk',lift:'#rw-lift',ord:'#ordblk',mach:'#mach'};
var KW={mine:'u_kMine',farm:'u_kFarm',well:'u_kWell',works:'u_kWorks'};
function wsub(p,extra){ return esc((T(KW[p.kind])+' · '+fill(T('u_ringN'),{n:p.sec+1})+(extra?' · '+extra:'')).toUpperCase()) }
function sendFuel(p){ return foundFuel(G,p.id) }   // v5.32: the settlers' departure price is counted in the core, in one place
function lobeTxt(p){ var lb=lobeOf(p.ang), ev=lobeEvents(G,lb); return T('lobe'+lb).toUpperCase()+' · '+(ev.length?evName(ev[0].type):T('u_calm')) }
function assignable(pid){ var p=planet(pid);
  return G.ships.filter(function(s){ return s.mode==='idle'&&s.at==='earth'&&!s.mutiny&&!s.crewWait&&!(s.from&&s.to)&&!s.pend&&!s.job&&canReachSector(s,p.sec) }) }
/* v4.18: the free courier that can lift everyone and gets there first; else the biggest one; v4.33: none that would miss the Night */
function pickCourier(pid){ return evacPick(G,pid) }   // v5.34: the choice lives in the core, the queue makes the same one
function evacGoing(pid){ return G.ships.some(function(o){ return o.job==='evac'&&o.dest===pid&&o.mode==='transit' }) }
function evacW(pid){ var nh=nextHome(G,pid,'courier'); if(nh&&nh.t<=0) return fill(T('u_evacW_line'),{n:nh.id}); return nh?fill(T('u_evacW_wait'),{n:nh.id,l:nh.t}):T('u_evacW_orderC') }
function evacBlock(p){ var c=G.colonies[p.id];
  if(evacGoing(p.id)) return btn(esc(T('evacGoing')),'evac',{p:p.id},'red full','evac',off('evacuating'));
  var ll=lastLift(G,p.id);
  if(ll&&ll.st==='cut') return alertBox('cutoff',esc(fill(T('liftCut'),{k:num(ll.pop)})))+btn(esc(T('u_evacLate')),'evac',{p:p.id},'full','evac',off(G.door&&worldEnd(G,p.id)<G.night?'evacDark':'evacLate',{p:pname(p.id)}));
  var s=pickCourier(p.id), pop=Math.floor(c.pop), ef=Math.round(p.dist*K.FUEL_PER_DIST/Math.sqrt(driveSpeed(G)));
  /* v5.34 (Nikita's run 16.11, p.9): on a world that still holds something «Evacuate» puts it in the queue — the courier sails on her
     own once it is bare; «Lift now» is the old press. A works and a bare world are lifted at once, as before */
  var lbl=T('u_evacuate'), now='evac', qd=canQueueEvac(G,p.id), q='', qe='', kd='red full';   // queued: «Evacuate now» is no longer the red one
  if(c.evacQ){ var pl=pileLeft(G,p.id), dead=G.reserves[p.id]<=0;
    q=hint(esc(c.evacWait?T(c.evacWait==='short_fuel'?'u_evacQFuel':c.evacWait==='evacLate'?'u_evacQLate':'u_evacQWait'):dead?fill(T('u_evacQPile'),{n:num(pl)}):T('u_evacQSeam')),'c'); qe=btn(esc(T('u_evacUnq')),'evacunq',{p:p.id},'full');
    lbl=T('u_evacNow'); kd='full' }
  else if(qd==='ok') return btn(esc(lbl),'evacq',{p:p.id},'red full','evac')+hint(esc(T('u_evacQHint')),'c')+btn(esc(T('u_evacNow')),'evac',{p:p.id},'full','evac',s?(G.earth.fuel<ef?off('short_fuel',{n:Math.ceil(ef-G.earth.fuel)}):''):off('evacNoCourier',{p:pname(p.id),w:evacW(p.id)}));
  if(s&&G.earth.fuel<ef) return q+btn(esc(lbl),now,{p:p.id},kd,'evac',off('short_fuel',{n:Math.ceil(ef-G.earth.fuel)}))+qe;
  if(!s) return q+btn(esc(lbl),now,{p:p.id},kd,'evac',off('evacNoCourier',{p:pname(p.id),w:evacW(p.id)}))+qe;
  return q+btn(esc(lbl),now,{p:p.id},kd,'evac')+hint(esc(fill(T(s.cap<pop?'u_evacShort':'u_evacWho'),{h:T('courier')+' '+fill(T('hullNo'),{n:s.id}),c:s.cap,k:pop,l:pop-s.cap,t:legDays(G,p.id,'earth',s)})),'c')+qe }
function liftRow(p){ var ll=lastLift(G,p.id); if(!can('lift')||!ll||ll.st==='going') return '';
  var v=ll.st==='cut'?T('u_liftCut'):(ll.st==='none'?T('u_liftNone'):String(ll.y));   // v5.14 (Nikita 11.11): no «· N years», the colour warns
  return row(ic('lift',13,C.people)+esc(T('u_lastLift')),esc(v),ll.st==='cut'?C.red:(ll.st==='none'||ll.n<=25?C.red:(ll.n<=K.LIFT_WARN?C.people:null)),'rw-lift') }
/* nodes-1.01 (Nikita 05.11): the hub — build one here, or send this world's goods to one; on a hub, its depot and the hands waiting for its feeders */
var HUB_RES=['metal','food','fuel','parts'];
function hubCapP(){ return {m:hubCap(G),g:roman((G.gen||0)+1)} }
function hubBlock(p,c,deadW){ if(p.kind==='works') return '';
  var pid=p.id, h='';
  var head2=sec(esc(T('u_hub')),esc(fill(T('u_hubN'),{n:hubCount(G),m:hubCap(G)})));
  if(c.hub){ var f=feedersOf(G,pid);
    h+=head2+'<div id="hubstore">';
    HUB_RES.forEach(function(k){ if(can(k)) h+=row(resIc(k,13)+esc(T(k)),num(Math.floor(c.store[k]||0)),C[k]) });
    h+=row(resIc('people',13)+esc(T('u_hubWait')),num(Math.floor(c.wait||0)),C.people)+row(esc(T('u_hubFeeders')),f.length?esc(f.map(pname).join(', ')):'0')+'</div>';
    var rb=hubRefund(G,pid);   // v5.12 (Nikita 11.11): pull the hub down for a quarter of its price
    h+='<div class="prow" id="hubraze"><span class="lab">'+esc(T('u_hubBack'))+'</span><span>'+resIc('metal',13)+num(rb.metal)+' '+resIc('parts',13)+num(rb.parts)+'</span></div>'+btn(esc(T('u_hubRaze')),'hubraze',{p:pid},'full','takeoff');
    return h }
  /* v5.30 (Nikita's run 16.11, p.26: «не могу построить хаб… баг какой-то»): a world that ships to a hub showed no hub block at all —
     the block stands with its button off and says why (hubFeeder: this world feeds a hub; send its goods to Earth first) */
  var k2=hubCost(G), w=hubBuildCheck(G,pid);
  if(w==='metal'||w==='parts') w=shortWhy(k2,G.earth); else if(w==='hubCap') w=['hubCap',hubCapP()]; else if(w==='hubChain') w=['hubFeeder',{p:pname(pid),h:pname(c.via)}];
  h+=head2+'<div class="prow"><span class="lab">'+esc(T('u_price'))+'</span>'+price(k2,G.earth)+'</div>'+(c.via?'<div class="why" id="hubwhy">'+esc(fill(T('u_hubFeeder'),{h:pname(c.via)}))+'</div>':'')+btn(esc(T('u_hubBuild')),'hubbuild',{p:pid},'full','build',offW(w));
  return h }
/* v5.31 (Nikita's run 16.11, p.22: «хочу в меню планеты видеть ёмкость хаба, сколько хаб сейчас имеет ресурсов на складах»): the hub's store
   on the first tab of her card, where «On the surface» stands for any other world — every resource she holds, in numbers. The store has
   no limit (storeCap is Infinity), so no capacity is drawn */
function hubStock(c){ return '<div class="rw" id="hubstock"><span>'+esc(T('u_hubStore'))+'</span><b class="hstk">'+HUB_RES.filter(function(k){ return can(k)&&(k!=='fuel'||(c.store.fuel||0)>=1) }).map(function(k){ return '<span style="color:'+C[k]+'">'+resIc(k,13)+num(Math.floor(c.store[k]||0))+'</span>' }).join('')+'</b></div>' }
/* v5.17 (Nikita 12.11: «доставка куда земля или хаб была во вкладке линии, а то не ясно куда и как перевести судно»): where the line runs — Earth or a hub — sits over the hulls of the line, not in the hub block */
function viaSeg(p,c){ if(p.kind==='works'||c.hub||!can('parts')) return '';
  var pid=p.id, hubs=Object.keys(G.colonies).filter(function(k){ return k!==pid&&isHub(G,k)&&!isDead(k) }); if(!hubs.length) return '';
  var cur=c.via||'earth';
  return '<div class="lab">'+esc(T('u_viaTo'))+'</div><div class="seg wide" id="viaseg" style="padding:2px 0 6px">'+
    '<button type="button" data-act="via" data-p="'+pid+'" data-v="earth" class="'+(cur==='earth'?'on':'')+'">'+esc(T('u_viaEarth'))+'</button>'+
    hubs.map(function(k){ var r=hubCheck(G,pid,k); return '<button type="button" data-act="via" data-p="'+pid+'" data-v="'+k+'" class="'+(cur===k?'on':'')+'"'+off(r)+'>'+esc(pname(k))+'</button>' }).join('')+'</div>' }
/* nodes-1.01: a hull a line will not take says why — the courier limit, a hub's run to Earth, a hub too far for a courier, or range */
function lineWhyP(code){ return code==='courierLine'?{n:K.COURIER_LINE}:null }
function lineWhyShort(code){ return code==='range'?T('u_outReach'):fill(T('u_lw_'+code),lineWhyP(code)) }
function machines(p,c){ if(!can('machines')||(!kitOpen(G)&&!kitTier(c))) return '';   // before the Gen III yards the block is only noise
  var kt=kitTier(c), kc=kitCost(c), kr=canKit(G,p.id), hold=lineHold(G,p.id), h='';
  if(kitIdle(G,p.id)){ if(!kt) return '';   // v5.12 (Nikita 11.11): a spent seam sold a tier for +0 that burnt fuel
    return '<div id="mach">'+sec(esc(T('u_machines')),esc(fill(T('u_tierStand'),{t:roman(kt-1)})).toUpperCase())+hint(esc(T('u_kitIdle')))+'</div>' }
  if(kt) h+=sec(esc(T('u_machines')),esc(fill(T(kitLive(c)?'u_tierRun':'u_tierStand'),{t:roman(kt-1)})).toUpperCase());   // v5.13: no machines yet — the package card is the block
  if(kt){ var burn=kitBurn(c); h+=row(resIc('fuel',13)+esc(T('kitFuel')),dec(burn)+esc(T('u_perYr')),C.fuel);   // v5.23: no «fuel on site» — the machines burn Earth's stock
    if(!kitLive(c)) h+=alertBox('stopped',esc(T('kitStarved')));
    else if((c.fuelOut||0)>0) h+=hint(esc(fill(T('u_kitDregs'),{n:K.KIT_GRACE-c.fuelOut}))) }
  if(c.kit) h+=hint(esc(fill(T(hold>=c.kit.w?'u_kitWaiting':'u_kitTooBig'),{t:roman(c.kit.tier-1),w:num(c.kit.w),h:num(hold)})));
  else if(c.kitShip){ var ks=shipById(G,c.kitShip); h+=hint(esc(fill(T('kitAboard'),{n:c.kitShip,y:ks?ks.t:0}))) }
  else if(kr==='kitgate') h+=hint(esc(fill(T('u_kitGate'),{g:roman(K.KIT_GATE_DRIVE)})));
  else if(kr==='tiermax') h+=hint(esc(T('kitMax')));
  else h+=pkgCard(p,c,kc,kr,hold);
  return '<div id="mach">'+h+'</div>' }
/* v5.13 (Nikita 11.11: «ярусы надо поменять на upgrade package, который показывает, сколько он даст сверху и сколько дополнительно будет
   потреблять»): the next tier as a package — what it adds a year, everything more it eats a year (a forge's tier multiplies its metal and
   rations too, not only the fuel), the tiers as pips, the price and the button; the hold rule says what to do */
function pkgCard(p,c,kc,kr,hold){ var kg=kitGain(G,p.id); if(!kg) return '';
  var d=Math.max(0,kg.with-kg.now), res=kg.res, extra=[];
  if(p.kind==='works'){ extra.push(['metal',d*K.REFINE_METAL]); extra.push(['food',d*K.REFINE_FOOD]) }
  extra.push(['fuel',K.KIT_FUEL]);
  var pips=''; for(var i=0;i<K.KIT_MAX;i++) pips+='<u class="'+(i<kitTier(c)?'on':'')+'"></u>';
  var cost={metal:kc.metal,parts:kc.parts}, w=(kr==='metal'||kr==='parts')?shortWhy(cost,G.earth):kr;
  return '<div class="pk" id="pkg"><div class="pk-h"><span class="pi">'+ic('upgrade',18,C.people)+'</span><b>'+esc(fill(T('u_pkg_'+(p.kind==='works'?'works':p.kind)),{t:roman(kc.tier-1)}))+'</b><span class="pips">'+pips+'</span></div>'+
    '<div class="pk-g">'+resIc(res,20)+'<span style="color:'+C[res]+'">+'+dec(d)+'</span><small>'+esc(fill(T('u_pkgGain'),{r:T(res).toLowerCase()}))+'</small></div>'+
    '<div class="pk-x"><span class="l">'+esc(T('u_pkgEats'))+'</span>'+extra.filter(function(x){ return can(x[0]) }).map(function(x){ return '<span>'+resIc(x[0],12)+'+'+dec(x[1])+'</span>' }).join('')+'<span class="l">'+esc(T('u_pkgYear'))+'</span></div>'+
    '<div class="pk-f"><span>'+price(cost,G.earth)+'</span>'+btn(esc(T('u_pkgOrder')),'kit',{p:p.id},'pri','upgrade',offW(w))+'</div>'+
    (hold<kc.w?'<div class="pk-n">'+ic('hold',14,C.red)+'<span>'+esc(fill(T('u_pkgHold'),{w:num(kc.w),h:num(hold)}))+'</span></div>':'')+'</div>' }
/* v5.35 (Nikita's run 16.11, p.21: «заселить хабом задним числом»): a worked-out world founds a hub — the settlers' hull and the hub's
   price in one order (hubFound in the core). Shown once hubs are open (parts seen, a generation that allows one) */
function ghostHub(p){ var pid=p.id; if(p.kind==='works'||!can('parts')||hubCap(G)<1) return '';
  var hs=assignable(pid), who=hs.filter(function(s){ return s.id===U.who[pid] })[0];
  if(!who&&hs.length){ who=hs.slice().sort(function(a,b){ return (a.reserve?1:0)-(b.reserve?1:0)||legDays(G,'earth',pid,a)-legDays(G,'earth',pid,b) })[0]; U.who[pid]=who.id }
  var party=who?foundParty(G,who,pid):0, k=hubCost(G), pr={metal:k.metal,parts:k.parts,fuel:sendFuel(p),people:party};
  var w=!who?(can('yard')?'nofreeYard':'nofree'):canHubFound(G,who.id,pid);
  if(w==='ok'&&party<K.MIN_FOUND) w=['fewhands',{n:K.MIN_FOUND-party}];
  if(w==='hubCap') w=['hubCap',hubCapP()];
  var h=sec(esc(T('u_hub')),esc(fill(T('u_hubN'),{n:hubCount(G),m:hubCap(G)})))+hint(esc(T('u_ghostHubHint')),'c');
  if(hs.length) h+='<div class="lab">'+esc(T('u_whoGoes'))+'</div>'+hs.map(function(s){ return '<button type="button" class="radio'+(who===s?' on':'')+'" data-act="who" data-p="'+pid+'" data-s="'+s.id+'"><i></i>'+shipIc(shipClass(s),26)+genB(hullGen(s))+'<b>'+esc(fill(T('hullNo'),{n:s.id}))+'</b><span>'+esc(fill(T('u_whoLine'),{c:num(s.cap),n:legDays(G,'earth',pid,s)}))+'</span></button>' }).join('');
  return h+'<div class="prow"><span class="lab">'+esc(T('u_price'))+'</span>'+price(pr,G.earth)+'</div>'+btn(esc(T('u_ghostHub')),'hubfound',{p:pid},'pri full','hub',offW(w)) }
/* v5.49 (Nikita 10.12: «if line carry 100% … player could get something»): the full line — one quiet line on the world card: the run-up N / years,
   then the bonus itself, its numbers from K. The works' lost-parts line has priority (the pair would contradict) */
var FULL_G='\u00BB';   // the mark on the chart: a double chevron, green (good), after the name
function fullLine(pid,lost){ var f=lineFull(G,pid); if(!f.years||lost) return '';
  if(!f.on) return '<div class="fline" id="rw-full"><span>'+esc(fill(T('u_fullRun'),{n:f.years,m:f.need}))+'</span><i class="fb"><u style="width:'+Math.round(f.years/f.need*100)+'%"></u></i></div>';
  var d={s:Math.round((f.speed-1)*100),f:Math.round((1-1/f.speed)*100),w:Math.round((f.parts-1)*100)};
  return '<div class="fline on" id="rw-full"><span>'+ic('speed',15,C.food)+esc(fill(T(f.parts>1?'u_fullOnW':'u_fullOn'),d))+'</span></div>' }
function winWorld(pid){
  var p=planet(pid), c=G.colonies[pid], st=wst(pid), L0='', R='';
  var nav=stepOrder(pid).length>1?'<button class="nav l" type="button" data-act="step" data-v="-1">‹</button><button class="nav r" type="button" data-act="step" data-v="1">›</button>':'';
  var dep=p.kind==='works'?'parts':p.dep;
  if(st==='ghost') return '<div class="win sm">'+head(esc(pname(pid)),wsub(p,T('u_workedOut')),wmark(p.kind,false,16))+'<div class="bd">'+hint(esc(fill(T('ghostWorld'),{d:G.ghost[pid]})))+ghostHub(p)+'</div>'+nav+'</div>';
  if(st==='settling'){ var er=enRoute(G,pid);
    return '<div class="win sm">'+head(esc(pname(pid)),wsub(p,T('u_inTransit')),wmark(p.kind,false,16))+'<div class="bd">'+sec(esc(T('u_settlersWay')))+
      '<div class="trn">'+shipIc(shipClass(er),30)+genB(hullGen(er))+'<b>'+esc(hname(er))+' · '+esc(fill(T('u_peopleN'),{n:num(er.cargo.people||0)}))+'</b><span>'+esc(fill(T('u_landsIn'),{n:er.t}))+'</span></div>'+
      '<div class="bar"><u style="width:'+Math.round((1-er.t/Math.max(1,er.total))*100)+'%;background:'+C.people+'"></u></div>'+giftBlock(giftUi(pid))+'</div>'+nav+'</div>' }
  if(!c){
    var hs=assignable(pid), who=hs.filter(function(s){ return s.id===U.who[pid] })[0];
    if(!who&&hs.length){ who=hs.slice().sort(function(a,b){ return (a.reserve?1:0)-(b.reserve?1:0)||foundParty(G,b,pid)-foundParty(G,a,pid)||legDays(G,'earth',pid,a)-legDays(G,'earth',pid,b) })[0]; U.who[pid]=who.id }
    var party=who?foundParty(G,who,pid):0, fuel=sendFuel(p);
    L0+=sec(esc(T('u_world')))+(!can(dep)?'':p.kind==='works'?row(esc(T('u_makes')),esc(T('parts')),C.parts):row(esc(T('u_deposit')),resIc(dep,13)+num(G.reserves[pid]),KCOL[p.kind]));   // a resource the player has not met yet is not shown
    L0+=row(esc(T('u_sector')),esc(lobeTxt(p)));
    L0+=giftBlock(giftUi(pid));   // v5.27: FOUND HERE — what Earth gets when the settlers land
    L0+=sec(esc(T('u_found')))+row(resIc('people',13)+esc(T('u_settlers')),esc(fill(T('u_peopleN'),{n:party})),C.people)+'<div class="lab">'+esc(T('u_whoGoes'))+'</div>';
    if(hs.length) L0+=hs.map(function(s){ return '<button type="button" class="radio'+(who===s?' on':'')+'" data-act="who" data-p="'+pid+'" data-s="'+s.id+'"><i></i>'+shipIc(shipClass(s),26)+genB(hullGen(s))+'<b>'+esc(fill(T('hullNo'),{n:s.id}))+'</b><span>'+(s.reserve?'<em style="color:'+C.ark+';font-style:normal">'+esc(T('u_stReserve'))+'</em> · ':'')+esc(fill(T('u_whoLine'),{c:num(s.cap),n:legDays(G,'earth',pid,s)}))+'</span></button>' }).join('');
    /* v5.30 (Nikita's run 16.11, p.1: «игра не показывает, что если у тебя судна нет, то можно открыть меню yard и там построить судно. А это 73 год уже»):
       the way to the yards stands right under the refusal — once the helper has opened the Yard */
    else L0+='<div class="why">'+esc(freeAtPier().filter(function(s){ return !s.mutiny&&!s.crewWait }).length?fill(T('u_noneReach'),{n:p.sec+1}):T('u_noFree'))+'</div>'+
      (can('yard')?'<div id="toyard">'+btn(esc(T('u_buildInYard')),'tab',{v:'yard'},'full','tYard')+'</div>':'');
    var w=!who?(can('yard')?'nofreeYard':'nofree'):(party<K.MIN_FOUND?['fewhands',{n:K.MIN_FOUND-party}]:shortWhy({fuel:fuel,people:party},G.earth));
    if(!who&&p.sec>sectorLimit(G.gen||0)&&driveAfford()) w=['needgen',{n:p.sec+1,g:roman((G.gen||0)+1)}];   // v5.47: building will not help — only the next mark
    if(enRoute(G,pid)) w='enroute';
    L0+='<div class="prow"><span class="lab">'+esc(T('u_price'))+'</span>'+price({fuel:fuel,people:party},G.earth)+'</div>'+btn(esc(T('u_sendSettlers')),'send',{p:pid},'pri full','send',offW(w==='ok'||(w[0]==='ok')?'ok':w));
    return '<div class="win sm">'+head(esc(pname(pid)),wsub(p,T('u_free')),wmark(p.kind,false,16),null,'free')+'<div class="bd">'+L0+'</div>'+nav+'</div>' }
  if(st==='dead') return '<div class="win sm">'+head(esc(pname(pid)),wsub(p,T('u_workedOut')),wmark(p.kind,true,16))+'<div class="bd"><div class="big mid">'+ic('workedout',22,C.mid)+esc(T('u_seamDead'))+'</div>'+
    row(resIc('people',13)+esc(T('people')),num(c.pop),C.people)+liftRow(p)+(can('parts')?'<div id="hubblk">'+hubBlock(p,c,true)+'</div>':'')+evacBlock(p)+'</div>'+nav+'</div>';   // v5.12 (Nikita 11.11): a hub on a worked-out world
  var lr=lineRate(G,pid);
  L0+=sec(esc(T('u_world')));
  if(p.kind==='works'){ var wh=worksHungry(pid);
    /* v5.21 (Nikita 12.11, draft W2 of design/orders/round2.html: «я хочу понимать что на завод нужно везти ресурсы и за них он будет делать детали»):
       what you bring → what it makes, one bar for how well the line feeds it, one verdict with its button. The figures of v4.46
       (each thing it burns a year, what the line brings of it) sit behind «?» */
    /* v5.30 (Nikita's run 16.11, p.25: «если линия возит больше 100% тоже надо показывать, там 120%»): the number is the real share, the bar
       stops at its end; the part of it that hulls still coming will bring is hatched (p.2) */
    var fd=feedSplit(pid), ff=lineFit(G,pid), fedAll=ff&&ff.need>0.001?ff.carries/ff.need:0, fed=Math.min(1,fedAll), thin=fed<FORGE_WARN,
      soonW=lineSoon(pid), fedNow=ff&&ff.need>0.001?Math.min(1,Math.max(0,ff.carries-soonW)/ff.need):0, act=wh.idle>5?0:wh.low>=10?lr.makes:lr.makes*fed, yr={metal:wh.metal,food:wh.food};
    L0+='<div class="trade"><div class="bx"><span class="lbl">'+esc(T('u_youBring'))+'</span>'+Object.keys(fd).map(function(k){ return '<span class="res">'+resIc(k,15)+esc(T(k))+'</span>' }).join('')+'</div><div class="aw">→</div>'+
      '<div class="bx out"><span class="lbl">'+esc(T('u_itMakes'))+'</span><span class="res">'+resIc('parts',15)+esc(T('parts'))+'</span><span class="mk">'+dec(act)+'<small>'+esc(T('u_perYr'))+(act<lr.makes*0.95?' · '+esc(fill(T('u_ofCap'),{n:dec(lr.makes)})):'')+'</small></span></div></div>';
    L0+='<div class="fed"><div class="lbl"><span>'+esc(T('u_fed'))+'<button type="button" class="qm'+(U.feedHelp?' on':'')+'" data-act="feedhelp" aria-expanded="'+!!U.feedHelp+'" title="'+attr(T('u_feedQ'))+'" aria-label="'+attr(T('u_feedQ'))+'">?</button></span><b'+(thin?'':' style="color:'+C.ink+'"')+'>'+Math.min(999,Math.round(fedAll*100))+'%</b></div><div class="bar"><u style="width:'+Math.round(fedNow*100)+'%;background:'+(thin?C.people:C.parts)+'"></u>'+
      (fed-fedNow>0.005?'<u class="soon" style="left:'+Math.round(fedNow*100)+'%;width:'+(Math.round(fed*100)-Math.round(fedNow*100))+'%;--c:'+(thin?C.people:C.parts)+'"></u>':'')+'</div></div>';
    if(U.feedHelp){ L0+=sec(esc(T('u_eats')));
      Object.keys(fd).forEach(function(k){ var f=fd[k];
        L0+=row(resIc(k,13)+esc(T(k)),esc(fill(T('u_feedRow'),{n:dec(f.need),b:dec(f.brings)})),yr[k]<10||f.brings<f.need*0.95?C.red:null) }) }
    if(wh.idle>5) L0+=alertBox('starving',esc(T('u_worksIdle')));
    else if(thin) L0+='<div class="vd"><span>'+ic('starving',15,C.people)+esc(T('u_lineLow'))+'</span><button type="button" class="b" data-act="world" data-v="'+pid+'" data-f="add">'+esc(T('u_fixAdd'))+'</button></div>';
    else if(wh.low<10) L0+=alertBox('starving',esc(fill(T('u_worksLow'),{n:Math.floor(wh.low)})));
    var wl=worksLost(G,pid);   // v5.48: what the works fail to make for want of feed, a year
    if(wl.lost>=0.1) L0+='<div class="wlost" id="rw-lost"><span>'+ic('starving',15,C.people)+esc(fill(T('u_worksLost'),{n:dec(wl.lost)}))+(wl.metalOk?' '+esc(T('u_worksLostM')):'')+'</span>'+
      (wl.metalOk&&wh.idle<=5&&!thin?'<button type="button" class="b" data-act="world" data-v="'+pid+'" data-f="add">'+esc(T('u_fixAdd'))+'</button>':'')+'</div>';
    L0+=fullLine(pid,wl.lost>=0.1||wh.idle>5||thin||wh.low<10);   // main session, 14.12: no green «Full line» under a red or amber verdict of the same card
    L0+='<div id="rw-carries">'+row(ic('toEarth',13,C.mid)+esc(T('u_lineCarries')),dec(lr.carries-Math.min(lr.carries,lineLeave(pid)))+esc(T('u_perYr'))+leaveTag(Math.min(lr.carries,lineLeave(pid)))+soonTag(soonW))+row(esc(T('u_onSurface')),num(c.store.parts||0))+'</div>'+row(resIc('people',13)+esc(T('people')),num(c.pop),C.people)+liftRow(p);
  } else {
    var dry=isDry(pid);
    var leaveC=Math.min(lr.carries,lineLeave(pid)), carC=lr.carries-leaveC, shareL=lr.makes>0.001?Math.min(1,lr.carries/lr.makes):1;
    var shareC=lr.makes>0.001?Math.min(1,carC/lr.makes):1, shortC=carC<lr.makes*0.8&&!dry;
    var soonC=lineSoon(pid), shareS=lr.makes>0.001?Math.min(1,(carC+leaveC+soonC)/lr.makes):1, shortS=carC+soonC<lr.makes*0.8&&!dry, soonAt=leaveC>0.005?shareL:shareC;   // v5.30: the hulls coming, hatched after the ones flying
    L0+='<div id="rw-carries">'+row(resIc(dep,13)+esc(T('u_worldGives')),dec(lr.makes)+esc(T('u_perYr')))+row(ic('toEarth',13,C.mid)+esc(T('u_lineCarries')),dec(carC)+esc(T('u_perYr'))+leaveTag(leaveC)+soonTag(soonC),shortC?C.people:null)+
      '<div class="bar flow"><u style="width:'+Math.round(shareC*100)+'%;background:'+(shortC?C.people:KCOL[p.kind])+'"></u>'+
      (leaveC>0.005&&shareL-shareC>0.005?'<u class="soon" style="left:'+Math.round(shareC*100)+'%;width:'+(Math.round(shareL*100)-Math.round(shareC*100))+'%;--c:'+C.mid+'"></u>':'')+
      (soonC>0.005&&shareS-soonAt>0.005?'<u class="soon" style="left:'+Math.round(soonAt*100)+'%;width:'+(Math.round(shareS*100)-Math.round(soonAt*100))+'%;--c:'+(shortS?C.people:KCOL[p.kind])+'"></u>':'')+'</div></div>'+
      row(esc(T('u_deposit')),dry?esc(T('u_dryShort')):esc(seamLeft(pid)),dry?(c.hub?C.mid:C.red):null)+(c.hub?hubStock(c):row(esc(T('u_onSurface')),num(c.store[dep]||0)))+
      row(resIc('people',13)+esc(T('people')),num(c.pop),C.people)+liftRow(p);
    L0+=fullLine(pid,false);
    if(dry&&!c.hub) L0+=alertBox('workedout',esc(fill(T('u_dryLead'),{n:num(pileLeft(G,pid)),r:T(dep).toLowerCase()})),true);
  }
  var hb=can('parts')?hubBlock(p,c):'', HB=hb?'<div id="hubblk">'+hb+'</div>':'';   // v5.01: the hub's price takes parts — not before the player sees them; the tutorial points here (m25)
  var MB=machines(p,c);
  if(can('evac')) L0+=evacBlock(p);
  // the line: the hulls on it, a free hull or one from another line, or a new one from the yards
  var on=onLine(G,pid).sort(function(a,b){ return a.id-b.id });
  R+=sec(esc(T('u_onLine')),esc(fill(T('u_hullsN'),{n:on.length})).toUpperCase())+viaSeg(p,c);
  R+=on.length?on.map(function(s){ return hullRow(s,(can('fleet')&&s.mode!=='building'&&s.mode!=='missing'?btn(esc(T('u_move')),'pick',{v:'move:'+s.id},'','move'):'')+btn(esc(T('u_takeOff')),'unroute',{s:s.id},'','takeoff'),'hr-'+s.id,true) }).join(''):'<div class="why">'+esc(T('u_noHulls'))+'</div>';
  var free=freeAtPier().filter(function(s){ return !s.mutiny&&!s.crewWait&&!s.job }), other=G.ships.filter(function(s){ return s.mode!=='dead'&&s.mode!=='missing'&&!s.mutiny&&((s.from&&s.to&&s.from!==pid)||(s.pend&&s.pend.from!==pid))&&s.mode!=='building'&&s.moveTo!==pid });
  var tab=U.addTab==='other'&&can('fleet')?'other':'free', pool=tab==='free'?free:other;
  var sg=lineSug(pid);
  if(lineCovered(pid)===true&&lineCovered(pid,true)===false) R+='<div class="why dim" id="linecoming">'+esc(T('u_lineComing'))+'</div>';   // v5.47: the gap is closed by what is coming — no mark, one line
  R+='<div id="addblk"><div class="sec"><span>'+esc(T('u_addHull'))+'</span><span class="seg"><button type="button" data-act="addtab" data-v="free" class="'+(tab==='free'?'on':'')+'">'+esc(fill(T('u_segFree'),{n:free.length}))+'</button>'+(can('fleet')?'<button type="button" data-act="addtab" data-v="other" class="'+(tab==='other'?'on':'')+(sg&&sg.kind==='move'?' sugt':'')+'">'+esc(fill(T('u_segOther'),{n:other.length}))+'</button>':'')+'</span></div><div class="lst">';
  R+=pool.length?pool.sort(function(a,b){ return hullGen(b)-hullGen(a)||b.cap-a.cap }).map(function(s){ var lw=lineRefuse(G,s,pid), ok=lw==='ok', wl=s.from||(s.pend&&s.pend.from);
    var mk=ok&&sg&&sg.sid===s.id&&sg.kind===(tab==='free'?'free':'move');
    return '<div class="hr'+(ok?'':' dis')+(mk?' sug':'')+'" id="ah-'+s.id+'">'+shipIc(shipClass(s),30)+genB(hullGen(s),hullGen(s)<(G.gen||0)-1)+'<span class="hn">'+esc(T(shipClass(s))+' '+fill(T('hullNo'),{n:s.id}))+'</span><span class="hs">'+
      (ok?'<span class="hst">'+ic('hold',15,C.mid)+num(s.cap)+gainTag(pid,s)+'</span>'+(tab==='other'?'<span class="hst">'+esc(fill(T('u_fromLine'),{p:pname(wl)}))+'</span>':(s.reserve?'<span class="hst" style="color:'+C.ark+'">'+esc(T('u_stReserve'))+'</span>':''))+(mk?sugTag(sg):'')
         :'<span class="hst" style="color:'+C.red+'">'+ic('range',15,C.red)+esc(lw==='range'?fill(T('u_tooShort'),{n:shipRange(s)+1}):lineWhyShort(lw))+'</span>')+
      '</span><span class="ha">'+(ok?btn(esc(T(tab==='free'?'u_assign':'u_moveHere')),tab==='free'?'assign':'move',{s:s.id,p:pid},'pri','assign'):'')+'</span></div>' }).join('')
    :'<div class="why dim">'+esc(T(tab==='free'?'u_noFreePier':'u_noOther'))+'</div>';
  R+='</div></div>';
  if(can('order')){
    R+='<div id="ordblk">'+sec(esc(T('u_orderNew')),esc(fill(T('u_yardGen'),{g:roman(G.gen||0)})))+'<div class="ord">';
    CLASSES.forEach(function(cls){ var gp=genPick(cls,pid); if(!gp||!clsSeen(cls)) return; var hi=gp.hi, h=HULLS[hi];   // v4.42: the generation before while the current one wants parts Earth has not got
      if(reach(G)<h.reach){ R+='<div class="oc dis">'+shipIc(cls,40)+'<b>'+esc(T(cls)+' '+roman(h.gen))+'</b><div class="why dim">'+esc(fill(T('u_needLive'),{n:h.reach}))+'</div></div>'; return }
      var w=orderCheck(G,pid,cls,hi); if(w==='cost'||w==='crew') w=shortWhy(hullCost(h),G.earth); if(w==='range') w=lineRefuse(G,{hull:hi},pid); var lwo=(w==='courierLine'||w==='hubCourier'||w==='hubHop');
      var okb=(typeof w==='string'?w:w[0])==='ok';
      var mkb=okb&&sg&&sg.kind==='build'&&sg.cls===cls&&sg.hull===hi;
      R+='<div class="oc'+(okb?'':' dis')+(mkb?' sug':'')+'" id="oc-'+cls+'">'+shipIc(cls,40)+'<b>'+esc(T(cls)+' '+roman(h.gen))+'</b>'+(mkb?sugTag(sg):'')+genSeg(cls,gp)+
        '<div class="oh">'+ic('hold',14,C.mid)+num(h.cap)+'</div>'+(w==='range'||lwo?'':'<div class="oy">'+gainTag(pid,{hull:hi})+'</div>')+'<div class="prow">'+price(hullCost(h),G.earth,12)+'</div>'+
        (w==='range'?'<div class="why">'+esc(fill(T('u_tooShort'),{n:hullRange(h)+1}))+'</div>':lwo?'<div class="why">'+esc(lineWhyShort(w))+'</div>':btn(esc(fill(T('u_buildYrs'),{n:h.days})),'order',{p:pid,c:cls,h:hi},'pri','build',offW(w)))+olderWhy(cls,hi)+'</div>' });
    R+='</div></div>' }
  /* v5.13 (Nikita 11.11, variant C of design/world-card/tabs.html): the card is a rail of tabs — WORLD · LINE · UPGRADE · HUB.
     All panels stay in the page (the tutorial and the advisor find their blocks), the ones not chosen are hidden; a dot on a tab
     says where to look: red — the world or its line is short, yellow — a package can be ordered now. */
  var lineBad=!on.length||(p.kind==='works'?!!(lineFit(G,pid)&&lineFit(G,pid).carries<lineFit(G,pid).need*0.95):lr.carries<lr.makes*0.8&&(!isDry(pid)||!!c.hub));   // a hub on a dead seam still has a line to keep up (reviewer v5.31)
  var worldBad=p.kind==='works'?(worksHungry(pid).idle>5||worksHungry(pid).low<10):isDry(pid)&&!c.hub;
  /* v5.17 (Nikita 12.11: «я не понимаю сколько на миру производится и сколько линия возит … просто их объединить»): WORLD and LINE are one tab — the world's numbers, then the hulls that carry them */
  /* v5.28 (Nikita 14.11: «меню мира надо разделить пополам, потому что вниз прокручивать меню неудобно. Эта информация занимает мало места,
     поэтому про линию влезет»): the first tab stands in two halves — the world's numbers on the left, its line on the right (the hulls on it,
     a hull to add, a new one from the yards). Each half scrolls by itself if it must; the blocks keep their ids (the tutorial, the advisor) */
  var tabs=[['world','tWorlds','<div class="wsplit"><div class="wcol wl">'+L0+'</div><div class="wcol wr">'+R+'</div></div>',worldBad||lineBad?'red':''],['up','upgrade',MB,canKit(G,pid)==='ok'?'up':''],['hub','hub',HB,'']].filter(function(t){ return t[2] });
  if(!tabs.some(function(t){ return t[0]===U.wtab })) U.wtab='world';
  var rail='<div class="wrail">'+tabs.map(function(t){ var on1=t[0]===U.wtab; return '<button type="button" data-act="wtab" data-v="'+t[0]+'" class="'+(on1?'on':'')+'">'+ic(t[1],20)+'<span>'+esc(T('u_wt_'+t[0]))+'</span>'+(t[3]?'<i class="wdot '+t[3]+'"></i>':'')+'</button>' }).join('')+'</div>';
  var pans=tabs.map(function(t){ return '<div class="wpan" data-wtab="'+t[0]+'" data-pan="wtab:'+t[0]+'"'+(t[0]===U.wtab?'':' hidden')+'>'+t[2]+'</div>' }).join('');
  return '<div class="win wt">'+head(esc(pname(pid)),wsub(p),wmark(p.kind,true,16),null,p.kind==='works'?'works':'world')+'<div class="bd wtb">'+rail+'<div class="wbody">'+pans+'</div></div>'+nav+'</div>' }
/* v4.10 (Nikita, 27.09: 'слишком много непонятных цифр'): the seam is told in years at the current pace */
function seamShort(pid){ var res=G.reserves[pid], c=G.colonies[pid], p=planet(pid), rate=c?c.pop*p.rich*prodOf(p)*rateMult(c):0; return rate<=0.001?num(res):fill(T('u_yShort'),{n:num(res/rate)}) }
function seamLeft(pid){ var res=G.reserves[pid], c=G.colonies[pid], p=planet(pid);
  var rate=c?c.pop*p.rich*prodOf(p)*rateMult(c):0; if(rate<=0.001) return num(res);
  return fill(T('u_yearsN'),{n:num(res/rate)}) }
/* the hull picker: send a free hull, or move one off its line; closed by «keep it where it is» or a press beside it */
function picker(){ var a=U.pop.split(':'), kind=a[1], s=shipById(G,+a[2]); if(!s) return '';
  var here=s.from||(s.pend&&s.pend.from);
  var ws=Object.keys(G.colonies).filter(function(k){ return k!==here&&!isDead(k)&&!evacGoing(k) }).sort(function(x,y){ return planet(x).sec-planet(y).sec||planet(x).ang-planet(y).ang });
  return '<div class="pick">'+sec(esc(fill(T(kind==='move'?'u_moveTo':'u_sendTo'),{h:hname(s)})).toUpperCase(),xb('x','pop'))+'<div class="lst">'+
    (ws.length?ws.map(function(k){ var p=planet(k), lw=lineRefuse(G,s,k), ok=lw==='ok';
      var f=lineFit(G,k), gap=f&&f.gap>0.01;   // Nikita, 02.11: what the line carries, what it must, what this hull would add; ring and kind right by the name
      return '<button type="button" '+(ok?'data-act="pickgo" data-v="'+kind+':'+s.id+':'+k+'"':'class="dis"'+off(lw,lineWhyP(lw)))+'>'+wmark(p.kind,true)+'<b>'+esc(pname(k))+'</b><i>'+esc(fill(T('u_ringN'),{n:p.sec+1})+' · '+kindWord(p.kind).toLowerCase())+'</i><span'+(ok&&gap?' class="short"':'')+'>'+esc(ok&&f?fill(T('u_pickRate'),{c:dec(f.carries),m:dec(f.need),a:dec(hullYield(G,k,s))}):lineWhyShort(lw))+'</span></button>' }).join(''):'<div class="why">'+esc(T('u_noWorlds'))+'</div>')+
    '</div><button type="button" class="cancel" data-act="pop" data-v="">'+esc(T('u_keep'))+'</button></div>' }

/* Nikita, 26.10 («мочь строить предыдущее поколение») and F-56: both generations are named with their parts, the player chooses. Until then the yards offer what orderHull offers */
function genPick(cls,pid){ var ci=currentHull(G,cls); if(ci===null) return null; var c=HULLS[ci], prev=null;
  for(var i=0;i<HULLS.length;i++){ var o=HULLS[i]; if(o.key===cls&&o.gen===c.gen-1&&o.gen>=(G.gen||0)-K.GEN_OVERLAP&&reach(G)>=o.reach) prev=i }
  var sel=U.ordSel&&U.ordSel[cls], hi=(sel===ci||(prev!==null&&sel===prev))?sel:orderHull(G,cls,pid);
  return {hi:hi,ci:ci,prev:prev} }
function genSeg(cls,g){ if(g.prev===null) return ''; var b=function(i){ var h=HULLS[i]; return '<button type="button" data-act="ordgen" data-v="'+cls+':'+i+'" class="'+(g.hi===i?'on':'')+'">'+roman(h.gen)+' '+resIc('parts',11)+num(h.parts||0)+'</button>' };
  return '<div class="seg ogen">'+b(g.ci)+b(g.prev)+'</div>' }
/* v4.42: under a card that offers the generation before — why: the current one wants parts Earth has not got */
function olderWhy(cls,hi){ var ci=currentHull(G,cls); if(ci===null||ci===hi) return ''; var c=HULLS[ci]; if(G.earth.parts>=(c.parts||0)) return '';
  return '<div class="why dim">'+esc(fill(T('u_olderGen'),{g:roman(c.gen),n:num(Math.ceil((c.parts||0)-G.earth.parts))}))+'</div>' }
/* ---------- Yard: what is being built, a free hull of the current generation, the pier ---------- */
/* v4.49 (Claude's playtest 04.11): the order cards come first — under the list of what is building they slid down a row with every order */
function winYard(){ var g=G.gen||0, b=building(), pier=freeAtPier(), h='';
  h+=sec(esc(T('u_buildFree')))+'<div class="ord big">';
  CLASSES.forEach(function(cls){ var gp=genPick(cls); if(!gp||!clsSeen(cls)) return; var hi=gp.hi, hl=HULLS[hi], c=hullCost(hl);   // v4.42: see orderHull
    var w=reach(G)<hl.reach?['needreach',{n:hl.reach,r:reach(G)}]:shortWhy(c,G.earth), okb=w[0]==='ok';
    h+='<div class="oc'+(okb?'':' dis')+'">'+shipIc(cls,64)+'<b>'+esc(T(cls)+' '+roman(hl.gen))+'</b>'+genSeg(cls,gp)+'<div class="ico3">'+specIcons(hl)+'</div><div class="prow">'+price(c,G.earth)+'</div>'+
      (reach(G)<hl.reach?'<div class="why dim">'+esc(fill(T('u_needLive'),{n:hl.reach}))+'</div>':btn(esc(fill(T('u_buildYrs'),{n:hl.days})),'build',{h:hi},'pri','build',offW(w)))+olderWhy(cls,hi)+'</div>' });
  h+='</div>'+sec(esc(T('u_inYards')),b.length);
  h+=b.length?b.map(function(s){ var w=forWorld(s); return '<div class="yr2">'+shipIc(shipClass(s),30)+'<b>'+esc(T(shipClass(s))+' '+roman(hullGen(s))+' '+fill(T('hullNo'),{n:s.id}))+'</b><span>→ '+esc(w?fill(T('u_lineOf'),{p:pname(w)}):T('u_freeHull'))+'</span><div class="bar"><u style="width:'+Math.round(hullProgress(s)*100)+'%"></u></div><i>'+esc(fill(T('u_yearsN'),{n:s.t}))+'</i></div>' }).join(''):hint(esc(T('u_yardsIdle')));
  h+=sec(esc(T('u_atPier')),esc(fill(T('u_hullsN'),{n:pier.length})).toUpperCase());
  /* v5.17 (Nikita 12.11: «хочу чтобы во вкладке yard судна были рассортированы»): by class — Courier, Hauler, Freighter, each under its name and count; the newest generation first, then by number */
  var pcard=function(s){ var v=scrapValue(HULLS[s.hull]), arm=U.scrapArm===s.id;
    return '<div class="pc'+(s.reserve?' res':'')+(s.mutiny?' mut':'')+'">'+shipIc(shipClass(s),34)+genB(hullGen(s),hullGen(s)<g-1)+'<b>'+esc(fill(T('hullNo'),{n:s.id}))+'</b>'+
      (s.reserve?'<em>'+ic('reserve',14,C.ark)+esc(T('u_stReserve').toUpperCase())+'</em>':(s.mutiny?'<em>'+ic('mutiny',14,C.red)+esc(T('u_stMutiny').toUpperCase())+'</em>':''))+
      '<div>'+(nightKnown(G)&&can('reserve')?btn(esc(T(s.reserve?'u_release':'u_reserve')),'reserve',{s:s.id,on:s.reserve?0:1},'','reserve'):'')+
      (s.reserve?'':(arm?'<button class="b red" type="button" data-act="scrap" data-s="'+s.id+'">'+esc(T('u_scrapSure'))+' '+price({metal:v.metal,parts:v.parts,people:s.crew||0},null,11)+'</button>':btn(esc(T('u_scrap')),'scrap',{s:s.id},'','scrap')))+'</div></div>' };
  h+=pier.length?CLASSES.map(function(cls){ var l=pier.filter(function(s){ return shipClass(s)===cls }).sort(function(a,b){ return hullGen(b)-hullGen(a)||a.id-b.id });
    return l.length?'<div class="lab pcl">'+shipIc(cls,18)+esc(T(cls))+' · '+l.length+'</div><div class="pier">'+l.map(pcard).join('')+'</div>':'' }).join(''):hint(esc(T('u_pierEmpty')));
  return '<div class="win wide">'+head(esc(T('u_tabYard').toUpperCase()),esc(fill(T('u_genPaused'),{g:roman(g)})),ic('tYard',18),null,'yard')+'<div class="bd">'+h+'</div></div>' }

/* ---------- Fleet: every hull and where it is (no pause) ---------- */
function sideFleet(){ var all=G.ships.filter(function(s){ return s.mode!=='dead' });
  var F={all:function(){ return true }, free:function(s){ return s.mode==='idle'&&s.at==='earth'&&!(s.from&&s.to)&&!s.pend },
    lines:function(s){ return s.mode!=='building'&&!!((s.from&&s.to)||s.pend) }, yards:function(s){ return s.mode==='building' },
    away:function(s){ return s.mode==='missing'||!!s.job||!!s.mutiny }};
  var f=F[U.filter]?U.filter:'all', list=all.filter(F[f]).sort(function(a,b){ return a.id-b.id });
  var seg=['all','free','lines','yards','away'].map(function(k){ return '<button type="button" data-act="filter" data-v="'+k+'" class="'+(f===k?'on':'')+'">'+esc(fill(T('u_fl_'+k),{n:all.filter(F[k]).length}))+'</button>' }).join('');
  var rows=list.map(function(s){ var acts='', wl=s.from||(s.pend&&s.pend.from)||forWorld(s);
    if(F.free(s)&&!s.mutiny&&!s.crewWait&&!s.job) acts=btn(esc(T('u_send')),'pick',{v:'send:'+s.id},'pri','assign');
    else if(s.mode==='missing') acts=btn(esc(T('u_search')),'search',{m:s.id},'','overdue',!bestSearch(s)?off('nofree'):(G.earth.fuel<searchFuel(s)?off('fuel'):''));
    else if(wl&&planet(wl)) acts='<button type="button" class="lnk" data-act="world" data-v="'+wl+'">'+esc(pname(wl))+' →</button>';
    return hullRow(s,acts) }).join('');
  return '<div class="side">'+head(esc(T('u_tabFleet').toUpperCase()),esc(fill(T('u_hullsN'),{n:all.length})).toUpperCase(),ic('tFleet',18),'tab','fleet')+'<div class="seg wide">'+seg+'</div><div class="lst tall">'+(rows||hint(esc(T('u_none'))))+'</div></div>' }
function searchFuel(m){ var w=m.dest&&m.dest!=='earth'?m.dest:(m.origin&&m.origin!=='earth'?m.origin:m.target), p=w&&planet(w); return p?Math.round(p.dist*K.FUEL_PER_DIST/Math.sqrt(driveSpeed(G))):0 }
function bestSearch(m){ var where=m.dest&&m.dest!=='earth'?m.dest:(m.origin&&m.origin!=='earth'?m.origin:m.target); if(!where||!planet(where)) return null;
  return assignable(where).sort(function(a,b){ return legDays(G,'earth',where,a)-legDays(G,'earth',where,b) })[0]||null }

/* ---------- Worlds: the list, worst first ---------- */
var SEV={dead:0,cut:1,starve:2,noline:3,half:4,dry:5,ok:6,settling:7,free:8};
function sideWorlds(){ var list=PLANETS.filter(function(p){ return secVis(p.sec)&&!(G.ghost&&G.ghost[p.id]) }).map(function(p){ return {p:p,st:wst(p.id)} });
  list.sort(function(a,b){ return SEV[a.st]-SEV[b.st]||a.p.sec-b.p.sec||a.p.ang-b.p.ang });
  var live=Object.keys(G.colonies).length, fr=list.filter(function(x){ return x.st==='free' }).length;
  var rows=list.map(function(x){ var p=x.p, c=G.colonies[p.id], n=c?onLine(G,p.id).length:0, st=x.st, red=SEV[st]<=2, col=red?C.red:((st==='noline'||st==='half'||st==='settling')?C.people:C.mid);
    var icn={dead:'workedout',cut:'cutoff',starve:'starving',noline:'warn',half:'warn',dry:'workedout',settling:'settlers',free:'free'}[st];
    var left=!c?'—':(p.kind==='works'?'—':(isDry(p.id)?'0':seamShort(p.id)));
    return '<button type="button" class="tr'+(red?' red':'')+(st==='free'?' free':'')+'" data-act="world" data-v="'+p.id+'"><span>'+wmark(p.kind,!!c)+'<b>'+esc(pname(p.id))+'</b></span><span>'+(p.sec+1)+'</span><span>'+esc(left)+'</span><span style="color:'+(!c||n?'':C.red)+'">'+(c?n:'—')+'</span><span style="color:'+C.people+'">'+(c?num(c.pop):'—')+'</span><span style="color:'+col+'">'+(icn?ic(icn,14,col):'')+esc(T('u_ws_'+st))+'</span></button>' }).join('');
  return '<div class="side">'+head(esc(T('u_tabWorlds').toUpperCase()),esc(fill(T('u_liveFree'),{l:live,f:fr})).toUpperCase(),ic('tWorlds',18,C.metal),'tab','worlds')+'<div class="tbl"><div class="th"><span>'+esc(T('u_thWorld'))+'</span><span>'+esc(T('u_thRing'))+'</span><span>'+esc(T('u_thLeft'))+'</span><span>'+esc(T('u_thHulls'))+'</span><span>'+esc(T('people'))+'</span><span>'+esc(T('u_thState'))+'</span></div>'+rows+'</div></div>' }

/* ---------- Tech: the hull generation (the drive programme), the next generation's specs, the rings ---------- */
/* BRIEF: the rule of the drive does not change — the gate is worlds ever settled (4 + 4·l), the programme runs at a works,
   it is fed with the parts of the works (110·2.4^l). A strip of cells is never longer than 12: one cell may stand for several worlds. */
function steps(n,of,col){ var per=Math.max(1,Math.ceil(of/12)), cells=Math.ceil(of/per), full=Math.floor(n/per), part=(n%per)/per, h='<div class="steps">';
  for(var i=0;i<cells;i++){ var bg=i<full?'background:'+col+';border-color:'+col:(i===full&&part?'background:linear-gradient(90deg,'+col+' '+(part*100)+'%,transparent '+(part*100)+'%);border-color:'+col:''); h+='<div class="st" style="'+bg+'"></div>' }
  return h+'</div>'+(per>1?hint(esc(fill(T('u_cellIs'),{k:per,n:Math.min(n,of),m:of}))):'') }
function worksList(){ return Object.keys(G.colonies).filter(function(k){ return planet(k).kind==='works' }) }
/* v5.17 (Nikita 12.11: «зачем выбирать, если автоматически это происходит») — no «Run the programme at»: the works with the most people */
function driveHost(){ var ws=worksList();
  var best=null; ws.forEach(function(k){ if(G.colonies[k].pop>=K.DRIVE_POP&&(!best||G.colonies[k].pop>G.colonies[best].pop)) best=k }); return best }
function startDriveWhy(){ if(G.drive) return 'running';
  if((G.driveLvl||0)>=K.GEN_LAST) return 'genlast';   // v5.41
  if(hackWait(G,'drive')) return 'hack';   // v5.47: the core's own order of refusals
  var ah=driveAhead(G); if(ah) return ['driveahead',{s:secName(ah-1)}];   // v5.47 (Nikita 30.11: «next gen must with next ring like in one step»): survey that ring first
  if(settledCount(G)<driveReachFor(G)) return ['needsettled',{n:driveReachFor(G),r:settledCount(G)}];
  if(!driveHost()) return ['nohost',{n:K.DRIVE_POP}];
  var sw=shortWhy(drivePrice(G),G.earth); if(sw[0]!=='ok') return sw;   // v5.45: metal and fuel of the launch — the same words as every other price
  return 'ok' }
/* Nikita, 26.10: «непонятно что за программа двигателя» — a note that opens and closes any time; the choice stays between runs */
function driveHelpOn(){ if(U.driveHelp===undefined){ U.driveHelp=false; try{ U.driveHelp=localStorage.getItem('lb.driveHelp')==='1' }catch(e){} } return U.driveHelp }
function driveHelp(work){
  return '<div class="dhelp"><p>'+esc(T('u_dh1'))+'</p><p>'+esc(T('u_dh2'))+'</p><p>'+esc(fill(T('u_dh3'),{n:num(work)}))+'</p><p>'+esc(T('u_dh4'))+'</p>'+'</div>' }
/* v5.16 (Nikita 12.11, draft A of design/tech/tabs.html): Tech on three tabs — OVERVIEW (the programme, what the drive gives, the next ring), DRIVE (the new hulls, the works), RINGS.
   The drive speeds up every hull, old ones too, and cuts the fuel of a trip — shown as numbers, the new hulls add their own +12% */
function techGains(g,lvl){ var d0=driveSpeed(G), d1=driveSpeed({driveLvl:lvl+1}), h='';
  var row=function(icn,col,t,sub,v,cls){ return '<div class="g'+(cls?' '+cls:'')+'">'+(icn?ic(icn,16,col):resIc('fuel',16))+'<span>'+esc(t)+(sub?'<small>'+esc(sub)+'</small>':'')+'</span><b>'+v+'</b></div>' };
  h+=row('speed',C.ink,T('u_gFleet'),fill(T('u_gFleetSub'),{n:G.ships.filter(function(s){ return s.mode!=='dead' }).length}),pctUp(d0,d1));
  if(can('fuel')) h+=row(null,null,T('u_gFuel'),T('u_gFuelSub'),'−'+Math.round((1-Math.sqrt(d0/d1))*100)+'%');
  h+=row('tYard',C.ink,fill(T('u_gHulls'),{g:roman(g+1)}),fill(T('u_gHullsSub'),{c:pctUp(1,K.GEN_CAP),s:pctUp(1,K.GEN_SPEED)}),'');
  if(can('ark')&&G.arkMark===g+1) h+=row('ark',C.ark,T('u_gArk'),fill(T('u_gArkSub'),{g:roman(g+1)}),'✓','ark');
  return '<div class="gains"><div class="gt">'+esc(fill(T('u_genGives'),{g:roman(g+1)}))+'</div>'+h+'</div>' }
/* v5.47 (Nikita 30.11: «you dont have enough resources for next gen ships»): what a hull of each class of the next generation costs, before
   the start — numbers and icons, only the resources the player has met (price) */
function nextHulls(g){ return '<div class="nxp" id="nxprice"><div class="lab">'+esc(fill(T('u_gHulls'),{g:roman(g+1)}))+'</div>'+CLASSES.map(function(cls,j){
  return '<div class="nx" data-c="'+cls+'">'+shipIc(cls,26)+'<b>'+esc(T(cls))+'</b><span>'+price(hullCost(genHull(g+1,j)),null,12)+'</span></div>' }).join('')+'</div>' }
function sideTech(){ var g=G.gen||0, lvl=G.driveLvl||0, s=settledCount(G), need=driveReachFor(G), work=driveWorkFor(G);
  var ws=worksList(), have=G.drive?G.driveWork:G.earth.parts+ws.reduce(function(a,k){ return a+(G.colonies[k].store.parts||0) },0);
  var sn=K.SURVEY_REACH*SECTORS.length, sc=surveyCost(SECTORS.length), sv=canSurvey(G);
  var ringRow=function(){ if(sv==='last') return G.night?'<div class="gnow"><span class="rnum">'+ic('night',22,C.red)+esc(T('u_doorDone'))+'</span><span class="gtx">'+esc(fill(T('o_jYear'),{y:G.night}))+'</span></div>':
      '<div class="gnow"><span class="rnum">'+ic('night',22,C.red)+esc(T('u_doorRing'))+'</span><span class="gtx">'+esc(fill(T('u_doorPast'),{r:roman(SECTORS.length-1)}))+'</span></div>'+btn(esc(T('u_doorBtn')),'doorwin',null,'pri full door','night');   // v5.41
    var sw=sv==='settled'?['needsettled',{n:sn,r:s}]:(sv==='ok'?'ok':shortWhy(sc,G.earth));
    return '<div class="gnow"><span class="rnum">'+ic('ring',22,C.food)+esc(fill(T('u_ringNext'),{s:secName(SECTORS.length)}))+'</span><span class="gtx">'+esc(fill(T('u_settledOf'),{n:Math.min(s,sn),m:sn}))+'</span></div>'+
      '<div class="prow">'+price(sc,G.earth)+'</div>'+btn(esc(sv==='settled'?fill(T('u_surveyMore'),{n:sn-s}):T('u_survey')),'survey',null,'pri full','survey',offW(sw)) };
  // OVERVIEW
  var o=sec(esc(T('u_hullGen'))+'<button type="button" class="qm'+(driveHelpOn()?' on':'')+'" data-act="drivehelp" aria-expanded="'+driveHelpOn()+'" title="'+attr(T('u_dhQ'))+'" aria-label="'+attr(T('u_dhQ'))+'">?</button>',roman(g)+' → '+roman(g+1));
  if(driveHelpOn()) o+=driveHelp(work);
  o+='<div class="gnow"><span class="gen big">'+roman(g)+'</span>'+ic('tTech',18,C.mid)+'<span class="gen big nx">'+roman(g+1)+'</span>'+(G.drive?'<span class="gtx">'+esc(T('u_driveAt'))+'</span>':'')+'</div>';
  var hkT=hackNext(G); if(hkT&&hkT.k==='drive'&&!hackOn()) o+='<div id="hkneed">'+alertBox('tTech',esc(fill(T('u_hackNeed'),{w:hackWho(hkT)})),true)+btn(esc(T('u_hackStart')),'hack',null,'pri full','tTech')+'</div>';   // v5.09: the player starts the hack
  o+='<div class="lab">'+esc(fill(T('u_step1'),{n:Math.min(s,need),m:need}))+'</div>'+steps(s,need,C.food);
  o+='<div class="lab">'+esc(fill(T('u_step2'),{n:num(Math.min(have,work)),m:num(work)}))+'</div><div class="bar"><u style="width:'+Math.min(100,Math.round(have/work*100))+'%;background:'+C.parts+'"></u></div>';
  if(!ws.length) o+=hint(esc(T('u_noWorks')));
  if(!G.drive){ var w=startDriveWhy(), wc=typeof w==='string'?w:w[0], lbl=wc==='needsettled'?fill(T('u_startMore'),{n:need-s}):T(wc==='ok'?'u_startHold':'u_start');
    if(lvl<K.GEN_LAST) o+=nextHulls(g);
    o+='<div class="prow"><span class="lab">'+esc(T('u_price'))+'</span>'+price(drivePrice(G),G.earth)+'</div>'+holdBtn(esc(lbl),'drive','drive',DRIVE_HOLD,'pri full','tTech',offW(w)) }
  o+=techGains(g,lvl);
  o+=sec(esc(T('u_ringNextH')),esc(fill(T('u_charted'),{n:SECTORS.length})).toUpperCase())+ringRow();
  var lim=sectorLimit(g), beyond=freeWorlds().filter(function(p){ return p.sec>lim }).length;
  if(beyond) o+=hint(esc(fill(T('u_beyond'),{k:beyond,n:lim+1,g:roman(g+1)})));
  // DRIVE
  var d=sec(esc(T('u_hullGen')),roman(g)+' → '+roman(g+1))+'<div class="gains flat">'+
    '<div class="g">'+ic('speed',16,C.ink)+'<span>'+esc(T('u_gEvery'))+'</span><b>'+pctUp(driveSpeed(G),driveSpeed({driveLvl:lvl+1}))+'</b></div>'+
    (can('fuel')?'<div class="g">'+resIc('fuel',16)+'<span>'+esc(T('u_gFuel'))+'</span><b>−'+Math.round((1-Math.sqrt(driveSpeed(G)/driveSpeed({driveLvl:lvl+1})))*100)+'%</b></div>':'')+'</div>';
  d+=sec(esc(fill(T('u_gHulls'),{g:roman(g+1)})))+'<div class="spec"><div class="sh"><span></span><span>'+ic('hold',13,C.mid)+esc(T('u_hold'))+'</span><span>'+ic('speed',13,C.mid)+esc(T('u_speedH'))+'</span><span>'+ic('range',13,C.mid)+esc(T('u_reachH'))+'</span></div>';
  CLASSES.forEach(function(cls,j){ var a=HULLS[currentHull(G,cls)], b=genHull(g+1,j);
    d+='<div class="sr"><span>'+shipIc(cls,30)+'<b>'+esc(T(cls))+'</b></span><span><i>'+num(a.cap)+'</i>'+num(b.cap)+'</span><span>'+pctUp(1,Math.pow(K.GEN_SPEED,b.gen-a.gen))+'</span><span><i>'+(hullRange(a)+1)+'</i>'+esc(fill(T('u_ringN'),{n:hullRange(b)+1}))+'</span></div><div class="sp">'+price(hullCost(b),null,12)+'</div>' });
  d+='</div>';
  d+=sec(esc(T('u_worksParts')),num(Math.min(have,work))+' / '+num(work));
  if(ws.length) d+=ws.map(function(k){ var c=G.colonies[k], p=planet(k), wh=worksHungry(k), r=wh.idle>5?0:c.pop*p.rich*K.REFINE*rateMult(c);
    return '<div class="wkr">'+ic('works',14,C.parts)+'<span>'+esc(pname(k))+' <i>'+resIc('people',11)+num(Math.round(c.pop))+'</i></span><b>'+dec(r)+esc(T('u_perYr'))+'</b></div>' }).join('');
  else d+=hint(esc(T('u_noWorks')));
  var tabs=[['over',T('u_tt_over'),o],['drive',fill(T('u_tt_drive'),{g:roman(g+1)}),d]];
  var bar='<div class="ttabs">'+tabs.map(function(t){ return '<button type="button" data-act="ttab" data-v="'+t[0]+'" class="'+(U.ttab===t[0]?'on':'')+'">'+esc(t[1])+'</button>' }).join('')+'</div>';
  var pans=tabs.map(function(t){ return '<div class="tpan" data-pan="ttab:'+t[0]+'"'+(t[0]===U.ttab?'':' hidden')+'>'+t[2]+'</div>' }).join('');
  return '<div class="side">'+head(esc(T('u_tech').toUpperCase()),'',ic('tTech',18),'tab','tech')+bar+'<div class="tbl">'+pans+'</div></div>' }

/* ---------- Ark: the Night, the capsule rings, the convoy, the verdict ----------
   v5.10 (design/ARK.md 2g): the rules of the hive in the old frame — the hive drawing of design/ark-menu comes next */
function arkDriveTxt(){ if(arkReady(G)) return [fill(T('u_arkReady'),{g:roman(G.arkMark)}),C.food];
  var f=driveForecast(G,G.arkMark);
  if(f.st==='ok') return [fill(T('u_arkBy'),{g:roman(G.arkMark),y:f.y}),!G.night?C.people:(f.y>G.night?C.red:(f.y>G.night-K.NIGHT_NEAR/2?C.people:C.food))];   // v5.41: no date yet — not late
  if(f.st==='settled') return [fill(T('u_arkNeedW'),{g:roman(G.arkMark),n:f.n,r:f.r}),C.red];
  if(f.st==='host') return [fill(T('u_arkNoHost'),{g:roman(G.arkMark),n:K.DRIVE_POP}),C.red];
  return [fill(T('u_arkStall'),{g:roman(G.arkMark)}),C.red] }
/* Nikita, 02.11 (35 presses at the end of run 221175121): every hull on a line, in one press — the same two orders the hull rows give. A hull on an evacuation or a landing finishes first */
function homeList(){ return G.ships.filter(function(s){ return s.mode!=='dead'&&s.mode!=='missing'&&s.mode!=='building'&&!s.reserve&&!s.job&&(s.from||s.pend) }) }
/* the hulls at the pier that are not in the convoy yet */
function pierOut(){ return freeAtPier().filter(function(s){ return !s.reserve&&!s.job }) }
/* v5.10 (design/ARK.md 2g p. 5, drafts design/ark-menu hex-F1/F2/F3 — one window in three states: at rest, the convoy pressed, a ring
   pressed). The hive: a hex is 100 people; ring k of cells is block k (6k cells = 600k pods). A cell is purple when its ring is
   bought, an outline when a person stands there with no pod, dotted when nobody does. Outside, the convoy ring: always 36 cells,
   full by the share of the fleet standing in the convoy. U.arkSel — what is pressed: a ring number, 'c' (the convoy) or nothing. */
var HIVE_D=[[1,0],[0,1],[-1,1],[-1,0],[0,-1],[1,-1]], HIVE_S3=Math.sqrt(3);
function hivePts(cx,cy,r){ var a=[]; for(var i=0;i<6;i++){ var t=Math.PI/3*i; a.push((cx+r*Math.cos(t)).toFixed(1)+','+(cy+r*Math.sin(t)).toFixed(1)) } return a.join(' ') }
function hiveRings(){ var need=1, ab=arkBoard(G); while(arkCaps(need)<ab&&need<12) need++; return Math.max(need,arkPaid(G)+1) }
function hiveSvg(sel){
  var rg=arkRings(G), paid=arkPaid(G), N=hiveRings(), rc=Math.max(6,N+2), r=19*6/rc, cx=262, cy=236, cv=arkConvoy(G);
  var people=Math.ceil(arkBoard(G)/100), k=0, s='<polygon class="hx core" points="'+hivePts(cx,cy,r-1.8)+'"/>', ring, side, j;
  var at=function(q,rr){ return [cx+r*1.5*q,cy+r*HIVE_S3*(rr+q/2)] };
  for(ring=1;ring<=N;ring++){ var q=0, rr=-ring, g='';
    for(side=0;side<6;side++) for(j=0;j<ring;j++,k++){ var xy=at(q,rr), man=k<people;
      var cls=ring<=rg?(man?'on':'on spare'):(ring<=paid?'wait':(typeof sel==='number'&&ring<=sel?'sel':(man?'':'none')));
      g+='<polygon class="hx '+cls+(sel===ring?' rsel':'')+'" points="'+hivePts(xy[0],xy[1],r-1.9)+'"/>'; q+=HIVE_D[side][0]; rr+=HIVE_D[side][1] }
    s+='<g class="hr" data-act="arksel" data-v="'+ring+'">'+g+'</g>' }
  var way=Math.min(cv.cells-cv.lit,cv.all?Math.ceil(cv.cells*cv.way/cv.all):0), per=cv.cells/6, c='', q2=0, r2=-rc;
  for(side=0;side<6;side++){ for(j=0;j<per;j++){ var i=side*per+j, f=j/per*rc, xy2=at(q2+HIVE_D[side][0]*f,r2+HIVE_D[side][1]*f);
      c+='<polygon class="hx cv'+(i<cv.lit?' on':(i<cv.lit+way?' way':''))+'" points="'+hivePts(xy2[0],xy2[1],r-1.9)+'"/>' }
    q2+=HIVE_D[side][0]*rc; r2+=HIVE_D[side][1]*rc }
  s+='<g class="hr'+(sel==='c'?' csel':'')+'" id="cvring" data-act="arksel" data-v="c">'+c+'</g>';
  return '<svg class="hold" viewBox="0 0 524 472" role="img">'+s+'</svg>' }
function hiveLg(cls,key){ return '<span><svg width="16" height="14" viewBox="0 0 16 14"><polygon class="hx '+cls+'" points="'+hivePts(8,7,6.5)+'"/></svg>'+esc(T(key))+'</span>' }
/* v5.41 (Nikita 16–17.11: «Точка невозврата… буквально игроку показать, что дальнейшие действия нельзя отменить»): the door. What
   opening it does, what is ready today (the journal's three checks), and a button held for DOOR_HOLD ms — a press alone does nothing */
var DOOR_HOLD=1800;
function winDoor(){ var r=canDoor(G), last=SECTORS.length-1, L=K.DOOR_DARK, d=last<L.length?L[last]:L[L.length-1];
  var h='<div class="win sm door">'+head(esc(T('u_doorT')),esc(T('u_timePaused')),ic('night',18,C.red),null,'door')+'<div class="bd">';
  if(r!=='ok'){ h+='<div class="big mid">'+esc(T(r==='doorOpen'?'u_doorDone':'u_doorRing'))+'</div>'+hint(esc(fill(T('u_doorPast'),{r:roman(last)})))+'</div></div>'; return h }
  h+='<p>'+esc(fill(T('u_doorB1'),{r:roman(last)}))+'</p><p>'+esc(fill(T('u_doorB2'),{y:G.day+K.DOOR_YEARS,n:K.DOOR_YEARS,r:roman(last),d:d}))+'</p>';
  var A=objectives(G).ark;
  if(A){ var ck=function(ok,name,v){ return '<div class="ock '+(ok?'ok':'no')+'"><i>'+(ok?'✓':'✗')+'</i><b>'+esc(name)+'</b><span>'+esc(v)+'</span></div>' };
    h+=sec(esc(T('u_doorReady')))+ck(A.caps>=A.board&&A.caps>0,T('o_jPods'),fill(T('o_jPodsV'),{n:num(A.caps),k:num(A.board)}))+
       ck(A.convoy,T('o_jConvoy'),fill(T('os_convoy'),{n:A.have,k:A.all}))+
       ck(A.ready,T('o_jArkDrive'),fill(T('o_jArkDriveV'),{g:roman(A.mark),h:roman(A.lvl)})) }
  h+='<p class="doorno">'+esc(T('u_doorB3'))+'</p><button type="button" class="b pri full doorhold hbtn" id="doorhold" data-act="doorhold" data-hold="door" data-keys="off" data-ms="'+DOOR_HOLD+'">'+esc(T('u_doorHold'))+'</button>';
  return h+'</div></div>' }
/* ---------- a button that acts only when held ---------- */
/* v5.41 the door; v5.47 (Nikita 30.11: «also i want hold button for next gen … i could just click a lot and open new gen») the drive
   programme too. <button class="b hbtn" data-hold="key" data-ms="…">: mouse, finger, or Enter / Space on the focused button; letting go early
   (or sliding off) cancels with no effect; data-keys="off" keeps a button to mouse and finger (the door, as before). A button names its time
   (data-ms) and its action (HOLD_ACT[key]) — nothing here knows any window. A refused one (aria-disabled) is an ordinary button and answers at once. The panel may be redrawn
   under the finger (the Tech tab redraws every year): the hold is kept by key, the fill (--p) is set on every frame, the release is heard on
   the document. HOLD_KEY — the key still down: its repeats and its release do nothing else (Space would pause the clock) */
var HOLD=null, HOLD_KEY=null, DRIVE_HOLD=1000;
var HOLD_ACT={
  drive:function(b){ var r=b.getBoundingClientRect(), was=PRESS; PRESS=pressMark({clientX:r.left+r.width/2,clientY:r.top+r.height/2},b); try{ doAct(b.dataset.act,b) } finally{ PRESS=was } },
  leave:function(b){ doAct('leave',b) },
  door:function(){ var r=openDoor(G); act(G,'door',{},r); if(r==='ok'){ U.win=null; SFX.play('crit') } draw() } };
function holdBtn(label,act,key,ms,kind,icon,dis){ return btn(label,act,{hold:key,ms:ms},'hbtn'+(kind?' '+kind:''),icon,dis) }
function holdEl(k){ var e=document.querySelector('[data-hold="'+k+'"]'); return e&&e.getClientRects().length&&e.getAttribute('aria-disabled')!=='true'?e:null }
function holdStart(b,by){ if(HOLD||b.getAttribute('aria-disabled')==='true') return false;
  HOLD={k:b.dataset.hold, ms:+b.dataset.ms, t0:performance.now(), by:by}; SFX.play('click'); return true }
function holdStop(){ if(!HOLD) return; var e=holdEl(HOLD.k); if(e) e.style.removeProperty('--p'); HOLD=null }
function holdTick(){ if(!HOLD) return; var b=holdEl(HOLD.k); if(!b){ HOLD=null; return }
  if(HOLD.by.key&&document.activeElement!==b) b.focus({preventScroll:true});   // a redraw drops the focus
  var p=(performance.now()-HOLD.t0)/HOLD.ms; if(p<1){ b.style.setProperty('--p',p.toFixed(3)); return }
  var k=HOLD.k; HOLD=null; b.style.removeProperty('--p'); HOLD_ACT[k](b) }
document.addEventListener('pointerdown',function(e){ var b=e.target.closest&&e.target.closest('[data-hold]'); if(b&&e.button===0) holdStart(b,{id:e.pointerId}) },true);
['pointerup','pointercancel'].forEach(function(k){ document.addEventListener(k,function(e){ if(HOLD&&HOLD.by.id===e.pointerId) holdStop() },true) });
document.addEventListener('pointermove',function(e){ if(!HOLD||HOLD.by.id!==e.pointerId) return; var b=holdEl(HOLD.k), r=b&&b.getBoundingClientRect();
  if(!r||e.clientX<r.left-8||e.clientX>r.right+8||e.clientY<r.top-8||e.clientY>r.bottom+8) holdStop() },true);
window.addEventListener('blur',function(){ holdStop(); HOLD_KEY=null });
document.addEventListener('contextmenu',function(e){ if(e.target.closest&&e.target.closest('[data-hold]')) e.preventDefault() });   // a long finger press
document.addEventListener('keydown',function(e){ if(e.key!=='Enter'&&e.code!=='Space') return;
  if(HOLD_KEY===e.code){ e.preventDefault(); e.stopPropagation(); return }
  var b=e.target.closest&&e.target.closest('[data-hold]'); if(!b||b.dataset.keys==='off'||e.repeat||!holdStart(b,{key:e.code})) return;
  HOLD_KEY=e.code; e.preventDefault(); e.stopPropagation() },true);
document.addEventListener('keyup',function(e){ if(HOLD_KEY!==e.code) return; HOLD_KEY=null; e.preventDefault(); e.stopPropagation(); if(HOLD&&HOLD.by.key===e.code) holdStop() },true);
function winArk(){
  if(!nightKnown(G)) return '<div class="win sm">'+head(esc(T('u_tabArk').toUpperCase()),esc(T('u_timePaused')),ic('ark',18,C.ark),null,'ark')+'<div class="bd"><div class="big mid">'+ic('night',22,C.mid)+esc(T('u_noDate'))+'</div>'+hint(esc(fill(T('u_noDateHint'),{n:K.NIGHT_TRIGGER_SECTORS,y:K.NIGHT_TRIGGER_YEAR})))+'</div></div>';
  var rg=arkRings(G), paid=arkPaid(G), ad=arkDriveTxt(), cv=arkConvoy(G), ab=arkSouls(G), wk=arkWakeN(G), sel=U.arkSel, card='';
  if(typeof sel==='number'&&sel<=paid) sel=U.arkSel=null;
  var hkA=hackNext(G), hk=(hkA&&hkA.k==='ark'&&!hackOn())?'<div id="hkneed">'+alertBox('ark',esc(fill(T('u_hackNeed'),{w:hackWho(hkA)})),true)+btn(esc(T('u_hackStart')),'hack',null,'pri full','ark')+'</div>':'';   // v5.09
  var big='<div class="ah-big"><div class="wk" id="arkwake"><small>'+esc(T('u_wake'))+'</small><b>'+num(wk)+'</b><i>'+esc(T('u_ifToday'))+'</i></div><div class="sl" id="arksleep"><small>'+esc(T('u_sleepOn'))+'</small><b>'+num(Math.max(0,ab-wk))+'</b><i>&nbsp;</i></div></div>';
  /* v5.31 (Nikita's run 16.11, p.31: «не понимаю в меню ковчега сколько у меня мест есть в капсулах. Хотелось бы знать и сколько людей в сумме
     везде»): pods filled of pods bought (if the Night came today), and everyone alive — on Earth, on hulls, on the worlds. Numbers only */
  var wpop=0, onh=crewOut(G), eh=Math.floor(G.earth.people); for(var wk1 in G.colonies) wpop+=Math.floor(G.colonies[wk1].pop); G.ships.forEach(function(s1){ if(s1.mode!=='dead') onh+=(s1.cargo&&s1.cargo.people)||0 }); onh=Math.floor(onh);
  var cell=function(k,n,id){ return '<div id="'+id+'"><small>'+esc(T(k))+'</small><b>'+num(n)+'</b></div>' };
  var ppl='<div class="ah-ppl" id="arkppl"><div class="ah-line" id="arkpods"><span>'+esc(T('u_podsFilled'))+'</span><b>'+num(arkCapsuled(G))+' / '+num(arkCaps(rg))+'</b></div>'+
    (paid>rg?'<div class="ah-line wt" id="arkpaid"><span>'+esc(T('u_paidWait'))+'</span><b>'+esc(fill(T('u_paidWaitV'),{n:num(arkCaps(paid)-arkCaps(rg))}))+'</b></div>':'')+   // v5.44 (Nikita 19.11: «купил первый уровень ковчега и с меня не сняли ресурсы»): the ring is paid at the press, counted at the hack — said so
    '<div class="ah-line" id="arkall"><span>'+resIc('people',13)+esc(T('u_peopleAll'))+'</span><b style="color:'+C.people+'">'+num(eh+onh+wpop)+'</b></div>'+
    '<div class="ah-3">'+cell('earthNode',eh,'arkhome')+cell('u_tabFleet',onh,'arkhulls')+cell('u_tabWorlds',wpop,'arkworlds')+'</div></div>';
  if(sel==='c'){ var po=can('reserve')?pierOut():[], hl=can('reserve')?homeList():[];
    card='<div class="ah-pick cvp" id="arkcard"><h4>'+esc(T('statConvoy'))+'</h4><div class="ah-line"><span>'+esc(T('u_cvIn'))+'</span><b>'+esc(fill(T('u_cvOf'),{a:cv.have,b:cv.all}))+'</b></div>'+
      '<div class="ah-alt"><span>'+esc(T('u_cvPier'))+'</span><b>'+po.length+'</b>'+(po.length?btn(esc(T('u_cvAdd')),'allpier',null,'sm'):'<span class="nob"></span>')+'</div>'+
      '<div class="ah-alt"><span>'+esc(T('u_cvLines'))+'</span><b>'+hl.length+'</b>'+(hl.length?btn(esc(T(U.homeArm?'u_cvSure':'u_cvCall')),'allhome',null,U.homeArm?'sm red':'sm'):'<span class="nob"></span>')+'</div>'+
      '<div class="ah-alt"><span>'+esc(T('u_cvWay'))+'</span><b>'+cv.way+'</b><span class="nob"></span></div></div>' }
  else if(typeof sel==='number'){ var owed=arkOwed(G,sel), w=arkCheck(G,sel), fc=foodForecast(G,owed.food), fc0=fc?foodForecast(G):null; if(w==='ok') w=shortWhy(owed,G.earth);
    var can1=typeof w!=='string'&&w[0]==='ok';
    card='<div class="ah-pick" id="arkcard"><h4>'+esc(fill(T('u_hiveRing'),{n:roman(sel-1)}))+'</h4><div class="ah-line"><span>'+esc(T('u_price'))+'</span><div class="prow">'+price(owed,G.earth,12)+'</div></div>'+
      '<div class="ah-line"><span>'+esc(T('u_pods'))+'</span><b>+'+num(arkCaps(sel)-arkCaps(paid))+'</b></div>'+
      '<div class="ah-line"><span>'+esc(T('u_hold'))+'</span><div class="prow">'+price(arkHold(sel),null,12)+'</div></div>'+
      '<div class="ah-line" id="arkfed"><span>'+esc(T('u_arkRations'))+'</span><b style="color:'+(fc?(fc0&&fc0.y<=fc.y?C.people:C.red):C.food)+'">'+esc(fc?(fc0?fill(T('u_arkFamine2'),{y:fc.y,z:fc0.y}):fill(T('u_arkFamine'),{y:fc.y})):T('u_arkFed'))+'</b></div>'+   // 2g p. 6: the larder after the purchase, before the press
      btn(esc(fill(T('u_buyLv'),{l:roman(sel-1)})),'arkbuy',{l:sel},can1&&!(fc&&!fc0)?'pri full':'full',null,offW(w))+'</div>' }
  else card='<div class="ah-hint">'+esc(T('u_arkHint1'))+'<br>'+esc(T('u_arkHint2'))+'</div>';
  var stays=rg<1?(paid>0?fill(T('u_vWaitHack'),{l:roman(paid-1)}):T('u_vNoLevel')):(!arkReady(G)?ad[0]:null);
  var mute=!stays&&wk<1 ? T(cv.have<1?'u_vNoConvoy':'u_vNoWake') : null;   // reviewer, 10.11: it sails and nobody wakes — said in the verdict, not in green
  var fate='<div class="ah-fate'+(stays?'':(mute?' warn':' ok'))+(G.night?' lv':'')+'" id="arkfate"><div><b>'+esc(T(stays?(G.night?'u_arkBasicV':'u_arkStays'):'u_arkSails'))+'</b><i>'+(mute?'':ic('drive',13,C.ark)+' ')+esc(stays||mute||(T('u_arkDrive')+' · '+ad[0]))+'</i></div>'+(G.night?leaveRow(!!(stays||mute)):'<span class="lab2">'+esc(T('u_ifToday'))+'</span>')+'</div>';   // v5.48: with the door open the label gives way to the leave controls — the window keeps its height
  var lg='<div class="ah-lg">'+hiveLg('on','u_lgPod')+hiveLg('','u_lgNoPod')+hiveLg('cv on','u_lgConvoy')+hiveLg('cv way','u_lgWay')+'</div>';
  var back='<button type="button" class="pa-back" data-act="topath">‹ '+esc(T('pa_back'))+'</button>';   // the window is reached from the PATH screen: the way back
  return '<div class="win wide">'+head(esc(T('u_tabArk').toUpperCase()),esc(T('u_timePaused')),back+ic('ark',18,C.ark),null,'ark')+'<div class="bd"><div class="ah"><div class="ah-two"><div class="ah-l">'+
    sec(esc(T('u_hiveHead')),esc(T('u_hiveConvoy')))+hiveSvg(sel)+lg+'</div><div class="ah-r">'+hk+big+ppl+card+'</div></div>'+fate+'</div></div></div>' }
/* v5.48 (Nikita 07.12, «when player evacuated all of them before night date he can immediately start stage 2»): the door is open — the run may end now, by the Night's own rules; held, as the door and the drive are */
var LEAVE_HOLD=1000;
function leaveRow(bad){ var r=canLeave(G), n=nightLeft(G), lc=leaveCost(G), lost=lc.people+lc.crews;   // bad: the verdict on the left says the ark stays or nobody wakes — any of its reasons, not the drive alone
  /* v5.51 (Nikita 21.12, «launch in 500 but player could launch early if he want»): the launch is held, any time after the door. Who would stay (colonies, hulls in flight, crews away) is said with the number */
  return '<div class="ah-leave" id="leaverow"><span>'+esc(fill(T('u_leaveIn'),{n:n}))+'</span>'+(lost>0?'<span class="lw" id="leavelost">'+esc(fill(T('u_leaveLose'),{n:num(lost)}))+'</span>':'')+(arkReady(G)&&arkRings(G)>=1?'':'<span class="lw">'+esc(T('u_leaveLoses'))+'</span>')+
    btn(esc(T('u_leave')),'leave',{hold:'leave',ms:LEAVE_HOLD,keys:'off'},'hbtn'+(r==='ok'&&(bad||lost>0)?' red':''),'night',off(r))+'</div>' }

/* ---------- the advisor: worlds only, worst first (Nikita 15.10: «не понимаю, что делать») ----------
   A row says the problem in numbers, what follows, and a button that names the fix; the button opens the world with the
   place of the fix lit (a yellow ring that fades in ~3 s). */
/* v4.50 (Nikita 05.11, «Да»): a mine, farm or well with no line is grey and out of the count while Earth's stock of what it digs lasts
   QUIET_YEARS — at Earth's own burn or at the real fall of the stock, whichever is faster (fuel has no burn of its own: at least QUIET_FUEL).
   The works always count — parts are always short (Claude — awaiting review) */
var QUIET_YEARS=200, QUIET_FUEL=1000;
function quietDep(p,dep){ if(p.kind==='works') return false; var t=trend(dep)||0, nd=G.need||earthNeed(G);   // no trend yet (first years, after a load): Earth's own burn alone
  return G.earth[dep]>=QUIET_YEARS*Math.max(nd[dep]||0,-t,dep==='fuel'?QUIET_FUEL/QUIET_YEARS:0.1) }
function advRows(){ if(!G) return []; var out=[], used=[];   // v4.38: a hull named for one line is not offered to the next
  Object.keys(G.colonies).forEach(function(pid){ var p=planet(pid), c=G.colonies[pid], st=wst(pid), w=pname(pid), dep=p.kind==='works'?'parts':p.dep, going=evacGoing(pid);
    if(going) return;
    if(st==='dead') out.push([C.red,fill(T('u_aDead'),{w:w}),fill(T('u_aDeadC'),{n:num(c.pop)}),pid,T('u_fixEvac'),'evac','evac']);
    else if(st==='cut') out.push([C.red,fill(T('u_aCut'),{w:w}),fill(T('u_aCutC'),{n:num(c.pop)}),pid,T('u_fixSee'),'lift','evac']);
    else if(st==='starve'){ var wh=worksHungry(pid); out.push([C.red,fill(T('u_aStarve'),{w:w,r:T(wh.food<wh.metal?'food':'metal').toLowerCase()}),T('u_aStarveC'),pid,T('u_fixAdd'),'add','forge']) }
    var ll=lastLift(G,pid); if(can('lift')&&ll&&ll.st==='open'&&ll.n<=K.LIFT_WARN) out.push([ll.n<=25?C.red:C.people,fill(T('u_aLift'),{w:w,n:ll.n,y:ll.y}),fill(T('u_aLiftC'),{n:num(c.pop)}),pid,T('u_fixEvac'),'evac','evac']);
    var sy=seamYears(pid); if(sy<SEAM_YEARS&&st!=='dead'&&st!=='cut'&&!c.evacQ) out.push([C.people,fill(T('u_aSeam'),{w:w,n:num(sy)}),T('u_aSeamC'),pid,T('u_fixSee'),'add','seam']);
    if(st==='noline'&&!c.evacQ) out.push([quietDep(p,dep)?C.mid:C.people,fill(T('u_aNoLine'),{w:w}),T('u_aNoLineC'),pid,T('u_fixAdd'),'add','noline']);
    else if(st==='half'&&p.kind==='works'){ var ff=lineFit(G,pid), fh=lineFix(pid,used);   // Nikita, 02.11 (forge-stat): the works say it the moment the line is thin
      out.push([C.people,fill(T('u_aForge'),{w:w,c:dec(ff.carries),n:dec(ff.need)}),fh?fh[0]:T('u_aForgeC'),pid,fh?fh[1]:T('u_fixAdd'),fh?fh[2]:'add','forge']) }
    else if(st==='half'){ var lr=lineRate(G,pid), hp=lineFix(pid,used);
      out.push([C.people,fill(T('u_aHalf'),{w:w,c:dec(lr.carries),m:dec(lr.makes),r:T(dep).toLowerCase()}),hp?hp[0]:fill(T('u_aHalfC'),{n:num(lr.sitting)}),pid,hp?hp[1]:T('u_fixAdd'),hp?hp[2]:'add','line']) }
    else if(st==='ok'&&can('fleet')){ var sp=lineSpare(G,pid), sf=lineFit(G,pid);   // v4.38: a hull too many — last in the list, grey
      if(sp.length&&sf.carries>=sf.need*SPARE_WARN) out.push([C.mid,fill(T('u_aSpare'),{w:w,c:dec(sf.carries),m:dec(sf.need),r:T(dep).toLowerCase()}),sp.length>1?fill(T('u_aSpareN'),{n:sp.length,h:hname(sp[0])}):fill(T('u_aSpareC'),{h:hname(sp[0])}),pid,T('u_fixHull'),'hr:'+sp[0].id,'line']) }
    else if(st==='dry') out.push([C.people,fill(T('u_aDry'),{w:w,n:num(pileLeft(G,pid)),r:T(dep).toLowerCase()}),T('u_aDryC'),pid,T('u_fixSee'),'add','seam']);
    if(can('machines')&&c.kit&&lineHold(G,pid)<c.kit.w) out.push([C.people,fill(T('u_aKit'),{w:w,t:roman(c.kit.tier-1),n:num(c.kit.w),h:num(lineHold(G,pid))}),T('u_aKitC'),pid,T('u_fixOrder'),'ord','line']);
    // v4.46: a thin line already speaks for the machines — one card a world
    if(can('machines')&&kitTier(c)>0&&!kitLive(c)&&st!=='half'&&st!=='starve') out.push([C.people,fill(T('u_aKitFuel'),{w:w}),T('u_aKitFuelC'),pid,T('u_fixSee'),'mach',p.kind==='works'?'forge':'line']);
  });
  var rk=function(r){ return r[0]===C.red?0:r[0]===C.mid?2:1 };
  return out.sort(function(a,b){ return rk(a)-rk(b) }) }
/* v4.38 (Nikita, 19.10, option A): the one fix for a line that falls behind — a free hull, a spare one off another line,
   or the smallest new hull that closes the gap: [what to do, button, focus], or null when the hulls coming close it */
function lineFix(pid,used){ var h=lineHelp(G,pid,{noMove:!can('fleet'),cls:clsSeen,used:used}); if(!h) return null; if(h.sid!=null) used.push(h.sid);
  var d={a:dec(h.add),g:dec(h.gap)}, s=h.sid!=null?shipById(G,h.sid):null;
  if(h.kind==='free'){ d.h=hname(s); return [fill(T('u_aFixFree'),d),T('u_assign'),'free:'+s.id] }
  if(h.kind==='move'){ d.h=hname(s); d.p=pname(h.from); return [fill(T('u_aFixMove'),d),T('u_moveHere'),'other:'+s.id] }
  d.h=T(h.cls)+' '+roman(HULLS[h.hull].gen); return [fill(T('u_aFixBuild'),d),T('u_fixOrder'),can('order')?'oc:'+h.cls:'add'] }
/* Nikita, 02.11 («всё сливается и глазу тяжело»): five kinds, each with its own mark and colour; the worst kind first, a count for each. Red still means urgent, grey means it can wait */
var ADV_T=[{k:'evac',i:'send',c:'#FF2A1A',l:'u_atEvac'},{k:'forge',i:'kit',c:'#FF8A1F',l:'u_atForge'},{k:'noline',i:'takeoff',c:'#FFD23F',l:'u_atNoLine'},{k:'seam',i:'survey',c:'#4FA3FF',l:'u_atSeam'},{k:'line',i:'hold',c:'#B48CFF',l:'u_atLine'}];
/* v5.44 (Nikita 19.11, p.12 and p.15: «игра говорила о том, что происходит у тебя с ресурсами… кредит с дебетом не сходятся»): the press on a tile of the strip —
   where the stock comes from and where it goes, a year, on the average of the years the tile's own trend takes (trendYears, up to 60) — so its NET is the tile's number. Numbers and one-word labels, the largest first;
   what is below the top FLOW_TOP of a side is one row «Other», so the rows add up to the net */
var FLOW_TOP=4;
function flowRows(l,sg,col){ var top=l.slice(0,FLOW_TOP), rest=l.slice(FLOW_TOP).reduce(function(a,r){ return a+r[1] },0);
  return top.map(function(r){ return [r[0],r[1]] }).concat(rest>=0.05?[['other',rest]]:[]).map(function(r){ return '<div class="fr"><span>'+esc(flowLbl(r[0]))+'</span><b style="color:'+col+'">'+sg+dec(r[1])+'</b></div>' }).join('') }
var flowRes='';
function flowLbl(a){ var k='fl_'+a+(a==='own'&&flowRes==='people'?'_people':''); return T(k) }
function popFlow(k){ var f=flowRecent(G,k,trendYears()); flowRes=k;
  var h='<div class="ltrs flw">'+sec(resIc(k,14)+esc(T(k)),(f.n?esc(fill(T('fl_avg'),{n:f.n})):'')+xb('x','pop'));
  if(!f.n) return h+'<div class="fr none">—</div></div>';
  h+=(f.inn.length?'<div class="fh">'+esc(T('fl_in'))+'<b style="color:'+C.food+'">+'+dec(f.sin)+'</b></div>'+flowRows(f.inn,'+',C.food):'')+
     (f.out.length?'<div class="fh">'+esc(T('fl_out'))+'<b style="color:'+C.red+'">−'+dec(f.sout)+'</b></div>'+flowRows(f.out,'−',C.red):'')+
     '<div class="fh net">'+esc(T('fl_net'))+'<b style="color:'+(f.net>=0.05?C.food:(f.net<=-0.05?C.red:C.mid))+'">'+(f.net>=0.05?'+':(f.net<=-0.05?'−':''))+Math.abs(f.net).toFixed(1)+'<small>'+esc(T('u_perYr'))+'</small></b></div></div>';
  return h }
function popAdv(){ var a=advRows(), rk=function(r){ return r[0]===C.red?0:r[0]===C.mid?2:1 };
  if(!a.length) return '<div class="advl"><div class="advc">'+xb('x','pop')+'</div><div class="none">'+esc(T('u_advNone'))+'</div></div>';
  var gs=ADV_T.map(function(t,i){ var rows=a.filter(function(r){ return r[6]===t.k }); var w=rows.reduce(function(m,r){ return Math.min(m,rk(r)) },9), live=rows.filter(function(r){ return r[0]!==C.mid }).length; return {t:t,i:i,rows:rows,w:w,c:w===2?C.mid:t.c,n:live||rows.length} })   // v4.50: a group of grey rows is grey, its count is the top bar's.filter(function(g){ return g.rows.length }).sort(function(x,y){ return x.w-y.w||x.i-y.i });
  return '<div class="advl"><div class="advc">'+gs.map(function(g){ return '<span style="color:'+g.c+'">'+ic(g.t.i,14,g.c)+'<b>'+g.n+'</b></span>' }).join('')+xb('x','pop')+'</div>'+gs.map(function(g){
    return '<div class="advh" style="color:'+g.c+'">'+ic(g.t.i,15,g.c)+'<span>'+esc(T(g.t.l))+'</span><b>'+g.n+'</b></div>'+g.rows.map(function(r){ return '<button type="button" data-t="'+g.t.k+'" data-act="world" data-v="'+r[3]+'" data-f="'+r[5]+'"><i style="background:'+(r[0]===C.mid?C.mid:g.t.c)+'"></i><b'+(r[0]===C.red?' style="color:'+C.red+'"':(r[0]===C.mid?' style="color:'+C.mid+'"':''))+'>'+esc(r[1])+'</b><span>'+esc(r[2])+'</span><em>'+esc(r[4])+' →</em></button>' }).join('') }).join('')+'</div>' }
function popMenu(){
  return '<div class="menu"><button type="button" data-act="sfx">'+ic('speed',15)+esc(T('u_mSound'))+' <b>'+esc(T(SFX.isOn()?'u_on':'u_off'))+'</b></button>'+
    (MUS.has()?'<button type="button" data-act="mus">'+ic('speed',15)+esc(T('u_mMusic'))+' <b>'+esc(T(MUS.isOn()?'u_on':'u_off'))+'</b></button><div class="mcred">'+esc(T('u_musCredit'))+'</div>':'')+
    '<button type="button" data-act="uisize">'+ic('tWorlds',15)+esc(T('u_mSize'))+' <b>'+Math.round(uiScale()*100)+'%</b></button>'+
    '<button type="button" data-act="help">'+ic('peopleA',15)+esc(T('u_mHelp'))+' <b>'+esc(T(U.tut.help?'u_on':'u_off'))+'</b></button>'+
    (U.tut.help?'<button type="button" data-act="alexsw">'+ic('peopleA',15)+esc(T('u_mAlex'))+' <b>'+esc(T(AX.on?'u_on':'u_off'))+'</b></button>'+(AX.on?'<button type="button" data-act="pop" data-v="alexsaid">'+ic('peopleA',15)+esc(T('u_mAlexSaid'))+'</button>':''):'')+'<hr>'+
    '<button type="button" data-act="save">'+ic('unloading',15)+esc(T('u_mSave'))+'</button><button type="button" data-act="load">'+ic('loading',15)+esc(T('u_mLoad'))+'</button>'+
    '<button type="button" data-act="export">'+ic('unloading',15)+esc(T('u_mExport'))+'</button>'+
    (textsVisible()?'<button type="button" data-act="texts">'+ic('loading',15)+esc(T('textsReload'))+'</button>':'')+'<hr>'+
    '<div class="seedrow">'+esc(T('seed'))+' <input id="seedin" value="'+G.seed+'"></div><button type="button" data-act="new">'+ic('free',15)+esc(T('newGame'))+'</button></div>' }

/* ---------- the main menu (work/menu.js, v4.40): in front of a new run whose clock stands; its terminal tells the start ---------- */
/* v5.05 (Nikita 06.11: «удали смену языка в игре, пусть интерфейс будет только на английском»): the game speaks English only — no language
   item in the menu or in ≡, a save in Russian loads in English. The RU column stays in the sheet and the build; nothing in the game switches to it */
function menuLang(){ return 'en' }
function menuOpen(){ U.menu=true; draw();
  LBMENU.open({T:function(k,p){ return T(k,p) }, v:VERSION.v, lang:function(){ return U.lang },
    save:function(){ return U.saveDay!==null&&U.saveDay!==undefined?{y:U.saveDay,w:U.saveWorlds||0}:null },
    sound:function(){ return SFX.isOn() }, setSound:function(on){ SFX.set(on) },
    size:function(){ return uiScale() }, sizeNext:function(){ return uiScaleNext() },
    cont:function(){ U.langPicked=true; if(loadAuto()) return true; U.langPicked=false; return T('mn_contFail') },
    load:function(){ el('loadin').click() },
    pressNew:function(){ clockOn('new') },
    newRun:function(){ U.langPicked=true; act(G,'menu',{go:'new'}) },
    test:function(){ U.langPicked=true; clockOn('test'); tutMute(); act(G,'menu',{go:'test'}); if(window.LBdebug) window.LBdebug.on(true) },   // v4.43 (Nikita, 25.10): Test play opens the debug panel (web/debug.js)
    closed:function(){ U.menu=false; draw() }}) }

/* ---------- save and load: a file, and the last autosave in this browser ---------- */
var SAVE_KEY='lb.save';
function dump(){ return JSON.stringify({v:1,G:G,SECTORS:SECTORS,PLANETS:PLANETS,HULLS:HULLS,U:{hist:U.hist,voiceSeq:U.voiceSeq,voy:U.voy,capt:U.capt,founded:U.founded,speed:U.speed,lang:U.lang,tut:tutSave()}},
  function(k,v){ if(k==='rnd') return undefined; if(v===Infinity) return '__inf'; if(v===-Infinity) return '__-inf'; return v }) }
function undump(t){ var o=JSON.parse(t,function(k,v){ return v==='__inf'?Infinity:(v==='__-inf'?-Infinity:v) });
  if(!o||!o.G||!o.SECTORS) throw new Error('not a save');
  SECTORS.length=0; o.SECTORS.forEach(function(x){ SECTORS.push(x) }); PLANETS.length=0; o.PLANETS.forEach(function(x){ PLANETS.push(x) }); HULLS.length=0; o.HULLS.forEach(function(x){ HULLS.push(x) });
  G=o.G; arkFix(G); if(G.drive) G.drive=1;   // v5.44: an older save holds the works world's id here — the programme goes on, it just belongs to nobody now
  G.rnd=mulberry32((G.seed^0x51ED27)+G.day*131);   // the dice after a load are not the original ones
  if(!G.clock){ clockOn('save'); G.clock.year=G.day }   // a save from before v4.46: the clock counts from the load
  U.gifts=[]; U.giftBusy=0;
  var u=o.U||{}; ['hist','voiceSeq','voy','capt','founded','speed'].forEach(function(k){ if(u[k]!==undefined) U[k]=u[k] }); if(SPEEDS.indexOf(U.speed)<0) U.speed=4;   // a save from before v4.42 may hold 10×
  tutLoad(u.tut);
  U.win=null; U.tab=null; U.pop=null; U.notes=[]; U.paused=true; U.acc=0; U.gk=G; U.noFreeAt=SECTORS.length; U.ringNoted=undefined; U.foodWarnAt=null; U.worksSeen=true; U.who={}; U.focusK=null; U.scrapArm=null; U.ordSel={}; lineWhy={}; U.langPicked=true; HTMLCACHE={};
  CFIT=true; CFITK=''; P3N=-1; window.LN=G; draw() }
function autosave(){ try{ localStorage.setItem(SAVE_KEY,dump()) }catch(e){} }
function loadAuto(){ var t0=null; try{ t0=localStorage.getItem(SAVE_KEY) }catch(e){} if(!t0) return false;
  try{ undump(t0); say('ok_loadgame',{y:G.day}); return true }catch(e){ say('loadfail'); return false } }
function saveFile(){ var data=dump(), name='last-berth-'+G.seed+'-y'+G.day+'.json';
  try{ var b=new Blob([data],{type:'application/json'}), u=URL.createObjectURL(b), a=document.createElement('a'); a.href=u; a.download=name; document.body.appendChild(a); a.click(); setTimeout(function(){ document.body.removeChild(a); URL.revokeObjectURL(u) },500); say('ok_savegame') }catch(e){ say('savefail') } }
el('loadin').addEventListener('change',function(){ var f=this.files&&this.files[0]; if(!f) return; var r=new FileReader();
  r.onload=function(){ var fromMenu=U.menu; if(fromMenu) U.langPicked=true;
    try{ undump(String(r.result)); say('ok_loadgame',{y:G.day}); if(fromMenu) LBMENU.fadeOut() }catch(e){ if(fromMenu){ U.langPicked=false; LBMENU.note(whyText('loadfail')) } say('loadfail') } }; r.readAsText(f); this.value='' });

/* ---------- run log ---------- */
function showLog(){ act(G,'export',{}); el('logtxt').value=exportLog(G); el('loghead').textContent=T('runLog'); el('b-savelog').textContent=T('saveBtn'); el('b-copylog').textContent=T('copyBtn'); el('b-closelog').textContent=T('closeBtn'); el('logbox').hidden=false; el('logtxt').focus(); el('logtxt').select() }
/* v4.11 (Nikita, 28.09: 'экспорт JSON-файла'): the page asks the viewer to save the file; where the runtime is absent it falls back to a blob link */
function saveLog(){ var data=exportLog(G), name='last-berth-'+G.seed+'-'+G.day+'.json';
  var api=(window.claude&&window.claude.use)?window.claude.use('downloads'):Promise.resolve(null);
  api.then(function(dl){
    if(dl&&dl.save){ return dl.save({filename:name,data:data}).then(function(){ say('saved') },function(e){ if(!(e&&e.code==='declined')) say('savefail') }) }
    try{ var b=new Blob([data],{type:'application/json'}), u=URL.createObjectURL(b), a=document.createElement('a'); a.href=u; a.download=name; document.body.appendChild(a); a.click(); setTimeout(function(){ document.body.removeChild(a); URL.revokeObjectURL(u) },500); say('saved') }catch(e){ say('savefail') } }) }
function copyLog(){ var ta=el('logtxt'); ta.focus(); ta.select(); var done=false;
  try{ if(navigator.clipboard&&navigator.clipboard.writeText){ navigator.clipboard.writeText(ta.value).then(function(){ say('copied') },function(){ say('copyfail') }); done=true } }catch(e){}
  if(!done){ try{ done=document.execCommand('copy') }catch(e){} say(done?'copied':'copyfail') } }

/* v4.50 (Nikita 05.11: «пропуск целиком, нельзя проматывать время, можно только его скорость менять»): Skip is gone — the clock has only its speeds */

/* ---------- presses ---------- */
/* v4.35 (reviewer): setLine puts the hull on the line and then sails it — no fuel or crew keeps her at the pier on the line, which is not a refusal */
var lineWhy={};
function lineRes(res,sid,pid){ var s=shipById(G,sid); if((res==='fuel'||res==='crew')&&s&&s.from===pid){ lineWhy[sid]=res; return 'ok' } delete lineWhy[sid]; return res }
function lineWait(sid){ return lineWhy[sid]?whyText(lineWhy[sid]):'' }
function resLeft(sid){ toast(esc(fill(T('u_resLeft'),{n:sid})),'warn',6000,false) }
function doAct(a,b){
  var d=b.dataset, res=null, okc=null, okp=null, v=d.v, gifted=false;
  var cvp=(a==='assign'||a==='move'||a==='order')?d.p:(a==='pickgo'?v.split(':')[2]:null), cv0=cvp?lineCovered(cvp):null;   // v5.47: was the line short before this order
  if(a!=='allhome') U.homeArm=false;
  if(a==='whelp'){ U.help=U.help===v?null:v; SFX.play('tab') }
  else if(a==='x'){ U.scrapArm=null; U.help=null; if(v==='pop') U.pop=null; else if(v==='tab'){ U.tab=null; U.pop=null } else { U.win=null; U.pop=null } SFX.play('tab') }
  else if(a==='tab'){ AX.winN=(AX.winN||0)+1; goalPress('tab',v); if(v==='path') goalPress('tab','ark'); U.pop=null; U.scrapArm=null; U.help=null; if(v==='worlds'||v==='tech'||v==='fleet'){ U.tab=U.tab===v?null:v; U.win=null; if(v==='tech') U.ttab='over' } else U.win=U.win===v?null:v; SFX.play('tab') }
  else if(a==='toship'){ G.pathShipRead=1; U.win='ark'; SFX.play('tab') }
  else if(a==='topath'){ U.win='path'; SFX.play('tab') }
  else if(a==='totech'){ U.win=null; U.tab='tech'; U.ttab='over'; U.paused=true;   // as a note's way to a side tab: the clock stays stopped
    U.focus=v==='ring'?'#side [data-act="survey"]':(hackWait(G,'drive')?'#side #hkneed':(G.drive?'#side .gnow':'#side [data-act="drive"]')); SFX.play('tab') }
  else if(a==='world'){ openWorld(v,d.f) }
  else if(a==='step'){ var O=stepOrder(U.win), i=O.indexOf(U.win); if(O.length) U.win=O[(i+(+v)+O.length)%O.length]; U.scrapArm=null }
  else if(a==='pop'){ U.pop=(U.pop===v||!v)?null:v; U.scrapArm=null }
  else if(a==='spd'){ if(v==='0') pauseToggle(); else { U.speed=+v; runClock(); act(G,'speed',{x:U.speed}) } }
  else if(a==='goal'){ objGo(+v) }   // v5.21: the journal's «Show» — the world, the tab or the window the objective is done in
  else if(a==='feedhelp'){ U.feedHelp=!U.feedHelp }
  else if(a==='hack'){ U.hackGo=true }   // v5.09: the player starts the hack; hackCheck opens it on the next frame
  else if(a==='zoom'){ if(v==='fit'){ CFIT=true; CFITK='' } else camZoom(v==='in'?0.75:1.35) }
  else if(a==='addtab') U.addTab=v;
  else if(a==='filter') U.filter=v;
  else if(a==='who') U.who[d.p]=+d.s;
  else if(a==='assign'){ var wr=(shipById(G,+d.s)||{}).reserve; res=setLine(G,+d.s,d.p,'earth'); act(G,'line',{p:d.p,hull:+d.s},res); okc='ok_assign'; okp={n:+d.s,p:pname(d.p)}; res=lineRes(res,+d.s,d.p); if(res==='ok'&&lineWait(+d.s)){ okc='ok_assignWait'; okp.w=lineWait(+d.s) } if(wr&&res==='ok') resLeft(+d.s) }
  else if(a==='move'){ res=moveLine(G,+d.s,d.p); act(G,'move',{p:d.p,hull:+d.s},res); okc='ok_assign'; okp={n:+d.s,p:pname(d.p)}; if(res==='queued'){ res='ok'; okc='ok_moveDock' } }
  else if(a==='unroute'){ res=clearLine(G,+d.s); act(G,'release',{hull:+d.s},res); okc='ok_release' }
  else if(a==='pick'){ U.pop='pick:'+v }
  else if(a==='pickgo'){ var pk=v.split(':'), sid=+pk[1], pid=pk[2]; U.pop=null;
    if(pk[0]==='move'){ res=moveLine(G,sid,pid); act(G,'move',{p:pid,hull:sid},res); okc='ok_assign'; okp={n:sid,p:pname(pid)}; if(res==='queued'){ res='ok'; okc='ok_moveDock' } }
    else { var wr2=(shipById(G,sid)||{}).reserve; res=setLine(G,sid,pid,'earth'); act(G,'line',{p:pid,hull:sid},res); okc='ok_assign'; okp={n:sid,p:pname(pid)}; res=lineRes(res,sid,pid); if(res==='ok'&&lineWait(sid)){ okc='ok_assignWait'; okp.w=lineWait(sid) } if(wr2&&res==='ok') resLeft(sid) } }
  else if(a==='order'){ var ohi=d.h!==undefined?+d.h:null; res=orderFor(G,d.p,d.c,ohi); act(G,'order',{p:d.p,c:d.c,h:ohi},res); if(res==='ok'){ var oh=HULLS[ohi!==null?ohi:currentHull(G,d.c)]; okc='ok_order'; okp={p:pname(d.p),c:hullName(oh),y:oh.days} } }
  else if(a==='hubbuild'){ var hc0=onLine(G,d.p).length; res=buildHub(G,d.p); act(G,'hub',{p:d.p},res); okc='ok_hub'; okp={p:pname(d.p)};
    if(res==='ok'){ var hd=hc0-onLine(G,d.p).length; if(hd>0){ okc='ok_hubDrop'; okp.n=hd } }
    else if(res==='metal'||res==='parts'){ var hw=shortWhy(hubCost(G),G.earth); say(hw[0],hw[1]); draw(); return }
    else if(res==='hubCap'){ say('hubCap',hubCapP()); draw(); return } }
  else if(a==='wtab'){ U.wtab=v; draw(); return }
  else if(a==='ttab'){ U.ttab=v; draw(); return }
  else if(a==='hubraze'){ res=razeHub(G,d.p); act(G,'hubRaze',{p:d.p},res); okc='ok_hubRaze'; okp={p:pname(d.p)} }
  else if(a==='via'){ var vc0=onLine(G,d.p).length; res=setVia(G,d.p,v); act(G,'via',{p:d.p,h:v},res); okc='ok_via'; okp={p:pname(d.p),h:v==='earth'?T('u_viaEarth'):pname(v)};
    if(res==='ok'){ var vd=vc0-onLine(G,d.p).length; if(vd>0){ okc='ok_viaDrop'; okp.n=vd } } }
  else if(a==='build'){ var bh=HULLS[+d.h]; res=buildShip(G,+d.h); act(G,'build',{hull:bh.key,gen:bh.gen},res); okc='ok_build'; okp={n:G.nextShip-1,h:hullName(bh),y:bh.days} }
  else if(a==='drivehelp'){ U.driveHelp=!driveHelpOn(); try{ localStorage.setItem('lb.driveHelp',U.driveHelp?'1':'0') }catch(e){} }
  else if(a==='allhome'){ if(!U.homeArm) U.homeArm=true; else { U.homeArm=false; var hl=homeList(); hl.forEach(function(s){ res=setReserve(G,s.id,true); act(G,'reserve',{hull:s.id,on:true},res) }); okc='ok_allhome'; okp={n:hl.length} } }
  else if(a==='arksel'){ var av=v==='c'?'c':Math.max(+v,arkPaid(G)+1); U.arkSel=U.arkSel===av?null:av }
  else if(a==='allpier'){ var pl=pierOut(); pl.forEach(function(s){ res=setReserve(G,s.id,true); act(G,'reserve',{hull:s.id,on:true},res) }); res='ok'; okc='ok_allpier'; okp={n:pl.length} }
  else if(a==='reserve'){ var ron=d.on==='1'; res=setReserve(G,+d.s,ron); act(G,'reserve',{hull:+d.s,on:ron},res); okc=ron?'ok_reserve':'ok_unreserve'; okp={n:+d.s} }
  else if(a==='scrap'){ var sid2=+d.s; if(U.scrapArm!==sid2){ U.scrapArm=sid2 } else { U.scrapArm=null; res=scrap(G,sid2); act(G,'scrap',{hull:sid2},res); okc='ok_scrap' } }
  else if(a==='evacq'){ res=queueEvac(G,d.p); act(G,'evacQueue',{p:d.p},res); okc='ok_evacQ'; okp={p:pname(d.p)} }   // v5.34
  else if(a==='evacunq'){ res=unqueueEvac(G,d.p); act(G,'evacUnqueue',{p:d.p},res); okc='ok_evacUnq'; okp={p:pname(d.p)} }
  else if(a==='evac'){ var ep=d.p, ec=pickCourier(ep), ecol=G.colonies[ep];
    if(!ec){ say('evacNoCourier',{p:pname(ep),w:evacW(ep)}); act(G,'evacuate',{p:ep},'evacNoHull'); draw(); return }
    res=abandon(G,ec.id,ep); act(G,'evacuate',{p:ep,hull:ec.id},res);
    if(res==='ok'&&ecol&&ec.cap<Math.floor(ecol.pop)){ okc='ok_evac_short'; okp={n:hullName(HULLS[ec.hull]),p:pname(ep),c:ec.cap,l:Math.floor(ecol.pop)-ec.cap} } else { okc='ok_evac'; okp={p:pname(ep)} } }
  else if(a==='kit'){ var kct=kitCost(G.colonies[d.p]||{}).tier; res=orderKit(G,d.p); act(G,'kit',{p:d.p,t:kct},res); okc='ok_kit'; okp={p:pname(d.p),t:roman(kct-1)} }
  else if(a==='ordtake'){ var oi=+d.i, oo=G.orders&&G.orders.offer&&G.orders.offer[oi]; res=orderTake(G,oi); act(G,'orderTake',{i:oi,k:oo&&oo.k},res); okc='ok_orderTake'; okp={t:oo?ordText(oo):''} }   // v5.37
  else if(a==='hubfound'){ var hp=d.p, hs2=shipById(G,U.who[hp]); res=hs2?hubFound(G,hs2.id,hp):'nofree'; act(G,'hubFound',{p:hp,hull:hs2&&hs2.id},res); okc='ok_hubFound'; okp={p:pname(hp)} }   // v5.35 (p.21)
  else if(a==='send'&&IM.beat===1&&!imOkFarm(d.p)){ toast(esc(T('im_toastFarm')),'warn',3500,false) }   // v5.50: beat 1 sends the only hull to a farm
  else if(a==='send'){ var sp=d.p, ss=shipById(G,U.who[sp]); if(!ss){ res='nofree' } else { var np=foundParty(G,ss,sp), wasRes=ss.reserve; res=colonize(G,ss.id,sp,np,0); if(res==='ok'&&wasRes){ setReserve(G,ss.id,false); resLeft(ss.id) } act(G,'colonize',{p:sp,hull:ss.id,people:np},res); okc='ok_found'; okp={p:pname(sp),n:np} } }
  else if(a==='drive'){ res=startDrive(G); act(G,'drive',{mark:(G.driveLvl||0)+1},res); okc='ok_drive'; okp={} }
  else if(a==='survey'){ goalPress('ring'); var nsec=secName(SECTORS.length), seq0=G.logSeq||0; res=survey(G); act(G,'survey',{sector:SECTORS.length},res); okc='ok_survey'; okp={s:nsec};
    gifted=res==='ok'&&G.log.some(function(e){ return e.seq>seq0&&e.code==='gift_ring' }) }
  else if(a==='foundry'){ var fc=foundryCost(G); res=buildFoundry(G); act(G,'foundry',{},res); okc='ok_foundry'; okp={l:roman(foundryOf(G).lvl-1),m:num(fc||0)};   // v5.48
    if(res==='metal'){ var fw=shortWhy({metal:fc},G.earth); say(fw[0],fw[1]); draw(); return } }
  else if(a==='foundryset'){ var fon=v==='1'; setFoundry(G,fon); act(G,'foundry_on',{on:fon}); res='ok'; okc=fon?'ok_foundry_on':'ok_foundry_off'; okp={} }
  else if(a==='leave'){ res=leaveNow(G); act(G,'leave',{},res); if(res==='ok'){ U.win=null; U.pop=null; U.help=null; SFX.play('crit'); draw(); return } }
  else if(a==='exget') U.exGet=v;
  else if(a==='expay') U.exPay=v;
  else if(a==='exn') U.exN=+v;
  else if(a==='exgo'){ var xn=+d.n; res=exchange(G,d.r,d.a,d.b,xn); act(G,'exchange',{r:d.r,n:xn,a:d.a,b:d.b},res); okc='ok_ex'; okp={n:num(xn),r:T(d.r)};
    if(res===d.a||res===d.b){ var xw=shortWhy(exchangeCost(G,d.r,d.a,d.b,xn),G.earth); say(xw[0],xw[1]); draw(); return } }
  else if(a==='arkbuy'){ res=arkBuy(G,+d.l); act(G,'arkbuy',{l:+d.l},res); okc=(res==='ok'&&hackWait(G,'ark'))?'ok_arkbuyH':'ok_arkbuy'; okp={n:roman(+d.l-1)}; if(res==='ok') U.arkSel=null; if(res==='metal'||res==='parts'||res==='food'||res==='fuel'){ var sw=shortWhy(arkOwed(G,+d.l),G.earth); say(sw[0],sw[1]); draw(); return } }
  else if(a==='search'){ var m=shipById(G,+d.m), hs=m?bestSearch(m):null; res=hs?search(G,hs.id,+d.m):'nofree'; act(G,'search',{m:+d.m},res); okc='ok_search'; okp={n:+d.m} }
  else if(a==='nightok'){ G.nightSeen=true }
  else if(a==='noteok') U.notes.shift();
  else if(a==='gotech'){ goalPress('tab','tech'); noteClear(); U.win=null; U.pop=null; U.help=null; U.tab='tech'; U.ttab='over'; U.paused=true; SFX.play('tab') }   // v5.47: from the refusal plate; pinned like notego
  else if(a==='gosurvey'){ noteClear(); U.win=null; U.pop=null; U.help=null; U.tab='tech'; U.ttab='over'; U.focus='#side [data-act="survey"]'; SFX.play('tab') }   // v5.47: to the survey the drive waits for, lit
  else if(a==='notego'){ U.notes.shift(); if(v==='ark'){ U.tab=null; U.win='ark' } else { U.win=null; U.tab=v||null; if(U.tab) U.paused=true } }   // v4.50 (Claude's playtest 04.11): a side tab does not hold the clock — the note's way there pins the pause (~80 years lost at 4×). The ark is a window, not a tab: it holds the clock itself
  else if(a==='ordgen'){ var og=v.split(':'); U.ordSel=U.ordSel||{}; U.ordSel[og[0]]=+og[1] }
  else if(a==='export'){ U.pop=null; showLog(); draw(); return }
  else if(a==='savelog'){ saveLog(); return }
  else if(a==='copylog'){ copyLog(); return }
  else if(a==='closelog'){ el('logbox').hidden=true }
  else if(a==='sfx'){ SFX.set(!SFX.isOn()); if(SFX.isOn()) SFX.play('ok') }
  else if(a==='mus'){ MUS.set(!MUS.isOn()) }
  else if(a==='doorwin'){ U.win='door'; U.tab=null; U.pop=null; SFX.play('tab') }
  else if(a==='uisize'){ uiScaleNext() }   // v5.03: the desk's size; the ≡ list stays open, its number follows
  else if(a==='help'){ if(U.tut.help) tutOff(); else tutOn() }
  else if(a==='alexreplay'){ alexReplay() }
  else if(a==='alexsw'){ AX.on=!AX.on; if(!AX.on) alexHide() }
  else if(a==='save'){ U.pop=null; autosave(); saveFile() }
  else if(a==='load'){ U.pop=null; el('loadin').click() }
  else if(a==='loadauto'){ loadAuto(); return }
  else if(a==='texts'){ reloadTexts(); return }
  else if(a==='new'){ var sv=el('seedin'); start(sv?(parseInt(sv.value,10)||0):0); clockOn('new'); return }
  if(res==='range'){ var rp=d.p, rs=null, rh=null;   // nodes-1.01: 'range' from lineOk may be the courier limit or a hub — say which
    if(a==='pickgo'){ var pk2=v.split(':'); rp=pk2[2]; rs=shipById(G,+pk2[1]) } else if(a==='order') rh={hull:d.h!==undefined?+d.h:currentHull(G,d.c)}; else if(d.s) rs=shipById(G,+d.s);
    var rr=(rs||rh)&&rp?lineRefuse(G,rs||rh,rp):'range'; if(rr!=='ok') res=rr }
  /* v5.47: the order took the line from short to covered — the answer says so, with a good sound, and the bar flashes once. A hull kept at
     the pier (ok_assignWait) keeps its own words: she is not carrying yet */
  if(cv0===false&&(res==='ok'||res==='queued')&&okc!=='ok_assignWait'&&lineCovered(cvp)===true){
    var cn=lineCovered(cvp,true), cp={p:pname(cvp)}; if(a==='order'&&okp){ cp.c=okp.c; cp.y=okp.y }
    U.flash={p:cvp,t:Date.now()}; say(cn?'ok_covered':(a==='order'?'ok_coveredOrder':'ok_coveredSoon'),cp,'evgood') }
  else if(res&&!gifted) say(res==='ok'?(okc||'ok'):(res==='queued'?'queued':res), res==='ok'?okp:lineWhyP(res));
  tutAct(a,v,res); draw() }
document.addEventListener('click',function(ev){
  if(MAPDRAGGED){ MAPDRAGGED=false; return }
  var t=ev.target; if(!t.closest) return;
  var was=PRESS; if(!was) PRESS=pressMark(ev,t);   // a click made by a click (a save's link) keeps the player's press
  try{ pressed(ev,t) } finally{ PRESS=was } });
function pressed(ev,t){
  var hitb=t.closest('button,[data-act],#map .wd');
  if(hitb&&hitb.getAttribute('aria-disabled')==='true'){
    var wp=null; try{ wp=hitb.dataset.whyp?JSON.parse(hitb.dataset.whyp):null }catch(e){}
    pressFx(ev.clientX,ev.clientY,'bad'); say(hitb.dataset.why||'off',wp); if(!hitb.closest('#exblk')) exHint(hitb.dataset.why,wp); hitb.classList.remove('shake'); void hitb.offsetWidth; hitb.classList.add('shake'); return }
  if(hitb&&hitb.dataset.hold) return;   // v5.47: acts by being held (holdTick), a click alone does nothing
  if(hitb&&hitb.tagName==='BUTTON'){ if(!hitb.classList.contains('tab')) SFX.play('click'); pressFx(ev.clientX,ev.clientY) }
  var lb=t.closest('[data-lang]');
  if(lb){ U.lang='en'; U.langPicked=true; draw(); return }   // v5.05: English only — the start window has one button
  var g=t.closest('#map .wd[data-p]'); if(g){ try{ window.getSelection().removeAllRanges() }catch(e){} openWorld(g.dataset.p); SFX.play('click'); tutAct('world',g.dataset.p); draw(); return }
  var b=t.closest('[data-act]');
  if(b&&b.dataset.act!=='pop'&&U.pop&&!b.closest('#pop')&&b.dataset.act!=='tab'&&b.dataset.act!=='world'){ U.pop=null }
  if(!b){
    if(U.pop&&!t.closest('#pop .advl,#pop .menu,#pop .pick,#pop .flw,#pop .nightc')){ U.pop=null; U.scrapArm=null; draw(); return }
    if(t.id==='ovl'&&winLight()){ U.win=null; U.scrapArm=null; draw(); return }
    if(U.scrapArm&&!t.closest('.pc')){ U.scrapArm=null; draw() }
    return }
  doAct(b.dataset.act,b) }
document.addEventListener('keydown',function(e){
  if(!G||e.target.tagName==='INPUT') return;
  if(tutKey(e)) return;
  var k=bigKind();
  if(k==='note'&&e.key==='Enter'){ e.preventDefault(); U.notes.shift(); draw(); return }
  if(k) return;
  if(e.key==='Escape'){ if(U.pop) U.pop=null; else if(U.help) U.help=null; else if(U.win) U.win=null; else if(U.tab) U.tab=null; draw(); return }
  if(U.win&&planet(U.win)&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){ var O=stepOrder(U.win), i=O.indexOf(U.win); U.win=O[(i+(e.key==='ArrowLeft'?-1:1)+O.length)%O.length]; draw(); return }
  if(e.code==='Space'){ e.preventDefault(); pauseToggle(); draw() }
  var sp={'1':1,'2':2,'3':4}[e.key]; if(sp){ U.speed=sp; runClock(); draw() } });
document.addEventListener('mouseover',function(e){ var g=e.target.closest&&e.target.closest('#map .wd[data-p]'); drawTip(g) });

/* ---------- the map turns, moves and zooms (v5.05): drag = turn, right drag / shift / two fingers = move, wheel / pinch = zoom ----------
   No setPointerCapture: capturing on the <svg> retargets the following click to the <svg> itself and worlds stop being clickable
   (Nikita, 22.09: «не могу играть»). Move and up live on window, so a drag that leaves the map ends cleanly; a drag is not a click (MAPDRAGGED). */
(function(){
  var m=el('map'), P={}, drag=null, pinch=null;
  function moved(){ M3D.moved=true }   // v5.08: the SVG and the cut-outs follow the camera once a frame, not on every pointer move (120 a second on a tablet)
  m.addEventListener('contextmenu',function(e){ e.preventDefault() });
  m.addEventListener('wheel',function(e){ e.preventDefault(); camZoom(e.deltaY>0?1.12:0.89); moved() },{passive:false});
  m.addEventListener('pointerdown',function(e){ P[e.pointerId]={x:e.clientX,y:e.clientY}; if(!drag) MAPDRAGGED=false; if(!drag) drag={x0:e.clientX,y0:e.clientY,moved:false,pan:e.button===2||e.shiftKey}; pinch=null });
  window.addEventListener('pointermove',function(e){ var p=P[e.pointerId]; if(!p||!drag) return; var z=appZoom(), dx=(e.clientX-p.x)/z, dy=(e.clientY-p.y)/z; p.x=e.clientX; p.y=e.clientY;
    if(!drag.moved){ if(Math.abs(e.clientX-drag.x0)+Math.abs(e.clientY-drag.y0)<5) return; drag.moved=true; m.classList.add('drag') }
    var ids=Object.keys(P);
    if(ids.length>=2){ var a=P[ids[0]], b=P[ids[1]], d=Math.hypot(a.x-b.x,a.y-b.y)||1; if(pinch) camZoom(pinch/d); pinch=d; camPan(dx/2,dy/2) }
    else if(drag.pan) camPan(dx,dy); else camTurn(dx,dy);
    moved() });
  function end(e){ if(!P[e.pointerId]) return; delete P[e.pointerId]; pinch=null; if(Object.keys(P).length) return;
    if(drag&&drag.moved) MAPDRAGGED=true; drag=null; m.classList.remove('drag') }
  window.addEventListener('pointerup',end); window.addEventListener('pointercancel',end);
})();
/* desktop first (Nikita 16.10): below 1180×700 the whole desk is scaled down, nothing reflows.
   v5.03 (Nikita 06.11: «если монитор большой, всё крошечное»): it also grows — the desk is drawn as if the screen were 1440×860
   (1.26× on 1920×1080, 1.67× on 2560×1440), never below 1× on a screen that fits 1180×700; the player's size from the menu
   (UI_STEPS, lb.uiScale) multiplies that, and the desk is never narrower than 1180×700 of its own pixels.
   --ah is the desk's own height: 100vh inside a scaled desk is the screen's, not the desk's */
var UI_STEPS=[0.8,0.9,1,1.15,1.3,1.5];
function uiScale(){ if(U.uiScale===undefined){ U.uiScale=1; try{ var v=+localStorage.getItem('lb.uiScale'); if(UI_STEPS.indexOf(v)>=0) U.uiScale=v }catch(e){} } return U.uiScale }
function uiScaleNext(){ var i=UI_STEPS.indexOf(uiScale()); U.uiScale=UI_STEPS[(i+1)%UI_STEPS.length];
  try{ localStorage.setItem('lb.uiScale',String(U.uiScale)) }catch(e){} fit(); if(G){ drawMap(); axPlace() } return U.uiScale }
function fit(){ var a=el('app'), w=window.innerWidth, h=window.innerHeight, zmax=Math.min(w/1180,h/700),
  auto=Math.max(Math.min(1,zmax),Math.min(w/1440,h/860)), z=Math.max(0.3,Math.min(zmax,auto*uiScale()));
  a.dataset.z=z; a.style.transform=z!==1?'scale('+z+')':''; a.style.width=(w/z)+'px'; a.style.height=(h/z)+'px'; a.style.setProperty('--ah',(h/z)+'px') }
window.addEventListener('resize',function(){ fit(); if(G){ drawMap(); axPlace(); noteSettle() } });

/* ---------- loop ---------- */
/* v4.31 (Nikita, 13.10, F-45: '4x too fast'): 1x 1.5 s, 2x 1.0 s, 4x 0.6 s, 10x 0.2 s a year */
var MS={1:1500,2:1000,4:600,10:200};   // v4.42: 10 has no button or key — only the scenarios reach it (LNU.speed=10)
/* v4.46: the run's clock (G.clock, see clockOut in core.js) — starts at the New Game press, saved with the run. A hidden tab and a
   frame gap over a second do not count: the player is away */
function clockOn(from){ if(G) G.clock={from:from,at:new Date().toISOString(),ms:0,run:0,sp:{}} }
function clockTick(dt){ var c=G&&G.clock; if(!c||G.over||document.hidden) return; dt=Math.min(dt,1000); c.ms+=dt;
  if(!halted()){ c.run+=dt; c.sp[U.speed]=(c.sp[U.speed]||0)+dt } }
/* v5.05: the 3D chart turns its spheres and sends its wave between the years, 20 a second; v5.07: at once when the camera or the chart moved */
function m3frame(ts){ if(!G) return; if(M3D.moved){ M3D.moved=false; drawMap(); axPlace(); noteSettle() } if(M3D.dirty||ts-M3D.last>50){ M3D.last=ts; M3D.dirty=false; try{ draw3d(ts) }catch(e){} } }
function frame(ts){
  if(!U.last) U.last=ts;
  var dt=ts-U.last; U.last=ts; clockTick(dt); hackCheck(); try{ MUS.tick(ts) }catch(e){} holdTick();
  m3frame(ts);
  if(G&&!halted()&&!G.over){
    U.acc+=dt; var step=MS[U.speed]||600, did=false;
    try{
      while(U.acc>=step){ U.acc-=step; tick(G); did=true;
        if(G.shiftOpen){ G.shiftOpen=false; autosave() }   // v5.43: the shift does not stop the clock; its orders come to the card
        if(nightKnown(G)&&!G.nightSeen){ SFX.play('crit'); U.acc=0; break }
        G.pauseNow=false;   // v5.43: core's «say it now» — no toast any more: states are the badges
        if(G.day%20===0) autosave();
        if(G.over) break }
      if(did) draw();
    }catch(e){
      // never let one bad tick kill the clock: pause, tell the player, keep the loop alive
      U.paused=true; U.acc=0;
      try{ log(G,'crash',{msg:String(e&&e.message||e),day:G.day}); act(G,'CRASH',{msg:String(e&&e.message||e)}) }catch(_){}
      try{ toast(esc(fill(T('crashToast'),{msg:String(e&&e.message||e)})),'bad',15000) }catch(_){}
      try{ draw() }catch(_){}
    }
  } else U.acc=0;
  requestAnimationFrame(frame);
}
/* everything open, no beats, no Alexandra: the scenarios' hook and the menu's Test play */
function tutMute(){ TUTX.off=true; TUTX.story=false; var t=U.tut; t.q=[]; IM.beat=3; alexHide(); if(t.lock){ G.safe=false; t.lock=false; tutOpenAll() } t.help=false; draw() }
function start(seed){
  if(!TUTX.hook){ TUTX.off=false; TUTX.story=true }   // a new game: the helper and the voices again (Test play muted only its own run)
  G=newGame(seed||undefined); tutNew();
  G.hackGate=!TUTX.hook||!!window.LBHACKTEST; U.hackGo=false;   // the hack (Nikita 04.11): a player's run; the scenarios' hook «всё открыто» skips it unless a scenario asks
  U.win=null; U.tab=null; U.pop=null; U.paused=true; U.acc=0; U.hist=[]; U.voiceSeq=0; U.voy={}; U.capt={}; U.founded=0; U.gifts=[]; U.giftBusy=0; U.notes=[]; U.who={}; U.scrapArm=null; U.gk=null; U.foodWarnAt=null; U.worksSeen=false; U.focusK=null; U.ordSel={}; lineWhy={}; HTMLCACHE={};
  CFIT=true; CFITK=''; P3N=-1;
  window.LN=G; window.LNU=U; window.LNdraw=draw; window.LNmus=MUS;   // dev hooks for the Playwright scenarios
  window.LNsky={get:function(){ return M3D.SKY||null }, ang:function(){ return skyAng(performance.now()/1000) }, still:skyStill,
    spawn:function(k){ var t=performance.now()/1000; if(!M3D.SKY) return null; var o=skySpawn(M3D.SKY,k,t); M3D.dirty=true; return {k:o.k,d:o.d,t0:o.t0} }};
  window.LNsave=dump; window.LNload=undump; window.LNI={m3:M3D,halted:halted,big:bigKind,adv:advRows,wst:wst,flags:flags,tut:tutState,hname:hname};   // v4.35: what the interface derives, for the scenarios and the bot player
  window.LNtut={off:function(){ TUTX.hook=true; if(!window.LBHACKTEST) G.hackGate=false; LBMENU.close(); tutMute() }};   // v4.36: the scenarios' hook «всё открыто»: no voices, no helper; v4.40: and no main menu — the language window stands instead
  draw();
}
(function(){ U.saveDay=null; try{ var t0=localStorage.getItem(SAVE_KEY); if(t0){ var m=/"G":\{"seed":-?\d+,"day":(\d+)/.exec(t0); if(m) U.saveDay=+m[1]; var lg=/"lang":"(en|ru)"/.exec(t0); U.saveLang=lg?lg[1]:'en';
  try{ var o=JSON.parse(t0); U.saveWorlds=Object.keys((o.G&&o.G.colonies)||{}).length }catch(e){ U.saveWorlds=0 } } }catch(e){}
  U.lang=menuLang() })();
fit();
start();
menuOpen();
requestAnimationFrame(frame);
})();

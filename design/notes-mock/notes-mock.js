/* Notes mock-up, round 2 (27.11.2026). Nikita: «i wanna see notification close as possible at button which i clicked
   and notification must be easy to see like contrast». Round 1 (A note at the button / B numbers / C big line) is in notes-mock-r1.js.
   NOT game code. make.js puts this file at the end of a COPY of the game page; the game itself is not touched.
   It watches the game's own note (#toasts) and shows the same words in a filled plate at the pressed button:
     NOW — as in the game;  1 — on the button (the plate covers it);  2 — stuck to the button (the plate sits on its edge). */
(function(){
  var KEY='lb.notesmock2', V='1'; try{ V=localStorage.getItem(KEY)||'1' }catch(e){}
  var NAMES={NOW:'as in the game now', '1':'on the button', '2':'stuck to the button'};
  var css=''
  +'#nmLayer{position:fixed;left:0;top:0;width:0;height:0;z-index:9000;pointer-events:none;font-family:Jost,system-ui,sans-serif}'
  /* the plate: filled with the colour, dark text — the strongest contrast on the dark game screen */
  +'.nmP{position:fixed;box-sizing:border-box;display:flex;align-items:center;justify-content:center;gap:10px;padding:8px 16px;background:var(--ink);color:#0B0B0C;font-size:16px;font-weight:600;line-height:1.25;text-align:center;box-shadow:0 0 0 2px #0B0B0C,0 10px 30px rgba(0,0,0,.75);animation:nmPop .16s ease-out;transition:opacity .35s}'
  +'.nmP.good{background:var(--food)}.nmP.bad{background:var(--red)}.nmP.gone{opacity:0}'
  +'.nmP b{flex:none;font-size:18px;font-weight:700;line-height:1}'
  +'@keyframes nmPop{0%{opacity:0;transform:scale(.92)}60%{opacity:1;transform:scale(1.03)}100%{transform:none}}'
  /* variant 2: the button keeps a frame of the same colour, so plate and button read as one thing */
  +'.nmF{position:fixed;box-sizing:border-box;border:3px solid var(--ink);transition:opacity .35s}.nmF.good{border-color:var(--food)}.nmF.bad{border-color:var(--red)}.nmF.gone{opacity:0}'
  +'#nmPanel{position:fixed;left:100px;bottom:8px;z-index:9500;display:flex;align-items:center;font:600 11px/1 Jost,system-ui,sans-serif;letter-spacing:.14em;color:var(--mid);background:rgba(20,20,23,.96);border:1px solid var(--ln);user-select:none}'
  +'#nmPanel u{text-decoration:none;padding:9px 10px}#nmPanel span{padding:9px 13px;border-left:1px solid var(--ln);color:var(--ink);cursor:pointer}#nmPanel span.on{background:var(--ppl);color:#0B0B0C}'
  +'#nmPanel em{font-style:normal;padding:9px 12px;border-left:1px solid var(--ln);letter-spacing:.04em;font-weight:400}';
  var st=document.createElement('style'); st.textContent=css; document.head.appendChild(st);
  var layer=document.createElement('div'); layer.id='nmLayer'; document.body.appendChild(layer);
  var panel=document.createElement('div'); panel.id='nmPanel';
  panel.innerHTML='<u>NOTES</u>'+['NOW','1','2'].map(function(k){ return '<span data-nv="'+k+'">'+k+'</span>' }).join('')+'<em></em>';
  document.body.appendChild(panel);
  function paint(){ [].forEach.call(panel.querySelectorAll('span'),function(s){ s.classList.toggle('on',s.dataset.nv===V) }); panel.querySelector('em').textContent=NAMES[V] }
  function setV(v){ if(!NAMES[v]) return; V=v; try{ localStorage.setItem(KEY,V) }catch(e){} layer.innerHTML=''; paint() }
  ['click','pointerdown','mousedown','pointerup','mouseup'].forEach(function(t){ panel.addEventListener(t,function(ev){ ev.stopPropagation();
    if(t!=='click') return; var s=ev.target.closest('span[data-nv]'); if(s) setV(s.dataset.nv) }) });
  if(!NAMES[V]) V='1'; paint();

  /* the last press: where and on what */
  var last=null;
  document.addEventListener('click',function(ev){ var t=ev.target; if(!t||!t.closest||t.closest('#nmPanel')) return;
    var h=t.closest('button,[data-act],#map .wd'), r=h?h.getBoundingClientRect():null;
    last={x:ev.clientX,y:ev.clientY,r:(r&&r.width&&r.width<700&&r.height<160)?{l:r.left,t:r.top,w:r.width,h:r.height}:null,at:Date.now()} },true);

  function fade(n,ms){ setTimeout(function(){ n.classList.add('gone'); setTimeout(function(){ if(n.parentNode) n.parentNode.removeChild(n) },380) },ms) }
  function still(){ if(!last.r) return false; var e=document.elementFromPoint(last.x,last.y), h=e&&e.closest?e.closest('button,[data-act],#map .wd'):null; if(!h) return false;
    var r=h.getBoundingClientRect(); return Math.abs(r.top-last.r.t)<8&&Math.abs(r.height-last.r.h)<8 }
  function plate(text,kind,ms){ layer.innerHTML='';
    var d=document.createElement('div'); d.className='nmP '+kind; if(kind){ var ic=document.createElement('b'); ic.textContent=kind==='bad'?'✕':'✓'; d.appendChild(ic) } d.appendChild(document.createTextNode(text));
    var vw=window.innerWidth, vh=window.innerHeight, r=last.r||{l:last.x-1,t:last.y-18,w:2,h:36}, wide=r.w>=260;
    d.style.maxWidth=Math.min(wide?r.w:380,vw-16)+'px'; if(wide) d.style.width=r.w+'px'; layer.appendChild(d);
    var w=d.offsetWidth, h=d.offsetHeight, x=wide?r.l:r.l+r.w/2-w/2, y;
    if(V==='1'){            // on the button: the plate covers it; a wide button is covered edge to edge, a small one sits under the middle of the plate
      h=Math.max(h,r.h); d.style.minHeight=h+'px'; y=r.t+r.h/2-h/2 }
    else{                   // stuck to the button: the plate sits on the top edge (below, if there is no room above)
      y=r.t-h; if(y<6) y=r.t+r.h;
      if(still()){ var f=document.createElement('div'); f.className='nmF '+kind; f.style.cssText='left:'+r.l+'px;top:'+r.t+'px;width:'+r.w+'px;height:'+r.h+'px'; layer.appendChild(f); fade(f,ms) } }
    x=Math.max(8,Math.min(vw-8-w,x)); y=Math.max(6,Math.min(vh-6-h,y));
    d.style.left=Math.round(x)+'px'; d.style.top=Math.round(y)+'px'; fade(d,ms) }

  function onToast(t){ if(V==='NOW'||!last||Date.now()-last.at>700) return;          // not an answer to a press — leave the game's own note
    var kind=t.classList.contains('good')?'good':t.classList.contains('bad')?'bad':t.classList.contains('warn')?'warn':''; if(kind==='warn') return;
    t.style.display='none'; plate(t.textContent,kind,kind==='bad'?4200:3200) }

  var seen=null, mo=new MutationObserver(function(list){ list.forEach(function(m){ [].forEach.call(m.addedNodes,function(n){ if(n.nodeType===1&&n.classList.contains('toast')) onToast(n) }) }) });
  setInterval(function(){ var box=document.getElementById('toasts'); if(box&&box!==seen){ seen=box; mo.observe(box,{childList:true}) } },400);
  /* for checks: NMOCK.demo(x,y,w,h,text,kind) shows a plate as if a button with that box was pressed in its middle */
  window.NMOCK={set:setV,get:function(){ return V },demo:function(x,y,w,h,text,kind){ last={x:x+w/2,y:y+h/2,r:{l:x,t:y,w:w,h:h},at:Date.now()}; plate(text,kind||'',60000) }};
})();

/* Notes mock-up (27.11.2026, Nikita: «this little notifications are hard to see… delete or redesign»).
   NOT game code. make.js puts this file at the end of a COPY of the game page; the game itself is not touched.
   It watches the game's own note (#toasts) and shows the same answer in another way:
     NOW — as in the game;  A — note at the button;  B — numbers answer;  C — one big line.
   In the real game every message would be marked by hand as «plain» or «has a surprise»; here it is a guess by punctuation (surprise()). */
(function(){
  var KEY='lb.notesmock', V='A'; try{ V=localStorage.getItem(KEY)||'A' }catch(e){}
  var NAMES={NOW:'as in the game now', A:'note at the button', B:'numbers answer', C:'one big line'};
  var css=''
  +'#nmLayer{position:fixed;left:0;top:0;width:0;height:0;z-index:9000;pointer-events:none;font-family:Jost,system-ui,sans-serif}'
  +'.nmNote{position:fixed;box-sizing:border-box;max-width:360px;padding:9px 14px 9px 12px;background:rgba(12,12,14,.97);border:1px solid var(--mid);border-left-width:4px;color:var(--ink);font-size:15px;line-height:1.3;box-shadow:0 8px 28px rgba(0,0,0,.7);animation:nmIn .2s ease-out;transition:opacity .4s,transform .4s}'
  +'.nmNote.good{border-color:var(--food)}.nmNote.bad{border-color:var(--red);color:#FFD9D4}.nmNote.gone{opacity:0;transform:translateY(-8px)}'
  +'.nmNote:after{content:"";position:absolute;left:var(--ax,50%);width:10px;height:10px;margin-left:-6px;background:rgba(12,12,14,.97);border:solid;border-color:inherit;border-width:0 1px 1px 0;transform:rotate(45deg);bottom:-6px}'
  +'.nmNote.under:after{bottom:auto;top:-6px;border-width:1px 0 0 1px}'
  +'@keyframes nmIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}'
  +'.nmRing{position:fixed;box-sizing:border-box;border:2px solid var(--food);animation:nmRing .75s ease-out forwards}.nmRing.bad{border-color:var(--red)}'
  +'@keyframes nmRing{0%{opacity:1;box-shadow:0 0 0 0 currentColor}55%{opacity:1}100%{opacity:0;box-shadow:0 0 0 8px transparent}}'
  +'.nmTick{position:fixed;width:34px;height:34px;margin:-17px 0 0 -17px;background:var(--food);color:#0B0B0C;font-size:22px;font-weight:700;line-height:34px;text-align:center;animation:nmTick 1.25s ease-out forwards}'
  +'@keyframes nmTick{0%{opacity:0;transform:scale(.4)}12%{opacity:1;transform:scale(1.15)}22%{transform:scale(1)}70%{opacity:1;transform:translateY(0)}100%{opacity:0;transform:translateY(-22px)}}'
  +'.nmDelta{position:fixed;font-size:21px;font-weight:700;white-space:nowrap;text-shadow:0 0 10px #000;animation:nmDelta 2.6s ease-out forwards}'
  +'@keyframes nmDelta{0%{opacity:0;transform:translateX(-10px)}10%{opacity:1;transform:none}78%{opacity:1}100%{opacity:0;transform:translateY(8px)}}'
  +'.nmBig{position:fixed;left:50%;bottom:9%;transform:translateX(-50%);box-sizing:border-box;width:max-content;max-width:min(780px,92vw);padding:12px 26px;background:rgba(11,11,12,.94);border:solid var(--mid);border-width:2px 0;color:var(--ink);font-size:21px;line-height:1.25;text-align:center;animation:nmBig .22s ease-out;transition:opacity .4s}'
  +'.nmBig.good{border-color:var(--food)}.nmBig.bad{border-color:var(--red);color:#FFD9D4}.nmBig.gone{opacity:0}.nmBig b{margin-right:12px;font-weight:700}.nmBig.good b{color:var(--food)}.nmBig.bad b{color:var(--red)}'
  +'@keyframes nmBig{from{opacity:0;transform:translateX(-50%) scale(.94)}to{opacity:1;transform:translateX(-50%)}}'
  +'#nmPanel{position:fixed;left:100px;bottom:8px;z-index:9500;display:flex;align-items:center;gap:0;font:600 11px/1 Jost,system-ui,sans-serif;letter-spacing:.14em;color:var(--mid);background:rgba(20,20,23,.96);border:1px solid var(--ln);user-select:none}'
  +'#nmPanel u{text-decoration:none;padding:9px 10px}#nmPanel span{padding:9px 12px;border-left:1px solid var(--ln);color:var(--ink);cursor:pointer}#nmPanel span.on{background:var(--ppl);color:#0B0B0C}'
  +'#nmPanel em{font-style:normal;padding:9px 12px;border-left:1px solid var(--ln);letter-spacing:.04em;font-weight:400;text-transform:none}';
  var st=document.createElement('style'); st.textContent=css; document.head.appendChild(st);
  var layer=document.createElement('div'); layer.id='nmLayer'; document.body.appendChild(layer);
  var panel=document.createElement('div'); panel.id='nmPanel';
  panel.innerHTML='<u>NOTES</u>'+['NOW','A','B','C'].map(function(k){ return '<span data-nv="'+k+'">'+k+'</span>' }).join('')+'<em></em>';
  document.body.appendChild(panel);
  function paint(){ [].forEach.call(panel.querySelectorAll('span'),function(s){ s.classList.toggle('on',s.dataset.nv===V) }); panel.querySelector('em').textContent=NAMES[V] }
  ['click','pointerdown','mousedown','pointerup','mouseup'].forEach(function(t){ panel.addEventListener(t,function(ev){ ev.stopPropagation();
    if(t!=='click') return; var s=ev.target.closest('span[data-nv]'); if(!s) return; V=s.dataset.nv; try{ localStorage.setItem(KEY,V) }catch(e){} layer.innerHTML=''; paint() }) });
  paint();

  /* the last press: where, on what, and what the resources were just before it */
  var last=null;
  function resNow(){ var o={}; [].forEach.call(document.querySelectorAll('#res .rc[data-r]'),function(c){ var b=c.querySelector('b'); if(!b) return;
    var n=parseFloat(b.textContent.replace(/[^\d.\-]/g,'')); if(!isNaN(n)) o[c.dataset.r]=n }); return o }
  document.addEventListener('click',function(ev){ var t=ev.target; if(!t||!t.closest||t.closest('#nmPanel')) return;
    var h=t.closest('button,[data-act],#map .wd'), r=h?h.getBoundingClientRect():null;
    last={x:ev.clientX,y:ev.clientY,r:(r&&r.width&&r.width<700&&r.height<160)?{l:r.left,t:r.top,w:r.width,h:r.height}:null,res:resNow(),at:Date.now()} },true);

  function surprise(s){ return /—|: |[.!?] \S|;/.test(s) }
  function fade(n,ms){ setTimeout(function(){ n.classList.add('gone'); setTimeout(function(){ if(n.parentNode) n.parentNode.removeChild(n) },420) },ms) }
  function add(cls,html){ var d=document.createElement('div'); d.className=cls; if(html!==undefined) d.innerHTML=html; layer.appendChild(d); return d }
  function drop(sel){ [].forEach.call(layer.querySelectorAll(sel),function(n){ n.parentNode.removeChild(n) }) }
  function still(){ var e=document.elementFromPoint(last.x,last.y), h=e&&e.closest?e.closest('button,[data-act],#map .wd'):null; if(!h) return false; var r=h.getBoundingClientRect(); return Math.abs(r.top-last.r.t)<8&&Math.abs(r.height-last.r.h)<8 }
  function ring(kind){ if(!last.r||!still()) return;   // the card was redrawn and the button is gone — no frame around an empty place
    var d=add('nmRing'+(kind==='bad'?' bad':'')); d.style.cssText='left:'+(last.r.l-3)+'px;top:'+(last.r.t-3)+'px;width:'+(last.r.w+6)+'px;height:'+(last.r.h+6)+'px';
    setTimeout(function(){ if(d.parentNode) d.parentNode.removeChild(d) },800) }
  function noteAt(text,kind,ms){ drop('.nmNote'); var d=add('nmNote '+kind); d.textContent=text;
    var w=d.offsetWidth, h=d.offsetHeight, vw=window.innerWidth, top0=last.r?last.r.t:last.y-14, bot0=last.r?last.r.t+last.r.h:last.y+14;
    var x=Math.max(8,Math.min(vw-8-w,last.x-w/2)), under=top0-12-h<8, y=under?bot0+12:top0-12-h;
    if(under) d.classList.add('under'); d.style.left=x+'px'; d.style.top=y+'px'; d.style.setProperty('--ax',Math.max(14,Math.min(w-14,last.x-x))+'px'); fade(d,ms) }
  function tick(){ var d=add('nmTick','&#10003;'); d.style.left=last.x+'px'; d.style.top=(last.r?last.r.t+last.r.h/2:last.y)+'px'; setTimeout(function(){ if(d.parentNode) d.parentNode.removeChild(d) },1300) }
  function deltas(){ var now=resNow(), any=false; drop('.nmDelta');
    [].forEach.call(document.querySelectorAll('#res .rc[data-r]'),function(c){ var k=c.dataset.r, b=c.querySelector('b'); if(!b||last.res[k]===undefined||now[k]===undefined) return;
      var dv=Math.round(now[k]-last.res[k]); if(!dv) return; any=true;
      var br=textBox(b), up=c.querySelector('.up'), ur=up&&up.getClientRects().length?textBox(up):null;
      var d=add('nmDelta',(dv>0?'+':'&minus;')+Math.abs(dv)); d.style.color=getComputedStyle(b).color; d.style.fontFamily=getComputedStyle(b).fontFamily;
      d.style.left=(Math.max(br.right,ur?ur.right:0)+14)+'px'; d.style.top=(br.top+br.height/2-13)+'px';
      setTimeout(function(){ if(d.parentNode) d.parentNode.removeChild(d) },2700) }); return any }
  function textBox(e){ var r=document.createRange(); r.selectNodeContents(e); var q=r.getBoundingClientRect(); return q.width?q:e.getBoundingClientRect() }   // the text itself, not the block: a block may run to the edge of its cell
  function big(text,kind,ms){ drop('.nmBig'); var d=add('nmBig '+kind); d.innerHTML='<b>'+(kind==='bad'?'&#10005;':kind==='good'?'&#10003;':'')+'</b>'; d.appendChild(document.createTextNode(text)); fade(d,ms) }

  function onToast(t){ if(V==='NOW'||!last||Date.now()-last.at>700) return;          // not an answer to a press — leave the game's own note
    var kind=t.classList.contains('good')?'good':t.classList.contains('bad')?'bad':t.classList.contains('warn')?'warn':'', text=t.textContent;
    if(kind==='warn') return;
    t.style.display='none';
    if(V==='A'){ ring(kind); noteAt(text,kind,kind==='bad'?4400:3400) }
    else if(V==='B'){ ring(kind);
      if(kind==='good'){ tick(); deltas(); if(surprise(text)) noteAt(text,kind,4400) }
      else noteAt(text,kind,kind==='bad'?4400:3400) }
    else if(V==='C'){ ring(kind); big(text,kind,kind==='bad'?3600:3000) } }

  var seen=null, mo=new MutationObserver(function(list){ list.forEach(function(m){ [].forEach.call(m.addedNodes,function(n){ if(n.nodeType===1&&n.classList.contains('toast')) onToast(n) }) }) });
  setInterval(function(){ var box=document.getElementById('toasts'); if(box&&box!==seen){ seen=box; mo.observe(box,{childList:true}) } },400);
  window.NMOCK={set:function(v){ V=v; layer.innerHTML=''; paint() },get:function(){ return V }};
})();

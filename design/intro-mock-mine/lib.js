// shared Playwright helpers (real mouse only)
const path=require('path');
module.exports=function(p){ const wait=ms=>p.waitForTimeout(ms), H={wait};
 H.center=sel=>p.evaluate(q=>{ const e=document.querySelector(q); if(!e) return null; const r=e.getBoundingClientRect(); return r.width?{x:r.left+r.width/2,y:r.top+r.height/2}:null },sel);
 H.tap=async sel=>{ for(let k=0;k<30;k++){ const c=await H.center(sel); if(c){ await p.mouse.click(c.x,c.y); await wait(250); return } await wait(200) } throw new Error('no '+sel) };
 H.worldPt=pid=>p.evaluate(pid=>{ const c=document.querySelector('#map .wd[data-p="'+pid+'"] circle[fill="transparent"]'); if(!c) return null; const bb=c.getBoundingClientRect(), cx=bb.left+bb.width/2, cy=bb.top+bb.height/2, r=bb.width/2;
   for(const [dx,dy] of [[0,0],[.5,0],[-.5,0],[0,.5],[0,-.5]]){ const x=cx+dx*r,y=cy+dy*r,e=document.elementFromPoint(x,y),w=e&&e.closest&&e.closest('#map .wd[data-p]'); if(w&&w.dataset.p===pid) return {x,y} } return null },pid);
 H.clickWorld=async pid=>{ const pt=await H.worldPt(pid); if(!pt) throw new Error('world hidden '+pid); await p.mouse.click(pt.x,pt.y); await wait(350) };
 H.ring=()=>p.evaluate(()=>{ const r=document.getElementById('imRing'); if(!r||r.style.display!=='block') return null; const b=r.getBoundingClientRect(); return {x:b.left,y:b.top,r:b.right,b:b.bottom} });
 H.ringOn=async sel=>{ const rg=await H.ring(), c=await H.center(sel); return !!rg&&!!c&&c.x>=rg.x&&c.x<=rg.r&&c.y>=rg.y&&c.y<=rg.b };
 H.waitRingOn=async(sel,ms=4000)=>{ for(let t=0;t<ms;t+=150){ if(await H.ringOn(sel)) return true; await wait(150) } return false };
 H.nBlink=()=>p.evaluate(()=>[...document.querySelectorAll('#imRing,#tutRing,#tutRing2')].filter(e=>getComputedStyle(e).display!=='none').length+document.querySelectorAll('.gpulse,.tab.gp').length);
 H.alex=()=>p.evaluate(()=>{ const a=document.querySelector('#alex.on .vtx'); return a?a.innerText.trim():'' });
 H.waitAlex=async(re,ms=9000)=>{ for(let t=0;t<ms;t+=150){ const a=await H.alex(); if(re.test(a)) return a; await wait(150) } return await H.alex() };
 H.card=()=>p.evaluate(()=>{ const e=document.querySelector('#imcard'); return e?e.innerText.replace(/\s+/g,' ').trim():'' });
 H.newGame=async(url)=>{ await p.goto(url); await wait(600); await H.tap('#menu .mit[data-id="new"]'); for(let i=0;i<60&&!(await p.isVisible('#menu .mterm'));i++) await wait(150); await wait(900); await H.tap('#menu [data-m="skip"]'); for(let i=0;i<40&&await p.evaluate(()=>LNU.menu);i++) await wait(100); await wait(400) };
 return H };

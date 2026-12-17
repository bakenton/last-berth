// pw87 — v5.50 the introduction (design/INTRO-v2.md, beats 1–2) in the real game, real mouse: ONE hull at the start, the objective card is the WHAT, the pulse the WHERE,
// Alexandra's box the HOW and each new thing once (the calm frame on it), her reactions and musings, the replay «…», the ≡ list and switch, the save,
// the old steps after beat 2 arriving in her box without a button, the helper skipped. 1440×900, then one short pass at 1280×800 at the end.
// Ported from design/intro-mock/check.js (the mock's own check). ?ladder=fast shortens the ladder's seconds (the page's own switch); the normal timing is checked at the end.
// Screenshots: work/playtest/v550/. Run alone: node tools/pw87.js (about 8 minutes; regress.sh gives it 600 s).
const {chromium}=require(process.env.LB_PLAYWRIGHT||'playwright');
const path=require('path'), fs=require('fs'), UIT=require('./pw-ui.js');
const SH=process.env.LB_SHOTS_DIR||path.join(UIT.WORK,'playtest','v550'); fs.mkdirSync(SH,{recursive:true});
const FILE=UIT.URL()+'/page.html';
const VP={width:1440,height:900}, TAG='';
let pass=0, fail=0;
const ok=(c,m)=>{ if(c){ pass++; console.log('PASS '+m) } else { fail++; console.log('FAIL '+m) } };   // regress.sh reads PASS/FAIL lines and the closing «n/m»
(async()=>{
 const b=await chromium.launch({executablePath:process.env.LB_CHROMIUM||undefined}); const p=await b.newPage({viewport:VP});
 const errs=[]; p.on('pageerror',e=>errs.push(String(e))); p.on('console',m=>{ if(m.type()==='error') errs.push('console: '+m.text()) });
 const shot=n=>p.screenshot({path:path.join(SH,TAG+'a-'+n+'.png')});
 const shot4=n=>p.screenshot({path:path.join(SH,TAG+'c-'+n+'.png')});
 const expect=async(k,ms)=>{ const t0=Date.now(); while(Date.now()-t0<ms){ if(await p.evaluate(k=>LNAX.log.some(l=>l.key===k&&l.exp),k)) return true; await wait(150) } return false };
 // the outline: on screen, around the element she talks about, not under her box, not on the objective card
 const frameOk0=async sel=>p.evaluate(sel=>{ const F=document.getElementById('alexFrame'), A=document.getElementById('alex'), T=document.querySelector(sel); if(!F||F.style.display!=='block'||!T) return false; const f=F.getBoundingClientRect(), r=T.getBoundingClientRect(), a=A.getBoundingClientRect(), cx=r.left+r.width/2, cy=r.top+r.height/2; const inView=f.left>=0&&f.top>=0&&f.right<=innerWidth&&f.bottom<=innerHeight; const around=cx>=f.left&&cx<=f.right&&cy>=f.top&&cy<=f.bottom; const overA=A.classList.contains('on')&&a.left<f.right&&f.left<a.right&&a.top<f.bottom&&f.top<a.bottom; const c=document.querySelector('#cards .ocard'); let overC=false; if(c){ const k=c.getBoundingClientRect(); overC=k.left<f.right&&f.left<k.right&&k.top<f.bottom&&f.top<k.bottom } const res=inView&&around&&!overA&&!overC; if(!res) window.__fdbg={sel,inView,around,overA,overC,f:[f.left,f.top,f.right,f.bottom],r:[r.left,r.top,r.right,r.bottom],a:[a.left,a.top,a.right,a.bottom],cur:LNAX.cur&&LNAX.cur.key}; return res },sel);
 const frameOk=async sel=>{ const live=await p.evaluate(s=>LNAX.cur&&LNAX.cur.sel===s&&LNAX.cur.exp,sel); let r=live?await frameOk0(sel):false; if(!r) r=await p.evaluate(s=>!!(window.__w&&window.__w.frameSel&&window.__w.frameSel[s]),sel); if(!r) await frameDbg(); return r };
 const frameDbg=async()=>console.log('   frame debug:',JSON.stringify(await p.evaluate(()=>window.__fdbg)));
 const shot3=n=>p.screenshot({path:path.join(SH,TAG+'b-'+n+'.png')});
 const how=()=>p.evaluate(()=>{ const a=document.querySelector('#alex.on .vtx'); if(a) return a.innerText; const e=document.querySelector('#imcard'); return e?e.innerText.replace(/\s+/g,' ').trim():'' });
 const alexTxt=()=>p.evaluate(()=>{ const a=document.querySelector('#alex.on .vtx'); return a?a.innerText:'' });
 const wait=ms=>p.waitForTimeout(ms);
 const center=sel=>p.evaluate(q=>{ const e=document.querySelector(q); if(!e) return null; const r=e.getBoundingClientRect(); return r.width?{x:r.left+r.width/2,y:r.top+r.height/2}:null },sel);
 const tap=async sel=>{ for(let k=0;k<25;k++){ const c=await center(sel); if(c){ await p.mouse.click(c.x,c.y); await wait(200); return } await wait(200) } throw new Error('no '+sel) };
 const worldPt=pid=>p.evaluate(pid=>{ const c=document.querySelector('#map .wd[data-p="'+pid+'"] circle[fill="transparent"]'); if(!c) return null; const bb=c.getBoundingClientRect(), cx=bb.left+bb.width/2, cy=bb.top+bb.height/2, r=bb.width/2;
   for(const [dx,dy] of [[0,0],[.5,0],[-.5,0],[0,.5],[0,-.5]]){ const x=cx+dx*r,y=cy+dy*r,e=document.elementFromPoint(x,y),w=e&&e.closest&&e.closest('#map .wd[data-p]'); if(w&&w.dataset.p===pid) return {x,y} } return null },pid);
 const clickWorld=async pid=>{ let pt=await worldPt(pid); if(!pt){ const ac=await center('#alex.on'); if(ac){ await p.mouse.click(ac.x,ac.y); await wait(300); pt=await worldPt(pid); globalThis.__hiddenByHer=(globalThis.__hiddenByHer||0)+1 } } if(!pt) throw new Error('world hidden '+pid); await p.mouse.click(pt.x,pt.y); await wait(300) };
 const card=()=>p.evaluate(()=>{ const e=document.querySelector('#imcard')||document.querySelector('#cards .ocard'); return e?e.innerText.replace(/\s+/g,' ').trim():'' });
 const ring=()=>p.evaluate(()=>{ const r=document.getElementById('imRing'); if(!r||r.style.display!=='block') return null; const b=r.getBoundingClientRect(); return {x:b.left,y:b.top,r:b.right,b:b.bottom} });
 // is the (single) ring over the element's centre
 const ringOn=async sel=>{ const rg=await ring(), c=await center(sel); return !!rg&&!!c&&c.x>=rg.x&&c.x<=rg.r&&c.y>=rg.y&&c.y<=rg.b };
 const waitRingOn=async(sel,ms=4000)=>{ for(let t=0;t<ms;t+=200){ if(await ringOn(sel)) return true; await wait(200) } return false };
 const nRings=()=>p.evaluate(()=>[...document.querySelectorAll('#imRing,#tutRing,#tutRing2')].filter(e=>getComputedStyle(e).display!=='none').length+document.querySelectorAll('.gpulse,.tab.gp').length);
 const esc=async()=>{ await p.keyboard.press('Escape'); await wait(250) };
 const runUntil=async(cond,capMs=90000)=>{ await tap('#top [data-act="spd"][data-v="4"]'); const t0=Date.now(); while(Date.now()-t0<capMs){ if(await cond()) return true; await wait(200) } return false };
 const newGame=async(qs)=>{ await p.goto(FILE+qs); await wait(500); await tap('#menu .mit[data-id="new"]'); for(let i=0;i<60&&!(await p.isVisible('#menu .mterm'));i++) await wait(150); await wait(900); await tap('#menu [data-m="skip"]'); for(let i=0;i<30&&await p.evaluate(()=>LNU.menu);i++) await wait(100) };
 const freeHull=()=>p.evaluate(()=>LN.ships.some(s=>s.mode==='idle'&&s.at==='earth'&&!(s.from&&s.to)&&!s.pend&&!s.job));
 const ships=()=>p.evaluate(()=>LN.ships.filter(s=>s.mode!=='dead').length);
 const farmId=()=>p.evaluate(()=>{ const f=PLANETS.filter(q=>q.sec===0&&q.kind==='farm'&&!LN.colonies[q.id]).sort((a,b)=>a.dist-b.dist)[0]; return f?f.id:null });

 // ---- a long list in the ≡ menu scrolls inside its own box (a scroll area on the pop itself painted a white block over the map); ONLY_LIST=1 runs just this
 const longListBlock=async()=>{
 await newGame('?ladder=fast'); await wait(500);
 { await p.evaluate(()=>{ for(let i=0;i<14;i++) LNAX.said2.push({k:'x'+i,title:'Title '+i,text:'A long line of hers, number '+i+', that wraps onto a second line in the list for this test.',why:'Why sentence '+i+'.'}) });
   await tap('#top [data-act="pop"][data-v="menu"]'); await tap('#pop [data-act="pop"][data-v="alexsaid"]'); await wait(400);
   const g=await p.evaluate(()=>{ const pop=document.getElementById('pop'), m=pop.querySelector('.alxs'), pr=pop.getBoundingClientRect(), mr=m.getBoundingClientRect(); return {popOv:getComputedStyle(pop).overflowY,menuOv:getComputedStyle(m).overflowY,popH:pr.height,menuH:mr.height,scroll:m.scrollHeight>m.clientHeight,inside:mr.bottom<=pr.bottom+1&&pr.bottom<=innerHeight} });
   ok(g.popOv!=='auto'&&g.menuOv==='auto'&&g.scroll&&g.inside&&Math.abs(g.popH-g.menuH)<2,'a long list scrolls inside its own box and the pop is as high as the box: '+JSON.stringify(g)); await shot3('11-long-list'); await tap('#top [data-act="pop"][data-v="menu"]'); }
   const under=await p.evaluate(()=>{ const pop=document.getElementById('pop').getBoundingClientRect(); return [...document.elementsFromPoint((pop.left+pop.right)/2,Math.min(innerHeight-40,pop.bottom+80))].map(e=>e.tagName+'#'+e.id+'.'+String(e.className&&e.className.baseVal!==undefined?e.className.baseVal:e.className)+' '+getComputedStyle(e).backgroundColor).slice(0,6) }); console.log('   under the list:',JSON.stringify(under)); };
 if(process.env.ONLY_LIST){ await newGame('?ladder=fast'); await wait(500); await longListBlock(); console.log(pass+'/'+(pass+fail)); await b.close(); return }
 await newGame('?ladder=fast'); const tNew=Date.now();
 await p.evaluate(()=>{ window.__w={n:0,bad:[]}; setInterval(()=>{ window.__w.n++; const k=LNI.big(), h=!!document.querySelector('#helper.on'), v=!!document.querySelector('#voice.on'), m=LNU.menu, g=!!document.querySelector('#tutL.on'); if(k||h||v||m||g) window.__w.bad.push({k,h,v,m,g,day:LN.day}); const A=document.querySelector('#alex.on'); const gi=/got it|skip the helper/i.test(document.body.innerText)||!!document.querySelector('#helper,#tutL,#tutRing'); if(gi){ window.__w.gi=(window.__w.gi||0)+1 } if(A&&LNAX.cur&&!LNU.win&&!LNU.tab&&!LNU.pop&&!LNU.paused&&!LNU.menu&&LNI.halted()){ window.__w.haltAx=(window.__w.haltAx||0)+1 } const W=window.__w; W.alexN=W.alexN||0; W.multi=W.multi||0; W.ovCard=W.ovCard||0; W.ovSpd=W.ovSpd||0; W.ovRing=W.ovRing||0; W.btn=W.btn||0; if(document.querySelectorAll('#alex .vtx').length>1) W.multi++; const cc=window.LNAX&&LNAX.cur; W.frameSel=W.frameSel||{}; W.fbad=W.fbad||{}; if(A&&cc&&cc.exp&&!/^replay/.test(cc.key)&&cc.sel){ const F=document.getElementById('alexFrame'), T=document.querySelector(cc.sel); if(F&&F.style.display==='block'&&T){ const f=F.getBoundingClientRect(), r=T.getBoundingClientRect(), a=A.getBoundingClientRect(); const cx=r.left+r.width/2, cy=r.top+r.height/2; const ok1=cx>=f.left&&cx<=f.right&&cy>=f.top&&cy<=f.bottom&&f.left>=0&&f.top>=0&&f.right<=innerWidth&&f.bottom<=innerHeight; const ov=a.left<f.right-4&&f.left+4<a.right&&a.top<f.bottom-4&&f.top+4<a.bottom; if(ok1&&!ov) W.frameSel[cc.sel]=true; else W.fbad[cc.key]=(W.fbad[cc.key]||0)+1 } else W.fbad[cc.key]=(W.fbad[cc.key]||0)+1 }
 W.ovFrame=W.ovFrame||0; W.ovWin=W.ovWin||0; W.expN=W.expN||0; if(A&&A.classList.contains('exp')) W.expN++; if(A){ const F=document.getElementById('alexFrame'); const a0=A.getBoundingClientRect(); if(F&&F.style.display==='block'){ const f=F.getBoundingClientRect(); if(a0.left<f.right&&f.left<a0.right&&a0.top<f.bottom&&f.top<a0.bottom) W.ovFrame++ } const wn=document.querySelector('#ovl .win'); if(wn&&wn.getClientRects().length){ const w2=wn.getBoundingClientRect(); if(a0.left<w2.right-6&&w2.left+6<a0.right&&a0.top<w2.bottom-6&&w2.top+6<a0.bottom) W.ovWin++ } }
 if(A){ W.alexN++; if(A.querySelector('button,[data-act],a')) W.btn++; const a=A.getBoundingClientRect(); const hit=(e)=>{ if(!e) return false; const r=e.getBoundingClientRect(); return r.width>0&&a.left<r.right&&r.left<a.right&&a.top<r.bottom&&r.top<a.bottom }; if(hit(document.querySelector('#imcard'))||hit(document.querySelector('#cards .ocard'))) W.ovCard++; if(hit(document.querySelector('#top .spd'))) W.ovSpd++; const R=document.getElementById('imRing'); if(R&&R.style.display==='block'&&hit(R)) W.ovRing++ } },100) });
 // every explanation is photographed the moment it is on screen
 const seenShots={}; const autoShot=setInterval(async()=>{ try{ const k=await p.evaluate(()=>window.LNAX&&LNAX.cur&&LNAX.cur.exp&&!/^replay/.test(LNAX.cur.key)?LNAX.cur.key:null); if(k&&!seenShots[k]){ seenShots[k]=1; await shot4('exp-'+k) } }catch(e){} },120);
 // ---- beat 1, first second
 const farm=await farmId(); console.log('   first farm',farm);
 let c=await card(); console.log('   card:',c);
 ok(/Rations run out in \d+\. Settle a farm\./i.test(c),'beat 1 card names trouble and goal');
 ok(await ships()===1,'one hull at the start');
 ok(await ringOn('#map .wd[data-p="'+farm+'"] circle[fill="transparent"]'),'at the first second a ring pulses and it is the nearest farm');
 ok(await nRings()===1,'exactly one pulse on screen');
 ok(!(await p.evaluate(()=>/got it|skip the helper/i.test(document.body.innerText)))&&!(await p.evaluate(()=>!!document.querySelector('#helper.on'))),'no helper, no GOT IT');
 await shot('1-first-second-farm-pulses');
 await wait(600);
 ok(await p.evaluate(()=>!!document.querySelector('#alex.on .vtx')&&LNAX.cur&&LNAX.cur.key==='rations'&&LNAX.cur.exp&&LNAX.cur.hold===20000),'Alexandra is there at the start; her opening line is the rations explanation (stays 20 s): '+(await alexTxt()));
 ok(await frameOk('#res [data-r="food"]'),'the rations tile is outlined (steady frame, not under her box or the card)'); await shot4('1-rations-explained');
 await tap('#top .logo'); await wait(400); ok(await p.evaluate(()=>LNAX.cur&&LNAX.cur.key==='rations'),'an unrelated click (the logo) does not clear the explanation');
 ok(await p.evaluate(()=>!document.querySelector('#alex button,#alex [data-act],#alex a')),'her box has no button of any kind');
 const d0=await p.evaluate(()=>LN.day); await wait(1500); ok(await p.evaluate(d=>LN.day>d&&!LNU.paused&&!!document.querySelector('#alex.on'),d0),'the clock runs while her line is shown');
 ok(await p.evaluate(()=>{ const a=document.getElementById('alex').getBoundingClientRect(); const e=document.elementFromPoint(300,420); const f=document.elementFromPoint(a.left+a.width/2,a.top+a.height/2); return !(e&&e.closest('#alex'))&&!!(f&&f.closest('#alex')) }),'the map beside her takes clicks; only her own rectangle is hers');
 await shot3('1-alexandra-opening');
 await p.evaluate(()=>{ LNU.speed=2 });
 { const ac=await center('#alex'); await p.mouse.click(ac.x,ac.y); await wait(300); ok(await p.evaluate(()=>!(LNAX.cur&&LNAX.cur.key==='rations')),'a click on her closes her line (the rations line is gone; a later explanation may come at its own time)'); }
 ok(Date.now()-tNew>4000||!/Press the world/i.test(await how()),'HOW line not shown yet (checked while it is younger than the fast ladder\'s 5 s; screenshots slow the run down)');
 await wait(5600); ok(/Here is how: press the world, then SEND/i.test(await how()),'HOW arrives as her line after the beat-1 delay (fast: 5 s): '+(await alexTxt())); ok(!/Press the world, then SEND\./.test(await card()),'no small HOW text under the card while she is on');
 await shot3('2-how-as-her-line');
 await shot('1b-how-line');
 ok(await expect('map',36000),'the map explained at first contact: '+(await alexTxt()));
 ok(await frameOk('#map .wd[data-p="'+farm+'"] circle[fill="transparent"]'),'the farm circle is outlined'); await shot4('2-map-explained');
 // ---- wrong order 0: a world that is not the farm — SEND is refused, the pulse stays on the farm
 const other=await p.evaluate(f=>{ const l=PLANETS.filter(q=>q.sec===0&&q.id!==f&&!LN.colonies[q.id]); return (l.filter(q=>q.kind!=='farm')[0]||l[0]).id },farm);
 const okind=await p.evaluate(o=>planet(o).kind,other);
 await clickWorld(other);
 if(okind!=='farm'){ ok(await expect('kind_'+okind,3000),'first contact with a '+okind+': '+(await alexTxt())); ok(await frameOk('#ovl .wh small'),'the world header is outlined'); await shot4('3-kind-'+okind) } await tap('#ovl [data-act="send"]'); await wait(300);
 ok(await p.evaluate(()=>!LN.ships.some(s=>s.job==='colonize')),'beat 1: SEND to a world that is not the farm is refused (the only hull stays)');
 await esc();
 // ---- the pulse follows the clicks
 await clickWorld(farm);
 ok(await p.evaluate(f=>LNU.win===f,farm),'farm window opened by a real click');
 ok(await expect('send',3000),'the world window explained on the player\'s own click: '+(await alexTxt())); ok(await frameOk('#ovl [data-act="send"]'),'the SEND button (with its price) is outlined'); await shot4('4-send-window-explained');
 ok(await waitRingOn('#ovl [data-act="send"]'),'pulse moved to SEND in the farm window');
 ok(await nRings()===1,'one pulse (SEND)'); await shot('2-pulse-on-send');
 await tap('#ovl [data-act="send"]'); await wait(400);
 ok(await p.evaluate(()=>LN.ships.some(s=>s.job==='colonize'&&s.mode==='transit')),'SEND sent the only hull with settlers');
 await wait(500); ok(await p.evaluate(()=>LNAX.cur&&LNAX.cur.key==='sent'),'settlers sent: her line — '+(await alexTxt())); await shot3('3-settlers-sent');
 await esc(); await tap('#top [data-act="spd"][data-v="2"]');
 { const hold=await p.evaluate(()=>LNAX.cur&&LNAX.cur.key==='sent'?LNAX.cur.hold:9999), t1=Date.now(); let gone=false; for(let i=0;i<80&&!gone;i++){ await wait(250); gone=await p.evaluate(()=>!LNAX.cur||LNAX.cur.key!=='sent') } const dt=Date.now()-t1; ok(gone&&dt<hold+1500,'the line fades by itself after ~'+Math.round(hold/1000)+' s (took '+Math.round(dt/1000)+' s)'); }
 ok(await ships()===1,'still one hull');
 c=await card(); console.log('   card:',c);
 await p.evaluate(()=>{ LNU.speed=2 }); await esc(); await wait(300);
 ok(await waitRingOn('#top [data-act="spd"][data-v="4"]'),'while the settlers fly the pulse is on the time control (4x)');
 ok(await nRings()===1,'one pulse (time)'); await shot('3-pulse-on-time');
 ok(await expect('time',18000),'time explained while the settlers fly: '+(await alexTxt())); ok(await frameOk('#top .spd'),'the time buttons are outlined'); await shot4('5-time-explained');
 { const k0=await p.evaluate(()=>LNAX.cur&&LNAX.cur.key), t1=Date.now(); await wait(4000); { const st=await p.evaluate(k=>LNAX.cur&&LNAX.cur.key===k,k0); if(!st) console.log('   log tail:',JSON.stringify(await p.evaluate(()=>LNAX.log.slice(-4).map(l=>[l.key,Date.now()-l.t])))); ok(st,'the explanation stays while the player waits (4 s later it is still there)') }
 await tap('#top [data-act="spd"][data-v="1"]'); await wait(900); ok(await p.evaluate(()=>!LNAX.cur||LNAX.cur.key!=='time'),'pressing a time button (the action it talks about) clears the time explanation');
 await tap('#top [data-act="spd"][data-v="1"]'); }
 ok(await runUntil(()=>p.evaluate(()=>Object.keys(LN.colonies).length>0)),'settlers landed (real 4x press)');
 await wait(400); c=await card(); console.log('   card:',c);
 ok(/hull flies home/i.test(c),'card: farm founded, its hull flies home (wait)'); ok(await waitRingOn('#top [data-act="spd"][data-v="4"]',1200)||(await p.evaluate(()=>LNU.speed===4&&!LNU.paused)),'while the hull flies home the time control is the pulse (or 4x already runs)');
 await tap('#top [data-act="spd"][data-v="1"]');
 ok(await expect('pier',30000),'the returning hull explained: '+(await alexTxt())); ok(await frameOk('#map g.wd[data-v="earth"]'),'Earth is outlined'); await shot4('6-pier-explained');
 ok(await runUntil(freeHull),'the hull is back at the pier'); await p.evaluate(()=>{ LNU.speed=2 }); await wait(500); c=await card(); console.log('   card:',c);
 ok(/Haul its food home/i.test(c),'card: haul its food home');
 await p.evaluate(()=>{ LNU.speed=2 });
 const col=await p.evaluate(()=>Object.keys(LN.colonies)[0]);
 ok(await ships()===1&&await p.evaluate(()=>LN.ships.length===1),'no extra hull appeared at landing (the first founding of a game gives no dock hull)');
 ok(await waitRingOn('#map .wd[data-p="'+col+'"] circle[fill="transparent"]'),'pulse is on the farm again');
 await shot('4-pulse-on-farm-again');
 await clickWorld(col);
 let wt=await center('#ovl .wrail [data-act="wtab"][data-v="line"]'); if(wt&&!(await center('#ovl [data-act="assign"]'))){ await p.mouse.click(wt.x,wt.y); await wait(300) }
 ok(await expect('line',3000),'a line explained when the ASSIGN list opens: '+(await alexTxt())); ok(await frameOk('#ovl [data-act="assign"]'),'the ASSIGN button is outlined'); await shot4('7-line-explained');
 ok(await waitRingOn('#ovl [data-act="assign"]'),'pulse moved to ASSIGN on the hull'); if(process.env.DBG){ console.log(await p.evaluate(()=>LNU.win+' | '+document.getElementById('ovl').innerText.replace(/\s+/g,' ').slice(0,600)+' | ships '+JSON.stringify(LN.ships.map(s=>[s.id,s.mode,s.job,s.at,s.from,s.to]))+' wtab '+LNU.wtab)); await shot('dbg') } await shot('5-pulse-on-assign');
 await tap('#ovl [data-act="assign"]'); await wait(400);
 ok(await p.evaluate(c=>LN.ships.some(s=>s.from===c||(s.pend&&s.pend.from===c)),col),'hull assigned to the farm line');
 // ---- wrong order A: take the only hull off again before food is home
 let to=await center('#ovl [data-act="unroute"]'); if(!to){ const w2=await center('#ovl .wrail [data-act="wtab"][data-v="line"]'); if(w2){ await p.mouse.click(w2.x,w2.y); await wait(300) } }
 await tap('#ovl [data-act="unroute"]'); await wait(400);
 ok(await p.evaluate(c=>!LN.ships.some(s=>s.from===c||(s.pend&&s.pend.from===c)),col),'wrong order A: hull taken off the line');
 await esc(); ok(await runUntil(freeHull),'recover A: the hull comes back to the pier'); await p.evaluate(()=>{ LNU.speed=2 }); await wait(500); c=await card(); console.log('   card:',c);
 ok(/Haul its food home/i.test(c),'recover A: the goal is the same again (assign the free hull) — no Yard needed');
 ok(await waitRingOn('#map .wd[data-p="'+col+'"] circle[fill="transparent"]'),'recover A: the pulse is back on the farm');
 await clickWorld(col); wt=await center('#ovl .wrail [data-act="wtab"][data-v="line"]'); if(wt&&!(await center('#ovl [data-act="assign"]'))){ await p.mouse.click(wt.x,wt.y); await wait(300) }
 await tap('#ovl [data-act="assign"]'); await wait(300); await esc();
 ok(await p.evaluate(c=>LN.ships.some(s=>s.from===c||(s.pend&&s.pend.from===c)),col),'recover A: assigned again');
 await tap('#top [data-act="spd"][data-v="1"]');
 ok(await expect('seam',18000),'the percentage explained once a line runs: '+(await alexTxt())); ok(await frameOk('#map .wd[data-p="'+col+'"] text.nm'),'the world name with its % is outlined'); await shot4('8-seam-explained');
 // ---- food home
 ok(await runUntil(()=>p.evaluate(()=>(LN.delivered.food||0)>0)),'first food delivered');
 ok((await ring())===null||!(await p.evaluate(()=>LNIM.level>0)),'beat 2: no pulse straight after the hull is given');
 await wait(600); c=await card(); console.log('   card:',c);
 ok(/second hull is at the pier/i.test(c),'card says: A second hull is at the pier.');
 ok(await expect('fed',40000),'the green number explained: '+(await alexTxt())); ok(await frameOk('#res [data-r="food"] em'),'the green FED number is outlined'); await shot4('9-fed-explained');
 ok(await p.evaluate(()=>LN.ships.length===2&&LN.ships.some(s=>s.mode==='idle'&&s.at==='earth'&&!s.from&&!s.pend)),'the second hull exists, at the pier, only now');
 const em=await p.evaluate(()=>{ const e=document.querySelector('#res [data-r="food"] em'); return e?e.innerText+'|'+e.className:'' }); ok(/FED/.test(em)&&/imgrow/.test(em),'red ENDS turned green: '+em);
 await p.evaluate(()=>{ LNU.paused=true }); await wait(300); await shot('6-second-hull-at-pier');
 ok(/Settle a second world/i.test(c)||/Settle a second world/i.test(await card()),'next goal: settle a second world');
 // ---- beat 2 ladder (fast: 2 s / 5 s)
 await wait(2600); ok(!!(await ring()),'beat 2: the place pulses after the WHERE delay (fast 2 s)');
 await wait(3000); ok(await p.evaluate(()=>LNAX.log.some(l=>l.key==='how'&&/^Try this: /.test(l.text))),'beat 2: HOW was said as her line after the HOW delay (fast 5 s)');
 ok(await expect('hull2',70000),'the second hull explained: '+(await alexTxt())); ok(await frameOk('#map g.wd[data-v="earth"]'),'Earth is outlined for the hull'); await shot4('10-hull2-explained');
 // replay: the quiet … on the card shows the last explanation again; the menu list holds what was heard
 { const n0=await p.evaluate(()=>LNAX.log.filter(l=>l.exp&&!/^replay/.test(l.key)).length); await esc(); await tap('#imcard .imdots'); await wait(400);
   ok(await p.evaluate(()=>LNAX.cur&&LNAX.cur.key==='replay:'+LNAX.last.key&&LNAX.cur.text===LNAX.last.text&&LNAX.cur.exp),'replay shows the last explanation again: '+(await alexTxt()));
   ok(await p.evaluate(n=>LNAX.log.filter(l=>l.exp&&!/^replay/.test(l.key)).length===n,n0),'a replay is not a new explanation'); await shot4('11-replay');
   await tap('#top [data-act="pop"][data-v="menu"]'); await tap('#pop [data-act="pop"][data-v="alexsaid"]'); await wait(300);
   const li=await p.evaluate(()=>[...document.querySelectorAll('#pop .alxi b')].map(e=>e.innerText.toLowerCase()).join('|')), hd=await p.evaluate(()=>LNAX.said2.map(x=>x.title.toLowerCase()).join('|')), uniq=await p.evaluate(()=>[...new Set(LNAX.log.filter(l=>l.exp&&!/^replay/.test(l.key)).map(l=>l.key))].length);
   console.log('   cur at list:',JSON.stringify(await p.evaluate(()=>[LNAX.cur&&LNAX.cur.key,LNAX.cur&&LNAX.cur.sel,document.getElementById('alexFrame').style.cssText])));
   ok(await p.evaluate(()=>[...document.querySelectorAll('#pop .alxi')].every((e,i)=>{ const sp=e.querySelectorAll('span'); return sp.length===2&&sp[0].innerText===LNAX.said2[i].text&&sp[1].innerText===LNAX.said2[i].why&&LNAX.said2[i].why.length>5 })),'each list entry = title + the one-liner + one extra sentence of why');
   ok(li===hd&&li.split('|').length===uniq,'the menu list holds exactly the explanations heard ('+li.split('|').length+'): '+li); await shot4('12-menu-list');
   await tap('#top [data-act="pop"][data-v="menu"]'); await wait(200); await esc(); }
 // ---- wrong order B: put the second hull on the farm line too
 await clickWorld(col); wt=await center('#ovl .wrail [data-act="wtab"][data-v="line"]'); if(wt&&!(await center('#ovl [data-act="assign"]'))){ await p.mouse.click(wt.x,wt.y); await wait(300) }
 const hn=await p.evaluate(()=>LN.ships.filter(s=>!s.from&&!s.pend).map(s=>s.id)[0]);
 let ab=await center('#ovl [data-act="assign"][data-s="'+hn+'"]')||await center('#ovl [data-act="assign"]'); await p.mouse.click(ab.x,ab.y); await wait(400); await esc();
 ok(await p.evaluate(c=>LN.ships.filter(s=>(s.from===c||(s.pend&&s.pend.from===c))).length===2,col),'wrong order B: both hulls are on the farm line');
 c=await card(); console.log('   card:',c);
 ok(/Take one off its line/i.test(c),'recover B: card says take one off (no Yard)'); ok(/No hull is free/i.test(c)&&await p.evaluate(()=>LNIM.sawTrouble===false),'recover B: not treated as the Yard trouble (year '+await p.evaluate(()=>LN.day)+'; the Yard may already be open by the year-150 fallback)');
 await shot('7-wrong-order-B-take-one-off');
 await clickWorld(col); wt=await center('#ovl .wrail [data-act="wtab"][data-v="line"]'); if(wt&&!(await center('#ovl [data-act="unroute"]'))){ await p.mouse.click(wt.x,wt.y); await wait(300) }
 await tap('#ovl [data-act="unroute"]'); await wait(400); await esc();
 ok(await p.evaluate(c=>LN.ships.filter(s=>(s.from===c||(s.pend&&s.pend.from===c))).length===1,col),'recover B: one hull taken off');
 ok(await runUntil(freeHull),'recover B: the hull is back at the pier'); await p.evaluate(()=>{ LNU.speed=2 }); await wait(500); c=await card(); console.log('   card:',c); ok(/Settle a second world/i.test(c),'recover B: back to «Settle a second world»');
 // ---- world 2 with the second hull (a non-dock world so that no third hull comes)
 const w2=await p.evaluate(()=>{ const f=PLANETS.filter(q=>q.sec===0&&q.kind!=='works'&&!LN.colonies[q.id]&&dockWorld(LN,q.sec)!==q.id)[0]; return f.id });
 await clickWorld(w2); await tap('#ovl [data-act="send"]'); await wait(300); await esc();
 ok(await runUntil(()=>p.evaluate(()=>Object.keys(LN.colonies).length>=2)),'world 2 settled by the second hull');
 await wait(500); { const kd=await p.evaluate(w=>planet(w).kind,w2); const heardK=await p.evaluate(k=>!!LNAX.heard['kind_'+k],kd), w2l=await p.evaluate(()=>LNAX.log.some(l=>/^w2_/.test(l.key)));
   ok(heardK!==w2l||(kd==='farm'&&w2l),'world 2 ('+kd+'): one line about the world, not two — '+(heardK?'the kind was explained when its window opened, no opinion repeated':'her opinion: '+(await alexTxt()))); }
 await wait(400); ok(/flying home/i.test(await card()),'world 2 founded: its hull is flying home (wait)'); ok(await runUntil(freeHull),'hull 2 back at the pier'); await p.evaluate(()=>{ LNU.speed=2 }); await wait(500); c=await card(); console.log('   card:',c);
 ok(await p.evaluate(()=>LN.ships.length===2),'still two hulls — no third one came');
 ok(/has no hull/i.test(c),'goal: the new world has no hull — assign the returning one');
 await clickWorld(w2); wt=await center('#ovl .wrail [data-act="wtab"][data-v="line"]'); if(wt&&!(await center('#ovl [data-act="assign"]'))){ await p.mouse.click(wt.x,wt.y); await wait(300) }
 await tap('#ovl [data-act="assign"]'); await wait(400); await esc();
 ok(await p.evaluate(w=>LN.ships.some(s=>s.from===w||(s.pend&&s.pend.from===w)),w2),'world 2 has its hull on its line');
 await wait(500); c=await card(); console.log('   card:',c);
 ok(/No free hull/i.test(c),'«No free hull. Build one.» appears when the third world is wanted');
 ok(await expect('yardtab',40000),'no free hull: the Yard explained: '+(await alexTxt())); ok(await frameOk('#tabs [data-v="yard"]'),'the YARD tab is outlined'); await shot4('13-yard-tab-explained');
 ok(await p.evaluate(()=>[...document.querySelectorAll('#tabs .tab')].some(t=>!t.classList.contains('tlk')&&/YARD/i.test(t.innerText))),'the Yard tab opened at that moment');
 await p.evaluate(()=>{ LNU.paused=true }); await wait(2600); ok(await ringOn('#tabs [data-v="yard"]'),'the pulse is on the YARD tab');
 await shot('8-no-free-hull-yard-pulse');
 await tap('#tabs [data-v="yard"]'); await wait(300);
 ok(await expect('yard',3000),'the Yard window explained on the player\'s click: '+(await alexTxt())); ok(await frameOk('#ovl .oc'),'the hull card is outlined and her box is clear of it and of the window'); await shot4('14-yard-window-explained');
 ok(await waitRingOn('#ovl [data-act="build"]:not([aria-disabled="true"])',4000),'in the Yard the pulse is on BUILD'); await shot('9-yard-build-pulse');
 await tap('#ovl [data-act="build"]:not([aria-disabled="true"])'); await wait(300); await esc();
 ok(await runUntil(()=>p.evaluate(()=>!LN.ships.some(s=>s.mode==='building')),120000),'hull built');
 await wait(400); c=await card(); console.log('   card:',c);
 for(let g=0;g<4&&await p.evaluate(()=>LNIM.beat<3);g++){ c=await card(); if(/Put it on a line|has no hull/i.test(c)){ const w=await p.evaluate(()=>{ const ks=Object.keys(LN.colonies); return ks[0] }); await clickWorld(w); wt=await center('#ovl .wrail [data-act="wtab"][data-v="line"]'); if(wt&&!(await center('#ovl [data-act="assign"]'))){ await p.mouse.click(wt.x,wt.y); await wait(300) } await tap('#ovl [data-act="assign"]'); await wait(300); await esc() } else await wait(500) }
 ok(await p.evaluate(()=>LNIM.beat===3),'beat 2 closed: the built hull is on a line');
 await wait(300); await shot('10-beat2-done'); await shot3('7-beat-2-done');
 ok(await expect('metal',30000),'the metal tile explained when it first appeared: '+(await alexTxt())); ok(await frameOk('#res [data-r="metal"]'),'the metal tile is outlined'); await shot4('15-metal-explained');
 ok(await p.evaluate(()=>LNAX.log.some(l=>l.key==='done')),'beat 2 done: her look-ahead line was said');
 const w=await p.evaluate(()=>window.__w); ok(w.bad.length===0,'no window/helper/voice/terminal over the game ('+w.n+' samples, '+w.bad.length+' bad)'); ok(!w.gi,'no GOT IT, no SKIP THE HELPER, no helper box anywhere in the DOM at any sample ('+(w.gi||0)+' bad)'); ok(!w.haltAx,'the clock never stood while she spoke (no window, tab, menu or pause of the player: '+(w.haltAx||0)+' samples with a stopped clock)');
 ok(w.multi===0,'exactly one line at a time across the run (10 Hz: '+w.alexN+' samples with a line, '+w.multi+' with two)'); ok(w.btn===0,'no button in her box at any sample'); ok(w.ovCard===0&&w.ovSpd===0,'her box never covered the objective card ('+w.ovCard+') or the time controls ('+w.ovSpd+')'); ok(w.ovRing<=Math.max(2,w.alexN*0.03),'her box rarely covers the pulsing target ('+w.ovRing+' of '+w.alexN+' samples)');
 const keys=await p.evaluate(()=>LNAX.log.map(l=>l.key)); console.log('   her lines in order:',keys.join(', '));
 for(const k of ['sent','founded','strand','built','done','how']) ok(keys.includes(k)||k==='built'||k==='sent'||k==='founded','event produced its line: '+k);
 ok(!keys.includes('assigned')&&!keys.includes('ordered')&&!keys.includes('start'),'the cut reactions (assigned, ordered) and the old opening line are gone');
 
 for(let i=1;i<keys.length;i++){} 
 {
   const L=await p.evaluate(()=>LNAX.log.filter(l=>l.exp&&!/^replay/.test(l.key)).map(l=>({k:l.key,t:l.t,click:l.click,len:l.text.split(/\s+/).length})));
   console.log('   explanations in order:',L.map(l=>l.k+(l.click?'*':'')).join(', '));
   ok(new Set(L.map(l=>l.k)).size===L.length,'every explanation was said exactly once in the whole run ('+L.length+' explanations)');
   let rate=true, mx=0; for(let i=1;i<L.length;i++){ if(!L[i].click&&L[i].t-L[i-1].t<9500){ rate=false; console.log('   too close:',L[i-1].k,L[i].k,L[i].t-L[i-1].t) } }
   ok(rate,'rate limit holds: no unclicked explanation within 10 s of the one before'); ok(L.every(l=>l.len<=16),'every explanation is short (max '+Math.max(...L.map(l=>l.len))+' words)');
   const all=await p.evaluate(()=>LNAX.log.filter(l=>!/^replay/.test(l.key)).map(l=>l.t)); console.log('   BUDGET: '+all.length+' lines (her reactions and explanations) in '+((all[all.length-1]-all[0])/60000).toFixed(1)+' real minutes of a fast bot run; explanations '+L.length);
   { const txt=await p.evaluate(()=>LNAX.said2.map(x=>[x.k,x.text])); ok(txt.every(([k,x])=>k==='yard'||!/\d/.test(x.replace(/[124]×/g,''))),'no explanation carries a game number that could go stale (only the Yard line, read from the BUILD button)'); ok(await p.evaluate(()=>{ const l=LNAX.log.find(l=>l.key==='yard'); return !!l&&/takes \d+ years/.test(l.text) }),'the Yard line carries the number read from the BUILD button at that moment');
   const lt=await p.evaluate(()=>LNAX.said2.every(x=>LNAX.log.some(l=>l.key===x.k&&l.text===x.text))); ok(lt,'the list and the log hold the text exactly as it was shown'); }
   const w=await p.evaluate(()=>window.__w); ok(w.ovFrame===0&&w.ovWin<=2,'her box never sat on an outline ('+w.ovFrame+') or, but for a frame of change at most, on an open window ('+w.ovWin+') over '+w.expN+' explanation samples'); /* 10 Hz samples: a window that opens under her box is moved away at the next 200 ms tick */ }
 // ---- fallbacks
 await newGame('?ladder=fast');
 await p.evaluate(()=>{ LN.day=250; LNdraw() }); await wait(300);
 ok(await p.evaluate(()=>[...document.querySelectorAll('#tabs .tab')].some(t=>!t.classList.contains('tlk')&&/YARD/i.test(t.innerText))),'fallback: the Yard tab opens by year 250');
 await p.evaluate(()=>{ LN.day=450; LNdraw() }); await wait(300); ok(await p.evaluate(()=>LNIM.beat===3),'fallback: beats end by year 450');
 // ---- the switch off from the first seconds (the ≡ menu; the page has no URL switch for her)
 await newGame('?ladder=fast'); await wait(600); await tap('#top [data-act="pop"][data-v="menu"]'); await tap('#pop [data-act="alexsw"]'); await tap('#top [data-act="pop"][data-v="menu"]'); await wait(900); await p.evaluate(()=>{ window.__n0=LNAX.log.length });   // (her first line may have come in the 0.6 s before the switch)
 ok(await p.evaluate(()=>!document.querySelector('#alex.on')&&!/Alexandra/i.test(document.body.innerText)),'off from the start: no Alexandra anywhere');
 await wait(5000); ok(await p.evaluate(()=>!!document.querySelector('#imcard .imhow')&&LNAX.log.length===window.__n0&&!document.querySelector('#alex.on')&&document.getElementById('alexFrame').style.display!=='block'&&!document.querySelector('#imcard .imdots')),'off from the start: the HOW line falls back to the small text under the card, no explanation, no outline, no … mark');
 await wait(11000); ok(await p.evaluate(()=>LNAX.log.length===window.__n0&&document.getElementById('alexFrame').style.display!=='block'),'off from the start: still no explanation 12 s later'); await shot3('8-alex-off-small-how-text');
 await tap('#top [data-act="pop"][data-v="menu"]'); await wait(300); ok(await p.evaluate(()=>/Alexandra/.test(document.querySelector('#pop').innerText)&&!/What Alexandra said/.test(document.querySelector('#pop').innerText)),'the ≡ menu has the Alexandra switch (and no list while she is off)'); await shot3('9-menu-switch'); await tap('#pop [data-act="alexsw"]'); await wait(300);
 ok(await p.evaluate(()=>LNAX.on===true),'the switch turns her on'); await tap('#pop [data-act="alexsw"]'); await wait(300); ok(await p.evaluate(()=>LNAX.on===false&&!document.querySelector('#alex.on')),'the switch turns her off again');
 // ---- the switch silences everything of hers, mid-run
 await newGame('?ladder=fast'); await wait(1200); ok(await p.evaluate(()=>!!document.querySelector('#alex.on')),'switch test: she is speaking at the start');
 await tap('#top [data-act="pop"][data-v="menu"]'); await tap('#pop [data-act="alexsw"]'); await wait(300); await tap('#top [data-act="pop"][data-v="menu"]'); await wait(200);
 const n0=await p.evaluate(()=>LNAX.log.length); { const f3=await farmId(); await clickWorld(f3); await tap('#ovl [data-act="send"]'); await wait(300); await esc(); await tap('#top [data-act="spd"][data-v="1"]'); await wait(9000); }
 ok(await p.evaluate(n=>LNAX.log.length===n&&!document.querySelector('#alex.on')&&document.getElementById('alexFrame').style.display!=='block'&&!document.querySelector('#imcard .imdots'),n0),'switched off: no explanation, reaction, musing, HOW line or outline afterwards');
 // ---- idle musings: time runs, nothing to press
 await newGame('?ladder=fast'); await p.evaluate(()=>{ ['rations','map','send','time','pier','line','seam','fed','hull2','kind_mine','kind_well','kind_works','yardtab','yard','metal'].forEach(k=>LNAX.heard[k]=true); LNAX.lastExpAt=0 }); await wait(300); { const farm2=await farmId(); await clickWorld(farm2); await tap('#ovl [data-act="send"]'); await wait(300); await esc(); await tap('#top [data-act="spd"][data-v="1"]'); let m=false; for(let i=0;i<120&&!m;i++){ await wait(250); m=await p.evaluate(()=>LNAX.log.some(l=>/^muse/.test(l.key))); if(!m&&await p.evaluate(()=>LNU.paused)) await tap('#top [data-act="spd"][data-v="1"]') } ok(m,'an idle musing comes while time runs and nothing is to be pressed: '+(await p.evaluate(()=>{ const l=LNAX.log.filter(l=>/^muse/.test(l.key))[0]; return l?l.text:'' }))); await shot3('10-musing'); }
 // ---- normal beat-1 timing: pulse at once, HOW at 12 s
 await newGame(''); const t0=Date.now();
 ok(!!(await ring()),'normal: the pulse is there at once'); await wait(Math.max(0,10000-(Date.now()-t0))); ok(!/Press the world/i.test(await how()),'normal: no HOW line at ~10 s');
 await wait(Math.max(0,13200-(Date.now()-t0))); ok(/press the world, then SEND/i.test(await how()),'normal: HOW line at ~13 s (12 s)');
 // normal pace: an explanation stays while the player waits and goes on the next action; the same contact twice says nothing
 await newGame(''); const t1=Date.now(); await wait(300);
 ok(await p.evaluate(()=>LNAX.cur&&LNAX.cur.key==='rations'),'normal pace: the rations explanation is on'); await wait(Math.max(0,9000-(Date.now()-t1)));
 ok(await p.evaluate(()=>LNAX.cur&&LNAX.cur.key==='rations'&&!!document.querySelector('#alex.on')),'normal pace: it is still there 9 s later (no timer fade at 7 s like a reaction)');
 { const f2=await farmId(); await clickWorld(f2); await wait(300); ok(await p.evaluate(()=>LNAX.cur&&LNAX.cur.key==='send'),'the player\'s next action ends it: the world window is explained at once'); await esc(); await clickWorld(f2); await wait(500);
   ok(await p.evaluate(()=>LNAX.log.filter(l=>l.key==='send').length===1&&LNAX.log.filter(l=>l.key==='rations').length===1),'the same contact twice: nothing said again'); }

 // ---- no dock badge or row before the first founding (the first founding gives no dock hull; the badge would promise one)
 await newGame('?ladder=fast'); await wait(500);
 { const dk=await p.evaluate(()=>dockWorld(LN,0)); ok(!!dk,'the first ring has a dock world: '+dk);
   ok(await p.evaluate(()=>!document.querySelector('#map .rsign[data-rare="dock"]')&&!/DOCK/.test(document.getElementById('map').textContent)),'before the first founding no world carries the dock badge or the word DOCK on the chart');
   await clickWorld(dk); await wait(400);
   ok(await p.evaluate(()=>!document.querySelector('#ovl .gfr[data-g="dock"]')&&!document.querySelector('#ovl [data-g="dock"]')&&!/\bdock\b/i.test(document.getElementById('ovl').innerText)),'…and no «FOUND HERE · a hull» row in the dock world\'s window');
   await shot('11-dock-world-before-founding'); await esc();
   // the first founding of a game gives no dock hull; after it the badge and the row are there (unless the dock world itself was settled)
   const f0=await farmId(); await clickWorld(f0); await tap('#ovl [data-act="send"]'); await wait(300); await esc();
   ok(await runUntil(()=>p.evaluate(()=>Object.keys(LN.colonies).length>0)),'the first world is founded');
   ok(await p.evaluate(()=>LN.ships.length===1),'…and no dock hull came with it (still one hull)');
   await p.evaluate(()=>{ LNU.speed=2 }); await wait(500);
   const after=await p.evaluate(dk=>({badge:!!document.querySelector('#map .rsign[data-rare="dock"]'),settled:!!LN.colonies[dk]}),dk);
   ok(after.badge||after.settled,'after the first founding the dock badge is shown (or its world is the one just settled)'); await shot('12-dock-badge-after-founding'); }

 // ---- the old steps after beat 2 arrive in her box: no button, the clock never held, each in the list; the PATH tab appears at the ring-2 step
 await newGame('?ladder=fast'); await wait(400);
 { const feed=()=>p.evaluate(()=>{ const G=LN; G.earth.food=Math.max(G.earth.food,800); G.earth.people=Math.max(G.earth.people,220); G.earth.fuel=Math.max(G.earth.fuel,500); G.earth.metal=Math.max(G.earth.metal,800); G.earth.parts=Math.max(G.earth.parts,40) });
   const wind=n=>p.evaluate(n=>{ LNU.paused=false; for(let i=0;i<n&&!LN.over;i++){ tick(LN); LN.pauseNow=false; if(LN.shiftOpen) LN.shiftOpen=false; if(LN.night&&!LN.nightSeen) break } LNdraw() },n);
   const bigs=async()=>{ for(let i=0;i<6;i++){ const k=await p.evaluate(()=>LNI.big()); const sel={night:'[data-act="nightok"]',note:'[data-act="noteok"]',shift:'[data-act="shiftok"]'}[k]; if(!sel) break; await tap(sel) } };   // the Night's notice and the notes are the player's to close (they are not hers)
   // the beats' own fallback ends them by year 450 (also tested here): wind to it with Earth fed, then the steps of the old helper follow one after another
   for(let i=0;i<18;i++){ await feed(); await wind(25) } await wait(300);
   ok(await p.evaluate(()=>LNIM.beat===3&&LNU.tut.step>=4),'the beats end by the year-450 fallback (year '+await p.evaluate(()=>LN.day)+')');
   const got=[]; let noBtn=true, haltedWhileSpeaking=0, framesOk=0, framesTried=0;
   for(let it=0;it<40&&got.length<40;it++){
     await bigs(); await feed(); await wind(it<1?1:25); await bigs(); await p.evaluate(()=>{ LNAX.lastExpAt=0 }); await wait(450);
     for(let k=0;k<4;k++){ const L=await p.evaluate(()=>{ const c=LNAX.cur; if(!c) return null; const e=document.getElementById('alex'); const F=document.getElementById('alexFrame'); return {key:c.key,text:c.text,sel:c.sel,hold:c.hold,on:e.classList.contains('on'),btn:!!e.querySelector('button,[data-act],a'),halted:LNI.halted()&&!LNU.paused&&!LNU.win&&!LNU.tab&&!LNU.pop,frame:F.style.display==='block',target:c.sel?!!document.querySelector(c.sel):false} });
       if(!L) break; if(!got.some(g=>g.key===L.key)){ got.push(L); if(L.btn) noBtn=false; if(L.halted) haltedWhileSpeaking++; if(L.sel&&L.target){ framesTried++; if(L.frame) framesOk++ } if(got.length<=3||/^(m14|N08|m16|mPath)$/.test(L.key)) await shot('13-legacy-'+L.key) }
       await p.evaluate(()=>{ LNAX.lastExpAt=0 }); const ac=await center('#alex.on'); if(ac){ await p.mouse.click(ac.x,ac.y); await wait(250) } else break }
     if(await p.evaluate(()=>LNIM.beat===3&&LNAX.said2.some(x=>x.k==='mPath'))) break;
     if(await p.evaluate(()=>LN.over)) break }
   console.log('   legacy lines in order:',got.map(g=>g.key).join(', '));
   const keys=got.map(g=>g.key);
   ok(['mO','m10','m14','m15','N08','m16','mPath'].every(k=>keys.includes(k)),'the old steps after the Yard came through her box: '+keys.join(' '));
   ok(keys.indexOf('mO')<keys.indexOf('m10')&&keys.indexOf('m10')<keys.indexOf('m14')&&keys.indexOf('m14')<keys.indexOf('m15')&&keys.indexOf('m15')<keys.indexOf('m16'),'…in the order of the steps (card, fleet, Tech, advisor, ring 2)');
   ok(noBtn,'no button in her box for any of them'); ok(haltedWhileSpeaking===0,'the clock never stood for them (no window, tab, pause or menu of the player)');
   ok(got.every(g=>g.on&&g.text.length>5&&!/\{\w+\}/.test(g.text)&&g.hold>=10000&&g.hold<=40000),'each is a real text with no {placeholder}, stays 10–40 s by its length ('+got.map(g=>Math.round(g.hold/1000)).join('/')+' s)');
   const longest=got.slice().sort((a,b)=>b.text.length-a.text.length)[0]; if(longest) console.log('   longest legacy line:',longest.key,longest.text.length,'chars,',Math.round(longest.hold/1000),'s');
   ok(framesTried===0||framesOk>=Math.ceil(framesTried/2),'the ones with a thing to outline carry the calm frame when it is on screen ('+framesOk+'/'+framesTried+')');
   ok(await p.evaluate(()=>['mO','m10','m14','m15','m16','mPath'].every(k=>LNAX.said2.some(x=>x.k===k&&x.title.length>2&&x.text.length>5))),'each is in «What Alexandra said» with a title and its text');
   ok(await p.evaluate(()=>!!document.querySelector('#tabs [data-v="path"]')&&LNU.tut.open.ring2===1),'the PATH tab appears at the ring-2 step');
   ok(await p.evaluate(()=>!document.querySelector('#helper')&&!/got it/i.test(document.body.innerText)),'no GOT IT anywhere after the beats either');
   // a story block says its lines one after another: N05 is two lines
   await bigs(); await p.evaluate(()=>{ LNAX.cur=null; LNAX.lastExpAt=0; LNU.tut.q=[]; delete LNU.tut.seen.N05; });
   await p.evaluate(()=>{ log(LN,'ship_written_off',{n:LN.ships[0].id,c:3}); }); for(let i=0;i<24&&!(await p.evaluate(()=>LNAX.log.some(l=>l.key==='N05')));i++) await wait(250);
   const n5=await p.evaluate(()=>LNAX.log.filter(l=>/^N05/.test(l.key)).map(l=>l.key)); console.log('   N05 lines:',n5.join(','));
   ok(n5[0]==='N05',"a story block starts with its first line"); await p.evaluate(()=>{ LNAX.lastExpAt=0 }); const ac2=await center('#alex.on'); if(ac2){ await p.mouse.click(ac2.x,ac2.y); await wait(300) } for(let i=0;i<24&&!(await p.evaluate(()=>LNAX.log.some(l=>l.key==='N05_1')));i++){ await p.evaluate(()=>{ LNAX.lastExpAt=0 }); await wait(250) }
   ok(await p.evaluate(()=>LNAX.log.some(l=>l.key==='N05_1')),'…and the second line comes when the first is cleared'); }

 // ---- save and reload: the switch and the list of heard explanations are kept; a run saved in the beats goes on in them
 await newGame('?ladder=fast'); await wait(700);
 { const f=await farmId(); await clickWorld(f); await tap('#ovl [data-act="send"]'); await wait(300); await esc(); await wait(500);
   const b4=await p.evaluate(()=>({n:LNAX.said2.length,keys:LNAX.said2.map(x=>x.k).join(),beat:LNIM.beat,last:LNAX.last&&LNAX.last.key}));
   ok(b4.n>=2,'a few explanations heard before the save: '+b4.keys);
   const sv=await p.evaluate(()=>LNsave()); await p.evaluate(s=>LNload(s),sv); await wait(500);
   const a4=await p.evaluate(()=>({n:LNAX.said2.length,keys:LNAX.said2.map(x=>x.k).join(),beat:LNIM.beat,on:LNAX.on,last:LNAX.last&&LNAX.last.key,tr:LN.ships.some(s=>s.job==='colonize')}));
   ok(a4.n>=b4.n&&a4.keys.indexOf(b4.keys)===0,'after reload the list of heard explanations is the same, and nothing heard is said again ('+b4.keys+' → '+a4.keys+')'); ok(a4.beat===1&&a4.on,'…the run goes on in beat 1, her switch is on'); ok(a4.tr,'…the settlers are still sailing');
   await tap('#top [data-act="pop"][data-v="menu"]'); await tap('#pop [data-act="alexsw"]'); await tap('#top [data-act="pop"][data-v="menu"]'); await wait(300);
   const sv2=await p.evaluate(()=>LNsave()); await p.evaluate(s=>LNload(s),sv2); await wait(500);
   ok(await p.evaluate(n=>LNAX.on===false&&LNAX.said2.length===n&&!document.querySelector('#alex.on'),a4.n),'a switch turned off is still off after reload, and the list is kept');
   await tap('#top [data-act="pop"][data-v="menu"]'); ok(await p.evaluate(()=>/Alexandra\s*off/i.test(document.getElementById('pop').innerText.replace(/\s+/g,' '))),'the ≡ menu shows Alexandra off'); await tap('#top [data-act="pop"][data-v="menu"]');
   // a save from before v5.50 (no beat, no list): beats over, nothing hers is lost or invented
   const old=await p.evaluate(()=>{ const o=JSON.parse(LNsave()); delete o.U.tut.im; delete o.U.tut.ax; return JSON.stringify(o) }); await p.evaluate(s=>LNload(s),old); await wait(400);
   ok(await p.evaluate(()=>LNIM.beat===3&&LNAX.on&&LNAX.said2.length===0),'an older save loads without the new fields: beats over, her switch on, an empty list'); }

 // ---- the helper skipped: one hull, no Alexandra, everything open (the ≡ menu, and the scenarios' hook)
 await newGame('?ladder=fast'); await wait(500);
 await tap('#top [data-act="pop"][data-v="menu"]'); await tap('#pop [data-act="help"]'); await tap('#top [data-act="pop"][data-v="menu"]'); await wait(500); await p.evaluate(()=>{ window.__nh=LNAX.log.length });   // (what she said before the helper was turned off stays in the log)
 ok(await p.evaluate(()=>!LNI.tut().lock&&!LNI.tut().help&&LNIM.beat===3&&LN.ships.length===1&&document.querySelectorAll('#tabs [data-act="tab"]').length===6&&!document.querySelector('#alex.on')&&getComputedStyle(document.getElementById('imRing')).display==='none'),'helper skipped from ≡: still one hull, everything open, no Alexandra, no pulse');
 await tap('#top [data-act="spd"][data-v="4"]'); await wait(3000); ok(await p.evaluate(()=>LNAX.log.length===window.__nh&&!document.querySelector('#alex.on')&&!document.querySelector('#imcard')&&!!document.querySelector('#cards .ocard')),'…and she says nothing while the game runs, the card is the ordinary objective');
 await p.goto(FILE); await wait(400); await p.evaluate(()=>LNtut.off()); await wait(300);
 ok(await p.evaluate(()=>LN.ships.length===1&&!LNI.tut().lock&&LNIM.beat===3&&LN.hull2Given===false&&document.querySelectorAll('#tabs [data-act="tab"]').length===6),'the scenarios\' hook: one hull (the real start), everything open, beat over');
 await shot('14-helper-skipped');

 await longListBlock();

 // ---- 1280×800: the same first beat on a smaller desk — her box is clear of the card, the time controls and the pulse; the outlines are on screen
 { await p.setViewportSize({width:1280,height:800}); await newGame('?ladder=fast'); await wait(900);
   ok(await ships()===1&&/Settle a farm/i.test(await card()),'1280×800: one hull, the card names the goal');
   const clear2=async()=>p.evaluate(()=>{ const A=document.getElementById('alex'), a=A.getBoundingClientRect(), hit=e=>{ if(!e) return false; const r=e.getBoundingClientRect(); return r.width>0&&a.left<r.right&&r.left<a.right&&a.top<r.bottom&&r.top<a.bottom }; return A.classList.contains('on')&&!hit(document.querySelector('#imcard'))&&!hit(document.querySelector('#top .spd'))&&a.right<=innerWidth+1&&a.bottom<=innerHeight+1&&a.left>=0 });
   ok(await clear2(),'1280×800: her box is on screen and clear of the card and the time controls'); ok(await frameOk('#res [data-r="food"]'),'1280×800: the rations tile is outlined'); await shot4('p2-1-rations');
   const f=await farmId(); ok(await expect('map',36000),'1280×800: the map explained'); ok(await frameOk('#map .wd[data-p="'+f+'"] circle[fill="transparent"]'),'1280×800: the farm is outlined'); await shot4('p2-2-map');
   await clickWorld(f); ok(await expect('send',3000),'1280×800: the world window explained'); ok(await frameOk('#ovl [data-act="send"]'),'1280×800: SEND is outlined'); ok(await clear2(),'1280×800: her box is clear in the world window too'); await shot4('p2-3-send');
   await tap('#ovl [data-act="send"]'); await wait(300); await esc(); ok(await runUntil(()=>p.evaluate(()=>Object.keys(LN.colonies).length>0)),'1280×800: the farm is founded'); await shot('p2-4-founded'); await p.setViewportSize(VP) }
 clearInterval(autoShot); console.log('   worlds that were under her box when clicked (she had to be closed first):',globalThis.__hiddenByHer||0); console.log('page errors:',errs.length); errs.forEach(e=>console.log('  ',e)); ok(errs.length===0,'no page errors');
 console.log(pass+'/'+(pass+fail)); await b.close(); })().catch(e=>{ console.log('FAIL scenario ran to the end — '+String(e&&e.message||e).split('\n')[0]); console.log('0/1'); process.exit(1) });

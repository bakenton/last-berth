// Makes design/notes-mock/index.html — a one-file overview for the phone: real screenshots of every variant on a real success and a real refusal.
// Round 2 (variants NOW / 1 / 2); round 1 is shots-r1.js + index-r1.html.
// Run from the repository root, after make.js:  node design/notes-mock/shots.js
const fs=require('fs'), path=require('path');
const root=path.resolve(__dirname,'..','..');
process.env.LB_WORK=__dirname;
const {chromium}=require(path.join(root,'node_modules','playwright'));
const UI=require(path.join(root,'tools','pw-ui.js'));
const clip=async(p,x,y,w,h)=>'data:image/jpeg;base64,'+(await p.screenshot({type:'jpeg',quality:82,clip:{x,y,width:w,height:h}})).toString('base64');

(async()=>{ const b=await chromium.launch(); const S={}; let geo='';
  for(const V of ['NOW','1','2']){
    const p=await UI.newPage(b,{vp:{width:1600,height:1000},file:'LAST-BERTH-notes-mock.html'}); const u=UI.ui(p);
    await u.start('en',11); await p.waitForTimeout(300); await p.evaluate(v=>NMOCK.set(v),V);
    await u.openWorld('w4'); await p.waitForTimeout(150);
    const s=await p.evaluate(()=>{ const r=document.querySelector('#ovl [data-act="send"]').getBoundingClientRect(); return {x:r.left+r.width/2+60,y:r.top+r.height/2} });
    if(V==='1') S.before=await clip(p,540,440,610,290);
    await p.mouse.click(s.x,s.y); await p.waitForTimeout(450);
    if(V==='NOW') geo=await p.evaluate(y=>{ const t=document.querySelector('#toasts .toast'), r=t.getBoundingClientRect(); return {gap:Math.round(y-(r.top+r.height/2)),px:getComputedStyle(t).fontSize} },s.y);
    S[V+'ok']= V==='NOW' ? await clip(p,540,100,610,640) : await clip(p,540,120,610,600);
    await p.waitForTimeout(4600);
    let off=null; const ids=await p.evaluate(()=>[...document.querySelectorAll('#map .wd[data-p]')].map(e=>e.dataset.p));
    for(const id of ids){ if(id==='w4'||!(await u.openWorld(id))) continue; await p.waitForTimeout(120);
      off=await p.evaluate(()=>{ const e=[...document.querySelectorAll('#ovl [aria-disabled="true"]')].find(e=>e.getClientRects().length); if(!e) return null; const r=e.getBoundingClientRect(); return {x:r.left+r.width/2-80,y:r.top+r.height/2} });
      if(off) break;
      if(await p.evaluate(()=>!!document.querySelector('#ovl [data-act="send"]'))){ await u.tap('#ovl [data-act="send"]'); await p.waitForTimeout(200) } }
    await p.waitForTimeout(4600);
    if(!off) throw new Error('no refusing button for '+V);
    await p.mouse.click(off.x,off.y); await p.waitForTimeout(450);
    S[V+'no']= V==='NOW' ? await clip(p,540,100,610,580) : await clip(p,540,400,610,290);
    if(V!=='NOW'){ await p.keyboard.press('Escape'); await p.waitForTimeout(150);   // a small button: the «?» of a card, shown through the mock's own demo call
      await u.openWorld('w9'); await p.waitForTimeout(200);
      const q=await p.evaluate(()=>{ const e=document.querySelector('#ovl [data-act="whelp"]'); if(!e) return null; const r=e.getBoundingClientRect(); return [r.left,r.top,r.width,r.height] });
      if(q){ await p.evaluate(a=>NMOCK.demo(a[0],a[1],a[2],a[3],'Not enough fuel at Earth — 58 short.','bad'),q); await p.waitForTimeout(250); S[V+'small']=await clip(p,850,100,410,150) } }
    if(p.errs.length) throw new Error(V+' page errors: '+p.errs.join(' ; '));
    await p.close() }
  await b.close();
  const img=(src,alt)=>src?'<img src="'+src+'" alt="'+alt+'">':'';
  const html=`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Small notes — round 2</title>
<style>
:root{--bg:#0B0B0C;--pan:#141417;--ln:#2E2E33;--ink:#F2F1EC;--mid:#9C9B95;--ppl:#FFD23F;--food:#3DDC84;--red:#FF2A1A}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.45 system-ui,-apple-system,"Segoe UI",sans-serif}
main{max-width:760px;margin:0 auto;padding:20px 16px 60px}
h1{font-size:24px;margin:0 0 6px;letter-spacing:.02em}h2{font-size:19px;margin:38px 0 4px;display:flex;gap:10px;align-items:baseline}
h2 b{background:var(--ppl);color:#0B0B0C;padding:1px 10px;font-size:15px}h2.now b{background:var(--ln);color:var(--ink)}
h3{font-size:12px;letter-spacing:.14em;color:var(--mid);margin:16px 0 6px;font-weight:600}
p{margin:6px 0}.lead{color:var(--mid)}.fact{border-left:3px solid var(--ppl);padding:6px 0 6px 12px;margin:14px 0}
img{display:block;width:100%;height:auto;border:1px solid var(--ln);margin:0 0 6px}
ul{margin:6px 0;padding-left:20px}li{margin:3px 0}.plus{color:var(--food)}.minus{color:#FF8A80}
.pick{border:1px solid var(--food);padding:12px 14px;margin-top:38px}.pick h2{margin-top:0}
code{background:var(--pan);padding:1px 5px;font-size:14px;word-break:break-all}
</style></head><body><main>
<h1>Small notes — round 2</h1>
<p class="lead">Your words, 27.11: “i wanna see notification close as possible at button which i clicked and notification must be easy to see like contrast”.</p>
<p class="fact">Now the note is <b>${geo.gap} px away</b> from the button, in ${geo.px} grey text. In both new variants it is <b>0 px away</b>: a plate filled with green or red, with dark 16 px text.</p>
<p>All pictures are real screenshots of v5.45. The words are the same game messages. Sounds are not touched.</p>

<h2 class="now"><b>NOW</b> as in the game</h2>
<h3>IT WORKED</h3>${img(S.NOWok,'Now: the note is at the top of the window, the button is at the bottom')}
<h3>THE BUTTON SAYS NO</h3>${img(S.NOWno,'Now: the red note is at the top, far from the button')}

<h2><b>1</b> On the button</h2>
<p>The button itself turns into the answer for 3–4 seconds: green with a tick, or red with the reason. Then the button comes back.</p>
<h3>BEFORE THE PRESS</h3>${img(S.before,'The card before the press, with the Send settlers button')}
<h3>IT WORKED</h3>${img(S['1ok'],'1: a green plate exactly where the button was')}
<h3>THE BUTTON SAYS NO</h3>${img(S['1no'],'1: the button is covered by a red plate with the reason')}
<h3>A SMALL BUTTON</h3>${img(S['1small'],'1: the plate is wider than a small button and covers it')}
<ul><li><span class="plus">+</span> It cannot be closer: the answer is where your eyes and the cursor already are.</li><li><span class="plus">+</span> Nothing else on the card is covered.</li><li><span class="minus">−</span> For 3–4 seconds you do not see the button's own name. You can still press it.</li><li><span class="minus">−</span> On a small button the plate is wider than the button and covers its neighbours.</li></ul>

<h2><b>2</b> Stuck to the button</h2>
<p>The same plate, but it sits on the top edge of the button, and the button gets a frame of the same colour. The button's name stays visible.</p>
<h3>IT WORKED</h3>${img(S['2ok'],'2: a green plate on the top edge of where the button was')}
<h3>THE BUTTON SAYS NO</h3>${img(S['2no'],'2: a red plate on the top edge of the button, the button has a red frame')}
<h3>A SMALL BUTTON</h3>${img(S['2small'],'2: the plate sits next to a small button')}
<ul><li><span class="plus">+</span> You see both the button and the answer.</li><li><span class="minus">−</span> For 3–4 seconds it covers the line above the button (here: the price).</li></ul>

<div class="pick"><h2>My pick: 1</h2>
<p>It is what you asked for, taken to the end: zero distance, full colour. It also covers nothing but the button itself.</p>
<p>What I would still check with you: on 18.11 you rejected red toasts. Those were news from the game. This one is only the answer to your own press, so I think it is a different case — but it is your call.</p></div>

<h2 class="now">Try it in the real game</h2>
<p>On the PC, open <code>design/notes-mock/LAST-BERTH-notes-mock.html</code>. It is a copy of v5.45. In the bottom left corner there is a switch: <b>NOW · 1 · 2</b>. Play as usual and press buttons.</p>
</main></body></html>`;
  fs.writeFileSync(path.join(__dirname,'index.html'),html,{encoding:'utf8'});
  console.log('index.html '+(html.length/1024).toFixed(0)+' KB · note is '+geo.gap+' px from the press, text '+geo.px+' · small-button shots: '+(S['1small']?'yes':'NO')+' '+(S['2small']?'yes':'NO'));
})().catch(e=>{ console.error('FAILED',e.message); process.exit(1) });

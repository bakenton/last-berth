// Makes design/notes-mock/index.html — a one-file overview for the phone: real screenshots of every variant on a real success and a real refusal.
// Run from the repository root, after make.js:  node design/notes-mock/shots.js
const fs=require('fs'), path=require('path');
const root=path.resolve(__dirname,'..','..');
process.env.LB_WORK=__dirname;
const {chromium}=require(path.join(root,'node_modules','playwright'));
const UI=require(path.join(root,'tools','pw-ui.js'));
const clip=async(p,x,y,w,h)=>'data:image/jpeg;base64,'+(await p.screenshot({type:'jpeg',quality:80,clip:{x,y,width:w,height:h}})).toString('base64');

(async()=>{ const b=await chromium.launch(); const S={}; let geo='';
  for(const V of ['NOW','A','B','C']){
    const p=await UI.newPage(b,{vp:{width:1600,height:1000},file:'LAST-BERTH-notes-mock.html'}); const u=UI.ui(p);
    await u.start('en',11); await p.waitForTimeout(300); await p.evaluate(v=>NMOCK.set(v),V);
    await u.openWorld('w4'); await p.waitForTimeout(150);
    const s=await p.evaluate(()=>{ const r=document.querySelector('#ovl [data-act="send"]').getBoundingClientRect(); return {x:r.left+r.width/2+60,y:r.top+r.height/2} });
    await p.mouse.click(s.x,s.y); await p.waitForTimeout(450);
    if(V==='NOW') geo=await p.evaluate(y=>{ const t=document.querySelector('#toasts .toast'), r=t.getBoundingClientRect(); return {gap:Math.round(y-(r.top+r.height/2)),px:getComputedStyle(t).fontSize} },s.y);
    S[V+'ok']= V==='B' ? [await clip(p,640,52,320,60),await clip(p,1280,52,320,60),await clip(p,540,120,610,620)]
             : V==='C' ? [await clip(p,500,120,690,810)] : [await clip(p,540,100,610,640)];
    await p.waitForTimeout(5000);
    let off=null; const ids=await p.evaluate(()=>[...document.querySelectorAll('#map .wd[data-p]')].map(e=>e.dataset.p));
    for(const id of ids){ if(id==='w4'||!(await u.openWorld(id))) continue; await p.waitForTimeout(120);
      off=await p.evaluate(()=>{ const e=[...document.querySelectorAll('#ovl [aria-disabled="true"]')].find(e=>e.getClientRects().length); if(!e) return null; const r=e.getBoundingClientRect(); return {x:r.left+r.width/2-80,y:r.top+r.height/2} });
      if(off) break;
      if(await p.evaluate(()=>!!document.querySelector('#ovl [data-act="send"]'))){ await u.tap('#ovl [data-act="send"]'); await p.waitForTimeout(200) } }
    await p.waitForTimeout(5000);
    if(!off) throw new Error('no refusing button for '+V);
    await p.mouse.click(off.x,off.y); await p.waitForTimeout(450);
    S[V+'no']= V==='C' ? [await clip(p,500,380,690,550)] : V==='NOW' ? [await clip(p,540,100,610,580)] : [await clip(p,540,400,610,290)];
    if(p.errs.length) throw new Error(V+' page errors: '+p.errs.join(' ; '));
    await p.close() }
  await b.close();
  const img=(src,alt)=>'<img src="'+src+'" alt="'+alt+'">';
  const html=`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Small notes — 3 variants</title>
<style>
:root{--bg:#0B0B0C;--pan:#141417;--ln:#2E2E33;--ink:#F2F1EC;--mid:#9C9B95;--ppl:#FFD23F;--food:#3DDC84;--red:#FF2A1A}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.45 system-ui,-apple-system,"Segoe UI",sans-serif}
main{max-width:760px;margin:0 auto;padding:20px 16px 60px}
h1{font-size:24px;margin:0 0 6px;letter-spacing:.02em}h2{font-size:19px;margin:38px 0 4px;display:flex;gap:10px;align-items:baseline}
h2 b{background:var(--ppl);color:#0B0B0C;padding:1px 9px;font-size:15px}h2.now b{background:var(--ln);color:var(--ink)}
h3{font-size:12px;letter-spacing:.14em;color:var(--mid);margin:16px 0 6px;font-weight:600}
p{margin:6px 0}.lead{color:var(--mid)}.fact{border-left:3px solid var(--ppl);padding:6px 0 6px 12px;margin:14px 0}
img{display:block;width:100%;height:auto;border:1px solid var(--ln);margin:0 0 6px}.two{display:grid;grid-template-columns:1fr 1fr;gap:6px}
ul{margin:6px 0;padding-left:20px}li{margin:3px 0}.plus{color:var(--food)}.minus{color:#FF8A80}
.pick{border:1px solid var(--food);padding:12px 14px;margin-top:38px}.pick h2{margin-top:0}
code{background:var(--pan);padding:1px 5px;font-size:14px;word-break:break-all}
</style></head><body><main>
<h1>Small notes — 3 variants</h1>
<p class="lead">Your words, 26.11: “this little notifications are hard to see. So could delete or redesign this mechanic”.</p>
<p class="fact">Why it is hard to see now: the note appears <b>${geo.gap} px above the button</b> you pressed, in ${geo.px} text, for 3.6 seconds. Your eyes are on the button, the answer is at the top of the map.</p>
<p>All pictures are real screenshots of v5.45. The note is the same game message — only the place and the shape change. Sounds are not touched.</p>

<h2 class="now"><b>NOW</b> as in the game</h2>
<h3>IT WORKED</h3>${img(S.NOWok[0],'Now: the note is at the top of the window, the button is at the bottom')}
<h3>THE BUTTON SAYS NO</h3>${img(S.NOWno[0],'Now: the red note is at the top, far from the button')}

<h2><b>A</b> Note at the button</h2>
<p>The same words, but right above the place you pressed. The button gets a green or red frame for a moment.</p>
<h3>IT WORKED</h3>${img(S.Aok[0],'A: green note above the pressed button')}
<h3>THE BUTTON SAYS NO</h3>${img(S.Ano[0],'A: red note above the pressed button')}
<ul><li><span class="plus">+</span> Nothing is lost: same words, next to your hand.</li><li><span class="minus">−</span> You still read a sentence after every press.</li><li><span class="minus">−</span> For 3 seconds it covers what is above the button.</li></ul>

<h2><b>B</b> Numbers answer</h2>
<p>When it worked: a green tick where you pressed, and the price shows next to the resources at the top. No sentence. Words come only when the button says no (as in A), or when something you did not expect happened.</p>
<h3>IT WORKED — THE RESOURCES</h3><div class="two">${img(S.Bok[0],'B: fuel 182, minus 58')}${img(S.Bok[1],'B: people 62, minus 50')}</div>
<h3>IT WORKED — THE BUTTON</h3>${img(S.Bok[2],'B: green tick where the button was; the card already shows the settlers on the way')}
<h3>THE BUTTON SAYS NO</h3>${img(S.Bno[0],'B: red note above the pressed button, same as A')}
<ul><li><span class="plus">+</span> Nothing to read when all is fine. The card itself already shows “settlers on the way”.</li><li><span class="plus">+</span> You see what the press cost, at the place where you read resources anyway.</li><li><span class="minus">−</span> If a press costs nothing, the tick is the only answer.</li><li><span class="minus">−</span> Work: every “it worked” message must be marked by hand as plain or as a surprise. In this mock-up it is a rough guess.</li></ul>

<h2><b>C</b> One big line</h2>
<p>One fixed place low on the screen, big text, for every answer. You always know where to look.</p>
<h3>IT WORKED</h3>${img(S.Cok[0],'C: big green line low on the screen')}
<h3>THE BUTTON SAYS NO</h3>${img(S.Cno[0],'C: big red line low on the screen')}
<ul><li><span class="plus">+</span> You cannot miss it.</li><li><span class="minus">−</span> It is far from your hand again, only bigger.</li><li><span class="minus">−</span> A big band on every press gets tiring. It is close to the “strips” you rejected on 18.11.</li></ul>

<div class="pick"><h2>My pick: B</h2>
<p>It fits your pillar “easy to read metrics”: the answer is a number at the resources, not a sentence. And it follows the Clash of Clans way you chose on 18.11: the thing itself shows what happened.</p>
<p>One more thing I saw: when a button says no, the card often already tells why in red (“No free hull at Earth.”). So the note repeats it. If you pick A or B, I would check each refusal and keep the note only where the card is silent.</p></div>

<h2 class="now">Try it in the real game</h2>
<p>On the PC, open <code>design/notes-mock/LAST-BERTH-notes-mock.html</code>. It is a copy of v5.45. In the bottom left corner there is a switch: <b>NOW · A · B · C</b>. Play as usual and press buttons.</p>
</main></body></html>`;
  fs.writeFileSync(path.join(__dirname,'index.html'),html,{encoding:'utf8'});
  console.log('index.html '+(html.length/1024).toFixed(0)+' KB · note is '+geo.gap+' px above the press, text '+geo.px);
})().catch(e=>{ console.error('FAILED',e.message); process.exit(1) });

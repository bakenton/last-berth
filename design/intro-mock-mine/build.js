// Builds design/intro-mock-mine/intro-mock-mine.html from the CURRENT work/ (copy in a temp dir + inline patches; work/ is not touched).
// node design/intro-mock-mine/build.js      (needs python 3 for tools/build.py)
const fs=require('fs'), path=require('path'), os=require('os'), cp=require('child_process');
const ROOT=path.resolve(__dirname,'..','..'), TMP=path.join(os.tmpdir(),'lb-mine-build');
fs.rmSync(TMP,{recursive:true,force:true}); fs.mkdirSync(TMP,{recursive:true});
for(const f of ['core.js','ui.js','menu.js','live.html','new-texts.tsv','changed-texts.tsv']) fs.copyFileSync(path.join(ROOT,'work',f),path.join(TMP,f));
fs.cpSync(path.join(ROOT,'work','web'),path.join(TMP,'web'),{recursive:true,filter:s=>!/[\\/]music([\\/]|$)/.test(s)});   // light build: no music
const rd=f=>fs.readFileSync(path.join(TMP,f),'utf8'), wr=(f,t)=>fs.writeFileSync(path.join(TMP,f),t);
const P=require('./patches.js');
for(const [file,list] of Object.entries(P)){ let s=rd(file);
  for(const [a,b] of list){ const n=s.split(a).length-1; if(n!==1) throw new Error(file+': anchor found '+n+'x: '+a.slice(0,70)); s=s.replace(a,()=>b) }
  wr(file,s) }
const py=process.env.PYTHON||'python3';
const r=cp.spawnSync(py,['../../../tools/build.py'].map(x=>path.resolve(ROOT,'tools/build.py')),{cwd:TMP,encoding:'utf8'});
process.stdout.write(r.stdout||''); process.stderr.write(r.stderr||''); if(r.status) process.exit(r.status);
fs.copyFileSync(path.join(TMP,'page.html'),path.join(__dirname,'intro-mock-mine.html'));
console.log('built',fs.statSync(path.join(__dirname,'intro-mock-mine.html')).size,'bytes');

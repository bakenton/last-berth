// Measures every stock sound in design/sound/stock/<pack>/ and writes design/sound/stock/meta.js (window.STOCK = [...]) for board.html.
// Run from the repository root:  node design/sound/measure.js
// Decoding is done by a headless browser (no ffmpeg on this machine). Per sound: t0 — where the sound starts (leading silence),
// sec — its length without silence, peak, rms, low — share of energy under 300 Hz, hz — rough centre (zero crossings).
const fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..', '..');
const stock = path.join(__dirname, 'stock');
const { chromium } = require(path.join(root, 'node_modules', 'playwright'));
const PACKS = { 'kenney-scifi': 'Kenney', 'rubberduck-60': 'rubberduck 60', 'rubberduck-50': 'rubberduck 50', 'circlerun-hitech': 'Circlerun' };

function walk(dir, out) { for (const n of fs.readdirSync(dir)) { const p = path.join(dir, n); if (fs.statSync(p).isDirectory()) walk(p, out); else if (/\.(ogg|wav|mp3)$/i.test(n)) out.push(p); } return out; }

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.setContent('<!doctype html><title>measure</title>');
  const rows = [];
  for (const pack of Object.keys(PACKS)) {
    for (const file of walk(path.join(stock, pack), []).sort()) {
      const b64 = fs.readFileSync(file).toString('base64');
      const m = await page.evaluate(async (b64) => {
        const bin = atob(b64), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
        const C = window.__c || (window.__c = new (window.OfflineAudioContext)(1, 44100, 44100));
        let buf; try { buf = await C.decodeAudioData(u.buffer); } catch (e) { return { err: String(e) }; }
        const n = buf.length, sr = buf.sampleRate, d = new Float32Array(n);
        for (let ch = 0; ch < buf.numberOfChannels; ch++) { const x = buf.getChannelData(ch); for (let i = 0; i < n; i++) d[i] += x[i] / buf.numberOfChannels; }
        let pk = 0; for (let i = 0; i < n; i++) { const a = Math.abs(d[i]); if (a > pk) pk = a; }
        const thr = Math.max(0.003, pk * 0.02); let a0 = 0, a1 = n - 1;
        while (a0 < n && Math.abs(d[a0]) < thr) a0++; while (a1 > a0 && Math.abs(d[a1]) < thr) a1--;
        const len = Math.max(1, a1 - a0); let sq = 0, lo = 0, y = 0, z = 0; const k = Math.exp(-2 * Math.PI * 300 / sr);
        for (let i = a0; i < a1; i++) { sq += d[i] * d[i]; y = (1 - k) * d[i] + k * y; lo += y * y; if (i > a0 && (d[i] >= 0) !== (d[i - 1] >= 0)) z++; }
        return { t0: +(a0 / sr).toFixed(3), sec: +(len / sr).toFixed(2), full: +(n / sr).toFixed(2), peak: +pk.toFixed(3), rms: +Math.sqrt(sq / len).toFixed(4), low: +(sq ? lo / sq : 0).toFixed(2), hz: Math.round(z / 2 / (len / sr)) };
      }, b64);
      const rel = path.relative(stock, file).replace(/\\/g, '/');
      if (m.err) { console.log('SKIP ' + rel + ' — ' + m.err); continue; }
      rows.push(Object.assign({ f: rel, p: PACKS[pack], n: path.basename(file).replace(/\.(ogg|wav|mp3)$/i, '') }, m));
    }
  }
  await browser.close();
  fs.writeFileSync(path.join(stock, 'meta.js'), '/* made by design/sound/measure.js — do not edit by hand */\nwindow.STOCK=' + JSON.stringify(rows).replace(/\},\{/g, '},\n{') + ';\n', { encoding: 'utf8' });
  const band = s => s < 0.3 ? 'short' : s < 1.2 ? 'medium' : s < 5 ? 'long' : 'loop';
  const cnt = {}; rows.forEach(r => { const k = band(r.sec); cnt[k] = (cnt[k] || 0) + 1; });
  console.log(rows.length + ' sounds · ' + JSON.stringify(cnt) + ' · low>=0.5: ' + rows.filter(r => r.low >= 0.5).length);
  rows.slice().sort((a, b) => b.low - a.low).slice(0, 14).forEach(r => console.log('  ' + r.low + ' ' + r.sec + 's ' + r.hz + 'Hz ' + r.f));
})().catch(e => { console.error('FAILED', e.message); process.exit(1); });

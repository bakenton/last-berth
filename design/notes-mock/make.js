// Makes the playable notes mock-up: a COPY of the game page with design/notes-mock/notes-mock.js added at the end.
// Run from the repository root:  node design/notes-mock/make.js [play/LAST-BERTH-vX.YY.html]
// Output: design/notes-mock/LAST-BERTH-notes-mock.html (about 16 MB — do not commit). The game in play/ and work/ is not touched.
const fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..', '..');
const src = path.resolve(root, process.argv[2] || 'play/LAST-BERTH-v5.45.html');
let html = fs.readFileSync(src, 'utf8');
const js = fs.readFileSync(path.join(__dirname, 'notes-mock.js'), 'utf8');
if (/<\/script/i.test(js)) throw new Error('notes-mock.js must not contain a closing script tag');
const add = '\n<script>\n' + js + '\n</script>\n';
const i = html.lastIndexOf('</body>');
html = i >= 0 ? html.slice(0, i) + add + html.slice(i) : html + add;
const out = path.join(__dirname, 'LAST-BERTH-notes-mock.html');
fs.writeFileSync(out, html, { encoding: 'utf8' });
console.log('from ' + path.basename(src) + ' → ' + path.relative(root, out) + ' · ' + (fs.statSync(out).size / 1048576).toFixed(1) + ' MB · injected at ' + (i >= 0 ? '</body>' : 'end of file'));

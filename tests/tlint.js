// dialogue plan item 96: the dialogue linter finds nothing (doubled words, double spaces, stray punctuation,
// unbalanced quotes, emoji without our own icon, over-long lines and option sets outside 2 to 4)
const { execFileSync } = require('child_process');
let r; try { r = JSON.parse(execFileSync('node', [__dirname + '/../tools/dlglint.mjs', '--json'], { encoding: 'utf8' })); } catch (e) { r = JSON.parse(e.stdout || '{"findings":[["?","linter crashed",""]]}'); }
console.log(r.strings + ' strings, ' + r.choices + ' choices'); r.findings.slice(0, 20).forEach((f) => console.log(' - ' + f.join(' :: ').slice(0, 200)));
if (r.strings < 5000) r.findings.push(['', 'too few strings read', '']);
console.log(r.findings.length ? 'ERRORS ' + r.findings.length + ' findings' : 'no errors'); process.exit(r.findings.length ? 1 : 0);

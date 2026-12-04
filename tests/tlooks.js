// looks match stated ages (PLAN100 item 35; the Kenny bug: a 19-year-old drawn with gray hair and a beard). Runs without a
// browser: every named cast entry (id: { name, role }) is matched against what the game's text says about that
// person's age ("Kenny, 19", "a 19-year-old named Kenny", "Kenny (19)", "Kenny ... nineteen years old"), and the age
// bucket persona.js draws them at must agree (kid, teen, young, adult, elder).
(async () => {
const fs = require('fs');
const dir = require('path').join(__dirname, '..', 'academy') + '/';
const { ageOf } = await import('file://' + dir + 'persona.js');
const src = fs.readdirSync(dir).filter((f) => f.endsWith('.js')).map((f) => [f, fs.readFileSync(dir + f, 'utf8')]);
// cast entries: id: { name: '...', ... role: '...' }
const cast = []; for (const [f, s] of src) for (const m of s.matchAll(/\b([a-z][A-Za-z0-9_]*): \{ name: '((?:[^'\\]|\\.)*)'[^}]*?role: '((?:[^'\\]|\\.)*)'/g)) cast.push({ f, id: m[1], name: m[2].replace(/\\'/g, "'"), role: m[3].replace(/\\'/g, "'") });
const NUM = { eighteen: 18, nineteen: 19, twenty: 20, seventeen: 17, sixteen: 16, fifteen: 15, fourteen: 14, thirteen: 13, twelve: 12, eleven: 11, ten: 10, nine: 9, eight: 8, seven: 7, six: 6 };
const bucket = (a) => (a < 13 ? 'kid' : a < 18 ? 'teen' : a < 30 ? 'young' : a >= 65 ? 'elder' : 'adult');
const all = src.map((x) => x[1]).join('\n'); const out = [];
for (const c of cast) { const first = c.name.replace(/^(Mr|Mrs|Ms|Dr|Sgt|Ofc|Officer|Det|Coach|Pastor)\.? /, '').split(' ')[0]; if (first.length < 3) continue;
  const rx = new RegExp('\\b' + first + '\\b[^.!?\'"]{0,30}?\\b(\\d{1,2}|' + Object.keys(NUM).join('|') + ')[- ](year[- ]old|years old)|\\b(\\d{1,2}|' + Object.keys(NUM).join('|') + ')-year-old\\s+(?:named\\s+)?' + first + '\\b|\\b' + first + ', (\\d{1,2})\\b|\\b' + first + ' \\((\\d{1,2})\\)', 'gi');
  for (const m of all.matchAll(rx)) { const raw = m[1] || m[3] || m[5] || m[6]; const n = isNaN(+raw) ? NUM[String(raw).toLowerCase()] : +raw; if (!n) continue; const said = bucket(n), drawn = ageOf(c.name, c.role); if (said !== drawn && !(said === 'young' && drawn === 'adult' && n >= 26)) out.push(c.id + ' (' + c.name + ', ' + c.f + '): text says ' + n + ' (' + said + '), drawn as ' + drawn + ' · "' + m[0].slice(0, 60) + '"'); } }
console.log(cast.length + ' cast entries checked'); const u = [...new Set(out)]; u.forEach((x) => console.log('  ' + x)); console.log(u.length ? 'ERRORS ' + u.length + ' looks disagree with stated ages' : 'no errors'); process.exit(u.length ? 1 : 0); })();

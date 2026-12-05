// the flag check (PLAN100 item 38): runs without a browser over the game's sources. Every payoff in fallout.js (and
// the dilemmas' payoffs) must name a flag some choice can set, or it can never fire; and a choice that sets a flag
// nothing reads is a choice that never comes back. Other Lives (lives.js) is someone else's past, so its choices are
// left alone; anything else unread fails the check, apart from the ones counted on 2026-12-04 (the limit below), so a
// new unread choice can't slip in.
const fs = require('fs'), path = require('path'), dir = path.join(__dirname, '..', 'academy');
const files = fs.readdirSync(dir).filter((f) => f.endsWith('.js')), src = {}; files.forEach((f) => { src[f] = fs.readFileSync(path.join(dir, f), 'utf8'); });
const all = Object.values(src).join('\n'), errs = [];
const payoffs = [...(src['fallout.js'] + src['dilemmas.js']).matchAll(/^  "?([A-Za-z0-9_]+)"?: \[(?:null|")/gm)].map((m) => m[1]);
const setIn = (k) => new RegExp("set: ['\"]" + k + "['\"]").test(all) || new RegExp("flags\\[['\"]" + k + "['\"]\\]\\s*=").test(all) || new RegExp("setFlag\\(['\"]" + k + "['\"]").test(all) || /^u_/.test(k);
const dead = payoffs.filter((k) => !setIn(k));
const sets = new Set(); for (const [f, s] of Object.entries(src)) if (f !== 'lives.js') for (const m of s.matchAll(/\bset: '([A-Za-z0-9_]+)'/g)) sets.add(m[1]);
const pay = new Set(payoffs), unread = [...sets].filter((k) => !pay.has(k) && (all.match(new RegExp("['\"`.]" + k + '\\b', 'g')) || []).length <= 1);
console.log(payoffs.length + ' payoffs, ' + dead.length + ' can never fire; ' + sets.size + ' flags set outside Other Lives, ' + unread.length + ' read nowhere: ' + unread.join(' '));
if (dead.length) errs.push('payoffs that no choice sets: ' + dead.join(' '));
const LIMIT = 0; if (unread.length > LIMIT) errs.push(unread.length + ' choices set a flag nothing reads (limit ' + LIMIT + ')');
console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0);

// spaced picks (owner rule 2026-12-27, "Repetition is spaced out"): game.js's rndS keeps each list's history in the save
// (S.pkH), plays every line before any repeats, rests a line longer the more it has played, and survives a save and
// reload; the six lists that used a bare random pick (Vance's ask, the cheer lines, the after-a-miss and act-miss lines,
// the correction lines, the traffic violations) go through it; and every de-escalation encounter has three takes, where
// a take of the other sex than the first has its own words for every button (no "sir" for a woman). Runs without a browser.
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..', 'academy') + '/'; const errs = [];
const g = fs.readFileSync(root + 'game.js', 'utf8'), m = g.match(/const rndS = (\(k, a\) => \{[^\n]*\});\n/);
if (!m) { console.log('ERRORS rndS is missing from game.js'); process.exit(1); }
['VANCE_ASK', 'CHEER_LINES', 'AFTER_NO', 'ACT_NO', 'CORRECT', 'VIOL'].forEach((n) => { if (new RegExp('\\brnd\\(' + n + '\\)').test(g)) errs.push(n + ' still uses a bare random pick'); if (!new RegExp("rndS\\('\\w+', " + n + '\\)').test(g)) errs.push(n + ' does not go through rndS'); });
const keys = [...g.matchAll(/rndS\('(\w+)', (\w+)\)/g)].reduce((o, x) => { (o[x[1]] = o[x[1]] || new Set()).add(x[2]); return o; }, {}); Object.keys(keys).forEach((k) => { if (keys[k].size > 1) errs.push('rndS key ' + k + ' is shared by ' + [...keys[k]].join(', ')); });
let seed = 7; Math.random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const run = (S) => new Function('S', 'return ' + m[1])(S);
for (const n of [3, 6, 11]) { const a = Array.from({ length: n }, (_, i) => 'line ' + i); let S = {}, pick = run(S); const out = [];
  for (let i = 0; i < n * 8; i++) { if (i === n * 3) { S = JSON.parse(JSON.stringify(S)); pick = run(S); } /* a save and reload halfway through */ out.push(pick('t', a)); }
  if (new Set(out.slice(0, n)).size !== n) errs.push(n + ' lines: a line repeated before every line had played: ' + out.slice(0, n).join(','));
  const last = {}; out.forEach((l, i) => { if (last[l] != null && i - last[l] < n - 1) errs.push(n + ' lines: ' + l + ' came back after ' + (i - last[l]) + ' picks'); last[l] = i; });
  const cnt = {}; out.forEach((l) => cnt[l] = (cnt[l] || 0) + 1); const c = Object.values(cnt); if (Math.max(...c) - Math.min(...c) > 1) errs.push(n + ' lines: uneven use ' + JSON.stringify(cnt)); }
(async () => { const { VAR } = await import(root + 'deescvar.js'), { SAYX } = await import(root + 'deescsay.js'), de = fs.readFileSync(root + 'deesc.js', 'utf8');
  Object.keys(SAYX).forEach((id) => { const vs = VAR[id] || [], b = de.match(new RegExp("\\{ id: '" + id + "'[^\\n]*")), bsex = b && /sex: 'f'/.test(b[0]) ? 'f' : 'm';
    if (vs.length < 2) errs.push(id + ' has ' + (1 + vs.length) + ' takes, not three'); const who = new Set(vs.map((v) => v.who)); if (who.size !== vs.length) errs.push(id + ': two takes share a person');
    vs.forEach((v, i) => { const sx = v.sex || bsex; if (sx !== bsex) { Object.keys(SAYX[id]).forEach((k) => { if (!(v.sayx && v.sayx[k])) errs.push(id + ' take ' + (i + 2) + ' (' + v.who + ') has no words of its own for ' + k); }); if (!v.why) errs.push(id + ' take ' + (i + 2) + ' has no why in its pronouns'); }
      const all = JSON.stringify([v.sayx, v.key, v.better, v.same, v.worse, v.win, v.lose]); if (sx === 'f' && /\bsir\b/i.test(JSON.stringify(v.sayx || {}))) errs.push(id + ' take ' + (i + 2) + ' calls her sir in a button'); if (sx === 'm' && /\bma'am\b/i.test(JSON.stringify(v.sayx || {}).replace(/\\'/g, "'"))) errs.push(id + ' take ' + (i + 2) + ' calls him ma\'am in a button'); if (!all) errs.push('empty take'); }); });
  console.log('takes', Object.keys(VAR).map((k) => k + ':' + (1 + VAR[k].length)).join(' '));
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0); })();

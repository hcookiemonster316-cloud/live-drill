// covers academy/variety.js (dayOneW, HEAVY, pickCall), academy/game.js (dispatch gates), academy/fadata.js: a fresh
// career's first calls come from a day-one pool (first-hour playtest: a use-of-force review and a priority-one seizure
// came up as a new cadet's first calls). Calls 1-3: priority 3 and nothing heavy; 4-6: priority 2 allowed at a third of
// the weight; from the seventh call, the whole mix. Every district must have day-one calls to fall back on, and the
// paths that skip pickCall (an ops job, a de-escalation, the variety director, a pursuit) wait for the career to grow.
const path = require('path'), fs = require('fs'), { pathToFileURL } = require('url'); const A = (f) => pathToFileURL(path.join(__dirname, '..', 'academy', f)).href;
(async () => { const errs = []; const V = await import(A('variety.js')), F = await import(A('fadata.js'));
  const bad = ['Use-of-force review', 3, 'records', 'Your sergeant wants your account of a force incident from last night.'], p1 = ['Man having a seizure in the lobby', 1, 'any', 'Caller says a man is seizing on the floor.'], easy = ['Lost wallet turned in', 3, 'any', 'A clerk has a wallet a customer left.'], mid = ['Neighbors arguing over a parked car', 2, 'houses', 'Two neighbors are arguing.'];
  for (const n of [0, 1, 2]) { if (V.dayOneW(bad, n)) errs.push('a force review fits call ' + (n + 1)); if (V.dayOneW(p1, n)) errs.push('a priority one fits call ' + (n + 1)); if (V.dayOneW(mid, n)) errs.push('a priority two fits call ' + (n + 1)); if (V.dayOneW(easy, n) !== 1) errs.push('an easy call does not fit call ' + (n + 1)); }
  if (!(V.dayOneW(mid, 4) > 0 && V.dayOneW(mid, 4) < 1)) errs.push('priority two does not open (lighter) at call 5'); if (V.dayOneW(bad, 4)) errs.push('a force review fits call 5');
  if (V.dayOneW(bad, 6) !== 1 || V.dayOneW(p1, 6) !== 1) errs.push('the whole mix does not open at the seventh call');
  const all = Object.values(F.CALLS).flat(), fit = all.filter((c) => V.dayOneW(c, 0) > 0); if (fit.length < 4) errs.push('only ' + fit.length + ' day-one calls in the chapter');
  const heavyFit = fit.filter((c) => /force|review|seizure|overdose|shots|weapon/i.test(c[0])); if (heavyFit.length) errs.push('heavy calls in the day-one pool: ' + heavyFit.map((c) => c[0]).join(', '));
  const D = F.DISTRICT_LESSONS || []; D.forEach((e, d) => { const ls = Array.isArray(e) && Array.isArray(e[1]) ? e[1] : e; const n = (ls || []).reduce((a, l) => a + ((F.CALLS[l] || []).filter((c) => V.dayOneW(c, 0) > 0).length), 0); if (Array.isArray(ls) && !n) errs.push('district ' + d + ' has no day-one call to fall back on'); });
  const G = fs.readFileSync(path.join(__dirname, '..', 'academy', 'game.js'), 'utf8');
  for (const [k, re] of [['ops job', /S\.calls > 5 && Math\.random\(\) < \.16\) \{ opsId/], ['de-escalation', /S\.calls > 2 && Math\.random\(\) < \.13\) \{ const e = DE\.pick/], ['variety director', /S\.calls > 5 \? VDIR\.pick\(\)/], ['pursuit', /S\.calls > 5; \/\/ a pursuit waits/], ['routine clock call', /rcOk = rc && VAR\.d1\(rc\)/]]) if (!re.test(G)) errs.push('dispatch no longer holds the ' + k + ' for a new cadet');
  if (errs.length) { console.log('ERRORS ' + errs.join(' / ')); process.exit(1); } console.log(fit.length + ' day-one calls'); console.log('no errors'); /* run.sh reads the last line, word for word */
})().catch((e) => { console.log('FAIL tdayone ' + e.message); process.exit(1); });

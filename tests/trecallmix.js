// recall variety (owner's note, 2026-12-26: "This is the only question I get. There should be more variety."): on one
// save with the whole chapter known word for word, many recall draws through the same path the teach-back, the lead
// and the call questions use (RC.pick, then RC.make with 'any') must spread across formats (no
// format over 40%, never the same format twice in a row when another fits) and across facts (no fact twice within 10
// draws, and no single fact taking more than its share)
const { chromium } = require('playwright');
(async () => { const errs = [];
  const PORT = process.env.PORT || 8765;
  const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1000, height: 700 } }); a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:' + PORT + '/academy/?mock&skiptitle&calm&seed=7');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 3000, calls: 30, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1 })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForFunction(() => window.__pc && window.__pc.W && window.__pc.RC, null, { timeout: 40000 });
  const r = await a.evaluate(async () => { const pc = window.__pc, RC = pc.RC(), S = pc.S, L = await import('./learn.js'), all = L.allFacts(); S.facts = S.facts || {}; S.rung = S.rung || {};
    all.forEach((f) => { S.facts[f.id] = 1; S.rung[f.id] = 3; }); delete S.rcFmt; delete S.rcAsk; delete S.rcN; delete S.rcLastK;
    const fm = {}, seq = [], kinds = [], N = 240; let twice = 0;
    for (let i = 0; i < N; i++) { const f = RC.pick(all), it = RC.make(f, 'any'); if (!it) continue; const k = it.kind === 'tiles' ? (it.sub === 'words' ? 'tiles' : it.sub) : it.kind; fm[k] = (fm[k] || 0) + 1; if (kinds.length && kinds[kinds.length - 1] === k) twice++; kinds.push(k); seq.push(f.id); }
    let rep = null; for (let i = 0; i < seq.length && !rep; i++) for (let j = i + 1; j < Math.min(seq.length, i + 10); j++) if (seq[i] === seq[j]) { rep = [seq[i], i, j]; break; }
    const per = {}; seq.forEach((id) => { per[id] = (per[id] || 0) + 1; }); const most = Object.entries(per).sort((x, y) => y[1] - x[1])[0];
    // the teach-back's own pool: one district's facts
    const kn = L.factList(pc.W.D.lessons); const tseq = []; for (let i = 0; i < 30; i++) { const f = RC.pick(kn); RC.make(f, 'any'); tseq.push(f.id); } const tper = {}; tseq.forEach((id) => { tper[id] = (tper[id] || 0) + 1; });
    return { fm, n: kinds.length, twice, rep, most, pool: all.length, tmost: Math.max(...Object.values(tper)), tpool: kn.length }; });
  console.log('formats', JSON.stringify(r.fm), 'draws', r.n, 'same twice in a row', r.twice, 'most-drawn fact', JSON.stringify(r.most), 'teach pool', r.tpool, 'most in 30', r.tmost);
  if (r.n < 200) errs.push('too few recall items built: ' + r.n);
  Object.entries(r.fm).forEach(([k, n]) => { if (n / r.n > .4) errs.push(k + ' is ' + Math.round(100 * n / r.n) + '% of draws'); }); if (Object.keys(r.fm).length < 4) errs.push('only ' + Object.keys(r.fm).length + ' formats: ' + JSON.stringify(r.fm));
  if (r.twice > r.n * .05) errs.push('the same format came twice in a row ' + r.twice + ' times');
  if (r.rep) errs.push('a fact repeated within 10 draws: ' + JSON.stringify(r.rep)); if (r.most[1] > Math.max(3, Math.ceil(240 / r.pool) + 2)) errs.push('one fact dominates: ' + JSON.stringify(r.most));
  if (r.tpool >= 15 && r.tmost > 2) errs.push('the teach-back pool repeats a fact ' + r.tmost + ' times in 30');
  await b.close(); console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0);
})();

// recall variety (owner's note, 2026-12-26: "This is the only question I get. There should be more variety."): on one
// save with the whole chapter known word for word, many recall draws through the same path the teach-back, the lead
// and the call questions use (RC.pick, then RC.make with 'any') must spread across formats (no
// format over 40%, never the same format twice in a row when another fits) and across facts (no fact twice within 10
// draws, and no single fact taking more than its share)
const { chromium } = require('playwright');
(async () => { const errs = [];
  const PORT = process.env.PORT || 8765;
  const b = await chromium.launch(); let a = await b.newPage({ viewport: { width: 1000, height: 700 } }); a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:' + PORT + '/academy/?mock&skiptitle&calm&drill&seed=7');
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
  const allSup = new Set();
  for (const home of [0, 2]) { if (home) { await a.close(); a = await b.newPage({ viewport: { width: 1000, height: 700 } }); a.on('pageerror', (e) => errs.push(e.message)); await a.goto('http://localhost:' + PORT + '/academy/?mock&skiptitle&calm&drill&seed=7'); await a.evaluate((h) => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: h, unlocked: [0, 1, 2], shift: 'day', unit: 'patrol', xp: 3000, calls: 30, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1 })), home); await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForFunction(() => window.__pc && window.__pc.W && window.__pc.RC, null, { timeout: 40000 });
      await a.evaluate(async () => { const pc = window.__pc, S = pc.S, L = await import('./learn.js'); S.facts = S.facts || {}; S.rung = S.rung || {}; L.allFacts().forEach((f) => { S.facts[f.id] = 1; S.rung[f.id] = 3; }); }); }
  console.log('== district', home);
  // (a) the lesson-wide formats come into the same rotation: steps in order, the skipped step, cases matched, a term
    // (b) every format gets its own kicker and subtitle from Vance and the sergeant, and its own lead from a partner
    const m = await a.evaluate(() => { const pc = window.__pc, RC = pc.RC(), S = pc.S, kn = pc.late.factList(pc.W.D.lessons); delete S.rcFmt; delete S.rcLastK; const sup = new Set(), got = {}, subs = {}, kicks = {}, leads = {}, sarge = {}, back = {}, bad = [];
      kn.forEach((f) => RC.extras(f).forEach((k) => sup.add(k)));
      for (let i = 0; i < 160; i++) { const f = RC.pick(kn), it = RC.make(f, 'any'); if (!it) continue; const k = RC.kindOf(it); got[k] = (got[k] || 0) + 1; const q = RC.ask(pc.factQ(f.id), it, 'vance');
        if (/^(order|skip|match)$/.test(k) && (q.fid || !/^(SEQ|CASE):/.test(q.id))) bad.push(k + ' recorded against a fact ' + q.id);
        if (q.rc.q) bad.push(k + ' item loops back to its question'); if (k === 'term' && q.fid !== it.fid) bad.push('term recorded against another fact');
        subs[k] = RC.sub(it, 'vance'); sarge[k] = RC.sub(it, 'sarge'); leads[k] = RC.lead(it); back[k] = RC.back(it, 1); const d = document.createElement('div'); d.innerHTML = RC.html(q, (t) => String(t)); kicks[k] = (d.querySelector('.qKind') || {}).textContent; }
      return { sup: [...sup], got, subs, kicks, leads, sarge, back, bad }; });
    console.log('lesson-wide support', m.sup.join(','), 'drawn', JSON.stringify(m.got)); console.log('vance', JSON.stringify(m.kicks)); console.log('subs', JSON.stringify(m.subs));
    m.bad.forEach((x) => errs.push(x));
    m.sup.forEach((k) => { if (!m.got[k]) errs.push(k + ' is supported by the district but never came up in 160 draws'); });
    if (m.sup.length < 2) errs.push('this chapter supports only ' + m.sup.length + ' lesson-wide formats: ' + m.sup);
    const ks = Object.keys(m.got), uniq = (o) => new Set(ks.map((k) => o[k])).size;
    ks.forEach((k) => { if (!m.subs[k] || /Explain it in the book/.test(m.subs[k])) errs.push('Vance\'s subtitle for ' + k + ': ' + m.subs[k]); if (!m.sarge[k]) errs.push('no sergeant subtitle for ' + k); if (!m.kicks[k]) errs.push('no kicker for ' + k); });
    if (uniq(m.subs) < ks.length) errs.push('two formats share a Vance subtitle'); if (uniq(m.kicks) < ks.length) errs.push('two formats share a Vance kicker'); if (uniq(m.sarge) < ks.length) errs.push('two formats share a sergeant subtitle');
    if (uniq(m.leads) < ks.length - 1) errs.push('partner leads repeat across formats: ' + JSON.stringify(m.leads));
    // the real teach-back: Vance's card shows a lesson-wide format with its own title, and it can be answered
    const t = await a.evaluate(async (WANT) => { const pc = window.__pc, RC = pc.RC(), S = pc.S; document.getElementById('dlg').hidden = true; pc.dropCall(); pc.holdCalls(99999); const out = [];
      for (const want of WANT) { S.rcFmt = { tiles: 99, spot: 99, off: 99, pair: 99, num: 99, list: 99, order: 99, skip: 99, match: 99, term: 99 }; S.rcFmt[want] = 0; S.rcLastK = null; const F0 = S.facts; S.facts = {}; pc.late.factList(pc.W.D.lessons).forEach((f) => { if (RC.extras(f).indexOf(want) >= 0) S.facts[f.id] = 1; }); /* only facts whose lesson carries this format */ const C = pc.ia.CUES; C.list.slice().forEach((c) => { if (c.id === 'vance') C.list.splice(C.list.indexOf(c), 1); });
        const R = Math.random; Math.random = () => .1; try { pc.teachOffer(); } finally { Math.random = R; } const c = C.list.find((x) => x.id === 'vance'); if (!c) { out.push([want, 'no cue']); continue; }
        c.act(); for (let i = 0; i < 40 && !document.getElementById('dlg').hidden === false; i++) await new Promise((r) => setTimeout(r, 50));
        for (let i = 0; i < 60; i++) { const d = document.getElementById('dlg'); if (d.hidden) break; d.click(); const nx = d.querySelector('.dlgNext, .dlgPanel'); if (nx) nx.click(); await new Promise((r) => setTimeout(r, 80)); }
        for (let i = 0; i < 60 && document.getElementById('modal').hidden; i++) await new Promise((r) => setTimeout(r, 80));
        const md = document.getElementById('modal'); out.push([want, (md.querySelector('h2') || {}).textContent, (md.querySelector('.mSub') || {}).textContent, (md.querySelector('.qKind') || {}).textContent, !!md.querySelector('.rcOrd,.rcMatch,.rcSkip,.rcTerm')]); pc.closeModal(); pc.S.rcFmt = {}; S.facts = F0; }
      return out; }, m.sup);
    t.forEach((r) => { console.log('teach-back', JSON.stringify(r)); if (r.length < 5) { errs.push('teach-back ' + r[0] + ': ' + r[1]); return; } if (!/Teach it back/.test(r[1]) || !r[2] || /Explain it in the book/.test(r[2]) || !r[3] || !r[4]) errs.push('teach-back ' + r[0] + ' card: ' + JSON.stringify(r)); });
    if (new Set(t.map((r) => r[3])).size < t.length) errs.push('teach-back kickers repeat');
    m.sup.forEach((k) => allSup.add(k)); }
  ['order', 'skip', 'match', 'term'].forEach((k) => { if (!allSup.has(k)) errs.push('no district carried ' + k); });
  await a.screenshot({ path: '/tmp/trecallmix.png' });
  await b.close(); console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0);
})();

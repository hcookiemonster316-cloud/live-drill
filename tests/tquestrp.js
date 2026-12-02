// quest pay (owner's call, 2026-12-02): the main story and every side case, all finished and paid in full (best way to
// close, every question right), bring a cadet from 0 RP to about rank 70, never to 100
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage(); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:8765/academy/?mock&skiptitle'); await a.waitForFunction(() => window.__pc && window.__pc.SIDE && window.__pc.questScale, null, { timeout: 30000 });
  const r = await a.evaluate(async () => { const st = await import('./story.js'), L = await import('./learn.js'), pc = window.__pc, QS = pc.questScale();
    const quizN = (steps) => (steps || []).reduce((n, s) => n + (s && s.quiz ? Math.min(3, s.quiz.n || 2) : 0), 0); let xp = 0;
    pc.SIDE.forEach((q) => { xp += pc.questRP(Math.round(((q.reward || {}).rp || 100) * 1.2)); for (let i = 0; i < Math.ceil(quizN(q.steps) / 3); i++) xp += pc.questRP(Math.min(3, quizN(q.steps) - i * 3) * 20); });
    st.CHAPTERS.forEach((c) => { const s = c.steps; xp += pc.questRP(((s[s.length - 1] || {}).reward || {}).rp || 0); xp += pc.questRP(quizN(s) * 20); });
    return { xp, rank: L.rankFull(xp).rank, k: QS.k, raw: QS.raw, cases: pc.SIDE.length }; });
  console.log('all quests, paid in full:', JSON.stringify(r));
  if (r.rank < 64 || r.rank > 72) errs.push('the quests alone reach rank ' + r.rank + ' (want about 70)');
  if (!(r.k > 0 && r.k <= 1)) errs.push('bad scale ' + r.k);
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();

// dialogue plan item 51: auto-advance waits at reading speed (about 170 words a minute), longer after a question,
// scaled by the text speed setting, never under 1.3 s
const { chromium } = require('playwright');
const U = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=2';
(async () => { const b = await chromium.launch(); const a = await b.newPage(); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto(U); await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 99 } }))); await a.reload(); await a.waitForFunction(() => window.__pc && window.__pc.readWait, null, { timeout: 30000 });
  const r = await a.evaluate(() => { const pc = window.__pc, t = 'x'.repeat(100); const n = pc.readWait(t), q = pc.readWait(t.slice(0, 99) + '?'), one = pc.readWait('Hi.'); pc.S.cfg.text = 'slow'; const sl = pc.readWait(t); pc.S.cfg.text = 'fast'; const fa = pc.readWait(t); pc.S.cfg.text = 'normal'; return { n, q, one, sl, fa }; });
  console.log(JSON.stringify(r)); const bad = []; const wpm = 100 / 5.5 / ((r.n - 1200) / 60000);
  if (wpm < 150 || wpm > 190) bad.push('normal reading speed ' + Math.round(wpm) + ' wpm'); if (r.q <= r.n) bad.push('question not longer'); if (r.one < 1300) bad.push('short line under 1.3 s'); if (!(r.sl > r.n && r.fa < r.n)) bad.push('setting does not scale');
  console.log(bad.length || errs.length ? 'ERRORS ' + bad.concat(errs).join(' | ') : 'no errors'); await b.close(); process.exit(bad.length || errs.length ? 1 : 0); })();

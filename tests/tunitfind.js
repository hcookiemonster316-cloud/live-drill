// finding a specialty unit (owner's question, 2026-12-02): when a lead notices you, they call you on the radio by name
// with where to meet, the note goes in your case notes, the guide arrow points at them, their quest is posted even when
// the district already shows two cases, and the career board's card offers "Show me"
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:8765/academy/?mock&skiptitle');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0, 1, 2, 3, 4], shift: 'day', unit: 'patrol', xp: 1300, calls: 30, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 99 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W && window.__pc.unitTick, null, { timeout: 30000 });
  await a.evaluate(() => { window.__pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); window.__pc.unitTick(); });
  await a.waitForFunction(() => { const S = window.__pc.S, q = S.unitGo && window.__pc.SIDE.find((x) => x.id === S.unitGo); return q && ((document.getElementById('radio') || {}).textContent || '').indexOf(q.giverAt) >= 0; }, null, { timeout: 8000 }).catch(() => {}); /* the call comes a moment after the notice */
  const r = await a.evaluate(() => { const pc = window.__pc, S = pc.S; const log = [...document.querySelectorAll('#log *, .radioLog *, #hRadio *')].map((x) => x.textContent).join(' | '); const go = S.unitGo, q = go && pc.SIDE.find((x) => x.id === go); return { go, seen: Object.keys(S.unitSeen || {}), giverAt: q && q.giverAt, d: q && q.d, did: pc.W.did, radio: (q && ((document.getElementById('radio') || {}).textContent || '').indexOf(q.giverAt) >= 0) || false, notes: JSON.stringify(S.caseNotes || S.notesLog || '').slice(0, 300), guide: pc.guideTarget() }; });
  console.log(JSON.stringify(r));
  if (!r.go) errs.push('no lead noticed the cadet (S.unitGo empty)');
  if (!r.radio) errs.push('the lead did not reach the cadet (no radio or toast text)');
  if (r.go && !r.guide) errs.push('the guide arrow does not point at the lead or their district');
  // the board shows Show me on that unit
  await a.evaluate(() => window.__pc.unitPicker()); await a.waitForSelector('.uCard', { timeout: 4000 });
  const show = await a.evaluate(() => [...document.querySelectorAll('.uCard')].filter((c) => /Show me/.test(c.textContent)).map((c) => c.dataset.u));
  console.log('show me on', JSON.stringify(show)); if (!show.length) errs.push('no "Show me" on the career board');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();

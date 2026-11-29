// insert shots (owner's call, 2026-11-28: "if they are saying there's a dent in the storage unit, show the dent"): a line
// that names a thing maps to its painted picture, every picture paints, and a staged scene plays through with a
// close-up, the insert and a thought without errors.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const a = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage(); const fail = []; a.on('pageerror', (e) => fail.push(e.message));
  await a.goto('http://localhost:' + (process.env.PORT || 8765) + '/' + (process.env.ROOT_PATH || '') + 'academy/?mock&cuts&skiptitle');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 99 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 20000 });
  const r = await a.evaluate(async () => { const M = await import('./inserts.js'); const out = { map: {}, paint: [] };
    [['There\'s a dent in the door.', 'dent'], ['Somebody pried the lock.', 'pry'], ['My phone is cracked.', 'phone'], ['He left a note.', 'note'], ['Pull the footage.', 'camera'], ['Nothing to see here.', null], ['Watch your step.', null]].forEach(([t, k]) => { out.map[t] = M.thingIn(t) === k; });
    M.KINDS.forEach((k) => { const c = M.insert(k, ''); if (!c || c.width !== 480) out.paint.push(k); }); return out; });
  Object.entries(r.map).forEach(([t, ok]) => { if (!ok) fail.push('wrong thing for: ' + t); }); if (r.paint.length) fail.push('did not paint: ' + r.paint.join(','));
  await a.evaluate(() => { window.__done = 0; window.__pc.SC.beat({ n: 99, set: 'garage', title: 'Test', cut: [['narr', 'The unit at the end of the row.'], ['castillo', 'See that? A dent in the door.'], ['@think', 'They knew what was inside.'], ['@you', 'Why this one?']] }, () => { window.__done = 1; }); });
  await a.waitForSelector('.brief.sc .bfCap.think', { timeout: 30000 }).catch(() => fail.push('no thought caption in the scene'));
  await a.waitForFunction(() => window.__done === 1, null, { timeout: 40000 }).catch(() => fail.push('scene did not finish'));
  console.log(fail.length ? 'ERRORS ' + fail.join(' | ') : 'no errors'); await b.close(); process.exit(fail.length ? 1 : 0);
})();

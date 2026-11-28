// a decision during a scene keeps the person you're with on the plate ("Your call" underneath), a child never asks
// you a knowledge question, and you never swap numbers with a child.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const a = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage(); const fail = []; a.on('pageerror', (e) => fail.push(e.message));
  await a.goto('http://localhost:' + (process.env.PORT || 8765) + '/' + (process.env.ROOT_PATH || '') + 'academy/?mock&skiptitle');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 99 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 20000 });
  await a.waitForTimeout(1500);
  const run = async (q) => a.evaluate((q) => new Promise((done) => { const pc = window.__pc, kid = pc.sayAs('tkid', { name: 'Lucia, age 8', icon: '👧' });
    pc.dialogue([[kid, 'Is my dog going to be okay?'], ['q', q, kid]]); const d = document.getElementById('dlg');
    const card = () => { const c = d.querySelector('[data-c="card"]'); return !!c && !c.hidden && c.offsetParent !== null; }; const c1 = card(); let n = 0;
    const step = () => { if (d.querySelector('.dlgQuiz') || n++ > 12) return done({ who: d.querySelector('.dlgPlate b').textContent, sub: d.querySelector('.dlgPlate small').textContent, card: c1 }); d.click(); setTimeout(step, 300); }; setTimeout(step, 300); }), q);
  const r1 = await run({ act: 1, stem: 'Coming up on a corner a bit too fast.', opts: ['Brake before the turn', 'Brake while you steer', 'Speed through it', 'Steer, then brake'], c: 0, les: 4 });
  if (!/Lucia/.test(r1.who) || r1.sub !== 'Your call') fail.push('decision plate: ' + JSON.stringify(r1)); if (r1.card) fail.push('swap numbers shown for a child');
  await a.evaluate(() => { const d = document.getElementById('dlg'); const l = d.querySelector('[data-c="leave"]'); if (l) { l.click(); l.click(); } }); await a.waitForTimeout(500);
  const r2 = await run({ stem: 'What does a BOLO stand for?', opts: ['Be on the lookout', 'Book on leave', 'Bring officers', 'Back off'], c: 0, les: 4 });
  if (/Lucia/.test(r2.who)) fail.push('a child asked a knowledge question');
  console.log(fail.length ? 'ERRORS ' + fail.join(' | ') : 'no errors'); await b.close(); process.exit(fail.length ? 1 : 0);
})();

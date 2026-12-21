// the driving course is off for teaching (owner, 2026-12-20: the game teaches the Criminal Justice Firearms chapter since
// 2026-12-16, and the course drilled Vehicle Operations lessons). The motor pool still checks out rides, and offers no
// course, no braking or cornering lesson, nothing labelled with a Vehicle Operations lesson number.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const errs = [];
  const a = await b.newPage({ viewport: { width: 1280, height: 800 } }); a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ ch: 'fa', cs: '1-Alpha-12', home: 0, unlocked: [0, 1, 2, 3, 4], shift: 'day', unit: 'patrol', xp: 700, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, tutDone: 1 })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(400); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 });
  await a.evaluate(() => window.__pc.motorPool()); await a.waitForSelector('#modal:not([hidden]) .rides');
  const r = await a.evaluate(() => ({ drive: !!document.getElementById('mDrive'), text: document.getElementById('modal').innerText }));
  if (r.drive) errs.push('the motor pool still offers the driving course');
  if (/braking|cornering|backing|Lesson 3\.\d/i.test(r.text)) errs.push('the motor pool still names a Vehicle Operations lesson: ' + r.text.slice(0, 120));
  await b.close(); if (errs.length) { console.log('ERRORS ' + errs.join(' | ')); process.exit(1); } console.log('no errors');
})();

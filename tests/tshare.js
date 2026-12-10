// Speed-data sharing is the player's choice: asked once over the first start screen, off unless they check the box, with
// what is sent, what never is and what it is for spelled out; changeable in Settings; when on, samples go out on their own
// while a shift runs (no button), never when off; and a player can delete what this device shared.
const { chromium } = require('playwright');
const SAVE = { cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 99 } };
const perfIn = (a) => a.evaluate(() => { const d = JSON.parse(localStorage.getItem('liveMockDB') || '{}'); const p = d.perf || {}; let n = 0; Object.values(p).forEach((u) => { n += Object.keys(u || {}).length; }); return { n, sample: Object.values(Object.values(p)[0] || {})[0] || null }; });
(async () => { const b = await chromium.launch(); const errs = []; const ok = (c, m) => { if (!c) errs.push(m); console.log((c ? 'ok   ' : 'FAIL ') + m); };
  const a = await b.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }); a.on('pageerror', (e) => errs.push(e.message));
  const U = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=4&askshare';
  await a.goto(U); await a.evaluate((s) => { localStorage.clear(); localStorage.setItem('patrolcity:v1', JSON.stringify(s)); }, SAVE); await a.reload();
  await a.waitForSelector('#start:not([hidden])'); await a.waitForSelector('#shareAsk', { timeout: 5000 }).catch(() => {});
  ok(await a.$('#shareAsk') !== null, 'the question shows over the first start screen');
  const t = await a.evaluate(() => (document.getElementById('shareAsk') || {}).innerText || '');
  ok(/what it sends/i.test(t) && /never sends/i.test(t) && /what it is for/i.test(t) && /Settings/.test(t), 'it says what is sent, what never is, what it is for, and where to change it');
  ok(await a.evaluate(() => document.getElementById('shBox').checked === false), 'the box starts unchecked (off unless the player says yes)');
  await a.screenshot({ path: 'tshare.png' });
  await a.click('#shGo'); await a.waitForTimeout(300);
  ok(await a.evaluate(() => window.__pc.S.cfg.share === false && !document.getElementById('shareAsk')), 'Continue without checking saves a no');
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.waitForTimeout(900);
  ok(!(await a.$('#shareAsk')), 'it is asked once, not again');
  // a no means nothing is ever sent, even when a sample is forced
  await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W); await a.evaluate(() => window.__pc.closeModal());
  await a.waitForTimeout(1500); await a.evaluate(() => window.__pc.shareTick(true)); await a.waitForTimeout(400);
  ok((await perfIn(a)).n === 0, 'with sharing off, nothing is sent');
  // Settings: the switch, with the same explanation
  await a.evaluate(() => window.__pc.settings()); await a.waitForTimeout(300);
  const st = await a.evaluate(() => { const l = [...document.querySelectorAll('label')].find((x) => /Share speed data/.test(x.textContent)); return l ? l.innerText : ''; });
  ok(/never sends your name/i.test(st) && /used for nothing else/i.test(st), 'Settings has the switch with the same explanation'); if (!/never sends/i.test(st)) console.log('settings text:', st.slice(0, 300));
  await a.evaluate(() => { const l = [...document.querySelectorAll('label')].find((x) => /Share speed data/.test(x.textContent)); l.querySelector('button[data-v="true"]').click(); }); await a.waitForTimeout(300);
  ok(await a.evaluate(() => window.__pc.S.cfg.share === true), 'turning it on in Settings saves a yes');
  await a.evaluate(() => window.__pc.closeModal()); await a.waitForTimeout(300);
  // on: samples go out on their own; checked every minute, so the test forces one tick and checks the automatic gate too
  ok(await a.evaluate(() => window.__pc.shareTick() === false), 'no sample before 10 minutes of play');
  await a.evaluate(() => window.__pc.shareTick(true)); await a.waitForTimeout(500);
  const p = await perfIn(a); ok(p.n === 1, 'with sharing on, a sample is sent without the player doing anything');
  ok(p.sample && !('cs' in p.sample) && !JSON.stringify(p.sample).includes('1-Alpha-12'), 'the sample carries no call sign');
  ok(await a.evaluate(() => window.__pc.S.perfSent === 1), 'the game counts what it shared');
  // delete what was shared
  await a.evaluate(() => window.__pc.settings()); await a.waitForTimeout(300);
  ok(!!(await a.$('#spDel')), 'Settings offers to delete what was shared');
  await a.click('#spDel'); await a.waitForTimeout(600);
  ok((await perfIn(a)).n === 0 && await a.evaluate(() => window.__pc.S.perfSent === 0), 'deleting removes every sample this device sent');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();

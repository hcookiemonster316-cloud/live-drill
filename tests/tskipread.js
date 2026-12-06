// dialogue plan item 63: Skip runs through lines you've read and stops at the first one you haven't
const { chromium } = require('playwright');
const U = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=8&skipread';
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1000, height: 700 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto(U); await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 99 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 });
  const L = [['castillo', 'Line one, read before.'], ['walsh', 'Line two, read before.'], ['castillo', 'Line three, brand new.'], ['walsh', 'Line four.']]; /* alternating speakers: one person's short lines in a row are shown as one breath */
  // read the first two once
  await a.evaluate((L) => { window.__pc.closeModal(); window.__pc.dialogue(L.slice(0, 2)); }, L); await a.waitForTimeout(600);
  for (let i = 0; i < 4; i++) { await a.evaluate(() => { const d = document.getElementById('dlg'); if (d && d.onclick) d.onclick(new MouseEvent('click')); }); await a.waitForTimeout(350); }
  await a.waitForTimeout(800);
  await a.evaluate((L) => { window.__pc.dialogue(L); }, L); await a.waitForTimeout(500); await a.evaluate(() => document.querySelector('#dlg [data-c="skip"]').click()); await a.waitForTimeout(900);
  const r = await a.evaluate(() => ({ log: (window.__pc.DLG_LOG || []).slice(-4).map((l) => l.text), now: (document.getElementById('dlgP') || {}).textContent || '', open: document.getElementById('dlg').classList.contains('on') }));
  console.log(JSON.stringify(r)); const bad = []; if (!/Line three/.test(r.now)) bad.push('skip did not stop at the first unread line: ' + r.now);
  console.log(bad.length || errs.length ? 'ERRORS ' + bad.concat(errs).join(' | ') : 'no errors'); await b.close(); process.exit(bad.length || errs.length ? 1 : 0); })();

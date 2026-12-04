// speed reports from real devices (PLAN100 item 81): Settings > Speed report runs a twelve-second test (six seconds on
// each renderer when the GPU city can run), says what it found in plain words, copies a report and sends it to the
// cloud (the mock database here); the report carries the device, the settings, Auto's picks and both renderers' frames
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  const U = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=4';
  await a.goto(U); await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 99 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 });
  await a.evaluate(() => { window.__pc.closeModal(); window.__pc.settings(); }); await a.waitForSelector('#spRun', { timeout: 8000 });
  await a.click('#spRun'); await a.waitForFunction(() => /Speed test:/.test((document.getElementById('spNote') || {}).textContent || ''), null, { timeout: 30000 }).catch(() => {});
  const note = await a.evaluate(() => (document.getElementById('spNote') || {}).textContent || ''); console.log('note:', note.replace(/\n/g, ' | '));
  if (!/Speed test:/.test(note)) errs.push('the speed test said nothing');
  const rep = await a.evaluate(() => window.__pc.PT.speedReport());
  console.log(JSON.stringify(rep).slice(0, 400));
  if (!rep.bench || !rep.bench.modes) errs.push('the report has no speed test'); else { const m = rep.bench.modes; if (!(m.now || (m.classic && m.gpu))) errs.push('the speed test has no frames'); Object.values(m).forEach((h) => { if (!(h.n > 60)) errs.push('too few frames sampled: ' + h.n); }); }
  if (!rep.canvas || !rep.q) errs.push('the report is missing the canvas or quality');
  if (await a.evaluate(() => window.__pc.GPU && window.__pc.GPU.on === undefined)) errs.push('GPU getter missing');
  await a.click('#spCopy'); await a.waitForTimeout(400);
  await a.click('#spSend'); await a.waitForFunction(() => /Sent\.|Couldn/.test((document.getElementById('spNote') || {}).textContent || ''), null, { timeout: 8000 }).catch(() => {});
  const sent = await a.evaluate(() => (document.getElementById('spNote') || {}).textContent || ''); console.log('send:', sent);
  if (!/^Sent\./.test(sent)) errs.push('the report did not send: ' + sent);
  await a.screenshot({ path: 'tspeedrep.png' });
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();

// covers academy/soundwatch.js, academy/polish.js: mobile 299, the audio engine suspended while the page is visible (an iOS
// phone call, Siri) shows one 'Tap to restore sound' chip and the tap brings the sound back; mobile 300, where Safari has
// navigator.audioSession, it is 'playback' with sound on (music and effects follow the silent switch the same way) and
// 'auto' with sound off.
const { chromium } = require('playwright'); const C = require('./_calls.js');
(async () => { const errs = []; const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }); await ctx.addInitScript(() => { navigator.audioSession = { type: 'auto' }; });
  const a = await ctx.newPage(); a.on('pageerror', (e) => errs.push(e.message));
  await C.boot(a, { sound: true, cfg: { callCine: false } }, '&seed=4&calm');
  await a.evaluate(() => { window.__pc.S.sound = true; const ac = window.__pc.AC(); return ac && ac.resume(); });
  await a.waitForFunction(() => window.__pc.AC().state === 'running', null, { timeout: 10000 }).catch(() => errs.push('the audio engine never ran'));
  const sess = await a.waitForFunction(() => navigator.audioSession.type === 'playback', null, { timeout: 8000 }).then(() => true, () => false); if (!sess) errs.push('the audio session is not playback with sound on');
  await a.evaluate(() => { const ac = window.__pc.AC(); ac._r = ac.resume.bind(ac); ac.resume = () => Promise.resolve(); /* iOS: a resume without a tap fails quietly */ return ac.suspend(); });
  const shown = await a.waitForSelector('#sndChip.on', { timeout: 8000 }).then(() => true, () => false); if (!shown) errs.push('no restore-sound chip after the engine was suspended while visible');
  await a.screenshot({ path: (process.env.SHOTS || __dirname) + '/w_sndchip_390.png' }).catch(() => a.screenshot({ path: 'w_sndchip.png' }));
  if (shown) { await a.evaluate(() => { const ac = window.__pc.AC(); ac.resume = ac._r; }); await a.click('#sndChip'); const back = await a.waitForFunction(() => window.__pc.AC().state === 'running' && !document.querySelector('#sndChip.on'), null, { timeout: 8000 }).then(() => true, () => false); if (!back) errs.push('the tap did not bring the sound back and close the chip'); }
  await a.evaluate(() => { window.__pc.S.sound = false; }); const off = await a.waitForFunction(() => navigator.audioSession.type === 'auto', null, { timeout: 8000 }).then(() => true, () => false); if (!off) errs.push('the audio session stayed playback with sound off');
  console.log(JSON.stringify({ sess, shown, off })); console.log(errs.length ? 'ERRORS ' + errs.slice(0, 8).join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0);
})();

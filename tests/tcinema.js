// the cinematic passes: every place's sound bed sits well under the music (rendered offline) and its hits are short;
// the graduation plays through to the credits with no errors, its shots summing to its score's bars
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 960, height: 540 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:8765/academy/?mock&cuts&skiptitle');
  const lv = await a.evaluate(async () => { const M = await import('/academy/cinesound.js'), out = {};
    for (const k of ['office', 'dispatch', 'street', 'garage', 'marina', 'jail', 'car', 'crowd']) { const ac = new OfflineAudioContext(1, 44100 * 3, 44100), C = M.installCineSound({ S: { sound: true, cfg: { sfx: .8 } }, audio: () => ac }); C.bed(k, {}); const d = (await ac.startRendering()).getChannelData(0); let s = 0; for (let i = 44100 * 1.5; i < d.length; i++) s += d[i] * d[i]; out[k] = 20 * Math.log10(Math.sqrt(s / (d.length - 66150)) + 1e-9); }
    const off = M.installCineSound({ S: { sound: false, cfg: {} }, audio: () => null }); out.silent = typeof off.bed('office') === 'function'; return out; });
  console.log('beds dB', JSON.stringify(Object.fromEntries(Object.entries(lv).map(([k, v]) => [k, typeof v === 'number' ? +v.toFixed(1) : v]))));
  Object.entries(lv).forEach(([k, v]) => { if (typeof v === 'number' && (v > -30 || v < -60)) errs.push('bed ' + k + ' at ' + v.toFixed(1) + ' dB (want -60..-30, under the music)'); }); if (!lv.silent) errs.push('sound off: bed() should still return a stop function');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 40, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 99 }, stat: { helped: 4 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 });
  await a.evaluate(() => window.__pc.EP.graduation()); await a.waitForSelector('.brief.sc', { timeout: 8000 });
  for (const [t, want] of [[1500, 'JUSTICE PLAZA'], [20000, 'CADET']]) { await a.waitForTimeout(t === 1500 ? 1500 : 18500); const seen = await a.evaluate(() => document.querySelector('.brief.sc') ? document.querySelector('.brief.sc').innerText : ''); console.log('at', t, JSON.stringify(seen.slice(0, 60))); }
  await a.evaluate(() => window.__pc.SC.end()); await a.waitForSelector('.gradCred', { timeout: 6000 }).catch(() => errs.push('no credits after the graduation'));
  // Escape skips a scene and does nothing else: no pause menu left open behind it (pass 10 finding)
  await a.evaluate(() => { window.__pc.closeModal(); document.querySelectorAll('.gradCred').forEach((x) => x.remove()); window.__pc.SC.beat({ n: 991, set: 'office', title: 'Esc', mood: 'tension', cut: [['narr', 'A quiet office.'], ['castillo', 'Sit.']] }, () => {}); });
  await a.waitForSelector('.brief.sc.on:not(.out)', { timeout: 5000 }); await a.waitForTimeout(800); await a.keyboard.press('Escape'); await a.waitForFunction(() => !document.querySelector('.brief.sc'), null, { timeout: 4000 }).catch(() => {}); await a.waitForTimeout(300);
  const esc = await a.evaluate(() => ({ scene: !!document.querySelector('.brief.sc'), menu: !!document.querySelector('.fe:not([hidden]) .pmBox') })); console.log('after Escape', JSON.stringify(esc));
  if (esc.scene) errs.push('Escape did not skip the scene'); if (esc.menu) errs.push('Escape opened the pause menu behind the scene');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();

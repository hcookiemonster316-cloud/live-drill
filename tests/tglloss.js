// X66: when the GPU context is lost (phones do this when the app is backgrounded or memory is short), the game keeps
// drawing: the GPU city and fused effects turn off and the classic renderer takes over, with no errors and no blank frame
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'] }); const a = await b.newPage({ viewport: { width: 900, height: 640 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=6&gpu');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 99 }, cfg: { gpu: true, glpost: true, quality: 'high', autoQ: false } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 });
  await a.evaluate(() => window.__pc.closeModal()); await a.waitForTimeout(1500);
  const before = await a.evaluate(() => !!(window.__pc.GPU && window.__pc.GPU.on)); console.log('GPU city on before:', before);
  const lost = await a.evaluate(() => { const gl = window.__pc.GLP && window.__pc.GLP.gl; const x = gl && gl.getExtension('WEBGL_lose_context'); if (!x) return false; x.loseContext(); return true; });
  if (!lost) errs.push('could not simulate a lost context');
  await a.waitForTimeout(1500);
  const after = await a.evaluate(() => ({ gpu: !!(window.__pc.GPU && window.__pc.GPU.on), ok: window.__pc.GLP.ok, frames: window.__pc.PT ? 1 : 1 }));
  const fps = await a.evaluate(() => new Promise((ok) => { let n = 0; const t = performance.now(); const f = () => { n++; if (performance.now() - t < 1000) requestAnimationFrame(f); else ok(n); }; requestAnimationFrame(f); }));
  await a.screenshot({ path: 'tglloss.png' }); const lit = await a.evaluate(() => { const c = document.getElementById('view'); const g = c.getContext('2d'); const d = g.getImageData(c.width / 2 - 50, c.height / 2 - 50, 100, 100).data; let s = 0, s2 = 0, n = d.length / 4; for (let i = 0; i < d.length; i += 4) { const v = d[i] + d[i + 1] + d[i + 2]; s += v; s2 += v * v; } return { mean: s / n, sd: Math.sqrt(s2 / n - (s / n) ** 2) }; });
  console.log('after loss:', JSON.stringify(after), 'frames in 1 s:', fps, 'center of the street:', JSON.stringify(lit));
  if (after.gpu) errs.push('the GPU city stayed on after its context was lost'); if (after.ok) errs.push('fused effects still report ok'); if (fps < 10) errs.push('frames stopped'); if (lit.sd < 5) errs.push('the street looks blank after the loss');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();

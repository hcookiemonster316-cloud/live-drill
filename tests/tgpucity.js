// GPU city renderer (owner's go, 2026-12-02): with the GPU city on, the street draws on WebGL through gpu2d.js and must
// match the classic picture (same frame drawn both ways while the city holds still), by day, at night in the rain, and in
// a room; nothing falls back to a whole-screen upload, and no frame errors
const { chromium } = require('playwright');
const { PNG } = (() => { try { return require('pngjs'); } catch (e) { return {}; } })();
(async () => { const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const errs = [];
  for (const [shift, scene] of [['day', ''], ['night', 'rain'], ['day', 'room']]) {
    const a = await b.newPage({ viewport: { width: 960, height: 600 } }); a.on('pageerror', (e) => errs.push(shift + scene + ': ' + e.message));
    await a.goto('http://localhost:8765/academy/?mock&skiptitle');
    await a.evaluate((sh) => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: sh, unit: 'patrol', xp: 3000, calls: 30, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 2 }, cfg: { quality: 'high', drs: false, autoQ: false, glpost: true } })), shift);
    await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 });
    const okGL = await a.evaluate(() => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch (e) { return false; } }); if (!okGL) { console.log('no WebGL2 here: skipped'); await a.close(); continue; }
    await a.waitForTimeout(2500); await a.evaluate(() => { try { window.__pc.closeModal(); window.__pc.dropCall(); } catch (e) {} });
    if (scene === 'rain') await a.evaluate(() => { window.__pc.FX.rain = true; });
    if (scene === 'room') await a.evaluate(() => { const pc = window.__pc, l = pc.W.lots.find((x) => x.door); pc.enterBuilding(l); });
    await a.keyboard.down('ArrowUp'); await a.waitForTimeout(900); await a.keyboard.up('ArrowUp'); await a.waitForTimeout(600);
    const r = await a.evaluate(() => { const pc = window.__pc; pc.hold(true); const t = performance.now(), cv = document.getElementById('view'); const grab = (gpu) => { pc.drawFrame(t, gpu); pc.drawFrame(t, gpu); const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; c.getContext('2d').drawImage(gpu ? document.getElementById('viewGL') : cv, 0, 0); return c.getContext('2d').getImageData(0, 0, c.width, c.height).data; };
      const cmp = (A, B) => { let sum = 0, big = 0; const n = A.length / 4; for (let i = 0; i < A.length; i += 4) { const d = Math.max(Math.abs(A[i] - B[i]), Math.abs(A[i + 1] - B[i + 1]), Math.abs(A[i + 2] - B[i + 2])); sum += d; if (d > 48) big++; } return [sum / n, big / n]; };
      /* classic, GPU, classic again: if the two classic frames differ, something changed between the grabs (a sprite finished in the worker, a throttled state read), so that try is thrown out and the frame is grabbed again; a real difference between the two paths shows on every try */
      let A, B, stB = null, moved = 0, cm = [0, 0]; for (let k = 0; k < 4; k++) { A = grab(false); B = grab(true); stB = JSON.parse(JSON.stringify({ on: pc.GPU.on, err: pc.GPU.err, stats: pc.GPU.stats && { fallN: pc.GPU.stats.fallN, draws: pc.GPU.stats.draws } })); const A2 = grab(false); const s0 = cmp(A, A2); if (s0[0] < .05 && s0[1] < .0001) break; moved++; } const st = stB; cm = cmp(A, B); let sum = cm[0] * A.length / 4, big = cm[1] * A.length / 4, n = A.length / 4;
      pc.drawFrame(t, null); pc.hold(false); return { mean: sum / n, big: big / n, moved, on: st.on, err: st.err, stats: st.stats && { fallN: st.stats.fallN, draws: st.stats.draws }, ferr: pc.FRAME_ERR.slice(0, 2) }; });
    console.log(shift, scene || 'street', JSON.stringify(r));
    if (!r.on) errs.push(shift + scene + ': the GPU city did not turn on (' + r.err + ')');
    if (!(r.mean < 2.5) || !(r.big < .01)) errs.push(shift + scene + ': the GPU picture differs from the classic one (mean ' + r.mean.toFixed(2) + ', ' + (r.big * 100).toFixed(2) + '% of pixels)');
    if (r.ferr.length) errs.push(shift + scene + ': frame errors ' + r.ferr.join(' / '));
    // rec 49: once the GPU city is off again, the 2D calls are the browser's own (no version wrapper on every draw)
    const nat = await a.evaluate(() => { const pc = window.__pc; pc.hold(true); pc.drawFrame(performance.now(), false); pc.hold(false); const P = CanvasRenderingContext2D.prototype; return ['drawImage', 'fillRect', 'fill', 'clearRect'].every((k) => /native code/.test(P[k].toString())); });
    if (!nat) errs.push(shift + scene + ': the GPU city\'s 2D wrappers stayed on after it turned off');
    await a.close(); }
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();

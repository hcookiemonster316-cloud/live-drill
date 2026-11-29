// one frame that throws must not stop the picture (owner's report, 2026-11-29: "the images froze but questions still
// pop up and I can pull up the map"): the loop keeps drawing, the error is kept and sent to the quiet error report
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1000, height: 700 } }); const errs = []; a.on('pageerror', (e) => { if (!/forced test failure/.test(e.message)) errs.push(e.message); });
  await a.goto('http://localhost:8765/academy/?mock&skiptitle');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: {} })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 }); await a.waitForTimeout(1500);
  const r = await a.evaluate(() => new Promise((ok) => { const P = CanvasRenderingContext2D.prototype, o = P.drawImage; let thrown = 0; P.drawImage = function (...q) { if (!thrown && this.canvas.id === 'view') { thrown = 1; throw new Error('forced test failure'); } return o.apply(this, q); };
    let sent = 0; addEventListener('error', (e) => { if (/frame: forced test failure/.test(e.message)) sent++; });
    const cv = document.getElementById('view'), snap = () => cv.getContext('2d').getImageData(cv.width / 2 - 40, cv.height / 2 - 40, 80, 80).data.reduce((s, x, i) => s + x * (i % 7), 0);
    setTimeout(() => { const s1 = snap(); window.__pc.P.x += 3; setTimeout(() => { P.drawImage = o; ok({ thrown, kept: window.__pc.FRAME_ERR.length, sent, changed: snap() !== s1 }); }, 1200); }, 800); }));
  console.log('after a throwing frame', JSON.stringify(r)); if (!r.thrown) errs.push('the test never made a frame throw'); if (!r.kept) errs.push('the error was not kept'); if (!r.sent) errs.push('the error was not sent to the error report'); if (!r.changed) errs.push('the picture stopped changing after the error');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();

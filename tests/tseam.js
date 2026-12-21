// no hard seam down the screen (owner's Android screenshot, 2026-12-20: after the rain front passed, the left 56% of the
// screen stayed washed out and the right side was clear, split by a straight vertical line). A phone at Low, the GPU
// city on, the shared sky foggy and a rain front passing; the resolution steps down and back up the way auto-adjust
// does. The screen's left and right halves are sampled in bands just either side of every column: no column may show
// a jump in brightness the whole height of the play area (a seam), during the front, after it and after the steps.
const { chromium } = require('playwright');
const U = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=7&gpu'; /* the GPU city on: its cached gradient pictures were the seam */
(async () => { const b = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'] }); const errs = [];
  const ctx = await b.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 2.625, isMobile: true, hasTouch: true }); const a = await ctx.newPage(); a.on('pageerror', (e) => errs.push(e.message)); a.on('console', (m) => { if (/SEAMDBG/.test(m.text())) console.log(m.text()); });
  await a.goto(U); await a.evaluate(() => { const d = new Date(), m = d.getMonth() + 1; const sea = m >= 6 && m <= 11 ? 'hurricane' : m === 12 || m <= 1 ? 'cold' : 'spring';
    localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-19', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 4200, calls: 23, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 3 }, cal: { day: 1 }, cfg: { quality: 'low', gpu: true },
      sky: { k: '1-Alpha-19|1|day|' + sea, w: { rain: false, storm: false, fog: .7, wind: .1, cold: true, front: null, temp: 55 } } })); });
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.click('#mDone').catch(() => {});
  await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 60000 }); await a.waitForTimeout(3000);
  const clear = async () => { for (let i = 0; i < 5; i++) { await a.evaluate(() => { const pc = window.__pc; try { pc.closeModal(); } catch (e) {} document.querySelectorAll('.tCard,.lorePop,.cn,.modal').forEach((x) => x.remove()); const j = [...document.querySelectorAll('button')].find((x) => /just patrol|back to patrol|got it/i.test(x.innerText) && x.getClientRects().length); if (j) j.click(); }); await a.waitForTimeout(250); } };
  await clear();
  // the worst column step: mean brightness of a 6 px band left of x against 6 px right of x, over the middle of the screen
  // a card that arrives after clear() (a lore card on its own timer) puts its border in the sample: on CI the 'seam' at 7%
  // across was the lore card's inner border. Overlays go away in the same breath as the screenshot.
  const bare = () => a.evaluate(() => { if (!document.getElementById('seamBare')) { const st = document.createElement('style'); st.id = 'seamBare'; st.textContent = '.lorePop,.tCard,.cn,.lpCard,.moment,.momentCard{display:none!important}'; document.head.appendChild(st); } document.querySelectorAll('.lorePop,.tCard,.cn').forEach((x) => x.remove()); const lp = [...document.querySelectorAll('body *')].filter((x) => x.children.length < 40 && /Lore discovered/i.test(x.textContent || '') && getComputedStyle(x).position === 'fixed'); if (lp.length) console.log('SEAMDBG ' + lp.map((x) => x.className || x.id || x.tagName).join(',')); lp.forEach((x) => x.remove()); const m = document.getElementById('modal'); if (m && !m.hidden) { try { window.__pc.closeModal(); } catch (e) {} } });
  const seam = async (tag) => { await bare(); await a.waitForTimeout(150); await bare(); const png = await a.screenshot(); return a.evaluate(async ([b64, tag]) => { const im = new Image(); im.src = 'data:image/png;base64,' + b64; await im.decode(); const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0);
      const y0 = Math.round(im.height * .38), y1 = Math.round(im.height * .72), d = g.getImageData(0, y0, im.width, y1 - y0).data, W = im.width, H = y1 - y0, col = new Float64Array(W);
      for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4; col[x] += d[i] + d[i + 1] + d[i + 2]; }
      // a seam is a step that holds down every row: count rows where the step at x is large and has the same sign
      let worst = [0, 0]; for (let x = Math.round(W * .04); x < W * .96; x += 1) { let same = 0, sgn = 0, n = 0; for (let y = 0; y < H; y += 6) { const i = (y * W + x) * 4, l = (d[i - 16] + d[i - 15] + d[i - 14] + d[i - 32] + d[i - 31] + d[i - 30]) / 6, r = (d[i + 16] + d[i + 17] + d[i + 18] + d[i + 32] + d[i + 33] + d[i + 34]) / 6, st = r - l; n++; if (Math.abs(st) > 9) { const s0 = Math.sign(st); if (!sgn) sgn = s0; if (s0 === sgn) same++; } } const f = same / n; if (f > worst[0]) worst = [f, x / W]; }
      return { tag, worst: +worst[0].toFixed(2), at: +worst[1].toFixed(2) }; }, [png.toString('base64'), tag]).then((r) => { if (r.worst > .6 && process.env.SEAMSHOT) require('fs').writeFileSync(process.env.SEAMSHOT, png); return r; }); };
  const out = [];
  out.push(await seam('fog'));
  await a.evaluate(async () => { const pc = window.__pc, c = pc.clock; pc.front({ on: c - 1, off: c + 1000, st: 0 }); await new Promise((r) => setTimeout(r, 1200)); }); await clear(); out.push(await seam('front'));
  await a.evaluate(async () => { const pc = window.__pc; pc.drsSet && pc.drsSet(.55); await new Promise((r) => setTimeout(r, 1200)); const c = pc.clock; pc.front({ on: c - 10, off: c - 1, st: 1 }); await new Promise((r) => setTimeout(r, 1200)); pc.drsSet && pc.drsSet(1); await new Promise((r) => setTimeout(r, 1500)); }); await clear(); out.push(await seam('after rain, resolution stepped down and up'));
  if (process.env.SHOT) await a.screenshot({ path: process.env.SHOT }); if (process.env.DBG) console.log(JSON.stringify(await a.evaluate(() => { const pc = window.__pc; return { gfx: (() => { try { return JSON.stringify(pc.gfxCheck()).slice(0, 200); } catch (e) { return String(e); } })(), canv: [...document.querySelectorAll('canvas')].filter((x) => x.offsetParent && x.width > 300).map((x) => (x.id || x.className) + ':' + x.width + 'x' + x.height + ':' + getComputedStyle(x).display), drs: typeof pc.drsSet, gpu: pc.gpuOn, gpuq: /gpu/.test(location.search), fog: pc.wx ? pc.wx().fog : null, cfgGpu: pc.S.cfg.gpu, q: pc.S.cfg.quality, sky: pc.S.sky }; })));
  console.log(JSON.stringify(out));
  for (const o of out) if (o.worst > .6) errs.push('a hard seam down the screen (' + o.tag + '): ' + Math.round(o.worst * 100) + '% of rows step at ' + Math.round(o.at * 100) + '% across');
  await b.close(); if (errs.length) { console.log('ERRORS ' + errs.join(' | ')); process.exit(1); } console.log('no errors');
})();

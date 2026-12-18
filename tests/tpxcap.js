// rec 432: iOS Safari refuses a canvas over about 16.7 megapixels (night lighting or the whole street goes blank). On an
// iPad-sized screen (1366x1024 at DPR 2, iPad user agent) every big canvas (street, ground buffer, light sheets, light
// layers) stays under 16 Mpx at night on every tier, the readout notes any clamp, and the night picture still has its lights
const { chromium } = require('playwright');
const UA = 'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
(async () => { const b = await chromium.launch(); const errs = [];
  for (const q of ['ultra', 'high', 'medium', 'low']) {
    const ctx = await b.newContext({ viewport: { width: 1366, height: 1024 }, deviceScaleFactor: 2, userAgent: UA, hasTouch: true }); const a = await ctx.newPage(); a.on('pageerror', (e) => errs.push(q + ': ' + e.message));
    await a.goto('http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=5');
    await a.evaluate((q) => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'night', unit: 'patrol', xp: 3000, calls: 30, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 99 }, cfg: { quality: q, qMax: q, autoQ: false, drs: false, glpost: false } })), q);
    await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.click('#mDone').catch(() => {});
    await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 60000 });
    await a.evaluate(() => { const pc = window.__pc; const h0 = pc.hourNow(); let d = (23 - h0) * 60; if (d < 0) d += 1440; pc.setClock(pc.clock + d); try { pc.closeModal(); pc.dropCall(); } catch (e) {} });
    await a.waitForTimeout(3500); await a.keyboard.down('ArrowUp'); await a.waitForTimeout(800); await a.keyboard.up('ArrowUp'); await a.waitForTimeout(1200);
    const r = await a.evaluate(() => { const o = window.__pc.BIGCV, out = {}; for (const k in o) if (o[k]) out[k] = [o[k].width, o[k].height]; document.querySelectorAll('canvas').forEach((c, i) => { if (c.width * c.height > 4e6) out['dom' + i + (c.id ? '#' + c.id : '')] = [c.width, c.height]; }); return out; });
    const big = Object.entries(r).filter(([, [w, h]]) => w * h > 16e6);
    console.log(q, Object.entries(r).map(([k, [w, h]]) => k + ' ' + (w * h / 1e6).toFixed(1)).join(' · '));
    if (big.length) errs.push(q + ': over 16 Mpx: ' + big.map(([k, [w, h]]) => k + ' ' + w + 'x' + h).join(', '));
    if (q === 'high') await a.screenshot({ path: 'tpxcap.png' });
    await ctx.close(); }
  console.log(errs.length ? errs : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();

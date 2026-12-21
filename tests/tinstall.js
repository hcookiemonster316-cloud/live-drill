// the game installs as an app (mobile rec 393): Chrome's own installability check (the one Lighthouse runs) finds no
// error on a phone, the manifest parses with its icons (192, 512, maskable, monochrome) and start URL, and the page
// carries the iOS tags and a 180 px apple-touch-icon. Runs on the source or the built site (ROOT=_site).
const { chromium } = require('playwright');
(async () => { const errs = [], b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2.625 }); const p = await ctx.newPage();
  await p.goto('http://localhost:8765/academy/?mock&skiptitle'); await p.waitForTimeout(2500);
  const c = await ctx.newCDPSession(p); const r = await c.send('Page.getInstallabilityErrors'); const m = await c.send('Page.getAppManifest');
  console.log('installability errors: ' + JSON.stringify(r.installabilityErrors) + ', manifest errors: ' + JSON.stringify(m.errors));
  (r.installabilityErrors || []).forEach((e) => errs.push('installability: ' + e.errorId)); (m.errors || []).forEach((e) => errs.push('manifest: ' + e.message));
  let mf = {}; try { mf = JSON.parse(m.data || '{}'); } catch (e) { errs.push('the manifest is not JSON'); }
  const ic = mf.icons || [], has = (f) => ic.some(f);
  if (mf.display !== 'standalone') errs.push('display is ' + mf.display); if (!/source=pwa/.test(mf.start_url || '')) errs.push('start_url ' + mf.start_url);
  if (!has((i) => /192/.test(i.sizes))) errs.push('no 192 icon'); if (!has((i) => /512/.test(i.sizes))) errs.push('no 512 icon'); if (!has((i) => /maskable/.test(i.purpose || ''))) errs.push('no maskable icon'); if (!has((i) => /monochrome/.test(i.purpose || ''))) errs.push('no monochrome icon');
  const base = new URL(m.url); for (const i of ic) { const u = new URL(i.src, base).href; const st = await p.evaluate(async (u) => { const r = await fetch(u); return r.ok ? (await r.blob()).type : 'HTTP ' + r.status; }, u); if (!/^image\//.test(st)) errs.push(i.src + ': ' + st); }
  const ios = await p.evaluate(() => ({ touch: (document.querySelector('link[rel="apple-touch-icon"]') || {}).getAttribute ? document.querySelector('link[rel="apple-touch-icon"]').getAttribute('sizes') : null, cap: !!document.querySelector('meta[name="apple-mobile-web-app-capable"],meta[name="mobile-web-app-capable"]'), bar: !!document.querySelector('meta[name="apple-mobile-web-app-status-bar-style"]') }));
  console.log('iOS tags: ' + JSON.stringify(ios)); if (ios.touch !== '180x180') errs.push('apple-touch-icon sizes ' + ios.touch); if (!ios.cap) errs.push('no web-app-capable meta'); if (!ios.bar) errs.push('no status bar style meta');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0);
})();

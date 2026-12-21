// the device class (mobile rec 154): five profiles get the body classes for what they are, not their width alone: the
// owner's Samsung upright (phone, portrait, phone HUD), a phone sideways (phone, landscape, phone HUD with the rail), an
// iPad mini upright (tablet: not the phone HUD), a narrow desktop window (desktop) and a 1920 desktop (desktop).
const { chromium } = require('playwright'); const C = require('./_calls.js');
const P = [['samsung 412x915', { width: 412, height: 915 }, true, 'ffPhone', 'portrait', true], ['phone sideways 844x390', { width: 844, height: 390 }, true, 'ffPhone', 'landscape', true],
  ['ipad mini 744x1133', { width: 744, height: 1133 }, true, 'ffTablet', 'portrait', false], ['desktop 1920x1080', { width: 1920, height: 1080 }, false, 'ffDesk', 'landscape', false], ['desktop window 1100x900', { width: 1100, height: 900 }, false, 'ffDesk', 'landscape', false]];
(async () => { const errs = [], b = await chromium.launch();
  for (const [tag, vp, touch, ff, ori, ph] of P) { const a = await (await b.newContext({ viewport: vp, screen: vp, isMobile: touch, hasTouch: touch })).newPage(); a.on('pageerror', (e) => errs.push(e.message));
    await C.boot(a, { cfg: { sound: false } }, '&seed=3&calm'); const c = await a.evaluate(() => ['ffPhone', 'ffTablet', 'ffDesk', 'portrait', 'landscape', 'phHud', 'phLand'].filter((k) => document.body.classList.contains(k)));
    console.log(tag + ': ' + c.join(' ')); if (!c.includes(ff)) errs.push(tag + ': not ' + ff); if (!c.includes(ori)) errs.push(tag + ': not ' + ori); if (c.includes('phHud') !== ph) errs.push(tag + ': phone HUD ' + (ph ? 'missing' : 'on'));
    await a.close(); }
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0);
})();

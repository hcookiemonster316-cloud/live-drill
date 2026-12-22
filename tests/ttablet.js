// a real tablet layout (mobile recs 154, 443-audit): on an iPad mini upright and sideways and an iPad Air upright
// (touch, short side 500 px or more: ffTablet), the HUD is the wide layout at arm's length: the cards read larger than
// on a desktop of the same size, the +/- zoom buttons are gone (a tablet pinches), and no two HUD pieces overlap or leave
// the screen; the desktop at 1133x744 keeps its own size and its zoom buttons.
const { chromium } = require('playwright'); const C = require('./_calls.js');
const SEL = ['.hTop .hCard,.hTop > *', '#radio', '#orders', '#qTrack', '.mini', '.hBot', '#actBtn', '#lookBtn', '#ptt', '#offHud'];
(async () => { const errs = [], b = await chromium.launch(); const size = {};
  for (const [tag, w, h, touch] of [['desk', 1133, 744, false], ['mini up', 744, 1133, true], ['mini side', 1133, 744, true], ['air up', 820, 1180, true]]) {
    const a = await (await b.newContext({ viewport: { width: w, height: h }, screen: { width: w, height: h }, isMobile: touch, hasTouch: touch })).newPage(); a.on('pageerror', (e) => errs.push(e.message));
    await C.boot(a, { cfg: { sound: false } }, '&seed=9&calm'); await a.evaluate(() => { document.querySelectorAll('.lorePop').forEach((x) => x.remove()); window.__pc.setPaused(true); });
    const r = await a.evaluate((SEL) => { const box = (e) => { if (!e || e.hidden || !e.getClientRects().length) return null; const cs = getComputedStyle(e); if (cs.visibility === 'hidden' || +cs.opacity < .05 || cs.display === 'none') return null; const r = e.getBoundingClientRect(); return r.width && r.height ? r : null; };
      const items = []; SEL.forEach((s) => { if (s.startsWith('.hTop')) document.querySelectorAll('.hTop > *').forEach((e, i) => { const r = box(e); if (r) items.push(['hTop' + i, r]); }); else { const r = box(document.querySelector(s)); if (r) items.push([s, r]); } });
      const over = []; for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) { const A = items[i][1], B = items[j][1], ox = Math.min(A.right, B.right) - Math.max(A.left, B.left), oy = Math.min(A.bottom, B.bottom) - Math.max(A.top, B.top); if (ox > 2 && oy > 2) over.push(items[i][0] + ' x ' + items[j][0] + ' (' + Math.round(ox) + 'x' + Math.round(oy) + ')'); }
      const off = items.filter(([, r]) => r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1).map(([n]) => n); const z = box(document.querySelector('.zoom')), bar = box(document.querySelector('.hBot'));
      return { cls: ['ffTablet', 'ffDesk'].filter((k) => document.body.classList.contains(k)), over, off, zoom: !!z, barH: bar ? Math.round(bar.height) : 0, n: items.length }; }, SEL);
    console.log(tag + ' ' + w + 'x' + h + ': ' + JSON.stringify(r)); size[tag] = r.barH;
    if (touch && !r.cls.includes('ffTablet')) errs.push(tag + ': not a tablet'); if (touch && r.zoom) errs.push(tag + ': the zoom buttons are still there'); if (!touch && !r.zoom) errs.push('desktop lost its zoom buttons');
    if (r.over.length) errs.push(tag + ': overlaps ' + r.over.join(', ')); if (r.off.length) errs.push(tag + ': off screen ' + r.off.join(', '));
    await a.screenshot({ path: 'w_tablet_' + tag.replace(' ', '_') + '.png' }); await a.close(); }
  if (!(size['mini side'] > size.desk * 1.1)) errs.push('the tablet HUD is not larger than the desktop one (' + size['mini side'] + ' vs ' + size.desk + ')');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0);
})();

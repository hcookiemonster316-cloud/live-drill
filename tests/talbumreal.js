// covers academy/watchlog.js, academy/albm.js, academy/talkstate.js (Mech-AI, the album's below-bar item): an album page
// is drawn from the real call, not from its kind. A played call's log entry keeps its photo record: the hour, the lot it
// happened at (its kind and sign), the street, and the people who spoke on it, as plain looks. The album page made from
// it names the street and the time and draws the place and those people. Shots on phone and desktop.
const { chromium } = require('playwright'); const C = require('./_calls.js');
const SHOTS = (process.env.SHOTS || '.') + '/';
(async () => { const b = await chromium.launch(); const errs = [];
  for (const vp of [{ tag: 'phone', width: 390, height: 844, isMobile: true, hasTouch: true }, { tag: 'desk', width: 1280, height: 800 }]) {
    const ctx = await b.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: !!vp.isMobile, hasTouch: !!vp.hasTouch }); const a = await ctx.newPage(); const pe = []; a.on('pageerror', (e) => pe.push(e.message));
    await C.boot(a, { xp: 800, vpart: 'walsh', cfg: { sound: false, callCine: false } }, '&seed=93&calm');
    const t = await C.open(a, "(x) => /disturb|noise|neighbor|dispute|suspicious|welfare|theft|shoplift/i.test(x.title || '')") || await C.open(a);
    if (!t) { errs.push(vp.tag + ': no call to play'); await ctx.close(); continue; }
    await C.play(a, { right: () => true, choose: () => 0 });
    const e = await a.evaluate(() => { const L = window.__pc.WL.log.filter((x) => x.k === 'call'); return L[L.length - 1] || null; });
    if (!e || !e.ph) { errs.push(vp.tag + ': the call left no photo record ' + JSON.stringify(e)); await ctx.close(); continue; }
    if (e.ph.hr == null || !e.ph.lk || !e.ph.st) errs.push(vp.tag + ': the photo record misses the hour, the place or the street ' + JSON.stringify(e.ph).slice(0, 200));
    if (!(e.ph.ppl || []).length) errs.push(vp.tag + ': nobody from the call is in the photo ' + JSON.stringify(e.ph).slice(0, 200));
    const pg = await a.evaluate((e) => { const pc = window.__pc, S = pc.S; pc.closeModal(); S.moments = [{ sh: 3, at: Date.now(), district: 'Central District', k: 'call', w: 1, text: e.text, why: 'You read the person right and did it by the book.', t: e.t, ph: e.ph }]; S.prec = { albAt: 0 }; return import('./albm.js').then((M) => { M.open(S); return { meta: (document.querySelector('.alMeta') || {}).textContent, img: !!document.querySelector('.alSnap img[src^="data:image"]') }; }); }, e);
    if (!pg.img) errs.push(vp.tag + ': the page had no drawn photo'); if (!pg.meta || pg.meta.indexOf(e.ph.st) < 0 || !/\d\d:\d\d/.test(pg.meta)) errs.push(vp.tag + ': the page does not name the street and the time ' + JSON.stringify(pg));
    await a.waitForTimeout(500); await a.screenshot({ path: SHOTS + 'tmechai_album_real_' + vp.tag + '.png' });
    if (pe.length) errs.push(vp.tag + ': page errors ' + pe.slice(0, 3).join(' | ')); await ctx.close();
  }
  await b.close(); console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0); })();

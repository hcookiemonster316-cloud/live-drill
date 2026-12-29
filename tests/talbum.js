// covers academy/albm.js, academy/precinct.js, academy/interiors.js (satisfaction 92, Mech-AH): your best moments in
// a photo album in your station locker. With new pages since you last looked, a fresh photo is taped to the locker by
// the locker-room door; opening the locker shows the album on the first new page (a NEW tag), you can flip pages, the
// first look pays 5 RP a new page and a word from your partner, and the taped photo goes into the album (the next visit
// has none). Shots on phone and desktop: the taped photo, and the album open.
const { chromium } = require('playwright'); const C = require('./_calls.js');
const SHOTS = (process.env.SHOTS || '.') + '/';
const MOM = [{ sh: 2, at: 1766000000000, district: 'Central District', k: 'regular', w: 3, text: 'Mrs. Okafor waved you in for coffee.', why: 'You stopped for Mrs. Okafor, and the block saw it.' },
  { sh: 5, at: 1766100000000, district: 'Harbor District', k: 'pursuit', w: 4, text: 'You called off the chase at the school zone.', why: 'You let the car go at the school zone. The plate did the rest.' },
  { sh: 9, at: 1766200000000, district: 'Central District', k: 'court', w: 5, text: 'Your report held up in court.', why: 'Every line of your report held. The case stood.' }];
(async () => { const b = await chromium.launch(); const errs = [];
  const enter = (a) => a.evaluate(async () => { const pc = window.__pc; if (pc.inside && pc.exitBuilding) { pc.exitBuilding(); await new Promise((r) => setTimeout(r, 700)); } const l = pc.W.lots.find((q) => q.door && /Patrol HQ/.test(q.name || '')); pc.P.inCar = false; pc.enterBuilding(l); for (let i = 0; i < 40 && !pc.inside; i++) await new Promise((r) => setTimeout(r, 150)); for (let i = 0; i < 30 && !pc.W.staff.some((s) => s.thing); i++) await new Promise((r) => setTimeout(r, 150)); return !!pc.inside; });
  for (const vp of [{ tag: 'phone', width: 390, height: 844, isMobile: true, hasTouch: true }, { tag: 'desk', width: 1280, height: 800 }]) {
    const ctx = await b.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: !!vp.isMobile, hasTouch: !!vp.hasTouch }); const a = await ctx.newPage(); const pe = []; a.on('pageerror', (e) => pe.push(e.message));
    await C.boot(a, { xp: 800, moments: MOM, prec: { albAt: MOM[0].at }, vpart: 'walsh', cfg: { sound: false, callCine: false } }, '&seed=92&calm');
    await a.evaluate(() => { const pc = window.__pc; pc.holdCalls(99999); if (pc.curCall) pc.dropCall(); pc.closeModal(); });
    if (!(await enter(a))) { errs.push(vp.tag + ': could not walk into the station'); await ctx.close(); continue; }
    const st = await a.evaluate(() => { const pc = window.__pc, W = pc.W, t = W.staff.find((s) => s.thing), ph = W.props.find((p) => p.k === 'albump'); if (t) { pc.P.x = t.x + .3; pc.P.y = t.y + 1.3; try { pc.cineF(t.x, t.y, 2.2); } catch (e) {} } return { locker: !!t, photo: !!ph, on: t && ph ? Math.hypot(t.x - ph.x, t.y - ph.y) : 99 }; });
    if (!st.locker) errs.push(vp.tag + ': no locker to open'); if (!st.photo || st.on > .5) errs.push(vp.tag + ': no fresh photo taped to your locker ' + JSON.stringify(st));
    for (let i = 0; i < 8; i++) { await a.evaluate(() => { const pc = window.__pc; if (!document.getElementById('modal').hidden) pc.closeModal(); document.querySelectorAll('.rv').forEach((x) => { const k = x.querySelector('[data-a=keep]'); if (k) k.click(); else x.click(); }); }); await a.waitForTimeout(400); }
    await a.waitForTimeout(1200); await a.screenshot({ path: SHOTS + 'tmechah_album_locker_' + vp.tag + '.png' }); await a.evaluate(() => { try { window.__pc.cineF(null); } catch (e) {} });
    const xp0 = await a.evaluate(() => window.__pc.S.xp); await a.evaluate(() => window.__pc.W.staff.find((s) => s.thing).act());
    await a.waitForSelector('#alBook', { timeout: 5000 }).catch(() => errs.push(vp.tag + ': the locker did not open the album'));
    const pg = await a.evaluate(() => ({ n: (document.getElementById('alN') || {}).textContent, isNew: !!document.querySelector('.alNew'), cap: (document.querySelector('.alCap') || {}).textContent, say: (document.getElementById('alSay') || {}).textContent }));
    if (pg.n !== '2 / 3' || !pg.isNew || !/school zone/.test(pg.cap || '')) errs.push(vp.tag + ': the album did not open on the first new page ' + JSON.stringify(pg)); if (!/(Walsh|Park|Castillo), over your shoulder/.test(pg.say || '')) errs.push(vp.tag + ': no word from your partner ' + JSON.stringify(pg));
    await a.waitForTimeout(500); await a.screenshot({ path: SHOTS + 'tmechah_album_open_' + vp.tag + '.png' }); await a.click('#alPrev'); await a.waitForTimeout(400); await a.screenshot({ path: SHOTS + 'tmechah_album_open2_' + vp.tag + '.png' }); await a.click('#alNext');
    await a.click('#alNext'); const p3 = await a.evaluate(() => document.getElementById('alN').textContent); if (p3 !== '3 / 3') errs.push(vp.tag + ': Next did not turn the page (' + p3 + ')');
    const ui = await a.evaluate(() => ({ foot: !!document.querySelector('#modal .whatNext'), img: !!document.querySelector('.alSnap img[src^="data:image"]'), cap: (document.querySelector('.alCap') || {}).textContent, txt: (document.querySelector('.alTxt') || {}).textContent }));
    if (ui.foot) errs.push(vp.tag + ': the Next bar showed under the album'); if (!ui.img) errs.push(vp.tag + ': the page had no drawn photo'); if (!ui.txt || ui.txt === ui.cap) errs.push(vp.tag + ': the line under the photo repeats the caption ' + JSON.stringify(ui));
    await a.click('#alShut'); await a.waitForFunction((x0) => window.__pc.S.xp > x0, xp0, { timeout: 5000 }).catch(() => errs.push(vp.tag + ': new pages paid nothing as the locker shut')); const gone = await a.evaluate(() => !window.__pc.W.props.some((p) => p.k === 'albump')); if (!gone) errs.push(vp.tag + ': the taped photo stayed on the locker after you looked');
    await enter(a); await a.waitForTimeout(800); const again = await a.evaluate(() => ({ photo: window.__pc.W.props.some((p) => p.k === 'albump'), locker: window.__pc.W.staff.some((s) => s.thing) })); if (again.photo || !again.locker) errs.push(vp.tag + ': the next visit was wrong ' + JSON.stringify(again));
    if (pe.length) errs.push(vp.tag + ' page errors: ' + pe.slice(0, 2).join(' / ')); await ctx.close(); }
  await b.close(); console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0);
})();

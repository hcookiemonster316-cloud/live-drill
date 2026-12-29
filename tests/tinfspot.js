// covers academy/infspot.js, academy/arcs.js (satisfaction 79; Mech-AD): the source stands at the place they named, at
// ease when logged (a nod, a line, 5 RP once a shift), nervous when kept off the books (looks over each shoulder, steps
// back when you come close), and after a burned case walks off when they see you.
const { chromium } = require('playwright'); const C = require('./_calls.js');
const SHOTS = (process.env.SHOTS || '.') + '/';
(async () => { const b = await chromium.launch(); const errs = [];
  for (const vp of [{ tag: 'phone', width: 390, height: 844, isMobile: true, hasTouch: true }, { tag: 'desk', width: 1280, height: 800 }]) {
    const ctx = await b.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: !!vp.isMobile, hasTouch: !!vp.hasTouch }); const a = await ctx.newPage(); const pe = []; a.on('pageerror', (e) => pe.push(e.message));
    await C.boot(a, { cfg: { sound: false, callCine: false } }, '&seed=7&calm');
    await a.evaluate(() => { setInterval(() => { const pc = window.__pc; try { if (pc.curCall) pc.dropCall(); } catch (e) {} }, 100); }); /* a call the city sends meanwhile holds the street (never on a call): this test is about the street */
    const go = (doc) => a.evaluate((doc) => { const pc = window.__pc, S = pc.S, W = pc.W, P = pc.P; try { pc.dropCall(); } catch (e) {} pc.closeModal(); const l = W.lots.find((x) => x.name === 'Downtown Transit Center' && x.door); if (!l) return null;
      const e = (S.ever = S.ever || {}); e.infLast = null; e.inf = { fac: 'linings', st: 'split', n: 2, sh: pc.MEM.shiftNo, o: 0, doc: doc ? 1 : 0, off: doc ? 0 : 1 }; S.infsp = {}; P.inCar = false; P.path = []; P.x = l.door[0] + 1.7 + 9; P.y = l.door[1] + 1.4; P.moving = false; return [l.door[0] + 1.7, l.door[1] + .9]; }, doc);

    const live = () => a.evaluate(() => { document.querySelectorAll('.rv').forEach((x) => { const k = x.querySelector('[data-a=keep]'); if (k) k.click(); else x.click(); }); /* a keepsake card that came up meanwhile is tapped away, as a player would: the street (and the source) waits under it */ return globalThis.__pcInfSpot && globalThis.__pcInfSpot.live; });
    const waitK = async (k) => { for (let i = 0; i < 120; i++) { const L = await live(); if (L && L.k === k) return L; await a.waitForTimeout(250); } return null; };
    const at = await go(true); if (!at) { errs.push(vp.tag + ': no Downtown Transit Center'); }
    const easy = await waitK('easy'); if (!easy) errs.push(vp.tag + ': the logged source never stood at their spot');
    const xp0 = await a.evaluate(() => window.__pc.S.xp); await a.evaluate((at) => { const P = window.__pc.P; P.x = at[0] + 2.5; P.y = at[1] + .5; }, at);
    let nod = 0; for (let i = 0; i < 40 && !nod; i++) { nod = await a.evaluate(() => (window.__pc.S.stat || {}).srcEasy || 0); if (!nod) await a.waitForTimeout(150); }
    await a.waitForTimeout(1300); await a.screenshot({ path: SHOTS + 'tmechad_src_easy_' + vp.tag + '.png' }); await a.waitForTimeout(1500);
    const e2 = await live(), paid = (await a.evaluate(() => window.__pc.S.xp)) - xp0;
    if (!nod) errs.push(vp.tag + ': the logged source said nothing as you came by'); if (!e2 || e2.gest !== 'hip') errs.push(vp.tag + ': the logged source was not at ease ' + JSON.stringify(e2)); if (!(paid >= 5)) errs.push(vp.tag + ': no RP for the nod (' + paid + ')');
    // off the books: nervous, glancing, steps back
    await go(false); const nv = await waitK('nerv'); if (!nv) errs.push(vp.tag + ': the off-the-books source never stood at their spot');
    const faces = [], fl = () => faces.filter((f, i) => i && f !== faces[i - 1]).length; for (let i = 0; i < 40 && fl() < 2; i++) { const L = await live(); if (L) faces.push(L.face); await a.waitForTimeout(250); } /* by condition, up to 10 s: a look every 0.7-1.4 s, and a slow runner's ticks come late (CI 52345880857 saw one look in 3 s) */
    const flips = fl(); if (flips < 2) errs.push(vp.tag + ': the nervous source never looked over their shoulder ' + faces.join(','));
    const x0 = (await live() || {}).x; await a.evaluate((at) => { const P = window.__pc.P; P.x = at[0] + 2.2; P.y = at[1] + .6; }, at);
    let nerv = 0; for (let i = 0; i < 40 && !nerv; i++) { nerv = await a.evaluate(() => (window.__pc.S.stat || {}).srcNervous || 0); if (!nerv) await a.waitForTimeout(150); }
    let n2 = null; for (let i = 0; i < 60; i++) { n2 = await live(); if (n2 && n2.gest === 'cross' && Math.abs(n2.x - x0) > .3) break; await a.waitForTimeout(150); } /* on a slow runner the step back takes more frames: wait for it, not for a fixed time (CI 52316337095) */
    await a.screenshot({ path: SHOTS + 'tmechad_src_nervous_' + vp.tag + '.png' });
    if (!nerv) errs.push(vp.tag + ': the nervous source said nothing when you came close'); if (!n2 || n2.gest !== 'cross' || !(Math.abs(n2.x - x0) > .3)) errs.push(vp.tag + ': the nervous source did not step back ' + JSON.stringify(n2));
    // burned: walks off
    await a.evaluate((at) => { const pc = window.__pc, e = pc.S.ever; e.inf = null; e.infLast = { fac: 'linings', out: 'burned' }; (e.infDone = e.infDone || {}).linings = 1; /* as arcs.js writes it at the climax: the next offer is another faction's source */ pc.P.x = at[0] + 12; }, at); const cold = await waitK('cold'); if (!cold) errs.push(vp.tag + ': the burned source never stood at their spot');
    await a.evaluate((at) => { const P = window.__pc.P; P.x = at[0] + 3; }, at); let gone = false; for (let i = 0; i < 80 && !gone; i++) { await a.evaluate(() => { try { if (window.__pc.curCall) window.__pc.dropCall(); } catch (e) {} }); gone = !(await live()); if (!gone) await a.waitForTimeout(150); }
    const back = await a.evaluate(async () => { await new Promise((r) => setTimeout(r, 2500)); return !!globalThis.__pcInfSpot.live; }); if (!gone || back) errs.push(vp.tag + ': the burned source did not walk off and stay gone this shift ' + JSON.stringify({ gone, back, cold, z: await a.evaluate(() => window.__pc.S.infsp) }));
    // after a win: one last look (Mech-AE): a word by the bag, 10 RP, down the block, and never again
    await a.evaluate((at) => { const pc = window.__pc, e = pc.S.ever; e.infLast = { fac: 'linings', out: 'win' }; (e.infDone = e.infDone || {}).linings = 1; /* as arcs.js writes it at the climax: the next offer is another faction's source */ pc.P.x = at[0] + 12; }, at); const last = await waitK('last'); if (!last) errs.push(vp.tag + ': the relocated source never came for a last look ' + JSON.stringify(await a.evaluate(() => { const pc = window.__pc, e = pc.S.ever, I = globalThis.__pcInfSpot; let w = null; try { w = I && I.want(pc.W); w = w && { k: w.k, fac: w.inf.fac }; } catch (er) { w = 'err ' + er.message; } return { inf: e.inf, infLast: e.infLast, z: pc.S.infsp, want: w, live: I && I.live, ar: pc.UC && pc.UC.AR && pc.UC.AR.dbg, P: [pc.P.x, pc.P.y], inside: !!pc.inside, did: pc.W.did }; })));
    const xpL = await a.evaluate(() => window.__pc.S.xp); await a.evaluate((at) => { const P = window.__pc.P; P.x = at[0] + 3.5; P.y = at[1] + .9; }, at);
    let said = 0; for (let i = 0; i < 100 && !said; i++) { said = await a.evaluate(() => (window.__pc.S.stat || {}).srcLast || 0); if (!said) await a.waitForTimeout(150); } /* the word waits for a free stage: on a loaded runner it came after 6 s (CI 52410674165: paid and gone, said 0) */
    await a.waitForTimeout(900); await a.screenshot({ path: SHOTS + 'tmechae_src_last_' + vp.tag + '.png' });
    let left = false; for (let i = 0; i < 100 && !left; i++) { left = !(await live()); if (!left) await a.waitForTimeout(150); } const paidL = (await a.evaluate(() => window.__pc.S.xp)) - xpL, once = await a.evaluate(() => !!(window.__pc.S.infsp || {}).last_linings);
    if (!said || !left || !(paidL >= 10) || !once) errs.push(vp.tag + ': the relocated source\'s last look did not land ' + JSON.stringify({ said, left, paidL, once }));
    if (pe.length) errs.push(vp.tag + ' page errors: ' + pe.slice(0, 2).join(' / ')); await ctx.close(); }
  await b.close(); console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0);
})();

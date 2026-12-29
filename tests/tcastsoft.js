// covers academy/castsoft.js, academy/shown.js, academy/mates.js (satisfaction 257): the sergeant's soft side comes in
// five small moments outside Patrol HQ, in order, three or more clean shifts apart; a wrong choice pending or on file
// keeps her behind the desk; the night one waits for dark. Then on the street: on foot by HQ, she steps out, says the
// first one (your first report), you answer and she answers what you said; +2 trust with her and castSoft counted.
// Shots $SHOTS/$SHOTP_castsoft_<dev>.png.
const url = require('url'), path = require('path'), C = require('./_calls.js'), { chromium } = require('playwright');
const SHOTS = process.env.SHOTS || path.join(__dirname, 'out'), PFX = process.env.SHOTP || 'j25';
(async () => { const errs = [], M = await import(url.pathToFileURL(path.resolve(__dirname, '../academy/castsoft.js')).href);
  const S = { cond: { pending: [], file: [] } };
  if (M.due(S, 2, 12)) errs.push('a moment before shift 3'); let m = M.due(S, 3, 12); if (!m || m.k !== 'report') errs.push('the first moment is not the report');
  S.cs257 = { n: 1, sh: 3 }; if (M.due(S, 5, 12)) errs.push('the next one came two shifts later'); if (!M.due(S, 6, 12)) errs.push('no moment three shifts later');
  S.cond.pending = [{ id: 'x', sh: 5 }]; if (M.due(S, 6, 12)) errs.push('a moment with a wrong choice pending'); S.cond.pending = []; S.cond.file = [{ sh: 4 }]; if (M.due(S, 6, 12)) errs.push('a moment right after a wrong choice on file'); S.cond.file = [];
  S.cs257 = { n: 2, sh: 3 }; if (M.due(S, 9, 12)) errs.push('the night moment by day'); if (!M.due(S, 9, 22)) errs.push('the night moment at night');
  S.cs257 = { n: 5, sh: 3 }; if (M.due(S, 30, 22)) errs.push('a sixth moment');
  for (const mo of M.MOMENTS) { if (/!/.test(mo.line + mo.reply.map((r) => r.back).join(' '))) errs.push(mo.k + ': exclamation'); if (mo.reply.length !== 2) errs.push(mo.k + ': two answers'); }
  if (errs.length) { console.log('ERRORS ' + errs.join(' / ')); process.exit(1); }
  const b = await chromium.launch(); const out = [];
  for (const [tag, vp] of [['desk', { width: 1280, height: 800 }], ['phone', { width: 390, height: 844, isMobile: true, hasTouch: true }]]) { if (process.env.DEV && process.env.DEV.indexOf(tag) < 0) continue;
    const a = await b.newPage({ viewport: vp }); a.on('pageerror', (e) => errs.push(tag + ': ' + e.message));
    await C.boot(a, { stat: { shifts: 9 }, cfg: { rideWith: 'solo' } }, '&calm&shown&seed=33');
    const ok = await a.evaluate(async () => { for (let i = 0; i < 80 && !globalThis.__pcCastSoft; i++) await new Promise((r) => setTimeout(r, 250)); const pc = window.__pc; if (!globalThis.__pcCastSoft) return 'not installed'; pc.holdCalls && pc.holdCalls(999); pc.dropCall && pc.dropCall(); pc.S.mem.shift = Math.max(pc.S.mem.shift || 0, 4); /* the fourth shift: MEM.shiftNo reads S.mem.shift */ pc.S.cs257 = { n: 0, sh: -99 }; pc.S.cond = Object.assign(pc.S.cond || {}, { pending: [], file: [] }); pc.S.pmem = pc.S.pmem || {}; pc.S.pmem.castillo = { t: 60, log: [] }; pc.P.inCar = false; return 'ok'; });
    if (ok !== 'ok') { errs.push(tag + ': ' + ok); await a.close(); continue; }
    // walk to the front of HQ, then stay beside her when she comes out
    let said = null; for (let i = 0; i < 70 && !said; i++) { said = await a.evaluate(() => { const pc = window.__pc, rv = document.querySelector('.rv button[data-a="keep"]'); if (rv) rv.click(); if (pc.closeModal && !document.getElementById('modal').hidden) pc.closeModal(); const hq = pc.W.lots.find((l) => l.kind === 'hq' && l.door), h = globalThis.__pcShown.live().find((x) => x.role === 'helper');
        if (!h && hq && Math.hypot(pc.P.x - hq.door[0], pc.P.y - hq.door[1]) > 6) { pc.P.path = []; pc.P.x = hq.door[0] + 1.5; pc.P.y = hq.door[1] + 2.5; } /* in front of HQ once; she walks up to you */
        const B = (pc.POL.barks || []).find((x) => /first report/.test(x.text || '')); return B ? B.text : null; }); if (!said) await a.waitForTimeout(700); }
    out.push(tag + ': ' + (said || 'nothing')); if (!said) { errs.push(tag + ': Castillo never came out with the first moment ' + JSON.stringify(await a.evaluate(() => ({ q: globalThis.__pcShown.quiet(), h: globalThis.__pcShown.helping(), sh: window.__pc.MEM.shiftNo, cs: window.__pc.S.cs257 })))); await a.close(); continue; }
    await a.waitForTimeout(1600); await a.screenshot({ path: SHOTS + '/' + PFX + '_castsoft_' + tag + '.png' }); out.push(tag + ' where: ' + JSON.stringify(await a.evaluate(() => { const pc = window.__pc, B = (pc.POL.barks || []).find((x) => /first report/.test(x.text || '')), e = B && B.e; return { sp: (pc.speakerOf('castillo') || {}).look, e: e && { x: e.x, y: e.y, shirt: e.shirt, hat: e.hat, kit: e.kit }, me: [pc.P.x, pc.P.y], isMe: e === pc.P }; })));
    const rep = await a.evaluate(async () => { for (let i = 0; i < 30 && !document.querySelector('.shReply.on .shRb'); i++) await new Promise((r) => setTimeout(r, 200)); const bt = [...document.querySelectorAll('.shReply .shRb')].find((x) => /that bad/.test(x.textContent)) || document.querySelector('.shReply .shRb'); if (!bt) return null; const mine = bt.textContent; bt.click(); for (let i = 0; i < 30; i++) { await new Promise((r) => setTimeout(r, 200)); const B = (window.__pc.POL.barks || []).find((x) => /honest|sergeant\. Not before/i.test(x.text || '')); if (B) return [mine, B.text]; } return [mine, null]; });
    if (!rep || !rep[1]) errs.push(tag + ': her answer did not come ' + JSON.stringify(rep)); else if (/that bad/.test(rep[0]) && !/honest/.test(rep[1])) errs.push(tag + ': her answer does not follow yours ' + JSON.stringify(rep));
    for (let i = 0; i < 60 && (await a.evaluate(() => window.__pc.S.pmem.castillo.t)) < 62; i++) await a.waitForTimeout(250); /* the pay comes after the moment clears (shown.js) */ const r = await a.evaluate(() => ({ t: window.__pc.S.pmem.castillo.t, n: (window.__pc.S.stat || {}).castSoft || 0, cs: window.__pc.S.cs257 })); out.push(tag + ' after: ' + JSON.stringify(r));
    if (!r.n || !r.cs || r.cs.n !== 1) errs.push(tag + ': the moment did not count'); if (!(r.t >= 62)) errs.push(tag + ': +2 trust with her did not land');
    await a.close(); }
  await b.close(); console.log(out.join('\n')); console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0); })();

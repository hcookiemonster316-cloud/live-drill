// covers academy/grown.js, academy/marks23.js, academy/markline.js (satisfaction 86): the kid who brought the crayon
// thank-you to Patrol HQ (a board card you saw) is a teenager 8+ shifts later, in an apron at the door of a cafe, pizza
// place or shop in the district, in the kid's own skin and colours (kidLook); on foot nearby they call out once by name
// (grownSeen, +1 trust, 10 RP); 16+ shifts later they're still there and nod (grownLater). Shots $SHOTP (default j24)_grown_*.
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path'); const C = require('./_calls.js');
const SHOTS = process.env.SHOTS || path.join(__dirname, 'out'); fs.mkdirSync(SHOTS, { recursive: true }); const PFX = process.env.SHOTP || 'j24';
const poll = async (a, fn, arg, ms) => { const t0 = Date.now(); while (Date.now() - t0 < (ms || 15000)) { await a.evaluate(() => { const pc = window.__pc; if (pc && pc.closeModal && !document.getElementById('modal').hidden) pc.closeModal(); const rv = document.querySelector('.rv button[data-a="keep"]'); if (rv) rv.click(); }).catch(() => {}); /* a card or keepsake that came up meanwhile: a player closes it */ if (await a.evaluate(fn, arg).catch(() => false)) return true; await a.waitForTimeout(250); } return false; };
(async () => { const b = await chromium.launch(); const errs = [];
  for (const [tag, vp] of [['desk', { width: 1280, height: 800 }], ['phone', { width: 390, height: 844, isMobile: true, hasTouch: true }]]) {
    const a = await b.newPage({ viewport: vp }); a.on('pageerror', (e) => errs.push(tag + ': ' + e.message));
    await C.boot(a, { stat: { shifts: 9 } }, '&calm&shown&seed=28');
    await a.evaluate(() => { const pc = window.__pc; if (pc.holdCalls) pc.holdCalls(999); if (pc.dropCall) pc.dropCall(); const st = pc.hourNow() - pc.clock / 60; pc.setClock(((11 - st + 48) % 24) * 60); pc.P.inCar = false; });
    if (!(await poll(a, () => !!globalThis.__pcGrown, null, 30000))) { errs.push(tag + ': grown.js never installed'); await a.close(); continue; }
    await a.evaluate(() => { const pc = window.__pc, n = pc.MEM.shiftNo - 10; /* the board visit was ten shifts ago */ pc.S.j23 = pc.S.j23 || {}; pc.S.j23.cards = [{ who: 'the Ortiz kids', kid: 'Luna', sh: n, seen: n, par: 'Rosa Ortiz', where: 'the park', lk: { skin: '#c68642', shirt: '#475569' } }]; });
    // walk the district's job spots until the teenager is out
    const L = await (async () => { for (let i = 0; i < 40; i++) { const l = await a.evaluate(() => { const G = globalThis.__pcGrown, pc = window.__pc; if (G.live()) return G.live(); const W = pc.W, c = pc.S.j23.cards[0], ls = W.lots.filter((x) => /^(cafe|pizza|shop|books|diner|laundromat)$/.test(x.kind) && x.door); let h = 7; for (const ch of String(c.kid + c.who + W.did)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; const l = ls[h % ls.length]; const wt = W.walk.filter((t) => { const d = Math.hypot(t[0] + .5 - l.door[0], t[1] + .5 - l.door[1]); return d > 3 && d < 5; })[0]; pc.P.x = wt ? wt[0] + .5 : l.door[0] + 3.5; pc.P.y = wt ? wt[1] + .5 : l.door[1] + 3.5; pc.P.path = []; return null; /* on the sidewalk near the shop, as a player walking past */ }); if (l) return l; await a.waitForTimeout(400); } return null; })();
    if (!L) { errs.push(tag + ': nobody grown up at work'); await a.close(); continue; }
    if (L.st !== 1) errs.push(tag + ': the wrong stage ' + L.st);
    const said = await poll(a, () => (window.__pc.POL.barks || []).some((x) => /Luna/.test(x.text || '')), null, 45000); /* she comes out of the door and walks up to you */
    if (!said) errs.push(tag + ': the teenager never called out ' + JSON.stringify(await a.evaluate(() => ({ h: globalThis.__pcShown.helping(), q: globalThis.__pcShown.quiet(), lv: globalThis.__pcShown.live().filter((x) => x.role === 'helper'), me: [window.__pc.P.x, window.__pc.P.y], bn: !document.getElementById('banner').hidden })))); else { await a.waitForTimeout(2400); await a.screenshot({ path: SHOTS + '/' + PFX + '_grown_' + tag + '.png' }); }
    const m = await a.evaluate(() => { const pc = window.__pc, e = (pc.POL.barks || []).filter((x) => /Luna/.test(x.text || '')).map((x) => x.e)[0]; return { st: (pc.S.stat || {}).grownSeen || 0, skin: e && e.skin, d: e ? Math.hypot(e.x - pc.P.x, e.y - pc.P.y) : 99 }; });
    if (!m.st) errs.push(tag + ': grownSeen not counted'); if (m.d > 2.6) errs.push(tag + ': she spoke from ' + m.d.toFixed(1) + ' tiles away, not beside you'); if (m.skin && m.skin !== '#c68642') errs.push(tag + ': the teenager is not the kid from the board ' + m.skin);
    await a.close(); }
  await b.close(); console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0); })();

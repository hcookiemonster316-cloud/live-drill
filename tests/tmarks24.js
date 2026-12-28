// covers academy/marks24.js, academy/echoes.js, academy/city30.js, academy/markline.js (satisfaction 60): on a block
// whose trust is +5 or better, a graffiti tag (city30's, S.fixes kind 'tag') becomes a mural about a case closed on that
// block (a park made safe: swings), the painter is out the shift it goes up and says what it's for (muralSeen), and
// city30 no longer asks you to report that tag. Shots $SHOTP (default j24)_mural_*.
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path'); const C = require('./_calls.js');
const SHOTS = process.env.SHOTS || path.join(__dirname, 'out'); fs.mkdirSync(SHOTS, { recursive: true }); const PFX = process.env.SHOTP || 'j24'; // each worker's shots keep their own names (SHOTP=j25 ...)
const poll = async (a, fn, arg, ms) => { const t0 = Date.now(); while (Date.now() - t0 < (ms || 15000)) { await a.evaluate(() => { const pc = window.__pc; if (pc && pc.closeModal && !document.getElementById('modal').hidden) pc.closeModal(); const rv = document.querySelector('.rv button[data-a="keep"]'); if (rv) rv.click(); }); const v = await a.evaluate(fn, arg).catch(() => null); if (v) return v; await a.waitForTimeout(250); } return null; };
(async () => { const b = await chromium.launch(); const errs = [];
  for (const [tag, vp] of [['desk', { width: 1280, height: 800 }], ['phone', { width: 390, height: 844, isMobile: true, hasTouch: true }]]) {
    const a = await b.newPage({ viewport: vp }); a.on('pageerror', (e) => errs.push(tag + ': ' + e.message));
    await C.boot(a, { stat: { shifts: 9 } }, '&calm&shown&seed=24');
    await a.evaluate(() => { const pc = window.__pc; if (pc.holdCalls) pc.holdCalls(999); if (pc.dropCall) pc.dropCall(); const st = pc.hourNow() - pc.clock / 60; pc.setClock(((11 - st + 48) % 24) * 60); });
    if (!(await poll(a, () => !!globalThis.__pcMarks24, null, 30000))) { errs.push(tag + ': marks24.js never installed'); await a.close(); continue; }
    // a tagged wall on a block you turned around, where you made the park safe two shifts ago
    const at = await a.evaluate(() => { const pc = window.__pc, W = pc.W, S = pc.S, l = W.lots.find((x) => x.kind === 'park' && x.door) || W.lots.find((x) => x.door && !x.sub); if (!l) return null;
      const x = l.door[0] + 1.3, y = l.door[1] - .3, bk = Math.floor((x - 2) / 11) + ',' + Math.floor((y - 2) / 11); S.btrust = S.btrust || {}; (S.btrust[W.did] = S.btrust[W.did] || {})[bk] = 6;
      S.j22 = S.j22 || { op: [], pk: [], lp: [], pq: [] }; S.j22.pk.push({ x: x - 1, y: y + 1, did: W.did, sh: pc.MEM.shiftNo - 2, said: 1 });
      S.fixes = (S.fixes || []).concat([{ k: 'tag', x, y, did: W.did, at: Date.now(), t: 0, done: 0, rep: 0, where: l.name, crew: 'Public Works' }]); return [x, y]; });
    if (!at) { errs.push(tag + ': no lot to tag'); await a.close(); continue; }
    await a.evaluate((at) => { const me = window.__pc.P; me.inCar = false; me.x = at[0] + 6; me.y = at[1] + 5; }, at);
    const m = await poll(a, () => { const L = globalThis.__pcMarks24.list(), k = Object.keys(L)[0]; return k ? L[k] : null; }, null, 10000);
    if (!m) errs.push(tag + ': no mural went up on the turned block'); else if (m.k !== 'park') errs.push(tag + ': the mural is not about the park case (' + m.k + ')');
    const said = await poll(a, (at) => { const pc = window.__pc; pc.P.x = at[0] + 1.6; pc.P.y = at[1] + 1.8; return (pc.POL.barks || []).some((x) => /Block voted|tags off|Kids picked|streetlight/.test(x.text) && x.e && x.e.keep) && (pc.S.stat || {}).muralSeen; }, at, 20000);
    if (!said) errs.push(tag + ': the painter said nothing'); else { await a.waitForTimeout(1500); await a.screenshot({ path: SHOTS + '/' + PFX + '_mural_' + tag + '.png' }); }
    const asked = await a.evaluate(() => Object.keys(((window.__pc.S.c30 || {}).ask) || {}).length); void asked; /* city30's own report ask is skipped for the mural (no chip) */
    if (await a.evaluate(() => [...document.querySelectorAll('.ackChip')].some((x) => /graffiti|tag/i.test(x.textContent)))) errs.push(tag + ': still asked to report the painted-over tag');
    { const fe = await a.evaluate(() => { const e = window.__pc.FRAME_ERR; return e ? String(e.stack || e).slice(0, 200) : null; }); if (fe) errs.push(tag + ': a frame threw: ' + fe); }
    await a.close(); }
  await b.close(); if (errs.length) { console.log('ERRORS ' + errs.join(' / ')); process.exit(1); } console.log('no errors');
})().catch((e) => { console.log('FAIL tmarks24 ' + e.message); process.exit(1); });

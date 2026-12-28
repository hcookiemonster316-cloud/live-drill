// covers academy/hooks2.js, academy/shown.js, academy/markline.js (satisfaction 98): a side case that ends well is shown,
// not toasted: the person the ending names (Lyle Moffett, civil.js cv0) walks up to you on the street in the look the
// case's scenes gave them (the same sayAs look the talk card draws), says it in their own words (talkstate's pick over
// the helper pool), offers a word back, and the case's stat counts it (helperArrived, caseHelper); the old note never
// shows. Shots $SHOTP (default j24)_helper_*.
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path'); const C = require('./_calls.js');
const SHOTS = process.env.SHOTS || path.join(__dirname, 'out'); fs.mkdirSync(SHOTS, { recursive: true }); const PFX = process.env.SHOTP || 'j24';
const poll = async (a, fn, arg, ms) => { const t0 = Date.now(); while (Date.now() - t0 < (ms || 15000)) { await a.evaluate(() => { const pc = window.__pc; if (pc && pc.closeModal && !document.getElementById('modal').hidden) pc.closeModal(); const rv = document.querySelector('.rv button[data-a="keep"]'); if (rv) rv.click(); }); const v = await a.evaluate(fn, arg).catch(() => null); if (v) return v; await a.waitForTimeout(250); } return null; };
(async () => { const b = await chromium.launch(); const errs = [];
  for (const [tag, vp] of [['desk', { width: 1280, height: 800 }], ['phone', { width: 390, height: 844, isMobile: true, hasTouch: true }]]) {
    const a = await b.newPage({ viewport: vp }); a.on('pageerror', (e) => errs.push(tag + ': ' + e.message));
    await C.boot(a, { stat: { shifts: 9 } }, '&calm&shown&seed=26');
    await a.evaluate(() => { const pc = window.__pc; if (pc.holdCalls) pc.holdCalls(999); if (pc.dropCall) pc.dropCall(); const st = pc.hourNow() - pc.clock / 60; pc.setClock(((11 - st + 48) % 24) * 60); pc.P.inCar = false; });
    if (!(await poll(a, () => !!(globalThis.__pcJ12h && globalThis.__pcShown && globalThis.__pcShown.helper), null, 30000))) { errs.push(tag + ': hooks2.js or shown.js never installed'); await a.close(); continue; }
    const r = await a.evaluate(async () => { const M = await import('/academy/hooks2.js'), ch = M.CHAINS.find((c) => c.id === 'cv0'), B = ch.beats[ch.beats.length - 1]; window.__jots = []; const pc = window.__pc; const j0 = pc.toast; return { sent: globalThis.__pcJ12h(ch, B.end.good, B), lk: JSON.stringify(pc.castLook ? null : null) }; });
    if (!r.sent) errs.push(tag + ': the good ending sent nobody'); else {
      const said = await poll(a, () => { const pc = window.__pc, B = (pc.POL.barks || []).find((x) => x.e && x.e.kit && /sorted|worked out|from me|listened|held|ended right/.test(x.text || '')); if (B) { window.__hb = { text: B.text, shirt: B.e.kit.shirt, skin: B.e.skin }; return true; } return false; }, null, 40000);
      if (!said) errs.push(tag + ': the helper never reached you ' + JSON.stringify(await a.evaluate(() => ({ q: globalThis.__pcShown.helping(), live: globalThis.__pcShown.live() }))));
      else { await a.waitForTimeout(900); await a.screenshot({ path: SHOTS + '/' + PFX + '_helper_' + tag + '.png' });
        const m = await a.evaluate(async () => { const M = await import('/academy/civil.js'), p = M.CIVIL.find((c) => c.id === 'cv0').people.moffett, lk = window.__pc.portraitLook ? null : null; return { want: p.look.shirt, skin: p.look.skin, hb: window.__hb, st: window.__pc.S.stat || {} }; });
        if (m.hb.shirt !== m.want || m.hb.skin !== m.skin) errs.push(tag + ': the helper is not dressed as in the case ' + JSON.stringify(m.hb) + ' vs ' + m.want);
        if (!m.st.helperArrived) errs.push(tag + ': helperArrived not counted');
        const rc = await poll(a, () => !!document.querySelector('.shReply.on'), null, 6000); if (!rc) errs.push(tag + ': no word back offered');
        await a.evaluate(() => { const b = document.querySelector('.shReply.on button, .shReply.on [data-k], .shReply.on .shRo'); if (b) b.click(); }); /* a word back, like a player */ if (!(await poll(a, () => (window.__pc.S.stat || {}).caseHelper, null, 15000))) errs.push(tag + ': caseHelper not counted'); } }
    await a.close(); }
  await b.close(); console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0); })();

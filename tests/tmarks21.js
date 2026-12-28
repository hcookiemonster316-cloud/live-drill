// covers academy/marks21.js, academy/shown.js (satisfaction 56, 64, 67): what a call left behind stays on the street.
//  67 a burglary leaves tape, a crash skid marks, a death flowers and candles at the spot for this shift and the next,
//     then they're gone; 56 a neighbor dispute settled well shows a grill and new pickets with the two of them at it next
//     shift, and one says so as you walk up (grillSeen); 64 the Gazette's story is read on a bench and the reader says
//     the headline (paperRead). Shots j21_marks_*.
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path'); const C = require('./_calls.js');
const SHOTS = process.env.SHOTS || path.join(__dirname, 'out'); fs.mkdirSync(SHOTS, { recursive: true });
const poll = async (a, fn, arg, ms) => { const t0 = Date.now(); while (Date.now() - t0 < (ms || 15000)) { await a.evaluate(() => { const pc = window.__pc; if (pc && pc.closeModal && !document.getElementById('modal').hidden) pc.closeModal(); }); const v = await a.evaluate(fn, arg).catch(() => null); if (v) return v; await a.waitForTimeout(250); } return null; };
(async () => { const b = await chromium.launch(); const errs = [];
  for (const [tag, vp] of [['desk', { width: 1280, height: 800 }], ['phone', { width: 390, height: 844, isMobile: true, hasTouch: true }]]) {
    const a = await b.newPage({ viewport: vp }); a.on('pageerror', (e) => errs.push(tag + ': ' + e.message));
    await C.boot(a, { stat: { shifts: 9 } }, '&calm&shown&seed=21');
    await a.evaluate(() => { const pc = window.__pc; if (pc.holdCalls) pc.holdCalls(999); if (pc.dropCall) pc.dropCall(); });
    if (!(await poll(a, () => !!globalThis.__pcMarks, null, 25000))) { errs.push(tag + ': marks21.js never installed'); await a.close(); continue; }
    // 67: three calls end near you; the marks are drawn this shift and the next, gone the one after
    const at = await a.evaluate(() => { const pc = window.__pc, W = pc.W, l = W.lots.filter((x) => x.door)[3], x = l.door[0] + .5, y = l.door[1] + .5, E = (t, dx, dy, good) => pc.WV().emit('call', { title: t, vcn: 'Pat Lowe', where: l.name, x: x + dx, y: y + dy, did: W.did, ended: { good } }, { choices: [] });
      E('Burglary in progress', 0, 0, true); E('Two-car crash at the light', 4, 0, true); E('Unattended death', 0, 4, true); pc.P.x = x + 2; pc.P.y = y + 4.5; pc.P.inCar = false; return [x, y]; });
    let m = await a.evaluate(() => globalThis.__pcMarks.live().marks.af.map((x) => x.k).sort().join(',')); if (m !== 'flowers,skid,tape') errs.push(tag + ': aftermath marks this shift: ' + m);
    await a.waitForTimeout(1500); await a.screenshot({ path: SHOTS + '/j21_marks_after_' + tag + '.png' });
    await a.evaluate(() => { window.__pc.S.mem.shift += 1; }); m = await a.evaluate(() => globalThis.__pcMarks.live().marks.af.length); if (m !== 3) errs.push(tag + ': the marks did not stay into the next shift (' + m + ')');
    await a.evaluate(() => { window.__pc.S.mem.shift += 1; }); m = await a.evaluate(() => globalThis.__pcMarks.live().marks.af.length); if (m) errs.push(tag + ': the marks stayed past a day (' + m + ')');
    // 56: a fence dispute settled well; next shift the grill, the pickets and the two of them
    await a.evaluate((at) => { const pc = window.__pc, W = pc.W; pc.WV().emit('call', { title: 'Neighbors arguing over a fence', vcn: 'Gil Moss', where: 'Elm St', x: at[0] - 3, y: at[1] - 3, did: W.did, ended: { good: true } }, { choices: [] }); pc.S.mem.shift += 1; pc.P.x = at[0] + 6; pc.P.y = at[1] + 2; }, at);
    const gr = await poll(a, () => { const L = globalThis.__pcMarks.live(); return L.marks.gr.length && L.people; }, null, 8000); if (!gr) errs.push(tag + ': no grill and neighbors the shift after the deal');
    const said = await poll(a, () => { const pc = window.__pc, g = globalThis.__pcMarks.state().gr.slice(-1)[0], s = g && g.spot; if (!s) return null; pc.P.x = s[0] + 2.2; pc.P.y = s[1] + 1.4; return (pc.POL.barks || []).find((x) => /grill|charcoal|cookout/.test(x.text)) && (pc.S.stat || {}).grillSeen; }, null, 15000);
    if (!said) errs.push(tag + ': the neighbors said nothing as you walked up ' + JSON.stringify(await a.evaluate(() => ({ stg: !!self.__pcStg, st: globalThis.__pcShown.stage(), modal: !document.getElementById('modal').hidden, dlg: !document.getElementById('dlg').hidden, banner: !document.getElementById('banner').hidden && document.getElementById('banner').innerText.slice(0, 50), call: !!window.__pc.curCall, cut: !!document.querySelector('.cutscene, .cn, .brief.sc:not(.out), .lorePop, .rv'), m: globalThis.__pcMarks.live() })))); else { await a.waitForTimeout(1300); await a.evaluate(() => { const pc = window.__pc; if (!document.getElementById('modal').hidden) pc.closeModal(); }); await a.waitForTimeout(300); await a.screenshot({ path: SHOTS + '/j21_marks_grill_' + tag + '.png' }); } /* the test's mid-shift shift bump opens its recap card: closed for the shot */
    await a.waitForTimeout(7000);
    // 64: the Gazette on a bench, read out to you
    const bench = await a.evaluate(() => { const pc = window.__pc, W = pc.W, bn = W.props.find((p) => p.t === 'bench'); if (!bn) return null; pc.S.gzB = [['Kids Walk to Lincoln Elementary Again', 'test']]; pc.P.x = bn.x + 8; pc.P.y = bn.y + 3; return [bn.x, bn.y]; });
    if (!bench) errs.push(tag + ': no bench in the district'); else {
      const rd = await poll(a, () => globalThis.__pcMarks.live().readers[0], null, 20000); if (!rd) errs.push(tag + ': nobody sat down with the paper ' + JSON.stringify(await a.evaluate(() => ({ stg: !!self.__pcStg, st: globalThis.__pcShown.stage(), modal: !document.getElementById('modal').hidden, dlg: !document.getElementById('dlg').hidden, banner: !document.getElementById('banner').hidden && document.getElementById('banner').innerText.slice(0, 50), call: !!window.__pc.curCall, cut: !!document.querySelector('.cutscene, .cn, .brief.sc:not(.out), .lorePop, .rv'), m: globalThis.__pcMarks.live() }))));
      const heard = await poll(a, () => { const pc = window.__pc, r = globalThis.__pcMarks.live().readers[0]; if (!r) return null; pc.P.x = r.x + 2; pc.P.y = r.y + 1.2; return (pc.POL.barks || []).find((x) => /Lincoln Elementary/.test(x.text)) && (pc.S.stat || {}).paperRead; }, null, 15000);
      if (!heard) errs.push(tag + ': the reader never read you the headline'); else { await a.waitForTimeout(1300); await a.screenshot({ path: SHOTS + '/j21_marks_paper_' + tag + '.png' }); } }
    await a.close(); }
  await b.close(); if (errs.length) { console.log('ERRORS ' + errs.join(' / ')); process.exit(1); } console.log('no errors');
})().catch((e) => { console.log('FAIL tmarks21 ' + e.message); process.exit(1); });

// The city remembers, part three (city28.js, mech-t): 176 the council report (place, problem, evidence; a funded report
// puts a fix on the street, block trust, the Gazette and the hot spot's quiet clock; a hunch gets tabled), 194 the public
// safety board (trend table, the first read each week pays, the Gazette notices a fall), 195 the season played back on
// the Community Trust map.
const { chromium } = require('playwright'); const fs = require('fs'); const C = require('./_calls.js');
(async () => { const errs = [];
  const shots = process.env.SHOTS || 'out'; try { fs.mkdirSync(shots, { recursive: true }); } catch (e) {}
  const b = await chromium.launch();
  for (const vp of [{ width: 1100, height: 760, tag: 'desk' }, { width: 390, height: 780, tag: 'phone' }]) {
    const a = await b.newPage({ viewport: { width: vp.width, height: vp.height } }); a.on('pageerror', (e) => errs.push(vp.tag + ': ' + e.message));
    await C.boot(a, { xp: 1300, calls: 60, stat: { shifts: 15 }, cal: { day: 6 } }, '&calm&seed=28');
    await a.evaluate(() => { const pc = window.__pc; pc.VAR.wantPair = () => false; pc.holdCalls(99999); if (pc.curCall) pc.dropCall(); const bn = document.getElementById('banner'); if (bn) bn.style.visibility = 'hidden'; });
    let ok = false; for (let i = 0; i < 120 && !ok; i++) { ok = await a.evaluate(async () => !!(await import('./mechb.js')).MB.c28); if (!ok) await a.waitForTimeout(250); } if (!ok) { errs.push('city28.js did not load'); break; }
    // ---------- 176: the council report ----------
    const k0 = await a.evaluate(async () => { const pc = window.__pc, did = pc.W.did, MB = (await import('./mechb.js')).MB, sh = pc.MEM.shiftNo; const Z = MB.c26.X(), k = did + ':Corner Market';
      Z.hs[k] = { n: [sh - 3, sh - 2, sh - 1, sh], t: 'Shoplifting in progress', x: 4 * 11 + 7, y: 3 * 11 + 7 }; Z.hs[did + ':Elm Laundromat'] = { n: [sh - 1, sh], t: 'Noise complaint', x: 60, y: 60 };
      const h = MB.c28.crHTML(did); pc.openModal('<div class="sceneHead"><b>CASE FILE</b><h2>Front board</h2></div>' + h + '<div class="qAct"><button type="button" id="mClose">Close</button></div>'); return { h: !!h, k }; });
    if (!k0.h) errs.push(vp.tag + ': no council report on the front board with a place at four calls');
    const pick = async (re) => { for (let i = 0; i < 20; i++) { const t = await a.evaluate((s) => { const r = new RegExp(s); const bs = [...document.querySelectorAll('.c28Cr button')]; const b0 = bs.find((x) => r.test(x.textContent)); if (b0) { const all = bs.map((x) => x.textContent.length); b0.click(); return all; } return null; }, re); if (t) return t; await a.waitForTimeout(100); } return null; };
    await pick('Write the report'); await a.waitForTimeout(150);
    const p1 = await pick('Corner Market'); if (!p1) errs.push(vp.tag + ': the report did not offer the hot spots');
    await a.waitForTimeout(150); await a.screenshot({ path: shots + '/tmecht_council_' + vp.tag + '.png' });
    const p2 = await pick('light over the side lot'); if (!p2) errs.push(vp.tag + ': the problem step did not offer the cause'); else if (Math.max(...p2) - Math.min(...p2) > 30) errs.push(vp.tag + ': problem options differ in length ' + p2);
    const p3 = await pick('from my own reports'); if (!p3) errs.push(vp.tag + ': the evidence step did not offer your numbers'); else if (Math.max(...p3) - Math.min(...p3) > 25) errs.push(vp.tag + ': evidence options differ in length ' + p3);
    const met = await a.evaluate(async (k) => { const pc = window.__pc, S = pc.S, did = pc.W.did, MB = (await import('./mechb.js')).MB, M = MB.c28; const R = M.X().cr, sent = R && R.st === 'sent' && R.ok, txt = document.querySelector('.c28Cr').innerText;
      const t0 = ((S.btrust || {})[did] || {})['4,3'] || 0, f0 = (S.fixes || []).length; R.sh = pc.MEM.shiftNo - 1; M.crMeet();
      return { sent, txt, st: M.X().cr.st, fix: (S.fixes || []).length - f0, k: (S.fixes || []).slice(-1)[0], dt: (((S.btrust || {})[did] || {})['4,3'] || 0) - t0, gz: (S.gzB || []).map((g) => g[0]), hot: (MB.c26.X().fx[k] || {}).k }; }, k0.k);
    console.log(vp.tag, 'council', JSON.stringify(met));
    if (!met.sent || !/Sent/.test(met.txt)) errs.push(vp.tag + ': a report with the cause and the numbers was not sent as a strong one');
    if (met.st !== 'funded' || met.fix !== 1 || !met.k || met.k.k !== 'light' || met.dt !== 2 || !met.gz.some((g) => /Council Funds New Light at Corner Market/.test(g)) || met.hot !== 'fix') errs.push(vp.tag + ': the council meeting did not fund the fix (street, trust, Gazette, hot spot) ' + JSON.stringify(met));
    // a hunch is tabled
    const tb = await a.evaluate(async () => { const pc = window.__pc, did = pc.W.did, M = (await import('./mechb.js')).MB.c28; const Z = M.X(); Z.cr = { m: 'x', st: 'sent', where: 'Elm', k: did + ':Elm', did, ok: false, sh: pc.MEM.shiftNo - 1, why: 'it blamed the people, not the cause' }; M.crMeet(); return Z.cr.st; });
    if (tb !== 'tabled') errs.push(vp.tag + ': a weak report was not tabled (' + tb + ')');
    await a.evaluate(() => window.__pc.closeModal());
    // ---------- 194: the safety board ----------
    const bd = await a.evaluate(async () => { const pc = window.__pc, S = pc.S, did = pc.W.did, M = (await import('./mechb.js')).MB.c28, sh = pc.MEM.shiftNo, Z = M.X(); Z.lg[did] = {}; for (let i = 0; i < 10; i++) Z.lg[did][sh - i] = [i < 5 ? 1 : 3, i < 5 ? 0 : 1, i < 5 ? 1 : 2, i < 5 ? 62 : 50]; Z.bd = {}; Z.gz = {};
      const xp0 = S.xp; M.readBoard(); await new Promise((r) => setTimeout(r, 700)); const t = document.querySelector('.c28Tb'); return { rows: t ? t.querySelectorAll('tr').length : 0, txt: t ? t.innerText : '', paid: S.xp - xp0, wk: Z.bd.wk }; });
    await a.waitForTimeout(200); await a.screenshot({ path: shots + '/tmecht_board_' + vp.tag + '.png' }); console.log(vp.tag, 'board', JSON.stringify(bd));
    if (bd.rows < 2 || !/▼ 10/.test(bd.txt)) errs.push(vp.tag + ': the board does not show calls falling (15 to 5) ' + bd.txt);
    if (!(bd.paid > 0) || !bd.wk) errs.push(vp.tag + ': the first read of the week did not pay');
    const gz = await a.evaluate(async () => { const pc = window.__pc, M = (await import('./mechb.js')).MB.c28; pc.closeModal(); M.X().lg[pc.W.did][pc.MEM.shiftNo][0] = 1; window.__pc.WV().emit('shift'); return (pc.S.gzB || []).map((g) => g[0]); });
    if (!gz.some((g) => /^Calls Down in /.test(g))) errs.push(vp.tag + ': the Gazette did not notice calls falling by a third ' + gz);
    // the chip at the board
    const chip = await a.evaluate(async () => { const pc = window.__pc, M = (await import('./mechb.js')).MB.c28, b0 = M.boardAt(pc.W); if (!b0) return 'no board'; pc.P.x = b0[0]; pc.P.y = b0[1] + .5; M.X().bd.ask = null; M.tick(); return 'ok'; });
    let got = null; for (let i = 0; i < 120 && !got && chip === 'ok'; i++) { got = await a.evaluate(() => { const c = [...document.querySelectorAll('.ackChip')].find((x) => /safety board/.test(x.textContent)); return c ? c.textContent : null; }); if (!got) await a.waitForTimeout(250); }
    if (!got) errs.push(vp.tag + ': no chip to read the board when standing at it (' + chip + ') ' + await a.evaluate(() => [...document.querySelectorAll('.ackChip')].map((x) => x.textContent + '|' + x.className).join(' / ') + ' free=' + window.__pc.streetFree(true) + ' ask=' + window.__pc.S.c28.bd.ask));
    // ---------- 195: the season on the map ----------
    await a.evaluate(async () => { const pc = window.__pc, did = pc.W.did, M = (await import('./mechb.js')).MB.c28; M.X().pv = { sea: 'old', b: { [did]: { '4,4': 0, '5,5': 2, '6,6': 1 } }, e: { [did]: { '4,4': 5, '5,5': -1, '6,6': 4 } }, seen: 0 }; pc.trustMap(); });
    let pl = null; for (let i = 0; i < 30 && !pl; i++) { pl = await a.evaluate(() => { const b0 = [...document.querySelectorAll('#modal button')].find((x) => /Last season/.test(x.textContent)); if (b0) { b0.click(); return 1; } return null; }); if (!pl) await a.waitForTimeout(150); }
    if (!pl) errs.push(vp.tag + ': no Last season button on the trust map'); else {
      await a.waitForTimeout(650); await a.screenshot({ path: shots + '/tmecht_season_' + vp.tag + '.png' }); await a.waitForTimeout(900);
      const ps = await a.evaluate(() => ({ t: document.getElementById('tmInfo').innerText, up: document.querySelectorAll('.tmCell.c28Up').length, seen: window.__pc.S.c28.pv.seen }));
      console.log(vp.tag, 'season', JSON.stringify(ps)); if (!/2 blocks warmed to you, 1 cooled/.test(ps.t) || ps.up !== 2 || !ps.seen) errs.push(vp.tag + ': the playback did not count and pulse the blocks ' + JSON.stringify(ps)); }
    if (vp.tag === 'desk') { const ht = await a.evaluate(async () => { const H = await import('./howto.js'); const all = H.HOWTO.flatMap((s) => s[1]); return ['council', 'safetyboard', 'seasonmap'].filter((k) => !all.find((e) => e[0] === k) || !H.MECHANICS[k]); }); if (ht.length) errs.push('no How to Play page or registry row for ' + ht); }
    await a.close(); }
  await b.close(); console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0); })();

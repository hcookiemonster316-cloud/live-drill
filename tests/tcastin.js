// covers academy/castsoft.js, academy/rooms.js (Journey23: a Castillo soft moment inside HQ): after the coffee (the
// second of her five moments outside), three or more clean shifts on, she is at her desk in the watch commander's
// office with the bottom drawer open; never before the coffee, never twice, never with a wrong choice pending or on
// file. Then in the building: walk into Patrol HQ, she is there, you talk to her, she answers what you said, and +2
// trust with her lands as the talk leaves the screen. Then the next of the series (Journey24): her brother's plant, in
// her hands on the set, answered to what you said; the series goes in order, one more moment outside each, the
// scanner only after dark. Shots $SHOTS/$SHOTP_castin_<dev>*.png.
const url = require('url'), path = require('path'), C = require('./_calls.js'), { chromium } = require('playwright');
const SHOTS = process.env.SHOTS || path.join(__dirname, 'out'), PFX = process.env.SHOTP || 'j27';
(async () => { const errs = [], M = await import(url.pathToFileURL(path.resolve(__dirname, '../academy/castsoft.js')).href);
  const S = { cond: { pending: [], file: [] }, cs257: { n: 1, sh: 3 } };
  if (M.dueIn(S, 9)) errs.push('inside before the coffee'); S.cs257 = { n: 2, sh: 3 }; if (M.dueIn(S, 5)) errs.push('inside two shifts after the last'); if (!M.dueIn(S, 6)) errs.push('not inside three shifts on');
  S.cond.pending = [{ sh: 5 }]; if (M.dueIn(S, 6)) errs.push('inside with a wrong choice pending'); S.cond.pending = []; S.cs257.in = 6; if (M.dueIn(S, 20)) errs.push('inside twice');
  for (const m of M.INSIDES) if (/!/.test(m.line + m.see + m.look + m.reply.map((r) => r.back).join(' '))) errs.push(m.k + ': exclamation');
  /* the series (Journey24): in order, each after one more moment outside; the scanner only after dark */
  const S2 = { cond: { pending: [], file: [] }, cs257: { n: 2, sh: 3, in: 6, ins: 1 } }; if (M.nextIn(S2, 12, 12)) errs.push('the plant before the night count');
  S2.cs257.n = 3; S2.cs257.sh = 6; let m2 = M.nextIn(S2, 9, 12); if (!m2 || m2.k !== 'plant') errs.push('not the plant next: ' + (m2 && m2.k)); if (M.nextIn(S2, 8, 12)) errs.push('the plant two shifts after');
  S2.cs257 = { n: 5, sh: 6, ins: 3 }; if (M.nextIn(S2, 9, 12)) errs.push('the scanner by day'); m2 = M.nextIn(S2, 9, 22); if (!m2 || m2.k !== 'scanner') errs.push('no scanner at night'); S2.cs257.ins = 4; if (M.nextIn(S2, 30, 22)) errs.push('a fifth inside');
  if (!M.dueIn({ cond: {}, cs257: { n: 3, sh: 1, in: 4 } }, 9, 12)) errs.push('an old save (in set) does not move on to the plant');
  if (errs.length) { console.log('ERRORS ' + errs.join(' / ')); process.exit(1); }
  const b = await chromium.launch(); const out = [];
  for (const [tag, vp] of [['desk', { width: 1280, height: 800 }], ['phone', { width: 390, height: 844, isMobile: true, hasTouch: true }]]) { if (process.env.DEV ? process.env.DEV.indexOf(tag) < 0 : tag !== 'desk') continue;
    const a = await b.newPage({ viewport: vp }); a.on('pageerror', (e) => errs.push(tag + ': ' + e.message));
    await C.boot(a, { stat: { shifts: 9 }, cfg: { rideWith: 'solo' }, mem: { shift: 9 }, cs257: { n: 2, sh: 2 }, pmem: { castillo: { t: 60, log: [] } } }, '&calm&seed=33');
    const st = await a.evaluate(async () => { for (let i = 0; i < 80 && !globalThis.__pcCastSoft; i++) await new Promise((r) => setTimeout(r, 250)); const pc = window.__pc; if (!globalThis.__pcCastSoft) return 'not installed'; pc.holdCalls && pc.holdCalls(999); pc.dropCall && pc.dropCall(); pc.S.cond = Object.assign(pc.S.cond || {}, { pending: [], file: [] });
      const hq = pc.W.lots.find((l) => l.kind === 'hq' && l.door); pc.enterBuilding(hq); for (let i = 0; i < 40 && !pc.W.inside; i++) await new Promise((r) => setTimeout(r, 150)); const W = pc.W, e = (W.staff || []).find((x) => x.seat === 'castillo_in'); return e ? { x: e.x, y: e.y, inside: !!W.inside, sh: pc.MEM.shiftNo } : 'not at her desk: ' + JSON.stringify({ inside: !!W.inside, sh: pc.MEM.shiftNo, cs: pc.S.cs257, staff: (W.staff || []).map((x) => x.seat || (x.npc || {}).id) }); });
    out.push(tag + ' desk: ' + JSON.stringify(st)); if (typeof st === 'string') { errs.push(tag + ': ' + st); await a.close(); continue; }
    await a.evaluate(() => { const pc = window.__pc, e = pc.W.staff.find((x) => x.seat === 'castillo_in'); pc.P.x = e.x; pc.P.y = e.y + 1.2; pc.P.path = []; }); await a.waitForTimeout(900); await a.screenshot({ path: SHOTS + '/' + PFX + '_castin_' + tag + '.png' });
    await a.evaluate(() => { const e = window.__pc.W.staff.find((x) => x.seat === 'castillo_in'); e.act.call(e); }); await a.waitForSelector('#dlg:not([hidden])', { timeout: 8000 }).catch(() => errs.push(tag + ': no talk'));
    const t0 = await a.evaluate(() => window.__pc.S.pmem.castillo.t); let said = [];
    for (let i = 0; i < 40; i++) { const tx = await a.evaluate(() => { const d = document.getElementById('dlg'); return d.hidden ? null : d.innerText.replace(/\s+/g, ' ').slice(0, 300); }); if (tx === null) break; if (said[said.length - 1] !== tx) said.push(tx);
      if (/count one less/.test(tx) && !said.shot) { said.shot = 1; await a.waitForTimeout(600); await a.screenshot({ path: SHOTS + '/' + PFX + '_castin_' + tag + '_talk.png' }); }
      await a.evaluate(() => { const d = document.getElementById('dlg'), o = [...d.querySelectorAll('.dlgOpts [data-k]:not([disabled])')].find((x) => /snack drawer/.test(x.textContent)); if (o) o.click(); else d.click(); }); await a.waitForTimeout(500); }
    out.push(tag + ' said: ' + said.map((x) => x.slice(0, 70)).join(' | ')); if (!said.some((x) => /skip dinner/.test(x))) errs.push(tag + ': her answer did not follow yours');
    for (let i = 0; i < 30 && (await a.evaluate(() => window.__pc.S.pmem.castillo.t)) < t0 + 2; i++) await a.waitForTimeout(200);
    const r = await a.evaluate(() => ({ t: window.__pc.S.pmem.castillo.t, n: (window.__pc.S.stat || {}).castSoftIn || 0, cs: window.__pc.S.cs257 })); out.push(tag + ' after: ' + JSON.stringify(r) + ' from ' + t0);
    if (!(r.t >= t0 + 2)) errs.push(tag + ': +2 trust did not land'); if (!r.n || !r.cs || r.cs.in == null) errs.push(tag + ': the moment did not count');
    // the next in the series: her brother's plant, in her hands on the set, her answer to yours
    for (let i = 0; i < 20 && !(await a.evaluate(() => document.getElementById('dlg').hidden)); i++) await a.waitForTimeout(250);
    for (let i = 0; i < 10 && (await a.evaluate(() => { const m = document.getElementById('modal'); return m && !m.hidden; })); i++) { await a.evaluate(() => { const b = document.querySelector('#modal button:not(.ghost):not([disabled])'); if (b) b.click(); }); await a.waitForTimeout(500); } /* the shift's Ledger can come up as the shift turns */
    await a.evaluate(() => { const pc = window.__pc, Z = pc.S.cs257; Z.n = 3; Z.sh = pc.MEM.shiftNo - 3; const e = pc.W.staff.find((x) => x.seat === 'castillo_in') || { x: pc.P.x, y: pc.P.y - 1 }; globalThis.__pcCastSoft.inside(e); });
    await a.waitForSelector('#dlg:not([hidden])', { timeout: 8000 }).catch(() => errs.push(tag + ': no plant talk')); const said2 = []; let prop = null;
    for (let i = 0; i < 40; i++) { const tx = await a.evaluate(() => { const d = document.getElementById('dlg'); return d.hidden ? null : d.innerText.replace(/\s+/g, ' ').slice(0, 300); }); if (tx === null) break; if (said2[said2.length - 1] !== tx) said2.push(tx);
      if (/outlived two desks/.test(tx) && !said2.shot) { said2.shot = 1; await a.waitForTimeout(600); prop = await a.evaluate(() => { const st = window.__pc.SC && window.__pc.SC.stageOn; return !!(st && st.mo); }); await a.screenshot({ path: SHOTS + '/' + PFX + '_castin_' + tag + '_plant.png' }); }
      await a.evaluate(() => { const d = document.getElementById('dlg'), o = [...d.querySelectorAll('.dlgOpts [data-k]:not([disabled])')].find((x) => /Marco/.test(x.textContent)); if (o) o.click(); else d.click(); }); await a.waitForTimeout(500); }
    out.push(tag + ' plant: ' + said2.map((x) => x.slice(0, 60)).join(' | ')); if (!said2.some((x) => /wasn.t paper/.test(x))) errs.push(tag + ': the plant answer did not follow yours'); if (!prop) errs.push(tag + ': the plant was not staged in her hands');
    for (let i = 0; i < 20 && !((await a.evaluate(() => window.__pc.S.cs257.ins)) >= 2); i++) await a.waitForTimeout(200); if (!((await a.evaluate(() => window.__pc.S.cs257.ins)) >= 2)) errs.push(tag + ': the plant did not count');
    await a.close(); }
  await b.close(); console.log(out.join('\n')); console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0); })();

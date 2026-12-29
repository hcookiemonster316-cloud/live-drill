// covers academy/regcase.js, academy/hooks2.js, academy/personsheet.js (satisfaction 260, Journey24): a regular's fear
// becomes their case. Rules (no browser): each case opens only for a regular with four hearts, an indoor place and that
// fear; the regular is kept in the save; one at a time; the case's cue, kicker and ending name that regular; a good
// answer is +1 heart with them. Then in the game: the cue at their door, inside they are there in their own look, the
// scene, a good answer (their heart and trust), a shift later the second beat with the other person, and the good
// ending (the helper walks up in their look, hooks2). Shots $SHOTS/$SHOTP_regcase_<dev>[_in|_two].png.
const url = require('url'), path = require('path'), C = require('./_calls.js'), { chromium } = require('playwright');
const SHOTS = process.env.SHOTS || path.join(__dirname, 'out'), PFX = process.env.SHOTP || 'j27';
(async () => { const errs = [], RC = await import(url.pathToFileURL(path.resolve(__dirname, '../academy/regcase.js')).href), PS = await import(url.pathToFileURL(path.resolve(__dirname, '../academy/personsheet.js')).href);
  for (const ch of RC.REGCASE) { let rid = null, role = ''; for (let i = 0; i < 800 && !rid; i++) { role = i % 2 ? 'Corner store owner' : 'Homeowner'; const sh = PS.sheetOf({ id: 'zz' + i, name: 'Pat Ruiz', role }); if (ch.fits.test(sh.want + ' ' + sh.fear)) rid = 'zz' + i; }
    const lot = { name: 'Elm House', door: [3, 3], kind: 'houses' }, S = { stat: { shifts: 9 }, npc: { [rid]: 3 } }; globalThis.__pc = { S, W: { did: 2, lots: [lot] }, regs: [{ n: { id: rid, name: 'Pat Ruiz', role }, lot }] };
    const B = ch.beats[0]; if (B.start(S)) errs.push(ch.id + ': opened at three hearts'); S.npc[rid] = 4; await new Promise((r) => setTimeout(r, 520)); if (!B.start(S)) { errs.push(ch.id + ': did not open at four hearts'); continue; }
    if (B.at(2) !== 'Elm House') errs.push(ch.id + ': not at their door'); if (!/^Pat\b/.test(B.cue) || !/^PAT'S CASE/.test(B.kick)) errs.push(ch.id + ': the cue does not name them: ' + B.cue + ' / ' + B.kick);
    const last = ch.beats[ch.beats.length - 1]; if (!/^Pat\b/.test(last.end.good)) errs.push(ch.id + ': the ending does not name them'); ch.hr(1); if (S.npc[rid] !== 5) errs.push(ch.id + ': no heart');
    lot.kind = 'park'; delete S.rc260; await new Promise((r) => setTimeout(r, 520)); if (B.start(S)) errs.push(ch.id + ': opened at a park (no inside)');
    for (const b of ch.beats) for (const o of b.opts({ n: 0, c: [] })) for (const l of o[2]) if (/!/.test(l[1])) errs.push(ch.id + ': exclamation'); }
  if (errs.length) { console.log('ERRORS ' + errs.join(' / ')); process.exit(1); } delete globalThis.__pc;
  const b = await chromium.launch(); const out = [];
  for (const [tag, vp] of [['desk', { width: 1280, height: 800 }], ['phone', { width: 390, height: 844, isMobile: true, hasTouch: true }]]) { if (process.env.DEV ? process.env.DEV.indexOf(tag) < 0 : tag !== 'desk') continue;
    const a = await b.newPage({ viewport: vp }); a.on('pageerror', (e) => errs.push(tag + ': ' + e.message));
    await C.boot(a, { stat: { shifts: 9, d0shifts: 4 }, cfg: { rideWith: 'solo' } }, '&calm&seed=31');
    const r0 = await a.evaluate(async () => { const pc = window.__pc; pc.holdCalls && pc.holdCalls(999); pc.dropCall && pc.dropCall(); const M = await import('./hooks2.js'); for (let i = 0; i < 60 && !M.LIVE; i++) await new Promise((r) => setTimeout(r, 250)); if (!M.LIVE) return 'hooks2 not live';
      const PS = await import('./personsheet.js'), RC = await import('./regcase.js'), EN = (await import('./gametext.js')).ENTER; for (const ch of M.CHAINS) if (!RC.REGCASE.includes(ch)) Object.assign(M.LIVE.st(ch), { end: 'good', said: 1 }); /* only this case */
      for (const r of pc.regs) { const n = r.n; if (!n || n.cat || !r.lot || !r.lot.door || !EN[r.lot.kind]) continue; const sh = PS.sheetOf(n), ch = RC.REGCASE.find((c) => c.fits.test(sh.want + ' ' + sh.fear)); if (!ch) continue; pc.S.npc = pc.S.npc || {}; pc.S.npc[n.id] = 4; return { id: n.id, name: n.name, lot: r.lot.name, ch: ch.id }; } return 'no regular with a case fear'; });
    out.push(tag + ' regular: ' + JSON.stringify(r0)); if (typeof r0 === 'string') { errs.push(tag + ': ' + r0); await a.close(); continue; }
    const cue = await a.evaluate(async (lot) => { const pc = window.__pc, M = await import('./hooks2.js'); for (let i = 0; i < 40; i++) { M.LIVE.tick(); const x = M.LIVE.ready(pc.W); if (x) { const B = x[1], at = typeof B.at === 'function' ? B.at(pc.W.did) : B.at; return { id: x[0].id, tag: at, label: B.cue }; } await new Promise((r) => setTimeout(r, 300)); } return null; }, r0.lot); /* the door hooks2 puts its cue on */
    out.push(tag + ' cue: ' + JSON.stringify(cue)); if (!cue || cue.tag !== r0.lot) { errs.push(tag + ': no cue at their door'); await a.close(); continue; } if (cue.label.indexOf(r0.name.split(' ')[0]) < 0) errs.push(tag + ': the cue does not name them');
    const play = async (n, shot) => { const st = await a.evaluate(async (lot) => { const pc = window.__pc, l = pc.W.lots.find((x) => x.name === lot); if (!pc.W.inside) pc.enterBuilding(l); for (let i = 0; i < 40 && !pc.W.inside; i++) await new Promise((r) => setTimeout(r, 150)); for (let i = 0; i < 20; i++) { const e = (pc.W.staff || []).find((x) => /^j12_rc/.test(x.seat || x.id || '')); if (e) { pc.P.x = e.x; pc.P.y = e.y + 1.2; pc.P.path = []; return { ok: 1, x: e.x, y: e.y }; } await new Promise((r) => setTimeout(r, 200)); } return { ok: 0, staff: (pc.W.staff || []).map((x) => x.seat || x.id) }; }, r0.lot);
      if (!st.ok) { errs.push(tag + ': nobody inside at beat ' + n + ' ' + JSON.stringify(st)); return false; } await a.waitForTimeout(700); await a.screenshot({ path: SHOTS + '/' + PFX + '_regcase_' + tag + shot + '.png' });
      await a.evaluate(() => { const pc = window.__pc, e = pc.W.staff.find((x) => /^j12_rc/.test(x.seat || x.id || '')); e.act.call(e); }); await a.waitForSelector('#dlg:not([hidden])', { timeout: 8000 }).catch(() => {}); const said = [];
      for (let i = 0; i < 40; i++) { const tx = await a.evaluate(() => { const d = document.getElementById('dlg'); return d.hidden ? null : d.innerText.replace(/\s+/g, ' ').slice(0, 300); }); if (tx === null) break; if (said[said.length - 1] !== tx) said.push(tx);
        if (/Someone you know|SOMEONE YOU KNOW/.test(tx) && !said.s) { said.s = 1; await a.screenshot({ path: SHOTS + '/' + PFX + '_regcase_' + tag + shot + '_talk.png' }); }
        await a.evaluate(() => { const d = document.getElementById('dlg'), o = d.querySelector('.dlgOpts [data-k]:not([disabled])'); if (o) o.click(); else d.click(); }); await a.waitForTimeout(450); }
      out.push(tag + ' beat ' + n + ': ' + said.map((x) => x.slice(0, 70)).join(' | ')); return said.length > 0; };
    const h0 = await a.evaluate((id) => window.__pc.S.npc[id], r0.id); if (!(await play(0, '_in'))) { await a.close(); continue; }
    const s1 = await a.evaluate((o) => { const pc = window.__pc, r = ((pc.S.j12 || {}).ch || {})[o.ch]; return { n: r && r.n, g: r && r.c[0] && r.c[0].g, h: pc.S.npc[o.id], pick: (pc.S.rc260 || {})[o.ch] }; }, r0); out.push(tag + ' after one: ' + JSON.stringify(s1));
    if (s1.n !== 1 || s1.g !== 'good') errs.push(tag + ': the first beat did not count good'); if (!(s1.h >= h0 + 1)) errs.push(tag + ': no heart for the good answer'); if (!s1.pick || s1.pick.id !== r0.id) errs.push(tag + ': the regular was not kept');
    await a.evaluate(async () => { const pc = window.__pc; if (pc.W.inside && pc.exitBuilding) pc.exitBuilding(); for (let i = 0; i < 30 && pc.W.inside; i++) await new Promise((r) => setTimeout(r, 150)); pc.S.stat.shifts += 1; const M = await import('./hooks2.js'); for (let i = 0; i < 10; i++) { M.LIVE.tick(); await new Promise((r) => setTimeout(r, 200)); } });
    if (!(await play(1, '_two'))) { await a.close(); continue; }
    const s2 = await a.evaluate((o) => { const pc = window.__pc, r = ((pc.S.j12 || {}).ch || {})[o.ch]; return { n: r && r.n, end: r && r.end }; }, r0); out.push(tag + ' after two: ' + JSON.stringify(s2)); if (s2.end !== 'good') errs.push(tag + ': the case did not end good');
    await a.close(); }
  await b.close(); console.log(out.join('\n')); console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0); })();

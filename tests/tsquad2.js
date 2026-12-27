// Squads (squad2.js, squad3.js, mech-w; items 253, 262, 267, 270, 272-274), against the in-browser mock database with
// a second squadmate written straight into it: a role picked in the squad room earns shelf points from your stats and
// the shelf pays at bronze; the leader saves an emblem and a callsign, dispatch puts the callsign in front of your
// number; a rally on a priority-1 call puts the marker out, an arrival pays at the end with a debrief row, the review
// vote agrees or opens Castillo's talk; answering a squadmate's rally pays; lending gear writes the loan, takes the
// perk off your belt and their thanks pays; a borrowed item adds its perk; a squad photo after a big night is framed,
// posted and a squadmate's photo lands on your wall.
const { chromium } = require('playwright'); const fs = require('fs'); const C = require('./_calls.js');
(async () => { const errs = [];
  const shots = process.env.SHOTS || 'out'; try { fs.mkdirSync(shots, { recursive: true }); } catch (e) {}
  const b = await chromium.launch();
  for (const vp of [{ width: 1100, height: 760, tag: 'desk' }, { width: 390, height: 780, tag: 'phone' }].filter((v) => !process.env.VP || v.tag === process.env.VP)) {
    const ctx = await b.newContext({ viewport: { width: vp.width, height: vp.height }, acceptDownloads: true }); const a = await ctx.newPage(); a.on('pageerror', (e) => errs.push(vp.tag + ': ' + e.message));
    await a.goto(C.BASE('&calm&seed=61')); await a.evaluate(() => { localStorage.removeItem('liveMockDB'); sessionStorage.setItem('liveMockUid', 'umechw1'); });
    await C.boot(a, { xp: 1300, calls: 60, stat: { shifts: 15 }, cal: { day: 6 }, sqCsTold: 1, items: { reflectcap: 1 }, gear: { cover: 'reflectcap' } }, '&calm&seed=61');
    await a.evaluate(() => { const pc = window.__pc; pc.holdCalls(99999); if (pc.curCall) pc.dropCall(); });
    let ok = false; for (let i = 0; i < 300 && !ok; i++) { ok = await a.evaluate(async () => { const MB = (await import('./mechb.js')).MB; return !!(MB.sq2 && MB.sq3 && window.__pc.CMH && window.__pc.CMH.net); }); if (!ok) await a.waitForTimeout(250); }
    if (!ok) { errs.push(vp.tag + ': squad2.js/squad3.js did not load'); await ctx.close(); continue; }
    await a.evaluate(() => window.__pc.CMH.squadCreate('Night Owls'));
    const code = await a.waitForFunction(() => { const s = window.__pc.CMH.COMMS.squad; return s && s.code; }, null, { timeout: 15000 }).then((h) => h.jsonValue()).catch(() => null);
    if (!code) { errs.push(vp.tag + ': no squad'); await ctx.close(); continue; }
    await a.evaluate((code) => { const n = window.__pc.CMH.net; return n.gset('mmo/sq/' + code + '/m/ufake', { c: '1-Bravo-7', u: 'patrol', t: Date.now() }); }, code);
    await a.waitForFunction(() => !!(window.__pc.CMH.COMMS.squad.m || {}).ufake, null, { timeout: 10000 }).catch(() => errs.push(vp.tag + ': the second member never showed'));
    // 253: pick a role in the room, earn from stats, the shelf pays at bronze
    await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); pc.late.SROOM.open(); }); await a.waitForSelector('#modal [data-sqr]', { timeout: 6000 }).catch(() => errs.push(vp.tag + ': no role picker in the room'));
    await a.evaluate(() => document.querySelector('#modal [data-sqr="radio"]').click()); await a.waitForTimeout(200);
    const wk = await a.evaluate(async () => { const MB = (await import('./mechb.js')).MB; return MB.sq2.R().w; });
    const x1 = await a.evaluate(async ({ code, wk }) => { const pc = window.__pc; pc.closeModal(); const MB = (await import('./mechb.js')).MB; await pc.CMH.net.gset('mmo/sq/' + code + '/rl/' + wk + '/ufake', { r: 'scout', p: 26, t: Date.now() }); const st = pc.S.stat; st.clearRadio = (st.clearRadio || 0) + 3; return pc.S.xp; }, { code, wk });
    let rp = null; for (let i = 0; i < 100; i++) { rp = await a.evaluate(async (x1) => { const MB = (await import('./mechb.js')).MB, Z = MB.sq2.R(); return { r: Z.r, p: Z.p, tier: Z.tier, sh: MB.sq2.shelf(), paid: window.__pc.S.xp - x1 }; }, x1); if (rp.p >= 6 && rp.paid >= 20) break; await a.waitForTimeout(250); }
    console.log(vp.tag, 'role', JSON.stringify(rp)); if (rp.r !== 'radio' || rp.p !== 6 || rp.tier !== 1 || rp.paid < 20) errs.push(vp.tag + ': the role did not earn or the shelf did not pay ' + JSON.stringify(rp));
    // 270 + 274: the leader saves an emblem and a callsign
    await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); pc.late.SROOM.open(); }); await a.waitForSelector('#modal .emEd', { timeout: 6000 }).catch(() => errs.push(vp.tag + ': no emblem editor for the leader'));
    await a.evaluate(() => { const m = document.getElementById('modal'); m.querySelector('.emEd').open = true; m.querySelector('[data-em="s"][data-v="2"]').click(); });
    await a.evaluate(() => { const m = document.getElementById('modal'); m.querySelector('[data-em="g"][data-v="3"]').click(); }); await a.evaluate(() => { const m = document.getElementById('modal'); m.querySelector('[data-em="n"][data-v="5"]').click(); });
    await a.evaluate(() => { const m = document.getElementById('modal'); m.querySelector('#emSave').click(); }); await a.waitForTimeout(400);
    await a.evaluate(() => { const r = document.querySelector('#modal .sqBox'); if (r) r.scrollIntoView(); }); await a.screenshot({ path: shots + '/tmechw_sqroom_' + vp.tag + '.png' });
    const em = await a.evaluate(async (code) => { const n = window.__pc.CMH.net, v = await n.gget('mmo/sq/' + code + '/em'), roster = document.querySelectorAll('#modal .srWho .sqEm').length; window.__pc.closeModal(); window.__pc.late.radio('Dispatch', window.__pc.S.cs + ', copy a welfare check at the library.'); const f = window.__pc.late.feed; return { v, roster, last: f[f.length - 1] && f[f.length - 1][1] }; }, code);
    console.log(vp.tag, 'emblem', JSON.stringify(em)); if (!em.v || em.v.n !== 'Harbor' || em.v.s !== 2 || em.v.g !== 3 || !em.roster || !/Harbor 1-Alpha-12, copy/.test(em.last || '')) errs.push(vp.tag + ': the emblem, roster or callsign is wrong ' + JSON.stringify(em));
    // the roof decal on your car
    await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); const car = pc.late.pcar; if (car) { pc.P.x = car.x + 1.5; pc.P.y = car.y + 1.5; } }); await a.waitForTimeout(700); await a.screenshot({ path: shots + '/tmechw_sqcar_' + vp.tag + '.png' });
    // 262: a rally on a priority-1 call, with a squadmate on shift
    const did = await a.evaluate(() => window.__pc.W.did), shift = await a.evaluate(() => window.__pc.S.shift);
    await a.evaluate(({ code, did, shift }) => { const pc = window.__pc; return pc.CMH.net.gset('mmo/' + did + '/' + shift + '/p/ufake', { c: '1-Bravo-7', s: shift, u: 'patrol', x: pc.P.x + 20, y: pc.P.y + 20, v: 1, n: -1, st: 'patrol', g: code, t: pc.CMH.net.TS }); }, { code, did, shift });
    await a.waitForFunction(() => !!window.__pc.CMH.others.ufake, null, { timeout: 10000 }).catch(() => errs.push(vp.tag + ': the squadmate never showed on shift'));
    const ry = await a.evaluate(async () => { const pc = window.__pc, MB = (await import('./mechb.js')).MB; const c = { title: 'Armed robbery in progress', prio: 1, accepted: true, x: pc.P.x, y: pc.P.y, where: 'the corner store', kind: 'street' }; pc.late.call = c; window.__rc = c;
      const row = MB.cad(c, (x) => String(x)); const okR = MB.sq3.rally(); return { button: /data-rally/.test(row), okR, rally: !!c.rally }; });
    let key = null; for (let i = 0; i < 40 && !key; i++) { key = await a.evaluate(() => window.__rc.rally && window.__rc.rally.k); if (!key) await a.waitForTimeout(150); }
    const bk = await a.evaluate(({ did, shift }) => window.__pc.CMH.net.gget('mmo/' + did + '/' + shift + '/p/umechw1/b'), { did, shift });
    console.log(vp.tag, 'rally', JSON.stringify(ry), key, bk && bk.l); if (!ry.button || !ry.okR || !key || !bk || !/^Squad rally/.test(bk.l || '')) errs.push(vp.tag + ': the rally did not go out ' + JSON.stringify([ry, key, bk]));
    await a.evaluate((code) => window.__pc.CMH.net.gset('mmo/sq/' + code + '/ry/umechw1/ufake', Date.now()), code);
    await a.waitForFunction(() => Object.keys(window.__rc.rally.hands).length === 1, null, { timeout: 6000 }).catch(() => errs.push(vp.tag + ': the arrival did not count'));
    const x2 = await a.evaluate(() => window.__pc.S.xp);
    const end = await a.evaluate(async () => { const MB = (await import('./mechb.js')).MB, pc = window.__pc, c = window.__rc; pc.EP.afterCall(c, () => {}); const out = { rows: (c.mbRows || []).map((r) => r[1]), vt: Object.keys(pc.S.sqVt || {}) }; pc.late.call = null; pc.closeModal(); return out; });
    let paid2 = 0; { await a.evaluate(() => { const d = document.getElementById('dlg'); if (d && !d.hidden) d.click(); const m = document.getElementById('modal'); if (m && !m.hidden) window.__pc.closeModal(); }); }
    for (let i = 0; i < 100 && paid2 < 10; i++) { paid2 = await a.evaluate((x2) => window.__pc.S.xp - x2, x2); if (paid2 < 10) await a.waitForTimeout(250); }
    await a.evaluate(() => { const pc = window.__pc; const d = document.getElementById('dlg'); if (d && !d.hidden) d.click(); pc.closeModal(); if (pc.curCall) pc.dropCall(); });
    console.log(vp.tag, 'rally end', JSON.stringify(end), paid2); if (end.rows.indexOf('Rally') < 0 || end.vt.indexOf(key) < 0 || paid2 < 10) errs.push(vp.tag + ': the rally did not pay or offer the vote ' + JSON.stringify(end) + ' ' + paid2);
    // 267: the vote agrees, then a second review disagrees and opens the talk
    const v1 = await a.evaluate(async ({ code, key }) => { const MB = (await import('./mechb.js')).MB, pc = window.__pc; for (let i = 0; i < 30 && document.getElementById('dlg').hidden === false; i++) { document.getElementById('dlg').click(); await new Promise((r) => setTimeout(r, 100)); } MB.sq3.cast(key, 'radio'); await pc.CMH.net.gset('mmo/sq/' + code + '/vt/' + key + '/ufake', 'radio'); return true; }, { code, key });
    await a.waitForFunction(() => (window.__pc.S.stat || {}).sqAgree >= 1, null, { timeout: 6000 }).catch(() => errs.push(vp.tag + ': the agreeing vote did not land'));
    const v2 = await a.evaluate(async () => { const MB = (await import('./mechb.js')).MB, pc = window.__pc; pc.S.sqVt.k2test = { w: '1-Bravo-7', u: ['ufake'], at: Date.now(), mine: 'scene' }; const r = MB.sq3.result('k2test', { umechw1: 'scene', ufake: 'talk' }); await new Promise((r0) => setTimeout(r0, 600)); const d = document.getElementById('dlg'); return { r, open: !d.hidden, txt: d.innerText.slice(0, 160) }; });
    await a.screenshot({ path: shots + '/tmechw_sqvote_' + vp.tag + '.png' });
    console.log(vp.tag, 'disagree', JSON.stringify(v2)); if (!v2.r || !v2.open) errs.push(vp.tag + ': a split vote did not open the talk ' + JSON.stringify(v2));
    for (let i = 0; i < 30; i++) { const st = await a.evaluate(() => { const d = document.getElementById('dlg'); if (d.hidden) return 0; const ch = d.querySelector('.dlgOpts:not(.q) button:not([disabled])'); if (ch) ch.click(); else d.click(); return 1; }); if (!st) break; await a.waitForTimeout(200); }
    const talk = await a.evaluate(() => (window.__pc.S.stat || {}).sqTalk || 0); if (talk < 1) errs.push(vp.tag + ': picking a line in the talk did not count');
    // answering a squadmate's rally
    const x3 = await a.evaluate(() => window.__pc.S.xp);
    await a.evaluate(async () => { const MB = (await import('./mechb.js')).MB; if (MB.coop3) MB.coop3.asked['ufake:' + window.__pc.MEM.shiftNo] = 1; }); /* the squadmate on a call nearby would offer a join (coop3.js, tcoop3): not under test here */
    await a.evaluate(({ code, did, shift }) => { const pc = window.__pc; return pc.CMH.net.gset('mmo/' + did + '/' + shift + '/p/ufake', { c: '1-Bravo-7', s: shift, u: 'patrol', x: pc.P.x + 1, y: pc.P.y + 1, v: 1, n: -1, st: 'call', g: code, b: { x: Math.round(pc.P.x * 10) / 10, y: Math.round(pc.P.y * 10) / 10, l: 'Squad rally: NO · Fight', t: pc.CMH.net.TS }, t: pc.CMH.net.TS }); }, { code, did, shift });
    let ans = null; for (let i = 0; i < 40; i++) { ans = await a.evaluate((code) => window.__pc.CMH.net.gget('mmo/sq/' + code + '/ry/ufake/umechw1'), code); if (ans) break; await a.waitForTimeout(250); }
    const ansPay = await a.evaluate((x3) => window.__pc.S.xp - x3, x3); console.log(vp.tag, 'answered', !!ans, ansPay); if (!ans || ansPay < 15) errs.push(vp.tag + ': answering a rally did not write or pay ' + ansPay);
    // 272: lend your cap, their thanks pays; borrow a sweatband, its perk shows
    const l0 = await a.evaluate(() => window.__pc.gp('light'));
    await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); pc.late.SROOM.open(); }); await a.waitForSelector('#modal [data-lg="reflectcap"]', { timeout: 6000 }).catch(() => errs.push(vp.tag + ': no lend picker'));
    await a.evaluate(() => document.querySelector('#modal [data-lg="reflectcap"]').click()); await a.waitForSelector('#modal [data-lt="ufake"]', { timeout: 3000 }).catch(() => {});
    await a.evaluate(() => { const r = document.querySelector('#modal .lgWrap'); if (r) r.scrollIntoView(); }); await a.screenshot({ path: shots + '/tmechw_sqlend_' + vp.tag + '.png' });
    await a.evaluate(() => document.querySelector('#modal [data-lt="ufake"]').click()); await a.waitForTimeout(300);
    const ln = await a.evaluate(async (code) => { const pc = window.__pc, v = await pc.CMH.net.gget('mmo/sq/' + code + '/ln/ufake/umechw1'); return { v, light: pc.gp('light') }; }, code);
    console.log(vp.tag, 'lend', JSON.stringify(ln), l0); if (!ln.v || ln.v.g !== 'reflectcap' || !(ln.light < l0)) errs.push(vp.tag + ': the loan did not write or the perk stayed ' + JSON.stringify(ln) + ' ' + l0);
    await a.evaluate((code) => window.__pc.CMH.net.gset('mmo/sq/' + code + '/ln/ufake/umechw1/k', true), code);
    await a.waitForFunction(() => (window.__pc.S.stat || {}).sqLend >= 1, null, { timeout: 6000 }).catch(() => errs.push(vp.tag + ': the thanks did not reach the lender'));
    const s0 = await a.evaluate(() => { window.__pc.closeModal(); return window.__pc.gp('speed'); });
    await a.evaluate((code) => { const d = new Date().toISOString().slice(0, 10).replace(/-/g, ''); return window.__pc.CMH.net.gset('mmo/sq/' + code + '/ln/umechw1/ufake', { g: 'sweatband', c: '1-Bravo-7', d, t: Date.now() }); }, code);
    let took = false; for (let i = 0; i < 260 && !took; i++) { took = await a.evaluate(() => { const rv = document.querySelector('.rv [data-a="keep"]'); if (rv) rv.click(); /* an item drop's reveal pauses the game */ const cs = [...document.querySelectorAll('.ackChip:not(.sent)')], c = cs.find((x) => /lent you/.test(x.textContent)); if (c) { c.click(); return true; } const v = cs.find((x) => /Review with/.test(x.textContent)); if (v) v.click(); /* your vote is already in: the chip opens nothing */ return false; }); if (!took) await a.waitForTimeout(250); }
    await a.waitForTimeout(300); const s1 = await a.evaluate(async (code) => ({ sp: window.__pc.gp('speed'), k: await window.__pc.CMH.net.gget('mmo/sq/' + code + '/ln/umechw1/ufake/k') }), code);
    console.log(vp.tag, 'borrow', took, s0, JSON.stringify(s1), await a.evaluate(() => JSON.stringify({ seen: window.__pc.S.sqLoanSeen, beats: window.__pc.PACE.beats, dbg: window.__pc.PACE.dbg, chips: [...document.querySelectorAll('.ackChip')].map((x) => x.textContent), dbg2: window.__pc.dbg(), call: !!window.__pc.curCall, cc: window.__pc.curCall && [window.__pc.curCall.title, window.__pc.curCall.accepted, window.__pc.curCall.prio], dlg: document.getElementById('dlg').hidden, modal: document.getElementById('modal').hidden }))); if (!took || s1.sp !== s0 + 5 || s1.k !== true) errs.push(vp.tag + ': borrowing did not add the perk or say thanks ' + JSON.stringify([took, s0, s1]));
    // 273: a squad photo after the big night, and a squadmate's photo on your wall
    await a.evaluate(() => { window.__pc.photoMode(); }); await a.waitForSelector('#phShot', { timeout: 5000 }).catch(() => errs.push(vp.tag + ': photo mode did not open'));
    await a.evaluate(() => document.getElementById('phShot').click()); await a.waitForTimeout(900); await a.evaluate(() => { const x = document.getElementById('phX'); if (x) x.click(); });
    const ph = await a.evaluate(async (code) => { const pc = window.__pc, w = pc.S.wall || [], v = await pc.CMH.net.gget('mmo/sq/' + code + '/ph'); return { sq: !!(w[w.length - 1] || {}).sq, posted: Object.keys(v || {}).length, len: Object.values(v || {}).map((x) => x.i.length), keep: !!(pc.S.keeps || {}).sqphoto }; }, code);
    console.log(vp.tag, 'photo', JSON.stringify(ph)); if (!ph.sq || ph.posted !== 1 || !ph.keep) errs.push(vp.tag + ': the squad photo was not framed or posted ' + JSON.stringify(ph));
    await a.evaluate(async (code) => { const pc = window.__pc, w = pc.S.wall, src = w[w.length - 1].src; await pc.CMH.net.gset('mmo/sq/' + code + '/ph/zz' + Date.now().toString(36) + 'ufake', { u: 'ufake', c: '1-Bravo-7', i: src, n: 'Night Owls · shift 3', t: Date.now() }); }, code);
    await a.waitForFunction(() => (window.__pc.S.wall || []).some((p) => p.by === '1-Bravo-7'), null, { timeout: 6000 }).catch(() => errs.push(vp.tag + ': a squadmate\'s photo did not reach your wall'));
    await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); pc.late.SROOM.open(); }); await a.waitForTimeout(400); await a.evaluate(() => { const w = document.querySelector('#modal .srWall'); if (w) w.scrollIntoView(); }); await a.screenshot({ path: shots + '/tmechw_sqphoto_' + vp.tag + '.png' });
    await ctx.close(); }
  await b.close(); console.log(errs.length ? errs.join('\n') : 'no errors'); process.exit(errs.length ? 1 : 0); })();

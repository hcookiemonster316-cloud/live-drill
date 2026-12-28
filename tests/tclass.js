// The class as stand-ins for solo cadets (classmates.js, mech-x; squads 262, 267, 272, 273 without a squad): a big call
// has a Call the class row, the classmate drives in as the cover unit (game.js's backup car) and is a hand on scene,
// the end of the call pays with a debrief row and trust; the review agrees (from how the call was run) or opens
// Castillo's debrief; lending gear takes the perk off your belt and the classmate brings it back after a call; the
// class photo is framed for Class 26-10.
const { chromium } = require('playwright'); const fs = require('fs'); const C = require('./_calls.js');
(async () => { const errs = [];
  const shots = process.env.SHOTS || 'out'; try { fs.mkdirSync(shots, { recursive: true }); } catch (e) {}
  const b = await chromium.launch();
  const clear = (a) => a.evaluate(async () => { for (let i = 0; i < 30 && document.getElementById('dlg').hidden === false; i++) { document.getElementById('dlg').click(); await new Promise((r) => setTimeout(r, 80)); } const rv = document.querySelector('.rv [data-a="keep"]'); if (rv) rv.click(); window.__pc.closeModal(); });
  for (const vp of [{ width: 1100, height: 760, tag: 'desk' }, { width: 390, height: 780, tag: 'phone' }].filter((v) => !process.env.VP || v.tag === process.env.VP)) {
    const ctx = await b.newContext({ viewport: { width: vp.width, height: vp.height } }); const a = await ctx.newPage(); a.on('pageerror', (e) => errs.push(vp.tag + ': ' + e.message));
    await a.goto(C.BASE('&calm&seed=71')); await a.evaluate(() => { localStorage.removeItem('liveMockDB'); sessionStorage.setItem('liveMockUid', 'umechx1'); });
    await C.boot(a, { xp: 1300, calls: 60, stat: { shifts: 15 }, cal: { day: 6 }, items: { reflectcap: 1 }, gear: { cover: 'reflectcap' } }, '&calm&seed=71');
    await a.evaluate(() => { const pc = window.__pc; pc.holdCalls(99999); if (pc.curCall) pc.dropCall(); });
    let ok = false; for (let i = 0; i < 320 && !ok; i++) { ok = await a.evaluate(async () => { const MB = (await import('./mechb.js')).MB; return !!(MB.cls && MB.sq3); }); if (!ok) await a.waitForTimeout(250); }
    if (!ok) { errs.push(vp.tag + ': classmates.js did not load'); await ctx.close(); continue; }
    // the rally: Call the class on a priority-1 call, the classmate's car drives in
    const ry = await a.evaluate(async () => { const pc = window.__pc, MB = (await import('./mechb.js')).MB; const c = { title: 'Armed robbery in progress', prio: 1, accepted: true, x: pc.P.x + 3, y: pc.P.y + 3, where: 'the corner store', kind: 'street' }; pc.late.call = c; window.__rc = c;
      const row = MB.cad(c, (x) => String(x)); const okR = MB.cls.rally(); return { solo: MB.cls.solo(), button: /data-clsrally/.test(row), label: /is on a beat nearby/.test(row), okR, id: c.clsR && c.clsR.id, row2: MB.cls.rallyRow(c) }; });
    console.log(vp.tag, 'rally', JSON.stringify(ry)); if (!ry.solo || !ry.button || !ry.label || !ry.okR || !/academy class/.test(ry.row2)) errs.push(vp.tag + ': the class rally did not go out ' + JSON.stringify(ry));
    const bk = await a.waitForFunction(() => { const c = window.__rc; return c.aiBk && c.aiBk.name; }, null, { timeout: 25000 }).then((h) => h.jsonValue()).catch(() => null);
    if (!bk || !/^Cadet [A-Z][a-z]+ \(academy class\)$/.test(bk)) errs.push(vp.tag + ': no classmate backup car ' + bk);
    if (bk) { await a.evaluate(() => { const car = window.__rc.aiBk.car; car.path = []; }); }
    await a.waitForFunction(() => window.__rc.clsR && window.__rc.clsR.on === 1, null, { timeout: 12000 }).catch(() => errs.push(vp.tag + ': the classmate never counted as on scene'));
    await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); const c = window.__rc, car = c.aiBk && c.aiBk.car; if (car) { pc.P.x = car.x - 2; pc.P.y = car.y - 1; } }); await a.waitForTimeout(800); await a.screenshot({ path: shots + '/tmechx_clsrally_' + vp.tag + '.png' });
    const x0 = await a.evaluate(() => window.__pc.S.xp);
    const end = await a.evaluate(async () => { const pc = window.__pc, c = window.__rc; c.way = 'talk'; pc.EP.afterCall(c, () => {}); const out = { rows: (c.mbRows || []).map((r) => r[1]), vt: Object.keys(pc.S.clsVt || {}), tr: (pc.S.npc || {})[c.clsR.id] || 0 }; pc.late.call = null; return out; });
    await clear(a); let paid = 0; for (let i = 0; i < 100 && paid < 10; i++) { paid = await a.evaluate((x0) => window.__pc.S.xp - x0, x0); if (paid < 10) await a.evaluate(() => new Promise((ok) => { let n = 0; const f = () => (++n >= 30 ? ok() : requestAnimationFrame(f)); requestAnimationFrame(f); })); } /* pay beats run on frame time (pacing.js): wait up to 3,000 frames, not 25 s of wall clock (a loaded CI runner at ~5 fps ran out) */
    console.log(vp.tag, 'rally end', JSON.stringify(end), paid); if (end.rows.indexOf('Rally') < 0 || end.vt.length !== 1 || end.tr < 1 || paid < 10) errs.push(vp.tag + ': the class rally did not pay ' + JSON.stringify(end) + ' ' + paid);
    // the review: pick the talk (the call was talked through) and they agree
    const key = end.vt[0]; await a.evaluate(async (key) => { const MB = (await import('./mechb.js')).MB; window.__pc.closeModal(); MB.cls.openVote(key); }, key);
    await a.waitForFunction(() => { if ([...document.querySelectorAll('#dlg button')].some((x) => /The talk:/.test(x.textContent))) return true; const d = document.getElementById('dlg'); if (d && !d.hidden) d.click(); return false; }, null, { timeout: 8000, polling: 300 }).catch(() => errs.push(vp.tag + ': the review did not open'));
    await a.waitForTimeout(500); await a.screenshot({ path: shots + '/tmechx_clsvote_' + vp.tag + '.png' });
    await a.evaluate(() => { const bt = [...document.querySelectorAll('#dlg button')].find((x) => /The talk:/.test(x.textContent)); if (bt) bt.click(); });
    const said = await a.waitForFunction(() => { const d = document.getElementById('dlg'); if (/Same\. Once you started talking/.test(d.innerText)) return d.innerText; if (!d.hidden && !d.querySelector('button')) d.click(); return false; }, null, { timeout: 6000, polling: 300 }).then((h) => h.jsonValue()).catch(() => null);
    if (!said) errs.push(vp.tag + ': the classmate did not answer the pick');
    await clear(a); await a.waitForFunction(() => (window.__pc.S.stat || {}).clsAgree >= 1, null, { timeout: 6000 }).catch(() => errs.push(vp.tag + ': the agreeing review did not land'));
    // a second review the other way: you say the radio, they saw the approach -> Castillo's debrief
    const dis = await a.evaluate(async () => { const MB = (await import('./mechb.js')).MB; const k = MB.cls.offerVote({ way: 'observe', where: 'the bus stop' }, 'navarro'); MB.cls.cast(k, 'radio'); return MB.cls.result(k); });
    const cas = await a.waitForFunction(() => /That's a debrief/.test(document.getElementById('dlg').innerText), null, { timeout: 6000 }).then(() => true).catch(() => false);
    console.log(vp.tag, 'review', !!said, dis, cas); if (dis !== 'talk' || !cas) errs.push(vp.tag + ': a split review did not open the debrief ' + dis);
    await clear(a);
    // lend: the cap leaves your belt, the classmate on shift has it and brings it back after a call
    const l0 = await a.evaluate(() => window.__pc.gp('light'));
    await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); pc.late.SROOM.open(); }); await a.waitForSelector('#modal [data-clg="reflectcap"]', { timeout: 6000 }).catch(() => errs.push(vp.tag + ': no class lend picker'));
    await a.evaluate(() => document.querySelector('#modal [data-clg="reflectcap"]').click()); await a.waitForSelector('#modal [data-clt="mbeki"]', { timeout: 3000 }).catch(() => {});
    await a.evaluate(() => { const r = document.querySelector('#modal .clsWrap'); if (r) r.scrollIntoView(); }); await a.waitForTimeout(300); await a.screenshot({ path: shots + '/tmechx_clslend_' + vp.tag + '.png' });
    await a.evaluate(() => document.querySelector('#modal [data-clt="mbeki"]').click()); await a.waitForTimeout(300);
    const ln = await a.evaluate(async () => { const pc = window.__pc, MB = (await import('./mechb.js')).MB; return { L: pc.S.clsLent, light: pc.gp('light'), on: MB.cls.onShift().id, row: MB.cls.rallyRow({ prio: 1, accepted: true }) }; });
    console.log(vp.tag, 'lend', JSON.stringify(ln), l0); if (!ln.L || ln.L.g !== 'reflectcap' || ln.L.id !== 'mbeki' || !(ln.light < l0) || ln.on !== 'mbeki' || !/has your/.test(ln.row)) errs.push(vp.tag + ': the class loan is wrong ' + JSON.stringify(ln) + ' ' + l0);
    const back = await a.evaluate(async () => { const pc = window.__pc, MB = (await import('./mechb.js')).MB; pc.S.clsLent.at -= 120000; pc.closeModal(); pc.EP.afterCall({ title: 'Noise complaint' }, () => {}); return { back: pc.S.clsLent.back, tr: pc.S.npc.mbeki, light: pc.gp('light') }; });
    console.log(vp.tag, 'back', JSON.stringify(back)); if (back.back !== 1 || !(back.tr >= 1) || back.light !== l0) errs.push(vp.tag + ': the classmate did not bring the gear back ' + JSON.stringify(back));
    await clear(a);
    // the class photo after the good night
    await a.evaluate(() => { window.__pc.photoMode(); }); await a.waitForSelector('#phShot', { timeout: 5000 }).catch(() => errs.push(vp.tag + ': photo mode did not open'));
    await a.evaluate(() => document.getElementById('phShot').click());
    const ph = await a.waitForFunction(() => { const pc = window.__pc, w = pc.S.wall || [], l = w[w.length - 1]; return l && l.sq && (pc.S.keeps || {}).clsphoto && { d: l.d, keep: pc.S.keeps.clsphoto.n }; }, null, { timeout: 8000 }).then((h) => h.jsonValue()).catch(() => null);
    await a.evaluate(() => { const x = document.getElementById('phX'); if (x) x.click(); });
    console.log(vp.tag, 'photo', JSON.stringify(ph)); if (!ph || !/^Class 26-10/.test(ph.d) || !/^Class photo/.test(ph.keep)) errs.push(vp.tag + ': the class photo was not framed ' + JSON.stringify(ph));
    await ctx.close(); }
  await b.close(); console.log(errs.length ? errs.join('\n') : 'no errors'); process.exit(errs.length ? 1 : 0); })();

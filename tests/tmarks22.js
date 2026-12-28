// covers academy/marks22.js, academy/marks21.js, academy/shown.js (satisfaction 59, 61, 62, 96): a closed case changes
// the street where it happened. 61 a shop's trouble handled well: shutter down with CLOSED this shift, OPEN AGAIN and the
// owner out front next shift, who says so (shopBack); 62 a park made safe: swings full of kids by day and a parent who
// says so (parkBack); 59 a street-safety case: next day the city's bucket truck at the lamp and a neighbor's word
// (lampsFixed), brighter pools at night after; 96 a priority one solved: a bronze plaque that reads itself to you
// (plaqueRead). Shots $SHOTP (default j24)_m22_*.
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path'); const C = require('./_calls.js');
const SHOTS = process.env.SHOTS || path.join(__dirname, 'out'); fs.mkdirSync(SHOTS, { recursive: true }); const PFX = process.env.SHOTP || 'j24'; // each worker's shots keep their own names (SHOTP=j25 ...)
const poll = async (a, fn, arg, ms) => { const t0 = Date.now(); while (Date.now() - t0 < (ms || 15000)) { await a.evaluate(() => { const pc = window.__pc; if (pc && pc.closeModal && !document.getElementById('modal').hidden) pc.closeModal(); const rv = document.querySelector('.rv button[data-a="keep"]'); if (rv) rv.click(); }); /* a keepsake reveal (loot from the RP) waits for a tap, like a player */ const v = await a.evaluate(fn, arg).catch(() => null); if (v) return v; await a.waitForTimeout(250); } return null; };
const said = (a, re, stat) => poll(a, ([re, stat]) => { const pc = window.__pc; return (pc.POL.barks || []).some((x) => new RegExp(re).test(x.text)) && (pc.S.stat || {})[stat]; }, [re, stat], 15000);
(async () => { const b = await chromium.launch(); const errs = [];
  for (const [tag, vp] of [['desk', { width: 1280, height: 800 }], ['phone', { width: 390, height: 844, isMobile: true, hasTouch: true }]]) {
    const a = await b.newPage({ viewport: vp }); a.on('pageerror', (e) => errs.push(tag + ': ' + e.message));
    await C.boot(a, { stat: { shifts: 9 } }, '&calm&shown&seed=22');
    await a.evaluate(() => { const pc = window.__pc; if (pc.holdCalls) pc.holdCalls(999); if (pc.dropCall) pc.dropCall(); const st = pc.hourNow() - pc.clock / 60; pc.setClock(((11 - st + 48) % 24) * 60); });
    if (!(await poll(a, () => !!globalThis.__pcMarks22, null, 25000))) { errs.push(tag + ': marks22.js never installed'); await a.close(); continue; }
    const E = (o) => a.evaluate((o) => { const pc = window.__pc, W = pc.W, l = W.lots.find((x) => x.kind === o.lk && x.door) || (o.lk === 'any' ? W.lots.find((x) => x.door) : null); if (!l) return null; const c = Object.assign({ x: l.door[0] + .5, y: l.door[1] + .5, did: W.did, kind: l.kind, where: l.name, ended: { good: true } }, o.c); pc.WV().emit('call', c, { choices: [] }); globalThis.__pcMarks22.refresh(); return [c.x, c.y, l.ox, l.oy]; }, o);
    const shift = (n) => a.evaluate((n) => { window.__pc.S.mem.shift += n; globalThis.__pcMarks22.refresh(); }, n);
    const go = (x, y) => a.evaluate(([x, y]) => { const pc = window.__pc; pc.P.x = x; pc.P.y = y; pc.P.inCar = false; pc.P.moving = false; }, [x, y]);
    // 61: the shop
    const sp = await a.evaluate(() => window.__pc.W.lots.find((x) => /shop|pawn|pharmacy|diner|gas|mall/.test(x.kind) && x.door) ? 1 : 0);
    if (!sp) errs.push(tag + ': no shop in the district'); else {
      const at = await a.evaluate(() => { const pc = window.__pc, W = pc.W, l = W.lots.find((x) => /shop|pawn|pharmacy|diner|gas|mall/.test(x.kind) && x.door); pc.WV().emit('call', { title: 'Shoplifter detained by the clerk', x: l.door[0] + .5, y: l.door[1] + .5, did: W.did, kind: l.kind, where: l.name, ended: { good: true } }, { choices: [] }); globalThis.__pcMarks22.refresh(); const o = globalThis.__pcMarks22.state().op.slice(-1)[0]; return [o.x, o.y]; });
      let L = await a.evaluate(() => globalThis.__pcMarks22.live().marks); if (L.closed.length !== 1) errs.push(tag + ': the shop is not shut this shift'); await go(at[0] + 1.8, at[1] + 2.2); await a.waitForTimeout(2500); await a.screenshot({ path: SHOTS + '/' + PFX + '_m22_closed_' + tag + '.png' });
      await shift(1); L = await a.evaluate(() => globalThis.__pcMarks22.live().marks); if (L.open.length !== 1 || L.closed.length) errs.push(tag + ': the shop did not reopen next shift');
      await go(at[0] + 6, at[1] + 4); await a.waitForTimeout(1500); const ok = await poll(a, (at) => { const pc = window.__pc; pc.P.x = at[0] + 1.6; pc.P.y = at[1] + 1.6; return (pc.POL.barks || []).some((x) => /Open again|regulars|reopen|rush is back|open late|coming in/.test(x.text)) && (pc.S.stat || {}).shopBack; }, at, 15000);
      if (!ok) errs.push(tag + ': the owner said nothing'); else { await a.waitForTimeout(1400); await a.screenshot({ path: SHOTS + '/' + PFX + '_m22_open_' + tag + '.png' }); } await a.waitForTimeout(6000); await shift(9); }
    // 62: the park
    const pk = await E({ lk: 'park', c: { title: 'Two men dealing by the swings', prio: 2 } });
    if (!pk) errs.push(tag + ': no park in the district'); else { await shift(1); await go(pk[2] + 9, pk[3] + 8);
      const P = await poll(a, () => globalThis.__pcMarks22.live().parks[0], null, 10000); if (!P) errs.push(tag + ': no kids on the swings the shift after');
      else { const ok = await poll(a, (P) => { const pc = window.__pc; pc.P.x = P.x + 2.6; pc.P.y = P.y + 2.4; return (pc.POL.barks || []).some((x) => /swings|park again|kids here|safe now|class is out/.test(x.text)) && (pc.S.stat || {}).parkBack; }, P, 15000); if (!ok) errs.push(tag + ': the parent said nothing'); else { await a.waitForTimeout(1400); await a.screenshot({ path: SHOTS + '/' + PFX + '_m22_park_' + tag + '.png' }); }
        // the swing kids come and go: one hops off and runs off, the seat swings empty, another kid runs over and sits
        const st = async () => a.evaluate(() => { const P = globalThis.__pcMarks22._parks()[0]; return P && { sw: (P.sw || []).map((z) => z.st), kids: P.kids.filter(Boolean).length, key: P.kids[0] && P.kids[0].key, walk: !!(P.sw && P.sw[0].e) }; });
        const k0 = await st(); await a.evaluate(() => { const P = globalThis.__pcMarks22._parks()[0]; if (P && P.sw) P.sw[0].at = 0; });
        const off = await poll(a, () => { const P = globalThis.__pcMarks22._parks()[0]; return P && P.sw && P.sw[0].st === 'off' && !P.kids[0] && !!P.sw[0].e; }, null, 8000); if (!off) errs.push(tag + ': no kid hopped off the swing ' + JSON.stringify(await st()));
        else { await a.waitForTimeout(700); await a.screenshot({ path: SHOTS + '/' + PFX + '_swing_off_' + tag + '.png' }); await a.evaluate(() => { globalThis.__pcMarks22._parks()[0].sw[0].at = 0; });
          const come = await poll(a, () => { const z = globalThis.__pcMarks22._parks()[0].sw[0]; return z.st === 'come' && !!z.e; }, null, 8000); if (!come) errs.push(tag + ': no kid ran over for the empty seat ' + JSON.stringify(await st()));
          else { await a.waitForTimeout(900); await a.screenshot({ path: SHOTS + '/' + PFX + '_swing_come_' + tag + '.png' }); const on = await poll(a, () => { const P = globalThis.__pcMarks22._parks()[0]; return P.sw[0].st === 'on' && !!P.kids[0]; }, null, 20000); const k1 = await st();
            if (!on || !k0 || k1.key === k0.key) errs.push(tag + ': the new kid never sat down ' + JSON.stringify([k0, k1])); } } }
      await a.waitForTimeout(6000); await shift(9); }
    // 59: the lamps
    const lp = await a.evaluate(() => { const pc = window.__pc, W = pc.W, L = W.props.find((p) => p.t === 'lamp'); if (!L) return null; pc.WV().emit('call', { title: 'Prowler checking car doors', prio: 2, x: L.x + 1, y: L.y + 1, did: W.did, kind: 'street', where: 'Main', ended: { good: true } }, { choices: [] }); globalThis.__pcMarks22.refresh(); return [L.x, L.y]; });
    if (!lp) errs.push(tag + ': no lamp in the district'); else { await shift(1); await go(lp[0] + 6, lp[1] + 5); await a.waitForTimeout(1200);
      const ok = await poll(a, (lp) => { const pc = window.__pc; pc.P.x = lp[0] + 1.8; pc.P.y = lp[1] + 2.6; return (pc.POL.barks || []).some((x) => /lights|bulbs|Work order|pole/.test(x.text)) && (pc.S.stat || {}).lampsFixed; }, lp, 15000);
      if (!ok) errs.push(tag + ': no word from the neighbor by the crew'); else { await a.waitForTimeout(1400); await a.screenshot({ path: SHOTS + '/' + PFX + '_m22_crew_' + tag + '.png' }); }
      await a.waitForTimeout(6000); await shift(1); await a.evaluate(() => { const pc = window.__pc, st = pc.hourNow() - pc.clock / 60; pc.setClock(((22 - st + 48) % 24) * 60); globalThis.__pcMarks22.refresh(); }); await go(lp[0] + 3, lp[1] + 3); await poll(a, () => document.getElementById('modal').hidden, null, 3000); await a.waitForTimeout(1500); await a.evaluate(() => { if (!document.getElementById('modal').hidden) window.__pc.closeModal(); }); await a.waitForTimeout(400);
      const n = await a.evaluate(() => globalThis.__pcMarks22.live().marks.lamps.length); if (!n) errs.push(tag + ': no brighter lamps at night after'); await a.screenshot({ path: SHOTS + '/' + PFX + '_m22_night_' + tag + '.png' });
      await a.evaluate(() => { const pc = window.__pc, st = pc.hourNow() - pc.clock / 60; pc.setClock(((11 - st + 48) % 24) * 60); }); await shift(9); }
    // 96: the plaque
    const pq = await E({ lk: 'any', c: { title: 'Armed robbery in progress', prio: 1 } });
    await shift(1); await go(pq[0] + 4, pq[1] + 3); await a.waitForTimeout(800);
    const ok = await poll(a, (pq) => { const pc = window.__pc; pc.P.x = pq[0] + 1.2; pc.P.y = pq[1] + 1; return (pc.POL.barks || []).some((x) => /This block remembers/.test(x.text) && x.e && x.e.skin && x.e.keep) && (pc.S.stat || {}).plaqueRead; /* read aloud by a person standing at it */ }, pq, 25000);
    if (!ok) errs.push(tag + ': the plaque did not read itself ' + JSON.stringify(await a.evaluate(() => ({ stg: !!self.__pcStg, st: globalThis.__pcShown && globalThis.__pcShown.stage && globalThis.__pcShown.stage(), dlg: !document.getElementById('dlg').hidden, banner: !document.getElementById('banner').hidden && document.getElementById('banner').innerText.slice(0, 50), call: !!window.__pc.curCall, cut: [...document.querySelectorAll('.cutscene, .cn, .brief.sc:not(.out), .lorePop, .rv')].map((x) => x.className).join('|'), car: window.__pc.P.inCar, pq: globalThis.__pcMarks22.live().marks.plaques })))); else { await a.waitForTimeout(1400); await a.screenshot({ path: SHOTS + '/' + PFX + '_m22_plaque_' + tag + '.png' }); }
    { const fe = await a.evaluate(() => { const e = window.__pc.FRAME_ERR; return e ? String(e.stack || e).slice(0, 200) : null; }); if (fe) errs.push(tag + ': a frame threw: ' + fe); }
    await a.close(); }
  await b.close(); if (errs.length) { console.log('ERRORS ' + errs.join(' / ')); process.exit(1); } console.log('no errors');
})().catch((e) => { console.log('FAIL tmarks22 ' + e.message); process.exit(1); });

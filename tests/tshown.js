// shown.js (satisfaction 51, 55): told payoffs drawn in the street.
//  51 a safe route that worked: in school hours a crossing guard (vest, cap) stands by the school and kids walk the
//     sidewalk to the gate; walking up gets the guard's line once a shift (stat routeSeen); out of hours, nobody.
//  55 the person who changed: wave() draws them crossing to you, waving; changed() keeps them; on a later shift in that
//     district they're seen living it (kit from their kind: an apron for work) and say a line as you pass (changedSeen).
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path'); const C = require('./_calls.js');
const SHOTS = process.env.SHOTS || path.join(__dirname, 'out'); fs.mkdirSync(SHOTS, { recursive: true });
const poll = async (a, fn, arg, ms) => { const t0 = Date.now(); while (Date.now() - t0 < (ms || 15000)) { const v = await a.evaluate(fn, arg); if (v) return v; await a.waitForTimeout(250); } return null; };
(async () => { const b = await chromium.launch(); const errs = [];
  for (const [tag, vp] of [['desk', { width: 1280, height: 800 }], ['phone', { width: 390, height: 844, isMobile: true, hasTouch: true }]]) {
    const a = await b.newPage({ viewport: vp }); a.on('pageerror', (e) => errs.push(tag + ': ' + e.message));
    await C.boot(a, { stat: { shifts: 9 } }, '&calm&seed=17');
    await a.evaluate(() => { const pc = window.__pc; if (pc.holdCalls) pc.holdCalls(999); if (pc.dropCall) pc.dropCall(); }); /* no call over the street while we look */
    if (!(await poll(a, () => !!globalThis.__pcShown, null, 20000))) { errs.push(tag + ': shown.js never installed'); await a.close(); continue; }
    // 51: the route is done; out of hours nobody, in hours the guard and the kids
    const s0 = await a.evaluate(() => { const pc = window.__pc, W = pc.W, s = W.lots.find((l) => l.kind === 'school' && l.door); if (!s) return null; pc.S.c31 = pc.S.c31 || { bc: {}, th: {}, say: {}, gz: 0, sr: {} }; pc.S.c31.sr[W.did] = { st: 4, x: s.door[0], y: s.door[1], name: s.name, sh: 0 };
      const st = pc.hourNow() - pc.clock / 60; pc.setClock(((12 - st + 48) % 24) * 60); pc.P.x = s.door[0] + 3; pc.P.y = s.door[1] + 3; return { st, door: s.door }; });
    if (!s0) { errs.push(tag + ': no school in the district'); await a.close(); continue; }
    await a.waitForTimeout(2500); const noon = await a.evaluate(() => globalThis.__pcShown.live().filter((x) => x.role === 'guard' || x.role === 'kid').length);
    if (noon) errs.push(tag + ': the guard or kids are out at noon (' + noon + ')');
    await a.evaluate((st) => { const pc = window.__pc; pc.setClock(((7.5 - st + 48) % 24) * 60); }, s0.st);
    const g = await poll(a, () => { const L = globalThis.__pcShown.live(), g = L.find((x) => x.role === 'guard'), k = L.filter((x) => x.role === 'kid'); return g && k.length >= 2 && { g, k }; }, null, 20000);
    if (!g) errs.push(tag + ': no guard and kids in the school hours: ' + JSON.stringify(await a.evaluate(() => globalThis.__pcShown.live())));
    else { if (!g.g.kit || !g.g.kit.vest) errs.push(tag + ': the guard wears no vest'); if (!g.k.some((k) => k.path > 0)) errs.push(tag + ': no kid is walking a route'); }
    const said = await poll(a, () => { const pc = window.__pc, G = globalThis.__pcShown.live().find((x) => x.role === 'guard'); if (!G) return null; pc.P.x = G.x + 1.5; pc.P.y = G.y + 1; return (pc.POL.barks || []).some((x) => /kids|crossing|corner|high-five/.test(x.text)) && ((pc.S.stat || {}).routeSeen || 0); }, null, 12000);
    if (!said) errs.push(tag + ': the guard said nothing as you walked up');
    await a.waitForTimeout(1400); await a.screenshot({ path: SHOTS + '/j20_route_' + tag + '.png' });
    // 55: they wave you down, then on a later shift they're living it
    await a.evaluate((st) => { const pc = window.__pc; pc.setClock(((12 - st + 48) % 24) * 60); }, s0.st); await a.waitForTimeout(1200);
    const h = await a.evaluate(() => { const pc = window.__pc, W = pc.W, l = W.lots.find((x) => x.door && /cafe|diner|bak|market|shop|store|groc|rest|pizza|deli|mall|gas/.test(x.kind || '')) || W.lots.find((x) => x.door); pc.P.x = l.door[0] + 6; pc.P.y = l.door[1] + 6;
      const h = { who: 'Dana Ruiz', t: 'Shoplifting at ' + l.name, where: l.name, x: l.door[0], y: l.door[1], did: W.did, sh: pc.MEM.shiftNo - 5 }; globalThis.__pcShown.wave(h); return h; });
    const w = await poll(a, () => globalThis.__pcShown.live().find((x) => x.role === 'waver'), null, 4000); if (!w || !w.wave) errs.push(tag + ': nobody crossed to you waving: ' + JSON.stringify(w));
    await a.evaluate((h) => globalThis.__pcShown.changed(h), h); const cp = await a.evaluate(() => window.__pc.S.j17.cp.slice(-1)[0]); if (!cp || cp.k !== 'work') errs.push(tag + ': the change was not kept as work: ' + JSON.stringify(cp));
    await a.evaluate(() => { window.__pc.S.mem.shift += 1; });
    const life = await poll(a, () => globalThis.__pcShown.live().find((x) => x.role === 'life'), null, 15000);
    if (!life) errs.push(tag + ': not seen living it a shift later'); else if (!life.kit || !life.kit.apron) errs.push(tag + ': at work without an apron');
    const hi = await poll(a, () => { const pc = window.__pc, L = globalThis.__pcShown.live().find((x) => x.role === 'life'); if (!L) return null; pc.P.x = L.x + 2.4; pc.P.y = L.y + 1.6; return (pc.S.j17.cp.slice(-1)[0].seen || []).length && (pc.POL.barks || []).some((x) => /job|shift|paid/i.test(x.text)); }, null, 12000);
    if (!hi) errs.push(tag + ': they said nothing as you passed');
    await a.waitForTimeout(1400); await a.screenshot({ path: SHOTS + '/j20_changed_' + tag + '.png' });
    const again = await a.evaluate(async () => { window.__pc.S.mem.shift += 1; await new Promise((r) => setTimeout(r, 3000)); return window.__pc.S.j17.cp.slice(-1)[0].seen.length; }); if (again !== 1) errs.push(tag + ': seen again the very next shift (spacing)');
    if (tag === 'desk') { // 74: a dog you got home, out on a walk next shift; 97: the person you talked down walks up and thanks you
      await a.evaluate(() => { const pc = window.__pc, W = pc.W, l = W.lots.find((x) => x.door && /park|house|home|resid/.test(x.kind || '')) || W.lots.find((x) => x.door); pc.P.x = l.door[0] + 6; pc.P.y = l.door[1] + 4; pc.WV().emit('call', { title: 'Loose dog chasing kids', vcn: 'Tom Becker', where: l.name, x: l.door[0], y: l.door[1], did: W.did, ended: { good: true } }, { choices: [] }); pc.S.mem.shift += 3; });
      const pet = await poll(a, () => globalThis.__pcShown.live().find((x) => x.role === 'life' && x.dog), null, 15000); if (!pet) errs.push('no dog out on a walk with its owner: ' + JSON.stringify(await a.evaluate(() => [window.__pc.S.j17.cp.slice(-2), globalThis.__pcShown.live()])));
      const ps = await poll(a, () => { const pc = window.__pc, L = globalThis.__pcShown.live().find((x) => x.role === 'life' && x.dog); if (!L) return null; pc.P.x = L.x + 2; pc.P.y = L.y + 1.5; return (pc.POL.barks || []).find((x) => /fence|remembers|walks/.test(x.text)); }, null, 12000); if (!ps) errs.push('the dog owner said nothing as you passed: ' + JSON.stringify(await a.evaluate(() => ({ live: globalThis.__pcShown.live(), P: [window.__pc.P.x, window.__pc.P.y], cp: window.__pc.S.j17.cp.slice(-1), barks: (window.__pc.POL.barks || []).map((x) => x.text), call: !!window.__pc.curCall }))));
      await a.waitForTimeout(1000); await a.screenshot({ path: SHOTS + '/j20_pet_' + tag + '.png' });
      await a.evaluate(() => { const pc = window.__pc; pc.S.deSeen = pc.S.deSeen || {}; pc.S.deSeen.lockout = { n: 1, sh: pc.MEM.shiftNo, v: 0, o: { 0: 'win' } }; globalThis.__pcShown.deScan(); pc.S.mem.shift += 2; pc.P.inCar = false; });
      const th = await poll(a, () => globalThis.__pcShown.live().find((x) => x.role === 'thanks'), null, 20000); if (!th) errs.push('nobody came to thank you: ' + JSON.stringify(await a.evaluate(() => window.__pc.S.j17.de)));
      const tb = await poll(a, () => (window.__pc.POL.barks || []).find((x) => /^It's \S+\. /.test(x.text)) && ((window.__pc.S.stat || {}).thankedInPerson || 0), null, 30000); if (!tb) errs.push('they never reached you to say thanks: ' + JSON.stringify(await a.evaluate(() => globalThis.__pcShown.live())));
      await a.waitForTimeout(600); await a.screenshot({ path: SHOTS + '/j20_thanks_' + tag + '.png' }); }
    await a.close(); }
  await b.close(); if (errs.length) { console.log('ERRORS ' + errs.join(' / ')); process.exit(1); } console.log('ok');
})().catch((e) => { console.log('FAIL tshown ' + e.message); process.exit(1); });

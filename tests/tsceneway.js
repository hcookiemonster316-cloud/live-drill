// Scene calls wear the ways (approach.js scene(), mech-s): every option in a callplay/patrol scene's choice shows the
// way it uses (the same quiet badge as an unscripted call, never "by the book"), the first choice made on the call is
// the call's way (S.ways goes up by one, c.way is set; later choices don't count again), and the right/wrong shape of
// a choice varies (the half-right option drops about a third of the time, never one that teaches something the others don't).
const { chromium } = require('playwright'); const fs = require('fs'); const C = require('./_calls.js');
(async () => { const errs = [];
  const shots = process.env.SHOTS || 'out'; try { fs.mkdirSync(shots, { recursive: true }); } catch (e) {}
  const b = await chromium.launch();
  for (const vp of [{ width: 1100, height: 760, tag: 'desk' }, { width: 390, height: 780, tag: 'phone' }]) {
    const a = await b.newPage({ viewport: { width: vp.width, height: vp.height } }); a.on('pageerror', (e) => errs.push(vp.tag + ': ' + e.message));
    await C.boot(a, { xp: 1300, calls: 60, stat: { shifts: 15 }, cal: { day: 6 } }, '&calm&seed=41');
    await a.evaluate(() => { const pc = window.__pc; pc.VAR.wantPair = () => false; pc.holdCalls(99999); if (pc.curCall) pc.dropCall(); const bn = document.getElementById('banner'); if (bn) bn.style.visibility = 'hidden'; });
    let ok = false; for (let i = 0; i < 120 && !ok; i++) { ok = await a.evaluate(async () => { const M = (await import('./mechb.js')).MB; if (!M.apx) await M.c14(); return !!(M.apx && M.apx.scene); }); if (!ok) await a.waitForTimeout(250); } if (!ok) { errs.push('approach.js did not load'); break; }
    if (vp.tag === 'desk') { // the shape varies, and a half-right option that alone teaches something stays
      const u = await a.evaluate(async () => { const M = (await import('./mechb.js')).MB.apx, shapes = {}; let kept = 0, way = {};
        for (let i = 0; i < 300; i++) { const raw = [{ t: '"What did you hear?"', tone: 'c', good: 1 }, { t: '"Okay. Stay here."', tone: 'w', trust: 1 }, { t: 'Pound on the door', tone: 's', bad: 1 }], ch = raw.map((o) => Object.assign({}, o)); M.scene(raw, ch, { title: 'x' }); const k = ch.map((o) => o.good ? 'g' : o.bad ? 'b' : 'h').sort().join(''); shapes[k] = (shapes[k] || 0) + 1; ch.forEach((o) => { way[o.t] = o.wayName; });
          const raw2 = [{ t: 'A', tone: 'c', good: 1 }, { t: '"B"', tone: 'w', trust: 1, reply: [['C', 'x', { learn: 'row' }]] }, { t: 'C', tone: 's', bad: 1 }], ch2 = raw2.map((o) => Object.assign({}, o)); M.scene(raw2, ch2, { title: 'x' }); if (ch2.length === 3) kept++; }
        const w = { a: M.wayOfOpt({ t: 'Keep the pole between you and give one clear order' }), b: M.wayOfOpt({ t: '"Ma\'am, step out here with me."' }), c: M.wayOfOpt({ t: '"What\'s his name?"' }), d: M.wayOfOpt({ t: 'Walk straight down the row with your light on him' }) };
        return { shapes, kept, way, w }; });
      console.log('shapes', JSON.stringify(u));
      if (Object.keys(u.shapes).length < 2) errs.push('scene choices never vary their shape ' + JSON.stringify(u.shapes));
      if (u.kept !== 300) errs.push('a half-right option that alone teaches something was dropped');
      if (Object.values(u.way).some((x) => !x || /book/i.test(x))) errs.push('a scene option has no way or says by the book ' + JSON.stringify(u.way));
      if (u.w.b !== 'enforce' || u.w.c !== 'talk') errs.push('untoned options read the wrong way ' + JSON.stringify(u.w));
    }
    // ---------- a patrol scene in the game ----------
    const before = await a.evaluate(() => { const pc = window.__pc, W = pc.W, l = W.lots.find((x) => x.kind === 'houses' && x.door) || W.lots.find((x) => x.door); if (pc.curCall) pc.dropCall(); window.__COVER0 = 1;
      const c = { title: 'Couple arguing in a driveway', text: 'Caller says a couple is screaming at each other in their driveway.', prio: 2, x: l.door[0] + .5, y: l.door[1] + .5, where: l.name || 'the address', kind: l.kind, les: 4, t0: 0, accepted: true, pre: null, rep: null, cons: null };
      window.__lastCall = c; pc.P.x = c.x; pc.P.y = c.y + 1; const s = pc.S; s.ways = s.ways || {}; const n = Object.values(s.ways).reduce((x, y) => x + y, 0); pc.openCallScene(c); return n; });
    let picks = 0, seen = null, after1 = null; const total = () => a.evaluate(() => Object.values(window.__pc.S.ways || {}).reduce((x, y) => x + y, 0));
    for (let i = 0; i < 260 && picks < 2; i++) {
      const r = await a.evaluate(() => { const d = document.getElementById('dlg'); if (!d || d.hidden) return { gone: 1 }; const bs = [...d.querySelectorAll('.dlgOpts:not(.q) [data-k]:not([disabled])')];
        const tagged = bs.filter((x) => x.querySelector('.wlv')); if (tagged.length >= 2) return { tags: bs.map((x) => (x.querySelector('.wlv') || {}).innerText || ''), tx: bs.map((x) => x.innerText.replace(/\s+/g, ' ').trim()), scene: !!window.__lastCall.cid };
        if (bs.length) bs[0].click(); else d.click(); return null; });
      if (r && r.gone) break;
      if (r && r.tags) { if (!seen) { seen = r; await a.waitForTimeout(250); await a.screenshot({ path: shots + '/tmechs_sceneway_' + vp.tag + '.png' }); }
        if (r.tags.some((t) => !t)) errs.push(vp.tag + ': a scene option has no way badge ' + JSON.stringify(r.tx)); if (r.tags.some((t) => /book/i.test(t))) errs.push(vp.tag + ': a scene option says by the book');
        await a.evaluate(() => { const bs = [...document.querySelectorAll('#dlg .dlgOpts:not(.q) [data-k]:not([disabled])')].filter((x) => x.querySelector('.wlv')); bs[bs.length - 1].click(); }); picks++;
        await a.waitForTimeout(300); if (picks === 1) after1 = await total(); continue; }
      await a.waitForTimeout(200); }
    if (!seen) errs.push(vp.tag + ': the scene never showed a choice with way badges'); else console.log(vp.tag, JSON.stringify(seen));
    if (after1 != null) { const end = await total(), cw = await a.evaluate(() => window.__lastCall.way); if (after1 !== before + 1) errs.push(vp.tag + ': the first scene choice did not count once (' + before + ' -> ' + after1 + ')'); if (picks > 1 && end !== after1) errs.push(vp.tag + ': a later scene choice counted again'); if (!cw) errs.push(vp.tag + ': the call has no way after a scene choice'); }
    if (vp.tag === 'desk') { const ht = await a.evaluate(async () => { const H = await import('./howto.js'); const all = H.HOWTO.flatMap((s) => s[1]), w = all.find((e) => e[0] === 'ways'); return w ? w[3] : ''; }); if (!/scene|every call/i.test(ht)) errs.push('How to Play\'s ways page does not say scene calls wear the ways too'); }
    await a.close(); }
  await b.close(); console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0); })();

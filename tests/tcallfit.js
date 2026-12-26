// Choices fit the call (approach.js; owner's rule 2026-12-26): every call type's approach shows its own moves, never the
// generic three ways and never another type's set; every option names something of its own call and is tagged with a
// way; right and wrong options vary in number; lengths stay close. Part one checks every type's pool and every call
// title the game has; part two plays one call of three types in the browser (desktop and phone) and checks the buttons.
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path'); const C = require('./_calls.js');
(async () => { const errs = [];
  const shots = process.env.SHOTS || 'out'; try { fs.mkdirSync(shots, { recursive: true }); } catch (e) {}
  const b = await chromium.launch();
  for (const vp of [{ width: 1100, height: 760, tag: 'desk' }, { width: 390, height: 780, tag: 'phone' }]) {
    const a = await b.newPage({ viewport: { width: vp.width, height: vp.height } }); a.on('pageerror', (e) => errs.push(vp.tag + ': ' + e.message));
    await C.boot(a, { xp: 1300, calls: 60, stat: { shifts: 15 }, cal: { day: 6 } }, '&calm&seed=31');
    await a.evaluate(() => { const pc = window.__pc; pc.VAR.wantPair = () => false; pc.holdCalls(99999); if (pc.curCall) pc.dropCall(); const bn = document.getElementById('banner'); if (bn) bn.style.visibility = 'hidden'; });
    let ok = false; for (let i = 0; i < 120 && !ok; i++) { ok = await a.evaluate(async () => { const M = (await import('./mechb.js')).MB; if (!M.apx) await M.c14(); return !!M.apx; }); if (!ok) await a.waitForTimeout(250); } if (!ok) { errs.push('approach.js did not load'); break; }
    if (vp.tag === 'desk') { // ---------- part one: the pools and every title ----------
      const P = await a.evaluate(async () => { const M = (await import('./mechb.js')).MB.apx, out = [], titles = new Set();
        const [d, f, p] = await Promise.all([import('./data.js'), import('./fadata.js'), import('./patrolfam.js')]); [d.CALLS, f.CALLS].forEach((CC) => Object.values(CC || {}).forEach((a) => (a || []).forEach((c) => titles.add(c[0])))); p.FAMILIES.forEach((F) => F.calls.forEach((c) => titles.add(c[0])));
        titles.forEach((t) => { if (M.typeOf({ title: t }).id === 'other') out.push('no call type for "' + t + '"'); });
        const seen = {}; M.TYPES.forEach((T) => { const all = T.ok.concat(T.bad); if (T.ok.length < 2 || T.bad.length < 3) out.push(T.id + ' needs two right moves and three mistakes');
          all.forEach((o) => { if (!/^[tob]$/.test(o[0])) out.push(T.id + ': an option with no way: ' + o[1]); if (!T.kw.test(o[1])) out.push(T.id + ': "' + o[1] + '" names nothing of its call'); if (seen[o[1]]) out.push('"' + o[1] + '" shows on ' + seen[o[1]] + ' and ' + T.id); seen[o[1]] = T.id; });
          const ln = all.map((o) => o[1].length); if (Math.max(...ln) - Math.min(...ln) > 16) out.push(T.id + ': option lengths too far apart ' + ln); if (!T.q) out.push(T.id + ' has no prompt of its own');
          const ways = new Set(T.ok.map((o) => o[0])); if (ways.size < 2) out.push(T.id + ': the right moves all use one way'); });
        const mix = new Set(); for (let i = 0; i < 60; i++) { const dd = M.draw(M.TYPES[0], null); mix.add(dd.filter((x) => x.good).length + '/' + dd.filter((x) => !x.good).length); }
        if (mix.size < 3) out.push('right and wrong counts do not vary: ' + [...mix]); return { out, n: titles.size, types: M.TYPES.length, mix: [...mix] }; });
      console.log('pools', P.n, 'titles,', P.types, 'types, mixes', P.mix.join(' ')); P.out.forEach((x) => errs.push(x)); }
    // ---------- part two: three calls in the game ----------
    const sets = {};
    for (const [title, kind] of [['Domestic disturbance, raised voices', 'apartments'], ['Shoplifting at a corner store, suspect left', 'shop'], ['Welfare check', 'houses']]) {
      await a.evaluate(([title, kind]) => { const pc = window.__pc, W = pc.W, l = W.lots.find((x) => x.kind === kind && x.door) || W.lots.find((x) => x.door); if (pc.curCall) pc.dropCall();
        const c = { title, text: 'Caller reports it. Respond and handle.', prio: 2, x: l.door[0] + .5, y: l.door[1] + .5, where: l.name || 'the address', kind: l.kind, les: 4, t0: 0, accepted: true, pre: null, rep: null, cons: null, cover: 'Ofc. Diaz' }; window.__lastCall = c; pc.P.x = c.x; pc.P.y = c.y + 1; pc.openCallScene(c); }, [title, kind]);
      let got = null; for (let i = 0; i < 160 && !got; i++) {
        got = await a.evaluate(async () => { const M = (await import('./mechb.js')).MB.apx, c = window.__lastCall, d = document.getElementById('dlg'); if (!d || d.hidden) return { gone: 1 }; const T = M.TYPES.find((x) => x.id === c.apx);
          const bs = [...d.querySelectorAll('.dlgOpts:not(.q) [data-k]:not([disabled])')], tx = bs.map((x) => x.innerText.replace(/\s+/g, ' ').trim()); if (T && tx.some((t) => T.ok.concat(T.bad).some((o) => t.indexOf(o[1]) >= 0))) return { id: T.id, tx, info: bs.map((x) => { const o = T.ok.map((v) => [v, 1]).concat(T.bad.map((v) => [v, 0])).find(([v]) => x.innerText.indexOf(v[1]) >= 0); return { good: o ? o[1] : -1, way: o ? o[0][0] : '', odds: !!x.querySelector('.odds'), tag: (x.querySelector('.wlv') || {}).innerText || '' }; }), prompt: (d.querySelector('.dlgPanel .dlgQ, .dlgChoice .dlgPrompt, #dlgP') || {}).innerText || '' };
          if (bs.length) { const k = bs.findIndex((x) => /both on scene|take contact|You take contact/i.test(x.innerText)); (bs[k >= 0 ? k : 0]).click(); } else d.click(); return null; });
        if (got && got.gone) { got = null; break; } if (!got) await a.waitForTimeout(220); }
      if (!got) { errs.push(vp.tag + ': "' + title + '" never showed its own approach'); continue; }
      await a.waitForTimeout(250); await a.screenshot({ path: shots + '/tmechr_callfit_' + got.id + '_' + vp.tag + '.png' });
      console.log(vp.tag, got.id, JSON.stringify(got.tx)); sets[got.id] = got.tx.join('|');
      if (got.info.some((o) => /by the book/i.test(o.tag))) errs.push(vp.tag + ': ' + got.id + ' labels an option "by the book" under it');
      { const bb = got.info.filter((o) => o.way === 'b'); if (bb.some((o) => o.odds) && !bb.every((o) => o.odds)) errs.push(vp.tag + ': ' + got.id + ' shows the pushback chip on some fast-and-direct options only ' + JSON.stringify(bb)); if (got.info.some((o) => o.odds && o.way !== 'b')) errs.push(vp.tag + ': ' + got.id + ' shows pushback on an option that is not fast and direct'); }
      if (got.tx.some((t) => /Let them tell it|Hang back and take in|Get ID and a statement/.test(t))) errs.push(vp.tag + ': ' + got.id + ' still shows a generic three-ways button');
      await a.evaluate(() => { const pc = window.__pc; try { pc.dlg && pc.dlg.close && pc.dlg.close(); } catch (e) {} const d = document.getElementById('dlg'); if (d) d.hidden = true; if (pc.curCall) pc.dropCall(); pc.setPaused && pc.setPaused(false); });
      await a.waitForTimeout(400); }
    const vals = Object.values(sets); if (new Set(vals).size !== vals.length) errs.push(vp.tag + ': two call types showed the same option set');
    if (Object.keys(sets).length < 3) errs.push(vp.tag + ': only ' + Object.keys(sets).length + ' of three calls showed their approach');
    if (vp.tag === 'desk') { const ht = await a.evaluate(async () => { const H = await import('./howto.js'); const all = H.HOWTO.flatMap((s) => s[1]), w = all.find((e) => e[0] === 'approach'); return !!w && !!H.MECHANICS.approach; }); if (!ht) errs.push('no How to Play page for the call\'s own approach'); }
    await a.close(); }
  await b.close(); console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0); })();

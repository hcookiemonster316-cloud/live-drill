// The city remembers, part five (city30.js, mech-t): 190 the watch meeting's answers stick (a trained watch sends tips
// you can follow for RP and trust; an untrained one makes trouble); 193 graffiti drawn on a wall, logged from a chip
// (photographed and cleaned), and three logs of one crew's tag open a case.
const { chromium } = require('playwright'); const fs = require('fs'); const C = require('./_calls.js');
(async () => { const errs = [];
  const shots = process.env.SHOTS || 'out'; try { fs.mkdirSync(shots, { recursive: true }); } catch (e) {}
  const b = await chromium.launch();
  for (const vp of [{ width: 1100, height: 760, tag: 'desk' }, { width: 390, height: 780, tag: 'phone' }]) {
    const a = await b.newPage({ viewport: { width: vp.width, height: vp.height } }); a.on('pageerror', (e) => errs.push(vp.tag + ': ' + e.message));
    await C.boot(a, { xp: 1300, calls: 60, stat: { shifts: 15 }, cal: { day: 6 } }, '&calm&seed=30');
    await a.evaluate(() => { const pc = window.__pc; pc.VAR.wantPair = () => false; pc.holdCalls(99999); if (pc.curCall) pc.dropCall(); const bn = document.getElementById('banner'); if (bn) bn.style.visibility = 'hidden'; });
    let ok = false; for (let i = 0; i < 160 && !ok; i++) { ok = await a.evaluate(async () => !!(await import('./mechb.js')).MB.c30); if (!ok) await a.waitForTimeout(250); } if (!ok) { errs.push('city30.js did not load'); break; }
    // ---------- 190 ----------
    const w = await a.evaluate(async () => { const pc = window.__pc, S = pc.S, did = pc.W.did, M = (await import('./mechb.js')).MB.c30, sh = pc.MEM.shiftNo; const st0 = (S.stat || {}).watchTrain || 0;
      self.__pcWatch(did, [true, true, true], 'Central Library'); const Z = M.X(), t = Z.w[did].t; Z.w[did].tip = sh - 2; M.watchShift(); const T = Z.tip; if (!T) return { t, none: 1 };
      const xp0 = S.xp; pc.P.x = T.x + .5; pc.P.y = T.y; M.tipTick(pc.P); const auto = !!T.done; const np = pc.nearPick && pc.nearPick(); const lbl = np && np.label; if (np && np.fn && /^(Pick up|Bag)/.test(np.label || '')) np.fn(); /* satisfaction 52: the find is a thing on the ground you pick up (E / the action button), not found by walking near */ for (let i = 0; i < 100 && S.xp - xp0 < 15; i++) /* wait for the tip's own 15, not any reward (CI 52047405387 broke out on an unrelated 11 RP) */ { try { pc.flush(); } catch (e) {} await new Promise((r) => setTimeout(r, 250)); } let fr = false; for (let i = 0; i < 60 && !fr; i++) { fr = !!pc.free; if (!fr) await new Promise((r) => setTimeout(r, 250)); } const got = { fr, auto, lbl, t, trainSt: ((S.stat || {}).watchTrain || 0) - st0, tip: !!T, done: T.done, tipSt: (S.stat || {}).watchTip || 0, paid: S.xp - xp0 };
      const t0 = S.trust[did] == null ? 50 : S.trust[did]; self.__pcWatch(did, [true, true, false], 'Central Library'); Z.w[did].sh = sh - 1; M.watchShift(); got.loose = Z.w[did].t; got.dt = S.trust[did] - t0; return got; });
    console.log(vp.tag, 'watch', JSON.stringify(w));
    if (w.t !== 'trained' || w.trainSt !== 1) errs.push(vp.tag + ': three right answers did not train the watch ' + JSON.stringify(w));
    if (w.auto) errs.push(vp.tag + ': the tip was found by walking near it, not picked up'); if (!/^(Pick up|Bag)/.test(w.lbl || '')) errs.push(vp.tag + ': the use key did not offer to pick up what the watch saw ' + JSON.stringify(w.lbl));
    if (!w.tip || !w.done || !w.tipSt || !(w.paid >= 15)) errs.push(vp.tag + ': the trained watch\'s tip did not pay when followed ' + JSON.stringify(w));
    if (w.loose !== 'retrain' || w.dt !== -2) errs.push(vp.tag + ': an untrained watch did not make trouble ' + JSON.stringify(w));
    // ---------- 193 ----------
    const g = await a.evaluate(async () => { const pc = window.__pc, S = pc.S, did = pc.W.did, M = (await import('./mechb.js')).MB.c30; S.fixes = (S.fixes || []).filter((f) => f.k !== 'tag'); pc.P.x = Math.round(pc.P.x) + .5; pc.P.y = Math.round(pc.P.y) + .5;
      S.fixes.push({ k: 'tag', x: pc.P.x + 1.2, y: pc.P.y - .4, did, at: Date.now(), t: 0, done: 0, rep: 0, where: 'Corner Market', crew: 'VEX' }); M.X().tg.VEX = 2; M.X().ask = {}; return S.fixes.length; });
    await a.waitForTimeout(700); await a.screenshot({ path: shots + '/tmecht_tag_' + vp.tag + '.png' });
    await a.evaluate(async () => { document.querySelectorAll('.ackChip').forEach((x) => x.remove()); (await import('./mechb.js')).MB.c30.tagTick(window.__pc.P); try { window.__pc.flush(); } catch (e) {} });
    let chip = null; for (let i = 0; i < 280 && !chip; i++) { chip = await a.evaluate(() => { const c = [...document.querySelectorAll('.ackChip')].find((x) => /Log the tag/.test(x.textContent)); if (c) { c.click(); return c.textContent; } return null; }); if (!chip) { await a.waitForTimeout(250); if (i % 20 === 19) await a.evaluate(async () => { const M = (await import('./mechb.js')).MB.c30; M.X().ask = {}; if (window.__pc.curCall) window.__pc.dropCall(); M.tagTick(window.__pc.P); }); } } /* under load the first look can land while a call or a card holds the street: look again, as walking past again would */
    if (!chip) errs.push(vp.tag + ': no chip to log a tag beside you ' + JSON.stringify(await a.evaluate(() => { const p = window.__pc; return { q: p.PACE.dbg, beats: p.PACE.beats, busy: p.busy(), dbg: p.dbg(), call: !!p.curCall, free: p.free, chips: [...document.querySelectorAll('.ackChip')].map((x) => x.textContent) }; }))); else {
      let opts = null; for (let i = 0; i < 60 && !opts; i++) { opts = await a.evaluate(() => { const d = document.getElementById('dlg'); if (!d || d.hidden) return null; const bs = [...d.querySelectorAll('.dlgOpts [data-k]:not([disabled]), .dlgOpts button:not([disabled])')]; if (bs.length >= 3) return bs.map((x) => x.innerText.replace(/^\d+\s*/, '').replace(/[▸\s]+/g, ' ').trim()); d.click(); return null; }); if (!opts) await a.waitForTimeout(150); }
      console.log(vp.tag, 'tag', JSON.stringify(opts)); if (!opts) errs.push(vp.tag + ': the tag talk had no choice'); else { const ln = opts.map((t) => t.length); if (Math.max(...ln) - Math.min(...ln) > 12) errs.push(vp.tag + ': tag options differ in length ' + ln);
        await a.waitForTimeout(200); await a.screenshot({ path: shots + '/tmecht_tagtalk_' + vp.tag + '.png' });
        await a.evaluate(() => { const bs = [...document.querySelectorAll('#dlg .dlgOpts [data-k]:not([disabled]), #dlg .dlgOpts button:not([disabled])')]; bs.find((x) => /Photograph/.test(x.innerText)).click(); }); await a.waitForTimeout(400);
        const r = await a.evaluate(() => { const S = window.__pc.S, f = S.fixes.find((q) => q.k === 'tag'); return { rep: f.rep, st: (S.stat || {}).tagLog || 0, gz: (S.gzB || []).map((x) => x[0]), cs: (S.stat || {}).tagCase || 0 }; });
        console.log(vp.tag, 'logged', JSON.stringify(r)); if (r.rep !== 1 || !r.st) errs.push(vp.tag + ': logging the tag did not report it'); if (!r.cs || !r.gz.some((x) => /Tag Spree/.test(x))) errs.push(vp.tag + ': the third log of one crew did not open a case'); } }
    if (vp.tag === 'desk') { const ht = await a.evaluate(async () => { const H = await import('./howto.js'); const all = H.HOWTO.flatMap((s) => s[1]); return ['watchtrain', 'graffiti'].filter((k) => !all.find((e) => e[0] === k) || !H.MECHANICS[k]); }); if (ht.length) errs.push('no How to Play page or registry row for ' + ht); }
    await a.close(); }
  await b.close(); console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0); })();

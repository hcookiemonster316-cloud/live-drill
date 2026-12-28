// covers academy/kept.js, academy/meche.js, academy/shown2.js (satisfaction 65, Mech-AF): a regular at two hearts tells
// you what they lost near a place; say you'll look and, the next shift, a passer-by brings it to you there; give it back
// and they wear it from then on (their own sprite re-keyed); a coffee you gave stays in their hand that shift. Mech-AG: the
// finder walks up with the thing in their hands and lets go of it as it becomes yours; a father's cap on someone who
// already wears a cap is that cap (its front patch and button), not a recolor of theirs.
const { chromium } = require('playwright'); const C = require('./_calls.js');
const SHOTS = (process.env.SHOTS || '.') + '/';
(async () => { const b = await chromium.launch(); const errs = [];
  for (const vp of [{ tag: 'phone', width: 390, height: 844, isMobile: true, hasTouch: true }, { tag: 'desk', width: 1280, height: 800 }]) {
    const ctx = await b.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: !!vp.isMobile, hasTouch: !!vp.hasTouch }); const a = await ctx.newPage(); const pe = []; a.on('pageerror', (e) => pe.push(e.message));
    await C.boot(a, { cfg: { sound: false, callCine: false } }, '&seed=65&calm&people');
    await a.evaluate(() => { setInterval(() => { const pc = window.__pc; try { if (pc.curCall) pc.dropCall(); } catch (e) {} document.querySelectorAll('.rv').forEach((x) => { const k = x.querySelector('[data-a=keep]'); if (k) k.click(); }); /* a keepsake card is tapped away, as a player would: the street waits under it */ }, 100); });
    await a.waitForFunction(() => !!globalThis.__pcKept && (window.__pc.regs || []).some((r) => r._o && r._o.folk), null, { timeout: 40000 }).catch(() => errs.push(vp.tag + ': kept.js never installed'));
    const ask = await a.evaluate(() => { const pc = window.__pc, S = pc.S, K = globalThis.__pcKept, R0 = pc.regs.filter((q) => !q.n.cat && q._o && q._o.folk), r = R0.find((q) => q._o.folk.hat && q._o.folk.hat.kind === 'cap') || R0[0]; S.npc = S.npc || {}; S.npc[r.n.id] = 2; S.kept = {}; S.lost = null; S.lostSh = null; const L = K.ask({ S, saveS: () => {} }, r.n, r.n.id, pc.MEM.shiftNo); if (!L) return { none: 1 }; const ch = L.find((x) => x[0] === 'choice'); ch[1][0].fx(); S.lost.k = 'cap'; /* the cap, on someone who may already wear one: it must read as a different cap */ return { hadCap: !!(r._o.folk.hat && r._o.folk.hat.kind === 'cap'), id: r.n.id, line: L[0][1], opts: ch[1].map((o) => o.t), lost: S.lost }; });
    if (ask.none || !ask.lost) { errs.push(vp.tag + ': no lost thing to ask about ' + JSON.stringify(ask)); await ctx.close(); continue; }
    if (!/lost|left|gone|blew/i.test(ask.line)) errs.push(vp.tag + ': the ask did not say what was lost: ' + ask.line);
    // same shift: nobody brings it yet; next shift, near the place, the finder walks up
    const at = await a.evaluate(() => { const pc = window.__pc, L = pc.S.lost, l = pc.W.lots.find((q) => q.name === L.at); L.sh = pc.MEM.shiftNo - 1; const P = pc.P; P.inCar = false; P.path = []; P.x = l.door[0] + 2.5; P.y = l.door[1] + 2.5; try { pc.cineF(); } catch (e) {} return l.door; });
    let f = null, held = null; for (let i = 0; i < 60 && !(f && f.said); i++) { f = await a.evaluate(() => globalThis.__pcKept.finder); if (f && !held) held = f.prop; if (!(f && f.said)) await a.waitForTimeout(250); }
    if (held !== 'hcap') errs.push(vp.tag + ': the finder did not walk up holding the cap (' + held + ')');
    if (!f || !f.said) errs.push(vp.tag + ': nobody brought the lost thing ' + JSON.stringify(f));
    await a.waitForTimeout(900); await a.screenshot({ path: SHOTS + 'tmechag_kept_found_' + vp.tag + '.png' });
    const bub = await a.evaluate(() => ((window.__pc.POL || {}).barks || []).filter((x) => x.stg).map((x) => x.text)); if (!bub.some((t) => /Officer/.test(String(t)))) errs.push(vp.tag + ': the finder said nothing ' + JSON.stringify(bub));
    await a.waitForFunction(() => window.__pc.S.lost && window.__pc.S.lost.st === 'carry', null, { timeout: 8000 }).catch(() => errs.push(vp.tag + ': the lost thing never came into your hands')); { const f2 = await a.evaluate(() => globalThis.__pcKept.finder); if (f2 && f2.prop) errs.push(vp.tag + ': the finder still held it after handing it over'); }
    // give it back in their talk; they wear it
    const back = await a.evaluate(() => { const pc = window.__pc, S = pc.S, r = pc.regOf ? null : null, R = pc.regs.find((q) => q.n.id === S.lost.id), h0 = S.npc[R.n.id], L = globalThis.__pcKept.talk({ S }, R.n, R.n.id, pc.MEM.shiftNo); return { L, kept: S.kept[R.n.id], h0, h1: S.npc[R.n.id], lost: S.lost }; });
    if (!back.L || !back.kept || back.lost) errs.push(vp.tag + ': giving it back did nothing ' + JSON.stringify(back)); if (!(back.h1 > back.h0)) errs.push(vp.tag + ': no heart for bringing it back');
    await a.waitForTimeout(1500); const worn = await a.evaluate((id) => { const pc = window.__pc, R = pc.regs.find((q) => q.n.id === id), P = pc.P; P.x = R.x + 1.2; P.y = R.y + 1.4; try { pc.cineF(R.x, R.y, 2.6); } catch (e) {} return { key: R._key, folk: { glasses: R._o.folk.glasses, prop: R._o.folk.prop, scarf: R._o.folk.scarf, hat: R._o.folk.hat } }; }, ask.id);
    if (!/\|kept/.test(worn.key)) errs.push(vp.tag + ': their sprite never changed ' + JSON.stringify(worn)); if (!(worn.folk.hat && worn.folk.hat.kind === 'cap' && worn.folk.hat.patch)) errs.push(vp.tag + ': the returned cap is not their father\'s cap ' + JSON.stringify(worn.folk.hat));
    await a.waitForFunction(() => !self.__pcStg, null, { timeout: 12000 }).catch(() => {}); await a.evaluate((id) => { const pc = window.__pc, R = pc.regs.find((q) => q.n.id === id); try { pc.cineF(R.x, R.y, 2.2); } catch (e) {} }, ask.id);
    await a.waitForTimeout(2500); await a.screenshot({ path: SHOTS + 'tmechag_kept_worn_' + vp.tag + '.png' }); await a.evaluate(() => { try { window.__pc.cineF(null); } catch (e) {} });
    // a coffee you gave: in their hand this shift
    const cf = await a.evaluate(() => { const pc = window.__pc, S = pc.S, R = pc.regs.find((q) => !q.n.cat && q._o && q._o.folk && !(S.kept || {})[q.n.id]); if (!R) return null; S.gift = S.gift || {}; S.gift[R.n.id] = pc.MEM.shiftNo; return R.n.id; });
    if (cf) { await a.waitForTimeout(1500); const p = await a.evaluate((id) => window.__pc.regs.find((q) => q.n.id === id)._o.folk.prop, cf); if (p !== 'coffee') errs.push(vp.tag + ': the coffee you gave was not in their hand (' + p + ')'); }
    console.log(vp.tag, JSON.stringify({ ask, f, worn, cf }));
    if (pe.length) errs.push(vp.tag + ' page errors: ' + pe.slice(0, 2).join(' / ')); await ctx.close(); }
  await b.close(); console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0);
})();

// covers academy/fest.js, academy/seasons.js, academy/marks23.js (satisfaction 84): when a season's story ends
// (S.fest), the district throws its close-of-season party in the open: bunting and a banner over the plaza or park
// nearest HQ, a crowd (8 people, kids among them) that dances, one dispatch line naming the place; walk in on foot and
// the season's person comes out to talk (the stage, a word back), the crowd cheers and it pays (festJoined). Shots
// $SHOTP (default j24)_fest_*. The scene's stage is dressed for the party: bunting, the banner, a crowd behind you, confetti.
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path'); const C = require('./_calls.js');
const SHOTS = process.env.SHOTS || path.join(__dirname, 'out'); fs.mkdirSync(SHOTS, { recursive: true }); const PFX = process.env.SHOTP || 'j24';
const poll = async (a, fn, arg, ms) => { const t0 = Date.now(); while (Date.now() - t0 < (ms || 15000)) { await a.evaluate(() => { const pc = window.__pc; if (pc && pc.closeModal && !document.getElementById('modal').hidden) pc.closeModal(); const rv = document.querySelector('.rv button[data-a="keep"]'); if (rv) rv.click(); const lp = document.querySelector('.lorePop.in [data-a]'); if (lp) lp.click(); }).catch(() => {}); /* a card or keepsake that came up meanwhile: a player closes it */ if (await a.evaluate(fn, arg).catch(() => false)) return true; await a.waitForTimeout(250); } return false; };
(async () => { const b = await chromium.launch(); const errs = [];
  for (const [tag, vp] of [['desk', { width: 1280, height: 800 }], ['phone', { width: 390, height: 844, isMobile: true, hasTouch: true }]]) {
    const a = await b.newPage({ viewport: vp }); a.on('pageerror', (e) => errs.push(tag + ': ' + e.message));
    await C.boot(a, { stat: { shifts: 9 } }, '&calm&shown&seed=27');
    await a.evaluate(() => { const pc = window.__pc; if (pc.holdCalls) pc.holdCalls(999); if (pc.dropCall) pc.dropCall(); const st = pc.hourNow() - pc.clock / 60; pc.setClock(((13 - st + 48) % 24) * 60); pc.P.inCar = false; });
    if (!(await poll(a, () => !!globalThis.__pcFest, null, 30000))) { errs.push(tag + ': fest.js never installed'); await a.close(); continue; }
    await a.evaluate(() => { const pc = window.__pc; pc.S.fest = { id: 'holiday', sh: pc.MEM.shiftNo }; window.__rad = []; const P = pc.POL; });
    const up = await poll(a, () => !!globalThis.__pcFest.live(), null, 10000); if (!up) { errs.push(tag + ': no party set up'); await a.close(); continue; }
    const L = await a.evaluate(() => globalThis.__pcFest.live());
    // stand at the edge of the crowd, looking at it
    await a.evaluate((L) => { const pc = window.__pc; pc.P.x = L.x + 3.2; pc.P.y = L.y + 3.2; pc.P.path = []; }, L);
    if (!(await poll(a, () => globalThis.__pcFest.live().crowd >= 6, null, 8000))) errs.push(tag + ': no crowd at the party');
    const hail = await poll(a, () => (window.__pc.POL.barks || []).some((x) => /Officer|missing it|plate/.test(x.text || '')), null, 40000); if (!hail) errs.push(tag + ': nobody at the party saw you ' + JSON.stringify(await a.evaluate(() => ({ q: globalThis.__pcShown.quiet(), stg: globalThis.__pcShown.stage(), blk: [...document.querySelectorAll('#trToast:not([hidden]), .s13Tick, #toast.on, .tCard, .cutscene, .cn, .brief.sc:not(.out), .lorePop, .rv, .ntCard')].map((x) => x.id || x.className), m: !document.getElementById('modal').hidden, d: !document.getElementById('dlg').hidden, bn: !document.getElementById('banner').hidden, call: !!window.__pc.curCall, live: globalThis.__pcFest.live() }))));
    if (hail) { await a.waitForTimeout(1300); await a.screenshot({ path: SHOTS + '/' + PFX + '_fest_party_' + tag + '.png' }); }
    const heard = await poll(a, () => !!(window.__pc.S.fest || {}).aired, null, 30000); if (!heard) errs.push(tag + ': dispatch never said where the party is');
    
    // walk in
    await a.evaluate((L) => { const pc = window.__pc; pc.P.x = L.x + 1.4; pc.P.y = L.y + 1.4; }, L);
    const op = await poll(a, () => { const d = document.getElementById('dlg'); return !d.hidden && /Toy Drive Night/i.test(d.innerText); }, null, 12000);
    if (!op) errs.push(tag + ': walking in started no scene ' + JSON.stringify(await a.evaluate(() => globalThis.__pcFest.live())));
    else { await a.waitForTimeout(1800); await a.evaluate(() => document.getElementById('dlg').click()); await a.waitForTimeout(1600); await a.screenshot({ path: SHOTS + '/' + PFX + '_fest_talk_' + tag + '.png' }); { const dr = await a.evaluate(() => { const st = window.__pc.SC && window.__pc.SC.stageOn; return { stage: !!st, dressed: !!(st && st.mo && st.moAfter), staged: (window.__pc.S.stat || {}).festStaged || 0 }; }); if (!dr.dressed) errs.push(tag + ': the party scene is the plain set (no bunting or crowd on the stage) ' + JSON.stringify(dr)); }
      const { log } = await C.play(a, {}); const said = log.map((x) => x.text).join(' | ') + ' ' + (await a.evaluate(() => (window.__pc.TST && JSON.stringify(window.__pc.TST.state ? window.__pc.TST.state() : '')) || '')).slice(0, 0);
      if (!/Benny|Whole block|told them|season ends right|hard part|Lanterns are up/.test(said)) errs.push(tag + ': the season\'s person never spoke ' + said.slice(0, 300));
      if (!(await poll(a, () => (window.__pc.S.stat || {}).festJoined > 0, null, 5000))) errs.push(tag + ': festJoined not counted');
      await poll(a, () => (window.__pc.POL.barks || []).some((x) => /officer|our cop|thank you/i.test(x.text || '')), null, 6000); await a.waitForTimeout(900); await a.screenshot({ path: SHOTS + '/' + PFX + '_fest_cheer_' + tag + '.png' });
      const again = await a.evaluate(() => { const pc = window.__pc; return globalThis.__pcFest.live().said; }); if (!again) errs.push(tag + ': the party forgot you came'); }
    // two shifts later it's gone
    await a.evaluate(() => { window.__pc.S.fest.sh -= 2; }); if (!(await poll(a, () => !globalThis.__pcFest.live(), null, 6000))) errs.push(tag + ': the party never ended');
    await a.close(); }
  await b.close(); console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0); })();

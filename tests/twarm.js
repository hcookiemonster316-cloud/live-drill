// covers academy/warm.js, academy/citysound.js, academy/game.js (darkness WARMK): satisfaction 88, a district you turned around looks it;
// satisfaction 72, a block sounds like how it feels (music from a window on a block that trusts you, a slammed door or a dog on one that doesn't).
// With no warm blocks the day has no tint and warmK is 0; with sixteen blocks at trust 5 warmK reaches 1, the day picks
// up a warm tint, the night is softer, and your partner says it out loud once (not again on the next tick).
const { chromium, devices } = require('playwright'); const C = require('./_calls.js');
(async () => { const errs = []; const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }); const SHOTS = process.env.SHOTS ? process.env.SHOTS + '/' : '';
  for (const [nm, co] of [['desk', { viewport: { width: 1280, height: 800 } }], ['phone', devices['iPhone 13']]]) {
    const a = await (await b.newContext(co)).newPage(); a.on('pageerror', (e) => errs.push(e.message));
    await C.boot(a, { shift: 'day', cfg: { sound: false, callCine: false } }, '&seed=12&calm');
    await a.waitForFunction(() => window.__pc && window.__pc.W && 'warmK' in window.__pc, null, { timeout: 30000 });
    await a.evaluate(() => { const pc = window.__pc; pc.holdCalls(999); pc.setClock(240); window.__rl = ''; const L = pc.late, r0 = L.radio; L.radio = (w, m) => { window.__rl += ' | ' + w + ': ' + m; return r0(w, m); }; });
    if (nm === 'desk') { const k0 = await a.waitForFunction(() => window.__pc.warmK === 0, null, { timeout: 10000 }).then(() => 1).catch(() => 0); if (!k0) errs.push('warmK is not 0 with no warm blocks');
      if (SHOTS) { await a.waitForTimeout(3000); await a.screenshot({ path: SHOTS + 'p25_warm_before_' + nm + '.png' }); } }
    await a.evaluate(() => { const pc = window.__pc, d = (pc.S.btrust = pc.S.btrust || {}); d[pc.W.did] = {}; for (let i = 0; i < 16; i++) d[pc.W.did][(i % 8) + ',' + Math.floor(i / 8)] = 5; });
    const k1 = await a.waitForFunction(() => window.__pc.warmK === 1, null, { timeout: 12000 }).then(() => 1).catch(() => 0); if (!k1) errs.push(nm + ': warmK did not reach 1 with 16 warm blocks');
    if (nm === 'desk') { const said = await a.waitForFunction(() => /That's not the weather|Look at it now/.test(window.__rl), null, { timeout: 60000 }).then(() => 1).catch(() => 0); if (!said) errs.push('the partner did not notice the warmer district: ' + await a.evaluate(() => window.__rl.slice(-200)));
      // 72: the block under you, heard
      const snd = await a.evaluate(async () => { const pc = window.__pc, S = pc.S, out = []; S.sound = true; S.cfg.amb = .7; try { pc.AC().resume(); } catch (e) {}
        const k = Math.floor((pc.P.x - 2) / 11) + ',' + Math.floor((pc.P.y - 2) / 11), T = S.btrust[pc.W.did];
        for (const v of [5, -5, 0]) { T[k] = v; pc.CS.moodNow(); let m = null; for (let i = 0; i < 40; i++) { await new Promise((r) => setTimeout(r, 100)); m = pc.CS.mood; if (m === Math.sign(v)) break; } out.push(m); }
        S.sound = false; return out; });
      console.log('block sound', JSON.stringify(snd)); if (snd[0] !== 1) errs.push('a trusting block had no music from a window: ' + snd[0]); if (snd[1] !== -1) errs.push('a block that does not trust you had no tense sound: ' + snd[1]); if (snd[2] !== 0) errs.push('a neutral block still had a mood sound');
      await a.waitForTimeout(4500); const n = await a.evaluate(() => (window.__rl.match(/That's not the weather|Look at it now/g) || []).length); if (n !== 1) errs.push('the remark came ' + n + ' times'); }
    await a.evaluate(() => { document.querySelectorAll('.tCard,.ackChip,.lorePop').forEach((x) => x.remove()); window.__pc.closeModal(); }); await a.waitForTimeout(800);
    if (SHOTS) await a.screenshot({ path: SHOTS + 'p25_warm_after_' + nm + '.png' }); }
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();

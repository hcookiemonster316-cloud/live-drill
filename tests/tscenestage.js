// the scene stage (owner's call, 2026-12-19): starting a call or a conversation wipes from the street to a painted stage
// that fits the place, with the people drawn large, and wipes back when it ends. A stage opens for call types across
// places and for a conversation with a regular, picks the right type, returns to the street in the same state (time,
// position, the call), holds the frame floor, and Settings > Scene view: Off skips it.
const { chromium } = require('playwright'); const C = require('./_calls.js'); const path = require('path');
(async () => {
  const fail = []; const SCN = await import(path.join(__dirname, '..', 'academy', 'scenes.js'));
  const want = [[{ kind: 'houses', title: 'Unsecured gun reported at a house' }, 'street'], [{ kind: 'hq', title: 'Range day at the academy' }, 'range'], [{ kind: 'apartments', title: 'Suspect resisting arrest' }, 'apt'], [{ kind: 'parking', title: 'Shots fired at a fleeing car' }, 'yard'], [{ kind: 'records', title: 'Use-of-force review' }, 'office'], [{ kind: 'any', title: 'Vehicle fails to stop', where: 'Main and Harbor' }, 'stop'], [{ kind: 'park', title: 'Man with a gun at the park' }, 'park'], [{ kind: 'gas', title: 'Gas pump drive-off' }, 'shop'], [{ inCar: true }, 'car']];
  want.forEach(([o, k]) => { const got = SCN.stageKind(o); if (got !== k) fail.push((o.title || 'in the car') + ' -> ' + got + ' (wanted ' + k + ')'); });
  const b = await chromium.launch();
  for (const [w, h, tag] of [[1280, 720, 'desk'], [1920, 1080, 'hd'], [390, 844, 'phone']]) {
    const a = await (await b.newContext({ viewport: { width: w, height: h } })).newPage(); a.on('pageerror', (e) => fail.push(e.message));
    await C.boot(a, { cfg: { rideWith: 'walsh', sound: false } }, '&seed=17&calm');
    const kinds = []; for (let k = 0; k < (tag === 'desk' ? 3 : 1); k++) {
      const t = await C.open(a); if (!t) { fail.push(tag + ': no call'); break; }
      const st = await a.waitForFunction(() => { const s = window.__pc.SC.stageOn; return s ? s.kind : null; }, null, { timeout: 6000 }).then((h) => h.jsonValue()).catch(() => null);
      if (!st) { fail.push(tag + ': no stage on the call "' + t + '"'); } else kinds.push(t + ' -> ' + st);
      await a.waitForTimeout(700); if (k === 0) await a.screenshot({ path: 'w_scenestage_' + tag + '.png' });
      const fps = await a.evaluate(() => new Promise((ok) => { const d = []; let l = performance.now(), t0 = l; requestAnimationFrame(function f(n) { d.push(n - l); l = n; if (n - t0 < 2000) requestAnimationFrame(f); else { d.sort((x, y) => x - y); ok(d[Math.floor(d.length * .9)]); } }); }));
      if (fps > 34) fail.push(tag + ': slow frames on the stage (p90 ' + fps.toFixed(1) + ' ms)');
      await C.play(a); for (let i = 0; i < 12 && await a.evaluate(() => !document.getElementById('dlg').hidden); i++) await C.play(a); /* a call can hand on to a second talk (the wrap-up), with its own stage */ await a.waitForTimeout(600); { const lf = await a.evaluate(() => ({ on: window.__pc.SC.stageOn && window.__pc.SC.stageOn.kind, el: document.querySelectorAll('.brief.stage:not(.out)').length, dlg: !document.getElementById('dlg').hidden })); if ((lf.on || lf.el) && !lf.dlg) fail.push(tag + ': the stage stayed after the call ' + JSON.stringify(lf)); }
      await C.clear(a);
    }
    console.log(tag + ': ' + kinds.join(' | '));
    if (tag === 'desk') {
      // a conversation with a regular opens a stage too, and the street comes back as it was
      const r = await a.evaluate(async () => { const pc = window.__pc, n = pc.NPCS.find((x) => x.d === pc.W.did && !x.cat && x.x != null) || pc.NPCS.find((x) => !x.cat); const before = { x: pc.P.x, y: pc.P.y }; pc.npcTalk({ n, x: n.x != null ? n.x : pc.P.x + 1, y: n.y != null ? n.y : pc.P.y }); await new Promise((r) => setTimeout(r, 600)); const k = pc.SC.stageOn && pc.SC.stageOn.kind; const d = document.getElementById('dlg'); for (let i = 0; i < 40 && !d.hidden; i++) { const o = d.querySelector('.dlgOpts [data-k]:not([disabled])'); if (o) o.click(); else d.click(); await new Promise((r) => setTimeout(r, 150)); } await new Promise((r) => setTimeout(r, 500)); return { k, name: n.name, gone: !pc.SC.stageOn, same: Math.hypot(pc.P.x - before.x, pc.P.y - before.y) < .5 }; });
      console.log('talk: ' + JSON.stringify(r)); if (!r.k) fail.push('no stage for a conversation'); if (!r.gone) fail.push('the conversation stage stayed'); if (!r.same) fail.push('the street did not come back in the same state');
      // Scene view: Off
      await a.evaluate(() => { window.__pc.S.cfg.stage = 'off'; }); const t2 = await C.open(a); await a.waitForTimeout(800); if (await a.evaluate(() => !!window.__pc.SC.stageOn)) fail.push('Scene view Off still opened a stage'); await C.play(a); await a.evaluate(() => { window.__pc.S.cfg.stage = 'full'; });
    }
    await a.close();
  }
  console.log(fail.length ? 'ERRORS ' + fail.join(' | ') : 'no errors'); await b.close(); process.exit(fail.length ? 1 : 0);
})();

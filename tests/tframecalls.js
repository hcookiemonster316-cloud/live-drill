// rec 459: deterministic per-frame call budgets. GitHub's runners are too noisy for millisecond budgets, but counts are
// exact: in each scene (day street, night street, rain at night, a room) the same seeded frame is drawn 12 times with the
// city held still, and the 2D calls per frame are counted. Readbacks (getImageData), font changes and new gradients are
// zero once warm; sprite builds after warm-up are zero; drawImage, setTransform, save/restore and the draw list stay
// inside the reviewed budgets below. Raising a budget means a review: say why in the commit.
//   BUDGET=print node tests/tframecalls.js   prints the counts without failing
const { chromium } = require('playwright');
// reviewed 2026-12-18 at 1200x750, seed 7 (measured: day 348/15/2/167, night 258/21/3/143, rain 689/24/2/138, room 96/7/2/93)
const BUDGET = { day: { drawImage: 460, setTransform: 30, save: 6, list: 230 }, night: { drawImage: 340, setTransform: 35, save: 6, list: 200 }, rain: { drawImage: 900, setTransform: 40, save: 6, list: 200 }, room: { drawImage: 130, setTransform: 14, save: 6, list: 130 } };
const COUNT = ['drawImage', 'setTransform', 'save', 'restore', 'getImageData', 'createLinearGradient', 'createRadialGradient', 'createPattern', 'fillText'];
(async () => { const b = await chromium.launch(); const errs = []; const out = {};
  for (const [scene, shift] of [['day', 'day'], ['night', 'night'], ['rain', 'night'], ['room', 'day']]) {
    const a = await b.newPage({ viewport: { width: 1200, height: 750 } }); a.on('pageerror', (e) => errs.push(scene + ': ' + e.message));
    await a.goto('http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=7');
    await a.evaluate((sh) => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: sh, unit: 'patrol', xp: 3000, calls: 30, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 99 }, cfg: { quality: 'high', qMax: 'high', autoQ: false, drs: false, glpost: false, gpu: false } })), shift);
    await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.click('#mDone').catch(() => {});
    await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 60000 });
    await a.evaluate((sc) => { const pc = window.__pc; if (sc !== 'day' && sc !== 'room') { const h0 = pc.hourNow(); let d = (23 - h0) * 60; if (d < 0) d += 1440; pc.setClock(pc.clock + d); } try { pc.closeModal(); pc.dropCall(); } catch (e) {} pc.calm(true); const fx = pc.FX; fx.rain = sc === 'rain'; fx.storm = false; fx.fog = 0; if (sc !== 'rain') fx.drops = []; /* the weather is part of the scene, not of the dice */ if (sc === 'room') { const l = pc.W.lots.find((x) => x.door); pc.enterBuilding(l); } }, scene);
    await a.waitForTimeout(4000); await a.evaluate(() => { try { window.__pc.closeModal(); } catch (e) {} });
    const r = await a.evaluate((COUNT) => { const pc = window.__pc, P = CanvasRenderingContext2D.prototype, cv = document.getElementById('view'), main = cv.getContext('2d'), n = {}, orig = {}; let fonts = 0, on = false;
      pc.hold(true); let t = performance.now(); for (let i = 0; i < 30; i++) pc.drawFrame(t += 16, false); // warm: every sprite and stamp the frame needs is made
      COUNT.forEach((k) => { n[k] = 0; orig[k] = P[k]; P[k] = function () { if (on) n[k]++; return orig[k].apply(this, arguments); }; });
      const fd = Object.getOwnPropertyDescriptor(P, 'font'); Object.defineProperty(P, 'font', { get: fd.get, set(v) { if (on && this === main) fonts++; fd.set.call(this, v); }, configurable: true });
      { const fx = pc.FX; if (!fx.rain) { fx.storm = false; fx.fog = 0; fx.drops = []; } } const b0 = pc.SPRB; on = true; const F = 12; for (let i = 0; i < F; i++) pc.drawFrame(t, false); on = false; const builds = pc.SPRB - b0, list = pc.DLISTN;
      COUNT.forEach((k) => { P[k] = orig[k]; }); Object.defineProperty(P, 'font', fd); pc.hold(false);
      const per = {}; for (const k in n) per[k] = Math.round(n[k] / F); return { per, fonts: Math.round(fonts / F), builds, list }; }, COUNT);
    out[scene] = r; console.log(scene, JSON.stringify(r));
    if (process.env.BUDGET !== 'print') { const B = BUDGET[scene];
      if (r.per.getImageData) errs.push(scene + ': ' + r.per.getImageData + ' pixel readbacks a frame (budget 0)');
      if (r.per.createLinearGradient || r.per.createRadialGradient || r.per.createPattern) errs.push(scene + ': new gradients or patterns every frame (' + (r.per.createLinearGradient + r.per.createRadialGradient + r.per.createPattern) + '; budget 0: cache them as sprites)');
      if (r.fonts > 0) errs.push(scene + ': the street canvas changes its font ' + r.fonts + ' times a frame (budget 0)');
      if (r.builds > 0) errs.push(scene + ': ' + r.builds + ' sprite builds while nothing changed (budget 0)');
      if (r.per.save !== r.per.restore) errs.push(scene + ': save and restore unpaired (' + r.per.save + ' / ' + r.per.restore + ')');
      for (const k of ['drawImage', 'setTransform', 'save']) if (r.per[k] > B[k]) errs.push(scene + ': ' + r.per[k] + ' ' + k + ' calls a frame (budget ' + B[k] + ')');
      if (r.list > B.list) errs.push(scene + ': draw list ' + r.list + ' long (budget ' + B.list + ')'); }
    await a.close(); }
  console.log(errs.length ? errs : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();

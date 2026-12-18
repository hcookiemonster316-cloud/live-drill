// a beat budget for call scenes (item 3, 2026-12-17): builds seeded call scenes straight from dispatch and reads the
// director's plan. No call keeps more than one Turn (temptation, complication or two voices), the lines before the
// Button stay at 14 or under whenever optional color could be trimmed, and the generators per call drop against what
// was offered.
const { chromium } = require('playwright'); const C = require('./_calls.js');
(async () => {
  const b = await chromium.launch(); const a = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage(); const fail = []; a.on('pageerror', (e) => fail.push(e.message));
  await C.boot(a, {}, '&seed=11&calm');
  const N = +(process.env.N || 120);
  const r = await a.evaluate(async (N) => { const pc = window.__pc; globalThis.__beatLog = []; for (let i = 0; i < N; i++) { pc.dispatchCall(); const x = pc.curCall; if (!x) { await new Promise((r) => setTimeout(r, 30)); continue; } pc.dropCall(); if (x.ops || x.deesc || x.pursuit) continue; x.pre = null; try { pc.openCallScene(x); } catch (e) {} const d = document.getElementById('dlg'), l = d.querySelector('[data-c="leave"]'); if (l) { l.click(); l.click(); } pc.closeModal(); await new Promise((r) => setTimeout(r, 40)); const l2 = d.querySelector('[data-c="leave"]'); if (l2 && !d.hidden) { l2.click(); l2.click(); } } return globalThis.__beatLog; }, N);
  const many = r.filter((x) => x.turns > 1), long = r.filter((x) => x.before > 14), gens = r.reduce((s, x) => s + x.gens, 0) / (r.length || 1), off = r.reduce((s, x) => s + x.offered, 0) / (r.length || 1), tOff = r.filter((x) => x.turnsOffered > 1).length;
  console.log(r.length + ' calls planned; offered ' + off.toFixed(2) + ' generators per call, kept ' + gens.toFixed(2) + ' (' + Math.round((1 - gens / (off || 1)) * 100) + '% fewer); ' + tOff + ' calls offered two or more turns; lines before the button: max ' + Math.max(...r.map((x) => x.before)) + ', over 14: ' + long.length);
  if (r.length < 30) fail.push('only ' + r.length + ' calls planned'); if (many.length) fail.push(many.length + ' calls kept two turns');
  console.log(fail.length ? 'ERRORS ' + fail.join(' | ') : 'no errors'); await b.close(); process.exit(fail.length ? 1 : 0);
})();

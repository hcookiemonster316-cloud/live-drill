// the world's shape, top ten (PLANWORLD 1, 6, 21, 24, 40, 62, 64, 81, 95): the Light rides the view (while its story is on) and answers a tap;
// the full map shows the whole city with the district you're in lit; the shift has one peak and a readable arc; the
// academy day turns on screen; a district opening is a moment; a closed side case can earn a gate; the finale meets on
// the courthouse steps and drives past the corner where you started
const { chromium } = require('playwright');
const U = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=17';
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => { errs.push(e.message); console.log('pageerror stack:', String(e.stack || '').split('\n').slice(0, 4).join(' / ')); }); /* the stack names the module next time it flakes on CI */
  await a.goto(U); await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 2 }, xferOpen: 1 })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 });
  await a.waitForTimeout(1800); await a.evaluate(() => { window.__pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); });
  // 1: the Light (the compass rides the view while one of its stories is open, owner 2026-12-19: the case is the reason)
  await a.evaluate(() => { window.__pc.S.track = 'lighthouse'; window.__pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); }); await a.waitForTimeout(300);
  let lmk = false; for (let k = 0; k < 4 && !(await a.evaluate(() => (window.__pc.S.stat || {}).lighthouse)); k++) { await a.evaluate(() => { window.__pc.closeModal(); const d = document.getElementById('dlg'); if (!d.hidden) d.click(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); }); await a.waitForTimeout(400); lmk = await a.waitForSelector('.lmk:not([hidden])', { timeout: 3000 }).then(() => true, () => false); if (lmk) await a.click('.lmk', { timeout: 3000, force: true }).catch(() => {}); await a.waitForTimeout(150); } /* a talk or a card can come up between the look and the tap */
  await a.waitForTimeout(200); const cap = await a.evaluate(() => ((window.__pc.S.stat || {}).lighthouse ? 'Port Meridian Light' : ''));
  // 6: the city in the full map
  await a.evaluate(() => window.__pc.FMAP.open()); const city = await a.waitForSelector('.fmBox .fmCity polygon', { timeout: 5000 }).then(() => a.evaluate(() => document.querySelectorAll('.fmBox .fmCity polygon').length), () => 0); await a.evaluate(() => window.__pc.FMAP.close());
  // 21, 40: one peak, and the arc on the HUD
  const arc = await a.evaluate(async () => { const m = await import('/academy/shiftarc.js'); return { peaks: m.ARC.filter((p) => p === 'peak').length, svg: !!document.querySelector('#hArc circle') }; });
  // 24: the day turns
  await a.evaluate(() => window.__pc.CAL.advance()); const turn = await a.waitForSelector('.dayTurn', { timeout: 3000 }).then(() => true, () => false);
  // 62: a district opens
  await a.evaluate(() => window.__pc.cityOpens(1)); const open = await a.waitForSelector('.cityOpen.lit', { timeout: 3000 }).then(() => true, () => false); await a.screenshot({ path: 'tworld_open.png' });
  // 64: a gate for a closed side case
  const gate = await a.evaluate(async () => { const pc = window.__pc, S = pc.S, m = await import('/academy/world.js'), W3 = m.buildDistrict(3); let f = null; for (let y = 1; y < m.N - 1 && !f; y++) for (let x = 1; x < m.N - 1 && !f; x++) if (W3.at(x, y) === m.T.FENCE) f = { x: x + 2, y }; const best = f && pc.shortcutFind(W3, f); if (!best) return 'no gate'; S.shortcuts = { 3: [best] }; pc.shortcutsApply(W3); return W3.at(best[0], best[1]) === m.T.WALK && W3.walkable(best[0], best[1]) ? 1 : 'not opened'; });
  // 2, 10, 16: the district's landmark on the full map; 9: a vantage point lifts the fog
  await a.evaluate(() => window.__pc.FMAP.open()); await a.waitForSelector('.fmBox', { timeout: 5000 }); const lmk2 = await a.evaluate(async () => { const m = await import('/academy/landmark.js'); return !!m.landmarkOf(window.__pc.W); }); await a.evaluate(() => window.__pc.FMAP.close());
  for (let i = 0; i < 20 && await a.evaluate(() => window.__pc.busy().cut || !!document.querySelector('.tCard') || window.__pc.FMAP.on); i++) { await a.evaluate(() => { document.querySelectorAll('.tCard').forEach((x) => x.click()); if (window.__pc.FMAP.on) document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); }); await a.waitForTimeout(400); } /* a district's opening card (and the map it opens on) holds the street: close it as a player would */
  const vant = await a.evaluate(() => { const pc = window.__pc, l = pc.W.lots.find((x) => ['garage', 'tower', 'stadium', 'railyard'].includes(x.kind) && x.door); if (!l) return 'no tall place'; pc.t2force(true); pc.closeModal(); pc.P.x = l.door[0] + .5; pc.P.y = l.door[1] + .5; const s0 = pc.W.secrets[0]; delete pc.S.found[s0.id]; s0.x = l.door[0] + 5; s0.y = l.door[1] + 5; const v0 = (pc.S.stat || {}).vantSecret || 0; const p0 = pc.exPct(); pc.dropCall(); pc.S.vantSh = {}; if (!document.getElementById('dlg').hidden || pc.dbg().paused) { pc.closeModal(); pc.late.unpause(); } pc.vantageTick(); /* a call or a card that came up since (a know-how perk, a morale beat) holds the chip: clear it as a player would */ const chip = [...document.querySelectorAll('.ackChip')].find((c) => /Look out/.test(c.textContent)); if (!chip) return 'no chip'; (chip.querySelector('button') || chip).click(); return [p0, pc.exPct(), ((pc.S.stat || {}).vantSecret || 0) - v0]; });
  // 81, 95: the finale
  const fin = await a.evaluate(() => { const pc = window.__pc; pc.S.firstWhere = 'Palm Street'; pc.S.lastPhoto = { where: 'Central', t: 1 }; const e = pc.FIN.ending({ right: 18, n: 20 }); return e.html; });
  console.log(JSON.stringify({ lmk2, vant, lmk, cap, city, arc, turn, open, gate, fin: /courthouse steps/.test(fin) + ' ' + /Palm Street/.test(fin) }));
  if (!lmk || !/Port Meridian Light/.test(cap)) errs.push('the Light is not on screen or says nothing');
  if (city !== 5) errs.push('the city overview has ' + city + ' districts');
  if (arc.peaks !== 1 || !arc.svg) errs.push('the shift arc: ' + JSON.stringify(arc));
  if (!lmk2) errs.push('no landmark in this district');
  if (!Array.isArray(vant) || !(vant[1] > vant[0])) errs.push('the vantage point did not lift the fog: ' + JSON.stringify(vant));
  if (Array.isArray(vant) && vant[2] !== 1) errs.push('the high place did not point at the secret below it');
  if (!turn) errs.push('the academy day did not turn on screen');
  if (!open) errs.push('no moment when a district opens');
  if (typeof gate !== 'number' || gate < 1) errs.push('shortcut: ' + gate);
  if (!/courthouse steps/.test(fin) || !/Palm Street/.test(fin)) errs.push('the finale does not meet on the steps or pass the first corner');
  console.log(errs.length ? 'ERRORS ' + errs.join(' | ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();

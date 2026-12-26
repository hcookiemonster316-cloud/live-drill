// The turning points' own sets (arcsets.js, STORYARCS.md section 4): the trial's courtroom, a stakeout through binoculars,
// the dock and its bait shop, a rail crossing at night, the records annex, and the sagas' and fronts' own places (the
// depot clock, Palmetto Row's strip, Eastside Plaza's back row, the courthouse steps, Heron Point, Magnolia Terrace's lamp,
// Old Grove's gate, Bayfront Tower's dock). Each turning point that calls for one gets it
// (by its arc, then its place), the rest keep the set for their place. Checks the mapping, that every set paints with
// its one light brighter than its dark corner, and that a trial's turning point plays on the courtroom.
const { chromium } = require('playwright'); const url = require('url'), path = require('path');
const PORT = process.env.PORT || 8765, ROOT = process.env.ROOT_PATH || '';
(async () => { const errs = [], XS = await import(url.pathToFileURL(path.resolve(__dirname, '../academy/arcsets.js')).href);
  const WANT = [[{ id: 'arc4', at: 'Clerk of Court' }, 'courtroom'], [{ id: 'court:mh', at: 'Clerk of Court' }, 'courtroom'], [{ id: 'ta:staged5', at: 'Courthouse Newsstand' }, 'courtroom'], [{ id: 'detail', at: 'Magnolia Terrace' }, 'stakeout'],
    [{ id: 'ta:staged4', at: 'Big Rig Truck Stop' }, 'stakeout'], [{ id: 'saga:streetlight', at: 'Justice Plaza' }, 'lamp'], [{ id: 'ta:hour4', at: 'County Evidence Storage' }, 'annex'], [{ id: 'front3brk', at: 'Eastline Rail Yard' }, 'crossing'],
    [{ id: 'front2back', at: 'Hook, Line & Sinker' }, 'dock'], [{ id: 'sedan3', at: 'Eastside Plaza' }, 'backrow'], [{ id: 'front1lost', at: 'Eastside Plaza' }, 'backrow'], [{ id: 'front0brk', at: 'Downtown Urgent Care' }, 'strip'], [{ id: 'front4back', at: 'Gavel Green' }, 'steps'],
    [{ id: 'saga:badge214', at: 'Founders Park' }, 'clock'], [{ id: 'saga:blossomgate', at: 'Old Grove Farm' }, 'gate'], [{ id: 'saga:drowned', at: 'Bayou Senior Apartments' }, 'heron'], [{ id: 'saga:meridianstar', at: 'The Lunch Pail' }, 'crossing'],
    [{ id: 'saga:trail', at: 'Eastside Community Center' }, 'tower'], [{ id: 'cold:payroll', at: 'County Records Annex' }, 'annex'], [{ id: 'unit:k9', at: 'Patrol HQ' }, null], [{ id: 'x', at: 'State Attorney\'s Office' }, 'office'], [{ id: 'light', at: 'Port Meridian Light' }, null]];
  // every plate fits: a sign holds 14 letters (pixelsign.js), so no set's text is cut ("COUNTY COURTHO")
  { const src = require('fs').readFileSync(path.resolve(__dirname, '../academy/arcsets.js'), 'utf8'); for (const m of src.matchAll(/plate\(g, P, ([^\n]*?), \d+, \d+, \d/g)) for (const t of m[1].matchAll(/'([^']*)'/g)) if (t[1].length > 14) errs.push('a plate too long for its sign: ' + t[1]); }
  WANT.forEach(([o, k]) => { const got = XS.sceneFor(o); if (got !== k) errs.push(o.id + ' got ' + got + ', wanted ' + k); });
  const b = await chromium.launch(); const a = await (await b.newContext({ viewport: { width: 1100, height: 720 } })).newPage(); a.on('pageerror', (e) => errs.push('page: ' + e.message));
  await a.goto('http://localhost:' + PORT + '/' + ROOT + 'academy/?mock&skiptitle&seed=2&calm&cuts');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 1, unlocked: [0, 1, 2, 3, 4], shift: 'night', unit: 'patrol', xp: 9000, calls: 40, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, tutDone: 1, tale: 'sedan', story: { 0: 99, 1: 99, 2: 99, 3: 99, 4: 99 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {});
  await a.waitForFunction(() => window.__pc && window.__pc.SC && window.__pc.SC.XS, null, { timeout: 30000 });
  const lit = await a.evaluate(() => Object.keys(window.__pc.SC.XS.PAINT).map((k) => { const s = window.__pc.SC.setOf(k), g = s.c.getContext('2d'), px = (x, y) => { const d = g.getImageData(Math.max(0, Math.min(479, x)), Math.max(0, Math.min(269, y)), 1, 1).data; return d[0] + d[1] + d[2]; };
    return [k, s.kind, px(s.L.x, s.L.y + 6), Math.min(px(2, 2), px(477, 2), px(2, 267), px(477, 267))]; }));
  console.log('sets', JSON.stringify(lit));
  lit.forEach(([k, kind, hi, lo]) => { if (kind !== k) errs.push(k + ': painted as ' + kind); if (!(hi > lo + 60)) errs.push(k + ': its one light (' + hi + ') does not stand out from the dark (' + lo + ')'); });
  await a.waitForFunction(() => window.__pc.free, null, { timeout: 20000 }).catch(() => {});
  await a.evaluate(() => { const pc = window.__pc; window.__cxDone = 0; pc.SC.climax({ id: 'arc4', at: 'Clerk of Court', did: 4, kicker: 'TURNING POINT · THE TRIAL', title: 'Convicted', line: 'The jury comes back after two hours.', change: 'Lassiter goes upstate.', sign: ['CLERK OF COURT', 'CONVICTED'], loss: false }, () => { window.__cxDone = 1; }); });
  await a.waitForTimeout(2200); await a.screenshot({ path: 'tarcsets.png' });
  const st = await a.evaluate(() => { const c = [...document.querySelectorAll('canvas')].find((x) => x.width === 480 && x.height === 270 && x.offsetParent); if (!c) return null; const g = c.getContext('2d'), d = g.getImageData(0, 0, 480, 270).data; let warm = 0; for (let i = 0; i < d.length; i += 4 * 37) if (d[i] > d[i + 2] + 12) warm++; return { warm }; });
  console.log('played', JSON.stringify(st)); if (!st) errs.push('the turning point did not open its stage'); else if (st.warm < 200) errs.push('the trial\'s turning point is not on the courtroom\'s wood: ' + st.warm);
  // a tale arc's key stages play on a set: the stage's conversation opens on it; every other stage stays on the street
  await a.evaluate(() => window.__pc.SC.end && window.__pc.SC.end()); await a.waitForTimeout(600);
  const ks = await a.evaluate(async () => { const T = await import('/academy/tales4.js'), L = [['t_a', 'The board will hear you now.'], ['t_b', 'I signed twelve.'], ['narr', 'A page turns.']];
    const o = (id, n) => T.setFor({ id, st: [[4, 'Gavel Green', 'x'], [4, 'Clerk of Court', 'y']] }, n, L); const r = { fire4: o('fire4', 2), hour5: o('hour5', 1), staged5: o('staged5', 2), fire4one: o('fire4', 1), fire5: o('fire5', 2) };
    const pc = window.__pc; pc.dialogue([['t_a', 'The board will hear you now.'], ['t_b', 'I signed twelve.']], () => {}, { kicker: 'TEST', set: r.staged5 }); await new Promise((ok) => setTimeout(ok, 900));
    r.open = !!document.querySelector('.stage.k-courtroom'); return r; });
  console.log('stages', JSON.stringify(ks));
  // the trial's discovery is across the ADA's desk, and the detail's later stages at Alma's door in daylight (Arcs4's note)
  await a.evaluate(() => window.__pc.closeDialog && window.__pc.closeDialog()); await a.evaluate(() => { const m = document.querySelector('.stage'); if (m) m.remove(); });
  const ds = await a.evaluate(async () => { const pc = window.__pc, T = await import('/academy/trial.js'), P = await import('/academy/protect.js'), out = {}; const Hh = { S: { flags: { gaveTV: 1, n4ray: 1 }, facts: {} }, sayAs: (i, o) => pc.sayAs(i, o), dialogue: (l, d, o) => { out.last = o && o.set ? o.set.kind + (o.set.day ? ':day' : '') : null; } };
    T.runTrial(Hh, {}, 1, () => null, () => {}); out.trial = out.last; P.runStage(Object.assign({}, Hh, { S: { flags: {}, facts: {} } }), { r1: 1 }, 2, () => null, () => {}); out.d2 = out.last; out.qs = T.TRIAL_QS.length;
    const L = await import('/academy/learn.js'); out.found = T.TRIAL_QS.filter((w) => L.allFacts().some((f) => f.text.indexOf(w.at) === 0)).length; return out; });
  console.log('discovery', JSON.stringify(ds));
  if (ds.trial !== 'office:day') errs.push('the trial\'s discovery is not in the State Attorney\'s office: ' + ds.trial); if (ds.d2 !== 'lamp:day') errs.push('the detail\'s second visit is not at Alma\'s door: ' + ds.d2);
  if (ds.found !== ds.qs) errs.push('a trial question names a fact the book does not have (' + ds.found + ' of ' + ds.qs + ')');
  if (!ks.fire4 || ks.fire4.kind !== 'courtroom' || ks.fire4.who !== 't_a' || !(ks.fire4.extra[0] && ks.fire4.extra[0][0] === 't_b')) errs.push('Fire IV\'s hearing is not on the courtroom with its two speakers');
  if (!ks.hour5 || ks.hour5.kind !== 'steps' || !ks.hour5.day) errs.push('Two Witnesses\' morning on the steps has no set'); if (!ks.staged5 || ks.staged5.kind !== 'courtroom') errs.push('the clinic trial has no courtroom');
  if (ks.fire4one || ks.fire5) errs.push('a stage that is not a key moment got a set'); if (!ks.open) errs.push('a conversation with a set did not open its stage on it');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();

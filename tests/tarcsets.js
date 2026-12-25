// The turning points' own sets (arcsets.js, STORYARCS.md section 4): the trial's courtroom, a stakeout through binoculars,
// the dock and its bait shop, a rail crossing at night, the records annex. Each turning point that calls for one gets it
// (by its arc, then its place), the rest keep the set for their place. Checks the mapping, that every set paints with
// its one light brighter than its dark corner, and that a trial's turning point plays on the courtroom.
const { chromium } = require('playwright'); const url = require('url'), path = require('path');
const PORT = process.env.PORT || 8765, ROOT = process.env.ROOT_PATH || '';
(async () => { const errs = [], XS = await import(url.pathToFileURL(path.resolve(__dirname, '../academy/arcsets.js')).href);
  const WANT = [[{ id: 'arc4', at: 'Clerk of Court' }, 'courtroom'], [{ id: 'court:mh', at: 'Clerk of Court' }, 'courtroom'], [{ id: 'ta:staged5', at: 'Courthouse Newsstand' }, 'courtroom'], [{ id: 'detail', at: 'Magnolia Terrace' }, 'stakeout'],
    [{ id: 'ta:staged4', at: 'Big Rig Truck Stop' }, 'stakeout'], [{ id: 'saga:p213', at: 'County Records Annex' }, 'annex'], [{ id: 'ta:hour4', at: 'County Evidence Storage' }, 'annex'], [{ id: 'front3brk', at: 'Eastline Rail Yard' }, 'crossing'],
    [{ id: 'front2back', at: 'Hook, Line & Sinker' }, 'dock'], [{ id: 'sedan3', at: 'Rosa\'s Bodega' }, null], [{ id: 'saga:bell', at: 'Port Meridian Light' }, null]];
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
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();

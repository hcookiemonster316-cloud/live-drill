// the scene director (scene recs 482, 483, 149, 43/44, 97, 98, 100, 199, 331, 333, 459, 489, 2026-12-27): a scene written as
// data is checked against the cut-scene rules (one move a line, two cuts at most, nothing cuts under a choice, a turn
// and a cue sheet), then played: its transitions report through the one grammar stream, three people stand on their
// marks, the speed control and the log work (the log pauses the scene), the pacing director holds its beats while the
// scene is up, and a skipped scene leaves its line in the case file's album. Reduced motion turns moving transitions
// into a dissolve. A signature scene (the 1987 memo) plays once from the scene book. Screenshots: tscenedir_<w>x<h>.png beside the test or in $SHOTS.
const { chromium } = require('playwright'); const C = require('./_calls.js'); const path = require('path');
const OUT = (n) => (process.env.SHOTS ? process.env.SHOTS + '/' : path.join(__dirname, '/')) + n;
const SCENE = (id) => ({ id, kind: 'signature', scale: 'story', set: 'shop', at: 'Lupe\u2019s Diner', mood: 'hope', turn: 'the partner says thanks', hook: 'what comes next', cue: { start: 'hope', end: 'resolve' },
  cast: { '@you': { mark: 'L' }, partner: { mark: 'C' }, lupe: { mark: 'R' } },
  rows: [['', 'Lupe\u2019s Diner, 0300. Two cups on the table.', { tr: 'wipe' }], ['partner', 'Coffee never got better in this place.', { light: 'key', cam: 'push' }], ['lupe', 'Then stop ordering it.', { tr: 'static' }],
    ['@you', 'I\u2019ll have one anyway.', { react: true }], ['partner', 'Thanks for tonight.', { sil: 'pre', tr: 'gazette' }], ['lupe', 'Refill?', {}]] });
(async () => {
  const fail = [];
  // the rules, without a browser
  const D = await import(path.join(__dirname, '..', 'academy', 'scenedir.js'));
  const good = D.lint(SCENE('g')); if (!good.ok) fail.push('a good scene failed lint: ' + good.err.join('; '));
  const bad = D.lint({ id: 'b', rows: [['walsh', 'One.', { cam: ['push', 'pull'] }], ['walsh', 'Two.', { tr: 'spin' }], ['walsh', 'Three.', { choice: 1, tr: 'wipe' }], ['walsh', 'Four.', { tr: 'wipe', react: 1, insert: 'phone', cam: 'wide' }], ['walsh', 'Five.', { mark: 'Q' }]] });
  for (const [re, what] of [[/more than one camera move/, 'two moves on a line'], [/unknown transition spin/, 'an unknown transition'], [/cuts while choice/, 'a cut under a choice'], [/cuts [3-9] times/, 'three cuts on a line'], [/no turn/, 'no turn'], [/no cue sheet/, 'no cue sheet'], [/unknown mark Q/, 'an unknown mark']]) if (!bad.err.some((e) => re.test(e))) fail.push('lint missed ' + what);
  // every signature scene in the book passes the rules (scenebook.js)
  const BK = await import(path.join(__dirname, '..', 'academy', 'scenebook.js'));
  for (const [id, f] of Object.entries(BK.BOOK)) { const sc = f({ lines: [['narr', 'Maple Court, the morning after.'], ['ruth', 'They put him on the hood of a car.']] }, { hour: () => '0300 HRS' }); if (!sc) { fail.push(id + ' made no scene'); continue; } const L = D.lint(sc); if (!L.ok) fail.push(id + ': ' + L.err.join('; ')); if (sc.id !== id) fail.push(id + ' is filed as ' + sc.id); (sc.rows || []).forEach((r) => { const o = r[2] || {}; if (o.pic && !BK.PIC[o.pic]) fail.push(id + ' cuts to a picture nobody painted: ' + o.pic); }); }
  for (const n of Object.keys(D.TRANS)) if (typeof D.TRANS[n].draw !== 'function') fail.push('transition ' + n + ' has no draw');
  for (const k of [0, .3, .5, .8, 1]) for (const e of Object.keys(D.EASE)) { const v = D.EASE[e](k); if (!isFinite(v)) fail.push('ease ' + e + ' at ' + k); }
  if (D.EASE.inOut(0) !== 0 || Math.abs(D.EASE.inOut(1) - 1) > 1e-9) fail.push('inOut does not start at 0 and end at 1');

  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  for (const [w, h] of [[1280, 800], [390, 844]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: w < 900, isMobile: w < 900 }); const a = await ctx.newPage(); a.on('pageerror', (e) => fail.push(w + ': page error ' + e.message));
    await C.boot(a, { cfg: { rideWith: 'walsh' } }, '&seed=7&calm&cuts');
    await a.waitForFunction(() => window.__pc && window.__pc.SC && window.__pc.SC.dirLoad, null, { timeout: 10000 });
    const id = 'tsd' + w; await a.evaluate((sc) => { globalThis.__grammar = []; window.__gd = 0; window.__pc.SC.dirLoad().then((d) => d.play(sc, () => { window.__gd = 1; })); }, SCENE(id));
    await a.waitForSelector('.brief.sc .sdCtl', { timeout: 10000 }).catch(() => fail.push(w + ': no scene controls'));
    // three people on their marks, inside the frame on a phone too
    await a.waitForFunction(() => (globalThis.__grammar || []).some((e) => e[0] === 'tr:static'), null, { timeout: 20000 }).catch(() => fail.push(w + ': the static transition never played'));
    await a.screenshot({ path: OUT('tscenedir_' + w + 'x' + h + '.png') });
    const up = await a.evaluate(() => window.__pc.PACE && window.__pc.PACE.cineUp ? window.__pc.PACE.cineUp() : null); if (up === false) fail.push(w + ': pacing does not see the scene');
    // speed: one tap is 1.5x, remembered in Settings
    await a.click('.sdCtl .sdSpd'); const spd = await a.evaluate(() => [document.querySelector('.sdCtl .sdSpd').textContent, (window.__pc.S.cfg || {}).cineSpd]); if (spd[0] !== '1.5x' || spd[1] !== 1.5) fail.push(w + ': speed did not step to 1.5x (' + spd + ')');
    // the log pauses the scene on its line
    await a.click('.sdCtl .sdLogB'); await a.waitForSelector('.sdLog', { timeout: 3000 }).catch(() => fail.push(w + ': the log did not open'));
    const c1 = await a.evaluate(() => [document.querySelectorAll('.sdLog p').length, document.querySelector('.brief.sc .bfCap p').textContent]); await a.waitForTimeout(1800); const c2 = await a.evaluate(() => document.querySelector('.brief.sc .bfCap p').textContent);
    if (c1[0] < 2) fail.push(w + ': the log shows ' + c1[0] + ' lines'); if (c1[1] !== c2) fail.push(w + ': the scene kept playing under the log');
    if (w < 900) await a.screenshot({ path: OUT('tscenedir_log_' + w + 'x' + h + '.png') });
    await a.click('.sdCtl .sdLogB'); await a.click('.sdCtl .sdSpd'); await a.click('.sdCtl .sdSpd'); // back to 1x for the next scene
    if (w >= 900) { await a.waitForFunction(() => (globalThis.__grammar || []).some((e) => e[0] === 'tr:gazette'), null, { timeout: 25000 }).catch(() => fail.push('the gazette transition never played')); await a.waitForFunction(() => window.__gd, null, { timeout: 25000 }).catch(() => fail.push('the scene never ended')); }
    else { await a.click('.brief.sc .bfSkip'); await a.waitForFunction(() => window.__gd, null, { timeout: 5000 }).catch(() => fail.push(w + ': skip did not end the scene')); const al = await a.evaluate((k) => ((window.__pc.S.cutT || {})[k] || [])[2] || '', id); if (!al) fail.push(w + ': a skipped scene left no line in the album'); }
    // a signature scene from the book (scenebook.js) at its story beat: the memo at the Annex, with its own pictures and the iris into 1987
    if (w >= 900) { await a.evaluate(() => { globalThis.__grammar = []; window.__gs = 0; globalThis.__pcScene('sig:memo87', () => { window.__gs = 1; }); });
      await a.waitForFunction(() => (globalThis.__grammar || []).some((e) => e[0] === 'tr:iris'), null, { timeout: 30000 }).then(() => a.waitForTimeout(1900)).catch(() => fail.push('the memo scene never reached 1987'));
      await a.screenshot({ path: OUT('tscenedir_memo87_' + w + 'x' + h + '.png') }); await a.waitForFunction(() => window.__gs, null, { timeout: 25000 }).catch(() => fail.push('the memo scene never ended'));
      const again = await a.evaluate(() => new Promise((r) => globalThis.__pcScene('sig:memo87', (shown) => r(shown)))); if (again !== false) fail.push('a signature scene played twice');
      // the case file's gallery: the memo playable (marked New once), the rest locked; a tap plays it again
      const gal = await a.evaluate(() => [window.__pc.SC.dir.gallery(), window.__pc.SC.dir.gallery()]); if (!/data-sig="sig:memo87"/.test(gal[0]) || !/Not yet/.test(gal[0])) fail.push('the gallery does not show the memo as earned and the rest as locked'); if (!/New/.test(gal[0]) || /New/.test(gal[1])) fail.push('the gallery\'s New mark did not show once');
      await a.evaluate((h) => { const d = document.createElement('div'); d.id = 'galT'; d.innerHTML = h; document.body.appendChild(d); }, gal[1]); await a.waitForTimeout(900); const tapped = await a.evaluate(() => { const b = document.querySelector('#galT [data-sig="sig:memo87"]'); if (b) b.click(); return !!b; }); if (!tapped) fail.push('no gallery button to tap');
      await a.waitForSelector('.brief.sc', { timeout: 8000 }).then(() => a.click('.brief.sc .bfSkip')).catch(() => fail.push('the gallery did not play the scene again')); await a.evaluate(() => document.getElementById('galT').remove()); }
    const tr = await a.evaluate(() => [...new Set((globalThis.__grammar || []).map((e) => e[0]).filter((k) => /^tr:/.test(k)))]); console.log(w + 'x' + h + ' transitions: ' + tr.join(', '));
    // reduced motion: moving transitions become a dissolve
    const rm = await a.evaluate(() => { const S = window.__pc.S; const was = S.cfg.motion; S.cfg.motion = false; const d = window.__pc.SC.dir, r = [d.trOf('wipe') === d.TRANS.dissolve, d.trOf('static') === d.TRANS.static]; S.cfg.motion = was; return r; });
    if (!rm[0] || !rm[1]) fail.push(w + ': reduced motion did not swap the wipe for a dissolve (or swapped the static)');
    await ctx.close();
  }
  await b.close(); console.log(fail.length ? 'ERRORS ' + fail.join(' | ') : 'no errors'); process.exit(fail.length ? 1 : 0);
})();

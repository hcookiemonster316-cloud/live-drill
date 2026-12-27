// Season people hand out the season in person (seasonface.js, journey 95). No browser for the rules: every season's
// person has a look and in-person lines for the beats they are in (never a beat they play over the radio), each line
// says where they wait; the real seasons.js tick hands its beat to the person instead of the radio word, the beat opens
// with their lines when you stop, and after three shifts driven past the word comes the old way. Then the game (&sface):
// the holiday person stands by the station door with a cue, stopping plays their lines then the season's scene.
const url = require('url'), path = require('path'), fs = require('fs'), SHOTS = process.env.SHOTS || path.join(__dirname, 'out'); fs.mkdirSync(SHOTS, { recursive: true });
const mod = (f) => import(url.pathToFileURL(path.resolve(__dirname, '../academy/' + f)).href);
(async () => { const errs = [];
  const SE = await mod('seasons.js'), SF = await mod('seasonface.js'), data = fs.readFileSync(path.resolve(__dirname, '../academy/data.js'), 'utf8');
  SE.SEASONS.forEach((c) => { const F = SF.FACE[c.id]; if (!F) { errs.push(c.id + ' has no face'); return; } if (!F.look || !F.look.shirt) errs.push(c.id + ' has no look');
    const ks = Object.keys(F.b); if (ks.length < 2) errs.push(c.id + ': the person opens fewer than two beats');
    ks.forEach((i) => { const B = c.beats[i], L0 = F.b[i]; if (!B) { errs.push(c.id + ':' + i + ' is not a beat'); return; }
      if (B.some((l) => Array.isArray(l) && l[0] === 'WHO' && /over the radio/.test(typeof l[1] === 'string' ? l[1] : '')) && !L0.every((l) => l[0] === 'narr')) errs.push(c.id + ':' + i + ' is a radio beat, not in person');
      if (!/\{at\}/.test(L0[0][1]) || L0[0][0] !== 'narr') errs.push(c.id + ':' + i + ' does not open on where they wait');
      L0.forEach((l) => { if (/\b(he|she|him|her|his|hers)\b/i.test(l[1])) errs.push(c.id + ':' + i + ' guesses a pronoun: ' + l[1]); if (l[1].length > 170) errs.push(c.id + ':' + i + ' line too long'); }); });
    F.home.forEach((h) => { if (data.indexOf("'" + h + "'") < 0) errs.push(c.id + ' home ' + h + ' is not a place'); }); });
  if (/Math\.random/.test(fs.readFileSync(path.resolve(__dirname, '../academy/seasonface.js'), 'utf8'))) errs.push('seasonface.js picks at random');
  const all = []; SE.SEASONS.forEach((c) => Object.values(SF.FACE[c.id].b).forEach((L0) => L0.forEach((l) => all.push(l[1])))); if (new Set(all).size !== all.length) errs.push('a line is used twice');
  // the rules, on fake hosts: the real seasons.js tick with the real face
  { const S = { stat: { shifts: 5 }, sea: {} }, dlg = [], beats = [], peds = [], cues = []; const lots = [{ name: 'Substation', door: [10, 10] }, { name: 'Gas & Go', door: [20, 4] }]; const W = { did: 1, lots };
    globalThis.__pc = { peds };
    const C = { list: cues, add: (o) => { cues.push(o); return o; }, drop: (o) => { const i = cues.indexOf(o); if (i >= 0) cues.splice(i, 1); } };
    const Hs = { S, L: { allFacts: () => [], factQ: () => null }, date: () => new Date(new Date().getFullYear(), 11, 27), free: () => true, shiftCalls: () => 3, onStreetFor: () => 9e5, saveS: () => {}, dialogue: (ls, cb, o) => { dlg.push([ls, o]); cb(); }, stat: () => {}, sayAs: (id) => id, partner: () => null, award: () => {}, banner: () => {} };
    const SEA = SE.installSeasons(Hs), X = SF.installSeasonFace({ S, W: () => W, cues: () => C, spawn: (x, y) => { const e = { x, y }; peds.push(e); return e; }, unspawn: (e) => peds.splice(peds.indexOf(e), 1), sayAs: (id) => id, stat: () => {}, saveS: () => {}, buzz: () => {} }, { OTHER: /^lure$/ });
    const yr = new Date().getFullYear(), r = () => S.sea['holiday' + yr];
    SEA.tick(true); if (!r() || r().beat !== 1) errs.push('rules: the first beat (the partner, not the person) did not play the old way');
    r().calls = 9; r().last = 0; dlg.length = 0; SEA.tick(); if (dlg.length) errs.push('rules: the person\'s beat played over the radio'); const c0 = X.cur(); if (!c0 || c0.at !== 'the Substation') errs.push('rules: the person is not waiting at the Substation: ' + (c0 && c0.at));
    if (cues.length !== 1 || cues[0].label !== 'Talk: Benny Tran') errs.push('rules: no cue for the person: ' + JSON.stringify(cues.map((x) => x.label)));
    SEA.tick(); if (cues.length !== 1 || peds.length !== 1) errs.push('rules: the person was placed twice');
    cues[0].act(); const f0 = (dlg[0] || [])[1] || {}; if (!f0.focus || Math.abs(f0.focus[0] - 11.6) > .01) errs.push('rules: the camera does not look at the person: ' + JSON.stringify(f0.focus)); const ls = (dlg[0] || [[]])[0]; if (!ls.length || ls[0][0] !== 'narr' || !/Benny Tran.*the Substation/.test(ls[0][1]) || ls[1][0] !== 'mallchief') errs.push('rules: the beat did not open on their lines: ' + JSON.stringify(ls.slice(0, 2)));
    if (!ls.some((l) => /corporate wants a plan/.test(l[1] || ''))) errs.push('rules: the season\'s scene did not follow their lines');
    if (r().beat !== 2) errs.push('rules: the beat did not advance'); X.tick(); if (X.cur() || peds.length) errs.push('rules: the person stayed after the beat');
    // driven past on three shifts: the word on the radio
    r().last = 0; dlg.length = 0; cues.length = 0; for (let k = 0; k < 3; k++) { S.stat.shifts++; X.clear(); SEA.tick(); } if (dlg.length) errs.push('rules: a beat played while the person waited');
    S.stat.shifts++; X.clear(); SEA.tick(); const l2 = (dlg[0] || [[]])[0]; if (dlg.length !== 1 || l2.some((l) => /by the door of/.test(l[1] || ''))) errs.push('rules: after three shifts passed the beat did not come the old way');
    // another story door's cue up: near their door (or just up) the person waits; far away and left up for minutes, not
    { const S2 = { stat: { shifts: 5 }, sea: { ['holiday' + yr]: { beat: 1, calls: 9, pick: null, last: 0 } } }; peds.length = 0; cues.length = 0;
      const X2 = SF.installSeasonFace({ S: S2, W: () => W, cues: () => C, spawn: (x, y) => { const e = { x, y }; peds.push(e); return e; }, unspawn: (e) => peds.splice(peds.indexOf(e), 1), sayAs: (id) => id, stat: () => {}, saveS: () => {}, buzz: () => {} }, { OTHER: /^lure$/ });
      const c = SE.SEASONS.find((x) => x.id === 'holiday'), rr = S2.sea['holiday' + yr];
      cues.push({ id: 'lure', x: 14, y: 12, born: Date.now() - 9e5 }); X2.claim(c, rr, () => {}); if (X2.cur()) errs.push('rules: the person stood beside another door\'s cue');
      cues[0].x = 80; cues[0].born = Date.now(); X2.claim(c, rr, () => {}); if (X2.cur()) errs.push('rules: the person stood while another cue was fresh');
      if ((S2.j15.sf['holiday' + yr + ':1'] || []).length) errs.push('rules: a shift held back counted as one they stood');
      cues[0].born = Date.now() - 9e5; X2.claim(c, rr, () => {}); if (!X2.cur()) errs.push('rules: a stale cue far away still held the person back');
      X2.clear(); cues.length = 0; cues.push({ id: 'lure', x: 12, y: 12, born: 0 }); for (let k = 0; k < 4; k++) { S2.stat.shifts++; X2.clear(); } let rad = 0; for (let k = 0; k < 4; k++) { S2.stat.shifts++; if (!X2.claim(c, rr, () => {})) rad++; } if (!rad) errs.push('rules: held back four shifts, the beat never went to the radio'); }
    delete globalThis.__pc; }
  if (process.env.NOBROWSER) { console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0); }
  const { chromium } = require('playwright'), PORT = process.env.PORT || 8765, b = await chromium.launch();
  const yr = new Date().getFullYear(), sid = SE.chapterOn(new Date()).id, face = SE.SEASONS.find((c) => c.id === sid), bi = +Object.keys(SF.FACE[sid].b).slice(-1)[0];
  const save = { cs: '1-Adam-7', home: 1, unlocked: [0, 1], shift: 'day', unit: 'patrol', xp: 900, calls: 30, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 3, 1: 3 }, stat: { shifts: 6, d1shifts: 2 }, sea: { [sid + yr]: { beat: bi, calls: 9, pick: null, last: 0 } }, cfg: { callCine: false, text: 'instant', dlgAuto: 'tap' } };
  for (const [vw, vh, tag] of (process.env.ONE ? [[1280, 800, 'desk']] : [[1280, 800, 'desk'], [400, 860, 'phone']])) {
    const a = await b.newPage({ viewport: { width: vw, height: vh } }); a.on('pageerror', (e) => errs.push(tag + ': ' + e.message));
    await a.goto('http://localhost:' + PORT + '/academy/?mock&skiptitle&calm&seed=7&sface'); await a.evaluate((s) => localStorage.setItem('patrolcity:v1', JSON.stringify(s)), save);
    await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.click('#mDone', { timeout: 3000 }).catch(() => {});
    let up = null; for (let i = 0; i < 90 && !up; i++) { up = await a.evaluate(async () => { const M = await import('./hooks2.js'), pc = window.__pc; if (!pc || !pc.W) return null; pc.holdCalls(9999); if (pc.curCall) pc.dropCall(); const F = M.LIVE && M.LIVE.sface && M.LIVE.sface(); if (!F) return null; M.CHAINS.forEach((ch) => { if (!M.LIVE.st(ch).n) M.LIVE.st(ch).end = 'good'; }); const C = F.cues(); if (C) C.list.filter((c) => c.id !== 'season').forEach((c) => C.drop(c)); /* the save's other doors, not under test */
      if (!F.cur()) { const SE = await import('./seasons.js'), c = SE.chapterOn(new Date()), r = pc.S.sea[c.id + new Date().getFullYear()]; F.claim(c, r, () => pc.SEA.tick(true)); } const c = F.cur(); return c ? c.at : null; }); if (!up) await a.waitForTimeout(500); }
    if (!up) { errs.push(tag + ': the season person was not placed'); await a.close(); continue; }
    await a.evaluate(async () => { const M = await import('./hooks2.js'), pc = window.__pc, c = M.LIVE.sface().cur(); pc.closeModal(); pc.P.x = c.e.x - 3.2; pc.P.y = c.e.y + 2.2; if (pc.P.inCar !== undefined) pc.P.inCar = false; });
    await a.waitForTimeout(1600); await a.screenshot({ path: SHOTS + '/j18_seasonface_' + tag + '.png' });
    let st = false; for (let i = 0; i < 30 && !st; i++) { st = await a.evaluate(async () => { const M = await import('./hooks2.js'), pc = window.__pc; pc.closeModal(); document.querySelectorAll('.tCard').forEach((e) => e.click()); const d = document.getElementById('dlg'); if (!d.hidden) { d.click(); return false; } return M.LIVE.sface().stop(); }); if (!st) await a.waitForTimeout(500); }
    if (!st) errs.push(tag + ': stopping did not start the beat');
    const seen = []; for (let i = 0; i < 24; i++) { await a.waitForTimeout(350); const t = await a.evaluate(() => { const d = document.getElementById('dlg'); if (d.hidden) return null; const bs = [...d.querySelectorAll('.dlgOpts [data-k]')]; return bs.length ? 'CHOICE ' + bs.map((x) => x.textContent).join(' | ') : d.innerText.replace(/\s+/g, ' ').slice(0, 140); }); if (!t) break; if (seen[seen.length - 1] !== t) seen.push(t);
      if (i === 1) await a.screenshot({ path: SHOTS + '/j18_seasonfacetalk_' + tag + '.png' }); if (/^CHOICE/.test(t)) await a.evaluate(() => document.querySelector('#dlg .dlgOpts [data-k]').click()); else await a.evaluate(() => document.getElementById('dlg').click()); }
    console.log(tag, seen.join(' / ').slice(0, 400)); if (!seen.some((t) => t.indexOf(face.who[1].name) >= 0)) errs.push(tag + ': the person\'s lines did not play');
    const after = await a.evaluate(async () => { const M = await import('./hooks2.js'), pc = window.__pc, SE = await import('./seasons.js'), c = SE.chapterOn(new Date()); await new Promise((r) => setTimeout(r, 4500)); return { beat: pc.S.sea[c.id + new Date().getFullYear()].beat, cur: !!M.LIVE.sface().cur() }; });
    console.log(tag, JSON.stringify(after)); if (after.beat !== bi + 1) errs.push(tag + ': the beat did not advance'); if (after.cur) errs.push(tag + ': the person still stands after the beat');
    await a.close(); }
  await b.close(); console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0); })();

// Lures you can see from the road (lures.js + luredata.js, journey 72), hooks that are not what they look like (89) and
// names that keep turning up in the case file (names.js, 78). No browser for the rules: five lures, one a district, each
// a street beat and an inside beat with four answers of similar length (two good), hooks that pay; two of five are
// misunderstandings (rare enough not to assume); every place is a fixed place in its district. Names: three mentions on
// three shifts, one at a time, into the case file; then the file's glow and the pin; the pin opens the case.
// Then the game (&lures, &names): the smoke behind Iron Will is drawn with its cue, stopping plays the street beat, the
// inside beat's door follows the same shift; the case file glows on a searched name and pinning opens its door.
const url = require('url'), path = require('path'), fs = require('fs'), SHOTS = process.env.SHOTS || path.join(__dirname, 'out'); fs.mkdirSync(SHOTS, { recursive: true });
const mod = (f) => import(url.pathToFileURL(path.resolve(__dirname, '../academy/' + f)).href);
(async () => { const errs = [];
  const LD = await mod('luredata.js'), NM = await mod('names.js'), data = fs.readFileSync(path.resolve(__dirname, '../academy/data.js'), 'utf8');
  const fixed = (d, name) => { const i = data.indexOf('{ id: ' + d + ', name:'), j = d < 4 ? data.indexOf('{ id: ' + (d + 1) + ', name:') : data.length; return data.slice(i, j).indexOf("'" + name.replace(/'/g, "\\'") + "'") >= 0 || data.slice(i, j).indexOf('"' + name + '"') >= 0; };
  const chk = (id, B, n) => { const o = B.opts({ c: [] }); if (o.length !== 4) errs.push(id + ':' + n + ' has ' + o.length + ' answers');
    const g = o.filter((x) => x[1] === 'good').length; if (g !== 2) errs.push(id + ':' + n + ' has ' + g + ' good answers');
    const ls = o.map((x) => x[0].length), lo = Math.min(...ls), hi = Math.max(...ls); if (hi > lo * 1.45) errs.push(id + ':' + n + ' answers differ in length ' + lo + '-' + hi);
    o.forEach((x) => { if (x[4] && x[1] !== 'slip') errs.push(id + ':' + n + ' a file entry on a non-slip answer'); if (/^(Ask|Tell|Suggest|Offer)\b/.test(x[0])) errs.push(id + ': an answer starts with ' + x[0].split(' ')[0]); });
    if (B.hq) { ['good'].forEach((k) => { if (!B.hq.q[k]) errs.push(id + ':' + n + ' hook has no ' + k + ' question'); }); for (let k = 0; k < 4; k++) if (typeof B.hq.a({ k }) !== 'string') errs.push(id + ':' + n + ' hook answer ' + k + ' missing'); if (!B.hq.up) errs.push(id + ':' + n + ' hook has no pick-up'); } };
  const L = LD.LURES, DAY = L.filter((x) => !x.night), NIGHT = L.filter((x) => x.night); if (DAY.length !== 5 || new Set(DAY.map((x) => x.d)).size !== 5) errs.push('not one lure a district'); if (NIGHT.length !== 5 || new Set(NIGHT.map((x) => x.d)).size !== 5) errs.push('not one night lure a district (journey 90)');
  L.forEach((ch) => { if (ch.beats.length !== 2 || !ch.beats[0].street || ch.beats[1].street) errs.push(ch.id + ' is not a street beat then an inside beat');
    if (!fixed(ch.d, ch.at0)) errs.push(ch.id + ' stands at ' + ch.at0 + ', not a fixed place in its district'); if (!fixed(ch.d, ch.beats[1].at)) errs.push(ch.id + ' goes inside ' + ch.beats[1].at + ', not a fixed place');
    ch.beats.forEach((B, n) => chk(ch.id, B, n)); if (!ch.beats[1].hq) errs.push(ch.id + ' inside beat opens no hook'); if (!ch.beats[1].when) errs.push(ch.id + ' inside beat ignores the street');
    if (!LD.PASSED[ch.id]) errs.push(ch.id + ' has no line for driving past'); if (!ch.tag || !ch.art) errs.push(ch.id + ' has nothing to see');
    if (!ch.beats[0].start({ shift: 'night', stat: { ['d' + ch.d + 'shifts']: 1 } }) || ch.beats[0].start({ shift: 'night', stat: {} })) errs.push(ch.id + ' does not wait for your second shift in the district'); if (ch.night && ch.beats[0].start({ shift: 'day', stat: { ['d' + ch.d + 'shifts']: 1 } })) errs.push(ch.id + ' shows by day');
    ch.beats[0].opts({ c: [] }).forEach((o) => { const r = { c: [{ g: o[1] }] }; if (ch.beats[1].when(r) !== (o[1] !== 'slip')) errs.push(ch.id + ' inside beat follows the street wrong'); }); });
  const mu = L.filter((x) => x.mu); if (mu.length < 1 || mu.length > 3 || mu.some((x) => !LD.MU[x.id])) errs.push('misunderstandings: ' + mu.length + ' of ' + L.length + ' (want one to three, each with its line)');
  // names: data
  NM.THREADS.forEach((t) => { if (t.log.length !== 3 || t.log.some((x) => x.indexOf('{p}') < 0 || x.indexOf(t.name) < 0)) errs.push(t.id + ' log lines'); if (!NM.NAMES.find((c) => c.id === t.id)) errs.push(t.id + ' has no case'); });
  NM.NAMES.forEach((ch) => ch.beats.forEach((B, n) => chk(ch.id, B, n)));
  for (let d = 0; d < 5; d++) ['Night Owl Diner', 'Sunrise Café', 'Pelican Diner', 'The Lunch Pail', 'The Gavel Grill'].slice(d, d + 1).forEach((p) => { if (!fixed(d, p)) errs.push(p + ' not fixed in ' + d); });
  NM.PLACES.forEach((L0, d) => L0.forEach((p) => { if (!fixed(d, p)) errs.push('names: ' + p + ' is not a fixed place in ' + d); }));
  // names: the rules, on a fake host
  { globalThis.location = { search: '' }; const radio = [], notes = [], beats = [], jots = []; const W = { did: 2 }; const S = { stat: { shifts: 2 } };
    const H = { S, W: () => W, idle: () => true, quiet: () => true, radio: (w, t) => radio.push(t), disp: () => ({ label: 'Dispatch' }), note: (t) => notes.push(t), stat: (k) => { S.stat[k] = (S.stat[k] || 0) + 1; }, saveS: () => {}, beat: (f) => beats.push(f), jot: (t) => jots.push(t), award: () => {}, buzz: () => {} };
    const X = NM.installNames(H, {}), now0 = Date.now; let tt = 0; const play = () => { tt += 100e3; Date.now = () => now0() + tt; X.tick(); while (beats.length) beats.shift()(); Date.now = now0; };
    play(); play(); const h = () => (X.state().nm.nm0 || []); if (h().length !== 1) errs.push('names: the first mention did not play once: ' + JSON.stringify(h()));
    S.stat.shifts++; play(); S.stat.shifts++; play(); if (h().length !== 3) errs.push('names: three mentions over three shifts: ' + JSON.stringify(h()));
    if (!radio.every((t) => /^Riverside units, /.test(t) && /Odette Crane/.test(t))) errs.push('names: mentions not on the air for the district: ' + radio.join(' | '));
    if (notes.length !== 3 || !notes.every((t) => /^Radio log: /.test(t))) errs.push('names: the mentions did not reach the case file');
    S.stat.shifts++; play(); if ((X.state().nm.nm1 || []).length) errs.push('names: a second name started while the first dangles');
    if (X.dangling().length !== 1) errs.push('names: Odette Crane does not dangle');
    const ch = NM.NAMES[0]; if (ch.beats[0].start(S)) errs.push('names: the case opened before the pin');
    if (!X.pin('nm0')) errs.push('names: the pin failed'); if (!ch.beats[0].start(S)) errs.push('names: the pin did not open the case'); if (!/Pelican Diner/.test(jots.join(' '))) errs.push('names: the pin does not say where: ' + jots.join(' | '));
    S.stat.shifts++; play(); if ((X.state().nm.nm1 || []).length !== 1) errs.push('names: the second name did not start after the pin');
    for (let k = 0; k < 12; k++) { S.stat.shifts++; play(); } if (new Set(radio).size !== radio.length) errs.push('names: a mention came back word for word over twelve shifts (repetition rule)'); if (radio.length !== 6) errs.push('names: ' + radio.length + ' mentions over the run, want each line once');
    ['lures.js', 'luredata.js', 'names.js'].forEach((f) => { if (/Math\.random/.test(fs.readFileSync(path.resolve(__dirname, '../academy/' + f), 'utf8'))) errs.push(f + ' picks at random (the repetition rule: each lure and name plays once, in order)'); });
    console.log('names', radio.map((t) => t.slice(0, 70)).join(' | ')); delete globalThis.location; }
  if (process.env.NOBROWSER) { console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0); }
  const { chromium } = require('playwright'), PORT = process.env.PORT || 8765, b = await chromium.launch();
  const save = (o) => Object.assign({ cs: '1-Adam-7', home: 1, unlocked: [0, 1], shift: 'day', unit: 'patrol', xp: 900, calls: 30, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 3, 1: 3 }, j13s: { g: 1, ok: {} }, cfg: { callCine: false, text: 'instant', dlgAuto: 'tap' } }, o);
  async function boot(a, s, q) { await a.goto('http://localhost:' + PORT + '/academy/?mock&skiptitle&calm&seed=7' + q); await a.evaluate((s) => localStorage.setItem('patrolcity:v1', JSON.stringify(s)), s);
    await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.click('#mDone', { timeout: 3000 }).catch(() => {}); }
  async function talk(a, tag, shot) { const seen = []; for (let i = 0; i < 24; i++) { await a.waitForTimeout(350); const t = await a.evaluate(() => { document.querySelectorAll('.tCard').forEach((e) => e.click()); /* a chapter title from the save's story, not under test */ const d = document.getElementById('dlg'); if (d.hidden) return null; const bs = [...d.querySelectorAll('.dlgOpts [data-k]')]; return (bs.length ? 'CHOICE ' + bs.map((x) => x.textContent).join(' | ') : d.innerText.replace(/\s+/g, ' ').slice(0, 120)); }); if (!t) break; if (seen[seen.length - 1] !== t) seen.push(t);
      if (/^CHOICE/.test(t)) { if (shot) await a.screenshot({ path: SHOTS + '/' + shot + '_' + tag + '.png' }); await a.evaluate(() => document.querySelector('#dlg .dlgOpts [data-k]').click()); continue; } await a.evaluate(() => document.getElementById('dlg').click()); } return seen; }
  for (const [vw, vh, tag] of (process.env.ONE ? [[1280, 800, 'desk']] : [[1280, 800, 'desk'], [400, 860, 'phone']])) {
    // the smoke behind Iron Will, from the road
    { const a = await b.newPage({ viewport: { width: vw, height: vh } }); a.on('pageerror', (e) => errs.push(tag + ' lure: ' + e.message));
      await boot(a, save({ stat: { shifts: 6, d1shifts: 2 }, j12: { ch: {} } }), '&lures');
      let up = null; for (let i = 0; i < 90 && !up; i++) { up = await a.evaluate(async () => { const M = await import('./hooks2.js'), pc = window.__pc; pc.holdCalls(9999); if (pc.curCall) pc.dropCall(); const LU = M.LIVE && M.LIVE.lures && M.LIVE.lures(); if (!LU) return null; if (!LU.cur()) { const ch = LU.LURES.find((x) => x.d === 1); LU.place(ch); } const c = LU.cur(); return c ? c.ch.id : null; }); if (!up) await a.waitForTimeout(500); }
      if (up !== 'lu1') errs.push(tag + ': the Eastside lure was not placed: ' + up);
      const pos = await a.evaluate(async () => { const M = await import('./hooks2.js'), pc = window.__pc, c = M.LIVE.lures().cur(); pc.P.x = c.e.x - 3.2; pc.P.y = c.e.y + 2.2; if (pc.P.inCar !== undefined) pc.P.inCar = false; return { e: [c.e.x, c.e.y], cue: !!(c.cue && c.cue.art), tag: c.cue.tag }; });
      if (!pos.cue) errs.push(tag + ': the smoke has no art on its cue'); await a.waitForTimeout(1600); await a.screenshot({ path: SHOTS + '/j17_lure_' + tag + '.png' });
      let st = false; for (let i = 0; i < 30 && !st; i++) { st = await a.evaluate(async () => { const M = await import('./hooks2.js'), pc = window.__pc; pc.closeModal(); document.querySelectorAll('.tCard').forEach((e) => e.click()); const d = document.getElementById('dlg'); if (!d.hidden) { d.click(); return false; } return M.LIVE.lures().stop(); }); if (!st) await a.waitForTimeout(500); } /* whatever the save's story had up first is let go */ if (!st) errs.push(tag + ': stopping did not start the street beat');
      const seen = await talk(a, tag, 'j17_lurechoice'); console.log(tag, 'street:', seen.join(' / ').slice(0, 300));
      if (!seen.some((t) => /pork|drum|smoke/i.test(t))) errs.push(tag + ': the street beat did not play');
      const after = await a.evaluate(async () => { const M = await import('./hooks2.js'), pc = window.__pc, C = (await import('./luredata.js')).LURES[1]; await new Promise((r) => setTimeout(r, 2500)); const r = M.LIVE.st(C), x = M.LIVE.ready(pc.W); return { n: r.n, g: (r.c[0] || {}).g, mu: r.mu, ready: x ? x[0].id + ':' + x[1].at : null, cur: !!M.LIVE.lures().cur() }; });
      console.log(tag, JSON.stringify(after)); if (after.n !== 1 || after.g !== 'good') errs.push(tag + ': the street answer was not kept'); if (after.ready !== 'lu1:Iron Will Boxing Gym') errs.push(tag + ': the inside beat is not ready the same shift: ' + after.ready); if (after.cur) errs.push(tag + ': the lure still stands after the street beat'); if (!after.mu) errs.push(tag + ': the misunderstanding was not marked');
      const sc = await a.evaluate(async () => { const M = await import('./hooks2.js'), pc = window.__pc, C = (await import('./luredata.js')).LURES[1]; pc.closeModal(); const l = pc.W.lots.find((x) => x.name === 'Iron Will Boxing Gym' && x.door); await new Promise((ok) => { pc.enterBuilding(l); setTimeout(ok, 1500); }); M.LIVE.scene(C, [pc.P.x, pc.P.y], l.name); return !!pc.inside; });
      if (!sc) errs.push(tag + ': not inside Iron Will'); const in2 = await talk(a, tag, 'j17_lureinside'); console.log(tag, 'inside:', in2.join(' / ').slice(0, 300)); if (!in2.some((t) => /Dario/.test(t))) errs.push(tag + ': the inside beat did not play');
      await a.close(); }
    // after two on a night shift: the girl at the truck stop cabs (journey 90)
    { const a = await b.newPage({ viewport: { width: vw, height: vh } }); a.on('pageerror', (e) => errs.push(tag + ' night: ' + e.message));
      await boot(a, save({ home: 3, unlocked: [0, 1, 3], shift: 'night', stat: { shifts: 6, d3shifts: 2 }, j12: { ch: {} } }), '&lures');
      let up = null; for (let i = 0; i < 90 && !up; i++) { up = await a.evaluate(async () => { const M = await import('./hooks2.js'), pc = window.__pc; pc.holdCalls(9999); if (pc.curCall) pc.dropCall(); const LU = M.LIVE && M.LIVE.lures && M.LIVE.lures(); if (!LU) return null; pc.hourNow = () => 1.5; LU.tick(); const c0 = LU.cur(); if (c0 && c0.ch.night) return 'early:' + c0.ch.id; pc.hourNow = () => 3; LU.clear(); const ch = LU.LURES.find((x) => x.id === 'ln3'); if (!M.LIVE.next(ch)) return null; LU.place(ch); const c = LU.cur(); return c ? c.ch.id : null; }); if (!up) await a.waitForTimeout(500); }
      if (up !== 'ln3') errs.push(tag + ': the night lure was not placed after two: ' + up);
      await a.evaluate(async () => { const M = await import('./hooks2.js'), pc = window.__pc, c = M.LIVE.lures().cur(); pc.P.x = c.e.x - 3.2; pc.P.y = c.e.y + 2.2; }); await a.waitForTimeout(1500);
      const kept = await a.evaluate(async () => { const M = await import('./hooks2.js'); M.LIVE.lures().tick(); return !!M.LIVE.lures().cur(); }); if (!kept) errs.push(tag + ': the night lure did not stay up after two');
      await a.screenshot({ path: SHOTS + '/j17_lurenight_' + tag + '.png' });
      const gone = await a.evaluate(async () => { const M = await import('./hooks2.js'), pc = window.__pc; pc.hourNow = () => 6.5; M.LIVE.lures().tick(); return !M.LIVE.lures().cur(); }); if (!gone) errs.push(tag + ': the night lure stayed after dawn');
      await a.close(); }
    // a name in the case file
    { const a = await b.newPage({ viewport: { width: vw, height: vh } }); a.on('pageerror', (e) => errs.push(tag + ' names: ' + e.message));
      const T = Date.now(), rl = [[T - 3e6, 2, 'Dispatch', 'Eastside units, a two-car fender bender by Gas & Go, nobody hurt. The witness who called it in, an Odette Crane, signed a statement and left. Report only.'], [T - 2e6, 3, 'Dispatch', 'Eastside units, a rear-end crash at Eastgate Motel, minor, both drivers want it on paper. Statement from a passer-by, Odette Crane. Report only.'], [T - 1e6, 4, 'Dispatch', 'Eastside units, a sideswipe outside Eastside Plaza, no injuries. One witness, Odette Crane, saw the whole thing, she says. Report only.']];
      await boot(a, save({ stat: { shifts: 6, d1shifts: 4 }, rlog: rl, j14: { nm: { nm0: [2, 3, 4] }, pin: {} }, j12: { ch: {} } }), '&names');
      let up = false; for (let i = 0; i < 90 && !up; i++) { up = await a.evaluate(async () => { const M = await import('./hooks2.js'); window.__pc.holdCalls(9999); return !!(M.LIVE && M.LIVE.names && M.LIVE.names() && globalThis.__pcDN); }); if (!up) await a.waitForTimeout(500); }
      if (!up) errs.push(tag + ': names never loaded');
      await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); pc.CASE.open(''); }); await a.waitForTimeout(400); const hint = await a.evaluate(() => !!document.querySelector('#modal .cfDNh')); if (!hint) errs.push(tag + ': the file does not say a name keeps turning up');
      await a.evaluate(() => { window.__pc.CASE.open('Odette Crane'); }); await a.waitForTimeout(500);
      const g = await a.evaluate(() => ({ box: !!document.querySelector('#modal .cfDN [data-dn]'), glow: document.querySelectorAll('#modal .cfGlow').length, hits: document.querySelectorAll('#modal .cfHit').length }));
      await a.evaluate(() => { const e = document.querySelector('#modal .cfDN'); if (e) e.scrollIntoView({ block: 'center' }); }); await a.waitForTimeout(200); await a.screenshot({ path: SHOTS + '/j17_names_' + tag + '.png' });
      console.log(tag, 'file', JSON.stringify(g)); if (!g.box) errs.push(tag + ': no glow box for the searched name'); if (!g.glow) errs.push(tag + ': the name does not glow in the hits');
      await a.evaluate(() => document.querySelector('#modal .cfDN [data-dn]').click()); await a.waitForTimeout(600);
      const p = await a.evaluate(async () => { const M = await import('./hooks2.js'), pc = window.__pc; M.CHAINS.forEach((ch) => { if (ch.id !== 'nm0' && !M.LIVE.st(ch).n) M.LIVE.st(ch).end = 'good'; }); /* other doors done, so this one is first in line */ const x = M.LIVE.ready(pc.W); return { pin: pc.S.j14.pin, modal: !document.getElementById('modal').hidden, ready: x ? x[0].id + ':' + (typeof x[1].at === 'function' ? x[1].at(pc.W.did) : x[1].at) : null }; });
      console.log(tag, JSON.stringify(p)); if (p.pin.nm0 == null) errs.push(tag + ': the pin was not kept'); if (p.ready !== 'nm0:Sunrise Café') errs.push(tag + ': the case door is not ready: ' + p.ready);
      await a.close(); } }
  await b.close();
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0); })();

// A hook seeded twice before it opens (seeds.js, journey 76; rec 64's rumor heard first). No browser for the rules:
// every side case has two mentions of similar shape (rumor cases both on the street, calls both on the air); a case
// stays shut until both are heard, one at a time and apart; each goes in the case file; the offer then remembers where
// you heard it; a case that waits too long opens anyway; an old save keeps the cases it had on offer. Then in the game
// (&seeds): the radio mention plays from the pacing director, a passer-by says the street one, and the case posts.
const url = require('url'), path = require('path'), SHOTS = process.env.SHOTS || path.join(__dirname, 'out'); require('fs').mkdirSync(SHOTS, { recursive: true });
const mod = (f) => import(url.pathToFileURL(path.resolve(__dirname, '../academy/' + f)).href);
(async () => { const errs = [];
  const SD = await mod('seeddata.js'), HW = await mod('hookwhy.js'), SE = await mod('seeds.js');
  HW.applyWhy(); const all = HW.cases();
  all.forEach((q) => { const s = SD.SEEDS[q.id], ty = (HW.WHY[q.id] || [])[0]; if (!s || s.length !== 2) return errs.push(q.id + ' has no two mentions');
    s.forEach(([k, t]) => { if (!/^[rs]$/.test(k) || typeof t !== 'string' || t.length < 30 || t.length > 140) errs.push(q.id + ' mention is malformed: ' + t); });
    if (ty === 'rumor' && s.some((x) => x[0] !== 's')) errs.push(q.id + ' is a rumor case but is not heard on the street both times');
    if (ty === 'call' && s.some((x) => x[0] !== 'r')) errs.push(q.id + ' is a call case but is not heard on the air both times');
    if (s[0][1] === s[1][1]) errs.push(q.id + ' repeats its mention'); });
  const lines = all.flatMap((q) => (SD.SEEDS[q.id] || []).map((x) => x[1])); if (new Set(lines).size !== lines.length) errs.push('two cases share a mention');
  // a fake host and street
  globalThis.location = { search: '' }; const radio = [], notes = [], barks = [], beats = [];
  const ped = { x: 11, y: 10 }; globalThis.__pc = { P: { x: 10, y: 10 }, peds: [ped], POLB: () => barks, sideAvail: () => false };
  const W = { did: 1 }; let freeNow = true;
  const S = { stat: { shifts: 0 }, unlocked: [0, 1, 2, 3, 4], story: { 1: 6 }, side: {} };
  const H = { S, W: () => W, free: () => freeNow, radio: (w, t) => radio.push(t), disp: () => ({ label: 'Drummond (Dispatch)' }), note: (t) => notes.push(t), stat: (k) => { S.stat[k] = (S.stat[k] || 0) + 1; }, saveS: () => {}, beat: (f) => beats.push(f) };
  // the tests' mock mode leaves the gate off
  globalThis.location = { search: '?mock&skiptitle' }; const S3 = { stat: { shifts: 0 }, unlocked: [1], story: { 1: 6 }, side: {} }, X3 = SE.installSeeds(Object.assign({}, H, { S: S3 })); X3.tick(); X3.tick(); if (!all.find((q) => q.id === 'sockbandit').need(S3)) errs.push('mock mode holds a case'); globalThis.location = { search: '' };
  const X = SE.installSeeds(H), q0 = all.find((q) => q.d === 1 && SD.SEEDS[q.id]);
  X.tick(); if (!X.armed) errs.push('the gate did not arm'); if (q0.need(S)) errs.push(q0.id + ' opens before any mention');
  const play = () => { X.tick(); while (beats.length) beats.shift()(); };
  play(); const first = X.state().h[q0.id] || []; if (first.length !== 1) errs.push('the first mention did not play: ' + JSON.stringify(X.state().h));
  play(); if ((X.state().h[q0.id] || []).length !== 1) errs.push('a second mention played without a breather');
  globalThis.__pc.peds.push({ x: 10, y: 11 }); /* the first passer-by has moved on */ const now0 = Date.now; Date.now = () => now0() + 80e3; play(); Date.now = now0;
  const h = X.state().h[q0.id] || []; if (h.length !== 2) errs.push('the second mention did not play after the breather');
  if (!q0.need(S)) errs.push(q0.id + ' did not open after its two mentions');
  if (notes.length !== 2 || !notes.every((t) => /^Heard on the (street|radio): /.test(t))) errs.push('the mentions did not reach the case file: ' + JSON.stringify(notes));
  const said = SD.SEEDS[q0.id].map((x) => x[1]); said.forEach((t, i) => { const got = SD.SEEDS[q0.id][i][0] === 'r' ? radio.includes(t) : barks.some((b) => b.text === t); if (!got) errs.push('mention ' + i + ' of ' + q0.id + ' was not said where it belongs'); });
  const th = q0.offer.filter((l) => l[0] === '@think').map((l) => l[1]); if (!th.some((t) => Object.values(SD.RECALL).includes(t))) errs.push('the offer does not remember the mentions');
  if (q0.offer[q0.offer.length - 1][1] !== HW.WHY[q0.id][1]) errs.push('the why line is no longer the last thing said');
  console.log(q0.id, JSON.stringify(h), '|', notes.join(' | ').slice(0, 220));
  // the next case in line is next; never while not free
  freeNow = false; const before = JSON.stringify(X.state().h); Date.now = () => now0() + 400e3; play(); if (JSON.stringify(X.state().h) !== before) errs.push('a mention played while not free'); freeNow = true; Date.now = now0;
  // a case that waits too long opens anyway
  const q1 = X.next(); X.tick(); if (!q1) errs.push('no next case'); else { q1.need(S); S.stat.shifts += 2; if (!q1.need(S)) errs.push(q1.id + ' never opens without its mentions'); S.stat.shifts -= 2; }
  // the call log's pattern (patterns.js, journey 70): one line a shift on the radio, from the second shift in the district, three in all
  { let tt = 1e6; const at = () => { tt += 100e3; Date.now = () => now0() + tt; play(); Date.now = now0; }, lg = () => (X.state().p || {}).lg3 || [];
    W.did = 3; S.stat.d3shifts = 0; at(); if (lg().length) errs.push('the call log started on the first shift in the district');
    S.stat.d3shifts = 1; at(); if (lg().length !== 1) errs.push('the first log line did not play: ' + JSON.stringify(lg()));
    at(); if (lg().length !== 1) errs.push('two log lines in one shift');
    S.stat.shifts++; at(); S.stat.shifts++; at(); S.stat.shifts++; at(); if (lg().length !== 3) errs.push('the log did not reach three lines: ' + JSON.stringify(lg()));
    const PT = await mod('patterns.js'); if (PT.logged(S, 'lg3') !== 3) errs.push('patterns.js does not see the three lines');
    const heard = radio.filter((t) => /^Industrial units, .*Railside/.test(t)); if (heard.length !== 3) errs.push('the log lines were not on the air: ' + heard.join(' | '));
    if (notes.filter((t) => /^Radio log: /.test(t)).length !== 3) errs.push('the log lines did not reach the case file');
    console.log('log', heard.map((t) => t.slice(0, 60)).join(' | ')); W.did = 1; }
  // an old save keeps what it had on offer
  globalThis.__pc.sideAvail = (q) => q.id === 'gloves'; const S2 = { stat: { shifts: 9 }, unlocked: [0, 1], story: { 1: 6 }, side: { ring: 2 } }, H2 = Object.assign({}, H, { S: S2 });
  const all2 = HW.cases(); all2.forEach((q) => { delete q._seedSaid; }); const X2 = SE.installSeeds(H2); X2.tick(); const ok2 = X2.state().ok; if (!ok2.gloves || !ok2.ring) errs.push('an old save lost a case it had: ' + JSON.stringify(ok2));
  // in the game: Central's first case waits for its mentions, the pacing director plays the first, and it posts after the second
  if (process.env.NOBROWSER) { console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0); }
  delete globalThis.location; delete globalThis.__pc;
  const { chromium } = require('playwright'), PORT = process.env.PORT || 8765, b = await chromium.launch();
  for (const [vw, vh, tag] of (process.env.ONE ? [[1280, 800, 'desk']] : [[1280, 800, 'desk'], [400, 860, 'phone']])) { const a = await b.newPage({ viewport: { width: vw, height: vh } }); a.on('pageerror', (e) => errs.push(tag + ': ' + e.message));
    await a.goto('http://localhost:' + PORT + '/academy/?mock&skiptitle&seeds&calm&seed=7');
    await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Adam-7', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 500, calls: 3, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 3 }, cfg: { callCine: false, text: 'instant', dlgAuto: 'tap' } })));
    await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.click('#mDone', { timeout: 3000 }).catch(() => {});
    { let up = false; for (let i = 0; i < 90 && !up; i++) { up = await a.evaluate(async () => { const M = await import('./seeds.js'); return !!(M.LIVE && M.LIVE.armed); }); if (!up) await a.waitForTimeout(500); } if (!up) errs.push(tag + ': the mentions never armed'); }
    const pre = await a.evaluate(() => { const pc = window.__pc, q = pc.SIDE.find((x) => x.id === 'wallet'); return { av: pc.sideAvail(q), need: q.need ? q.need(pc.S) : true, st: pc.S.j13s, sh: (pc.S.stat || {}).shifts, side: pc.S.side }; }); if (pre.av || pre.need) errs.push(tag + ': wallet opened before any mention ' + JSON.stringify(pre));
    for (let i = 0; i < 120; i++) { const st = await a.evaluate(() => { const pc = window.__pc; pc.holdCalls(9999); pc.closeModal(); const d = document.getElementById('dlg'); if (!d.hidden) d.click(); if (pc.curCall) pc.dropCall(); return ((window.__pc.S.j13s || {}).h || {}).wallet; }); if (st && st.length) break; await a.waitForTimeout(1000); }
    const h1 = await a.evaluate(() => ((window.__pc.S.j13s || {}).h || {}).wallet || []); if (h1.length !== 1) errs.push(tag + ': the first mention did not play in the game: ' + JSON.stringify(h1));
    await a.waitForTimeout(500); await a.screenshot({ path: SHOTS + '/j16_seed1_' + tag + '.png' }).catch(() => {});
    const r2 = await a.evaluate(async () => { const M = await import('./seeds.js'), pc = window.__pc, q = pc.SIDE.find((x) => x.id === 'wallet'); const said = M.LIVE.say(q); await new Promise((r) => setTimeout(r, 700));
      const bk = (pc.POLB() || []).map((x) => x.text), feed = document.body.innerText; return { said, h: pc.S.j13s.h.wallet, av: q.need ? q.need(pc.S) : false, bark: bk.some((t) => /Night Owl/.test(t)), radio: /found property at the Night Owl/.test(feed) || /found property at the Night Owl/.test(JSON.stringify(pc.late.feed || '')), offer: q.offer.filter((l) => l[0] === '@think').map((l) => l[1]) }; });
    console.log(tag, JSON.stringify(r2).slice(0, 400));
    if (!r2.said || (r2.h || []).length !== 2) errs.push(tag + ': the second mention did not play'); if (!r2.av) errs.push(tag + ': wallet did not open after its two mentions');
    if (!r2.offer.some((t) => /street.*radio|radio.*street/i.test(t))) errs.push(tag + ': the offer does not remember where it was heard');
    await a.screenshot({ path: SHOTS + '/j16_seed2_' + tag + '.png' }).catch(() => {}); await a.close(); }
  // a pattern in the log, in the game: three lines heard, the door at the Transit Center, the agent inside with the three reports
  const CASES = [{ id: 'lg0', mod: 'patterns.js', key: 'PATTERNS', home: 0, place: 'Downtown Transit Center', stat: { shifts: 9, d0shifts: 4 }, j13s: { g: 1, p: { lg0: [5, 6, 7] } }, j12: { cv0: 1, kd: 1 }, shot: 'pattern', line: /bay four/i, choice: /5:40/ },
    { id: 'rq1', mod: 'requests.js', key: 'REQS', home: 1, place: 'Substation', stat: { shifts: 9, d1shifts: 4 }, j13s: { g: 1 }, j12: { sg1: 1, cv1: 1, kd: 1 }, shot: 'request', line: /Eastgate Motel|motel/i, choice: /motel/ }];
  for (const K of CASES) for (const [vw, vh, tag] of (process.env.ONE ? [[1280, 800, 'desk']] : [[1280, 800, 'desk'], [400, 860, 'phone']])) { const a = await b.newPage({ viewport: { width: vw, height: vh } }); a.on('pageerror', (e) => errs.push(tag + ' ' + K.id + ': ' + e.message));
    await a.goto('http://localhost:' + PORT + '/academy/?mock&skiptitle&calm&seed=7');
    await a.evaluate((K) => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Adam-7', home: K.home, unlocked: [0, 1], shift: 'day', unit: 'patrol', xp: 900, calls: 30, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 3, 1: 3 }, stat: K.stat, j13s: K.j13s, j12: { ch: Object.fromEntries(Object.keys(K.j12).map((k) => [k, { n: 1, c: [{ k: 0, g: 'good', sh: 1, p: 1 }], end: 'good', said: 1 }])) }, cfg: { callCine: false, text: 'instant', dlgAuto: 'tap' } })), K);
    await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.click('#mDone', { timeout: 3000 }).catch(() => {});
    let rd = null; for (let i = 0; i < 90 && !rd; i++) { rd = await a.evaluate(async () => { const M = await import('./hooks2.js'), pc = window.__pc; pc.holdCalls(9999); if (!M.LIVE || !pc.W) return null; const x = M.LIVE.ready(pc.W); return x ? x[0].id + ':' + x[1].at : null; }); if (!rd) await a.waitForTimeout(500); }
    if (!rd || rd.indexOf(K.id + ':') !== 0) { errs.push(tag + ': the ' + K.id + ' door is not ready: ' + rd); await a.close(); continue; }
    const sc = await a.evaluate(async (K) => { const M = await import('./hooks2.js'), pc = window.__pc; pc.closeModal(); const l = pc.W.lots.find((x) => (x.name === K.place || (K.place === 'Substation' && /Substation|Patrol HQ/.test(x.name || ''))) && x.door); await new Promise((ok) => { pc.enterBuilding(l); setTimeout(ok, 1500); });
      const C = (await import('./' + K.mod))[K.key].find((x) => x.id === K.id); M.LIVE.scene(C, [pc.P.x, pc.P.y], l.name); return !!pc.inside; }, K);
    if (!sc) errs.push(tag + ': not inside ' + K.place);
    const seen = []; for (let i = 0; i < 20; i++) { await a.waitForTimeout(400); const t = await a.evaluate(() => { const d = document.getElementById('dlg'); if (d.hidden) return null; const bs = [...d.querySelectorAll('.dlgOpts [data-k]')]; return (bs.length ? 'CHOICE ' + bs.map((x) => x.textContent).join(' | ') : d.innerText.replace(/\s+/g, ' ').slice(0, 120)); }); if (!t) break; if (seen[seen.length - 1] !== t) seen.push(t);
      if (/^CHOICE/.test(t)) { await a.screenshot({ path: SHOTS + '/j16_' + K.shot + '_' + tag + '.png' }); await a.evaluate(() => document.querySelector('#dlg .dlgOpts [data-k]').click()); continue; } if (i === 1) await a.screenshot({ path: SHOTS + '/j16_' + K.shot + 'set_' + tag + '.png' }); await a.evaluate(() => document.getElementById('dlg').click()); }
    console.log(tag, K.id, 'scene:', seen.join(' / ').slice(0, 500));
    if (!seen.some((t) => K.line.test(t)) || !seen.some((t) => /^CHOICE/.test(t) && K.choice.test(t))) errs.push(tag + ': the ' + K.id + ' scene did not play its lines and choices');
    const kept = await a.evaluate(async (K) => { const M = await import('./hooks2.js'); return M.LIVE.st((await import('./' + K.mod))[K.key].find((x) => x.id === K.id)); }, K); if (!kept.c[0] || kept.n !== 1) errs.push(tag + ': the ' + K.id + ' answer was not kept: ' + JSON.stringify(kept));
    await a.close(); }
  await b.close();
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0); })();

// one scene grammar for the whole game (rec 1, 2026-12-18): a call arrival (cinema.js), a story part and a partner ride
// (storycine.js) all report the same transition events (fade-up, a beat-held cut, the sound lead) through grammar.js's
// one hook; cinema.js turns layers on only through its frame helper.
const { chromium } = require('playwright'); const C = require('./_calls.js'); const fs = require('fs'), path = require('path');
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }); const a = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage(); const fail = []; a.on('pageerror', (e) => fail.push(e.message));
  const cn = fs.readFileSync(path.join(__dirname, '..', 'academy', 'cinema.js'), 'utf8'); if ((cn.match(/classList\.add\('on'\)/g) || []).length > 1) fail.push('cinema.js turns layers on outside its frame helper');
  await C.boot(a, { sound: true, cfg: { rideWith: 'walsh', sound: true } }, '&seed=7&calm&cuts');
  const run = async (label, fn) => { await a.evaluate(() => { globalThis.__grammar = []; window.__gd = 0; }); await a.evaluate(fn); await a.waitForFunction(() => window.__gd, null, { timeout: 45000 }).catch(() => fail.push(label + ' never finished')); const ev = await a.evaluate(() => globalThis.__grammar || []); await a.waitForTimeout(600); return ev; };
  let arr = []; for (let r = 0; r < 8 && !arr.some((e) => e[0] === 'cut-held'); r++) arr = arr.concat(await run('call arrival', () => { const pc = window.__pc; let c = null; for (let i = 0; i < 60 && !c; i++) { pc.dispatchCall(); const x = pc.curCall; if (x && !x.ops && !x.deesc && !x.pursuit && x.x != null && x.prio !== 1) c = x; else if (x) pc.dropCall(); } pc.dropCall(); delete pc.S.cutSeen['arr:' + c.title]; c.cons = 1; pc.CIN.callArrive(c, () => { window.__gd = 1; }); })); // whether a cut needs holding depends on where the beat falls: a few arrivals
  let part = []; for (let r = 0; r < 4 && !part.some((e) => e[0] === 'cut-held'); r++) part = part.concat(await run('story part', () => { const pc = window.__pc; delete (pc.S.cutSeen || {}).cadet9; pc.SC.beat(Object.assign({}, { n: 9, set: 'home', title: 'Test', mood: 'dawn', cut: [['', 'Your apartment, late.'], ['@you', 'Long day. Good long, I think.'], ['@you', 'Tomorrow I go back out.']] }), () => { window.__gd = 1; }); }));
  let ride = []; for (let r = 0; r < 4 && !ride.some((e) => e[0] === 'cut-held'); r++) ride = ride.concat(await run('partner ride', () => { const pc = window.__pc, p = pc.VAR.partner(); pc.SC.ride({ key: 'tgram' + Date.now(), who: p.id, lines: [[p.id, 'You want to know something about this job?'], ['@you', 'Sure.'], [p.id, 'Nobody remembers the calls that went right.']], mood: 'dawn' }, () => { window.__gd = 1; }); }));
  // the dialogue box on a call: its opening, the partner's motif before their words, the camera's cuts on the beat
  let dlg = []; for (let r = 0; r < 3 && !(['fade-up', 'lead', 'cut-held'].every((k) => dlg.some((e) => e[0] === k))); r++) { await a.evaluate(() => { globalThis.__grammar = []; const pc = window.__pc; pc.music && 0; }); const t = await C.open(a); if (!t) break; await C.play(a); dlg = dlg.concat((await a.evaluate(() => globalThis.__grammar || [])).filter((e) => e[1] === 'dialogue')); await C.clear(a); }
  const kinds = (ev) => [...new Set(ev.map((e) => e[0]))].sort().join(',');
  console.log('arrival: ' + kinds(arr) + ' | story part: ' + kinds(part) + ' | ride: ' + kinds(ride));
  console.log('dialogue: ' + kinds(dlg));
  for (const [n, ev] of [['call arrival', arr], ['story part', part], ['partner ride', ride], ['dialogue box', dlg]]) for (const k of ['fade-up', 'lead', 'cut-held']) if (!ev.some((e) => e[0] === k)) fail.push(n + ' reported no ' + k);
  console.log(fail.length ? 'ERRORS ' + fail.join(' | ') : 'no errors'); await b.close(); process.exit(fail.length ? 1 : 0);
})();

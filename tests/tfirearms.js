// the game teaches the Criminal Justice Firearms chapter (since 2026-12-16): no driving (Vehicle Operations) or Chapter 5
// question reaches the player (owner, 2026-12-20: "dot was asking about driving when she should be asking about
// firearms"). Plays seeded calls and logs every question shown (game.js pushes to __qSeen), plus the put-in-order
// procedures, the story steps' fact checks and the motor pool; fails on a driving or Chapter 5 topic, or a lesson that
// isn't one of the Firearms chapter's thirteen.
const { chromium } = require('playwright'); const C = require('./_calls.js'), fs = require('fs'), path = require('path');
const VO = /\b(steer\w*|shuffle|push-pull|brak(e|es|ing)|corner\w*|apex|revers\w*|backing( up)?|hydroplan\w*|skid\w*|tire pressure|tread|doorjamb|psi|lane change|turn signal|parallel park\w*|seat ?belt|mirrors?|emergency vehicle operation|code 3 run|serpentine|ABS)\b/i;
const CH5 = /\b(phonetic alphabet|ten-codes?|10-codes?|talk around|civil standby|booking|pepper spray|animal control|crowd)\b/i;
(async () => { const errs = [], A = path.join(__dirname, '../academy/');
  // what's live: the course's facts are the Firearms ones, and the order procedures are firearms procedures
  const V = fs.readFileSync(A + 'variety.js', 'utf8'), ord = V.slice(V.indexOf('const ORDERS = ['), V.indexOf('];', V.indexOf('const ORDERS = [')));
  if (VO.test(ord)) errs.push('a put-in-order procedure is about driving: ' + (ord.match(VO) || [])[0]);
  if (!/facts: 'facts_fa\.json'/.test(fs.readFileSync(A + 'fadata.js', 'utf8'))) errs.push('the live facts are not the Firearms facts');
  const b = await chromium.launch(); const a = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage(); a.on('pageerror', (e) => errs.push('page: ' + e.message));
  await C.boot(a, { home: 0, unlocked: [0, 1, 2, 3, 4], shift: 'night', story: { 0: 99, 1: 99, 2: 99, 3: 99, 4: 99 } }, '&seed=3&calm');
  await a.evaluate(() => { window.__qSeen = []; }); let played = 0;
  const FAM = [['Prowler in the dark', 'Caller sees someone moving between rail cars after dark.'], ['Unsecured gun reported at a house', 'A neighbor says a loaded pistol is on a kitchen table.'], ['Shots fired near the courthouse', 'Shots fired near the courthouse steps.'], ['Minor crash in fog', 'Two cars touched bumpers in the fog.'], ['Malfunction on the line', 'A cadet\'s pistol jammed mid-string at the range.'], ['Cold-night welfare check', 'An older resident hasn\'t answered the door.']];
  for (let les = 0; les <= 12; les++) { const [title, text] = FAM[les % FAM.length];
    const ok = await a.evaluate(([les, title, text, seed]) => { const pc = window.__pc; pc.seed(seed); const l = pc.W.lots.filter((x) => x.door && x.name)[seed % 5]; if (!l) return false; const c = { x: l.door[0] + .5, y: l.door[1] + .5, where: l.name, kind: l.kind || 'any', les, title, text, prio: 2, t0: pc.clock, accepted: true }; pc.P.x = c.x; pc.P.y = c.y; pc.openCallScene(c); return true; }, [les, title, text, 5 + les]);
    if (!ok) continue; await C.play(a, { choose: () => 0, right: () => true }); played++; await a.evaluate(() => { try { window.__pc.closeModal(); } catch (e) {} }); await C.clear(a);
  }
  // the motor pool: no driving course
  await a.evaluate(() => window.__pc.motorPool()); await a.waitForTimeout(400); if (await a.evaluate(() => !!document.getElementById('mDrive'))) errs.push('the motor pool still offers the driving course'); await a.evaluate(() => { try { window.__pc.closeModal(); } catch (e) {} });
  const qs = await a.evaluate(() => window.__qSeen || []);
  for (const q of qs) { const t = [q.stem, q.fact, q.rc, q.opts].join(' '); if (q.les != null && (q.les < 0 || q.les > 12)) errs.push('a question from lesson ' + q.les + ': ' + q.stem.slice(0, 80)); if (VO.test(t)) errs.push('a driving question: ' + q.stem.slice(0, 90) + ' (' + t.match(VO)[0] + ')'); if (CH5.test(t)) errs.push('a Chapter 5 question: ' + q.stem.slice(0, 90)); }
  console.log(played + ' calls played, ' + qs.length + ' questions seen');
  if (played < 10) errs.push('only ' + played + ' calls played');
  await b.close(); if (errs.length) { console.log('ERRORS ' + [...new Set(errs)].join('\n')); process.exit(1); } console.log('no errors');
})();

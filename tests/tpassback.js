// What you passed by comes back (passback.js): a cue you saw and passed (cues.js S.passed) is brought up by your
// partner a shift later, in their own voice, as a car-talk chip you can take; once each, one a shift; every pool has
// five to ten lines, and nothing is left unfilled. Node only, no browser.
const path = require('path');
(async () => { const errs = [], { installPassBack, PASSBACK } = await import(path.join(__dirname, '..', 'academy', 'passback.js'));
  const pools = [['you', PASSBACK.YOU]].concat(...Object.entries(PASSBACK.HOOK).map(([k, a]) => [['hook ' + k, a]]), ...Object.entries(PASSBACK.OUT).map(([k, a]) => [['out ' + k, a]]), ...Object.entries(PASSBACK.TAIL).map(([k, o]) => Object.entries(o).map(([g, a]) => ['tail ' + k + '.' + g, a])));
  pools.forEach(([n, a]) => { if (a.length < 5 || a.length > 10) errs.push(n + ': ' + a.length + ' lines'); if (new Set(a).size < a.length) errs.push(n + ': repeated line'); });
  let shift = 4; const S = { passed: [{ k: 'flag', fk: 'hole', label: 'Help: the bus rider', where: 'Bay St', sh: 3 }, { k: 'wave', name: 'Dot', label: 'Ask what Dot saw', where: 'the diner', sh: 3 }, { k: 'rumor', label: 'Ask what they heard', where: 'Oak Ave', sh: 4 }, { k: 'rare', label: 'Look: a chalk heart on the wall', where: 'Pine St', sh: 2 }, { k: 'corner', label: 'Look around', where: 'Harbor Rd', sh: 1 }] };
  const PB = installPassBack({ S, shift: () => shift });
  for (const k of ['walsh', 'park', 'castillo']) { const st = PB.story(k); if (!st) { errs.push('no story for ' + k); continue; } const all = [st.hook].concat(st.lines).join(' | '); if (/\{|\}|undefined/.test(all)) errs.push(k + ' left a blank: ' + all); if (!/^> /.test(st.lines[0])) errs.push(k + ': your answer is not your line'); if (st.pass.sh >= shift) errs.push(k + ': brought up the same shift'); console.log(k + ': ' + all); }
  const a = PB.story('walsh'), b = PB.story('walsh'); if (a.hook !== b.hook) errs.push('the chip and the story it starts differ');
  PB.told(a.pass); if (PB.story('park')) errs.push('two in one shift'); shift = 5; const c = PB.story('park'); if (!c || c.pass === a.pass) errs.push('the next shift did not bring up the next one, or repeated one');
  console.log(errs.length ? 'ERRORS ' + errs.join(' | ') : 'no errors'); process.exit(errs.length ? 1 : 0); })();

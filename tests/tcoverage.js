// dialogue plan item 98: every line in the rule database can actually be said. Plays the chooser across every
// combination of the facts it reads (weather, hour, the block's trust, your last call, rank-up, days away, season)
// for every kind of speaker, many times over, and fails if any line or variant never comes up
(async () => { const { LINES, makeLines } = await import('../academy/lines.js');
  const V = { wx: ['clear', 'rain', 'storm', 'fog', 'cold'], hour: ['day', 'late', 'early'], trust: ['lo', 'mid', 'hi'], last: [null, 'good', 'bad'], rankUp: [false, true], away: [false, true], season: [null, 'summer', 'holiday'], style: [null, 'warm', 'curious', 'funny', 'straight'], nick: [null, 'the coffee cop'], build: [null, 'talker', 'observer', 'driver', 'book'], special: [null, 'hurricane', 'festival', 'blackout', 'parade'], mate: [null, 'Ray'] };
  const keys = Object.keys(V), combos = []; { let s = 12345; const r = () => ((s = (Math.imul(s, 1103515245) + 12345) >>> 0) / 4294967296); for (let i = 0; i < 60000; i++) { const f = { where: 'Oak St', rank: 'Corporal' }; keys.forEach((k) => { f[k] = V[k][Math.floor(r() * V[k].length)]; }); combos.push(f); } } /* a seeded sample: the full cross product grew past a minute */
  const said = new Set(), whos = [...new Set(LINES.flatMap((l) => [].concat(l.who)))]; let t = 1e9;
  for (let round = 0; round < 12; round++) { const L = makeLines({}, LINES); for (const f of combos) for (const w of whos) { t += 61 * 6e4; const x = L.pick(w, f, t); if (x) said.add(w + '|' + x); } }
  const all = []; LINES.forEach((l) => [].concat(l.who).forEach((w) => [].concat(l.say).forEach((s) => all.push(w + '|' + s.replace(/\{where\}/g, 'Oak St').replace(/\{rank\}/g, 'Corporal').replace(/\{nick\}/g, 'the coffee cop').replace(/\{mate\}/g, 'Ray')))));
  LINES.filter((l) => l.tier === 0).forEach((l) => { if ([].concat(l.say).length < 4) all.push('FEW VARIANTS|' + [].concat(l.who).join() + ' filler has only ' + [].concat(l.say).length); }); /* item 102: a line heard every shift has at least four variants */
  { const sen = (t) => (t.replace(/\b(Mr|Mrs|Ms|Dr|Sgt|Lt|St)\./g, '$1').match(/[^.!?]+[.!?]+(\s|$)/g) || []).length; LINES.forEach((l) => [].concat(l.say).forEach((t) => t.split('|').forEach((x) => { if (sen(x) > 2) all.push('OVER TWO SENTENCES|' + x); }))); } /* item 92: rule-database lines are heard often, so two sentences at most */
  const never = all.filter((x) => !said.has(x)); console.log(all.length + ' lines and variants, ' + combos.length + ' fact combinations, ' + whos.length + ' speaker kinds; never said: ' + never.length);
  never.slice(0, 15).forEach((x) => console.log(' - ' + x.slice(0, 120)));
  console.log(never.length ? 'ERRORS ' + never.length : 'no errors'); process.exit(never.length ? 1 : 0); })();

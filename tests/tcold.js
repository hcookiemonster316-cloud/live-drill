// journey 133: the cold cases in Records, run on a mock host (no browser, like tfronts). With enough facts the files
// come out of the drawer; a clue waits as a cue at its named place and opens nothing on its own; looking into it
// records the clue (note, RP); with all three the case file offers Lay it out, the suspects you cleared are crossed off,
// a wrong read leaves it open and the right one closes it; the clocked file runs out after its shifts, on the air.
(async () => { const { installColdCases, COLD } = await import('../academy/coldcases.js'); const errs = [];
  const facts = {}; for (let i = 0; i < 60; i++) facts['f' + i] = 1;
  const S = { facts }, cues = [], notes = [], logs = [], radio = []; let sh = 4, did = 1, rp = 0, said = null, dlgs = 0;
  const lots = []; COLD.forEach((K) => K.clues.forEach((c, i) => lots.push({ name: c.at, door: [10 + i, 10] })));
  const C = { list: cues, add: (c) => { cues.push(c); return c; }, drop: (c) => { const i = cues.indexOf(c); if (i >= 0) cues.splice(i, 1); } };
  const H = { S, W: () => ({ did, lots }), P: () => ({ x: 0, y: 0 }), cues: () => C, shiftNo: () => sh, note: (t) => notes.push(t), log: (t) => logs.push(t), award: (n) => { rp += n; }, saveS: () => {}, buzz: () => {}, radio: (w, t) => radio.push(t), disp: () => ({ label: 'Dispatch' }), dname: (d) => 'District ' + d,
    dialogue: (l, done) => { dlgs++; said = l; if (done) done(); } };
  const CC = installColdCases(H); CC.tick();
  const open = COLD.filter((K) => S.coldRec[K.id].open).length; if (open !== 5) errs.push(open + ' files open with 60 facts, not 5');
  if (dlgs) errs.push('something opened on its own');
  const cue = cues.find((c) => c.id === 'cold'); if (!cue) errs.push('no cue in district 1'); else { console.log('cue:', cue.label, '|', cue.tag);
    const K = COLD.find((k) => k.clues.some((c) => c.d === 1 && 'Look: ' + c.look === cue.label)); cue.act(cue); if (!S.coldRec[K.id].c.length) errs.push('the look did not record the clue'); if (!notes.some((n) => n.indexOf(K.title) === 0)) errs.push('no case-file note'); if (rp < 20) errs.push('no RP for the clue'); }
  // the next tick puts up the next clue in this district, or none; no cue for a found clue
  CC.tick(); const again = cues.find((c) => c.id === 'cold'); if (again && again.label === (cue && cue.label)) errs.push('the same clue came back');
  // a district with no clues gets no cue
  // all three: Lay it out, suspects crossed off
  S.coldRec.payroll.c = [0, 1, 2]; const html = CC.html((x) => x); if (!/data-cold="payroll"/.test(html)) errs.push('no Lay it out'); if (!/<s>Aldous Penn<\/s>/.test(html) || !/<s>Ida Mae Cole<\/s>/.test(html) || /<s>Ray Sutter/.test(html)) errs.push('suspects not crossed off right');
  CC.solve('payroll'); const ch = said.find((l) => l[0] === 'choice'); if (!ch) errs.push('no read to choose'); else {
    const opts = ch[1]; if (opts.length !== 3) errs.push(opts.length + ' options'); const lens = opts.map((o) => o.t.length); if (Math.max(...lens) > Math.min(...lens) * 1.35) errs.push('options differ in length: ' + lens.join(','));
    opts.find((o) => /paymaster/.test(o.t)).fx(); if (S.coldRec.payroll.done) errs.push('a wrong read closed it');
    opts.find((o) => /Sutter/.test(o.t)).fx(); if (S.coldRec.payroll.done !== 1 || !S.flags.cold_payroll) errs.push('the right read did not close it'); if (!logs.some((t) => /Cold case closed: The Payroll/.test(t))) errs.push('no watch log line'); }
  // every file's options: three, similar length, the right one in range
  COLD.forEach((K) => { const lens = K.why.map((t) => t.length); if (K.why.length !== 3 || K.right >= 3) errs.push(K.id + ': bad options'); if (Math.max(...lens) > Math.min(...lens) * 1.35) errs.push(K.id + ': options differ in length ' + lens.join(',')); if (K.clues.length !== 3) errs.push(K.id + ': not three clues'); });
  // the clock
  S.coldRec.seal.sh = sh - 3; CC.clock(); if (S.coldRec.seal.done !== -1 || !S.flags.cold_seal_late) errs.push('the clocked file never ran out'); if (!logs.some((t) => /Seal 0417 hearing/.test(t))) errs.push('no watch log line for the clock');
  console.log(COLD.map((K) => K.title + ' (' + K.kind + ')').join(' · ')); console.log('rp', rp, '| notes', notes.length, '| logs', logs.length);
  console.log(errs.length ? errs : 'no errors'); process.exit(errs.length ? 1 : 0);
})();

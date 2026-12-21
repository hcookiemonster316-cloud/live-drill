// a front for every district (fronts.js): the clock fills one segment a shift you leave it alone, the portents land at
// two and four (on the air, as a cue at a place, a mark on the map), looking into one or clearing a call it feeds on
// pushes it back, and at six the doom is said on the air, logged, costs the block's trust and feeds dispatch. Every
// pool has five ways to say it. Runs without a browser.
(async () => { const errs = []; const { installFronts, FRONTS } = await import('../academy/fronts.js');
  let seed = 3; Math.random = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646; const T0 = setTimeout; global.setTimeout = (f) => f();
  for (const f of FRONTS) { if (f.doom.length < 5) errs.push(f.name + ': doom under five'); f.p.forEach((p) => { if (p.radio.length < 5 || p.find.length < 5) errs.push(f.name + ' ' + p.at + ': portent pools under five'); }); if (f.p.map((p) => p.at).join() !== '2,4') errs.push(f.name + ': portents not at two and four'); }
  for (let d = 0; d < 5; d++) { const S = { cs: '1-Alpha-12' }, radio = [], cues = [], logs = [], marks = []; let sh = 1, trust = 0;
    const lots = Array.from({ length: 8 }, (_, i) => ({ name: 'Place ' + i, door: [10 + i * 6, 10 + i * 3] }));
    const C = { list: cues, add: (c) => { cues.push(c); return c; }, drop: (c) => { const i = cues.indexOf(c); if (i >= 0) cues.splice(i, 1); } };
    const F = installFronts({ S, W: () => ({ did: d, lots, D: { name: 'District ' + d } }), P: () => ({ x: 0, y: 0 }), shiftNo: () => sh, radio: (w, t) => radio.push(t), disp: () => ({ label: 'Dispatch' }), cues: () => C, log: (t) => logs.push(t), trust: (n) => { trust += n; }, dialogue: (l, done) => done({}), award: () => {}, saveS: () => {}, note: () => {}, jot: () => {}, stat: () => {} });
    F.tick(); for (sh = 2; sh <= 3; sh++) F.tick(); const st = F.state(d);
    if (st.n !== 2) errs.push('d' + d + ': two shifts left alone gave ' + st.n + ' of 6');
    if (!radio.some((t) => FRONTS[d].p[0].radio.indexOf(t) >= 0)) errs.push('d' + d + ': no portent on the air at two');
    const cue = cues.find((c) => c.id === 'front'); if (!cue) errs.push('d' + d + ': no cue for the portent'); else { F.marks((k, x, y, label) => marks.push(label)); if (!marks.length) errs.push('d' + d + ': portent not on the map'); cue.act(cue); if (F.state(d).n !== 1) errs.push('d' + d + ': looking into it did not push the clock back'); }
    sh++; F.tick(); if (F.state(d).n !== 1) errs.push('d' + d + ': the shift after you pushed it back still filled it');
    S.doneCalls = [{ sc: FRONTS[d].feeds[0], good: true, at: Date.now() + 5 }]; F.tick(); if (F.state(d).n !== 0) errs.push('d' + d + ': a cleared call it feeds on did not push it back');
    for (let k = 0; k < 7; k++) { sh++; F.tick(); }
    if (!radio.some((t) => FRONTS[d].doom.indexOf(t) >= 0)) errs.push('d' + d + ': no doom on the air at six'); if (!logs.length || trust >= 0) errs.push('d' + d + ': the doom left no mark'); if (!(S.frontFeed || {})[d]) errs.push('d' + d + ': the doom does not feed dispatch');
    if (!/frBoard/.test(F.html()) || !/of 6/.test(F.html())) errs.push('d' + d + ': no clock in the case file'); }
  global.setTimeout = T0; console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0); })();

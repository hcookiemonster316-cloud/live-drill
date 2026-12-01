// tailored close-outs (closeouts.js): every side case that ends on "how do you close it out" has its own question and
// its own answers, several ways of putting each, built only on what the player has learned before the last scene
(async () => {
  const B = require('path').resolve(__dirname, '../academy') + '/';
  const errs = [], { CLOSE } = await import(B + 'closeouts.js'), W = await import(B + 'ways.js');
  const st = await import(B + 'story.js'), sq = await import(B + 'sidequests.js'), a2 = await import(B + 'act2.js'), un = await import(B + 'units.js');
  const pool = [].concat(st.SIDE || [], (st.VTALE && st.VTALE.SIDE) || [], sq.SIDE2 || [], a2.ACT2 || [], un.UNIT_QUESTS || []);
  const cases = new Map(); pool.forEach((c) => { if (c && c.id && !c.saga && !c.sig && c.ways !== false && c.steps && !cases.has(c.id)) cases.set(c.id, c); });
  // the flags a choice sets in the given steps
  const setsIn = (x, out) => { if (!x) return out; if (Array.isArray(x)) { if (x[0] === 'choice' && Array.isArray(x[1])) x[1].forEach((o) => { if (o && o.set) out.add(o.set); }); x.forEach((y) => setsIn(y, out)); } else if (typeof x === 'object') Object.values(x).forEach((y) => setsIn(y, out)); return out; };
  const seenAll = new Set(); let lines = 0, cond = 0;
  for (const [id, c] of cases) {
    const C = CLOSE[id]; if (!C) { errs.push(id + ': no close-out'); continue; }
    const before = setsIn(c.steps.slice(0, -1).concat([c.offer || []]), new Set());
    if (!Array.isArray(C.p) || C.p.length < 3) errs.push(id + ': fewer than 3 ways to ask');
    if (!Array.isArray(C.b) || C.b.length !== 3 || C.b.some((x) => !x || x.length < 20)) errs.push(id + ': needs one beat per way');
    for (const k of ['talk', 'look', 'book']) {
      const L = C[k] || [], plain = L.filter((v) => !W.lineConds(v).length);
      if (plain.length < 3) errs.push(id + '.' + k + ': fewer than 3 plain variants');
      L.forEach((v) => { lines++; const t = W.lineText(v), cs = W.lineConds(v); if (cs.length) cond++;
        if (t.length > 66) errs.push(id + '.' + k + ' too long: ' + t);
        if (seenAll.has(t)) errs.push('repeated line: ' + t); seenAll.add(t);
        cs.forEach((f) => { const n = f.replace(/^!/, ''); if (!before.has(n)) errs.push(id + ': "' + t + '" needs flag ' + n + ', which is not set before the last scene'); }); });
      // the picker: a fact you earned wins over a plain line, and a missing fact never shows
      const F = {}; const p0 = W.pickLine(L, F); if (!p0 || L.some((v) => W.lineConds(v).some((f) => f[0] !== '!') && W.lineText(v) === p0)) errs.push(id + '.' + k + ': picker showed a line for a fact not earned');
      L.filter((v) => W.lineConds(v).length && W.lineConds(v).every((f) => f[0] !== '!')).forEach((v) => { const G = {}; W.lineConds(v).forEach((f) => { G[f] = 1; }); const got = new Set(); for (let i = 0; i < 40; i++) got.add(W.pickLine(L, G)); if (![...got].every((t) => L.some((u) => W.lineConds(u).length && W.lineText(u) === t))) errs.push(id + '.' + k + ': earned fact not preferred'); });
    }
    C.p.forEach((t) => { if (seenAll.has(t)) errs.push('repeated prompt: ' + t); seenAll.add(t); });
  }
  Object.keys(CLOSE).forEach((id) => { if (!cases.has(id)) errs.push(id + ': close-out for a case that does not use one'); });
  console.log(cases.size + ' cases, ' + lines + ' answer lines (' + cond + ' built on earlier choices)');
  console.log(errs.length ? errs.slice(0, 12) : 'no errors'); if (errs.length) process.exitCode = 1;
})();

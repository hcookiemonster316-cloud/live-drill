// Five to ten ways to say it (owner's rule: "for every type of dialogue response there should be 5 to 10 variations").
// Counts every pool in the everyday calls (patrolfam.js plus patrolmore.js): the arrival, the first words per mood, each
// reply to each choice, what you see, what they say, what you think, what it turns out to be, and the last word, good
// and bad. Also the witness statement frames per caller voice and the partner's answers per partner (witness.js).
// Fails on a pool under five or over ten, a line repeated inside a pool, a key in patrolmore.js that points nowhere, a
// truth with no look-closely tell (patrolmore.js LOOKS), a "what you see" line that leaves out the truth's item (tconsist needs it), a thought over 14 words, or a box over 25.
// Node only, no browser.
const path = require('path'), A = path.join(__dirname, '..', 'academy');
(async () => {
  const errs = [], { FAMILIES, GROW_MISSES } = await import(path.join(A, 'patrolfam.js')), W = await import(path.join(A, 'witness.js'));
  const words = (t) => String(t).split(/\s+/).filter(Boolean).length, hist = {};
  GROW_MISSES.forEach((k) => errs.push('patrolmore.js key points nowhere: ' + k));
  const pool = (kind, where, v, o) => { o = o || {}; if (v == null) return;
    if (!Array.isArray(v) && typeof v === 'object') { for (const k of Object.keys(v)) pool(kind, where + '.' + k, v[k], o); return; }
    const a = [].concat(v), n = a.length; hist[kind] = hist[kind] || {}; hist[kind][n] = (hist[kind][n] || 0) + 1;
    if (n < 5) errs.push(where + ': ' + n + ' variations (5 to 10)'); if (n > 10) errs.push(where + ': ' + n + ' variations (5 to 10)');
    if (new Set(a).size < n) errs.push(where + ': the same line twice in one pool');
    a.forEach((t) => { if (typeof t !== 'string') return; if (o.max && words(t) > o.max) errs.push(where + ': ' + words(t) + ' words (max ' + o.max + '): ' + t.slice(0, 60)); if (o.need && t.indexOf(o.need) < 0) errs.push(where + ': never shows the ' + o.need + ': ' + t.slice(0, 60)); });
  };
  const lines = (kind, where, ls) => (ls || []).forEach((l, i) => pool(kind + ':' + (l[0] === '@think' ? 'think' : l[0] === 'narr' ? 'narr' : 'talk'), where + '.' + i, l[1], { max: l[0] === '@think' ? 14 : 34 }));
  const opts = (kind, where, a) => a && a.opts.forEach((o) => lines(kind, where + '.' + (o.key || '?'), o.reply));
  for (const F of FAMILIES) {
    pool('arrive', F.id + '.arrive', F.arrive, { max: 30 }); for (const m of Object.keys(F.open)) pool('open', F.id + '.open.' + m, F.open[m], { max: 25 });
    opts('ask', F.id + '.ask', F.ask);
    for (const T of F.truths) { const w = F.id + '/' + T.id;
      if (T.ask) opts('ask', w + '.ask', T.ask);
      pool('tell', w + '.tell', T.tell, { max: 30, need: T.item }); pool('say', w + '.say', T.say, { max: 25 }); pool('think', w + '.think', T.think, { max: 14 });
      opts('alt', w + '.alt', T.alt); opts('end', w + '.end', T.end); ['before', 'right', 'wrong', 'reveal'].forEach((k) => lines(k, w + '.' + k, T[k]));
      if (T.stmtLie) lines('stmtLie', w + '.stmtLie.ok', T.stmtLie.ok);
      { const L = T.look; if (!L || L.length !== 4) errs.push(w + ': no look-closely tell (what you see, kind, your line, their answer)');
        else { if (!/^(hands|body|item|exit|plate|smell)$/.test(L[1])) errs.push(w + ': tell kind ' + L[1]); if (!/^"[^!]*"$/.test(L[2]) || L[2].split(/[.?] /).some((x) => words(x) > 22)) errs.push(w + ': the cadet\'s tell line is not a plain quoted line: ' + L[2]); if (words(L[3]) > 25) errs.push(w + ': tell answer over 25 words'); } }
      for (const k of Object.keys(T.close)) pool('close.' + k, w + '.close.' + k, T.close[k], { max: 25 }); } }
  for (const v of Object.keys(W.V)) for (const k of Object.keys(W.V[v])) pool('witness.' + k, 'witness ' + v + '.' + k, W.V[v][k]);
  for (const p of Object.keys(W.PV)) for (const k of Object.keys(W.PV[p])) pool('partner.' + k, 'partner ' + p + '.' + k, W.PV[p][k]);
  for (const k of Object.keys(W.PV2)) for (const p of Object.keys(W.PV2[k])) pool('partner.' + k, 'partner ' + p + '.' + k, W.PV2[k][p]);
  console.log(JSON.stringify(hist));
  console.log(errs.length ? errs.length + ' problems, first: ' + errs.slice(0, 12).join(' | ') : '');
  console.log(errs.length ? 'ERRORS ' + errs.length + ' (' + errs[0] + ')' : 'no errors'); process.exit(errs.length ? 1 : 0);
})();

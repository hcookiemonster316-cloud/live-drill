// your first words on a call (calltone.js): every kind of caller has five ways to say it in each of the four tones, five
// ways that caller answers each tone, a fit for each tone (a joke never fits a shaken caller, plain words always fit a
// caller working in a second language), and no line that assumes a crime or a car, since any caller can be on any call.
// Runs without a browser.
(async () => { const errs = []; const { FIRST } = await import('../academy/calltone.js');
  const kinds = ['shaken', 'chatty', 'annoyed', 'sheepish', 'kid', 'language', 'regular', 'pro', 'wary'], T = ['warm', 'curious', 'funny', 'straight'];
  for (const k of kinds) { const C = FIRST[k]; if (!C) { errs.push('no first words for ' + k + ' callers'); continue; }
    for (const t of T) { if (!C[t] || C[t].length < 5) errs.push(k + ' ' + t + ' has fewer than 5 lines'); if (!C.re || !C.re[t] || C.re[t].length < 5) errs.push(k + ' callers answer ' + t + ' with fewer than 5'); if (!C.fit || !(t in C.fit)) errs.push(k + ' has no fit for ' + t); }
    for (const l of [].concat(...T.map((t) => (C[t] || []).concat((C.re || {})[t] || [])))) if (/\b(ran|stole|took|thief|robbed|the person who did|car\b|press charges|register)/i.test(l)) errs.push(k + ' line assumes a crime or a car: "' + l + '"'); }
  if (FIRST.shaken && FIRST.shaken.fit.funny >= 0) errs.push('a joke should never fit a shaken caller');
  if (FIRST.language && FIRST.language.fit.straight <= 0) errs.push('plain words should fit a caller in a second language');
  const seen = new Map(); for (const k of kinds) for (const t of T) for (const l of (FIRST[k] || {})[t] || []) { if (seen.has(l) && seen.get(l) !== k) errs.push('"' + l + '" is offered for both ' + seen.get(l) + ' and ' + k); seen.set(l, k); }
  console.log(kinds.length + ' caller kinds, ' + seen.size + ' first-word lines');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0); })();

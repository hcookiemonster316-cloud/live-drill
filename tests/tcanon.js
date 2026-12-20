// the canon sheet (journey list #1): every module says the city's dates, ages and years on the job the way
// academy/canon.js has them. Reads the source text; no browser. Fails on any line that contradicts the sheet.
const fs = require('fs'), path = require('path');
(async () => { const { CANON_CHECKS } = await import('../academy/canon.js'); const dir = path.join(__dirname, '..', 'academy'), errs = []; let hits = 0;
  for (const f of fs.readdirSync(dir).filter((x) => /\.(js|json)$/.test(x) && x !== 'canon.js')) {
    const src = fs.readFileSync(path.join(dir, f), 'utf8');
    // the text people read: string literals, split into sentences
    const strs = src.match(/'(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"|`(?:[^`\\]|\\.)*`/g) || [];
    for (const s0 of strs) { const s = s0.slice(1, -1).replace(/\\'/g, '\''); if (s.length < 12) continue;
      for (const [what, re, want] of CANON_CHECKS) { const m = s.match(re); if (!m) continue; const got = m.slice(1).find((x) => x != null); hits++; if (got && got.toLowerCase() !== want.toLowerCase()) errs.push(f + ': "' + s.slice(0, 140) + '" says ' + got + ', canon says ' + want + ' (' + what + ')'); } }
  }
  console.log('canon lines checked', hits);
  if (errs.length) { console.log([...new Set(errs)].join('\n')); process.exit(1); } console.log('no errors');
})();

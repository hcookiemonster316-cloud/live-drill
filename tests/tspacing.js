// covers academy/deescvar.js, academy/deesc.js, academy/talkstate.js, academy/watchlog.js (satisfaction 3 and 4,
// Mech-AI): repetition is spaced, and the spacing holds over a long run. A seeded 20-shift run (a de-escalation pick
// tried on every call, three to five calls a shift, at the shift's hours) fails if any encounter returns before its
// rest: 2, 4, 7, then 11 shifts by the times it has played. At shift 12 the cadet reloads (the save is kept) and at shift
// 16 starts a new game (the save is wiped, the spacing store pcSpace is not): an encounter played at shift 14 in the old
// career still rests in the new one. Line sets: a talkstate pool never repeats a line inside its rest, across 60 picks.
// No browser: the modules are plain ES modules.
const path = require('path'), url = require('url'); const A = (f) => url.pathToFileURL(path.join(__dirname, '..', 'academy', f)).href;
(async () => { const errs = []; let seed = 20; Math.random = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const store = {}; globalThis.localStorage = { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } };
  const V = await import(A('deescvar.js')); const ENC = ['lockout', 'citation', 'fender', 'teen', 'smoke', 'followed', 'garage', 'noise'].map((id) => ({ id }));
  const gapOf = (n) => [0, 2, 4, 7, 11][Math.max(0, Math.min(4, n | 0))]; /* deesc.js */
  { const src = require('fs').readFileSync(path.join(__dirname, '..', 'academy', 'deesc.js'), 'utf8'); if (!/const gapOf = \(n\) => \[0, 2, 4, 7, 11\]/.test(src)) errs.push('deesc.js gapOf is not 2, 4, 7, 11'); }
  let S = {}; const T = (n) => { const m = JSON.parse(store.pcSpace || '{}'); m.T = (m.T || 0) + 1; store.pcSpace = JSON.stringify(m); return m.T; }; /* watchlog.js start(): one tick a shift */
  const plays = {}; let gT = 0, base = 0;
  for (let sh = 0; sh < 20; sh++) { gT = T(); if (sh === 12) S = JSON.parse(JSON.stringify(S)); /* a reload: the save comes back as written */ if (sh === 16) { S = {}; base = 16; } /* a new game: shift numbers start over */
    const local = sh - base, hrs = [7, 10, 13, 16, 19, 22, 1].slice(0, 3 + (sh % 3));
    for (const h of hrs) { const e = V.pickEnc(S, ENC, local, h, gapOf); if (!e) continue; (plays[e.id] = plays[e.id] || []).push(gT); } }
  for (const [id, L] of Object.entries(plays)) for (let i = 1; i < L.length; i++) { const need = gapOf(i); if (L[i] - L[i - 1] < need) errs.push(id + ' came back after ' + (L[i] - L[i - 1]) + ' shifts on its play ' + (i + 1) + ' (rest ' + need + ') ' + JSON.stringify(L)); }
  const total = Object.values(plays).reduce((a, L) => a + L.length, 0); if (total < 12) errs.push('the run played only ' + total + ' encounters: the spacing test proves nothing');
  const carried = Object.entries(plays).filter(([, L]) => L.some((t) => t <= 16) && L.some((t) => t > 16)); if (!Object.values(S.deSeen || {}).some((z) => z.cr)) errs.push('the new game did not carry any encounter\'s spacing');
  if (Object.values(S.deSeen || {}).some((z) => z.cr && z.bk)) errs.push('a carried encounter opened on someone who remembers a cadet from another career');
  // line sets: talkstate pick never repeats inside its rest
  { const TSm = await import(A('talkstate.js')); const TS = TSm.installTalkState({ S: {}, hour: () => 12, wx: () => ({}) }); const pool = ['One.', 'Two.', 'Three.', 'Four.', 'Five.', 'Six.', 'Seven.', 'Eight.'], got = [];
    for (let i = 0; i < 60; i++) { TS.begin({ kind: 'talk' }); got.push(TS.pick('tspacing', pool)); }
    const rest = Math.min(6, pool.length - 1); for (let i = 1; i < got.length; i++) { const j = got.lastIndexOf(got[i], i - 1); if (j >= 0 && i - j <= rest) { errs.push('line "' + got[i] + '" came back after ' + (i - j) + ' picks (rest ' + rest + ')'); break; } } }
  console.log('plays', JSON.stringify(plays), 'carried', carried.map((c) => c[0]).join(','));
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0);
})();

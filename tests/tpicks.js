// spaced picks (owner rule 2026-12-27, "Repetition is spaced out"): game.js's rndS keeps each list's history in the save
// (S.pkH), plays every line before any repeats, rests a line longer the more it has played, and survives a save and
// reload; the six lists that used a bare random pick (Vance's ask, the cheer lines, the after-a-miss and act-miss lines,
// the correction lines, the traffic violations) go through it; and every de-escalation encounter has three takes, where
// a take of the other sex than the first has its own words for every button (no "sir" for a woman). Runs without a browser.
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..', 'academy') + '/'; const errs = [];
const g = fs.readFileSync(root + 'game.js', 'utf8'), m = g.match(/const rndS = (\(k, a, n\) => \{[^\n]*\});\n/);
if (!m) { console.log('ERRORS rndS is missing from game.js'); process.exit(1); }
['VANCE_ASK', 'CHEER_LINES', 'AFTER_NO', 'ACT_NO', 'CORRECT', 'VIOL'].forEach((n) => { if (new RegExp('\\brnd\\(' + n + '\\)').test(g)) errs.push(n + ' still uses a bare random pick'); if (!new RegExp("rndS\\('\\w+', " + n + '\\)').test(g)) errs.push(n + ' does not go through rndS'); });
const keys = [...g.matchAll(/rndS\('(\w+)', (\w+)\)/g)].reduce((o, x) => { (o[x[1]] = o[x[1]] || new Set()).add(x[2]); return o; }, {}); Object.keys(keys).forEach((k) => { if (keys[k].size > 1) errs.push('rndS key ' + k + ' is shared by ' + [...keys[k]].join(', ')); });
let seed = 7; Math.random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const run = (S, LNV) => new Function('S', 'LNV', 'return ' + m[1])(S, LNV || null);
for (const n of [3, 6, 11]) { const a = Array.from({ length: n }, (_, i) => 'line ' + i); let S = {}, pick = run(S); const out = [];
  for (let i = 0; i < n * 8; i++) { if (i === n * 3) { S = JSON.parse(JSON.stringify(S)); pick = run(S); } /* a save and reload halfway through */ out.push(pick('t', a)); }
  if (new Set(out.slice(0, n)).size !== n) errs.push(n + ' lines: a line repeated before every line had played: ' + out.slice(0, n).join(','));
  const last = {}; out.forEach((l, i) => { if (last[l] != null && i - last[l] < n - 1) errs.push(n + ' lines: ' + l + ' came back after ' + (i - last[l]) + ' picks'); last[l] = i; });
  const cnt = {}; out.forEach((l) => cnt[l] = (cnt[l] || 0) + 1); const c = Object.values(cnt); if (Math.max(...c) - Math.min(...c) > 1) errs.push(n + ' lines: uneven use ' + JSON.stringify(cnt)); }
(async () => { const { LV } = await import(root + 'linevar.js'), gt = fs.readFileSync(root + 'gametext.js', 'utf8'), vo = fs.readFileSync(root + 'voices.js', 'utf8');
  // a spaced line comes back changed: the second and third time it plays in other words, and every variant is for a line that exists
  { const S = {}, pick = run(S, LV), a = ['Close, but no.', 'Hm. No.'], out = []; for (let i = 0; i < 6; i++) out.push(pick('t', a)); if (new Set(out).size !== 6) errs.push('a returning line came back word for word: ' + out.join(' | '));
    const src = g + gt + vo, said = new Set(); { const { VOICES } = await import(root + 'voices.js'); Object.values(VOICES).forEach((v) => Object.values(v).forEach((a) => Array.isArray(a) && a.forEach((t) => said.add(t)))); } /* voices.js writes some lines in double quotes */ Object.keys(LV).forEach((k) => { if (!said.has(k) && !src.includes(JSON.stringify(k).slice(1, -1).replace(/'/g, "\\'")) && !src.includes(k.replace(/'/g, "\\'"))) errs.push('linevar has a variant for a line nobody says: ' + k); if (LV[k].some((v) => v === k)) errs.push('a variant repeats its line: ' + k); });
    { const { VOICES } = await import(root + 'voices.js'); const bare = []; Object.entries(VOICES).forEach(([who, v]) => ['p', 'r'].forEach((key) => (v[key] || []).forEach((t) => { if (!LV[t]) bare.push(who + ': ' + t); }))); if (bare.length) errs.push(bare.length + ' praise lines come back word for word (no linevar variant): ' + bare.slice(0, 4).join(' | ')); } /* Mech-AB: every speaker's praise, the regulars' too */
    if (/rnd\(tries \? V\.r : V\.p\)|rnd\(V\.p\)/.test(g)) errs.push('praise (V.p / V.r) still uses the per-session pick');
    const byName = run({}, null), seen = []; for (let i = 0; i < 4; i++) seen.push(byName('dg0', i % 2 ? ['b', 'a'] : ['a', 'b'], 1)); if (seen[0] === seen[1] || seen[2] === seen[3]) errs.push('a name-keyed pick does not rest the button it just offered: ' + seen.join(',')); }
  const { VAR } = await import(root + 'deescvar.js'), { SAYX } = await import(root + 'deescsay.js'), de = fs.readFileSync(root + 'deesc.js', 'utf8');
  Object.keys(SAYX).forEach((id) => { const vs = VAR[id] || [], b = de.match(new RegExp("\\{ id: '" + id + "'[^\\n]*")), bsex = b && /sex: 'f'/.test(b[0]) ? 'f' : 'm';
    if (vs.length < 2) errs.push(id + ' has ' + (1 + vs.length) + ' takes, not three'); const who = new Set(vs.map((v) => v.who)); if (who.size !== vs.length) errs.push(id + ': two takes share a person');
    vs.forEach((v, i) => { const sx = v.sex || bsex; if (sx !== bsex) { Object.keys(SAYX[id]).forEach((k) => { if (!(v.sayx && v.sayx[k])) errs.push(id + ' take ' + (i + 2) + ' (' + v.who + ') has no words of its own for ' + k); }); if (!v.why) errs.push(id + ' take ' + (i + 2) + ' has no why in its pronouns'); }
      const all = JSON.stringify([v.sayx, v.key, v.better, v.same, v.worse, v.win, v.lose]); if (sx === 'f' && /\bsir\b/i.test(JSON.stringify(v.sayx || {}))) errs.push(id + ' take ' + (i + 2) + ' calls her sir in a button'); if (sx === 'm' && /\bma'am\b/i.test(JSON.stringify(v.sayx || {}).replace(/\\'/g, "'"))) errs.push(id + ' take ' + (i + 2) + ' calls him ma\'am in a button'); if (!all) errs.push('empty take'); }); });
  // a take's time of day matches the clock, and once every take has played the same person comes back and remembers you
  { const { installDeesc } = await import(root + 'deesc.js'), S = {}; let hr = 0; const D = installDeesc({ S, hr: () => hr, esc: (x) => x }); await new Promise((r) => setTimeout(r, 400)); let backs = 0;
    for (let sh = 1; sh < 120; sh++) { hr = (sh * 5 + (sh >> 3)) % 24; const sk0 = Object.fromEntries(Object.entries(S.deSeen || {}).map(([k, v]) => [k, v.sk || 0])), e = D.pick(sh); if (!e) continue; const z = S.deSeen[e.id]; z.sk0 = sk0[e.id] >= 3; if (!D.fits(e.id, z.v, hr)) errs.push(e.id + ' take ' + (z.v + 1) + ' played at ' + hr + ':00, outside its time of day'); if (z.bk) { backs++; if (Math.min(...z.t) < 1 && z.t[z.v] > 1 && !z.sk0) errs.push(e.id + ': a take came back before take ' + (z.t.indexOf(0) + 1) + ' had played'); } }
    if (!backs) errs.push('nobody came back after every take had played');
    const b = D.back({ crisis: 0, id: 'lockout' }, 'win'), c = D.back({ crisis: 1, id: 'garage' }, 'lose'); if (!(b.t < 0 && /last time/i.test(b.line))) errs.push('a person you talked down does not remember it kindly: ' + JSON.stringify(b)); if (!(c.t > 0 && c.line)) errs.push('a crisis you lost does not come back harder'); }
  console.log('takes', Object.keys(VAR).map((k) => k + ':' + (1 + VAR[k].length)).join(' '));
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0); })();

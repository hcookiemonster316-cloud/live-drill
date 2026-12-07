// natural speech (the conversation research, 2026-11-30): people talk like people, nobody recites the course, and
// nothing a whole cast shares gives away that one writer wrote it. Counts each problem across every spoken line in
// academy/; a file on the CLEAN list must have none, and the game-wide count of each may only go down (BUDGET is the
// ceiling; lower it as the rewrite lands). Runs without a browser.
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '..', 'academy'), errs = [];
// [speaker, 'line'] pairs; the first item is a speaker id, not a line type
const SP = /\[\s*'([a-z@][\w@-]*)'\s*,\s*'((?:[^'\\]|\\.)*)'\s*[\],]/g, OPT = /\bt:\s*'((?:[^'\\]|\\.)*)'/g;
const NOT = new Set(['narr', 'choice', 'fx', 'q', 'beat', 'look', 'statement', 'interrupt', '@think', 'sfx', 'cine', 'cam', 'wait', 'toast', 'set', 'go', 'give', 'mood', 'aside']);
// textbook voice, stapled morals and the fan club
const BAN = [/Something from class/i, /The book in my head/i, /Lesson kicks in/i, /From class:/, /does the course say/i, /\bLesson:/, /That's the job\b/i, /\bNobody ever\b/i, /first person (who|to)\b/i, /Nobody asks/i, /nobody'?s ever/i, /Remember this:/];
const POLICE = /^(castillo|walsh|park|lassiter|whitfield|duarte|saito|carrasco|wells|moreau|vargas|bramlett|navarro|pike|okonkwo|railcop|swatkeel|sropak|brtdrake|hoimoss|negvale|propoff|rtech|marmercer|pio|sam|bell|detrourke|disp|dispatch|velvet|hale|winnie|coleman|sloane|benavides|lourdes|margo|nadia|sgt|radio|you|@you|partner|unit|ia|cover|mentor|ptn)/; // on the police (or fire) radio
const YEARS = /^(\([^)]*\)\s*)?(Twenty|Thirty|Forty|Fifty|Sixty|Ten|Fifteen|Eleven|Twelve|Nineteen|Twenty-\w+|Thirty-\w+|Forty-\w+|\d+)\s+years\b/i;
const CLEAN = (process.env.NAT_CLEAN || '').split(',').filter(Boolean).concat(['callvoice.js', 'variety.js', 'cartalk.js', 'topics.js', 'partners.js', 'voices.js', 'temper.js', 'npcgen.js']);
// game-wide ceilings (2026-11-30 baseline: banned 35, years 168, long 516, radioCiv 121, label 502, tag 9, okok 11)
const BUDGET = { banned: 0, factSeam: 0, radioCiv: 0, label: 3, long: 18, years: 2, tag: 7, okok: 1, everytime: 8, donttell: 1 }; // ceilings: lower them as lines get rewritten
const tot = {}, perF = {}, ex = {};
const add = (f, k, t) => { tot[k] = (tot[k] || 0) + 1; (perF[f] = perF[f] || {})[k] = (perF[f][k] || 0) + 1; (ex[k] = ex[k] || []).push(f + ': "' + t.slice(0, 80) + '"'); };
function judge(f, who, t) { if (!/\s/.test(t)) return; add(f, 'speech', t);
  if (BAN.some((r) => r.test(t))) add(f, 'banned', t);
  if (/over the radio/i.test(t) && who && !POLICE.test(who)) add(f, 'radioCiv', t);
  if (t.replace(/^\([^)]*\)\s*/, '').split(/\s+/).filter(Boolean).length > 25) { add(f, 'long', t); if (process.env.SHOWLONG) console.log('LONG', f, t); }
  if (/\{f\}/.test(t)) add(f, 'factSeam', t);
  if (YEARS.test(t)) add(f, 'years', t);
  if (/\b(Mostly|Barely|Probably|Twice)\.\s*$/.test(t)) add(f, 'tag', t);
  if (/Okay\. Okay\./.test(t)) add(f, 'okok', t);
  if (/\bEvery time\.\s*$/.test(t)) add(f, 'everytime', t);
  if (/Don'?t tell anybody/i.test(t)) add(f, 'donttell', t); }
// pools of plain strings (callers, partners, regulars, temperaments): the named top-level consts are loaded as data
// (imports stripped, the file copied to a temp module) and every string of 3+ words in them is a line
const POOLS = { 'callvoice.js': ['YOU_WAY', 'YOU_ARGUE', 'YOU_MID', 'YOU_WRAP', 'YOU_COVER', 'WAY_REPLY', 'LAST_WORD', 'ENDS_ANY', 'ENDS_KIND', 'PARTNER_REACT'], 'voices.js': ['VOICES', 'ANYONE', 'OWN'], 'temper.js': ['TEMPERS'], 'cartalk.js': ['STORIES', 'PLACE', 'CUT', 'AFTER'], 'topics.js': ['PERSON_SAY', 'ODD_SAY'], 'npcgen.js': [] };
const os = require('os'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nat-'));
const deep = (o) => (Array.isArray(o) ? o.flatMap(deep) : o instanceof RegExp ? [] : o && typeof o === 'object' ? Object.values(o).flatMap(deep) : typeof o === 'string' && o.split(/\s+/).length >= 3 ? [o] : []);
async function poolStrings(f, names) { if (!names.length) return []; let src = fs.readFileSync(path.join(dir, f), 'utf8').replace(/^import\s*\{([^}]*)\}[^;]*;/gm, (_, ns) => ns.split(',').map((x) => x.trim().split(/\s+as\s+/).pop()).filter(Boolean).map((x) => 'const ' + x + ' = STUB;').join('\n')).replace(/^import[^;]*;/gm, '').replace(/^export (const|function|let)/gm, '$1');
  const have = names.filter((n) => new RegExp('^const ' + n + '\\b', 'm').test(src)); const out = path.join(tmp, f.replace(/\.js$/, '.mjs')); fs.writeFileSync(out, 'const STUB = new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => \'\' : k === \'then\' ? undefined : STUB), apply: () => STUB });\n' + src + '\nexport { ' + have.join(', ') + ' };\n');
  try { const M = await import(out); return have.flatMap((n) => deep(M[n])); } catch (e) { errs.push(f + ': its line pools could not be read (' + e.message.slice(0, 80) + ')'); return []; } }
(async () => {
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.js'))) {
  const src = fs.readFileSync(path.join(dir, f), 'utf8'); let m; SP.lastIndex = 0;
  while ((m = SP.exec(src))) { const who = m[1], t = m[2].replace(/\\'/g, '\''); if (NOT.has(who)) continue; judge(f, who, t); }
  if (POOLS[f]) (await poolStrings(f, POOLS[f])).forEach((t) => judge(f, null, t));
  OPT.lastIndex = 0; while ((m = OPT.exec(src))) { const t = m[1]; add(f, 'opts', t); if (/^(Ask|Tell|Suggest|Offer)\b/.test(t) && !/^[^{}]{0,40}say:\s*[[\x27"]/.test(src.slice(m.index + m[0].length))) add(f, 'label', t); } /* an option with a say line shows that line, not its label */
}
for (const f of CLEAN) { const p = perF[f] || {}; for (const k of ['banned', 'factSeam', 'years', 'long', 'radioCiv', 'label', 'tag', 'okok', 'everytime', 'donttell']) if (p[k]) errs.push(f + ' is on the clean list but has ' + p[k] + ' ' + k + ': ' + ex[k].filter((x) => x.startsWith(f)).slice(0, 2).join(' | ')); }
for (const k in BUDGET) if ((tot[k] || 0) > BUDGET[k]) errs.push(k + ': ' + tot[k] + ' over the ceiling of ' + BUDGET[k] + ' (e.g. ' + (ex[k] || []).slice(0, 2).join(' | ') + ')');
// partners never share a line (rec 14): the same words from Walsh and Park erase both
{ const vs = fs.readFileSync(path.join(dir, 'variety.js'), 'utf8'), seen = {}; for (const k of ['walsh', 'park', 'castillo']) { const i = vs.indexOf(k + ': {'), j = vs.indexOf('\n', vs.indexOf('idle:', i)); if (i < 0) continue; for (const s of (vs.slice(i, j).match(/"((?:[^"\\]|\\.)*)"/g) || [])) { if (seen[s] && seen[s] !== k) errs.push('partners share a line: ' + s.slice(0, 60)); seen[s] = k; } } }
console.log('natural speech:', JSON.stringify(tot));
if (process.argv[2] === '-v') for (const k in ex) if (k !== 'speech' && k !== 'opts') console.log(k + ':\n  ' + ex[k].slice(0, 40).join('\n  '));
if ((tot.speech || 0) < 3000) errs.push('found only ' + tot.speech + ' spoken lines; the patterns may have broken');
console.log(errs.length ? 'ERRORS ' + errs.slice(0, 14).join(' / ') + (errs.length > 14 ? ' / and ' + (errs.length - 14) + ' more' : '') : 'no errors'); process.exit(errs.length ? 1 : 0); })();

// the voice guide (STYLE.md), checked: every line the four main characters speak, across the game's source, keeps
// their voice. No exclamation marks or shouted capitals for Castillo, Walsh, Park or Lassiter; each has a longest
// sentence; Castillo uses no slang or pet names; Lassiter never curses or threatens out loud. Runs without a browser.
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '..', 'academy'), errs = [];
const MAX = { castillo: 28, lassiter: 24, walsh: 22, park: 18, whitfield: 12, duarte: 15, saito: 16, carrasco: 16, wells: 18, moreau: 24, vargas: 30, bramlett: 30 };
const LOUD = new Set(['vargas', 'bramlett']); // the district casts who may raise their voice
const ACR = new Set(['BOLO', 'DUI', 'ABS', 'ESC', 'TCS', 'FDLE', 'EMS', 'CPR', 'SWAT', 'HOI', 'BRT', 'SRO', 'GPS', 'ATM', 'VIN', 'CAD', 'SUV', 'DMV', 'EVOC', 'FTO', 'NCIC', 'FCIC', 'CCTV', 'DNA', 'EMT', 'ICU', 'MPH', 'SOCE', 'FHP', 'AED', 'ATF', 'FBI', 'DOA', 'III']);
const RX = /\[\s*'(castillo|walsh|park|lassiter|whitfield|duarte|saito|carrasco|wells|moreau|vargas|bramlett)'\s*,\s*'((?:[^'\\]|\\.)*)'\s*[\],]/g;
let n = 0; const per = {};
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.js'))) {
  const src = fs.readFileSync(path.join(dir, f), 'utf8'); let m;
  while ((m = RX.exec(src))) { const who = m[1], t = m[2].replace(/\\'/g, '\''); if (!/\s/.test(t)) continue; n++; per[who] = (per[who] || 0) + 1; // a single word is a place or a key, not a line
    const where = f + ': ' + who + ': "' + t.slice(0, 70) + (t.length > 70 ? '...' : '') + '"';
    if (t.indexOf('!') >= 0 && !LOUD.has(who)) errs.push('exclamation mark: ' + where);
    const caps = (t.replace(/\b[A-Z]{2,4}[- ]?\d[0-9A-Z]*\b/g, '').match(/\b[A-Z]{3,}\b/g) || []) /* a plate (FLM 34K) isn't shouting */.filter((w) => !ACR.has(w)); if (caps.length && !LOUD.has(who)) errs.push('shouted capitals (' + caps.join(',') + '): ' + where);
    for (const s of t.replace(/^\([^)]*\)\s*/, '').split(/(?<=[.?])\s+/)) { const w = s.split(/\s+/).filter(Boolean).length; if (w > MAX[who]) errs.push('sentence of ' + w + ' words (max ' + MAX[who] + '): ' + where); }
    if (who === 'castillo' && /\b(gonna|wanna|gotta|dude|buddy|kiddo|sweetie|honey)\b/i.test(t)) errs.push('slang or a pet name: ' + where);
    if (who === 'lassiter' && /\b(damn|hell|shut up|kill you|you'?ll regret|or else)\b/i.test(t)) errs.push('Lassiter curses or threatens: ' + where);
  }
}
// your own voice on calls (callvoice.js): plain and polite, no exclamation marks, no sentence over 22 words; and the
// partners' quiz reactions there keep their own limits
const cvSrc = fs.readFileSync(path.join(dir, 'callvoice.js'), 'utf8');
const pool = (name) => { const m = cvSrc.match(new RegExp('export const ' + name + ' = (\\{[\\s\\S]*?\\n\\});')); return m ? Function('return ' + m[1])() : null; };
const lines = (o) => (Array.isArray(o) ? o.flatMap(lines) : o && typeof o === 'object' ? Object.values(o).flatMap(lines) : typeof o === 'string' ? [o] : []);
const chk = (who, t, max, loud) => { n++; per[who] = (per[who] || 0) + 1; const where = 'callvoice.js: ' + who + ': "' + t.slice(0, 70) + '"'; if (!loud && t.indexOf('!') >= 0) errs.push('exclamation mark: ' + where);
  for (const s of t.replace(/^\([^)]*\)\s*/, '').split(/(?<=[.?])\s+/)) { const w = s.split(/\s+/).filter(Boolean).length; if (w > max) errs.push('sentence of ' + w + ' words (max ' + max + '): ' + where); } };
for (const P of ['YOU_WAY', 'YOU_ARGUE', 'YOU_MID', 'YOU_WRAP', 'YOU_COVER']) { const o = pool(P); if (!o) { errs.push('callvoice.js: ' + P + ' not found'); continue; } lines(o).forEach((t) => chk('you', t, 22)); }
{ const pr = pool('PARTNER_REACT'); if (!pr) errs.push('callvoice.js: PARTNER_REACT not found'); else for (const k of Object.keys(pr)) lines(pr[k]).forEach((t) => chk(k, t, MAX[k] || 22)); }
// the partners' own stories (partners.js) name the speaker by a short variable, [w, '...'] for Walsh, [p, ...] for Park
// and [c, ...] for Castillo; their lines keep the same limits (PLAN100 item 39)
{ const ps = fs.readFileSync(path.join(dir, 'partners.js'), 'utf8'), WHO = { w: 'walsh', p: 'park', c: 'castillo' };
  for (const m of ps.matchAll(/\[(w|p|c), '((?:[^'\\]|\\.)*)'\]/g)) { const who = WHO[m[1]], t = m[2].replace(/\\'/g, '\''); if (!/\s/.test(t)) continue; chk(who, t, MAX[who], false);
    if (who === 'castillo' && /\b(gonna|wanna|gotta|dude|buddy|kiddo|sweetie|honey)\b/i.test(t)) errs.push('slang or a pet name: partners.js: ' + t.slice(0, 60)); }
  for (const m of ps.matchAll(/reply: \[\['((?:[^'\\]|\\.)*)'\]/g)) { const t = m[1].replace(/\\'/g, '\''); if (/\s/.test(t) && t.indexOf('!') >= 0) errs.push('exclamation mark in a partner ending: ' + t.slice(0, 60)); } }
// the cadet in the car (dialogue plan item 95): your lines in your partner's stories ("> ...") and the check-in answers
// keep the cadet's rules: no exclamation marks, no sentence over 22 words
{ const cs = require('fs').readFileSync(__dirname + '/../academy/cartalk.js', 'utf8'); let k = 0; for (const m of cs.matchAll(/'> ((?:[^'\\]|\\.)*)'|\['(?:fine|real|later)', '[^']*', '((?:[^'\\]|\\.)*)'\]/g)) { const t = (m[1] != null ? m[1] : m[2]).replace(/\\'/g, '\''); k++; chk('cadet', t, 22); } if (k < 30) errs.push('cartalk.js: cadet lines not found (' + k + ')'); }
// the regulars (PLAN100 item 39): the ten most-heard townspeople each keep a rule. Quiet ones never exclaim; each has
// a longest sentence; and a pet name belongs to the one who says it (Ruth's "dear", Dot's "hon", Velvet's "sugar",
// "honey", "hon" and "baby"), so a line that borrows another regular's word reads as written for the wrong person.
{ const REG = { vance: { max: 22, quiet: 1 }, okafor: { max: 22, quiet: 1 }, velvet: { max: 26, quiet: 1 }, navarro: { max: 24 }, earl: { max: 24 },
    pike: { max: 24 }, delgado: { max: 20 }, pruitt: { max: 22 }, dot: { max: 22 }, ruth: { max: 22 } };
  const PET = { dear: ['ruth'], hon: ['dot', 'velvet'], honey: ['velvet'], sugar: ['velvet'], baby: ['velvet'] };
  const RR = new RegExp("\\[\\s*'(" + Object.keys(REG).join('|') + ")'\\s*,\\s*'((?:[^'\\\\]|\\\\.)*)'\\s*[\\],]", 'g'); let rn = 0;
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.js'))) {
    for (const m of fs.readFileSync(path.join(dir, f), 'utf8').matchAll(RR)) { const who = m[1], r = REG[who], t = m[2].replace(/\\'/g, '\''); if (!/\s/.test(t)) continue; rn++;
      const where = f + ': ' + who + ': "' + t.slice(0, 60) + '"';
      if (r.quiet && t.indexOf('!') >= 0) errs.push('exclamation mark from a quiet regular: ' + where);
      for (const s of t.replace(/^\([^)]*\)\s*/, '').split(/(?<=[.?!])\s+/)) { const w = s.split(/\s+/).filter(Boolean).length; if (w > r.max) errs.push('sentence of ' + w + ' words (max ' + r.max + '): ' + where); }
      for (const [w, own] of Object.entries(PET)) if (!own.includes(who) && new RegExp('\\b' + w + '\\b', 'i').test(t)) errs.push('"' + w + '" belongs to ' + own.join(' and ') + ': ' + where); } }
  per.regulars = rn; if (rn < 400) errs.push('found only ' + rn + ' regulars\' lines'); }
console.log('checked', n, 'lines', JSON.stringify(per)); if (n < 200) errs.push('found only ' + n + ' lines; the pattern may have broken');
// the rule database (dialogue plan item 102): partner, opener and unit lines keep the officers' rules too (no
// exclamation marks, no sentence over 24 words); passers-by and kids may exclaim
import('../academy/lines.js').then((m) => { for (const l of m.LINES) { const w = [].concat(l.who); if (!w.some((x) => /^(partner|opener|unit)$/.test(x))) continue; for (const t of [].concat(l.say)) chk('lines', t.split('|').pop().replace(/\{\w+\}/g, 'Palm Street'), 24); }
console.log(errs.length ? 'ERRORS ' + errs.slice(0, 12).join(' / ') + (errs.length > 12 ? ' / and ' + (errs.length - 12) + ' more' : '') : 'no errors'); process.exit(errs.length ? 1 : 0); });

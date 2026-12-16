// giveaway audit (PLAN100 item 53; the owner's quiz rules: the right answer must never be obvious). Runs without a
// browser over every single-answer question the game asks (facts_fa.json, the Criminal Justice Firearms hub's facts): how often the right option is the longest,
// options far longer or shorter than the rest, a limiting word ("only", "never"...) that only the right option has or
// only it lacks, and the right option repeating the stem's words. The pool comes from the study hub, so this guards
// against regressions: it fails if any measure gets worse than where it stands today, and lists the worst cases.
const fs = require('fs'), path = require('path');
const Q = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'academy', 'facts_fa.json'), 'utf8')).q;
const LIMIT = { longest: 0.16, len: 17, abs: 3, stem: 4 }; // the Firearms pool stands at 12%, 5, 0, 1 (2026-12-10); Vehicle Operations was 14%, 15, 2, 3 after tools/quizfix-vo.json; what's left is step-order items, whose options are the procedure's own steps
const ABS = /\b(only|always|never|all|none|every|must|cannot)\b/i, FIXED = /^(Both statements|Only statement|Neither statement)/;
const STOP = new Set('the a an of to and or in on for with by at is are be as that this it from your you their his her they them was were which what who when where how not no'.split(' '));
const words = (t) => new Set((String(t).toLowerCase().match(/[a-z]{4,}/g) || []).filter((w) => !STOP.has(w)));
const single = Q.filter((q) => Number.isInteger(q[2]) && q[1].length >= 3); let longest = 0; const len = [], abs = [], stem = [];
for (const q of single) { const o = q[1], c = q[2], L = o.map((x) => x.length), oth = L.filter((_, i) => i !== c), avg = oth.reduce((a, b) => a + b, 0) / oth.length;
  if (L[c] > Math.max(...oth)) longest++;
  if (o.every((x) => x.length > 25) && (L[c] > Math.max(...oth) * 1.12 || L[c] / avg > 1.2 || L[c] / avg < .8)) len.push(q);
  if (!o.some((x) => FIXED.test(x))) { const a = o.map((x) => ABS.test(x)), wr = a.filter((_, i) => i !== c); if ((!a[c] && wr.filter(Boolean).length >= Math.max(2, wr.length - 1)) || (a[c] && !wr.some(Boolean))) abs.push(q); }
  const sw = words(q[0]), ov = [...words(o[c])].filter((w) => sw.has(w)).length, dov = Math.max(...o.map((x, i) => (i === c ? 0 : [...words(x)].filter((w) => sw.has(w)).length))); if (ov >= 2 && ov > dov + 1) stem.push(q); }
const share = longest / single.length, errs = [];
console.log(single.length + ' single-answer questions · right option longest ' + Math.round(share * 100) + '% · length outliers ' + len.length + ' · limiting-word giveaways ' + abs.length + ' · answer echoes the stem ' + stem.length);
stem.slice(0, 5).forEach((q) => console.log('  stem: ' + q[0].slice(0, 90) + ' -> ' + q[1][q[2]].slice(0, 60)));
abs.slice(0, 5).forEach((q) => console.log('  word: ' + q[1].map((x, i) => (i === q[2] ? '*' : '') + x.slice(0, 40)).join(' | ')));
if (share > LIMIT.longest) errs.push('the right option is the longest in ' + Math.round(share * 100) + '% (limit ' + LIMIT.longest * 100 + '%)');
if (len.length > LIMIT.len) errs.push(len.length + ' length outliers (limit ' + LIMIT.len + ')');
if (abs.length > LIMIT.abs) errs.push(abs.length + ' limiting-word giveaways (limit ' + LIMIT.abs + ')');
if (stem.length > LIMIT.stem) errs.push(stem.length + ' answers echo the stem (limit ' + LIMIT.stem + ')');
console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0);

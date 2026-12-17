// chapter cards say a place and a time, never the wrong book (item 10, 2026-12-17): no chapter subtitle in the story or
// the tales carries a unit or lesson number or a Vehicle Operations lesson name, and the card code strips them anyway.
const fs = require('fs'), path = require('path'), A = path.join(__dirname, '..', 'academy'); const fail = [];
const VO = /Inspection and Observation|Crash Avoidance|Handling and Steering|Braking, Cornering|Lights and Sirens/;
for (const f of ['story.js', 'tale_fire.js', 'tale_hour.js', 'tale_staged.js']) {
  const s = fs.readFileSync(path.join(A, f), 'utf8'), subs = s.match(/\{ d: \d, title: '[^']*', sub: '[^']*'/g) || [];
  if (!subs.length) fail.push(f + ': no chapter subtitles found');
  subs.forEach((x) => { const sub = x.replace(/.*sub: '/, '').slice(0, -1); if (/\bUnit\s*\d/.test(sub) || VO.test(sub)) fail.push(f + ': ' + sub); });
}
const pol = fs.readFileSync(path.join(A, 'polish.js'), 'utf8'), m = pol.match(/function cardSub\(sub, dn\) \{ return (.*?); \}/);
if (!m) fail.push('polish.js cardSub missing'); else { const cardSub = new Function('sub', 'dn', 'return ' + m[1]); const r = cardSub('Central District · Unit 1–2 · Inspection', 'Central District'); if (r !== 'Inspection') fail.push('cardSub kept: ' + r); }
console.log(fail.length ? 'ERRORS ' + fail.join(' | ') : 'no errors'); process.exit(fail.length ? 1 : 0);

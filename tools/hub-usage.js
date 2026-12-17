// Totals the Firearms hub's anonymous usage records into one summary for later improvements.
// Input: a JSON export of /hub/fa (firebase database:get /hub/fa). Output: data/hub-firearms.json.
// No account ids leave this script; any tool, lesson, format or day seen by fewer than MIN people is dropped.
// Usage: node tools/hub-usage.js fa.json data/hub-firearms.json
const fs = require('fs');
const MIN = 5, DAYS = 30;
const src = JSON.parse(fs.readFileSync(process.argv[2], 'utf8') || 'null') || {};
const use = src.use || {}, pick = src.pick || {};
const ymd = (d) => d.toISOString().slice(0, 10).replace(/-/g, '');
const cut = ymd(new Date(Date.now() - DAYS * 864e5));
const med = (a, p) => { a = a.filter((x) => typeof x === 'number').sort((x, y) => x - y); return a.length ? a[Math.min(a.length - 1, Math.floor(a.length * p))] : null; };
const bump = (o, k, f) => { o[k] = o[k] || f(); return o[k]; };

const byDay = {}, tools = {}, dead = {}, lessons = {}, formats = {}, loads = { p: [], t: [], d: [] }, errs = {}, people = new Set();
let answered = 0, right = 0, sessions = 0, minutes = 0, errors = 0, installed = new Set();
for (const uid of Object.keys(use)) {
  for (const d of Object.keys(use[uid] || {})) {
    if (!/^20[0-9]{6}$/.test(d) || d < cut) continue; const r = use[uid][d] || {}; people.add(uid);
    const day = bump(byDay, d, () => ({ people: new Set(), sessions: 0, minutes: 0, answered: 0, right: 0, dev: { p: 0, t: 0, d: 0 } }));
    day.people.add(uid); day.sessions += r.ses || 0; day.minutes += r.min || 0; day.answered += r.qa || 0; day.right += r.qr || 0; if (day.dev[r.dev] != null) day.dev[r.dev]++;
    sessions += r.ses || 0; minutes += r.min || 0; answered += r.qa || 0; right += r.qr || 0; errors += r.err || 0; if (r.sa) installed.add(uid);
    if (typeof r.ld === 'number' && loads[r.dev]) loads[r.dev].push(r.ld);
    for (const [k, v] of Object.entries(r.tl || {})) { const t = bump(tools, k, () => ({ people: new Set(), opens: 0, minutes: 0 })); t.people.add(uid); t.opens += v.n || 0; t.minutes += (v.s || 0) / 60; }
    for (const [k, v] of Object.entries(r.dead || {})) { const t = bump(dead, k, () => ({ people: new Set(), n: 0 })); t.people.add(uid); t.n += v || 0; }
    for (const [m, into] of [[r.ls, lessons], [r.fmt, formats]]) for (const [k, v] of Object.entries(m || {})) { const t = bump(into, k, () => ({ people: new Set(), answered: 0, right: 0 })); t.people.add(uid); t.answered += v.a || 0; t.right += v.r || 0; }
    for (const m of Object.values(r.em || {})) { const t = bump(errs, String(m).slice(0, 120), () => ({ people: new Set(), n: 0 })); t.people.add(uid); t.n++; }
  }
}
const keep = (o, f) => Object.fromEntries(Object.entries(o).filter(([, v]) => v.people.size >= MIN).map(([k, v]) => [k, f(v)]).sort((a, b) => (b[1].people || 0) - (a[1].people || 0)));
const pct = (a, b) => (b ? Math.round(1000 * a / b) / 10 : null);
const out = {
  about: 'Anonymous usage of the Firearms Study Hub app (people who turned on sharing), last ' + DAYS + ' days. No account ids; groups under ' + MIN + ' people dropped. Lesson keys: u<unit>l<lesson>. Question keys are the hub qid (hash of stem and options).',
  updated: new Date().toISOString(),
  people: people.size, enough: people.size >= MIN,
  totals: people.size >= MIN ? { sessions, minutes, answered, firstTryRightPct: pct(right, answered), errors, installedPeople: installed.size } : null,
  loadMs: Object.fromEntries(Object.entries(loads).filter(([, a]) => a.length >= MIN).map(([k, a]) => [k === 'p' ? 'phone' : k === 't' ? 'tablet' : 'desktop', { median: med(a, 0.5), p90: med(a, 0.9), n: a.length }])),
  days: Object.fromEntries(Object.entries(byDay).filter(([, v]) => v.people.size >= MIN).sort().map(([k, v]) => [k, { people: v.people.size, sessions: v.sessions, minutes: v.minutes, answered: v.answered, firstTryRightPct: pct(v.right, v.answered), phone: v.dev.p, tablet: v.dev.t, desktop: v.dev.d }])),
  tools: keep(tools, (v) => ({ people: v.people.size, opens: v.opens, minutes: Math.round(v.minutes) })),
  quickBackOuts: keep(dead, (v) => ({ people: v.people.size, n: v.n })),
  lessons: keep(lessons, (v) => ({ people: v.people.size, answered: v.answered, firstTryRightPct: pct(v.right, v.answered) })),
  formats: keep(formats, (v) => ({ people: v.people.size, answered: v.answered, firstTryRightPct: pct(v.right, v.answered) })),
  errors: keep(errs, (v) => ({ people: v.people.size, n: v.n })),
  // class first picks per question (already shown to cadets in the app): n = first tries, oK = how many picked option K
  questions: Object.fromEntries(Object.entries(pick).filter(([, v]) => v && (v.n || 0) >= MIN).sort((a, b) => b[1].n - a[1].n))
};
fs.mkdirSync(require('path').dirname(process.argv[3]), { recursive: true });
fs.writeFileSync(process.argv[3], JSON.stringify(out, null, 1) + '\n');
console.log('people', out.people, '| days', Object.keys(out.days).length, '| tools', Object.keys(out.tools).length, '| questions', Object.keys(out.questions).length);

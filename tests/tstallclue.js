// When a case stalls, something walks through the door first (stallclue.js, journey 111). No browser: every story's
// chapters get an event in that story's own trouble at the step's place, with a case-file note naming the place; a side
// case gets a call from its person; no place means no event (pacing.js falls back to its plain hint); and pacing.js asks
// the event first and the hint second.
const url = require('url'), path = require('path'), fs = require('fs');
const mod = (f) => import(url.pathToFileURL(path.resolve(__dirname, '../academy/' + f)).href);
(async () => { const errs = [], M = await mod('stallclue.js'), D = await mod('dqdata.js'), titles = Object.keys(D.DQ_MAIN), seen = new Set();
  titles.forEach((t, i) => { const ev = M.eventFor({ title: t, side: false }, { goal: 'x' }, 'Rosa\'s Bodega', 1, null); if (!ev) { errs.push('no event for ' + t); return; }
    if (ev.who !== 'Dispatch' || !/^Eastside units, /.test(ev.line) || ev.line.indexOf('Rosa\'s Bodega') < 0 || ev.note.indexOf('Rosa\'s Bodega') < 0 || ev.note.indexOf(t) !== 0) errs.push('event for ' + t + ' does not point at the place: ' + JSON.stringify(ev));
    if (/\b(he|she|his|her)\b/i.test(ev.line)) errs.push('a stall event guesses a pronoun: ' + ev.line); seen.add(ev.line); });
  if (seen.size !== 4) errs.push('the four stories do not each have their own trouble: ' + seen.size);
  const sv = M.eventFor({ title: 'Earl\'s Ghost Car', side: true }, { goal: 'x' }, 'Big Earl\'s Auto', 1, { name: 'Big Earl' }); if (!sv || sv.who !== 'Big Earl' || !/^\(on your work cell\)/.test(sv.line) || sv.note.indexOf('Big Earl\'s Auto') < 0) errs.push('a side case\'s person does not call from the place: ' + JSON.stringify(sv));
  if (M.eventFor({ title: 'First Watch' }, { goal: 'x' }, null, 0)) errs.push('an event with no place'); if (M.eventFor({ title: 'x', side: true }, {}, 'Gas & Go', 1, null)) errs.push('a side event with nobody to call');
  const pc = fs.readFileSync(path.resolve(__dirname, '../academy/pacing.js'), 'utf8'); if (!/hinted === 1\) stallEvent\(\); else say\(hint\(\)\)/.test(pc)) errs.push('pacing.js does not try the event before the hint');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0); })();

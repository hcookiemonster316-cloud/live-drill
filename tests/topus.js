// the soundtrack in Opus (optimization rec 3): every MP3 has an Opus twin rendered from the same score, smaller in total;
// Chromium picks Opus; an Opus cue decodes to the same length as its MP3; a missing Opus file falls back to its MP3
// alone; an Opus file that won't decode turns Opus off and the MP3 plays; ?mp3 forces MP3
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const DIR = path.join(__dirname, '..', 'academy', 'music');
(async () => { const errs = [];
  const mp3 = fs.readdirSync(DIR).filter((f) => f.endsWith('.mp3')), miss = mp3.filter((f) => !fs.existsSync(path.join(DIR, f.replace(/\.mp3$/, '.opus'))));
  const sz = (ext) => fs.readdirSync(DIR).filter((f) => f.endsWith(ext)).reduce((n, f) => n + fs.statSync(path.join(DIR, f)).size, 0), m = sz('.mp3'), o = sz('.opus');
  console.log(mp3.length + ' MP3s, Opus missing for ' + miss.length + '; MP3 ' + (m / 1048576).toFixed(1) + ' MB, Opus ' + (o / 1048576).toFixed(1) + ' MB');
  if (miss.length) errs.push('no Opus for: ' + miss.slice(0, 6).join(' ')); if (!(o < m * .75)) errs.push('Opus is not at least a quarter smaller');
  const b = await chromium.launch(); const ctx = await b.newContext(); const a = await ctx.newPage(); a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:8765/academy/?mock&skiptitle');
  const r = await a.evaluate(async () => { const s = await import('./score.js'), ac = new OfflineAudioContext(2, 48000, 48000);
    const op = s.AEXT, oc = await s.fetchDecode(ac, 'brief_cue'), mp = await new Promise((ok, no) => fetch('music/brief_cue.mp3').then((x) => x.arrayBuffer()).then((x) => ac.decodeAudioData(x, ok, no)));
    return { op, o: oc && oc.duration, m: mp && mp.duration, after: s.AEXT }; });
  console.log('pick', r.op, 'brief cue', r.o && r.o.toFixed(2), 's opus vs', r.m && r.m.toFixed(2), 's mp3');
  if (r.op !== '.opus') errs.push('Chromium did not pick Opus'); if (!r.o || Math.abs(r.o - r.m) > .3) errs.push('the Opus cue is not the MP3 cue\'s length'); if (r.after !== '.opus') errs.push('a good Opus decode turned Opus off');
  // a missing Opus file: its MP3 alone, Opus stays on
  await a.route('**/music/mood_hope.opus', (rt) => rt.fulfill({ status: 404, body: '' }));
  const r2 = await a.evaluate(async () => { const s = await import('./score.js'), ac = new OfflineAudioContext(2, 48000, 48000), x = await s.fetchDecode(ac, 'mood_hope'); return { d: x && x.duration, ext: s.AEXT }; });
  console.log('missing opus ->', JSON.stringify(r2)); if (!r2.d) errs.push('a missing Opus file did not fall back to its MP3'); if (r2.ext !== '.opus') errs.push('a missing Opus file turned Opus off');
  // an Opus file that won't decode: Opus off, the MP3 plays
  await a.route('**/music/mood_eerie.opus', (rt) => rt.fulfill({ status: 200, contentType: 'audio/ogg', body: Buffer.from('not audio at all') }));
  const r3 = await a.evaluate(async () => { const s = await import('./score.js'), ac = new OfflineAudioContext(2, 48000, 48000), x = await s.fetchDecode(ac, 'mood_eerie'); return { d: x && x.duration, ext: s.AEXT }; });
  console.log('broken opus ->', JSON.stringify(r3)); if (!r3.d) errs.push('a broken Opus file did not fall back to its MP3'); if (r3.ext !== '.mp3') errs.push('a broken Opus file left Opus on');
  // ?mp3 forces MP3
  const a2 = await ctx.newPage(); await a2.goto('http://localhost:8765/academy/?mock&skiptitle&mp3'); const e4 = await a2.evaluate(async () => (await import('./score.js')).AEXT); if (e4 !== '.mp3') errs.push('?mp3 did not force MP3');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();

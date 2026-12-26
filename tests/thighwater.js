// The weather has a past (highwater.js, journey rec 28): three flood gauge posts in Riverside, drawn as street marks
// that paint themselves (rewards.js m.spr); Miss Pearl dates her life by them (a talk topic) and that gives a page
// with the years and 10 RP; after the storm quest an IRIS line is cut on every post (repainted) and Pearl gets a second
// topic about that night. The years agree with the canon and the marina's dock-post note.
const url = require('url'), path = require('path');
(async () => { const errs = [], mod = (f) => import(url.pathToFileURL(path.resolve(__dirname, '../academy/' + f)).href);
  const g = new Proxy({}, { get: (t, k) => (k in t ? t[k] : () => {}), set: (t, k, v) => { t[k] = v; return true; } }); let painted = 0;
  globalThis.document = { createElement: () => { painted++; return { getContext: () => g }; } };
  const HW = await mod('highwater.js'), { MARKS } = await mod('act2.js'), { THREADS } = await mod('convo.js'), { LORE } = await mod('story.js'), { CANON } = await mod('canon.js'), { NOTES } = await mod('tales.js').catch(() => ({}));
  if (JSON.stringify(HW.YEARS.map((y) => y[0]).sort()) !== JSON.stringify(CANON.highWater.slice().sort())) errs.push('the posts and the canon disagree');
  const top = HW.YEARS.slice().sort((a, b) => b[1] - a[1])[0][0]; if (top !== 1926) errs.push('the oldest line is not the highest');
  { const src = require('fs').readFileSync(path.resolve(__dirname, '../academy/tales.js'), 'utf8'); CANON.highWater.forEach((y) => { if (src.indexOf('High Water Marks') >= 0 && !new RegExp('High water lines: [^\']*' + y).test(src) && !new RegExp('high-water lines: [^\']*' + y).test(src)) errs.push('the marina note does not carry ' + y); }); }
  const S = { stat: { shifts: 4 }, thDone: {}, ever: { log: [] } }, out = { award: 0 }; const H = { S, award: (n) => { out.award += n; }, stat: () => {}, saveS: () => {} };
  const I = HW.installHighWater(H); const hw = () => MARKS.filter((m) => m.hw);
  if (hw().length !== 3 || hw().some((m) => m.d !== 2 || !m.always || typeof m.spr !== 'function')) errs.push('three self-painting posts in Riverside: ' + hw().length);
  const p0 = painted; hw()[0].spr(); if (painted === p0) errs.push('a post did not paint');
  const P = THREADS.pearl, list = () => P.filter(() => true).map((x) => x.k); if (list().indexOf('water') < 0) errs.push('Pearl has no water topic'); if (list().indexOf('iris') >= 0) errs.push('the Iris topic before the storm');
  S.thDone['pearl:water'] = 4; I.tick(); if (!S.lore || !S.lore['chr:highwater'] || !LORE.some((e) => e.id === 'highwater')) errs.push('no High Water page'); if (out.award !== 10) errs.push('Pearl\'s calendar pays 10: ' + out.award);
  I.tick(); if (out.award !== 10) errs.push('paid twice');
  const q0 = hw()[0].q; S.ever.log.push({ id: 'q2:storm', br: 'x', sh: 5 }); I.tick(); if (hw().length !== 3 || hw()[0].q === q0 || !/iris/.test(hw()[0].q)) errs.push('the storm did not cut IRIS on the posts');
  if (list().indexOf('iris') < 0) errs.push('no Iris topic after the storm'); S.thDone['pearl:iris'] = 6; I.tick(); if (out.award !== 20) errs.push('the Iris talk pays 10');
  if (errs.length) { console.log('FAIL thighwater\n - ' + errs.join('\n - ')); process.exit(1); } console.log('thighwater: three posts, Pearl\'s calendar, a line for Iris'); console.log('no errors');
})().catch((e) => { console.log('FAIL thighwater', e); process.exit(1); });

// Names on things (plaques.js, journey rec 27): fifteen plates, three a district, each on a bench, fountain or lamp by
// a real place; Look closely offers the plate near you (lookclose.js MORE) and noticing reads it (3 RP once, all fifteen
// 40); the Gavel Green plate gets its second line once the bench dispute is settled; pins carry the years.
const url = require('url'), path = require('path');
(async () => { const errs = [], mod = (f) => import(url.pathToFileURL(path.resolve(__dirname, '../academy/' + f)).href);
  const PQ = await mod('plaques.js'), { MORE } = await mod('lookclose.js'), { DISTRICTS } = await mod('data.js');
  for (let d = 0; d < 5; d++) if (PQ.PLATES.filter((p) => p[1] === d).length !== 3) errs.push('three plates in district ' + d);
  const SRC = ['data.js', 'people2.js', 'world.js'].map((f) => require('fs').readFileSync(path.resolve(__dirname, '../academy/' + f), 'utf8')).join(' ');
  PQ.PLATES.forEach((p) => { if (!(DISTRICTS[p[1]].lots || []).some((l) => Array.isArray(l) && l[1] === p[2]) && SRC.indexOf("'" + p[2] + "'") < 0) errs.push(p[0] + ': ' + p[2] + ' is not a fixed place in its district'); if (p[4].length > 110) errs.push(p[0] + ': plate too long for the caption'); });
  const S = { stat: { shifts: 3 }, ever: {} }, out = { award: 0 }; let W = null;
  const I = PQ.installPlaques({ S, W: () => W, award: (n) => { out.award += n; }, stat: () => {}, saveS: () => {}, jot: () => {}, beat: (f) => f() });
  W = { did: 2, lots: [{ name: 'Riverwalk', door: [10, 10] }, { name: 'Riverside Park', door: [30, 30] }, { name: 'Port Meridian Light', door: [60, 60] }], props: [{ t: 'bench', x: 11, y: 11 }, { t: 'bench', x: 31, y: 30 }, { t: 'lamp', x: 60, y: 61 }] };
  const f = MORE[MORE.length - 1], P = { x: 11, y: 12 }, near = (o) => Math.hypot(o.x - P.x, o.y - P.y) < 4;
  const got = f(P, near); if (got.length !== 1 || !/River Rat Society/.test(got[0].txt) || got[0].who !== 'plaque') errs.push('the Riverwalk plate not offered: ' + JSON.stringify(got));
  if (I.match(W).some((s) => s.p[0] === 'keepers')) errs.push('a bench plate went on a lamp');
  got[0].fn(); got[0].fn(); if (out.award !== 3 || S.plaq.rats == null) errs.push('reading pays 3 once: ' + out.award);
  const h = I.html(); if (!/Names on things · 1\/15/.test(h)) errs.push('Lore tab: ' + h.slice(0, 120)); if (!I.pins().some((x) => /1979/.test(x.text))) errs.push('no 1979 pin');
  const tr = PQ.PLATES.find((p) => p[0] === 'trustees'); if (/trustees/.test(PQ.textOf(tr, S))) errs.push('the second line before the record'); S.ever.place = { '4:Old Stone Church': { sign: 'GAVEL GREEN' } }; if (!/four county trustees/.test(PQ.textOf(tr, S))) errs.push('no second line after the record');
  const a0 = out.award; PQ.PLATES.forEach((p) => I.read(p)); if (out.award - a0 !== 13 * 3 + 40) errs.push('the whole set: ' + (out.award - a0));
  if (errs.length) { console.log('FAIL tplaques\n - ' + errs.join('\n - ')); process.exit(1); } console.log('tplaques: fifteen plates, read with Look closely'); console.log('no errors');
})().catch((e) => { console.log('FAIL tplaques', e); process.exit(1); });

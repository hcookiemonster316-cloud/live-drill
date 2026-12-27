// Stakes questions you play to find out (stakes.js, journey 44): two per front, shown on the board; the answers come
// from several systems and change with what you did; only started fronts are asked; the finale reads S.stk. No browser.
const url = require('url'), path = require('path');
(async () => { const errs = [], mod = (f) => import(url.pathToFileURL(path.resolve(__dirname, '../academy/' + f)).href);
  const SK = await mod('stakes.js'), { STAKES, FRONTS } = await mod('fronts.js');
  if (STAKES.length !== FRONTS.length || STAKES.some((q) => q.length !== 2)) errs.push('two questions per front');
  SK.ANS.forEach((A, d) => A.forEach((q, i) => { if (q.a.length !== 3 || q.a.some((t) => !t || t.length > 120)) errs.push(d + '.' + i + ': three answers, short'); }));
  if (SK.answers({}).length) errs.push('a front not started is asked');
  const base = () => ({ fronts: { 0: { sh: 1 }, 1: { sh: 1 }, 2: { sh: 1 }, 3: { sh: 1 }, 4: { sh: 1 } }, ever: { fac: {}, who: {} }, trust: {}, flags: {} });
  const A = (S, d, i) => SK.answers(S).find((r) => r[1] === STAKES[d][i])[2];
  let S = base(); if (SK.answers(S).length !== 10) errs.push('ten questions with every front started');
  const mid = A(S, 1, 0); S.porch = { end: 'model' }; if (A(S, 1, 0) !== SK.ANS[1][0].a[0]) errs.push('a model watch keeps Maple Court a neighborhood');
  S.porch = { end: 'bad' }; S.flags.porchGone = 1; if (A(S, 1, 0) !== SK.ANS[1][0].a[2]) errs.push('the bad night costs Maple Court'); if (mid !== SK.ANS[1][0].a[1]) errs.push('a plain save is the middle answer');
  S = base(); S.ever.fac.kittredge = { st: 'risen' }; if (A(S, 2, 0) !== SK.ANS[2][0].a[2]) errs.push('a risen Kittredge takes slip nine');
  S = base(); S.hal = { k: 2 }; if (A(S, 2, 0) !== SK.ANS[2][0].a[0]) errs.push('the lawyer keeps slip nine');
  S = base(); S.ever.fac.spool = { st: 'split' }; if (A(S, 3, 1) !== SK.ANS[3][1].a[0]) errs.push('a split crew goes straight, some of them');
  S = base(); S.fronts[3].doom = 1; if (A(S, 3, 0) !== SK.ANS[3][0].a[2]) errs.push('a doom fails the gate');
  S = base(); S.ccr = { linings: { k: 'slip' } }; if (A(S, 0, 1) !== SK.ANS[0][1].a[2]) errs.push('keeping a crew\'s offer quiet feeds its recruits');
  const H = { S: base(), saveS: () => {} }; H.S.stat = { shifts: 3 }; SK.installStakes(H).tick(); if (!H.S.stk || H.S.stk.length !== 10) errs.push('the tick writes S.stk for the finale');
  if (errs.length) { console.log('FAIL tstakes\n - ' + errs.join('\n - ')); process.exit(1); } console.log('tstakes: ten questions, answered by play'); console.log('no errors');
})().catch((e) => { console.log('FAIL tstakes', e); process.exit(1); });

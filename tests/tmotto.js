// The motto and the counter-motto (motto.js, journey rec 31): Delgado, Earl and Hal each say "Cops come and go. The
// river stays." as their first topic; whoever you hear first says it as the saying, the rest as something you've heard
// (any district order). Once Hal's story (The Logbook) is done, he says the HQ motto back, word for word, naming Junie
// only if she took the log; 20 RP and a page, once.
const url = require('url'), path = require('path');
(async () => { const errs = [], mod = (f) => import(url.pathToFileURL(path.resolve(__dirname, '../academy/' + f)).href);
  const M = await mod('motto.js'), { THREADS } = await mod('convo.js'), { LORE } = await mod('story.js');
  const S = { stat: {}, thDone: {}, arcs: {}, flags: {} }, out = { award: 0 }; const I = M.installMotto({ S, award: (n) => { out.award += n; }, stat: () => {}, buzz: () => {}, saveS: () => {} });
  const top = (id) => THREADS[id].filter(() => true)[0]; ['delgado', 'earl', 'hal'].forEach((id) => { const t = top(id); if (!t || t.k !== 'motto') errs.push(id + ' does not say it first'); else if (t.a.indexOf(M.SAYING) < 0) errs.push(id + ' does not say the saying'); if (t && t.o.indexOf('river') >= 0) errs.push(id + ': the cadet says it first'); });
  // any order: Earl first, then Delgado says it as heard
  const firstE = top('earl').a; S.thDone['earl:motto'] = 1; const dA = top('delgado').a; if (dA === top('delgado').a && /Somebody told you already/.test(dA) === false) errs.push('Delgado does not know you heard it: ' + dA); if (top('earl').a !== firstE) errs.push('Earl changed his own first telling');
  const has2 = () => THREADS.hal.filter(() => true).some((x) => x.k === 'motto2'); if (has2()) errs.push('Hal says it back before his story');
  S.arcs.hal = 5; if (has2()) errs.push('Hal says it back before he said the saying'); S.thDone['hal:motto'] = 2; if (!has2()) errs.push('Hal does not say it back after his story');
  const back = () => THREADS.hal.find((x) => x.k === 'motto2').a; if (back().indexOf(M.MOTTO) < 0) errs.push('Hal does not quote the motto word for word'); if (/Junie/.test(back())) errs.push('Junie named though she did not take the log'); S.flags.halJunie = 1; if (!/Junie/.test(back())) errs.push('Junie not named though she took the log');
  S.thDone['hal:motto2'] = 3; I.tick(); I.tick(); if (out.award !== 20) errs.push('20 RP once: ' + out.award); if (!S.lore['chr:motto'] || !LORE.some((e) => e.id === 'motto')) errs.push('no page');
  if (errs.length) { console.log('FAIL tmotto\n - ' + errs.join('\n - ')); process.exit(1); } console.log('tmotto: the saying in any order, the motto back from Hal'); console.log('no errors');
})().catch((e) => { console.log('FAIL tmotto', e); process.exit(1); });

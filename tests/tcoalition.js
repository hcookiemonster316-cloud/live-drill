// Coalitions across districts (coalition.js, journey 60): a coalition forms when its front reaches 2 and you know both
// groups (Gazette, the trust map line); half of either group's trust change reaches the other; with both at 60 or
// better the front falls back once. No browser.
const url = require('url'), path = require('path');
(async () => { const errs = [], mod = (f) => import(url.pathToFileURL(path.resolve(__dirname, '../academy/' + f)).href);
  const CO = await mod('coalition.js');
  for (const c of CO.COAL) { if (c.a[0] === c.b[0]) errs.push(c.id + ': one district is not a coalition across districts');
    const S = { stat: { shifts: 5 }, grp: { [c.a[0]]: { v: [50, 50], met: 1 }, [c.b[0]]: { v: [50, 50], met: 0 } }, fronts: { [c.front]: { n: 1 } }, gzB: [] }, fr = [], out = [];
    globalThis.self = globalThis; globalThis.__pc = { UC: { FR: { bump: (d, k) => fr.push([d, k]) } } };
    const H = { S, saveS: () => {}, stat: () => {}, award: () => {}, esc: (x) => x, districtName: (d) => 'D' + d, jot: (t) => out.push(t), beat: (f) => f() }, I = CO.installCoalition(H);
    I.tick(); if (S.coal[c.id]) errs.push(c.id + ': formed before its front moved');
    S.fronts[c.front].n = 2; I.tick(); if (S.coal[c.id]) errs.push(c.id + ': formed with a group you never met');
    S.grp[c.b[0]].met = 1; I.tick(); if (!S.coal[c.id] || !S.gzB.length || !out.length) { errs.push(c.id + ': did not form'); continue; }
    if (self.__pcCoal(c.a[0]).indexOf(c.vs) < 0 || self.__pcCoal(c.b[0]).indexOf(c.vs) < 0) errs.push(c.id + ': not on the trust map');
    S.grp[c.a[0]].v[c.a[1]] += 6; I.tick(); if (S.grp[c.b[0]].v[c.b[1]] !== 53) errs.push(c.id + ': the ripple ' + S.grp[c.b[0]].v[c.b[1]]); I.tick(); if (S.grp[c.a[0]].v[c.a[1]] !== 56) errs.push(c.id + ': the ripple echoed back ' + S.grp[c.a[0]].v[c.a[1]]);
    S.grp[c.b[0]].v[c.b[1]] = 60; S.grp[c.a[0]].v[c.a[1]] = 60; S.coal[c.id].last = [60, 60]; I.tick(); I.tick(); if (fr.length !== 1 || fr[0][0] !== c.front || fr[0][1] !== -1) errs.push(c.id + ': the push ' + JSON.stringify(fr)); }
  if (errs.length) { console.log('FAIL tcoalition\n - ' + errs.join('\n - ')); process.exit(1); } console.log('tcoalition: two districts, one front'); console.log('no errors');
})().catch((e) => { console.log('FAIL tcoalition', e); process.exit(1); });

// Mediation between groups (mediate.js, journey 54): once a week a district's two representatives sit with you at the
// café; three exchanges, each with one de-escalation move among mistakes written for that dispute (similar length);
// two good moves make an agreement, three a good one (Gazette, both groups up, the day's corner meeting used); none
// costs both groups; the back booth's politics adds a move; the hook says whether it held. No browser.
const url = require('url'), path = require('path');
(async () => { const errs = [], mod = (f) => import(url.pathToFileURL(path.resolve(__dirname, '../academy/' + f)).href);
  const MD = await mod('mediate.js'), RM = await mod('rooms.js'), { HOOKS } = await mod('cliff.js'), { GROUPS } = await mod('groups.js');
  for (const d in MD.DISPUTES) { const D = MD.DISPUTES[d]; if (D.x.length !== 3) errs.push(d + ': three exchanges');
    D.x.forEach((x, i) => { const o = x.slice(1), len = o.map((y) => y[0].length).concat(i === 1 ? [D.inf[0].length] : []); if (Math.max(...len) - Math.min(...len) > 8) errs.push(d + '.' + i + ': answers differ in length ' + len); if (o.filter((y) => y[1]).length !== 1) errs.push(d + '.' + i + ': one good move'); });
    if (!HOOKS['med_' + d]) errs.push(d + ': no hook'); GROUPS[d].forEach((G) => { if (!MD.REPLOOK[G.rep]) errs.push(d + ': no look for ' + G.rep); }); }
  // picks: how many good moves to make (0-3), with or without the back booth's knowledge
  for (let d = 0; d < 5; d++) for (const [goods, know] of [[3, 0], [2, 0], [1, 0], [0, 0], [1, 1]]) {
    const lot = { name: 'Ray\'s Bagels', kind: 'cafe', door: [3, 3] }, other = { name: 'Night Owl Diner', kind: 'diner', door: [9, 9] };
    const S = { stat: { shifts: 9 }, grp: { [d]: { v: [50, 50], met: 1 } }, gzB: [], ovh: know ? { know: { [d]: 'x' } } : {} };
    const C = { list: [], add: (c) => C.list.push(c), drop: (c) => C.list.splice(C.list.indexOf(c), 1) }, out = { lines: [], hk: [], ev: [], seen: 0 };
    const H = { S, W: () => ({ did: d, lots: [other, lot] }), cues: () => C, award: () => {}, stat: () => {}, buzz: () => {}, saveS: () => {}, day: () => 4, jot: (t) => out.lines.push(['jot', t]), beat: (f) => f(), sayAs: (x) => x,
      dialogue: (l, dn) => { let n = 0; l.forEach((x) => { out.lines.push(x); if (x[0] === 'choice') { const want = n < goods; let o = x[1].find((y) => /^Mention/.test(y.t)); if (o) out.seen++; if (!o || !know) { const good = x[1].filter((y) => { const s0 = { n: 0, good: 0 }; return MD.DISPUTES[d].x.some((xx) => xx.slice(1).some((z) => z[0] === y.t && z[1])); }); o = want ? good[0] : x[1].find((y) => good.indexOf(y) < 0 && !/^Mention/.test(y.t)); } n++; o.fx(); o.reply.forEach((r) => out.lines.push(r)); } }); dn(); },
      arcs: { hooks: { open: (k, o) => { out.hk.push([k, o]); return HOOKS[k].q(o); }, event: (e) => { out.ev.push(e); const h = out.hk[0]; return [HOOKS[h[0]].a(S, null, h[1])]; } } } };
    const n0 = RM.SEATS.length, I = MD.installMediate(H), seats = (l) => RM.SEATS.slice(n0).map((f) => f({}, l)).filter(Boolean).flat();
    I.tick(); if (C.list.length) errs.push(d + ': came before its time');
    S.stat.shifts = 10; I.tick(); const cue = C.list.find((c) => c.id === 'med'); if (!cue || cue.tag !== lot.name) { errs.push(d + ': no cue at the café'); continue; }
    if (seats(other).length) errs.push(d + ': reps at the diner'); const f = seats(lot); if (f.length !== 2 || !f[0].look) { errs.push(d + ': ' + f.length + ' at the table'); continue; } f[0].act.call({ x: 1, y: 1 });
    const m = S.med[d], want = know ? (goods + 1 >= 3 ? 2 : goods + 1 >= 2 ? 1 : 0) : goods >= 3 ? 2 : goods >= 2 ? 1 : 0; if (!m || m.deal !== want) { errs.push(d + ' ' + goods + (know ? 'k' : '') + ': deal ' + (m && m.deal) + ', wanted ' + want); continue; }
    if (know && !out.seen) errs.push(d + ': the back booth gave no move'); if (!know && out.seen) errs.push(d + ': a back-booth move without the booth');
    const v = S.grp[d].v[0]; if (want === 2 ? v !== 54 : want ? v !== 52 : v !== 49) errs.push(d + ': trust ' + v + ' for deal ' + want); if (S.grp[d].met !== 4) errs.push(d + ': the corner meeting still comes the same day');
    if (!!want !== (S.gzB.length === 1)) errs.push(d + ': Gazette ' + S.gzB.length + ' for deal ' + want);
    I.tick(); if (C.list.length) errs.push(d + ': the cue stays'); S.stat.shifts = 11; I.tick(); I.tick(); if (out.ev.length !== 1) errs.push(d + ': hook paid ' + out.ev.length);
    if (!out.lines.some((x) => x[0] === 'jot' && x[1].indexOf(want ? MD.DISPUTES[d].deal[want === 2 ? 0 : 1] : MD.DISPUTES[d].fail) >= 0)) errs.push(d + ': the hook\'s answer does not match the deal');
    S.stat.shifts = 20; I.tick(); if (C.list.length) errs.push(d + ': the same dispute twice'); }
  if (errs.length) { console.log('FAIL tmediate\n - ' + errs.join('\n - ')); process.exit(1); } console.log('tmediate: two groups, three coffees, an agreement'); console.log('no errors');
})().catch((e) => { console.log('FAIL tmediate', e); process.exit(1); });

// Neutral ground (neutral.js, journey 50): once a week a district's diner has two people talking in the back booth,
// politics some weeks and a crime others; the same four answers every time (similar length), so the call decides which
// is right: politics left alone (group trust, what you learned), a crime reported (IA, standing, the Gazette next
// shift); slips go in the file; every week leaves a hook answered the next shift; no scene plays twice. No browser.
const url = require('url'), path = require('path');
(async () => { const errs = [], mod = (f) => import(url.pathToFileURL(path.resolve(__dirname, '../academy/' + f)).href);
  const NG = await mod('neutral.js'), RM = await mod('rooms.js'), { HOOKS } = await mod('cliff.js');
  const len = NG.OPTS.map((t) => t.length); if (Math.max(...len) - Math.min(...len) > 8) errs.push('answers differ in length ' + len);
  for (const k of ['pol', 'crime']) if (NG.GRADE[k].filter((g) => g === 'good').length !== 1) errs.push(k + ': one right answer');
  if (NG.GRADE.pol.indexOf('good') === NG.GRADE.crime.indexOf('good')) errs.push('the right answer is the same for politics and a crime');
  for (const d in NG.SCENES) for (const k of ['pol', 'crime']) { const c = NG.SCENES[d][k]; if (!c || c.rep.length !== 4 || c.a.length !== 3 || !c.q) errs.push(d + k + ': scene incomplete'); if (!HOOKS['ng_' + k + d]) errs.push(d + k + ': no hook');
    c.who.forEach((w) => { if (!NG.PEOPLE[w]) errs.push(d + k + ': no person ' + w); }); c.set.forEach((l) => { if (l[0] !== 'narr' && l[0] !== '@think' && c.who.indexOf(l[0]) < 0) errs.push(d + k + ': ' + l[0] + ' speaks but is not in the booth'); });
    if (k === 'crime' && !c.gz) errs.push(d + ': no Gazette brief'); if (k === 'pol' && !c.know) errs.push(d + ': nothing learned'); }
  for (let d = 0; d < 5; d++) for (let pick = 0; pick < 4; pick++) {
    const lot = { name: 'Night Owl Diner', kind: 'diner', door: [3, 3] }, other = { name: 'Yolie\'s Grill', kind: 'diner', door: [9, 9] };
    const S = { stat: { shifts: 7 }, grp: { [d]: { v: [50, 50], met: 1 } }, pow: { v: { ia: 50, press: 50 }, sc: {} }, cond: { standing: 70, file: [] }, gzB: [], hal: d === 2 ? { k: 1, sh: 1 } : null, ovh: { n: 0, seed: 0 } };
    const C = { list: [], add: (c) => C.list.push(c), drop: (c) => C.list.splice(C.list.indexOf(c), 1) }, out = { rp: 0, lines: [], hk: [], ev: [] };
    const H = { S, W: () => ({ did: d, lots: [other, lot] }), cues: () => C, award: (n) => { out.rp += n; }, stat: () => {}, buzz: () => {}, saveS: () => {}, jot: (t) => out.lines.push(['jot', t]), beat: (f) => f(), sayAs: (x) => x,
      dialogue: (l, dn) => { l.forEach((x) => { out.lines.push(x); if (x[0] === 'choice') { const o = x[1][pick]; o.fx(); o.reply.forEach((r) => out.lines.push(r)); } }); dn(); },
      arcs: { hooks: { open: (k, o) => { out.hk.push([k, o]); return HOOKS[k].q(o); }, event: (e) => { out.ev.push(e); const h = out.hk[out.hk.length - 1]; return [HOOKS[h[0]].a(S, null, h[1])]; } } } };
    const n0 = RM.SEATS.length, I = NG.installNeutral(H), seats = (l) => RM.SEATS.slice(n0).map((f) => f({}, l)).filter(Boolean).flat();
    I.tick(); if (C.list.length) errs.push(d + ': came before its time');
    S.stat.shifts = 8; I.tick(); const cue = C.list.find((c) => c.id === 'ovh'); if (!cue) { errs.push(d + ': no cue'); continue; } if (cue.tag !== 'Night Owl Diner') errs.push(d + ': the cue is at ' + cue.tag);
    if (seats(other).length) errs.push(d + ': people at the wrong diner');
    const f = seats(lot); if (f.length !== 2) { errs.push(d + ': ' + f.length + ' in the booth'); continue; } f[0].act.call({ x: 1, y: 1 });
    const r = S.ovh.last; if (!r || r.k !== pick) { errs.push(d + ' ' + pick + ': answer not kept'); continue; } const kind = r.kind, g = NG.GRADE[kind][pick];
    if (kind !== 'pol') errs.push(d + ': the first week should be politics with this seed');
    if ((g === 'slip') !== (S.cond.file.length === 1)) errs.push(d + ' ' + kind + ' ' + pick + ': file entry wrong');
    if (g === 'good' && kind === 'pol' && (S.grp[d].v[0] <= 50 || !S.ovh.know[d])) errs.push(d + ': leaving politics alone paid nothing');
    if (C.list.length) errs.push(d + ': the cue stays'); I.tick(); if (C.list.length) errs.push(d + ': a second scene the same week');
    S.stat.shifts = 9; I.tick(); I.tick(); if (out.ev.length !== 1) errs.push(d + ' ' + pick + ': hook paid ' + out.ev.length + ' times');
    if (!out.lines.some((x) => x[0] === 'jot' && /^🧩/.test(x[1]))) errs.push(d + ': the hook answer was never said');
    // the next week: the other scene (a crime), with Hal's back channel heard at the marina's
    S.stat.shifts = 10; const l0 = out.lines.length; I.tick(); if (!C.list.some((c) => c.id === 'ovh')) { errs.push(d + ': no second week'); continue; } seats(lot)[0].act.call({ x: 1, y: 1 });
    if (S.ovh.last.kind !== 'crime') errs.push(d + ': the second week repeated politics'); const g2 = NG.GRADE.crime[pick];
    if (d === 2 && !out.lines.slice(l0).some((x) => /second bend/.test(x[1] || ''))) errs.push('Hal\'s back channel is not remembered at the marina\'s booth');
    S.stat.shifts = 11; I.tick(); if (g2 === 'good' && !S.gzB.some((z) => z[0] === NG.SCENES[d].crime.gz[0])) errs.push(d + ': the reported crime never reached the Gazette'); if (g2 !== 'good' && S.gzB.length) errs.push(d + ': a slip made the Gazette');
    S.stat.shifts = 15; I.tick(); if (C.list.some((c) => c.id === 'ovh')) errs.push(d + ': a scene played twice'); }
  // rumors carry a group's slant (journey 43): a tip from a district whose groups know you can carry one group's take,
  // and following it up moves that group
  { const S = { stat: { shifts: 3 }, grp: { 1: { v: [50, 50], met: 1 } }, leads: [] }, H = { S, W: () => null, cues: () => null, saveS: () => {}, stat: () => {} }; globalThis.self = globalThis; NG.installNeutral(H);
    let sl = null; for (let i = 0; i < 60 && !sl; i++) sl = self.__pcSlant(1, { k: 'place', id: 'p' + i, where: 'Spot ' + i }); if (!sl || sl[0][0] !== '1' || !/tenants|parents/.test(sl[1])) errs.push('no group slant on an Eastside tip: ' + sl);
    for (let i = 0; i < 60; i++) if (self.__pcSlant(1, { k: 'tall', id: 't' + i }) || self.__pcSlant(0, { k: 'place', id: 'p' + i })) { errs.push('a slant on a tall tale or from groups that never met you'); break; }
    const I2 = NG.installNeutral(H); S.leads.push({ slant: '1b', done: 1 }, { slant: '1a' }); I2.tick(); I2.tick(); if (S.grp[1].v[1] !== 51 || S.grp[1].v[0] !== 50) errs.push('following a slanted tip did not move its group once: ' + S.grp[1].v); }
  if (errs.length) { console.log('FAIL tneutral\n - ' + errs.join('\n - ')); process.exit(1); } console.log('tneutral: the back booth, politics left alone, crimes reported'); console.log('no errors');
})().catch((e) => { console.log('FAIL tneutral', e); process.exit(1); });

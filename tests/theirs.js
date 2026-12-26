// History's villains have living families (heirs.js, journey rec 24): three wrongs (1987 relief fund, 1974 highway,
// 1991 mill), each with the wronged family's regular and the responsible family's descendant. Each opens from what the
// save heard (any district order), the Annex's file opens a hook (cliff.js hr_*), the meeting a shift later is a gray
// choice with three outcomes, each leaving its own sign or Gazette brief and its own line from the wronged regular.
const url = require('url'), path = require('path');
(async () => { const errs = [], mod = (f) => import(url.pathToFileURL(path.resolve(__dirname, '../academy/' + f)).href);
  const HR = await mod('heirs.js'), { THREADS } = await mod('convo.js'), { DISTRICTS } = await mod('data.js'), { MYSTERY } = await mod('epicdata.js'), { HOOKS } = await mod('cliff.js');
  const lotIn = (d, at) => (DISTRICTS[d].lots || []).some((l) => Array.isArray(l) && l[1] === at);
  for (const w in HR.WRONGS) { const W0 = HR.WRONGS[w]; if (!lotIn(W0.d, W0.at)) errs.push(w + ': ' + W0.at + ' is not in district ' + W0.d); if (!HOOKS['hr_' + w]) errs.push(w + ': no hook');
    if (W0.ch.length !== 3) errs.push(w + ': three ways'); W0.ch.forEach((c) => { const o = W0.out[c.k]; if (!o) errs.push(w + ': no outcome for ' + c.k); else { if (o.sign) { if (!lotIn(o.d != null ? o.d : W0.d, o.at)) errs.push(w + ':' + c.k + ' sign at ' + o.at + ' is not in its district'); o.sign.forEach((t) => { if (t.length > 14) errs.push('sign over 14 letters: ' + t); }); } if (!o.gz) errs.push(w + ':' + c.k + ' no Gazette'); if (W0.regular && !o.line) errs.push(w + ':' + c.k + ' the regular says nothing'); } });
    const keys = new Set(W0.ch.map((c) => JSON.stringify([W0.out[c.k].sign, W0.out[c.k].at]))); if (keys.size < 2) errs.push(w + ': the outcomes leave the same city'); }
  // a fake host
  const S = { stat: { shifts: 2 }, thDone: {}, side: {}, flags: {} }, out = { award: 0, open: [], ev: [], cues: [], jot: [] }; let W = { did: 4, lots: [] }, pick = 0;
  DISTRICTS.forEach(() => {}); const lots = (d) => (DISTRICTS[d].lots || []).filter(Array.isArray).map((l, i) => ({ name: l[1], door: [i * 3, 5] }));
  const C = { list: [], add: (c) => { C.list.push(c); out.cues.push(c.id); } };
  const H = { S, W: () => W, cues: () => C, award: (n) => { out.award += n; }, stat: () => {}, buzz: () => {}, saveS: () => {}, jot: (t) => out.jot.push(t), beat: (f) => f(), arcs: { hooks: { open: (k) => { out.open.push(k); return HOOKS[k].q; }, event: (e) => { out.ev.push(e); return ['answered']; } } },
    dialogue: (lines, done) => { const ch = lines.find((l) => l[0] === 'choice'); if (ch) ch[1][pick].fx(); done(); } };
  const I = HR.installHeirs(H);
  if (!THREADS.lupe.some((x) => x.k === 'mill')) errs.push('Lupe has no mill topic'); const adaK = () => THREADS.ada.filter(() => true).map((x) => x.k); if (adaK().indexOf('hr_route') >= 0) errs.push('Ada offers the highway file before anyone mentioned the highway');
  // nothing opens on a fresh save
  W = { did: 4, lots: lots(4) }; I.tick(); if (out.cues.length || out.open.length) errs.push('something opened on a fresh save');
  // 1987: the Ledger closes -> the hook now, Claire a shift later on Magnolia Terrace
  S.side.ledger5 = MYSTERY.find((m) => m.id === 'ledger5').steps.length; S.flags.cobbSworn = 1; I.tick(); if (out.open.indexOf('hr_cobb') < 0) errs.push('the Ledger closing did not open the Cobb hook'); if (out.cues.indexOf('hr_m_cobb') >= 0) errs.push('Claire came the same shift');
  S.stat.shifts = 3; I.tick(); const cc = C.list.find((c) => c.id === 'hr_m_cobb'); if (!cc) errs.push('no Claire cue'); else { pick = 2; cc.act(); if (S.heirs.cobb.k !== 'fund') errs.push('the choice was not kept'); const pl = (S.ever.place || {})['0:Founders Elementary']; if (!pl || pl.sign !== 'MARSH FUND') errs.push('the fund left no sign at Founders Elementary'); if (out.ev.indexOf('heir:cobb') < 0) errs.push('the meeting did not pay the hook'); if (!S.gzB.some((g) => /Walter Marsh/.test(g[0]))) errs.push('no Gazette brief'); }
  // 1974: Rosa's stone -> Ada's topic -> the file at the Annex -> Laura a shift later in Eastside
  S.thDone['rosa:stone'] = 3; if (adaK().indexOf('hr_route') < 0) errs.push('Ada does not offer the highway file'); I.tick(); if (C.list.some((c) => c.id === 'hr_f_route')) errs.push('the file before asking Ada');
  S.thDone['ada:hr_route'] = 3; C.list.length = 0; I.tick(); const fc = C.list.find((c) => c.id === 'hr_f_route'); if (!fc) errs.push('no file cue at the Annex'); else { fc.act(); if (out.open.indexOf('hr_route') < 0) errs.push('the file did not open the highway hook'); }
  W = { did: 1, lots: lots(1) }; C.list.length = 0; I.tick(); if (C.list.some((c) => c.id === 'hr_m_route')) errs.push('Laura the same shift as the file');
  S.stat.shifts = 4; I.tick(); const lc = C.list.find((c) => c.id === 'hr_m_route'); if (!lc) errs.push('no Laura cue'); else { pick = 1; lc.act(); if ((S.ever.place['1:Eastside Community Center'] || {}).sign !== 'MAPLE COURT') errs.push('renaming left no sign'); const t = THREADS.rosa.find((x) => x.k === 'hr_route'); if (!t || !/brass down/.test(t.a)) errs.push('Rosa does not say what came of it'); }
  // 1991: the record way leaves no sign but a brief and Lupe's line
  S.thDone['lupe:mill'] = 4; S.thDone['ada:hr_mill'] = 4; W = { did: 4, lots: lots(4) }; C.list.length = 0; I.tick(); const mf = C.list.find((c) => c.id === 'hr_f_mill'); if (!mf) errs.push('no mill file cue'); else mf.act();
  S.stat.shifts = 5; W = { did: 3, lots: lots(3) }; C.list.length = 0; I.tick(); const mc = C.list.find((c) => c.id === 'hr_m_mill'); if (!mc) errs.push('no Meredith cue'); else { pick = 2; const n0 = Object.keys(S.ever.place).length; mc.act(); if (Object.keys(S.ever.place).length !== n0) errs.push('the record way put up a sign'); if (!/taped it by the register/.test(THREADS.lupe.find((x) => x.k === 'hr_mill').a)) errs.push('Lupe does not say what came of it'); }
  C.list.length = 0; I.tick(); if (C.list.length) errs.push('a finished wrong came back');
  if (errs.length) { console.log('FAIL theirs\n - ' + errs.join('\n - ')); process.exit(1); } console.log('theirs: three wrongs, both families, three cities each'); console.log('no errors');
})().catch((e) => { console.log('FAIL theirs', e); process.exit(1); });

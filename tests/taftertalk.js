// What came of it (aftertalk.js): each talker's confidence and observer's oddity (styletalk.js) comes back on the same
// regular's list a few shifts later (three for a talker, two for an observer), once, and how it turned out follows the
// first answer you gave (S.thR, kept by game.js threadLines); it pays trust, RP, insight for an observer, and a Gazette
// brief for the answers that change the street. Runs without a browser.
const url = require('url'), path = require('path');
(async () => { const errs = [], mod = (f) => import(url.pathToFileURL(path.resolve(__dirname, '../academy/' + f)).href);
  const AT = await mod('aftertalk.js'), ST = await mod('styletalk.js'), { THREADS } = await mod('convo.js');
  const REG = {}; ST.REG.forEach(([id, st]) => { (REG[id] = REG[id] || []).push(st); });
  for (const id in AT.FOLLOW) { const [st, o, A, r] = AT.FOLLOW[id]; if (!(REG[id] || []).includes(st)) errs.push(id + ' never had a ' + st + ' talk to follow');
    if (!THREADS[id]) errs.push(id + ' is not a regular'); if (!/\?$/.test(o)) errs.push(id + ': the opener is not a question'); ['w', 'c', 's'].forEach((t) => { if (!A[t] || A[t].length < 40) errs.push(id + ': no ' + t + ' outcome'); });
    if (r.length !== 3 || r.some((x) => !/^[wcs]:/.test(x[0]))) errs.push(id + ': three tone replies');
    if (new Set(Object.values(A)).size !== 3) errs.push(id + ': two outcomes are the same'); }
  ['dot', 'kim', 'miguel', 'gerald', 'hattie'].forEach((id) => { if (!AT.FOLLOW[id]) errs.push('no follow-up for ' + id + '\'s confidence'); });
  ['ruth', 'carl', 'moore'].forEach((id) => { if (!AT.FOLLOW[id]) errs.push('no follow-up for ' + id + '\'s oddity'); });
  const S = { stat: { shifts: 4 }, thDone: {}, thR: {}, npc: {} }, out = { award: 0, beat: [] };
  const H = { S, award: (n) => { out.award += n; }, stat: () => {}, buzz: () => {}, saveS: () => {}, jot: () => {}, beat: (f, o) => { out.beat.push(o.key); f(); } };
  const I = AT.installAfterTalk(H), offered = (id) => THREADS[id].filter(() => true).map((x) => x.k);
  if (offered('dot').includes('aft_talker')) errs.push('Dot follows up a talk you never had');
  S.thDone['dot:sty_talker'] = 4; S.thR['dot:sty_talker'] = 'c'; if (offered('dot').includes('aft_talker')) errs.push('Dot follows up the same shift');
  S.stat.shifts = 7; if (!offered('dot').includes('aft_talker')) errs.push('no follow-up three shifts on'); const th = THREADS.dot.find((x) => x.k === 'aft_talker'); THREADS.dot._S = S;
  if (!th || th.a !== AT.FOLLOW.dot[2].c) errs.push('the outcome does not follow the curious answer'); S.thR['dot:sty_talker'] = 'f'; if (th && th.a !== AT.FOLLOW.dot[2].s) errs.push('a funny answer has no outcome');
  S.thDone['dot:aft_talker'] = 7; const n0 = S.npc.dot || 0; I.tick(); I.tick(); if (S.npc.dot !== n0 + 1 || out.award !== 15 || out.beat.filter((k) => k === 'aftdot').length !== 1) errs.push('the follow-up paid wrong: ' + out.award);
  if (offered('dot').includes('aft_talker')) errs.push('Dot follows up twice');
  // Ruth: the curious answer runs in the Gazette; insight for an observer
  S.thDone['ruth:sty_observer'] = 7; S.thR['ruth:sty_observer'] = 'c'; S.stat.shifts = 9; if (!offered('ruth').includes('aft_observer')) errs.push('no observer follow-up two shifts on');
  const ins = S.insight || 0; S.thDone['ruth:aft_observer'] = 9; I.tick(); if ((S.insight || 0) !== ins + 1 || !(S.gzB || []).some((g) => /Porch Light/.test(g[0]))) errs.push('Ruth\'s answer paid no insight or Gazette');
  if (errs.length) { console.log('FAIL taftertalk\n - ' + errs.join('\n - ')); process.exit(1); } console.log('taftertalk: eight follow-ups, each shaped by your first answer'); console.log('no errors');
})().catch((e) => { console.log('FAIL taftertalk', e); process.exit(1); });

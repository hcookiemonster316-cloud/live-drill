// What this city knows (truths.js, journey recs 2, 4 and 5): six truths, one a roll call from the second shift (never
// over another screen), each proved by the arcs that pay it off (a row on the turning point's card, 25 RP, a gold stamp
// in the case file), the Ledger's last page by its check, an old save's turning points stamped quietly; and each
// district's root said once by its dispatcher after a call of its front's kind. Every truth has a payer that exists.
const url = require('url'), path = require('path'), fs = require('fs');
(async () => { const errs = [], mod = (f) => import(url.pathToFileURL(path.resolve(__dirname, '../academy/' + f)).href);
  const T = await mod('truths.js'), { MB } = await mod('mechb.js'), { FRONTS } = await mod('fronts.js');
  const mk = (S, log) => { const ev = { log: log || [] }, out = { award: 0, radio: [], jot: [], beats: 0 }; let W = { did: 1 };
    const H = { S, award: (n) => { out.award += n; }, stat: (k) => { S.stat[k] = (S.stat[k] || 0) + 1; }, buzz: () => {}, saveS: () => {}, radio: (w, t) => out.radio.push(t), disp: () => ({ label: 'Dispatch' }), jot: (t) => out.jot.push(t), beat: (f) => { out.beats++; f(); }, W: () => W };
    return { H, out, E: () => ev, setW: (w) => { W = w; } }; };
  // roll call: nothing on the first shift; one a shift after; another screen keeps its place
  MB._truths = 0; MB.rcSlots = null; let mail = null; MB.rcScr = () => mail;
  const S = { stat: { shifts: 0 }, side: {} }, A = mk(S); A.setW({ did: -1 }); const TR = T.installTruths(A.H, A.E);
  if (MB.rcScr()) errs.push('a truth on the first shift');
  S.stat.shifts = 1; const s1 = MB.rcScr(); if (!s1 || s1[0] !== 'What this city knows' || s1[1] !== T.TRUTHS[0].line) errs.push('the first truth was not on the second shift\'s screen: ' + JSON.stringify(s1));
  if (MB.rcScr()) errs.push('two truths in one shift'); S.stat.shifts = 2; mail = ['Mail', 'x', 'y']; if (MB.rcScr()[0] !== 'Mail') errs.push('a truth took the screen from the mail'); mail = null;
  const s2 = MB.rcScr(); if (!s2 || s2[1] !== T.TRUTHS[1].line) errs.push('the second truth did not wait for a free screen');
  // the district's founding myth comes first, once a district (rec 26)
  { const Sm = { stat: { shifts: 5 }, side: {} }, Mm = mk(Sm); MB._truths = 0; MB.rcSlots = null; MB.rcScr = () => null; Mm.setW({ did: 3 }); const TRm = T.installTruths(Mm.H, Mm.E); const a1 = MB.rcScr(); if (!a1 || a1[1] !== T.MYTHS[3][0]) errs.push('the Industrial Park myth did not come first'); Sm.stat.shifts = 6; const a2 = MB.rcScr(); if (!a2 || a2[0] !== 'What this city knows') errs.push('the myth came twice'); MB._truths = 0; MB.rcSlots = null; MB.rcScr = () => mail; T.installTruths(A.H, A.E); }
  // a turning point proves one: a row, 25 RP, the case file stamps it
  const c = { id: 'q2:storm', title: 'The Night After', rows: [] }; TR.land(c);
  const rows = c.rows.filter((r) => r[0] === 'truth'); if (rows.length !== 2) errs.push('the storm should prove the river and Velvet: ' + rows.length);
  if (A.out.award !== 50) errs.push('a proved truth pays 25 RP: ' + A.out.award);
  const c2 = { id: 'q2:storm', rows: [] }; TR.land(c2); if (c2.rows.length) errs.push('a truth was proved twice');
  const walk = { id: 'arc4', br: 'walks', rows: [] }; TR.land(walk); if (walk.rows.length) errs.push('a trial that walked proved the record');
  const hunt = { id: 'hunt:backrow', br: 'gone', rows: [] }; TR.land(hunt); if (hunt.rows.length) errs.push('a manhunt that got away proved Judge');
  const hunt2 = { id: 'hunt:backrow', br: 'caught', title: 'No Pursuit', rows: [] }; TR.land(hunt2); if (!hunt2.rows.length) errs.push('a contained manhunt did not prove Judge');
  if (!TR.heard('judge')) errs.push('a truth proved before roll call is not heard on the card');
  S.stat.shifts = 3; MB.rcScr(); const h = TR.html(); if (!/WHAT THIS CITY KNOWS/.test(h) || !/Proved by The Night After/.test(h) || !/Not proved yet/.test(h)) errs.push('the case file does not show heard and proved truths');
  // the Ledger's last page proves the money; an old save's turning points are stamped quietly
  const { MYSTERY } = await mod('epicdata.js'); S.side.ledger5 = MYSTERY.find((m) => m.id === 'ledger5').steps.length; TR.tick(); if (!TR.proved('money')) errs.push('the Ledger did not prove the money'); if (!A.out.jot.some((t) => /proved/.test(t))) errs.push('the Ledger\'s truth said nothing');
  const S2 = { stat: { shifts: 9 }, side: {} }, B = mk(S2, [{ id: 'sedan3', br: 'A', sh: 4, h: 'By the Book' }]); MB._truths = 0; MB.rcSlots = null; const TR2 = T.installTruths(B.H, B.E); if (!TR2.proved('record') || B.out.award) errs.push('an old save\'s turning point was not stamped quietly');
  // the roots: once a district, after a call of its front's kind cleared well, not for an old call
  const S3 = { stat: { shifts: 3 }, side: {}, doneCalls: [{ at: 1, good: 1, sc: FRONTS[1].feeds[0] }] }, C = mk(S3); MB._truths = 0; MB.rcSlots = null; const TR3 = T.installTruths(C.H, C.E); TR3.tick(); if (C.out.radio.length) errs.push('an old call brought the root');
  S3.doneCalls.push({ at: 2, good: 1, sc: 'zzz' }); TR3.tick(); if (C.out.radio.length) errs.push('a call of another kind brought the root');
  S3.doneCalls.push({ at: 3, good: 1, sc: FRONTS[1].feeds[0] }); TR3.tick(); if (C.out.radio[0] !== T.ROOTS[1]) errs.push('Eastside\'s root was not said after a car call');
  S3.doneCalls.push({ at: 4, good: 1, sc: FRONTS[1].feeds[0] }); TR3.tick(); if (C.out.radio.length !== 1) errs.push('a root was said twice');
  if (T.ROOTS.length !== FRONTS.length) errs.push('a front with no root');
  // every truth's payer exists in the code (turning point ids the arcs build)
  const src = fs.readdirSync(path.resolve(__dirname, '../academy')).filter((f) => f.endsWith('.js')).map((f) => fs.readFileSync(path.resolve(__dirname, '../academy', f), 'utf8')).join('\n');
  [["q2:", /'q2:' \+/], ['saga:drowned', /drowned/], ['light', /id: 'light'/], ['cold:caller', /id: 'caller'/], ['hunt:', /'hunt:' \+/], ['arc6', /id: 'arc6'/], ['ta:fire6', /'ta:'|ta:fire6/], ['sedan3', /id: 'sedan3'/], ['arc4', /id: 'arc4'/]].forEach(([n, re]) => { if (!re.test(src)) errs.push('a truth\'s payer is not in the code: ' + n); });
  T.TRUTHS.forEach((t) => { if (!t.tp && !t.chk) errs.push(t.id + ' has nothing that proves it'); if (t.line.length > 135) errs.push(t.id + ' is too long for the roll-call screen'); });
  // every chapter of every tale names the real case it was written from, before the replica was built (rec 19)
  { const all = []; for (const k in T.CASES) { if (T.CASES[k].length !== 5) errs.push(k + ' does not have a case for each chapter'); T.CASES[k].forEach(([no, y], d) => { all.push(no); if (!(y < 2019) || no.slice(0, 2) !== String(y).slice(2)) errs.push('case ' + no + ' does not match its year ' + y); if (!/Written from PMPD case \d\d-\d{4}, [A-Z][a-z]+.*, \d{4}\.$/.test(T.caseLine(k, d))) errs.push('a case line reads wrong: ' + T.caseLine(k, d)); }); } if (new Set(all).size !== all.length) errs.push('two chapters share a case number'); }
  // every rule has a story (origins.js, rec 6): a page only after a fact it rests on is yours, one a shift, into the lore
  { globalThis.window = globalThis.window || {}; window.__pre = { fa: Promise.resolve(JSON.parse(fs.readFileSync(path.resolve(__dirname, '../academy/facts_fa.json'), 'utf8'))) };
    const L = await mod('learn.js'); await L.loadFacts('fa'); const O = await mod('origins.js'), { LORE } = await mod('story.js');
    const S4 = { stat: { shifts: 5 }, facts: {}, lore: {} }, D = mk(S4), r4 = {}; const OR = O.installOrigins(D.H, () => r4), F = OR.fids();
    O.ORIGINS.forEach((o) => { if (!(F[o.id] || []).length) errs.push('origin ' + o.id + ' rests on no fact in facts_fa.json'); });
    OR.tick(); if (Object.keys(r4.or || {}).filter((k) => k !== 'at').length) errs.push('an origin came before its fact');
    if (LORE.some((e) => /^or_/.test(e.id))) errs.push('an untold origin is in the journal (a ??? row would give the rule away)');
    S4.facts[F.yellowline[0]] = 1; S4.facts[F.lint[0]] = 1; OR.tick(); OR.tick(); const told = Object.keys(r4.or).filter((k) => k !== 'at');
    if (told.length !== 1) errs.push('origins told this shift: ' + told.length + ' (one a shift)'); if (!S4.lore['chr:' + told[0]] || !LORE.some((e) => e.id === 'or_' + told[0] && e.when === 'chr:' + told[0])) errs.push('the told origin is not waiting for the lore check');
    S4.stat.shifts = 6; OR.tick(); if (Object.keys(r4.or).filter((k) => k !== 'at').length !== 2) errs.push('the second origin did not come the next shift');
    O.ORIGINS.forEach((o) => { if (!/\b(19|20)\d\d\b/.test(o.title)) errs.push(o.id + ' has no year for the timeline'); }); }
  // the other stories' traces (rec 8): a page for each story this career isn't playing, never its own
  { const { LORE } = await mod('story.js'), { TALE } = await mod('tale.js'); T.SEEDS.forEach((x) => { const has = LORE.some((e) => e.id === x.id); if (x.tale === (TALE || 'sedan') ? has : !has) errs.push('seed ' + x.id + ' wrong for a ' + (TALE || 'sedan') + ' career'); if (!/^visit:/.test(x.when)) errs.push(x.id + ' is not found at a place'); }); }
  // the academy's own history (cityhist.js, rec 12): one cue at Patrol HQ from the third shift; looking sets the flag the
  // last chapter reads, pays, and opens the hook the main story answers (a Sedan career only gets the scratched face)
  { const CHm = await mod('cityhist.js'), { HOOKS } = await mod('cliff.js'); const S5 = { stat: { shifts: 1 }, flags: {} }, F5 = mk(S5), cues = { list: [], add: (c) => cues.list.push(c) }, opened = [];
    F5.setW({ did: 0, lots: [{ name: 'Patrol HQ', door: [10, 10] }] }); F5.H.cues = () => cues; F5.H.arcs = { hooks: { open: (k) => { opened.push(k); return HOOKS[k] ? HOOKS[k].q : null; } } }; let played = null; F5.H.dialogue = (l, done, o) => { played = { l, o }; done(); };
    const CH = CHm.installCityHist(F5.H, () => ({})); CH.tick(); if (cues.list.length) errs.push('the hall photos came before the third shift');
    S5.stat.shifts = 2; CH.tick(); CH.tick(); if (cues.list.length !== 1) errs.push('the hall cue: ' + cues.list.length); cues.list[0].act();
    if (!S5.flags.hallPhoto || F5.out.award !== 15) errs.push('looking at the photos did not set the flag or pay'); if (!played || !/BACK HALL/.test(played.o.kicker)) errs.push('the hall scene did not play');
    const sedanCareer = played.l.some((x) => /scratched out/.test(x[1])); if (sedanCareer !== (opened.indexOf('hall') >= 0)) errs.push('the scratched face and its hook do not go together');
    if (!HOOKS.hall || HOOKS.hall.pay[0] !== 'ch:4' || !/Lassiter/.test(HOOKS.hall.a)) errs.push('the hall hook is not paid by the last chapter');
    const story = fs.readFileSync(path.resolve(__dirname, '../academy/story.js'), 'utf8'); if (!/back hall[^\n]{0,120}hallPhoto/.test(story)) errs.push('Castillo never answers the photo'); }
  // official history against street history (rec 10): a question opens once the plaque is read and the person known, one
  // a shift; the record waits at the Records Annex a shift later; settling it pays the hook and corrects the plaque (or not)
  { const CHm = await mod('cityhist.js'), { HOOKS } = await mod('cliff.js'), { MARKS } = await mod('act2.js'); const S6 = { stat: { shifts: 3 }, lore: { s_rat3: 1, founding: 1 }, npc: { hal: 2 }, flags: {} }, G = mk(S6), cues = { list: [], add: (c) => cues.list.push(c), drop: () => {} }, opened = [], paid = [];
    G.setW({ did: 4, lots: [{ name: 'County Records Annex', door: [5, 5] }] }); G.H.cues = () => cues; G.H.arcs = { hooks: { open: (k) => { opened.push(k); return HOOKS[k].q; }, event: (ev) => { paid.push(ev); return ['answer']; } } }; G.H.dialogue = (l, done) => done();
    const box6 = {}, CH = CHm.installCityHist(G.H, () => box6); CH.tick(); if (opened.join() !== 'dp_rat') errs.push('the disputes opened: ' + opened.join() + ' (Hal met and the marker read: only the dock)');
    CH.tick(); if (cues.list.some((c) => c.id === 'records')) errs.push('the record waited less than a shift'); S6.stat.shifts = 4; CH.tick(); const rc = cues.list.find((c) => c.id === 'records'); if (!rc) errs.push('no Records Annex cue a shift later'); else { rc.act(); if (paid[0] !== 'disp:rat') errs.push('settling did not pay the hook'); if (!MARKS.some((m) => m.at === 'Cypress Hammock' && m.ever)) errs.push('the marker was not corrected'); if (!((S6.ever || {}).place || {})['2:Cypress Hammock']) errs.push('the correction is not a lasting place change'); }
    CHm.DISPUTES.forEach((x) => { const h = HOOKS['dp_' + x.id]; if (!h || h.pay[0] !== 'disp:' + x.id || !h.who || h.who[0] !== x.who) errs.push('dispute ' + x.id + ' has no hook said by ' + x.who); if (x.sign && (x.sign[0].length > 14 || x.sign[1].length > 14)) errs.push('a correction too long for its plate: ' + x.sign); }); }
  // the founders' families (rec 11): the stones are a page at Old Grove; Pruitt's and Roz's threads open only after it
  { const CHm = await mod('cityhist.js'), { THREADS } = await mod('convo.js'), { LORE } = await mod('story.js'); const S7 = { stat: { shifts: 1 }, lore: {}, flags: {} }, K = mk(S7); CHm.installCityHist(K.H, () => ({}));
    if (!LORE.some((e) => e.id === 'grave_old' && /^visit:Old Grove/.test(e.when))) errs.push('the founders\' stones are not a page at Old Grove');
    ['pruitt', 'roz', 'rosa'].forEach((id) => { const vis = () => THREADS[id].filter(() => true).some((x) => x.k === 'stone'); if (vis()) errs.push(id + '\'s stone thread shows before the stones are read'); S7.lore.grave_old = 1; if (!vis()) errs.push(id + '\'s stone thread does not open after the stones'); S7.lore.grave_old = 0; }); }
  // history you can ask about (rec 18): Ruth and Hal answer "the old days"; finishing the talk makes a page with their name
  { const CHm = await mod('cityhist.js'), { THREADS } = await mod('convo.js'), { LORE } = await mod('story.js'); const S8 = { stat: { shifts: 1 }, lore: {}, flags: {}, thDone: {} }, M8 = mk(S8), CH8 = CHm.installCityHist(M8.H, () => ({}));
    ['ruth', 'hal'].forEach((id) => { if (!THREADS[id].some((x) => x.k === 'olddays')) errs.push(id + ' has no old-days talk'); }); CH8.tick(); if (S8.lore['chr:old_ruth']) errs.push('Ruth\'s page came before the talk');
    S8.thDone['ruth:olddays'] = 1; CH8.tick(); if (!S8.lore['chr:old_ruth'] || !LORE.some((e) => e.id === 'old_ruth' && e.when === 'chr:old_ruth')) errs.push('Ruth\'s old-days page did not come after the talk'); }
  { const Sx = { stat: { shifts: 2 }, side: {} }, X = mk(Sx); MB._truths = 0; MB.rcSlots = null; const TX = T.installTruths(X.H, X.E); MB.rcScr(); TX.tick(); if (X.E().tr) errs.push('the truths wrote S.ever.tr, which is the trial\'s state'); }
  // one true thing in every tall tale (rumors.js, rec 29): each nonsense lead has a real piece of history and its page
  { const R = await mod('rumors.js'); if (R.TALL_TRUE.length !== 3) errs.push('a tall tale with no true thing'); R.TALL_TRUE.forEach((t) => { if (!/\b(19|20)\d\d\b/.test(t.page.title) || !/\b(19|20)\d\d\b/.test(t.line)) errs.push('a tall tale\'s true thing has no year: ' + t.page.id); }); }
  // seasonal events have origins (rec 30): each origin names a real event and a year
  { const ev = fs.readFileSync(path.resolve(__dirname, '../academy/events.js'), 'utf8'); for (const k in T.EV_ORIGINS) { if (ev.indexOf("{ id: '" + k + "'") < 0) errs.push('an origin for an event that does not exist: ' + k); if (!/\b(19|20)\d\d\b/.test(T.EV_ORIGINS[k].title)) errs.push(k + '\'s origin has no year'); } }
  // ghost routes (ghostline.js, rec 13): the rails run on real road tiles in Central and Riverside, three stops beside
  // them each with a page and a year, the letter opens the hook, Hal answers only after it, and his answer pays it
  { const GLm = await mod('ghostline.js'), W0 = await mod('world.js'), { HOOKS } = await mod('cliff.js'), { THREADS } = await mod('convo.js'), { LORE } = await mod('story.js');
    for (const d in W0.GHOST) { const G = W0.GHOST[d], Wd = W0.buildDistrict(+d); let road = 0; for (let x = G.x0; x <= G.x1; x++) if (Wd.at(x, G.row) === W0.T.ROAD) road++; if (road < (G.x1 - G.x0) * .8) errs.push('the rails in district ' + d + ' are not on a road: ' + road); }
    const S9 = { stat: { shifts: 0 }, lore: {}, thDone: {}, flags: {} }, M9 = mk(S9), cues = { list: [], add: (c) => cues.list.push(c), drop: (c) => cues.list.splice(cues.list.indexOf(c), 1) }, opened = [], paid = [];
    const Wc = W0.buildDistrict(0); M9.setW(Wc); M9.H.cues = () => cues; M9.H.arcs = { hooks: { open: (k) => { opened.push(k); return HOOKS[k].q; }, event: (ev) => { paid.push(ev); return []; } } }; M9.H.dialogue = (l, done) => done();
    const GL = GLm.installGhostLine(M9.H, () => ({})); GL.tick(); if (cues.list.length) errs.push('a car stop on the first shift');
    S9.stat.shifts = 1; GL.tick(); const ids = cues.list.map((c) => c.id).sort().join(); if (ids !== 'gl_letter,gl_plaque') errs.push('Central\'s two stops: ' + ids);
    cues.list.forEach((c) => { if (Wc.at(Math.floor(c.x), Math.floor(c.y)) !== W0.T.WALK) errs.push(c.id + ' is not on a sidewalk'); });
    const hal = THREADS.hal.filter(() => true).some((x) => x.k === 'streetcar'); if (hal) errs.push('Hal talks about the streetcar before the letter');
    cues.list.find((c) => c.id === 'gl_plaque').act(); cues.list.find((c) => c.id === 'gl_letter').act(); if (opened.indexOf('gl_car') < 0) errs.push('the letter did not open its hook');
    if (!S9.lore['chr:gl_letter'] || !LORE.some((e) => e.id === 'gl_letter' && /\b1959\b/.test(e.text))) errs.push('the letter\'s page with its year');
    if (!THREADS.hal.filter(() => true).some((x) => x.k === 'streetcar')) errs.push('Hal does not answer after the letter');
    M9.setW(W0.buildDistrict(2)); GL.tick(); if (cues.list.some((c) => c.id === 'gl_plaque' || c.id === 'gl_letter')) errs.push('a Central stop followed you to Riverside'); const rv = cues.list.find((c) => c.id === 'gl_river'); if (!rv) errs.push('no stop at the end of the line');
    S9.thDone['hal:streetcar'] = 1; GL.tick(); if (paid.indexOf('gl:hal') < 0 || !S9.lore['chr:gl_hal']) errs.push('Hal\'s answer did not pay the hook or leave his page');
    if (!HOOKS.gl_car || HOOKS.gl_car.pay[0] !== 'gl:hal') errs.push('the streetcar hook has no payer'); }
  // three blanks on purpose (rarefinds.js, rec 15): never explained anywhere; two regulars disagree about each
  { const RF = await mod('rarefinds.js'), B = RF.RARE.filter((r) => r.blank); if (B.length !== 3) errs.push('there should be three blanks: ' + B.length);
    const dir = path.resolve(__dirname, '../academy'), src = fs.readdirSync(dir).filter((f) => /\.js$/.test(f) && f !== 'rarefinds.js').map((f) => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n');
    B.forEach((r) => { if (src.indexOf(r.id) >= 0 || src.indexOf(r.title) >= 0) errs.push('another module names the blank ' + r.id);
      if (/\b(because|turned out|was really|it was just|explain)/i.test(r.lore + ' ' + r.opts.map((o) => JSON.stringify(o[2])).join(' '))) errs.push('the blank ' + r.id + ' is explained');
      const th = r.theory || []; if (th.length !== 2 || th[0][0] === th[1][0]) errs.push('the blank ' + r.id + ' needs two regulars who disagree');
      if (!r.opts.some((o) => o[1] === 1) || r.opts.filter((o) => o[1] === 1).length !== 1) errs.push('the blank ' + r.id + ' needs one right call'); }); }
  // the Light's log (keeplog.js, rec 16): Roz's questions wait for her deal and for what you know; each answer is a page
  // with its keeper and year; all four put your call sign in the book
  { const KLm = await mod('keeplog.js'), { THREADS } = await mod('convo.js'), { LORE } = await mod('story.js'); const Sk = { stat: { shifts: 4 }, side: {}, lore: {}, thDone: {}, cs: '1-Alpha-12' }, Mk = mk(Sk);
    const KL = KLm.installKeepLog(Mk.H), ks = () => THREADS.roz.filter(() => true).map((x) => x.k).filter((k) => /^log_/.test(k));
    if (ks().length) errs.push('Roz answers before the deal: ' + ks()); Sk.side.keeper = 3; if (ks().join() !== 'log_first') errs.push('after the deal only the first keeper: ' + ks());
    Sk.side.keeperlog = 1; Sk.side.meridianstar = 3; Sk.ever = { kn: { h: { velvet: 2 } } }; if (ks().length !== 4) errs.push('Roz\'s four questions: ' + ks());
    KLm.LOG.forEach((l) => { if (!/\b(18|19|20)\d\d\b/.test(l.page.title) || !/Teague/.test(l.page.text)) errs.push('a log page without its year or keeper: ' + l.page.id); });
    Sk.thDone['roz:log_first'] = 1; KL.tick(); if (!Sk.lore['chr:kl_1889'] || !LORE.some((e) => e.id === 'kl_1889')) errs.push('the first page did not come');
    KLm.LOG.forEach((l) => { Sk.thDone['roz:' + l.th.k] = 1; }); const a0 = Mk.out.award; KL.tick(); if (!(Sk.keeper || {}).hand || Mk.out.award - a0 !== 100) errs.push('all four did not put the call sign in the book: ' + (Mk.out.award - a0)); }
  // the 1926 map (mapold.js, rec 22): Okafor's question waits for the curb plate and the founding page; her answer
  // turns on the full map's layer and leaves a page
  { const MOm = await mod('mapold.js'), { OVERLAYS } = await mod('fullmap.js'), { THREADS } = await mod('convo.js'); const Sm = { stat: { shifts: 3 }, lore: { founding: 1 }, thDone: {}, flags: {} }, Mm = mk(Sm), MO = MOm.installMapOld(Mm.H), ok = () => THREADS.okafor.filter(() => true).some((x) => x.k === 'map1926');
    const ov = OVERLAYS.find((o) => o.k === 'y1926'); if (!ov || ov.has(Sm)) errs.push('the 1926 layer is missing or shows before the map is found');
    if (ok()) errs.push('Okafor offers the map before the curb plate'); Sm.lore.gl_plaque = 1; Sm.lore['chr:gl_plaque'] = 1; if (!ok()) errs.push('Okafor does not offer the map after the plate and the founding');
    Sm.thDone['okafor:map1926'] = 1; MO.tick(); if (!ov.has(Sm) || !Sm.lore['chr:map1926']) errs.push('her answer did not turn on the layer or leave the page'); }
  // which way the money runs (money.js, rec 14): a storefront per district follows its crew; a change makes a Gazette
  // brief; after two seen, Ray names the crew paying cash and its front clock steps back one
  { const MNm = await mod('money.js'), { THREADS } = await mod('convo.js'); const { MARKS } = await mod('act2.js'); const Sm = { stat: { shifts: 3 }, lore: {}, thDone: {}, flags: {}, ever: { fac: { kittredge: { s: 2, st: 'risen' }, spool: { s: 1, st: 'rising' } } }, fronts: { 2: { n: 3 }, 3: { n: 2 } } }, Mm = mk(Sm); Mm.setW({ did: 2 });
    const MN = MNm.installMoney(Mm.H), ask = () => THREADS.ray.filter(() => true).find((x) => x.k === 'money');
    MN.tick(); const p2 = Sm.ever.place['2:Riverside Feed & Seed']; if (!p2 || p2.sign !== 'SOLD' || !Sm.ever.place['3:Coastline Freight']) errs.push('money: the rising crews did not put up their signs: ' + JSON.stringify(Sm.ever.place));
    if (Sm.ever.place['0:Downtown Pawn & Loan'] || Sm.ever.place['4:Courtside Lofts']) errs.push('money: a sign for a crew never seen');
    if ((Sm.gzB || []).length) errs.push('money: the first look made a Gazette brief'); if (ask()) errs.push('money: Ray asked before two signs were seen');
    Mm.setW({ did: 3 }); MN.tick(); if (!ask()) errs.push('money: Ray\'s question did not come after two signs'); else if (!/Kittredge/.test(ask().a)) errs.push('money: Ray names the wrong crew: ' + ask().a);
    Sm.ever.fac.kittredge = { s: -3, st: 'broken' }; MN.tick(); const h2 = Sm.ever.place['2:Riverside Feed & Seed']; if (!h2 || h2.sign !== 'CO-OP OWNED' || !(Sm.gzB || []).some((g) => /Co-op Buys/.test(g[0]))) errs.push('money: breaking the crew did not bring the neighborhood back: ' + JSON.stringify(h2));
    if (MARKS.some((m) => m.q === 'ever:2:Riverside Feed & Seed:SOLD')) errs.push('money: the old sign stayed on the street');
    if (!/Spool Men/.test(ask().a)) errs.push('money: Ray still names a broken crew: ' + ask().a);
    Sm.thDone['ray:money'] = 1; MN.tick(); if (Sm.fronts[3].n !== 1 || !Sm.lore['chr:money'] || !Sm.money.ray) errs.push('money: Ray\'s tip did not step the clock back or leave the page'); if (ask()) errs.push('money: Ray asked twice');
    for (const d in MNm.FLOW) for (const k of ['in', 'home']) { const f = MNm.FLOW[d][k]; if (f[1].length > 14 || f[2].length > 14) errs.push('money: a sign too long for the plate: ' + f[1] + ' ' + f[2]); } }
  // the Records Annex (annex.js, recs 17 and 20): its own rooms, four search spots each a page (the cabinet's waits
  // for its opening), the cabinet a hook Ms. Ada pays once the Ledger closes, and Ruth and Hal on city hall before and after
  { const AXm = await mod('annex.js'), IN = await mod('interiors.js'), { THREADS } = await mod('convo.js'), { LORE } = await mod('story.js'); const Sa = { stat: { shifts: 2 }, lore: {}, thDone: {}, flags: {}, found: {}, side: {} }, Ma = mk(Sa), hk = { open: [], ev: [] };
    Ma.H.arcs = { hooks: { open: (k) => { hk.open.push(k); return 'q'; }, event: (k) => { hk.ev.push(k); return []; } } }; const AX = AXm.installAnnex(Ma.H), th = (id, k) => THREADS[id].filter(() => true).find((x) => x.k === k);
    if (IN.BYNAME['County Records Annex'] !== 'annex' || !IN.PLANS.annex) errs.push('annex: the Annex has no plan of its own');
    { const P = AXm.PLAN.plan; if (P.some((r) => r.length !== P[0].length)) errs.push('annex: plan rows differ in length'); const st = P.map((r) => (r.match(/\*/g) || []).length); if (st.reduce((a, b) => a + b) !== 4 || st.some((n) => n > 1)) errs.push('annex: four spots, one a row'); if (!P.some((r) => /D/.test(r))) errs.push('annex: no door'); }
    if (th('ruth', 'cityhall')) errs.push('annex: Ruth on city hall before the letters or four shifts');
    [0, 1, 2, 3].forEach((n) => { Sa.found['in:4:annex:105:' + n] = 1; }); AX.tick();
    if (!Sa.lore['chr:ax_letters'] || !Sa.lore['chr:ax_reel'] || Sa.lore['chr:ax_cabinet']) errs.push('annex: the spots left the wrong pages: ' + Object.keys(Sa.lore));
    if (hk.open.indexOf('ax87') < 0) errs.push('annex: the cabinet did not open its hook');
    const ru = th('ruth', 'cityhall'), ha = th('hal', 'cityhall'); if (!ru || !ha || !/RECEIVED|wrote back/.test(ru.a) || /Walter Marsh, with/.test(ru.a)) errs.push('annex: Ruth\'s city hall answer before the Ledger');
    const ad = th('ada', 'cab87'); if (!ad || !/Della Marsh/.test(ad.a)) errs.push('annex: Ms. Ada\'s held cabinet before the case closes');
    Sa.thDone['ada:cab87'] = 1; AX.tick(); if (Sa.annex.cab || hk.ev.length) errs.push('annex: the cabinet opened before the Ledger closed');
    Sa.side.ledger5 = 1; AX.tick(); if (Sa.thDone['ada:cab87'] != null || !th('ada', 'cab87') || !/wrote "No."/.test(th('ada', 'cab87').a)) errs.push('annex: after the Ledger, Ms. Ada\'s question did not come back with the open cabinet');
    if (!/Walter Marsh/.test(ru.a) || !/stilts/.test(ha.a) || !(Sa.gzB || []).some((g) => /Council/.test(g[0]))) errs.push('annex: solving the Ledger did not change how the districts talk about city hall');
    Sa.thDone['ada:cab87'] = 1; AX.tick(); if (!Sa.annex.cab || hk.ev.indexOf('annex:cab') < 0 || !Sa.lore['chr:ax_cabinet']) errs.push('annex: the cabinet did not open, pay its hook or leave its page'); if (th('ada', 'cab87')) errs.push('annex: Ms. Ada offers the cabinet twice'); }
  // roll call's screen goes by rule, not load order (rollscreen.js): a letter, then a truth, then today's condition;
  // the one without the screen is said on the air (the condition by shift13, a truth on the roll call card)
  { const RS = await mod('rollscreen.js'); for (const order of [0, 1]) { const Sq = { stat: { shifts: 2 }, side: {} }, Q = mk(Sq); Q.setW({ did: -1 }); MB._truths = 0; MB.rcSlots = null; let mail = null; MB.rcScr = () => mail; let condCalls = 0;
    const cond = () => RS.rcSlot(MB, 3, 'cond', (free) => { if (!free) return null; condCalls++; return ['Today\'s conditions', 'Rain', 'Play to it.']; });
    if (order) { cond(); T.installTruths(Q.H, Q.E); } else { T.installTruths(Q.H, Q.E); cond(); }
    const a = MB.rcScr(); if (!a || a[0] !== 'What this city knows' || condCalls) errs.push('load order ' + order + ': the truth did not keep the screen over the condition: ' + JSON.stringify(a));
    const b = MB.rcScr(); if (!b || b[0] !== 'Today\'s conditions') errs.push('load order ' + order + ': the condition did not get the screen once the truth was said');
    Sq.stat.shifts = 3; mail = ['Mail', 'x', 'y']; const c = MB.rcScr(); if (c[0] !== 'Mail') errs.push('a letter lost the screen'); mail = null;
    const g = globalThis.document; globalThis.document = { getElementById: () => ({ hidden: false }) }; const r0 = Q.out.radio.length; const d = MB.rcScr(); globalThis.document = g;
    if (d) errs.push('something took the roll call card\'s letter slot'); if (Q.out.radio.length !== r0 + 1 || !/What this city knows/.test(Q.out.radio[r0] || '')) errs.push('on the roll call card the truth was not said on the air'); } }
  console.log('truths', T.TRUTHS.length, 'award', A.out.award);
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0); })();

// Hooks and cliffhangers (owner's call, 2026-12-25: every story keeps a reason to come back, and a hook is always paid
// off): every chapter of every tale and every built turning point leaves a hook; each hook says something where it opens,
// something the next shift picks up, and has a payoff that something can produce (a later chapter, a turning point, a
// quest's end) or one of its own. The ledger plays forward with nothing else happening and every hook ends paid.
// Then the protection detail (protect.js): its three stages down three branches, the move outside policy never paying,
// and in the game the offer, the cue, the turning point's card (what it answers, what it leaves), the sign, the
// briefing picking the hook up next shift, and a chapter's end card saying its hook.
const { chromium } = require('playwright'); const url = require('url'), path = require('path');
const PORT = process.env.PORT || 8765, ROOT = process.env.ROOT_PATH || '';
const mod = (f) => import(url.pathToFileURL(path.resolve(__dirname, '../academy/' + f)).href);
(async () => { const errs = [];
  const HK = await mod('cliff.js'), PD = await mod('protect.js'), H = HK.HOOKS;
  // ---------- the table ----------
  const PRODUCERS = new Set(['sedan3', 'arc4', 'detail:1', 'detail:2', 'detail:3', 'detail:quit', 'trial:1', 'trial:2', 'inf:1', 'inf:2', 'arc5:1', 'arc5:2', 'arc6', 'arc6:1', 'arc6:2', 'tale:fire', 'tale:hour', 'tale:staged', 'hunt:linings', 'hunt:spool', 'hunt:1', 'hunt:2', 'mp:1', 'mp:2', 'missing']); ['transport', 'rivalry', 'storm'].forEach((k) => [1, 2].forEach((n) => PRODUCERS.add('q2:' + k + ':' + n))); [1, 2, 3].forEach((n) => PRODUCERS.add('q2:op:' + n)); PRODUCERS.add('q2:festival:1'); for (let d = 0; d < 5; d++) { PRODUCERS.add('ch:' + d); ['brk', 'lost', 'back'].forEach((k) => PRODUCERS.add('front' + d + k)); }
  const o0 = { title: 'Seal 0417', u: 'K9', lead: 'Sgt. Abel Fontaine', d: 1, at: 'Eastside Plaza', names: 'Sonny Wexler, who drives the tow truck', who: 'Marco Diaz', fac: 'backrow', check: 'It checked out.' }, val = (v, ...a) => (typeof v === 'function' ? v(...a) : v);
  for (const k in H) { const h = H[k], q = val(h.q, o0), up = val(h.up, o0), pay = val(h.pay, o0) || [];
    if (!q || q.length < 20) errs.push(k + ': no pull forward where it opens'); if (!up && !h.gz && !h.radio && !h.who) errs.push(k + ': nothing picks it up next shift');
    if (!pay.length && !h.end) errs.push(k + ': never paid off (no payer and no payoff of its own)'); if (!h.end && !h.sure) errs.push(k + ': no payoff of its own and no reason the story always reaches its payer');
    pay.forEach((p) => { if (!PRODUCERS.has(p)) errs.push(k + ': paid by "' + p + '", which nothing produces'); });
    if (pay.length && !h.a) errs.push(k + ': paid with no answer to show'); if (h.end && !val(h.end.a, { flags: {} }, null, o0)) errs.push(k + ': its own payoff says nothing');
    [q, up].concat(h.who ? [h.who[1]] : []).forEach((t) => { if (t && t.length > 190) errs.push(k + ': a line too long for the card: ' + t.slice(0, 40)); }); }
  ['sedan', 'fire', 'hour', 'staged'].forEach((t) => { for (let d = 0; d < 5; d++) if (!Object.keys(H).some((k) => H[k].tale === t && H[k].from === 'ch:' + d)) errs.push(t + ' chapter ' + (d + 1) + ' ends with no hook'); });
  for (let d = 0; d < 5; d++) ['brk', 'lost', 'back'].forEach((k) => { if (!H[HK.frontHook(d, k)]) errs.push('front ' + d + ' ' + k + ' leaves no hook'); });
  // ---------- the ledger: open every hook, play shifts forward; the sure ones get their payers; nothing stays open ----------
  { let s = 0; const S = { flags: {}, flagSh: {}, ever: {} }, said = [], Hh = { S, saveS() {}, beat: (f) => f(), radio: (w, t) => said.push(t), disp: () => ({ label: 'Dispatch' }) }, L = HK.installHooks(Hh, () => S.ever, () => s);
    Object.keys(H).forEach((k) => L.open(k, k === 'st' || /^inf/.test(k) ? o0 : k === 'cold' ? { title: 'Seal 0417' } : k === 'unit' ? { u: 'K9', lead: 'Sgt. Abel Fontaine' } : /^mh/.test(k) ? { who: 'Odessa Marlow' } : undefined)); const n0 = L.openList().length; if (n0 !== Object.keys(H).length) errs.push('ledger opened ' + n0 + ' of ' + Object.keys(H).length);
    if (!S.flags.hk_sed0 || S.flagSh.hk_sed0 !== 0) errs.push('a hook did not leave its flag for the briefing');
    for (s = 1; s < 12; s++) L.onShift(); const left = L.openList(); left.forEach((k) => { const h = H[k] || H[k.replace(/\d+$/, '')]; if (!h.sure) errs.push(k + ' still open after eleven shifts'); });
    if (!S.ever.hk.sed0.up) errs.push('the next shift did not pick a hook up'); if (!(S.gzB || []).length) errs.push('no hook reached the Gazette');
    ['ch:0', 'ch:1', 'ch:2', 'ch:3', 'ch:4', 'sedan3', 'detail:2', 'detail:3', 'trial:2', 'inf:2', 'arc5:2', 'arc6:2', 'tale:fire', 'tale:hour', 'tale:staged', 'hunt:2', 'hunt:linings', 'hunt:spool', 'mp:2', 'q2:transport:2', 'q2:rivalry:2', 'q2:storm:2', 'q2:op:2', 'q2:op:3'].forEach((e) => L.event(e)); const ans = L.event('arc4', { v: 'plea', ray: 'betray' });
    if (!ans.some((a) => /plea/.test(a)) || !ans.some((a) => /2003/.test(a))) errs.push('the trial\'s answers do not follow its branch: ' + ans);
    const still = L.openList(); if (still.length) errs.push('hooks never paid: ' + still.join(', ')); if (S.flags.hk_sed0) errs.push('a paid hook kept its flag (people would still bring it up)'); }
  // ---------- the protection detail, three branches ----------
  const play = (picks, right) => new Promise((res) => { const pd = {}; const Hh = { S: { flags: picks.card ? { cardLogged: 1 } : {}, facts: {} }, sayAs: (id) => id, dialogue: (lines, cb) => { let r = 0;
      for (const l of lines) { if (l[0] === 'choice') { const o = l[1].find((x) => picks.re.some((re) => re.test(x.t))) || l[1][0]; if (o.fx) o.fx(); if (o.reply) o.reply.forEach((x) => { if (x[0] === 'fx') x[1](); }); } else if (l[0] === 'fx') l[1](); else if (l[0] === 'q') r += right ? 1 : 0; }
      cb({ right: r }); } }; let n = 1, hk = []; const go = () => PD.runStage(Hh, pd, n, (id) => { hk.push(id); return 'hook ' + id; }, () => { if (n++ < 3) go(); else res([pd, hk]); }); go(); });
  const [kept, kh] = await play({ re: [/Walk the house/, /Run its plate/, /Send it to the juror/, /side door/] }, 1);
  const [cost] = await play({ re: [/Walk the house/, /Run its plate/, /night unit on Alma/, /side door/] }, 1);
  const [lost] = await play({ re: [/your own cell/, /tires/, /Send it to the juror/, /subpoena/] }, 1);
  const [bad] = await play({ re: [/Walk the house/, /Run its plate/, /Send it to the juror/, /Lights and siren/] }, 1);
  console.log('detail', kept.out, cost.out, lost.out, bad.out, kh.join(','));
  if (kept.out !== 'kept' || cost.out !== 'cost' || lost.out !== 'lost') errs.push('detail branches: ' + [kept.out, cost.out, lost.out]);
  if (bad.out === 'kept') errs.push('lights and siren for four blocks still kept the witness in full');
  if (kh.join() !== 'pd1,pd2') errs.push('the detail\'s stages did not end on their hooks: ' + kh);
  const cK = PD.detailClimax(kept, true), cL = PD.detailClimax(lost, true);
  if (cK.place[0].sign === cL.place[0].sign || cK.who.alma === cL.who.alma || cK.gz[0] === cL.gz[0] || cK.kind === cL.kind) errs.push('two detail branches leave the same city');
  if (cK.hook !== 'pd3' || cL.hook !== 'pdq' || cK.ev[0] !== 'detail:3' || cL.ev[0] !== 'detail:quit') errs.push('the detail\'s turning point pays or leaves the wrong hooks');
  [cK, cL, PD.detailClimax(cost, true)].forEach((c) => c.place.forEach((p) => { if (p.sign.length > 14 || p.sub.length > 14) errs.push('a sign too long for the plate: ' + p.sign + ' ' + p.sub); }));
  // ---------- Arc IV, the trial: the defense reads your choices back; Ray turns unless you checked him twice ----------
  { const TR = await mod('trial.js'); const trial = (flags, re, right) => new Promise((res) => { const tr = {}; const Hh = { S: { flags, facts: {} }, sayAs: (id) => id, dialogue: (lines, cb) => { let r = 0;
        for (const l of lines) { if (l[0] === 'choice') { const o = l[1].find((x) => re.some((y) => y.test(x.t))) || l[1][0]; if (o.fx) o.fx(); (o.reply || []).forEach((x) => { if (x[0] === 'fx') x[1](); }); } else if (l[0] === 'q') r += right; } cb({ right: r }); } };
      let n = 1; const go = () => TR.runTrial(Hh, tr, n, (id) => 'hook ' + id, () => { if (n++ < 2) go(); else res(tr); }); go(); });
    const honest = [/supplemental/, /Ray's book/, /should have|isn't logged|One source/];
    const clean = await trial({ tvPhotos: 1, cardLogged: 1, heardOffer: 1, gaveTV: 1, nineTwice: 1, n4ray: 1, n4greer: 1 }, honest, 1);
    const thin = await trial({ gaveTV: 1, nineTwice: 1, n4ray: 1, n4greer: 1 }, honest, 1);
    const walks = await trial({ gaveTV: 1, heardOffer: 1 }, [/Leave the report/, /by the book|logged properly|plenty/], 1);
    const tamper = await trial({ gaveTV: 1, nineTwice: 1, n4ray: 1, n4greer: 1 }, [/from memory/, /Ray's book/, /should have/], 1);
    const once = await trial({ tvPhotos: 1, nineTwice: 1, n4ray: 1 }, [/supplemental/, /Leave Ray alone/], 1);
    console.log('trial', clean.v, thin.v, walks.v, tamper.v, once.v + '/' + once.ray);
    if (clean.v !== 'convicted' || clean.ray !== 'held') errs.push('a clean case with Ray checked twice did not convict: ' + JSON.stringify(clean));
    if (thin.v !== 'plea') errs.push('one soft spot, disclosed, did not end in a plea: ' + thin.v); if (walks.v !== 'walks' || walks.ray !== 'betray') errs.push('two soft spots, hidden, and Ray never heard: ' + JSON.stringify(walks));
    if (tamper.v === 'convicted' || tamper.v === thin.v && tamper.v !== 'walks') errs.push('writing the report after the fact paid: ' + tamper.v); if (once.ray !== 'betray') errs.push('Ray heard once and never checked still held');
    const cC = TR.trialClimax(clean), cW = TR.trialClimax(walks); if (cC.who.lassiter === cW.who.lassiter || cC.place[0].sub === cW.place[0].sub || cC.hook === cW.hook || cW.kind !== 'betrayal') errs.push('two verdicts leave the same city: ' + [cC.who.lassiter, cW.who.lassiter, cW.kind]);
    [cC, cW, TR.trialClimax(thin)].forEach((c) => c.place.forEach((p) => { if (p.sign.length > 14 || p.sub.length > 14) errs.push('a trial sign too long: ' + p.sub); })); }
  // ---------- the informant: by policy it can pay; off the books it burns; a holding faction feeds a plant ----------
  { const IN = await mod('informant.js'); const src = (st, re, right) => new Promise((res) => { const inf = { fac: 'backrow', st }; const Hh = { S: { flags: {}, facts: {} }, sayAs: (id) => id, dialogue: (lines, cb) => { let r = 0;
        for (const l of lines) { if (l[0] === 'choice') { const o = l[1].find((x) => re.some((y) => y.test(x.t))) || l[1][0]; if (o.fx) o.fx(); } else if (l[0] === 'q') r += right; } cb({ right: r }); } };
      let n = 1, hk = []; const go = () => IN.runInformant(Hh, inf, n, (id) => { hk.push(id); return 'hook'; }, () => { if (n++ < 2) go(); else res([inf, hk]); }); go(); });
    const by = /sergeant/, [w] = await src('split', [by, /Move on it/], 1), [c] = await src('split', [by, /Verify/], 1), [bt] = await src('holding', [by, /Move on it/], 1), [su, sh2] = await src('holding', [by, /Verify/], 1), [bu] = await src('split', [/twenty dollars/, /Move on it/], 1), [pr] = await src('split', [by, /Promise/], 1);
    console.log('informant', w.out, c.out, bt.out, su.out, bu.out, pr.out, sh2.join());
    if (w.out !== 'win' || c.out !== 'cost' || bt.out !== 'betrayed' || su.out !== 'setup') errs.push('informant branches: ' + [w.out, c.out, bt.out, su.out]);
    if (bu.out !== 'burned' || pr.out !== 'burned') errs.push('a source paid from your pocket or promised a deal still paid: ' + [bu.out, pr.out]); if (sh2.join() !== 'inf1') errs.push('the first meeting did not end on its hook');
    const kinds = ['win', 'cost', 'betrayed', 'setup', 'burned'].map((k) => IN.infClimax({ fac: 'graycoats', out: k })); if (new Set(kinds.map((x) => x.fac[0][2] + x.title)).size !== 5) errs.push('informant endings repeat');
    if (kinds[2].kind !== 'betrayal' || kinds[4].kind !== 'loss') errs.push('informant climax kinds: ' + kinds.map((x) => x.kind)); }
  // ---------- Arc V: Danny weighs what you did; the probation officer is the hard trade; a wire off the books never pays ----------
  { const A5 = await mod('arc5.js'); const p5 = (S, re, right) => new Promise((res) => { const a5 = {}; const Hh = { S, sayAs: (id) => id, dialogue: (lines, cb) => { let r = 0;
        for (const l of lines) { if (l[0] === 'choice') { const o = l[1].find((x) => re.some((y) => y.test(x.t))) || l[1][0]; if (o.fx) o.fx(); } else if (l[0] === 'q') r += right; } cb({ right: r }); } };
      let n = 1; const go = () => A5.runArc5(Hh, a5, n, () => 'hook', () => { if (n++ < 2) go(); else res(a5); }); go(); });
    const good = { flags: { reportedThreat: 1 }, npc: { rosa: 3 }, ever: { who: {} } };
    const job = await p5(good, [/glad you're home/, /between you and Danny/], 1), son = await p5({ flags: {}, npc: {}, ever: { who: {} } }, [/years, Danny/, /between you and Danny/], 1), po = await p5(good, [/glad/, /probation officer/], 1), wire = await p5(good, [/wire/, /between you and Danny/], 1);
    console.log('arc5', job.out, son.out, po.out, wire.out); if (job.out !== 'job' || son.out !== 'sonny' || po.out !== 'trade') errs.push('Arc V branches: ' + [job.out, son.out, po.out]); if (wire.out === 'job') errs.push('a wire off the books still brought Danny to the job');
    const c1 = A5.arc5Climax(job), c2 = A5.arc5Climax(son); if (c1.place[0].at === c2.place[0].at || c1.who.danny === c2.who.danny || c2.kind !== 'tragedy') errs.push('Arc V endings leave the same city'); }
  // ---------- Arc VI: the debrief is yours to give; writing his report never pays; Castillo's fate reads your whole record ----------
  { const A6 = await mod('arc6.js'); const p6 = (S, re, right) => new Promise((res) => { const a6 = {}; const Hh = { S, sayAs: (id) => id, dialogue: (lines, cb) => { let r = 0;
        for (const l of lines) { if (l[0] === 'choice') { const o = l[1].find((x) => re.some((y) => y.test(x.t))) || l[1][0]; if (o.fx) o.fx(); } else if (l[0] === 'q') r += right; } cb({ right: r }); } };
      let n = 1; const go = () => A6.runArc6(Hh, a6, n, () => 'hook', () => { if (n++ < 2) go(); else res(a6); }); go(); });
    const best = { flags: { paidDelgado: 1, reportedThreat: 1, cardLogged: 1, heardOffer: 1, nineTwice: 1, firmArrest: 1 }, ever: { who: { lassiter: 'prison' } } }, none = { flags: { heardOffer: 1 }, ever: { who: { lassiter: 'free' } } };
    const g = await p6(best, [/what just happened|Where would you go|What does the case/, /I'll take him/], 1), w = await p6(best, [/square it|write it up|add photos/, /I'll take him/], 1), lo = await p6(none, [/Free food|Back of the house|Photos first/, /ready/], 0);
    console.log('arc6', g.cadet + '/' + g.cas, w.cadet, lo.cadet + '/' + lo.cas); if (g.cadet !== 'good' || g.cas !== 'watch') errs.push('Arc VI: teaching well with a clean record: ' + g.cadet + '/' + g.cas);
    if (w.cadet !== 'quit') errs.push('writing the cadet\'s report for him still turned out well'); if (lo.cas !== 'fishing' || lo.cadet !== 'quit') errs.push('Arc VI low record: ' + lo.cadet + '/' + lo.cas);
    const c1 = A6.arc6Climax(g), c2 = A6.arc6Climax(lo); if (c1.who.castillo === c2.who.castillo || c1.place[0].sub === c2.place[0].sub) errs.push('Arc VI endings leave the same city'); }
  // ---------- the other tales' Arc III: each of the chapter's three endings is a turning point that agrees with it ----------
  { const T3 = await mod('tales3.js'); const FL = { fire: [{ warrantFire: 1, shawRoom: 1 }, { warrantFire: 1 }, {}], hour: [{ noraPath: 1, bagChain: 1 }, { noraPath: 1 }, {}], staged: [{ yardWarrant: 1, titoTalk: 1 }, { yardWarrant: 1, titoPress: 1 }, { titoPress: 1 }] };
    for (const t in FL) { const TM = await mod('tale_' + t + '.js'); const cs = FL[t].map((f) => [T3.taleClimax(t, f), TM.ENDING(f)]);
      cs.forEach(([c, en]) => { if (c.title !== en.title) errs.push(t + ': the turning point says "' + c.title + '" where the chapter ended "' + en.title + '"'); c.place.forEach((p) => { if (p.sign.length > 14 || p.sub.length > 14) errs.push(t + ': sign too long ' + p.sub); }); if (!H[c.hook]) errs.push(t + ': its hook does not exist'); });
      if (new Set(cs.map(([c]) => c.place[0].sub + c.fac[0][2])).size !== 3) errs.push(t + ': three endings, not three cities'); } }
  // ---------- the side lines' turning points: sagas, cold cases, the Light, the units ----------
  { const TN = await mod('turns.js'), SG = await mod('sagas.js'); const S = { side: {}, coldRec: { payroll: { done: 1 }, shelf: { done: 0 } }, keeper: { ans: 4, miss: 2 }, units: { patrol: 1, k9: 1, det: 1 }, flags: { b214ask: 1, p213found: 1 } };
    SG.SAGAS.forEach((q) => { S.side[q.id] = q.steps.length; }); const ids = TN.due(S, () => false); console.log('turns due', ids.join(' '));
    if (ids.length !== 5 + 1 + 1 + 2) errs.push('side-line turning points due: ' + ids);
    ids.forEach((id) => { const c = TN.turnFor(id, S, 2); if (!c) { errs.push(id + ' builds nothing'); return; } if (!H[c.hook]) errs.push(id + ': its hook does not exist'); (c.place || []).forEach((p) => { if (p.sign.length > 14 || p.sub.length > 14) errs.push(id + ': sign too long ' + p.sign + '/' + p.sub); }); if (!c.rows.length || !c.gz) errs.push(id + ': no rows or no Gazette'); });
    const lit = TN.turnFor('light', S), auto = TN.turnFor('light', { keeper: { ans: 1, miss: 5 } }); if (lit.who.roz === auto.who.roz) errs.push('the Light ends the same both ways');
    if (TN.turnFor('saga:streetlight', S).sign[1] === TN.turnFor('saga:streetlight', { flags: {} }).sign[1]) errs.push('the streetlight saga ignores page 213'); }
  // ---------- the manhunt: contain, don't chase ----------
  { const MH = await mod('manhunt.js'); const ph = (re, right) => new Promise((res) => { const mh = { fac: 'spool' }; const Hh = { S: { flags: {}, facts: {} }, dialogue: (lines, cb) => { let r = 0;
        for (const l of lines) { if (l[0] === 'choice') { const o = l[1].find((x) => re.some((y) => y.test(x.t))) || l[1][0]; if (o.fx) o.fx(); } else if (l[0] === 'q') r += right; } cb({ right: r }); } };
      let n = 1, hk = []; const go = () => MH.runHunt(Hh, mh, n, (id) => { hk.push(id); return 'hook'; }, () => { if (n++ < 2) go(); else res([mh, hk]); }); go(); });
    const [ok, hk] = await ph([/perimeter/, /Wait for the units/], 1), [chase] = await ph([/on foot/, /Wait for the units/], 1), [tire] = await ph([/perimeter/, /tire/], 1);
    console.log('manhunt', ok.out, chase.out, tire.out, hk.join()); if (ok.out !== 'caught' || chase.out !== 'gone' || tire.out !== 'gone') errs.push('manhunt branches: ' + [ok.out, chase.out, tire.out]); if (hk.join() !== 'mh1') errs.push('the sighting did not end on its hook');
    const c = MH.huntClimax(ok); if (!H[c.hook] || c.id !== 'hunt:spool') errs.push('the manhunt\'s turning point'); }
  // ---------- the missing person: the routine is the lead; there is no 24-hour rule ----------
  { const MP = await mod('missing.js'); const pm = (re, fl) => new Promise((res) => { const mp = {}; const Hh = { S: { flags: fl || {}, facts: {} }, dialogue: (lines, cb) => { for (const l of lines) { if (l[0] === 'choice') { const o = l[1].find((x) => re.some((y) => y.test(x.t))) || l[1][0]; if (o.fx) o.fx(); } } cb({ right: 1 }); } };
      let n = 1; const go = () => MP.runMissing(Hh, mp, n, () => 'hook', () => { if (n++ < 2) go(); else res(mp); }); go(); });
    const f = await pm([/take the report now/, /old depot/]), w = await pm([/Call back tomorrow/, /old depot/]), x = await pm([/take the report now/, /pigeons/]);
    console.log('missing', f.out, w.out, x.out); if (f.out !== 'found' || w.out !== 'late' || x.out !== 'late') errs.push('missing person branches: ' + [f.out, w.out, x.out]);
    const c = MP.missingClimax(f); if (!H[c.hook] || c.place[0].sign.length > 14) errs.push('the missing person\'s turning point'); }
  // ---------- quests2.js: each type down its good path and its weaker one; the move outside policy never pays ----------
  { const Q = await mod('quests2.js'); const pq = (id, re, right, fl) => new Promise((res) => { const q = {}, D = Q.Q2[id]; const Hh = { S: { flags: fl || {}, facts: {} }, dialogue: (lines, cb) => { let r = 0; for (const l of lines) { if (l[0] === 'choice') { const o = l[1].find((x) => re.some((y) => y.test(x.t))) || l[1][0]; if (o.fx) o.fx(); } else if (l[0] === 'q') r += right; } cb({ right: r }); } };
      let n = 1; const go = () => D.run(Hh, q, n, () => 'hook', () => { if (n++ < D.n) go(); else res(q); }); go(); });
    const R = { transport: [[/Check the seal/, /Radio it in/], [/Open it/, /Radio it in/], 'clean'], rivalry: [[/Good luck/, /fixed it/], [/Good luck/, /team call/], 'friend'], festival: [[/Walk the crowd/, /Kneel/, /Step in between/], [/Walk the crowd/, /Kneel/, /Arrest both/], 'tradition'], storm: [[/seniors first/, /name boards/], [/flooded street/, /Clear the road/], 'kept'], op: [[/Watch the yard/, /Log every/, /Announce/], [/Watch the yard/, /Log every/, /fast and loud/], 'broken'] };
    for (const id in R) { const good = await pq(id, R[id][0], 1), bad = await pq(id, R[id][1], 1); if (good.out !== R[id][2] || bad.out === R[id][2]) errs.push(id + ': good ' + good.out + ', outside policy ' + bad.out); const c = Q.q2Climax(id, good), c2 = Q.q2Climax(id, bad); if (!H[c.hook] || !H[c2.hook] || c.hook === c2.hook) errs.push(id + ': its turning points\' hooks'); (c.place || []).concat(c2.place || []).forEach((p) => { if (p.sign.length > 14 || p.sub.length > 14) errs.push(id + ': sign too long ' + p.sub); }); }
    console.log('quests2 ok'); }
  // ---------- story court dates: stand on what you did, admit what you didn't ----------
  { const CD = await mod('courtdate.js'); const pc2 = (id, src, re, right) => new Promise((res) => { const ct = { id, q: src }; CD.runCourt({ S: { flags: {}, facts: {} }, dialogue: (lines, cb) => { let r = 0; for (const l of lines) { if (l[0] === 'choice') { const o = l[1].find((x) => re.test(x.t)) || l[1][0]; if (o.fx) o.fx(); } else if (l[0] === 'q') r += right; } cb({ right: r }); } }, ct, () => res(ct)); });
    const h = await pc2('hunt:spool', { contain: 2 }, /warrant was/, 1), o = await pc2('hunt:spool', { contain: 2 }, /loading copper/, 1), w = await pc2('q2:op', { book: 0 }, /knocked/, 1);
    console.log('court dates', h.out, o.out, w.out); if (h.out !== 'held' || o.out !== 'plea' || w.out !== 'plea') errs.push('court dates: ' + [h.out, o.out, w.out]);
    for (const id in CD.CASES) { const c = CD.courtClimax({ id, out: 'held' }); if (!H[c.hook] || !CD.CASES[id].at) errs.push('court date ' + id); } }
  // ---------- in the game ----------
  const b = await chromium.launch(); const a = await (await b.newContext({ viewport: { width: 1280, height: 760 } })).newPage(); a.on('pageerror', (e) => errs.push('page: ' + e.message));
  await a.goto('http://localhost:' + PORT + '/' + ROOT + 'academy/?mock&skiptitle&seed=5&calm');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 4, unlocked: [0, 1, 2, 3, 4], shift: 'day', unit: 'patrol', xp: 9000, calls: 40, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, tutDone: 1, tale: 'sedan', story: { 0: 6, 1: 5, 2: 5, 3: 4 }, flags: { cardLogged: 1 }, fronts: { 4: { n: 4, sh: 0, port: {} } } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {});
  await a.waitForFunction(() => window.__pc && window.__pc.W && window.__pc.UC && window.__pc.UC.AR, null, { timeout: 30000 });
  await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); pc.late.unpause(); if (pc.VAR) pc.VAR.wantPair = () => false; });
  // the offer: on the air, then a shield at her door
  let cue = null; for (let i = 0; i < 150 && !cue; i++) { await a.waitForTimeout(1000); cue = await a.evaluate(() => { const pc = window.__pc; document.querySelectorAll('.tCard,.lorePop,.lootBox').forEach((x) => x.remove()); if (!document.getElementById('modal').hidden) pc.closeModal(); const d = document.getElementById('dlg'); if (!d.hidden) { const o = d.querySelector('.dlgOpts [data-k]') || [...d.querySelectorAll('button')].find((b) => /Leave|▸/.test(b.textContent) && b.getClientRects().length); if (o) o.click(); else d.click(); } if (pc.call && !document.querySelector('.arcCard')) pc.dropCall(); const C = pc.ia && pc.ia.CUES; const e = pc.S.ever || {}; const c = C && C.list.find((x) => x.id === 'detail'); return c ? { label: c.label, tag: c.tag, pd: e.pd } : null; }); }
  if (!cue) errs.push('the protection detail was never offered at Justice Row\'s four'); else { console.log('cue', JSON.stringify(cue)); if (!/Alma Reyes/.test(cue.label)) errs.push('the cue does not name her: ' + cue.label); }
  // the hooks of the chapters already closed: only the newest opens; a chapter end card says its hook
  const ch = await a.evaluate(async () => { const pc = window.__pc, AR = pc.UC.AR, led = AR.hooks.ledger; const before = Object.keys(led).slice(); pc.S.story[4] = 99; pc.openModal('<div class="chEnd"><h2>By the Book</h2><p class="chNext">The story is complete.</p></div>'); await new Promise((r) => setTimeout(r, 300)); const t = (document.querySelector('.chEnd .hkQ') || {}).textContent; pc.closeModal(); return { before, t, sed4: !!led.sed4, sed3: led.sed3 }; });
  console.log('chapters', JSON.stringify(ch)); if (ch.before.join() !== 'sed3') errs.push('an old save opened the wrong chapter hooks: ' + ch.before); if (!/Ray\. Again/.test(ch.t || '')) errs.push('the chapter card does not say its hook: ' + ch.t); if (!ch.sed3 || !ch.sed3.p) errs.push('closing chapter 5 did not pay chapter 4\'s hook');
  // the detail's turning point, the hard way, played the way the game plays it: queued, it waits for a quiet street and
  // no call; while it's up nothing else is dispatched (one big moment at a time), and its rows never say a thing twice
  await a.evaluate(async () => { const pc = window.__pc, AR = pc.UC.AR, e = AR.ever; await AR.loadPD(); const C = pc.ia.CUES, c0 = C.list.find((x) => x.id === 'detail'); if (c0) C.drop(c0); e.pd = { st: 'done', sh: 0, o: 0, out: 'lost', quit: 1, cover: 'juror' }; AR.hooks.open('pd2'); AR.queue('detail'); e.lastSh = -9; });
  let tp = null; for (let i = 0; i < 240 && !tp; i++) { await a.waitForTimeout(1000); tp = await a.evaluate(() => { const pc = window.__pc; if (!document.querySelector('.arcCard')) { document.querySelectorAll('.tCard,.lorePop,.lootBox').forEach((x) => x.remove()); if (!document.getElementById('modal').hidden) pc.closeModal(); const d = document.getElementById('dlg'); if (!d.hidden) { const o = d.querySelector('.dlgOpts [data-k]') || [...d.querySelectorAll('button')].find((b) => /Leave|▸/.test(b.textContent) && b.getClientRects().length); if (o) o.click(); else d.click(); } /* a street scene plays through, the way a player taps it */ if (pc.call && !document.querySelector('.arcCard')) pc.dropCall(); /* and a call already waiting goes to another unit */ return null; } return 1; }); }
  if (!tp) { errs.push('the detail\'s turning point never played on a quiet street'); console.log(await a.evaluate(() => { const pc = window.__pc, e = pc.UC.AR.ever, el = document.getElementById('callCard'); return JSON.stringify({ q: e.q, lastSh: e.lastSh, cc: el && !el.hidden, dlg: document.getElementById('dlg').hidden, modal: document.getElementById('modal').hidden, sc: !!(pc.SC && pc.SC.on), PDM: !!pc.UC.AR.PDM, dt: document.getElementById('dlg').innerText.slice(0, 200), opts: document.getElementById('dlg').innerHTML.slice(0, 600) }); })); } else {
    for (let i = 0; i < 4; i++) { await a.waitForTimeout(1500); const cc = await a.evaluate(() => { const el = document.getElementById('callCard'); return !!(el && !el.hidden && el.getClientRects().length && getComputedStyle(el).display !== 'none' && getComputedStyle(el).visibility !== 'hidden'); }); if (cc) { errs.push('a call panel is showing over the turning point\'s card'); break; } }
    await a.screenshot({ path: '/tmp/tcliff-card.png' }).catch(() => {}); }
  tp = await a.evaluate(() => { const pc = window.__pc, AR = pc.UC.AR, e = AR.ever; const rows = [...document.querySelectorAll('.arcCard li')].map((x) => x.innerText); const card = (document.querySelector('.arcCard') || {}).innerText || ''; pc.closeModal(); const mk = []; AR.marks((k, x, y, t) => mk.push(t));
    return { card, rows, sign: e.place['4:Magnolia Terrace'], who: e.who.alma, pd2: e.hk.pd2, pdq: e.hk.pdq, fac: (e.fac.graycoats || {}).st, mk, n: (pc.S.fronts[4] || {}).n }; });
  console.log('turning point', JSON.stringify(Object.assign({}, tp, { card: tp.card.slice(0, 160), rows: tp.rows.length })));
  { const W = (t) => new Set(t.toLowerCase().match(/[a-z']{4,}/g) || []); for (let x = 0; x < tp.rows.length; x++) for (let y = x + 1; y < tp.rows.length; y++) { const A = W(tp.rows[x]), B = W(tp.rows[y]), n = [...A].filter((w) => B.has(w)).length; if (n / Math.min(A.size, B.size) > .5) errs.push('two rows on the card say the same thing: ' + tp.rows[x] + ' / ' + tp.rows[y]); } }
  if (!/The Witness Who Left/.test(tp.card)) errs.push('the detail\'s turning point card did not play');
  if (!tp.pd2 || tp.pd2.by !== 'detail:quit' || !/second bunch of lilies/.test(tp.card)) errs.push('the card did not answer the open hook');
  if (!tp.pdq || tp.pdq.p || !/Tell the next one to be braver/.test(tp.card)) errs.push('the card did not leave its own hook');
  if (!tp.sign || tp.sign.sign !== 'FOR RENT' || tp.who !== 'moved') errs.push('the street and her fate did not change: ' + JSON.stringify(tp.sign) + tp.who);
  if (!tp.mk.some((t) => /Magnolia Terrace/.test(t))) errs.push('no gold mark at her house');

  // the trial's turning point: Ray turned and Lassiter walks; it answers the arrest's hook and leaves its own
  const t4 = await a.evaluate(async () => { const pc = window.__pc, AR = pc.UC.AR, e = AR.ever; await AR.loadTR(); e.tr = { st: 'done', v: 'walks', ray: 'betray' }; AR.hooks.open('sedan3'); AR.present('arc4', true);
    const card = (document.querySelector('.arcCard') || {}).innerText || ''; pc.closeModal(); return { card, who: e.who.lassiter, ray: e.who.ray, s3: e.hk.sedan3, w: e.hk.tr4w, fac: (e.fac.graycoats || {}).st, sign: e.place['4:Clerk of Court'] }; });
  console.log('trial card', t4.who, t4.ray, t4.fac, JSON.stringify(t4.sign));
  if (!/Not Guilty/.test(t4.card) || !/A betrayal/.test(t4.card)) errs.push('the trial\'s turning point did not play as a betrayal');
  if (!t4.s3 || t4.s3.by !== 'arc4' || !/found its doubt/.test(t4.card)) errs.push('the trial did not answer the arrest\'s hook');
  if (!t4.w || t4.w.p || t4.who !== 'free' || t4.ray !== 'defense') errs.push('the trial left the wrong city: ' + JSON.stringify([t4.w, t4.who, t4.ray]));
  // the informant's turning point: a plant, and the Back Row gets bolder
  const ti = await a.evaluate(async () => { const pc = window.__pc, AR = pc.UC.AR, e = AR.ever; await AR.loadIN(); e.inf = { fac: 'backrow', st: 'holding', n: 'done', out: 'betrayed', doc: 1 }; AR.hooks.open('inf1', { who: 'Marco Diaz', fac: 'backrow' }); AR.present('inf:backrow', true);
    const card = (document.querySelector('.arcCard') || {}).innerText || ''; pc.closeModal(); return { card, fac: (e.fac.backrow || {}).st, inf1: e.hk.inf1, infB: e.hk.infB, cleared: e.inf === null }; });
  if (!/A Note on the Pillow/.test(ti.card) || !/you moved on it/.test(ti.card) || ti.fac !== 'risen' || !ti.infB || !ti.cleared) errs.push('the informant\'s turning point: ' + JSON.stringify(Object.assign({}, ti, { card: ti.card.slice(0, 120) })));
  // next shift: the briefing picks the new hook up
  const br = await a.evaluate(async () => { const pc = window.__pc, F = await import('/academy/fallout.js'); const Fl = F.installFallout({ S: pc.S, saveS() {}, shiftNo: () => 999 }); return Fl.rows().concat(Fl.rows(), Fl.rows()); });
  if (!br.some((r) => /^hk_/.test(r.k))) errs.push('the briefing did not pick the hook up: ' + JSON.stringify(br));
  await b.close();
  if (errs.length) { console.log('FAIL\n' + errs.join('\n')); process.exit(1); } console.log('no errors'); })();

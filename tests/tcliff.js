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
  const PRODUCERS = new Set(['sedan3', 'arc4', 'detail:1', 'detail:2', 'detail:3', 'detail:quit', 'trial:1', 'trial:2']); for (let d = 0; d < 5; d++) { PRODUCERS.add('ch:' + d); ['brk', 'lost', 'back'].forEach((k) => PRODUCERS.add('front' + d + k)); }
  const o0 = { d: 1, at: 'Eastside Plaza', names: 'Sonny Wexler, who drives the tow truck' }, val = (v, ...a) => (typeof v === 'function' ? v(...a) : v);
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
    Object.keys(H).forEach((k) => L.open(k, k === 'st' ? o0 : undefined)); const n0 = L.openList().length; if (n0 !== Object.keys(H).length) errs.push('ledger opened ' + n0 + ' of ' + Object.keys(H).length);
    if (!S.flags.hk_sed0 || S.flagSh.hk_sed0 !== 0) errs.push('a hook did not leave its flag for the briefing');
    for (s = 1; s < 12; s++) L.onShift(); const left = L.openList(); left.forEach((k) => { const h = H[k] || H[k.replace(/\d+$/, '')]; if (!h.sure) errs.push(k + ' still open after eleven shifts'); });
    if (!S.ever.hk.sed0.up) errs.push('the next shift did not pick a hook up'); if (!(S.gzB || []).length) errs.push('no hook reached the Gazette');
    ['ch:0', 'ch:1', 'ch:2', 'ch:3', 'ch:4', 'sedan3', 'detail:2', 'detail:3', 'trial:2'].forEach((e) => L.event(e)); const ans = L.event('arc4', { v: 'plea', ray: 'betray' });
    if (!ans.some((a) => /plea/.test(a)) || !ans.some((a) => /defense/.test(a))) errs.push('the trial\'s answers do not follow its branch: ' + ans);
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
  // ---------- in the game ----------
  const b = await chromium.launch(); const a = await (await b.newContext({ viewport: { width: 1280, height: 760 } })).newPage(); a.on('pageerror', (e) => errs.push('page: ' + e.message));
  await a.goto('http://localhost:' + PORT + '/' + ROOT + 'academy/?mock&skiptitle&seed=5&calm');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 4, unlocked: [0, 1, 2, 3, 4], shift: 'day', unit: 'patrol', xp: 9000, calls: 40, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, tutDone: 1, tale: 'sedan', story: { 0: 6, 1: 5, 2: 5, 3: 4 }, flags: { cardLogged: 1 }, fronts: { 4: { n: 4, sh: 0, port: {} } } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {});
  await a.waitForFunction(() => window.__pc && window.__pc.W && window.__pc.UC && window.__pc.UC.AR, null, { timeout: 30000 });
  await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); pc.late.unpause(); if (pc.VAR) pc.VAR.wantPair = () => false; });
  // the offer: on the air, then a shield at her door
  let cue = null; for (let i = 0; i < 80 && !cue; i++) { await a.waitForTimeout(1000); cue = await a.evaluate(() => { const pc = window.__pc; document.querySelectorAll('.tCard,.lorePop,.lootBox').forEach((x) => x.remove()); if (!document.getElementById('modal').hidden) pc.closeModal(); const C = pc.ia && pc.ia.CUES; const e = pc.S.ever || {}; const c = C && C.list.find((x) => x.id === 'detail'); return c ? { label: c.label, tag: c.tag, pd: e.pd } : null; }); }
  if (!cue) errs.push('the protection detail was never offered at Justice Row\'s four'); else { console.log('cue', JSON.stringify(cue)); if (!/Alma Reyes/.test(cue.label)) errs.push('the cue does not name her: ' + cue.label); }
  // the hooks of the chapters already closed: only the newest opens; a chapter end card says its hook
  const ch = await a.evaluate(async () => { const pc = window.__pc, AR = pc.UC.AR, led = AR.hooks.ledger; const before = Object.keys(led).slice(); pc.S.story[4] = 99; pc.openModal('<div class="chEnd"><h2>By the Book</h2><p class="chNext">The story is complete.</p></div>'); await new Promise((r) => setTimeout(r, 300)); const t = (document.querySelector('.chEnd .hkQ') || {}).textContent; pc.closeModal(); return { before, t, sed4: !!led.sed4, sed3: led.sed3 }; });
  console.log('chapters', JSON.stringify(ch)); if (ch.before.join() !== 'sed3') errs.push('an old save opened the wrong chapter hooks: ' + ch.before); if (!/Ray\. Again/.test(ch.t || '')) errs.push('the chapter card does not say its hook: ' + ch.t); if (!ch.sed3 || !ch.sed3.p) errs.push('closing chapter 5 did not pay chapter 4\'s hook');
  // the detail's turning point, the hard way: its card answers the open detail hook and leaves the next one
  const tp = await a.evaluate(async () => { const pc = window.__pc, AR = pc.UC.AR, e = AR.ever; await AR.loadPD(); e.pd = { st: 'done', sh: 0, o: 0, out: 'lost', quit: 1, cover: 'juror' }; AR.hooks.open('pd2'); AR.present('detail', true);
    const card = (document.querySelector('.arcCard') || {}).innerText || ''; pc.closeModal(); const mk = []; AR.marks((k, x, y, t) => mk.push(t));
    return { card, sign: e.place['4:Magnolia Terrace'], who: e.who.alma, pd2: e.hk.pd2, pdq: e.hk.pdq, fac: (e.fac.graycoats || {}).st, mk, n: (pc.S.fronts[4] || {}).n }; });
  console.log('turning point', JSON.stringify(Object.assign({}, tp, { card: tp.card.slice(0, 160) })));
  if (!/The Witness Who Left/.test(tp.card)) errs.push('the detail\'s turning point card did not play');
  if (!tp.pd2 || tp.pd2.by !== 'detail:quit' || !/did not take the stand/.test(tp.card)) errs.push('the card did not answer the open hook');
  if (!tp.pdq || tp.pdq.p || !/Tell the next one to be braver/.test(tp.card)) errs.push('the card did not leave its own hook');
  if (!tp.sign || tp.sign.sign !== 'FOR RENT' || tp.who !== 'moved') errs.push('the street and her fate did not change: ' + JSON.stringify(tp.sign) + tp.who);
  if (!tp.mk.some((t) => /Magnolia Terrace/.test(t))) errs.push('no gold mark at her house');
  await a.screenshot({ path: '/tmp/tcliff-card.png' }).catch(() => {});
  // the trial's turning point: Ray turned and Lassiter walks; it answers the arrest's hook and leaves its own
  const t4 = await a.evaluate(async () => { const pc = window.__pc, AR = pc.UC.AR, e = AR.ever; await AR.loadTR(); e.tr = { st: 'done', v: 'walks', ray: 'betray' }; AR.hooks.open('sedan3'); AR.present('arc4', true);
    const card = (document.querySelector('.arcCard') || {}).innerText || ''; pc.closeModal(); return { card, who: e.who.lassiter, ray: e.who.ray, s3: e.hk.sedan3, w: e.hk.tr4w, fac: (e.fac.graycoats || {}).st, sign: e.place['4:Clerk of Court'] }; });
  console.log('trial card', t4.who, t4.ray, t4.fac, JSON.stringify(t4.sign));
  if (!/Not Guilty/.test(t4.card) || !/A betrayal/.test(t4.card)) errs.push('the trial\'s turning point did not play as a betrayal');
  if (!t4.s3 || t4.s3.by !== 'arc4' || !/fell apart on cross/.test(t4.card)) errs.push('the trial did not answer the arrest\'s hook');
  if (!t4.w || t4.w.p || t4.who !== 'free' || t4.ray !== 'defense') errs.push('the trial left the wrong city: ' + JSON.stringify([t4.w, t4.who, t4.ray]));
  // next shift: the briefing picks the new hook up
  const br = await a.evaluate(async () => { const pc = window.__pc, F = await import('/academy/fallout.js'); const Fl = F.installFallout({ S: pc.S, saveS() {}, shiftNo: () => 999 }); return Fl.rows().concat(Fl.rows(), Fl.rows()); });
  if (!br.some((r) => /^hk_/.test(r.k))) errs.push('the briefing did not pick the hook up: ' + JSON.stringify(br));
  await b.close();
  if (errs.length) { console.log('FAIL\n' + errs.join('\n')); process.exit(1); } console.log('no errors'); })();

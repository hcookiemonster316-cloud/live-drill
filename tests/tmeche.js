// people mechanics, part two (meche.js): a want you can help with (item 115), introducing two people (item 109) and a
// second chance for a repeat offender (item 114).
// Want: a regular at 3 hearts names what they want; the right office files it; next shift in their district it is on
// the street (a prop by their place), they get a heart, the Gazette runs it, and they thank you the next time you talk.
// Introduce: a regular who needs what another has; Introduce walks them over; a later shift brings a heart from each.
// Referral: at the second meeting with a repeat offender, a referral that fits; handled fairly, the third run-in is
// skipped and dispatch says it worked.
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  const PORT = process.env.PORT || 8765;
  await a.goto('http://localhost:' + PORT + '/academy/?mock&skiptitle&calm&seed=7&people&refer&skill&welfem&holvis');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 99 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {});
  await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 }); await a.waitForTimeout(1200);
  await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); if (pc.late && pc.late.unpause) pc.late.unpause(); pc.VAR.wantPair = () => false; pc.holdCalls(99999); if (pc.curCall) pc.dropCall(); });
  const pickOpt = async (re, tries) => { for (let i = 0; i < (tries || 40); i++) { await a.waitForTimeout(250); const r = await a.evaluate((src) => { document.querySelectorAll('.rv').forEach((x) => { const k = x.querySelector('[data-a=keep]'); if (k) k.click(); else x.click(); }); const d = document.getElementById('dlg'), o = [...d.querySelectorAll('.dlgOpts [data-k]')], m = o.find((x) => new RegExp(src).test(x.textContent)); if (m) { m.click(); return 'hit'; } if (o.length) return 'other:' + o.map((x) => x.textContent).join(' | '); if (!d.hidden) d.click(); return ''; }, re.source); if (r === 'hit') return true; if (r.slice(0, 6) === 'other:') return r; } return false; };
  const waitStat = async (k, n) => { const end = Date.now() + 90000; while (Date.now() < end) { if (await a.evaluate((k) => { const pc = window.__pc; if (!document.getElementById('modal').hidden) pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); document.querySelectorAll('.promo,.twist').forEach((x) => x.click()); document.querySelectorAll('.rv').forEach((x) => { const k = x.querySelector('[data-a=keep]'); if (k) k.click(); else x.click(); }); /* a loot reveal holds the street until it goes in the locker */  /* a promotion from the RP these pay holds the street (paused) until tapped */ return !!(pc.S.stat || {})[k]; }, k)) return true; await finish(); await a.waitForTimeout(600); } return false; };
  const finish = async () => { for (let i = 0; i < 40; i++) { const open = await a.evaluate(() => { document.querySelectorAll('.promo').forEach((x) => x.click()); document.querySelectorAll('.rv').forEach((x) => { const k = x.querySelector('[data-a=keep]'); if (k) k.click(); else x.click(); }); /* a loot reveal holds the street until it goes in the locker */  const d = document.getElementById('dlg'); if (d.hidden) return false; const o = d.querySelector('.dlgOpts [data-k]'); if (o) o.click(); else d.click(); return true; }); if (!open) return; await a.waitForTimeout(200); } };
  const said = () => a.evaluate(() => (window.__pc.DLG_LOG || []).slice(-12).map((x) => (Array.isArray(x) ? x.join(' ') : JSON.stringify(x))).join(' / '));
  const talkTo = (id) => a.evaluate((id) => { const pc = window.__pc; pc.closeModal(); const n = pc.NPCS.find((x) => x.id === id); pc.npcTalk({ n, x: pc.P.x, y: pc.P.y, ph: 0 }); }, id);
  const ready = async () => { await a.evaluate(async () => { (await import('./mechb.js')).MB.memTalk({ n: window.__pc.NPCS.find((x) => x.id === 'delgado') }, 'x'); }); await a.waitForFunction(async () => (await import('./mechb.js')).MB.meReady(), null, { timeout: 8000 }).catch(() => errs.push('meche.js never loaded')); };
  // 1) a want: Delgado's bench
  await a.evaluate(() => { const S = window.__pc.S; S.holSh = window.__pc.MEM.shiftNo; S.npc.delgado = 3; S.want = {}; delete S.peSh; delete S.mqSh; delete S.fbSh; }); await ready();
  await a.evaluate(() => { delete window.__pc.S.peSh; window.__pc.S.want = {}; }); await talkTo('delgado');
  const w1 = await pickOpt(/Parks Department/); if (w1 !== true) errs.push('Delgado did not name what he wants: ' + w1);
  await a.waitForTimeout(300); if (process.env.SHOT) await a.screenshot({ path: process.env.SHOT }); await finish();
  const wf = await a.evaluate(() => JSON.stringify(window.__pc.S.want.delgado)); console.log('want', wf); if (!/filed/.test(wf)) errs.push('the right office did not file it');
  await a.evaluate(async () => { const pc = window.__pc, S = pc.S; S.want.delgado.sh = -1; S.want.delgado.d = pc.W.did; window.__xp0 = S.xp; const m = await import('./meche.js'); m.tick((await import('./mechb.js')).MB.H); });
  const done = await waitStat('wantDone'); if (!done) errs.push('the want was never granted (pacing beat)');
  await a.waitForTimeout(1600);
  const wr = await a.evaluate(() => { const pc = window.__pc, S = pc.S, pr = pc.W.props.find((p) => p.meW === 'delgado'); if (pr) pc.P.x = pr.x - 2, pc.P.y = pr.y - 1; return { npc: S.npc.delgado, prop: pr && pr.t, gz: (S.gzB || []).length, xp: S.xp - window.__xp0, st: S.want.delgado.st }; });
  console.log('granted', JSON.stringify(wr)); if (wr.npc !== 4 || wr.prop !== 'bench' || !wr.gz) errs.push('granting did not change the street, trust and paper: ' + JSON.stringify(wr));
  await a.waitForTimeout(800); if (process.env.SHOT2) await a.screenshot({ path: process.env.SHOT2 });
  await talkTo('delgado'); await a.waitForTimeout(600); const th = await said(); await finish(); if (!/Look at them sit/.test(th)) errs.push('Delgado did not thank you: ' + th.slice(-200));
  // 2) introduce Ms. Okafor to Sgt. Pruitt
  await a.evaluate(() => { const S = window.__pc.S; S.npc.okafor = 2; S.npc.pruitt = 2; S.intro = {}; delete S.peSh; }); await talkTo('okafor');
  const i1 = await pickOpt(/Introduce her to Sgt\. Pruitt/); if (i1 !== true) errs.push('no Introduce option for Okafor: ' + i1); await finish();
  await a.evaluate(async () => { const S = window.__pc.S; S.intro.okafor.sh = -1; const m = await import('./meche.js'); m.tick((await import('./mechb.js')).MB.H); });
  const idn = await waitStat('introDone'); if (!idn) console.log('pace', JSON.stringify(await a.evaluate(() => ({ beats: window.__pc.PACE.beats, dbg: window.__pc.PACE.dbg, busy: window.__pc.busy(), intro: window.__pc.S.intro, call: !!window.__pc.curCall })))); if (!idn) errs.push('the introduction never paid off');
  const ir = await a.evaluate(() => ({ o: window.__pc.S.npc.okafor, p: window.__pc.S.npc.pruitt })); console.log('intro', JSON.stringify(ir)); if (ir.o !== 3 || ir.p !== 3) errs.push('introducing gave no hearts: ' + JSON.stringify(ir));
  await talkTo('pruitt'); await a.waitForTimeout(600); const pt = await said(); await finish(); if (!/story hour|little ones/.test(pt)) errs.push('Pruitt did not say how it went: ' + pt.slice(-200));
  // 3) a referral for Dale Hutchins at the second meeting
  await a.evaluate(async () => { const pc = window.__pc, S = pc.S, m = await import('./mechb.js'), sid = pc.sayAs('t_dale', { name: 'Dale Hutchins', icon: '🧔', role: 'Drives a rusted pickup' }); pc.closeModal(); S.reps = S.reps || {}; S.reps.dale = { st: 1, w: ['talk'], last: 'talk', right: 0, sh: -1 };
    window.__c3 = { rep: { id: 'dale', stage: 1, name: 'Dale Hutchins' }, way: 'talk', cid: sid }; pc.dialogue(m.MB.refer(window.__c3), () => {}, { kicker: 'CALL' }); });
  const r1 = await pickOpt(/repair voucher/); if (r1 !== true) errs.push('no referral at the second meeting: ' + r1); await a.waitForTimeout(300); if (process.env.SHOT3) await a.screenshot({ path: process.env.SHOT3 }); await finish();
  await a.evaluate(async () => { const S = window.__pc.S; S.reps.dale.st = 2; S.reps.dale.ref.sh = -1; const m = await import('./meche.js'); m.tick((await import('./mechb.js')).MB.H); });
  const rw = await waitStat('referWorked');
  const rr = await a.evaluate(() => window.__pc.S.reps.dale); console.log('refer', JSON.stringify(rr)); if (!rw || rr.st !== 3 || rr.right < 3) errs.push('the referral did not skip the third run-in: ' + JSON.stringify(rr));
  const twice = await a.evaluate(async () => (await import('./mechb.js')).MB.refer(window.__c3).length); if (twice) errs.push('the referral was offered twice');
  // 5) a friend's skill on a call: Earl at five hearts, a hit-and-run's choice, the fitting way marked
  await a.evaluate(async () => { const pc = window.__pc, S = pc.S, m = await import('./mechb.js'); pc.closeModal(); S.npc.earl = 5; S.skillWk = {}; window.__c5 = { where: 'Oak Ave', title: 'Hit and run' };
    window.__ch = ['choice', [{ t: 'Look at the glass first', good: 1 }, { t: 'Take their word for it', bad: 1 }], 'The car'];
    pc.dialogue(m.MB.skill(window.__c5, 'hitrun', window.__ch), () => {}, { kicker: 'CALL' }); });
  const k1 = await pickOpt(/Call Big Earl/); if (k1 !== true) errs.push('no friend to call on the hit-and-run: ' + k1);
  let mk = ''; for (let i = 0; i < 40 && !mk; i++) { await a.waitForTimeout(250); mk = await a.evaluate(() => { const d = document.getElementById('dlg'), o = [...d.querySelectorAll('.dlgOpts [data-k]')].find((x) => /Look at the glass/.test(x.textContent)); if (o) return o.innerHTML; if (!d.hidden && !d.querySelector('.dlgOpts [data-k]')) d.click(); return ''; }); } if (process.env.SHOT6) await a.screenshot({ path: process.env.SHOT6 }); if (!/💛|ico|<svg|<canvas|<img/.test(mk)) errs.push('the fitting way was not marked: ' + mk.slice(0, 200));
  const k2 = await pickOpt(/Look at the glass/); if (k2 !== true) errs.push('the marked way could not be picked: ' + k2); await finish();
  const kr = await a.evaluate(async () => ({ wk: (window.__pc.S.skillWk || {}).earl, row: (window.__c5.mbRows || [])[0], }));
  console.log('skill', JSON.stringify(kr)); if (kr.wk == null || !kr.row) errs.push('the friend\'s help was not recorded');
  const again = await a.evaluate(async () => { const m = await import('./meche.js'); return m.skillFor(window.__pc.S, 'hitrun'); }); if (again) errs.push('the same friend was offered twice in a week');
  // 6) a ride-along: Dot asks at five hearts; next shift she reacts after two calls, then the ride ends with a heart
  await a.evaluate(() => { const S = window.__pc.S; S.npc.dot = 5; S.rideA = {}; delete S.peSh; }); await talkTo('dot');
  const rd = await pickOpt(/Say yes/); if (rd !== true) errs.push('Dot did not ask to ride along: ' + rd); await finish();
  await a.evaluate(async () => { const S = window.__pc.S, m = await import('./meche.js'), H = (await import('./mechb.js')).MB.H; if (!S.rideA.dot) return; S.rideA.dot.sh = -1; m.onCall(H, { title: 'x' }, { n: 3, right: 3 }); m.onCall(H, { title: 'y' }, { n: 3, right: 1 }); });
  let rdone = false; const rEnd = Date.now() + 90000; while (!rdone && Date.now() < rEnd) { await finish(); await a.waitForTimeout(700); rdone = await a.evaluate(() => { const pc = window.__pc; if (!document.getElementById('modal').hidden) pc.closeModal(); return !!(pc.S.stat || {}).rideDone; }); }
  await a.waitForTimeout(500); if (process.env.SHOT5) await a.screenshot({ path: process.env.SHOT5 }); await finish();
  const rr2 = await a.evaluate(() => ({ npc: window.__pc.S.npc.dot, st: (window.__pc.S.rideA.dot || {}).st })); console.log('ride', JSON.stringify(rr2)); if (!rdone || rr2.npc !== 6 || rr2.st !== 'done') errs.push('the ride-along did not end with a heart: ' + JSON.stringify(rr2));
  // 7) Your Path names the regular here who is one heart from their next step (item 108)
  const ps = await a.evaluate(() => { const pc = window.__pc; pc.S.npc.marcus = 4; const st = pc.PATH.nextStep(); return st && st.t + ' | ' + st.s; }); console.log('path', ps);
  if (/^Learn/.test(ps || '') && !/one heart from/.test(ps)) errs.push('Your Path does not name the regular one heart from their next step: ' + ps);
  // 8) a weekly check-in: Pruitt asks at two hearts; on his day his door is a spot; walking up opens the visit (an emergency
  // on the third visit here, because of &welfem): call rescue and stay
  await a.evaluate(() => { const S = window.__pc.S; S.npc.pruitt = 3; S.welf = {}; S.want.pruitt = { st: 'done', thx: 1 }; delete S.peSh; }); await talkTo('pruitt');
  const wl = await pickOpt(/Put them on your list/); if (wl !== true) errs.push('Pruitt did not ask for check-ins: ' + wl); await finish();
  const visit = async () => { await a.waitForFunction(() => document.getElementById('dlg').hidden, null, { timeout: 8000 }).catch(() => {}); await a.evaluate(async () => { const pc = window.__pc, S = pc.S, r = S.welf.pruitt; if (pc.curCall) pc.dropCall(); /* a call on the card holds the door (meche.js spotsWatch) */ r.day = ((((S.cal && S.cal.day) || 1) - 1) % 7 + 7) % 7; r.last = -1; r.told = -1; const m = await import('./meche.js'); m.tick((await import('./mechb.js')).MB.H); });
    const sp = await a.evaluate(async () => { const pc = window.__pc, marks = []; (await import('./meche.js')).spotMarks(pc.W.did, (k, x, y, l) => marks.push([x, y, l])); const m = marks.find((x) => /Check-in/.test(x[2])); if (m) { pc.P.x = m[0]; pc.P.y = m[1]; } document.querySelectorAll('.rv').forEach((x) => { const k = x.querySelector('[data-a=keep]'); if (k) k.click(); else x.click(); }); return m; }); return sp; };
  for (let v = 0; v < 3; v++) { const sp = await visit(); if (!sp) { errs.push('no check-in door on the map'); break; } if (v < 2) { await a.waitForFunction(() => !document.getElementById('dlg').hidden, null, { timeout: 15000 }).catch(async () => errs.push('walking up did not open the visit ' + JSON.stringify(await a.evaluate(() => ({ call: !!window.__pc.curCall, modal: !document.getElementById('modal').hidden, n: (window.__pc.S.welf.pruitt || {}).n, P: [window.__pc.P.x, window.__pc.P.y], free: window.__pc.free, paused: window.__pc.paused, stg: !!self.__pcStg, hold: !!self.__pcHold, off: !!window.__pc.S.offDuty, inside: !!window.__pc.inside, sb: !!window.__pc.storyBusy, sc: !!(typeof window.__pc.scene === 'function' ? window.__pc.scene() : window.__pc.scene), dlg: !document.getElementById('dlg').hidden, pur: !!window.__pc.PUR }))))); /* a loaded CI machine: the door is checked every 900 ms; the log says what held it */ await finish(); } }
  const em = await pickOpt(/Call rescue, then stay/); if (em !== true) errs.push('no emergency on the third check-in: ' + em); await a.waitForTimeout(300); if (process.env.SHOT7) await a.screenshot({ path: process.env.SHOT7 }); await finish();
  const wr2 = await a.evaluate(() => ({ n: window.__pc.S.welf.pruitt.n, saved: (window.__pc.S.stat || {}).welfSaved })); console.log('welfare', JSON.stringify(wr2)); if (wr2.n !== 3 || !wr2.saved) errs.push('the check-ins did not count: ' + JSON.stringify(wr2));
  // 9) business watch: Kim joins (three hearts, a block that trusts you); a tip marks his door; walking up adds a lead
  await a.evaluate(() => { const pc = window.__pc, S = pc.S, n = pc.NPCS.find((x) => x.id === 'kim'); S.npc.kim = 3; S.bw = {}; S.want.kim = { st: 'done', thx: 1 }; delete S.peSh; window.__kimD = n.d; }); await talkTo('kim');
  const bj = await pickOpt(/Sign them up/); if (bj !== true) errs.push('Kim did not bring up the business watch: ' + bj); await finish();
  const bwd = await a.evaluate(async () => { const pc = window.__pc, S = pc.S, n = pc.NPCS.find((x) => x.id === 'kim'); S.bw.kim.sh = -1; delete S.bwSh; n.d = pc.W.did; const W = pc.W; if (!W.lots.some((l) => l.door && l.kind === n.home)) { const l = W.lots.find((q) => q.door); window.__kimHome = n.home; n.home = l.kind; } const m = await import('./meche.js'); m.tick((await import('./mechb.js')).MB.H); return n.home; });
  let bsp = null; const bEnd = Date.now() + 60000; while (!bsp && Date.now() < bEnd) { await finish(); await a.waitForTimeout(600); bsp = await a.evaluate(async () => { const pc = window.__pc, marks = []; (await import('./meche.js')).spotMarks(pc.W.did, (k, x, y, l) => marks.push([x, y, l])); const m = marks.find((x) => /Watch tip/.test(x[2])); if (m) { pc.P.x = m[0]; pc.P.y = m[1]; } return m; }); }
  if (!bsp) errs.push('no business watch tip came in (' + bwd + ')'); else { await a.waitForFunction(() => !document.getElementById('dlg').hidden, null, { timeout: 6000 }).catch(() => errs.push('walking up to the tip did not open it')); await finish(); }
  const bt = await a.evaluate(() => { const pc = window.__pc, n = pc.NPCS.find((x) => x.id === 'kim'); n.d = window.__kimD; if (window.__kimHome) n.home = window.__kimHome; return { tips: pc.S.bw.kim.tips, stat: (pc.S.stat || {}).bwTip }; }); console.log('bwatch', JSON.stringify(bt)); if (bt.tips !== 1 || !bt.stat) errs.push('the tip did not land: ' + JSON.stringify(bt));
  // 10) a kind no (131), a bad day (123) and a holiday visit (135), all through the talk beat
  await a.evaluate(() => { const S = window.__pc.S; S.npc.marcus = 2; S.want.marcus = { st: 'done', thx: 1 }; S.intro.marcus = { st: 'luck' }; S.badDay = { marcus: 0 }; S.badSh = 0; delete S.favorSh; S.favorQ = {}; delete S.peSh; S.mq = { marcus: { done: 1 } }; }); await talkTo('marcus');
  const kn = await pickOpt(/give the reason/); if (kn !== true) errs.push('Marcus did not ask a favor: ' + kn); await finish();
  const fq = await a.evaluate(() => window.__pc.S.favorQ.marcus); if (fq !== 'kind') errs.push('the kind no was not recorded: ' + fq);
  await a.evaluate(() => { const pc = window.__pc, S = pc.S; S.npc.kevin = 2; S.want.kevin = { st: 'done', thx: 1 }; S.intro.kevin = { st: 'luck' }; S.badDay = {}; delete S.badSh; delete S.peSh; S.favorSh = pc.MEM.shiftNo; }); await talkTo('kevin');
  const bd = await pickOpt(/wrong today/); if (bd !== true) errs.push('no bad day to notice: ' + bd); await finish();
  const kv = await a.evaluate(() => window.__pc.S.npc.kevin); if (kv !== 3) errs.push('asking about a bad day gave no heart: ' + kv);
  await a.evaluate(async () => { const pc = window.__pc, S = pc.S, n = pc.NPCS.find((x) => x.id === 'gus'); window.__gusD = n.d; n.d = pc.W.did; S.npc.gus = 1; delete S.holSh; S.hol = {}; const m = await import('./meche.js'); m.tick((await import('./mechb.js')).MB.H); });
  const hd = await a.evaluate(() => (window.__pc.S.hol || {}).gus); if (!hd) errs.push('no holiday visit was suggested');
  await talkTo('gus'); await a.waitForTimeout(600); const hs = await said(); await finish(); const gh = await a.evaluate(() => { const pc = window.__pc; pc.NPCS.find((x) => x.id === 'gus').d = window.__gusD; return pc.S.npc.gus; });
  console.log('small', JSON.stringify({ fq, kv, gus: gh })); if (gh !== 3 || !/cookies/.test(hs)) errs.push('the holiday visit did not land: ' + gh + ' ' + hs.slice(-120));
  // 11) greet by name (116): someone you've met; the right name of three
  await a.evaluate(() => { const S = window.__pc.S; S.npc.okafor = 3; S.want.okafor = { st: 'done', thx: 1 }; S.welf = Object.assign(S.welf || {}, { okafor: { off: 1 } }); S.badDay = { okafor: window.__pc.MEM.shiftNo }; S.favorQ = Object.assign(S.favorQ || {}, { okafor: 'kind' }); S.greet = {}; delete S.peSh; }); await talkTo('okafor');
  const gr = await pickOpt(/Hey, Okafor!/); if (gr !== true) errs.push('no greeting by name for Okafor: ' + gr); await finish();
  const gg = await a.evaluate(() => (window.__pc.S.greet.okafor || {}).ok); if (gg !== 1) errs.push('the right name did not count: ' + gg);
  // 4) the journal card names the want and the introduction
  await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); pc.journal(); }); await a.waitForTimeout(300);
  await a.evaluate(() => { const t = document.querySelector('.lkTabs [data-j="cast"]'); if (t) t.click(); }); await a.waitForTimeout(400);
  const jw = await a.evaluate(() => { const l = [...document.querySelectorAll('.tWant')]; if (l[0]) l[0].scrollIntoView(); return l.map((x) => x.textContent); }); console.log('journal', JSON.stringify(jw));
  if (process.env.SHOT4) await a.screenshot({ path: process.env.SHOT4 });
  if (!jw.some((t) => /helped with a bench/.test(t)) || !jw.some((t) => /introduced them/.test(t))) errs.push('the journal card does not show the want or the introduction');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();

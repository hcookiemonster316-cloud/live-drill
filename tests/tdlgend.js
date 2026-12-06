// dialogue plan items 77, 78, 79, 80, 81, 82, 83, 84, 85, 87, 88, 93 (disputes), 86, 99, 100, 101, 103, 105, 107, 108, 109: banter threads (part two follows part one on a later ride), the
// partner's check-in after a rough call, bark cooldowns with urgent lines cutting through, your style reflected,
// per-character read-aloud voices, the shift opener naming yesterday, and your words kept on the map
const { chromium } = require('playwright');
const U = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=8&opener&vmail&darc&deaf';
(async () => { const b = await chromium.launch(); const a = await b.newPage(); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto(U); await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 99 }, mem: { d: [], shift: 4, pr: [] } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 });
    const r = await a.evaluate(() => { const pc = window.__pc, S = pc.S, sh = pc.MEM.shiftNo, o = {};
    // 85: part two waits for a later shift, then comes first
    S.ctHeard = { park4: sh }; o.same = (pc.late.CT.pick('park') || { s: {} }).s.hook;
    S.ctHeard = { park4: sh - 1 }; o.next = (pc.late.CT.pick('park') || { s: {} }).s.hook;
    // 86: the check-in
    S.ciSh = -1; pc.late.CT.checkIn('park', 'Park'); o.chips = document.querySelectorAll('.ctCheck [data-ci]').length; const real = document.querySelector('.ctCheck [data-ci="real"]'); if (real) real.click(); o.ci = (S.ciLast || {}).park;
    // 77: onlookers react to a harsh talk, and the body cam log (footage search) keeps it
    S.camLog = []; pc.deReact({ x: pc.P.x, y: pc.P.y, title: 'Noise complaint' }, { pj: { respect: 0, voice: 1 } }); o.onlook = (S.camLog || []).filter((x) => x[1] === 'Onlooker').map((x) => x[2]);
    // 80: the written exchange for a deaf caller
    const dn = pc.deafNote({ prio: 2, title: 'Car prowl' }, 'caller') || []; o.deaf = dn.length && dn[1][0] === 'choice' ? dn[1][1].map((x) => x.t) : [];
    // 82: an insult let go lowers the tension (after a jab that raised it)
    { const D = pc.DE; D.start({ deesc: 'lockout' }, () => {}); const st = D.state; D.choose('command'); const ins = !!st.insulted; D.choose('letgo'); const lg = st.log.find((l) => l.a === 'letgo'); o.letgo = [ins, lg ? lg.d : null]; if (D.state) D.end('win'); pc.closeModal && pc.closeModal(); }
    // 78: a crisis talk gives more time to choose than an ordinary one
    { const D = pc.DE; D.start({ deesc: 'lockout' }, () => {}); const a1 = D.state.secs; D.end('win'); D.start({ deesc: 'garage' }, () => {}); const a2 = D.state.secs; D.end('win'); pc.closeModal && pc.closeModal(); o.crisis = [a1, a2]; }
    // 101: an urgent line clears small talk and skips the cooldown
    const ped = pc.peds && pc.peds[0]; pc.POL.barks.push({ e: ped, text: 'Nice day.', t: 3, t0: 3 }); pc.POL.urgentBark(ped, 'Officer! Over here!'); o.barks = pc.POL.barks.map((x) => x.text); o.cats = Object.keys(pc.POL.catCool);
    // 103: style
    S.tone = { warm: 6, funny: 1, curious: 1 }; o.style = pc.styleOf(); o.fact = pc.lineFacts().style; o.styleLine = pc.styleLine();
    // 107: voices
    const d = pc.raVoice('Dispatch'), w = pc.raVoice('Officer Walsh'), plain = pc.raVoice(''); o.voices = [d.rate, w.rate, plain.rate];
    // 108: opener
    (S.mem.d = S.mem.d || []).push({ k: 'help', who: 'Ms. Ortiz', where: 'Palm Street', did: pc.W.did, sh: sh - 1, at: Date.now() }); o.open = pc.shiftOpener(); o.unit = ''; pc.FX.rain = pc.FX.storm = pc.FX.fog = pc.FX.cold = false; for (let i = 0; i < 30 && !/Palm Street/.test(o.unit); i++) { pc.S.lsaid = {}; o.unit = pc.lineFor('unit') || ''; } /* 84: other units name a street you worked */
    // 109: plaque
    pc.plaqueSay('I\'m here to help you, not to judge you.'); o.plaque = pc.late.mapMarks().filter((m) => m.k === 'plaque').map((m) => m.label);
    // 105: the thank-you voicemail (the same deed from yesterday)
    S.camLog = []; pc.thanksVoicemail(); o.vm = (S.camLog || []).filter((x) => x[1] === 'Voicemail').map((x) => x[2]);
    // 99 and 100: the repetition counter and the nuisance score
    o.reps = typeof pc.repeats === 'function'; o.nz = pc.POL.nuisance();
    // 81: who interprets
    const c = { vc: { k: 'language' }, interp: 1 }, ch = pc.VAR.midChoice(c, 'caller', () => {}); o.interp = ch[1].map((x) => x.t); ch[1][1].fx(); o.misled = c.misled;
    // 83: the dispatcher arc waits for radio acknowledgements, then plays scene one
    S.darc = {}; S.acks = 0; pc.dispArc(); pc.dispArc(); o.arc0 = !document.getElementById('dlg').hidden; S.acks = 2; S.darc = {}; pc.dispArc(); pc.dispArc(); o.arc1 = !document.getElementById('dlg').hidden && document.getElementById('dlg').textContent.slice(0, 200);
    return o; });
  for (let i = 0; i < 12; i++) { if (await a.$('#dlg .dlgOpts button')) break; await a.click('#dlg .dlgBody').catch(() => {}); await a.waitForTimeout(500); }
  Object.assign(r, await a.evaluate(() => { const pc = window.__pc, S = pc.S, o = {};
    // 87: co-op, first to tap speaks: the partner's pick shows live and one tap backs them up
    o.coop = 'no options'; const ob = document.querySelector('#dlg .dlgOpts button'); if (ob) { pc.COOP.coopStart('u1', 'cover'); try { pc.COOP.sawPlayer('u1', { c: 'Cadet Ray', cc: { t: 5, x: (ob.querySelector('.ot') || ob).textContent, r: 'contact' } }); } catch (e) { o.coop = 'err ' + e.message; } const bk = document.querySelector('#dlg .coBack'); o.coop = bk ? 'back' : o.coop === 'no options' ? 'no back button' : o.coop; if (bk) bk.click(); o.backed = (S.stat || {}).coopBackup || 0; o.cq = (pc.coopQuote()[0] || [])[4] || ''; pc.COOP.coopEnd && pc.COOP.coopEnd(); }
    return o; }));
  // 79: a kid caller gets the kneel option, and taking it adds the eye-level debrief row and the crouch
  r.kneel = await a.evaluate(async () => { const pc = window.__pc; await pc.loadTalk(); const c = { prio: 2, vc: { k: 'kid' }, title: 'Lost dog' }, L = pc.firstWords(c, 'caller') || [], ch = L[0] === 'choice' ? L : L.find((x) => x[0] === 'choice'); const k = ch && ch[1].find((o) => /level/.test(o.t)); if (!k) return 'no kneel option'; k.fx(); return c.kneel === 1 ? 'ok' : 'not marked'; });
  await a.evaluate(() => { const d = document.getElementById('dlg'); if (d) d.hidden = true; });
  r.keepChip = await a.waitForFunction(() => [...document.querySelectorAll('.ackChip')].some((x) => /Keep your unit/.test(x.textContent)), null, { timeout: 6000 }).then(() => true).catch(() => false);
  await a.evaluate(() => { const pc = window.__pc; document.querySelectorAll('.ctEnds').forEach((e) => e.remove()); pc.late.CT.force = 1; pc.late.CT.dispute({ k: 'park', short: 'Park' }); }); await a.waitForSelector('.ctDispute [data-side=right]', { timeout: 6000 }).catch(() => {}); const disp = await a.evaluate(() => { const b = document.querySelector('.ctDispute [data-side=right]'), n = document.querySelectorAll('.ctDispute button').length; if (b) b.click(); return { n, right: (window.__pc.S.stat || {}).dispRight || 0, heard: (window.__pc.S.dispHeard || []).length }; });
  console.log(JSON.stringify(r), JSON.stringify(disp)); const bad = [];
  if (r.coop !== 'back' || !r.backed) bad.push('co-op back-up failed: ' + r.coop);
  if (r.kneel !== 'ok') bad.push('kneel: ' + r.kneel);
  if (!r.keepChip) bad.push('no chip to keep the unit\'s words');
  if (!/^You: .* · Cadet Ray: /.test(r.cq || '')) bad.push('co-op debrief does not quote both: ' + r.cq);
  if (disp.n !== 2 || !disp.right || disp.heard !== 1) bad.push('dispute did not play or credit the right side ' + JSON.stringify(disp));
  if (/Update on the dog list/.test(r.same || '')) bad.push('part two played on the same shift');
  if (!/Update on the dog list/.test(r.next || '')) bad.push('part two did not follow on a later shift: ' + r.next);
  if (r.chips !== 3 || r.ci !== 'real') bad.push('check-in chips ' + r.chips + ' answer ' + r.ci);
  if (!r.onlook.length) bad.push('onlookers did not react or the body cam log missed it');
  if (r.deaf.length !== 2 || !/Write it down/.test(r.deaf[0])) bad.push('no written exchange for a deaf caller: ' + r.deaf);
  if (!r.letgo[0] || !(r.letgo[1] < 0)) bad.push('letting the insult go did not lower the tension: ' + r.letgo);
  if (!(r.crisis[1] > r.crisis[0])) bad.push('a crisis talk is not slower: ' + r.crisis);
  if (r.barks.length !== 1 || r.barks[0] !== 'Officer! Over here!') bad.push('urgent bark did not cut through: ' + r.barks);
  if (r.cats.join() !== 'info,small,pair') bad.push('bark categories ' + r.cats);
  if (r.style !== 'warm' || r.fact !== 'warm' || !/kindness/.test(r.styleLine)) bad.push('style not reflected');
  if (!(r.voices[0] > r.voices[2]) || r.voices[1] === r.voices[0]) bad.push('read-aloud voices do not differ ' + r.voices);
  if (!r.open || !/\|/.test(r.open)) bad.push('no shift opener');
  else if (!/Palm Street|thanks|good/i.test(r.open)) bad.push('opener does not remember yesterday: ' + r.open);
  if (!r.vm.length || !/Ortiz/.test(r.vm[0])) bad.push('no thank-you voicemail');
  if (!r.reps || typeof r.nz.score !== 'number' || !r.nz.cats) bad.push('no repetition or nuisance telemetry');
  if (r.interp.length !== 3 || !/language line/.test(r.interp[0]) || r.misled !== 1) bad.push('interpreter choice missing: ' + r.interp);
  if (r.arc0) bad.push('dispatcher arc played without radio acknowledgements');
  if (!r.arc1 || !/on the radio/.test(r.arc1)) bad.push('dispatcher arc scene one did not play: ' + r.arc1);
  if (!/Palm Street/.test(r.unit)) bad.push('radio chatter did not name your street: ' + r.unit);
  if (!r.plaque.length || !/here to help you/.test(r.plaque[0])) bad.push('no plaque on the map');
  console.log(bad.length || errs.length ? 'ERRORS ' + bad.concat(errs).join(' | ') : 'no errors'); await b.close(); process.exit(bad.length || errs.length ? 1 : 0); })();

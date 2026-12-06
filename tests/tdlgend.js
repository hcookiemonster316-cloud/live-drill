// dialogue plan items 85, 86, 101, 103, 105, 107, 108, 109: banter threads (part two follows part one on a later ride), the
// partner's check-in after a rough call, bark cooldowns with urgent lines cutting through, your style reflected,
// per-character read-aloud voices, the shift opener naming yesterday, and your words kept on the map
const { chromium } = require('playwright');
const U = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=8&opener&vmail';
(async () => { const b = await chromium.launch(); const a = await b.newPage(); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto(U); await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 99 }, mem: { d: [], shift: 4, pr: [] } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 });
  const r = await a.evaluate(() => { const pc = window.__pc, S = pc.S, sh = pc.MEM.shiftNo, o = {};
    // 85: part two waits for a later shift, then comes first
    S.ctHeard = { park4: sh }; o.same = (pc.late.CT.pick('park') || { s: {} }).s.hook;
    S.ctHeard = { park4: sh - 1 }; o.next = (pc.late.CT.pick('park') || { s: {} }).s.hook;
    // 86: the check-in
    S.ciSh = -1; pc.late.CT.checkIn('park', 'Park'); o.chips = document.querySelectorAll('.ctCheck [data-ci]').length; const real = document.querySelector('.ctCheck [data-ci="real"]'); if (real) real.click(); o.ci = (S.ciLast || {}).park;
    // 101: an urgent line clears small talk and skips the cooldown
    const ped = pc.peds && pc.peds[0]; pc.POL.barks.push({ e: ped, text: 'Nice day.', t: 3, t0: 3 }); pc.POL.urgentBark(ped, 'Officer! Over here!'); o.barks = pc.POL.barks.map((x) => x.text); o.cats = Object.keys(pc.POL.catCool);
    // 103: style
    S.tone = { warm: 6, funny: 1, curious: 1 }; o.style = pc.styleOf(); o.fact = pc.lineFacts().style; o.styleLine = pc.styleLine();
    // 107: voices
    const d = pc.raVoice('Dispatch'), w = pc.raVoice('Officer Walsh'), plain = pc.raVoice(''); o.voices = [d.rate, w.rate, plain.rate];
    // 108: opener
    (S.mem.d = S.mem.d || []).push({ k: 'help', who: 'Ms. Ortiz', where: 'Palm Street', did: pc.W.did, sh: sh - 1, at: Date.now() }); o.open = pc.shiftOpener();
    // 109: plaque
    pc.plaqueSay('I\'m here to help you, not to judge you.'); o.plaque = pc.late.mapMarks().filter((m) => m.k === 'plaque').map((m) => m.label);
    // 105: the thank-you voicemail (the same deed from yesterday)
    S.camLog = []; pc.thanksVoicemail(); o.vm = (S.camLog || []).filter((x) => x[1] === 'Voicemail').map((x) => x[2]);
    return o; });
  console.log(JSON.stringify(r)); const bad = [];
  if (/Update on the dog list/.test(r.same || '')) bad.push('part two played on the same shift');
  if (!/Update on the dog list/.test(r.next || '')) bad.push('part two did not follow on a later shift: ' + r.next);
  if (r.chips !== 3 || r.ci !== 'real') bad.push('check-in chips ' + r.chips + ' answer ' + r.ci);
  if (r.barks.length !== 1 || r.barks[0] !== 'Officer! Over here!') bad.push('urgent bark did not cut through: ' + r.barks);
  if (r.cats.join() !== 'info,small,pair') bad.push('bark categories ' + r.cats);
  if (r.style !== 'warm' || r.fact !== 'warm' || !/kindness/.test(r.styleLine)) bad.push('style not reflected');
  if (!(r.voices[0] > r.voices[2]) || r.voices[1] === r.voices[0]) bad.push('read-aloud voices do not differ ' + r.voices);
  if (!r.open || !/\|/.test(r.open)) bad.push('no shift opener');
  else if (!/Palm Street|thanks|good/i.test(r.open)) bad.push('opener does not remember yesterday: ' + r.open);
  if (!r.vm.length || !/Ortiz/.test(r.vm[0])) bad.push('no thank-you voicemail');
  if (!r.plaque.length || !/here to help you/.test(r.plaque[0])) bad.push('no plaque on the map');
  console.log(bad.length || errs.length ? 'ERRORS ' + bad.concat(errs).join(' | ') : 'no errors'); await b.close(); process.exit(bad.length || errs.length ? 1 : 0); })();

// dialogue plan, last set (PLANDLG2.md 158, 176, 192, 197, 203, 206): a young regular grows up with the term (a new
// line and a new look, kept on the calendar); your squad names you after the sims you play most; the camera pulls wide
// for a choice; a missed decision in training can be run back once a shift and lands on your sheet; a third person cuts
// into a tense talk and can be handled; a conversation can be paused and saves your place
const { chromium } = require('playwright');
const U = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=7';
(async () => { const b = await chromium.launch(); const a = await b.newPage(); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto(U); await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 4 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 });
  await a.waitForTimeout(1500); await a.evaluate(() => { window.__pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); });
  const r = await a.evaluate(() => { const pc = window.__pc, S = pc.S, T2 = pc.T2(), WV = pc.WV(), o = {}; pc.t2force(true);
    // 158: Dez at academy day 8
    const dez = pc.NPCS.find((x) => x.id === 'dez'); S.cal.day = 8; const cap0 = dez.look.cap; T2.grownLook(dez); o.capChanged = dez.look.cap !== cap0;
    const lines = WV.emit('talk', { n: dez }, 'dez').find(Array.isArray); o.grew = lines && lines.map((l) => l[1]).join(' '); o.grownSaved = S.grown && S.grown.dez; o.row = T2.grewRow(dez);
    o.again = !!WV.emit('talk', { n: dez }, 'dez').find((x) => Array.isArray(x) && /skate shop/i.test(JSON.stringify(x)));
    // 176: four Phonetic Relays in a squad
    S.squad = { code: 'TST999', name: 'T', tag: 'T' }; S.stat = S.stat || {}; S.stat.mg_relay = 4; o.nick = pc.sqNick(); o.nickSaved = S.sqNick;
    // 203: a third person in the lockout talk
    const D = pc.DE; D.start({ deesc: 'lockout' }, () => {}); D.choose('calm'); D.choose('name'); o.thirdRow = !!document.querySelector('#modal .deThird, #deLive .deThird'); o.thirdOpt = (D.state.opts || []).includes('third');
    const t0 = D.state.T; D.choose('third'); o.thirdDrop = D.state.T < t0; o.thirdOk = D.state.thirdOk; const st = D.state; D.end('win'); pc.closeModal(); pc.deReact({ x: 10, y: 10, title: 'Lockout' }, st);
    o.camLog = (S.camLog || []).some((x) => /landlord/i.test(x[1]));
    return o; });
  // 197 + 192: a decision answered wrong comes round again; the camera goes wide for the choice
  await a.evaluate(() => { const pc = window.__pc; pc.S.rwSh = -1; const q = pc.VAR.decisionQ(4); window.__dq = q; pc.dialogue([['castillo', 'Okay, here we go.'], ['q', q, 'castillo'], ['castillo', 'Let\'s keep moving.']], () => { window.__done = 1; }); });
  let picks = 0, wide = false, rewound = false;
  for (let k = 0; k < 90 && picks < 2; k++) { await a.waitForTimeout(120); const st = await a.evaluate((picks) => { const d = document.getElementById('dlg'); if (d.hidden) return 'closed'; const w = d.classList.contains('shotWide'); const rw = /Training rewind/.test(d.textContent); const qb = [...d.querySelectorAll('.dlgOpts.q [data-k]:not([disabled])')];
      if (qb.length) { const q = window.__dq; const want = picks === 0 ? qb.find((x) => x.textContent.indexOf(q.opts[q.c]) < 0) : qb.find((x) => x.textContent.indexOf(q.opts[q.c]) >= 0); (want || qb[0]).click(); return { pick: 1, w, rw }; }
      d.click(); return { w, rw }; }, picks);
    if (st === 'closed') break; if (st.w) wide = true; if (st.rw) rewound = true; if (st.pick) picks++; }
  for (let k = 0; k < 40; k++) { await a.waitForTimeout(120); const done = await a.evaluate(() => { const d = document.getElementById('dlg'); if (d.hidden) return true; d.click(); return false; }); if (done) break; }
  const rw = await a.evaluate(() => ({ rewinds: window.__pc.S.rewinds, on: window.__pc.S.rwOn, shot: window.__pc.shot() }));
  // 206: pause holds the line and saves the place
  await a.evaluate(() => { window.__pc.dialogue([['castillo', 'First thing.'], ['castillo', 'Second thing, the one I want you to hear.'], ['castillo', 'Third thing.']], () => {}); });
  await a.waitForTimeout(900); await a.click('#dlg [data-c=pause]');
  const p1 = await a.evaluate(() => ({ paused: document.getElementById('dlg').classList.contains('paused'), mid: window.__pc.S.midTalk }));
  await a.screenshot({ path: 'tdlg3.png' });
  await a.click('#dlg .dlgBody'); const p2 = await a.evaluate(() => document.getElementById('dlg').classList.contains('paused'));
  for (let k = 0; k < 40; k++) { await a.waitForTimeout(150); const done = await a.evaluate(() => { const d = document.getElementById('dlg'); if (d.hidden) return true; d.click(); return false; }); if (done) break; }
  const p3 = await a.evaluate(() => window.__pc.S.midTalk);
  console.log(JSON.stringify(r), JSON.stringify({ picks, wide, rewound, rw, p1, p2, p3 }));
  if (!r.capChanged || !/skate shop/i.test(r.grew || '') || r.grownSaved !== 0 || !/skate shop/i.test(r.row)) errs.push('Dez did not grow up: ' + JSON.stringify([r.capChanged, r.grew, r.grownSaved, r.row]));
  if (r.again) errs.push('the growing-up line came back twice');
  if (r.nick !== 'Alpha Bravo' || r.nickSaved !== 'Alpha Bravo') errs.push('no squad nickname: ' + r.nick);
  if (!r.thirdRow || !r.thirdOpt || !r.thirdDrop || !r.thirdOk) errs.push('no third person in the talk: ' + JSON.stringify([r.thirdRow, r.thirdOpt, r.thirdDrop, r.thirdOk]));
  if (!r.camLog) errs.push('the body cam did not keep the third person');
  if (!rewound || rw.rewinds !== 1 || !rw.on || rw.on[2] !== 1) errs.push('no training rewind: ' + JSON.stringify([rewound, rw]));
  if (!wide) errs.push('no wide shot for a choice');
  if (rw.shot !== 1) errs.push('the shot was not reset after the talk');
  if (!p1.paused || !p1.mid || !p1.mid.n) errs.push('pause did not hold or save the place');
  if (p2) errs.push('a tap did not pick the talk back up');
  if (p3) errs.push('the saved place stayed after the talk ended');
  console.log(errs.length ? 'ERRORS ' + errs.join(' | ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();

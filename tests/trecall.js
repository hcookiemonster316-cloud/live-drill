// word-for-word recall (recall.js): a fact answered before comes back as tiles, a changed word, word-for-word-or-off,
// a number or a list, all by tapping; right answers climb the fact's rung, a build on two days marks it word for word
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1000, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  const U = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=5&recall&drill';
  await a.goto(U); await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 99 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 });
  // every kind builds for a real fact, and every wrong tile is different from the right one
  const kinds = await a.evaluate(() => { const pc = window.__pc, RC = pc.RC(), res = {}, bad = []; const ids = Array.from({ length: 60 }, (_, i) => 'F' + (i * 5));
    for (const id of ids) { const q = pc.factQ(id); if (!q) continue; for (const k of ['tiles', 'spot', 'off', 'num', 'list']) { const it = RC.make({ id, les: q.les, text: q.fact }, k); if (!it) continue; res[k] = (res[k] || 0) + 1;
        if (it.kind === 'tiles' && it.want.some((w) => it.tray.filter((t) => t === w).length !== 1)) bad.push(id + ' tray'); if (it.kind === 'spot' && it.fix.indexOf(it.right) < 0) bad.push(id + ' fix'); if (it.wrong && it.wrong.toLowerCase() === it.right.toLowerCase()) bad.push(id + ' same'); } } return { res, bad }; });
  console.log('kinds', JSON.stringify(kinds)); ['tiles', 'spot', 'off'].forEach((k) => { if (!(kinds.res[k] >= 50)) errs.push('too few ' + k + ' items'); }); if (!kinds.res.num || !kinds.res.list) errs.push('no number or list items'); if (kinds.bad.length) errs.push('bad items: ' + kinds.bad.slice(0, 5).join(', '));
  // a tiles build through the real question runner: fill the right tiles and check
  const play = async (want) => { await a.evaluate((want) => { const pc = window.__pc; pc.closeModal(); const id = 'F12'; pc.S.facts = pc.S.facts || {}; pc.S.facts[id] = 1; pc.S.rung = pc.S.rung || {}; pc.S.rung[id] = 2; const q = pc.factQ(id); q.rc = pc.RC().make({ id, les: q.les, text: q.fact }, want); q.kind = 'rc'; window.__rcq = q; window.__rcDone = null; pc.runQuestions('<h2>Test</h2>', [q], (r) => { window.__rcDone = r; }); }, want);
    await a.waitForSelector('#modal .rcBox', { timeout: 5000 }); };
  await play('tiles'); await a.screenshot({ path: 'trecall.png' });
  await a.evaluate(() => { const q = window.__rcq, it = q.rc; it.want.forEach((w) => { const t = [...document.querySelectorAll('.rcT')].find((b) => b.textContent === w && !b.classList.contains('used')); t.click(); }); document.getElementById('qGo').click(); });
  const r1 = await a.evaluate(() => ({ fb: (document.querySelector('#qFb .fb') || {}).className, rung: window.__pc.S.rung.F12, go: document.getElementById('qGo').textContent }));
  console.log('tiles', JSON.stringify(r1)); if (!/ok/.test(r1.fb || '') || r1.rung !== 3) errs.push('a right tiles build was not scored or did not climb the rung');
  // the same fact on another day: word for word
  await a.evaluate(() => { const pc = window.__pc; pc.S.built.F12 = [Math.floor(Date.now() / 864e5) - 1]; });
  await play('tiles'); await a.evaluate(() => { const q = window.__rcq; q.rc.want.forEach((w) => { [...document.querySelectorAll('.rcT')].find((b) => b.textContent === w && !b.classList.contains('used')).click(); }); document.getElementById('qGo').click(); });
  const w = await a.evaluate(() => ({ wfw: !!(window.__pc.S.wfw || {}).F12, fb: !!document.querySelector('#qFb .fb.wfw') })); console.log('wfw', JSON.stringify(w)); if (!w.wfw || !w.fb) errs.push('two days of builds did not mark word for word');
  // spot: tap a wrong word: a miss drops the rung
  await play('spot'); await a.screenshot({ path: 'trecall_spot.png' });
  await a.evaluate(() => { const q = window.__rcq; const ws = [...document.querySelectorAll('.rcW')].filter((x) => +x.dataset.w !== q.rc.at); ws[0].click(); });
  const r3 = await a.evaluate(() => ({ fb: (document.querySelector('#qFb .fb') || {}).className, rung: window.__pc.S.rung.F12, shown: !!document.querySelector('.rcW.missed') })); console.log('spot miss', JSON.stringify(r3));
  if (!/no/.test(r3.fb || '') || r3.rung !== 1 || !r3.shown) errs.push('a missed spot did not drop the rung or show the changed word');
  // off: answer right
  await play('off'); await a.evaluate(() => { const q = window.__rcq; document.querySelector('[data-o="' + (q.rc.real ? 1 : 0) + '"]').click(); });
  if (!/ok/.test(await a.evaluate(() => (document.querySelector('#qFb .fb') || {}).className || ''))) errs.push('a right word-for-word call was not scored');
  // procedures: put in order and catch the skipped step, through the drill runner
  const sq = await a.evaluate(() => window.__pc.stepSeqs().map((q) => [q.title, q.steps.length]));
  console.log('procedures', JSON.stringify(sq)); if (sq.length < 6) errs.push('too few procedures rebuilt from the step questions');
  const drill = async (mk) => { await a.evaluate((mk) => { const pc = window.__pc; pc.closeModal(); const seqs = pc.stepSeqs(), sq = seqs.find((q) => q.steps.length >= 4); const it = mk === 'order' ? pc.RC().order(sq) : pc.RC().skip(sq, seqs); window.__rcq = { rc: it }; window.__dr = null; pc.drillRun('test', [{ id: 'SEQ:t', les: sq.les, rc: it, kind: 'rc', fact: sq.title, pg: '' }], 'drill'); }, mk); await a.waitForSelector('#modal .rcBox', { timeout: 5000 }); };
  await drill('order'); await a.evaluate(() => { const it = window.__rcq.rc; it.steps.forEach((_, i) => document.querySelector('[data-s="' + i + '"]').click()); document.getElementById('qGo').click(); });
  await a.screenshot({ path: 'trecall_order.png' });
  if (!/ok/.test(await a.evaluate(() => (document.querySelector('#qFb .fb') || {}).className || ''))) errs.push('steps in the right order were not scored right');
  await drill('skip'); await a.evaluate(() => { const it = window.__rcq.rc; document.querySelector('.rcG[data-g="' + it.gap + '"]').click(); const k = it.fix.indexOf(it.miss); document.querySelector('#rcFix [data-f="' + k + '"]').click(); });
  await a.screenshot({ path: 'trecall_skip.png' });
  if (!/ok/.test(await a.evaluate(() => (document.querySelector('#qFb .fb') || {}).className || ''))) errs.push('catching the skipped step was not scored right');
  await play('pair'); await a.evaluate(() => { const q = window.__rcq; document.querySelector('[data-p="' + (q.rc.realA ? 1 : 0) + '"]').click(); });
  if (!/ok/.test(await a.evaluate(() => (document.querySelector('#qFb .fb') || {}).className || ''))) errs.push('picking the word-for-word statement was not scored right');
  // the drill after a call: a question in the car debrief (callplay.js), never a chip or a card of its own
  const chip = await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); document.querySelectorAll('.ackChip').forEach((c) => c.remove()); pc.S.facts = pc.S.facts || {}; for (let i = 0; i < 40; i++) pc.S.facts['F' + i] = 1; pc.calm(false); history.replaceState(null, '', location.href + '&drill'); let q = null; for (let k = 0; k < 30 && !q; k++) q = pc.drillQ({ les: 0, termAt: k % 2 }); return { q: !!(q && q.rc && q.lead), lead: q && q.lead, chip: !!document.querySelector('.ackChip'), modal: !document.getElementById('modal').hidden }; });
  console.log('drill', JSON.stringify(chip)); if (!chip.q || chip.chip || chip.modal) errs.push('the drill was not a car-debrief question (or popped up on its own)');
  // inside a conversation: the speaker asks it word for word, and the scene goes on
  await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); const q = pc.factQ('F12'); q.rc = pc.RC().make({ id: 'F12', les: q.les, text: q.fact }, 'pair'); window.__rcq = q; window.__dlgDone = 0; pc.dialogue([['castillo', 'Quick one before we roll.'], ['q', q, 'castillo'], ['castillo', 'Good. Let\'s go.']], () => { window.__dlgDone = 1; }); });
  await a.waitForSelector('#dlg .dlgRc', { timeout: 8000 }).catch(async () => { for (let k = 0; k < 6; k++) { await a.click('#dlg').catch(() => {}); if (await a.$('#dlg .dlgRc')) break; await a.waitForTimeout(300); } });
  const inDlg = await a.evaluate(() => !!document.querySelector('#dlg .dlgRc [data-p]')); if (!inDlg) errs.push('a word-for-word item did not show inside a conversation'); else {
    await a.screenshot({ path: 'trecall_dlg.png' }); await a.evaluate(() => { const q = window.__rcq; document.querySelector('#dlg [data-p="' + (q.rc.realA ? 1 : 0) + '"]').click(); });
    for (let k = 0; k < 12 && !(await a.evaluate(() => window.__dlgDone)); k++) { await a.waitForTimeout(400); await a.click('#dlg').catch(() => {}); }
    if (!(await a.evaluate(() => window.__dlgDone))) errs.push('the conversation did not go on after the word-for-word answer'); }
  // a regular's own line, said the same way; then one day a word is off, and catching it earns their respect
  const bl = await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); const n = { id: 'testreg', name: 'Test Regular' }, P = pc.P || { x: 0, y: 0 }; pc.S.bookL = { testreg: { n: 0, caught: 0 } }; const R = Math.random; Math.random = () => .1; const ran = pc.bookLine(n, 'castillo', { x: P.x, y: P.y }, 1); Math.random = R; return { ran, fact: (pc.bookFact('testreg') || {}).text }; });
  if (!bl.ran || !bl.fact) errs.push('the regular did not say their line from the book'); else {
    const said = await a.waitForFunction((t) => (document.getElementById('dlg').innerText || '').indexOf(t.slice(0, 30)) >= 0, bl.fact, { timeout: 8000 }).then(() => true, () => false); if (!said) errs.push('the regular\'s line was not the fact word for word');
    await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); document.getElementById('dlg').hidden = true; });
    await a.evaluate(() => { const pc = window.__pc; pc.S.bookL.testreg = { n: 2, caught: 0 }; const R = Math.random; Math.random = () => .1; window.__bl2 = pc.bookLine({ id: 'testreg', name: 'Test Regular' }, 'castillo', { x: 0, y: 0 }, 1); Math.random = R; });
    let spot = false; for (let k = 0; k < 10 && !spot; k++) { spot = !!(await a.$('#dlg .rcW')); if (!spot) { await a.click('#dlg').catch(() => {}); await a.waitForTimeout(350); } }
    if (!spot) errs.push('the regular\'s misquote did not ask you to catch the word'); else await a.screenshot({ path: 'trecall_book.png' }); }
  // case law: match each case to its holding (one trap holding has a word changed)
  await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); document.getElementById('dlg').hidden = true; const q = pc.caseQ(); window.__rcq = q; window.__cd = 0; pc.runQuestions('<h2>Court</h2>', [q], () => {}); });
  await a.waitForSelector('#modal .rcMatch', { timeout: 5000 }).catch(() => errs.push('no case matching board'));
  await a.evaluate(() => { const it = window.__rcq.rc; it.left.forEach((_, l) => { document.querySelector('[data-l="' + l + '"]').click(); const j = it.right.findIndex((r) => r.i === l); document.querySelector('[data-r="' + j + '"]').click(); }); document.getElementById('qGo').click(); });
  await a.screenshot({ path: 'trecall_match.png' });
  if (!/ok/.test(await a.evaluate(() => (document.querySelector('#qFb .fb') || {}).className || ''))) errs.push('matching every case right was not scored right');
  // a sign on the street: a book term stands as a cue by a door (cues.js); nothing opens until you read it
  const sg = await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); document.querySelectorAll('.ackChip').forEach((c) => c.remove()); pc.calm(false); let ok = false; for (let i = 0; i < 8 && !ok; i++) ok = pc.termOffer(); pc.calm(true); const c = pc.ia.CUES.list.find((x) => x.id === 'sign'); return { ok, tag: c && c.tag, chip: !!document.querySelector('.ackChip'), modal: !document.getElementById('modal').hidden }; });
  console.log('sign', JSON.stringify(sg)); if (!sg.ok || !/^"/.test(sg.tag || '')) errs.push('no street-sign cue'); else if (sg.chip || sg.modal) errs.push('the street sign popped up on its own'); else {
    await a.evaluate(() => { const pc = window.__pc; pc.ia.CUES.act(pc.ia.CUES.list.find((x) => x.id === 'sign')); }); await a.waitForSelector('#modal .rcTerm', { timeout: 5000 }).catch(() => errs.push('reading the sign opened no term check'));
    await a.waitForTimeout(500); await a.screenshot({ path: 'trecall_term.png' });
    const ok = await a.evaluate(() => [...document.querySelectorAll('#modal [data-d]')].length); if (ok < 3) errs.push('the term check has fewer than three meanings'); await a.evaluate(() => window.__pc.closeModal()); }
  // Vance's teach-back: he waits beside you with his notes; walking up opens his line, then the build
  const tv = await a.evaluate(() => { const pc = window.__pc; document.getElementById('dlg').hidden = true; pc.factIds(pc.W.D.lessons).slice(0, 10).forEach((id) => { pc.S.facts[id] = 1; pc.S.rung[id] = 2; }); pc.dropCall(); pc.holdCalls(99999); const R = Math.random; Math.random = () => .1; try { pc.teachOffer(); } finally { Math.random = R; } const c = pc.ia.CUES.list.find((x) => x.id === 'vance'); return { cue: !!c, ped: !!(c && c.ent && pc.peds.indexOf(c.ent) >= 0), chip: !!document.querySelector('.ackChip') }; });
  console.log('vance', JSON.stringify(tv)); if (!tv.cue || !tv.ped || tv.chip) errs.push('Vance did not wait as a cue beside you (or a chip popped up)'); else {
    await a.evaluate(() => { const pc = window.__pc; pc.ia.CUES.act(pc.ia.CUES.list.find((x) => x.id === 'vance')); });
    let open = false; for (let k = 0; k < 24 && !open; k++) { open = await a.evaluate(() => !document.getElementById('modal').hidden && !!document.querySelector('#modal .rcBox')); if (!open) { await a.click('#dlg').catch(() => {}); await a.waitForTimeout(400); } }
    if (!open || !/Teach it back/.test(await a.evaluate(() => (document.querySelector('#modal h2') || {}).textContent || ''))) errs.push('talking to Vance did not open the teach-back'); await a.evaluate(() => window.__pc.closeModal()); }
  // the setting turns it off
  const on = await a.evaluate(() => { const pc = window.__pc; pc.S.rung.F12 = 3; let n = 0; for (let i = 0; i < 20; i++) if (pc.RC().morph(Object.assign(pc.factQ('F12'), {})).rc) n++; return n; }); if (!on) errs.push('a known fact never came back word for word');
  const off = await a.evaluate(() => { const pc = window.__pc; pc.S.cfg.recall = false; const q = pc.RC().morph(Object.assign(pc.factQ('F12'), {})); pc.S.cfg.recall = true; return !!q.rc; }); if (off) errs.push('the setting did not turn recall formats off');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();

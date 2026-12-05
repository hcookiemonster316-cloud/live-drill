// word-for-word recall (recall.js): a fact answered before comes back as tiles, a changed word, word-for-word-or-off,
// a number or a list, all by tapping; right answers climb the fact's rung, a build on two days marks it word for word
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1000, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  const U = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=5&recall';
  await a.goto(U); await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 99 } })));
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
  // the offer after a call: a chip, never a card
  const chip = await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); pc.S.facts = pc.S.facts || {}; for (let i = 0; i < 40; i++) pc.S.facts['F' + i] = 1; pc.calm(false); history.replaceState(null, '', location.href + '&drill'); pc.drillOffer({ les: 0 }); const c = document.querySelector('.ackChip'); return { chip: c ? c.textContent : null, modal: !document.getElementById('modal').hidden }; });
  console.log('offer', JSON.stringify(chip)); if (!chip.chip || chip.modal) errs.push('the drill was not offered as a chip');
  // the setting turns it off
  const on = await a.evaluate(() => { const pc = window.__pc; pc.S.rung.F12 = 3; let n = 0; for (let i = 0; i < 20; i++) if (pc.RC().morph(Object.assign(pc.factQ('F12'), {})).rc) n++; return n; }); if (!on) errs.push('a known fact never came back word for word');
  const off = await a.evaluate(() => { const pc = window.__pc; pc.S.cfg.recall = false; const q = pc.RC().morph(Object.assign(pc.factQ('F12'), {})); pc.S.cfg.recall = true; return !!q.rc; }); if (off) errs.push('the setting did not turn recall formats off');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();

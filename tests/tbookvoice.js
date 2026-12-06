// dialogue plan item 7: a fact you know word for word speaks up on a call from its lesson, in the book's own words;
// with word-for-word turned off it falls back to the plain reminder
const { chromium } = require('playwright');
const U = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=3';
(async () => { const b = await chromium.launch(); const a = await b.newPage(); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto(U); await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 99 } })));
  await a.reload(); await a.waitForFunction(() => window.__pc && window.__pc.passiveCheck && window.__pc.W, null, { timeout: 30000 });
  const r = await a.evaluate(() => { const pc = window.__pc, S = pc.S, les = pc.W.D.lessons[0], ids = []; for (let i = 0; i < 400 && ids.length < 3; i++) { const id = 'F' + i; ids.push(id); } S.facts = {}; S.wfw = {}; ids.forEach((id) => { S.facts[id] = 1; S.wfw[id] = 1; });
    // find a lesson that owns F0
    const c = { les: pc.factLes ? pc.factLes('F0') : les }; const outs = []; for (let i = 0; i < 40; i++) { const l = pc.passiveCheck(c); if (l) { const r = l[1](); outs.push(Array.isArray(r) && r[0] ? r[0][1] : ''); } }
    S.cfg.recall = false; let plain = 0; for (let i = 0; i < 40; i++) { const l = pc.passiveCheck(c); if (l) { const r = l[1](); if (!/The book says/.test((r[0] || [])[1] || '')) plain++; } } S.cfg.recall = true;
    return { n: outs.length, book: outs.filter((x) => /The book says/.test(x)).length, plain, sample: outs[0] }; });
  console.log(JSON.stringify(r)); const bad = []; if (!r.n || r.book !== r.n) bad.push('word-for-word fact did not speak in the book voice'); if (!r.plain) bad.push('setting off did not fall back');
  console.log(bad.length || errs.length ? 'ERRORS ' + bad.concat(errs).join(' | ') : 'no errors'); await b.close(); process.exit(bad.length || errs.length ? 1 : 0); })();

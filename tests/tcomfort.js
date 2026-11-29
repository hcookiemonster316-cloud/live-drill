// comfort gestures and tone in a quiet moment (interaction recs 14, 26): a shaken caller is offered water or a seat, and
// a calmer witness drops one wrong answer; once a shift the cadet names how they feel and their thoughts follow it
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:8765/academy/?mock&skiptitle');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 3000, calls: 30, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 2 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 }); await a.waitForTimeout(1500);
  const clear = () => a.evaluate(() => { window.__pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); window.__pc.late.unpause(); });
  await clear();
  const cf = await a.evaluate(() => { const qs = [{ stem: 'x', opts: ['a', 'b', 'c', 'd'], c: 2 }], c = { title: 't' }, ch = window.__pc.late.comfortChoice(c, 'castillo', qs); ch[1][0].fx(); return { n: ch[1].length, prompt: ch[2], opts: qs[0].opts.length, right: qs[0].opts[qs[0].c], calmed: c.calmed }; });
  console.log('comfort', JSON.stringify(cf)); if (cf.n !== 3) errs.push('the comfort choice has no three options'); if (cf.opts !== 3 || cf.right !== 'c') errs.push('a calmer witness did not drop exactly one wrong answer'); if (!cf.calmed) errs.push('comfort did not calm the caller');
  await a.evaluate(() => window.__pc.late.moodAsk()); for (let i = 0; i < 10 && !(await a.$('.dlgOpts [data-k]')); i++) { await a.evaluate(() => document.getElementById('dlg').click()); await a.waitForTimeout(300); }
  if (!(await a.$('.dlgOpts [data-k="1"]'))) errs.push('the quiet-moment choice did not open'); else { await a.click('.dlgOpts [data-k="1"]'); for (let i = 0; i < 8 && await a.evaluate(() => document.getElementById('dlg').classList.contains('on')); i++) { await a.evaluate(() => document.getElementById('dlg').click()); await a.waitForTimeout(300); } }
  const md = await a.evaluate(() => { const pc = window.__pc, m = pc.S.cadet.mood; let hits = 0; for (let i = 0; i < 60; i++) { const t = pc.CADET.think('calm'); if (t && /last one went right|By the book, and kind|Good streak/.test(t[1])) hits++; } return { m, hits }; });
  console.log('mood', JSON.stringify(md)); if (!md.m || md.m.k !== 'proud') errs.push('the mood was not kept'); if (!md.hits) errs.push('the mood never coloured a thought');
  const again = await a.evaluate(() => { window.__pc.late.moodAsk(); return document.getElementById('dlg').classList.contains('on'); }); if (again) errs.push('the mood was asked twice in a shift');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();

// letters to the editor (PLAN100 item 45): the Ledger's front page carries a letter from a regular you helped, in their
// own words about what you did together, signed with their name; each letter runs once; every edition is archived in
// the watch journal
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1000, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  const U = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=17';
  await a.goto(U); await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 99 }, flags: { owlFlyers: Date.now() - 1000 }, tone: { warm: 7, straight: 2 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W && window.__pc.PAPER, null, { timeout: 30000 });
  await a.evaluate(() => { window.__pc.closeModal(); window.__pc.PAPER.show(); }); await a.waitForSelector('.ppLetter', { timeout: 4000 }).catch(() => {});
  const t = await a.evaluate(() => [...document.querySelectorAll('.ppLetter')].map((x) => x.textContent).filter((x) => /^LETTERS/.test(x)).join('')); console.log(t);
  await a.screenshot({ path: 'tletter.png' });
  const ph = await a.evaluate(async () => { const m = await import('./paper.js'), fig = document.querySelector('.ppFig'); const kinds = ['call', 'pursuit', 'court', 'quiet'].map((k) => m.photoSvg(k, 10)); return { fig: !!(fig && fig.querySelector('svg.ppPhoto')), cap: fig ? fig.querySelector('figcaption').textContent : '', distinct: new Set(kinds).size, ed: m.photoSvg('call', 10) !== m.photoSvg('call', 15) }; });
  if (!ph.fig || !/Ledger photo/.test(ph.cap)) errs.push('no front-page photo with its caption'); if (ph.distinct < 4) errs.push('the four kinds of story share a photo'); if (!ph.ed) errs.push('two editions print the same photo'); /* the photo (PLAN100 item 45) */
  if (!/Your flyers worked/.test(t) || !/Dot/.test(t)) errs.push('no letter from Dot about the flyers');
  const col = await a.evaluate(() => [...document.querySelectorAll('.ppLetter')].map((x) => x.textContent).join(' | ')); if (!/ON THE BEAT/.test(col)) errs.push('no On the Beat column for a warm cadet');
  const arch = await a.evaluate(() => window.__pc.WL.screen((x) => String(x), { papers: window.__pc.S.papers, partners: [] })); if (!/From the Ledger/.test(arch) || !/Letter from Dot/.test(arch)) errs.push('the Ledger archive is missing the edition'); /* the archive (PLAN100 item 45) */
  await a.evaluate(() => { window.__pc.closeModal(); window.__pc.PAPER.show(); }); await a.waitForTimeout(400); const again = await a.evaluate(() => [...document.querySelectorAll('.ppLetter')].map((x) => x.textContent).filter((x) => /^LETTERS/.test(x)).join('')); if (/Your flyers worked/.test(again)) errs.push('the same letter ran twice');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();

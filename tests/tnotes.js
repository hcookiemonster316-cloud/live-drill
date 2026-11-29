// notes for the next cadet (interaction rec 8): a note you leave is kept; a later shift may mark it helpful (paid, on
// the trophy shelf); it shows on the full map; a classmate's note at a scene can be rated helpful
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:8765/academy/?mock&skiptitle');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 3000, calls: 30, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 2 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 }); await a.waitForTimeout(1500);
  await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); pc.SH.offer({ where: 'Founders Plaza', x: pc.P.x + 2, y: pc.P.y + 2 }); });
  await a.waitForSelector('.ntCard [data-n]:not([data-n="-1"])'); await a.evaluate(() => document.querySelector('.ntCard [data-n]:not([data-n="-1"])').click());
  const r = await a.evaluate(() => { const pc = window.__pc, m = pc.S.myNotes[0]; let by = null; for (let i = 0; i < 30 && !by; i++) { m.r = 0; m.sh = -5; pc.SH.rated(); by = m.by; } const mark = pc.late.mapMarks().find((x) => x.k === 'note'); return { n: pc.S.myNotes.length, by, helpful: (pc.S.stat || {}).notesHelpful, mark: mark && mark.label }; });
  console.log('notes', JSON.stringify(r)); if (r.n !== 1) errs.push('the note was not kept'); if (!r.by || !r.helpful) errs.push('a note was never marked helpful'); if (!r.mark) errs.push('your note is not on the map');
  const shelf = await a.evaluate(() => window.__pc.late.SROOM.shelf()); if (!/Notes rated helpful/.test(shelf)) errs.push('the shelf has no notes trophy');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();

// the rumor web and fall marks on the full map (interaction recs 17, 23): a heard lead draws a thread from where you
// heard it; a rough call leaves a faded mark that names it and is gone after six shifts
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:8765/academy/?mock&skiptitle');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 3000, calls: 30, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 2 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 }); await a.waitForTimeout(1500);
  await a.evaluate(() => { window.__pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); window.__pc.late.unpause(); });
  let heard = false; for (let i = 0; i < 8 && !heard; i++) heard = await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); return pc.RUM.hear(true); });
  const th = await a.evaluate(() => window.__pc.RUM.threads()); console.log('threads', JSON.stringify(th)); if (!heard) errs.push('no rumor heard'); else if (!th.length) errs.push('a heard rumor drew no thread');
  const f = await a.evaluate(() => { const pc = window.__pc; pc.late.fallAdd({ x: pc.P.x + 3, y: pc.P.y + 2, title: 'Noise complaint at the motel' }); const m = pc.late.mapMarks().filter((x) => x.k === 'fall'); const sh = pc.MEM.shiftNo; pc.S.falls[pc.W.did][0].sh = sh - 7; const gone = pc.late.mapMarks().filter((x) => x.k === 'fall').length; return { n: m.length, label: m[0] && m[0].label, gone }; });
  console.log('falls', JSON.stringify(f)); if (f.n !== 1 || !/Noise complaint/.test(f.label || '')) errs.push('the fall mark did not show'); if (f.gone) errs.push('an old fall mark did not fade away');
  await a.evaluate(() => { window.__pc.late.fallAdd({ x: window.__pc.P.x + 3, y: window.__pc.P.y + 2, title: 'Noise complaint' }); }); await a.click('#bMap'); await a.waitForSelector('.fmap.in'); await a.waitForTimeout(600);
  const pix = await a.evaluate(() => { const cv = document.querySelector('.fmCv'), g = cv.getContext('2d'), im = g.getImageData(0, 0, cv.width, cv.height).data; let n = 0; for (let i = 0; i < im.length; i += 4) if (im[i + 2] > 200 && im[i] > 160 && im[i] < 215 && im[i + 1] > 160 && im[i + 1] < 200) n++; return n; }); console.log('thread pixels', pix);
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();

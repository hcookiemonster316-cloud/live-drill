// dialogue plan items 26, 27, 41, 47: one rule database for what people say. The most specific true line wins,
// story beats reactive beats filler, a reactive line rests before it comes back, variants rotate, kids talk like kids,
// and in the game a passer-by on a rainy street says a rain line
const { chromium } = require('playwright');
const U = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/';
(async () => { const bad = []; const { makeLines } = await import('../academy/lines.js');
  const S = {}, L = makeLines(S, [
    { who: 'ped', when: {}, tier: 0, say: ['f1', 'f2'] },
    { who: 'ped', when: { wx: 'rain' }, say: ['rain'] },
    { who: 'ped', when: { wx: 'rain', last: 'good' }, say: ['rain+good {where}'] },
    { who: 'ped', when: { wx: 'rain' }, tier: 2, once: true, say: ['story'] },
    { who: 'kid', when: {}, tier: 0, say: ['kid'] },
    { who: 'ped', when: { last: ['good', 'bad'] }, say: ['any last'] }]);
  const f = { wx: 'rain', last: 'good', where: 'Oak St' }; let t = 1e9;
  const seq = [L.pick('ped', f, t), L.pick('ped', f, t += 1000), L.pick('ped', f, t += 1000), L.pick('ped', f, t += 1000), L.pick('ped', f, t += 1000), L.pick('ped', f, t += 1000)];
  console.log(seq.join(' | '));
  if (seq[0] !== 'story') bad.push('story tier did not win'); if (seq[1] !== 'rain+good Oak St') bad.push('most specific did not win');
  if (seq.slice(1).filter((x) => x === 'rain+good Oak St').length !== 1) bad.push('reactive line did not rest');
  if (seq[4] === seq[5] || !/^f[12]$/.test(seq[4]) || !/^f[12]$/.test(seq[5])) bad.push('filler variants did not rotate after reactive lines rested: ' + seq.slice(4));
  if (L.pick('ped', f, t + 21 * 6e4) !== 'rain+good Oak St') bad.push('reactive line did not come back after its rest');
  if (L.pick('kid', {}, t) !== 'kid') bad.push('kid line');
  const L2 = makeLines({}); const rep = L2.report(); if (!rep.ped || rep.ped[1] < 20 || !rep.kid) bad.push('real data too thin: ' + JSON.stringify(rep));
  // in the game: rain on, a passer-by close, the bark is a rain line (or the block line from your last call)
  const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1000, height: 700 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto(U + '?mock&skiptitle&calm&seed=5'); await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 99 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 });
  const g = await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); pc.FX.rain = true; const out = []; for (let i = 0; i < 4; i++) out.push(pc.lineFor('ped', {})); return { out, why: pc.LN.last, partner: pc.lineFor('partner'), unit: pc.lineFor('unit') }; });
  console.log(JSON.stringify(g)); if (!g.out.some((x) => /soaked|Rain|drain|umbrella/i.test(x || ''))) bad.push('no rain line in the rain'); if (!/Wipers|Rain like|Puddles/.test(g.partner || '')) bad.push('partner rain line'); if (!/^\w+\|/.test(g.unit || '')) bad.push('unit radio line');
  await b.close(); console.log(bad.length || errs.length ? 'ERRORS ' + bad.concat(errs).join(' | ') : 'no errors'); process.exit(bad.length || errs.length ? 1 : 0); })();

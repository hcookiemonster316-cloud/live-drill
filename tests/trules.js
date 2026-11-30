// lines picked by rules (natural-speech rec 39): the partner's arrival line comes from the most specific rule that fits
// what's true right now (the address went badly last time, it's a hot call at night, the last call went wrong) and
// rests for a few calls once heard; with nothing special going on it falls back to the ordinary pool
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1000, height: 700 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:8765/academy/?mock&skiptitle');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 20, sound: false, seenIntro: 1, seenCine: 1, ch: 'vo', tutDone: 1, story: { 0: 99 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 }); await a.waitForTimeout(800);
  const r = await a.evaluate(() => { const pc = window.__pc, S = pc.S, V = pc.VAR, out = {}; S.vpart = 'walsh'; S.vcond = 'normal'; S.ruleSeen = {}; S.recentG = []; S.addr = S.addr || {};
    const part = { k: 'walsh', p: { arrive: ['ORDINARY'] } }, c = { where: '12 Rule St', prio: 2 };
    S.shift = 'day'; out.plain = V.ruleLine(part, 'arrive', c);
    S.addr[pc.W.did + '|12 Rule St'] = { e: 0, t: 'Noise complaint' }; out.bad = V.ruleLine(part, 'arrive', c); out.badAgain = V.ruleLine(part, 'arrive', c);
    delete S.addr[pc.W.did + '|12 Rule St']; S.shift = 'night'; c.prio = 1; out.nightHot = V.ruleLine(part, 'arrive', c);
    S.shift = 'day'; c.prio = 2; S.recentG = ['A', 'D']; out.lastBad = V.ruleLine(part, 'arrive', c); S.recentG = []; S.ruleSeen = {}; return out; });
  console.log(JSON.stringify(r));
  if (r.plain !== 'ORDINARY') errs.push('with nothing special going on the ordinary pool should answer');
  if (!/been here/.test(r.bad)) errs.push('a bad history at the address did not win: ' + r.bad);
  if (r.badAgain === r.bad) errs.push('the same rule line came back right away');
  if (!/Middle of the night/.test(r.nightHot)) errs.push('the more specific night-and-hot rule did not beat the plain hot rule: ' + r.nightHot);
  if (!/last one/i.test(r.lastBad)) errs.push('a bad last call did not change what the partner says: ' + r.lastBad);
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();

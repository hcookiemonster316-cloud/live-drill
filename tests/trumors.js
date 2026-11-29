// the grapevine (rumors.js) and places that make sense (game.js placeFit), owner's calls 2026-11-28. A passer-by passes
// on a lead in a short line that fits the bubble; it goes on the map and in the case file; following it pays RP; a tall
// tale plays its little letdown. Caller lines that only fit a home are dropped at a business and the other way round.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const a = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage(); const fail = []; a.on('pageerror', (e) => fail.push(e.message));
  await a.goto('http://localhost:' + (process.env.PORT || 8765) + '/' + (process.env.ROOT_PATH || '') + 'academy/?mock&skiptitle');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 99 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 20000 });
  const r = await a.evaluate(() => { const pc = window.__pc, out = {}; out.cand = pc.RUM.candidates().length; const said = []; for (let i = 0; i < 12 && pc.S.leads.length < 3; i++) pc.RUM.hear(true);
    out.leads = pc.S.leads.map((l) => l.said); out.long = out.leads.filter((t) => t.length > 130); out.notes = (pc.S.olog || []).filter((x) => /Lead \(street\)/.test(x[2])).length;
    const xp0 = pc.S.xp, l = pc.S.leads.find((x) => x.k !== 'tall'); if (l) { pc.RUM.follow(l); if (!l.done) pc.RUM.follow(l); } /* a half-right tip moves its pin first */ out.paid = pc.S.xp > xp0; out.done = !!(l && l.done);
    // a tall tale: a letdown scene
    pc.RUM.follow({ id: 't:test', k: 'tall', did: pc.W.did, x: pc.P.x, y: pc.P.y, where: 'Founders Plaza', tall: 0 }); out.tall = !document.getElementById('dlg').hidden;
    // places
    const L = [['caller', 'My porch light has been out all week.'], ['caller', 'He keeps yelling at my customers.'], ['narr', 'A man waits by the door.'], ['choice', [{ t: 'Ask', reply: [['caller', 'Next door, the blue house.'], ['caller', 'Fine.']] }]]];
    const shop = pc.placeFit(JSON.parse(JSON.stringify(L)), { kind: 'autoshop' }), home = pc.placeFit(JSON.parse(JSON.stringify(L)), { kind: 'houses' }), road = pc.placeFit(JSON.parse(JSON.stringify(L)), { kind: 'street' });
    out.shop = shop.map((x) => x[1]).filter((x) => typeof x === 'string'); out.shopReply = shop[shop.length - 1][1][0].reply.length; out.home = home.map((x) => x[1]).filter((x) => typeof x === 'string'); out.road = road.length;
    return out; });
  console.log(JSON.stringify(r).slice(0, 900));
  if (!r.cand) fail.push('no lead candidates'); if (r.leads.length < 2) fail.push('passers-by passed on no leads'); if (r.long.length) fail.push('a spoken lead is too long for its bubble: ' + r.long[0]);
  if (r.notes < 2) fail.push('leads not written to the case file'); if (!r.paid || !r.done) fail.push('following a lead did not pay off'); if (!r.tall) fail.push('the tall tale had no letdown scene');
  if (r.shop.some((t) => /porch/.test(t))) fail.push('a porch line was kept at an auto shop'); if (r.shopReply !== 1) fail.push('a next-door reply was kept at an auto shop');
  if (r.home.some((t) => /customers/.test(t))) fail.push('a customers line was kept at a home'); if (r.road !== 4) fail.push('lines were dropped on the street, where both fit');
  console.log(fail.length ? 'ERRORS ' + fail.join(' | ') : 'no errors'); await b.close(); process.exit(fail.length ? 1 : 0);
})();

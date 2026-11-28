// everyone is someone (owner's call, 2026-11-28): no two named characters share a praise line; the city's generated people each have a temperament that decides how
// they greet you and say goodbye, strangers at one place don't share a family name, none take the story cast's names, a
// strip mall has four different shops, and the marina's fishing and boat ride are at the water, not in the lot.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const a = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage(); const fail = []; a.on('pageerror', (e) => fail.push(e.message));
  const out = [];
  for (const did of [0, 2]) {
    await a.goto('http://localhost:' + (process.env.PORT || 8765) + '/' + (process.env.ROOT_PATH || '') + 'academy/?mock&skiptitle');
    await a.evaluate((did) => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: did, unlocked: [0, 1, 2], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 99, 1: 99, 2: 99 } })), did);
    await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W && window.__pc.regs && window.__pc.regs.length, null, { timeout: 20000 });
    const r = await a.evaluate(async () => { const pc = window.__pc, W = pc.W, T = await import('./temper.js'), gen = pc.regs.map((r) => r.n).concat(...W.lots.map((l) => l.staffNpcs || [])).filter((n) => n && n.gen);
      const tempers = new Set(gen.map((n) => n.temper)), lasts = {}; gen.forEach((n) => { const l = n.name.split(' ').pop(); lasts[l] = (lasts[l] || 0) + 1; });
      const dupLast = Math.max(...Object.values(lasts)) / gen.length > .06 ? 1 : 0, sameLot = W.lots.filter((l) => { const ns = gen.filter((n) => n.role && l.name && n.role.endsWith(l.name)).map((n) => n.name.split(' ').pop()); return new Set(ns).size < ns.length; }).length, noTemper = gen.filter((n) => !T.TEMPERS[n.temper]).length;
      const strips = []; const byRow = {}; W.lots.filter((l) => l.strip != null || l.inStrip).forEach((l) => {}); 
      const lots = W.lots.filter((l) => l.gen && /cafe|barber|books|pizza|nails|office|shop|laundromat|pharmacy|gym|bait/.test(l.kind)); const groups = {}; lots.forEach((l) => { const k = l.oy + ':' + Math.floor((l.ox - 2) / 11); (groups[k] = groups[k] || []).push(l.kind); });
      const dupStrip = Object.values(groups).filter((g) => g.length >= 3 && new Set(g).size < g.length).length;
      const cast = ['Castillo', 'Whitaker', 'Pruett', 'Baptiste', 'Okafor'], castHit = gen.filter((n) => cast.some((c) => n.name.endsWith(' ' + c))).length;
      const acts = (pc.OFF && pc.OFF.all) || [], fish = acts.find((x) => x.label === 'Fish off the marina wall'), ride = acts.find((x) => /Captain Hal/.test(x.label || ''));
      return { did: W.did, sameLot, n: gen.length, tempers: tempers.size, dupLast, noTemper, dupStrip, castHit, fishX: fish && fish.x, rideX: ride && ride.x, river: !!W.river };
    });
    out.push(r);
    if (r.noTemper) fail.push(r.did + ': people with no temperament ' + r.noTemper); if (r.tempers < 8) fail.push(r.did + ': only ' + r.tempers + ' temperaments'); if (r.dupLast) fail.push(r.did + ': one family name is everywhere'); if (r.sameLot) fail.push(r.did + ': relatives by accident at ' + r.sameLot + ' places');
    if (r.dupStrip) fail.push(r.did + ': strips with a repeated shop ' + r.dupStrip); if (r.castHit) fail.push(r.did + ': strangers named like the cast ' + r.castHit);
    if (r.river && !(r.fishX > 130 && r.rideX > 130)) fail.push('marina activities not at the water: ' + r.fishX + ' / ' + r.rideX);
  }
  // a goodbye in a stranger's own temperament
  const bye = await a.evaluate(async () => { const T = await import('./temper.js'); return Object.values(T.TEMPERS).every((t) => t.bye && t.hi && t.p && t.r && t.a) && new Set(Object.values(T.TEMPERS).map((t) => t.bye[0])).size === Object.keys(T.TEMPERS).length; });
  if (!bye) fail.push('temperaments incomplete or sharing goodbyes');
  // no two named characters praise you with the same line
  const shared = await a.evaluate(async () => { const { VOICES } = await import('./voices.js'), c = new Map(), n = (x) => x.toLowerCase().replace(/[^a-z ]/g, '').trim(); for (const id in VOICES) for (const k of ['p', 'r']) (VOICES[id][k] || []).forEach((l) => { const m = n(l); c.set(m, (c.get(m) || new Set()).add(id)); }); return [...c].filter(([, s]) => s.size > 1).map(([l]) => l); });
  if (shared.length) fail.push('characters sharing lines: ' + shared.slice(0, 4).join(' / '));
  console.log(JSON.stringify(out)); console.log(fail.length ? 'ERRORS ' + fail.join(' | ') : 'no errors'); await b.close(); process.exit(fail.length ? 1 : 0);
})();

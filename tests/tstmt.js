// Witness statements come from the call (owner's screenshot, 2026-12-21: a routine range day at Patrol HQ got "I saw him
// run toward Patrol HQ"). Over 200 seeded statements from real call scenes (the everyday calls where somebody saw
// something, and the older calls with no scene): no two are the same words; each names its own call's facts (the
// colour and top, the direction, what they did) in every piece that isn't the wrong one; the wrong piece is checkable in
// the scene (dispatch read out the true value first, or the scene showed the tell the lie runs into). And over 200
// dispatched calls, a routine or no-incident call (a range day, a review, a welfare check, a scene whose truth has no
// one who saw anything) never gets a statement or a deduction.
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push('page: ' + e.message));
  await a.goto('http://localhost:8765/academy/?mock&skiptitle&seed=17&calm&stmt');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0, 1, 2, 3, 4], shift: 'day', unit: 'patrol', xp: 3000, calls: 30, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 2 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 }); await a.waitForFunction(() => window.__pc.late.WIT() && window.__pc.CPL.SCENES.some((s) => s.fam), null, { timeout: 20000 }); /* witness.js and the patrol calls load after boot */ await a.waitForTimeout(1500);
  const r = await a.evaluate(async () => { const pc = window.__pc, W = pc.late.WIT(), m = await import('/academy/patrolcalls.js'); pc.closeModal(); pc.late.unpause();
    const OLD = [['Burglary report at a house', 2, 'houses'], ['Purse snatched at the bus stop', 2, 'any'], ['Bike stolen from the rack', 3, 'cafe'], ['Car doors being tried in the lot', 3, 'parking'], ['Fight outside the diner', 2, 'diner'], ['Shoplifter fled on foot', 2, 'shop']];
    const fams = m.PATROL_CALLS.filter((c) => { const sc = pc.CPL.SCENES.find((s) => s.id === c.fam); return sc && sc.inc; }), wx = [{}, { rain: true }, { cold: true }, { fog: true }], places = ['Harbor Rd Market', 'block 150 Oak Ave', 'the Pine St apartments', 'Bay St Laundry'];
    const S = [], bad = []; let builds = 0;
    for (let i = 0; S.length < 220 && i < 3000; i++) { const old = i % 4 === 3, e = old ? OLD[i % OLD.length] : fams[i % fams.length]; pc.setClock((i * 37) % 700); Object.keys(pc.FX).forEach((k) => { if (/^(rain|storm|cold|fog)$/.test(k)) pc.FX[k] = false; }); Object.assign(pc.FX, wx[i % 4]);
      const c = { title: e[0], prio: e[1], kind: e[2], text: 'Caller is waiting.', where: places[i % 4], x: pc.P.x, y: pc.P.y, les: 0, inc: '26-' + (20000 + i) }; let lines = [];
      if (old) { W.plan(c, false, true); if (c.wplan === 'stmt') lines = [['velvet', '(over the radio) Copy. ' + W.dsp(c)]].concat(W.extra(c, 'cp_caller', 'pro') || []); }
      else { builds++; const B = pc.CPL.build(c, 'cp_caller', null, []); lines = (B && B.lines) || []; }
      lines.forEach((l, k) => { if (l[0] !== 'statement') return; const o = l[1], p = c.wp, txt = o.parts.map((x) => x[0]).join(' '), right = o.parts.filter((x) => !x[1]).map((x) => x[0]).join(' '), before = lines.slice(0, k).map((x) => (typeof x[1] === 'string' ? x[1] : '')).join(' ');
        S.push(txt); const wk = o.wk; if (o.parts.filter((x) => x[1]).length !== 1) bad.push('not exactly one wrong piece: ' + txt);
        if (wk !== 'who' && wk !== 'lie' && right.indexOf(p.col) < 0) bad.push('the colour of its own call is missing: ' + txt);
        if (wk !== 'dir' && wk !== 'veh' && wk !== 'lie' && right.indexOf(p.dir) < 0) bad.push('the direction of its own call is missing: ' + txt);
        if (wk !== 'lie' && right.indexOf(p.act.split(' ').slice(1, 3).join(' ')) < 0) bad.push('what they did is missing: ' + txt);
        if (/^(who|dir|veh)$/.test(wk) && before.indexOf(wk === 'who' ? p.col + ' ' + p.top : wk === 'dir' ? p.dir : p.veh.color) < 0) bad.push('dispatch never said what the ' + wk + ' piece contradicts: ' + txt);
        if (wk === 'lie' && !/tell|narr/.test(lines.slice(0, k).map((x) => x[0]).join(' '))) bad.push('a lie with no tell before it: ' + txt);
        if (/Patrol HQ|streetlights came on,/.test(txt) && !/streetlights came on/.test(o.parts.find((x) => x[1])[0])) bad.push('an old fixed sentence: ' + txt); }); }
    const dup = S.length - new Set(S).size;
    // routine and no-incident calls: never a statement or a deduction
    let routine = 0; const leak = [];
    for (let i = 0; i < 200; i++) { pc.dropCall(); pc.S.shift = ['day', 'mid', 'night'][Math.floor(i / 25) % 3]; pc.setClock((i % 25) * 27); try { pc.dispatchCall(); } catch (e) { continue; } const c = pc.call; if (!c) continue; const sc = pc.CPL.sceneFor(c);
      if (sc && !c.ops && !c.deesc && !c.pursuit) { const B = pc.CPL.build(c, 'cp_caller', null, []), T = sc.truths.find((t) => t.id === (c.cpPre && c.cpPre.truth)) || {}; const has = ((B && B.lines) || []).some((l) => l[0] === 'statement' || (l[0] === 'choice' && l[2] === 'So...')); if (!(sc.inc && T.seen)) { routine++; if (has) leak.push(sc.id + '/' + T.id + ': ' + c.title); } }
      else if (!W.kindOf(c)) { routine++; const pl = W.plan(Object.assign({}, c), true, true); if (pl) leak.push('old path: ' + c.title); } }
    const hq = W.plan({ title: 'Range day at the academy', kind: 'hq', where: 'Patrol HQ', text: 'Bring your eyes and ears.' }, true, true);
    pc.dropCall(); return { n: S.length, dup, builds, bad: bad.slice(0, 10), nbad: bad.length, routine, leak: leak.slice(0, 8), hq, sample: S.slice(0, 6) }; });
  console.log(JSON.stringify(r, null, 1).slice(0, 3000));
  if (r.n < 200) errs.push('only ' + r.n + ' statements were built');
  if (r.dup) errs.push(r.dup + ' statements repeated word for word');
  r.bad.forEach((x) => errs.push(x)); if (r.routine < 50) errs.push('only ' + r.routine + ' routine calls were checked');
  r.leak.forEach((x) => errs.push('a routine call got a statement or deduction: ' + x)); if (r.hq) errs.push('the range day at Patrol HQ still plans a ' + r.hq);
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();

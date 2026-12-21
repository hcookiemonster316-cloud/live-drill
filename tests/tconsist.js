// One story from dispatch to the last line (coordinator's review of b7b747b: a mall kiosk theft on a residential block,
// "a display item" on the radio and "a case of beer" in the statement, a lined bag on the footage and "stuffed it in his
// jacket" from the witness, a clerk saying "I observed"). Over many seeded dispatches of the everyday calls:
//  - the place fits the call (a kiosk theft at the mall, a keyed car in a lot, a domestic at a home);
//  - what was seen is one thing everywhere: the clothes, the direction and the vehicle dispatch reads out are the ones in
//    the statement (except its one wrong piece), and what they did is the truth's own act, in the statement and in what
//    you see for yourself;
//  - civilians talk like people, never like a police report;
//  - no line has a speaker and nothing to say (tcallfeel stalled on one on CI).
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push('page: ' + e.message));
  await a.goto('http://localhost:8765/academy/?mock&skiptitle&seed=29&calm');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0, 1, 2, 3, 4], shift: 'day', unit: 'patrol', xp: 3000, calls: 30, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 2 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 });
  await a.waitForFunction(() => window.__pc.late.WIT() && window.__pc.CPL.SCENES.some((s) => s.fam), null, { timeout: 20000 });
  const r = await a.evaluate(async () => { const pc = window.__pc, m = await import('/academy/patrolcalls.js'), DEF = {}; m.PATROL_CALLS.forEach((c) => { DEF[c[0]] = c; });
    const REPORT = /\b(observed|individual|perpetrator|approximately|proceeded|a male|a female|the suspect|the vehicle|time:)/i, CIV = /^(cp_|ops_|reg_)/;
    pc.closeModal(); pc.late.unpause(); const bad = []; let fams = 0, stmts = 0, places = 0;
    for (let i = 0; i < 1600 && (fams < 90 || stmts < 40); i++) { pc.dropCall(); pc.S.shift = ['day', 'mid', 'night'][Math.floor(i / 30) % 3]; pc.setClock((i % 30) * 23); try { pc.dispatchCall(); } catch (e) { bad.push('dispatch threw ' + e.message); continue; }
      const c = pc.call; if (!c || c.ops || c.deesc || c.pursuit) continue; const sc = pc.CPL.sceneFor(c); if (!sc || !sc.fam) continue; const d = DEF[c.title]; if (!d) continue; fams++;
      // the place fits the call
      if (d[2] !== 'any') { places++; const want = d[2] === 'parking' ? 'parking' : d[2]; if (c.kind !== want) bad.push('place: "' + c.title + '" (' + d[2] + ') sent to a ' + c.kind + ' at ' + c.where); }
      const B = pc.CPL.build(c, 'cp_caller', null, []); if (!B) { bad.push('no scene for ' + c.title); continue; } const L = B.lines, T = sc.truths.find((t) => t.id === (c.cpPre && c.cpPre.truth)) || {};
      const txt = (l) => (typeof l[1] === 'string' ? l[1] : ''), lines = []; L.forEach((l) => { lines.push(l); if (l[0] === 'choice') l[1].forEach((o) => (o.reply || []).forEach((x) => lines.push(x))); });
      for (const l of lines) if (typeof l[0] === 'string' && !/^(choice|fx|q|statement|wait|interrupt|look|gate)$/.test(l[0]) && !String(typeof l[1] === 'string' ? l[1] : 'x').trim()) bad.push('a line with a speaker and no words on ' + sc.id + '/' + T.id + ' (' + l[0] + ')');
      for (const l of lines) if (CIV.test(String(l[0])) && REPORT.test(txt(l))) bad.push('report-speak from a civilian on ' + sc.id + ': ' + txt(l).slice(0, 80));
      const tell = L.filter((l) => l[0] === 'narr' && l[2] && l[2].ks && l[2].ks.learn === 'tell').map(txt).join(' ');
      if (T.item && tell.indexOf(T.item) < 0) bad.push('what you see on ' + sc.id + '/' + T.id + ' never shows the ' + T.item + ': ' + tell.slice(0, 80));
      const si = L.findIndex((l) => l[0] === 'statement'); if (si < 0) continue; stmts++; const o = L[si][1], p = c.wp, parts = o.parts, right = parts.filter((x) => !x[1]).map((x) => x[0]).join(' '), all = parts.map((x) => x[0]).join(' ');
      if (REPORT.test(all)) bad.push('report-speak in a statement: ' + all.slice(0, 90));
      const dsp = L.slice(0, si).map(txt).join(' ');
      if (!c.wlie) { if (dsp.indexOf(p.col + ' ' + p.top) < 0 || dsp.indexOf(p.dir) < 0) bad.push('dispatch never gave the description on ' + sc.id + ': ' + dsp.slice(-120));
        if (p.veh && dsp.indexOf(p.veh.color + ' ' + p.veh.kind) < 0) bad.push('dispatch never gave the vehicle on ' + sc.id);
        if (o.wk !== 'who' && right.indexOf(p.col + ' ' + p.top) < 0) bad.push('clothes differ from dispatch on ' + sc.id + ': ' + all);
        if (o.wk !== 'dir' && o.wk !== 'veh' && right.indexOf(p.dir) < 0) bad.push('direction differs from dispatch on ' + sc.id + ': ' + all);
        if (p.veh && o.wk !== 'veh' && o.wk !== 'dir' && right.indexOf(p.veh.color + ' ' + p.veh.kind) < 0) bad.push('vehicle differs from dispatch on ' + sc.id + ': ' + all); }
      if (T.act && o.wk !== 'lie') { const tail = T.act.split(' ').slice(1, 4).join(' ').replace(/\{his\}/, ''); if (all.indexOf(tail.trim()) < 0) bad.push('the statement\'s act is not the truth\'s on ' + sc.id + '/' + T.id + ': ' + all); }
      if (T.item && o.wk !== 'lie' && all.indexOf(T.item) < 0) bad.push('the statement never names the ' + T.item + ' on ' + sc.id + ': ' + all); }
    pc.dropCall(); return { fams, stmts, places, bad: [...new Set(bad)].slice(0, 14), nbad: bad.length }; });
  console.log(JSON.stringify(r));
  if (r.fams < 60) errs.push('only ' + r.fams + ' everyday calls were dispatched'); if (r.stmts < 30) errs.push('only ' + r.stmts + ' statements came up');
  r.bad.forEach((x) => errs.push(x));
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();

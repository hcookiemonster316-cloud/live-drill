// The call mix (owner, 2026-12-21: "the firearm related calls are fine but I'd also like to get other types of calls
// with variety"): over a long seeded run of shifts, dispatch sends at least 12 different kinds of call, gun calls are
// at most 35% of them, and the same kind rarely comes twice in a row. Every call that plays as a scene is built, and
// every question in it is a firearms question from the chapter's bank (its own wording or a variant on a bank fact); a question asked mid-scene fits the scene
// (its truth's topic, never academy-range wording on a street call), the rest come after, in the car.
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push('page: ' + e.message));
  await a.goto('http://localhost:8765/academy/?mock&skiptitle&seed=31&calm');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0, 1, 2, 3, 4], shift: 'day', unit: 'patrol', xp: 3000, calls: 30, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 2 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 }); await a.waitForFunction(() => window.__pc.late.WIT() && window.__pc.CPL.SCENES.some((s) => s.fam), null, { timeout: 20000 }); /* witness.js and the patrol calls load after boot */ await a.waitForTimeout(1500);
  const r = await a.evaluate(async () => { const pc = window.__pc, fa = await import('/academy/fadata.js'), bank = await (await fetch('/academy/facts_fa.json')).json();
    const GUN = new Set([].concat(...Object.values(fa.CALLS)).map((c) => c[0])), STEMS = new Set(bank.q.map((q) => q[0])), AVOID = /\b(range|lane|qualif\w*|recoil|sights?|practice|drill|instructor|cadet|recruit|holster(ing)?|course of fire|armorer)\b/i;
    pc.closeModal(); pc.late.unpause(); const fam = [], bad = [], seen = {}; let gun = 0, qs = 0, mid = 0, built = 0;
    for (let i = 0; i < 300; i++) { pc.dropCall(); pc.S.shift = ['day', 'mid', 'night'][Math.floor(i / 25) % 3]; pc.setClock((i % 25) * 27); if (pc.S.mem) pc.S.mem.shift = (pc.S.mem.shift || 0) + (i % 25 === 0 ? 1 : 0);
      try { pc.dispatchCall(); } catch (e) { bad.push('dispatch threw: ' + e.message); continue; } const c = pc.call; if (!c) continue;
      const sc = pc.CPL.sceneFor(c), f = c.ops ? 'op:' + c.ops : c.deesc ? 'de:' + c.deesc : c.pursuit ? 'pursuit' : sc ? sc.id : 'other:' + c.title; fam.push(f); seen[f] = (seen[f] || 0) + 1; if (GUN.has(c.title)) gun++;
      if (sc && !c.ops && !c.deesc && !c.pursuit && built < 120) { built++; const facts = pc.L.pickFacts(pc.S, [c.les], 3); let B = null; try { B = pc.CPL.build(c, 'cp_caller', null, facts); } catch (e) { bad.push('build ' + sc.id + ': ' + e.message); }
        if (!B) continue; const L = B.lines, di = L.findIndex((l) => l[0] === 'narr' && l[2] && l[2].ks && l[2].ks.topic === 'debrief'), T = sc.truths.find((t) => t.id === (c.cpPre && c.cpPre.truth)) || {};
        L.forEach((l, k) => { if (l[0] !== 'q') return; const q = l[1], t = [q.stem, q.fact, q.ex].filter(Boolean).join(' '); qs++; const fx = /^F\d+$/.test(q.fid || '') && bank.f[+q.fid.slice(1)]; if (!STEMS.has(q.stem) && !(fx && (!q.fact || fx[1] === q.fact))) bad.push('not a firearms bank question on ' + sc.id + ': ' + String(q.stem).slice(0, 80));
          if (di < 0 || k < di) { mid++; if (!(T.topic || sc.topic).test(t) || (sc.avoid || AVOID).test(t)) bad.push('mid-scene question does not fit ' + sc.id + '/' + T.id + ': ' + String(q.stem).slice(0, 80)); } }); } }
    pc.dropCall(); let rep = 0; for (let i = 1; i < fam.length; i++) if (fam[i] === fam[i - 1]) rep++;
    return { n: fam.length, kinds: Object.keys(seen).length, gun, rep, qs, mid, built, bad: bad.slice(0, 12), top: Object.entries(seen).sort((x, y) => y[1] - x[1]).slice(0, 8) }; });
  console.log(JSON.stringify(r)); const share = r.gun / Math.max(1, r.n);
  if (r.n < 250) errs.push('only ' + r.n + ' calls were dispatched');
  if (r.kinds < 12) errs.push('only ' + r.kinds + ' kinds of call in ' + r.n);
  if (share > .35) errs.push('gun calls are ' + Math.round(share * 100) + '% of calls');
  if (r.rep > r.n * .08) errs.push(r.rep + ' calls were the same kind as the one before');
  if (!r.qs) errs.push('no questions were built'); r.bad.forEach((x) => errs.push(x));
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();

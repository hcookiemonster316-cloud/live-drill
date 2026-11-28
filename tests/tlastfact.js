// the last fact a district needs comes up (owner's call, 2026-11-28: "facts that haven't been checked off get priority").
// One fact left in the district, just missed, in a lesson that isn't the weakest by score: the next field check, the
// coordinator's lesson and a scene's question mix all go to that fact instead of reviews, other districts or a scenario
// about something else.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const a = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage(); const fail = []; a.on('pageerror', (e) => fail.push(e.message));
  await a.goto('http://localhost:' + (process.env.PORT || 8765) + '/' + (process.env.ROOT_PATH || '') + 'academy/?mock&skiptitle');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 99 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 20000 });
  const r = await a.evaluate(async () => {
    const L = await import('./learn.js'), pc = window.__pc, S = pc.S, D = pc.W.did, les = (await import('./data.js')).DISTRICTS[D].lessons, all = L.factList(les), now = Date.now();
    // every fact in the district checked off and seen, the lessons' scores high, except one fact, missed a minute ago, in a lesson with a poor score elsewhere
    const target = all[Math.floor(all.length / 2)]; S.facts = {}; S.fseen = {}; S.fmiss = {}; S.fdue = {}; S.log = {};
    all.forEach((f) => { S.fseen[f.id] = now - 3600e3; if (f !== target) S.facts[f.id] = 1; });
    les.forEach((l) => { S.log[l] = l === target.les ? [1, 1, 1, 1, 1, 1, 1, 1, 1, 1] : [0, 1, 0, 1, 0, 1, 0, 1, 1, 0]; });
    all.filter((f) => f !== target).slice(0, 6).forEach((f) => { S.fmiss[f.id] = now - 10 * 60e3; }); // reviews due on facts already checked off
    S.fseen[target.id] = now - 60e3; S.fmiss[target.id] = now - 60e3;
    for (let k = 0; k < 14; k++) L.pickFacts(S, [les[0]], 1, { wide: false }); // fill the recently handed-out guard with other facts' turns
    L.pickFacts(S, les, 1); // and hand the target out once just now
    const res = {};
    res.weakest = L.weakest(S, D) === target.les;
    res.district = [0, 1, 2].map(() => L.pickFacts(S, les, 1, { wide: true })[0].fid === target.id).every(Boolean);
    res.coord = L.pickFacts(S, [L.weakest(S, D)], 2, { wide: true }).some((q) => q.fid === target.id);
    // a scene's mix never trades the needed fact for a scenario or another format
    let kept = 0; for (let k = 0; k < 30; k++) { const q = L.pickFacts(S, les, 1)[0]; const m = pc.VAR.mixQs(q.les, [q], true); if (m.some((x) => x.fid === target.id)) kept++; } res.mix = kept === 30;
    let kept2 = 0; for (let k = 0; k < 30; k++) { const q = L.pickFacts(S, les, 1)[0]; const m = pc.VAR.actify([q]); if (m.some((x) => x.fid === target.id)) kept2++; } res.actify = kept2 === 30;
    return res; });
  Object.entries(r).forEach(([k, v]) => { if (!v) fail.push(k + ': the missing fact did not come first'); });
  console.log(JSON.stringify(r)); console.log(fail.length ? 'ERRORS ' + fail.join(' | ') : 'no errors'); await b.close(); process.exit(fail.length ? 1 : 0);
})();

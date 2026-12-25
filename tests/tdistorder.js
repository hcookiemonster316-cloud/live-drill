// Any district order (owner's call, 2026-12-25: "players can pick which district to start in and which one to move to.
// The ending still has to be once the player has finished all the other main quests. The player can gather pieces of
// the story but they shouldn't get the full picture until the end"). Without a browser: every tale's chapters closed in
// three different orders leave no chapter hook hanging (a hook whose chapter was already played is answered at once),
// and the turning points after them still pay. In the game: the last chapter's first step needs every piece of the case
// until every other chapter is done; then the piece is handed over and it opens; the case file's pieces view shows the
// answers you've gathered with the connection left blank until the ending lands; Arc VI won't open before it.
const { chromium } = require('playwright'); const url = require('url'), path = require('path');
const PORT = process.env.PORT || 8765, ROOT = process.env.ROOT_PATH || '';
const mod = (f) => import(url.pathToFileURL(path.resolve(__dirname, '../academy/' + f)).href);
(async () => { const errs = [], HK = await mod('cliff.js');
  const ORDERS = [[0, 1, 2, 3, 4], [2, 0, 3, 1, 4], [3, 2, 1, 0, 4], [1, 3, 0, 2, 4]], AFTER = { sedan: ['sedan3', 'trial:1', 'trial:2', 'arc4'], fire: ['tale:fire'], hour: ['tale:hour'], staged: ['tale:staged'] };
  for (const tale of ['sedan', 'fire', 'hour', 'staged']) for (const ord of ORDERS) { let s = 0; const S = { flags: {}, flagSh: {}, ever: {} }, Hh = { S, saveS() {}, beat: (f) => f(), radio() {}, disp: () => ({ label: 'Dispatch' }) }, L = HK.installHooks(Hh, () => S.ever, () => s), closed = [], got = [];
    for (const d of ord) { s++; closed.push(d); const r = HK.closeChapter(L, d, closed, tale); got.push(...r.out); L.onShift(); }
    AFTER[tale].forEach((ev) => { s++; got.push(...L.event(ev, { v: 'convicted', ray: 'held' })); }); for (let i = 0; i < 12; i++) { s++; L.onShift(); }
    const left = L.openList().filter((k) => HK.HOOKS[k] && HK.HOOKS[k].tale === tale && /^ch:/.test(HK.HOOKS[k].from)); if (left.length) errs.push(tale + ' in order ' + ord.join('') + ': chapter hooks left hanging: ' + left.join(', '));
    const chAns = Object.keys(S.ever.hk || {}).filter((k) => HK.HOOKS[k] && HK.HOOKS[k].tale === tale && /^ch:/.test(HK.HOOKS[k].from) && S.ever.hk[k].p).length; if (chAns < 5) errs.push(tale + ' in order ' + ord.join('') + ': only ' + chAns + ' of 5 chapter hooks answered'); }
  console.log('orders', ORDERS.map((o) => o.join('')).join(' '));
  // ---------- in the game: the ending waits ----------
  const b = await chromium.launch(); const a = await (await b.newContext({ viewport: { width: 1100, height: 720 } })).newPage(); a.on('pageerror', (e) => errs.push('page: ' + e.message));
  await a.goto('http://localhost:' + PORT + '/' + ROOT + 'academy/?mock&skiptitle&seed=2&calm');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 4, unlocked: [0, 1, 2, 3, 4], shift: 'day', unit: 'patrol', xp: 9000, calls: 40, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, tutDone: 1, tale: 'sedan', story: { 0: 99, 2: 99 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {});
  await a.waitForFunction(() => window.__pc && window.__pc.UC && window.__pc.UC.AR, null, { timeout: 30000 });
  const g = await a.evaluate(async () => { const pc = window.__pc, AR = pc.UC.AR, St = await import('/academy/story.js'), C = St.CHAPTERS, last = C.reduce((m, c) => (c.d > m.d ? c : m), C[0]), S = pc.S; const out = {};
    AR.chapters(); out.before = last.steps[0].need || null; out.fl0 = ['chd0', 'chd2', 'chd1', 'chany', 'chall'].map((f) => S.flags[f] ? 1 : 0).join(''); out.nudge = AR.ever.gateSh != null; out.mainDone0 = AR.mainDone(); out.pieces0 = !!(S.qitems || {}).pieces;
    C.forEach((c) => { if (c !== last) S.story[c.d] = c.steps.length; }); AR.chapters(); out.fl1 = ['chd0', 'chd1', 'chd2', 'chd3', 'chany', 'chall'].map((f) => S.flags[f] ? 1 : 0).join(''); out.after = last.steps[0].need || null; out.pieces1 = !!(S.qitems || {}).pieces; out.mainDone1 = AR.mainDone();
    S.flags.reportedThreat = 1; AR.chapters(); out.qi = !!(S.qitems || {}).rosanote; out.view0 = AR.pieces((x) => x); S.story[last.d] = last.steps.length; out.mainDone2 = AR.mainDone(); return out; });
  console.log('ending', JSON.stringify(Object.assign({}, g, { view0: (g.view0 || '').slice(0, 160) })));
  if (g.before !== 'pieces' || g.mainDone0) errs.push('the last chapter opened while two chapters were unfinished');
  if (g.fl0 !== '11010' || g.fl1 !== '111111') errs.push('the chapters\' own lines can\'t read the save: chd/chany/chall flags ' + g.fl0 + ' then ' + g.fl1); /* tchorder.js checks the lines that read them */
  if (!g.nudge) errs.push('a cadet in Justice Row before the rest of the case got no pointer to an open chapter');
  if (!g.qi) errs.push('Rosa\'s dated note never reached Quest Items (STORYARCS.md section 4)');
  if (g.after || !g.pieces1) errs.push('the last chapter did not open once every other chapter was done');
  if (!g.mainDone2 || g.mainDone1) errs.push('the main story counted done before its last chapter');
  if (!/THE PIECES/.test(g.view0) || !/Not yet/.test(g.view0)) errs.push('the case file does not show the pieces with the connection left blank: ' + g.view0.slice(0, 120));
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();

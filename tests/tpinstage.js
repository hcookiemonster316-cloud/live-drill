// covers academy/pinstage.js, academy/uistage.js, academy/touch.js
// map pins come back one system at a time on a new career (pinstage.js, satisfaction 208): with the tutorial done and one
// call cleared, nothing but the call's own pin draws for the first moments; then talk icons come out alone, fading in,
// and the next kind waits its turn; a kind still waiting draws next to the gold arrow's target; old careers never stage.
// Also: a tag that would sit on another one steps over or under it, and waits if it can't (event tags, polish27).
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 390, height: 844 } }); const errs = [], fail = []; a.on('pageerror', (e) => errs.push(e.message));
  const U = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=7';
  const save = (x) => a.evaluate((x) => localStorage.setItem('patrolcity:v1', JSON.stringify(Object.assign({ ch: 'fa', cs: '1-Alpha-12', home: 0, unlocked: [0, 1], shift: 'day', unit: 'patrol', sound: false, seenIntro: 1, seenCine: 1, tutDone: 1, calls: 1, cfg: { autoQ: false } }, x))), x);
  const boot = async () => { await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 20000 }); };
  await a.goto(U); await save({ uiStage: 1, uiSeen: {}, pinStage: 1, pinSeen: {} }); await boot();
  await a.waitForFunction(() => typeof self.__pcPin === 'function', null, { timeout: 15000 }).catch(() => fail.push('pins.js never took over on a staged career'));
  const ask = (t, c) => a.evaluate(([t, c]) => (self.__pcPin ? self.__pcPin(t, c, -1e6, -1e6) : 'off'), [t, c]);
  if ((await ask('📻', '#f5b800')) !== 1) fail.push('the call pin was held');
  if ((await ask('💬', '#fde68a')) !== 0) fail.push('talk icons showed in the first moments after the tutorial');
  if ((await ask('📖', '#8b5cf6')) !== 0) fail.push('fact pins showed at once');
  // the gold arrow's target keeps its pin
  const near = await a.evaluate(async () => { const p = window.__pc, g = p.guideTarget && p.guideTarget(); if (!g) return 'none'; await new Promise((r) => setTimeout(r, 800)); const q = p.isoXY(g.x, g.y); return self.__pcPin('📖', '#8b5cf6', q[0], q[1] - 30); });
  if (near !== 'none' && near !== 1) fail.push('a held pin at the arrow target did not draw: ' + near);
  // talk comes first, alone; the frame counter (not the clock) decides
  await a.waitForFunction(() => (window.__pc.S.pinSeen || {}).talk, null, { timeout: 90000 }).catch(() => fail.push('talk icons never came back ' + JSON.stringify(window.__pc && 0)));
  const st = await a.evaluate(() => ({ seen: Object.keys(window.__pc.S.pinSeen || {}), fade: self.__pcPin && self.__pcPin('💬', '#fde68a', -1e6, -1e6) }));
  if (st.seen.length !== 1) fail.push('more than one kind came back at once: ' + st.seen.join(','));
  if (!(st.fade > 0 && st.fade < 1)) fail.push('talk icons did not fade in (alpha ' + st.fade + ')');
  if ((await ask('📖', '#8b5cf6')) !== 0) fail.push('facts came out with talk');
  await a.waitForFunction(() => (window.__pc.S.pinSeen || {}).life, null, { timeout: 120000 }).catch(() => fail.push('the second kind never followed'));
  if ((await ask('🔭', '#7dd3fc')) !== 0) fail.push('lookouts showed before the third call');
  // an old career never stages
  await a.evaluate(() => { const S = window.__pc.S; delete S.pinStage; delete S.pinSeen; S.uiStage = 0; }); await save({ uiStage: 0 }); await boot(); await a.waitForTimeout(2500);
  if (await a.evaluate(() => !!self.__pcPin)) fail.push('an old career got staged pins');
  // tags: one in the way moves over or under, never on top
  const tags = await a.evaluate(() => { const p = window.__pc, t = p.tagsHud ? p.tagsHud()[0] : []; const R = []; for (let i = 0; i < t.length; i += 4) R.push(t.slice(i, i + 4)); let bad = 0; for (let i = 0; i < R.length; i++) for (let j = i + 1; j < R.length; j++) { const A = R[i], B = R[j]; if (A[2] > B[0] + 1 && A[0] < B[2] - 1 && A[3] > B[1] + 1 && A[1] < B[3] - 1) bad++; } return { n: R.length, bad }; });
  if (tags.bad) fail.push(tags.bad + ' overlapping tags of ' + tags.n);
  const all = fail.concat(errs.slice(0, 3)); await b.close(); console.log(all.length ? 'ERRORS ' + all.join(' / ') : 'no errors'); })();

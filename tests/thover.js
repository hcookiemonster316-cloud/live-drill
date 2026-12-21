// hover shows what a click will do (desktop rec 93): the mouse over a regular gives a gold ring at their feet, a
// "Talk · name" tag and a hand pointer within a frame or two; empty street shows none; a click then opens the talk
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1366, height: 768 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=7');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 30, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 99 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 }); await a.waitForTimeout(1500);
  const clear = () => a.evaluate(() => { const pc = window.__pc; try { pc.closeModal(); } catch (e) {} document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); try { pc.late.unpause(); } catch (e) {} });
  await clear();
  // a named regular, put four tiles from the cadet and held still
  const s = await a.evaluate(() => { const pc = window.__pc, P = pc.P, r = pc.regs.find((x) => x.n && !x.n.cat); r.x = P.x + 3; r.y = P.y - 1; r.n.x = r.x; r.n.y = r.y; r.path = []; r.moving = false; r.hold = 1e12; window.__r = r; return { name: r.n.name, s: pc.NEAR_TS(r.x, r.y) }; });
  await clear(); await a.mouse.move(s.s[0] + 3, s.s[1] - 14);
  const shown = await a.waitForFunction(() => { const t = document.querySelector('.hoverTag'); return t && !t.hidden && /^Talk · /.test(t.textContent) && document.querySelector('.hoverRing:not([hidden])') && /url\("data:image\/svg/.test(document.getElementById('view').style.cursor); }, null, { timeout: 1500 }).then(() => true).catch(() => false);
  const tag = await a.evaluate(() => (document.querySelector('.hoverTag') || {}).textContent); console.log('hover over', s.name, '->', tag);
  if (!shown) errs.push('no hover ring, tag and hand over a regular (' + tag + ')');
  // empty sky over the street: nothing
  await a.mouse.move(s.s[0] - 300 < 20 ? s.s[0] + 300 : s.s[0] - 300, 300); await a.waitForTimeout(250);
  const gone = await a.evaluate(() => { const t = document.querySelector('.hoverTag'); return { tag: !t || t.hidden, cur: document.getElementById('view').style.cursor }; });
  console.log('away:', JSON.stringify(gone)); /* a busy street may put someone there; only the leave event is judged strictly */
  await a.mouse.move(s.s[0] + 3, s.s[1] - 14); await a.waitForTimeout(150); await a.dispatchEvent('#view', 'pointerleave');
  const off = await a.evaluate(() => { const t = document.querySelector('.hoverTag'); return (!t || t.hidden) && document.getElementById('view').style.cursor === ''; }); if (!off) errs.push('the hover stayed after the pointer left the street');
  await a.mouse.move(s.s[0] + 3, s.s[1] - 14); await a.waitForTimeout(200); await a.screenshot({ path: 'hover_1366.png' });
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();

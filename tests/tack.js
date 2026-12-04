// every press answers back (PLAN100 item 1): a button that makes no sound of its own still gets one, sized to what it
// does, and shows the press at once; a button that already made a sound isn't doubled
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }); const a = await b.newPage({ viewport: { width: 1000, height: 700 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  const U = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=2';
  await a.goto(U); await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: true, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 99 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 });
  await a.evaluate(() => { window.__pc.closeModal(); const mk = (id, t) => { const x = document.createElement('button'); x.id = id; x.textContent = t; x.style.cssText = 'position:fixed;left:40px;top:' + (id === 'tA' ? 200 : 260) + 'px;z-index:9999'; document.body.appendChild(x); return x; };
    mk('tA', 'Accept the call'); const q = mk('tB', 'Look around'); q.onclick = () => { window.__ownT = performance.now(); globalThis.__sfxOk({}); }; });
  const t0 = await a.evaluate(() => { const el = document.getElementById('tA'); window.__pressed = false; new MutationObserver(() => { if (el.classList.contains('ackP')) window.__pressed = true; }).observe(el, { attributes: true, attributeFilter: ['class'] }); return performance.now(); }); await a.click('#tA'); await a.waitForTimeout(60); const press = await a.evaluate(() => window.__pressed); await a.waitForTimeout(120);
  const r = await a.evaluate((t0) => ({ at: (globalThis.__sfxAt || 0) > t0 }), t0); console.log('silent button:', press, r);
  if (!press) errs.push('no press shown on the button'); if (!r.at) errs.push('a silent button got no answering sound');
  const n0 = await a.evaluate(() => { let n = 0; const o = globalThis.__sfxOk; globalThis.__sfxOk = (x) => { n++; window.__n = n; return o(x); }; window.__n = 0; return 0; });
  await a.click('#tB'); await a.waitForTimeout(120); const n = await a.evaluate(() => window.__n); console.log('sounds from a button with its own:', n);
  if (n > 1) errs.push('a button with its own sound got a second one');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();

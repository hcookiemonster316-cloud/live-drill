// accessibility (polish13, a11y13.js + settings.js + premium.js): Settings has the new rows; reduce flashing rewrites the
// flashing keyframes as a soft fade and back; simple HUD steps the extras back; left-handed moves the action button
// left on a phone; one thing at a time holds the city's interruptions; a light vibration is a shorter buzz; the HUD's
// mastery bar reads as a meter
const { chromium } = require('playwright');
const poll = async (a, fn, arg, ms) => { const t0 = Date.now(); while (Date.now() - t0 < (ms || 15000)) { const v = await a.evaluate(fn, arg); if (v) return v; await a.waitForTimeout(250); } return null; };
(async () => { const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }); const a = await ctx.newPage(); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.addInitScript(() => { globalThis.__vib = []; try { Object.defineProperty(navigator, 'vibrate', { configurable: true, value: (p) => { globalThis.__vib.push(p); return true; } }); } catch (e) {} });
  await a.goto('http://localhost:8765/academy/?mock&skiptitle&seed=3');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 3000, calls: 30, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 2 }, stat: { shifts: 4 }, cfg: { rollCall: 'off' } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W && window.__a13, null, { timeout: 30000 });
  await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); pc.late.unpause(); });
  // the Settings rows
  const rows = await a.evaluate(async () => { window.__pc.settings(); await new Promise((r) => setTimeout(r, 400)); const t = document.body.textContent; const ks = ['flash', 'haptics', 'oneAtATime', 'simpleHud', 'lefty', 'bigTargets', 'patternMeters', 'timers']; return ks.filter((k) => !document.querySelector('.seg[data-k="' + k + '"]')).concat(/Timers in talks, questions and looks/i.test(t) ? [] : ['timers label']); });
  if (rows.length) errs.push('Settings is missing: ' + rows.join(', ')); await a.evaluate(() => { window.__pc.closeModal(); const f = document.querySelector('.fe, #fe'); if (f) f.hidden = true; });
  // 452: flashing keyframes become a fade, and come back
  const kf = () => a.evaluate(() => { for (const sh of document.styleSheets) { let r; try { r = sh.cssRules; } catch (e) { continue; } for (const x of r) if (x.type === 7 && x.name === 'blink') return [...x.cssRules].map((k) => k.cssText).join(' '); } return null; });
  const k0 = await kf(); await a.evaluate(() => { window.__pc.S.cfg.flash = 'reduced'; window.__a13.tick(); }); const k1 = await kf(); await a.evaluate(() => { window.__pc.S.cfg.flash = 'normal'; window.__a13.tick(); }); const k2 = await kf();
  console.log('blink', JSON.stringify([k0 && k0.slice(0, 60), k1, k2 && k2.slice(0, 60)])); if (!k0) errs.push('no blink keyframes found'); else { if (!/opacity: 0\.85/.test(k1 || '')) errs.push('reduce flashing did not soften the blink'); if (k2 !== k0) errs.push('the blink did not come back'); }
  // 460, 462, 463, 467: body classes and what they do
  const lay = await a.evaluate(async () => { const pc = window.__pc, c = pc.S.cfg; Object.assign(c, { simpleHud: true, lefty: true, bigTargets: true, patternMeters: true }); window.__a13.tick(); await new Promise((r) => setTimeout(r, 200)); const g = document.getElementById('goalHud'), ab = document.querySelector('.actBtn'); const out = { cls: ['a13simple', 'a13lefty', 'a13big', 'a13pattern'].filter((k) => document.body.classList.contains(k)).length, goals: g ? getComputedStyle(g).display : 'none', ab: ab ? Math.round(ab.getBoundingClientRect().left) : null, w: innerWidth };
    Object.assign(c, { simpleHud: false, lefty: false, bigTargets: false, patternMeters: false }); window.__a13.tick(); return out; });
  console.log('layout', JSON.stringify(lay)); if (lay.cls !== 4) errs.push('the layout classes did not all apply'); if (lay.goals !== 'none') errs.push('simple HUD left the next goals up'); if (lay.ab != null && lay.ab > lay.w / 2) errs.push('left-handed did not move the action button left');
  if (process.env.SHOT) { await a.evaluate(() => { document.querySelectorAll('.tCard').forEach((x) => x.click()); Object.assign(window.__pc.S.cfg, { lefty: true, simpleHud: true }); window.__a13.tick(); }); await a.waitForTimeout(2500); await a.screenshot({ path: process.env.SHOT }); await a.evaluate(() => { Object.assign(window.__pc.S.cfg, { lefty: false, simpleHud: false }); window.__a13.tick(); }); }
  // 453: one thing at a time holds the city's interruptions
  const calm = await a.evaluate(() => { const pc = window.__pc, c0 = pc.calm, seen = []; pc.calm = (on) => { seen.push(on); return c0(on); }; pc.S.cfg.oneAtATime = true; window.__a13.tick(); pc.S.cfg.oneAtATime = false; window.__a13.tick(); pc.calm = c0; return seen; });
  console.log('calm', JSON.stringify(calm)); if (calm[0] !== true || calm[calm.length - 1] !== false) errs.push('one thing at a time did not hold and release the city');
  // 468: a light buzz is shorter
  const vib = await a.evaluate(async () => { const pc = window.__pc; await new Promise((r) => document.body.click() || setTimeout(r, 100)); globalThis.__vib.length = 0; pc.S.cfg.haptics = true; pc.PREM.buzz('final'); await new Promise((r) => setTimeout(r, 120)); pc.S.cfg.haptics = 'light'; pc.PREM.buzz('final'); const v = globalThis.__vib.slice(); pc.S.cfg.haptics = true; return v; });
  console.log('vibration', JSON.stringify(vib)); const len = (p) => (Array.isArray(p) ? p.filter((x, i) => i % 2 === 0).reduce((s, x) => s + x, 0) : p); if (vib.length < 2) errs.push('no buzz recorded'); else if (!(len(vib[1]) < len(vib[0]))) errs.push('a light buzz was not shorter');
  // 456: the mastery bar is a meter
  const m = await a.evaluate(() => { const e = document.getElementById('hMast'); return e && [e.getAttribute('role'), e.getAttribute('aria-valuetext')]; }); console.log('meter', JSON.stringify(m)); if (!m || m[0] !== 'meter') errs.push('the mastery bar is not a meter');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();

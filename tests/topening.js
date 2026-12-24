// covers academy/pacing.js (the shift's opening and the unanswered call, owner's pacing rules 2026-12-24)
// the first minute of a shift: ambient radio comes one line at a time (no two within 5 s), a call's own line goes out at
// once, trophies for progress the save already had are recorded quietly (no toast), and a call left on the card gets one
// nudge from dispatch on the radio (no pop-up) halfway to going to another unit, and only one.
const { chromium } = require('playwright'); const C = require('./_calls.js');
(async () => { const errs = [], b = await chromium.launch(); const a = await (await b.newContext({ viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true })).newPage(); a.on('pageerror', (e) => errs.push(e.message));
  await a.addInitScript(() => { window.__rl = []; window.__tr = 0; document.addEventListener('DOMContentLoaded', () => new MutationObserver(() => { const r = document.querySelector('#radio > div:last-child'); if (r && r.textContent !== window.__rlLast) { window.__rlLast = r.textContent; window.__rl.push([performance.now(), r.textContent]); } if (document.querySelector('#trToast.in')) window.__tr++; }).observe(document.body, { subtree: true, childList: true, attributes: true, characterData: true })); });
  await C.boot(a, { cfg: { sound: false, callCine: false } }, '&seed=9&quiet');
  await a.evaluate(() => { window.__pc.holdCalls(9999); window.__pc.dropCall(); });
  await a.waitForTimeout(26000);
  const r = await a.evaluate(() => { const t0 = window.__pc.quietTest ? 0 : 0; const cs = window.__pc.S.cs, amb = window.__rl.filter((x) => x[1].indexOf(cs) < 0); let close = 0; for (let i = 1; i < amb.length; i++) if (amb[i][0] - amb[i - 1][0] < 4800) close++; return { n: window.__rl.length, amb: amb.length, close, tr: window.__tr, got: Object.keys(window.__pc.S.trophies || {}).length, lines: amb.map((x) => x[1].slice(0, 40)) }; });
  console.log('opening: ' + JSON.stringify(r)); if (r.close) errs.push(r.close + ' ambient radio lines came within 5 s of another'); if (r.tr) errs.push('a trophy toasted for progress the save already had'); if (!r.got) errs.push('the trophies the save had earned were not recorded');
  // a call's line goes at once, even while the opening queue is waiting
  const call = await a.evaluate(async () => { const pc = window.__pc; pc.dispatchCall(); const c = pc.curCall; const t = performance.now(); await new Promise((ok) => setTimeout(ok, 700)); return { has: !!c, said: window.__rl.some((x) => x[0] > t - 50 && x[1].indexOf(pc.S.cs) >= 0) }; });
  if (call.has && !call.said) errs.push("the call's own radio line waited behind the opening");
  // left on the card: one nudge halfway to the timeout, on the radio, and the card pulses
  const nd = await a.evaluate(async () => { const pc = window.__pc, c = pc.curCall; if (!c) return null; c.t0 = pc.clock - pc.callWait() * .55; const n0 = window.__rl.length; await new Promise((ok) => setTimeout(ok, 1500)); const n1 = window.__rl.slice(n0).filter((x) => /still with me|still waiting|holding a while/.test(x[1])).length, pulse = document.getElementById('callCard').classList.contains('ccNudge'); await new Promise((ok) => setTimeout(ok, 2500)); const n2 = window.__rl.slice(n0).filter((x) => /still with me|still waiting|holding a while/.test(x[1])).length; return { n1, n2, pulse, modal: !document.getElementById('modal').hidden }; });
  console.log('nudge: ' + JSON.stringify(nd)); if (!nd) errs.push('no call to leave'); else { if (nd.n1 !== 1) errs.push('no nudge for the waiting call'); if (nd.n2 !== 1) errs.push('the nudge repeated'); if (!nd.pulse) errs.push('the card did not pulse'); if (nd.modal) errs.push('the nudge opened a pop-up'); }
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0);
})();

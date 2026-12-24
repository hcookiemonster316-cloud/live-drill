// covers academy/howto.js: the polish workers' mechanics each have a How to Play entry (owner's rule 2026-12-24: every
// new mechanic is in How to Play): driving on the keys, the game pad, the thumb pad and its To call button, the Driving
// score (the case tracker's lead chips are Story7's nodemap). Each has what, how and why and a What it gets you line,
// and the menu's search finds it. thowto.js's MECH list has these keys too.
const { chromium } = require('playwright'); const C = require('./_calls.js');
const NEED = { drivekeys: [/Driving score/, 'Driving on the keys'], gamepad: [/Driving score/, 'game pad'], thumbpad: [/stays yours/, 'To call'], drivescore: [/RP.*commendation(?![\s\S]*\bpoint of standing)/s, 'Driving score'] /* no standing from the Driving score (owner's call, 2026-12-24) */ };
(async () => { const errs = [], b = await chromium.launch(); const a = await (await b.newContext({ viewport: { width: 1100, height: 760 } })).newPage(); a.on('pageerror', (e) => errs.push(e.message));
  await C.boot(a, { cfg: { sound: false, callCine: false } }, '&seed=9&calm');
  await a.evaluate(() => document.getElementById('bPause').click()); await a.waitForTimeout(400); await a.evaluate(() => { const t = [...document.querySelectorAll('.pmT')].find((x) => /How to Play/.test(x.textContent)); if (t) t.click(); }); await a.waitForSelector('.htQ', { timeout: 4000 }).catch(() => errs.push('How to Play did not open'));
  for (const [k, [re, q]] of Object.entries(NEED)) { await a.fill('.htQ', q); await a.waitForTimeout(200); const r = await a.evaluate((k) => { const e = window.__pc.late.HOWTO.all().find((x) => x.k === k), el = document.querySelector('.htE[data-k="' + k + '"]'); if (!e) return { none: 1 }; if (el && !el.classList.contains('open')) el.querySelector('.htH').click(); return { ok: e.what.length > 40 && e.how.length > 40 && e.why.length > 30, listed: !!el, gets: el ? (el.innerText.split(/What it gets you/i)[1] || '') : '' }; }, k);
    if (r.none) { errs.push('no How to Play entry for ' + k); continue; } if (!r.ok) errs.push(k + ' is missing what, how or why'); if (!r.listed) errs.push('searching "' + q + '" did not list ' + k); else if (!re.test(r.gets)) errs.push(k + ' does not say what it gets you'); }
  await a.fill('.htQ', 'Driving score'); await a.waitForTimeout(250); const hit = await a.evaluate(() => [...document.querySelectorAll('.htList .htE')].map((x) => x.dataset.k)); console.log('search "Driving score": ' + hit.join(', ')); if (hit.indexOf('drivescore') < 0) errs.push('search did not find the Driving score');
  await a.screenshot({ path: 'w_howtomech.png' });
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0);
})();

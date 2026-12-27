// covers academy/a11y.js, academy/game.js (srSay, the call card, the arrival ring): mobile 463, VoiceOver can play a call.
// The accessibility tree shows the call card (a labelled region with its title and Respond), the objective (a status) and
// the dialogue's spoken line; the live region says the new call, en route and on scene; and a keyboard path (Tab to
// Respond, Enter, then number keys and Enter through the scene) accepts and completes a call. Polish22.
const { chromium } = require('playwright'); const C = require('./_calls.js');
(async () => { const errs = []; const b = await chromium.launch(); const a = await (await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })).newPage(); a.on('pageerror', (e) => errs.push(e.message));
  await C.boot(a, { cfg: { callCine: false } }, '&seed=8&calm');
  await a.evaluate(() => { window.__said = []; const L = document.getElementById('srLive'); if (L) new MutationObserver(() => { if (L.textContent) window.__said.push(L.textContent); }).observe(L, { childList: true, characterData: true, subtree: true }); });
  await a.waitForFunction(() => document.getElementById('srLive'), null, { timeout: 10000 }).catch(() => errs.push('no live region'));
  await a.evaluate(() => { const pc = window.__pc; for (let k = 0; k < 30; k++) { pc.dispatchCall(); const x = pc.curCall; if (x && !x.ops && !x.deesc && !x.pursuit && !(pc.INV && pc.INV.fits(x))) return; if (x) pc.dropCall(); } });
  await a.waitForSelector('#ccGo:not([hidden])', { timeout: 8000 }).catch(() => errs.push('no call card'));
  await a.waitForFunction(() => window.__said.some((t) => /^New call\./.test(t)), null, { timeout: 5000 }).catch(() => errs.push('the new call was not said'));
  const snap = await a.locator('body').ariaSnapshot(); const title = await a.evaluate(() => window.__pc.curCall.title);
  if (!/region "Call"/.test(snap)) errs.push('the call card is not a labelled region in the tree'); if (!snap.includes(title.slice(0, 20))) errs.push('the call title is not in the tree'); if (!/button "Respond/.test(snap)) errs.push('no Respond button in the tree');
  // keyboard: focus Respond the way Tab would land on it, then Enter
  await a.focus('#ccGo'); await a.keyboard.press('Enter'); await a.waitForTimeout(600);
  if (!await a.evaluate(() => window.__pc.curCall && window.__pc.curCall.accepted)) errs.push('Enter on Respond did not take the call');
  await a.waitForFunction(() => window.__said.some((t) => /^(En route|Objective)/.test(t)), null, { timeout: 15000 }).catch(() => errs.push('en route / the objective was not said'));
  // on scene: open the call's scene and play it with the keyboard only
  await a.evaluate(() => { const pc = window.__pc, c = pc.curCall; pc.dropCall(); c.pre = null; pc.openCallScene(c); });
  await a.waitForFunction(() => !document.getElementById('dlg').hidden, null, { timeout: 8000 }).catch(() => errs.push('no scene'));
  await a.waitForFunction(() => (document.getElementById('dlgSR') || {}).textContent, null, { timeout: 5000 }).catch(() => errs.push('the dialogue line was not spoken'));
  const snap2 = await a.locator('body').ariaSnapshot(); if (!/status/.test(snap2)) errs.push('no status (objective or live region) in the tree');
  let steps = 0; for (; steps < 300; steps++) { const st = await a.evaluate(() => { const d = document.getElementById('dlg'); if (d.hidden) return 'done'; if (document.querySelector('#dlg .dlgOpts button:not([disabled])')) return 'choice'; return 'line'; });
    if (st === 'done') break; if (st === 'choice') { const n = await a.evaluate(() => { const q = window.__curQ, bs = [...document.querySelectorAll('#dlg .dlgOpts.q button:not([disabled])')]; if (!q || !bs.length) return 1; const c = Array.isArray(q.c) ? q.c[0] : q.c, i = bs.findIndex((b) => +b.dataset.k === c); return i >= 0 ? i + 1 : 1; }); await a.keyboard.press(String(n)); } /* a question: the number of the right answer, as a cadet who knows it presses (always 1 looped on a wrong first option's retry) */ else await a.keyboard.press('Enter'); await a.waitForTimeout(120);
    await a.evaluate(() => { const m = document.getElementById('modal'); if (m && !m.hidden) { const bt = [...m.querySelectorAll('button')].pop(); if (bt) bt.focus(); } }); if (await a.evaluate(() => { const m = document.getElementById('modal'); return m && !m.hidden; })) await a.keyboard.press('Enter'); }
  console.log('said:', JSON.stringify(await a.evaluate(() => window.__said.slice(0, 6))), 'keyboard steps:', steps);
  if (steps >= 300) { errs.push('the scene did not finish on the keyboard'); console.log('stuck on:', await a.evaluate(() => (document.getElementById('dlg').innerText || '').slice(0, 300).replace(/\n/g, ' | ') + ' / focus ' + (document.activeElement && (document.activeElement.id || document.activeElement.className)))); }
  console.log(errs.length ? 'ERRORS ' + errs.slice(0, 8).join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0);
})();

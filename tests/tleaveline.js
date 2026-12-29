// covers academy/game.js (dialogue's walk-away hands back the rest of the conversation; a call scene left with Leave picks
// back up at its line): before, walking away from a call and coming back restarted the whole scene from its first line
// (a new roll of the people and the questions). Now the scene comes back at the line you left, with a one-line bridge from the person waiting,
// and the answers you already gave still count. Phone, seeded, conditions waited by frames.
const { chromium, devices } = require('playwright'); const C = require('./_calls.js');
(async () => { const errs = []; const b = await chromium.launch(); const a = await (await b.newContext(devices['iPhone 13'])).newPage(); a.on('pageerror', (e) => errs.push(e.message));
  await C.boot(a, { cfg: { sound: false, callCine: false } }, '&seed=7&calm');
  const frames = (n) => a.evaluate((n) => new Promise((r) => { let k = 0; const f = () => (++k >= n ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n);
  const t = await C.open(a); if (!t) { console.log('ERRORS no call'); await b.close(); process.exit(1); }
  await a.waitForFunction(() => !document.getElementById('dlg').hidden, null, { timeout: 8000 });
  const line = () => a.evaluate(() => { const d = document.getElementById('dlg'); if (d.hidden) return null; const p = d.querySelector('#dlgP'), q = d.querySelector('.dlgQ'), ch = [...d.querySelectorAll('.dlgOpts:not(.q) [data-k]')].map((x) => x.innerText.trim()); return ((p && p.innerText) || (q && q.innerText) || '').trim().slice(0, 80) + (ch.length ? ' [' + ch.join(' | ').slice(0, 80) + ']' : ''); });
  // read on for a few lines, as a player would (a choice is answered with its first option)
  for (let k = 0; k < 4; k++) { await a.evaluate(() => { const o = document.querySelector('#dlg .dlgOpts:not(.q) [data-k]:not([disabled])'); if (o) o.click(); else document.getElementById('dlg').click(); }); await frames(40); }
  await a.waitForFunction(() => { const d = document.getElementById('dlg'); const p = d.querySelector('#dlgP'); return !d.hidden && (!p || !p.classList.contains('typing')); }, null, { timeout: 5000 }).catch(() => {}); await frames(30);
  const at = await line(); console.log('left at:', at);
  await a.evaluate(() => { const l = document.querySelector('#dlg [data-c="leave"]'); l.click(); l.click(); }); // Leave asks for a second tap
  await a.waitForFunction(() => document.getElementById('dlg').hidden, null, { timeout: 5000 }).catch(() => errs.push('Leave did not close the conversation'));
  const kept = await a.evaluate(() => { const c = window.__pc.curCall; return c ? { rest: c.rest ? c.rest.seq.length : 0, acc: c.accepted } : null; }); console.log('kept', JSON.stringify(kept));
  if (!kept || !kept.rest) errs.push('the call kept no place to pick back up: ' + JSON.stringify(kept));
  const nextTx = await a.evaluate(() => window.__pc.curCall.rest.seq.slice(0, 4).flatMap((l) => (!l ? [] : l[0] === 'choice' && Array.isArray(l[1]) ? l[1].map((o) => o && o.t || '') : typeof l[1] === 'string' && l[0] !== '@you' ? [l[1]] : [])).filter(Boolean).map((t) => t.replace(/\s+/g, ' ').slice(0, 30)));
  await a.evaluate(() => { window.__seen = []; const d = document.body; window.__obs = new MutationObserver(() => { const t = [...document.querySelectorAll('#dlg, .cIntro, .brief')].map((e) => e.innerText).join(' ').replace(/\s+/g, ' '); if (window.__seen[window.__seen.length - 1] !== t) window.__seen.push(t); }); window.__obs.observe(d, { subtree: true, childList: true, characterData: true }); });
  await a.evaluate(() => window.__pc.openCallScene(window.__pc.curCall)); // back on scene
  await a.waitForFunction(() => !document.getElementById('dlg').hidden, null, { timeout: 8000 }).catch(() => errs.push('the scene did not reopen'));
  for (let k = 0; k < 3; k++) { await frames(60); await a.evaluate(() => { const d = document.getElementById('dlg'); if (!d.querySelector('.dlgOpts:not(.q) [data-k]:not([disabled])')) d.click(); }); }
  const seen = (await a.evaluate(() => window.__seen)).join(' || ');
  console.log('rest begins:', JSON.stringify(nextTx)); console.log('shown:', seen.slice(0, 400));
  if (!['You came back. Okay', 'Oh, you\'re back', 'Back? Good', 'pick up where you left off'].some((t) => seen.indexOf(t) >= 0)) errs.push('no bridge line on the way back in');
  if (!nextTx.some((t) => seen.indexOf(t) >= 0)) errs.push('did not come back at the line it left');
  if (/Your call The car sat|ROLL CALL/i.test(seen)) errs.push('the scene started over');
  const n = await a.evaluate(() => { const c = window.__pc.curCall; return c && c.rest ? 1 : 0; }); if (n) errs.push('the kept place was not used up');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0);
})();

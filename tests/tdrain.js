// de-escalation drain (mechanics 18): when a move lowers the tension, the bar starts where it was and drains to the new
// level with a cool blue glow on the meter (and the person's breath out when sound is on)
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:8765/academy/?mock&skiptitle&calm&seed=5');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0, 1, 2, 3, 4], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 99 }, cfg: { callCine: false } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {});
  await a.waitForFunction(() => window.__pc && window.__pc.W && window.__pc.DE, null, { timeout: 30000 }); await a.waitForTimeout(1000);
  await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); pc.late.unpause(); window.__w = []; new MutationObserver(() => { const u = document.querySelector('#deLive .deMeter u'); if (u) { const w = parseFloat(u.style.width); if (window.__w[window.__w.length - 1] !== w) window.__w.push(w); } }).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['style'] }); window.__pc.DE.start({ deesc: 'lockout', where: 'Harbor View Apartments' }, () => {}); });
  await a.waitForSelector('#deLive .deOpts [data-k]', { timeout: 6000 });
  for (let k = 0; k < 20 && !(await a.evaluate(() => !!document.querySelector('#deLive .deFace'))); k++) await a.waitForTimeout(250); /* the portrait worker paints it a moment later */
  const face = await a.evaluate(() => { const c = document.querySelector('#deLive .deWho:not(.deThird) .deFace'); return !!c && c.width === 64 && !document.querySelector('#deLive .deWho:not(.deThird) .deIco'); }); if (!face) errs.push('the person on a de-escalation is still an icon, not a face (polish16)');
  let got = null;
  for (let i = 0; i < 9 && !got; i++) { const w0 = await a.evaluate(() => window.__w.length); const ok = await a.evaluate(() => { const bs = [...document.querySelectorAll('#deLive .deOpts [data-k]')]; if (!bs.length) return false; const bad = /calm down|Order them|humor|Move in closer/; (bs.find((x) => !bad.test(x.innerText)) || bs[0]).click(); return true; }); if (!ok) break;
    await a.waitForFunction((w0) => !document.querySelector('#deLive .deMeter em.deDrain') || window.__w.length > w0, w0, { timeout: 3000 }).catch(() => {}); /* the drain moves the bar two frames later: wait for it, not a fixed pause (slow machines) */ got = await a.evaluate((w0) => { const em = document.querySelector('#deLive .deMeter em.deDrain'); if (!em) return null; const ws = window.__w.slice(w0 - 1); return { ws, trans: getComputedStyle(em.querySelector('u')).transitionProperty, glow: getComputedStyle(em).boxShadow !== 'none' }; }, w0);
    if (got) await a.screenshot({ path: 'tdrain.png' }); await a.waitForTimeout(500); }
  console.log('drain', JSON.stringify(got));
  if (!got) errs.push('no move lowered the tension with the drain'); else { const ws = got.ws; if (!(ws.length >= 2 && ws[ws.length - 1] < ws[ws.length - 2])) errs.push('the bar did not start where it was and drain: ' + JSON.stringify(ws)); if (!/width/.test(got.trans)) errs.push('the bar does not ease its width'); }
  console.log(errs.length ? errs.join('\n') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();

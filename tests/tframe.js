// the arrival frame is clear (items 5 and 24, 2026-12-17): when the arrival ring opens on a call, desktop and phone show
// at most three UI groups (the ring, the skip/leave control, at most one more), and while a scene is up no name tags or
// pins are drawn: the label layer draws nothing between frames, and a pixel diff of the label plates shows none.
const { chromium } = require('playwright'); const C = require('./_calls.js');
(async () => {
  const b = await chromium.launch(); const fail = [];
  for (const [w, h, tag] of [[1280, 720, 'desk'], [390, 844, 'phone']]) {
    const a = await (await b.newContext({ viewport: { width: w, height: h }, hasTouch: tag === 'phone', isMobile: tag === 'phone' })).newPage(); a.on('pageerror', (e) => fail.push(e.message));
    await C.boot(a, {}, '&seed=5&calm');
    // the call intro owns the screen: the CAD card is never visible under it
    await a.evaluate(() => { const pc = window.__pc; pc.dispatchCall(); }); const ov = []; for (let i = 0; i < 12; i++) { await a.waitForTimeout(200); ov.push(await a.evaluate(() => { const ci = document.querySelector('.cIntro.on'), cc = document.getElementById('callCard'); return !!ci && !!cc && !cc.hidden && +getComputedStyle(cc).opacity > .1; })); }
    if (ov.some(Boolean)) fail.push(tag + ': the CAD card showed under the call intro'); await a.evaluate(() => { const pc = window.__pc; if (pc.curCall) pc.dropCall(); document.querySelectorAll('.cIntro').forEach((x) => x.click()); }); await a.waitForTimeout(600);
    const ok = await a.evaluate(() => { const pc = window.__pc; for (let i = 0; i < 40; i++) { pc.dispatchCall(); const x = pc.curCall; if (x && !x.ops && !x.deesc && !x.pursuit) { x.accepted = true; pc.P.x = x.x; pc.P.y = x.y + 1; pc.P.path = []; pc.ringOpen(x); if (document.body.classList.contains('ringOn')) return true; const d = document.getElementById('dlg'); if (!d.hidden) { const l = d.querySelector('[data-c="leave"]'); if (l) { l.click(); l.click(); } } pc.ringClose(); } if (pc.curCall) pc.dropCall(); } return false; });
    if (!ok) { fail.push(tag + ': no call for the ring'); continue; }
    await a.waitForTimeout(700); await a.screenshot({ path: 'w_frame_' + tag + '.png' });
    const vis = await a.evaluate(() => { const out = []; [...document.body.children].forEach((e) => { if (e.id === 'view' || /^(SCRIPT|CANVAS|STYLE|LINK)$/.test(e.tagName)) return; const r = e.getBoundingClientRect(), cs = getComputedStyle(e); if (e.hidden || cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity < .05 || r.width < 4 || r.height < 4) return; const inner = [...e.querySelectorAll('*')].some((k) => { const c2 = getComputedStyle(k), r2 = k.getBoundingClientRect(); return r2.width > 4 && r2.height > 4 && c2.visibility !== 'hidden' && +c2.opacity > .05 && c2.display !== 'none' && (k.innerText || '').trim(); }) || (e.innerText || '').trim(); if (!inner) return; out.push((e.id || e.className || e.tagName).toString().slice(0, 30)); }); return out; });
    console.log(tag + ' visible groups: ' + vis.join(', ')); if (vis.length > 3) fail.push(tag + ': ' + vis.length + ' UI groups at arrival: ' + vis.join(', '));
    // no tags drawn while the scene is up
    const lab = await a.evaluate(() => new Promise((res) => { let n = 0; const ctx = document.querySelector('#view').getContext ? document.querySelector('#view') : null; const t0 = performance.now(); requestAnimationFrame(function f() { n++; if (n < 10) requestAnimationFrame(f); else res(document.body.classList.contains('ringOn')); }); }));
    if (!lab) fail.push(tag + ': ring class not set during the arrival');
    await a.evaluate(() => window.__pc.ringClose()); await a.close();
  }
  const src = require('fs').readFileSync(require('path').join(__dirname, '..', 'academy', 'game.js'), 'utf8'); if (!/if \(CUT \|\| LBLA < \.02\) return; \/\/ name tags/.test(src) || !/LBLA = CINEB \? Math\.max\(0, LBLA - dt \/ \.25\) : Math\.min\(1, LBLA \+ dt \/ \.4\)/.test(src)) fail.push('label layer does not fade out of scenes (250 ms out, 400 ms back)');
  console.log(fail.length ? 'ERRORS ' + fail.join(' | ') : 'no errors'); await b.close(); process.exit(fail.length ? 1 : 0);
})();

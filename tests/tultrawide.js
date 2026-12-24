// covers academy/settings.js
// covers academy/uiscale.js (ultrawide framing, desktop rec 177)
// on 3440x1440 the HUD sits inside a centred 16:9 frame (2560 wide): the ID card's left and the clock card's right edges
// are within 40 px of the frame's edges, the minimap and the story column inside it, nothing overlapping; Settings' Screen
// edges puts the cards back at the screen's edges; 1920x1080 has no frame.
const { chromium } = require('playwright'); const C = require('./_calls.js');
(async () => { const errs = [], b = await chromium.launch();
  const look = (a) => a.evaluate(() => { const r = (q) => { const e = document.querySelector(q); if (!e || !e.getClientRects().length) return null; const x = e.getBoundingClientRect(); return [x.left, x.top, x.right, x.bottom].map(Math.round); }; const cs = [...document.querySelectorAll('.hTop > *')].filter((e) => e.getClientRects().length).map((e) => e.getBoundingClientRect());
    const items = ['.hTop > :first-child', '.hTop > :last-child', '.mini', '#hExp', '#hCol', '.hBot', '.zoom', '.ptt', '.offHud'].map((q) => [q, r(q)]).filter((x) => x[1]); const over = []; for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) { const A = items[i][1], B = items[j][1]; if (Math.min(A[2], B[2]) - Math.max(A[0], B[0]) > 2 && Math.min(A[3], B[3]) - Math.max(A[1], B[1]) > 2) over.push(items[i][0] + ' x ' + items[j][0]); }
    return { on: document.body.classList.contains('hudFrame'), idL: Math.round(Math.min(...cs.map((x) => x.left))), clR: Math.round(Math.max(...cs.map((x) => x.right))), mini: r('.mini'), col: r('#hCol'), over }; });
  for (const [w, h] of [[3440, 1440], [1920, 1080]]) { const a = await (await b.newContext({ viewport: { width: w, height: h } })).newPage(); a.on('pageerror', (e) => errs.push(e.message));
    await C.boot(a, { cfg: { sound: false, callCine: false } }, '&seed=9&calm'); await a.waitForTimeout(900); const r = await look(a); const fx = Math.round((w - h * 16 / 9) / 2); console.log(w + 'x' + h + ': ' + JSON.stringify(r) + ' frame inset ' + fx);
    await a.screenshot({ path: 'w_ultrawide_' + w + '.png' });
    if (w / h > 2.1) { if (!r.on) errs.push('no frame on ' + w); if (Math.abs(r.idL - fx) > 40) errs.push('the ID card is at ' + r.idL + ', the frame edge at ' + fx); if (Math.abs(w - fx - r.clR) > 40) errs.push('the clock card ends at ' + r.clR + ', the frame edge at ' + (w - fx)); if (r.mini && r.mini[2] > w - fx + 2) errs.push('the minimap is outside the frame'); if (r.over.length) errs.push(w + ': overlaps ' + r.over.join(', '));
      await a.evaluate(() => { window.__pc.S.cfg.hudEdge = true; window.__pc.applyCfg(); }); await a.waitForTimeout(600); const e = await look(a); console.log('screen edges: ' + JSON.stringify(e)); if (e.on || e.idL > 40 || e.clR < w - 40) errs.push('Screen edges did not move the HUD out'); await a.screenshot({ path: 'w_ultrawide_' + w + '_edges.png' }); }
    else if (r.on) errs.push('a frame on ' + w + 'x' + h);
    await a.close(); }
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0);
})();

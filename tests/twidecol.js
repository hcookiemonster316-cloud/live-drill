// covers academy/uiscale.js (the story column, desktop rec 176)
// at 1920x1080 and 3440x1440 the Cases panel, the radio log and the shift orders stack in one right-hand column under the
// minimap: nothing of theirs over the street's centre two-thirds, the column clear of the minimap and the status cards,
// the radio and zoom buttons left of it, scrolling on its own, and the camera shifted half a column. At 1600x900 (and
// after resizing down) the panels are back where they were.
const { chromium } = require('playwright'); const C = require('./_calls.js');
(async () => { const errs = [], b = await chromium.launch();
  const look = (a) => a.evaluate(() => { const r = (q) => { const e = document.querySelector(q); if (!e || !e.getClientRects().length) return null; const x = e.getBoundingClientRect(); return [x.left, x.top, x.right, x.bottom].map(Math.round); }; const ov = (A, B) => A && B && Math.min(A[2], B[2]) - Math.max(A[0], B[0]) > 2 && Math.min(A[3], B[3]) - Math.max(A[1], B[1]) > 2;
    const col = r('#hCol'), fx = document.body.classList.contains('hudFrame') ? (innerWidth - innerHeight * 16 / 9) / 2 : 0, fw = innerWidth - 2 * fx, mid = [fx + fw / 6, 0, fx + fw * 5 / 6, innerHeight] /* on an ultrawide the HUD's frame (desktop rec 177) is the screen it frames */, panels = ['#radio', '#orders', '#qTrack'].map((q) => [q, r(q), document.querySelector(q).parentNode.id]);
    return { on: document.body.classList.contains('wideCol'), cx: window.__pc.SIDEDLG.to, col, inCol: panels.filter((p) => p[2] === 'hCol').map((p) => p[0]), mid: panels.filter((p) => ov(p[1], mid)).map((p) => p[0]),
      hit: ['.mini', '#hExp', '.ptt', '.zoom'].concat([...document.querySelectorAll('.hTop > *')].map((e, i) => '.hTop > :nth-child(' + (i + 1) + ')')).filter((q) => ov(r(q), col)), scroll: col ? getComputedStyle(document.getElementById('hCol')).overflowY : '' }; });
  for (const [w, h, want] of [[1920, 1080, 1], [3440, 1440, 1], [1600, 900, 0]]) {
    const a = await (await b.newContext({ viewport: { width: w, height: h } })).newPage(); a.on('pageerror', (e) => errs.push(e.message));
    await C.boot(a, { cfg: { sound: false, callCine: false } }, '&seed=9&calm'); await a.waitForTimeout(800); const r = await look(a); console.log(w + 'x' + h + ': ' + JSON.stringify(r));
    if (!!r.on !== !!want) errs.push(w + ': column ' + (want ? 'missing' : 'shown')); if (want) { if (r.inCol.length !== 3) errs.push(w + ': panels not in the column: ' + r.inCol); if (r.mid.length) errs.push(w + ': over the centre: ' + r.mid); if (r.hit.length) errs.push(w + ': the column covers ' + r.hit); if (r.scroll !== 'auto') errs.push(w + ': the column does not scroll'); if (!(r.cx > 140 && r.cx <= 170)) errs.push(w + ': camera not shifted (' + r.cx + ')'); }
    else if (r.inCol.length) errs.push(w + ': panels in a column');
    await a.screenshot({ path: 'w_widecol_' + w + '.png' });
    if (w === 1920) { await a.setViewportSize({ width: 1440, height: 900 }); await a.waitForTimeout(600); const r2 = await look(a); console.log('resized to 1440: ' + JSON.stringify(r2)); if (r2.on || r2.inCol.length || r2.cx) errs.push('resizing down kept the column'); }
    await a.close(); }
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0);
})();

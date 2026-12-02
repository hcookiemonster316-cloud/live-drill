// night light layers (nightlayers.js): copying the dark and the glows only where a light reaches gives the same picture
// as stretching them over the whole screen, and costs less. Same layers, same backdrop, drawn both ways.
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage(); const errs = [];
  await a.goto('http://localhost:' + (process.env.PORT || 8765) + '/' + (process.env.ROOT_PATH || '') + 'academy/index.html?mock&skiptitle');
  const r = await a.evaluate(async () => { const { makeLightTiles } = await import('./nightlayers.js'); const W = 1280, H = 760, s = .5, out = {};
    const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
    const rad = (col) => { const c = mk(64, 64), x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return c; };
    const back = mk(W, H), bg = back.getContext('2d'); for (let i = 0; i < 500; i++) { bg.fillStyle = 'hsl(' + (i * 37) % 360 + ',45%,' + (30 + i % 40) + '%)'; bg.fillRect((i * 131) % W, (i * 71) % H, 70, 50); }
    let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (const lights of [6, 30, 80]) { const T = makeLightTiles(32); T.reset(W, H); const lc = mk(W * s, H * s), lx = lc.getContext('2d'), glc = mk(W * s, H * s), gx = glc.getContext('2d');
      const fill = 'rgba(10,14,38,.62)'; lx.fillStyle = fill; lx.fillRect(0, 0, lc.width, lc.height); lx.globalCompositeOperation = 'destination-out'; gx.globalCompositeOperation = 'lighter'; const R = rad('#000'), Y = rad('rgba(255,214,140,.5)');
      for (let i = 0; i < lights; i++) { const x = rnd() * lc.width, y = rnd() * lc.height, rr = 15 + rnd() * 45, k = .5 + rnd() * .4; lx.globalAlpha = k; lx.drawImage(R, x - rr, y - rr, rr * 2, rr * 2); T.mark(T.L, (x - rr) / s, (y - rr) / s, (x + rr) / s, (y + rr) / s); if (i % 2) { const gr = rr * .6; gx.drawImage(Y, x - gr, y - gr, gr * 2, gr * 2); T.mark(T.G, (x - gr) / s, (y - gr) / s, (x + gr) / s, (y + gr) / s); } }
      const draw = (full) => { const c = mk(W, H), g = c.getContext('2d'); g.drawImage(back, 0, 0); T.blit(g, lc, T.L, fill, full); g.globalCompositeOperation = 'lighter'; T.blit(g, glc, T.G, null, full); g.globalCompositeOperation = 'source-over'; return c; };
      const A = draw(true).getContext('2d').getImageData(0, 0, W, H).data, B = draw(false).getContext('2d').getImageData(0, 0, W, H).data; let diff = 0, max = 0; for (let i = 0; i < A.length; i += 4) { let d = 0; for (let k = 0; k < 3; k++) d = Math.max(d, Math.abs(A[i + k] - B[i + k])); if (d) diff++; if (d > max) max = d; }
      const time = (full) => { const c = mk(W, H), g = c.getContext('2d'); for (let i = 0; i < 3; i++) { T.blit(g, lc, T.L, fill, full); } g.getImageData(0, 0, 1, 1); const t0 = performance.now(); for (let i = 0; i < 20; i++) { g.drawImage(back, 0, 0); T.blit(g, lc, T.L, fill, full); g.globalCompositeOperation = 'lighter'; T.blit(g, glc, T.G, null, full); g.globalCompositeOperation = 'source-over'; } g.getImageData(0, 0, 1, 1); return (performance.now() - t0) / 20; };
      out[lights] = { lit: +T.share(T.L).toFixed(2), differ: +(100 * diff / (W * H)).toFixed(3), max, full: +time(true).toFixed(2), tiled: +time(false).toFixed(2) }; }
    // full-size layers (the path without the fused shader): lit rectangles copied 1:1, and the glow layer cleared only
    // where last frame drew, then drawn again with every light moved: both must match a clear-and-redraw exactly
    { const T = makeLightTiles(32); const lc = mk(W, H), lx = lc.getContext('2d'), glc = mk(W, H), gx = glc.getContext('2d'), Y = rad('rgba(255,214,140,.5)'), R = rad('#000'), fill = 'rgba(10,14,38,.62)';
      const paint = (shift, clearAll, prev) => { T.reset(W, H); lx.globalCompositeOperation = 'copy'; lx.fillStyle = fill; lx.fillRect(0, 0, W, H); lx.globalCompositeOperation = 'destination-out'; gx.globalCompositeOperation = 'source-over'; if (clearAll) gx.clearRect(0, 0, W, H); else T.clearDrawn(gx, T.G, prev); gx.globalCompositeOperation = 'lighter';
        let sd = 11; const rr = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; }; for (let i = 0; i < 25; i++) { const x = rr() * W + shift, y = rr() * H, r = 30 + rr() * 90; lx.drawImage(R, x - r, y - r, r * 2, r * 2); T.mark(T.L, x - r, y - r, x + r, y + r); gx.drawImage(Y, x - r * .5, y - r * .5, r, r); T.mark(T.G, x - r * .5, y - r * .5, x + r * .5, y + r * .5); }
        const c = mk(W, H), g = c.getContext('2d'); g.drawImage(back, 0, 0); T.blit(g, lc, T.L, fill, false); g.globalCompositeOperation = 'lighter'; T.blit(g, glc, T.G, null, false); const p = new Uint8Array(T.G); p.w = W; return [c, p]; };
      const [, p0] = paint(0, true, null); const [A] = paint(37, false, p0);
      const [B0] = (() => { gx.clearRect(0, 0, W, H); return paint(37, true, null); })();
      const a1 = A.getContext('2d').getImageData(0, 0, W, H).data, b1 = B0.getContext('2d').getImageData(0, 0, W, H).data; let diff = 0; for (let i = 0; i < a1.length; i++) if (a1[i] !== b1[i]) diff++; out.fullsize = { differ: diff }; }
    return out; });
  if (r.fullsize) { console.log('full-size layers, moved lights, partial clear: ' + r.fullsize.differ + ' values differ'); if (r.fullsize.differ) errs.push('full-size layers: the partial clear or 1:1 copies changed the picture'); delete r.fullsize; }
  for (const [k, v] of Object.entries(r)) { console.log(k + ' lights: ' + JSON.stringify(v)); if (v.max > 1) errs.push(k + ' lights: the picture changed (max ' + v.max + '/255)'); if (v.differ > 60) errs.push(k + ' lights: too many pixels off by one'); }
  console.log(errs.length ? errs : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();

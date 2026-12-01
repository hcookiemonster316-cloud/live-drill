// Night light layers, copied only where a light reaches (speed pass, 2026-12-01).
// Loop: none directly; it is how the frame lays down the dark and the glows. Reads the light marks game.js makes while
// it cuts the light holes and stamps the glows; feeds the frame and the Speed readout's passes.
//
// The dark and the glows are drawn on half-size layers, and stretching a layer over the whole screen is the dearest
// copy in the frame (about fifteen times a 1:1 copy where the browser draws without the graphics chip). Most of the dark
// is one flat color and most of the glow layer is empty. So the screen is cut into tiles: a tile a light reaches gets
// the stretched layer, clipped to those tiles (the very pixels stretching it everywhere would give), a dark tile gets
// one flat fill, an empty glow tile gets nothing. A mark runs 4 px past its light (two layer pixels, more than the
// stretch ever blends), so every edge between a lit tile and a plain one is plain on both sides.
export function makeLightTiles(T) {
  const o = { L: null, G: null, c: 0, r: 0 };
  o.reset = (w, h) => { o.c = Math.ceil(w / T); o.r = Math.ceil(h / T); const n = o.c * o.r; if (!o.L || o.L.length !== n) { o.L = new Uint8Array(n); o.G = new Uint8Array(n); } else { o.L.fill(0); o.G.fill(0); } };
  o.mark = (M, x0, y0, x1, y1) => { const c0 = Math.max(0, Math.floor((x0 - 4) / T)), c1 = Math.min(o.c - 1, Math.floor((x1 + 4) / T)), r0 = Math.max(0, Math.floor((y0 - 4) / T)), r1 = Math.min(o.r - 1, Math.floor((y1 + 4) / T)); for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) M[r * o.c + c] = 1; };
  // the tiles that are (or aren't) lit, as runs along each row: a handful of rectangles, not one per tile
  const runs = (g, M, lit) => { g.beginPath(); for (let r = 0; r < o.r; r++) { let c = 0; while (c < o.c) { if (!M[r * o.c + c] !== !lit) { c++; continue; } let e = c; while (e + 1 < o.c && !M[r * o.c + e + 1] === !lit) e++; g.rect(c * T, r * T, (e - c + 1) * T, T); c = e + 1; } } };
  // lay layer L over the screen (g at identity, its blend already set); fill: the layer's flat color where no light reached
  o.blit = (g, L, M, fill, full) => { const W = g.canvas.width, H = g.canvas.height; let n = 0; for (let i = 0; i < M.length; i++) n += M[i];
    if (full || n > M.length * .7) { g.drawImage(L, 0, 0, W, H); return; } // lights nearly everywhere: one stretch beats the bookkeeping
    if (n) { g.save(); runs(g, M, true); g.clip(); g.drawImage(L, 0, 0, W, H); g.restore(); }
    if (fill && n < M.length) { g.fillStyle = fill; runs(g, M, false); g.fill(); } };
  o.share = (M) => { let n = 0; for (let i = 0; i < M.length; i++) n += M[i]; return M.length ? n / M.length : 0; };
  return o;
}

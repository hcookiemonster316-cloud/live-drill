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
  // the tiles that are (or aren't) lit, as rectangles: runs along each row, and a run the row below repeats exactly
  // grows down instead of starting another (pass 6, 2026-12-02: about a quarter as many copies)
  const rects = (M, lit) => { const out = [], open = new Map(); for (let r = 0; r < o.r; r++) { const seen = new Set(); let c = 0; while (c < o.c) { if (!M[r * o.c + c] !== !lit) { c++; continue; } let e = c; while (e + 1 < o.c && !M[r * o.c + e + 1] === !lit) e++; const k = c * 4096 + e, R = open.get(k); if (R && R[1] + R[3] === r) R[3]++; else { const n = [c, r, e - c + 1, 1]; out.push(n); open.set(k, n); } seen.add(k); c = e + 1; } for (const k of open.keys()) if (!seen.has(k)) open.delete(k); } return out; };
  const runs = (g, M, lit) => { g.beginPath(); rects(M, lit).forEach(([c, r, w, h]) => g.rect(c * T, r * T, w * T, h * T)); };
  // lay layer L over the screen (g at identity, its blend already set); fill: the layer's flat color where no light reached
  o.blit = (g, L, M, fill, full) => { const W = g.canvas.width, H = g.canvas.height; let n = 0; for (let i = 0; i < M.length; i++) n += M[i];
    if (full || n > M.length * .7) { g.drawImage(L, 0, 0, W, H); return W * H; } // lights nearly everywhere: one stretch beats the bookkeeping
    if (n && L.width === W && L.height === H) { // a full-size layer: the lit runs go down as plain 1:1 copies, nothing to blend across an edge
      rects(M, true).forEach(([c, r, cw, rh]) => { const x = c * T, y = r * T, w = Math.min(W, (c + cw) * T) - x, h = Math.min(H, (r + rh) * T) - y; if (w > 0 && h > 0) g.drawImage(L, x, y, w, h, x, y, w, h); }); }
    else if (n) { g.save(); runs(g, M, true); g.clip(); g.drawImage(L, 0, 0, W, H); g.restore(); }
    if (fill && n < M.length) { g.fillStyle = fill; runs(g, M, false); g.fill(); } return Math.min(W * H, n * T * T); }; // returns the pixels copied, for the Speed readout (F2)
  // clear a layer where the last frame drew on it (its lit tiles) instead of all of it (pass 7): what's drawn always
  // lands inside its marks. prev keeps last frame's marks; the first frame, or a new size, clears it all
  o.clearDrawn = (g, M, prev) => { const W = g.canvas.width, H = g.canvas.height; if (!prev || prev.length !== M.length || prev.w !== W) { g.clearRect(0, 0, W, H); return; } rects(prev, true).forEach(([c, r, cw, rh]) => g.clearRect(c * T, r * T, cw * T, rh * T)); };
  o.share = (M) => { let n = 0; for (let i = 0; i < M.length; i++) n += M[i]; return M.length ? n / M.length : 0; };
  return o;
}

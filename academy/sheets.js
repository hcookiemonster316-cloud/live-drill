// Wrap-around light sheets and string-pulled walker paths (smoothness recs 141 and 270), kept out of game.js.
// Loop: drive the city (the night street's lights, the walkers crossing it). Reads the game's light cutters and
// walkability tests passed in; feeds the night layers (game.js renderBody) and the walkers' A* paths.
export const torPieces = (a, b, n) => { const out = []; let x = a; while (x < b) { const e = Math.floor(x / n) * n, x1 = Math.min(b, e + n); out.push([x, x1, e]); x = x1; } return out; };
export function torEach(S, X0, Y0, X1, Y1, fn) { const g = S.g; for (const [x0, x1, ex] of torPieces(X0, X1, S.c.width)) for (const [y0, y1, ey] of torPieces(Y0, Y1, S.c.height)) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.beginPath(); g.rect(x0 - ex, y0 - ey, x1 - x0, y1 - y0); g.clip(); fn(g, -ex, -ey, x0 - ex, y0 - ey, x1 - x0, y1 - y0); g.restore(); } }
// the view's part of a sheet copied to g at (0, 0): up to four pieces; with 'copy' only the first piece may clear the rest
export function torCopy(g, S, vx, vy, W0, H0, op) { let first = true; for (const [x0, x1, ex] of torPieces(vx, vx + W0, S.c.width)) for (const [y0, y1, ey] of torPieces(vy, vy + H0, S.c.height)) { g.globalCompositeOperation = first || op !== 'copy' ? op : 'source-over'; first = false; g.drawImage(S.c, x0 - ex, y0 - ey, x1 - x0, y1 - y0, x0 - vx, y0 - vy, x1 - x0, y1 - y0); } }
// make or slide a sheet: paint(X0, Y0, X1, Y1) clears and lights one logical region (under its clip)
export function torSheet(S, sig, W0, H0, vx, vy, mk, paint) { const mw = Math.round(W0 * mk), mh = Math.round(H0 * mk), SW = W0 + mw * 2, SH = H0 + mh * 2;
  if (!S || S.sig !== sig || S.W0 !== W0 || S.H0 !== H0 || S.c.width !== SW || S.c.height !== SH) { const c = S && S.c.width === SW && S.c.height === SH ? S.c : document.createElement('canvas'); if (c.width !== SW || c.height !== SH) { c.width = SW; c.height = SH; }
    S = { c, g: c.getContext('2d'), bx: vx - mw, by: vy - mh, sig, W0, H0, gen: (S ? S.gen : 0) + 1, slid: 0 }; paint(S, S.bx, S.by, S.bx + SW, S.by + SH); return S; }
  if (vx >= S.bx && vy >= S.by && vx + W0 <= S.bx + SW && vy + H0 <= S.by + SH) return S;
  const nx = vx - mw, ny = vy - mh, ox = S.bx, oy = S.by; S.bx = nx; S.by = ny; S.slid++;
  if (Math.abs(nx - ox) >= SW || Math.abs(ny - oy) >= SH) { S.gen++; paint(S, nx, ny, nx + SW, ny + SH); return S; } // jumped: all of it
  if (nx < ox) paint(S, nx, ny, ox, ny + SH); else if (nx > ox) paint(S, ox + SW, ny, nx + SW, ny + SH);
  const ix0 = Math.max(nx, ox), ix1 = Math.min(nx + SW, ox + SW); if (ix1 > ix0) { if (ny < oy) paint(S, ix0, ny, ix1, oy); else if (ny > oy) paint(S, ix0, oy + SH, ix1, ny + SH); }
  return S; }

export function losClear(x0, y0, x1, y1, pass) { const d = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.ceil(d * 5)); for (let i = 1; i < n; i++) { const t = i / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t; if (!pass(Math.floor(x - .3), Math.floor(y - .3)) || !pass(Math.floor(x + .3), Math.floor(y - .3)) || !pass(Math.floor(x - .3), Math.floor(y + .3)) || !pass(Math.floor(x + .3), Math.floor(y + .3))) return false; } return true; }
export function pullPath(x0, y0, p, pass) { if (p.length < 3) return p; const out = []; let ax = x0, ay = y0, i = 0; while (i < p.length) { let j = i; while (j + 1 < p.length && j - i < 24 && losClear(ax, ay, p[j + 1][0], p[j + 1][1], pass)) j++; out.push(p[j]); ax = p[j][0]; ay = p[j][1]; i = j + 1; } return out; }

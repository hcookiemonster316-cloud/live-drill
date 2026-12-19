// rec 219: the minimap at the screen's density. Its backing is its CSS size times the device pixel ratio (it was a fixed
// 240 shrunk or stretched by the browser); drawMini in game.js still draws in the old 240-unit space under one scale.
// The map and its fog are turned and scaled once into their own canvases here (tiles filled as shapes at that scale,
// smooth edges; the explored tiles cut out of the fog as one shape, so no seams) and each draw copies them on whole
// device pixels, so roads hold still as you drive: they were resampled at a new sub-pixel phase every draw and shimmered
// (tests/tminimap.js: 47-84% of map edges changed after a small move before, under 1% after). game.js keeps m.base,
// the flat 240 map the squad room, perimeter and after-action screens read.
export function installMinimap(H) {
  const R = { base: null, fog: null }, ids = new WeakMap(); let id = 0;
  const next = () => ++id;
  // one turned layer: k device pixels per minimap unit, rotated 45 degrees; (ox, oy) is where unit (0, 0) lands
  function rot(src, key, k, paint) { let L = R[src]; if (L && L.key === key) return L; const h2 = 240 * k / Math.SQRT2, ox = Math.ceil(h2) + 1, c = L && L.c || document.createElement('canvas'); c.width = ox * 2; c.height = Math.ceil(h2 * 2) + 2; const g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height); g.setTransform(k * Math.SQRT1_2, k * Math.SQRT1_2, -k * Math.SQRT1_2, k * Math.SQRT1_2, ox, 1); paint(g); g.setTransform(1, 0, 0, 1, 0, 0); return (R[src] = { key, c, ox, oy: 1 }); }
  // the district (or room) map, painted when the world or the scale changes
  function base(W, k, N, T) { const s = 240 / N, wid = ids.get(W) || (ids.set(W, next()), id);
    return rot('base', wid + '|' + k, k, (g) => { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const v = W.at(x, y); if (!v) continue; g.fillStyle = v === T.ROAD ? '#515866' : v === T.BLDG ? '#9aa3b0' : v === T.WATER ? '#2d6c97' : v === T.GRASS ? '#3f6b2f' : v === T.LOT ? '#3a3f47' : '#7a756b'; g.fillRect(x * s, y * s, s + .5, s + .5); } }); }
  // the fog of the unexplored: fc is game.js's flat fog (its v changes whenever a tile is revealed); explored() gives the
  // live tiles (a 0/1 array) or the saved string. While you explore, the turned fog follows at most twice a second.
  function fog(fc, k, N, explored) { const L = R.fog; if (L && L.key.split('|')[1] === String(k) && L.did === fc.did && performance.now() - L.t < 500) return L;
    const s = 240 / N, out = rot('fog', fc.v + '|' + k, k, (g) => { g.fillStyle = 'rgba(6,10,20,.84)'; g.fillRect(0, 0, 240, 240); const e = explored(), str = typeof e === 'string'; g.globalCompositeOperation = 'destination-out'; g.beginPath(); for (let i = 0; i < N * N; i++) if (str ? e[i] === '1' : e[i]) g.rect((i % N) * s, Math.floor(i / N) * s, s + .6, s + .6); g.fill(); g.globalCompositeOperation = 'source-over'; }); /* + .6: the same reach as the flat fog's cuts */
    if (out !== L) { out.t = performance.now(); out.did = fc.did; } return out; }
  return { base, fog, next };
}

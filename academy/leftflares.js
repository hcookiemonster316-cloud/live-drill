// pass 61 (2026-12-02): a left flare's glow is one stamp made once (three new gradients per flare per frame before)
let LFS = null; function lfSpr() { if (LFS) return LFS; const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,80,60,.75)'); gr.addColorStop(1, 'rgba(255,80,60,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return (LFS = c); }
// Things other cadets left (interaction rec 56, Death Stranding's shared structures). When you set a good flare line at
// a crash, the flares stay burning on that stretch of road, for you and for every other cadet in the district: their
// game reads yours, yours reads theirs. Drive up on someone's flares and you see them burning on the road, a note says
// who lit them, and slowing through them counts (a small award: you read the scene someone else set up). Alone, your
// classmates leave a line now and then, so the road always has someone else's work on it.
// Loop: drive the city -> the city remembers. Reads the crash call's flares (flares.js) and the other cadets in the
// district; feeds the city log and your driving (slow through the hazard). Cheap: one read per district visit and every
// five minutes; drawing is a handful of glows, only for flares on screen.
const CLASS = ['Pike', 'Navarro', 'Mbeki', 'Tremblay'];
const LIFE_MS = 3 * 3600e3;
export function installLeftFlares(H) {
  const S = H.S; let list = [], t = 2, readT = 0; const seenK = new Set();
  const key = (x, y) => Math.round(x) + '_' + Math.round(y);
  // you lit them: keep them, and tell the district
  function leave(x, y, where) { const W = H.W(); if (!W) return; const f = { x, y, did: W.did, c: S.cs, t: Date.now(), mine: 1, where: where || '' }; list = list.filter((o) => !(o.mine && key(o.x, o.y) === key(x, y))).concat([f]);
    S.myFlares = (S.myFlares || []).filter((o) => Date.now() - o.t < LIFE_MS).concat([f]).slice(-6); H.saveS();
    const n = H.net(); if (n) { try { n.gset('mmo/fl/' + W.did + '/' + key(x, y), { c: S.cs, x: Math.round(x), y: Math.round(y), w: where || '', t: n.TS }); } catch (e) {} } }
  async function read() { const W = H.W(); if (!W) return; const did = W.did, now = Date.now(); let got = [];
    const n = H.net(); if (n) { try { const v = await n.gget('mmo/fl/' + did); if (v) got = Object.values(v).filter((o) => o && o.c !== S.cs && now - (o.t || 0) < LIFE_MS).map((o) => ({ x: o.x + .5, y: o.y + .5, did, c: o.c, t: o.t, where: o.w || '' })); } catch (e) {} }
    if (!got.length && H.mockOff && !H.mockOff()) { /* offline: a classmate set a line on one stretch this shift */ const sh = H.shiftNo(), h = (sh * 31 + did * 17) % 10; if (h < 6) { const r = H.roadNear((sh * 7 + did * 13) % 1000 / 1000); if (r) got = [{ x: r[0] + .5, y: r[1] + .5, did, c: CLASS[(sh + did) % 4], t: now - 40 * 60e3, where: r[2] || '', echo: 1 }]; } }
    list = (S.myFlares || []).filter((o) => o.did === did && now - o.t < LIFE_MS).concat(got.filter((o) => !seenK.has(o.c + key(o.x, o.y)))); }
  // driving up on someone else's flares: a note, and slowing through them counts
  let lastDid = -1; function tick(dt) { { const W = H.W(); if (W && W.did !== lastDid) { lastDid = W.did; readT = 0; } } t -= dt; readT -= dt; if (readT <= 0) { readT = 300; read(); } if (t > 0) return; t = .5; const P = H.P(); if (!P || H.inside()) return;
    for (const f of list) { if (f.mine) continue; const d = Math.hypot(f.x - P.x, f.y - P.y); if (!f.seen && d < 7) { f.seen = 1; seenK.add(f.c + key(f.x, f.y)); const mins = Math.max(1, Math.round((Date.now() - f.t) / 60000)); H.toast('🔥 Flares on the road, lit by ' + f.c + (mins < 90 ? ' ' + mins + ' min ago' : ' earlier') + '. Ease off.'); f.watch = 6; } else if (f.seen && f.watch > 0 && d < 3) { f.watch = 0; if (P.inCar && (P.vel || 0) < 2.2) { H.award(5, 'slowed for ' + f.c + '’s flares'); H.stat('flaresHonored'); } } }
  }
  // what to draw: three flares in a short line toward oncoming traffic, each a flickering red glow
  function drawEach(fn) { for (const f of list) fn(f); }
  function draw(ctx, sx, sy, now, f) { for (let i = 0; i < 3; i++) { const fl = .75 + .25 * Math.sin(now / 70 + i * 2.1 + f.x), x = sx - 14 + i * 14, y = sy - 4 + i * 4, r = 16 * fl; ctx.drawImage(lfSpr(), x - r, y - r, r * 2, r * 2); /* pass 61: one stamp, sized by the flicker */ ctx.fillStyle = '#fecaca'; ctx.fillRect(x - 1.5, y - 3, 3, 5); } }
  return { leave, read, tick, drawEach, draw, get list() { return list; } };
}

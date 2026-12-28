// Shown on the street (satisfaction list, show-don't-tell 56, 64, 67): what a call left behind stays where it happened.
//  67  A call's aftermath stays for a day (this shift and the next) at the spot: yellow tape on two posts around a crime
//      scene (a burglary, robbery, assault, shots, a stolen car), skid marks and glass after a crash, flowers and two
//      candles after a death. Walk past and the place says what happened there without a word.
//  56  A neighbor dispute you settled well (noise, a fence, a property line, a parking fight) shows the deal kept: on the
//      next three shifts the fence between them has new pale pickets, a shared grill smokes in the yard, and the two of
//      them stand at it. Walk up and one of them says so (once).
//  64  The Gazette's latest story about your work is read on a bench: once a shift, someone sits on a bench near you with
//      the paper open. Walk up and they read you the headline (it's yours).
// Loop: the city remembers (what you did is still there) -> drive the city. Reads the weave's call event (title, spot,
// how it ended) and the Gazette's recent stories (S.gzB, city28-32); feeds the street (drawn through game.js's lazy draw
// list self.__pcDL and shown.js's people and stage), the stats How to Play counts (markSeen, grillSeen, paperRead).
// Cheap: everything is a handful of vector strokes drawn only when on screen; the lists are capped (6 aftermaths, 4
// grills); one check a second.
// Save key: S.j21 = { af: [{ k, x, y, did, sh }], gr: [{ x, y, did, sh, said }], gz: { '<headline>': shift } }.
import { iso } from './world.js';
const pc = () => globalThis.__pc || {};
const KIND = [['flowers', /fatal|death|died|memorial|overdose|drown|body found/i], ['tape', /burglar|break-?in|robbery|robbed|assault|shots|stab|weapon|gun|stolen|carjack|vandal|home invasion/i], ['skid', /crash|collision|fender|hit.and.run|wreck|rollover|into a pole|t-bone/i]];
const FEUD = /neighbou?r|fence|feud|property line|barking|noise|parking dispute|dispute over|yard/i;
const GRILL = ['Burgers at six. Both yards, one grill.', 'He fixed the fence. I bought the charcoal. That\'s the deal.', 'Saturday cookout. You\'re invited, Officer. Really.'];
const BLOOM = ['#ef4444', '#fde68a', '#f9a8d4', '#ffffff', '#c084fc'];

export function installMarks(H, SH) {
  const S = H.S, J = () => (S.j21 = S.j21 || { af: [], gr: [], gz: {} }), save = () => H.saveS && H.saveS();
  const sh = () => (pc().MEM ? pc().MEM.shiftNo : 0), did = () => (pc().W || {}).did, hour = () => (pc().hourNow ? pc().hourNow() : 12);
  const good = (c, res) => (c.ended ? c.ended.good !== false : !((res && res.choices) || []).some((o) => o && (o.bad || o.trust < 0)));
  function onCall(c, res) { if (!c || c.ops || c.x == null || c.y == null) return; const t = (c.title || '') + ' ' + (c.desc || ''), Z = J(), d = c.did != null ? c.did : did();
    const k = KIND.find((x) => x[1].test(t)); if (k) { Z.af = Z.af.filter((a) => Math.hypot(a.x - c.x, a.y - c.y) > 1.5); Z.af.push({ k: k[0], x: c.x, y: c.y, did: d, sh: sh() }); while (Z.af.length > 6) Z.af.shift(); save(); }
    if (FEUD.test(t) && good(c, res)) { Z.gr = Z.gr.filter((g) => Math.hypot(g.x - c.x, g.y - c.y) > 3); Z.gr.push({ x: c.x, y: c.y, did: d, sh: sh(), said: 0 }); while (Z.gr.length > 4) Z.gr.shift(); save(); } }
  { const w = pc().WV && pc().WV(); if (w && w.on) w.on('call', (c, res) => { try { onCall(c, res); } catch (e) {} }); }

  // ---------- drawing, from scratch (vector strokes, a few per mark) ----------
  const night = () => { const h = hour(); return h >= 19 || h < 6; };
  function tape(ctx, x, y, now) { const C = [[x - 1.1, y], [x, y - 1.1], [x + 1.1, y], [x, y + 1.1]].map(([a, b]) => iso(a, b)); ctx.save(); ctx.lineCap = 'round';
    for (const [sx, sy] of C) { ctx.fillStyle = '#1f2937'; ctx.fillRect(sx - 1, sy - 10, 2, 10); ctx.fillStyle = '#f97316'; ctx.fillRect(sx - 1.5, sy - 11, 3, 2); } /* posts with an orange cap */
    for (let i = 0; i < 4; i++) { const [ax, ay] = C[i], [bx, by] = C[(i + 1) % 4], sag = 2 + Math.sin(now / 420 + i) * .8; ctx.strokeStyle = '#facc15'; ctx.lineWidth = 2; ctx.setLineDash([]); ctx.beginPath(); ctx.moveTo(ax, ay - 9); ctx.quadraticCurveTo((ax + bx) / 2, (ay + by) / 2 - 9 + sag, bx, by - 9); ctx.stroke();
      ctx.strokeStyle = '#111827'; ctx.lineWidth = 1; ctx.setLineDash([2, 4]); ctx.stroke(); }
    ctx.restore(); }
  function flowers(ctx, x, y, now) { const [sx, sy] = iso(x, y); ctx.save();
    if (night()) { const g = ctx.createRadialGradient(sx, sy - 4, 1, sx, sy - 4, 18); g.addColorStop(0, 'rgba(253,186,116,.35)'); g.addColorStop(1, 'rgba(253,186,116,0)'); ctx.fillStyle = g; ctx.fillRect(sx - 18, sy - 22, 36, 36); } /* candlelight: the one light */
    for (let i = 0; i < 6; i++) { const ox = (i - 2.5) * 3.2, oy = (i % 2) * 2; ctx.strokeStyle = '#15803d'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(sx + ox, sy + oy); ctx.lineTo(sx + ox * .7, sy + oy - 6); ctx.stroke(); ctx.fillStyle = BLOOM[i % BLOOM.length]; ctx.beginPath(); ctx.arc(sx + ox * .7, sy + oy - 7, 1.8, 0, 6.3); ctx.fill(); }
    for (const ox of [-9, 9]) { ctx.fillStyle = '#f8fafc'; ctx.fillRect(sx + ox - 1.2, sy - 5, 2.4, 5); const fl = 1 + Math.sin(now / 90 + ox) * .25; ctx.fillStyle = '#fb923c'; ctx.beginPath(); ctx.ellipse(sx + ox, sy - 6.6, 1 * fl, 1.8 * fl, 0, 0, 6.3); ctx.fill(); }
    ctx.restore(); }
  function skid(ctx, x, y) { ctx.save(); ctx.strokeStyle = 'rgba(17,17,17,.5)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round'; for (const o of [-.25, .25]) { const a = iso(x - 2.4, y + o), b = iso(x - 1, y + o + .4), c2 = iso(x + .2, y + o + .1); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(b[0], b[1], c2[0], c2[1]); ctx.stroke(); }
    const [sx, sy] = iso(x + .4, y + .2); ctx.fillStyle = 'rgba(186,230,253,.85)'; for (let i = 0; i < 7; i++) ctx.fillRect(sx + ((i * 37) % 13) - 6, sy + ((i * 23) % 7) - 3, 1.5, 1.2); ctx.fillStyle = 'rgba(30,27,24,.35)'; ctx.beginPath(); ctx.ellipse(sx - 4, sy + 2, 5, 2, 0, 0, 6.3); ctx.fill(); ctx.restore(); }
  function grill(ctx, gx, gy, now) { const [sx, sy] = iso(gx, gy); ctx.save(); const K = innerWidth < 600 ? 2.5 : 1.8; ctx.translate(sx, sy); ctx.scale(K, K); ctx.translate(-sx, -sy); /* person-sized: reads beside the two of them */ ctx.fillStyle = '#111827'; for (const ox of [-3, 3, 0]) ctx.fillRect(sx + ox - .5, sy - 6, 1, 6 + (ox === 0 ? 1 : 0));
    ctx.beginPath(); ctx.ellipse(sx, sy - 7, 5, 3.4, 0, 0, Math.PI); ctx.fill(); ctx.fillStyle = '#1f2937'; ctx.beginPath(); ctx.ellipse(sx, sy - 8.4, 5, 2, 0, 0, 6.3); ctx.fill(); if (night()) { ctx.fillStyle = 'rgba(248,113,113,.55)'; ctx.beginPath(); ctx.ellipse(sx, sy - 8.4, 3.6, 1.2, 0, 0, 6.3); ctx.fill(); }
    for (let i = 0; i < 3; i++) { const p = ((now / 1600) + i / 3) % 1; ctx.fillStyle = 'rgba(226,232,240,' + (.45 * (1 - p)).toFixed(2) + ')'; ctx.beginPath(); ctx.arc(sx + Math.sin(p * 5 + i) * 2.5, sy - 11 - p * 16, 1.8 + p * 3, 0, 6.3); ctx.fill(); } ctx.restore(); }
  function fence(ctx, fx, fy) { ctx.save(); { const K = innerWidth < 600 ? 1.5 : 1, [cx, cy] = iso(fx, fy); ctx.translate(cx, cy); ctx.scale(K, K); ctx.translate(-cx, -cy); } /* a phone sees the street smaller: the new wood is drawn bigger so it reads */ const a = iso(fx, fy - 1.6), b = iso(fx, fy + 1.6); ctx.strokeStyle = '#d6c08f'; ctx.lineWidth = 1.8; for (const h of [5, 11]) { ctx.beginPath(); ctx.moveTo(a[0], a[1] - h); ctx.lineTo(b[0], b[1] - h); ctx.stroke(); }
    for (let i = 0; i <= 8; i++) { const t = i / 8, px = a[0] + (b[0] - a[0]) * t, py = a[1] + (b[1] - a[1]) * t; ctx.fillStyle = '#f5e6c4'; ctx.beginPath(); ctx.moveTo(px - 1.4, py); ctx.lineTo(px - 1.4, py - 14); ctx.lineTo(px, py - 16); ctx.lineTo(px + 1.4, py - 14); ctx.lineTo(px + 1.4, py); ctx.fill(); ctx.fillStyle = 'rgba(120,90,50,.35)'; ctx.fillRect(px + .6, py - 14, .8, 14); } /* new wood, a line of shade on each picket */ ctx.restore(); }
  function paper(ctx, e) { const [sx, sy] = iso(e.x, e.y); ctx.save(); const y0 = sy - 19, f = e.face || 1; ctx.fillStyle = '#f8fafc'; ctx.fillRect(sx - 6 + f * 2, y0, 12, 8); ctx.fillStyle = '#111827'; ctx.fillRect(sx - 5 + f * 2, y0 + 1, 10, 1.6); ctx.fillStyle = '#94a3b8'; for (let i = 0; i < 3; i++) ctx.fillRect(sx - 5 + f * 2, y0 + 3.6 + i * 1.4, i === 2 ? 6 : 10, .7); ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = .6; ctx.beginPath(); ctx.moveTo(sx + f * 2, y0); ctx.lineTo(sx + f * 2, y0 + 8); ctx.stroke(); ctx.restore(); }
  const live = () => { const n = sh(), d = did(), Z = J(); return { af: Z.af.filter((a) => a.did === d && n - a.sh <= 1), gr: Z.gr.filter((g) => g.did === d && n > g.sh && n - g.sh <= 3) }; };
  let cache = null, cacheT = 0;
  function draw(list, vis, ctx, now) { if (pc().inside || (pc().W || {}).inside) return; if (!cache || now - cacheT > 1000) { cache = live(); cacheT = now; }
    for (const a of cache.af) { const [sx, sy] = iso(a.x, a.y); if (!vis(sx, sy)) continue; list.push({ d: a.x + a.y + (a.k === 'skid' ? -2 : a.k === 'tape' ? 1.2 : .2), f: () => (a.k === 'tape' ? tape(ctx, a.x, a.y, now) : a.k === 'flowers' ? flowers(ctx, a.x, a.y, now) : skid(ctx, a.x, a.y)) }); }
    for (const g of cache.gr) { const gs = g.spot || (g.spot = spotNear(g.x, g.y)); if (!gs) continue; const [sx, sy] = iso(gs[0], gs[1]); if (!vis(sx, sy)) continue; list.push({ d: gs[0] + gs[1] + .3, f: () => grill(ctx, gs[0], gs[1], now) }, { d: gs[0] + gs[1] + 1.4, f: () => fence(ctx, gs[0] + 1.4, gs[1]) }); }
    for (const R of readers) { const e = R.e; if (!e) continue; const [sx, sy] = iso(e.x, e.y); if (vis(sx, sy)) list.push({ d: e.x + e.y + .06, f: () => paper(ctx, e) }); } }
  (self.__pcDL = self.__pcDL || []).push(draw);
  // a yard spot beside the address: a walk tile a step or two from it
  function spotNear(x, y) { const W = pc().W; if (!W || !W.walk) return null; let best = null, bs = -1e9; for (const t of W.walk) { const d = Math.hypot(t[0] + .5 - x, t[1] + .5 - y); if (d < 1 || d > 3.2) continue; const sc = (t[0] + t[1] - x - y) * .8 - d; if (sc > bs) { bs = sc; best = [t[0] + .5, t[1] + .5]; } } return best; } /* on the camera's side of the address, so the house is never drawn over the grill */

  // ---------- the people: two neighbors at the grill, a reader on a bench ----------
  const people = []; const readers = [];
  function drop(L) { const i = people.indexOf(L); if (i >= 0) people.splice(i, 1); const r = readers.indexOf(L); if (r >= 0) readers.splice(r, 1); if (H.unspawn) try { H.unspawn(L.e); } catch (e) {} }
  const hs = (s) => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
  const SK = ['#f1c27d', '#e0ac69', '#c68642', '#8d5524', '#ffdbac', '#a56b46'], SHI = ['#2563eb', '#16a34a', '#dc2626', '#7c3aed', '#0891b2', '#ea580c'];
  const look = (seed) => { const h = hs(seed); return { skin: SK[h % 6], shirt: SHI[(h >> 4) % 6], pants: ['#1e293b', '#3b4a5c', '#5d4037'][(h >> 8) % 3], face: -1 }; };
  function grillTick(me) { const c = cache || live(); for (const g of c.gr) { const gs = g.spot || (g.spot = spotNear(g.x, g.y)); if (!gs) continue; const near = Math.hypot(gs[0] - me.x, gs[1] - me.y); let L = people.find((p) => p.g === g);
      if (!L && near < 16 && H.spawn) { const e1 = H.spawn(gs[0] - .7, gs[1] + .4, Object.assign(look(g.x + ':' + g.y), { face: 1 })), e2 = H.spawn(gs[0] + .5, gs[1] - .6, Object.assign(look(g.y + ':' + g.x), { face: -1 })); L = { e: e1, e2, g }; people.push(L); }
      if (L && near > 22) { people.splice(people.indexOf(L), 1); try { H.unspawn(L.e); H.unspawn(L.e2); } catch (e) {} continue; }
      if (L && !g.said && near < 4 && SH && SH.quiet() && !SH.stage()) { g.said = sh(); save(); SH.say(L.e, GRILL[hs(g.x + ',' + g.y) % GRILL.length]); L.e2.wave = true; setTimeout(() => { L.e2.wave = false; }, 1600); if (H.stat) H.stat('grillSeen'); if (H.buzz) H.buzz('tap'); } } }
  let paperAt = -1;
  function paperTick(me) { const Z = J(), n = sh(), G = S.gzB || [], hl = G.length ? G[G.length - 1] : null; let R = readers[0];
    if (R) { const e = R.e, d = Math.hypot(e.x - me.x, e.y - me.y); if (d > 26 || performance.now() - R.t0 > 90000) { drop(R); return; } if (!R.said && d < 3.2 && SH && SH.quiet() && !SH.stage()) { R.said = 1; Z.gz[R.hl] = n; save(); SH.say(e, '"' + R.hl + '." That\'s you, isn\'t it? Says so right here.'); if (H.stat) H.stat('paperRead'); if (H.buzz) H.buzz('tap'); setTimeout(() => drop(R), 9000); } return; }
    if (!hl || paperAt === n || Z.gz[hl[0]] != null || !SH || !SH.quiet()) return; const W = pc().W; if (!W || !W.props) return;
    const b = W.props.filter((p) => p.t === 'bench' && Math.hypot(p.x - me.x, p.y - me.y) > 5 && Math.hypot(p.x - me.x, p.y - me.y) < 14).sort((a, c) => Math.hypot(a.x - me.x, a.y - me.y) - Math.hypot(c.x - me.x, c.y - me.y))[0]; if (!b) return; paperAt = n;
    SH.beat(() => { if (readers.length || !H.spawn) return; const e = H.spawn(b.x + .5, b.y + .5, Object.assign(look(hl[0]), { sit: true, kit: Object.assign(look(hl[0]), { sit: true }) })); readers.push({ e, hl: hl[0], t0: performance.now() }); }, 'mkPaper'); }
  const CALM = typeof location !== 'undefined' && /[?&]calm\b/.test(location.search) && !/[?&]shown\b/.test(location.search);
  function tick() { const me = pc().P; if (CALM || !me || pc().inside || (pc().W || {}).inside) { people.slice().forEach((L) => { try { H.unspawn(L.e2); } catch (e) {} drop(L); }); readers.slice().forEach(drop); return; } const G = pc().peds || []; readers.slice().forEach((R) => { if (!G.includes(R.e)) readers.splice(readers.indexOf(R), 1); });
    try { grillTick(me); } catch (e) {} try { paperTick(me); } catch (e) {} }
  const api = { tick, onCall, live: () => ({ marks: live(), people: people.length, readers: readers.map((R) => ({ x: R.e.x, y: R.e.y, hl: R.hl, sit: !!R.e.sit })) }), state: J };
  globalThis.__pcMarks = api; return api;
}

// A faction's people on its turf (STORYARCS.md section 3: "a faction's people act differently on the street"). Once
// you've met a crew (its front has started, or it has a standing), its people stand outside its turf in its own look,
// and how many there are and how they stand says its state at a glance:
//   rising   two, side by side at the door, watching the street
//   risen    three, and a lookout out on the corner
//   holding  two, a few steps apart, very still: waiting for a buyer
//   split    two with their backs to each other; one paces off and comes back
//   broken   nobody in the colors; one of them walks past in plain clothes with a coffee
// Drawn from the city's own people sprites (world.js personFast, cached per look and frame), each crew's colors from the
// faction table (the Back Row's gray and sunglasses, the Linings' silver and foil bags, Kittredge's navy and teal, the
// Spool Men's copper work jackets, the Gray Coats' gray coat and a white lily, ClearDocket's polo and file box at
// Bayfront Tower's dock, painted once in the game's own pixels,
// lit from the upper left with the ink line). Loop: the city remembers -> you see it on the street. Reads S.ever.fac and
// the fronts; draws through rewards.js's street layer. Cheap: spots are worked out once per district and state; each
// figure is one reused draw item; nothing is drawn past 30 tiles or off screen. Loaded by arcs.js after boot.
import { personFast, iso, hiCanvas, RES } from './world.js';
import { FACTIONS } from './factions.js';
import { XDRAW } from './rewards.js';

export const TURF = { coop: 'Riverside Marina', porch: 'Maple Court', linings: 'Downtown Urgent Care', backrow: 'Eastside Plaza', kittredge: 'Hook, Line & Sinker', spool: 'Eastline Rail Yard', graycoats: 'County Courthouse', cleardocket: 'Bayfront Tower' }; // the courthouse steps: Gavel Green's trees would hide them
// each crew's look on the street (people sprites take shirt, pants, top, acc, build, hair, skin)
export const LOOK = { backrow: { shirt: '#6b7280', pants: '#1f2937', top: 'hoodie', acc: 'shades', hair: '#1c1917' },
  linings: { shirt: '#cbd5e1', pants: '#334155', top: 'jacket', acc: 'shopping', hair: '#3f2a1d', foil: 1 },
  kittredge: { shirt: '#1e3a8a', pants: '#115e59', top: 'button', acc: 'phone', hair: '#a16207' },
  spool: { shirt: '#c2410c', pants: '#3f3f46', top: 'jacket', acc: 'none', build: 'heavy', hair: '#292524' },
  graycoats: { shirt: '#64748b', pants: '#1e293b', top: 'jacket', acc: 'none', hair: '#e5e7eb', lily: 1 },
  cleardocket: { shirt: '#e2e8f0', pants: '#1e293b', top: 'tee', acc: 'none', hair: '#57534e', box: 1 }, /* a company polo and a file box */
  coop: { shirt: '#ca8a04', pants: '#14532d', top: 'jacket', acc: 'none', build: 'heavy', hair: '#78716c' }, /* rain slickers and boots */
  porch: { shirt: '#c4b5fd', pants: '#6b7280', top: 'button', acc: 'none', hair: '#f3f4f6', old: true, book: 1 } }; /* cardigans and notebooks */
const SKINS = ['#e0b48f', '#a26a42', '#7a4b2a', '#f1c9a5', '#c68e5c'];
const PLAIN = { shirt: '#9ca3af', pants: '#475569', top: 'tee', acc: 'coffee' };
// [dx, dy, facing, kind, own]: kind 's' stands, 'p' paces, 'w' walks past; a figure is offset (a fraction of a tile) from
// the crew's curb tile by the door, or with own=1 stands on its own curb tile that many tiles along (a lookout, a gap)
export const STAND = { rising: [[-.28, -.12, 1, 's'], [.3, .14, -1, 's']], risen: [[-.28, -.12, 1, 's'], [.3, .14, -1, 's'], [3, 0, -1, 's', 1]],
  ally: [[-.3, -.1, 1, 's'], [.32, .14, 1, 's']], /* an ally: two of theirs, out where you can see them, facing the street */
  holding: [[0, 0, 1, 's'], [2, 0, 1, 's', 1]], split: [[-.42, -.16, -1, 's'], [.5, .2, 1, 'p']], broken: [[0, 0, 1, 'w']] };
// the nearest sidewalk tile to a wanted spot (walkable, not a road), so nobody stands in traffic
function curb(W, x0, y0, used) { for (let r = 0; r < 4; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue; const x = x0 + dx, y = y0 + dy, k = y * 1e4 + x;
  if (used.has(k) || !W.walkable || !W.walkable(x, y) || (W.drivable && W.drivable(x, y))) continue; used.add(k); return [x + .5, y + .5]; } return null; }
export const met = (S, id) => { const F = FACTIONS[id], fr = F.front != null && (S.fronts || {})[F.front], r = ((S.ever || {}).fac || {})[id]; return F.ally ? !!(r && r.s >= 1) : !!((fr && fr.sh >= 0) || r || (F.meet && ((S.side || {})[F.meet] || 0) >= 1)); }; /* a crew with no front: once its story has reached you */ /* an ally shows once your work has won it some standing */

export let LIVE = null; /* the installed layer (tests read its spots) */
export function installFacFolk(H, FAC) { const S = H.S;
  let SP = null; /* the spots for this district and these states */
  function spots(fresh) { const W = H.W(); if (!W) return []; const t0 = typeof performance !== 'undefined' ? performance.now() : 0; if (!fresh && SP && SP.w === W && t0 - SP.t < 500) return SP.list; /* the states change on a shift, not a frame: the signature is read twice a second, not twice a frame (the pip and the people both ask) */ const off = S.crewOff || {}, shN = H.shiftNo ? H.shiftNo() : 0, sig = W.did + Object.keys(FACTIONS).map((id) => (met(S, id) && off[id] !== shN ? FAC.of(id).st : '-')).join(); /* a crew told its corner is watched takes the night off (crewtalk.js) */
    if (SP && SP.w === W && SP.sig === sig) { SP.t = t0; return SP.list; } const list = [];
    Object.keys(FACTIONS).forEach((id) => { const F = FACTIONS[id]; if (F.d !== W.did || !met(S, id) || off[id] === shN) return; const st = FAC.of(id).st, l = W.lots.find((x) => x.name === TURF[id] && x.door); if (!l) return;
      const used = new Set(), base = curb(W, l.door[0], l.door[1], used), fn = F.front != null ? F.front : 5; (STAND[st] || STAND.rising).forEach((p, i) => { const k = p[3], plain = k === 'w', o = Object.assign({ ph: (i + 1) * 3.7 + fn, face: p[2], skin: SKINS[(i + fn) % SKINS.length], moving: k !== 's' }, plain ? PLAIN : LOOK[id]);
        const at = p[4] ? curb(W, l.door[0] + p[0], l.door[1] + p[1], used) : base && [base[0] + p[0], base[1] + p[1]]; if (!at) return; list.push({ id, st, k, x: at[0], y: at[1], o, key: 'fac' + id + (plain ? 'p' : '') + i, it: null }); }); });
    SP = { w: W, sig, list, t: t0 }; return list; }
  // the white lily and the foil bag: painted once, at the on-screen scale
  let LILY = null, FOIL = null;
  function lily() { if (LILY && LILY.res === RES) return LILY; const [c, g] = hiCanvas(8, 12, RES); c.res = RES; g.fillStyle = '#1f2a1f'; g.fillRect(3, 4, 2, 8); g.fillStyle = '#4d7c0f'; g.fillRect(3.4, 4.4, 1.2, 7.4); /* the stem, inked */
    g.fillStyle = '#1f2937'; g.fillRect(0, 0, 8, 5); g.fillStyle = '#f8fafc'; g.fillRect(.7, .7, 6.6, 3.6); g.fillStyle = '#fff'; g.fillRect(.7, .7, 3, 1.6); /* light from the upper left */ g.fillStyle = '#fde68a'; g.fillRect(3.5, 2.2, 1, 1); LILY = c; return c; }
  function foil() { if (FOIL && FOIL.res === RES) return FOIL; const [c, g] = hiCanvas(9, 9, RES); c.res = RES; g.fillStyle = '#1f2937'; g.fillRect(0, 0, 9, 9); g.fillStyle = '#94a3b8'; g.fillRect(.8, .8, 7.4, 7.4); g.fillStyle = '#e2e8f0'; g.fillRect(.8, .8, 4, 3); g.fillStyle = '#f8fafc'; g.fillRect(1.4, 1.4, 1.4, 1); FOIL = c; return c; }
  let BOOK = null; function book() { if (BOOK && BOOK.res === RES) return BOOK; const [c, g] = hiCanvas(6, 7, RES); c.res = RES; g.fillStyle = '#1f2937'; g.fillRect(0, 0, 6, 7); g.fillStyle = '#fef3c7'; g.fillRect(.7, .7, 4.6, 5.6); g.fillStyle = '#fff'; g.fillRect(.7, .7, 2.2, 2); g.fillStyle = '#94a3b8'; for (let i = 0; i < 3; i++) g.fillRect(1.4, 2.6 + i * 1.2, 3, .5); BOOK = c; return c; } /* the Porch Watch's notebook */
  let BOX = null; function fbox() { if (BOX && BOX.res === RES) return BOX; const [c, g] = hiCanvas(9, 7, RES); c.res = RES; g.fillStyle = '#1f2937'; g.fillRect(0, 0, 9, 7); g.fillStyle = '#a18b6a'; g.fillRect(.7, .7, 7.6, 5.6); g.fillStyle = '#c2a77f'; g.fillRect(.7, .7, 7.6, 1.6); /* light from the upper left */ g.fillStyle = '#e5e7eb'; g.fillRect(3, 3, 3, 1.4); BOX = c; return c; } /* ClearDocket's file box, with its label */
  let NOW = 0;
  function draw(list, vis, ctx, now) { if (H.inside && H.inside()) return; const P = H.P(), sp = spots(); if (!sp.length || !P) return; NOW = now;
    for (let i = 0; i < sp.length; i++) { const s = sp[i]; if (Math.abs(s.x - P.x) + Math.abs(s.y - P.y) > 30) continue;
      if (s.k !== 's') { const sw = Math.sin(now / (s.k === 'w' ? 5200 : 3800) + s.o.ph); s.dx = sw * (s.k === 'w' ? 1.6 : .5); s.o.face = Math.cos(now / (s.k === 'w' ? 5200 : 3800) + s.o.ph) >= 0 ? 1 : -1; } else s.dx = 0;
      const [sx, sy] = iso(s.x + s.dx, s.y); if (!vis(sx, sy)) continue; s.sx = sx; s.sy = sy;
      list.push(s.it || (s.it = { d: s.x + s.y + .45, f: () => { personFast(ctx, s.sx, s.sy, s.o, NOW, s.key); if (s.k === 'w') return; const L = LOOK[s.id];
        if (L.lily) { const c = lily(); ctx.drawImage(c, s.sx + 4 * s.o.face - 4, s.sy - 24, 8, 12); } else if (L.book) { const c = book(); ctx.drawImage(c, s.sx + 5 * s.o.face - 3, s.sy - 19, 6, 7); } else if (L.foil) { const c = foil(); ctx.drawImage(c, s.sx - 7 * s.o.face - 4, s.sy - 17, 9, 9); } else if (L.box) { const c = fbox(); ctx.drawImage(c, s.sx + 2 * s.o.face - 4.5, s.sy - 19, 9, 7); } } })); } }
  // walking up to one of them (crewtalk.js): a small speech pip over the nearest one within a few steps, if you haven't
  // talked to that crew this shift; a tap walks you over and starts the talk. The first time, one line says you can.
  let PIP = null; function pip() { if (PIP && PIP.res === RES) return PIP; const [c, g] = hiCanvas(9, 8, RES); c.res = RES; g.fillStyle = '#0b1630'; g.fillRect(0, 0, 9, 6); g.fillRect(2, 6, 2, 2); g.fillStyle = '#f5b800'; g.fillRect(1, 1, 7, 4); g.fillStyle = '#0b1630'; g.fillRect(2, 2.5, 1, 1); g.fillRect(4, 2.5, 1, 1); g.fillRect(6, 2.5, 1, 1); PIP = c; return c; }
  const talked = (id) => (S.crewT || {})[id] === (H.shiftNo ? H.shiftNo() : 0);
  let NEAR = null, CTM = null, told = !!(S.flags || {}).crewTold;
  function drawPip(list, vis, ctx) { NEAR = null; if (H.inside && H.inside()) return; const P = H.P(); if (!P || P.inCar) return; let best = 4;
    for (const s of spots()) { const dd = Math.hypot(s.x + (s.dx || 0) - P.x, s.y - P.y); if (dd < best && !talked(s.id)) { best = dd; NEAR = s; } }
    if (!NEAR) return; if (!told && H.jot) { told = true; (S.flags = S.flags || {}).crewTold = 1; H.jot('🗣️ You can walk up to a crew\'s people and talk. A word on the street can turn into a lead.'); }
    const s = NEAR; list.push({ d: s.x + s.y + .5, f: () => { const c = pip(); ctx.drawImage(c, s.sx - 6.5, s.sy - 46 + Math.sin(NOW / 400) * 1.2, 13, 11.5); } }); }
  XDRAW.push(drawPip);
  function talkTo(s) { (CTM ? Promise.resolve(CTM) : import('./crewtalk.js').then((M) => (CTM = M))).then((M) => M.talk(s, FAC, H)).catch(() => {}); }
  { const E0 = (globalThis.__pc || {}).EVT; if (E0 && !E0._crew) { const t0 = E0.tap; E0.tap = function (near, reach) { if (!(H.inside && H.inside())) { const P = H.P(); for (const s of spots()) if (P && Math.hypot(s.x - P.x, s.y - P.y) < 14 && near(s.x + (s.dx || 0), s.y, 30)) { reach(s.x + (s.dx || 0), s.y + .8, () => talkTo(s)); return true; } } return t0.call(this, near, reach); }; E0._crew = 1; } }
  XDRAW.push(draw);
  return (LIVE = { spots: () => spots(true), draw, talkTo, get near() { return NEAR; } });
}

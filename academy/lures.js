// Lures you can see from the road (journey rec 72), some not what they look like (rec 89). luredata.js has the five;
// this draws the one for your district by its place (a person doing something odd, and the thing itself: flyers on a
// pole, smoke from a drum, a roller and a wet wall, a camera on a tripod, a sign), with a soft cue you can see from a
// block away. Nothing opens on its own: stop and press the action (E, the action button, a tap) and the street beat
// plays (hooks2.js scene); what you did there decides whether the inside beat follows, the same shift.
// Loop: drive the city (something strange in plain sight) -> choose how to handle it -> the city remembers (a hook, the
// Gazette, trust). Reads your district shifts (any order), the other story doors (one at a time: it waits while a door
// cue or a power's cue is up, and the doors wait for it), streetFree-style idleness (never during a call, a scene or
// indoors) and the pacing director (it is placed through H.beat); feeds the chain (hooks2.js), the case file (each street
// answer's note), district trust, the stats How to Play counts, and S.passed's end-of-watch memory if you drive by.
// Driven past on three shifts, the city goes on without you (one line, the chain closes).
// Cheap: one check a truths tick; each art is painted once to a small canvas (the smoke as 40 frames of its loop).
// Night lures (journey 90) show only after 0200 on a night shift, and go at dawn. Save key: S.j14.lu = { id: [shift, ...] } (shifts the lure was out).
import { LURES, MU, PASSED } from './luredata.js';
const ART = {}, PL = [];
function can(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); return c; }
function art(k) { if (ART[k]) return ART[k]; const ink = 'rgba(12,16,28,.85)';
  if (k === 'flyers') ART[k] = can(16, 44, (g) => { g.fillStyle = '#6b7280'; g.fillRect(7, 2, 3, 42); g.fillStyle = '#9ca3af'; g.fillRect(7, 2, 1, 42); g.fillStyle = ink; g.fillRect(10, 2, 1, 42);
    for (const y of [8, 22]) { g.fillStyle = ink; g.fillRect(1, y - 1, 14, 12); g.fillStyle = '#f8fafc'; g.fillRect(2, y, 12, 10); g.fillStyle = '#1f2937'; g.fillRect(4, y + 2, 8, 1); g.fillRect(4, y + 4, 6, 1); g.fillStyle = '#9ca3af'; g.fillRect(5, y + 6, 6, 3); } });
  else if (k === 'paint') ART[k] = can(22, 34, (g) => { g.fillStyle = ink; g.fillRect(0, 0, 22, 22); g.fillStyle = '#f5f5f4'; g.fillRect(1, 1, 20, 20); g.fillStyle = '#e7e5e4'; g.fillRect(12, 1, 9, 20); /* wet paint, the newer half a shade darker */
    g.fillStyle = 'rgba(59,130,246,.55)'; g.fillRect(14, 6, 2, 9); g.fillRect(17, 8, 3, 1); /* a mark showing through */ g.fillStyle = '#78716c'; g.fillRect(4, 24, 8, 6); g.fillStyle = ink; g.fillRect(4, 30, 8, 1); g.fillStyle = '#f5f5f4'; g.fillRect(5, 25, 6, 2); });
  else if (k === 'camera') ART[k] = can(18, 30, (g) => { g.strokeStyle = ink; g.lineWidth = 1; g.beginPath(); g.moveTo(9, 10); g.lineTo(2, 29); g.moveTo(9, 10); g.lineTo(16, 29); g.moveTo(9, 10); g.lineTo(9, 29); g.stroke();
    g.fillStyle = ink; g.fillRect(3, 2, 12, 9); g.fillStyle = '#374151'; g.fillRect(4, 3, 10, 7); g.fillStyle = '#9ca3af'; g.fillRect(4, 3, 10, 1); g.fillStyle = '#111827'; g.fillRect(12, 5, 3, 3); });
  else if (k === 'drum') ART[k] = can(16, 20, (g) => { g.fillStyle = ink; g.fillRect(0, 2, 16, 18); g.fillStyle = '#4b5563'; g.fillRect(1, 3, 14, 16); g.fillStyle = '#6b7280'; g.fillRect(1, 3, 5, 16); g.fillStyle = '#1f2937'; g.fillRect(1, 8, 14, 1); g.fillRect(1, 14, 14, 1); g.fillStyle = '#f97316'; g.fillRect(4, 16, 8, 2); });
  else if (k === 'glow') ART[k] = can(30, 24, (g) => { const r = g.createRadialGradient(15, 12, 1, 15, 12, 14); r.addColorStop(0, 'rgba(253,224,71,.55)'); r.addColorStop(1, 'rgba(253,224,71,0)'); g.fillStyle = r; g.fillRect(0, 0, 30, 24);
    g.fillStyle = ink; g.fillRect(9, 8, 12, 8); g.fillStyle = '#fde68a'; g.fillRect(10, 9, 10, 6); g.fillStyle = '#fef9c3'; g.fillRect(10, 9, 4, 2); }); /* a light where there shouldn't be one, at the hour it shouldn't be on */
  return ART[k]; }
// the smoke: hard-edged pixel puffs rising and widening, painted once per frame of a 4-second loop
let PUFF = null; const puff = () => PUFF || (PUFF = can(12, 12, (g) => { for (let y = 0; y < 12; y++) for (let x = 0; x < 12; x++) { const dx = x - 5.5, dy = y - 5.5; if (dx * dx + dy * dy > 30) continue; g.fillStyle = dx + dy < -4 ? '#e2e6ec' : dx + dy > 4 ? '#8a9099' : '#b8bec7'; g.fillRect(x, y, 1, 1); } }));
function smokeAt(t) { const i = Math.floor(t / 100) % 40; if (PL[i]) return PL[i]; return (PL[i] = can(60, 110, (g) => { const P = puff(); g.imageSmoothingEnabled = false; for (let n = 0; n < 10; n++) { const ph = ((i / 40) + n / 10) % 1, r = 7 + ph * 18, a = .9 * Math.min(1, (1 - ph) * 1.5, ph * 7);
  g.globalAlpha = a; g.drawImage(P, Math.round(22 + ph * 14 + Math.sin(ph * 9 + n) * 3 - r / 2), Math.round(102 - ph * 88 - r / 2), Math.round(r), Math.round(r)); } g.globalAlpha = 1; })); }
function draw(kind, ctx, x, y, t) { const sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false;
  if (kind === 'flyers') ctx.drawImage(art('flyers'), Math.round(x + 10), Math.round(y - 42));
  else if (kind === 'paint') ctx.drawImage(art('paint'), Math.round(x + 9), Math.round(y - 32));
  else if (kind === 'camera') { ctx.drawImage(art('camera'), Math.round(x + 9), Math.round(y - 28)); if (t % 2600 < 110) { ctx.fillStyle = 'rgba(255,255,240,.85)'; ctx.fillRect(Math.round(x + 18), Math.round(y - 25), 5, 4); } }
  else if (kind === 'glow') ctx.drawImage(art('glow'), Math.round(x + 6), Math.round(y - 34));
  else if (kind === 'smoke') { ctx.drawImage(smokeAt(t), Math.round(x - 6), Math.round(y - 118)); ctx.drawImage(art('drum'), Math.round(x + 10), Math.round(y - 18)); }
  ctx.imageSmoothingEnabled = sm; }
export let LIVE = null; /* the running copy, for the tests */
export function installLures(H, J) {
  const S = H.S, G = () => globalThis.__pc || {}, R = () => { const r = (S.j14 = S.j14 || {}); r.lu = r.lu || {}; return r; }, shiftNow = () => ((S.stat || {}).shifts || 0);
  const loc = typeof location !== 'undefined' ? location.search : '', on = !/[?&]mock\b/.test(loc) || /[?&]lures\b/.test(loc);
  const idle = () => { try { return !!(H.idle && H.idle() && H.quiet && H.quiet()); } catch (e) { return false; } };
  let cur = null, pend = 0; /* cur: { ch, e, cue, d } */
  const late = () => { const h = G().hourNow ? G().hourNow() : -1; return S.shift === 'night' && h >= 2 && h < 6; }; /* after two on a night shift (journey 90) */
  const lotOf = (W, ch) => (W.lots || []).find((l) => l.door && l.name === ch.at0);
  function clear() { if (!cur) return; const C = H.cues && H.cues(); if (C && cur.cue) C.drop(cur.cue); if (cur.e && H.unspawn) { try { H.unspawn(cur.e); } catch (e) {} } cur = null; }
  function place(ch, W) { const l = lotOf(W, ch), C = H.cues && H.cues(); if (!l || !C || !H.spawn) return false; const p = ch.people[ch.beats[0].who[0]], lk = p.look;
    const e = H.spawn(l.door[0] + 1.6, l.door[1] + 1.5, { shirt: lk.shirt, pants: lk.pants, hair: lk.hair, skin: lk.skin, glasses: !!lk.glasses, face: -1 });
    const cue = C.add({ id: 'lure', ent: e, icon: ch.icon, label: 'Stop: ' + ch.tag.toLowerCase(), tag: ch.tag, w: 1, ttl: 1e9, seenR: 12, kind: 'look', remember: false, plate: ch.plate, art: ch.art && ch.art !== 'sign' ? (ctx, x, y, t) => draw(ch.art, ctx, x, y, t) : null, act: () => stop() });
    cur = { ch, e, cue, d: W.did }; const L0 = (R().lu[ch.id] = R().lu[ch.id] || []); if (L0[L0.length - 1] !== shiftNow()) L0.push(shiftNow()); if (H.stat) H.stat('lureSeen'); if (H.saveS) H.saveS(); return true; }
  function stop() { if (!cur || !idle() || !J.next(cur.ch) || J.st(cur.ch).n !== 0) return false; const ch = cur.ch, e = cur.e; if (H.stat) H.stat('lureStop'); if (H.buzz) H.buzz('tap');
    J.scene(ch, [e.x, e.y], 'outside ' + ch.at0); return true; }
  // after the street beat: a misunderstanding read right says so, once
  function after(ch) { const r = J.st(ch), c = r.c[0]; if (!c || r.mu || !ch.mu || c.g !== 'good' || !MU[ch.id]) return; r.mu = 1; if (H.stat) H.stat('lureMu'); if (H.beat && H.jot) H.beat(() => H.jot('🔎 ' + MU[ch.id]), { after: 8, key: 'j14m' }); }
  function tick() { if (!on) return; const W = H.W && H.W(); if (cur) { const r = J.st(cur.ch); if (r.n > 0) after(cur.ch); if (!W || W.did !== cur.d || r.n > 0 || r.end || (cur.ch.night && !late()) || !(G().peds || []).includes(cur.e)) clear(); }
    if (!W || W.did == null || W.inside || cur || pend && Date.now() - pend < 60e3) return; const ch = LURES.filter((x) => x.d === W.did && (!x.night || late())).sort((a, b) => (b.night || 0) - (a.night || 0)).find((x) => { const r0 = J.st(x); return !r0.n && !r0.end; }); if (!ch) return; const r = J.st(ch);
    const sh = R().lu[ch.id] || []; if (sh.length >= 3 && sh[sh.length - 1] !== shiftNow()) { r.end = 'passed'; r.said = 1; if (H.stat) H.stat('lurePassed'); if (H.beat && H.jot) H.beat(() => H.jot('🧩 ' + PASSED[ch.id]), { after: 10, key: 'j14p' }); if (H.saveS) H.saveS(); return; }
    if (!J.next(ch) || !idle()) return; const C = H.cues && H.cues(); if (!C || C.list.some((c) => c.id === 'j12' || (J.OTHER && J.OTHER.test(String(c.id)) && c.id !== 'lure'))) return;
    pend = Date.now(); const go = () => { pend = 0; const W2 = H.W && H.W(); if (!cur && W2 && W2.did === ch.d && !W2.inside && idle() && J.next(ch)) place(ch, W2); };
    if (H.beat) H.beat(go, { after: 4, key: 'j14l' }); else go(); }
  return (LIVE = { tick, place: (ch) => place(ch, H.W && H.W()), stop, cur: () => cur, state: R, LURES, clear });
}

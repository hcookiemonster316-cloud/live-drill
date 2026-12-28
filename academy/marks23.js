// Shown, part three (satisfaction list, show-don't-tell 66 and 90): the good and the bad both leave something you see.
//  66  A good call with a family (a lost kid found, a runaway home, a domestic settled, a welfare check with children)
//      sends a thank-you: on a later shift, inside Patrol HQ, a crayon drawing is pinned on the board by the lockers (a
//      police car, a big sun, THANK YOU in red). Walk past it and you read who it's from, once; Castillo leaves it up.
//  90  Lost trust shows too: a shop call that went badly leaves that shop's blinds down to you for three shifts (the door
//      shade drawn, the OPEN sign turned), and someone passing tells you the owner stopped calling. A regular who used to
//      wave already turns away on a block that lost faith (record.js); this is the business that gave up on you.
// Loop: the city remembers -> your career grows (a thank-you you keep) or costs you (a door that stays shut). Reads the
// weave's call event (title, caller, kind of place, how it ended) and the interior you're in; feeds the street and HQ
// (lazy draw lists self.__pcDL and self.__pcDLi), shown.js's stage for the line, morale and RP for the drawing, and the
// stats How to Play counts (cardPinned, shopShut).
// Cheap: a few strokes, drawn only when on screen; one check a second; capped lists.
// Save key: S.j23 = { cards: [{ who, sh, seen }], shut: [{ x, y, did, sh, w, said }] }.
import { iso } from './world.js';
const pc = () => globalThis.__pc || {};
const FAMILY = /domestic|family|lost child|missing (?:child|kid|boy|girl)|runaway|kid|child|baby|toddler|teen|son\b|daughter|mother|father|parents|custody|welfare check/i;
const SHOPK = /shop|pawn|pharmacy|mall|diner|gas|market|bak|cafe|store|deli|groc|strip/;
const LOST = ['He stopped calling you people after last time. Says what\'s the point.', 'Blinds have been down since your last visit. Owner told me he handles his own problems now.', 'She used to call about everything. Not since that day.'];
const hs = (s) => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };

export function installMarks23(H, SH) {
  const S = H.S, J = () => (S.j23 = S.j23 || { cards: [], shut: [] }), save = () => H.saveS && H.saveS();
  const sh = () => (pc().MEM ? pc().MEM.shiftNo : 0), did = () => (pc().W || {}).did;
  const good = (c, res) => (c.ended ? c.ended.good !== false : !((res && res.choices) || []).some((o) => o && (o.bad || o.trust < 0)));
  function onCall(c, res) { if (!c || c.ops || c.x == null) return; const Z = J(), t = (c.title || '') + ' ' + (c.desc || c.text || ''), ok = good(c, res);
    if (ok && FAMILY.test(t)) { const who = String(c.vcn || c.caller || '').trim(), fam = who ? who.split(' ').slice(-1)[0] : ''; Z.cards.push({ who: fam ? 'the ' + fam + ' kids' : 'a family on ' + (c.where || 'your beat'), sh: sh(), seen: 0 }); while (Z.cards.length > 5) Z.cards.shift(); save(); }
    if (!ok && SHOPK.test(c.kind || '')) { const W = pc().W, l = W && (W.lots || []).filter((q) => q.door).sort((a, b) => Math.hypot(a.door[0] - c.x, a.door[1] - c.y) - Math.hypot(b.door[0] - c.x, b.door[1] - c.y))[0]; if (l) { const ds = (pc().doorSpot && pc().doorSpot(l)) || [l.door[0] + .5, l.door[1] - .2]; Z.shut = Z.shut.filter((s) => !(s.did === (c.did != null ? c.did : did()) && Math.hypot(s.x - ds[0], s.y - ds[1]) < 2)); Z.shut.push({ x: ds[0], y: ds[1] + .35, did: c.did != null ? c.did : did(), sh: sh(), w: l.name || '', said: 0 }); while (Z.shut.length > 4) Z.shut.shift(); save(); } } }
  { const w = pc().WV && pc().WV(); if (w && w.on) w.on('call', (c, res) => { try { onCall(c, res); } catch (e) {} }); }
  const shutNow = () => { const n = sh(), d = did(); return J().shut.filter((s) => s.did === d && n > s.sh && n - s.sh <= 3); };
  const pinned = () => { const n = sh(); return J().cards.filter((c) => n > c.sh).slice(-3); }; /* up to three on the board, newest last */

  // ---------- 90: the blinds down at the shop that gave up on you ----------
  function blinds(ctx, s) { const [sx, sy] = iso(s.x, s.y - .4); ctx.save(); ctx.fillStyle = 'rgba(12,16,28,.5)'; ctx.fillRect(sx - 8.5, sy - 25.5, 17, 19); ctx.fillStyle = '#d6cfc2'; ctx.fillRect(sx - 8, sy - 25, 16, 18); ctx.fillStyle = '#b8af9f'; for (let i = 0; i < 6; i++) ctx.fillRect(sx - 8, sy - 23 + i * 3, 16, .8); /* a pull shade over the glass */
    ctx.fillStyle = '#7f1d1d'; ctx.fillRect(sx - 5, sy - 15, 10, 4.4); ctx.fillStyle = '#fecaca'; ctx.fillRect(sx - 4, sy - 13.6, 8, 1.2); /* the sign turned to its red side */ ctx.restore(); }
  let cache = null, cacheT = 0;
  function draw(list, vis, ctx, now) { if (pc().inside) return; if (!cache || now - cacheT > 1000) { cache = shutNow(); cacheT = now; } for (const s of cache) { const [sx, sy] = iso(s.x, s.y); if (vis(sx, sy)) list.push({ d: s.x + s.y + 3.8, f: () => blinds(ctx, s) }); } }
  (self.__pcDL = self.__pcDL || []).push(draw);
  function shutTick(me) { if (!SH.quiet() || SH.stage()) return; for (const s of cache || shutNow()) { if (s.said || Math.hypot(s.x - me.x, s.y - me.y) > 5) continue;
      const p = (pc().peds || []).filter((q) => !q.keep && !q.dog && !q.bike && !q.kid && Math.hypot(q.x - s.x, q.y - s.y) < 7).sort((a, b) => Math.hypot(a.x - me.x, a.y - me.y) - Math.hypot(b.x - me.x, b.y - me.y))[0]; if (!p) return;
      s.said = sh(); save(); p.path = []; p.wait = 6; SH.say(p, LOST[hs(s.w) % LOST.length]); if (H.stat) H.stat('shopShut'); if (H.buzz) H.buzz('tap'); return; } } /* no reward: a cost you see, and a reason to win the block back */

  // ---------- 66: the drawing on the board at HQ ----------
  // inside HQ the board by the lockers is the interior's 'detail' furniture (interiors.js DETAILS.hq); a card is pinned on
  // its cork, drawn over the board's face, and the line is the detail you notice once a visit
  const board = () => { const W = pc().W; return W && (W.props || []).find((p) => p.t === 'furn' && p.k === 'detail' && p.obj === 'board'); };
  const atHQ = () => { const I = pc().inside; return !!I && /hq|patrol hq|police/i.test(String((I.lot && (I.lot.kind + ' ' + (I.lot.name || ''))) || I.key || '')); };
  function card(ctx, sx, sy, i, n) { const x = sx - 7 + i * 5, y = sy - 28 + (i % 2) * 1.5; ctx.save(); ctx.translate(x + 2, y + 2); ctx.rotate((i - 1) * .12); ctx.translate(-(x + 2), -(y + 2));
    ctx.fillStyle = 'rgba(12,16,28,.5)'; ctx.fillRect(x - .5, y - .5, 6, 5); ctx.fillStyle = '#fffbeb'; ctx.fillRect(x, y, 5, 4); ctx.fillStyle = '#facc15'; ctx.fillRect(x + 3.2, y + .4, 1.2, 1.2); /* the big sun */ ctx.fillStyle = '#1d4ed8'; ctx.fillRect(x + .6, y + 2.2, 2.6, 1); ctx.fillStyle = '#dc2626'; ctx.fillRect(x + .5, y + .5, 2, .6); /* a police car, THANK YOU in red */ ctx.fillStyle = '#ef4444'; ctx.fillRect(x + 2.1, y - .6, .8, .8); /* the pin */ ctx.restore(); void n; }
  function drawIn(list, vis, ctx) { if (!atHQ()) return; const b = board(), P = pinned(); if (!b || !P.length) return; const [sx, sy] = iso(b.x, b.y); if (!vis(sx, sy)) return; list.push({ d: b.x + b.y + .02, f: () => P.forEach((c, i) => card(ctx, sx, sy, i, P.length)) }); }
  (self.__pcDLi = self.__pcDLi || []).push(drawIn);
  // the line comes the interior's own way: the board is the room's telling detail (W.details, game.js), noticed as a
  // caption when you walk past; the card goes at the front of it, and it counts once the caption has played
  function cardTick(me) { if (!atHQ()) return; const b = board(), W = pc().W; if (!b || !W) return; const c = pinned().find((x) => !x.seen); if (!c) return;
    const D = (W.details = W.details || []); let d = D.find((x) => x.j23 === c) ; if (!d) { const t = 'Pinned to the board: a crayon police car under a big sun, THANK YOU in red. From ' + c.who + '. Castillo left it up.'; d = D.find((x) => Math.hypot(x.x - b.x, x.y - b.y) < .6); if (d) { d.text = t; d.seen = false; } else D.push(d = { x: b.x, y: b.y, text: t, id: 'hqcard' }); Object.defineProperty(d, 'j23', { value: c, configurable: true }); }
    if (!d.seen) return; c.seen = sh(); save(); if (H.stat) H.stat('cardPinned'); if (H.buzz) H.buzz('moment'); setTimeout(() => { if (H.award) H.award(5, 'A thank-you on the board'); }, 1800); }
  // ---------- 57: how the sheriff's story ended rolls up with your backup ----------
  // S.sher.end (sheriff.js): 'ally' and the closest unit to a backup request is often a county car (tan and green,
  // SHERIFF on the doors) whose deputy asks where you want them; 'rival' and the county car that comes is cold about it.
  // The car, its call sign on the air and the deputy's line all change; dispatch still sends it (game.js aiBackup).
  const COUNTY = { ally: ['County 14. Dekker said when the city calls, we come. Where do you want me?', 'County 9, I was closer. Your scene, your call. I\'ve got the corner.', 'County 22. Heard you on the mutual aid channel. Tell me what you need.'], rival: ['County 14. City\'s scene. I\'ll hold the corner, nothing else.', 'County 9. Dekker says hello. He says you owe him one now.', 'County 22. You asked, we came. Write that down somewhere.'] };
  let bkSeen = null;
  function bkTick() { const c = pc().curCall, end = (S.sher || {}).end; if (!c || !c.aiBk || !end || !COUNTY[end]) return; const B = c.aiBk;
    if (bkSeen !== B) { bkSeen = B; const n = (S.j23c = (S.j23c || 0) + 1); if (end === 'ally' ? n % 3 === 0 : n % 4 === 0) return; /* not every time: the county is sometimes closest, not always */ const city = B.name; B.county = end; B.name = ['County 14', 'County 9', 'County 22'][n % 3]; { const R = pc().late && pc().late.radio; if (R) setTimeout(() => { try { R('Dispatch', 'Cancel that, ' + city + '. ' + B.name + ' is closer on mutual aid.'); setTimeout(() => R(B.name, end === 'ally' ? 'County copies. On my way to the city car.' : 'County copies. En route.'), 1400); } catch (e) {} }, 2600); } /* the air says the swap, after the city unit's copy */ if (B.car && B.car.v) B.car.v = Object.assign({}, B.car.v, { body: '#e7dcc4', side: '#14532d', doors: '#14532d', text: 'SHERIFF', bar: 'full' }); save(); return; }
    const clear = () => { const m = document.getElementById('modal'), d = document.getElementById('dlg'); return (!m || m.hidden) && (!d || d.hidden); }; /* on a call: no card or conversation up (shown's quiet() waits for no call at all) */
    if (B.county && B.arrived && !B.said && clear() && !SH.stage()) { B.said = performance.now(); const L = COUNTY[B.county], t = L.find((x) => x.indexOf(B.name) === 0) || L[0]; SH.say({ x: B.car.x, y: B.car.y }, t); if (H.stat) H.stat(B.county === 'ally' ? 'countyAlly' : 'countyRival'); if (H.buzz) H.buzz('tap'); } }
  function tick() { try { bkTick(); } catch (e) {} const me = pc().P; if (!me) return; try { if (pc().inside) cardTick(me); else shutTick(me); } catch (e) {} }
  const api = { tick, onCall, live: () => ({ shut: shutNow(), cards: pinned(), hq: atHQ(), board: !!board() }), state: J, refresh: () => { cache = null; } };
  globalThis.__pcMarks23 = api; return api;
}

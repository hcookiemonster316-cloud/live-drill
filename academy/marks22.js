// Shown on the street, part two (satisfaction list, show-don't-tell 59, 61, 62, 96): what a closed case changed stays
// changed, and you can see it where it happened.
//  61  A shop's trouble you dealt with well (a shoplifter, a robbery, a smashed window, someone threatening the clerk):
//      for the rest of that shift its shutter is down with a CLOSED plate; on the next three shifts an OPEN AGAIN plate
//      hangs over the door, the owner sweeps the walk, and customers go in. Walk up and the owner says so (once).
//  62  A park people avoided (dealing, a fight, someone sleeping rough in the play area, a needle call) that you made
//      safe: on the next four shifts, in the daytime, the swings are full, a kid runs the path and a parent watches from
//      the edge. Walk up and the parent tells you (once).
//  59  A street-safety case closed well (a prowler, a mugging, someone followed home, car break-ins): the next day a city
//      crew's bucket truck is at the nearest streetlight and the neighbor who asked says why (once); after that, at
//      night, the lamps on that block throw a brighter, whiter pool for a week of shifts.
//  96  A big case solved (a priority one ended well): from the next shift on a bronze plaque stands at the spot. Walk up
//      and it reads itself to you (once): what happened there and that the block remembers.
// Loop: the city remembers -> drive the city. Reads the weave's call event (title, kind of place, spot, priority, how it
// ended) and the lamps (W.props); feeds the street (marks21's lazy draw list self.__pcDL and shown.js's stage, so each
// line has the screen to itself, framed for a phone), block trust and RP where the person thanks you, and the stats
// How to Play counts (shopBack, parkBack, lampsFixed, plaqueRead).
// Cheap: vector strokes and cached sprites, drawn only on screen; one check a second; lists capped per kind.
// Save key: S.j22 = { op: [{ x, y, did, sh, w, said }], pk: [...], lp: [...], pq: [{ x, y, did, sh, t, said }] }.
import { iso, personFast } from './world.js';
import { mline } from './markline.js';
import { pixelSign, SIGN_PX } from './pixelsign.js';
const pc = () => globalThis.__pc || {};
const SHOPK = /shop|pawn|pharmacy|mall|diner|gas|market|bak|cafe|store|deli|groc|strip/;
const SHOPT = /shoplift|theft|stole|robbery|robbed|vandal|smash|break-?in|burglar|loiter|trespass|harass|threat|nuisance|won't leave|refus/i;
const PARKT = /drug|deal|needle|syringe|loiter|fight|suspicious|vandal|camp|sleeping|after dark|trespass|bat\b|threat|harass|drunk|intox/i;
const LAMPT = /prowler|mugg|purse|followed|stalk|car break|break-?ins? (?:to|into) cars|cars? broken into|catcall|grabbed|attack|robbery|robbed|suspicious person|peeping|lurking/i;
// what each person says, picked through talkstate (markline.js): the lines that fit the hour, the weather and what they
// know, the one heard longest ago first
const OWNER = (w) => ['Open again. First full week since the trouble. Come in sometime, coffee\'s on me.', 'Shutter\'s up, regulars are back. I didn\'t think they would be. Thank you, Officer.', 'We almost didn\'t reopen. Then you handled it, and people came back. Simple as that.',
  { t: 'Morning rush is back. Line out the door at ' + (w || 'the shop') + ' by seven. First time since the trouble.', is: 'morning' }, { t: 'Staying open late again. I wasn\'t sure I\'d ever lock up after dark without shaking.', is: 'evening' }, { t: 'Rain and all, they\'re coming in. Couldn\'t say that a month ago.', is: 'rain' }];
const PARENT = ['We stopped bringing the kids here last spring. Look at it now.', 'First time in a year I let them on the swings. It\'s a park again.', 'The other parents told me it\'s safe now. Said it was you.', { t: 'After school and the whole class is out here. That used to be an empty lot with a bench.', is: 'afternoon' }, { t: 'Morning swings before school. That\'s our thing now.', is: 'morning' }];
const CREW = ['Neighbors asked for brighter lights after your call. City actually listened.', 'New bulbs on the whole block. Folks walk home after dark again.', 'Work order came in the day after your report. Said a cop pushed for it.', { t: 'They\'ve been up that pole since eight this morning. All for one call you made.', is: 'morning' }];
// the plaque's neighbor: the caller who stood there that day when the call had a name, else someone from the block
const PLAQUE = (q, cs) => { const r = '"' + q.t + (q.w ? ', ' + q.w : '') + '. Closed by ' + cs + '. This block remembers."';
  return [{ t: 'It says ' + r + ' I was the one who called that day.', needs: 'caller' }, { t: r + ' That\'s my name on the report. I read this every morning.', needs: 'caller', is: 'morning' }, { t: 'Read it with me. ' + r + ' I still remember your car pulling up.', needs: 'caller' },
    { t: 'It says ' + r + ' The whole block chipped in for it.', not: 'caller' }, { t: r + ' My kids touch it on the way to school.', not: 'caller', is: 'day' }, { t: r + ' We put it up the week after. Nobody\'s scratched it once.', not: 'caller' }]; };
const SKIN = ['#f1c27d', '#e0ac69', '#c68642', '#8d5524', '#ffdbac', '#a56b46'], SHIRT = ['#2563eb', '#16a34a', '#dc2626', '#7c3aed', '#0891b2', '#ea580c', '#be185d'];
const hs = (s) => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
const look = (seed, o) => { const h = hs(seed); return Object.assign({ skin: SKIN[h % 6], shirt: SHIRT[(h >>> 4) % 7], pants: ['#1e293b', '#3b4a5c', '#5d4037'][(h >>> 8) % 3], face: -1 }, o || {}); };

export function installMarks22(H, SH) {
  const S = H.S, J = () => (S.j22 = S.j22 || { op: [], pk: [], lp: [], pq: [] }), save = () => H.saveS && H.saveS();
  const sh = () => (pc().MEM ? pc().MEM.shiftNo : 0), did = () => (pc().W || {}).did, hour = () => (pc().hourNow ? pc().hourNow() : 12), night = () => { const h = hour(); return h >= 19 || h < 6; };
  const good = (c, res) => (c.ended ? c.ended.good !== false : !((res && res.choices) || []).some((o) => o && (o.bad || o.trust < 0)));
  const lotAt = (x, y) => { const W = pc().W; return W && (W.lots || []).filter((l) => l.door).sort((a, b) => Math.hypot(a.door[0] - x, a.door[1] - y) - Math.hypot(b.door[0] - x, b.door[1] - y))[0]; };
  const push = (L, o, cap, gap) => { for (let i = L.length - 1; i >= 0; i--) if (L[i].did === o.did && Math.hypot(L[i].x - o.x, L[i].y - o.y) < gap) L.splice(i, 1); L.push(o); while (L.length > cap) L.shift(); };
  function onCall(c, res) { if (!c || c.ops || c.x == null || !good(c, res)) return; const Z = J(), d = c.did != null ? c.did : did(), n = sh(), t = (c.title || '') + ' ' + (c.desc || c.text || ''), k = c.kind || '';
    if (SHOPK.test(k) && SHOPT.test(t)) { const l = lotAt(c.x, c.y); if (l) { const ds = (pc().doorSpot && pc().doorSpot(l)) || [l.door[0] + .5, l.door[1] - .2]; push(Z.op, { x: ds[0], y: ds[1] + .35, did: d, sh: n, w: l.name || c.where || '', said: 0 }, 4, 2); } } /* at the shop's own front door (game.js doorSpot), not the lot's corner */
    if (k === 'park' && PARKT.test(t)) { const l = lotAt(c.x, c.y); if (l) push(Z.pk, { x: l.ox, y: l.oy, did: d, sh: n, said: 0 }, 3, 3); }
    if (LAMPT.test(t) && !/inside|stockroom|apartment \d|upstairs/i.test(t)) push(Z.lp, { x: c.x, y: c.y, did: d, sh: n, said: 0 }, 4, 6);
    if (c.prio === 1 && !c.pursuit) { const who = c.vcn && /^[A-Z]/.test(c.vcn) ? String(c.vcn).slice(0, 30) : ''; push(Z.pq, { x: Math.round(c.x * 2) / 2, y: Math.round(c.y * 2) / 2, did: d, sh: n, t: String(c.title || 'a priority call').replace(/\s+/g, ' ').slice(0, 70), w: c.where || '', said: 0, who, lk: who ? callerLook(who) : null }, 6, 3); }
    save(); }
  { const w = pc().WV && pc().WV(); if (w && w.on) w.on('call', (c, res) => { try { onCall(c, res); } catch (e) {} }); }
  // the call's own caller, read as the call ends (shown.js does the same): the neighbor at the plaque is that person
  function callerLook(name) { const p = pc(), sp = p.speakerOf && p.speakerOf('caller'); if (!sp || String(sp.name) !== String(name) || !p.castLook) return null; const l = p.castLook('caller'); if (!l) return null; const o = {}; for (const k of ['ph', 'shirt', 'pants', 'skin', 'hair', 'sex', 'age']) if (l[k] != null) o[k] = l[k]; return o; }

  // what shows today, by the save (cached a second)
  const live = () => { const n = sh(), d = did(), Z = J(), here = (o) => o.did === d;
    return { closed: Z.op.filter((o) => here(o) && o.sh === n), open: Z.op.filter((o) => here(o) && n > o.sh && n - o.sh <= 3), park: Z.pk.filter((o) => here(o) && n > o.sh && n - o.sh <= 4), crew: Z.lp.filter((o) => here(o) && n === o.sh + 1), lamps: Z.lp.filter((o) => here(o) && n > o.sh && n - o.sh <= 7), plaques: Z.pq.filter((o) => here(o) && n > o.sh) }; };
  let cache = null, cacheT = 0; const now0 = () => performance.now();

  // ---------- drawing, from scratch ----------
  function plate(ctx, text, sx, sy, gold) { const c = pixelSign(text, night(), gold); if (!c) return; const k = SIGN_PX * (innerWidth < 600 ? 1.15 : 1), w = c.lw * k, h = c.lh * k, sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false; ctx.drawImage(c, sx - w / 2, sy - h, w, h); ctx.imageSmoothingEnabled = sm; }
  function shutter(ctx, o) { const [sx, sy] = iso(o.x, o.y - .4); ctx.save(); ctx.fillStyle = 'rgba(12,16,28,.5)'; ctx.fillRect(sx - 13, sy - 27, 26, 23); ctx.fillStyle = '#9aa3ad'; ctx.fillRect(sx - 12, sy - 26, 24, 21); ctx.fillStyle = '#7b848f'; for (let i = 0; i < 7; i++) ctx.fillRect(sx - 12, sy - 24 + i * 3, 24, .9); /* slats */ ctx.fillStyle = 'rgba(255,247,214,.35)'; ctx.fillRect(sx - 12, sy - 26, 24, 1); ctx.restore(); plate(ctx, 'CLOSED', sx, sy - 12); }
  function openSign(ctx, o) { const [sx, sy] = iso(o.x, o.y - .4); plate(ctx, 'OPEN AGAIN', sx, sy - 9, true); } /* low on the door, where the CLOSED plate hung: the owner's line sits above it, never on it */
  // a swing set (two A-frames, a top bar, two seats), with two kids drawn on the seats swinging toward the camera
  function swings(ctx, p, t) { const [ax, ay] = iso(p.x - .9, p.y), [bx, by] = iso(p.x + .9, p.y), Ht = 30; ctx.save(); ctx.lineCap = 'round';
    for (const [fx, fy] of [[ax, ay], [bx, by]]) { ctx.strokeStyle = 'rgba(12,16,28,.5)'; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.moveTo(fx - 5, fy + 2); ctx.lineTo(fx, fy - Ht); ctx.lineTo(fx + 5, fy - 2); ctx.stroke(); ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 2; ctx.stroke(); }
    ctx.strokeStyle = 'rgba(12,16,28,.5)'; ctx.lineWidth = 3.2; ctx.beginPath(); ctx.moveTo(ax, ay - Ht); ctx.lineTo(bx, by - Ht); ctx.stroke(); ctx.strokeStyle = '#facc15'; ctx.lineWidth = 2; ctx.stroke(); /* the top bar catches the light */
    for (let i = 0; i < 2; i++) { const u = (i + 1) / 3, tx = ax + (bx - ax) * u, ty = ay + (by - ay) * u - Ht, sw = Math.sin(t / 620 + i * 2.1), ox = -sw * 3.2, oy = 22 - Math.abs(sw) * 3, seat = [tx + ox, ty + oy];
      ctx.strokeStyle = '#475569'; ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(tx - 3, ty); ctx.lineTo(seat[0] - 3, seat[1]); ctx.moveTo(tx + 3, ty); ctx.lineTo(seat[0] + 3, seat[1]); ctx.stroke();
      const k = p.kids[i]; if (k) personFast(ctx, seat[0], seat[1] + 9, k, t, k.key); ctx.fillStyle = '#1f2937'; ctx.fillRect(seat[0] - 4, seat[1], 8, 1.6); }
    ctx.restore(); }
  // the city crew's bucket truck at the lamp: a white cab and bed, an orange boom up to a bucket with a worker
  function truck(ctx, L, t) { const [sx, sy] = iso(L.x + .9, L.y + .9); ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(sx, sy + 2, 20, 6, 0, 0, 6.3); ctx.fill();
    ctx.fillStyle = 'rgba(12,16,28,.5)'; ctx.fillRect(sx - 19, sy - 15, 38, 15); ctx.fillStyle = '#f1f5f9'; ctx.fillRect(sx - 18, sy - 14, 22, 12); ctx.fillStyle = '#e2e8f0'; ctx.fillRect(sx + 4, sy - 12, 14, 10); ctx.fillStyle = '#334155'; ctx.fillRect(sx + 6, sy - 11, 7, 4); /* bed, cab, window */ ctx.fillStyle = '#f97316'; ctx.fillRect(sx - 18, sy - 7, 36, 2); ctx.fillStyle = '#111827'; for (const wx of [-11, 11]) { ctx.beginPath(); ctx.arc(sx + wx, sy - 1, 3, 0, 6.3); ctx.fill(); }
    const [lx, ly] = iso(L.x, L.y), bk = [lx + 4, ly - 40 + Math.sin(t / 900) * .8]; ctx.strokeStyle = 'rgba(12,16,28,.5)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(sx - 8, sy - 14); ctx.lineTo(bk[0], bk[1] + 6); ctx.stroke(); ctx.strokeStyle = '#fb923c'; ctx.lineWidth = 2.4; ctx.stroke();
    ctx.fillStyle = 'rgba(12,16,28,.5)'; ctx.fillRect(bk[0] - 5, bk[1] - 1, 10, 8); ctx.fillStyle = '#facc15'; ctx.fillRect(bk[0] - 4, bk[1], 8, 6); ctx.fillStyle = '#c68642'; ctx.fillRect(bk[0] - 1.5, bk[1] - 5, 3, 3); ctx.fillStyle = '#f97316'; ctx.fillRect(bk[0] - 2, bk[1] - 2, 4, 2.4); ctx.fillStyle = '#facc15'; ctx.fillRect(bk[0] - 2, bk[1] - 6.4, 4, 1.6); /* the worker in a hard hat */
    ctx.restore(); }
  // a brighter new bulb's pool on the ground under a lamp at night (the lamp is the practical; this is where it lands)
  function pool(ctx, p, t) { const [sx, sy] = iso(p.x, p.y), g = ctx.createRadialGradient(sx, sy, 2, sx, sy, 34); g.addColorStop(0, 'rgba(255,250,232,.34)'); g.addColorStop(.6, 'rgba(255,244,214,.12)'); g.addColorStop(1, 'rgba(255,244,214,0)'); ctx.save(); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(sx, sy, 34, 17, 0, 0, 6.3); ctx.fill(); ctx.restore(); }
  function plaque(ctx, q) { const [sx, sy] = iso(q.x, q.y); ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.beginPath(); ctx.ellipse(sx, sy + 1, 6, 2.4, 0, 0, 6.3); ctx.fill(); ctx.fillStyle = 'rgba(12,16,28,.5)'; ctx.fillRect(sx - 1.6, sy - 12, 3.2, 12); ctx.fillStyle = '#475569'; ctx.fillRect(sx - 1, sy - 12, 2, 12);
    ctx.fillStyle = 'rgba(12,16,28,.5)'; ctx.fillRect(sx - 7.5, sy - 21.5, 15, 10); ctx.fillStyle = '#a16207'; ctx.fillRect(sx - 7, sy - 21, 14, 9); ctx.fillStyle = '#ca8a04'; ctx.fillRect(sx - 6, sy - 20, 12, 7); ctx.fillStyle = '#fde68a'; ctx.fillRect(sx - 6, sy - 20, 12, 1); /* bronze, lit along the top */ ctx.fillStyle = '#713f12'; for (let i = 0; i < 3; i++) ctx.fillRect(sx - 4.5, sy - 18 + i * 1.8, i === 2 ? 5 : 9, .8); ctx.restore(); }
  function draw(list, vis, ctx, now) { if (pc().inside || (pc().W || {}).inside) return; if (!cache || now - cacheT > 1000) { cache = live(); cacheT = now; } const C = cache;
    /* on the facade: after the building (sorted by its far corner, about 3.5 past the door on a 7-wide shop) */
    for (const o of C.closed) { const [sx, sy] = iso(o.x, o.y); if (vis(sx, sy)) list.push({ d: o.x + o.y + 3.8, f: () => shutter(ctx, o) }); }
    for (const o of C.open) { const [sx, sy] = iso(o.x, o.y); if (vis(sx, sy)) list.push({ d: o.x + o.y + 3.8, f: () => openSign(ctx, o) }); }
    for (const P of parks) { const [sx, sy] = iso(P.x, P.y); if (vis(sx, sy)) list.push(P.it || (P.it = { d: P.x + P.y + .1, f: () => swings(ctx, P, performance.now()) })); }
    const lit = night(), W = pc().W; if (lit && W) for (const o of C.lamps) { if (!o.near) Object.defineProperty(o, 'near', { value: (W.props || []).filter((p) => p.t === 'lamp' && Math.hypot(p.x - o.x, p.y - o.y) < 7), enumerable: false }); for (const p of o.near) { const [sx, sy] = iso(p.x, p.y); if (vis(sx, sy)) list.push({ d: p.x + p.y - 3, f: () => pool(ctx, p, now) }); } }
    if (!lit) for (const o of C.crew) { const L = lampOf(o); if (!L) continue; const [sx, sy] = iso(L.x, L.y); if (vis(sx, sy)) list.push({ d: L.x + L.y + 1.4, f: () => truck(ctx, L, now) }); }
    for (const q of C.plaques) { const [sx, sy] = iso(q.x, q.y); if (vis(sx, sy)) list.push({ d: q.x + q.y + .05, f: () => plaque(ctx, q) }); } }
  const lampOf = (o) => o.lamp !== undefined ? o.lamp : (Object.defineProperty(o, 'lamp', { value: ((pc().W || {}).props || []).filter((p) => p.t === 'lamp').sort((a, b) => Math.hypot(a.x - o.x, a.y - o.y) - Math.hypot(b.x - o.x, b.y - o.y))[0] || null, enumerable: false }), o.lamp);
  (self.__pcDL = self.__pcDL || []).push(draw);

  // ---------- the people, and their one line each (through shown.js's stage) ----------
  const people = [], parks = [];
  const drop = (L) => { const i = people.indexOf(L); if (i >= 0) people.splice(i, 1); (L.es || []).forEach((e) => { try { H.unspawn(e); } catch (x) {} }); };
  const speak = (e, t, o, pay, stat) => { o.said = sh(); save(); SH.say(e, t); if (pay) setTimeout(() => { if (H.trust) H.trust(1); if (H.award) H.award(5, pay); }, 2400); /* the line first, then the reward flies to its meter */ if (H.stat) H.stat(stat); if (H.buzz) H.buzz('tap'); };
  function shopTick(me, C) { for (const o of C.open) { const d = Math.hypot(o.x - me.x, o.y - me.y); let L = people.find((p) => p.o === o);
      if (!L && d < 16 && H.spawn) { const ow = H.spawn(o.x + 1.1, o.y + .6, look(o.w + 'own', { kit: look(o.w + 'own', { apron: '#14532d', prop: 'broom' }) })), c1 = H.spawn(o.x - 2.2, o.y + 1.6, look(o.w + 'c1')); if (c1) { c1.path = [[o.x - 1, o.y + .9], [o.x - .2, o.y + .3]]; c1.wait = 1.5; } L = { o, e: ow, es: [ow, c1] }; people.push(L); }
      if (L && d > 22) { drop(L); continue; } if (L && !o.said && d < 3.6 && SH.quiet() && !SH.stage()) speak(L.e, mline('owner', OWNER(o.w), { who: 'owner', place: o.w, topic: 'shop' }), o, 'The shop is back', 'shopBack'); } }
  function parkTick(me, C) { const day = hour() >= 8 && hour() < 19; for (const o of C.park) { const W = pc().W; if (!W) continue; let P = parks.find((p) => p.o === o), d0 = P ? Math.hypot(P.x - me.x, P.y - me.y) : 99;
      if (!P && day) { const g = spot(o); if (g && Math.hypot(g[0] - me.x, g[1] - me.y) < 18) { P = { o, x: g[0], y: g[1], kids: [0, 1].map((i) => look(o.x + ':' + i, { kid: true, s: .8, sit: true, face: -1, key: 'swk' + o.x + o.y + i, kit: look(o.x + ':' + i, { kid: true, sit: true }) })), es: [] }; const pa = H.spawn && H.spawn(g[0] + 1.6, g[1] + 1.1, look(o.y + 'pa', { face: -1 })), kr = H.spawn && H.spawn(g[0] - 1.4, g[1] + 1.6, look(o.y + 'kr', { kid: true })); P.e = pa; P.es = [pa, kr]; if (kr) { kr.path = [[g[0] - 1.4, g[1] + 2.6], [g[0] + .4, g[1] + 2.4], [g[0] - 1.4, g[1] + 1.6]]; kr.wait = 0; kr.keep = 0; } parks.push(P); d0 = Math.hypot(P.x - me.x, P.y - me.y); } }
      if (P && (d0 > 24 || !day)) { parks.splice(parks.indexOf(P), 1); drop(P); continue; } if (P && P.e && !o.said && d0 < 4 && SH.quiet() && !SH.stage()) speak(P.e, mline('parent', PARENT, { who: 'parent', place: 'park', topic: 'park' }), o, 'The park is full again', 'parkBack'); if (P) try { swingTick(P); } catch (e) {} } }
  // the swings are a park in use, not a picture: now and then a kid hops off and runs off across the grass, the seat
  // swings empty a while, and another kid comes running over and takes it (a new kid each time, so it reads as a park
  // full of different families). Two seats, each on its own clock; the walkers are spawned people, cleaned up with the park.
  function swingTick(P) { const t = performance.now(), sw = P.sw || (P.sw = [0, 1].map((i) => ({ st: 'on', at: t + 14000 + i * 9000 + Math.random() * 12000, n: 0 })));
    const seat = (i) => [P.x - .9 + 1.8 * (i + 1) / 3, P.y + .35], edge = (i) => [P.x - 3.2 - i * 1.4, P.y + 4.2 + i * .8];
    const gone = (e) => !e || !e.path || !e.path.length;
    sw.forEach((z, i) => { if (z.st === 'on' && t > z.at) { const sp = seat(i), k = P.kids[i], e = H.spawn && H.spawn(sp[0], sp[1] + .2, look(P.x + ':' + i + ':' + z.n, Object.assign({ kid: true, s: .8 }, k && k.shirt ? { shirt: k.shirt, skin: k.skin } : {})));
        P.kids[i] = null; z.st = 'off'; z.at = t + 7000 + Math.random() * 9000; if (e) { const ed = edge(i); e.path = [[sp[0] - .6, sp[1] + 1.6], ed]; e.wait = 0; e.sp = 1.3; e.mk22w = 'out'; P.es.push(e); z.e = e; } return; } /* hops off and runs for the edge of the grass */
      if (z.st === 'off') { if (z.e && gone(z.e)) { try { H.unspawn(z.e); } catch (x) {} P.es.splice(P.es.indexOf(z.e), 1); z.e = null; } if (t > z.at) { z.n++; const ed = edge(1 - i), sp = seat(i), e = H.spawn && H.spawn(ed[0], ed[1], look(P.x + ':' + i + ':' + z.n, { kid: true, s: .8 }));
          z.st = 'come'; z.at = t + 14000; if (e) { e.path = [[sp[0] - .5, sp[1] + 1.4], sp]; e.wait = 0; e.sp = 1.3; P.es.push(e); z.e = e; } } return; } /* a different kid runs over for the empty seat */
      if (z.st === 'come' && (gone(z.e) || t > z.at)) { const e = z.e, L = look(P.x + ':' + i + ':' + z.n, { kid: true, s: .8 }); if (e) { try { H.unspawn(e); } catch (x) {} P.es.splice(P.es.indexOf(e), 1); }
        P.kids[i] = Object.assign({}, L, { sit: true, face: -1, key: 'swk' + P.x + P.y + i + ':' + z.n, kit: Object.assign({}, L, { sit: true }) }); if (e) { P.kids[i].shirt = e.shirt || L.shirt; P.kids[i].skin = e.skin || L.skin; P.kids[i].kit = Object.assign({}, P.kids[i].kit, { shirt: P.kids[i].shirt, skin: P.kids[i].skin }); }
        z.e = null; z.st = 'on'; z.at = t + 22000 + Math.random() * 26000; if (H.stat && i === 0) H.stat('swingTurn'); } }); } /* the same kid who ran over sits down: their shirt and skin carry to the seat */
  // a grass spot in the park, on the camera's side of its path, for the swings
  function spot(o) { if (o.g !== undefined) return o.g; const W = pc().W; let best = null; for (let y = o.y + 6; y >= o.y + 2 && !best; y--) for (let x = o.x + 5; x <= o.x + 7; x++) { if ((W.props || []).some((p) => Math.hypot(p.x - (x + .5), p.y - (y + .5)) < 1.7)) continue; best = [x + .5, y + .5]; break; } Object.defineProperty(o, 'g', { value: best, enumerable: false }); return best; } /* the grass east of the park's path (world.js: the path runs down x0+3), clear of trees and benches */
  function crewTick(me, C) { if (night()) return; for (const o of C.crew) { const L0 = lampOf(o); if (!L0) continue; const d = Math.hypot(L0.x - me.x, L0.y - me.y); let L = people.find((p) => p.o === o);
      if (!L && d < 16 && H.spawn) { const nb = H.spawn(L0.x - .8, L0.y + 1.2, look(o.x + 'nb')); L = { o, e: nb, es: [nb] }; people.push(L); }
      if (L && d > 22) { drop(L); continue; } if (L && !o.said && d < 4 && SH.quiet() && !SH.stage()) speak(L.e, mline('crew', CREW, { who: 'neighbor', place: 'block', topic: 'lights' }), o, 'New lights on the block', 'lampsFixed'); } }
  // 96 with a face: someone stands at the plaque as you come up (the caller from that day, in their own look, or a
  // neighbor), turns to you and reads it aloud with what it meant to them; then they go on their way
  function plaqueTick(me, C) { for (const q of C.plaques) { const d = Math.hypot(q.x - me.x, q.y - me.y); let L = people.find((p) => p.o === q);
      if (!L && !q.said && d < 14 && H.spawn) { const lk = q.lk ? Object.assign({ face: -1 }, q.lk) : look(q.t + 'pq'), e = H.spawn(q.x + .8, q.y + .7, lk); if (e) { e.face = -1; e.back = true; } L = { o: q, e, es: [e] }; people.push(L); } /* at the plaque, reading it, back to you */
      if (!L) continue; if (d > 22 || (q.said && L.bye && performance.now() > L.bye)) { drop(L); continue; }
      if (!q.said && d < 3 && SH.quiet() && !SH.stage() && L.e) { const e = L.e; e.back = (me.x + me.y) < (e.x + e.y); e.face = Math.sign((me.x - me.y) - (e.x - e.y)) || 1; /* turns to you */
        speak(e, mline('plaque', PLAQUE(q, S.cs || 'Unit'), { who: q.who || 'neighbor', place: q.w, topic: 'plaque', known: q.who ? ['caller'] : [] }), q, 'A plaque where it happened', 'plaqueRead'); L.bye = performance.now() + 14000; setTimeout(() => { if (L.e && people.indexOf(L) >= 0) { L.e.path = [[q.x + 3, q.y + 3.5], [q.x + 6, q.y + 6]]; L.e.wait = 0; } }, 8000); return; } } }
  let M23 = null; import('./marks23.js').then((M) => { M23 = M.installMarks23(H, SH); }).catch(() => {}); /* a family's thank-you at HQ, a shop that gave up on you, the county car (satisfaction 66, 90, 57) */
  const CALM = typeof location !== 'undefined' && /[?&]calm\b/.test(location.search) && !/[?&]shown\b/.test(location.search);
  function tick() { if (M23 && !CALM) try { M23.tick(); } catch (e) {} const me = pc().P; if (CALM || !me || pc().inside || (pc().W || {}).inside) { people.slice().forEach(drop); parks.slice().forEach((P) => { parks.splice(parks.indexOf(P), 1); drop(P); }); return; } const C = cache || live();
    try { shopTick(me, C); } catch (e) {} try { parkTick(me, C); } catch (e) {} try { crewTick(me, C); } catch (e) {} try { plaqueTick(me, C); } catch (e) {} }
  const api = { tick, onCall, _parks: () => parks, live: () => ({ marks: live(), people: people.length, parks: parks.map((P) => ({ x: P.x, y: P.y, kids: P.kids.filter(Boolean).length, sw: (P.sw || []).map((z) => z.st) })) }), state: J, refresh: () => { cache = null; } };
  globalThis.__pcMarks22 = api; return api;
}

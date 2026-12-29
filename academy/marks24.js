// Shown, part four (satisfaction list, show-don't-tell 60): a block you turned around paints over its tags.
//  60  Graffiti walls (the tagged stucco walls city30.js puts up and echoes.js draws) on a block whose trust you've brought up
//      to +5 or better (S.btrust, game.js blockTrust) are cleaned, and a mural goes up where the tag was. The mural is
//      about a case you closed on that block (the marks' own records: a shop back open, a park made safe, new lights, a
//      plaque's priority one, a dog you got home), painted from scratch: a storefront under its awning, swings and a kid,
//      a lamp under a moon, a badge over a heart, a dog with its owner; a block with no case of its own gets a police car
//      under a big sun. The shift it first goes up, the painter is out with a paint can and tells you what it's for (once,
//      on shown.js's stage); after that it's part of the street.
// Loop: the city remembers -> drive the city. Reads block trust, city30's graffiti (S.fixes, kind 'tag': echoes.js's draw
//      asks self.__pcMural for each one), marks22 and shown.js's records; feeds the street, block trust and RP when
//      the painter tells you (+1, 5 RP), and the stat How to Play counts (muralSeen).
// Cheap: each mural is painted once into a cached canvas (a handful per district), then drawn as one image.
//  83  (Mech-AH) A call you worked as two (a co-op partner or squadmate who joined, or who you joined, coop3.js; a
//      classmate's call you joined right, clsjoin.js) leaves both your names on that block's mural, in each player's
//      own world: a block that has a mural gets the two names painted along its foot; one that doesn't gets a new
//      one by the nearest front door, two officers side by side under the sun. The shift it goes up the painter says
//      it's for the two of you (+1 block trust, 5 RP, stat muralTwo).
// Save key: S.j24 = { m: { '<did>:<x>,<y>': { k, sh, said, two: [name, name], tsh, tsaid } } }.
import { mline } from './markline.js';
import { iso } from './world.js';
const pc = () => globalThis.__pc || {};
const hs = (s) => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
const BLK = (x, y) => Math.floor((x - 2) / 11) + ',' + Math.floor((y - 2) / 11); /* game.js blockTrust's blocks */
const WHAT = { two: 'the two of you', shop: 'the shop that reopened', park: 'the park', lamp: 'the new lights', badge: 'the call that was closed here', dog: 'the dog that made it home', car: 'the block' };
const PAINT = (w) => [{ t: 'Block voted on it. It\'s for ' + w + '. You\'re in it, see? Little car, bottom corner.' }, { t: 'Took the tags off first. Three coats. Then this, for ' + w + '.' }, { t: 'Kids picked the colors. It\'s about ' + w + '. Nobody\'s going to tag over this one.', is: 'day' }, { t: 'Painting by the streetlight. Had to finish it tonight. It\'s for ' + w + '.', is: 'night' }];

export function installMarks24(H, SH) {
  const S = H.S, J = () => (S.j24 = S.j24 || { m: {} }), save = () => H.saveS && H.saveS();
  const sh = () => (pc().MEM ? pc().MEM.shiftNo : 0), did = () => (pc().W || {}).did;
  const turned = (x, y) => (((S.btrust || {})[did()] || {})[BLK(x, y)] || 0) >= 5;
  // which case the block's mural is about: the newest mark on the same block
  function caseOf(x, y) { const d = did(), b = BLK(x, y), Z = S.j22 || {}, K = [];
    for (const [k, L] of [['shop', Z.op], ['park', Z.pk], ['lamp', Z.lp], ['badge', Z.pq]]) for (const o of L || []) if (o.did === d && BLK(o.x, o.y) === b) K.push([o.sh || 0, k]);
    for (const c of ((S.j17 || {}).cp || [])) if (c.did === d && c.k === 'pet' && c.x != null && BLK(c.x, c.y) === b) K.push([c.sh || 0, 'dog']);
    K.sort((p, q) => q[0] - p[0]); return K.length ? K[0][1] : 'car'; }
  // ---------- painting, from scratch: a wall-sized panel, one light (the sun or the moon), ink outlines ----------
  const SPR = {};
  function mural(k, seed, two) { const key = k + ':' + (seed % 4) + (two ? ':' + two.join('+') : ''); if (SPR[key]) return SPR[key]; const R = 3, W = 44, Hh = two ? 36 : 30, c = document.createElement('canvas'); c.width = W * R; c.height = Hh * R; const g = c.getContext('2d'); g.scale(R, R); c.lw = W; c.lh = Hh;
    const sky = ['#7dd3fc', '#fda4af', '#c4b5fd', '#fde68a'][seed % 4], night = k === 'lamp';
    g.fillStyle = '#8c8174'; g.fillRect(1, 3, 42, 25); g.fillStyle = night ? '#1e3a8a' : sky; g.fillRect(3, 5, 38, 21); /* the wall, and the painted sky */
    g.fillStyle = night ? '#312e81' : 'rgba(255,255,255,.35)'; g.fillRect(3, 5, 38, 3);
    g.fillStyle = '#4ade80'; g.fillRect(3, 21, 38, 5); g.fillStyle = '#22c55e'; for (let i = 0; i < 9; i++) g.fillRect(4 + i * 4.2, 20.4, 2, 1); /* grass along the bottom */
    if (night) { g.fillStyle = '#fef9c3'; g.beginPath(); g.arc(34, 10, 3, 0, 6.3); g.fill(); g.fillStyle = '#1e3a8a'; g.beginPath(); g.arc(35.3, 9.2, 2.4, 0, 6.3); g.fill(); g.fillStyle = '#fef08a'; [[8, 8], [14, 11], [24, 7], [29, 13]].forEach(([x, y]) => g.fillRect(x, y, 1, 1)); }
    else { g.fillStyle = '#facc15'; g.beginPath(); g.arc(35, 10, 3.4, 0, 6.3); g.fill(); g.strokeStyle = '#facc15'; g.lineWidth = .8; for (let i = 0; i < 8; i++) { const a = i * .785; g.beginPath(); g.moveTo(35 + Math.cos(a) * 4.4, 10 + Math.sin(a) * 4.4); g.lineTo(35 + Math.cos(a) * 6, 10 + Math.sin(a) * 6); g.stroke(); } } /* the one light */
    g.lineWidth = .9; g.strokeStyle = '#1f2937';
    if (k === 'shop') { g.fillStyle = '#f5efe2'; g.fillRect(10, 11, 18, 10); g.strokeRect(10, 11, 18, 10); for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#f8fafc' : '#dc2626'; g.fillRect(9 + i * 3.4, 9, 3.4, 2.6); } g.fillStyle = '#7c2d12'; g.fillRect(17, 14, 4, 7); g.fillStyle = '#16a34a'; g.fillRect(11.5, 13, 4.6, 2); /* awning, door, an OPEN sign in green */ }
    if (k === 'park') { g.strokeStyle = '#dc2626'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(9, 21); g.lineTo(12, 10); g.lineTo(15, 21); g.moveTo(23, 21); g.lineTo(26, 10); g.lineTo(29, 21); g.stroke(); g.strokeStyle = '#facc15'; g.beginPath(); g.moveTo(12, 10); g.lineTo(26, 10); g.stroke(); g.strokeStyle = '#475569'; g.lineWidth = .5; g.beginPath(); g.moveTo(18, 10); g.lineTo(16.5, 17); g.moveTo(21, 10); g.lineTo(19.5, 17); g.stroke(); g.fillStyle = '#ec4899'; g.fillRect(16, 14, 4, 3); g.fillStyle = '#c68642'; g.beginPath(); g.arc(18, 13, 1.4, 0, 6.3); g.fill(); /* a kid swinging high */ }
    if (k === 'lamp') { g.fillStyle = '#475569'; g.fillRect(18, 9, 1.6, 12); g.fillRect(18, 9, 5, 1.2); g.fillStyle = '#fef3c7'; g.beginPath(); g.arc(22.6, 10.6, 1.6, 0, 6.3); g.fill(); g.fillStyle = 'rgba(254,243,199,.45)'; g.beginPath(); g.moveTo(21, 11); g.lineTo(26, 21); g.lineTo(16, 21); g.closePath(); g.fill(); g.fillStyle = '#e2e8f0'; g.fillRect(12, 16, 2.4, 5); g.fillRect(25, 16, 2.4, 5); /* two people walking home under it */ }
    if (k === 'badge') { g.fillStyle = '#ef4444'; g.beginPath(); g.moveTo(19, 20); g.bezierCurveTo(10, 14, 13, 8, 19, 12); g.bezierCurveTo(25, 8, 28, 14, 19, 20); g.fill(); g.stroke(); g.fillStyle = '#eab308'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -1.571 + i * .628, r = i % 2 ? 1.6 : 3.6; g.lineTo(19 + Math.cos(a) * r, 13.5 + Math.sin(a) * r); } g.closePath(); g.fill(); g.stroke(); /* a badge over a heart */ }
    if (k === 'dog') { g.fillStyle = '#92400e'; g.fillRect(12, 16, 9, 3.6); g.fillRect(19.5, 13.5, 3.4, 3.4); g.fillRect(12.5, 19.4, 1.2, 2); g.fillRect(19, 19.4, 1.2, 2); g.fillRect(10.6, 15, 1.6, 1.2); g.fillStyle = '#2563eb'; g.fillRect(25, 12, 3.4, 9); g.fillStyle = '#c68642'; g.beginPath(); g.arc(26.7, 10.6, 1.8, 0, 6.3); g.fill(); g.strokeStyle = '#ef4444'; g.beginPath(); g.moveTo(22, 15); g.lineTo(25.4, 15.6); g.stroke(); /* a dog on a leash, and its person */ }
    if (k === 'car') { g.fillStyle = '#f8fafc'; g.fillRect(10, 15, 18, 5); g.fillStyle = '#111827'; g.fillRect(13, 12, 11, 3.4); g.fillRect(10, 17, 18, 1.2); g.fillStyle = '#1d4ed8'; g.fillRect(16, 11, 2.4, 1.2); g.fillStyle = '#dc2626'; g.fillRect(18.6, 11, 2.4, 1.2); g.fillStyle = '#111827'; [13.5, 24.5].forEach((x) => { g.beginPath(); g.arc(x, 20.4, 1.8, 0, 6.3); g.fill(); }); /* a police car the way a kid paints one */ }
    if (k !== 'car') { g.fillStyle = '#f8fafc'; g.fillRect(31, 22, 7, 2.4); g.fillStyle = '#111827'; g.fillRect(32, 21.4, 4, 1); /* your car, little, bottom corner */ }
    if (k === 'two') { [[14, '#1e3a8a'], [24, '#1e3a8a']].forEach(([x, col], i) => { g.fillStyle = col; g.fillRect(x - 2.4, 12.5, 4.8, 8.5); g.fillStyle = ['#c68642', '#f1c27d'][i]; g.beginPath(); g.arc(x, 10.6, 2, 0, 6.3); g.fill(); g.fillStyle = '#16213d'; g.fillRect(x - 2.2, 8, 4.4, 1.4); g.fillStyle = '#eab308'; g.fillRect(x - .5 + (i ? -1 : 1), 14, 1, 1); }); g.fillStyle = '#1e3a8a'; g.fillRect(16, 14.4, 6, 1.6); /* two officers side by side, arm in arm */ }
    if (two) { g.fillStyle = '#3f2a1c'; g.fillRect(3, 29, 38, 6); g.fillStyle = '#f5efe2'; g.font = '700 4.2px Meridian, system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(two.map((n) => String(n).replace(/^(Cadet|Ofc\.?|Officer)\s+/, '').toUpperCase()).join(' + '), 22, 32.2, 36); } /* both names along its foot (83) */
    g.strokeStyle = '#4a4038'; g.lineWidth = 1; g.strokeRect(1.5, 3.5, 41, 24); SPR[key] = c; return c; }
  // echoes.js asks for each tag it would draw (city30's graffiti, S.fixes): on a turned-around block the mural takes the
  // wall (kept in S.j24, so it stays after the fix record is gone) and echoes draws nothing there
  self.__pcMural = (f) => { if (!f || pc().inside || !turned(f.x, f.y)) return false; const Z = J(), id = did() + ':' + (Math.round(f.x * 2) / 2) + ',' + (Math.round(f.y * 2) / 2); if (!Z.m[id]) { Z.m[id] = { k: caseOf(f.x, f.y), sh: sh(), said: 0 }; save(); cache = null; } return true; };
  let cache = null, cacheT = 0;
  function draw(list, vis, ctx, now) { if (pc().inside || (pc().W || {}).inside) return; if (!cache || now - cacheT > 1000) { const d = String(did()); cache = Object.entries(J().m).filter(([id]) => id.split(':')[0] === d).map(([id, m]) => { const [x, y] = id.split(':')[1].split(',').map(Number); return { x, y, c: mural(m.k, hs(id), m.two) }; }); cacheT = now; }
    for (const o of cache) { const [sx, sy] = iso(o.x, o.y); if (vis(sx, sy)) list.push({ d: o.x + o.y, f: () => ctx.drawImage(o.c, sx - o.c.lw / 2, sy - o.c.lh + 2, o.c.lw, o.c.lh) }); } }
  (self.__pcDL = self.__pcDL || []).push(draw);
  // ---------- the painter, the shift it goes up ----------
  const people = [];
  function tick() { const me = pc().P, W = pc().W; if (!me || !W || pc().inside || W.inside) { people.splice(0).forEach((L) => { try { H.unspawn(L.e); } catch (e) {} }); return; } const Z = J(), n = sh(), d = did();
    for (const L of people.slice()) if (Math.hypot(L.x - me.x, L.y - me.y) > 22 || L.n !== n) { try { H.unspawn(L.e); } catch (e) {} people.splice(people.indexOf(L), 1); }
    for (const id in Z.m) { const m = Z.m[id], tw = m.two && !m.tsaid && m.tsh === n; if (!tw && (m.said || m.sh !== n) || id.split(':')[0] !== String(d)) continue; const [x, y] = id.split(':')[1].split(',').map(Number), dist = Math.hypot(x - me.x, y - me.y); let L = people.find((p) => p.id === id);
      if (!L && dist < 14 && H.spawn) { const e = H.spawn(x + .9, y + .9, { skin: ['#f1c27d', '#c68642', '#8d5524', '#e0ac69'][hs(id) % 4], shirt: '#f5f5f4', pants: '#3b4a5c', face: -1, kit: { shirt: '#f5f5f4', pants: '#3b4a5c', apron: '#93c5fd', prop: 'box' } }); if (e) { e.back = true; } L = { id, e, x, y, n }; people.push(L); } /* in painter's whites with a paint box, facing the wall */
      if (L && L.e && dist < 3.5 && SH.quiet() && !SH.stage()) { { const hm = m.two ? 36 : 30, q = iso(x, y), pe = iso(L.e.x, L.e.y); L.e.barkDy = Math.min(0, (q[1] - hm - 4) - (pe[1] - 40)); setTimeout(() => { if (L.e) L.e.barkDy = 0; }, 6000); } /* the painter's line sits over the mural, never on it (Mech-AH) */ if (tw) { m.tsaid = n; m.said = m.said || n; save(); const e = L.e; e.face = Math.sign((me.x - me.y) - (e.x - e.y)) || 1; const nm = m.two.map((q) => String(q).replace(/^(Cadet|Ofc\.?|Officer)\s+/, '').split(' ')[0]); SH.say(e, mline('mural', [{ t: 'Both names, bottom of the wall: ' + nm[0] + ' and ' + nm[1] + '. The block asked for the two of you.' }, { t: 'The block wanted both of you up here. ' + nm[0] + ' and ' + nm[1] + ', in the corner, for good.' }], { who: 'painter', place: 'the wall', topic: 'mural' })); if (H.stat) H.stat('muralTwo'); if (H.buzz) H.buzz('tap'); setTimeout(() => { if (H.trust) H.trust(1); if (H.award) H.award(5, 'Your names on the mural'); }, 2400); return; } m.said = n; save(); const e = L.e; e.back = (me.x + me.y) < (e.x + e.y); e.face = Math.sign((me.x - me.y) - (e.x - e.y)) || 1;
        SH.say(e, mline('mural', PAINT(WHAT[m.k] || 'the block'), { who: 'painter', place: 'the wall', topic: 'mural' })); if (H.stat) H.stat('muralSeen'); if (H.buzz) H.buzz('tap'); setTimeout(() => { if (H.trust) H.trust(1); if (H.award) H.award(5, 'A mural for the block'); }, 2400); return; } } }
  // 83: a call worked as two leaves both names on the block's mural (or a new one by the nearest front door)
  function together(x, y, a, b) { const W = pc().W; if (!W || W.inside || x == null || !a || !b) return null; const Z = J(), d = did(), bl = BLK(x, y), n = sh();
    let id = Object.keys(Z.m).find((k) => { const [dd, xy] = k.split(':'); const [mx, my] = xy.split(',').map(Number); return dd === String(d) && BLK(mx, my) === bl; });
    if (!id) { const l = (W.lots || []).filter((q) => q.door && q.name).sort((p, q) => Math.hypot(p.door[0] - x, p.door[1] - y) - Math.hypot(q.door[0] - x, q.door[1] - y))[0]; if (!l) return null; const tx = l.door[0] + 1.6, ty = l.door[1] + .5, wk = (W.walk || []).filter((t) => Math.hypot(t[0] + .5 - l.door[0], t[1] + .5 - l.door[1]) > 1.2).sort((p, q) => Math.hypot(p[0] + .5 - tx, p[1] + .5 - ty) - Math.hypot(q[0] + .5 - tx, q[1] + .5 - ty))[0], mx = wk ? wk[0] + .5 : Math.round(tx * 2) / 2, my = wk ? wk[1] + .5 : Math.round(ty * 2) / 2; /* on the sidewalk beside the front door, never in the road */ id = d + ':' + mx + ',' + my; if (!Z.m[id]) Z.m[id] = { k: 'two', sh: n, said: n }; }
    const m = Z.m[id]; m.two = [a, b]; m.tsh = n; m.tsaid = 0; save(); cache = null; if (H.stat) H.stat('coopMural'); return id; }
  const api = { tick, list: () => J().m, turned, caseOf, together };
  globalThis.__pcMarks24 = api; return api;
}

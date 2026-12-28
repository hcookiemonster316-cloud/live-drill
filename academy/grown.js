// Kids you helped grow up (satisfaction 86, Journey21, 2026-12-28). Lazy: loaded by marks23.js. A family whose kid
// brought the crayon thank-you to Patrol HQ (marks23's board cards, the visit you had with them) is not done with you:
// a season of shifts later (8 or more) that kid is a teenager with a first job on your beat, in an apron at the door
// of a cafe, a pizza place or a shop in the district where you met, in the same skin and colours the kid wore at the
// board (kidLook, shared with marks23). Walk past on foot and they call out to you by the thing they drew: once, a line
// picked by talkstate (markline.js mline), +1 block trust and 10 RP. A year after that (another 8 shifts) they are
// still there, now training the new kid, and they nod (no pay: a city that keeps going).
// Loop: a call that went well -> the kid at the board -> a later shift shows what came of them -> the city remembers.
// Reads marks23's cards (S.j23.cards), the lots and walk tiles; feeds the street (a spawned teen through shown's
// stage), block trust, RP and the stats How to Play counts (grownSeen).
// Cheap: one spawned person in range, checked on marks23's tick; nothing per frame.
import { mline } from './markline.js';
const pc = () => globalThis.__pc || {};
const hs = (s) => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
// the kid's own look from the board (marks23 famPlace uses this too): one look for one kid
export function kidLook(c) { const L = c.lk || {}, h = hs(c.kid + c.who); return { shirt: ['#f59e0b', '#22c55e', '#ec4899', '#38bdf8'][h % 4], pants: '#1e3a8a', skin: L.skin || ['#f1c27d', '#c68642', '#8d5524', '#e0ac69'][h % 4], hair: '#2a1b12', sex: /^(Mia|Ava|Zoe|Luna|Rosie)$/.test(c.kid) ? 'f' : 'm' }; }
const FIRST = (k, job) => [{ t: 'Officer, it\'s ' + k + '. The crayon car, at the station? First job. ' + job + '.' }, { t: k + ', from the board at Patrol HQ. Remember the sun I drew? I work here now.' }, { t: 'You look the same. I don\'t. It\'s ' + k + '. My mom says hi.', not: ['tense'] }, { t: 'It\'s ' + k + '. I\'m on the morning shift. Mornings are worse than school.', is: 'morning' }, { t: 'Closing up. It\'s ' + k + ', the crayon kid. Get home safe, okay?', is: 'night' }];
const LATER = (k) => [{ t: 'Training the new kid. Somebody had to train me.' }, { t: 'Still here. Assistant manager. Don\'t tell my mom I said it like that.' }];
const JOBS = { cafe: ['cafe', 'Making the coffee'], pizza: ['pizza', 'Folding boxes'], shop: ['shop', 'Stocking shelves'], books: ['books', 'Shelving books'], diner: ['diner', 'Bussing tables'], laundromat: ['laundromat', 'Folding'] };
export function installGrown(H, SH) {
  const S = H.S, sh = () => (pc().MEM ? pc().MEM.shiftNo : 0), save = () => H.saveS && H.saveS();
  let L = null; // the one in range: { c, e, lot, stage }
  const cards = () => ((S.j23 || {}).cards || []).filter((c) => c.seen && c.kid);
  function lotFor(W, c) { const ls = (W.lots || []).filter((l) => JOBS[l.kind] && l.door); if (!ls.length) return null; return ls[hs(c.kid + c.who + W.did) % ls.length]; }
  function stageOf(c) { const n = sh(), g = (c.gw = c.gw || {}); if (g.d == null) return null; const since = n - (c.seen || 0); return since >= 16 ? 2 : since >= 8 ? 1 : 0; }
  function tick() { const me = pc().P, W = pc().W; if (!me || !W || pc().inside || W.inside || W.did == null) { if (L) drop(); return; }
    if (L) { const e = L.e, d = Math.hypot(e.x - me.x, e.y - me.y); if (d > 26 || L.did !== W.did) { drop(); return; }
      const g = L.c.gw; if (!L.said && !me.inCar && d < 3 && SH && SH.quiet() && !SH.stage()) { L.said = 1; const k = L.c.kid; g['s' + L.st] = sh(); save(); e.face = Math.sign((me.x - me.y) - (e.x - e.y)) || 1; e.wave = true; setTimeout(() => { e.wave = false; }, 1500);
        const line = mline('grown' + L.st, L.st === 1 ? FIRST(k, (JOBS[L.lot.kind] || JOBS.shop)[1]) : LATER(k), { who: k, place: L.lot.name, mood: 'warm', topic: 'grown' }); SH.say(e, line);
        if (L.st === 1) { if (H.stat) H.stat('grownSeen'); if (H.buzz) H.buzz('moment'); setTimeout(() => { if (H.trust) H.trust(1); if (H.award) H.award(10, k + ', all grown up'); }, 1400); } else if (H.stat) H.stat('grownLater'); }
      return; }
    for (const c of cards()) { const g = (c.gw = c.gw || {}); if (g.d == null) { g.d = W.did; save(); } if (g.d !== W.did) continue; const st = stageOf(c); if (!st || g['s' + st]) continue; const l = lotFor(W, c); if (!l) continue; const x = l.door[0] + .5, y = l.door[1] + .9; if (Math.hypot(x - me.x, y - me.y) > 18 || !H.spawn) continue;
      const k = kidLook(c), lk = { shirt: k.shirt, pants: k.pants, skin: k.skin, hair: k.hair, sex: k.sex, age: 'teen', young: 1, face: -1, kit: { shirt: k.shirt, pants: k.pants, hat: 'none', apron: st === 2 ? '#1e3a8a' : '#14532d' } };
      const e = H.spawn(x, y, lk); if (!e) continue; e.path = []; e.wait = 1e9; e.keep = 1; L = { c, e, lot: l, st, did: W.did }; break; } }
  function drop() { if (L && H.unspawn) try { H.unspawn(L.e); } catch (x) {} L = null; }
  return { tick, live: () => (L ? { kid: L.c.kid, st: L.st, x: L.e.x, y: L.e.y, said: !!L.said, at: L.lot.name } : null), drop };
}

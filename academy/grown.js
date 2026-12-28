// Kids you helped grow up (satisfaction 86, Journey21, 2026-12-28). Lazy: loaded by marks23.js. A family whose kid
// brought the crayon thank-you to Patrol HQ (marks23's board cards, the visit you had with them) is not done with you:
// a season of shifts later (8 or more) that kid is a teenager with a first job on your beat, in an apron at the door
// of a cafe, a pizza place or a shop in the district where you met, in the same skin and colours the kid wore at the
// board (kidLook, shared with marks23). Walk past on foot and they call out to you by the thing they drew: once, a line
// picked by talkstate (markline.js mline), +1 block trust and 10 RP. A year after that (another 8 shifts) they are
// still there, now training the new kid, and they nod (no pay: a city that keeps going).
// Loop: a call that went well -> the kid at the board -> a later shift shows what came of them -> the city remembers.
// Reads marks23's cards (S.j23.cards), the lost boy you stayed with (S.gwKids, life.js), city29's changed young people (S.j17.cp), the lots and walk tiles; feeds the street (a spawned teen through shown's
// stage), block trust, RP and the stats How to Play counts (grownSeen).
// Cheap: one check a tick on marks23's clock, at most one person sent a minute; shown.js walks them; nothing per frame.
import { mline } from './markline.js';
const pc = () => globalThis.__pc || {};
const hs = (s) => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
// the kid's own look from the board (marks23 famPlace uses this too): one look for one kid
export function kidLook(c) { const L = c.lk || {}, h = hs(c.kid + c.who); return { shirt: L.shirt || ['#f59e0b', '#22c55e', '#ec4899', '#38bdf8'][h % 4], pants: '#1e3a8a', skin: L.skin || ['#f1c27d', '#c68642', '#8d5524', '#e0ac69'][h % 4], hair: '#2a1b12', sex: L.sex || (/^(Mia|Ava|Zoe|Luna|Rosie)$/.test(c.kid) ? 'f' : 'm') }; }
const FIRST = (k, job) => [{ t: 'Officer, it\'s ' + k + '. The crayon car under the big sun, at the station? First job. ' + job + '.' }, { t: k + ', from the board at Patrol HQ. Remember the sun I drew? I work here now.' }, { t: 'You look the same. I don\'t. It\'s ' + k + ', the sun drawing on your board. My mom says hi.', not: ['tense'] }, { t: 'It\'s ' + k + ', the kid with the sun drawing. Morning shift here now. Mornings are worse than school.', is: 'morning' }, { t: 'Closing up. It\'s ' + k + ', the crayon sun on your board. Get home safe, okay?', is: 'night' }]; /* every opening names the drawing, so you know who they are */
// the other kids you helped (coordinator: not only the board kids): Leo, the boy you stayed with when he lost his mom
// (life.js records him when the family is back together), and a young person from a runaway, juvenile or truancy call
// that ended well (city29's changed people, S.j17.cp kind 'school'). Each opening names what happened, so you know who
const FIRST_LOST = (k, job, at, c) => [{ t: 'Officer, it\'s ' + k + '. I lost my mom' + (at ? ' at ' + at : '') + ' and you found her for me. First job. ' + job + '.' }].concat(c.stay ? [{ t: 'Officer, it\'s ' + k + '. I lost my mom' + (at ? ' at ' + at : '') + ' and you stayed right there with me. First job. ' + job + '.' }, { t: 'It\'s ' + k + '. Red shirt, stroller, you on the radio? That was my mom. I work here now.' }] : [], c.knelt ? [{ t: k + '. You knelt down and said hello when I was lost. My mom still tells that story. First job.', not: ['tense'] }] : []); /* only what you really did that day (life.js records it) */
const FIRST_YOUNG = (k, job, at, what) => [{ t: 'Officer, it\'s ' + k + '. From ' + (at || 'that call') + (what ? ', the ' + what : '') + '. I\'m working now. ' + job + '.' }, { t: k + ', from ' + (at || 'back then') + '. You said it gets better. First job, and it kind of is.' }];
const LATER = (k) => [{ t: 'Training the new kid. Somebody had to train me.' }, { t: 'Still here. Assistant manager. Don\'t tell my mom I said it like that.' }];
const JOBS = { cafe: ['cafe', 'Making the coffee'], pizza: ['pizza', 'Folding boxes'], shop: ['shop', 'Stocking shelves'], books: ['books', 'Shelving books'], diner: ['diner', 'Bussing tables'], laundromat: ['laundromat', 'Folding'] };
export function installGrown(H, SH) {
  const S = H.S, sh = () => (pc().MEM ? pc().MEM.shiftNo : 0), save = () => H.saveS && H.saveS();
  let L = null; // the one sent this shift: { c, lot, st, said }
  const young = () => ((S.j17 || {}).cp || []).filter((x) => x.k === 'school' && x.who && x.sh != null).map((x) => ({ kid: String(x.who).split(' ')[0], who: x.who, seen: x.sh, lk: x.lk, src: 'young', at: x.where, what: String(x.t || '').toLowerCase().replace(/^(a|an|the)\s+/, '').slice(0, 40), gw: x.gw || (x.gw = { d: x.did != null ? x.did : null }) }));
  const cards = () => ((S.j23 || {}).cards || []).filter((c) => c.seen && c.kid).concat((S.gwKids || []).filter((c) => c.kid && c.seen != null), young());
  function lotFor(W, c) { const ls = (W.lots || []).filter((l) => JOBS[l.kind] && l.door); if (!ls.length) return null; return ls[hs(c.kid + c.who + W.did) % ls.length]; }
  function stageOf(c) { const n = sh(), g = (c.gw = c.gw || {}); if (g.d == null) return null; const since = n - (c.seen || 0); return since >= 16 ? 2 : since >= 8 ? 1 : 0; }
  // through shown.js's helper: they come out of the shop door and walk up to you, so the bubble is theirs and you see
  // who it is; the stage holds the radio chatter, chips and cards while they speak; a word back follows
  let sent = 0;
  function tick() { const me = pc().P, W = pc().W, SW = globalThis.__pcShown; if (!me || !W || pc().inside || W.inside || W.did == null || !SW || !SW.helper || me.inCar) return; if (sent && performance.now() - sent < 60000) return;
    for (const c of cards()) { const g = (c.gw = c.gw || {}); if (g.d == null) { g.d = W.did; save(); } if (g.d !== W.did) continue; const st = stageOf(c); if (!st || g['s' + st] || g['q' + st] === sh()) continue; const l = lotFor(W, c); if (!l) continue; const x = l.door[0] + .5, y = l.door[1] + .9; if (Math.hypot(x - me.x, y - me.y) > 9 || !(SH && SH.quiet())) continue;
      const k = kidLook(c), kd = c.kid, lk = { shirt: k.shirt, pants: k.pants, skin: k.skin, hair: k.hair, sex: k.sex, age: 'teen', young: 1, kit: { shirt: k.shirt, pants: k.pants, hat: 'none', apron: st === 2 ? '#1e3a8a' : '#14532d' } };
      const sid = H.sayAs ? H.sayAs('grown_' + kd, { name: kd, icon: '🧑', role: 'Works at ' + l.name, look: lk }) : null, job = (JOBS[l.kind] || JOBS.shop)[1], line = mline('grown' + st, st === 1 ? (c.src === 'lost' ? FIRST_LOST(kd, job, c.at, c) : c.src === 'young' ? FIRST_YOUNG(kd, job, c.at, c.what) : FIRST(kd, job)) : LATER(kd), { who: kd, place: l.name, mood: 'warm', topic: 'grown' });
      g['q' + st] = sh(); sent = performance.now(); L = { c, st, lot: l, did: W.did };
      SW.helper({ who: kd, sid, lk, place: l.name, reply: st === 1 ? 'grown' : null, stay: true, /* she waits at her own shop's door, under its sign */ from: [x, y], line, said: () => { g['s' + st] = sh(); save(); if (L) L.said = 1; if (st === 1) { if (H.stat) H.stat('grownSeen'); } else if (H.stat) H.stat('grownLater'); }, paid: (e) => { if (st === 1) { SW.flySpark(e); /* the spark flies from her to the rank line */ if (H.trust) H.trust(1); if (H.award) H.award(10, kd + ', all grown up'); } }, told: () => {} }); break; } }
  function drop() { L = null; }
  return { tick, cards, reset: () => { sent = 0; L = null; } /* tests: the next one now */, live: () => (L ? { kid: L.c.kid, st: L.st, x: L.lot.door[0] + .5, y: L.lot.door[1] + .9, said: !!L.said, at: L.lot.name } : null), drop };
}

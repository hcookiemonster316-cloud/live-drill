// The city remembers, part five (mechanics 500, mech-t, 2026-12-26). Lazy: loaded by city29.js. One hook (city.js tells
// it how the neighborhood watch meeting went), the weave's shift event and one 3-second look while the street is
// yours; the tags are drawn by echoes.js (S.fixes, kind 'tag'); nothing per frame here.
//
// Item 190, the neighborhood watch you train. The watch meeting (city.js) asks three things; now they stick. Get all
// three right and the watch is trained: every couple of shifts its captain radios a tip (what they saw, where, which way,
// and that they stayed inside), the spot is marked on your map, and walking up to it finds what they saw (15 RP, block
// trust). Tell them to follow or hold someone and the watch goes out untrained: a shift later a member follows someone
// and it turns into a shoving match (district trust -2), and the next meeting is your chance to retrain them. Reads the
// meeting and conduct's rule (report, never confront); feeds leads on the map, block and district trust, and RP.
//
// Item 193, graffiti abatement. Fresh tags go up on walls by the district's businesses (drawn in the world). Walk up to one
// between calls and log it: photograph it with a scale, note the time and place, request cleanup. Public works cleans it
// (the clean wall stays a week), and three logs of the same crew's tag open a case: the detectives match the hand and
// it ends with a talk with the family instead of a court date. Painting over it yourself loses the evidence; leaving it
// leaves it. Reads the walls of the district and your logs; feeds echoes.js's fixes, the prevention report, RP and the
// Gazette.
//
// Loop: drive the city -> the city remembers -> your career grows.
import { MB } from './mechb.js';

const pc = () => (typeof window !== 'undefined' && window.__pc) || {};
const shNow = () => (pc().MEM ? pc().MEM.shiftNo : 0);
const shuf = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = (a) => a[Math.floor(Math.random() * a.length)];
let H = null, TK = null;
const X = () => (H.S.c30 = H.S.c30 || { w: {}, tip: null, tg: {}, ask: {}, sd: {} });
const beat = (fn, o) => H.PACE.beat(() => { try { fn(); } catch (e) {} }, o || {});
const radio = (w, t) => { try { pc().radio(w, t); } catch (e) {} };
const jot = (t) => { try { pc().jot(t); } catch (e) {} };
const blk = (x, y) => Math.floor((x - 2) / 11) + ',' + Math.floor((y - 2) / 11);
const didNow = () => (pc().W || {}).did;
function bump(did, k, n) { const S = H.S; S.btrust = S.btrust || {}; const d = (S.btrust[did] = S.btrust[did] || {}); d[k] = Math.max(-10, Math.min(10, (d[k] || 0) + n)); }
function fly() { try { const p = pc(), f = document.querySelector('.dlgPanel') || document.getElementById('radio'), to = document.getElementById('hRank'); if (p.flySpark && f && to) p.flySpark(f, to); } catch (e) {} }
const ok = () => { try { H.PREM.buzz('ok'); } catch (e) {} };
const stat = (k) => { const S = H.S; S.stat = S.stat || {}; S.stat[k] = (S.stat[k] || 0) + 1; };
const lots = () => ((pc().W || {}).lots || []).filter((l) => l.name && l.door);

// ------------------------------------------------------------------ 190: the watch you train
export function onWatch(did, oks, place) { const Z = X(), n = oks.filter(Boolean).length, all = n === oks.length && n >= 3, loose = !oks[2]; const W0 = Z.w[did];
  Z.w[did] = { t: all ? 'trained' : loose ? 'loose' : 'part', sh: shNow(), place: String(place || 'the watch').slice(0, 40), tip: W0 && W0.tip || 0 }; if (all) stat('watchTrain'); H.saveS();
  setTimeout(() => jot(all ? '🏘️ The watch at ' + place + ' is trained: report, never confront. Their tips will come to you.' : loose ? '🏘️ The watch at ' + place + ' left thinking they can follow or hold people. That rarely ends well.' : '🏘️ The watch at ' + place + ' is close. Get it all right at the next meeting and they\'ll start sending you tips.'), 2400); }
const DESC = ['someone in a dark hoodie trying car doors', 'two people checking porches for packages', 'someone with a flashlight looking into parked cars', 'someone cutting through backyards with a bag'];
const FOUND = ['a car door pried open and a dropped screwdriver', 'an opened package box tossed behind a hedge', 'a smashed side window and glass on the curb', 'a cut gate latch and fresh shoe prints in the mud'];
function watchShift() { const Z = X(), did = didNow(), w = Z.w[did], sh = shNow(); if (!w) return;
  if (w.t === 'loose' && sh > w.sh && !w.hit) { w.hit = sh; w.t = 'retrain'; const S = H.S; S.trust[did] = Math.max(0, (S.trust[did] == null ? 50 : S.trust[did]) - 2); stat('watchTrouble'); H.saveS();
    beat(() => { radio('Dispatch', 'Units be advised, a watch member from ' + w.place + ' followed someone two blocks and it turned into a shoving match. Both okay.'); setTimeout(() => jot('🏘️ The watch needs retraining. The next watch meeting is your chance: report, never confront.'), 2600); }, { any: true, after: 16, key: 'c30w' }); return; }
  if (w.t === 'trained' && sh - (w.tip || 0) >= 2 && !(Z.tip && Z.tip.sh === sh)) { const L = shuf(lots()); if (L.length < 2) return; const a = L[0], b = L[1], i = Math.floor(Math.random() * DESC.length); w.tip = sh;
    let ds = null; try { ds = pc().doorSpot && pc().doorSpot(a); } catch (e) {} Z.tip = { x: ds ? ds[0] + .7 : a.door[0] + .5, y: ds ? ds[1] + .3 : a.door[1] + 1, name: a.name, i, sh, did }; /* on the sidewalk by the door, where you can stand and pick it up */ H.saveS();
    beat(() => { radio('Watch captain Rosa', 'Officer, the watch saw ' + DESC[i] + ' behind ' + a.name + ', headed toward ' + b.name + '. We stayed inside and called it in.'); try { pc().PINGS.push({ x: Z.tip.x, y: Z.tip.y, t: performance.now(), c: '#a78bfa' }); } catch (e) {} setTimeout(() => jot('🏘️ The watch\'s tip is marked on your map: behind ' + a.name + '.'), 1800); }, { any: true, after: 40, key: 'c30t' }); } }
// satisfaction 52 (Mech-AC): what the watch saw is really there, a thing on the ground at the spot (the screwdriver by
// the pried door, the torn box, the glass, the cut padlock), painted once; walk up and pick it up (E, the action button
// or a tap, through the cues), and it goes in your report. Ignored, it's still there until the shift ends.
const THING = ['Pick up the dropped screwdriver', 'Pick up the torn package box', 'Bag the broken glass', 'Pick up the cut padlock'];
const ART = []; function thingArt(i) { if (ART[i]) return ART[i]; const c = document.createElement('canvas'); c.width = 20; c.height = 12; const g = c.getContext('2d'), R = (col, x, y, w, h) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  R('rgba(0,0,0,.35)', 2, 9, 16, 2);
  if (i === 0) { R('#1f2937', 3, 6, 9, 2); R('#9ca3af', 4, 6, 7, 1); R('#facc15', 12, 5, 5, 3); R('#a16207', 12, 7, 5, 1); R('#fef08a', 13, 5, 2, 1); }
  else if (i === 1) { R('#1f2937', 4, 3, 12, 7); R('#b45309', 5, 4, 10, 5); R('#d97706', 5, 4, 10, 1); R('#78350f', 9, 4, 2, 5); R('#fbbf24', 3, 2, 5, 2); R('#e5e7eb', 12, 6, 3, 2); }
  else if (i === 2) { R('#bfdbfe', 4, 7, 2, 1); R('#e0f2fe', 7, 6, 3, 2); R('#93c5fd', 11, 8, 2, 1); R('#f8fafc', 14, 7, 2, 1); R('#bae6fd', 9, 9, 3, 1); R('#ffffff', 8, 6, 1, 1); }
  else { R('#1f2937', 6, 4, 8, 6); R('#9ca3af', 7, 5, 6, 4); R('#d1d5db', 7, 5, 6, 1); R('#1f2937', 9, 1, 1, 4); R('#6b7280', 12, 2, 1, 3); R('#4b5563', 10, 7, 1, 2); R('#78350f', 15, 9, 3, 1); R('#78350f', 2, 9, 3, 1); }
  return (ART[i] = c); }
function tipCue() { const Z = X(), T = Z.tip, C = (H.cues && H.cues()) || pc().CUES; if (!T || T.done || T.cue === shNow() || T.did !== didNow() || T.sh !== shNow() || !C) return !!(C || !T); T.cue = shNow();
  C.add({ id: 'c30tip', x: T.x, y: T.y, icon: '🔦', label: THING[T.i] || THING[0], tag: 'What the watch saw', w: 1, ttl: 1e9, seenR: 9, kind: 'touch', remember: false, col: '#c4b5fd',
    art: (ctx, x, y, t) => { const a = thingArt(T.i); ctx.drawImage(a, x - 15, y - 14, 30, 18); if (Math.sin(t / 420) > .9) { ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.fillRect(x + 2, y - 7, 1, 1); } },
    act: () => found(T) }); return true; }
function found(T) { if (!T || T.done) return; T.done = 1; stat('watchTip'); stat('watchTipPick'); bump(T.did, blk(T.x, T.y), 1); H.saveS(); ok(); H.beep(660, .07, 'triangle', .035); setTimeout(() => H.beep(990, .1, 'triangle', .035), 90);
  jot('🔦 Behind ' + T.name + ': ' + FOUND[T.i] + ', right where the watch said. Bagged for your report.'); beat(() => { H.award(15, 'A trained watch\'s tip paid off'); fly(); H.beep(990, .1, 'triangle', .035); }, { any: true, after: .6, pay: true, key: 'c30f' }); }
function tipTick(me) { const Z = X(), T = Z.tip; if (!T || T.done || T.did !== didNow() || T.sh !== shNow()) return; if (tipCue()) return; if (Math.hypot(me.x - T.x, me.y - T.y) > 3) return; found(T); } /* without the cues (a host without them), walking up finds it as before */

// ------------------------------------------------------------------ 193: graffiti
const CREW = ['VEX', 'KOI', 'NOMAD', 'ZEST'];
function seed() { const Z = X(), did = didNow(), sh = shNow(); if (did == null || Z.sd[did] === sh) return; Z.sd[did] = sh; const S = H.S; S.fixes = S.fixes || [];
  if (S.fixes.some((f) => f.k === 'tag' && f.did === did && f.rep === 0) || Math.random() > .55) { H.saveS(); return; }
  const l = pick(lots()); if (!l) return; const crew = Math.random() < .7 ? CREW[did % CREW.length] : pick(CREW);
  S.fixes.push({ k: 'tag', x: l.door[0] + 1.3, y: l.door[1] - .3, did, at: Date.now(), t: 0, done: 0, rep: 0, where: l.name, crew }); while (S.fixes.length > 24) { const i = S.fixes.findIndex((f) => f.rep !== 0); S.fixes.splice(i >= 0 ? i : 0, 1); } H.saveS(); }
function tagTick(me) { const Z = X(), did = didNow(), f = (H.S.fixes || []).find((q) => q.k === 'tag' && q.rep === 0 && q.did === did && Math.hypot(q.x - me.x, q.y - me.y) < 2.4); if (!f || (self.__pcMural && self.__pcMural(f))) return; /* a block that painted over its tag (marks24.js) has nothing to report */ const key = f.at + ''; if (Z.ask[key] === shNow()) return; Z.ask[key] = shNow(); H.saveS();
  beat(() => H.ackChip('📷 Log the tag on the wall by ' + f.where, () => logTag(f)), { key: 'c30g', after: 1 }); }
export function logTag(f) { const p = pc(), Z = X(); if (!p.dialogue) return;
  const right = () => { f.rep = 1; f.t = 0; f.at = Date.now(); stat('tagLog'); const n = (Z.tg[f.crew] = (Z.tg[f.crew] || 0) + 1); H.saveS(); H.award(6, 'Graffiti logged'); fly(); ok();
    setTimeout(() => radio('Dispatch', 'Copy, ' + (H.S.cs || 'unit') + '. Public works has the graffiti by ' + f.where + '. Photo\'s in the log.'), 1600); if (n === 3) caseOpen(f.crew); };
  const L = [['narr', 'Fresh paint on the wall by ' + f.where + ': ' + f.crew + ' in red and blue, still tacky at the edges.'],
    ['choice', shuf([{ t: 'Photograph it with a scale, log the time and place, request cleanup', fx: right, reply: [['narr', 'Wide shot, close shot, your pen beside the letters for size. Logged.']] },
      { t: 'Paint over it yourself tonight so nobody has to look at it', fx: () => { f.rep = 1; f.done = Date.now(); stat('tagPainted'); H.saveS(); }, reply: [['narr', 'It\'s gone, and so is the evidence: no photo, nothing to match the next one to.']] },
      { t: 'Leave it alone. It\'s only paint, and nobody got hurt by it', fx: () => {}, reply: [['narr', 'You walk on. By the weekend there are two more tags beside it.']] }]), 'What do you do with it?']];
  p.dialogue(L, () => {}, { kicker: 'GRAFFITI · ' + String(f.where).toUpperCase(), ts: { kind: 'street', place: f.where, mood: 'calm', cast: {} } }); }
function caseOpen(crew) { stat('tagCase'); const G = (H.S.gzB = H.S.gzB || []), hd = 'Tag Spree Ends After Officer\'s Logs'; if (!G.some((x) => x[0] === hd)) { G.push([hd, 'Three photographed logs of the ' + crew + ' tag led detectives to one young artist. The family, the shop owners and the youth center are working out the cleanup together.']); while (G.length > 3) G.shift(); } H.saveS();
  beat(() => { radio('Det. Sgt. Rourke', 'Your three logs of the ' + crew + ' tag match. Same hand, same route home from school. It ends with a talk with the family and a cleanup, not a court date.'); H.award(40, 'Your graffiti logs opened a case'); fly(); ok(); }, { pay: true, any: true, after: 8, key: 'c30c' }); }

function tick() { const p = pc(), me = p.P, W = p.W; if (!H || !me || !W || p.inside || p.curCall || (p.streetFree && !p.streetFree(true)) || (typeof document !== 'undefined' && document.hidden)) return; seed(); tipTick(me); tagTick(me); }

export function install(h) { H = h;
  import('./city31.js').then((m) => m.install(h)).catch(() => {}); /* shops thrive, a safe route to school (mech-t) */
  if (typeof self !== 'undefined') self.__pcWatch = (did, oks, place) => { try { onWatch(did, oks, place); } catch (e) {} };
  const w = pc().WV && pc().WV(); if (w && w.on) w.on('shift', () => { try { watchShift(); seed(); } catch (e) {} });
  if (!TK) TK = setInterval(() => { try { tick(); } catch (e) {} }, 3000);
  Object.assign(MB, { c30: { X, onWatch, watchShift, tipTick, tipCue, found, thingArt, seed, tagTick, logTag, caseOpen, tick } });
  return MB.c30; }

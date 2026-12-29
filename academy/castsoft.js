// The sergeant's soft side, revealed slowly (satisfaction 257, Journey22, 2026-12-28). Lazy: loaded by mates.js.
// Whoever you ride with, Castillo is the sergeant: roll call, the radio, the hearing when you get it wrong. Over a
// career of clean shifts she lets you see a little more, five small moments, in order, three or more shifts apart, and
// only while your record is clean (a wrong choice pending or on file in the last three shifts puts her back behind the
// desk; shown2.js/sours.js has her arms folded outside the station instead). Each happens outside Patrol HQ on foot:
// she steps out of the door and stands beside you (shown.js helper: the street holds its chips and chatter while she
// speaks), says one thing she wouldn't say at roll call, and you answer; she answers what you said.
//   1  She kept your first report, spelling and all.
//   2  Two coffees "by mistake", one handed to you (she carries it).
//   3  After dark: she counts every unit back in, every night.
//   4  Her brother Marco used to wait out here for her after nights (canon.js: eleven years ago).
//   5  Her door is open. Not the sergeant's door; hers.
// And one inside (Journey23), any time after the coffee, three or more clean shifts after the last: walk into Patrol HQ
// and she is at the desk in the watch commander's office with the bottom drawer open (the lore's snack drawer, 'I counted
// these'); talk to her and she hands you one. Same pay, flown from where she sits. rooms.js SEATS places her.
// Pays each time: +2 trust with her (partners.js S.pmem.castillo: her rides, her case and her ending read it) and 10 RP,
// flown from her to the meter (her pips when she's your partner, else the rank line).
// Loop: choose how (a clean record) -> the city remembers (the sergeant does) -> your career grows (her trust opens her
// story). Reads conduct (S.cond), the HQ lot, the hour; feeds the street (shown.js), partner trust, RP, castbook's
// Castillo sheet (her flaw reads as softening) and the stat How to Play counts (castSoft).
// Save key: S.cs257 = { n, sh, in (shift of the inside one) }. Cheap: one check a few seconds, on foot near HQ only; nothing per frame.
import { SEATS } from './rooms.js';
const pc = () => globalThis.__pc || {};
const shNow = () => (pc().MEM ? pc().MEM.shiftNo : 0);
export const MOMENTS = [
  { k: 'report', line: 'Cadet. I kept your first report. Spelling and all. Don\'t let it go to your head.', reply: [{ k: 'bad', t: () => '"Was it that bad?"', back: 'It was honest. That\'s rarer than good spelling.' }, { k: 'see', t: () => '"Can I see it?"', back: 'When you make sergeant. Not before.' }] },
  { k: 'coffee', kit: { prop: 'coffee' }, line: 'Here. Black. I didn\'t buy it for you. I bought two by mistake.', reply: [{ k: 'two', t: () => '"Two by mistake?"', back: 'Every night this week. Drink it before it\'s cold.' }, { k: 'thanks', t: () => '"Thank you, Sergeant."', back: 'Don\'t make it a thing.' }] },
  { k: 'count', night: true, line: 'I count every unit back in. Every night. You\'re the sixth tonight.', reply: [{ k: 'who', t: () => '"Who\'s still out?"', back: 'Pike and Navarro. They\'re always last. I wait anyway.' }, { k: 'wait', t: () => '"You don\'t have to wait up for us."', back: 'I know. I do it anyway.' }] },
  { k: 'brother', line: 'My brother used to wait out here for me after nights. Coffee, bad jokes. That\'s all. Go home.', reply: [{ k: 'name', t: () => '"What was his name?"', back: 'Marco. He\'d have liked you. He liked people who listen.' }, { k: 'told', t: () => '"Thank you for telling me."', back: '(a long breath) Go home, Cadet. Get some sleep.' }] },
  { k: 'door', line: 'My door\'s open. Not the sergeant\'s door. Mine. I mean it.', reply: [{ k: 'remember', t: () => '"I\'ll remember that."', back: 'Good. I don\'t say it twice.' }, { k: 'mine', t: () => '"Same goes for mine, Sergeant."', back: '(she almost smiles) Noted.' }] }];
const GAP = 3, FIRST = 3;
// the next moment that has earned its place (exported for the test)
export function due(S, sh, hour) { const Z = S.cs257 || { n: 0, sh: -99 }; if (Z.n >= MOMENTS.length || sh < FIRST || sh - Z.sh < GAP) return null; const C = S.cond || {};
  if ((C.pending || []).length || (C.file || []).some((f) => (f.sh || 0) >= sh - GAP)) return null; const m = MOMENTS[Z.n]; if (m.night && !(hour >= 19 || hour < 6)) return null; return m; }
// inside: the drawer (exported for the test)
export const INSIDE = { see: 'The watch commander\'s office. Castillo has the bottom drawer of the desk open: beef jerky in rows, and an index card on top that says I COUNTED THESE.', line: '(she tips the open drawer toward you) Take one. I\'ll count one less.',
  reply: [{ t: '"You keep a snack drawer?"', back: 'For cadets who skip dinner to finish a report. Which is all of you.' }, { t: '"Thank you, Sergeant."', back: 'Don\'t make it a thing. Go finish your report.' }], look: 'She closes the drawer. The card goes back on top, face up.' };
export function dueIn(S, sh) { const Z = S.cs257 || { n: 0, sh: -99 }; if (Z.in != null || Z.n < 2 || sh - Z.sh < GAP) return false; const C = S.cond || {}; return !(C.pending || []).length && !(C.file || []).some((f) => (f.sh || 0) >= sh - GAP); }
let H = null, T = 0, busy = false;
function tick() { const me = pc().P, W = pc().W, SW = globalThis.__pcShown, S = H.S; if (busy || !me || !W || pc().inside || W.inside || me.inCar || !SW || !SW.helper || !SW.addReply) return;
  const hq = (W.lots || []).find((l) => l.kind === 'hq' && l.door); if (!hq || Math.hypot(hq.door[0] + .5 - me.x, hq.door[1] + .9 - me.y) > 10) return;
  const sh = shNow(), m = due(S, sh, pc().hourNow ? pc().hourNow() : 12); if (!m) return; const sp = (pc().speakerOf && pc().speakerOf('castillo')) || {}, look = sp.look || { shirt: '#1e3a8a', pants: '#1f2937', hair: '#1c1917', skin: '#c68642', sex: 'f' };
  const lk = Object.assign({}, look, { kit: Object.assign({}, look, m.kit || {}) }); SW.addReply('cs_' + m.k, m.reply); busy = true;
  const ok = SW.helper({ who: 'Sgt. Castillo', sid: 'castillo', lk, place: 'Patrol HQ', from: [hq.door[0] + .5, hq.door[1] + .9], stay: true, line: m.line, reply: 'cs_' + m.k,
    said: () => { const Z = (S.cs257 = S.cs257 || { n: 0, sh: -99 }); Z.n++; Z.sh = sh; H.stat && H.stat('castSoft'); H.saveS && H.saveS(); busy = false; },
    paid: (e) => { const pm = (S.pmem = S.pmem || {}), c = (pm.castillo = pm.castillo || { t: 60, log: [] }); c.t = Math.min(100, c.t + 2); const V = pc().VAR, p = V && V.partner && V.partner(); try { SW.flySpark(e, p && p.k === 'castillo' ? 'hPtn' : undefined); } catch (x) {} if (H.award) H.award(10, 'The sergeant, off the record'); H.saveS && H.saveS(); },
    told: () => { busy = false; } });
  if (!ok) busy = false; }
function inside(st) { const P = pc(), S = H.S, sh = shNow(); if (!dueIn(S, sh) || !P.dialogue) return; const id = 'castillo'; let paid = false;
  const opts = INSIDE.reply.map((r) => ({ t: r.t, keepT: 1, fx: () => { paid = true; }, reply: [[id, r.back]] }));
  P.dialogue([['narr', INSIDE.see], [id, INSIDE.line, { ks: { topic: 'kindness', place: 'Patrol HQ' } }], ['choice', opts, 'Answer the sergeant', { noIdle: 1 }], ['narr', INSIDE.look]], () => { if (!paid) return; const Z = (S.cs257 = S.cs257 || { n: 0, sh: -99 }); Z.in = sh; Z.sh = sh; const pm = (S.pmem = S.pmem || {}), c = (pm.castillo = pm.castillo || { t: 60, log: [] }); c.t = Math.min(100, c.t + 2); H.stat && H.stat('castSoft'); H.stat && H.stat('castSoftIn'); H.saveS && H.saveS();
    setTimeout(() => { const V = P.VAR, p = V && V.partner && V.partner(), SW = globalThis.__pcShown; try { if (SW && SW.flySpark) SW.flySpark(st, p && p.k === 'castillo' ? 'hPtn' : undefined); } catch (x) {} if (H.award) H.award(10, 'The sergeant, off the record'); try { if (P.PREM) P.PREM.buzz('ok'); } catch (x) {} }, 450); /* flown from her desk once the talk is off the screen */ },
    { kicker: 'PATROL HQ · OFF THE RECORD', ts: { kind: 'office', place: 'Patrol HQ', mood: 'warm', cast: { [id]: { name: 'Sgt. Castillo', want: 'to look after a cadet without it looking like it', fear: 'being thought soft', hides: 'that she stocks the drawer herself' } } }, set: { kind: 'office', at: 'Patrol HQ', who: id } }); }
export function install(h) { H = h; SEATS.push((I, lot) => (lot && lot.kind === 'hq' && H && dueIn(H.S, shNow()) ? [{ id: 'castillo_in', name: 'Sgt. Castillo', icon: '🎖', look: Object.assign({ shirt: '#1e3a8a', pants: '#1f2937', hair: '#1c1917', skin: '#c68642', sex: 'f' }, ((pc().speakerOf && pc().speakerOf('castillo')) || {}).look || {}), at: [[16, 3], [14, 3], [16, 4]], act() { inside(this); } }] : null)); /* at her desk in the watch commander's office, only while the moment is due */ setInterval(() => { try { tick(); } catch (e) { busy = false; } }, 2500); globalThis.__pcCastSoft = { MOMENTS, due, dueIn, INSIDE, inside, tick, reset: () => { busy = false; } }; return globalThis.__pcCastSoft; }

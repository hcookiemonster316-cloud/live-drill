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
// And four inside (Journey23 the drawer; Journey24 the series): walk into Patrol HQ when one is due and she is in the
// watch commander's office with the thing in her hands: the snack drawer ('I counted these'), her brother's spider plant,
// next week's ride-along roster with your name going on it in pen, the scanner turned low after dark. Each after one
// more moment outside, three or more clean shifts after the last; talk to her, she answers what you said. Same pay,
// flown from where she sits. rooms.js SEATS places her.
// Pays each time: +2 trust with her (partners.js S.pmem.castillo: her rides, her case and her ending read it) and 10 RP,
// flown from her to the meter (her pips when she's your partner, else the rank line).
// Loop: choose how (a clean record) -> the city remembers (the sergeant does) -> your career grows (her trust opens her
// story). Reads conduct (S.cond), the HQ lot, the hour; feeds the street (shown.js), partner trust, RP, castbook's
// Castillo sheet (her flaw reads as softening) and the stat How to Play counts (castSoft).
// Save key: S.cs257 = { n, sh, in (shift of the first inside one), ins (inside moments had) }. Cheap: one check a few seconds, on foot near HQ only; nothing per frame.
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
// inside (Journey23; a series, Journey24): four moments in the watch commander's office, in order, each three or more clean
// shifts after the last moment anywhere and each after one more of the moments outside (the drawer after the coffee, the
// plant after the night count, the roster after her brother, the scanner after her door), so inside and outside take turns.
// Each is staged: she has the thing in her hands on the office set (pz: her arms and the prop; storycine body's pz[2]).
export const INSIDES = [
  { k: 'drawer', need: 2, pz: ['hold', null, 'box'], see: 'The watch commander\'s office. Castillo has the bottom drawer of the desk open: beef jerky in rows, and an index card on top that says I COUNTED THESE.', line: '(she tips the open drawer toward you) Take one. I\'ll count one less.',
    reply: [{ t: '"You keep a snack drawer?"', back: 'For cadets who skip dinner to finish a report. Which is all of you.' }, { t: '"Thank you, Sergeant."', back: 'Don\'t make it a thing. Go finish your report.' }], look: 'She closes the drawer. The card goes back on top, face up.' },
  { k: 'plant', need: 3, pz: ['hold', null, 'plant'], see: 'Castillo is at the office window with a spider plant, watering it from a paper coffee cup.', line: '(she keeps her eyes on the plant) It was my brother\'s. Eleven years. It has outlived two desks and a captain.',
    reply: [{ t: '"It looks happy."', back: 'It looks stubborn. Runs in the family.' }, { t: '"Marco\'s?"', back: 'Marco\'s. He said I needed one thing in here that wasn\'t paper.' }], look: 'She sets the plant back in the sun and gives it a quarter turn, the way she must every night.' },
  { k: 'roster', need: 4, pz: ['hold', null, 'clipboard'], see: 'Castillo has next week\'s ride-along roster on a clipboard, a pen in her teeth.', line: '(she writes your name in the slot beside the best training officer in the building) Don\'t make me look bad.',
    reply: [{ t: '"Why me?"', back: 'Your reports. Nobody reads reports. I do.' }, { t: '"I won\'t, Sergeant."', back: 'I know. That\'s why it\'s in pen.' }], look: 'She hangs the clipboard back on its nail, your name facing out.' },
  { k: 'scanner', need: 5, night: true, pz: ['cross', 'cross'], see: 'The office lights are off. Castillo sits with the scanner turned low, listening to the night.', line: 'Some nights I can\'t go home until the board goes quiet. You either, I see.',
    reply: [{ t: '"Is it quiet yet?"', back: 'Almost. Pike and Navarro just cleared. Sit, if you want.' }, { t: '"Goodnight, Sergeant."', back: 'Goodnight, Cadet. Drive safe. I\'ll hear it if you don\'t.' }], look: 'The scanner clicks. She turns it down one more notch and doesn\'t get up.' }];
export const INSIDE = INSIDES[0];
const insN = (Z) => (Z.ins != null ? Z.ins : Z.in != null ? 1 : 0); /* saves from before the series counted one moment in Z.in */
// the next inside moment that has earned its place, or null (exported for the test)
export function nextIn(S, sh, hour) { const Z = S.cs257 || { n: 0, sh: -99 }, m = INSIDES[insN(Z)]; if (!m || (Z.n || 0) < m.need || sh - Z.sh < GAP) return null; const C = S.cond || {}; if ((C.pending || []).length || (C.file || []).some((f) => (f.sh || 0) >= sh - GAP)) return null; if (m.night && hour != null && !(hour >= 19 || hour < 6)) return null; return m; }
export function dueIn(S, sh, hour) { return !!nextIn(S, sh, hour); }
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
function inside(st) { const P = pc(), S = H.S, sh = shNow(), m = nextIn(S, sh, P.hourNow ? P.hourNow() : 12); if (!m || !P.dialogue) return; const id = 'castillo'; let paid = false;
  const opts = m.reply.map((r) => ({ t: r.t, keepT: 1, fx: () => { paid = true; }, reply: [[id, r.back]] }));
  const pose = ['fx', () => { const stg = P.SC && P.SC.stageOn, spr = stg && stg.body && stg.body(id, 7, m.pz); if (spr) { const keep = stg.crowd || null; stg.mo = (now, cast) => { if (keep) try { keep(now, cast); } catch (e) {} const c = cast.find((e) => e[8] === id); if (c) c[0] = spr; return null; }; } return null; }]; /* the drawer, the plant, the clipboard in her hands on the set */
  P.dialogue([pose, ['narr', m.see], [id, m.line, { ks: { topic: 'kindness', place: 'Patrol HQ' } }], ['choice', opts, 'Answer the sergeant', { noIdle: 1 }], ['narr', m.look]], () => { if (!paid) return; const Z = (S.cs257 = S.cs257 || { n: 0, sh: -99 }); Z.ins = insN(Z) + 1; if (Z.in == null) Z.in = sh; Z.sh = sh; const pm = (S.pmem = S.pmem || {}), c = (pm.castillo = pm.castillo || { t: 60, log: [] }); c.t = Math.min(100, c.t + 2); H.stat && H.stat('castSoft'); H.stat && H.stat('castSoftIn'); H.saveS && H.saveS();
    setTimeout(() => { const V = P.VAR, p = V && V.partner && V.partner(), SW = globalThis.__pcShown; try { if (SW && SW.flySpark) SW.flySpark(st, p && p.k === 'castillo' ? 'hPtn' : undefined); } catch (x) {} if (H.award) H.award(10, 'The sergeant, off the record'); try { if (P.PREM) P.PREM.buzz('ok'); } catch (x) {} }, 450); /* flown from her desk once the talk is off the screen */ },
    { kicker: 'PATROL HQ · OFF THE RECORD', ts: { kind: 'office', place: 'Patrol HQ', mood: 'warm', cast: { [id]: { name: 'Sgt. Castillo', want: 'to look after a cadet without it looking like it', fear: 'being thought soft', hides: m.k === 'plant' ? 'how much she misses her brother' : m.k === 'scanner' ? 'that she waits up for every unit' : 'that she stocks the drawer herself' } } }, set: { kind: 'office', at: 'Patrol HQ', who: id } }); }
export function install(h) { H = h; SEATS.push((I, lot) => (lot && lot.kind === 'hq' && H && dueIn(H.S, shNow(), pc().hourNow ? pc().hourNow() : 12) ? [{ id: 'castillo_in', name: 'Sgt. Castillo', icon: '🎖', look: Object.assign({ shirt: '#1e3a8a', pants: '#1f2937', hair: '#1c1917', skin: '#c68642', sex: 'f' }, ((pc().speakerOf && pc().speakerOf('castillo')) || {}).look || {}), at: [[16, 3], [14, 3], [16, 4]], act() { inside(this); } }] : null)); /* at her desk in the watch commander's office, only while the moment is due */ setInterval(() => { try { tick(); } catch (e) { busy = false; } }, 2500); globalThis.__pcCastSoft = { MOMENTS, due, dueIn, nextIn, INSIDE, INSIDES, inside, tick, reset: () => { busy = false; } }; return globalThis.__pcCastSoft; }

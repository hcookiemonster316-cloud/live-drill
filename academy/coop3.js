// Co-op, part two (mechanics 500, mech-x, 2026-12-27). Lazy: loaded by coop2.js.
//
// Item 289, join a call in progress. A squadmate or your co-op partner working a call shows on the street with their
// lights on (presence st 'call'). Walk or drive up to them while you're free and one chip offers to join as the
// second officer. You arrive into the scene with a role to pick (take the side they can't see, put yourself on the
// air, or the plausible mistake of starting your own questions), your name shows on their call card as on scene
// (net.assist, the same record backup uses), and you both get backup credit: the assist on your record (and the
// squad shelf's backed-up-a-squadmate cup), partner points, and 10 RP for a role done right. Reads presence and
// coop.js partners; feeds the shelf, partner points and the two-person arrest below.
//
// Item 300, co-op cuffing. When someone holds cover at your arrest, the arrest plays it: a real cadet on your call
// (who joined or answered your backup), a department unit, or a classmate you called (classmates.js), and a clean
// double-lock with cover on is a two-person arrest: a debrief row and 5 RP for you, partner points with a co-op
// partner, +1 trust with a classmate. It pays the technique (one covers, one cuffs), never the arrest count.
// Reads the cuffing game (game.js cuffGame through c.cuffQ) and the backup unit; feeds the debrief and trust.
//
// Loop: take a call -> choose how to handle it -> your career grows, together. Cheap: one 2 s tick reading the
// presence list already in memory; the cuffing line is one node in the arrest's script.
import { MB } from './mechb.js';

const pc = () => (typeof window !== 'undefined' && window.__pc) || {};
const shNow = () => (pc().MEM ? pc().MEM.shiftNo : 0);
let H = null;
const CM = () => pc().CMH || null, net = () => { const c = CM(); return c && c.net; };
const sq = () => { const c = CM(); return (c && c.COMMS && c.COMMS.squad) || null; };
const toast = (t) => { try { pc().toast(t); } catch (e) {} };
const ding = (a, b) => { try { H.PREM.buzz('ok'); } catch (e) {} H.beep(a || 587, .05, 'triangle', .03); setTimeout(() => H.beep(b || 880, .08, 'triangle', .03), 90); };
const later = (f, key) => { try { H.PACE.beat(f, { pay: true, after: 1, key }); } catch (e) { f(); } };
const partner = (uid) => { try { return !!(pc().COOP && pc().COOP.partnerOf(uid)); } catch (e) { return false; } };
/* others in memory carry rx/ry (drawn) beside the record's x/y */
const ox = (o) => (o.rx != null ? o.rx : o.x), oy = (o) => (o.ry != null ? o.ry : o.y);
const mine = (uid, o) => { const s = sq(); return (s && o && o.g === s.code) || partner(uid); };

// ------------------------------------------------------------------ 289: join a call in progress
const ASKED = {}; let JOIN = null;
// 83, the other world: a co-op partner or squadmate on your call as the second officer (net.assist points at you);
// when your call clears with them there, both names go on this block's mural in your world too
let HOSTJ = null;
function hostTick() { const p = pc(), c = CM(), cur = p.curCall; if (cur && cur.x != null && c && c.others) { const me = c.myUid, k = Object.keys(c.others).find((u) => c.others[u] && c.others[u].a === me && mine(u, c.others[u])); if (k) HOSTJ = { c: cur, x: cur.x, y: cur.y, n: c.others[k].c || 'Partner' }; return; }
  if (HOSTJ && !cur) { const h = HOSTJ; HOSTJ = null; try { const M = globalThis.__pcMarks24; if (M && M.together) M.together(h.x, h.y, H.S.lname || H.S.cs || 'You', h.n); } catch (e) {} } }
/* the squadmates and partners on a call near you right now */
export function nearCalls() { const p = pc(), c = CM(), o = (c && c.others) || {}; if (!p.P) return []; return Object.keys(o).filter((k) => o[k] && o[k].st === 'call' && mine(k, o[k]) && ox(o[k]) != null && Math.hypot(ox(o[k]) - p.P.x, oy(o[k]) - p.P.y) < 6); }
function offerTick() { const p = pc(); if (JOIN || p.curCall || p.inside || !p.P) return; const ks = nearCalls(); for (const k of ks) { const key = k + ':' + shNow(); if (ASKED[key]) continue; ASKED[key] = 1; const o = CM().others[k];
  try { H.PACE.beat(() => H.ackChip('🚓 ' + (o.c || 'Your squadmate') + ' is on a call. Join as the second officer', () => join(k)), { after: 1, key: 'joincall', now: true }); } catch (e) {} return; } }
export function join(uid) { const p = pc(), c = CM(), o = c && c.others && c.others[uid], n = net(); if (!o || o.st !== 'call') { toast('🚓 They\'ve already cleared that call.'); return false; } if (p.curCall || JOIN) return false; /* a chip that waited in line can outlast the call */ JOIN = { uid, c: o.c, t: Date.now() };
  try { if (n) n.assist(uid); } catch (e) {} H.stat('joinCall'); try { pc().late.radio(H.S.cs, 'Show me on scene with ' + (o.c || 'the unit') + '.'); } catch (e) {}
  const id = (() => { try { return p.sayAs('joinmate', { name: o.c || 'Cadet', icon: '🚓', role: 'Cadet on a call · ' + (sq() && o.g === sq().code ? 'your squad' : 'your partner') }); } catch (e) { return 'narr'; } })();
  const pay = () => { try { const M = globalThis.__pcMarks24; if (M && M.together && p.P) M.together(p.P.x, p.P.y, H.S.lname || H.S.cs || 'You', o.c || 'Partner'); } catch (e) {} /* both names on this block's mural (83) */ H.stat('assists'); if (sq() && o.g === sq().code) H.stat('sqAssist'); try { pc().COOP.ptAdd(uid, 5); } catch (e) {} later(() => { try { H.award(10, 'joined ' + (o.c || 'a call') + ' in progress'); } catch (e) {} toast('🚓 Second officer on ' + (o.c || 'their') + '\'s call. The assist is on both your records.'); ding(); }, 'joinpay'); };
  p.dialogue([[id, 'Glad you\'re here. I\'ve got it in hand, but I could use a second officer.', { ks: { topic: 'joining a call', place: 'their call' } }],
    ['choice', [{ t: 'Take the side they can\'t watch, and keep eyes on hands', fx: () => { JOIN.role = 'cover'; pay(); }, reply: [[id, 'Good. Stay there. I\'ll keep talking.']] },
      { t: 'Radio dispatch that you\'re on scene with them, then stand by', fx: () => { JOIN.role = 'radio'; pay(); }, reply: [[id, 'Thanks. Now dispatch knows there are two of us.']] },
      { t: 'Walk in and start asking your own questions', fx: () => { JOIN.role = 'talk'; H.stat('joinTalkOver'); }, reply: [[id, 'Hold on. One officer talks, the other covers. Right now that\'s me talking.'], ['castillo', '(over the radio) When you join a call, ask the lead what they need first. Two voices at once is how people get confused.']] }], 'Joining their call']],
  () => {}, { kicker: 'CO-OP · SECOND OFFICER', ts: { kind: 'street', place: 'their call', mood: 'tense', cast: { joinmate: { name: o.c || 'Cadet', want: 'a second officer who covers without taking over', fear: 'two officers talking over each other', hides: 'that the call is harder than it looks' } } } }); return true; }
function joinTick() { if (!JOIN) return; const p = pc(), o = CM() && CM().others && CM().others[JOIN.uid]; const gone = !o || o.st !== 'call' || !p.P || Math.hypot(ox(o) - p.P.x, oy(o) - p.P.y) > 12 || Date.now() - JOIN.t > 300000;
  if (gone || p.curCall) { try { const n = net(); if (n) n.assist(null); } catch (e) {} JOIN = null; } }

// ------------------------------------------------------------------ 300: co-op cuffing
/* who's holding cover on this call: a cadet on scene with you, the backup unit, or a classmate */
export function coverOf(c) { const p = pc(), C = CM(), o = (C && C.others) || {}, u = C && C.myUid; if (u && p.P) { const k = Object.keys(o).find((k2) => o[k2] && o[k2].a === u && ox(o[k2]) != null && Math.hypot(ox(o[k2]) - p.P.x, oy(o[k2]) - p.P.y) < 10); if (k) return { who: o[k].c || 'Your partner', uid: k }; }
  const b = c && c.aiBk; if (b && b.arrived) return { who: String(b.name || 'Your cover').replace(/ \(.*\)/, ''), cls: c.clsR && /^cls_/.test(b.n || '') ? c.clsR.id : null }; return null; }
export function cuffLines(c) { if (!c || !c.procDone || !c.procDone.cuffs || c.cuff2) return []; const cv = coverOf(c); if (!cv) return []; c.cuff2 = Object.assign({ q: c.cuffQ }, cv); H.stat('cuff2');
  return [['narr', cv.who + ' held cover the whole time, eyes on hands, while you cuffed. Two officers, one job each.']]; }
function cuffEnd(c) { if (!c || !c.cuff2 || c._cf2) return; c._cf2 = 1; const k = c.cuff2; if (k.q !== 2) return; H.stat('cuff2Clean');
  (c.mbRows = c.mbRows || []).push(['🔗', 'Two-person arrest', 0, 0, k.who + ' covered and you cuffed clean: +5 RP.']);
  if (k.uid) { try { pc().COOP.ptAdd(k.uid, 3); } catch (e) {} } if (k.cls && MB.cls && MB.cls.thank) MB.cls.thank(k.cls);
  later(() => { try { H.award(5, 'two-person arrest with ' + k.who); } catch (e) {} ding(); }, 'cuff2pay'); }

// ------------------------------------------------------------------ wiring
let TK = 0;
export function install(h) { H = h;
  if (!MB._cp3) { MB._cp3 = 1; const m0 = MB.mir; MB.mir = function (c) { let r = []; try { r = m0 ? m0.apply(this, arguments) : []; } catch (e) {} return [['fx', () => { try { return cuffLines(c); } catch (e) { return []; } }]].concat(r || []); }; }
  { const EP = pc().EP; if (EP && EP.afterCall && !EP._cp3) { const a0 = EP.afterCall; EP.afterCall = function (c, done) { try { cuffEnd(c); } catch (e) {} return a0.call(this, c, done); }; EP._cp3 = 1; } }
  if (!TK) TK = setInterval(() => { try { offerTick(); joinTick(); hostTick(); } catch (e) {} }, 2000);
  MB.coop3 = { asked: ASKED, nearCalls, join, coverOf, cuffLines, cuffEnd, get JOIN() { return JOIN; }, get HOSTJ() { return HOSTJ; } }; return MB.coop3; }

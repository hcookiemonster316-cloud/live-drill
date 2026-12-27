// Squads, part two (mechanics 500, mech-w, 2026-12-27). Lazy: loaded by squad2.js.
//
// Item 262, rally on me. On a big call (priority 1 or an operation) with a squadmate on shift in your district, the
// call card (the MDT) has one more row: Rally on me. It puts your rally marker out (the same backup marker squadmates
// already see), dispatch calls it in your squad's callsign, and every squadmate who reaches the marker in time is a
// hand on scene: they get 15 RP and a shelf point, you get 10 RP a hand (up to three) at the end of the call and a
// debrief row. Reads the call card (mechb.js MB.cad) and the presence records; feeds RP, the debrief and the squad
// shelf (mmo/sq/{code}/ry/{caller}/{uid}).
//
// Item 267, the case review vote. After a rally with hands on scene, each of you names one thing that went right:
// the approach, the radio or the talk. Agree and the shelf gets two points each and 10 RP; disagree and Castillo
// turns it into a short debrief, where saying what the other one saw pays. Reads the rally; feeds the shelf and RP
// (mmo/sq/{code}/vt/{rally}/{uid}).
//
// Item 272, lend a tool. In the squad room, lend one piece of your gear to a squadmate for the day: it's off your
// belt for the shift (its perk goes with it), they get a chip, and wearing it gives them its perk for their shift.
// Their thanks reach you: 5 RP and shelf points for your role. Reads items.js and the locker perks (game.js
// refreshGear through spend.js's perks); feeds the squad shelf (mmo/sq/{code}/ln/{to}/{from}).
//
// Item 273, the squad photo. After a big squad night (a rally answered, the squad agreeing on a review), one chip
// offers photo mode; the shot you take is framed with the emblem, the squad's name and callsign, hangs on the squad
// room's photo wall and goes to every member's wall and their locker's keepsakes (a small copy at mmo/sq/{code}/ph).
// Reads photo mode and the squad room; feeds the HQ space.
//
// Loop: take a call -> choose how to handle it -> your career grows, with your squad. Squads are training: sim rounds
// only. Cheap: squad2.js's 3 s tick, listeners only while in a squad, nothing per frame.
import { MB } from './mechb.js';
import { itemById, PERK_TEXT } from './items.js';

const pc = () => (typeof window !== 'undefined' && window.__pc) || {};
const shNow = () => (pc().MEM ? pc().MEM.shiftNo : 0);
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[m]);
let H = null;
const Q = () => MB.sq2;
const CM = () => pc().CMH || null, net = () => { const c = CM(); return c && c.net; };
const sq = () => { const c = CM(); return (c && c.COMMS && c.COMMS.squad) || null; };
const me = () => { const c = CM(); return c && c.myUid; };
const path = (p) => 'mmo/sq/' + sq().code + '/' + p;
const csOf = (u) => { const s = sq(); return (s && s.m && s.m[u] && s.m[u].c) || 'A squadmate'; };
const day = () => new Date().toISOString().slice(0, 10).replace(/-/g, '');
const now0 = () => { const c = CM(); try { return c && c.N0 ? c.N0() : Date.now(); } catch (e) { return Date.now(); } };
const rkey = (uid, t) => String(uid).replace(/[^a-zA-Z0-9]/g, '').slice(0, 24) + '_' + Math.floor(t / 1000).toString(36);
const toast = (t) => { try { pc().toast(t); } catch (e) {} };
const ding = (a, b) => { try { H.PREM.buzz('ok'); } catch (e) {} H.beep(a || 587, .05, 'triangle', .03); setTimeout(() => H.beep(b || 880, .08, 'triangle', .03), 90); };
const chip = (label, go, key, after) => { try { H.PACE.beat(() => H.ackChip(label, go), { after: after || 2, key }); } catch (e) {} };
const N = () => (H.S.sqNight = H.S.sqNight && H.S.sqNight.sh === shNow() ? H.S.sqNight : { sh: shNow(), n: 0, asked: 0 });

// ------------------------------------------------------------------ 262: rally on me
const big = (c) => !!c && c.accepted && (c.prio === 1 || !!c.ops);
export function rallyRow(c) { if (!sq() || !big(c)) return ''; const s2 = Q(); if (c.rally) { const n = Object.keys(c.rally.hands).length; return '<div class="ccRow" id="ccRally"><i>RALLY</i><div>' + (n ? n + ' hand' + (n > 1 ? 's' : '') + ' on scene · +' + Math.min(3, n) * 10 + ' RP at the end' : 'Called · your squad sees the marker') + '</div></div>'; }
  const on = s2 ? s2.onNow().length : 0; if (!on) return ''; return '<div class="ccRow" id="ccRally"><i>SQUAD</i><div><button type="button" class="ghost" data-rally="1">🚓 Rally on me · ' + on + ' on shift</button></div></div>'; }
export function rally() { const p = pc(), c = p.curCall, n = net(), s = sq(), u = me(); if (!c || c.rally || !n || !s || !u || !big(c)) return false;
  const x = Math.max(0, Math.min(150, Math.round((c.x != null ? c.x : p.P.x) * 10) / 10)), y = Math.max(0, Math.min(150, Math.round((c.y != null ? c.y : p.P.y) * 10) / 10));
  c.rally = { t: Date.now(), k: null, hands: {} }; try { n.backup({ x, y, l: ('Squad rally: ' + (s.i.g || '') + ' · ' + (c.title || '')).slice(0, 48) }); } catch (e) {}
  try { n.post(n.sqChatPath(s.code), { c: H.S.cs, m: '🚓 Rally on me: ' + String(c.where || 'the call').slice(0, 60) + '. Look for the blue marker.' }); } catch (e) {}
  H.stat('sqRally'); const cs = Q() ? Q().callsign() : ''; try { p.late.radio('Dispatch', (cs ? cs + ' units' : 'Squad units') + ', ' + H.S.cs + ' is calling a rally at ' + (c.where || 'the call') + '. Roll to the marker.'); } catch (e) {} ding(523, 784);
  setTimeout(() => { try { const W = p.W; n.gget('mmo/' + W.did + '/' + H.S.shift + '/p/' + u + '/b').then((v) => { if (v && v.t && c.rally) c.rally.k = rkey(u, v.t); }).catch(() => {}); } catch (e) {} }, 800);
  row(c); return true; }
function row(c) { const el = typeof document !== 'undefined' && document.getElementById('ccRally'); if (el) el.outerHTML = rallyRow(c) || '<span hidden></span>'; }
function arrivals(v) { const c = pc().curCall; if (!c || !c.rally || !v) return; Object.keys(v).forEach((u) => { if (c.rally.hands[u] || !(v[u] >= c.rally.t - 60000)) return; c.rally.hands[u] = 1; H.stat('sqRallyIn');
  toast('🚓 ' + csOf(u) + ' answered your rally and is on scene. +10 RP a hand at the end of the call.'); ding(659, 988); row(c); night(); }); }
function rallyEnd(c) { if (!c || !c.rally || c._sqr) return; c._sqr = 1; const n = net(), hands = Object.keys(c.rally.hands), k = Math.min(3, hands.length);
  try { if (!c.backup && n) n.backup(null); if (n && sq()) n.grm(path('ry/' + me())); } catch (e) {}
  if (!k) return; (c.mbRows = c.mbRows || []).push(['🚓', 'Rally', 0, 0, hands.map(csOf).join(', ') + (hands.length > 1 ? ' answered' : ' answered') + ' your rally: +' + k * 10 + ' RP.']);
  try { H.PACE.beat(() => { try { H.award(k * 10, 'rally: ' + k + ' hand' + (k > 1 ? 's' : '')); } catch (e) {} ding(); }, { pay: true, after: 1, key: 'sqrpay' }); } catch (e) {}
  if (c.rally.k) offerVote(c.rally.k, hands.map(csOf).join(' and '), hands); }
/* the other side: reach a squadmate's rally marker in time */
function answerTick() { const s = sq(), u = me(), n = net(), p = pc(), o = (CM() && CM().others) || {}; if (!s || !u || !n || !p.P) return; const A = (H.S.sqRy = H.S.sqRy || {}), t0 = now0();
  for (const k in o) { const v = o[k]; if (!v || v.g !== s.code) continue; const b = v.b, live = b && /^Squad rally/.test(b.l || '') && b.t && t0 - b.t < 240000;
    if (live) { const key = rkey(k, b.t); if (!A[key] && Math.hypot(b.x - p.P.x, b.y - p.P.y) < 5) { A[key] = { from: k, c: v.c, at: Date.now(), sh: shNow() }; trim(A); H.saveS(); try { n.gset(path('ry/' + k + '/' + u), n.TS); } catch (e) {}
        H.stat('sqRallyAns'); toast('🚓 On scene for ' + (v.c || 'your squadmate') + '\'s rally. +15 RP.'); try { H.award(15, 'answered a squad rally'); } catch (e) {} ding(659, 988); night(); } }
    for (const key in A) { const r = A[key]; if (r.from !== k || r.vo) continue; const still = live && rkey(k, b.t) === key; if (!still || Date.now() - r.at > 240000) { r.vo = 1; H.saveS(); offerVote(key, r.c || csOf(k), [k]); } } } }
const trim = (A) => { const ks = Object.keys(A); if (ks.length > 12) ks.sort((a, b) => A[a].at - A[b].at).slice(0, ks.length - 12).forEach((k) => delete A[k]); };

// ------------------------------------------------------------------ 267: the case review vote
export const PICK = { scene: ['The approach', 'The approach: how we came in and set up'], radio: ['The radio', 'The radio: everyone knew where everyone was'], talk: ['The talk', 'The talk: how we spoke to the people there'] };
function offerVote(key, withCs, uids) { const V = (H.S.sqVt = H.S.sqVt || {}); if (V[key]) return; V[key] = { w: withCs, u: uids, at: Date.now() }; const ks = Object.keys(V); if (ks.length > 10) delete V[ks[0]]; H.saveS();
  chip('🗳 Review with ' + withCs + ': what went right?', () => openVote(key), 'sqvote', 3); }
export function openVote(key) { const p = pc(), V = (H.S.sqVt || {})[key]; if (!V || V.mine) return; const opts = Object.keys(PICK).map((k) => ({ t: PICK[k][1], fx: () => cast(key, k), reply: [['narr', 'Your pick is in. ' + V.w + ' makes theirs on their own screen.']] }));
  p.dialogue([['narr', 'A minute by the cars after the rally. Each of you names one thing that went right, without hearing the other first.', { ks: { topic: 'squad review', place: (p.W && p.W.D && p.W.D.name) || 'the street' } }], ['choice', opts, 'What went right?']], () => {}, { kicker: 'SQUAD REVIEW', ts: { kind: 'street', place: 'by the cars', mood: 'warm', cast: {} } }); }
const VL = {};
export function cast(key, v) { const n = net(), V = (H.S.sqVt || {})[key]; if (!n || !sq() || !V || !PICK[v]) return false; V.mine = v; H.saveS(); H.stat('sqVote'); try { n.gset(path('vt/' + key + '/' + me()), v); } catch (e) {}
  if (VL[key]) return true; const T = setTimeout(() => { if (VL[key]) { VL[key](); delete VL[key]; } }, 600000);
  VL[key] = n.gon(path('vt/' + key), (all) => { try { if (result(key, all)) { clearTimeout(T); setTimeout(() => { if (VL[key]) { VL[key](); delete VL[key]; } }, 0); } } catch (e) {} }); return true; }
export function result(key, all) { const V = (H.S.sqVt || {})[key], u = me(); if (!V || V.done || !all || !all[u]) return false; const others = Object.keys(all).filter((k) => k !== u && PICK[all[k]]); if (!others.length) return false;
  V.done = 1; H.saveS(); const ov = all[others[0]], who = csOf(others[0]);
  if (others.every((k) => all[k] === V.mine)) { H.stat('sqAgree'); if (Q()) Q().bonus(2); try { H.PACE.beat(() => { try { H.award(10, 'squad review: same page'); } catch (e) {} toast('🤝 Same page: ' + who + ' named ' + PICK[V.mine][0].toLowerCase() + ' too. +2 shelf points.'); ding(); }, { pay: true, after: 1, key: 'sqagree' }); } catch (e) {} night(); return true; }
  const p = pc(), mine = PICK[V.mine][0].toLowerCase(), theirs = PICK[ov][0].toLowerCase(), fx = () => { H.stat('sqTalk'); if (Q()) Q().bonus(1); try { H.award(5, 'squad review: talked it through'); } catch (e) {} ding(); };
  p.dialogue([['narr', who + ' named ' + theirs + '. You named ' + mine + '.', { ks: { topic: 'squad review', place: 'by the cars' } }], ['castillo', 'Two of you saw two different things go right. That isn\'t an argument. That\'s a debrief.'],
    ['choice', [{ t: 'Say why ' + mine + ' made the difference', fx, reply: [['castillo', 'Good. Now say what ' + who + ' saw, in their words. Both go in the review.']] }, { t: 'Say ' + who + '\'s pick made yours work', fx, reply: [['castillo', 'That\'s it. One thing set up the other. Write both down.']] }], 'Castillo is listening.']],
  () => {}, { kicker: 'SQUAD REVIEW · TWO VIEWS', ts: { kind: 'street', place: 'by the cars', mood: 'warm', cast: { castillo: { name: 'Castillo', want: 'a review where both views get said', fear: 'a squad that argues instead of learning', hides: 'that she liked both answers' } } } }); return true; }

// ------------------------------------------------------------------ 272: lend a tool
const lendable = () => { const S = H.S; return Object.keys(S.items || {}).map(itemById).filter((it) => it && it.slot && it.perk && Object.keys(it.perk).length).slice(0, 10); };
const perkTxt = (it) => Object.keys(it.perk || {}).map((k) => (PERK_TEXT[k] ? PERK_TEXT[k](it.perk[k]) : '')).filter(Boolean).join(', ');
let LG = null;
function lendHtml() { const S = H.S, ms = Q() ? Q().mates() : []; if (!ms.length) return ''; const L = S.sqLent, d0 = day();
  let body = ''; if (L && L.d === d0) body = '<p class="wkLine">📦 You lent ' + esc(L.c) + ' your ' + esc((itemById(L.g) || {}).name || 'gear') + ' today' + (L.thanked ? ' · they said thanks' : ' · it\'s off your belt this shift') + '.</p>';
  else { const its = lendable(); if (!its.length) return ''; body = '<p class="wkLine">Lend a piece of gear for the day. It leaves your belt for the shift; they get its perk, you get their thanks and shelf points.</p><div class="lgItems">' + its.map((it) => '<button type="button" data-lg="' + esc(it.id) + '" class="' + (LG === it.id ? 'on' : '') + '">' + esc(it.icon) + ' ' + esc(it.name) + '<small>' + esc(perkTxt(it)) + '</small></button>').join('') + '</div>' +
    (LG ? '<p class="lkSum">To whom?</p><div class="lgItems">' + ms.map((m) => '<button type="button" data-lt="' + esc(m.uid) + '">' + esc(m.c || 'Cadet') + '</button>').join('') + '</div>' : ''); }
  return '<h3 class="srH">Lend gear</h3><div class="lgBox">' + body + '</div>'; }
export function lend(g, to) { const S = H.S, n = net(), it = itemById(g); if (!n || !sq() || !it || !(S.items || {})[g] || to === me() || !(sq().m || {})[to]) return false; const d0 = day(); if (S.sqLent && S.sqLent.d === d0) return false;
  try { n.gset(path('ln/' + to + '/' + me()), { g, c: S.cs, d: d0, t: n.TS }); } catch (e) {} S.sqLent = { to, g, d: d0, sh: shNow(), c: csOf(to) }; H.saveS(); H.stat('sqLendOut'); try { pc().refreshGear(); } catch (e) {}
  toast('📦 Lent your ' + it.name + ' to ' + csOf(to) + '. It\'s off your belt for the shift.'); ding(523, 659); lenderWatch(); return true; }
let LW = null;
function lenderWatch() { const S = H.S, L = S.sqLent, n = net(); if (LW) { LW(); LW = null; } if (!L || L.d !== day() || L.thanked || !n || !sq()) return;
  LW = n.gon(path('ln/' + L.to + '/' + me()), (v) => { if (!v || !v.k || L.thanked) return; L.thanked = 1; H.saveS(); H.stat('sqLend'); const it = itemById(L.g) || { name: 'gear' };
    try { H.PACE.beat(() => { try { H.award(5, 'lent gear to a squadmate'); } catch (e) {} toast('🤝 ' + L.c + ' thanked you for the ' + it.name + '.'); ding(); }, { pay: true, after: 1, key: 'sqlendty' }); } catch (e) {} if (LW) { const f = LW; LW = null; setTimeout(f, 0); } }); }
function loansIn(v) { const S = H.S, n = net(); if (!v || !n || !sq()) return; const d0 = day();
  Object.keys(v).forEach((from) => { const r = v[from]; if (!r || r.d !== d0) { try { n.grm(path('ln/' + me() + '/' + from)); } catch (e) {} return; } const it = itemById(r.g); if (!it || r.k || S.sqLoanSeen === from + r.d) return; S.sqLoanSeen = from + r.d; H.saveS();
    chip('📦 ' + r.c + ' lent you their ' + it.name + ' for the shift', () => take(from, r), 'sqloan', 2); }); }
export function take(from, r) { const S = H.S, n = net(), it = itemById(r.g); if (!it || !n || !sq()) return false; S.sqLoan = { g: r.g, sh: shNow(), from, c: r.c }; H.saveS(); try { n.gset(path('ln/' + me() + '/' + from + '/k'), true); } catch (e) {} H.stat('sqLoanIn'); try { pc().refreshGear(); } catch (e) {}
  toast('📦 ' + it.name + ' on your belt this shift: ' + perkTxt(it) + '. ' + r.c + ' gets your thanks.'); ding(659, 988); return true; }
/* the perk totals: a borrowed item adds its perk for your shift; one you lent out takes it away for yours */
function perkWrap() { const SP = pc().SPEND; if (!SP || SP._sq3) return; SP._sq3 = 1; const p0 = SP.perks; SP.perks = function () { const out = p0 ? Object.assign({}, p0.apply(this, arguments)) : {}; try { const S = H.S, sh = shNow(), worn = Object.values(S.gear || {});
    const add = (it, k) => Object.keys(it.perk).forEach((p) => { out[p] = (out[p] || 0) + it.perk[p] * k; });
    if (S.sqLoan && S.sqLoan.sh === sh) { const it = itemById(S.sqLoan.g); if (it && it.perk && worn.indexOf(it.id) < 0) add(it, 1); }
    if (S.sqLent && S.sqLent.sh === sh) { const it = itemById(S.sqLent.g); if (it && it.perk && worn.indexOf(it.id) >= 0) add(it, -1); } } catch (e) {} return out; }; }
function lendWire(m) { m.querySelectorAll('[data-lg]').forEach((b) => { b.onclick = () => { LG = LG === b.dataset.lg ? null : b.dataset.lg; H.beep(660, .03, 'triangle', .02); lendRe(m); }; });
  m.querySelectorAll('[data-lt]').forEach((b) => { b.onclick = () => { if (lend(LG, b.dataset.lt)) { LG = null; lendRe(m); } }; }); }
function lendRe(m) { const box = m.querySelector('.lgWrap'); if (box) { box.innerHTML = lendHtml(); lendWire(m); } }

// ------------------------------------------------------------------ 273: the squad photo
function night() { const Z = N(); Z.n++; H.saveS(); if (Z.asked || !pc().photoMode) return; Z.asked = 1; H.saveS(); chip('📸 Big night for ' + (Q() ? Q().sqName() : 'the squad') + '. Get a squad photo', () => { try { pc().photoMode(); } catch (e) {} }, 'sqphoto', 25); }
export const bigNight = () => { const Z = H.S.sqNight; return !!(sq() && Z && Z.sh === shNow() && Z.n >= 1); };
function photoWrap() { const E = pc().EVT; if (!E || E._sq3) return; E._sq3 = 1; const p0 = E.photo; E.photo = function () { const r = p0 ? p0.apply(this, arguments) : undefined; try { if (bigNight()) { const n0 = (H.S.wall || []).length, last = (H.S.wall || [])[n0 - 1]; setTimeout(() => frame(last), 0); } } catch (e) {} return r; }; }
export function caption() { const s2 = Q(), p = pc(); return ((s2 ? s2.sqName() : 'Squad') + ' · ' + (s2 && s2.callsign() ? s2.callsign() + ' · ' : '') + 'shift ' + shNow() + ' · ' + ((p.W && p.W.D && p.W.D.name) || '')).slice(0, 60); }
/* frame the newest wall photo: the shot, a band with the emblem, the squad and the night */
export function frame(prev, alt) { /* alt: the class photo for solo cadets (classmates.js) */ const S = H.S, w = S.wall || [], ph = w[w.length - 1]; if (!ph || ph === prev || ph.sq) return Promise.resolve(false); const img = new Image();
  return new Promise((res) => { img.onload = () => { try { const W0 = 176, ih = Math.min(110, Math.round(W0 * img.height / img.width)), sh0 = Math.round(img.width * ih / W0), sy0 = Math.max(0, (img.height - sh0) / 2), Hh = ih + 30, c = document.createElement('canvas'); c.width = W0 + 8; c.height = Hh + 8; const g = c.getContext('2d');
      g.fillStyle = '#f1ead8'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, sy0, img.width, Math.min(img.height, sh0), 4, 4, W0, ih); /* a phone's tall shot is cropped to its middle */ g.fillStyle = '#0f172a'; g.fillRect(4, 4 + ih, W0, 30); { const lg = g.createLinearGradient(0, 4 + ih, 0, 34 + ih); lg.addColorStop(0, 'rgba(255,236,190,.16)'); lg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = lg; g.fillRect(4, 4 + ih, W0, 30); }
      const e = !alt && Q() && Q().emblem(); if (e) g.drawImage(Q().emblemCanvas(e, 22, 2), 9, 8 + ih, 22, 22); g.fillStyle = '#fde68a'; g.font = '800 10px "Meridian",sans-serif'; g.textBaseline = 'top'; g.fillText((alt ? alt.name : Q() ? Q().sqName() : 'SQUAD').toUpperCase().slice(0, 24), 36, 9 + ih); g.fillStyle = 'rgba(255,255,255,.75)'; g.font = '700 8px "Meridian",sans-serif'; g.fillText((alt ? alt.cap : caption()).split(' · ').slice(1).join(' · ').slice(0, 40), 36, 22 + ih);
      g.strokeStyle = '#0b0f17'; g.lineWidth = 1; g.strokeRect(.5, .5, c.width - 1, c.height - 1);
      let src = c.toDataURL('image/jpeg', .62); if (src.length > 13500) src = c.toDataURL('image/jpeg', .4); const cap = alt ? alt.cap : caption();
      Object.assign(ph, { src, sq: 1, d: cap }); S.keeps = S.keeps || {}; S.keeps[alt ? alt.keep : 'sqphoto'] = { i: '📸', n: (alt ? alt.label : 'Squad photo') + ', ' + cap.split(' · ')[0], from: cap.split(' · ').slice(1).join(' · '), t: Date.now() }; H.stat(alt ? alt.stat : 'sqPhoto'); H.saveS();
      const n = net(); if (!alt && n && sq() && src.length <= 13500) { const k = Date.now().toString(36) + String(me()).replace(/[^a-zA-Z0-9]/g, '').slice(0, 10); (S.sqPhSeen = S.sqPhSeen || []).push(k); try { n.gset(path('ph/' + k), { u: me(), c: S.cs, i: src, n: cap, t: n.TS }); } catch (e2) {} }
      try { H.PACE.beat(() => { try { H.award(10, alt ? 'class photo' : 'squad photo'); } catch (e2) {} toast(alt ? alt.toast : '📸 Squad photo. It hangs in the squad room, and every member gets a copy on their wall.'); ding(); }, { pay: true, after: 1, key: 'sqphpay' }); } catch (e2) {} res(true); } catch (er) { res(false); } };
    img.onerror = () => res(false); img.src = ph.src; }); }
function photosIn(v) { const S = H.S; if (!v) return; const seen = (S.sqPhSeen = S.sqPhSeen || []); let got = null;
  Object.keys(v).sort().forEach((k) => { const r = v[k]; if (!r || !r.i || seen.indexOf(k) >= 0) return; seen.push(k); if (r.u === me()) return; S.wall = (Array.isArray(S.wall) ? S.wall : []).concat([{ src: r.i, sh: shNow(), d: r.n || '', sq: 1, by: r.c }]).slice(-6); got = r; });
  if (seen.length > 30) seen.splice(0, seen.length - 30); if (!got) return; S.keeps = S.keeps || {}; S.keeps.sqphoto = { i: '📸', n: 'Squad photo, ' + String(got.n || '').split(' · ')[0], from: got.c, t: Date.now() }; H.saveS();
  chip('📸 ' + got.c + ' hung a squad photo in the squad room', () => toast('📸 It\'s on the photo wall in the squad room at headquarters, and in your locker\'s keepsakes.'), 'sqphin', 3); }

// ------------------------------------------------------------------ wiring
export function attach(code, n, stops) { const u = me(); if (!u) return; stops.push(n.gon('mmo/sq/' + code + '/ry/' + u, (v) => { try { arrivals(v); } catch (e) {} }));
  stops.push(n.gon('mmo/sq/' + code + '/ln/' + u, (v) => { try { loansIn(v); } catch (e) {} }));
  stops.push(n.listen('mmo/sq/' + code + '/ph', (v) => { try { photosIn(v); } catch (e) {} }, 6)); stops.push(() => { if (LW) { LW(); LW = null; } }); setTimeout(lenderWatch, 0); }
export function tick() { answerTick(); perkWrap(); photoWrap(); }
export function html() { setTimeout(() => { const m = document.getElementById('modal'); if (m && !m.hidden) lendWire(m); }, 0); const l = lendHtml(); return l ? '<div class="lgWrap">' + l + '</div>' : ''; }
let CSS = false;
function css() { if (CSS || typeof document === 'undefined') return; CSS = true; const s = document.createElement('style'); s.textContent = '.lgItems{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}.lgItems button{min-height:44px;padding:5px 9px;border-radius:10px;border:1px solid #475569;background:rgba(255,255,255,.04);color:inherit;font:inherit;font-size:.86em;cursor:pointer;text-align:left}.lgItems button small{display:block;opacity:.75;font-size:.82em}.lgItems button.on{border-color:#f5b800;box-shadow:0 0 0 2px #f5b80066}'; document.head.appendChild(s); }
export function install(h) { H = h; css(); perkWrap(); photoWrap();
  if (!MB._sq3) { MB._sq3 = 1; const c0 = MB.cad; MB.cad = function (c, e) { let r = ''; try { r = c0 ? c0.apply(this, arguments) : ''; } catch (er) {} try { r += rallyRow(c); } catch (er) {} return r; };
    if (typeof document !== 'undefined') document.addEventListener('click', (ev) => { const b = ev.target && ev.target.closest && ev.target.closest('[data-rally]'); if (!b) return; ev.stopPropagation(); rally(); }, true); }
  { const EP = pc().EP; if (EP && EP.afterCall && !EP._sq3) { const a0 = EP.afterCall; EP.afterCall = function (c, done) { try { rallyEnd(c); } catch (e) {} return a0.call(this, c, done); }; EP._sq3 = 1; } }
  import('./coop2.js').then((m) => m.install(h)).catch(() => {}); /* co-op 290, 299, 291 (mech-w) */
  MB.sq3 = { attach, tick, html, rally, rallyRow, openVote, cast, result, lend, take, frame, caption, bigNight, PICK, night };
  const s2 = Q(); if (s2) { try { s2.reattach(); } catch (e) {} }
  return MB.sq3; }

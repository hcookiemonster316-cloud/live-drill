// The class as stand-ins (mechanics 500, mech-x, 2026-12-27). Lazy: loaded by coop2.js.
//
// Squads (squad2.js, squad3.js) need real squadmates online, so a cadet who plays alone never saw the rally, the
// review, lending gear or the squad photo. Until you join a squad, your academy class fills in: Cadets Pike, Navarro,
// Mbeki and Tremblay (squadroom.js's class room). They're labelled as classmates everywhere, and it's all sim rounds.
//
// Rally (262, solo): on a big call (priority 1 or an operation) the call card has one row, Call the class. The
// classmate on a beat nearby this shift rolls in as your cover unit (game.js's own backup car through requestBackup,
// so they drive in, radio on scene and take the far side), and at the end of the call they're a hand on scene:
// 10 RP and a debrief row, and +1 trust with them. Reads the call card (MB.cad) and the backup unit; feeds RP, the
// debrief and the classmate's trust (S.npc, which the Friends board counts).
// Review (267, solo): after they answered, a chip asks what went right. You pick first; they say what they saw from
// their side, read from how you actually ran the call (talked it through: the talk; looked it over first: the
// approach; fast and direct: the radio). Agree and it's 10 RP and +1 trust; disagree and Castillo runs the debrief
// (5 RP). Reads the call's way; feeds RP, trust and the class night.
// Lend (272, solo): in the class room, lend one piece of gear to a classmate for the day. It's off your belt for the
// shift (its perk goes with it); that classmate is the one on a beat near you this shift, carrying it, and after your
// next call they bring it back with what it did: 5 RP and +1 trust. Reads the locker perks (spend.js perks); feeds
// the rally and trust.
// Photo (273, solo): after a good class night (a classmate answered and you agreed on the review), one chip offers
// photo mode; the shot is framed for Class 26-10 and hangs on your wall and in your keepsakes (squad3.js's frame).
//
// Loop: take a call -> choose how to handle it -> your career grows, with the class. Cheap: one 3 s tick that only
// looks at the current call, nothing per frame; the row is built when the call card is.
import { MB } from './mechb.js';
import { BK_UNITS } from './gametext.js';
import { itemById, PERK_TEXT } from './items.js';

const pc = () => (typeof window !== 'undefined' && window.__pc) || {};
const shNow = () => (pc().MEM ? pc().MEM.shiftNo : 0);
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[m]);
let H = null;
const sq = () => { const c = pc().CMH; return (c && c.COMMS && c.COMMS.squad) || null; };
export const solo = () => !sq() && !(H && H.S.squad);
const day = () => new Date().toISOString().slice(0, 10).replace(/-/g, '');
const toast = (t) => { try { pc().toast(t); } catch (e) {} };
const ding = (a, b) => { try { H.PREM.buzz('ok'); } catch (e) {} H.beep(a || 587, .05, 'triangle', .03); setTimeout(() => H.beep(b || 880, .08, 'triangle', .03), 90); };
const chip = (label, go, key, after) => { try { H.PACE.beat(() => H.ackChip(label, go), { after: after || 2, key }); } catch (e) {} };
const later = (f, key) => { try { H.PACE.beat(f, { pay: true, after: 1, key }); } catch (e) { f(); } };
const LOOK = { shirt: '#7c8189', pants: '#4b5320', hat: 'cap', hatCol: '#111827', patch: '#f5b800', boots: '#0b0b0b' };
export const MATES = [
  { id: 'pike', n: 'Cadet Pike', full: 'Cadet Jordan Pike', beat: 'Patrol', job: 'takes the far side and watches hands', want: 'to be the one who got there first', fear: 'looking slow in front of the class', hides: 'that he reads the policy manual at night' },
  { id: 'navarro', n: 'Cadet Navarro', full: 'Cadet Riley Navarro', beat: 'Detective track', job: 'starts a list of everyone who saw it', want: 'every name and time written down', fear: 'a witness who walks off before anyone asks', hides: 'a second notebook for things that don\'t fit yet' },
  { id: 'mbeki', n: 'Cadet Mbeki', full: 'Cadet Mbeki', beat: 'K9', job: 'sets up a perimeter and keeps the street clear', want: 'a clean perimeter nobody walks through', fear: 'a gap in the line', hides: 'nerves before every call' },
  { id: 'tremblay', n: 'Cadet Tremblay', full: 'Cadet Tremblay', beat: 'Field training', job: 'keeps the radio clear and the log running', want: 'a log anyone could read later', fear: 'radio traffic stepping on itself', hides: 'a habit of timing everyone\'s updates' }];
const mate = (id) => MATES.find((m) => m.id === id) || MATES[0];
/* who's on a beat near you this shift: the one carrying your gear, or the class rota */
export const onShift = () => { const L = H.S.clsLent; if (L && L.sh === shNow() && !L.back) return mate(L.id); return MATES[((shNow() % 4) + 4) % 4]; };
const say = (m) => { try { return pc().sayAs(m.id, { name: m.full, icon: '🎓', role: 'Your classmate · ' + m.beat, look: LOOK }); } catch (e) { return m.id; } };
const trust = (id) => { const N = (H.S.npc = H.S.npc || {}); N[id] = Math.min(6, (N[id] || 0) + 1); H.saveS(); };

// ------------------------------------------------------------------ rally: call the class
const big = (c) => !!c && c.accepted && (c.prio === 1 || !!c.ops);
const bkKey = (m) => 'cls_' + m.id;
export function rallyRow(c) { if (!solo() || !big(c)) return ''; const R = c.clsR;
  if (R) { const m = mate(R.id), on = R.on; return '<div class="ccRow" id="ccCls"><i>CLASS</i><div>' + esc(m.n) + (on ? ' on scene · ' + esc(m.job) + ' · +10 RP at the end' : ' en route · academy class, sim') + '</div></div>'; }
  if (c.backup) return ''; const m = onShift(), L = H.S.clsLent, has = L && L.id === m.id && L.sh === shNow() && !L.back ? ' (has your ' + esc((itemById(L.g) || {}).name || 'gear') + ')' : '';
  return '<div class="ccRow" id="ccCls"><i>CLASS</i><div><button type="button" class="ghost" data-clsrally="1">🚓 Call the class · ' + esc(m.n) + has + ' is on a beat nearby</button></div></div>'; }
export function rally() { const p = pc(), c = p.curCall; if (!c || c.clsR || c.backup || !solo() || !big(c) || !p.requestBackup) return false; const m = onShift();
  BK_UNITS[bkKey(m)] = [m.n + ' (academy class)', m.job]; c.clsR = { id: m.id, t: Date.now(), on: 0 }; if (!c.title) c.title = 'the call';
  try { p.requestBackup(c, bkKey(m)); } catch (e) { return false; } H.stat('clsRally'); ding(523, 784); row(c); return true; }
function row(c) { const el = typeof document !== 'undefined' && document.getElementById('ccCls'); if (el) el.outerHTML = rallyRow(c) || '<span hidden></span>'; }
function arrivals() { const c = pc().curCall; if (!c || !c.clsR || c.clsR.on) return; const b = c.aiBk; if (!b || b.n !== 'cls_' + c.clsR.id || !b.arrived) return; c.clsR.on = 1; H.stat('clsRallyIn');
  const m = mate(c.clsR.id); toast(c.clsR.county ? '🚓 ' + c.clsR.county + ' is on scene for ' + m.n + ', on mutual aid.' : '🚓 ' + m.n + ' is on scene and ' + m.job + '.'); /* near the county line the county can take the class's call (marks23.js) */ /* the RP flies to the counter when the call ends (satisfaction 82) */ ding(659, 988); row(c); }
function rallyEnd(c) { if (!c || !c.clsR || c._clsr) return; c._clsr = 1; arrivals(); if (!c.clsR.on) return; const m = mate(c.clsR.id);
  (c.mbRows = c.mbRows || []).push(['🚓', 'Rally', 0, 0, c.clsR.county ? m.n + ' passed your call to ' + c.clsR.county + ', who answered: +10 RP.' : m.n + ' answered your call to the class: +10 RP.']); trust(m.id);
  later(() => { try { H.award(10, 'the class answered: ' + m.n); } catch (e) {} ding(); }, 'clspay');
  if (!c.clsR.county) offerVote(c, m); } /* the review is for a classmate who was there */

// ------------------------------------------------------------------ the review, with a classmate
const WAYPICK = { talk: 'talk', observe: 'scene', enforce: 'radio' };
const PICK = { scene: ['The approach', 'The approach: how we came in and set up'], radio: ['The radio', 'The radio: everyone knew where everyone was'], talk: ['The talk', 'The talk: how we spoke to the people there'] };
const SAME = { talk: 'Same. Once you started talking, nobody\'s voice went up again.', scene: 'Same. You left me the far side and a clear line in. I didn\'t have to guess.', radio: 'Same. I knew where you were the whole way in. I never had to ask twice.' };
const MINE = { talk: 'I\'d say the talk. From the far side I could see their shoulders come down.', scene: 'I\'d say the approach. You set up so I had the far side without asking.', radio: 'I\'d say the radio. Every update came through clean, so I rolled straight to you.' };
function offerVote(c, m) { const V = (H.S.clsVt = H.S.clsVt || {}), key = m.id + '_' + Math.floor(Date.now() / 1000).toString(36); V[key] = { id: m.id, t: WAYPICK[c.way] || 'radio', at: Date.now(), where: String(c.where || 'the call').slice(0, 40) };
  const ks = Object.keys(V); if (ks.length > 8) delete V[ks[0]]; H.saveS(); chip('🗳 Review with ' + m.n + ': what went right?', () => openVote(key), 'clsvote', 3); return key; }
export function openVote(key) { const p = pc(), V = (H.S.clsVt || {})[key]; if (!V || V.mine) return false; const m = mate(V.id), id = say(m), th = V.t;
  const opts = Object.keys(PICK).map((k) => ({ t: PICK[k][1], fx: () => cast(key, k), reply: [[id, k === th ? SAME[th] : MINE[th]]] }));
  p.dialogue([[id, 'Before we clear ' + V.where + ': one thing that went right. You first, then me.', { ks: { topic: 'class review', place: 'by the cars' } }], ['choice', opts, 'What went right?']], () => { try { result(key); } catch (e) {} },
    { kicker: 'CLASS REVIEW', ts: { kind: 'street', place: 'by the cars', mood: 'warm', cast: { [m.id]: { name: m.full, want: m.want, fear: m.fear, hides: m.hides } } } }); return true; }
export function cast(key, v) { const V = (H.S.clsVt || {})[key]; if (!V || V.mine || !PICK[v]) return false; V.mine = v; H.saveS(); H.stat('clsVote'); return true; }
export function result(key) { const V = (H.S.clsVt || {})[key]; if (!V || !V.mine || V.done) return false; V.done = 1; H.saveS(); const m = mate(V.id);
  if (V.mine === V.t) { H.stat('clsAgree'); trust(m.id); later(() => { try { H.award(10, 'class review: same page'); } catch (e) {} toast('🤝 Same page with ' + m.n + '. +1 trust.'); ding(); }, 'clsagree'); night(); return 'agree'; }
  const p = pc(), mine = PICK[V.mine][0].toLowerCase(), theirs = PICK[V.t][0].toLowerCase(), fx = () => { H.stat('clsTalk'); try { H.award(5, 'class review: talked it through'); } catch (e) {} ding(); };
  setTimeout(() => p.dialogue([['narr', m.n + ' named ' + theirs + '. You named ' + mine + '.', { ks: { topic: 'class review', place: 'by the cars' } }], ['castillo', 'Two cadets saw two different things go right. That isn\'t an argument. That\'s a debrief.'],
    ['choice', [{ t: 'Say why ' + mine + ' made the difference', fx, reply: [['castillo', 'Good. Now say what ' + m.n + ' saw, in their words. Both go in the review.']] }, { t: 'Say ' + m.n + '\'s pick made yours work', fx, reply: [['castillo', 'That\'s it. One thing set up the other. Write both down.']] }], 'Castillo is listening.']],
  () => {}, { kicker: 'CLASS REVIEW · TWO VIEWS', ts: { kind: 'street', place: 'by the cars', mood: 'warm', cast: { castillo: { name: 'Castillo', want: 'a review where both views get said', fear: 'cadets who argue instead of learning', hides: 'that she liked both answers' } } } }), 400); return 'talk'; }

// ------------------------------------------------------------------ lend gear to a classmate
const lendable = () => { const S = H.S; return Object.keys(S.items || {}).map(itemById).filter((it) => it && it.slot && it.perk && Object.keys(it.perk).length).slice(0, 10); };
const perkTxt = (it) => Object.keys(it.perk || {}).map((k) => (PERK_TEXT[k] ? PERK_TEXT[k](it.perk[k]) : '')).filter(Boolean).join(', ');
const BACK = ['Used it on a call by the water. It earned its spot on the belt.', 'Needed it twice. Both times it was right there.', 'Brought it back clean. Thanks for trusting me with it.', 'Mine\'s getting replaced. Yours made the shift easier.'];
let LG = null;
function lendHtml() { const S = H.S, L = S.clsLent, d0 = day(); let body = '';
  if (L && L.d === d0) body = '<p class="wkLine">📦 You lent ' + esc(mate(L.id).n) + ' your ' + esc((itemById(L.g) || {}).name || 'gear') + ' today' + (L.back ? ' · they brought it back' : ' · it\'s off your belt this shift, and ' + esc(mate(L.id).n) + ' is on the beat near you') + '.</p>';
  else { const its = lendable(); if (!its.length) return ''; body = '<p class="wkLine">Lend a classmate a piece of gear for the day. It leaves your belt for the shift; they work the beat near you with it and bring it back after your next call.</p><div class="lgItems">' + its.map((it) => '<button type="button" data-clg="' + esc(it.id) + '" class="' + (LG === it.id ? 'on' : '') + '">' + esc(it.icon) + ' ' + esc(it.name) + '<small>' + esc(perkTxt(it)) + '</small></button>').join('') + '</div>' +
    (LG ? '<p class="lkSum">To whom?</p><div class="lgItems">' + MATES.map((m) => '<button type="button" data-clt="' + m.id + '">' + esc(m.n) + '<small>' + esc(m.beat) + '</small></button>').join('') + '</div>' : ''); }
  return '<h3 class="srH">Lend gear to the class</h3><div class="lgBox">' + body + '</div>'; }
export function lend(g, id) { const S = H.S, it = itemById(g); if (!solo() || !it || !(S.items || {})[g] || !MATES.some((m) => m.id === id)) return false; const d0 = day(); if (S.clsLent && S.clsLent.d === d0) return false;
  S.clsLent = { id, g, d: d0, sh: shNow(), at: Date.now(), back: 0 }; H.saveS(); H.stat('clsLendOut'); try { pc().refreshGear(); } catch (e) {}
  toast('📦 Lent your ' + it.name + ' to ' + mate(id).n + '. It\'s off your belt for the shift.'); ding(523, 659); return true; }
/* after your next call, they bring it back */
function giveBack(c) { const S = H.S, L = S.clsLent; if (!L || L.back || (c && c._clsl)) return false; if (c) c._clsl = 1; if (L.sh === shNow() && Date.now() - L.at < 60000) return false;
  L.back = 1; H.saveS(); H.stat('clsLend'); const m = mate(L.id), it = itemById(L.g) || { name: 'gear' }; trust(m.id); try { pc().refreshGear(); } catch (e) {}
  later(() => { try { H.award(5, 'lent gear to ' + m.n); } catch (e) {} toast('🤝 ' + m.n + ' brought your ' + it.name + ' back: "' + BACK[(S.clsBackN = ((S.clsBackN || 0) + 1)) % BACK.length] /* in turn, never the same line twice running */ + '" +1 trust.'); ding(); }, 'clslendty'); return true; }
function perkWrap() { const SP = pc().SPEND; if (!SP || SP._cls) return; SP._cls = 1; const p0 = SP.perks; SP.perks = function () { const out = p0 ? Object.assign({}, p0.apply(this, arguments)) : {}; try { const S = H.S, L = S.clsLent, worn = Object.values(S.gear || {});
    if (L && !L.back && L.sh === shNow()) { const it = itemById(L.g); if (it && it.perk && worn.indexOf(it.id) >= 0) Object.keys(it.perk).forEach((k) => { out[k] = (out[k] || 0) - it.perk[k]; }); } } catch (e) {} return out; }; }
function lendWire(m) { m.querySelectorAll('[data-clg]').forEach((b) => { b.onclick = () => { LG = LG === b.dataset.clg ? null : b.dataset.clg; H.beep(660, .03, 'triangle', .02); lendRe(m); }; });
  m.querySelectorAll('[data-clt]').forEach((b) => { b.onclick = () => { if (lend(LG, b.dataset.clt)) { LG = null; lendRe(m); } }; }); }
function lendRe(m) { const box = m.querySelector('.clsWrap'); if (box) { box.innerHTML = lendHtml(); lendWire(m); } }

// ------------------------------------------------------------------ the class photo
const NZ = () => (H.S.clsNight = H.S.clsNight && H.S.clsNight.sh === shNow() ? H.S.clsNight : { sh: shNow(), n: 0, asked: 0 });
function night() { const Z = NZ(); Z.n++; H.saveS(); if (Z.asked || !pc().photoMode) return; Z.asked = 1; H.saveS(); chip('📸 Good night with the class. Get a class photo', () => { try { pc().photoMode(); } catch (e) {} }, 'clsphoto', 25); }
export const bigNight = () => { const Z = H.S.clsNight; return !!(solo() && Z && Z.sh === shNow() && Z.n >= 1 && !Z.shot); };
export const ALT = () => ({ name: 'Class 26-10', cap: ('Class 26-10 · shift ' + shNow() + ' · ' + ((pc().W && pc().W.D && pc().W.D.name) || '')).slice(0, 60), keep: 'clsphoto', label: 'Class photo', stat: 'clsPhoto', toast: '📸 Class photo. It\'s on your wall and in your locker\'s keepsakes.' });
function photoWrap() { const E = pc().EVT; if (!E || E._cls) return; E._cls = 1; const p0 = E.photo; E.photo = function () { const r = p0 ? p0.apply(this, arguments) : undefined; try { if (bigNight() && MB.sq3 && MB.sq3.frame) { const w = H.S.wall || [], last = w[w.length - 1]; NZ().shot = 1; H.saveS(); setTimeout(() => MB.sq3.frame(last, ALT()), 0); } } catch (e) {} return r; }; }

// ------------------------------------------------------------------ wiring
function tick() { if (!H) return; perkWrap(); photoWrap(); if (solo()) arrivals(); }
let TK = 0, CSS = false;
function css() { if (CSS || typeof document === 'undefined') return; CSS = true; const s = document.createElement('style'); s.textContent = '.clsWrap .lgItems{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}.clsWrap .lgItems button{min-height:44px;padding:5px 9px;border-radius:10px;border:1px solid #475569;background:rgba(255,255,255,.04);color:inherit;font:inherit;font-size:.86em;cursor:pointer;text-align:left}.clsWrap .lgItems button small{display:block;opacity:.75;font-size:.82em}.clsWrap .lgItems button.on{border-color:#f5b800;box-shadow:0 0 0 2px #f5b80066}'; document.head.appendChild(s); }
export function install(h) { H = h; css(); perkWrap(); photoWrap();
  if (!MB._cls) { MB._cls = 1; const c0 = MB.cad; MB.cad = function (c, e) { let r = ''; try { r = c0 ? c0.apply(this, arguments) : ''; } catch (er) {} try { r += rallyRow(c); } catch (er) {} return r; };
    const m0 = MB.mail; MB.mail = function (e) { let r = ''; try { r = m0 ? m0.call(this, e) : ''; } catch (er) {} try { if (solo()) { const l = lendHtml(); if (l) { r += '<div class="clsWrap">' + l + '</div>'; setTimeout(() => { const m = document.getElementById('modal'); if (m && !m.hidden) lendWire(m); }, 0); } } } catch (er) {} return r; };
    if (typeof document !== 'undefined') document.addEventListener('click', (ev) => { const b = ev.target && ev.target.closest && ev.target.closest('[data-clsrally]'); if (!b) return; ev.stopPropagation(); rally(); }, true); }
  { const EP = pc().EP; if (EP && EP.afterCall && !EP._cls) { const a0 = EP.afterCall; EP.afterCall = function (c, done) { try { rallyEnd(c); giveBack(c); } catch (e) {} return a0.call(this, c, done); }; EP._cls = 1; } }
  if (!TK) TK = setInterval(() => { try { tick(); } catch (e) {} }, 3000);
  import('./clsjoin.js').then((m) => { MB.clsJoin = m.install(h, MB.cls); }).catch(() => {}); /* solo 289: join a classmate's call in progress (mech-z) */
  MB.cls = { MATES, solo, onShift, rallyRow, rally, openVote, cast, result, lend, giveBack, bigNight, ALT, offerVote: (c, id) => offerVote(c, mate(id)), rallyEnd, thank: (id) => { if (MATES.some((m) => m.id === id)) trust(id); } };
  return MB.cls; }

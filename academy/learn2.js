// Learning, part two (mechanics 311, 326, 335; Mech-Z 2026-12-27). Lazy: loaded by mechb.js after boot. Every piece
// sits where the player is already looking (the question box and the book line under it, the roll-call screen), each
// one opens on its own as you reach it, and none adds a button to the quiz box's row.
//
// 335, how sure are you (from 40 answers): a small "Sure?" mark sits at the end of the question. Tap it before you
// answer if you are. Sure and right is +2 RP; sure and wrong goes down as a lesson; leaving it off and missing is
// honest. Your calibration is the share of answers where you were honest about what you knew (sure and right, or not
// sure and wrong), over the last 40; from 20 marked answers at 80% the ID card says Calibrated. Reads the quiz box
// (game.js MB.qOn / MB.qOk, one line each); feeds RP and the ID card (MB.id).
// 311, say why it's right (from 15 facts, about one right answer in three, once a conversation): where the book line
// would show under the box, it asks why instead, with three lines from the book, all true; one is the reason. The
// right reason is 5 RP and moves the fact a rung up its review ladder (learn.js S.frev / S.fdue); either way the book
// line then shows. Reads the fact bank (learn.js); feeds RP and spaced review.
// 326, shift warm-up (when three or more reviews are due): the roll-call screen (MB.rcScr, only when nothing else is on
// it, so never beside the fact of the shift) says three are due; after roll call one chip offers the warm-up: your
// sergeant asks up to three of them. 5 RP each, 5 more for all three, and each counts as that fact's review. Skipping
// costs nothing. Reads the due reviews (learn.js); feeds RP and review.
//
// Loop: learning as play -> your career grows. Cheap: nothing per frame; one observer on the book line only while a
// "why" is waiting.
import { MB } from './mechb.js';
import { factById, factList, dueReviews, factQ, SPACING, allLessons } from './learn.js';
import { sergeantOf } from './districts.js';
const pc = () => (typeof window !== 'undefined' && window.__pc) || {};
const shNow = () => (pc().MEM ? pc().MEM.shiftNo : 0);
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[m]);
let H = null;
const ding = (a, b) => { try { H.PREM.buzz('ok'); } catch (e) {} H.beep(a || 587, .05, 'triangle', .03); setTimeout(() => H.beep(b || 880, .08, 'triangle', .03), 90); };
const plain = (q) => q && q.fid && !q.act && !q.rc && !q.exam && !q.multi && !q.timer && !(H.S && H.S.fto);
let cssOn = false;
function css() { if (cssOn) return; cssOn = true; const c = document.createElement('style'); c.textContent = '.vcLab{display:flex;gap:10px;align-items:baseline;font-size:.78rem;margin:0 0 3px;color:#cbd5e1}.vcLab b{color:#f5b800;letter-spacing:.03em}.vcLab .vcSc{margin-left:auto;font-variant-numeric:tabular-nums}.dlgTimer.vClock i{background:#f5b800}.qSure{display:inline-block;margin-left:8px;padding:2px 9px;min-height:26px;border-radius:12px;border:1px solid rgba(165,176,199,.55);background:transparent;color:#a5b0c7;font:600 .78rem/1.4 "Meridian Text",sans-serif;vertical-align:middle;cursor:pointer}.qSure[aria-pressed="true"]{border-color:#f5b800;color:#0b1630;background:#f5b800}.qSure.ok{background:#22c55e;border-color:#22c55e;color:#04130a}.qSure.no{background:transparent;border-color:#ef4444;color:#fca5a5}.qSure.new{animation:qsP 1.2s ease-out 2}@keyframes qsP{50%{box-shadow:0 0 0 6px rgba(245,184,0,.25)}}' +
  '.whyPick{position:absolute;left:50%;top:calc(9vh + 10px);transform:translateX(-50%);width:min(560px,calc(100% - 28px));box-sizing:border-box;z-index:5;padding:8px 10px;border-radius:10px;background:rgba(11,22,48,.96);border:1px solid rgba(245,184,0,.3);border-left:3px solid #f5b800;box-shadow:0 6px 18px rgba(0,0,0,.35)}@media (max-width:600px){.whyPick{top:calc(3.6vh + var(--safe-t,0px) + 8px)}}.dlgPanel .whyPick{position:static;transform:none;width:auto;grid-column:1/-1;flex:1 1 100%;align-self:stretch;margin:8px 0 2px;box-shadow:none}.whyPick b{display:block;font:600 .8rem/1.3 "Meridian Text",sans-serif;letter-spacing:.1em;text-transform:uppercase;color:#f5b800;margin-bottom:6px}.whyPick button{display:block;width:100%;text-align:left;margin:4px 0;padding:7px 9px;min-height:40px;border-radius:8px;border:1px solid rgba(165,176,199,.35);background:#0b1630;color:#eef2fa;font-size:.84rem;line-height:1.3;cursor:pointer}.whyPick button.ok{border-color:#22c55e;box-shadow:inset 3px 0 #22c55e}.whyPick button.no{border-color:#ef4444;opacity:.7}.whyPick p{margin:6px 0 0;font-size:.84rem;line-height:1.35;color:#eef2fa}' +
  '@media (prefers-reduced-motion: reduce){.qSure.new{animation:none}}'; document.head.appendChild(c); }

// ------------------------------------------------------------------ 335: how sure are you
const CAL = () => (H.S.calib = H.S.calib || { h: [] });
export function calibration(S) { const h = ((S.calib || {}).h || []).slice(-40); if (!h.length) return { n: 0, pct: 0 }; const hon = h.filter((x) => x === 'SR' || x === 'UW').length; return { n: h.length, pct: Math.round(hon * 100 / h.length), sure: h.filter((x) => x[0] === 'S').length }; }
const sureOn = () => (H.S.answered || 0) >= 40;
let SURE = null; /* the mark on the question in front of you */
function vClock(q, body, n0) { const tb = body.querySelector('.dlgTimer'); if (!tb) { if ((n0 || 0) < 20 && body.isConnected) requestAnimationFrame(() => vClock(q, body, (n0 || 0) + 1)); return; } if (tb.classList.contains('vClock')) return; /* game.js adds the bar just after qOn */ css(); const [n, of, me, him] = q.vdu(), l = document.createElement('div'); l.className = 'vcLab'; l.innerHTML = '<b>🎖️ Vance\'s clock</b><span>' + n + ' of ' + of + '</span><span class="vcSc">You ' + me + ' · Vance ' + him + '</span>'; tb.classList.add('vClock'); tb.before(l); } /* the duel's bar says whose clock it is, and the score so far */
function qOn(q, body) { if (q && q.vdu) try { vClock(q, body); } catch (e) {} SURE = null; if (!plain(q) || !sureOn()) return; css(); const p = body.querySelector('.dlgQ'); if (!p) return; const C = CAL(), b = document.createElement('button'); b.type = 'button'; b.className = 'qSure' + (C.intro ? '' : ' new'); b.setAttribute('aria-pressed', 'false');
  b.textContent = C.intro ? 'Sure?' : 'Sure? Tap first'; b.title = 'Mark it if you\'re sure, before you answer. Honest beats lucky.'; b.onclick = (e) => { e.stopPropagation(); if (b.disabled) return; const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.textContent = on ? 'Sure' : 'Sure?'; try { H.PREM.buzz('touch'); } catch (er) {} H.beep(on ? 740 : 520, .04, 'triangle', .025); if (!C.intro) { C.intro = 1; H.saveS(); } };
  p.appendChild(b); SURE = { b, q }; }
function sureDone(q, ok) { const s = SURE; SURE = null; if (!s || s.q !== q) return; const C = CAL(), on = s.b.getAttribute('aria-pressed') === 'true', code = (on ? 'S' : 'U') + (ok ? 'R' : 'W'); s.b.disabled = true; C.h.push(code); while (C.h.length > 60) C.h.shift();
  if (on) { s.b.classList.add(ok ? 'ok' : 'no'); s.b.textContent = ok ? 'Sure, and right' : 'Sure, and wrong'; H.stat('sureMark'); if (ok) { try { H.award(2, 'sure, and right'); } catch (e) {} } }
  const c = calibration(H.S); if (!C.badge && c.n >= 20 && c.sure >= 8 && c.pct >= 80) { C.badge = 1; H.stat('calibrated'); setTimeout(() => { try { H.banner('🎯', 'Calibrated', 'You know what you know: ' + c.pct + '% of your last ' + c.n + ' answers were honest about it. It\'s on your ID card.'); } catch (e) {} }, 1800); }
  H.saveS(); }

// ------------------------------------------------------------------ 311: say why it's right
let WHY = null, whyConvo = false;
export function reasons(fid) { const f = factById(fid); if (!f) return null; const n = f.text.length, pool = factList([f.les]).filter((x) => x.id !== f.id && x.text.length > n * .6 && x.text.length < n * 1.6 && x.text.slice(0, 24) !== f.text.slice(0, 24));
  if (pool.length < 2) return null; const pick = []; const p = pool.slice().sort((a, b) => Math.abs(a.text.length - n) - Math.abs(b.text.length - n)).slice(0, 6); while (pick.length < 2 && p.length) pick.push(p.splice(Math.floor(Math.random() * p.length), 1)[0]);
  return [f].concat(pick).map((x) => ({ id: x.id, t: x.text, ok: x.id === f.id })).sort(() => Math.random() - .5); }
const whyOn = () => Object.keys(H.S.facts || {}).length >= 15;
function whyAsk(q) { if (whyConvo || !plain(q) || !whyOn()) return; const W = (H.S.why = H.S.why || { n: 0 }); W.k = (W.k || 0) + 1; if (W.k % 3 !== 1) return; const R = reasons(q.fid); if (!R) return; whyConvo = true; WHY = { q, R, t: Date.now() };
  setTimeout(() => { const d = document.getElementById('dlg'); if (!d || d.hidden || !WHY || WHY.q !== q) return; show(d); }, 450); } /* under the box, with their reaction */
function show(d) { css(); const w = WHY; w.shown = 1; const hideN = () => { const n = document.getElementById('dlgNote'); if (n) n.style.visibility = w.done ? '' : 'hidden'; }; hideN(); const el = document.createElement('div'); el.className = 'whyPick'; el.setAttribute('role', 'group'); el.setAttribute('aria-label', 'Why is it right?');
  el.innerHTML = '<b>Right. Why is it right?</b>' + w.R.map((r, i) => '<button type="button" data-why="' + i + '">' + esc(r.t) + '</button>').join(''); (d.querySelector('.dlgPanel') || d).appendChild(el); /* in the panel, under their reaction */ try { H.PREM.buzz('touch'); } catch (e) {}
  const gone = () => { el.remove(); const n = document.getElementById('dlgNote'); if (n) n.style.visibility = ''; WHY = null; };
  const watch = setInterval(() => { hideN(); const d = document.getElementById('dlg'); if (!d || d.hidden || (WHY === w && Date.now() - w.t > 20000 && !w.done)) { clearInterval(watch); if (!w.done) gone(); } }, 500);
  el.querySelectorAll('[data-why]').forEach((b) => b.onclick = (e) => { e.stopPropagation(); if (w.done) return; w.done = 1; const r = w.R[+b.dataset.why], S = H.S, W = S.why; W.n++; el.querySelectorAll('[data-why]').forEach((x) => { x.disabled = true; if (w.R[+x.dataset.why].ok) x.classList.add('ok'); else if (x === b) x.classList.add('no'); });
    const p = document.createElement('p'); el.appendChild(p);
    if (r.ok) { W.ok = (W.ok || 0) + 1; up(S, w.q.fid); p.textContent = 'That\'s the reason. It moves up your review ladder.'; H.stat('whyRight'); try { H.award(5, 'said why it\'s right'); } catch (er) {} ding(659, 988); }
    else { p.textContent = 'True, but not why. The reason is the one in green.'; H.beep(330, .08, 'sine', .03); try { H.PREM.buzz('touch'); } catch (er) {} }
    H.saveS(); clearInterval(watch); const n = document.getElementById('dlgNote'); if (n) n.style.visibility = ''; setTimeout(() => { if (el.isConnected) el.remove(); }, 5000); }); }
/* the right reason: one rung up the fact's spaced review (a fact not on the ladder yet starts on its first rung) */
export function up(S, fid) { if (!fid) return; S.frev = S.frev || {}; S.fdue = S.fdue || {}; const n = Math.min(SPACING.length, (S.frev[fid] || 0) + 1); S.frev[fid] = n; S.fdue[fid] = Date.now() + SPACING[n - 1]; }

// ------------------------------------------------------------------ 326: shift warm-up
const lessons = () => { const W = pc().W; return (W && W.D && W.D.lessons) || [0]; };
const due = () => { try { return dueReviews(H.S, lessons()).filter((f) => factQ(f.id)); } catch (e) { return []; } };
// 310, mixed review: when facts from two or more lessons are due, the warm-up mixes them (one from each lesson in turn),
// because telling similar rules apart is what the exam asks; a mixed round pays 3 RP more
export function mixed(S) { let all = []; try { all = dueReviews(S, allLessons()).filter((f) => factQ(f.id)); } catch (e) { return null; } const by = {}; all.forEach((f) => { (by[f.les] = by[f.les] || []).push(f); }); const ls = Object.keys(by); if (ls.length < 2) return null; const out = []; for (let i = 0; out.length < 3 && i < 9; i++) { const L = by[ls[i % ls.length]]; if (L && L.length) out.push(L.shift()); } return out.length >= 2 ? out : null; }
function rcWrap() { if (MB._wu) return; MB._wu = 1; const r0 = MB.rcScr; MB.rcScr = function () { const r = r0 ? r0.apply(this, arguments) : null; if (r) return r; try { const S = H.S, Z = S.wu || {}; if (Z.sh === shNow()) return null; const n = due().length; if (n < 3) return null;
  S.wu = { sh: shNow(), n: 0 }; H.saveS(); setTimeout(() => { try { H.PACE.beat(() => H.ackChip('☕ Warm-up: three quick ones before you roll', () => warm()), { key: 'warmup', after: 2 }); } catch (e) {} }, 0);
  return ['Warm-up', (mixed(S) ? n + ' facts from different lessons are due.' : n + ' facts are due for review.') + ' Three of them, before you roll, if you want them.', 'Optional. It counts as the review.']; } catch (e) { return null; } }; }
export function warm() { const p = pc(), S = H.S, Z = (S.wu = S.wu && S.wu.sh === shNow() ? S.wu : { sh: shNow(), n: 0 }); if (Z.done) return false; const mx = mixed(S), qs = (mx || due().slice(0, 3)).map((f) => factQ(f.id)).filter(Boolean); if (!qs.length) return false; if (mx) H.stat('mixedReview'); Z.done = 1; let right = 0; H.stat('warmup');
  const intro = mx ? 'Three quick ones, from all over the chapter. Coffee\'s still hot.' : 'Three quick ones. Coffee\'s still hot.', sg = (() => { try { return sergeantOf(pc().W.did); } catch (e) { return null; } })() || { id: 'castillo', name: 'Sgt. Castillo' }, sp = (() => { try { return p.sayAs(sg.id, { name: sg.name, icon: '🎖️', role: 'Roll call' }); } catch (e) { return 'castillo'; } })(), L = [[sp, intro]]; qs.forEach((q, i) => { q.react = (ok) => { if (ok) { right++; H.beep(660 + i * 120, .07, 'triangle', .035); } return [[sp, ok ? ['Good.', 'Yep.', 'That\'s it.'][i % 3] : ['Hm. Look at that one tonight.', 'No. It\'ll come back around.', 'Not that one. Noted.'][i % 3]]]; }; L.push(['q', q, sp]); });
  L.push(['fx', () => { const rp = right * 5 + (right === qs.length && qs.length === 3 ? 5 : 0) + (mx && right ? 3 : 0); Z.n = right; H.saveS(); if (rp) { try { H.award(rp, 'roll-call warm-up, ' + right + ' of ' + qs.length); } catch (e) {} } return [[sp, right === qs.length ? 'Sharp. Go.' : right ? 'Good enough. Go.' : 'We\'ll get there. Go.']]; }]);
  p.dialogue(L, () => {}, { kicker: 'ROLL CALL · WARM-UP', ts: { kind: 'roll call', place: 'the briefing room', mood: 'calm', cast: { [sp]: { name: sg.name, want: 'a sharp start to the shift', fear: 'a cadet who rolls out cold', hides: 'that she asks the ones you keep missing on purpose' } } } }); return true; }


// ------------------------------------------------------------------ 331: a fact challenge from Vance
// Every fourth shift or so, once you've met him (his first quest or the sim room) and know 12 facts, one chip: Vance
// bets he can answer three facts faster than you. Each question runs on his clock (6 to 9 seconds, stretched by your
// time setting): right inside it is your point. Two of three wins 15 RP, and how he talks to you after follows how many
// you've taken from him (and his father's story); a loss shows the book line of each one you missed, nothing else.
// Reads the facts you know (least recently seen first) and Vance's arc; feeds RP, review and his journal page.
const VSAY = { open: 'Three facts. I already know mine. Clock\'s running.', openArc: 'Three facts. Loser buys coffee. Dad\'s rule.', yes: ['Hm. Fine.', 'Okay, that one\'s yours.', 'Lucky.'], no: ['Mine.', 'Too slow.', 'That\'s a point for me.'],
  win1: 'You got me. Don\'t get used to it.', win2: 'Again? Okay. Who are you studying with?', winArc: 'Coffee\'s on me. Dad would\'ve laughed at that.', lose: 'Still first. Look at those tonight.' };
const vMet = (S) => (S.side || {}).vance1 != null || ((S.jsim || {}).n || 0) >= 1;
export function vanceQs(S) { const f = S.facts || {}, seen = S.fseen || {}; return Object.keys(f).map((id) => factById(id)).filter((x) => x && factQ(x.id)).sort((a, b) => (seen[a.id] || 0) - (seen[b.id] || 0)).slice(0, 3); }
export function vanceDuel() { const p = pc(), S = H.S, V = (S.vfc = S.vfc || { w: 0, l: 0 }); V.sh = shNow(); const fs = vanceQs(S); if (fs.length < 3) return false; let me = 0, k = 0; H.stat('vanceDuel'); H.saveS();
  const arc = ((S.side || {}).vance3 || 0) >= 1, id = (() => { try { return p.sayAs('vance', { name: 'Cadet Vance', icon: '🎖️', role: 'Your classmate (and rival)' }); } catch (e) { return 'vance'; } })(), L = [[id, arc ? VSAY.openArc : VSAY.open]];
  fs.forEach((f, i) => { const q = Object.assign({}, factQ(f.id), { timer: 6 + ((f.id.length * 7 + i * 5 + shNow()) % 4) }); q.vdu = () => [i + 1, fs.length, me, k - me]; /* the bar is his clock: qOn labels it */ q.react = (ok) => { if (ok) me++; k++; return [[id, (ok ? VSAY.yes : VSAY.no)[i % 3]]]; }; L.push(['q', q, id]); });
  L.push(['fx', () => { const win = me >= 2; if (win) { V.w++; try { H.award(15, 'beat Vance at three facts'); } catch (e) {} H.stat('vanceDuelWin'); ding(784, 1175); } else V.l++; H.saveS(); return [[id, win ? (arc ? VSAY.winArc : V.w >= 2 ? VSAY.win2 : VSAY.win1) : VSAY.lose]]; }]);
  p.dialogue(L, () => {}, { kicker: 'RIVAL · THREE FACTS', ts: { kind: 'street', place: 'the sidewalk outside HQ', mood: 'playful', cast: { vance: { name: 'Cadet Vance', want: 'to stay first in the class', fear: 'being second at anything', hides: 'that he studies every night' } } } }); return true; }
function vTick() { const p = pc(), S = H && H.S; if (!S || !vMet(S) || p.curCall || p.inside || Object.keys(S.facts || {}).length < 12) return; const V = S.vfc || {}; if (V.sh != null && shNow() - V.sh < 4) return; if (V.ask === shNow()) return; if (((pc().SS || {}).calls || 0) < 1) return;
  (S.vfc = Object.assign(S.vfc || { w: 0, l: 0 }, { ask: shNow() })); try { H.PACE.beat(() => H.ackChip('🎖️ Vance: three facts, faster than me', () => vanceDuel()), { key: 'vduel', after: 20 }); } catch (e) {} }

export function install(h) { H = h; if (MB._l2) return; MB._l2 = 1;
  MB.qOn = (q, body) => qOn(q, body);
  MB.qOk = (q, ok, tries, body) => { sureDone(q, ok); if (ok && !tries) whyAsk(q); };
  { const i0 = MB.id; MB.id = function () { let r = ''; try { r = i0 ? i0.apply(this, arguments) : ''; } catch (e) {} try { if ((H.S.calib || {}).badge) { const c = calibration(H.S); r += ' · 🎯 Calibrated (' + c.pct + '% honest)'; } const cup = (H.S.jsim || {}).cup; if (cup) r += ' · 🏆 Class cup' + (cup > 1 ? ' ×' + cup : ''); } catch (e) {} return r; }; }
  rcWrap(); setInterval(() => { try { vTick(); } catch (e) {} }, 5000); setInterval(() => { const d = document.getElementById('dlg'); if (d && d.hidden) whyConvo = false; }, 1000); /* one "why" a conversation */
  return { calibration, reasons, warm, up, mixed, vanceDuel }; }

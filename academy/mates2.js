// Partners, part two (mechanics 500, mech-v, 2026-12-27). Lazy: loaded by mates.js. One partner card (tap your
// partner's name on the shift card, or the chip on a shift you ride alone) holds three items that share it:
//
// Item 254, pick today's partner. Before the shift's first call you can ask for Walsh, Park or Castillo (whoever isn't
// sitting out). The one you ask for gets on the radio in their own voice, +1 trust for being asked (once a shift),
// and the ride counts toward their story, so rotating keeps every story moving. Reads variety.js S.vpart and
// partners.js (benched, rides, trust); feeds car talk (the partner's lines all shift), the partner cases and
// powers.js FRICTION (who rides with you into a power broker's room).
//
// Item 264, a partner's case opens by trust. Each scene of a partner's story needs rides together (partners.js NEED)
// and now a trust level too (50 for the second scene, 60 for the third; the ending reads trust on its own). The card
// shows the next scene's bar, and when the rides are there but the trust isn't, the partner almost says it, once a
// shift. Reads partners.js trust and stages; feeds the partner cases.
//
// Item 266, a pair streak. Clean calls in a row with the same partner (no wrong choice; a save from them doesn't
// count against you) build a streak shown on their card and on each debrief from the second; 3 pays +1 trust and
// every 5 pays +2, flown to their pips. A wrong choice ends it (riding with someone else doesn't). Reads mates.js's
// call tally; feeds partner trust.
//
// Loop: partners first -> take a call -> your career grows. Cheap: a click handler, event hooks and one wrapped
// afterCall; the card draws its faces once when it opens. Nothing per frame.
import { MB, STRENGTH } from './mechb.js';

const pc = () => (typeof window !== 'undefined' && window.__pc) || {};
const shNow = () => (pc().MEM ? pc().MEM.shiftNo : 0);
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[m]);
let H = null;
const KS = ['walsh', 'park', 'castillo'];
const NAME = { walsh: 'Walsh', park: 'Park', castillo: 'Castillo' }, FULL = { walsh: 'Ofc. Bernie Walsh', park: 'Ofc. Theo Park', castillo: 'Sgt. Castillo' };
const ROLE = { walsh: '24 years on', park: '6 months on', castillo: 'Your sergeant' };
const NEED = [1, 3, 5, 9], GATE = [0, 50, 60, 0]; /* rides (partners.js NEED) and trust for each scene; the ending reads trust itself */
const X = () => (H.S.mates2 = H.S.mates2 || { pick: null, pair: {}, gate: {}, cs: { sh: -1, n: 0 }, solo: -1 });
const PM = (k) => { const S = H.S; S.pmem = S.pmem || {}; return (S.pmem[k] = S.pmem[k] || { t: 60, log: [] }); };
const trustOf = (k) => { try { const T = pc().PART; if (T && T.trust) return T.trust(k); } catch (e) {} return PM(k).t; };
const addTrust = (k, n) => { const m = PM(k); m.t = Math.max(0, Math.min(100, (m.t == null ? 60 : m.t) + n)); };
const PC = (k) => { const S = H.S; S.pcase = S.pcase || {}; return (S.pcase[k] = S.pcase[k] || { rides: 0, stage: 0, out: null, last: -1 }); };
const partner = () => { try { const p = pc().VAR && pc().VAR.partner && pc().VAR.partner(); return p && p.k ? p : null; } catch (e) { return null; } };
const benched = (k) => { const s = (H.S.pcase || {})[k], m = (H.S.pmem || {})[k]; return (s && s.bench > 0) ? s.bench : (m && m.away > 0) ? m.away : 0; };
const radio = (w, t) => { try { pc().radio(w, t); } catch (e) {} };
const beat = (fn, o) => { try { H.PACE.beat(() => { try { fn(); } catch (e) {} }, o || {}); } catch (e) { setTimeout(fn, 1500); } };
const jot = (t) => { try { pc().toast(t); } catch (e) {} };

// ------------------------------------------------------------------ 254: who rides with you
const ASKED = { walsh: ['You asked for me? Huh. Okay. Don\'t make it weird.', 'Heard you put my name in. I\'ve got the coffee. You\'re driving.'],
  park: ['Wait, you picked me? Okay. Okay! Getting my notebook.', 'You asked for me? Nobody asks for me. I\'m coming out.'],
  castillo: ['You asked for me. Good. I\'ll be watching how you work.', 'I\'m riding with you. You asked. Remember that.'] };
const LEFT = { walsh: 'Walsh shrugs and takes the keys to another car.', park: 'Park says "Oh. Sure. Totally fine," and goes to find someone else.', castillo: 'Castillo nods once and goes back to her office.' };
function cs() { const Z = X(), sh = shNow(); if (Z.cs.sh !== sh) Z.cs = { sh, n: 0 }; return Z.cs; }
export function canSwap() { const p = pc(); return !!H && cs().n === 0 && !p.curCall && !p.inside; }
export function swap(k) { if (!H || !NAME[k] || !canSwap() || benched(k)) return false; const S = H.S, old = S.vpart || null; if (old === k) return false; const Z = X(), sh = shNow();
  if (Z.ride && Z.ride.sh === sh) { if (Z.ride.k) PC(Z.ride.k).rides = Math.max(0, (PC(Z.ride.k).rides || 0) - 1); } else if (old && NAME[old]) PC(old).rides = Math.max(0, (PC(old).rides || 0) - 1); /* partners.js counted the ride for whoever was rolled at roll call: it moves to the one you asked for */
  S.vpart = k; PC(k).rides++; Z.ride = { sh, k };
  let paid = 0; if (Z.paid !== sh) { addTrust(k, 1); Z.paid = sh; paid = 1; } Z.pick = { sh, k }; H.stat('ptPick'); H.saveS();
  try { H.PREM.buzz('ok'); } catch (e) {} H.beep(523, .05, 'triangle', .03); setTimeout(() => H.beep(784, .08, 'triangle', .03), 80);
  if (old && LEFT[old]) jot(LEFT[old]);
  setTimeout(() => { radio(NAME[k], pick(ASKED[k])); try { pc().ptnHud(true); } catch (e) {} if (paid) flyTrust(1); }, old ? 900 : 300);
  return true; }
function flyTrust(n) { try { const F = pc().FEEL; if (F && F.fly) F.fly(n * 6, innerWidth / 2, innerHeight / 2, 'hPtn', 'trust'); } catch (e) {} }

// ------------------------------------------------------------------ 264: the story's next bar
export function nextBar(k) { const s = PC(k); if (s.stage >= 4) return { done: 1 }; return { stage: s.stage, rides: NEED[s.stage], trust: GATE[s.stage], haveR: s.rides || 0, haveT: trustOf(k) }; }
const ALMOST = { walsh: 'Walsh slows near the corner with the white cross, then keeps driving. Whatever it was, not today.', park: 'Park checks the rear bumper again, starts to say something, and doesn\'t.', castillo: 'Castillo mentions Thursday, then stops herself and looks out the window.' };
function gated(k) { const s = PC(k); return s.stage < 4 && (s.rides || 0) >= NEED[s.stage] && trustOf(k) < GATE[s.stage] && s.last !== shNow(); }
function almost(k) { const Z = X(), sh = shNow(); if (Z.gate[k] === sh) return; Z.gate[k] = sh; H.saveS(); H.stat('ptGate'); beat(() => { try { pc().toast('💭 ' + ALMOST[k] + ' (Their story opens at ' + GATE[PC(k).stage] + ' trust.)'); } catch (e) {} }, { after: 6, key: 'pt2gate' }); }

// ------------------------------------------------------------------ 266: the pair streak
const PR = (k) => (X().pair[k] = X().pair[k] || { n: 0, best: 0 });
function streakRow(c) { if (!c || c._mt2) return; c._mt2 = 1; const p = partner(), M = MB.mates; if (!p || !M || !M.TALLY) return; const t = M.TALLY.get(c); if (!t || (t.g + t.b) === 0) return; const r = PR(p.k), nm = NAME[p.k] || 'Your partner';
  if (t.b > 0) { if (r.n >= 2) (c.mbRows = c.mbRows || []).push(['🔗', 'Pair streak ends', 0, 0, 'You and ' + nm + ' had ' + r.n + ' clean calls in a row. Best: ' + r.best + '.']); r.n = 0; H.saveS(); return; }
  r.n++; if (r.n > r.best) r.best = r.n; const pay = r.n === 3 ? 1 : r.n % 5 === 0 ? 2 : 0; if (pay) { addTrust(p.k, pay); H.stat('ptPair'); beat(() => { flyTrust(pay); try { pc().ptnHud(true); } catch (e) {} }, { pay: true, after: 1, key: 'pt2pay' }); }
  if (r.n >= 2) (c.mbRows = c.mbRows || []).push(['🔗', 'Pair streak ' + r.n, 0, 0, r.n + ' clean calls in a row with ' + nm + (pay ? '. +' + pay + ' trust.' : '. ' + (r.n < 3 ? 'Three pays a point of trust.' : 'Every fifth pays two.'))]);
  H.saveS(); }

// ------------------------------------------------------------------ the card
function pips(t) { return '<span class="pt2Pip">' + [1, 2, 3, 4, 5].map((i) => '<i class="' + (t >= i * 20 - 10 ? 'on' : '') + '"></i>').join('') + '</span>'; }
function rowHtml(k, cur, can) { const t = Math.round(trustOf(k)), b = benched(k), r = PR(k), nb = nextBar(k), str = STRENGTH[k];
  const story = nb.done ? 'Their story is told.' : 'Next story scene (' + (nb.stage + 1) + ' of 4): ' + [nb.haveR >= nb.rides ? '✓ ' + nb.rides + (nb.rides > 1 ? ' rides' : ' ride') : nb.haveR + ' of ' + nb.rides + ' rides', nb.trust ? (nb.haveT >= nb.trust ? '✓ trust ' + nb.trust : 'trust ' + nb.trust + ' (you have ' + Math.round(nb.haveT) + ')') : ''].filter(Boolean).join(' · ');
  const btn = cur ? '<span class="pt2On">Riding with you</span>' : b ? '<span class="pt2Off">Sitting out · ' + b + ' shift' + (b > 1 ? 's' : '') + '</span>' : can ? '<button type="button" class="pt2Go" data-pt="' + k + '">Ride with ' + NAME[k] + '</button>' : '';
  return '<div class="pt2Row' + (cur ? ' cur' : '') + '"><canvas class="pt2Face" width="56" height="56" data-face="' + k + '"></canvas><div class="pt2Txt"><b>' + esc(FULL[k]) + '</b> <small>' + esc(ROLE[k]) + '</small><br>' + pips(t) + ' <small>trust ' + t + '</small>' +
    (str ? '<br><small>⭐ ' + esc(str[0]) + ': ' + esc(str[1]) + '</small>' : '') + (MB.mates4 ? '<br><small>🧩 ' + esc(MB.mates4.suitLine(k)) + '</small>' : '') + '<br><small>🔗 Pair streak ' + r.n + (r.best ? ' · best ' + r.best : '') + '</small><br><small>📖 ' + esc(story) + '</small>' + (MB.mates3 && MB.mates3.quiet(k) ? '<br><small>😐 Quiet with you since that call. A coffee at the diner would help.</small>' : '') + '</div>' + btn + '</div>'; }
let CSS = false;
function css() { if (CSS || typeof document === 'undefined') return; CSS = true; const s = document.createElement('style'); s.textContent = '.pt2Row{display:flex;gap:10px;align-items:center;margin:8px 0;padding:8px 10px;border-radius:12px;background:rgba(15,23,42,.6);border:1px solid rgba(148,163,184,.18)}.pt2Row.cur{border-color:#f5b80088}.pt2Face{width:56px;height:56px;border-radius:10px;flex:none;image-rendering:pixelated}.pt2Txt{flex:1;min-width:0;line-height:1.35}.pt2Txt small{color:#a5b0c7;font-size:.72rem}.pt2Pip{display:inline-flex;gap:2px;vertical-align:middle}.pt2Pip i{width:7px;height:7px;border-radius:2px;background:rgba(255,255,255,.18)}.pt2Pip i.on{background:#f5b800}.pt2On,.pt2Off{font-size:.72rem;color:#f5d36b;flex:none;max-width:84px;text-align:right}.pt2Off{color:#a5b0c7}.pt2Go{flex:none;min-height:44px;padding:6px 12px;border-radius:10px;border:1px solid #f5b80088;background:rgba(245,184,0,.12);color:#f5d36b;font:inherit;font-weight:700;cursor:pointer}@media (max-width:520px){.pt2Row{flex-wrap:wrap}.pt2Txt{flex-basis:calc(100% - 70px)}.pt2Go,.pt2On,.pt2Off{flex-basis:100%;max-width:none;text-align:center}}#hPtn{cursor:pointer}'; document.head.appendChild(s); }
const LOOK = { walsh: { officer: true, shirt: '#1e3a8a', pants: '#1f2937', hat: 'cap', hair: '#9ca3af', skin: '#e0b48f', age: 'senior', build: 'heavy', beard: 'mustache' }, park: { officer: true, shirt: '#1e3a8a', pants: '#1f2937', hat: 'cap', hair: '#1a1a1a', skin: '#e0b48f', age: 'adult', build: 'slim' } }; /* variety.js PARTNERS */
function faceId(k) { const p = pc(); if (!LOOK[k]) return k; const id = 'pt2_' + k; try { p.sayAs(id, { name: FULL[k], icon: '👮', role: 'Your partner', look: LOOK[k] }); } catch (e) {} return id; }
function faces(m, n) { const p = pc(); if (!p.drawFace || !m.isConnected || m.hidden) return; let miss = 0; m.querySelectorAll('canvas[data-face]').forEach((cv) => { if (cv._ok) return; let r = null; try { r = p.drawFace(cv, faceId(cv.dataset.face), cv.dataset.face === H.S.vpart ? 'proud' : ''); } catch (e) {} if (r) cv._ok = 1; else miss++; }); if (miss && n < 12) setTimeout(() => faces(m, n + 1), 150); } /* portraits come back from the worker a moment later */
export function openCard() { const p = pc(); if (!H || !p.openModal) return false; css(); const cur = H.S.vpart || null, can = canSwap();
  p.openModal('<div class="sceneHead"><b>YOUR PARTNERS</b><h2>' + (cur ? esc(NAME[cur]) + ' is riding with you' : 'Riding alone') + '</h2><p>' + (can ? 'Before your first call you can ask for someone else. Each brings their own strength, and every ride moves their story.' : 'Who you ride with is set once the shift\'s first call is in. Ask again at your next roll call.') + '</p></div>' +
    KS.map((k) => rowHtml(k, cur === k, can)).join('') + '<div class="qAct"><button type="button" id="mDone">Done</button></div>');
  const m = document.getElementById('modal'); if (!m) return true; const d = m.querySelector('#mDone'); if (d) d.onclick = () => p.closeModal();
  faces(m, 0);
  m.querySelectorAll('.pt2Go').forEach((b) => { b.onclick = () => { const k = b.dataset.pt; p.closeModal(); swap(k); }; });
  H.stat('ptCard'); return true; }

// a shift the dice left you alone: one quiet chip before the first call, once a shift, through the pacing director
function soloLead() { const Z = X(), sh = shNow(), S = H.S; if (S.vpart || ((S.cfg || {}).rideWith === 'solo') || Z.solo === sh || (((S.stat || {}).shifts) || 0) < 3) return; Z.solo = sh; H.saveS();
  beat(() => { if (!canSwap() || H.S.vpart) return; H.ackChip('🚓 Riding alone today. Ask for a partner', () => openCard()); }, { after: 22, key: 'pt2solo' }); }

export function install(h) { H = h; css();
  const w = pc().WV && pc().WV(); if (w && w.on) { w.on('shift', () => { try { cs(); soloLead(); } catch (e) {} }); w.on('call', () => { try { cs().n++; H.saveS(); } catch (e) {} }); }
  { const el = document.getElementById('hPtn'); if (el && !el._pt2) { el._pt2 = 1; el.setAttribute('role', 'button'); el.tabIndex = 0; const go = (e) => { e.stopPropagation(); openCard(); }; el.addEventListener('click', go); el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') go(e); }); } }
  { const EP = pc().EP; if (EP && EP.afterCall && !EP._mt2) { const a0 = EP.afterCall; EP.afterCall = function (c, done) { try { streakRow(c); } catch (e) {} return a0.call(this, c, done); }; EP._mt2 = 1; } }
  { const P = pc().PART; if (P && P.afterCall && !P._mt2) { const a0 = P.afterCall; P.afterCall = function () { try { const p = partner(); if (p && NAME[p.k] && gated(p.k)) { almost(p.k); return; } } catch (e) {} return a0.apply(this, arguments); }; P._mt2 = 1; } }
  try { cs(); soloLead(); } catch (e) {}
  import('./mates3.js').then((m) => m.install(h)).catch(() => {}); /* Partners 265, 263, 269 (mech-v) */
  Object.assign(MB, { mates2: { X, swap, canSwap, openCard, nextBar, gated, streakRow, soloLead, cs, PR, GATE, NEED } });
  return MB.mates2; }

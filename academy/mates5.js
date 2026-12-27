// The week's goal (mechanics 500 item 261, mech-v, 2026-12-27). Lazy: loaded by mates4.js.
// In the squad room (or the class room, before you have a squad) the board has a goal for the academy week: pick one
// of three (clean calls, right answers, tips from people) and it holds all week. It never expires early and a missed
// week costs nothing. Reach it and a cup goes on the room's shelf for that week, 25 RP flies to the meter, and the next
// roll call puts it up on the projector. Reads the squad room (the board, via mechb.js MB.mail) and the call tally /
// stats; feeds the shelf, RP and the roll-call screen (MB.rcScr).
// Loop: take a call -> your career grows. Cheap: the afterCall wrapper and one string when the room opens.
import { MB } from './mechb.js';

const pc = () => (typeof window !== 'undefined' && window.__pc) || {};
const shNow = () => (pc().MEM ? pc().MEM.shiftNo : 0);
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[m]);
let H = null;
const weekOf = (S) => Math.floor(((S.cal && S.cal.day) || 1) / 5); /* academy weeks, as career18/19 count them */
export const GOALS = { clean: ['🧹', 'Clean calls', 12, 'calls with no wrong choice'], right: ['🎯', 'Right answers', 30, 'right answers on calls and drills'], tips: ['💡', 'Tips from people', 4, 'tips people give you'] };
const X = () => (H.S.wkGoal = H.S.wkGoal || { wk: -1, g: null, base: 0, n: 0, done: 0, cups: [], tell: null });
const who = () => (H.S.squad ? H.S.squad.name || 'Your squad' : 'Class 26-10');
function cur() { const Z = X(), wk = weekOf(H.S); if (Z.wk !== wk && Z.g) { Z.g = null; Z.done = 0; Z.n = 0; } return Z; }
export function progress() { const Z = cur(); if (!Z.g) return 0; return Z.g === 'clean' ? Z.n : Math.max(0, (((H.S.stat || {})[Z.g]) || 0) - Z.base); }
export function choose(g) { if (!GOALS[g]) return false; const Z = cur(); if (Z.g) return false; Z.wk = weekOf(H.S); Z.g = g; Z.n = 0; Z.base = g === 'clean' ? 0 : (((H.S.stat || {})[g]) || 0); Z.done = 0; H.stat('wkGoalSet'); H.saveS(); try { H.PREM.buzz('tap'); } catch (e) {} H.beep(523, .05, 'triangle', .03); return true; }
function check() { const Z = cur(); if (!Z.g || Z.done) return; const G = GOALS[Z.g]; if (progress() < G[2]) return; Z.done = 1; Z.cups.push({ g: Z.g, wk: Z.wk }); if (Z.cups.length > 40) Z.cups.shift(); Z.tell = { g: Z.g, sh: shNow() }; H.stat('wkGoal'); H.saveS();
  try { H.PACE.beat(() => { try { H.award(25, who() + ' made the week'); pc().toast('🏆 ' + who() + ' made the week: ' + G[2] + ' ' + G[1].toLowerCase() + '. A cup goes on the shelf.'); H.PREM.buzz('ok'); } catch (e) {} H.beep(523, .06, 'triangle', .03); setTimeout(() => H.beep(659, .06, 'triangle', .03), 90); setTimeout(() => H.beep(1047, .12, 'triangle', .03), 200); }, { pay: true, after: 2, key: 'wkgoal' }); } catch (e) {} }
function afterCall(c) { if (!c || c._wk) return; c._wk = 1; const Z = cur(); if (!Z.g) return; if (Z.g === 'clean') { const t = MB.mates && MB.mates.TALLY && MB.mates.TALLY.get(c); if (t && !t.b && t.g) { Z.n++; H.saveS(); } } check(); }
export function html() { const Z = cur(), G = Z.g && GOALS[Z.g], n = progress();
  const cups = Z.cups.length ? '<div class="wkCups">' + Z.cups.slice(-12).map((c) => '<span title="' + esc(GOALS[c.g][1]) + '">🏆<small>' + GOALS[c.g][0] + '</small></span>').join('') + '</div>' : '';
  const body = G ? '<p class="wkLine">' + G[0] + ' <b>' + esc(G[1]) + '</b>: ' + Math.min(n, G[2]) + ' of ' + G[2] + (Z.done ? ' · made it, the cup is on the shelf' : ' · it holds all week, and a missed week costs nothing') + '</p><div class="wkBar"><i style="width:' + Math.round(Math.min(1, n / G[2]) * 100) + '%"></i></div>'
    : '<p class="wkLine">Pick this week\'s goal. It holds until the week turns, and a missed week costs nothing.</p><div class="wkPick">' + Object.keys(GOALS).map((k) => '<button type="button" data-wkg="' + k + '">' + GOALS[k][0] + ' ' + GOALS[k][2] + ' ' + esc(GOALS[k][1].toLowerCase()) + '</button>').join('') + '</div>';
  setTimeout(wire, 0); return '<h3 class="srH">This week\'s goal</h3>' + body + cups; }
function wire() { document.querySelectorAll('#modal [data-wkg]').forEach((b) => { b.onclick = () => { if (!choose(b.dataset.wkg)) return; const box = b.closest('.wkPick'); if (box) { const tmp = document.createElement('div'); tmp.innerHTML = html(); const h = tmp.querySelector('.wkLine'), bar = tmp.querySelector('.wkBar'); const prev = box.previousElementSibling; if (prev && prev.classList.contains('wkLine')) prev.replaceWith(h); box.replaceWith(bar); } }; }); }
let CSS = false;
function css() { if (CSS) return; CSS = true; const s = document.createElement('style'); s.textContent = '.wkLine{margin:6px 0}.wkPick{display:flex;flex-wrap:wrap;gap:6px}.wkPick button{min-height:44px;padding:6px 10px;border-radius:10px;border:1px solid #f5b80088;background:rgba(245,184,0,.1);color:#f5d36b;font:inherit;cursor:pointer}.wkBar{height:8px;border-radius:4px;background:rgba(255,255,255,.1);overflow:hidden}.wkBar i{display:block;height:100%;background:#f5b800}.wkCups{display:flex;flex-wrap:wrap;gap:4px;margin-top:6px}.wkCups span{display:inline-flex;align-items:center;gap:1px;padding:2px 6px;border-radius:8px;background:rgba(245,184,0,.12)}'; document.head.appendChild(s); }
export function install(h) { H = h; css();
  { const EP = pc().EP; if (EP && EP.afterCall && !EP._mt5) { const a0 = EP.afterCall; EP.afterCall = function (c, done) { try { afterCall(c); } catch (e) {} return a0.call(this, c, done); }; EP._mt5 = 1; } }
  if (!MB._mt5) { MB._mt5 = 1; const m0 = MB.mail; MB.mail = function (e) { let r = ''; try { r = m0 ? m0.call(this, e) : ''; } catch (er) {} try { r += html(); } catch (er) {} return r; };
    const r0 = MB.rcScr; MB.rcScr = function () { try { const Z = X(), t = Z.tell; if (t && shNow() > t.sh) { Z.tell = null; H.saveS(); const G = GOALS[t.g]; return ['SQUAD GOAL', who() + ' made last week\'s goal: ' + G[2] + ' ' + G[1].toLowerCase() + '.', 'The cup is on the shelf. Do it again.']; } } catch (e) {} return r0 ? r0.apply(this, arguments) : null; }; }
  const w = pc().WV && pc().WV(); if (w && w.on) w.on('shift', () => { try { check(); } catch (e) {} });
  import('./squad2.js').then((m) => m.install(h)).catch(() => {}); /* squads: roles, emblem, callsign, rally, vote, lend, photo (mech-w) */
  Object.assign(MB, { wkGoal: { X, GOALS, choose, progress, html, check, afterCall } });
  return MB.wkGoal; }

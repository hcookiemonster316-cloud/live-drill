// Career and progression, part eight (mech-p, 2026-12-26). Lazy: loaded by career19.js. The weave's call event, one
// delegated click and a roll-call line; nothing per frame.
//
// Item 170, each unit's signature call ends with its own reward. Clearing the unit's signature call (careers.js
// LADDERS sig) plays a short unit-only payoff (a K9 treat toss, a marine pennant, the negotiator's coin...) and puts a
// keepsake on the unit's shelf, counted on the unit's career card. Reads careers.js; feeds the unit card and RP.
//
// Item 167, unit gear upgrades. Past the third rung, the unit's own gear takes two upgrades earned by its calls (ten
// and twenty-five more calls in the unit): the first makes the signature call pay more, the second brings it more often.
// Reads careers.js (calls in the unit) and items.js (the gear's name); feeds the signature call's pay and how often it
// comes (careers.js sigCall reads globalThis.__sigP).
//
// Item 168, certification refresh. A certification never goes away, but a refresher in the practice room (onb14.js)
// keeps a gold border on it for twenty academy days and pays 20 RP. When the border lapses, the range office says so
// once on the radio. Reads certs.js and the practice room; feeds the certification card's medal and RP.
import { MB } from './mechb.js';
import { LADDERS } from './careers.js';
import { CERTS } from './certs.js';
import { ITEMS } from './items.js';

const pc = () => (typeof window !== 'undefined' && window.__pc) || {};
const shNow = () => (pc().MEM ? pc().MEM.shiftNo : 0);
const E = (x) => String(x == null ? '' : x).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const buzz = (k) => { try { H.PREM.buzz(k); } catch (e) {} };
let H = null;
const beat = (fn, o) => H.PACE.beat(() => { try { fn(); } catch (e) {} }, o || {});
const radio = (w, t) => { try { pc().radio(w, t); } catch (e) {} };

// ------------------------------------------------------------------ 170: the unit's own reward
// [keepsake icon, keepsake name, the payoff narration, who says the last word, the line]
export const SIGR = {
  patrol: ['🦺', 'a crossing guard\'s thank-you card', 'The line moves. A crossing guard jogs over and presses a card into your hand: a drawing of your cruiser, with a smiling sun.', 'Crossing guard', 'The kids made it. Every one of them signed.'],
  swat: ['🛡', 'the team\'s challenge coin', 'The driver walks out with his hands up. The team leader flips you a coin with the unit crest on it.', 'Team leader', 'Nobody hurt, nobody rushed. That\'s the coin.'],
  k9: ['🐾', 'a treat pouch tab', 'The track ends at the rail yard fence. You toss Rex his treat; he catches it out of the air and leans on your leg.', 'K9 handler', 'He only leans on people he likes.'],
  neg: ['🪙', 'the negotiator\'s coin', 'He steps back from the rail and gets in the car. The team lead puts a worn coin in your palm.', 'Lead negotiator', 'We pass that one to whoever brought someone home.'],
  marine: ['🚩', 'the marina pennant', 'The boat is tied off clear of the swimmers. The harbormaster hands you the marina\'s pennant for the mast.', 'Harbormaster', 'Fly it on the patrol boat. Everybody on the water will know.'],
  brt: ['🌼', 'a paper flower', 'The man in the bathrobe lets you walk him to the curb. He takes a paper flower from his pocket and gives it to you.', 'Crisis partner', 'He makes those at the center. He gave you his best one.'],
  hoi: ['☕', 'a thermos sticker', 'The family has a room for tonight. The youngest sticks a sticker on your thermos.', 'Outreach lead', 'That thermos is famous now.'],
  det: ['📌', 'a red pin from the board', 'The gray sedan has a name now. The lead detective pulls a red pin off the board and hands it to you.', 'Lead detective', 'Your pin. You closed the thread.'],
  sro: ['📏', 'a class ruler with every name', 'The pickup line clears the ramp. A teacher hands you a ruler signed by her whole class.', 'Teacher', 'They voted on it. It was close between you and the janitor.'] };
const unitNow = () => H.S.unit;
const isSig = (c) => { const L = LADDERS[unitNow()]; return !!(L && c && c.title && c.title === L.sig[0]); };
function onSig(c) { const u = unitNow(), R = SIGR[u]; if (!R) return; const S = H.S, K = (S.ukeep = S.ukeep || {}); K[u] = (K[u] || 0) + 1; H.stat('unitSigRew'); H.saveS();
  const up = upLvl(u), pay = 20 + (up >= 1 ? 15 : 0);
  beat(() => { H.award(pay, 'Signature call: ' + R[1] + (up >= 1 ? ' (upgraded gear)' : '')); H.banner(R[0], 'Keepsake: ' + R[1], R[2]); buzz('final'); [523, 659, 784, 1047].forEach((f, i) => H.beep(f, .1, 'triangle', .04, i * .1)); }, { pay: true, any: true, after: 3, key: 'c20sig' });
  beat(() => radio(R[3], R[4] + ' (Unit shelf: ' + K[u] + '.)'), { after: 6, key: 'c20sigR' }); }

// ------------------------------------------------------------------ 167: gear upgrades
export const UP = [[40, 'Tuned', 'Signature calls pay +15 RP'], [55, 'Field-proven', 'Signature calls come more often']];
const calls = (u) => ((H.S.ucalls || {})[u] || 0);
export const upLvl = (u) => (LADDERS[u] ? UP.filter((x) => calls(u) >= x[0]).length : 0); /* past the third rung (30 calls), ten and twenty-five more */
const gearName = (u) => { const L = LADDERS[u], it = L && ITEMS.find((x) => x.id === L.gear); return it ? it.name : 'unit gear'; };
function upTick() { const S = H.S, u = unitNow(); if (!LADDERS[u] || calls(u) < 30) return; const G = (S.gearUp = S.gearUp || {}), l = upLvl(u); if ((G[u] || 0) >= l) return; G[u] = l; H.saveS(); H.stat('gearUp');
  beat(() => { H.banner('🔧', gearName(u) + ': ' + UP[l - 1][1], UP[l - 1][2] + '.'); buzz('ok'); radio('Quartermaster', 'Bring your ' + gearName(u).toLowerCase() + ' by the cage. ' + (l === 1 ? 'Earned it a tune-up.' : 'That one\'s seen enough calls to be the real thing now.')); }, { after: 4, key: 'c20up' }); }
// the signature call's chance (careers.js sigCall)
export const sigP = (u) => (upLvl(u) >= 2 ? .3 : .2);
export function cardRows(u) { if (!H || !LADDERS[u] || calls(u) < 15) return ''; /* the shelf once signature calls open, the upgrades once the gear is issued */ const K = (H.S.ukeep || {})[u] || 0, l = upLvl(u), R = SIGR[u];
  return (R ? '<div class="ctRow' + (K ? ' on' : '') + '"><span class="ctI">' + R[0] + '</span><span class="ctT"><b>Unit shelf: ' + K + ' keepsake' + (K === 1 ? '' : 's') + '</b><small>' + E(K ? R[1] + ', one for each signature call' : 'Clear a signature call to start it') + '</small></span></div>' : '') +
    (calls(u) < 30 ? '' : UP.map((x, i) => '<div class="ctRow' + (l > i ? ' on' : '') + '"><span class="ctI">🔧</span><span class="ctT"><b>' + E(gearName(u)) + ': ' + x[1] + '</b><small>' + E(x[2] + (l > i ? '' : ' · ' + x[0] + ' calls')) + '</small></span></div>').join('')); }

// ------------------------------------------------------------------ 168: certification refresh
const DAYS = 20, PRAC = { vo: 'tdir', evo: 'flares', night: 'flash', pursuit: 'perim', cit: 'deesc', judg: 'qual', ll: 'cuffs' };
const day = () => (H.S.cal && H.S.cal.day) || 1;
const R = () => (H.S.certRf = H.S.certRf || {});
export function gold(id) { if (!H || !(H.S.certs || {})[id]) return false; const r = R()[id]; return r ? day() - r.d < DAYS : true; } /* fresh from the course, and for twenty days after each refresher */
function seen() { Object.keys(H.S.certs || {}).forEach((id) => { if (!R()[id]) R()[id] = { d: day(), n: 0 }; }); } /* the border's clock starts the first academy day a certification is seen */
export const due = (id) => !!(H && (H.S.certs || {})[id] && !gold(id) && PRAC[id]);
export function rowBits(id) { if (!H || !(H.S.certs || {})[id]) return ''; return due(id) ? '<button type="button" class="ghost c20Rf" data-crf="' + id + '">Refresher</button>' : ''; }
export function refresh(id, done) { if (!due(id)) return false; const pr = globalThis.__pr14; if (!pr || !pr.run) return false; H.stat('certRefreshRun');
  pr.run(PRAC[id], (r) => { const ok = r === true || (typeof r === 'number' && r > 0) || (r && typeof r === 'object' && !r.fail && r.ok !== false) || r === undefined; if (!ok) { done && done(false); return; }
    R()[id] = { d: day(), n: ((R()[id] || {}).n || 0) + 1 }; H.stat('certRefresh'); H.saveS(); const C = CERTS.find((x) => x.id === id) || { name: id, icon: '🎓' };
    beat(() => { H.award(20, 'Refresher: ' + C.name); H.banner(C.icon, 'Refreshed: ' + C.name, 'The gold border is back for twenty days.'); buzz('ok'); }, { pay: true, any: true, after: 1 }); done && done(true); }); return true; }
function lapseTick() { seen(); const S = H.S, L = (S.certLapse = S.certLapse || {}); Object.keys(S.certs || {}).forEach((id) => { if (!PRAC[id] || gold(id) || L[id] === (R()[id] || {}).d) return; L[id] = (R()[id] || {}).d || -1; H.saveS(); const C = CERTS.find((x) => x.id === id); if (!C) return;
  beat(() => radio('Range office', C.name + ': your refresher\'s due. Nothing\'s taken away; the practice room has it when you have ten minutes.'), { after: 10, key: 'c20lapse' }); }); }

let CSS = false;
function css() { if (CSS || typeof document === 'undefined') return; CSS = true; const s = document.createElement('style'); s.textContent =
  '.ctRow.gold{box-shadow:inset 0 0 0 2px #f5b800;border-radius:8px;padding:4px 6px}.c20Rf{margin-left:auto;flex:none;font-size:.74rem;padding:5px 9px;border:1px solid #f5b80088;border-radius:8px;align-self:center}'; document.head.appendChild(s); }

export function install(h) { H = h; css(); import('./career21.js').then((m) => m.install(h)).catch(() => {}); /* 162, 164, 165 */ globalThis.__sigP = (u) => sigP(u); globalThis.__certGold = (id) => gold(id); globalThis.__certRow = (id) => rowBits(id); globalThis.__unitRows = (u) => cardRows(u);
  Object.assign(MB, { certRefresh: refresh }); try { seen(); H.saveS(); } catch (e) {}
  document.addEventListener('click', (e) => { const b = e.target && e.target.closest && e.target.closest('[data-crf]'); if (!b) return; e.stopPropagation(); refresh(b.dataset.crf); }, true);
  const w = pc().WV && pc().WV(); if (w && w.on) { w.on('call', (c) => { try { if (isSig(c)) onSig(c); upTick(); } catch (e) {} }); w.on('shift', () => { try { lapseTick(); } catch (e) {} }); }
  return { onSig, upLvl, sigP, gold, due, refresh, cardRows }; }

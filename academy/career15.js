// Career and progression, part three (mech-g, 2026-12-26). Lazy: loaded by career14.js (itself loaded by mechb.js's
// idle tick); nothing here runs per frame.
//
// Item 159, a performance review every five shifts. On every fifth shift report Castillo reviews the last five daily
// observation reports: three strengths in her words and one goal (the weakest row). The goal becomes the report row
// you work on (138's focus), and meeting it by the next review (that row up by a point, or at 5.5 or better) pays RP
// and a line of real praise. Reads talk2.js's reports (S.dor); feeds the focus row, RP and the field training sign-off,
// which needs a good report.
//
// Item 163, standing tiers you can see. Your standing (conduct.js) shows as one of five named tiers on the ID card,
// with what the tier opens (the specialty units whose bar it meets) and what the next one opens. Crossing into a
// higher tier gets a word from Castillo. Reads conduct.js's standing and units.js's bars; feeds the ID card and the
// career log.
//
// Item 157, a rested bonus after a break. Back after two or more days away, Castillo says so at the start, and your
// first three calls each pay 15 RP more. The opposite of a streak penalty: coming back feels good. Reads when you last
// played (S.lastSeen, kept by polish.js, read by mechb.js before this session counts); feeds RP.
//
// Item 166, the career log. A timeline of every rank, field training phase, ribbon, standing tier and unit, with the
// shift and the call that got it, on Your Path. Reads S.ftp, S.ribs, the rank and units; feeds Your Path.
const pc = () => (typeof window !== 'undefined' && window.__pc) || {};
const shNow = () => (pc().MEM ? pc().MEM.shiftNo : 0);
const E = (x) => String(x == null ? '' : x).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
let H = null;
import { UNITS } from './data.js';
import { MB } from './mechb.js';

// ------------------------------------------------------------------ 159: the review
export const ROWS = ['Radio', 'Interviews', 'Community', 'Knowledge', 'Tone'];
const GOOD = { Radio: 'Your radio is clean. Location first, and you answer when dispatch talks to you.', Interviews: 'You ask the next question, and people end up telling you things.', Community: 'People on your beat know your name. That doesn\'t happen by accident.', Knowledge: 'You use what you studied out here, not just in the classroom.', Tone: 'You stay level when it gets loud. People borrow that from you.' };
const GOAL = { Radio: 'Acknowledge dispatch every time and give your location first.', Interviews: 'When a story changes, ask about it. Ask one more question than you want to.', Community: 'Make time when there\'s no call. Stop, talk, wave back, text back.', Knowledge: 'Put three things from the book to work on the street each shift.', Tone: 'Fewer heavy moves. Slow down one beat before you push.' };
const PRAISE = { Radio: 'Dispatch asked who the new voice was. I told them.', Interviews: 'You got the second story out of a witness yesterday. That\'s the job done right.', Community: 'A woman on Bay Street asked me to tell you thanks. I\'m telling you.', Knowledge: 'You knew it cold out there. I didn\'t have to say a word.', Tone: 'Five shifts and nobody walked away from you angrier than they came.' };
const avg = (D, i) => (D.length ? D.reduce((a, d) => a + (d.r[i] || 0), 0) / D.length : 0);
export function review() { if (!H) return ''; const S = H.S, st = S.stat || {}, n = st.shifts || 0, sh = shNow(); if (n < 5 || n % 5 || (S.rev && S.rev.sh === sh)) return '';
  const D = (S.dor || []).slice(-5); if (D.length < 3) return ''; const A = ROWS.map((k, i) => [k, avg(D, i), i]), by = A.slice().sort((a, b) => b[1] - a[1]), top = by.slice(0, 3), low = by[by.length - 1];
  const was = S.rev && S.rev.goal, wasRow = was ? A.find((x) => x[0] === was.k) : null, met = !!(wasRow && (wasRow[1] >= was.v + 1 || wasRow[1] >= 5.5));
  S.rev = { sh, n, goal: { k: low[0], v: low[1] }, hist: ((S.rev && S.rev.hist) || []).concat([[n, top.map((x) => x[0]), low[0], met ? 1 : 0]]).slice(-12) };
  if (!S.dorF || !S.dorF.k) S.dorF = { k: low[0], st: 0, sh }; /* the goal becomes the row you work on (138) */
  H.stat('review'); if (met) { H.stat('reviewMet'); setTimeout(() => { H.award(50, 'a goal met in your review'); try { H.PREM.buzz('ok'); } catch (e) {} }, 1200); }
  log('review', 'Five-shift review: ' + top[0][0].toLowerCase() + ' is your strength', ''); H.saveS();
  return '<div class="t2Line c15Rev"><small>PERFORMANCE REVIEW · Sgt. Castillo · your last ' + D.length + ' reports</small>' +
    (was ? '<p class="' + (met ? 'ok' : '') + '"><b>' + (met ? '✔ Goal met: ' : 'Last goal: ') + E(was.k) + '</b> ' + E(met ? PRAISE[was.k] + ' +50 RP' : 'Not there yet (' + wasRow[1].toFixed(1) + ' of 7). It stays on your list.') + '</p>' : '') +
    top.map((x) => '<p><b>' + E(x[0]) + ' ' + x[1].toFixed(1) + '</b> ' + E(GOOD[x[0]]) + '</p>').join('') +
    '<p class="goal"><b>🎯 Goal: ' + E(low[0]) + '</b> ' + E(GOAL[low[0]]) + ' <i>Meet it by your next review for 50 RP.</i></p>' + (MB.c19rev ? MB.c19rev() : '') /* your style, named and paid (career19.js) */ + '</div>'; }

// ------------------------------------------------------------------ 163: standing tiers
export const TIERS = [[0, 'On probation', 'No unit will look at your file yet.'], [40, 'In good standing', 'The job, done straight. Nothing opens or closes.'], [60, 'Trusted', 'Opens the marine unit, then K9 and homeless outreach at 65.'], [70, 'Respected', 'Opens SWAT and school resource, then detectives, negotiators and the behavioral team at 75.'], [88, 'Above reproach', 'A unit lead may transfer you without a tryout.']];
export const tierOf = (v) => { let k = 0; TIERS.forEach((t, i) => { if (v >= t[0]) k = i; }); return k; };
const standing = () => { const S = H.S; return S.cond && S.cond.standing != null ? S.cond.standing : 70; };
export function tierId() { if (!H) return ''; const v = Math.round(standing()), k = tierOf(v), nx = TIERS[k + 1];
  return '</p><p class="c15Tier"><b>Standing: ' + E(TIERS[k][1]) + '</b> (' + v + ') · ' + E(TIERS[k][2]) + (nx ? '<br><small>' + E(nx[1]) + ' at ' + nx[0] + '</small>' : ''); }
function tierTick() { const S = H.S, k = tierOf(standing()); if (S.tierK == null) { S.tierK = k; return; } if (k === S.tierK) return; const up = k > S.tierK; S.tierK = k; H.saveS(); if (!up) return; log('tier', 'Standing: ' + TIERS[k][1], '');
  H.PACE.beat(() => { const p = pc(); if (p.toast) p.toast('📊 Castillo: "Your file reads ' + TIERS[k][1].toLowerCase() + ' now. ' + (k >= 2 ? 'Units read that line first."' : 'Keep it that way."')); try { H.PREM.buzz('ok'); } catch (e) {} H.stat('tierUp'); }, { after: 3, key: 'tierUp' }); }

// ------------------------------------------------------------------ 166: the career log
const RANKN = ['Cadet', 'Squad Leader 4', 'Squad Leader 3', 'Squad Leader 2', 'Squad Leader 1', 'Guide', 'Vice President', 'President', 'State Certified', 'Graduate'];
export function log(k, t, call) { const S = H.S; (S.carLog = S.carLog || []).push([k, t, shNow(), call != null ? call : ((S.lastCallT || '') + '').slice(0, 60)]); if (S.carLog.length > 120) S.carLog.shift(); }
function rankTick() { const S = H.S, p = pc(), r = p.rankIdx ? p.rankIdx() : 0; if (S.clogR == null) { S.clogR = r; return; } if (r > S.clogR) { for (let i = S.clogR + 1; i <= r; i++) log('rank', 'Made ' + (RANKN[i] || 'rank'), ''); S.clogR = r; H.saveS(); } else if (r < S.clogR) S.clogR = r; }
function unitTick() { const S = H.S, own = Object.keys(S.units || {}).filter((u) => u !== 'patrol' && S.units[u]); if (!S.clogU) { S.clogU = own; return; } own.forEach((u) => { if (S.clogU.indexOf(u) < 0) { S.clogU.push(u); const U = UNITS.find((x) => x.id === u); log('unit', 'Joined ' + (U ? U.name : u), ''); H.saveS(); } }); }
const ICON = { rank: '⬆️', phase: '🔰', ribbon: '🎖', tier: '📊', unit: '🛡', review: '📋', title: '🏷️' };
export function entries() { const S = H.S, out = (S.carLog || []).slice(); const has = (k, t) => out.some((e) => e[0] === k && e[1] === t);
  ((S.ftp && S.ftp.log) || []).forEach(([n, sh]) => { const t = 'Signed field training Phase ' + n; if (!has('phase', t)) out.push(['phase', t, sh, '']); });
  Object.entries(S.ribs || {}).forEach(([k, sh]) => { const t = 'Pinned the ' + k + ' ribbon'; if (!out.some((e) => e[0] === 'ribbon' && e[1].indexOf(k) >= 0)) out.push(['ribbon', t, sh, '']); });
  return out.sort((a, b) => a[2] - b[2]); }
export function open() { if (!H) return; const p = pc(), S = H.S, L = entries(), nm = { life: 'Life Saving', deesc: 'Crisis De-escalation', fto: 'Field Training', comm: 'Community Service', inv: 'Investigations', comd: 'Commendation', mark: 'Marksmanship', drive: 'Safe Driving', teach: 'Field Instructor' };
  const row = (e) => '<li><i>' + ((e[0] === 'title' && MB.c19patch && MB.c19patch(e[1])) || ICON[e[0]] || '•') + '</i><span><b>' + E(e[1].replace(/the (\w+) ribbon/, (m, k) => 'the ' + (nm[k] || k) + ' ribbon')) + '</b><small>Shift ' + (e[2] + 1) + (e[3] ? ' · after "' + E(e[3]) + '"' : '') + '</small></span></li>';
  p.openModal('<div class="sceneHead"><b>CAREER LOG</b><h2>' + E(S.cs || 'Cadet') + '</h2><p>Every rank, phase, ribbon and step, in the order you earned them.</p></div><ol class="c15Log">' + (L.length ? L.map(row).join('') : '<li><i>📓</i><span><b>Nothing logged yet</b><small>Your first rank, phase or ribbon starts it.</small></span></li>') + '</ol><div class="qAct"><button type="button" id="mClose">Done</button></div>');
  css(); const b = document.getElementById('mClose'); if (b) b.onclick = () => p.closeModal(); H.stat('careerLog'); }
export const count = () => (H ? entries().length : 0);

let CSS = false;
function css() { if (CSS || typeof document === 'undefined') return; CSS = true; const s = document.createElement('style'); s.textContent =
  '.c15Rev p{margin:4px 0;font-size:.84rem;color:#cbd5e1}.c15Rev p b{color:#f8fafc}.c15Rev p.ok b{color:#86efac}.c15Rev p.goal{border-top:1px dashed #334155;padding-top:5px}.c15Rev p.goal i{display:block;color:#a5b0c7;font-size:.76rem}' +
  '.c15Tier small{color:#a5b0c7}.c15Log{list-style:none;margin:6px 0;padding:0 0 0 14px;border-left:2px solid #f5b800;max-height:52vh;overflow:auto}.c15Log li{display:flex;gap:8px;align-items:flex-start;margin:0 0 8px;position:relative}' +
  '.c15Log li:before{content:"";position:absolute;left:-20px;top:6px;width:9px;height:9px;border-radius:50%;background:#f5b800;box-shadow:0 0 0 3px #111827}.c15Log li i{font-style:normal}.c15Log li b{display:block;font-size:.9rem}.c15Log li small{color:#a5b0c7;font-size:.76rem}';
  document.head.appendChild(s); }

let REST0 = 0; export function restStart(away0, now) { const S = H.S; if (!away0 || (now - away0) / 864e5 < 2 || (S.rest && S.rest.at === away0)) return false; S.rest = { n: 3, at: away0, d: Math.floor((now - away0) / 864e5) }; H.saveS(); REST0 = 1;
  H.PACE.beat(() => { const p = pc(); if (p.radio) p.radio('Sgt. Castillo', 'Look who\'s back after ' + S.rest.d + ' days. Rested. Your first three calls, I\'m counting extra.'); H.stat('restBack'); }, { after: 6, key: 'rest' }); return true; }
function restCall() { const S = H.S, R = S.rest; if (!R || !(R.n > 0)) return; R.n--; H.stat('rested'); H.saveS(); setTimeout(() => H.award(15, 'rested' + (R.n ? '' : ': the last of it')), 1400); }
export function install(h) { H = h; css(); try { restStart(MB.away0 || 0, Date.now()); } catch (e) {} const w = pc().WV && pc().WV(); if (w && w.on) { w.on('end', () => { try { return review(); } catch (e) { return ''; } }); w.on('call', (c) => { if (c && c.title) H.S.lastCallT = String(c.title).slice(0, 60); try { restCall(); } catch (e) {} }); } /* the call that got it, for the log */ return { restStart, tick: () => { try { rankTick(); tierTick(); unitTick(); } catch (e) {} }, tierId, open, count, log, review }; }

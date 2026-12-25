// Polish8's feedback pieces (mechanics list, Feedback and juice), loaded lazily by mechb.js's tick, never at boot.
//   28 Building entry stamp: the first time you walk into a building, a passport stamp with its name, the district and
//      the academy day thunks into the corner; tap it for your stamp book. 3 RP a new building, 25 RP every 10th.
//   32 Payday payslip: on the 1st and the 15th, one chip through the pacing beat; the slip itemizes the cash you earned
//      since the last payday by where it came from, counting up line by line, then pays certification pay ($10 each).
// Loop: drive the city (stamps) and your career grows (pay). Reads S.inside (game.js enterBuilding), S.ledger
// (weave.js award), certs, termtime's payday; feeds RP, the wallet, the stamp book and the Regular Customer trophy's
// count. Both wait while a conversation, call card or modal is up (time and place). Cheap: one check a second that
// compares a count, one element per stamp.
import { answer } from './answer.js';
let H = null, S = null, nIn = -1, held = [];
const q = (k) => typeof location !== 'undefined' && new RegExp('[?&]' + k + '\\b').test(location.search), off = (k) => q('mock') && !q(k); /* test runs opt in with &stamps / &payday */
const pc = () => (typeof window !== 'undefined' && window.__pc) || null;
const busy = () => { const q = (s) => { const e = document.querySelector(s); return !!(e && e.getClientRects().length); }; return q('#dlg:not([hidden])') || q('.modal.open') || q('#modal:not([hidden])') || q('.scBox') || q('.promo') || q('.paySlip') || !!document.querySelector('.ringOn, .callCard.on'); };
const DN = ['Central', 'Riverside', 'Eastside', 'Harbor', 'Northgate'];
const day = () => (S && S.cal && S.cal.day) || 1;
const ring = (txt, sub, col) => '<svg viewBox="0 0 120 120" aria-hidden="true"><g fill="none" stroke="' + col + '" stroke-width="3"><circle cx="60" cy="60" r="54"/><circle cx="60" cy="60" r="44" stroke-width="1.5"/></g>' +
  '<text x="60" y="56" text-anchor="middle" fill="' + col + '" font-family="Meridian,sans-serif" font-weight="700" font-size="' + (txt.length > 14 ? 9 : 11) + '">' + esc(txt.toUpperCase().slice(0, 22)) + '</text>' +
  '<text x="60" y="74" text-anchor="middle" fill="' + col + '" font-family="Meridian,sans-serif" font-size="8" letter-spacing="1.5">' + esc(sub) + '</text></svg>';
const esc = (t) => String(t == null ? '' : t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const COLS = ['#b4532a', '#2f6f8f', '#7a4ea8', '#2c7a4b', '#9a6b12'];
let CSS = false;
function css() { if (CSS) return; CSS = true; const s = document.createElement('style'); s.textContent =
  '.jStamp{position:fixed;left:14px;top:max(230px,32vh);z-index:60;width:92px;height:92px;border:0;padding:0;background:rgba(241,234,216,.94);border-radius:50%;box-shadow:0 4px 14px rgba(0,0,0,.45);cursor:pointer;transform:rotate(-12deg) scale(2.4);opacity:0;animation:jSt .34s cubic-bezier(.5,0,.75,0) forwards}' +
  '.jStamp svg{width:100%;height:100%;display:block}.jStamp.out{animation:jStO .4s ease-in forwards}' +
  '@keyframes jSt{80%{transform:rotate(-12deg) scale(.92);opacity:1}to{transform:rotate(-12deg) scale(1);opacity:1}}@keyframes jStO{to{transform:rotate(-12deg) translateY(30px);opacity:0}}' +
  '.jBook,.paySlip{position:fixed;inset:0;z-index:80;display:flex;align-items:center;justify-content:center;background:rgba(6,9,16,.62)}' +
  '.jBook>div,.paySlip>div{width:min(420px,92vw);max-height:84vh;overflow:auto;background:#f1ead8;color:#1d2333;border-radius:12px;padding:16px 16px 12px;box-shadow:0 10px 40px rgba(0,0,0,.5);font:14px/1.4 Meridian Text,Meridian,sans-serif}' +
  '.jBook h3,.paySlip h3{margin:0 0 2px;font:700 18px Meridian,sans-serif}.jBook small,.paySlip small{color:#6b5a36;letter-spacing:.12em;font-size:.7rem}' +
  '.jBook .jg{display:grid;grid-template-columns:repeat(auto-fill,minmax(76px,1fr));gap:6px;margin:10px 0}.jBook .jg i{display:block;aspect-ratio:1;transform:rotate(var(--r))}.jBook .jg i.no{opacity:.18;filter:grayscale(1)}' +
  '.jBook button,.paySlip button{width:100%;margin-top:10px;padding:12px;border:0;border-radius:10px;background:#1d2333;color:#f1ead8;font:700 15px Meridian,sans-serif;cursor:pointer}' +
  '.paySlip .pr{display:grid;grid-template-columns:1fr auto;gap:2px 12px;padding:4px 0;border-bottom:1px dashed #b9a77f;font:13px/1.45 Meridian Text,Meridian,sans-serif;font-variant-numeric:tabular-nums;opacity:0;transform:translateX(-6px);transition:opacity .2s,transform .2s}.paySlip .pr.on{opacity:1;transform:none}.paySlip .pr b{text-align:right}' +
  '.paySlip .pr.tot{border:0;border-top:2px solid #1d2333;margin-top:4px;font-weight:700;font-size:15px}.paySlip .pr em{grid-column:1/-1;font-style:normal;color:#6b5a36;font-size:11px}' +
  '@media (prefers-reduced-motion: reduce){.jStamp{animation:none;transform:rotate(-12deg);opacity:1}.paySlip .pr{transition:none}}';
  document.head.appendChild(s); }
const thunk = () => { if (!S.sound || !H.beep) return; H.beep(96, .09, 'square', .05); H.beep(64, .14, 'sine', .06, .02); H.beep(1400, .02, 'triangle', .015, .05); };
// ---------------------------------------------------------------- 28: the stamp
function stampCheck() { if (off('stamps')) return; const I = S.inside || {}; let n = 0; for (const k in I) n++; if (!S.stamps) { S.stamps = {}; for (const k in I) S.stamps[k] = { d: +k.split(':')[0] || 0, old: 1 }; } /* a save from before the stamps: what you saw already is in the book, quietly */ if (n === nIn) return; nIn = n;
  const st = (S.stamps = S.stamps || {}); for (const k in I) if (!st[k]) { const d = +k.split(':')[0] || 0; st[k] = { d, day: day(), sh: (pc() && pc().MEM && pc().MEM.shiftNo) || 0 }; held.push(k); }
  if (H.saveS) H.saveS(); }
function stampShow() { if (!held.length || busy() || document.querySelector('.jStamp')) return; const k = held.shift(), o = (S.stamps || {})[k] || {}, name = k.split(':').slice(1).join(':'), n = Object.keys(S.stamps).length;
  css(); const b = document.createElement('button'); b.type = 'button'; b.className = 'jStamp'; b.setAttribute('aria-label', 'Stamped: ' + name + '. Open your stamp book'); b.innerHTML = ring(name, (DN[o.d] || 'PORT MERIDIAN').toUpperCase() + (o.day ? ' · DAY ' + o.day : ''), COLS[o.d] || COLS[0]);
  document.body.appendChild(b); setTimeout(() => { thunk(); if (H.PREM) H.PREM.buzz('tap'); }, 300);
  const pay = n % 10 === 0 ? 25 : 3; setTimeout(() => { if (H.award) H.award(pay, n % 10 === 0 ? n + ' buildings stamped' : 'new building stamped'); if (n % 10 === 0) answer('medium', b, { silent: true }); }, 420);
  let gone = false; const out = () => { if (gone) return; gone = true; b.classList.add('out'); setTimeout(() => b.remove(), 420); };
  b.onclick = () => { out(); book(); }; setTimeout(out, 4200); if (H.stat) H.stat('stamp'); }
export function book() { css(); if (!S) S = (pc() || {}).S || {}; const st = S.stamps || {}, ks = Object.keys(st), el = document.createElement('div'); el.className = 'jBook'; el.setAttribute('role', 'dialog');
  const byD = [0, 1, 2, 3, 4].map((d) => ks.filter((k) => st[k].d === d)).filter((a) => a.length);
  el.innerHTML = '<div><small>FIELD JOURNAL</small><h3>Stamp book · ' + ks.length + '</h3><p>Every building you have walked into. Every tenth pays 25 RP.</p>' + byD.map((a) => '<small>' + esc((DN[st[a[0]].d] || '').toUpperCase()) + '</small><div class="jg">' + a.map((k, i) => '<i style="--r:' + ((i * 37 % 21) - 10) + 'deg" title="' + esc(k.split(':').slice(1).join(':')) + '">' + ring(k.split(':').slice(1).join(':'), st[k].day ? 'DAY ' + st[k].day : '', COLS[st[k].d] || COLS[0]) + '</i>').join('') + '</div>').join('') +
    (ks.length ? '' : '<p>No stamps yet. Walk into a building.</p>') + '<button type="button">Close</button></div>';
  document.body.appendChild(el); const close = () => { el.remove(); removeEventListener('keydown', k, true); }; const k = (e) => { if (e.key === 'Escape' || e.key === 'Enter') { e.preventDefault(); e.stopImmediatePropagation(); close(); } };
  addEventListener('keydown', k, true); el.querySelector('button').onclick = close; el.querySelector('button').focus(); el.onclick = (e) => { if (e.target === el) close(); }; }
// ---------------------------------------------------------------- 32: payday
const SYS = { calls: 'Calls and stops', learning: 'Study and facts', people: 'People you helped', cases: 'Cases and side work', city: 'The city and finds', squad: 'Squad and co-op' };
export function slip(o) { o = o || {}; css(); const p = pc(), sh = (p && p.MEM && p.MEM.shiftNo) || 0, since = S.paySh == null ? sh - 14 : S.paySh, g = {};
  (S.ledger || []).forEach((r) => { if (Array.isArray(r) && r[0] > since && r[2] > 0) { const k = SYS[r[4]] || (r[4] ? String(r[4])[0].toUpperCase() + String(r[4]).slice(1) : 'Other'); g[k] = (g[k] || 0) + r[2]; } });
  const certs = Object.keys(S.certs || {}).length, cp = certs * 10, rows = Object.keys(g).sort((a, b) => g[b] - g[a]).map((k) => [k, g[k]]);
  rows.push(['Certification pay' + (certs ? ' · ' + certs + ' × $10' : ''), cp, certs ? '' : 'Earn a certification to draw it every payday.']);
  const tot = rows.reduce((a, r) => a + r[1], 0), el = document.createElement('div'); el.className = 'paySlip'; el.setAttribute('role', 'dialog');
  el.innerHTML = '<div><small>PORT MERIDIAN PD · PAYROLL</small><h3>Payslip · ' + esc(S.cs || 'Cadet') + '</h3><p>Since your last payday. Earned on the street, paid on the 1st and the 15th.</p>' +
    rows.map((r) => '<div class="pr"><span>' + esc(r[0]) + '</span><b data-v="' + r[1] + '">$0</b>' + (r[2] ? '<em>' + esc(r[2]) + '</em>' : '') + '</div>').join('') + '<div class="pr tot"><span>This period</span><b data-v="' + tot + '">$0</b></div><button type="button">Bank it</button></div>';
  document.body.appendChild(el); const prs = [...el.querySelectorAll('.pr')]; let i = 0;
  const step = () => { if (!el.isConnected || i >= prs.length) return; const r = prs[i++], v = +r.querySelector('b').dataset.v; r.classList.add('on'); let t0 = 0; const run = (now) => { t0 = t0 || now; const k = Math.min(1, (now - t0) / 380); r.querySelector('b').textContent = '$' + Math.round(v * k); if (k < 1) requestAnimationFrame(run); }; requestAnimationFrame(run);
    if (S.sound && H.beep && v) { H.beep(i === prs.length ? 1568 : 1319, .05, 'triangle', .03, .3); H.beep(i === prs.length ? 2093 : 1760, .09, 'triangle', .03, .36); } if (i === prs.length) answer('medium', r.querySelector('b'), { silent: true }); setTimeout(step, 420); };
  setTimeout(step, 260); S.paySh = sh; S.payDay = o.key || S.payDay; if (cp) S.cash = (S.cash || 0) + cp; if (H.stat) H.stat('payday'); if (H.saveS) H.saveS();
  const close = () => { el.remove(); removeEventListener('keydown', k, true); if (cp && H.banner) H.banner('💵', 'Payday', '+$' + cp + ' certification pay. $' + tot + ' this period.'); };
  const k = (e) => { if (e.key === 'Escape' || e.key === 'Enter') { e.preventDefault(); e.stopImmediatePropagation(); close(); } }; addEventListener('keydown', k, true); el.querySelector('button').onclick = close; el.querySelector('button').focus(); return { rows, tot, cp }; }
let payAsked = '';
function payCheck() { if (off('payday')) return; const p = pc(); if (!p || !p.TT || !p.late || !p.late.ackChip || !H.PACE) return; let pd = false; try { pd = p.TT().payday(); } catch (e) {} if (!pd) return;
  const sh = p.MEM ? p.MEM.shiftNo : 0, key = 'd' + day(); if ((S.paySh != null && sh - S.paySh < 3 && sh >= S.paySh) || payAsked === key + sh) return; payAsked = key + sh; /* once a payday: a term's day 1 comes back, the shift count does not */
  H.PACE.beat(() => p.late.ackChip('💵 Payday: your payslip is in', () => slip({ key })), { key: 'payday' }); }
export function installJuice(H0) { H = H0; S = H.S; try { stampCheck(); } catch (e) {} /* seed the book before anything can be entered */ if (typeof setInterval !== 'undefined') setInterval(() => { try { stampCheck(); stampShow(); } catch (e) {} }, 1000);
  setInterval(() => { try { payCheck(); } catch (e) {} }, 15000); try { payCheck(); } catch (e) {} return { book, slip, stampCheck, payCheck }; }

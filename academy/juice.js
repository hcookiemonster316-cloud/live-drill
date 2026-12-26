// Polish8's feedback pieces (mechanics list, Feedback and juice), loaded lazily by mechb.js's tick, never at boot.
//   28 Building entry stamp: the first time you walk into a building, a passport stamp with its name, the district and
//      the academy day thunks into the corner; tap it for your stamp book. 3 RP a new building, 25 RP every 10th.
//   32 Payday payslip: on the 1st and the 15th, one chip through the pacing beat; the slip itemizes the cash you earned
//      since the last payday by where it came from, counting up line by line, then pays certification pay ($10 each).
//   26 End of watch walk: before the grade lands, the shift's ledger walks past as a line of icons, each with a tick.
//   27 Silence after a heavy call: the score drops out for two seconds, then comes back and resolves.
//   10 Caught it: rolled up with the camera dark and turned it on before contact: a tag off the REC chip, 4 RP, a debrief row.
//   12 Trust ripple: a block's trust rises and a wide green wave rolls out from you.
//   31 Chapter bar: a segment per story step under the objective; a finished step lights its segment with a shimmer.
// Loop: drive the city (stamps) and your career grows (pay). Reads S.inside (game.js enterBuilding), S.ledger
// (weave.js award), certs, termtime's payday; feeds RP, the wallet, the stamp book and the Regular Customer trophy's
// count. Both wait while a conversation, call card or modal is up (time and place). Cheap: one check a second that
// compares a count, one element per stamp.
import { answer } from './answer.js';
let H = null, S = null, nIn = -1, held = [], J2 = null;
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
  '.eowWalk .ewShare{display:block;margin:6px auto 0;padding:6px 12px;min-height:32px;border:1px solid rgba(245,184,0,.5);border-radius:8px;background:none;color:#f5d36b;font:600 12px Meridian,sans-serif;letter-spacing:.06em;cursor:pointer}' +
  '.paySlip .pr{display:grid;grid-template-columns:1fr auto;gap:2px 12px;padding:4px 0;border-bottom:1px dashed #b9a77f;font:13px/1.45 Meridian Text,Meridian,sans-serif;font-variant-numeric:tabular-nums;opacity:0;transform:translateX(-6px);transition:opacity .2s,transform .2s}.paySlip .pr.on{opacity:1;transform:none}.paySlip .pr b{text-align:right}' +
  '.paySlip .pr.tot{border:0;border-top:2px solid #1d2333;margin-top:4px;font-weight:700;font-size:15px}.paySlip .pr em{grid-column:1/-1;font-style:normal;color:#6b5a36;font-size:11px}' +
  '.eowWalk{text-align:center;margin:6px 0 2px}.eowWalk small{letter-spacing:.14em;font-size:.66rem;opacity:.7}.eowWalk p{margin:2px 0 0;font-size:.78rem;opacity:.8}' +
  '.ewLine{position:relative;display:flex;justify-content:center;flex-wrap:wrap;gap:6px;padding:6px 0}.ewLine::before{content:"";position:absolute;left:10%;right:10%;top:50%;height:2px;background:rgba(245,184,0,.3)}' +
  '.ewLine>i{position:relative;font-style:normal;font-size:17px;width:32px;height:32px;display:grid;place-items:center;border-radius:50%;background:#1b2132;border:2px solid #3b4357;opacity:0;transform:translateY(-16px) scale(.5)}' +
  '.ewLine>i.on{opacity:1;transform:none;border-color:#e3b341;transition:opacity .16s,transform .3s cubic-bezier(.2,1.5,.4,1),border-color .4s}' +
  '.chSeg{position:absolute;left:12px;right:12px;bottom:3px;height:3px;display:flex;gap:2px;border-radius:2px;overflow:hidden;pointer-events:none}.chSeg b{flex:1;background:rgba(255,255,255,.16);border-radius:2px}.chSeg b.on{background:#e3b341}' +
  '.chSeg b.new{animation:chN .7s ease-out}.chSeg.shim::after{content:"";position:absolute;top:0;bottom:0;width:34%;left:-34%;background:linear-gradient(90deg,transparent,rgba(255,244,200,.95),transparent);animation:chS 1s ease-out forwards}' +
  '@keyframes chS{to{left:100%}}@keyframes chN{from{background:#fff8d6}}' +
  '.jCaught{position:fixed;z-index:60;transform:translate(-50%,-100%);padding:4px 10px;border-radius:999px;background:#14361f;border:1.5px solid #86efac;color:#dcfce7;font:700 13px Meridian,sans-serif;pointer-events:none;animation:jCg 1.8s ease-out forwards}@keyframes jCg{0%{opacity:0;margin-top:8px}15%{opacity:1;margin-top:0}75%{opacity:1}to{opacity:0;margin-top:-22px}}' +
  '@media (prefers-reduced-motion: reduce){.chSeg.shim::after{animation:none;opacity:0}.ewLine>i,.ewLine>i.on{transition:none;transform:none}.jStamp{animation:none;transform:rotate(-12deg);opacity:1}.paySlip .pr{transition:none}}';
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
const NIGHT = 'Night differential'; let nn = 0; const SYS = { calls: 'Calls and stops', learning: 'Study and facts', people: 'People you helped', cases: 'Cases and side work', city: 'The city and finds', squad: 'Squad and co-op' };
export function slip(o) { o = o || {}; css(); const p = pc(), sh = (p && p.MEM && p.MEM.shiftNo) || 0, since = S.paySh == null ? sh - 14 : S.paySh, g = {}; nn = 0;
  (S.ledger || []).forEach((r) => { if (Array.isArray(r) && r[0] > since && r[2] > 0) { const k = /^Night differential/.test(r[3] || '') ? NIGHT : SYS[r[4]] || (r[4] ? String(r[4])[0].toUpperCase() + String(r[4]).slice(1) : 'Other'); g[k] = (g[k] || 0) + r[2]; if (k === NIGHT) nn++; } }); /* night pay on its own line (polish8's note: shift13.js pays it on every night call) */
  const certs = Object.keys(S.certs || {}).length, cp = certs * 10, rows = Object.keys(g).filter((k) => k !== NIGHT).sort((a, b) => g[b] - g[a]).map((k) => [k, g[k]]); if (g[NIGHT]) rows.push([NIGHT + ' · ' + nn + ' night call' + (nn === 1 ? '' : 's'), g[NIGHT], 'Every call on a night shift pays a little more.']);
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
// ---------------------------------------------------------------- 26: the end of watch walks the shift
// Before the grade lands, what you did this shift walks past as a line of icons (calls, study, people, cases, the city,
// the squad), each landing with a rising tick, in the order it happened; the grade still lands on the beat (game.js).
const ICO = { calls: '🚓', learning: '📚', people: '🤝', cases: '🗂️', city: '🏙️', squad: '🛡️' }, LBL = { calls: ['call', 'calls'], learning: ['study', 'study'], people: ['person helped', 'people helped'], cases: ['case step', 'case steps'], city: ['city find', 'city finds'], squad: ['squad moment', 'squad moments'] }, lb = (k, n) => n + ' ' + LBL[k][n === 1 ? 0 : 1];
export function walk() { const p = pc(), sh = p && p.MEM ? p.MEM.shiftNo : 0, rows = (S.ledger || []).filter((r) => Array.isArray(r) && r[0] === sh && r[1] > 0 && ICO[r[4]]);
  if (rows.length) setTimeout(() => walkRun(rows), 0); return ''; }
function walkRun(rows) { const g = document.querySelector('.rpt .rptGrade'); if (!g || document.querySelector('.rpt .eowWalk')) return; css();
  const n = Math.min(10, rows.length), pick = Array.from({ length: n }, (_, i) => rows[Math.floor(i * rows.length / n)]), cnt = {}; rows.forEach((r) => { cnt[r[4]] = (cnt[r[4]] || 0) + 1; });
  const el = document.createElement('div'); el.className = 'eowWalk'; el.setAttribute('aria-label', 'Your shift: ' + Object.keys(cnt).map((k) => lb(k, cnt[k])).join(', '));
  el.innerHTML = '<small>YOUR SHIFT</small><div class="ewLine">' + pick.map((r) => '<i title="' + esc(r[3]) + '">' + ICO[r[4]] + '</i>').join('') + '</div><p>' + Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a]).map((k) => lb(k, cnt[k])).join(' · ') + '</p>';
  g.parentNode.insertBefore(el, g); const is = el.querySelectorAll('.ewLine>i');
  pick.forEach((r, i) => setTimeout(() => { if (!is[i]) return; is[i].classList.add('on'); if (S.sound && H.beep) H.beep(523 + i * 52, .05, 'triangle', .022); }, 90 + i * 95));
  // the walk goes on the share card too (polish9): one quiet link under it, once it has landed
  setTimeout(() => { if (!el.isConnected) return; const b = document.createElement('button'); b.type = 'button'; b.className = 'ewShare'; b.textContent = 'Share this shift'; el.appendChild(b);
    b.onclick = () => { const p = pc(), gr = (g.textContent || '').trim().slice(0, 3), top = Object.keys(cnt).sort((a, c) => cnt[c] - cnt[a]).slice(0, 4); if (H.stat) H.stat('eowShare');
      import('./sharecard.js').then((m) => m.shareCard({ kick: 'END OF WATCH', icon: '🚓', title: S.shTitle && S.shTitle.t && S.shTitle.sh === ((p && p.MEM && p.MEM.shiftNo) || 0) ? S.shTitle.t : gr ? 'Grade ' + gr : 'End of watch', /* the shift's title (shift13.js) */ sub: (S.cs || '') + ' · Academy day ' + ((S.cal && S.cal.day) || 1), rows: top.map((k) => [ICO[k], lb(k, cnt[k])]), walk: pick.map((r) => ICO[r[4]]), best: S.s14 && S.s14.hl0 && window.__s14 && window.__s14.hlImg() && S.s14.hl0.sh === ((p && p.MEM && p.MEM.shiftNo) || 0) ? { img: window.__s14.hlImg(), t: S.s14.hl0.t, hh: S.s14.hl0.hh } : null, /* the top highlight (shift14.js) */ file: 'end-of-watch' }, { stat: (k) => H.stat && H.stat(k), toast: (t) => p && p.toast && p.toast(t) })).catch(() => {}); }; }, 300 + n * 95); }
// ---------------------------------------------------------------- 27: silence after a heavy call
// A priority-one call, or one on a heavy lesson (pacing.js marks it), ends with the score dropping out for two seconds
// so only the city plays, then the music comes back and resolves on the 'stand' sting.
let hushT = 0;
function hush(c) { const p = pc(), m = p && p.music; if (!c || !S.sound || !m || !m.volume || !m.isOn || !m.isOn() || !S.cfg) return;
  let heavy = c.prio === 1; try { heavy = heavy || H.PACE.dbg.due > 24; } catch (e) {} if (!heavy) return;
  const v = S.cfg.music == null ? .8 : S.cfg.music; globalThis.__hushAt = performance.now(); m.volume(v * .03, .35); clearTimeout(hushT);
  hushT = setTimeout(() => { const d = document.getElementById('dlg'); m.volume(d && !d.hidden ? v * .5 : v, 1.1); try { m.sting('stand'); } catch (e) {} }, 2200); }
// ---------------------------------------------------------------- 31: the chapter bar under the objective
// The objective bar (game.js objBar) gets a thin strip of segments, one per step of the chapter you're on; a finished
// step lights its segment and a shimmer runs the strip's length. Re-attached whenever the bar redraws (a mutation
// observer on that one element, so nothing runs per frame).
let chObs = null, chLast = null;
function chStrip() { const el = document.getElementById('objBar'), p = pc(); if (!el || !p || !p.W || el.hidden || el.classList.contains('side') || el.classList.contains('r12od')) return; const C = (p.CHAPTERS || []).find((c) => c.d === p.W.did); if (!C || !C.steps) return;
  const n = C.steps.length, i = Math.min(n, (S.story || {})[C.d] || 0); if (n < 2 || i >= n) { const o = el.querySelector('.chSeg'); if (o) o.remove(); return; }
  let s = el.querySelector('.chSeg'); const key = C.d + ':' + i + '/' + n; if (s && s.dataset.k === key) return; css();
  if (!s) { s = document.createElement('i'); s.className = 'chSeg'; s.setAttribute('aria-hidden', 'true'); el.appendChild(s); }
  s.dataset.k = key; s.innerHTML = Array.from({ length: n }, (_, k) => '<b' + (k < i ? ' class="on"' : '') + '></b>').join('');
  const grew = chLast && chLast.d === C.d && i > chLast.i; chLast = { d: C.d, i };
  if (grew) { const b = s.children[i - 1]; if (b) { b.classList.add('new'); } s.classList.remove('shim'); void s.offsetWidth; s.classList.add('shim'); if (S.sound && H.beep) { H.beep(784, .06, 'triangle', .025); H.beep(1175, .1, 'triangle', .022, .08); } } }
function chWatch() { const el = document.getElementById('objBar'); if (!el || chObs) return; chObs = new MutationObserver(() => { chObs.disconnect(); try { chStrip(); } catch (e) {} chObs.observe(el, { childList: true, attributes: true, attributeFilter: ['hidden', 'class'] }); });
  chObs.observe(el, { childList: true, attributes: true, attributeFilter: ['hidden', 'class'] }); chStrip(); }
// ---------------------------------------------------------------- 10: "Caught it"
// One step from a mistake and you caught it: you rolled up with the camera dark, and switched it on before contact (the
// call card still up, game.js clears the miss). A small "Caught it" tag rises off the REC chip, 4 RP, and the call's
// debrief says so. Read once a second from the call the game already keeps; no new hook.
let cwCall = null;
function caught(c0) { const p = pc(), c = c0 || (p && p.call); if (!c || !c.accepted) { cwCall = null; return; } if (c.bwcOff === 1) { cwCall = c; return; }
  if (cwCall !== c || c.bwcOff !== 0 || c.caught) return; c.caught = 1; cwCall = null; css(); const b = document.getElementById('hBwc'), t = document.createElement('div'); t.className = 'jCaught'; t.textContent = '✋ Caught it';
  const r = b && b.getBoundingClientRect(); t.style.left = Math.round(r && r.width ? r.left + r.width / 2 : innerWidth / 2) + 'px'; t.style.top = Math.round(r && r.height ? r.top - 8 : innerHeight * .3) + 'px'; document.body.appendChild(t); setTimeout(() => t.remove(), 1900);
  answer('small', b || t); (c.mbRows = c.mbRows || []).push(['✋', 'Caught it', 0, 0, 'The camera was dark when you rolled up; you turned it on before contact.']); if (H.award) H.award(4, 'caught it: camera on before contact'); if (H.stat) H.stat('caughtIt'); }
// and the pursuit half (polish16, polish8's note): you were inside the risk line (closer than the safe band, under 2.4
// tiles, the pursuit HUD's red end) in the last three seconds and terminated it yourself: the same tag, 4 RP, a row on
// the call's debrief, and your partner says so in the car. Ordered terminations and a bad call never count. Polled four
// times a second (one property read when no pursuit runs).
let pwR = null, pwT = 0;
function pursuitWatch() { const p = pc(), R = p && p.PUR; if (!R) { pwR = null; return; } if (pwR !== R) { pwR = R; R._close = -99; } if (!R.end) { const s = R.sus; if (s && p.P && Math.hypot(s.x - p.P.x, s.y - p.P.y) < 2.4) R._close = R.t; return; }
  if (R._caught) return; R._caught = 1; const mk = R.mk || [], bad = mk.some((m) => m.ok === false); if (R.end !== 'term' || bad || R.t - R._close > 3 || R._close < 0) return;
  css(); const t = document.createElement('div'); t.className = 'jCaught'; t.textContent = '✋ Caught it'; t.style.left = Math.round(innerWidth / 2) + 'px'; t.style.top = Math.round(innerHeight * .3) + 'px'; document.body.appendChild(t); setTimeout(() => t.remove(), 1900);
  answer('small', t); const c = R.c; if (c) (c.mbRows = c.mbRows || []).push(['✋', 'Caught it', 0, 0, 'You were inside the risk line and backed it off yourself.']); if (H.award) H.award(4, 'caught it: terminated inside the risk line'); if (H.stat) H.stat('caughtIt');
  setTimeout(() => { try { const CT = globalThis.__ct; if (CT && CT.note) CT.note('That was close. Good call letting him go. Air One has him.'); } catch (e) {} }, 2600); }
// ---------------------------------------------------------------- 12: trust ripple on the block
// When a block's trust rises, a wide soft green wave rolls out from where you stand (the game's own ping rings, at block
// size) with a warm two-note chime; the block's dressing (flower boxes, porch lights) still changes at its tiers
// (record.js). Read once a second from S.btrust.
let btSum = null, btD = -1;
function ripple() { const p = pc(); if (!p || !p.W || !p.P || !p.PINGS) return; const d = p.W.did, B = (S.btrust || {})[d] || {}; let t = 0; for (const k in B) t += B[k];
  if (btD !== d) { btD = d; btSum = t; recK = recKeys(p.W); return; } if (t > btSum) { p.PINGS.push({ x: p.P.x, y: p.P.y, t: performance.now(), c: '#86efac', r: 210 }); if (S.sound && H.beep) { H.beep(523, .12, 'sine', .025); H.beep(784, .18, 'sine', .022, .12); }
    /* polish16 (polish8's note): what the block put out because of it (flowers, a bench, chalk; record.js dresses a block when it crosses a tier) lights up as the wave reaches it, nearest first */
    const now = recKeys(p.W), x0 = p.P.x, y0 = p.P.y; let n = 0; for (const k of now) { if (recK && recK.has(k)) continue; const [, x, y] = k.split('|').map(Number), dd = Math.hypot(x - x0, y - y0); if (dd > 30 || n >= 6) continue; n++; setTimeout(() => { try { p.PINGS.push({ x, y, t: performance.now(), c: '#fde68a', r: 46 }); if (S.sound && H.beep) H.beep(1175 + n * 40, .06, 'triangle', .012); } catch (e) {} }, 250 + dd * 55); } recK = now; }
  else if (t !== btSum) recK = recKeys(p.W); btSum = t; }
let recK = null; const recKeys = (W) => new Set(((W && W.props) || []).filter((q) => q.rec && !q.down).map((q) => q.t + '|' + q.x + '|' + q.y)); /* read only when a district loads or trust moves */
// a card that opens over a promotion takes over cleanly, like a loot reveal (polish17): the promotion steps aside (hidden,
// its buttons out of reach) and comes back, its button focused, when the card closes. One observer on the modal's
// hidden attribute; nothing per frame.
let promoObs = null;
function promoPark() { const mod = document.getElementById('modal'), el = document.querySelector('.promo:not(.out)'); if (!el || !mod) return; const on = !mod.hidden; if (on === el.classList.contains('park')) return;
  el.classList.toggle('park', on); el.classList.toggle('unpark', !on); if (!on) { const b = el.querySelector('button'); if (b) try { b.focus({ preventScroll: true }); } catch (e) {} } }
function promoWatch() { const mod = typeof document !== 'undefined' && document.getElementById('modal'); if (!mod || promoObs || typeof MutationObserver !== 'function') return; promoObs = new MutationObserver(() => { try { promoPark(); } catch (e) {} }); promoObs.observe(mod, { attributes: true, attributeFilter: ['hidden'] });
  const st = document.createElement('style'); st.textContent = '.promo.park{opacity:0!important;visibility:hidden;pointer-events:none}.promo.unpark{animation:rvBack .3s ease-out}'; document.head.appendChild(st); }
export function installJuice(H0) { H = H0; S = H.S; try { promoWatch(); } catch (e) {} if (!pwT && typeof setInterval !== 'undefined') pwT = setInterval(() => { try { pursuitWatch(); } catch (e) {} }, 250); try { stampCheck(); } catch (e) {} /* seed the book before anything can be entered */ if (typeof setInterval !== 'undefined') setInterval(() => { try { stampCheck(); stampShow(); } catch (e) {} try { caught(); } catch (e) {} try { ripple(); } catch (e) {} }, 1000);
  setInterval(() => { try { payCheck(); } catch (e) {} }, 15000); { const t0 = setInterval(() => { const w = pc() && pc().WV && pc().WV(); if (w && w.on) { clearInterval(t0); w.on('end', walk); w.on('call', (c) => setTimeout(() => hush(c), 0)); } }, 1000); } try { chWatch(); } catch (e) {} try { payCheck(); } catch (e) {} import('./juice2.js').then((m) => { J2 = m.installJuice2(H); }).catch(() => {}); return { get j2() { return J2; },  book, slip, stampCheck, payCheck, walk, hush, chStrip, caught, ripple }; }

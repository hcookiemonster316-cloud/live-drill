// Learning, part one (mechanics 500, mech-x, 2026-12-27). Lazy: loaded by coop2.js.
//
// Item 312, the Missed-it notebook. Every fact you've ever missed goes in it (learn.js keeps them in S.fmissEver).
// Get it right on two later reviews (the spaced reviews learn.js already schedules: 20 minutes, then a day) and it's
// crossed out: 5 RP and a line saying how many are left, and a clean notebook pays 20 more. Miss a crossed-out fact
// again and it goes back in. Your Path has the
// notebook's row (how many open, how many crossed out); the page lists each open fact word for word with how close
// it is (0 or 1 of 2) and when its next review comes. Reads learn.js's misses and review ladder (LH.review, S.frev);
// feeds RP and Your Path.
//
// Item 309, fact of the shift. Roll call's screen names one fact when nothing more urgent is on it: one you still
// owe a review in this district first (so it's a fact you missed, and it's due to come back on a call), else one you
// know here. Answer it right anywhere that shift (a call, a drill, exam prep) and it counts double: 15 RP more. Reads
// roll call (MB.rcScr) and the notebook; feeds RP and the notebook (a notebook fact used this way is a review).
//
// Loop: learning as play -> your career grows. Cheap: cross-outs are checked only when a review lands (LH.review),
// the 3 s tick reads two numbers and only while the fact of the shift is unused; the page is built when opened.
import { MB } from './mechb.js';
import { LH } from './learn.js';

const pc = () => (typeof window !== 'undefined' && window.__pc) || {};
const shNow = () => (pc().MEM ? pc().MEM.shiftNo : 0);
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[m]);
let H = null;
const L = () => pc().L || null;
const toast = (t) => { try { pc().toast(t); } catch (e) {} };
const ding = (a, b) => { try { H.PREM.buzz('ok'); } catch (e) {} H.beep(a || 587, .05, 'triangle', .03); setTimeout(() => H.beep(b || 880, .08, 'triangle', .03), 90); };
const later = (f, key) => { try { H.PACE.beat(f, { pay: true, after: 1, key }); } catch (e) { f(); } };
const fact = (id) => { try { return L().factById(id); } catch (e) { return null; } };
const short = (t, n) => { t = String(t || ''); n = n || 70; return t.length > n ? t.slice(0, n - 1).replace(/\s+\S*$/, '') + '…' : t; };

// ------------------------------------------------------------------ 312: the Missed-it notebook
const X = () => (H.S.nbX = H.S.nbX || {});
export const crossedNow = (id) => { const S = H.S; return (S.frev || {})[id] >= 2 && !(S.fmiss || {})[id]; };
export function book() { reopen(); const S = H.S, all = Object.keys(S.fmissEver || {}).filter((id) => fact(id)), x = X(); return { open: all.filter((id) => !x[id]), crossed: all.filter((id) => x[id]).sort((a, b) => x[b] - x[a]) }; }
/* old saves: what was already climbed past two reviews is crossed out quietly, so nothing floods */
function seed() { const S = H.S; if (S.nbSeed) return; S.nbSeed = 1; const x = X(); Object.keys(S.fmissEver || {}).forEach((id) => { if (crossedNow(id)) x[id] = 1; }); H.saveS(); }
/* a crossed-out fact you miss again goes back in the notebook */
function reopen() { const S = H.S, x = X(), m = S.fmiss || {}; let n = 0; Object.keys(x).forEach((id) => { if (m[id] && m[id] > x[id]) { delete x[id]; n++; } }); if (n) H.saveS(); return n; }
export function check() { reopen(); const x = X(), got = Object.keys(H.S.fmissEver || {}).filter((id) => !x[id] && crossedNow(id)); if (!got.length) return 0; got.forEach((id) => { x[id] = Date.now(); }); H.stat('nbCross', got.length); H.saveS();
  const left = book().open.length, f = fact(got[0]); later(() => { try { H.award(5 * got.length, 'crossed out of the Missed-it notebook'); } catch (e) {} toast('📓 Crossed out: "' + short(f && f.text, 60) + '" ' + (left ? left + ' left in your notebook.' : 'Your notebook is clean.')); ding(659, 988); }, 'nbcross');
  if (!left && book().crossed.length >= 3) { H.stat('nbClean'); later(() => { try { H.award(20, 'a clean Missed-it notebook'); } catch (e) {} toast('📓 Every missed fact crossed out. A clean notebook.'); ding(784, 1175); }, 'nbclean'); } return got.length; }
export function row() { if (!H) return ''; const b = book(); if (!b.open.length && !b.crossed.length) return ''; return '<button type="button" class="pathSide nbRow" data-nb="1"><i>📓</i><span><b>Missed-it notebook</b><small>' + (b.open.length ? b.open.length + ' open' : 'Clean') + ' · ' + b.crossed.length + ' crossed out · two right reviews cross one out</small></span></button>'; }
const when = (t) => { const d = t - Date.now(); if (!t) return 'no review set'; if (d <= 0) return 'review due now'; const h = d / 36e5; return 'next review in ' + (h < 1 ? Math.max(1, Math.round(d / 6e4)) + ' min' : h < 36 ? Math.round(h) + ' h' : Math.round(h / 24) + ' days'); };
export function open() { const S = H.S, b = book(), F = S.fos && S.fos.sh === shNow() ? S.fos : null, ln = (id) => { try { return L().lessonName(fact(id).les); } catch (e) { return ''; } };
  const html = '<div class="sceneHead"><b>STUDY · MISSED-IT NOTEBOOK</b><h2>📓 ' + (b.open.length ? b.open.length + ' to cross out' : 'Clean') + '</h2><p>Every fact you\'ve missed goes in here. Get it right on two later reviews and it\'s crossed out: 5 RP each.</p></div>' +
    (F ? '<p class="nbFos">📌 Fact of the shift' + (F.used ? ' · used, double credit paid' : ' · answer it right today for double') + ': ' + esc(short((fact(F.id) || {}).text, 120)) + '</p>' : '') +
    '<div class="nbList">' + b.open.slice(0, 30).map((id) => { const f = fact(id), n = Math.min(1, (S.frev || {})[id] || 0); return '<div class="nbE"><b>' + esc(f.text) + '</b><small>' + esc(ln(id)) + ' · ' + n + ' of 2 right · ' + when((S.fdue || {})[id] || ((S.fmiss || {})[id] ? S.fmiss[id] + 20 * 6e4 : 0)) + '</small></div>'; }).join('') + '</div>' +
    (b.crossed.length ? '<h3 class="srH">Crossed out</h3><div class="nbList">' + b.crossed.slice(0, 10).map((id) => '<div class="nbE x"><s>' + esc(short(fact(id).text, 90)) + '</s></div>').join('') + '</div>' : '') +
    '<div class="qAct"><button type="button" id="mClose">Close</button></div>';
  pc().openModal(html); const c = document.getElementById('mClose'); if (c) c.onclick = () => pc().closeModal(); H.stat('nbOpen'); return b; }

// ------------------------------------------------------------------ 309: fact of the shift
export function pickFos() { const S = H.S, p = pc(), ls = (p.W && p.W.D && p.W.D.lessons) || [], inD = (id) => { const f = fact(id); return f && ls.indexOf(f.les) >= 0; }, sh = shNow();
  const owe = Object.keys(S.fmiss || {}).filter(inD), known = Object.keys(S.facts || {}).filter(inD), pool = owe.length ? owe : known; if (!pool.length) return null;
  const id = pool.slice().sort()[((sh * 7919) >>> 0) % pool.length]; S.fos = { sh, id, t: Date.now(), used: 0, owe: owe.length ? 1 : 0 }; H.saveS(); H.stat('fosShown'); return S.fos; }
function rcWrap() { if (MB._fos) return; MB._fos = 1; const r0 = MB.rcScr; MB.rcScr = function () { const r = r0 ? r0.apply(this, arguments) : null; if (r) return r; try { const p = pc(), S = H.S;
    if (p.WV && p.WV() && p.WV().urgent && p.WV().urgent()) return null; if (p.prepCount && p.prepCount() >= 5 && shNow() % 2) return null; if (S.fos && S.fos.sh === shNow()) return null;
    const F = pickFos(); if (!F) return null; const f = fact(F.id); return ['Fact of the shift', f.text, F.owe ? 'You missed that one once. Get it right out there today and it counts double.' : 'Use it out there today and it counts double.']; } catch (e) { return null; } }; }
export function fosCheck() { const S = H.S, F = S.fos; if (!F || F.used || F.sh !== shNow()) return false; const seen = (S.fseen || {})[F.id] || 0; if (seen <= F.t || (S.fmiss || {})[F.id]) return false;
  F.used = 1; H.saveS(); H.stat('fosUsed'); const f = fact(F.id); later(() => { try { H.award(15, 'fact of the shift: double credit'); } catch (e) {} toast('📌 Fact of the shift, used: "' + short(f && f.text, 56) + '" Double credit.'); ding(784, 1175); }, 'fospay'); return true; }

// ------------------------------------------------------------------ wiring
let TK = 0, CSS = false;
function css() { if (CSS || typeof document === 'undefined') return; CSS = true; const s = document.createElement('style'); s.textContent = '.nbList{display:flex;flex-direction:column;gap:6px;margin:6px 0}.nbE{padding:8px 10px;border-radius:10px;border:1px solid #334155;background:rgba(255,255,255,.03)}.nbE b{display:block;font-weight:600;line-height:1.35}.nbE small{opacity:.75;font-size:.82em}.nbE.x{opacity:.6}.nbFos{margin:6px 0;padding:8px 10px;border-radius:10px;border:1px solid #f5b80066;color:#fde68a}'; document.head.appendChild(s); }
export function install(h) { H = h; css(); seed(); rcWrap();
  if (!LH._nb) { LH._nb = 1; const r0 = LH.review; LH.review = function () { const r = r0 ? r0.apply(this, arguments) : undefined; setTimeout(() => { try { check(); } catch (e) {} }, 0); return r; }; }
  if (!MB._nb) { MB._nb = 1; const g0 = MB.goalRow; MB.goalRow = function () { let r = ''; try { r = g0 ? g0.apply(this, arguments) : ''; } catch (e) {} try { r += row(); } catch (e) {} return r; };
    if (typeof document !== 'undefined') document.addEventListener('click', (ev) => { const b = ev.target && ev.target.closest && ev.target.closest('[data-nb]'); if (!b) return; ev.stopPropagation(); try { pc().closeModal(); } catch (e) {} setTimeout(open, 200); }, true); }
  check(); if (!TK) TK = setInterval(() => { try { const F = H.S.fos; if (F && !F.used && F.sh === shNow()) fosCheck(); } catch (e) {} }, 3000); /* cross-outs run on the review hook, not a timer; the timer only watches an unused fact of the shift */
  MB.fnote = { book, check, row, open, pickFos, fosCheck, crossedNow }; return MB.fnote; }

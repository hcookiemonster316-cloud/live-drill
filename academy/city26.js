// The city remembers (mechanics 500, mech-r, 2026-12-26). Lazy: loaded by city25.js. One 3-second look at where you
// are (only while the street is yours: no scene, no card, not inside), the weave's call and end-of-shift events, and one
// row on the case file's front board; nothing per frame.
//
// Item 178, a balanced patrol. Every block on your beat wants to see you; none wants to feel watched. The look counts
// which block you're on. At the end of the shift, a beat that touched nine or more blocks with no block holding more
// than a third of your time pays 15 RP and warms up to four of the blocks you passed (+1 where they had nothing on you
// yet); a shift parked mostly on one block (half or more of a long shift) makes that block feel watched (-1) unless it
// already trusts you well. The shift report says which. Reads where you drove and walked; feeds block trust and the report.
//
// Item 189, prevention pays RP too. Work that keeps a call from happening (a survey, a problem-solving project, a fix that
// lasted, a check-in kept, a welfare visit, a hot spot taken off the list) already pays on its own; the shift report
// now adds it up beside the calls, and two kinds in one shift pay 10 RP more, three or more 20, on the same RP ladder.
// Reads the stats those systems keep; feeds award() and the report.
//
// Item 191, the hot spot list. The front board on your case file lists the district's five places with the most calls
// in the last twenty shifts (once a place has called twice). Each has a reason: walk up to the place (outside a call)
// and you see it. Then choose a response: fix the cause (the right one: the place goes quiet and drops off the list two
// shifts later with 30 RP, a word from dispatch and the block's trust), sit on it (it drops off while you're there and
// comes back), or let it ride. Reads the call history (its own ledger) and echoes.js's settled places (a business you
// fixed stops sending calls); feeds award(), block trust, the radio and the SARA project's habit of fixing causes.
import { MB } from './mechb.js';

const pc = () => (typeof window !== 'undefined' && window.__pc) || {};
const shNow = () => (pc().MEM ? pc().MEM.shiftNo : 0);
const E = (x) => String(x == null ? '' : x).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
let H = null, TK = null;
const X = () => (H.S.c26 = H.S.c26 || { hs: {}, fx: {}, why: {}, bp: null, pv: null });
const beat = (fn, o) => H.PACE.beat(() => { try { fn(); } catch (e) {} }, o || {});
const radio = (w, t) => { try { pc().radio(w, t); } catch (e) {} };
const blk = (x, y) => Math.floor((x - 2) / 11) + ',' + Math.floor((y - 2) / 11);
// a block's trust, set directly (blockTrust() only touches the block you stand on)
function bump(did, k, n) { const S = H.S; S.btrust = S.btrust || {}; const d = (S.btrust[did] = S.btrust[did] || {}); d[k] = Math.max(-10, Math.min(10, (d[k] || 0) + n)); }

// ------------------------------------------------------------------ 178: where you spend the shift
function bp() { const Z = X(), sh = shNow(), did = (pc().W || {}).did; if (!Z.bp || Z.bp.sh !== sh || Z.bp.did !== did) Z.bp = { sh, did, c: {}, n: 0 }; return Z.bp; }
function balEnd() { const Z = X(), B = Z.bp; if (!B || B.sh !== shNow() || B.paid) return ''; const ks = Object.keys(B.c); if (B.n < 20) return ''; B.paid = 1;
  const top = ks.sort((a, b) => B.c[b] - B.c[a])[0], share = B.c[top] / B.n, bt = ((H.S.btrust || {})[B.did]) || {};
  if (ks.length >= 9 && share <= 1 / 3) { const warm = ks.filter((k) => (bt[k] || 0) >= 0 && (bt[k] || 0) < 3).slice(0, 4); warm.forEach((k) => bump(B.did, k, 1)); H.stat('balPatrol'); H.saveS();
    setTimeout(() => { H.award(15, 'A balanced patrol: ' + ks.length + ' blocks'); try { H.PREM.buzz('ok'); } catch (e) {} }, 700);
    return '<div class="t2Line c26Row"><small>YOUR BEAT · a balanced patrol</small><p><b>' + ks.length + ' blocks</b> saw you this shift, and none of them felt watched.' + (warm.length ? ' ' + warm.length + (warm.length > 1 ? ' blocks' : ' block') + ' warmed to you (+1 trust).' : '') + ' +15 RP</p></div>'; }
  if (share >= .5 && B.n >= 60 && (bt[top] || 0) < 5) { bump(B.did, top, -1); H.stat('balWatched'); try { const [bx, by] = top.split(',').map(Number); if (MB.c27) MB.c27.why({ x: bx * 11 + 7, y: by * 11 + 7, did: B.did }, 'You parked on this block for most of a shift. People started to feel watched.'); } catch (e) {} H.saveS();
    return '<div class="t2Line c26Row"><small>YOUR BEAT · one block saw a lot of you</small><p>You spent ' + Math.round(share * 100) + '% of the shift on one block. The people there started to feel watched (-1 trust). Spread out: every block wants to see you, none wants to feel watched.</p></div>'; }
  return ''; }

// ------------------------------------------------------------------ 189: prevention on the same ladder
const PREV = [['survey', 'a block survey'], ['saraPlan', 'a problem-solving project'], ['quietHeld', 'a fix that lasted'], ['checkKept', 'a check-in kept'], ['welfVisit', 'a welfare visit'], ['hotFixed', 'a hot spot fixed'], ['hazRep', 'a road hazard reported'], ['tagLog', 'graffiti logged'], ['watchTrain', 'a watch trained']];
const stv = (k) => ((H.S.stat || {})[k] || 0);
function pv() { const Z = X(), sh = shNow(); if (!Z.pv || Z.pv.sh !== sh) { Z.pv = { sh, b: {} }; PREV.forEach(([k]) => { Z.pv.b[k] = stv(k); }); } return Z.pv; }
function prevEnd() { const P = pv(); if (P.paid) return ''; const did = PREV.filter(([k]) => stv(k) > (P.b[k] || 0)); if (!did.length) return ''; P.paid = 1; const n = did.reduce((a, [k]) => a + stv(k) - (P.b[k] || 0), 0), bonus = did.length >= 3 ? 20 : did.length === 2 ? 10 : 0;
  H.stat('prevShift'); H.saveS(); if (bonus) setTimeout(() => { H.award(bonus, 'Prevention: ' + did.length + ' kinds of work'); }, 1100);
  return '<div class="t2Line c26Row"><small>PREVENTION · calls that never had to happen</small><p>' + n + (n > 1 ? ' pieces' : ' piece') + ' of prevention work: ' + did.map((d) => E(d[1])).join(', ') + '.' + (bonus ? ' Two or more kinds in one shift: +' + bonus + ' RP.' : ' Do two kinds in a shift for a bonus.') + '</p></div>'; }

// ------------------------------------------------------------------ 191: the hot spot list
const WHY = [
  [/noise|music|party|loud|bark/i, 'The back lot has no closing time posted. The crowd stays long after the doors shut.', 'Ask the owner to post hours and chain the lot at eleven'],
  [/theft|shoplift|stolen|burglar|break|steal|alarm/i, 'The light over the side lot is dead. Everything that goes missing goes out that way.', 'Get Public Works out to replace the side-lot light'],
  [/fight|disturb|dispute|argu|assault|yell|domestic/i, 'Two crowds wait at the same door at the same hour. The line is where it starts.', 'Ask the manager to split the line and open the second door'],
  [/crash|traffic|speed|vehicle|car\b|park|hit/i, 'The stop sign on the corner is turned and faded. Nobody coming the other way sees it.', 'Report the sign for a new one and a painted stop bar'],
  [/suspicious|prowl|trespass|loiter|lurk|someone/i, 'The fence behind it is cut. It\'s the short way through the block, after dark.', 'Ask the owner to mend the fence and light the path'],
  [/./, 'The same worried caller, again and again. Nobody has ever called them back.', 'Call them back and set a standing check-in']];
const RESP = [['fix', 0], ['sit', 'Park on it every shift for the next week'], ['ride', 'Let it ride; calls there are part of the job']];
const whyOf = (t) => WHY.find((w) => w[0].test(t || '')) || WHY[WHY.length - 1];
function onCall(c) { if (!c || !c.where || c.pursuit || /^block |^Main and/.test(c.where)) return; const Z = X(), did = c.did != null ? c.did : (pc().W || {}).did, k = did + ':' + c.where, sh = shNow();
  const L = (Z.hs[k] = Z.hs[k] || { n: [], t: '', x: c.x, y: c.y }); L.n.push(sh); L.t = String(c.title || '').slice(0, 60); if (c.x != null) { L.x = c.x; L.y = c.y; }
  const f = Z.fx[k]; if (f && !f.done) { if (f.k === 'sit' && sh - f.sh >= 2 && !f.back) { f.back = sh; beat(() => radio('Dispatch', c.where + ' is calling again. Parking on it moved the problem, it didn\'t end it.'), { any: true, after: 8, key: 'c26b' }); }
    else if (f.k === 'fix') f.sh = sh; /* it came back once: the quiet clock starts over */ }
  for (const q in Z.hs) { Z.hs[q].n = Z.hs[q].n.filter((s) => sh - s < 20); if (!Z.hs[q].n.length && !Z.fx[q]) delete Z.hs[q]; } H.saveS(); }
// the district's list: places that called twice or more in twenty shifts, busiest first, without the ones taken off
function list(did) { const Z = X(), sh = shNow(); return Object.keys(Z.hs).filter((k) => k.split(':')[0] === String(did)).map((k) => ({ k, where: k.slice(k.indexOf(':') + 1), n: Z.hs[k].n.filter((s) => sh - s < 20).length, h: Z.hs[k] }))
  .filter((r) => r.n >= 2 && !(Z.fx[r.k] && (Z.fx[r.k].done || (Z.fx[r.k].k === 'sit' && !Z.fx[r.k].back)))).sort((a, b) => b.n - a.n).slice(0, 5); }
function rowHTML(r) { const Z = X(), w = Z.why[r.k], f = Z.fx[r.k], why = whyOf(r.h.t);
  return '<li data-c26k="' + E(r.k) + '"><b>' + E(r.where) + '</b> · ' + r.n + ' calls' + (r.h.t ? ' <i>(last: ' + E(r.h.t.toLowerCase()) + ')</i>' : '') + '<br>' +
    (!w ? '<small>Why? Walk up to it between calls and see.</small>' : f && f.k === 'fix' ? '<small>Fix asked for: ' + E(why[2].toLowerCase()) + '. Watching for two quiet shifts.</small>' : f && f.k === 'ride' ? '<small>Letting it ride. You can still fix it.</small> <button type="button" class="ghost" data-c26f="' + E(r.k) + '">Respond</button>' : '<small>' + E(why[1]) + '</small> <button type="button" class="ghost" data-c26f="' + E(r.k) + '">Respond</button>') + '</li>'; }
function board(d) { const L = list(d); if (!L.length) return ''; H.stat('hotList'); return '<div class="c26Hot"><b>HOT SPOTS · the five busiest places, last 20 shifts</b><ol>' + L.map(rowHTML).join('') + '</ol></div>'; }
function respond(k, li) { const why = whyOf((X().hs[k] || {}).t), o = [['fix', why[2]], ['sit', RESP[1][1]], ['ride', RESP[2][1]]].sort(() => Math.random() - .5);
  li.querySelector('small').textContent = 'What do you do about it?'; const b0 = li.querySelector('[data-c26f]'); if (b0) b0.remove();
  const box = document.createElement('div'); box.className = 'c26Opts'; o.forEach(([v, t]) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'ghost'; b.textContent = t; b.onclick = (e) => { e.stopPropagation(); choose(k, v); li.outerHTML = rowHTML({ k, where: k.slice(k.indexOf(':') + 1), n: X().hs[k].n.length, h: X().hs[k] }); }; box.appendChild(b); }); li.appendChild(box); }
function choose(k, v) { const Z = X(), sh = shNow(), where = k.slice(k.indexOf(':') + 1); Z.fx[k] = { k: v, sh }; H.stat('hotResp'); try { H.PREM.buzz(v === 'fix' ? 'ok' : 'tap'); } catch (e) {}
  if (v === 'fix') { const S = H.S, l = ((pc().W || {}).lots || []).find((x) => x.name === where); if (l && !/^(houses|apartments|motel)$/.test(l.kind || '')) { S.callers = S.callers || {}; const r = (S.callers[k] = S.callers[k] || { n: 0, good: 0, settled: 0 }); r.fixAt = Date.now(); r.settled = r.settled || Date.now(); } /* a business stops sending calls (echoes.js) */ H.beep(784, .08, 'triangle', .04); setTimeout(() => H.beep(1047, .12, 'triangle', .04), 100); }
  else if (v === 'sit') H.beep(523, .08, 'triangle', .03); H.saveS(); }
// a shift starts: a fix of the cause with two quiet shifts behind it comes off the list
function onShift() { const Z = X(), sh = shNow(), did = (pc().W || {}).did; for (const k in Z.fx) { const f = Z.fx[k]; if (f.done || f.k !== 'fix' || sh - f.sh < 2 || k.split(':')[0] !== String(did)) continue; f.done = sh; const where = k.slice(k.indexOf(':') + 1), h = Z.hs[k] || {};
    if (h.x != null) bump(did, blk(h.x, h.y), 2); H.stat('hotFixed'); H.saveS();
    beat(() => { radio('Dispatch', where + ' is off the hot spot list. Two shifts, nothing. ' + whyOf(h.t)[2].replace(/^\w/, (c) => c.toUpperCase()) + ' did it.'); H.award(30, 'Hot spot off the list: ' + where); try { H.PREM.buzz('ok'); } catch (e) {} }, { pay: true, any: true, after: 14, key: 'c26f' }); break; }
  for (const k in Z.fx) if (Z.fx[k].k === 'sit' && Z.fx[k].back && sh - Z.fx[k].back > 6) delete Z.fx[k]; /* the came-back note fades; the place is on the list again */ H.saveS(); }
// the look: where you are, and whether a hot spot's reason is in front of you
function tick() { const p = pc(), me = p.P, W = p.W; if (!H || !me || !W || p.inside || (p.streetFree && !p.streetFree(true)) || (typeof document !== 'undefined' && document.hidden)) return; const B = bp(); pv();
  const k = blk(me.x, me.y); B.c[k] = (B.c[k] || 0) + 1; B.n++;
  const Z = X(); for (const r of list(W.did)) { if (Z.why[r.k] || r.h.x == null || Math.hypot(r.h.x - me.x, r.h.y - me.y) > 3.5) continue; Z.why[r.k] = shNow(); H.stat('hotWhy'); H.saveS(); const w = whyOf(r.h.t)[1];
    beat(() => { try { p.jot('🔎 ' + r.where + ', why it keeps calling: ' + w + ' Respond from the hot spot list on your case file.'); } catch (e) {} H.beep(660, .07, 'triangle', .035); setTimeout(() => H.beep(990, .1, 'triangle', .035), 90); try { H.PREM.buzz('tap'); } catch (e) {} }, { any: true, after: 1, key: 'c26w' }); break; } }

function css() { if (typeof document === 'undefined' || document.getElementById('c26Css')) return; const s = document.createElement('style'); s.id = 'c26Css';
  s.textContent = '.c26Hot{margin:8px 0 2px;padding:8px 10px;border-left:3px solid #f59e0b;background:rgba(245,158,11,.07);border-radius:6px}.c26Hot>b{font:800 .62rem "Meridian Text",system-ui;letter-spacing:.12em;color:#fbbf24}.c26Hot ol{margin:6px 0 0;padding-left:20px}.c26Hot li{margin:0 0 6px;font-size:.82rem;line-height:1.35}.c26Hot li i{color:#94a3b8;font-style:normal}.c26Hot small{color:#cbd5e1}.c26Hot button{margin:4px 6px 0 0;padding:4px 9px;font-size:.75rem;border:1px solid rgba(251,191,36,.45);border-radius:6px;text-align:left}.c26Opts{display:flex;flex-wrap:wrap}';
  document.head.appendChild(s); }

export function install(h) { H = h; css(); import('./callheat.js').then((m) => m.install(h)).catch(() => {}); /* satisfaction 95: the hot spots on the full map, cooling */ import('./approach.js').then((m) => m.install()).catch(() => {}); /* choices fit the call */ import('./city27.js').then((m) => m.install(h)).catch(() => {}); /* trust perks, thanks you can use, a way back (mech-s) */
  const w = pc().WV && pc().WV(); if (w && w.on) { w.on('call', (c) => { try { onCall(c); } catch (e) {} }); w.on('shift', () => { try { onShift(); } catch (e) {} }); w.on('end', () => { try { return balEnd() + prevEnd(); } catch (e) { return ''; } }); }
  { const sb = MB.saraBtn; MB.saraBtn = (d, e) => (sb ? sb(d, e) : '') + (() => { try { return board(d); } catch (er) { return ''; } })(); } /* the hot spot list sits under the project on the front board */
  if (typeof document !== 'undefined') document.addEventListener('click', (e) => { const b = e.target && e.target.closest && e.target.closest('[data-c26f]'); if (!b) return; e.stopPropagation(); try { respond(b.dataset.c26f, b.closest('li')); } catch (er) {} }, true);
  if (!TK) TK = setInterval(() => { try { tick(); } catch (e) {} }, 3000);
  Object.assign(MB, { c26: { list, board, choose, whyOf, onShift, onCall, balEnd, prevEnd, tick, X } });
  return MB.c26; }

// The city remembers, part three (mechanics 500, mech-t, 2026-12-26). Lazy: loaded by city27.js. Its own small ledger
// rides the weave's call and shift events; one 3-second look (only while the street is yours) for the board; nothing per
// frame.
//
// Item 176, the council report. Once a month (the real month), when a place in the district has called three times or
// more, the case file's front board offers this month's report to the city council: pick the place, name the problem,
// attach the evidence, three choices in one sitting under the hot spot list (city26.js). At the next shift the council
// meets. A report that names the cause and attaches your own numbers gets funded: the fix goes up on the street (a new
// light or a new sign, drawn by echoes.js), the place starts its quiet clock on the hot spot list, the block gains
// trust, the Gazette runs it and the councilmember says so on the radio. A report built on a hunch gets tabled, with a
// word on what the council needed, and you can try again that month. Reads the hot spot ledger and the cause you found
// by walking up; feeds the world, the Gazette, block trust, RP and the hot spot list.
//
// Item 194, the public safety board. The community board in each district (echoes.js) gets a second sheet: every
// district you work, calls, crashes and trust over the last five shifts against the five before, and your part in it.
// Walk up to it between calls and a chip lets you read it; the district heating up most is marked on your map (a lead),
// and the first read each week pays a little. When a district's calls fall by a third, the Gazette notices. Reads the
// ledger and district trust; feeds the Gazette, the map pings and RP.
//
// Item 195, the season on the map. Each season (seasons.js) keeps a picture of every block's trust when it began. When
// the season turns, a chip opens the Community Trust map and plays the season back: every block starts where it was and
// moves to where it is, the warmed ones pulse, and a line counts what you built. The trust map keeps a Last season
// button. Reads block trust and the season; feeds RP, the trust map and the season's turn.
//
// Loop: take a call -> the city remembers -> your career grows. All three read the same call ledger and block trust.
import { MB } from './mechb.js';
import { N } from './world.js';

const pc = () => (typeof window !== 'undefined' && window.__pc) || {};
const shNow = () => (pc().MEM ? pc().MEM.shiftNo : 0);
const E = (x) => String(x == null ? '' : x).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const shuf = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
let H = null, TK = null, SEAS = null, DN = null;
const X = () => (H.S.c28 = H.S.c28 || { lg: {}, cr: null, bd: {}, gz: {}, sn: null, pv: null });
const beat = (fn, o) => H.PACE.beat(() => { try { fn(); } catch (e) {} }, o || {});
const radio = (w, t) => { try { pc().radio(w, t); } catch (e) {} };
const blk = (x, y) => Math.floor((x - 2) / 11) + ',' + Math.floor((y - 2) / 11);
const didNow = () => (pc().W || {}).did;
const month = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1); };
const season = () => { try { return SEAS ? SEAS.chapterOn().id : null; } catch (e) { return null; } };
const dname = (d) => (DN && DN[d] ? DN[d].name : 'District ' + (d + 1));
function bump(did, k, n) { const S = H.S; S.btrust = S.btrust || {}; const d = (S.btrust[did] = S.btrust[did] || {}); d[k] = Math.max(-10, Math.min(10, (d[k] || 0) + n)); }
function fly(from) { try { const p = pc(), to = document.getElementById('hRank') || document.getElementById('hMast'); if (p.flySpark && from && to) p.flySpark(from, to); } catch (e) {} }
const chime = (a, b) => { H.beep(a, .07, 'triangle', .035); setTimeout(() => H.beep(b, .11, 'triangle', .035), 90); };
const gaz = (h, t) => { const G = (H.S.gzB = H.S.gzB || []); if (!G.some((x) => x[0] === h)) { G.push([h, t]); while (G.length > 3) G.shift(); } };

// ------------------------------------------------------------------ the ledger: calls, crashes and trust per shift
const CRASH = /crash|collision|hit and run|hit-and-run|fender|rolled|wreck/i;
function led(did) { const Z = X(), L = (Z.lg[did] = Z.lg[did] || {}), sh = shNow(); const r = (L[sh] = L[sh] || [0, 0, 0, null]); for (const s in L) if (sh - s > 12) delete L[s]; return r; }
function onCall(c) { if (!c || c.pursuit) return; const did = c.did != null ? c.did : didNow(); if (did == null) return; const r = led(did); r[0]++; if (CRASH.test(c.title || '')) r[1]++; if (c.ended ? c.ended.good !== false : true) r[2]++; H.saveS(); }
function snapTrust() { const S = H.S; (S.unlocked || []).forEach((d) => { const r = led(d); if (r[3] == null) r[3] = Math.round(S.trust[d] == null ? 50 : S.trust[d]); }); }
// [calls, crashes, yours-good, trust then] for the last five shifts and the five before
function trend(did) { const L = X().lg[did] || {}, sh = shNow(), a = [0, 0, 0], b = [0, 0, 0]; let tNow = null, tOld = null;
  for (const s in L) { const age = sh - s, r = L[s], T = age < 5 ? a : age < 10 ? b : null; if (!T) continue; T[0] += r[0]; T[1] += r[1]; T[2] += r[2]; if (r[3] != null) { if (age >= 5 && (tOld == null || age > tOld[1])) tOld = [r[3], age]; if (age < 5 && (tNow == null || age < tNow[1])) tNow = [r[3], age]; } }
  const tr = Math.round(H.S.trust[did] == null ? 50 : H.S.trust[did]); return { a, b, t: tr, t0: tOld ? tOld[0] : tNow ? tNow[0] : tr }; }

// ------------------------------------------------------------------ 176: the council report
const PROJ = [[/crash|traffic|speed|vehicle|car\b|park|hit/i, 'sign', 'a new stop sign and a painted stop bar'], [/theft|shoplift|stolen|burglar|break|steal|alarm/i, 'light', 'a new light over the side lot'],
  [/fight|disturb|dispute|argu|assault|yell|domestic/i, 'light', 'a second door and a light over the line'], [/suspicious|prowl|trespass|loiter|lurk|someone/i, 'light', 'a mended fence and a light on the path'],
  [/noise|music|party|loud|bark/i, 'light', 'posted hours and a light on the back lot'], [/./, 'light', 'a call-back line and a light on the corner']];
const projOf = (t) => PROJ.find((p) => p[0].test(t || ''));
function crOpen(did) { const C = MB.c26; if (!C) return null; const Z = X(), m = month(); if (Z.cr && Z.cr.m === m && (Z.cr.st === 'sent' || Z.cr.st === 'funded')) return Z.cr; const L = C.list(did).filter((r) => r.n >= 3); return L.length ? { m, st: 'open', L } : null; }
function crHTML(did) { const R = crOpen(did); if (!R) return ''; const Z = X();
  if (R.st === 'sent') return '<div class="c28Cr"><b>🏛 COUNCIL REPORT · ' + E(R.where) + '</b><p>Sent. The council meets before your next shift.</p></div>';
  if (R.st === 'funded') return '<div class="c28Cr"><b>🏛 COUNCIL REPORT · FUNDED</b><p>' + E(R.proj) + ' at ' + E(R.where) + '. Next month\'s report opens on the 1st.</p></div>';
  const tab = Z.cr && Z.cr.m === R.m && Z.cr.st === 'tabled' ? '<p class="c28T">Last one was tabled: ' + E(Z.cr.why) + '</p>' : '';
  return '<div class="c28Cr" data-c28d="' + did + '"><b>🏛 COUNCIL REPORT · this month</b><p>The council funds one fix a month that an officer can prove. Pick the place, the problem and the evidence.</p>' + tab + '<button type="button" class="ghost" data-c28go="1">Write the report</button></div>'; }
function crStart(box, did) { const R = crOpen(did); if (!R || !R.L) return; const C = MB.c26, Z26 = C.X(), A = {}; const p = box.querySelector('p'); box.querySelectorAll('button,.c28T').forEach((b) => b.remove());
  const step = (q, opts, then) => { p.textContent = q; const o = box.querySelector('.c28O') || box.appendChild(Object.assign(document.createElement('div'), { className: 'c28O' })); o.innerHTML = ''; shuf(opts).forEach((x) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'ghost'; b.textContent = x[0]; b.onclick = (e) => { e.stopPropagation(); try { H.PREM.buzz('tap'); } catch (er) {} H.beep(620, .05, 'triangle', .03); then(x[1], x); }; o.appendChild(b); }); };
  const places = R.L.slice(0, 3);
  step('Which place goes in the report?', places.map((r, i) => [r.where + ' · ' + r.n + ' calls', i]), (i) => { const r = places[i], seen = !!Z26.why[r.k], why = (r.h.t || ''); A.r = r; A.top = i === 0 ? 1 : 0; A.seen = seen;
    const cause = (MB.c26.whyOf ? MB.c26.whyOf(why)[1] : 'The same thing at the spot keeps causing it.');
    step('What is the problem there?', [[cause, 1], ['People there have stopped respecting the rules, and they need to see consequences.', 0], ['There are not enough officers on that block at night to keep a lid on it.', 0]], (ok) => { A.cause = ok;
      step('What evidence goes with it?', [[r.n + ' calls in twenty shifts from my own reports, with the time and kind of each.', 1], ['A resident told me it has felt unsafe there for years, and I believe them.', 0], ['Everyone at the station knows that place. I don\'t think it needs numbers.', 0]], (ev) => { A.ev = ev;
        const P = projOf(why); X().cr = { m: R.m, st: 'sent', where: r.where, k: r.k, x: r.h.x, y: r.h.y, did, ok: A.cause && A.ev, seen: A.seen, top: A.top, fix: P[1], proj: P[2], sh: shNow(), why: !A.cause ? 'it blamed the people, not the cause' : 'there were no numbers behind it' };
        H.stat('councilRep'); H.saveS(); chime(660, 880); try { H.PREM.buzz('ok'); } catch (er) {} box.outerHTML = crHTML(did); }); }); }); }
// the council meets at the next shift
function crMeet() { const Z = X(), R = Z.cr; if (!R || R.st !== 'sent' || shNow() <= R.sh) return; const who = 'Councilmember Ines Rhee';
  if (!R.ok) { R.st = 'tabled'; H.saveS(); beat(() => { radio(who, 'Your report on ' + R.where + ' got tabled, Officer. ' + (/blamed/.test(R.why) ? 'The council funds fixes, not blame. Tell us what\'s causing it.' : 'Bring us your call numbers and we\'ll listen.')); H.award(5, 'A council report, tabled'); }, { any: true, after: 12, key: 'c28m' }); return; }
  R.st = 'funded'; const S = H.S; S.fixes = S.fixes || []; if (R.x != null) { S.fixes.push({ k: R.fix, x: R.x + 1.2, y: R.y + .6, did: R.did, at: Date.now(), t: 0, done: Date.now(), where: R.where, council: 1 }); while (S.fixes.length > 24) S.fixes.shift(); bump(R.did, blk(R.x, R.y), 2); }
  try { MB.c26.choose(R.did + ':' + R.where, 'fix'); } catch (e) {} /* the place starts its quiet clock on the hot spot list */
  gaz('Council Funds ' + (R.fix === 'sign' ? 'New Sign' : 'New Light') + ' at ' + R.where, 'An officer\'s report put the numbers in front of the council: ' + R.proj + '. Neighbors say they asked for years.'); H.stat('councilWon'); H.saveS();
  beat(() => { radio(who, 'Council funded your report, Officer. ' + R.proj.replace(/^a /, 'A ') + ' at ' + R.where + '. Crew put it in this morning.'); H.award(R.seen ? 50 : 40, 'The council funded your report'); try { H.PREM.buzz('ok'); } catch (e) {} chime(784, 1047); }, { pay: true, any: true, after: 12, key: 'c28m' }); }

// ------------------------------------------------------------------ 194: the public safety board
const BA = new WeakMap(); function boardAt(W) { if (!W || !W.lots) return null; if (BA.has(W)) return BA.get(W); const v = boardAt0(W); BA.set(W, v); return v; } /* worked out once per district, not every look */
function boardAt0(W) { const cx = N / 2, cy = N / 2, l = W.lots.filter((x) => x.name && x.door).sort((a, b) => Math.hypot(a.door[0] - cx, a.door[1] - cy) - Math.hypot(b.door[0] - cx, b.door[1] - cy))[0]; return l ? [l.door[0] + 1.6, l.door[1] + .4, l.name] : null; } /* the same spot echoes.js puts the community board */
const arrow = (n, o, good) => { if (n === o) return '<i class="c28F">=</i>'; const up = n > o, ok = good ? up : !up; return '<i class="' + (ok ? 'c28G' : 'c28B') + '">' + (up ? '▲' : '▼') + ' ' + Math.abs(n - o) + '</i>'; };
export function boardHTML() { const S = H.S, ds = (S.unlocked || [0]).slice(0, 6); let hot = null;
  const rows = ds.map((d) => { const T = trend(d), heat = T.a[0] - T.b[0] + (T.t0 - T.t) / 4; if (hot == null || heat > hot[1]) hot = [d, heat]; return '<tr><th>' + E(dname(d)) + '</th><td>' + T.a[0] + ' ' + arrow(T.a[0], T.b[0], false) + '</td><td>' + T.a[1] + ' ' + arrow(T.a[1], T.b[1], false) + '</td><td>' + T.t + ' ' + arrow(T.t, T.t0, true) + '</td></tr>'; }).join('');
  const me = trend(didNow()), fixes = (S.fixes || []).filter((f) => f.did === didNow() && f.done).length;
  return { hot: hot && hot[1] > 0 ? hot[0] : null, html: '<div class="sceneHead"><b>📊 PUBLIC SAFETY BOARD</b><h2>How the city is trending</h2><p>The last five shifts against the five before. Calls and crashes down is good; trust up is good.</p></div><table class="c28Tb"><tr><th></th><th>Calls</th><th>Crashes</th><th>Trust</th></tr>' + rows + '</table><p class="c28Me"><b>Your part here:</b> ' + me.a[2] + (me.a[2] === 1 ? ' call' : ' calls') + ' handled well in five shifts, ' + fixes + (fixes === 1 ? ' fix' : ' fixes') + ' you called in still on the street.</p>' };
}
function readBoard() { const p = pc(), B = boardHTML(), Z = X(), wk = Math.floor(Date.now() / (7 * 864e5)), first = Z.bd.wk !== wk;
  p.openModal(B.html + (B.hot != null ? '<p class="c28Me">🔥 Heating up: <b>' + E(dname(B.hot)) + '</b>.' + (B.hot === didNow() ? ' Your map marks the busiest place there.' : '') + '</p>' : '') + '<div class="qAct"><button type="button" id="c28Bc">Close</button></div>');
  const c = document.getElementById('c28Bc'); if (c) c.onclick = () => p.closeModal();
  H.stat('safetyBoard'); if (first) { Z.bd.wk = wk; H.saveS(); setTimeout(() => { H.award(5, 'Read the public safety board'); fly(document.querySelector('.c28Tb')); }, 400); }
  if (B.hot === didNow() && MB.c26) { const L = MB.c26.list(B.hot); const r = L[0]; if (r && r.h.x != null && p.PINGS) p.PINGS.push({ x: r.h.x, y: r.h.y, t: performance.now(), c: '#f59e0b' }); }
  chime(587, 784); try { H.PREM.buzz('tap'); } catch (e) {} }
function gazTrend() { const Z = X(), wk = Math.floor(Date.now() / (7 * 864e5)); for (const d of (H.S.unlocked || [])) { const T = trend(d); if (T.b[0] >= 6 && T.a[0] <= T.b[0] * 2 / 3 && Z.gz[d] !== wk) { Z.gz[d] = wk; gaz('Calls Down in ' + dname(d), 'Calls in ' + dname(d) + ' fell from ' + T.b[0] + ' to ' + T.a[0] + ' over the last five shifts. The safety board by the community board has the numbers.'); H.stat('trendGaz'); H.saveS(); break; } } }

// ------------------------------------------------------------------ 195: the season on the map
const tcol = (v) => (v > 0 ? 'rgba(34,197,94,' + (.25 + v / 10 * .65) + ')' : v < 0 ? 'rgba(239,68,68,' + (.25 - v / 10 * .65) + ')' : 'transparent');
const copyT = () => JSON.parse(JSON.stringify(H.S.btrust || {}));
function seasonCheck() { const Z = X(), sea = season(); if (!sea) return; if (!Z.sn) { Z.sn = { sea, b: copyT() }; H.saveS(); return; } if (Z.sn.sea === sea) return;
  Z.pv = { sea: Z.sn.sea, b: Z.sn.b, e: copyT(), seen: 0 }; Z.sn = { sea, b: copyT() }; H.saveS(); const c = changed(Z.pv);
  if (c.up + c.down) beat(() => H.ackChip('🗺 See how your blocks changed last season', () => { try { pc().trustMap(); } catch (e) {} setTimeout(() => play(), 350); }), { key: 'c28p', after: 18 }); }
function changed(P, did) { let up = 0, down = 0; for (const d in P.e) { if (did != null && +d !== did) continue; const a = P.b[d] || {}, b = P.e[d] || {}; for (const k in b) { const dv = (b[k] || 0) - (a[k] || 0); if (dv > 0) up++; else if (dv < 0) down++; } } return { up, down }; }
export function play() { const Z = X(), P = Z.pv, g = document.querySelector('.tmGrid'); if (!P || !g) return false; const on = document.querySelector('.lkTabs [data-td].on'), did = on ? +on.dataset.td : didNow(), a = P.b[did] || {}, b = P.e[did] || {}; let n = 0; try { g.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) {}
  [...g.children].forEach((cel, i) => { const k = (i % 13) + ',' + Math.floor(i / 13), v0 = a[k] || 0, v1 = b[k] || 0; cel.style.transition = 'none'; cel.style.setProperty('--t', tcol(v0)); cel.classList.remove('c28Up');
    if (v0 !== v1) { const at = 500 + (n++) * 60; setTimeout(() => { cel.style.transition = 'background-color .7s'; cel.style.setProperty('--t', tcol(v1)); if (v1 > v0) { cel.classList.add('c28Up'); if (n < 40 && (at / 60) % 3 < 1) H.beep(523 + Math.min(12, v1) * 40, .04, 'triangle', .02); } }, at); } });
  const c = changed(P, did), inf = document.getElementById('tmInfo'); if (inf) setTimeout(() => { inf.innerHTML = '<span class="c28Pl">🗺 Last season here: ' + c.up + (c.up === 1 ? ' block' : ' blocks') + ' warmed to you, ' + c.down + ' cooled.' + (c.up > c.down ? ' That\'s what you built.' : ' Next season is yours to turn around.') + '</span>'; try { inf.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) {} try { const m = (window.__pc || {}).music; if (m && m.isOn && m.isOn()) m.sting('seasonTurn'); } catch (e) {} /* the season lands on its own cue (mech-u) */ }, 600 + n * 60);
  if (!P.seen) { P.seen = 1; H.stat('seasonPlay'); H.saveS(); const all = changed(P); setTimeout(() => { const rp = Math.min(30, 5 + all.up * 2); H.award(rp, 'Last season on the map: ' + all.up + ' blocks warmed'); fly(g); try { H.PREM.buzz('ok'); } catch (e) {} }, 900 + n * 60); }
  return true; }
function markMap() { const g = document.querySelector('.tmGrid'); if (!g || g.dataset.c28 || !X().pv) return; g.dataset.c28 = '1'; const q = g.parentElement && g.parentElement.querySelector('.qAct'); if (!q) return; const b = document.createElement('button'); b.type = 'button'; b.className = 'ghost'; b.textContent = '▶ Last season'; b.onclick = () => play(); q.insertBefore(b, q.firstChild); }

// ------------------------------------------------------------------ the look: the board, between calls
function tick() { const p = pc(), me = p.P, W = p.W; if (!H || !me || !W || p.inside || p.curCall || (p.streetFree && !p.streetFree(true)) || (typeof document !== 'undefined' && document.hidden)) return;
  const b = boardAt(W); if (!b || Math.hypot(b[0] - me.x, b[1] - me.y) > 2.6) return; const Z = X(), key = W.did + ':' + shNow(); if (Z.bd.ask === key) return; Z.bd.ask = key; H.saveS();
  beat(() => H.ackChip('📊 Read the public safety board', () => readBoard()), { key: 'c28b', after: 3 }); }

function css() { if (typeof document === 'undefined' || document.getElementById('c28Css')) return; const s = document.createElement('style'); s.id = 'c28Css';
  s.textContent = '.c28Cr{margin:8px 0 2px;padding:8px 10px;border-left:3px solid #a78bfa;background:rgba(167,139,250,.08);border-radius:6px}.c28Cr>b{font:800 .62rem "Meridian Text",system-ui;letter-spacing:.12em;color:#c4b5fd}.c28Cr p{margin:4px 0;font-size:.82rem;line-height:1.35}.c28T{color:#fca5a5}.c28Cr button{margin:4px 6px 0 0;padding:5px 9px;font-size:.76rem;border:1px solid rgba(196,181,253,.5);border-radius:6px;text-align:left}.c28O{display:flex;flex-direction:column;align-items:stretch}' +
    '.c28Tb{width:100%;border-collapse:collapse;font-size:.84rem;margin:6px 0}.c28Tb th,.c28Tb td{padding:5px 6px;text-align:left;border-bottom:1px solid rgba(148,163,184,.18)}.c28Tb th{font-weight:700;color:#cbd5e1}.c28Tb i{font-style:normal;font-size:.74rem;margin-left:4px}.c28G{color:#4ade80}.c28B{color:#f87171}.c28F{color:#94a3b8}.c28Me{font-size:.84rem;color:#e2e8f0;margin:6px 0}.c28Pl{color:#fde68a}.tmCell.c28Up{animation:c28u .9s ease-out 1}@keyframes c28u{0%{transform:scale(1)}40%{transform:scale(1.18)}100%{transform:scale(1)}}';
  document.head.appendChild(s); }

export function install(h) { H = h; css();
  import('./seasons.js').then((m) => { SEAS = m; try { seasonCheck(); } catch (e) {} }).catch(() => {}); import('./city29.js').then((m) => m.install(h)).catch(() => {}); /* crisis turnout, the community meeting, a person who changed (mech-t) */ import('./data.js').then((m) => { DN = m.DISTRICTS; }).catch(() => {});
  const w = pc().WV && pc().WV(); if (w && w.on) { w.on('call', (c) => { try { onCall(c); } catch (e) {} }); w.on('shift', () => { try { snapTrust(); crMeet(); gazTrend(); seasonCheck(); } catch (e) {} }); }
  { const sb = MB.saraBtn; MB.saraBtn = (d, e) => (sb ? sb(d, e) : '') + (() => { try { return crHTML(d); } catch (er) { return ''; } })(); } /* the council report sits under the hot spot list */
  if (typeof document !== 'undefined') { document.addEventListener('click', (e) => { const b = e.target && e.target.closest && e.target.closest('[data-c28go]'); if (!b) return; e.stopPropagation(); const box = b.closest('.c28Cr'); try { crStart(box, +box.dataset.c28d); } catch (er) {} }, true);
    const mo = new MutationObserver(() => { if (document.querySelector('.tmGrid:not([data-c28])')) try { markMap(); } catch (e) {} }); const m = document.getElementById('modal'); if (m) mo.observe(m, { childList: true, subtree: true }); }
  try { snapTrust(); } catch (e) {}
  if (!TK) TK = setInterval(() => { try { tick(); } catch (e) {} }, 3000);
  Object.assign(MB, { c28: { X, onCall, trend, boardHTML, readBoard, crHTML, crOpen, crStart, crMeet, seasonCheck, play, tick, boardAt } });
  return MB.c28; }

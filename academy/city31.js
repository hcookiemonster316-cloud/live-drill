// The city remembers, part six (mechanics 500, mech-t, 2026-12-26). Lazy: loaded by city30.js. The weave's call and
// shift events and one 3-second look while the street is yours; the OPEN signs and the fixes are drawn by echoes.js;
// nothing per frame here.
//
// Item 181, shops thrive where it's safe. A block at +5 trust with no calls for eight shifts thrives: its shops stay open
// late (an OPEN sign out front, the same one a business that stopped calling gets), the trust map says so, the first
// walk past one each shift gets a word from the shopkeeper, and the Gazette notices the first time. A call there resets
// the quiet. Reads block trust and the calls (its own per-block ledger); feeds the street, the trust map, RP and the
// Gazette.
//
// Item 182, a safe route to school. Every district has a school. Walk up to it between calls and a parent from the
// school asks you to look at the walk in: choose the plan (a crossing guard post, the dead signal fixed, a slow-down
// sign; not your car at the crosswalk for a month, not telling parents to drive). Over the next shifts the fixes go in
// one by one (the signal, then the sign, drawn on the street), and two shifts later the kids walk it: a parent on the
// radio, block trust, RP and the Gazette. Reads the district's school and the shifts; feeds echoes.js's fixes, block
// trust, RP and the Gazette.
//
// Loop: drive the city -> the city remembers -> your career grows.
import { MB } from './mechb.js';

const pc = () => (typeof window !== 'undefined' && window.__pc) || {};
const shNow = () => (pc().MEM ? pc().MEM.shiftNo : 0);
const E = (x) => String(x == null ? '' : x).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const shuf = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = (a) => a[Math.floor(Math.random() * a.length)];
let H = null, TK = null;
const X = () => (H.S.c31 = H.S.c31 || { bc: {}, th: {}, say: {}, gz: 0, sr: {} });
const beat = (fn, o) => H.PACE.beat(() => { try { fn(); } catch (e) {} }, o || {});
const radio = (w, t) => { try { pc().radio(w, t); } catch (e) {} };
const jot = (t) => { try { pc().jot(t); } catch (e) {} };
const blk = (x, y) => Math.floor((x - 2) / 11) + ',' + Math.floor((y - 2) / 11);
const didNow = () => (pc().W || {}).did;
const bt = (did, k) => ((((H.S.btrust || {})[did]) || {})[k]) || 0;
function bump(did, k, n) { const S = H.S; S.btrust = S.btrust || {}; const d = (S.btrust[did] = S.btrust[did] || {}); d[k] = Math.max(-10, Math.min(10, (d[k] || 0) + n)); }
function fly() { try { const p = pc(), f = document.querySelector('.dlgPanel') || document.getElementById('radio'), to = document.getElementById('hRank'); if (p.flySpark && f && to) p.flySpark(f, to); } catch (e) {} }
const ok = () => { try { H.PREM.buzz('ok'); } catch (e) {} };
const gaz = (h, t) => { const G = (H.S.gzB = H.S.gzB || []); if (!G.some((x) => x[0] === h)) { G.push([h, t]); while (G.length > 3) G.shift(); } };
const lots = () => ((pc().W || {}).lots || []).filter((l) => l.name && l.door);
const SHOP = /shop|mall|pizza|books|pawn|gas|diner|cafe|bar|bakery|deli|market|jewel|salon|laund|hardware/;

// ------------------------------------------------------------------ 181: shops thrive where it's safe
function onCall(c) { if (!c || c.x == null) return; const did = c.did != null ? c.did : didNow(), Z = X(), k = did + ':' + blk(c.x, c.y); Z.bc[k] = shNow(); if (Z.th[k]) { delete Z.th[k]; sync(); } H.saveS(); }
// the thriving blocks' shop names go where echoes.js draws OPEN signs
function sync() { const S = H.S, Z = X(), out = {}; for (const k in Z.th) for (const n of Z.th[k].shops || []) out[k.split(':')[0] + ':' + n] = 1; S.thrive = out; S.thriveN = (S.thriveN || 0) + 1; }
export function thriveCheck() { const Z = X(), did = didNow(), sh = shNow(); if (did == null) return; let ch = 0, first = null;
  const byB = {}; lots().forEach((l) => { const k = blk(l.door[0], l.door[1]); (byB[k] = byB[k] || []).push(l); });
  for (const b in byB) { const k = did + ':' + b, shops = byB[b].filter((l) => SHOP.test(l.kind || '')).map((l) => l.name); if (!shops.length) continue; const quiet = sh - (Z.bc[k] != null ? Z.bc[k] : -99) >= 8, on = bt(did, b) >= 5 && quiet;
    if (on && !Z.th[k]) { Z.th[k] = { sh, shops: shops.slice(0, 3) }; ch = 1; if (!first) first = shops[0]; H.stat('thriveBlock'); } else if (!on && Z.th[k]) { delete Z.th[k]; ch = 1; } }
  if (ch) { sync(); H.saveS(); } if (first && !Z.gz) { Z.gz = sh; gaz('Late Nights Return to ' + first, 'Shops on the block are staying open past nine again. Owners credit a quiet stretch and an officer people know by name.'); H.saveS(); } }
const SAY = ['"We\'re open till ten now. First time in years I\'m not scared to lock up."', '"Two new customers tonight said they walk here now. You did that, you know."', '"I hired a kid from the block for evenings. Business is that good."', '"My cousin\'s opening a place next door. Says the street feels different."'];
function shopTick(me) { const Z = X(), did = didNow(), sh = shNow(); for (const k in Z.th) { if (+k.split(':')[0] !== did) continue; for (const n of Z.th[k].shops) { const l = lots().find((q) => q.name === n); if (!l || Math.hypot(l.door[0] - me.x, l.door[1] - me.y) > 2.5) continue; const key = did + ':' + n; if (Z.say[key] === sh) return; Z.say[key] = sh; H.saveS();
    beat(() => { jot('🏪 ' + n + ': ' + pick(SAY)); if (!Z.th[k].paid) { Z.th[k].paid = 1; H.saveS(); H.award(10, 'A block that thrives because it\'s safe'); fly(); ok(); } else { try { H.PREM.buzz('tap'); } catch (e) {} } H.beep(587, .06, 'triangle', .03); setTimeout(() => H.beep(880, .09, 'triangle', .03), 80); }, { any: true, after: 1, key: 'c31s' }); return; } } }
export function thriveInfo(did, k) { const T = X().th[did + ':' + k]; return T ? '<span class="c27P">🏪 Thriving: ' + E(T.shops.join(', ')) + ' stay open late. Keep it quiet and they stay open.</span>' : ''; }

// ------------------------------------------------------------------ 182: a safe route to school
const school = () => lots().find((l) => l.kind === 'school');
function routeTick(me) { const Z = X(), did = didNow(), R = Z.sr[did], s = school(); if (!s || (R && R.st) || Math.hypot(s.door[0] - me.x, s.door[1] - me.y) > 3) return; if (R && R.ask === shNow()) return; Z.sr[did] = { ask: shNow() }; H.saveS();
  beat(() => H.ackChip('🚸 A parent at ' + s.name + ' wants a word about the walk in', () => routeTalk(did)), { key: 'c31r', after: 2 }); }
export function routeTalk(did) { const p = pc(), s = school(); if (!s || !p.dialogue) return; const Z = X(), w = p.sayAs ? p.sayAs('c31p', { name: 'A parent', icon: '🚸', role: 'Waiting at the gate of ' + s.name }) : 'narr';
  const plan = (k) => () => { const R = (Z.sr[did] = Z.sr[did] || {}); R.st = k === 'plan' ? 1 : 0; R.sh = shNow(); R.x = s.door[0]; R.y = s.door[1]; R.name = s.name; if (k === 'plan') { H.stat('routePlan'); ok(); H.beep(660, .07, 'triangle', .035); } H.saveS(); };
  const L = [['narr', 'A parent waits at the gate of ' + s.name + ' with a stroller and a kid on a scooter.'], [w, 'Can I show you something? Nobody walks here. The light at the crosswalk\'s been dead since spring, and they fly down this street.'],
    ['choice', shuf([{ t: '"Let\'s get a crossing guard post, the signal fixed and a slow-down sign."', fx: plan('plan'), reply: [[w, 'All three? Okay. I\'ll get the parents to back you on the guard.'], ['narr', 'You write it up on the hood of your car: the signal first, then the sign, then the guard.']] },
      { t: '"I\'ll park my car at the crosswalk every morning for the next month."', fx: plan('car'), reply: [[w, 'Every morning? And after the month?'], ['narr', 'The parent doesn\'t look convinced. A car at the corner works while it\'s there.']] },
      { t: '"Until it\'s safer, the best thing is for parents to drive their kids."', fx: plan('drive'), reply: [[w, 'That\'s... what we\'re already doing. That\'s why it\'s jammed.'], ['narr', 'More cars at the gate is the problem, not the answer.']] }]), 'What do you suggest?']];
  p.dialogue(L, () => {}, { kicker: 'SAFE ROUTE TO SCHOOL · ' + String(s.name).toUpperCase(), ts: { kind: 'street', place: s.name, mood: 'calm', cast: { c31p: { name: 'A parent', want: 'their kids to walk to school', fear: 'a car on that crosswalk', hides: 'that they nearly got hit there last week' } } } }); }
function routeShift() { const Z = X(), did = didNow(), R = Z.sr[did], S = H.S; if (!R) return; if (R.st === 0 && R.sh != null && shNow() - R.sh >= 3) { delete Z.sr[did]; H.saveS(); return; } /* the parent asks again another time */
  if (!R.st || R.st >= 4 || shNow() <= R.sh) return; S.fixes = S.fixes || []; const put = (k, dx, dy) => { S.fixes.push({ k, x: R.x + dx, y: R.y + dy, did, at: Date.now(), t: 0, done: Date.now(), where: R.name }); while (S.fixes.length > 24) S.fixes.shift(); };
  R.st++; R.sh = shNow(); H.saveS();
  if (R.st === 2) { put('light', 2.2, 1.4); beat(() => radio('Public Works', 'Crosswalk signal by ' + R.name + ' is working again. That request came in from your unit.'), { any: true, after: 14, key: 'c31w' }); }
  else if (R.st === 3) { put('sign', -1.6, 1.6); beat(() => { radio('Public Works', 'Slow-down sign is up on the school block by ' + R.name + '.'); setTimeout(() => jot('🚸 The parents found a crossing guard volunteer for the second corner. Next: will the kids walk it?'), 2400); }, { any: true, after: 14, key: 'c31w' }); }
  else if (R.st === 4) { bump(did, blk(R.x, R.y), 2); const g = (S.grp || {})[did]; if (g) g.v = g.v.map((v) => Math.min(100, v + 2)); H.stat('routeDone'); gaz('Kids Walk to ' + R.name + ' Again', 'A working signal, a slow-down sign and a volunteer guard. Parents say the morning jam at the gate is half what it was.'); H.saveS();
    beat(() => { radio('A parent at ' + R.name, 'Officer? Forty kids walked to school this morning. Forty. Mine waved at the guard like they were old friends.'); H.award(40, 'A safe route to school'); fly(); ok(); H.beep(784, .08, 'triangle', .04); setTimeout(() => H.beep(1047, .12, 'triangle', .04), 100); }, { pay: true, any: true, after: 14, key: 'c31d' }); } }

function tick() { const p = pc(), me = p.P, W = p.W; if (!H || !me || !W || p.inside || p.curCall || (p.streetFree && !p.streetFree(true)) || (typeof document !== 'undefined' && document.hidden)) return; shopTick(me); routeTick(me); }

export function install(h) { H = h;
  const w = pc().WV && pc().WV(); if (w && w.on) { w.on('call', (c) => { try { onCall(c); } catch (e) {} }); w.on('shift', () => { try { thriveCheck(); routeShift(); } catch (e) {} }); }
  try { thriveCheck(); } catch (e) {}
  if (typeof document !== 'undefined') document.addEventListener('click', (e) => { const b = e.target && e.target.closest && e.target.closest('.tmCell'); if (!b) return; try { const i = [...b.parentElement.children].indexOf(b), on = document.querySelector('.lkTabs [data-td].on'), did = on ? +on.dataset.td : didNow(), h = thriveInfo(did, (i % 13) + ',' + Math.floor(i / 13)), inf = document.getElementById('tmInfo'); if (h && inf) inf.insertAdjacentHTML('beforeend', '<span class="c27Box">' + h + '</span>'); } catch (er) {} }); /* the trust map says a block thrives, under its other gifts */
  import('./city32.js').then((m) => m.install(h)).catch(() => {}); /* restore a landmark (mech-u) */
  if (!TK) TK = setInterval(() => { try { tick(); } catch (e) {} }, 3000);
  Object.assign(MB, { c31: { X, onCall, thriveCheck, sync, shopTick, thriveInfo, routeTalk, routeShift, routeTick, tick } });
  return MB.c31; }

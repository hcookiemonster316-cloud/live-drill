// The powers' three-case lines (journey rec 53): the engine. The data, and what each case is, are in powerlined.js.
// Loop: drive the city -> a power's face has a case -> take it (or turn it down) -> do the work inside a café or diner
// -> the city remembers (the face's answer the next shift, the Gazette, the POWERS board) -> your career grows (RP,
// standing with the power and its perks; the third case moves the power's goal and can keep your name on its list).
// Reads the powers you have met and your standing with each (S.pow, powers.js), the district's places; feeds the
// powers' standing, their goals (S.pow.g, powerturn.js), the ally perk (S.pow.ally), your file and standing (S.cond),
// RP, the Gazette (S.gzB), the case file's THE POWERS board (S.pwl.bd) and the hooks (cliff.js pl_*).
// Lazy: truths.js loads it. One cue at a time, only on a shift no other power scene spoke, quiet otherwise.
// Save key: S.pwl = { ia: { n: next case, c: [ { st: 'task'|'done', k, g, sh } ] }, sh: the last shift one spoke, bd }.
import { SEATS } from './rooms.js';
import { FACE } from './powers.js';
import { face } from './courts.js';
import { LINES, PEOPLE, BAR, KIND, ENDS, GZ } from './powerlined.js';

const shiftNow = (S) => ((S.stat || {}).shifts || 0);
const STATION = /^(Patrol HQ|Substation)$/;
export const AT = { ia: 'station', ub: 'station', press: 'diner', def: 'Public Defender' };
export const KEYS = { ia: ['ia'], ub: ['union', 'brass'], press: ['press'], def: ['def'] };
export const LAPSE = 3, GAP = 2;
const PAY = { good: [25, 35, 50], mixed: [10, 10, 10], slip: [5, 5, 5] };
export function installPowerLine(H) {
  const S = H.S, now = () => shiftNow(S), R = () => (S.pwl = S.pwl || {}), L = (id) => (R()[id] = R()[id] || { n: 0, c: [] });
  const pw = () => (S.pow = S.pow || { v: {}, sc: {} }), v = (k) => (pw().v[k] == null ? 50 : pw().v[k]), sv = (id) => Math.max(...KEYS[id].map(v));
  const bump = (k, d) => { pw().v[k] = Math.max(0, Math.min(100, v(k) + d)); };
  const who = (w) => FACE[w] || PEOPLE[w];
  const sp = (w) => (H.sayAs ? H.sayAs(w, Object.assign({}, who(w), { look: face(who(w).look) })) : w);
  const sub = (lines) => lines.map((l) => [who(l[0]) ? sp(l[0]) : l[0], l[1]]);
  const ts = (place, mood) => ({ kind: 'talk', place, mood: mood || 'tense', cast: {} });
  const busy = () => { const n = now(), a = (o) => Object.keys(o || {}).some((k) => o[k] && o[k].sh === n); return a(pw().sc) || a(S.crt) || a(S.ccr) || a(S.cst) || (S.porch || {}).sh === n || (S.hal || {}).sh === n || ((S.ovh || {}).last || {}).sh === n || (S.elec || {}).sh === n || ((S.med || {}).last || {}).sh === n || (S.sher || {}).sh === n; };
  const open = (id) => { const l = L(id), c = l.c[l.n]; return c && c.st === 'task' ? c : null; };
  // a case is ready when you have met the power, the last case is two shifts behind you, and your standing is at its bar
  const ready = (id) => { const s = pw().sc[id], l = L(id); if (!s || s.k == null || now() <= (s.sh || 0) || l.n >= 3 || open(id)) return false; const last = l.c[l.n - 1]; if (last && now() - last.sh < GAP) return false; return sv(id) >= BAR[l.n]; };
  const at = (id, k, W) => (W.lots || []).find((l) => l.door && (k === 'station' ? STATION.test(l.name || '') : k === 'diner' ? l.kind === 'diner' : l.name === k));
  const askLot = (id, W) => at(id, AT[id], W) || (id === 'def' ? at(id, 'diner', W) : null); /* Soto's office is on Justice Row; in another district he eats at the diner between hearings */
  const taskLot = (go, W) => (W.lots || []).find((l) => l.door && l.kind === go);
  const askers = (C) => [...new Set(C.ask.map((x) => x[0]).filter((w) => FACE[w]))];
  const dropCue = (re) => { const C = H.cues && H.cues(); if (C && C.drop) C.list.filter((c) => re.test(c.id)).forEach((c) => C.drop(c)); };
  const hook = (id, n, o) => { const hk = H.arcs && H.arcs.hooks, q = hk && hk.open ? hk.open('pl_' + id + n, o) : null; if (q && H.beat) H.beat(() => H.jot('❓ ' + q), { after: 6, key: 'plq' + id }); };
  // the case file: where each line stands, on its power's row (powers.js rows read S.pwl.bd)
  const board = (id) => { const l = L(id), c = l.c[l.n - 1], bd = R().bd = R().bd || {}, t = l.n >= 3 && c ? (c.g === 'ref' || c.g === 'lapse' ? 'Their cases: done, the last one without you' : 'Their cases: done, ' + ENDS[id][c.k]) : open(id) ? 'Case ' + (l.n + 1) + ' of 3 open: ' + KIND[l.n].toLowerCase() : l.n ? 'Case ' + l.n + ' of 3 done; the next at ' + BAR[l.n] : ''; KEYS[id].forEach((k) => { bd[k] = t; }); };
  function ask(id, at, place) { const l = L(id), n = l.n, C = LINES[id][n]; let pick = null;
    const lines = sub([['narr', KIND[n] + ', from ' + who(C.who).name.replace(/^(Lt|Officer|Deputy Chief|Attorney)\.? /, '') + '.']].concat(C.ask)).concat([['choice', [{ t: C.take[0], keepT: 1, fx: () => { pick = 'take'; }, reply: sub(C.take[1]) }, { t: C.no[0], keepT: 1, fx: () => { pick = 'no'; }, reply: sub(C.no[1]) }], KIND[n], { noIdle: 1, noQuiet: 1 }]]);
    H.dialogue(lines, () => { if (!pick || L(id).n !== n || open(id)) return; R().sh = now();
      if (pick === 'take') { l.c[n] = { st: 'task', sh: now() }; if (H.stat) H.stat('plTake'); if (H.buzz) H.buzz('touch'); if (H.beat) H.beat(() => H.jot('🗂 ' + C.cue.replace(/, inside$/, '') + ' at a ' + (C.go === 'cafe' ? 'café' : 'diner') + ' in this district.'), { after: 4, key: 'plgo' }); }
      else { l.c[n] = { st: 'done', k: 4, g: 'ref', sh: now() }; l.n++; KEYS[id].forEach((k) => bump(k, -2)); if (H.stat) H.stat('plRefuse'); if (H.buzz) H.buzz('touch'); hook(id, n, { k: 4, g: 'ref' }); }
      dropCue(/^pl_ask/); board(id); if (H.saveS) H.saveS(); }, { kicker: KIND[n].toUpperCase() + ' · ' + (n + 1) + ' OF 3', focus: at, ts: ts(place) }); }
  function task(id, at, place) { const l = L(id), n = l.n, C = LINES[id][n], c = open(id); if (!c) return; let k = null;
    const lines = sub(C.set).concat([['choice', C.opts.map((o, i) => ({ t: o[0], keepT: 1, fx: () => { k = i; }, reply: sub(o[2]) })), KIND[n], { noIdle: 1, noQuiet: 1 }]]);
    H.dialogue(lines, () => { if (k == null || open(id) !== c) return; finish(id, k); }, { kicker: KIND[n].toUpperCase() + ' · ' + place.toUpperCase(), focus: at, ts: ts(place) }); }
  function finish(id, k) { const l = L(id), n = l.n, C = LINES[id][n], o = C.opts[k], c = l.c[n], g = o[1]; Object.assign(c, { st: 'done', k, g, sh: now() }); l.n++; R().sh = now();
    for (const p in o[3]) bump(p, g === 'slip' ? Math.min(0, o[3][p]) : o[3][p]); /* a slip never pays: what it costs counts, what it seemed to win doesn't */
    if (o[4]) { const d = S.cond = S.cond || {}; d.standing = Math.max(0, (d.standing == null ? 70 : d.standing) - (o[4].sev === 2 ? 10 : 6)); (d.file = d.file || []).push({ id: 'pl_' + id + n, kind: 'conduct', sev: o[4].sev || 1, what: o[4].what, owned: true, ans: 'owned', out: o[4].out, sh: now(), when: Date.now() }); }
    const fx = o[5]; if (fx) { const G = pw().g = pw().g || {}; for (const p in fx.g || {}) G[p] = Math.max(0, Math.min(4, (G[p] || 0) + fx.g[p])); if (fx.ally && g === 'good') (pw().ally = pw().ally || {})[fx.ally] = now(); }
    if (H.award) H.award(PAY[g][n], g === 'good' ? KIND[n].toLowerCase() + ' for ' + FACE[C.who].name : 'a case for ' + FACE[C.who].name); if (H.stat) H.stat(g === 'good' ? 'plGood' : 'plCase'); if (H.buzz) H.buzz(g === 'good' ? 'ok' : g === 'slip' ? 'bad' : 'touch');
    hook(id, n, { k, g }); dropCue(/^pl_task/); board(id); if (H.saveS) H.saveS(); }
  let pend = null;
  SEATS.push((I, lot) => { const W = H.W && H.W(); if (!W || !lot) return null; const n0 = now();
    for (const id in LINES) { const c = open(id), C = LINES[id][L(id).n]; if (c && C && lot.kind === C.go && taskLot(C.go, W) === lot) { const w = C.with, p = who(w); return [{ id: 'plt_' + w, name: p.name, icon: p.icon, look: p.look, at: [[6, 5], [7, 5], [6, 6]], act() { task(id, [this.x, this.y], lot.name); } }]; } }
    const id = pend; if (!id || !ready(id) || R().sh === n0 || askLot(id, W) !== lot) return null; const C = LINES[id][L(id).n];
    return askers(C).map((w, n) => ({ id: 'pla_' + w, name: FACE[w].name, icon: FACE[w].icon, look: FACE[w].look, at: [[8 + n, 6], [9 + n, 7], [7 + n, 8]], act() { ask(id, [this.x, this.y], lot.name); } })); });
  let shown = -1;
  function tick() { const W = H.W && H.W(), n = now(); let ch = false;
    for (const id in LINES) { const l = L(id);
      { const c = open(id); if (c && n - c.sh >= LAPSE) { const k = l.n; Object.assign(c, { st: 'done', k: 5, g: 'lapse', sh: n }); l.n++; KEYS[id].forEach((p) => bump(p, -3)); ch = true; hook(id, k, { k: 5, g: 'lapse' }); dropCue(/^pl_task/); board(id); } } /* a case left three shifts goes to someone else */
      l.c.forEach((c, i) => { if (!c || c.st !== 'done' || c.p || n <= c.sh) return; c.p = 1; ch = true; const hk = H.arcs && H.arcs.hooks, out = hk && hk.event ? hk.event('pl:' + id + i) : []; (out || []).forEach((a) => { if (H.beat) H.beat(() => H.jot('🧩 ' + a), { after: 10, key: 'pla' + id + i }); });
        if (i === 2 && c.g === 'good') { const G = (S.gzB = S.gzB || []), z = GZ[id]; if (!G.some((x) => x[0] === z[0])) { G.push(z.slice()); while (G.length > 3) G.shift(); } } }); }
    const C = H.cues && H.cues(); if (!W || W.did == null || W.inside || !C) { if (ch && H.saveS) H.saveS(); return; }
    // the work waits at a café or diner in whatever district you are in; the door says who is inside
    for (const id in LINES) { const c = open(id), D = LINES[id][L(id).n]; if (!c || !D) continue; const lot = taskLot(D.go, W); if (lot && !C.list.some((x) => x.id === 'pl_task' + id)) { dropCue(/^pl_task/); C.add({ id: 'pl_task' + id, x: lot.door[0] + .5, y: lot.door[1] + 1.4, icon: who(D.with).icon, label: D.cue, tag: lot.name, w: 1, ttl: 1e9, seenR: 7, kind: 'look', remember: false, act: () => { const G = globalThis.__pc; if (G && G.enterBuilding) G.enterBuilding(lot); } }); ch = true; } break; }
    if (pend && !ready(pend)) { pend = null; dropCue(/^pl_ask/); }
    const other = C.list.some((c) => /^(pw_|pwn$|cst_|ovh$|cc_|ev_|elec$|med$|crt_|pch|sher$|j12$)/.test(String(c.id))); /* one door at a time: another power or group already waits inside */
    if (shown !== n && !other && !busy() && R().sh !== n && !Object.keys(LINES).some(open)) for (const id in LINES) { if (!ready(id)) continue; const lot = askLot(id, W); if (!lot) continue; const G = globalThis.__pc; if (G && G.shopShut && G.shopShut(lot) != null) continue;
      shown = n; pend = id; ch = true; const f = FACE[LINES[id][L(id).n].who];
      if (!C.list.some((x) => x.id === 'pl_ask')) C.add({ id: 'pl_ask', x: lot.door[0] + .5, y: lot.door[1] + 1.4, icon: f.icon, label: f.name.replace(/^(Lt|Officer|Deputy Chief|Attorney)\.? /, '') + ' has a case for you, inside', tag: lot.name, w: 1, ttl: 1e9, seenR: 7, kind: 'look', remember: false, act: () => { if (G && G.enterBuilding) G.enterBuilding(lot); } });
      break; }
    if (ch && H.saveS) H.saveS(); }
  return { tick, ask, task, finish, ready, open, state: L };
}

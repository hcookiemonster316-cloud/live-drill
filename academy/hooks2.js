// Story chains inside (journey 12's hooks): a chain is a few beats, each a scene indoors with four answers written for
// it, a few shifts apart; what you answered decides whether the next beat happens and how it starts. Two kinds run
// here: the district sergeant's own case (sgtcase.js, journey rec 86) and the civil matter you say no to, which comes
// back as a call when it wasn't settled (civil.js, recs 75 and 87); patterns in the call log (patterns.js, rec 70);
// other officers' requests on the squad board (requests.js, rec 81).
// Loop: drive -> a door says someone is waiting (or the radio sends you) -> choose -> the city remembers (a hook the
// next shift, the sergeant's roll call line, district trust, the Gazette, your file) -> career (RP, standing).
// Reads the district's shifts (any order of districts), the other story doors (one door at a time) and what you said
// in the earlier beat; feeds district trust, RP, the conduct file (S.cond), roll call (districts.js rollcall), the
// Gazette briefs (S.gzB), the hooks (cliff.js j12_*) and the stats How to Play counts. Lazy: truths.js loads it; one
// check per truths tick, nothing per frame. Save key: S.j12 = { sh, sg: { d: n }, ch: { id: { n, c: [{ k, g, sh, p, f }], end, ann } } }.
import { SEATS } from './rooms.js';
import { DCAST } from './districts.js';
import { SGT } from './sgtcase.js';
import { CIVIL } from './civil.js';
import { KIDS } from './kids.js';
import { PTC } from './ptcase.js';
import { REGCASE } from './regcase.js'; /* a regular's fear becomes their case (satisfaction 260) */
import { applyWhy } from './hookwhy.js';
import { PATTERNS } from './patterns.js';
import { REQS } from './requests.js';
import { LURES } from './luredata.js';
import { NAMES } from './names.js';
import { BGCASES } from './backgrounds.js';
import { GRAY } from './graydata.js'; /* a pattern that ended gray comes back (journey15 note) */
import { DQ_CHAIN } from './dqdata.js'; /* each case's question under the scene's kicker (journey 100) */
if (typeof document !== 'undefined' && !document.getElementById('dqDlgCss')) { const st = document.createElement('style'); st.id = 'dqDlgCss'; st.textContent = '.dlgBar.top .dlgDQ{position:absolute;left:12px;right:12px;bottom:26px;text-align:center;font:italic 400 13px/1.25 "Meridian Text",system-ui;color:#fde68a;opacity:0;transition:opacity .4s .3s;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.dlg.on .dlgBar.top .dlgDQ{opacity:.92}body.phHud .dlgBar.top .dlgDQ{bottom:auto;top:calc(100% + 6px);white-space:normal;font-size:12px;text-shadow:0 1px 3px #000,0 0 8px #000;animation:dqFade 6s forwards}@keyframes dqFade{0%,75%{opacity:.95}100%{opacity:0}}'; document.head.appendChild(st); }
export const CHAINS = SGT.concat(PTC, REGCASE, CIVIL, KIDS, PATTERNS, REQS, LURES, NAMES, BGCASES, GRAY);
export const OTHER = /^(pw_|pwn$|cst_|ovh$|cc_|ev_|elec$|med$|crt_|pch|pl_|sher$|atn$|lure$|season$)/;
export const PAY = { good: 30, mixed: 10, slip: 0 };
const STATION = /^(Patrol HQ|Substation)$/;
const shiftNow = (S) => ((S.stat || {}).shifts || 0);
const look = (l) => ({ kit: { shirt: l.shirt, pants: l.pants, hat: 'none', hatCol: '#f5d000', vest: null, vestText: '', tie: l.tie, plain: !!l.tie, patch: null }, hair: l.hair, skin: l.skin, glasses: !!l.glasses, kid: !!l.kid, s: l.kid ? .72 : undefined }); /* a child is drawn as one (Ruby, kids.js) */
export const hookId = (ch, n) => 'j12_' + ch.id + '_' + n;
export let LIVE = null; /* the running copy, for the tests */
export function installHooks2(H) {
  const S = H.S, now = () => shiftNow(S), R = () => { const r = (S.j12 = S.j12 || { ch: {} }); r.ch = r.ch || {}; r.sg = r.sg || {}; return r; };
  const st = (ch) => { const r = R().ch; return (r[ch.id] = r[ch.id] || { n: 0, c: [] }); };
  const sgt = (ch) => (ch.sgt ? (DCAST[ch.d] || {}).sgt : null);
  const person = (ch, k) => (ch.people[k] ? ch.people[k] : sgt(ch) && sgt(ch).id === k ? sgt(ch) : null);
  const sp = (ch, k) => { const p = ch.people[k]; return p && H.sayAs ? H.sayAs(k, Object.assign({}, p, { look: look(p.look) })) : k; };
  const sub = (ch, L0) => L0.map((l) => [ch.people[l[0]] ? sp(ch, l[0]) : l[0], l[1]]);
  const atOf = (B, W) => (typeof B.at === 'function' ? B.at(W.did) : B.at), lotOf = (B, W) => { const at = atOf(B, W); return (W.lots || []).find((l) => l.door && (at === 'station' ? STATION.test(l.name || '') : l.name === at)); };
  const drop = () => { const C = H.cues && H.cues(); if (C && C.drop) C.list.filter((c) => c.id === 'j12').forEach((c) => C.drop(c)); };
  // another story beat already played this shift (the powers, the county, the paper, the groups...)
  let oT = 0, oV = false; const others = () => { const t = Date.now(); if (t - oT < 250) return oV; oT = t; return (oV = others0()); }; /* asked once per chain per tick (30-odd chains): worked out once a quarter second */
  const others0 = () => { const n = now(), a = (o) => Object.keys(o || {}).some((k) => o[k] && o[k].sh === n); return (S.sher || {}).sh === n || (S.atn || {}).sh === n || (S.pwl || {}).sh === n || (S.porch || {}).sh === n || (S.elec || {}).sh === n || ((S.med || {}).last || {}).sh === n || a((S.pow || {}).sc) || a(S.cst); };
  // the next beat of a chain, if it can play now; a beat whose condition fails ends the chain where it is
  function next(ch) { const r = st(ch); if (r.end) return null; const B = ch.beats[r.n]; if (!B) { r.end = (r.c[r.n - 1] || {}).g || 'good'; return null; } if (ch.need && !ch.need(S)) return null; /* a partner's case waits for that partner in the car */
    if (r.n === 0) { if (!B.start(S) || R().sh === now() || others()) return null; return B; }
    if (B.when && !B.when(r)) { r.end = (r.c[r.n - 1] || {}).g || 'good'; ended(ch); return null; }
    const last = r.c[r.n - 1]; if (B.gap) { if (now() - last.sh < B.gap || R().sh === now() || others()) return null; } return B; }
  const here = (ch, W) => (ch.d == null ? st(ch).d == null || st(ch).d === W.did : ch.d === W.did); /* a chain with no district plays where you are, then stays there */
  const ready = (W) => { if (!W || W.did == null) return null; for (const ch of CHAINS) { if (!here(ch, W)) continue; const B = next(ch); if (B && !B.street) return [ch, B]; } return null; }; /* a street beat (luredata.js) is played by lures.js where it stands */
  function scene(ch, at, place) { const r = st(ch), n = r.n, B = ch.beats[n]; let k = null;
    const opts = B.opts(r), lines = sub(ch, B.set(S, r)).concat([['choice', opts.map((o, j) => ({ t: o[0], keepT: 1, fx: () => { k = j; }, reply: sub(ch, o[2]) })), ({ civil: 'A civil matter', kid: 'A kid\'s drawing', partner: 'Your partner\'s case', regular: 'Someone you know', pattern: 'A pattern in the log', request: 'A request on the board', lure: 'Something on the street', name: 'A name in your notes', bg: 'Where you come from' })[ch.kind] || 'The sergeant', { noIdle: 1, noQuiet: 1 }]]);
    H.dialogue(lines, () => { if (k == null || st(ch).n !== n) return; finish(ch, k); }, { kicker: B.kick, dq: DQ_CHAIN[ch.id], focus: at, ts: { kind: 'talk', place, mood: ch.kind === 'civil' ? 'tense' : ch.kind === 'kid' || ch.kind === 'pattern' || ch.kind === 'lure' || ch.kind === 'name' ? 'mystery' : 'warm', cast: {} } }); }
  function finish(ch, k) { const r = st(ch), n = r.n, B = ch.beats[n], o = B.opts(r)[k], g = o[1], e = o[3] || {}, R0 = R();
    if (r.d == null) { const W = H.W && H.W(); r.d = ch.d != null ? ch.d : W ? W.did : 0; } const d = r.d; r.c[n] = { k, g, sh: now() }; if (e.f) r.c[n].f = e.f; if (!B.hq) r.c[n].p = 1; r.n++; R0.sh = now();
    if (e.trust) { S.trust = S.trust || {}; S.trust[d] = Math.max(0, Math.min(100, (S.trust[d] == null ? 50 : S.trust[d]) + e.trust)); }
    if (e.sg) R0.sg[d] = (R0.sg[d] || 0) + e.sg;
    if (e.hr && ch.hr) try { ch.hr(e.hr); } catch (er) {} /* a regular's heart (regcase.js) */
    if (e.pt && ch.pt) { const M = (S.pmem = S.pmem || {}), m = (M[ch.pt] = M[ch.pt] || { t: 60, log: [] }); m.t = Math.max(0, Math.min(100, (m.t == null ? 60 : m.t) + e.pt)); }
    if (e.note) { const G = globalThis.__pc; try { if (G && G.CASE && G.CASE.note) G.CASE.note(typeof e.note === 'function' ? e.note() : e.note); } catch (er) {} }
    if (e.flag) { S.flags = S.flags || {}; S.flags[e.flag] = 1; }
    if (o[4]) { const c = S.cond = S.cond || {}; c.standing = Math.max(0, (c.standing == null ? 70 : c.standing) - 6); (c.file = c.file || []).push({ id: hookId(ch, n), kind: 'conduct', sev: 1, what: o[4].what, owned: true, ans: 'owned', out: o[4].out, sh: now(), when: Date.now() }); }
    if (H.award && PAY[g]) H.award(PAY[g], ch.kind === 'civil' ? (g === 'good' ? 'a civil matter, handled' : 'a civil matter') : ch.kind === 'kid' ? (g === 'good' ? 'a child\'s witness, heard' : 'a child\'s drawing') : ch.kind === 'partner' ? (g === 'good' ? 'your partner\'s case' : 'a partner\'s favor') : ch.kind === 'regular' ? (g === 'good' ? 'someone you know, helped' : 'someone you know') : ch.kind === 'pattern' ? (g === 'good' ? 'a pattern, read right' : 'a pattern in the log') : ch.kind === 'request' ? (g === 'good' ? 'a request, done right' : 'a request on the board') : ch.kind === 'lure' ? (g === 'good' ? 'you stopped, and it mattered' : 'something on the street') : ch.kind === 'name' ? (g === 'good' ? 'a name in your notes, followed' : 'a name in your notes') : ch.kind === 'bg' ? (g === 'good' ? 'where you come from, honored' : 'where you come from') : (g === 'good' ? 'the sergeant\'s case' : 'the sergeant'));
    if (H.stat) { H.stat(({ civil: 'civilBeat', kid: 'kidBeat', partner: 'ptCaseBeat', regular: 'regCaseBeat', pattern: 'patternBeat', request: 'requestBeat', lure: 'lureBeat', name: 'nameBeat', bg: 'bgBeat' })[ch.kind] || 'sgtBeat'); if (ch.kind === 'civil' && n === 0 && g === 'good') H.stat('civilNo'); }
    if (H.buzz) H.buzz(g === 'good' ? 'ok' : g === 'slip' ? 'bad' : 'touch');
    if (B.hq) { const hk = H.arcs && H.arcs.hooks, q = hk && hk.open ? hk.open(hookId(ch, n), { k, g }) : null; if (q && H.beat) H.beat(() => H.jot('❓ ' + q), { after: 6, key: 'j12q' }); }
    if (n === ch.beats.length - 1) { r.end = g; ended(ch); }
    drop(); if (H.saveS) H.saveS(); }
  // where a chain ends: a line for what it changed, the Gazette for a good end, and the sergeant's word at roll call
  function ended(ch) { const r = st(ch); if (r.said) return; r.said = 1; const lastB = ch.beats[r.n - 1] || {}, g = r.end, t = lastB.end && (lastB.end[g] || lastB.end[g === 'slip' ? 'mixed' : g]); /* the beat that played last: a chain settled at its first beat has nothing more to say */
    if (t && H.beat) H.beat(() => { if (g === 'good' && helperOf(ch, t, lastB)) return; H.jot('🧩 ' + t); }, { after: 12, key: 'j12e' }); /* a good ending walks up to you (satisfaction 98); the others stay a note */
    const gz = lastB.end ? ch.gz || lastB.gz : null; if (gz && g === 'good') { const G = (S.gzB = S.gzB || []); if (!G.some((x) => x[0] === gz[0])) { G.push(gz.slice()); while (G.length > 3) G.shift(); } }
    rollLine(ch); if (H.saveS) H.saveS(); }
  // the person a good ending was for comes to tell you themselves (shown.js helper): the one the ending names, else the
  // one you last met in the case, in the same look its scenes gave them (sayAs and the street sprite share it)
  function helperOf(ch, t, B) { if (!SW || !SW.helper || !ch.people) return false; const ks = Object.keys(ch.people), fn = (k) => String(ch.people[k].name || '').replace(/^(Mr|Mrs|Ms|Dr|Sgt|Officer)\.?\s+/, '').split(' ')[0];
    const k = ks.find((q) => fn(q) && new RegExp('\\b' + fn(q) + '\\b').test(t)) || ((B.who || []).find((q) => ch.people[q]) || null); if (!k || !ch.people[k].look) return false; const p = ch.people[k], lk = look(p.look), id = sp(ch, k);
    return SW.helper({ who: p.name, sid: id, lk, place: B.at || '', told: () => H.jot('🧩 ' + t), paid: () => { if (H.stat) H.stat('caseHelper'); } }); }
  globalThis.__pcJ12h = helperOf; /* tests (thelper) */
  function rollLine(ch) { const r = st(ch), s = sgt(ch); if (!s || !ch.rc || !r.end || !Array.isArray(s.rollcall)) return; const t = ch.rc(r); if (s.rollcall.indexOf(t) < 0) s.rollcall.push(t); }
  try { applyWhy(); } catch (e) {} /* every side case says why it's yours (hookwhy.js, journey 64-65) */
  let SD = null; import('./seeds.js').then((M) => { SD = M.installSeeds(H); }).catch(() => {}); /* each case is mentioned twice before it opens (seeds.js, journey 76) */
  let LU = null, NM = null; const api = { next, st, scene, OTHER }; import('./lures.js').then((M) => { LU = M.installLures(H, api); }).catch(() => {}); import('./names.js').then((M) => { NM = M.installNames(H, api); }).catch(() => {}); let SW = null; import('./shown.js').then((M) => { SW = M.installShown(H); }).catch(() => {}); import('./shown2.js').then((M) => M.installShown2(H)).catch(() => {}); /* dispatch's voice follows your record (shown2.js, satisfaction 94) */ /* told payoffs drawn in the street (satisfaction 51, 55) */ let SF = null; import('./seasonface.js').then((M) => { SF = M.installSeasonFace(H, api); }).catch(() => {}); /* season people in person (journey 95) */ /* lures seen from the road, names in your notes (journey 72, 78, 89) */
  CHAINS.forEach((ch) => { if (st(ch).end) rollLine(ch); }); /* a save that finished a sergeant's case: roll call says so again */
  SEATS.push((I, lot) => { const W = H.W && H.W(), x = ready(W); if (!x || !lot) return null; const [ch, B] = x; if (lotOf(B, W) !== lot) return null;
    return B.who.map((k, i) => { const p = person(ch, k); return p ? { id: 'j12_' + k, name: p.name, icon: p.icon, look: p.look, at: [[6 + i * 2, 5], [7 + i * 2, 6]], act() { if (ready(H.W && H.W()) && ready(H.W && H.W())[1] === B) scene(ch, [this.x, this.y], lot.name); } } : null; }).filter(Boolean); });
  let shown = null;
  function tick() { const W = H.W && H.W(), n = now(); let ch0 = false;
    if (SD) SD.tick(); if (LU) LU.tick(); if (NM) NM.tick(); if (SF) SF.tick(); if (SW) SW.tick();
    if (S.bg == null && !S.bgAsk && n >= 3 && !(typeof location !== 'undefined' && /[?&]calm\b/.test(location.search)) && H.beat && H.dialogue && W && !W.inside && (!H.idle || H.idle()) && (!H.quiet || H.quiet())) { S.bgAsk = n; H.beat(() => { if (S.bg != null) return; import('./backgrounds.js').then((M) => H.dialogue(M.askLines(H), null, { kicker: 'BEFORE THE BADGE', ts: { kind: 'talk', place: 'the patrol car', mood: 'warm', cast: {} } })).catch(() => {}); }, { after: 40, key: 'bgAsk' }); } /* an older save is asked once, in the car (backgrounds.js) */
    CHAINS.forEach((ch) => { const r = st(ch); r.c.forEach((c, i) => { if (!c || c.p || n <= c.sh) return; c.p = 1; ch0 = true; const hk = H.arcs && H.arcs.hooks, out = hk && hk.event ? hk.event('j12:' + ch.id + ':' + i) : []; (out || []).forEach((a) => { if (H.beat) H.beat(() => H.jot('🧩 ' + a), { after: 10, key: 'j12a' }); }); }); });
    const C = H.cues && H.cues(); if (!W || W.did == null || W.inside || !C) { if (ch0 && H.saveS) H.saveS(); return; }
    const x = ready(W), mine = C.list.find((c) => c.id === 'j12');
    if (mine && (!x || mine.tag !== (lotOf(x[1], W) || {}).name)) { drop(); shown = null; }
    if (x && !C.list.some((c) => c.id === 'j12') && !C.list.some((c) => OTHER.test(String(c.id)))) { const [ch, B] = x, l = lotOf(B, W), G = globalThis.__pc;
      if (l && !(G && G.shopShut && G.shopShut(l) != null)) { const r = st(ch); shown = ch.id;
        if (B.radio && r.ann !== r.n) { r.ann = r.n; ch0 = true; const t = B.radio(r); if (t && H.beat && H.radio) H.beat(() => H.radio(H.disp ? H.disp().label : 'Dispatch', (S.cs || 'Unit') + ', ' + t), { after: 4, key: 'j12r' }); }
        C.add({ id: 'j12', x: l.door[0] + .5, y: l.door[1] + 1.4, icon: B.icon, label: B.cue, tag: l.name, w: 1, ttl: 1e9, seenR: 7, kind: 'look', remember: false, act: () => { if (G && G.enterBuilding) G.enterBuilding(l); } }); } }
    if (ch0 && H.saveS) H.saveS(); }
  return (LIVE = { tick, scene, finish, ready, st, state: R, next, seeds: () => SD, lures: () => LU, names: () => NM, sface: () => SF });
}

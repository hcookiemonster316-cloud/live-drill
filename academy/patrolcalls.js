import { FAMILIES, GUN_TOPIC } from './patrolfam.js';
import { MB, gunFound } from './mechb.js';
import { dayOneW } from './variety.js'; // a new cadet's first calls (day one)
// The everyday patrol calls as scenes, how dispatch mixes them with the firearms calls, and how they're staged on the
// street (owner, 2026-12-21: "the firearm related calls are fine but I'd also like to get other types of calls with
// variety"). Since the switch to the Firearms chapter almost every call was a gun call; now dispatch sends gun calls
// about a quarter of the time and fills the rest with the eighteen families in patrolfam.js, rotated so the same kind
// rarely comes twice in a row and every kind comes around.
// Scenes: each family runs the same beats as the scenes in callplay.js (the kit is the same one): you arrive, dispatch
// gives the call (and, on a call where someone saw something, a description), they talk first, your first answer, what
// you see for yourself, a witness statement or a small deduction where the call has one (witness.js), the turn, the
// choice that settles it (the firearms fact, when the truth has a gun in it), what it turns out to be, how you end it,
// and their last word.
// Loop: take a call -> choose how to handle it -> the city remembers. Reads the dispatcher's lesson list and the call
// history; feeds callplay.js (SCENES), dispatch (game.js dispatchCall) and the street staging (incident.js STAGE).
// Cheap: data and a few array filters per call.
const rnd = (a) => a[Math.floor(Math.random() * a.length)];
const byT = (x, T) => (x && !Array.isArray(x) && typeof x === 'object' && !x.t ? (x[T.id] !== undefined ? x[T.id] : x.any) : x);
// a family as a callplay scene
function famScene(F) {
  const roles = Object.keys(F.who);
  const callTruths = {}; F.calls.forEach((c) => { if (c[4]) callTruths[c[0]] = c[4]; });
  return { id: F.id, fam: 1, callTruths, inc: F.inc || null, match: F.match, topic: /$^/, who: F.who, truths: F.truths, v: F.v,
    run(K) { const { c, T, P } = K, ROLE = { C: P[roles[0]], O: P[roles[1]] || P[roles[0]] }, W = c.where || 'the address';
      const Wat = (m, off, all) => (off === 0 || /[.!?]\s+$|^\W*$/.test(all.slice(0, off)) ? W.charAt(0).toUpperCase() + W.slice(1) : W); /* "block 1000 Main St." opens a sentence with a capital */ let n = 0; const who = (w) => (ROLE[w] ? ROLE[w].id : w), txt = (x) => { const v = byT(x, T); return Array.isArray(v) ? K.pick('f' + (n++), v.map((t) => String(t).replace(/\{W\}/g, Wat))) : String(v == null ? '' : v).replace(/\{W\}/g, Wat); };
      const lines = (ls) => (ls || []).map((l) => (l.length > 2 ? [who(l[0]), txt(l[1]), l[2]] : [who(l[0]), txt(l[1])])).filter((l) => l[1].trim()); /* never a speaker with nothing to say */
      const opts = (os) => os.map((o) => Object.assign({}, o, { t: txt(o.t), reply: lines(o.reply) }));
      K.narr(byT(F.arrive, T).map((t) => t.replace(/\{W\}/g, Wat)));
      K.dsp();
      { const op = (F.open[T.id] || F.open), m = byT(op[K.st.mood] || op.calm, T); K.say(ROLE.C, { any: m }, { learn: 'name', topic: F.id }); }
      const ask = T.ask || F.ask; K.choice(ask.prompt, opts(ask.opts), 'ask');
      if (T.tell) K.narr(T.tell.map((t) => t.replace(/\{W\}/g, Wat)), { learn: 'tell' });
      // a witness statement (or a small deduction) where someone saw somebody do something
      if (F.inc && T.seen && c.wplan === 'stmt' && K.stmt) K.stmt(ROLE.C, { v: F.v, lie: c.wlie && T.stmtLie ? Object.assign({}, T.stmtLie, { ok: lines(T.stmtLie.ok) }) : null });
      else if (F.inc && T.seen && c.wplan === 'ded' && K.ded) K.ded();
      if (T.say) K.say(T.sayBy ? ROLE[T.sayBy] : ROLE.C, { any: T.say }, { topic: F.id });
      if (T.think) K.think(T.think);
      const alt = { prompt: T.alt.prompt, opts: opts(T.alt.opts) };
      const ci0 = K.lines.length; K.climax(T.gun ? { before: lines(T.before), right: lines(T.right), wrong: lines(T.wrong), alt } : { before: lines(T.before), alt, debriefOnly: 1 });
      if (MB.skill) { const at = K.lines.findIndex((l, i) => i >= ci0 && l && l[0] === 'choice'); const sk = at >= 0 && MB.skill(c, F.id, K.lines[at]); if (sk) K.lines.splice(at, 1, ...sk); } /* a friend's skill, once a week (mechanics item 130) */
      if (gunFound(T) && MB.gun) K.lines.push(['wait', (res, resume) => (K.st.climaxOk ? MB.gun(c, T, resume) : resume())]); /* a found gun, made safe by hand (mechanics item 74) */
      K.reveal({ [T.id]: lines(T.reveal) });
      K.choice(T.end.prompt, opts(T.end.opts), 'resolve');
      if (MB.card) MB.card(c, F.id, who, () => K.st.climaxOk).forEach((l) => K.lines.push(l)); /* a resource card for what comes next (mechanics item 111) */
      K.close(T.closer ? ROLE[T.closer] : ROLE.C, { [T.id]: T.close });
    } };
}
export const PATROL_SCENES = FAMILIES.map(famScene);
// the topic a gun truth's question has to share (callplay.js build reads T.topic before sc.topic)
FAMILIES.forEach((F) => F.truths.forEach((T) => { if (T.gun) T.topic = GUN_TOPIC; }));
// every dispatch entry, tagged with its family
export const PATROL_CALLS = [].concat(...FAMILIES.map((F) => F.calls.map((c) => Object.assign(c.slice(0, 4), { fam: F.id }))));
// the families a trusting district calls you for, and the ones a neglected one does (item 173)
export const HELP = new Set(['found', 'lostkid', 'elder', 'medical', 'animal', 'fraud', 'juvenile']), TROUBLE = new Set(['domestic', 'shoplift', 'vandal', 'trespass', 'neighbors', 'party', 'intox', 'suspect', 'hitrun', 'alarm']);
const GUNFAM = new Set(FAMILIES.filter((F) => F.truths.some((T) => T.gun)).map((F) => F.id));

// ---------------------------------------------------------------- dispatch: the mix
// gun: the dispatcher's firearms list for the lesson; the share of gun calls is held near a quarter, measured over the
// calls actually sent (so the other paths, patrol jobs and de-escalations, count too)
export function installCallMix(H) {
  const S = H.S, M = () => (S.cmix = S.cmix && typeof S.cmix === 'object' ? S.cmix : { n: 0, g: 0, last: [] });
  const TARGET = .25;
  // sent(c): every call dispatch sends, whatever path it came from, so the share is of real calls
  function sent(c, gun) { const m = M(); m.n++; if (gun) m.g++; if (m.n > 60) { m.n = Math.round(m.n / 2); m.g = Math.round(m.g / 2); } const f = c && (c.fam || (c.ops ? 'op:' + c.ops : '') || (c.deesc ? 'de:' + c.deesc : '') || c.title); if (f) { m.last.push(String(f)); while (m.last.length > 6) m.last.shift(); } }
  const gunShare = () => { const m = M(); return m.n ? m.g / m.n : 0; };
  // a patrol call: the family heard longest ago (never one of the last six), and within it a call that fits the hour
  function patrol(prio1) { const m = M(), h = H.hour ? H.hour() : 12, night = h >= 20 || h < 6, nC = S.calls || 0, d1 = (c) => nC >= 6 || dayOneW(c, nC) > 0; /* day one: nothing heavy, priority 3 first */
    let pool = PATROL_CALLS.filter((c) => (!prio1 || c[1] === 1) && d1(c) && m.last.indexOf(c.fam) < 0 && fitsHour(c, night) && fitsPlace(c));
    if (!pool.length) pool = PATROL_CALLS.filter((c) => (!prio1 || c[1] === 1) && d1(c) && fitsHour(c, night) && fitsPlace(c)); if (!pool.length) return null;
    const seen = S.cmixSeen = S.cmixSeen || {}, age = (f) => (seen[f] == null ? -1e9 : seen[f]), oldest = Math.min(...pool.map((c) => age(c.fam)));
    let cand = pool.filter((c) => age(c.fam) <= oldest + 3); { const tone = cityTone(), want = tone > 0 ? HELP : TROUBLE, tp = pool.filter((c) => want.has(c.fam)); if (tone && tp.length && Math.random() < Math.abs(tone) * .5) cand = tp.filter((c) => age(c.fam) <= oldest + 6).length ? tp.filter((c) => age(c.fam) <= oldest + 6) : tp; } /* the city you made sets the mix (mechanics item 173) */ { const qt = MB.quiet ? MB.quiet() : null, kp = qt && cand.filter((c) => qt.indexOf(c.fam) < 0); if (kp && kp.length && kp.length < cand.length && Math.random() < .85) cand = kp; } /* a solved problem stays solved (mechanics item 171, sara.js) */ { const fed = H.fed ? H.fed() : null, ff = fed && pool.filter((c) => fed.indexOf(c.fam) >= 0); if (ff && ff.length && Math.random() < .35) cand = ff; } /* a front that got where it was going sends more of what fed it (fronts.js) */ { const cl = MB.ccLean ? MB.ccLean(pool) : null; if (cl && cl.length && Math.random() < .6) cand = cl; } /* your call for the shift is the call card: kinds you haven't cleared come first (item 62) */ const c = rnd(cand.length ? cand : pool); seen[c.fam] = (S.cmixN = (S.cmixN || 0) + 1); return c.slice ? Object.assign(c.slice(), { fam: c.fam }) : c; }
  // the call needs a place of its kind in this district (a kiosk theft at the mall, never on a residential block)
  const fitsPlace = (c) => { const k = c[2]; if (k === 'any') return true; if (k === 'parking') return !H.parking || H.parking() > 0; const ks = H.kinds ? H.kinds() : null; return !ks || ks.indexOf(k) >= 0; };
  const cityTone = () => (MB.tone ? MB.tone() : 0); /* mechb.js: block trust and prevention work */
  const fitsHour = (c, night) => !(night && /skateboarding|ice cream|at the park/i.test(c[0])) && !(!night && /past midnight/i.test(c[0]));
  // the base pick: a gun call from the lesson's list while the share is under target (and by chance a little over it),
  // otherwise an everyday call
  function pick(list, pickGun) { const share = gunShare(), want = share < TARGET ? .55 : share < TARGET + .08 ? .18 : .04;
    if (Math.random() < want) return pickGun(list); return patrol(false) || pickGun(list); }
  // a priority-one call the storyteller asked for: half the time an everyday emergency
  function hot(gunP1) { if (gunP1 && gunShare() < TARGET && Math.random() < .5) return gunP1; const c = patrol(true); return c || gunP1; }
  const recent = (f) => M().last.slice(-3).indexOf(f) >= 0;
  return { pick, hot, sent, gunShare, recent, fitsPlace, patrol, cityTone, isGun: (c) => !!(c && H.isGun && H.isGun(c)), GUNFAM, FAMILIES };
}

// the minimap and card icon for each family (incident.js family(): the game's own icon set)
export const PATROL_ICON = { domestic: 'speech', shoplift: 'store', alarm: 'house', suspect: 'eyes', lostkid: 'eyes', elder: 'house', trespass: 'eyes', neighbors: 'speech', vandal: 'barrier', intox: 'speech', medical: 'siren', animal: 'eyes', found: 'store', juvenile: 'speech', fraud: 'house', party: 'speaker', abandoned: 'cruiser', hitrun: 'cruiser' };
// ---------------------------------------------------------------- the street: who stands there when you pull up
// (registered with incident.js family(), staged through its own kit: X.add, X.cast, X.walk, X.ped, X.car, X.road, X.fxAt, X.at, X.near0).
// A suspect who saw somebody do something is dressed from the witness sheet, so the hoodie on the street is the hoodie
// in the statement.
export function patrolStagings(WIT) {
  const DIRV = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  const sus = (X, at) => { const p = WIT ? WIT.profile(X.c) : null, o = p ? { top: p.look, shirt: p.hex } : { top: 'hoodie' }; if (p && p.sex === 't') o.s = .9; return X.ped(o); };
  const runOff = (X, a, far) => { if (!a) return; a.anim = 'run'; a.sp = 3.2; a.go = [a.x + (far || 8), a.y + 5]; a.leave = 1; X.changed = 'left'; };
  const T0 = (X) => X.c.cpPre && X.c.cpPre.truth;
  return {
    domestic(X) { const a = X.add(X.cast('other'), X.walk(0, 0), 'arms', { tgt: [X.ax + .5, X.ay - .5] }), n = X.add(X.cast('caller'), X.walk(4, 1), 'phone', { tgt: a }); X.at(20, () => { if (a) a.anim = 'hand'; X.lvl = 1; }); if (T0(X) === 'kid') X.fxAt('door', [X.ax + .5, X.ay - .4]); void n; },
    shoplift(X) { const ck = X.add(X.cast('caller'), X.walk(0, 0), 'point'), r = X.add(sus(X), X.walk(2, 1), 'run', { sp: 3.2, leave: 1 }); if (r) { r.go = [r.x + 8, r.y + 5]; if (ck) ck.tgt = r; } X.changed = 'left'; },
    alarm(X) { X.fxAt('blind', [X.ax + .5, X.ay - .6]); const nb = X.add(X.cast('caller'), X.walk(3, 1), 'watch', { tgt: [X.ax + .5, X.ay - .5] }); if (T0(X) === 'pistol') { X.fxAt('glass', [X.ax + .3, X.ay + .1]); const r = X.add(sus(X), X.walk(-1, -1), 'run', { sp: 3.4 }); X.at(3, () => runOff(X, r, -8)); } X.near0(10, () => { if (nb) nb.anim = 'wave'; }); },
    suspect(X) { const rd = X.road(); if (rd) X.car([rd.x, rd.y], rd.axis, { color: '#6b7280' }); const cl = X.add(X.cast('caller'), X.walk(-3, 2), 'watch', { tgt: rd ? [rd.x, rd.y] : [X.ax, X.ay] }); if (T0(X) === 'case' && rd) { const p = X.add(sus(X), [rd.x + DIRV[rd.axis][1] * .7, rd.y + DIRV[rd.axis][0] * .7], 'doors'); void p; } void cl; },
    lostkid(X) { const pa = X.add(X.cast('caller'), X.walk(0, 0), 'phonepace'); for (let k = 0; k < 2; k++) X.add(X.ped(), X.walk(3 + k, 2), 'watch', { tgt: pa }); X.at(25, () => { X.add(X.ped(), X.walk(-3, 2), 'point', { tgt: pa }); X.changed = 'crowd'; }); },
    elder(X) { X.add(X.cast('caller'), X.walk(0, 0), 'phonepace'); X.fxAt('door', [X.ax + .5, X.ay - .4]); X.add(X.ped({ old: true }), X.walk(4, 1), 'watch', { tgt: [X.ax + .5, X.ay] }); },
    trespass(X) { X.add(X.cast('caller'), X.walk(0, 0), 'arms', { tgt: [X.ax + 2, X.ay - 2] }); const t = T0(X); if (t === 'teens') { X.add(X.ped({ kid: true, shirt: '#2563eb' }), X.walk(3, -2), 'play'); X.add(X.ped({ kid: true, shirt: '#ef4444' }), X.walk(4, -2), 'play'); } else X.fxAt('door', [X.ax + .5, X.ay - .4]); },
    neighbors(X) { const a = X.add(X.cast('caller'), X.walk(0, 0), 'argue', { shout: 'argue' }), b = X.add(X.cast('other'), X.walk(1, 0), 'argue', { shout: 'argue' }); if (a) a.tgt = b; if (b) b.tgt = a; X.add(X.ped(), X.walk(4, 2), 'watch', { tgt: a }); X.at(30, () => { X.lvl = 2; }); },
    vandal(X) { const o = X.add(X.cast('caller'), X.walk(0, 0), 'phone'); X.fxAt(/graffiti|paint/i.test(X.c.title) ? 'paint' : 'glass', [X.ax + .4, X.ay - .2]); if (o) o.tgt = [X.ax + .4, X.ay - .2]; },
    intox(X) { const p = X.add(X.cast('other'), X.walk(0, 0), 'sit'), c = X.add(X.cast('caller'), X.walk(3, 1), 'phone', { tgt: p }); void c; },
    medical(X) { const p = X.add(X.cast('other'), X.walk(0, 0), 'sit'), c = X.add(X.cast('caller'), X.walk(1, 0), 'crouch', { tgt: p }); for (let k = 0; k < 3; k++) X.add(X.ped(), X.walk(2 + k, 2), 'watch', { tgt: p }); void c; },
    animal(X) { const c = X.add(X.cast('caller'), X.walk(0, 0), 'point'); if (T0(X) === 'hotcar') { const rd = X.road(); if (rd) X.car([rd.x, rd.y], rd.axis); } if (c) c.tgt = [X.ax + 2, X.ay]; },
    found(X) { const c = X.add(X.cast('caller'), X.walk(0, 0), 'watch', { tgt: [X.ax + 1, X.ay] }); X.fxAt('bag', [X.ax + 1.1, X.ay + .2]); void c; },
    juvenile(X) { const t = T0(X); for (let k = 0; k < 4; k++) X.add(X.ped({ kid: true, shirt: ['#2563eb', '#ef4444', '#15803d', '#1f2937'][k] }), X.walk(k % 2, Math.floor(k / 2)), k === 3 && t === 'home' ? 'sit' : 'play'); X.add(X.cast('caller'), X.walk(-4, 1), 'arms', { tgt: [X.ax, X.ay] }); },
    fraud(X) { X.add(X.cast('caller'), X.walk(0, 0), 'phone'); },
    party(X) { X.fxAt('notes', [X.ax + .4, X.ay - 1.2]); for (let k = 0; k < 5; k++) X.add(X.ped({ kid: T0(X) === 'minors' }), X.walk(k % 3, 1 + Math.floor(k / 3)), 'watch', { tgt: [X.ax + .5, X.ay - .5] }); X.add(X.cast('caller'), X.walk(-4, 2), 'arms', { tgt: [X.ax, X.ay] }); X.at(25, () => { X.lvl = 1; }); },
    abandoned(X) { const rd = X.road() || { x: X.ax + .5, y: X.ay + .5, axis: 0 }; X.car([rd.x, rd.y], rd.axis, { color: '#7a2e2e' }); X.add(X.cast('caller'), X.walk(1, 1), 'watch', { tgt: [rd.x, rd.y] }); },
    hitrun(X) { const rd = X.road() || { x: X.ax + .5, y: X.ay + .5, axis: 0 }; X.car([rd.x, rd.y], rd.axis, { crumple: 1 }); X.fxAt('glass', [rd.x + .2, rd.y + .2]); X.add(X.cast('caller'), X.walk(0, 0), 'phone', { tgt: [rd.x, rd.y] }); }
  };
}

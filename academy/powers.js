// The powers of Port Meridian (journey recs 36, 37, 40, 46, 47, 48, 52, 55, 61). Beside the crews (factions.js) and the
// community groups (groups.js), four powers inside the system each want something from a cadet, each has a face, a
// symbol and a place, and each keeps a secret you earn:
//   Internal Affairs (Lt. Adele Croft, at the station): files that close clean. Not a punishment screen: a power with
//     a want, that asks a cadet with a clean file (or one who owned a wrong) to say what they saw.
//   the union and the brass (Officer Dale Kerrigan and Deputy Chief Imani Hollis, at the station): the overtime budget
//     is cut for the riverfront festival; the union wants a fair rotation and the brass wants the detail covered. One
//     scene, both in the room, pulling against each other.
//   the press (Della Marsh of the Ledger, at the district's diner): the story, on the record. She is writing about the
//     pursuit rule and wants a cadet's words.
//   the defense bar (Attorney Rafael Soto, at the Public Defender's office on Justice Row): reports that hold up. He
//     remembers yours (how many came back clean, what you said at the block party, whether you let him into the bar's
//     lunch) and asks if you'll stand by one.
// Each scene has four answers of its own: more than one an officer can stand behind, and one plausible slip that goes
// in your file (warning a cadet IA is asking, a sick-out, gossip to a reporter, shading a report for the prosecutor).
// The powers pull against each other: what pleases IA can cost you with the union, and the union and the brass never
// both win. A good answer earns the power's secret (a page on the timeline), and every scene leaves a hook (cliff.js
// pw_*) that the power's face answers the next shift. The case file shows THE POWERS: each one's want and where you
// stand.
// Loop: take a call -> the city remembers -> your career grows. Reads the conduct file (S.cond), your report record
// (S.stat), the Gazette (S.gzB), the block party (S.eve, evenings.js) and the bar's courting (S.crt, courts.js); feeds
// the powers' standing (S.pow), the file and standing, RP, the timeline (story.js LORE), the hooks and the case file.
// Lazy: truths.js loads it; its check rides the truths' one-second tick and adds at most one cue a shift.
// Save key: S.pow (not used anywhere else); S.pow.sc[id].c is the call a scene was about.
import { SEATS } from './rooms.js';
import { LORE } from './story.js';
import { face } from './courts.js';
import { weekTurn, boardLine, epiRows, NOTE, noteLines, WEEK } from './powerturn.js';

const STATION = /^(Patrol HQ|Substation)$/;
const L = (sex, shirt, pants, hair, skin, x) => Object.assign({ sex, shirt, pants, hair, skin }, x || {});
export const FACE = {
  iacroft: { name: 'Lt. Adele Croft', icon: '📋', role: 'Internal Affairs', look: L('f', '#e5e7eb', '#1f2937', '#4b5563', '#c68e63', { tie: '#1e3a8a' }) },
  kerrigan: { name: 'Officer Dale Kerrigan', icon: '🛡', role: 'Police union, the delegate', look: L('m', '#22355e', '#1b2a4a', '#9ca3af', '#e0b48f') },
  hollis: { name: 'Deputy Chief Imani Hollis', icon: '⭐', role: 'Command staff', look: L('f', '#1e293b', '#0f172a', '#111827', '#8d5524', { tie: '#b45309' }) },
  marsh: { name: 'Della Marsh', icon: '📰', role: 'Reporter, the Port Meridian Ledger', look: L('f', '#7f1d1d', '#1f2937', '#9ca3af', '#8d5524', { glasses: true }) },
  soto: { name: 'Attorney Rafael Soto', icon: '⚖', role: 'The public defender\'s office', look: L('m', '#e5e7eb', '#1f2937', '#111827', '#a26a42', { tie: '#7f1d1d' }) } };
const stat = (S, k) => ((S.stat || {})[k] || 0);
// IA and the defense bar ask about a call you really worked (journey 37 and 46, below-bar note): the newest closed call
// in your call log (S.clog rows [time, shift, title, where, checks, way, grade, arrest], casefile.js) from an earlier
// shift, at a place, with people on it; the defense bar's must have ended in an arrest. The scene keeps the one it used.
const NOPPL = /academy|range|drill|training|\bsim\b|roll call|motor pool|tree down|flood|lights out|power line|debris|pothole|abandoned|your (car|unit|cruiser)/i, ARREST = /arrest|warrant/i;
const NAMES = ['Devon Pryor', 'Tyler Quarles', 'Corey Banfield', 'Evan Stroud', 'Nate Corriveau', 'Jalen Ostrow', 'Malik Treadway', 'Shane Lusk'];
export function realCall(S, id) { const now = (S.mem || {}).shift || 0, L = (S.clog || []).filter((r) => r && r[3] && r[1] < now && !NOPPL.test(r[2] || '') && (id !== 'def' || r[7] === 1 || ARREST.test(r[2] || ''))), r = L[L.length - 1]; if (!r) return null;
  return { t: String(r[2]).slice(0, 60), w: String(r[3]).slice(0, 40), sh: r[1] || 0, off: /lot|street|road|park|corner|bridge|lane|avenue|plaza|pier/i.test(r[3]) ? 'off the curb' : 'down the front steps', nm: NAMES[Math.abs(Math.floor(+r[0] || 0)) % NAMES.length] }; }
// an answer from before this change was about Birch Lane and Devon Pryor: it stays that way
export const OLDCALL = { t: 'Disturbance on a porch', w: 'Birch Lane', sh: 0, off: 'off his porch', nm: 'Devon Pryor' };
// each power: who, what it wants, its symbol, where it meets you, when, the scene, four answers ([text, grade, reply,
// standing changes, a file entry for the slip]), how the face closes it, and the secret a good answer earns
export const POWERS = {
  ia: { name: 'Internal Affairs', want: 'files that close clean', symbol: 'a gray folder with a red tab', who: ['iacroft'], at: 'station', need: (S) => stat(S, 'shifts') >= 8 && !!realCall(S, 'ia'),
    open: (S) => [['iacroft', ((S.cond || {}).file || []).some((x) => x && x.sev > 0) ? 'You\'ve sat in my chair once, and you told me the truth. That\'s why I\'m asking you.' : 'Your file is clean. That\'s why I\'m asking you, and not someone else.']],
    set: (S, c) => [['iacroft', 'A complaint on Cadet Lowry. CAD: "' + c.t + '," ' + c.w + ', shift ' + (c.sh + 1) + '. Lowry came in as your second unit.'], ['iacroft', 'A man who was there says Lowry pushed him ' + c.off + '. Lowry\'s report says he slipped. You were standing right there. What did you see?'], ['@think', 'You remember ' + c.w + '. Lowry\'s hand on the man\'s shoulder while you talked, then the man on the ground. You didn\'t see a push. You didn\'t see a slip either.']],
    opts: [['Tell her exactly what I saw, and sign it.', 'good', [['iacroft', 'A hand on a shoulder, then the steps. Not a push, not a slip. (she writes) That\'s the most useful thing I\'ve heard all week.']], { ia: 6, union: -2 }],
      ['Say I\'ll write it up through my sergeant.', 'good', [['iacroft', 'Through the chain. Slower, and it\'ll hold. I\'ll have the form sent down.']], { ia: 4 }],
      ['Say I\'d rather not be the one who tells.', 'mixed', [['iacroft', 'Nobody would rather. That isn\'t one of the choices, cadet. (she closes the folder) I\'ll ask again, with a subpoena.']], { ia: -4, union: 3 }],
      ['Warn Lowry tonight that IA is asking.', 'slip', [['@think', 'You texted him before you were out of the building. Croft reads phone records for a living.']], { ia: -8, union: 2 }, { what: 'Warned a cadet that Internal Affairs was asking about his call.', out: 'Interfered with an investigation, reprimanded.' }]],
    close: { good: 'Lowry gets a fair look because of what you said. That cuts both ways. Thank you.', mixed: 'People think IA is the enemy. The enemy is a story nobody checks.', slip: 'I\'ll be seeing you again, cadet. Not about Lowry.' },
    secret: { id: 'pw_ia', title: 'Croft\'s Second Drawer', text: 'Lt. Adele Croft keeps a second drawer for complaints that were never filed, because the officer walked into her office and told her first. It is fuller than the first.' } },
  ub: { name: 'The union and the brass', want: 'a fair rotation, and the detail covered', symbol: 'the overtime board by the roll call room', who: ['kerrigan', 'hollis'], at: 'station', need: (S) => stat(S, 'shifts') >= 10,
    open: () => [['kerrigan', 'Cadet. Overtime\'s cut for the riverfront festival. Comp time only, and it goes to whoever the chief likes. We\'re asking everybody to sign.'], ['hollis', 'And I\'m asking everybody to remember the city cut my budget, and the festival still needs officers on the river.']],
    set: [['narr', 'The petition is on a clipboard by the coffee. Somebody has written FLU SEASON on the whiteboard and underlined it twice.'], ['@think', 'Both of them are right about something. Neither of them is asking you to decide the budget.']],
    opts: [['Sign the petition. It asks for a fair rotation.', 'good', [['kerrigan', 'Fair rotation. That\'s all it is. (Chief Hollis watches you sign it and says nothing)']], { union: 6, brass: -3 }],
      ['Work the detail, and log every hour as worked.', 'good', [['hollis', 'Every hour, exactly. When I ask for the money back next year, those hours are my argument.']], { brass: 6, union: -3 }],
      ['Ask the chief to post the rotation for all.', 'good', [['hollis', 'Posted. Monday. If it\'s fair, it can stand being read.'], ['kerrigan', 'Huh. That\'s half of what we asked for.']], { union: 3, brass: 3 }],
      ['Call in sick on festival day, with the rest.', 'slip', [['@think', 'A sick-out is a job action. Nobody on the river that day is sick, and everybody at the festival knows it.']], { union: 1, brass: -8 }, { what: 'Called in sick for the festival detail as a job action.', out: 'Sick-out, written reprimand.' }]],
    close: { good: 'Next year it\'s the same fight. You picked a side you can explain. That\'s rarer than you think.', slip: 'The river had four officers on festival day. Four. Somebody counted, and it was me.' },
    secret: (k) => k === 1 ? { id: 'pw_brass', title: 'The Memo Every March', text: 'Every March since she made deputy chief, Imani Hollis has asked the city for the festival overtime back. Four years running the answer has been no, and she has kept every copy.' } : { id: 'pw_union', title: 'Kerrigan\'s First Sick-Out', text: 'In 1998, Dale Kerrigan\'s first year, the union called a sick-out over overtime. He came in anyway, worked the shift alone, and has never told the hall.' } },
  press: { name: 'The press', want: 'the story, on the record', symbol: 'the Ledger\'s masthead, a lighthouse', who: ['marsh'], at: 'diner', need: (S) => stat(S, 'shifts') >= 9 && (S.gzB || []).length > 0,
    open: () => [['marsh', 'Della Marsh, the Ledger. Mind if I sit? I\'m writing about the pursuit rule. Readers think it means anybody can drive away from a cop.']],
    set: [['marsh', 'You\'re a cadet. You\'re not tired of it yet. Does it mean that? Tell me in your words.'], ['@think', 'She has a pen out. Whatever you say next has your badge number on it.']],
    opts: [['Send her to the public information office.', 'good', [['marsh', 'The PIO. Of course. (she writes a phone number she already has) You\'d be surprised how few cadets know they exist.']], { press: 3, brass: 3 }],
      ['Tell her what the rule says. It\'s public.', 'good', [['marsh', '"Weigh the risk to everybody against what he did." (she reads it back) That\'s better than the department\'s version.']], { press: 6 }],
      ['Say "no comment," and leave it at that.', 'mixed', [['marsh', 'That\'s a comment, you know. It runs as "declined." (she smiles anyway)']], { press: -3 }],
      ['Tell her which sergeant hates the rule.', 'slip', [['marsh', 'I\'m not going to print that. You shouldn\'t have told me. Somebody else at this counter will.'], ['@think', 'Gossip about a sergeant, to a reporter, in a diner. It will get back.']], { press: 1, brass: -6 }, { what: 'Told a reporter which sergeant disagreed with department policy.', out: 'Unauthorized statement to the press, counseled.' }]],
    close: { good: 'You\'ll be in it, if you don\'t mind. "A cadet said." Nobody will know it was you except you.', mixed: 'Next time, at least tell me where to look.', slip: 'Be careful who you sit with at a counter, cadet. Including me.' },
    secret: { id: 'pw_press', title: 'The Typewriter, 1987', text: 'Della Marsh still writes every first draft on the typewriter her father bought her in 1987, the year the relief money vanished and she promised to find out where it went.' } },
  def: { name: 'The defense bar', want: 'reports that hold up', symbol: 'Soto\'s wall of police reports', who: ['soto'], at: 'Public Defender', d: 4, need: (S) => stat(S, 'shifts') >= 9 && stat(S, 'report') >= 3 && !!realCall(S, 'def'),
    open: (S) => { const e = ((S.eve || {}).ray || {}).k, c = ((S.crt || {})['4a'] || {}).k, p = stat(S, 'reportPerfect'), out = [];
      out.push(['soto', p >= 3 ? 'I read police reports for a living. ' + p + ' of yours came back clean. I don\'t say that to many cadets.' : 'I read police reports for a living. Yours I read twice. Some of them hold up.']);
      if (e != null) out.push(['soto', ['You told me to ask through the office at Ray\'s party. I did. It was all there.', 'You told me to subpoena you, at Ray\'s party. I remember that.', 'At Ray\'s party you said the backup time didn\'t matter. It mattered.', 'At Ray\'s party you offered to refile a report for me. I remember that too.'][e]]);
      else if (c === 'both') out.push(['soto', 'Joan says you told the bar to invite me to the lunch. I spoke. Nobody walked out.']);
      return out; },
    set: (S, c) => [['soto', c.nm + ', nineteen. Your arrest at ' + c.w + ', shift ' + (c.sh + 1) + '. Your report says "cooperative." The prosecutor wants to add resisting, to make the plea easier.'], ['soto', 'He put his hands behind his back before you asked. Will you say what you wrote?'], ['@think', 'Talking to the defense is allowed. What you say to them is what you\'d say under oath.']],
    opts: [['If I\'m asked, I\'ll say he cooperated.', 'good', [['soto', 'That\'s all I need. The truth, if asked. (he writes your name on the inside of the folder)']], { def: 6 }],
      ['It\'s in my report. My report stands.', 'good', [['soto', '"My report stands." I\'m going to quote that to the prosecutor. Politely.']], { def: 4, ia: 2 }],
      ['Ask the prosecutor if I can talk to you.', 'mixed', [['soto', 'You can talk to me. You just did. (he sighs) Go ask. I\'ll wait.']], { def: -2 }],
      ['Say he pulled away a little at the car.', 'slip', [['soto', '(he stops writing) That\'s not in your report.'], ['@think', 'It isn\'t, because it didn\'t happen. You said it to make the charge easier.']], { def: -8, ia: -4 }, { what: 'Told a defense attorney a suspect resisted, which the report and the truth said he did not.', out: 'Untruthful statement, formal discipline.' }]],
    close: { good: 'Come see the wall sometime. Reports I couldn\'t argue with. There\'s room on it.', mixed: 'Next time, trust yourself. You wrote it.', slip: 'I\'ll have to tell the judge what you just said. You know that.' },
    secret: { id: 'pw_def', title: 'Soto\'s Wall', text: 'Attorney Rafael Soto keeps a wall of police reports he couldn\'t argue with. Every officer on it is one he tells his clients to be honest with. Yours is on it now.' } } };
export const GRADES = ['good', 'mixed', 'slip'];
const PAY = { good: 25, mixed: 15, slip: 5 };
export const WORD = (v) => (v >= 70 ? 'trusts you' : v >= 58 ? 'thinks well of you' : v >= 43 ? 'knows your name' : v >= 30 ? 'wary of you' : 'against you');
const BAR = { ia: 'Internal Affairs', union: 'The union', brass: 'The brass', press: 'The press', def: 'The defense bar' };
const pidOf = (k) => (k === 'union' || k === 'brass' ? 'ub' : k);
const shiftNow = (S0) => ((S0 || {}).stat || {}).shifts || 0;

// factions remember who they saw you with (journey 59): each partner has a history with one power, and on a shift you
// ride together that power is cooler (its face says so in the scene, and what you earn with it is halved) until the
// partner's own story is resolved (partners.js S.pcase[k].out); then the face says what changed, and the standing comes
export const FRICTION = { walsh: { p: 'union', sc: 'ub', face: 'kerrigan', line: '(Kerrigan nods at Walsh and doesn\'t smile) Bernie. You still drive through picket lines, or just ride with people who do?', end: 'Kerrigan: Walsh came to the union hall and said his piece about the 2009 sick-out. I bought the coffee. Tell him that.' },
  park: { p: 'press', sc: 'press', face: 'marsh', line: '(Della looks past you, at Park) Officer Park. You gave me a quote once and took it back by morning. I remember.', end: 'Della Marsh: Park called me himself and gave me a quote he stood by. On the record. Tell him I printed every word.' },
  castillo: { p: 'ia', sc: 'ia', face: 'iacroft', line: '(Croft and Castillo look at each other a beat too long) Sergeant. Your cadet can speak for themselves, I think.', end: 'Lt. Croft: Sergeant Castillo and I had a long talk. Overdue. Whatever you did with her, it helped.' } };
const riding = () => { try { const P0 = globalThis.__pc, pt = P0 && P0.VAR && P0.VAR.partner && P0.VAR.partner(); return pt ? pt.k : null; } catch (e) { return null; } };
export function installPowers(H) {
  const S = H.S, R = () => (S.pow = S.pow || { v: {}, sc: {} }), HK = () => H.arcs && H.arcs.hooks;
  const v = (k) => { const r = R(); return r.v[k] == null ? 50 : r.v[k]; }, sp = (id) => (H.sayAs ? H.sayAs(id, Object.assign({}, FACE[id], { look: face(FACE[id].look) })) : id);
  const page = (p) => { if (!p) return false; if (!LORE.some((e) => e.id === p.id)) LORE.push({ id: p.id, title: p.title, when: 'chr:' + p.id, text: p.text }); S.lore = S.lore || {}; if (S.lore['chr:' + p.id]) return false; S.lore['chr:' + p.id] = 1; return true; };
  for (const id in POWERS) { const s = R().sc[id]; if (s && s.k != null) { const sc = POWERS[id].secret, p = typeof sc === 'function' ? sc(s.k) : sc; if ((S.lore || {})['chr:' + p.id] && !LORE.some((e) => e.id === p.id)) LORE.push({ id: p.id, title: p.title, when: 'chr:' + p.id, text: p.text }); } } /* pages already earned stay */
  const sub = (lines) => lines.map((l) => [FACE[l[0]] ? sp(l[0]) : l[0], l[1]]);
  const ts = (P, place) => ({ kind: 'talk', place, mood: 'tense', cast: {} });
  const due = (id) => { const s = R().sc[id]; return POWERS[id].need(S) && !(s && s.k != null); };
  const today = (id) => { const s = R().sc[id]; return !!s && s.k != null && s.sh === shiftNow(S); };
  const lotFor = (P, W) => (W.lots || []).find((l) => l.door && (P.at === 'station' ? STATION.test(l.name || '') : P.at === 'diner' ? l.kind === 'diner' : l.name === P.at));
  function scene(id, place, at) { const P = POWERS[id], s = R().sc[id] = R().sc[id] || {};
    if (s.k != null) { H.dialogue(sub([[P.who[0], P.close[s.g] || P.close.good]]), () => {}, { kicker: P.name.toUpperCase(), focus: at, ts: ts(P, place) }); return; }
    if (typeof P.set === 'function') s.c = s.c || realCall(S, id) || OLDCALL;
    const fk = cool(id), lines = sub(P.open(S).concat(typeof P.set === 'function' ? P.set(S, s.c) : P.set).concat(fk ? [[FRICTION[fk].face, FRICTION[fk].line]] : [])).concat([['choice', P.opts.map((o, k) => ({ t: o[0], keepT: 1, fx: () => { s.k = k; s.g = o[1]; }, reply: sub(o[2]) }))]]);
    H.dialogue(lines, () => { if (s.k == null) return; finish(id); H.dialogue(sub([[P.who[P.who.length > 1 && s.k === 1 ? 1 : 0], P.close[s.g] || P.close.good]]), () => {}, { kicker: P.name.toUpperCase(), ts: ts(P, place) }); }, { kicker: P.name.toUpperCase() + ' · ' + P.want.toUpperCase(), focus: at, ts: ts(P, place) }); }
  // the partner riding with you, if this power has history with them and their story isn't resolved yet (journey 59)
  const cool = (id) => { const k = riding(), F = k && FRICTION[k]; return F && F.sc === id && !((S.pcase || {})[k] || {}).out ? k : null; };
  function finish(id) { const P = POWERS[id], s = R().sc[id], o = P.opts[s.k], r = R(); s.sh = shiftNow(S); const fk = cool(id);
    for (const k in o[3]) { const d0 = o[3][k], d = fk && k === FRICTION[fk].p && d0 > 0 ? Math.floor(d0 / 2) : d0; r.v[k] = Math.max(0, Math.min(100, v(k) + d)); } if (fk) { s.cool = fk; if (H.stat) H.stat('powerCool'); }
    if (o[4]) { const c = S.cond = S.cond || {}; c.standing = Math.max(0, (c.standing == null ? 70 : c.standing) - (id === 'def' ? 8 : 4)); (c.file = c.file || []).push({ id: 'pw_' + id, kind: 'complaint', sev: id === 'def' ? 2 : 1, what: o[4].what, owned: true, ans: 'owned', out: o[4].out, sh: s.sh, when: Date.now() }); }
    let fresh = false; if (s.g === 'good') { const sc = P.secret; fresh = page(typeof sc === 'function' ? sc(s.k) : sc); }
    if (H.award) H.award(PAY[s.g] + (fresh ? 10 : 0), fresh ? 'a secret of ' + P.name.replace(/^The /, 'the ') : P.name.replace(/^The /, 'the ')); if (H.stat) H.stat('powerMet'); if (H.buzz) H.buzz(s.g === 'slip' ? 'bad' : 'ok');
    const hk = HK(), q = hk && hk.open ? hk.open('pw_' + id, Object.assign({ k: s.k, g: s.g }, s.c || {})) : null; if (q && H.beat) H.beat(() => H.jot('❓ ' + q), { after: 6, key: 'pwq' + id });
    r.epi = epiRows(S, v, Object.keys(BAR).filter((k) => r.v[k] != null)); /* the finale's lines (powerturn.js) */
    if (H.saveS) H.saveS(); }
  // the faces in their place, from the cue to the end of the shift you answered
  let pend = null;
  SEATS.push((I, lot) => { const W0 = { lots: [lot] }; const id = Object.keys(POWERS).find((k) => lotFor(POWERS[k], W0) && ((pend === k && due(k)) || today(k))); if (!id) { const n = R().nt, P0 = n && !n.read && POWERS[pidOf(n.k)]; if (!P0 || !lotFor(P0, W0)) return null; const w = NOTE[n.k].who; return [{ id: 'pwn_' + w, name: FACE[w].name, icon: FACE[w].icon, look: FACE[w].look, at: [[8, 6], [9, 7], [7, 8]], act() { notice([this.x, this.y], lot.name); } }]; } const P = POWERS[id], place = lot.name;
    return P.who.map((w, n) => ({ id: 'pw_' + w, name: FACE[w].name, icon: FACE[w].icon, look: FACE[w].look, at: [[8 + n, 6], [9 + n, 7], [7 + n, 8]], act() { scene(id, place, [this.x, this.y]); } })); });
  let shown = -1;
  function tick() { const W = H.W && H.W(), now = shiftNow(S); let ch = false;
    for (const k in FRICTION) { const F = FRICTION[k], fr = R().fr = R().fr || {}; if (fr[k] || R().v[F.p] == null || !((S.pcase || {})[k] || {}).out || !Object.keys(R().sc).some((id) => R().sc[id].cool === k)) continue; fr[k] = now; ch = true; R().v[F.p] = Math.min(100, v(F.p) + 3); if (H.beat) H.beat(() => H.jot('🤝 ' + F.end), { after: 15, key: 'pwfr' + k }); if (H.award) H.award(15, 'an old grudge settled'); } /* the partner's story resolved the power's grudge (journey 59) */
    for (const id in POWERS) { const s = R().sc[id]; if (!s || s.k == null || s.p || now <= s.sh) continue; s.p = 1; ch = true; const hk = HK(), out = hk && hk.event ? hk.event('pow:' + id) : []; (out || []).forEach((a) => { if (H.beat) H.beat(() => H.jot('🧩 ' + a), { after: 8, key: 'pwa' + id }); }); }
    { const met = Object.keys(BAR).filter((k) => R().v[k] != null); if (met.length) { const t = weekTurn(S, v, met, H); if (t) { ch = true; if (t.top && H.beat) H.beat(() => H.jot('📰 The powers\' week: ' + t.top.line + (t.pay.lines.length ? ' Where you stand pays: ' + t.pay.lines.join(', ') + '.' : '')), { after: 40, key: 'pwwk' }); if (H.stat) H.stat('powerWeek'); if (t.top) R().nt = { k: t.top.k, kind: t.top.won ? 'won' : t.top.lost ? 'lost' : t.top.done ? 'held' : 'moved', line: t.top.line, sh: now }; } } } /* the powers' week (powerturn.js); the notice in person (NOTE) */
    const C = H.cues && H.cues();
    if (C && C.drop) C.list.filter((c) => /^pw_/.test(c.id) && !due(c.id.slice(3))).forEach((c) => C.drop(c));
    if (W && W.did != null && !W.inside && C && shown !== now && !C.list.some((c) => c.id === 'j12') && (S.j12 || {}).sh !== now && !Object.keys(R().sc).some((k) => R().sc[k].sh === now) && !Object.keys(S.ccr || {}).some((k) => S.ccr[k].sh === now) && (S.porch || {}).sh !== now && (S.hal || {}).sh !== now && ((S.ovh || {}).last || {}).sh !== now && (S.elec || {}).sh !== now && ((S.med || {}).last || {}).sh !== now && (S.pwl || {}).sh !== now && (S.sher || {}).sh !== now && !Object.keys(S.cst || {}).some((k) => S.cst[k].sh === now)) for (const id in POWERS) { const P = POWERS[id]; if ((P.d != null && P.d !== W.did) || !due(id)) continue; const l = lotFor(P, W); if (!l) continue;
      const G = globalThis.__pc; if (G && G.shopShut && G.shopShut(l) != null) continue; shown = now; pend = id; ch = true;
      if (!C.list.some((c) => c.id === 'pw_' + id)) C.add({ id: 'pw_' + id, x: l.door[0] + .5, y: l.door[1] + 1.4, icon: FACE[P.who[0]].icon, label: FACE[P.who[0]].name + ' wants a word, inside', tag: l.name, w: 1, ttl: 1e9, seenR: 7, kind: 'look', remember: false, act: () => { if (G && G.enterBuilding) G.enterBuilding(l); } });
      break; }
    { const n = R().nt, P = n && POWERS[pidOf(n.k)]; /* the week's notice, once a shift and only when no scene asked first */
      if (n && !n.read && now - n.sh >= WEEK && C && C.drop) { n.read = -1; ch = true; C.list.filter((c) => c.id === 'pwn').forEach((c) => C.drop(c)); }
      else if (n && !n.read && P && W && W.did != null && !W.inside && C && shown !== now && (P.d == null || P.d === W.did) && !Object.keys(R().sc).some((k) => R().sc[k].sh === now) && !Object.keys(S.ccr || {}).some((k) => S.ccr[k].sh === now)) { const l = lotFor(P, W), G = globalThis.__pc, f = FACE[NOTE[n.k].who];
        if (l && !(G && G.shopShut && G.shopShut(l) != null)) { shown = now; if (!C.list.some((c) => c.id === 'pwn')) C.add({ id: 'pwn', x: l.door[0] + .5, y: l.door[1] + 1.4, icon: f.icon, label: f.name.replace(/^(Lt|Officer|Deputy Chief|Attorney)\.? /, '') + ' has the week\'s news, inside', tag: l.name, w: 1, ttl: 1e9, seenR: 7, kind: 'look', remember: false, act: () => { if (G && G.enterBuilding) G.enterBuilding(l); } }); } } }
    if (ch && H.saveS) H.saveS(); }
  // the week in person (powerturn.js NOTE): the face tells you what moved it and what moves it next week, or the new rule
  function notice(at, place) { const n = R().nt; if (!n || n.read) return; const N = NOTE[n.k], L = noteLines(S, n.k, v(n.k), n.kind, n.line); if (!L) return;
    H.dialogue(sub(L), () => { if (n.read) return; n.read = 1; const C = H.cues && H.cues(); if (C && C.drop) C.list.filter((c) => c.id === 'pwn').forEach((c) => C.drop(c)); if (H.award) H.award(10, 'the week, from ' + FACE[N.who].name.split(' ').slice(-1)[0]); if (H.stat) H.stat('powerNote'); if (H.buzz) H.buzz('ok'); if (H.saveS) H.saveS(); }, { kicker: BAR[n.k].toUpperCase() + ' · THE WEEK', focus: at, ts: { kind: 'talk', place, mood: n.kind === 'lost' ? 'tense' : 'warm', cast: {} } }); }
  // the case file: THE POWERS, each one's want and where you stand
  function rows() { const r = R(); return Object.keys(BAR).filter((k) => r.v[k] != null).map((k) => ({ k, name: BAR[k], v: v(k), word: WORD(v(k)), line: [boardLine(S, k, v(k)), ((S.pwl || {}).bd || {})[k]].filter(Boolean).join(' · ') })).concat(S.sher && S.sher.n ? [{ k: 'sher', name: 'The county sheriff', v: S.sher.v, word: S.sher.v >= 58 ? 'a partner next door' : S.sher.v >= 43 ? 'a rival who answers' : 'a rival who remembers', line: S.sher.end === 'ally' ? 'Sgt. Dekker: county backup comes when you call, +15 RP a week' : S.sher.end ? 'Sgt. Dekker: the county answers slowly' : 'Sgt. Dekker, beat ' + S.sher.n + ' of 3' }] : []); /* the county next door (sheriff.js) */ }
  return { tick, scene, finish, rows, due, notice };
}

// The county sheriff next door (journey rec 58; every real procedural has a neighboring agency that wants the same
// case). Sgt. Roy Dekker of the County Sheriff's Office, Criminal Investigations, shares your main story's case from the
// county side (the boat in the county marina, the burned lots past the city line, the county's crash rotation, the
// county jail's booking log) and wants the credit. A rivalry in three beats, a few shifts apart, each inside:
//   1. at the station: he wants your notes, today (mutual aid goes through an agreement and your sergeant);
//   2. at a café, the joint briefing: whose channel, who talks, who makes the arrest past the city line (radio
//      discipline and jurisdiction, the way together.js teaches a two-unit call);
//   3. at the diner: he took the credit in the Ledger, and Della Marsh asks you what really happened.
// Four answers each, written for that moment: two you can stand behind (often pulling different ways), one that feeds
// the rivalry, one slip for the file. Where it ends: the county is a partner (its mutual aid pays every powers' week)
// or a rival that remembers; either way the POWERS board shows it, and Grandma Ruth (who ran the sheriff's switchboard
// for twenty-eight years) knew him first.
// Loop: drive -> a beat inside -> choose -> the city remembers (hooks cliff.js sh_*, the Gazette, the board) -> career
// (RP, standing, the brass and the press). Reads the story you are playing (tale.js), the powers (S.pow) and the
// Porch Watch (S.porch, Ruth); feeds the brass and press standing, your file (S.cond), RP, the Gazette, the POWERS board
// (powers.js rows read S.sher) and the hooks. Lazy: truths.js loads it. Save key: S.sher = { n, v, c: [], sh }.
import { SEATS } from './rooms.js';
import { FACE } from './powers.js';
import { face } from './courts.js';
import { TALE } from './tale.js';

const L = (sex, shirt, pants, hair, skin, x) => Object.assign({ sex, shirt, pants, hair, skin }, x || {});
export const PEOPLE = { dekker: { name: 'Sgt. Roy Dekker', icon: '🌟', role: 'County Sheriff\'s Office, Criminal Investigations', look: L('m', '#6b5b3e', '#3f3a2a', '#9ca3af', '#e0b48f', { tie: '#3f3a2a' }) } };
// the county's side of each main story
export const SIDE = { sedan: 'Lassiter\'s sister\'s boat sits in slip nine, and slip nine is at the county marina, past the city line.', fire: 'Two of the lots that burned are past the city line. County land, county fires.', staged: 'Voss Towing is on the county\'s crash rotation too. Same three injuries on my reports.', hour: 'The prisoner in your missing hour was in my jail\'s booking line during it. My log has the hour.' };
export const START = 14, GAP = 2, ALLY = 58;
export const BEATS = [
  { go: 'station', cue: 'A county sergeant is asking for you, inside', kick: 'THE COUNTY · NEXT DOOR',
    set: (S, t) => [['dekker', 'Roy Dekker, county. ' + SIDE[t]], ['dekker', 'So it\'s my case too. I\'d like your notes. Today. Copies are fine, I\'m not proud.']].concat(S.porch ? [['@think', 'Grandma Ruth ran the sheriff\'s switchboard for twenty-eight years. She would know this voice.']] : []),
    opts: [['Send him to my sergeant for the mutual aid form.', 'good', [['dekker', 'A form. (he laughs, once) Your sergeant and my lieutenant golf together. Fine. Monday.']], { v: 3, brass: 3 }],
      ['Offer to sit down and compare notes side by side.', 'good', [['dekker', 'Side by side. (he pulls up a chair) You show me yours, I show you mine. That I can work with.']], { v: 6 }],
      ['Tell him the city had it first, so he can wait.', 'mixed', [['dekker', 'First. (he puts his hat on) Kid, the county line doesn\'t care who got there first.']], { v: -5 }],
      ['Hand him your notebook to copy on the spot.', 'slip', [['@think', 'Your notebook has names in it from other cases. Handing it across a counter to another agency, no request, no log, is how witnesses get burned.']], { v: 0 }, { what: 'Gave another agency an officer\'s notebook with unrelated names, without a request.', out: 'Improper release of records, counseled.' }]] },
  { go: 'cafe', cue: 'The joint briefing is in the back, inside', kick: 'THE COUNTY · THE BRIEFING',
    set: (S, t) => [['dekker', 'Tomorrow, past the city line. My deputies, your car for the perimeter. My guys run on county two. You run on city one.'], ['dekker', 'And when it goes, my deputies make the arrest. It\'s my county. The question is the radio. How do you want it?']],
    opts: [['Put both teams on the mutual aid channel.', 'good', [['dekker', 'One channel. Everybody hears everybody. (he writes it on a napkin) My deputies will complain. They\'ll live.']], { v: 5, brass: 2 }],
      ['Keep my channel, and relay through dispatch.', 'good', [['dekker', 'Through dispatch. Slower, cleaner. (a nod) Nobody steps on anybody.']], { v: 2, brass: 4 }],
      ['Use my phone to text him what my car sees.', 'mixed', [['dekker', 'Texting. During an arrest. (he stares) That\'s how a perimeter loses a man.']], { v: -3, brass: -2 }],
      ['Make the arrest myself if I get there first.', 'slip', [['@think', 'Past the city line, without the county asking, you\'re a citizen with a badge. An arrest there is outside your authority.']], { v: -4, brass: -3 }, { what: 'Planned to make an arrest outside the city\'s jurisdiction without a mutual aid request.', out: 'Acting outside jurisdiction, counseled.' }]] },
  { go: 'diner', cue: 'Della Marsh has the Ledger open at the counter, inside', kick: 'THE COUNTY · THE CREDIT',
    set: (S, t) => [['marsh', '(she slides the Ledger over) "Sheriff\'s Sergeant Cracks City Case." Two columns of Roy Dekker. Your department isn\'t in it.'], ['dekker', '(from the end of the counter, coffee in hand) Morning, officer. Good picture of me, right?'], ['marsh', 'So. What really happened out there?']],
    opts: [['Say it was a joint operation, and let it stand.', 'good', [['marsh', '"A joint operation." (she writes it) That\'s a correction, and it\'s generous.'], ['dekker', '(he raises his cup to you)']], { v: 6, press: 3 }],
      ['Send her to the PIO for the department\'s account.', 'good', [['marsh', 'The PIO. (she sighs, writes the number she has) You\'d be surprised how few people know where to send me.']], { v: 2, press: 2, brass: 3 }],
      ['Say nothing, and leave the coffee half drunk.', 'mixed', [['dekker', '(as you go) Kid. You\'re in the second paragraph if you want to be.'], ['@think', 'The story stands as he told it.']], { v: -2, press: -2 }],
      ['Tell her Dekker would have lost the man without us.', 'slip', [['marsh', '(she stops writing) On the record?'], ['@think', 'An officer trashing a partner agency to a reporter, unauthorized, about an open case.']], { v: -8, press: 1 }, { what: 'Disparaged a partner agency to a reporter about an open case.', out: 'Unauthorized statement to the press, counseled.' }]] }];
export const HQ = [
  { q: { good: 'Sgt. Dekker went back to the county with your name. What will he do with it?', mixed: 'Sgt. Dekker left the station saying the county line doesn\'t care who got there first.', slip: 'Sgt. Dekker has your notebook copied, names and all. Who else is in it?' },
    who: ['ruth', 'Roy Dekker? I talked that boy home off a flooded road in \'96. Come ask me about him.'],
    a: ['The mutual aid form went through on Monday. Ruth says Dekker was the deputy who cried on her line in \'96 and never told anybody. "He wants credit because nobody gave him any."', 'You and Dekker found the same date in both files. Ruth says he was the deputy who cried on her line in \'96. "He\'ll remember who sat down with him."', 'Dekker filed his own request, over your sergeant\'s head. Ruth says he was always like that: "Loud on the radio, soft on the phone."', 'Castillo got your notebook back from the county with a note about the other names in it. Ruth says Dekker meant no harm. Castillo didn\'t ask Ruth.'] },
  { q: { good: 'Tomorrow, past the city line. The radio plan is set. Will it hold when it goes?', mixed: 'Tomorrow, past the city line, and the radio plan is a phone. Will it hold?', slip: 'Tomorrow, past the city line. You said you\'d make the arrest yourself. Dekker heard.' },
    who: ['castillo', 'You\'re on the county perimeter tomorrow. Come see me after. I want to hear how the radio went.'],
    a: ['One channel, both teams. When the man ran, everybody heard which way. The deputies had him at the fence in a minute. Dekker made the arrest, and said "city car" twice on the air.', 'Dispatch relayed every word. It was slower, and nobody stepped on anybody. The deputies made the arrest. Dekker told his lieutenant your relay was "boring, in the good way."', 'The texts came late. For four minutes the perimeter had a hole in it. The deputies got him anyway, two blocks over. Dekker didn\'t say "city" once.', 'Dekker put you at the far end of the perimeter, out of reach. The deputies made the arrest. Your sergeant had a talk with you about the city line.'] },
  { q: { good: 'The Ledger is running a correction. Will Dekker take it, or take it back?', mixed: 'The story stands as Dekker told it. Does anybody remember the city car?', slip: 'Della Marsh has a quote from a cadet about Sgt. Dekker. Will she run it?' },
    who: ['delgado', 'That county sergeant bought coffee for the whole line at my cart. Said a cadet earned it. Ask me which.'],
    a: ['The correction ran: "a joint operation with the city." Dekker called the substation to say he\'d clipped it. When county backup is closest now, it comes.', 'The PIO gave the Ledger the department\'s account, with your perimeter in it. Dekker grumbled and sent a box of doughnuts anyway. The county answers your calls for help.', 'The story stood. Dekker got a commendation. The county still answers, slowly, and only through dispatch.', 'Della didn\'t run it. Dekker heard anyway. The county stopped sending a car when your district asks.'] }];
export const GZ = ['County and City Share an Arrest', 'A sheriff\'s sergeant and a city cadet ran one channel past the city line. The Ledger corrects its first account.'];
const shiftNow = (S) => ((S.stat || {}).shifts || 0), STATION = /^(Patrol HQ|Substation)$/;
const PAY = { good: 30, mixed: 10, slip: 5 };
export const word = (v) => (v >= ALLY ? 'a partner next door' : v >= 43 ? 'a rival who answers' : 'a rival who remembers');
export function installSheriff(H) {
  const S = H.S, now = () => shiftNow(S), R = () => (S.sher = S.sher || { n: 0, v: 50, c: [] }), t = () => (SIDE[TALE] ? TALE : 'sedan');
  const who = (w) => PEOPLE[w] || FACE[w], sp = (w) => (H.sayAs ? H.sayAs(w, Object.assign({}, who(w), { look: face(who(w).look) })) : w), sub = (L0) => L0.map((l) => [who(l[0]) ? sp(l[0]) : l[0], l[1]]);
  const busy = () => { const n = now(), a = (o) => Object.keys(o || {}).some((k) => o[k] && o[k].sh === n); return a((S.pow || {}).sc) || a(S.crt) || a(S.ccr) || a(S.cst) || (S.porch || {}).sh === n || (S.hal || {}).sh === n || ((S.ovh || {}).last || {}).sh === n || (S.elec || {}).sh === n || ((S.med || {}).last || {}).sh === n || (S.pwl || {}).sh === n || R().sh === n; };
  const ready = () => { const r = R(), last = r.c[r.n - 1]; return r.n < 3 && now() >= START && (!last || now() - last.sh >= GAP); };
  const lotOf = (go, W) => (W.lots || []).find((l) => l.door && (go === 'station' ? STATION.test(l.name || '') : l.kind === go));
  const bump = (k, d) => { const p = S.pow = S.pow || { v: {}, sc: {} }; p.v[k] = Math.max(0, Math.min(100, (p.v[k] == null ? 50 : p.v[k]) + d)); };
  const drop = () => { const C = H.cues && H.cues(); if (C && C.drop) C.list.filter((c) => c.id === 'sher').forEach((c) => C.drop(c)); };
  function scene(at, place) { const r = R(), n = r.n, B = BEATS[n]; let k = null;
    const lines = sub(B.set(S, t())).concat([['choice', B.opts.map((o, i) => ({ t: o[0], keepT: 1, fx: () => { k = i; }, reply: sub(o[2]) })), 'The county', { noIdle: 1, noQuiet: 1 }]]);
    const talk = () => H.dialogue(lines, () => { if (k == null || R().n !== n) return; finish(k); }, { kicker: B.kick, focus: at, ts: { kind: 'talk', place, mood: 'tense', cast: {} } }); if (n === 0 && globalThis.__pcScene) globalThis.__pcScene('sig:dekker', talk, { dekker: sp('dekker') }); else talk(); } // his entrance first (scene rec 414)
  function finish(k) { const r = R(), n = r.n, o = BEATS[n].opts[k], g = o[1]; r.c[n] = { k, g, sh: now() }; r.n++; r.sh = now();
    for (const p in o[3]) { const d = g === 'slip' ? Math.min(0, o[3][p]) : o[3][p]; if (p === 'v') r.v = Math.max(0, Math.min(100, r.v + d)); else bump(p, d); }
    if (o[4]) { const c = S.cond = S.cond || {}; c.standing = Math.max(0, (c.standing == null ? 70 : c.standing) - 6); (c.file = c.file || []).push({ id: 'sh_' + n, kind: 'conduct', sev: 1, what: o[4].what, owned: true, ans: 'owned', out: o[4].out, sh: now(), when: Date.now() }); }
    if (n === 2) r.end = r.v >= ALLY && g !== 'slip' ? 'ally' : 'rival';
    if (H.award) H.award(PAY[g], g === 'good' ? 'the county, handled' : 'the county'); if (H.stat) H.stat('sheriff'); if (H.buzz) H.buzz(g === 'good' ? 'ok' : g === 'slip' ? 'bad' : 'touch');
    const hk = H.arcs && H.arcs.hooks, q = hk && hk.open ? hk.open('sh_' + (n + 1), { k, g }) : null; if (q && H.beat) H.beat(() => H.jot('❓ ' + q), { after: 6, key: 'sherq' });
    drop(); if (H.saveS) H.saveS(); }
  let pend = false;
  SEATS.push((I, lot) => { const W = H.W && H.W(), r = R(); if (!W || !lot) return null; const n = r.n, today = r.sh === now() && n > 0;
    const B = today ? BEATS[n - 1] : BEATS[n]; if (!B || lotOf(B.go, W) !== lot || (!today && !(pend && ready()))) return null;
    const cast = (n === 2 && !today) || (today && n === 3) ? ['marsh', 'dekker'] : ['dekker'];
    return cast.map((w, i) => ({ id: 'sher_' + w, name: who(w).name, icon: who(w).icon, look: who(w).look, at: [[7 + i * 2, 5], [8 + i * 2, 6]], act() { if (R().sh === now()) H.dialogue(sub([[w, w === 'marsh' ? 'I\'ll run what I can stand behind. Same as always.' : 'Officer. (he touches his hat brim) County\'s still next door.']]), () => {}, { focus: [this.x, this.y] }); else scene([this.x, this.y], lot.name); } })); });
  let shown = -1;
  function tick() { const W = H.W && H.W(), n = now(), r = R(); let ch = false;
    r.c.forEach((c, i) => { if (!c || c.p || n <= c.sh) return; c.p = 1; ch = true; const hk = H.arcs && H.arcs.hooks, out = hk && hk.event ? hk.event('sher:' + (i + 1)) : []; (out || []).forEach((a) => { if (H.beat) H.beat(() => H.jot('🧩 ' + a), { after: 10, key: 'shera' + i }); });
      if (i === 2 && r.end === 'ally') { const G = (S.gzB = S.gzB || []); if (!G.some((x) => x[0] === GZ[0])) { G.push(GZ.slice()); while (G.length > 3) G.shift(); } } });
    if (r.end === 'ally' && r.c[2] && n > r.c[2].sh && Math.floor(n / 5) !== r.wk) { r.wk = Math.floor(n / 5); ch = true; if (H.award) H.award(15, 'the county\'s mutual aid'); if (H.stat) H.stat('sheriffAid'); } /* a partner next door: county backup, every powers' week */
    const C = H.cues && H.cues(); if (!W || W.did == null || W.inside || !C) { if (ch && H.saveS) H.saveS(); return; }
    if (pend && !ready()) { pend = false; drop(); }
    const other = C.list.some((c) => /^(pw_|pwn$|cst_|ovh$|cc_|ev_|elec$|med$|crt_|pch|pl_|j12$)/.test(String(c.id)));
    if (shown !== n && !other && ready() && !busy()) { const B = BEATS[r.n], l = lotOf(B.go, W), G = globalThis.__pc; if (l && !(G && G.shopShut && G.shopShut(l) != null)) { shown = n; pend = true; ch = true;
      if (!C.list.some((c) => c.id === 'sher')) C.add({ id: 'sher', x: l.door[0] + .5, y: l.door[1] + 1.4, icon: r.n === 2 ? FACE.marsh.icon : PEOPLE.dekker.icon, label: B.cue, tag: l.name, w: 1, ttl: 1e9, seenR: 7, kind: 'look', remember: false, act: () => { if (G && G.enterBuilding) G.enterBuilding(l); } }); } }
    if (ch && H.saveS) H.saveS(); }
  return { tick, scene, finish, ready, state: R };
}

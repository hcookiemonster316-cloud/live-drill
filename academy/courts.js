// The city's powers court you (journey recs 35, 41, 42; owner's call, 2026-12-26: every playstyle is catered to).
// The ten community groups (groups.js: two to a district, pulling against each other) each want a kind of officer, and
// once you matter to them (they think well of you, you've worked a few shifts, and you work the way they want) their
// representative comes to find you. Each group courts the styles its want fits (playstyle.js): the shop owners court a
// fast responder or a by-the-book officer, the outreach workers a talker, a community builder or an explorer, and so on,
// so every style is courted in more than one district. And no group is of one mind (rec 35): a member who disagrees
// with the representative stands right there and says so. The choice is gray and always inside an officer's role:
//   be their contact at the station (their standing rises most, and the district's other group cools: they saw you
//     pick a side),
//   come when they call, same as anyone (a smaller rise, nobody cools, and the member who disagreed respects it),
//   bring the member who disagrees into it (both voices get heard; the group rises a little and so does the other).
// The choice comes back: the next shift the representative or the member who disagreed has a word about how it went,
// and the group's renown (0-5, rec 41) shows on the journal's faction row with what it gets you.
// Loop: the city remembers -> your career grows. Reads your style, the groups' standing (S.grp, groups.js) and your
// shifts; feeds the groups' standing (and so their lines, their concerns and who backs you at graduation), RP and the
// Gazette. Lazy: truths.js loads it; its check rides the truths' one-second tick and adds at most one cue a shift.
// Inside as well as outside (owner's call, 2026-12-26): each group meets in a room of its own (COURT.in: the shop owners
// at Grind & Badge Coffee, the outreach workers in First Light Chapel's hall, the union hall in Lupe's back booth...).
// The cue at its door says they're inside; the representative and the member who disagrees are placed at a table
// (rooms.js SEATS), either one starts the scene, and after it each has a word about what you said, for the rest of
// the shift.
import { GROUPS } from './groups.js';
import { styles } from './playstyle.js';
import { SEATS } from './rooms.js';
import { PLANS } from './interiors.js';

// [district, which group (0, 1)]: the styles it courts, where its representative waits, the member who disagrees and
// what they say, and what the representative asks of you
export const COURT = {
  '0a': { in: 'Grind & Badge Coffee', st: ['driver', 'book'], at: 'Downtown Transit Center', dis: ['Arlo Bennett, the hardware store', 'Not all of us want an officer at our meetings, Linda. Some of us just want the alarms answered.'], ask: 'We\'d like you to be the officer our members call. One name, one number.' },
  '0b': { in: 'First Light Chapel', st: ['talker', 'community', 'explorer'], at: 'Founders Plaza', dis: ['June Okoye, a volunteer', 'Marcus, the people we serve don\'t trust uniforms. Some of them won\'t come near us if we bring one in.'], ask: 'Come with us on a Tuesday night walk. People sleeping out talk to you. They don\'t talk to most officers.' },
  '1a': { in: 'Maple Court', st: ['talker', 'book'], at: 'Maple Court', dis: ['Mr. Petrakis, building C', 'Gloria, half of building C called the police on the other half last month. Whose officer will they be?'], ask: 'Be the officer who comes to our tenants\' meetings. Explain things. Follow up.' },
  '1b': { in: 'Eastside Middle School', st: ['driver', 'community'], at: 'Eastside Plaza', dis: ['Tanya Bell, a crossing parent', 'Dana, some of our kids\' parents don\'t want a cruiser at the school every morning. It scares them.'], ask: 'Be the officer at drop-off. Our kids know your car already.' },
  '2a': { in: 'The Rowboat Café', st: ['driver', 'observer'], at: 'Riverwalk', dis: ['Nell Ochoa, the bait stand', 'Tom, the tourists aren\'t the whole river. Some of us were here before the Riverwalk had a name.'], ask: 'The merchants would like you as our contact. Pickpockets, the boardwalk, the weekend crowds.' },
  '2b': { in: 'Riverside Marina', st: ['community', 'talker', 'explorer'], at: 'Riverside Marina', dis: ['Earl Whitlock, forty years on the docks', 'Mae, I don\'t care how nice they are. A cop at the market table is still a cop at the market table.'], ask: 'Come sit at the old-timers\' table on market day. Learn the names. We\'ll teach you the river.' },
  '3a': { in: 'Gulf Packaging', st: ['driver', 'observer'], at: 'Eastline Rail Yard', dis: ['Deb Kowalski, the scrap yard', 'Richard, the big yards want a private cop. The small ones just want the same answer as everybody.'], ask: 'The owners want you as our alarm contact. You get there first and you see what\'s missing.' },
  '3b': { in: 'The Lunch Pail', st: ['talker', 'community', 'explorer'], at: 'Millworker Row', dis: ['Tito Alvarez, a welder', 'Sal, the last time the hall trusted a cop, it was 1991 and they walked us off the line.'], ask: 'Come to a hall meeting. Hear what a plant dispute looks like from our side, before you\'re called to one.' },
  '4a': { in: 'Objection! Espresso', st: ['book', 'observer'], at: 'Justice Plaza', dis: ['Attorney Rafael Soto, the public defender\'s office', 'Joan, the bar is not one bar. The prosecutors will want this officer too. That\'s the problem.'], ask: 'The bar would like you to speak at our lunch about clean stops and clean reports. Your reports hold up.' },
  '4b': { in: 'Old Stone Church', st: ['talker', 'driver'], at: 'Magnolia Terrace', dis: ['Mrs. Ida Banks, the corner house', 'Otis, some of us remember when the police only came to the Terrace for one reason.'], ask: 'Be the officer the Terrace calls. Quick and kind. That\'s all we ask.' } };
const NOTICE = { driver: 'You get there first. Every time somebody calls, you\'re already pulling up.', talker: 'You talk to people like they matter. Our members noticed.', community: 'Half our members know you by name. That doesn\'t happen by accident.',
  book: 'Your reports hold up. People who read them for a living noticed.', observer: 'You catch what other officers walk past. Our members noticed.', explorer: 'You know corners of this district that some of our own members don\'t.' };
// what you can say, written for each group's own ask and its own member who disagrees (owner's call, 2026-12-26: choices
// fit the scene): three answers that an officer can stand behind, each a different city, and one plausible slip
// (a favor, a crackdown or a breach of trust a well-meaning cadet might offer) that the group regrets by next shift
export const OPTS = {
  '0a': ['I\'ll be the name your members call about alarms.', 'I\'ll answer every alarm the same, member or not.', 'Bring Arlo to the meeting. Alarms and outreach both.', 'I\'ll park outside the member stores every night.'],
  '0b': ['I\'ll walk with you on Tuesdays as your officer.', 'If you call me to Founders Plaza, I\'ll come.', 'June should plan the walk. She knows who\'ll run.', 'I\'ll walk in uniform and check everyone for warrants.'],
  '1a': ['I\'ll come to every tenants\' meeting and follow up.', 'I\'ll answer building C the same as building A.', 'Have Mr. Petrakis run the next meeting with you.', 'I\'ll tell building C who called on them last month.'],
  '1b': ['I\'ll be at drop-off, same car, every morning.', 'I\'ll come to the school when it\'s called in.', 'Let Tanya pick where the car waits at drop-off.', 'I\'ll ticket every parent who double-parks there.'],
  '2a': ['I\'ll be the merchants\' contact for the boardwalk.', 'I\'ll answer the bait stand same as the cafés.', 'Bring Nell to the merchants\' table. Her side too.', 'I\'ll move the anglers off the boardwalk for you.'],
  '2b': ['I\'ll sit at your table every market day.', 'I\'ll come to the market when somebody calls.', 'Ask Earl where I should sit. It\'s his market too.', 'I\'ll keep the market table in my report notes.'],
  '3a': ['I\'ll be the owners\' contact when an alarm trips.', 'I\'ll answer the small yards like the big ones.', 'Have Deb sit in with the big yards. Both sizes.', 'I\'ll check the big yards first on every alarm.'],
  '3b': ['I\'ll come to every hall meeting as your officer.', 'I\'ll come to a plant dispute the same for both sides.', 'Tito should say what 1991 was like. I\'ll listen.', 'I\'ll tell management what the hall says in here.'],
  '4a': ['I\'ll speak at your lunch about clean reports.', 'I\'ll talk to defense and prosecutors the same.', 'Invite Attorney Soto to speak at the lunch too.', 'I\'ll send the bar my reports before they\'re filed.'],
  '4b': ['I\'ll be the officer the Terrace calls first.', 'I\'ll come to the Terrace like any other street.', 'Let Mrs. Banks tell me what that one reason was.', 'I\'ll drive the Terrace at night, slow, with the spotlight.'] };
export const KEYS4 = ['contact', 'fair', 'both', 'slip'];
export const CHOICE = {
  contact: { mine: 8, other: -4, rp: 25, word: (G, o) => G.rep + ' tells the ' + o.short + ' at every meeting that you\'re theirs. ' + cap(o.short) + ' have started saying it too, and not kindly.' },
  fair: { mine: 4, other: 0, rp: 20, word: (G) => 'The member who disagreed stopped you on the sidewalk: "Same as anyone. That\'s the right answer. Tell ' + G.rep.split(' ')[0] + ' I said so."' },
  both: { mine: 3, other: 3, rp: 20, word: (G, o) => 'The ' + G.short + ' met with the member who disagreed in the room. ' + cap(o.short) + ' heard about it and asked if you\'d do the same for them.' },
  slip: { mine: -3, other: -2, rp: 5, word: (G) => 'The member who disagreed was right about you, ' + G.rep.split(' ')[0] + ' says now. That wasn\'t yours to offer, and the ' + G.short + ' had to walk it back.' } };
const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
// how the two of them look, fixed by the group, and what each says if you stop by after
const SHIRT = ['#1d4ed8', '#9a3412', '#166534', '#7c3aed', '#0e7490', '#b45309', '#475569', '#be123c', '#15803d', '#1e3a8a'], SKIN = ['#f1c9a5', '#c68e63', '#8d5524', '#e0ac69', '#a26a42'], HAIR = ['#111827', '#3b2414', '#9ca3af', '#a16207', '#1f2937'];
// people who also turn up elsewhere (evenings.js, heirs.js) keep one face
export const FACES = { 'Sal Romano': { sex: 'm', shirt: '#57534e', pants: '#1f2937', hair: '#9ca3af', skin: '#c68e63' }, 'Attorney Joan Liu': { sex: 'f', shirt: '#1e3a8a', pants: '#1f2937', hair: '#111827', skin: '#f1c9a5' }, 'Attorney Rafael Soto': { sex: 'm', shirt: '#e5e7eb', pants: '#1f2937', hair: '#111827', skin: '#a26a42', tie: '#7f1d1d' } };
// a placed person's look as the talk's portrait wants it (game.js portraitLook: kit, hair, skin), so the face in the
// talk is the face in the room
export const face = (L) => (L ? { kit: { shirt: L.shirt, pants: L.pants, hat: L.cap ? 'cap' : 'none', hatCol: L.cap || '#f5d000', vest: L.apron || null, vestText: '', tie: L.tie, plain: !!L.tie, patch: null }, hair: L.hair, skin: L.skin, glasses: !!L.glasses, kid: L.kid } : undefined);
const SEX = { '0a': 'fm', '0b': 'mf', '1a': 'fm', '1b': 'ff', '2a': 'mf', '2b': 'fm', '3a': 'mf', '3b': 'mm', '4a': 'fm', '4b': 'mf' };
export const looks = (gid) => { const n = Object.keys(COURT).indexOf(gid), G = GROUPS[+gid[0]][gid[1] === 'a' ? 0 : 1], dn = COURT[gid].dis[0].split(',')[0], sx = SEX[gid] || 'mf';
  return [FACES[G.rep] || { sex: sx[0], shirt: SHIRT[n], pants: '#1f2937', hair: HAIR[n % 5], skin: SKIN[n % 5], top: n % 2 ? 'jacket' : undefined }, FACES[dn] || { sex: sx[1], shirt: SHIRT[(n + 5) % 10], pants: '#374151', hair: HAIR[(n + 2) % 5], skin: SKIN[(n + 3) % 5] }]; };
export const AFTER = { contact: [(G) => 'Your name went out to the members tonight. Expect the first call before your shift ends.', () => '(doesn\'t look up from the coffee)'],
  fair: [() => 'Same as anyone. I\'ll tell the members. A few of them will grumble, and then they\'ll call anyway.', () => 'Same as anyone. That was the right answer.'],
  both: [(G, d) => d + ' and I are planning the next meeting. Together. Don\'t get used to it.', (G) => 'I\'ll be at the table. ' + G.rep.split(' ')[0] + ' even saved me a chair.'],
  slip: [() => 'We\'re walking back what you offered. Give us a few days before anyone asks you for it.', (G) => 'Told you, ' + G.rep.split(' ')[0] + '.'] };
const RENOWN = ['unknown', 'heard of you', 'noticed', 'courting you', 'trusted', 'their officer'];
export const renown = (S, gid) => { const [d, i] = [+gid[0], gid[1] === 'a' ? 0 : 1], g = (S.grp || {})[d], v = g ? g.v[i] : 50, c = ((S.crt || {})[gid] || {}).k;
  return Math.max(0, Math.min(5, Math.floor((v - 45) / 10) + (c === 'contact' ? 1 : 0))); };
export const courted = (S, gid) => { const st = styles(S); return COURT[gid].st.filter((k) => st.indexOf(k) >= 0); };

export function installCourts(H) {
  const S = H.S, R = () => (S.crt = S.crt || {}), shifts = () => ((S.stat || {}).shifts || 0);
  if (S.court) for (const k of Object.keys(S.court)) if (COURT[k]) { R()[k] = R()[k] || S.court[k]; delete S.court[k]; } /* rows saved under the courthouse's key for half an hour on 2026-12-26 move to their own */
  const grp = (d) => ((S.grp || {})[d] = (S.grp || (S.grp = {}))[d] || { v: [50, 50], met: 0, last: [0, 0] });
  // ready: you matter to them (they think well of you, five shifts in) and you work the way they want
  const ready = (gid) => { const d = +gid[0], i = gid[1] === 'a' ? 0 : 1, g = (S.grp || {})[d]; return !R()[gid] && shifts() >= 5 && !!g && g.v[i] >= 60 && courted(S, gid).length > 0; };
  function scene(gid, place, at) { const d = +gid[0], i = gid[1] === 'a' ? 0 : 1, G = GROUPS[d][i], O = GROUPS[d][1 - i], C = COURT[gid], st = courted(S, gid)[0];
    const LK = looks(gid), rep = H.sayAs ? H.sayAs('grp' + d + (i ? 'b' : 'a'), { name: G.rep, icon: G.icon, role: G.name, look: face(LK[0]) }) : 'narr', dis = H.sayAs ? H.sayAs('crt' + gid, { name: C.dis[0].split(',')[0], icon: G.icon, role: cap(C.dis[0].split(', ').slice(1).join(', ') || G.name), look: face(LK[1]) }) : 'narr';
    const lines = [['narr', at ? G.rep + ' of the ' + G.name + ' has a table at ' + place + ', and someone from the group sits a step back from it, arms folded.' : G.rep + ' of the ' + G.name + ' is waiting, and someone from the group is standing a step behind, arms folded.'],
      [rep, NOTICE[st]], [rep, C.ask], [dis, C.dis[1]], ['@think', 'They both want the same district safe. They don\'t agree on what you are to them.'],
      ['choice', KEYS4.map((k, n) => ({ t: '"' + OPTS[gid][n] + '"', fx: () => { R()[gid] = { k, sh: shifts(), st }; },
        reply: k === 'contact' ? [[rep, 'Good. I\'ll give your name out tonight.'], [dis, '(says nothing, and walks off first)']] : k === 'fair' ? [[rep, 'That\'s... fair. Less than I hoped.'], [dis, 'That\'s the right answer. Sorry, ' + G.rep.split(' ')[0] + '.']] : k === 'both' ? [[dis, 'You want me at the table?'], [rep, '(a long breath) Fine. Both of us. Next meeting.']] : [[dis, 'See? That\'s what I was afraid of.'], [rep, '(carefully) That\'s... not what we asked for, officer.'], ['@think', 'Not yours to offer. You heard it as soon as you said it.']] }))]];
    H.dialogue(lines, () => { const r = R()[gid]; if (!r) return; const o = CHOICE[r.k], g = grp(d), cl = (v) => Math.max(0, Math.min(100, v)); g.v[i] = cl(g.v[i] + o.mine); g.v[1 - i] = cl(g.v[1 - i] + o.other);
      if (H.award) H.award(o.rp, 'courted by the ' + G.short); if (H.stat) H.stat('courted'); if (H.buzz) H.buzz('ok'); r.word = 0; if (H.saveS) H.saveS(); }, { kicker: G.name.toUpperCase() + ' · ' + RENOWN[3].toUpperCase(), focus: at || undefined, ts: { kind: 'talk', place, mood: 'tense', cast: {} } }); }
  // after it, the same shift: each of them has a word about what you said
  function after(gid, who, at) { const d = +gid[0], i = gid[1] === 'a' ? 0 : 1, G = GROUPS[d][i], C = COURT[gid], c = R()[gid], dn = C.dis[0].split(',')[0];
    const LK = looks(gid), sp = who ? (H.sayAs ? H.sayAs('crt' + gid, { name: dn, icon: G.icon, role: cap(C.dis[0].split(', ').slice(1).join(', ') || G.name), look: face(LK[1]) }) : 'narr') : (H.sayAs ? H.sayAs('grp' + d + (i ? 'b' : 'a'), { name: G.rep, icon: G.icon, role: G.name, look: face(LK[0]) }) : 'narr');
    H.dialogue([[sp, AFTER[c.k][who](G, /^Mr\. \S+$/.test(dn) ? dn : dn.replace(/^(Mrs\.|Mr\.|Attorney) /, '').split(' ')[0])]], () => {}, { kicker: G.name.toUpperCase(), focus: at, ts: { kind: 'talk', place: C.in, mood: 'quiet', cast: {} } }); }
  // the two of them at a table in the group's own room, from the cue until the end of the shift you answered
  let pend = null;
  SEATS.push((I, lot) => { const gid = Object.keys(COURT).find((g) => COURT[g].in === (lot && lot.name) && ((pend === g && ready(g)) || (R()[g] && R()[g].sh === shifts()))); if (!gid) return null; const d = +gid[0], i = gid[1] === 'a' ? 0 : 1, G = GROUPS[d][i], C = COURT[gid], L = looks(gid), pl = PLANS[I.key], w = pl ? pl.plan[0].length : 18, h = pl ? pl.plan.length : 12;
    const go = (who) => function () { if (R()[gid]) after(gid, who, [this.x, this.y]); else scene(gid, C.in, [this.x, this.y]); };
    let tc = [Math.floor(w / 2), Math.floor(h / 2)]; if (pl) { const r0 = pl.plan.findIndex((row, r) => r > 0 && /[Tt]/.test(row)); if (r0 > 0) tc = [pl.plan[r0].search(/[Tt]/), r0]; } /* at the room's first table */
    return [{ id: 'crt_rep' + gid, name: G.rep, icon: G.icon, look: L[0], at: [[tc[0] + 1, tc[1]], [tc[0], tc[1] + 1], [tc[0] - 1, tc[1]]], act: go(0) }, { id: 'crt_dis' + gid, name: C.dis[0].split(',')[0], icon: G.icon, look: L[1], at: [[tc[0] - 1, tc[1]], [tc[0], tc[1] - 1], [tc[0] + 1, tc[1] + 1]], act: go(1) }]; });
  let shownSh = -1;
  function tick() { const W = H.W && H.W(); if (!W || W.did == null || !GROUPS[W.did]) return; const d = W.did, now = shifts(), r = R();
    // the choice comes back, once, the next shift in that district: a word in the margin of your day, through the pacing director
    ['a', 'b'].forEach((x) => { const gid = d + x, c = r[gid]; if (c && c.word === 0 && now > c.sh) { c.word = now; const i = x === 'a' ? 0 : 1, G = GROUPS[d][i]; if (H.beat) H.beat(() => H.jot('🏛 ' + CHOICE[c.k].word(G, GROUPS[d][1 - i])), { after: 20, key: 'crt' + gid }); if (H.saveS) H.saveS(); } });
    { const C0 = H.cues && H.cues(); if (C0 && C0.drop) C0.list.filter((c) => /^crt_\d[ab]$/.test(c.id) && r[c.id.slice(4)]).forEach((c) => C0.drop(c)); } /* answered: the door cue goes */
    if (shownSh === now || Object.keys(r).some((k) => r[k].sh === now) || Object.keys(S.ccr || {}).some((k) => S.ccr[k].sh === now)) return; /* nor on a shift a crew courted you (crewcourt.js) */ const C = H.cues && H.cues(); if (!C) return; /* one courting a shift */
    for (const x of ['a', 'b']) { const gid = d + x; if (!ready(gid)) continue; const l = W.lots.find((q) => q.name === COURT[gid].at && q.door); if (!l) continue; const id = 'crt_' + gid; if (C.list.some((c) => c.id === id)) return;
      shownSh = now; const G = GROUPS[d][x === 'a' ? 0 : 1], rm = W.lots.find((q) => q.name === COURT[gid].in && q.door), P = globalThis.__pc;
      if (rm && P && P.enterBuilding) { pend = gid; C.add({ id, x: rm.door[0] + .5, y: rm.door[1] + 1.3, icon: G.icon, label: G.rep + ' wants a word, inside', tag: rm.name, w: 1, ttl: 1e9, seenR: 7, kind: 'look', remember: false, act: () => P.enterBuilding(rm) }); return; } /* they meet in their own room */
      C.add({ id, x: l.door[0] + .5, y: l.door[1] + 1.3, icon: G.icon, label: G.rep + ' wants a word', tag: l.name, w: 1, ttl: 1e9, seenR: 7, kind: 'look', remember: false, act: () => scene(gid, l.name) }); return; } }
  // the journal's faction rows (rec 62): who courts you, how far along, and what it gets you
  function rows() { const out = []; for (const gid in COURT) { const d = +gid[0], G = GROUPS[d][gid[1] === 'a' ? 0 : 1], n = renown(S, gid), c = R()[gid]; if (!n && !c) continue;
    out.push({ gid, icon: G.icon, name: G.name, renown: n, word: RENOWN[n], how: c ? ({ contact: 'their contact', fair: 'there when they call', both: 'heard both sides', slip: 'promised too much' })[c.k] : null }); } return out; }
  return { tick, scene, rows, ready, after };
}

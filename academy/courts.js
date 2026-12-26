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
import { GROUPS } from './groups.js';
import { styles } from './playstyle.js';

// [district, which group (0, 1)]: the styles it courts, where its representative waits, the member who disagrees and
// what they say, and what the representative asks of you
export const COURT = {
  '0a': { st: ['driver', 'book'], at: 'Downtown Transit Center', dis: ['Arlo Bennett, the hardware store', 'Not all of us want an officer at our meetings, Linda. Some of us just want the alarms answered.'], ask: 'We\'d like you to be the officer our members call. One name, one number.' },
  '0b': { st: ['talker', 'community', 'explorer'], at: 'Founders Plaza', dis: ['June Okoye, a volunteer', 'Marcus, the people we serve don\'t trust uniforms. Some of them won\'t come near us if we bring one in.'], ask: 'Come with us on a Tuesday night walk. People sleeping out talk to you. They don\'t talk to most officers.' },
  '1a': { st: ['talker', 'book'], at: 'Maple Court', dis: ['Mr. Petrakis, building C', 'Gloria, half of building C called the police on the other half last month. Whose officer will they be?'], ask: 'Be the officer who comes to our tenants\' meetings. Explain things. Follow up.' },
  '1b': { st: ['driver', 'community'], at: 'Eastside Plaza', dis: ['Tanya Bell, a crossing parent', 'Dana, some of our kids\' parents don\'t want a cruiser at the school every morning. It scares them.'], ask: 'Be the officer at drop-off. Our kids know your car already.' },
  '2a': { st: ['driver', 'observer'], at: 'Riverwalk', dis: ['Nell Ochoa, the bait stand', 'Tom, the tourists aren\'t the whole river. Some of us were here before the Riverwalk had a name.'], ask: 'The merchants would like you as our contact. Pickpockets, the boardwalk, the weekend crowds.' },
  '2b': { st: ['community', 'talker', 'explorer'], at: 'Riverside Marina', dis: ['Earl Whitlock, forty years on the docks', 'Mae, I don\'t care how nice they are. A cop at the market table is still a cop at the market table.'], ask: 'Come sit at the old-timers\' table on market day. Learn the names. We\'ll teach you the river.' },
  '3a': { st: ['driver', 'observer'], at: 'Eastline Rail Yard', dis: ['Deb Kowalski, the scrap yard', 'Richard, the big yards want a private cop. The small ones just want the same answer as everybody.'], ask: 'The owners want you as our alarm contact. You get there first and you see what\'s missing.' },
  '3b': { st: ['talker', 'community', 'explorer'], at: 'Millworker Row', dis: ['Tito Alvarez, a welder', 'Sal, the last time the hall trusted a cop, it was 1991 and they walked us off the line.'], ask: 'Come to a hall meeting. Hear what a plant dispute looks like from our side, before you\'re called to one.' },
  '4a': { st: ['book', 'observer'], at: 'Justice Plaza', dis: ['Attorney Rafael Soto, the public defender\'s office', 'Joan, the bar is not one bar. The prosecutors will want this officer too. That\'s the problem.'], ask: 'The bar would like you to speak at our lunch about clean stops and clean reports. Your reports hold up.' },
  '4b': { st: ['talker', 'driver'], at: 'Magnolia Terrace', dis: ['Mrs. Ida Banks, the corner house', 'Otis, some of us remember when the police only came to the Terrace for one reason.'], ask: 'Be the officer the Terrace calls. Quick and kind. That\'s all we ask.' } };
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
  function scene(gid, place) { const d = +gid[0], i = gid[1] === 'a' ? 0 : 1, G = GROUPS[d][i], O = GROUPS[d][1 - i], C = COURT[gid], st = courted(S, gid)[0];
    const rep = H.sayAs ? H.sayAs('grp' + d + (i ? 'b' : 'a'), { name: G.rep, icon: G.icon, role: G.name }) : 'narr', dis = H.sayAs ? H.sayAs('crt' + gid, { name: C.dis[0].split(',')[0], icon: G.icon, role: cap(C.dis[0].split(', ').slice(1).join(', ') || G.name) }) : 'narr';
    const lines = [['narr', G.rep + ' of the ' + G.name + ' is waiting, and someone from the group is standing a step behind, arms folded.'],
      [rep, NOTICE[st]], [rep, C.ask], [dis, C.dis[1]], ['@think', 'They both want the same district safe. They don\'t agree on what you are to them.'],
      ['choice', KEYS4.map((k, n) => ({ t: '"' + OPTS[gid][n] + '"', fx: () => { R()[gid] = { k, sh: shifts(), st }; },
        reply: k === 'contact' ? [[rep, 'Good. I\'ll give your name out tonight.'], [dis, '(says nothing, and walks off first)']] : k === 'fair' ? [[rep, 'That\'s... fair. Less than I hoped.'], [dis, 'That\'s the right answer. Sorry, ' + G.rep.split(' ')[0] + '.']] : k === 'both' ? [[dis, 'You want me at the table?'], [rep, '(a long breath) Fine. Both of us. Next meeting.']] : [[dis, 'See? That\'s what I was afraid of.'], [rep, '(carefully) That\'s... not what we asked for, officer.'], ['@think', 'Not yours to offer. You heard it as soon as you said it.']] }))]];
    H.dialogue(lines, () => { const r = R()[gid]; if (!r) return; const o = CHOICE[r.k], g = grp(d), cl = (v) => Math.max(0, Math.min(100, v)); g.v[i] = cl(g.v[i] + o.mine); g.v[1 - i] = cl(g.v[1 - i] + o.other);
      if (H.award) H.award(o.rp, 'courted by the ' + G.short); if (H.stat) H.stat('courted'); if (H.buzz) H.buzz('ok'); r.word = 0; if (H.saveS) H.saveS(); }, { kicker: G.name.toUpperCase() + ' · ' + RENOWN[3].toUpperCase(), ts: { kind: 'talk', place, mood: 'tense', cast: {} } }); }
  let shownSh = -1;
  function tick() { const W = H.W && H.W(); if (!W || W.did == null || !GROUPS[W.did]) return; const d = W.did, now = shifts(), r = R();
    // the choice comes back, once, the next shift in that district: a word in the margin of your day, through the pacing director
    ['a', 'b'].forEach((x) => { const gid = d + x, c = r[gid]; if (c && c.word === 0 && now > c.sh) { c.word = now; const i = x === 'a' ? 0 : 1, G = GROUPS[d][i]; if (H.beat) H.beat(() => H.jot('🏛 ' + CHOICE[c.k].word(G, GROUPS[d][1 - i])), { after: 20, key: 'crt' + gid }); if (H.saveS) H.saveS(); } });
    if (shownSh === now || Object.keys(r).some((k) => r[k].sh === now)) return; const C = H.cues && H.cues(); if (!C) return; /* one courting a shift */
    for (const x of ['a', 'b']) { const gid = d + x; if (!ready(gid)) continue; const l = W.lots.find((q) => q.name === COURT[gid].at && q.door); if (!l) continue; const id = 'crt_' + gid; if (C.list.some((c) => c.id === id)) return;
      shownSh = now; const G = GROUPS[d][x === 'a' ? 0 : 1]; C.add({ id, x: l.door[0] + .5, y: l.door[1] + 1.3, icon: G.icon, label: G.rep + ' wants a word', tag: l.name, w: 1, ttl: 1e9, seenR: 7, kind: 'look', remember: false, act: () => scene(gid, l.name) }); return; } }
  // the journal's faction rows (rec 62): who courts you, how far along, and what it gets you
  function rows() { const out = []; for (const gid in COURT) { const d = +gid[0], G = GROUPS[d][gid[1] === 'a' ? 0 : 1], n = renown(S, gid), c = R()[gid]; if (!n && !c) continue;
    out.push({ gid, icon: G.icon, name: G.name, renown: n, word: RENOWN[n], how: c ? ({ contact: 'their contact', fair: 'there when they call', both: 'heard both sides', slip: 'promised too much' })[c.k] : null }); } return out; }
  return { tick, scene, rows, ready };
}

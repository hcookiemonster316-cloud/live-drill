// Their evening, your seat (owner's calls, 2026-12-26: "Inside as well as outside", "Every playstyle is catered to",
// "Choices fit the call"). A community builder's talk with a regular (styletalk.js) ends in an invitation; here the
// invitation is an evening you can walk into, in the regular's own room, with their people in it:
//   Mr. Delgado's Sunday table in First Light Chapel's fellowship hall (Central),
//   Coach Reyes's fight night at Iron Will Boxing Gym (Eastside),
//   Ms. Johnson's last-day cupcakes in the front hall of Riverside School (Riverside),
//   Lupe's Thursday soup at The Lunch Pail (Industrial Park),
//   Bondsman Ray's block party at The Gavel Grill, Ramos on the grill (Justice Row).
// The shift after the invitation, in that district, a word through the pacing director says it's tonight and the door
// has a cue. Inside, the host greets you the way you answered them (warm, curious, straight: S.thR), two or three
// regulars are at the tables with a word each, and one moment needs an officer: a man pocketing rolls at a free table,
// a father yelling at his eleven-year-old in the ring, a girl nobody has picked up, a laid-off rail worker who won't
// take a bowl, two lawyers arguing over your report. Four answers written for that moment: two an officer can stand
// behind, one that half works, and one plausible slip a well-meaning cadet might make (searching a guest's pockets,
// hands on a father, walking a child off campus, charity out loud, changing a filed report). The guests answer it
// in the room, the host closes the evening, and the question it leaves (cliff.js ev_*) is answered by the host the
// next shift, the way your answer sent it.
// Loop: the city remembers -> your career grows. Reads the community talk (S.thDone, S.thR), the groups (S.grp),
// Ramos's review (S.redeem); feeds the host's and guests' trust (S.npc), the district group's standing, RP, the Gazette
// (S.gzB), the hooks, and on the slip at fight night your file (S.cond). Lazy: truths.js loads it; its check rides the
// truths' one-second tick and adds at most one cue. Save key: S.eve (not used anywhere else).
import { SEATS } from './rooms.js';
import { BYNAME, PLANS, SECRETS, STAFF, DETAILS } from './interiors.js';
import { NPCS } from './data.js';
import { GROUPS } from './groups.js';

// First Light Chapel gets its fellowship hall: the sanctuary up front, the long tables and the kitchen behind it
export const HALL = { lot: 'First Light Chapel', key: 'chapelhall', plan: { name: 'First Light Chapel', floor: 'wood', floor2: 'tile', rug: '#7f1d1d', wall: '#d8d0bf', blurb: 'The sanctuary up front, and behind it the fellowship hall: folding tables, a kitchen, and Sunday dinner for whoever comes.', plan: [
  '##1##1##2##1##1###',
  '#^...&.aaa.&.....#',
  '#pppppp...pppppp.#',
  '#................#',
  '#pppppp...pppppp.#',
  '####_#######_#####',
  '#gwwF..........*.#',
  '#....T.T.T.T.T...#',
  '#....h.h.h.h.h...#',
  '#................#',
  '#ccc.T.T.T.T.T.*.#',
  '#P...h.h.h.h.h.?P#',
  '########D#########'] },
  spots: [['The Kitchen Calendar', 'Every Sunday this year has a name in the box: whose cart cooks. March has one name crossed out, PELLERIN BAKERY, and written in again in another hand.'],
    ['The Coat Hooks', 'Twelve hooks by the hall door. A brass plate over them: GIVEN BY THE FRIDAY MARKET CART OWNERS, 1979.']],
  detail: ['board', 'A hand-lettered sign over the serving window: NOBODY EATS ALONE ON SUNDAY. Somebody has added, smaller, AND NOBODY WASHES ALONE EITHER.'] };
BYNAME[HALL.lot] = HALL.key; PLANS[HALL.key] = HALL.plan; SECRETS[HALL.key] = HALL.spots.map((x) => x.slice()); DETAILS[HALL.key] = HALL.detail; if (!STAFF[HALL.key]) STAFF[HALL.key] = [STAFF.church[0], STAFF.church[1]];

const L = (sex, shirt, pants, hair, skin, x) => Object.assign({ sex, shirt, pants, hair, skin }, x || {});
// each evening: district, room, the host and where they stand, how they greet the answer you gave (w, c, s), what
// they point you at, the person the moment is about, the guests ([regular or a new face, where, a word before, a word
// after: good, mixed, slip]), the moment, four answers ([text, grade, the room's reply]), and how the host closes it
export const EVE = {
  delgado: { d: 0, at: 'First Light Chapel', title: 'The Sunday Table', tn: 'Sunday table', grp: '0b', hostAt: [2, 9],
    greet: { w: 'Napkins! You remembered. Put them by the mustard and sit anywhere. The chair waits.', c: 'You asked who comes. Look around. Everybody who has nobody on Sunday. Sit anywhere.', s: 'On shift? Then this is your break. Sit, eat. The radio will find you.' },
    job: 'The man at the far end, the gray coat. Every roll that comes by goes in his pockets. I don\'t want a scene. I want him fed.',
    who: { id: 'ev_lyle', name: 'Lyle Pellerin', icon: '🧥', role: 'At the end of the table', at: [13, 11], look: L('m', '#6b7280', '#374151', '#d1d5db', '#e0b48f', { top: 'jacket' }), wait: '(he nods at you and keeps his coat buttoned)' },
    guests: [['okafor', [5, 8], 'I bring books. Nobody eats books, he says. Somebody reads them after dessert.', { good: 'That was kind. Lyle\'s wife used to bring the rye. I should have noticed.', mixed: 'He left early. He never leaves early.', slip: 'In front of everyone, officer. In front of everyone.' }],
      ['pruitt', [9, 8], 'Thirty Sundays at this table, never once in uniform. You\'re braver than me.', { good: 'Good. Most of the work here is passing bread.', mixed: 'Half right. He\'ll be back or he won\'t.', slip: 'I\'d have done the same at your age. I\'d have been wrong too.' }]],
    set: [['narr', 'Folding tables end to end under the hall lights. At the far end a man eats with his coat buttoned, and a dinner roll goes into his left pocket while he watches the door.'], ['$who', 'Officer. I put something in the jar. I did.'], ['@think', 'A free table. Nobody is owed anything here. Something else is going on.']],
    opts: [['Pass him the bread basket and sit down beside him.', 'good', [['$who', '(a long while later) I sleep in the Buick on Palmetto Row. Since March. The rolls are for Tuesday.']]],
      ['Ask Mr. Delgado quietly whether he knows the man.', 'good', [['delgado', 'Lyle Pellerin. His wife ran the bakery cart thirty years. She died in March. He hasn\'t missed a Sunday.']]],
      ['Tell him the leftovers go home in boxes at the end.', 'mixed', [['$who', 'Boxes. Right. (he stops, but he keeps the coat buttoned, and he\'s gone before dessert)']]],
      ['Ask him, kindly, to empty his pockets on the table.', 'slip', [['narr', 'Six rolls, one by one, in front of the whole table. Nobody says anything.'], ['delgado', 'Officer. It\'s bread.'], ['@think', 'Nobody called you. It\'s a free table, and you made it a stop.']]]],
    close: { good: 'He ate. First time since March he ate here instead of saving it. Come next Sunday.', mixed: 'He\'ll come back. He always comes back. I think.', slip: 'I asked for him to be fed. Not counted. Go on, eat something.' },
    gz: ['The Sunday table', 'Mr. Delgado\'s Sunday table fed sixty-one at First Light Chapel. A cadet in uniform passed the bread.'] },
  reyes: { d: 1, at: 'Iron Will Boxing Gym', title: 'Fight Night', tn: 'fight night', grp: '1b', hostAt: [12, 8],
    greet: { w: 'You came to work the door. Dez is on it with you. Tickets in the coffee can, and don\'t let him in free.', c: 'You asked about the roof. Look up. Buckets gone, tarp up. Tonight buys the shingles.', s: 'Your break, your call. Stand by the ring. The kids notice who shows up.' },
    job: 'Round two is Mateo Ruiz. Eleven. His dad drove in for it and he\'s in the second row. Keep an eye on that.',
    who: { id: 'ev_vruiz', name: 'Luis Ruiz', icon: '🧢', role: 'Second row, on his feet', at: [13, 5], look: L('m', '#1e3a8a', '#1f2937', '#111827', '#a26a42', { cap: '#dc2626' }), wait: '(he doesn\'t look away from the ring) That\'s my boy. Round two.' },
    guests: [['ev_mateo', [6, 5], '(bouncing on his toes in the corner) Is my dad still standing up?', { good: 'He saw my left! Did you see my left?', mixed: 'He didn\'t say anything. He just watched.', slip: 'Where\'s my dad? Coach, where did my dad go?' }, { name: 'Mateo Ruiz', icon: '🥊', role: 'Round two, red corner', look: L('m', '#dc2626', '#111827', '#111827', '#a26a42', { kid: 1 }) }],
      ['dez', [7, 10], 'I\'m on the door. You\'re on the door. Coach says that means I pay. I\'m not paying.', { good: 'That dad sat down. Huh. Nobody gets that guy to sit down.', mixed: 'He\'s still mad. You can see it from the door.', slip: 'Everybody saw that. The whole second row.' }],
      ['kim', [16, 8], 'I gave the soap for the raffle. Forty boxes. Coach says it is a strange prize. It is a good prize.', { good: 'Good. A father should watch, not shout.', mixed: 'Quiet is better than shouting. A little.', slip: 'Hm. Too much, officer. Too much hand.' }]],
    set: [['narr', 'The ring lights, the bleachers full of families. In the second row a man is on his feet, and every punch his son throws, he throws one too.'], ['$who', 'Hands up! HANDS UP! What did we practice? You\'re embarrassing me, Mateo!'], ['narr', 'In the ring, Mateo keeps looking at the stands instead of the other kid. Coach Reyes looks at you.']],
    opts: [['Stand beside him and watch the round with him.', 'good', [['$who', '(he sits down, slowly) He drops his left. He always drops his left.'], ['@think', 'He went from yelling to watching. Mateo saw it.']]],
      ['Ask Coach Reyes to call time and check on Mateo.', 'good', [['reyes', 'Time! (he kneels at the ropes, then comes back) Kid says his dad drove four hours today. He wants him to see one good round.']]],
      ['Tell him to keep it down or wait out in the lot.', 'mixed', [['$who', 'Fine. (he stays, arms folded, and says nothing for three rounds)']]],
      ['Take him by the arm and walk him out to his car.', 'slip', [['$who', 'Get your hand off me! I\'m his FATHER!'], ['@think', 'He was loud, not a danger to anyone. You had no reason to put hands on him.']]]],
    close: { good: 'Three rounds and the kid kept his hands up. That\'s fight night. Come back next month.', mixed: 'The kid finished. That\'s something. His dad, I don\'t know.', slip: 'I asked you to keep an eye on it, not to put a hand on it. The kid left with his mother.' },
    gz: ['Fight night pays for a roof', 'Iron Will\'s fight night sold out the bleachers and paid for the gym\'s new shingles. Nobody fought. Eleven-year-old Mateo Ruiz went three rounds.'],
    file: { what: 'Took a parent by the arm at Iron Will fight night with no cause to.', out: 'Citizen complaint, counseled.' } },
  johnson: { d: 2, at: 'Riverside School', title: 'The Last Day Party', tn: 'last day party', grp: '2b', hostAt: [12, 9],
    greet: { w: 'Chocolate on the left, vanilla on the right. The Peralta twins are already on their second.', c: 'Two hundred and six across this morning. Count with me. Two hundred and five went home.', s: 'Radio\'s quiet? Then you\'re mine for an hour. Hand these out.' },
    job: 'That\'s the one who didn\'t go home. Nia Porter, second grade. Her mother is late every Friday. Today is the last day.',
    who: { id: 'ev_nia', name: 'Nia Porter', icon: '🎒', role: 'Second grade, waiting', at: [3, 9], look: L('f', '#f472b6', '#1e3a8a', '#111827', '#5a3620', { kid: 1 }), wait: '(she has her backpack on, and a cupcake in her lap she hasn\'t touched)' },
    guests: [['miguel', [15, 9], 'I bless the last day every year. It\'s mostly frosting. I bless the frosting.', { good: 'You sat with her. That\'s the whole sermon, really.', mixed: 'The office will sort the paper. I hope it sorts it kindly.', slip: 'You meant well. Meaning well isn\'t always a reason.' }],
      ['gus', [17, 11], 'My grandson crossed with her for six years. Ms. Johnson knows every one of them.', { good: 'There. That\'s how you learn a street. One kid at a time.', mixed: 'A report. Huh. Her mother will hate that.', slip: 'Off the grounds with a stranger? Even a cop? Not with my grandson.' }]],
    set: [['narr', 'The front hall smells like frosting. Against the lockers a girl sits with her backpack still on, a cupcake in her lap she hasn\'t touched.'], ['$who', 'My mom comes at four. It\'s four twenty. The office clock is fast, Ms. Johnson says.'], ['@think', 'Twenty minutes late, on the last day, with a crossing guard and a school office right here.']],
    opts: [['Sit with her and count the cupcakes that are left.', 'good', [['$who', '(counting) ...eleven, twelve. Mom! That\'s my mom!'], ['narr', 'A woman in a work apron runs the length of the hall.']]],
      ['Ask the front office to call the numbers on her card.', 'good', [['johnson', 'The office got her aunt. Her mother\'s bus broke down on the bridge. She\'s walking.'], ['narr', 'At four thirty-five a woman in a work apron runs the length of the hall.']]],
      ['Radio it in to dispatch as a child left at school.', 'mixed', [['narr', 'Dispatch logs it. At four thirty-five a woman in a work apron runs up the hall, and stops when she sees your radio.']]],
      ['Ask if she knows the way home, and walk her there.', 'slip', [['johnson', 'Officer. You don\'t walk a child off this campus without a parent. Not even you.'], ['@think', 'Well meant. Not yours to decide, and her mother would have come to an empty hall.']]]],
    close: { good: 'Two hundred and six. They all went home. Come back in August, they\'ll all be taller.', mixed: 'She\'s home. There\'s paper now, too. That part I don\'t like.', slip: 'I know you meant it kindly. Here. Take a vanilla. Think about it.' },
    gz: ['Two hundred and six', 'Riverside School\'s crossing guard handed out a cupcake to every child she walked across this year. Two hundred and six. A cadet helped count.'] },
  lupe: { d: 3, at: 'The Lunch Pail', title: 'Thursday Soup', tn: 'Thursday soup', grp: '3b', hostAt: [9, 5],
    greet: { w: 'Here\'s your ladle. Small scoops. Big scoops make people shy about seconds.', c: 'You asked how many. Count again tonight. The rail yard cut the late shift.', s: 'On your break? Then eat. That counts as helping.' },
    job: 'The young one by the door. Rail yard jacket. He\'s been in line three times and walked out three times.',
    who: { id: 'ev_eli', name: 'Eli Navas', icon: '🦺', role: 'By the door, rail yard jacket', at: [14, 9], look: L('m', '#ea580c', '#1f2937', '#78350f', '#e0b48f', { top: 'jacket' }), wait: '(he steps aside to let someone past, for the third time)' },
    guests: [['gerald', [5, 2], 'I wash, she cooks. I\'ve washed four hundred bowls tonight. I counted the words for it. "Dishes."', { good: 'Kid\'s holding a ladle. Look at that. Lupe, he\'s doing big scoops.', mixed: 'He ate it on the corner. I saw from the window.', slip: 'Nobody pays out loud in here. Nobody.' }],
      ['ev_sal', [5, 7], 'Sal Romano, the union hall. Forty-six tonight. In 1991 it was two hundred, and Lupe\'s mother fed every one.', { good: 'Navas. Walt Navas\'s boy? Tell him to come to the hall Monday. There\'s a fund.', mixed: 'He\'ll come back or he won\'t. Proud runs in that yard.', slip: 'You did a nice thing, loud. In this room that\'s two different things.' }, { name: 'Sal Romano', icon: '🔧', role: 'Millworkers Union Hall', look: L('m', '#57534e', '#1f2937', '#9ca3af', '#c68e63') }]],
    set: [['narr', 'Steam off the pots, forty people at the booths. By the door a young man in a rail yard jacket holds his wallet like it\'s the problem.'], ['$who', 'I can pay. I\'m not... I can pay. They just cut the late shift, that\'s all.'], ['@think', 'Pay what you can. Tonight he can\'t, and he won\'t say it in front of a room.']],
    opts: [['Ask him to help you ladle until the line is done.', 'good', [['$who', '...Small scoops? (he takes the apron) Okay. Yeah. Okay.'], ['narr', 'An hour later he eats standing up behind the counter, the way the cooks do.']]],
      ['Take your bowl over and sit down at his table.', 'good', [['$who', '(after a while) My dad worked the yard thirty years. He\'d hate seeing me in this line.']]],
      ['Tell him nobody here is counting who pays what.', 'mixed', [['$who', 'Everybody\'s counting. (he takes a bowl to go, and leaves)']]],
      ['Pay for his bowl out loud, so he knows it\'s covered.', 'slip', [['narr', 'The room goes quiet. A spoon stops.'], ['$who', 'I said I can pay.'], ['lupe', 'Officer. Pay what you can means nobody watches.']]]],
    close: { good: 'Forty-six bowls. Not one person left hungry. That\'s Thursday. Come back.', mixed: 'He ate. Standing on a corner, but he ate.', slip: 'Your heart\'s fine. Your voice was too loud. Eat. Next Thursday, quieter.' },
    gz: ['Thursday soup', 'The Lunch Pail served forty-six bowls of pay-what-you-can soup the night the rail yard cut its late shift.'] },
  ray: { d: 4, at: 'The Gavel Grill', title: 'The Block Party', tn: 'block party', grp: '4a', hostAt: [9, 5],
    greet: { w: 'You came! Good. Stay off the grill. Ramos is in back setting things on fire.', c: 'You asked if they get along. Watch. The lawyers are already arguing about one of your reports.', s: 'The radio let you go? Miracle. Grab a hot dog before Ramos seasons them.' },
    job: 'Soto and Liu have been at it since the mustard. They want the officer who wrote it. That\'s you.',
    who: { id: 'ev_soto', name: 'Attorney Rafael Soto', icon: '⚖', role: 'The public defender\'s office', at: [4, 7], look: L('m', '#e5e7eb', '#1f2937', '#111827', '#a26a42', { tie: '#7f1d1d' }), wait: 'Officer. Your Court Street stop. Got a minute?' },
    guests: [['ev_liu', [8, 7], 'Joan Liu, the courthouse bar. Don\'t let him cross-examine you over a hot dog. He does it to everyone.', { good: 'See, Rafael? Clean. Told you.', mixed: 'Thanks. Though I\'d rather the judge said it.', slip: 'Never change the original. Write a supplement. Always.' }, { name: 'Attorney Joan Liu', icon: '⚖', role: 'Courthouse Bar', look: L('f', '#1e3a8a', '#1f2937', '#111827', '#f1c9a5') }],
      ['ramos', [5, 2], null, { good: 'Heard that from the grill. Good answer. Hot dog?', mixed: 'Lawyers. Never pick a side at a party. Hot dog?', slip: 'You don\'t refile at a picnic, cadet. Hot dog. Eat it.' }],
      ['moore', [15, 9], 'The cat is on the judge\'s chair again. Nobody moves the cat.', { good: 'Soto wrote something down. That\'s a compliment, from him.', mixed: 'You picked a side. They\'ll both remember which.', slip: 'Bailiffs hear everything. That one I wish I hadn\'t.' }]],
    set: [['narr', 'The Gavel Grill with the doors propped open, bondsmen and clerks at the booths. Attorney Soto and Attorney Joan Liu have a report on the table between them. Yours.'], ['$who', 'Your Court Street stop. You wrote the time you called for backup. You didn\'t write when it got there.'], ['ev_liu', 'It doesn\'t matter, Rafael. The search was consent. Officer, tell him it doesn\'t matter.'], ['@think', 'A party, two lawyers, one of your reports, and a case that isn\'t over.']],
    opts: [['It\'s in my supplement. Ask for it through the office.', 'good', [['$who', 'There\'s a supplement? (he writes it on a napkin) Monday, then.'], ['ev_liu', 'See?']]],
      ['Ask me on the record, Counselor. Not over a hot dog.', 'good', [['$who', '(laughs) Fair. Subpoena it is.'], ['ev_liu', 'He\'ll do it, too.']]],
      ['She\'s right. The backup time doesn\'t change a thing.', 'mixed', [['$who', 'That\'s for the judge to say, officer. Not you.'], ['ev_liu', '(quietly) Thanks. Don\'t do that again.']]],
      ['I\'ll add the arrival time tonight and refile it.', 'slip', [['$who', 'Change a filed report? Because I asked? (he puts his hot dog down)'], ['@think', 'A report changes by a supplement, through the office. Not at a party because a lawyer asked.']]]],
    close: { good: 'Look at that. A lawyer and a bondsman at the same table and nobody sued. Best block party in years.', mixed: 'Next year, stay out of their fights. Eat the hot dogs.', slip: 'Kid, I post bail for a living. Even I know you don\'t touch a filed report.' },
    gz: ['Justice Row block party', 'Bondsmen, lawyers and clerks shared one grill at the Gavel Grill\'s block party. Officer Ramos cooked. The cat sat on the judge\'s chair.'] } };
// what Ramos says from the grill, by how his review went (redeem.js)
const RAMOS = { ready: 'Back on patrol, still on the grill. Ray says it\'s seasoned. It\'s burnt.', van: 'I train the new van drivers now. None of them can grill either.', notyet: 'The board said next year. This year, hot dogs.', none: 'Transport van all week, grill all afternoon. Hungry?' };
export const GRADES = ['good', 'mixed', 'slip'];
const PAY = { good: [30, 2, 4], mixed: [20, 1, 1], slip: [5, 0, -3] }; // RP, the host's trust, the group's standing
export const HOST = (id) => NPCS.find((n) => n.id === id);
const shiftNow = (S0) => { const P = globalThis.__pc; return P && P.MEM && P.MEM.shiftNo != null ? P.MEM.shiftNo : ((S0 || {}).stat || {}).shifts || 0; };
export const invited = (S0, id) => ((S0 || {}).thDone || {})[id + ':sty_community'] != null;

export function installEvenings(H) {
  const S = H.S, R = () => (S.eve = S.eve || {}), HK = () => H.arcs && H.arcs.hooks, st = (id) => (R()[id] = R()[id] || {});
  const tone = (id) => { const t = (S.thR || {})[id + ':sty_community']; return t === 'w' || t === 'c' ? t : 's'; };
  const due = (id) => { const s = R()[id]; return !!s && s.o != null && s.k == null && shiftNow(S) > s.o; };
  const tonight = (id) => { const s = R()[id]; return !!s && s.k != null && s.sh === shiftNow(S); }; /* they're still there the rest of the shift */
  const who = (E, id, x) => { if (/^ev_/.test(id)) { const p = id === E.who.id ? E.who : (x || {}); return H.sayAs ? H.sayAs(id, { name: p.name, icon: p.icon, role: p.role }) : id; } return id; };
  const sub = (E, lines) => lines.map((l) => [l[0] === '$who' ? who(E, E.who.id) : /^ev_/.test(l[0]) ? who(E, l[0], (E.guests.find((g) => g[0] === l[0]) || [])[4]) : l[0], l[1]]);
  const ts = (E) => ({ kind: 'talk', place: E.at, mood: 'warm', cast: { [E.who.id]: { name: E.who.name, want: 'to get through the evening', fears: 'being the one everybody looks at', hides: E.who.id === 'ev_soto' ? 'that he already has the backup log' : 'how hard this week was' } } });
  const kick = (E) => HOST(Object.keys(EVE).find((k) => EVE[k] === E)).name.toUpperCase() + ' · ' + E.title.toUpperCase();
  // 1. the host: a greeting that remembers your answer, and the one thing they need you to see
  function greet(id, at) { const E = EVE[id], s = st(id);
    if (s.k != null) { H.dialogue([[id, E.close[s.g]]], () => {}, { kicker: kick(E), focus: at, ts: ts(E) }); return; }
    const lines = [[id, E.greet[tone(id)]], [id, E.job]]; if (s.a == null) { s.a = shiftNow(S); if (H.saveS) H.saveS(); }
    H.dialogue(lines, () => { if (H.buzz) H.buzz('tap'); }, { kicker: kick(E), focus: at, ts: ts(E) }); }
  // 2. the moment: four answers written for it
  function moment(id, at) { const E = EVE[id], s = st(id);
    if (s.k != null) { H.dialogue(sub(E, [['$who', ({ good: '(he nods to you, and it\'s a different nod)', mixed: '(a glance, and then away)', slip: '(he doesn\'t look at you)' })[s.g]]]), () => {}, { kicker: kick(E), focus: at, ts: ts(E) }); return; }
    if (s.a == null) { H.dialogue(sub(E, [['$who', E.who.wait]]), () => {}, { kicker: kick(E), focus: at, ts: ts(E) }); return; } /* the host hasn't pointed you here yet */
    const lines = sub(E, E.set).concat([['choice', E.opts.map((o, k) => ({ t: id === 'ray' ? '"' + o[0] + '"' : o[0], keepT: id === 'ray' ? undefined : 1 /* what you do, not what you say */, fx: () => { s.k = k; s.g = o[1]; }, reply: sub(E, o[2]) }))]]);
    H.dialogue(lines, () => { if (s.k == null) return; finish(id); H.dialogue([[id, E.close[s.g]]], () => {}, { kicker: kick(E), ts: ts(E) }); }, { kicker: kick(E), focus: at, ts: ts(E) }); }
  function finish(id) { const E = EVE[id], s = st(id), [rp, tr, gv] = PAY[s.g]; s.sh = shiftNow(S);
    S.npc = S.npc || {}; if (tr) S.npc[id] = (S.npc[id] || 0) + tr;
    const d = +E.grp[0], i = E.grp[1] === 'a' ? 0 : 1, G = (S.grp = S.grp || {}); G[d] = G[d] || { v: [50, 50], met: 0, last: [0, 0] }; G[d].v[i] = Math.max(0, Math.min(100, G[d].v[i] + gv));
    if (s.g === 'good' && E.gz) { const Z = (S.gzB = S.gzB || []); if (!Z.some((x) => x[0] === E.gz[0])) { Z.push(E.gz.slice()); while (Z.length > 3) Z.shift(); } }
    if (s.g === 'slip' && E.file) { const c = S.cond = S.cond || {}; c.standing = Math.max(0, (c.standing == null ? 70 : c.standing) - 4); (c.file = c.file || []).push({ id: 'eve_' + id, kind: 'complaint', sev: 1, what: E.file.what, owned: true, ans: 'owned', out: E.file.out, sh: s.sh, when: Date.now() }); }
    if (H.award) H.award(rp, HOST(id).name + '\'s ' + E.tn); if (H.stat) H.stat('eveHosted'); if (H.buzz) H.buzz(s.g === 'slip' ? 'bad' : 'ok');
    const hk = HK(), q = hk && hk.open ? hk.open('ev_' + id, { k: s.k, g: s.g }) : null; if (q && H.beat) H.beat(() => H.jot('❓ ' + q), { after: 6, key: 'evq' + id });
    if (H.saveS) H.saveS(); }
  // 3. the guests: a word each before, and what they make of it after
  function guest(id, g, at) { const E = EVE[id], s = st(id), sp = who(E, g[0], g[4]), gs = (s.gs = s.gs || {});
    let t = s.k != null ? g[3][s.g] : g[0] === 'ramos' ? RAMOS[(S.redeem || {}).rv] || RAMOS.none : g[2];
    H.dialogue([[sp, t]], () => { const k = g[0] + (s.k != null ? ':after' : ''); if (gs[k]) return; gs[k] = 1; if (!/^ev_/.test(g[0])) { S.npc = S.npc || {}; S.npc[g[0]] = (S.npc[g[0]] || 0) + (s.k != null ? 1 : 0); } if (H.award) H.award(5, 'a word at the table'); if (H.saveS) H.saveS(); }, { kicker: kick(E), focus: at, ts: ts(E) }); }
  // the people in the room, on the evening and for the rest of that shift
  SEATS.push((I, lot) => { const id = Object.keys(EVE).find((k) => EVE[k].at === (lot && lot.name)); if (!id || !(due(id) || tonight(id))) return null; const E = EVE[id], h = HOST(id); if (!h) return null;
    const out = [{ id, name: h.name, icon: h.icon, look: h.look, at: E.hostAt, act() { greet(id, [this.x, this.y]); } }, { id: E.who.id, name: E.who.name, icon: E.who.icon, look: E.who.look, at: E.who.at, act() { moment(id, [this.x, this.y]); } }];
    E.guests.forEach((g) => { const n = /^ev_/.test(g[0]) ? g[4] : NPCS.find((x) => x.id === g[0]); if (n) out.push({ id: g[0], name: n.name, icon: n.icon, look: n.look, at: g[1], act() { if (g[0] === 'ev_liu' && st(id).a != null && st(id).k == null) moment(id, [this.x, this.y]); else guest(id, g, [this.x, this.y]); } }); });
    return out; });
  // the invitation becomes an evening: the next shift in that district it's tonight, said once, with a cue at the door
  function tick() { const W = H.W && H.W(), now = shiftNow(S); let ch = false;
    for (const id in EVE) { const s = R()[id]; if (!s && invited(S, id)) { const t = (S.thDone || {})[id + ':sty_community']; st(id).o = t != null ? t : now; ch = true; } }
    for (const id in EVE) { const s = R()[id]; if (!s || s.k == null || s.p || now <= s.sh) continue; s.p = 1; ch = true; const hk = HK(), out = hk && hk.event ? hk.event('eve:' + id) : []; (out || []).forEach((a) => { if (H.beat) H.beat(() => H.jot('🧩 ' + a), { after: 8, key: 'eva' + id }); }); }
    if (W && W.did != null && !W.inside) for (const id in EVE) { const E = EVE[id]; if (E.d !== W.did || !due(id)) continue; const s = R()[id], l = (W.lots || []).find((x) => x.name === E.at && x.door); if (!l) continue;
      const P = globalThis.__pc; if (P && P.shopShut && P.shopShut(l) != null) continue; /* the gym closes at ten: fight night waits for a shift it's open */
      if (s.q !== now) { s.q = now; ch = true; if (H.beat) H.beat(() => H.jot('🍽 Tonight: ' + HOST(id).name + '\'s ' + E.tn + ' at ' + E.at + '. You\'re expected.'), { after: 12, key: 'evt' + id }); }
      const C = H.cues && H.cues(); if (C && !C.list.some((c) => c.id === 'ev_' + id)) C.add({ id: 'ev_' + id, x: l.door[0] + .5, y: l.door[1] + 1.2, icon: HOST(id).icon, label: E.title + ', inside', tag: E.at, w: 1, ttl: 1e9, seenR: 7, kind: 'look', remember: false, act: () => { if (P && P.enterBuilding) P.enterBuilding(l); } });
      break; }
    { const C = H.cues && H.cues(); if (C) C.list.filter((c) => /^ev_/.test(c.id) && !due(c.id.slice(3))).forEach((c) => C.drop(c)); } /* the evening is over: its door cue goes */
    if (ch && H.saveS) H.saveS(); }
  return { tick, greet, moment, guest, finish };
}

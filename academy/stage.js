// The last facts, staged (Action plan, Step F: Learning). Facts that no scene decision covers (mostly the statutes,
// part names, definitions and the numbers) used to come up only as quiz questions. Now each one is taught in a short staged scene:
//   court     a mock hearing at the county courthouse for cadets: the county attorney puts the statute on the screen,
//             staged around what happened (two holes in a rear window, a nightstand drawer, a line along the jail fence)
//   briefing  the range or the armory: Instructor Batista with a dented round on a towel, a fieldstripped pistol, the
//             range lights cut; Castillo at roll call for the survival units
//   story     your partner in the car, quiet at a red light, telling you something true about the job
// One or two questions per scene (never more than three), and a fact that's taught this way stays out of the plain quiz
// until you've met it here. Loop: patrol -> a scene finds you between calls -> the fact is yours -> it comes back in
// review and on the exam. It reads the decision matcher and the fact record, and feeds the readiness meter and review.

const CASES = [ // [match, staging lines, the attorney's line] (Criminal Justice Firearms: the use-of-force and storage statutes)
  [/776\.06|in the direction of the person|at a vehicle the person|returning fire counts|does not mean someone died/i, [['narr', 'A photo fills the screen: a sedan in a grocery lot, two holes in the rear window. Nobody inside was hurt.']], 'Nobody was hit. The officer still used deadly force. Here\'s why the statute says so.'],
  [/776\.07|escape from a penal|awaiting trial or commitment/i, [['narr', 'A satellite photo of the county jail. A red line runs along the fence from the rec yard to the tree line.']], 'Someone goes over this fence on your shift. What may you do, and what has to be true first?'],
  [/776\.05|fleeing.felon|need not retreat|retake felons|apprehending a subject/i, [['narr', 'She draws two boxes on the whiteboard, ARREST and DEFENSE. Then a third, smaller, off to the side: FLEEING.'], ['narr', 'Nobody in the jury box says anything.']], 'This is the statute that lets you use force at all. Know exactly where its edges are.'],
  [/790\.174|storage (statute|requirement)|store a firearm as required/i, [['narr', 'She puts up a photo of a nightstand drawer, open. A pistol inside, no lock. A kid\'s sneaker on the carpet by the bed.']], 'A fourteen-year-old carried this to a bus stop. The person on trial is the one who owned it.'],
  [/Chapter 776|governs all use of force|correctional probation officers/i, [['narr', 'She holds up a thick paperback of the Florida Statutes and sets it on the rail of the jury box, open to a page flagged in yellow.']], 'Every shooting review in this state starts on this page.'],
  [/testify|in court/i, [['narr', 'She hands a cadet a pistol with the slide locked back and an orange flag in the chamber. "Tell the jury what the slide stop does."']], 'If you can\'t name it on the stand, the defense will name it for you.']
];
const BRIEF = { // per lesson: [where, staging], with Instructor Batista or Sgt. Castillo
  0: ['The academy range', [['narr', 'Batista walks the firing line before anyone loads. He stops behind each cadet and looks at one thing: the trigger finger.']]],
  1: ['The academy classroom', [['narr', 'Batista writes five words on the whiteboard and underlines them twice: DEATH OR GREAT BODILY HARM. Then he sits down and waits.']]],
  2: ['The range shed', [['narr', 'Batista pours a box of duty rounds onto a towel. One of them has a dent you can only find with your thumb.']]],
  3: ['The armory counter', [['narr', 'The armorer lays a fieldstripped pistol on a mat, every part in a row. Batista taps each one with a pen and says nothing.']]],
  4: ['The academy range', [['narr', 'Batista stands behind you with a shot timer he never starts. "Draw. Holster. Again. Slower than you want to."']]],
  5: ['The academy range', [['narr', 'A bucket of orange dummy rounds and three empty magazines on the bench. Batista slides one magazine toward you.']]],
  6: ['The academy range', [['narr', 'Batista hands you a magazine with one dummy round somewhere in the stack. He doesn\'t say where.']]],
  7: ['The academy range', [['narr', 'One paper target at seven yards. Batista sets a coin on top of your front sight. "Press until it doesn\'t fall."']]],
  8: ['The range at night', [['narr', 'Batista kills the range lights. Somewhere downrange a target turns to face you. You can\'t see it yet.']]],
  9: ['The armory cleaning room', [['narr', 'Windows open, solvent in the air, a row of pistols in pieces on paper towels. Batista holds a bore brush up to the light.']]],
  10: ['Roll call', [['narr', 'Castillo sets two things on the table: a car door panel and a cinder block. She waits to see who picks the right one.']]],
  11: ['Roll call', [['narr', 'Castillo tucks her right hand into her belt and draws a training pistol with her left. Slowly. Without a word.']]],
  12: ['Roll call', [['narr', 'Castillo puts a floor plan of the courthouse on the screen and circles every door. Then she circles them again.']]]
};
// the first car talk (item 9): what the person riding with you wants from you, said before they ask anything
const FIRST_WANT = {
  castillo: ['I\'m going to tell you something about the range, and then I\'m going to watch you on it.', 'Not the test. You. What your hands do when nobody\'s grading.'],
  walsh: ['Twenty-four years, and the thing I still check first is the new guy\'s hands.', 'So humor me. I\'m going to ask you one thing, and I want the real answer.'],
  park: ['Okay, I\'m supposed to quiz you. I hate quizzing people.', 'So it\'s not a quiz. It\'s a what-would-you-do. That\'s different. I think.'] };
const FIRST_ASK = { castillo: 'Say it like you\'d do it. Not like you\'d write it.', walsh: 'Go on. What do you do?', park: 'So. What do you do?' };
const FIRST_END = { castillo: 'Okay. Now I know one thing about you.', walsh: 'Mm. We\'ll see if it holds up on a call.', park: 'Okay. Cool. I\'m writing that down. Is that weird?' };
const STORY = [ // a partner's war story opener, by speaker
  ['walsh', 'You want to know something about this job nobody puts on the poster?'], ['walsh', '(at a red light, not looking at you) Let me tell you about a night in \'09.'],
  ['park', 'Okay, this is going to sound like a lecture, but it isn\'t. It happened to my training officer.'], ['castillo', 'I\'m going to tell you something I learned the hard way. Listen to the whole thing.']
];

export function installStage(H) {
  const S = H.S, L = H.L;
  const ST = () => (S.stage = S.stage || { seen: {}, n: 0 });
  let staged = null; // fact ids no scene decision covers
  function set() { if (staged && staged.size) return staged; staged = new Set(L.allFacts().filter((f) => !H.decisionsFor(f.text).length).map((f) => f.id)); L.setStaged(staged); return staged; }
  const kindOf = (f) => (CASES.some((c) => c[0].test(f.text)) ? 'court' : /\bis (the|a|an|how|when|telling)\b|means|refers to|describes|types of|is the distance|is when/i.test(f.text) ? 'briefing' : 'story');
  // the next fact to stage: one you haven't learned, from the lessons you can reach, the ones not yet staged first
  function next() { const s = set(), les = new Set(H.lessons()), fs = S.facts || {}, seen = ST().seen;
    const open = L.allFacts().filter((f) => s.has(f.id) && les.has(f.les) && !fs[f.id]); if (!open.length) return null;
    open.sort((a, b) => (seen[a.id] || 0) - (seen[b.id] || 0) || a.les - b.les); return open[0]; }
  // a second fact for the same scene: same kind and lesson (or the same case), not yet learned
  function partner(f, kind) { const s = set(), fs = S.facts || {}; return L.allFacts().find((g) => g.id !== f.id && s.has(g.id) && !fs[g.id] && g.les === f.les && kindOf(g) === kind && (kind !== 'court' || CASES.find((c) => c[0].test(f.text)) === CASES.find((c) => c[0].test(g.text)))) || null; }
  function lines(f) {
    const kind = kindOf(f), g = partner(f, kind), qs = [f, g].filter(Boolean).map((x) => L.factQ(x.id)).filter(Boolean);
    if (kind === 'court') { const c = CASES.find((x) => x[0].test(f.text)), at = H.sayAs('cattorney', { name: 'Dee Holloway', icon: '⚖️', role: 'Assistant county attorney' });
      const keane = H.sayAs('defense', { name: 'Marisol Keane', icon: '⚖️', role: 'Defense attorney' }), kSays = (S.keane && S.keane.n) && Math.random() < .5;
      return { kind, kicker: 'COUNTY COURTHOUSE · CADET COURT DAY', lines: [['narr', 'Court day for the cadets: the county attorney runs a mock hearing so you know what your use of force looks like from a witness stand.']].concat(c[1], [[at, c[2]]], qs.map((q) => ['q', q, at]),
        kSays ? [[keane, '(from the back row) And when I\'m on the other side, that statute is the first thing I read to the jury. Remember that.']] : [[at, 'That\'s the statute that should be in your head at two in the morning with your hand on your holster.']]) }; }
    if (kind === 'briefing') { const b = BRIEF[f.les] || BRIEF[4], who = f.les >= 10 ? 'castillo' : H.sayAs('evoc', { name: 'Ray Batista', icon: '🎯', role: 'Range instructor' });
      return { kind, kicker: b[0].toUpperCase(), lines: b[1].concat([[who, f.les >= 10 ? 'Two minutes. Then you\'re on the street with it.' : 'Watch. Then tell me what you saw.']], qs.map((q) => ['q', q, who]), [[who, f.les >= 10 ? 'That\'s roll call. Go to work.' : 'Good. Lane three. Show me.']]) }; }
    const pt = H.partner(), sp = pt ? pt.id : 'castillo', key = pt ? pt.k : 'castillo', op = STORY.filter((x) => x[0] === key); const o = (op.length ? op : STORY)[(Math.random() * (op.length || STORY.length)) | 0];
    return { kind, kicker: 'IN THE CAR', lines: [['narr', 'A slow stretch between calls. The radio is quiet for once.'], [sp, o[1]]].concat(qs.map((q) => ['q', q, sp]), [[sp, 'Anyway. That\'s the story. Don\'t make me tell it twice.']]) };
  }
  // every few seconds on the street: a staged scene now and then, never in the middle of anything
  function tick(force) { const st = ST(); if (!H.free() || (!force && (H.onStreetFor() < 45000 || Date.now() - (st.last || 0) < 5 * 60000 || (L.quizRest && L.quizRest())))) return false; /* never right after a quiz */
    const f = next(); if (!f) return false; const first = !st.n && !st.firstCar; const sc = lines(f); st.last = Date.now(); st.n++; [f].forEach((x) => { st.seen[x.id] = Date.now(); }); H.saveS();
    // the first scene after the opening is a story, not a test (item 9, 2026-12-17): the painted cruiser interior first,
    // the partner (or Castillo) setting up what they want from you, then one decision framed as what you'd do, with no
    // lesson code and no hint ladder on it
    if (first && sc.kind === 'story' && H.ride) { st.firstCar = 1; H.saveS(); const q = L.factQ(f.id); if (q) { const pt = H.partner(), sp = pt ? pt.id : 'castillo', k = pt ? pt.k : 'castillo';
      const want = FIRST_WANT[k] || FIRST_WANT.castillo; const dq = Object.assign({}, q, { first: 1, stem: q.stem });
      H.ride({ key: 'firstcar', who: sp, lines: want.map((t) => [sp, t]) }, () => { const close = H.carHold ? H.carHold(sp) : () => {}; H.dialogue([[sp, FIRST_ASK[k] || FIRST_ASK.castillo], ['q', dq, sp], [sp, FIRST_END[k] || FIRST_END.castillo]], () => { close(); H.stat('staged'); }, { kicker: 'IN THE CAR' }); }); return sc.kind; } } // the question is asked inside the cruiser
    H.dialogue(sc.lines, () => H.stat('staged'), { kicker: sc.kicker }); return sc.kind; }
  return { tick, next, kindOf, lines, set };
}

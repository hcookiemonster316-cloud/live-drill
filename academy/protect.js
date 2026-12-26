// The protection detail (STORYARCS.md section 7, the second new quest type; owner's call, 2026-12-25): keep one witness
// safe across three shifts. Shift one, walk her house and set her plan; shift two, answer what came in the night and
// choose who the one night unit covers (a gray choice: both are right, and it only shows later); shift three, get her
// into court. Between shifts the Gray Coats lean on her, and each stage ends on that pressure (a hook, cliff.js), which
// the next shift's briefing and the radio pick back up. Leave her more than three shifts and she stops waiting.
// Every stage has one move outside policy (your own number instead of 911, her tires, lights and siren for four blocks);
// it never pays. The testimony needs one of the questions from Justice Row's lessons: facts are the gate.
// Its end is a turning point (arcs.js): she testifies and the Gray Coats lose ground, she testifies and the juror you
// didn't cover is excused, or she leaves town and the Gray Coats get bolder.
// Loop: take a call -> choose how -> the city remembers. Reads the Justice Row front (it opens at four), the facts
// (learn.js), an old choice (Lassiter's card logged with Hattie opens the witness room); feeds the front, the Gray
// Coats' standing, S.ever (a person's fate, a sign at her house), the hooks ledger, the briefing and the Gazette.
// Lazy: arcs.js loads it the first time a detail is offered. Plays as dialogue; nothing per frame.
import { onSet } from './arcsets.js';
import { pickFacts } from './learn.js';
import { DISTRICTS } from './data.js';

export const WITNESS = { name: 'Alma Reyes', at: 'Magnolia Terrace', d: 4, icon: '🏠', role: 'Witness, the Moreno trial' };
const LOOK = { shirt: '#7c3aed', pants: '#1f2937', hair: '#d1d5db', hat: 'none', s: .95 };
const META = (place) => ({ kind: 'detail', place, mood: 'tense', cast: { pd_alma: { name: WITNESS.name, want: 'to testify and be left alone', fear: 'the man in the gray coat', hides: 'how little she sleeps' } } });
// a question from Justice Row's lessons, acted out where the variety module can (the same path the calls use)
function qs(H, n, near) { const S = H.S, V = (globalThis.__pc || {}).VAR, f = pickFacts(S, DISTRICTS[4].lessons, n, { near }); return V && V.actify ? V.actify(f) : f; }
const kick = (n) => 'PROTECTION DETAIL · ' + ['', 'THE HOUSE', 'THE NIGHT', 'THE STEPS'][n];

// one stage; pd is the saved state (S.ever.pd), hookQ(id) opens a hook and gives back its line, done() when it's over
export function runStage(H, pd, n, hookQ, done) {
  const A = H.sayAs ? H.sayAs('pd_alma', { name: WITNESS.name, icon: WITNESS.icon, role: WITNESS.role, look: LOOK }) : 'pd_alma', run = (l, cb, st) => H.dialogue(l, cb, { kicker: kick(n), ts: META(WITNESS.at), set: st });
  if (n === 1) { const q = qs(H, 1, 'witness victim safety plan threat')[0];
    const L1 = [['narr', 'Magnolia Terrace: a yellow house with flower boxes. The chain stays on the door until you hold your badge up to the gap.'],
      [A, 'The State Attorney said a car would come by. I\'m Alma Reyes. I saw what I saw at the Moreno warehouse, and I\'m going to say it.', { ks: { topic: 'testify', learn: 'alma:will' } }],
      [A, 'My son says drop it. He worries. I don\'t. Mostly.', { ks: { topic: 'testify' } }],
      ['choice', [{ t: 'Walk the house with her: doors, windows, the back gate', fx: () => { pd.safe = (pd.safe || 0) + 1; pd.gate = 1; }, reply: [['narr', 'The back gate\'s latch is off. Its screws are in the grass, as if somebody pulled them by hand.'], [A, 'I never go back there. I didn\'t know.'], ['@think', 'Somebody did. It goes in the report, and the landlord fixes it today.']] },
        { t: '"Keep the curtains shut, and call 911 for anything."', reply: [[A, 'That\'s what the letter from the State Attorney said. Word for word.'], ['@think', 'True, and not much of a plan.']] },
        { t: 'Give her your own cell: call you, not 911', fx: () => { pd.tempt = 1; pd.safe = (pd.safe || 0) - 1; }, reply: [['narr', 'She writes it on the fridge. At 2 a.m. it rings in your locker, and nothing goes on the log.']] }].sort(() => Math.random() - .5), 'Where do you start?'],
      ['@think', 'A safety plan is only as good as what she remembers at 2 a.m.']].concat(q ? [['q', q, 'castillo']] : []);
    run(L1, (r) => { pd.r1 = q ? ((r && r.right) || 0) : 1; const hq = hookQ('pd1'); if (hq) run([['narr', hq]], () => done()); else done(); }, onSet('lamp', 'Magnolia Terrace', L1)); return; } /* her door on Magnolia Terrace, under its one streetlight (arcsets.js) */
  if (n === 2) { const hattie = !!(H.S.flags || {}).cardLogged, Ht = hattie && H.sayAs ? H.sayAs('pd_hattie', { name: 'Hattie', icon: '🗂️', role: 'Clerk of Court' }) : null;
    run([['narr', 'Magnolia Terrace again. Alma has her porch light on in the middle of the day.'],
      [A, 'It came back at ten past two. Lights off, engine on. I called it in, like you said. It left before your people came.', { ks: { topic: 'car', learn: 'car:back' } }],
      ['choice', [{ t: 'Run its plate, and ask for a second unit to make contact', fx: () => { pd.safe = (pd.safe || 0) + 1; }, reply: [['narr', 'Dispatch runs it: a rental, out of Ashford County, rented to a company with no phone number.'], [A, 'A company. Of course it is.']] },
        { t: 'Walk up to it next time and tell it to move along', reply: [[A, 'And if he doesn\'t move along? Then what?'], ['@think', 'Then you\'re alone at a car window at 2 a.m. Fair question.']] },
        { t: 'Let the air out of its tires next time it parks', fx: () => { pd.tempt = 1; }, reply: [['narr', 'Criminal mischief, by a cadet in uniform. The car is gone by morning either way, and the defense would love it.']] }].sort(() => Math.random() - .5), 'The car'],
      ['narr', 'Your radio: a juror on the same trial says a man called her house and read her address back to her. There is one night unit for the whole district.', { ks: { topic: 'juror', bridge: 1, learn: 'juror:call' } }],
      ['choice', [{ t: 'Put the night unit on Alma\'s street', fx: () => { pd.cover = 'alma'; }, reply: [[A, 'Thank you. I\'ll sleep. First time all week.'], ['@think', 'Somewhere across the district, a juror doesn\'t.']] },
        { t: 'Send it to the juror; walk Alma\'s plan again', fx: () => { pd.cover = 'juror'; }, reply: [[A, 'Go. She has kids. I have a deadbolt and a phone.'], ['@think', 'She says it like she means it. You hope she does.']] }], 'One night unit, two people'],
      Ht ? [Ht, '(on your work cell) Heard about your witness. The witness room opens at seven. I\'ll stamp her in myself, like I stamped that card.', { ks: { topic: 'room', bridge: 1 } }] : null,
      Ht ? ['fx', () => { pd.room = 1; }] : null].filter(Boolean),
      () => { const hq = hookQ('pd2'); if (hq) run([['narr', hq]], () => done()); else done(); }, onSet('lamp', 'Magnolia Terrace', [[A, '']], { day: 1 })); return; } /* her porch in daylight, the light on anyway */
  // the steps: whether she goes, how she goes in, and whether you can stand behind it
  const shaky = pd.cover === 'juror' && (pd.safe || 0) < 1 && !pd.room, Q = qs(H, 2, 'testimony court witness subpoena hearsay');
  const inside = [['choice', [{ t: 'The side door, with the deputy from the witness room', fx: () => { pd.way = 'side'; }, reply: [['narr', 'The deputy holds the side door. Nobody on Gavel Green sees her go in.']] },
      { t: 'The front steps. She wants them to see she isn\'t scared', fx: () => { pd.way = 'front'; }, reply: [['narr', 'Halfway up the steps, a man in a gray coat holds the door for her and says her first name. She stops. Then she goes in.']] },
      { t: 'Lights and siren, the four blocks to court', fx: () => { pd.tempt = 1; pd.way = 'siren'; }, reply: [['narr', 'Four blocks with the siren on. Everybody on Gavel Green turns to look at her. So does he.']] }].sort(() => Math.random() - .5), 'The way in'],
    ['@think', 'The defense will ask what you did and why. Know your answers.']].concat(Q.map((q) => ['q', q, 'castillo']));
  const DOOR = () => onSet('lamp', 'Magnolia Terrace', [[A, '']], { day: 1 }); /* eight in the morning at her door (arcsets.js) */
  const finish = (r) => { pd.r3 = Q.length ? ((r && r.right) || 0) : 1; pd.out = pd.quit ? 'lost' : pd.r3 >= 1 && !pd.tempt && pd.cover === 'juror' ? 'kept' : 'cost'; done(); };
  if (!shaky) { run([['narr', 'Eight o\'clock. Alma is on her step in her church coat, holding her purse with both hands. The lilies are in the trash can by the curb.'], [A, 'I\'m ready. Don\'t ask me if I\'m sure.', { ks: { topic: 'court' } }]].concat(inside), finish, DOOR()); return; }
  run([['narr', 'Eight o\'clock. Alma is in the doorway, still in her house shoes. The lilies are on the mat.'], [A, 'He was on my porch at four. On my porch. I\'m not going. I\'m sorry.', { ks: { topic: 'court' } }],
    ['choice', [{ t: '"I can\'t promise. I\'ll walk every step with you."', fx: () => { if (!(pd.r1 && !pd.tempt)) pd.quit = 1; } },
      { t: 'Remind her she\'s under subpoena and has to go', fx: () => { pd.quit = 1; }, reply: [[A, 'Then arrest me. I\'m not going out that door.']] }].sort(() => Math.random() - .5), 'She\'s shaking']],
    () => { if (pd.quit) { run([[A, 'I can\'t. Tell them I\'m sorry.']], () => finish({ right: 0 }), DOOR()); return; }
      run([[A, '...Every step. You said it. Get my coat.'], ['narr', 'She changes her shoes. Her hands stop shaking somewhere around the second one.']].concat(inside), finish, DOOR()); }, DOOR()); }

// the turning point it ends on (arcs.js lands it): three branches, each with its own sign, fate, Gazette and hook
export function detailClimax(pd, front) {
  const k = pd.out || 'cost', room = !!pd.room, f = front ? ['graycoats', k === 'lost' ? 2 : -1, k === 'lost' ? 'rising' : 'holding'] : null;
  const rows = k === 'lost' ? [['place', 'Alma Reyes\'s house on Magnolia Terrace has a For Rent sign. She went to her sister\'s.'], ['fac', 'The Gray Coats are bolder. Witness pressure on Justice Row moves faster for a while.'], ['who', 'Alma Reyes did not testify. The case goes on without her.']]
    : [['place', 'Alma Reyes leaves her porch light on all night now, and the whole green can see it.'], ['fac', 'The Gray Coats lost a witness they thought they had. Witness pressure on Justice Row backs off two.'], ['who', 'Alma Reyes testified, all the way through.'],
      k === 'cost' ? ['mood', pd.cover === 'alma' ? 'The juror you couldn\'t cover was excused after another call. An alternate took her seat.' : 'She testified, but the defense had something to work with: how she got there.'] : ['you', 'You kept a witness safe for three shifts, by the book.']];
  if (room && k !== 'lost') rows.splice(1, 0, ['link', 'Hattie opened the witness room at seven and stamped Alma in herself, the way she stamped Lassiter\'s card.']);
  return { id: 'detail', ev: [k === 'lost' ? 'detail:quit' : 'detail:3'], arc: 'Protection Detail · The Moreno Trial', title: k === 'lost' ? 'The Witness Who Left' : k === 'kept' ? 'She Said It All' : 'She Testified', kind: k === 'lost' ? 'loss' : k === 'kept' ? 'win' : 'cost', at: WITNESS.at, d: 4, col: k === 'lost' ? '#94a3b8' : '#fde68a', br: k, brx: { k },
    line: k === 'lost' ? 'Magnolia Terrace, the morning after. The flower boxes are gone. A For Rent sign leans in the window.' : 'Justice Row, the evening after. A porch light on Magnolia Terrace stays on, and nobody parks across from it.',
    sign: k === 'lost' ? ['FOR RENT', 'MAGNOLIA TERR.'] : ['PORCH LIGHT', 'ON ALL NIGHT'], place: [{ d: 4, at: WITNESS.at, sign: k === 'lost' ? 'FOR RENT' : 'PORCH LIGHT', sub: k === 'lost' ? 'MAGNOLIA TERR.' : 'ON ALL NIGHT', col: k === 'lost' ? '#94a3b8' : '#fde68a' }],
    fac: f ? [f] : [], who: Object.assign({ alma: k === 'lost' ? 'moved' : 'testified' }, k === 'cost' && pd.cover === 'alma' ? { juror: 'excused' } : {}), you: k === 'lost' ? [] : ['Kept the Witness'], flags: [k === 'lost' ? 'arcAlmaLeft' : 'arcAlmaTestified'],
    gz: k === 'lost' ? ['Moreno Witness Leaves Town', 'She will not testify, her family says', 'A witness in the Moreno trial has left Justice Row after weeks of flowers on her step and a car outside her house at night. Prosecutors say the case goes on.'] : ['Moreno Witness Takes the Stand', k === 'kept' ? 'After three nights under watch, she testifies in full' : 'She testifies; a juror is replaced', 'A Justice Row woman testified in the Moreno trial after three shifts with a cadet on her detail. "I said what I saw," she told the Gazette. "That\'s all anybody should have to do."'],
    radio: k === 'lost' ? 'Justice Row, for the log: the Moreno witness on Magnolia Terrace has left the area. Her detail is closed.' : 'Justice Row, for the log: the Moreno witness testified this morning. Her detail is closed. Nice work.',
    rows, hook: k === 'lost' ? 'pdq' : 'pd3', push: k === 'lost' ? 1 : -2 };
}

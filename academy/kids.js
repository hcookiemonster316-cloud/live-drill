// Kids notice things (journey rec 92): children are honest witnesses with odd priorities. Once the main story is under
// way, a mother stops you wherever you're working (a school, an apartment) with her daughter's drawing: the thing that
// scares Ruby, drawn in crayon, and it is a piece of the story you are playing (the car that watches the plaza, the car
// that parks before every fire, the tow truck waiting before the crash, the van behind the evidence room at night).
// How you hear a child decides what the drawing is worth: at her height with her mother there, it's a witness; a
// leading question puts your words in her picture. The next shift you bring the drawing back and tell her what it did.
// One per career, in whichever district you are in when it comes. Data only: hooks2.js runs it, cliff.js reads the hook.
import { TALE } from './tale.js';
const L = (sex, shirt, pants, hair, skin, x) => Object.assign({ sex, shirt, pants, hair, skin }, x || {});
const tot = (S) => ((S.stat || {}).shifts || 0), t = () => (DRAW[TALE] ? TALE : 'sedan');
export const WHERE = ['Founders Elementary', 'Eastside Middle School', 'Riverside School', 'Railside Apartments', 'Courtside Lofts'];
// each story's drawing: what's in it, the thing she calls it, the leading question's word, and what it turns out to show
export const DRAW = {
  sedan: { pic: 'A gray car by the plaza fountain, drawn three times, a little face in each window. A row of numbers along the bottom: 4, 7, a backwards K.', calls: 'the watching car', n: 'car',
    clue: 'Ruby\'s numbers match the partial plate in the case file, and her three cars are three different days. The sedan circles the plaza at school pickup, when it\'s crowded.' },
  fire: { pic: 'Orange crayon flames on an empty lot. Across the street, a long blue car with its lights off, and a stick man inside holding something up to his face.', calls: 'the car that watches fires', n: 'car',
    clue: 'Ruby\'s blue car was parked across from two of the lots before the fires, not after. The man was holding a camera. Somebody wanted pictures of the fires.' },
  staged: { pic: 'Two cars crunched at a corner. A tow truck already waiting on the side street, lights off, a smiling driver. An arrow from the tow truck to a clock that says 5.', calls: 'the early tow truck', n: 'tow truck',
    clue: 'Ruby drew the tow truck waiting before the crash, at five, from her bedroom window. The crash call came in at 5:12. The tow truck answered it at 5:13.' },
  hour: { pic: 'A building with bars on the window. A clock on the wall with no hands. A white van at the back door, and a man carrying a box out, under a moon.', calls: 'the night van', n: 'van',
    clue: 'Ruby\'s mother cleans the evidence building at night. Ruby waits in the car. She drew the van at the back door the night the hour went missing, and the clock she says "stopped."' } };
const LEAD = { sedan: 'Ask Ruby if the car was gray, like the others.', fire: 'Ask Ruby if the man was holding a lighter.', staged: 'Ask Ruby if the tow truck caused the crash.', hour: 'Ask Ruby if the box had a gun inside of it.' };
export const KIDS = [
  { id: 'kd', d: null, kind: 'kid', people: {
      dent: { name: 'Mrs. Paula Dent', icon: '🧑', role: 'Ruby\'s mother', look: L('f', '#0f766e', '#1f2937', '#3f2a1d', '#8d5a3b') },
      ruby: { name: 'Ruby Dent, age 8', icon: '🧒', role: 'Drew it', look: L('f', '#f59e0b', '#1e3a8a', '#1c1917', '#8d5a3b', { kid: true, s: .72 }) } },
    beats: [
      { at: (d) => WHERE[d], cue: 'A mother with a child\'s drawing is asking for an officer, inside', icon: '🖍', kick: 'A KID\'S DRAWING · WHAT RUBY SAW', who: ['dent', 'ruby'],
        start: (S) => tot(S) >= 8 && Object.keys(S.story || {}).length >= 2,
        set: () => [['dent', 'Officer? I\'m sorry. Ruby won\'t sleep. She drew this, and she says it\'s for the police.'], ['narr', DRAW[t()].pic], ['ruby', 'That\'s ' + DRAW[t()].calls + '. It comes back.']],
        opts: () => [['Sit down at her height, and ask her to tell it.', 'good', [['ruby', '(she points) It was there, and there, and there. I counted. I always count.']], { trust: 1, note: () => 'Ruby Dent, 8, drew ' + DRAW[t()].calls + ': ' + DRAW[t()].pic }],
          ['Ask her mom to stay, and let Ruby show you.', 'good', [['dent', '(she sits beside Ruby) Show the officer, baby.'], ['ruby', 'This part. (a crayon finger on the paper) That\'s the part I see from the window.']], { trust: 1, note: () => 'Ruby Dent, 8, drew ' + DRAW[t()].calls + ': ' + DRAW[t()].pic }],
          [LEAD[t()], 'mixed', [['ruby', '(she looks at her mom) ...Yes?'], ['narr', 'She says yes the way kids do when a grown-up asks. Now it\'s your word in her picture.']], {}],
          ['Thank her, and fold the drawing into a pocket.', 'mixed', [['ruby', '(watching the pocket) You didn\'t look at the numbers.']], {}]],
        hq: { q: { good: 'Ruby Dent counts things. What does her drawing really show?', mixed: 'Ruby\'s drawing is in your pocket, folded. What did you miss in it?' },
          up: 'Somebody pinned a crayon drawing to the report room corkboard, with a sticky note: "Ruby D., age 8. Look at it."',
          a: (o) => (o.k === 2 ? 'The detectives couldn\'t use Ruby\'s drawing: the answer she gave was yours. ' : o.k === 3 ? 'Unfolded at the station, the drawing had more in it than you looked at. ' : '') + DRAW[t()].clue },
        end: null },
      { at: (d) => WHERE[d], gap: 1, cue: 'Ruby is asking whether her drawing helped, inside', icon: '🖍', kick: 'A KID\'S DRAWING · WHAT IT DID', who: ['ruby', 'dent'],
        set: (S, r) => [['ruby', 'Did it help? Did you catch ' + DRAW[t()].calls + '?']].concat(r.c[0] && r.c[0].g !== 'good' ? [['dent', '(quietly) She asked every night.']] : []),
        opts: () => [['Bring it back in a plastic sleeve, and thank her.', 'good', [['ruby', '(she holds it like a trophy) It\'s in plastic. That means it\'s real.']], { trust: 2 }],
          ['Tell her it\'s in the case file, with her name.', 'good', [['ruby', 'My real name? (to her mom) My real name is in a police file.']], { trust: 2 }],
          ['Tell her the rest is police business now.', 'mixed', [['ruby', '(she looks at the floor) Okay.'], ['dent', 'Come on, baby. Shoes.']], {}],
          ['Promise her a picture in the Sunday paper.', 'mixed', [['narr', 'Her mother\'s face changes. A child witness, in the paper, with the people in her drawing reading it.'], ['dent', 'No. No newspaper. Thank you.']], {}]],
        end: { good: 'Ruby drew a new picture: you, in the cruiser, waving. It hangs in the report room next to the old one.', mixed: 'Ruby stopped drawing the window. Her mother says she watches it instead.' } }] }];

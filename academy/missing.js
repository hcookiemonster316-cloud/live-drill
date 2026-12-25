// The missing person (STORYARCS.md section 7): the first hours. Ms. Okafor's brother Samuel, seventy-eight, early
// dementia, walked out of the house at dawn. Two stages in one shift, against a clock you can see on the card: at the
// library, who saw him last, his routine, his phone; then the place it points to. The routine is the lead: people with
// dementia often walk toward somewhere that mattered long ago. Pick the right place and he's found the same shift; the
// wrong one, or putting it off, and another unit finds him late, cold and scared. The move outside policy (wait the
// "24 hours" before taking a report, which is not the rule) never pays. Grandma Ruth's porch watch, if you started it,
// calls in a sighting: an old choice comes back.
// Loop: take a call -> choose -> a person's fate -> the city remembers. Reads the regulars (Ms. Okafor), an old flag
// (ruthWatch), the district's facts; feeds a person's fate, a sign at the library, the hooks ledger and the Gazette.
// Lazy: arcs.js loads it. Plays as dialogue.
import { pickFacts } from './learn.js';
import { DISTRICTS } from './data.js';

export const PLACES = [['Downtown Transit Center', '"The old depot. He sold tickets there."', 1], ['Night Owl Diner', '"The Night Owl. Friday pie."', 0], ['Founders Park', '"Founders Park. The pigeons."', 0]];
const META = { kind: 'missing', place: 'Central Library', mood: 'urgent', cast: { mp_ok: { name: 'Ms. Okafor', want: 'her brother home', fear: 'the river', hides: 'that she fell asleep in the chair' } } };
const q1 = (H) => { const V = (globalThis.__pc || {}).VAR, f = pickFacts(H.S, DISTRICTS[0].lessons, 1, { near: 'missing person report' }); return (V && V.actify ? V.actify(f) : f)[0]; };

export function runMissing(H, mp, n, hookQ, done) {
  const O = H.sayAs ? H.sayAs('mp_ok', { name: 'Ms. Okafor', icon: '📚', role: 'Librarian' }) : 'mp_ok', run = (l, cb) => H.dialogue(l, cb, { kicker: 'MISSING · SAMUEL OKAFOR · ' + (n === 1 ? 'HOUR ONE' : 'HOUR THREE'), ts: META }), ruth = !!(H.S.flags || {}).ruthWatch;
  if (n === 1) { const q = q1(H); run([['narr', 'Central Library, before opening. Ms. Okafor is still in her coat, holding a photo of an old man in a train conductor\'s cap.'],
      [O, 'My brother Samuel. He walked out at dawn. He forgets, now, some days. His phone is on the kitchen table.', { ks: { topic: 'gone', learn: 'samuel:dementia' } }],
      ['choice', [{ t: '"Let\'s take the report now. Tell me his routine."', fx: () => { mp.now = 1; }, reply: [[O, 'Now? I thought you had to wait a day. ...Thank you.'], ['@think', 'No waiting period. Not for anyone, and never for someone at risk.']] },
        { t: '"Most people turn up within a day. Call back tomorrow."', fx: () => { mp.wait = 1; }, reply: [[O, 'Tomorrow. He\'s seventy-eight and he\'s wearing slippers.'], ['@think', 'There is no 24-hour rule. You just lost the first hour.']] }].sort(() => Math.random() - .5), 'Ms. Okafor waits'],
      [O, 'He talks about the depot all the time. He sold tickets there in 1962. And Friday pie at the Night Owl, with my sister-in-law. And the pigeons, Sundays.', { ks: { topic: 'routine', bridge: 1, learn: 'samuel:routine' } }]]
      .concat(ruth ? [['narr', 'Your work cell buzzes: Grandma Ruth. "The watch on Maple Court saw a man in slippers get on the 7 bus downtown. Conductor\'s cap. Does that help, dear?"', { ks: { topic: 'sighting', bridge: 1 } }]] : [])
      .concat(q ? [['q', q, 'castillo']] : []),
      (r) => { mp.r1 = q ? ((r && r.right) || 0) : 1; const hk = hookQ('mp1'); if (hk) run([['narr', hk]], () => done()); else done(); }); return; }
  run([['narr', 'Hour three. Where would a man who forgets go, on a morning like this one?'],
    ['choice', PLACES.map((p) => ({ t: p[1], fx: () => { mp.at = p[0]; mp.right = p[2]; } })), 'Where he\'d go']],
    () => { mp.out = mp.right && !mp.wait ? 'found' : 'late'; const fin = () => run(mp.out === 'found' ? [['narr', 'The Transit Center, platform two. An old man in slippers and a conductor\'s cap is standing at the closed ticket window, waiting to open it.'], ['narr', 'You sit down next to him and ask what time the train comes. He tells you, exactly, for 1962.']]
      : [['narr', mp.at + ' is empty of him. Then the radio: a unit has found an elderly man at the old depot, cold, frightened, asking for his sister.']], () => done());
      if (mp.out === 'found' && typeof document !== 'undefined') import('./mechl.js').then((m) => m.elderGrid(H, mp, fin)).catch(fin); else fin(); }); /* the search grid at the depot first (mechanics item 78, mechl.js) */
}

export function missingClimax(mp) { const found = mp.out === 'found';
  return { id: 'missing', ev: ['mp:2'], arc: 'Missing · Samuel Okafor', title: found ? 'The 6:10 to Nowhere' : 'Found, Late', kind: found ? 'win' : 'cost', at: 'Central Library', d: 0, col: found ? '#4ade80' : '#fde68a', br: mp.out, brx: { k: mp.out },
    line: found ? 'The Central Library, that afternoon. Samuel is asleep in the reading chair by the window, a blanket over his slippers.' : 'The Central Library, that evening. Ms. Okafor\'s chair by the window is empty. She\'s at the hospital, and Samuel will be fine.',
    sign: found ? ['READING CHAIR', 'SAMUEL\'S'] : ['LIBRARY', 'BACK TOMORROW'], place: [{ d: 0, at: 'Central Library', sign: found ? 'READING CHAIR' : 'LIBRARY', sub: found ? 'SAMUEL\'S' : 'BACK TOMORROW', col: found ? '#4ade80' : '#fde68a' }],
    fac: [], who: { samuel: found ? 'home' : 'hospital' }, you: found ? ['Found Samuel'] : [], flags: [found ? 'arcSamuelHome' : 'arcSamuelLate'],
    rows: [found ? ['who', 'Samuel Okafor is home. You found him at the old depot\'s ticket window, the same shift he went missing.'] : ['who', 'Samuel Okafor was found by another unit hours later, cold and scared. He\'ll be fine.'],
      found ? ['mood', 'Ms. Okafor put a chair by the library window with his name on it. He reads train schedules there.'] : ['mood', 'Ms. Okafor closed the library early. The sign says back tomorrow.'], mp.wait ? ['rule', '"Call back tomorrow" is in your file. There is no waiting period for a missing person.'] : ['you', 'You took the report in the first hour. That\'s what the first hour is for.']],
    gz: found ? ['Missing Man Found at Old Depot', 'A retired ticket agent, home the same morning', 'A 78-year-old man with dementia was found at the old train depot where he once sold tickets, three hours after he walked away from home.'] : ['Missing Man Found, Cold but Safe', 'An elderly man is found hours after leaving home', 'A 78-year-old man was found at the old depot by officers in the late afternoon. He is recovering.'],
    radio: found ? 'All units, the missing man from Central is found. Code 4. Thank you.' : 'All units, the missing man is found at the depot. He\'s being transported. Code 4.', hook: found ? 'mpF' : 'mpL' };
}

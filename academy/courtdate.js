// Story court dates (STORYARCS.md section 7, the court case quest type beyond Arc IV; court.js keeps the pursuit cases, and
// these land in the same courthouse record, S.court.hist, so the case file's transcripts and the finale read both): every arrest a story makes goes to court.
// Two shifts after a turning point that ended in an arrest (a manhunt with no pursuit, a source's tip that held, the
// operation on Birch Lane, Sonny Wexler on Danny's statement), a court date opens at the County Courthouse. One stage:
// the defense reads that story's choices back to you, one soft spot and one strong point each, and asks one procedure
// question. Admit what you didn't do and stand on what you did, and it holds; claim more than you did, and it pleads down.
// Loop: an arrest -> the courtroom -> the city remembers. Reads S.ever (the quest's saved state); feeds the person's
// fate, the hooks ledger and the Gazette (arcs.js lands it). Lazy. Plays as dialogue.
import { pickFacts } from './learn.js';
import { DISTRICTS } from './data.js';

// per arrest: who, what the defense attacks, the honest answer, the overclaim, the strong point it reads from the save
export const CASES = {
  'hunt:linings': { who: 'Odessa Marlow', at: 'Riverside Marina', from: (e) => e.mhLast, atk: 'Officer, you never saw my client take anything. You waited by a boat.', honest: '"I didn\'t see a theft. I saw her try to leave the county on a warrant."', over: '"I saw everything she did."', strong: (q) => q && q.contain >= 2 },
  'hunt:spool': { who: 'Wade Ormond', at: 'Fuel Depot', from: (e) => e.mhLast, atk: 'You arrested my client at a gas pump. Is buying gas a crime now?', honest: '"No. The warrant was. He was the man on it."', over: '"He was loading copper when I got there."', strong: (q) => q && q.contain >= 2 },
  'inf:backrow': { who: 'the buyer from room 12', at: 'Eastgate Motel', from: (e) => e.infLast, atk: 'Your whole case is a kid who drove stolen cars. Why should anyone believe him?', honest: '"I didn\'t take his word. His first tip checked out, and it\'s logged."', over: '"He\'s completely reliable."', strong: (q) => q && q.doc },
  'inf:graycoats': { who: 'Mr. Lisle', at: 'The Gavel Grill', from: (e) => e.infLast, atk: 'A florist\'s driver. That\'s your source? A woman who delivers lilies?', honest: '"She delivered them, and she told us what they were for. It\'s in the source file."', over: '"She saw him threaten people."', strong: (q) => q && q.doc },
  'q2:op': { who: 'Sonny Wexler', at: 'Birch Lane', from: (e) => (e.q2 || {}).op, atk: 'Officer, did your team knock before going through that gate?', honest: '"We knocked and announced, then waited. It\'s on the body cameras."', over: '"We didn\'t need to knock."', strong: (q) => q && q.book } };
Object.assign(CASES, {
  'inf:linings': { who: 'Odessa Marlow', at: 'Spokes & Spares', from: (e) => e.infLast, atk: 'Your source counted stolen goods for a living. Why is her word worth anything?', honest: '"I didn\'t take her word. Her first tip checked out on camera, and it\'s logged."', over: '"She\'s completely reliable."', strong: (q) => q && q.doc },
  'inf:kittredge': { who: 'Preston Kittredge', at: 'Hook, Line & Sinker', from: (e) => e.infLast, atk: 'A bookkeeper with a grudge. That\'s the State\'s case against my client?', honest: '"Her first tip checked out at the dock box. It\'s in the source file, with the time."', over: '"She saw him forge every page."', strong: (q) => q && q.doc },
  'inf:spool': { who: 'Wade Ormond', at: 'Green Bin Recycling', from: (e) => e.infLast, atk: 'Your source drove the truck himself. He\'d say anything to stay out of jail.', honest: '"Maybe. So we checked him: the cut fence was where he said. It\'s logged."', over: '"He has no reason to lie."', strong: (q) => q && q.doc } });
// the operation's defendant is whoever led the crew it went after (quests2s.js OPS)
const OPWHO = { backrow: ['Sonny Wexler', 'Birch Lane'], linings: ['Odessa Marlow', 'Spokes & Spares'], kittredge: ['Preston Kittredge', 'Hook, Line & Sinker'], spool: ['Wade Ormond', 'Green Bin Recycling'], graycoats: ['Mr. Lisle', 'The Gavel Grill'] };
export const caseOf = (ct) => { const C = CASES[ct.id]; if (!C || ct.id !== 'q2:op') return C; const w = OPWHO[(ct.q || {}).fac] || OPWHO.backrow; return Object.assign({}, C, { who: w[0], at: w[1], atk: 'Officer, did your team knock before going through that door?' }); };
export const courtFor = (id) => CASES[id] || null;

export function runCourt(H, ct, done) { const C = caseOf(ct), V = (globalThis.__pc || {}).VAR, f = pickFacts(H.S, DISTRICTS[4].lessons, 1, { near: 'testimony court report' }), q = (V && V.actify ? V.actify(f) : f)[0];
  const DEF = H.sayAs ? H.sayAs('ct_def', { name: 'Defense counsel', icon: '💼', role: 'The People v. ' + C.who }) : 'ct_def';
  H.dialogue([['narr', 'Courtroom 2. The People v. ' + C.who + '. You take the stand.'], [DEF, C.atk, { ks: { topic: 'cross' } }],
    ['choice', [{ t: C.honest, fx: () => { ct.honest = 1; } }, { t: C.over, fx: () => { ct.over = 1; }, reply: [[DEF, 'Then why isn\'t that in your report, Officer? ...Nothing further.']] }].sort(() => Math.random() - .5), 'The defense waits']].concat(q ? [['q', q, DEF]] : []),
    (r) => { ct.strong = !!C.strong(ct.q); ct.right = q ? ((r && r.right) || 0) : 1; ct.out = ct.honest && ct.right && ct.strong ? 'held' : 'plea'; done(); }, { kicker: 'COURT DATE · THE PEOPLE V. ' + C.who.toUpperCase(), ts: { kind: 'court', place: 'County Courthouse', mood: 'formal', cast: { ct_def: { name: 'Defense counsel', want: 'one doubt', fear: 'a witness who admits the gap', hides: 'the plea offer in his pocket' } } } });
}

export function courtClimax(ct) { const C = caseOf(ct), held = ct.out === 'held';
  return { id: 'court:' + ct.id, arc: 'Court Date · ' + C.who, title: held ? 'It Held' : 'Pleaded Down', kind: held ? 'win' : 'cost', at: 'County Courthouse', d: 4, col: held ? '#4ade80' : '#fde68a', br: ct.out, brx: { k: ct.out },
    line: held ? 'The County Courthouse, the afternoon of. The verdict is read, and the gallery is quiet.' : 'The County Courthouse, the afternoon of. A plea, signed at the defense table during the lunch recess.',
    sign: null, place: [], fac: [], who: { ['court_' + ct.id]: ct.out }, you: held ? ['Testified Clean'] : [], flags: [held ? 'arcCourtHeld' : 'arcCourtPlea'],
    rows: [held ? ['who', C.who + ': convicted. The defense found nothing in your testimony to stand on.'] : ['who', C.who + ' took a plea to less. ' + (ct.over ? 'You claimed more than your report said, and the defense lived there.' : 'The case was thinner than it looked from the street.')], held ? ['you', 'You said what you did and what you didn\'t. That held.'] : ['mood', 'The State Attorney\'s office asked for your report earlier next time.']],
    gz: [held ? C.who.replace(/^the /, 'The ') + ' Convicted' : C.who.replace(/^the /, 'The ') + ' Takes a Plea', held ? 'An officer\'s testimony holds on cross' : 'A plea to lesser charges', held ? 'A jury convicted after brief deliberation.' : 'The defendant pleaded to lesser charges before closing arguments.'],
    radio: 'Justice Row, for the log: the court date on ' + C.who + ' is closed.', hook: held ? 'ctH' : 'ctP', hookO: { who: C.who } };
}

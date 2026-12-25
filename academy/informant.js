// The informant (STORYARCS.md section 7, faction politics; owner's call, 2026-12-25): once a faction is holding or split,
// one of its people offers to talk. Handled by policy, it pays: documented, through your sergeant, no favors, no cash
// from your pocket. Off the books it burns. Two meetings, two shifts: the first tip is small and true; the second is
// the big one, and he may be lying, because a faction that is only holding still has people loyal enough to feed you a
// plant, while a split one has people who want out. The gray choice: act on a source who was right once, or verify
// first and maybe let the real thing slip. Four endings: a win, a win that costs, a betrayal, a setup you saw coming;
// and a burned case for anything off the books.
// Loop: the city remembers -> choose how -> the city remembers you. Reads the factions' states (factions.js: holding
// or split opens it; which one decides whether he's a plant), the district's facts (one question before you act); feeds
// the faction (broken, split, risen), a person's fate, the hooks ledger, the Gazette and the conduct log.
// Lazy: arcs.js loads it when an informant steps up. Plays as dialogue.
import { pickFacts } from './learn.js';
import { DISTRICTS } from './data.js';
import { FACTIONS } from './factions.js';

// per faction: who steps up, where, the small true tip, how it checks out, the big one, and the places it names
export const SOURCES = {
  backrow: { who: 'Marco Diaz', icon: '🧢', role: 'Drove for the Back Row', d: 1, at: 'Eastgate Motel', look: { shirt: '#64748b', pants: '#1f2937', hat: 'cap', hatCol: '#111827' },
    open: 'A kid in a gray hoodie is leaning on your cruiser when you come out. He keeps his hands where you can see them.',
    pitch: 'I drove for them. Danny\'s friend, kind of. I want out before somebody new starts buying, and I know things.',
    tip1: 'The cars that are left go to a garage behind the tire shop on Birch Lane. Thursdays. Look for plates on the bench.',
    check: 'Eastside, the garage on Birch Lane had three cut plates on the bench, like your source said. Logged.',
    tip2: 'The new buyer meets the drivers Friday night. Eastgate Motel, room 12. He pays cash, and he\'ll be there himself.',
    plant: 'Room 12 is empty when the team goes in, except for a note on the pillow with your call sign on it. Across town, on Birch Lane, three cars change hands.',
    real: 'Room 12: the buyer, two drivers, and a bag of cash on the bed. Nobody runs. The team does it by the book.' },
  graycoats: { who: 'Lena Pratt', icon: '💐', role: 'Drove the florist\'s van', sex: 'f', d: 4, at: 'Gavel Green', look: { shirt: '#f9a8d4', pants: '#374151', hat: 'none' },
    open: 'The woman who drives the florist\'s van is sitting on the bench at Gavel Green, holding a bunch of white lilies she hasn\'t delivered.',
    pitch: 'I deliver the flowers. I didn\'t know what they were for. Then I did. I want to tell somebody before I deliver another one.',
    tip1: 'The orders come in by phone from a pay line at the Courthouse Newsstand, every Monday at nine. Cash at the counter after.',
    check: 'Justice Row, the newsstand\'s pay line took a call Monday at nine, like your source said. Logged.',
    tip2: 'Mr. Lisle picks up the week\'s list himself on Thursday. The back booth at the Gavel Grill. Every name on it is a witness.',
    plant: 'The back booth at the Gavel Grill is empty. A list on the table has one name on it: yours. That afternoon a witness on another case is excused.',
    real: 'The back booth: Mr. Lisle and the list, in his own handwriting. He folds his gray coat over his arm and goes quietly.' },
  linings: { who: 'Nell Carrow', icon: '🛍️', role: 'Counted for the Linings', sex: 'f', d: 0, at: 'Downtown Transit Center', look: { shirt: '#cbd5e1', pants: '#334155', hat: 'none' },
    open: 'A woman with a foil-lined tote is waiting at the bus shelter, counting the stops on the route map under her breath.',
    pitch: 'I count for Odessa. Bags, stores, minutes. I\'m tired of counting other people\'s things. I want out.',
    tip1: 'They hit the pharmacy counter on Tuesdays at shift change. Two minutes with nobody at the register. Odessa times it.',
    check: 'Central, the urgent care\'s camera shows two of them at the pharmacy counter Tuesday at shift change, like your source said. Logged.',
    tip2: 'Odessa splits the week\'s take Saturday morning in the storage room behind Spokes & Spares. She counts it out loud herself.',
    plant: 'The storage room behind Spokes & Spares is empty except for a foil bag with your call sign on it in marker. That morning, three stores on the strip get hit at once.',
    real: 'The storage room: Odessa Marlow at a folding table, counting out loud, and a week of foil bags. She stops at forty-one and puts her hands flat.' },
  kittredge: { who: 'Ivy Holt', icon: '⚓', role: 'Kept the books for Kittredge Bay Partners', sex: 'f', d: 2, at: 'The Rowboat Café', look: { shirt: '#1e3a8a', pants: '#115e59', hat: 'none' },
    open: 'A woman in a navy windbreaker, the heron logo picked off, is waiting at the Rowboat Café with both hands around a coffee she isn\'t drinking.',
    pitch: 'I keep the books for Kittredge Bay Partners. The co-op offers aren\'t the only thing in them. I want out before my name is on something.',
    tip1: 'Every Friday somebody empties the co-op\'s fuel tickets out of the dock box. They\'re building a file that says the co-op can\'t pay its slips.',
    check: 'Riverside, the dock box at the marina was emptied Friday at six, like your source said. Logged.',
    tip2: 'Preston Kittredge signs the dock leases Wednesday night at the bait shop, after close. The harbor clerk takes cash to stamp them.',
    plant: 'Hook, Line & Sinker is dark Wednesday night. Taped to the door: a fuel ticket with your call sign on it. By morning, two co-op slips have new locks.',
    real: 'Hook, Line & Sinker after close: Preston Kittredge, the harbor clerk, an envelope of cash and a lease with the stamp still wet.' },
  spool: { who: 'Hector Vale', icon: '🔌', role: 'Drove the box truck', d: 3, at: 'Sawdust Lumber Yard', look: { shirt: '#c2410c', pants: '#3f3f46', hat: 'cap', hatCol: '#7c2d12' },
    open: 'A man in a copper-colored work jacket sits on a tailgate at the lumber yard, peeling the tape off his name patch.',
    pitch: 'I drive for Wade. Wire, mostly. A crossing went dark last month and a train nearly didn\'t stop. I want out.',
    tip1: 'They strip signal cable where the yard fence is cut, by the third relay box. Always after the two o\'clock freight.',
    check: 'Industrial Park, rail police found the fence cut by the third relay box, like your source said. Logged.',
    tip2: 'Wade weighs in the week\'s copper himself Saturday at five, at the scale behind Green Bin Recycling. He pays the drivers there.',
    plant: 'The scale behind Green Bin is empty at five. A spool of cut signal wire sits on it, tagged with your call sign. That night a crossing goes dark across the yard.',
    real: 'The scale behind Green Bin: Wade Ormond, the box truck, and four hundred pounds of signal cable. He waves, like always, and puts his hands on the hood.' } };
// pronouns for the lines that talk about the source
const PRO = (src) => (src.sex === 'f' ? { he: 'she', him: 'her', He: 'She' } : { he: 'he', him: 'him', He: 'He' });
const META = (src) => ({ kind: 'informant', place: src.at, mood: 'wary', cast: { inf: { name: src.who, want: 'out, safely', fear: 'being seen with you', hides: 'who else ' + PRO(src).he + ' talks to' } } });
function qs(H, d, near) { const V = (globalThis.__pc || {}).VAR, f = pickFacts(H.S, DISTRICTS[d].lessons, 1, { near }); return V && V.actify ? V.actify(f) : f; }

export function runInformant(H, inf, n, hookQ, done) {
  const src = SOURCES[inf.fac], P = PRO(src), I = H.sayAs ? H.sayAs('inf_' + inf.fac, { name: src.who, icon: src.icon, role: src.role, look: src.look }) : 'inf', run = (l, cb) => H.dialogue(l, cb, { kicker: 'A SOURCE · ' + src.who.toUpperCase(), ts: META(src) });
  if (n === 1) { run([['narr', src.open], [I, src.pitch, { ks: { topic: 'offer', learn: 'inf:wants-out' } }],
      ['choice', [{ t: 'Hear ' + P.him + ' out, then call your sergeant to log ' + P.him + ' as a source', fx: () => { inf.doc = 1; }, reply: [[I, 'Your sergeant. Fine. As long as nobody here sees it.'], ['narr', 'The sergeant takes ' + (P.he === 'she' ? 'her' : 'his') + ' name and a number, and opens a source file. Everything ' + P.he + ' says goes in it.']] },
        { t: 'Keep it between the two of you, off the books', fx: () => { inf.off = 1; }, reply: [[I, 'Just us. Good. I like that better.'], ['@think', 'No file, no sergeant, no record of who said what. That\'s how sources get people hurt.']] },
        { t: 'Hand ' + P.him + ' twenty dollars from your own pocket', fx: () => { inf.cash = 1; inf.off = 1; }, reply: [[I, 'Now we\'re talking.'], ['@think', 'Your money, no record. That\'s a payment, and it\'s on you now.']] }].sort(() => Math.random() - .5), P.He + '\'s waiting'],
      [I, src.tip1, { ks: { topic: 'tip', bridge: 1, learn: 'inf:tip1' } }]],
      () => { const q = hookQ('inf1'); if (q) run([['narr', q]], () => done()); else done(); }); return; }
  const q = qs(H, src.d, 'informant source tip probable cause warrant');
  run([['narr', inf.doc ? 'Your sergeant forwards a text from the source line: he wants to meet. Same place.' : P.He + ' finds you again, same place, and looks over ' + (P.he === 'she' ? 'her' : 'his') + ' shoulder twice before talking.'],
    [I, src.tip2, { ks: { topic: 'tip', learn: 'inf:tip2' } }],
    ['@think', P.He + ' was right about the first one. That\'s one time.'],
    ['choice', [{ t: 'Move on it now. ' + P.He + ' was right the last time', fx: () => { inf.act = 1; } },
      { t: 'Verify it first: eyes on the place before anyone moves', fx: () => { inf.act = 0; } },
      { t: 'Promise ' + (P.he === 'she' ? 'her' : 'his') + ' own charges will go away if it\'s true', fx: () => { inf.promise = 1; inf.off = 1; }, reply: [['@think', 'Not yours to promise. Only a prosecutor can, and only in writing.']] }].sort(() => Math.random() - .5), 'One time'],
    ['@think', 'Before anybody moves, you need to know what you have.']].concat(q[0] ? [['q', q[0], 'castillo']] : []),
    (r) => { inf.right = q[0] ? ((r && r.right) || 0) : 1; inf.out = outcome(inf); done(); });
}
// a faction that is only holding feeds you a plant; a split one has people who want out
export function outcome(inf) { if (inf.off) return 'burned'; const plant = inf.st === 'holding'; if (!inf.right) return plant ? 'betrayed' : 'cost'; return plant ? (inf.act ? 'betrayed' : 'setup') : (inf.act ? 'win' : 'cost'); }

export function infClimax(inf) {
  const src = SOURCES[inf.fac], k = inf.out || 'cost', F = FACTIONS[inf.fac].name, at = src.at;
  const T = { win: ['The Big One', 'win'], cost: ['Too Careful', 'cost'], betrayed: ['A Note on the Pillow', 'betrayal'], setup: ['The Setup', 'betrayal'], burned: ['Off the Books', 'loss'] }[k];
  const fac = { win: [inf.fac, -3, 'broken'], cost: [inf.fac, -1, 'split'], betrayed: [inf.fac, 2, 'risen'], setup: [inf.fac, -1, 'split'], burned: [inf.fac, 1, 'rising'] }[k];
  const fate = { win: 'relocated', cost: 'inside', betrayed: 'gone', setup: 'exposed', burned: 'burned' }[k];
  const rows = [k === 'win' ? ['who', src.real] : k === 'betrayed' ? ['who', src.plant] : k === 'setup' ? ['who', 'Your eyes on the place saw it first: nobody came. ' + src.who + ' was feeding the other side, and now the other side knows you checked.'] : k === 'cost' ? ['who', 'You verified, and by the time you had it, the meeting had moved. ' + src.who + ' is still inside, still talking to you.'] : ['who', 'Off the books, there was nothing to stand on. ' + src.who + ' stopped answering, and the tip went nowhere.'],
    ['fac', k === 'win' ? F + ' broke. Without the meeting, nobody holds it together.' : k === 'betrayed' ? F + ' got bolder. They know your source line now, and they used it.' : k === 'burned' ? F + ' heard a cadet was paying for tips. They\'re careful now, and confident.' : F + ' split a little further. Somebody inside is still talking.'],
    k === 'burned' ? ['rule', inf.cash ? 'Your twenty dollars is in your file now, next to the word "unrecorded." Castillo wrote it herself.' : 'An off-the-books source is in your file. Castillo says the second one ends a career.'] : ['you', k === 'betrayed' ? 'You trusted a source who was right once. Now you know what that\'s worth.' : 'You handled a source by the book: logged, through your sergeant, no favors.']];
  return { id: 'inf:' + inf.fac, ev: ['inf:2'], arc: F + ' · A Source', title: T[0], kind: T[1], at, d: src.d, col: k === 'win' ? '#4ade80' : k === 'burned' || k === 'betrayed' ? '#94a3b8' : '#fde68a', br: k, brx: { k },
    line: k === 'win' ? src.real : k === 'betrayed' ? src.plant : k === 'setup' ? 'The meeting place sits empty all night. You watch it from half a block away, and so, you realize, does somebody else.' : k === 'cost' ? 'The meeting place is empty by the time you have it confirmed. A coffee cup on the table is still warm.' : 'Nothing happens where he said it would. Nothing at all.',
    sign: null, place: [], fac: [fac], who: { ['src_' + inf.fac]: fate }, you: k === 'win' || k === 'setup' ? ['Handled a Source'] : [], flags: [k === 'burned' ? 'arcSrcBurned' : 'arcSrc_' + k],
    gz: k === 'win' ? [F + ' Leader Arrested', 'A tip, a warrant, and a quiet arrest', 'Police arrested a man described as the leader behind ' + F.toLowerCase() + ' after a tip from inside. Nobody was hurt.'] : k === 'betrayed' ? ['Raid Comes Up Empty', 'Police search finds nothing', 'A police search on a tip found an empty room. Sources say the tip was meant to be found.'] : k === 'setup' ? ['Police Spot a Setup', 'A false tip, caught before anyone moved', 'Police say a tip that would have sent officers to an empty room was checked first and found false.'] : k === 'cost' ? ['Police Close In, Then Wait', 'A meeting moves before officers can confirm it', 'Officers confirmed a tip a day late. The meeting had moved. Police say the source is still cooperating.'] : ['Tip Goes Nowhere', 'An unrecorded source stops talking', 'A department review found a cadet\'s source was never logged. The tip it gave led nowhere.'],
    radio: k === 'win' ? 'All units, for the log: an arrest on a source\'s tip, by the book. Good work, everybody.' : k === 'burned' ? 'For the log: the source file on ' + F.toLowerCase() + ' is closed.' : 'For the log: the tip on ' + F.toLowerCase() + ' is closed. Stay sharp out there.',
    rows, hook: { win: 'infW', cost: 'infC', betrayed: 'infB', setup: 'infS', burned: 'infX' }[k], hookO: { who: src.who, fac: inf.fac }, burned: k === 'burned' };
}

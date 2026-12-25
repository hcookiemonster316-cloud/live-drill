// Arc V, The New Buyer (STORYARCS.md section 2; Eastside, stage 4). Opens only if the Back Row held after the Gray
// Sedan's turning point (branches B and C: Danny took his plea), once Danny is home from county. Sonny Wexler, a tow
// driver who never wears sunglasses, is buying cars, and he's offered Danny five hundred a car. Two shifts. One: Danny
// tells you about the offer; how you talk to him, and whether you take it to his probation officer, are the choices
// (both lawful; the probation officer is the hard trade). Two: Danny chooses, and what he weighs is you: Rosa's warning
// written down with the date (chapter 2), how you talked to him now, whether Rosa trusts you, and the trial.
// Endings: Danny takes the job and the Back Row breaks (room 12 at the Eastgate Motel goes to a family); Danny takes
// Sonny's money and the Back Row rises (Sonny's tow yard on Birch Lane, and a crash on Birch Lane nobody could have
// reached in time, the tragedy); or the probation officer, and Danny goes back in while his statement breaks the ring.
// The move outside policy (ask a probationer to wear a wire, off the books) never pays.
// Loop: the city remembers -> choose how -> the city remembers. Reads S.ever (the Back Row's state, Danny's fate, the
// verdict), old flags and Rosa's trust; feeds the Back Row, the Eastside front, Danny's and Sonny's fates, two signs and
// the hooks ledger. Lazy: arcs.js loads it. Plays as dialogue.
import { pickFacts } from './learn.js';
import { DISTRICTS } from './data.js';

const META = { kind: 'arc5', place: 'Eastside', mood: 'uneasy', cast: { a5_danny: { name: 'Danny Ortega', want: 'a way to help his grandmother that isn\'t a car', fear: 'going back in', hides: 'that he already met Sonny once' } } };
export function danny5(H) { const L = { shirt: '#1d4ed8', pants: '#1f2937', hat: 'cap', hatCol: '#111827' }; return H.sayAs ? H.sayAs('a5_danny', { name: 'Danny Ortega', icon: '🧢', role: 'Home from county', look: L }) : 'a5_danny'; }
// how much Danny weighs you: Rosa's warning dated, how you talked to him now, Rosa's trust, the verdict
export function weigh(S, a5) { const F = S.flags || {}, ever = S.ever || {}; return (F.rosaToldDate ? 1 : 0) /* Rosa was in the second row at his hearing */ + (F.reportedThreat ? 1 : 0) + (a5.talk === 'glad' ? 1 : 0) + (((S.npc || {}).rosa || 0) >= 3 ? 1 : 0) + ((ever.who || {}).lassiter === 'prison' ? 1 : 0) + (a5.right ? 0 : -1) - (a5.wire ? 2 : 0); }

export function runArc5(H, a5, n, hookQ, done) {
  const D = danny5(H), run = (l, cb) => H.dialogue(l, cb, { kicker: 'THE GRAY SEDAN · ARC V · THE NEW BUYER', ts: META }), rosaShut = ((H.S.ever || {}).who || {}).rosa === 'closes at six';
  if (n === 1) { run([['narr', rosaShut ? 'Rosa\'s Bodega, ten to six. Danny is stacking the chairs for her, home from county two weeks, thinner, and quiet.' : 'Rosa\'s Bodega. Danny is behind the register, home from county two weeks, thinner, counting the change twice.'],
      [D, 'You\'re the one from the rail yard. ...It\'s okay. You were straight with me. That\'s more than most.', { ks: { topic: 'home' } }],
      (H.S.flags || {}).rosaToldDate ? [D, 'Grandma was at my hearing. Second row. She closed the store for it. She never closes.', { ks: { topic: 'home', bridge: 1 } }] : [D, 'Grandma made the hearing late. She stood at the back. I didn\'t see her till after.', { ks: { topic: 'home', bridge: 1 } }],
      [D, 'A tow driver came by. Sonny. No sunglasses, real friendly. Five hundred a car, he said. Nobody\'s buying since Vic, so he is.', { ks: { topic: 'sonny', bridge: 1, learn: 'sonny:offer' } }],
      ['choice', [{ t: '"I\'m glad you\'re home. What do you want?"', fx: () => { a5.talk = 'glad'; }, reply: [[D, 'What I want? ...Brakes. Earl said he\'d teach me if I ever got out. I don\'t know if he meant it.']] },
        { t: '"One more car is years, Danny. Not months."', fx: () => { a5.talk = 'warn'; }, reply: [[D, 'I know the math. I did eleven months of the math.']] },
        { t: '"Wear a wire on Sonny. Just between us."', fx: () => { a5.wire = 1; }, reply: [[D, 'A wire. Just between us. ...You sound like Vic.'], ['@think', 'A probationer, no paperwork, no prosecutor. That isn\'t a plan. It\'s a way to get him hurt.']] }].sort(() => Math.random() - .5), 'Danny waits'],
      ['@think', 'His probation officer would want to know about Sonny\'s offer. So would Danny, about what happens if you tell.'],
      ['choice', [{ t: 'Take Sonny\'s offer to Danny\'s probation officer', fx: () => { a5.po = 1; }, reply: [['@think', 'By the book. Danny reported a contact; the PO has to act on it. It will cost him either way.']] },
        { t: 'Keep it between you and Danny for now', fx: () => { a5.po = 0; }, reply: [['@think', 'He told you. Let him choose. You\'ll know by Friday.']] }], 'What you do with it']],
      () => { const q = hookQ('a5a'); if (q) run([['narr', q]], () => done()); else done(); }); return; }
  const q = (() => { const V = (globalThis.__pc || {}).VAR, f = pickFacts(H.S, DISTRICTS[1].lessons, 1, { near: 'vehicle tow stolen' }); return (V && V.actify ? V.actify(f) : f)[0]; })();
  run([['narr', 'Friday. The tow truck with dual rear wheels idles across from ' + (rosaShut ? 'Rosa\'s dark window' : 'Rosa\'s') + '. Danny is on the curb, keys to nothing in his hand.'], ['@think', 'Whatever you say now, say it right.']].concat(q ? [['q', q, 'castillo']] : []),
    (r) => { a5.right = q ? ((r && r.right) || 0) : 1; a5.out = a5.po ? 'trade' : weigh(H.S, a5) >= 2 ? 'job' : 'sonny'; const end = a5.out === 'job' ? [[D, 'Tell Earl I\'ll be there Saturday. Seven. Early.'], ['narr', 'The tow truck waits ten minutes, then pulls away.']] : a5.out === 'sonny' ? [[D, 'Five hundred a car. Grandma\'s rent is due. Don\'t look at me like that.'], ['narr', 'He crosses the street. The tow truck\'s door opens before he reaches it.']] : [['narr', 'The probation officer\'s car pulls up behind the tow truck. Danny sees it, and sees you, and doesn\'t say anything at all.']];
      run(end, () => done()); });
}

export function arc5Climax(a5) { const k = a5.out || 'sonny';
  const rows = k === 'job' ? [['who', 'Danny Ortega works at Big Earl\'s, Saturdays and two nights a week. Earl says he\'s the only one who cleans the bay.'], ['fac', 'The Back Row broke. Sonny Wexler couldn\'t find a driver who would.'], ['place', 'Room 12 at the Eastgate Motel has a new door and a new tenant: a family, with a kid\'s bike outside.']]
    : k === 'sonny' ? [['who', 'Danny Ortega drives for Sonny Wexler now.'], ['fac', 'The Back Row rose. Sonny\'s tow yard opened on Birch Lane, and the Eastside car ring starts every round at one.'], ['place', 'Birch Lane has speed humps and a memorial now. One of Sonny\'s drivers crashed there at 3 a.m. Nobody could have reached it.']]
    : [['who', 'Danny Ortega went back in on a violation. His statement named every car and every driver.'], ['fac', 'The Back Row broke on his statement. Sonny Wexler was arrested at his tow yard before it opened.'], ['place', 'Room 12 at the Eastgate Motel went to a family.'], ['mood', 'Rosa hasn\'t spoken to you since. She still puts the date on every letter.']];
  return { id: 'arc5', arc: 'The Gray Sedan · Arc V', title: k === 'job' ? 'Saturday, Seven, Early' : k === 'sonny' ? 'Birch Lane' : 'By the Book, Again', kind: k === 'job' ? 'win' : k === 'sonny' ? 'tragedy' : 'trade', at: k === 'sonny' ? 'Birch Lane' : 'Eastgate Motel', d: 1, col: k === 'sonny' ? '#94a3b8' : '#4ade80', br: k, brx: { k },
    line: k === 'job' ? 'Eastside, Saturday morning. Big Earl\'s bay door is up at five to seven, and Danny is already sweeping it.' : k === 'sonny' ? 'Birch Lane, the morning after. Flowers on the curb, a new speed hump, and a tow yard down the street with its lights still on.' : 'Eastside, the morning after. The tow yard on Birch Lane is padlocked, and Rosa\'s door is still locked at noon.',
    sign: k === 'sonny' ? ['BIRCH LANE', 'SLOW · 15'] : ['ROOM 12', 'A FAMILY NOW'], place: [k === 'sonny' ? { d: 1, at: 'Birch Lane', sign: 'BIRCH LANE', sub: 'SLOW · 15', col: '#94a3b8' } : { d: 1, at: 'Eastgate Motel', sign: 'ROOM 12', sub: 'A FAMILY NOW', col: '#4ade80' }],
    fac: [['backrow', k === 'sonny' ? 3 : -3, k === 'sonny' ? 'risen' : 'broken']], who: { danny: k === 'job' ? 'earl' : k === 'sonny' ? 'sonny' : 'county', sonny: k === 'sonny' ? 'tow yard' : 'arrested' }, you: k === 'sonny' ? [] : ['Broke the Back Row'], flags: [k === 'job' ? 'arcDannyJob' : k === 'sonny' ? 'arcDannySonny' : 'arcDannyPO'],
    gz: k === 'job' ? ['Car Ring Has No Drivers Left', 'The last buyer on Eastside can\'t find anyone who\'ll drive', 'A tow operator trying to restart a car theft ring on Eastside found no takers, police said.'] : k === 'sonny' ? ['Crash on Birch Lane', 'A stolen car, 3 a.m., and a street that wants speed humps', 'A young man driving a stolen car died on Birch Lane early this morning. Neighbors had asked for speed humps for a year. The city installed them by noon.'] : ['Tow Operator Arrested', 'A probationer\'s statement breaks an Eastside car ring', 'Police arrested an Eastside tow operator after a young man on probation reported his offer. The young man is back in custody on a violation.'],
    radio: k === 'sonny' ? 'Eastside, for the log: Birch Lane is reopened. Speed humps are in. Drive it slow.' : 'Eastside, for the log: no car thefts from the plaza or the motel overnight.',
    rows, hook: k === 'job' ? 'a5j' : k === 'sonny' ? 'a5s' : 'a5t', front: k === 'sonny' ? 1 : -2 };
}

// a gray choice between Arc III and Arc V (STORYARCS.md section 8, "whether to tell Rosa the day Danny's court date moves"):
// the public defender calls the substation, the hearing moved up, and it isn't confirmed yet. Tell Rosa now, and she
// closes the store and sits in the second row, and Danny sees her; wait until it's sure, and she makes it late and
// stands at the back. Both are kind and both are lawful; Danny weighs it in Arc V.
export function runCourtMove(H, st, hookQ, done) { const R = H.sayAs ? H.sayAs('a5_rosa', { name: 'Rosa', icon: '🥫', role: 'Rosa\'s Bodega' }) : 'rosa', run = (l, cb) => H.dialogue(l, cb, { kicker: 'THE GRAY SEDAN · A COURT DATE', ts: { kind: 'arc5', place: 'Eastside', mood: 'quiet', cast: { a5_rosa: { name: 'Rosa', want: 'to be there for him', fear: 'getting her hopes up again', hides: 'how short the rent is' } } } });
  run([['narr', 'Rosa\'s Bodega. The public defender called the substation this morning: Danny\'s hearing moved up to Thursday at nine. It isn\'t confirmed until the clerk sends it.'],
    [R, 'You look like you came in to tell me something. Or not to.', { ks: { topic: 'date', learn: 'danny:hearing' } }],
    ['choice', [{ t: '"Danny\'s hearing moved to Thursday at nine. Come."', fx: () => { st.told = 1; }, reply: [[R, 'Thursday. I\'ll close. I haven\'t closed on a weekday since his grandfather died.'], ['@think', 'If it moves again, she closed for nothing. If it doesn\'t, he sees her.']] },
      { t: '"Nothing sure yet. I\'ll know tomorrow, and I\'ll tell you."', fx: () => { st.told = 0; }, reply: [[R, 'You\'re a bad liar. ...Fine. Tomorrow. I\'ll wait.'], ['@think', 'If it moves again, she was spared it. If it doesn\'t, she has one day\'s notice.']] }].sort(() => Math.random() - .5), 'Rosa waits']], () => { const q = hookQ('dcm'); if (q) run([['narr', q]], () => done()); else done(); }); }


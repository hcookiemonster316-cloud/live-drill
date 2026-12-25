// The manhunt (STORYARCS.md section 7): a faction leader runs after their crew breaks, and the search goes across two
// districts over two shifts. It's built on the perimeter and K9 lessons: contain, don't chase. Shift one, the sighting in
// their own district: set the perimeter and bring the dog, or chase into a crowd and lose them. Shift two, the last place
// they can go, in another district: wait them out, or move too soon. A capture with no pursuit is the win; a leader who
// slips the county is the cost; the move outside policy (a roadblock of your own, everyone off a bus at gunpoint, a chase
// through a crowd) never pays. It answers the hook the front's turning point left ("she wasn't in the van").
// Loop: the turning point -> the hook -> a search -> the city remembers. Reads the front's turning point (arcs.js) and the
// district's facts; feeds the leader's fate, the unit's respect (K9, a line), the hooks ledger and the Gazette.
// Lazy: arcs.js loads it. Plays as dialogue.
import { pickFacts } from './learn.js';
import { DISTRICTS } from './data.js';

export const HUNTS = {
  linings: { who: 'Odessa Marlow', d0: 0, at0: 'Downtown Transit Center', d1: 2, at1: 'Riverside Marina', tell: 'counting the bus bays out loud under her breath',
    s1: 'A woman in a long coat at the Transit Center, counting the bus bays under her breath. She sees your car and stops counting.', s2: 'Riverside Marina at dusk. A woman who counts out loud has paid a boat captain cash to go downriver at nine.' },
  spool: { who: 'Wade Ormond', d0: 3, at0: 'Big Rig Truck Stop', d1: 1, at1: 'Fuel Depot', tell: 'wearing work gloves in July',
    s1: 'A man in work gloves at the truck stop counter, buying coffee for a long drive. He waves at your car, the way the Spool Men always wave.', s2: 'The Fuel Depot on Eastside, after midnight. A box truck with fresh paint is gassing up, and the man at the pump is wearing work gloves.' } };
const META = (h) => ({ kind: 'manhunt', place: h.at0, mood: 'tense', cast: { mh: { name: h.who, want: 'out of the county', fear: 'the dog', hides: 'where the money is' } } });
function q1(H, d) { const V = (globalThis.__pc || {}).VAR, f = pickFacts(H.S, DISTRICTS[d].lessons, 1, { near: 'perimeter containment K9 search' }); return (V && V.actify ? V.actify(f) : f)[0]; }

export function runHunt(H, mh, n, hookQ, done) {
  const h = HUNTS[mh.fac], run = (l, cb) => H.dialogue(l, cb, { kicker: 'MANHUNT · ' + h.who.toUpperCase() + ' · ' + n + ' OF 2', ts: META(h) });
  if (n === 1) { const q = q1(H, h.d0); run([['narr', h.s1, { ks: { topic: 'sighting' } }],
      ['choice', [{ t: 'Set a perimeter on the exits and call for K9', fx: () => { mh.contain = (mh.contain || 0) + 1; }, reply: [['narr', 'Three units on the exits, the dog on the way. They walk the other way, into the box you just drew.'], ['@think', 'Contain, don\'t chase. Let the dog do the running.']] },
        { t: 'Go after them on foot, into the crowd', fx: () => { mh.chase = 1; }, reply: [['narr', 'A crowd, a turnstile, a closing door. Gone. The dog arrives to an empty platform.']] },
        { t: 'Block the lane with your car and pull everyone off the bus', fx: () => { mh.tempt = 1; }, reply: [['narr', 'Forty people on the curb, a complaint for every one of them, and not one of them is who you wanted.']] }].sort(() => Math.random() - .5), 'They\'ve seen you']]
      .concat(q ? [['@think', 'The K9 handler will ask how you set it up.'], ['q', q, 'castillo']] : []),
      (r) => { mh.r1 = q ? ((r && r.right) || 0) : 1; const hk = hookQ('mh1'); if (hk) run([['narr', hk]], () => done()); else done(); }); return; }
  const q = q1(H, h.d1); run([['narr', h.s2, { ks: { topic: 'last place' } }],
    ['choice', [{ t: 'Wait for the units and the dog, then call it out', fx: () => { mh.contain = (mh.contain || 0) + 1; }, reply: [['narr', 'Units on both ends. You call it over the loudspeaker, once, calm. The dog barks once. Hands go up.']] },
      { t: 'Move in alone before they can leave', fx: () => { mh.chase = 1; }, reply: [['narr', 'You\'re ten steps out when they see you. Then it\'s a foot chase in the dark, and it ends at the water with nobody in your hands.']] },
      { t: 'Shoot out a tire so they can\'t leave', fx: () => { mh.tempt = 2; }, reply: [['narr', 'Not a policy anyone would sign. The sergeant pulls you off the hunt on the radio, and the boat leaves without you.']] }].sort(() => Math.random() - .5), 'The last place']]
    .concat(q ? [['q', q, 'castillo']] : []),
    (r) => { mh.r2 = q ? ((r && r.right) || 0) : 1; mh.out = !mh.tempt && !mh.chase && mh.contain >= 2 && (mh.r1 || mh.r2) ? 'caught' : 'gone'; done(); });
}

export function huntClimax(mh) { const h = HUNTS[mh.fac], k = mh.out || 'gone', caught = k === 'caught';
  return { id: 'hunt:' + mh.fac, arc: 'Manhunt · ' + h.who, title: caught ? 'No Pursuit' : 'Over the County Line', kind: caught ? 'win' : 'cost', at: h.at1, d: h.d1, col: caught ? '#4ade80' : '#94a3b8', br: k, brx: { k },
    line: caught ? h.at1 + ', the night of. ' + h.who + ' sits on the curb in cuffs, and the dog sits next to them, very pleased.' : h.at1 + ', the night of. Taillights going over the county line, and a K9 handler shaking his head.',
    sign: null, place: [], fac: [], who: { ['lead_' + mh.fac]: caught ? 'arrested' : 'gone' }, you: caught ? ['Contained, Not Chased'] : [], flags: [caught ? 'arcHunt_' + mh.fac : 'arcHuntGone_' + mh.fac],
    rows: [caught ? ['who', h.who + ' was taken without a pursuit, at the last place there was to go.'] : ['who', h.who + ' slipped the county. The crew stays broken, and its leader is someone else\'s problem now.'],
      caught ? ['you', 'Sgt. Fontaine of K9 told the squad room the perimeter was textbook. He used your name.'] : ['mood', 'K9 says the perimeter had a hole in it. They didn\'t say whose.']],
    gz: caught ? [h.who + ' Arrested Without a Chase', 'A perimeter, a dog, and nobody hurt', 'Police arrested ' + h.who + ' after a two-day search. Officers set a perimeter and waited. Nobody was hurt.'] : [h.who + ' Leaves the County', 'A two-day search ends at the county line', 'A two-day search for ' + h.who + ' ended when a vehicle crossed into the next county. A warrant is out.'],
    radio: caught ? 'All units, ' + h.who + ' is in custody. No pursuit. Thank you, K9.' : 'All units, the search for ' + h.who + ' is suspended. Warrant is active.', hook: caught ? 'mhC' : 'mhG', hookO: { who: h.who } };
}

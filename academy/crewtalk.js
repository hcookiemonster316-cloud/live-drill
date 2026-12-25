// Walking up to a crew's people (STORYARCS.md section 3: "a faction's people act differently on the street"). The people
// facfolk.js stands on a crew's turf can be talked to: a short exchange on the shared conversation state (talkstate.js),
// said the way the crew stands (rising, risen, holding, split, broken, or an ally) and what you've done to it (its front's
// turning points). Then one choice, inside policy:
//   ask how the block's been: a split crew or a broken one gives you a lead (its front's look-into-it on the map), an
//     ally gives you a rumor to follow; a crew on the rise tells you nothing
//   say the corner is watched: a crew still finding its feet drifts off for the night (its clock holds a shift); a risen
//     one tells you you'll see whose corner it is (a hook, cliff.js 'cw')
//   tell them to empty their pockets: no reason, no search; your sergeant says so on the air, and he won't talk to you
// A split crew's talker also tells you somebody is leaving (the same hook, paid by the front's turning point or on its
// own a few shifts on). Once a shift per crew. Loop: drive the city -> a word on the street -> a lead -> the front, the
// hooks and the rumors. Reads the factions (S.ever.fac) and the turning points (S.ever.log); writes only S.crewT (who
// you talked to, when), the front's hold (S.fronts[d].push) and the hooks ledger through arcs.js. Loaded on first talk.
import { FACTIONS } from './factions.js';
import { TURF } from './facfolk.js';

const pc = () => globalThis.__pc || {};
// each crew's words: who talks, what they don't wear anymore, what nobody is doing tonight, and what you did to them
const CREW = {
  linings: { who: 'Woman with a lined bag', look: 'foil bags', trade: 'shopping', brk: 'You kept that pharmacy open. Half the strip knows your face now.', lost: 'Remember when the strip had two clerks for six stores? We do.' },
  backrow: { who: 'Kid in a gray hoodie', look: 'hoodie', trade: 'buying cars', brk: 'You lit the back row. Nobody parks a car for us there anymore.', lost: 'That lot went dark again. Funny how fast.' },
  kittredge: { who: 'Man in a navy blazer', look: 'blazer', trade: 'selling lots', brk: 'The Co-op got a lawyer. Somebody told them how. I wonder who.', lost: 'Two more boats sold this month. Progress.' },
  spool: { who: 'Man in a copper jacket', look: 'copper jacket', trade: 'pulling wire', brk: 'Locked boxes on every pole now. You know what a padlock costs a working man?', lost: 'The crossing went dark at rush hour. Not my fault. Not my wire.' },
  graycoats: { who: 'Man in a gray coat', look: 'gray coat', trade: 'sending flowers', brk: 'The witness stayed. People talk about it on these steps.', lost: 'Two witnesses changed their minds. Courthouses are stressful places.' }
};
const ALLY = { coop: { who: 'Co-op fisherman', open: ['Officer. The nets are in, the slips are paid. That\'s a good day on this dock.', 'You again. Hal says you\'re the one who asks before you look.'], brk: 'Since the blazers pulled out, my boat\'s the only thing I owe on.' },
  porch: { who: 'Porch Watch neighbor', open: ['There you are. Ruth says you actually read what we write down.', 'Evening, officer. The notebook\'s been busy. Want to hear it?'], brk: 'The lot\'s lit now. Ruth sits out past nine. She hasn\'t done that in years.' } };
// the first line, by how the crew stands (two each, the shift picks; never the same one twice in a row)
const OPEN = { rising: ['Officer. Nice night to stand on a sidewalk. Free country, right?', 'You lost? It\'s quiet out here. We like it quiet.'],
  risen: ['Back again. You know nothing happens out here unless the boss says so.', 'Look who it is. We were here before you, and we\'ll be here after.'],
  holding: ['We\'re waiting on a friend. Waiting is legal.', 'Nothing to see. Nobody\'s {trade} tonight.'],
  split: ['Don\'t stand too close. If they see me talking to you, I\'m done.', 'Half of us don\'t come around anymore. You did that, or somebody did.'],
  broken: ['I don\'t wear the {look} anymore. You can stop looking at me like that.', 'Coffee. That\'s all I carry now. Ask anybody.'] };
const READ = { rising: 'Two of them, easy, watching the street like they own the view.', risen: 'Three of them now, and a lookout on the corner. They don\'t move when you walk up.', holding: 'They keep checking the street. Waiting for a buyer who hasn\'t come.',
  split: 'Their backs are to each other. One keeps glancing at the other.', broken: 'Plain clothes, a paper cup, nowhere to be. He used to stand here in colors.' };

export function talk(s, FAC, H0, done) { const P = pc(), S = P.S, F = FACTIONS[s.id], ally = !!F.ally, st = ally ? 'ally' : FAC.of(s.id).st, sh = H0.shiftNo ? H0.shiftNo() : 0, T = (S.crewT = S.crewT || {}), C = CREW[s.id], A = ALLY[s.id];
  const plain = s.k === 'w', name = plain ? 'Man with a coffee' : ally ? A.who : C.who, me = P.sayAs('crew_' + s.id + (plain ? 'p' : ''), { name, icon: F.icon, role: plain ? 'Used to stand with ' + F.name : ally ? F.name : 'One of ' + F.name });
  const ts = { kind: 'crew', place: TURF[s.id], mood: st, cast: { [me]: { name, want: ally ? 'to be listened to' : F.want, fear: F.fear, hides: ally ? '' : 'who runs it' } }, known: ['crew:' + s.id] }, kick = (F.name + ' · ' + TURF[s.id]).toUpperCase();
  if (T[s.id] === sh) { P.dialogue([[me, ally ? 'Twice in one shift? Go on, the block needs you more than I do.' : 'We talked already. Go do your job.', { ks: { topic: 'again' } }]], done, { kicker: kick, ts }); return; }
  T[s.id] = sh; if (H0.saveS) H0.saveS();
  const log = ((S.ever || {}).log || []).map((x) => x.id), d = F.front != null ? F.front : F.d, did = (k) => log.indexOf('front' + d + k) >= 0;
  const fill = (t) => t.replace('{trade}', C ? C.trade : '').replace('{look}', C ? C.look : '');
  const pick2 = (a) => fill(a[(sh + (s.id.length)) % a.length]);
  const L = [[me, ally ? pick2(A.open) : pick2(OPEN[st] || OPEN.rising), { ks: { topic: 'block', learn: 'crew:met' } }]];
  if (!ally) L.push(['@think', READ[st] || READ.rising]);
  const deed = ally ? (did('brk') || did('back') ? A.brk : null) : did('lost') ? C.lost : did('brk') || did('back') ? C.brk : null; if (deed) L.push([me, deed, { ks: { topic: 'block' } }]);
  const opts = [{ t: '"How has the block been?"', key: 'ask', fx: () => { pick = 'ask'; } }];
  if (ally) opts.push({ t: '"Thanks for keeping an eye out."', key: 'thank', fx: () => { pick = 'thank'; } });
  else if (st !== 'split' && st !== 'broken') opts.push({ t: '"Just so you know, this corner is watched."', key: 'watch', fx: () => { pick = 'watch'; } }, { t: 'Tell them to empty their pockets', key: 'search', fx: () => { pick = 'search'; } });
  opts.push({ t: '"Have a good night."', key: 'bye', fx: () => { pick = 'bye'; } });
  let pick = null; L.push(['choice', opts, name]);
  P.dialogue(L, () => after(), { kicker: kick, ts });
  function after() { const R = [], H = P.UC || {}, FR = H.FR, AR = H.AR, rep = (t, k) => R.push([me, t, { ks: { reply: k } }]);
    if (pick === 'ask') {
      if (ally) { rep(s.id === 'porch' ? 'Funny you ask. Somebody\'s been sitting in a car on our street. Ruth wrote it down.' : 'Funny you ask. There\'s talk on the dock. Somebody you should hear it from.', 'ask'); R.push(['fx', () => { try { if (P.RUM && P.RUM.hear(true) && P.award) P.award(15, 'a word on the street'); } catch (e) {} }]); }
      else if (st === 'split' || st === 'broken') { const Pt = FR && FR.lead ? FR.lead(d) : null;
        if (Pt) { rep((st === 'split' ? 'Off the record? Go look at ' : 'The ones left are still at it. Go look at ') + Pt.look.toLowerCase() + '.', 'ask'); R.push(['@think', 'A lead. It\'s on the map.']); R.push(['fx', () => { if (P.award) P.award(15, 'a word on the street'); }]); }
        else rep('Quiet. Honestly. Come back when it isn\'t.', 'ask');
        if (st === 'split' && AR && AR.hooks) { const q = AR.hooks.open('cw', { d, k: 'split', name: F.name, at: TURF[s.id] }); if (q) R.push([me, 'And ask me again in a few days. Somebody\'s leaving, and it isn\'t me.']); } }
      else rep(st === 'risen' ? 'The block\'s great. Ask somebody who cares.' : 'Same as always. Why, you writing a book?', 'ask'); }
    else if (pick === 'watch') {
      if (st === 'risen') { rep('Watched. Sure. You\'ll see whose corner it is.', 'watch'); if (AR && AR.hooks) AR.hooks.open('cw', { d, k: 'risen', name: F.name, at: TURF[s.id] }); }
      else { rep('Watched. Okay. We\'ll take the night off, then.', 'watch'); R.push(['@think', 'They drift off the corner. Whatever they had planned, it waits a shift.']);
        R.push(['fx', () => { const c = (S.fronts || {})[d]; if (c) c.push = sh; (S.crewOff = S.crewOff || {})[s.id] = sh; if (H0.saveS) H0.saveS(); if (P.award) P.award(10, 'a corner watched'); }]); } }
    else if (pick === 'search') { rep('For what? Standing?', 'search'); R.push(['castillo', '(over the radio) Standing on a sidewalk isn\'t a reason. You need one before you touch anybody.']); R.push(['@think', 'No reason, no search. And now he won\'t say a word to me.']); }
    else if (pick === 'thank') { rep('Somebody has to. You\'re the one who reads it, though.', 'thank'); R.push(['fx', () => { if (P.award) P.award(10, 'kept in touch'); }]); }
    else rep(ally ? 'You too. Mind the curb.' : 'Sure, officer.', 'bye');
    P.dialogue(R, done || (() => {}), { kicker: kick, ts }); }
}

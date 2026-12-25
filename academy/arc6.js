// Arc VI, Week Nine (STORYARCS.md section 2; senior years, stage 5) and the mentorship quest type (section 7). Opens
// once the trial is over, at rank six and up, with most of the city's facts known: Castillo's twenty-third year, a letter
// from Lassiter wherever the trial left him, and a new class. Castillo asks you to train one of them. Two shifts: the ask
// and the first ride-along, then two more calls with your cadet. Each call is a mistake you could have made yourself, and
// the save remembers whether you did (the free hot dog, the back door, the TV handed back): the debrief is yours to give.
// Ask what they saw before you tell them, and they learn; tell them flat, and they comply; write their report for them
// (the thing you didn't let anyone do for Pike) and it never pays.
// Endings: you become a Field Training Officer with a cadet who turns out well, or one who quits; and Castillo takes the
// watch commander's chair, stays on as your partner, or retires to fish with Walsh, by your record with her across the
// whole story.
// Loop: your career grows -> the people who come after. Reads the main story's flags, the trial's verdict (S.ever),
// the facts; feeds the player's title (FTO), Castillo's fate, the cadet's fate, the hooks ledger and the Gazette.
// Lazy: arcs.js loads it. Plays as dialogue.
import { pickFacts } from './learn.js';
import { DISTRICTS } from './data.js';

const META = { kind: 'arc6', place: 'Patrol HQ', mood: 'warm', cast: { a6_theo: { name: 'Cadet Theo Brandt', want: 'to be good at this fast', fear: 'looking slow', hides: 'that he read your old reports' } } };
// the calls your cadet works: what happens, the mistake, the flag that says you once made it, and the three debriefs
export const RIDES = [
  { k: 'freebie', you: 'freeDog', scene: 'The food truck on the corner waves Theo\'s money away. He\'s already eating the taco when you get back to the car.', was: 'You took a free hot dog on your first watch. Delgado remembers.',
    ask: '"Tell me what just happened at that window."', tell: '"Free food comes with strings. Go pay for it."', write: '"I\'ll square it with the truck. Don\'t worry about it."' },
  { k: 'door', you: 'pikeLed', scene: 'A burglary in progress. Theo is out of the car and heading for the front door before you\'ve put it in park.', was: 'You let Pike take a front door once. The suspect went out the back.',
    ask: '"Where would you go if you were inside?"', tell: '"Back of the house first. Every time."', write: '"I\'ll write it up like you covered the back."' },
  { k: 'tv', you: 'gaveTV', scene: 'Recovered property: a woman\'s laptop. Theo hands it straight back to her, smiling, and she\'s already walking away.', was: 'You handed a TV back without a photo. It came up at the trial.',
    ask: '"What does the case have now that she has it?"', tell: '"Photos first. Then it goes back."', write: '"I\'ll add photos to the report. Nobody will know."' }];
export function record(S) { const F = S.flags || {}, who = ((S.ever || {}).who || {}); return [F.paidDelgado || F.declinedDog, F.reportedThreat, F.cardLogged || !F.heardOffer, F.nineTwice, F.firmArrest, who.lassiter === 'prison'].filter(Boolean).length; }
const THEO = { shirt: '#7c8189', pants: '#4b5320', hat: 'cap', hatCol: '#111827' };

export function runArc6(H, a6, n, hookQ, done) {
  const T = H.sayAs ? H.sayAs('a6_theo', { name: 'Cadet Theo Brandt', icon: '🎒', role: 'Your cadet', look: THEO }) : 'a6_theo', run = (l, cb) => H.dialogue(l, cb, { kicker: 'THE GRAY SEDAN · ARC VI · WEEK NINE', ts: META }), F = H.S.flags || {}, who = ((H.S.ever || {}).who || {});
  const letter = who.lassiter === 'prison' ? 'Upstate, on lined paper: "Week nine. You\'d have reported me too. Tell Dana I said so."' : who.lassiter === 'halfway' ? 'From the halfway house on Birch Lane, typed: "I sign in on time. Tell Dana. She\'ll know what it means."' : 'Hand-delivered to the front desk: "Congratulations on the promotion. I see you every day. V.L."';
  const ride = (r) => [['narr', r.scene], F[r.you] ? ['@think', r.was] : ['@think', 'You never made this one. You know people who did.'],
    ['choice', [{ t: r.ask, fx: () => { a6.good = (a6.good || 0) + 1; }, reply: [[T, '...I didn\'t think about it that way. Give me a second.'], ['narr', 'He works it out himself. It takes longer, and it sticks.']] },
      { t: r.tell, reply: [[T, 'Yes, sir. ...Ma\'am. Officer. Got it.'], ['narr', 'He does it. You can\'t tell if he knows why.']] },
      { t: r.write, fx: () => { a6.wrote = 1; }, reply: [['@think', 'Pike thanked you once for not doing this. You remember why.']] }].sort(() => Math.random() - .5), 'Your debrief']];
  if (n === 1) { const r0 = RIDES[0]; run([['narr', 'Patrol HQ. Castillo\'s office has a cake on the desk with "23" on it in blue icing. She hasn\'t touched it.'],
      ['castillo', 'Twenty-three years. I was a week-nine cadet once. You know the story.', { ks: { topic: 'years' } }],
      ['narr', 'A letter is in your box. ' + letter, { ks: { topic: 'letter', bridge: 1 } }],
      ['castillo', 'New class came in Monday. One of them reminds me of you. Brandt. Fast, and in a hurry about it. I want you to ride with him.', { ks: { topic: 'cadet', bridge: 1, learn: 'theo' } }],
      ['choice', [{ t: '"I\'ll take him."', reply: [['castillo', 'I know you will. That\'s why I asked.']] }, { t: '"Am I ready for that?"', reply: [['castillo', 'Nobody is. I wasn\'t. Take him anyway.']] }], 'Castillo waits'],
      [T, 'Cadet Brandt. I read your sedan reports. All of them. Twice.']].concat(ride(r0)),
      () => { const q = hookQ('a6a'); if (q) run([['narr', q]], () => done()); else done(); }); return; }
  const q = (() => { const V = (globalThis.__pc || {}).VAR, f = pickFacts(H.S, DISTRICTS[0].lessons, 1, { near: 'officer report' }); return (V && V.actify ? V.actify(f) : f)[0]; })();
  run([[T, 'Second shift. I wrote down everything from last time. Mostly.']].concat(ride(RIDES[1]), ride(RIDES[2]), [['@think', 'One more thing to teach him, the way somebody taught you.']], q ? [['q', q, T]] : []),
    (r) => { a6.right = q ? ((r && r.right) || 0) : 1; a6.cadet = !a6.wrote && (a6.good || 0) + (a6.right ? 1 : 0) >= 3 ? 'good' : 'quit'; const rec = record(H.S); a6.cas = rec >= 4 ? 'watch' : rec >= 2 ? 'partner' : 'fishing'; done(); });
}

export function arc6Climax(a6) { const good = a6.cadet === 'good', c = a6.cas || 'partner';
  const rows = [['you', 'You are a Field Training Officer. The ride-along seat is yours to fill, and the debriefs are yours to give.'],
    good ? ['who', 'Theo Brandt passed his field training. On his first solo shift he paid for his coffee, and told you about it.'] : ['who', 'Theo Brandt resigned in his fourth week. He left a note: "I wanted to be good at it faster than it lets you."'],
    c === 'watch' ? ['who', 'Castillo took the watch commander\'s chair. The first thing she did was put your name on the FTO board.'] : c === 'partner' ? ['who', 'Castillo turned down the watch commander\'s chair. "Somebody has to ride with the new FTO," she said.'] : ['who', 'Castillo put in her papers. She and Walsh are taking his boat out Tuesday. She left you her campaign hat.'],
    ['rule', good ? 'Roll call reads one of your debriefs as an example. Castillo picked it.' : 'The academy adds a week of ride-alongs before field training. Your note on Brandt is why.']];
  return { id: 'arc6', arc: 'The Gray Sedan · Arc VI', title: 'Week Nine', kind: good ? (c === 'fishing' ? 'cost' : 'win') : 'cost', at: 'Patrol HQ', d: 0, col: '#fde68a', br: a6.cadet + ':' + c, brx: { k: a6.cadet, cas: c },
    line: c === 'watch' ? 'Patrol HQ, the morning after. The watch commander\'s door has a new name on it, and the FTO board has yours.' : c === 'partner' ? 'Patrol HQ, the morning after. Castillo is already in the passenger seat of your car, with two coffees.' : 'Patrol HQ, the morning after. A campaign hat sits on your locker shelf. Out on the river, a boat motor coughs and catches.',
    sign: ['FTO BOARD', good ? 'ONE GRADUATED' : 'ONE LEARNED'], place: [{ d: 0, at: 'Patrol HQ', sign: 'FTO BOARD', sub: good ? 'ONE GRADUATED' : 'ONE LEARNED', col: '#fde68a' }],
    fac: [], who: { castillo: c, theo: good ? 'officer' : 'quit' }, you: ['Field Training Officer'], flags: [c === 'watch' ? 'arcCasWatch' : c === 'partner' ? 'arcCasPartner' : 'arcCasFishing', good ? 'arcTheoGood' : 'arcTheoQuit'],
    gz: ['A New Field Training Officer', good ? 'And the first cadet passes' : 'A hard first class', c === 'watch' ? 'Sgt. Dana Castillo takes the watch commander\'s chair after twenty-three years. Her former cadet is the department\'s newest Field Training Officer.' : c === 'partner' ? 'Sgt. Dana Castillo, twenty-three years on patrol, turned down a promotion to keep riding. Her former cadet now trains cadets of their own.' : 'Sgt. Dana Castillo retires after twenty-three years. Her former cadet now trains the class after them.'],
    radio: c === 'fishing' ? 'All units, Sergeant Castillo is off the air for good. Twenty-three years. She says don\'t make a fuss. Make a fuss.' : 'All units, Patrol HQ has a new FTO. Give them the good coffee.',
    rows, hook: good ? 'a6g' : 'a6q' };
}

// Meet the family (mechanics item 122, mech-h, 2026-12-25). Loaded by offduty.js the first time a regular with a
// family (friends.js FAMILY) reaches four hearts, never at boot.
//
// Between the fourth and the last part of their story, a regular asks you to meet the one person at home who matters
// to them. The scene is short and ends on a hook the last part pays off (Marisol is making you something; Josie has
// heard the owner is about to answer). Meeting them raises how far the regular's trust goes: a rung above Best friends
// on their trust ladder (Family friend), a heart, the story's last part on your next visit, and the family member at
// your graduation (finale.js). Loop: the people you know -> the city remembers -> your career's last day. Reads
// friends.js stories and S.npc; feeds the trust ladder, graduation and the People track.
// Cheap: the lines are built only when the talk opens; nothing per frame.
import { FAMILY } from './friends.js';
import { SCENEX, LOOKX } from './famx.js'; // the other forty-nine regulars (mech-i)

// [where it happens, what the family member says once introduced, the regular's introduction, two ways to answer, the hook]
// each way: [what you say, their reply]. The hook is what the story's last part pays off.
const SCENE = {
  delgado: ['Delgado waves you behind the cart. A young woman in navy scrubs is eating a hot dog standing up, like a nurse on a twelve-minute break.',
    'So you\'re the cadet. He talks about you like you\'re on the payroll.', 'Marisol, this is the one I told you about. Be nice. I mean it.',
    [['"He talks about you more."', 'Every customer. Every single one. I get texts from strangers saying congratulations.'], ['"How is the ER treating you?"', 'Loud. I love it. Papi says I get that from him. He\'s right, don\'t tell him.']],
    'I\'m making you something. For keeping showing up. Don\'t tell Papi, he can\'t keep a secret to save his life.'],
  dot: ['Back booth at the Night Owl. A teenager with a pencil behind her ear is rolling silverware into napkins faster than Dot can talk.',
    'Gran says you\'re the reason the regulars started showing up to the co-op meetings.', 'Josie works Saturdays. Best roller in the county. Josie, this is my cadet.',
    [['"Your gran built this place."', 'She says the place built her. You two should argue about it, I\'ll sell tickets.'], ['"What do you want to do after school?"', 'Run this place. Don\'t look at me like that, Gran.']],
    'Gran\'s been on the phone with the owner all week. She won\'t tell me what he said. Something\'s happening.'],
  rosa: ['Rosa flips the sign to CERRADO for ten minutes. In the back room an older woman sits by a radio, rosary in one hand, the lotto numbers in the other.',
    'Este es el policía? The one who helps my grandson with the books?', 'Mami, this is the one I told you about. Be good.',
    [['"Adrián does the hard part himself."', 'Mm. Modest. Rosa, I like this one. Feed this one.'], ['"Rosa talks about you all the time."', 'Lies. She talks about the store. I am the store.']],
    'Adrián is waiting for a letter. When it comes, he is going to ask you something. Say yes.'],
  reyes: ['Iron Will after close. A woman in a gym hoodie is mopping under the leaking spot while Reyes pretends not to see her doing it.',
    'He won\'t say it, so I will. Thank you for standing at that door on fight night.', 'Lorna. My wife. Runs the books, runs me.',
    [['"The kids look up to him."', 'They look up to him because he gets up. Every time. You saw that.'], ['"How\'s the roof fund?"', 'Closer than he thinks. He\'s scared to count it.']],
    'He hasn\'t told you about the roof money yet, has he? Ask him next time. Watch his face.'],
  hal: ['The marina office. A woman in a county windbreaker is reading Hal\'s logbook over his shoulder, and he\'s letting her.',
    'Dad doesn\'t let people touch the log. You\'ve been reading the gauge with him, haven\'t you.', 'Peg drove down from Ocala for the storm. She thinks I\'m old.',
    [['"He reads it better than the county does."', 'He used to. His eyes are going. He knows. That\'s why you\'re here.'], ['"You grew up on this dock?"', 'Did my homework on that bucket. He made me log the river before school.']],
    'He\'s going to give that logbook to somebody when this is over. He\'s already picked. It isn\'t me, and I\'m glad.'],
  gus: ['The old pier at dusk. A man in a work shirt is setting up a second folding chair next to Gus\'s, a little too carefully.',
    'You\'re the one who comes fishing with him. The doctor visit. Thank you. I\'m two hours away.', 'Everett. My boy. Drove all this way to watch me not catch anything.',
    [['"He\'s good company."', 'He\'s terrible company. He doesn\'t talk. That\'s why it works.'], ['"You should come out more."', 'I know. Mom used to make me. I\'m going to start making myself.']],
    'He keeps talking about a fish. Mossback. If he ever lands it, somebody take a picture. He won\'t believe it otherwise.'],
  lupe: ['The Lunch Pail between rushes. A girl of about twelve sits on a milk crate with a calculator, a receipt roll and a very serious face.',
    'Are you the cop who knows the inspector? Mom needs a propane fitting and a miracle.', 'Yesenia does the numbers. She\'s better at it than me. Don\'t tell her.',
    [['"Your mom works harder than anybody."', 'I know. I count it. Eleven hours yesterday.'], ['"What are the numbers saying?"', 'They say a second truck. In about four months. If nobody gets sick.']],
    'If the second truck opens, I get to name a taco. Mom promised. I have a list.'],
  rusty: ['Rusty\'s office. A woman with reading glasses on a chain is sorting invoices into shoeboxes, and Carburetor is asleep on her feet.',
    'You\'re the one who told him not to open the drums. I could kiss you. I won\'t.', 'Darlene. Forty years. She keeps the books and the dog.',
    [['"The yard looks better every week."', 'Twenty volunteers will do that. He cried, you know. In the truck.'], ['"How do you put up with him?"', 'Who says I do? I just outlast him.']],
    'He found something in a \'64 Fury last month. It\'s in the safe. It\'s for you. Don\'t let him forget.'],
  ray: ['Freedom Bail Bonds after midnight. A woman with Ray\'s nose answers the second phone in a voice like warm tea.',
    'Ray says you sit on his board now. He says it like you\'re the governor.', 'Noreen. My sister. She takes the calls I can\'t.',
    [['"He listens to people. That\'s rare."', 'He listens because nobody listened to our dad. Remember that about him.'], ['"Is the program working?"', 'Ask me in six months. He won\'t let anybody count before then.']],
    'He checks the court calendar every night before he goes home. Six months. If nobody misses, he\'ll tell you himself.'],
  hattie: ['The courthouse steps, after five. A tall man in a gray hat is holding Hattie\'s stamp case like it\'s a violin.',
    'Forty-one years I\'ve carried this case to the car. She says you helped her find the beagle.', 'Clarence. My husband. He thinks this is a date.',
    [['"Admiral the beagle. Page one."', 'She cried in the car. She never cries in the car.'], ['"What will you two do when she retires?"', 'She\'ll stamp the grocery list. I\'ve made my peace with it.']],
    'She\'s going to pretend she doesn\'t want a party. Come anyway. Sit where she can see you.']
};

// how they look on the stage: [shirt, pants, hair, age, hair style (pixelfolk HS), top]; skin comes from the regular, so family reads as family
const LOOK = { delgado: ['#1e3a8a', '#1e3a8a', '#2b1d14', 'adult', 3, 'tee'], dot: ['#f9a8d4', '#1f2937', '#d8b46a', 'teen', 4, 'tee'], rosa: ['#4b5563', '#3f3f46', '#e5e7eb', 'elder', 3, 'dress'], reyes: ['#7f1d1d', '#27272a', '#3b2a20', 'middle', 4, 'hoodie'],
  hal: ['#1d4ed8', '#334155', '#8b6b4a', 'middle', 6, 'jacket'], gus: ['#57534e', '#44403c', '#6b4f3a', 'middle', 0, 'button'], lupe: ['#f97316', '#1e3a8a', '#1f1610', 'teen', 4, 'tee'], rusty: ['#a16207', '#3f3f46', '#c7c7c7', 'senior', 6, 'button'],
  ray: ['#6d28d9', '#27272a', '#4a3426', 'middle', 5, 'button'], hattie: ['#374151', '#1f2937', '#d1d5db', 'senior', 7, 'jacket'] };
Object.assign(SCENE, SCENEX); Object.assign(LOOK, LOOKX);
const hash = (t) => { let h = 0; for (const ch of t) h = (h * 31 + ch.charCodeAt(0)) | 0; return Math.abs(h) % 997; };

// the talk option for a regular whose family you haven't met: null when there's nothing to meet
export function famOption(H, n) {
  const S = H.S, F = FAMILY[n.id], X = SCENE[n.id]; if (!F || !X || (S.fam || {})[n.id]) return null;
  const fid = H.sayAs ? H.sayAs('fam_' + n.id, { name: F[0], icon: F[2], role: (n.name || '') + '\'s ' + F[1].replace(/^(his|her|their) /, ''), look: LOOK[n.id] && { ph: hash(n.id + 'fam'), age: LOOK[n.id][3], shirt: LOOK[n.id][0], pants: LOOK[n.id][1], hair: LOOK[n.id][2], hs: LOOK[n.id][4], top: LOOK[n.id][5], kid: !!LOOK[n.id][6], hat: 'none', skin: (n.look || {}).skin || '#c68e63' } }) || 'fam_' + n.id : 'narr';
  const done = () => { (S.fam = S.fam || {})[n.id] = { sh: (window.__pc && window.__pc.MEM) ? window.__pc.MEM.shiftNo : 0, hook: 1 }; H.saveS(); H.stat('famMet');
    { const AR = window.__pc && window.__pc.UC && window.__pc.UC.AR; if (AR && AR.hooks) AR.hooks.open('fam', { d: Object.keys(FAMILY).indexOf(n.id), id: n.id, fam: F[0], name: n.name || '' }); } /* the hook goes in the ledger (cliff.js); the last part pays it */
    const p = window.__pc || {}; if (p.trustSet && (S.npc[n.id] || 0) < 6) p.trustSet(n.id, (S.npc[n.id] || 0) + 1);
    const pay = () => { H.award(30, 'met ' + F[0] + ', ' + (n.name || '') + '\'s family'); H.banner(F[2], 'Family friend', F[0] + ' knows your name now. ' + (n.name || 'They') + '\'s whole story is open.'); };
    if (p.PACE && p.PACE.beat) p.PACE.beat(pay, { after: .8, pay: true, any: true }); else pay(); };
  return { t: '🏠 Meet ' + F[0] + ', ' + F[1], reply: [['narr', X[0]], [n.id, X[2]], [fid, X[1]], ['choice', X[3].map((w) => ({ t: w[0], reply: [[fid, w[1]]] }))], [fid, X[4]], ['fx', done]] };
}
export const SCENES = SCENE;

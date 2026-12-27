import { MB } from './mechb.js';
import { DESHEET } from './callops.js';
// De-escalation: tense calls play out as a live conversation instead of a quiz. The person has a tension level that
// moves with every choice you make: where you stand, how you speak, whether you listen, and how long you take. Each
// person needs something different (to be heard, respected, in control, safe, or given time) and has one thing that
// sets them off. Win by bringing them down far enough that everyone goes home. Everything is recorded on your body
// camera, and afterwards you can review the footage with your sergeant's notes on every decision.
const ACT = {
  third: 'Deal with the person who cut in', space: 'Step back and give them some room', angle: 'Stand side-on, an arm\'s length off', approach: 'Move in closer so you can talk quietly', calm: 'Slow down and lower your voice', firm: 'Set one clear, calm boundary',
  name: 'Introduce yourself and ask their name', open: 'Ask what happened, in their own words', reflect: 'Name the feeling you are hearing', options: 'Offer two choices they can live with',
  echo: 'Say back what you heard', face: 'Give them a way out in front of everyone', explain: 'Explain exactly what happens next', confirm: 'Ask if anything would get them to cooperate', chance: 'Give them one more chance before you act', letgo: 'Let the insult go and stay on the problem', repair: 'Own the last thing you said and start over', silence: 'Say nothing for a moment and just listen', calmdown: 'Tell them they need to calm down', command: 'Order them to lower their voice now', joke: 'Try a little humor to ease things up',
  // crisis talk (natural-speech recs 66-71): only offered where the encounter lists them in acts
  check: 'Check that they are safe first', ask: 'Ask directly about suicide', audit: 'Name what they probably think of you', believe: 'Say you don\'t hear it, and stay',
  reassure: 'Promise you mean them no harm', relate: 'Tell them you know how they feel', notreal: 'Tell them it isn\'t real'
};
const EXTRA = ['third', 'check', 'ask', 'audit', 'believe', 'reassure', 'relate', 'notreal', 'repair', 'chance', 'letgo'], EXTRA_RISKY = ['reassure', 'relate', 'notreal'];
const RISKY = ['calmdown', 'command', 'joke', 'approach'];
// three-person scenes (dialogue plan item 203): on most calls someone else is there. On the second turn they cut in, either
// stirring it up or trying to help, and for that one turn you can deal with them. Handle a stirrer and the room drops;
// ignore one and they keep at it. Bring a helper in and they do half your work. Crisis calls stay one on one.
// [name, icon, kind (stir | ally), what they say, your line to them, what they do after, ignored]
export const THIRD = {
  lockout: ['the landlord', '👵', 'stir', '"Three months late! Arrest him, that\'s what you\'re here for!"', '"Ma\'am, give me two minutes with him. Wait by the stairs for me."', 'She folds her arms but steps back to the stairs.', 'She keeps shouting over your shoulder.'],
  citation: ['his wife, from the passenger seat', '💁', 'ally', '"Curtis. Sign it. It\'s not a confession, baby."', '"Ma\'am, you know him best. Help me explain what signing means."', 'She puts a hand on his arm. "It just says you got it."', 'She goes quiet and looks out the window.'],
  fender: ['the other driver', '🧑', 'stir', '"She hit ME! Write that down, officer!"', '"Sir, stand by your car. I\'ll get your side next, I promise."', 'He walks back to his bumper, muttering.', 'He keeps yelling across the hood.'],
  teen: ['the store guard', '🧑', 'stir', '"Kid\'s a thief. Cuff him and let\'s go."', '"Thanks. Let me talk to him on my own for a minute."', 'The guard shrugs and goes back to the door.', 'The guard keeps a hand on the kid\'s shoulder.'],
  smoke: ['her grandson, on speakerphone', '📱', 'ally', '"Grandma, please. Listen to the officer."', '"Keep talking to her. She listens to you."', '"I\'ll meet you outside, Grandma. I\'m on my way."', 'The call drops. She stares at the phone.'],
  followed: ['the shop owner', '🧔', 'stir', '"Get him off my sidewalk. He\'s scaring my customers."', '"Sir, give us a little space. I\'ve got him."', 'The owner goes inside and lets the door close.', 'The owner stays in the doorway, arms folded.'],
  noise: ['a neighbor in a bathrobe', '🧑', 'stir', '"Twelve complaints! Twelve! Do something!"', '"I hear you. Go on inside and I\'ll knock when we\'re done."', 'The neighbor\'s door clicks shut.', 'The neighbor stays in the hall, counting complaints out loud.']
};
// what you actually say (natural-speech recs 10, 11, 68-70): the button is the words, the technique sits under it; the
// lines every course warns against are written to sound reasonable in the moment
const SAYS = {
  space: ['(You step back.) "Take your time. I\'m right here."', '(You give them a few feet.) "Okay. I\'m not going anywhere."'],
  angle: ['(You turn side-on, an arm\'s length away.) "I\'m listening. Go ahead."', '(You stand at an angle, hands where they can see them.) "Talk to me."'],
  approach: ['(You step in close.) "Let\'s just talk, you and me."', '(You close the distance.) "Hey. Talk to me."'],
  calm: ['"Okay. Let\'s slow this down a little."', '"Alright. We\'ve got time. Nobody\'s rushing."'],
  firm: ['"I need you to stay right where you are. That\'s all I need."', '"One thing. Hands where I can see them. Then we talk."'],
  name: ['"I\'m Officer {me}. What\'s your name?"', '"Hi. I\'m {me}. What do I call you?"'],
  open: ['"Tell me what happened. From the start."', '"What\'s going on tonight?"'],
  reflect: ['"You sound worn out. What happened tonight?"', '"That sounds scary. What happened next?"'],
  options: ['"You can sit in the car or on the curb. Your call."', '"We can talk here, or over by the steps. You pick."'],
  explain: ['"Here\'s what happens next. No surprises."', '"I\'m going to tell you every step before I do it."'],
  echo: ['"Say that again for me. I want to get it right."'], // the real echo is built from what they just said (mirror(), item 127)
  face: ['"Let\'s step over here, just us. Nobody needs to watch this."', '(You lower your voice.) "Walk with me a second. Away from the crowd."'],
  letgo: ['"Okay. That\'s fair, you\'re angry. Let\'s fix the thing you called about."', '(You let it go.) "I hear you. Now tell me what you need."'],
  chance: ['"I\'m giving you one more chance here. Take it. Please."', '"I don\'t want to do this the hard way. One more chance. Your call."'],
  repair: ['"I\'m sorry. That came out wrong. Let me start over."', '"That was on me. Let me try that again."'],
  confirm: ['"Is there anything I can say to get you to work with me on this? I\'d like to think so."', '"Help me out here. Is there anything that would make this easier for you?"'],
  silence: ['[Wait. Let them talk.]', '[Say nothing. Nod.]'],
  calmdown: ['"Okay. Calm down and tell me what happened."', '"You need to calm down so we can sort this out."'],
  command: ['"Lower your voice. Now."', '"Stop. Hands down. Now."'],
  joke: ['"Well. This is a weird Tuesday."', '"Hey, at least it\'s not raining."'],
  check: ['"First thing. Are you hurt anywhere?"', '"Before anything else. Are you okay? Anybody hurt?"'],
  ask: ['"Are you thinking about killing yourself?"', '"When you say that, do you mean suicide? Are you thinking about it?"'],
  audit: ['"You probably figure I\'m one more person here to tell you what to do."', '"I bet you think I already decided you\'re the problem."'],
  believe: ['"I don\'t see them. But I believe you\'re scared, and I\'m staying right here."', '"I can\'t hear it. I can see it\'s hard. I\'m not going anywhere."'],
  reassure: ['"Hey. I\'m not here to hurt you."', '"Relax. Nobody\'s going to hurt you."'],
  relate: ['"Believe me, I know exactly how you feel."', '"I get it. I\'ve been there too."'],
  notreal: ['"There\'s nobody in those cars. It\'s not real."', '"Nobody\'s following you. Look, they\'re just cars."']
};
/* the button says what you do on THIS call (deescsay.js, owner's call 2026-12-27: choices fit the call); SAYS is only the fallback before it loads */
let SX = null;
const sayFor = (a, id, p) => { const X = SX && SX.SAYX[id], L = (p && p.sayx && p.sayx[a]) || (X && X[a]) || SAYS[a]; if (!L) return null; const me = (S0 && S0.lname) || ''; return (PK ? PK('ds' + a, L) : L[(Math.random() * L.length) | 0]).replace(/I'm Officer \{me\}/g, me ? "I'm Officer " + me : "I'm a police officer").replace(/I'm \{me\}/g, me ? "I'm " + me : "I'm with the police").replace(/Officer \{me\}/g, me ? 'Officer ' + me : 'Officer').replace(/\{me\}/g, me || 'Officer'); }; /* no last name on the save: the officer says what they are, never a dangling "Officer." */
let S0 = null, PK = null; /* PK: game.js's spaced pick (history in the save) */
// options can only use what the player heard (item 127, 2026-12-17): saying it back mirrors the last thing this person
// actually said, turned around to "you", never a fact they haven't told you ("You called twice" when all they'd said
// was forty minutes). Nothing said yet, nothing to mirror: the option asks them to say it again.
const SWAP = [[/\bI'm\b/g, 'you\'re'], [/\bI've\b/g, 'you\'ve'], [/\bI'd\b/g, 'you\'d'], [/\bI'll\b/g, 'you\'ll'], [/\bI was\b/g, 'you were'], [/\bI am\b/g, 'you are'], [/\bI\b/g, 'you'], [/\bmy\b/gi, 'your'], [/\bme\b/g, 'you'], [/\bmyself\b/g, 'yourself'], [/\bmine\b/g, 'yours']];
function mirror(line) {
  const t = String(line || '').replace(/\([^)]*\)|\[[^\]]*\]/g, ' ').replace(/["“”]/g, '').replace(/\s+/g, ' ').trim(); if (!t) return null;
  const ss = t.split(/(?<=[.!?])\s+/).map((x) => x.replace(/[.!?]+$/, '').trim()).filter((x) => x.split(' ').length >= 3 && !/^(okay|yeah|sorry|look|listen|what|why|who|how)\b/i.test(x) && !/\?$/.test(x));
  let k = ss[ss.length - 1]; if (!k || /\byou\b/i.test(k)) return null; SWAP.forEach(([re, w]) => { k = k.replace(re, w); });
  if (k.split(' ').length > 14) k = k.split(' ').slice(0, 14).join(' ') + '...';
  return '"So what I\'m hearing is, ' + k.charAt(0).toLowerCase() + k.slice(1) + '. Did I get that right?"';
}
// what your sergeant says on the body cam review
const NOTE = {
  space: ['Distance buys time. Time is your friend.', 'You gave ground when you didn\'t need to. Fine, but don\'t drift out of earshot.'],
  angle: ['Side-on at an arm\'s length: close enough to talk, far enough to react.', 'The angle was right. This one needed more room than an arm\'s length.'],
  approach: ['Closing in worked because they were already settling.', 'You stepped into their space while they were hot. Watch their shoulders go up right there.'],
  calm: ['Your voice set the volume for the whole scene.', 'Calm is good. Calm on its own can sound like you\'re not listening.'],
  firm: ['A boundary, said calmly, gives people something solid to hold.', 'Too early for a boundary. They needed to be heard first.'],
  name: ['Names make it two people talking, not a cop and a problem.', 'You already did introductions. Repeating it read as a stall.'],
  open: ['Open question, then you shut up. That\'s the whole trick.', 'Good question, wrong moment. They were too loud to answer it.'],
  reflect: ['"You sound scared." Four words, and the temperature dropped.', 'Naming feelings at the boiling point can sound like a script. Bring it down first.'],
  options: ['Two real choices gave them back a little control. Watch them take it.', 'Choices at that heat felt like a trap. Lower it first, then offer.'],
  explain: ['No surprises. People calm down when they can see what\'s coming.', 'The explanation was fine. It just wasn\'t what they needed.'],
  echo: ['You said it back, and they got to correct you. That\'s what being heard feels like.', 'Saying it back before you understood it made it sound like a script.'],
  face: ['With nobody watching, they didn\'t have to win anymore.', 'A way out only helps someone who\'s worried about who\'s watching.'],
  letgo: ['You didn\'t take the bait. You answered what they meant, not what they said.', 'Letting it go only works once they\'ve said something worth letting go.'],
  chance: ['One more chance, said calmly, after you\'d set the line. People take the exit when you hold the door open.', 'A last chance before you\'d even explained anything isn\'t a chance. It\'s a threat with manners.'],
  repair: ['You owned it. That\'s the fastest way back from a bad line.', 'Apologizing for something you hadn\'t done yet just confused them.'],
  confirm: ['You asked before you acted. Ask, explain, offer, confirm, then act. That\'s the order.', 'Confirming before you\'ve explained anything just sounds like begging. Give them the why first.'],
  silence: ['You let the quiet do the work. Most people can\'t. You did.', 'Silence while they were that hot read like you weren\'t listening.'],
  calmdown: ['', 'Nobody in history has calmed down because they were told to. Look at the meter.'],
  command: ['', 'An order with no reason behind it. That was a spike, and you caused it.'],
  joke: ['Humor once the heat was gone. Nicely read.', 'A joke while they were furious. You saw the result.'],
  check: ['Safety first, then what happened, then what\'s next. In that order, every time.', 'Asking if they were hurt that late sounded like a box you were ticking.'],
  ask: ['You asked it straight out. Asking doesn\'t put the idea there. It tells them they can say it.', 'A question that heavy with nothing behind it. Listen for the hint first.'],
  audit: ['You said the worst thing they thought about you before they could. Watch it lose its teeth.', 'Naming it at the boiling point sounded like an accusation. Bring it down first.'],
  believe: ['You didn\'t argue with what he hears. You stayed with the fear, and the fear is real.', 'Fine words. He was too far gone to take them in yet.'],
  reassure: ['', 'He heard one word. "Hurt." Say what you\'re here to do, not what you won\'t.'],
  relate: ['', 'You don\'t know how they feel. Neither do I. Say what you hear instead.'],
  notreal: ['', 'You argued with what he hears. Now you\'re one of them. Don\'t debate it, don\'t agree with it.'],
  key: ['That\'s the one. You found what this was really about.', ''], wait: ['', 'You froze. Hesitation reads as not caring, or not knowing. Pick something.']
};
export const ENCOUNTERS = [
  { id: 'lockout', title: 'Man yelling at a landlord', where: 'apartments', who: 'Ray Kessler', icon: '🧔', need: 'heard', trigger: 'calmdown', t0: 78,
    setup: 'A man is pounding on the leasing office glass. The manager is behind the locked door with a phone to her ear. A few neighbors have their doors cracked open.',
    open: 'Finally! Somebody! She changed my locks. Today. With my whole life in there.',
    key: ['Ask what he needs from inside right now', 'My daughter\'s insulin. It\'s in the fridge. She\'s at school and she needs it by three. That\'s all I want. I don\'t even care about the rest today.', '"What do you need from in there right now? Today, I mean."'],
    better: ['...Yeah. Okay. Yeah. Sorry. I\'ve been out here forty minutes.', 'They just keep telling me things. Okay. Okay, here\'s the thing.', 'Okay. Yeah. Sorry. It\'s been a day.', '...Alright. You\'re actually listening. Okay.', 'Sorry. I\'m not yelling at you. I\'m yelling at the door.', 'Okay. Breathing. I\'m breathing.', 'Fine. Yeah. I can wait if somebody\'s actually doing something.'],
    same: ['I already told you. I already told her.', 'Uh huh.', 'Same thing I said a minute ago.', 'Yeah. And?'], worse: ['Don\'t tell me to calm down! Would YOU be calm?', 'Here we go. You\'re on her side.', 'Back up, man. Seriously. Back up.'],
    win: 'The manager agrees to let him in with you standing by, for the insulin and his work clothes. The lockout goes to the civil court where it belongs. He shakes your hand on the way in.', lose: 'He walks off down the street, still shouting. Nobody is hurt, but nothing is solved, and his daughter still needs that insulin.' },
  { id: 'citation', title: 'Driver refusing to sign a ticket', where: 'street', who: 'Curtis Bell', icon: '🧑', need: 'control', trigger: 'command', t0: 70,
    setup: 'A traffic stop for a rolling stop. The driver has the citation on his clipboard and the pen in his fist, and he is not signing. Cars slow down to look.',
    open: 'I\'m not signing that. You sign that, you\'re saying you did it. I know how this works.',
    key: ['Explain what signing means and what his options are', 'Wait. So it\'s not saying I did it? I can still fight it? ...Then why didn\'t anybody just say that.', '"Signing it isn\'t saying you did it. It\'s your promise to answer it: pay it or see the judge. Your choice."'],
    better: ['...Okay. Keep talking.', 'Fine. Say that part again.', 'All right. I\'m listening. I\'m late, that\'s all.'],
    same: ['I\'m still not signing it.', 'Uh huh. And?'], worse: ['Don\'t order me around. I know my rights.', 'This is why nobody trusts you guys.', 'Write whatever you want. I\'m not signing.'],
    win: 'He signs, tears off his copy and asks which court handles it. You tell him the date is on the back. He thanks you for explaining, which surprises you both.', lose: 'He won\'t sign. Your sergeant arrives and walks him through it again; it takes twenty minutes and a crowd. Nobody is hurt, but it went the long way.' },
  { id: 'fender', title: 'Fender bender turning into a shouting match', where: 'street', who: 'Monique Hale', icon: '👩', sex: 'f', need: 'control', trigger: 'command', t0: 72, acts: ['check', 'audit', 'relate'], victim: 1,
    setup: 'Two cars nosed together at an intersection. One driver is gone; her passenger stayed. The other driver is standing in the lane, holding up traffic, phone camera on you.',
    open: 'He hit ME and his friend took off. And now I\'m the one standing here getting looked at like I did something.',
    key: ['Offer to take her statement while she sits in her car', 'In my car? With the AC? ...Yeah. Okay. I can do that. You\'ll write down that he left? Every word?', '"Want to sit in your car with the AC on while I write this down?"'],
    better: ['Okay. That\'s fair. That\'s actually fair.', 'Thank you for not talking to me like I\'m stupid.', 'Fine. Fine. I\'ll move it.'],
    same: ['Whatever. Just do your job.', 'I\'m still recording, by the way.'], worse: ['Don\'t order me around. I\'m the victim here!', 'You\'re not even listening.', 'Are you serious right now?'],
    win: 'She moves her car to the shoulder herself, gives a full statement, and sends you her video of the other car leaving. Hit-and-run report filed, plate and all.', lose: 'She drives away before you finish. You have half a report and an angry video online with your face in it.' },
  { id: 'teen', title: 'Store security holding a teenager', where: 'store', who: 'Jordan, 15', icon: '🧒', need: 'respect', trigger: 'joke', t0: 70, acts: ['audit', 'relate'],
    setup: 'A boy in a school hoodie sits on a stack of boxes in the stockroom, arms crossed, jaw tight. The store security guard says he took a phone charger.',
    open: 'I paid for it. I PAID for it. But I guess I look like I didn\'t, right?',
    key: ['Ask security to check the register receipts', 'Register two. 3:12. Cash. ...Told you. Told everybody.', '(To the guard.) "Can you pull the register receipts for the last hour?"'],
    better: ['...Okay. Okay. Here\'s what happened.', 'I\'m not trying to be rude. I\'m just tired of this.', 'Fine. Yeah. My mom\'s number is in my phone.'],
    same: ['Whatever.', 'Can I go now?'], worse: ['That\'s funny to you? This is funny?', 'Here we go.', 'I want my mom. I\'m not saying anything else.'],
    win: 'The receipt matches. The guard apologizes, stiffly. Jordan\'s mom arrives and you tell her, in front of him, that he handled himself better than most adults would have.', lose: 'Jordan stops talking entirely. His mother arrives angry, the receipt turns up an hour later, and nobody leaves feeling okay.' },
  { id: 'smoke', title: 'Resident won\'t leave a smoky building', where: 'apartments', who: 'Mrs. Odessa Grant', icon: '👵', sex: 'f', need: 'safety', trigger: 'approach', t0: 74,
    setup: 'A kitchen fire two floors up. The building is being cleared and fire crews are on the way. An older woman in a robe stands in the stairwell door and refuses to go any farther.',
    open: 'I am not leaving without Pickles. I don\'t care what you say. She\'s all I\'ve got.',
    key: ['Promise to tell fire crews exactly where Pickles hides', 'Under the radiator in the bedroom. She always goes there when the alarm goes. Tell them to bring a towel, she bites when she\'s scared. ...You\'ll really tell them?', '"Tell me where Pickles hides. I\'ll tell the crews myself."'],
    better: ['...You\'ll ask them? You promise?', 'Okay. Okay, I hear you.', 'She\'s gray. Little white sock on one foot.'],
    same: ['I\'m staying right here.', 'You don\'t understand.'], worse: ['Don\'t you grab me! Don\'t you dare!', 'You\'re not listening to me!', 'Then I\'ll go back up myself.'],
    win: 'She walks down the stairs with you. Ten minutes later a firefighter comes out with a gray cat in a towel and one bitten thumb. Mrs. Grant cries and so does the firefighter, a little.', lose: 'She retreats back up the stairs. The fire crew has to bring her out themselves, and she will not look at a uniform for a long time.' },
  { id: 'followed', title: 'Man shouting at cars, says he\'s being followed', where: 'street', who: 'Elijah', icon: '🧑', need: 'time', trigger: 'notreal', t0: 80, acts: ['believe', 'notreal', 'reassure'], hears: 1,
    setup: 'A man in his thirties is standing on a bus bench, shouting at passing cars. He keeps checking over his shoulder. A store owner called it in. He is not threatening anyone; he is frightened.',
    open: 'They\'re in the white cars. Every white car. You see it, right? Tell me you see it.',
    key: ['Ask if there\'s someone he trusts you could call', 'My sister. Naomi. She knows. She always knows what to do. Her number\'s... it\'s on the card in my wallet. You\'d call her? Not a hospital?', '"Is there somebody you trust I could call for you?"'],
    better: ['...You\'re not with them. Okay.', 'It\'s been three days. I haven\'t slept.', 'Can you... can you just stand there a minute?'],
    same: ['There\'s another one.', 'I can\'t stop watching.'], worse: ['Not real? I SEE them! You\'re with them. You\'re with them!', 'Get back! Get BACK!', 'That\'s what they\'d say.', 'You\'re one of them, aren\'t you.'],
    win: 'He climbs down. His sister Naomi arrives twenty minutes later with the crisis counselor you requested, and he goes with them on his own, calmly, to get help.', lose: 'He runs across the lot. Nobody is hurt. The crisis team keeps looking for him, and you replay every word on the drive back.' },
  // a person in crisis (recs 67, 68, 70): he only hints. The direct question opens the real conversation, and the two
  // lines that sound kind ("I'm not here to hurt you", "I know how you feel") push him back toward the rail
  { id: 'garage', title: 'Man at the rail on the top deck of a garage', where: 'garage', who: 'Thad Corliss', icon: '🧔', need: 'heard', trigger: 'reassure', t0: 76, acts: ['ask', 'reassure', 'relate', 'audit'], crisis: 1,
    setup: 'Top deck of the Harbor Street garage, near dusk. A man in a work jacket sits on the low wall with his back to the drop. A security guard called it in and is keeping the ramp clear.',
    open: 'You can go. Really. I\'m just sitting. It won\'t be anybody\'s problem after tonight.',
    hint: ['I gave my brother my dog this morning. Figured she should get used to his place.', 'I paid off my truck today. Weird thing to do, right? Cleaned it out and everything.', 'Everybody\'ll be better off. They just don\'t know it yet.'],
    asked: ['...Yeah. Yeah, I am. Huh. I thought it would sound worse out loud.', '...Yeah. I\'ve thought about it every day for a month. Tonight I drove up here.'],
    key: ['Ask what has kept him going until tonight', 'Biscuit. My dog. She sleeps on my boots so I can\'t leave for work without her knowing. ...She\'s at my brother\'s. She\'s probably on his boots right now, waiting.', '"What\'s kept you going, all the way up to tonight?"'],
    better: ['...It\'s been a bad year. A really bad year.', 'I lost the job in March. Didn\'t tell anybody till June.', 'Okay. Okay. You can stay. Just don\'t come closer.'],
    same: ['It doesn\'t matter.', 'I\'m fine. I\'m just sitting.'], worse: ['Hurt me? I\'m not the one... you think I\'m dangerous? Great.', 'You don\'t know. Nobody knows.', 'Don\'t come any closer. I mean it.'],
    win: 'He swings his legs back over the wall and sits on the concrete with his head in his hands. You sit too. His brother answers on the second ring and drives over with Biscuit, and Thad goes with the mobile crisis team on his own.', lose: 'He stands up on the wall and won\'t answer you. The crisis negotiator takes over the conversation and talks him down after an hour. You go over every word on the drive back.' },
  { id: 'noise', title: 'Noise complaint about to boil over', where: 'apartments', who: 'Mr. Feld', icon: '🧑', need: 'heard', trigger: 'calmdown', t0: 66,
    setup: 'A man in hospital scrubs is standing in a hallway banging on a neighbor\'s door. Bass is thumping inside. It is two in the afternoon.',
    open: 'I work nights. ICU. I\'ve slept four hours in three days. This is the fifth time this week.',
    key: ['Offer to knock with him and talk to the neighbor together', 'You\'d do that? With me there? ...I just want them to know someone lives here. That\'s all. I\'m not trying to start a war.', '"Want me to knock with you? We\'ll talk to them together."'],
    better: ['Yeah. Okay. That\'s exactly it.', 'Sorry. I\'m not usually like this.', 'I just want to sleep.'],
    same: ['They never answer.', 'Every. Single. Day.'], worse: ['Calm down? I keep people alive at night! Don\'t tell me to calm down!', 'So I\'m the problem now.', 'Forget it. Forget it.'],
    win: 'The neighbor turns out to be a college kid with no idea anyone sleeps days. They swap numbers. The bass goes off. Mr. Feld says it\'s the first time he\'s smiled this week.', lose: 'He slams his own door. The music keeps going. You\'ll be back here, and next time it will be worse.' }
];

import { talkSceneHTML } from './board.js';
export { mirror as deescMirror };
export function installDeesc(H) { S0 = H.S; PK = H.pk || null; if (!SX) Promise.all([import('./deescsay.js'), import('./deescvar.js')]).then(([m, v]) => { SX = Object.assign({}, m, v); }).catch(() => {}); /* the words and the second takes */
  const S = H.S, esc = H.esc;
  let E = null, timer = 0, tick = 0;
  function eff(a, st) {
    const T = st.T, p = st.p, used = st.used[a] || 0, dim = a === 'key' ? 1 : used ? .4 : 1; let d = 0;
    if (a === 'space') d = (T > 60 ? -10 : -4) - (/safe|control|time/.test(p.need) ? 3 : 0); else if (a === 'angle') d = p.need === 'heard' || p.need === 'respect' ? -9 : T > 75 ? -3 : -6; /* the right distance for the person (item 129) */ else if (a === 'approach') d = T > 55 ? 10 : -3; else if (a === 'calm') d = -6; else if (a === 'firm') d = T > 75 ? 5 : p.need === 'control' ? 3 : -7;
    else if (a === 'name') d = used ? 1 : -8; else if (a === 'open') d = T > 88 ? -4 : p.need === 'heard' ? -13 : -8; else if (a === 'reflect') d = T > 90 ? -3 : p.need === 'heard' || p.need === 'respect' ? -14 : -9;
    else if (a === 'options') d = p.need === 'control' ? -14 : T > 80 ? 3 : -6; else if (a === 'explain') d = p.need === 'safety' ? -12 : -5; else if (a === 'letgo') d = st.insulted ? -11 : 1; else if (a === 'echo') d = st.turn < 1 ? 1 : p.need === 'heard' ? -13 : T > 88 ? 2 : -7; else if (a === 'face') d = p.need === 'respect' || p.need === 'control' ? -13 : T > 85 ? -2 : -5; /* say it back, save face (dialogue plan items 116, 131) */ else if (a === 'chance') d = (st.used.firm || st.used.explain) && T < 80 ? -12 : 3; else if (a === 'repair') d = st.spike ? -Math.max(6, Math.round(st.spike * .6)) : 2; else if (a === 'confirm') d = st.used.explain && st.used.options ? -10 : st.used.explain ? -5 : 2; else if (a === 'silence') d = p.need === 'time' ? -10 : T > 70 ? 4 : -4;
    else if (a === 'third') d = st.third && st.third[2] === 'ally' ? -11 : -9;
    else if (a === 'calmdown') d = 12; else if (a === 'command') d = T > 60 ? 10 : 4; else if (a === 'joke') d = T < 35 ? -8 : 10; else if (a === 'key') d = -22;
    else if (a === 'check') d = p.victim && st.turn <= 1 ? -12 : -3; else if (a === 'ask') d = p.crisis ? (st.hinted ? -16 : -4) : 2; else if (a === 'audit') d = T > 90 ? 4 : p.need === 'respect' || p.need === 'control' || p.crisis ? -12 : -5;
    else if (a === 'believe') d = p.hears ? (T > 92 ? -4 : -14) : -3; else if (a === 'reassure') d = p.crisis || p.hears ? 9 : 3; else if (a === 'relate') d = 8; else if (a === 'notreal') d = 12;
    if ((a === 'firm' || a === 'explain' || a === 'chance') && H.rankLvl && H.rankLvl() >= 6) d -= 3; /* rank changes what people accept: a boundary from someone with stripes lands harder (PLANSYS 10) */
    if (a === p.trigger) d += 8; if (d < 0) d *= dim;
    // your voice (interaction rec 7, SWAT 4's escalating commands): calm softens what you say, firm backs a boundary, and
    // loud only works once they're already listening; shouting at someone who's hot puts them over the edge
    const vo = st.voice || 'calm'; if (a !== 'key' && a !== 'wait') { if (vo === 'calm') d += T > 60 ? -2 : 0; else if (vo === 'firm') d += a === 'firm' || a === 'explain' || a === 'options' ? -4 : T > 80 ? 3 : 0; else if (vo === 'loud') d += T > 40 ? 9 : -3; }
    return Math.round(d);
  }
  function offer(st) {
    if (!st.acts) { const ex = (st.p.acts || []).concat(S.courses && S.courses.cit ? ['check', 'believe'] : []); /* the CIT course changes what you can say (PLANSYS 4) */ st.acts = Object.keys(ACT).filter((a) => !EXTRA.includes(a) || ex.includes(a)); st.risky0 = RISKY.concat(EXTRA_RISKY.filter((a) => ex.includes(a))); } /* the encounter's move set, worked out once per talk */
    const all = st.acts, risky = st.risky0.filter((a) => a !== st.last && !(st.used[a] && EXTRA_RISKY.includes(a))), good = all.filter((a) => !risky.includes(a) && !RISKY.includes(a) && !EXTRA_RISKY.includes(a)).sort((a, b) => eff(a, st) - eff(b, st));
    const sp = (k, a) => (PK && a.length ? PK(k, a, 1) : a[Math.floor(Math.random() * a.length)]), pick = [sp('dg0', good.slice(0, 2)), sp('dg1', good.slice(2, 6)), sp('drk', risky)]; /* the buttons rest by name across sessions (S.pkH): the move you saw offered most lately waits */
    if (st.keyOpen && !st.used.key) pick[1] = 'key';
    if (st.turn === 1 && !st.p.crisis && !st.distAsk && st.T > 50) { st.distAsk = 1; return ['space', 'angle', 'approach'].sort(() => Math.random() - .5); } /* once a talk, where you stand is the whole choice (item 129) */
    if (st.thirdNow) pick[2] = 'third'; /* the person who just cut in can be dealt with this turn (item 203) */
    if (st.p.crisis && st.hinted && !st.used.ask) pick[0] = 'ask'; /* he hinted: the direct question is on the table, beside the two kind-sounding lines */
    if (st.p.crisis && st.hinted && !st.used.ask && !st.used.reassure) pick[2] = 'reassure';
    if (st.p.victim && st.turn === 0) pick[0] = 'check';
    if (st.insulted && !st.used.letgo) pick[0] = 'letgo';
    if (st.spike && !st.used.repair) pick[2] = 'repair'; /* right after a spike, the chance to own it */
    else if ((st.used.firm || st.used.explain) && !st.used.chance && st.T < 80 && Math.random() < .5) pick[2] = 'chance'; /* one more chance, once the line is set (item 11) */
    return [...new Set(pick)].sort(() => Math.random() - .5);
  }
  const posture = (T) => T > 85 ? 'Shouting, pacing, fists clenched' : T > 65 ? 'Loud, arms crossed, won\'t sit' : T > 45 ? 'Talking fast, watching you closely' : T > 25 ? 'Shoulders down, listening' : 'Calm, nodding along';
  const col = (T) => T > 75 ? '#ff3b4e' : T > 50 ? '#e0707b' : T > 25 ? '#bfa9ae' : '#c9d2dc'; // gunmetal when calm, the lightbar red as it boils over (palette: red means urgent)
  function start(c, done) {
    const p0 = ENCOUNTERS.find((x) => x.id === c.deesc) || ENCOUNTERS[0], vi = c.deV != null ? c.deV : ((S.deSeen || {})[p0.id] || {}).v || 0, V = vi && SX && SX.VAR && SX.VAR[p0.id] && SX.VAR[p0.id][vi - 1], p1 = V ? Object.assign({}, p0, V, { id: p0.id, v: vi }) : p0, z0 = (S.deSeen || {})[p0.id] || {}, bk = c.deV == null && z0.bk && backOf(p1, (z0.o || {})[vi]), p = bk ? Object.assign({}, p1, { back: bk.o, setup: 'Weeks later. ' + p1.setup, open: bk.line + ' ' + p1.open, t0: Math.max(20, Math.min(95, p1.t0 + bk.t)) }) : p1; /* a returning encounter is its next take (deescvar.js); a take you've had before is the same person again, who remembers you */
    E = { p, c, done, T: p.t0, used: {}, turn: 0, log: [{ t: 0, a: null, T: p.t0, line: p.open }], keyOpen: false, last: null, t0: performance.now(), watch: (H.watcher && H.watcher(c)) || null };
    { const sh = V && V.sheet ? Object.assign({}, DESHEET[p.id], V.sheet) : DESHEET[p.id], TS = H.TS; E.sh = sh || null; if (TS) { const meta = { kind: 'deesc', place: c.where || p.where, cast: { [p.id]: Object.assign({ name: p.who }, sh || {}) }, truth: ['need:' + p.need], mood: p.t0 >= 75 ? 'angry' : 'nervous' }; E.ts = meta; TS.begin(meta); TS.see([p.id, p.open]); } } /* one state for the talk (talkstate.js): their sheet, what they've said */
    H.setPaused(true); H.buzz && H.buzz('ok'); if (p.crisis && H.duck) H.duck(true); /* a crisis talk: the music steps back (dialogue plan item 78) */ render(p.open, null);
  }
  // the heartbeat (interaction rec 66): silent below a quarter tension, then a low lub-dub that speeds up and gets louder
  // as tension climbs, with a short buzz on phones past the halfway mark. One timer, no audio files.
  let hbT = 0; function pulse() { clearTimeout(hbT); hbT = 0; const st = E; if (!st) return; const T = st.T, v = Math.max(0, (T - 25) / 75); if (v > 0) { if (H.thump) H.thump(v); const band = T > 85 ? 3 : T > 70 ? 2 : T > 55 ? 1 : 0; if (band > (st.hbBand || 0) && H.buzz) H.buzz(band === 3 ? 'moment' : 'confirm'); st.hbBand = band; } hbT = setTimeout(pulse, 60000 / (58 + T * .8)); } /* the heart is heard every beat; it's felt only as it climbs past 55, 70 and 85 (mobile rec 221: it buzzed up to twice a second for the rest of the talk) */
  let drCss = false; function drain(T) { if (!drCss) { drCss = true; const c = document.createElement('style'); c.textContent = '.deMeter u{transition:width .7s cubic-bezier(.3,.7,.3,1),background .7s}.deMeter.deDrM{overflow:visible}.deMeter em.deDrain{box-shadow:0 0 0 1px rgba(125,211,252,.7),0 0 16px 2px rgba(125,211,252,.7);animation:deDr 1.2s ease-out forwards}@keyframes deDr{to{box-shadow:0 0 0 1px rgba(125,211,252,0),0 0 14px rgba(125,211,252,0)}}@media (prefers-reduced-motion: reduce){.deMeter u{transition:none}}'; document.head.appendChild(c); }
    requestAnimationFrame(() => requestAnimationFrame(() => { const u = document.querySelector('#deLive .deMeter u'); if (u) { u.style.width = T + '%'; u.closest('.deMeter').classList.add('deDrM'); } })); if (S.sound && H.beep) { H.beep(330, .32, 'sine', .018); H.beep(247, .45, 'sine', .016, .18); } }
  // the person's face on the card (a generated look, seeded from who they are; the icon says young, old, man or woman),
  // drawn once per expression: angry past 75, worried past 50, settling under 30. Falls back to the icon.
  const FACEK = { '👵': { sex: 'f', old: 1 }, '👴': { sex: 'm', old: 1 }, '👩': { sex: 'f' }, '🧔': { sex: 'm' }, '👨': { sex: 'm' }, '🧒': { age: 15 } };
  function faceIn(st) { const pc = window.__pc, ico = document.querySelector('#deLive .deWho:not(.deThird) .deIco'); if (!pc || !pc.drawFace || !pc.sayAs || !ico) return; const p = st.p, id = 'de_' + p.id + (p.v ? '_' + p.v : ''); /* a second take is another face */
    const tmp = () => Object.assign(document.createElement('canvas'), { width: 64, height: 64 });
    if (!st.fid) { let h = 0; for (const ch of String(p.who)) h = (h * 31 + ch.charCodeAt(0)) % 997; pc.sayAs(id, { name: p.who, icon: p.icon, look: Object.assign({ ph: h }, FACEK[p.icon] || {}, p.age ? { age: p.age } : {}) }); st.fid = id; ['', 'angry', 'worried', 'proud'].forEach((e) => pc.drawFace(tmp(), id, e)); /* the portrait worker paints all four now, so a change of mood never waits */ }
    const ex = st.T > 75 ? 'angry' : st.T > 50 ? 'worried' : st.T <= 30 ? 'proud' : '', cv = st.fcv || (st.fcv = Object.assign(tmp(), { className: 'deFace' }));
    if (st.fex !== ex) { const t = tmp(), r = pc.drawFace(t, id, ex); if (!r) { if ((st.fTry = (st.fTry || 0) + 1) < 20) setTimeout(() => { if (E === st) try { faceIn(st); } catch (e) {} }, 250); if (st.fex == null) return; } else { cv.getContext('2d').drawImage(t, 0, 0); st.fex = ex; st.fTry = 0; } } /* drawn off screen first: a face still painting never blanks the one showing */
    cv.setAttribute('aria-hidden', 'true'); ico.replaceWith(cv); if (!faceCss) { faceCss = 1; const c = document.createElement('style'); c.textContent = '.deFace{width:44px;height:44px;flex:none;border-radius:8px;image-rendering:pixelated;box-shadow:0 0 0 1px rgba(148,163,184,.4)}'; document.head.appendChild(c); } }
  let faceCss = 0;
  let hzCss = 0; function hazeCss() { if (hzCss) return; hzCss = 1; const c = document.createElement('style'); c.textContent = 'body.deHaze #view{filter:saturate(.6) brightness(.86) contrast(.9)}body.deHaze::after{content:"";position:fixed;inset:0;pointer-events:none;z-index:3;background:radial-gradient(120% 70% at 30% 0%,rgba(170,168,175,.6),rgba(120,118,128,.36) 50%,rgba(80,80,90,.18)),linear-gradient(180deg,rgba(150,150,158,.3),rgba(150,150,158,0) 60%);animation:deHz 5s ease-in-out infinite alternate}@keyframes deHz{to{opacity:.8}}@media (prefers-reduced-motion:reduce){body.deHaze::after{animation:none}}'; document.head.appendChild(c); }
  function render(line, delta) { if (!hbT) hbT = setTimeout(pulse, 400);
    const st = E, p = st.p; if (!st) return; clearInterval(timer);
    if (st.T <= 18) return end('win'); if (st.T >= 100) return end('lose'); if (st.turn >= 9) return end(st.T <= 40 ? 'win' : 'partial');
    const opts = offer(st); st.opts = opts; const cp = H.comp ? H.comp() : null; st.comp = cp && cp.k; const secs = 14 * (p.crisis ? 1.5 : 1) * (+(S.cfg && S.cfg.timeX) || 1) * (cp ? cp.time : 1); /* composure (item 341): morale moves the clock a little */ st.secs = secs; /* a crisis talk is slower: more time to choose (dialogue plan item 78) */ let left = secs; /* decision time assist */
    liveMount('<div class="deBox"><div class="deHead"><span class="deRec">● REC</span><b>' + esc(p.title) + '</b><small>' + esc(st.c.where || '') + '</small></div>' +
      (st.turn === 0 ? '<p class="deSet">' + esc(p.setup) + '</p>' : '') +
      '<div class="deWho"><i class="deIco">' + p.icon + '</i><div><b>' + esc(p.who) + '</b><small>' + posture(st.T) + '</small></div></div>' +
      (document.body.classList.toggle('dangerEdge', st.T > 75), document.body.classList.toggle('deHaze', p.id === 'smoke'), hazeCss(), '') + /* the smoky stairwell reads smoky (owner's note 2026-12-27) */
      '<div class="deMeter"><span>Tension</span><em' + (delta < 0 ? ' class="deDrain"' : '') + '><u style="width:' + (delta < 0 ? Math.min(100, st.T - delta) : st.T) + '%;background:' + col(st.T) + '"></u></em><strong style="color:' + col(st.T) + '">' + (delta == null ? '' : delta > 0 ? '▲' : delta < 0 ? '▼' : '·') + '</strong></div>' +
      talkSceneHTML(st.c.where && /garage/i.test(st.c.where) ? 'garage' : p.where, opts, (a) => ACT[a] || a, esc, !!st.thirdNow, st.dist) + '<blockquote class="deLine">' + esc(line) + '</blockquote>' + (st.thirdNow ? '<div class="deWho deThird ' + st.third[2] + '"><i class="deIco">' + st.third[1] + '</i><div><b>' + esc(st.third[0].replace(/^./, (ch) => ch.toUpperCase())) + '</b><small>' + (st.third[2] === 'ally' ? 'Trying to help' : 'Stirring it up') + '</small><p>' + esc(st.third[3]) + '</p></div></div>' : '') + (st.tell ? '<div class="deTell' + (st.watch ? ' watched' : '') + '" role="alert">' + (st.watch ? '<small>' + esc(st.watch) + ' is watching. Quietly: </small>' : '') + '<b>' + esc(st.tell[0]) + '</b><button type="button" id="deTellB">' + esc(st.tell[1]) + '</button><i><u></u></i></div>' : '') + '<div class="deTimer"><u id="deT"></u></div>' +
      '<div class="deVoice" role="radiogroup" aria-label="Your voice"><small>Your voice</small>' + [['calm', 'Calm'], ['firm', 'Firm'], ['loud', 'Loud']].map(([k, t]) => '<button type="button" role="radio" aria-checked="' + ((st.voice || 'calm') === k) + '" data-vo="' + k + '" class="' + ((st.voice || 'calm') === k ? 'on' : '') + '">' + t + '</button>').join('') + (st.comp ? '<small class="deComp ' + st.comp + '">' + (st.comp === 'steady' ? 'Steady: more time, a cooler head' : (cp && cp.time < 1 ? 'Running on empty: less time, a shorter fuse' : 'Running on empty: a shorter fuse')) + '</small>' : '') + '</div>' +
      '<div class="dlgOpts deOpts">' + opts.map((a, k) => { const sl = a === 'key' ? p.key[2] || null : a === 'third' ? st.third[4] : a === 'echo' ? mirror(line) || sayFor(a, p.id, p) : sayFor(a, p.id, p); return '<button type="button" data-k="' + k + '"><span class="kk">' + (k + 1) + '</span><span class="ot">' + esc(sl || (a === 'key' ? p.key[0] : ACT[a])) + (sl ? '<small class="wlv">' + esc(a === 'key' ? p.key[0] : a === 'third' && st.third[7] ? st.third[7] : ACT[a]) + '</small>' : '') + '</span></button>'; }).join('') + '</div>' +
      '<div class="qAct deAlt">' + (MB.citBtn ? MB.citBtn(st) : '') + (MB.cewBtn ? MB.cewBtn(st) : '') /* item 156: the Taser, once certified, within policy (career22.js) */ /* item 143: mobile crisis, once you're CIT certified (career16.js) */ + '<button type="button" class="ghost" id="deBack">Call for a cover unit</button><button type="button" class="ghost" id="deLeave">Give it time and step away</button></div></div>');
    try { faceIn(st); } catch (e) {} /* polish16 (polish8's note): the person's own face, not an icon, and it reads the tension */
    if (delta < 0) drain(st.T); /* mechanics 18: the bar drains from where it was, with a cool glow and the person's breath out */
    document.querySelectorAll('.deOpts [data-k]').forEach((b) => b.onclick = () => choose(opts[+b.dataset.k])); document.querySelectorAll('.deBoard [data-pk]').forEach((b) => b.onclick = () => choose(opts[+b.dataset.pk])); /* the pinned scene, same as a decision (PLANSYS 76) */
    document.querySelectorAll('.deVoice [data-vo]').forEach((b) => b.onclick = () => { st.voice = b.dataset.vo; document.querySelectorAll('.deVoice [data-vo]').forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', String(x === b)); }); if (H.beep) H.beep(st.voice === 'loud' ? 330 : st.voice === 'firm' ? 440 : 550, .05, 'triangle', .03); });
    // a readable tell (interaction rec 6, L.A. Noire, Sekiro): when they run hot, their body warns you first. Two and a half
    // seconds to act on it; act and it drops, miss it and it spikes. Reads their temperament; feeds the use-of-force side
    if (st.tell) { const tb = document.getElementById('deTellB'), t0 = performance.now(), TW = 2500 * (+(S.cfg && S.cfg.timeX) || 1) * (st.watch ? 1.6 : 1) * (H.comp ? H.comp().time : 1) * (H.perk && H.perk('force') ? 1.2 : 1) * (1 + .15 * (MB.ps ? MB.ps('castillo') : 0)); /* Castillo calls the sign early (mechanics item 251) */ /* composure (341); know-how: Read the threat (301) */ /* one watches, one talks (interaction rec 91, Ready or Not): a cover officer on scene calls the tell, and you get longer to act on it */ let gone = false; const bar = document.querySelector('.deTell u'); let seen = 0, prev = t0; const tk = setInterval(() => { const n = performance.now(); if (!document.hidden && !document.body.classList.contains('backVeil')) seen += Math.min(250, n - prev); prev = n; const f = 1 - seen / TW; /* the tell's window counts only time the screen was showing (mobile rec 218) */ if (bar) bar.style.transform = 'scaleX(' + Math.max(0, f).toFixed(3) + ')'; if (f <= 0 && !gone) { gone = true; clearInterval(tk); tellMiss(); } }, 50); st.tellTk = tk;
      if (tb) tb.onclick = () => { if (gone) return; gone = true; clearInterval(tk); const tl = st.tell; st.tell = null; st.T = Math.max(0, st.T - 12); st.tells = (st.tells || 0) + 1; st.log.push({ t: (performance.now() - st.t0) / 1000, a: 'tell', T: st.T, before: st.T + 12, d: -12, line: tl[2] }); if (H.buzz) H.buzz('ok'); render(tl[2], -12); }; }
    if (MB.citWire) MB.citWire(st, H.toast); if (MB.cewWire) MB.cewWire(st, end);
    const bb = document.getElementById('deBack'); if (bb) bb.onclick = () => { st.backup = 1; bb.disabled = true; bb.textContent = 'Cover unit on the way'; H.toast('Cover unit en route. Keep talking.'); };
    const lv = document.getElementById('deLeave'); if (lv) lv.onclick = () => end('walk');
    const bar = document.getElementById('deT'); if (S.cfg && S.cfg.timers === 'off') { if (bar) bar.parentNode.style.visibility = 'hidden'; } else timer = setInterval(() => { if (document.hidden || document.body.classList.contains('backVeil')) return; /* a phone call or the lock screen holds the clock where it was (mobile recs 218, 330) */ left -= .25; if (bar) bar.style.transform = 'scaleX(' + Math.max(0, left / secs).toFixed(3) + ')'; /* rec 122: the timer shrinks on the compositor, not by re-laying out its width */ if (left <= -.35) { clearInterval(timer); choose('wait'); } }, 250);
    tick = (e) => { if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return; if (/^[1-4]$/.test(e.key) && opts[+e.key - 1]) { choose(opts[+e.key - 1]); return; } const vo = { q: 'calm', w: 'firm', e: 'loud' }[(e.key || '').toLowerCase()]; if (vo) { const b = document.querySelector('.deVoice [data-vo="' + vo + '"]'); if (b) { b.click(); left = Math.min(secs, left + .4); e.preventDefault(); } } }; window.onkeydown = tick; /* Q W E set your voice, calm first (desktop rec 36); a key press gives the clock back 0.4 s so a slip can be changed */
  }
  /* the tells are written for a man; a woman's encounter gets her own pronouns (owner's bug, 2026-12-27) */
  const fitP = (x, p) => (p && p.sex === 'f' ? (Array.isArray(x) ? x.map((t) => fitP(t, p)) : String(x).replace(/\bHis\b/g, 'Her').replace(/\bhis\b/g, 'her').replace(/\bHe\b/g, 'She').replace(/\bhe\b/g, 'she').replace(/\bhim\b/g, 'her').replace(/\bhimself\b/g, 'herself')) : x);
  const TELLS = [['His weight shifts to his back foot. He glances at the gap behind you.', 'Step off the line, give him the way out', 'He looks at the open space, then back at you. His shoulders come down an inch.', 'He bolts two steps for the gap and stops, breathing hard. Now he\'s cornered and knows it.'],
    ['Her hands are clenching and unclenching at her sides.', 'Step back and show your open hands', 'She sees your hands, open, at chest height. Hers stop moving.', 'She swings at the air between you. Nobody\'s hit, but everyone heard it.'],
    ['His jaw sets. He\'s blading his body toward you.', 'Create distance and slow everything down', 'You take two steps back. He blinks, like he\'s noticing where he is.', 'He closes the distance fast. You have to raise your voice to stop him.']];
  function tellMiss() { const st = E; if (!st || !st.tell) return; const tl = st.tell; st.tell = null; st.T = Math.min(100, st.T + 10); st.tellMiss = (st.tellMiss || 0) + 1; st.log.push({ t: (performance.now() - st.t0) / 1000, a: 'tellMiss', T: st.T, before: st.T - 10, d: 10, line: tl[3] }); if (H.buzz) H.buzz('bad'); render(tl[3], 10); }
  function choose(a) {
    const st = E; if (!st) return; clearInterval(timer); clearInterval(st.tellTk); window.onkeydown = null;
    const wasThird = st.thirdNow; st.thirdNow = false; if (wasThird && a !== 'third' && st.third[2] === 'stir') { st.T = Math.min(100, st.T + 6); st.thirdIgnored = 1; st.log.push({ t: (performance.now() - st.t0) / 1000, a: null, T: st.T, line: '(' + st.third[0] + ') ' + st.third[6] }); }
    const p0 = st.p, before = st.T, d0 = a === 'wait' ? 5 : eff(a, st), cs = H.comp ? H.comp().spike : 1, d = d0 > 0 && cs !== 1 ? Math.max(1, Math.round(d0 * cs)) : d0; st.dRaw = [d0, d]; /* composure: a steady officer's misstep spikes less (item 341) */ st.T = Math.max(0, Math.min(100, st.T + d)); st.used[a] = (st.used[a] || 0) + 1; st.turn++; st.last = a;
    if (a === 'open' || a === 'reflect' || a === 'silence' || a === 'believe' || a === 'audit') st.keyOpen = st.T < 75 && (!p0.crisis || !!st.used.ask);
    if (a === 'ask' && p0.crisis) st.keyOpen = st.T < 80;
    const p = st.p, hint = p.crisis && !st.hinted && a !== 'key' && d < 4 && st.turn >= 1; if (hint) st.hinted = 1; /* rec 67: people hint before they say it */
    if (a === 'space' || a === 'angle' || a === 'approach') st.dist = a; /* the board moves you (item 129) */
    if (a === 'third') { st.thirdOk = 1; if (H.stat) H.stat('thirdHandled'); }
    if (st.turn === 2 && !st.third && !p.crisis && (!H.third || H.third()) && (st.third = (p.third !== undefined ? p.third : THIRD[p.id]) || (MB.helper && MB.helper()) || null)) { st.thirdNow = true; /* or a helper you thanked once (item 134, mechb.js) */ if (H.buzz) H.buzz('tap'); if (H.beep) { H.beep(330, .07, 'square', .02); H.beep(392, .07, 'square', .02, .08); } st.log.push({ t: (performance.now() - st.t0) / 1000, a: null, T: st.T, line: '(' + st.third[0] + ') ' + st.third[3] }); }
    if (MB.citTurn) MB.citTurn(st); /* the counselor you called arrives as a helper (item 143) */
    const TS = H.TS, tp = (k, pool) => (TS && TS.pick('de:' + p.id + ':' + k, pool)) || pick(pool), first = a === 'open' && st.sh && st.sh.first && !st.lied && !p.crisis && a !== 'key'; /* the first story is the lie on their sheet: it gets clearer from here */ if (first) st.lied = 1;
    const line = first ? tp('first', st.sh.first) : a === 'third' ? st.third[5] : a === 'key' ? p.key[1] : a === 'ask' && p.crisis && st.hinted ? pick(p.asked) : hint ? pick(p.hint) : a === 'wait' ? '...Hello? Are you going to say something?' : d <= -6 ? tp('better', p.better) : d >= 4 ? (a === p.trigger ? p.worse[0] : tp('worse', p.worse.slice(1))) : tp('same', p.same); if (TS && st.ts) { TS.begin(st.ts); TS.see([p.id, line, a === 'key' && st.sh ? { ks: { learn: 'truth' } } : first ? { ks: { learn: 'lie' } } : null]); }
    st.log.push({ t: (performance.now() - st.t0) / 1000, a, T: st.T, before, d, line }); st.spike = d >= 8 && a !== 'repair' ? d : a === 'repair' ? 0 : st.spike; st.insulted = a !== 'letgo' && d >= 4 && a !== 'key' && a !== 'wait'; if (st.insulted) st.snapped = 1; /* they really did snap at you once: the debrief's let-it-go line reads this */ /* their angry line is a chance to respond to the meaning, not the words (item 82) */ /* a bad line can be owned on the next turn (dialogue plan item 22) */
    if (d >= 8 && H.buzz) H.buzz('bad'); st.tell = st.T > 60 && !st.tellAt && Math.random() < .5 || st.T > 75 && st.turn - (st.tellAt || 0) >= 3 && Math.random() < .5 ? fitP(TELLS[(st.turn + (p.id || '').length) % TELLS.length], p) : null; if (st.tell) st.tellAt = st.turn; render(line, d);
  }
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  // procedural justice (dialogue plan item 12): the four things people judge a police contact by. Each move you make
  // counts for or against one; the end screen shows a pip row for each and the career keeps a running average
  const PJ_UP = { voice: ['open', 'echo', 'reflect', 'silence', 'believe', 'audit', 'key'], neutral: ['explain', 'options', 'confirm', 'firm'], respect: ['name', 'face', 'calm', 'space', 'angle', 'check', 'repair', 'letgo', 'third'], motive: ['check', 'explain', 'ask', 'key', 'chance'] };
  const PJ_DN = { voice: ['calmdown', 'notreal', 'wait'], neutral: ['command'], respect: ['calmdown', 'command', 'joke'], motive: ['relate', 'notreal', 'reassure'] };
  function pillars(st) { const o = {}; Object.keys(PJ_UP).forEach((k) => { let v = 1; st.log.forEach((l) => { if (!l.a) return; if (PJ_UP[k].includes(l.a) && !(l.a === 'joke' && l.d > 0)) v += l.d <= 0 ? 1 : .5; if (PJ_DN[k].includes(l.a) || (k === 'respect' && l.a === 'approach' && l.d > 0)) v -= 1.5; }); o[k] = Math.max(0, Math.min(3, Math.round(v))); }); return o; }
  const PJ_NAME = { voice: 'Voice', neutral: 'Neutral', respect: 'Respect', motive: 'Good motives' };
  const PJ_WHY = { voice: 'They got to tell it their way', neutral: 'You explained your decisions', respect: 'You treated them with dignity', motive: 'They could see you were there to help' };
  // Verbal Judo (item 8): ask, set context, give options, confirm, then act. The order you actually used, step by step
  const VJ = [['ask', ['name', 'open']], ['context', ['explain']], ['options', ['options']], ['confirm', ['confirm']], ['act', ['firm']]];
  // the debrief in plain words (owner's call 2026-12-27: "context, act, ask" read as nonsense): what you did, in the order
  // you did it, with this person's pronouns and this call's "why"
  const PRN = (p) => (p && p.sex === 'f' ? { he: 'she', He: 'She', him: 'her', his: 'her' } : { he: 'he', He: 'He', him: 'him', his: 'his' });
  const STEP = [(r) => 'asked for ' + r.his + ' side', (r, p) => p.why || (SX && SX.WHY[p.id]) || 'told ' + r.him + ' what happens next', (r) => 'offered ' + r.him + ' a choice', (r) => 'asked ' + r.him + ' to work with you', () => 'set a boundary'];
  function vjLine(st, vj) { const p = st.p, r = PRN(p), w = (k) => STEP[k](r, p);
    if (vj.skippedContext) return st.watch ? st.watch + ', after: "You asked ' + r.him + ' to work with you before you ' + w(1) + '. Why first."' : 'You asked ' + r.him + ' to work with you before you ' + w(1) + '. Give the why first.';
    if (vj.inOrder) return 'You ' + vj.seq.map(w).join(', then ') + '. That\'s the right order.';
    const i = vj.seq.findIndex((k, j) => j && k < vj.seq[j - 1]); return 'You ' + w(vj.seq[i - 1]) + ' before you ' + w(vj.seq[i]) + '. Hear them out, give the why, then offer a choice.'; }
  function judo(st) { const seq = []; st.log.forEach((l) => { const k = VJ.findIndex(([, as]) => as.includes(l.a)); if (k >= 0 && seq.indexOf(k) < 0) seq.push(k); }); const inOrder = seq.every((k, i) => !i || k > seq[i - 1]); return { seq, inOrder, skippedContext: seq.indexOf(3) >= 0 && (seq.indexOf(1) < 0 || seq.indexOf(1) > seq.indexOf(3)) }; }
  // de-escalation happens on the street, not in a form (rec 8, 2026-12-18): each turn plays in a dialogue panel over the
  // live city (no modal), the camera holds a two-shot of you and the person, the tension is a thin edge on the panel and
  // the danger edge of the screen, and "Your voice" is three tone chips under the options. The technique names stay in
  // the page for screen readers and come back in the debrief and the body cam log. Same state machine, same scoring.
  function liveMount(html) { if (!document.getElementById('modal').hidden) H.closeModal(); let el = document.getElementById('deLive'); if (!el) { el = document.createElement('div'); el.id = 'deLive'; el.className = 'deLive'; el.setAttribute('role', 'dialog'); el.addEventListener('click', (e) => e.stopPropagation()); document.body.appendChild(el); }
    el.innerHTML = html; el.hidden = false; document.body.classList.add('cine', 'deOn');
    /* on a short screen the box scrolls: it opens at the person's line, so their words, the choices, your voice and the way out are in
       reach without hunting (mobile recs 3, 217); the scene's setup folds to two lines, a tap opens it */
    const toEnd = () => { if (el.scrollHeight <= el.clientHeight + 2) return; const ln = el.querySelector('.deLine'); el.scrollTop = ln ? Math.min(ln.offsetTop - 6, el.scrollHeight) : el.scrollHeight; }; toEnd(); requestAnimationFrame(toEnd); setTimeout(toEnd, 350); /* their words first, then everything you can do */ { const set = el.querySelector('.deSet'); if (set) set.onclick = () => set.classList.toggle('open'); } const st = E; if (st && !st.cam && H.twoShot) { st.cam = 1; H.twoShot(st.c, st.p); } }
  function liveDrop() { const el = document.getElementById('deLive'); if (el) el.remove(); document.body.classList.remove('deOn'); if (!document.querySelector('.brief') && document.getElementById('dlg').hidden) document.body.classList.remove('cine'); if (H.release) H.release(); }
  function end(how) { liveDrop(); document.body.classList.remove('deHaze'); if (E && E.p && E.p.crisis && H.duck) H.duck(false); document.body.classList.remove('dangerEdge'); clearTimeout(hbT); hbT = 0;
    const st = E; if (!st) return; clearInterval(timer); window.onkeydown = null; E = null; const p = st.p;
    const text = how === 'cew' ? (st.cewT || '') : how === 'win' ? p.win : how === 'lose' ? p.lose + ' Your cover unit arrives and Sgt. Castillo takes over the conversation. Sim round over; nobody was hurt.' : how === 'walk' ? 'You step back and give it space. Sometimes time is the tool. ' + (st.T < 60 ? 'They watch you go, quieter than when you arrived. You\'ll check back in an hour.' : 'It isn\'t solved, but it didn\'t get worse.') : 'Not solved, not worse. You leave a card and a plan to follow up.';
    st.citW = MB.citEnd ? MB.citEnd(st, how) : ''; /* a warm handoff to mobile crisis (item 143) */
    const cl = st.sh && st.sh.close && (st.sh.close[how === 'partial' ? 'walk' : how] || st.sh.close.walk), last = cl ? ((H.TS && st.ts && (H.TS.begin(st.ts), H.TS.pick('de:' + p.id + ':close' + how, cl))) || cl[0]) : ''; st.closing = last; /* the last word is theirs (closing statement), in their voice */
    const xp = how === 'cew' ? 30 /* a lawful less-lethal stop pays less than a talk-down (item 156, career22.js) */ : how === 'win' ? 110 + Math.max(0, 9 - st.turn) * 8 : how === 'walk' ? 35 : how === 'partial' ? 45 : 15, best = st.log.filter((l) => l.d <= -10).length;
    { const z = (S.deSeen || {})[p.id]; if (z && st.c.deV == null) { z.o = z.o || {}; z.o[p.v || 0] = how; } } /* how it went with this person, for next time */
    S.de = S.de || { n: 0, win: 0 }; S.de.n++; if (how === 'win') S.de.win++; const pj = pillars(st), vj = judo(st); st.pj = pj; st.vj = vj; S.pj = S.pj || { n: 0 }; S.pj.n++; Object.keys(pj).forEach((k) => { S.pj[k] = (S.pj[k] || 0) + pj[k]; }); const pjSum = pj.voice + pj.neutral + pj.respect + pj.motive; { const top = Object.keys(pj).sort((x, y) => pj[y] - pj[x])[0]; if (pj[top] >= 3 && H.stat) H.stat('pj_' + top); } /* the sergeant's shift summary names your strongest pillar */ if (pjSum >= 10 && H.trustUp) H.trustUp(2); H.saveS();
    H.openModal('<div class="deBox"><div class="deHead"><span class="deRec">■ STOP</span><b>' + (how === 'win' ? 'Everyone went home' : how === 'lose' ? 'It got away from you' : how === 'cew' ? 'Stopped, within policy' : 'Left for another day') + '</b><small>' + esc(p.title) + '</small></div><p class="deSet">' + esc(text + (st.citW ? ' ' + st.citW : '')) + '</p>' + (last ? '<blockquote class="deLine deClose">' + esc(last) + '<cite>' + esc(p.who) + '</cite></blockquote>' : '') +
      '<div class="deSum"><span>Turns <b>' + st.turn + '</b></span><span>Final tension <b>' + st.T + '</b></span><span>Strong moves <b>' + best + '</b></span>' + (st.tells || st.tellMiss ? '<span>Tells read <b>' + (st.tells || 0) + ' of ' + ((st.tells || 0) + (st.tellMiss || 0)) + '</b></span>' : '') + (st.watch ? '<span>Contact and cover <b>' + esc(st.watch) + ' watched, you talked</b></span>' : '') + '<span>+' + xp + ' RP</span></div>' +
      '<div class="pjRow" aria-label="Procedural justice">' + Object.keys(pj).map((k) => '<span title="' + esc(PJ_WHY[k]) + '"><b>' + PJ_NAME[k] + '</b><i>' + '●'.repeat(pj[k]) + '<s>' + '●'.repeat(3 - pj[k]) + '</s></i></span>').join('') + '</div>' + (vj.seq.length >= 2 || vj.skippedContext ? '<p class="vjLine">' + esc(vjLine(st, vj)) + '</p>' : '') + (st.used && st.used.letgo && st.snapped ? '<p class="vjLine">' + esc((st.watch || 'Your partner') + ', after: "' + PRN(st.p).He + ' snapped at you, and you answered what ' + PRN(st.p).he + ' needed instead. That\'s the job."') + '</p>' : '') /* respond to meaning, not words (dialogue plan item 82) */ + '<div class="qAct">' + (how === 'lose' ? '<button type="button" id="deUof">Write the force timeline</button>' : '') + '<button type="button" id="deCam">▶ Review body cam</button><button type="button" class="ghost" id="mClose">Back in service</button></div></div>');
    const fin = () => { H.closeModal(); H.setPaused(false); H.award(xp, 'de-escalation ' + how); if (st.done) st.done(how, st); if (st.third && MB.deThird) MB.deThird(st, p.id, how); };
    document.getElementById('mClose').onclick = fin; document.getElementById('deCam').onclick = () => bodycam(st, fin); { const u = document.getElementById('deUof'); if (u) u.onclick = () => uof(st, fin); }
  }
  // ---------------- use-of-force timeline (interaction rec 52, L.A. Noire) ----------------
  // when a talk gets away from you and force follows, you write down what happened, in order. The four biggest moments
  // from the footage go on a strip in the order you remember them; then the footage is laid under it and anything out of
  // order is flagged. Reads the body cam log; feeds conduct (an honest, accurate timeline) and the award.
  function uof(st, fin) { const ev = st.log.filter((l) => l.a).slice().sort((x, y) => Math.abs(y.d) - Math.abs(x.d)).slice(0, 4).sort((x, y) => x.t - y.t); if (ev.length < 2) return bodycam(st, fin);
    const lab = (l) => l.a === 'tell' ? 'You read a warning sign' : l.a === 'tellMiss' ? 'A warning sign went past' : l.a === 'wait' ? 'You hesitated' : l.a === 'key' ? (st.p.key[0]) : ACT[l.a] || l.a;
    const pool = ev.map((l, k) => ({ k, t: lab(l), at: Math.round(l.t) })).sort(() => Math.random() - .5), slots = [];
    const draw = () => { H.openModal('<div class="deBox"><div class="deHead"><span class="deRec">● REPORT</span><b>Use-of-force timeline</b><small>' + esc(st.p.title) + '</small></div><p class="deSet">Put what happened in order, from memory. Tap them first to last.</p><ol class="uofStrip">' + ev.map((_, j) => '<li>' + (slots[j] ? esc(slots[j].t) : '<i>' + (j + 1) + '</i>') + '</li>').join('') + '</ol><div class="uofPool">' + pool.filter((p) => !slots.includes(p)).map((p) => '<button type="button" data-k="' + p.k + '">' + esc(p.t) + '</button>').join('') + '</div><div class="qAct"><button type="button" class="ghost" id="uofX">Skip it</button></div></div>');
      document.querySelectorAll('.uofPool [data-k]').forEach((b) => b.onclick = () => { slots.push(pool.find((p) => p.k === +b.dataset.k)); if (H.beep) H.beep(520 + slots.length * 80, .05, 'triangle', .03); if (slots.length < ev.length) draw(); else check(); }); document.getElementById('uofX').onclick = () => bodycam(st, fin); };
    const check = () => { const wrong = slots.filter((p, j) => p.k !== j).length; H.openModal('<div class="deBox"><div class="deHead"><span class="deRec">● REPORT</span><b>' + (wrong ? wrong + ' out of order' : 'Matches the footage') + '</b><small>Your timeline, with the body cam under it</small></div><ol class="uofStrip done">' + slots.map((p, j) => '<li class="' + (p.k === j ? 'ok' : 'no') + '">' + esc(p.t) + '<small>' + (p.k === j ? 'matches' : 'footage: ' + esc(lab(ev[j]))) + ' · ' + ev[j].t.toFixed(0) + ' s</small></li>').join('') + '</ol><p class="deSet">' + (wrong ? 'A timeline that doesn\'t match the footage is the first thing a review board asks about. Write what happened, in the order it happened, even when the order isn\'t kind to you.' : 'Accurate and in order. That\'s a report a review board can trust.') + '</p><div class="qAct"><button type="button" id="uofOk">' + (wrong ? 'Noted' : 'File it') + '</button></div></div>');
      if (H.buzz) H.buzz(wrong ? 'bad' : 'ok'); if (!wrong) H.award(25, 'accurate force timeline'); S.uof = S.uof || { n: 0, ok: 0 }; S.uof.n++; if (!wrong) S.uof.ok++; H.saveS(); document.getElementById('uofOk').onclick = () => bodycam(st, fin); };
    draw(); }
  // ---------------- body cam replay ----------------
  function bodycam(st, fin) {
    const W = 520, Hh = 110, n = st.log.length, x = (i) => 20 + i * (W - 40) / Math.max(1, n - 1), y = (T) => 10 + (100 - T) / 100 * (Hh - 20);
    const path = st.log.map((l, i) => (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(l.T).toFixed(1)).join(' ');
    const ts = (s) => '00:' + String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(Math.floor(s % 60)).padStart(2, '0');
    const stamp = new Date(); const head = 'BODY CAM · ' + esc(S.cs || 'UNIT') + ' · ' + stamp.toLocaleDateString() + ' · ' + stamp.toTimeString().slice(0, 5);
    H.openModal('<div class="bcBox"><div class="bcHead"><span class="deRec">● ' + head + '</span></div>' +
      '<svg class="bcGraph" viewBox="0 0 ' + W + ' ' + Hh + '" preserveAspectRatio="none"><rect x="0" y="0" width="' + W + '" height="' + Hh + '" fill="#111317"/><line x1="0" x2="' + W + '" y1="' + y(18) + '" y2="' + y(18) + '" stroke="#22c55e" stroke-dasharray="4 4" stroke-width="1"/><path d="' + path + '" fill="none" stroke="#f5b800" stroke-width="2.5"/>' +
      st.log.map((l, i) => '<circle cx="' + x(i) + '" cy="' + y(l.T) + '" r="4" fill="' + (l.d == null ? '#94a3b8' : l.d <= -6 ? '#c9d2dc' : l.d >= 4 ? '#ff3b4e' : '#bfa9ae') + '"/>').join('') + '</svg>' +
      '<ol class="bcList">' + st.log.map((l, i) => { if (!l.a) return '<li><time>' + ts(0) + '</time><div><b>Arrival</b><q>' + esc(l.line) + '</q></div></li>';
        const good = l.d <= -6, bad = l.d >= 4, note = l.a === 'key' ? NOTE.key[0] : (NOTE[l.a] || ['', ''])[good ? 0 : bad ? 1 : 0] || (bad ? 'That one cost you.' : 'Neutral. It didn\'t hurt, it didn\'t help much.');
        return '<li class="' + (good ? 'g' : bad ? 'b' : '') + '"><time>' + ts(l.t) + '</time><div><b>' + esc(l.a === 'wait' ? '(You hesitated)' : l.a === 'key' ? st.p.key[0] : ACT[l.a]) + ' <em>' + (l.d > 0 ? '+' : '') + l.d + '</em></b><q>' + esc(l.line) + '</q><p class="bcNote"><i>Sgt. Castillo:</i> ' + esc(note) + '</p></div></li>'; }).join('') + '</ol>' +
      '<div class="qAct"><button type="button" id="mClose">Close the footage</button></div></div>');
    document.getElementById('mClose').onclick = fin;
  }
  const isOpen = () => !!E;
  // repetition is spaced out (owner's call, 2026-12-27: "I keep getting this same scenario"): each encounter keeps when you
  // last had it and how often (S.deSeen, saved across shifts). One you've had n times can't come back for 2 + 2n shifts,
  // and of the ones allowed, the one you haven't had at all comes first, then the one you had longest ago. None allowed
  // means no talk-down this call (the ordinary call plays instead), never a repeat too soon.
  const gapOf = (n) => 2 + 2 * n; /* the pick (takes, clock, the same person again) lives in deescvar.js, loaded at install */
  const fits = (id, v, h) => !SX || !SX.fits || SX.fits(id, v, h), backOf = (p, o) => SX && SX.backOf ? SX.backOf(S, p, o) : null;
  const pickEnc = (sh, hr) => SX && SX.pickEnc ? SX.pickEnc(S, ENCOUNTERS, sh, hr != null ? hr : H.hr ? Math.floor(H.hr()) : null, gapOf) : null;
  return { say: (a, id, p) => sayFor(a, id, p), pick: (sh, hr) => pickEnc(sh, hr), gapOf, fits, back: (p, o) => backOf(p, o), choose: (a) => choose(a), end: (h) => end(h), pillars: (st) => pillars(st), judo: (st) => judo(st), start, isOpen, ENCOUNTERS, get state() { return E; }, eff: (a, st) => eff(a, st), tellNow: () => { if (E) { E.tell = fitP(TELLS[0], E.p); E.tellAt = E.turn; render('...', 0); } } };
}

// Indoor calls (owner's call, 2026-12-26: "Inside as well as outside"; mech-q). Lazy: loaded by city23.js.
// A welfare check at a home, a disturbance in an apartment or motel room, a shoplift in the back of a store and an
// after-hours office alarm play inside the building instead of at the curb. At the door you choose how you come in
// (knock and announce, the emergency-aid exception, consent, waiting for cover: the lawful ways, and one that isn't).
// Then the rooms are yours: the people who live or work there stand where the call put them (the resident by the bed,
// the other party down the hall, the teen in the back aisle), and the room holds what happened. Walk up to the
// nightstand, the stove, the register or the file cabinet and you notice it (4 RP each); the one that matters most
// opens a better way through the talk ("Your insulin's still in the fridge, unopened"). Tap a person and the call plays
// as one scene on the shared conversation state (callplay.js, talkstate.js), written for close quarters.
// Payoffs: the debrief's Inside row (how you came in, how many rooms you checked), the case board (what you saw, and a
// lead where there is one), block trust, and the city remembers: the next time you walk into that building, the
// person you helped (or didn't) says so, once. Walking in unannounced on a disturbance with no emergency is an
// unlawful entry: it goes in your conduct file (conduct.js 'entry').
// Loop: take a call -> choose how to handle it -> the city remembers. Reads the call, the interiors (interiors.js
// plans), the partner; feeds the scene (callplay.js SCENES), the debrief, the case board, block trust, conduct and the
// weave's call event (city23.js counts a fix that lasted). Loads city25.js (pulls toward everything). Cheap: one 300 ms check only while an indoor call is live
// or right after you walk into a building; nothing per frame.
import { MB } from './mechb.js';

const pc = () => (typeof window !== 'undefined' && window.__pc) || {};
const shNow = () => (pc().MEM ? pc().MEM.shiftNo : 0);
const rnd = (a) => a[(Math.random() * a.length) | 0];
let H = null, CUR = null, TK = null;
const X = () => (H.S.c24 = H.S.c24 || { rooms: {}, n: 0 });
const say = (t) => { try { pc().toast(t); } catch (e) {} };
const radio = (w, t) => { try { pc().radio(w, t); } catch (e) {} };
const ping = (x, y, c) => { try { pc().PINGS.push({ x, y, t: performance.now(), c: c || '#f5c542' }); } catch (e) {} };

// ------------------------------------------------------------------ the four kinds of indoor call
// re: the call titles; plans: the interiors (interiors.js PLANS keys) it can play in; truths: what happened, by plan
const FAM = {
  welf: { re: /welfare|well-being|hasn.t answered|mail piled|older resident/i, plans: ['houses', 'apartments', 'motel'], truths: ['fall', 'meds', 'fine'] },
  home: { re: /disturb|domestic|argument|raised voices|yelling|noise complaint/i, plans: ['houses', 'apartments', 'motel'], truths: ['verbal', 'hurt', 'noise'] },
  shop: { re: /shoplift|retail theft|stole from|stolen from the store/i, plans: ['store', 'gas', 'pawn', 'truckstop'], truths: ['kid', 'back', 'left'], left: ['back', 'left'] /* "suspect left" */ },
  alarm: { re: /\balarm\b/i, not: /fire alarm|car alarm|smoke/i, plans: ['office', 'bank'], truths: ['cleaner', 'staff', 'burglar'] } };
export const famOf = (c) => { if (!c || !c.title) return null; for (const k in FAM) { const f = FAM[k]; if (f.re.test(c.title) && !(f.not && f.not.test(c.title))) return k; } return null; };
// who stands where: glyphs from interiors.js (B bed, n nightstand, u/e seats, V tv, g stove, w sink, F fridge or cooler,
// t/T tables, q/c counters, s shelves, k computer desk, d desk, H file cabinet, U a unit door, M mailboxes, Z stairs)
const AT = {
  welf: { res: { fall: 'Bn', meds: 'ueV', fine: 'Veu' } },
  home: { a: null /* lets you in: near the door */, b: { any: 'BnU' } },
  shop: { clerk: { any: 'qc' }, subj: { kid: 'Fs', back: 'qc' } },
  alarm: { key: null, subj: { cleaner: 'dHh', staff: 'kd' } } };
// what the rooms hold, by truth: [glyphs, what you notice, key]; the key clue opens a better way through the talk.
// Apartments draw the lobby and the hall, not the unit, so their clues are the hall's (APT).
const CL = {
  welf: { fall: [['n', 'A cordless phone on the nightstand. From the floor, it might as well be across town.', 1], ['gwq', 'A kettle on the stove, cold. A dry tea bag in a cup beside it, from last night.'], ['V', 'The television has been on all night: the late news, then the morning show.']],
    meds: [['F', 'Insulin pens in the fridge door. Three of them, still sealed.', 1], ['nB', 'A glucose meter on the nightstand. The last reading is from two days ago.'], ['gwq', 'A sleeve of crackers on the counter, half gone. Nothing else has been cooked.']],
    fine: [['nB', 'Two hearing aids in their case on the nightstand. Both of them.', 1], ['V', 'A ballgame on, loud enough to hear from the porch.'], ['gwFq', 'Dinner dishes washed and drying in the rack. Someone is eating fine.']] },
  home: { verbal: [['tTq', 'Bills on the table. On top, a final notice from the electric company, in red.', 1], ['Veu', 'The TV remote on the floor, its batteries across the rug. Thrown, not dropped.'], ['Bn', 'The bed is still made. Nobody has tried to sleep tonight.']],
    hurt: [['gwFq', 'A phone face down on the kitchen floor, its screen cracked, like it was knocked out of a hand.', 1], ['nB', 'A lamp on its side by the bed, the shade crushed flat.'], ['tTeu', 'Car keys and a packed bag by the couch. Someone was trying to leave.']],
    noise: [['Veu', 'A game console paused, the volume bar at 60, two controllers on the couch.', 1], ['tTgwq', 'Pizza boxes and four cups. A party, not a fight.'], ['Bn', 'A phone on the bed, lit up with texts from the neighbor: "PLEASE."']] },
  shop: { kid: [['s', 'An empty gap on the baby aisle where the formula goes. Two cans gone.', 1], ['qc', 'The clerk\'s note by the register: gray hoodie, back aisle, ten minutes.'], ['F', 'A cooler door fogged from somebody standing at it a long time, not choosing.']],
    back: [['qc', 'A receipt on the counter for everything in his basket except one pack of batteries.', 1], ['s', 'A shopping basket left in the aisle, half full, like he meant to come back.'], ['NFy', 'The batteries hang on a hook by the door, right where you\'d grab them on the way out.']],
    left: [['F', 'A fresh handprint on the cooler glass, at a tall man\'s height.', 1], ['qc', 'A little screen behind the register shows the camera feed. The clerk can rewind it.'], ['s', 'A torn security tag dropped behind the chips.']] },
  alarm: { cleaner: [['kd', 'A cleaning cart parked between the desks, a radio on it playing low.', 1], ['Hh', 'Wastebaskets emptied in the back office, new liners in.'], ['OY=', 'A lunch bag by the water cooler with a first name on it in marker.']],
    staff: [['k', 'One monitor awake: logged in at 2:14 a.m., an employee\'s name in the corner.', 1], ['dhH', 'A laptop bag on a chair, unzipped and empty.'], ['=OY', 'An employee badge on a lanyard, dropped by the waiting chairs.']],
    burglar: [['Hd', 'A file cabinet drawer pried open, its lock bent. The petty cash box is empty.', 1], ['k', 'A monitor knocked over on a desk, still on.'], ['P', 'A plant knocked over by the side window, soil across the carpet.']] } };
const APT = {
  welf: { fall: [['U', 'The unit door, chain off. Through it, a phone on the hall table, out of reach from the floor.', 1], ['M', 'The unit\'s mailbox, stuffed: four days of mail.'], ['Z=', 'On the landing, a grocery bag left days ago. The milk has turned.']],
    meds: [['U', 'Through the unit door: a pharmacy bag on the counter, stapled shut, a week old.', 1], ['M', 'The unit\'s mailbox, stuffed: four days of mail.'], ['Z=', 'On the landing, a grocery bag left days ago. The milk has turned.']],
    fine: [['U', 'Through the unit door: a ballgame on loud, and a hearing aid case open on the hall table.', 1], ['M', 'The unit\'s mailbox, emptied this morning.'], ['Z=', 'On the landing, a neighbor\'s note: "Your TV, again. Love, 3B."']] },
  home: { verbal: [['M', 'In their mailbox: a final notice from the electric company, in red.', 1], ['U', 'Their door is open a crack. Inside, a lamp on and bills spread on the floor.'], ['Z=', 'A neighbor on the stairs, headphones on, waiting it out.']],
    hurt: [['Z=', 'A phone on the stairs, its screen cracked, like it was knocked out of a hand.', 1], ['U', 'A dent in the unit door at shoulder height.'], ['M', 'A packed bag tucked behind the mailboxes. Someone planned to leave.']],
    noise: [['U', 'Through the open door: a game console paused, the volume bar at 60.', 1], ['M', 'A note in the manager\'s box from 4B: "Third time this week."'], ['Z=', 'Pizza boxes stacked on the bench by the stairs.']] } };
const NAMES = {
  welf: { res: [['Mrs. Harriet Lyle', 'f'], ['Mr. Elmore Banks', 'm'], ['Mrs. Ines Duarte', 'f'], ['Mr. Walt Hennig', 'm']], kin: [['Carol', 'f'], ['Denise', 'f'], ['Marisa', 'f']] },
  home: { a: [['Tasha Greene', 'f'], ['Luis Ortega', 'm'], ['Bree Callahan', 'f'], ['Dante Price', 'm']], b: [['Marcus Greene', 'm'], ['Renee Ortega', 'f'], ['Cody Callahan', 'm'], ['Nia Price', 'f']] },
  shop: { clerk: [['Priya Nand', 'f'], ['Hector Ruiz', 'm'], ['June Albright', 'f']], subj: [['Jaden Moss', 'm'], ['Mr. Arthur Pell', 'm'], ['Kayla Dunn', 'f']] },
  alarm: { key: [['Ms. Dana Whitlock', 'f'], ['Mr. Glen Okafor', 'm']], subj: [['Rosa Solis', 'f'], ['Terrence Haynes', 'm'], ['Amy Liang', 'f']] } };
const ROLE = { welf: { res: ['Resident', '👵'], kin: ['Daughter, on the phone', '📱'] }, home: { a: ['Resident', '🙎'], b: ['Resident', '🙍'] }, shop: { clerk: ['Clerk', '🧑'], subj: ['Customer', '🧢'] }, alarm: { key: ['Keyholder', '🔑'], subj: ['Employee', '🧹'] } };
const SHIRT = ['#9a3412', '#1d4ed8', '#047857', '#6d28d9', '#b45309', '#334155', '#be123c', '#0f766e'], SKIN = ['#f1c9a5', '#e0b48f', '#c68e63', '#a26a42', '#7a4b2a', '#5a3620'];

// ------------------------------------------------------------------ at the door: how you come in
const ENTRY = {
  welf: { door: { houses: (w) => w + '. Mail in the box, three days of it. A television is on inside, loud, and nobody comes to the door.', apartments: (w) => w + '. The manager meets you at the stairs with a ring of keys. Nobody answers the knock.', motel: (w) => w + ', a room at the end. The night clerk says the guest hasn\'t come out since Tuesday.' }, q: 'Nobody answers.',
    o: [{ t: 'Knock hard, announce "Police!", and go in to check on them', s: 10, law: 1, r: 'You call it out twice. Nothing. A worried family, no answer, a TV on: that is what the emergency-aid exception is for. You go in.' },
      { t: 'Radio for a supervisor\'s okay before you go in at all', s: 6, law: 1, r: 'Castillo comes back fast: "A worried family and no answer is your okay. Go." Two minutes gone.', who: 'castillo' },
      { t: 'Put a shoulder to the door without saying who you are', s: 3, law: 1, r: 'The door gives. Inside, someone hears a stranger break in. Announcing first is how nobody mistakes you for a burglar.' }] },
  home: { door: { any: (w) => 'Raised voices behind the door at ' + w + '. A thud, then quiet, then the voices again.' }, q: 'Two voices behind the door.',
    o: [{ t: 'Listen at the door a moment, then knock and announce', s: 10, law: 1, r: 'You listen: two voices, nobody calling for help. You knock and call it out. The door opens, and you\'re asked in.' },
      { t: 'Knock right away and announce yourself as police', s: 7, law: 1, r: 'You knock and call it out. The voices stop. The door opens a crack, then wider, and you\'re asked in.' },
      { t: 'Try the handle and walk in without announcing', s: 1, law: 0, r: 'The door is unlocked. You walk in on two startled people. "You can\'t just walk into my home!" Nobody asked you in, and nothing you heard was an emergency.' }] },
  shop: { door: { any: (w) => w + '. The clerk waves you in from behind the register.' }, q: 'The clerk is waving you over.',
    o: [{ t: 'Go to the clerk first and hear what they saw', s: 10, law: 1, r: 'You start with the person who called. A store open to the public: you\'re welcome anywhere a customer is.' },
      { t: 'Head straight for the back aisle to find them', s: 6, law: 1, r: 'You go looking before you know who you\'re looking for. The clerk follows, talking fast.' },
      { t: 'Block the front door and tell everyone to freeze', s: 2, law: 1, r: 'Two customers drop what they\'re holding. One of them was buying milk. A shoplift is not a holdup.' }] },
  alarm: { door: { any: (w) => w + ', after hours. The alarm strobe flashes behind the glass. The keyholder meets you at the door with the key.' }, q: 'A dark building, an alarm, a key.',
    o: [{ t: 'Wait for your cover unit, then clear it room by room', s: 10, law: 1, r: 'Two minutes. Your cover pulls in. You go in together, announcing, one room at a time.' },
      { t: 'Go in announcing; the keyholder waits outside', s: 7, law: 1, r: 'You go in alone, calling it out. Legal, and the keyholder is safe, but one officer can\'t watch two doors.' },
      { t: 'Send the keyholder in first to turn off the panel', s: 2, law: 1, r: 'The keyholder walks into a building nobody has checked. You never send a civilian in first. You go in after them, fast.' }] } };

// ------------------------------------------------------------------ the scenes (callplay.js kit; one per kind)
const has = (c, k) => !!(c && c.inRoom && c.inRoom.found && c.inRoom.found[k]);
const keyFound = (c) => !!(c && c.inRoom && Object.keys(c.inRoom.found || {}).some((k) => c.inRoom.found[k] === 2));
const clueOpt = (c, o) => (keyFound(c) ? [Object.assign({ key: 'clue', good: 1, trust: 1, fx: () => { H.stat('inClue'); c.inRoom.used = 1; } }, o)] : []);
const thinkSaw = (K, t) => { if (keyFound(K.c)) K.lines.push(['@think', 'I saw it on the way through: ' + t]); };
const firstLine = (K, fam) => { const R = K.c.inRoom || {}, n = Object.keys(R.found || {}).length, tot = R.tot || 0; K.lines.push(['narr', n >= tot && tot ? 'You\'ve been through every room before you say a word. Close quarters: you keep the way out behind you.' : n ? 'You\'ve looked through ' + n + ' of the rooms. You keep the way out behind you.' : fam === 'shop' ? 'You go straight to the people. Aisles on both sides, the door behind you.' : 'You go straight to the people, the rooms around you unchecked.']); };
function sWelf() { return { id: 'in_welf', inRoom: 1, match: { test: (t) => !!CUR && CUR.fam === 'welf' && CUR.c.title === t }, topic: /\b(welfare|medical|EMS|emergency|elder|exigent)\b/i,
  who: { res: { role: 'Resident', icon: '👵', names: NAMES.welf.res }, kin: { role: 'Daughter, on the phone', icon: '📱', names: NAMES.welf.kin } },
  truths: [{ id: 'fall', what: 'the resident fell last night and couldn\'t reach the phone' }, { id: 'meds', what: 'the resident has missed insulin for days and is confused' }, { id: 'fine', what: 'the resident is fine: hearing aids out, the game on loud' }],
  run(K) { const { c, T, P } = K, rs = P.res, kn = P.kin; firstLine(K, 'welf');
    K.narr([T.id === 'fall' ? 'A voice from the bedroom: "In here. I can\'t get up." {C} is on the floor by the bed, in yesterday\'s clothes.' : T.id === 'meds' ? '{C} is on the couch in a robe, blinking at you like you woke {C.him}. The house smells of nothing cooked.' : '{C} is in the den with the ballgame on loud, and jumps when you step into view.']);
    K.say(rs, { any: [T.id === 'fall' ? 'Oh, thank God. I\'ve been down here since last night.' : T.id === 'meds' ? 'Who let you in? Is it Tuesday?' : 'Good Lord! You scared me half to death. Who are you?'] }, { topic: 'door' });
    thinkSaw(K, T.id === 'fall' ? 'the phone on the nightstand, out of reach from the floor.' : T.id === 'meds' ? 'the insulin in the fridge, still sealed.' : 'the hearing aids, both of them, on the nightstand.');
    K.choice(T.id === 'fall' ? '{C} on the floor by the bed.' : T.id === 'meds' ? '{C}, slow and foggy.' : '{C}, startled, the game still loud.', (T.id === 'fall' ? [
      { key: 'ems', tone: 'w', t: '"Don\'t try to move. I\'m getting the paramedics for you."', good: 1, reply: [[rs, 'All right. My hip. It\'s my hip.']] },
      { key: 'ask', tone: 'c', t: '"Can you tell me what happened? Take your time."', trust: 1, reply: [[rs, 'I got up in the night and the rug went. That\'s all.']] },
      { key: 'lift', tone: 's', t: '"Let me help you up into the chair first."', bad: 1, reply: [['narr', 'You get {C.him} halfway up and {C.he} cries out. You ease {C.him} back down.']] }]
      : T.id === 'meds' ? [
      { key: 'ems', tone: 'w', t: '"You seem tired. I\'d like the paramedics to check you."', good: 1, reply: [[rs, 'Paramedics? For being tired? ...Maybe. I am very tired.']] },
      { key: 'eat', tone: 'c', t: '"Have you eaten today? Let me get you some water."', trust: 1, reply: [[rs, 'Crackers. I think. Yesterday?']] },
      { key: 'go', tone: 's', t: '"Sorry to wake you. Your family just wanted a call."', bad: 1, reply: [[rs, 'Tell them I\'m fine.', { expr: 'calm' }]] }]
      : [
      { key: 'call', tone: 'w', t: '"Sorry to startle you. Your daughter\'s been calling. Can we call her?"', good: 1, reply: [[rs, 'Calling? I didn\'t hear a thing. Oh, she\'ll be beside herself.']] },
      { key: 'ok', tone: 'c', t: '"Are you all right? Nobody could get through to you."', trust: 1, reply: [[rs, 'I\'m right as rain. Get through how?']] },
      { key: 'scold', tone: 's', t: '"You need to answer your phone. You worried a lot of people."', bad: 1, reply: [[rs, 'Well. Excuse me for living.', { expr: 'angry' }]] }]).concat(clueOpt(c, T.id === 'fall' ? { t: '"Your phone was on the nightstand. You couldn\'t reach it from the floor?"', reply: [[rs, 'No. I could see it all night. All night.']] }
      : T.id === 'meds' ? { t: '"Your insulin\'s still in the fridge, sealed. When did you last take it?"', reply: [[rs, 'Sunday? Saturday. I ran out of the old ones and the new ones scare me.']] }
      : { t: '"Your hearing aids are on the nightstand. Want them before we call?"', reply: [[rs, 'Oh, for heaven\'s sake. That\'s why it\'s so quiet. Yes, please.']] })), 'door');
    K.narr([T.id === 'fall' ? 'One leg is turned out at an angle that legs don\'t go.' : T.id === 'meds' ? '{C}\'s hands are shaking, and {C.he} keeps losing the end of a sentence.' : 'The phone is in the kitchen, ringer off. Eleven missed calls.']);
    K.climax({ alt: { prompt: T.id === 'fall' ? 'The hip, and how long {C.he} has been down.' : T.id === 'meds' ? 'The shaking hands.' : 'Eleven missed calls.', opts: T.id === 'fall'
      ? [{ key: 'stay', t: '"The paramedics are two minutes out. I\'ll stay right here with you."', good: 1, reply: [[rs, 'Would you hold my hand? Just till they come.']] }, { key: 'up', t: '"If nothing\'s broken, let\'s just get you up and settled in bed."', bad: 1, reply: [['narr', 'You try. {C.He} goes white. You stop and call it in after all.']] }]
      : T.id === 'meds' ? [{ key: 'ems', t: '"EMS is coming to check your sugar. I\'ll call your daughter now."', good: 1, reply: [[rs, 'My sugar. Yes. She always asks about my sugar.']] }, { key: 'rest', t: '"Get some rest, and take your medicine in the morning, okay?"', bad: 1, reply: [['narr', 'You leave {C.him} on the couch. The morning is a long way off.']] }]
      : [{ key: 'call', t: '"Let\'s call your daughter together, right now, on speaker."', good: 1, reply: [[kn, '(on speaker) {C.mom}? Oh, thank God. Your hearing aids again?', { expr: 'hurt' }]] }, { key: 'tell', t: '"Okay. I\'ll let your family know you\'re fine."', bad: 1, reply: [['narr', 'You go. The phone stays on silent in the kitchen.']] }] } });
    K.reveal({ fall: [['narr', 'The paramedics find a cracked hip. "Good thing nobody lifted {C.him}," one says.']], meds: [['narr', 'The paramedic checks {C.his} sugar and goes quiet, then starts a line. "Another few hours," she says, and doesn\'t finish.']], fine: [['@think', 'Not every welfare check is about health. Some are about a ringer switched off.']] });
    K.close(T.id === 'fine' ? kn : rs, { fall: { good: ['You stayed. Nobody stays. Thank you, officer.', 'I\'ll get one of those buttons for my neck. I promise.'], bad: ['I told you it hurt.', 'Just go. They\'re here now.'] }, meds: { good: ['I feel like myself again. Thank you for noticing.', 'You\'re a good one. I\'ll take the new pens. I will.'], bad: ['I\'m tired. Let me be.', 'Close the door on your way out.'] }, fine: { good: ['Thank you. I\'ll come over Sunday. I\'ll make {C.him} wear them.', 'I was so scared. Thank you for doing it like that.'], bad: ['So {C.he}\'s fine, and I find out from a stranger.', 'Okay. Thanks, I guess.'] } }); } }; }
function sHome() { return { id: 'in_home', inRoom: 1, match: { test: (t) => !!CUR && CUR.fam === 'home' && CUR.c.title === t }, topic: /\b(domestic|battery|741|injunction|disturb|breach of the peace|probable cause|primary aggressor)\b/i,
  who: { a: { role: 'Resident', icon: '🙎', names: NAMES.home.a }, b: { role: 'Resident', icon: '🙍', names: NAMES.home.b } },
  truths: [{ id: 'verbal', what: 'an argument about money, loud but no crime' }, { id: 'hurt', what: 'one partner grabbed the other hard enough to leave marks: domestic battery' }, { id: 'noise', what: 'a game night that got loud; nobody was fighting' }],
  run(K) { const { c, T, P } = K, a = P.a, b = P.b; firstLine(K, 'home');
    K.narr([T.id === 'verbal' ? '{C} lets you into the living room. {O} is down the hall in the other room, arms folded.' : T.id === 'hurt' ? '{C} lets you in, holding one wrist against {C.his} chest. {O} stays in the other room, out of sight.' : '{C} lets you in, a game controller still in hand. Somewhere in the back, {O} is laughing.']);
    if (c.inRoom && c.inRoom.first === 'b') K.lines.push(['narr', 'You start with {O}, in the other room, where {C} can\'t hear.'.replace('{O}', b.first).replace('{C}', a.first)]);
    K.say(a, { any: [T.id === 'verbal' ? 'We\'re just talking. Loudly. It\'s fine.' : T.id === 'hurt' ? 'It\'s nothing. We had words. You can go.' : 'Is this about the noise? I\'m so sorry. We got carried away.'] }, { topic: 'door' });
    thinkSaw(K, T.id === 'verbal' ? 'a final notice, in red, on top of the bills.' : T.id === 'hurt' ? 'a phone with a cracked screen, face down on the floor.' : 'the game paused at volume 60.');
    K.choice('Two people, two rooms.', [
      { key: 'sep', tone: 'w', t: '"Let\'s talk here, just us. {O} can wait in the other room."', good: 1, reply: [[a, T.id === 'noise' ? 'Sure. {O}, give us a minute!' : 'Fine. But {O} started it.']] },
      { key: 'both', tone: 'c', t: '"Can you both come in here so I hear it all at once?"', bad: T.id !== 'noise' ? 1 : 0, trust: T.id === 'noise' ? 1 : 0, reply: T.id === 'noise' ? [[b, 'Officer! Want a slice? Kidding. Sorry. We\'ll keep it down.']] : [['narr', '{O} comes in, and the two of them start right back up, louder, over you.']] },
      { key: 'done', tone: 's', t: '"Sounds like you two worked it out. Keep it down, okay?"', bad: 1, reply: [['narr', '{C} looks at the floor. Nobody says anything.']] }].concat(clueOpt(c, T.id === 'verbal' ? { t: '"I saw the final notice on the table. Is tonight about money?"', reply: [[a, 'Forty days behind on the electric. {O} found out tonight. From the notice.']] }
      : T.id === 'hurt' ? { t: '"Your phone is on the floor, screen cracked. Were you calling someone?"', reply: [[a, 'My sister. {O} took it out of my hand. That\'s when it hit the floor.', { expr: 'hurt' }]] }
      : { t: '"Your game\'s paused at sixty. Can we bring it down for the neighbors?"', reply: [[a, 'Sixty? Oh no. Twenty. Tell 4B we\'re sorry. Really.']] })), 'sep');
    K.narr([T.id === 'verbal' ? 'It comes out: the electric bill, forty days late, and a pay cut neither one told the other about.' : T.id === 'hurt' ? 'When {C} lowers the arm, there are red marks around the wrist, the shape of fingers.' : 'A game night: four cups, two controllers, nobody hurt. The thud was the coffee table going over.']);
    K.climax({ before: T.id === 'hurt' ? [['@think', 'Marks I can see, and how {C.he} says they got there.']] : [], alt: { prompt: T.id === 'hurt' ? 'The marks on {C.his} wrist.' : T.id === 'verbal' ? 'No marks, no crime. A bad night.' : 'Two sorry gamers.', opts: T.id === 'hurt'
      ? [{ key: 'arrest', t: '"You have marks I can see. {O} is going to jail tonight."', good: 1, reply: [[a, 'Tonight? ...Okay. Okay.', { expr: 'hurt' }]] }, { key: 'ask', t: '"Do you want to press charges? It\'s really up to you."', bad: 1, reply: [[a, 'No. No, I don\'t want that.'], ['@think', 'In Florida it isn\'t the victim\'s call. Probable cause is mine.']] }, { key: 'night', t: '"Let\'s have {O} sleep somewhere else and call it a night."', bad: 1, reply: [['narr', '{O} takes the car keys. {C} watches the door after it closes.']] }]
      : T.id === 'verbal' ? [{ key: 'help', t: '"No crime here tonight. Here\'s the county\'s number for bill help."', good: 1, reply: [[a, 'There\'s help for that? ...Thank you.']] }, { key: 'warn', t: '"Next time we\'re called out, somebody leaves in my car."', bad: 1, reply: [[a, 'Is that a threat? Over a bill?', { expr: 'angry' }]] }]
      : [{ key: 'down', t: '"Turn it down, and I\'ll tell the neighbor it\'s handled."', good: 1, reply: [[a, 'Twenty. Promise. And we\'ll bring 4B a pizza.']] }, { key: 'cite', t: '"I\'m writing you both up for disturbing the peace."', bad: 1, reply: [[a, 'For a video game? Seriously?', { expr: 'angry' }]] }] } });
    K.reveal({ hurt: [['narr', 'You tell {O} the charge in the other room: domestic battery. {O} says nothing all the way to the car.'], ['narr', 'You hand {C} the victim\'s rights card the statute says you have to, with the shelter\'s number on it.']], verbal: [['@think', 'Not a crime. Still a bad night. The number may help more than I did.']], noise: [['@think', 'Sometimes the thud is just a coffee table.']] });
    K.close(a, { verbal: { good: ['Thank you for not making it worse.', 'We\'ll call that number tomorrow. Together.'], bad: ['Great. Now the neighbors think we\'re criminals.', 'Just go.'] }, hurt: { good: ['Thank you for seeing it. I didn\'t think anyone would.', 'I\'ll call my sister. From your phone, if that\'s okay.'], bad: ['It\'s fine. It\'s always fine.', 'You can go now.'] }, noise: { good: ['Sorry again, officer. Twenty, I swear.', 'You were cool about it. Thanks.'], bad: ['Whatever. Write it up.', 'Unbelievable.'] } }); } }; }
function sShop() { return { id: 'in_shop', inRoom: 1, match: { test: (t) => !!CUR && CUR.fam === 'shop' && CUR.c.title === t }, topic: /\b(theft|retail|shoplift|civil citation|juvenile|812)\b/i,
  who: { clerk: { role: 'Clerk', icon: '🧑', names: NAMES.shop.clerk }, subj: { role: 'Customer', icon: '🧢', names: NAMES.shop.subj } },
  truths: [{ id: 'kid', what: 'a teenager took two cans of baby formula for a sister at home' }, { id: 'back', what: 'an older man walked out with batteries he forgot to pay for, then came back' }, { id: 'left', what: 'a repeat shoplifter was gone before you got there' }],
  run(K) { const { c, T, P } = K, cl = P.clerk, sj = P.subj; firstLine(K, 'shop');
    K.narr([T.id === 'kid' ? '{C} points you to the back aisle without a word. Down at the end, by the coolers, {O} is trying very hard to look at milk.' : T.id === 'back' ? '{C} is at the register. Beside the counter, {O} holds a pack of batteries like a confession.' : '{C} is at the register with the camera feed up on a little screen. Nobody else is in the store.']);
    K.say(cl, { any: [T.id === 'kid' ? 'Ten minutes back there. Two cans of formula went in that hoodie.' : T.id === 'back' ? 'He walked out with these. Then he walked back in. I don\'t know what to do with that.' : 'Gone. Out the door and left on the avenue. Fourth time this month, same guy.'] }, { topic: 'door' });
    thinkSaw(K, T.id === 'kid' ? 'two cans gone from the baby aisle.' : T.id === 'back' ? 'a receipt with everything on it but the batteries.' : 'a fresh handprint on the cooler glass.');
    K.choice(T.id === 'left' ? 'The clerk and an empty store.' : 'The clerk, and the customer.', (T.id === 'kid' ? [
      { key: 'talk', tone: 'w', t: '"Let me talk to him. Can you give us a minute?"', good: 1, reply: [[sj, '(quietly) I was going to pay. I was. I just don\'t have it.']] },
      { key: 'saw', tone: 'c', t: '"Did you see him put them in the hoodie yourself?"', trust: 1, reply: [[cl, 'On the camera. Both cans. Clear as day.']] },
      { key: 'yell', tone: 's', t: '"Hey! Hands where I can see them, right now!"', bad: 1, reply: [[sj, '(flinching) Okay! Okay! Don\'t!', { expr: 'worried' }]] }]
      : T.id === 'back' ? [
      { key: 'start', tone: 'w', t: '"Sir, can you tell me what happened, from the start?"', good: 1, reply: [[sj, 'I got to the car and saw them in my hand. I came right back. I\'m seventy-three. I forget things.']] },
      { key: 'paid', tone: 'c', t: '"Did he pay for anything else while he was here?"', trust: 1, reply: [[cl, 'The rest of the basket. Forty-one dollars. Just not these.']] },
      { key: 'cuff', tone: 's', t: '"You\'re under arrest for retail theft. Turn around."', bad: 1, reply: [[sj, 'Arrest? I came back!', { expr: 'worried' }]] }]
      : [
      { key: 'clip', tone: 'w', t: '"Can you play me the clip from when he walked in?"', good: 1, reply: [[cl, 'Here. Tall, gray beanie. Watch him favor the left leg.']] },
      { key: 'way', tone: 'c', t: '"Which way did he go, and how long ago was it?"', trust: 1, reply: [[cl, 'Left, toward the bus stop. Ten minutes, maybe twelve.']] },
      { key: 'none', tone: 's', t: '"Nothing much we can do once he\'s gone, I\'m afraid."', bad: 1, reply: [[cl, 'That\'s what the last officer said. Four times.', { expr: 'angry' }]] }]).concat(clueOpt(c, T.id === 'kid' ? { t: '"Two cans gone from the baby aisle. Is the formula for a little one?"', reply: [[sj, 'My sister. She\'s four months. Mom\'s shift doesn\'t end till midnight.']] }
      : T.id === 'back' ? { t: '"His receipt has everything but the batteries. Did they ring up?"', reply: [[cl, 'No. They were in his hand, not the basket. ...Oh. Oh, he just forgot.']] }
      : { t: '"There\'s a fresh handprint on the cooler. Did he open that door?"', reply: [[cl, 'He grabbed an energy drink first. Nobody\'s touched it since. I wiped it this morning.']] })), 'start');
    K.narr([T.id === 'kid' ? '{O} is fifteen, maybe. The cans are the cheap brand. There\'s nothing else in the hoodie.' : T.id === 'back' ? '{C} looks at the receipt, then at {O}, and lets out a breath.' : 'On the screen: the man, the cooler, a shelf, the door. Eleven seconds.']);
    K.climax({ alt: { prompt: T.id === 'kid' ? 'Two cans of formula, and a kid.' : T.id === 'back' ? 'A man who came back.' : 'Eleven seconds of video.', opts: T.id === 'kid'
      ? [{ key: 'cite', t: '"I\'m writing a civil citation, not an arrest. And I know a pantry."', good: 1, reply: [[sj, 'A citation? Not jail? ...Thank you. I mean it.']] }, { key: 'jail', t: '"You\'re under arrest. Juvenile detention can sort it out."', bad: 1, reply: [['narr', '{O} cries in the back of the car. The formula goes into evidence.']] }]
      : T.id === 'back' ? [{ key: 'ring', t: '"Ring them up, and I\'ll write it down as a mistake."', good: 1, reply: [[cl, 'Done. Two forty-nine. Have a good night, Mr. Pell.']] }, { key: 'take', t: '"He took them out the door. That\'s theft. He\'s coming with me."', bad: 1, reply: [[cl, 'Wait, I don\'t want that. I just wanted it paid for.']] }]
      : [{ key: 'bolo', t: '"I\'ll take a copy of the clip and your statement, and put out his look."', good: 1, reply: [[cl, 'Finally. Somebody writing it down.']] }, { key: 'later', t: '"Next time he comes in, just call us right away, okay?"', bad: 1, reply: [[cl, 'I did call right away. That\'s why you\'re here.', { expr: 'angry' }]] }] } });
    K.reveal({ kid: [['narr', 'The pantry on Oak has formula on Thursdays. You write the address on the back of the citation.']], back: [['narr', '{O} pays with exact change and shakes your hand twice on the way out.']], left: [['narr', 'The clip is clear: tall, gray beanie, a limp on the left. It goes on the case board.']] });
    K.close(T.id === 'left' ? cl : T.id === 'kid' ? sj : cl, { kid: { good: ['Thursdays. Okay. I\'ll be there. Thank you, officer.', 'I won\'t do it again. I won\'t have to.'], bad: ['I just needed it for her.', 'Okay.'] }, back: { good: ['Thank you for not making it a thing. He\'s in here every week.', 'I\'ll put the batteries behind the counter. My fault, really.'], bad: ['That\'s not what I wanted.', 'Okay. If you say so.'] }, left: { good: ['Thank you. I\'ll send the clip to your email tonight.', 'First time anybody took the video. Thank you.'], bad: ['Sure. Next time.', 'Okay.'] } }); } }; }
function sAlarm() { return { id: 'in_alarm', inRoom: 1, match: { test: (t) => !!CUR && CUR.fam === 'alarm' && CUR.c.title === t }, topic: /\b(burglar\w*|alarm|building search|trespass|clear(ing)? (a|the) building|false alarm)\b/i,
  who: { key: { role: 'Keyholder', icon: '🔑', names: NAMES.alarm.key }, subj: { role: 'Employee', icon: '🧹', names: NAMES.alarm.subj } },
  truths: [{ id: 'cleaner', what: 'the night cleaner forgot the new alarm code' }, { id: 'staff', what: 'an employee came back for a laptop after the code changed' }, { id: 'burglar', what: 'someone pried the petty cash cabinet and was gone before you arrived' }],
  run(K) { const { c, T, P } = K, ky = P.key, sj = P.subj; firstLine(K, 'alarm');
    K.narr([T.id === 'cleaner' ? 'Room by room. In the back office, behind the door, {S} has both hands up before you say a word. A radio plays low on a cleaning cart.' : T.id === 'staff' ? 'In the open office a monitor glows. {S} straightens up from a desk with a laptop bag in one hand, and freezes.' : 'Every room is empty. In the back office a file cabinet stands open with its lock bent. {C} swears quietly behind you.']);
    if (T.id !== 'burglar') K.say(sj, { any: [T.id === 'cleaner' ? 'Please, I work here! They changed the code and nobody told me!' : 'I work here! I just needed my laptop. My badge is right here.'] }, { topic: 'door' });
    else K.say(ky, { any: ['That\'s the petty cash. And the spare laptops were in there.'] }, { topic: 'door' });
    thinkSaw(K, T.id === 'cleaner' ? 'a cleaning cart parked between the desks.' : T.id === 'staff' ? 'a monitor logged in at 2:14 a.m.' : 'a drawer pried, not keyed.');
    K.choice(T.id === 'burglar' ? 'An open cabinet, and nobody here.' : 'Someone inside who says they belong.', (T.id === 'burglar' ? [
      { key: 'back', tone: 'w', t: '"Don\'t touch anything. Let\'s back out and call for evidence."', good: 1, reply: [[ky, 'Right. Okay. Backing out.']] },
      { key: 'who', tone: 'c', t: '"What was in the drawer, and who knew it was there?"', trust: 1, reply: [[ky, 'Four hundred in cash. Everybody who works here knew.']] },
      { key: 'look', tone: 's', t: '"Let\'s see what else is missing. Open the other drawers."', bad: 1, reply: [['narr', '{C} pulls three more drawers by the handles. Whatever prints were there are under {C.his} fingers now.']] }]
      : [
      { key: 'hands', tone: 'w', t: '"Police. Keep your hands where I can see them. Who are you?"', good: 1, reply: [[sj, T.id === 'cleaner' ? 'Night cleaning. Four years. The code was 1987 and now it isn\'t.' : 'Sales. Fourth floor. Well, this floor. I left my laptop.']] },
      { key: 'else', tone: 'c', t: '"Is there anyone else in the building with you tonight?"', trust: 1, reply: [[sj, 'No. Just me. Just me and the alarm.']] },
      { key: 'fine', tone: 's', t: '"Relax, you obviously work here. Go on with your night."', bad: 1, reply: [['@think', 'Obviously, based on what? I never checked a thing.']] }]).concat(clueOpt(c, T.id === 'cleaner' ? { t: '"That\'s your cart by the desks? Show me your badge, I\'ll call your supervisor."', reply: [[sj, 'Yes. Here. Rosa, it says. Please call her. She\'ll tell you.']] }
      : T.id === 'staff' ? { t: '"The screen says you logged in at 2:14. Can your manager confirm you?"', reply: [[ky, 'That\'s Terry\'s login. And that\'s Terry. He works here. Terry, really?']] }
      : { t: '"The lock was pried, not keyed. Who has keys to that cabinet?"', reply: [[ky, 'Me and the owner. So whoever this was didn\'t have one. Good. I think that\'s good.']] })), 'start');
    K.narr([T.id === 'burglar' ? 'Soil across the carpet by the side window. That\'s how they came in, and how they left.' : '{C} gets there and takes one look. "Oh, for goodness\' sake. I know {S.him}."']);
    K.climax({ alt: { prompt: T.id === 'burglar' ? 'A scene nobody has touched yet.' : 'An alarm, explained.', opts: T.id === 'burglar'
      ? [{ key: 'print', t: '"Nobody touches it. I\'ll call for prints and write it up now."', good: 1, reply: [[ky, 'Thank you. I\'ll keep everyone out till they come.']] }, { key: 'count', t: '"Count the cash that\'s left and let me know in the morning."', bad: 1, reply: [['narr', '{C} counts it on the desk, over whatever was there.']] }]
      : [{ key: 'log', t: '"Your keyholder confirms you. I\'ll log it as a false alarm."', good: 1, reply: [[ky, 'And I\'ll send out the new code tonight. To everyone this time.']] }, { key: 'take', t: '"You set it off, so you\'re trespassing. You\'re coming with me."', bad: 1, reply: [[ky, 'No, no. {S.He} works here. That\'s not what I want.']] }] } });
    K.reveal({ burglar: [['narr', 'The evidence tech lifts two clean prints off the cabinet\'s steel. They go on the case board.']], cleaner: [['@think', 'A code changed, and nobody told the person who\'s here at night.']], staff: [['@think', 'A laptop at two in the morning. People.']] });
    K.close(ky, { cleaner: { good: ['Thank you for being careful with her. She\'s the best we have.', 'New code tonight, to everyone. Thank you.'], bad: ['That was a lot over a code.', 'Okay. Goodnight.'] }, staff: { good: ['Thanks, officer. He\'ll be hearing from me. Kindly.', 'Sorry for the trouble. Thank you.'], bad: ['That was more than it needed to be.', 'Okay.'] }, burglar: { good: ['Thank you for doing it right. The last break-in nobody even dusted.', 'I\'ll keep the room shut till your tech is done.'], bad: ['So that\'s it?', 'Okay. I\'ll call the insurance.'] } }); } }; }

// ------------------------------------------------------------------ staging the rooms
function propsOf(I, glyphs) { return (I.props || []).filter((q) => q.t === 'furn' && (!q.wall || q.k === 'U') && glyphs.indexOf(q.k) >= 0); } /* a unit door is part of the wall */
function standBy(I, q, used) { const x0 = Math.floor(q.x), y0 = Math.floor(q.y), D = [[0, 1], [1, 0], [-1, 0], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]];
  for (const [dx, dy] of D) { const x = x0 + dx, y = y0 + dy; if (!I.walkable(x, y) || used.has(y * 1000 + x) || !I.walkable(x, y + 1)) continue; if (I.door && Math.hypot(x + .5 - I.door[0], y + .5 - I.door[1]) < 2.5) continue; return [x, y]; } return null; }
function nearDoor(I, used) { const d = I.door || I.spawn; const c = (I.walk || []).filter(([x, y]) => I.walkable(x, y) && I.walkable(x, y + 1) && !used.has(y * 1000 + x)).map(([x, y]) => [x, y, Math.abs(Math.hypot(x + .5 - d[0], y + .5 - d[1]) - 3.2)]).sort((a, b) => a[2] - b[2])[0]; return c ? [c[0], c[1]] : null; }
function farFromDoor(I, used) { const d = I.door || I.spawn; const c = (I.walk || []).filter(([x, y]) => I.walkable(x, y) && I.walkable(x, y + 1) && !used.has(y * 1000 + x)).sort((a, b) => Math.hypot(b[0] - d[0], b[1] - d[1]) - Math.hypot(a[0] - d[0], a[1] - d[1]))[0]; return c || null; }
// which people and clues fit this interior, for this truth; null when it can't be staged
function stage(I, fam, truth, names) {
  const used = new Set(), out = { people: [], clues: [] }, plan = I.key;
  const roles = Object.keys(NAMES[fam]).filter((r) => !(fam === 'welf' && r === 'kin') && !(fam === 'shop' && r === 'subj' && truth === 'left') && !(fam === 'alarm' && r === 'subj' && truth === 'burglar'));
  for (const r of roles) { const at0 = AT[fam][r], gl = at0 ? (at0[truth] || at0.any) : null; let spot = null;
    if (plan === 'apartments' && (fam === 'home' || fam === 'welf') && r !== 'a') { const u = propsOf(I, 'U').sort((p, q) => (p.x * 7 + p.y) % 5 - (q.x * 7 + q.y) % 5); for (const q of u) { spot = standBy(I, q, used); if (spot) break; } }
    if (!spot && gl) for (const q of propsOf(I, gl)) { spot = standBy(I, q, used); if (spot) break; }
    if (!spot) spot = !gl ? nearDoor(I, used) : farFromDoor(I, used); if (!spot) return null; used.add(spot[1] * 1000 + spot[0]);
    const n = names[r], rl = ROLE[fam][r]; out.people.push({ r, x: spot[0] + .5, y: spot[1] + .5, name: n[0], sex: n[1], role: fam === 'alarm' && r === 'subj' && truth === 'cleaner' ? 'Night cleaner' : rl[0], icon: rl[1] }); }
  const list = (plan === 'apartments' && APT[fam] ? APT[fam] : CL[fam])[truth] || [], taken = new Set();
  for (const [gl, t, key] of list) { const q = propsOf(I, gl).find((p) => !taken.has(p)); if (!q) continue; taken.add(q); out.clues.push({ id: 'k' + out.clues.length, x: q.x, y: q.y, t, key: !!key }); }
  if (out.clues.length < 2 || !out.clues.some((k) => k.key)) return null; return out; }

function kitFor(p, i) { const s = (p.name.length * 7 + i * 3) % SHIRT.length; return { shirt: p.role === 'Night cleaner' ? '#64748b' : SHIRT[s], pants: ['#3b4a5c', '#2c3e50', '#5d4037', '#1f2937'][(s + i) % 4], hat: 'none' }; }
function placePeople(I, st) { I.staff = I.staff || []; st.people.forEach((p, i) => { const kit = kitFor(p, i), skin = SKIN[(p.name.charCodeAt(0) + i) % SKIN.length];
  const s = { x: p.x, y: p.y, kit, skin, name: p.name, role: p.role, icon: p.icon, c24: p.r, _look: { kit, skin, sex: p.sex, moving: false, face: -1 }, npc: { id: 'c24_' + p.r, name: p.name.replace(/^(Mrs?\.|Ms\.) /, ''), icon: p.icon } };
  s.act = () => talkTo(p.r); I.staff.push(s); }); /* the people stand where the call put them */
  // block their tiles (interiors.js keys tiles by y * N + x; N is the world's size)
  try { const N = I.g ? Math.round(Math.sqrt(I.g.length)) : 0; if (N) st.people.forEach((p) => I.blocked.add(Math.floor(p.y) * N + Math.floor(p.x))); } catch (e) {} }

// ------------------------------------------------------------------ the call, from the ring to the scene
function lotAt(c) { const P = pc(), W = P.W; if (!W || !W.lots) return null; let best = null, bd = 1.6; for (const l of W.lots) { if (!l.door) continue; const d = Math.hypot(l.door[0] + .5 - c.x, l.door[1] + .5 - c.y); if (d < bd) { bd = d; best = l; } } return best; }
// game.js ringPick, just before the street scene: an indoor call goes inside instead (returns true when it took the call)
export function inCall(c, exitCar) { try { return inCall0(c, exitCar); } catch (e) { console.warn('city24', e); return false; } }
function inCall0(c, exitCar) {
  const P = pc(); if (!H || !c || CUR || c.ops || c.deesc || c.pursuit || c.solo || c.thread || c.inRoom || P.inside || (P.P && P.P.boat)) return false;
  const fam = famOf(c); if (!fam) return false; const l = lotAt(c); if (!l) return false;
  const plan = (l.name && BYN[l.name]) || ENTERK[l.kind]; if (!plan || FAM[fam].plans.indexOf(plan) < 0) return false;
  if (P.shopShut && P.shopShut(l) != null) return false;
  const pool = /\bleft\b|got away|fled/i.test(c.title + ' ' + (c.text || '')) && FAM[fam].left ? FAM[fam].left : FAM[fam].truths, truth = rnd(pool), names = {};
  const used = new Set(); for (const r of Object.keys(NAMES[fam])) { const L = NAMES[fam][r].filter((n) => !used.has(n[0])), n = rnd(L); used.add(n[0]); names[r] = n; }
  if (fam === 'shop' && truth === 'back') names.subj = ['Mr. Arthur Pell', 'm']; if (fam === 'shop' && truth === 'kid') names.subj = rnd([['Jaden Moss', 'm'], ['Eli Ford', 'm']]);
  CUR = { c, fam, truth, names, lot: l, plan, found: {}, staged: null, t0: Date.now(), first: null };
  const roles = {}, icons = {}; for (const r of Object.keys(names)) { roles[r] = ROLE[fam][r][0]; icons[r] = ROLE[fam][r][1]; } if (fam === 'alarm' && truth === 'cleaner') roles.subj = 'Night cleaner';
  c.cpPre = { scene: 'in_' + fam, truth, names, roles, icons, mood: fam === 'home' && truth !== 'noise' ? 'angry' : 'calm' }; c.wplan = null;
  c.inRoom = { fam, truth, found: CUR.found, tot: 0, first: null, plan };
  if (P.P && P.P.inCar && exitCar) exitCar();
  const S = H.S; X().n++; H.stat('inCallN'); H.saveS();
  const ptn = P.VAR && P.VAR.partner ? P.VAR.partner() : null, door = (ENTRY[fam].door[plan] || ENTRY[fam].door.any)(c.where || 'The address');
  const intro = !X().intro ? (X().intro = 1, [[ptn ? ptn.id : 'castillo', ptn ? ({ walsh: '(low) Inside job. Rooms first, then people. You never know what\'s behind a door till you\'ve looked.', park: '(whispering) Inside. Okay. I read about this. Check the rooms, keep the door behind you.', castillo: '(over the radio) Inside call. Clear the rooms before you settle in, and keep your way out behind you.' })[ptn.k] || '(low) Rooms first, then people.' : '(over the radio) Inside call. Clear the rooms before you settle in, and keep your way out behind you.']]) : [];
  const opts = ENTRY[fam].o.map((o) => ({ t: o.t, good: o.s >= 7 ? 1 : 0, reply: [[o.who || 'narr', o.r]], fx: () => { c.inEntry = { s: o.s, law: o.law, t: o.t }; } }));
  radio(S.cs || 'Unit', (S.cs || 'Unit') + ', on scene at ' + (c.where || 'the address') + '. Going inside.'); setTimeout(() => radio('Dispatch', 'Copy, inside.'), 1100);
  P.dialogue([['narr', door]].concat(intro, [['choice', opts.sort(() => Math.random() - .5), ENTRY[fam].q]]), (res) => {
    const o = c.inEntry || { s: 5, law: 1 }; if (!o.law && c.prio > 1) { H.stat('inEntryBad'); try { P.COND.wrong('entry'); } catch (e) {} try { P.blockTrust(-1); } catch (e) {} }
    H.PREM.buzz(o.s >= 7 ? 'ok' : 'tap'); go(); void res; }, { kicker: 'AT THE DOOR' });
  return true; }
const ENTERK = { shop: 'store', pharmacy: 'store', mall: 'store', gas: 'gas', pawn: 'pawn', motel: 'motel', apartments: 'apartments', houses: 'houses', office: 'office', bonds: 'office', defender: 'office', bank: 'bank', truckstop: 'truckstop' }, BYN = {};
function go() { const P = pc(); if (!CUR) return; try { P.enterBuilding(CUR.lot); } catch (e) {} watch(); }
function watch() { if (TK) return; TK = setInterval(tick, 300); }
function tick() { const P = pc(); if (!CUR) { clearInterval(TK); TK = null; return; } const W = P.W, me = P.P;
  try { P.holdCalls(40); } catch (e) {}
  if (P.inside && W && W.inside && (W.name === (CUR.lot.name || W.name)) && P.inside.lot === CUR.lot) {
    if (CUR.staged !== W) { const st = stage(W, CUR.fam, CUR.truth, CUR.names); if (!st) { bail('This one plays at the door.'); return; } CUR.staged = W; CUR.st = st; CUR.c.inRoom.tot = st.clues.length; placePeople(W, st);
      const far = st.people.map((p) => p).sort((a, b) => Math.hypot(b.x - me.x, b.y - me.y) - Math.hypot(a.x - me.x, a.y - me.y))[0]; if (far) ping(far.x, far.y);
      say(CUR.fam === 'welf' ? '🚪 Inside. Check the rooms, then find the resident.' : CUR.fam === 'home' ? '🚪 Inside. Two people, two rooms. Look around before you settle in.' : CUR.fam === 'shop' ? '🚪 The aisles are yours. Look before you talk.' : '🚪 Clear it room by room. Look at what\'s been moved.'); }
    const st = CUR.st; if (!st || CUR.open) return;
    for (const k of st.clues) { if (CUR.found[k.id]) continue; const d = Math.hypot(k.x - me.x, k.y - me.y);
      if (d < 1.6) { CUR.found[k.id] = k.key ? 2 : 1; H.stat('inLook'); say('🔍 ' + k.t); ping(k.x, k.y, '#a855f7'); H.beep(660, .06, 'triangle', .03); H.beep(990, .08, 'triangle', .03, .07); H.PREM.buzz('tap'); H.award(4, k.key ? 'noticed inside: what matters' : 'noticed inside'); H.saveS(); }
      else if (d < 3.4 && !k.near) { k.near = 1; ping(k.x, k.y, 'rgba(168,85,247,.55)'); } } return; }
  // outside again before the scene: the call waits at the door; wander off and another unit takes it
  if (!P.inside && CUR.staged && !CUR.open) { const d = me && CUR.lot.door ? Math.hypot(me.x - CUR.lot.door[0], me.y - CUR.lot.door[1]) : 0; if (d > 22) bail(null, true); } }
function bail(why, walked) { const P = pc(), c = CUR && CUR.c; if (!c) return; CUR = null; c.inRoom = null; c.cpPre = undefined; if (why) say('🚪 ' + why);
  if (walked) { radio('Dispatch', 'Copy, another unit will pick up ' + (c.where || 'that call') + '.'); return; }
  try { P.openCallScene(c); } catch (e) {} }
function talkTo(r) { const P = pc(); if (!CUR || CUR.open || P.paused) return; /* a reveal or a card is up: the tap is for it */ CUR.open = 1; CUR.first = r; const c = CUR.c; c.inRoom.first = r; H.stat('inTalk'); try { P.openCallScene(c); } catch (e) { console.warn('city24 scene', e); } }

// ------------------------------------------------------------------ after the scene: the debrief row, the case board, the memory
function onCall(c, res) { if (!c || !c.inRoom || !CUR || CUR.c !== c) return; const S = H.S, Z = X(), R = c.inRoom, e = c.inEntry || { s: 5, law: 1 }, n = Object.keys(R.found).length, tot = R.tot || 3;
  const good = !!(c.ended ? c.ended.good : res && res.choices && res.choices.some((o) => o && o.good)), sc = Math.round(Math.min(5, e.s / 2) + 5 * n / Math.max(1, tot)), key = (c.did != null ? c.did : (pc().W || {}).did) + ':' + (CUR.lot.name || c.where);
  (c.mbRows = c.mbRows || []).push(['🚪', 'Inside', sc, 10, (e.law ? (e.s >= 10 ? 'Came in the right way' : e.s >= 7 ? 'Came in lawfully' : 'Came in, but not the safest way') : 'Walked in uninvited, with no emergency') + '; checked ' + n + ' of ' + tot + ' spots' + (R.used ? ', and used what you saw' : '') + '.']);
  const seen = CUR.st ? CUR.st.clues.filter((k) => CUR.found[k.id]).map((k) => k.t.replace(/\.$/, '')) : [];
  try { if (seen.length) H.CASE.note('Inside ' + (CUR.lot.name || c.where) + ': ' + seen.join('; ') + '.'); if (good && (CUR.truth === 'left' || CUR.truth === 'burglar') && R.found && Object.values(R.found).indexOf(2) >= 0) H.CASE.evid('print', (CUR.truth === 'left' ? 'A fresh handprint on the cooler glass at ' : 'Two prints lifted off the pried cabinet at ') + (CUR.lot.name || c.where) + '. Sent to the lab.', 'Your scene notes', c.where || ''); } catch (e2) {}
  if (good && e.law) { try { pc().blockTrust(1); } catch (e3) {} }
  Z.rooms[key] = { fam: CUR.fam, t: CUR.truth, good: good ? 1 : 0, sh: shNow(), who: (CUR.names[CUR.fam === 'welf' ? 'res' : CUR.fam === 'home' ? 'a' : CUR.fam === 'shop' ? (CUR.truth === 'left' ? 'clerk' : 'subj') : 'key'] || [''])[0], said: 0 };
  if (Object.keys(Z.rooms).length > 30) delete Z.rooms[Object.keys(Z.rooms)[0]];
  if (good) H.stat('inGood'); H.saveS();
  const W = pc().W; if (W && W.staff) W.staff.forEach((s) => { if (s.c24) { s.act = () => say(s.icon + ' ' + s.name + ': "' + (good ? rnd(['Thank you again, officer.', 'You can see yourself out. And thank you.', 'I won\'t forget this.']) : rnd(['We\'re done here.', 'I think you should go.'])) + '"'); s.npc = null; } });
  CUR = null; }
// the next time you walk into that building, the person there remembers, once
const BACK = { welf: { good: ['{n} waves from the den: "My officer! I keep the phone in my pocket now."', '{n} calls from the kitchen: "The officer who stayed! Sit, I just made coffee."'], bad: ['{n} looks up and away. "Oh. You."'] },
  home: { good: ['{n} nods from the hallway: "Thank you for that night. Things are better. Mostly."', '{n} holds the door: "We called that number. It helped."'], bad: ['{n} sees your uniform and closes a door, quietly.'] },
  shop: { good: ['{n} behind the counter lifts a hand: "My favorite officer. The pantry worked out, you know."', '{n} grins: "Batteries are behind the counter now. Your idea."'], bad: ['{n} rings someone up and doesn\'t look at you.'] },
  alarm: { good: ['{n} at the front desk: "New code went out to everyone. Thanks to you."', '{n}: "The lab called about those prints. You did it right."'], bad: ['{n} gives you a tight smile and nothing else.'] } };
let LASTIN = null;
function backTick() { const P = pc(); if (!H || CUR) return; const ins = P.inside, l = ins && ins.lot; if (!l) { LASTIN = null; return; } if (LASTIN === l) return; LASTIN = l; const W = P.W, key = (W && W.did) + ':' + (l.name || ''), r = X().rooms[key];
  if (!r || r.said || shNow() <= r.sh) return; r.said = shNow(); H.stat('inBack'); H.saveS(); const t = rnd((BACK[r.fam] || BACK.welf)[r.good ? 'good' : 'bad']).replace('{n}', String(r.who || 'Someone').replace(/^(Mrs?\.|Ms\.) /, ''));
  try { H.PACE.beat(() => { say('🏠 ' + t); if (r.good) H.award(5, 'they remember you'); }, { any: true, after: 2, key: 'c24b' }); } catch (e) { say('🏠 ' + t); } }

export function install(h) { H = h; const P = pc(); import('./city25.js').then((m) => m.install(h)).catch(() => {}); /* pulls toward everything */ Object.assign(MB, { inCall, famOf, inCur: () => CUR });
  try { const CPL = P.CPL; if (CPL && CPL.SCENES && !CPL.SCENES.some((s) => s.id === 'in_welf')) CPL.SCENES.unshift(sWelf(), sHome(), sShop(), sAlarm()); } catch (e) {}
  try { import('./interiors.js').then((m) => { Object.keys(m.BYNAME || {}).forEach((k) => { BYN[k] = m.BYNAME[k]; }); Object.assign(ENTERK, m.ENTER || {}); }).catch(() => {}); } catch (e) {}
  const w = P.WV && P.WV(); if (w && w.on) w.on('call', (c, res) => { try { onCall(c, res); } catch (e) {} });
  setInterval(() => { try { backTick(); } catch (e) {} }, 1000);
  return { inCall, famOf, stage, get cur() { return CUR; }, onCall, scenes: () => [sWelf(), sHome(), sShop(), sAlarm()] }; }

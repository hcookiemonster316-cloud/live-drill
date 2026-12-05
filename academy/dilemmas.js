// Calls with no right answer (PLAN100 item 15). Five calls where two lawful, in-policy choices each cost something
// real, and the job is to pick one and own it. There's no grade and no RP either way: the call ends in a short
// debrief where your partner (if you have one) and Castillo each say how they'd see it, and they don't agree. What
// you chose comes back a few shifts later in the briefing (fallout.js), with the cost you accepted.
//
// Loop: take a call -> choose how to handle it -> the city remembers. Reads the shift count and whether the street is
// free; feeds the watch log, the fallout ledger (flags) and the case file. Cheap: nothing runs until one is due, and
// at most one plays per shift, from shift 6 on, every third shift.
export const DILEMMAS = [
  { id: 'curfew', title: 'Out after curfew', who: { name: 'Kayla, 16', icon: '🧒', role: 'Out after curfew' },
    lines: (k) => [['narr', 'A girl walking fast past the closed shops, hood up, after midnight. When you pull alongside she stops and stares at the ground.'], [k, 'I know. Curfew. I\'m going.'], [k, 'My stepdad\'s drunk and he\'s yelling. I just needed to not be there for a while.'], [k, 'He doesn\'t hit anybody. He just yells. Mom\'s asleep.'],
      ['@think', 'She\'s out past curfew. She\'s also not wrong to want out of that house tonight.']],
    a: { t: 'Take her home and do a welfare check on the house', set: 'dlCurfewHome', reply: [[null, 'Mom answers in a robe. The stepdad is asleep on the couch. The house is quiet now. Kayla goes to her room without looking back at you.'], ['@think', 'Safe tonight. She\'s back where she didn\'t want to be.']] },
    b: { t: 'Call her mom, then drive her to her aunt\'s with mom\'s okay', set: 'dlCurfewAunt', reply: [[null, 'Her mom is half asleep but says yes. The aunt is waiting on the porch with the light on. It takes an hour. Two calls wait for another unit.'], ['@think', 'She slept somewhere quiet. The street went without me for an hour.']] },
    pa: 'You did it by the book and you checked the house. That\'s the job.', pb: 'An hour\'s a lot. But I\'d have done the same. She asked for help without asking.',
    ca: 'Home with a welfare check is inside policy. Write down what you saw in that house, because somebody may need it later.', cb: 'Aunt\'s house with a parent\'s okay is inside policy. Write the referral so a caseworker hears about the yelling.' },
  { id: 'formula', title: 'Baby formula', who: { name: 'Ms. Reyes', icon: '🧑', role: 'Stopped at the door' },
    lines: (k) => [['narr', 'The grocery store\'s loss prevention guy is holding a woman by the door. Two cans of baby formula on the counter. A stroller beside her, a baby asleep in it.'], ['narr', 'The store manager wants her charged. "Every week it\'s formula. Every week."'], [k, 'I get paid Friday. I was going to come back. I know how that sounds.'],
      ['@think', 'The store has every right. So does she to feed that baby. Only one of those is mine to decide, and it isn\'t the second one.']],
    a: { t: 'Issue a notice to appear for retail theft, like the store asked', set: 'dlFormulaCharge', reply: [[null, 'You write it. She signs it with the baby on her shoulder. The manager nods at you on the way out like you did him a favor.'], ['@think', 'Lawful. Fair to the store. I hope the judge sees the stroller.']] },
    b: { t: 'Talk the manager down to a trespass warning and give her the food bank card', set: 'dlFormulaWarn', reply: [[null, 'The manager takes twenty minutes and a lot of sighing. Trespass warning, no charge. You hand her the card for the food bank on Pine.'], ['@think', 'She can\'t shop here now. The baby eats tonight. The store wanted more.']] },
    pa: 'Store asked for a charge. You gave them one. That\'s not wrong.', pb: 'Twenty minutes for a trespass warning. Worth it. I\'d have done that.',
    ca: 'The notice is lawful and the store\'s decision. Note the food bank card in your report anyway.', cb: 'A warning is the victim\'s choice, and you got there without pushing past what you\'re allowed to ask. Good.' },
  { id: 'driver', title: 'The stop sign', who: { name: 'Mr. Albright, 84', icon: '🧑', role: 'Ran a stop sign' },
    lines: (k) => [['narr', 'An old Buick rolls right through the stop sign at Elm and keeps going at twenty. Nobody was crossing. This time.'], [k, 'Was there a sign? Officer, I\'ve driven this road since 1971.'], [k, 'I\'m only going to the pharmacy. My wife needs her pills. I\'m the only one who drives.'],
      ['@think', 'He didn\'t see it. He didn\'t see me behind him for two blocks either.']],
    a: { t: 'Write the citation and let him go on to the pharmacy', set: 'dlDriverCite', reply: [[null, 'He takes the ticket with both hands and says thank you, like it\'s a receipt. He signals and pulls away very slowly.'], ['@think', 'He\'ll get to the pharmacy. He\'ll drive home after dark, too.']] },
    b: { t: 'Request a medical re-exam with the state licensing office', set: 'dlDriverExam', reply: [[null, 'You explain the form. He goes quiet. "They\'ll take it," he says. "They\'ll take my license. Then who drives her?"'], ['@think', 'That might be exactly what happens. Nobody else on that road gets a vote.']] },
    pa: 'He\'s been driving fifty years. A ticket\'s a reminder. Maybe that\'s enough.', pb: 'Hard one. My dad was him. I wish somebody had done that sooner.',
    ca: 'A citation is lawful. If you saw signs he can\'t drive safely, the re-exam is how the state finds out.', cb: 'The re-exam is the right tool, and it isn\'t a punishment. Make sure he knows there are ride programs for seniors.' },
  { id: 'wake', title: 'The wake', who: { name: 'Marcus', icon: '🧑', role: 'Hosting a wake' },
    lines: (k) => [['narr', 'Eleven forty. Music and a crowd in a backyard. Folding chairs, photos on a table, somebody crying by the fence. A neighbor called it in for the third time.'], [k, 'It\'s my brother\'s wake. He died Tuesday.'], [k, 'We\'ll keep it down. Please don\'t shut it down. Not tonight.'],
      ['@think', 'The ordinance says eleven. The neighbor has work at six. So does grief, apparently.']],
    a: { t: 'Tell him it has to end now, and say you\'re sorry about his brother', set: 'dlWakeEnd', reply: [[null, 'He looks at you a long time. Then he turns the music off himself. People start folding chairs. Nobody says anything to you on the way out.'], ['@think', 'The neighbor sleeps. The family takes it inside.']] },
    b: { t: 'Give him thirty minutes, music down, and tell the neighbor yourself', set: 'dlWakeTime', reply: [[null, 'The neighbor is not happy. "Thirty minutes. I\'m timing it." The music goes low. At twelve ten the yard is dark.'], ['@think', 'Thirty minutes of someone\'s brother. The neighbor will remember I picked them.']] },
    pa: 'Ordinance is the ordinance. You were kind about it. That counts.', pb: 'Thirty minutes. I\'d have given him the same. You talked to the neighbor yourself, too. Good.',
    ca: 'Ending it is lawful and the complaint was valid. How you said it matters as much as what you said.', cb: 'Discretion on a noise call is yours. You told the complainant what you did and why. That\'s the part people forget.' },
  { id: 'atm', title: 'Cold night, ATM vestibule', who: { name: 'Ossie', icon: '🧔', role: 'Sleeping in the vestibule' },
    lines: (k) => [['narr', 'Nineteen degrees. A man asleep on cardboard in the bank\'s ATM vestibule, the door propped with his shoe. The bank\'s security company wants him out.'], [k, 'Shelter\'s full. I called. It\'s full.'], [k, 'I\'m not bothering nobody. I\'ll be gone before they open.'],
      ['@think', 'The bank can say leave. The cold doesn\'t care who\'s right.']],
    a: { t: 'Trespass him for the bank and drive him to the warming center across town', set: 'dlAtmDrive', reply: [[null, 'The warming center has a cot. It\'s twenty minutes each way and you\'re out of service for all of it. He sleeps in the back seat on the drive.'], ['@think', 'Warm tonight. Forty minutes off the street. A trespass on his name.']] },
    b: { t: 'Call the security company and ask them to let him stay till six', set: 'dlAtmStay', reply: [[null, 'The supervisor takes a while. "Till six. Then he\'s gone, and it\'s on you if anything happens." You write down his name and yours.'], ['@think', 'Warm, and no trespass. My name\'s on it if something goes wrong.']] },
    pa: 'Forty minutes is a long time out of service on a cold night. He was alive in the morning. That\'s it.', pb: 'You put your name on it. I like that. Most people won\'t.',
    ca: 'A trespass for the property owner is lawful, and the ride is above and beyond.', cb: 'The owner can agree to let him stay. Getting it in writing with a name was smart.' }
];
// what each choice turns into a few shifts later: [who says it (null: the briefing), what they say, the briefing line]
export const DL_FALLOUT = {
  dlCurfewHome: [null, null, 'The caseworker who read your welfare check on Kayla\'s house opened a file. Your notes were the reason.'],
  dlCurfewAunt: [null, null, 'Kayla\'s aunt called the substation to say she\'s staying with her through the school year. She asked for your call sign.'],
  dlFormulaCharge: [null, null, 'Ms. Reyes\'s retail theft case went to court. The judge saw the food bank card in your report and diverted it.'],
  dlFormulaWarn: [null, null, 'The grocery store\'s manager put a donation box for the Pine Street food bank by the door. He didn\'t say why.'],
  dlDriverCite: [null, null, 'Mr. Albright paid the ticket by mail and wrote "thank you, officer" on the envelope. He still drives at night.'],
  dlDriverExam: [null, null, 'Mr. Albright failed the vision part of the re-exam. A senior ride program drives him and his wife to the pharmacy now. He hasn\'t forgiven you yet.'],
  dlWakeEnd: [null, null, 'Marcus\'s family held the rest of his brother\'s wake indoors. A cousin left a thank-you card at the substation for the way you said it.'],
  dlWakeTime: [null, null, 'The neighbor on Marcus\'s street filed a complaint that you let a party run late. Castillo read it and filed it. She wrote one word on it: discretion.'],
  dlAtmDrive: [null, null, 'Ossie got a bed at the warming center for the rest of the cold snap. The trespass from the bank is still on his name.'],
  dlAtmStay: [null, null, 'The bank\'s security company asked the department for a contact list of outreach workers. Ossie was gone by six that morning, like he said.']
};

export function installDilemmas(H) {
  const S = H.S;
  const due = () => { const n = H.shiftNo(); return n >= 6 && n % 3 === 0 && (S.dlSh !== n) && DILEMMAS.some((d) => !(S.dl || {})[d.id]); };
  function start() { if (!due() || !H.free()) return false; const d = DILEMMAS.find((x) => !(S.dl || {})[x.id]); if (!d) return false; S.dlSh = H.shiftNo(); (S.dl = S.dl || {})[d.id] = 'open'; H.saveS();
    const k = H.sayAs('dl_' + d.id, d.who), pt = H.partner(), say = (o, line) => o.reply.map((r) => [r[0] || 'narr', r[1]]);
    const debrief = (o, pLine, cLine) => [].concat(say(o), pt ? [[pt.id, pLine]] : [], [['castillo', '(over the radio) ' + cLine]], [['narr', 'No grade on this one. It goes in your notes the way you decided it.']]);
    const ch = [{ t: d.a.t, set: d.a.set, reply: debrief(d.a, d.pa, d.ca), fx: () => fin(d, 'a') }, { t: d.b.t, set: d.b.set, reply: debrief(d.b, d.pb, d.cb), fx: () => fin(d, 'b') }];
    H.radio(H.dispatcher(), H.cs() + ', you\'re closest. ' + d.title + '. No crime in progress, just need an officer\'s call on it.');
    setTimeout(() => H.dialogue(d.lines(k).concat([['choice', ch, 'Two lawful ways. Your call.']]), () => {}, { kicker: 'YOUR CALL' }), 1600);
    return true; }
  function fin(d, w) { S.dl[d.id] = w; H.saveS(); if (H.logged) H.logged(d, w); }
  return { due, start, DILEMMAS };
}

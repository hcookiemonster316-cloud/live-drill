// Staged: one of the four main stories (tale.js). Crashes with no real injuries that bill like disasters. A car swerves
// in front of a bus and brakes for nothing ("swoop and squat"); a clinic writes up the same three injuries for every
// passenger; a body shop is pushed to round up; and the same tow truck is always first on scene, before anyone called.
// Lena Voss runs Voss Towing like a family business. That's the problem: everybody in it is family, and nobody gets out.
//
// What you choose carries: whether you write what you saw or what the driver said (Walt's record), the advice you give
// a mechanic being leaned on (Earl), how you get the medical records (Sam), how you treat the scared kid who drives the
// squat car (Tito), whether you walk into the tow yard without a warrant, and whether you chase in the rain. Three
// endings, and every regular in them remembers which one you earned.
//
// Same five districts and lessons as every story. Loop: the story (take the case, choose, the city remembers); feeds the
// rival on your beat (lassiter.js engine), the case file, the regulars' memory and the side cases that carry its clues.
export const TITLE = 'Staged';

export const CAST = {
  voss: { name: 'Lena Voss', role: 'Voss Towing', icon: '\u{1f6fb}', look: { shirt: '#f97316', pants: '#1f2937', hat: 'cap', hatCol: '#111827', plain: true }, skin: '#e8b98f', sex: 'f',
    bio: 'Third-generation tow operator. Knows every driver in the county by first name. Her father lost his yard to a national chain in 2009 and never got out of bed again.' },
  haller: { name: 'Dr. Simon Haller', role: 'Meridian Wellness Clinic', icon: '\u{1fa7a}', look: { shirt: '#f8fafc', pants: '#334155', tie: '#1e3a8a', plain: true, hat: 'none' }, skin: '#f1c9a5', sex: 'm',
    bio: 'A clinic on the second floor above a dentist. Every patient leaves with the same three diagnoses and a lawyer\'s card.' },
  tito: { name: 'Tito Marsh', role: 'Driver', icon: '\u{1f697}', look: { shirt: '#0ea5e9', pants: '#1f2937', hat: 'none' }, skin: '#c68e63', sex: 'm',
    bio: 'Nineteen. Owes Voss Towing for a car he wrecked last year. Pays it off one crash at a time.' },
  dario: { name: 'Dario Ruiz', role: 'Delivery driver, River Market', icon: '\u{1f69a}', look: { shirt: '#166534', pants: '#1f2937', hat: 'cap', hatCol: '#166534' }, skin: '#b07a52', sex: 'm',
    bio: 'Drives the River Market van six days a week. Two kids, a clean license, and a dash camera his boss made him install.' }
};

export const LORE_OUT = ['graysedan', 'lassiter'];
export const LORE = [
  { id: 'swoop', title: 'Swoop and Squat', when: 'ch1', text: 'A staged crash takes two cars. The "swoop" car cuts in front of a target and slows; the "squat" car pulls in ahead and slams its brakes. The target rear-ends the squat car and is at fault on paper. Then come the passengers, the clinic, the lawyer and the tow.' },
  { id: 'vosstow', title: 'Voss Towing', when: 'ch3', text: 'Founded 1971 by Arturo Voss with one wrecker and a CB radio. Lost its city rotation contract in 2009. Got it back in 2021, when its trucks started arriving at crashes before anyone called them.' }
];

export const CHAPTERS = [
  { d: 0, title: 'First on Scene', sub: 'Central District · 0600 hrs', nodes: { leads: [3, 4, 5], need: 2 } /* any two of three */,
    opp: { from: [0, 3], to: 6, beats: [['s0a', 'Central, Voss Towing released the silver sedan from Founders Plaza to its driver at five this morning. Paid cash.'], ['s0b', 'Central units, rear-end crash at Main and Fourth, no injuries at scene. A Voss truck was there before the call went out.'], ['s0c', 'Central, Transit Authority took the Route 9 driver off his route this morning pending review of the plaza crash.']] }, steps: [
    { at: 'Patrol HQ', inside: true, goal: 'Report to Sgt. Castillo inside Patrol HQ', who: 'castillo', say: [
      ['castillo', 'Castillo. You\'re mine for the term. Sit.', { unless: 'chany' }], ['castillo', 'Central, at last. You\'re still mine for the term. Sit.', { if: 'chany' }],
      ['castillo', 'Before you ever write a crash report, understand this: the report is what happened. Not what anybody says happened.'],
      ['@think', 'That sounds obvious. She said it like it isn\'t.'],
      ['castillo', 'Show me you know how to look at a car before you look at a driver.']], quiz: { les: 0, n: 2 },
      after: [['castillo', 'Good. Crash at Founders Plaza, a city bus and a sedan. Walt\'s bus. Go.']] },
    { at: 'Founders Plaza', goal: 'Work the bus crash at Founders Plaza', who: 'walt', npc: 'walt', say: [
      ['narr', 'Route 9 sits nose-to-bumper with a silver sedan. A dent in the sedan\'s trunk, a crack in the bus grille. The sedan\'s driver is already holding his neck.'],
      ['walt', 'He cut in from the left lane and stood on his brakes. For nothing. No light, no dog, nothing.'],
      ['walt', 'I\'ve never had a crash. Not one. I\'m going to lose my route over this.'],
      ['narr', 'The sedan\'s brake lights are fine. There are no skid marks from the sedan at all, just a short black stripe from the bus.'],
      ['@think', 'A car that braked hard leaves marks. This one didn\'t brake hard. It braked on purpose.'],
      ['choice', [
        { t: 'Write what you saw: the cut-in, no reason to brake, no skid marks', set: 'sawSwoop', npc: { walt: 1 }, reply: [['narr', 'You sketch the lanes, measure the bus\'s stripe and photograph the sedan\'s clean pavement.'], ['walt', 'You wrote down the part about the cut-in. Nobody writes down that part.']] },
        { t: 'Write it as a rear-end collision, bus at fault, and move on', set: 'tookWord', reply: [['narr', 'It goes in as a rear-end. The bus hit the car. That is technically what happened.'], ['walt', '...Okay. Okay.']] }]]], quiz: { les: 1, n: 2 } },
    { at: 'Founders Plaza', goal: 'See who shows up with the tow truck', who: 'voss', say: [
      ['narr', 'A tow truck rolls up, orange with VOSS TOWING on the door. Nobody called a tow. Dispatch hasn\'t even asked.'],
      ['voss', 'Morning, officer. Lena Voss. Saw the lights. I\'ll have the sedan out of your way in five.'],
      ['narr', 'She has the hook down before you finish reading her name.'],
      ['choice', [
        { t: '"Who called you?"', set: 'askedVoss', reply: [['voss', 'Called me? Honey, I\'ve got a scanner and good timing. Ask anybody.'], ['narr', 'She smiles. Her driver doesn\'t.']] },
        { t: 'Let her tow it; it clears the plaza', set: 'letVoss', reply: [['voss', 'That\'s what I like. Somebody who keeps traffic moving.']] }]],
      ['@think', 'Five minutes after a crash nobody called in. That\'s a good scanner.']], quiz: { les: 2, n: 2 },
      after: [['castillo', '(over the radio) Tasha at the Transit Center saw it from the stop. Navarro can run the sedan. Velvet can tell you who called that tow.'], ['castillo', '(over the radio) Two of them will do. Then come tell me what this was.']] },
    { at: 'Downtown Transit Center', inside: true, node: 'Tasha', set: 's0tasha', goal: 'Ask Tasha about the injured driver', who: 'tasha', npc: 'tasha', say: [
      ['tasha', 'I was at the stop when it happened. Thirty years in an ER. Let me tell you what I saw.'],
      ['tasha', 'He grabbed his neck before he looked at the bus. People in pain look at what hit them first.'],
      ['tasha', 'And the card he handed the paramedic? Meridian Wellness Clinic. I\'ve seen that card in three other pockets this month.'],
      ['narr', 'She hands you a copy she made with her phone. A white card, a blue cross, an address over a dentist.'],
      ['tasha', 'And Walt? They pulled him off his route this morning. Fourteen years. Over a man who held his neck before he looked.', { if: 's0c' }]], quiz: { les: 3, n: 2 } },
    { at: 'Records', inside: true, node: 'Records', set: 's0rec', goal: 'Run the sedan and the clinic at Records', who: 'navarro', say: [
      ['navarro', 'The sedan has been in four rear-end crashes in two years. Always the car in front. Always a passenger with a neck injury.'],
      ['navarro', 'Every one was towed by Voss. Every passenger was treated at Meridian Wellness.'],
      ['navarro', 'That card Tasha copied? Same clinic. It\'s on my chart five times now.', { if: 's0tasha' }],
      ['navarro', 'And the sedan\'s already out of Voss\'s yard. Released at five, to the driver. Cash.', { if: 's0a' }],
      ['navarro', 'I made a chart. Sorry. I like charts.']] },
    { at: 'Dispatch Center', inside: true, node: 'Dispatch', set: 's0velvet', goal: 'Ask Velvet who called the tow', who: 'velvet', say: [
      ['velvet', 'Nobody called a tow, sugar. I pulled the tape. Bus driver called the crash. Then nothing.'],
      ['velvet', 'Voss Towing\'s truck shows on the plaza camera six minutes before Walt keyed up. Six.'],
      ['velvet', 'And again this morning at Main and Fourth. She beat my call by four minutes. I timed it with my egg timer.', { if: 's0b' }],
      ['@think', 'You can\'t hear a crash on a scanner before it happens.']] },
    { at: 'Patrol HQ', inside: true, goal: 'Report back to Sgt. Castillo at HQ', who: 'castillo', pre: [{ at: 'Founders Plaza', onlyIf: 'sawSwoop', set: 'busVideo', goal: 'Walt wants a word at the plaza', who: 'walt', npc: 'walt', say: [['walt', 'You wrote down the cut-in. So I went and asked.'], ['walt', 'Route 9 records forward. The depot wipes it in seventy-two hours. I made them save it.'], ['narr', 'He hands you a thumb drive with a Transit Authority tag. The sedan\'s brake lights come on with nothing in front of it.']] }] /* journey 210: an honest report brings the bus camera */, say: [
      ['castillo', 'Tell me what you\'ve got.'],
      ['narr', 'She listens with her eyes closed. She opens them once, at the part about the skid marks.'],
      ['castillo', 'So what happened at the plaza?'], /* journey 96 */
      ['choice', [
        { t: '"A crash on purpose. He braked for nothing so the bus would hit him."', set: 'sSaid0', reply: [['castillo', 'Prove on purpose.'], ['choice', [
          { t: '"No skid marks from the sedan. Only a short stripe from the bus."', if: 'sawSwoop', set: 'sClue0', reply: [['castillo', 'You measured it. Good.']] },
          { t: '"He grabbed his neck before he looked at the bus."', if: 's0tasha', set: 'sClue0', reply: [['castillo', 'A nurse saw that from the bus stop. Good.']] },
          { t: '"Four crashes in two years. Always the car in front."', if: 's0rec', set: 'sClue0', reply: [['castillo', 'Navarro\'s chart. Good.']] },
          { t: '"The tow came six minutes before anyone called."', if: 's0velvet', set: 'sClue0', reply: [['castillo', 'Nobody\'s that lucky twice. Good.']] },
          { t: '"The bus camera shows his brake lights with nothing ahead."', if: 'busVideo', set: 'sClue0', reply: [['castillo', 'That one plays in court. Good.']] },
          { t: '"It felt staged, Sarge."', reply: [['castillo', 'Feelings don\'t go in reports. What did you see?'], ['narr', 'You go back over it. The clean pavement. The short black stripe.']] }], 'She waits.', { noQuiet: 1 }]] },
        { t: '"Walt followed too close."', reply: [['castillo', 'Maybe. Then the sedan braked for what?'], ['choice', [
          { t: '"Nothing. He braked for nothing."', set: 'sSaid0', reply: [['castillo', 'Then it wasn\'t Walt.']] },
          { t: '"A dog, maybe."', reply: [['castillo', 'Walt said no light, no dog, nothing. You believed him at the scene. Why not now?']] }], 'She waits.', { noQuiet: 1 }]] },
        { t: '"Bad luck. A busy plaza at rush hour."', reply: [['castillo', 'Bad luck doesn\'t brake for nothing.'], ['choice', [
          { t: '"Then it was planned. Somebody wanted to be hit."', set: 'sSaid0', reply: [['castillo', 'Yes.']] },
          { t: '"Then the driver panicked."', reply: [['castillo', 'Panic leaves skid marks. He left none. It was planned.']] }], 'She waits.', { noQuiet: 1 }]] }], 'Castillo doesn\'t answer for you.'],
      ['castillo', 'One car, one clinic, one tow company. That isn\'t bad luck.'],
      ['castillo', 'They pulled Walt off Route 9 this morning. Pending review.', { if: 's0c' }],
      ['castillo', 'You wrote what you saw. That report just kept a fourteen-year bus driver on his route.', { if: 'sawSwoop', unless: 's0c' }],
      ['castillo', 'You wrote what you saw. That report is what puts him back on it.', { if: ['sawSwoop', 's0c'] }],
      ['castillo', 'You wrote it as a rear-end. Walt gets the points, and the clinic gets a clean report to bill against.', { if: 'tookWord' }], ['castillo', 'Fix it with a supplement. Today.', { if: 'tookWord' }],
      ['castillo', 'You asked Voss who called her. She didn\'t like that. Good.', { if: 'askedVoss' }],
      ['castillo', 'You let a tow nobody called take the evidence away. The sedan is in her yard now, not ours.', { if: 'letVoss' }],
      ['castillo', 'And Walt\'s bus camera. Keep that drive in the evidence locker, not your pocket.', { if: 'busVideo' }],
      ['castillo', 'Final first, then Eastside. Navarro says Big Earl fixed two of those cars.', { unless: 'chd1' }], ['castillo', 'Final first. Earl already showed us what those repair bills pay for.', { if: 'chd1' }]], reward: { rp: 150, loot: 'u' } }
  ] },
  { d: 1, title: 'Round Up', sub: 'Eastside · 1400 hrs', nodes: { leads: [1, 2, 3], need: 3 },
    opp: { from: [0, 7], to: 4, beats: [['s1a', 'Eastside, the Eastgate Motel says room 14 was paid through Sunday by a third party. Cash, at the desk.'], ['s1b', 'Eastside, the Fuel Depot reports the camera over pump three was knocked off its mount overnight.'], ['s1c', 'Eastside, Big Earl\'s reports three messages overnight from an insurance adjuster named Kip. Earl wanted it on record.']] }, steps: [
    { at: 'Eastgate Motel', open: 1, pick: 2, radio: 1, goal: 'Castillo\'s on the radio: head for the Eastgate Motel', who: 'castillo', after: [['castillo', 'You\'re at the motel now. The squat car\'s room is fourteen, and somebody in there just moved the curtain.']], pre: [{ at: 'Substation', inside: true, onlyIf: 'tookWord', set: 'suppFiled', goal: 'File the supplement on the bus crash', who: 'duarte', say: [['duarte', 'Cadet. Castillo says you owe a supplement. Desk\'s free.'], ['narr', 'You write what you left out. The cut-in. No reason to brake. No skid marks from the sedan.'], ['duarte', 'Late. But true. Sign it.']] }] /* journey 210: a report written the easy way adds fixing it */, say: [
      ['narr', 'Castillo comes over the radio as you pull into the Eastgate Motel lot.'], ['castillo', '(over the radio) Somebody is staging crashes: a car cuts in front of a bus and brakes for nothing. Swoop and squat. A clinic bills the necks.', { unless: 'chd0' }], ['castillo', 'Insurance fraud needs a body shop that writes big numbers. Earl\'s shop wrote two of them.'],
      ['castillo', 'I\'ve known Earl fifteen years. Go anyway. Especially because I know him.'],
      ['castillo', 'The squat car\'s registered to a room at the Eastgate Motel. The Fuel Depot sees every car before rush hour.'], ['castillo', 'All three, any order.'],
      ['castillo', 'You called it a crash on purpose. Now find out who plans them.', { if: 'sSaid0' }]] },
    { at: 'Big Earl\'s Auto', inside: true, node: 'Earl\'s', set: 's1earl', goal: 'Ask Big Earl about the estimates', who: 'earl', npc: 'earl', say: [
      ['narr', 'Earl is under a pickup. He slides out when he sees the uniform and doesn\'t get up right away.'],
      ['earl', 'Adjuster named Kip. Says the claims come in "pre-approved," and if I write them up generous, I get the next twenty cars.'],
      ['earl', 'Twenty cars is my whole winter. I wrote two. I didn\'t like it.'],
      ['narr', 'There\'s a sticky note on his clipboard in somebody else\'s handwriting: ADD FRAME LABOR.'],
      ['earl', 'He called three times last night. Three. I didn\'t pick up. I wrote down the times, though.', { if: 's1c' }],
      ['choice', [
        { t: '"Write down every call from Kip. Dates, times. Starting now."', set: 'earlLog', npc: { earl: 1 }, reply: [['earl', 'A log. Okay. I can keep a log.'], ['narr', 'He peels the sticky note off and puts it in an envelope, very carefully, like it might bite.']] },
        { t: '"Keep your head down. Take the work."', set: 'earlRound', reply: [['earl', 'That\'s... not what I thought a cop would say.'], ['@think', 'It\'s not what a cop should say.']] }]]], quiz: { les: 4, n: 2 } },
    { at: 'Eastgate Motel', node: 'Motel', set: 's1tito', goal: 'Find the squat car\'s driver at the Eastgate Motel', who: 'tito', say: [
      ['narr', 'Room 14. A kid opens the door on the chain. He\'s maybe nineteen and hasn\'t slept.'],
      ['tito', 'I didn\'t do anything. The bus hit me. That\'s what it says.'],
      ['narr', 'Behind him, a bag packed by the door. A neck brace on the bed, still in the plastic.'],
      ['@think', 'The brace isn\'t even open. He doesn\'t need it. He needs to leave.'],
      ['tito', 'Somebody paid my room through Sunday. I didn\'t ask them to. That\'s how they tell you to stay put.', { if: 's1a' }],
      ['@think', 'Left lane, Main and Fourth, nine-fifteen. He was told where to brake.', { if: 's1mo' }],
      ['choice', [
        { t: '"You\'re not in trouble with me today. Who told you where to brake?"', set: 'titoTalk', npc: { tito: 1 }, reply: [['tito', '...I can\'t. She\'ll... I owe her for the car. Four more and I\'m clear.'], ['narr', 'He closes the door. Slowly. Not all the way.']] },
        { t: '"Fraud is a felony. Talk now or go to jail."', set: 'titoPress', reply: [['narr', 'The door shuts. The chain rattles. Ten minutes later, the room is empty and the bag is gone.']] }]]], quiz: { les: 5, n: 2 } },
    { at: 'Fuel Depot', inside: true, node: 'Fuel Depot', set: 's1mo', goal: 'Ask Sami what he saw at the pumps', who: 'mo', npc: 'mo', say: [
      ['mo', 'Two cars fuel up here every morning before rush hour. Same two. Silver sedan, black SUV. They pay cash and they never buy coffee.'],
      ['mo', 'Last week the SUV driver told the kid in the sedan, "Left lane, Main and Fourth, nine-fifteen." Like a delivery.'],
      ['narr', 'Sami\'s camera covers pump three. He offers you the footage on a thumb drive.', { unless: 's1b' }],
      ['mo', 'Somebody knocked my camera off last night. I saved last week first. I always save first.', { if: 's1b' }],
      ['narr', 'He offers you last week\'s pump three footage on a thumb drive.', { if: 's1b' }],
      ['mo', 'The kid in the sedan? Nineteen, maybe. Looks like he never sleeps.', { if: 's1tito' }]], quiz: { les: 7, n: 2 } },
    { at: 'Substation', inside: true, goal: 'Report back to Castillo at the Substation', who: 'castillo', pre: [{ at: 'Eastgate Motel', onlyIf: 'titoTalk', set: 'braceReceipt', goal: 'Tito left something at the motel desk', who: 'duarte', say: [['duarte', 'Cadet. The night clerk was holding this for you. Your name\'s spelled wrong.'], ['narr', 'Inside the envelope, a receipt.'], ['narr', 'Meridian Wellness Clinic. One cervical collar, issued to Tito Marsh. Dated the day before the plaza crash.', { if: 'chd0' }], ['narr', 'Meridian Wellness Clinic. One cervical collar, issued to Tito Marsh. Dated the day before his crash at Founders Plaza.', { unless: 'chd0' }], ['@think', 'They gave him the injury before he had the crash.']] }] /* journey 210: going easy on Tito brings the receipt */, say: [
      ['castillo', 'What is this?'], /* journey 96 */
      ['choice', [
        { t: '"A ring. A swoop car, a squat car, a time and a place."', set: 'sSaid1', reply: [['castillo', 'Show me the plan.'], ['choice', [
          { t: '"Left lane, Main and Fourth, nine-fifteen. Like a delivery."', if: 's1mo', set: 'sClue1', reply: [['castillo', 'An order with a time on it. Good.']] },
          { t: '"Claims that come in pre-approved, and a note that says add frame labor."', if: 's1earl', set: 'sClue1', reply: [['castillo', 'The money end. Good.']] },
          { t: '"A neck brace still in the plastic, and a bag by the door."', if: 's1tito', set: 'sClue1', reply: [['castillo', 'A hurt man opens the brace. Good.']] },
          { t: '"A collar from the clinic, dated the day before the crash."', if: 'braceReceipt', set: 'sClue1', reply: [['castillo', 'That\'s the best piece of paper in this case.']] },
          { t: '"It\'s obvious, isn\'t it?"', reply: [['castillo', 'Not to a jury. Count it out.']] }], 'She waits.', { noQuiet: 1 }]] },
        { t: '"One crooked adjuster. Kip."', reply: [['castillo', 'Adjusters don\'t drive. Who brakes?'], ['choice', [
          { t: '"The kid in the squat car, told where and when. It\'s a ring."', set: 'sSaid1', reply: [['castillo', 'Yes.']] },
          { t: '"Kip\'s friends."', reply: [['castillo', 'Kip\'s the paperwork. Somebody runs the cars. It\'s a ring.']] }], 'She waits.', { noQuiet: 1 }]] }], 'Castillo doesn\'t answer for you.'],
      ['castillo', 'A swoop car, a squat car, a time and a place. That\'s a plan, not an accident.'],
      ['castillo', 'And that collar receipt. The kid wants out. He just told us how.', { if: 'braceReceipt' }],
      ['castillo', 'Earl\'s keeping a log. That log will matter more than anything he says out loud.', { if: 'earlLog' }],
      ['castillo', 'You told a witness to keep committing fraud to keep his business. If that\'s ever read in court, Earl goes down with them.', { if: 'earlRound' }],
      ['castillo', 'The kid didn\'t talk, but he didn\'t run. That door wasn\'t shut all the way.', { if: 'titoTalk' }],
      ['castillo', 'The kid\'s gone. Scared people run. You made him scared of the wrong person.', { if: 'titoPress' }],
      ['castillo', 'Get the district final done. Riverside next. The next staged crash will be in the rain. They like rain.', { unless: 'chd2' }], ['castillo', 'Get the district final done. Riverside already showed us what they do in the rain.', { if: 'chd2' }]], reward: { rp: 200, loot: 'u' } }
  ] },
  { d: 2, title: 'Same Three Injuries', sub: 'Riverside · 1800 hrs', nodes: { leads: [1, 2, 3], need: 2 } /* any two of three */,
    opp: { from: [1, 5], to: 4, beats: [['s2a', 'Riverside, the three passengers from the Willow Street crash all checked in at Meridian Wellness this morning. A lawyer drove them.'], ['s2b', 'Riverside units, the Voss wrecker at the marina boat ramp is gone. Tire tracks only.'], ['s2c', 'Riverside, River Market\'s manager reports a man asked to buy the delivery van\'s dash camera. Cash. She said no.']] }, steps: [
    { at: 'Willow Street', open: 1, goal: 'Respond to the crash on Willow Street in the rain', who: 'castillo', say: [
      ['narr', 'Rain on the windshield. A delivery van has rear-ended a black SUV on Willow. Three passengers out of the SUV, all holding their necks. The van driver is crying.'],
      ['narr', 'An orange tow truck is already parked half a block up, lights off, waiting.'],
      ['@think', 'They didn\'t even wait for the rain to stop. They waited for it to start.'],
      ['castillo', 'Somebody\'s been staging crashes for the insurance money. Watch who shows up before anyone calls.', { unless: ['chd0', 'chd1'] }], ['castillo', 'Work it like any crash. Measure, photograph, statements. Then we talk about the tow truck.']], quiz: { les: 9, n: 2 },
      after: [['castillo', 'Station 3 runs these calls. Hal sees everything at the marina. And the van driver works for River Market. Any two.']] },
    { at: 'Fire Station 3', inside: true, node: 'Station 3', set: 's2sam', goal: 'Ask Firefighter Sam about the EMS runs', who: 'sam', npc: 'sam', say: [
      ['sam', 'We\'ve run eleven of these this year. Every passenger has the same three things: neck strain, back strain, a headache.'],
      ['sam', 'Real crashes don\'t look like that. Real crashes are a mess. A wrist, a knee, glass in somebody\'s hair.'],
      ['sam', 'And those three from Willow? Clinic this morning, all together. A lawyer drove. We never transported them.', { if: 's2a' }],
      ['sam', 'I can pull our run reports for you. Or you can request them the slow way.'],
      ['choice', [
        { t: 'Request them through the department\'s records process', set: 'samProper', npc: { sam: 1 }, reply: [['sam', 'Slow way it is. Two weeks. They\'ll hold up, though.'], ['narr', 'The request goes in with a case number. Two weeks later, a stamped envelope.']] },
        { t: '"Slip me copies tonight."', set: 'samFavor', reply: [['sam', '...Yeah. Okay. Don\'t tell anyone where you got them.'], ['@think', 'Medical records. Off the books. That is going to come up.']] }]]], quiz: { les: 11, n: 2 } },
    { at: 'Riverside Marina', node: 'Marina', set: 's2hal', goal: 'Find out why a Voss truck is at the marina', who: 'hal', npc: 'hal', say: [
      ['hal', 'Voss Towing keeps a second wrecker here, by the boat ramp. Says it\'s for boats. It\'s never towed a boat.', { intro: 1 }],
      ['hal', 'It\'s got a police scanner in it and a list of crash corners taped to the dash.'], ['hal', 'I saw it when I walked by. Didn\'t open anything.'],
      ['narr', 'Through the window, plain as day from the dock: a laminated list. MAIN & 4TH. WILLOW & BAY. GATOR GAS.', { unless: 's2b' }],
      ['hal', 'It left last night. But I took a picture from the dock the day before. Here. Old habit.', { if: 's2b' }],
      ['narr', 'Hal\'s phone, from the dock: a laminated list of crash corners. MAIN & 4TH. WILLOW & BAY. GATOR GAS.', { if: 's2b' }]], quiz: { les: 13, n: 2 } },
    { at: 'River Market', node: 'River Market', set: 's2van', goal: 'Find the van driver at River Market', who: 'dario', say: [
      ['dario', 'I wasn\'t on my phone. I swear on my kids. That SUV came across two lanes and sat down on its brakes.'],
      ['dario', 'My boss made me put a camera in. I hated it. I love it now.'],
      ['narr', 'On his phone, the dash video. The SUV cuts in, brakes for nothing. The three passengers are already holding their necks before the bump.'],
      ['dario', 'A guy came by and offered my boss cash for the camera. She told him to buy a sandwich or leave.', { if: 's2c' }],
      ['@think', 'Holding their necks before the bump. Same as the plaza.', { if: 's0tasha' }]] },
    { at: 'Substation', inside: true, goal: 'Report back to Castillo at the Riverside Substation', who: 'castillo', say: [
      ['castillo', 'How does a staged crash get paid?'], /* journey 96 */
      ['choice', [
        { t: '"The same injuries, written up every time, and a tow that\'s already there."', set: 'sSaid2', reply: [['castillo', 'Show me.'], ['choice', [
          { t: '"Eleven runs, every one neck, back, headache."', if: 's2sam', set: 'sClue2', reply: [['castillo', 'A pattern from the people who carry the stretchers. Good.']] },
          { t: '"A list of crash corners on a wrecker dash, seen from the dock."', if: 's2hal', set: 'sClue2', reply: [['castillo', 'Plain view. Good.']] },
          { t: '"The van\'s camera. They held their necks before the bump."', if: 's2van', set: 'sClue2', reply: [['castillo', 'That\'s the jury\'s favorite thirty seconds. Good.']] },
          { t: '"Everyone knows how it works."', reply: [['castillo', 'Then say it with what you found.']] }], 'She waits.', { noQuiet: 1 }]] },
        { t: '"The drivers get paid by the crash."', reply: [['castillo', 'The drivers get debt forgiven. Who gets paid?'], ['choice', [
          { t: '"The clinic that bills it and the tow that\'s waiting."', set: 'sSaid2', reply: [['castillo', 'Yes.']] },
          { t: '"The lawyers."', reply: [['castillo', 'Them too. But the clinic bills and the tow waits. That\'s the engine.']] }], 'She waits.', { noQuiet: 1 }]] }], 'Castillo doesn\'t answer for you.'],
      ['castillo', 'A list of corners on a tow truck dash, seen from a public dock. That\'s plain view. That\'s ours.', { if: 's2hal' }],
      ['castillo', 'And a van camera somebody tried to buy. River Market keeps the original. We have the copy.', { if: 's2van' }],
      ['castillo', 'Sam\'s records came the slow way. Stamped, logged, clean.', { if: 'samProper' }],
      ['castillo', 'Sam\'s records came in a grocery bag. Any lawyer will ask how. And Sam could lose his job.', { if: 'samFavor' }],
      ['castillo', 'The Voss Towing wrecker\'s gone from the marina. They\'re moving things. Industrial Park is where they keep the cars between crashes.', { if: 's2b', intro: 1 }],
      ['castillo', 'Close out your final here. Industrial Park is where Voss Towing keeps the cars between crashes.', { unless: 's2b', intro: 1 }]], reward: { rp: 250, loot: 'r' } }
  ] },
  { d: 3, title: 'The Yard', sub: 'Industrial Park · 2200 hrs',
    opp: { from: [2, 5], to: 2, beats: [['s3a', 'Industrial, Rusty\'s Scrap reports a car carrier loading silver sedans out of the Voss back lot after midnight.'], ['s3b', 'Industrial, a black SUV has been parked at the Big Rig Truck Stop since dusk. Driver hasn\'t gotten out.'], ['s3c', 'Industrial, the Eastgate Motel reports room 14 empty this morning. Bag gone. Rent paid.']] }, steps: [
    { at: 'Rusty\'s Scrap & Salvage', goal: 'Ask Rusty about the yard next door', who: 'rusty', npc: 'rusty', say: [
      ['narr', 'Staged crashes all over the city: a car brakes for nothing, a clinic bills the necks, and the same tow is always first.', { unless: ['chd0', 'chd1', 'chd2'] }], ['rusty', 'Lena Voss, from Voss Towing, rents the back lot from me. I don\'t ask. She pays in cash and on time.', { intro: 1 }],
      ['rusty', 'Funny thing. She buys bumpers with the dents already in them. Who buys a dented bumper?'],
      ['narr', 'From Rusty\'s side of the fence you can see a row of sedans, all silver, all with crumpled trunks.', { unless: 's3a' }],
      ['narr', 'From Rusty\'s side of the fence you can see three sedans where there were seven. Fresh carrier ruts in the mud.', { if: 's3a' }],
      ['rusty', 'A carrier came at one in the morning. Took four. She\'s thinning it out.', { if: 's3a' }]], quiz: { les: 17, n: 3 } },
    { at: 'Rusty\'s Scrap & Salvage', goal: 'Decide how to look at the Voss yard', who: 'castillo', say: [
      ['narr', 'The Voss gate is open six inches. A chain hangs loose. Inside, a car with a fresh dent and a bag of neck braces on the hood.'],
      ['castillo', 'Gate\'s open. Nobody\'s here. Your call, cadet. Think before you take a step.'],
      ['choice', [
        { t: 'Photograph from Rusty\'s side and get a warrant', set: 'yardWarrant', reply: [['narr', 'Rusty lets you stand on a crate. You photograph everything you can see from his lot. The warrant is signed by dinner.'], ['castillo', 'Everything you shot from here is plain view. Everything inside is now ours too.']] },
        { t: 'Slip through the open gate and look', set: 'yardWalk', reply: [['narr', 'You squeeze through. The braces, the dents, a ledger of dates and corners on a desk in the shed.'], ['castillo', 'An open gate isn\'t an invitation. Out. Now.'], ['castillo', 'That ledger is fruit of an illegal search. You just found the best evidence in the case and made it useless.']] }]]], quiz: { les: 18, n: 3 } },
    { at: 'Big Rig Truck Stop', goal: 'Respond when Tito runs at the truck stop', who: 'dee', npc: 'dee', say: [
      ['velvet', '(over the radio) Units in Industrial, a young man in a silver sedan is fleeing a black SUV at the truck stop.'], ['velvet', 'SUV driver is chasing him. Raining hard.'],
      ['dee', 'That kid tore out of here like his life depended on it. SUV right behind him.'],
      ['dee', 'That SUV sat in my lot since dusk. Never bought a thing. Just waited for him.', { if: 's3b' }],
      ['choice', [
        { t: 'Pursue both vehicles through the rain', set: 'chaseRain', reply: [['narr', 'Wet asphalt, a sixty-mile curve. The SUV spins out. The kid\'s sedan clips a guardrail. You come within a car length of the same rail.'], ['castillo', 'Everybody lived. That\'s luck, not policy. We terminate in this.']] },
        { t: 'Terminate, broadcast both plates and directions', set: 'endChase', reply: [['narr', 'You back off and call it. Saito boxes the SUV at the bridge. The kid pulls into the substation lot himself, shaking.'], ['tito', 'I didn\'t know where else to go.']] }]]], quiz: { les: 17, n: 2 } },
    { at: 'Substation', inside: true, goal: 'Talk to Tito at the Substation', who: 'tito', say: [
      ['tito', 'You were nice to me at the motel. I remembered that.', { if: 'titoTalk' }],
      ['tito', 'You yelled at me at the motel. ...I\'m here anyway. I don\'t have anywhere else.', { if: 'titoPress' }],
      ['tito', 'Her guy in the SUV said I was done driving. He didn\'t mean I was free.'],
      ['tito', 'I left the motel. They paid the room so they\'d know where I was. So I left.', { if: 's3c' }],
      ['narr', 'He sets a phone on the table. Texts from LENA: corners, times, how hard to brake. Forty of them.'],
      ['tito', 'I\'ll say it. In court. If somebody gets me a lawyer.', { if: 'titoTalk' }],
      ['tito', 'Here\'s the phone. I\'m not saying anything. I want a lawyer.', { if: 'titoPress' }],
      ['castillo', 'Who runs it?'], /* journey 96 */
      ['choice', [
        { t: '"Lena Voss. The texts say LENA. Corners, times, how hard to brake."', set: 'sSaid3', reply: [['castillo', 'And what holds up besides a phone?'], ['choice', [
          { t: '"The list of corners on her wrecker, from the dock."', if: 's2hal', set: 'sClue3', reply: [['castillo', 'Her truck, her corners. Good.']] },
          { t: '"Her tow beat the call at the plaza by six minutes."', if: 's0velvet', set: 'sClue3', reply: [['castillo', 'Velvet\'s tape. Good.']] },
          { t: '"The yard. Dented bumpers she bought on purpose."', if: 'yardWarrant', set: 'sClue3', reply: [['castillo', 'With a warrant behind it. Good.']] },
          { t: '"Tito says so."', reply: [['castillo', 'A scared nineteen-year-old. A jury wants more. Find it.']] }], 'She waits.', { noQuiet: 1 }]] },
        { t: '"The doctor. The clinic is where the money is."', reply: [['castillo', 'The clinic bills. Who tells Tito where to brake?'], ['choice', [
          { t: '"The texts. LENA. It\'s Voss."', set: 'sSaid3', reply: [['castillo', 'Yes.']] },
          { t: '"The man in the SUV."', reply: [['castillo', 'He drives for her. Voss runs it.']] }], 'She waits.', { noQuiet: 1 }]] }], 'Castillo doesn\'t answer for you.'],
      ['castillo', 'Pass your final. Then Justice Row.', { if: 'chall' }], ['castillo', 'Pass your final. Justice Row waits until every other piece of this is in.', { unless: 'chall' }]], reward: { rp: 300, loot: 'r' } }
  ] },
  { d: 4, title: 'Totaled', sub: 'Justice Row · 0200 hrs',
    opp: { from: [3, 4], to: 3, beats: [['s4a', 'Justice Row, Meridian Wellness Clinic filed to withdraw eleven pending claims at one this morning.'], ['s4b', 'Justice Row, an orange Voss tow truck is double-parked outside the County Courthouse.'], ['s4c', 'Justice Row, the jail reports Dr. Haller asked whether a plea deal comes with a different cell block.']] }, steps: [
    { at: 'County Courthouse', open: 1, goal: 'Meet Castillo on the courthouse steps', who: 'castillo', say: [
      ['narr', 'Castillo is on the County Courthouse steps when you pull up, the warrants in a folder under one arm.'], ['castillo', 'Warrants for Voss and Haller. Fraud, conspiracy, and the SUV driver for aggravated assault.', { if: 'yardWarrant' }],
      ['castillo', 'A warrant for Haller and the SUV driver. Not Voss. The yard was searched without one, and the ledger is gone.', { unless: 'yardWarrant' }],
      ['@think', 'A crate on Rusty\'s side of the fence. That was the case.', { if: 'yardWarrant' }],
      ['@think', 'Six inches of open gate. That was the case.', { unless: 'yardWarrant' }],
      ['castillo', 'You told me Voss, and what would hold besides Tito. The State Attorney used your list.', { if: 'sClue3' }]] },
    { at: 'Clerk of Court', inside: true, goal: 'Pull the claim filings from Clerk Hattie', who: 'hattie', npc: 'hattie', say: [
      ['hattie', 'Forty-one civil claims in two years. Same law firm, same clinic, same tow company. Same three injuries.'],
      ['hattie', 'Forty-one. I counted twice, honey. I always count twice.'],
      ['hattie', 'And the clinic tried to withdraw eleven of them at one this morning. You can\'t un-file a lie. I keep both copies.', { if: 's4a' }]], quiz: { les: 19, n: 2 } },
    { at: 'County Courthouse', inside: true, goal: 'Find Lena Voss at the County Courthouse', who: 'voss', say: [
      ['narr', 'Her tow truck is double-parked out front. She didn\'t plan on staying.', { if: 's4b' }],
      ['narr', 'Castillo stops you at the metal detectors. Voss is at the far end of the hall, forty feet in.', { if: 'yardWarrant' }], ['castillo', '(quietly, at your shoulder) Is she leaving today?', { if: 'yardWarrant' }], /* chapter 5's call at the door, as in The Gray Sedan */
      ['choice', [
        { t: '"Voss is leaving today. We take her in here, now."', set: 'sSaid4', reply: [['castillo', 'What makes you sure?'], ['choice', [
          { t: '"Her tow truck is double-parked out front."', if: 's4b', set: 'sClue4', reply: [['castillo', 'Nobody double-parks to stay. Good.']] },
          { t: '"The clinic tried to withdraw eleven claims at one in the morning."', if: 's4a', set: 'sClue4', reply: [['castillo', 'They\'re closing the books. Good.']] },
          { t: '"A carrier hauled four sedans out of her lot after midnight."', if: 's3a', set: 'sClue4', reply: [['castillo', 'She\'s been thinning it out for days. Good.']] },
          { t: '"She can\'t tow her way out of a courthouse."', reply: [['castillo', 'True. Tell me what she did that says today.'], ['narr', 'You count it off. She nods at the second one.']] }], 'She waits.', { noQuiet: 1 }]] },
        { t: '"She\'s third generation. She won\'t leave the yard."', reply: [['castillo', 'The yard is evidence now. She knows that better than we do.'], ['choice', [
          { t: '"Then now, before she gets back to the truck."', set: 'sSaid4', reply: [['castillo', 'Yes.']] },
          { t: '"We can stop the truck on the road."', reply: [['castillo', 'Outside she has a tow truck. In here she has a deputy. Here.']] }], 'She waits.', { noQuiet: 1 }]] }], { if: 'yardWarrant' }],
      ['voss', 'Officer. My father had a yard on this street once.'], ['voss', 'Then a company from Atlanta bought the city contract. He sat in a chair for nine years.'],
      ['voss', 'I got the contract back. You know how? By being first.'],
      ['voss', 'You asked me who called me, that first morning. Nobody had ever asked.', { if: 'askedVoss' }],
      ['choice', [
        { t: '"Lena Voss, you\'re under arrest."', set: 'vossArrest', reply: [['castillo', 'Hands where we can see them, Ms. Voss. The cadet will explain what happens next.']] },
        { t: '"Say what you came to say."', set: 'vossHeard', reply: [['voss', 'Lose the yard photos and I\'ll put your whole academy class on my payroll. Good money. Honest towing.'], ['castillo', 'That\'s a bribe to two officers. Write down the time.']] }], { if: 'yardWarrant' }],
      ['choice', [
        { t: 'Watch her walk past you to her truck', set: 'vossWalked', reply: [['narr', 'She tips two fingers off her cap and walks out. Her truck is double-parked. Of course it is.']] },
        { t: '"Haller\'s going to talk."', set: 'vossWarned', reply: [['voss', 'Simon? Simon talks to his golf clubs. Good luck.'], ['castillo', 'Don\'t tell people in a case what other people in the case will do.']] }], { unless: 'yardWarrant' }]], quiz: { les: 19, n: 3 } },
    { at: 'County Jail', inside: true, goal: 'Finish the bookings at the County Jail', who: 'ramos', npc: 'ramos', say: [
      ['ramos', 'Haller tried to give me his card. I said I don\'t have a neck injury.'],
      ['ramos', 'He asked if a plea comes with a nicer cell block. It doesn\'t.', { if: 's4c' }],
      ['ramos', 'And Voss is downstairs asking for a phone call to her mother. I gave it to her. Everybody gets the call.', { if: 'yardWarrant' }]], quiz: { les: 20, n: 3 } },
    { at: 'Justice Plaza', goal: 'Meet everybody at Justice Plaza', who: 'castillo', say: [
      ['narr', 'A week before graduation. The depot clock is five minutes slow. Castillo has two coffees and gives you the worse one.'],
      ['castillo', 'Tito testified. Probation, and a job at Rusty\'s that pays in a paycheck. Voss got six years.', { if: 'titoTalk', unless: 'yardWalk' }],
      ['castillo', 'Without the yard, Voss walked. Haller lost his license. The ring just found a new clinic.', { if: 'yardWalk' }],
      ['castillo', 'Tito kept quiet and took a plea. Without him, Voss got eighteen months.', { if: 'titoPress', unless: 'yardWalk' }],
      ['castillo', 'Sam\'s run reports were thrown out. How you got them mattered more than what they said.', { if: 'samFavor' }],
      ['walt', '(on your work cell) Route 9 still has me on it. Fourteen years next month. Your report did that.', { if: 'sawSwoop' }],
      ['walt', '(on your work cell) They cleared the points, finally. Took a supplement and a lot of paperwork. Thanks for fixing it.', { if: ['tookWord', 'suppFiled'] }],
      ['walt', '(on your work cell) I drive the 14 now. Nights. The plaza report never got fixed.', { if: 'tookWord', unless: 'suppFiled' }],
      ['walt', '(on your work cell) They played my bus camera for the jury. My brake lights. His brake lights. Nothing in front.', { if: 'busVideo' }],
      ['earl', '(on your work cell) My log put Kip in a cell next to Haller. I sleep fine now.', { if: 'earlLog' }],
      ['earl', '(on your work cell) My name was in the indictment. As a co-conspirator. I took your advice, and that\'s where it got me.', { if: 'earlRound' }],
      ['castillo', 'You ended that chase in the rain. Nobody remembers the chases we didn\'t have. I do.', { if: 'endChase' }],
      ['castillo', 'You chased two cars through a wet curve at sixty. We got lucky. Luck isn\'t a plan.', { if: 'chaseRain' }],
      ['castillo', 'You let her make her offer in front of two officers. That bribe was the count her lawyer couldn\'t argue with.', { if: 'vossHeard' }],
      ['castillo', 'Clean arrest. She asked for her mother before her lawyer. People are complicated.', { if: 'vossArrest' }],
      ['castillo', 'You watched her walk out. That\'s what six inches of open gate cost.', { if: 'vossWalked' }],
      ['castillo', 'You told her Haller would talk. He didn\'t. Don\'t promise people things about other people.', { if: 'vossWarned' }],
      ['castillo', 'Every time I asked what it meant, you told me why, with things you\'d found. Not once on a feeling.', { if: ['sClue0', 'sClue1', 'sClue2'] }],
      ['castillo', 'A staged crash, a ring, the billing, Voss. You called each one before the paper did.', { if: ['sSaid0', 'sSaid1', 'sSaid2', 'sSaid3'] }],
      ['tito', '(on your work cell) The collar receipt was in the indictment. They gave me the injury before the crash. Everybody laughed. Not in a good way.', { if: 'braceReceipt' }],
      ['castillo', 'You called it at the metal detectors and you had reasons. Write that down somewhere.', { if: ['sSaid4', 'sClue4'] }],
      ['castillo', 'The report is what happened. Everything else is a story somebody wants to sell you.'],
      ['@think', 'Short black stripe from the bus. Clean pavement under the sedan. It was always right there.']], reward: { rp: 500, loot: 'l' } }
  ] }
];

const LOOK = { name: 'Lena Voss', icon: '\u{1f6fb}', role: 'Voss Towing', look: CAST.voss.look, skin: CAST.voss.skin, sex: 'f' };
const MEET = [
  { k: 'coffee', due: (st) => st(1) >= 2 && st(4) < 3,
    radio: 'Orange tow truck parked at {at}, engine running. Castillo says it\'s Voss. Keep it civil. No stop.',
    say: [['narr', 'She\'s leaning on the wrecker\'s fender with two coffees and a box of donuts from Tía Bea\'s.'],
      ['voss', 'Officer! I brought the good donuts. My drivers say you\'re the one asking questions.'],
      ['voss', 'Ask me anything. I\'ve got nothing to hide and a scanner that never sleeps.']],
    ch: [{ t: '"Got a minute to talk?"', set: 'vsAsk', good: 1, reply: [['voss', 'For you? Ten. Ask away.'], ['voss', 'How am I first? I listen. I know the corners. My grandfather taught me where cars crash.']],
        note: 'Talked with Lena Voss at {at}, consensual. Says she knows "the corners where cars crash."', cas: ['She just told you she knows the corners. Write that sentence down exactly.', 4] },
      { t: 'Order her to move the truck', set: 'vsOrder', reply: [['voss', 'It\'s a legal spot, officer. I measured. I always measure.']], note: 'Lena Voss at {at}. Ordered her to move a legally parked truck. She refused, correctly.', cas: ['You can\'t order a legal truck to move. She knows the law better than you did today.', -3] },
      { t: 'Take a donut and say thanks', set: 'vsDonut', reply: [['voss', 'There you go. Everybody needs a friend with a tow truck.']], note: 'Lena Voss at {at} gave me a donut. I took it.', cas: ['A donut from somebody in your case. Throw it out and write it up.', -4] }],
    bye: [['voss', 'Drive safe, officer. It\'s supposed to rain.'], ['narr', 'She pulls out without signaling. Then, after a second, she signals.']] },
  { k: 'dad', due: (st) => st(3) >= 1 && st(4) < 3, nocar: true,
    radio: 'Caller says a woman in an orange jacket is sitting on the curb at {at}, looking at an empty lot. Matches Voss.',
    say: [['narr', 'No truck. She\'s on the curb outside a lot with a FOR LEASE sign, turning her keys over in her hand.'],
      ['voss', 'This was Voss Towing. Three trucks and my father in a lawn chair with a radio.'],
      ['voss', 'A company from Atlanta bid two dollars less a tow. The city took it. He never got up out of the chair after that.']],
    ch: [{ t: '"I\'m sorry about your father."', set: 'vsSorry', good: 1, reply: [['voss', '...He would have liked you. He liked people who asked about other people.']], note: 'Lena Voss at {at}: her father lost Voss Towing\'s city contract in 2009.', cas: ['You let her talk about her father. That\'s how you learn why somebody does what they do.', 3] },
      { t: '"Tell me about Tito Marsh."', set: 'vsPush', reply: [['voss', 'Tito\'s family. We take care of family. Talk to my lawyer about family.']], note: 'Lena Voss at {at}. Asked about Tito Marsh; referred me to counsel.', cas: ['She\'s represented now. Questions about the case go through her lawyer.', -2] },
      { t: 'Sit down on the curb and wait', set: 'vsSit', good: 1, reply: [['voss', 'Being first is the only thing that keeps you alive in towing. First, or nothing.']], note: 'Lena Voss at {at}: "First, or nothing."', cas: ['First, or nothing. That\'s her whole case in three words.', 4] }],
    bye: [['narr', 'She stands, brushes off her jeans, and walks away without looking back at the lot.']] },
  { k: 'light', due: (st) => st(4) >= 1 && st(4) < 3,
    radio: 'Orange wrecker stopped at {at}. Voss. Driver asked which unit is yours.',
    say: [['narr', 'Red light. Her wrecker rolls up beside your car. The window comes down.'],
      ['voss', 'Courthouse tomorrow? I\'ll be early. I\'m always first.']],
    ch: [{ t: '"I know."', set: 'vsKnow', reply: [['voss', 'Ha. Yeah. You do.']], note: 'Voss at {at}, at a light: "I\'m always first."', cas: ['Fine. Don\'t give her anything else.', 1] },
      { t: 'Say nothing and wait for the light', set: 'vsQuiet', good: 1, reply: [['narr', 'You give her nothing. The light turns. She waits for you to go first.']], note: 'Voss at {at}, at a light. Did not engage.', cas: ['Good. She let you go first. Ask yourself why.', 3] }],
    bye: [['narr', 'She turns toward the river. No signal.']] }];
const LETTER = (f) => f.yardWarrant ? [['narr', 'Roll call. An envelope in your box. County Jail. Block letters.'],
  ['voss', 'Officer. They don\'t let us have scanners in here. I keep listening for one anyway.'],
  f.vsSorry ? ['voss', 'You said you were sorry about my father. I told my mother that on the phone. She cried.'] : ['voss', 'You never asked about the lot on Bay. Nobody does. It\'s still empty.'],
  ['beat', { ms: 1600 }], ['voss', 'Tell Tito I hope the job at Rusty\'s is good. I mean that. Family is family. - L.V.'],
  ['choice', [{ t: 'Log the letter and tell your sergeant', las: 'logged', good: 1 }, { t: 'Keep the letter in your locker', las: 'kept' }, { t: 'Write her back to close the loop', las: 'wrote' }]]]
  : [['narr', 'Roll call. An envelope in your box. Voss Towing letterhead, a little crooked.'],
    ['voss', 'Congratulations on graduating, Officer. When you\'re on patrol and you need a tow, call me. I\'ll be first.'],
    ['beat', { ms: 1600 }], ['voss', 'I always am. - L.V.'],
    ['choice', [{ t: 'Log the letter and tell your sergeant', las: 'logged', good: 1 }, { t: 'Keep the letter in your locker', las: 'kept' }, { t: 'Write back and turn it down', las: 'wrote' }]]];
const LETTER_END = { logged: [['castillo', 'In the file. Every time. Thank you.'], ['beat', { ms: 1400 }], ['castillo', '(reading it) She signs her initials like a work order.']],
  kept: [['narr', 'Two days later Castillo asks if anything came for you from Voss.'], ['castillo', 'Anything she sends gets logged. Bring it in.']],
  wrote: [['castillo', 'You don\'t write back. Not even to say no. Her lawyer reads it first.'], ['castillo', 'Log it. I\'ll tell the State Attorney.']] };
export const RIVAL = { id: 'voss', LOOK, MEET, LETTER, LETTER_END, kicker: 'LENA VOSS', icon: '\u{1f6fb}', award: 'handled Voss',
  teaser: (k) => (k === 'coffee' ? 'An orange tow truck has been parked on your beat. Nobody called a tow.' : k === 'dad' ? 'Somebody in an orange jacket keeps sitting outside an empty lot on Bay.' : 'The orange wrecker again. It was at the courthouse before sunrise.'),
  letterTeaser: 'An envelope came for you. The handwriting looks like a work order.' };

export const CASE = { title: 'STAGED', qs: [
  ['skid', 'What did the pavement under the sedan show?', /no skid marks from the sedan/i, 1, 'No skid marks from the sedan: it never braked hard. It braked on purpose.'],
  ['card', 'What did the "injured" driver hand the paramedic?', /Meridian Wellness Clinic/, 1, 'A card for Meridian Wellness Clinic, the same card in three other pockets that month.'],
  ['note', 'What was written on the sticky note on Earl\'s clipboard?', /ADD FRAME LABOR/, 2, 'ADD FRAME LABOR, in the adjuster\'s handwriting.'],
  ['corner', 'What did the SUV driver tell the kid at the pump?', /Main and Fourth, nine-fifteen/i, 2, '"Left lane, Main and Fourth, nine-fifteen." Like a delivery.'],
  ['three', 'What three injuries did every passenger have?', /neck strain, back strain, a headache/i, 3, 'Neck strain, back strain and a headache. Real crashes are a mess.'],
  ['list', 'What was taped to the dash of the marina wrecker?', /list of crash corners/i, 3, 'A list of crash corners, seen in plain view from the public dock.'],
  ['first', 'Why did Voss always arrive first?', null, 0, ''],
  ['atlanta', 'Who took her father\'s city contract in 2009?', null, 0, '']] };

export const MEMORY = {
  walt: [['flag:sawSwoop', 'You wrote down the cut-in. Thirty-two years on Route 9 next month. I tell new drivers about you.'], ['flag:tookWord', 'The points came off eventually. Took a supplement. Next time, write the whole thing the first time.']],
  tasha: [['flag:sawSwoop', 'People in pain look at what hit them first. You listened. Most cops don\'t.']],
  earl: [['flag:earlLog', 'Still keep a log. Every phone call. My wife thinks I\'ve gone strange. I\'ve gone careful.'], ['flag:earlRound', 'You told me to take the work. I did. Look where it got me.']],
  mo: [['main:1', 'The two cars don\'t come anymore. I sell more coffee. Funny how that works.']],
  sam: [['flag:samProper', 'Two weeks for the run reports. They held. My captain shook your hand, remember?'], ['flag:samFavor', 'I almost lost my job over those copies. Don\'t ask me for that again.']],
  hal: [['main:2', 'The orange wrecker\'s gone from my boat ramp. Good riddance. It never towed a boat.']],
  rusty: [['flag:yardWarrant', 'You stood on my crate instead of my fence. I respect that. Tito\'s a good worker, by the way.'], ['flag:yardWalk', 'You went through her gate. Her lawyer called me as a witness. I said I didn\'t see anything. I saw everything.']],
  dee: [['flag:endChase', 'You let that kid go in the rain and he drove himself to the station. Smart.'], ['flag:chaseRain', 'You took that curve at sixty in the rain. I saw. Don\'t do that.']],
  hattie: [['main:4', 'Forty-one claims. I still count twice.']]
};

export const SWAP = [[/a gray sedan with no hubcaps/gi, 'a silver sedan with a crumpled trunk'], [/the gray sedan/g, 'the silver sedan'], [/The gray sedan/g, 'The silver sedan'], [/gray sedan/gi, 'silver sedan'], [/Lassiter/g, 'Voss']];
export const HIDE = [];

export function ENDING(f) {
  const tito = f.titoTalk ? ' Tito testified and works at Rusty\'s now.' : f.titoPress ? ' Tito took a plea and never said a word.' : '';
  if (f.yardWarrant && f.titoTalk) return { title: 'Totaled', text: 'Voss got six years, Haller lost his license, and the ring is done. Walt still drives Route 9.' + tito };
  if (f.yardWarrant) return { title: 'Fender Bender', text: 'Without a witness from inside, Voss got eighteen months. The clinic closed. The corners got quieter for a while.' + tito, hint: 'Somebody inside the ring wanted out. Talked to, not pressed, he might have said so.' };
  return { title: 'Write-Off', text: 'The yard was searched without a warrant, and the ledger went with it. Voss walked. The ring found a new clinic within a month.' + tito, hint: 'The yard was never going anywhere. A warrant first, and the ledger holds up.' };
}

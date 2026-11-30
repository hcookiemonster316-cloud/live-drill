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
    bio: 'Nineteen. Owes Voss Towing for a car he wrecked last year. Pays it off one crash at a time.' }
};

export const LORE_OUT = ['graysedan', 'lassiter'];
export const LORE = [
  { id: 'swoop', title: 'Swoop and Squat', when: 'ch1', text: 'A staged crash takes two cars. The "swoop" car cuts in front of a target and slows; the "squat" car pulls in ahead and slams its brakes. The target rear-ends the squat car and is at fault on paper. Then come the passengers, the clinic, the lawyer and the tow.' },
  { id: 'vosstow', title: 'Voss Towing', when: 'ch3', text: 'Founded 1971 by Arturo Voss with one wrecker and a CB radio. Lost its city rotation contract in 2009. Got it back in 2021, when its trucks started arriving at crashes before anyone called them.' }
];

export const CHAPTERS = [
  { d: 0, title: 'First on Scene', sub: 'Central District · Unit 1–2 · Inspection and Observation', steps: [
    { at: 'Patrol HQ', inside: true, goal: 'Report to Sgt. Castillo inside Patrol HQ', who: 'castillo', say: [
      ['castillo', 'Castillo. You\'re mine for the term. Sit.'],
      ['castillo', 'Before you ever write a crash report, understand this: the report is what happened. Not what anybody says happened.'],
      ['@think', 'That sounds obvious. She said it like it isn\'t.'],
      ['castillo', 'Show me you know how to look at a car before you look at a driver.']], quiz: { les: 0, n: 2 },
      after: [['castillo', 'Good. Crash at Founders Plaza, a city bus and a sedan. Walt\'s bus. Go.']] },
    { at: 'Founders Plaza', goal: 'Work the bus crash at Founders Plaza', who: 'walt', npc: 'walt', say: [
      ['narr', 'Route 9 sits nose-to-bumper with a silver sedan. A dent in the sedan\'s trunk, a crack in the bus grille. The sedan\'s driver is already holding his neck.'],
      ['walt', 'He cut in from the left lane and stood on his brakes. For nothing. No light, no dog, nothing.'],
      ['walt', 'Thirty-one years and I\'ve never had a crash. I\'m going to lose my route over this.'],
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
      ['@think', 'Five minutes after a crash nobody called in. That\'s a good scanner.']], quiz: { les: 2, n: 2 } },
    { at: 'Downtown Transit Center', inside: true, goal: 'Ask Tasha about the injured driver', who: 'tasha', npc: 'tasha', say: [
      ['tasha', 'I was at the stop when it happened. Twenty-two years in an ER. Let me tell you what I saw.'],
      ['tasha', 'He grabbed his neck before he looked at the bus. People in pain look at what hit them first.'],
      ['tasha', 'And the card he handed the paramedic? Meridian Wellness Clinic. I\'ve seen that card in three other pockets this month.'],
      ['narr', 'She hands you a copy she made with her phone. A white card, a blue cross, an address over a dentist.']], quiz: { les: 3, n: 2 } },
    { at: 'Records', inside: true, goal: 'Run the sedan and the clinic at Records', who: 'navarro', say: [
      ['navarro', 'The sedan has been in four rear-end crashes in two years. Always the car in front. Always a passenger with a neck injury.'],
      ['navarro', 'Every one was towed by Voss. Every passenger was treated at Meridian Wellness.'],
      ['navarro', 'I made a chart. Sorry. I like charts.']] },
    { at: 'Patrol HQ', inside: true, goal: 'Report back to Sgt. Castillo at HQ', who: 'castillo', say: [
      ['castillo', 'Four crashes, one car, one clinic, one tow company. That isn\'t bad luck.'],
      ['castillo', 'You wrote what you saw. That report just kept a thirty-year bus driver on his route.', { if: 'sawSwoop' }],
      ['castillo', 'You wrote it as a rear-end. Walt gets the points, and the clinic gets a clean report to bill against.', { if: 'tookWord' }], ['castillo', 'Fix it with a supplement. Today.', { if: 'tookWord' }],
      ['castillo', 'You asked Voss who called her. She didn\'t like that. Good.', { if: 'askedVoss' }],
      ['castillo', 'You let a tow nobody called take the evidence away. The sedan is in her yard now, not ours.', { if: 'letVoss' }],
      ['castillo', 'Pass the District Final Call. Then Eastside. Big Earl fixed two of those four cars.']], reward: { rp: 150, loot: 'u' } }
  ] },
  { d: 1, title: 'Round Up', sub: 'Eastside · Unit 2 · Roads, Weather and Crash Avoidance', steps: [
    { at: 'Substation', inside: true, goal: 'Meet Castillo at the Eastside Substation', who: 'castillo', say: [
      ['castillo', 'Insurance fraud needs a body shop that writes big numbers. Earl\'s shop wrote two of them.'],
      ['castillo', 'I\'ve known Earl fifteen years. Go anyway. Especially because I know him.']] },
    { at: 'Big Earl\'s Auto', inside: true, goal: 'Ask Big Earl about the estimates', who: 'earl', npc: 'earl', say: [
      ['narr', 'Earl is under a pickup. He slides out when he sees the uniform and doesn\'t get up right away.'],
      ['earl', 'Adjuster named Kip. Says the claims come in "pre-approved," and if I write them up generous, I get the next twenty cars.'],
      ['earl', 'Twenty cars is my whole winter. I wrote two. I didn\'t like it.'],
      ['narr', 'There\'s a sticky note on his clipboard in somebody else\'s handwriting: ADD FRAME LABOR.'],
      ['choice', [
        { t: '"Write down every call from Kip. Dates, times. Starting now."', set: 'earlLog', npc: { earl: 1 }, reply: [['earl', 'A log. Okay. I can keep a log.'], ['narr', 'He peels the sticky note off and puts it in an envelope, very carefully, like it might bite.']] },
        { t: '"Keep your head down. Take the work."', set: 'earlRound', reply: [['earl', 'That\'s... not what I thought a cop would say.'], ['@think', 'It\'s not what a cop should say.']] }]]], quiz: { les: 4, n: 2 } },
    { at: 'Eastgate Motel', goal: 'Find the squat car\'s driver at the Eastgate Motel', who: 'tito', say: [
      ['narr', 'Room 14. A kid opens the door on the chain. He\'s maybe nineteen and hasn\'t slept.'],
      ['tito', 'I didn\'t do anything. The bus hit me. That\'s what it says.'],
      ['narr', 'Behind him, a bag packed by the door. A neck brace on the bed, still in the plastic.'],
      ['@think', 'The brace isn\'t even open. He doesn\'t need it. He needs to leave.'],
      ['choice', [
        { t: '"You\'re not in trouble with me today. Who told you where to brake?"', set: 'titoTalk', npc: { tito: 1 }, reply: [['tito', '...I can\'t. She\'ll... I owe her for the car. Four more and I\'m clear.'], ['narr', 'He closes the door. Slowly. Not all the way.']] },
        { t: '"Fraud is a felony. Talk now or go to jail."', set: 'titoPress', reply: [['narr', 'The door shuts. The chain rattles. Ten minutes later, the room is empty and the bag is gone.']] }]]], quiz: { les: 5, n: 2 } },
    { at: 'Fuel Depot', inside: true, goal: 'Ask Sami what he saw at the pumps', who: 'mo', npc: 'mo', say: [
      ['mo', 'Two cars fuel up here every morning before rush hour. Same two. Silver sedan, black SUV. They pay cash and they never buy coffee.'],
      ['mo', 'Last week the SUV driver told the kid in the sedan, "Left lane, Main and Fourth, nine-fifteen." Like a delivery.'],
      ['narr', 'Sami\'s camera covers pump three. He offers you the footage on a thumb drive.']], quiz: { les: 7, n: 2 } },
    { at: 'Substation', inside: true, goal: 'Report back to Castillo at the Substation', who: 'castillo', say: [
      ['castillo', 'A swoop car, a squat car, a time and a place. That\'s a plan, not an accident.'],
      ['castillo', 'Earl\'s keeping a log. That log will matter more than anything he says out loud.', { if: 'earlLog' }],
      ['castillo', 'You told a witness to keep committing fraud to keep his business. If that\'s ever read in court, Earl goes down with them.', { if: 'earlRound' }],
      ['castillo', 'The kid didn\'t talk, but he didn\'t run. That door wasn\'t shut all the way.', { if: 'titoTalk' }],
      ['castillo', 'The kid\'s gone. Scared people run. You made him scared of the wrong person.', { if: 'titoPress' }],
      ['castillo', 'Pass the District Final Call. Riverside next. The next staged crash will be in the rain. They like rain.']], reward: { rp: 200, loot: 'u' } }
  ] },
  { d: 2, title: 'Same Three Injuries', sub: 'Riverside · Unit 3 · Handling and Steering', steps: [
    { at: 'Willow Street', goal: 'Respond to the crash on Willow Street in the rain', who: 'castillo', say: [
      ['narr', 'Rain on the windshield. A delivery van has rear-ended a black SUV on Willow. Three passengers out of the SUV, all holding their necks. The van driver is crying.'],
      ['narr', 'An orange tow truck is already parked half a block up, lights off, waiting.'],
      ['@think', 'They didn\'t even wait for the rain to stop. They waited for it to start.'],
      ['castillo', 'Work it like any crash. Measure, photograph, statements. Then we talk about the tow truck.']], quiz: { les: 9, n: 2 } },
    { at: 'Fire Station 3', inside: true, goal: 'Ask Firefighter Sam about the EMS runs', who: 'sam', npc: 'sam', say: [
      ['sam', 'We\'ve run eleven of these this year. Every passenger has the same three things: neck strain, back strain, a headache.'],
      ['sam', 'Real crashes don\'t look like that. Real crashes are a mess. A wrist, a knee, glass in somebody\'s hair.'],
      ['sam', 'I can pull our run reports for you. Or you can request them the slow way.'],
      ['choice', [
        { t: 'Request them through the department\'s records process', set: 'samProper', npc: { sam: 1 }, reply: [['sam', 'Slow way it is. Two weeks. They\'ll hold up, though.'], ['narr', 'The request goes in with a case number. Two weeks later, a stamped envelope.']] },
        { t: '"Slip me copies tonight."', set: 'samFavor', reply: [['sam', '...Yeah. Okay. Don\'t tell anyone where you got them.'], ['@think', 'Medical records. Off the books. That is going to come up.']] }]]], quiz: { les: 11, n: 2 } },
    { at: 'Riverside Marina', goal: 'Find out why a Voss truck is at the marina', who: 'hal', npc: 'hal', say: [
      ['hal', 'Voss keeps a second wrecker here, by the boat ramp. Says it\'s for boats. It\'s never towed a boat.'],
      ['hal', 'It\'s got a police scanner in it and a list of crash corners taped to the dash.'], ['hal', 'I saw it when I walked by. Didn\'t open anything.'],
      ['narr', 'Through the window, plain as day from the dock: a laminated list. MAIN & 4TH. WILLOW & BAY. GATOR GAS.']], quiz: { les: 13, n: 2 } },
    { at: 'Substation', inside: true, goal: 'Report back to Castillo at the Riverside Substation', who: 'castillo', say: [
      ['castillo', 'A list of corners on a tow truck dash, seen from a public dock. That\'s plain view. That\'s ours.'],
      ['castillo', 'Sam\'s records came the slow way. Stamped, logged, clean.', { if: 'samProper' }],
      ['castillo', 'Sam\'s records came in a grocery bag. Any lawyer will ask how. And Sam could lose his job.', { if: 'samFavor' }],
      ['castillo', 'Pass the District Final Call. Industrial Park is where Voss keeps the cars between crashes.']], reward: { rp: 250, loot: 'r' } }
  ] },
  { d: 3, title: 'The Yard', sub: 'Industrial Park · Unit 3 · Braking, Cornering and Backing', steps: [
    { at: 'Rusty\'s Scrap & Salvage', goal: 'Ask Rusty about the yard next door', who: 'rusty', npc: 'rusty', say: [
      ['rusty', 'Voss rents the back lot from me. I don\'t ask. She pays in cash and on time.'],
      ['rusty', 'Funny thing. She buys bumpers with the dents already in them. Who buys a dented bumper?'],
      ['narr', 'From Rusty\'s side of the fence you can see a row of sedans, all silver, all with crumpled trunks.']], quiz: { les: 17, n: 3 } },
    { at: 'Rusty\'s Scrap & Salvage', goal: 'Decide how to look at the Voss yard', who: 'castillo', say: [
      ['narr', 'The Voss gate is open six inches. A chain hangs loose. Inside, a car with a fresh dent and a bag of neck braces on the hood.'],
      ['castillo', 'Gate\'s open. Nobody\'s here. Your call, cadet. Think before you take a step.'],
      ['choice', [
        { t: 'Photograph from Rusty\'s side and get a warrant', set: 'yardWarrant', reply: [['narr', 'Rusty lets you stand on a crate. You photograph everything you can see from his lot. The warrant is signed by dinner.'], ['castillo', 'Everything you shot from here is plain view. Everything inside is now ours too.']] },
        { t: 'Slip through the open gate and look', set: 'yardWalk', reply: [['narr', 'You squeeze through. The braces, the dents, a ledger of dates and corners on a desk in the shed.'], ['castillo', 'An open gate isn\'t an invitation. Out. Now.'], ['castillo', 'That ledger is fruit of an illegal search. You just found the best evidence in the case and made it useless.']] }]]], quiz: { les: 18, n: 3 } },
    { at: 'Big Rig Truck Stop', goal: 'Respond when Tito runs at the truck stop', who: 'dee', npc: 'dee', say: [
      ['velvet', '(over the radio) Units in Industrial, a young man in a silver sedan is fleeing a black SUV at the truck stop.'], ['velvet', 'SUV driver is chasing him. Raining hard.'],
      ['dee', 'That kid tore out of here like his life depended on it. SUV right behind him.'],
      ['choice', [
        { t: 'Pursue both vehicles through the rain', set: 'chaseRain', reply: [['narr', 'Wet asphalt, a sixty-mile curve. The SUV spins out. Tito\'s sedan clips a guardrail. You come within a car length of the same rail.'], ['castillo', 'Everybody lived. That\'s luck, not policy. We terminate in this.']] },
        { t: 'Terminate, broadcast both plates and directions', set: 'endChase', reply: [['narr', 'You back off and call it. Ramos boxes the SUV at the bridge. Tito pulls into the substation lot himself, shaking.'], ['tito', 'I didn\'t know where else to go.']] }]]], quiz: { les: 17, n: 2 } },
    { at: 'Substation', inside: true, goal: 'Talk to Tito at the Substation', who: 'tito', say: [
      ['tito', 'You were nice to me at the motel. I remembered that.', { if: 'titoTalk' }],
      ['tito', 'You yelled at me at the motel. ...I\'m here anyway. I don\'t have anywhere else.', { if: 'titoPress' }],
      ['tito', 'Her guy in the SUV said I was done driving. He didn\'t mean I was free.'],
      ['narr', 'He sets a phone on the table. Texts from LENA: corners, times, how hard to brake. Forty of them.'],
      ['tito', 'I\'ll say it. In court. If somebody gets me a lawyer.', { if: 'titoTalk' }],
      ['tito', 'Here\'s the phone. I\'m not saying anything. I want a lawyer.', { if: 'titoPress' }],
      ['castillo', 'Pass the District Final Call. Then Justice Row.']], reward: { rp: 300, loot: 'r' } }
  ] },
  { d: 4, title: 'Totaled', sub: 'Justice Row · Unit 4 · Lights and Sirens', steps: [
    { at: 'Substation', inside: true, goal: 'Meet Castillo at the Justice Row Substation', who: 'castillo', say: [
      ['castillo', 'Warrants for Voss and Haller. Fraud, conspiracy, and the SUV driver for aggravated assault.', { if: 'yardWarrant' }],
      ['castillo', 'A warrant for Haller and the SUV driver. Not Voss. The yard was searched without one, and the ledger is gone.', { unless: 'yardWarrant' }],
      ['@think', 'A crate on Rusty\'s side of the fence. That was the case.', { if: 'yardWarrant' }],
      ['@think', 'Six inches of open gate. That was the case.', { unless: 'yardWarrant' }]] },
    { at: 'Clerk of Court', inside: true, goal: 'Pull the claim filings from Clerk Hattie', who: 'hattie', npc: 'hattie', say: [
      ['hattie', 'Forty-one civil claims in two years. Same law firm, same clinic, same tow company. Same three injuries.'],
      ['hattie', 'Forty-one. I counted twice, honey. I always count twice.']], quiz: { les: 19, n: 2 } },
    { at: 'County Courthouse', inside: true, goal: 'Find Lena Voss at the County Courthouse', who: 'voss', say: [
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
      ['ramos', 'And Voss is downstairs asking for a phone call to her mother. I gave it to her. Everybody gets the call.', { if: 'yardWarrant' }]], quiz: { les: 20, n: 3 } },
    { at: 'Justice Plaza', goal: 'Meet everybody at Justice Plaza', who: 'castillo', say: [
      ['narr', 'A week before graduation. The depot clock is five minutes slow. Castillo has two coffees and gives you the worse one.'],
      ['castillo', 'Tito testified. Probation, and a job at Rusty\'s that pays in a paycheck. Voss got six years.', { if: 'titoTalk', unless: 'yardWalk' }],
      ['castillo', 'Without the yard, Voss walked. Haller lost his license. The ring just found a new clinic.', { if: 'yardWalk' }],
      ['castillo', 'Tito kept quiet and took a plea. Without him, Voss got eighteen months.', { if: 'titoPress', unless: 'yardWalk' }],
      ['castillo', 'Sam\'s run reports were thrown out. How you got them mattered more than what they said.', { if: 'samFavor' }],
      ['walt', '(on your work cell) Route 9 still has me on it. Thirty-two years next month. Your report did that.', { if: 'sawSwoop' }],
      ['walt', '(on your work cell) They cleared the points, finally. Took a supplement and a lot of paperwork. Thanks for fixing it.', { if: 'tookWord' }],
      ['earl', '(on your work cell) My log put Kip in a cell next to Haller. I sleep fine now.', { if: 'earlLog' }],
      ['earl', '(on your work cell) My name was in the indictment. As a co-conspirator. I took your advice. Remember that.', { if: 'earlRound' }],
      ['castillo', 'You ended that chase in the rain. Nobody remembers the chases we didn\'t have. I do.', { if: 'endChase' }],
      ['castillo', 'You chased two cars through a wet curve at sixty. We got lucky. Luck isn\'t a plan.', { if: 'chaseRain' }],
      ['castillo', 'You let her make her offer in front of two officers. That bribe was the count her lawyer couldn\'t argue with.', { if: 'vossHeard' }],
      ['castillo', 'Clean arrest. She asked for her mother before her lawyer. People are complicated.', { if: 'vossArrest' }],
      ['castillo', 'You watched her walk out. That\'s what six inches of open gate cost.', { if: 'vossWalked' }],
      ['castillo', 'You told her Haller would talk. He didn\'t. Don\'t promise people things about other people.', { if: 'vossWarned' }],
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
      { t: 'Say nothing and wait for the light', set: 'vsQuiet', good: 1, reply: [['narr', 'You give her nothing. The light turns. She waits for you to go first.']], note: 'Voss at {at}, at a light. Did not engage.', cas: ['Good. She let you go first. Think about that.', 3] }],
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

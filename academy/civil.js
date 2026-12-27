// Refusal is a real answer (journey rec 75), and a tip that's an attempt to use you (rec 87). Once you know a district,
// somebody there asks for something that isn't police work: a barber's chair renter who walked off with the clippers,
// a neighbor's legal camper "reported" a fifth time, a boat held for an unpaid repair, an ex-partner's "tip" about a
// storage unit, a will that hasn't been through probate. Four answers written for that person: two lawful ways to say
// no (a referral that fits: small claims, a civil standby, mediation, probate, a question that shows the grudge), a
// brush-off, and the slip of taking a side with the badge (your file). What you said is kept, and the matters you didn't
// settle come back a couple of shifts later as a call on the radio, at the same place, worse for the brush-off and the
// slip; the call has its own four answers. The city remembers how it ended (district trust, the Gazette, a line).
// Data only: hooks2.js runs it, cliff.js reads the hooks.
const L = (sex, shirt, pants, hair, skin, x) => Object.assign({ sex, shirt, pants, hair, skin }, x || {});
const dsh = (S, d) => ((S.stat || {})['d' + d + 'shifts'] || 0), tot = (S) => ((S.stat || {}).shifts || 0);
const open = (d) => (S) => dsh(S, d) >= 2 && tot(S) >= 6;
const back = (ks) => (r) => !!r.c[0] && ks.indexOf(r.c[0].k) >= 0;
const bk = (r) => (r.c[0] || {}).k;
const NO = 'A civil matter';
export const CIVIL = [
  { id: 'cv0', d: 0, kind: 'civil', people: {
      moffett: { name: 'Lyle Moffett', icon: '💈', role: 'Owns Sharp Edges Barbershop', look: L('m', '#f8fafc', '#1f2937', '#111827', '#8d5a3b') },
      dante: { name: 'Dante Reyes', icon: '✂', role: 'Rented the second chair', look: L('m', '#334155', '#1f2937', '#1c1917', '#c68e63') } },
    beats: [
      { at: 'Sharp Edges Barbershop', cue: 'Lyle Moffett is asking for the officer on this beat, inside', icon: '💈', kick: 'A CIVIL MATTER · THE SECOND CHAIR', who: ['moffett'], start: open(0),
        set: () => [['moffett', 'Officer. My chair renter, Dante, walked out owing me two months.'], ['moffett', 'Took the good clippers too. Says they\'re his. They\'re not.'], ['moffett', 'He\'s at his cousin\'s place on Palmetto Row. Go arrest him.']],
        opts: () => [['Explain it\'s civil, and point him to small claims.', 'good', [['moffett', 'Small claims. (he wipes the chair, hard) For two months\' rent. Fine. Where?'], ['@think', 'The clerk\'s office in Justice Row. A form, a fee, a date.']], {}],
          ['Offer a civil standby while he asks for them back.', 'good', [['moffett', 'You\'d stand there? Not arrest him, just stand there. (he thinks) Saturday.']], {}],
          ['Tell him it\'s not police business, and leave.', 'mixed', [['moffett', 'Not police business. (he turns his back) Then whose is it?']], {}],
          ['Call Dante, and say he\'ll be jailed if he won\'t pay.', 'slip', [['narr', 'A debt isn\'t a crime. Threatening jail to collect one puts the badge on a side.']], {}, { what: 'Threatened arrest to collect a private debt.', out: 'Misuse of authority, counseled.' }]],
        hq: { q: { good: 'Lyle and Dante both want the same clippers. Who has the receipt?', mixed: 'Lyle Moffett says nobody will help him. Dante still has the clippers.', slip: 'Dante Reyes got a call from a cadet about jail. What will he do with it?' },
          up: 'Somebody taped a sign in Sharp Edges\' window: "Second chair for rent. Bring your own clippers."',
          a: (o) => ['Lyle filed in small claims. Dante countersued over a broken chair. The judge split it down the middle, and they complained about the judge together.', 'Lyle called the substation to set the standby for Saturday. Dante says he\'ll bring a receipt.', 'Lyle went to Palmetto Row himself. A neighbor there wrote down his truck\'s plate.', 'Dante told his cousin a cop threatened him with jail. His cousin knows a lawyer.'][o.k || 0] } },
      { at: 'Sharp Edges Barbershop', gap: 2, when: back([1, 2, 3]), cue: 'The call at Sharp Edges Barbershop, inside', icon: '📻', kick: 'A CIVIL MATTER · THE CALL BACK', who: ['moffett', 'dante'],
        radio: (r) => ['Sharp Edges Barbershop, a civil standby. The owner asked for you by name.', 'Sharp Edges Barbershop, two men shouting over a pair of clippers. The owner asked for you.', 'Sharp Edges Barbershop. A man there says an officer threatened him, and he wants that officer.'][bk(r) - 1],
        set: (S, r) => [[['narr', 'Saturday. Dante is at the second chair with a box. Lyle stands with his arms crossed.'], ['dante', 'I\'ve got the receipt. The clippers are mine. The cape is his.'], ['moffett', 'And my two months?']],
          [['narr', 'Sharp Edges, the door propped open. Dante and Lyle stand a foot apart, the clippers on the floor.'], ['moffett', 'You said it wasn\'t police business. Look at it now.'], ['dante', 'He came to my cousin\'s house. In front of the kids.']],
          [['narr', 'Sharp Edges. Dante has his phone out, recording. Lyle looks pleased with himself.'], ['dante', 'That\'s the one. You called me and said jail.'], ['moffett', 'So pay me, and nobody goes anywhere.']]][bk(r) - 1],
        opts: () => [['Separate them, and look at the receipt first.', 'good', [['dante', '(he holds it out) Bought them in March. My name, my card.'], ['moffett', '(he looks, and looks away) Fine. They\'re his.']], { trust: 2 }],
          ['Say the rent is for small claims, and write it out.', 'good', [['moffett', '(he takes the paper) Clerk of Court. A form, a fee. (he folds it) All right.']], { trust: 1 }],
          ['Hand the clippers to Lyle, since it\'s his shop.', 'slip', [['narr', 'You just decided who owns property in a civil dispute. That is a judge\'s call.']], {}, { what: 'Decided ownership of disputed property in a civil matter.', out: 'Taking sides in a civil dispute, counseled.' }],
          ['Tell them both to sort it out, and walk off.', 'mixed', [['dante', '(as you go) So nobody\'s going to do anything.']], {}]],
        end: { good: 'Sharp Edges has its second chair rented again, cash up front. Lyle waves when you pass.', mixed: 'Dante cuts hair on Second Street now. He tells his customers about the officer who walked out.', slip: 'Dante filed a complaint about the clippers. It is in your file, under his name.' },
        gz: ['Second Chair Rented Again', 'Sharp Edges Barbershop on Palmetto Row has both chairs going again. "Receipts," the owner says. "Keep your receipts."'] }] },
  { id: 'cv1', d: 1, kind: 'civil', people: {
      ostrander: { name: 'Carol Ostrander', icon: '🧺', role: 'Lives on Birch Lane', look: L('f', '#be185d', '#1f2937', '#a8a29e', '#f1c9a5', { glasses: true }) },
      kimura: { name: 'Walt Kimura', icon: '🚐', role: 'Owns the camper on Birch Lane', look: L('m', '#15803d', '#3f3f46', '#1c1917', '#d9a877') } },
    beats: [
      { at: 'Spin City Laundromat', cue: 'A woman from Birch Lane is waiting for the beat officer, inside', icon: '🧺', kick: 'A CIVIL MATTER · THE CAMPER', who: ['ostrander'], start: open(1),
        set: () => [['ostrander', 'You\'re the officer for Birch Lane? Good. My neighbor\'s camper.'], ['ostrander', 'It\'s abandoned. Leaking. Probably stolen. I\'ve called four times.'], ['@think', 'Four calls. Dispatch notes: registered, moved weekly, legally parked. A fence dispute last spring.']],
        opts: () => [['Ask what happened with the fence last spring.', 'good', [['ostrander', '(her mouth goes tight) That has nothing to do with it.'], ['ostrander', 'He put it six inches onto my side. The survey said so.'], ['@think', 'A fence and a grudge. The camper is how she gets back at him.']], {}],
          ['Explain the camper is legal, and name mediation.', 'good', [['ostrander', 'Mediation. With him. (she folds a towel very small) I\'ll think about it.']], {}],
          ['Run the camper\'s tag again, to keep her happy.', 'mixed', [['narr', 'The tag comes back the same as the last four times. She watches you, satisfied.']], {}],
          ['Promise to write the camper a ticket tonight.', 'slip', [['narr', 'A ticket on a legal camper, to settle a neighbor\'s grudge, uses the job on someone.']], {}, { what: 'Promised a citation without a violation, at a neighbor\'s request.', out: 'Misuse of authority, counseled.' }]],
        hq: { q: { good: 'Carol Ostrander\'s fence is six inches into a grudge. What will she do about the camper next?', mixed: 'You ran the camper a fifth time for Carol Ostrander. What will she want on the sixth?', slip: 'Carol Ostrander is waiting for a ticket on a legal camper. Walt Kimura doesn\'t know yet.' },
          up: 'Dispatch logged a fifth call about the camper on Birch Lane. Same caller.',
          a: (o) => ['Carol stopped calling about the camper. She called about the fence instead, and dispatch gave her the mediation center\'s number.', 'Carol went to the Eastside Community Center\'s mediation night. Walt came too. They argued for an hour and agreed on a surveyor.', 'Carol told the whole laundromat the police are "looking into" the camper. Walt Kimura heard it from the attendant.', 'Carol told Walt a ticket was coming. Walt has been waiting on his porch at night to see who writes it.'][o.k || 0] } },
      { at: 'Spin City Laundromat', gap: 2, when: back([2, 3]), cue: 'The call at Spin City Laundromat, inside', icon: '📻', kick: 'A CIVIL MATTER · FOUR TIRES', who: ['kimura'],
        radio: (r) => (bk(r) === 2 ? 'Spin City Laundromat, a vandalism report. Four tires let down on a camper on Birch Lane.' : 'Spin City Laundromat. A man from Birch Lane wants the officer who promised his neighbor a ticket.'),
        set: (S, r) => [['narr', 'Spin City Laundromat. Walt Kimura sits on a dryer with his camper keys in his fist.'], ['kimura', 'All four tires. Flat this morning. Carol was on her porch with her coffee.']].concat(bk(r) === 3 ? [['kimura', 'And she says an officer promised her a ticket on me. Was that you?']] : []),
        opts: () => [['Take his report, and ask who saw it happen.', 'good', [['kimura', 'Nobody saw. (he thinks) The Gas & Go camera points right at it.']], { trust: 2 }],
          ['Check the valve stems, and note what you find.', 'good', [['@think', 'All four valve cores are out. Let down, not cut. Small, and on purpose.']], { trust: 1 }],
          ['Knock on Carol\'s door, and accuse her outright.', 'mixed', [['kimura', '(he winces) You don\'t know it was her. Neither do I.']], {}],
          ['Tell him campers get bumped, and let it go.', 'mixed', [['kimura', 'Four tires, bumped. (he stares) Sure.']], {}]],
        end: { good: 'The Gas & Go camera had Carol\'s nephew at the camper at 2 a.m. Walt didn\'t press charges. He asked for a surveyor instead.', mixed: 'Walt moved the camper to a storage lot. Birch Lane is quiet, and Carol won.' } }] },
  { id: 'cv2', d: 2, kind: 'civil', people: {
      lavelle: { name: 'Curtis Lavelle', icon: '🚤', role: 'Owns a bass boat', look: L('m', '#b45309', '#3f3f46', '#78716c', '#e0b48f') },
      brack: { name: 'Earlene Brack', icon: '🔧', role: 'Fixes motors behind Hook, Line & Sinker', look: L('f', '#1e40af', '#1f2937', '#9ca3af', '#c68e63') } },
    beats: [
      { at: 'Hook, Line & Sinker', cue: 'A boat owner at the bait shop wants an officer, inside', icon: '🚤', kick: 'A CIVIL MATTER · THE BOAT', who: ['lavelle'], start: open(2),
        set: () => [['lavelle', 'Officer. Earlene in back has had my boat three weeks.'], ['lavelle', 'Says I owe her twelve hundred for the motor. It was supposed to be six.'], ['lavelle', 'It\'s my boat. That\'s theft, isn\'t it? Make her give it back.']],
        opts: () => [['Explain a shop can hold a boat for an unpaid bill.', 'good', [['lavelle', 'She can keep it? (he sits on a cooler) Then what do I do?'], ['@think', 'Pay under protest and sue, or settle the bill. A judge decides, not you.']], {}],
          ['Ask to see the written estimate, if he has one.', 'good', [['lavelle', '(he digs in his wallet) Six hundred, "parts may vary." (he reads it again) Oh.']], {}],
          ['Tell him to take it up with her, and walk off.', 'mixed', [['lavelle', 'With Earlene. (a short laugh) You haven\'t met Earlene.']], {}],
          ['Walk back, and tell Earlene to release the boat.', 'slip', [['narr', 'A mechanic\'s hold on a boat is lawful. Ordering it released takes his side with the badge.']], {}, { what: 'Ordered a repair shop to release property held for an unpaid bill.', out: 'Taking sides in a civil dispute, counseled.' }]],
        hq: { q: { good: 'Curtis Lavelle\'s boat sits behind the bait shop until somebody pays. Who gives first?', mixed: 'Curtis Lavelle is going to "take it up" with Earlene Brack. How?', slip: 'Earlene Brack let the boat go because a cadet said so. Who pays her now?' },
          up: 'Hook, Line & Sinker has a new sign on the repair bay: "Estimates in writing. No exceptions."',
          a: (o) => ['Lavelle paid under protest and filed in small claims. The judge gave him back four hundred. He still buys his bait from Earlene.', 'The estimate said "parts may vary." Lavelle and Earlene met at nine hundred. The boat went in the water Sunday.', 'Lavelle bought bolt cutters at River Market. The clerk remembered, because he asked which ones cut chain.', 'Earlene let the boat go. Lavelle towed it the same day and hasn\'t answered his phone since.'][o.k || 0] } },
      { at: 'Hook, Line & Sinker', gap: 2, when: back([2, 3]), cue: 'The call at Hook, Line & Sinker, inside', icon: '📻', kick: 'A CIVIL MATTER · THE BILL', who: ['brack', 'lavelle'],
        radio: (r) => (bk(r) === 2 ? 'Hook, Line & Sinker, a cut lock and a man hitching a boat trailer. The owner asked for you.' : 'Hook, Line & Sinker. The repair shop owner wants the officer who told her to release a boat.'),
        set: (S, r) => (bk(r) === 2 ? [['narr', 'Hook, Line & Sinker, after dark. A trailer backed up to the shop gate. A chain cut through.'], ['brack', 'He came for it with bolt cutters. My gate, my lock.'], ['lavelle', 'It\'s my boat. You said take it up with her.']]
          : [['narr', 'Hook, Line & Sinker. The repair bay is empty. Earlene has the invoice in her fist.'], ['brack', 'You told me to let it go. He towed it, and didn\'t pay a cent.'], ['lavelle', '(on speaker, from her phone) I don\'t owe you anything. The officer said so.']]),
        opts: (r) => (bk(r) === 2 ? [['Photograph the cut chain, and take her report.', 'good', [['brack', '(she holds up the lock) Twelve dollars. Write that down too.']], { trust: 2 }],
          ['Keep the boat where it is until the bill settles.', 'good', [['lavelle', '(he lets go of the hitch) Fine. What do I owe?'], ['brack', 'Nine hundred. I\'ll knock off three for the estimate.']], { trust: 2 }],
          ['Let him tow it away, since he owns the boat.', 'slip', [['narr', 'The hold is lawful, and the cut chain is a crime. Waving him through takes his side twice.']], {}, { what: 'Let property under a lawful repair hold be removed after a lock was cut.', out: 'Taking sides in a civil dispute, counseled.' }],
          ['Tell them both to cool off until morning.', 'mixed', [['brack', 'Until morning. (she stands in front of the trailer) I\'ll be right here.']], {}]]
          : [['Give her the steps to file in small claims.', 'good', [['brack', 'With the invoice and the estimate. (she smooths the paper) All right.']], { trust: 1 }],
          ['Own that you were wrong to order the release.', 'good', [['brack', '(a long look) Huh. A cop who says that. Write it down for me.']], { trust: 2 }],
          ['Tell her it\'s between her and Lavelle now.', 'mixed', [['brack', 'Now it is. (she tears the invoice off the pad) It wasn\'t, before you came.']], {}],
          ['Promise to make Lavelle come back and pay.', 'slip', [['@think', 'Twice now you have put the badge on one side of a bill.']], {}, { what: 'Promised to enforce a private debt.', out: 'Misuse of authority, counseled.' }]]),
        end: { good: 'Earlene\'s estimates are in writing now, signed both ways. She sends you a coffee from the bait shop window.', mixed: 'Earlene put a camera on the gate. It points at the parking lot, where cruisers pull in.' } }] },
  { id: 'cv3', d: 3, kind: 'civil', people: {
      dunphy: { name: 'Ray Dunphy', icon: '🌱', role: 'Mows lawns, used to have a partner', look: L('m', '#4d7c0f', '#3f3f46', '#a16207', '#f1c9a5') },
      sorensen: { name: 'Gil Sorensen', icon: '🔒', role: 'Rents unit 31 at Lock-It Storage', look: L('m', '#0f766e', '#1f2937', '#d1d5db', '#e0b48f') } },
    beats: [
      { at: 'The Lunch Pail', cue: 'A man at the counter says he has a tip for you, inside', icon: '🌱', kick: 'A CIVIL MATTER · THE TIP', who: ['dunphy'], start: open(3),
        set: () => [['dunphy', 'You want a real tip? Gil Sorensen. Lock-It Storage, unit 31.'], ['dunphy', 'He\'s got a trailer full of stolen equipment in there. Mowers. Blowers.'], ['narr', 'He knows the unit, the brand of every mower, and the day Gil goes there. A lot for a tip.']],
        opts: () => [['Ask him how he knows what\'s in the unit.', 'good', [['dunphy', '(he stirs his coffee a long time) We were partners. Dunphy and Sorensen Lawn.'], ['dunphy', 'He kept the trailer when we split. Half of it\'s mine.']], {}],
          ['Ask if he and Gil were in business together.', 'good', [['dunphy', 'Were. (he sets the spoon down) County court, next month. Half that trailer\'s mine.']], {}],
          ['Run Gil\'s name, and see what comes back.', 'mixed', [['@think', 'Gil Sorensen: no record. A business license, lapsed in March. Co-owner: R. Dunphy.']], {}],
          ['Head to Lock-It, and ask them to open unit 31.', 'slip', [['narr', 'A man\'s storage unit, on an ex-partner\'s word. No warrant, no consent, a grudge for a reason.']], {}, { what: 'Sought to search a storage unit on a business rival\'s tip, without consent or a warrant.', out: 'Unlawful search attempt, counseled.' }]],
        hq: { q: { good: 'Ray Dunphy\'s tip was a business split with a trailer in it. Will he wait for the judge?', mixed: 'Gil Sorensen came back clean, and Ray Dunphy watched you run him. What does Ray do next?', slip: 'The Lock-It manager remembers an officer asking about unit 31. So will Gil Sorensen.' },
          up: 'The Lock-It Storage office posted a new rule: "No unit opened without the renter. Ever."',
          a: (o) => ['Ray told the county court about the trailer, and the judge set it for next month. Ray has stopped telling people it\'s stolen.', 'Ray brought the partnership papers to his lawyer. Gil\'s lawyer called back the same day. They are talking, through lawyers.', 'Ray took "no record" to mean nobody would stop him. He bought new bolt cutters at the truck stop.', 'The manager told Gil an officer asked about his unit. Gil asked for the officer\'s name.'][o.k || 0] } },
      { at: 'Lock-It Storage', gap: 2, when: back([2, 3]), cue: 'The call at Lock-It Storage, inside', icon: '📻', kick: 'A CIVIL MATTER · UNIT 31', who: ['sorensen', 'dunphy'],
        radio: (r) => (bk(r) === 2 ? 'Lock-It Storage, a man cutting a lock on unit 31. The renter is on his way.' : 'Lock-It Storage. The renter of unit 31 wants the officer who asked to open it.'),
        set: (S, r) => (bk(r) === 2 ? [['narr', 'Lock-It Storage, row C. Unit 31 open, bolt cutters on the floor. Ray Dunphy has a hand on the trailer hitch.'], ['dunphy', 'Half of it\'s mine. You ran his name. You saw.'], ['sorensen', '(out of breath) That\'s my unit. My lock.']]
          : [['narr', 'Lock-It Storage. Gil Sorensen waits at the office counter with the manager.'], ['sorensen', 'She says an officer asked to open my unit. On Ray\'s say-so.'], ['dunphy', '(from the doorway) Just open it, and settle it.']]),
        opts: (r) => (bk(r) === 2 ? [['Stop the hitch, and separate the two of them.', 'good', [['dunphy', '(he steps back from the trailer) Fine. Fine.']], { trust: 2 }],
          ['Ask the office for the unit\'s rental contract.', 'good', [['narr', 'The contract is in Gil\'s name alone. Whatever Ray owns inside, a judge will say.']], { trust: 1 }],
          ['Let Ray take his half, and Gil keep the rest.', 'slip', [['narr', 'Splitting their property on the spot is a judge\'s job, done badly, with a badge.']], {}, { what: 'Divided disputed property between two parties in a civil matter.', out: 'Taking sides in a civil dispute, counseled.' }],
          ['Tell them to settle it, and head for the car.', 'mixed', [['sorensen', '(as you go) He cut my lock, and you\'re leaving?']], {}]]
          : [['Own it, and say it never should have been asked.', 'good', [['sorensen', '(a breath) All right. At least you said it.']], { trust: 2 }],
          ['Give him the way to file a complaint in writing.', 'good', [['sorensen', '(he takes the card) I might. (he puts it away) I might not.']], { trust: 1 }],
          ['Say Ray made it sound like stolen property.', 'mixed', [['sorensen', 'Ray makes everything sound like something. That\'s why I left.']], {}],
          ['Tell him nothing got opened, so no harm done.', 'mixed', [['sorensen', 'No harm. (he looks at the manager) She thinks I\'m a thief now.']], {}]]),
        end: { good: 'The county judge split the trailer. Ray and Gil each sent a mower to the Railside Apartments for its lawn.', mixed: 'Ray and Gil haven\'t spoken since unit 31. Lock-It changed every lock on row C.' } }] },
  { id: 'cv4', d: 4, kind: 'civil', people: {
      whitcomb: { name: 'Denise Whitcomb', icon: '📜', role: 'Has her late father\'s will', look: L('f', '#7c3aed', '#1f2937', '#3f2a1d', '#a26a42') },
      martin: { name: 'Martin Whitcomb', icon: '🚗', role: 'Has his late father\'s Buick', look: L('m', '#475569', '#1f2937', '#3f2a1d', '#a26a42') } },
    beats: [
      { at: 'Quick Copy & Notary', cue: 'A woman with a notarized will is asking for an officer, inside', icon: '📜', kick: 'A CIVIL MATTER · THE BUICK', who: ['whitcomb'], start: open(4),
        set: () => [['whitcomb', 'My father died in May. The will says the Buick is mine.'], ['whitcomb', 'My brother Martin took it from the house the day of the funeral.'], ['whitcomb', 'I\'ve got the will right here, notarized. Go get my car.']],
        opts: () => [['Explain the will goes through probate first.', 'good', [['whitcomb', 'Probate. (she looks at the stamp) So this paper doesn\'t do anything yet?'], ['@think', 'Not until a judge says so. The probate desk is two doors down.']], {}],
          ['Walk her to the Clerk of Court\'s probate desk.', 'good', [['whitcomb', '(she gathers her folder) Two doors down. I\'ve walked past it every day.']], {}],
          ['Tell her family property isn\'t police work.', 'mixed', [['whitcomb', '(she puts the will away) My father was a cop. He\'d have helped.']], {}],
          ['Drive to Martin\'s, and bring the Buick back.', 'slip', [['narr', 'Taking a car from one heir for another before probate, on your own say. Not yours to decide.']], {}, { what: 'Planned to seize a vehicle from one heir for another before probate.', out: 'Taking sides in a civil dispute, counseled.' }]],
        hq: { q: { good: 'The Whitcomb will is in probate, and the Buick is in Martin\'s driveway. Who blinks first?', mixed: 'Denise Whitcomb says the police won\'t help. She still has a notarized will and no car.', slip: 'Denise Whitcomb is telling her brother a cadet is coming for the Buick.' },
          up: 'The Clerk of Court\'s probate desk has a new number on its wait board: Whitcomb, Estate of.',
          a: (o) => ['Denise filed the will. The judge set a hearing, and told Martin to keep the Buick parked until then. He did.', 'Denise filed the will the same afternoon. Martin got the notice and called her for the first time since the funeral.', 'Denise called a tow company that doesn\'t ask questions. They have the Whitcombs\' address.', 'Martin heard a cadet was coming for the car. He called a lawyer and parked the Buick in his garage.'][o.k || 0] } },
      { at: 'Quick Copy & Notary', gap: 2, when: back([2, 3]), cue: 'The call at Quick Copy & Notary, inside', icon: '📻', kick: 'A CIVIL MATTER · THE ESTATE', who: ['martin', 'whitcomb'],
        radio: (r) => (bk(r) === 2 ? 'Quick Copy & Notary, a man reporting his late father\'s car stolen by his sister.' : 'Quick Copy & Notary. A man there has your card, and a lawyer\'s letter about a Buick.'),
        set: (S, r) => (bk(r) === 2 ? [['narr', 'Quick Copy & Notary. Martin Whitcomb is at the counter, a stolen-car report half filled out.'], ['martin', 'She had it towed out of my driveway at six this morning.'], ['whitcomb', '(behind him) The will says it\'s mine. You said the police wouldn\'t help.']]
          : [['narr', 'Quick Copy & Notary. Martin Whitcomb holds up a business card. Yours.'], ['martin', 'An officer was coming for my father\'s car. My lawyer has your card now.'], ['@think', 'The probate judge hasn\'t ruled. Denise is in the doorway.']]),
        opts: (r) => (bk(r) === 2 ? [['Ask where the will stands in probate right now.', 'good', [['whitcomb', '(quieter) Filed. Not ruled on. (she looks at the floor) Next month.']], { trust: 1 }],
          ['Explain the car waits for the judge, for both.', 'good', [['martin', 'Both of us. (he looks at his sister) In storage, then. Not her garage, not mine.']], { trust: 2 }],
          ['Take the stolen-car report against his sister.', 'mixed', [['narr', 'A report between heirs over a car no court has given anybody. It will sit in a tray for a month.']], {}],
          ['Hand Martin the keys, since he had it first.', 'slip', [['@think', 'Who had it first doesn\'t decide an estate. A judge does.']], {}, { what: 'Decided possession of estate property between heirs.', out: 'Taking sides in a civil dispute, counseled.' }]]
          : [['Own the mistake, and say what happens now.', 'good', [['martin', '(he lowers the card) Storage until the judge rules. (a breath) That I can live with.']], { trust: 1 }],
          ['Ask your sergeant to meet him, and say why.', 'good', [['moreau', '(over the radio) On my way. Don\'t argue with him. Listen.']], { trust: 1 }],
          ['Say Denise had a notarized will, so it\'s fine.', 'mixed', [['martin', 'Notarized isn\'t probated. My lawyer said that in the first minute.']], {}],
          ['Tell him to take it up with his sister.', 'mixed', [['martin', 'I would. (he points at you) You took her side first.']], {}]]),
        end: { good: 'The Buick waited in storage until the judge ruled. Denise drives it now, and Martin rides along on Sundays.', mixed: 'The Whitcombs talk through lawyers now. The Buick sits in a lot on Magnolia Terrace with a flat tire.' } }] }];

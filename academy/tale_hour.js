// The Missing Hour: one of the four main stories (tale.js). Three months ago a bike messenger named Jojo was hit on Main
// Street and left in the road. The case was dismissed: the paint chips that matched the SUV came back from the lab as
// something else. The evidence log shows the bag checked out from 2:00 to 3:00 a.m. with no name. Somebody paid for
// that hour. Ashford Kade is a "consultant" who makes problems go away for people who can afford him.
//
// What you choose carries: what you promise Marcus, how you get the audit log (Kevin), whether you open a car you have
// no right to open, what you tell a young man in a wheelchair, how you treat the evidence tech who let a stranger in at
// 2 a.m. (Nora), and how you handle the bag itself. Three endings: the case reopens and holds, holds in part, or is
// dismissed a second time, and this time it's on you.
//
// Same five districts and lessons as every story. Loop: the story (take the case, choose, the city remembers); feeds the
// rival on your beat (lassiter.js engine), the case file, the regulars' memory and the side cases that carry its clues.
export const TITLE = 'The Missing Hour';

export const CAST = {
  kade: { name: 'Ashford Kade', role: 'Consultant', icon: '\u{1f4bc}', look: { shirt: '#1f2937', pants: '#111827', tie: '#7f1d1d', plain: true, hat: 'none' }, skin: '#f1c9a5', sex: 'm',
    bio: 'Never a lawyer, never a cop, never on a payroll. Sends flowers to the families of people his clients hurt. Always the right flowers.' },
  nora: { name: 'Nora Bramley', role: 'Evidence technician', icon: '\u{1f9fe}', look: { shirt: '#64748b', pants: '#1f2937', hat: 'none' }, skin: '#d9a77c', sex: 'f',
    bio: 'Eighteen years in the property room. A daughter with medical bills. Has never once been late to a shift.' },
  jojo: { name: 'Jojo Reyes-Park', role: 'Bike messenger', icon: '\u{1f6b2}', look: { shirt: '#f59e0b', pants: '#1f2937', hat: 'cap', hatCol: '#111827' }, skin: '#a26a42', sex: 'm',
    bio: 'The fastest messenger downtown until a graphite SUV took the corner at Main and Fourth. Learning to walk again, one parallel bar at a time.' }
};

export const LORE_OUT = ['graysedan', 'lassiter'];
export const LORE = [
  { id: 'chain', title: 'Chain of Custody', when: 'ch1', text: 'Every hand that touches evidence signs for it: who, when, why, and the seal number on the bag. A chain with a gap in it is a chain a defense attorney can pull apart. One hour is enough.' },
  { id: 'kade', title: 'Ashford Kade', when: 'ch3', text: 'Kade has no license to lose. He has a phone, a list of people with debts, and clients who would rather pay him than a jury. His name is on nothing. His flowers are on everything.' }
];

export const CHAPTERS = [
  { d: 0, title: 'Dismissed', sub: 'Central District · Unit 1–2 · Inspection and Observation', steps: [
    { at: 'Patrol HQ', inside: true, goal: 'Report to Sgt. Castillo inside Patrol HQ', who: 'castillo', say: [
      ['castillo', 'Castillo. You\'re with me this term.'],
      ['narr', 'There\'s a case folder on her desk with DISMISSED stamped across it in red. She hasn\'t put it away. She looks like she won\'t.'],
      ['castillo', 'Hit-and-run on Main, three months ago. A kid on a bike. We had the car, the paint, everything. A judge threw it out.'],
      ['@think', 'She\'s not angry at the judge. She\'s angry at something closer.'],
      ['castillo', 'Before I let you near it, show me you know how to look at a vehicle.']], quiz: { les: 0, n: 2 },
      after: [['castillo', 'Good. Start where it happened. Marcus was his best friend. He\'ll be at the plaza.']] },
    { at: 'Founders Plaza', goal: 'Find Marcus at Founders Plaza', who: 'marcus', npc: 'marcus', say: [
      ['narr', 'Marcus has a second bike chained next to his. Orange frame, bent front wheel. He hasn\'t unlocked it in three months.'],
      ['marcus', 'That\'s Jojo\'s. I keep it here so people remember.'],
      ['marcus', 'They had the guy. Everybody knows who. A rich kid in a gray SUV. And then they didn\'t have him. Explain that to me.'],
      ['choice', [
        { t: '"I\'ll get him justice. I promise."', set: 'promiseMarcus', npc: { marcus: 1 }, reply: [['marcus', 'Don\'t say that unless you mean it. People have said that.'], ['@think', 'I just promised something I don\'t control.']] },
        { t: '"I can\'t promise how it ends. I can promise I\'ll look honestly."', set: 'honestMarcus', npc: { marcus: 1 }, reply: [['marcus', '...That\'s the first true thing a cop has said to me about this.']] }]]], quiz: { les: 1, n: 2 } },
    { at: 'Records', inside: true, goal: 'Pull the evidence log at Records', who: 'navarro', say: [
      ['navarro', 'I found it. The paint-chip bag. It was checked out of the property room at 2:00 a.m. and back in at 3:00 a.m.'],
      ['navarro', 'No name on the line. No reason. The lab got the bag two days later and the chips didn\'t match anything.'],
      ['narr', 'She turns the screen. A row in the log, blank where a signature should be. 0200 OUT. 0300 IN.'],
      ['navarro', 'One hour. That\'s the whole case.']], quiz: { les: 2, n: 2 } },
    { at: 'Meridian Office Tower', inside: true, goal: 'Ask Kevin from IT about the log system', who: 'kevin', npc: 'kevin', say: [
      ['kevin', 'The evidence system? It keeps an audit trail. Every login, every keystroke. Whoever blanked that name left fingerprints in the server.'],
      ['kevin', 'I have admin access for the county contract. I could just... look. Right now. Nobody would know.'],
      ['choice', [
        { t: 'Have him wait for a formal request from the department', set: 'kevinProper', npc: { kevin: 1 }, reply: [['kevin', 'Formal request. Okay. That\'s, like, a week.'], ['narr', 'Castillo files it that afternoon. Eight days later Kevin pulls the trail with a supervisor watching, and it\'s stamped.']] },
        { t: 'Tell him to look now', set: 'kevinPeek', reply: [['narr', 'He types for four minutes. "User NBRAMLEY, 01:58. Edited the log at 03:04." He prints it and hands it over, warm.'], ['@think', 'That printout has no warrant behind it. Neither does Kevin\'s job.']] }]]], quiz: { les: 3, n: 2 } },
    { at: 'Patrol HQ', inside: true, goal: 'Report back to Sgt. Castillo at HQ', who: 'castillo', say: [
      ['castillo', 'A blank line at 2 a.m. and an audit trail. Somebody inside let somebody in.'],
      ['castillo', 'You promised Marcus justice. Justice isn\'t ours to give. Our job is the truth, done right.', { if: 'promiseMarcus' }],
      ['castillo', 'You told Marcus you\'d look honestly. That\'s the only promise this job lets you make.', { if: 'honestMarcus' }],
      ['castillo', 'You waited for the formal request. Eight days. That printout will survive a defense attorney.', { if: 'kevinProper' }],
      ['castillo', 'Kevin looked without a request. We know a name now, and we can\'t use how we learned it.', { if: 'kevinPeek' }],
      ['castillo', 'Pass the District Final Call. Eastside next. The SUV was fixed somewhere.']], reward: { rp: 150, loot: 'u' } }
  ] },
  { d: 1, title: 'Graphite', sub: 'Eastside · Unit 2 · Roads, Weather and Crash Avoidance', steps: [
    { at: 'Substation', inside: true, goal: 'Meet Castillo at the Eastside Substation', who: 'castillo', say: [
      ['castillo', 'The SUV belongs to Preston Lyle. His father owns half the Riverwalk. Somebody fixed that front bumper fast.'],
      ['castillo', 'Every body shop on this side of town knows Earl. Start there.']] },
    { at: 'Big Earl\'s Auto', inside: true, goal: 'Ask Big Earl about a graphite SUV', who: 'earl', npc: 'earl', say: [
      ['earl', 'Graphite Calder, front bumper and a headlight. Week of the crash. Man in a nice suit paid cash and said the kid hit a deer.'],
      ['earl', 'Deer don\'t leave orange paint, officer. I sanded orange paint off that bumper.'],
      ['narr', 'He pulls a work order from a drawer. Under CUSTOMER, a phone number and one word: KADE.'],
      ['earl', 'I kept the order. I always keep the order. And a bag of the sanding dust, because it bugged me.'],
      ['@think', 'Orange paint. Jojo\'s bike is orange.']], quiz: { les: 4, n: 2 } },
    { at: 'Eastgate Motel', goal: 'Look at the graphite SUV in the Eastgate Motel lot', who: 'castillo', say: [
      ['narr', 'The graphite Calder is parked in the back row, nose to the fence. New bumper, new headlight, an old scrape on the passenger door.'],
      ['narr', 'The driver\'s door is unlocked. Through the window you can see papers on the seat.'],
      ['choice', [
        { t: 'Photograph the outside and run the plate from public view', set: 'suvPlain', reply: [['narr', 'Plate, VIN through the windshield, the scrape, the new parts. All from where anyone could stand.'], ['castillo', 'Everything you shot from there is ours.']] },
        { t: 'Open the door and read the papers', set: 'suvOpen', reply: [['narr', 'A repair receipt from Big Earl\'s and a business card: ASHFORD KADE, CONSULTANT.'], ['castillo', 'No warrant, no consent, no emergency. Close it. You just read something no court will let you say you read.']] }]]], quiz: { les: 5, n: 2 } },
    { at: 'Rosa\'s Bodega', inside: true, goal: 'Ask Rosa about the man in the suit', who: 'rosa', npc: 'rosa', say: [
      ['rosa', 'The man with the flowers? He bought every white lily I had, the day after that boy got hurt. For "a family," he said.'],
      ['rosa', 'Who buys flowers for a family he doesn\'t know? Somebody who knows exactly who they are.']], quiz: { les: 7, n: 2 } },
    { at: 'Substation', inside: true, goal: 'Report back to Castillo at the Substation', who: 'castillo', say: [
      ['castillo', 'Orange paint dust in a bag at Earl\'s. A work order with a name on it. That\'s evidence nobody\'s touched for an hour.'],
      ['castillo', 'You kept your hands off that SUV. Good. That car is going to be in court.', { if: 'suvPlain' }],
      ['castillo', 'You opened the SUV. Kade\'s card is now something we can\'t mention. He\'ll know we can\'t.', { if: 'suvOpen' }],
      ['castillo', 'Pass the District Final Call. Riverside next. Jojo is in rehab there. Go see him.']], reward: { rp: 200, loot: 'u' } }
  ] },
  { d: 2, title: 'Parallel Bars', sub: 'Riverside · Unit 3 · Handling and Steering', steps: [
    { at: 'Riverside Park', goal: 'Visit Jojo at Riverside Park', who: 'jojo', say: [
      ['narr', 'Jojo is walking the path with a cane and a physical therapist. Eleven steps, then he rests. He doesn\'t like you watching him rest.'],
      ['jojo', 'Marcus says there\'s a new cop on my case. Is it open again? Just tell me if it\'s open.'],
      ['choice', [
        { t: 'Tell him the truth: it\'s not open yet, but you\'re working it', set: 'jojoTruth', npc: { jojo: 1 }, reply: [['jojo', 'Not yet. Okay. Not yet is better than never.'], ['narr', 'He takes twelve steps this time.']] },
        { t: 'Tell him it\'s as good as reopened', set: 'jojoLie', reply: [['jojo', 'Really? I\'m going to tell my mom.'], ['@think', 'I just handed him something I don\'t have.']] }]]], quiz: { les: 9, n: 2 } },
    { at: 'Community Church', inside: true, goal: 'Talk to Father Miguel about the lilies', who: 'miguel', npc: 'miguel', say: [
      ['miguel', 'The lilies came to Jojo\'s mother. No card. Then an envelope with ten thousand dollars and a note: For the hospital. Please accept with no conditions.'],
      ['miguel', 'She brought it to me. She didn\'t know what to do. I told her money with no conditions always has one.'],
      ['narr', 'He hands you the envelope in a plastic sleeve. He has already written down when it arrived and who touched it.']], quiz: { les: 11, n: 2 } },
    { at: 'Riverwalk', goal: 'See who is watching from the Riverwalk', who: 'castillo', say: [
      ['narr', 'A man in a dark suit and a red tie is sitting on a bench across from the park, reading a newspaper he isn\'t reading.'],
      ['castillo', 'That\'s Kade. He wants us to see him. Don\'t give him a reason to file a complaint.'],
      ['@think', 'He\'s not hiding. Hiding is for people who are scared.']], quiz: { les: 13, n: 2 } },
    { at: 'Substation', inside: true, goal: 'Report back to Castillo at the Riverside Substation', who: 'castillo', say: [
      ['castillo', 'Ten thousand dollars and lilies. Kade buys silence the polite way first.'],
      ['castillo', 'You told Jojo the truth. He\'s going to be the most important witness we have. He needs to trust us.', { if: 'jojoTruth' }],
      ['castillo', 'You told Jojo it\'s reopened. It isn\'t. When he finds out, he\'ll find out from someone else.', { if: 'jojoLie' }],
      ['castillo', 'Pass the District Final Call. Industrial Park is where the bag lives.']], reward: { rp: 250, loot: 'r' } }
  ] },
  { d: 3, title: 'The Missing Hour', sub: 'Industrial Park · Unit 3 · Braking, Cornering and Backing', steps: [
    { at: 'County Evidence Storage', inside: true, goal: 'Find Nora Bramley at County Evidence Storage', who: 'nora', say: [
      ['narr', 'Rows of steel shelves and brown bags. Nora Bramley is at the intake window, labeling a bag with hands that won\'t stay still.'],
      ['nora', 'You\'re here about the paint chips. I knew somebody would come. I didn\'t think it would take three months.'],
      ['nora', 'A man called. He knew about my daughter\'s bills. He said his photographer just needed an hour with the bag. I let him in at two.'],
      ['nora', 'I didn\'t know he\'d swap them. I swear to God I didn\'t know until the lab report.'],
      ['choice', [
        { t: 'Tell her how to report it herself, with her union rep, today', set: 'noraPath', npc: { nora: 1 }, reply: [['nora', 'Myself. Okay. Okay. I can do that if I do it right now.'], ['narr', 'She calls her rep from the intake phone while you stand there. Her voice doesn\'t shake once she starts.']] },
        { t: 'Arrest her on the spot', set: 'noraCuff', reply: [['narr', 'The cuffs go on at the intake window. Two other techs watch. Nobody says anything.'], ['nora', 'I want a lawyer. I\'m not saying anything else.']] }]]], quiz: { les: 17, n: 3 } },
    { at: 'County Evidence Storage', inside: true, goal: 'Handle the original evidence bag', who: 'castillo', say: [
      ['narr', 'The paint-chip bag is on the steel table. The seal has been cut and taped back over, neatly. You can see the seam if you tilt it toward the light.'],
      ['castillo', 'This bag is now evidence of two crimes. How you handle it in the next five minutes decides whether either one survives.'],
      ['choice', [
        { t: 'Photograph it as found, re-seal it in a new bag, log every step with Castillo witnessing', set: 'bagChain', reply: [['narr', 'Photo, new bag, new seal number, two signatures, the time. Then the same for Earl\'s sanding dust.'], ['castillo', 'That\'s a chain of custody. No gaps. Not even a minute.']] },
        { t: 'Open it to see what\'s inside now', set: 'bagOpen', reply: [['narr', 'You slit the tape. Plain gray paint chips, nothing like orange.'], ['castillo', 'You just added your own gap to the chain. Log it. All of it. Then we hope.']] }]]], quiz: { les: 18, n: 3 } },
    { at: 'Substation', inside: true, goal: 'Report back to Castillo at the Industrial Substation', who: 'castillo', say: [
      ['castillo', 'Nora reported herself. Her statement names the man on the phone, and the photographer, and the hour. That\'s Kade.', { if: 'noraPath' }],
      ['castillo', 'Nora lawyered up. She was the only one who heard Kade\'s voice. We\'ll get him a harder way.', { if: 'noraCuff' }],
      ['castillo', 'The bag and Earl\'s dust are sealed and logged. If the dust is orange, the case lives.', { if: 'bagChain' }],
      ['castillo', 'You opened the bag. The defense will say we did the swap. Write the truth in the report and let them say it.', { if: 'bagOpen' }],
      ['castillo', 'Pass the District Final Call. Justice Row is where the hour gets answered for.']], reward: { rp: 300, loot: 'r' } }
  ] },
  { d: 4, title: 'Chain of Custody', sub: 'Justice Row · Unit 4 · Lights and Sirens', steps: [
    { at: 'Substation', inside: true, goal: 'Meet Castillo at the Justice Row Substation', who: 'castillo', say: [
      ['castillo', 'Earl\'s dust came back orange. Same paint as Jojo\'s bike. The State Attorney is reopening the case.', { if: 'bagChain' }],
      ['castillo', 'Earl\'s dust came back orange. But the defense is already calling the chain broken. It\'ll be a fight.', { if: 'bagOpen' }],
      ['castillo', 'There\'s a warrant for Kade. Evidence tampering, bribery of a public servant.', { if: 'noraPath' }],
      ['castillo', 'No warrant for Kade. Without Nora, it\'s his word against a dead phone line.', { unless: 'noraPath' }]] },
    { at: 'Clerk of Court', inside: true, goal: 'Check the reopened case with Clerk Hattie', who: 'hattie', npc: 'hattie', say: [
      ['hattie', 'State versus Lyle. Refiled this morning. And look here, honey. The original dismissal motion was filed by a lawyer whose fee was paid by a company called AK Consulting.'],
      ['hattie', 'AK. I\'ve seen those initials on six dismissals in four years.']], quiz: { les: 19, n: 2 } },
    { at: 'County Courthouse', inside: true, goal: 'Find Ashford Kade at the County Courthouse', who: 'kade', say: [
      ['kade', 'Officer. I sent flowers to the boy\'s mother. Did she like them? Lilies. People like lilies.'],
      ['kade', 'Here\'s what I know about you. You\'re a cadet. You have loans. Your sergeant can\'t protect you forever.'],
      ['choice', [
        { t: '"Ashford Kade, you\'re under arrest."', set: 'kadeArrest', reply: [['castillo', 'Hands where we can see them, Mr. Kade. The cadet will explain what happens next.']] },
        { t: '"Go on. Finish your sentence."', set: 'kadeHeard', reply: [['kade', 'Everybody has an hour they\'d sell. Name yours. I\'m very discreet.'], ['castillo', 'That is attempted bribery of an officer, in front of a second officer. Write down the time.']] }], { if: 'noraPath' }],
      ['choice', [
        { t: 'Let him walk past you', set: 'kadeWalked', reply: [['narr', 'He nods, straightens his tie and walks out. He holds the door for an old woman. Of course he does.']] },
        { t: 'Tell him you know about the six dismissals', set: 'kadeWarned', reply: [['kade', 'Six? Hattie undercounts. Good day, officer.'], ['castillo', 'Never show your cards to a man who collects them.']] }], { unless: 'noraPath' }]], quiz: { les: 19, n: 3 } },
    { at: 'County Jail', inside: true, goal: 'Finish the booking at the County Jail', who: 'ramos', npc: 'ramos', say: [
      ['ramos', 'Kade asked if he could make a call. Then he asked if he could make it from a different phone. No.', { if: 'noraPath' }],
      ['ramos', 'Lyle turned himself in this morning. His father came with him. First time I\'ve seen the old man without a lawyer.']], quiz: { les: 20, n: 3 } },
    { at: 'Justice Plaza', goal: 'Meet everybody at Justice Plaza', who: 'castillo', say: [
      ['narr', 'A week from graduation. Castillo has the DISMISSED folder under her arm. She drops it in the trash can by the depot clock.'],
      ['castillo', 'Lyle pled guilty. Kade got four years. Nora testified, and the judge gave her probation.', { if: 'noraPath', unless: 'bagOpen' }],
      ['castillo', 'Lyle was convicted, barely. The jury argued about the chain for two days. Kade walked.', { if: 'bagOpen' }],
      ['castillo', 'Lyle pled to leaving the scene. Without Nora, Kade is still out there, sending lilies.', { unless: 'noraPath' }],
      ['jojo', 'I walked from the bus stop to the courthouse. Two hundred steps. I counted.', { if: 'jojoTruth' }],
      ['jojo', 'You told me it was open when it wasn\'t. It worked out. I\'m still mad. Both things.', { if: 'jojoLie' }],
      ['marcus', '(on your work cell) You looked honestly. That was the promise. I unlocked Jojo\'s bike today.', { if: 'honestMarcus' }],
      ['marcus', '(on your work cell) You promised. It came out okay, I guess. I don\'t think you should promise people stuff.', { if: 'promiseMarcus' }],
      ['kevin', '(on your work cell) The audit trail was Exhibit 9. I was in a real courtroom. I wore a tie.', { if: 'kevinProper' }],
      ['kevin', '(on your work cell) The county pulled my admin access over that printout. I still have my job. Barely.', { if: 'kevinPeek' }],
      ['castillo', 'You made him an offer he wasn\'t expecting: nothing. That bribe count is the one the jury understood.', { if: 'kadeHeard' }],
      ['castillo', 'Clean arrest. He asked if the handcuffs were new. They were.', { if: 'kadeArrest' }],
      ['castillo', 'You watched him walk out the door. That\'s what an hour costs when nobody tells the truth about it.', { if: 'kadeWalked' }],
      ['castillo', 'You told him what we knew. He knew more by dinner. Remember that.', { if: 'kadeWarned' }],
      ['castillo', 'You kept your hands off that SUV. That\'s why the car could be Exhibit 1.', { if: 'suvPlain' }],
      ['castillo', 'Evidence is only as good as the last hand that held it. Make sure yours is the hand nobody can question.'],
      ['@think', '0200 OUT. 0300 IN. One blank line, and a kid learning to walk.']], reward: { rp: 500, loot: 'l' } }
  ] }
];

const LOOK = { name: 'Ashford Kade', icon: '\u{1f4bc}', role: 'Consultant', look: CAST.kade.look, skin: CAST.kade.skin, sex: 'm' };
const MEET = [
  { k: 'bench', due: (st) => st(1) >= 2 && st(4) < 3, nocar: true,
    radio: 'Man in a dark suit and red tie sitting at {at} for an hour, watching patrol cars. Castillo says it\'s Kade. Consensual contact only.',
    say: [['narr', 'He has a newspaper folded to the crossword. Every square is filled in, in pen.'],
      ['kade', 'Officer. Sit, if your sergeant allows it. I don\'t bite. I barely chew.'],
      ['kade', 'I hear you\'re asking about an old case. Old cases are like old shoes. They never fit the way you remember.']],
    ch: [{ t: 'Ask if he has a minute to talk', set: 'kdAsk', good: 1, reply: [['kade', 'I have nothing but minutes. Ask.'], ['kade', 'What do I do? I help people avoid mistakes. Usually after they\'ve made them.']],
        note: 'Talked with Ashford Kade at {at}, consensual. Says he "helps people avoid mistakes, usually after they\'ve made them."', cas: ['He told you what he does in one sentence. Write it exactly.', 4] },
      { t: 'Tell him to move along', set: 'kdOrder', reply: [['kade', 'From a public bench? Officer. Please. Ask your sergeant about the First Amendment.']], note: 'Ashford Kade at {at}. Told him to move along with no grounds.', cas: ['He has every right to that bench. He wanted you to forget that. You did.', -3] },
      { t: 'Accept the coffee he offers', set: 'kdCoffee', reply: [['kade', 'Cream? I took the liberty.']], note: 'Ashford Kade at {at} gave me a coffee. I took it.', cas: ['Coffee from Kade. Pour it out. Write it up. Never again.', -4] }],
    bye: [['kade', 'Good day, officer. Mind the corner at Main and Fourth. It\'s a bad one.'], ['narr', 'He folds the paper, tucks it under his arm and leaves it on the bench for you. The crossword answer to 1-Across is DISMISSED.']] },
  { k: 'mother', due: (st) => st(3) >= 1 && st(4) < 3, nocar: true,
    radio: 'Caller says a man in a suit is standing outside a closed hardware store at {at}, not moving. Matches Kade.',
    say: [['narr', 'He\'s alone, without the newspaper, looking at a door with a hand-painted sign: CLOSED FOR GOOD.'],
      ['kade', 'My mother cleaned offices in this building for thirty years. When she slipped on a wet floor, the company had a better lawyer than she did.'],
      ['kade', 'I learned something that year. The truth doesn\'t win. The one with the better hour wins.']],
    ch: [{ t: 'Tell him you\'re sorry about his mother', set: 'kdSorry', good: 1, reply: [['kade', '...She\'d have liked you. She liked people who said sorry and meant it.']], note: 'Ashford Kade at {at}: his mother lost a case to a better lawyer. "The one with the better hour wins."', cas: ['That\'s why he does it. It doesn\'t excuse it. Now you know.', 3] },
      { t: 'Ask him about Nora Bramley', set: 'kdPush', reply: [['kade', 'Who? You\'ll have to ask my attorney. I believe he\'s in the book.']], note: 'Ashford Kade at {at}. Asked about Bramley; referred to counsel.', cas: ['He has a lawyer now. Questions about the case go through the lawyer.', -2] }],
    bye: [['narr', 'He touches the door handle once, like checking it\'s still locked, and walks away.']] },
  { k: 'light', due: (st) => st(4) >= 1 && st(4) < 3,
    radio: 'Black sedan with a driver stopped at {at}. Kade in the back. Driver asked which unit is yours.',
    say: [['narr', 'Red light. A black sedan pulls up next to you. The rear window comes down.'],
      ['kade', 'Courthouse tomorrow, I believe. I\'ll be the one in the good tie.']],
    ch: [{ t: '"I know which tie."', set: 'kdTie', reply: [['kade', 'Ha. Observant. Dana trained you.']], note: 'Kade at {at}, at a light.', cas: ['Don\'t banter with him. He\'s collecting.', 1] },
      { t: 'Say nothing and wait for the light', set: 'kdQuiet', good: 1, reply: [['narr', 'You give him nothing. The light changes. His car waits until you\'ve gone.']], note: 'Kade at {at}, at a light. Did not engage.', cas: ['Good. He had nothing to write down.', 3] }],
    bye: [['narr', 'His car turns toward the river, slowly.']] }];
const LETTER = (f) => f.noraPath ? [['narr', 'Roll call. An envelope in your box. County Jail. The handwriting is perfect.'],
  ['kade', 'Officer. They give us one hour a day in the yard. I think about hours more than I used to.'],
  f.kdSorry ? ['kade', 'You said sorry about my mother. You meant it. I could tell. I\'m good at telling.'] : ['kade', 'You never asked why. Most people don\'t. Most people already think they know.'],
  ['beat', { ms: 1600 }], ['kade', 'Your chain of custody had no gaps. I checked. I always check. - A.K.'],
  ['choice', [{ t: 'Log the letter and tell your sergeant', las: 'logged', good: 1 }, { t: 'Keep the letter in your locker', las: 'kept' }, { t: 'Write him back to close the loop', las: 'wrote' }]]]
  : [['narr', 'Roll call. An envelope in your box. No return address. A white lily pressed inside.'],
    ['kade', 'Congratulations on graduating, Officer. A career is a long time. Hours add up.'],
    ['beat', { ms: 1600 }], ['kade', 'Everybody has one they\'d sell. - A.K.'],
    ['choice', [{ t: 'Log the letter and tell your sergeant', las: 'logged', good: 1 }, { t: 'Keep the letter in your locker', las: 'kept' }, { t: 'Write back and turn it down', las: 'wrote' }]]];
const LETTER_END = { logged: [['castillo', 'Logged. Every time. Thank you.'], ['beat', { ms: 1400 }], ['castillo', '(reading it) He signs with initials so nobody can say he signed.']],
  kept: [['narr', 'Two days later Castillo asks if anything came for you from Kade.'], ['castillo', 'Everything he sends gets logged. Bring it in.']],
  wrote: [['castillo', 'You don\'t write back. Not one word. He reads people for a living.'], ['castillo', 'Log it. I\'ll tell the State Attorney.']] };
export const RIVAL = { id: 'kade', LOOK, MEET, LETTER, LETTER_END, kicker: 'ASHFORD KADE', icon: '\u{1f4bc}', award: 'handled Kade',
  teaser: (k) => (k === 'bench' ? 'A man in a dark suit has been reading the same newspaper on your beat for a week.' : k === 'mother' ? 'Somebody in a suit keeps standing outside a closed store downtown.' : 'A black sedan has been following patrol cars near the courthouse.'),
  letterTeaser: 'An envelope came for you. Perfect handwriting.' };

export const CASE = { title: 'THE MISSING HOUR', qs: [
  ['hour', 'When was the paint-chip bag checked out, and by whom?', /0200 OUT/, 1, '2:00 to 3:00 a.m., with no name on the line.'],
  ['order', 'What name was on the body shop work order?', /KADE/, 2, 'KADE, with a phone number. Paid cash.'],
  ['dust', 'What did Earl keep that nobody had touched?', /sanding dust/i, 2, 'A bag of the orange sanding dust from the bumper.'],
  ['envelope', 'What came to Jojo\'s mother after the lilies?', /ten thousand dollars/i, 3, 'An envelope with ten thousand dollars "for the hospital, with no conditions."'],
  ['seal', 'What was wrong with the evidence bag\'s seal?', /cut and taped back over/i, 4, 'It had been cut and taped back over, neatly.'],
  ['ak', 'Who paid for the original dismissal motion?', /AK Consulting/, 5, 'A company called AK Consulting.'],
  ['mother', 'What happened to Kade\'s mother?', null, 0, ''],
  ['six', 'What were the other six dismissals?', null, 0, '']] };

export const MEMORY = {
  marcus: [['flag:honestMarcus', 'You never promised me anything you couldn\'t do. I ride past the courthouse now. On purpose.'], ['flag:promiseMarcus', 'You made a promise. It came out okay. Still. Don\'t promise people stuff.']],
  kevin: [['flag:kevinProper', 'Exhibit 9. Me. I put it on my resume.'], ['flag:kevinPeek', 'The county audits my access every week now. Thanks for that.']],
  earl: [['main:1', 'I keep every work order. Every bag of dust. My wife calls it a museum. I call it insurance.']],
  rosa: [['main:1', 'I stopped selling white lilies. Too many memories now.']],
  miguel: [['main:2', 'Jojo\'s mother gave the envelope to the court. She said it felt like holding a snake. She feels lighter now.']],
  hattie: [['main:4', 'AK Consulting. Seven dismissals now, honey. I found one more.']],
  ramos: [['flag:noraPath', 'Nora Bramley works at a library now. She waved at me from the bus. Good for her.']]
};

export const SWAP = [[/a gray sedan with no hubcaps/gi, 'a graphite SUV with a new front bumper'], [/the gray sedan/g, 'the graphite SUV'], [/The gray sedan/g, 'The graphite SUV'], [/gray sedan/gi, 'graphite SUV'], [/Lassiter/g, 'Kade']];
export const HIDE = [];

export function ENDING(f) {
  const jojo = f.jojoTruth ? ' Jojo walked two hundred steps to the courthouse.' : f.jojoLie ? ' Jojo found out the truth from somebody else, and forgave you slowly.' : '';
  if (f.noraPath && f.bagChain) return { title: 'Chain of Custody', text: 'The hit-and-run was refiled and held. Lyle pled guilty, Kade got four years, and Nora told the truth and kept her freedom.' + jojo };
  if (f.noraPath || f.bagChain) return { title: 'A Gap in the Chain', text: 'Lyle was convicted, but the chain had a gap the defense lived in for two days. Kade walked out of the courthouse holding the door for an old woman.' + jojo, hint: 'Both halves mattered: the witness walked in on her own, and the bag stayed sealed.' };
  return { title: 'Dismissed Again', text: 'Without Nora and with the bag opened, the case could not survive a second time. Lyle pled to leaving the scene. Somewhere, Kade is sending lilies.' + jojo, hint: 'Nora needed a way to come forward that wasn\'t handcuffs, and the bag needed a signature, not a look.' };
}

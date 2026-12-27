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
  { d: 0, title: 'Dismissed', sub: 'Central District · 0600 hrs', nodes: { leads: [1, 2, 3], need: 3 },
    opp: { from: [0, 1], to: 4, beats: [['h0a', 'Central units, Founders Plaza reports an orange bike cut loose from the rack overnight and left leaning on the fountain. Nothing taken.'], ['h0b', 'Central, Records reports a second login to the evidence system at three this morning, through the county IT contract.'], ['h0c', 'Central, the State Attorney\'s office logged a records request on the Lyle file. Requested by AK Consulting.']] }, steps: [
    { at: 'Patrol HQ', inside: true, goal: 'Report to Sgt. Castillo inside Patrol HQ', who: 'castillo', say: [
      ['castillo', 'Castillo. You\'re with me this term.', { unless: 'chany' }], ['castillo', 'Castillo. Central now. You\'re still with me this term.', { if: 'chany' }],
      ['narr', 'There\'s a case folder on her desk with DISMISSED stamped across it in red. She hasn\'t put it away. She looks like she won\'t.'],
      ['castillo', 'Hit-and-run on Main, three months ago. A kid on a bike. We had the car, the paint, everything. A judge threw it out.'],
      ['@think', 'She\'s not angry at the judge. She\'s angry at something closer.'],
      ['castillo', 'Before I let you near it, show me you know how to look at a vehicle.']], quiz: { les: 0, n: 2 },
      after: [['castillo', 'Good. Marcus was his best friend. He\'ll be at the plaza.'], ['castillo', 'Navarro has the evidence log. Kevin in IT built the system it lives on.'], ['castillo', 'All three, your order. Then tell me what happened to that bag.']] },
    { at: 'Founders Plaza', node: 'Plaza', set: 'h0marcus', goal: 'Find Marcus at Founders Plaza', who: 'marcus', npc: 'marcus', say: [
      ['narr', 'Marcus has a second bike chained next to his. Orange frame, bent front wheel. He hasn\'t unlocked it in three months.', { unless: 'h0a' }],
      ['narr', 'Marcus is holding an orange bike with a bent front wheel. The chain\'s been cut. He\'s locking it back up with his own.', { if: 'h0a' }],
      ['marcus', 'Somebody cut it loose last night and leaned it on the fountain. Took nothing. Like a message.', { if: 'h0a' }],
      ['marcus', 'That\'s Jojo\'s. I keep it here so people remember.'],
      ['marcus', 'They had the guy. Everybody knows who. A rich kid in a gray SUV. And then they didn\'t have him. Explain that to me.'],
      ['@think', 'One hour, Navarro said. Don\'t give him that yet.', { if: 'h0rec' }],
      ['choice', [
        { t: '"I\'ll get him justice. I promise."', set: 'promiseMarcus', npc: { marcus: 1 }, reply: [['marcus', 'Don\'t say that unless you mean it. People have said that.'], ['@think', 'I just promised something I don\'t control.']] },
        { t: '"I can\'t promise how it ends. I can promise I\'ll look honestly."', set: 'honestMarcus', npc: { marcus: 1 }, reply: [['marcus', '...That\'s the first true thing a cop has said to me about this.']] }]]], quiz: { les: 1, n: 2 } },
    { at: 'Records', inside: true, node: 'Records', set: 'h0rec', goal: 'Pull the evidence log at Records', who: 'navarro', say: [
      ['navarro', 'I found it. The paint-chip bag. It was checked out of the property room at 2:00 a.m. and back in at 3:00 a.m.'],
      ['navarro', 'No name on the line. No reason. The lab got the bag two days later and the chips didn\'t match anything.'],
      ['narr', 'She turns the screen. A row in the log, blank where a signature should be. 0200 OUT. 0300 IN.'],
      ['navarro', 'One hour. That\'s the whole case.'],
      ['navarro', 'Marcus? He calls here every week asking if anything changed. I never had anything to tell him.', { if: 'h0marcus' }],
      ['navarro', 'Kevin can pull the audit trail? Ask him to do it the boring way. Please.', { if: 'h0kevin', unless: 'kevinPeek' }],
      ['navarro', 'And a company called AK Consulting asked the State Attorney for this file yesterday. I looked them up. They\'re nobody.', { if: 'h0c' }],
      ['@think', 'NBRAMLEY at 1:58. Kevin\'s printout has the name this line doesn\'t.', { if: 'kevinPeek' }],
      ['navarro', 'And somebody else opened this exact record at three this morning. Not me. I\'d remember. I write it down when I open things.', { if: 'h0b' }]], quiz: { les: 2, n: 2 } },
    { at: 'Meridian Office Tower', inside: true, node: 'IT', set: 'h0kevin', goal: 'Ask Kevin from IT about the log system', who: 'kevin', npc: 'kevin', say: [
      ['kevin', 'Navarro says a line in the evidence log has no name? Okay. The system keeps an audit trail. Every login, every keystroke.', { if: 'h0rec' }],
      ['kevin', 'Castillo says a line in the evidence log has no name? Okay. The system keeps an audit trail. Every login, every keystroke.', { unless: 'h0rec' }],
      ['kevin', 'Whoever blanked that name left fingerprints in the server.'],
      ['kevin', 'Also, weird. Somebody came in through our contract login at three this morning. Not me. I was asleep.', { if: 'h0b' }],
      ['kevin', 'I have admin access for the county contract. I could just... look. Right now. Nobody would know.'],
      ['choice', [
        { t: 'Have him wait for a formal request from the department', set: 'kevinProper', npc: { kevin: 1 }, reply: [['kevin', 'Formal request. Okay. That\'s, like, a week.'], ['narr', 'Castillo files it that afternoon. Eight days later Kevin pulls the trail with a supervisor watching, and it\'s stamped.']] },
        { t: '"Look now."', set: 'kevinPeek', reply: [['narr', 'He types for four minutes. "User NBRAMLEY, 01:58. Edited the log at 03:04." He prints it and hands it over, warm.'], ['@think', 'That printout has no warrant behind it. Neither does Kevin\'s job.']] }]]], quiz: { les: 3, n: 2 } },
    { at: 'Patrol HQ', inside: true, goal: 'Report back to Sgt. Castillo at HQ', who: 'castillo', pre: [{ at: 'Founders Plaza', onlyIf: 'honestMarcus', set: 'marcusPics', goal: 'Marcus has something for you at the plaza', who: 'marcus', npc: 'marcus', say: [['marcus', 'You didn\'t promise me anything. So here. I took pictures that night, before the tow came.'], ['narr', 'Twelve photos on a cracked phone. The SUV\'s front end, the bumper hanging. A man in a dark suit at the curb, talking to the driver.'], ['marcus', 'I kept them. In case somebody ever wanted them.'], ['castillo', '(over the radio) Ask him to send the originals. Not screenshots.']] }] /* journey 210: an honest answer brings the photos */, say: [
      ['castillo', 'Tell me what you\'ve got.'],
      ['narr', 'She has the DISMISSED folder open. She doesn\'t look at it while you talk.'],
      ['castillo', 'So. What happened to that bag?'], /* journey 96 */
      ['choice', [
        { t: '"Somebody inside let somebody in. For one hour."', set: 'hSaid0', reply: [['castillo', 'Why inside?'], ['choice', [
          { t: '"The log is blank for exactly one hour. That takes a login."', if: 'h0rec', set: 'hClue0', reply: [['castillo', 'Outsiders don\'t get logins. Good.']] },
          { t: '"The system kept who touched it. Kevin can pull it properly."', if: 'kevinProper', set: 'hClue0', reply: [['castillo', 'And it\'ll survive a defense attorney. Good.']] },
          { t: '"Kevin\'s printout says NBRAMLEY at 1:58."', if: 'kevinPeek', set: 'hClue0', reply: [['castillo', 'It does. And we can\'t use it. Find another way to know it.']] },
          { t: '"Marcus\'s photos. A man in a suit at the curb that night."', if: 'marcusPics', set: 'hClue0', reply: [['castillo', 'Somebody was managing it before the tow came. Good.']] },
          { t: '"Gut, Sarge."', reply: [['castillo', 'Guts don\'t testify. What did you see?'], ['narr', 'You go back over it. The blank line. 0200 OUT. 0300 IN.']] }], 'She waits.', { noQuiet: 1 }]] },
        { t: '"The lab made a mistake."', reply: [['castillo', 'Labs make mistakes in daylight, with names on them. This was two in the morning.'], ['choice', [
          { t: '"Then it wasn\'t the lab. It was our property room."', set: 'hSaid0', reply: [['castillo', 'Yes.']] },
          { t: '"A tired tech at the lab, then."', reply: [['castillo', 'The lab got it two days later. Where was it at two a.m.? In our building.']] }], 'She waits.', { noQuiet: 1 }]] },
        { t: '"The kid\'s father bought the judge."', reply: [['castillo', 'The judge ruled on what the lab sent him. What did the lab get?'], ['choice', [
          { t: '"A bag somebody had an hour alone with."', set: 'hSaid0', reply: [['castillo', 'There it is.']] },
          { t: '"The wrong chips."', reply: [['castillo', 'Chips don\'t change themselves. Somebody inside let somebody in.']] }], 'She waits.', { noQuiet: 1 }]] }], 'Castillo doesn\'t answer for you.'],
      ['castillo', 'You promised Marcus justice. Justice isn\'t ours to give. Our job is the truth, done right.', { if: 'promiseMarcus' }],
      ['castillo', 'You told Marcus you\'d look honestly. That\'s the only promise this job lets you make.', { if: 'honestMarcus' }],
      ['castillo', 'You waited for the formal request. Eight days. That printout will survive a defense attorney.', { if: 'kevinProper' }],
      ['castillo', 'Kevin looked without a request. We know a name now, and we can\'t use how we learned it.', { if: 'kevinPeek' }],
      ['castillo', 'Somebody read that log at three this morning. They know we\'re looking.', { if: 'h0b' }],
      ['castillo', 'Finish your district final. Then Eastside. The SUV was fixed somewhere.', { unless: 'chd1' }], ['castillo', 'Finish your district final. Eastside already told us who fixed that SUV, and who paid.', { if: 'chd1' }]], reward: { rp: 150, loot: 'u' } }
  ] },
  { d: 1, title: 'Graphite', sub: 'Eastside · 1400 hrs', nodes: { leads: [1, 2, 3], need: 3 },
    opp: { from: [0, 5], to: 4, beats: [['h1a', 'Eastside, a flatbed driver asked the Eastgate Motel clerk about the graphite SUV in the back row at four this morning. Clerk sent him off.'], ['h1b', 'Eastside, Big Earl\'s reports a caller offering five hundred dollars cash for old work orders. Earl declined.'], ['h1c', 'Eastside, Rosa\'s Bodega reports another large order of white lilies. Delivery to Riverside.']] }, steps: [
    { at: 'Eastgate Motel', open: 1, pick: 2, goal: 'Meet Castillo outside the Eastgate Motel', who: 'castillo', say: [
      ['narr', 'Castillo\'s car is nosed in at the Eastgate Motel, across the lot from the back row. She waves you over.'], ['castillo', 'Three months ago a bike messenger named Jojo was hit on Main and left in the road. A judge threw the case out.', { unless: 'chd0' }], ['castillo', 'The SUV belongs to Preston Lyle. His father owns half the Riverwalk. Somebody fixed that front bumper fast.', { intro: 1 }],
      ['castillo', 'Every body shop on this side of town knows Earl. The SUV sits at the Eastgate Motel now. And Rosa hears everything on that block.'],
      ['castillo', 'You said somebody inside let somebody in. Out here we find who paid for it.', { if: 'hSaid0' }]] },
    { at: 'Big Earl\'s Auto', inside: true, node: 'Earl\'s', set: 'h1earl', goal: 'Ask Big Earl about a graphite SUV', who: 'earl', npc: 'earl', say: [
      ['earl', 'Graphite Calder, front bumper and a headlight. Week of the crash. Man in a nice suit paid cash and said the kid hit a deer.'],
      ['earl', 'Deer don\'t leave orange paint, officer. I sanded orange paint off that bumper.'],
      ['narr', 'He pulls a work order from a drawer. Under CUSTOMER, a phone number and one word: KADE.'],
      ['earl', 'I kept the order. I always keep the order. And a bag of the sanding dust, because it bugged me.'],
      ['earl', 'You saw it at the motel? New bumper, new headlight. Mine. Good work on a bad job.', { if: 'h1suv' }],
      ['earl', 'Somebody called last night offering five hundred for my old orders. I said I keep them. Now I know why he wanted them.', { if: 'h1b' }],
      ['@think', 'A man in a nice suit. Rosa\'s lily man?', { if: 'h1rosa' }],
      ['@think', 'Orange paint. Jojo\'s bike is orange.', { if: 'chd0' }], ['@think', 'Orange paint. A bike messenger\'s bike, maybe. Jojo\'s.', { unless: 'chd0' }]], quiz: { les: 4, n: 2 } },
    { at: 'Eastgate Motel', node: 'Motel', set: 'h1suv', goal: 'Look at the graphite SUV in the Eastgate Motel lot', who: 'castillo', say: [
      ['narr', 'A flatbed idles at the motel entrance. Its driver is on the phone, watching the back row.', { if: 'h1a' }],
      ['narr', 'The graphite Calder is parked in the back row, nose to the fence. New bumper, new headlight, an old scrape on the passenger door.'],
      ['@think', 'New bumper. Earl sanded orange off the old one.', { if: 'h1earl' }],
      ['narr', 'The driver\'s door is unlocked. Through the window you can see papers on the seat.'],
      ['choice', [
        { t: 'Photograph the outside and run the plate from public view', set: 'suvPlain', reply: [['narr', 'Plate, VIN through the windshield, the scrape, the new parts. All from where anyone could stand.'], ['castillo', 'Everything you shot from there is ours.']] },
        { t: 'Open the door and read the papers', set: 'suvOpen', reply: [['narr', 'A repair receipt from Big Earl\'s and a business card: ASHFORD KADE, CONSULTANT.'], ['castillo', 'No warrant, no consent, no emergency. Close it. You just read something no court will let you say you read.']] }]]], quiz: { les: 5, n: 2 } },
    { at: 'Rosa\'s Bodega', inside: true, node: 'Rosa\'s', set: 'h1rosa', goal: 'Ask Rosa about the man in the suit', who: 'rosa', npc: 'rosa', say: [
      ['rosa', 'The man with the flowers? He bought every white lily I had, the day after that boy got hurt. For "a family," he said.'],
      ['rosa', 'Who buys flowers for a family he doesn\'t know? Somebody who knows exactly who they are.'],
      ['rosa', 'He called again yesterday. All my lilies, to Riverside this time. A church.', { if: 'h1c' }],
      ['@think', 'A nice suit and cash. Earl\'s customer.', { if: 'h1earl' }]], quiz: { les: 7, n: 2 } },
    { at: 'Substation', inside: true, goal: 'Report back to Castillo at the Substation', who: 'castillo', pre: [{ at: 'Substation', inside: true, onlyIf: 'suvOpen', set: 'suvWrote', goal: 'Write up the SUV door you opened', who: 'duarte', say: [['duarte', 'Cadet. Castillo says you opened a door. Sit. Write it.'], ['narr', 'What you opened. When. What you read. That you had no warrant. Duarte reads it over your shoulder.'], ['duarte', 'All of it. Good. Now it\'s yours, not theirs.']] }] /* journey 210: opening the SUV adds writing it up */, say: [
      ['castillo', 'Who is cleaning up after the Lyle kid?'], /* journey 96 */
      ['choice', [
        { t: '"Kade. He paid for the bumper and sent the flowers."', set: 'hSaid1', reply: [['castillo', 'Show me.'], ['choice', [
          { t: '"KADE on Earl\'s work order. Cash, the week of the crash."', if: 'h1earl', set: 'hClue1', reply: [['castillo', 'A name on paper. Good.']] },
          { t: '"Lilies for a family he never met."', if: 'h1rosa', set: 'hClue1', reply: [['castillo', 'Guilt, or business. Either way it\'s his. Good.']] },
          { t: '"Somebody wants that SUV moved before we photograph it."', if: 'h1a', set: 'hClue1', reply: [['castillo', 'A flatbed at four in the morning. Good.']] },
          { t: '"His card was on the seat."', if: 'suvOpen', reply: [['castillo', 'Which we can\'t use. Give me something we can.'], ['narr', 'You think. Earl\'s drawer. Rosa\'s lilies.']] },
          { t: '"Who else would it be?"', reply: [['castillo', 'That\'s a question, not a reason. Count it.']] }], 'She waits.', { noQuiet: 1 }]] },
        { t: '"The father. He owns half the Riverwalk."', reply: [['castillo', 'Fathers pay. Somebody else does the work. Whose name is on it?'], ['choice', [
          { t: '"The man in the suit. Kade."', set: 'hSaid1', reply: [['castillo', 'Yes.']] },
          { t: '"The father\'s lawyer."', reply: [['castillo', 'Lawyers send bills, not lilies. Kade.']] }], 'She waits.', { noQuiet: 1 }]] },
        { t: '"Earl. He sanded the evidence off."', reply: [['castillo', 'And kept the dust, and the order. Does that sound like a man covering for anyone?'], ['choice', [
          { t: '"No. Like a man who knew something was wrong. It\'s Kade."', set: 'hSaid1', reply: [['castillo', 'Earl will like hearing that.']] },
          { t: '"Maybe he\'s playing both sides."', reply: [['castillo', 'Earl doesn\'t have two sides. Kade does.']] }], 'She waits.', { noQuiet: 1 }]] }], 'Castillo doesn\'t answer for you.'],
      ['castillo', 'Orange paint dust in a bag at Earl\'s. A work order with a name on it. That\'s evidence nobody\'s had an hour alone with.'],
      ['castillo', 'You kept your hands off that SUV. Good. That car is going to be in court.', { if: 'suvPlain' }],
      ['castillo', 'You opened the SUV. Kade\'s card is now something we can\'t mention. He\'ll know we can\'t.', { if: 'suvOpen' }],
      ['castillo', 'You wrote it up yourself, before anybody asked. That\'s the only fix there is.', { if: 'suvWrote' }],
      ['castillo', 'Your final here first. Then Riverside. Jojo is in rehab there. Go see him.', { unless: 'chd2' }], ['castillo', 'Your final here first. Jojo will want to hear about that bumper.', { if: 'chd2' }]], reward: { rp: 200, loot: 'u' } }
  ] },
  { d: 2, title: 'Parallel Bars', sub: 'Riverside · 1800 hrs', nodes: { leads: [1, 2, 3], need: 2 } /* any two of three */,
    opp: { from: [1, 5], to: 4, beats: [['h2a', 'Riverside, Community Church reports a second envelope left at the door overnight. Unopened. Father Miguel is holding it.'], ['h2b', 'Riverside units, a man in a dark suit has sat on the same Riverwalk bench across from the park three mornings running.'], ['h2c', 'Riverside, the rehab center says a caller asked for Jojo Reyes-Park\'s discharge date. Gave no name.']] }, steps: [
    { at: 'Riverside Park', goal: 'Visit Jojo at Riverside Park', who: 'jojo', say: [
      ['narr', 'Jojo Reyes-Park, hit on Main three months ago and left in the road, walks the rehab path with a cane and a therapist.', { intro: 1 }], ['narr', 'Eleven steps, then he rests. He doesn\'t like you watching him rest.'],
      ['jojo', 'Marcus says there\'s a new cop on my case. Is it open again? Just tell me if it\'s open.', { intro: 1 }],
      ['choice', [
        { t: '"Truth is, it\'s not open yet. I\'m working it."', set: 'jojoTruth', npc: { jojo: 1 }, reply: [['jojo', 'Not yet. Okay. Not yet is better than never.'], ['narr', 'He takes twelve steps this time.']] },
        { t: '"It\'s as good as reopened."', set: 'jojoLie', reply: [['jojo', 'Really? I\'m going to tell my mom.'], ['@think', 'I just handed him something I don\'t have.']] }]]], quiz: { les: 9, n: 2 },
      after: [['jojo', 'Father Miguel has something of my mom\'s. Ask him. And Sam from Station 3 rode with me that night. I don\'t remember. He does.'], ['castillo', '(over the radio) And somebody keeps sitting on the Riverwalk. Any two. Then come in.']] },
    { at: 'Community Church', inside: true, node: 'Church', set: 'h2church', goal: 'Talk to Father Miguel about the lilies', who: 'miguel', npc: 'miguel', say: [
      ['miguel', 'Lilies came to Jojo\'s mother. White ones, every one a florist had. No card.', { intro: 1 }], ['miguel', 'Then an envelope with ten thousand dollars and a note: For the hospital. Please accept with no conditions.'],
      ['miguel', 'She brought it to me. She didn\'t know what to do. I told her money with no conditions always has one.'],
      ['narr', 'He hands you the envelope in a plastic sleeve. He has already written down when it arrived and who touched it.'],
      ['miguel', 'And a second one, last night, on the step. I haven\'t opened it. I thought you\'d want it the way it came.', { if: 'h2a' }],
      ['@think', 'Rosa\'s lilies. All of them, to a church.', { if: 'h1c' }]], quiz: { les: 11, n: 2 } },
    { at: 'Riverwalk', node: 'Riverwalk', set: 'h2bench', goal: 'See who is watching from the Riverwalk', who: 'castillo', say: [
      ['narr', 'A man in a dark suit and a red tie is sitting on a bench across from the park, reading a newspaper he isn\'t reading.'],
      ['narr', 'Third morning on the same bench. Same page of the same paper.', { if: 'h2b' }],
      ['@think', 'The man at the curb in Marcus\'s photos. Same suit.', { if: 'marcusPics' }],
      ['castillo', 'That\'s Kade. He wants us to see him. Don\'t give him a reason to file a complaint.', { if: 'chd1' }], ['castillo', 'Ashford Kade. Calls himself a consultant. He wants us to see him. Don\'t give him a reason to complain.', { unless: 'chd1' }],
      ['@think', 'He\'s not hiding. Hiding is for people who are scared.']], quiz: { les: 13, n: 2 } },
    { at: 'Fire Station 3', inside: true, node: 'Station 3', set: 'h2sam', goal: 'Ask Sam what he saw the night Jojo was hit', who: 'sam', npc: 'sam', say: [
      ['sam', 'I rode in back with him. He kept saying the same thing. The man got out. The man got out.'],
      ['sam', 'I wrote it in the run report. It\'s been in a binder since.'],
      ['narr', 'He finds it in a binder. Patient states driver exited vehicle. Second male, dark suit, drove driver from scene in a sedan.'],
      ['sam', 'Two men. One hit him. One took the other one home.'],
      ['@think', 'A dark suit. The same man on the bench.', { if: 'h2bench' }]] },
    { at: 'Substation', inside: true, goal: 'Report back to Castillo at the Riverside Substation', who: 'castillo', pre: [{ at: 'Riverside Park', onlyIf: 'jojoLie', set: 'jojoFixed', goal: 'Go back and tell Jojo the truth', who: 'jojo', say: [['jojo', 'You came back. ...It\'s not open, is it.'], ['jojo', 'I told my mom. She cried. Good crying.'], ['jojo', 'Okay. Not yet. I can do not yet. Just don\'t do that again.']] }] /* journey 210: a lie adds going back */, say: [
      ['castillo', 'Somebody asked the rehab center when Jojo goes home. No name. There\'s a car outside his door tonight.', { if: 'h2c' }],
      ['castillo', 'What\'s Kade doing out here?', { if: 'h2bench' }], ['castillo', 'Ashford Kade, the man in the suit on the Riverwalk bench. What\'s he doing out here?', { unless: 'h2bench', intro: 1 }], /* journey 96 */
      ['choice', [
        { t: '"Buying silence. Flowers, then money, then watching."', set: 'hSaid2', reply: [['castillo', 'Watching for what?'], ['choice', [
          { t: '"To see who comes. He sat across from the park every morning."', if: 'h2bench', set: 'hClue2', reply: [['castillo', 'So now he knows it\'s us. Good that you know he knows.']] },
          { t: '"The envelope. Money with no conditions has one."', if: 'h2church', set: 'hClue2', reply: [['castillo', 'Miguel said that? Then Miguel is right.']] },
          { t: '"Jojo saw two men. Kade drove the driver home."', if: 'h2sam', set: 'hClue2', reply: [['castillo', 'A run report nobody read. That puts Kade at the scene. Good.']] },
          { t: '"I\'m guessing."', reply: [['castillo', 'Then guess less. What did you actually see out here?']] }], 'She waits.', { noQuiet: 1 }]] },
        { t: '"Being sorry, in his way."', reply: [['castillo', 'Sorry signs its name. He sends cash with no card.'], ['choice', [
          { t: '"Then it\'s payment. For quiet."', set: 'hSaid2', reply: [['castillo', 'Yes.']] },
          { t: '"Maybe he can\'t say it."', reply: [['castillo', 'He can say anything. He\'s paying for quiet.']] }], 'She waits.', { noQuiet: 1 }]] }], 'Castillo doesn\'t answer for you.'],
      ['castillo', 'Ten thousand dollars and lilies. Kade buys silence the polite way first.', { if: 'h2church' }],
      ['castillo', 'A run report with two men in it. Kade was there.', { if: 'h2sam' }],
      ['castillo', 'You told Jojo the truth. He\'s going to be the most important witness we have. He needs to trust us.', { if: 'jojoTruth' }],
      ['castillo', 'You told Jojo it\'s reopened. It isn\'t. When he finds out, he\'ll find out from someone else.', { if: 'jojoLie', unless: 'jojoFixed' }],
      ['castillo', 'You went back and told Jojo the truth. Late is still better than never.', { if: 'jojoFixed' }],
      ['castillo', 'And the clock started. Lyle\'s new lawyer wants the bag sent to an outside lab. Hearing in three shifts. After that it isn\'t only ours.', { if: 'chd0' }], ['castillo', 'And the clock started. The driver\'s new lawyer wants the paint-chip bag sent to an outside lab. Hearing in three shifts.', { unless: 'chd0' }], ['castillo', 'Get through this district\'s final. Industrial Park is where the bag lives.', { unless: 'chd3' }], ['castillo', 'Get through this district\'s final. Industrial Park already showed us what happened to that bag.', { if: 'chd3' }]], reward: { rp: 250, loot: 'r' } }
  ] },
  { d: 3, title: 'The Missing Hour', sub: 'Industrial Park · 2200 hrs',
    opp: { from: [2, 5], to: 2, beats: [['h3a', 'Industrial, County Evidence Storage reports a caller asking which tech works nights now. He hung up when asked his name.'], ['h3b', 'Industrial, the property room logged a defense request to move the Lyle bag to an outside lab. Hearing is tomorrow.'], ['h3c', 'Industrial, a dark sedan has parked outside County Evidence Storage two nights running. No plate light.']] }, steps: [
    { at: 'County Evidence Storage', inside: true, goal: 'Find Nora Bramley at County Evidence Storage', who: 'nora', say: [
      ['narr', 'County Evidence Storage. The paint chips from a hit-and-run on Main came back from the lab as something else. The bag lives here.', { unless: 'chd0' }], ['narr', 'Rows of steel shelves and brown bags. Nora Bramley is at the intake window, labeling a bag with hands that won\'t stay still.'],
      ['nora', 'You\'re here about the paint chips. I knew somebody would come. I didn\'t think it would take three months.'],
      ['narr', 'Across the street, a dark sedan with no plate light. Nora won\'t look at the window.', { if: 'h3c' }],
      ['nora', 'He called again last night. Asked who works nights now. I hung up. My hands haven\'t stopped since.', { if: 'h3a' }],
      ['nora', 'A man called. He knew about my daughter\'s bills.'], ['nora', 'He said his photographer just needed an hour with the bag. I let him in at two.'],
      ['nora', 'I didn\'t know he\'d swap them. I swear to God I didn\'t know until the lab report.'],
      ['choice', [
        { t: '"Report it yourself, today, with your union rep. Here\'s how."', set: 'noraPath', npc: { nora: 1 }, reply: [['nora', 'Myself. Okay. Yeah. I can do that if I do it right now.'], ['narr', 'She calls her rep from the intake phone while you stand there. Her voice doesn\'t shake once she starts.']] },
        { t: 'Arrest her on the spot', set: 'noraCuff', reply: [['narr', 'The cuffs go on at the intake window. Two other techs watch. Nobody says anything.'], ['nora', 'I want a lawyer. I\'m not saying anything else.']] }]]], quiz: { les: 17, n: 3 } },
    { at: 'County Evidence Storage', inside: true, goal: 'Handle the original evidence bag', who: 'castillo', say: [
      ['narr', 'The paint-chip bag is on the steel table. The seal has been cut and taped back over, neatly. You can see the seam if you tilt it toward the light.'],
      ['castillo', 'This bag is now evidence of two crimes. How you handle it in the next five minutes decides whether either one survives.'],
      ['castillo', 'The defense wants it moved to their lab tomorrow. Tonight is the last night it\'s only ours.', { if: 'h3b' }],
      ['choice', [
        { t: 'Photograph it as found, re-seal it in a new bag, log every step with Castillo witnessing', set: 'bagChain', reply: [['narr', 'Photo, new bag, new seal number, two signatures, the time.'], ['narr', 'Then the same for Earl\'s sanding dust.', { if: 'chd1' }], ['castillo', 'That\'s a chain of custody. No gaps. Not even a minute.']] },
        { t: 'Open it to see what\'s inside now', set: 'bagOpen', reply: [['narr', 'You slit the tape. Plain gray paint chips, nothing like orange.'], ['castillo', 'You just added your own gap to the chain. Log it. All of it. Then we hope.']] }]]], quiz: { les: 18, n: 3 } },
    { at: 'Substation', inside: true, goal: 'Report back to Castillo at the Industrial Substation', who: 'castillo', say: [
      ['castillo', 'Nora reported herself. Her statement names the man on the phone, and the photographer, and the hour. That\'s Kade.', { if: 'noraPath', intro: 1 }],
      ['castillo', 'Nora lawyered up. She was the only one who heard the caller. My money\'s on a fixer named Ashford Kade.', { if: 'noraCuff', intro: 1 }],
      ['castillo', 'The bag and Earl\'s dust are sealed and logged. If the dust is orange, the case lives.', { if: ['bagChain', 'chd1'] }], ['castillo', 'The bag is sealed and logged. No gaps. Whatever is inside it now, the chain holds.', { if: 'bagChain', unless: 'chd1' }],
      ['castillo', 'You opened the bag. The defense will say we did the swap. Write the truth in the report and let them say it.', { if: 'bagOpen' }],
      ['castillo', 'Who paid for the hour?'], /* journey 96 */
      ['choice', [
        { t: '"Kade. Nora\'s caller, and the man paying for quiet."', set: 'hSaid3', reply: [['castillo', 'Which of those can a jury hold?'], ['choice', [
          { t: '"Nora\'s own statement. She named the hour and the voice."', if: 'noraPath', set: 'hClue3', reply: [['castillo', 'A witness who came forward. That\'s the one.']] },
          { t: '"The work order. KADE, in Earl\'s handwriting."', if: 'h1earl', set: 'hClue3', reply: [['castillo', 'Paper from before anybody was looking. Good.']] },
          { t: '"Sam\'s run report. A dark suit drove the driver home."', if: 'h2sam', set: 'hClue3', reply: [['castillo', 'Written that night, by a firefighter. Good.']] },
          { t: '"All of it, I hope."', reply: [['castillo', 'Hope isn\'t a filing. Pick the one that stands up.']] }], 'She waits.', { noQuiet: 1 }]] },
        { t: '"Nora. She opened the door."', reply: [['castillo', 'She opened it. Who was on the phone?'], ['choice', [
          { t: '"The man who knew about her daughter\'s bills. Kade."', set: 'hSaid3', reply: [['castillo', 'Yes.']] },
          { t: '"The photographer."', reply: [['castillo', 'Photographers don\'t know your medical bills. Kade does.']] }], 'She waits.', { noQuiet: 1 }]] }], 'Castillo doesn\'t answer for you.'],
      ['castillo', 'Last district final. Then Justice Row, where the hour gets answered for.', { if: 'chall' }], ['castillo', 'This district\'s final. Justice Row waits until every other piece of this is in.', { unless: 'chall' }]], reward: { rp: 300, loot: 'r' } }
  ] },
  { d: 4, title: 'Chain of Custody', sub: 'Justice Row · 0200 hrs',
    opp: { from: [3, 3], to: 3, beats: [['h4a', 'Justice Row, new counsel for Preston Lyle filed a motion to dismiss at one this morning. Grounds: chain of custody.'], ['h4b', 'Justice Row, a man in a dark suit asked the courthouse front desk which floor the cadet\'s case is on.'], ['h4c', 'Justice Row, the jail reports a delivery of white lilies for an inmate. Refused.']] }, steps: [
    { at: 'County Courthouse', open: 1, goal: 'Meet Castillo on the courthouse steps', who: 'castillo', say: [
      ['narr', 'Castillo is waiting on the County Courthouse steps, phone to her ear. She hangs up when she sees you.'], ['castillo', 'Earl\'s dust came back orange. Same paint as Jojo\'s bike. The State Attorney is reopening the case.', { if: 'bagChain' }],
      ['castillo', 'Earl\'s dust came back orange. But the defense is already calling the chain broken. It\'ll be a fight.', { if: 'bagOpen' }],
      ['castillo', 'There\'s a warrant for Kade. Evidence tampering, bribery of a public servant.', { if: 'noraPath' }],
      ['castillo', 'No warrant for Kade. Without Nora, it\'s his word against a dead phone line.', { unless: 'noraPath' }],
      ['castillo', 'You told me which piece would hold. The State Attorney picked the same one.', { if: 'hClue3' }]] },
    { at: 'Clerk of Court', inside: true, goal: 'Check the reopened case with Clerk Hattie', who: 'hattie', npc: 'hattie', say: [
      ['hattie', 'State versus Lyle. Refiled this morning. And look here, honey.'], ['hattie', 'The original dismissal motion was filed by a lawyer whose fee was paid by a company called AK Consulting.'],
      ['hattie', 'AK. I\'ve seen those initials on six dismissals in four years.'],
      ['hattie', 'And a new motion to dismiss at one this morning. Chain of custody. They always say chain of custody.', { if: 'h4a' }],
      ['hattie', 'Your bag\'s chain reads clean, though. Every minute signed for. They\'ll lose that one.', { if: ['h4a', 'bagChain'] }]], quiz: { les: 19, n: 2 } },
    { at: 'County Courthouse', inside: true, goal: 'Find Ashford Kade at the County Courthouse', who: 'kade', say: [
      ['narr', 'Castillo stops you at the metal detectors. Kade is at the far end of the hall, forty feet in.', { if: 'noraPath' }], ['castillo', '(quietly, at your shoulder) Is he leaving today?', { if: 'noraPath' }], /* chapter 5's call at the door, as in The Gray Sedan */
      ['choice', [
        { t: '"Kade is leaving today. We take him in here, now."', set: 'hSaid4', reply: [['castillo', 'Why not wait for him on the steps?'], ['choice', [
          { t: '"He asked the front desk which floor we\'d be on."', if: 'h4b', set: 'hClue4', reply: [['castillo', 'A man checking the exits. Good.']] },
          { t: '"New counsel filed to dismiss at one in the morning."', if: 'h4a', set: 'hClue4', reply: [['castillo', 'He\'s cleaning up before he goes. Good.']] },
          { t: '"He sent lilies to the jail. He\'s settling accounts."', if: 'h4c', set: 'hClue4', reply: [['castillo', 'Lilies before a trip. Good.']] },
          { t: '"Every door in here has a deputy on it."', reply: [['castillo', 'True. Tell me what he did that says he\'s going.'], ['narr', 'You lay it out. She doesn\'t argue.']] }], 'She waits.', { noQuiet: 1 }]] },
        { t: '"He\'s too careful to run. We can wait for him outside."', reply: [['castillo', 'Careful men leave the day the paper turns. Today it turned.'], ['choice', [
          { t: '"In here, then, while he\'s still at the window."', set: 'hSaid4', reply: [['castillo', 'Yes.']] },
          { t: '"The steps are less public."', reply: [['castillo', 'Outside he has a car and a crowd. In here he has a deputy. Here.']] }], 'She waits.', { noQuiet: 1 }]] }], { if: 'noraPath' }],
      ['kade', 'Officer. I sent flowers to the boy\'s mother. Did she like them? Lilies. People like lilies.'],
      ['kade', 'I asked the front desk which floor you\'d be on. They\'re very helpful here.', { if: 'h4b' }],
      ['kade', 'Here\'s what I know about you. You\'re a cadet. You have loans. Your sergeant can\'t protect you forever.'],
      ['choice', [
        { t: '"Ashford Kade, you\'re under arrest."', set: 'kadeArrest', reply: [['castillo', 'Hands where we can see them, Mr. Kade. The cadet will explain what happens next.']] },
        { t: '"Go on. Finish your sentence."', set: 'kadeHeard', reply: [['kade', 'Everybody has an hour they\'d sell. Name yours. I\'m very discreet.'], ['castillo', 'That is attempted bribery of an officer, in front of a second officer. Write down the time.']] }], { if: 'noraPath' }],
      ['choice', [
        { t: 'Let him walk past you', set: 'kadeWalked', reply: [['narr', 'He nods, straightens his tie and walks out. He holds the door for an old woman. Of course he does.']] },
        { t: '"I know about the six dismissals."', set: 'kadeWarned', reply: [['kade', 'Six? Hattie undercounts. Good day, officer.'], ['castillo', 'Never show your cards to a man who collects them.']] }], { unless: 'noraPath' }]], quiz: { les: 19, n: 3 } },
    { at: 'County Jail', inside: true, goal: 'Finish the booking at the County Jail', who: 'ramos', npc: 'ramos', say: [
      ['ramos', 'Kade asked if he could make a call. Then he asked if he could make it from a different phone. No.', { if: 'noraPath' }],
      ['ramos', 'Lyle turned himself in this morning. His father came with him. First time I\'ve seen the old man without a lawyer.'],
      ['ramos', 'Somebody sent lilies. Here. To a jail. I sent them back.', { if: 'h4c' }]], quiz: { les: 20, n: 3 } },
    { at: 'Justice Plaza', goal: 'Meet everybody at Justice Plaza', who: 'castillo', say: [
      ['narr', 'A week from graduation. Castillo has the DISMISSED folder under her arm. She drops it in the trash can by the depot clock.'],
      ['castillo', 'Lyle pled guilty. Kade got four years. Nora testified, and the judge gave her probation.', { if: 'noraPath', unless: 'bagOpen' }],
      ['castillo', 'Lyle was convicted, barely. The jury argued about the chain for two days. Kade walked.', { if: 'bagOpen' }],
      ['castillo', 'Lyle pled to leaving the scene. Without Nora, Kade is still out there, sending lilies.', { unless: 'noraPath' }],
      ['jojo', 'I walked from the bus stop to the courthouse. Two hundred steps. I counted.', { if: 'jojoTruth' }],
      ['jojo', 'You told me it was open when it wasn\'t. It worked out. I\'m still mad. Both things.', { if: 'jojoLie', unless: 'jojoFixed' }],
      ['jojo', 'You came back and told me the truth. Took you a day. It counts.', { if: 'jojoFixed' }],
      ['marcus', '(on your work cell) They put my photos up on a screen in court. The man at the curb. Everybody saw him.', { if: 'marcusPics' }],
      ['marcus', '(on your work cell) You looked honestly. That was the promise. I unlocked Jojo\'s bike today.', { if: 'honestMarcus' }],
      ['marcus', '(on your work cell) You promised. It came out okay, I guess. I don\'t think you should promise people stuff.', { if: 'promiseMarcus' }],
      ['kevin', '(on your work cell) The audit trail was Exhibit 9. I was in a real courtroom. I wore a tie.', { if: 'kevinProper' }],
      ['kevin', '(on your work cell) The county pulled my admin access over that printout. I still have my job. Barely.', { if: 'kevinPeek' }],
      ['castillo', 'You made him an offer he wasn\'t expecting: nothing. That bribe count is the one the jury understood.', { if: 'kadeHeard' }],
      ['castillo', 'Clean arrest. He asked if the handcuffs were new. They were.', { if: 'kadeArrest' }],
      ['castillo', 'You watched him walk out the door. That\'s what an hour costs when nobody tells the truth about it.', { if: 'kadeWalked' }],
      ['castillo', 'You told him what we knew. He knew more by dinner.', { if: 'kadeWarned' }],
      ['castillo', 'You kept your hands off that SUV. That\'s why the car could be Exhibit 1.', { if: 'suvPlain' }],
      ['castillo', 'Every time I asked what it meant, you told me why, with something you\'d found. That\'s an investigator.', { if: ['hClue0', 'hClue1', 'hClue2'] }],
      ['castillo', 'Inside job, Kade, silence, the hour. You named each one before the paper caught up.', { if: ['hSaid0', 'hSaid1', 'hSaid2', 'hSaid3'] }],
      ['castillo', 'You wrote up your own mistake at the motel. The defense read it out loud. It didn\'t hurt us. It helped.', { if: 'suvWrote' }],
      ['castillo', 'At the courthouse you knew he was going, and why. I don\'t have to teach you that one.', { if: ['hSaid4', 'hClue4'] }],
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
    ch: [{ t: '"Got a minute?"', set: 'kdAsk', good: 1, reply: [['kade', 'I have nothing but minutes. Ask.'], ['kade', 'What do I do? I help people avoid mistakes. Usually after they\'ve made them.']],
        note: 'Talked with Ashford Kade at {at}, consensual. Says he "helps people avoid mistakes, usually after they\'ve made them."', cas: ['He told you what he does in one sentence. Write it exactly.', 4] },
      { t: '"Move along, sir."', set: 'kdOrder', reply: [['kade', 'From a public bench? Officer. Please. Ask your sergeant about the First Amendment.']], note: 'Ashford Kade at {at}. Told him to move along with no grounds.', cas: ['He has every right to that bench. He wanted you to forget that. You did.', -3] },
      { t: 'Accept the coffee he offers', set: 'kdCoffee', reply: [['kade', 'Cream? I took the liberty.']], note: 'Ashford Kade at {at} gave me a coffee. I took it.', cas: ['Coffee from Kade. Pour it out. Write it up. Never again.', -4] }],
    bye: [['kade', 'Good day, officer. Mind the corner at Main and Fourth. It\'s a bad one.'], ['narr', 'He folds the paper, tucks it under his arm and leaves it on the bench for you. The crossword answer to 1-Across is DISMISSED.']] },
  { k: 'mother', due: (st) => st(3) >= 1 && st(4) < 3, nocar: true,
    radio: 'Caller says a man in a suit is standing outside a closed hardware store at {at}, not moving. Matches Kade.',
    say: [['narr', 'He\'s alone, without the newspaper, looking at a door with a hand-painted sign: CLOSED FOR GOOD.'],
      ['kade', 'My mother cleaned offices in this building for thirty years.'], ['kade', 'When she slipped on a wet floor, the company had a better lawyer than she did.'],
      ['kade', 'I learned something that year. The truth doesn\'t win. The one with the better hour wins.']],
    ch: [{ t: '"I\'m sorry about your mother."', set: 'kdSorry', good: 1, reply: [['kade', '...She\'d have liked you. She liked people who said sorry and meant it.']], note: 'Ashford Kade at {at}: his mother lost a case to a better lawyer. "The one with the better hour wins."', cas: ['That\'s why he does it. It doesn\'t excuse it. Now you know.', 3] },
      { t: '"Tell me about Nora Bramley."', set: 'kdPush', reply: [['kade', 'Who? You\'ll have to ask my attorney. I believe he\'s in the book.']], note: 'Ashford Kade at {at}. Asked about Bramley; referred to counsel.', cas: ['He has a lawyer now. Questions about the case go through the lawyer.', -2] }],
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

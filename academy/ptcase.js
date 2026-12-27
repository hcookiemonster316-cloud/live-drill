// Partners bring hooks too (journey rec 79): each partner brings one case from their own life, once they trust you
// (60+) and you have ridden together three times, and they ride along for both beats. Walsh's old informant is scared of
// a man just out on parole; Park's cousin is being sold "protection" for her shop; Castillo's niece has a job offer that
// pays before she has done any work. Two beats inside, in whatever district you're working, a shift or more apart: the
// ask, then the moment it comes to a head. Your partner's trust moves with how you handle their people (S.pmem, read by
// the partner systems in mates*.js and partners.js). Data only: hooks2.js runs it, cliff.js reads the hooks.
const L = (sex, shirt, pants, hair, skin, x) => Object.assign({ sex, shirt, pants, hair, skin }, x || {});
const pc = () => (typeof window !== 'undefined' && window.__pc) || {};
const riding = (k) => () => { try { const p = pc().VAR && pc().VAR.partner && pc().VAR.partner(); return !!(p && p.k === k); } catch (e) { return false; } };
const ready = (k) => (S) => { const m = (S.pmem || {})[k], c = (S.pcase || {})[k]; return ((S.stat || {}).shifts || 0) >= 4 && riding(k)() && (m ? m.t : 60) >= 60 && ((c && c.rides) || 0) >= 3; };
export const CAFE = ['Grind & Badge Coffee', 'The Donut Stop', 'The Rowboat Café', 'The Lunch Pail', 'Objection! Espresso'];
export const SHOP = ['Dog-Eared Books', 'Glam Nails', 'River Market', 'Big Rig Truck Stop', 'Courthouse Newsstand'];
export const PTC = [
  { id: 'pw', d: null, kind: 'partner', pt: 'walsh', need: riding('walsh'), people: {
      kalb: { name: 'Benny Kalb', icon: '☕', role: 'Walsh\'s informant, years ago', look: L('m', '#78716c', '#3f3f46', '#d1d5db', '#e0b48f') },
      orr: { name: 'Dale Orr', icon: '🧔', role: 'Out on parole last month', look: L('m', '#1f2937', '#3f3f46', '#57534e', '#c68e63') } },
    beats: [
      { at: (d) => CAFE[d], start: ready('walsh'), cue: 'Walsh wants to stop for coffee. Someone is waiting, inside', icon: '☕', kick: 'WALSH\'S CASE · BENNY', who: ['kalb'],
        set: () => [['walsh', 'Benny Kalb. He gave me a name in 2011. A good one.'], ['kalb', 'Dale Orr made parole. He knows it was me. He walked past my building twice.'], ['walsh', 'I owe Benny. What do we do?']],
        opts: () => [['Write down each time, and call Orr\'s parole officer.', 'good', [['walsh', '(he nods slowly) His conditions. If he\'s told to stay away, it\'s on paper.']], { pt: 2 }],
          ['Walk Benny through a safety plan and an injunction.', 'good', [['kalb', 'A judge? For me? (he looks at Walsh) Okay. Okay, I can do that.']], { pt: 1 }],
          ['Tell Benny we will sit on his building at night.', 'slip', [['walsh', '(quietly) We can\'t promise that. Off the books, on city time.']], {}, { what: 'Promised a private citizen off-the-books police protection on duty time.', out: 'Misuse of duty time, counseled.' }],
          ['Tell Walsh this one is his history, not ours.', 'mixed', [['walsh', '(he looks out the window) Right. My history.']], { pt: -3 }]],
        hq: { q: { good: 'Dale Orr is on parole and walking past Benny Kalb\'s building. What does he want?', mixed: 'Walsh is handling Benny Kalb alone. What does Dale Orr want?', slip: 'Benny Kalb thinks two officers will watch his building tonight. Who tells him they can\'t?' },
          up: 'Walsh has a parole office number written on the back of his hand.',
          a: (o) => ['Orr\'s parole officer says no-contact isn\'t in his conditions. Orr asked her where Benny lives now. She didn\'t tell him.', 'Benny filed for an injunction. The hearing is next week. Orr came to the café the day after, and asked for Benny by name.', 'Walsh called Benny himself and took it back. Benny hung up on him. Orr was seen on the block that night.', 'Walsh went to see Benny alone, on his day off. He won\'t say how it went. Orr is still around.'][o.k || 0] } },
      { at: (d) => CAFE[d], gap: 1, cue: 'Benny called Walsh. Dale Orr is at the café, inside', icon: '🧔', kick: 'WALSH\'S CASE · DALE ORR', who: ['orr', 'kalb'],
        set: () => [['narr', 'Dale Orr sits at the counter, hands flat, two seats from Benny. Benny is white as the napkins.'], ['orr', 'I\'m not here to hurt anybody. I came to say something to him.'], ['walsh', '(low) Your call. I\'m too close to this.']],
        opts: () => [['Stand between them, and let Orr say it to you.', 'good', [['orr', '(to you, not Benny) Tell him I know why he did it. I\'d have done it. I\'m done.']], { pt: 2, trust: 1 }],
          ['Ask Orr his parole officer\'s name, and call.', 'good', [['orr', '(he gives it without blinking) Call her. She knows I\'m here. She told me to say it once.']], { pt: 1, trust: 1 }],
          ['Arrest Orr for showing up where Benny is.', 'slip', [['narr', 'No order, no condition, no threat. Showing up at a café isn\'t a crime, even for a man on parole.']], {}, { what: 'Moved to arrest a parolee with no violation and no crime.', out: 'Arrest without probable cause, counseled.' }],
          ['Tell them both to take it outside, now.', 'mixed', [['walsh', '(sharp) Outside is where it goes wrong.']], { pt: -2 }]],
        hq: { q: { good: 'Dale Orr said his piece and left. Will Benny Kalb believe him?', mixed: 'Benny Kalb and Dale Orr went outside. What happened on the sidewalk?', slip: 'Dale Orr has a complaint to file, and his parole officer\'s phone number.' },
          up: 'Walsh is in early, reading an old 2011 case file at the report room table.',
          a: (o) => ['Benny believed him on the third day. He came by the substation to tell Walsh. Walsh bought him lunch, and didn\'t say much.', 'The parole officer confirmed it: Orr asked to make one apology, and she said once. Benny moved back into the front room of his apartment.', 'Orr\'s parole officer filed a complaint about the arrest. Benny stopped answering Walsh\'s calls.', 'They shouted on the sidewalk and went separate ways. Nobody was hurt. Benny moved across town.'][o.k || 0] },
        end: { good: 'Walsh keeps a photo of the old squad in his visor. He showed it to you, and named everybody in it.', mixed: 'Walsh is quieter on the ride. He talks about Benny like a case now.' } }] },
  { id: 'pp', d: null, kind: 'partner', pt: 'park', need: riding('park'), people: {
      mina: { name: 'Mina Park', icon: '🛍', role: 'Park\'s cousin, runs the counter', look: L('f', '#be123c', '#1f2937', '#111827', '#e8c39e') },
      windbr: { name: 'A man in a windbreaker', icon: '🧥', role: 'Selling "protection"', look: L('m', '#4b5563', '#1f2937', '#78716c', '#e0b48f') } },
    beats: [
      { at: (d) => SHOP[d], start: ready('park'), cue: 'Park wants to check on a cousin, inside', icon: '🛍', kick: 'PARK\'S CASE · MINA', who: ['mina'],
        set: () => [['park', 'My cousin Mina works the counter here.'], ['mina', 'A man comes Fridays. Says break-ins are up. Says fifty a week and nothing happens to my glass.'], ['park', 'She paid twice. She told me last night.']],
        opts: () => [['Write down everything she remembers about him.', 'good', [['mina', 'Windbreaker. Gray car, no hubcap, back left. He says "glass" a lot.']], { pt: 2 }],
          ['Ask if her camera covers the counter on Fridays.', 'good', [['mina', '(she points up) It does. It\'s old. (she finds Friday) There. That\'s him.']], { pt: 2 }],
          ['Tell her to keep paying until we have more.', 'mixed', [['park', '(quiet) Keep paying. Fifty a week. That\'s the advice.']], { pt: -2 }],
          ['Say we will wait out back and grab him Friday.', 'slip', [['park', 'Grab him. For what? He hasn\'t asked us for anything.']], {}, { what: 'Planned to detain a man on a relative\'s word with no crime observed.', out: 'Detention without cause, counseled.' }]],
        hq: { q: { good: 'A man in a windbreaker comes to Mina\'s counter on Fridays. Will he come this Friday?', mixed: 'Mina Park is paying fifty a week, on police advice. Who else on the street is paying?', slip: 'Park told Mina there will be no grab out back. What will the man in the windbreaker say Friday?' },
          up: 'Park printed a still from an old shop camera and pinned it inside his locker.',
          a: (o) => ['Two other shops on the block pay the same man, same day. Detectives want to hear him make the ask on Friday, with you there.', 'The camera has him on three Fridays. Detectives ran the gray car: registered to a man with two old extortion arrests. Friday, he\'s due.', 'Mina paid again. So did the dry cleaner next door. Park asked detectives to take it, and they said Friday.', 'Park told detectives himself. Friday, he\'s due, and Park wants you there doing it right.'][o.k || 0] } },
      { at: (d) => SHOP[d], gap: 1, cue: 'Friday. The man in the windbreaker is inside', icon: '🧥', kick: 'PARK\'S CASE · FRIDAY', who: ['windbr', 'mina'],
        set: () => [['narr', 'Friday. The windbreaker at the counter. Park in the back aisle, holding a box of envelopes he doesn\'t need.'], ['windbr', 'Fifty, sweetheart. Glass is expensive. You know how it is.'], ['mina', '(her eyes go to the aisle)']],
        opts: () => [['Let him finish the ask, then step out and arrest.', 'good', [['windbr', '(he turns, slowly) I was just talking about glass.'], ['park', 'We heard about the glass.']], { pt: 2, trust: 2 }],
          ['Note his face and plate, and radio it in after.', 'good', [['narr', 'He leaves with the fifty. The plate is on the air before his car reaches the corner. Detectives take him at a red light.']], { pt: 1, trust: 1 }],
          ['Step out before he asks, and question him.', 'mixed', [['windbr', 'Question me about what? I\'m buying gum.']], { pt: -1 }],
          ['Chase his car out of the lot on foot, alone.', 'slip', [['park', '(over the radio) Let it go. Plate\'s on camera. Let it go.']], {}, { what: 'Left a partner and pursued a vehicle alone on foot over a property crime.', out: 'Unsafe pursuit, counseled.' }]],
        hq: { q: { good: 'The man in the windbreaker is in a cell. Who was he collecting for?', mixed: 'The man in the windbreaker bought gum and left. Will he come back to Mina\'s?', slip: 'The man in the windbreaker drove off with Park on the radio. Does he know Mina called the police?' },
          up: 'The detectives\' board has a new photo: a windbreaker, three shops, one gray car.',
          a: (o) => ['He was collecting for nobody. Just him, eleven shops, two years. Mina\'s block got its money back in a church basement, envelope by envelope.', 'He gave up the list of eleven shops for a lighter charge. Mina hung the still from her camera behind the counter, with "PAID IN FULL" on it.', 'He skipped Mina\'s and kept collecting down the block. Detectives took him a month later at the dry cleaner\'s.', 'He knew. He never came back to Mina\'s. Her front glass was cracked the next week. Nobody saw who.'][o.k || 0] },
        end: { good: 'Mina sends Park to work with a bag of something every Friday now. Half of it is for you.', mixed: 'Park checks on Mina\'s shop every shift. He doesn\'t ask you to come in.' } }] },
  { id: 'pc', d: null, kind: 'partner', pt: 'castillo', need: riding('castillo'), people: {
      lucia: { name: 'Lucia Castillo', icon: '🧾', role: 'Castillo\'s niece, nineteen', look: L('f', '#2563eb', '#1f2937', '#1c1917', '#c68e63') } },
    beats: [
      { at: (d) => CAFE[d], start: ready('castillo'), cue: 'Castillo\'s niece is waiting for her, inside', icon: '🧾', kick: 'CASTILLO\'S CASE · LUCIA', who: ['lucia'],
        set: () => [['castillo', 'My niece. She wants a second opinion that isn\'t mine.'], ['lucia', 'A remote job. They sent a check for two thousand before I\'ve done anything.'], ['lucia', 'I keep five hundred, buy gift cards with the rest, and send the codes. Tonight.']],
        opts: () => [['Have her call the bank on the back of the check.', 'good', [['lucia', '(on hold, then quiet) They say it will bounce in a week. After I\'ve spent it.']], { pt: 2 }],
          ['Tell her the job is a scam, and show her why.', 'good', [['lucia', '(she reads the email again) "Urgent." "Gift cards." Oh. Oh no.']], { pt: 1 }],
          ['Let her send the codes, to see who gets them.', 'slip', [['castillo', 'No. Not with her money, and not with her name.']], {}, { what: 'Suggested a relative complete a fraud to trace the suspects.', out: 'Poor judgment, counseled.' }],
          ['Tell Castillo to handle her own family alone.', 'mixed', [['castillo', '(evenly) I asked because I am her family.']], { pt: -3 }]],
        hq: { q: { good: 'Lucia Castillo didn\'t send the codes. Somebody is still waiting for them tonight.', mixed: 'Castillo is handling her niece alone. Did Lucia send the codes?', slip: 'Lucia Castillo heard an officer say to send the codes. Will she?' },
          up: 'Castillo forwarded a scam email to the fraud unit at 2 a.m., with one line: "Mine."',
          a: (o) => ['The "employer" called Lucia nine times. Fraud says the same email went to forty students at the community college. They want her to take the next call with you there.', 'The fraud unit has the email. The "employer" wants to meet Lucia in person, at the café, to "fix the paperwork."', 'Castillo stopped it. Lucia still has the check. The "employer" wants to meet her at the café to "fix the paperwork."', 'Lucia didn\'t send the codes. Castillo won\'t talk about it. The "employer" wants to meet at the café.'][o.k || 0] } },
      { at: (d) => CAFE[d], gap: 1, cue: 'Lucia\'s "employer" is meeting her, inside', icon: '🧾', kick: 'CASTILLO\'S CASE · THE MEETING', who: ['lucia'],
        set: () => [['narr', 'A man in a good jacket sits across from Lucia with a folder. He wants her bank login, "for direct deposit."'], ['castillo', '(beside you, at the counter) Fraud is on the way. You have the room.']],
        opts: () => [['Sit down, show the badge, and ask for his ID.', 'good', [['narr', 'His ID says one name, his folder another. Fraud walks in while he\'s still explaining.']], { pt: 2, trust: 1 }],
          ['Let fraud make the approach, and cover the door.', 'good', [['narr', 'He sees the detectives and stands. The door is you. He sits back down.']], { pt: 2, trust: 1 }],
          ['Take his folder from the table, and read it.', 'mixed', [['castillo', '(low) Not before he\'s detained. Now it\'s a suppression motion.']], { pt: -1 }],
          ['Grab his arm before he can stand up to leave.', 'slip', [['narr', 'Hands on before anybody has the grounds to detain him. He shouts for the manager.']], {}, { what: 'Used force to hold a man before there were grounds to detain him.', out: 'Unnecessary force, counseled.' }]],
        hq: { q: { good: 'The man in the good jacket had forty students\' names in his folder. Who is next on the list?', mixed: 'The man in the good jacket has a lawyer and a question about his folder.', slip: 'The man in the good jacket wants the name of the officer who grabbed him.' },
          up: 'The community college posted a scam warning on every bulletin board, with Lucia\'s words on it.',
          a: (o) => ['The folder had forty names. Fraud called every one. Thirty-one hadn\'t sent anything yet. Lucia wrote the warning the college put up.', 'He was the fourth link in a ring out of the county. Fraud got the other three by Friday. Lucia wants to know how you get into the fraud unit.', 'The folder was suppressed. Fraud built the case from the emails instead, slower. He took a plea a month later.', 'His lawyer filed on the grab. The case held, barely. Castillo read your report and handed it back without a word.'][o.k || 0] },
        end: { good: 'Castillo said "thank you" in the car, once, looking at the road. It was the whole conversation.', mixed: 'Castillo hasn\'t brought her family up again. You notice.' } }] }];

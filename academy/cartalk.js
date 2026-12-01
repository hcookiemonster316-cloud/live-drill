// Talk in the car (dialogue recs D28, D29, D30; interaction rec 30; natural-speech recs 6, 16, 40, 72, 77, 78). Your
// partner never starts a story uninvited: on a quiet stretch a chip shows the question they'd open with ("You ever lock
// your keys in a running car?"), and the story starts only if you answer it (Sable, The Last of Us Part II; stories are
// launched and taken up, Mandelbaum). You answer inside the story too: a listener's "Oh no." makes the story better and
// its ending land (Bavelas 2000). Stories end on a beat, not a lesson. A call cuts it off in your partner's own way, and
// the next quiet stretch picks it up from where it stopped, in their words ("Anyway. The possum."), not a stock line
// (Veilguard's resumable banter). After a call, your partner says a word about it, once. Park by a diner, the river, a
// church or an old scene, and your partner has a line about the place (BioShock Infinite).
// Loop: drive the city. Reads the partner riding with you, your last call and the place you stop; feeds your RP and
// the stories you've heard. Cheap: a check every half second, one strip element.
// A line starting with "> " is yours.
const STORIES = {
  walsh: [
    { hook: 'You ever lock your keys in a running car?', back: 'Anyway. The coat hanger.', lines: ['> No. Did you?', 'First week. 1999. Engine running, lights on, doors locked.', '> Oh no.', 'Sergeant drove out. Looked at me. Looked at the car. Drove away.', 'Came back an hour later with a coat hanger and a coffee.', '> For you?', 'One coffee. He drank it while I worked the hanger.'] },
    { hook: 'There was a lady on Palm who called us every Tuesday.', back: 'Anyway. The possum.', lines: ['> Every Tuesday?', 'Every Tuesday. A prowler in the yard.', 'Every Tuesday, a possum.', '> Oh no.', 'Then one Tuesday it wasn\'t. Her grandson, asleep in the shed. Hiding from somebody.', 'I still slow down past that shed.'] },
    { hook: 'My wife says I talk to the radio more than I talk to her.', back: 'Anyway. My wife.', lines: ['> Do you?', 'She\'s not wrong. The radio doesn\'t ask how my day was.', 'She knows every dispatcher\'s voice now.', '> Seriously?', 'She waits up when it\'s Sloane. Says Sloane only sounds bored when it\'s bad.'] },
    { hook: 'Ever been held hostage by a goose?', back: 'Anyway. The goose.', lines: ['> Is that a real call?', 'Park pond. 2006. Man on a bench. Goose between him and his car.', 'Forty minutes he\'d been sitting there.', '> What did you do?', 'Sat down next to him.', 'Goose got bored before we did.'] },
    { hook: 'You know why I don\'t eat at the Shell on Fifth?', back: 'Anyway. The hot dog.', lines: ['> Why?', 'Hot dog off the roller. Four in the morning. Third year on.', 'Twenty minutes later, a domestic. Middle of a shouting match.', '> Oh no.', 'I had to ask to use their bathroom.', 'They stopped fighting to show me where it was.'] },
    { hook: 'The first guy I ever arrested sends me a Christmas card.', back: 'Anyway. The cards.', lines: ['> Seriously?', 'Every December. Stole a car when he was nineteen.', 'I was decent to him in the back seat. That\'s all I did.', '> What does it say?', '"Still not stealing cars." Same line every year.'] }],
  park: [
    { hook: 'Okay, confession. I failed the driving course twice.', back: 'Okay, so. The cones.', lines: ['> Twice?', 'Twice. The cones are still afraid of me.', 'Third time, the instructor said, pretend the cones are your grandmother.', '> Did it work?', 'Zero cones. She\'d be proud. She\'s terrifying.', 'Anyway. Watch your mirror on this turn.'] },
    { hook: 'Do you ever think about how many people we see in a shift?', back: 'Okay. Where was I. Red lights.', lines: ['> Like fifty?', 'Fifty. A hundred?', 'And for most of them, we\'re the only cop they talk to all year.', '> Huh.', 'So to them, the whole department is this car.', 'I think about it at red lights. Is that weird? It\'s weird.'] },
    { hook: 'My dad drove a cab in this city for thirty years.', back: 'Okay, so. The map.', lines: ['> Yeah?', 'Knew every shortcut. Every bakery open at four a.m.', 'When I joined, he gave me a map with his notes on it.', '> You still have it?', 'In my locker. Half of it\'s wrong now. The bakery\'s a phone store.'] },
    { hook: 'Can I tell you the worst thing I ever said on the radio?', back: 'Okay. So. Sweetheart.', lines: ['> Please.', 'First week. I meant to say "en route." I said "on my way, love."', '> No.', 'To Velvet. On the main channel.', 'She said, "Copy, sweetheart." Walsh still calls me sweetheart.'] },
    { hook: 'I keep a list of every dog I meet on a call.', back: 'Okay. The dog list.', lines: ['> How many?', 'Two hundred and six. One column for good boy, one for bit me.', '> And?', 'Two hundred and five good boys.', 'The one that bit me was having a hard day. I still think that.'] },
    { hook: 'Is it bad that I practice talking to people in the mirror?', back: 'Okay. The mirror.', lines: ['> Practice what?', '"Hi, I\'m Officer Park, what\'s going on today." Different ways.', '> Which one works?', 'The one where I don\'t say "today." Nobody says "today."'] }],
  castillo: [
    { hook: 'My first squad had a cadet a lot like you.', back: 'The cadet. The plate.', lines: ['> Like me how?', 'Smart. Fast. Sure of everything.', 'Third week, she stopped a car on the wrong plate. Ran it twice. Wrong both times.', '> Her typing.', 'Her typing. She wrote the stop up herself and pinned it to the board.', 'She\'s a lieutenant now.'] },
    { hook: 'People think the job is the calls.', back: 'Where was I. Noticing.', lines: ['> Isn\'t it?', 'A third of it, maybe.', 'The rest is driving, and noticing, and being somewhere when nothing\'s happening.', '> Like now.', 'Like now.'] },
    { hook: 'I almost quit in my second year.', back: 'The river curve.', lines: ['> Why?', 'A crash on the river curve. I was first on scene.', 'I did everything right. It didn\'t matter.', '> What kept you?', 'A sergeant who didn\'t say anything. He sat in the car with me until the sun came up.'] },
    { hook: 'You know why I make everybody read it back?', back: 'My plate.', lines: ['> The cadet with the plate.', 'Before her. My own first stop. I read a plate as clean. It wasn\'t.', '> What happened?', 'Nothing happened.', 'It could have.'] }],
  any: [
    { hook: 'You hear about the pelican on the pier?', back: 'So. Sergeant Beak.', lines: ['> No?', 'He steals sandwiches. From cops. Specifically cops.', 'Somebody named him Sergeant Beak.', '> Sergeant Beak.', 'There\'s a report on file. An actual report.', 'Do not feed Sergeant Beak.'] },
    { hook: 'Somebody keeps leaving a lawn chair at Fifth and Palm.', back: 'The chair.', lines: ['> Why?', 'Nobody knows. Three weeks now. Public works took it. It came back.', '> Same chair?', 'Different chair. Same spot.', 'Somebody\'s committed.'] }]
};
// how each partner stops talking when the radio goes, and how they say a word about the last call (recs 72, 78)
const CUT = { walsh: ['Hang on.', '(turns the radio up and says nothing)'], park: ['Oh, go, go.', 'Wait, is that us?'], castillo: ['Later.', 'Radio.'] };
const AFTER = {
  walsh: { good: [['That one at {w}. You were good with them.', '> Thanks.', 'Mm.'], ['{w}. Clean.', '> It felt slow.', 'Slow is fine. Slow is most of it.']], rough: [['{w}.', '> I know.', 'Yeah. Next one.'], ['You want to talk about {w}?', '> Not really.', 'Okay.']] },
  park: { good: [['Okay, {w}? That was really good. I wrote it down.', '> You write everything down.', 'Good things. Bad things go in the other notebook.'], ['How did you know to do that at {w}?', '> I didn\'t. I guessed.', 'Okay, well, guess like that again.']], rough: [['So. {w}.', '> Don\'t.', 'I wasn\'t going to. I was. I\'m not.'], ['{w} was rough, huh.', '> Yeah.', 'Mine was worse. My first one. Remind me to tell you.']] },
  castillo: { good: [['{w}. That was right.'], ['{w}. Good read.', '> Thanks.', 'Don\'t thank me. Do it again.']], rough: [['{w}. What would you change?', '> Slow down.', 'Good. Do that.'], ['{w}. Tell me the first thing you\'d do different.', '> Listen first.', 'Yes.']] }
};
const PLACE = [[/diner|grill|cafe|café|espresso|bakery|lunch|pizza/i, ['Best coffee on the beat. Worst parking.', 'They kept the lights on for us during the storm last year. Coffee all night.', 'Owner knows every cop by their order. Pick yours.']], [/church|chapel/i, ['Pastor here runs the food bank Thursdays. Good to know when somebody needs it.', 'Half the neighborhood comes through here on Sunday.']],
  [/park|plaza|green/i, ['Kids play here after school. I slow down past it.', 'Somebody fixed the fountain. Took the city two years.']], [/marina|river|pier|harbor|bay/i, ['Water calls scare me. People don\'t know how cold it gets.', 'Sergeant Beak, the pelican, lives around here. Lock your lunch.']], [/school/i, ['Drop-off is chaos. Be here at 7:45 and you prevent three fender benders.']], [/motel|pawn|bail/i, ['We get called here a lot. Most of the people here never call anybody.']]];
// when a story ends you can answer it your way, for a few seconds (owner's call, 2026-11-30: responses that fit the
// moment and the player's own personality). Your words, five per tone; your partner's answer, five per tone, their voice.
// Curious asks for more, and the partner gives a closing detail; a tone they like builds partner trust.
const ENDYOU = {
  warm: ['That\'s a good one. Thanks for telling me.', 'I\'m glad you told me that.', 'That stuck with you, huh.', 'I like hearing these.', 'That\'s a real story.'],
  curious: ['Wait. What happened after?', 'Do you ever think about it still?', 'Would you do it the same way now?', 'Then what?', 'How did that change you?'],
  funny: ['That\'s going in my memoir. Under your name.', 'I\'m telling everybody at the academy.', 'You should do stand-up.', 'Okay, that\'s a ten.', 'I need a sequel.'],
  straight: ['Noted.', 'Good lesson.', 'I\'ll remember that one.', 'Copy that.', 'Makes sense.']
};
const ENDBACK = {
  walsh: { likes: ['straight', 'funny'],
    warm: ['Don\'t get mushy on me. Watch the road.', 'Ha. Okay. You\'re all right, kid.', 'Appreciate it. My wife\'s heard it forty times.', 'Hm. Thanks. Signal your turn.', 'You\'re a good audience. Rare.'],
    curious: ['After? I bought the sergeant a coffee every Friday for a year.', 'Sometimes. Mostly when I\'m parked.', 'Same way. Faster.', 'Then nothing. That\'s the job. Most of it\'s then nothing.', 'Made me slow down. Not driving. Everything else.'],
    funny: ['Ha! Use my good side.', 'Tell \'em I was taller.', 'Ha. I\'ve got forty more like it.', 'Ha. Don\'t tell Sloane.', 'Kid, I was doing stand-up before you were born. In the back of a squad car.'],
    straight: ['Good. That\'s why I told it.', 'Yep.', 'That\'s the whole point.', 'Good. Write it on your hand.', 'Right.'] },
  park: { likes: ['warm', 'funny'],
    warm: ['Oh! Okay. Thanks. I don\'t usually tell people that one.', 'Really? Okay. That\'s nice.', 'Thanks. You\'re easy to talk to. Is that weird to say?', 'Okay, I\'m blushing. Ignore that.', 'Thanks. I needed somebody to say that.'],
    curious: ['After? I wrote it in my notebook. I write everything down.', 'All the time. Is that bad?', 'No way. I\'d do it better. I hope.', 'Then I called my mom. Don\'t tell anybody.', 'It made me want to be good at this. Like, really good.'],
    funny: ['Ha! Please don\'t.', 'Okay, you\'re funny. I\'m writing that down.', 'Ha. My grandmother would love you.', 'Stop, I\'ll miss the turn.', 'Ha! Okay. Two hundred and seven good boys.'],
    straight: ['Okay. Yes. Good.', 'Right. Lesson learned. Mostly.', 'Copy. Copy that. Yes.', 'Okay. Mirror check.', 'Right.'] },
  castillo: { likes: ['curious', 'straight'],
    warm: ['Hm. Thank you. Eyes on the road.', 'That\'s kind. Don\'t make it a habit.', 'I don\'t tell many people that.', 'Thank you. That one stays in this car.', 'Hm. You listen well. Keep that.'],
    curious: ['After? I did my job the next day. That\'s what you do.', 'Every time I drive past it.', 'Same way. Slower.', 'Then I learned to sit with it.', 'It taught me what I can\'t control. That\'s most things.'],
    funny: ['Hm. Don\'t.', 'You\'re lucky I like you.', 'Save it for the debrief.', '(almost smiles) No.', 'That\'ll cost you a report rewrite.'],
    straight: ['Good. That\'s the lesson.', 'Right.', 'Good. Use it.', 'That\'s why I told you.', 'Correct.'] }
};

// your answer to this story in particular (owner's call, 2026-12-01: call and response): three replies that answer what
// was just told, and your partner's answer to each. Stories without their own fall back to the general answers.
const STORYRE = {
  'You ever lock your keys in a running car?': [['w:At least he came back.', 'With coffee for himself. But yeah. He came back. That\'s the sergeant I try to be.'], ['c:Did you ever lock them in again?', 'Never. I check my pocket for keys every time I get out. Twenty-five years. My wife thinks it\'s a tic.'], ['f:He drank it in front of you?', 'Slowly. Making eye contact. Best lesson I ever got.']],
  'There was a lady on Palm who called us every Tuesday.': [['w:Good thing somebody still went.', 'That\'s the whole lesson. The hundredth possum call, you still go like it\'s the first.'], ['c:Who was the boy hiding from?', 'Not my story to tell. He\'s grown now. He\'s okay. That\'s all I\'ll say.'], ['s:Nobody stops taking the calls.', 'Nobody on my shift. Not while I\'m around.']],
  'My wife says I talk to the radio more than I talk to her.': [['w:She sounds like she worries about you.', 'Every shift. Thirty years. She just does it by listening to Sloane.'], ['c:Does she know your voice on there too?', 'She says I sound bored when I\'m scared. Same as Sloane. She says that\'s how she knows I\'m fine or not.'], ['f:So she\'s a dispatcher now.', 'Unpaid. Very strict. Don\'t make her mad.']],
  'Ever been held hostage by a goose?': [['f:Who won?', 'The goose, technically. It left on its own terms. We let it think that.'], ['c:Why didn\'t you just walk him around it?', 'You ever look a goose in the eye? It had a plan. I didn\'t.'], ['w:You sat with him. That was nice.', 'Forty minutes alone with a goose is a long time. Nobody should do it alone.']],
  'You know why I don\'t eat at the Shell on Fifth?': [['f:So you ended a fight by needing the bathroom.', 'Best de-escalation of my career. Not in any manual.'], ['c:What were they fighting about?', 'Who got the last hot dog. It had been sitting there since morning. Neither of them should have wanted it.'], ['s:Sometimes just showing up is enough.', 'Most times. A uniform walking in changes a room before you say a word.']],
  'The first guy I ever arrested sends me a Christmas card.': [['w:That\'s a good card to get.', 'Best mail I get all year. Better than the electric bill.'], ['c:Did you ever write back?', 'Every year. One line. "Proud of you." Same line. Twenty years.'], ['s:Sounds like it stuck.', 'He stuck. That\'s rare. You\'ll learn that. When one sticks, you hold onto it.']],
  'Okay, confession. I failed the driving course twice.': [['w:Third time\'s what counts.', 'That\'s what she said. Then she made me do it a fourth time anyway, to be sure.'], ['c:Who was the instructor?', 'Castillo. Before she was a sergeant. She still remembers the cones. All of them.'], ['f:How many cones?', 'Eleven the first time. Eight the second. The cones have a union now because of me.']],
  'Do you ever think about how many people we see in a shift?': [['w:Then let\'s make it a good car.', 'Yeah. Yeah, okay. I like that. A good car.'], ['c:What do you think they remember?', 'Whether we listened. Not what we said. Whether we listened.'], ['s:It\'s not weird. It\'s the job.', 'Okay, good. I was worried it was just me.']],
  'My dad drove a cab in this city for thirty years.': [['w:You\'re driving his streets now.', 'I think about that every shift. He\'d be scared for me. He\'d also tell me I take turns too wide.'], ['c:What would he think of the bakery becoming a phone store?', 'He\'d be furious. He bought a roll there every morning for twenty years. He\'d go to the phone store and ask for a roll.'], ['f:Do you take his shortcuts?', 'Half of them are one-way streets now. I learned that the hard way. Twice.']],
  'Can I tell you the worst thing I ever said on the radio?': [['f:"Copy, sweetheart." Velvet\'s good.', 'She\'s too good. I couldn\'t key up for a week.'], ['c:What did you actually say?', 'I said "Love you, bye." Out of habit. I\'d just hung up with my mom.'], ['w:Everybody\'s got one.', 'Walsh says his is worse. He won\'t tell me what it is. That\'s how I know it\'s really bad.']],
  'I keep a list of every dog I meet on a call.': [['w:That\'s a good list to keep.', 'Some shifts it\'s the best thing I write down.'], ['c:What\'s the best name so far?', 'A pit bull named Sir Reginald Fluffington. Number 112. He wore a bow tie.'], ['f:Including the one that bit you?', 'He\'s on there. With a little note: "Bad day. Good dog."']],
  'Is it bad that I practice talking to people in the mirror?': [['w:Not bad. It shows you care how it lands.', 'That\'s what I tell myself. My roommate says it\'s creepy.'], ['c:What do you practice?', 'Knocking on a door with bad news. I hope I never use it. I practice anyway.'], ['f:Does the mirror ever argue back?', 'Every morning. It wins.']],
  'My first squad had a cadet a lot like you.': [['c:A lot like me how?', 'Thorough. Too thorough. Slow at it. Then fast at it. That\'s the order it goes.'], ['w:Sounds like you were proud of her.', 'I still am. I don\'t tell her. I\'m not telling you either. Watch the road.'], ['s:I\'ll write my own stops up.', 'Good. That\'s the point of the story.']],
  'People think the job is the calls.': [['c:What is the job, then?', 'This. The driving. The waiting. What you notice between. The calls are the part they film.'], ['w:I like the quiet parts too.', 'Good. Most people hate them. The ones who like them last.'], ['s:Eyes open between calls.', 'Exactly that. Read it back.']],
  'I almost quit in my second year.': [['w:I\'m glad you stayed.', 'So am I. Most days.'], ['c:Did he ever say anything?', 'Not a word. At sunrise he said, "Breakfast?" That was it. That was the whole speech.'], ['s:Sometimes being there is enough.', 'Sometimes it\'s everything. Remember that when it\'s your turn to sit in the car.']],
  'You know why I make everybody read it back?': [['c:What could have happened?', 'Wrong address. Wrong car. Wrong person. One word heard wrong and a whole night goes sideways.'], ['s:I\'ll read it back every time.', 'Every time. Even when you\'re sure. Especially when you\'re sure.'], ['w:Sounds like you learned it the hard way.', 'Somebody did. Not me. I just watched.']],
  'You hear about the pelican on the pier?': [['f:Sergeant Beak outranks me.', 'He outranks everybody. He has a report.'], ['c:Why only cops?', 'We eat in the car with the windows down. He figured it out. Smart bird.'], ['s:I\'ll lock my lunch.', 'Lock it twice. He knows how doors work.']],
  'Somebody keeps leaving a lawn chair at Fifth and Palm.': [['c:Has anybody ever seen who does it?', 'Nobody. We drove by at three in the morning once on purpose. Chair already there.'], ['f:Maybe it\'s the pelican.', 'Don\'t joke. Sergeant Beak is capable of anything.'], ['w:Somebody likes the view.', 'Whoever it is, I hope they\'re enjoying it. Somebody should.']]
};
export function installCarTalk(H) {
  const S = H.S, rnd = (a) => a[Math.floor(Math.random() * a.length)]; let t = 0, chip = null, strip = null, cur = null, li = 0, lineT = 0, quietT = 0, parkT = 0, saidPlace = {}, held = null, afterWhere = null;
  const el = () => { if (!strip) { strip = document.createElement('div'); strip.className = 'carTalk'; strip.setAttribute('aria-live', 'polite'); strip.hidden = true; document.body.appendChild(strip); } return strip; };
  const say = (who, line) => { const me = /^> /.test(line), w = me ? 'You' : who, l = me ? line.slice(2) : line; const s = el(); s.hidden = false; if (H.beep) H.beep(me ? 440 : 520, .02, 'sine', .006); /* a soft tick as each line lands */ s.innerHTML = '<b' + (me ? ' class="me"' : '') + '>' + H.esc(w) + '</b> ' + H.esc(l); s.classList.remove('in'); void s.offsetWidth; s.classList.add('in'); H.log && H.log(w, l); };
  const hide = () => { if (strip) strip.hidden = true; };
  function pick(k) { const done = (S.ctHeard = S.ctHeard || {}), pool = (STORIES[k] || []).concat(STORIES.any); const kl = (STORIES[k] || []).length; for (let i = 0; i < pool.length; i++) { const key = i < kl ? k + i : 'any' + (i - kl); if (!done[key]) return { key, s: pool[i] }; } return null; }
  // the chip is the question your partner would open with; answering it starts the story
  function showChip(p) { if (chip) return; const s = held ? null : pick(p.k); chip = document.createElement('button'); chip.type = 'button'; chip.className = 'ctChip'; chip.textContent = held ? p.short + ': "' + held.back + '"' : s ? p.short + ': "' + s.s.hook + '"' : 'Talk with ' + p.short; document.body.appendChild(chip); requestAnimationFrame(() => chip && chip.classList.add('in')); chip.onclick = () => start(p); }
  const dropChip = () => { if (chip) { chip.remove(); chip = null; } };
  // your answer to the story, one of four, for eight seconds while you keep driving
  let ends = null; const dropEnds = () => { if (ends) { ends.remove(); ends = null; } };
  function endChips(k, who, hook) { dropEnds(); const B = ENDBACK[k] || { likes: [] }, own = STORYRE[hook]; ends = document.createElement('div'); ends.className = 'ctEnds';
    if (own) { const TC = { w: ['warm', '🤝'], c: ['curious', '🔍'], f: ['funny', '😄'], s: ['straight', '🎖'] }; own.forEach((r) => { const m = /^([wcfs]):(.*)$/s.exec(r[0]), [t, ic] = TC[m[1]], b = document.createElement('button'); b.type = 'button'; b.className = 'ctChip in'; b.textContent = ic + ' "' + m[2] + '"';
      b.onclick = () => { dropEnds(); say(who, '> ' + m[2]); setTimeout(() => { say(who, r[1]); setTimeout(hide, 4200); }, 1600); (S.tone = S.tone || {})[t] = (S.tone[t] || 0) + 1; H.stat && H.stat('tone_' + t); if (B.likes.indexOf(t) >= 0 && H.ptTrust) H.ptTrust(k, 2); H.saveS && H.saveS(); }; ends.appendChild(b); }); }
    else
    [['warm', '🤝'], ['curious', '🔍'], ['funny', '😄'], ['straight', '🎖']].forEach(([t, ic]) => { const mine = rnd(ENDYOU[t]), b = document.createElement('button'); b.type = 'button'; b.className = 'ctChip in'; b.textContent = ic + ' "' + mine + '"';
      b.onclick = () => { dropEnds(); say(who, '> ' + mine); setTimeout(() => { say(who, rnd(B[t])); setTimeout(hide, 3800); }, 1600); (S.tone = S.tone || {})[t] = (S.tone[t] || 0) + 1; H.stat && H.stat('tone_' + t); if (B.likes.indexOf(t) >= 0 && H.ptTrust) H.ptTrust(k, 2); H.saveS && H.saveS(); };
      ends.appendChild(b); });
    document.body.appendChild(ends); { const st = document.querySelector('.carTalk'), r = st && st.getBoundingClientRect(); if (r && r.height) ends.style.bottom = Math.round(innerHeight - r.top + 8) + 'px'; } /* always just above the story strip, however many lines it wraps to */ setTimeout(dropEnds, 8000); }
  function start(p) { dropChip(); if (held) { cur = held; held = null; li = cur.at; lineT = 0; say(p.short, cur.back || 'Anyway.'); lineT = 2.6; H.stat && H.stat('ctResumed'); return; } const s = pick(p.k); if (!s) { say(p.short, { walsh: 'I\'m out of stories. Let\'s just drive.', park: 'Okay, I\'m out. I have to go live more.', castillo: 'That\'s all I\'ve got. Watch the road.' }[p.k] || 'Let\'s just drive.'); setTimeout(hide, 3000); return; } cur = { key: s.key, lines: [s.s.hook].concat(s.s.lines), back: s.s.back, at: 0, who: p.short, k: p.k }; li = 0; lineT = 0; }
  // a call cuts in: hold the story where it was
  function interrupt() { if (!cur) return; held = Object.assign({}, cur, { at: li }); if (!cur.after) { say(cur.who, rnd(CUT[cur.k] || ['Hold that thought.'])); setTimeout(hide, 2200); } else held = null; cur = null; }
  function tick(dt) { t -= dt; if (t > 0) return; t = .5; const p = H.partner(); if (!p || !H.inCar() || H.inside()) { dropChip(); if (cur) interrupt(); return; }
    if (H.onCall()) { dropChip(); if (cur) interrupt(); quietT = 0; return; }
    if (!H.free()) return;
    // the story, a line every few seconds while you drive; your own lines come quicker
    if (cur) { lineT -= .5; if (lineT <= 0) { if (li < cur.lines.length) { const l = cur.lines[li]; say(cur.who, l); li++; lineT = /^> /.test(l) ? 2.4 : 4.2; } else { if (!cur.after) { S.ctHeard = S.ctHeard || {}; S.ctHeard[cur.key] = 1; H.heard && H.heard(cur.k); H.stat && H.stat('ctStories'); if (ENDBACK[cur.k] || STORYRE[cur.lines[0]]) endChips(cur.k, cur.who, cur.lines[0]); } cur = null; setTimeout(hide, 1500); } } return; }
    quietT += .5;
    // a word about the call you just cleared, once (rec 78)
    const lw = S.lastCallWhere; if (lw && lw !== afterWhere && quietT > 5 && AFTER[p.k]) { afterWhere = lw; const g = /[SAB]/.test(((S.recentG || []).slice(-1)[0]) || 'B'), L = rnd(AFTER[p.k][g ? 'good' : 'rough']).map((x) => x.replace(/\{w\}/g, lw)); cur = { key: 'after', lines: L, at: 0, who: p.short, k: p.k, after: 1 }; li = 0; lineT = 0; H.stat && H.stat('ctAfter'); return; }
    // a quiet stretch earns the chip; never more than one offer at a time
    if (quietT > 12 && !chip) showChip(p);
    // parked by a place: one line about it, once a shift
    if (H.stopped()) { parkT += .5; if (parkT > 3) { const l = H.nearLot(); if (l && l.name && !saidPlace[l.name]) { const m = PLACE.find(([re]) => re.test(l.name + ' ' + (l.kind || ''))); if (m) { saidPlace[l.name] = 1; say(p.short, m[1][Math.floor(Math.random() * m[1].length)]); H.stat && H.stat('ctPlace'); setTimeout(() => { if (!cur) hide(); }, 4500); } } parkT = -999; } } else parkT = 0;
  }
  return { tick, interrupt, start, endChips, get cur() { return cur; }, get held() { return held; }, get chip() { return chip; }, PLACE };
}

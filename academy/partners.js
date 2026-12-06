// Partner cases. Each partner who rides with you (Walsh, Park, Sgt. Castillo) has one personal story told in three
// short scenes, one per few shifts together, each after a call clears while they're riding with you. The third scene
// is the turning point: you help them make a choice, the moment is staged (twist card, illustration, a beat of
// silence), and from then on they talk differently at the start of every shift you ride together.
// No fact checks here: these scenes are the breather between calls (one choice per scene, and you can always leave).
export function installPartners(H) {
  const S = H.S; S.pcase = S.pcase || {};
  const st = (k) => (S.pcase[k] = S.pcase[k] || { rides: 0, stage: 0, out: null, last: -1 });
  const set = (k, out) => () => { const s = st(k); s.out = out; if (k === 'park' && out === 'cover') s.bench = 4; H.saveS(); };

  // the scenes: CASES[k][stage](id) -> { lines, twist? }. id is the partner's speaker id for dialogue().
  const CASES = {
    walsh: [
      (w) => ({ lines: [['narr', 'Walsh points at the corner coming up. "Pull over here a minute." There\'s a white cross by the curb, and fresh flowers.'],
        [w, 'Twenty years ago this month.'], [w, 'Don\'t ask yet. Just give me a minute.'], ['narr', 'He sits there with the window down. Then he taps the dash. "Okay. Let\'s go."']] }),
      (w) => ({ lines: [[w, '2004. Kid ran a red light in a stolen Civic. I was right behind him.'], [w, 'Policy said end it when it got dangerous. It got dangerous two blocks before that corner. I didn\'t end it.'],
        ['narr', 'The Civic went through the light at Ibis and hit a minivan. The boy in the back seat was nine.'],
        ['choice', [{ t: '"Why\'d you keep going?"', reply: [[w, 'Because I wanted to catch him. That\'s the honest answer. Took me ten years to say it out loud.']] },
          { t: '"It wasn\'t your fault, Walsh."', reply: [[w, 'Don\'t. He was running from my car. You\'ll learn the difference between your fault and your part.']] },
          { t: '[Wait.]', reply: [[w, '...Thanks. I don\'t get to just say it much.']] }], 'Walsh is waiting to see what you do.']] }),
      (w) => ({ lines: [[w, 'The academy asks me every year to talk to the cadets about pursuits. Every year I say no.'], [w, 'They asked again. What would you do?'],
        ['choice', [{ t: '"Your class needs to hear it from you."', reply: [['fx', set('walsh', 'talk')], [w, 'Yeah. Yeah, I figured you\'d say that.']] },
          { t: '"It\'s your story. You don\'t owe it to anyone."', reply: [['fx', set('walsh', 'quiet')], [w, 'Maybe. I keep thinking it\'s the only thing I\'ve got that\'s worth teaching.']] }], 'Walsh wants a straight answer.']],
        twist: () => st('walsh').out === 'talk'
          ? { title: 'Walsh says yes', text: 'He calls the academy from the car. "Thursday. Tell them to bring questions. Tell them I\'ll answer all of them."', art: 'walsh' }
          : { title: 'Walsh keeps it', text: 'He nods and starts the car. On the way back he stops at the corner and leaves a coffee by the cross, like he does every year.', art: 'walsh' } })
    ],
    park: [
      (p) => ({ lines: [['narr', 'Park keeps looking back at the rear bumper every time you get in the car.'], [p, 'Did you hear anything earlier? When I backed out at the lot? No? Okay. Good. Nothing.']] }),
      (p) => ({ lines: [['narr', 'On your walk-around you find it: a fresh scrape and a cracked bumper cover, with yellow paint from a post.'],
        [p, 'Okay. That was me. Yesterday. I didn\'t turn around and look. I just used the camera.'], [p, 'Castillo\'s already on me about my reports. If this goes in, I\'m done.'],
        ['choice', [{ t: '"Hey. It\'s a dent. Nobody got hurt."', reply: [[p, 'Nobody got hurt. Yeah. I keep telling myself that.']] },
          { t: '"Next time, turn around and look. Slow."', reply: [[p, 'Slow. Right. I was in a hurry to go nowhere.']] },
          { t: '"The camera lies a little. Turn and look."', reply: [[p, 'Turn and look, then the camera. Yeah. I knew that yesterday too.']] }], 'Park looks like he\'s going to be sick.']] }),
      (p) => ({ lines: [[p, 'So. Do I write it up? A damage report goes straight to Castillo.'],
        ['choice', [{ t: '"Write it up today. You\'ll be okay."', reply: [['fx', set('park', 'report')], [p, 'Okay. Okay. Today. Before I chicken out.']] },
          { t: '"It\'s a small dent. Let it go."', reply: [['fx', set('park', 'cover')], [p, 'Yeah? Okay. Small dent. Nobody\'ll notice.']] }], 'Park is waiting on you.']],
        twist: () => st('park').out === 'report'
          ? { title: 'Park writes it up', text: 'He hands Castillo the damage report at end of shift, hands shaking. She reads it, signs it and says, "Thank you for telling me. Now go back it into a space. Turn around and look."', art: 'park' }
          : { title: 'Fleet finds it', text: 'The shop finds the dent at the next service and pulls the in-car video. Park gets a written reprimand for not reporting it. He doesn\'t ride with you for a while.', art: 'park' } })
    ],
    castillo: [
      (c) => ({ lines: [[c, 'I need Thursday morning off. Court.'], [c, 'Not my case. Well. Kind of mine.'], ['narr', 'She doesn\'t say anything else for a few blocks.']] }),
      (c) => ({ lines: [[c, 'Eleven years ago a wrong-way driver came down the eastbound lanes at two in the morning. My brother Marco was in the left lane.'],
        [c, 'The driver lived. He\'s up for parole. They asked if the family wants to speak.'],
        ['choice', [{ t: '"What do you want to tell them?"', reply: [[c, 'I don\'t know. That\'s the problem.']] },
          { t: '"I can drive you. Thursday."', reply: [[c, '...Yeah. Okay. You drive. Don\'t talk.']] },
          { t: '"You don\'t have to go."', reply: [[c, 'I know I don\'t. That\'s why it\'s hard.']] }], 'Castillo is looking out the window.']] }),
      (c) => ({ lines: [['narr', 'Thursday. The courthouse steps, early.'], [c, 'I wrote two letters. One says keep him in. One says I forgive him. I don\'t know which one is true.'],
        ['choice', [{ t: '"Read the true one. Even if it\'s both."', reply: [['fx', set('castillo', 'both')], [c, 'Both. Okay. Both, then.']] },
          { t: '"Read the one that lets you sleep."', reply: [['fx', set('castillo', 'sleep')], [c, 'That one, then. I think I know which.']] }], 'Castillo holds both envelopes.']],
        twist: () => st('castillo').out === 'both'
          ? { title: 'She reads both', text: 'She reads both letters, one after the other. The man at the table cries through the second one. In the car after, she says, "Thanks for driving." Nothing else for an hour.', art: 'castillo' }
          : { title: 'She reads one', text: 'She folds one letter into her pocket and reads the other. Walking out, she drops the folded one in the trash, then goes back and takes it out again.', art: 'castillo' } })
    ]
  };
  // where it ends up (PLAN100 item 31): a fourth scene, a few rides after the turn, decided by two things you did: the
  // choice you helped them make, and how you've treated them on calls since (their trust, partners' "stance"). Each
  // partner wants something (Walsh: to make his worst night worth something; Park: to stop being the rookie who
  // breaks things; Castillo: to put Marco down without letting go of him), and the ending says whether they got it.
  const END = {
    walsh: {
      talk: { good: { lines: (w) => [[w, 'Kid from my Thursday class called off a pursuit last night. Two blocks early. Everybody went home.'], [w, 'His sergeant called me. Said the kid quoted me on the radio. "End it when it gets dangerous."'], [w, 'You pushed me into that room. I don\'t say thank you much, so that\'s what this is.']],
          say: ['"You did the hard part. I just drove."', '"Guess you\'re teaching now."'], reply: [['Don\'t get soft on me. ...But yeah. I\'m teaching now.'], ['Every spring. They asked. I said yes before they finished asking.']], twist: { title: 'Walsh, every spring', text: 'The academy puts him on the schedule for every class. He asks them to list your call sign as his assistant. You never asked. He never mentions it.' } },
        short: { lines: (w) => [[w, 'Thursday talks went fine. They\'re doing it every class now.'], [w, 'I\'m riding with Navarro starting next week. Nothing personal.'], ['narr', 'He says it looking out the window. It\'s a little personal.']],
          say: ['"I get it."', '"Did I do something?"'], reply: [['Yeah. Good.'], ['You did fine on the stuff that\'s easy. The calls where it mattered, you didn\'t listen.']], twist: { title: 'Walsh moves on', text: 'He tells his story every spring now, and it saves somebody. You helped start it. You\'re just not in it anymore.' } } },
      quiet: { good: { lines: (w) => [[w, 'Two years from now I\'m done. Fishing. A boat I can\'t afford.'], [w, 'Every year on that date I stop at the corner. Next year, you drive.'], ['narr', 'It isn\'t a question.']],
          say: ['"I\'ll drive."', '"I\'ll bring the coffee."'], reply: [['Good. Don\'t talk the whole way. Just drive.'], ['Black. Don\'t get the big one. I\'ll be there an hour.']], twist: { title: 'Next year, you drive', text: 'He never told the cadets. He told you. He writes the date in your notebook himself, in pen, and underlines it twice.' } },
        short: { lines: (w) => [[w, 'I put in for days. Quieter.'], [w, 'You\'ve got the job down. You don\'t need an old man telling war stories.'], ['narr', 'He doesn\'t look at you when he says it.']],
          say: ['"I\'d still listen."', '"Enjoy days, Walsh."'], reply: [['Would you? You didn\'t on the calls.'], ['Yeah. You too, kid.']], twist: { title: 'Walsh keeps it to himself', text: 'He keeps his story and his corner and his coffee. Twenty years of it. Nobody hears it but him.' } } } },
    park: {
      report: { good: { lines: (p) => [[p, 'First solo shift Monday. Castillo signed off.'], [p, 'I wrote on my hand: "Tell her first." That\'s from you. Don\'t laugh.'], [p, 'If I scratch it, she\'ll know before the paint dries.']],
          say: ['"You\'re going to be good at this."', '"Back into the space, Park."'], reply: [['I\'m going to be okay at this. Okay is a big step for me.'], ['Turned all the way around. Like a professional.']], twist: { title: 'Park goes solo', text: 'His first solo report lands on Castillo\'s desk with a sticky note: "Nothing happened. Reporting that too." She keeps it.' } },
        short: { lines: (p) => [[p, 'I passed probation.'], [p, 'I asked Castillo for a different training officer for the last part. She said fine.'], [p, 'I did the right thing with the bumper. You just made me feel stupid the whole time after.']],
          say: ['"That\'s fair."', '"Congratulations, Park."'], reply: [['...Yeah. Thanks for saying it.'], ['Thanks. Really.']], twist: { title: 'Park passes, somewhere else', text: 'He made the right call on the bumper and he made it through. He tells it as a story about Castillo now. You\'re not in it.' } } },
      cover: { good: { lines: (p) => [[p, 'I\'m not mad anymore. About the bumper.'], [p, 'You were looking out for me. Wrong way. But you were.'], [p, 'Next time something happens, I\'m telling her. Even if it\'s you.']],
          say: ['"Good. Tell her. Even if it\'s me."', '"I should have told you to report it."'], reply: [['Deal. Wow. Okay. Deal.'], ['Yeah. You should have. I should have too. We\'re both learning.']], twist: { title: 'Park, square with it', text: 'He goes to Castillo on his own a month later about a parking ticket nobody would have found. She looks at him a long time, then signs it. "Better."' } },
        short: { lines: (p) => [[p, 'They\'re moving me to nights.'], [p, 'The reprimand\'s in my file for two years. I keep thinking about how it\'d be if I\'d just written it up.']],
          say: ['"I\'m sorry, Park."', '"It was your call."'], reply: [['Yeah. Me too.'], ['It was. You helped me make the wrong one.']], twist: { title: 'Park, on nights', text: 'The written reprimand follows him for two years. A dent the shop would have fixed in an hour.' } } } },
    castillo: {
      both: { good: { lines: (c) => [[c, 'Safety brief Monday. I\'m doing seat belts.'], [c, 'I\'m going to say his name. Marco. In front of all of them.'], [c, 'I want you up front. If I lose it, you finish the slide.']],
          say: ['"I\'ll be up front."', '"You won\'t lose it."'], reply: [['Good. Slide eleven. It\'s just the numbers.'], ['I might. That\'s all right. That\'s the point.']], twist: { title: 'Marco\'s brief', text: 'She gets through slide eleven. The room is quiet for a long time. Three cadets buckle their belts in the parking lot that night before they start the car.' } },
        short: { lines: (c) => [[c, 'Thank you for Thursday.'], [c, 'I\'ve put you on someone else\'s squad for next month. It\'s nothing to do with that. It\'s your calls.']],
          say: ['"Understood, Sergeant."', '"Can I fix it?"'], reply: [['Good.'], ['Do the calls right for a month. Then ask me again.']], twist: { title: 'Castillo, on her own', text: 'She read both letters and slept that night. She just doesn\'t talk about it with you.' } } },
      sleep: { good: { lines: (c) => [['narr', 'Castillo takes the folded letter out of her pocket at a red light.'], [c, 'This is the one I didn\'t read. Keep him in.'], [c, 'I don\'t need it anymore. You hold onto it. I\'ll know where it is.']],
          say: ['[Take it.]', '"You sure?"'], reply: [['Thank you.'], ['No. That\'s why you\'re holding it.']], twist: { title: 'The other letter', text: 'It goes in your locker, still folded. She never asks for it back. Some days she taps the locker on her way past.' } },
        short: { lines: (c) => [[c, 'Still carrying it.'], ['narr', 'She means the letter. That\'s all she says about it, and she rides alone for a while after that.']],
          say: ['"If you want to talk..."', '[Say nothing.]'], reply: [['I don\'t.'], ['...']], twist: { title: 'Still in her pocket', text: 'The letter stays folded. The man stays in. Castillo works doubles for a month and nobody asks why.' } } } }
  };
  function endScene(k, id) { const s = st(k), E = END[k] && s.out && END[k][s.out]; if (!E) return null; const tier = stance(k) === 'short' ? 'short' : 'good', e = E[tier]; s.end = tier;
    return { lines: e.lines(id).concat([['choice', e.say.map((t, i) => ({ t, reply: [[id, e.reply[i][0]]] })), 'How do you answer?']]), twist: () => Object.assign({ art: k, kicker: 'WHERE IT ENDS UP' }, e.twist) }; }
  // how they open a shift once their story has turned
  const AFTER = {
    walsh: { talk: ['Thursday went okay. One kid asked if I\'d do it different. I said yes.', 'I told your class to end it when it gets dangerous. Now I have to listen to myself.'],
      quiet: ['Morning. Coffee\'s on me. Don\'t say anything nice about it.', 'Two more years and I\'m out. I\'m trying to make them quiet ones.'] },
    park: { report: ['Hey. I backed into a space today. Turned all the way around. Like a professional.', 'Castillo said I\'m "coming along." I\'m getting that framed.'],
      cover: ['...Morning.', 'Castillo read me the riot act. Thanks for nothing. Kidding. Half kidding.'] },
    castillo: { both: ['I slept last night. First time in a while.', 'Seat belts, every time. I mean it more than you know.'],
      sleep: ['Still got that letter in my pocket. Don\'t ask.', 'You did good last week. I don\'t say that much.'] }
  };
  // shifts together needed before each scene
  const NEED = [1, 3, 5, 9]; /* the fourth: where it ends up (PLAN100 item 31) */
  let pending = null, shiftNo = 0;
  function onShift(k) { shiftNo++; Object.keys(S.pmem || {}).forEach((pk) => { const m = S.pmem[pk]; if (m.away > 0 && --m.away === 0) { m.t = Math.max(m.t, 45); m.back = 1; } }); /* a partner who asked out comes back after two shifts, willing to start over */ const pk = S.pcase.park; if (pk && pk.bench > 0) pk.bench--; if (k && CASES[k]) { st(k).rides++; } H.saveS(); }
  // a call cleared with a partner aboard: their next scene, if it's time, plays once the street is free
  function afterCall() {
    const p = H.partner(); if (!p || !CASES[p.k]) return; const s = st(p.k);
    if (s.stage >= 4 || s.rides < NEED[s.stage] || s.last === shiftNo) return;
    pending = { k: p.k, id: p.id, at: performance.now() + 2500 };
  }
  function tick() {
    if (!pending || performance.now() < pending.at || !H.free()) return;
    const { k, id } = pending, s = st(k); pending = null; if (s.stage >= 4) return;
    const sc = s.stage === 3 ? endScene(k, id) : CASES[k][s.stage](id); if (!sc) return; if (H.motif) H.motif(k); /* their theme opens each of their scenes (PLAN100 item 75) */ s.last = shiftNo; H.saveS();
    const fin = () => { s.stage++; H.saveS(); if (sc.twist) setTimeout(() => { H.twist(sc.twist()); if (s.stage >= 4 && H.motif) setTimeout(() => H.motif(k, s.end), 900); }, 400); }, talk = (n) => { const rest = sc.lines.slice(n || 0); if (rest.length) H.dialogue(rest, fin, { kicker: k === 'castillo' ? 'SGT. CASTILLO' : k === 'walsh' ? 'BERNIE WALSH' : 'THEO PARK' }); else fin(); };
    if (H.rideScene) H.rideScene({ who: id, key: 'ride:' + k + s.stage, lines: sc.lines }, talk); else talk(0); // it opens in the cruiser (rec 174)
  }
  // a shift's opening line for a partner whose story has turned (null: use their usual lines)
  function startLine(k) { const s = S.pcase[k], a = s && s.out && AFTER[k] && AFTER[k][s.out]; return a ? a[(Math.random() * a.length) | 0] : null; }
  // after a cover-up Park sits out the next four shifts
  const benched = (k) => { const s = S.pcase[k], m = S.pmem && S.pmem[k]; return !!(s && s.bench > 0) || !!(m && m.away > 0); };
  // ---- partners who bring it up ----
  // Each partner remembers the calls you worked together and how you handled them. Their trust in you (0-100) moves
  // with it, and it decides how they act on a call: a partner who trusts you backs your play, one who doesn't goes
  // quiet and second-guesses you. At the start of a later shift they bring up something you did together.
  let last = null; // the most recent change, for the HUD and the debrief
  const PM = (k) => { S.pmem = S.pmem || {}; return (S.pmem[k] = S.pmem[k] || { t: 60, log: [] }); };
  const trust = (k) => (k ? PM(k).t : 60);
  // what happened, and how much it moves their trust
  function remember(c, r, ext) {
    const p = H.partner(); if (!p) return 0; const m = PM(p.k); let d = 0, good = null, what = '';
    if (ext && ext.tone) { d = 1; good = true; what = ext.tone; } /* the way you talk to people (PLAN100 item 40) */
    else if (ext && ext.party) { d = 3; good = true; what = 'got us invited to a block party on a block that used to be trouble'; }
    else if (ext && ext.court) { const k = ext.court; if (k.honest === false) { d = -4; good = false; what = 'stood behind a report that was wrong, on the stand'; } else if (k.honest) { d = 3; good = true; what = 'owned a mistake on the stand instead of covering it'; } else if (k.v === 'held') { d = 2; good = true; what = 'testified and the case held'; } }
    else if (ext && ext.pur) { if (ext.pur === 'term' && !ext.ordered) { d = 6; good = true; what = 'called off that chase before it went bad'; } else if (ext.pur === 'term' && ext.ordered) { d = -2; good = false; what = 'kept chasing until the sergeant had to call it'; } else if (ext.pur === 'air') { d = 4; good = true; what = 'handed that chase to Air One'; } }
    else if (c && c.title) { const all = r && r.n && r.right === r.n;
      if (c.wrap === 'quick' && c.prio <= 2) { d = -4; good = false; what = 'left that ' + c.title.toLowerCase() + ' before it was done'; }
      else if (c.way === 'enforce' && c.rules && c.rules.intent === 'calm') { d = -4; good = false; what = 'came in hard on a calm person at ' + (c.where || 'that call'); }
      else if (all && c.readRight) { d = 4; good = true; what = 'read that person right at ' + (c.where || 'that call'); }
      else if (all) { d = 2; good = true; what = 'handled that ' + c.title.toLowerCase(); }
      else if (r && r.n && r.right === 0) { d = -2; good = false; what = 'missed everything on that ' + c.title.toLowerCase(); } }
    if (!d) return 0; m.t = Math.max(0, Math.min(100, m.t + d)); last = { k: p.k, d, w: what, t: m.t, at: Date.now() };
    m.log.push(Object.assign({ sh: shiftNo, g: good, w: what, where: c && c.where || '' }, ext && ext.tone ? { told: 1 } : {})); /* a tone isn't a story they'd bring up later */ if (m.log.length > 12) m.log.shift(); H.saveS(); return d; }
  const VOICE = {
    walsh: { g: ['That one at {p}. Good police work. I told the guys at the diner.', '{p}. Took me ten years to do that right.'],
      b: ['We should talk about {p}. Not now. Later.', '{p}. I\'ve seen where that goes. Don\'t make it a habit.'] },
    park: { g: ['Remember {p}? I wrote it down. Like, in the notebook.', 'Okay, so, {p}? That\'s exactly what they teach. You actually did it.'],
      b: ['Can I say something? {p} kind of scared me.', 'I keep thinking about {p}. Was that right? It didn\'t feel right.'] },
    castillo: { g: ['{p}. That was right.', '{p}. That\'s the officer I want out here.'],
      b: ['{p}. Not your best.', '{p}. I wrote that down too.'] } };
  // a line from an earlier shift together, once each
  function bringUp(k) { const m = S.pmem && S.pmem[k], V = VOICE[k]; if (!m || !V) return null; const e = m.log.slice().reverse().find((x) => x.sh < shiftNo && !x.told); if (!e) return null; e.told = 1; H.saveS();
    const L = e.g ? V.g : V.b, p = e.where || (/chase/.test(e.w) ? 'that chase' : /stand/.test(e.w) ? 'court' : /street/.test(e.w) ? 'the street stuff' : /party/.test(e.w) ? 'that block party' : 'last week'); return L[(Math.random() * L.length) | 0].replace(/^\{p\}/, p.charAt(0).toUpperCase() + p.slice(1)).replace('{p}', p); }
  // how the partner acts on a call: 'good' backs you, 'short' goes quiet, 'even' in between
  // the small stuff counts too: a partner sees you take a minute with people on the street (up to three times a shift)
  let streetN = 0, streetSh = -1;
  const NOD = { walsh: ['That\'s the part of the job nobody writes down.', 'People remember that stuff. Trust me.'], park: ['Huh. I wouldn\'t have thought to do that.', 'Okay, that was nice. I\'m stealing that.'], castillo: ['Good.', 'That\'s how you buy goodwill you\'ll need later.'] };
  function street() { const p = H.partner(); if (!p) return null; if (streetSh !== shiftNo) { streetSh = shiftNo; streetN = 0; } if (streetN >= 3) return null; streetN++;
    const m = PM(p.k); m.t = Math.min(100, m.t + 1); last = { k: p.k, d: 1, w: 'took a minute with people on the street', t: m.t, at: Date.now() };
    if (streetN === 1) { m.log.push({ sh: shiftNo, g: true, w: 'took the time to talk with people on the street', where: '' }); if (m.log.length > 12) m.log.shift(); } H.saveS();
    const L = NOD[p.k]; return L && streetN <= 2 ? L[(streetN - 1) % L.length] : null; }
  // a partner whose trust bottoms out asks for someone else at end of watch, and sits out two shifts
  const NAME = { walsh: 'Walsh', park: 'Park', castillo: 'Castillo' };
  const LEAVE = { walsh: 'I put in for a different partner. It\'s not personal. Okay, it\'s a little personal.', park: 'I asked Sarge if I could ride with somebody else for a while. I\'m sorry. I just don\'t feel safe out there with you right now.', castillo: 'I\'m reassigning myself. Show me something on your own, then we\'ll talk.' };
  const BACK = { walsh: 'Sarge put us back together. Clean slate. Don\'t make me regret it.', park: 'Hey. So. They put us back together. I want this to work. Do you?', castillo: 'I\'m back in your car. I read your last two shifts. Let\'s see if it holds.' };
  function endWatch(k) { const m = k && S.pmem && S.pmem[k]; if (!m || m.away > 0 || m.t >= 25) return null; m.away = 2; H.saveS(); return { name: NAME[k] || 'Your partner', said: LEAVE[k] || 'I asked for a different partner.' }; }
  // a partner you've upset carries it into the next shift (dialogue plan item 36, Firewatch's silences): a short, cool
  // hello while their trust is under 40, and once it's back over 55 a few words that close it out
  const COOL = { walsh: ['Morning.', 'You drive.', 'Let\'s just get through the shift.'], park: ['Hey. I\'ll take the radio.', 'Morning. Coffee\'s in the cup holder. Mine.'], castillo: ['Cadet.', 'Let\'s go. Quietly, today.'] };
  const MEND = { walsh: 'About the other day. We\'re good. Just... talk to me next time before you do something like that.', park: 'Hey. I was kind of short with you. We\'re fine. Okay? Okay.', castillo: 'I was hard on you last week. You earned some of it. You\'ve earned this back.' };
  function moodLine(k) { const m = S.pmem && S.pmem[k]; if (!m) return null; if (m.t < 40) { m.cool = 1; H.saveS(); const L = COOL[k] || ['Morning.']; return L[(Math.random() * L.length) | 0]; } if (m.cool && m.t >= 55) { m.cool = 0; H.saveS(); return MEND[k] || 'We\'re good.'; } return null; }
  function backLine(k) { const m = S.pmem && S.pmem[k]; if (!m || !m.back) return null; m.back = 0; H.saveS(); return BACK[k] || null; }
  const stance = (k) => { const t = trust(k); return t >= 70 ? 'good' : t < 40 ? 'short' : 'even'; };
  // how far each partner's story has come, for the career board: 0-4 scenes, and how it ended
  const arc = (k) => { const s = S.pcase[k] || {}; return { stage: s.stage || 0, of: 4, out: s.out || null, end: s.end || null }; };
  return { moodLine, arc, END, remember, street, endWatch, backLine, bringUp, trust, stance, get last() { return last; }, onShift, afterCall, tick, startLine, benched, CASES, get state() { return S.pcase; }, get pending() { return pending; } };
}

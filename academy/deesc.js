// De-escalation: tense calls play out as a live conversation instead of a quiz. The person has a tension level that
// moves with every choice you make: where you stand, how you speak, whether you listen, and how long you take. Each
// person needs something different (to be heard, respected, in control, safe, or given time) and has one thing that
// sets them off. Win by bringing them down far enough that everyone goes home. Everything is recorded on your body
// camera, and afterwards you can review the footage with your sergeant's notes on every decision.
const ACT = {
  space: 'Step back and give them some room', approach: 'Move in closer so you can talk quietly', calm: 'Slow down and lower your voice', firm: 'Set one clear, calm boundary',
  name: 'Introduce yourself and ask their name', open: 'Ask what happened, in their own words', reflect: 'Name the feeling you are hearing', options: 'Offer two choices they can live with',
  explain: 'Explain exactly what happens next', silence: 'Say nothing for a moment and just listen', calmdown: 'Tell them they need to calm down', command: 'Order them to lower their voice now', joke: 'Try a little humor to ease things up',
  // crisis talk (natural-speech recs 66-71): only offered where the encounter lists them in acts
  check: 'Check that they are safe first', ask: 'Ask directly about suicide', audit: 'Name what they probably think of you', believe: 'Say you don\'t hear it, and stay',
  reassure: 'Promise you mean them no harm', relate: 'Tell them you know how they feel', notreal: 'Tell them it isn\'t real'
};
const EXTRA = ['check', 'ask', 'audit', 'believe', 'reassure', 'relate', 'notreal'], EXTRA_RISKY = ['reassure', 'relate', 'notreal'];
const RISKY = ['calmdown', 'command', 'joke', 'approach'];
// what you actually say (natural-speech recs 10, 11, 68-70): the button is the words, the technique sits under it; the
// lines every course warns against are written to sound reasonable in the moment
const SAYS = {
  space: ['(You step back.) "Take your time. I\'m right here."', '(You give them a few feet.) "Okay. I\'m not going anywhere."'],
  approach: ['(You step in close.) "Let\'s just talk, you and me."', '(You close the distance.) "Hey. Talk to me."'],
  calm: ['"Okay. Let\'s slow this down a little."', '"Alright. We\'ve got time. Nobody\'s rushing."'],
  firm: ['"I need you to stay right where you are. That\'s all I need."', '"One thing. Hands where I can see them. Then we talk."'],
  name: ['"I\'m Officer {me}. What\'s your name?"', '"Hi. I\'m {me}. What do I call you?"'],
  open: ['"Tell me what happened. From the start."', '"What\'s going on tonight?"'],
  reflect: ['"You sound worn out. What happened tonight?"', '"That sounds scary. What happened next?"'],
  options: ['"You can sit in the car or on the curb. Your call."', '"We can talk here, or over by the steps. You pick."'],
  explain: ['"Here\'s what happens next. No surprises."', '"I\'m going to tell you every step before I do it."'],
  silence: ['[Wait. Let them talk.]', '[Say nothing. Nod.]'],
  calmdown: ['"Okay. Calm down and tell me what happened."', '"You need to calm down so we can sort this out."'],
  command: ['"Lower your voice. Now."', '"Stop. Hands down. Now."'],
  joke: ['"Well. This is a weird Tuesday."', '"Hey, at least it\'s not raining."'],
  check: ['"First thing. Are you hurt anywhere?"', '"Before anything else. Are you okay? Anybody hurt?"'],
  ask: ['"Are you thinking about killing yourself?"', '"When you say that, do you mean suicide? Are you thinking about it?"'],
  audit: ['"You probably figure I\'m one more person here to tell you what to do."', '"I bet you think I already decided you\'re the problem."'],
  believe: ['"I don\'t see them. But I believe you\'re scared, and I\'m staying right here."', '"I can\'t hear it. I can see it\'s hard. I\'m not going anywhere."'],
  reassure: ['"Hey. I\'m not here to hurt you."', '"Relax. Nobody\'s going to hurt you."'],
  relate: ['"Believe me, I know exactly how you feel."', '"I get it. I\'ve been there too."'],
  notreal: ['"There\'s nobody in those cars. It\'s not real."', '"Nobody\'s following you. Look, they\'re just cars."']
};
const sayFor = (a) => { const L = SAYS[a]; if (!L) return null; const me = (S0 && S0.lname) || ''; return L[(Math.random() * L.length) | 0].replace(/Officer \{me\}/g, me ? 'Officer ' + me : 'Officer').replace(/\{me\}/g, me || 'Officer'); };
let S0 = null;
// what your sergeant says on the body cam review
const NOTE = {
  space: ['Distance buys time. Time is your friend.', 'You gave ground when you didn\'t need to. Fine, but don\'t drift out of earshot.'],
  approach: ['Closing in worked because they were already settling.', 'You stepped into their space while they were hot. Watch their shoulders go up right there.'],
  calm: ['Your voice set the volume for the whole scene.', 'Calm is good. Calm on its own can sound like you\'re not listening.'],
  firm: ['A boundary, said calmly, gives people something solid to hold.', 'Too early for a boundary. They needed to be heard first.'],
  name: ['Names make it two people talking, not a cop and a problem.', 'You already did introductions. Repeating it read as a stall.'],
  open: ['Open question, then you shut up. That\'s the whole trick.', 'Good question, wrong moment. They were too loud to answer it.'],
  reflect: ['"You sound scared." Four words, and the temperature dropped.', 'Naming feelings at the boiling point can sound like a script. Bring it down first.'],
  options: ['Two real choices gave them back a little control. Watch them take it.', 'Choices at that heat felt like a trap. Lower it first, then offer.'],
  explain: ['No surprises. People calm down when they can see what\'s coming.', 'The explanation was fine. It just wasn\'t what they needed.'],
  silence: ['You let the quiet do the work. Most people can\'t. You did.', 'Silence while they were that hot read like you weren\'t listening.'],
  calmdown: ['', 'Nobody in history has calmed down because they were told to. Look at the meter.'],
  command: ['', 'An order with no reason behind it. That was a spike, and you caused it.'],
  joke: ['Humor once the heat was gone. Nicely read.', 'A joke while they were furious. You saw the result.'],
  check: ['Safety first, then what happened, then what\'s next. In that order, every time.', 'Asking if she was hurt that late sounded like a box you were ticking.'],
  ask: ['You asked it straight out. Asking doesn\'t put the idea there. It tells them they can say it.', 'A question that heavy with nothing behind it. Listen for the hint first.'],
  audit: ['You said the worst thing they thought about you before they could. Watch it lose its teeth.', 'Naming it at the boiling point sounded like an accusation. Bring it down first.'],
  believe: ['You didn\'t argue with what he hears. You stayed with the fear, and the fear is real.', 'Fine words. He was too far gone to take them in yet.'],
  reassure: ['', 'He heard one word. "Hurt." Say what you\'re here to do, not what you won\'t.'],
  relate: ['', 'You don\'t know how they feel. Neither do I. Say what you hear instead.'],
  notreal: ['', 'You argued with what he hears. Now you\'re one of them. Don\'t debate it, don\'t agree with it.'],
  key: ['That\'s the one. You found what this was really about.', ''], wait: ['', 'You froze. Hesitation reads as not caring, or not knowing. Pick something.']
};
export const ENCOUNTERS = [
  { id: 'lockout', title: 'Man yelling at a landlord', where: 'apartments', who: 'Ray Kessler', icon: '🧔', need: 'heard', trigger: 'calmdown', t0: 78,
    setup: 'A man is pounding on the leasing office glass. The manager is behind the locked door with a phone to her ear. A few neighbors have their doors cracked open.',
    open: 'Finally! Somebody! She changed my locks. Today. With my whole life in there.',
    key: ['Ask what he needs from inside right now', 'My daughter\'s insulin. It\'s in the fridge. She\'s at school and she needs it by three. That\'s all I want. I don\'t even care about the rest today.', '"What do you need from in there right now? Today, I mean."'],
    better: ['...Yeah. Okay. Yeah. Sorry. I\'ve been out here forty minutes.', 'They just keep telling me things. Okay. Okay, here\'s the thing.', 'Okay. Yeah. Sorry. It\'s been a day.'],
    same: ['I already told you. I already told her.', 'Uh huh.'], worse: ['Don\'t tell me to calm down! Would YOU be calm?', 'Here we go. You\'re on her side.', 'Back up, man. Seriously. Back up.'],
    win: 'The manager agrees to let him in with you standing by, for the insulin and his work clothes. The lockout goes to the civil court where it belongs. He shakes your hand on the way in.', lose: 'He walks off down the street, still shouting. Nobody is hurt, but nothing is solved, and his daughter still needs that insulin.' },
  { id: 'fender', title: 'Fender bender turning into a shouting match', where: 'street', who: 'Monique Hale', icon: '👩', need: 'control', trigger: 'command', t0: 72, acts: ['check', 'audit', 'relate'], victim: 1,
    setup: 'Two cars nosed together at an intersection. One driver is gone; her passenger stayed. The other driver is standing in the lane, holding up traffic, phone camera on you.',
    open: 'He hit ME and his friend took off. And now I\'m the one standing here getting looked at like I did something.',
    key: ['Offer to take her statement while she sits in her car', 'In my car? With the AC? ...Yeah. Okay. I can do that. You\'ll write down that he left? Every word?', '"Want to sit in your car with the AC on while I write this down?"'],
    better: ['Okay. That\'s fair. That\'s actually fair.', 'Thank you for not talking to me like I\'m stupid.', 'Fine. Fine. I\'ll move it.'],
    same: ['Whatever. Just do your job.', 'I\'m still recording, by the way.'], worse: ['Don\'t order me around. I\'m the victim here!', 'You\'re not even listening.', 'Are you serious right now?'],
    win: 'She moves her car to the shoulder herself, gives a full statement, and sends you her video of the other car leaving. Hit-and-run report filed, plate and all.', lose: 'She drives away before you finish. You have half a report and an angry video online with your face in it.' },
  { id: 'teen', title: 'Store security holding a teenager', where: 'store', who: 'Jordan, 15', icon: '🧒', need: 'respect', trigger: 'joke', t0: 70, acts: ['audit', 'relate'],
    setup: 'A boy in a school hoodie sits on a stack of boxes in the stockroom, arms crossed, jaw tight. The store security guard says he took a phone charger.',
    open: 'I paid for it. I PAID for it. But I guess I look like I didn\'t, right?',
    key: ['Ask security to check the register receipts', 'Register two. 3:12. Cash. ...Told you. Told everybody.', '(To the guard.) "Can you pull the register receipts for the last hour?"'],
    better: ['...Okay. Okay. Here\'s what happened.', 'I\'m not trying to be rude. I\'m just tired of this.', 'Fine. Yeah. My mom\'s number is in my phone.'],
    same: ['Whatever.', 'Can I go now?'], worse: ['That\'s funny to you? This is funny?', 'Here we go.', 'I want my mom. I\'m not saying anything else.'],
    win: 'The receipt matches. The guard apologizes, stiffly. Jordan\'s mom arrives and you tell her, in front of him, that he handled himself better than most adults would have.', lose: 'Jordan stops talking entirely. His mother arrives angry, the receipt turns up an hour later, and nobody leaves feeling okay.' },
  { id: 'smoke', title: 'Resident won\'t leave a smoky building', where: 'apartments', who: 'Mrs. Odessa Grant', icon: '👵', need: 'safety', trigger: 'approach', t0: 74,
    setup: 'A kitchen fire two floors up. The building is being cleared and fire crews are on the way. An older woman in a robe stands in the stairwell door and refuses to go any farther.',
    open: 'I am not leaving without Pickles. I don\'t care what you say. She\'s all I\'ve got.',
    key: ['Promise to tell fire crews exactly where Pickles hides', 'Under the radiator in the bedroom. She always goes there when the alarm goes. Tell them to bring a towel, she bites when she\'s scared. ...You\'ll really tell them?', '"Tell me where Pickles hides. I\'ll tell the crews myself."'],
    better: ['...You\'ll ask them? You promise?', 'Okay. Okay, I hear you.', 'She\'s gray. Little white sock on one foot.'],
    same: ['I\'m staying right here.', 'You don\'t understand.'], worse: ['Don\'t you grab me! Don\'t you dare!', 'You\'re not listening to me!', 'Then I\'ll go back up myself.'],
    win: 'She walks down the stairs with you. Ten minutes later a firefighter comes out with a gray cat in a towel and one bitten thumb. Mrs. Grant cries and so does the firefighter, a little.', lose: 'She retreats back up the stairs. The fire crew has to bring her out themselves, and she will not look at a uniform for a long time.' },
  { id: 'followed', title: 'Man shouting at cars, says he\'s being followed', where: 'street', who: 'Elijah', icon: '🧑', need: 'time', trigger: 'notreal', t0: 80, acts: ['believe', 'notreal', 'reassure'], hears: 1,
    setup: 'A man in his thirties is standing on a bus bench, shouting at passing cars. He keeps checking over his shoulder. A store owner called it in. He is not threatening anyone; he is frightened.',
    open: 'They\'re in the white cars. Every white car. You see it, right? Tell me you see it.',
    key: ['Ask if there\'s someone he trusts you could call', 'My sister. Naomi. She knows. She always knows what to do. Her number\'s... it\'s on the card in my wallet. You\'d call her? Not a hospital?', '"Is there somebody you trust I could call for you?"'],
    better: ['...You\'re not with them. Okay.', 'It\'s been three days. I haven\'t slept.', 'Can you... can you just stand there a minute?'],
    same: ['There\'s another one.', 'I can\'t stop watching.'], worse: ['Not real? I SEE them! You\'re with them. You\'re with them!', 'Get back! Get BACK!', 'That\'s what they\'d say.', 'You\'re one of them, aren\'t you.'],
    win: 'He climbs down. His sister Naomi arrives twenty minutes later with the crisis counselor you requested, and he goes with them on his own, calmly, to get help.', lose: 'He runs across the lot. Nobody is hurt. The crisis team keeps looking for him, and you replay every word on the drive back.' },
  // a person in crisis (recs 67, 68, 70): he only hints. The direct question opens the real conversation, and the two
  // lines that sound kind ("I'm not here to hurt you", "I know how you feel") push him back toward the rail
  { id: 'garage', title: 'Man at the rail on the top deck of a garage', where: 'garage', who: 'Thad Corliss', icon: '🧔', need: 'heard', trigger: 'reassure', t0: 76, acts: ['ask', 'reassure', 'relate', 'audit'], crisis: 1,
    setup: 'Top deck of the Harbor Street garage, near dusk. A man in a work jacket sits on the low wall with his back to the drop. A security guard called it in and is keeping the ramp clear.',
    open: 'You can go. Really. I\'m just sitting. It won\'t be anybody\'s problem after tonight.',
    hint: ['I gave my brother my dog this morning. Figured she should get used to his place.', 'I paid off my truck today. Weird thing to do, right? Cleaned it out and everything.', 'Everybody\'ll be better off. They just don\'t know it yet.'],
    asked: ['...Yeah. Yeah, I am. Huh. I thought it would sound worse out loud.', '...Yeah. I\'ve thought about it every day for a month. Tonight I drove up here.'],
    key: ['Ask what has kept him going until tonight', 'Biscuit. My dog. She sleeps on my boots so I can\'t leave for work without her knowing. ...She\'s at my brother\'s. She\'s probably on his boots right now, waiting.', '"What\'s kept you going, all the way up to tonight?"'],
    better: ['...It\'s been a bad year. A really bad year.', 'I lost the job in March. Didn\'t tell anybody till June.', 'Okay. Okay. You can stay. Just don\'t come closer.'],
    same: ['It doesn\'t matter.', 'I\'m fine. I\'m just sitting.'], worse: ['Hurt me? I\'m not the one... you think I\'m dangerous? Great.', 'You don\'t know. Nobody knows.', 'Don\'t come any closer. I mean it.'],
    win: 'He swings his legs back over the wall and sits on the concrete with his head in his hands. You sit too. His brother answers on the second ring and drives over with Biscuit, and Thad goes with the mobile crisis team on his own.', lose: 'He stands up on the wall and won\'t answer you. The crisis negotiator takes over the conversation and talks him down after an hour. You go over every word on the drive back.' },
  { id: 'noise', title: 'Noise complaint about to boil over', where: 'apartments', who: 'Mr. Feld', icon: '🧑', need: 'heard', trigger: 'calmdown', t0: 66,
    setup: 'A man in hospital scrubs is standing in a hallway banging on a neighbor\'s door. Bass is thumping inside. It is two in the afternoon.',
    open: 'I work nights. ICU. I\'ve slept four hours in three days. This is the fifth time this week.',
    key: ['Offer to knock with him and talk to the neighbor together', 'You\'d do that? With me there? ...I just want them to know someone lives here. That\'s all. I\'m not trying to start a war.', '"Want me to knock with you? We\'ll talk to them together."'],
    better: ['Yeah. Okay. That\'s exactly it.', 'Sorry. I\'m not usually like this.', 'I just want to sleep.'],
    same: ['They never answer.', 'Every. Single. Day.'], worse: ['Calm down? I keep people alive at night! Don\'t tell me to calm down!', 'So I\'m the problem now.', 'Forget it. Forget it.'],
    win: 'The neighbor turns out to be a college kid with no idea anyone sleeps days. They swap numbers. The bass goes off. Mr. Feld says it\'s the first time he\'s smiled this week.', lose: 'He slams his own door. The music keeps going. You\'ll be back here, and next time it will be worse.' }
];

export function installDeesc(H) { S0 = H.S;
  const S = H.S, esc = H.esc;
  let E = null, timer = 0, tick = 0;
  function eff(a, st) {
    const T = st.T, p = st.p, used = st.used[a] || 0, dim = a === 'key' ? 1 : used ? .4 : 1; let d = 0;
    if (a === 'space') d = T > 60 ? -10 : -4; else if (a === 'approach') d = T > 55 ? 10 : -3; else if (a === 'calm') d = -6; else if (a === 'firm') d = T > 75 ? 5 : p.need === 'control' ? 3 : -7;
    else if (a === 'name') d = used ? 1 : -8; else if (a === 'open') d = T > 88 ? -4 : p.need === 'heard' ? -13 : -8; else if (a === 'reflect') d = T > 90 ? -3 : p.need === 'heard' || p.need === 'respect' ? -14 : -9;
    else if (a === 'options') d = p.need === 'control' ? -14 : T > 80 ? 3 : -6; else if (a === 'explain') d = p.need === 'safety' ? -12 : -5; else if (a === 'silence') d = p.need === 'time' ? -10 : T > 70 ? 4 : -4;
    else if (a === 'calmdown') d = 12; else if (a === 'command') d = T > 60 ? 10 : 4; else if (a === 'joke') d = T < 35 ? -8 : 10; else if (a === 'key') d = -22;
    else if (a === 'check') d = p.victim && st.turn <= 1 ? -12 : -3; else if (a === 'ask') d = p.crisis ? (st.hinted ? -16 : -4) : 2; else if (a === 'audit') d = T > 90 ? 4 : p.need === 'respect' || p.need === 'control' || p.crisis ? -12 : -5;
    else if (a === 'believe') d = p.hears ? (T > 92 ? -4 : -14) : -3; else if (a === 'reassure') d = p.crisis || p.hears ? 9 : 3; else if (a === 'relate') d = 8; else if (a === 'notreal') d = 12;
    if (a === p.trigger) d += 8; if (d < 0) d *= dim;
    // your voice (interaction rec 7, SWAT 4's escalating commands): calm softens what you say, firm backs a boundary, and
    // loud only works once they're already listening; shouting at someone who's hot puts them over the edge
    const vo = st.voice || 'calm'; if (a !== 'key' && a !== 'wait') { if (vo === 'calm') d += T > 60 ? -2 : 0; else if (vo === 'firm') d += a === 'firm' || a === 'explain' || a === 'options' ? -4 : T > 80 ? 3 : 0; else if (vo === 'loud') d += T > 40 ? 9 : -3; }
    return Math.round(d);
  }
  function offer(st) {
    if (!st.acts) { const ex = st.p.acts || []; st.acts = Object.keys(ACT).filter((a) => !EXTRA.includes(a) || ex.includes(a)); st.risky0 = RISKY.concat(EXTRA_RISKY.filter((a) => ex.includes(a))); } /* the encounter's move set, worked out once per talk */
    const all = st.acts, risky = st.risky0.filter((a) => a !== st.last && !(st.used[a] && EXTRA_RISKY.includes(a))), good = all.filter((a) => !risky.includes(a) && !RISKY.includes(a) && !EXTRA_RISKY.includes(a)).sort((a, b) => eff(a, st) - eff(b, st));
    const pick = [good[Math.floor(Math.random() * 2)], good[2 + Math.floor(Math.random() * 4)], risky[Math.floor(Math.random() * risky.length)]];
    if (st.keyOpen && !st.used.key) pick[1] = 'key';
    if (st.p.crisis && st.hinted && !st.used.ask) pick[0] = 'ask'; /* he hinted: the direct question is on the table, beside the two kind-sounding lines */
    if (st.p.crisis && st.hinted && !st.used.ask && !st.used.reassure) pick[2] = 'reassure';
    if (st.p.victim && st.turn === 0) pick[0] = 'check';
    return [...new Set(pick)].sort(() => Math.random() - .5);
  }
  const posture = (T) => T > 85 ? 'Shouting, pacing, fists clenched' : T > 65 ? 'Loud, arms crossed, won\'t sit' : T > 45 ? 'Talking fast, watching you closely' : T > 25 ? 'Shoulders down, listening' : 'Calm, nodding along';
  const col = (T) => T > 75 ? '#ff3b4e' : T > 50 ? '#e0707b' : T > 25 ? '#bfa9ae' : '#c9d2dc'; // gunmetal when calm, the lightbar red as it boils over (palette: red means urgent)
  function start(c, done) {
    const p = ENCOUNTERS.find((x) => x.id === c.deesc) || ENCOUNTERS[0];
    E = { p, c, done, T: p.t0, used: {}, turn: 0, log: [{ t: 0, a: null, T: p.t0, line: p.open }], keyOpen: false, last: null, t0: performance.now(), watch: (H.watcher && H.watcher(c)) || null };
    H.setPaused(true); H.buzz && H.buzz('ok'); render(p.open, null);
  }
  // the heartbeat (interaction rec 66): silent below a quarter tension, then a low lub-dub that speeds up and gets louder
  // as tension climbs, with a short buzz on phones past the halfway mark. One timer, no audio files.
  let hbT = 0; function pulse() { clearTimeout(hbT); hbT = 0; const st = E; if (!st) return; const T = st.T, v = Math.max(0, (T - 25) / 75); if (v > 0) { if (H.thump) H.thump(v); if (T > 55 && H.buzz) H.buzz(T > 80 ? 'gate' : 'tap'); } hbT = setTimeout(pulse, 60000 / (58 + T * .8)); }
  function render(line, delta) { if (!hbT) hbT = setTimeout(pulse, 400);
    const st = E, p = st.p; if (!st) return; clearInterval(timer);
    if (st.T <= 18) return end('win'); if (st.T >= 100) return end('lose'); if (st.turn >= 9) return end(st.T <= 40 ? 'win' : 'partial');
    const opts = offer(st); st.opts = opts; const secs = 14 * (+(S.cfg && S.cfg.timeX) || 1); let left = secs; /* decision time assist */
    H.openModal('<div class="deBox"><div class="deHead"><span class="deRec">● REC</span><b>' + esc(p.title) + '</b><small>' + esc(st.c.where || '') + '</small></div>' +
      (st.turn === 0 ? '<p class="deSet">' + esc(p.setup) + '</p>' : '') +
      '<div class="deWho"><i class="deIco">' + p.icon + '</i><div><b>' + esc(p.who) + '</b><small>' + posture(st.T) + '</small></div></div>' +
      (document.body.classList.toggle('dangerEdge', st.T > 75), '') +
      '<div class="deMeter"><span>Tension</span><em><u style="width:' + st.T + '%;background:' + col(st.T) + '"></u></em><strong style="color:' + col(st.T) + '">' + (delta == null ? '' : delta > 0 ? '▲' : delta < 0 ? '▼' : '·') + '</strong></div>' +
      '<blockquote class="deLine">' + esc(line) + '</blockquote>' + (st.tell ? '<div class="deTell' + (st.watch ? ' watched' : '') + '" role="alert">' + (st.watch ? '<small>' + esc(st.watch) + ' is watching. Quietly: </small>' : '') + '<b>' + esc(st.tell[0]) + '</b><button type="button" id="deTellB">' + esc(st.tell[1]) + '</button><i><u></u></i></div>' : '') + '<div class="deTimer"><u id="deT"></u></div>' +
      '<div class="deVoice" role="radiogroup" aria-label="Your voice"><small>Your voice</small>' + [['calm', 'Calm'], ['firm', 'Firm'], ['loud', 'Loud']].map(([k, t]) => '<button type="button" role="radio" aria-checked="' + ((st.voice || 'calm') === k) + '" data-vo="' + k + '" class="' + ((st.voice || 'calm') === k ? 'on' : '') + '">' + t + '</button>').join('') + '</div>' +
      '<div class="dlgOpts deOpts">' + opts.map((a, k) => { const sl = a === 'key' ? p.key[2] || null : sayFor(a); return '<button type="button" data-k="' + k + '"><span class="kk">' + (k + 1) + '</span><span class="ot">' + esc(sl || (a === 'key' ? p.key[0] : ACT[a])) + (sl ? '<small class="wlv">' + esc(a === 'key' ? p.key[0] : ACT[a]) + '</small>' : '') + '</span></button>'; }).join('') + '</div>' +
      '<div class="qAct deAlt"><button type="button" class="ghost" id="deBack">Call for a cover unit</button><button type="button" class="ghost" id="deLeave">Give it time and step away</button></div></div>');
    document.querySelectorAll('.deOpts [data-k]').forEach((b) => b.onclick = () => choose(opts[+b.dataset.k]));
    document.querySelectorAll('.deVoice [data-vo]').forEach((b) => b.onclick = () => { st.voice = b.dataset.vo; document.querySelectorAll('.deVoice [data-vo]').forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', String(x === b)); }); if (H.beep) H.beep(st.voice === 'loud' ? 330 : st.voice === 'firm' ? 440 : 550, .05, 'triangle', .03); });
    // a readable tell (interaction rec 6, L.A. Noire, Sekiro): when they run hot, their body warns you first. Two and a half
    // seconds to act on it; act and it drops, miss it and it spikes. Reads their temperament; feeds the use-of-force side
    if (st.tell) { const tb = document.getElementById('deTellB'), t0 = performance.now(), TW = 2500 * (+(S.cfg && S.cfg.timeX) || 1) * (st.watch ? 1.6 : 1); /* one watches, one talks (interaction rec 91, Ready or Not): a cover officer on scene calls the tell, and you get longer to act on it */ let gone = false; const bar = document.querySelector('.deTell u'); const tk = setInterval(() => { const f = 1 - (performance.now() - t0) / TW; if (bar) bar.style.transform = 'scaleX(' + Math.max(0, f).toFixed(3) + ')'; if (f <= 0 && !gone) { gone = true; clearInterval(tk); tellMiss(); } }, 50); st.tellTk = tk;
      if (tb) tb.onclick = () => { if (gone) return; gone = true; clearInterval(tk); const tl = st.tell; st.tell = null; st.T = Math.max(0, st.T - 12); st.tells = (st.tells || 0) + 1; st.log.push({ t: (performance.now() - st.t0) / 1000, a: 'tell', T: st.T, before: st.T + 12, d: -12, line: tl[2] }); if (H.buzz) H.buzz('ok'); render(tl[2], -12); }; }
    const bb = document.getElementById('deBack'); if (bb) bb.onclick = () => { st.backup = 1; bb.disabled = true; bb.textContent = 'Cover unit on the way'; H.toast('Cover unit en route. Keep talking.'); };
    const lv = document.getElementById('deLeave'); if (lv) lv.onclick = () => end('walk');
    const bar = document.getElementById('deT'); if (S.cfg && S.cfg.timers === 'off') { if (bar) bar.parentNode.style.visibility = 'hidden'; } else timer = setInterval(() => { left -= .25; if (bar) bar.style.transform = 'scaleX(' + Math.max(0, left / secs).toFixed(3) + ')'; /* rec 122: the timer shrinks on the compositor, not by re-laying out its width */ if (left <= -.35) { clearInterval(timer); choose('wait'); } }, 250);
    tick = (e) => { if (/^[1-4]$/.test(e.key) && opts[+e.key - 1]) choose(opts[+e.key - 1]); }; window.onkeydown = tick;
  }
  const TELLS = [['His weight shifts to his back foot. He glances at the gap behind you.', 'Step off the line, give him the way out', 'He looks at the open space, then back at you. His shoulders come down an inch.', 'He bolts two steps for the gap and stops, breathing hard. Now he\'s cornered and knows it.'],
    ['Her hands are clenching and unclenching at her sides.', 'Step back and show your open hands', 'She sees your hands, open, at chest height. Hers stop moving.', 'She swings at the air between you. Nobody\'s hit, but everyone heard it.'],
    ['His jaw sets. He\'s blading his body toward you.', 'Create distance and slow everything down', 'You take two steps back. He blinks, like he\'s noticing where he is.', 'He closes the distance fast. You have to raise your voice to stop him.']];
  function tellMiss() { const st = E; if (!st || !st.tell) return; const tl = st.tell; st.tell = null; st.T = Math.min(100, st.T + 10); st.tellMiss = (st.tellMiss || 0) + 1; st.log.push({ t: (performance.now() - st.t0) / 1000, a: 'tellMiss', T: st.T, before: st.T - 10, d: 10, line: tl[3] }); if (H.buzz) H.buzz('bad'); render(tl[3], 10); }
  function choose(a) {
    const st = E; if (!st) return; clearInterval(timer); clearInterval(st.tellTk); window.onkeydown = null;
    const p0 = st.p, before = st.T, d = a === 'wait' ? 5 : eff(a, st); st.T = Math.max(0, Math.min(100, st.T + d)); st.used[a] = (st.used[a] || 0) + 1; st.turn++; st.last = a;
    if (a === 'open' || a === 'reflect' || a === 'silence' || a === 'believe' || a === 'audit') st.keyOpen = st.T < 75 && (!p0.crisis || !!st.used.ask);
    if (a === 'ask' && p0.crisis) st.keyOpen = st.T < 80;
    const p = st.p, hint = p.crisis && !st.hinted && a !== 'key' && d < 4 && st.turn >= 1; if (hint) st.hinted = 1; /* rec 67: people hint before they say it */
    const line = a === 'key' ? p.key[1] : a === 'ask' && p.crisis && st.hinted ? pick(p.asked) : hint ? pick(p.hint) : a === 'wait' ? '...Hello? Are you going to say something?' : d <= -6 ? pick(p.better) : d >= 4 ? (a === p.trigger ? p.worse[0] : pick(p.worse.slice(1))) : pick(p.same);
    st.log.push({ t: (performance.now() - st.t0) / 1000, a, T: st.T, before, d, line });
    if (d >= 8 && H.buzz) H.buzz('bad'); st.tell = st.T > 60 && !st.tellAt && Math.random() < .5 || st.T > 75 && st.turn - (st.tellAt || 0) >= 3 && Math.random() < .5 ? TELLS[(st.turn + (p.id || '').length) % TELLS.length] : null; if (st.tell) st.tellAt = st.turn; render(line, d);
  }
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  function end(how) { document.body.classList.remove('dangerEdge'); clearTimeout(hbT); hbT = 0;
    const st = E; if (!st) return; clearInterval(timer); window.onkeydown = null; E = null; const p = st.p;
    const text = how === 'win' ? p.win : how === 'lose' ? p.lose + ' Your cover unit arrives and Sgt. Castillo takes over the conversation. Sim round over; nobody was hurt.' : how === 'walk' ? 'You step back and give it space. Sometimes time is the tool. ' + (st.T < 60 ? 'They watch you go, quieter than when you arrived. You\'ll check back in an hour.' : 'It isn\'t solved, but it didn\'t get worse.') : 'Not solved, not worse. You leave a card and a plan to follow up.';
    const xp = how === 'win' ? 110 + Math.max(0, 9 - st.turn) * 8 : how === 'walk' ? 35 : how === 'partial' ? 45 : 15, best = st.log.filter((l) => l.d <= -10).length;
    S.de = S.de || { n: 0, win: 0 }; S.de.n++; if (how === 'win') S.de.win++; H.saveS();
    H.openModal('<div class="deBox"><div class="deHead"><span class="deRec">■ STOP</span><b>' + (how === 'win' ? 'Everyone went home' : how === 'lose' ? 'It got away from you' : 'Left for another day') + '</b><small>' + esc(p.title) + '</small></div><p class="deSet">' + esc(text) + '</p>' +
      '<div class="deSum"><span>Turns <b>' + st.turn + '</b></span><span>Final tension <b>' + st.T + '</b></span><span>Strong moves <b>' + best + '</b></span>' + (st.tells || st.tellMiss ? '<span>Tells read <b>' + (st.tells || 0) + ' of ' + ((st.tells || 0) + (st.tellMiss || 0)) + '</b></span>' : '') + (st.watch ? '<span>Contact and cover <b>' + esc(st.watch) + ' watched, you talked</b></span>' : '') + '<span>+' + xp + ' RP</span></div>' +
      '<div class="qAct">' + (how === 'lose' ? '<button type="button" id="deUof">Write the force timeline</button>' : '') + '<button type="button" id="deCam">▶ Review body cam</button><button type="button" class="ghost" id="mClose">Back in service</button></div></div>');
    const fin = () => { H.closeModal(); H.setPaused(false); H.award(xp, 'de-escalation ' + how); if (st.done) st.done(how, st); };
    document.getElementById('mClose').onclick = fin; document.getElementById('deCam').onclick = () => bodycam(st, fin); { const u = document.getElementById('deUof'); if (u) u.onclick = () => uof(st, fin); }
  }
  // ---------------- use-of-force timeline (interaction rec 52, L.A. Noire) ----------------
  // when a talk gets away from you and force follows, you write down what happened, in order. The four biggest moments
  // from the footage go on a strip in the order you remember them; then the footage is laid under it and anything out of
  // order is flagged. Reads the body cam log; feeds conduct (an honest, accurate timeline) and the award.
  function uof(st, fin) { const ev = st.log.filter((l) => l.a).slice().sort((x, y) => Math.abs(y.d) - Math.abs(x.d)).slice(0, 4).sort((x, y) => x.t - y.t); if (ev.length < 2) return bodycam(st, fin);
    const lab = (l) => l.a === 'tell' ? 'You read a warning sign' : l.a === 'tellMiss' ? 'A warning sign went past' : l.a === 'wait' ? 'You hesitated' : l.a === 'key' ? (st.p.key[0]) : ACT[l.a] || l.a;
    const pool = ev.map((l, k) => ({ k, t: lab(l), at: Math.round(l.t) })).sort(() => Math.random() - .5), slots = [];
    const draw = () => { H.openModal('<div class="deBox"><div class="deHead"><span class="deRec">● REPORT</span><b>Use-of-force timeline</b><small>' + esc(st.p.title) + '</small></div><p class="deSet">Put what happened in order, from memory. Tap them first to last.</p><ol class="uofStrip">' + ev.map((_, j) => '<li>' + (slots[j] ? esc(slots[j].t) : '<i>' + (j + 1) + '</i>') + '</li>').join('') + '</ol><div class="uofPool">' + pool.filter((p) => !slots.includes(p)).map((p) => '<button type="button" data-k="' + p.k + '">' + esc(p.t) + '</button>').join('') + '</div><div class="qAct"><button type="button" class="ghost" id="uofX">Skip it</button></div></div>');
      document.querySelectorAll('.uofPool [data-k]').forEach((b) => b.onclick = () => { slots.push(pool.find((p) => p.k === +b.dataset.k)); if (H.beep) H.beep(520 + slots.length * 80, .05, 'triangle', .03); if (slots.length < ev.length) draw(); else check(); }); document.getElementById('uofX').onclick = () => bodycam(st, fin); };
    const check = () => { const wrong = slots.filter((p, j) => p.k !== j).length; H.openModal('<div class="deBox"><div class="deHead"><span class="deRec">● REPORT</span><b>' + (wrong ? wrong + ' out of order' : 'Matches the footage') + '</b><small>Your timeline, with the body cam under it</small></div><ol class="uofStrip done">' + slots.map((p, j) => '<li class="' + (p.k === j ? 'ok' : 'no') + '">' + esc(p.t) + '<small>' + (p.k === j ? 'matches' : 'footage: ' + esc(lab(ev[j]))) + ' · ' + ev[j].t.toFixed(0) + ' s</small></li>').join('') + '</ol><p class="deSet">' + (wrong ? 'A timeline that doesn\'t match the footage is the first thing a review board asks about. Write what happened, in the order it happened, even when the order isn\'t kind to you.' : 'Accurate and in order. That\'s a report a review board can trust.') + '</p><div class="qAct"><button type="button" id="uofOk">' + (wrong ? 'Noted' : 'File it') + '</button></div></div>');
      if (H.buzz) H.buzz(wrong ? 'bad' : 'ok'); if (!wrong) H.award(25, 'accurate force timeline'); S.uof = S.uof || { n: 0, ok: 0 }; S.uof.n++; if (!wrong) S.uof.ok++; H.saveS(); document.getElementById('uofOk').onclick = () => bodycam(st, fin); };
    draw(); }
  // ---------------- body cam replay ----------------
  function bodycam(st, fin) {
    const W = 520, Hh = 110, n = st.log.length, x = (i) => 20 + i * (W - 40) / Math.max(1, n - 1), y = (T) => 10 + (100 - T) / 100 * (Hh - 20);
    const path = st.log.map((l, i) => (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(l.T).toFixed(1)).join(' ');
    const ts = (s) => '00:' + String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(Math.floor(s % 60)).padStart(2, '0');
    const stamp = new Date(); const head = 'BODY CAM · ' + esc(S.cs || 'UNIT') + ' · ' + stamp.toLocaleDateString() + ' · ' + stamp.toTimeString().slice(0, 5);
    H.openModal('<div class="bcBox"><div class="bcHead"><span class="deRec">● ' + head + '</span></div>' +
      '<svg class="bcGraph" viewBox="0 0 ' + W + ' ' + Hh + '" preserveAspectRatio="none"><rect x="0" y="0" width="' + W + '" height="' + Hh + '" fill="#111317"/><line x1="0" x2="' + W + '" y1="' + y(18) + '" y2="' + y(18) + '" stroke="#22c55e" stroke-dasharray="4 4" stroke-width="1"/><path d="' + path + '" fill="none" stroke="#f5b800" stroke-width="2.5"/>' +
      st.log.map((l, i) => '<circle cx="' + x(i) + '" cy="' + y(l.T) + '" r="4" fill="' + (l.d == null ? '#94a3b8' : l.d <= -6 ? '#c9d2dc' : l.d >= 4 ? '#ff3b4e' : '#bfa9ae') + '"/>').join('') + '</svg>' +
      '<ol class="bcList">' + st.log.map((l, i) => { if (!l.a) return '<li><time>' + ts(0) + '</time><div><b>Arrival</b><q>' + esc(l.line) + '</q></div></li>';
        const good = l.d <= -6, bad = l.d >= 4, note = l.a === 'key' ? NOTE.key[0] : (NOTE[l.a] || ['', ''])[good ? 0 : bad ? 1 : 0] || (bad ? 'That one cost you.' : 'Neutral. It didn\'t hurt, it didn\'t help much.');
        return '<li class="' + (good ? 'g' : bad ? 'b' : '') + '"><time>' + ts(l.t) + '</time><div><b>' + esc(l.a === 'wait' ? '(You hesitated)' : l.a === 'key' ? st.p.key[0] : ACT[l.a]) + ' <em>' + (l.d > 0 ? '+' : '') + l.d + '</em></b><q>' + esc(l.line) + '</q><p class="bcNote"><i>Sgt. Castillo:</i> ' + esc(note) + '</p></div></li>'; }).join('') + '</ol>' +
      '<div class="qAct"><button type="button" id="mClose">Close the footage</button></div></div>');
    document.getElementById('mClose').onclick = fin;
  }
  const isOpen = () => !!E;
  return { start, isOpen, ENCOUNTERS, get state() { return E; }, eff: (a, st) => eff(a, st), tellNow: () => { if (E) { E.tell = TELLS[0]; E.tellAt = E.turn; render('...', 0); } } };
}

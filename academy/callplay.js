import { LADDERS, ladderLines, ladderSum } from './ladders.js';
import { OPSCENE, PURSHEET, WHAT } from './callops.js';
import { MB } from './mechb.js';
// Calls written as scenes (owner, 2026-12-20: calls "often do not make sense or get off track of what's going on...
// the dialogue options don't always fit the situation. It's very repetitive."). A call used to be stitched at run time
// from about twenty-five separate pieces, each drawing a line from its own pool, with three textbook questions in the
// middle. Here a call is one scene on one state (talkstate.js):
//   the situation (one of a few truths for the call type, rolled once), each person's want, fear, secret and lie, the
//   mood, the place and the hour, and what the cadet knows so far.
// Every scene runs the same beats: entrance (what dispatch said, then what you can see), talk (they speak first; your
// three answers reply to what they just said), setback (the first story doesn't hold: someone lied or left something
// out), climax (the choice that moves the scene needs the fact, when the chapter has one that fits), reveal (the truth,
// and it agrees with everything said before it), and a closing statement in the person's own words.
// Facts: the call's three facts are picked the usual way (learn.js pickFacts, so the fact gates and progression are
// unchanged). A fact that fits what is happening is asked at the moment the scene needs it; the rest are gone over in
// the car afterwards, never in the middle of someone's bad night. At most three, and you can walk away any time.
// At most one add-on (a friend's tip on your work cell, a temptation, the address's history) and only where it fits.
// Loop: take a call -> choose how to handle it -> the city remembers. Reads the call, the facts (learn.js), the partner
// (variety.js) and the conversation state; feeds the debrief (res.right/n, c.ended, c.rules.intent), the address
// memory (variety.js afterScene) and the conduct ladder (temptation add-on). Cheap: built once per call, a few
// array filters; nothing runs per frame.
export function installCallPlay(H) {
  const S = H.S, TS = H.TS;
  const rnd = (a) => a[Math.floor(Math.random() * a.length)];
  const PR = { m: { he: 'he', him: 'him', his: 'his', He: 'He', His: 'His', Him: 'Him', mom: 'Dad' }, f: { he: 'she', him: 'her', his: 'her', He: 'She', His: 'Her', Him: 'Her', mom: 'Mom' } };

  // ---------------------------------------------------------------- the scenes
  // who: role -> { role, icon, names: [[name, sex, first]] }; truths: the situations a call of this type can turn out to be
  const SCENES = [];
  // the firearms scenes' own small reads (patrolmore.js FIRE_READS), joined after boot: a call before then has none
  import('./patrolmore.js').then((m) => { for (const k of Object.keys(m.FIRE_READS)) { const [si, ti] = k.split(':'), sc = SCENES.find((x) => x.id === si), T = sc && sc.truths.find((x) => x.id === ti); if (T) T.ded = m.FIRE_READS[k]; } }).catch(() => {});
  // the tell (Look closely, lookclose.js TELLS): one thing on the street that gives each situation away before contact.
  // Noticed, it is 'tell:<scene>:<truth>' in the conversation state, and the scene's first choice gets the line that uses
  // it: one more choice, never a skipped question. The rows live in lookclose.js (H.tell reads them once it has loaded).
  // a scene's tell: the look-closely table (lookclose.js), or the truth's own (patrolmore.js LOOKS, the everyday calls)
  const tellRow = (k) => { const r = H.tell ? H.tell(k) : null; if (r) return r; const [si, ti] = String(k).split(':'), sc = SCENES.find((x) => x.id === si), T = sc && sc.truths && sc.truths.find((x) => x.id === ti); return (T && T.look) || null; };
  function tellOf(c) { const p = c && pre(c), r = p ? tellRow(p.scene + ':' + p.truth) : null; return r ? { id: p.scene + ':' + p.truth, txt: r[0], kind: r[1], ask: r[2] } : null; }
  const add = (s) => SCENES.push(s);

  // 1. PROWLER: someone moving in the dark (rail yard, causeway, catwalk)
  add({ id: 'prowler', match: /prowler|someone moving|light bobbing|shapes? on the bridge/i, topic: /flashlight|light|dark|silhouette|identify|target|beyond|night|illuminat|position|glare|bright/i,
    who: { caller: { role: 'Night foreman', icon: '🦺', names: [['Gary Fisk', 'm'], ['Denise Pryor', 'f'], ['Hector Ruiz', 'm'], ['Lorraine Wilkes', 'f'], ['Calvin Odom', 'm']] } },
    truths: [
      { id: 'kid', who: 'a kid', what: 'a fifteen-year-old with a spray can', hides: 'that he has seen the same kid three nights running and never called', tell: 'paint on the gravel' },
      { id: 'cold', who: 'a man', what: 'a man sleeping in an empty boxcar to stay out of the cold', hides: 'that he leaves a car unlocked for the man on cold nights', tell: 'a blanket folded on a step' },
      { id: 'thief', who: 'a man', what: 'a man cutting copper off a signal box', hides: 'that copper went missing last week and he never reported it', tell: 'fresh cuts on a signal cable' }],
    run(K) { const { c, T, P } = K, cl = P.caller;
      K.narr(['You park at the gate of ' + c.where + '. Past the lights it\'s rows of dark rail cars.', 'The yard lights stop halfway down the tracks. After that it\'s just black and the shapes of cars.', 'You pull in at ' + c.where + '. One light over the gate, and a lot of dark past it.', 'Gravel, rail cars and one buzzing floodlight. You leave the engine running a second and look.', 'You roll in slow at ' + c.where + ' with your spotlight off. No sense telling anyone you\'re here.']);
      K.dsp();
      K.say(cl, { calm: ['Over here. I\'m the one who called. {C}, I run nights here.', '{C}. I called it in. He went down row six, I think.', 'Hey. {C}, night foreman. Thanks for coming out.'], nervous: ['Officer? Oh, good. I\'m {C}. I called. I didn\'t go down there.', 'You came. Okay. I\'m {C}. He\'s still down there, I think. I don\'t know.', '{C}. I\'m the one who called. Sorry, I\'m a little jumpy.'], angry: ['{C}. I called forty minutes ago. Forty.', 'Finally. {C}. This is the third time this month somebody\'s been in my yard.', '{C}, I run this yard. Nobody ever comes out here.'] }, { learn: 'name', topic: 'arrive' });
      K.choice('They called it in. Now they\'re waiting on you.', [
        { key: 'saw', tone: 'c', t: '"Tell me exactly what you saw. Start with where."', reply: [[cl, K.pick('saw', ['Row six, by the blue tanker. A shape, then a little light, then nothing.', 'Down by the tankers. Somebody moving, crouched. Had a light for a second.', 'Between rows five and six. I saw a light come on and go off. Twice.']), { learn: 'row', topic: 'saw' }]], good: 1, learn: 'asked' },
        { key: 'stay', tone: 'w', t: '"Okay. You did right calling. Stay here by the gate."', reply: [[cl, K.mood({ angry: 'Fine. I wasn\'t going down there anyway. Row six. By the tanker.', nervous: 'Yeah. Yeah, I\'ll stay. Row six. He was by the tanker.', calm: 'I\'ll be right here. Row six, by the blue tanker.' }), { learn: 'row', topic: 'saw' }]], trust: 1 },
        { key: 'rush', tone: 's', t: '"Which way? Point." (head for the dark)', reply: [['narr', 'You\'re ten steps into the dark before you know where you\'re going.'], [cl, 'Row six! By the tanker! You\'re going the wrong way.', { learn: 'row', topic: 'saw', bridge: 1 }]], bad: 1 }], 'saw'); K.read(cl); /* a witness statement or a small read of the scene, from this call's own state (witness.js) */
      K.say(cl, { any: [T.id === 'thief' ? 'And listen. It isn\'t the first time. Last week some cable went missing. I didn\'t call that one.' : T.id === 'cold' ? 'It\'s probably nothing. Probably.' : 'Could be kids. Could be anything. I just didn\'t want to walk down there myself.'] }, { topic: 'saw', learn: T.id === 'thief' ? 'copper' : null });
      if (T.id !== 'thief') K.think([T.id === 'cold' ? 'Probably nothing, twice. People say it twice when they know something.' : 'Kids, they say. Like they know which kids.']);
      K.narr(['Row six. The tanker is a darker black against the dark.', 'You walk the gravel slow. Row six, the blue tanker, and a sound like something shifting.', 'Halfway down row six you stop. Something moved under the tanker, or past it.']);
      K.climax({ before: [['@think', K.pick('cb', ['Dark row, one of me, and somebody who may not want to be found.', 'If I light this whole row up, I\'m the brightest thing in it.', 'Light tells me where he is. It tells him where I am too.'])]],
        right: [['narr', K.pick('cr', ['Light, look, move. A second of beam, then you step off to the side in the dark.', 'You flick the light on and off and move before anyone can aim at where it was.', 'A burst of light down the row, and you\'re two steps left of it when it goes off.'])]],
        wrong: [['narr', K.pick('cw', ['You hold the beam on and stand in its glow. Anyone down the row knows exactly where you are.', 'You sweep the light slowly and stay put. You\'re the easiest thing in the yard to see.', 'The beam stays on too long. If he wanted to, he could have walked right up on you.'])]],
        alt: { prompt: 'Row six, the tanker. Something just moved.', opts: [
          { key: 'cover', t: 'Step behind the tanker\'s wheel truck and call out first', good: 1, reply: [['narr', 'Steel between you and the dark. You call it out: "Police. Come out where I can see you."']] },
          { key: 'walk', t: 'Walk straight down the row with your light on him', bad: 1, reply: [['narr', 'You walk the middle of the row, lit up, in the open. Whatever is down there gets a good long look at you.']] }] } });
      K.reveal({ kid: [['narr', 'A kid stands up from behind the coupler. Fifteen, maybe. A spray can in one hand, and both hands up the second he sees you.'], [K.extra('kid', { name: 'The kid', icon: '🧢', role: 'Row six' }), K.pick('kid', ['I\'m not stealing anything. I swear. I just paint.', 'Okay, okay. It\'s paint. It\'s just paint.', 'Please don\'t call my mom. Please.'])], [cl, K.pick('kid2', ['That\'s him. That\'s the same kid. He\'s been here before.', 'Him again? He was here Tuesday too.', 'That\'s the one. I\'ve seen him three nights now.']), { learn: 'seenBefore' }], ['@think', 'Seen him before, and never called. Until tonight.']],
        cold: [['narr', 'In the third boxcar there\'s a man under two coats, sitting up and blinking at your light. A blanket folded on the step like he always folds it.'], [K.extra('man', { name: 'The man in the boxcar', icon: '🧥', role: 'Row six' }), K.pick('cold', ['I\'m not hurting anything. It\'s just cold out.', 'I\'ll go. I\'ll go. I didn\'t think anybody minded.', 'He leaves it open for me. He said it was fine.'])], [cl, K.mood({ any: '...He leaves... Look. I leave that one open sometimes. On the cold nights. I didn\'t think he\'d be here tonight.' }), { learn: 'leftOpen' }], ['@think', 'So that\'s the "probably nothing."']],
        thief: [['narr', 'The signal box at the end of the row is open. Fresh cuts in the cable, bright copper, and footprints running toward the fence.'], ['narr', 'Whoever it was is gone over the fence. The cutters are still on the gravel.'], [cl, K.pick('th', ['That\'s the box from last week too. I knew it.', 'Same box. Same as last week. I should\'ve called then.', 'They came back. Of course they came back.']), { needs: 'copper' }]] });
      // how it ends: the cadet decides what happens to whoever was down there
      K.choice(T.id === 'kid' ? 'The kid is shaking. The foreman is watching you.' : T.id === 'cold' ? 'The man is already folding his blanket.' : 'Cutters on the gravel, a hole in the fence.', T.id === 'kid'
        ? [{ key: 'talk', t: '"What\'s your name? Let\'s call your mom, and you can tell her yourself."', good: 1, reply: [[K.extra('kid', { name: 'The kid', icon: '🧢', role: 'Row six' }), K.pick('kr', ['...Marcus. She\'s going to kill me. Okay. Okay.', 'It\'s Dante. Can I at least tell her first?', 'Jay. Fine. She\'s at work, though.'])], ['narr', 'His mom picks up on the second ring. Twenty minutes later she\'s at the gate in her work clothes, and the can goes in the trash.']] },
          { key: 'cite', t: 'Write him a trespass warning and send him home alone', reply: [['narr', 'He takes the paper without reading it and walks off down the tracks, into the dark.']] },
          { key: 'chase', t: '"Get out of here. Don\'t come back."', bad: 1, reply: [['narr', 'He runs. He\'ll be back next week, on some other row, and nobody will know his name.']] }]
        : T.id === 'cold' ? [{ key: 'shelter', t: '"There\'s a bed at the shelter on Fourth tonight. I\'ll drive you."', good: 1, reply: [[K.extra('man', { name: 'The man in the boxcar', icon: '🧥', role: 'Row six' }), 'A bed. Okay. ...Okay. Thank you.'], ['narr', 'He sits in the back of your car with his blanket on his knees. The shelter has room.']] },
          { key: 'move', t: '"You can\'t sleep here. Move along."', bad: 1, reply: [['narr', 'He goes, slowly, toward the next yard over. It\'s supposed to drop below forty tonight.']] }]
        : [{ key: 'bag', t: 'Bag the cutters and put the description out on the radio', good: 1, reply: [['narr', 'The cutters go in an evidence bag. The footprints go in your notes, with the size and the direction they ran.']] },
          { key: 'leave', t: '"Get a camera up. There\'s not much else I can do."', bad: 1, reply: [['narr', 'You leave the cutters where they fell. Somebody will move them before morning.']] }], 'resolve');
      K.close(cl, { kid: { good: ['I didn\'t want him arrested. I wanted him to stop. Maybe now he will.', 'You talked to him like a person. I don\'t know why I didn\'t just do that.', 'Okay. His mom\'s coming. That\'s better than what I was going to do.'], by: { cite: ['A warning. Okay. He\'ll think twice before he climbs that fence again.', 'Paper\'s something. At least he knows somebody watches the yard now.', 'He went the long way home, down the tracks. I\'ll leave the yard lights on.'] }, bad: ['Well. He\'ll be back. They always come back.', 'I guess that\'s that. Wasn\'t how I pictured it.'] },
        cold: { good: ['I\'ll stop leaving it open. And I\'ll put the shelter number on the fence.', 'He\'s got a bed tonight. Real one. Okay. Good.', 'Don\'t write me up for the door, all right? I was trying to do a decent thing.'], bad: ['So I\'m in trouble now. For a door.', 'Should\'ve left it alone. Should\'ve left the whole thing alone.'] },
        thief: { good: ['A case number and the cutters. That\'s more than I got last week. Thanks.', 'I\'ll put in for a camera. I should\'ve done it a month ago.', 'At least somebody wrote it down this time.'], bad: ['Gone. Of course he\'s gone.', 'Well, that\'s two boxes now. Great.'] } });
    } });

  // 2. UNSECURED GUN at a house
  add({ id: 'unsecured', ladderOK: 1, match: /unsecured gun|pistol left|gun (left|found) in|loaded gun found|teen posted a photo/i, topic: /loaded|unload|safe|storage|store|child|minor|790\.174|treat every|muzzle|finger|secure|lock|clear/i,
    who: { caller: { role: 'Neighbor', icon: '🏠', names: [['Mrs. Galloway', 'f'], ['Ed Pruett', 'm'], ['Tanya Mills', 'f'], ['Mr. Okoye', 'm'], ['Bev Horton', 'f']] }, owner: { role: 'Homeowner', icon: '🧔', names: [['Rick Dumas', 'm'], ['Sherry Cole', 'f'], ['Dwayne Price', 'm'], ['Carla Benn', 'f']] } },
    truths: [
      { id: 'range', what: 'the owner came back from the range and left it on the table, still loaded', lie: 'It isn\'t loaded.' },
      { id: 'nephew', what: 'the owner\'s brother left it there for the weekend, and the owner didn\'t know', lie: 'That\'s not even mine.' },
      { id: 'kid', what: 'the owner\'s nine-year-old took it out of a nightstand to show his friends', lie: 'It was put away. It was put away.' }],
    run(K) { const { c, T, P } = K, cl = P.caller, ow = P.owner;
      K.narr(['A small house on ' + c.where + '. Bikes on the lawn, and a neighbor waving you down from the next driveway.', 'You pull up at ' + c.where + '. Kids\' bikes tipped over in the grass. The front door is open behind a screen.', c.where + '. Through the front window you can see a kitchen table, and kids moving around it.', 'A quiet street. One house has its door open and a neighbor standing at the edge of its yard.', 'You park two houses down at ' + c.where + ' and walk up. You can hear kids laughing inside.']);
      K.dsp();
      K.say(cl, { any: ['I\'m {C}, next door. I could see it through the window. On the table. With the kids right there.', 'I\'m the one who called. {C}. There\'s a pistol on that kitchen table and three little kids in there.', '{C}, I live next door. I didn\'t know what else to do. There\'s a gun on the table.'] }, { learn: 'name', topic: 'gun' });
      K.choice('The neighbor is pointing at the window.', [
        { key: 'who', tone: 'c', t: '"Whose house is it? Is an adult home?"', reply: [[cl, K.pick('who', ['{O}\'s. {O.He}\'s home. {O.He}\'s in the garage, I think.', 'It\'s {O}\'s place. {O.He}\'s in there somewhere.', '{O}. {O.He}\'s home, the car\'s right there.']), { learn: 'owner' }]], good: 1 },
        { key: 'thanks', tone: 'w', t: '"You did the right thing calling. Stay out here."', reply: [[cl, K.pick('th', ['I\'m not going anywhere. It\'s {O}\'s house. {O.He}\'s home.', 'Okay. It\'s {O}\'s. {O.He}\'s in the garage.', 'Fine by me. That\'s {O}\'s house, by the way.']), { learn: 'owner' }]], trust: 1 },
        { key: 'barge', tone: 's', t: 'Walk straight in through the screen door', bad: 1, reply: [['narr', 'You\'re inside before anyone knows you\'re there. Three kids freeze. One of them is a step from the table.'], [cl, 'That\'s {O}\'s house! {O.He}\'s home!', { learn: 'owner' }]] }], 'gun');
      if (K.ladder) K.ladderLines(ow.id); else {
      K.say(ow, { any: ['Can I help you? What\'s going on?', 'Officer? Is something wrong?', 'Hey. Uh. What is this?'] }, { topic: 'gun', bridge: 1 });
      K.choice('{O} is at the door, looking from you to the neighbor.', [
        { key: 'plain', tone: 's', t: '"There\'s a pistol on your kitchen table. I need it made safe, now."', good: 1, reply: [[ow, T.lie, { expr: 'worried', topic: 'gun' }]] },
        { key: 'soft', tone: 'w', t: '"Nobody\'s in trouble yet. I\'m here about the pistol on the table."', trust: 1, reply: [[ow, T.lie, { expr: 'worried', topic: 'gun' }]] },
        { key: 'accuse', tone: 'f', t: '"So you leave loaded guns out for the kids?"', bad: 1, reply: [[ow, 'Excuse me? ' + T.lie, { expr: 'angry', topic: 'gun' }]] }], 'lie');
      K.think([T.id === 'kid' ? 'Put away. Then why is it on the table?' : T.id === 'nephew' ? 'Not mine. That isn\'t the same as not loaded.' : 'Isn\'t loaded. Says who? Nobody\'s checked.']); }
      K.climax({ before: [['narr', K.pick('ub', ['The pistol is on the table by a juice box. You get the kids into the living room first.', 'The kids go out back with the neighbor. The pistol stays where it is, pointed at the wall.', 'You ask the kids to wait on the porch. It\'s you, {O} and a pistol nobody has checked.'])]],
        right: [['narr', K.pick('ur', ['You treat it as loaded until you see otherwise: muzzle to the wall, finger off, and you clear it where everyone can see.', 'Muzzle safe, finger straight, and you check it yourself. Nobody takes anybody\'s word for it.', 'You don\'t argue about whether it\'s loaded. You make it safe, and then you look.'])]],
        wrong: [['narr', K.pick('uw', ['You pick it up by the grip and the muzzle swings across the doorway. {O} flinches.', 'You go to hand it back to {O} still loaded, and {O.he} takes it by the barrel.', 'You take {O}\'s word for it and leave it on the table while you talk.'])]],
        alt: { prompt: 'The pistol is on the table.', opts: [{ key: 'clear', t: 'Make it safe yourself, muzzle away, finger off', good: 1, reply: [['narr', 'You clear it where everyone can see. Then you look.']] }, { key: 'trust', t: 'Let {O} put it away the way {O.he} keeps it', bad: 1, reply: [['narr', '{O} drops it in a kitchen drawer, still loaded, at a nine-year-old\'s eye level.']] }] } });
      K.reveal({ range: [['narr', 'You lock the slide back. A round drops onto the table.'], [ow, K.pick('r1', ['That... I was at the range this morning. I thought I cleared it. I thought I did.', 'Oh no. I was sure. I was sure I unloaded it.', 'I came straight home from the range. I set it down for one minute.']), { expr: 'hurt' }], [cl, 'One minute. With three kids in the kitchen.', { learn: 'loaded' }]],
        nephew: [['narr', 'Loaded, a round in the chamber. On the grip, somebody wrote a name in silver marker. Not {O}\'s.'], [ow, K.pick('n1', ['That\'s my brother\'s. He stayed the weekend. He must have left it. I didn\'t even know it was here.', 'My brother. He was here Saturday. I swear I didn\'t know.', 'That\'s my brother\'s gun. He left it. Of course he left it.']), { expr: 'worried' }], [cl, 'Your brother. The one with the truck?', { learn: 'brother' }]],
        kid: [['narr', 'It\'s loaded. And from the porch a small voice says, "I just wanted to show them."'], [ow, K.pick('k1', ['...It was in the nightstand. In the back. He knew. How did he know?', 'Oh my God. He got it out of my room. He got it out himself.', 'It was put away. It was. In the nightstand. He found it.']), { expr: 'hurt' }], ['@think', 'Put away isn\'t the same as stored. A nine-year-old just proved it.', { learn: 'storage' }]] });
      K.close(ow, { range: { good: ['I\'m buying a lockbox tonight. Tonight. Thank you for not making a show of this.', 'I\'ve been shooting twenty years. Twenty. I\'ll check it twice from now on. Three times.', 'That round rolling across the table. I\'ll see that for a while.'], bad: ['I get it. I messed up. Can we be done?', 'Fine. Write it down. I know what I did.'] },
        nephew: { good: ['I\'m calling my brother right now. He\'s going to hear it from me before he hears it from you.', 'Thank you. I\'ll lock it in my truck till he comes for it.', 'I didn\'t know. But it\'s my house. I should\'ve known.'], bad: ['It isn\'t even mine and I\'m the one in trouble.', 'Great. My brother leaves a gun and I get the cop.'] },
        kid: { good: ['A lock. I\'m getting a real lock. And I\'m going to talk to him. Really talk.', 'He\'s nine. I keep thinking about that. He\'s nine.', 'Thank you for being calm with him. I wasn\'t going to be.'], bad: ['I don\'t want to talk about it anymore. Please.', 'Just tell me what happens now.'] } });
    } });

  // 3. MAN WITH A GUN in public
  add({ id: 'gunpublic', match: /man with a gun|showing (off )?a (pistol|gun)|passing his gun|gun in (his|the) waistband|tuck a handgun/i, topic: /draw|holster|cover|distance|approach|retention|threat|hands|reasonabl|force|muzzle|position/i,
    who: { caller: { role: 'Caller', icon: '📱', names: [['Nadine Brooks', 'f'], ['Terry Vaughn', 'm'], ['Alma Reyes', 'f'], ['Bill Hutto', 'm']] }, subj: { role: 'The man by the bench', icon: '🧍', names: [['Kyle Benoit', 'm'], ['Marcus Hale', 'm'], ['Jimmy Tate', 'm']] } },
    truths: [
      { id: 'carry', what: 'a man with a license showing his new pistol to a friend, like an idiot', hides: 'nothing, he just thinks he did nothing wrong' },
      { id: 'sale', what: 'a man trying to sell a pistol out of a backpack', hides: 'that the pistol isn\'t his to sell' },
      { id: 'toy', what: 'a twelve-year-old with a realistic toy pistol', hides: 'that his older cousin painted the orange tip black' }],
    run(K) { const { c, T, P } = K, cl = P.caller, sj = P.subj;
      K.narr(['You park short of ' + c.where + ', out of sight, and look before you get out.', 'You stop a block back from ' + c.where + '. People are walking, and one cluster by a bench isn\'t.', c.where + '. A woman with a stroller is walking fast the other way.', 'You coast in quiet and stop where a parked van is between you and the bench.']);
      K.dsp();
      K.say(cl, { nervous: ['Over here. I\'m {C}, I called. By the bench. Blue shirt. He had it out, like, showing it.', '{C}. That\'s me. He\'s right there, the one in blue. He was waving it around.'], calm: ['{C}. I called. Blue shirt, by the bench. He pulled it out of his waistband and showed his buddy.', 'I\'m {C}. Him. Blue shirt. It went back in his pants a minute ago.'], angry: ['{C}. There are kids here. He\'s just standing there with it. Blue shirt.'] }, { learn: 'name', topic: 'gun' });
      K.choice('{C} is pointing, too openly.', [
        { key: 'hands', tone: 'c', t: '"Did you see where it went? Waistband, bag, hand?"', good: 1, reply: [[cl, T.id === 'sale' ? 'In the backpack. He took it out of the backpack and put it back.' : T.id === 'toy' ? 'His hand. He\'s holding it down by his leg. I think.' : 'Waistband. Right side.', { learn: 'where' }]] },
        { key: 'point', tone: 'w', t: '"Okay. Put your hand down and walk to my car. You did good."', trust: 1, reply: [[cl, 'Okay. Okay. ' + (T.id === 'sale' ? 'It\'s in his backpack.' : T.id === 'toy' ? 'He\'s holding it by his leg.' : 'Right side. His waistband.'), { learn: 'where' }]] },
        { key: 'shout', tone: 's', t: 'Shout to the man in blue from across the lot', bad: 1, reply: [['narr', 'Every head on the path turns. The man in blue turns too, and his hand goes toward his side.'], [cl, 'Oh my God. Oh my God.', { learn: 'where' }]] }], 'where'); K.read(cl); /* a witness statement or a small read of the scene, from this call's own state (witness.js) */
      K.climax({ before: [['narr', K.pick('gb', ['Thirty feet of open grass between you and him. A light pole, and the van behind you.', 'You don\'t know yet what this is. You know where he says it is.', 'He hasn\'t seen you. That\'s the only thing you have right now.'])]],
        right: [['narr', K.pick('gr', ['You use the van and the pole, keep your distance, and give clear orders before anyone gets close.', 'From behind the pole, at a distance, you call it out and watch his hands, not his face.', 'You hold your ground behind cover and let him come to you, hands where you can see them.'])]],
        wrong: [['narr', K.pick('gw', ['You walk right up on him in the open. If this goes bad, there\'s nothing between you.', 'You close the distance fast and end up an arm\'s length away with no plan for his hands.', 'You give him three orders at once and he does none of them, because he can\'t do all three.'])]],
        alt: { prompt: 'He hasn\'t seen you yet.', opts: [{ key: 'cover', t: 'Keep the pole between you and give one clear order', good: 1, reply: [['narr', '"Police. Show me your hands." One order. He shows them.']] }, { key: 'close', t: 'Walk up behind him and grab his arm', bad: 1, reply: [['narr', 'He spins. Now it\'s a wrestling match on a park path, and nobody knows where the gun is.']] }] } });
      K.reveal({ carry: [[sj, K.pick('c1', ['Whoa. Whoa. I\'ve got a license. It\'s in my wallet. Back pocket.', 'Okay! I\'ve got a permit. I was just showing him. I just bought it.', 'Hands up, okay, I\'m licensed. I\'m not doing anything.']), { learn: 'license' }], ['narr', 'The license is real. So is the pistol. So is the woman with the stroller who ran.'], ['@think', 'Legal to carry. Not legal to wave it around a playground.']],
        sale: [[sj, K.pick('s1', ['It\'s not mine. I mean, it\'s my cousin\'s. He asked me to sell it.', 'I wasn\'t robbing anybody. I was selling it. That\'s all.', 'Look, it\'s not what it looks like. Okay, it\'s a little what it looks like.']), { expr: 'worried' }], ['narr', 'The serial number comes back stolen out of a car in Eastside.', { learn: 'stolen' }]],
        toy: [['narr', 'Up close he\'s a kid. Twelve. The pistol in his hand is plastic, with the orange tip painted black.'], [sj, K.pick('t1', ['It\'s fake! It\'s fake! My cousin painted it!', 'It\'s a toy. Please. I\'m sorry. It\'s a toy.', 'I was just playing. I didn\'t point it at anybody.']), { expr: 'hurt' }], ['@think', 'Painted black. From thirty feet, nobody could have known. That\'s why it matters.', { learn: 'toy' }]] });
      K.close(T.id === 'toy' ? cl : sj, { carry: { good: ['Yeah. Okay. I get it. Not in the park. That was dumb.', 'I didn\'t think anybody would freak out. I get why they did.', 'You were cool about it. Thanks. I\'ll keep it in the holster.'], bad: ['Whatever, man. I\'ve got a license.', 'This is a lot for nothing.'] },
        sale: { good: ['I want to talk to a lawyer before I say anything else.', 'My cousin is going to kill me.', 'Fine. Fine. It\'s his. I\'ll tell you where he lives.'], bad: ['I\'m not saying anything.', 'Can I go now or what?'] },
        toy: { good: ['I almost walked over to him myself. I\'m so glad I didn\'t. I\'m glad you were careful.', 'He\'s twelve. I thought it was real. Thank you for how you handled it.', 'I\'ll talk to his mom. I know her from the pool.'], bad: ['I don\'t know. That was scary for everybody.', 'I\'m going home.'] } });
    } });

  // 4. SHOTS FIRED (or what sounds like it)
  add({ id: 'shots', inc: 'fled', match: /shots (fired|heard)|shots or fireworks|fired (at|into)|gunfire|firing a pistol into the air/i, topic: /cover|concealment|stop a bullet|bullet|backstop|beyond|position|engine block|wall|threat|stress|breath/i,
    who: { caller: { role: 'Caller', icon: '📱', names: [['Pat Delacroix', 'f'], ['Omar Haddad', 'm'], ['June Albright', 'f'], ['Leon Fuqua', 'm']] } },
    truths: [
      { id: 'fireworks', what: 'kids lighting a string of firecrackers behind a dumpster', seen: 1, sus: 't', wear: ['red', 'T-shirt'], act: 'light a string of firecrackers behind the dumpster' },
      { id: 'backfire', what: 'a delivery truck that backfires every time it pulls out' },
      { id: 'real', what: 'two shots into the air from a man who drove off before anyone arrived', seen: 1, sus: 'm', veh: { color: 'black', kind: 'sedan' }, act: 'fire two shots into the air' }],
    run(K) { const { c, T, P } = K, cl = P.caller;
      K.narr(['You come in without the siren for the last block and stop short of ' + c.where + '.', 'You stop with the engine block between you and ' + c.where + ' and listen.', c.where + '. People are standing in doorways, looking the same direction.', 'You pull up at an angle, the car between you and the open lot.']);
      K.dsp();
      K.say(cl, { nervous: ['Here! I\'m {C}, I called. It came from back there. Pop pop pop.', 'I\'m {C}. I\'m the one who called. Three, maybe four. Back by the loading dock.'], calm: ['{C}. I called it in. Behind the building, by the dock. Three of them, quick.', 'I\'m {C}. Three bangs, back by the dumpsters. Then a car, maybe.'], angry: ['{C}. Second time this week. Back by the dock.'] }, { learn: 'name', topic: 'shots' });
      K.choice('{C} is standing in the open, pointing.', [
        { key: 'count', tone: 'c', t: '"How many, and how far apart? Did you see anyone?"', good: 1, reply: [[cl, T.id === 'real' ? 'Two. Then a car went that way fast. Dark sedan.' : T.id === 'backfire' ? 'Three? They were loud, like a big bang each time.' : 'A bunch. Fast. Like a string of them.', { learn: 'count' }]] },
        { key: 'getin', tone: 'w', t: '"Get inside and stay away from the windows. I\'ve got it."', trust: 1, reply: [[cl, 'Going. ' + (T.id === 'real' ? 'There was a car. Dark. It went that way.' : 'It was back by the dock.'), { learn: 'count' }]] },
        { key: 'go', tone: 's', t: 'Run straight to the dock to see for yourself', bad: 1, reply: [['narr', 'You sprint across the open lot with nothing between you and the loading dock.'], [cl, 'Hey, wait!', { learn: 'count' }]] }], 'count'); K.read(cl); /* a witness statement or a small read of the scene, from this call's own state (witness.js) */
      K.climax({ before: [['narr', K.pick('sb', ['The dock is around the corner of the building. Between here and there: a dumpster, a parked pickup and a lot of open asphalt.', 'You don\'t know yet if it was a gun. You plan as if it was.', 'Your heart is going. Your breathing is going with it.'])]],
        right: [['narr', K.pick('sr', ['You move from the pickup\'s engine block to the brick corner, not the dumpster, and you look before you step.', 'Real cover, one piece at a time: the engine block, then the brick. You call your position on the radio.', 'You slow your breathing, pick the brick wall over the fence, and clear the corner a slice at a time.'])]],
        wrong: [['narr', K.pick('sw', ['You crouch behind the plastic dumpster lid. It hides you. It wouldn\'t stop anything.', 'You take the wooden fence for cover. You can\'t be seen. You could still be hit.', 'You stand in the open by the corner and lean out to look.'])]],
        alt: { prompt: 'The dock is around the corner.', opts: [{ key: 'slice', t: 'Use the brick corner and look a slice at a time', good: 1, reply: [['narr', 'Brick, then a slice of the dock, then another.']] }, { key: 'peek', t: 'Step around the corner fast to see', bad: 1, reply: [['narr', 'You step all the way out at once. If anyone was there, you\'d be the first thing they saw.']] }] } });
      K.reveal({ fireworks: [['narr', 'Behind the dumpster: paper shreds, a burnt fuse and the smell of firecrackers. Two kids are running for the fence.'], ['@think', 'Firecrackers. Good. Still the right way to walk up on it.']],
        backfire: [['narr', 'A box truck at the dock coughs, and bangs. The driver waves, embarrassed.'], [K.extra('driver', { name: 'The truck driver', icon: '🚚', role: 'Loading dock' }), K.pick('b1', ['Sorry. Sorry. She does that. I\'ve been meaning to get it fixed.', 'That\'s me. That\'s the truck. Every morning.', 'It\'s the truck. I know. My boss knows.'])], ['@think', 'A truck. I\'d still walk up on it the same way.']],
        real: [['narr', 'Two brass casings on the asphalt by the dock. Nobody there. Tire marks heading toward the street.'], [cl, 'There was a car. Dark sedan. I told you.', { needs: 'count' }], ['@think', 'Gone. But the casings stay, and so does what {C} saw.']] });
      K.close(cl, { fireworks: { good: ['Firecrackers. God. Okay. I\'m glad you came anyway.', 'I\'m going to feel stupid about this for a week. But thanks.', 'Better firecrackers than the other thing. Thank you.'], bad: ['Well, I guess I panicked for nothing.', 'Next time I\'ll just wait and see.'] },
        backfire: { good: ['A truck. I\'m telling his boss to fix it before somebody else calls.', 'I really thought it was shots. Thanks for taking it seriously.', 'Okay. I can breathe now.'], bad: ['So it was nothing. Great.', 'I\'m going back inside.'] },
        real: { good: ['You got the casings, and you got the car. I\'ll sign whatever you need.', 'I\'ll come down and give a statement. I want this guy found.', 'Thank you for being careful. I thought you were going to run right back there.'], bad: ['He\'s long gone. I told you he was gone.', 'So now what? He just drives around?'] } });
    } });

  // 5. BARRICADED / ACTIVE THREAT (priority one, from cover)
  add({ id: 'barricade', match: /barricaded|man with a rifle|refuses to come out|standoff/i, topic: /cover|concealment|stop a bullet|position|barricade|time|distance|threat|stress|breath|beyond/i,
    who: { caller: { role: 'Building manager', icon: '🗝', names: [['Ms. Ortega', 'f'], ['Mr. Pham', 'm'], ['Lynn Shaw', 'f']] }, subj: { role: 'Apartment 3C', icon: '🚪', names: [['Dale Simmons', 'm'], ['Roy Keller', 'm'], ['Andre Pike', 'm']] } },
    truths: [
      { id: 'evict', what: 'a man who got his eviction notice this morning and has his father\'s rifle', want: 'to keep the apartment he grew up in' },
      { id: 'ex', what: 'a man drunk and angry because his ex took the kids to her mother\'s', want: 'to talk to his kids' },
      { id: 'scared', what: 'a man who thinks someone is coming to hurt him and barricaded the door against them', want: 'to be safe' }],
    run(K) { const { c, T, P } = K, cl = P.caller, sj = P.subj;
      K.narr(['You stop well short of ' + c.where + ' and use the car for what it\'s for: an engine block between you and the building.', 'Third floor, a window with the blinds pulled. You park behind the corner of the next building.', 'The lot is empty except for the manager crouched behind a planter. You come in on the far side.']);
      K.dsp();
      K.say(cl, { any: ['I\'m {C}, I manage the building. 3C. He\'s got a rifle. I saw it when he opened the door.', '{C}, the manager. He told me to get away from his door, and he had a rifle in his other hand.', 'I\'m {C}. It\'s 3C. I knocked about the notice and he had a rifle.'] }, { learn: 'name', topic: 'barricade' });
      K.choice('{C} is behind a planter, talking fast.', [
        { key: 'who', tone: 'c', t: '"What\'s his name? Anyone else in there?"', good: 1, reply: [[cl, '{S}. He lives alone. ' + (T.id === 'evict' ? 'The eviction notice went on his door this morning.' : T.id === 'ex' ? 'His kids used to stay weekends. Not since spring.' : 'He\'s been saying somebody\'s watching his car.'), { learn: ['subjName', 'why'] }]] },
        { key: 'back', tone: 'w', t: '"Get back behind the cars and stay there. You did fine."', trust: 1, reply: [[cl, 'Okay. It\'s {S}. He lives alone.', { learn: 'subjName' }]] },
        { key: 'door', tone: 's', t: '"Give me the key. I\'ll go up and knock."', bad: 1, reply: [[cl, 'You\'re going up there? To his door? Alone?', { expr: 'worried' }]] }], 'who');
      K.climax({ before: [['narr', K.pick('bb', ['Time and distance are on your side as long as you don\'t give them away.', 'Backup is four minutes out. The window is three floors up. You pick your spot.', 'Whatever you pick to stand behind, pick something that would stop a round.'])]],
        right: [['narr', K.pick('br', ['You hold behind the engine block, call it in, and keep the building in sight. Nobody goes to that door alone.', 'Brick and an engine block, distance, and time. You let the four minutes go by.', 'You set up behind real cover and wait for the team. Then you talk.'])]],
        wrong: [['narr', K.pick('bw', ['You stand behind the hedge by the walk. It hides you from the window. It wouldn\'t stop a thing.', 'You take a spot behind a car door. A car door is concealment. Mostly.', 'You end up in the stairwell, close to the door, with nowhere to go.'])]],
        alt: { prompt: 'Backup is four minutes out.', opts: [{ key: 'hold', t: 'Hold behind the engine block and wait for the team', good: 1, reply: [['narr', 'Four minutes. You use them.']] }, { key: 'up', t: 'Go up the stairs and try his door', bad: 1, reply: [['narr', 'The stairwell is narrow, and his door is at the end of it.']] }] } });
      K.narr(['The team is set. Your sergeant hands you the phone. "You talked to the manager. You go first."', 'With the team in place, the negotiator lets you make the first call. {C} gave you his number.'], { needs: 'name' });
      K.say(sj, { any: [T.id === 'evict' ? 'This is my mom\'s apartment. I grew up here. I\'m not leaving.' : T.id === 'ex' ? 'Is she there? Put her on. I want to talk to my kids.' : 'Are they out there? Are they with you? Don\'t let them in.'] }, { topic: 'phone', bridge: 1 });
      K.choice('He\'s breathing hard on the line.', [
        { key: 'name', tone: 'w', t: '"It\'s the officer outside. Nobody\'s coming in. I\'m just going to talk."', good: 1, reply: [[sj, T.id === 'evict' ? 'They gave me thirty days. Thirty days for forty years.' : T.id === 'ex' ? 'She won\'t answer. Three days she won\'t answer.' : 'They\'ve been watching my car. Every night.', { topic: 'phone' }]] },
        { key: 'order', tone: 's', t: '"Put the rifle down and come out with your hands up."', bad: 1, reply: [[sj, 'Or what? You\'ll come in?', { expr: 'angry', topic: 'phone' }]] },
        { key: 'ask', tone: 'c', t: '"Tell me what happened today. Take your time."', trust: 1, reply: [[sj, T.id === 'evict' ? 'A piece of paper on my door. That\'s what happened.' : T.id === 'ex' ? 'She took them to her mother\'s. Didn\'t even tell me.' : 'Somebody was in the hall last night. Knocking. Then nothing.', { topic: 'phone' }]] }], 'talk');
      K.reveal({ evict: [['narr', 'Forty minutes on the phone. At the end of it, the rifle is on the bed and {S} comes down the stairs with his hands open.'], ['@think', 'He didn\'t want to hurt anybody. He wanted to stay home.']],
        ex: [['narr', 'An hour. His ex calls the negotiator back, not him. He hears that his kids are fine and asleep. He comes out.'], ['@think', 'All he wanted was to hear they were okay.']],
        scared: [['narr', 'The knocking last night was the manager, about the notice. Once he hears that, he unbars the door himself.', { needs: 'name' }], ['@think', 'Scared people barricade too.']] });
      K.close(cl, { evict: { good: ['I didn\'t want this for him. I\'ll talk to the owner about time. Real time.', 'Nobody got hurt. That\'s all I was praying for.', 'He used to carry groceries up for my mother.'], bad: ['I just want to go back in my building.', 'That was too close.'] },
        ex: { good: ['I\'ve known him six years. That wasn\'t him. That was the worst day of him.', 'Thank you for talking to him like a person.', 'Nobody hurt. Okay. Okay.'], bad: ['I don\'t know if I want him back in the building.', 'I need to sit down.'] },
        scared: { good: ['I knocked on his door last night. Me. I didn\'t know.', 'I\'ll put notices under doors from now on. Not knock at midnight.', 'He\'s just scared. I see that now.'], bad: ['I don\'t know what to tell the other tenants.', 'Can I go home?'] } });
    } });

  // 6. ROAD: a crash or a hazard on the road
  add({ id: 'road', match: /crash|collision|wreck|fender bender|rear-?ended|spun out|touched bumpers/i, topic: /\b(crash|scene|flares?|traffic|vehicle|hazard|road)\b/i,
    who: { driver: { role: 'Driver', icon: '🚗', names: [['Brenda Kowalski', 'f'], ['Sam Whitley', 'm'], ['Lucia Ferrer', 'f'], ['Ronnie Gaines', 'm'], ['Kim Dao', 'f']] }, other: { role: 'Other driver', icon: '🚙', names: [['Phil Arceneaux', 'm'], ['Tasha Greer', 'f'], ['Ivan Petrov', 'm'], ['Marcy Lund', 'f']] } },
    truths: [
      { id: 'phone', what: 'the driver was reading a text when traffic stopped', lie: '{O.He} stopped short. Out of nowhere.' },
      { id: 'tires', what: 'the tires are bald and the road is slick, and nobody lied', lie: 'I wasn\'t even going fast.' },
      { id: 'noins', what: 'the other driver has no insurance and wants it settled without a report', lie: 'We\'re fine. We worked it out.' }],
    run(K) { const { c, T, P } = K, dr = P.driver, ot = P.other, wet = TS.is('rain');
      K.narr([(wet ? 'Wet asphalt and hazard lights at ' : 'Two cars, hazards blinking, at ') + c.where + '. Traffic is squeezing around them.', 'You come up on ' + c.where + ' with your lights on behind the last car. Glass on the road, not much of it.', c.where + '. Two drivers are standing between their cars, which is the worst place to stand.', 'You park behind the wreck to shield it and leave your lights on.']);
      K.dsp(); K.minis();
      K.say(dr, { any: ['Officer! I\'m {C}. This is my car. ' + T.lie, '{C}. That\'s mine, the front one. ' + T.lie, 'Hi. Sorry. {C}. ' + T.lie] }, { learn: 'name', topic: 'crash' });
      K.choice('{C} is talking before you\'re out of the car.', [
        { key: 'safe', tone: 'w', t: '"Anybody hurt? Let\'s get you both up on the sidewalk first."', good: 1, reply: [[dr, 'No. I don\'t think so. My neck\'s a little... no, I\'m fine.'], [ot, T.id === 'noins' ? 'We\'re fine. Really. We don\'t need a report.' : 'I\'m okay. My car isn\'t.', { learn: 'other' }]] },
        { key: 'what', tone: 'c', t: '"Okay. Walk me through it, from before it happened."', trust: 1, reply: [[dr, T.id === 'phone' ? 'I was just driving. Normal. {O.He} stopped.' : T.id === 'tires' ? 'I hit the brakes and it just kept going. Like ice.' : 'It was a tap. Really. We\'re fine.'], [ot, T.id === 'noins' ? 'Yeah. A tap. We can just swap numbers.' : 'That\'s not exactly how it went.', { learn: 'other' }]] },
        { key: 'blame', tone: 's', t: '"Who hit who?"', bad: 1, reply: [[dr, '{O.He} did. I mean, I did, but {O.he} stopped.'], [ot, 'Oh, come on.', { expr: 'angry', learn: 'other' }]] }], 'first');
      K.narr([T.id === 'phone' ? 'On the passenger seat of {C}\'s car, a phone is still lit up on a text thread.' : T.id === 'tires' ? 'The front tires on {C}\'s car are smooth as a bowling ball.' : '{O} keeps glancing at {O.his} own windshield, where the insurance card should be.']);
      K.think([T.id === 'phone' ? 'Out of nowhere. With a text open on the seat.' : T.id === 'tires' ? 'Nobody\'s lying. The car is.' : 'Worked it out. Nobody works it out that fast.']);
      K.climax({ before: [['narr', K.pick('rb', ['Two damaged cars, a lane blocked, and two stories that don\'t quite match.', 'You have the scene safe. Now you need what actually happened.', 'Traffic is moving around you. Time to sort out the paper.'])]], debriefOnly: 1,
        alt: { prompt: T.id === 'noins' ? '{O} wants no report.' : 'The stories don\'t match.', opts: T.id === 'noins'
          ? [{ key: 'report', t: '"With damage like this, I write a report. That protects you both."', good: 1, reply: [[ot, 'I don\'t have insurance. Okay? I just lost my job. That\'s why.', { expr: 'hurt', learn: 'noins' }]] }, { key: 'swap', t: '"If you both agree, swap numbers and go."', bad: 1, reply: [['narr', 'They swap numbers. {C} will find out next week the number is a pizza place.']] }]
          : [{ key: 'look', t: T.id === 'phone' ? '"Your phone is lit up on the seat. Were you on it?"' : '"Come look at your front tires with me."', good: 1, reply: [[dr, T.id === 'phone' ? '...Yeah. For a second. A second.' : 'Oh. Oh, those are bad, huh.', { expr: 'worried', learn: 'truth' }]] }, { key: 'split', t: '"Sounds like you both share it. Sort it out with insurance."', bad: 1, reply: [['narr', '{O} gets the blame for stopping in traffic, which is what traffic does.']] }] } });
      K.reveal({ phone: [['@think', 'One second on a phone at forty is sixty feet of not looking.']], tires: () => [['@think', (TS.is('rain') ? 'Smooth tires on a wet road.' : 'Smooth tires and a hard stop.') + ' Nobody lied. The car did it, and it\'s {C}\'s car.']], noins: () => (TS.knows('noins') ? [['@think', 'Lost a job, and now this. The report still goes in. It protects {C} too.']] : [['@think', 'No insurance card, and no report. {C} is going to find out what that means.']]) });
      K.lines.push(['fx', () => [['narr', K.st.climaxOk === false ? (T.id === 'noins' ? 'No report. They shake hands, swap numbers and pull out into traffic, both of them.' : 'You leave it to the insurance companies. Two drivers, two stories, and nothing written down.') : K.pick('rres', ['You write it up with both names on it while the tow truck backs in.', 'Report written, lane cleared, both drivers with the same case number.', 'Both cars to the curb, both statements in your notes, one case number for both of them.'])]]]);
      K.close(T.id === 'noins' ? ot : dr, { phone: { good: ['I\'m putting it in the glove box. I mean it.', 'Okay. It was the phone. I\'ll tell my insurance the truth.', 'Thanks for not making me feel like a criminal.'], bad: ['So it\'s my fault. Fine.', 'Can I go?'] },
        tires: { good: ['New tires. This week. I\'ll put it on the card.', 'I knew they were getting bad. I didn\'t know they were that bad.', 'Thanks for showing me. Really.'], bad: ['Great. A ticket and a tow.', 'Whatever. I\'ll deal with it.'] },
        noins: { good: ['Thank you for not making a show of it. I\'ll figure it out.', 'At least it\'s honest now. I hate lying.', 'Okay. A report. Okay.'], bad: ['I just wanted to go home.', 'This is going to cost me everything.'] } });
    } });

  // 7. A DRIVER IN TROUBLE: new, scared, or showing off
  add({ id: 'driver', match: /new driver|frozen in|street racing|skater hanging|teen driver|learner|cruise line/i, topic: /\b(vehicle|traffic|driver|speed|road)\b/i,
    who: { kid: { role: 'Driver, 16', icon: '🚗', names: [['Jaylen Moss', 'm'], ['Emma Strand', 'f'], ['Diego Paz', 'm'], ['Kayla Burke', 'f']] }, adult: { role: 'Parent on the phone', icon: '📱', names: [['Mrs. Moss', 'f'], ['Mr. Strand', 'm'], ['Mrs. Paz', 'f'], ['Mr. Burke', 'm']] } },
    truths: [{ id: 'scared', what: 'a new driver who froze when the light changed and can\'t make herself go' }, { id: 'nolicense', what: 'a kid on a learner\'s permit, alone in the car, who took it without asking' }, { id: 'dare', what: 'a kid who was dared by friends in the car behind' }],
    run(K) { const { c, T, P } = K, kd = P.kid, ad = P.adult;
      K.narr(['A small car sits dead still in the turn lane at ' + c.where + ', hazards on, with cars honking around it.', 'You pull in behind a car stopped in the middle of ' + c.where + '. Hands at ten and two, not moving.', c.where + '. One car, one kid, and a line of angry drivers.']);
      K.dsp();
      K.say(kd, { any: ['I\'m sorry. I\'m sorry. I can\'t. I can\'t make it go.', 'Am I in trouble? I just... I froze.', 'I\'m moving. I\'m going to move. I just need a second.'] }, { expr: 'worried', topic: 'stuck' });
      K.choice('The kid is gripping the wheel.', [
        { key: 'calm', tone: 'w', t: '"You\'re okay. Put it in park. What\'s your name?"', good: 1, reply: [[kd, '{K}. I\'m {K}. It\'s in park.', { learn: 'name' }]] },
        { key: 'lic', tone: 's', t: '"License and registration, please."', trust: 0, reply: [[kd, T.id === 'nolicense' ? 'I... I have my permit. Is that... it\'s in my bag.' : 'It\'s... here. Sorry. It\'s {K}.', { learn: 'name' }]] },
        { key: 'move', tone: 'f', t: '"Let\'s get you out of the way of all these nice people."', trust: 1, reply: [[kd, 'They hate me. They all hate me. I\'m {K}.', { learn: 'name' }]] }], 'name');
      K.say(kd, { any: [T.id === 'nolicense' ? 'My mom doesn\'t know I have the car. Please don\'t tell her.' : T.id === 'dare' ? 'My friends are in the car behind me. They said go and I... didn\'t.' : 'I have my test Friday. I\'m never going to pass.'] }, { topic: 'stuck', learn: 'secret' });
      K.climax({ debriefOnly: 1, alt: { prompt: '{K} is waiting to see what you do.', opts: T.id === 'nolicense'
        ? [{ key: 'call', t: '"I have to call your mom. Let\'s do it together."', good: 1, reply: [[ad, '(on speaker) {K}? Where are you? Is that... is that the police?', { expr: 'worried' }]] }, { key: 'let', t: '"Drive home slowly and we\'ll forget it."', bad: 1, reply: [['narr', '{K} pulls away alone, on a permit, still shaking.']] }]
        : [{ key: 'walk', t: '"I\'ll stop traffic. You go when I wave. Just to the lot."', good: 1, reply: [['narr', 'You hold the lane. {K} breathes, and the car rolls into the lot.']] }, { key: 'push', t: '"Just go. Now. You\'re blocking everybody."', bad: 1, reply: [['narr', '{K} stomps the gas and nearly clips the car in the next lane.']] }] } });
      K.reveal({ scared: [['@think', 'Freezing isn\'t a crime. It\'s a Friday test and a lot of honking.']], nolicense: [['@think', 'A permit means somebody licensed in the next seat. That seat was empty.']], dare: [['narr', 'The car behind pulls around and speeds off. Nobody in it waves.'], ['@think', 'Some friends.']] });
      K.close(T.id === 'nolicense' ? ad : kd, { scared: { good: ['Okay. Okay. I can do the lot. Maybe I can do Friday.', 'Thank you for not yelling. Everybody else was yelling.', 'I\'m going to practice in the church lot. Every day.'], bad: ['I\'m never driving again.', 'Can I just call my dad?'] },
        nolicense: { good: ['Thank you for calling me. {K.He}\'s grounded until {K.he}\'s thirty. But thank you.', 'I\'ll come get him. And the car. Thank you, officer.', 'I\'m not angry. Yes I am. I\'m glad he\'s okay.'], bad: ['I wish I\'d heard it from {K.him} first.', 'We\'ll talk about this at home.'] },
        dare: { good: ['They left me here. Nice. Okay. I\'m done with them.', 'Thanks for not making it worse.', 'I\'m going to drive home slow. Really slow.'], bad: ['Whatever. Can I go?', 'They\'re never going to let me hear the end of this.'] } });
    } });

  // 8. AT THE RANGE: a drill, a count, a check
  add({ id: 'range', avoid: /^$/, match: /drill|qualification|range (day|ammunition)|armory|ammunition count|ammo found|cleaning day|check-out|lockdown drill/i, topic: /./,
    who: { boss: { role: 'Range master', icon: '🎯', names: [['Range Master Okonjo', 'm'], ['Range Master Fields', 'f'], ['Armorer Delacroix', 'm']] }, cadet: { role: 'Cadet, your class', icon: '🎖', names: [['Cadet Vega', 'f'], ['Cadet Holt', 'm'], ['Cadet Sato', 'f'], ['Cadet Briggs', 'm']] } },
    truths: [{ id: 'hand', what: 'the cadet hurt a hand last week and is hiding it to stay in the class' }, { id: 'video', what: 'the cadet learned it wrong from a video and has been practicing it wrong for a week' }, { id: 'nerves', what: 'the cadet knows it cold and freezes when anyone watches' }],
    run(K) { const { c, T, P } = K, bs = P.boss, cd = P.cadet;
      K.narr(['The range smells like cleaning solvent and burnt powder. ' + c.where + ', lane two.', 'Ear protection on, eyes on. The line is quiet between strings.', 'You sign in at the range desk. Somebody on lane four is having a bad morning.']);
      K.say(bs, { any: ['You\'re with me today. {D} on four is struggling. Watch, and tell me what you see.', 'Good. An extra set of eyes. {D} on lane four. Something\'s off and I can\'t find it.', 'Stand with {D} on four. Help, but don\'t do it for {D.him}.'] }, { topic: 'range', learn: 'name' });
      K.choice('{D} is on lane four, not looking at anybody.', [
        { key: 'ask', tone: 'c', t: '"Hey. What\'s giving you trouble?"', good: 1, reply: [[cd, T.id === 'hand' ? 'Nothing. It\'s fine. I\'m just rusty.' : T.id === 'video' ? 'I do it exactly like I practiced. It just doesn\'t work here.' : 'Nothing, when nobody\'s watching. That\'s the problem.', { learn: 'first' }]] },
        { key: 'watch', tone: 's', t: 'Watch one string before you say anything', trust: 1, reply: [['narr', T.id === 'hand' ? '{D} winces on the grip, every time, and hides it every time.' : T.id === 'video' ? '{D}\'s hands do the steps out of order, smooth and confident.' : '{D}\'s hands are perfect until the range master walks behind {D.him}.', { learn: 'first' }]] },
        { key: 'joke', tone: 'f', t: '"Relax. Worst case you just shoot the target in the face."', reply: [[cd, 'That is not funny on a range.', { expr: 'angry', learn: 'first' }]] }], 'first');
      K.climax({ before: [['narr', K.pick('gb', ['Cease fire. {D} turns to you. "Okay. What am I doing wrong?"', 'Between strings, {D} asks you straight out what to fix.', '{O} nods at you. Your turn to say something useful.'])]],
        right: [['narr', K.pick('gr', ['You say it plainly, and {D} does it plainly. The next string is clean.', 'One fix, said once. {D} nods and does it.', 'You show it once, slow. {D} copies it, and it works.'])]],
        wrong: [['narr', K.pick('gw', ['You tell {D} the wrong thing with a lot of confidence. The range master steps in.', '{D} does exactly what you said, and it\'s worse.', 'The range master clears {O.his} throat. "Not quite."'])]] });
      K.reveal({ hand: [[cd, 'It\'s my hand. I jammed it last week. If I tell them, they\'ll pull me.', { expr: 'hurt' }], [bs, 'If you don\'t tell me, you\'ll get somebody hurt. You, mostly.']],
        video: [[cd, 'I learned it off a video. A guy with a lot of followers.', { expr: 'worried' }], [bs, 'A lot of followers. On my range we learn it from the book.']],
        nerves: [[cd, 'I know it. I know all of it. Then somebody watches and I forget my own name.'], [bs, 'Then we\'ll watch you a lot, until it\'s boring.']] });
      K.close(cd, { hand: { good: ['Okay. I\'ll tell medical. Thanks for not ratting me out first.', 'I\'ll get it looked at. Better than washing out with a broken hand.', 'Thanks. Really.'], bad: ['Great. Now everybody knows.', 'Thanks for nothing.'] }, video: { good: ['Unfollowing him tonight.', 'From the book. Got it. Again from the top.', 'That actually worked. Huh.'], bad: ['I still think his way was faster.', 'Okay. Whatever.'] }, nerves: { good: ['Watch me again. Go ahead. I\'m ready.', 'Boring. I can do boring.', 'Thanks. It helps to know it\'s not just me.'], bad: ['Can you not stand right there?', 'Maybe later.'] } });
    } });

  // 9. TROUBLE ON THE LINE: a malfunction, a squib, a dropped gun
  add({ id: 'line', avoid: /^$/, match: /malfunction|squib|jammed|failed to (cycle|extract)|dropped a pistol|dirty pistol/i, topic: /malfunction|squib|tap|rack|clear|stoppage|jam|bore|obstruct|cease fire|recoil|clean|lubric|extract|dropped|muzzle/i,
    who: { boss: { role: 'Range master', icon: '🎯', names: [['Range Master Okonjo', 'm'], ['Range Master Fields', 'f']] }, cadet: { role: 'Shooter, lane four', icon: '🎖', names: [['Cadet Rowe', 'm'], ['Cadet Ibarra', 'f'], ['Cadet Lyle', 'm']] } },
    truths: [{ id: 'dirty', what: 'a pistol that hasn\'t been cleaned in weeks' }, { id: 'ammo', what: 'reloaded ammunition someone brought from home' }, { id: 'grip', what: 'a loose grip that lets the slide short-stroke' }],
    run(K) { const { c, T, P } = K, bs = P.boss, cd = P.cadet;
      K.narr(['"Cease fire!" goes down the line as you walk in. Lane four, a shooter holding still with the pistol pointed downrange.', 'The line is stopped. Everyone except lane four has holstered.', 'You come through the range door to cease fire and one shooter standing very still.']);
      K.dsp();
      K.say(cd, { any: [T.id === 'ammo' ? 'It went pop. Not bang. Pop. Then nothing.' : 'It just stopped. It won\'t go.', 'I didn\'t touch anything. It just quit on me.', 'Something\'s wrong with it. I don\'t know what.'] }, { expr: 'worried', topic: 'line' });
      K.choice('{D} is holding the pistol, muzzle downrange.', [
        { key: 'hold', tone: 'w', t: '"Good. Keep it pointed right there. Don\'t touch anything yet."', good: 1, reply: [[cd, 'Okay. Okay. It\'s pointed. My finger\'s off.']] },
        { key: 'what', tone: 'c', t: '"What did it sound like? What did you feel?"', trust: 1, reply: [[cd, T.id === 'ammo' ? 'Hardly any kick. Like a cap gun.' : T.id === 'grip' ? 'It kind of... went soft, at the back.' : 'Gritty. It\'s been gritty all week.', { learn: 'feel' }]] },
        { key: 'grab', tone: 's', t: 'Reach over and take the pistol from {D}', bad: 1, reply: [['narr', 'The muzzle swings as {D} lets go. The range master is already moving.'], [bs, 'Hands off! Nobody grabs anybody\'s weapon on my line.', { expr: 'angry' }]] }], 'first');
      K.climax({ before: [['narr', K.pick('lb', ['The range master looks at you. "Talk {D.him} through it."', 'You\'re the one standing there. What happens next is yours to say.', 'The line waits on lane four.'])]],
        right: [['narr', K.pick('lr', ['You say the steps in order and {D} does them in order. The problem shows itself.', 'Step by step, out loud. Nobody rushes it.', 'You keep it slow and right. The pistol tells you what\'s wrong.'])]],
        wrong: [['narr', K.pick('lw', ['You have {D} do the wrong thing first. The range master stops it.', 'Fast and wrong. The range master steps in.', 'It goes the way it would go on the street if nobody had trained for it.'])]] });
      K.reveal({ dirty: [['narr', 'The slide comes back gritty. Carbon and old oil in everything.'], [bs, 'When was the last time you cleaned this? Don\'t answer. I can see.']], ammo: [['narr', 'The barrel is blocked. A bullet sitting halfway down it.'], [bs, 'Where\'d these rounds come from?'], [cd, 'My uncle loads his own. He gave me a box.', { expr: 'hurt' }]], grip: [['narr', 'Nothing wrong with the pistol. {D}\'s wrist folds every shot and the slide doesn\'t come back all the way.'], [bs, 'Lock that wrist. The gun needs something to push against.']] });
      K.close(cd, { dirty: { good: ['I\'ll clean it tonight. Every piece.', 'Gross. Okay. Lesson learned.', 'Thanks for not letting me fire it again like that.'], bad: ['It worked fine last week.', 'Okay.'] }, ammo: { good: ['Duty ammo only. Got it. I\'m telling my uncle.', 'If I\'d fired again... yeah. Thank you.', 'I didn\'t know. Now I know.'], bad: ['He\'s been loading his own for years.', 'Fine.'] }, grip: { good: ['Locked. Like this? Like this. Okay.', 'Huh. It was me the whole time.', 'Thanks. That makes sense.'], bad: ['I thought it was the gun.', 'Okay.'] } });
    } });

  // 10. AN OFFICER'S CALL: a report, a transfer, a check before transport, a force review
  add({ id: 'officer', match: /use-of-force|resisting arrest|prisoner transport|pistol handed over|officer hurt|close-range threat|hand(ed)? to her|force review|ammo found in a patrol car/i, topic: /force|reasonabl|776|resist|arrest|unload|clear|transport|secure|hand(ed)? (over|to)|retention|support hand|primary hand|one.?hand|injur/i,
    who: { off: { role: 'Officer on scene', icon: '👮', names: [['Ofc. Reese Mabry', 'f'], ['Ofc. Tom Kessler', 'm'], ['Ofc. Gina Alvarez', 'f'], ['Ofc. Darnell Fox', 'm']] } },
    truths: [{ id: 'fine', what: 'everything was by the book and the officer just wants it written right' }, { id: 'gap', what: 'the officer skipped a step and wants your report to leave it out' }, { id: 'hurt', what: 'the officer is hurt worse than they\'re saying' }],
    run(K) { const { c, T, P } = K, of = P.off;
      K.narr(['You pull in next to {O}\'s unit at ' + c.where + '. {O.He} lifts a hand without looking up.', c.where + '. Another unit\'s lights are already going. {O} is standing by {O.his} open door.', 'You find {O} at ' + c.where + ', writing on the hood of {O.his} car.']);
      K.dsp();
      K.say(of, { any: ['Hey. Thanks for coming. I need a second set of eyes on this before it goes in.', 'Glad it\'s you. I need this written up clean.', 'Okay, you\'re here. Let me tell you what happened before somebody else does.'] }, { topic: 'off' });
      K.choice('{O} wants you on {O.his} side of this.', [
        { key: 'tell', tone: 'c', t: '"Walk me through it from the start. All of it."', good: 1, reply: [[of, T.id === 'gap' ? 'I did everything right. Mostly. There\'s one part we don\'t need to put in.' : T.id === 'hurt' ? 'It\'s fine. I took one on the hand. It\'s fine.' : 'He pulled away, I took him down, cuffs, done. I want the steps in order.', { learn: 'story' }]] },
        { key: 'ok', tone: 'w', t: '"You okay? Before anything else."', trust: 1, reply: [[of, T.id === 'hurt' ? '...My hand\'s not great. Don\'t make a thing of it.' : 'I\'m fine. Just want this right.', { learn: 'story' }]] },
        { key: 'side', tone: 'f', t: '"Whatever you need. I\'ve got your back."', bad: 1, reply: [[of, T.id === 'gap' ? 'Good. Then leave out the part before the cuffs.' : 'I need it accurate, not my back.', { learn: 'story' }]] }], 'first');
      K.climax({ before: [['narr', K.pick('ob', ['What you write is what happened. The question is what happened.', 'Your pen is the record now.', 'The report goes in under your name too.'])]],
        right: [['narr', K.pick('or', ['You write it the way the law reads it, step by step, and {O} signs it.', 'Accurate, in order, nothing added and nothing left out.', 'You get it right on paper. {O} reads it twice and nods.'])]],
        wrong: [['narr', K.pick('ow', ['You get the rule wrong in the report. The sergeant will send it back.', 'You write it the way it felt, not the way the law reads it.', 'The report says the wrong thing in the right words.'])]],
        alt: T.id === 'gap' ? { prompt: '{O} wants a step left out.', opts: [{ key: 'all', t: 'Write everything, including the part {O} wants left out', good: 1, reply: [[of, '...Yeah. Okay. Put it in. I\'d rather it come from us.']] }, { key: 'leave', t: 'Leave it out. It\'s a small thing.', bad: 1, reply: [['narr', 'It\'s small until the video comes out.']] }] }
          : T.id === 'hurt' ? { prompt: '{O} keeps flexing {O.his} hand.', opts: [{ key: 'er', t: '"The report waits. You\'re going to get that hand looked at."', good: 1, reply: [[of, 'It\'s fine. ...Okay. It\'s not fine.']] }, { key: 'wait', t: '"Let\'s finish the report first, then you can go."', bad: 1, reply: [['narr', 'Twenty minutes of paperwork with a hand that keeps getting bigger.']] }] }
          : { prompt: 'Your report.', opts: [{ key: 'order', t: 'Write it step by step, in the order it happened', good: 1, reply: [[of, 'Good. That\'s all I wanted.']] }, { key: 'sum', t: 'Write one line: "Subject resisted, was taken down."', bad: 1, reply: [[of, 'That\'s it? That\'s going to come back.']] }] } });
      K.reveal({ fine: [['@think', 'By the book. It reads that way now too.']], gap: [['@think', 'One step skipped. It stays in the report. It\'s not my call to lose it.']], hurt: [['narr', '{O}\'s hand is swelling around the knuckles. You get {O.him} to the hospital before the paperwork.'], ['@think', 'Fine, {O.he} said. Twice.']] });
      K.close(of, { fine: { good: ['Clean. Thanks. I owe you a coffee.', 'That\'s exactly how it went. Good.', 'Appreciate it. I\'ll sign.'], bad: ['Close enough, I guess.', 'I\'ll fix it myself.'] }, gap: { good: ['You were right. If it came out later, it\'d be both of us.', 'Okay. All of it. Thanks for not letting me.', 'I don\'t like it. You\'re still right.'], bad: ['Thanks. I owe you.', 'Good. Nobody needs to know.'] }, hurt: { good: ['Okay, it\'s broken. You were right to make me go.', 'Thanks for not taking my word for it.', 'Next time I say fine, don\'t listen.'], bad: ['I said I was fine.', 'Great. Now I\'m off a week.'] } });
    } });


  // 11. A HAZARD ON THE ROAD: one person, one problem they made or ignored
  add({ id: 'hazard', match: /hosing oil|oil onto the road|leaning on the curve|backing blind|bald tires|taking the rail yard corner|disabled vehicle|stalled|sliding|blocking (an|the) ambulance|flagged before roll-out|blocking the bank lane|lights out at|tree down|downed power line|flooded intersection/i, topic: /\b(vehicle|road|traffic|hazard)\b/i,
    who: { owner: { role: 'The one responsible', icon: '🔧', names: [['Wade Tillman', 'm'], ['Rhonda Pike', 'f'], ['Luis Carmona', 'm'], ['Jo Ellen Tate', 'f'], ['Frank Osei', 'm']] } },
    truths: [{ id: 'unaware', what: 'they honestly didn\'t see the danger' }, { id: 'corners', what: 'they knew and figured it would be fine for one more day' }, { id: 'boss', what: 'their boss told them to do it this way' }],
    run(K) { const { c, T, P } = K, ow = P.owner;
      K.narr(['You pull up at ' + c.where + ' with your lights on, behind it, so nobody else runs into the problem.', c.where + '. You can see what dispatch meant from half a block away.', 'You park where your lights warn the traffic behind you and walk up to ' + c.where + '.', 'Traffic is already bending around it at ' + c.where + '. You add your lights to the warning.']);
      K.dsp();
      K.say(ow, { calm: ['Officer. I know, I know. I\'m {C}. It\'s mine.', 'Hi. {C}. I was just about to deal with that.', 'Morning. {C}. Is this about... yeah. This is about that.'], nervous: ['Am I in trouble? I\'m {C}. I didn\'t think it was a big deal.', 'Oh no. Okay. {C}. Is somebody hurt?'], angry: ['{C}. Who called you? I\'ve got a job to do.', 'Really? {C}. I\'m trying to work here.'] }, { learn: 'name', topic: 'hazard' });
      K.choice('{C} is waiting to hear how bad this is.', [
        { key: 'safe', tone: 'w', t: '"First let\'s make it safe. Then we\'ll talk about it."', good: 1, reply: [[ow, K.pick('h1', ['Okay. Yeah. What do you need me to do?', 'Fine. Sure. Tell me where to stand.', 'Okay. I can do that.'])]] },
        { key: 'why', tone: 'c', t: '"Tell me how it got like this."', trust: 1, reply: [[ow, T.id === 'boss' ? 'My boss wants it done this way. Faster.' : T.id === 'corners' ? 'It\'s been like that a week. Nothing happened. Until today, I guess.' : 'I honestly didn\'t see it. I was looking at the other end.', { learn: 'why' }]] },
        { key: 'cite', tone: 's', t: '"You know I can write you for this?"', bad: 1, reply: [[ow, 'Write me, then. It doesn\'t fix anything.', { expr: 'angry' }]] }], 'first');
      K.think([T.id === 'corners' ? 'A week. Nothing happened, so it was fine. That\'s how it always goes.' : T.id === 'boss' ? 'Somebody who isn\'t here made this choice.' : 'Didn\'t see it. Maybe true. Everybody else could.']);
      K.climax({ debriefOnly: 1, alt: { prompt: 'The hazard is still sitting there.', opts: [
        { key: 'fix', t: '"Fix it now, while I hold traffic. Then I\'ll write what I saw."', good: 1, reply: [['narr', K.pick('hf', ['You hold the lane. {C} fixes it, slower than {C.he} wanted to, right in front of you.', 'Ten minutes with your lights going while {C} makes it right.', '{C} gets it done while you keep the cars back.'])]] },
        { key: 'go', t: '"Just get it done before I come back by."', bad: 1, reply: [['narr', 'You drive off. Twenty minutes later it\'s exactly the way it was.']] }] } });
      K.reveal({ unaware: [['@think', 'Didn\'t see it. Now {C.he} has.']], corners: [[ow, 'Okay. Okay. I knew. I was going to get to it.', { expr: 'worried' }]], boss: [[ow, 'I\'ll tell my boss a cop made me. Maybe he\'ll listen to that.', { expr: 'calm' }]] });
      K.close(ow, { unaware: { good: ['I didn\'t see it till you pointed. Thanks for not making a show of it.', 'Okay. It\'s fixed. I\'ll look at the whole thing next time.', 'Good. Nobody got hurt. That\'s the main thing.'], bad: ['So am I getting a ticket or not?', 'Fine. Done.'] }, corners: { good: ['A week I let that go. Not again.', 'You\'re right. I knew. It\'s done now.', 'Okay. Lesson learned. Cheap one.'], bad: ['It was fine for a week.', 'Whatever. It\'s fixed.'] }, boss: { good: ['I\'m writing down your name. When he yells, I\'ll show him.', 'Thanks. Really. I didn\'t want to do it his way either.', 'Okay. I\'ll put it in writing to him.'], bad: ['He\'s going to dock me for this.', 'Great. Now I\'m late.'] } });
    } });

  // 12. A WELFARE CHECK: an older resident, the cold, a smell of smoke
  add({ id: 'welfare', match: /welfare check|well-being|space heater|without power|needs oxygen|hasn.t answered|cold-night|smoke from|older resident/i, topic: /\b(welfare|medical|EMS|cold)\b/i,
    who: { res: { role: 'Resident', icon: '👵', names: [['Mrs. Harriet Lyle', 'f'], ['Mr. Elmore Banks', 'm'], ['Mrs. Ines Duarte', 'f'], ['Mr. Walt Hennig', 'm']] }, kin: { role: 'Daughter, on the phone', icon: '📱', names: [['Carol', 'f'], ['Denise', 'f'], ['Marisa', 'f']] } },
    truths: [{ id: 'fall', what: 'the resident fell yesterday and is too proud to say' }, { id: 'heater', what: 'the heat is off and the space heater is too close to the curtains' }, { id: 'fine', what: 'the resident is fine, just turned the phone off after a fight with the family' }],
    run(K) { const { c, T, P } = K, rs = P.res, kn = P.kin;
      K.narr(['A small house at ' + c.where + '. Newspapers on the step, two days of them.', 'You knock at ' + c.where + '. A television is on inside, loud.', c.where + '. The porch light is on in the middle of the day.']);
      K.dsp();
      K.say(rs, { any: ['Who is it? I don\'t need anything.', 'Yes? I\'m not buying anything.', 'If this is about the noise, it\'s my television and I\'m old.'] }, { topic: 'door' });
      K.choice('A voice through the door.', [
        { key: 'who', tone: 'w', t: '"Police. Your family\'s worried about you. Can I see you\'re okay?"', good: 1, reply: [[rs, 'My family. Of course. Hold on.'], ['narr', 'Locks, three of them. {C} opens the door with one hand on the frame.', { learn: 'seen' }]] },
        { key: 'name', tone: 'c', t: '"Police. Is everything all right in there?"', trust: 1, reply: [[rs, 'Everything\'s fine. Who sent you?'], ['narr', 'The door opens on a chain. {C} looks you up and down.', { learn: 'seen' }]] },
        { key: 'push', tone: 's', t: '"Open the door, please. Now."', bad: 1, reply: [[rs, 'I don\'t have to open anything.', { expr: 'angry' }], ['narr', 'It takes five minutes of talking before the door opens.', { learn: 'seen' }]] }], 'door');
      K.narr([T.id === 'fall' ? '{C} is standing funny, all the weight on one side, and there\'s a bruise going purple on {C.his} wrist.' : T.id === 'heater' ? 'It\'s cold in the house. A space heater glows a foot from the curtains.' : 'The house is warm and neat. The phone is face down on the kitchen table, turned off.'], { needs: 'seen' });
      K.say(rs, { any: [T.id === 'fall' ? 'I\'m fine. I bumped it.' : T.id === 'heater' ? 'The heat\'s been out since Sunday. The heater does the job.' : 'I\'m fine. I just didn\'t feel like talking to anybody.'] }, { topic: 'door' });
      K.climax({ debriefOnly: 1, alt: { prompt: T.id === 'fall' ? 'The bruise, and how {C} is standing.' : T.id === 'heater' ? 'The heater, and the curtains.' : 'The phone, face down.', opts: T.id === 'fine'
        ? [{ key: 'call', t: '"Would you call your daughter with me here? Just so she knows."', good: 1, reply: [[kn, '(on speaker) {C.mom}? Oh thank God. I\'m sorry about Sunday.', { expr: 'hurt' }]] }, { key: 'leave', t: '"Okay. I\'ll tell them you\'re fine."', bad: 1, reply: [['narr', 'You leave. The phone stays face down.']] }]
        : [{ key: 'ems', t: T.id === 'fall' ? '"I\'m going to have the paramedics take a look. Humor me."' : '"Let\'s move that heater and get the power company out."', good: 1, reply: [[rs, T.id === 'fall' ? 'You\'re as bad as my daughter. ...Fine.' : 'It was fine where it was. ...Okay. Move it.']] }, { key: 'take', t: '"Okay. You know your house. I\'ll let you be."', bad: 1, reply: [['narr', 'You go. ' + (T.id === 'fall' ? 'The wrist turns out to be broken. Nobody finds out for two more days.' : 'The curtains are a foot from that heater all night.')]] }] } });
      K.reveal({ fall: [['narr', 'The paramedic presses the wrist. "That\'s broken. When did you fall?" A long pause. "Yesterday."'], ['@think', 'Bumped it. Sure.']], heater: [['@think', 'One night with that heater by the curtains. That\'s how these calls end.']], fine: [['@think', 'Not every welfare check is about health. Some of them are about Sunday.']] });
      K.close(T.id === 'fine' ? kn : rs, { fall: { good: ['All right. You were right. Don\'t tell my daughter I said that.', 'Thank you, young officer. I hate hospitals. Thank you anyway.', 'I\'ll let her drive me. This once.'], bad: ['I told you I was fine.', 'Close the door on your way out.'] }, heater: { good: ['Power company tomorrow morning. Thank you for moving it.', 'I wouldn\'t have thought of the curtains. Fifty years in this house.', 'You\'re a good kid. Go on.'], bad: ['I\'ve been fine all week.', 'I\'m cold. Goodbye.'] }, fine: { good: ['Thank you. I\'ll come by Sunday. I\'ll bring the kids.', 'I\'m sorry we called you out for a fight. Thank you for doing it like that.', 'Okay. We\'re talking. Thank you.'], bad: ['So she\'s fine, she just won\'t talk to me.', 'Okay. Thanks, I guess.'] } });
    } });

  // 13. ACTIVE THREAT: first unit there, shots inside
  add({ id: 'active', match: /active shooter|close-range threat|multiple shots inside/i, topic: /active (threat|shooter)|single (officer|responder)|alone|move toward|stop the (killing|threat)|wounded|cover|concealment|threat/i,
    who: { caller: { role: 'Bailiff', icon: '⚖️', names: [['Bailiff Moore', 'm'], ['Bailiff Reyes', 'f'], ['Bailiff Odum', 'm']] } },
    truths: [{ id: 'inside', what: 'a man is still inside a courtroom on the second floor with a pistol' }, { id: 'fled', what: 'the shooter ran out the loading dock before you arrived' }, { id: 'ad', what: 'a deputy\'s pistol went off in the holding room by accident; nobody else is armed' }],
    run(K) { const { c, T, P } = K, cl = P.caller;
      K.narr(['You are the first car at ' + c.where + '. People are running down the steps, away from the doors.', 'The steps at ' + c.where + ' are full of people coming out fast. Nobody is going in.', 'You stop at the curb at ' + c.where + '. A woman with a briefcase points at the doors and keeps running.']);
      K.dsp();
      K.say(cl, { any: ['Second floor! Courtroom B! I heard three, then two more.', 'Upstairs. Courtroom B. I don\'t know how many. I got people out the side.', 'It came from the second floor. I\'m {C}. I got the jury out. I don\'t know about the rest.'] }, { learn: 'name', topic: 'active' });
      K.choice('{C} is holding the door with one hand. Your backup is three minutes out.', [
        { key: 'what', tone: 'c', t: '"One person? What does he look like? What does he have?"', good: 1, reply: [[cl, T.id === 'ad' ? 'I didn\'t see anybody. Just the sound. From the holding room side, maybe.' : 'One man. Gray jacket. A pistol. That\'s all I saw.', { learn: 'desc' }]] },
        { key: 'wait', tone: 's', t: '"Hold the door. I\'m waiting for backup."', bad: 1, reply: [[cl, 'Waiting? There are people up there!', { expr: 'angry' }]] },
        { key: 'go', tone: 'w', t: '"Get everyone you can outside. I\'m going up."', trust: 1, reply: [[cl, 'Go. Stairs on the left are closer.', { learn: 'desc' }]] }], 'first');
      K.climax({ before: [['narr', K.pick('ab', ['The stairwell. The second floor hallway is long and quiet now.', 'You take the stairs on the left. Your radio is the only sound.', 'Second floor. A door at the end of the hall is half open.'])]],
        right: [['narr', K.pick('ar', ['You move toward it, fast, from cover to cover, calling your position as you go.', 'You don\'t wait for a team. You go toward the threat, using the doorframes, talking on the radio.', 'Toward the sound, wall to wall, your partner\'s voice coming up the stairs behind you.'])]],
        wrong: [['narr', K.pick('aw', ['You stop on the landing to wait. The hallway stays quiet, and that is worse.', 'You hold at the stairs. Every second you hold, nothing gets better up there.', 'You set up and wait. The book says that\'s the wrong thing for this one.'])]],
        alt: { prompt: 'The hallway. Backup is two minutes out.', opts: [{ key: 'move', t: 'Go toward the sound now, cover to cover, calling it out', good: 1, reply: [['narr', 'Doorframe, door, doorframe. You talk on the radio the whole way.']] }, { key: 'hold', t: 'Hold at the stairs until the team arrives', bad: 1, reply: [['narr', 'Two minutes is a long time in a courthouse.']] }] } });
      K.reveal({ inside: [['narr', 'Courtroom B. He\'s behind the clerk\'s desk with the pistol on the floor beside him and his hands on his head. He looks at you and just says, "Okay."'], ['@think', 'He put it down when he heard somebody coming. Not everyone does.']],
        fled: [['narr', 'Courtroom B is empty. A door to the back stairwell bangs in the draft. Two casings on the carpet.'], ['narr', 'You put the description out: one man, gray jacket, a pistol, last seen heading for the loading dock.']],
        ad: [['narr', 'The holding room. A deputy is sitting on the floor, gray in the face, his pistol on the table, a hole in the drywall.'], ['@think', 'Nobody hurt. Everybody running. One finger inside a trigger guard.']] });
      K.close(cl, { inside: { good: ['You went up. Nobody else did. I won\'t forget that.', 'The jury is all out. Every one of them. Thank you.', 'I\'ve been a bailiff nineteen years. That was the longest minute.'], bad: ['We waited. I keep thinking about that.', 'Everybody\'s okay. I don\'t know how.'] },
        fled: { good: ['You got the description out fast. They\'ll have him.', 'Nobody hurt. I keep saying that to myself.', 'Thank you for going up. Even if he was gone.'], bad: ['He\'s out there now.', 'I just want to go home.'] },
        ad: { good: ['An accident. In a courthouse. He\'s going to have to live with that.', 'I\'m glad it was you that went in. You didn\'t panic.', 'Nobody hurt. Okay. Okay.'], bad: ['All that, for one finger.', 'I need to sit down.'] } });
    } });

  // 14+. the everyday patrol calls (patrolfam.js, run by patrolcalls.js) are added when they load, after boot (addScenes)

  // ---------------------------------------------------------------- the kit a scene writes with
  function kit(sc, c, T, P, st, qs, cid) {
    const lines = [], pt = H.partner(), first = (p) => p.first, fill = (t) => String(t == null ? '' : t)
      .replace(/\{([A-Z])\.(he|him|his|He|His|Him|mom)\}/g, (_, k, w) => { const p = P[ROLE[k]]; return p ? PR[p.sex][w] : w; })
      .replace(/\{C\}/g, () => P[ROLE.C] ? P[ROLE.C].name : 'the caller').replace(/\{O\}/g, () => P[ROLE.O] ? P[ROLE.O].first : 'them')
      .replace(/\{S\}/g, () => P[ROLE.S] ? P[ROLE.S].first : 'him').replace(/\{K\}/g, () => P[ROLE.K] ? P[ROLE.K].first : 'the driver').replace(/\{D\}/g, () => P[ROLE.D] ? P[ROLE.D].name : 'the cadet').replace(/\{cs\}/g, S.cs || 'Cadet');
    // which role a letter names in a line: C the first person you meet, O the other one, S the subject, K the kid, D the cadet on the line
    const roles = Object.keys(sc.who), ROLE = { C: roles[0], O: roles[1] || roles[0], S: sc.who.subj ? 'subj' : roles[1], K: sc.who.kid ? 'kid' : roles[0], D: sc.who.cadet ? 'cadet' : roles[0] };
    if (sc.id === 'range' || sc.id === 'line') { ROLE.C = 'boss'; ROLE.O = 'boss'; } if (sc.id === 'officer') { ROLE.C = 'off'; ROLE.O = 'off'; }
    const meta = (o) => { const m = {}; if (o.expr) m.expr = o.expr; const k = {}; ['needs', 'learn', 'is', 'topic', 'bridge', 'reply'].forEach((x) => { if (o[x] != null) k[x] = o[x]; }); if (Object.keys(k).length) m.ks = k; return m; };
    const L = (who, t, o) => { const ln = [who && who.id ? who.id : who, fill(t)]; const m = meta(o || {}); if (Object.keys(m).length) ln.push(m); return ln; };
    const pick = (k, pool) => TS.pick(sc.id + ':' + k, pool.map(fill), st) || fill(pool[0]);
    const mood = (m) => fill(m[st.mood] || m.any || m.calm || Object.values(m)[0]);
    const fixL = (l) => { const who = l[0] && l[0].id ? l[0].id : l[0], t = fill(l[1]); const m = l[2] ? Object.assign({}, l[2]) : null; if (m && (m.needs || m.learn || m.topic || m.is || m.bridge)) { const k = {}; ['needs', 'learn', 'is', 'topic', 'bridge'].forEach((x) => { if (m[x] != null) { k[x] = m[x]; delete m[x]; } }); m.ks = k; } return m && Object.keys(m).length ? [who, t, m] : [who, t]; };
    // the cadet says the words on the button, in the tone they picked: a spoken choice is heard as yours before anyone answers
    const youSay = (t, reply) => { const m = /"([^"]{4,})"/.exec(t || ''); return m && !(reply[0] && reply[0][0] === '@you') ? [['@you', m[1]]].concat(reply) : reply; };
    const K = {
      ladder: LADDERS[c.title] || null, ladderLines: (who) => { ladderLines(c, who).forEach((l) => lines.push(l)); }, /* the truth in steps (ladders.js): face value, ask, press */
      c, T, P, st, lines, pick, mood, knows: (k) => TS.knows(k) || st.known.has(k),
      narr: (pool, o) => { const l = L('narr', pick('narr' + lines.length, pool), o); if (l[1].trim()) lines.push(l); }, /* an empty pick never becomes a line */
      dsp: () => { const d = H.dispatcher(), w = H.wit && H.wit(); lines.push(L(d.id, '(over the radio) ' + pick('dsp', ['Copy, {cs}. ', 'Copy. ', '{cs}, copy. ', 'Copy, on scene. ']) + (w ? w.dsp(c) : c.text))); }, /* with the description, on a call that will have a statement (witness.js) */
      stmt: (who, o) => { const w = H.wit && H.wit(); if (!w) return; const sl = w.statement(c, who.id || who, o.v, o), nb = MB.neighbor && MB.neighbor(c, sl[1]); if (nb) nb.forEach((l) => lines.push(l)); lines.push(sl); }, /* a regular who saw it too (mechanics item 112) */ ded: () => { const w = H.wit && H.wit(), d = w && w.deduction(c, T.ded); if (d) lines.push(...d); },
      read: (who) => { if (c.wplan === 'stmt' && T.seen) K.stmt(who, { v: { nervous: 'shaken', angry: 'annoyed' }[st.mood] || 'chatty' }); else if (c.wplan === 'ded') K.ded(); },
      minis: () => { const m = H.minis ? H.minis(c) : null; if (m && m.length) lines.push(...m); },
      say: (who, m, o) => { const pool = m[st.mood] || m.any || m.calm || Object.values(m)[0], l = L(who, pick('say' + lines.length, pool), o); if (l[1].trim()) lines.push(l); },
      think: (pool) => lines.push(['@think', pick('think' + lines.length, pool)]),
      extra: (k, card) => H.sayAs('cp_' + k, card),
      choice: (prompt, opts, tag) => { const ch = opts.map((o) => { const r = Object.assign({}, o, { t: fill(o.t), ks: o.key, reply: youSay(fill(o.t), o.reply || []).map((l, i) => { const x = fixL(l); if (i === 0) { x[2] = Object.assign({}, x[2] || {}); x[2].ks = Object.assign({}, x[2].ks || {}, { reply: o.key }); } return x; }) }); delete r.key; delete r.tone; delete r.learn; if (o.learn) r.learn = o.learn; if (o.bad) { r.trust = -1; r.good = 0; } else if (o.good) r.trust = Math.max(1, r.trust || 0); return r; });
        const tk = !st.choices.length && tellRow(sc.id + ':' + T.id), tid = 'tell:' + sc.id + ':' + T.id, lr = opts.map((o) => ((o.reply || []).find((l) => l[2] && l[2].learn) || [])[2]).map((m) => m && m.learn), lrn = lr.length && lr.every((x) => x && x === lr[0]) ? lr[0] : null; /* the tell's reply learns what every other reply would (the welfare door: seen) */ if (tk && K.knows(tid) && P[ROLE.C]) { lines.push(['@think', fill('I saw it on the way in: ' + tk[0] + '.'), { ks: { needs: tid } }]); ch.push({ t: fill(tk[2]), good: 1, trust: 1, learn: 'tell', fx: () => { if (H.stat) H.stat('tellUsed'); }, reply: [['@you', fill(tk[2]).replace(/^"|"$/g, '')], [P[ROLE.C].id, fill(tk[3]), { ks: Object.assign({ needs: tid, reply: 'tell' }, lrn ? { learn: lrn } : {}) }]] }); st.usedTell = tid; } /* you looked before you spoke: the first choice can use it (lookclose.js) */
        if (MB.apx) MB.apx.scene(opts.concat(ch.slice(opts.length)), ch, c); /* each option wears its way (approach.js) */
        lines.push(['choice', ch.sort(() => Math.random() - .5), fill(prompt)]); st.choices.push(tag); },
      // the climax: the choice that moves the scene needs the fact, if one fits; otherwise a choice in the scene
      climax: (o) => { const mid = qs.mid.shift(); if (mid && !o.debriefOnly) { (o.before || []).forEach((l) => lines.push(fixL(l))); lines.push(['q', mid, pt ? pt.id : 'castillo']); const R = (o.right || []).map(fixL), W = (o.wrong || []).map(fixL); lines.push(['fx', (res) => { const q = (res.qs || [])[(res.qs || []).length - 1]; const ok = !!(q && q.ok); st.climaxOk = ok; return ok ? R : W; }]); return; }
        if (o.alt) { (o.before || []).forEach((l) => lines.push(fixL(l))); const a = o.alt; K.choice(a.prompt, a.opts.map((x) => Object.assign({}, x, { fx: () => { st.climaxOk = !x.bad; } })), 'climax'); }
        else if (o.before) o.before.forEach((l) => lines.push(fixL(l))); },
      reveal: (byTruth) => { if (K.ladder) lines.push(['fx', () => { const t = ladderSum(c); return t ? [['narr', t]] : []; }]); const R = byTruth[T.id] || []; (typeof R === 'function' ? [['fx', () => R().map(fixL)]] : R.map(fixL)).forEach((l) => lines.push(l)); },
      // the closing statement: the person's own words, by how it went; the debrief's facts come after, in the car
      close: (who, byTruth) => { const E = byTruth[T.id] || { good: ['Okay. Thank you.'], bad: ['Okay.'] };
        lines.push(['fx', (res) => { const good = outcome(res, st); const lastK = ((res && res.choices) || []).map((o) => o.ks).filter(Boolean).pop(), byK = E.by && lastK && E.by[lastK]; const t = byK ? pick('closek' + lastK, byK) : pick('close' + (good ? 'g' : 'b'), good ? E.good : E.bad); /* a close can follow the choice that ended it (the kid sent home alone has no mom coming) */ c.ended = { good, line: t, read: good, after: good ? 'right' : 'wrong' }; if (MB.sceneNotes) MB.sceneNotes(c, T.what, good); /* Park writes it up (mechanics item 251) */ if (S) { S.lastScene = { what: T.what, good, where: c.where }; if (H.noticed) H.noticed(c, T.tell ? fill(T.tell[0]) : 'it turned out to be ' + fill(T.what) + '.'); /* the observer's case-file note is what this scene showed (builds.js) */ (S.doneCalls = (S.doneCalls || []).slice(-11)).push({ sc: sc.id, t: T.id, good, where: c.where, x: c.x, y: c.y, at: Date.now() }); } /* the radio follows up on it later (radiolife.js) */ /* the partner's word in the car is about this (cartalk.js) */ return [[who.id || who, t, { expr: good ? 'proud' : 'calm', ks: { topic: 'close', bridge: 1 } }]]; }]);
        if (qs.after.length) { lines.push(['narr', pick('debrief', ['Back in the car, you go over it while it\'s fresh.', 'In the car afterwards, with the engine running, you go back over the book.', 'Back at the car. Before the next call, a few things from class.']), { ks: { topic: 'debrief', bridge: 1 } }]); qs.after.forEach((q) => { if (q.lead) lines.push([pt ? pt.id : 'castillo', q.lead]); lines.push(['q', q, pt ? pt.id : 'castillo']); }); }
      }
    };
    void first; void cid; return K;
  }
  // how it went: the climax, the choices you made, the questions in the scene
  function outcome(res, st) { const ch = res.choices || [], bad = ch.filter((o) => o.bad || o.trust < 0).length, good = ch.filter((o) => o.good || o.trust > 0).length; return st.climaxOk !== false && bad === 0 ? true : st.climaxOk === true && good > bad; }

  // the person with you reacts to what the question was about, in their own voice (not a generic "good")
  const TOPIC = [['light', /flashlight|\blight\b|dark|silhouette|glare|illuminat/i], ['cover', /\bcover\b|concealment|bullet|engine block|backstop/i], ['store', /stor(e|age)|minor|child|790\.174|lock(box|ed)?\b/i],
    ['force', /776|force|deadly|resist|flee|arrest/i], ['jam', /malfunction|squib|jam|stoppage|tap|rack|obstruct/i], ['shoot', /sight|trigger|grip|stance|breath|recoil|press/i], ['clean', /clean|lubric|solvent|corros|moisture/i], ['safe', /loaded|unload|muzzle|finger|treat every|safe/i]];
  const REACT = {
    walsh: { light: [['Light, look, move. Took me ten years to stop standing in my own beam.', 'Yep. Flashlight discipline. Write it on your hand.'], ['Your light tells them where you are. Every time. Remember that one.', 'Nope. Think about who sees the light first.']],
      cover: [['Engine block. Brick. Not the hedge. Good.', 'That\'s it. Hiding isn\'t the same as stopping a round.'], ['A car door won\'t save you. Try again next time.', 'Hidden isn\'t safe. That\'s the whole rule.']],
      store: [['Locked up where the kids can\'t get it. That\'s the law and it\'s common sense.', 'Right. Storage is half the calls we get on guns.'], ['Close. The law cares where the kids can reach.', 'Not quite. Think nightstand, nine-year-old.']],
      force: [['That\'s the statute. Don\'t let anybody at a bar tell you different.', 'Yep. Reasonable, and you can say why.'], ['That one gets people sued. Read it again tonight.', 'Nope. The law is narrower than the movies.']],
      jam: [['Tap, rack, assess. Muscle memory.', 'Right. Don\'t fight the gun, fix it.'], ['A squib\'s a stop-everything. Look it up.', 'Not that. You\'d have a bullet in the barrel.']],
      shoot: [['Smooth press. You\'ll shoot better than me in a month.', 'Yep. Sights and trigger. That\'s all it ever is.'], ['Fundamentals. Everybody forgets them under stress.', 'Close. The range will fix that.']],
      clean: [['Clean gun, working gun. My first sergeant said that every day.', 'That\'s it. Wet gun gets cleaned that night.'], ['Water and steel. You know how that ends.', 'Nope. Clean it, oil it, check it.']],
      safe: [['Treat it loaded. Always. Good.', 'Muzzle and finger. Every time.'], ['That\'s how somebody gets hurt. Not you. Not on my watch.', 'No. Assume it\'s loaded until you see it isn\'t.']] },
    park: { light: [['Yes. Light, then move. I practiced it in my garage. My neighbor thinks I\'m weird.', 'Right, right. Short bursts. I wrote that down.'], ['Oh, I almost said that too. It gives away where you are.', 'No, wait. The light shows them you. Yeah.']],
      cover: [['Cover stops it, concealment just hides you. I made flashcards.', 'Yes. Engine block. I\'m drawing a little diagram.'], ['I mix those up too. Cover stops bullets. Concealment doesn\'t.', 'Hm. No. That one just hides you.']],
      store: [['Right. Locked where a kid can\'t reach it. That\'s 790.174. I think. Yes.', 'Yes. Storage. Okay. Good.'], ['Oh. It\'s about where a minor could get to it. I had to look it up too.', 'No, I think it\'s about kids. Let me check. Yeah.']],
      force: [['That\'s the statute. I have it highlighted. In two colors.', 'Yes. Okay. You\'re good at the law ones.'], ['Oof. That one. I\'ll send you my notes.', 'No, I think it\'s narrower than that. Is it? It is.']],
      jam: [['Tap, rack. Yes. I say it in the shower.', 'Right. Fix it, don\'t fight it.'], ['A squib is the scary one. Stop everything.', 'No, I think that\'s the other malfunction. Yeah.']],
      shoot: [['Sights, press. You make it sound easy.', 'Yes. Okay. I need to work on that one myself.'], ['Recoil anticipation. I do that. Everyone does.', 'Close. It\'s the press, I think. Smooth.']],
      clean: [['Clean it after rain. Yes. I set a reminder.', 'Right. Oil, then check it works.'], ['Water gets in everything. Clean it that night.', 'No, wait, you clean it first. Then oil.']],
      safe: [['Muzzle, finger. Okay. That one I never miss.', 'Yes. Treat it loaded. Always.'], ['Oh no. Okay. Treat it like it\'s loaded. Every time.', 'No. Check it. Then check it again.']] },
    castillo: { light: [['Good. Light, look, move.', 'Correct. Never stand in your own light.'], ['Your light shows them where you are. Again.', 'No. Think about who sees it first.']],
      cover: [['Good. Cover stops rounds. Concealment doesn\'t.', 'Correct. Pick what stops a round.'], ['Concealment hides you. That\'s all it does.', 'No. What would that actually stop?']],
      store: [['Correct. Where a minor can reach it is the question.', 'Good. That\'s the statute.'], ['The law is about the child\'s reach. Read it tonight.', 'No. Where could a minor get to it?']],
      force: [['Correct. Say it the same way in a report.', 'Good. Reasonable, and articulable.'], ['No. That answer ends careers. Read it again.', 'Wrong statute. Look it up before your next shift.']],
      jam: [['Good. Fix it, don\'t fight it.', 'Correct. Tap, rack, assess.'], ['A squib stops the line. Every time.', 'No. That would put a second round behind the first.']],
      shoot: [['Good. Sights and trigger.', 'Correct. Smooth.'], ['Fundamentals. Under stress you\'ll have only those.', 'No. Back to basics.']],
      clean: [['Good. Clean it the night it gets wet.', 'Correct.'], ['Moisture is corrosion. Clean it tonight.', 'No. Clean, lubricate, function check.']],
      safe: [['Good. Treat it as loaded.', 'Correct. Muzzle and finger.'], ['That is how people get hurt.', 'No. Assume it is loaded until you see that it isn\'t.']] } };
  function reactTo(pk, text, ok) { const tp = (TOPIC.find(([, re]) => re.test(text)) || ['safe'])[0], R = (REACT[pk] || REACT.castillo)[tp]; const t = TS.pick('react:' + pk + tp + (ok ? 'y' : 'n'), ok ? R[0] : R[1]); return t && !TS.said(t) ? t : rnd(ok ? ['Right.', 'Yep.', 'That\'s it.'] : ['No.', 'Not that one.', 'Close. No.']); } /* a third question on the same topic: a short word, not the same line again */
  // ---------------------------------------------------------------- build a call
  // the call's situation and people, rolled once at dispatch so the street (incident.js), the radio and the scene agree:
  // c.cpPre = { scene, truth, names: { role: [name, sex] }, roles: { role: role } }; incident.js may add mood and arrive
  function pre(c) { if (c.cpPre !== undefined) return c.cpPre; const sc = sceneFor(c); if (!sc || (LADDERS[c.title] && !sc.ladderOK)) return (c.cpPre = null);
    const ct = sc.callTruths && sc.callTruths[c.title], M = S ? ((S.cpMem = S.cpMem || {})[sc.id] = S.cpMem[sc.id] || { t: [] }) : { t: [] }, fresh = (a, f) => { const b = a.filter((x) => M[f].indexOf(f === 't' ? x.id : x[0]) < 0); return b.length ? b : a; }, T = (LADDERS[c.title] && sc.truths.find((x) => x.id === 'range')) || rnd(fresh(ct ? sc.truths.filter((x) => ct.indexOf(x.id) >= 0) : sc.truths, 't')), names = {}, roles = {}, icons = {}, used = new Set(); /* a call's words can rule truths out (a bank call is never a scam at home); a scene played before turns out another way, with other people (satisfaction 5: S.cpMem) */
    incPlan(c, sc, T);
    for (const k of Object.keys(sc.who)) { const w = whoOf(sc, T, k), pool = w.names.filter((n) => !used.has(n[0])), pl = pool.length ? pool : w.names, hr = ((M.r = M.r || {})[k] = M.r[k] || []), rest = hr.slice(-(pl.length - 1)), cand = pl.filter((x) => rest.indexOf(x[0]) < 0), n = rnd(cand.length ? cand : pl); used.add(n[0]); hr.push(n[0]); if (hr.length > 10) hr.splice(0, hr.length - 10); /* per role, least recent: every name in the pool plays before one comes back */ names[k] = n; roles[k] = w.role; icons[k] = w.icon; }
    M.t = M.t.filter((x) => x !== T.id).concat(T.id).slice(-Math.max(1, sc.truths.length - 1));
    return (c.cpPre = { scene: sc.id, truth: T.id, names, roles, icons }); }
  // a truth can pin who someone is (the nurse asleep in her car is a woman; the widow at the fence is the caller)
  function whoOf(sc, T, k) { return T && T.who && T.who[k] ? Object.assign({}, sc.who[k], T.who[k]) : sc.who[k]; }
  // a call where someone saw somebody do something: the witness sheet's kind, the suspect the truth says it was, and
  // whether this call gets a statement or a deduction, decided before dispatch reads the call out (witness.js)
  function incPlan(c, sc, T) { if (!T || c.wplan !== undefined) return; if ((!sc.inc || !T.seen) && T.ded) { c.wplan = Math.random() < .6 ? 'ded' : null; return; } /* a scene's own small read (T.ded), where nobody saw anybody go */ if (!sc.inc || !T.seen) return; const w = H.wit && H.wit(); if (!w) return; c.wkind = sc.inc; if (T.wear) c.wwear = T.wear; if (T.sus) c.wsex = T.sus; if (T.veh) c.wveh = T.veh; if (T.act) c.wact = T.act; if (T.when) c.wtime = T.when; /* one act from the truth through dispatch, the statement and the scene */
    c.wlie = !!T.stmtLie && (T.seen === 'lie' || Math.random() < .6); c.wplan = c.wlie || Math.random() < .65 || (!T.ded && sc.fam !== 1 && sc.inc) ? 'stmt' : 'ded'; }
  function sceneFor(c) { const t = (c.title || '') + ' ' + (c.text || ''); return SCENES.find((s) => s.match.test(c.title || '')) || SCENES.find((s) => s.match.test(t)) || null; }
  const AVOID = /\b(range|lane|qualif\w*|recoil|sights?|practice|drill|instructor|cadet|recruit|holster(ing)?|course of fire|armorer)\b/i; // academy-range facts never land mid-scene on a street call
  const fitText = (q) => [q.stem, q.fact, q.ex].filter(Boolean).join(' ');
  function build(c, cid, aCh, facts) {
    const sc = sceneFor(c); if (!sc || (LADDERS[c.title] && !sc.ladderOK)) return null; /* a call with its own truth ladder plays it, unless the scene carries the ladder itself */
    const pr = pre(c), T = (pr && sc.truths.find((x) => x.id === pr.truth)) || (LADDERS[c.title] && sc.truths.find((x) => x.id === 'range')) || rnd(sc.truths), P = {}, used = new Set(); /* the ladder's own truth decides the situation when there is one; a call staged on the map (incident.js) already rolled it */
    incPlan(c, sc, T);
    for (const k of Object.keys(sc.who)) { const w = whoOf(sc, T, k), pool = w.names.filter((n) => !used.has(n[0])), n = (pr && pr.names[k]) || rnd(pool.length ? pool : w.names); used.add(n[0]); const first = /^(Mrs?\.|Ms\.|Mr\.|Ofc\.|Cadet|Range Master|Armorer)\s/.test(n[0]) ? n[0] : n[0].split(' ')[0];
      P[k] = { name: n[0], first, sex: n[1], role: w.role }; P[k].id = H.sayAs('cp_' + k, { name: n[0], icon: w.icon, role: w.role + ' · ' + c.where }); }
    const mood = pr && pr.mood ? pr.mood : c.prio === 1 ? 'nervous' : rnd(['calm', 'calm', 'nervous', 'angry']); /* the world's mood when you pulled up (incident.js), if it was staged */
    const st = { kind: 'call', scene: sc.id, place: c.where, truth: [T.id, 'scene:' + sc.id], cast: P, mood, known: new Set(['dispatch']), choices: [], climaxOk: null };
    TS.begin(Object.assign(st, { state: st }));
    // the call's facts, picked the usual way; the ones that fit the scene are asked where it needs them, the rest in the car
    const all = facts || [], mid = [], after = [];
    all.forEach((q) => { if (!q) return; if (!q.act && mid.length < 1 && (T.topic || sc.topic).test(fitText(q)) && !(sc.avoid || AVOID).test(fitText(q)) && sc.id !== 'road' && sc.id !== 'driver') mid.push(q); else after.push(q); });
    // a truth with a gun in it asks its fact at the moment it happens; if the lesson's picks have none that fits, the
    // chapter does (a found pistol asks about handling a pistol, whatever lesson the shift is on)
    if (T.gun && !mid.length && H.fitFact) { const q = H.fitFact(c, (x) => x && !x.act && (T.topic || sc.topic).test(fitText(x)) && !(sc.avoid || AVOID).test(fitText(x)) && !after.some((y) => y.fid === x.fid)); if (q) { mid.push(q); if (after.length >= 3) after.pop(); } }
    // nothing fits the scene: go over different things from the lesson in the car, not three questions on one statute
    if (!mid.length && after.length > 1 && H.more) { const key = (q) => ((fitText(q).match(/\bs\. ?\d+\.\d+/) || [])[0] || fitText(q).split(' ').slice(0, 3).join(' ')).toLowerCase(), pool = after.concat((H.more(c) || []).filter((q) => q && !after.some((x) => x.fid === q.fid))), out = [after[0]], seen = new Set([key(after[0])]);
      for (const q of pool.slice(1)) { if (out.length >= after.length) break; const k = key(q); if (!seen.has(k)) { seen.add(k); out.push(q); } } for (const q of pool) { if (out.length >= after.length) break; if (out.indexOf(q) < 0) out.push(q); } after.length = 0; after.push(...out); }
    const pk = (H.partner() || {}).k || 'castillo', quiet = (q) => Object.assign({}, q, { quiet: 1, react: (ok, sp) => [[sp, reactTo(pk, fitText(q), ok), { quiz: ok ? 'ok' : 'no', re: 'event:answer' }]] }); /* no subject inner voice on a scene's question: it rarely fits the moment (it said 'recoil' after a flashlight question) */
    const qs = { mid: mid.map(quiet), after: (H.actify ? H.actify(after) : after).map(quiet) };
    // one word-for-word drill joins the car debrief while there's room under three (game.js drillQ): never a pop-up of its own
    if (H.drill && qs.mid.length + qs.after.length < 3) { const d = H.drill(c); if (d) qs.after.push(quiet(d)); }
    const K = kit(sc, c, T, P, st, qs, cid); c.cid = P[Object.keys(P)[0]].id;
    const apOK = /^(prowler|shots|gunpublic|barricade|unsecured)$/.test(sc.id); if (aCh && apOK) K.lines.push(aCh); c.cpApproach = !!(aCh && apOK); /* how you drive in, only where the approach table's choices fit the scene (a crash has no car to hang back and watch) */ /* how you drive in: its choice feeds the approach bonus and the consequences (game.js) */
    // an address that remembers (the consequence line), if there is one; otherwise maybe one add-on that fits
    if (c.cons && H.consLine) { const t = H.consLine(c.cons); if (t) K.lines.push(['narr', t]); }
    sc.run(K); if (MB.twist) MB.twist(K, sc, c, T); /* a repeated call's twist, before the close (twist.js) */
    if (pr && pr.arrive) { const i0 = K.lines.findIndex((l) => l[0] === 'narr'); K.lines.splice(i0 + 1, 0, ['narr', pr.arrive]); } /* what changed while you drove: the scene picks up where the street left it */
    if (!c.cons && Math.random() < .3) addon(K, sc, c, T);
    c.rules = Object.assign(c.rules || {}, { intent: mood === 'angry' ? 'angry' : mood === 'nervous' ? 'nervous' : 'calm' }); if (MB.prepScene) MB.prepScene(c, K.lines); if (MB.ptSug) MB.ptSug(c, K.lines); /* the prep move made on the way (prep.js, item 37) */ c.cplay = { scene: sc.id, truth: T.id, mid: mid.length, after: qs.after.length }; 
    { const bi = K.lines.findIndex((l) => l[0] === 'fx' && /close|ended/.test(String(l[1]))); (globalThis.__beatLog = globalThis.__beatLog || []).push({ title: c.title, turns: c.favor || K.lines.some((l) => l[0] === 'choice' && /tempt/i.test(String(l[2] || ''))) ? 1 : 0, turnsOffered: 1, before: bi < 0 ? K.lines.length : bi, gens: 1, offered: 1, scene: sc.id }); } /* the director's beat log (scenes.js) counts scene calls too */
    globalThis.__cpLast = { approach: !!c.cpApproach, scene: sc.id, truth: T.id, mood, mid: mid.map(fitText), after: qs.after.map((q) => q.stem), lines: K.lines.map((l) => [typeof l[0] === 'string' ? l[0] : '?', typeof l[1] === 'string' ? l[1] : l[0] === 'q' ? l[1].stem : Array.isArray(l[1]) ? l[1].map((o) => o.t) : typeof l[1]]) };
    return { lines: K.lines, st };
  }
  // one add-on at most, and only one that fits this scene and this truth
  function addon(K, sc, c, T) {
    const fr = H.friend && H.friend(); const at = K.lines.findIndex((l) => l[0] === 'choice'); if (at < 0) return;
    if (fr && /prowler|shots|gunpublic/.test(sc.id) && T.id !== 'fireworks' && T.id !== 'backfire') { const tip = sc.id === 'prowler' ? (T.id === 'thief' ? 'A white van sat by the yard fence half the night with its lights off. I didn\'t think about it till now.' : 'I walk my dog past that yard. There\'s a hole in the fence by row six.') : sc.id === 'shots' ? 'A dark sedan came tearing past my place a minute ago. Toward the highway.' : 'The guy in blue? He was showing it to everybody earlier. Like he was proud.';
      K.lines.splice(at + 1, 0, [fr.id, '(on your work cell) It\'s ' + fr.first + '. I heard you\'re on this one. ' + tip, { ks: { topic: 'tip', bridge: 1 } }]); c.favor = fr.nid; return; }
    if (H.tempt && /road|officer/.test(sc.id)) { const tl = H.tempt(c, K.c.cid); if (tl && tl.length) { const ci = K.lines.length - 1; K.lines.splice(ci, 0, ...tl); } }
  }
  // ---------------------------------------------------------------- patrol jobs as scenes (callops.js)
  // lines: the job's procedure lines, already built (patrolops.js); B builds a scored step; sc is its score. Returns the
  // lines with the scene around them and the conversation state, or null when the job has no scene.
  function ops(c, vid, v, lines, B, sc) {
    const D = OPSCENE[c.ops] && OPSCENE[c.ops][vid]; if (!D) return null;
    const mainId = 'op_' + c.ops + '_' + vid, ids = {}, cast = {};
    for (const k of Object.keys(D.cast)) { const w = D.cast[k]; ids[k] = k === 'main' && !w.name ? mainId : H.sayAs('ops_' + c.ops + '_' + vid + '_' + k, { name: w.name, icon: w.icon, role: (w.role || '') + (c.where ? ' · ' + c.where : '') }); cast[k] = Object.assign({ name: k === 'main' && !w.name ? v.who : w.name }, w); }
    if (!D.cast.main.name) H.sayAs(mainId, { name: v.who || 'The driver', icon: '🧑', role: c.title || '' });
    const st = { kind: 'ops', scene: c.ops + ':' + vid, place: c.where, truth: [vid, 'ops:' + c.ops], cast, mood: c.prio === 1 ? 'nervous' : 'calm', known: new Set(['dispatch']) };
    TS.begin(Object.assign(st, { state: st }));
    const who = (k) => ids[k] || k, key = (k) => 'ops:' + c.ops + ':' + vid + ':' + k;
    const live = (pool) => pool.some((e) => e && typeof e === 'object');
    // a line from a pool: picked now when every entry fits any moment, at show time when one depends on what you know
    const line = (l, n) => { const [k, p0, m] = l, pool = Array.isArray(p0) ? p0 : [p0], meta = m && (m.learn || m.needs) ? { ks: Object.assign({}, m.learn ? { learn: m.learn } : {}, m.needs ? { needs: m.needs } : {}) } : null;
      if (!live(pool)) { const t = TS.pick(key(k + n), pool) || pool[0]; return meta ? [who(k), t, meta] : [who(k), t]; }
      return ['fx', () => { const e = TS.pick(key(k + n), pool, null, true) || pool[0], t = typeof e === 'string' ? e : e.t, ks0 = Object.assign({}, meta ? meta.ks : {}, e.needs ? { needs: e.needs } : {}); return [Object.keys(ks0).length ? [who(k), t, { ks: ks0 }] : [who(k), t]]; }]; };
    let n = 0; const mk = (ls) => (ls || []).map((l) => line(l, n++));
    const press = (p) => B([[p.label, p.opts.map(([t, pts, reply]) => [t, pts, mk(reply)])]]);
    const out = lines.slice(), at = (a) => a === 'start' ? 0 : a === 'end' ? out.length - 1 : out.findIndex((l) => Array.isArray(l) && (l[0] === 'choice' ? a.test(String(l[2] || '')) : typeof l[1] === 'string' && a.test(l[1])));
    for (const sw of D.swap || []) { const i = out.findIndex((l) => Array.isArray(l) && typeof l[1] === 'string' && sw.match.test(l[1])); if (i < 0) continue; const l0 = out[i], spk = l0[0] === v.who ? mainId : l0[0];
      const alt = TS.pick(key('sw' + i), sw.t) || sw.t[0], rep = sw.if ? ['fx', () => [[spk, TS.knows(sw.if) ? alt : l0[1]]]] : [spk, alt]; out.splice(i, 1, rep, ...mk(sw.then)); }
    for (const b of (D.beats || []).concat(D.after || [])) { const i = at(b.at); if (i < 0) continue; const add = mk(b.lines).concat(b.press ? press(b.press) : []); out.splice(b.at === 'end' ? out.length : i + 1, 0, ...add); }
    // the closing statement: theirs, by how it went
    const E = D.close, cw = who(E.who); out.push(['fx', () => { const lastP = sc.log.length ? sc.log[sc.log.length - 1][1] : 2, good = sc.max ? sc.pts / sc.max >= .7 && !sc.log.some((x) => x[1] === 0) && lastP === 2 : true, /* the last word answers the last thing you did: a tow they can't afford doesn't get a thank-you */ pool = good ? E.good : E.bad, e = TS.pick(key('close' + (good ? 'g' : 'b')), pool, null, true) || pool[pool.length - 1], t = typeof e === 'string' ? e : e.t;
      c.ended = { good, line: t, read: good, after: good ? 'right' : 'wrong' }; if (S) S.lastScene = { what: WHAT[c.ops + ':' + vid], good, where: c.where }; return [[cw, t, { expr: good ? 'proud' : 'calm', ks: Object.assign({ topic: 'close', bridge: 1 }, e.needs ? { needs: e.needs } : {}) }]]; }]);
    globalThis.__cpLast = { scene: 'ops:' + c.ops, truth: vid, lines: out.map((l) => [typeof l[0] === 'string' ? l[0] : '?', typeof l[1] === 'string' ? l[1] : l[0] === 'q' ? l[1].stem : Array.isArray(l[1]) ? l[1].map((o) => o.t) : typeof l[1]]) };
    return { lines: out, st };
  }
  // ---------------------------------------------------------------- the pursuit as a scene (callops.js PURSHEET)
  const purRoll = () => rnd(Object.keys(PURSHEET)), purPlate = (why) => (PURSHEET[why] ? '(over the radio) ' + PURSHEET[why].plate : '');
  // after the stop: the driver talks first (the lie), custody decides where the truth comes from, the last word is theirs
  function pursuit(why, how, ordered, where) {
    const D = PURSHEET[why]; if (!D) return null; const id = H.sayAs('cp_driver', { name: D.name, icon: '🧑', role: 'Driver · in custody' }), k = (x) => 'pur:' + why + ':' + x, P0 = (x, pool) => TS.pick(k(x), pool) || pool[0];
    const st = { kind: 'pursuit', scene: 'pursuit:' + why, place: '', cast: { driver: Object.assign({}, D) }, truth: [why, 'how:' + how], mood: 'nervous', known: new Set(['dispatch', 'plate']) };
    TS.begin(Object.assign(st, { state: st }));
    const lines = [['narr', P0('in', ['He\'s cuffed in the back seat, breathing hard, talking before you\'ve said a word.', 'In the back of the car he won\'t stop talking. His leg is going a mile a minute.', 'He\'s in the back seat. Sweat on his face, and he\'s already explaining.'])], [id, P0('first', D.first), { ks: { learn: 'lie' } }],
      ['choice', [
        { t: 'Read him his rights first, then ask why he ran', good: 1, ks: 'mir', fx: () => MB.mirSet && MB.mirSet(2), reply: [['narr', 'He says he understands. He wants to talk anyway.', { ks: { reply: 'mir' } }], [id, P0('told', D.told), { ks: { learn: 'truth' } }]] },
        { t: '"Save it for your lawyer. We\'re going to county."', ks: 'quiet', reply: [['narr', 'He goes quiet and stares out the window.', { ks: { reply: 'quiet' } }]] },
        { t: '"Why\'d you run? Just tell me what\'s going on."', bad: 1, ks: 'ask', fx: () => MB.mirSet && MB.mirSet(0), reply: [[id, P0('told2', D.told), { ks: { reply: 'ask', learn: 'truth' } }], ['castillo', '(over the radio) He\'s in custody. No questions before Miranda. That statement just walked out the door.']] }].sort(() => Math.random() - .5), 'He\'s talking. You haven\'t asked him anything yet.'],
      ['narr', P0('truth', D.truth), { ks: { learn: 'truth' } }],
      ['fx', (res) => { const ch = (res.choices || []).slice(-1)[0] || {}, good = !ch.bad && !ordered && how !== 'lost', t = P0('close' + (good ? 'g' : 'b'), good ? D.close.good : D.close.bad); if (S) S.lastScene = { what: WHAT['pursuit:' + why], good, where: where || S.lastCallWhere }; return [[id, t, { expr: good ? 'proud' : 'calm', ks: { topic: 'close', bridge: 1 } }]]; }]];
    return { lines, st };
  }
  return { build, pre, tellOf, sceneFor, SCENES, addScenes: (list) => list.forEach((s) => { if (!SCENES.some((x) => x.id === s.id)) add(s); }), ops, purRoll, purPlate, pursuit, hasScene: (op, vid) => !!(OPSCENE[op] && OPSCENE[op][vid]) };
}
// for the dialogue test: does a question fit a scene? (the same rule build() uses)
export function sceneFits(id, stem, scenes) { const sc = scenes.find((x) => x.id === id); if (!sc) return false; const AV = /\b(range|lane|qualif\w*|recoil|sights?|practice|drill|instructor|cadet|recruit|holster(ing)?|course of fire|armorer)\b/i; return sc.topic.test(stem) && !(sc.avoid || AV).test(stem);
}

// how much each way in pays on the call (moved from game.js); the debrief's Approach row reads it to name the way that fits
export const APPROACH_BONUS = { quiet: 1.25, smart: 1.2, neighbors: 1.1, observe: 1.2, loud: .9, front: .85, direct: 1, contact: .95 };
// how you drive in (moved from game.js): each fits a lesson and a call; reads the hour. why: what the debrief says when
// you chose another way (mechanics item 38: the Approach row names the moment and what would have fit)
// a call you drive to (approach questions, a walk-around of the car): not one on the academy's own grounds, the range or HQ,
// where you walk over from roll call (firsthour report: the range's dropped-pistol call played the walk-around)
export const ONSITE = /\b(range|lane \w+|on the line|qualif\w*|instructor|cadet|recruit|armorer|roll call|briefing room|locker room|academy)\b/i;
export const onRoad = (c) => !!c && c.kind !== 'hq' && c.kind !== 'academy' && !ONSITE.test((c.title || '') + ' ' + (c.text || ''));
export const approachTable = (G) => { const isNight = (h) => G.isNight(h), hourNow = () => G.hourNow(); const FX = new Proxy({}, { get: (o, k) => (G.FX || {})[k] }); return [
  { les: [10, 11], fit: (c) => c.prio === 1, q: 'Running code to this one. How do you drive it?', why: 'Not every driver hears a siren. Stopping at each intersection is what gets you there.', opts: [
    { t: 'Lights and siren, slowing at every intersection', eff: 'smart', reply: [['velvet', ['(over the radio) Copy, emergency response. Clear each intersection.', '(over the radio) Copy, running code. Every intersection, all the way stopped if you have to.']]] },
    { t: 'Lights and siren, holding your speed through lights', eff: 'front', trust: -1, reply: [['castillo', ['(over the radio) Your siren isn\'t a shield. Not everyone hears it. Slow down at the intersections.', '(over the radio) Windows up, radio on. They won\'t hear you. Slow at every light.']]] }] },
  { les: [1, 2, 3, 9], fit: () => !!FX.rain || isNight(hourNow()), q: 'Wet, dark streets on the way. How do you drive in?', why: 'Wet, dark roads need more room to stop, and six seconds gives you that room.', opts: [
    { t: 'Slow it down and leave six seconds to the car ahead', eff: 'smart', reply: [['castillo', ['(over the radio) Good. Bad weather, six seconds.', '(over the radio) Six seconds. Good.', '(over the radio) Good. Wet road, long gap.']]] },
    { t: 'Keep your speed, it\'s only a few blocks away', eff: 'direct', reply: [['velvet', ['(over the radio) Copy, en route.', '(over the radio) Copy. Show you en route.', '(over the radio) En route, copy.']]] }] },
  { les: [0, 4, 5, 6, 7, 8], fit: (c) => (c.prio || 3) >= 3, q: 'The car sat all shift. Before you roll?', why: 'A car that sat all shift can have a soft tire or a leak. Thirty seconds finds it first.', opts: [
    { t: 'Quick walk-around: tires, leaks, lights', eff: 'smart', reply: [['castillo', ['(over the radio) Good habit. Thirty seconds now saves the shift.', '(over the radio) Good. Tires, leaks, lights. Every time.', '(over the radio) Good.']]] },
    { t: 'Jump in and go, it was fine this morning', eff: 'direct', reply: [['velvet', ['(over the radio) Copy, en route.', '(over the radio) Copy. Show you en route.', '(over the radio) En route, copy.']]] }] },
  { les: [1, 3, 11], fit: (c) => /vehicle|car\b|truck|van\b|driver|plate|tag\b|bolo|stolen|speed|reckless|swerv|weav|follow/i.test((c.title || '') + ' ' + (c.text || '')) && !/stockroom|inside|apartment|house|store/i.test(c.text || ''), q: 'The car you\'re looking for hasn\'t seen you yet.', why: 'A minute of watching tells you where it\'s headed and who is inside before they know you\'re there.', opts: [
    { t: 'Hang back and watch it for a minute', eff: 'observe', reply: [['castillo', '(over the radio) Good. Where is it headed? Who is inside?']] },
    { t: 'Pull right up behind it', eff: 'contact', reply: [['castillo', '(over the radio) Okay. Leave yourself room, and tell dispatch where you are.']] }] }
].map((r) => { { const f0 = r.fit; r.fit = (c) => onRoad(c) && (!f0 || f0(c)); } /* every way-in question is about driving there: never on a call you're already standing at (the range, the academy, HQ) */
  /* the Approach row remembers a miss (mechanics item 38): the next time the same way-in question comes
  // up, the way that fits carries the notebook mark (a 📓 note, as a missed fact does) until you take it once. Read
  // through the save the debrief writes (S.apxMiss); the mark costs nothing and puts nothing new on the screen */
  const raw = r.opts, best = () => raw.slice().sort((x, y) => (APPROACH_BONUS[y.eff] || 1) - (APPROACH_BONUS[x.eff] || 1))[0];
  Object.defineProperty(r, 'opts', { get() { let miss = 0; try { const S = globalThis.__pc && globalThis.__pc.S; miss = S && S.apxMiss ? S.apxMiss[r.q.slice(0, 40)] || 0 : 0; } catch (e) {} if (!miss) return raw; const b = best(); return raw.map((o) => (o === b ? Object.assign({}, o, { t: '📓 ' + o.t, noted: 1 }) : o)); } }); return r; }); };

// the pursuit's decisions (moved from game.js): the scene adds its own risks (rain, a crowded hour, the dark), and the
// reason you terminate for has to match what's in front of you. Reads the weather and the clock. Each option: [text,
// kind, judgement points]; 'term' and 'air' are the policy answers
export const pursuitTable = (G) => { const FX = new Proxy({}, { get: (o, k) => (G.FX || {})[k] }), hourNow = () => G.hourNow(); return {
  scene: () => { const h = hourNow(), out = []; if (FX.rain || FX.storm) out.push({ at: 11, text: 'Rain is sheeting off the windshield. The car ahead fishtails at the light.', opts: [['Terminate: wet road, the risk outweighs a stolen car', 'term', 20], ['Stay on it, the rain slows him down too', 'go', 2], ['Speed up and end it before he crashes', 'bad', 0]] });
  else if (h >= 16 && h < 19) out.push({ at: 11, text: 'Rush hour. Both lanes are packed and people are crossing against the light.', opts: [['Terminate: too many people, broadcast the plate', 'term', 20], ['Weave through and stay with him', 'bad', 0], ['Keep following, siren on, at a distance', 'go', 4]] });
  else if (h >= 22 || h < 5) out.push({ at: 11, text: 'He kills his headlights on a dark road.', opts: [['Terminate: you can\'t see what he\'ll hit. Call it in', 'term', 20], ['Light him up with your spotlight and close in', 'bad', 0], ['Hang back and follow the sound', 'go', 3]] });
  return out; },
  DEC: [
  { at: 7, text: 'The car swerves toward Pinecrest Elementary. School is letting out.', opts: [['Terminate the pursuit and broadcast the plate and direction', 'term', 20], ['Stay with it, lights and siren, and keep calling it out', 'go', 4], ['Close the gap to end it before the school', 'bad', 0]] },
  { at: 15, text: 'Air One is overhead and has eyes on the vehicle.', opts: [['Back off and let Air One track it', 'air', 20], ['Stay on its bumper so you don\'t lose it', 'bad', 0], ['Try to box it in with your car alone', 'bad', 0]] }
]
}; };

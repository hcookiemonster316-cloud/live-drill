// Lines that fit who says them, and when (alive list #131-136; owner, 2026-12-20: every conversation runs on one
// state). A regular's hello and goodbye used to come from shared pools: a field training officer at Patrol HQ said
// "Come back. Bring friends." (a shop owner's line, borrowed through the 'proud' temper), a homeowner standing at their
// own house said "I'd better get back before somebody notices", and four generated people drew their "again" from the
// same five lines. Here every greeting and goodbye is picked through the conversation state (talkstate.js pick):
//   who: a shop line only from someone with a shop, a work line only from someone at work, a home line only at home;
//   when: morning lines in the morning, "tonight" only at night, the weather only in that weather;
//   voice: each temper says hello again and goodbye its own way (5 or more each), so two people never sound the same.
// Loop: drive the city -> talk to the people who live there. Reads the person (role, temper, friendship), the clock
// and the weather through the state; feeds npcTalk in game.js and the shared state's recency, so a line rests before
// it comes back (kept in the save). Cheap: a few regex tests when someone says hello.
const KIND = [['officer', /officer|sergeant|\bsgt\b|deputy|dispatch|field training|\bfto\b|detective|lieutenant|captain|corporal|trooper|cadet|instructor|range master/i],
  ['shop', /(?<!home)owner|shop|store|clerk|barber|baker|cook|chef|vendor|cart|truck|cashier|barista|bartender|manager|diner|cafe|café|bodega|market|stand|salon|pharmac|mechanic|florist|tailor/i],
  ['home', /resident|retired|neighbor|homeowner|grandm|grandp|tenant|widow|mom|dad|parent/i]];
export const kindOf = (n) => { const t = [n && n.role, n && n.name, n && n.home].filter(Boolean).join(' '); for (const [k, re] of KIND) if (re.test(t)) return k; return 'work'; };
// a line that names a place or a job only fits someone with that place or job
const NEEDS = [['shop', /\b(this place|my (shop|store|counter|customers|place)|the store|bring friends|customers|on the house|best on the block|tell your sergeant this place)\b/i],
  ['work', /\b(get back before somebody notices|back to work|my (manager|boss|shift)|break'?s over|clock back in|somebody needs me inside)\b/i],
  ['night', /\b(tonight|late shift|out late|up late)\b/i], ['morning', /\b(morning|coffee yet|early start)\b/i], ['rain', /\b(rain|soaked|umbrella|weather)\b/i]];
export function fitsWho(t, kind, st) {
  for (const [k, re] of NEEDS) { if (!re.test(t)) continue;
    if (k === 'shop' && kind !== 'shop') return false; if (k === 'work' && !(kind === 'shop' || kind === 'work' || kind === 'officer')) return false;
    if ((k === 'night' || k === 'morning' || k === 'rain') && st && !st(k)) return false; }
  return true;
}
// each temper's own way of saying hello again and goodbye (temper.js has who they are; these are their words)
const T = {
  chatty: { again: ['Back! Good, I forgot to tell you the end of the parking meter thing.', 'Oh, you again. Sit, sit. Well, stand. You\'re working.', 'Twice! People are going to say we\'re friends.', 'I was just telling someone about you. Not in a bad way.', 'You came back. Nobody comes back. Okay, everybody comes back, but still.'],
    bye: ['Okay, go, go, you\'re busy. Come back and I\'ll tell you the rest.', 'Oh, I kept you. I always keep people. Go.', 'Next time I\'ll let you talk. Probably.', 'Go on. I\'ll save the rest of the story.', 'Bye! I mean it. Come back.'] },
  gruff: { again: ['You again.', 'Thought you left.', 'What now.', 'Mm. Back.', 'Still here, huh.'], bye: ['Yep.', 'Be careful. Or don\'t. Your call.', 'Go on.', 'Mm-hm.', 'Watch the road.'] },
  shy: { again: ['Oh. Hi. Again. Sorry, hi.', 'Um. Did I forget something?', 'Oh, it\'s you. Okay. Hi.', 'I, um. I didn\'t think you\'d come back.', 'Hi. Sorry. Hi.'], bye: ['Okay. Bye. Thanks for talking to me.', 'Um, be safe.', 'Okay. Bye.', 'Thanks. For, um. Stopping.', 'See you. Maybe. Okay.'] },
  cheerful: { again: ['Look who\'s back! Best part of my day so far.', 'You again! Wonderful.', 'Hi again! Twice in one day, I\'m lucky.', 'There you are. I was hoping.', 'Back already? Love it.'], bye: ['Have the best day, officer!', 'Bye now! Stay sunny!', 'Go get \'em!', 'Okay! Be safe! Smile at somebody!', 'Bye! Thanks for stopping!'] },
  worrier: { again: ['You\'re back. Is something wrong? Something\'s wrong.', 'Again? Did something happen on the block?', 'Oh. Hi. Is everything okay?', 'Back so soon? That\'s not a bad sign, is it?', 'Hi. You\'re not here because of me, right?'], bye: ['Be careful out there, okay? Really careful.', 'Text someone when you get home. Seriously.', 'Okay. Watch the intersections.', 'Go slow. Please.', 'Okay. Be safe. I mean it.'] },
  dry: { again: ['Back for more. Brave.', 'Couldn\'t stay away. Understandable.', 'Oh good. The sequel.', 'You again. My fan club grows.', 'Round two.'], bye: ['Go fight crime, or whatever.', 'Try not to get rained on. Or arrested.', 'Off you go. The city needs a hall monitor.', 'Later. Try to look busy.', 'Bye. I\'ll be here. Obviously.'] },
  formal: { again: ['Officer. Welcome back.', 'Good to see you again, officer.', 'Ah. Back again. How can I help?', 'Officer. Twice in one day. Is all well?', 'Welcome back. What can I do for you?'], bye: ['Good day to you, officer.', 'Thank you for stopping by.', 'Take care, officer. Truly.', 'Good evening, officer.', 'I appreciate your time.'] },
  nosy: { again: ['Back again? Something going on? You can tell me.', 'Twice! Now I know something\'s up.', 'I saw you go by. Then you came back. Interesting.', 'Oh, you. What did you find out?', 'Again? Who called?'], bye: ['If you need to know anything, and I mean anything, you know where I am.', 'Bye, hon. Tell me how it turns out.', 'Go on. I\'ll keep an eye out.', 'I\'ll call you if I see anything. I always see something.', 'Off you go. Don\'t tell anyone I told you.'] },
  tired: { again: ['Oh. You. Hi. Again.', 'Back? I\'m still on the same coffee.', 'Mm. Hi.', 'Still standing. You too, I see.', 'Hey. Again. Sorry, I\'m slow today.'], bye: ['Stay safe. And sleep, if you can. One of us should.', 'Later. I need to sit down.', 'Okay. Bye. Coffee.', 'Go. I\'m going to lean on this for a while.', 'Night. Or day. Whatever it is.'] },
  proud: { again: ['Back! Couldn\'t stay away, could you?', 'You again. Good taste.', 'Twice in one day. I take that as a compliment.', 'Back to see how it\'s done?', 'There you are. Still looking sharp.'], bye: ['Tell your sergeant this place is the best. Because it is.', 'Come back. Bring friends.', 'You know where to find the best on the block.', 'Go on. Tell people.', 'See you. Don\'t be a stranger to quality.'], at: { officer: ['Go on. Make the rest of us look good out there.', 'See you at roll call. Be early.', 'Go. And stand up straight out there.'] } },
  oldtimer: { again: ['Back again? In my day you\'d have stayed for supper.', 'There you are. My eyes aren\'t what they were.', 'You again. Good. I remembered another one.', 'Back. Sit a minute. Your feet will thank you.', 'Twice. You\'re a regular now.'], bye: ['You remind me of somebody. Good somebody.', 'Take your time out there. Nobody wins a race to a bad call.', 'Go on. I\'ll be here. I\'m always here.', 'Mind yourself, young one.', 'Off you go. Back in my day we walked faster.'] },
  hustler: { again: ['You\'re back! Changed your mind about the deal?', 'Twice! Now we\'re talking business.', 'There\'s my favorite officer. Don\'t tell the others.', 'Back again. Need something? I\'ve got something.', 'Hey hey. Repeat customer.'], bye: ['Here, take a card. Take two. Give one to a friend.', 'Tell people I sent you. Wait, reverse that.', 'Go on. Call me. Not for anything illegal.', 'Later! You know where I am. Everybody does.', 'Bye! Price goes up tomorrow.'] }
};
// someone without a temper of their own (the main cast's regulars have their own voices in VOICES)
const ANY = { again: ['Oh, hi again.', 'Back already?', 'Hey. Twice in one day.', 'You again. Hi.', 'Still out here, huh?'], bye: ['See you around.', 'Okay. Go on.', 'Take care.', 'Alright. Be safe.', 'Okay then.'] };
// a greeting that names the time of day says the right one (Walsh's "Morning." at the start of a night shift)
export function timeWords(t, h) { if (!t || h == null) return t; const w = h >= 4.5 && h < 11.5 ? 'Morning' : h < 17 ? 'Afternoon' : h < 22 ? 'Evening' : 'Night';
  return String(t).replace(/\b(Good )?[Mm]orning\b(?=[.,!])/g, (m, g) => (w === 'Morning' ? m : g ? (w === 'Night' ? 'Long night ahead' : 'Good ' + w.toLowerCase()) : w)); }
export function installTalkFit(H) {
  const TS = H.TS, st = (k) => TS.is(k === 'night' ? 'night' : k === 'morning' ? 'morning' : 'rain');
  const voice = (n) => (n && n.temper && T[n.temper]) || ANY;
  const pool = (n, k, extra) => { const kind = kindOf(n), V = voice(n), at = V.at && V.at[kind]; let P = (at && k === 'bye' ? at : []).concat(V[k] || [], extra || []); P = P.filter((t, i) => P.indexOf(t) === i && fitsWho(t, kind, st)); return P.length ? P : ANY[k]; };
  // hello again: their own words, never someone else's
  const again = (n) => TS.pick('again:' + (n.temper || n.id), pool(n, 'again')) || 'Oh, hi again.';
  // goodbye: their own goodbye (VOICES or temper), checked against who they are and when it is
  const bye = (n, own, f) => { const kind = kindOf(n), extra = f >= 3 ? ['Go on. Be safe out there.', 'Okay, get out of here. Watch yourself.'] : [];
    const P = (own && own.length ? own.filter((t) => fitsWho(t, kind, st)) : []).concat(own && own.length ? [] : pool(n, 'bye'), extra.filter((t) => fitsWho(t, kind, st)));
    return TS.pick('bye:' + n.id, P.length ? P : pool(n, 'bye')) || 'See you around.'; };
  // the line that ends a long talk: a reason in the scene, fitting where they are
  const wrap = (n, f) => { const kind = kindOf(n), P = (f >= 3 ? ['Oh, that\'s my phone. Sorry. Come back, okay?', 'Look at the time. Go on, they\'ll be looking for you.', 'Okay, get out of here. Be safe tonight.', 'Go on. I\'ve kept you long enough.', 'Alright. Go do your job.'] : ['Oh, somebody needs me inside. Sorry.', 'Anyway, I\'d better get back before somebody notices.', 'Okay. Don\'t let me keep you.', 'Well. I should let you go.', 'Anyway. You\'ve got work.']).filter((t) => fitsWho(t, kind, st) && !(kind === 'home' && /needs me inside/.test(t)));
    return TS.pick('wrap:' + n.id, P) || 'Okay. Don\'t let me keep you.'; };
  // a regular who wants your help asks about their own life, never the textbook; the fact is what you remember from
  // class (the question shows as yours, "From class"), and their reaction after is theirs (alive #136)
  const ASK = { shop: ['Had a customer carrying in here yesterday. Got me wondering what the rules even are.', 'Guy at the counter was going on about police and guns. I didn\'t know what to tell him.', 'My nephew wants to be a cop. He asked me something and I had nothing.', 'A regular of mine swears he knows the law on this. I don\'t believe him.', 'You hear things behind a counter. Some of it can\'t be right.'],
    home: ['My neighbor and I had a whole argument about police and guns. Neither of us knew anything.', 'Saw something on the news last night about an officer. Made no sense to me.', 'My grandson asked me something about police work. I made something up. Help me fix it.', 'Something\'s been bugging me since that thing on the news.', 'My sister thinks she knows the law. She always thinks she knows.'],
    work: ['Guys at work were arguing about this on break. Nobody won.', 'Saw a clip on my phone about police. The comments were a mess.', 'My cousin\'s in the academy upstate. He asked me something and I just said "huh."', 'Okay, settle something from my lunch break.', 'Somebody at work said a thing about cops and guns. Is that true?'],
    officer: ['Quick one. I\'ve been out of the academy so long, I want to hear how they teach it now.', 'Humor me. What are they teaching you on this one?', 'I like to see what the new class knows. Go on.', 'Pop quiz. I\'m kidding. Mostly.', 'You\'re fresh from class. Tell me how it goes now.'] };
  const helpAsk = (n) => TS.pick('ask:' + n.id, ASK[kindOf(n)] || ASK.work);
  const recallQ = (q) => (q && q.stem && !/\bthe (chapter|course|text|lesson)\b|according to/i.test(q.stem) ? Object.assign({}, q, { stem: 'You think back to the chapter. ' + q.stem }) : q);
  return { again, bye, wrap, helpAsk, recallQ, kindOf, fitsWho: (t, n) => fitsWho(t, kindOf(n), st) };
}

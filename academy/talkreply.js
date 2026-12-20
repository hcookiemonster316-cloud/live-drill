// Your replies when a regular tells you something (owner's call, 2026-11-30: choices fit the situation, each new piece of
// information gets its own set, and the player plays their own personality), in four tones: warm, curious, funny,
// straight. game.js toneReply offers one of each; curious asks for more and gets more of the same subject; the others get
// the person's own reaction (REACT, in their voice). LIKE: the two tones each person warms to (trust, once a shift).
// {first} = their first name, {place} = the spot in a tip.
export const PLAY = {
  story: {
    warm: ['That stuck with you, huh?', 'Thanks for telling me that, {first}.', 'I\'m glad you told me.', 'That\'s a good one. I mean it.', 'I can tell that one matters to you.'],
    curious: ['Then what happened?', 'Wait, how did it end?', 'Do you still think about it?', 'What did you do after that?', 'Tell me the rest.'],
    funny: ['Okay, I\'m stealing that story.', 'That\'s going in my report. Kidding.', 'You should write a book, {first}.', 'Now I need a sequel.', 'Was that the whole story, or the polite version?'],
    straight: ['Appreciate you sharing that.', 'Good to know.', 'That says a lot about this block.', 'I\'ll remember that.', 'Thanks, {first}.']
  },
  today: {
    warm: ['Sounds like a lot. Take a break when you can.', 'Don\'t work too hard, {first}.', 'You make it look easy.', 'Glad I caught you.', 'Hope it\'s a good one.'],
    curious: ['What\'s the best part of it?', 'What\'s the hardest part?', 'How long have you done it like that?', 'What happens after that?', 'Do you ever get a day off?'],
    funny: ['So you\'re the busiest person on the block.', 'You need a deputy, {first}.', 'Sounds like my shift, minus the radio.', 'Want to trade jobs? Kidding.', 'I\'ll put in for overtime for you.'],
    straight: ['Got it. I\'ll let you get to it.', 'Copy that.', 'Okay. I\'ll be around.', 'Good. Holler if you need anything.', 'Understood.']
  },
  tipLead: {
    warm: ['Thanks for looking out, {first}.', 'I appreciate you telling me. Really.', 'You did the right thing saying something.', 'Thanks. I\'ll keep you out of it.', 'That took guts. Thank you.'],
    curious: ['What exactly did you see?', 'When was the last time?', 'Anything else about it?', 'How sure are you?', 'Who else knows?'],
    funny: ['Look at you, working undercover.', 'You\'re a better detective than half the department.', 'Want a badge? I\'ll ask.', 'Spy work. I respect it.', 'You\'ve been watching a lot of crime shows, {first}.'],
    straight: ['Noted. I\'ll check {place}.', 'Okay. I\'ll swing by {place}.', 'I\'ll look into it.', 'Understood. I\'ll take it from here.', 'I\'ll have a look at {place} this shift.']
  },
  tipHunch: {
    warm: ['I trust your gut, {first}.', 'Thanks. You know this block better than anybody.', 'Glad you said something.', 'I\'ll be careful. You too.', 'I hear you.'],
    curious: ['What made you think that?', 'Anything specific?', 'When did it start feeling off?', 'Is it people, or something you saw?', 'What would you do if you were me?'],
    funny: ['Your gut should get a pension.', 'Spider sense, huh?', 'So you\'re psychic now.', 'I\'ll put your gut on the radio.', 'Okay, Detective {first}.'],
    straight: ['I\'ll keep an eye out.', 'Noted.', 'I\'ll take a look.', 'Copy. Thanks.', 'I\'ll keep it in mind on patrol.']
  },
  bdayAhead: {
    warm: ['I\'ll remember that.', 'Then I\'ll come by that day.', 'Good to know, {first}.', 'I hope it\'s a good one.', 'I\'ll put it in my notebook.'],
    curious: ['Got plans?', 'Doing anything for it?', 'How do you usually spend it?', 'Anybody throwing you a party?', 'What would make it a good one?'],
    funny: ['So you\'re old.', 'I\'ll bring candles. A lot of them.', 'Should I call in a cake on the radio?', 'Big one?', 'Don\'t worry. I\'ll only tell everybody.'],
    straight: ['Noted. Happy early birthday.', 'Early happy birthday, then.', 'Got it.', 'I\'ll be around.', 'Happy birthday in advance.']
  }
};

// the two tones each person warms to
export const LIKE = {
  delgado: ['warm', 'funny'], pruitt: ['straight', 'curious'], dot: ['funny', 'warm'], marcus: ['funny', 'straight'], okafor: ['curious', 'straight'],
  kevin: ['funny', 'curious'], walt: ['warm', 'curious'], tasha: ['straight', 'warm'], leon: ['warm', 'curious'], carmen: ['warm', 'curious'],
  priya: ['funny', 'curious'], hollis: ['curious', 'straight'], rosa: ['warm', 'funny'], earl: ['straight', 'curious'], reyes: ['straight', 'funny'],
  kim: ['warm', 'curious'], ruth: ['curious', 'funny'], dez: ['funny', 'warm'], mo: ['funny', 'warm'], bea: ['warm', 'funny'],
  lewis: ['curious', 'warm'], andy: ['straight', 'curious'], sunny: ['curious', 'warm'], jamal: ['funny', 'warm'], hal: ['straight', 'curious'],
  bobby: ['warm', 'funny'], johnson: ['warm', 'straight'], miguel: ['warm', 'curious'], sam: ['funny', 'warm'], gus: ['curious', 'warm'],
  ines: ['curious', 'warm'], pearl: ['funny', 'curious'], nash: ['curious', 'funny'], cora: ['warm', 'funny'], eli: ['straight', 'warm'],
  toby: ['curious', 'funny'], gerald: ['straight', 'curious'], rusty: ['funny', 'straight'], dee: ['warm', 'funny'], carl: ['warm', 'straight'],
  shonda: ['warm', 'funny'], lupe: ['warm', 'curious'], tess: ['curious', 'straight'], hector: ['curious', 'warm'], ivy: ['curious', 'warm'],
  wanda: ['curious', 'straight'], pat: ['straight', 'funny'], lou: ['straight', 'curious'], moore: ['straight', 'funny'], barnes: ['curious', 'straight'],
  ray: ['warm', 'funny'], hattie: ['straight', 'funny'], ramos: ['straight', 'curious'], alvarez: ['curious', 'straight'], nico: ['funny', 'warm'],
  greer: ['curious', 'straight'], felix: ['straight', 'curious'], ada: ['curious', 'warm'], booker: ['straight', 'warm'], roz: ['straight', 'funny']
};

// each person's reaction to a warm, funny or straight reply (curious gets more of the subject instead)
export const REACT = {
  _any: { warm: ['That\'s kind of you.', 'You\'re all right, officer.', 'Thanks for listening.', 'Not everybody listens like that.', 'Huh. Thanks.'],
    funny: ['Ha! Okay.', '(laughs) You\'re something.', 'Funny cop. Rare.', 'Ha. Sure.', 'Okay, okay.'],
    straight: ['Okay.', 'All right.', 'Sure thing, officer.', 'Mm-hm.', 'Okay then.'] }
};

// ---------- Downtown ----------
REACT.delgado = { warm: ['Aw, look at you. Come here, take a soda.', 'You\'re a good kid. Your mother did good.', 'That\'s nice. Nobody says nice things to the hot dog guy.', 'Hey. Thanks. I mean it.', 'You\'re gonna make me cry on the onions.'],
  funny: ['Ha! You hear this guy?', '(laughs) Okay, comedian, eat something.', 'Ha! I like you. Don\'t tell nobody.', 'You\'re funny. Not hot-dog-vendor funny, but close.', 'Ha! Get outta here. No, stay.'],
  straight: ['Okay, okay. All business. I respect that.', 'Sure, sure. Go do your cop thing.', 'Right. You\'re working. I get it.', 'Okay, officer. Serious face. Got it.', 'Fine. But you\'re still eating.'] };
REACT.pruitt = { warm: ['Hm. Don\'t get soft on me, cadet.', 'Appreciate it. Don\'t make a habit of it.', 'Mm. Thanks.', 'You\'re a decent one.', 'Hm. Gerald likes you. The gray pigeon.'],
  funny: ['Heh. Smart mouth. Good.', 'Hm. Keep your day job.', 'My old squad had a guy like you. Funny. Dead now. Not from jokes.', 'Heh.', 'Watch the hands, not the jokes.'],
  straight: ['Good. That\'s how you answer.', 'Right.', 'Good. Short and true.', 'Comes with the uniform, cadet.', 'Good. Now go.'] };
REACT.dot = { warm: ['Aw, hon. Come here.', 'You\'re sweet. Pie\'s on me.', 'Hon, you\'ll make me ruin my mascara.', 'That\'s the nicest thing anybody\'s said tonight.', 'Sit down before I hug you.'],
  funny: ['Ha! Hon, you\'re trouble.', '(laughs) You\'re wasted on police work.', 'Stop, I\'ll spill the pot.', 'Ha! Telling the cook that one.', 'Mm-hm. Cute. Sit.'],
  straight: ['Okay, hon. Business.', 'Mm-hm. Copy that, officer.', 'All right. Pot\'ll be here.', 'You sound like the sergeant.', 'Okay, sugar. Go.'] };
REACT.marcus = { warm: ['Oh. Thanks, man. For real.', 'That\'s nice. Nobody says stuff like that to messengers.', 'Aw. Okay. Okay. Thanks.', 'Man, you\'re cool.', 'Thanks. Okay. I\'m gonna be late, but thanks.'],
  funny: ['Ha! Stealing that.', 'Okay you\'re funny. Gotta go.', 'Ha! Nice.', '(laughs) Okay, bye.', 'Dude.'],
  straight: ['Cool. Okay. Bye.', 'Yep. Okay.', 'Copy. Four minutes.', 'Got it. Gone.', 'Cool cool cool.'] };
REACT.okafor = { warm: ['That is kind. I\'ll allow it.', 'Thank you, officer. Truly.', 'How thoughtful. Quietly, though.', 'I appreciate that more than I\'ll show.', 'That was decent of you.'],
  funny: ['Officer. Library.', 'Mm. Shh.', 'I\'m smiling on the inside. That\'s where I keep it.', 'That belongs in the humor section. We discontinued it.', 'Very droll.'],
  straight: ['Precisely.', 'Good. Concise.', 'Thank you. Filed, figuratively.', 'Correct.', 'Efficient. I approve.'] };
REACT.kevin = { warm: ['Oh. Wow. Thanks. Nobody thanks IT.', 'That\'s, okay, that\'s nice. I\'m going to the server room to have a feeling.', 'Thanks! Seriously.', 'You\'re my favorite person this week.', 'Aw. Okay. Thanks.'],
  funny: ['Ha! Okay that\'s good.', '(snorts) Sorry. I snort.', 'Ha! I\'m using that on a ticket.', 'Okay you\'re funny.', 'Ha. Ha. Okay. Yes.'],
  straight: ['Right. Yes. Okay.', 'Copy. Roger. Is it roger?', 'Got it. Closing the ticket.', 'Okay. Yeah.', 'Sure. Yes. Bye.'] };
REACT.walt = { warm: ['Well, that\'s kind of you.', 'Appreciate that. I\'ll save you a seat.', 'You\'re good people.', 'Thanks. The riders would like you.', 'That\'s nice to hear.'],
  funny: ['Heh. I\'ll tell the 7:15.', 'Ha. Good one.', '(chuckles) You\'d do fine on my bus.', 'Heh. Okay.', 'That\'s a good one.'],
  straight: ['All right. Stay safe.', 'Okay, officer. Next stop.', 'Fair enough.', 'Right. Route\'s waiting.', 'Sure thing.'] };
REACT.tasha = { warm: ['Aw, baby. Thank you.', 'Mm-hm. You\'re sweet.', 'That\'s kind. Drink some water.', 'You\'ve got a good heart. Protect it.', 'Thank you, baby. Sit up straight.'],
  funny: ['Mm-hm. Funny.', '(laughs) Baby, you\'re a mess.', 'That\'s not a joke, that\'s a symptom.', 'Ha. Sit up straight.', 'You\'re silly.'],
  straight: ['Good. Straight answer. I like that.', 'Mm-hm. Go on.', 'Good. Be careful.', 'That\'s right.', 'Okay, baby.'] };
REACT.leon = { warm: ['That\'s very kind. Thank you.', 'Oh. Thank you. That\'s nice to hear at night.', 'That means a lot. Really.', 'You\'re nice. The kids would like you.', 'Thank you. Nobody says that.'],
  funny: ['(soft laugh) That\'s a good one.', 'Ha. The kids would love that.', '(smiles) Okay.', 'Heh. Funny.', 'I\'ll tell the night crew.'],
  straight: ['Okay. Thank you.', 'All right.', 'Okay. Be safe.', 'Sure. Okay.', 'All right, officer.'] };
REACT.carmen = { warm: ['Ay, nene. Come here. Hug.', 'Ay, you\'re a good boy.', 'Gracias, nene. Now eat.', 'Ay. You\'ll make me cry. Eat.', 'Your mother raised you right.'],
  funny: ['¡Ay! (laughs) Terrible. Eat.', 'Ay, you\'re bad.', '(laughs) Like my husband. God rest him.', 'Stop! The rice!', 'Ay, nene.'],
  straight: ['Okay, okay. But eat.', 'Sí. Fine. Eat first.', 'Ay, so serious. Eat.', 'Okay, policeman. Six o\'clock.', 'Fine. Food\'s still coming.'] };
REACT.priya = { warm: ['Aw! Thank you. Samosa. Take it.', 'That\'s sweet. Seriously.', 'Okay, you\'re my favorite customer.', 'That made my whole rush.', 'Thank you. That beats a good review.'],
  funny: ['Ha! Level four.', '(laughs) Okay, that\'s good.', 'Ha! Menu board material.', 'Okay, you\'re funny. Spicy funny.', 'Ha. Next customer. Kidding.'],
  straight: ['Copy. Engineer approves.', 'Efficient. I like it.', 'Got it.', 'Okay. Specs received.', 'Right. Back to the line.'] };
REACT.hollis = { warm: ['Hm. Thank you.', 'I appreciate that. Means more than you know.', 'Kind.', 'Thank you. Sit a minute.', 'That\'s good of you. Truly.'],
  funny: ['(smiles) Decent move.', 'Hm. You surprised me.', 'Ha. Okay. Sit.', 'Don\'t get used to me laughing.', 'Hm. Good one.'],
  straight: ['Good. Think, then speak. You did.', 'Right.', 'Good move.', 'That\'s the answer.', 'Sit. Play.'] };

// ---------- Eastside ----------
REACT.rosa = { warm: ['¡Ay, {mijo|mija}! Come here.', 'You\'re a good boy. Take two pastelitos.', 'Ay, you remind me of my nephew. The good one.', '{Mijo|Mija}, you\'re going to make me cry at the register.', 'Ay, gracias. Your mother raised you right.'],
  funny: ['¡Ay! (laughs) {Mijo|Mija}, stop.', 'You\'re bad. I like you.', '(laughs) The cat thinks you\'re funny too.', '¡Eso! Okay, okay.', 'Ay, bendito. Funny boy.'],
  straight: ['Okay, {mijo|mija}. Serious. I see you.', 'Bueno. Go do your work.', 'Okay, okay, policeman.', 'Sí. Fine. Be careful.', 'Okay. But eat first.'] };
REACT.earl = { warm: ['Appreciate that. I\'ll check your tires free.', 'You\'re all right.', 'Hey. That\'s nice of you to say.', 'Thanks. My dad would\'ve liked you.', 'That\'s decent. Like a good alignment.'],
  funny: ['Heh. Good one.', 'Ha. Telling the guys in the bay.', '(laughs) Okay, okay.', 'Heh. You\'re a card.', 'Ha. Not bad.'],
  straight: ['Good. That\'s how you say it.', 'Right.', 'Fair.', 'Good. Simple.', 'Yep.'] };
REACT.reyes = { warm: ['Hey, thanks, champ.', 'Appreciate that. Means something.', 'You\'re good people. Keep your guard up.', 'That\'s nice. Don\'t tell the kids I got soft.', 'Thanks. Now hydrate.'],
  funny: ['Ha! You got jokes. Hands up.', '(laughs) Okay, champ, okay.', 'Ha! Twenty pushups for that. Kidding.', 'Ha! Telling the kids.', 'You\'re a riot, cadet.'],
  straight: ['Good. Direct. I like it.', 'That\'s it. No wasted words.', 'Good. Discipline.', 'Right. Keep moving.', 'Clean answer.'] };
REACT.kim = { warm: ['Ah. Thank you. Very kind.', 'You are a good listener.', 'Thank you. My wife would like you.', 'Ah. That is nice.', 'Kind words. Thank you.'],
  funny: ['(laughs) Ah. Okay.', 'Funny. Okay.', 'Ha. My wife would laugh.', '(smiles) Okay, okay.', 'Ah! Good.'],
  straight: ['Yes. Okay.', 'Good. Simple.', 'Okay, officer.', 'Yes, yes.', 'Understood.'] };
REACT.ruth = { warm: ['Oh, sweetie. Come here.', 'Aren\'t you a dear. Sweater, though.', 'Bless you, {young man|young lady}.', 'My husband would have liked you.', 'That\'s sweet. Sit with me.'],
  funny: ['(cackles) Oh, you\'re a card.', 'Ha! My husband said that.', 'You\'re trouble, sweetie.', 'Oh, stop.', '(laughs) Sit down, comedian.'],
  straight: ['Mm. All business.', 'Fine, fine.', 'Okay, sweetie. Go.', 'Good. Don\'t dawdle.', 'Very well.'] };
REACT.dez = { warm: ['Oh. Thanks, man. That\'s cool.', 'For real? Bro. Thanks.', 'Bro. That\'s nice.', 'Okay, you\'re cool. Mostly.', 'Appreciate it, officer.'],
  funny: ['Ha! Okay that was lowkey good.', 'Bro! (laughs)', 'Okay that\'s funny, not gonna lie.', 'Ha. Okay, cop jokes, I see you.', 'That\'s actually funny.'],
  straight: ['Okay. Cool.', 'Yeah. Got it.', 'Okay, okay, I hear you.', 'Fair.', 'Yeah, okay.'] };
REACT.mo = { warm: ['Thank you. My father would say you have manners.', 'Ah, that\'s kind.', 'You made my night. Coffee\'s yours.', 'Thanks. Really.', 'You\'re a good one. Free coffee forever.'],
  funny: ['Ha! I\'m awake now.', '(laughs) Okay, good one.', 'Ha! Telling the truckers.', 'Okay, okay. Funny.', 'Ha. Coffee\'s on me.'],
  straight: ['Okay. Good.', 'Right. Footage is yours if you need it.', 'Understood, officer.', 'Okay.', 'Good. Be safe.'] };
REACT.bea = { warm: ['Ay, corazón. Take one.', 'Gracias, corazón.', 'You\'re a sweet one, corazón. Glazed.', 'Ay. My mother would have liked you.', 'That made my morning.'],
  funny: ['¡Ja! Corazón!', '(laughs) That\'s a five a.m. joke.', 'Ha! The regulars need that one.', 'Okay, corazón. Funny.', 'Ay, you!'],
  straight: ['Bueno. Go.', 'Okay, corazón.', 'Sí, sí. Work.', 'Okay. Take a donut anyway.', 'Fine. Go.'] };
REACT.lewis = { warm: ['Well, I\'ll be. Thank you.', 'That\'s kind, young officer.', 'You\'re a good one.', 'Appreciated. Truly.', 'Thank you. Not many say that.'],
  funny: ['Ha. Heard that on Birch Lane.', '(chuckles) Good one, young officer.', 'Ha! I\'ll put that in a letter.', 'Heh. Okay.', 'You\'d have done fine on a route.'],
  straight: ['Good. Simple.', 'Right.', 'That\'s the way.', 'Fair enough.', 'Good.'] };
REACT.andy = { warm: ['Thanks. Means more than I let on.', 'Appreciate that more than you know.', 'That\'s good of you. Seriously.', 'Thanks. Kids would like you.', 'Thank you.'],
  funny: ['Ha. Not bad.', '(laughs) Decent move.', 'Ha. Kids will steal that.', 'Okay. Good one.', 'Heh.'],
  straight: ['Good. One thing at a time.', 'Right.', 'Copy.', 'Good. Clean.', 'Understood.'] };
REACT.sunny = { warm: ['Thanks. Take a bag.', 'That\'s nice. Trees heard it too.', 'You\'re good people. Honest-box people.', 'Appreciate it. Grandpa would\'ve liked you.', 'Thank you. That\'s worth a bag of oranges.'],
  funny: ['Ha! Grandpa would\'ve liked that.', '(laughs) Okay.', 'Ha. Telling the co-op.', 'Good one.', 'Heh. Okay.'],
  straight: ['Okay. Fair.', 'Right.', 'Good.', 'Understood.', 'Sure.'] };
REACT.jamal = { warm: ['Ayy, thanks, officer.', 'Appreciate you, for real. Front row Saturday.', 'That\'s love. Come Saturday.', 'Thank you, officer. You got rhythm, I can tell.', 'You\'re good people. Grandma-approved.'],
  funny: ['Ayy! That\'s a hit.', '(laughs) Remix it.', 'Ha! Crowd-pleaser.', 'Okay, okay, that\'s fire.', 'Ha!'],
  straight: ['Copy.', 'Bet.', 'Okay, officer. Message received.', 'Got it.', 'Cool.'] };

// ---------- Riverside ----------
REACT.hal = { warm: ['Hm. Kind of you. River thanks you too.', 'Appreciate it. Not many listen to an old harbor master.', 'That\'s decent. Wear a jacket on the water.', 'Thank you. I\'ll log it under good days.', 'Kind words. Rare on a dock.'],
  funny: ['Heh. River\'s heard that one.', 'Ha. Dock joke. Good.', '(chuckles) My dad told that one in \'58.', 'Heh. I\'ll log that under weather.', 'Ha. Gators wouldn\'t laugh.'],
  straight: ['Good. Say it plain. Water respects plain.', 'Right. Watch the tide.', 'Copy. Wind\'s shifting.', 'That\'s the way. Like a good knot.', 'Good. Go on.'] };
REACT.bobby = { warm: ['Aw, bud. That means something today.', 'Thanks, bud. Want a hat?', 'You\'re good people, bud. My wife would\'ve said so.', 'Aw. Come back on your day off.', 'That\'s real kind, bud.'],
  funny: ['Ha! Okay, bud!', '(laughs) Write that on the bait board.', 'Ha! Even the crickets laughed.', 'You\'re a riot, bud.', 'Ha! Leonard would\'ve liked that. The gator.'],
  straight: ['All right, bud. Business.', 'Sure, bud.', 'Okay, okay. Shrimp\'ll be here.', 'Copy, bud.', 'Right. Go get \'em, bud.'] };
REACT.johnson = { warm: ['Aw, baby. You\'re sweet.', 'Mm-hmm. That\'s my officer.', 'Bless you, baby.', 'You\'re a good one. I can tell.', 'Thank you, baby. Now slow down by my school.'],
  funny: ['(laughs) Go on, baby.', 'Mm-hmm, you\'re silly.', 'Ha! Kids would love you.', 'You\'re a mess. I like it.', '(laughs) Baby, please.'],
  straight: ['Mm-hmm. That\'s right.', 'Good. Be careful out there.', 'Okay, baby. Go.', 'Mm-hmm. Business.', 'That\'s how you do it.'] };
REACT.miguel = { warm: ['Bless you, my friend.', 'That\'s kind. Come in for coffee sometime.', 'Thank you. That\'s grace, you know.', 'You have a good heart. Guard it.', 'I\'ll pray for you. You can\'t stop me.'],
  funny: ['(laughs) I\'ll use that on Sunday.', 'Ha! The Lord laughs too.', 'Good one, my friend.', '(laughs) That\'s a sin. Kidding.', 'Ha! The choir would like you.'],
  straight: ['Of course, my friend.', 'Good. Go with God.', 'Understood.', 'Be safe out there.', 'Peace, officer.'] };
REACT.sam = { warm: ['Thanks, {brother|sister}. Seriously.', 'That\'s real. Chili\'s on me Thursday.', 'Appreciate you, man.', 'You\'re good people. Cops and firefighters, right?', 'Aw. Don\'t tell the captain I got soft.'],
  funny: ['Ha! Firehouse humor. You\'re in.', '(laughs) Chili and comedy.', 'Ha! The B shift would steal that.', 'Okay, that\'s good.', 'Ha! Captain wouldn\'t laugh. I did.'],
  straight: ['Copy that.', 'Ten-four, {brother|sister}.', 'Got it. Stay staged.', 'Right. See you on scene.', 'Understood.'] };
REACT.gus = { warm: ['Thank you, {son|miss}. Real good.', 'That\'s kind. Sit a while.', 'My wife would\'ve liked you, {son|miss}.', 'Hm. Good of you, {son|miss}.', 'Thank you. Old men don\'t hear that much.'],
  funny: ['Heh. My wife told it better.', '(laughs) Okay, {son|miss}.', 'Ha. Fish didn\'t laugh. I did.', 'Heh. Pier joke. Good.', 'Ha. Sit down, funny man.'],
  straight: ['All right, {son|miss}.', 'Fair.', 'Go on, then.', 'Right, {son|miss}.', 'Good.'] };
REACT.ines = { warm: ['Gracias. You\'re sweet.', 'That\'s lovely. The dogs agree.', 'Thank you. I needed that today.', 'Aw. Bring the K-9 by.', 'You\'re kind. Animals can tell.'],
  funny: ['(laughs) Better than the sock-eating lab.', 'Ha! The techs will love that.', 'Ha! Gracias.', 'Okay, that\'s funny. Vet-school funny.', '(laughs) The beagle howled. Approval.'],
  straight: ['Okay. Clinic\'s open.', 'Understood.', 'Good. Call if you find strays.', 'Copy.', 'Right. Back to the beagle.'] };
REACT.pearl = { warm: ['Oh, honey. Come sit.', 'Aren\'t you a sweetheart.', 'Thank you, honey. Blue scarf?', 'You\'re lovely.', 'Bless your heart, honey.'],
  funny: ['(cackles) Oh, honey.', 'Ha! 1946 called.', 'You\'re a hoot.', 'Honey, you\'re funnier than the scammers.', '(laughs) Sit down.'],
  straight: ['All right, honey. Go on.', 'Mm. Business.', 'Fine, fine.', 'Very well, honey.', 'Off you go.'] };
REACT.nash = { warm: ['Thanks. Come to a game.', 'That\'s nice. That\'s not nothing.', 'Appreciate it. Field\'s yours for a minute.', 'Thanks. Dad would\'ve said you\'ve got a good arm.', 'Kind of you. Stay off the grass, though.'],
  funny: ['Ha! Dugout joke.', '(laughs) Base hit.', 'Ha! Telling the ushers.', 'Okay, seventh-inning funny.', 'Ha. Good swing.'],
  straight: ['Copy.', 'Right. Off the grass.', 'Got it.', 'Good.', 'Fair enough.'] };
REACT.roz = { warm: ['Hm. Thanks. Don\'t get used to me saying that.', 'Decent. Thank you.', 'Well. That goes in the log.', 'Thanks. Mind the third step.', 'That\'s kind. I\'m grunting. That\'s a thank-you grunt.'],
  funny: ['Ha. Okay.', '(snorts) Fine. That\'s funny.', 'Ha. Logging that under weather.', 'Lucky the herons can\'t laugh.', 'Ha. You can come back.'],
  straight: ['Right.', 'Good. Short. I like short.', 'Copy.', 'Fair.', 'Noted.'] };
REACT.cora = { warm: ['Aw! Free scoop for that.', 'You\'re sweet. Lost kids would walk right up to you.', 'Thank you! That\'s a two-scoop compliment.', 'That\'s lovely. Blue on the house.', 'Aw. You made my afternoon.'],
  funny: ['(laughs) Sprinkles joke.', 'Ha! Small scoop for that.', 'Okay, that\'s good. Waffle-cone good.', '(laughs) The kids would love that.', 'Ha! Cone-worthy.'],
  straight: ['Okay! Whistle if you need me.', 'Got it.', 'Sure thing.', 'Okay. Cart\'s here if you need it.', 'Understood.'] };
REACT.eli = { warm: ['Thanks. That means something on this river.', 'Appreciate that. Wear a jacket.', 'That\'s kind. Really.', 'Thanks. You get it.', 'Thank you. Take a canoe sometime.'],
  funny: ['Ha. Jacket on, though.', '(laughs) Okay.', 'Ha. Good one. Buckle up.', 'Heh. Okay.', 'Ha! Tell that to the tourists.'],
  straight: ['Good. Safety first.', 'Right.', 'Copy.', 'Good. Jacket.', 'Understood.'] };
REACT.toby = { warm: ['Aw, thanks! That\'s nice.', 'That\'s the best thing anybody\'s said on my route.', 'Thanks! The old carrier who trained me would be proud.', 'Oh, hey. Thanks.', 'Aw. You\'re nice. Pickles still hates me, though.'],
  funny: ['Ha! Okay!', '(laughs) Telling the route.', 'Ha! Mail joke.', 'Okay, that\'s good. Return to sender? Never.', 'Ha! Postage paid.'],
  straight: ['Copy! Okay!', 'Got it.', 'Okay. Mail first.', 'Right!', 'Sure thing!'] };

// ---------- Industrial ----------
REACT.gerald = { warm: ['Thanks. Logging that under nice.', 'Appreciate it. Signed and dated.', 'That\'s kind. Gerald the forklift agrees.', 'Thanks. Nobody thanks the clipboard guy.', 'That\'s decent of you. On the record.'],
  funny: ['Ha! Clipboard-worthy.', '(laughs) Gerald liked that. The forklift.', 'Ha! Dock crew won\'t get it. I do.', 'Logging that as funny.', 'Ha. Count\'s off by one joke.'],
  straight: ['Good. Concise. Like a manifest.', 'Noted.', 'Logged.', 'Right. Sign the visitor log on your way out.', 'Correct.'] };
REACT.rusty = { warm: ['Thanks. \'Preciate that.', 'That\'s decent. Want a T-shirt?', 'Aw, quit it. Thanks, though.', 'You\'re all right, officer.', 'Thanks. Not many say that in a scrapyard.'],
  funny: ['Ha! Scrapyard gold.', '(laughs) T-shirt material.', 'Ha! Snitch-pile funny.', 'Okay, that\'s worth its weight.', 'Ha. Rusty approves.'],
  straight: ['Fair.', 'Right. ID and receipts.', 'Good.', 'Copy.', 'All right, then.'] };
REACT.dee = { warm: ['Aw, honey. Thank you kindly.', 'Bless you, honey.', 'That\'s sweet, sugar. Diesel thanks you.', 'Honey, you\'re a keeper.', 'Aw. You\'d do fine on the road.'],
  funny: ['Ha! Breaker breaker!', '(laughs) Ten-four, comedian.', 'Ha! Channel nineteen material.', 'Honey, that\'s a truck-stop classic.', 'Ha! Diesel wagged.'],
  straight: ['Ten-four, honey.', 'Copy that, sugar.', 'Roger.', 'All right, honey. Back on the road.', 'Understood.'] };
REACT.carl = { warm: ['Thanks. Nights get long.', 'Appreciate that. Real nice.', 'That\'s kind. Made my shift.', 'Thanks. Nice to hear from a face, not a camera.', 'That\'s good of you. I\'ll tell my wife.'],
  funny: ['(laughs) Telling the raccoons.', 'Ha! Night-shift funny.', 'Okay, that woke me up.', 'Ha! Good one.', '(laughs) Three a.m. funny.'],
  straight: ['Right. I\'ll check the doors.', 'Copy. Twice.', 'Understood.', 'Okay. I\'ll call if anything moves.', 'Good.'] };
REACT.shonda = { warm: ['Thank you, baby. Mama\'s smiling.', 'Aw, sugar.', 'You\'re a sweet one.', 'That goes in the good bin, baby.', 'Thank you. Means more than nickels.'],
  funny: ['(laughs) Recyclable!', 'Ha! Mama would\'ve laughed.', 'Ha! Crusher liked it.', 'Baby, that\'s good.', '(laughs) Nickel joke.'],
  straight: ['Okay, baby.', 'Understood, sugar.', 'Right. ID and thumbprint.', 'Fair.', 'All right.'] };
REACT.lupe = { warm: ['Ay, gracias, {mijo|mija}. Eat.', 'You\'re a good one. Extra rice.', 'Ay, {mijo|mija}. My grandmother would like you.', 'Thank you. Sit, sit.', 'Ay. That\'s sweet. Tamale?'],
  funny: ['(laughs) Ay, {mijo|mija}.', 'Ha! The drivers would steal that.', 'Ay, you\'re bad. Extra rice.', '(laughs) Okay, {mijo|mija}, okay. Sit.', 'Ha! Since \'74, best joke.'],
  straight: ['Bueno. Eat first.', 'Okay, {mijo|mija}.', 'Sí. Go.', 'Fine. Corner table\'s yours.', 'Okay. Number four?'] };
REACT.tess = { warm: ['Thanks. Grandma would\'ve liked you.', 'That\'s kind. Stay off the tracks.', 'Appreciate it. Three short blasts for you.', 'Thanks. That coupled.', 'Thank you. Means something.'],
  funny: ['Ha! Yard crew\'ll pretend to get it.', '(laughs) Okay, that coupled.', 'Ha! Signal\'s green.', 'Good one.', 'Ha! Caboose of a joke.'],
  straight: ['Copy. Behind the line.', 'Right.', 'Good. Clear.', 'Understood.', 'Signal received.'] };
REACT.hector = { warm: ['Thank you, {mijo|mija}. Mask down next time.', 'That\'s kind. Come Saturday.', 'You\'re a good one. Steady hands.', 'Thank you. My son used to say that.', 'Appreciate you, {mijo|mija}.'],
  funny: ['(laughs) Good bead.', 'Ha! Telling the garage kids.', 'Ha. Welded tight.', '(laughs) Okay, {mijo|mija}.', 'Ha! Sparks.'],
  straight: ['Good. Straight weld.', 'Right.', 'Good. Clean.', 'Understood.', 'Fair.'] };
REACT.ivy = { warm: ['Thank you. Sweeter than clover.', 'That\'s kind. Have some honey.', 'Thank you. The bees thank you too.', 'That\'s lovely.', 'Aw. You\'d be calm with bees.'],
  funny: ['(laughs) Honey of a joke.', 'Ha! Queen bee approves.', 'Ha! The hive buzzed.', '(laughs) Okay.', 'Ha! Sticky funny.'],
  straight: ['Okay. Move slow.', 'Understood.', 'Right.', 'Calm and clear. Good.', 'Fine.'] };
REACT.wanda = { warm: ['Thank you. That\'s sweet.', 'That\'s kind. Noted in my notebook.', 'Oh. Thank you.', 'You\'re a rare one.', 'Thank you. You\'d be good at birding.'],
  funny: ['(snorts) Notebook. Officer, humorous.', 'Ha! Rare sighting.', 'Ha! Owls would hoot.', '(laughs) Life-list joke.', 'Ha. Okay.'],
  straight: ['Shh. Noted.', 'Good. Quiet.', 'Right.', 'Logged.', 'Fine.'] };
REACT.pat = { warm: ['Thanks. Copy. Appreciated.', 'That\'s kind. Over.', 'Ten-four. Thank you.', 'Appreciate that. Drivers would too.', 'Thanks. Tell Velvet I said hi.'],
  funny: ['Ha! Ten-four, comedian.', '(laughs) Copy that.', 'Ha! Putting it out to forty trucks.', 'Ha! Logged.', 'Copy. Funny.'],
  straight: ['Copy.', 'Ten-four.', 'Roger.', 'Affirmative.', 'Understood. Over.'] };
REACT.lou = { warm: ['Thanks. Check your tires.', 'Appreciate that. Bring the car in.', 'That\'s decent of you.', 'Thanks. Nobody thanks the mechanic.', 'Good of you.'],
  funny: ['Heh. Torque that down.', 'Ha! Telling the bay.', '(laughs) Okay.', 'Heh. Good one. Lugnut the shop cat agrees.', 'Ha. Brakes are funnier.'],
  straight: ['Good.', 'Right.', 'Copy.', 'Fair.', 'Okay.'] };

// ---------- Courthouse ----------
REACT.moore = { warm: ['Thank you. Let the record reflect it.', 'That\'s kind. I\'ll buy fewer tissues today.', 'Appreciated, officer. Truly.', 'You stood up for the judge. Now this. Good person.', 'Thank you. Courtroom four doesn\'t get much of that.'],
  funny: ['(laughs) Bailiff\'s ruling: funny.', 'Ha! Order. Order. That was good.', 'Let the record show I laughed.', '(chuckles) The jury would\'ve liked that.', 'Ha! All rise for that one.'],
  straight: ['Good. That\'s testimony.', 'Noted for the record.', 'Proceed.', 'Short and true. Good.', 'Very well.'] };
REACT.barnes = { warm: ['That\'s gracious. Stipulated.', 'Thank you, officer. Off the record, I mean it.', 'Kind. I\'d never say that in court.', 'Appreciated. Don\'t let Ruiz the DA hear.', 'Thank you. Rare from your side.'],
  funny: ['(laughs) Objection. Funny.', 'Ha. I\'ll allow it.', 'Admissible.', 'Ha! The jury would love you.', '(laughs) Move to strike. No, keep it.'],
  straight: ['Good answer. Short.', 'Precise. I couldn\'t cross that.', 'Correct.', 'Noted.', 'That\'s how you testify.'] };
REACT.ray = { warm: ['Thanks, boss. Means a lot.', 'Appreciate it, boss. Take a card.', 'That\'s love, boss.', 'You\'re good people, boss.', 'Thanks. My brother would like you.'],
  funny: ['Ha! That one\'s free, boss.', '(laughs) No bond on that.', 'Ha! Business-card funny.', 'Okay, boss, okay.', 'Ha! Saved by the bell.'],
  straight: ['Copy, boss.', 'Got it, boss.', 'Right, boss.', 'Understood, boss.', 'Okay, boss.'] };
REACT.hattie = { warm: ['Thank you, honey. In triplicate.', 'Aw, honey. Received.', 'That\'s sweet. Filed.', 'You\'re a nice one, honey.', 'Thank you. Stamped and approved.'],
  funny: ['(laughs) Received, honey.', 'Ha! Approved.', 'Ha! Stamped funny.', '(laughs) Not 5:01 funny.', 'Ha! Filed under jokes.'],
  straight: ['Good. Spelled right?', 'Noted, honey.', 'Correct.', 'Filed.', 'Approved.'] };
REACT.ramos = { warm: ['Thanks. Means something on a long transport day.', 'Appreciate it. Search your seat.', 'That\'s decent. Really.', 'Thanks. My kids would want your autograph.', 'Good of you.'],
  funny: ['Ha. Transport-approved.', '(laughs) Sally port funny.', 'Ha! Telling the next prisoner.', 'Heh.', 'Ha. Searched that joke.'],
  straight: ['Good. By the book.', 'Right.', 'Copy.', 'Good. Every time.', 'Understood.'] };
REACT.alvarez = { warm: ['That\'s gracious, officer.', 'Thank you. That is very decent.', 'Appreciated. My clerks would agree.', 'Kind. Truly.', 'Thank you. So noted.'],
  funny: ['(laughs) The motion to laugh is granted.', 'Ha. Thirty-two years, never heard that.', 'The record will reflect a laugh.', '(chuckles) Overruled. No, sustained.', 'Ha. Good one, counsel. Officer.'],
  straight: ['Good. Fact, not conclusion.', 'Precisely.', 'Well put.', 'Correct.', 'That\'s the testimony I like.'] };
REACT.nico = { warm: ['Aw! Shot on the house.', 'That\'s sweet! Latte heart.', 'Thank you! You made my rush.', 'Aw. You\'re my favorite customer.', 'Thanks! You get a free shot. Of espresso.'],
  funny: ['Ha! Double-shot joke.', '(laughs) Extra foam.', 'Ha! Writing it on a cup.', 'Okay, latte-level funny.', 'Ha! Espresso funny.'],
  straight: ['Got it!', 'Just coffee energy. Respect.', 'Okay!', 'Copy.', 'Understood!'] };
REACT.greer = { warm: ['Thank you. Let the record show.', 'That\'s lovely. Typed it in my heart.', 'Thank you. Verbatim.', 'Kind. I\'ll type that in my head.', 'Thank you. Not many speak slowly enough to say it.'],
  funny: ['(laughs) Off the record.', 'Ha! Typing that.', 'Ha! Transcript-worthy.', '(laughs) Two hundred words of funny.', 'Ha. Verbatim.'],
  straight: ['Clear. Good.', 'Every word.', 'Noted.', 'Good. Slow and clear.', 'Correct.'] };
REACT.felix = { warm: ['Thank you. I\'d notarize it.', 'That\'s thoughtful.', 'Kind. Witnessed.', 'Thank you. Truly.', 'That\'s decent. Sealed.'],
  funny: ['(laughs) Notarized.', 'Ha! Sealed and stamped.', 'Ha! Witnessed funny.', '(laughs) Page forty.', 'Ha. Valid.'],
  straight: ['Verified.', 'Good.', 'Correct.', 'Noted.', 'In order.'] };
REACT.ada = { warm: ['Thank you. Filed under kind.', 'That\'s lovely. Good file.', 'Thank you. Noted in the margin.', 'You\'d do well in an archive.', 'Kind words. Rare down here.'],
  funny: ['(laughs) Filed under H.', 'Ha! Archival quality.', 'Ha! Cross-referenced as funny.', '(laughs) 1887 never heard that.', 'Ha. Indexed.'],
  straight: ['Correct.', 'Good. Precise.', 'Noted.', 'Filed.', 'In order.'] };
REACT.booker = { warm: ['Thank you, {son|miss}. At ease.', 'Appreciated, {son|miss}.', 'Kind of you, {son|miss}.', 'Good man.', 'Thank you. The wall thanks you.'],
  funny: ['(chuckles) Good one, {son|miss}.', 'Ha. Barracks joke.', 'Ha. The guys on the wall would laugh.', 'Heh. Stand easy.', '(chuckles) As you were.'],
  straight: ['Good. Like a soldier.', 'Roger.', '{Yes, sir. I mean, son|Yes, ma\'am. I mean, miss}.', 'Squared away.', 'Good.'] };

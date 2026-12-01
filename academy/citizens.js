// A resident with a question (citizen contacts): who they are shapes how they open, and your three answers answer that
// opening, not a script (owner's call, 2026-12-01: call and response, plain talk, no references the player wouldn't
// get). Each opening has a welcoming answer (w), a brief one (b) and a brush-off (r: it costs trust, as before). The
// last line of every answer leads into their question.
export const CIT = {
  teacher: [
    { a: 'Excuse me, officer. Thirty-one years teaching civics, and I still get things wrong. May I check one with you?', w: ['Of course. I\'d like to hear it.', 'Wonderful. My students used to ask me this, and now I ask you:'], b: ['Sure. Quick one, though.', 'I\'ll be brief. Teachers can be brief when we have to:'], r: ['I\'m not a civics class.', 'No. Clearly not. Never mind.'] },
    { a: 'Officer, my grandson asked me something at dinner and I didn\'t know. That never used to happen.', w: ['Let\'s figure it out together.', 'Thank you. He\'s ten and he thinks I know everything. Here it is:'], b: ['Go ahead, I\'ve got a minute.', 'Bless you. Here it is:'], r: ['Ask your grandson\'s teacher.', 'I was his teacher. Once. Never mind.'] },
    { a: 'I don\'t want to take up your time. It\'s a small thing that\'s been bothering me.', w: ['Small things are worth asking about.', 'That\'s kind. All right, here it is:'], b: ['If it\'s small, I can help quick.', 'Small and quick. Here:'], r: ['Then maybe let it go.', 'I suppose I will. Good day.'] },
    { a: 'You look young. I mean that as a compliment. Can I ask you something?', w: ['Thanks. Ask away.', 'Good. Young people explain things better. Here:'], b: ['Sure. What is it?', 'Here it is:'], r: ['I get that a lot. I\'m busy.', 'Of course. Excuse me.'] },
    { a: 'I read the paper every morning, and some days it confuses me more than it helps.', w: ['Let me see if I can clear it up.', 'Oh, good. This one has been bothering me since Tuesday:'], b: ['What was the confusing part?', 'This:'], r: ['The paper\'s not my department.', 'I see. I\'ll ask the paper, then.'] }
  ],
  mail: [
    { a: 'Officer. I carried mail on these streets for thirty years. Still have questions.', w: ['Then you know these streets better than I do.', 'Ha. Probably. Here\'s my question:'], b: ['What\'s the question?', 'Straight to it. I like that. Here:'], r: ['I\'m on my way somewhere.', 'Everybody is. Go on, then.'] },
    { a: 'You mind if I ask you something? The fellas at the barbershop can\'t agree.', w: ['Happy to settle it.', 'Good. Settle it and I\'ll tell them a cop said so:'], b: ['Sure, one question.', 'One\'s all I need:'], r: ['I don\'t do barbershop arguments.', 'Your loss. They\'re good arguments.'] },
    { a: 'Hold on a second, officer. These knees don\'t move fast.', w: ['Take your time. I\'ll wait.', 'Thank you. Now, what I wanted to ask:'], b: ['No rush. What\'s up?', 'Here it is:'], r: ['I really can\'t wait long.', 'Then I won\'t make you. Go on.'] },
    { a: 'I used to know every officer on this beat by name. Now I don\'t know any of you.', w: ['Well, now you know one. What\'s on your mind?', 'That\'s a start. Here\'s what I wanted to know:'], b: ['What can I help with?', 'Just this:'], r: ['There\'s a lot of us now.', 'I can see that. Too many to bother learning, I guess.'] },
    { a: 'My wife sent me out here to ask you. She says I won\'t, otherwise.', w: ['Then let\'s make her happy.', 'She\'ll be thrilled. Here it is:'], b: ['Go ahead.', 'Here:'], r: ['Tell her to call the station.', 'She\'s going to love hearing that.'] }
  ],
  resident: [
    { a: 'Excuse me, officer? Quick question about something I read.', w: ['Sure. What did you read?', 'Okay, so:'], b: ['Sure, but I\'ve only got a minute.', 'I\'ll be quick:'], r: ['I\'m busy. Call the non-emergency line.', 'Wow. Okay. I\'ll ask somebody else, I guess.'] },
    { a: 'Officer, can I ask you something? My cousin says one thing, my neighbor says another.', w: ['Let\'s hear both sides.', 'Okay. So here\'s the thing they\'re arguing about:'], b: ['Who\'s right? Let\'s find out.', 'This:'], r: ['I don\'t do family arguments.', 'It\'s not even family. It\'s my neighbor. Forget it.'] },
    { a: 'Hi! Settle a bet for me?', w: ['Happy to. What\'s the bet?', 'Okay, five dollars rides on this:'], b: ['Quick one, sure.', 'Here:'], r: ['I don\'t settle bets.', 'Okay, okay. Sorry.'] },
    { a: 'I\'ve walked past you three times trying to work up the nerve to ask this.', w: ['Glad you did. What is it?', 'Okay. Deep breath. Here:'], b: ['Ask away.', 'Here it is:'], r: ['Fourth time\'s the charm, maybe.', 'Okay. Wow. Never mind.'] },
    { a: 'This is going to sound silly, but I really don\'t know the answer.', w: ['Not silly at all. Go ahead.', 'Thank you. Okay:'], b: ['Try me.', 'Here:'], r: ['It probably is silly.', 'Great. Thanks a lot.'] }
  ],
  owner: [
    { a: 'Officer, got a second? I run the shop on the corner. Something I\'ve been wondering about.', w: ['Sure. How\'s business?', 'Slow, honestly. Which is why I\'ve had time to wonder about this:'], b: ['Okay. What do you want to know?', 'Here it is:'], r: ['Call the business line.', 'Right. Business line. Thanks.'] },
    { a: 'You\'re the new one, right? I like to know who\'s working my block. Can I ask you something?', w: ['I am. Nice to meet you. Go ahead.', 'Nice to meet you too. Here\'s what I\'ve been wondering:'], b: ['Sure, quickly.', 'Quickly, then:'], r: ['I\'m not here to make friends.', 'I can tell. Have a good one.'] },
    { a: 'My employees keep asking me things I don\'t know. Now I\'m asking you.', w: ['Smart. Let\'s get you an answer.', 'Good. Here\'s the one they asked this morning:'], b: ['What did they ask?', 'This:'], r: ['Tell them to look it up.', 'They did. That\'s why they\'re confused.'] },
    { a: 'I want to get this right for my customers. Can I check something with you?', w: ['I\'d be glad to help.', 'Thank you. Here it is:'], b: ['Sure. Go ahead.', 'Here:'], r: ['Your customers aren\'t my problem.', 'Until they are. Have a nice day.'] },
    { a: 'You want a coffee? On the house. And a question, if you have time.', w: ['I\'ll take the question. Thanks for the offer.', 'Good. Here it is:'], b: ['No coffee, but ask away.', 'Fair. Here:'], r: ['I don\'t take free coffee or questions.', 'Okay. Strict. Got it.'] }
  ],
  commuter: [
    { a: 'Officer! Sorry, I\'ve got a bus in four minutes, but I have to ask you something.', w: ['Then let\'s be quick. Go.', 'Okay, fast:'], b: ['Four minutes. Go.', 'Here:'], r: ['Then you\'d better catch it.', 'Thanks. Super helpful.'] },
    { a: 'I drive through here every day and there\'s one thing I\'ve never understood.', w: ['I\'ll try to clear it up.', 'Great. Here it is:'], b: ['What is it?', 'This:'], r: ['I\'m not a driving instructor.', 'Clearly. Forget it.'] },
    { a: 'Hey, quick one. My coworker swears she\'s right about something and I need backup.', w: ['Let\'s see who\'s right.', 'Okay, here\'s what she said:'], b: ['Sure. What\'s the argument?', 'Here it is:'], r: ['Not getting in the middle of that.', 'Coward. I mean, okay. Fine.'] },
    { a: 'I almost didn\'t stop. Everyone just walks past you guys. But I have a question.', w: ['I\'m glad you stopped.', 'Me too, I think. Okay:'], b: ['Sure. What\'s up?', 'Here:'], r: ['You could\'ve kept walking.', 'Yeah. Next time I will.'] },
    { a: 'Can I ask you something real quick? I\'ve been wondering since this morning.', w: ['Sure. Let\'s hear it.', 'Okay, here:'], b: ['Real quick, sure.', 'Here:'], r: ['Since this morning? It can wait.', 'Wow. Okay.'] }
  ],
  student: [
    { a: 'Hi! I\'m in a criminal justice class. Can I ask you something for real, not from the book?', w: ['Sure. I like that kind of question.', 'Okay, so the book says one thing, but:'], b: ['Sure. Quick.', 'Okay:'], r: ['Ask your professor.', 'I did. He said ask a cop. Never mind.'] },
    { a: 'Okay, this is kind of a weird question. Is that okay?', w: ['Weird questions are the good ones.', 'Okay. Here:'], b: ['Go on, I\'m listening.', 'Here:'], r: ['Depends how weird.', 'Never mind. Forget it.'] },
    { a: 'My roommate and I argued about this for like an hour last night.', w: ['An hour? Okay, I have to hear this.', 'Right? Okay, here it is:'], b: ['What was it?', 'This:'], r: ['Sounds like a roommate problem.', 'It is. That\'s why I\'m asking you. Ugh, fine.'] },
    { a: 'I\'m thinking about applying to the academy. Can I ask you something first?', w: ['Absolutely. Ask me anything.', 'Okay, cool. So:'], b: ['Sure. One question.', 'Okay, one:'], r: ['Read the website.', 'I did. It didn\'t answer this. Okay.'] },
    { a: 'Sorry, I know you\'re working. I just wanted to ask one thing.', w: ['I\'m working, but I\'ve got time for this.', 'Thanks! Okay:'], b: ['One thing. Go.', 'Okay:'], r: ['I am working.', 'Right. Sorry. Bye.'] }
  ]
};

// street life: the musician on Founders Plaza and the taco truck. Each opens five ways, and your three answers keep
// their old meaning (the musician: tip, request, the 2200 noise rule; the truck: pay anyway, take it free, decline)
// but answer what was just said.
export const BUSK = [
  { a: 'Officer! Any requests? I know three songs and one of them is the academy fight song. There is no academy fight song. I made one up.', tip: ['Drop a dollar in the case for the fight song', 'A patron of the arts! This one\'s for you. Verse one: "Polish your boots."'], req: ['"Play one of the other two."', 'A critic. Fine. Song number two, coming up. It\'s also about boots.'], rule: ['"Wrap it up before 2200, okay? Noise rule."', 'Fair. I\'ll finish the fight song by ten. Promise.'] },
  { a: 'Evening, officer. This next one is called "Ode to the Gig Line."', tip: ['Drop a dollar in the case', 'A patron! The gig line thanks you. Straight as an arrow.'], req: ['"Anything but the PT playlist."', 'A cadet of taste. No push-ups in this one.'], rule: ['"Quiet down after 2200, okay?"', 'The ode will end gently at ten. Like a good shift.'] },
  { a: 'You came back! The crowd is you. You\'re the crowd tonight.', tip: ['Toss a dollar to the crowd\'s favorite', 'The crowd tips! The crowd is generous! This one\'s called "Thank You, Crowd."'], req: ['"Play something slow. It\'s been a long one."', 'Slow it is. This one\'s for anybody who had a long shift.'], rule: ['"Crowd of one, but the noise rule still counts at 2200."', 'Even for an audience of one. Ten o\'clock. I know.'] },
  { a: 'Officer, I wrote a new verse about your partner. Want to hear it? It rhymes "sergeant" with "urgent."', tip: ['Drop a dollar for the verse', 'Paid in full! "Sergeant, so urgent, the paperwork\'s emergent." I\'m still working on it.'], req: ['"Please don\'t sing that one to my sergeant."', 'Your secret\'s safe. I\'ll play the one about pelicans instead.'], rule: ['"Finish the verse before 2200."', 'Done by ten. The verse needs the rest anyway.'] },
  { a: 'My hands are cold, the guitar\'s out of tune, and you\'re my first customer of the night. How\'s your shift?', tip: ['Drop a dollar in the case and wish him luck', 'Luck and a dollar! Best combination. This one\'s warm, for cold hands.'], req: ['"Long. Play something to make it shorter."', 'One shift-shortening song, coming right up. It\'s three minutes. Sorry.'], rule: ['"Fine so far. Keep it down after 2200."', 'Ten o\'clock. My fingers will quit before then anyway.'] }
];
export const TRUCK = [
  { a: 'Officer! First taco is on the house.', pay: ['"Thank you, but I\'ll pay. Rules."', 'Ha! Okay, okay. Extra salsa for the honest one.'], free: ['"Thank you. I\'ll take it."', 'Enjoy! Tell your friends.'], no: ['"Can\'t stop. On a call schedule."', 'Next time, then. I\'m here all week.'] },
  { a: 'Hungry? You look hungry. Cadets always look hungry.', pay: ['"Starving. I\'ll pay for two."', 'Two tacos, paid in full. Respect.'], free: ['"Is it that obvious? Yes, please."', 'It\'s very obvious. Here. On me.'], no: ['"Hungry, but working. Later."', 'Later, then. I\'ll save you a seat. I don\'t have seats.'] },
  { a: 'You again! The usual? I don\'t know your usual. Pick one and it\'s your usual.', pay: ['"Carne asada. And I\'m paying, so it counts."', 'Carne asada it is. Paid. Now it\'s official.'], free: ['"Surprise me."', 'Surprise taco! No charge for surprises.'], no: ['"Not today. Save the usual for next time."', 'I\'ll remember. I won\'t, but I\'ll try.'] },
  { a: 'My last cop customer tipped in quarters. Please be better than that.', pay: ['"I\'ll pay in dollars. Full price."', 'A hero! Dollars! Extra lime for you.'], free: ['"What if I don\'t pay at all?"', 'Then you\'re my guest. Just this once. Don\'t tell the guy with the quarters.'], no: ['"No taco today. But I won\'t tip in quarters next time."', 'I\'ll hold you to that.'] },
  { a: 'Rain or shine, the truck is open. Today it\'s shine. Taco?', pay: ['"Shine deserves a taco. I\'m paying."', 'Sunshine and honesty. Good day for both.'], free: ['"If you\'re offering."', 'Always offering. Here you go.'], no: ['"Can\'t. Busy shift. Enjoy the sun."', 'I will. You enjoy the shift. Sort of.'] }
];

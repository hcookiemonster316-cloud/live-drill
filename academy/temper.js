// Everyone is someone (owner's call, 2026-11-28: "Each character should have their own unique personality. They can
// have similarities but everyone is different from each other in one way or another"). The story's characters each
// have their own voice (voices.js, people2.js, friends*.js). The people the city generates (shopkeepers, clerks,
// neighbors) used to share one voice; now each one gets a temperament, and the temperament decides how they greet
// you, react when you explain something, tell you about themselves and say goodbye. Twelve temperaments, crossed with
// their job lines, so two neighbors on one block rarely sound alike.
// Loop: the city remembers (people feel like people). Reads the generated person (npcgen.js); feeds conversation
// (game.js talk: greeting, quiz reactions, "what's your story", goodbye).
// p: praise when you get it right · r: right on a second try · a: about themselves · hi: how it's going · bye: goodbye
export const TEMPERS = {
  chatty: { name: 'Chatty', hi: ['Oh, good, someone to talk to. Did you hear about the parking meters? Never mind, long story.', 'Busy! Good busy. Mostly. Ask me tomorrow.'],
    p: ['Oh, that\'s so interesting. I\'m telling everyone.', 'See, now I learned something, and I\'m going to repeat it at dinner.'], r: ['Oh, I see it now. I talk too much to listen sometimes.'],
    a: ['I\'ve worked here eight years. Before that I sold vacuums. Before that, don\'t ask.', 'My cousin says I could talk to a wall. The wall has never complained.'], bye: ['Okay, go, go, you\'re busy. Come back and I\'ll tell you the rest.', 'Bye! Oh, wait, one more thing. No, never mind. Bye!'] },
  gruff: { name: 'Gruff', hi: ['Fine.', 'Could be worse. Has been.'],
    p: ['Huh. Right.', 'Yeah. Makes sense.'], r: ['Okay. Got it now.'],
    a: ['Been here a long time. Don\'t plan on leaving.', 'I keep my head down. Works for me.'], bye: ['Yep.', 'Be careful. Or don\'t. Your call.'] },
  shy: { name: 'Shy', hi: ['Oh. Um. Hi. It\'s going okay, I think.', 'Fine, thanks. Sorry. You probably have real things to do.'],
    p: ['Oh. That makes sense. Thank you for explaining.', 'Okay. I wouldn\'t have asked, but I\'m glad I know.'], r: ['Oh, I see. Sorry, I was nervous.'],
    a: ['I don\'t usually talk to police. Not because of anything. I just don\'t talk much.', 'I draw, mostly. On receipts. Don\'t tell my manager.'], bye: ['Okay. Bye. Thanks for talking to me.', 'Um, be safe.'] },
  cheerful: { name: 'Cheerful', hi: ['Great! It\'s a beautiful day. Well, it\'s a day. I\'m choosing beautiful.', 'Wonderful, thanks for asking! Nobody asks.'],
    p: ['Oh, that\'s wonderful to know!', 'You explain things so nicely. Gold star.'], r: ['Ah, there it is. We got there together.'],
    a: ['I moved here for the weather and stayed for the people. Mostly the weather.', 'Every morning I say hi to everybody on this block. Some of them even say hi back now.'], bye: ['Have the best day, officer!', 'Bye now! Stay sunny!'] },
  worrier: { name: 'Worrier', hi: ['Okay, I think. Is something wrong? Did something happen?', 'I\'m fine. Is it supposed to rain? It looks like rain.'],
    p: ['Oh, thank goodness. I was worried about that.', 'Okay. Okay, good. That helps a lot.'], r: ['Oh, okay. I panicked for a second there.'],
    a: ['I check my stove twice before I leave. Sometimes three times. It\'s fine. It\'s fine.', 'I keep a flashlight in every room. You never know.'], bye: ['Be careful out there, okay? Really careful.', 'Text someone when you get home. Seriously.'] },
  dry: { name: 'Deadpan', hi: ['Living the dream. Somebody\'s dream, anyway.', 'It\'s going. Slowly, but it\'s going.'],
    p: ['Great. Now I\'m informed. Terrifying.', 'Huh. Learned something. Don\'t let it get around.'], r: ['There it is. Took us a minute.'],
    a: ['I\'ve worked here so long the plants have seniority.', 'I had a five-year plan. It\'s been eleven years.'], bye: ['Go fight crime, or whatever.', 'Try not to get rained on. Or arrested.'] },
  formal: { name: 'Formal', hi: ['Quite well, thank you, officer. And yourself?', 'Very well. Thank you for stopping in.'],
    p: ['I appreciate the explanation. Most informative.', 'Thank you. That is good to know.'], r: ['I see. Thank you for your patience.'],
    a: ['I have kept this establishment in good order for many years.', 'My late husband always said to keep the books balanced and the windows clean. I have.'], bye: ['Good day to you, officer.', 'Thank you for your service. Truly.'] },
  nosy: { name: 'Nosy', hi: ['Oh, I\'m fine. But did you see who parked in front of the bakery this morning?', 'Good, good. Say, what\'s going on over on Elm? I saw lights.'],
    p: ['Ooh. I\'m going to remember that one.', 'Interesting. Very interesting.'], r: ['Oh, now I get it. I was thinking about something else.'],
    a: ['I don\'t gossip. I share. There\'s a difference.', 'If anything happens on this street, I know about it before it happens.'], bye: ['If you need to know anything, and I mean anything, you know where I am.', 'Bye, hon. Tell me how it turns out.'] },
  tired: { name: 'Worn out', hi: ['Double shift. Ask me after coffee number four.', 'I\'m upright. That counts.'],
    p: ['Okay. Good to know. I\'ll remember it after I sleep.', 'Thanks. That actually helps.'], r: ['Sorry. My brain\'s running on fumes.'],
    a: ['Two jobs and a kid. I sleep on Tuesdays.', 'I used to have hobbies. Now I have overtime.'], bye: ['Stay safe. And sleep, if you can. One of us should.', 'Later. I need to sit down.'] },
  proud: { name: 'Proud', hi: ['Great. Best on the block, as usual.', 'Couldn\'t be better. Look at this place. Spotless.'],
    p: ['Good. I like people who know their stuff.', 'Right. I knew that, mostly.'], r: ['Okay. I\'d have gotten there.'],
    a: ['Built this up from nothing. Every shelf, every sign.', 'Three generations. My grandfather started with a cart.'], bye: ['Tell your sergeant this place is the best. Because it is.', 'Come back. Bring friends.'] },
  oldtimer: { name: 'Old-timer', hi: ['Oh, about the same as 1974. Hot.', 'Fine, fine. Back in my day, cops walked. You\'re walking. Good.'],
    p: ['That\'s right. Some things don\'t change.', 'Good. You sound like the old sergeant on this beat.'], r: ['There you go. Slow is fine. Slow is smart.'],
    a: ['I\'ve seen this street change four times. The pigeons are the same, though.', 'There used to be a movie theater right there. Ten cents a ticket.'], bye: ['You remind me of somebody. Good somebody.', 'Take your time out there. Nobody wins a race to trouble.'] },
  hustler: { name: 'Always selling', hi: ['Great! You need anything? I can get you a deal on almost anything.', 'Business is good. Business is always good. Ask me why.'],
    p: ['Smart. You\'d be good in sales.', 'Right, right. Knowledge is money. Remember I said that.'], r: ['There you go. Closed the deal.'],
    a: ['I\'ve got three side gigs and a business card for each.', 'I sold my first thing at nine. A rock. Painted. Made a dollar.'], bye: ['Here, take a card. Take two. Give one to a friend.', 'Tell people I sent you. Wait, reverse that.'] }
};
export const TEMPER_KEYS = Object.keys(TEMPERS);

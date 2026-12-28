// A spaced line comes back changed (owner rule 2026-12-27: "a repeat that does come back comes back changed ... never
// word for word"). game.js's rndS keeps each list's history in the save; the second time a line is picked it plays the
// first variant here, the third time the second, then the line itself again. Same speaker, same want, other words.
// Loaded after boot (lazy): until it arrives a line simply plays as written.
export const LV = {
  // a wrong answer (CORRECT): bad news slow, never a scold
  'No. Look at your notes.': ['No. That one\'s in your notes.', 'Not that. Your notes have it.'],
  'Close, but no.': ['Close. Still no.', 'Near it. Not it.'],
  'Not quite. Write that one down.': ['Not quite. That one goes in the notebook.', 'Almost. Put that one on a card.'],
  'Hm. No.': ['Mm. No.', 'Hm. Not that one.'],
  'Well, no. Check the book on that.': ['Well... no. The book says otherwise.', 'Well, no. Look that one up tonight.'],
  // after a wrong answer on a call (AFTER_NO)
  'Shake it off. We\'re still working.': ['Shake it off. Still a shift to run.', 'Let it go. We\'re not done out here.'],
  'Okay. Breathe. Next thing.': ['Okay. Breathe. Eyes on the next one.', 'Breathe. Then the next thing.'],
  'You\'ll remember that one. Let\'s keep going.': ['That one\'ll stick now. Keep going.', 'You won\'t miss that one twice. Come on.'],
  'Happens to everybody once. Don\'t let it happen twice.': ['Everybody misses that once. Once.', 'Everybody gets that one wrong one time. Make this yours.'],
  // a decision that went wrong (ACT_NO)
  'That one got away from us.': ['That one slipped.', 'We lost that one.'],
  'Okay. Next time.': ['Okay. Next one.', 'Alright. Next time, then.'],
  'Okay. Learn from that one.': ['Okay. That one teaches.', 'Alright. Take something from that.'],
  'That\'s on us.': ['That one\'s ours.', 'We own that one.'],
  'We\'ll do that one again.': ['We\'ll run that one back.', 'That one gets another go.'],
  // the crowd after a clean call (CHEER_LINES)
  'That\'s how it\'s done.': ['That\'s how you do it.', 'See, that\'s how it\'s done.'],
  'Thank you, officer.': ['Thanks, officer.', 'Officer. Thank you.'],
  'See? Told you they\'d come.': ['Told you. They always come.', 'See? They came.'],
  'Good job out here.': ['Good work out here.', 'That was good to see.'],
  'Appreciate y\'all.': ['Appreciate you all.', 'We appreciate y\'all.'],
  'Nice and calm. I like that.': ['Calm. I like that.', 'Nice and easy. Good.'],
  // Vance asks you to teach him (gametext.js VANCE_ASK): the second time he admits it's the second time
  'Okay, don\'t make it a thing. I missed this one in class. Explain it?': ['Don\'t make it a thing. Missed this one again. Explain it?', 'Quietly. This one got me in class. Explain it?'],
  'You had this one cold on the quiz. I didn\'t. Walk me through it.': ['You got this one on the quiz. I didn\'t, again. Walk me through it.', 'Quiz had this one. You had it. Walk me through.'],
  'Two minutes before we roll. This one keeps slipping. Your words, then mine.': ['We roll in two. This one slipped again. You first, then me.', 'Before we roll. This one. Your words, then mine.'],
  'First in the class, technically. Except this one. Explain it before Castillo asks me.': ['Still first in the class. Except this. Explain it before Castillo does.', 'Technically still first. This one\'s the hole. Fill it before Castillo finds it.'],
  'Don\'t tell anybody I asked. This one. Say it the way the book does.': ['You never heard me ask. This one. Book words.', 'Between us. This one. Say it like the book.'],
  'Castillo\'s calling on me for this tomorrow. I\'ve got nothing. Help me out.': ['Castillo picked me for this one tomorrow. Help.', 'Tomorrow Castillo calls on me for this. I\'ve got nothing. Again.'],
  'I read it four times. Still can\'t say it back. You try.': ['Five times now. Still can\'t say it back. You try.', 'Read it again last night. Still won\'t stick. You.'],
  // praise (voices.js p and r): a word, not a sentence; each in its own voice
  'Good.': ['Yep.', 'Good. Keep it.'], 'That\'s it.': ['There it is.', 'That\'s the one.'], 'Right.': ['Right. Yep.', 'Mm-hm. Right.'],
  'Earned it.': ['Earned that one.', 'You earned it.'], 'Good. That\'s the habit.': ['Good. Keep the habit.', 'That\'s the habit. Good.'],
  'There. Next time, first try.': ['There. First try next time.', 'Got there. First try next time.'],
  'You got there. The street won\'t always give you two tries.': ['Got there. The street gives you one try.', 'You got there. Out here you get one.'],
  'That\'s it. Slower next time. Then faster.': ['That\'s it. Slow first. Fast later.', 'There. Slow it down. Speed comes.'],
  'That\'s exactly what I wanted to hear.': ['That\'s what I wanted to hear.', 'Exactly what I wanted to hear, cadet.'],
  'That\'s the right answer, and the right instinct.': ['Right answer. Right instinct.', 'The right answer and the right instinct. Again.'],
  'You caught your own mistake. That counts for something.': ['You caught yourself. That counts.', 'You fixed your own mistake. That matters.'],
  'That\'s my cadet.': ['There\'s my cadet.', 'That\'s my cadet, sugar.'],
  'Mm-hm. You\'ve been paying attention, sugar.': ['Mm-hm. Somebody\'s been listening, sugar.', 'Mm-hm. You were paying attention.'],
  'That\'s right, baby.': ['That\'s it, baby.', 'Mm. That\'s right, baby.'],
  'There you go, hon. Take a breath first, then answer.': ['There, hon. Breathe first, answer second.', 'There you go, hon. Breath, then answer.'],
  'Oh nice, you actually knew that.': ['Oh nice, you knew that one too.', 'Wait, you knew that? Nice.'],
  'Okay, you got that one. I\'m not jealous or anything.': ['Okay, you got it. Still not jealous.', 'Fine, you got that one. Not jealous. At all.'],
  'That\'s right! I was totally about to say that.': ['That\'s right! I was gonna say that. Totally.', 'Right! That was on the tip of my tongue.'],
  'Second try still counts. I say it counts.': ['Second try counts. I decided.', 'Counts. Second tries count. My rule.'],
  'Correct. That matches my notes exactly.': ['Correct. Same as my notes.', 'That matches my notes. Word for word.'],
  'Right. I have that one highlighted.': ['Right. That one\'s highlighted twice.', 'Right. Highlighted, and the page corner\'s folded.'],
  'Yes. I even know what page that\'s on.': ['Yes. I know the page, too.', 'Yes. Same page I flagged.'],
  'Right on the second try. I\'m still writing it down.': ['Second try. Writing it down anyway.', 'Right, second try. Noted.'],
  'Oh, okay. That actually makes sense.': ['Oh. Okay, that makes sense.', 'Huh. That actually makes sense.'],
  'Huh. Okay. That changes things.': ['Oh. That changes things.', 'Okay. Huh. That changes it.'],
  'Okay. I feel a lot better now.': ['Okay. That helps. A lot.', 'Oh, good. I feel better.'],
  'Wait, really? Okay. Thank you.': ['Really? Okay. Thanks.', 'Wait. Really? Thank you.'],
  'I didn\'t know that. I\'m going to tell my sister.': ['I didn\'t know that. My sister needs to hear this.', 'Huh. I\'m telling my sister that.'],
  'Okay. Okay, I can work with that.': ['Okay. I can work with that.', 'Alright. That I can work with.'],
  'Okay, I think I get it now.': ['Okay. I think I get it.', 'Oh, okay. Now I get it.'],
  'Got it. Sorry, it\'s been a really long day.': ['Got it. Sorry. Long day.', 'Okay, got it. It\'s been a day.'],
  'Right, okay. That makes more sense.': ['Okay, right. That makes more sense.', 'Oh, right. That makes sense now.']
};

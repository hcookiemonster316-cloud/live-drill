// Conversations as an exchange (owner's call, 2026-12-01: "the player should have different choices for each conversation
// based on what they know, what they are hearing and what they are observing. Almost like a call and response... like
// they are actually listening to one another"). Each regular has threads you can open:
//   see:  something you can see about them right now (their cart, their gear, their place), true at any hour
//   know: something they told you (it opens only after they've told you that story, so you never know what you weren't told)
// A thread is their answer to your opener, then your reply to exactly what they said, then theirs, sometimes one more
// round. Your replies carry a tone (w warm, c curious, f light, s straight), counted like every other tone choice.
// Plain talk throughout: no references the player hasn't been given, no jokes that need outside knowledge.
// Format: { k, o: your opener, a: their answer (a string, or several lines), r: [[you, them, [[you, them], ...]], ...] }
export const THREADS = {
  delgado: [
    { k: 'see', o: 'That cart looks like it\'s been through a lot.', a: 'This cart? Nineteen years. New wheels four times, new umbrella six times. The grill is the original. You don\'t replace the grill. The grill knows things.',
      r: [['c:What does the grill know?', 'How long for the onions. How hot is too hot. My hands forget, the grill remembers.', [['w:Sounds like a good partner.', 'Better than my cousin. The grill showed up for work.'], ['s:So you\'ll keep it till it quits.', 'Till I quit. It goes when I go.']]],
        ['f:Six umbrellas? What happens to umbrellas out here?', 'Wind, mostly. One a kid borrowed for a school play. He brought it back. It had glitter. I kept the glitter.', [['w:You kept it?', 'Every time it opens, a little sparkle comes down. The customers think it\'s on purpose. Now it is.'], ['c:What was the play?', 'Something with a king. He was the king. With my umbrella. Best day of the cart\'s life.']]],
        ['s:Nineteen years in one spot is a long time.', 'Same corner, same hours. People set their watch by me. I don\'t move, the block knows where it is.']] },
    { k: 'know', o: 'You said you came here with forty dollars. What did the cart cost?', a: 'Three hundred. Used. I didn\'t have it. A lady at the church lent it to me. No paper, no interest. She said, pay me in hot dogs.',
      r: [['c:Did you pay her back?', 'Every Sunday for two years, two hot dogs. Then she said, enough, I\'m tired of hot dogs. I kept bringing them. She kept eating them.', [['w:She must have been proud of you.', 'She came to the corner once, stood there, said nothing. Ate her hot dog. That was proud. That was her proud.'], ['c:Is she still around?', 'No. Six years now. I still save her a spot on Sundays. Nobody sits there. People know.']]],
        ['w:That was a lot of trust.', 'From a stranger. That\'s why I give the kids from the school a discount. Somebody trusted me. I pass it down.'],
        ['f:Paid in hot dogs. Best loan in the city.', 'Best rate. I tell the bank that. The bank doesn\'t laugh.']] }
  ],
  pruitt: [
    { k: 'see', o: 'Those birds aren\'t scared of you at all.', a: 'Why would they be? I\'m the one with the seed. Thirty years I told people what to do. These are the only ones who listen, and only because I pay them.',
      r: [['c:Do they have names?', 'The gray one with the bad foot is Sergeant. The loud one is Dispatch. The rest are recruits. They wash out fast.', [['f:Dispatch, huh?', 'Never stops talking, always wants something, shows up the second there\'s food. You\'ll learn.'], ['w:What happened to Sergeant\'s foot?', 'Fishing line. Took me a week to get close enough to cut it off. He still limps. Still shows up every morning.']]],
        ['w:You seem happier out here than you sound.', 'Don\'t tell anybody. I have a reputation.'],
        ['s:Feeding them every day is a commitment.', 'Same as the job. You show up. You don\'t ask if you feel like it.']] },
    { k: 'know', o: 'Your training officer and the windows in January. What did you hear?', a: 'A woman crying in an alley. Couldn\'t see her, the car was past it. Heard it. We backed up. She\'d been sitting there two hours and nobody stopped.',
      r: [['s:Because you had the windows down.', 'Because I was too cold to sleep in that car. He knew that. He knew a lot.', [['c:Did you ever tell him he was right?', 'At his retirement. He said, took you long enough. Then he bought me a beer and told everybody I cried. I did not cry.'], ['w:Do you still drive with them down?', 'In my own car, at seventy years old, in January. My wife thinks I\'m crazy. She\'s not wrong.']]],
        ['w:Is she all right? Did you find out?', 'Got her a ride home. Never saw her again. That\'s most of this job. You don\'t get to know how it ends.'],
        ['c:Would you have heard it with them up?', 'No. That\'s the whole lesson. I hated it because it was right.']] }
  ],
  dot: [
    { k: 'see', o: 'You never write the orders down, do you?', a: 'Twenty-six years, hon. I write them down for the new girls so they don\'t feel bad. Then I throw the pad away.',
      r: [['c:What\'s the most you\'ve kept in your head at once?', 'Two softball teams after a tournament. Thirty-one people. One wrong order. It was the coach\'s, and he deserved it.', [['f:What did he do?', 'Tipped in pennies. A whole roll. He came back the next week and I remembered that too.'], ['w:Thirty out of thirty-one. That\'s something.', 'It\'s Tuesday, is what it is. Thank you, though.']]],
        ['f:You could do this blindfolded.', 'Some nights I nearly do. Third double in a row, I\'m running on smell.'],
        ['s:That\'s a real skill.', 'Nobody puts it on a résumé. They should. Remembering what people like is half of being decent to them.']] },
    { k: 'know', o: 'Twenty-six years of temporary. Do you still think about leaving?', a: 'Every Tuesday around three. Then somebody comes in I\'ve been feeding since they were in a high chair, and I put the coffee on.',
      r: [['w:Sounds like they\'d miss you.', 'They\'d miss the pie. I make the pie.', [['c:You make it yourself?', 'Since \'04, when the baker quit. Nobody asked me. I just came in early. Now it\'s mine.'], ['w:I don\'t think it\'s just the pie.', 'Stop it. ...Okay. Maybe not just the pie.']]],
        ['c:Where would you go?', 'Somewhere with a beach and no counter. I\'d be bored in a week. I know that about me.'],
        ['s:Some temporary things are the ones that stick.', 'Write that on a napkin. I\'ll hang it by the register.']] }
  ],
  marcus: [
    { k: 'see', o: 'That bag looks heavier than the bike.', a: 'Lawyer paper. They print everything twice and fight about it in person. I\'m the guy in between, carrying the fight.',
      r: [['c:Ever read what\'s in there?', 'Never. You read it, you\'re in it. I don\'t want to be in anybody\'s lawsuit. I just want my tip.', [['s:Smart.', 'Learned it from a guy who did read it. He\'s a witness now. Three years of court dates.'], ['f:Not even a peek?', 'Okay, once. It was a fence dispute. Forty pages about a fence. Never again.']]],
        ['w:Your back must hate you.', 'My back and I aren\'t speaking. My legs are fine, though. My legs love me.'],
        ['s:How far do you ride in a day?', 'Forty, fifty miles. Same ten blocks, over and over. You learn every pothole by name.']] },
    { k: 'know', o: 'The cop who stopped when you got doored. Do you know who it was?', a: 'Never got her name. Tall, gray hair, held traffic with one hand and helped me up with the other. I still look for her when I see a cruiser.',
      r: [['w:That stayed with you.', 'Everybody else drove around me. She stopped. That\'s why I wave at all of you. One of you might be her.', [['c:Want me to ask around?', 'Nah. If I find her, I have to say something. I don\'t know what I\'d say. Better she\'s every cop.'], ['s:I\'ll wave back.', 'You better. I keep count.']]],
        ['c:Did the guy ever pay for the wheel?', 'Right there. She made him take out his wallet on the street. Best forty dollars I ever watched somebody lose.'],
        ['s:You ride safer now?', 'I ride like every car door is about to open. Because one is.']] }
  ],
  okafor: [
    { k: 'see', o: 'Every book on this cart is facing the same way.', a: 'Spine out, call number at the bottom, tallest to the back. It takes nine seconds per book. People think it\'s fussy. It\'s how a child finds the book they came for.',
      r: [['c:Nine seconds? You\'ve timed it?', 'I time everything. I timed how long people look for a book before they give up. Forty seconds. So I make sure it takes less.', [['w:That\'s a kind reason to be fussy.', 'Most fussy people have a kind reason. We just don\'t explain it, because it sounds sentimental.'], ['c:What happens after forty seconds?', 'They decide the library isn\'t for them. Some never come back. So, nine seconds.']]],
        ['f:I\'d be scared to put one back wrong.', 'You would put it back wrong. Everyone does. I fix it. It\'s my favorite part of the day.'],
        ['s:Makes sense.', 'Thank you. Almost no one says that.']] },
    { k: 'know', o: 'You and your mother and the spice cabinet. Who won?', a: 'Neither. When she passed, I went to her house and opened the cabinet. Alphabetical. She\'d done it herself.',
      r: [['w:She was telling you something.', 'She was saying I won. She would never have said it out loud. That was her way.', [['c:Did you keep it that way?', 'The cabinet\'s in my kitchen now. Alphabetical. Except the cumin, which she always kept in front. I left it in front.'], ['w:That\'s a good last word.', 'It was. I didn\'t expect to have a feeling about paprika in a dead woman\'s cabinet. I did.']]],
        ['c:How long did it take you to notice?', 'A minute. I just stood there with the door open. My brother thought something was wrong.'],
        ['s:Sounds like you were alike.', 'Exactly alike. That was the whole war.']] }
  ],
  kevin: [
    { k: 'see', o: 'You\'ve got three phones on that desk.', a: 'One\'s mine, one\'s the help line, one belongs to a sergeant who left it here in March and never came back for it. It still gets texts. I don\'t read them. Mostly.',
      r: [['c:Mostly?', 'It lit up with "WHERE IS MY PHONE" once. From his wife\'s number. I called her back. Felt like that counted as work.', [['f:Did he come get it?', 'No. She said he\'d gotten a new one and to keep it. I\'ve inherited a man\'s old phone. It\'s like a pet.'], ['s:You could just turn it off.', 'I could. I won\'t. It\'s the only phone that never asks me to reset a password.']]],
        ['w:That\'s a lot of people needing you at once.', 'Nobody needs me. Everybody needs the printer. I\'m just the guy who knows where it hurts.'],
        ['s:Which one rings most?', 'The help line. Same eight people. I know them by their sighs.']] },
    { k: 'know', o: 'Velvet said you had no spine and then got you this job. Do you two talk?', a: 'She brings me a coffee every time her headset breaks. So, every week. She says "Kevin" like it\'s a full sentence.',
      r: [['c:What does she mean by it?', 'Depends. "Kevin." is fix it. "Kevin?" is how are you. "Kevin!" is you fixed it. I live for "Kevin!"', [['w:Sounds like she likes you.', 'She likes things that work. I make things work. It\'s the closest I get.'], ['f:Have you ever gotten two in a day?', 'Once. Radio outage. I was a hero for nine minutes. Then the printer jammed.']]],
        ['w:She was right about the job, at least.', 'She\'s right about everything. It\'s exhausting. I\'d still do anything she asked.'],
        ['s:Do you still want to be a dispatcher?', 'Some days. Then I hear what comes over that radio, and I go back to my printer.']] }
  ],
  rosa: [
    { k: 'see', o: 'There\'s a list taped by the register with a lot of names on it.', a: 'That\'s the fiado. Credit, mijo. People on the block who\'re short this week. They pay when they can.',
      r: [['c:Do they always pay?', 'Almost always. Some take a year. One man paid me back with a whole roast pig at Christmas. I said, this is more than you owe. He said, then I owe you less next year.', [['w:That\'s a good system.', 'It\'s my father\'s system. A store that only takes money is just a store.'], ['s:And the ones who don\'t pay?', 'Two in eleven years. One of them died. The other one, I see him at church. He knows. That\'s enough.']]],
        ['w:That\'s a lot of trust.', 'The block is family. You don\'t charge family interest. You charge them a visit.'],
        ['s:Does it hurt the store?', 'Some months. Then the block remembers who carried them. They shop here, not the chain. It comes back.']] },
    { k: 'know', o: 'The store as the living room of the block. Is that still true here?', a: 'Every day at two, Mrs. Pérez from upstairs sits on a milk crate by my door for an hour. She buys one lime. That\'s the living room.',
      r: [['w:You let her stay.', 'Let her? I brought her the crate. Her husband died in March. Her apartment is too quiet.', [['c:What if she doesn\'t come?', 'Then I send my nephew up to knock. Once she had a fall. He found her. Now the whole building knocks.'], ['w:That\'s more than a store.', 'Tell the health inspector. He thinks the crate is a violation.']]],
        ['c:Who else sits in your living room?', 'The kids after school, waiting for parents. The men who argue about baseball by the cooler. You, right now.'],
        ['f:One lime, one hour. Fair trade.', 'Best customer I have. Never complains.']] }
  ],
  earl: [
    { k: 'see', o: 'You\'ve got grease up to your elbows.', a: 'And past it. My wife makes me stand in the yard with the hose before I come in. Like a dog. Twenty-two years married, still a yard dog.',
      r: [['f:Does the hose work?', 'Nope. She makes me do it anyway. It\'s not about clean. It\'s about her winning.', [['w:Sounds like a good marriage.', 'Best one on the block. She wins, I eat. Everybody\'s happy.'], ['c:What does she do?', 'Runs payroll at the hospital. She\'s scarier than any engine.']]],
        ['c:What are you working on?', 'Timing belt on a minivan. Lady\'s got four kids and a church run Sunday. This one gets done today, whatever else waits.'],
        ['s:Hard work.', 'Honest work. My dad said, the car doesn\'t care who you are. It only cares if you fixed it.']] },
    { k: 'know', o: 'You said you put the hubcap on a cop car when you were six. Do you still work on patrol cars?', a: 'Couple times a year when the fleet\'s backed up. I do the brakes first, always. Somebody\'s riding in that car toward trouble. The brakes are the part I can control.',
      r: [['w:Thank you for that.', 'Don\'t thank me. Just bring it back when it pulls left. You people never bring it back when it pulls left.', [['f:Guilty.', 'I know. I can hear your car from here.'], ['s:I\'ll bring it in.', 'Good. Bring donuts. That\'s the cop tax.']]],
        ['c:What do you check first?', 'Pads, rotors, lines. Then I drive it around the block like I\'m chasing somebody. Neighbors think I\'m crazy.'],
        ['s:You take it seriously.', 'It\'s the one job where I know my work might matter that day. I don\'t forget that.']] }
  ],
  reyes: [
    { k: 'see', o: 'Your knuckles are taped even though you\'re not hitting anything.', a: 'Habit. I tape up before I open the gym. Hands remember. If I\'m gonna tell these kids to tape every day, I tape every day.',
      r: [['c:How many kids come in?', 'Thirty on a good day. Some for boxing. Some because their house is loud and my gym is loud in a better way.', [['w:That\'s a good thing you do.', 'It\'s a gym. It\'s just got good rules. Show up, respect the bag, nobody fights outside.'], ['s:What happens if they fight outside?', 'They\'re done. First time, they cry. Second time they remember. Nobody gets a third.']]],
        ['f:Ready for trouble at all times.', 'Ready for the kid who forgot his wraps. I keep extras in my pocket.'],
        ['s:Leading by example.', 'That\'s the only kind that works. Talk is cheap. Tape is cheaper.']] },
    { k: 'know', o: 'Your mom in the front row at your one pro fight. Did she come to the gym after?', a: 'Every Saturday till she got sick. Sat on the folding chair by the door, yelled at kids for not keeping their hands up. They were scared of her. They loved her.',
      r: [['w:Sounds like she was still in your corner.', 'She was in everybody\'s corner. That chair\'s still there. Nobody sits in it.', [['c:Do the kids know whose it is?', 'The old ones tell the new ones. Nobody told them to. They just do.'], ['w:She\'d like that.', 'She\'d tell them to stop staring at a chair and keep their hands up.']]],
        ['c:Did she still say you were the best one there?', 'Every time. Even when I was coaching. "My son, the best one there." I had gray hair.'],
        ['s:She sounds tough.', 'Tougher than me. I took one punch in the third and went down. She raised four of us on night shifts.']] }
  ],
  kim: [
    { k: 'see', o: 'You fold everything faster than the machines can dry it.', a: 'Restaurants want the tablecloths square. Not almost square. One corner wrong, they call. So I fold square. Twenty years, square.',
      r: [['c:Who taught you to fold like that?', 'My wife. She folded for the church in Seoul. I folded like a bag of rice. She retaught me here, one tablecloth at a time.', [['w:Sounds like she was patient.', 'Very patient. With laundry. Not with me.'], ['c:Does she still help in the shop?', 'No. Four years now she is gone. I fold the way she showed me. Every corner, I hear her say, again.']]],
        ['f:I can\'t even fold a fitted sheet.', 'Nobody can. Fitted sheet is a lie. You roll it into a ball and close the closet. I tell everyone this.'],
        ['s:That\'s careful work.', 'Careful is the whole job. A shirt comes in, you give it back better. That\'s it.']] },
    { k: 'know', o: 'Your wife\'s humming. Do you remember the songs?', a: 'One song. Every night, the same. I don\'t know the name. She never told me. I hum it now, folding, and nobody here knows it either.',
      r: [['w:Then it\'s still around.', 'In this shop, yes. A lady once asked me what it was. I said, it is my wife\'s. She said, it is pretty. I said, yes.', [['c:Could you find out what it\'s called?', 'Maybe the church in Seoul. I don\'t want to know, I think. Then it is just a song. Now it is hers.'], ['w:I\'d like to hear it sometime.', 'Stand by the dryers on a slow day. You will.']]],
        ['c:Did you ever ask her the name?', 'Many times. She said, it\'s just humming, Jae-won. Like it was nothing. It was not nothing.'],
        ['s:That\'s a hard thing to miss.', 'The quiet is the hard thing. That\'s why I keep the machines running.']] }
  ],
  ruth: [
    { k: 'see', o: 'Your scanner\'s turned up pretty loud.', a: 'I\'m eighty-two and I\'ve got nothing to hide from. I know half your call signs. I know which dispatcher\'s tired by how she says "copy."',
      r: [['c:Which one\'s your favorite?', 'Velvet. Never rattled. I heard her talk a man through a car fire once without raising her voice. I made pie that night just because.', [['w:Did you bring her the pie?', 'Mailed her a card instead. You can\'t mail pie. Well, you can. You shouldn\'t.'], ['f:Do you hear me on there?', 'Every time. You say "copy that" when "copy" will do. I hear everything.']]],
        ['w:Do you worry when you hear the bad calls?', 'I pray. Then I turn it up and listen till somebody says "code four." Then I sleep.'],
        ['s:Keeps you sharp.', 'Keeps me company. The house is quiet since my husband passed.']] },
    { k: 'know', o: 'Saying yes from under the house. Was the ring all right?', a: 'Covered in cobwebs. He cleaned it with his shirt and put it on me right there in the dirt. Fifty-four years I wore it.',
      r: [['w:Fifty-four years under the same porch.', 'We had every argument and every apology right here on these steps. That\'s why I won\'t move. My daughter keeps asking.', [['c:What does she want you to do?', 'A place with a nurse and a cafeteria. I\'ll go when I can\'t climb these steps. I tell her that every Christmas.'], ['s:It\'s your home.', 'Thank you. Say that to my daughter.']]],
        ['c:Do you still wear it?', 'On a chain now. My knuckles got too big. He would laugh at that.'],
        ['f:Did he ever fix the slats?', 'Never. Said they were lucky. They\'re still loose. Mind your step.']] }
  ],
  dez: [
    { k: 'see', o: 'Your board\'s held together with tape.', a: 'Grip tape and regular tape. And a little hope. It\'s got a crack down the middle but it still pops. I\'m not replacing it till it actually snaps.',
      r: [['c:How long have you had it?', 'Two years. Learned every trick I know on it. New board would feel like somebody else\'s shoes.', [['w:Makes sense.', 'Right? Everybody tells me to get a new one. You get it.'], ['s:Be careful on the stairs, then.', 'I\'m always careful. I just look like I\'m not.']]],
        ['f:Looks like it\'s been through a fight.', 'It has. With the courthouse stairs. Stairs won. Then I won. Then stairs won again.'],
        ['s:Tape doesn\'t last long on a deck.', 'I know. I re-tape it every Sunday. It\'s like a ritual.']] },
    { k: 'know', o: 'The cop who gave you your first board instead of writing you up. Do you know why he did it?', a: 'I asked him. He said, "You\'re out here anyway. Might as well be doing something you\'d want to get good at." That\'s it. That\'s the whole thing he said.',
      r: [['w:Looks like it worked.', 'I haven\'t tagged anything in three years. Don\'t tell my friends that a cop fixed me. I have a reputation.', [['f:Your secret\'s safe.', 'Cool. Cool cool. You\'re not gonna give me a board too, right? Because I would take it.'], ['c:Do you ever see him?', 'He retired. I saw him at the grocery store once. He remembered me. He said, still skating? I said yeah. He just nodded.']]],
        ['c:Do you still have the broken one?', 'On my wall. Snapped in half. My mom wanted to throw it out. I said no way.'],
        ['s:Good advice.', 'Yeah. He didn\'t talk much. Kinda like you.']] }
  ],
  hal: [
    { k: 'see', o: 'You check every line on every boat?', a: 'Every line, every cleat, every slip. Twice a day. A line chafes through in the night and a boat drifts into the channel. Somebody\'s whole savings, floating away.',
      r: [['c:Has it ever happened?', 'Once, in \'99. A sailboat got loose in a squall. I swam out with a rope in my teeth. I was younger. I was stupider.', [['w:Did you get it?', 'Got it. Owner gave me a bottle of rum. I don\'t drink. I still have the bottle. It\'s a trophy.'], ['s:That was risky.', 'It was. Don\'t do what I did. Call the Coast Guard. I tell everybody that and nobody listens.']]],
        ['w:The boat owners are lucky to have you.', 'They pay their slip fees late and complain about the pelicans. But yes.'],
        ['s:That\'s a lot of rope.', 'Two hundred lines, give or take. I know which ones squeak.']] },
    { k: 'know', o: 'Your father\'s logbook. What do you write in it?', a: 'Weather, tide, who came in and who went out. Same as he did. Sometimes one line more. The day my granddaughter learned to tie a bowline, I wrote it down.',
      r: [['w:That\'s a good line to write.', 'He\'d have liked it. His last entry is "Calm. All boats in." I think about that a lot.', [['c:Does anybody else read it?', 'Nobody. When I go, it goes to the city museum. They asked. I said, after.'], ['w:All boats in. That\'s a good last word.', 'Best one a harbor master can write. I hope I get to write it too.']]],
        ['c:How many books is that?', 'Forty-one of his, twenty-two of mine. Same shelf. His handwriting gets shaky near the end. Mine\'s getting there.'],
        ['s:Keeping the record going.', 'Somebody has to remember what the water did.']] }
  ],
  bobby: [
    { k: 'see', o: 'Your shrimp tank is bubbling like crazy.', a: 'That\'s the good stuff. Live shrimp. The early guys come at five, they want them kicking. A dead shrimp, they look at me like I insulted their mother.',
      r: [['c:How early do you get here?', 'Four-thirty. Rose used to bring me coffee at five. Now I make it myself and it\'s worse.', [['w:She sounds like she was good to you.', 'Forty-one years. She held the flashlight, she did the books, she knew everybody\'s name. I just sold bait.'], ['s:Still open every morning, though.', 'Somebody\'s gotta have shrimp at five. She\'d kill me if I slept in.']]],
        ['f:What do the shrimp think about it?', 'They think it\'s a spa. Right up until it isn\'t.'],
        ['s:Keeping them alive is half the business.', 'More than half. Anybody can sell dead shrimp. The gas station sells dead shrimp.']] },
    { k: 'know', o: 'The tarpon off the bridge. Why did you let him go?', a: 'Rose said, look at him. And I looked. Six feet, older than our marriage probably. I thought, he earned it. I didn\'t want to be the end of him.',
      r: [['w:She was right about that.', 'She was right about most things. I didn\'t tell her that enough.', [['c:Do you still fish off that bridge?', 'Every anniversary. I don\'t catch anything. I don\'t try very hard.'], ['w:I bet she knew.', 'Maybe. She used to say, Bobby, you\'re soft. Then she\'d kiss my ear.']]],
        ['c:Has anyone caught him since, do you think?', 'Maybe. Tarpon live fifty years. I like to think he\'s still out there, ignoring everybody\'s bait.'],
        ['s:Not many people would.', 'Not many people had Rose holding the flashlight.']] }
  ],
  johnson: [
    { k: 'see', o: 'You\'re holding that stop sign like it weighs nothing.', a: 'Twenty years. It weighs eleven pounds. My left arm is bigger than my right. My doctor noticed. I told him, that\'s two hundred kids a day.',
      r: [['c:Do drivers actually stop for you?', 'Most of them. The ones in a hurry, I just stand there and look at them. I have a look. Ask any fourth grader.', [['f:Show me the look.', 'Not on you. You\'re one of the good ones. Mostly.'], ['s:What happens when they don\'t stop?', 'I write the plate on my hand and give it to whoever\'s on patrol. You might get one from me someday. Be ready.']]],
        ['w:The kids are lucky to have you.', 'The kids think I\'m a grumpy old lady with a sign. Good. They\'ll understand later.'],
        ['s:That\'s a serious job.', 'Most important job on this street. More than yours, no offense.']] },
    { k: 'know', o: 'The little girl with the purple backpack who got off at the wrong corner. What happened?', a: 'I walked her to the right corner myself, held her hand the whole way. She cried. Then her mom cried. Then I cried, but only in the car.',
      r: [['w:You noticed when nobody else did.', 'That\'s the job. Knowing who\'s supposed to be where. If you don\'t know what\'s normal, you can\'t see what\'s wrong.', [['s:That\'s police work too.', 'Same thing. I just do it with a vest and a sign.'], ['c:Is she still at the school?', 'Fifth grade now. Still purple backpack. She waves at me every morning. Every single one.']]],
        ['c:How did you know it was the wrong corner?', 'She lives on Elm. Elm kids come from the east side. She came from the west. You notice.'],
        ['f:Crying in the car is allowed.', 'Car crying doesn\'t count. Everybody knows that.']] }
  ],
  miguel: [
    { k: 'see', o: 'There\'s already a line outside the pantry.', a: 'Every Tuesday and Thursday. Thirty families on a slow week, sixty at the end of the month. The end of the month is when the money runs out.',
      r: [['c:Where does the food come from?', 'Rosa\'s Bodega, the bakery, two farms, a lot of grandmothers. And one man who drops off canned peaches every week and won\'t give his name.', [['c:Why peaches?', 'I asked him once. He said, "Somebody gave me peaches when I needed them." That was the whole answer.'], ['w:That\'s a lot of people looking out for each other.', 'That\'s what a parish is. The building is just where we keep the cans.']]],
        ['w:That\'s hard to see.', 'It is. But look how they talk to each other in line. Nobody\'s ashamed in that line. We worked hard on that.'],
        ['s:Do you need more volunteers?', 'Always. Saturday mornings, sorting. Bring your partner. Officers are good at lines.']] },
    { k: 'know', o: 'The widow who whispered her husband\'s name at the funeral. Did you stay in touch?', a: 'She came to Mass every Sunday after that. Front row. Every time I said a name in a homily, she\'d mouth it along with me. Checking.',
      r: [['f:Keeping you honest.', 'For eleven years. When she passed, I said her name very clearly. Three times. Just in case.', [['w:She\'d have liked that.', 'Her daughter said she would have laughed. I hope so. That was the first thing she ever gave me, a laugh.'], ['c:Do you still forget names?', 'All the time. Now I write them on my hand. Like a schoolboy.']]],
        ['w:She forgave you right there.', 'She did more than forgive me. She taught me that a funeral can have a laugh in it and still be holy.'],
        ['c:Did you ever forget one again?', 'Not at a funeral. At a wedding, once. The groom\'s. He said, Father, I\'m standing right here.']] }
  ],
  sam: [
    { k: 'see', o: 'You\'re polishing the engine and it\'s already shining.', a: 'Not polishing. Looking. You wipe it down, you see a leak, a crack, a loose fitting. The shine\'s just what happens when you look close every day.',
      r: [['c:Ever found something that way?', 'Cracked hose clamp on the pump. Would\'ve let go at the next fire, at full pressure. I found it with a rag on a Tuesday.', [['w:That\'s a quiet save.', 'Most of them are. Nobody puts a rag on the news.'], ['s:Same with checking a patrol car.', 'Same exact thing. If you\'re not looking, you\'re hoping. Hoping isn\'t a system.']]],
        ['f:It\'s the cleanest thing on this street.', 'Cleanest thing in the city. Don\'t tell the guys at Station 1.'],
        ['s:Every day?', 'Every shift. Truck checks first, coffee second. That\'s the rule.']] },
    { k: 'know', o: 'Your captain catching you by the collar at your first fire. Did he ever bring it up?', a: 'Never. Not once in nine years. At his retirement I tried to thank him. He said, "For what?" He really didn\'t remember. It was just what he did.',
      r: [['w:That\'s the kind of person you remember.', 'That\'s what I try to be now. Pick them up, put them back on their feet, don\'t make a speech about it.', [['c:Have you done it for someone?', 'New guy last spring. Slipped on a wet stair. I just grabbed him and kept going. He thanked me after. I said, "For what?"'], ['s:Good way to run a crew.', 'Only way. Embarrassing people doesn\'t make them better. It makes them hide.']]],
        ['c:Did he say anything at all that night?', 'Not a word. Put me back on my feet and pointed at the hose. I picked up the hose.'],
        ['f:Maybe he caught a lot of rookies.', 'Probably. I was just one of the collars.']] }
  ],
  gus: [
    { k: 'see', o: 'You\'ve got three lines in the water and none of them are moving.', a: 'That\'s the point. Fish don\'t matter. You sit here long enough, everybody comes by and tells you their business. Best seat in the city.',
      r: [['c:What do people tell you?', 'Who\'s getting married, who isn\'t, whose kid got into college. I don\'t repeat it. That\'s why they keep telling me.', [['w:Sounds like they trust you.', 'They trust the pier. I just come with it.'], ['f:Anything you can tell me?', 'Nice try, officer. The pier keeps its secrets.']]],
        ['f:So the fish are just an excuse.', 'Don\'t tell my wife. She thinks I\'m feeding the family.'],
        ['s:Do you ever catch anything?', 'A snook in August. I let him go. He was having a worse day than me.']] },
    { k: 'know', o: 'Your wife hooking your hat on purpose. What made her finally admit it?', a: 'Our fiftieth. Kids threw a party. She stood up, raised her glass, and said, "I aimed." The whole room went quiet. Then everybody laughed except me. I was too busy being surprised.',
      r: [['w:Fifty years to tell you. That\'s a good secret.', 'She said she was waiting to see if I was worth admitting it. Took her fifty years to decide.', [['c:Does she still come out to the pier?', 'Sundays. She brings sandwiches and her own rod. She catches more than me. Every Sunday.'], ['f:Sounds like she\'s still aiming.', 'Every day. I\'m still getting hooked.']]],
        ['c:Did you ever suspect it?', 'Never. She had a good cast. I thought, bad luck. It was the best luck I ever had.'],
        ['f:Good aim.', 'Best cast on this pier, before or since.']] }
  ],
  gerald: [
    { k: 'see', o: 'Your clipboard has a chain on it.', a: 'Lost it twice in \'09. Somebody borrows it, they forget it\'s mine. Now it\'s chained to the forklift. If you want to borrow it, you borrow the forklift too.',
      r: [['c:What\'s on it?', 'Every pallet in, every pallet out, who signed, what time. Nineteen years of times. If a pallet goes missing, I can tell you who touched it last.', [['s:That\'s a real record.', 'Insurance people call me "the clipboard guy." I\'ve testified twice. Both times the clipboard won.'], ['w:That\'s a lot of care for pallets.', 'A pallet is somebody\'s order. Somebody\'s waiting for it. That\'s worth writing down.']]],
        ['f:Seems like it needs a guard.', 'It has one. Me. And the chain.'],
        ['s:Smart.', 'Thank you. People laugh. Then they need a signature from 2014 and they stop laughing.']] },
    { k: 'know', o: 'The FBI borrowing your clipboard. What did they need it for?', a: 'Can\'t say. Not because it\'s secret. Because they never told me. They took it, they gave it back late, a man in a tie said thank you. That\'s all I know.',
      r: [['c:Didn\'t you want to know?', 'Sure. But my clipboard was in an FBI case. That\'s enough. I tell my grandkids it caught a criminal.', [['f:Maybe it did.', 'That\'s what I say. Nobody can prove it didn\'t.'], ['w:Your grandkids must love that story.', 'They make me tell it every Thanksgiving. It gets bigger every year. Now there was a helicopter.']]],
        ['f:And you wrote down that they were late.', 'Two weeks late. In pen. If they need it again, it\'s on the record.'],
        ['s:Signing it out was the right call.', 'It\'s the only call. Rules are rules, even for the FBI.']] }
  ],
  rusty: [
    { k: 'see', o: 'That sign says you don\'t buy copper without ID.', a: 'Not without ID, not without a reason, and not from anybody who can\'t tell me where it came from. You\'d be amazed how many people find a whole spool of wire on the side of the road.',
      r: [['c:What do you do when someone tries?', 'I take a picture of the wire, smile, and say no thank you. Then I call it in if it smells wrong. Your people know my number.', [['w:That helps us a lot.', 'It helps me. Stolen copper means somebody\'s AC died. I don\'t want my yard full of somebody else\'s bad week.'], ['s:Do they ever come back?', 'The honest ones come back with a receipt. The other ones go to the next town. Fine by me.']]],
        ['f:Found on the side of the road. Sure.', 'Fell off a truck. Every time. There\'s a lot of trucks losing wire in this city.'],
        ['s:Good policy.', 'Twenty-two years, no stolen goods. My dad\'s rule. Never broke it once.']] },
    { k: 'know', o: 'The man who tried to sell you a manhole cover from outside your own gate. What did you do?', a: 'I told him to put it back. He said he didn\'t know where it came from. I walked him out the gate and pointed at the hole. He put it back. I watched him the whole time.',
      r: [['f:That must have been a long walk.', 'Forty feet. He carried a hundred pounds of iron there and back. I didn\'t help. I felt like that was the lesson.', [['c:Did you call it in?', 'No. He put it back. Somebody could\'ve fallen in that hole. That was what mattered.'], ['w:He probably never tried it again.', 'He works for me now. Third year. Never stolen a thing. Some people just need somebody to say no and stand there.']]],
        ['c:Was he trying to scam you, or just desperate?', 'Desperate. Had a kid and no job. That\'s why I didn\'t call it in. I gave him work instead.'],
        ['s:Good thing you were there.', 'Somebody\'s kid would\'ve stepped in that hole by dark.']] }
  ],
  dee: [
    { k: 'see', o: 'You\'re walking all the way around the truck before you leave.', a: 'Every time. Lights, tires, brakes, hitch, mud flaps. A blown tire at seventy is a bad day for everybody on the road, not just me.',
      r: [['c:Ever find something on the walk-around?', 'Nail in an inside dual. Couldn\'t see it from the cab. Would\'ve gone in Georgia, in the dark, with a school bus behind me.', [['w:Good thing you look.', 'My dad drove for thirty years. Never skipped it once. Said the truck tells you what\'s wrong if you take the time to listen.'], ['s:Same with a patrol car.', 'Same with anything heavy that goes fast. You check it or you trust luck. Luck runs out.']]],
        ['f:Like a pilot.', 'Pilots have it easy. Nobody cuts them off at the on-ramp.'],
        ['s:Takes discipline.', 'Takes ten minutes. People skip it because ten minutes feels long. It\'s not.']] },
    { k: 'know', o: 'The man at the weigh station who bought you lunch. Did you ever see him again?', a: 'Twice a year at that same weigh station. He\'d honk and wave and yell, "Fifty-three feet, first try!" Last time I saw him he\'d retired. He came out just to buy me lunch again.',
      r: [['w:Sounds like you changed his mind.', 'He said his daughter was learning to drive a truck. He told her about me. That\'s better than lunch.', [['c:Did you ever meet her?', 'Once. At a truck stop in Valdosta. She said, "Are you Dee?" I said yes. She said, "My dad won\'t shut up about you."'], ['w:That\'s a good ending.', 'Best one I\'ve got. Most people who say women can\'t do something never change their minds. He did.']]],
        ['c:Was it hard proving people wrong all the time?', 'Every day for ten years. Then one day nobody said anything anymore. I didn\'t notice when it stopped.'],
        ['f:First try is a good way to win an argument.', 'Only way. You can\'t argue with a parked truck.']] }
  ],
  carl: [
    { k: 'see', o: 'You keep a logbook in the guard shack.', a: 'Every round, every door, every car that pulls into the lot after midnight. Most nights it\'s "all secure" twelve times and one raccoon.',
      r: [['c:Ever written something that mattered?', 'A car with its lights off in the back lot at two in the morning. I wrote down the plate. Three days later a detective came by asking about it.', [['w:That\'s good work.', 'I didn\'t know it was anything. I just wrote it down because it was weird. Weird goes in the book.'], ['s:That\'s how most cases start.', 'That\'s what the detective said. I put it on my fridge. Not the case. The thing he said.']]],
        ['f:What does the raccoon get written down as?', '"Visitor, unauthorized, masked." Every night. Same raccoon. I think.'],
        ['s:Good habit.', 'Only habit that matters on nights. Write it down, because at four a.m. you won\'t remember.']] },
    { k: 'know', o: 'The raccoon that folded your sandwich wrapper. Did you ever catch him?', a: 'Never. I set up a camera once. He walked right up to it and looked in the lens like he was checking his hair. Then he left. Took a granola bar on the way out.',
      r: [['f:He\'s better at this than both of us.', 'I respect him, honestly. He\'s got a route. He knows my rounds. He works nights like me.', [['w:Sounds like a coworker.', 'He\'s the only coworker I see after midnight. I named him Frank. Don\'t tell my boss.'], ['c:Do you leave anything out for him?', 'No. That\'s against the rules. ...A crust, sometimes. A crust isn\'t food.']]],
        ['c:Was the wrapper really folded?', 'Folded in half. Then in half again. I have no explanation. I don\'t need one.'],
        ['s:Locks on the shack now?', 'Locks, a latch, and a brick. He still gets in some nights. I\'ve stopped asking how.']] }
  ],
  shonda: [
    { k: 'see', o: 'Your scale\'s got a sign that says "Weigh it right or take it home."', a: 'Because some people try to sell me rocks in the bottom of the can bag. Or water. One man brought a bag of cans full of sand. I said, sir, I recycle cans, not beaches.',
      r: [['f:Not beaches. I like that.', 'He didn\'t. He came back the next week with honest cans and said sorry. Now he\'s one of my regulars.', [['w:You gave him another shot.', 'Everybody gets one bag of sand. Not two.'], ['c:How do you catch it?', 'You lift enough bags of cans, your arms know what a can weighs. Sand is heavier. Arms don\'t lie.']]],
        ['c:Does that happen a lot?', 'Once a week, somebody tries something. Most people are honest. The ones who aren\'t are bad at it.'],
        ['s:Fair is fair.', 'Exactly. I pay right, you weigh right. That\'s the whole deal.']] },
    { k: 'know', o: 'Paying for college in nickels. What did you study?', a: 'Business. My mama wanted me to be a nurse. I wanted to own something. I bought this yard with my own money, seven years after graduation. She came to the opening in her church hat.',
      r: [['w:She must have been proud.', 'She cried and then she complained about the smell. Both. In that order.', [['c:Does she still come by?', 'Every Saturday with lunch and an opinion. She runs the scale for an hour while I eat. Customers are scared of her.'], ['f:Recycling yards do have a smell.', 'It\'s the smell of money. That\'s what I tell her. She says money shouldn\'t smell like that.']]],
        ['c:Was it hard buying a business?', 'Two banks said no. The third one asked me how I paid for school. I told them about the nickels. He said yes.'],
        ['s:You did it the hard way.', 'Only way I knew. Nickel at a time.']] }
  ],
  lupe: [
    { k: 'see', o: 'You know everybody\'s order before they get to the window.', a: 'Most of them, mijo. The drivers come at five-thirty, the warehouse at noon, the yard crew at two. Same orders, same complaints. I start the burrito when I see the truck.',
      r: [['c:What happens if somebody orders something different?', 'Then I know something happened. A man ordered soup instead of a burrito once. His wife had left. I gave him the soup and an extra tortilla.', [['w:You notice a lot.', 'A lunch counter is a doctor\'s office with better food. You listen, you feed, they come back.'], ['s:Did he come back?', 'Next week he ordered a burrito. That\'s when I knew he was going to be okay.']]],
        ['f:You could run dispatch.', 'I already do. I know where every truck on this side of town is going to be at noon.'],
        ['s:That\'s good service.', 'That\'s remembering. Good service is just remembering.']] },
    { k: 'know', o: 'The man who paid your grandmother back in 1990. What did he say?', a: 'He came in with an envelope and his grandson. He said, "Your grandmother fed me during the strike. I owe her four dollars and twenty cents." With interest, he gave us a hundred.',
      r: [['w:He carried that for almost forty years.', 'He said he thought about it every time he ate a tamale. My grandmother had passed by then. I took the money to her grave and told her.', [['c:What did you do with it?', 'Framed the envelope. The money paid for a new stove. The envelope\'s on the wall behind the register.'], ['w:She\'d have been glad.', 'She\'d have said, "Took him long enough." Then she\'d have fed him.']]],
        ['c:Why did he bring his grandson?', 'He wanted the boy to see a man pay a debt. He said that\'s the only lesson he had left to give.'],
        ['s:Good man.', 'Slow man. Good man.']] }
  ],
  moore: [
    { k: 'see', o: 'You stand by the courtroom door like nothing gets past you.', a: 'Nothing does. Twenty-three years. I\'ve seen every kind of person walk through that door, and every kind of person walk out of it. Different people, usually.',
      r: [['c:What\'s the hardest part?', 'Families. The mother in the second row. I keep tissues in my pocket. Not for anybody. Just in my pocket.', [['w:That\'s kind of you.', 'It\'s a heavy room. Somebody should make it a little lighter. I can\'t change the verdict. I can hand you a tissue.'], ['s:You see a lot of hard days.', 'Every day is somebody\'s hardest day. You learn to keep your face still and your pocket full.']]],
        ['f:Do you ever get to sit down?', 'Lunch, eleven minutes. I time it. Judge Alvarez used to bring me a sandwich when he was on the bench.'],
        ['s:Important job.', 'Quiet job. The important ones usually are.']] },
    { k: 'know', o: 'The man who fainted when he heard not guilty. Did you ever see him again?', a: 'At the grocery store, a year later. He saw me in the cereal aisle and shook my hand so hard I almost fainted. He said, "You caught me." Like that was the main thing that happened that day.',
      r: [['w:For him, maybe it was.', 'Maybe. Everybody else in that room was looking at the verdict. I was looking at him. Somebody has to look at the person.', [['c:What did you say?', 'I said, "Glad you\'re standing." He laughed. His wife was there. She hugged me in front of the Cheerios.'], ['s:That\'s a good habit.', 'Best one I\'ve got. Watch the person, not the paper.']]],
        ['c:Did he thank the judge too?', 'Sent a card. To me, he sent a card and a pie. I think I won.'],
        ['f:Caught by a bailiff, freed by a judge.', 'Big day for him. He said it was the second-best day of his life. The first was his wedding.']] }
  ],
  barnes: [
    { k: 'see', o: 'You\'ve got three case files and a coffee balanced on one arm.', a: 'Four. One\'s under my coat. Defense attorneys carry everything. If I put something down, somebody hands me another file.',
      r: [['c:How many clients do you have right now?', 'A hundred and twelve. Last Friday I learned four of their middle names. That\'s my goal for the year. Know their middle names.', [['w:That\'s a lot of people counting on you.', 'Every one of them thinks they\'re my only case. For the ten minutes I\'m with them, they are.'], ['s:That sounds like too many.', 'It is. Everybody knows it is. We do it anyway, because the alternative is nobody.']]],
        ['f:Want me to carry the coffee?', 'No. If I lose the coffee, I lose the will to live. The files I can replace.'],
        ['s:Busy morning.', 'Every morning. Arraignments wait for nobody.']] },
    { k: 'know', o: 'Your first trial and all those objections. Did you win?', a: 'Lost. Badly. Objected forty-one times, eleven sustained. My client got six months. He sent me a letter from jail that said, "Thanks for yelling for me."',
      r: [['w:He knew you fought for him.', 'He knew somebody was on his side out loud. Some people have never had that. I still have the letter.', [['c:Where is he now?', 'Runs a tire shop in Plant City. He sends me a calendar every year. Every year, tires.'], ['s:That counts for something.', 'It counts for everything. You don\'t always win. You always show up loud.']]],
        ['c:What would you do differently?', 'Object eleven times. The right eleven. That\'s the difference between a first year and a twentieth.'],
        ['f:Forty-one objections. That\'s a record.', 'Courthouse record. Hattie in the clerk\'s office keeps a tally. Nobody\'s beaten it.']] }
  ],
  ray: [
    { k: 'see', o: 'You\'ve got a coffee can on your desk.', a: 'Same kind my first client paid me in. Quarters for the meter now. People come in, they\'re short for parking, they take what they need. Nobody\'s ever emptied it.',
      r: [['c:Nobody?', 'Twelve years. Some take a handful, some put a handful back. It goes up and down. It\'s never been empty.', [['w:That says something about people.', 'It says people mostly do right if you trust them first. That\'s the whole bail business, honestly.'], ['f:I\'ll leave it alone.', 'You can take a quarter. You\'re parked by the hydrant. I saw.']]],
        ['w:That\'s a nice thing to have.', 'Reminds me where I started. Two hours counting quarters. Best two hours I ever spent.'],
        ['s:Unusual for a bail office.', 'I\'m an unusual bail office. Ask around.']] },
    { k: 'know', o: 'The client who paid in quarters and made every court date. Why did he show up when others don\'t?', a: 'I asked him once. He said, "You counted every quarter. Nobody ever took that long with my money." He thought it meant I respected him. He was right.',
      r: [['w:Sometimes that\'s all it takes.', 'Most of my clients miss court because they think nobody expects them to show. Somebody expecting you is a strong thing.', [['c:Do you call them before court?', 'Day before, morning of. Every one. They think I\'m checking on them. I am. It\'s also just a phone call from somebody who knows their name.'], ['s:That helps us too.', 'Fewer warrants for you to serve. You\'re welcome.']]],
        ['c:What happened to him?', 'Case got dropped. He went back to school. He sends me a Christmas card with a quarter taped inside. Every year.'],
        ['s:Respect goes a long way.', 'Longest way there is.']] }
  ],
  hattie: [
    { k: 'see', o: 'That stamp on your desk is worn smooth.', a: 'It\'s the original "FILED" stamp from 1986. They gave me a new one in 2010. I keep the new one in the drawer. This one knows the job.',
      r: [['c:How many times do you think you\'ve used it?', 'I did the math once. About a million. My wrist has opinions about it.', [['w:A million filings. That\'s a lot of people\'s days.', 'Divorces, deeds, adoptions, name changes. Every stamp is somebody\'s big day, good or bad. I try to stamp it straight.'], ['f:Your wrist should get a raise.', 'My wrist should get a pension.']]],
        ['f:Is there a stamp retirement plan?', 'When I go, it goes in a glass case in the lobby. I\'ve already told the judge.'],
        ['s:It\'s held up well.', 'They don\'t make them like this anymore. They don\'t make clerks like me either.']] },
    { k: 'know', o: 'The man who wanted to be called Batman. Did he ever get a name change?', a: 'Third try, he filed for "Bruce." Just Bruce. The judge granted it. He brought me a cupcake with a little bat on it. I still have the bat. Plastic.',
      r: [['f:So he got halfway there.', 'He said it was close enough. He said the judge was a reasonable man and he respected the process.', [['w:That\'s a good attitude.', 'Better than most lawyers I know. He did his paperwork right every time, too. Spelled everything correctly.'], ['c:Does he still come by?', 'Every year on the date it was granted. Says hello, asks how my wrist is. Bruce is a gentleman.']]],
        ['c:Why did he want the name so much?', 'He told me once. His dad called him that when he was little. His dad was gone. He wanted to keep it.'],
        ['s:Persistence pays.', 'Three filings, three fees, one cupcake. The system works.']] }
  ],
  ramos: [
    { k: 'see', o: 'You\'re searching the back seat even though it\'s empty.', a: 'It\'s never empty until I say so. Every transport, before and after. You put somebody back here, you need to know what was here before them.',
      r: [['c:What do people leave back there?', 'Mostly gum. A phone once, a baggie twice, a little girl\'s hair clip I still can\'t explain. Found a key taped under the seat belt buckle one time.', [['s:So you check every time.', 'Every time. You find it on your search, it\'s a note in a report. You miss it, it\'s somebody else\'s problem in a holding cell.'], ['w:The hair clip is strange.', 'Pink. Little butterfly. I turned it in to lost and found. Nobody ever claimed it. I think about it sometimes.']]],
        ['f:When do you get a break?', 'I sit for the drive. That\'s my break. Ninety minutes round trip to county.'],
        ['s:Careful.', 'That\'s the job. Careful every time, or someone gets hurt one time.']] },
    { k: 'know', o: 'The razor blade under your seat from weeks before. Did anyone ever find out who missed it?', a: 'No. Nobody tried very hard. It came out of nowhere and went in a report, and that was that. What changed was me. I take the seat out now. All the way out.',
      r: [['s:That\'s the right lesson.', 'The only lesson. Don\'t blame the last guy. Be the guy who doesn\'t miss it.', [['c:How long does that take?', 'Four minutes. I\'ve done it so many times I could do it blind. I don\'t, though.'], ['w:Somebody\'s safer because of that.', 'Me, mostly. And the next person in that seat. They don\'t know it, but they are.']]],
        ['c:Did it scare you?', 'Not at the time. That night at home, yeah. Kept thinking about everybody I\'d put in that seat for three weeks.'],
        ['w:Good thing you found it.', 'Good thing it wasn\'t found the other way.']] }
  ],
  walt: [
    { k: 'see', o: 'You know everyone who gets on your bus by name.', a: 'Not names. Stops. That\'s Mrs. Garcia from Fourth and Elm, that\'s the twins from the library, that\'s the guy who\'s always one minute late at the hospital stop. I wait for him.',
      r: [['c:You wait for him?', 'Thirty seconds. Every day. He\'s a night nurse going home. Thirty seconds is nothing to me and the whole world to him at six in the morning.', [['w:That\'s a decent thing to do.', 'He brought me a coffee once and didn\'t say why. We both knew why.'], ['s:Doesn\'t that throw off your schedule?', 'I make it up on the bridge. Every driver has a place to make up time. Mine\'s the bridge.']]],
        ['f:Do you have a favorite?', 'The kid who sings in the back seat every morning. Terrible voice. Never stops. Best part of my day.'],
        ['s:You pay attention.', 'Same route, same people, eleven years. You\'d have to try not to notice.']] },
    { k: 'know', o: 'The kid who never said a word, then came back in a suit. What job did he get?', a: 'Engineer at the water plant. He said he used to look out my window and wonder where the pipes went. Now he knows. He said he figured it out on my bus.',
      r: [['w:You were part of that.', 'I just drove the bus. But he remembered. That\'s all I need, somebody remembering.', [['c:Does he still ride?', 'He drives now. Honks when he passes me. Two short ones. That\'s our thing.'], ['s:Good reason to keep driving.', 'Every route has a kid like that. I don\'t always find out which one. That\'s why I keep driving it.']]],
        ['c:Did you know he was listening all those years?', 'No idea. He never said a word. Turns out quiet kids are listening the whole time.'],
        ['f:Nice of him to dress up for it.', 'He said it was a job interview suit. He wore it again just for me.']] }
  ],
  tasha: [
    { k: 'see', o: 'You looked at me like you were checking my color.', a: 'Thirty years in the ER, baby. I check everybody\'s color. You\'re a little pale. You eat today? Don\'t lie to a nurse.',
      r: [['f:I had a granola bar.', 'That\'s not food, that\'s a snack with a lawyer. Go get a real lunch.', [['w:Yes, ma\'am.', 'Good. And drink water. You people run on coffee and nerves.'], ['c:Do you ever stop checking?', 'Never. I checked my pastor last Sunday. Sent him to his doctor. Blood pressure through the roof. He thanked me from the pulpit.']]],
        ['w:It\'s nice to have someone notice.', 'Somebody should. Nobody checks on the people who check on everybody else.'],
        ['s:I\'m fine. Long shift.', 'Long shifts are how fine turns into not fine. Trust me. I worked a few.']] },
    { k: 'know', o: 'The man who came in still holding his fork. What happened to him?', a: 'Heart attack at the dinner table. We got him back. He was holding that fork the whole time. When he woke up, first thing he said was, "Did I finish my dinner?"',
      r: [['w:You were there when he came back.', 'I was the first face he saw. He came back a year later with his wife and a plate of lasagna. For the whole night shift.', [['c:Did he bring the fork?', 'He did. He gave it to me. It\'s in my kitchen drawer. I eat with it on hard days.'], ['w:That\'s a good thing to keep.', 'Thirty years of hard nights, and that fork is what I kept. That tells you something.']]],
        ['c:Why do you think he held on to it?', 'People hold on to the last normal thing. A fork, a phone, a set of keys. It\'s the body saying, I was fine a minute ago.'],
        ['s:Good save.', 'Team save. I just held the fork hand. Somebody had to.']] }
  ],
  leon: [
    { k: 'see', o: 'You\'re mopping the same hall twice.', a: 'First pass for the dirt. Second pass for the shine. The kids come in at seven-thirty. I want them walking into a building that looks like somebody cared.',
      r: [['c:Do they notice?', 'No. That\'s how you know it worked. You only notice a hall when it\'s dirty.', [['w:That\'s a quiet kind of care.', 'Most care is quiet. My mother cleaned houses forty years. Nobody ever noticed her either. I noticed.'], ['s:Same with a lot of jobs.', 'Yours too, I bet. Nobody notices the bad thing that didn\'t happen.']]],
        ['f:I\'d be scared to walk on it.', 'Walk on the right side. The left side\'s still wet. Everybody walks on the left side.'],
        ['s:You take pride in it.', 'Thirty-one years. Somebody has to.']] },
    { k: 'know', o: 'The drawing of you holding a mop like a sword. Do you know who drew it?', a: 'Little boy named Tyler, second grade. He used to wave at me through the window every morning. He\'s in high school now. Still waves.',
      r: [['w:You made an impression on him.', 'He told his teacher I fight the dirt so the kids don\'t have to. Second grade. He understood my job better than my boss.', [['c:Does he know you kept it?', 'I told him last year. He got embarrassed. Then he asked if he could take a picture with it.'], ['f:Knight of the Halls is a good title.', 'Better than "custodian." I tell people that\'s my real title now.']]],
        ['c:Do kids still draw you?', 'Sometimes. Mop with a cape, mop with wings. Never just a mop. Kids don\'t think anybody\'s just anything.'],
        ['s:Worth keeping.', 'On my fridge, twenty years. My wife won\'t let me move it.']] }
  ],
  carmen: [
    { k: 'see', o: 'Something on your stove smells like it\'s been cooking for hours.', a: 'Since five this morning. Habichuelas. Everything good takes all day, and anything that takes ten minutes, you can taste the ten minutes.',
      r: [['c:Who\'s it all for?', 'Everybody. My grandson, his friends, the lady next door who lost her job, whoever walks by hungry. One pot. That\'s the rule.', [['w:That\'s a lot of people to feed.', 'It\'s the same pot whether it\'s three people or thirteen. Just more water and more love.'], ['s:Do people pay you?', 'Pay me? They bring the dishes back clean. That\'s payment. Sometimes a plátano. That\'s a tip.']]],
        ['f:You could feed the whole precinct.', 'Bring them. I mean it. Tuesday, six o\'clock, bring your own plate.'],
        ['s:Smells good.', 'Smells good, tastes better. Sit down, I\'ll get you a bowl.']] },
    { k: 'know', o: 'Your mother fed the whole hill from one pot. Did you learn from watching her?', a: 'From standing on a crate next to her. She gave me the spoon when I was six. She said, stir slow, and listen. I said, listen to what? She said, the pot will tell you.',
      r: [['c:What does the pot tell you?', 'When it needs salt, when it needs time, when it needs more water because more people are coming. You hear it in the bubbles. My grandson thinks I\'m crazy.', [['w:Maybe he\'ll learn too.', 'He\'s twelve. He stirs when I make him. He listens a little. That\'s how it starts.'], ['f:I don\'t think my pots talk to me.', 'Because you don\'t cook. Cook something slow for once. You\'ll hear it.']]],
        ['w:Sounds like she gave you more than a recipe.', 'She gave me a way to be. When I don\'t know what to do for somebody, I cook. I learned that on that crate.'],
        ['s:One pot. Same thing.', 'Same thing. Different hill. Same hunger.']] }
  ],
  priya: [
    { k: 'see', o: 'You\'ve got a whole bag of onions by the truck.', a: 'Forty pounds. I chop every one by hand. A machine makes them too even. Even onions taste like a hospital. Uneven onions taste like a home.',
      r: [['c:How long does all that chopping take?', 'Ninety minutes, and I cry the whole time. The firefighters think I\'m sad. I\'m not sad. I\'m prepping.', [['f:Professional crier.', 'Best in the city. I should put it on the truck.'], ['w:Ninety minutes is a lot of care.', 'It\'s the part nobody sees. They taste it. That\'s enough.']]],
        ['f:That\'s a lot of tears.', 'My mother said a good cook cries before the meal, not after.'],
        ['s:Hard work.', 'Every morning at five. Then the truck, then the line, then the dishes. Then bed. Then onions.']] },
    { k: 'know', o: 'The six firefighters you fed after burning the rice. Do they still come every Tuesday?', a: 'Every single Tuesday. The captain orders for all of them. He says, "the usual, and don\'t burn the rice." Every week. Two years. It\'s still funny to him.',
      r: [['f:Is it still funny to you?', 'Less funny every week. But I laugh. He tips well.', [['w:Sounds like they adopted you.', 'They came when my generator broke last summer and fixed it in twenty minutes. I fed them for free for a month. Now we\'re family.'], ['c:Did you ever burn it again?', 'Once. I didn\'t tell them. I made new rice. Some secrets are for the truck.']]],
        ['w:A bad day turned into regulars.', 'Best mistake I ever made. My mother says there are no mistakes in a kitchen, just new recipes.'],
        ['s:Loyal customers.', 'Loyal and hungry. Best kind.']] }
  ],
  hollis: [
    { k: 'see', o: 'You\'re playing three games at once.', a: 'Three games, three opponents, one clock. Keeps me honest. You play one game, you get lazy. Three games, you have to see the whole board, every board.',
      r: [['c:How do you keep track?', 'I don\'t keep track. I look at each board fresh, like I just walked up. Most people remember what they planned. I look at what\'s there.', [['s:That\'s good advice for anything.', 'It is. Most trouble comes from playing the board you planned instead of the board you got.'], ['w:Sounds like you learned that the hard way.', 'Most lessons worth having, I learned the hard way. That\'s why I share them for free.']]],
        ['f:Can I play the fourth board?', 'Sit down. I\'ll give you a pawn head start. You\'ll need it.'],
        ['s:Impressive.', 'Practice. Twenty years of it. Some of it in places I don\'t recommend.']] },
    { k: 'know', o: 'The man who taught you chess with bread pieces. Do you know what happened to him?', a: 'He got out a year after me. I looked for him for a long time. Found him in a nursing home in Ocala. I brought a real chess set. He still beat me. Then he ate my bishop. Out of habit.',
      r: [['w:You went back for him.', 'He taught me to think three moves ahead. First time in my life anybody showed me there was a three moves ahead. I owed him that visit.', [['c:Do you still visit?', 'He passed in the spring. I play a game for him every Sunday. Black pieces. He always played black.'], ['s:That\'s a real debt to pay.', 'The only kind worth paying. He gave me a way to think. I give it to whoever sits down here.']]],
        ['f:He ate your bishop?', 'Plastic bishop. He just put it in his mouth and laughed. Old habits.'],
        ['c:Why did he use bread?', 'Because bread is what we had. You make the game out of whatever you\'ve got. That was his whole lesson.']] }
  ],
  mo: [
    { k: 'see', o: 'You greet every customer like they\'re walking into your house.', a: 'Because they are. My father\'s rule. The pump is the porch. The counter is the kitchen. You come in, you\'re a guest, even if you\'re only here for gas and a scratch-off.',
      r: [['c:Even the rude ones?', 'Especially the rude ones. A rude guest is usually a tired guest. You give them coffee, they come back nicer. Most of the time.', [['f:Most of the time?', 'The hot dog man never came back nicer. He never came back at all. I think about him sometimes. Where is he throwing hot dogs now?'], ['w:That\'s a generous way to see it.', 'It\'s an easy way. Angry back is more tiring than nice.']]],
        ['w:It shows.', 'Thank you. My father would be happy. He\'d also say the floor needs mopping.'],
        ['s:Good business.', 'Good business is just good manners with a cash register.']] },
    { k: 'know', o: 'The customer who threw a hot dog at you. What did your father say when you told him?', a: 'He laughed until he coughed. Then he said, "Did you give him a napkin?" I said no. He said, "Next time, a napkin." That was his whole answer.',
      r: [['f:A napkin. That\'s the whole answer?', 'That was his whole philosophy. You don\'t win by throwing back. You win by being the one who still has manners.', [['w:Your father sounds like a good man.', 'He was. He ran this station nineteen years. I\'ve run it twelve. I still hear him when somebody\'s rude.'], ['c:Did you ever get to use the napkin?', 'Once. A man threw a coffee. I handed him a napkin. He looked at it, looked at me, and apologized. My father was right.']]],
        ['c:Was he still running the station then?', 'He was in a lawn chair out front. Watching me. He watched everything I did that first year.'],
        ['s:Patience is hard.', 'It\'s easier than being the man with mustard on his shirt.']] }
  ],
  bea: [
    { k: 'see', o: 'There\'s flour all the way up your arms.', a: 'Since four this morning. Flour, sugar, a little dough in my hair. The early customers don\'t care. The bakery smells like heaven and I smell like a bakery.',
      r: [['c:What time do you start?', 'Three-forty-five. The donuts don\'t make themselves. My mother made them at four, so I make them at three-forty-five. A little competition with a dead woman.', [['f:Are you winning?', 'Never. Her glaze was better. Everybody who remembers says so. I don\'t argue.'], ['w:She\'d be proud of the shop.', 'She\'d rearrange the shelves and tell me the coffee\'s weak. That\'s how she\'d be proud.']]],
        ['f:You look like a powdered donut.', 'That\'s the uniform. Here, take one. Look like me.'],
        ['s:Long morning.', 'Long morning, short afternoon. I\'m in bed by eight. The donuts don\'t wait.']] },
    { k: 'know', o: 'When you\'re angry you make coffee and wait. Does that still work?', a: 'Mostly. Last month the oven broke at five in the morning, a hundred dozen orders. I made coffee. I drank coffee. I waited. Then I called Big Earl and he fixed it with a coat hanger.',
      r: [['f:A coat hanger?', 'Don\'t tell the inspector. It\'s still in there. Best part of the oven now.', [['c:How long did you wait?', 'One cup. Ten minutes. Then I could think. Angry, I\'d have kicked the oven and broken my foot.'], ['w:Big Earl to the rescue.', 'He came in his pajamas. I paid him in donuts. He said that was the best rate he ever got.']]],
        ['w:Your mother knew a lot.', 'She knew dough and she knew people. Same thing, really. Both need time.'],
        ['s:Good rule.', 'Best rule in the shop. You can taste angry dough. People can taste it.']] }
  ],
  lewis: [
    { k: 'see', o: 'You walk the same route every morning.', a: 'Thirty-four years I carried mail on these streets. I retired. My legs didn\'t. They still want to go house to house. So I let them.',
      r: [['c:Do people still wave?', 'More now than when I carried. Now they have time to talk to me. When I carried, I had six hundred stops and no time.', [['w:Sounds like you miss it.', 'I miss the dogs. And the old ladies who waited by the box. Most of them are gone now. I still walk past their houses.'], ['s:You know every house.', 'Every house, every gate, every loose step. If something changes on this route, I notice. Your people should ask me sometimes.']]],
        ['f:Do your legs ever take a day off?', 'Christmas. And they complain about it the whole day.'],
        ['s:Good exercise.', 'Doctor says I have the heart of a fifty-year-old. I\'m eighty. I credit the route.']] },
    { k: 'know', o: 'Brutus, the dog who chased you and then walked the route with you. What happened to him?', a: 'He lived to fifteen. Walked with me every day for nine of them. When he got too old to walk, I\'d stop at his gate and sit with him on my break.',
      r: [['w:You were his friend.', 'He was mine first. Nobody else wanted to walk with the mailman. He did it for free.', [['c:Did his family know?', 'They called me when he passed. I was the second call. After the vet. I went over and helped bury him under the mango tree.'], ['s:Loyal dog.', 'Bit everybody else on the route. Not me. Not once. Loyalty is a choice, even for a dog.']]],
        ['c:How did you win him over?', 'Same time every day, same voice, same biscuit. Took a year. Dogs want you to be the same every day. So do people.'],
        ['f:Bit everybody else?', 'Meter reader, two plumbers, a Jehovah\'s Witness. Never the mailman. He had standards.']] }
  ],
  andy: [
    { k: 'see', o: 'You\'ve got a checkers board and a chess board set up side by side.', a: 'Checkers for the kids who are scared of chess. Chess for the ones who think checkers is easy. Both of them learn the same thing. Slow down and look.',
      r: [['c:Who wins more?', 'The kids. Eventually. That\'s the goal. If they never beat me, I\'m not teaching, I\'m just showing off.', [['w:That\'s a good way to teach.', 'An old Marine taught me that way. He let me lose four hundred times. Then he let me win once. I never forgot how that felt.'], ['s:Makes sense.', 'Every kid needs to win the first time on their own. You can\'t give it to them. You can just wait for it.']]],
        ['f:Which one do you like better?', 'Chess. Don\'t tell the checkers kids.'],
        ['s:A lot of kids come here?', 'Twenty after school. Some for the games. Some because it\'s quiet and somebody notices if they\'re missing.']] },
    { k: 'know', o: 'The Marine who taught you chess in physical therapy. Did you ever beat him?', a: 'Once. Game four hundred and one. He knocked his king over, shook my hand, and said, "Now you can teach." Then he went home. I never saw him again. He\'d done his part.',
      r: [['w:And now you teach.', 'Every afternoon. Every kid who sits down, I think about him. Six hours in a chair, and he gave me a reason to sit there.', [['c:Do you know his name?', 'Only his last name. Lamb. Big guy, missing two fingers. He played with three. Still beat me four hundred times.'], ['s:He knew what he was doing.', 'He knew I needed something to do with my head while my legs learned to work again. Chess was the excuse.']]],
        ['c:Was it hard, the physical therapy?', 'Hardest year of my life. The chess made it a year instead of forever. That\'s the best way I can say it.'],
        ['f:Four hundred losses. That\'s patience.', 'That\'s stubbornness. Same thing with better posture.']] }
  ],
  sunny: [
    { k: 'see', o: 'You\'re checking every single tree by hand.', a: 'Every tree, every morning. Leaves tell you everything. Too yellow, too dry, a spot, a bug. You catch it on one tree, you save the row.',
      r: [['c:How many trees is that?', 'Eleven hundred. Takes three hours. My grandpa did it in two. He knew where to look. I\'m still learning.', [['w:He taught you a lot.', 'Everything I know about these trees, I learned walking behind him. He talked to them. I thought he was crazy. Now I do it.'], ['s:That\'s dedication.', 'It\'s just farming. You don\'t check, you lose. Trees don\'t forgive.']]],
        ['f:Do the trees have names?', 'Rows have names. Trees have numbers. The big one at the end is Grandpa. Don\'t laugh.'],
        ['s:Early start.', 'Up at five. The trees don\'t care what time you like to get up.']] },
    { k: 'know', o: 'Your grandpa said "then we plant half" after the freeze. Did you replant?', a: 'Every tree we lost. Took six years for them to bear fruit. Grandpa didn\'t see most of them. The row we replanted is my best row now.',
      r: [['w:He planted for you.', 'He knew he wouldn\'t see them. He planted them anyway. That\'s the most hopeful thing I\'ve ever watched a person do.', [['c:Do you plant like that now?', 'Every year, a few trees I\'ll be too old to pick. For my daughter. That\'s how it works.'], ['s:That\'s farming.', 'That\'s farming. You never plant for yourself. You plant for whoever\'s next.']]],
        ['c:Do freezes still happen?', 'Every few years. I\'ve got smudge pots in the barn. Same ones. I sit up with my daughter now. Same as he did with me.'],
        ['s:Good philosophy.', 'Only one that works out here. You lose half, you plant half.']] }
  ],
  jamal: [
    { k: 'see', o: 'You\'re carrying a whole crate of records.', a: 'Found three good ones at the thrift store this morning. Three out of three hundred. That\'s a good day. Most days, zero.',
      r: [['c:What makes a record good?', 'One song that makes people stand up. One. Doesn\'t matter if the rest is garbage. One song that gets the aunties dancing.', [['f:The aunties are the toughest crowd?', 'Toughest and best. Get the aunties up, everybody follows. My grandma taught me that.'], ['w:You must listen to a lot of music.', 'All day. Every record, every song, start to finish. My neighbors know all my favorites now. Whether they want to or not.']]],
        ['f:You need a bigger crate.', 'I need a bigger apartment. My records already took the couch.'],
        ['s:Patient work.', 'Three hundred records for three good songs. Same as anything good. You dig.']] },
    { k: 'know', o: 'Your grandma taught you to dance in her kitchen. Does she come to the plaza?', a: 'Every Saturday. Front row, folding chair. If she\'s not dancing by the third song, I change the record. She\'s my test. Eighty-four years old, never wrong.',
      r: [['w:She\'s still teaching you.', 'Every week. She grades me after. "Third song was weak, baby." She\'s always right.', [['c:What does she like best?', 'Anything with horns. Anything from when she was young. She says new music has no horns. She\'s not wrong.'], ['f:Tough critic.', 'Toughest in the city. Better than any review.']]],
        ['c:What happens when she dances?', 'Everybody else gets up. Nobody wants to be sitting down while an eighty-four-year-old is dancing. It\'s like a dare.'],
        ['s:Good test.', 'Only test that matters. The crowd follows her.']] }
  ],
  ines: [
    { k: 'see', o: 'There\'s a dog in your waiting room who won\'t stop shaking.', a: 'That\'s Pepper. She shakes from the parking lot to the exam room every visit. Then I give her a treat and she remembers she likes me. Every time. Like it\'s new.',
      r: [['c:Is she sick?', 'Just scared. Some dogs are like that. She\'ll be fine. Her owner shakes more than she does.', [['w:Sounds like you take care of both of them.', 'Half of being a vet is the owner. The dog doesn\'t know what I\'m saying. The owner hangs on every word.'], ['f:Does the owner get a treat too?', 'A lollipop. I keep them for the kids. The grown-ups take them too.']]],
        ['w:Poor thing.', 'She\'ll forget by tomorrow. Then she\'ll be scared again next time. Dogs are honest about fear.'],
        ['s:Busy morning.', 'Six surgeries, four checkups, one parrot who swears. Normal Tuesday.']] },
    { k: 'know', o: 'Bruno, the police dog who was your first patient. Did you see him again?', a: 'Every six months until he retired. Then his handler adopted him. They came in together, both gray. The handler said, "We\'re both retired now. We take naps."',
      r: [['w:That\'s a good retirement.', 'Best one I\'ve seen. Bruno slept on his feet at the office. He\'d earned it.', [['c:How long did he live after?', 'Four more years. Long time for a big dog. His handler said the naps were good for him.'], ['s:Working dogs earn that.', 'More than most of us. They give everything and ask for a ball.']]],
        ['c:Was he a good patient?', 'Perfect. Sat still for everything, even shots. His handler said he\'d been through worse. I believed him.'],
        ['f:Both gray, both napping.', 'They had matching blankets. I have a picture. It\'s on my desk.']] }
  ],
  pearl: [
    { k: 'see', o: 'You\'re doing the crossword in pen.', a: 'I\'m ninety-one. I\'ve earned pen. If I get it wrong, I write the right one bigger, over the top. Same as life.',
      r: [['f:Same as life. I like that.', 'I\'m full of these. Sit down long enough and you\'ll hear all of them.', [['w:I\'d like that.', 'Then come back Tuesdays. That\'s the hard crossword. I need somebody to blame.'], ['c:What\'s the hardest one you\'ve done?', 'Sunday, 1977. Took me all week. My husband did one clue and took credit for the whole thing.']]],
        ['c:How long have you been doing them?', 'Since 1950. Seventy-some years. Every day except the day my husband died. And the next day, I did two.'],
        ['s:Good for the mind.', 'Sharper than you, honey. What\'s a seven-letter word for "patient officer"? Don\'t answer. It\'s a test.']] },
    { k: 'know', o: 'The sailor with the shiny shoes who never wrote. Do you ever wonder about him?', a: 'Sometimes. Probably married someone in Norfolk with shiny shoes of her own. I hope so. I had a better life than a letter. But I remember the shoes.',
      r: [['w:You married a better man.', 'Fifty-two years. He never had shiny shoes. Scuffed every pair. I loved every scuff.', [['c:What was he like?', 'Quiet. Kind. Bad at crosswords. He\'d hand me the pen and say, "You do it, Pearl." Every morning for fifty-two years.'], ['s:Sounds like a good life.', 'A very good one. The sailor was a nice dance. Frank was the whole song.']]],
        ['c:Why do you think he never wrote?', 'Young men say things at dances. I didn\'t mind. I had my own plans. I was nineteen and very busy.'],
        ['f:Shiny shoes are a warning sign.', 'Now you\'re learning. Never trust a man who spends more time on his shoes than his letters.']] }
  ],
  nash: [
    { k: 'see', o: 'That grass is cut in a perfect checkerboard.', a: 'Three hours every morning. You mow one direction, then the other, and the light hits the blades different. People think it\'s paint. It\'s just grass leaning.',
      r: [['c:Who taught you that?', 'Groundskeeper at my old ballpark. I played there for two seasons. Mowed there for ten. The mowing was better.', [['w:You found the right job.', 'I found the job that keeps me on a ball field. Close enough.'], ['s:It shows.', 'Players notice. They walk out and look down. That\'s my applause.']]],
        ['f:You could do my yard.', 'I don\'t do yards. Yards don\'t appreciate it.'],
        ['s:A lot of work.', 'Every day the field\'s open. Grass doesn\'t take days off, so I don\'t.']] },
    { k: 'know', o: 'Your one at-bat, when you passed the runner. Why was it your best mistake?', a: 'Because I got called out and walked back to the dugout and everybody was laughing, and I laughed too. Turns out I liked the game more than winning it. That\'s how I knew I\'d be okay without playing.',
      r: [['w:That\'s a good thing to know about yourself.', 'Took me a long time to see it that way. For a year it was just embarrassing. Then it was funny. Then it was the truest thing I knew.', [['c:Do you still play at all?', 'Softball on Sundays. I play first base. I never run past anybody anymore. I watch where I\'m going.'], ['s:Most people never figure that out.', 'Most people never get called out that bad. It helps.']]],
        ['c:Did your coach say anything?', 'He said, "Nash, you\'ve got the legs. Now get the eyes." Then he sent me down. Never got the eyes.'],
        ['f:Off the wall, though.', 'Off the wall! First and only. I still have the ball. Nobody believes me.']] }
  ],
  cora: [
    { k: 'see', o: 'You\'ve got a little notebook tied to your cart.', a: 'That\'s for the lost kids. Name, time, where I found them, who came for them. Twenty-three so far. Every one of them got home.',
      r: [['c:Twenty-three lost kids?', 'Riverwalk on a Saturday. Parents look at their phones, kids look at the ice cream. The kids come to the cart. Ice cream is a lighthouse.', [['w:They\'re lucky you\'re here.', 'I give them a cup while they wait. Nobody cries holding ice cream. Then I call it in and we wait together.'], ['s:Good that you call it in.', 'Every time. Even the ones whose mom shows up in two minutes. Your people taught me that. You write it down.']]],
        ['f:A lighthouse with sprinkles.', 'Exactly. Sprinkles on the lighthouse.'],
        ['s:Smart to write it down.', 'You remember better when you write it. And if something ever goes wrong, there\'s a record.']] },
    { k: 'know', o: 'Number nineteen, the boy who wasn\'t lost at all. Does he still come by?', a: 'Every Saturday with his mom. He sits on the bench next to the cart and tells me about school while she shops. He\'s seven. He says he\'s my assistant.',
      r: [['w:Sounds like you have an assistant.', 'He counts the spoons. He\'s very serious about the spoons. I pay him in sprinkles.', [['c:Why do you think he wanted to sit with you?', 'His mom told me later. His grandmother used to sell ice cream in Puerto Rico. He thought I looked like her.'], ['f:Spoon counting is important work.', 'Very important. We haven\'t lost a spoon since he started.']]],
        ['c:Did his mom panic?', 'She came running. Then she saw him sitting there eating vanilla and talking. She sat down too. We all had ice cream.'],
        ['s:Not every lost kid is lost.', 'Some are just looking for somebody. That\'s what I learned from nineteen.']] }
  ],
  eli: [
    { k: 'see', o: 'You\'re checking every life jacket buckle one at a time.', a: 'Every jacket, every buckle, every strap, every morning. Forty jackets. A broken buckle looks fine until somebody needs it.',
      r: [['c:Ever found a bad one?', 'Two this year. Cracked plastic, you couldn\'t see it till you pulled. They go in the trash with a hammer first, so nobody fishes them out.', [['s:A hammer?', 'A bad jacket in a trash can is a free jacket to somebody. I don\'t want my broken jacket on anybody\'s kid.'], ['w:That\'s careful.', 'The river\'s calm ninety-nine days out of a hundred. I check for the hundredth.']]],
        ['f:Forty jackets is a lot of buckles.', 'A hundred and twenty buckles. I could do it asleep. I don\'t.'],
        ['s:Good routine.', 'Only routine I never skip. The rest of the shop can be a mess. The jackets can\'t.']] },
    { k: 'know', o: 'The paddle behind your counter. Whose was it?', a: 'My friend Danny\'s. We ran this place together for eight years. He went out alone one evening in a storm we both knew was coming. They found the canoe. The paddle washed up a week later.',
      r: [['w:I\'m sorry.', 'Thank you. It was a long time ago. I still hear him laughing at customers who paddle in circles.', [['c:Is that why you check every jacket?', 'He wasn\'t wearing one. Said it was too hot. That\'s why every jacket, every morning. That\'s why I don\'t rent when the sky looks wrong.'], ['s:You keep the place going for him.', 'For both of us. Half of everything in here, he picked out. I don\'t change it.']]],
        ['c:Do customers ever ask about it?', 'Sometimes. I tell them it\'s for luck. I don\'t tell them it didn\'t bring him any.'],
        ['s:Thank you for telling me.', 'You asked straight. Most people don\'t. They look at it and look away.']] }
  ],
  toby: [
    { k: 'see', o: 'Your mailbag looks like it\'s about to burst.', a: 'Tuesday. Catalogs. Every store in America decided to send a catalog on Tuesday. My shoulder hates Tuesday.',
      r: [['c:Do people actually read them?', 'Mrs. Hall on Willow reads every one, cover to cover, and then calls the stores to complain about the prices. It\'s her hobby.', [['f:Good hobby.', 'Better than mine. My hobby is icing my shoulder.'], ['w:Sounds like you know your route well.', 'Mr. Lewis, the carrier who trained me, said know the people, not the addresses. Addresses don\'t notice when you\'re late. People do.']]],
        ['f:Want help carrying it?', 'Federal mail, officer. You touch it, you\'re carrying it for life.'],
        ['s:Hard on the back.', 'Hard on everything. Good for the legs, though. The man who trained me is eighty and walks faster than me.']] },
    { k: 'know', o: 'Mr. Lewis made you walk the route without a cart. Do you still see him?', a: 'Every morning. He walks the same streets I carry. He\'s retired, so he walks slower and talks more. He tells me which gate sticks and which dog is new.',
      r: [['w:Sounds like he\'s still training you.', 'He\'ll be training me till one of us dies. He corrected my sorting last week. He doesn\'t even work there anymore.', [['c:Do you mind?', 'No. Don\'t tell him. He\'s usually right. The new dog on Elm bit the guy before me. Mr. Lewis warned me first.'], ['f:Retired, but not really.', 'He retired from the paycheck. Not from the route.']]],
        ['c:Was he right about learning with your feet?', 'Completely. I know where every crack in the sidewalk is. I could do this route with my eyes closed. I don\'t, but I could.'],
        ['s:Good teacher.', 'Hard teacher. Same thing, usually.']] }
  ],
  tess: [
    { k: 'see', o: 'You\'ve got your hand on that switch lever like you know exactly when to pull.', a: 'I do. Freight comes in on a schedule, and the schedule is a liar. So I listen. You can hear a train change speed a mile out if you\'re quiet.',
      r: [['c:What does a mile out sound like?', 'Like a hum in the rail. You put your hand on it, you feel it before you hear it. My grandmother taught me that. She worked this tower in the sixties.', [['w:Same job, same tower.', 'Same window. Same lever, actually. They replaced the handle. The rest is hers.'], ['s:You trust that over the schedule?', 'Always. The schedule is somebody in an office. The rail is the truth.']]],
        ['f:Do you ever get to pull it just for fun?', 'Never. Every pull goes in the log. Fun doesn\'t go in the log.'],
        ['s:Focused job.', 'You look away for one minute at the wrong time and two trains want the same track. I don\'t look away.']] },
    { k: 'know', o: 'Your grandmother\'s initials in the window frame. Did she know you\'d end up here?', a: 'She hoped. She brought me up here when I was eight, and I sat on that stool and watched the freight. She said, "Someday, if you want it." She died before I got the job. I carved my initials the first day.',
      r: [['w:She\'d be proud.', 'I think so. I talk to her sometimes. Up here at night, it\'s just me and the trains and those two letters.', [['c:What do you tell her?', 'Which trains were late. She\'d want to know. She kept a list of every late train for thirty years. I have the list.'], ['s:Good to have that.', 'Most people don\'t get to work right next to their grandmother\'s name. I\'m lucky.']]],
        ['c:Did anyone notice you carved it?', 'My supervisor. He said that\'s damaging company property. Then he said he\'d never seen it. Then he walked away.'],
        ['f:An hour with a pocketknife.', 'Neatest hour of my life. Didn\'t want my letters to look worse than hers.']] }
  ],
  hector: [
    { k: 'see', o: 'Your garage floor is cleaner than my kitchen.', a: 'I sweep it twice a day. Once to clean it, once to check I cleaned it. Forty years at the shipyard, a dirty floor meant somebody got hurt.',
      r: [['c:Did people get hurt?', 'A man slipped on a rod somebody left lying around. Fell between two plates. He lived. He never welded again. After that, I swept.', [['w:You carried that a long time.', 'You see one bad fall, you see every rod on every floor after that.'], ['s:Clean floors save people.', 'Clean floors, clean welds, clean habits. It\'s the same lesson in three places.']]],
        ['f:I should hire you.', 'I\'m retired. I\'ll sweep for coffee. Strong coffee.'],
        ['s:Old habit.', 'Good habit. The old ones usually are.']] },
    { k: 'know', o: 'The foreman who cut your first weld in half. Do you still think about him?', a: 'Every weld I ever did, I imagined him with the grinder. Four hundred practice welds before he said "good." He said it once. I remember the day. Rain, a Tuesday.',
      r: [['w:One "good" after four hundred tries.', 'Worth more than a thousand easy ones. When he said it, I knew it was true. That\'s why I listened to him.', [['c:Did you ever teach like that?', 'I trained twelve welders. I cut their first welds open too. Two of them still send me Christmas cards. The rest probably hate me.'], ['s:Hard way to learn.', 'Only way that sticks. You see the holes, you never forget the holes.']]],
        ['c:What did a good weld look like when he cut it?', 'Solid, all the way through. No holes, no gaps. Like a bone. He held it up to the light and said "good" and handed it back.'],
        ['f:Did he ever smile?', 'Once. At his own retirement party. It scared everybody.']] }
  ],
  ivy: [
    { k: 'see', o: 'You\'re moving really slowly around those hives.', a: 'Slow is the whole trick. Bees don\'t mind you if you don\'t surprise them. Fast hands, loud voice, sudden moves, that\'s when they decide you\'re a problem.',
      r: [['c:Do you ever get stung?', 'Couple times a week. Usually my fault. I got in a hurry, or I smelled like bananas. Bees hate bananas.', [['f:Bananas?', 'Smells like their alarm. Never eat a banana before you open a hive. Learned that one the hard way. Eleven stings.'], ['w:And you keep doing it.', 'Of course. The honey\'s worth it. The bees are worth it. Eleven stings is a bad day, not a reason to quit.']]],
        ['f:Sounds like most traffic stops.', 'Same rules, I bet. Slow hands, calm voice, no surprises.'],
        ['s:Patience.', 'That\'s the job. You can\'t rush a hive. You can\'t rush honey either.']] },
    { k: 'know', o: 'Your first hive swarmed onto your mailbox. How did you get them back?', a: 'Cardboard box, a bedsheet, and about two hours of being very calm. You put the box under them and shake once, hard. If the queen falls in, they all follow.',
      r: [['c:Did you get the queen?', 'Second try. The first time I got half the bees and none of the queen. They all flew back to the mailbox. The mailman watched from across the street.', [['f:Did he deliver after that?', 'Not for a month. Best month of my life, like I said. No bills.'], ['w:Sounds like you didn\'t give up.', 'Second try, shaking like a leaf. Got her. That hive is still going, ten years later.']]],
        ['w:Brave.', 'Stubborn. My grandmother kept bees in Georgia. I wasn\'t going to call her and say I lost my first hive to a mailbox.'],
        ['s:Good technique.', 'Box, sheet, shake. Same thing every time. The calm is the hard part.']] }
  ],
  wanda: [
    { k: 'see', o: 'Those binoculars look older than I am.', a: 'They were my father\'s. 1961. He bought them to watch the Navy ships come in. I use them to watch warblers. He\'d think that was a waste. He\'d be wrong.',
      r: [['c:What are you watching for today?', 'A painted bunting. Male. Bright blue head, red chest, green back. Like a kid colored him in. He\'s been near the rail yard all week.', [['w:I\'ll keep an eye out.', 'Please do. You see a bird like a crayon box, call me. I\'ll come running. Well, walking quickly.'], ['f:A bird like a crayon box. I\'d remember that.', 'Everybody remembers their first painted bunting. Mine was 1983. I cried.']]],
        ['w:Good way to remember him.', 'He\'s with me every morning at five. That\'s more time than we spent together when he was alive.'],
        ['s:Still work well?', 'Better than new ones. They made things to last back then. So did he.']] },
    { k: 'know', o: 'The merlin on the boxcar. What did the yard crew say?', a: 'Nothing at first. Then one of them came over and asked to look through my binoculars. Big man, tattoos, hard hat. He looked for a long time and said, "That\'s a beautiful bird." Then he blew the horn.',
      r: [['w:That\'s a nice moment.', 'Two hundred species and that\'s the one I remember best. Not the bird. The man looking at the bird.', [['c:Did he become a birder?', 'He keeps a list now. Forty-two birds, all from the rail yard. He calls me when he sees a new one. My friend Hector, the retired welder, introduced us properly later.'], ['s:Birds bring people together.', 'They do. Nobody fights while they\'re looking at a merlin.']]],
        ['c:What made it the two-hundredth?', 'I\'d been looking for a merlin for six years. They\'re fast. You see one for three seconds. This one sat on a boxcar for ten minutes like it was waiting for me.'],
        ['f:He blew the horn for a bird?', 'For a bird, and for me. Best celebration I\'ve ever had.']] }
  ],
  pat: [
    { k: 'see', o: 'You\'ve got a map on the wall covered in pins.', a: 'Every truck I\'ve got on the road right now. Blue pins moving, red pins stopped, yellow pins late. I move them by hand. The computer does it too. I don\'t trust the computer.',
      r: [['c:Why not trust the computer?', 'Computer says a truck\'s moving. I call the driver, he\'s been parked at a diner for an hour. The pins are what the drivers tell me. Drivers I trust.', [['w:You know your drivers well.', 'Every one of them. Their wives\' names, their kids\' birthdays, which ones need a call at three in the morning to stay awake.'], ['s:Same as dispatch for us.', 'Same exact job. You\'re a voice in the dark that knows where everybody is.']]],
        ['f:That\'s a lot of pins.', 'Forty-one tonight. I count them every hour. Sometimes twice.'],
        ['s:Old school.', 'Old school works when the power goes out.']] },
    { k: 'know', o: 'The driver you talked down off the bridge. What did you say to him for two hours?', a: 'Mostly I asked him about his truck. What was wrong with it, what he\'d fix. Then about his daughter. Then about what he\'d eat if he could eat anything. Two hours of small things. Small things keep people here.',
      r: [['w:That\'s a lot of patience.', 'He needed somebody to stay on the line. I stayed on the line. That\'s all I did.', [['c:How is he now?', 'Eleven years later he\'s my best driver. Checks in every two hours, on the dot. Every time, he says "still here, Pat." Every time.'], ['s:You saved his life.', 'He saved it. I just kept him company while he did.']]],
        ['c:Did you have training for that?', 'None. I was a dispatcher. I just talked. Afterwards I took a class. Turns out I did most of it right by accident.'],
        ['s:Small things.', 'Small things are what people come back for.']] }
  ],
  lou: [
    { k: 'see', o: 'You\'ve got a stack of trucks waiting and you\'re not rushing any of them.', a: 'Rushing a brake job is how people end up on the news. They can wait an hour. Their families would rather they wait an hour.',
      r: [['c:Do the drivers get mad?', 'Every day. They\'re paid by the mile. I get it. I show them the worn part. Once they see it, they sit down and drink their coffee.', [['w:You show them instead of telling them.', 'Telling doesn\'t work. A brake pad worn to the metal works.'], ['s:Fair way to do it.', 'Only way. I don\'t want anybody thinking I\'m padding the bill.']]],
        ['f:Must be a lot of coffee.', 'We go through a pot an hour. The coffee\'s the only thing in here that\'s rushed.'],
        ['s:Safety first.', 'Safety first, second and third. Money\'s fourth.']] },
    { k: 'know', o: 'The driver with his kids in the sleeper and no brakes. Did he ever come back?', a: 'Every time he passes through. He brings the kids in to say hi. The little one calls me "the brake man." I gave her a brake pad once. She keeps it in her backpack.',
      r: [['w:You probably saved all of them.', 'Maybe. That\'s the thing with brakes. You never find out what didn\'t happen. You just know it might have.', [['c:Why was he driving like that?', 'Behind on money. Couldn\'t afford the repair. I fixed it and let him pay over six months. He paid every cent.'], ['s:Good call keeping him there.', 'Only call. I\'d rather have an angry driver than a sad funeral.']]],
        ['c:What made him cry?', 'I showed him the pads and said, "Your kids were riding on this." He just sat down on the floor of the bay.'],
        ['f:The brake man. Good title.', 'Better than any certificate on my wall.']] }
  ],
  alvarez: [
    { k: 'see', o: 'You walk past the courthouse but you never go in.', a: 'Twenty-two years inside. I don\'t need to go in. I just like to see it\'s still standing. Like checking on an old friend through the window.',
      r: [['c:Do you miss it?', 'I miss the people. The clerk, the bailiff, the reporter. I don\'t miss deciding things about strangers\' lives. That never got lighter.', [['w:That\'s a heavy job.', 'It is. I made the best calls I could with what was in front of me. I lost sleep over some of them. I should have.'], ['s:Somebody has to do it.', 'Somebody does. I\'m glad it\'s not me anymore. That\'s an honest answer.']]],
        ['f:Still watching over it.', 'Somebody should. The judges now are very young. They look about your age.'],
        ['s:Good habit.', 'Old habit. A judge walks past the courthouse every morning. It\'s just my feet that haven\'t retired.']] },
    { k: 'know', o: 'The officer who said "I didn\'t see it" under oath. Why did that matter so much?', a: 'Because every other witness that week saw everything. Perfectly. He was the only one who told me what he didn\'t know. One honest "I don\'t know" is worth ten perfect stories.',
      r: [['s:I\'ll remember that on the stand.', 'Please do. Say what you saw, say what you didn\'t, and don\'t fill the gap. The gap is where the truth gets lost.', [['c:What happened to the case?', 'The defendant went home. The other stories didn\'t hold up once his did. The truth needs one honest person in the room.'], ['w:That\'s good advice. Thank you.', 'It\'s the only advice I have. Thirty years of it, and that\'s what it comes down to.']]],
        ['c:Did you ever tell him?', 'I couldn\'t, from the bench. When I retired I wrote him a letter. He wrote back. He said he was scared to say it. He said it anyway.'],
        ['w:It\'s hard to admit what you don\'t know.', 'Hardest thing in a courtroom. Most people would rather sound sure than be honest.']] }
  ],
  nico: [
    { k: 'see', o: 'You know everybody\'s order as soon as they walk in.', a: 'Lawyers are creatures of habit. Oat milk, extra shot, one sugar, stirred counterclockwise. I\'m not joking about the counterclockwise.',
      r: [['c:Who orders it counterclockwise?', 'A judge. I won\'t say which one. I stirred clockwise once by accident. She knew. She drank it anyway, but she knew.', [['f:You\'ll never make that mistake again.', 'Never. I practice counterclockwise at home. My roommate thinks I\'ve lost it.'], ['w:She sounds particular.', 'Particular and kind. She tips twenty percent and remembers my birthday. Counterclockwise is a small price.']]],
        ['f:What\'s my order, then?', 'You haven\'t ordered enough times. Come back three more mornings and I\'ll know.'],
        ['s:Good memory.', 'You learn it or you get yelled at by a man in a suit at seven-fifteen. Strong motivation.']] },
    { k: 'know', o: 'The two lawyers who finally paid for each other\'s coffee. Have they spoken yet?', a: 'Not a word. But now they take turns. One week him, one week her. Still no talking. Yesterday he held the door. She nodded. I almost dropped the milk.',
      r: [['f:That\'s practically a friendship.', 'In this building? That\'s practically a marriage.', [['c:Why do you think they stopped not speaking?', 'Somebody told me they had a big case against each other years ago. Bad one. Maybe this is how they say it\'s over.'], ['w:Sounds like they\'re getting there.', 'Slowly. Coffee by coffee. I\'m rooting for them.']]],
        ['c:What do you think happened between them?', 'No idea. That\'s the best part. I don\'t want to know. I just want to watch.'],
        ['s:Some things don\'t need words.', 'Some things just need an extra shot and somebody to pay for it.']] }
  ],
  greer: [
    { k: 'see', o: 'Your hands keep moving like you\'re typing even when you\'re not.', a: 'Twenty-eight years on a steno machine. My fingers write down everything people say whether I want them to or not. I typed my grocery list on the table at breakfast.',
      r: [['c:Even regular conversations?', 'Everything. My husband says something and my fingers twitch. He says, "Are you recording me?" I say no. I\'m lying. My fingers are.', [['f:I\'ll watch what I say.', 'Too late. I got "I\'ll watch what I say." Every word.'], ['w:Twenty-eight years is a long time to listen.', 'It is. I\'ve heard every kind of worst day out loud. You learn to be gentle with people in the hallway.']]],
        ['f:Can you type this conversation?', 'Already did. In my head. Your grammar is fine.'],
        ['s:Must take focus.', 'Total focus. If I miss a word, it\'s gone from the record forever. That\'s my nightmare.']] },
    { k: 'know', o: 'You typed your own divorce. How did you get through it?', a: 'The same way I get through every hearing. One word at a time. I didn\'t let myself think about what the words meant. That came later. In the car. For a long time.',
      r: [['w:That must have been hard.', 'It was. But afterwards I knew something. Every person in that courtroom is doing what I did. Getting through it one word at a time.', [['c:Did it change how you do your job?', 'I keep a box of tissues by the witness stand now. Nobody asked me to. Somebody should.'], ['s:You kept the record straight.', 'It\'s the cleanest transcript I ever made. I\'m proud of it, in a strange way.']]],
        ['c:Why did you type it yourself?', 'Scheduling. They said I could swap out. I said no. I wanted it done right. Typical me.'],
        ['s:Strong of you.', 'Stubborn, mostly. Strong was later.']] }
  ],
  felix: [
    { k: 'see', o: 'You have a whole drawer of stamps and seals.', a: 'Notary seal, embosser, date stamp, "COPY" stamp, "RECEIVED" stamp, and one that says "PAID" that I\'ve never used. I\'m saving it for a special occasion.',
      r: [['c:What would be special enough?', 'I don\'t know yet. Somebody paying off a house, maybe. Somebody\'s last loan. I\'ll know it when I see it.', [['w:That\'s a nice thing to save it for.', 'Everybody comes in here with paperwork. I like to think about what the paperwork means to them.'], ['f:You\'ve really never used it?', 'Eleven years. I test it once a year on a napkin, so it doesn\'t dry out. Then I put it back.']]],
        ['f:Is there a stamp for everything?', 'Almost. I\'m still looking for one that says "Please read before signing."'],
        ['s:Organized.', 'In this job, organized is the difference between a valid deed and a lawsuit.']] },
    { k: 'know', o: 'The will written on a napkin. What did it say?', a: 'Everything to his wife, except his fishing gear, to his grandson. Two lines and a signature. It was the clearest will I\'ve ever seen. Lawyers write forty pages and say less.',
      r: [['w:He knew exactly what mattered.', 'His wife and his grandson, in that order. Some people know. You can tell when they walk in.', [['c:Did the family know about it?', 'The grandson came in a year later to get a copy. He\'d been fishing with the gear. He wanted to frame the napkin.'], ['s:Clear is best.', 'Clear is everything. Most legal trouble comes from people saying too much.']]],
        ['c:Was it really valid?', 'Signed, dated, witnessed by two waitresses. Notarized by me. Valid. I checked twice.'],
        ['f:Best day of your career.', 'Still is. Nothing beats a napkin.']] }
  ],
  ada: [
    { k: 'see', o: 'You\'re wearing gloves just to turn pages.', a: 'Oil from your skin eats old paper. Slowly, over years. These pages have lasted a hundred and thirty years. I\'m not going to be the one who ruins them.',
      r: [['c:What\'s the oldest thing down here?', 'A land deed from 1887. Signed with an X by a man who couldn\'t write and witnessed by two who could. I check on it every month like a patient.', [['w:You take care of them like people.', 'They are people. Every page is somebody who lived here. I\'m the last person who remembers some of them.'], ['s:That\'s an important record.', 'The whole city\'s history is on these shelves. One flood and it\'s gone. So I check the humidity twice a day.']]],
        ['f:Do the gloves ever come off?', 'At lunch. And never near the 1890s.'],
        ['s:Careful work.', 'Slow work. Nobody hurries in an archive. That\'s why I like it.']] },
    { k: 'know', o: 'The marriage license from 1902. How did you find the great-grandchildren?', a: 'They came in to get their own license. Same last names, both families. I recognized them from the old record. I went down to the stacks, came back up, and showed them their great-grandparents\' signatures.',
      r: [['w:That must have been something to see.', 'The bride cried. The groom pretended not to. They got married in the same courtroom. I went. They invited the archivist.', [['c:Do you get invited to a lot of weddings?', 'That was the only one. I wore my good gloves. White ones.'], ['s:Good thing you remembered the names.', 'It\'s my job to remember names nobody else remembers. That day, it mattered.']]],
        ['c:How did you know the names?', 'I\'d cataloged that book the year before. Names stick to me. My sister says I remember dead people better than live ones.'],
        ['f:A wedding gift from 1902.', 'Best gift they got. Better than a toaster.']] }
  ],
  booker: [
    { k: 'see', o: 'You\'re polishing every name on the memorial by hand.', a: 'Four hundred and twelve. A cloth and a little wax. Takes me all morning. I do it because somebody should, and because I can.',
      r: [['c:Do you know any of the names?', 'Six of them. We served together. I polish those last. I take my time on those.', [['w:I\'m sorry for your friends.', 'Thank you. They were good men. Most of them were younger than you are.'], ['s:That\'s a lot of names.', 'Every one of them was somebody\'s whole world. That\'s why they all get the same polish. No favorites. Except the six.']]],
        ['w:Thank you for doing it.', 'You don\'t have to thank me. Just read one of the names when you walk by. That\'s all any of us want.'],
        ['s:You do this every day?', 'Every day but Sunday. Sunday I sit on the bench and keep them company.']] },
    { k: 'know', o: 'Polishing the names until you can see your face. Why your face?', a: 'So they can see me. That\'s how I think of it. My squad leader said a clean boot shows you respect the uniform. A clean name shows you respect the man. When I see my face, they see I came.',
      r: [['w:That\'s a beautiful way to think about it.', 'It\'s just an old man with a rag. But it matters to me. And to the families who come.', [['c:Do families come by?', 'All the time. A woman came last month to show her granddaughter her grandfather\'s name. The name was shining. She asked who polished it. I said, a friend.'], ['s:Respect is a daily thing.', 'Daily. Like your boots. Like your report. You show up and you do it right, every day.']]],
        ['c:What was your squad leader like?', 'Strict. Fair. He\'s on that wall, third row. One of the six. I polish him last of all, and slowest.'],
        ['s:Good lesson.', 'Best one I ever got. Took me a war and fifty years to understand it.']] }
  ]
};

// what you say back to the first thing they tell you (owner's call, 2026-12-01: "like they are actually listening to one
// another"). Whatever opened the talk (the weather, the hour, the call you came from, something you said last time,
// something they heard about you, something honest they decided to tell you) gets replies that answer it, in three
// tones, and they answer your answer. Five ways to say each, five ways they answer.
export const HEARD = {
  wet: { w: ['You doing all right in this?', 'Stay dry in there, okay?', 'Hope your roof is holding up.', 'Good to see you staying in out of it.', 'Is your place okay with all this water?'],
    f: ['I passed soaked an hour ago.', 'I\'m just going to be wet now. It\'s who I am.', 'The car leaks too, so it\'s fair.', 'My socks gave up first.', 'I\'ve been wetter. Not today, but I have.'],
    s: ['Rain like this brings the crashes.', 'Roads are bad. People are driving like it\'s dry.', 'The low streets are filling up.', 'Busy night for us in this.', 'Stay off the roads if you can.'],
    re: { w: ['I\'m fine. Dry as a bone in here. It\'s you I worry about.', 'Holding up. The gutter on the left is not.', 'I\'m all right. Thank you for asking.', 'Fine, fine. You\'re the one out in it.', 'We\'re okay. A bucket under one spot, that\'s all.'],
      f: ['Ha. Okay, tough guy.', 'Wet is a lifestyle. I respect it.', 'Your socks are smart. They quit.', 'Then you\'ve got nothing to lose.', 'You sound like my husband after fishing.'],
      s: ['I heard the sirens already. Go careful.', 'I know. Watch the underpass, it fills first.', 'I\'m not going anywhere. You be careful.', 'I believe it. Go.', 'I\'ll stay put. Wave when you pass, so I know you\'re fine.'] } },
  cold: { w: ['Are you keeping warm enough?', 'Do you have heat in there?', 'Bundle up tonight, okay?', 'Hope you\'ve got a good blanket.', 'Don\'t sit out here too long in this.'],
    f: ['Cold? This is a heat wave somewhere.', 'My hands stopped working an hour ago.', 'I\'m wearing everything I own.', 'Coffee might save me.', 'I can\'t feel my nose. Is it still there?'],
    s: ['We\'re checking on people sleeping outside tonight.', 'Cold nights get busy.', 'If you see anybody out in this, call us.', 'Space heaters cause fires on nights like this. Be careful.', 'It\'s supposed to get colder.'],
    re: { w: ['I\'m fine. Two sweaters. Don\'t worry about me.', 'The heat works when you hit it. I hit it.', 'I will. You too.', 'Three blankets and a cat. I\'m fine.', 'Just a minute more. Then inside.'],
      f: ['Still there. Red, but there.', 'Ha. Your nose is fine. Your jacket is the problem.', 'Florida cold. Nobody owns a coat.', 'Then go get the coffee.', 'Everything you own? I see one jacket.'],
      s: ['That\'s good of you. Some won\'t come in on their own.', 'I believe it. Go, then.', 'I will. There\'s a man who sleeps by the bus shelter. Check there.', 'I unplug mine at night. My daughter made me promise.', 'Then I\'m staying in.'] } },
  hour: { w: ['Somebody\'s got to be. Glad it\'s us.', 'Good to see a friendly face out here.', 'You too. Long day for both of us.', 'Better with somebody else awake.', 'I don\'t mind it. It\'s quiet.'],
    f: ['I\'m only half up. The other half is in bed.', 'My coffee\'s working harder than I am.', 'Nights and I have an arrangement.', 'I don\'t know what day it is anymore.', 'Early, late, it\'s all the same coffee.'],
    s: ['It\'s the shift. You get used to it.', 'Quiet hours are when things happen.', 'Somebody has to be on.', 'It\'s not so bad. Fewer cars.', 'That\'s the job.'],
    re: { w: ['That\'s nice of you to say. Hours like this, a friendly face is something.', 'It is quiet. I like it too. Don\'t tell anybody.', 'We\'re the night club. Very exclusive.', 'Glad it\'s you out there. Really.', 'It is better. Talking to somebody keeps me awake.'],
      f: ['Ha. Same. My half\'s asleep in the chair.', 'Your coffee needs a raise.', 'Some arrangement. The nights are winning.', 'Tuesday. I think. Close enough.', 'Same coffee, different mug. That\'s the trick.'],
      s: ['I suppose you do. Still, take care of yourself.', 'That\'s what worries me. Stay sharp.', 'And I\'m glad somebody is.', 'Fewer cars, more strange ones. Watch out.', 'All right. Just be careful.'] } },
  call: { w: ['Everyone\'s okay. Thanks for asking.', 'It worked out. Nobody got hurt.', 'It\'s fine now. Thanks for checking.', 'All good. It\'s nice of you to ask.', 'Everyone went home safe.'],
    f: ['You hear everything, huh?', 'News travels faster than I drive.', 'How do you know already?', 'Word gets around, I see.', 'Remind me to never keep a secret here.'],
    s: ['Can\'t say much about it.', 'It\'s handled. That\'s all I can say.', 'It\'s taken care of.', 'Just a call. It\'s done now.', 'I can\'t talk about it, sorry.'],
    re: { w: ['Good. That\'s all I wanted to hear.', 'Thank God. You never know with sirens.', 'Okay. Then I can stop worrying.', 'Good. You look tired, though.', 'That\'s the best news all day.'],
      f: ['Somebody\'s cousin\'s neighbor told somebody. That\'s how it works here.', 'Faster. We had it before you got there.', 'This block has better radios than you do.', 'Everybody knows everything. That\'s a neighborhood.', 'No secrets on this block. You should know that by now.'],
      s: ['I understand. I won\'t ask.', 'Fair. As long as it\'s handled.', 'Okay. I just like to know people are all right.', 'Sure, sure. Not my business.', 'I get it. You can\'t say.'] } },
  noticed: { w: ['Thanks. That means something, coming from you.', 'That\'s nice to hear.', 'I appreciate that.', 'Thank you. I\'m trying.', 'Good to know it shows.'],
    f: ['Don\'t tell my sergeant. She\'ll make me do more of it.', 'I\'m going to pretend I didn\'t blush.', 'You\'re going to make me nervous now.', 'I\'ll put that on my résumé.', 'Careful, I might believe you.'],
    s: ['Just doing the job.', 'It\'s what we\'re supposed to do.', 'That\'s the idea.', 'Trying to get it right.', 'Somebody taught me well.'],
    re: { w: ['I mean it. Not everybody out there does.', 'You should hear it more often.', 'Keep doing it. People notice.', 'It shows. Don\'t let them change that.', 'Good. Stay like that.'],
      f: ['Ha. Your secret\'s safe.', 'You did blush. I saw.', 'Good. A little nervous is healthy.', 'Put it right at the top.', 'Believe me. I\'m old, I\'m always right.'],
      s: ['Then do it like that every day.', 'Lots of people are supposed to. Not all of them do.', 'Well, it\'s working.', 'You are. Keep going.', 'Then they taught you right.'] } },
  promise: { w: ['Not yet. I haven\'t forgotten, though.', 'I remember. I\'m sorry it\'s taking so long.', 'Not yet. I meant it, and I still do.', 'I haven\'t. I owe you that.', 'I\'m still on it. I promise. Again.'],
    f: ['Caught me. Not yet.', 'You don\'t forget anything, do you?', 'I was hoping you\'d forget.', 'Busted. Give me a little longer.', 'Not yet. But I like that you remembered.'],
    s: ['Not yet. I\'ll get it done.', 'No. I should have by now.', 'Not yet. That\'s on me.', 'I haven\'t. I\'ll fix that.', 'No excuses. Not yet.'],
    re: { w: ['Okay. I believe you. Just don\'t make me ask again.', 'I know you meant it. That\'s why I asked.', 'Good. People forget. I\'m glad you didn\'t.', 'Okay. That\'s honest. I\'ll take honest.', 'Then I\'ll keep waiting. I don\'t mind.'],
      f: ['I never forget a promise. Ask my ex.', 'Nope. Not a thing.', 'Not a chance. I wrote it down.', 'A little longer. Not forever.', 'Remembering is my job. Keeping it is yours.'],
      s: ['Good. Then do it.', 'At least you say so straight.', 'All right. I\'ll hold you to it.', 'I appreciate you not making excuses.', 'Okay. I\'ll be here when you do.'] } },
  quote: { w: ['I meant it. I\'m glad it stayed with you.', 'I\'m glad it helped.', 'I still mean it.', 'I hoped it would land.', 'That\'s good to hear.'],
    f: ['I said that? I sound smarter than I am.', 'Did I? Write it down, it won\'t happen again.', 'Wow. Somebody listened to me.', 'Don\'t tell anybody I said something useful.', 'I don\'t remember being that wise.'],
    s: ['What have you been thinking?', 'Did it change anything?', 'What did you decide?', 'And?', 'Good or bad thinking?'],
    re: { w: ['It did. More than you know.', 'It stuck. I think about it in the mornings.', 'I know you did. That\'s why it stayed.', 'It landed. Right where it needed to.', 'It did help. Thank you for saying it.'],
      f: ['You did. And you\'re smarter than you think.', 'Too late. I already wrote it down.', 'Somebody always listens. That\'s the scary part.', 'Your secret\'s safe with me.', 'You were. For about one sentence.'],
      s: ['That maybe I was making things harder than they had to be.', 'It did. I made a phone call I\'d been putting off.', 'I decided to try. That\'s all. Try.', 'And I\'m doing a little better. That\'s the and.', 'Good thinking. Mostly.'] } },
  gossip: { w: ['Everyone came out okay. That\'s what matters.', 'I\'m just glad nobody got hurt.', 'It was a long night. It ended right.', 'It turned out fine.', 'I had good people with me.'],
    f: ['Don\'t believe everything you hear.', 'The story\'s already bigger than it was.', 'I was slower than they\'re saying.', 'It was mostly a lot of running.', 'My legs are still mad about it.'],
    s: ['It was just a call.', 'It\'s the job.', 'I can\'t really talk about it.', 'It got handled.', 'It\'s done now.'],
    re: { w: ['That\'s the right thing to care about.', 'Good. That\'s good.', 'I\'m glad. You look like you need sleep, though.', 'Good people with you. That\'s how it should be.', 'Then I\'m proud of you. Say thank you.'],
      f: ['Too late. In my version, you jumped a fence.', 'That\'s how it works here. Next week you\'ll have flown.', 'Slower? They said you were a blur.', 'Running is the whole job some nights.', 'Ice them. Your legs earned it.'],
      s: ['Just a call. Okay. Still, it was something.', 'Sure. A job most people couldn\'t do.', 'I understand.', 'All right. As long as you\'re fine.', 'Okay. I won\'t ask more.'] } },
  heart: { w: ['Thank you for telling me that.', 'I\'m glad you told me.', 'That means a lot, that you\'d say it.', 'I\'m here. Take your time.', 'Thank you. I mean it.'],
    f: ['That\'s more than I expected on a Tuesday.', 'I didn\'t know that about you.', 'You\'re full of surprises.', 'Well. Now I know something.', 'Huh. I wouldn\'t have guessed.'],
    s: ['How long have you carried that?', 'Does anybody else know?', 'Is there anything that would help?', 'That\'s a lot.', 'Do you want to talk about it?'],
    re: { w: ['I don\'t say it to many people. You listen. That\'s why.', 'I needed to say it to somebody. You were here.', 'It\'s easier said out loud. Thank you for hearing it.', 'Thank you. Really.', 'I know you\'re there. That\'s why I said it.'],
      f: ['Most people don\'t. That\'s the idea.', 'There\'s a lot you don\'t know. Give it time.', 'Everyone is, if you ask.', 'Don\'t tell anybody. I have a reputation.', 'Nobody would. That\'s how I like it.'],
      s: ['A long time. It\'s lighter now. A little.', 'Almost nobody. Now you.', 'Just this. Somebody listening.', 'It is. But I\'m all right.', 'Not today. Maybe another day. Thank you for asking.'] } },
  memory: { w: ['I\'m glad it worked out.', 'That\'s good to hear. Really.', 'I\'m glad I could help.', 'It means a lot that you remember.', 'Thank you for telling me.'],
    f: ['You\'re making me look good.', 'Don\'t tell my sergeant. She\'ll expect it every time.', 'I\'ll take the credit, thanks.', 'Write that in my file.', 'Finally, something went right.'],
    s: ['How are things now?', 'Is everything still all right?', 'Good. Anything else I should know?', 'Just doing the job.', 'Glad it held up.'],
    re: { w: ['I don\'t forget the people who show up.', 'It did. Because of you.', 'You did more than you know.', 'Of course I remember. You were there.', 'Good. Now you know.'],
      f: ['You looked good already. Now you look better.', 'Your secret\'s safe.', 'Take it. You earned it.', 'If I could, I would.', 'More than one thing goes right around you.'],
      s: ['Better. A lot better.', 'Still fine. Still thankful.', 'Not right now. I\'ll tell you if there is.', 'Not everybody does the job like that.', 'It did. It\'s still holding.'] } }
};
export function heardKind(key) { if (!key) return null; if (/^wx-(rain|storm)$/.test(key)) return 'wet'; if (/^wx-cold$|^s-holiday$/.test(key)) return 'cold'; if (/^t-(early|late)$/.test(key)) return 'hour'; if (/^call-/.test(key)) return 'call'; if (/^(style|tone|rank)-/.test(key)) return 'noticed'; return null; }

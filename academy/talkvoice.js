// Each regular's own words for the everyday moments of a conversation (owner's call, 2026-11-30: "every person has their
// own voice and everyone talks differently"). game.js npcTalk uses these instead of the shared lines when a person has
// them. Loop: the city remembers (the people on your beat); feeds the regulars' talk and trust, reads the hour and the
// calendar (birthdays).
// Slots, all in the person's own voice:
//   joke: [when your weather joke lands, when it doesn't]
//   deflect: what they say when something's wrong and they don't want to say yet (before you ask "You okay?")
//   help: how they ask you a work question
//   tip: [a lead near {place}, a vague hunch, what they tell a cop they don't know yet]
//   bday: [a few days ahead, {when} = "tomorrow" / "in 3 days"; letting it slip on the day; thanks; their plans]
//   ask: their own questions for you: [question, [[your answer, their reply], [your answer, their reply]]]
//   today: what they're up to [morning, afternoon, night]
//   story: more about them, for "So what's your story?"
// Nothing here assumes you know something they haven't told you.
const A = {};
export const TALK = A;

// ---------- Downtown ----------
A.delgado = {
  joke: ["Ha! Okay, okay. You're funny. Not hot-dog-vendor funny. But funny.", "Yeah, yeah. Listen, you want a dog or you want to do comedy?"],
  deflect: "Me? I'm good, I'm good. Slow day. It's fine. You want mustard?",
  help: "Hey, you're a cop, settle something. My brother-in-law says he knows the law. He doesn't know nothing.",
  tip: ["Listen, I'm not saying nothing, but guys keep hanging around {place}. They don't buy hot dogs. Who doesn't buy a hot dog?", "Something's off over there. I don't know what. I just got a feeling, you know?", "Me? I sell hot dogs. I don't see nothing. You come back, we'll talk."],
  bday: ["My birthday's {when}. Sixty-one. My daughter's making me take the day off. Can you believe that?", "You know what today is? My birthday. And I'm here. Where else am I gonna be?", "Aw, look at you. Come here. Free dog. No, it's free, don't argue.", "My daughter's taking me to the Olive Garden. I'm gonna pretend I hate it."],
  ask: [["You got a girl? A guy? Somebody?", [["\"Working on it.\"", "Working on it. Okay. Don't work too long, that's how I lost five years."], ["\"Job comes first right now.\"", "The job. Sure. The job don't bring you soup when you're sick."]]],
    ["They feed you at that academy or what?", [["\"Sort of.\"", "Sort of. That's a no. Here."], ["\"They try.\"", "They try. I try too, and I'm better at it."]]]],
  today: ["Morning I do the prep. Onions, peppers. My eyes, every day, like I'm watching a movie.", "Lunch rush. Lawyers, mostly. They tip bad and they talk loud.", "Night? I'm packing up. Bad for business after dark. The rats get brave."],
  story: ["I came here with forty dollars and a cousin who said he had a job for me. No job. I bought a cart instead.", "The alligator? Okay. 2009. It came up the storm drain right there, sat in front of my cart for an hour. I gave it a hot dog. It didn't eat it. Very rude."]
};
A.pruitt = {
  joke: ["Heh. My squad had a guy who said that every day for twelve years. You'd have liked him.", "Hm. Gerald, the gray pigeon, didn't laugh either."],
  deflect: "Knees. Weather. Nothing. Sit down.",
  help: "Question for you, cadet. They changed the rules on me since I retired. Tell me if I'm right.",
  tip: ["Two guys been walking {place} slow. Real slow. Looking at doors, not at the street. Thirty years, I know that walk.", "Something's wrong on that block. Can't tell you what. Hair on my neck.", "I don't know you yet, cadet. I tell things to cops I know."],
  bday: ["Birthday's {when}. Eighty. Don't tell anybody. Especially not the birds.", "I'm eighty today. My pigeon Gerald brought me nothing. Typical.", "Thanks. Didn't need it. Appreciate it anyway.", "Same as every day. Bread for the birds. Maybe a donut. A cop donut, as a joke."],
  ask: [["You keep your weapon side away from people when you talk to them?", [["\"Always.\"", "Good. Watch yourself doing it, though. You'll forget the day you're tired."], ["\"I try to.\"", "Trying's for the academy. Out here it's a habit or it's nothing."]]],
    ["Who's your FTO going to be?", [["\"Don't know yet.\"", "Pray it's somebody who yells. The quiet ones let you make mistakes."], ["\"Somebody good, I hope.\"", "Hope. Heh. Okay."]]]],
  today: ["Morning shift with the birds. Best part of the day. They don't talk back.", "Afternoon I watch the street. Old habit. I count how many people jaywalk. Today it's nineteen.", "Getting dark. My wife always wanted me home by dark. I still go."],
  story: ["My first night on patrol my training officer made me drive with the windows down in January. Said you hear things before you see them. He was right. I hated him for a year.", "I worked a beat with no radio for a week once. Radio broke, no spare. You learn to talk to people when there's nobody to call."]
};
A.dot = {
  joke: ["Ha! Hon, that's a truck-stop joke. I love a truck-stop joke.", "Mm-hm. Cute. You want pie or you want to keep trying?"],
  deflect: "Oh, I'm fine, hon. Long night. They're all long nights.",
  help: "Hon, settle a bet for me. The cook says one thing and I say the other. Loser buys the coffee.",
  tip: ["Booth by the window, couple of guys been coming in, real quiet, staring out toward {place}. They tip weird. Too much. I don't like it.", "I don't know, hon. Something's off tonight. I can feel it in my feet.", "Sweetie, I don't know you yet. Come in for coffee a few times and we'll see."],
  bday: ["It's my birthday {when}, hon. Don't you dare tell the cook. He'll sing.", "Somebody told the cook. It's my birthday. He sang. Twice.", "Aw, hon. Okay. That's sweet. Now sit down before I cry in the coffee.", "Same thing every year. I work, then I go home and eat the leftover pie. It's my favorite night."],
  ask: [["How do you take your coffee? Don't tell me. Let me guess.", [["\"Black.\"", "Black. Huh. Okay, I had you as a cream. I'm usually right. I'll watch you."], ["\"Cream and sugar.\"", "Told you. Never wrong."]]],
    ["You sleeping, hon? Night shift people forget.", [["\"Some.\"", "Some. Put a blanket over the window. Real dark. Trust me."], ["\"Not really.\"", "Mm. Come in after, I'll give you decaf and you won't even know."]]]],
  today: ["Morning? Hon, I'm asleep in the morning. I'm only here 'cause Linda called out.", "Afternoon's dead. I fill the ketchups and listen to the scanner.", "This is my time. Truckers, nurses, cops, and whoever just had the worst night of their life. I keep the pot full."],
  story: ["I've been here twenty-six years. Started at nineteen. My mother said it was temporary. My mother's been gone ten years and I'm still temporary.", "One night a guy proposed in booth six. She said no. He finished his pie. Most dignified thing I ever saw."]
};
A.marcus = {
  joke: ["Ha! Okay, that's good. I'm stealing that. Okay, I gotta go.", "Yeah, okay. Hey, I got a delivery. You're funny though. Kind of."],
  deflect: "I'm good. Yeah. Just, it's a lot today. Whatever. I'm good.",
  help: "Real quick, can I ask you something? Like, a law thing? Thirty seconds.",
  tip: ["Okay, real quick. Same van, {place}, three days in a row, nobody unloading. Nobody unloads nothing. Weird, right? Okay. Bye.", "Something's weird over that way. I don't know. I ride past a lot of stuff. This was weird.", "I don't really know you, man. No offense. I just ride."],
  bday: ["My birthday's {when}. Twenty-nine. I'm gonna ride the whole loop twenty-nine times. No I'm not. Maybe.", "It's my birthday! Nobody knows. I'm telling you 'cause you're here.", "Thanks, man. For real. That's, yeah. Okay, I gotta go.", "Tacos with my roommates. Then probably sleep. I'm old now."],
  ask: [["You ever ride? Like, a bike, not a car.", [["\"Not since I was a kid.\"", "You should. You see the whole city different. Slower. Kind of."], ["\"Sometimes.\"", "Oh, nice. Come out on a Sunday. We do a loop. No cops though. Well, you, fine."]]]],
  today: ["Morning's packages. Lawyers want their paper before nine, like the world ends.", "Afternoon I'm on the clock. Six more drops. Clock's running.", "Night I ride for me. Downtown's empty. It's the best."],
  story: ["I got doored on Second Street my first year. Lay in the road, guy gets out, yells at ME. Cop stopped, helped me up, made him pay for the wheel. I wave at every cop since.", "I used to want to be a pilot. Now I just go fast at ground level. Close enough."]
};
A.okafor = {
  joke: ["Mm. Very good. I'm smiling on the inside. That's where I keep it.", "Officer. This is a library."],
  deflect: "I am perfectly well, thank you. The returns cart is not.",
  help: "Officer, a patron asked me something I couldn't answer, which I find irritating. Help me look it up properly.",
  tip: ["Someone has been using our public computers to look at property records near {place}. Every day. Same records. I don't snoop. I notice.", "Something is off about a patron this week. I can't articulate it. I dislike things I can't articulate.", "We don't discuss patrons with people we don't know, officer. Even officers."],
  bday: ["My birthday is {when}. I tell no one. The staff found out anyway. There will be a cake in the break room and I will be gracious.", "The staff put a cake in the break room. It's my birthday. I was gracious.", "Thank you. That is kind, and unnecessary, and I'll take it.", "A new book, a bath, and nobody asking me where the restrooms are."],
  ask: [["What are you reading right now? And don't say your training manual.", [["\"Just the training manual.\"", "Mm. I'll put something on hold for you. You'll pick it up or I'll know."], ["\"Nothing, honestly.\"", "Honesty. Good. Come back and fix it."]]]],
  today: ["Mornings are toddler story time. I am not the reader. I am the one who stops the screaming.", "Afternoons I fight the printer. The printer is winning.", "Evenings are students and the lonely. I like the evenings."],
  story: ["I organized my mother's spice cabinet alphabetically when I was seven. She moved it all back. I did it again. We did this for a year. She called it our war.", "A man once returned a book forty-one years late. He paid the fine in full, in coins. I didn't have the heart to tell him we waive those."]
};
A.kevin = {
  joke: ["Ha! Okay. Yeah. That's good. I'm going to use that in a ticket reply.", "Oh. Was that, okay. Sorry. I was thinking about a router."],
  deflect: "Me? Fine. Totally fine. Everything's fine. That's what I tell the tickets too.",
  help: "Can I ask you something? It's not tech. I'm out of my depth. Which, rare. Kind of rare.",
  tip: ["Okay, maybe nothing, but someone keeps trying to log into the guest wifi from a car near {place}. Every night. Same laptop. Nerds notice things.", "Something's off in the logs. I can't explain it to a non-IT person. That's not an insult. It's a, yeah.", "I'm not supposed to share stuff with people I don't, like, know. Policy. Sorry. Nice uniform though."],
  bday: ["Fun fact, my birthday's {when}. Thirty-four. That's a ticket number I'd close fast.", "So it's my birthday. Nobody said anything. Which, I mean, I didn't tell anybody. That's on me.", "Oh! Wow. Okay. Thank you. That's, I wasn't expecting that. Thank you.", "Pizza and a game I've been saving. Big night. Huge."],
  ask: [["Have you, okay, real question, have you ever actually turned your radio off and on?", [["\"Yes. It worked.\"", "IT WORKS. I keep saying it. Nobody believes me."], ["\"No.\"", "Try it. Next time. For me. For science."]]]],
  today: ["Mornings everybody's password expired. Every morning. Same people.", "Afternoon I'm in the server room. It's ninety. I've accepted it.", "Night I'm patching. The building's quiet. I like it. Don't tell anyone."],
  story: ["I applied to be a dispatcher first. Velvet interviewed me. She said I had a nice voice and no spine. She was right. She got me this job instead.", "I fixed the mayor's laptop once. It was a sticker over the webcam. He thanked me like I saved his life."]
};

A.walt = {
  joke: ["Heh. I'll tell that one to the 7:15 crowd. They need it.", "Mm. I'll stick to driving."],
  deflect: "Oh, I'm alright. Long route today. That's all.",
  help: "Mind if I ask you something? A rider asked me and I didn't want to tell him wrong.",
  tip: ["Fella's been riding to {place} and back three times a day. Doesn't get off. Doesn't talk. Just looks out the window at the same block.", "Something's off on the back half of my route. Can't put my finger on it.", "I don't know you yet, officer. Ride with me a few times."],
  bday: ["Birthday's {when}. The muffin lady doesn't know. I'm hoping for two muffins anyway.", "It's my birthday. The muffin lady brought two. I don't know how she knew.", "Well, thank you. That's real nice.", "Driving. Then dinner with my sister. Same as last year."],
  ask: [["You ever ride the bus? Just to ride it?", [["\"Not yet.\"", "Do it once. End to end. You'll see the whole city get on and off."], ["\"When I was a kid.\"", "Then you know. Some things don't change."]]]],
  today: ["First run's at five-forty. Same faces. Same seats.", "Midday's quiet. Retired folks and the pharmacy crowd.", "Last run tonight. That's when people tell you their whole life story."],
  story: ["Kid used to ride my bus to school every day. Never said a word. Last year he got on in a suit, said he got the job, and shook my hand. That's the whole story. That's enough.", "I've had three babies almost born on my bus. Almost. All three made it to the hospital. One of them's named Walter."]
};
A.tasha = {
  joke: ["(laughs) Okay. That one got me. Don't let it go to your head.", "Mm-hm. Drink some water and tell me that again."],
  deflect: "I'm fine. I'm a nurse. We're always fine. That's the problem.",
  help: "Let me ask you something. Somebody on my street asked me, and I don't guess. Not in my house.",
  tip: ["Somebody's been coming and going at {place} at three in the morning. Same time. You don't keep ER hours unless you're up to something or you're a nurse.", "Something over there isn't right. I don't know what. I've got thirty years of a bad feeling and it's usually right.", "I don't know you, baby. I'll tell you things when I've seen you come back."],
  bday: ["My birthday's {when}. My daughter thinks I don't know about the party. I know about the party.", "It's my birthday. I'm sitting on my porch. That's the gift.", "Well, thank you, baby. That's sweet.", "My daughter's throwing me a surprise party. I'll act surprised. I've been practicing."],
  ask: [["When's the last time you ate a vegetable? Don't lie.", [["\"Yesterday.\"", "Mm. Ketchup's not a vegetable."], ["\"I don't remember.\"", "That's what I figured. Come here."]]],
    ["You sleeping?", [["\"Enough.\"", "There's no such thing as enough on nights. There's less bad."], ["\"No.\"", "Dark room, cold room, no phone. Do it once. You'll thank me."]]]],
  today: ["Morning I walk. Two miles. My knees file a complaint every day.", "Afternoon I sit here and diagnose everybody who walks by. Silently. Mostly.", "Night I can't sleep. Thirty years of night shift, your body never forgets."],
  story: ["My first night in the ER a man came in with a fork in his hand. Not stabbed. Holding it. Wouldn't let go. Turned out he'd been eating dinner when it all started. I've never forgotten that fork.", "I delivered a baby in the parking lot once. Mother named her after the parking garage. Level C. Celia. Close enough."]
};
A.leon = {
  joke: ["(laughs quietly) That's a good one. The kids would like that.", "Mm. I'm not much of a joke person. Sorry."],
  deflect: "Oh, I'm okay. Just tired. The floors don't care how I feel.",
  help: "Can I ask you something? One of the kids asked me. I told her I'd find out the real answer.",
  tip: ["I lock up at eleven. Somebody's been sitting in a car outside {place} every night when I leave. Lights off. Just sitting.", "Something felt off on my walk to the car last night. I don't know. I just walked faster.", "I'm sorry. I don't really know you yet. I don't like to talk about people I'm not sure about."],
  bday: ["It's my birthday {when}. The kids don't know. I'd like to keep it that way. They'd make a card. I'd cry.", "The kids found out. It's my birthday. There's a card on my cart. I cried.", "Thank you. I'll tell my wife somebody remembered.", "My wife's making pot roast. That's my favorite. She knows."],
  ask: [["Did you have somebody at school who was nice to you? A teacher, somebody?", [["\"I did.\"", "Good. Hold on to that. Maybe tell them, if you can."], ["\"Not really.\"", "Oh. I'm sorry. Then you know why it matters."]]]],
  today: ["I'm going home soon. Day shift takes it from here.", "Sleeping, mostly. I'm only up because of the dentist.", "Waxing the gym floor tonight. It's the best night of the month. Don't tell anybody that."],
  story: ["A boy left me a drawing once of me holding a mop like a sword. 'Mr. Leon, Knight of the Halls.' It's on my fridge.", "My father was a janitor too. He said you can tell everything about a school by how the bathrooms look at the end of the day."]
};
A.carmen = {
  joke: ["¡Ay! (laughs) You're terrible. Come eat.", "Ay, no. That's not funny. Come eat."],
  deflect: "Me? I'm fine, I'm fine. Sit. Eat. Don't worry about me.",
  help: "Mira, my neighbor's son asked me something about the law and I said I'd ask a policeman. You're a policeman. Almost.",
  tip: ["Mira, there's a man who parks by {place} every night and watches the building. Every night. I see him from my window. My window sees everything.", "Something's not right, nene. I feel it. Here.", "Ay, I don't know you yet. Come eat first. Then we talk."],
  bday: ["My birthday's {when}. The whole building is coming. I'm making the pernil. Don't tell anybody, they'll all come.", "It's my birthday, nene. Everybody's coming tonight. I've been cooking since five.", "Ay, gracias. Come here. Give me a hug.", "I'm cooking for forty. That's how I celebrate. I feed people."],
  ask: [["Who feeds you? Your mother? A girlfriend? Nobody?", [["\"Nobody, really.\"", "Nobody. Ay, no. Six o'clock. I'm not asking."], ["\"My mom, sometimes.\"", "Good. Call her. Tell her Carmen said you're too skinny."]]]],
  today: ["Morning I start the beans. Everything good takes all day.", "Afternoon the kids come up after school. I make them do homework before they eat.", "Night, everybody's door is open. I walk the hall and check on everybody."],
  story: ["In Utuado my mother fed the whole hill from one pot. When I came here, I said, okay. One pot. Same thing.", "A young man in 4B, his first night alone in the city, cried in the stairwell. I heard him. I brought him rice. Now he calls me Abuela. His real abuela doesn't mind. I talked to her on the phone."]
};
A.priya = {
  joke: ["Ha! Okay, that's a level three joke. I respect it.", "Okay. That joke is a level one. Mild. Try again."],
  deflect: "I'm good! I'm great. I'm just doing math in my head about the truck payment. It's fine.",
  help: "Okay, question for you. I was an engineer, I like knowing exactly how things work. How does this work?",
  tip: ["You know what? Same guy, every lunch, parks by {place}, doesn't order, watches the line. Watches the line. Who watches a line?", "Something's off over there today. My line's half as long and I can't figure out why. That's suspicious. To me.", "I don't really know you yet. Order something first. Mild, probably."],
  bday: ["My birthday's {when}. My dad's coming to the truck. He'll order a five and pretend he's not crying.", "It's my birthday! Dad's coming at noon. Pray for him. He'll order a five.", "Thank you! Here. A samosa. On the house. Birthday rules.", "My dad's coming to the truck. That's the party. That's the whole party."],
  ask: [["What spice level are you? Honestly.", [["\"Three.\"", "Three! Respect. The smart kind of brave."], ["\"Mild.\"", "Mild is fine. Mild is honest. I'll put a little extra on the side."]]]],
  today: ["Morning I'm prepping in the commissary. Forty pounds of onions. I'm a professional crier.", "Lunch rush. Three hundred people in two hours. Talk fast.", "Night I'm doing the books. The engineer part of me loves it. The rest of me is asleep."],
  story: ["My first week I burned the rice so bad the fire alarm in the commissary went off. Six firefighters. I fed all of them. Now they come every Tuesday.", "I designed a bridge in Ohio. Somebody drives over it right now, doesn't know my name. I like that. Here they know my name. I like that too."]
};
A.hollis = {
  joke: ["(smiles) Alright. That's a decent opening.", "Hm. You think too fast for jokes. Think slower."],
  deflect: "I'm alright. Thinking about a game from a long time ago. Sit.",
  help: "Let me ask you something. A kid asked me, and I don't tell kids things I'm not sure of. Not anymore.",
  tip: ["Young man's been sitting by {place} every afternoon, watching who comes and goes. He thinks nobody notices. I notice. Watching is all I do.", "Something over there. I don't know. A board can look quiet right before somebody loses their queen.", "I don't know you yet. Play me once. Then we'll see."],
  bday: ["Birthday's {when}. Sixty. Spent nine of them where I didn't get to count them. I count them now.", "It's my birthday. Sixty. I'm out here. That's the present.", "Thank you. I mean it.", "Play chess till the light goes. Same as any day. That's the point."],
  ask: [["You play? Even a little?", [["\"A little.\"", "A little is enough. Sit. I'll go easy. I won't."], ["\"Never learned.\"", "Then you're the best kind of student. No bad habits."]]]],
  today: ["Morning's for the old men. We play slow and argue about the Dolphins.", "Afternoon the kids get out of school. That's the real work.", "Night I pack up the board and walk home the long way. I like walking where I want to."],
  story: ["Inside, a man taught me chess with pieces made of bread. He'd eat the ones he captured. Played like he was hungry. He was.", "First day out, I sat on this bench and didn't move for five hours. Nobody told me to. That was the strangest feeling in the world."]
};

// ---------- Eastside ----------
A.rosa = {
  joke: ["¡Ay! (laughs) You're lucky you're cute, {mijo|mija}.", "Mm. {Mijo|Mija}. No. Take a pastelito instead."],
  deflect: "Ay, I'm fine, I'm fine. Take a pastelito.",
  help: "{Mijo|Mija}, a question. My nephew says one thing, my sister says another, and they're both loud. Who's right?",
  tip: ["{Mijo|Mija}, listen. A man keeps buying one soda, every hour, and walks back toward {place}. One soda. Every hour. Who does that?", "Something's not right today. My cat won't come out from under the counter. She knows things.", "Ay, I don't know you yet, {mijo|mija}. Buy something first. Then we talk."],
  bday: ["My birthday's {when}, {mijo|mija}. Everybody on the block brings me something. I pretend I'm surprised.", "Today's my birthday, {mijo|mija}. Mrs. Paredes already brought a flan. It's ten in the morning.", "¡Ay! Gracias, {mijo|mija}. Come here. Take two pastelitos. It's my birthday, I make the rules.", "The whole block comes to the store tonight. I close early. One night a year."],
  ask: [["You call your mother this week?", [["\"Yeah.\"", "Good boy. She worries. All mothers worry. It's our job."], ["\"Not yet.\"", "{Mijo|Mija}! Call her today. Tell her Rosa said."]]]],
  today: ["Morning is the coffee crowd. Café con leche, forty of them, before seven.", "Afternoon the school kids come. Chips and gossip. I hear everything.", "Night I count the register and the cat sits on the money. Every night."],
  story: ["My father had a bodega in Hialeah. He said, Rosa, the store is the living room of the block. I never forgot that.", "A man robbed me in 2004. Gun and everything. Two weeks later his mother brought him back to apologize. He stocks my shelves now. Don't tell the insurance."]
};
A.earl = {
  joke: ["Heh. Good one. I'll tell the guys in the bay.", "Yeah. I'll stick to fixing cars."],
  deflect: "I'm alright. Just a job I can't figure out. It'll come to me.",
  help: "Let me ask you. Customer tried to tell me something about the law and I didn't buy it. Am I wrong?",
  tip: ["Guy brought in a car last week, wanted the VIN plate looked at. Wouldn't say why. He's been parking it around {place}. Just saying.", "Something's off down the block. Don't know what. Like a noise in an engine you can't find.", "I don't really know you yet. Bring the car by sometime."],
  bday: ["Birthday's {when}. Fifty-four. My dad would've been eighty. We're close, the two of us, on the calendar.", "Birthday today. Fifty-four. The guys put a bow on my wrench. Funny guys.", "Appreciate that. Really do.", "Grill some steaks. Maybe fix my own truck for once."],
  ask: [["What's your car do when you brake hard?", [["\"Pulls left a little.\"", "Bring it in. That's not 'a little.' That's your rotor."], ["\"Nothing weird.\"", "Good. Keep it that way. Check your tires."]]]],
  today: ["Morning's oil changes. Everybody wants it done by nine.", "Afternoon's the hard jobs. The ones nobody else wants.", "Night I'm closing up. Sometimes I sit with the radio and the last car. Quiet."],
  story: ["First car I ever fixed was a cop car. My dad let me put the hubcap on. I was six. I thought I saved the city.", "Lady brought in her husband's old truck after he passed. Wanted it running, just to sit in it. I got it running. Didn't charge her. She sits in it every Sunday."]
};
A.reyes = {
  joke: ["Ha! Okay, you got jokes. Can you take one? Hands up!", "Nah. Do twenty pushups and then make jokes."],
  deflect: "I'm good. Just a kid didn't show up today. Probably nothing. Probably.",
  help: "Hey, I got a question. One of my kids asked me. I want to give him the right answer, not the gym answer.",
  tip: ["One of my kids told me some older guys are hanging around {place} recruiting. Recruiting for what, I don't know. Kid wouldn't say. That worries me.", "Something's off in the neighborhood. My kids are quiet. Quiet kids means somebody scared them.", "I don't know you yet. Come in, hit the bag. Then we talk."],
  bday: ["Birthday's {when}. Fifty-two. The kids are planning something. They're bad at secrets.", "It's my birthday. The kids decorated the ring. There's tape everywhere. I'm not mad. I'm a little mad.", "Thank you! Now drop and give me twenty. Kidding. Ten.", "Kids are doing a sparring night. Then cake. In that order."],
  ask: [["You running? Every day?", [["\"Every day.\"", "Good. Now add a hill."], ["\"Not really.\"", "Start tomorrow. One mile. I'll know if you didn't."]]]],
  today: ["Morning I run. Four miles. Then I open the gym.", "Afternoon's quiet. I fix the bags. The bags take a beating.", "Night the kids come in. Best part of my day."],
  story: ["I had one pro fight. Lost in the third. My mom was in the front row. She said I was the best one there. Moms lie good.", "I started coaching because a kid on my block was getting picked on. I taught him to keep his hands up. He's a firefighter now. Keeps his hands up."]
};
A.kim = {
  joke: ["(laughs) Ah. Okay. Okay. That's funny. My wife would laugh.", "Ah. A joke. Okay. I understand later, maybe."],
  deflect: "I'm okay. Machine seven. Always machine seven.",
  help: "Can I ask a question? A customer told me something. I don't think it's true. You tell me.",
  tip: ["Somebody washes the same clothes every night at ten. Same clothes. Then walks toward {place}. Clean people are fine. This is too clean.", "Something not right on the street tonight. I don't know. I close early maybe.", "I don't know you yet. Maybe next time."],
  bday: ["My birthday is {when}. Sixty-eight. My son calls. Every year, he calls. That's enough.", "Today my birthday. My son called this morning. Six a.m. He forgot the time difference. I was happy anyway.", "Thank you. Very kind.", "I close at nine, I eat with Min-ji. The dryer. I know. It's fine."],
  ask: [["You do your own laundry? Or your mother?", [["\"I do it.\"", "Good. Separate. Whites, darks. Like I said."], ["\"...My mother.\"", "(laughs) Okay. Okay. Bring it here. I teach you."]]]],
  today: ["Morning is the big loads. Restaurants, tablecloths.", "Afternoon is quiet. I fix machines. Read the paper.", "Night the students come. They fall asleep in the chairs. I wake them up when it's done."],
  story: ["My wife played piano at church in Seoul. When we came here, no piano. She hummed. Every night, she hummed. I miss the humming most.", "One time a man left four hundred dollars in his pants pocket. It went through the whole wash. I dried it on the line out back. He gave me twenty. Wet twenty."]
};
A.ruth = {
  joke: ["(cackles) Oh, sweetie. My husband used to say that. Every single day.", "Mm. You need better material, sweetie."],
  deflect: "Oh, I'm just old, sweetie. Old is a full-time job.",
  help: "Let me ask you something, since you're standing there. The scanner said something and I want to know what it meant.",
  tip: ["A blue car goes by {place} every night at nine-forty. I have it in my notebook. I have everything in my notebook.", "Something's off on the street. I can't see it from here but I can feel it. Eighty-one years of feeling.", "I don't know you, {young man|young lady}. You come by more often and I'll tell you all kinds of things."],
  bday: ["My birthday's {when}. Eighty-two. The skateboard boys are planning something. I hear them. They're loud planners.", "The boys made me a cake. It's my birthday. It's lopsided and I love it.", "Oh, thank you, sweetie. Come here. Let me look at you.", "The boys are bringing cake. I'm bringing the forks. That's the deal."],
  ask: [["You have a scanner at home?", [["\"No.\"", "Get one. Best company there is. Never boring."], ["\"I listen at work.\"", "Ha. Well, of course you do. Silly question."]]]],
  today: ["Mornings I water the tomatoes and listen to the scanner.", "Afternoon I sit right here and keep an eye on things.", "Night the boys skate. I count them. Every one of them gets home."],
  story: ["My husband proposed on this porch. He was so nervous he dropped the ring through the slats. We had to crawl under the house for it. I said yes from under the house.", "I took a call on the switchboard once from a little girl whose mother had fallen. I kept her on the line for twenty minutes, talking about her dog, till the deputy got there. Fifty years later she still sends me a Christmas card."]
};
A.dez = {
  joke: ["Ha! Okay that was lowkey funny. Lowkey.", "Bro. No. That was a dad joke. That was so bad."],
  deflect: "I'm good. Like, it's whatever. I'm good. Yeah.",
  help: "Okay, real question. Is it legal to like, okay so there's this thing my friend did, hypothetically.",
  tip: ["Okay, don't say I said this. There's guys at {place} that aren't from around here. Like, they're not skaters. They just stand there. It's sus.", "Something's off at the park today. Like, everybody left early. Nobody said why.", "I don't really know you, man. No offense. Cops are kind of, you know."],
  bday: ["My birthday's {when}. Nineteen. Grandma Ruth, the lady on the porch on Maple Court, said she's making a cake. Her cakes are lopsided. I love them.", "It's my birthday, bro. Nineteen. Grandma Ruth from Maple Court already gave me a card with five bucks in it. Legend.", "Wait, for real? Thanks, man. That's actually cool.", "Skate session at the plaza. Then pizza. Then probably get kicked out by nine."],
  ask: [["Okay, real talk. Did you get in trouble when you were a kid?", [["\"A little.\"", "Okay, see? Everybody did. Thank you."], ["\"Never.\"", "Bro. I don't believe you even a little."]]]],
  today: ["Morning I'm asleep. It's morning.", "Afternoon I'm at the plaza working on my kickflip. It's getting there.", "Night we're out till nine. Then the old lady on the porch, Grandma Ruth, yells and we go home."],
  story: ["My first board was from a cop. For real. I told you that, right? No? Okay so I was tagging, and he just. He gave me a board. I still have it. It's broken but I have it.", "I want to build a skatepark. Like, design it. Is that a job? That's a job, right?"]
};
A.mo = {
  joke: ["Ha! Yes. Okay. Good one. I'm awake now.", "Mm. I've been awake for nineteen hours. I'll laugh tomorrow."],
  deflect: "I'm okay. Tired. Always tired. It's my personality now.",
  help: "Officer, a question. A customer said something and I want to know if it's true before he comes back.",
  tip: ["Same car, three nights now, pump six, never buys gas. Sits there twenty minutes facing {place}. I have it on camera. You want the footage?", "Something's off tonight. Too quiet. Three a.m. is never quiet.", "I don't know you yet. Get a coffee. It's free. Then we see."],
  bday: ["My birthday's {when}. I'll be here. I'm always here. Bring me a sandwich that isn't egg salad.", "It's my birthday. I'm at the register. Where else?", "Thank you. Really. Here, a coffee. It's always free but this one is special.", "I close one hour early. One hour. I sleep. That's the party."],
  ask: [["You sleep? Real sleep? How many hours?", [["\"Six.\"", "Six! Rich man. I'm jealous."], ["\"Four, maybe.\"", "Four. Welcome to my club. We have no meetings. We're too tired."]]]],
  today: ["Morning is the commuters. Coffee, gas, lottery, angry.", "Afternoon I do inventory. Count the chips. Again.", "Night is the best. Truckers, nurses, cops, and people with stories."],
  story: ["My father said, Sami, the customer is your guest. So I treat everybody like a guest. Even the one who threw a hot dog at me. He was a bad guest.", "Once at four a.m. a woman went into labor at pump two. I drove her to the hospital in my own car. Left the station open. Nobody stole anything. The neighborhood watched it for me."]
};
A.bea = {
  joke: ["¡Ja! Corazón, you should be in here at five a.m. with that. The regulars need it.", "Mm. Leave the jokes to the cop-and-donut people. They're professionals."],
  deflect: "Ay, I'm okay. My hands hurt today. They get to hurt. They've earned it.",
  help: "Corazón, a question. My granddaughter asked me something and I said I'd ask the police. You're the police.",
  tip: ["I'm up at four, I see everything. A truck sits by {place} with the engine running, every morning, nobody gets out. Every morning.", "Something's not right this morning. The regulars didn't come. When the regulars don't come, something's wrong.", "I don't know you yet, corazón. Come by at five a few times. Then I'll know you."],
  bday: ["My birthday's {when}. I'll make my own cake. Nobody else does it right.", "It's my birthday, corazón. I made my own cake at three this morning. It's perfect. Of course.", "Gracias, corazón. Take a donut. Take two. I'm sixty-six, I can't eat them all.", "I close at noon. My granddaughter's taking me to the beach. I don't even like the beach."],
  ask: [["What's your favorite? And don't say 'whatever's fresh.' Everything's fresh.", [["\"Glazed.\"", "A classic. You're a good person. I can tell."], ["\"Chocolate.\"", "Chocolate. Okay. Trouble. I like you."]]]],
  today: ["Morning I've been here since four. The best part of the day is already over.", "Afternoon I'm home asleep. Don't call me.", "Night I'm sleeping. Four o'clock comes fast."],
  story: ["My mother said the dough knows if you're angry. So when I'm angry I don't make dough. I make coffee and I wait.", "A little boy comes every Saturday with his dad. Two years ago, his dad stopped coming. Now the boy comes alone. I give him two donuts. One for him and one for the empty chair."]
};
A.lewis = {
  joke: ["Ha. I heard that one on every porch on Birch Lane. Still works.", "Hm. Thirty-three years, I've heard that one a few times."],
  deflect: "Oh, I'm fine. Just thinking about somebody on the old route.",
  help: "Let me ask you something. I've wondered about it for years and never had a cop to ask.",
  tip: ["You know what's odd? Mail's piling up at a house near {place}. Three days. Curtains closed. First it's the mail, then the curtains. You learn the order.", "Something's off on that street. I can't say what. A mail carrier just knows a street.", "I don't know you yet, young officer. Walk the route with me sometime."],
  bday: ["My birthday's {when}. Seventy-four. Toby, the young carrier who has my old route, is taking me to lunch. He'll pay. I'll let him.", "It's my birthday. The kid who took over my route left a card in my mailbox. Hand-delivered. He's learning.", "Well, thank you. That's kind.", "Lunch with the kid who took my route. Then I'll walk the old route, just to say hello."],
  ask: [["You know your neighbors? By name?", [["\"A few.\"", "Learn the rest. Someday one of them will need you to know."], ["\"Not really.\"", "Start with the one next door. It's that easy."]]]],
  today: ["Morning I walk. Same route. Old legs, old habit.", "Afternoon I sit and watch the mail come. The new carrier's late. He's always late.", "Night I write letters. People don't write letters anymore. I do."],
  story: ["My first day, a dog named Brutus chased me four blocks. By the end of the year, he walked the whole route with me. Never bit me once. Bit everybody else.", "I found a man on his kitchen floor once because his mailbox was full. He lived ten more years. Sent me a Christmas card every one of them. Postage due, every time. He thought that was funny."]
};
A.andy = {
  joke: ["Ha. Okay. Not bad. Not bad at all.", "Mm. Not your best move."],
  deflect: "I'm alright. Head's a little loud today. Board helps.",
  help: "Let me ask you something. One of my kids asked me, and I'd rather get it right than sound smart.",
  tip: ["Couple of guys keep parking by {place}, engine running, every afternoon when the kids get out. I don't like that. I'm probably wrong. I'd rather say it.", "Something's off around the center. My kids are jumpy. Kids pick up on stuff.", "I don't really know you yet. Come play a game sometime."],
  bday: ["Birthday's {when}. Forty. The kids are making a chess cake. It's a cake shaped like a rook. It's a cylinder.", "It's my birthday. The kids made me a rook cake. It's a cylinder. Best cake I ever had.", "Thanks. Means more than I let on.", "Club runs late. Then I'll call the guys from my old unit. The ones who answer."],
  ask: [["You play chess?", [["\"A little.\"", "Then you lose a little. Sit down."], ["\"No.\"", "Good. You don't have bad habits yet."]]]],
  today: ["Morning I'm at the VA. Then coffee. Then here.", "Afternoon's the club. Fourteen kids. Fourteen bad openings.", "Night I play online. Somebody in Norway beat me twice last night. I'll get him."],
  story: ["I learned chess in physical therapy, from an old Marine who said, 'You're going to sit here for six hours anyway.' He was right. He beat me four hundred times.", "One of my kids hadn't spoken in class all year. Then he beat me in eleven moves and said, 'Checkmate, Mr. Andy.' Teacher called me. Said it was the first thing he'd said all semester."]
};
A.sunny = {
  joke: ["Ha! My grandpa used to say that. Word for word.", "Huh. I'll laugh when the rain comes."],
  deflect: "I'm alright. Just looking at the sky. Sky's not cooperating.",
  help: "Question for you. Developer told me something about my land and I'd like to hear it from somebody who isn't selling something.",
  tip: ["Somebody's been cutting through my back fence at night, toward {place}. Tire tracks in the grove. Not mine. Not my neighbor's.", "Something's off out on the road. Too much traffic for this time of year.", "I don't know you yet. Buy a bag of oranges. Honor box. Then we'll talk."],
  bday: ["Birthday's {when}. Forty-seven. I'll spend it the same way. In the grove.", "It's my birthday. I'm in the grove. Best place I know.", "Thanks. Here. Take a bag. On me.", "Out in the grove with a thermos. The blossoms don't know it's my birthday. That's what I like."],
  ask: [["You ever eat an orange off the tree? Warm, from the sun?", [["\"No.\"", "Come out sometime. Ruins the store ones for you forever. Sorry in advance."], ["\"As a kid.\"", "Then you know. Nothing tastes like that."]]]],
  today: ["Morning I'm checking the trees. Every one. Takes three hours.", "Afternoon's the stand. Honor box. It's never short. Not once.", "Night I sit on the porch and listen for frost. That's how farmers worry."],
  story: ["Freeze of '89, my grandpa sat up all night with smudge pots, me and him, keeping the trees warm. We lost half anyway. He said, 'Then we plant half.' That's the whole philosophy.", "Developer brought me a check once with a lot of zeroes. I made him take a bag of oranges home. He never came back. I think the oranges worked."]
};
A.jamal = {
  joke: ["Ayy! Okay, that's a crowd-pleaser. Grandmas would love it.", "Mm. That joke needs a remix."],
  deflect: "I'm good, I'm good. Just a song stuck in my head. A sad one. It'll pass.",
  help: "Real quick, let me ask you something. Somebody at the show asked me, and I don't want to tell them wrong.",
  tip: ["Yo. Saturday, there was a dude by {place} with a backpack, not dancing, not listening. Just watching the crowd. I read crowds. He wasn't in it.", "Something's off over there. You know how a room feels right before it goes wrong? Like that.", "I don't really know you yet. Come to a show. Then we talk."],
  bday: ["Birthday's {when}. I'm DJing it myself. Gonna play all the stuff only I like.", "It's my birthday! I'm playing whatever I want tonight. All of it.", "Ayy, thank you! You're coming Saturday then. Birthday rules.", "Plaza show. My mom's coming. She'll dance. She always dances."],
  ask: [["What's your song? Like, the one you'd want at the plaza.", [["\"Something old.\"", "Respect. Old songs got the grandmas dancing. That's power."], ["\"I don't have one.\"", "Everybody's got one. I'll find it for you."]]]],
  today: ["Morning I'm digging through records at the thrift store. Found three good ones.", "Afternoon I'm building the set. Gotta flow right.", "Night I'm setting up the speakers. Doors at seven."],
  story: ["My grandma taught me to dance in her kitchen. She'd say, 'If you can make me move, you can make anybody move.' She's eighty-four. Still moves.", "One Saturday a little kid got lost in the crowd. I stopped the music, got on the mic, and the whole plaza helped look. Took two minutes. Then I played her favorite song."]
};

// ---------- Riverside ----------
A.hal = {
  joke: ["Heh. Old river joke. The river's heard it too.", "Mm. Wind's shifting. Pay attention to that instead."],
  deflect: "Fine. River's high. I don't like it high.",
  help: "Question. Jet ski kid told me the law says something. I think he's full of it. You tell me.",
  tip: ["Boat with no numbers on it's been tying up near {place} after dark. No lights. No fishing gear. Nobody runs dark for fun.", "Something's off on the water tonight. Too quiet. Herons left early.", "Don't know you yet. Come down to the docks a few times."],
  bday: ["Birthday's {when}. Seventy-six. I'll spend it on the water. Same as the last fifty.", "Birthday today. Seventy-six. Went out at dawn. Caught nothing. Perfect day.", "Thank you. Kind of you.", "Take the skiff out at sunrise. Coffee in a thermos. That's it. That's plenty."],
  ask: [["You swim? Really swim, in current?", [["\"I can swim.\"", "Pool swim or river swim? Different animals. Learn the river one."], ["\"Not well.\"", "Then wear the jacket. No shame in it. Shame's in the other thing."]]]],
  today: ["Morning I check every slip. Every line. Every cleat.", "Afternoon's the weekend sailors. Pray for them.", "Night I log the water level and sit with the radio."],
  story: ["My father ran this marina before me. Kept a logbook every day for forty years. I still write in it. Last page has his handwriting and mine on the same day.", "Hurricane in '04 I stayed. Everybody said go. I tied off forty boats in the dark and lost two. Still think about those two."]
};
A.bobby = {
  joke: ["Ha! Okay, that's a good one. My wife would've laughed at that.", "Heh. You should stick to cop stuff, bud."],
  deflect: "Eh, I'm alright. Just one of those days. You want a hat?",
  help: "Hey, bud, can I ask you something? Guy at the counter swore up and down about a law. I bet him a bag of shrimp he's wrong.",
  tip: ["Couple fellas been buying bait and never fishing. Head off toward {place} instead. Nobody buys shrimp to throw away.", "Something's off down by the water. The gator moved spots. That gator never moves spots.", "Aw, I don't know you yet, bud. Buy some shrimp. We'll get there."],
  bday: ["Birthday's {when}. Sixty-three. First one without my wife making a fuss. It's alright. It's alright.", "It's my birthday. My wife always made a cake shaped like a fish. Ugly cake. Best cake.", "Aw, thanks, bud. That means something today.", "Fishing. What else? Maybe I'll catch Leonard. No I won't."],
  ask: [["You ever fish? Like, really fish?", [["\"Never.\"", "Never! Come by on your day off. I'll put a rod in your hand."], ["\"A little.\"", "A little's good. A little's how everybody starts."]]]],
  today: ["Morning's the early guys. Five a.m. They want shrimp and gossip.", "Afternoon's dead. I clean the tanks and talk to the crickets.", "Night I close up. Sit in Rose's chair a minute. Then home."],
  story: ["I caught a tarpon off the bridge in '88. Took forty minutes. My wife Rose held the flashlight and laughed the whole time. I let him go. She said that was the best part.", "There's a gator by the dock I call Leonard. He showed up the week my wife passed. Hasn't left. I'm not saying anything. I'm just saying."]
};
A.johnson = {
  joke: ["(laughs) Okay, baby, that was cute. Now go stand by my curb.", "Mm-hmm. Keep your day job, officer."],
  deflect: "I'm alright, baby. Just tired. Kids were wild today.",
  help: "Let me ask you something, baby. A parent told me something about the law in my crosswalk, and I need it right.",
  tip: ["There's a car parks by {place} every afternoon right when school lets out. Same car. Doesn't pick up a child. I've got the plate written down.", "Something's off on my corner today. Kids were jumpy. Kids know.", "I don't know you yet, baby. Stop for my kids a few mornings and we'll talk."],
  bday: ["My birthday's {when}. My son says he's taking me to dinner. He'll be late. Firefighters are always late.", "It's my birthday, baby. The kids made me a card the size of a door.", "Aw, thank you, baby. That's sweet.", "My son's taking me to dinner, if the fire department lets him."],
  ask: [["You stop at my crosswalk when my sign's up? Every time?", [["\"Every time.\"", "Mm-hmm. That's my officer."], ["\"I try.\"", "Try harder, baby. These are somebody's babies."]]]],
  today: ["Morning rush, seven-fifteen. Two hundred kids, one sign. Me.", "Afternoon I'm back at two-forty-five. Bell's at three.", "Evening I'm home with my feet up and my scanner on."],
  story: ["Twenty years, I know every kid by the color of their backpack. That's how I knew a little girl got off the wrong bus. Purple backpack, wrong corner.", "One morning a little boy hugged my leg and wouldn't let go. Turned out his mama was in the hospital. I walked him to class myself. Principal didn't say a word."]
};
A.miguel = {
  joke: ["(laughs) That's good. I'll steal it for Sunday.", "Ah. The Lord loves you. The Lord also has a better sense of humor."],
  deflect: "I'm well, my friend. Just carrying some things for other people. Somebody has to.",
  help: "Can I ask you something? A parishioner asked me, and I'd rather send them the truth than my best guess.",
  tip: ["Someone's been sleeping in the alcove by {place}. I don't want him moved. I want him helped. But I thought you should know before somebody else calls.", "Something feels heavy over there today. I don't know how else to say it.", "I don't know you yet, my friend. Stop in for coffee. The door's open."],
  bday: ["My birthday's {when}. The ladies of the church will make far too much food. I'll pretend I don't know.", "Today's my birthday. The ladies made four casseroles. It's eleven in the morning.", "Thank you. I'll put you in my prayers. You can't stop me.", "Eat too much at the church. Then a nap I'll call prayer."],
  ask: [["Who takes care of you, after a shift like yours?", [["\"My family.\"", "Good. Let them. That's harder than it sounds."], ["\"Nobody, really.\"", "Then come sit with us Tuesdays. No sermon. Just soup."]]]],
  today: ["Morning I open the pantry. The line's already out the door.", "Afternoon's the hospital. I sit with whoever needs it.", "Evening I lock up. Or I mean to. Somebody always needs something."],
  story: ["My first funeral as a priest, I forgot the man's name halfway through. His widow whispered it to me. Then she laughed. Then everybody laughed. She said he'd have loved it.", "As a public defender I once lost a case I should have won. I went home and couldn't eat. A neighbor left soup on my step. That's when I started thinking about this."]
};
A.sam = {
  joke: ["Ha! Okay, you're coming Thursday. You can do the jokes at chili.", "Eh. Firehouse humor's darker. You'll learn."],
  deflect: "I'm good. Long call last night. You know how it is. Or you will.",
  help: "Hey, question for you, since you're the cops. Guys at the station are arguing about it.",
  tip: ["Somebody's been messing with the hydrant by {place}. Cap's loose, wrench marks. Could be nothing. Could be somebody filling a truck they shouldn't.", "Something's off down the street. Smelled like gas earlier. Then it didn't. I hate when it doesn't.", "I don't know you yet. Come by for chili. We'll get to know you."],
  bday: ["Birthday's {when}. The guys'll hose me down. It's tradition. I hate it.", "It's my birthday. The guys already hosed me down. I'm still damp.", "Thanks, man. Seriously.", "Chili. Obviously. And Frank's coming. He's bringing his terrible stuffing. In June."],
  ask: [["You check your smoke detectors yet?", [["\"Yeah.\"", "Look at you. You're the only one."], ["\"...No.\"", "Tonight. Swear to me."]]]],
  today: ["Morning we check every piece of gear on the truck. Every piece.", "Afternoon's training. Ladders. My shoulders hate me.", "Night we're on calls till we're not. Then we eat."],
  story: ["My first fire, I tripped over the hose and the captain caught me by the collar. Didn't say a word. Just put me back on my feet. That's the whole job.", "We named the station cat Engine. He's a terrible firefighter. Sleeps through every alarm."]
};
A.gus = {
  joke: ["Heh. My wife used to say that. Every time it did anything.", "Hm. Fish didn't laugh either."],
  deflect: "I'm alright, {son|miss}. Just an old heart doing what old hearts do.",
  help: "Let me ask you something, {son|miss}. Fella on the pier said a thing about fishing rules and I want to know if he's lying.",
  tip: ["Some boys been tossing something off the end of the pier near {place} at night. Heavy. Splash like a bag, not a line.", "Something's off on the water. Birds won't settle.", "Don't know you yet, {son|miss}. Sit with me a few times."],
  bday: ["Birthday's {when}. Eighty-four. My kids are coming. They'll want me to go to a restaurant. I'll want to fish.", "Eighty-four today. My kids want a restaurant. I brought my pole.", "Thank you, {son|miss}. That's good of you.", "Fish. Then whatever the kids decide. They always decide."],
  ask: [["You got somebody to sit with when you're old?", [["\"I hope so.\"", "Hope's a start. Then you've got to show up for them now."], ["\"Haven't thought about it.\"", "Think about it a little. It sneaks up on you."]]]],
  today: ["Morning's the best fishing. Not that I catch anything.", "Afternoon I read to the river. Mysteries. Her favorite.", "Evening I watch the sun go down and then I go home."],
  story: ["Met my wife on this pier. She hooked my hat with her line. Said it was an accident. Fifty-one years later she admitted it wasn't.", "I caught a catfish once so big I let it go out of respect. Nobody believes me. That's alright. I know."]
};
A.ines = {
  joke: ["(laughs) Good one. Better than the sock-eating labrador.", "Mm. Not now, I have a dachshund with a grudge."],
  deflect: "I'm fine. Rough appointment this morning. The last kind. I'll be fine.",
  help: "Question for you. An owner asked me about the law on something and I want to tell them right. I'm a vet, not a lawyer.",
  tip: ["I've had three dogs in this month with the same injuries. All from addresses near {place}. That's a pattern. I don't like the pattern.", "Something's off with the strays over there. They're scared. Strays don't scare easy.", "I don't know you yet. Bring me a stray sometime."],
  bday: ["My birthday's {when}. The handlers bring the K-9s. It's the best party in the county.", "It's my birthday. Four police dogs in my lobby. Best day of the year.", "Gracias! You're very sweet.", "The handlers are bringing the dogs. Then I'm going home to sleep for ten hours."],
  ask: [["Do you have a dog? Be honest, I can tell anyway.", [["\"Not right now.\"", "Hm. You will. You've got the face."], ["\"Yes.\"", "Bring him in. First visit's free for officers."]]]],
  today: ["Morning is surgeries. Spays, mostly. Glamorous.", "Afternoon's appointments. A cat named Mr. Pickles bit me twice.", "Evening I'm on call. Somebody's dog always eats something."],
  story: ["My first patient as a vet was a police dog named Bruno. He was older than my whole career. He let me do everything. He trusted me before I trusted myself.", "A little girl brought me her goldfish once. In a cup. Very serious. I examined it very seriously. He was fine. She paid me a quarter. I still have it."]
};
A.pearl = {
  joke: ["(laughs) Oh, honey. I've heard that since 1946. Still good.", "Mm. Honey, I've been funnier at funerals."],
  deflect: "Oh, I'm ninety-one, honey. Some days are just ninety-one.",
  help: "Let me ask you something, honey. Some man on the phone told me a thing about the law. I'd like to know what's true before I call him back and ruin his day.",
  tip: ["A young man keeps knocking on doors near {place}, asking old ladies if they need their gutters done. He doesn't have a ladder. Honey, I know a scam when I see one.", "Something's off over there. I've had ninety-one years of feelings and I trust about half of them. This is the good half.", "I don't know you yet, honey. Come by again. I'll knit you something and we'll see."],
  bday: ["My birthday's {when}. Ninety-two. Eli from the canoe rental says he's bringing cake. That boy can't bake.", "Ninety-two today, honey. Eli from the canoe rental brought a cake. He can't bake. I ate two pieces.", "Oh, thank you, honey. Come sit with me.", "Eli from the canoe place is coming with his terrible cake. Then I'm going to call a scammer for fun."],
  ask: [["What color scarf do you want? I'm not asking twice.", [["\"Blue.\"", "Blue. Good. Navy or sky? Never mind, I'll decide."], ["\"Whatever you want.\"", "Honey, that's how you end up in orange. Pick next time."]]]],
  today: ["Morning I do the crossword. In pen. I'm ninety-one, I've earned pen.", "Afternoon I knit and listen to my stories.", "Evening I sit on the porch and wave at everybody. Most wave back."],
  story: ["I danced with a sailor in 1953 who said he'd write. He didn't. I married a better man. But I still remember the sailor's shoes. Very shiny.", "During the '49 flood I paddled a borrowed canoe all day with five other kids. I was fourteen. Ruined my good dress and never missed it."]
};
A.nash = {
  joke: ["Ha! Okay. That's a dugout joke. That's good.", "Mm. Swing and a miss."],
  deflect: "I'm alright. Field's got a bad spot by second. Can't fix it. Bugs me.",
  help: "Hey, question for you. Fans argue about this every home game and I'd like to settle it.",
  tip: ["Couple of guys hanging around the gate by {place} after games. Not leaving. Just waiting. For what, I don't know.", "Something's off around the stadium tonight. Too many cars, no game.", "I don't really know you yet. Come to a game."],
  bday: ["Birthday's {when}. I'll be striping the outfield. Best present there is.", "It's my birthday. I'm striping the outfield. Couldn't ask for more.", "Thanks. I'll stripe a little extra for you.", "Stripe the field, then a beer in the dugout. Alone. Perfect."],
  ask: [["You ever play ball?", [["\"Little League.\"", "That counts. That's where all of us peaked, some of us just kept going."], ["\"Never.\"", "Come to a game sometime. I'll walk you down to the dugout before the first pitch."]]]],
  today: ["Morning I mow. Three hours. Checkerboard.", "Afternoon I drag the infield. It's like raking a zen garden. For a thousand people.", "Night games, I watch from the tunnel. Best seat."],
  story: ["My one at-bat in Double-A, I hit a ball off the wall. Ran so hard I passed the runner in front of me. Called out. Best mistake I ever made.", "A kid fell out of the stands once, right onto the field. I caught him. Not on purpose. He was just there. They gave me a plaque. It's in my truck."]
};
A.roz = {
  joke: ["Ha. Write that down. I'll log it under weather.", "Mm. The light turns faster than that joke landed."],
  deflect: "Fine. Bulb's acting up. She's old. So am I.",
  help: "Officer. Question. I've been arguing with a fisherman about this for a week.",
  tip: ["Somebody's been running a boat with no lights near {place}. Late. Every other night.", "Something's off on the water tonight. Too quiet. Even the herons.", "I don't know you yet, officer. Come back at night. Then we'll talk."],
  bday: ["Birthday's {when}. Sixty-eight. Don't bring a cake, there's nowhere to put it.", "It's my birthday. Sixty-eight. I wrote it in the log like it was weather.", "Thanks. You said it out loud. The herons didn't.", "Fish fry on the rocks. Me and whoever shows up. Usually me."],
  ask: [["You afraid of heights?", [["\"A little.\"", "Good. The ones who aren't afraid are the ones who fall."], ["\"No.\"", "A hundred and eleven steps says otherwise. Come try."]]]],
  today: ["Mornings I sleep. The light's on a timer. I'm not.", "Afternoons I fix whatever the salt ate. Something always.", "Nights I'm on the gallery. Watching the water till two."],
  story: ["The Coast Guard automated her in 1998. They needed somebody to change bulbs and chase kids off the rocks. I'd been doing both since I was nine."]
};
A.cora = {
  joke: ["(laughs) Okay! That one gets a free scoop. Small scoop.", "Mm. That's a blue-flavor joke. Nobody knows what it is."],
  deflect: "Oh, I'm okay. Slow day. Slow days give me too much time to think.",
  help: "Can I ask you something? A mom asked me and I wasn't sure. I hate not being sure with moms.",
  tip: ["There's a man by {place} who keeps talking to kids by the fountain. No kids of his own with him. I watched him for an hour. I don't like it.", "Something's off on the Riverwalk today. Fewer families. Families know.", "I don't know you yet. Buy a cone. Then we'll see."],
  bday: ["My birthday's {when}. Sixty. The second-graders sing to me every year. Off key. Perfect.", "It's my birthday! The second-graders already came. They sang. Everybody cried.", "Aw, thank you! Here. Free scoop. Birthday rules.", "Stand right here and sell ice cream. Best job in the world."],
  ask: [["What flavor? You have to pick. Everybody has a flavor.", [["\"Chocolate.\"", "Chocolate. Solid. Trustworthy."], ["\"Blue.\"", "Ha! Nobody over ten picks blue. I love you."]]]],
  today: ["Morning I'm stocking the cart. Forty pounds of ice.", "Afternoon's the Riverwalk crowd. And the lost kids. Always lost kids.", "Evening I sell the last of it cheap and walk home slow."],
  story: ["Number nineteen was a little boy who wasn't lost at all. He just wanted to sit with me. His mom found us an hour later and said he'd been asking about 'the ice cream lady' for a month.", "I keep a whistle on the cart. If a kid's lost I blow it three times, and every vendor on the Riverwalk knows what it means. We all stop and look."]
};
A.eli = {
  joke: ["Ha. Okay, that's funny. Wear the jacket anyway.", "Mm. Jacket. Wear it."],
  deflect: "I'm fine. Somebody took a canoe out without a jacket. Brought him back. I'm fine.",
  help: "Can I ask you something? Customer said there's no law about life jackets for adults. Is that true? I want to know before I argue.",
  tip: ["Somebody's been putting in a kayak by {place} at night. No lights. Coming back heavier. I can tell by how it sits.", "Something's off on the river tonight. Current's wrong. Or something in it is.", "I don't know you yet. Rent a canoe. Wear the jacket. Then we'll talk."],
  bday: ["Birthday's {when}. Thirty-six. Every year I think about a friend who didn't get to thirty-six.", "It's my birthday. Miss Pearl up the road says she's bringing cake. She can't stand my cake. I can't stand hers. It's a whole thing.", "Thanks. Wear a jacket in my honor.", "Take a canoe out at sunset. Alone. Then Miss Pearl up the road brings her terrible cake."],
  ask: [["Would you wear a life jacket? Honestly?", [["\"Yes.\"", "Good. Most people say yes and then don't."], ["\"Probably not.\"", "That's what a friend of mine said once. Wear it."]]]],
  today: ["Morning I check every jacket. Every buckle. Every strap.", "Afternoon's rentals. Tourists, mostly. They argue about the jackets.", "Evening I pull the canoes and sit on the dock."],
  story: ["I keep a friend's old paddle behind the counter. Customers think it's decoration. It's not.", "A kid stood up in a canoe last summer to take a selfie. Over he went. Jacket on. Bobbed right up, laughing. I almost cried. Didn't let him see."]
};
A.toby = {
  joke: ["Ha! Okay, good one. Pickles wouldn't laugh. Pickles hates me.", "Heh. Mr. Lewis, the old carrier who trained me, told that one better."],
  deflect: "I'm okay. Just a porch I'm worried about. I'll knock tomorrow.",
  help: "Can I ask you something? Somebody on my route asked about the law and I said I'd find out. The man who trained me always found out.",
  tip: ["Mail's piling up at a house near {place}. Three days now. I knocked. Nobody. The TV was on.", "Something's off on my route today. Too many closed curtains.", "I don't really know you yet. The guy who trained me says you have to earn the route."],
  bday: ["My birthday's {when}. Twenty-seven. Mr. Lewis, the carrier who trained me, is taking me to lunch. Then he'll correct how I sort.", "It's my birthday. A man on my route gave me terrible coffee in a mug that says 'World's Okayest Mailman.'", "Oh, hey, thanks! That's really nice.", "Lunch with the man who trained me, then I'll finish the route. Mail doesn't stop."],
  ask: [["You notice stuff, right? Like, on porches?", [["\"I'm learning.\"", "Me too. Mail first, then curtains. You'll get it."], ["\"Not really.\"", "Start with the mail. It's always the mail first."]]]],
  today: ["Morning I'm sorting at the station. Six a.m. Pray for me.", "Afternoon I'm on Willow. Pickles is waiting. Pickles is always waiting.", "Evening I'm done. I knock on one old man's door on my way home. Every day."],
  story: ["The carrier who trained me, Mr. Lewis, made me walk the whole route without a cart my first week. 'You learn a route with your feet.' I hated him. He was right.", "Pickles bit me on day one. Then on day two. On day three I brought a biscuit. He bit me and took the biscuit. Progress."]
};

// ---------- Industrial ----------
A.gerald = {
  joke: ["Ha! Okay. Gerald liked that. The forklift. He's very supportive.", "Mm. I'll write that down. Under 'no.'"],
  deflect: "I'm fine. Count's off by one. It's always off by one. I'll find it.",
  help: "Question for you. I've got it written down here. Somebody told me the rule and I wrote it down, and now I'm not sure I wrote it right.",
  tip: ["Truck with no company name's been backing into the dock by {place} after hours. I logged it. Three times. Date, time, plate. You want the clipboard?", "Something's off in the yard tonight. Count's off by two. It's never off by two.", "I don't know you yet. Sign the visitor log first. Everybody signs."],
  bday: ["Birthday's {when}. The guys put a bow on the forklift every year. On Gerald. Not me.", "It's my birthday. There's a bow on Gerald. The forklift. The guys think they're funny.", "Thanks. I'm writing that down. Kidding. Partly.", "Pizza in the break room. Then I finish the count."],
  ask: [["You write things down? Like, everything?", [["\"I'm learning to.\"", "Good. Memory lies. Paper doesn't."], ["\"Not really.\"", "Start. You'll thank me in court."]]]],
  today: ["Morning's receiving. Forty pallets before ten.", "Afternoon's the count. The count is everything.", "Night I'm closing the doors. Twice. Then a third time."],
  story: ["The FBI borrowed my clipboard once. I made them sign it out. They brought it back two weeks late. I wrote that down too.", "I named the forklift Gerald because I was tired of people yelling 'Gerald' and me turning around when they meant the forklift. Now we both turn around."]
};
A.rusty = {
  joke: ["Ha! That's a scrapyard joke. That's the good stuff.", "Eh. One man's joke is another man's scrap."],
  deflect: "I'm alright. Somebody tried to sell me something today I didn't like. Called it in. Still don't like it.",
  help: "Let me ask you somethin'. Guy tried to tell me the law says I can't ask for his ID. That right?",
  tip: ["Somebody's stripping copper off a vacant building near {place}. I can tell, 'cause the same kind of wire keeps tryin' to come through my gate. No receipts.", "Somethin's off in the yards tonight. Dogs won't settle.", "I don't know you yet. Bring the dog by. Dogs I trust."],
  bday: ["Birthday's {when}. Fifty-eight. I'm gonna sell myself a T-shirt.", "It's my birthday. Guys got me a cake shaped like a hubcap. It's terrible. I'm eatin' all of it.", "Thanks. 'Preciate that.", "Close at noon. Fish off the bridge. Don't tell the copper thieves."],
  ask: [["You know what copper's goin' for right now?", [["\"No idea.\"", "Too much. That's why they steal it."], ["\"A lot?\"", "A lot. Enough to make good people stupid."]]]],
  today: ["Morning's the honest folks. Contractors, mostly.", "Afternoon's the weighing. Everything gets weighed.", "Night's when they try me. Two a.m. Every time."],
  story: ["My first year, a guy tried to sell me a manhole cover. Still warm from the sun. From the street outside my own gate.", "Found a wedding ring in a load of scrap once. Took me four months, but I found the lady. She cried. I didn't. Okay, I did."]
};
A.dee = {
  joke: ["Ha! Honey, that's a CB radio joke if I ever heard one. Ten-four.", "Mm. Diesel's not laughing either."],
  deflect: "I'm alright, honey. Long haul. Long haul does that.",
  help: "Let me ask you something, honey. Trooper in Georgia told me a thing and I want to hear it from somebody local.",
  tip: ["Reefer trailer's been sittin' by {place} three days, unit running, nobody comin' near it. Honey, nobody leaves a reefer running for nothing.", "Somethin's off on the frontage road. Too many cars idling.", "I don't know you yet, honey. Come by the truck stop. Diesel decides."],
  bday: ["My birthday's {when}. I'll be in Tennessee. Diesel'll get extra bacon.", "It's my birthday, honey. Diesel got me nothing. Typical man.", "Aw, honey. Thank you.", "Big plate of eggs at the truck stop. Then back on the road."],
  ask: [["You ever drive at night? Real night, no lights?", [["\"Not much.\"", "You learn the road by feel. Like a hallway in the dark."], ["\"All the time.\"", "Then you know. The road talks at night."]]]],
  today: ["Morning I'm checking the rig. Lights, tires, brakes, every time.", "Afternoon I'm sleeping in the cab. Diesel guards.", "Night I'm rolling. That's when I like it."],
  story: ["My first year driving, a man at a weigh station said women couldn't back a fifty-three-footer. I backed it into the space beside his on the first try. He bought me lunch.", "Diesel's been to forty-one states. He has a favorite. It's Kansas. I don't know why. He just likes Kansas."]
};
A.carl = {
  joke: ["(laughs) Okay. That's good. I'll tell the raccoons.", "Mm. Twelve years of nights, I've heard that one."],
  deflect: "I'm alright. Just a long night. They're all long nights.",
  help: "Can I ask you something? I want to do this right. Last time I wasn't sure, I waited, and it turned out I was right to.",
  tip: ["Fence by {place} has a cut at the bottom. Fresh. Somebody's been in and out. I didn't go in. I called. That's right, right?", "Something's off tonight. The echo behind Warehouse C sounds different. Like there's something in the way.", "I don't know you yet. I'll know your car after a few nights."],
  bday: ["Birthday's {when}. My wife says I have to take it off. First night off in two years.", "It's my birthday. My wife made me take it off. I came in anyway. Just for an hour.", "Thanks. That's real nice.", "Night off. I won't sleep. Twelve years of nights, you can't."],
  ask: [["You get scared, out there? At night?", [["\"Sometimes.\"", "Good. That's what keeps you careful."], ["\"Not really.\"", "Huh. Give it time."]]]],
  today: ["Morning I'm asleep. Wife says I sleep like a dead man.", "Afternoon I'm walking the dog. Then more sleeping.", "Night I've got forty-one thousand steps to go."],
  story: ["A raccoon got into the guard shack once and ate my sandwich. Left the wrapper folded. I swear it was folded.", "I stopped a guy at this gate once who said he was the owner. He was the owner. Thanked me for not believing him."]
};
A.shonda = {
  joke: ["(laughs) Okay! I'm putting that in the blue bin. That's recyclable.", "Mm. That joke's going in the trash, not recycling."],
  deflect: "I'm fine. Just thinking about my mama. Some days she's closer.",
  help: "Let me ask you something. Guy at the scale told me the law says one thing. I want to hear it from somebody who knows.",
  tip: ["Same truck, three days, catalytic converters in the bed, all cut clean. Says he's from a shop near {place}. No shop there I know of.", "Something's off. The crusher sounds wrong today. Or something in it does.", "I don't know you yet. Bring me a can. I'm kidding. Kind of."],
  bday: ["My birthday's {when}. My daughter's coming home from school. She'll want to drive Mama's truck. Not happening.", "It's my birthday! My daughter came home. She's driving Mama's truck. I'm watching from the porch, scared.", "Thank you, baby. That's sweet.", "Dinner with my daughter. Then I'll recycle the wrapping paper. Obviously."],
  ask: [["You recycle at the station? Be honest.", [["\"Not really.\"", "Mm-hm. I'm coming with bins. You've been warned."], ["\"I try.\"", "Trying's a start. Start harder."]]]],
  today: ["Morning I open the scale. Contractors first.", "Afternoon's the walk-ins. People with a bag of cans and a story.", "Evening I lock the gate and talk to the crusher."],
  story: ["My mama used to say every can is a nickel and every nickel's a step. I paid for college in nickels.", "A little boy brought me his whole piggy bank once. Turned out it was full of cans he'd crushed himself. Forty-one cents. I gave him a dollar. He'll be back."]
};
A.lupe = {
  joke: ["(laughs) Ay, that was good. You get extra rice for that.", "Mm. The menu hasn't changed since '74. Neither has that joke."],
  deflect: "I'm fine, {mijo|mija}. Just tired. The kitchen's hot and quiet today.",
  help: "{Mijo|Mija}, a question. One of the drivers said something about the law and now the whole counter's arguing.",
  tip: ["The drivers say somebody's been offering cash for loads by {place}. No paperwork. Cash only. They told me 'cause they eat here. Everybody tells Lupe.", "Something's off in the park today. Drivers are quiet. Drivers are never quiet.", "I don't know you yet, {mijo|mija}. Eat here three times. Then I know you."],
  bday: ["My birthday's {when}. The drivers bring me flowers from the gas station. Every year. I keep every one till it dies.", "It's my birthday, {mijo|mija}. The drivers brought gas station flowers. I love them.", "Gracias, {mijo|mija}. Come. Sit. You're eating.", "Close the kitchen at two. Then I sit in my grandmother's chair and eat my own flan."],
  ask: [["You eat breakfast? A real one?", [["\"Coffee counts.\"", "Coffee doesn't count. Sit. Burrito."], ["\"Sometimes.\"", "Sometimes. Mm. Every day. I'm not asking."]]]],
  today: ["Morning's the drivers. Burritos by five-thirty.", "Afternoon's the lunch crowd. Same orders. Since '74.", "Evening I scrub the pots. Same pots my grandmother scrubbed."],
  story: ["My grandmother fed a whole rail crew during the strike of '52 on credit. Most of them paid her back. One paid her back in 1990. He was eighty.", "The big pot has three sets of initials scratched on it. My grandmother's, my mother's, mine. There's room for one more."]
};
A.tess = {
  joke: ["Ha! Okay, that's good. I'll tell the yard crew. They'll pretend they get it.", "Mm. Like a train. Takes a mile to land. That one never landed."],
  deflect: "I'm fine. Just thinking about my grandmother. The window does that.",
  help: "Question for you. Kid asked me about the law near the tracks and I want to tell him the real thing.",
  tip: ["Somebody's been on the tracks by {place} at night. Footprints in the ballast. Kids, maybe. Kids die out here.", "Something's off on track four. A coupling sounded wrong. I don't know what else to call it.", "Don't know you yet. Stay behind the yellow line and we'll see."],
  bday: ["Birthday's {when}. The yard crew'll blow the horn for me. Three long. It's dumb. I love it.", "It's my birthday. They blew the horn three times at six a.m. Woke up half the district.", "Thanks. I'll have them blow one for you.", "Last shift of the week, then lasagna with my mom."],
  ask: [["You know how long it takes a train to stop?", [["\"About a mile.\"", "About a mile. Good. Most people say a hundred feet."], ["\"Not really.\"", "A mile. Now you'll never forget it."]]]],
  today: ["Morning's the big freight. Lumber, grain, cars.", "Afternoon's switching. Slow, careful, loud.", "Night's quiet. Just me and the signals."],
  story: ["My grandmother's initials are in the window frame. E.R. I added mine underneath when I got the job. Took me an hour with a pocketknife.", "A kid once climbed onto a stopped boxcar to take a picture. I talked him down for twenty minutes. He's an engineer now. Drives the 4:10."]
};
A.hector = {
  joke: ["(laughs) Okay. That's good. I'll tell the kids in the garage.", "Mm. Your jokes need more heat. Like a bad weld."],
  deflect: "I'm alright. Thinking about my son. Some days you can't help it.",
  help: "Let me ask you something. One of my students asked, and I want to give him the straight answer.",
  tip: ["Somebody's been cutting into the old shipyard fence by {place}. Torch marks. I know torch work. That's not amateur.", "Something's off down by the docks. Too many trucks for a Tuesday.", "I don't know you yet. Come to the garage on Saturday. I'll teach you to strike an arc."],
  bday: ["Birthday's {when}. Seventy. My granddaughter wants to weld me a birthday card. In steel.", "It's my birthday. My granddaughter welded me a heart. It's crooked. It's perfect.", "Thank you. That's kind of you.", "Teach on Saturday like always. Then lunch at the Lunch Pail."],
  ask: [["You ever make something with your hands? Really make it?", [["\"Not really.\"", "Come Saturday. Everybody should make one thing."], ["\"A little.\"", "Then you know the feeling. Keep doing it."]]]],
  today: ["Morning I sweep the garage. Then I sweep it again.", "Afternoon I'm at the shipyard museum. Volunteering. I tell lies about the old days.", "Evening I teach if somebody shows up. Somebody usually shows up."],
  story: ["My first weld at the shipyard, the foreman cut it in half with a grinder and showed me the inside. Full of holes. He said, 'Now do it again.' I did it four hundred times.", "One of my students welded the flagpole at Station 3. I drive past it every day. It's straight. I checked."]
};
A.ivy = {
  joke: ["(laughs) Okay, that's good. The bees would like that one. They're easy.", "Mm. Bees don't laugh. Neither do I, today."],
  deflect: "I'm fine. Just thinking about my son. The bees help.",
  help: "Can I ask you something? Neighbor said something about the law and bees, and I'd like to know before I lose my temper.",
  tip: ["Somebody's been driving onto the sod farm road near {place} at night. Lights off. My hives are right there. I hear them.", "The bees are restless today. Bees don't get restless for nothing.", "I don't know you yet. Come see the hives. Move slow."],
  bday: ["My birthday's {when}. My son might call. Might.", "It's my birthday. My son called. Before noon. That's a first.", "Thank you. Here. A jar of honey. Birthday rules.", "Sit with the hives at sunset. Honey on toast. That's a party for me."],
  ask: [["Are you allergic to bees?", [["\"Don't think so.\"", "Good. Come see the hives sometime."], ["\"No idea.\"", "Then let's not find out today."]]]],
  today: ["Morning I'm checking the hives. Slowly. Always slowly.", "Afternoon I'm bottling. Sticky everything.", "Evening I watch them all come home. Forty thousand. Every one."],
  story: ["My first hive swarmed in the first week and settled on my mailbox. The mailman wouldn't come near the house for a month. I didn't get bills. Best month of my life.", "Honey never spoils. They found some in a tomb in Egypt that was still good. I think about that a lot. Something that keeps."]
};
A.wanda = {
  joke: ["(snorts) Okay, that one goes in my notebook. Under 'officer, humorous.'", "Shh. I'm listening for an owl. Not a joke."],
  deflect: "I'm fine. Bird I was waiting for didn't come. That's all.",
  help: "Can I ask you something? A man said there's no law about bothering protected birds. I'd love to tell him he's wrong.",
  tip: ["A man's been digging out by {place}. Night, shovel, no flashlight. I'm a birdwatcher. I see everything that sits still. He didn't sit still enough.", "Something's off in the pines. The woodpeckers left early.", "I don't know you yet. Sit still with me for an hour sometime."],
  bday: ["My birthday's {when}. I'll spend it in the pines. Hector, the welder down the road, says he'll come. He'll talk the whole time and scare off the birds.", "It's my birthday. Hector, the old welder, came out to the pines. He talked the whole time. I didn't mind.", "Thank you. That's sweet of you.", "Up before dawn. Out in the pines. Then pie with a friend."],
  ask: [["What's your bird? Everybody has one.", [["\"Pelican?\"", "Pelican. Big, patient, dives in headfirst. That tracks."], ["\"I don't have one.\"", "Then sit with me some morning. You'll find out."]]]],
  today: ["Morning's the best birds. Five a.m. Before anybody else is up.", "Afternoon I write down what I saw. Everything.", "Evening's the owls. Barred, mostly."],
  story: ["I logged my two hundredth species in a rail yard. A merlin, on a boxcar. The yard crew stopped work to look. Somebody blew the horn.", "The man with the safe in '97 asked me if I'd seen anything. I said, 'Just birds.' Then I called it in. He was furious. He scared off my woodpecker."]
};
A.pat = {
  joke: ["Ha! Okay. Ten-four, comedy unit.", "Mm. Copy. Negative on the laugh."],
  deflect: "I'm good. Just a truck that's three hours late and not answering. They always answer.",
  help: "Question for you. Driver asked about a law and I want to give him the right answer before he's in a ditch.",
  tip: ["One of my trucks got followed off the ramp near {place}. Same sedan, two nights. Driver's spooked. I'm spooked.", "Something's off tonight. Three trucks reported the same car on the frontage road.", "I don't know you yet. But I know Velvet. Tell her Pat says hi."],
  bday: ["Birthday's {when}. My drivers sing over the radio. It's terrible. Forty off-key truckers.", "It's my birthday. Forty truckers sang over the radio. It was terrible. Best present I ever got.", "Thanks. Copy. Appreciated.", "Work the night. Cake at shift change. Sleep."],
  ask: [["You ever met Velvet? In person?", [["\"Yeah.\"", "Lucky. I've only heard her voice. Twenty years. Like a legend."], ["\"Not yet.\"", "When you do, tell her Pat says hi."]]]],
  today: ["Morning I'm handing off. Then sleep.", "Afternoon I'm asleep. Don't call.", "Night I've got forty trucks and one cup of coffee."],
  story: ["I talked a driver down off a bridge once over the CB. Took two hours. He drives for me now. Never misses a check-in.", "Velvet and I got crossed lines in a storm once, twenty years ago. We talked for an hour. Never met. I'd know her voice anywhere."]
};
A.lou = {
  joke: ["Heh. Good one. Brakes are funnier, though. Bad brakes.", "Mm. Check your tires, then joke."],
  deflect: "Fine. Bad brakes on a truck yesterday. Somebody drove it two hundred miles like that. Bugs me.",
  help: "Let me ask you something. Driver told me the law said one thing about inspections. I think he's lying to save money.",
  tip: ["Truck came in with fake inspection stickers. Driver ran off toward {place} before I could ask. Left the truck. Who leaves a truck?", "Something's off in the lot tonight. Too many trucks parked with nobody sleeping in them.", "I don't know you yet. Bring your car in. I'll know you by your brakes."],
  bday: ["Birthday's {when}. The guys'll put a bow on a tire. Every year.", "It's my birthday. There's a bow on a tire. Funny guys.", "Thanks. Now go check your tires.", "Change some oil, grill some burgers. Simple."],
  ask: [["When'd you last check your tire pressure?", [["\"Last week.\"", "Good. Do it again."], ["\"I don't remember.\"", "Then today. Go."]]]],
  today: ["Morning's inspections. Brakes, tires, lights.", "Afternoon I'm under a truck. Somewhere under there.", "Night I'm on call for breakdowns. Somebody always breaks down."],
  story: ["A truck came in once with brakes so bad I could see daylight through the pads. Driver had his kids in the sleeper. I wouldn't let him leave. He was mad. Then he cried.", "My dad taught me that a mechanic's job is to make sure nobody remembers his work. If they remember, it's because something went wrong."]
};

// ---------- Courthouse ----------
A.moore = {
  joke: ["(laughs) Okay. Sustained. That was funny.", "Overruled. Not funny."],
  deflect: "I'm fine. Sentencing this morning. Family took it hard. I'm fine.",
  help: "Let me ask you something. A juror asked me in the hall and I'm not allowed to answer. You can tell me, though, so I know.",
  tip: ["A man's been sitting in the gallery every day for a week near {place}, watching one witness. Not a family member. Not press. Just watching her.", "Something's off in the halls today. Too many people who aren't on a docket.", "I don't know you yet. Stand up when the judge comes in. Then we'll talk."],
  bday: ["Birthday's {when}. Hattie in the clerk's office will put a stamp on a cupcake. 'Received.' Every year.", "It's my birthday. Hattie from the clerk's office stamped my cupcake 'Received.' Same joke twenty years. Still funny.", "Thank you. I appreciate it.", "Court's in session. Cupcake at lunch. That's the celebration."],
  ask: [["You ever testified?", [["\"Not yet.\"", "Tell the truth, short. Don't fill silence. That's all."], ["\"Once.\"", "How'd your hands feel? Mine still sweat for other people."]]]],
  today: ["Morning's arraignments. Forty people, forty stories.", "Afternoon's trial. Sit still, watch the door.", "Evening I lock courtroom four. It's always the last one."],
  story: ["A defendant once fainted when the verdict came back not guilty. I caught him. He thanked me for catching him and the judge for the verdict, in that order.", "I've opened that courtroom door eleven thousand times. I still check the hinges. Something about doors."]
};
A.barnes = {
  joke: ["(laughs) Objection, but I'll allow it.", "Mm. I'd cross-examine that joke into the ground."],
  deflect: "Fine. Bad verdict this morning. I mean the right verdict, for the wrong reasons. Doesn't matter. Fine.",
  help: "Let me ask you something, officer. Off the record. How do they teach you this now? I want to know what I'm up against.",
  tip: ["A client mentioned something I can't tell you about. But if I were you, I'd drive by {place} tonight. That's all I'm saying. That's all I'm allowed to say.", "Something's off around the jail entrance today. Lots of people waiting who aren't family.", "I don't know you yet. That's fine. In my line of work, that's normal."],
  bday: ["Birthday's {when}. Ruiz is taking me to dinner. The DA, yes. We're friends. Don't tell anyone.", "It's my birthday. Ruiz sent a card. It says 'Objection: you're old.'", "Thank you, officer. That's gracious.", "Dinner with the prosecutor. We won't talk about work. We will absolutely talk about work."],
  ask: [["Do you write your reports right after, or the next morning?", [["\"Right after.\"", "Good. Memory degrades. I know exactly how fast."], ["\"Next morning.\"", "Mm. I'd love to cross you on that someday. Don't make me."]]]],
  today: ["Morning I'm in first appearances. Forty clients in four hours.", "Afternoon's trial prep. Reading reports. Yours, maybe.", "Evening I'm at the jail. Clients don't stop being scared at five."],
  story: ["My first trial, I objected so many times the judge asked if I wanted to sit up there instead. I said yes. He did not find it funny.", "Every case has one sentence in the police report that wins or loses it. My whole job is finding that sentence."]
};
A.ray = {
  joke: ["Ha! Okay, boss. That one's free. No bond required.", "Eh. Phone's ringing. Saved by the bell."],
  deflect: "I'm alright, boss. Funeral this morning. Client. Sat in the back.",
  help: "Boss, question. Client told me the law says one thing about his bond and I want to know before I explain it wrong.",
  tip: ["A guy who skipped on me's been seen around {place}. His mom told me. She wants him to turn himself in. She doesn't want him hurt.", "Something's off around the jail. Too many calls asking about the same name.", "I don't know you yet, boss. Take a card. Everybody takes a card."],
  bday: ["Birthday's {when}. My brother's driving up from Mobile. Preaching at me the whole way, I bet.", "It's my birthday, boss. My brother drove up. He preached at me in the parking lot. I loved it.", "Thanks, boss. Means a lot.", "My brother's here. We'll eat crabs and argue about the Saints."],
  ask: [["You believe people change, boss?", [["\"Some do.\"", "Some. Yeah. That's enough to keep doing this."], ["\"Not really.\"", "Hm. Stick around this job. You'll see some."]]]],
  today: ["Morning I'm at first appearances. Shaking hands.", "Afternoon I'm on the phone. Always on the phone.", "Night the phone rings more. Bad decisions happen after dark."],
  story: ["My first client paid me in quarters. A whole coffee can. Took me two hours to count. He showed up to every court date, though. Every one.", "My brother called me from jail in '98 and said, 'Don't.' I did anyway. Best money I ever spent."]
};
A.hattie = {
  joke: ["(laughs) Okay, honey. That gets a stamp. Received.", "Mm. Rejected. Resubmit."],
  deflect: "I'm fine, honey. Just stamped somebody's bad day. It happens.",
  help: "Honey, let me ask you something. Somebody filled out a form wrong and argued about the law with me. I want to be sure before I stamp it back.",
  tip: ["Somebody's been requesting property records near {place} under three different names. Same handwriting. Honey, I've seen forty years of handwriting.", "Something's off in the records today. Somebody's been in files they don't usually touch.", "I don't know you yet, honey. Take a number."],
  bday: ["My birthday's {when}. I'll stamp it. I stamp everything.", "It's my birthday, honey. I stamped it. 'Received.' It's official.", "Thank you, honey. That's very nice.", "Work till five. Not 5:01. Then cake."],
  ask: [["Do you spell names right on your reports? Every letter?", [["\"Every letter.\"", "Mm-hm. We'll see. I'll see, actually. I see everything."], ["\"I try.\"", "Try harder, honey. One letter and the warrant's no good."]]]],
  today: ["Morning's filings. Two hundred before lunch.", "Afternoon's corrections. People's mistakes. Mostly cops'. No offense.", "Evening I'm locked out by five. Not 5:01."],
  story: ["In 1991 a man filed to change his name to 'Batman.' I stamped it. Judge denied it. He came back a year later as 'Bruce Wayne.' Judge denied that too.", "I found a warrant once with the wrong birthday. Day off by one. Would've arrested the twin brother. I've been checking birthdays ever since."]
};
A.ramos = {
  joke: ["Ha. Okay. Good one. Search the back seat anyway.", "Mm. Back seat's heard better."],
  deflect: "Fine. Long transport. Kid crying the whole way. Fine.",
  help: "Question for you. New guy asked me something and I want to make sure I teach it right.",
  tip: ["Same lady keeps waiting by the sally port near {place} every transport day, trying to pass something to whoever's in my back seat. I don't let her. But you should know.", "Something's off at intake today. Too much shouting. Too many new faces.", "I don't know you yet. Search your back seat. Then we'll talk."],
  bday: ["Birthday's {when}. My kids'll make me a card shaped like a patrol car. Every year.", "It's my birthday. Kids made me a patrol car card. The lights light up. Somebody's going to be an engineer.", "Thanks. Appreciate that.", "Two transports, then dinner with my kids."],
  ask: [["You search your back seat before every shift?", [["\"Every shift.\"", "Good. Before and after every transport too."], ["\"Usually.\"", "Usually's how somebody gets hurt. Every time."]]]],
  today: ["Morning's the first transport. Seven a.m.", "Afternoon's intake. Paperwork. Bags. Seals.", "Night I'm off. I don't think about the back seat. Mostly."],
  story: ["I found a razor blade taped under my back seat once. Not from that day. From weeks before. Somebody missed it. Since then I search like it's my first day.", "A guy in my back seat once asked me to turn up the radio. Song was his mom's favorite. I turned it up. He sang the whole thing. We didn't talk after."]
};
A.alvarez = {
  joke: ["(laughs) Sustained. That was funny.", "Mm. Overruled."],
  deflect: "I'm well. Just remembering a case. Some of them come back in the evenings.",
  help: "Let me ask you something. I'm retired, I don't have a law clerk anymore, and I'd like your version before I look it up.",
  tip: ["Someone's been photographing the homes of two sitting judges near {place}. I can't prove it's the same person. I've been retired long enough to say it out loud.", "Something's off at the courthouse. I can tell from the parking lot. Old habit.", "I don't know you yet, officer. I'll know you when you testify."],
  bday: ["My birthday's {when}. Seventy-eight. My clerks from thirty years ago still send a card.", "It's my birthday. Six of my old clerks sent cards. One's a judge now.", "Thank you. That's very kind of you.", "Lunch with my wife. Then I'll read a trial transcript. Old habit."],
  ask: [["When you testify, what do you do when you don't know an answer?", [["\"Say I don't know.\"", "Good. That one sentence has saved more cases than I can count."], ["\"Guess, I guess.\"", "Never. Not once. 'I don't know' is a complete answer."]]]],
  today: ["Morning I walk past the courthouse. I don't go in.", "Afternoon I read. Mostly history. Sometimes my own opinions.", "Evening I sit on the porch with my wife and say nothing for an hour."],
  story: ["An officer once told me under oath, 'I don't know, Your Honor, I didn't see it.' The whole case turned on that. I wanted to hug him. I didn't. Judges don't.", "My first week on the bench, I sentenced a man to the minimum because I couldn't stop thinking about his daughter in the gallery. I second-guessed it for twenty years. He sent me a letter in year twenty. He was fine. So was she."]
};
A.nico = {
  joke: ["Ha! Okay, that's good. That's a double-shot joke.", "Mm. That joke's decaf."],
  deflect: "I'm good! Just a lawyer yelled at me about oat milk. It happens. I'm fine.",
  help: "Hey, can I ask you something? Lawyers argue about this in line all the time and I just want to know who's right.",
  tip: ["Guy keeps coming in, ordering, then standing by the window staring at {place}. For an hour. Doesn't drink the coffee. Who doesn't drink the coffee?", "Something's off around the courthouse today. Everybody's ordering triples.", "I don't know you yet. Order something. I'll remember your order."],
  bday: ["My birthday's {when}. Twenty-six. The judges tip better on my birthday. I don't know how they know.", "It's my birthday! A judge tipped me twenty bucks. I don't know how they find out.", "Thanks! Here, on the house. Birthday rules apply to you too.", "Close at three, then sleep. Barista dream."],
  ask: [["What's your order? Don't say 'just coffee.'", [["\"Just coffee.\"", "I knew it. Cops. I love cops."], ["\"Something with milk.\"", "Okay, a latte. You're halfway to a lawyer. Careful."]]]],
  today: ["Morning's the lawyer rush. Every order is a paragraph.", "Afternoon's jurors on break. They look so tired.", "Evening I'm cleaning the machine and practicing latte art. My hearts look like potatoes."],
  story: ["A defense attorney and a prosecutor come in every morning at the same time, order the same drink, and don't speak. Two years. Last week one paid for the other. Nobody said anything.", "A juror once told me she couldn't sleep because of a case. I made her a decaf and wrote 'you're doing fine' on the cup."]
};
A.greer = {
  joke: ["(laughs) Oh, I'm typing that one. Off the record.", "Mm. Struck from the record."],
  deflect: "I'm fine. My hands are tired. Two hundred twenty-five words a minute, all day.",
  help: "Let me ask you something. I've typed it a thousand times and never asked anybody what it actually means.",
  tip: ["A spectator keeps scribbling notes near {place} during one witness's testimony. Only hers. Nobody else's. I type everything. I notice who's typing with me.", "Something's off in the gallery today. Too quiet.", "I don't know you yet. I'll know your voice when you testify."],
  bday: ["My birthday's {when}. I'll type my own birthday card. Two hundred words a minute.", "It's my birthday. The judge said 'happy birthday, Mrs. Greer' on the record. It's in the transcript forever.", "Thank you. That's lovely.", "Typing all day, then a manicure. My hands deserve it."],
  ask: [["Do you talk fast when you're nervous?", [["\"Yeah.\"", "Slow down when you testify. I'll thank you."], ["\"I go quiet.\"", "Good. Quiet I can type."]]]],
  today: ["Morning I set up the steno machine. Same chair. Twenty-eight years.", "Afternoon's testimony. Every word.", "Evening I proofread. Some of you say 'um' a lot. I keep the ums."],
  story: ["I typed my own divorce once. Different courtroom. I was so focused on getting every word right I forgot to cry. Cried later in the car.", "A witness once said, 'Make sure you get that down.' I said, 'Ma'am, I get everything down.' The jury laughed. It's in the transcript."]
};
A.felix = {
  joke: ["(laughs) Okay. That's notarized. Officially funny.", "Mm. Not valid. Needs a second witness."],
  deflect: "I'm fine. Someone tried to get me to notarize something today. I said no. I'm still upset.",
  help: "Can I ask you something? Customer argued with me about the law and I want to be sure I wasn't wrong to refuse.",
  tip: ["A man tried to notarize a deed for a house near {place}. ID looked off. I said no. He said he'd go somewhere else. Somebody else might say yes.", "Something's off today. Two people with the same ID photo. Different names.", "I don't know you yet. Show me your ID. Kidding. Partly."],
  bday: ["My birthday's {when}. I'll check my own ID at the door.", "It's my birthday. I checked my own ID this morning. It's me. Happy birthday.", "Thank you. I'd notarize that if I could.", "Close at four. Dinner with my mother. She'll ask why I'm not married."],
  ask: [["Do you check IDs carefully? I mean really carefully?", [["\"Every time.\"", "Good. Hologram, photo, birthday. In that order."], ["\"Usually.\"", "Usually is how forgeries happen."]]]],
  today: ["Morning's real estate. Closings, deeds, signatures.", "Afternoon's walk-ins. Every one with a story.", "Evening I log everything. Every stamp."],
  story: ["A man once brought in a will he'd written on a napkin. It was valid. I notarized a napkin. Best day of my career.", "I refused to notarize a deed once because the woman signing kept looking at the man behind her. I called it in. Turned out he was forcing her to sign over her house. She sends me a Christmas card."]
};
A.ada = {
  joke: ["(laughs) Oh, that's good. I'll file it. Under H.", "Mm. Misfiled."],
  deflect: "I'm fine. Just found something in an old file I wasn't looking for. That happens down here.",
  help: "Can I ask you something? I file the records, but I don't always know what the law behind them means. I'd like to.",
  tip: ["Someone's been pulling old deeds for every lot near {place}. Same requester, different names on the slip. The archive notices things.", "Something's off in the files. Folders are out of order. Nobody moves my folders.", "I don't know you yet. Fill out a request slip."],
  bday: ["My birthday's {when}. I'll look up the newspaper from the day I was born. I do it every year.", "It's my birthday. The paper from the day I was born said rain. It rained today too.", "Thank you. I'll make a note of it. In the good file.", "Look up the old paper, then dinner with my sister."],
  ask: [["Do you know your house's history? Who lived there before?", [["\"No.\"", "Come down sometime. I'll show you. People never forget it."], ["\"A little.\"", "There's always more. Come down."]]]],
  today: ["Morning I'm in the stacks. 1887 to 1920.", "Afternoon's requests. Lawyers, mostly. And one historian who never leaves.", "Evening I lock the vault. Then check it twice."],
  story: ["I found a marriage license from 1902 for a couple whose great-grandchildren were getting married. Same courthouse. I framed a copy for them.", "Every record down here is somebody's whole life. Birth, marriage, arrest, death. I try to treat every one like it matters. Because it does."]
};
A.booker = {
  joke: ["(chuckles) Good one, {son|miss}. The guys on this wall would've liked it.", "Hm. Stand easy. Try again later."],
  deflect: "I'm alright. Just polished a name I knew. Some Sundays are like that.",
  help: "Let me ask you something, {son|miss}. Veteran asked me about the law, and I don't send a soldier off with a wrong answer.",
  tip: ["Somebody's been sleeping behind the memorial by {place}. Vet, I think. Boots look right. I don't want him moved. I want him found by the right people.", "Something's off around the memorial tonight. Somebody left flowers on a name with no family left.", "I don't know you yet, {son|miss}. Come by on a Sunday."],
  bday: ["Birthday's {when}. Seventy-nine. I'll polish names, same as any Sunday.", "It's my birthday, {son|miss}. I'm polishing. Same as any day.", "Thank you, {son|miss}. Appreciate it.", "Polish the wall. Then lunch with the other old men. We complain."],
  ask: [["You serve, {son|miss}? Before the academy?", [["\"No, sir.\"", "That's alright. This is service too."], ["\"I did.\"", "Then you know. Welcome home."]]]],
  today: ["Morning I polish. Four hundred twelve names.", "Afternoon I sit and tell people who they were. If they ask.", "Evening I salute the flag down. Every night."],
  story: ["My squad leader in '68 taught me to polish my boots till I could see my face. I polish these names the same way. Till I can see my face in them.", "A little girl asked me once which name was mine. I told her mine's not on there. She said 'good.' That's the best thing anybody's said to me here."]
};

// ---------- Weather and late nights, in each person's words: wx = [rain or storm, cold, late at night] ----------
// and hello for the regulars whose voice file has none (hi: said once they know you)
const W = {
  delgado: ["Get under the umbrella! Come on, there's room. The dogs stay dry, you stay dry.", "Cold! You want something hot? I got something hot. It's a hot dog.", "Late, huh? I'm packing up. Here, last one, on the house."],
  pruitt: ["Rain. Birds hate it. I hate it. Sit under the awning.", "Cold one. Button your jacket, cadet. All the way.", "Out late. Watch the hands. They get braver after dark."],
  dot: ["Hon, you're dripping on my floor. Sit. Towel's coming.", "Cold out there, hon. Coffee's hot. Sit.", "There's my night owl. Booth's open. Coffee's already poured."],
  marcus: ["Rain! My brakes don't work in rain. Okay, they work. Kind of.", "Cold, man. My hands don't feel the bars.", "You're out late too? Downtown's mine at night. Ours. Fine, ours."],
  okafor: ["You're dripping, officer. The rug was donated.", "It's cold. The heat in here is set by a committee.", "We're closing, officer. Even for you. Especially for you."],
  kevin: ["You're soaked. Come stand by the door. I'll pretend it's a server room thing.", "Cold, huh? The server room's ninety. I can lend you ninety degrees.", "You're up late. I'm patching. We're the night people. Nice."],
  rosa: ["¡Ay, {mijo|mija}! You're soaked. Get in here. Café, now.", "Cold! Take a café. It's on me. Don't argue.", "{Mijo|Mija}, it's late. Eat something before you fall over."],
  earl: ["Pull it in the bay, you're soaking. I don't mind.", "Cold one. Check your tire pressure. Cold drops it.", "Late, huh? I'm closing up. You need anything, say now."],
  reyes: ["Rain? Great running weather. I'm serious. Builds character.", "Cold! Get moving, you'll warm up. That's the trick.", "Out late? Kids just left. Quiet now."],
  kim: ["Wet, wet. Come in. Dryer's warm. Stand by it.", "Cold. Stand by dryer four. Warmest one.", "Late. Students are asleep in the chairs. Don't wake them."],
  ruth: ["Sweetie, you're drowning. Get up on this porch.", "It's cold, sweetie. I told you. Sweater.", "Out this late? I'm up anyway. Scanner's been busy."],
  dez: ["Bro, you're soaked. That's tough.", "It's freezing, bro. My hands. Look at my hands.", "Oh, you're out late too? We're leaving. Nine. We know."],
  mo: ["Come in, come in. Rain's bad for the pumps and bad for you.", "Cold. Coffee's free. You know.", "Three a.m. crowd, welcome. You're in good company. Mostly."],
  bea: ["¡Ay! Get inside, corazón. Donuts don't like rain either.", "Cold morning, corazón. Here. Warm one, right out of the fryer.", "You're up before me? Nobody's up before me."],
  lewis: ["Rain's nothing. Thirty-four years, I carried mail in a hurricane. Twice. Come under the porch, though.", "Cold one. Mail carriers know cold. Wear two socks.", "Out late, young officer. Streets tell you different things at night."],
  andy: ["Rain. Fine. Come in. I've got the heater on.", "Cold. Knee hurts. Means rain tomorrow.", "Late. I don't sleep much either. Want a game?"],
  sunny: ["Rain! Finally. Trees needed it. Come under the stand.", "Cold. I'll be up all night watching the trees.", "Late? I'm listening for frost. It's how farmers worry."],
  jamal: ["Rain. Saturday show's in trouble. Pray for me.", "Cold one. Speakers hate cold. I hate cold.", "Out late! You want to hear what I'm working on?"],
  walt: ["Wet out. Hop on a minute, dry off. Free ride, don't tell.", "Cold one. Bus heater's broken. Of course.", "Last run's coming up. Night riders, they've got stories."],
  tasha: ["You're soaked, baby. Sit on the porch before you catch something.", "It's cold. Where's your jacket? Mm-hm.", "Out late, baby? I'm up. Thirty years of night shift, your body never forgets."],
  leon: ["You're soaked. Come in the door, there's a mat.", "Cold one. Halls are warm. Sit a minute.", "Night shift too? The building hums at this hour. I like it."],
  carmen: ["¡Ay, nene! Get in, get in. You'll get sick.", "Cold! Sit. I'll heat up the soup.", "So late, nene. Eat something. Sit."],
  priya: ["Rain! My awning's leaking. Stand on the dry side. The dry side is very small.", "Cold! Chai? It's on the house. Level two spice.", "You're out late. I'm counting receipts. My favorite nightmare."],
  hollis: ["Rain. Board's covered. We play anyway.", "Cold one. Pieces are cold. Play faster.", "Late. Packing up. Walk me home? Kidding. Mostly."],
  hal: ["Rain's coming harder. Tie down what you can.", "Cold one. Water's warmer than the air. Fog later.", "Late? River's black now. Stay off it."],
  bobby: ["Come in, come in! Rain's good for fishing. Bad for everything else.", "Cold, bud. Crickets don't move in the cold. Me neither.", "Out late! I'm closing. Want a coffee? It's from this morning."],
  johnson: ["Baby, you're wet. Stand under my umbrella.", "It's cold, baby. Where's your hat?", "Out this late? Mm. You be careful."],
  miguel: ["You're soaked, my friend. Come in. Coffee.", "Cold out. Come in, the radiator works. Barely.", "Late. The door's still open. It's always open."],
  sam: ["Rain! Slow down on Bay Street. We just pulled two cars out.", "Cold one. Watch the space heaters tonight. We'll be busy.", "Out late? So are we. Chili's still warm."],
  gus: ["Rain. Fish like it. I like it fine.", "Cold, {son|miss}. Sit close. Old men give off heat.", "Late. Sun's down. I'm going home soon."],
  ines: ["You're soaked! Come stand in the lobby. The dogs won't mind.", "Cold! Put a coat on that K-9 if you have one.", "Out late? I'm on call. A beagle ate a sock."],
  pearl: ["Honey, you'll catch your death. Come in the door.", "Cold, honey. I'll knit you something. What color?", "Out late, honey? I'm up. Old people don't sleep."],
  nash: ["Rain. Tarp's on the infield. Come under the overhang.", "Cold one. Grass hates it.", "Late? Lights are off. Field looks like a ghost."],
  cora: ["Rain! Ice cream's not selling. Want one anyway?", "Cold! Ice cream doesn't sell in this. I'm here anyway.", "Late. Last scoop's half price."],
  eli: ["Rain. Nobody's going out. Good.", "Cold water. Cold air. Nobody should be on the river.", "Late. Canoes are in. River's quiet."],
  toby: ["Rain! Mail gets wet. People get mad at me.", "Cold. I've got hand warmers. You want one?", "Out late? I'm done for the day. Finally."],
  gerald: ["Rain. Docks get slick. Watch your step.", "Cold one. Gerald starts slow in the cold. The forklift.", "Late. Closing the doors. Checking twice."],
  rusty: ["Rain. Scrap gets slippery. Watch where you step.", "Cold. Copper thieves love cold. Long nights.", "Late? This is when they try me."],
  dee: ["Rain, honey. Roads are slick. Slow down.", "Cold one. Diesel's under the blanket.", "Out late, honey? Me too. Road's quieter."],
  carl: ["Rain. Doors don't latch right in rain. I'll check them twice.", "Cold. Coffee's terrible but it's hot.", "Nice to see a face this late. Raccoons don't talk."],
  shonda: ["Rain, baby. Cans don't care. I care.", "Cold! The crusher's slow in the cold. Me too.", "Out late? I'm closing. One more load."],
  lupe: ["Rain! Come in, {mijo|mija}. Soup's on.", "Cold, {mijo|mija}. Soup. Now.", "Late. Kitchen's closed. For you, it's open."],
  tess: ["Rain. Rails get slick. Trains don't care.", "Cold. Switches freeze. I'll be out all night.", "Late. Just me and the signals."],
  hector: ["Rain. No welding outside today. Come in the garage.", "Cold. Garage heater works. Sit.", "Late? I'm still out here. Can't sleep."],
  ivy: ["Rain. Bees are home. Good.", "Cold. Bees are clustered. Keeping each other warm.", "Late. Hives are quiet. I like quiet."],
  wanda: ["Rain. Birds are hiding. So should you.", "Cold. Owls hunt better in the cold.", "Late? Listen. That's a barred owl."],
  pat: ["Rain. Forty trucks, wet roads. Pray for me.", "Cold. Drivers get sleepy in the heat. I keep it cold in here.", "Late, huh? You're on my shift now. Welcome."],
  lou: ["Rain. Check your wipers.", "Cold. Check your battery. Cold kills batteries.", "Late? Breakdowns happen now."],
  moore: ["Rain. Courtroom four leaks. Of course.", "Cold. Building heat's on a timer. The timer's wrong.", "Late? Building's locked. Mostly."],
  barnes: ["You're soaked, officer. Juries hate wet witnesses.", "Cold. Courtroom's colder. Bring a jacket.", "Late? I'm at the jail. Clients don't sleep either."],
  ray: ["Rain, boss. Phone rings more in the rain. People get stupid.", "Cold, boss. Jail's warmer. Not by much.", "Late? Phone's been ringing for an hour."],
  hattie: ["You're dripping, honey. Not on the files.", "Cold. Building's freezing. Always.", "Office is closed, honey. It's past five."],
  ramos: ["Rain. Prisoners hate wet seats.", "Cold. Sally port's freezing.", "Late? Last transport just went out."],
  alvarez: ["You're wet, officer. Come under the overhang.", "Cold one. Courthouse was always cold.", "Late. My wife's asleep. I sit up."],
  nico: ["Soaked! Come in. Shots on me.", "Cold! Hot chocolate? It's not on the menu. For you, it is.", "Closing soon. Want the last pot?"],
  greer: ["Rain. My hands hurt in the rain.", "Cold. Fingers slow down. Two hundred a minute instead of two-twenty-five.", "Late? I'm proofreading. Every um."],
  felix: ["Rain. Ink smears. I hate rain.", "Cold. Stamps stick. Everything sticks.", "Closing. I check the lock twice."],
  ada: ["Rain. The vault gets damp. I check every hour.", "Cold. Paper likes cold. I don't.", "Late? Vault's locked. Twice."],
  roz: ["Rain. Get in the cottage. The door sticks, push it.", "Cold. Wind off the water goes right through you. Coffee's on the stove.", "Late. Good. This is when I'm actually awake."],
  booker: ["Rain. Names stay polished in the rain.", "Cold, {son|miss}. Stand easy.", "Late. Flag's down. Night watch."]
};
const HI = {
  roz: ["Officer. You came out.", "There you are. Watch the third step, it's loose.", "Riverside. Evening.", "Hey. She's turning fine tonight.", "Back again. Good. Mind the step."],
  walt: ["Hop on. Kidding. Hey.", "There's my favorite non-paying rider.", "Officer. Route's on time today. First time this week."],
  tasha: ["Mm-hm. There you are. Drinking water?", "Baby. Sit down a minute.", "You look tired. Don't argue."],
  leon: ["Oh, hey. Watch the wet spot.", "Hi. The kids asked about you.", "Hey. Floor's dry on the left."],
  carmen: ["¡Nene! Come up. Eat.", "Ay, finally. Sit.", "You're too skinny. Still."],
  priya: ["Mild or brave today?", "Hey! Line's short. Get in it.", "Officer! Taste this. Be honest."],
  hollis: ["Sit. White or black?", "Back for a lesson?", "Hm. You again. Good."],
  mo: ["Coffee's on. Same as always.", "Hey. Still awake?", "Ah, my police. Good."],
  bea: ["¡Corazón! Glazed?", "Five a.m. again? Good.", "There you are. Take one."],
  lewis: ["Young officer. Walk with me.", "There you are. Learned your neighbors yet?", "Hello. Mail's late. The new carrier's always late."],
  andy: ["Hey. Grab a chair.", "You again. Good. Sit.", "Board's set up."],
  sunny: ["Hey! Take a bag.", "There you are. Trees look good.", "Hey. Sky's being weird."],
  jamal: ["Officer! You coming Saturday?", "Ayy. Got a request?", "Hey! Listen to this real quick."],
  ines: ["Hey! Anything bite you?", "Hi. Got a stray for me?", "You look tired. Dogs know."],
  pearl: ["Honey! Sit.", "There you are. I have gossip.", "Speak up. Kidding."],
  nash: ["Off the grass. Kidding. Hey.", "Hey. Field looks good, right?", "There you are. Game Friday."],
  cora: ["There's my officer! Scoop?", "Hey! Seen any lost kids?", "Hi! Try the blue. Nobody knows what it is."],
  eli: ["Hey. Jacket on.", "There you are. River's high.", "Hey. Want a canoe?"],
  toby: ["Hey! Mail for you. No, there isn't.", "Officer! A dog named Pickles bit me. Again.", "Hey. Notice anything?"],
  tess: ["Hey. Behind the line.", "There you are. Hear the 4:10?", "Hey. Yard's quiet."],
  hector: ["Hey. Sparks. Stand back.", "There you are. Want to try?", "Hey. Mask on if you come closer."],
  ivy: ["Slow. Hey.", "Hi. Want some honey?", "Hey. They're calm today."],
  wanda: ["Shh. Hi.", "There you are. Saw a hawk this morning.", "Hi. You scared a heron."],
  pat: ["Hey. Ten-four.", "There you are. Velvet says hi. Probably.", "Hey. Forty trucks, one coffee."],
  lou: ["Hey. Tires?", "There you are. Brakes?", "Hey. Back for a checkup?"],
  alvarez: ["Officer. Good to see you.", "Ah. Testifying today?", "Hello. Sit a moment."],
  nico: ["Just coffee?", "Hey! The usual?", "Officer! Latte art practice. Pick a shape."],
  greer: ["Hello. Speak slowly.", "There you are. Testifying?", "Hi. Fingers are tired."],
  felix: ["ID, please. Kidding.", "Hello. Need a stamp?", "Hi. Signed anything lately?"],
  ada: ["Hello. Need a record?", "There you are. 1887 says hi.", "Hi. Quietly."],
  booker: ["{Son|Miss}.", "There you are. Stand easy.", "Hey, {son|miss}. Polishing."],
  rusty: ["Hey. ID? Kidding.", "There you are. Got any copper? Kidding.", "Hey. Snitch pile's open."],
  shonda: ["Hey, baby. Cans?", "There you are. Bins are coming.", "Hey. Crusher's listening."]
};
for (const k in W) if (A[k]) A[k].wx = W[k];
for (const k in HI) if (A[k]) A[k].hi = HI[k];

// ---------- More of each (owner's call, 2026-11-30: 5 to 10 variations for every kind of response) ----------
// talkmore.js adds variants in the same shape; every slot becomes a list, and game.js says the least recent one next
import { MORE } from './talkmore.js';
const arr = (v) => (v == null ? [] : Array.isArray(v) ? v : [v]);
const LIST = ['deflect', 'help', 'story', 'hi'], TUPLE = { joke: 2, tip: 3, bday: 4, today: 3, wx: 3 };
for (const id in A) { const t = A[id], m = MORE[id] || {};
  for (const k of LIST) if (t[k] != null || m[k]) t[k] = arr(t[k]).concat(arr(m[k]));
  for (const k in TUPLE) if (t[k]) t[k] = Array.from({ length: TUPLE[k] }, (_, i) => arr(t[k][i]).concat(arr((m[k] || [])[i])));
  if (m.ask) t.ask = (t.ask || []).concat(m.ask); }

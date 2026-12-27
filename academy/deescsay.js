// What the officer actually says, encounter by encounter (owner's call, 2026-12-27: "Choices fit the call"; the owner
// played the smoky-stairwell talk and "the dialogue options did not make any sense", e.g. offering Mrs. Grant a seat in
// the car). Every act in deesc.js keeps its technique (the small label under the button, the scoring, the procedural
// justice dots, the verbal judo order); this table is the button: what you do and say on THIS call, with this person,
// in this place. The risky acts (calm down, a bare command, a joke, stepping in close, and the crisis-talk traps) are
// written as mistakes that sound reasonable on this call, never filler. Lazy: deesc.js loads it after boot.
// {me} is your last name. Reads the encounter's sheet (callops.js DESHEET: want, fear, hides).
export const SAYX = {
  lockout: {
    space: ['(You step back from the glass.) "I\'m not here to push you anywhere, Mr. Kessler."'], angle: ['(You stand off his shoulder, facing the door with him.) "Okay. Show me what she did."'],
    approach: ['(You step right up beside him at the glass.) "Hey. Talk to me instead of the door."'], calm: ['"Okay. The door\'s not going anywhere. Let\'s slow down."'],
    firm: ['"No more hitting the glass. That\'s the one thing. Then we talk."'], name: ['"I\'m Officer {me}. What\'s your name, sir?"'],
    open: ['"Tell me about today. When did you find the locks changed?"'], reflect: ['"Coming home to a changed lock. That\'s a gut punch."'],
    options: ['"You can wait out here with me or by my car while I talk to her. Your pick."'], echo: ['"Say that again. I want to get the part about the locks right."'],
    face: ['"Let\'s step away from the doors. Your neighbors don\'t need a show."'], explain: ['"Here\'s what happens: I talk to the manager, then I come straight back to you."'],
    confirm: ['"If I can get you in for what you need today, will you let me handle her?"'], chance: ['"Last time I\'ll ask. Step off the glass or this gets worse for you."'],
    letgo: ['"Fair. You\'re furious, and you\'ve got reason. What do you need from inside?"'], repair: ['"That came out wrong. I\'m not on her side. Let me start over."'],
    silence: ['[Stand with him at the glass. Let him vent.]'], calmdown: ['"Sir, calm down and we can sort out the lease."'], command: ['"Back away from that door. Now."'],
    joke: ['"Well, at least she didn\'t change the locks on the mailbox too."'], check: ['"Before anything, did you hurt your hands on that glass?"'],
    believe: ['"I believe she changed them without warning. Let\'s deal with today first."']
  },
  citation: {
    space: ['(You step back from his door.) "Take a second with it. No rush."'], angle: ['(You stand by the mirror, side-on.) "Go ahead. Ask me anything about it."'],
    approach: ['(You lean in at his window.) "Look, just sign it and we\'re both done."'], calm: ['"Okay. Nobody\'s in a hurry here. Let\'s go through it."'],
    firm: ['"Keep your hands on the wheel while we talk. That\'s all I need."'], name: ['"I\'m Officer {me}. Is it Mr. Bell?"'],
    open: ['"What\'s worrying you about signing it?"'], reflect: ['"Sounds like you\'ve been burned by fine print before."'],
    options: ['"You can pay it by mail or see the judge. Both start with the signature."'], echo: ['"Run that by me again. You think signing means you admit it?"'],
    face: ['"I\'ll step to the passenger side so the traffic isn\'t watching you."'], explain: ['"Here\'s what happens after you sign: your copy, the court date, and you drive off."'],
    confirm: ['"If I show you where it says it\'s not an admission, will you sign?"'], chance: ['"One more chance, Mr. Bell. Sign it or this turns into a bigger problem."'],
    letgo: ['"Fair, nobody likes a ticket. Let\'s just get you on your way."'], repair: ['"I said that badly. Let me explain it properly."'],
    silence: ['[Wait at the window. Let him read it.]'], calmdown: ['"Calm down, sir. It\'s just a ticket."'], command: ['"Sign the citation. Now."'],
    joke: ['"Think of it as an autograph."'], check: ['"First thing, are you okay to keep driving today?"'], believe: ['"I believe you\'re late. I still need the signature."']
  },
  fender: {
    space: ['(You step back out of her phone\'s face.) "Keep recording. I\'m not going anywhere."'], angle: ['(You stand by her bumper, side-on to the lane.) "Okay. Walk me through it."'],
    approach: ['(You step up close in the lane.) "Ma\'am, put the phone down and talk to me."'], calm: ['"Okay. Nobody\'s blaming you yet. Let\'s slow down."'],
    firm: ['"I need you out of the traffic lane. That\'s the first thing."'], name: ['"I\'m Officer {me}. Can I get your name for the report?"'],
    open: ['"Tell me how it happened, from the light."'], reflect: ['"Getting hit and then watching them drive off. That\'s infuriating."'],
    options: ['"We can talk on the curb or in your car with the AC. You pick."'], echo: ['"Say that again. The other car left after it hit you?"'],
    face: ['"Let\'s get off the road. Nobody needs to stare while you tell me."'], explain: ['"Here\'s what happens: your statement, the plate if you got it, and a hit-and-run report."'],
    confirm: ['"If I write down every word, will you move your car to the shoulder?"'], chance: ['"Last chance, ma\'am. Out of the lane or I\'ll have to cite you."'],
    letgo: ['"Fair. You\'re the one who got hit. Let\'s get it on paper."'], repair: ['"That sounded like I blamed you. I didn\'t mean it. Let me start over."'],
    silence: ['[Stand on the shoulder with her. Let her get it out.]'], calmdown: ['"Ma\'am, calm down and stop filming."'], command: ['"Move your car. Now."'],
    joke: ['"Well, your bumper\'s seen better days."'], check: ['"First, are you hurt? Neck, back, anything?"'], believe: ['"I believe they hit you and left. Let\'s prove it."'],
    audit: ['"You probably figure I\'ll take his side because you\'re the one still here."'], relate: ['"Believe me, I know exactly how this feels."']
  },
  teen: {
    space: ['(You lean back against the shelves.) "Take your time. I\'m not in a hurry."'], angle: ['(You sit on a box across from him, a little to the side.) "Okay. Your side."'],
    approach: ['(You crouch right in front of him.) "Hey. Look at me, man."'], calm: ['"Okay. Nobody\'s arresting anybody right now. Let\'s slow down."'],
    firm: ['"You stay sitting there while we sort this. That\'s the only rule."'], name: ['"I\'m Officer {me}. What should I call you?"'],
    open: ['"Tell me what happened at the register."'], reflect: ['"Getting called a thief when you paid. That\'s humiliating."'],
    options: ['"We can call your mom now, or after we check the receipts. Your call."'], echo: ['"Say that again. You paid cash at the front?"'],
    face: ['(To the guard.) "Give us the room a minute." (To him.) "Just us now."'], explain: ['"Here\'s what happens: we check the register, and if it matches, you walk."'],
    confirm: ['"If the receipt shows you paid, will you let me handle the guard?"'], chance: ['"One more chance to tell me straight, or this gets written up."'],
    letgo: ['"Fair. I\'d be mad too. Let\'s find that receipt."'], repair: ['"That came out like I doubted you. My bad. Let me start over."'],
    silence: ['[Sit with him. Let him talk when he\'s ready.]'], calmdown: ['"Calm down, kid. Nobody said you did anything."'], command: ['"Empty your pockets. Now."'],
    joke: ['"Must be some charger."'], check: ['"First thing, did anybody grab you or hurt you back here?"'], believe: ['"I believe you. Let\'s get the proof so they do too."'],
    audit: ['"You probably think I already decided you took it."'], relate: ['"Believe me, I know exactly how it feels to get blamed."']
  },
  smoke: {
    space: ['(You step down a stair to give her room.) "I\'m right here, Mrs. Grant. I\'m not grabbing anybody."'], angle: ['(You stand beside her on the landing, facing the stairs down.) "Tell me about Pickles."'],
    approach: ['(You step up and take her elbow.) "Come on, Mrs. Grant, let\'s go."'], calm: ['"Okay. We have a minute. Let\'s talk about Pickles."'],
    firm: ['"You can\'t go back up those stairs. That\'s the one thing."'], name: ['"I\'m Officer {me}. Is it Mrs. Grant?"'],
    open: ['"Where was Pickles when the alarm went off?"'], reflect: ['"You\'re scared for her. She\'s family."'],
    options: ['"You can wait on the front steps or across the street. Either way you\'ll see her come out."'], echo: ['"Say that again. Pickles is still up there?"'],
    face: ['"Let\'s step out of the doorway so your neighbors can get by."'], explain: ['"Here\'s what happens: the firefighters go in, and they look for her first thing."'],
    confirm: ['"If I tell the crews where she hides, will you come down to the steps with me?"'], chance: ['"Last chance, Mrs. Grant. Come down, or I\'ll have to carry you out."'],
    letgo: ['"Fair. I\'d be yelling too. Let\'s get Pickles found."'], repair: ['"I sounded like I don\'t care about her. I do. Let me start over."'],
    silence: ['[Stay with her on the landing. Let her talk.]'], calmdown: ['"Ma\'am, calm down. It\'s just a cat."'], command: ['"Go downstairs. Now."'],
    joke: ['"Cats have nine lives, right?"'], check: ['"First thing, is the smoke getting to you? Any trouble breathing?"'], believe: ['"I believe she\'s all you\'ve got. I\'m going to help."']
  },
  noise: {
    space: ['(You step back from the door.) "I\'m not here to pile on, sir."'], angle: ['(You stand side-on to him, between him and the door.) "Okay. Tell me."'],
    approach: ['(You step in close in the hallway.) "Hey. Talk to me, not the door."'], calm: ['"Okay. Let\'s take the volume down out here first."'],
    firm: ['"No more banging on the door. That\'s all I\'m asking."'], name: ['"I\'m Officer {me}, from the precinct. What\'s your name?"'],
    open: ['"How long has the music been going today?"'], reflect: ['"Four hours of sleep in three days. You\'re running on nothing."'],
    options: ['"We can knock together, or I can knock while you wait at your door. Your choice."'], echo: ['"Say that again. Fifth time this week?"'],
    face: ['"Let\'s step down the hall. The whole floor doesn\'t need to hear this."'], explain: ['"Here\'s what happens: I knock, I talk to them, and I tell you what they said."'],
    confirm: ['"If I get them to turn it down, will you head back inside and sleep?"'], chance: ['"Last time, sir. Stop banging or you\'re the one who gets written up."'],
    letgo: ['"Fair. You should be furious. Let\'s get it quiet."'], repair: ['"That came out like it\'s your fault. It isn\'t. Let me start over."'],
    silence: ['[Stand with him in the hall. Let him talk.]'], calmdown: ['"Calm down, sir. It\'s only music."'], command: ['"Step away from the door. Now."'],
    joke: ['"At least they\'ve got good taste in bass."'], check: ['"First thing, when did you last eat or drink anything?"'], believe: ['"I believe it\'s been every day. Let\'s fix today."']
  },
  followed: {
    space: ['(You stop a few steps from the bench.) "I\'ll stay right here, Elijah. Plenty of room."'], angle: ['(You stand beside the bench, facing the street with him.) "Okay. Tell me about the cars."'],
    approach: ['(You step up to the bench.) "Come on down off there, man."'], calm: ['"Okay. No rush. The cars can wait a minute."'],
    firm: ['"Stay up on the sidewalk, away from the traffic. That\'s all I ask."'], name: ['"I\'m Officer {me}. And you are?"'],
    open: ['"When did you first notice the cars today?"'], reflect: ['"Feeling watched all day. That sounds exhausting."'],
    options: ['"We can sit on the bench or stand back by the wall. You choose."'], echo: ['"Say that again. Every white car?"'],
    face: ['"Let\'s step back from the curb, away from the people walking by."'], explain: ['"Here\'s what I\'d like to do: just talk with you here. Nobody\'s taking you anywhere."'],
    confirm: ['"If I stay with you a while, would you step down off the bench?"'], chance: ['"Last time, sir. Get off the bench or I\'ll take you off it."'],
    letgo: ['"That\'s okay. Shout if you need to. I\'m still here."'], repair: ['"That came out wrong. I\'m not here to argue with you. Let me start over."'],
    silence: ['[Stand with him by the bench. Let him talk.]'], calmdown: ['"Calm down, sir. Nobody\'s after you."'], command: ['"Get down off that bench. Now."'],
    joke: ['"White cars are everywhere. Blame the dealerships."'], check: ['"First thing, are you hurt? Have you eaten today?"'], believe: ['"I don\'t see them. But I believe you\'re scared, and I\'m staying right here."'],
    reassure: ['"Hey. I\'m not here to hurt you."'], notreal: ['"There\'s nobody in those cars. It\'s not real."']
  },
  garage: {
    space: ['(You stop well back from the wall.) "I\'ll stay right here. I\'m not coming closer."'], angle: ['(You sit on the curb stop, side-on to him.) "Mind if I sit a minute?"'],
    approach: ['(You walk toward the wall.) "Hey. Come down off there and talk to me."'], calm: ['"No hurry tonight. I\'ve got all the time you want."'],
    firm: ['"Stay on this side of the wall while we talk. That\'s all I ask."'], name: ['"I\'m {me}. What do I call you?"'],
    open: ['"What brought you up here tonight?"'], reflect: ['"It sounds like you\'re carrying a lot by yourself."'],
    options: ['"We can talk right here, or over by my car out of the wind. You pick."'], echo: ['"Say that again. You don\'t want to be anybody\'s problem?"'],
    face: ['(To the guard.) "Can you give us the deck?" (To him.) "Just us now."'], explain: ['"Here\'s what I\'d like: we talk, and nobody grabs anybody. You have my word."'],
    confirm: ['"Would you be willing to step back from the wall while we talk?"'], chance: ['"I\'m asking one more time. Please step away from the edge."'],
    letgo: ['"That\'s okay. Say whatever you need to. I\'m staying."'], repair: ['"That was a dumb thing to say. I\'m sorry. Let me try again."'],
    silence: ['[Stay where you are. Let the quiet sit.]'], calmdown: ['"You need to calm down and come off the wall."'], command: ['"Get down off that wall. Now."'],
    joke: ['"Nice view, at least."'], check: ['"First thing. Are you hurt? Have you taken anything tonight?"'], believe: ['"I hear you. I\'m not leaving you up here alone."'],
    ask: ['"When you say it won\'t be a problem after tonight, are you thinking about killing yourself?"'], reassure: ['"Relax. Nobody\'s going to hurt you."'],
    relate: ['"Believe me, I know exactly how you feel."'], audit: ['"You probably figure I\'m one more person here to tell you what to do."']
  }
};
/* plain-language verbal judo steps per encounter (what "context" means on this call) */
export const WHY = { lockout: 'told him what happens next', citation: 'told him what signing means', fender: 'told her what happens next', teen: 'told him how the receipts clear him', smoke: 'told her why the building isn\'t safe', noise: 'told him what you were going to do', garage: 'told him what you were there to do', followed: 'told him nobody was taking him anywhere' };

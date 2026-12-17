import { thinkGroup } from './thinkcall.js';
// The cadet has a voice (owner's call, 2026-11-28: "I'd love to see the cadet talk more and have a bit of his own
// personality and story arc"). Who they are: grew up in Riverside with Nana, earnest, a little wry, notices small things,
// talks to themself under pressure, nervous early and steady by the end. Why they're here: in Hurricane Delia, when they
// were nine, an officer named Whitaker carried them out of Nana's flooded house and gave them his flashlight. They still
// have it. Their arc runs across the career in five scenes: the flashlight, a Sunday call with Nana after freezing on a
// call, finding Whitaker's photo on the retirement wall (and NOT looking him up on the terminal), meeting him on the
// pier (he doesn't remember them, and that turns out to be the point), and passing the flashlight to a scared kid on a
// storm call. Lines are first person and never say "he" or "she", so they fit any cadet.
// Loop: take a call (a line when you accept), handle it (a line after, by how it went), the city remembers (side case
// payoffs get the cadet's line, not a repeat of the NPC's), your career grows (the arc follows calls cleared). Reads
// calls, grades and emotions; feeds the story scenes (storycine.js), the side-case scenes and the graduation epilogue.

// who the cadet is becoming (owner's call, 2026-11-28: "the Cadet's personality forged by the player's dialogue
// choices"). Every choice you pick nudges four traits by what it says: Warm (you listen, comfort, ask how they are),
// Wry (you joke, play along, lighten it), By the book (you document, call it in, follow policy) and Bold (you step in,
// take charge, say it straight). The two strongest traits pick the cadet's voice in lines and in their story scenes.
// Until about eight choices, the cadet is still finding their voice (plain, a little nervous).
export const TRAITS = { warm: 'Warm', wry: 'Wry', book: 'By the book', bold: 'Bold' };
const CUE = {
  // choices are mostly the words you say now (natural-speech rec 10), so each cue reads a spoken line as well as a label
  warm: /\b(ask (how|if|what|her|him|them)|how are you|you okay|are you okay|take your time|i'm sorry|i believe you|you don't have to|want (some|to sit)|i'll (go|help|walk|wait|sit)|tell me about|what do you (need|want)|listen|sit (with|down)|comfort|reassure|thank|sorry|apolog|kind|gentle|calm (her|him|them)|check on|hug|smile|offer|help (her|him|them)|feel|okay\?)/i,
  wry: /\b(joke|tease|laugh|dance|sing|yell|start the wave|play along|wink|banter|pun|anything but|bet|show off|cartoon|pizza)\b/i,
  book: /\b(policy|report|document|i'm calling|my sergeant|sarge|union rep|case number|certified copy|write (it|up|down)|log|record|radio|call it in|dispatch|backup|supervisor|sergeant|statement|rights|evidence|by the book|per |procedure|notify|warrant|cite|citation|run the)\b/i,
  bold: /\b(step in|take (charge|over|the lead)|step out|hang up|move along|calm down|that's a bribe|tell (him|her|them) (to|straight)|now\b|confront|demand|order|push|chase|go in|right away|first|firm|straight|direct|insist|stand (up|your ground))/i
};
// the traits a choice shows (a choice can show two); a choice marked kind or harsh by the game counts too
export function traitsOf(o) { const t = ((o && o.t0) || '') + ' ' + ((o && o.t) || ''), out = []; for (const k in CUE) if (CUE[k].test(t)) out.push(k); if (o && (o.trust > 0 || o.npc > 0) && out.indexOf('warm') < 0) out.push('warm'); return out; }

// where the cadet is in their arc, by calls cleared
export const STAGE = (calls) => (calls < 10 ? 'new' : calls < 30 ? 'doubt' : calls < 60 ? 'finding' : 'steady');
// lines by moment and by voice; 'plain' is the cadet before their voice has formed
export const LINES = {
  // taking the call: what goes through your head, not what you'd say on the radio
  accept: {
    plain: ['Okay. Here we go. My coffee was still warm.', 'Every call I wonder if this is the one I\'ll remember.', 'My stomach always does a little flip on the accept. Never stops.', 'Nana would say slow is smooth. She\'d also say eat something first.', 'I like the drive there. It\'s the only part I know how it goes.'],
    warm: ['Somebody\'s having a bad day. I want to be the calm part of it.', 'Whoever called is probably watching the window right now.', 'I hope they\'re okay. I always hope that first.', 'Somebody picked up a phone and asked for help. That still gets me.', 'I wonder if they\'re embarrassed they called. They shouldn\'t be.'],
    wry: ['Another day, another mystery smell.', 'Let\'s go see what fresh chaos awaits.', 'If this is another lost iguana, I\'m emotionally ready.', 'They said "routine." Nothing has ever been routine.', 'Five bucks says it\'s weirder than it sounds.'],
    book: ['I like the moment before. Everything\'s still possible to do right.', 'I want to do this one exactly right. I want that every time.', 'I keep a checklist in my head. It\'s more for my nerves than the call.', 'I\'m calmer when I know the steps. I know the steps.', 'Somebody wrote the policy for a night like this. I trust them a little.'],
    bold: ['Let\'s go. I like this part more than I admit.', 'I\'ve got this one. I think. I\'ve got this one.', 'Whatever it is, I want to be the one who shows up.', 'My pulse just picked up. Good. Wake up.', 'Somewhere out there, something needs fixing. I like that.'] },
  good: {
    plain: ['Huh. I actually did that right.', 'Nobody got hurt. I keep coming back to that.', 'I want to remember how that felt.', 'Okay. That one goes in the good pile.', 'I didn\'t even notice I was holding my breath until now.'],
    warm: ['They\'re going to be okay. That\'s what matters.', 'Somebody\'s day got a little better. I helped.', 'I keep seeing their face when it was over.', 'I hope they tell somebody about it at dinner.', 'That felt like the job I wanted.'],
    wry: ['Nailed it. Mostly. Okay, nailed most of it.', 'Somebody tell Castillo. Quietly. With witnesses.', 'Look at me, doing police things.', 'I\'d like that one framed, please.', 'Competence. In this economy.'],
    book: ['Every step in order. My head\'s quiet for once.', 'That\'s how it\'s supposed to go. It actually went that way.', 'No shortcuts. I\'m oddly proud of no shortcuts.', 'I like a call I could explain to anyone and not flinch.', 'I\'d do that exact one again tomorrow.'],
    bold: ['That\'s how you handle it.', 'Fast, clean, done. Love that.', 'I want the next one already.', 'Felt good to be the one in charge of that.', 'Okay. I\'m good at this. Sometimes.'] },
  rough: {
    plain: ['That was not great. I know it. Nobody had to say it.', 'I keep replaying the part where I talked too soon.', 'I\'m going to think about that one longer than I want to.', 'My face is hot. That\'s how I know.', 'I didn\'t do right by that one.'],
    warm: ['I should have listened longer. They had more to say.', 'I hope they\'re okay. I really do.', 'They deserved slower. Gentler. I wasn\'t.', 'I wish I could go back and do the first minute again.', 'I think I made somebody feel small. I hate that.'],
    wry: ['Well. That\'s going in the blooper reel.', 'Good news: it can\'t go worse twice. Probably.', 'Note to self: less of whatever that was.', 'My performance review just wrote itself.', 'Well, that\'s one way to do it. The wrong way.'],
    book: ['I skipped a step. I can feel which one.', 'I knew better. That\'s the part that bugs me.', 'I\'m going to go over that one tonight, every minute.', 'The steps would have saved me. I didn\'t trust them.', 'I don\'t like being the officer who just did that.'],
    bold: ['Too fast. Even I know that.', 'Rough one. I own it. I don\'t like owning it.', 'I hate getting beat by my own impatience.', 'I\'ll carry that one a bit. Fine.', 'Next time, slow down. I mean it this time.'] },
  // a side case's payoff: the cadet's own thought, never the person's line again
  close: {
    warm: ['This is why I wanted the badge.', 'Somebody\'s day got better. Mine too.', 'I hope they remember this. I will.', 'I didn\'t expect to care this much. I do.', 'I\'m going to drive past there just to see it again.'],
    funny: ['Nobody at the academy warned me about this part.', 'I am going to tell this one for years.', 'Put it on my tombstone. Weirdest case ever.', 'I can\'t believe this is my job. I love that this is my job.', 'I need to write that down before I convince myself I dreamed it.'],
    sad: ['Some calls you carry home. This is one.', 'I wish I could have done more. I did what I could.', 'I\'m going to be quiet for a while after this one.', 'It ended. That\'s not the same as it being okay.', 'I keep thinking about who has to live with this tomorrow.'],
    triumph: ['That. Right there.', 'I\'ve wanted that feeling since day one of the academy.', 'I want to yell. I\'m going to sit in the car and not yell.', 'Something just clicked, and I don\'t think it un-clicks.', 'All those boring nights were for this.'],
    tense: ['Okay. Hands are still shaking. That\'s fine.', 'Everybody\'s safe. Now I can breathe.', 'My heart\'s still going like it didn\'t get the memo.', 'I\'m going to feel that one in my shoulders tomorrow.', 'I don\'t want to do that again soon. I would, though.'],
    gray: ['Not every case ends clean. This one didn\'t.', 'I did it right. It still doesn\'t feel right.', 'I don\'t know who was right. I don\'t think anybody does.', 'The rules worked. The people are still hurting. Both are true.', 'I\'m going to keep turning this one over for a while.'] }
};
const pick = (a, seed) => a[Math.abs(seed | 0) % a.length];

// the arc: five scenes, each once, at a quiet moment after enough calls
export const ARC = [
  { n: 1, at: 3, set: 'home', title: 'The Flashlight', mood: 'dawn', cut: [
    ['', 'Your apartment, late. Your boots are by the door, still wet.'],
    ['@you', { plain: 'Long day. Good long, I think.', warm: 'Long day. I keep thinking about {met}.', wry: 'Long day. My feet have filed a formal complaint.', book: 'Long day. Reports are done, at least.', bold: 'Long day. I\'d do it again tomorrow.' }],
    ['', 'On the nightstand: an old metal flashlight. The paint is worn off where a thumb goes.'],
    ['@you', 'Hurricane Delia. I was nine. The water came up through Nana\'s floor in Riverside.'],
    ['@you', 'An officer carried me out on his shoulders. He gave me this so I wouldn\'t be scared of the dark.'],
    ['@you', 'His name tape said WHITAKER. That\'s all I know about him. That, and I wanted to be him.']] },
  { n: 2, at: 12, set: 'home', title: 'Sunday Call', mood: 'heartbreak', cut: [
    ['', 'Sunday night. The phone on speaker. A pot clanging somewhere on Nana\'s end.'],
    ['nana', 'You sound tired, baby.'],
    ['@you', 'I froze on a call this week. Just for a second. A second is a long time out there.'],
    ['nana', 'Your granddaddy froze the first time he drove in the rain. Then he drove for forty years.'],
    ['nana', 'You don\'t have to be fearless. You have to show up again.'],
    ['@you', { plain: 'Yes, ma\'am.', warm: 'Love you, Nana.', wry: 'Yes, ma\'am. Tell Granddaddy\'s ghost I said hi.', book: 'Yes, ma\'am. Same time next Sunday.', bold: 'Yes, ma\'am. I\'ll show up.' }]] },
  { n: 3, at: 25, set: 'office', title: 'The Wall', mood: 'mystery', cut: [
    ['', 'The hallway outside roll call. A wall of retirement photos nobody stops to look at.'],
    ['', 'Third row, second from the end. A young officer squinting into the sun. OFC. D. WHITAKER · 1984 – 2016.'],
    ['@you', 'There you are.'],
    ['@you', 'I could look him up on the terminal. I won\'t. Every query is logged, and that\'s not what it\'s for.'],
    ['castillo', 'Whitaker. Good officer. Fishes off the Riverside pier every morning. Ask him about Delia sometime.'],
    ['@you', 'Yes, Sergeant. I think I will.']] },
  { n: 4, at: 40, set: 'marina', title: 'The Pier', mood: 'hope', cut: [
    ['', 'The Riverside pier at dawn. An old man with a bucket, a folding chair and a line in the water.'],
    ['@you', 'Officer Whitaker? You carried me out of my Nana\'s house in Delia. I was nine.'],
    ['whitaker', 'Delia. I carried a lot of kids out that night.'],
    ['whitaker', 'I\'m sorry. I don\'t remember you.'],
    ['', 'You thought that would hurt more than it does.'],
    ['@you', { plain: 'That\'s okay. I remember you. I think that\'s the point.', warm: 'That\'s okay. I remember you. I think that\'s the whole point.', wry: 'That\'s okay. I remember you enough for both of us.', book: 'That\'s okay. You did the job. That\'s what the record shows.', bold: 'That\'s okay. I remember. That\'s why I\'m here.' }],
    ['whitaker', 'Keep the light. Somebody\'s going to need it more than me.']] },
  { n: 5, at: 60, set: 'plaza', title: 'Pass It On', mood: 'triumph', storm: true, cut: [
    ['', 'A storm call. The power is out on the whole block. A little boy sits on a porch step, soaked, staring at the dark.'],
    ['@you', { plain: 'Hey. You know what this is? It\'s a flashlight. It only works for brave kids.', warm: 'Hey, buddy. I\'ve got you. Want to hold my flashlight? It helps.', wry: 'Hey. This is a flashlight. It only works for kids who are braver than me. Want to try?', book: 'Hey. I\'m an officer. Your mom\'s okay. Here, hold this light for me.', bold: 'Hey. Take this. You\'re in charge of the light now.' }],
    ['', 'He takes it with both hands. He clicks it on. He doesn\'t let go.'],
    ['@you', 'Keep it. Somebody gave it to me once.'],
    ['', 'You don\'t have a flashlight anymore. It\'s the best you\'ve felt all year.']] }
];
export const CAST = {
  nana: { name: 'Nana (on the phone)', icon: '👵', look: { shirt: '#7c3aed', pants: '#4b5563', hair: '#d1d5db', skin: '#8d5524' }, age: 'elder' },
  whitaker: { name: 'Dale Whitaker (Ret.)', icon: '🎣', look: { shirt: '#64748b', pants: '#334155', hair: '#e5e7eb', skin: '#c68642' }, age: 'elder' }
};

// The inner voice (owner's call, 2026-11-28: "the Cadet's thoughts could be heard by the player without the cadet
// speaking"). Thoughts are shorter and blunter than speech and never repeat what was just said; they add what
// wasn't (STYLE.md, Writing it for the screen, rule 8). Each situation has lines for the voice your choices have
// forged: plain until there are enough choices to tell, then warm, wry, by the book or bold.
// how the cadet says they feel (interaction rec 26, Kentucky Route Zero): picked in a quiet moment, it colours their
// thoughts for the rest of the shift
const MOODT = { tired: ['Long shift. My eyes are doing that thing where streetlights get halos.', 'I want my couch so bad it\'s almost a sound.', 'Tired makes me short with people. I can feel it starting.', 'I keep yawning in between sentences. I hope nobody noticed.', 'Everything\'s a little slower tonight. Including me.'],
  proud: ['That last one went right. I keep replaying it like a song.', 'I don\'t want to be smug about it. I\'m a little smug about it.', 'Good streak. I don\'t trust good streaks. I like them anyway.', 'Somebody out there is better off because of how I did that. Strange feeling. Good one.', 'I want to call somebody and tell them. I won\'t.'],
  shaken: ['Still thinking about the last call. It\'s riding in the passenger seat.', 'My hands are fine. My stomach isn\'t.', 'I keep checking the mirror like something followed me from back there.', 'Nobody can tell. I\'m very good at nobody being able to tell.', 'I want this one to be easy. I know that\'s not how it works.'] };
export const THINK = {
  // sizing up the person you came for: what you think of them, not what to do about it
  calm: { plain: ['They look fine. I\'m still not sure I believe fine.', 'Easy one, probably. I never fully trust probably.', 'They seem like they\'ve had a long day too. We have that in common.', 'Calm people make me relax. That\'s exactly when I miss things.', 'Nice to walk up on someone who isn\'t yelling. Feels like a gift.'],
    warm: ['They\'re okay. Good. I like them already.', 'Nice person, bad day. I\'ve been there more than once.', 'They apologized for bothering me. Nobody should apologize for calling.', 'I hope I\'m the easy part of their week.', 'They\'re trying so hard to be polite. It\'s kind of sweet.'],
    wry: ['Calmest person on the block. Suspicious, honestly.', 'No yelling. I don\'t know what to do with myself.', 'They offered me water. I may never leave.', 'This is either a very nice person or a very good actor. Coin toss.', 'I had a whole speech ready for an angry person. Wasted.'],
    book: ['I like calm scenes. I can actually do it right on a calm scene.', 'They\'re easy to talk to. I don\'t want that to make me skip anything.', 'I\'d rather be thorough and look silly than skip a step and look worse.', 'Something about a quiet call makes me want to do it perfectly.', 'If I\'m careful on the easy ones, it\'ll be habit on the hard ones. I hope.'],
    bold: ['Quick one. I want it done right, and I want it done now.', 'They want it handled. I like being the one who handles it.', 'I\'m good at these. I just need to not get cocky about it.', 'Low drama. I can feel myself wanting a harder call. Bad instinct.', 'I like it when somebody\'s glad to see me. Doesn\'t happen enough.'] },
  nervous: { plain: ['Their hands won\'t stop. I\'m pretty sure it\'s fear, not trouble.', 'They\'re talking at my speed. I\'m going too fast.', 'I wish I knew what scared them before I got here.', 'They keep looking past me. Something back there matters to them.', 'I know that kind of shaky. I\'ve felt it in a waiting room.'],
    warm: ['They\'re shaking. I want to sit on the curb with them. I might.', 'Somebody should tell them it\'s going to be okay. I don\'t know that yet. I want to.', 'They keep saying sorry. For what? For being scared?', 'I bet they haven\'t eaten today. People forget when they\'re like this.', 'I can feel my voice getting softer without deciding to. Good.'],
    wry: ['Somebody\'s having a worse day than me. Noted.', 'Okay. Calm cop voice. I have one. Somewhere.', 'They\'re terrified of me. I\'m terrified of paperwork. We\'re even.', 'If I look half as nervous as they do, this is going great.', 'Deep breaths. Theirs. Mine are fine. Mostly.'],
    book: ['I want to get every word of this right. Scared people remember words.', 'I have a whole training section on this and right now it\'s all fog.', 'They\'re scared. My job is not to add to it. I keep reminding myself.', 'I like having steps for this. Steps keep my own nerves out of it.', 'I wish I could tell them what happens next and mean it. I can tell them what I know.'],
    bold: ['They need somebody steady. That\'s me now, whether I feel it or not.', 'I can fake steady until it\'s real. I\'m getting good at that.', 'I want to fix this for them so badly it\'s almost impatience.', 'If I\'m steady, they will be. That\'s the deal I make with myself.', 'Their fear isn\'t mine. I can leave it with them and still help.'] },
  angry: { plain: ['They\'re loud because nobody listened. I get it. Doesn\'t make it fun.', 'It isn\'t about me. I keep having to say that in my head.', 'My jaw just tightened. I didn\'t tell it to.', 'Some part of me wants to yell back. That part doesn\'t get a vote.', 'I wonder what happened before I got here. Something did.'],
    warm: ['Under the yelling, they\'re tired. I can hear it.', 'They want to be heard more than they want to win. Honestly, same.', 'I\'d be angry too, probably. I\'d hope someone would be patient with me.', 'They\'re yelling at the uniform. The person in it can take it.', 'Somebody hurt them before I got here. I\'m just the one standing closest.'],
    wry: ['Ah. A fan of the department.', 'Deep breath. Mine, not theirs. Theirs is going fine.', 'New personal record for words per minute aimed at me.', 'They\'re not wrong about everything. Don\'t tell them that yet.', 'I came here to help and I\'m getting a review. One star.'],
    book: ['I hate how fast my heart picks up when someone yells. Training didn\'t fix that part.', 'I want to answer what they\'re saying, not how loud. It\'s hard.', 'If I get angry, I stop thinking. I need to keep thinking.', 'There\'s a version of me who escalates this. I don\'t like him.', 'I keep my voice level because if I don\'t, I lose. Not them. Me.'],
    bold: ['Let them burn it off. I can wait longer than they can yell.', 'I\'m not going anywhere. They\'ll figure that out.', 'I don\'t need to win this. I need it to end okay.', 'I\'m bigger than this moment. I just have to act like it.', 'Some people respect patience more than force. I\'m betting on that.'] },
  lying: { plain: ['That story\'s too clean.', 'They answered before I finished asking. Hm.', 'Something in me just went quiet. That happens when someone\'s lying.', 'I don\'t want to be right about this. I think I am.', 'I\'m disappointed, and I don\'t even know them.'],
    warm: ['Something they\'re scared to say. I wish they trusted me with it.', 'People lie when they feel trapped. I wonder what the trap is.', 'I don\'t think they\'re a bad person. I think they\'re cornered.', 'I want to tell them it\'s safer to be honest with me. I\'m not sure they\'d believe it.', 'Lying\'s exhausting. They look exhausted.'],
    wry: ['Rehearsed. Not a bad rehearsal, either.', 'Every detail in place. Real life is never that tidy.', 'Wow. They remember what they had for lunch three Tuesdays ago.', 'I\'ve heard better stories from a six-year-old explaining a broken lamp.', 'That\'s the third version. I\'m collecting them.'],
    book: ['I want proof before I believe my gut. My gut\'s been wrong before.', 'I don\'t like the feeling of catching someone. I like the truth. Not the same.', 'If I call it a lie and I\'m wrong, I\'ve wrecked something. Careful.', 'I keep a little list in my head of what doesn\'t fit. It\'s getting long.', 'I wish lying didn\'t make me angry. It makes me angry.'],
    bold: ['They\'re lying. I can wait.', 'They\'ll trip on their own. People always do.', 'I\'m not going to say it yet. I want to watch them get there.', 'Funny how confident I feel right now. Careful with that.', 'They think I\'m buying it. Let them.'] },
  hazard: { plain: ['Nobody did anything wrong here. The road just bit.', 'I like problems that don\'t argue back.', 'Somebody could have gotten hurt on this. Nobody has yet. Keep it that way.', 'The city\'s falling apart one block at a time and I\'m the tape.', 'Weird how calming a non-person problem is.'],
    warm: ['Somebody\'s going to drive into this tonight if I don\'t fix it. Not on my watch.', 'I keep thinking of the next person who comes around that corner.', 'Some kid\'s going to bike through here tomorrow. I want it boring for them.', 'I like the calls where everyone\'s on the same side.', 'There\'s always one neighbor who comes out to help. I love that neighbor.'],
    wry: ['The road versus everybody. The road\'s winning.', 'Wet, dark and stupid. Pick two. We got three.', 'Academy didn\'t have a module on this exact nonsense.', 'I joined to fight crime. Today I fight a pothole.', 'Somebody\'s going to post a photo of this with an angry caption. Hi.'],
    book: ['I like hazards. There\'s a right order, and nobody fights you on it.', 'I want this fixed properly, not just pushed to the next shift.', 'Feels good to do something that\'s plainly right.', 'I\'d hate to be the reason somebody else gets the bad version of this call.', 'Small fix now or a big call later. I know which one I\'d rather write up.'],
    bold: ['Fix it fast. I like being the person who fixes it.', 'This one\'s mine. I don\'t want to hand it off.', 'I could do this all night. Don\'t tell anyone I said that.', 'Somebody has to stand in the rain and wave cars around. Might as well be me.', 'Satisfying. Not exciting. Satisfying.'] },
  // the moment of temptation: the argument in your own head
  tempt: { plain: ['Nobody would know. That\'s exactly the problem.', 'It would be so easy. That\'s how it starts.', 'I\'m actually thinking about it. That scares me more than the thing.', 'Somebody before me said yes to this once. I wonder where they are now.', 'My stomach knows the answer before my head does.'],
    warm: ['Think about who gets hurt if I do this. Somebody always does.', 'I\'d have to look at people differently after. I don\'t want to.', 'There\'s somebody who believes I\'m one of the good ones. I want them to be right.', 'Whoever pays for this, it isn\'t me. That\'s the whole reason not to.', 'I couldn\'t say this out loud to anyone I love. That\'s the answer.'],
    wry: ['Ah. The shortcut. Famous for working out.', 'This is the part of the movie where the cop makes a bad choice.', 'Wow. That was a really tempting thought. Back in the box.', 'I\'d make a terrible villain. I\'d confess in like a day.', 'Sure. And then I\'d spend my whole life checking the mirror.'],
    book: ['If I wouldn\'t put it in the report, I don\'t do it. That rule saves me every time.', 'Policy\'s clear. My hands are the part that isn\'t sure.', 'I signed something when I took this badge. I meant it when I signed it.', 'I keep thinking about the review board. That\'s not why I\'m saying no. It helps.', 'I want to be the kind of officer who never had to think about this twice.'],
    bold: ['Don\'t. You know you don\'t.', 'Not me. Not today. Not ever.', 'I\'m stronger than one bad idea.', 'I\'d rather lose this call than lose myself on it.', 'Easy no. It\'s supposed to be an easy no.'] },
  // after the call: how it sits with you
  good: { plain: ['That went right. I want to remember how this feels.', 'Okay. That one I\'d sign my name to.', 'I\'m not going to think about that one tonight. In the good way.', 'That\'s what I signed up for. It shows up sometimes.', 'Something in my chest just unclenched.'],
    warm: ['They\'ll sleep tonight. Me too, probably.', 'Did right by them. That\'s enough. That\'s plenty.', 'I hope they tell someone a cop was kind to them today.', 'I keep smiling at red lights. I should stop. I won\'t.', 'I liked them. I hope their week gets better.'],
    wry: ['Look at me. Competent. Tell nobody.', 'Nobody yelled at me. Banner day.', 'Somebody alert the newspaper. I did a thing right.', 'I\'m going to be insufferable about this at dinner.', 'Two good calls in a row would be suspicious. Let\'s see.'],
    book: ['Clean from start to finish. That\'s the standard, and it felt good to hit it.', 'Every step in order. I like how quiet my head is right now.', 'I didn\'t cut a single corner. Nobody saw. I know.', 'That\'s exactly how the instructors drew it on the board. It actually works.', 'I want every call to feel this deliberate.'],
    bold: ['Next one. Bring it.', 'That\'s how it\'s done. I want to do it again.', 'I could get used to this feeling. Dangerous.', 'Good. Now do it when it\'s harder.', 'Felt like I was the right person for that one.'] },
  rough: { plain: ['That one\'s going to bug me tonight.', 'Missed something. I\'ll figure out what on the drive.', 'I don\'t feel good about that. I\'m not supposed to, I guess.', 'I keep replaying it with a better ending.', 'Not my worst. Not anywhere near my best.'],
    warm: ['I hope they\'re okay. I could have done better by them.', 'They deserved more patience than I gave them.', 'I keep thinking about their face at the end.', 'I want to go back and apologize. I can\'t, really.', 'Somebody trusted me with that and got the tired version.'],
    wry: ['Well. That\'s going in the highlight reel. The other one.', 'Note to self: don\'t do that again. Underline it.', 'If anyone asks, that was a training exercise.', 'Somewhere an instructor felt a disturbance in the force.', 'Great. Now my brain gets to play that on a loop.'],
    book: ['I skipped something. I don\'t even know what yet, and that\'s worse.', 'I keep finding the exact moment it went sideways.', 'I knew the right order. I didn\'t use it. Why didn\'t I use it?', 'I\'m going to write that one down while it still stings.', 'That\'s not who I want to be on a call. Noted.'],
    bold: ['Not good enough. Next one will be.', 'I\'ll carry that one a while. Fine. It\'ll make me better.', 'I hate losing. Even to myself.', 'That was sloppy, and I know exactly whose fault it is.', 'Okay. Lesson learned the hard way. That\'s still learned.'] },
  // a wrong answer
  miss: { plain: ['I knew that. I knew that.', 'Wrong. I actually knew that one. That\'s the worst kind.', 'My face is hot. Nobody saw. I still feel it.', 'I\'m going to remember that one forever now. Out of spite.', 'Ugh. I hate being wrong where people can see.'],
    warm: ['Glad that was a question and not a real person.', 'Better I get it wrong here than with someone in front of me.', 'Okay. I learn it now, so nobody pays for it later.', 'I hope somebody else in my class missed that one too.', 'I\'m not dumb. I\'m tired. Both, maybe.'],
    wry: ['Great time to forget everything I\'ve ever read.', 'Somewhere, my academy instructor just felt a chill.', 'My brain went on break without telling me.', 'In my defense, I have no defense.', 'That answer sounded so confident in my head.'],
    book: ['That one\'s going on the flashcards. In red.', 'I studied that. I studied that.', 'I hate not knowing the rule. It\'s like missing a step on the stairs.', 'Reading it again tonight. No excuses.', 'Wrong answers stick better. That\'s the only nice thing about them.'],
    bold: ['Missed it. Won\'t miss it twice.', 'Fine. Next one.', 'That stung. Good. It should.', 'I\'ll own it and move on.', 'Wrong once. That\'s the whole allowance.'] }
};
export function installCadet(H) {
  const S = H.S; let lastThink = ''; S.cadet = S.cadet || { arc: 0, lastLine: 0 }; S.cadet.tr = S.cadet.tr || { warm: 0, wry: 0, book: 0, bold: 0 };
  // your choices forge the voice: the strongest trait (once there are enough choices to tell)
  function chose(o) { const ts = traitsOf(o); if (!ts.length) return; const T = S.cadet.tr; ts.forEach((k) => { T[k] = (T[k] || 0) + 1; }); S.cadet.picks = (S.cadet.picks || 0) + 1;
    const v = voice(); if (v !== 'plain' && v !== S.cadet.shown) { S.cadet.shown = v; H.toast('🪞 Your cadet is becoming ' + TRAITS[v] + (second() ? ' and ' + TRAITS[second()] : '') + '. Your choices are shaping who they are.'); } }
  const ranked = () => Object.keys(S.cadet.tr).sort((a, b) => S.cadet.tr[b] - S.cadet.tr[a]);
  function voice() { const T = S.cadet.tr, tot = T.warm + T.wry + T.book + T.bold; if (tot < 8) return 'plain'; return ranked()[0]; }
  function second() { const r = ranked(), T = S.cadet.tr; return T[r[1]] >= Math.max(3, T[r[0]] * .6) ? r[1] : null; }
  // a line that names someone names a person this shift really put in front of you (the watch log); with nobody
  // logged, the line falls back to the plain voice instead of inventing a memory (item 12, 2026-12-17)
  const met = () => { const e = H.people ? H.people()[0] : null, p = e && e.who; return p ? p.name + (p.where ? ' on ' + p.where : '') : null; };
  const lineOf = (l) => { let t = typeof l === 'string' ? l : l[voice()] || l.plain; if (t.indexOf('{met}') >= 0) { const m = met(); t = m ? t.replace('{met}', m) : (typeof l === 'string' ? t.replace(/ I keep thinking about \{met\}\./, ' Good long, I think.') : l.plain); } return t; };
  const seed = () => (S.calls || 0) * 7 + (S.cadet.n = ((S.cadet.n || 0) + 1));
  const stage = () => STAGE(S.calls || 0);
  // a short line over the cadet's head; never more than one every forty seconds, so it stays a voice and not a chatterbox
  function say(kind) {
    const B = LINES[kind], v = voice(), L = B && (B[v] || B.plain); if (!L) return null; const now = Date.now(); if (now - (S.cadet.lastLine || 0) < 40000) return null;
    S.cadet.lastLine = now; const t = pick(L, seed()); H.bubble(t); return t;
  }
  // taking a call: half the time, what you already feel about this kind of call (thinkcall.js)
  const accept = (c) => { const g = c && thinkGroup(c); if (g && Math.random() < .5) { const now = Date.now(); if (now - (S.cadet.lastLine || 0) < 40000) return null; const L = g.in.filter((t) => t !== lastThink); const t = L[Math.floor(Math.random() * L.length)]; S.cadet.lastLine = now; lastThink = t; H.bubble(t); return t; } return say('accept'); };
  // the line for a call's wrap-up scene: it counts as this call's line, so no bubble repeats it after
  const afterLine = (good) => { const B = LINES[good ? 'good' : 'rough'], L = B[voice()] || B.plain; S.cadet.lastLine = Date.now(); return pick(L, seed()); };
  const after = (good) => say(good ? 'good' : 'rough');
  const close = (emo) => pick(LINES.close[emo] || LINES.close.warm, seed());
  // the arc: the next scene plays at a quiet moment once enough calls are cleared (one per shift at most)
  let held = 0;
  function tick(dt) {
    const c = S.cadet, next = ARC[c.arc]; if (!next || (S.calls || 0) < next.at) return; held += dt; if (held < 8) return; held = 0;
    if (!H.free() || c.shift === H.shift()) return; c.shift = H.shift(); play(next);
  }
  function play(b, done) {
    H.cast(CAST); const b2 = Object.assign({}, b, { cut: b.cut.map((l) => [l[0], lineOf(l[1])]) }); H.scene(b2, (shown) => { S.cadet.arc = Math.max(S.cadet.arc, b.n); H.saveS(); H.journal(b); done && done(shown); });
  }
  const epilogue = () => { const a = S.cadet.arc; return a >= 5 ? 'You gave the flashlight away on a storm call. You bought a new one. You never use it.' : a >= 4 ? 'You still carry Whitaker\'s flashlight. He still fishes off the pier, and now he waves.' : a >= 1 ? 'Whitaker\'s flashlight is in your duty bag. You haven\'t found him yet.' : ''; };
  const traits = () => { const v = voice(); return v === 'plain' ? [] : [v].concat(second() ? [second()] : []).map((k) => TRAITS[k]); };
  // a thought the player hears: ['@think', text], picked for the situation and the voice your choices have forged,
  // never the same one twice in a row
  function think(kind, chance, c) { if (chance != null && Math.random() > chance) return null; { const md = S.cadet && S.cadet.mood; if (md && md.at === (H.shiftNo ? H.shiftNo() : 0) && MOODT[md.k] && Math.random() < .35) { const L0 = MOODT[md.k].filter((t) => t !== lastThink); if (L0.length) { const t = L0[Math.floor(Math.random() * L0.length)]; lastThink = t; return ['@think', t]; } } } /* the mood you named colours what you think (rec 26) */ { const g = c && thinkGroup(c), slot = g && (kind === 'good' || kind === 'rough' ? kind : kind === 'tempt' || kind === 'miss' ? null : 'in'); if (slot && g[slot] && Math.random() < .65) { const L1 = g[slot].filter((t) => t !== lastThink); if (L1.length) { const t = L1[Math.floor(Math.random() * L1.length)]; lastThink = t; return ['@think', t]; } } } /* most of the time it's about this call: what you feel about this kind of call (thinkcall.js) */ const P = THINK[kind]; if (!P) return null; const v = voice(), L = (P[v] || P.plain).filter((t) => t !== lastThink); if (!L.length) return null; const t = L[Math.floor(Math.random() * L.length)]; lastThink = t; return ['@think', t]; }
  return { chose, voice, traits, accept, afterLine, after, close, tick, play: (n, d) => play(ARC[n - 1], d), stage, epilogue, think };
}

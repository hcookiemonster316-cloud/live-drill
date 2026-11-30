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
  accept: {
    plain: ['Okay. Breathe. You know this.', 'Get there safe first. Then figure it out.', 'Head on a swivel.', 'Nana would say slow is smooth.'],
    warm: ['Somebody\'s having a bad day. Go be the calm part.', 'Whoever called is scared. Remember that.', 'Be kind first. It\'s faster in the end.'],
    wry: ['Another day, another mystery smell.', 'Let\'s go see what fresh chaos awaits.', 'If this is another lost iguana, I\'m ready.'],
    book: ['Location, nature, units. Okay.', 'Run it by the numbers. The numbers work.', 'Note the time. Note everything.'],
    bold: ['Let\'s go. No time to waste.', 'I\'ve got this one.', 'Whatever it is, we handle it.'] },
  good: {
    plain: ['Huh. I actually did that right.', 'Nobody got hurt. I\'ll take it.', 'Write that down before you forget how.'],
    warm: ['They\'re going to be okay. That\'s what matters.', 'Did you see her face? That\'s why.', 'Somebody\'s day got a little better.'],
    wry: ['Nailed it. Mostly. Okay, nailed most of it.', 'Somebody tell Castillo. Quietly. With witnesses.', 'Look at me, doing police things.'],
    book: ['Clean call. Clean report. Good.', 'Every step in order. That\'s how it should go.', 'Policy worked because I worked the policy.'],
    bold: ['That\'s how you handle it.', 'Fast, clean, done.', 'Next one. Bring it.'] },
  rough: {
    plain: ['That was not great. Figure out why.', 'Note to self: think, then talk.', 'Okay. Learn it.'],
    warm: ['I should have listened longer.', 'I hope they\'re okay. I really do.', 'Next time, slower. Gentler.'],
    wry: ['Well. That\'s going in the blooper reel.', 'Good news: it can\'t go worse twice. Probably.', 'Note to self: less of whatever that was.'],
    book: ['I skipped a step. Find which one.', 'Debrief it honest. Write it straight.', 'Procedure exists for days like this.'],
    bold: ['Too fast. Even I know that.', 'Rough one. I own it.', 'Next time, slow down. Then go.'] },
  // a side case's payoff: the cadet's own thought, never the person's line again
  close: {
    warm: ['This is why I wanted the badge.', 'Somebody\'s day got better. Mine too.', 'I hope they remember this. I will.'],
    funny: ['Nobody at the academy warned me about this part.', 'I am going to tell this one for years.', 'Put it on my tombstone. Weirdest case ever.'],
    sad: ['Some calls you carry home. This is one.', 'I wish I could have done more. I did what I could.'],
    triumph: ['Whitaker would have liked that one.', 'That. Right there.'],
    tense: ['Okay. Hands are still shaking. That\'s fine.', 'Everybody\'s safe. Now I can breathe.'],
    gray: ['Not every case ends clean. This one didn\'t.', 'I did it right. It still doesn\'t feel right.'] }
};
const pick = (a, seed) => a[Math.abs(seed | 0) % a.length];

// the arc: five scenes, each once, at a quiet moment after enough calls
export const ARC = [
  { n: 1, at: 3, set: 'home', title: 'The Flashlight', mood: 'dawn', cut: [
    ['', 'Your apartment, late. Your boots are by the door, still wet.'],
    ['@you', { plain: 'Long day. Good long, I think.', warm: 'Long day. I keep thinking about the lady with the cat.', wry: 'Long day. My feet have filed a formal complaint.', book: 'Long day. Reports are done, at least.', bold: 'Long day. I\'d do it again tomorrow.' }],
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
const MOODT = { tired: ['Long shift. Stay sharp anyway. Tired is when you miss things.', 'Coffee later. Hands first.', 'Slow down. Tired makes you rush.'],
  proud: ['That last one went right. Don\'t let it make you sloppy.', 'Do it like last time. By the book, and kind.', 'Good streak. Keep earning it.'],
  shaken: ['Breathe. That one\'s over. This one is new.', 'Still thinking about the last call. Put it down for now.', 'Steady. One thing at a time.'] };
export const THINK = {
  // sizing up the person you came for
  calm: { plain: ['They look fine. Don\'t get lazy because they look fine.', 'Easy one. Probably. Watch the hands anyway.'],
    warm: ['They\'re okay. Good. Let\'s keep it that way.', 'Nice person, bad day. Be the easy part of it.'],
    wry: ['Calmest person on the block. Suspicious, honestly.', 'No yelling. I don\'t know what to do with myself.'],
    book: ['Calm subject. Identify, document, explain next steps.', 'Low risk does not mean no risk.'],
    bold: ['Quick one. Get it done right and get back out there.', 'They want it handled. So handle it.'] },
  nervous: { plain: ['Hands won\'t stop. They\'re scared, not dangerous.', 'Slow down. They\'re matching my speed.'],
    warm: ['They\'re shaking. Get down to their level.', 'First job is to make this person feel safe.'],
    wry: ['Somebody\'s having a worse day than me. Noted.', 'Okay. Calm cop voice. I have one. Somewhere.'],
    book: ['Signs of acute stress. Lower your voice, lower your posture.', 'Short sentences. One question at a time.'],
    bold: ['They need someone in charge. That\'s me now.', 'Steady. If I\'m steady, they will be.'] },
  angry: { plain: ['They\'re loud because nobody listened. Listen.', 'Don\'t take the bait. It isn\'t about me.'],
    warm: ['Under the yelling, they\'re tired. Start there.', 'They want to be heard more than they want to win.'],
    wry: ['Ah. A fan of the department.', 'Deep breath. Mine, not theirs. Theirs is going fine.'],
    book: ['Raised voice, no threat. Create distance, keep talking.', 'Match the content, not the volume.'],
    bold: ['Let them burn it off. Then we talk.', 'Stand your ground. Don\'t raise your voice to do it.'] },
  lying: { plain: ['That story\'s too clean.', 'They answered before I finished asking. Hm.'],
    warm: ['Something they\'re scared to say. Give them room to say it.', 'People lie when they\'re trapped. Find the trap.'],
    wry: ['Rehearsed. Not a bad rehearsal, either.', 'Every detail in place. Real life is never that tidy.'],
    book: ['Statement inconsistent with the scene. Note it, don\'t accuse.', 'Watch first. Let the details catch up with the story.'],
    bold: ['They\'re lying. Don\'t say it yet.', 'Let them talk. They\'ll trip on their own.'] },
  hazard: { plain: ['Nobody did anything wrong here. The road just bit.', 'Make it safe first. Paperwork later.'],
    warm: ['Somebody\'s going to drive into this. Not on my watch.', 'Get the people out of the way of the problem.'],
    wry: ['The road versus everybody. The road\'s winning.', 'Wet, dark and stupid. Pick two. We got three.'],
    book: ['Hazard first: lights, cones, a call to public works.', 'Scene safety before anything else.'],
    bold: ['Fix the road, then fix the traffic.', 'This one\'s on me to sort out fast.'] },
  // the moment of temptation: the argument in your own head
  tempt: { plain: ['Nobody would know. That\'s exactly the problem.', 'It would be so easy. That\'s how it starts.'],
    warm: ['Nana would know. She\'d know just by looking at me.', 'Think about who gets hurt if I do this. Somebody always does.'],
    wry: ['Ah. The shortcut. Famous for working out.', 'This is the part of the movie where the cop makes a bad choice.'],
    book: ['Policy is clear. The question is whether I am.', 'If I wouldn\'t write it in the report, I don\'t do it.'],
    bold: ['Don\'t. You know you don\'t.', 'Not me. Not today. Not ever.'] },
  // after the call
  good: { plain: ['That went right. Remember how it felt.', 'Okay. That one I\'d sign my name to.'],
    warm: ['They\'ll sleep tonight.', 'Did right by them. That\'s enough.'],
    wry: ['Look at me. Competent. Tell nobody.', 'Nobody yelled at me. Banner day.'],
    book: ['Clean scene, clean report. That\'s the standard.', 'Every step in order. Again tomorrow.'],
    bold: ['Next one. Bring it.', 'That\'s how it\'s done. Do it again.'] },
  rough: { plain: ['That one\'s going to bug me tonight.', 'Missed something. Figure out what before the next one.'],
    warm: ['I hope they\'re okay. I could\'ve done better by them.', 'Next time, slower. They deserved slower.'],
    wry: ['Well. That\'s going in the highlight reel. The other one.', 'Note to self: don\'t do that again.'],
    book: ['Review it. Where did the procedure break?', 'Write it down while it still stings.'],
    bold: ['Shake it off. Fix it next call.', 'Not good enough. Next one will be.'] },
  // a wrong answer
  miss: { plain: ['I knew that. I knew that.', 'Wrong. Write it on your hand if you have to.'],
    warm: ['Glad that was a question and not a real person.', 'Okay. Learn it now, so nobody pays for it later.'],
    wry: ['Great time to forget everything I\'ve ever read.', 'Somewhere, my academy instructor just felt a chill.'],
    book: ['Page forty. Read it again tonight.', 'That one goes on the flashcards.'],
    bold: ['Missed it. Won\'t miss it twice.', 'Fine. Next one.'] }
};
export function installCadet(H) {
  const S = H.S; S.cadet = S.cadet || { arc: 0, lastLine: 0 }; S.cadet.tr = S.cadet.tr || { warm: 0, wry: 0, book: 0, bold: 0 };
  // your choices forge the voice: the strongest trait (once there are enough choices to tell)
  function chose(o) { const ts = traitsOf(o); if (!ts.length) return; const T = S.cadet.tr; ts.forEach((k) => { T[k] = (T[k] || 0) + 1; }); S.cadet.picks = (S.cadet.picks || 0) + 1;
    const v = voice(); if (v !== 'plain' && v !== S.cadet.shown) { S.cadet.shown = v; H.toast('🪞 Your cadet is becoming ' + TRAITS[v] + (second() ? ' and ' + TRAITS[second()] : '') + '. Your choices are shaping who they are.'); } }
  const ranked = () => Object.keys(S.cadet.tr).sort((a, b) => S.cadet.tr[b] - S.cadet.tr[a]);
  function voice() { const T = S.cadet.tr, tot = T.warm + T.wry + T.book + T.bold; if (tot < 8) return 'plain'; return ranked()[0]; }
  function second() { const r = ranked(), T = S.cadet.tr; return T[r[1]] >= Math.max(3, T[r[0]] * .6) ? r[1] : null; }
  const lineOf = (l) => (typeof l === 'string' ? l : l[voice()] || l.plain);
  const seed = () => (S.calls || 0) * 7 + (S.cadet.n = ((S.cadet.n || 0) + 1));
  const stage = () => STAGE(S.calls || 0);
  // a short line over the cadet's head; never more than one every forty seconds, so it stays a voice and not a chatterbox
  function say(kind) {
    const B = LINES[kind], v = voice(), L = B && (B[v] || B.plain); if (!L) return null; const now = Date.now(); if (now - (S.cadet.lastLine || 0) < 40000) return null;
    S.cadet.lastLine = now; const t = pick(L, seed()); H.bubble(t); return t;
  }
  const accept = () => say('accept');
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
  let lastThink = '';
  function think(kind, chance) { if (chance != null && Math.random() > chance) return null; { const md = S.cadet && S.cadet.mood; if (md && md.at === (H.shiftNo ? H.shiftNo() : 0) && MOODT[md.k] && Math.random() < .35) { const L0 = MOODT[md.k].filter((t) => t !== lastThink); if (L0.length) { const t = L0[Math.floor(Math.random() * L0.length)]; lastThink = t; return ['@think', t]; } } } /* the mood you named colours what you think (rec 26) */ const P = THINK[kind]; if (!P) return null; const v = voice(), L = (P[v] || P.plain).filter((t) => t !== lastThink); if (!L.length) return null; const t = L[Math.floor(Math.random() * L.length)]; lastThink = t; return ['@think', t]; }
  return { chose, voice, traits, accept, afterLine, after, close, tick, play: (n, d) => play(ARC[n - 1], d), stage, epilogue, think };
}

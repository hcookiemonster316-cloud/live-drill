// People mechanics from the 500-item list, part four (mech-g, 2026-12-25). Loaded after your first call of a session
// (or when a thank-you chip is tapped), never at boot; mechb.js holds the small hooks (roll call's screen, the squad
// room's mailbox, the de-escalation helper) and this file holds the words.
//
// Item 120, commendations and complaints. A call you handled well can send a resident's letter to HQ; one you handled
// badly can send a complaint. Your sergeant reads it at the next roll call, on the briefing room screen. A commendation
// pays standing (conduct.js), RP and a pin on the squad room board; a complaint never costs you anything, it comes with
// what would have helped, written from the procedural justice pillar you've been weakest on (S.pj). Loop: take a call
// -> the city remembers -> your career grows. Reads the call's result and S.pj; feeds roll call, standing and the
// squad room.
//
// Item 125, letters at the HQ mailbox. People you helped write to you, about the specific thing you did (the case
// number, the help line, the interpreter, kneeling to a child's height). They arrive on the next shift in the squad
// room's mailbox, are kept there to read again, and count on the graduation reel. Reads the call (c.wrap, c.kneel,
// c.interpBy, c.readRight) and its caller; feeds the squad room, the People track and the reel.
//
// Item 134, thank the helper. When someone on scene helped you talk a person down, a "Thank them" chip comes after the
// scene. Thanked, they tell you their name, and on a later tense call they may turn up and help again (deesc.js reads
// S.helpers through MB.helper). Reads deesc.js's third person; feeds the next de-escalation and the People track.
// Cheap: everything is built when a call ends or a chip is tapped; nothing per frame.
const pc = () => (typeof window !== 'undefined' && window.__pc) || {};
const opt = (k) => typeof location !== 'undefined' && new RegExp('[?&]' + k + '\\b').test(location.search);
const now0 = () => { const p = pc(); return p.MEM ? p.MEM.shiftNo : 0; };
const pick = (a, k) => a[Math.abs(k | 0) % a.length];
// a scene on the stage in front of the place it happens (backdrop.js paints the nearest building): the first lot of one
// of these kinds in the district you're in (a number in the list names the only district it may be), or no stage at all rather than the wrong building behind the people
export function stageAt(kinds, kicker) { const d = kinds.find((k) => typeof k === 'number'), W = pc().W, l = W && (d == null || W.did === d) && (W.lots || []).find((x) => x.door && kinds.indexOf(x.kind) >= 0); return l ? { focus: [l.door[0] + .5, l.door[1] + .5], kicker } : { noStage: true, kicker }; }
export function dlgAt(L, kinds, kicker, done) { const p = pc(); if (p.dialogue) p.dialogue(L, done || (() => {}), stageAt(kinds, kicker)); else p.dlg(L, done); }
const hash = (s) => { let h = 0; for (const ch of String(s || '')) h = (h * 31 + ch.charCodeAt(0)) | 0; return Math.abs(h); };

// ------------------------------------------------------------------ items 120 and 125: the call, in their words
// what you did that they noticed, most specific first: [the thing, said to you, said about you to HQ]
function deed(c) {
  if (c.interpBy === 'line') return ['You called someone who spoke my language. I could finally say all of it.', 'got an interpreter on the phone so I could tell it right'];
  if (c.kneel) return ['You got down to my son\'s height to talk to him. He still does it to his stuffed bear.', 'got down on one knee to talk to my son'];
  if (c.wrap === 'resources') return ['That number you left me. I called it. They had a bed that night.', 'left me a number that actually helped'];
  if (c.wrap === 'case') return ['You gave me a case number and said someone would call. Someone called.', 'took the report properly and gave me a case number'];
  if (c.readRight) return ['You could tell I was scared before I said a word.', 'saw I was scared and slowed down'];
  return ['You let me tell the whole thing before you said anything.', 'let me finish before deciding anything'];
}
const LETTER = [
  (d, w, cs) => cs + ', you came out to ' + w + '. ' + d,
  (d, w, cs) => 'Officer ' + cs + '. It\'s me, from ' + w + '. ' + d + ' I told my sister.',
  (d, w) => 'I\'m not good at letters. ' + w + ', the other day. ' + d + ' That\'s all. Thank you.',
  (d, w) => 'This is about ' + w + ', in case you get a lot of these. ' + d];
const CMD = [
  (d, w, cs) => 'To the sergeant. The officer at ' + w + ', ' + cs + ', ' + d + '. Put that in their file.',
  (d, w) => 'I\'ve called the police twice in my life. The one at ' + w + ' ' + d + '. Please tell them.'];
// a complaint is written from the pillar you've been weakest on: [what they wrote, what would have helped]
const CPL = {
  voice: ['The officer at {w} didn\'t let me finish one sentence.', 'Let them tell it start to finish before you decide anything.'],
  neutral: ['Nobody at {w} told me why. Not once.', 'Say what you\'re doing and why, out loud, before you do it.'],
  respect: ['The officer at {w} talked to me like I was nothing.', 'A name, a thanks, a softer ask. Three seconds each.'],
  motive: ['I don\'t think anyone at {w} cared what happened to me.', 'Tell them what happens next for them, then make it happen.']};
function weakest(S) { const P = S.pj; if (!P || !P.n) return ['voice', 'neutral', 'respect', 'motive'][now0() % 4]; return ['voice', 'neutral', 'respect', 'motive'].sort((a, b) => (P[a] || 0) - (P[b] || 0))[0]; }

export function onCall(H, c, res) { const S = H.S, now = now0(); if (!c || c.ops || !res || !res.n || res.n < 2) return; const M = (S.mail = S.mail || { q: [], box: [], cmd: 0, cpl: 0 }); M.q = M.q || []; M.box = M.box || [];
  interpNote(H, c, M, now);
  if (M.sh === now) return; /* one letter a shift at most, so the mailbox stays a treat */
  const r = res.right / res.n, who = c.vcn || null, w = c.where || 'the call', cs = S.cs || 'Cadet', force = opt('mail'), k = hash(w + now);
  if (r >= .8) { const d = deed(c);
    if (!M.q.some((x) => x.k === 'c') && (force ? opt('mailc') : Math.random() < .25)) { M.q.push({ k: 'c', sh: now, who, w, scr: ['Letter to HQ', '"' + pick(CMD, k)(d[1], w, cs) + '"' + (who ? ' ' + who : ''), 'Somebody took the time to write. That goes in your file.'] }); M.sh = now; H.saveS(); return; }
    if (force || Math.random() < .3) { M.box.push({ who: who || 'Someone you helped', icon: c.vci || '✉', w, t: pick(LETTER, k)(d[0], w, cs), sh: now, n: 1 }); while (M.box.length > 24) M.box.shift(); M.sh = now; H.saveS(); }
    return; }
  if (r < .5 && !M.q.some((x) => x.k === 'x') && (force ? opt('mailx') : Math.random() < .35)) { const pl = weakest(S), C = CPL[pl]; M.q.push({ k: 'x', sh: now, who, w, pl, scr: ['Complaint', '"' + C[0].replace('{w}', w) + '"', 'A complaint. What would have helped: ' + C[1].charAt(0).toLowerCase() + C[1].slice(1)] }); M.sh = now; H.saveS(); } }

// read out at roll call (the screen showed it): a commendation pays, a complaint leaves the fix in your notebook
export function readOut(H, x) { const S = H.S, p = pc(), M = S.mail; if (!M || !x) return;
  if (x.k === 'c') { M.cmd = (M.cmd || 0) + 1; (M.pins = M.pins || []).push([x.who || 'A resident', x.w, now0()]); while (M.pins.length > 6) M.pins.shift(); try { p.COND.bump(1); } catch (e) {} H.stat('commended'); H.saveS();
    H.PACE.beat(() => { H.award(12, 'a commendation from a resident'); if (H.PREM) H.PREM.buzz('ok'); if (p.toast) p.toast('🏅 A resident\'s commendation: +1 standing. It\'s pinned on the squad room board.'); }, { after: 2.5, pay: true, any: true }); }
  else { M.cpl = (M.cpl || 0) + 1; H.stat('complained'); H.saveS(); const C = CPL[x.pl] || CPL.voice;
    H.PACE.beat(() => { if (p.toast) p.toast('📓 From the complaint about ' + x.w + ': ' + C[1]); }, { after: 2.5, any: true }); } }

// ------------------------------------------------------------------ item 134: thank the helper
// [what you say, what they say back (with the name they give), their name]
const THX = {
  citation: [['"Ma\'am, thank you. You made that a lot easier for him."', 'He listens to me. Mostly. I\'m Lorena, by the way. Lorena Pratt.', 'Lorena'], '💁'],
  smoke: [['"Thank you for staying on the phone. She came out because of you."', '(on speaker) She\'s stubborn. I\'m Marcus, her grandson. Call me if she does it again.', 'Marcus'], '📱']};
const GENERIC = [['"Thank you. You helped more than you know."', 'I just didn\'t want anybody hurt. I\'m Dee. I live right there.', 'Dee'], '🧑'];
export function thank(H, pid, who) { const S = H.S, p = pc(), T = THX[pid] || GENERIC, now = now0(), sid = p.sayAs ? p.sayAs('helper_' + pid, { name: T[0][2], icon: T[1], role: 'Helped you on a call' }) : 'narr';
  const Hs = (S.helpers = S.helpers || {}); Hs[pid] = { name: T[0][2], icon: T[1], who, sh: now, d: p.W ? p.W.did : 0, back: 0 }; H.stat('thankedHelper'); H.saveS();
  if (p.dlg) p.dlg([['@you', T[0][0].replace(/"/g, '')], [sid, T[0][1], { expr: 'laugh' }]], () => { H.PACE.beat(() => { H.award(6, 'thanked a helper'); if (p.toast) p.toast('🤝 ' + T[0][2] + ' will remember you. People who are thanked help again.'); }, { after: .9, pay: true, any: true }); }); }
export function helped(H, id, ok) { const S = H.S, p = pc(), h = (S.helpers || {})[id]; if (!h) return; h.back = (h.back || 0) + 1; h.sh = now0(); H.saveS(); if (!ok) return; H.stat('helperBack');
  H.PACE.beat(() => { H.award(10, 'a helper came back'); if (p.toast) p.toast('🤝 ' + h.name + ' came back when it counted.'); }, { after: 1.2, pay: true, any: true }); }
// the squad room shows the mailbox: the first read of each letter pays a little, and the room keeps them to read again
export function mailRead(H) { const S = H.S, p = pc(), M = S.mail, now = now0(); if (!M) return; let n = 0; for (const x of M.box || []) if (x.n && x.sh < now) { x.n = 0; n++; } if (!n) return; H.stat('lettersRead', n); H.saveS();
  H.PACE.beat(() => { H.award(Math.min(15, 5 * n), n > 1 ? 'thank-you letters' : 'a thank-you letter'); if (H.PREM) H.PREM.buzz('ok'); }, { after: .6, pay: true, any: true }); }

// ------------------------------------------------------------------ item 127: the language line's operator
// Amira Saleh, operator 4471, puts the interpreter through every time you use the line (mechb.js MB.interp). After the
// first, third, fifth and seventh call she leaves a note in your mailbox: what she has learned about talking through an
// interpreter and across cultures. Reads the call's interpreter choice (variety.js c.interpBy); feeds the mailbox and
// the People track (the debrief's Interpreter row already gives full marks for the line).
const AMIRA = [
  'Officer, Amira from the language line. A tip: speak to the caller, not to us. Say "you", look at them, and let the interpreter be the voice in between.',
  'Amira again. Some of your callers won\'t meet your eyes. In a lot of places that\'s respect, not guilt. Don\'t read it as lying.',
  'From Amira. Short sentences, one question at a time. Every word has to cross over, and long ones lose things on the way.',
  'Amira, 4471. Families sometimes push a child forward to translate. Thank them, and keep the child out of it. You always have. People notice.'];
function interpNote(H, c, M, now) { const S = H.S, I = S.interp, p = pc(); if (!I || !I.due || c.interpBy !== 'line') return; I.due = 0; const k = [1, 3, 5, 7].indexOf(I.n); H.saveS(); if (k < 0) return;
  M.box.push({ who: 'Amira Saleh, the language line', icon: '📞', w: 'the language line', t: AMIRA[k], sh: now, n: 1, amira: 1 }); H.stat('interpNote'); H.saveS();
  H.PACE.beat(() => { if (p.toast) p.toast('📬 Amira from the language line left you a note at HQ.'); }, { after: 1.5, any: true }); }

// ------------------------------------------------------------------ item 133: read to a class
// On a school day (S.cal, the same days as termtime.js), every five shifts once Eastside is open, the evening menu may
// offer a morning at Eastside Elementary before your shift: Ms. Okonkwo's second grade and a picture book. Three short
// beats, one choice each (how you sit, the question a kid asks, the hand that won't go down); the kind answer is the
// one that keeps them talking. It pays Eastside's trust (two blocks), RP, and a kid's drawing of you that arrives in
// your HQ mailbox. Blocks that trust you more wave when you pass (record.js). Loop: the people you know ->
// the city remembers. Reads S.cal and Eastside's block trust; feeds block trust and the mailbox.
const READ = [
  ['Twenty-two second graders on a rug. Ms. Okonkwo hands you the book: "Mo\'s Lost Mitten."', ['Sit on the rug with them', 'A girl in front scoots closer. "You\'re on the floor like us."'], ['Read from the teacher\'s chair', 'They listen. Mostly they look at your belt.']],
  ['Halfway through, a boy asks: "Do you put bad people in jail?"', ['"Sometimes. Mostly I help people find things. Like mittens."', 'He thinks about it. "Did you ever find a mitten?" Twice, actually.'], ['"Only if they break the law. Let\'s keep reading."', 'He nods. He doesn\'t ask anything else.']],
  ['At the end, one hand stays up the whole time. "My uncle got arrested. Is he bad?"', ['"Grown-ups make mistakes. It doesn\'t mean he stops being your uncle."', 'She thinks about it, then nods, and goes back to her spot.'], ['"That\'s something to ask your family."', 'She puts her hand down. Ms. Okonkwo gives you a small look.']]];
const sday = (S) => ((((S.cal && S.cal.day) || 1) - 1) % 7 + 7) % 7 < 5;
export function readDue(S, now) { const R = S.readK || {}; return (S.unlocked || []).indexOf(1) >= 0 && ((S.stat || {}).shifts || 0) >= 6 && (R.sh == null || now - R.sh >= 5) && (R.n || 0) < 4 && (sday(S) || opt('read')); }
export function readOpt(S) { return { k: 'read', icon: '📖', t: 'Read to a class at Eastside Elementary', sub: (S.readK && S.readK.n ? 'Ms. Okonkwo asked you back.' : 'A second-grade class, before your shift.') }; }
export function readPlay(H, o, now, next) { const S = H.S, p = pc(), R = (S.readK = S.readK || { n: 0 }); R.sh = now; R.n++; H.saveS(); let good = 0;
  const L = [['narr', 'Eastside Elementary, room 4. The radiator ticks. Somebody has drawn a police car on the whiteboard with six wheels.']];
  for (const b of READ) L.push(['narr', b[0]], ['choice', [{ t: b[1][0], fx: () => { good++; }, reply: [['narr', b[1][1]]] }, { t: b[2][0], fx: () => {}, reply: [['narr', b[2][1]]] }].sort(() => Math.random() - .5), 'Room 4']);
  dlgAt(L, ['school', 1], 'EASTSIDE ELEMENTARY · ROOM 4', () => { const B = ((S.btrust = S.btrust || {})[1] = S.btrust[1] || {}), ks = Object.keys(B).sort(() => Math.random() - .5).slice(0, good >= 2 ? 2 : 1); ks.forEach((k) => { B[k] = Math.min(10, B[k] + 1); });
    S.readKids = now; const M = (S.mail = S.mail || { q: [], box: [], cmd: 0, cpl: 0 }); M.box = M.box || [];
    if (good >= 2) M.box.push({ who: 'Room 4, Eastside Elementary', icon: '🖍', w: 'Eastside Elementary', t: 'A drawing in crayon: you, very tall, holding a mitten. Underneath, in careful letters: "THANK YOU OFISER FOR READING." Six wheels on the car.', sh: now, n: 1 });
    H.stat('readClass'); H.saveS();
    H.PACE.beat(() => { H.award(good >= 2 ? 15 : 6, 'read to a class'); if (p.toast) p.toast(good >= 2 ? '🖍 Room 4 is making you something. Eastside parents heard about the morning.' : '📖 A morning at Eastside Elementary.'); }, { after: .9, pay: true, any: true }); next(); }); }

// ------------------------------------------------------------------ item 132: a friend vouches for you
// On a canvass (investigate.js), one door may say it doesn't talk to police. If a regular who trusts you (3+ hearts)
// works this district, you can ask them to vouch: they knock for you, the door opens and the witness tells what they
// saw (a note in the investigation), the regular gets a heart for being asked, and the person behind the door starts
// at a little trust (S.vouch keeps who and where, for later scenes to read). Reads
// heart trust and the district's regulars; feeds the investigation's notes, their hearts and the People track.
export function vouched(H, v, door) { const S = H.S, p = pc(), f = (S.npc || {})[v.id] || 0, V = (S.vouch = S.vouch || {}); V[door] = { by: v.id, sh: now0(), t: 1 }; if (p.trustSet && f < 6) p.trustSet(v.id, f + 1); H.stat('vouched'); H.saveS();
  H.PACE.beat(() => { H.award(8, v.first + ' vouched for you'); if (H.PREM) H.PREM.buzz('ok'); if (p.toast) p.toast('🤝 ' + v.first + ' vouched for you, and a closed door opened.'); }, { after: .9, pay: true, any: true }); }

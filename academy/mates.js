// Partners (mechanics 500, mech-u, 2026-12-27). Lazy: loaded by city32.js. Your partner in the car (variety.js
// S.vpart: Walsh or Park) and their trust (partners.js S.pmem) already shape the shift; these make the bond felt on calls.
//
// Item 252, a partner saves you once. At 70 trust or more, once a shift, when you pick a call's plausible mistake
// (approach.js) or a temptation (conduct.js), your partner stops you before it lands: a hand on your arm and a word in
// their voice ("Camera, cadet."), and the choice comes back without that option. A save on a mistake builds the bond
// (+2 trust); a temptation save doesn't cover you twice (an open conduct matter means they let you own it). It goes on
// the call's debrief, and later in the car they bring it up. Reads partners.js trust and conduct.js; feeds the
// debrief and car talk.
//
// Item 256, a partner's debrief quote. Every call's debrief has one line from your partner about how it went, in
// their voice: frank when it went wrong, even when it was mixed, and praise only when the call was clean and they
// haven't praised you in the last two, so it means something. Reads the call's choices and partners.js; feeds the debrief.
//
// Item 268, a partner fist bump. After a clean call of three or more right choices, once the street is free (a pacing
// payoff beat), a short staged two-shot: your partner holds out a fist and you meet it (moment.js, satisfaction 54),
// a knock, a buzz, +1 trust flying to their pips, and their word. The save (252) is staged too (satisfaction 53).
//
// Loop: take a call -> choose how to handle it -> your career grows (a partner who trusts you). Cheap: event handlers
// only (the weave's choice and call events, one wrapped afterCall); nothing per frame.
import { MB } from './mechb.js';

const pc = () => (typeof window !== 'undefined' && window.__pc) || {};
const shNow = () => (pc().MEM ? pc().MEM.shiftNo : 0);
const pick = (a) => a[Math.floor(Math.random() * a.length)];
let H = null;
const X = () => (H.S.mates = H.S.mates || { save: -1, praise: 0, bumps: 0 });
export const partner = () => { try { const p = pc().VAR && pc().VAR.partner && pc().VAR.partner(); return p && p.k ? p : null; } catch (e) { return null; } };
const NAMES = { walsh: 'Walsh', park: 'Park', castillo: 'Castillo' };
const nameOf = (p) => NAMES[p.k] || ((p.p && p.p.name) || 'Your partner').replace(/^(Ofc\.|Sgt\.)\s+/, '').split(' ').pop();
const PM = (k) => { const S = H.S; S.pmem = S.pmem || {}; return (S.pmem[k] = S.pmem[k] || { t: 60, log: [] }); };
const trustOf = (k) => { try { const T = pc().PART; if (T && T.trust) return T.trust(k); } catch (e) {} return PM(k).t; };
const addTrust = (k, n) => { const m = PM(k); m.t = Math.max(0, Math.min(100, (m.t == null ? 60 : m.t) + n)); };
const radio = (w, t) => { try { pc().radio(w, t); } catch (e) {} };
const beat = (fn, o) => { try { H.PACE.beat(() => { try { fn(); } catch (e) {} }, o || {}); } catch (e) {} };

// ------------------------------------------------------------------ 252: the save
const HAND = { walsh: ['Walsh\'s hand lands on your arm. Not hard. Just there.', 'Walsh clears his throat, loud, and catches your eye.'], park: ['Park grabs your sleeve, quick, then lets go like it was an accident.', 'Park steps half in front of you.'], castillo: ['Castillo says your name once. Quietly.', 'Castillo puts two fingers on your forearm.'] };
const STOP = { walsh: { miss: ['Hang on. Think about that one a second.', 'Easy. Not that. You know better.', 'Whoa. Back up a step. Try that again.'], tempt: ['Camera, cadet.', 'Your camera\'s on. So am I.'] },
  park: { miss: ['Wait, wait. Are you sure? That feels wrong.', 'Hold on. I don\'t think that\'s it.', 'Um. Can we not do that one?'], tempt: ['Camera. Your camera is on.', 'Hey. Camera, cadet. Please.'] },
  castillo: { miss: ['Stop. Think it through first.', 'Not that. Take a breath and choose again.'], tempt: ['Camera, cadet.', 'Your camera is recording. Choose again.'] } };
const LATER = { walsh: ['About earlier. You\'d have done the same for me. That\'s the whole job.', 'That thing on the last call. Forget it. Somebody caught me once too.'], park: ['Can I say something? Earlier, I wasn\'t trying to boss you. I just had a feeling.', 'You let me stop you earlier. Thanks. Most people get mad.'], castillo: ['Earlier. I stopped you once. I won\'t always be there to do it.', 'You listened when I stopped you. That counts for something with me.'] };
function cond() { try { const C = pc().COND; return (C && C.state) || {}; } catch (e) { return {}; } }
export function save(o, list, q, kind, c0) { const p = partner(); if (!H || !p || !o || !Array.isArray(list)) return false; const Z = X(), sh = shNow(); if (Z.save === sh) return false; if (trustOf(p.k) < 70) return false; if (MB.mates3 && MB.mates3.quiet(p.k)) return false; /* a partner who went quiet lets you make your own mistakes (263) */
  const rest = list.filter((x) => x && x !== o && x.t !== o.t); /* the shown option may be a copy of the one in the list */ if (rest.length < 1) return false; if (kind === 'tempt' && ((cond().pending || []).length || (cond().debuffs || []).length)) return false; /* already on notice: they let you own it */
  Z.save = sh; const k = HAND[p.k] ? p.k : 'walsh', c = c0 || cur() || null, nm = nameOf(p);
  const st = MO && pc().SC && pc().SC.stageOn, staged = !!(st && st.pt === p.id && !st.car && !(H.S.cfg && H.S.cfg.stage === 'off')); /* 53: on the call's stage the hand is seen, not told (moment.js) */
  o.say = []; o.reply = (staged ? [['fx', () => { MO.grab(); return null; }], ['beat', { ms: 650, hush: false }]] : [['narr', pick(HAND[k])]]).concat([[p.id, pick(STOP[k][kind === 'tempt' ? 'tempt' : 'miss'])]], staged ? [['fx', () => { MO.release(); return null; }]] : [], [['choice', rest, q || 'What do you do?']]); delete o.bad; o.good = null; o.trust = 0; o.npc = 0; o.saved = 1;
  addTrust(p.k, kind === 'tempt' ? 1 : 2); H.stat('ptSave'); if (!staged) { try { H.PREM.buzz('tap'); } catch (e) {} H.beep(440, .06, 'triangle', .03); setTimeout(() => H.beep(660, .08, 'triangle', .03), 90); } /* staged: the buzz and the sound land with the hand */
  if (c) { c.ptSaved = { k: p.k, kind }; (c.mbRows = c.mbRows || []).push(['🤝', nm + ' caught one', 0, 0, kind === 'tempt' ? nm + ' stopped you before the camera caught something you\'d regret.' : nm + ' stopped you before a mistake landed. Once a shift, from a partner who trusts you.']); }
  Z.later = { k: p.k, sh }; H.saveS(); return true; }
function laterTalk() { const Z = X(), L = Z.later, p = partner(); if (!L || !p || p.k !== L.k || L.done) return; L.done = 1; H.saveS(); beat(() => radio(nameOf(p), pick(LATER[HAND[p.k] ? p.k : 'walsh'])), { after: 40, key: 'mtLater' }); }

// ------------------------------------------------------------------ 256: the debrief quote
const QUOTE = {
  walsh: { clean: ['That\'s the job. Don\'t let it go to your head.', 'Clean. I\'d put my name on that report.', 'I didn\'t have to say a word. Rare.'],
    even: ['Most of that was right. The rest you\'ll fix.', 'Not bad. One part I\'d do different. Ask me later.', 'You got there. Took the long road, but you got there.'],
    rough: ['That one got away from you. Happens. Not twice.', 'We\'ll talk about that one in the car.', 'You rushed it. The call wasn\'t going anywhere.'],
    saved: ['Good thing I was standing there. Rest of it was fine.', 'One grab on my part. The rest was yours.'],
    plain: ['Routine. Good. Routine is what we want.', 'Nothing to say. That\'s a compliment.'] },
  park: { clean: ['Okay, that was really good. Like, textbook.', 'I wrote that one down. For me.', 'Can I do that next time? Exactly that?'],
    even: ['Mostly good? I think? The middle part was weird.', 'That worked. I\'d maybe do one thing different.', 'Not perfect. Better than I\'d have done, honestly.'],
    rough: ['That felt bad. Did that feel bad to you?', 'I don\'t think that went how you wanted.', 'Um. Can we go over that one later?'],
    saved: ['Sorry I grabbed you. The rest was good, though.', 'I\'m glad I said something. The rest was all you.'],
    plain: ['Quiet one. I\'ll take it.', 'That was easy. Was that easy? It felt easy.'] },
  castillo: { clean: ['That was right. All of it.', 'Clean. That goes in your evaluation.'], even: ['Most of it was right. Read the rest tonight.', 'Adequate. You know which part.'],
    rough: ['That was not your best. We\'ll go over it.', 'Slow down next time. The call can wait for you to think.'], saved: ['One catch from me. The rest was yours.', 'I stepped in once. Otherwise, sound work.'], plain: ['Routine. Good.', 'Nothing to correct.'] } };
const TALLY = new WeakMap();
let LASTC = null; /* the call whose scene is open (set by INC.arrive; curCall can be empty on a scene opened from the card) */
export const cur = () => pc().curCall || LASTC;
function onChoice(o) { const c = cur(); if (!c || !o) return; const t = TALLY.get(c) || { g: 0, b: 0 }; if (o.saved) { TALLY.set(c, t); return; } if (o.bad || o.good === 0 || o.trust < 0 || o.npc < 0) t.b++; else if (o.good || o.trust > 0 || o.npc > 0) t.g++; TALLY.set(c, t); }
export function quoteFor(c) { const p = partner(); if (!p || !c) return null; const k = QUOTE[p.k] ? p.k : 'walsh', Q = QUOTE[k], t = TALLY.get(c) || { g: 0, b: 0 }, Z = X();
  if (MB.mates3 && MB.mates3.quiet(p.k)) return { k, tier: 'quiet', line: MB.mates3.quietLine(p.k), name: nameOf(p) }; /* 263 */
  let tier = t.b > t.g ? 'rough' : t.b ? 'even' : t.g >= 2 ? 'clean' : 'plain'; if (c.ptSaved && tier !== 'rough') tier = 'saved';
  if (tier === 'clean') { if ((Z.praise || 0) > 0) tier = 'plain'; else Z.praise = 3; } /* praise is rare: none in the two calls after */ if (Z.praise > 0 && tier !== 'clean') Z.praise--; H.saveS();
  return { k, tier, line: pick(Q[tier]), name: nameOf(p) }; }
function addQuote(c) { if (!c || c._mtq) return; c._mtq = 1; const q = quoteFor(c); if (!q) return; (c.mbRows = c.mbRows || []).push(['💬', q.name + ' says', 0, 0, '"' + q.line + '"']); H.stat('ptQuote'); }

// ------------------------------------------------------------------ 268: the fist bump
const BUMP = { walsh: ['Walsh holds out a fist without looking over', 'Walsh offers a fist, eyes on the road'], park: ['Park holds out a fist, grinning', 'Park offers a fist bump, a little too eager'], castillo: ['Castillo gives you a single nod and holds out a fist'] };
const BACK = { walsh: ['"Don\'t make it weird."', '"Yeah. That one was good."'], park: ['"Yes. Okay. Yes."', '"That\'s going in the notebook."'], castillo: ['"Good work."'] };
function onCall(c, res) { const p = partner(); if (!p || !c) return; const t = TALLY.get(c) || { g: 0, b: 0 }; laterTalk(); if (t.b || t.g < 3 || (res && res.n && res.right < res.n)) return;
  const k = BUMP[p.k] ? p.k : 'walsh'; const at = c.where || c.kind || ''; beat(() => bump(p, k, at), { pay: true, key: 'mtBump' }); } /* 54: a pacing payoff beat, never on a call or over a card */
// the bump, staged (moment.js): a two-shot of you and your partner at the call's place, fists, a knock, their word;
// the trust flies to the partner's pips. Without the stage (Stage off), the same beat as one line.
function bump(p0, k, at) { const p = partner(); if (!p || p.k !== p0.k) return; let paid = false; const pay = (st) => { if (paid) return; paid = true; const Z = X(); Z.bumps = (Z.bumps || 0) + 1; addTrust(p.k, 1); H.stat('ptBump'); H.saveS();
    try { const cv = st && st.el && st.el.querySelector('.bfCv'), r = cv && cv.getBoundingClientRect(); if (r && pc().FEEL) pc().FEEL.fly(6, r.left + r.width / 2, r.top + r.height * .45, 'hPtn', 'trust'); } catch (e) {} try { if (pc().VAR.ptFace) pc().VAR.ptFace(true); } catch (e) {} };
  const line = pick(BACK[k]).replace(/^"|"$/g, ''), P = pc().P; if (!MO || !P || !pc().dialogue || (H.S.cfg && H.S.cfg.stage === 'off')) { pay(null); try { H.PREM.buzz('ok'); } catch (e) {} H.beep(220, .05, 'square', .03); setTimeout(() => H.beep(880, .07, 'triangle', .03), 60); radio(nameOf(p), line); return; }
  try { pc().holdCalls(8); } catch (e) {} const L = MO.bumpLines(p, line, pay, pick(BUMP[k]) + '. You meet it.'); const SC = pc().SC, h = pc().hourNow ? pc().hourNow() : 12, FX = pc().FX || {}; /* the set is the place of the call you just cleared, the two of you alone in it (or the car) */
  const set = { kind: P.inCar ? 'car' : (SC && SC.kindOf ? SC.kindOf(at) : 'plaza'), at: at || 'street', who: p.id, pt: null, quick: true, day: h >= 6 && h < 18.75, wet: !!(FX.rain || FX.storm) };
  pc().dialogue(L, () => {}, { focus: [P.x, P.y], set }); }

let MO = null;
export function install(h) { H = h; self.__pcSave = save; import('./moment.js').then((m) => { MO = m.install(h); }).catch(() => {});
  const w = pc().WV && pc().WV(); if (w && w.on) { w.on('choice', (o) => { try { onChoice(o); } catch (e) {} }); w.on('call', (c, res) => { try { onCall(c, res); } catch (e) {} LASTC = null; }); }
  { const I = pc().INC; if (I && I.arrive && !I._mt) { const a0 = I.arrive; I.arrive = function (c) { LASTC = c || null; return a0.apply(this, arguments); }; I._mt = 1; } }
  { const EP = pc().EP; if (EP && EP.afterCall && !EP._mt) { const a0 = EP.afterCall; EP.afterCall = function (c, done) { try { addQuote(c); } catch (e) {} return a0.call(this, c, done); }; EP._mt = 1; } }
  import('./mates2.js').then((m) => m.install(h)).catch(() => {}); /* Partners 254, 264, 266 (mech-v) */
  import('./castsoft.js').then((m) => m.install(h)).catch(() => {}); /* satisfaction 257: the sergeant's soft side, outside HQ (Journey22) */
  import('./favors.js').then((m) => m.install(h)).catch(() => {}); /* satisfaction 258: small favors for the regulars, no quiz (Journey23) */
  import('./meetvia.js').then((m) => m.install(h)).catch(() => {}); /* satisfaction 259: a regular introduces you to someone new (Journey24) */
  import('./ptback.js').then((m) => m.install(h)).catch(() => {}); /* satisfaction 254: a partner names an old choice weeks later, on the same kind of call (Journey22) */
  Object.assign(MB, { mates: { X, cur, save, quoteFor, addQuote, onChoice, onCall, partner, TALLY, bump, get MO() { return MO; } } });
  return MB.mates; }

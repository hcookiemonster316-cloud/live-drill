// Partners remember your choices out loud, weeks later, in context (satisfaction 254, Journey22, 2026-12-28). Lazy:
// loaded by mates.js. partners.js already brings up last shift's choice once, at the start of the next one. This is the
// longer memory: every call your partner rode with you and had an opinion about (partners.js remember: read someone
// right, came in hard on a calm person, left before it was done, handled it) goes in their own book with the place and
// the kind of call. Five or more shifts later, when you pull up to the same place, or to the same kind of call, they
// say it, in the scene, as it opens: what you did there and what it means for this one. You answer, and they answer
// what you said (talkstate picks the reply that fits). It pays: if they remember you getting it wrong and this time you
// get it right, +2 trust flies to their pips with their word on it ("That's the difference."); getting a good one
// right again is +1. Each memory is said once; one a shift.
// Loop: take a call -> choose how -> the partner remembers -> the same kind of call later -> trust (their pips) and
// their case (partners.js reads trust). Reads partners.js remember (wrapped), the weave's call events, VAR.partner;
// feeds the call scene (interact.js inject chain self.__pcInjs), partner trust and the stat How to Play counts
// (ptBack, ptBackFixed).
// Save key: S.ptb = { k: { walsh: [{ sh, g, w, where, kind, back }] }, sh, u: { line key: shift heard } }.
// Cheap: one array lookup when a call's scene opens; nothing per frame.
import { MB } from './mechb.js';
const pc = () => globalThis.__pc || {};
const shNow = () => (pc().MEM ? pc().MEM.shiftNo : 0);
const AGO = 5; // shifts before a memory comes back: "weeks later"
// the kind of call, in a word the partner would use
const KINDS = [[/shoplift|theft|stole|steal|kiosk|purse snatch/i, 'theft'], [/domestic|family|dispute|argu/i, 'domestic'], [/noise|party|music/i, 'noise call'], [/welfare|check on|wander|confused|crisis/i, 'welfare check'],
  [/break|burglar|prowler|alarm/i, 'break-in'], [/fight|assault|disorder|drunk/i, 'fight'], [/crash|collision|traffic|speed|reckless|stop sign|red light/i, 'traffic call'], [/vandal|graffiti|smash/i, 'vandalism'], [/dog|animal/i, 'animal call']];
export const kindOf = (t) => { const k = KINDS.find(([re]) => re.test(t || '')); return k ? k[1] : null; };
// what they say: [good|bad][place|kind], {w} what you did, {k} the kind of call
export const SAY = {
  walsh: { gp: ['We\'ve been here before. A few weeks back you {w}. Do it like that again.', 'I know this door. You {w}, last time. Same way, I\'d say.', 'Last time we parked here, you {w}. I told my wife about that one.', 'This block remembers you. You {w}. Don\'t go changing it on me.', 'Same address. You {w} that day. I\'d like to see it twice.'],
    gk: ['Another {k}. The last one, you {w}. I still think about that one.', 'A {k}. You {w} on the last one. Start there.', '{K}. Last one of these, you {w}. That\'s your map for this one.', 'You know {k}s now. The last one, you {w}. Easy does it.'],
    bp: ['Here again. Last time you {w}. I didn\'t say much then. Saying it now: slower.', 'This place. Last time you {w}. We both remember how that went.', 'I parked here once and watched you {w}. Let\'s have a different afternoon.', 'Same door. You {w}, last time. Take a breath before you knock.'],
    bk: ['{K} again. Last time you {w}. Different call. Same lesson.', 'A {k}. The last one, you {w}. I let it go then. Not twice.', 'Another {k}. Last time you {w}. Slow it down and it goes better.', '{K}. You {w} on the last one. Twenty-four years says try it the other way.'] },
  park: { gp: ['Oh, I remember this place. You {w}. It\'s in the notebook. Page four.', 'We were here. You {w}. I underlined it.', 'This address. You {w}, and I wrote "do that again" in the margin.', 'Hey, here. You {w} last time. I still use it as an example. To myself.', 'I know this one. You {w}. Same thing? Same thing.'],
    gk: ['Okay, a {k}. The last one, you {w}. So, you know. That.', 'A {k}. Last one, you {w}. I have a page on it.', 'Another {k}. You {w} on the last one. Honestly it was textbook.', '{K}. Last time you {w}. I\'m just saying, it worked.'],
    bp: ['This is where you {w}. Sorry. I just, I remember it.', 'So, here. Last time you {w}. I wrote it down and then felt bad about writing it down.', 'Same place. You {w} that time. I think about what I should have said.', 'This address. Last time you {w}. We can do it differently. Right?'],
    bk: ['Another {k}. Last time you {w}, and I wasn\'t sure about it. Maybe easier this time?', 'A {k}. You {w} on the last one. I keep wondering if I should have said something.', '{K}. The last one, you {w}. I made a note. It just says "slower."', 'Okay. A {k}. Last time you {w}. New page, new call.'] },
  castillo: { gp: ['We\'ve stood here before. You {w}. I expect the same.', 'This address. You {w}. Do it again.', 'Here. Last time you {w}. That\'s the standard now.', 'I remember this door. You {w}. Don\'t make it a one-time thing.', 'Same place. You {w}. I wrote it in your file.'],
    gk: ['A {k}. Last time you {w}. Again.', 'A {k}. You {w} on the last one. Same.', '{K}. Last one, you {w}. That\'s how it\'s done.', 'Another {k}. You {w}. I\'m watching for twice.'],
    bp: ['Last time here, you {w}. I haven\'t forgotten. Show me.', 'This address. You {w}. Fix it today.', 'Here. Last time you {w}. That\'s in your file too.', 'Same door. You {w}. Different ending.'],
    bk: ['A {k}. Last time you {w}. Not twice.', 'A {k}. You {w} on the last one. Prove it was once.', '{K}. Last time you {w}. Think first.', 'Another {k}. You {w}. Today you don\'t.'] } };
// your answer, then theirs: each pair answers the kind of thing they just said
const BACK = {
  g: [{ k: 'same', t: 'I remember. Same way, then.', r: { walsh: ['Same way.', 'That\'s the one.', 'Mm-hm. Same way.'], park: ['Same way. Okay. Good.', 'Okay. Good. Yeah.', 'Same way. I\'ll watch.'], castillo: ['Good.', 'Then do it.', 'Fine.'] } },
    { k: 'luck', t: 'Some of that one was luck.', r: { walsh: ['Luck is what you call it when you did the work.', 'Luck doesn\'t talk people down. You did.', 'Funny how the lucky ones keep doing the work.'], park: ['It wasn\'t. I was there. I wrote it down.', 'No. I have notes. It wasn\'t luck.', 'It really wasn\'t. Trust the notebook.'], castillo: ['It wasn\'t luck. Don\'t start believing that.', 'Luck doesn\'t repeat. Show me it wasn\'t.', 'It wasn\'t. Don\'t sell it short.'] } }],
  b: [{ k: 'know', t: 'I know. I\'ve thought about it.', r: { walsh: ['Good. Then show me.', 'Thinking\'s half. The door\'s the other half.', 'Good. That\'s all I wanted to hear.'], park: ['Okay. Me too, honestly.', 'Yeah. Okay. Me too.', 'Okay. Then we\'re both ready.'], castillo: ['Thinking is a start. Show me the rest.', 'Then it\'s done thinking. Do it.', 'Good. Now show me.'] } },
    { k: 'mine', t: 'That one was on me. Not this time.', r: { walsh: ['I\'ll hold you to it.', 'Good answer. Let\'s go see.', 'That\'s what owning it sounds like.'], park: ['Okay. I believe you. Mostly.', 'Okay. I\'m with you.', 'Okay. Not this time. Got it.'], castillo: ['Then we\'ll see.', 'Noted. Prove it.', 'Good. Go.'] } }] };
const DONE = { fixed: { walsh: ['That\'s the difference from last time. That right there.', 'See that? That\'s you learning. Took one bad day.', 'Night and day from last time. I\'ll tell the sergeant.'], park: ['Okay, that was so much better than last time. I\'m writing that down too.', 'That was the fix. New page. A good one.', 'So much better. I\'m crossing out the old note.'], castillo: ['Better than last time. Noted.', 'That\'s the fix. In your file.', 'Corrected. Keep it that way.'] },
  again: { walsh: ['Same as last time. Good habits stick.', 'Twice the same way. That\'s a habit now.', 'You did it again. That\'s what I like to see.'], park: ['Twice now. That\'s a pattern. A good one.', 'Again. That\'s two pages saying the same thing.', 'You did it twice. I\'m starting a list.'], castillo: ['Twice. That\'s who you are, then.', 'Again. Good.', 'Twice. That\'s the standard.'] } };
// spaced out: of the lines that fit, the one heard longest ago (never heard first), so a cell never repeats until all of
// it has been said; kept in S.ptb.u { 'walsh|gp|2': shift }
export const spaced = (u, key, L, sh) => { let bi = 0, bt = Infinity; L.forEach((_, i) => { const t = u[key + '|' + i], v = t == null ? -1 : t; if (v < bt) { bt = v; bi = i; } }); u[key + '|' + bi] = sh; return L[bi]; };
const pickSp = (key, L, sh) => spaced((Z().u = Z().u || {}), key, L, sh);
let H = null;
const Z = () => { const S = H.S; return (S.ptb = S.ptb || { k: {}, sh: -1 }); };
const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
// the book: one entry a call, the place and the kind kept with what you did
function note(k, c, e) { if (!c || !c.title || !e) return; const B = (Z().k[k] = Z().k[k] || []); B.push({ sh: e.sh, g: !!e.g, w: String(e.w || '').replace(/ at [^,]+$/, ''), where: c.where || '', kind: kindOf(c.title), back: 0 }); while (B.length > 30) B.shift(); H.saveS && H.saveS(); }
// the memory this call brings back: the same place first, then the same kind of call
export function recall(B, c, sh) { if (!B || !c) return null; const kind = kindOf(c.title), old = B.filter((e) => !e.back && sh - e.sh >= AGO && e.w);
  return old.filter((e) => e.where && e.where === c.where).pop() ? { e: old.filter((e) => e.where && e.where === c.where).pop(), how: 'p' } : (kind && old.filter((e) => e.kind === kind).pop() ? { e: old.filter((e) => e.kind === kind).pop(), how: 'k' } : null); }
export function lineFor(k, m, kind, sh) { const V = SAY[k] || SAY.walsh, c = (m.e.g ? 'g' : 'b') + m.how, L = V[c]; return (H && sh != null ? pickSp(k + '|' + c, L, sh) : L[(m.e.sh + m.e.w.length) % L.length]).replace('{w}', m.e.w).replace('{K}', cap(kind || 'call')).replace('{k}', kind || 'call'); }
// into the call's scene as it opens, before the first choice
let ARR = null, ARRT = 0; /* the call you just arrived at (incident.js arrive): its scene is the next dialogue */
function inj(lines) { try { const cc = pc().curCall, c = cc && cc.accepted ? cc : (ARR && performance.now() - ARRT < 90000 ? ARR : null), V = pc().VAR, p = V && V.partner && V.partner(); if (!c || c._ptb || !p || !SAY[p.k] || !Array.isArray(lines)) return lines; const at = lines.findIndex((l) => l && (l[0] === 'choice' || l[0] === 'q' || l[0] === 'statement')); if (at < 1) return lines;
    const z = Z(), sh = shNow(); if (z.sh === sh) return lines; const m = recall(z.k[p.k], c, sh); if (!m) return lines; c._ptb = 1; m.e.back = sh; z.sh = sh; c.ptb = { k: p.k, g: m.e.g, id: p.id }; H.saveS && H.saveS();
    const kind = kindOf(c.title), said = lineFor(p.k, m, kind, sh), opts = BACK[m.e.g ? 'g' : 'b'].map((o) => ({ t: '"' + o.t + '"', keepT: 1, fx: () => {}, reply: [[p.id, pickSp('r|' + p.k + '|' + o.k, o.r[p.k] || o.r.walsh, sh)]] }));
    H.stat && H.stat('ptBack'); return lines.slice(0, at).concat([[p.id, said, { ks: { topic: 'memory', learn: 'ptBack' } }], ['choice', opts, 'Answer ' + (p.k === 'castillo' ? 'the sergeant' : p.k.charAt(0).toUpperCase() + p.k.slice(1)), { noIdle: 1 }]], lines.slice(at)); } catch (e) { return lines; } }
// the call ends: right this time pays, flown to their pips, with their word on the debrief
function done(c, res) { const b = c && c.ptb; if (!b || c._ptbPaid) return; c._ptbPaid = 1; const T = MB.mates && MB.mates.TALLY && MB.mates.TALLY.get(c), ok = (res && res.n ? res.right === res.n : !!(res && res.good)) && !(T && T.b); if (!ok) return; /* clean: every answer right and no wrong choice (mates.js's tally), or it isn't the difference */ const fixed = !b.g, d = fixed ? 2 : 1;
  const m = H.S.pmem && H.S.pmem[b.k]; if (m) m.t = Math.min(100, m.t + d); H.stat && H.stat(fixed ? 'ptBackFixed' : 'ptBackAgain'); H.saveS && H.saveS();
  (c.mbRows = c.mbRows || []).push(['💬', (b.k === 'castillo' ? 'Sgt. Castillo' : cap(b.k)) + ' says', 0, 0, '"' + pickSp('d|' + b.k + '|' + (fixed ? 'f' : 'a'), DONE[fixed ? 'fixed' : 'again'][b.k], shNow()) + '"']);
  setTimeout(() => { try { const F = pc().FEEL; if (F) F.fly(d * 6, innerWidth / 2, innerHeight * .45, 'hPtn', 'trust'); } catch (e) {} try { if (pc().VAR.ptFace) pc().VAR.ptFace(true); } catch (e) {} }, 900); }
export function install(h) { H = h; const P = pc().PART; if (P && P.remember && !P._ptb) { const r0 = P.remember; P.remember = function (c, r, ext) { const d = r0.apply(this, arguments); try { const p = pc().VAR.partner(), m = p && H.S.pmem && H.S.pmem[p.k], e = m && m.log[m.log.length - 1]; if (d && c && c.title && e && !(ext && (ext.tone || ext.party || ext.court || ext.pur))) note(p.k, c, e); } catch (x) {} return d; }; P._ptb = 1; }
  { const I = pc().INC; if (I && I.arrive && !I._ptb) { const a0 = I.arrive; I.arrive = function (c) { ARR = c || null; ARRT = performance.now(); return a0.apply(this, arguments); }; I._ptb = 1; } }
  (self.__pcInjs = self.__pcInjs || []).push(inj);
  const w = pc().WV && pc().WV(); if (w && w.on) w.on('call', (c, res) => { try { done(c, res); } catch (e) {} if (c === ARR) ARR = null; });
  globalThis.__pcPtBack = { inj, recall, lineFor, kindOf, done, book: () => Z().k }; return globalThis.__pcPtBack; }

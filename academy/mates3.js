// Partners, part three (mechanics 500, mech-v, 2026-12-27). Lazy: loaded by mates2.js.
//
// Item 265, your partner reads the person. On a call where the person has something going on (game.js c.rules.intent:
// calm, nervous, angry or lying) and your partner doesn't already trust you enough to say it unasked (85), a quiet
// button sits beside the call's first choice: "Ask Walsh for a read". It costs your pause (the "Say nothing" button
// goes), and your partner gives one read in their own voice. Take it and the next choice goes right: +1 trust (once a
// shift) and a debrief row. Reads the call's person and partners.js; feeds the next choice and partner trust.
//
// Item 263, a quarrel and a repair. Ask for their read, go the other way, and have the call go wrong: your partner goes
// quiet (-2 trust). A quiet partner gives no read, no save (mates.js) and short debrief lines. The way back is a talk
// over coffee at the district's diner: walk up to its door and a chip offers it ($3). Own it or explain yourself
// honestly and they come back (+3 trust, a line); brushing it off keeps them quiet. Four shifts on, it fades by
// itself with no bonus. Reads partners.js and the diner (world lots); feeds trust, the save and the debrief quote.
//
// Item 269, coffee for your partner. Between midnight and five, once a shift, the diner's door offers a coffee for your
// partner ($3): a short scene in their voice and +2 trust. Reads the shift clock and partners.js; feeds trust.
//
// Loop: partners first -> take a call -> choose how to handle it -> your career grows. Cheap: one MutationObserver on
// the dialogue box (a check batched to the next frame), the weave's events and a 3 s walk-up check; nothing per frame.
import { MB } from './mechb.js';

const pc = () => (typeof window !== 'undefined' && window.__pc) || {};
const shNow = () => (pc().MEM ? pc().MEM.shiftNo : 0);
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[m]);
let H = null;
const cur = () => (MB.mates && MB.mates.cur ? MB.mates.cur() : pc().curCall);
const NAME = { walsh: 'Walsh', park: 'Park', castillo: 'Castillo' };
const X = () => (H.S.mates3 = H.S.mates3 || { quiet: null, readPaid: -1, coffee: -1, chip: '' });
const PM = (k) => { const S = H.S; S.pmem = S.pmem || {}; return (S.pmem[k] = S.pmem[k] || { t: 60, log: [] }); };
const trustOf = (k) => { try { const T = pc().PART; if (T && T.trust) return T.trust(k); } catch (e) {} return PM(k).t; };
const addTrust = (k, n) => { const m = PM(k); m.t = Math.max(0, Math.min(100, (m.t == null ? 60 : m.t) + n)); };
const partner = () => { try { const p = pc().VAR && pc().VAR.partner && pc().VAR.partner(); return p && p.k && NAME[p.k] ? p : null; } catch (e) { return null; } };
const fly = (n) => { try { const F = pc().FEEL; if (F && F.fly) F.fly(n * 6, innerWidth / 2, innerHeight / 2, 'hPtn', 'trust'); } catch (e) {} try { pc().ptnHud(true); } catch (e) {} };
const beat = (fn, o) => { try { H.PACE.beat(() => { try { fn(); } catch (e) {} }, o || {}); } catch (e) { setTimeout(fn, 1500); } };
export function quiet(k) { const q = H && X().quiet; if (!q || (k && q.k !== k)) return null; if (shNow() - q.sh >= 4) { fade(); return null; } return q; }

// ------------------------------------------------------------------ 265: the read
const READ = { walsh: { calm: 'This one just wants it handled. Be quick, be polite, get them on their way.', nervous: 'Scared, not dangerous. Slow down and talk them through it.', angry: 'Let him burn it off. Talk low, don\'t match him.', lying: 'Story\'s too clean. Watch before you ask anything.' },
  park: { calm: 'I think they just want this done? Like, fast?', nervous: 'They\'re shaking. Maybe we go slow with this one.', angry: 'Okay he\'s really mad. Maybe we just let him talk first?', lying: 'Something\'s off. They keep looking at the car. Let\'s watch a sec.' },
  castillo: { calm: 'Simple one. Handle it and move on.', nervous: 'Nervous. Talk.', angry: 'Angry. Lower your voice, not your guard.', lying: 'Lying. Watch first.' } }; /* the same reads game.js PREAD gives unasked at 85 trust */
const LEAN = { walsh: '(Walsh leans in, low)', park: '(Park whispers, not very quietly)', castillo: '(Castillo, without looking at you)' };
function canAsk(c, p) { return !!(c && p && c.rules && c.rules.intent && READ[p.k][c.rules.intent] && !c.ptRead && !c.ops && !c.deesc && c._pt3ask == null && !quiet(p.k)); }
let RQ = 0;
function scan() { RQ = 0; const d = document.getElementById('dlg'); if (!d || d.hidden) return; const c = cur(), p = partner(); if (!canAsk(c, p)) return;
  const op = d.querySelector('.dlgOpts:not(.q)'); if (!op || d.querySelector('.pt3Ask') || op.querySelector('[disabled]')) return;
  const b = document.createElement('button'); b.type = 'button'; b.className = 'pt3Ask'; b.textContent = '🤔  Ask ' + NAME[p.k] + ' for a read'; (d.querySelector('.dlgQuiet') || op).after(b);
  b.onclick = (e) => { e.stopPropagation(); ask(c, p, b); }; }
export function ask(c, p, b) { if (!canAsk(c, p)) return false; c._pt3ask = shNow(); c._pt3k = p.k; const line = READ[p.k][c.rules.intent];
  const q = document.querySelector('#dlg .dlgQuiet'); if (q) q.remove(); /* the pause is spent on the read */
  if (b) { const r = document.createElement('p'); r.className = 'pt3Read'; r.innerHTML = '<small>' + esc(LEAN[p.k]) + '</small> <b>' + esc(NAME[p.k]) + ':</b> "' + esc(line) + '"'; b.replaceWith(r); }
  try { const T = pc().TSTATE; if (T && T.amb) T.amb('partner', line); } catch (e) {}
  H.stat('ptAsk'); try { H.PREM.buzz('tap'); } catch (e) {} H.beep(392, .05, 'sine', .03); H.saveS(); return line; }
function onChoice(o) { const c = cur(); if (!c || c._pt3ask == null || c._pt3j || !o || o.saved) return; c._pt3j = 1; const p = partner(); if (!p || p.k !== c._pt3k) return; const nm = NAME[p.k];
  const bad = o.bad || o.good === 0 || o.trust < 0 || o.npc < 0, good = !bad && (o.good || o.trust > 0 || o.npc > 0);
  if (good) { const Z = X(), sh = shNow(), paid = Z.readPaid !== sh; if (paid) { Z.readPaid = sh; addTrust(p.k, 1); beat(() => fly(1), { pay: true, after: 1, key: 'pt3read' }); } (c.mbRows = c.mbRows || []).push(['🤔', 'You took ' + nm + '\'s read', 0, 0, nm + ' read the person and you used it.' + (paid ? ' +1 trust.' : '')]); H.stat('ptRead'); H.saveS(); }
  else if (bad) c._pt3ign = 1; }

// ------------------------------------------------------------------ 263: quiet, and the way back
const QUIET = { walsh: ['Mm.', 'Fine.', 'Your call. Like last time.'], park: ['Okay.', 'Sure. Whatever you think.', '...Yeah.'], castillo: ['Noted.', 'Write it up.'] };
export function quietLine(k) { return pick(QUIET[k] || QUIET.walsh); }
function afterCall(c) { if (!c || !c._pt3ign || c._pt3q) return; c._pt3q = 1; const p = partner(); if (!p || p.k !== c._pt3k) return; const t = (MB.mates && MB.mates.TALLY && MB.mates.TALLY.get(c)) || { g: 0, b: 1 };
  if (t.b === 0 || t.g > t.b + 1) return; /* it went fine anyway: nothing to fall out over */ const nm = NAME[p.k]; X().quiet = { k: p.k, sh: shNow() }; addTrust(p.k, -2); H.stat('ptQuarrel'); H.saveS();
  (c.mbRows = c.mbRows || []).push(['😐', nm + ' went quiet', 0, 0, 'You asked for ' + nm + '\'s read and went the other way, and it went wrong. -2 trust. A coffee and a talk at the diner would help.']); }
function fade() { const Z = X(), q = Z.quiet; if (!q) return; Z.quiet = null; H.saveS(); const p = partner(); if (p && p.k === q.k) beat(() => { try { pc().toast('🤝 ' + NAME[q.k] + ' is talking to you again. Nobody bought the coffee.'); } catch (e) {} }, { after: 8, key: 'pt3fade' }); }
const TALK = {
  walsh: { open: [['narr', 'Walsh takes the booth by the window and wraps both hands around the mug.'], ['walsh', 'So. That call.']],
    own: 'You were right about that person. I should have listened.', why: 'I read it differently. Here\'s what I saw, and why I went the other way.', dodge: 'It worked out mostly. Let\'s not make it a thing.',
    ownR: ['walsh', 'Okay. That\'s all I needed. You\'re buying next time too.'], whyR: ['walsh', 'Huh. I still think you\'re wrong. But you thought it through, and you told me why. I\'ll take that.'], dodgeR: ['walsh', 'Sure. Not a thing. (He drinks his coffee and looks out the window.)'] },
  park: { open: [['narr', 'Park sits down across from you and lines the sugar packets up in a row.'], ['park', 'Can we talk about the call? I\'ve been thinking about it. A lot.']],
    own: 'You read that person right, Park. I should have listened to you.', why: 'I saw it a different way. Let me walk you through what I was thinking.', dodge: 'It\'s fine, Park. Calls go sideways sometimes.',
    ownR: ['park', 'Really? Okay. Wow. Okay. I\'m going to remember you said that.'], whyR: ['park', 'Oh. Okay, I didn\'t see that part. I still had a feeling, though.'], dodgeR: ['park', 'Right. Sure. Sideways. (He stops lining up the sugar.)'] },
  castillo: { open: [['narr', 'Castillo orders black coffee and doesn\'t touch it.'], ['castillo', 'You wanted to talk. Talk.']],
    own: 'You called it, Sergeant. I went the other way and I was wrong.', why: 'I read the person differently. Here is what I saw and why I chose it.', dodge: 'It came out all right in the end, Sergeant.',
    ownR: ['castillo', 'Good. Owning it is most of it.'], whyR: ['castillo', 'Wrong read, honest reasoning. I can work with that.'], dodgeR: ['castillo', 'It didn\'t. Finish your coffee.'] } };
function pay(n) { const S = H.S; if ((S.cash || 0) < n) { try { pc().toast('Not enough cash for coffee ($' + n + ').'); } catch (e) {} return false; } S.cash -= n; try { pc().hud(); } catch (e) {} return true; }
const ts = (k, mood, lot) => ({ kind: 'street', place: (lot && lot.name) || 'the diner', mood, cast: { [k]: { name: NAME[k], want: mood === 'tense' ? 'to hear you own the call' : 'ten quiet minutes', fear: mood === 'tense' ? 'that you don\'t listen' : 'another call before the coffee\'s gone', hides: mood === 'tense' ? 'that it stung' : 'how tired they are' } } });
export function repairTalk(k, lot) { const T = TALK[k], p = pc(); if (!T || !p.dialogue || !pay(3)) return false; H.stat('ptCoffee');
  const ok = (r) => () => { const Z = X(); Z.quiet = null; addTrust(k, 3); H.stat('ptRepair'); H.saveS(); try { H.PREM.buzz('ok'); } catch (e) {} H.beep(523, .06, 'triangle', .03); setTimeout(() => H.beep(659, .07, 'triangle', .03), 90); setTimeout(() => H.beep(784, .1, 'triangle', .03), 180); beat(() => fly(3), { pay: true, after: 1, key: 'pt3fix' }); void r; };
  const no = () => { addTrust(k, -1); H.saveS(); };
  p.dialogue(T.open.concat([['choice', [{ t: '"' + T.own + '"', fx: ok('own'), reply: [T.ownR] }, { t: '"' + T.why + '"', fx: ok('why'), reply: [T.whyR] }, { t: '"' + T.dodge + '"', fx: no, reply: [T.dodgeR] }], NAME[k] + ' is waiting.']]), () => {}, { kicker: 'THE DINER · COFFEE WITH ' + NAME[k].toUpperCase(), ts: ts(k, 'tense', lot) });
  return true; }

// ------------------------------------------------------------------ 269: coffee on a long night
const COFFEE = { walsh: [['walsh', 'Black. No, the small one. I\'ll be up till Tuesday otherwise.'], ['walsh', 'You didn\'t have to. ...Thanks, kid.']], park: [['park', 'Oh, you got me one? With the vanilla? You remembered the vanilla.'], ['park', 'Okay, I\'m awake now. Very awake. Thank you.']], castillo: [['castillo', 'Thank you. Four a.m. is the worst hour of this job.'], ['castillo', 'Don\'t tell the others I said that.']] };
const late = () => { try { const h = pc().hourNow(); return h >= 0 && h < 5; } catch (e) { return false; } };
export function coffeeTalk(k, lot) { const p = pc(); if (!COFFEE[k] || !p.dialogue || !pay(3)) return false; const Z = X(); Z.coffee = shNow(); addTrust(k, 2); H.stat('ptCoffee'); H.saveS();
  try { H.PREM.buzz('ok'); } catch (e) {} H.beep(587, .06, 'triangle', .03); setTimeout(() => H.beep(880, .08, 'triangle', .03), 90);
  p.dialogue([['narr', 'Two coffees to go from the counter. The cook nods at the uniform.']].concat(COFFEE[k]), () => beat(() => fly(2), { pay: true, after: 1, key: 'pt3cof' }), { kicker: 'THE DINER · A LONG NIGHT', ts: ts(k, 'warm', lot) });
  return true; }

// the diner's door: one chip on walking up, whichever fits (the talk first)
function diner() { const p = pc(), W = p.W; return W && W.lots && W.lots.find((l) => l.kind === 'diner' && l.door); }
export function walkUp() { const p = pc(), P = p.P, pt = partner(); if (!pt || !P || p.inside || p.curCall || !p.free || document.querySelector('.ackChip:not(.sent)')) return null; /* another chip is up: wait, so this shift's offer isn't spent in a queue */ const l = diner(); if (!l || Math.hypot(l.door[0] + .5 - P.x, l.door[1] + .5 - P.y) > 3) return null;
  const Z = X(), sh = shNow(), q = quiet(pt.k); let kind = q ? 'talk' : (late() && Z.coffee !== sh ? 'coffee' : null); if (!kind) return null; const key = kind + sh + ':' + l.name; if (Z.chip === key) return null; Z.chip = key; H.saveS();
  H.ackChip(kind === 'talk' ? '☕ Talk it out with ' + NAME[pt.k] + ' over coffee ($3)' : '☕ Buy ' + NAME[pt.k] + ' a coffee ($3)', () => { if (kind === 'talk') repairTalk(pt.k, l); else coffeeTalk(pt.k, l); }); return kind; } /* an answer to walking up to the diner, one chip at a time (ackChip) */

let CSS = false;
function css() { if (CSS) return; CSS = true; const s = document.createElement('style'); s.textContent = '.pt3Ask{display:block;margin:6px 0 0;padding:6px 10px;min-height:40px;border-radius:10px;border:1px dashed #f5b80077;background:transparent;color:#f5d36b;font:inherit;font-size:.85em;cursor:pointer;text-align:left}.pt3Read{margin:6px 0 0;padding:6px 10px;border-left:3px solid #f5b800;background:rgba(245,184,0,.08);border-radius:6px;font-size:.88em;line-height:1.35}.pt3Read small{color:#a5b0c7}'; document.head.appendChild(s); }
let TK = 0;
export function install(h) { H = h; css();
  const w = pc().WV && pc().WV(); if (w && w.on) { w.on('choice', (o) => { try { onChoice(o); } catch (e) {} }); w.on('shift', () => { try { quiet(); } catch (e) {} }); }
  { const d = document.getElementById('dlg'); if (d && typeof MutationObserver !== 'undefined') new MutationObserver(() => { if (!RQ) RQ = requestAnimationFrame(() => { try { scan(); } catch (e) { RQ = 0; } }); }).observe(d, { childList: true, subtree: true }); }
  { const EP = pc().EP; if (EP && EP.afterCall && !EP._mt3) { const a0 = EP.afterCall; EP.afterCall = function (c, done) { try { afterCall(c); } catch (e) {} return a0.call(this, c, done); }; EP._mt3 = 1; } }
  if (!TK) TK = setInterval(() => { try { walkUp(); } catch (e) {} }, 3000);
  import('./mates4.js').then((m) => m.install(h)).catch(() => {}); /* Partners 258, 259, 271 (mech-v) */
  Object.assign(MB, { mates3: { X, quiet, quietLine, ask, canAsk, onChoice, afterCall, repairTalk, coffeeTalk, walkUp, scan, READ } });
  return MB.mates3; }

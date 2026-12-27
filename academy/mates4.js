// Partners, part four (mechanics 500, mech-v, 2026-12-27). Lazy: loaded by mates3.js.
//
// Item 258, a partner who suits your style. Each partner works best beside one kind of officer (builds.js): Walsh with
// the Talker or the Driver (twenty-four years of talking people down and every shortcut in the city), Park with the
// Observer (he writes everything down), Castillo with By the Book. A matched pair gets +5 RP on every call with no
// wrong choice, a debrief row, and the partner card says who suits you. Reads builds.js and partners; feeds the
// debrief, RP and the partner you pick at roll call (254).
//
// Item 259, a partner who learns from you. The way you handle calls with a partner (game.js c.way: talk it through,
// look it over first, by the book) adds up for them. Six calls one way, leading the others, and they pick it up: one
// moment on the radio in their voice, the card shows "Picked up from you", and from then on calls you handle that way
// count as a matched pair too, so any style can grow into any partner. Reads the ways and partners; feeds the radio
// and the pair bonus.
//
// Item 271, a partner's day-off note. On a shift you ride alone, the partner who trusts you most (55+, three rides
// together) has left a note on the dash: the first time you get in the car it's read out, with a tip about something
// in the district nobody has found yet (a search spot, pinged on your map). Find it that shift: 10 RP, and next ride
// they ask about it (+1 trust). Reads partners and the district's search spots; feeds exploration, RP and trust.
//
// Loop: partners first -> take a call -> choose how to handle it -> your career grows. Cheap: the afterCall wrapper,
// a 2 s check for the car and the found spot (only on a shift with a note), nothing per frame.
import { MB } from './mechb.js';
import { ITEMS } from './items.js';
import { STYLES } from './builds.js';

const pc = () => (typeof window !== 'undefined' && window.__pc) || {};
const shNow = () => (pc().MEM ? pc().MEM.shiftNo : 0);
const pick = (a) => a[Math.floor(Math.random() * a.length)];
let H = null;
const NAME = { walsh: 'Walsh', park: 'Park', castillo: 'Castillo' };
const X = () => (H.S.mates4 = H.S.mates4 || { hab: {}, learned: {}, note: null, ask: null });
const PM = (k) => { const S = H.S; S.pmem = S.pmem || {}; return (S.pmem[k] = S.pmem[k] || { t: 60, log: [] }); };
const trustOf = (k) => { try { const T = pc().PART; if (T && T.trust) return T.trust(k); } catch (e) {} return PM(k).t; };
const addTrust = (k, n) => { const m = PM(k); m.t = Math.max(0, Math.min(100, (m.t == null ? 60 : m.t) + n)); };
const partner = () => { try { const p = pc().VAR && pc().VAR.partner && pc().VAR.partner(); return p && p.k && NAME[p.k] ? p : null; } catch (e) { return null; } };
const beat = (fn, o) => { try { H.PACE.beat(() => { try { fn(); } catch (e) {} }, o || {}); } catch (e) { setTimeout(fn, 1500); } };
const radio = (w, t) => { try { pc().radio(w, t); } catch (e) {} };
const toast = (t) => { try { pc().toast(t); } catch (e) {} };

// ------------------------------------------------------------------ 258: who suits your style
export const SUIT = { walsh: ['talker', 'driver'], park: ['observer'], castillo: ['book'] };
const SNAME = { talker: 'the Talker', observer: 'the Observer', driver: 'the Driver', book: 'By the Book' };
const WAYN = { talk: 'talking it through', observe: 'looking it over first', enforce: 'going by the book' };
function myStyles() { const out = []; try { const B = pc().BLD; if (B && B.style) { const s = B.style(); if (s) out.push(s); const hy = B.hybrid && B.hybrid(); if (hy) hy.split('+').forEach((x) => out.indexOf(x) < 0 && out.push(x)); } } catch (e) {} return out; }
export function suits(k) { const m = myStyles(); return (SUIT[k] || []).filter((s) => m.indexOf(s) >= 0)[0] || null; }
export function suitLine(k) { const s = suits(k), L = X().learned[k]; return 'Suits ' + (SUIT[k] || []).map((x) => SNAME[x]).join(' or ') + (s ? ' (that\'s you)' : '') + (L ? ' · picked up ' + WAYN[L] + ' from you' : ''); }

// ------------------------------------------------------------------ 259: habits they pick up
const LEARN = { walsh: { talk: 'Talked a guy down today before backup even parked. Don\'t look at me like that. I learned it somewhere.', observe: 'Caught a plate today because I looked first. Twenty-four years and you\'ve got me looking first.', enforce: 'Read a man his options word for word today. Felt like you were in the car.' },
  park: { talk: 'I talked somebody down today! On my own! I did the low voice thing you do!', observe: 'I looked the whole scene over before I said anything. Like you. Castillo noticed.', enforce: 'I went straight down the policy today, step by step, like you do. It worked. It actually worked.' },
  castillo: { talk: 'I let a man talk himself out today instead of cutting him off. That\'s yours. Don\'t let it go to your head.', observe: 'I took a second look at a scene today before I spoke. Your habit. A good one.', enforce: 'I ran a stop strictly by the book today and it went quiet. That\'s how you do it. Noted.' } };
function habit(c, p) { const w = c && c.way; if (!w || !WAYN[w]) return; const Z = X(), h = (Z.hab[p.k] = Z.hab[p.k] || {}); h[w] = (h[w] || 0) + 1; if (Z.learned[p.k]) return;
  const top = Object.keys(h).sort((a, b) => h[b] - h[a]); if (h[top[0]] >= 6 && (!top[1] || h[top[0]] > h[top[1]] + 1)) { Z.learned[p.k] = top[0]; H.stat('ptLearn'); const k = p.k, line = LEARN[k][top[0]];
    beat(() => { radio(NAME[k], line); try { H.PREM.buzz('ok'); } catch (e) {} H.beep(523, .06, 'triangle', .03); setTimeout(() => H.beep(698, .08, 'triangle', .03), 100); toast('🌱 ' + NAME[k] + ' picked up ' + WAYN[top[0]] + ' from you. Calls you handle that way count as a good pair.'); }, { after: 20, key: 'pt4learn' }); } }

function afterCall(c) { if (!c || c._mt4) return; c._mt4 = 1; const p = partner(); if (!p) return; try { habit(c, p); } catch (e) {} askAbout(p);
  const M = MB.mates, t = M && M.TALLY && M.TALLY.get(c); if (!t || t.b || !t.g) return; const s = suits(p.k), L = X().learned[p.k] && c.way === X().learned[p.k]; if (!s && !L) return;
  H.award(5, 'In step with ' + NAME[p.k]); H.stat('ptSuit'); (c.mbRows = c.mbRows || []).push(['🧩', 'In step with ' + NAME[p.k], 5, 0, s ? NAME[p.k] + ' works best beside ' + SNAME[s] + '. +5 RP.' : NAME[p.k] + ' picked up ' + WAYN[c.way] + ' from you. +5 RP.']); }

// ------------------------------------------------------------------ 271: the note on the dash
const NOTE = { walsh: (s) => 'Day off. Don\'t scratch my car. Word on the street is there\'s something ' + s + '. Nobody\'s looked. You look. -W', park: (s) => 'Hi! I\'m off today (dentist). I heard there might be something ' + s + '? I wrote it down for you. Good luck!! -Theo', castillo: (s) => 'Off today. Something ' + s + ' hasn\'t been checked. Check it. -C' };
const ASK = { walsh: ['So? Did you find it? Good. Told you.', 'You found it. My street sources are better than the department\'s.'], park: ['Did you find it?! You found it! My note worked!', 'Okay, I heard you found the thing. I\'m very proud of my note.'], castillo: ['You followed the note. Good.', 'You found it. That\'s what the note was for.'] };
function author() { const S = H.S; let best = null; for (const k of Object.keys(NAME)) { const r = ((S.pcase || {})[k] || {}).rides || 0, t = trustOf(k); if (r >= 3 && t >= 55 && !((pc().PART || {}).benched && pc().PART.benched(k)) && (!best || t > best[1])) best = [k, t]; } return best && best[0]; }
function spot() { const p = pc(), W = p.W, S = H.S; if (!W || !W.secrets) return null; const left = W.secrets.filter((x) => x && x.id && !(S.found || {})[x.id] && !/^in:/.test(x.id)); return left.length ? left[Math.floor(Math.random() * left.length)] : null; }
function near(x) { const p = pc(), W = p.W; if (!W || !W.lots) return 'on this side of the district'; let b = null, d = 1e9; W.lots.forEach((l) => { if (!l.name || !l.door) return; const e = Math.hypot(l.door[0] - x.x, l.door[1] - x.y); if (e < d) { d = e; b = l; } }); return b ? 'near ' + b.name : 'on this side of the district'; }
export function onShift() { const Z = X(), S = H.S, sh = shNow(); if (Z.note && Z.note.sh !== sh && !Z.note.found) Z.note = null; if (S.vpart || (Z.note && Z.note.sh === sh)) return; const k = author(); if (!k) return; const s = spot(); if (!s) return;
  Z.note = { sh, k, id: s.id, x: s.x, y: s.y, where: near(s), read: 0, found: 0 }; H.saveS(); }
function tick() { const Z = X(), n = Z.note, p = pc(); if (!n || n.sh !== shNow()) return; const S = H.S;
  if (!n.read && p.P && p.P.inCar && !S.vpart && p.free) { n.read = 1; H.stat('ptNote'); H.saveS(); beat(() => { toast('📝 A note on the dash: "' + NOTE[n.k](n.where) + '"'); try { p.PINGS.push({ x: n.x, y: n.y, t: performance.now(), c: '#f5b800' }); } catch (e) {} H.beep(660, .05, 'sine', .03); }, { after: 2, key: 'pt4note' }); }
  if (n.read && !n.found && (S.found || {})[n.id]) { n.found = 1; Z.ask = { k: n.k }; H.saveS(); beat(() => { H.award(10, NAME[n.k] + '\'s tip'); toast('📝 ' + NAME[n.k] + '\'s tip was good.'); try { H.PREM.buzz('ok'); } catch (e) {} }, { pay: true, after: 1, key: 'pt4found' }); } }
function askAbout(p) { const Z = X(); if (!Z.ask || Z.ask.k !== p.k) return; const k = p.k; Z.ask = null; addTrust(k, 1); H.saveS(); beat(() => { radio(NAME[k], pick(ASK[k])); try { pc().ptnHud(true); } catch (e) {} }, { after: 10, key: 'pt4ask' }); }

// ------------------------------------------------------------------ 275: a gear tip
// Every third shift with a partner, a minute in, they point at something in your locker you aren't wearing that fits
// the officer you are (builds.js STYLES gear perks), or, before you have a style, the one they suit. Wear it that shift:
// +2 trust and a word. Reads items.js and builds.js; feeds the locker and trust.
const WHY = { talker: 'People talk to somebody who looks like they\'ll listen.', observer: 'You see more when your kit helps you look.', driver: 'Gets you there quicker. Getting there is half of it.', book: 'Look the part and the part gets easier.' };
const TIP = { walsh: (n, w) => 'That ' + n + ' in your locker. Wear it. ' + w, park: (n, w) => 'Um, you have the ' + n + ', right? You should wear it! ' + w, castillo: (n, w) => 'Wear the ' + n + ' next time you\'re at your locker. ' + w };
const NOD = { walsh: (n) => 'Walsh looks at the ' + n + ' and nods once. "Better."', park: (n) => 'Park sees the ' + n + ' and gives you two thumbs up.', castillo: (n) => 'Castillo notes the ' + n + '. "Good."' };
export function gearPick(k) { const S = H.S, have = S.items || {}, worn = Object.values(S.gear || {}), st = myStyles()[0] || (SUIT[k] || [])[0], keys = (STYLES[st] || {}).gear || []; if (!keys.length) return null;
  const c = ITEMS.filter((x) => x.slot && have[x.id] && worn.indexOf(x.id) < 0 && x.perk && keys.some((g) => x.perk[g] > 0) && !keys.some((g) => { const w = S.gear && S.gear[x.slot], wi = w && ITEMS.find((y) => y.id === w); return wi && wi.perk && (wi.perk[g] || 0) >= x.perk[g]; }));
  return c.length ? { it: c[Math.floor(Math.random() * c.length)], st } : null; }
function gearShift() { const Z = X(), p = partner(), sh = shNow(); if (!p || (Z.gt && sh - Z.gt < 3)) return; const g = gearPick(p.k); if (!g) return; Z.gt = sh; Z.tip = { sh, k: p.k, id: g.it.id, n: g.it.name }; H.saveS();
  beat(() => { const q = partner(); if (!q || q.k !== p.k) return; radio(NAME[p.k], TIP[p.k](g.it.name, WHY[g.st] || '')); H.stat('ptTip'); }, { after: 60, key: 'pt4tip' }); }
function gearTick() { const Z = X(), t = Z.tip; if (!t || t.sh !== shNow() || t.done) return; if (Object.values(H.S.gear || {}).indexOf(t.id) < 0) return; t.done = 1; addTrust(t.k, 2); H.stat('ptGear'); H.saveS();
  beat(() => { toast('✅ ' + NOD[t.k](t.n) + ' +2 trust.'); try { pc().ptnHud(true); } catch (e) {} try { H.PREM.buzz('ok'); } catch (e) {} H.beep(587, .05, 'triangle', .03); setTimeout(() => H.beep(880, .07, 'triangle', .03), 80); }, { pay: true, after: 1, key: 'pt4gear' }); }

let TK = 0;
export function install(h) { H = h;
  const w = pc().WV && pc().WV(); if (w && w.on) w.on('shift', () => { try { onShift(); } catch (e) {} try { gearShift(); } catch (e) {} });
  { const EP = pc().EP; if (EP && EP.afterCall && !EP._mt4) { const a0 = EP.afterCall; EP.afterCall = function (c, done) { try { afterCall(c); } catch (e) {} return a0.call(this, c, done); }; EP._mt4 = 1; } }
  try { onShift(); } catch (e) {}
  if (!TK) TK = setInterval(() => { try { tick(); } catch (e) {} try { gearTick(); } catch (e) {} }, 2000);
  import('./mates5.js').then((m) => m.install(h)).catch(() => {}); /* the week's goal, 261 (mech-v) */
  Object.assign(MB, { mates4: { X, gearPick, gearShift, gearTick, SUIT, suits, suitLine, habit, afterCall, onShift, tick, author } });
  return MB.mates4; }

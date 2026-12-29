// Every playstyle is catered to (owner's call, 2026-12-26), the career's side of it (mech-p, 2026-12-26). Lazy: loaded
// by career18.js. Hooks and the weave's events only (a shift, a call, a talk, the end of watch); one 2 s sample of how
// you're moving. Nothing per frame. Reads the style from the save (playstyle.js, builds.js, the partner you ride with,
// your evenings, how you get around) instead of a system per style.
//
// The style reader. The five-shift review (career15.js) and the monthly awards (career17.js) name the kind of officer
// you've become, in Castillo's words, and pay something that fits it: a talker's best regular warms up, an observer
// gets her note in the case file, a driver's first call next shift pays extra, by the book earns standing, a community
// builder lifts the block, an explorer gets a rare find sooner, a partner's cadet earns their trust, a lone unit and
// a walker, rider or mounted officer get their first calls next shift paid up. Hybrids get both.
//
// The partner you ride with changes what you're offered. Each partner has a kind of call (Walsh: the old addresses,
// disputes and the road; Park: thefts, the suspicious and the missing; Castillo: the hot calls and the by-the-book
// ones), and dispatch leans that way, more when you picked them in Settings; riding solo leans to the quiet,
// neighborhood calls. Their kind of call pays them back (trust and RP, twice a shift). Once an academy week the
// evening card offers that partner's own evening (fishing with Walsh, flashcards at Park's, coffee with Castillo),
// and the next shift leans harder their way and pays the first one double.
//
// Days and mids get perks of their own, as nights do (shift13/14): on a day shift people are out, and the first two
// regulars you stop for lift the block's trust; a mid shift overlaps two squads, so priority 1-2 calls pay +5 RP and
// the day unit going off passes you a name to check on.
//
// Foot, bike and horse officers earn a title (Beat Walker, Bike Officer, Mounted Officer, then a veteran's), on the
// ID card and in the career log (so the awards read it), with a perk that fits how they get around.
//
// The quiet evenings pay back: three rests in four evenings and you come in sharp (your first two calls pay extra);
// three study groups in four and Navarro and Pike make you study captain (RP, and the group's notes come with you).
import { MB } from './mechb.js';
import { styles } from './playstyle.js';
import { HYBRID, STYLES } from './builds.js';
import { img as patchImg, css as patchCss } from './patches.js'; /* polish17: the titles and the build as drawn shoulder patches */

const pc = () => (typeof window !== 'undefined' && window.__pc) || {};
const shNow = () => (pc().MEM ? pc().MEM.shiftNo : 0);
const E = (x) => String(x == null ? '' : x).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const rnd = (a) => a[(Math.random() * a.length) | 0];
const buzz = (k) => { try { H.PREM.buzz(k); } catch (e) {} };
const weekOf = (S) => Math.floor(((S.cal && S.cal.day) || 1) / 5);
let H = null;
const X = () => (H.S.c19 = H.S.c19 || { tm: {}, ttl: {} });
const beat = (fn, o) => H.PACE.beat(() => { try { fn(); } catch (e) {} }, o || {});
const radio = (w, t) => { try { pc().radio(w, t); } catch (e) {} };

// ------------------------------------------------------------------ the style reader
// styles in the order the review names them; each with Castillo's words and what it pays
const MODES = { foot: ['Beat Walker', 'Foot Beat Veteran', '👟'], bike: ['Bike Officer', 'Bike Patrol Veteran', '🚲'], horse: ['Mounted Officer', 'Mounted Veteran', '🐎'] };
export const STY = {
  talker: ['a talker', 'People tell you things they don\'t tell me. Keep listening.', 'friendship +1 with the regular you know best'],
  observer: ['an observer', 'You see the second thing on every scene. I wrote down what I\'d look at next.', 'insight +2 and her note in your case file'],
  driver: ['a fast responder', 'You get there first and you get there in one piece. That\'s the whole job some nights.', 'your first call next shift pays +15 RP'],
  book: ['by the book', 'Clean paper, clean stops. Nobody has to fix anything after you.', 'standing +2'],
  community: ['a community builder', 'Half the block waves at your car. That\'s worth more than a stat.', 'trust +1 on the block you\'re on'],
  explorer: ['an explorer', 'You know corners of this city I\'ve never seen. Something turned up near one.', 'a rare find can turn up sooner'],
  foot: ['a walking officer', 'You walk the beat. People can stop a cop on foot. They do.', 'your first two calls next shift pay +10 RP'],
  bike: ['a bike officer', 'Alleys, the boardwalk, the lot behind the mall. The bike gets you where the car can\'t.', 'your first two calls next shift pay +10 RP'],
  horse: ['a mounted officer', 'Judge does half the talking for you. Crowds part. Kids come over.', 'your first two calls next shift pay +10 RP'],
  grinder: ['a grinder', 'You study every night you get. It shows on the street.', '25 RP for the hours'],
  loner: ['a lone unit', 'You ride alone and you handle it. Just keep talking to dispatch.', 'your first call next shift pays +15 RP'],
  team: ['a partner\'s cadet', 'You make the car a team. Your partner asks to ride with you.', 'your partner\'s trust +3']
};
const streak = (S, k) => (S.offLog || []).slice(-4).filter((x) => x.k === k).length >= 3;
export function mine(S) { const out = styles(S).slice(), cfg = (S.cfg || {}).rideWith, ttl = (S.c19 || {}).ttl || {};
  Object.keys(MODES).forEach((m) => { if (ttl[m]) out.push(m); }); if (streak(S, 'study')) out.push('grinder');
  if (cfg === 'solo' || streak(S, 'rest')) out.push('loner'); else if (cfg && cfg !== 'any') out.push('team'); return out.filter((k) => STY[k]); }
// the name the review reads: a hybrid's own name first, else the first style
export function title(S) { const L = mine(S); if (!L.length) return null; const hy = S.buildHy && HYBRID[S.buildHy]; return { k: L[0], L, name: hy ? hy[0] : STY[L[0]][0], hy: !!hy }; }
function bestReg(S) { const ids = Object.keys(S.npc || {}).filter((id) => S.npc[id] > 0 && S.npc[id] < 6).sort((a, b) => S.npc[b] - S.npc[a]); const p = pc(), N = (p.NPCS && (typeof p.NPCS === 'function' ? p.NPCS() : p.NPCS)) || []; for (const id of ids) { const n = N.find && N.find((x) => x.id === id); if (n) return n; } return ids[0] ? { id: ids[0], name: 'your best regular' } : null; }
const boost = (n, amt, why) => { const B = (X().boost = { sh: shNow() + 1, n, amt, why }); return B; };
// pays the style's reward; returns what it paid, in words
export function give(k) { const S = H.S, p = pc(); H.stat('styleRew'); H.stat('styleRew_' + k);
  if (k === 'talker') { const r = bestReg(S); if (!r) return 'no one to warm up yet'; try { p.trustSet(r.id, (S.npc[r.id] || 0) + 1); } catch (e) { S.npc[r.id] = Math.min(6, (S.npc[r.id] || 0) + 1); } return 'friendship +1 with ' + r.name; }
  if (k === 'observer') { S.insight = (S.insight | 0) + 2; try { H.CASE.note('Sgt. Castillo\'s note' + (S.lastCallT ? ' on "' + S.lastCallT + '"' : '') + ': you saw more than you wrote. Next time, ask who else saw it and write down what they say, word for word.'); } catch (e) {} return 'insight +2 and Castillo\'s note in your case file'; }
  if (k === 'book') { try { p.COND.bump(2); } catch (e) {} return 'standing +2'; }
  if (k === 'community') { try { p.blockTrust(1); } catch (e) {} return 'trust +1 on the block you\'re on'; }
  if (k === 'explorer') { S.rareT = 0; return 'a rare find can turn up sooner'; }
  if (k === 'team') { const pt = p.VAR && p.VAR.partner && p.VAR.partner(); const kk = (pt && pt.k) || (S.cfg || {}).rideWith; if (kk && kk !== 'any' && kk !== 'solo') ptTrust(kk, 3); return 'your partner\'s trust +3'; }
  if (k === 'grinder') { setTimeout(() => H.award(25, 'a grinder\'s hours'), 900); return '+25 RP for the hours'; }
  if (k === 'driver' || k === 'loner') { boost(1, 15, k === 'driver' ? 'First in: Castillo\'s word' : 'Lone unit, first in'); return 'your first call next shift pays +15 RP'; }
  if (MODES[k]) { boost(2, 10, MODES[k][(X().ttl[k] || 1) - 1] + ': Castillo\'s word'); return 'your first two calls next shift pay +10 RP'; }
  return ''; }
function ptTrust(k, d) { const S = H.S; S.pmem = S.pmem || {}; const m = (S.pmem[k] = S.pmem[k] || { t: 60, log: [] }); m.t = Math.max(0, Math.min(100, m.t + d)); }
// the five-shift review's style line (career15.js review() appends it)
export function revLine() { if (!H) return ''; const S = H.S, T = title(S); if (!T) return ''; css();
  const ks = T.hy ? S.buildHy.split('+').filter((k) => STY[k]) : [T.k], got = ks.map((k) => give(k)).filter(Boolean);
  X().rev = { sh: shNow(), k: T.k, name: T.name }; H.saveS();
  return '<p class="c19Sty"><b>' + (T.hy ? '★ ' : '') + 'Your style: ' + E(T.name) + '.</b> ' + E(STY[T.k][1]) + (T.L.length > 1 ? ' <small>Also ' + E(T.L.slice(1, 3).map((k) => STY[k][0]).join(' and ')) + '.</small>' : '') + ' <i>' + E(got.join(' · ')) + '</i></p>'; }
// the monthly awards: one line from Castillo and one row in the list (career17.js ceremony())
export function cereLine(S) { const T = title(S); if (!T) return null; return { name: T.name, k: T.k, ks: T.hy ? S.buildHy.split('+').filter((k) => STY[k]) : [T.k], say: 'And one more. Not a ribbon. Every officer in this room works a different way. Yours: ' + T.name.replace(/^The /, 'the ') + '. ' + STY[T.k][1] }; }
export function cerePay(C) { if (!C) return ''; return C.ks.map((k) => give(k)).filter(Boolean).join(' · '); }

// ------------------------------------------------------------------ partners shape what you're offered
export const KIND = { walsh: [/neighbor|dispute|argu|noise|family|again|crash|traffic|road|vehicle|speed|driver/i, 'the old addresses and the road', 'Walsh\'s kind of call'],
  park: [/theft|stolen|suspicious|missing|found|\bID\b|burglar|prowler|open door|phone/i, 'thefts, the suspicious and the missing', 'Park\'s kind of call'],
  castillo: [/warrant|trespass|detain|fight|weapon|bat\b|security|shoplift|refusing|cover/i, 'the hot calls and the by-the-book ones', 'Castillo\'s kind of call'] };
const LINES = { walsh: ['Told you. I know that address. Twenty years of knowing it.', 'That\'s my kind of call. You did it better than I would have.', 'See? Old streets, old stories. You listened.'],
  park: ['I wrote that whole thing down. Every detail. That was a good one.', 'That\'s the kind I study for! We got it.', 'Okay, that went in my notebook under "how to do it".'],
  castillo: ['That\'s how I want them handled. Clean.', 'Good. That one goes in your file the right way.', 'You didn\'t make me say a word. Keep that up.'] };
const ptK = () => { const S = H.S; return S.vpart || null; };
// the call mix (variety.js pickCall multiplies by this)
export function lean(c) { if (!H || !c) return 1; const S = H.S, k = ptK(), t = c[0] + ' ' + (c[3] || ''), picked = (S.cfg || {}).rideWith;
  if (!k) return c[1] >= 3 ? (picked === 'solo' ? 1.5 : 1.25) : 1; /* riding solo: the quiet, neighborhood calls */
  const K = KIND[k]; if (!K || !K[0].test(t)) return 1; const pe = X().pe; return (pe && pe.k === k && pe.sh === shNow() ? 2 : picked === k ? 1.5 : 1.25); }
function onCallPt(c) { const S = H.S, k = ptK(); if (!k || !c || !c.title || !KIND[k] || !KIND[k][0].test(c.title + ' ' + (c.desc || c.d || ''))) return;
  const Z = X(), sh = shNow(); if ((Z.pf || {}).sh !== sh) Z.pf = { sh, n: 0 }; if (Z.pf.n >= 2) return; Z.pf.n++; H.stat('ptKind');
  const pe = Z.pe && Z.pe.k === k && Z.pe.sh === sh && !Z.pe.paid; if (pe) Z.pe.paid = 1; ptTrust(k, 1); H.saveS();
  beat(() => { H.award(pe ? 10 : 5, KIND[k][2] + (pe ? ': what you talked about last night' : '')); const L = rnd(LINES[k]), CT = globalThis.__ct; if (!(CT && CT.note && !CT.cur && CT.note(L, 4500))) { const pt = pc().VAR && pc().VAR.partner && pc().VAR.partner(); radio(pt && pt.p && pt.p.name ? pt.p.name : 'Sgt. Castillo', L); } }, { pay: true, any: true, after: 3, key: 'c19pt' }); }
// the partner's own evening, once an academy week (offtime.js options(): never beside another special evening)
const EVE = { walsh: ['🎣', 'Night fishing with Walsh off the Bay Street pier', 'Trust, and his old addresses next shift.'], park: ['🗂', 'Flashcards at Park\'s place', 'Trust, and next shift goes his way.'], castillo: ['☕', 'Coffee with Castillo after the briefing', 'Standing, and next shift goes her way.'] };
export function eveOpt(S) { if (!H || (((S.stat || {}).shifts) || 0) < 4) return null; const k = S.vpart; if (!k || !EVE[k]) return null; const Z = X(); if ((Z.ew || {})[k] === weekOf(S)) return null;
  return { k: 'pteve', pk: k, icon: EVE[k][0], t: EVE[k][1], sub: EVE[k][2] }; }
export function evePlay(o, next) { const S = H.S, p = pc(), k = o.pk, Z = X(); (Z.ew = Z.ew || {})[k] = weekOf(S); Z.pe = { k, sh: shNow() + 1 }; H.stat('ptEve'); ptTrust(k, 4); H.saveS();
  const pt = p.VAR && p.VAR.partner && p.VAR.partner(), id = (pt && pt.id) || (k === 'castillo' ? 'castillo' : 'narr'), done = (extra) => { setTimeout(() => { H.banner(EVE[k][0], (k === 'walsh' ? 'Walsh' : k === 'park' ? 'Park' : 'Castillo') + '\'s trust +4' + (extra ? ' · ' + extra : ''), 'Next shift leans toward ' + KIND[k][1] + '.'); buzz('ok'); [523, 659, 784].forEach((f, i) => H.beep(f, .08, 'triangle', .035, i * .09)); }, 300); next(); };
  if (k === 'walsh') return p.dialogue([['narr', 'The pier at Bay Street, after ten. Two folding chairs, one cooler, no fish.'], [id, 'Every address on this side of the river, I\'ve been to twice. Ask me one.'],
    ['choice', [{ t: '"The house on Ibis with the blue door."', reply: [[id, 'Brothers. They fight every Thanksgiving and call us before the pie. Talk to the older one first.']] }, { t: '"Which corner do you never park on?"', reply: [[id, 'Fifth and Cypress. People throw things off the parking deck. Park across the street.']] }, { t: '"Tell me about your first shift."', reply: [[id, 'I locked my keys in the car with the engine running. Castillo still has the photo.']] }].sort(() => Math.random() - .5), 'Walsh casts again. "Go on, ask."'],
    [id, 'Tomorrow, when one of my old ones comes in, I\'ll tell you what I know on the way.']], () => done(''), { kicker: 'OFF DUTY · THE PIER' });
  if (k === 'park') return p.dialogue([['narr', 'Park\'s kitchen table, under a pile of index cards in four colors.'], [id, 'Okay, I color code. Red is theft, blue is missing persons, green is "suspicious", yellow is... I forget yellow.'],
    ['choice', [{ t: '"Quiz me on the green ones."', reply: [[id, 'Okay! "What makes it suspicious?" You have to say what you saw, not what you felt. That\'s the whole card.']] }, { t: '"Yellow is snacks, Park."', reply: [[id, 'Yellow is snacks. You\'re right. Okay, it\'s working.']] }, { t: '"Tell me how you\'d work a stolen bike."', reply: [[id, 'Serial number first. Then the pawn shops. Then the kid down the street with the new bike. In that order.']] }].sort(() => Math.random() - .5), 'Park holds up a card. "Pick."'],
    [id, 'Tomorrow if we get a theft, I\'ve got the card for it. Literally.']], () => done(''), { kicker: 'OFF DUTY · PARK\'S PLACE' });
  const goal = (S.rev && S.rev.goal && S.rev.goal.k) || 'Radio'; try { p.COND.bump(1); } catch (e) {}
  return p.dialogue([['narr', 'Briefing Room B after everyone\'s gone. Castillo pours two coffees and slides your file across the table.'], [id, 'Your next review. You want to know what I\'m going to say?'],
    ['choice', [{ t: '"Yes. Tell me now so I can fix it."', reply: [[id, goal + '. That\'s your weak row. Work it and I won\'t have to write it down.']] }, { t: '"Tell me what I\'m doing right first."', reply: [[id, 'You show up ready. That\'s rarer than you think. Now: ' + goal.toLowerCase() + '. Work on it.']] }, { t: '"What would you do in my place?"', reply: [[id, 'Ask for the calls I\'m bad at. I\'ll put a few your way tomorrow.']] }].sort(() => Math.random() - .5), 'Castillo waits.'],
    [id, 'Tomorrow you ride with me and I\'ll pick the calls. Don\'t be late.']], () => done('standing +1'), { kicker: 'OFF DUTY · PATROL HQ' }); }

// ------------------------------------------------------------------ days and mids
// the start screen says what each shift brings, under the pick (shift14.js nightNote, beside its night line)
function onTalkShift(r) { const S = H.S; if (!r || !r.n || r.n.cat) return; const Z = X(), sh = shNow();
  if (S.shift === 'day') { if ((Z.dt || {}).sh !== sh) Z.dt = { sh, n: 0 }; if (Z.dt.n < 2 && !(Z.dt.ids || []).includes(r.n.id)) { Z.dt.n++; (Z.dt.ids = Z.dt.ids || []).push(r.n.id); H.stat('shiftPerk'); H.saveS(); try { pc().blockTrust(1); } catch (e) {} beat(() => H.award(5, 'Daylight: the block warms to you'), { pay: true, any: true, after: 2 }); } }
  const PD = Z.pd; if (PD && PD.sh === sh && !PD.done && PD.id === r.n.id) { PD.done = 1; H.stat('shiftPerk'); H.stat('passDown'); try { pc().trustSet(r.n.id, (S.npc[r.n.id] || 0) + 1); } catch (e) {} H.saveS(); beat(() => H.award(10, 'The day unit\'s pass-down: ' + r.n.name), { pay: true, any: true, after: 2 }); } }
function onCallShift(c) { const S = H.S; if (S.shift !== 'mid' || !c) return; const Z = X(), sh = shNow();
  if (c.prio && c.prio <= 2) { H.stat('shiftPerk'); beat(() => H.award(5, 'Overlap: two squads out'), { pay: true, any: true, after: 4 }); }
  if ((Z.pd || {}).sh === sh) return; const p = pc(), P = p.P || { x: 0, y: 0 }, all = (p.regs || []).filter((x) => x && x.n && !x.n.cat && x.n.name), near = (L) => L.filter((x) => Math.hypot(x.x - P.x, x.y - P.y) < 35), R = near(all.filter((x) => !x.n.gen)).length ? near(all.filter((x) => !x.n.gen)) : near(all).length ? near(all) : all; if (!R.length) return;
  const r = rnd(R), n = r.n, at = lotNear(r.x, r.y); Z.pd = { sh, id: n.id, name: n.name, at }; H.saveS(); /* someone near you, so the name means a walk, not a hunt */
  beat(() => radio('Unit 2-Adam', 'Day car going off. Pass-down for the mid car: ' + n.name + (at ? ', by ' + at + ',' : '') + ' was asking for an officer earlier. Nothing urgent. Stop by if you\'re near.'), { after: 8, key: 'c19pd' }); }
function lotNear(x, y) { const W = pc().W; let b = null, bd = 1e9; ((W && W.lots) || []).forEach((l) => { if (!l.name || !l.door) return; const d = Math.hypot(l.door[0] - x, l.door[1] - y); if (d < bd) { bd = d; b = l.name; } }); return bd < 12 ? b : null; }

// ------------------------------------------------------------------ foot, bike and horse titles
const MILE = 10, AT = [40, 200]; /* miles (ten tiles each) on foot, a bike or a horse outside a call */
let last = null, lastM = null;
function mode() { const p = pc(), P = p.P; if (!P) return null; if (!P.inCar) return 'foot'; const r = H.S.ride; return MODES[r] ? r : null; }
function sample() { const p = pc(), P = p.P; if (!P || !p.W || p.inside || H.S.offDuty) { last = null; return; } const m = mode(), here = [P.x, P.y]; if (m && m !== lastM && m !== 'foot') { const Z = X(), sh = shNow(); Z.mf = Z.mf || {}; if (Z.mf[m] !== sh) { Z.mf[m] = sh; milesFloat(m, (Z.tm[m] || 0) / MILE, 'mount'); } } if (last && m && m === lastM) { const d = Math.hypot(here[0] - last[0], here[1] - last[1]); if (d > .2 && d < 15) add(m, d); } last = here; lastM = m; }
// polish17, transport recognition where you're already looking: a quiet float over your officer (the same one a new
// place uses) when you mount the bike or Judge (once a shift each) and at every fifth mile, with the miles to the next
// title; nothing on a car or a call, and never in the first half mile
function milesFloat(m, mi, why) { const p = pc(), P = p && p.P; if (!P || p.curCall || !p.FLOATS || mi < .5) return; const have = X().ttl[m] || 0, nm = have ? MODES[m][have - 1] : { foot: 'On foot', bike: 'Bike patrol', horse: 'On Judge' }[m], nx = AT[have];
  try { p.FLOATS.push({ x: P.x, y: P.y, t: performance.now(), text: nm, sub: nx ? Math.floor(mi) + ' of ' + nx + ' mi to ' + MODES[m][have] : Math.floor(mi) + ' mi ' + (m === 'foot' ? 'walked' : 'ridden') }); H.stat('modeFloat'); } catch (e) {} }
function add(m, d) { const Z = X(), mi0 = (Z.tm[m] || 0) / MILE; Z.tm[m] = (Z.tm[m] || 0) + d; const mi = Z.tm[m] / MILE, have = Z.ttl[m] || 0, t = AT.filter((x) => mi >= x).length;
  if (Math.floor(mi / 5) > Math.floor(mi0 / 5) && t <= have) milesFloat(m, mi, 'five'); if (t <= have) return; Z.ttl[m] = t; H.saveS(); H.stat('modeTitle');
  const nm = MODES[m][t - 1]; (H.S.carLog = H.S.carLog || []).push(['title', 'Earned the title ' + nm, shNow(), '']);
  beat(() => { radio('Sgt. Castillo', t === 1 ? 'Heads up, everyone: ' + (H.S.cs || 'our cadet') + ' has put ' + AT[0] + ' miles on ' + (m === 'foot' ? 'foot' : m === 'bike' ? 'the bike' : 'Judge') + '. That\'s a ' + nm + '. It goes on your card.' : nm + '. Two hundred miles. I\'ve stopped counting, ' + (H.S.cs || 'cadet') + '.'); H.banner(patchImg(m, t > 1, 0, nm), 'Title: ' + nm, PERK[m]); buzz('final'); [392, 523, 659, 784].forEach((f, i) => H.beep(f, .12, 'triangle', .04, i * .12)); }, { after: 2, key: 'c19t' }); }
export const PERK = { foot: 'People stop a cop on foot: regulars you talk to on foot pay +3 RP (three a shift).', bike: 'Calls you clear on the bike pay +5 RP.', horse: 'Calls you clear on horseback lift the block\'s trust (twice a shift).' };
export function idLine() { if (!H) return ''; const T = X().ttl, ks = Object.keys(MODES).filter((m) => T[m]), S = H.S, hy = S.buildHy && HYBRID[S.buildHy], st = !hy && S.build && STYLES[S.build];
  const bits = (hy ? [patchImg(S.buildHy, 0, 0, hy[0]) + '<b>' + E(hy[0]) + '</b>'] : st ? [patchImg(S.build, 0, 0, st.name) + '<b>' + E(st.name) + '</b>'] : []).concat(ks.map((m) => patchImg(m, T[m] > 1, 0, MODES[m][T[m] - 1]) + '<b>' + E(MODES[m][T[m] - 1]) + '</b>')); /* polish17: your build and your titles as patches */
  return bits.length ? '</p><p class="c19Id">' + bits.map((x) => '<span>' + x + '</span>').join(' · ') : ''; }
// the career log's title rows show the patch they earned (career15.js asks by the row's text)
export function logPatch(t) { const m = Object.keys(MODES).find((k) => String(t || '').indexOf(MODES[k][0]) >= 0 || String(t || '').indexOf(MODES[k][1]) >= 0); return m ? patchImg(m, String(t).indexOf(MODES[m][1]) >= 0, 0, '') : null; }
function perkCall(c) { const Z = X(), m = mode(); if (!m || !Z.ttl[m] || m === 'foot') return; const sh = shNow(); if ((Z.pk || {}).sh !== sh) Z.pk = { sh, n: 0 };
  if (m === 'bike') { H.stat('modePerk'); beat(() => H.award(5 * Z.ttl[m], MODES.bike[Z.ttl[m] - 1] + ': through the alleys first'), { pay: true, any: true, after: 3 }); }
  if (m === 'horse' && Z.pk.n < 2) { Z.pk.n++; H.stat('modePerk'); try { pc().blockTrust(Z.ttl[m]); } catch (e) {} beat(() => H.award(4, MODES.horse[Z.ttl[m] - 1] + ': everybody came to see Judge'), { pay: true, any: true, after: 3 }); } }
function perkTalk(r) { const Z = X(); if (!r || !r.n || r.n.cat || mode() !== 'foot' || !Z.ttl.foot) return; const sh = shNow(); if ((Z.pf2 || {}).sh !== sh) Z.pf2 = { sh, n: 0 }; if (Z.pf2.n >= 3) return; Z.pf2.n++; H.stat('modePerk'); beat(() => H.award(3 * Z.ttl.foot, MODES.foot[Z.ttl.foot - 1] + ': ' + r.n.name + ' stopped you'), { pay: true, any: true, after: 2 }); }

// ------------------------------------------------------------------ the quiet evenings pay back, and boosts land
function onShift() { const S = H.S, Z = X(), L = S.offLog || [], at = L.length, sh = shNow();
  if (at && Z.eveAt !== at) { const last = L[at - 1] && L[at - 1].k; Z.eveAt = at;
    if (last === 'rest' && streak(S, 'rest')) { H.stat('eveStreak'); Z.boostR = { sh, n: 2 }; const first = !Z.lonerSaid; Z.lonerSaid = 1; H.saveS(); beat(() => radio('Sgt. Castillo', first ? 'You keep your evenings to yourself and come in rested. It shows. Your first two calls today, I\'m counting extra.' : 'Rested again. Same deal: first two calls count extra.'), { after: 5, key: 'c19eve' }); }
    else if (last === 'study' && streak(S, 'study')) { H.stat('eveStreak'); const first = !Z.captain; Z.captain = (Z.captain || 0) + 1; H.saveS(); if (first) { try { (S.carLog = S.carLog || []).push(['title', 'Study captain: Navarro and Pike\'s pick', sh, '']); } catch (e) {} }
      beat(() => { radio('Cadet Navarro', first ? 'Pike and I voted. You\'re study captain. That means you bring the snacks AND the answers.' : 'Captain. Your notes from last night are already going around the class.'); H.award(first ? 30 : 15, 'Study captain: the group runs on your notes'); }, { pay: true, any: true, after: 6, key: 'c19eve' }); } }
  const B = Z.boost; if (B && B.sh < sh) Z.boost = null; H.saveS(); }
function payBoost() { const Z = X(), sh = shNow(), B = Z.boost; if (B && B.sh === sh && B.n > 0) { B.n--; H.stat('styleBoost'); const why = B.why; beat(() => H.award(B.amt, why), { pay: true, any: true, after: 2 }); }
  const R = Z.boostR; if (R && R.sh === sh && R.n > 0) { R.n--; H.stat('restSharp'); beat(() => H.award(10, 'Rested and sharp'), { pay: true, any: true, after: 3 }); } H.saveS(); }

let CSS = false;
function css() { if (CSS || typeof document === 'undefined') return; CSS = true; const s = document.createElement('style'); s.textContent =
  '.c19Sty{border-top:1px dashed #334155;padding-top:5px}.c19Sty b{color:#f5b800!important}.c19Sty small{color:#a5b0c7}.c19Sty i{display:block;color:#86efac;font-size:.76rem;font-style:normal}.c19Id{font-size:.82rem;color:#cbd5e1}.c19Id b{color:#f8fafc}'; document.head.appendChild(s); }

export function install(h) { H = h; css(); patchCss(); import('./career20.js').then((m) => m.install(h)).catch(() => {}); /* 167, 168, 170 */ import('./bikefirst.js').then((m) => { m.install(h); return import('./repeatcall.js'); }).then((m) => m.install(h)).catch(() => {}); /* a repeat of a kind of call goes somewhere new (satisfaction 5) */ /* calls only a bike or a horse reaches first (polish17) */ Object.assign(MB, { c19rev: revLine, c19cere: cereLine, c19cerePay: cerePay, ptLean: lean, ptEve: eveOpt, ptEvePlay: evePlay, c19id: idLine, c19add: add, c19patch: logPatch });
  const w = pc().WV && pc().WV(); if (w && w.on) { w.on('shift', () => { try { onShift(); } catch (e) {} }); w.on('call', (c) => { try { payBoost(); onCallPt(c); onCallShift(c); perkCall(c); } catch (e) {} }); w.on('talk', (r) => { try { onTalkShift(r); perkTalk(r); } catch (e) {} }); }
  setInterval(() => { try { sample(); } catch (e) {} }, 2000); return { mine, title, give, lean, add }; }

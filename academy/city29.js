// The city remembers, part four (mechanics 500, mech-t, 2026-12-26). Lazy: loaded by city28.js. Two hooks (special.js
// hands it each crisis stop's lines; groups.js tells it when you call a meeting), the weave's call and shift events and
// one 3-second look while the street is yours; nothing per frame.
//
// Item 180, crisis turnout follows trust. On a special shift (a storm, a blackout, the festival, the parade), each stop
// sits on a block. A block that trusts you (+4 or better) helped itself before you got there: a neighbor tells you what
// they've already done, one wrong option is gone because they've handled it, and the stop pays 15 RP more. A block that
// doubts you (-2 or worse) needs you: nobody opens up, and handling its stop right is a way back (+1 trust). Reads block
// trust and the special shift; feeds the stop's choice, RP and block trust.
//
// Item 186, community meeting choices. When the two groups argue on a corner and you say "Both. Let's meet at the
// station" (groups.js), the meeting happens: next shift, the community room at the station. Three concerns are raised;
// you choose which one you answer first, and what you promise. A promise you can keep (walk that place in each of your
// next two shifts) is tracked on your map and the shift report; keep it and the whole district trusts you more, and
// both groups say so. A promise nobody could keep comes back to you; a vague one costs a little now. Reads the groups and
// where you patrol; feeds district trust, both groups and RP.
//
// Item 188, a person changes because of you. Someone you helped on a call (handled well, four or more shifts ago) waves
// you down on the street, doing better because of what you did: back in school, working, sober, moved somewhere safe.
// Reads the call and how it ended; feeds that block's trust, RP and your career log.
//
// Loop: choose how to handle it -> the city remembers -> your career grows.
import { MB } from './mechb.js';
import { GROUPS } from './groups.js';
import { NPCS } from './data.js';
import { crowd } from './moment.js'; /* 78: the meeting's crowd on the stage */

const pc = () => (typeof window !== 'undefined' && window.__pc) || {};
const shNow = () => (pc().MEM ? pc().MEM.shiftNo : 0);
const E = (x) => String(x == null ? '' : x).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const shuf = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = (a) => a[Math.floor(Math.random() * a.length)];
let H = null, TK = null;
const X = () => (H.S.c29 = H.S.c29 || { mt: null, pr: null, hp: [], ch: {}, chSh: 0 });
const beat = (fn, o) => H.PACE.beat(() => { try { fn(); } catch (e) {} }, o || {});
const radio = (w, t) => { try { pc().radio(w, t); } catch (e) {} };
const blk = (x, y) => Math.floor((x - 2) / 11) + ',' + Math.floor((y - 2) / 11);
const didNow = () => (pc().W || {}).did;
const bt = (did, k) => ((((H.S.btrust || {})[did]) || {})[k]) || 0;
function bump(did, k, n) { const S = H.S; S.btrust = S.btrust || {}; const d = (S.btrust[did] = S.btrust[did] || {}); d[k] = Math.max(-10, Math.min(10, (d[k] || 0) + n)); }
function fly() { try { const p = pc(), f = document.querySelector('.dlgPanel') || document.getElementById('radio'), to = document.getElementById('hRank'); if (p.flySpark && f && to) p.flySpark(f, to); } catch (e) {} }
const ok = () => { try { H.PREM.buzz('ok'); } catch (e) {} };
const sid = (id, name, icon, role) => { const p = pc(); return p.sayAs ? p.sayAs(id, { name, icon, role }) : 'narr'; };

// ------------------------------------------------------------------ 180: crisis turnout
const HELPED = { 'Water over the road': 'A neighbor in waders: "We put trash cans across the far end so nobody else drives in."', 'Line down on a car': 'A neighbor, well back: "We\'ve kept everyone on this side, and somebody called the utility."',
  'Oxygen and no power': 'A neighbor with a lantern: "We knew about the oxygen. Somebody\'s been sitting with them since the lights went."', 'Iris moves north': 'A neighbor with a clipboard: "We went door to door. We know who\'s staying and who left."',
  'Lost child': 'A shop owner: "We\'ve got people at both ends of the block watching for the kid. Nobody\'s left the corners."', 'Car in the fire lane': 'A neighbor at the curb: "We knocked on doors looking for the owner. Nobody\'s claimed it yet."',
  'Ambulance in the crowd': 'A vendor: "We\'ve started folks moving to the sides. They listen to us here."', 'The last song': 'A neighbor in a lawn chair: "We\'re already folding chairs. People here will head out when you ask."',
  'Dark intersection': 'A neighbor with a flashlight: "We\'ve been waving cars down to a crawl until you got here."', 'Alarm on battery': 'A neighbor at the gate: "We walked the back already. Doors shut, nobody went in or out."',
  'Headlights out': 'A neighbor on the corner: "We\'ve been flashing a light at anyone driving dark. Most of them figure it out."', 'The lights come back': 'A neighbor on a porch: "We unplugged everything on the block, like the radio said."',
  'Line up the escort': 'A neighbor at the barricade: "We moved the cars off the route last night. Word got around."', 'Hold the intersection': 'A neighbor with a coffee: "We\'ve kept folks behind the line on this corner. Nobody\'s pushing."',
  'The courthouse steps': 'Someone on the steps: "We\'ve kept the top steps clear for the families. People here know you."', 'Class 26-03': 'A neighbor at the curb: "We saved the front row for the families. Go do your part."' };
const HELP0 = 'A neighbor jogs over: "We\'ve already done what we could on this block. Tell us what else you need."';
const COLD = ['Doors stay shut as you pull up. A curtain moves and falls back. On this block, you\'re on your own.', 'Nobody comes out. A porch light clicks off as you get close. You\'ll have to do this yourself.'];
export function turnout(id, o, lines, title) { if (!o || o.x == null) return; const did = didNow(), k = blk(o.x, o.y), v = bt(did, k), ch = lines.find((l) => l && l[0] === 'choice'); if (!ch) return; const at = lines.indexOf(ch), opts = ch[1];
  if (v >= 4) { const wrong = opts.filter((x) => !x.okay); if (wrong.length > 1) { const w = pick(wrong); opts.splice(opts.indexOf(w), 1); } lines.splice(at, 0, ['narr', HELPED[title] || HELP0], ['narr', 'This block trusts you. They helped themselves first.']);
    opts.forEach((x) => { const f = x.fx; x.fx = (...a) => { const r = f && f(...a); setTimeout(() => { H.award(15, 'A block that trusts you helped itself'); fly(); ok(); }, 700); return r; }; }); H.stat('turnoutHelp'); H.saveS(); return; }
  if (v <= -2) { lines.splice(at, 0, ['narr', pick(COLD)]); opts.forEach((x) => { const f = x.fx; x.fx = (...a) => { const r = f && f(...a); if (x.okay) { bump(did, k, 1); H.stat('turnoutRep'); H.saveS(); setTimeout(() => { try { pc().jot('🧱 You showed up for a block that doubted you, on the worst night. +1 trust.'); } catch (e) {} }, 900); } return r; }; }); }
}

// ------------------------------------------------------------------ 186: the community meeting
const KIND = { '🏪': /shop|mall|pizza|books|pawn|gas|diner|cafe|bar/, '🛍': /shop|mall|books|cafe|diner|plaza/, '🚸': /school|park|church/, '🏘': /apartments|houses|motel/, '🧺': /plaza|park|church|shelter/ };
function placeFor(icon) { const W = pc().W; if (!W || !W.lots) return null; const L = W.lots.filter((l) => l.name && l.door), re = KIND[icon], fit = re ? L.filter((l) => re.test(l.kind || '')) : []; const l = pick(fit.length ? fit : L); return l ? { name: l.name, x: l.door[0], y: l.door[1] } : null; }
export function call(did) { const Z = X(); if (Z.mt && Z.mt.did === did && !Z.mt.done) return; Z.mt = { did, sh: shNow(), done: 0 }; H.stat('meetCalled'); H.saveS(); }
function meetDue() { const Z = X(), M = Z.mt; if (!M || M.done || shNow() <= M.sh || didNow() !== M.did || (Z.pr && !Z.pr.end)) return; if (shNow() - M.sh > 4) { M.done = 1; H.saveS(); return; } /* nobody waits forever */
  if (M.asked === shNow()) return; M.asked = shNow(); H.saveS(); beat(() => H.ackChip('🏛 The community meeting is tonight in the station\'s community room', () => meeting(M.did)), { key: 'c29m', after: 20 }); }
export function meeting(did) { const p = pc(), G = GROUPS[did] || GROUPS[0], Z = X(); if (!G || !p.dialogue) return; const [A, B] = G, a = sid('c29a', A.rep, A.icon, A.name), b = sid('c29b', B.rep, B.icon, B.name), r = sid('c29r', 'A resident', '🙋', 'In the back row');
  const pa = placeFor(A.icon), pb = placeFor(B.icon), pr0 = placeFor(''); if (!pa || !pb || !pr0) return; const g = (H.S.grp || {})[did];
  const mv = (da, db) => { if (g) g.v = [Math.max(0, Math.min(100, g.v[0] + da)), Math.max(0, Math.min(100, g.v[1] + db))]; };
  const promise = (pl, who, w) => [[w, 'So what are you going to do about ' + pl.name + '?'], ['choice', shuf([
    { t: '"I\'ll walk ' + pl.name + ' at least once in each of my next two shifts."', fx: () => track(did, pl, who, 2), reply: [[w, 'Two shifts. We\'ll be watching for you.']] },
    { t: '"There will be an officer at ' + pl.name + ' every hour, starting tonight."', fx: () => track(did, pl, who, 99), reply: [[w, 'Every hour? Okay. We\'ll hold you to that.']] },
    { t: '"We\'ll look into ' + pl.name + ' and get back to all of you soon."', fx: () => { mv(-2, -2); H.stat('meetVague'); H.saveS(); }, reply: [[w, 'Well... that\'s what the last officer said.'], ['narr', 'A few people in the folding chairs look at each other. Nobody writes anything down.']] }]), 'What do you promise?']];
  // 78 (Mech-AE): who came, and how they sit, is your standing here: district trust and both groups' view of you
  const T = (H.S.trust || {})[did], sc = ((T == null ? 50 : T) + (g ? (g.v[0] + g.v[1]) / 2 : 50)) / 2, mood = sc < 38 ? 'cold' : sc >= 64 ? 'warm' : 'mid', N = mood === 'cold' ? 4 : mood === 'warm' ? 13 : 8;
  const known = (id) => ((H.S.npc || {})[id] || 0), folk = NPCS.filter((n) => n.d === did && !n.cat && n.id).sort((x, y) => known(y.id) - known(x.id) || (x.id < y.id ? -1 : 1)).slice(0, N).map((n) => n.id); Z.mt.crowd = [mood, folk.length]; H.stat('meetCrowd_' + mood);
  const room = { cold: 'Folding chairs set for forty, and a handful of people in them. Most keep their arms folded. ', mid: 'Folding chairs, a coffee urn, about twenty people with their coats still on. ', warm: 'Every folding chair taken and people standing along the back wall. A couple of them wave when you come in. ' }[mood];
  const L = [['fx', () => { try { crowd(folk, mood); } catch (e) {} return null; }], ['narr', room + A.rep + ' and ' + B.rep + ' sit at opposite ends of the front row.'],
    [a, 'Thanks for coming, Officer. For us it\'s ' + pa.name + '. We want ' + A.wants + '.'], [b, 'And for us it\'s ' + pb.name + '. We want ' + B.wants + '.'], [r, 'Can I say something? Nobody\'s in a group for ' + pr0.name + ', but it scares me walking past it at night.'],
    ['choice', shuf([{ t: 'Answer ' + A.rep.split(' ')[0] + ' first, about ' + pa.name + '.', fx: () => { mv(3, -1); Z.mt.q = 'a'; }, reply: promise(pa, A.rep, a) },
      { t: 'Answer ' + B.rep.split(' ')[0] + ' first, about ' + pb.name + '.', fx: () => { mv(-1, 3); Z.mt.q = 'b'; }, reply: promise(pb, B.rep, b) },
      { t: 'Answer the resident first, about ' + pr0.name + '.', fx: () => { mv(1, 1); Z.mt.q = 'r'; }, reply: [[r, 'Oh. Thank you. I didn\'t think anyone heard me.']].concat(promise(pr0, 'the resident in the back row', r)) }]), 'Whose concern do you answer first?']];
  Z.mt.done = 1; H.stat('meetHeld'); H.saveS();
  p.dialogue(L, () => {}, { kicker: 'COMMUNITY MEETING · THE STATION', set: { kind: 'community', at: 'Patrol HQ community room' }, ts: { kind: 'inside', place: 'the station community room', mood: 'tense', cast: { c29a: { name: A.rep, want: A.wants, fear: 'being ignored again', hides: 'that they nearly didn\'t come' }, c29b: { name: B.rep, want: B.wants, fear: 'the other group getting their way', hides: 'that they agree more than they say' }, c29r: { name: 'A resident', want: 'to feel safe walking home', fear: 'speaking up in a room', hides: 'that they were mugged there last year' } } } }); }
function track(did, pl, who, need) { const Z = X(); Z.pr = { did, k: blk(pl.x, pl.y), name: pl.name, who, x: pl.x, y: pl.y, need, v: {}, sh: shNow(), due: shNow() + 3 }; H.stat('meetPromise'); H.saveS(); ok(); H.beep(660, .07, 'triangle', .035);
  try { const P = pc().PINGS; if (P) P.push({ x: pl.x, y: pl.y, t: performance.now(), c: '#a78bfa' }); } catch (e) {} setTimeout(() => { try { pc().jot('🏛 Your promise from the meeting: walk ' + pl.name + ' in each of your next two shifts. It\'s marked on your map.'); } catch (e) {} }, 1200); }
function prCheck() { const Z = X(), P = Z.pr; if (!P || P.end) return; const n = Object.keys(P.v).length, sh = shNow();
  if (P.need <= 2 && n >= P.need) return prEnd(true); if (sh > P.due) return prEnd(false);
  if (sh > P.sh) beat(() => { try { pc().jot('🏛 The meeting\'s promise: ' + P.name + ', ' + n + ' of ' + Math.min(P.need, 2) + ' shifts walked.'); } catch (e) {} try { pc().PINGS.push({ x: P.x, y: P.y, t: performance.now(), c: '#a78bfa' }); } catch (e) {} }, { any: true, after: 25, key: 'c29q' }); }
function prEnd(kept) { const Z = X(), P = Z.pr, S = H.S, g = (S.grp || {})[P.did]; P.end = kept ? 'kept' : 'broke'; const d = kept ? 4 : -3; S.trust[P.did] = Math.max(0, Math.min(100, (S.trust[P.did] == null ? 50 : S.trust[P.did]) + d)); if (g) g.v = g.v.map((v) => Math.max(0, Math.min(100, v + (kept ? 3 : -3)))); H.stat(kept ? 'meetKept' : 'meetBroke'); H.saveS();
  const G = GROUPS[P.did] || GROUPS[0];
  beat(() => { if (kept) { radio(G[0].rep, 'People saw you at ' + P.name + ', Officer. Twice, like you said. That got around the whole district.'); H.award(30, 'A promise from the community meeting, kept'); fly(); ok(); H.beep(784, .08, 'triangle', .04); setTimeout(() => H.beep(1047, .12, 'triangle', .04), 100); }
    else radio(G[1].rep, P.need > 2 ? 'You said every hour at ' + P.name + '. Nobody could do that, Officer, and now nobody believes the next one.' : 'You said you\'d walk ' + P.name + '. People waited. You didn\'t come.'); }, { pay: kept, any: true, after: 10, key: 'c29k' }); }
// the look: walking the promised place counts once a shift
function tick() { const p = pc(), me = p.P, W = p.W; if (!H || !me || !W || p.inside || (typeof document !== 'undefined' && document.hidden)) return; const Z = X(), P = Z.pr;
  if (P && !P.end && W.did === P.did && Math.hypot(me.x - P.x, me.y - P.y) < 6 && !P.v[shNow()]) { P.v[shNow()] = 1; H.saveS(); const n = Object.keys(P.v).length;
    if (P.need <= 2) beat(() => { try { pc().jot('🏛 ' + P.name + ': people see you, like you promised (' + n + ' of 2).'); } catch (e) {} H.beep(660, .06, 'triangle', .03); try { H.PREM.buzz('tap'); } catch (e) {} if (n >= P.need) prEnd(true); }, { any: true, after: 1, key: 'c29v' }); }
  if (!p.curCall && (!p.streetFree || p.streetFree(true))) changeTick(); }

// ------------------------------------------------------------------ 188: a person changes because of you
const CHANGE = [[/domestic|family|dispute|argu/i, ['I moved in with my sister across town. I have my own key now, and nobody yells.', 'I did what you said and called the advocate. New place, new lock, and I sleep through the night.']],
  [/welfare|crisis|mental|suicid|wander|confused|check on/i, ['I see someone every Tuesday now. I almost didn\'t go the first time. I went.', 'My daughter calls me every morning now. That started the night you came.']],
  [/shoplift|theft|stole|steal|trespass/i, ['I got on at the warehouse on Fifth. I went back and paid the store, too. All of it.', 'I\'m working the morning shift at the bakery. First real job I\'ve kept past a month.']],
  [/drunk|intox|disorder|overdose|substance/i, ['Ninety days sober Thursday. I carry the chip you see here everywhere.', 'I go to the meetings at the church now. The coffee\'s terrible. I keep going.']],
  [/runaway|kid|juvenile|truan|teen|curfew|missing/i, ['I\'m back in school. I passed math. Don\'t laugh, I really did.', 'I\'m on the team now. Coach says if I keep my grades up I start in spring.']],
  [/noise|neighbor|party|parking|fence|dog/i, ['Me and the guy next door talk now. He fixed my fence. I watch his dog.', 'We started a block group chat after that night. Nobody calls the cops on each other anymore.']],
  [/./, ['Things are better. A lot better. I wanted you to see it.', 'I got my life sorted out after that day. Some of it was you.']]];
function onCall(c, res) { if (!c || c.ops || c.pursuit || c.x == null) return; const good = c.ended ? c.ended.good !== false : !((res && res.choices) || []).some((o) => o && (o.bad || o.trust < 0)); if (!good || !c.vcn || !/^[A-Z]/.test(c.vcn)) return;
  const Z = X(); Z.hp.push({ who: String(c.vcn).slice(0, 30), t: String(c.title || '').slice(0, 60), where: String(c.where || '').slice(0, 40), x: c.x, y: c.y, did: c.did != null ? c.did : didNow(), sh: shNow(), lk: globalThis.__pcShown ? globalThis.__pcShown.callerLook(c.vcn) : null }); while (Z.hp.length > 8) Z.hp.shift(); H.saveS(); }
function changeTick() { const Z = X(), sh = shNow(), did = didNow(); if (sh < 6 || sh - (Z.chSh || 0) < 3 || Z.chAsk === sh) return; const h = Z.hp.find((x) => x.did === did && sh - x.sh >= 4 && !Z.ch[x.who + '|' + x.where]); if (!h) return;
  Z.chAsk = sh; H.saveS(); beat(() => { if (globalThis.__pcShown) globalThis.__pcShown.wave(h); /* drawn crossing to you, waving (shown.js) */ H.ackChip('👋 ' + h.who + ' is waving you down', () => change(h)); }, { key: 'c29c', after: 30 }); }
export function change(h) { if (globalThis.__pcShown) globalThis.__pcShown.changed(h); /* seen living it on a later shift (shown.js) */ const p = pc(), Z = X(), w = sid('c29p', h.who, '🙂', 'From ' + (h.where || 'a call you worked')), lines = (CHANGE.find((r) => r[0].test(h.t)) || CHANGE[CHANGE.length - 1])[1]; Z.ch[h.who + '|' + h.where] = shNow(); Z.chSh = shNow(); H.saveS();
  const pay = (n, rp, t) => () => { bump(h.did, blk(h.x, h.y), n); H.stat('personChanged'); H.saveS(); if (rp) { H.award(rp, t); fly(); ok(); } };
  const L = [['narr', 'Someone jogs across the street toward you, smiling, already talking before they reach you.'], [w, 'Officer! You probably don\'t remember me. ' + (h.where ? h.where + ', the ' + (h.t || 'call').toLowerCase() + '.' : 'You came out on a call for me.')], [w, pick(lines)],
    ['choice', shuf([{ t: '"I remember. Look at you. That\'s all you, you know."', fx: pay(2, 20, 'Someone you helped is doing better'), reply: [[w, 'Some of it. Not all of it. Anyway. Thank you.']] },
      { t: '"Thanks for telling me. Days like this one keep me going."', fx: pay(2, 20, 'Someone you helped is doing better'), reply: [[w, 'Yeah? Good. Then we\'re even.']] },
      { t: '"Told you I\'d sort you out. Just stay out of trouble now."', fx: pay(0, 5, 'Someone you helped is doing better'), reply: [[w, 'Right... sure.'], ['narr', 'The smile goes a little flat. They came to tell you about their work, and you made it about yours.']] }]), 'They\'re waiting to see if you remember.']];
  p.dialogue(L, () => {}, { kicker: 'SOMEONE YOU HELPED', ts: { kind: 'street', place: h.where || 'the street', mood: 'warm', cast: { c29p: { name: h.who, want: 'for you to see how they are doing', fear: 'that you won\'t remember them', hides: 'how close it came to going the other way' } } } }); }

export function install(h) { H = h;
  import('./city30.js').then((m) => m.install(h)).catch(() => {}); /* the watch you train, graffiti (mech-t) */
  if (typeof self !== 'undefined') { self.__pcSpec = (id, o, lines, t) => { try { turnout(id, o, lines, t); } catch (e) {} }; self.__pcMeet = (did) => { try { call(did); } catch (e) {} }; }
  const w = pc().WV && pc().WV(); if (w && w.on) { w.on('call', (c, res) => { try { onCall(c, res); } catch (e) {} }); w.on('shift', () => { try { prCheck(); meetDue(); } catch (e) {} }); }
  if (!TK) TK = setInterval(() => { try { tick(); meetDue(); } catch (e) {} }, 3000);
  Object.assign(MB, { c29: { X, turnout, call, meeting, track, prCheck, prEnd, onCall, change, changeTick, tick } });
  return MB.c29; }

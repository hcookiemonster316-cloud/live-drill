// The city remembers, part seven (mechanics 500, mech-u, 2026-12-26). Lazy: loaded by city31.js.
//
// Item 183, restore a landmark. Every district lost something it used to be known for: the Main Street clock, the
// Market Street bell, the Fisherman on the Greenway, the shift whistle on the Old Freight Path, Lady Justice on the
// Civic Mall. Each stands on its promenade, fenced off and worn (drawn on the street from the first shift). Once you've
// passed the district's landmark (landmark.js), walking up to the fence gets a word from someone who remembers it, and
// the project runs over a season of shifts:
//   1. you choose how to start it: bring both community groups in (groups.js), or a request or a patrol that leaves it broken
//   2. the next shift both groups' reps meet you at the fence; splitting the work by what each group does best rallies
//      them, and how much each group trusts you sets how many work days it takes (a lukewarm group sends fewer hands)
//   3. one work day a shift, scaffolding on the street, each with a moment to get right (a ladder, a kid near the curb,
//      brass of doubtful origin, a donor who wants the top line, the paint, a fresh tag on the primer)
//   4. the shift after the last work day the landmark reopens: a city event in that district (events.js EVL, its own
//      task markers), and a ribbon cutting where the person who first asked you pays off. It comes back to life on the
//      street (restored colors, flowers, a warm light at night) and stays that way.
// Reads landmark.js (the district's landmark, seen) and groups.js (both groups' standing); feeds events.js (the reopening),
// the groups, district and block trust, RP, the Gazette and the street. Tap it any time for where it stands.
//
// Loop: drive the city -> the city remembers -> your career grows. Cheap: one 3-second look while the street is yours;
// the sprite is painted once per state and zoom step and drawn as one reused item, nothing past 34 tiles or off screen.
import { MB } from './mechb.js';
import { LANDMARKS } from './landmark.js';
import { GROUPS } from './groups.js';
import { XDRAW } from './rewards.js';
import { EVL } from './events.js';
import { iso, hiCanvas, RES } from './world.js';
import { DISTRICTS } from './data.js';
const dn = (d) => (DISTRICTS[d] || {}).name || 'the district';

const pc = () => (typeof window !== 'undefined' && window.__pc) || {};
const shNow = () => (pc().MEM ? pc().MEM.shiftNo : 0);
const shuf = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
let H = null, TK = null;
const X = () => (H.S.c32 = H.S.c32 || { d: {}, cur: null });
const beat = (fn, o) => H.PACE.beat(() => { try { fn(); } catch (e) {} }, o || {});
const radio = (w, t) => { try { pc().radio(w, t); } catch (e) {} };
const didNow = () => (pc().W || {}).did;
const clamp = (v) => Math.max(0, Math.min(100, v));
function fly() { try { const p = pc(), f = document.querySelector('.dlgPanel') || document.getElementById('radio'), to = document.getElementById('hRank'); if (p.flySpark && f && to) p.flySpark(f, to); } catch (e) {} }
const ok = () => { try { H.PREM.buzz('ok'); } catch (e) {} };
const gaz = (h, t) => { const G = (H.S.gzB = H.S.gzB || []); if (!G.some((x) => x[0] === h)) { G.push([h, t]); while (G.length > 3) G.shift(); } };
const grp = (did) => { const S = H.S; S.grp = S.grp || {}; return (S.grp[did] = S.grp[did] || { v: [50, 50], met: 0, last: [0, 0] }); };
const moveG = (did, a, b) => { const g = grp(did); g.v = [clamp(g.v[0] + a), clamp(g.v[1] + b)]; };
const sting = (k) => { try { const m = pc().music; if (m && m.isOn && m.isOn()) m.sting(k); } catch (e) {} };
const blk = (x, y) => Math.floor((x - 2) / 11) + ',' + Math.floor((y - 2) / 11);
function bump(did, k, n) { const S = H.S; S.btrust = S.btrust || {}; const d = (S.btrust[did] = S.btrust[did] || {}); d[k] = Math.max(-10, Math.min(10, (d[k] || 0) + n)); }

// what each district lost, where it stands on the promenade (tiles from its corner), and who still remembers it
export const LM = [
  { kind: 'clock', head: 'The Main Street Clock Runs Again',  name: 'the Main Street clock', short: 'clock', dx: 1, dy: 6.5, who: 'Nell Barrow', whoRole: 'Ran the newsstand under the clock', fall: 'It stopped at twenty past seven the winter the newsstand closed. Nobody wound it after.', wake: 'The hands jump to the right time and the clock strikes the hour. People actually cheer.', plaque: 'Cast in 1911. Wound again by the people of Central.' },
  { kind: 'bell', head: 'The Market Street Bell Rings Again',  name: 'the Market Street bell', short: 'bell', dx: 1, dy: 4.5, who: 'Hector Ruiz', whoRole: 'The oldest stall-keeper on Market Street', fall: 'That bell opened the market every morning. Then somebody cut the rope and the frame started to rot.', wake: 'Somebody pulls the new rope. The bell rings down Market Street, and the stall-keepers ring back with pans.', plaque: 'Rung to open the market since 1898. Rehung by Eastside.' },
  { kind: 'fisher', head: 'The Fisherman Is Back on the Greenway',  name: 'the Fisherman', short: 'statue', dx: 1, dy: 4.5, who: 'Captain Lou Benning', whoRole: 'Ran a tug out of the marina for decades', fall: 'The Fisherman watched every boat come home. Now he\'s green, he\'s tagged, and the base is cracked through.', wake: 'The tarp comes off. The Fisherman catches the light, bronze again, still watching the river.', plaque: 'For everyone who worked the river. Restored by Riverside.' },
  { kind: 'whistle', head: 'The Shift Whistle Sounds Again',  name: 'the shift whistle', short: 'whistle', dx: 1, dy: 4.5, who: 'Irene Szabo', whoRole: 'Retired millwright, three generations at the mills', fall: 'That whistle called every shift at the mills. When the last mill closed they let it rust on its post.', wake: 'A hiss, a crack, and the whistle sounds over the yards. Half the crowd puts a hand on their heart.', plaque: 'It called the shifts from 1922. The Park answers it again.' },
  { kind: 'justice', head: 'Lady Justice Gets Her Scales Back',  name: 'Lady Justice', short: 'statue', dx: 1, dy: 4.5, who: 'Bernadette Oyelaran', whoRole: 'Retired courthouse bailiff', fall: 'She lost her scales in a storm and nobody put them back. A courthouse with no scales out front, and nobody blinks.', wake: 'The tarp slides off Lady Justice. Her new scales catch the sun and hang level.', plaque: 'Erected 1952. Her scales were restored by Justice Row.' }];

// ------------------------------------------------------------------ state
const R = (did) => { const Z = X(); return (Z.d[did] = Z.d[did] || { st: 0 }); };
export function spot(W) { W = W || pc().W; if (!W || !W.promenade || !LM[W.did]) return null; if (W._c32 && W._c32.W === W) return W._c32; const L = LM[W.did]; return (W._c32 = { W, x: W.promenade.x + L.dx, y: W.promenade.y + L.dy, prom: W.promenade.name, L }); }
const gate = (did) => { const S = H.S; return !!((S.lmSeen || {})[did]) && ((S.stat || {}).shifts || 0) >= 4; };
// the step waiting at the fence right now, if any: 'ask' | 'rally' | 'work' | 'ribbon' | null
export function pending(did) { const Z = X(), r = R(did), sh = shNow(); if (Z.cur != null && Z.cur !== did) return null;
  if (r.st === 0) return gate(did) && (r.again == null || sh >= r.again) ? 'ask' : null;
  if (r.st === 1) return sh > r.sh ? 'rally' : null;
  if (r.st === 2) return sh > (r.wsh == null ? -1 : r.wsh) ? 'work' : null;
  if (r.st === 3) return sh >= r.open ? 'ribbon' : null; return null; }

// ------------------------------------------------------------------ the people
const cast = (did) => { const [A, B] = GROUPS[did], L = LM[did], p = pc(), say = (id, o) => (p.sayAs ? p.sayAs(id, o) : 'narr');
  return { A, B, L, a: say('grp' + did + 'a', { name: A.rep, icon: A.icon, role: A.name }), b: say('grp' + did + 'b', { name: B.rep, icon: B.icon, role: B.name }), w: say('c32w' + did, { name: L.who, icon: '🏛', role: L.whoRole }) }; };
const first = (n) => n.replace(/^(Attorney|Mr\.|Mrs\.|Ms\.|Dr\.|Captain)\s+/, '').split(' ')[0];
const last = (n) => n.split(' ').pop();
const ts = (did, mood, extra) => { const { A, B, L } = cast(did), sp = spot(); return { kind: 'street', place: sp ? sp.prom : 'the promenade', mood, cast: Object.assign({ ['c32w' + did]: { name: L.who, want: L.name + ' back the way it was', fear: 'that it gets torn out instead', hides: 'an old postcard of it in a coat pocket' } }, extra ? { ['grp' + did + 'a']: { name: A.rep, want: A.wants, fear: 'being ignored', hides: 'that they need the other group' }, ['grp' + did + 'b']: { name: B.rep, want: B.wants, fear: 'being talked over', hides: 'that they need the other group' } } : {}) }; };
const talk = (L, done, kick, t) => { const p = pc(); if (!p.dialogue) return; p.dialogue(L, () => { try { done && done(); } catch (e) {} }, { kicker: kick, ts: t }); };
const kick = (did, what) => 'RESTORE A LANDMARK · ' + LM[did].name.toUpperCase() + ' · ' + what;

// 1. the fence: someone who remembers it
export function askTalk(did) { const { A, B, L, w } = cast(did), r = R(did), lm = LANDMARKS[did] || { name: 'the station' }, sh = shNow(); r.again = sh + 1; H.saveS();
  const start = () => { r.st = 1; r.sh = sh; X().cur = did; H.stat('lmStep'); ok(); H.beep(587, .07, 'triangle', .035); setTimeout(() => H.beep(784, .1, 'triangle', .035), 90); H.saveS(); };
  const later = () => { r.again = sh + 3; H.saveS(); };
  talk([['narr', 'Chain-link around ' + L.name + '. A hand-lettered sign is wired to the fence. Someone is fixing it back up.'],
    [w, 'Every postcard of ' + dn(did) + ' had two things on it. ' + cap(lm.name) + ', and this.'], [w, L.fall],
    ['choice', shuf([{ t: 'Bring both community groups in on it, together', fx: start, reply: [[w, 'Both of them? They haven\'t agreed on anything in a decade. Try.'], ['narr', A.rep + ' of the ' + A.name + ' and ' + B.rep + ' of the ' + B.name + '. You\'ll ask them both here next shift.']] },
      { t: 'File a repair request with Public Works for it', fx: later, reply: [[w, 'There are three of those in a drawer at City Hall already.'], ['narr', 'The request goes in. It joins the others.']] },
      { t: 'Post an extra patrol here at night to stop scrappers', fx: later, reply: [[w, 'Guarding a broken thing just keeps it broken.'], ['narr', 'A patrol keeps it from getting worse. It doesn\'t make it any better.']] }]), 'What do you do about it?']],
  null, kick(did, 'THE FENCE'), ts(did, 'wistful')); }

// 2. the rally: both reps at the fence
export function rallyTalk(did) { const { A, B, L, a, b, w } = cast(did), r = R(did), g = grp(did), sh = shNow();
  const go = () => { const cold = [g.v[0] < 40, g.v[1] < 40]; r.st = 2; r.n = 0; r.need = 3 + (cold[0] ? 1 : 0) + (cold[1] ? 1 : 0); r.wsh = sh; r.used = []; moveG(did, 2, 2); H.stat('lmStep'); H.stat('lmRally'); ok(); H.beep(660, .07, 'triangle', .035); setTimeout(() => H.beep(880, .1, 'triangle', .035), 90); H.saveS(); };
  const split = { t: 'Split it: money from ' + A.short + ', hands from ' + B.short, fx: go, reply: [[a, 'We can raise it. Plenty of people around here owe this place something.'], [b, 'And we\'ll bring the hands. Saturdays, after work, whenever.'], [w, 'Well. Look at that.']] };
  const lean = g.v[0] < 40 ? [[a, 'We\'ll send who we can. Some of ours aren\'t sure about you yet.']] : g.v[1] < 40 ? [[b, 'We\'ll send who we can. Some of ours aren\'t sure about you yet.']] : [];
  split.reply = split.reply.concat(lean, [['narr', 'Scaffolding goes up next shift. ' + (g.v[0] < 40 || g.v[1] < 40 ? 'With fewer hands it\'ll take a few more work days.' : 'Three good work days should do it.')]]);
  talk([['narr', A.rep + ' and ' + B.rep + ' are both at the fence. That alone is news on this street.'],
    [a, cap(A.short) + ' can raise money. We know who to ask, and how to ask.'], [b, 'And we can bring people. Folks will come out for this, ' + first(A.rep) + '.'], [a, 'So who runs it?'],
    ['choice', shuf([split,
      { t: 'Let ' + A.short + ' run all of it; they have the budget', fx: () => { moveG(did, 1, -3); r.sh = sh; H.saveS(); }, reply: [[b, 'Then you don\'t need us.'], ['narr', B.rep + ' walks off. Try again next shift, with both of them.']] },
      { t: 'Hold off until the city puts it in next year\'s budget', fx: () => { r.sh = sh; H.saveS(); }, reply: [[a, 'It\'s been on the city\'s list since before you joined.'], ['narr', 'Nobody moves. The fence stays where it is.']] }]), 'Who runs the restoration?']],
  null, kick(did, 'THE GROUPS'), ts(did, 'guarded', 1)); }

// 3. a work day: one moment each, never the same one twice in a project
const WORK = [
  { id: 'ladder', narr: 'A volunteer is up a ladder at the top of the {short}, scraping old paint. Nobody is holding the bottom.', line: 'I do this for a living, officer. The ladder\'s fine.', o: [
    ['Foot the ladder and get a second volunteer on it', 1, 'Fine. It is steadier, I\'ll give you that.'], ['Let him finish; he knows his trade better than you', -1, '@The ladder skids on the pavers. He catches himself, but the crew packs it in for the day.'], ['Order him down until a lift can be rented for it', 0, '@He climbs down. The scraping waits on a rental nobody budgeted.']] },
  { id: 'kid', narr: 'A kid with a paint roller keeps backing toward the curb to admire the work. Cars pass a few feet away.', line: 'He\'s fine. He\'s having the time of his life.', o: [
    ['Walk him back and set cones along the curb side', 1, 'Cones. Good. I didn\'t even see the cars.'], ['Call out to him from here to watch for the cars', -1, '@He turns to hear you and steps closer to the road. A horn. Everyone stops working.'], ['Send him home; a work site is no place for a kid', 0, 'He\'ll remember that. And not fondly.']] },
  { id: 'brass', narr: 'A man in a pickup pulls up with a bed full of old brass: plaques, door handles, a bell clapper.', line: 'For the restoration. Cash, no questions. Half what the foundry charges.', o: [
    ['Check where it came from against the stolen-metal list', 1, '@Two plaques are off the cemetery gate. You log them, and he drives off without the rest.'], ['Take it; it saves the groups half their budget', -2, '@A week later the plaques turn up in the Gazette: stolen from the cemetery gate.'], ['Wave him off without asking where it came from', 0, '@He drives off. Whatever he was selling ends up somewhere else.']] },
  { id: 'donor', narr: 'A local businessman wrote the biggest check. He wants his company on the top line of the plaque.', line: 'Fair is fair. I paid for the top line.', o: [
    ['Thank him; the plaque lists everyone who gave, same size', 1, 'Same size. Fine. My mother would say the same.'], ['Promise him the top line so the money keeps coming', -2, '@The other donors hear about it by lunch. The groups go quiet on you.'], ['Leave the plaque for the two groups to settle', 0, '@They argue it for an hour and settle on alphabetical.']] },
  { id: 'paint', narr: 'The two reps are arguing over the paint: the original colors, or something brighter for today.', line: 'Brighter brings people in. Nobody comes to see faded.', o: [
    ['Match the original from the old photos at the library', 1, 'The library has the photos? Then that settles it.'], ['Pick a color yourself so the argument ends today', -1, '@Neither rep likes your color. Both of them tell the Gazette so.'], ['Put it to a vote of everyone on the crew today', 0, '@The vote splits down the middle. The original wins by one.']] },
  { id: 'tag', narr: 'Overnight someone tagged the fresh primer on the base. The crew wants to paint over it before anyone sees.', line: 'Give me ten minutes and a can of primer. Gone.', o: [
    ['Photograph it with a scale and log it, then paint', 1, 'Logged? Good. Maybe they\'ll catch whoever keeps doing this.'], ['Paint over it now before the reps come by and see', -1, '@It\'s gone. So is any way to match it to the crew who did it. It\'s back the next morning.'], ['Leave it up until somebody owns up to doing it', 0, '@Nobody owns up. The crew paints around it and loses an hour.']] }];
export function workTalk(did) { const { A, B, L, a, b, w } = cast(did), r = R(did), sh = shNow(), left = WORK.filter((k) => (r.used || []).indexOf(k.id) < 0), K = (left.length ? left : WORK)[Math.floor(Math.random() * (left.length || WORK.length))];
  r.wsh = sh; (r.used = r.used || []).push(K.id); H.saveS();
  const p = pc(), vol = p.sayAs ? p.sayAs('c32v', { name: K.id === 'brass' ? 'A man with a pickup' : K.id === 'donor' ? 'A donor' : 'A volunteer', icon: K.id === 'paint' ? A.icon : '🔨', role: 'At the work day' }) : 'narr', who = K.id === 'paint' ? a : vol;
  const res = (v) => () => { const S = H.S; if (v >= 0) r.n = (r.n || 0) + 1; if (v === 1) { moveG(did, 1, 1); H.award(10, 'A good work day on ' + L.name); fly(); ok(); H.beep(660, .06, 'triangle', .03); setTimeout(() => H.beep(990, .09, 'triangle', .03), 80); }
    if (v === -2) { moveG(did, -3, -3); r.n = (r.n || 0) + 1; if (K.id === 'brass') gaz('Stolen Brass Turns Up at Restoration', 'Plaques taken from the cemetery gate were sold to volunteers restoring ' + L.name + '. The groups have returned them.'); try { H.PREM.buzz('bad'); } catch (e) {} }
    if (v === -1) { moveG(did, -1, -1); try { H.PREM.buzz('bad'); } catch (e) {} }
    if (K.id === 'tag' && v === 1) { S.stat = S.stat || {}; S.stat.tagLog = (S.stat.tagLog || 0) + 1; } /* a logged tag counts with the graffiti log (city30.js, item 193) */
    H.stat('lmStep'); H.stat('lmWork'); if (r.n >= r.need) { r.st = 3; r.open = sh + 1; beat(() => radio(A.rep, 'Last coat\'s on. We open ' + L.name + ' next shift, and we want you there. Both of us do.'), { any: true, after: 6, key: 'c32o' }); } H.saveS(); };
  const reply = (t) => [t.charAt(0) === '@' ? ['narr', t.slice(1)] : [who, t]];
  talk([['narr', 'Work day ' + ((r.n || 0) + 1) + ' of ' + r.need + ' at ' + L.name + '. ' + K.narr.replace('{short}', L.short)], [who, K.line],
    ['choice', shuf(K.o.map((o) => ({ t: o[0], fx: res(o[1]), reply: reply(o[2]) }))), 'What do you do?']],
  null, kick(did, 'WORK DAY'), ts(did, 'busy', 1)); }

// 4. the reopening: a city event in the district (events.js), then the ribbon
const TASKS = [['👥', 'Ribbon crowd', 'People are pressing up to the ribbon line for a photo. A stroller is caught in the middle.', [['Open a second viewing spot and keep a lane clear', 1], ['Order everyone back behind the ribbon line, now', 0], ['Let them push in; it\'s a celebration after all', 0]]],
  ['🧒', 'Lost child', 'A boy in a paper crown has lost his grandmother in the crowd.', [['Stay with him, get her description and radio it', 1], ['Point him toward the stage and the microphone', 0], ['Walk the whole crowd with him, looking for her', 0]]],
  ['🚗', 'Car on the walk', 'A driver has pulled onto the promenade to unload folding chairs.', [['Help unload fast, then guide the car back off', 1], ['Write a ticket and leave the chairs where they are', 0], ['Let him stay parked there; it\'s for the event', 0]]]];
function eventOn(did) { const r = R(did), L = LM[did]; if (r.st !== 3 || shNow() < r.open || EVL.some((e) => e.id === 'c32' && e.did === did)) return; const W = pc().W, sp = W && W.did === did ? spot(W) : null;
  const E = { id: 'c32', did, name: 'Reopening of ' + L.name, icon: '🎉', blurb: cap(L.name) + ' reopens on ' + (sp ? sp.prom : 'the promenade') + ' after a season of work by both community groups.', at: sp ? [sp.x, sp.y] : [0, 0], tasks: TASKS, left: TASKS.slice(),
    done: (good) => { if (good) moveG(did, 1, 1); H.stat('lmTask'); H.saveS(); } };
  EVL.push(E); if (sp) { try { EVL.spawn && EVL.spawn(); } catch (e) {} }
  if (!r.told) { r.told = 1; H.saveS(); beat(() => radio('Dispatch', 'Reopening of ' + L.name + ' on ' + (sp ? sp.prom : 'the promenade') + ' this shift. Both groups asked for you by name.'), { any: true, after: 10, key: 'c32e' }); } }
function eventOff() { for (let i = EVL.length - 1; i >= 0; i--) { const e = EVL[i]; if (e.id === 'c32' && R(e.did).st === 4) EVL.splice(i, 1); } try { EVL.spawn && EVL.spawn(); } catch (e) {} }
export function ribbonTalk(did) { const { A, B, L, a, b, w } = cast(did), r = R(did);
  const end = (how) => () => { const S = H.S; r.st = 4; r.at = shNow(); r.how = how; X().cur = null; const good = how !== 'me'; moveG(did, good ? 3 : 1, good ? 3 : 1); S.trust = S.trust || {}; S.trust[did] = clamp((S.trust[did] == null ? 50 : S.trust[did]) + (good ? 3 : 1)); const sp = spot(); if (sp) bump(did, blk(sp.x, sp.y), 2);
    H.stat('lmStep'); H.stat('lmRestored'); gaz(L.head, 'A season of Saturdays by the ' + A.name + ' and the ' + B.name + '. ' + L.plaque); H.saveS(); };
  talk([['narr', 'Folding chairs, a ribbon across the promenade, and what looks like half of ' + dn(did) + '.'],
    [a, 'You got the two of us on one stage. Nobody else managed that.'], [b, 'Don\'t let it go to your head. But yes.'], [w, 'I brought the old postcard. Look. Same spot, same everything.'],
    ['choice', shuf([{ t: L.who + ' cuts it; they never stopped asking', fx: end('who'), reply: [[w, 'Me? Oh. Oh, all right. Hold my postcard.'], ['narr', L.wake]] },
      { t: 'Both reps cut it together, one pair of scissors', fx: end('both'), reply: [[a, 'Together, then.'], [b, 'Watch your fingers, ' + first(A.rep) + '.'], ['narr', L.wake]] },
      { t: 'You cut it yourself; you ran the whole project', fx: end('me'), reply: [['narr', 'The scissors work. The applause is polite.'], [w, 'Well. It\'s open. That\'s what matters.'], ['narr', L.wake]] }]), 'Who cuts the ribbon?']],
  () => { eventOff(); sting('reopen'); wakeSfx(LM[did].kind); const good = r.how !== 'me'; beat(() => { H.award(good ? 60 : 30, 'Restored ' + L.name); fly(); ok(); radio(A.rep, good ? 'Officer. People are taking pictures of it again. Thank you.' : 'It\'s open. People will remember who did the work.'); }, { pay: true, any: true, after: 2, key: 'c32r' }); },
  kick(did, 'THE REOPENING'), ts(did, 'proud', 1)); }
function wakeSfx(kind) { const b = (f, d, t, v, w) => setTimeout(() => H.beep(f, d, t || 'triangle', v || .04), w || 0);
  if (kind === 'clock') [0, 700, 1400].forEach((w) => b(523, .5, 'sine', .05, w)); else if (kind === 'bell') [0, 600, 1200].forEach((w) => { b(392, .7, 'sine', .05, w); b(784, .4, 'sine', .02, w); });
  else if (kind === 'whistle') { b(740, 1.1, 'sawtooth', .02); b(988, 1.1, 'triangle', .03); } else [0, 120, 240].forEach((w, i) => b([523, 659, 784][i], .3, 'triangle', .04, w)); }

// ------------------------------------------------------------------ the street: worn, fenced, scaffolded, restored
const C = {
  clock: { worn: ['#4a5148', '#626b5f', '#8a6a3a', '#a8aaa0'], neu: ['#1f5d4a', '#2f7d64', '#f5b800', '#fff7e0'] },
  bell: { worn: ['#6e6a62', '#857f74', '#5f8f7e', '#4b7364'], neu: ['#8f2f23', '#b4473a', '#c8913a', '#f0c060'] },
  fisher: { worn: ['#334a40', '#4d6b5e', '#8d8a80', '#a29f94'], neu: ['#6e4a22', '#a8743a', '#e2dccd', '#d9a45a'] },
  whistle: { worn: ['#5a3a26', '#7a4a2c', '#8d8a80', '#a29f94'], neu: ['#8a6a1e', '#d4a640', '#5b6470', '#f3d27a'] },
  justice: { worn: ['#334a40', '#4d6b5e', '#8d8a80', '#a29f94'], neu: ['#6e4a22', '#a8743a', '#e2dccd', '#d9a45a'] } };
const INK = 'rgba(12,16,28,.55)';
function paint(g, kind, worn) { const [dk, lt, a2, a3] = C[kind][worn ? 'worn' : 'neu']; g.lineWidth = 1; g.strokeStyle = INK; g.lineJoin = 'round';
  const box = (x, y, w, h, f) => { g.fillStyle = f; g.fillRect(x, y, w, h); g.strokeRect(x + .5, y + .5, w - 1, h - 1); };
  const poly = (pts, f) => { g.fillStyle = f; g.beginPath(); g.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); g.closePath(); g.fill(); g.stroke(); };
  if (kind === 'clock') { poly([14, 66, 26, 66, 24, 58, 16, 58], dk); box(18, 22, 4, 37, dk); g.fillStyle = lt; g.fillRect(18.5, 23, 1.5, 35); /* the light from the upper left */
    box(12, 7, 16, 16, dk); g.fillStyle = lt; g.fillRect(12.5, 7.5, 3, 15); g.fillStyle = a3; g.beginPath(); g.arc(20, 15, 5.4, 0, 7); g.fill(); g.stroke(); g.fillStyle = a2; g.fillRect(19, 2, 2, 5); poly([17, 7, 20, 2, 23, 7], a2);
    g.strokeStyle = '#1f2937'; g.beginPath(); if (worn) { g.moveTo(20, 15); g.lineTo(17.5, 18); g.moveTo(20, 15); g.lineTo(21.6, 18.6); } else { g.moveTo(20, 15); g.lineTo(20, 11); g.moveTo(20, 15); g.lineTo(23, 15); } g.stroke();
    if (worn) { g.strokeStyle = '#6b6f68'; g.beginPath(); g.moveTo(16, 12); g.lineTo(19, 15); g.lineTo(18, 19); g.stroke(); g.fillStyle = '#8a5a3a'; g.fillRect(19, 34, 2, 3); g.fillRect(20, 47, 2, 2); } else { g.fillStyle = a2; g.fillRect(17, 56, 6, 1.5); } }
  else if (kind === 'bell') { poly([9, 66, 12, 66, 19, 16, 17, 16], dk); poly([28, 66, 31, 66, 23, 16, 21, 16], dk); box(7, 13, 26, 5, dk); g.fillStyle = lt; g.fillRect(7.5, 13.5, 25, 1.5);
    poly([16, 22, 24, 22, 27, 38, 13, 38], a2); g.fillStyle = a3; g.fillRect(16.5, 24, 2, 12); g.fillStyle = '#1f2937'; g.fillRect(19, 37, 2, 2.5); box(19, 18, 2, 4, '#2b2f36');
    if (!worn) { g.strokeStyle = '#e8dcc0'; g.beginPath(); g.moveTo(26, 28); g.quadraticCurveTo(29, 46, 27, 60); g.stroke(); } else { g.strokeStyle = '#3f3a33'; g.beginPath(); g.moveTo(10, 40); g.lineTo(13, 44); g.stroke(); } }
  else if (kind === 'fisher' || kind === 'justice') { poly([11, 48, 29, 48, 29, 66, 11, 66], a2); g.fillStyle = a3; g.fillRect(11.5, 48.5, 17, 2.5); g.fillStyle = worn ? '#6b6f68' : '#f5b800'; g.fillRect(16, 55, 8, 4); /* the plaque */
    poly([15, 48, 25, 48, 24, 24, 16, 24], dk); g.fillStyle = lt; g.fillRect(16, 25, 2.5, 22); g.fillStyle = lt; g.beginPath(); g.arc(20, 19, 4, 0, 7); g.fill(); g.stroke();
    if (kind === 'fisher') { poly([14.5, 16.5, 25.5, 16.5, 23, 14, 17, 14], dk); g.strokeStyle = '#2b2f36'; g.beginPath(); g.moveTo(24, 31); g.lineTo(34, 6); g.stroke(); g.strokeStyle = INK; poly([11, 36, 16, 33, 16, 42, 12, 42], lt); }
    else { g.strokeStyle = dk; g.lineWidth = 1.5; g.beginPath(); g.moveTo(16, 28); g.lineTo(11, 12); g.stroke(); g.lineWidth = 1; g.strokeStyle = INK;
      if (!worn) { g.fillStyle = a3; g.fillRect(6, 11, 10, 1.2); g.beginPath(); g.moveTo(7, 12); g.lineTo(5, 16); g.lineTo(9, 16); g.closePath(); g.fill(); g.beginPath(); g.moveTo(15, 12); g.lineTo(13, 16); g.lineTo(17, 16); g.closePath(); g.fill(); }
      g.strokeStyle = '#c9ced4'; g.beginPath(); g.moveTo(25, 30); g.lineTo(27, 46); g.stroke(); g.strokeStyle = INK; }
    if (worn) { g.strokeStyle = '#5a5850'; g.beginPath(); g.moveTo(14, 66); g.lineTo(17, 58); g.lineTo(15, 52); g.stroke(); g.strokeStyle = '#e0559b'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(21, 62); g.quadraticCurveTo(24, 58, 26, 63); g.quadraticCurveTo(27, 60, 28, 61); g.stroke(); g.lineWidth = 1; } }
  else if (kind === 'whistle') { poly([15, 66, 25, 66, 23, 62, 17, 62], a2); box(18.5, 20, 3, 43, a2); g.fillStyle = a3; g.fillRect(19, 21, 1, 41);
    box(15, 10, 10, 11, dk); g.fillStyle = lt; g.fillRect(15.5, 10.5, 3, 10); poly([15, 10, 20, 4, 25, 10], lt); g.fillStyle = '#1f2937'; g.fillRect(16, 14, 8, 1.4);
    g.strokeStyle = '#2b2f36'; g.beginPath(); g.moveTo(25, 16); g.lineTo(31, 22); g.stroke(); if (worn) { g.fillStyle = '#8a5a3a'; g.fillRect(17, 12, 2, 3); g.fillRect(21, 17, 3, 2); g.fillRect(19, 40, 2, 3); } } }
function fence(g, front) { g.strokeStyle = '#8d949b'; g.lineWidth = 1; const pts = front ? [[3, 60], [20, 69], [37, 60]] : [[3, 60], [20, 51], [37, 60]];
  for (let k = 0; k < 2; k++) { g.beginPath(); g.moveTo(pts[0][0], pts[0][1] - 4 - k * 6); g.lineTo(pts[1][0], pts[1][1] - 4 - k * 6); g.lineTo(pts[2][0], pts[2][1] - 4 - k * 6); g.stroke(); }
  g.fillStyle = 'rgba(141,148,155,.18)'; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); g.lineTo(pts[1][0], pts[1][1]); g.lineTo(pts[2][0], pts[2][1]); g.lineTo(pts[2][0], pts[2][1] - 11); g.lineTo(pts[1][0], pts[1][1] - 11); g.lineTo(pts[0][0], pts[0][1] - 11); g.closePath(); g.fill();
  g.fillStyle = '#5b6470'; pts.forEach(([x, y]) => g.fillRect(x - .7, y - 13, 1.4, 13)); if (front) { g.fillStyle = '#b91c1c'; g.fillRect(14, 57, 9, 5); g.fillStyle = '#fff'; g.fillRect(15.5, 59, 6, 1); g.strokeStyle = INK; g.strokeRect(14.5, 57.5, 8, 4); } }
function scaffold(g, n, need, back) { g.strokeStyle = '#9aa1a8'; g.lineWidth = 1.2; const posts = back ? [[6, 58], [34, 58]] : [[8, 64], [32, 64]];
  posts.forEach(([x, y]) => { g.beginPath(); g.moveTo(x, y); g.lineTo(x, 4); g.stroke(); }); if (back) return; g.lineWidth = 1;
  const lv = Math.min(4, 1 + Math.round(3 * n / Math.max(1, need))); for (let i = 0; i < lv; i++) { const y = 54 - i * 13; g.fillStyle = '#a0723f'; g.fillRect(6, y, 28, 2.4); g.strokeStyle = INK; g.strokeRect(6.5, y + .5, 27, 1.6); }
  g.fillStyle = 'rgba(44,90,160,.55)'; const top = 66 - (need - n) * 12; if (n < need) g.fillRect(9, Math.max(10, top), 22, 66 - Math.max(10, top) - 2); /* the tarp still over what's left to do */
  g.fillStyle = '#f97316'; g.beginPath(); g.moveTo(2, 66); g.lineTo(4, 60); g.lineTo(6, 66); g.closePath(); g.fill(); }
// done and waiting for its ribbon: a sheet over it, tied at the foot, and the ribbon across the front
function veil(g) { g.fillStyle = '#2c5aa0'; g.strokeStyle = INK; g.beginPath(); g.moveTo(14, 6); g.quadraticCurveTo(20, 0, 26, 6); g.lineTo(31, 62); g.lineTo(9, 62); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#3f74c4'; g.beginPath(); g.moveTo(15, 7); g.lineTo(18, 7); g.lineTo(15, 61); g.lineTo(11, 61); g.closePath(); g.fill(); /* the lit side, upper left */ g.strokeStyle = 'rgba(12,16,28,.3)'; g.beginPath(); g.moveTo(22, 10); g.lineTo(24, 60); g.moveTo(27, 22); g.lineTo(28, 60); g.stroke();
  g.fillStyle = '#d22d3d'; g.fillRect(2, 56, 36, 2.2); g.beginPath(); g.moveTo(20, 57); g.lineTo(16, 64); g.lineTo(18.5, 64); g.lineTo(20, 59); g.lineTo(21.5, 64); g.lineTo(24, 64); g.closePath(); g.fill(); }
function flowers(g) { g.fillStyle = '#3f7d3a'; g.beginPath(); g.ellipse(20, 66, 17, 5, 0, 0, 7); g.fill(); g.strokeStyle = INK; g.stroke(); const cs = ['#f472b6', '#fde68a', '#f87171', '#c4b5fd', '#fff'];
  for (let i = 0; i < 14; i++) { const a = i * 2.39, rx = Math.cos(a) * (6 + (i % 3) * 3.5), ry = Math.sin(a) * (1.6 + (i % 3)); g.fillStyle = cs[i % cs.length]; g.fillRect(20 + rx - .8, 66 + ry - .8, 1.6, 1.6); } }
function bunting(g) { g.strokeStyle = '#5b6470'; g.beginPath(); g.moveTo(1, 66); g.lineTo(1, 22); g.moveTo(39, 66); g.lineTo(39, 22); g.stroke(); g.strokeStyle = '#e5e7eb'; g.beginPath(); g.moveTo(1, 23); g.quadraticCurveTo(20, 32, 39, 23); g.stroke();
  const cs = ['#d22d3d', '#f5b800', '#2c5aa0', '#1f7a5a']; for (let i = 1; i < 8; i++) { const t = i / 8, x = 1 + 38 * t, y = 23 + 18 * t * (1 - t); g.fillStyle = cs[i % 4]; g.beginPath(); g.moveTo(x - 2, y); g.lineTo(x + 2, y); g.lineTo(x, y + 4); g.closePath(); g.fill(); } }
const SPR = new Map(), SC = 1.6; // the sprite is laid out in a 40 x 72 box and drawn 1.6 times that
export function sprite(kind, st, n, need, party) { const key = kind + st + '|' + n + '|' + need + '|' + (party ? 1 : 0) + '|' + RES; let c = SPR.get(key); if (c) return c; if (SPR.size > 24) SPR.clear();
  const [cv, g] = hiCanvas(40, 72, RES * SC); /* painted at the size it's drawn: a landmark stands taller than a lamp post */ if (st < 2) { fence(g, false); paint(g, kind, true); fence(g, true); } else if (st < 3) { scaffold(g, n, need, true); paint(g, kind, n < need); scaffold(g, n, need, false); } else if (st === 3) { if (party) bunting(g); veil(g); } else { flowers(g); paint(g, kind, false); if (party) bunting(g); }
  SPR.set(key, cv); return cv; }
let GLOW = null; const glow = () => { if (GLOW) return GLOW; const c = document.createElement('canvas'); c.width = 96; c.height = 48; const g = c.getContext('2d'), r = g.createRadialGradient(48, 24, 2, 48, 24, 46); r.addColorStop(0, 'rgba(253,224,150,.5)'); r.addColorStop(1, 'rgba(253,224,150,0)'); g.setTransform(1, 0, 0, .5, 0, 12); g.fillStyle = r; g.beginPath(); g.arc(48, 24, 46, 0, 7); g.fill(); return (GLOW = c); };
const night = () => { try { const h = pc().hourNow ? pc().hourNow() : 12; return h >= 19 || h < 6; } catch (e) { return false; } };
const IT = { d: 0, sx: 0, sy: 0, spr: null, glow: false, f: null }; let CTX = null;
IT.f = () => { const c = IT.spr; if (IT.glow) { const g = glow(); CTX.save(); CTX.globalCompositeOperation = 'lighter'; CTX.drawImage(g, IT.sx - 72, IT.sy - 38, 144, 72); CTX.restore(); } CTX.drawImage(c, IT.sx - 20 * SC, IT.sy - 66 * SC, 40 * SC, 72 * SC); };
let NT = 0, NIGHT = false;
function draw(list, vis, ctx, now) { const p = pc(); if (!H || p.inside || !p.P || !p.W) return; const sp = spot(p.W); if (!sp) return; if (Math.abs(sp.x - p.P.x) + Math.abs(sp.y - p.P.y) > 34) return; const [sx, sy] = iso(sp.x, sp.y); if (!vis(sx, sy)) return;
  const r = R(p.W.did); if (now - NT > 2000) { NT = now; NIGHT = night(); } const st = r.st || 0; CTX = ctx; IT.d = sp.x + sp.y + .5; IT.sx = sx; IT.sy = sy; IT.spr = sprite(sp.L.kind, st, r.n || 0, r.need || 3, st === 3 || (st === 4 && r.at === shNow())); IT.glow = st === 4 && NIGHT; list.push(IT); }

// tap it: the waiting step, or where it stands
export function act(did) { const k = pending(did); if (k === 'ask') return askTalk(did); if (k === 'rally') return rallyTalk(did); if (k === 'work') return workTalk(did); if (k === 'ribbon') return ribbonTalk(did);
  const r = R(did), L = LM[did], [A, B] = GROUPS[did], cs = H.S.cs || 'you', t = r.st === 4 ? cap(L.name) + '. "' + L.plaque + '" Below it: the ' + A.name + ', the ' + B.name + ', and ' + cs + '.' : r.st === 3 ? cap(L.name) + ' is done under the tarp. It reopens next shift.' : r.st === 2 ? cap(L.name) + ': ' + (r.n || 0) + ' of ' + r.need + ' work days done. The crew is back next shift.' : r.st === 1 ? 'You\'ve asked both groups to meet you here. They come next shift.' : cap(L.name) + ', fenced off. ' + (gate(did) ? 'Somebody keeps fixing the sign on the fence.' : 'It has seen better days.');
  try { (pc().caption || H.jot || (() => {}))('🏛 ' + t); } catch (e) {} try { H.PREM.buzz('tap'); } catch (e) {} H.beep(523, .05, 'triangle', .03); }
const CHIP = { ask: (L, did, sp) => '🏛 ' + cap(L.name) + ' on ' + sp.prom + ' is fenced off. Someone wants a word', rally: (L, did) => '🏛 ' + last(GROUPS[did][0].rep) + ' and ' + last(GROUPS[did][1].rep) + ' are waiting at ' + L.name, work: (L) => '🔨 Work day at ' + L.name + ': the volunteers are out', ribbon: (L) => '✂ ' + cap(L.name) + ' reopens. They\'re holding the ribbon for you' };
function tick() { const p = pc(), me = p.P, W = p.W; if (!H || !me || !W || p.inside || p.curCall || (p.streetFree && !p.streetFree(true)) || (typeof document !== 'undefined' && document.hidden)) return; const sp = spot(W); if (!sp) return; const did = W.did;
  eventOn(did); if (Math.hypot(sp.x - me.x, sp.y - me.y) > 3.5) return; const k = pending(did), r = R(did); if (!k || r.chip === k + shNow()) return; r.chip = k + shNow(); H.saveS();
  H.ackChip(CHIP[k](sp.L, did, sp), () => act(did)); } /* an answer to walking up to the fence, not a prompt on its own clock: ackChip keeps it to one chip at a time */
function onShift() { const did = didNow(); eventOff(); if (did != null) eventOn(did); const Z = X(); if (Z.cur != null) { const r = R(Z.cur); if (r.st === 3 && r.told && shNow() > r.open) { r.told = 0; H.saveS(); } } }

export function install(h) { H = h;
  const w = pc().WV && pc().WV(); if (w && w.on) w.on('shift', () => { try { onShift(); } catch (e) {} });
  XDRAW.push(draw);
  { const E0 = pc().EVT; if (E0 && !E0._c32) { const t0 = E0.tap; E0.tap = function (near, reach) { const p = pc(), sp = !p.inside && p.P && spot(p.W); if (sp && Math.hypot(sp.x - p.P.x, sp.y - p.P.y) < 14 && near(sp.x, sp.y - .4, 34)) { reach(sp.x, sp.y + 1, () => act(p.W.did)); return true; } return t0.call(this, near, reach); }; E0._c32 = 1; } }
  try { const did = didNow(); if (did != null) eventOn(did); } catch (e) {}
  import('./mates.js').then((m) => m.install(h)).catch(() => {}); /* Partners 252, 256, 268 (mech-u) */
  if (!TK) TK = setInterval(() => { try { tick(); } catch (e) {} }, 3000);
  Object.assign(MB, { c32: { X, R, LM, spot, pending, askTalk, rallyTalk, workTalk, ribbonTalk, act, sprite, tick, onShift, eventOn, eventOff, WORK } });
  return MB.c32; }

// Satisfaction 6 (Mech-AJ): a twist slot on every repeated call. The third noise complaint shouldn't play like the
// first: when a kind of call comes back (repeatcall.js counts them, c.rptN), its scene gets one beat it didn't have
// before, a twist the player hasn't met on that kind of call yet: a knife clipped in a pocket, a name that doesn't
// match the license, a kid in the back room nobody mentioned, a dog behind the door, a diabetic going low, a neighbor
// on a balcony who saw it, a warrant hit that still has to be confirmed. It is a scene beat with its own choice, written
// on the call's own conversation state (talkstate.js, through callplay.js's kit): it names the call's own people, never
// a twist the scene's truth already is (no second hidden kid), and one that fits the place (no dog in a store).
// Handled right, the twist shows in the world in the scene (the knife on the hood, the boy coming out with his
// tablet), counts as a good choice in the scene's outcome, and the pay comes after the talk closes: a spark from the
// call's spot to the RP meter, a witness's lead in the case file, and the album keeps the moment with the twist in its
// caption (watchlog.js reads c.twWhy). Handled wrong, the scene shows what that cost, and nothing pays.
// Loop: take a call -> choose how to handle it (a repeat is never the same call twice). Reads repeatcall.js (c.rptN),
// the scene and its cast (callplay.js K); feeds the scene's outcome, the RP meter, the case file (CASE.note) and the
// album. Save: S.twS { kind of call: [twists seen] } (cap 60), S.twL (the last twist, so two calls in a row differ).
// Cheap: one pass over seven rows, once per repeated call.
import { MB, whenFree } from './mechb.js';
const pc = () => globalThis.__pc || {};
const HARD = /^(gunpublic|active|barricade|range|line|officer|shots|unsecured)$/; /* calls whose whole point is already the danger */
const KIDS = /\b(kid|child|son|daughter|baby|boy|girl|toddler|nine-year-old|teen)\b/i, MEDS = /diabet|sugar|insulin|seizure|medical|overdose|\bod\b/i;
const HOME = /house|apart|home|duplex|condo|trailer/i;
const atStation = (c) => /^(hq|academy)$/.test(c.kind || '') || /cruiser|roll-?out|patrol car|roll call|\brange\b|academy/i.test((c.title || '') + ' ' + (c.text || ''));
const CARE = /^(elder|medical|welfare|lostkid|od|seizure|fall|fell|heat|hotcar|kid|found|animal|raccoon|tree|sleep|shelter)$/; /* someone needing help: no false name, no warrant hit */
const away = (p) => !p || /on the phone|missing|patient|the person$|the child|apartment \d/i.test(p.role || ''); /* not standing in front of you with a license, or not able to answer */
const lives = (p) => !!p && !away(p) && /resident|host|owner|parent|family|tenant|homeowner/i.test(p.role || '');
const minor = (p) => !p || /kid|child|teen|student|boy|girl|juvenile|minor/i.test(p.role || '') || /,\s*\d{1,2}$/.test(p.name || '');
// each twist: fit(scene, truth, call, first person, second person); the beat's words, where {c} is the first person's
// first name and {o} the second's (callplay's own {C.he}/{O.he} pronouns work too); ok: what a right choice pays
export const TWISTS = [
  { id: 'blade', fit: (sc, T, c, A) => !T.gun && !minor(A) && !away(A) && !CARE.test(sc.id) && !/weapon|knife|gun|pistol/i.test(T.what || ''),
    narr: ['When {c} turns to point, a folding knife shows, clipped inside {C.his} front pocket.', 'As {c} talks, {C.he} hitches {C.his} jeans, and there is a knife clip on the pocket, the blade folded away.'],
    think: ['A knife, and {C.he} hasn\'t mentioned it. Probably for work. Probably.', 'Folded and clipped. Nobody\'s reached for it. Keep it that way.'],
    prompt: 'The knife in {c}\'s pocket.', opts: [
      { key: 'set', tone: 'c', good: 1, t: '"{c}, I see the knife. Set it on the hood while we talk."', reply: [['A', ['Oh. Yeah, sure. It\'s for boxes at work.', 'Right, sorry. Forgot I had it on.']], ['narr', 'The knife goes on the hood, closed, and stays there.']] },
      { key: 'grab', tone: 's', bad: 1, t: '"Hand me that knife. Slowly. Right now, please."', reply: [['narr', '{c} fumbles the knife out of the pocket, blade first, toward you, and for a second nobody is talking about the call anymore.'], ['A', 'Here. Here! Take it. Jeez.', { expr: 'angry' }]] },
      { key: 'skip', bad: 1, t: 'Leave it. {C.He} hasn\'t touched it, and the call matters more', reply: [['narr', 'The knife stays in the pocket, a foot from {C.his} hand, the whole time you talk.']] }],
    ok: 'You saw the knife and had it set down before it could matter.' },
  { id: 'name', fit: (sc, T, c, A, B) => !!B && B !== A && !minor(B) && !away(B) && !CARE.test(sc.id),
    narr: ['{o} gives a name. The license {O.he} hands over says something else.', 'The name {o} gives you and the name on {O.his} license don\'t match.'],
    think: ['Two names. One of them is a lie.', 'Somebody gives a false name for a reason. Find the reason.'],
    prompt: 'The name that doesn\'t match.', opts: [
      { key: 'ask', tone: 'c', good: 1, t: '"That\'s not the name on your license. What\'s your real one?"', reply: [['B', ['...It\'s the one on the license. I panicked. I owe a fine, and I thought you\'d take me in.', 'Okay. It\'s what the card says. I\'ve got an unpaid ticket and I got scared.'], { expr: 'worried' }], ['narr', 'The real name runs clean apart from the fine. The rest of the story holds up.']] },
      { key: 'cuff', tone: 's', bad: 1, t: '"Lying to me is a crime. Turn around, hands behind you."', reply: [['narr', '{o} goes stiff in the cuffs, and everyone else on scene stops talking to you.'], ['B', 'For a ticket? You\'re cuffing me over a ticket?', { expr: 'angry' }]] },
      { key: 'skip', bad: 1, t: 'Use the name {O.he} gave and write the report under it', reply: [['narr', 'The report goes in under a name that isn\'t {O.his}.']] }],
    ok: 'You caught the false name and got the real one, calmly.' },
  { id: 'kid', fit: (sc, T, c, A, B) => lives(B || A) && HOME.test(c.kind || c.where || '') && !sc.who.kid && !KIDS.test((T.what || '') + ' ' + (T.hides || '')),
    narr: ['From inside, a small cough. An upstairs curtain moves, and nobody has mentioned anyone else.', 'A pair of little sneakers sits by the front door. Nobody has said there\'s a kid home.'],
    think: ['Nobody said a kid was here.', 'Whoever is in there heard all of it.'],
    prompt: 'The kid nobody mentioned.', opts: [
      { key: 'check', tone: 'c', good: 1, t: '"Who else is home? I need to see everyone is okay."', reply: [['R', ['...My nephew. He\'s eight. He\'s been in his room the whole time.', 'My daughter. She\'s seven. I told her to stay in there.'], { expr: 'worried' }], ['narr', 'A kid in pajamas comes to the door holding a tablet, and waves. Fine. Listening, but fine.']] },
      { key: 'skip', bad: 1, t: 'Not your business. Stay on what you were called for', reply: [['narr', 'Nobody goes to look. Whoever is in there heard every word.']] },
      { key: 'out', tone: 's', bad: 1, t: '"Whoever\'s in there, come out and wait in the yard."', reply: [['narr', 'A little kid comes out in socks and stands alone in the yard, arms wrapped around a stuffed rabbit.']] }],
    ok: 'You found the kid nobody mentioned and made sure they were okay.' },
  { id: 'dog', fit: (sc, T, c, A, B) => lives(B || A) && HOME.test(c.kind || c.where || '') && !/dog|animal|raccoon|loose/i.test(sc.id + ' ' + (T.what || '')),
    narr: ['Behind the screen door, a big dog has stopped barking and gone very still, watching you.', 'A dog\'s chain rattles on the porch, and a low growl starts as you get to the steps.'],
    think: ['That dog is deciding about me.', 'Nobody said there was a dog. The dog has noticed.'],
    prompt: 'The dog at the door.', opts: [
      { key: 'away', tone: 'w', good: 1, t: '"Can you put the dog in another room before I come in?"', reply: [['R', ['Sure. He\'s all bark. Mostly. Come on, Duke.', 'Yeah, sorry. Bruno, room. Now.']], ['narr', 'A door closes somewhere inside, and the barking goes muffled.']] },
      { key: 'walk', bad: 1, t: 'Walk in slowly. Dogs can tell when you\'re calm', reply: [['narr', 'The dog lunges and hits the end of its chain a foot from your leg. Everyone is shouting now.']] },
      { key: 'spray', bad: 1, t: 'Hit the dog with pepper spray before it can move', reply: [['narr', 'The dog yelps and bolts. The owner is screaming at you, and nobody is talking about the call anymore.'], ['R', 'He didn\'t DO anything!', { expr: 'angry' }]] }],
    ok: 'You had the dog put away before you went in, and nobody got bitten.' },
  { id: 'low', fit: (sc, T, c, A) => !minor(A) && !away(A) && !MEDS.test(sc.id + ' ' + (T.what || '') + ' ' + (T.id || '')) && !/medical|elder|welfare/.test(sc.id),
    narr: ['{c} is sweating, and {C.his} hands have started to shake. There\'s a little sensor patch on the back of {C.his} arm.', '{c}\'s words start to slur, and {C.he} grips the railing. There\'s a glucose monitor on {C.his} arm.'],
    think: ['That\'s not nerves. That\'s blood sugar.', 'Slurring, sweating, a sensor on the arm. Diabetic, going low.'],
    prompt: '{c}\'s shaking hands.', opts: [
      { key: 'sugar', tone: 'w', good: 1, t: '"Are you diabetic? When did you last eat something?"', reply: [['A', ['Skipped lunch. I have... glucose tabs. In the car.', 'Yeah. Haven\'t eaten since this morning. Juice would. Yeah.'], { expr: 'worried' }], ['narr', 'Two glucose tabs and a few minutes on the step, and the color comes back into {c}\'s face.']] },
      { key: 'drunk', tone: 's', bad: 1, t: '"How much have you had to drink today? Be honest."', reply: [['A', 'I don\'t... drink. I don\'t...', { expr: 'hurt' }], ['narr', '{c} sits down hard on the step, and you are calling medics late.']] },
      { key: 'push', bad: 1, t: 'Keep the questions going. {C.He}\'s just rattled', reply: [['narr', 'Halfway through the next question {c} stops making sense, and you are calling medics late.']] }],
    ok: 'You saw a diabetic going low and got sugar in before it got worse.' },
  { id: 'saw', fit: (sc, T, c) => !/welfare|elder/.test(sc.id) && !/shop|mall|store|bank|school|church|office|hosp/i.test(c.kind || '') && !pc().inside,
    narr: ['Up on a balcony across the way, a woman in a robe has been watching the whole thing with her coffee.', 'An older man on the next porch has his phone out. He\'s been there since before you pulled up.'],
    think: ['Somebody saw all of it from up there.', 'A witness nobody called.'],
    prompt: 'The neighbor who was watching.', opts: [
      { key: 'ask', tone: 'c', good: 1, t: 'Walk over, ask what they saw, and take a name and number', reply: [['narr', 'The neighbor saw it from the beginning, and what they saw fits one story better than the other. You write down a name and a phone number.']] },
      { key: 'wave', bad: 1, t: 'Wave them back inside. This doesn\'t concern them', reply: [['narr', 'The neighbor goes in and shuts the door. Whatever they saw goes with them.']] },
      { key: 'yell', tone: 's', bad: 1, t: '"You up there. Come down and talk to me, right now."', reply: [['narr', 'The neighbor shakes their head and goes inside. Nobody wants to be a witness after that.']] }],
    ok: 'You found the witness nobody called, and their name went in the case file.', note: 'a neighbor watched it from the start; name and number taken' },
  { id: 'hit', fit: (sc, T, c, A, B) => !!B && B !== A && !minor(B) && !away(B) && !CARE.test(sc.id),
    narr: ['Dispatch comes back on {o}: a possible warrant hit, not yet confirmed.', '(over the radio) The name {o} gave comes back with a possible warrant. Unconfirmed.'],
    think: ['A hit isn\'t a warrant until it\'s confirmed.', 'Possible. Not yet.'],
    prompt: 'The warrant hit on {o}.', opts: [
      { key: 'confirm', tone: 'c', good: 1, t: 'Have dispatch confirm it with the agency before acting', reply: [['narr', 'Five minutes later dispatch is back: wrong middle name, wrong birthday. Not {o}. {O.He} never knew how close that was.']] },
      { key: 'cuff', bad: 1, t: 'Cuff {o} now and sort out the details at the jail', reply: [['narr', 'Five minutes later dispatch is back: wrong person. {o} is already in your back seat, and furious.'], ['B', 'I told you it wasn\'t me!', { expr: 'angry' }]] },
      { key: 'skip', bad: 1, t: 'Ignore it. A possible hit is probably nothing', reply: [['narr', 'Nobody follows up on the hit. Maybe it was nothing.']] }],
    ok: 'You confirmed a warrant hit before acting on it, and it was the wrong person.' }];
const keyOf = (c) => String(c.title || '').split(':')[0].trim().toLowerCase().slice(0, 48);
// the twist for this call: one that fits it, not yet seen on this kind of call, never the one just before
export function choose(S, sc, T, c, A, B) { const seen = (S.twS = S.twS || {})[keyOf(c)] || [], fits = TWISTS.filter((w) => { try { return w.fit(sc, T, c, A, B); } catch (e) { return false; } });
  if (!fits.length) return null; const mine = seen[seen.length - 1], fresh = fits.filter((w) => seen.indexOf(w.id) < 0 && w.id !== S.twL), notMine = fits.filter((w) => w.id !== mine), base = notMine.length ? notMine : fits, pool = fresh.length ? fresh : (base.filter((w) => w.id !== S.twL).length ? base.filter((w) => w.id !== S.twL) : base).sort((a, b) => seen.indexOf(a.id) - seen.indexOf(b.id)); /* all seen: the one seen longest ago */
  return pool.length ? (fresh.length ? pool[Math.floor(Math.random() * pool.length)] : pool[0]) : null; }
let H = null;
export function beat(K, sc, c, T) { const S = H && H.S; if (!S || !c || (c.rptN || 0) < 2 || HARD.test(sc.id) || c.twist || atStation(c)) return null; /* a call at the station or the range has no twist on a stranger */ const roles = Object.keys(sc.who), A = K.P[roles[0]], B = roles[1] ? K.P[roles[1]] : null;
  if (!A || !A.id) return null; const w = choose(S, sc, T, c, A, B); if (!w) return null;
  const call = (p) => { const n = String(p.name || p.first || ''), m = /^(Mrs?\.|Ms\.|Mr\.|Coach|Dr\.)\s/.exec(n); return m ? m[1] + ' ' + n.split(/\s+/).pop() : p.first; }; /* 'Mrs. Duarte', never 'Mrs. Ines Duarte' or 'Mrs.' */
  const nm = (t) => String(t).replace(/\{c\}/g, call(A)).replace(/\{o\}/g, B ? call(B) : call(A)), who = (l) => [l[0] === 'A' ? A.id : l[0] === 'B' || l[0] === 'R' ? (B || A).id : l[0], Array.isArray(l[1]) ? nm(l[1][Math.floor(Math.random() * l[1].length)]) : nm(l[1])].concat(l[2] ? [l[2]] : []);
  const lines = K.lines, bi = lines.findIndex((l) => l[0] === 'fx' && /\.ended\s*=/.test(String(l[1]))), at = bi < 0 ? lines.length : bi, n0 = lines.length; /* before the close */
  K.narr(w.narr.map(nm), { topic: 'twist', bridge: 1 }); K.think(w.think.map(nm));
  K.choice(nm(w.prompt), w.opts.map((o) => Object.assign({}, o, { t: nm(o.t), reply: o.reply.map(who), fx: () => { c.twist = { id: w.id, ok: o.good ? 1 : 0 }; if (o.good) pay(c, w); } })), 'twist');
  const add = lines.splice(n0); lines.splice(at, 0, ...add); const R = (S.twS[keyOf(c)] = S.twS[keyOf(c)] || []), ri = R.indexOf(w.id); if (ri >= 0) R.splice(ri, 1); R.push(w.id); /* oldest first: a replay goes to the back */ S.twL = w.id; c.twist = { id: w.id, ok: 0 };
  const ks = Object.keys(S.twS); if (ks.length > 60) ks.slice(0, ks.length - 60).forEach((k) => delete S.twS[k]); return w.id; }
// the pay, after the talk closes: a spark from the call's spot to the RP meter, a lead in the case file, the album's caption
function pay(c, w) { c.twWhy = w.ok; if (H.stat) H.stat('twistOk');
  whenFree(() => { const P = pc(), F = P.FEEL, cam = P.cam, q = P.isoXY && c.x != null && P.isoXY(c.x, c.y); try { if (F && F.fly && cam && q) F.fly(10, innerWidth / 2 + (q[0] - cam.x) * cam.z, innerHeight / 2 + (q[1] - cam.y) * cam.z - 30 * cam.z, 'hRank', 'rp'); } catch (e) {} if (H.award) H.award(10, 'a twist handled right: ' + w.id); /* the pay rides the spark from where it happened to your meter */
    if (w.note && H.CASE && H.CASE.note) H.CASE.note('At ' + (c.where || 'the scene') + ': ' + w.note + '.'); }); }
// satisfaction 5: a repeat gets an opener of its own, the cadet's thought right after the arrival line, so the player
// knows from the first beat that this one is not the last one again (the people and the truth differ too: callplay.js
// pre() keeps S.cpMem, what each scene turned out to be lately and who was in it)
const OPEN2 = ['Done one of these before. That one went its own way. So will this.', 'Another one of these. Different door, different people. Don\'t run it like the last one.', 'I know this call. I don\'t know these people yet.'],
  OPEN3 = ['This kind again. Every one so far has turned out different. Look first.', 'Seen this call before. Not this place, not these people.', 'Third time\'s not a pattern. It\'s three different people.'];
export function opener(K, sc, c) { if (!c || (c.rptN || 0) < 2 || HARD.test(sc.id) || c.rptOpen || atStation(c)) return null; const L = K.lines, i = L.findIndex((l) => l[0] === 'narr'), t = K.pick('rptopen' + Math.min(3, c.rptN), c.rptN > 2 ? OPEN3 : OPEN2);
  L.splice(i < 0 ? 0 : i + 1, 0, ['@think', t]); c.rptOpen = 1; return t; }
// would a repeat of this call get a twist? (tests pick a call with it; reads the call's pre-rolled scene, callplay pre())
export function fitsCall(c) { const P = pc().CPL; if (!P || !c) return false; const sc = P.sceneFor(c), pr = sc && P.pre(c); if (!pr || HARD.test(sc.id) || atStation(c)) return false; const T = sc.truths.find((x) => x.id === pr.truth) || {}, ks = Object.keys(sc.who), mk = (k) => k && pr.names[k] ? { name: pr.names[k][0], first: pr.names[k][0].split(' ')[0], role: pr.roles[k] } : null;
  return TWISTS.some((w) => { try { return w.fit(sc, T, c, mk(ks[0]), mk(ks[1])); } catch (e) { return false; } }); }
export function install(h) { H = h; globalThis.__twFits = fitsCall; MB.twist = (K, sc, c, T) => { try { opener(K, sc, c); } catch (e) {} try { return beat(K, sc, c, T); } catch (e) { return null; } }; return { beat, choose, opener, TWISTS }; }

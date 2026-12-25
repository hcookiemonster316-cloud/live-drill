// People mechanics from the 500-item list, part three (mech-f, 2026-12-24). Loaded the first time one is due, never at
// boot; mechb.js holds the small hooks (roll call, the CAD card, the evening menu) and this file holds the words.
//
// Item 128, a dispatcher who knows you. At roll call (from your third shift) a quiet button lets you check in with
// your district's dispatcher before you roll. Four talks each, one a shift, tell their story in order: what they want,
// what they fear, the thing about them that doesn't fit, and the thing they never tell anyone. Listening moves it on;
// a short answer costs nothing and the same talk waits for next time. What it pays: from the first talk, the CAD card
// carries a line from them about the address (how often it has called); from the second, they hold your calls longer
// before giving them to another unit; from the third, how the last call there ended; the fourth is a story beat and RP.
// Loop: take a call -> the people you know. Reads districts.js (each dispatcher's want, fear and secret) and variety.js
// (addresses that remember you, S.addr); feeds the CAD card and the call clock (offtime.js callWaitBonus).
// Cheap: nothing per frame; the CAD line is a string built when the card redraws.
import { dcast } from './districts.js';
import { dlgAt } from './mechg.js'; // the evenings play in front of their own place (backdrop.js)
const sting = (k) => { const m = (window.__pc || {}).music; if (m && m.isOn && m.isOn()) m.sting(k); }; // the evenings' own cues (scoredata.js STINGS)
const pc = () => (typeof window !== 'undefined' && window.__pc) || {};
const sh = (a) => a.slice().sort(() => Math.random() - .5);

// ------------------------------------------------------------------ item 128: dispatcher friendship
// each step: [what they open with, [the listening answer, their reply], [the short answer, their reply]]
export const DSP = {
  velvet: [
    ['Morning, sugar. Coffee\'s terrible and the board\'s already lit. You need something, or did you come to look at the old lady?', ['Came to meet the voice in my ear', 'Well, aren\'t you sweet. All these years in this chair, baby, and hardly a cadet walks back here before a shift.'], ['Just checking the board before I roll', 'Board\'s right there, hon. Go on. Keep your radio up.']],
    ['Hon, can I tell you the one thing I can\'t stand? When I send a unit somewhere and the channel goes quiet.', ['I\'ll answer the first time you call', 'The first time, baby. That\'s all I ask. Then I can breathe.'], ['Quiet usually means I\'m busy', 'Usually. I know it. Humor me anyway.']],
    ['A chief cut me off on the air once. One time.', ['What did you say to him?', '"Sir, you\'re on my channel." He apologized at roll call the next morning. On the air, too.'], ['Sounds like a long story', 'It is. You\'ll hear it when you\'ve earned it.']],
    ['You want something nobody in this building knows? I\'ve never walked the streets I send you to. Not once.', ['Then let me tell you what they look like', 'Go on, then. Start with the fountain. ... Mm. Sugar, it\'s prettier than I had it. Don\'t tell anybody I said so.'], ['Maybe you\'re better off', 'Maybe I am. Keeps it nice in my head.']]],
  disp_drummond: [
    ['One, you\'re early. Two, nobody comes back here. Three, what do you want?', ['To see the tally everybody talks about', 'Every unit home by end of watch. Four hundred and twelve shifts. The sticky note stays clean.'], ['Just grabbing a coffee before roll call', 'One, the coffee\'s bad. Two, go anyway.']],
    ['One question. When I call you twice, what happens?', ['I answer, even if it\'s just a click', 'Good. A click is enough. A click means you\'re breathing.'], ['I\'d get to it when I could', 'One, wrong answer. Two, we\'ll work on it.']],
    ['Ask me how I got to work.', ['How did you get to work?', 'The number nine bus. Forty minutes. I run pursuits all night and I won\'t drive over thirty. Go ahead and laugh.'], ['Is that a trick question?', 'Everything is a trick question at this hour.']],
    ['One thing, and then you never bring it up. I used to triage in an ER. Twelve years.', ['What made you leave?', 'I sent a man home. He came back that night. So now I count units, and every one of them comes home.'], ['That explains the numbering', 'It does. Go on. Two, be careful out there.']]],
  disp_coleman: [
    ['Good morning. You are standing on my extension cord, which I mention without judgment.', ['Sorry. I came to say hello properly', 'Properly. What a lovely word. Nadia Coleman. I keep Riverside straight, one street name at a time.'], ['Sorry, I\'ll get out of your way', 'You are forgiven. Mind the cord on your way out.']],
    ['Riverside has three streets named Oak. Do you know which one I dread at night?', ['Tell me, so I never mix them up', 'Oak Lane, down by the river. Oak Street is uptown, and Oak Court is a cul-de-sac nobody can find. Write that down, please.'], ['I\'ll just use the map', 'The map is a fine start. People do not live on maps.']],
    ['Did you find a muffin in your car last week?', ['That was you? It was really good', 'I neither confirm nor deny. Blueberry, if anyone were asking. Which they are not.'], ['I don\'t eat food I find in cars', 'A sound policy. Someone else will enjoy it.']],
    ['I have been writing a history of the river on my breaks. Six years of it. Nobody has read a page.', ['Could I read a chapter?', 'You would? Chapter one is the flood of 1952. Be gentle with the commas. I ran the branch library for thirty years before this chair.'], ['Six years is a long time', 'It is. Off you go. Mind the Oaks.']]],
  disp_sloane: [
    ['You\'re in my light.', ['Wanted to meet the voice that keeps me awake', 'Try staying awake on your own. ... Margo Sloane. Industrial. Nights.'], ['Sorry, I was looking for the board', 'It\'s on the wall. Like always.']],
    ['Go on. Ask me what I want.', ['What do you want?', 'One quiet night. One. I asked for it on the air once. Got a warehouse fire.'], ['A raise?', 'That too. Go on.']],
    ['People say I\'m cold on the air.', ['You brought Saito dinner when his mom died', 'Who told you that. ... It was a lasagna. Don\'t spread it around.'], ['You do sound a little flat', 'Flat is calm. Calm gets you home.']],
    ['You don\'t repeat this. I write songs. Country. The sad kind.', ['Play me one sometime', 'Maybe. Saito\'s cat has heard all forty. The cat stayed for every one. I call that a good review.'], ['Didn\'t see that coming', 'Most people don\'t. Try to stay awake.']]],
  disp_benavides: [
    ['For the record, you are the cadet who walked into my dispatch room without knocking.', ['For the record, I came to introduce myself', 'Noted and entered. Lourdes Benavides. Justice Row. I keep a log so clean a judge could read it out loud.'], ['Just passing through', 'Passing through, noted. Close the door, please.']],
    ['What keeps me up is not the loud calls. It is a report that says one thing while my log says another.', ['I\'ll give you my times exactly', 'Exactly. Thank you. Your word and my record saying the same thing. That holds up in court.'], ['Reports get fixed later', 'Not on my row, they don\'t.']],
    ['Would you like to hear a joke from the bench?', ['Go ahead, for the record', 'A man tells the judge he can\'t be guilty, he was busy at a different crime. HA! There goes the mic again. Every time.'], ['Maybe after the shift', 'Your loss. It is a very good joke.']],
    ['Before this chair I clerked at the courthouse, and I kept my own notes on every hearing. Every single one.', ['Did the notes ever matter?', 'Once or twice they were the only honest record in the room. So I write everything down. You should too.'], ['That\'s a lot of paper', 'Eleven boxes. My husband counts them.']]]
};
const LEAD = { velvet: 'Hon,', disp_drummond: 'One,', disp_coleman: 'For your notes:', disp_sloane: 'Heads up.', disp_benavides: 'For the record:' };
const ORD = (n) => (n === 1 ? 'Second' : n === 2 ? 'Third' : n === 3 ? 'Fourth' : (n + 1) + 'th');
export const dspLv = (S, d) => ((S.dspF || {})[d] || {}).lv || 0;
// the roll call button: from the third shift, once a shift, until all four talks are done
export function dspDue(S, d, now) { const r = (S.dspF || {})[d] || {}, D = dcast(d).disp; return !!(D && DSP[D.id] && (r.lv || 0) < 4 && r.sh !== now && ((S.stat || {}).shifts || 0) >= 2); }
export function dspTalk(H, d, now, done) { const S = H.S, p = pc(), F = (S.dspF = S.dspF || {}), r = (F[d] = F[d] || { lv: 0 }), D = dcast(d).disp, st = DSP[D.id][r.lv];
  let sid = D.id; try { sid = p.VAR.dispatcher().id; } catch (e) {}
  r.sh = now; H.saveS();
  const lines = [[sid, st[0]], ['choice', sh([
    { t: st[1][0], fx: () => { r.lv++; H.stat('dspTalk'); if (H.PREM) H.PREM.buzz('ok'); H.saveS(); H.PACE.beat(() => { if (r.lv === 4) { H.stat('dspFriend'); H.award(25, D.short + ' has your back'); } else H.award(5, 'got to know dispatch'); }, { after: .9, pay: true, any: true }); }, reply: [[sid, st[1][1]]] },
    { t: st[2][0], fx: () => {}, reply: [[sid, st[2][1]]] }]), D.short + ' before the shift']];
  if (p.dlg) p.dlg(lines, () => { if (r.lv === 1 && !r.told) { r.told = 1; H.saveS(); if (p.toast) p.toast('🎧 ' + D.short + ' will add a line to your calls now.'); } else if (r.lv === 2 && r.told < 2) { r.told = 2; H.saveS(); if (p.toast) p.toast('🎧 ' + D.short + ' will hold your calls a little longer.'); } if (done) done(); }); else if (done) done(); }
// the CAD card's line: what the address has called in before, in the dispatcher's voice
export function cadLine(S, d, c) { const lv = dspLv(S, d); if (!lv || !c || !c.where) return ''; const D = dcast(d).disp, a = (S.addr || {})[d + '|' + c.where];
  const ld = LEAD[D.id] || '', t0 = a && a.n ? ORD(a.n) + ' call from this address.' : 'No calls from this address before.'; return D.short + ': ' + ld + ' ' + (/[,:]$/.test(ld) ? t0.charAt(0).toLowerCase() + t0.slice(1) : t0) + (lv >= 3 && a && a.e != null ? (a.e ? ' Last one ended well.' : ' Last one went sideways.') : '') + (lv >= 2 ? ' I\'ll hold it for you.' : ''); }

// ------------------------------------------------------------------ evenings: items 124 and 121
// Both are offered on the evening menu (offtime.js), one at a time and only when due, so the menu never grows by more
// than one line. Reads the district's block trust (S.btrust) and the regulars you know; feeds block trust, the case file,
// the district's front (fronts.js), their hearts and RP.
const first = (n) => String(n.name || '').replace(/^(Mr\.|Ms\.|Mrs\.|Coach|Dr\.|Big|Old)\s+/, '').split(' ')[0];
const goodBlocks = (S, d) => Object.values(((S.btrust || {})[d]) || {}).filter((v) => v >= 3).length;
const lift = (S, d, n, k) => { const B = ((S.btrust = S.btrust || {})[d] = S.btrust[d] || {}); const ks = Object.keys(B).filter((x) => B[x] >= 0).sort(() => Math.random() - .5).slice(0, k || 99); ks.forEach((x) => { B[x] = Math.min(10, B[x] + n); }); return ks.length; };
const opt = (k) => typeof location !== 'undefined' && new RegExp('[?&]' + k + '\\b').test(location.search);

// Item 124, Coffee with a Cop. A folding table in a plaza before your shift, every few shifts once you know the
// district. How many come depends on how much the district trusts you (one, two or three people). Each brings a concern
// or a tip: listen and a concern becomes a lead in your case file, a tip pushes the district's front back. Three people
// and two good listens lift every block that already likes you.
const CWC_FOLK = [['a retired teacher', '🧑‍🏫'], ['a woman with a stroller', '👩'], ['a bus driver on his break', '🚌'], ['a teenager with a skateboard', '🛹'], ['a man in a hardware store apron', '🧰'], ['a nurse coming off nights', '🩺']];
const CWC_SAY = [
  ['c', 'Cars fly past {p} when school lets out. Somebody\'s kid is going to get hit.', 'Speeding past {p} when school lets out.'],
  ['c', 'The lot behind {p} goes dark at night, and people hang around back there.', 'People hanging around the dark lot behind {p} at night.'],
  ['c', 'Somebody keeps trying car doors on the street by {p}. Mine was open, my fault, but still.', 'Car doors being tried by {p}.'],
  ['c', 'Packages keep walking off porches near {p}. Three on my street this month.', 'Package thefts near {p}, three this month.'],
  ['t', 'I shouldn\'t say this out loud. The guys standing around {p} at night aren\'t from here. They showed up when the new crew did.', 'Strangers standing around {p} at night since the new crew showed up.'],
  ['t', 'My nephew says a car with no plates parks behind {p} and people walk up to it. Five minutes, then gone.', 'A car with no plates behind {p}; people walk up, five minutes, gone.']];
export function cwcDue(S, d, now) { const C = S.cwc || {}; return ((S.stat || {}).shifts || 0) >= 4 && (C.sh == null || now - C.sh >= 4) && (goodBlocks(S, d) >= 1 || opt('cwc')); }
export function cwcOpt(S, d) { const W = pc().W, l = W && W.did === d && (W.lots || []).find((x) => x.name && /Plaza|Square|Park|Commons|Green/.test(x.name)), place = l ? l.name : 'the plaza'; return { k: 'cwc', icon: '☕', t: 'Coffee with a Cop at ' + place, sub: 'Set up a table before your shift. Who comes depends on the district.', d, place }; }
export function cwcPlay(H, o, now, next) { const S = H.S, p = pc(), d = o.d, W = p.W, gb = goodBlocks(S, d), n = gb >= 5 ? 3 : gb >= 2 ? 2 : 1; S.cwc = { sh: now, n }; H.saveS();
  const places = ((W && W.did === d ? W.lots : []) || []).filter((l) => l.name && l.door).map((l) => l.name); const pl = () => places.length ? places[Math.floor(Math.random() * places.length)] : 'the corner store';
  const regs = (p.NPCS || []).filter((x) => x.d === d && !x.cat && ((S.npc || {})[x.id] || 0) >= 1).sort(() => Math.random() - .5), folk = CWC_FOLK.slice().sort(() => Math.random() - .5), says = CWC_SAY.slice().sort(() => Math.random() - .5);
  let good = 0, front = 0; const heard = []; const L = [['narr', 'A folding table, two thermoses and a sign: COFFEE WITH A COP. ' + (n === 3 ? 'There\'s a line before you finish pouring.' : n === 2 ? 'A couple of people drift over.' : 'A slow morning. One person stops.')]];
  for (let i = 0; i < n; i++) { const reg = i === 0 && regs[0] && Math.random() < .7 ? regs[0] : null, f = folk[i], say = says[i], where = pl();
    const sid = reg ? reg.id : (p.sayAs ? p.sayAs('cwc' + i, { name: f[0].replace(/^a /, '').replace(/^./, (x) => x.toUpperCase()), icon: f[1], role: 'At your Coffee with a Cop table' }) : 'narr');
    L.push(['narr', i ? 'Next in line: ' + (reg ? reg.name : f[0]) + '.' : (reg ? reg.name + ' is first, holding a paper cup.' : 'First up: ' + f[0] + '.')]);
    L.push([sid, (reg ? 'I came because it\'s you. ' : '') + say[1].replace('{p}', where)]);
    L.push(['choice', sh([
      { t: 'Write it down and ask when it happens', fx: () => { good++; heard.push(say[2].replace('{p}', where)); if (say[0] === 't') front++; if (reg && !o.hrt) { o.hrt = 1; try { p.trustSet(reg.id, ((S.npc || {})[reg.id] || 0) + 1); } catch (e) {} } }, reply: [[sid, say[0] === 't' ? 'Late. After ten. You didn\'t hear it from me.' : 'Mostly evenings. Thank you for writing it down.']] },
      { t: 'Point them to the non-emergency line', fx: () => {}, reply: [[sid, 'The line. Right. I\'ve tried the line.']] }]), (reg ? first(reg) : f[0].replace(/^a /, '')) + ' at your table']); }
  L.push(['narr', 'You fold the table at a quarter to. The thermoses are empty.']);
  sting('coffee'); /* the table opens on its own tune */
  dlgAt(L, ['plaza', 'park', 'fountain'], 'COFFEE WITH A COP', () => { for (const h of heard) H.CASE.note('Coffee with a Cop: ' + h); if (front) { try { p.UC.FR.bump(d, -1, 'Coffee with a Cop'); } catch (e) {} } H.stat('cwc'); if (good) H.stat('cwcHeard');
    const big = n === 3 && good >= 2, lifted = big ? lift(S, d, 1) : 0; H.saveS();
    H.PACE.beat(() => { H.award(5 + 5 * good + (big ? 10 : 0), 'Coffee with a Cop'); if (lifted && p.toast) p.toast('☕ Word got around: ' + lifted + ' blocks here trust you a little more.'); else if (heard.length && p.toast) p.toast('🗂 ' + heard.length + (heard.length > 1 ? ' leads' : ' lead') + ' in your case file from the table.'); }, { after: .9, pay: true, any: true }); next(); }); }

// Item 121, coaching the youth league. Eastside's Police Athletic League team, the Hornets, plays once a week (every four
// shifts) on the evening menu once Eastside is open to you. Six games make a season, and one kid's story runs through
// it: Tavi, eleven, who won't come off the bench. Each game is one coaching choice; the one that fits the kid and the
// team wins the game and the parents' trust (two Eastside blocks a game), the other still plays out, just not as well.
// Game six pays off what you did in game four (the signed ball brings his mom to the final), and the season ends with RP, Coach Reyes's respect and every block that
// likes you on Eastside liking you more.
const PAL = [
  { open: 'First game. Tavi sits at the end of the bench with his hood up and won\'t warm up.', ok: ['Sit next to him and ask what\'s going on', 'Nobody passes to me. So why bother.'], no: ['Tell him everybody plays on this team', 'Fine. He jogs out, touches the ball once, and sits back down at the first whistle.'], score: [[2, 5], [2, 5]], after: ['narr', 'A loss. On the way out Tavi says, "See you Thursday." That\'s new.'] },
  { open: 'Practice before game two. The best three kids want to scrimmage. The rest want to go home.', ok: ['Run a drill where everybody has to touch the ball', 'Tavi gets four passes in a row. On the fifth he shoots. It goes in. Nobody says anything, they just high-five him.'], no: ['Let the best three scrimmage', 'The three scrimmage. Everyone else watches. Tavi leaves early.'], score: [[3, 2], [1, 4]], after: ['reyes', 'You moved the ball around. That\'s coaching.'] },
  { open: 'Game three. A dad in the bleachers is screaming at the referee, who is sixteen.', ok: ['Walk over calmly and ask him to keep the score book', 'He blinks. Then he takes the pencil. He keeps the cleanest score book in the league for the rest of the season.'], no: ['Tell him to leave the gym', 'He leaves, loudly. His kid plays the rest of the game looking at the door.'], score: [[4, 3], [2, 3]], after: ['narr', 'After the game the dad shakes your hand. "Hector. My boy\'s number nine."'] },
  { open: 'Game four. Tavi is quiet again. His mom works nights and hasn\'t made a game yet.', ok: ['Have the team sign the game ball for her', 'Twelve signatures, one smiley face, one misspelled "Hornets." Tavi carries it out under his arm like it\'s glass.'], no: ['Tell him she\'ll make the next one', 'He nods. He doesn\'t believe it. He plays like someone who doesn\'t believe it.'], score: [[5, 4], [3, 4]], after: ['narr', 'In the parking lot, Tavi holds the ball up to the bus window so the driver can see.'] },
  { open: 'Game five. You lose by one, and in the huddle the kids start blaming each other.', ok: ['Have each kid name one thing a teammate did right', 'It takes a minute. Then it doesn\'t stop. Tavi says number nine\'s pass was "kind of perfect." Number nine looks like he grew an inch.'], no: ['Run laps until they stop arguing', 'They run. They stop arguing. They also stop talking to each other.'], score: [[4, 5], [4, 5]], after: ['reyes', 'Losing together beats winning alone. They\'ll remember that one.'] },
  { open: 'The final. Tied, eight seconds left, and the play you drew up goes to Tavi.', ok: ['Look at the stands and nod to him', 'His mom is in the third row in scrubs, holding a signed ball. Tavi sees her. He takes the shot.'], no: ['Call timeout and draw up a different play', 'You draw it up for your best shooter. Tavi sets the screen, and the shot goes in anyway. He cheers loudest.'], score: [[6, 5], [6, 5]], after: ['narr', 'Season over. The Hornets carry the trophy around the gym twice, because once wasn\'t enough.'] }];
export function palDue(S, now) { const P = S.pal || {}; return (S.unlocked || []).indexOf(1) >= 0 && ((S.stat || {}).shifts || 0) >= 5 && (P.g || 0) < PAL.length && (P.sh == null || now - P.sh >= 4); }
export function palOpt(S) { const g = (S.pal || {}).g || 0; return { k: 'pal', icon: '🏀', t: g ? 'Coach the Hornets: game ' + (g + 1) + ' of 6' : 'Coach the Eastside youth league', sub: g ? 'The Hornets are ' + ((S.pal || {}).w || 0) + ' and ' + (g - ((S.pal || {}).w || 0)) + '. Tavi is still on the team.' : 'One evening a week with the Police Athletic League.' }; }
export function palPlay(H, o, now, next) { const S = H.S, p = pc(), P = (S.pal = S.pal || { g: 0, w: 0, good: 0 }), G = PAL[P.g], gi = P.g; P.sh = now; H.saveS();
  let ok = 0; const tv = p.sayAs ? p.sayAs('pal_tavi', { name: 'Tavi', icon: '🏀', role: 'Hornets, number four, eleven years old', look: { shirt: '#f5b800', pants: '#111827', hair: '#1a1a1a', skin: '#8d5524' } }) : 'narr';
  const L = (gi === 0 ? [['narr', 'The Eastside rec center gym. Twelve kids in yellow jerseys, one bag of balls, and Coach Reyes holding a whistle.'], ['reyes', 'They\'re yours tonight, officer. I\'ll just watch.']] : [['narr', 'Rec center gym, game ' + (gi + 1) + '. The Hornets are ' + P.w + ' and ' + (gi - P.w) + '.']]).concat([['narr', G.open],
    ['choice', sh([{ t: G.ok[0], fx: () => { ok = 1; }, reply: [[gi === 0 ? tv : 'narr', gi === 5 && !P.ball ? 'The stands are mostly other kids\' parents. Tavi nods back anyway, and takes the shot.' : G.ok[1]]] }, { t: G.no[0], fx: () => { ok = 0; }, reply: [['narr', G.no[1]]] }]), 'Coaching the Hornets']]);
  dlgAt(L, ['gym', 'center', 'school', 1], 'THE HORNETS · GAME ' + (gi + 1), () => { const sc = G.score[ok ? 0 : 1], win = sc[0] > sc[1]; sting(win ? 'hornets' : 'hornetsLoss'); /* the final whistle */ P.g++; if (win) P.w++; if (ok) P.good++; if (gi === 3 && ok) P.ball = 1; P.last = { win, ok, sc }; H.saveS(); H.stat('palGame');
    const tail = [['narr', 'Final: Hornets ' + sc[0] + ', visitors ' + sc[1] + '.'], G.after.slice()];
    if (gi === 5 && ok && P.ball) tail.splice(1, 0, [tv, 'Coach. Coach! Did you see? My mom saw!']);
    dlgAt(tail, ['gym', 'center', 'school', 1], 'THE HORNETS · FINAL WHISTLE', () => { const lifted = ok ? lift(S, 1, 1, 2) : 0; let msg = '';
      if (P.g === PAL.length) { H.stat('palSeason'); lift(S, 1, 1); try { p.trustSet('reyes', ((S.npc || {}).reyes || 0) + 1); } catch (e) {} const G2 = (S.gzB = S.gzB || []); G2.push(['Hornets finish ' + P.w + '-' + (PAL.length - P.w), 'The Eastside Police Athletic League team closed its season at the rec center. A cadet coached; Coach Reyes says the kids did the work.']); while (G2.length > 3) G2.shift(); msg = '🏀 Season over: Eastside remembers the Hornets\' coach.'; }
      else if (lifted) msg = '🏀 Hornets parents talk. Two Eastside blocks trust you a little more.';
      H.saveS(); H.PACE.beat(() => { H.award(P.g === PAL.length ? 40 : ok ? 10 : 4, P.g === PAL.length ? 'a season with the Hornets' : 'coached the Hornets'); if (msg && p.toast) p.toast(msg); }, { after: .9, pay: true, any: true }); next(); }); }); }

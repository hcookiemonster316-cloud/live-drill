// Core loop, the rest (mechanics 500, polish11). One lazy host for the call-side mechanics that came after prep.js, so
// game.js (at its size cap) carries one hook: MB.gen(c, lines, cid), called once a call's lines are built (game.js
// generic calls; callplay.js scenes call MB.ptSug, which comes here too). Loaded by mechb.js the first time a CAD card
// draws once six calls are behind you; nothing here runs per frame.
//
// Item 57, in their words: every cleared call already ends on the person's own last word (callvoice.js ending,
// callplay.js close). The debrief now quotes it under the call's name with how it left them (relieved, grateful,
// annoyed...), and the call card keeps the quote on the back of that kind's square, so the cards become a book of the
// people you helped. Reads the dialogue log and the call's read (talkstate intent); feeds the debrief and call cards.
import { cadType } from './gametext.js';
const pc = () => (typeof window !== 'undefined' ? window.__pc : null);
let CSS = false;
function css() { if (CSS || typeof document === 'undefined') return; CSS = true; const s = document.createElement('style'); s.textContent =
  '.dbfQ{margin:6px 0 0;padding:6px 10px;border-left:2px solid var(--gold,#d4a537);font:italic .84rem/1.35 "Meridian Text",system-ui;color:#e6ebf5;background:rgba(212,165,55,.06);border-radius:0 8px 8px 0}' +
  '.dbfQ small{display:block;font-style:normal;font-size:.68rem;letter-spacing:.06em;color:#94a3b8;margin-top:2px}.dbfSup{margin:5px 0 0;font-size:.78rem;color:#cbd5e1}.ccBack q{display:block;font-style:italic;font-size:.72rem;color:#cbd5e1;margin:3px 0}';
  document.head.appendChild(s); }
// how it left them: by the person's state on arrival and how the call went (the same four intents the scene rolls)
const FELT = {
  good: { nervous: 'relieved', angry: 'calmer now', calm: 'grateful', lying: 'caught out, and quiet' },
  bad: { nervous: 'still shaken', angry: 'annoyed', calm: 'let down', lying: 'off the hook, for now' }
};
const clip = (t, n) => { t = String(t || '').replace(/^\([^)]*\)\s*/, '').replace(/\s+/g, ' ').trim(); return t.length > n ? t.slice(0, n - 1).replace(/\s\S*$/, '') + '…' : t; };
// the hook: once a call's lines are built. scene = 1 for a call written as a scene (callplay.js)
export function gen(H, c, lines, cid, scene) {
  const P = pc(); if (!c || !P) return; H.S.c11 = H.S.c11 || {};
  if (c.cid && P.speakerOf) { const sp = P.speakerOf(c.cid) || {}; if (sp.name) H.S.lastQ = { name: sp.name, where: c.where || '', intent: (c.rules && c.rules.intent) || '', at: Date.now() }; } /* 57: whose word it will be */
  if (!Array.isArray(lines) || c.c11) return; c.c11 = 1; const at = () => { const i = lines.findIndex((l) => l && l[0] === 'choice'); return i < 0 ? lines.length : i; };
  // one extra beat a call at most (time and place): a chain you can spot beats a supervisor's call beats a harder variant
  const add = chainSpot(H, c) || superCall(H, c) || roles(H, c, lines) || twist(H, c); if (add) lines.splice(at(), 0, ...add);
  chainSeed(H, c, lines, at);
}
const shNo = () => { const P = pc(); return P && P.MEM ? P.MEM.shiftNo : 0; };
const rp = (H, n, why) => { try { H.award(n, why); } catch (e) {} };
const btrust = (n) => { try { pc().blockTrust(n); } catch (e) {} };
const pend = (H, row) => { H.S.c11.row = row; H.S.c11.rowAt = Date.now(); };
const ok3 = (o) => o.map(([t, good, rep]) => ({ t, good: !!good, reply: rep }));

// Item 45, harder variants you unlock: clear a kind of call at an A or better three times (call cards count them) and
// its harder version starts to come in: the same raccoon call with a frightened kid behind the screen door. One more
// problem on arrival, one choice to handle it. Handled right: 12 RP, a point of block trust and a hard-clear star on
// that kind's call card square. Reads call cards (callcards.js); feeds call cards, RP and the debrief.
const TWIST = {
  'ANIMAL CALL': ['A small boy is pressed against the screen door, crying. The animal is between you and him.', [['Keep your voice low and tell him to stay inside', 1, 'He nods and steps back from the door. The animal never even looks at him.'], ['Wave him out to you so he is clear of it', 0, 'He bolts. The animal startles and cuts across his path. Nobody is hurt, but it was close.'], ['Rush the animal so he can run past it', 0, 'The animal bolts the wrong way, toward the door. You catch your breath. So does he.']]],
  'WELFARE CHECK': ['The neighbor adds something: a second person lives there, uses a wheelchair, and has not answered either.', [['Announce yourself, then check every room for both', 1, 'Back bedroom: she is there, scared and thirsty, but fine. She had been calling out for hours.'], ['Wait outside until family arrives with a key', 0, 'Family gets there forty minutes later. She had been on the floor the whole time.'], ['Leave a card and come back after your next call', 0, 'Rescue finds her on the next check. Thirsty and frightened, and alone for too long.']]],
  'THEFT / BURGLARY': ['The caller saw two of them. Only one ran.', [['Hold the outside and wait for backup to clear it', 1, 'Backup rolls up and you clear it together. The second one is in the garage, and gives up.'], ['Go in alone and clear it room by room', 0, 'He is in the garage. He runs past you while you are checking a closet.'], ['Figure the second one left with the first', 0, 'He walks out of the garage ten minutes after you leave. A neighbor calls it in.']]],
  'DISTURBANCE': ['A child is standing in the hallway, watching the shouting.', [['Have your partner take the child somewhere quiet', 1, 'The child sits in the kitchen with a juice box. The yelling stops faster once the audience is gone.'], ['Ask the child what they saw, there in the hall', 0, 'The child looks at the parents and says nothing. Now everyone is angrier.'], ['Send the child to their room and shut the door', 0, 'The door shuts. The crying comes through the wall the rest of the call.']]],
  'SUSPICIOUS': ['They keep shifting a second bag behind their leg.', [['Keep your distance and watch their hands as you talk', 1, 'Their hands stay where you can see them. The bag turns out to be tools, and they tell you so.'], ['Grab the bag before they can reach into it', 0, 'They jerk back and it turns into a shoving match over a bag of tools.'], ['Ignore the bag and get on with the questions', 0, 'They reach into it mid-question. It is a phone, this time. Your heart takes a minute.']]],
  'TRAFFIC': ['The passenger is hurt, and the driver wants to move the car first.', [['Leave the car where it is, check the passenger, call rescue', 1, 'Rescue takes the passenger. The car can wait; she could not.'], ['Help push the car out of the lane before anything else', 0, 'The passenger slumps while you push. Rescue gets there late to someone who needed them early.'], ['Let the driver take the passenger to the hospital', 0, 'They pull away bleeding. You hear about the second crash an hour later.']]],
  'MISSING PERSON': ['The caller mentions it: the child takes medicine twice a day, and missed this morning\'s.', [['Get it on the radio now: description and the medicine', 1, 'Every unit has the description in a minute. A bus driver spots him at the third stop.'], ['Tell them a report has to wait a full day first', 0, 'There is no waiting period. The caller knows it, and so does your sergeant, later.'], ['Search the house again before telling anyone', 0, 'He is not in the house. The search loses twenty minutes the description needed.']]],
  'MEDICAL ASSIST': ['There is a second person on the floor, and a strong smell in the room.', [['Get everyone out and call fire for the air', 1, 'Fire\'s meter goes off at the door. Both of them come around outside, in the fresh air.'], ['Start working on the first one right there', 0, 'Your head starts to swim. Your partner drags you both out.'], ['Crack a window and keep working inside', 0, 'The window does nothing. Fire pulls all three of you out.']]],
  'FIRE / SMOKE': ['A neighbor grabs your arm: someone is still inside, in the upstairs unit.', [['Tell fire exactly where, and keep the crowd back', 1, 'The engine crew goes straight to the upstairs unit. They bring her down in two minutes.'], ['Go in after them before fire gets there', 0, 'The smoke drives you back at the stairs. Fire pulls you out first.'], ['Let the neighbor run up and look for them', 0, 'Now there are two people inside. Fire brings both down, slower.']]],
  'ALARM': ['The back door stands open, and there is fresh mud on the step.', [['Call it in and wait for a second unit to go in', 1, 'Two of you clear it. The burglar is gone, but his muddy prints lead to the bag he dropped.'], ['Step inside and call out to see who is there', 0, 'Someone goes out the front while you are calling into the back.'], ['Reset the alarm and log it as a false one', 0, 'The owner comes home to the empty jewelry box an hour later.']]],
  'HAZARD': ['A kid on a bike is heading straight for the downed line.', [['Stop the kid from a distance and keep them back', 1, 'The kid brakes hard and walks the bike the long way around. The utility crew gets there ten minutes later.'], ['Run to the line and drag it off the road', 0, 'Your partner catches your arm a step from it. Nobody touches a downed line.'], ['Wave the kid past quickly before it sparks', 0, 'The tire rolls over the line. It is dead, this time. Nobody should have bet on that.']]],
  'FOUND PROPERTY': ['Inside the wallet: a medicine list, and an address four blocks away.', [['Log it, then take it to the address yourself', 1, 'An old man answers, close to tears. His heart pills were in the back fold.'], ['Hold it at the station until someone claims it', 0, 'He misses two days of his pills before he thinks to call the station.'], ['Hand it to the caller to drop off on the way', 0, 'It never gets there. Property goes through you, always.']]]
};
function twist(H, c) {
  const S = H.S, k = cadType(c.title || ''), T = TWIST[k], e = (S.ccard || {})[k]; if (!T || !e || (e.a || 0) < 3 || c.prio === 1 || c.ops || c.deesc || c.pursuit) return null;
  if (S.c11.tw === shNo() || Math.random() > .45) return null; S.c11.tw = shNo(); const first = !S.c11.tw1; S.c11.tw1 = 1;
  const done = (good) => { H.stat(good ? 'c11TwistOk' : 'c11TwistMiss'); if (good) { rp(H, 12, 'the harder ' + k.toLowerCase()); btrust(1); e.h = (e.h || 0) + 1; H.PREM.buzz('ok'); } H.saveS();
    pend(H, ['⭐', 'Harder call', good ? 12 : 0, 12, good ? 'The harder version, handled: +12 RP and a star on this kind\'s call card' : 'The harder version got away from you. It comes again: same kind, same twist', 1]); };
  return [['narr', (first ? 'You have cleared this kind of call well three times. This one is harder. ' : '') + T[0]], ['choice', ok3(T[1]).map((o) => ({ t: o.t, fx: () => done(o.good), reply: [['narr', o.reply]] })), 'A harder version of a call you know']];
}

// Items 40 and 49, merged: a call where policy says a supervisor should decide (a juvenile who may end up in custody, an
// arrest that may take force) offers two lawful ways with the costs shown up front. Ask the sergeant out: holding calls
// wait longer and the clock runs, but this call can't cost you standing, she adds one coaching line, and she mentions it
// at the next roll call. Handle it now with your backup: faster, and it rests on you (an A or better: +1 standing; a C
// or worse: -1). Reads holding.js (the clock holding calls age on) and conduct.js standing; feeds standing, the debrief
// and the roll call (mechb.js MB.roll).
const SUP = [[/juvenile|runaway|truant|curfew|teen|minor\b|kids? /i, 'juv', 'A juvenile may end up in custody here. Policy wants a supervisor\'s eyes on that.', 'Juveniles in custody get a supervisor. Parents called, the clock on holding written down. You did it right by asking.'],
  [/warrant|resist|assault|fight|brawl|combative/i, 'force', 'This may end in force. Policy wants a supervisor told, and on scene if you can wait.', 'If hands go on, I want to see it with my own eyes, not read it later. Asking me out is never weak.']];
function superCall(H, c) {
  const S = H.S, m = SUP.find((x) => x[0].test(c.title || '')); if (!m || (S.calls || 0) < 8 || c.prio === 1 || c.ops || c.deesc || c.pursuit || S.c11.sup === shNo()) return null; S.c11.sup = shNo();
  const wait = () => { const P = pc(); try { P.setClock(P.clock + 4); } catch (e) {} S.c11.supK = 'wait'; S.c11.rc = { where: c.where || 'that call', k: m[1], sh: shNo() }; H.stat('c11SupWait'); H.saveS();
    pend(H, ['🧑‍✈️', 'Supervisor', 0, 0, 'You asked the sergeant out: it cost four minutes on the clock, and this call can\'t cost you standing', 1]); };
  const now = () => { S.c11.supK = 'now'; H.stat('c11SupNow'); H.saveS(); pend(H, ['🧑‍✈️', 'Supervisor', 0, 0, 'You handled it now with your backup: it rests on your grade (A or better, +1 standing; C or worse, -1)', 1]); };
  return [['narr', m[2]], ['choice', [
    { t: 'Ask Sgt. Castillo out · holding calls wait longer', fx: wait, reply: [['narr', 'Four minutes later the sergeant\'s car pulls in behind yours.'], ['castillo', m[3]]] },
    { t: 'Handle it now with backup · it rests on you', fx: now, reply: [['narr', 'You nod to your backup. Your call, your name on it.']] }], 'Two lawful ways, each with a cost']];
}

// Item 54, call chains across a shift: a theft call's missing thing turns up at a later call the same shift. Say how it
// connects and you get a Connected row, 15 RP, the theft caller's thing back (block trust) and dispatch's word to them.
const THINGS = ['a red bike with a bent basket', 'a green backpack with a fox patch', 'a silver laptop with a lighthouse sticker', 'a blue scooter with tape on the grip', 'a black toolbox with orange letters'];
function chainSeed(H, c, lines, at) {
  const S = H.S, k = cadType(c.title || ''); if (k !== 'THEFT / BURGLARY' || c.ops || S.c11.ch && S.c11.ch.sh === shNo() || (S.calls || 0) < 8) return;
  const th = THINGS[(Math.random() * THINGS.length) | 0]; S.c11.ch = { th, where: c.where || 'the theft call', sh: shNo(), used: 0 }; H.saveS();
  lines.splice(at(), 0, ['narr', 'Among what is missing, the caller describes one thing twice: ' + th + '.']);
}
function chainSpot(H, c) {
  const S = H.S, ch = S.c11.ch, k = cadType(c.title || ''); if (!ch || ch.used || ch.sh !== shNo() || !/DISTURBANCE|SUSPICIOUS|CALL FOR SERVICE|TRAFFIC/.test(k) || c.ops || c.deesc || c.pursuit) return null; ch.used = 1; H.saveS();
  const thing = ch.th.replace(/^an? /, ''), name = thing.split(' with ')[0];
  const done = (good) => { H.stat(good ? 'c11Chain' : 'c11ChainMiss'); if (good) { rp(H, 15, 'a connection across the shift'); btrust(1); H.PREM.buzz('ok'); try { pc().late.radio('Dispatch', 'Copy. I\'ll call the victim at ' + ch.where + '. They\'ll be glad.'); } catch (e) {} }
    pend(H, ['🔗', 'Connected', good ? 15 : 0, 15, good ? 'You tied it to the theft at ' + ch.where + ': it goes back to its owner, +15 RP' : 'It was from the theft at ' + ch.where + ' this shift. Nobody put it together', 1]); H.saveS(); };
  return [['narr', 'Off to one side: ' + ch.th + '.'], ['choice', ok3([
    ['It matches a theft report from this shift. Hold it.', 1, 'You read the description back to dispatch. It matches, down to the detail.'],
    ['It matches a stolen ' + name + ' from last month. Hold it.', 0, 'Dispatch checks last month. Nothing like it on file.'],
    ['It matches the found property log. Return it later.', 0, 'Nobody has logged one as found. It sits there while you work.']]).map((o) => ({ t: o.t, fx: () => done(o.good), reply: [['narr', o.reply]] })), 'Seen it before?']];
}
// Item 52, contact or cover: with backup on scene (your own request, or a co-op officer), you pick who talks and who
// watches before the three ways. Contact: you do the talking: one more question that brings out a detail, and the
// block's trust for listening. Cover: you stand off and watch, and the way that fits this
// person wears your read mark. Reads backup (game.js c.backup, co-op) and the person's read; feeds the three ways
// (game.js waysChoice), block trust and the debrief.
const ASK1 = { calm: 'They tell you the one thing they left off the call: the time it started, to the minute.', nervous: 'Once you ask it plainly, the part they were scared to say comes out. It changes the picture.', angry: 'Asked straight, they stop shouting long enough to give you the detail that matters.', lying: 'You ask it twice, two ways. The second answer does not match the first.' };
function roles(H, c, lines) {
  const S = H.S; if (!(c.backup || c.coop) || (S.calls || 0) < 8 || c.ops || c.deesc || c.pursuit) return null; const wi = lines.findIndex((l) => l && l[0] === 'choice' && Array.isArray(l[1]) && l[1].filter((o) => o && o.eff).length >= 3); if (wi < 0) return null;
  const it = (c.rules && c.rules.intent) || 'calm', ways = lines[wi][1], EFF = { quiet: 'talk', observe: 'observe', direct: 'enforce' }, BEST = { calm: 'enforce', nervous: 'talk', angry: 'talk', lying: 'observe' };
  const contact = () => { S.c11.role = 'contact'; H.stat('c11Contact'); btrust(1); pend(H, ['🛡️', 'Contact', 0, 0, 'You did the talking while your backup covered: one more question asked, and the block saw you listen (+1 block trust)', 1]); };
  const cover = () => { S.c11.role = 'cover'; H.stat('c11Cover'); ways.forEach((o) => { if (o && EFF[o.eff] === BEST[it]) o.read = true; }); pend(H, ['🛡️', 'Cover', 0, 0, 'You covered while your backup talked: watching first showed you the way that fit, marked with your read', 1]); };
  return [['narr', 'Your backup is out of the car. Two of you, two jobs.'], ['choice', [
    { t: 'You take contact · you talk, they watch', fx: contact, reply: [['narr', 'You step up. Your backup drifts to your off side, eyes on hands.'], ['narr', 'You ask first what made them call right then. ' + (ASK1[it] || ASK1.calm)]] },
    { t: 'You take cover · they talk, you watch', fx: cover, reply: [['narr', 'You hang back at an angle where you can see everything.']] }], 'Contact or cover?']];
}
// Item 51, hand-off with notes: when you take one holding call and other units split the rest, and you have cleared that
// kind of call well before, you can leave the other unit one note. A note from what worked for you gets a thank-you on
// the air a little later (5 RP, a point of block trust); a careless one gets a word back. Reads holding.js and the call
// cards (your last call of that kind); feeds RP, block trust and the radio (through PACE.beat).
export function handoff(H, passed, unit) {
  const S = H.S, P = pc(); if (!P || (S.calls || 0) < 10 || S.c11.ho === shNo()) return null;
  const o = (passed || []).find((x) => { const e = (S.ccard || {})[cadType(x.title || '')]; return e && e.last && e.last.ch && /[SA]/.test(e.last.g || ''); }); if (!o) return null; S.c11.ho = shNo();
  const e = S.ccard[cadType(o.title)], tip = clip(e.last.ch.replace(/^\W+/, ''), 52).replace(/[.]$/, ''), u = unit || 'the other unit';
  const later = (good) => { H.stat(good ? 'c11NoteOk' : 'c11NoteBad'); try { P.PACE.beat(() => { try { P.late.radio(u, good ? (S.cs || 'Unit') + ', thanks for the note on ' + (o.where || 'that call') + '. It went the way you said.' : 'Heads up, ' + (S.cs || 'Unit') + ': ' + (o.where || 'that call') + ' was not what your note said. We sorted it.'); if (good) { rp(H, 5, 'a note that helped another unit'); btrust(1); H.PREM.buzz('ok'); } } catch (er) {} }, { after: 40, key: 'c11ho' }); } catch (er) {} };
  return [['narr', u + ' takes the ' + String(o.title || 'call').toLowerCase() + '. You have had one like it.'], ['choice', [
    { t: 'Note: "Last one like it, what worked: ' + tip.toLowerCase() + '."', fx: () => later(true) },
    { t: 'Note: "Caller there tends to stretch it. Keep it short and move on."', fx: () => later(false) },
    { t: 'Note: "Usually nothing on those. Shouldn\'t take you long at all."', fx: () => later(false) },
    { t: 'No note this time', fx: () => {}, bye: 1 }], 'A note for ' + u + '?']];
}
// the debrief's row for whatever this call's extra beat was (polish.js), and the supervisor's grade-based settle
export function rows(H) { const S = H.S, c = S.c11 || {}; if (!c.row || Date.now() - (c.rowAt || 0) > 9e5) return []; const r = c.row; c.row = null; return [r]; }
export function settle(H, g) { const S = H.S, c = S.c11 || {}; if (!c.supK) return ''; const k = c.supK; c.supK = null; if (k !== 'now') return ''; const C = pc() && pc().COND; const up = /[SA]/.test(g), dn = /[CD]/.test(g); if (C && (up || dn)) C.bump(up ? 1 : -1); H.saveS(); css(); return up ? 'You owned it: +1 standing.' : dn ? 'It rested on you: -1 standing.' : ''; }
// the next roll call: the sergeant mentions the call you asked her out on
export function rollNote(H) { const c = (H.S.c11 || {}).rc; if (!c || c.sh === shNo()) return null; H.S.c11.rc = null; H.saveS(); return ['Sgt. Castillo', 'Last shift at ' + c.where + ', ' + (H.S.cs || 'you') + ' asked me out on a ' + (c.k === 'juv' ? 'juvenile' : 'possible use of force') + ' before it was a problem. That is the job.', 'Asking early protected the call and the cadet.']; }
// on the debrief: the last thing that person said on this call, with how it left them. Returns { html, q } or null
export function quote(H, d, g, esc) {
  const S = H.S, q = S.lastQ, P = pc(); if (!q || !d || q.where !== (d.where || '') || Date.now() - q.at > 9e5 || !P) return null; S.lastQ = null;
  const log = P.DLG_LOG || []; let e = null; for (let i = log.length - 1; i >= 0 && !e; i--) { const x = log[i]; if (x && x.name === q.name && x.text && x.text[0] !== '(') e = x; } if (!e) return null; /* backwards in place: no copy of the log per debrief */
  const t = clip(e.text, 150); if (t.length < 8) return null; css();
  const ok = /[SAB]/.test(g || ''), felt = (FELT[ok ? 'good' : 'bad'][q.intent] || (ok ? 'glad you came' : 'not satisfied'));
  return { q: { t, who: q.name, felt }, html: '<blockquote class="dbfQ">“' + esc(t) + '”<small>' + esc(q.name) + ' · ' + esc(felt) + '</small></blockquote>' };
}

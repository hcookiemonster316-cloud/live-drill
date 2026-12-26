// Radio and dispatch, part two (mechanics 500, polish12). Loaded by radio11.js after it installs, in idle time. One
// five-second check and one click listener; nothing per frame.
//
// Items 237 and 250, merged: open requests. In a quiet stretch (between calls, after ten, once a shift, through
// PACE.beat), dispatch asks the air for any unit near a place: a stalled car, an older man who seems lost, a bag left at
// a shop, or, when it's raining, water over the road at an underpass (250). A chip under the radio says I'm close: tap it,
// a cue stands at the place, and when you get there one choice settles it, the policy way (turn cars around at the
// water; never drive through it). Done right: 10 RP (12 for the water), a point of block trust, dispatch's thanks and a
// line in the watch log. Ignore it and nothing is lost: another unit takes it. Reads the radio, the weather (FX.rain) and
// the places on the map; feeds RP, block trust, the watch log and the radio.
//
// Item 241, officer down: everyone rolls. Rare (after 25 calls, at most once every six shifts, between calls, through
// PACE.beat), another unit calls for help and dispatch sends every unit. The strip turns red. Tap Rolling: first how you
// run it (lights and siren, and you still clear every red: a crash on the way in helps nobody), then, with four units
// already on the officer, where you are useful (the gap: the alley he ran down, or the street rescue needs). Both done
// right: 60 RP, a commendation in your career file and a point of standing; the officer thanks you on the air later.
// Reads the radio and the unit names; feeds RP, the career file (conduct.js), standing and the watch log.
//
// Item 236, the tac channel at big events: on a special shift (the storm, the festival, the blackout, the parade;
// special.js), dispatch moves event traffic to TAC 2. Tap Switch to TAC 2 and the strip says so, the district's small
// talk stays off your radio, and before each of the night's stops the event sergeant says on tac what is next and
// where. Each stop handled right while you are on tac pays 4 RP more. The night ending takes you back to the main
// channel. Reads special.js; feeds the radio strip, radiolife.js (small talk holds) and RP.
//
// Item 243, MDT messages: after a call where a backup unit came out to you, a chip under the radio offers a car-to-car
// thanks on the MDT. Send it and the unit writes back (3 RP), it goes on the squad shelf (MDT messages), and that unit
// remembers: the next time you call for backup, it says so on the way. Reads the call's backup (game.js aiBk); feeds RP,
// the squad shelf (squadroom.js) and the radio.
//
// Item 247, dead spots: some rooms have no signal (a parking garage, a warehouse, the rail yard's sheds, a vault, a
// cellar). Walk into one and the radio strip says NO SIGNAL; a chip under the radio can't send from there (step out
// first). Each dead spot you find goes in your notes (5 RP the first time), so you know before an emergency. Reads the
// room you're in (game.js inside); feeds the radio strip, the ack chips and RP.
//
// Item 248, the scanner off duty: every few shifts, the evening menu can offer an evening with the scanner low on the
// counter (only when nothing else from mechb.js's list is due, so the menu grows by one at most). You hear how other
// units' calls came out and one thing that catches your ear: a car seen twice near a place in your district. Pin it,
// and next shift a mark stands at that place: look into it and one choice settles it (8 RP, a point of block trust).
// Or turn it off and sleep (morale). Reads the evening menu (offtime.js via MB.offOpt) and the places on the map;
// feeds the next shift's street (a cue), RP, block trust and morale.
//
// Item 249, each district's channel: the first time you work a district (after five calls), its dispatcher tells you
// on the air the one thing they want on their channel (Velvet: location first; Winnie Drummond: counts; Nadia Coleman:
// full sentences...). Answer their traffic five times there (the ack chip) and they say you have the hang of it: 10 RP,
// and that dispatcher's tone warms (dispatch's warm lines, game.js, read the same streak). Reads the district's
// dispatcher (variety.js); feeds RP and the radio.
//
// Item 232, the pass-down: the shift report's handoff card (talk2.js, item 179) gets one note you can leave the next
// shift: a person from your shift to check on, or a call still holding. Next shift, a little after you go out, the unit
// that picked it up says on the air what came of it (8 RP; a person: a point of block trust; a holding call: it's off
// the board). Reads the watch log's people (watchlog.js) and calls holding (holding.js); feeds the radio, RP and block
// trust. The radio line goes through PACE.beat.
import { MB } from './mechb.js';
const pc = () => window.__pc, esc = (t) => String(t == null ? '' : t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const shNo = () => { const P = pc(); return P && P.MEM ? P.MEM.shiftNo : 0; };
const mock = (k) => /[?&]mock\b/.test(location.search) && !new RegExp('[?&]' + k + '\\b').test(location.search);
let S = null, H = null; const R = () => (S.r12 = S.r12 || {}); /* read fresh each time: nothing holds a stale copy */
export function install(host) {
  H = host; S = H.S; MB.pdHtml = pdHtml; MB.scanOpt = scanOpt; MB.scanPlay = scanPlay; MB.r12 = { pdBack, rqOffer, odStart, deadTick, mdtSend, chAck, tacTick, rqScene, meetTick }; /* tests reach the installed copy through MB */
  document.addEventListener('click', (e) => { const b = e.target && e.target.closest && e.target.closest('.r12Pd button'); if (b) pdPick(+b.dataset.k, b); });
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  setInterval(tick, 5000);
  try { pc().WV().on('call', (c) => { mdtAfter(c); return ''; }); pc().WV().on('ack', () => { chAck(); return ''; }); } catch (e) {}
  setInterval(deadTick, 1000);
  document.addEventListener('click', (e) => { if (!DEAD) return; const b = e.target && e.target.closest && e.target.closest('.ackChip'); if (!b || b.classList.contains('sent')) return; e.stopPropagation(); e.preventDefault(); try { pc().toast('📶 No signal in here. Step outside to call in.'); H.beep(220, .12, 'sawtooth', .02); pc().PREM.buzz('bad'); } catch (er) {} }, true);
  const el = document.getElementById('radio'); if (el) new MutationObserver(() => { const u = R().mdtU, t = (el.lastElementChild || {}).textContent || ''; if (u && t.indexOf(u + ', respond to back') >= 0) { R().mdtU = null; H.saveS(); setTimeout(() => { try { pc().late.radio(u, 'On my way, ' + (S.cs || 'partner') + '. Got your message last time.'); } catch (e) {} }, 3200); } }).observe(el, { childList: true });
}
// ---------- 247: dead spots ----------
const DEADRE = /garage|warehouse|rail|vault|cellar|basement|storage|freezer|bunker|tunnel|substation/i; let DEAD = null;
let FORCED = 0; export function deadTick(force) { if (force === true) FORCED = 1; else if (force === false) FORCED = 0; /* a forced dead spot (tests) holds until it is lifted, so the 1 s tick can't lift it mid-check */
  const P = pc(), inn = P && P.inside, l = inn && inn.lot, nm = l && (l.name || l.kind || ''), dead = !!(FORCED || (nm && DEADRE.test(nm))), el = document.getElementById('radio');
  if (dead && !DEAD) { DEAD = nm || 'here'; if (el) el.classList.add('r12Dead'); const k = ((P && P.W && P.W.did) || 0) + ':' + DEAD; R().dead = R().dead || {}; if (!R().dead[k]) { R().dead[k] = l && l.door ? { x: l.door[0] + .5, y: l.door[1] + 1, d: (P.W && P.W.did) || 0, n: DEAD } : 1; /* kept with its door, so the map can show it */ (S.stat = S.stat || {}).deadSpot = ((S.stat || {}).deadSpot || 0) + 1; H.saveS(); try { P.toast('📶 No signal in ' + DEAD + '. Noted: step out to call in from here.'); H.award(5, 'a dead spot, noted'); } catch (e) {} } }
  else if (!dead && DEAD) { DEAD = null; if (el) el.classList.remove('r12Dead'); }
  deadMarks(P); }
// the dead spots you've found go on the map (polish15: 247's below-bar note), riding unit calls' map hook
function deadMarks(P) { const U = P && P.UC; if (!U || !U.marks || U._r12) return; const m0 = U.marks.bind(U); U._r12 = 1; U.marks = (add) => { m0(add); try { const did = P.W && P.W.did, D = R().dead || {}; for (const k in D) { const o = D[k]; if (o && o.x != null && o.d === did) add('note', o.x, o.y, 'No signal inside ' + o.n + ': call in before you go in', null, true); } } catch (e) {} };
}
// ---------- 248: the scanner off duty ----------
const HEARD = ['the shoplifting at the pharmacy: one in custody, the property back on the shelf', 'the crash on the bridge: both drivers walking, lanes open again', 'a lost dog on Oak: home before the dog knew it was lost', 'a fight at the bus stop: separated, nobody wanted to press it', 'an alarm downtown: the manager forgot the code again'];
export function scanOpt(S0, now) { if ((S.calls || 0) < 15 || (now || shNo()) - (R().scanAt == null ? -99 : R().scanAt) < 3) return null; return { k: 'scan', icon: '📻', t: 'Listen to the scanner at home', sub: 'The city, low on the counter. Something might be worth a look tomorrow.' }; }
export function scanPlay(o, next) {
  const P = pc(), W = P && P.W, lots = W ? (W.lots || []).filter((l) => l.name && l.door) : [], l = lots[(Math.random() * lots.length) | 0], h = HEARD.slice().sort(() => Math.random() - .5); R().scanAt = shNo(); H.saveS();
  const lead = l ? 'A unit runs a gray hatchback near ' + l.name + ' and gets nothing. The second time tonight someone has called it in.' : null;
  const L = [['narr', 'The scanner, low on the counter, while dinner heats up. The city sounds different from the outside.'], ['narr', 'You hear how a few calls came out: ' + h[0] + '; ' + h[1] + '.']];
  if (lead) L.push(['narr', lead], ['choice', [
    { t: 'Pin it and drive past it next shift', fx: () => { R().scanPin = { did: W.did, name: l.name, x: l.door[0] + .5, y: l.door[1] + 1.1, sh: shNo() }; (S.stat = S.stat || {}).scanPin = ((S.stat || {}).scanPin || 0) + 1; H.saveS(); }, reply: [['narr', 'You write ' + l.name + ' on the back of your hand. Old habit.']] },
    { t: 'Turn it off and get some sleep', fx: () => { S.morale = Math.min(100, (S.morale == null ? 70 : S.morale) + 4); H.saveS(); }, reply: [['narr', 'You click it off. The quiet is nice too.']] }], 'Something to follow up?']);
  else L.push(['narr', 'Nothing that needs you. You click it off and sleep well.']);
  P.dialogue(L, next);
}
function scanTick() {
  const p = R().scanPin, P = pc(); if (!p || !P || !P.W || P.W.did !== p.did || p.sh >= shNo() || p.up || P.curCall || !P.free || !P.ia || !P.ia.CUES) return; p.up = 1; H.saveS();
  P.PACE.beat(() => { try { RQC = P.ia.CUES.add({ id: 'r12scan', x: p.x, y: p.y, icon: '📌', label: 'Your scanner pin', tag: 'The gray hatchback', w: 1, ttl: 600000, seenR: 10, kind: 'look', remember: false, act: () => { RQC = null; R().scanPin = null; H.saveS(); rqScene('scan', p.name, ((P.dispatcher && P.dispatcher()) || {}).label || 'Dispatch'); }, gone: () => { RQC = null; R().scanPin = null; H.saveS(); return null; } }); P.toast('📌 Your pin from last night\'s scanner: ' + p.name + '.'); } catch (e) {} }, { key: 'r12scan', after: 30 });
}
// ---------- 243: MDT messages ----------
const MDT_BACK = ['Anytime. That\'s what the second car is for.', 'You\'d do the same. Call me again.', 'Easy one. Glad it stayed that way.'];
function mdtAfter(c) {
  const P = pc(); if (!P || !c || !c.aiBk || !c.aiBk.arrived || (S.calls || 0) < 8 || R().mdtSh === shNo()) return; const u = c.aiBk.name; R().mdtSh = shNo();
  setTimeout(() => { try { P.late.ackChip('💬 MDT: thanks for the cover', () => mdtSend(u)); } catch (e) {} }, 2500);
}
export function mdtSend(u) {
  const P = pc(), cs = S.cs || 'Unit'; (S.stat = S.stat || {}).mdtMsg = ((S.stat || {}).mdtMsg || 0) + 1; R().mdtU = u; H.saveS();
  try { H.beep(1568, .03, 'square', .015); H.beep(1976, .04, 'square', .012, .05); } catch (e) {}
  setTimeout(() => { try { P.late.radio('MDT · ' + u, MDT_BACK[(S.stat.mdtMsg || 0) % MDT_BACK.length]); H.award(3, 'a thank-you on the MDT'); P.PREM.buzz('touch'); } catch (e) {} }, 1800);
  return true;
}
// the unit you thanked writes back later (polish15: 243's below-bar note): once, on a quiet stretch at least a shift
// on, a meet-up on the MDT. Take it and you share ten minutes and a coffee: morale and a word about the beat
const MEET = [['Coffee at {p} in ten? I\'m buying. Owe you for the thank-you.', 'The back booth. {u} slides a coffee over and tells you which corner store owner actually sees everything on the block.'], ['I\'m at {p} on my break. Swing by if the board\'s quiet.', '{u} is leaning on the hood with two cups. Ten minutes of nothing urgent, and a tip about which alley the kids cut through.']];
export function meetTick(force) { const P = pc(), u = R().mdtU; if (!P || !u || !P.W || P.curCall || (!force && (R().meetSh != null || R().mdtSh == null || shNo() - R().mdtSh < 1))) return; R().meetSh = shNo(); H.saveS();
  const lots = (P.W.lots || []).filter((l) => l.name && /coffee|café|cafe|diner|donut|bagel|bakery/i.test(l.name)), p = (lots[(Math.random() * lots.length) | 0] || {}).name || 'the diner', m = MEET[(S.stat && S.stat.mdtMsg || 0) % MEET.length], f = (t) => t.replace(/\{p\}/g, p).replace(/\{u\}/g, u);
  P.PACE.beat(() => { try { H.beep(1568, .03, 'square', .015); P.late.radio('MDT · ' + u, f(m[0])); P.late.ackChip('💬 MDT: meet ' + u, () => { (S.stat = S.stat || {}).mdtMeet = ((S.stat || {}).mdtMeet || 0) + 1; S.morale = Math.min(100, (S.morale == null ? 70 : S.morale) + 6); H.saveS(); P.dialogue([['narr', f(m[1])], ['narr', 'Back in the car, the radio sounds a little friendlier.']], () => { H.award(5, 'coffee with ' + u); try { P.PREM.buzz('ok'); } catch (e) {} }, { kicker: 'MDT · ' + u.toUpperCase() }); }); } catch (e) {} }, { key: 'r12meet', after: 40 }); }
function tick() { try { meetTick(); } catch (e) {} try { pdTick(); } catch (e) {} try { scanTick(); } catch (e) {} try { rqTick(); } catch (e) {} try { odTick(); } catch (e) {} try { tacTick(); } catch (e) {} try { chTick(); } catch (e) {} }

// ---------- 249: each district's channel ----------
const CHAN = { velvet: 'Velvet here. On my channel it is location first, then what you need. Say it once.', disp_drummond: 'Drummond. On my channel we count things: two vehicles, one subject, three blocks. Give me numbers.', disp_coleman: 'Coleman. Full sentences on my channel, please. Copy by itself tells me nothing.', disp_sloane: 'Sloane, nights. Keep it short, keep it calm, and tell me the minute you are clear.', disp_benavides: 'Benavides. If it might end up in court, say the time out loud. I used to type those transcripts.' };
const CHOK = { velvet: 'You talk like you have been on my channel for years.', disp_drummond: 'Good counts all shift. You have the hang of my channel.', disp_coleman: 'Whole sentences, every time. You have the hang of my channel.', disp_sloane: 'Short and calm. You have the hang of my channel.', disp_benavides: 'Clean for the record. You have the hang of my channel.' };
function chTick() {
  const P = pc(); if (!P || !P.W || (S.calls || 0) < 5 || P.curCall || !P.free || mock('chan')) return; const d = P.W.did; R().ch = R().ch || {}; const c = R().ch[d] = R().ch[d] || { n: 0 }; if (c.told) return; c.told = 1; H.saveS();
  P.PACE.beat(() => { try { const D = P.dispatcher(); P.late.radio(D.label, CHAN[D.k] || CHAN.velvet); } catch (e) {} }, { key: 'r12ch', after: 50 });
}
export function chAck() {
  const P = pc(); if (!P || !P.W) return; const c = ((R().ch = R().ch || {})[P.W.did] = R().ch[P.W.did] || { n: 0 }); if (!c.told || c.ok) return; c.n++; if (c.n < 5) { H.saveS(); return; }
  c.ok = 1; (S.stat = S.stat || {}).chanKnown = ((S.stat || {}).chanKnown || 0) + 1; H.saveS();
  setTimeout(() => { try { const D = P.dispatcher(); P.late.radio(D.label, (S.cs || 'Unit') + ', ' + (CHOK[D.k] || CHOK.velvet)); H.award(10, 'learning ' + D.d.short + '\'s channel'); P.PREM.buzz('ok'); } catch (e) {} }, 1600);
}

// ---------- 236: the tac channel ----------
function tacTick() {
  const P = pc(), SP = P && P.SPEC, cur = SP && SP.cur, el = document.getElementById('radio'); if (!P || !SP) return;
  const on = !!(SP.active() && cur && R().tac === cur.no);
  if (R().tacOn && !on) { R().tacOn = 0; if (el) el.classList.remove('r12Tac'); H.saveS(); try { P.late.radio('Dispatch', 'Event units, back to the main channel. Thanks for working it.'); } catch (e) {} return; }
  if (on) { R().tacOn = 1; if (el && !el.classList.contains('r12Tac')) { el.classList.add('r12Tac'); el.dataset.tac = 'TAC 2 · ' + ((SP.SPECIAL[cur.id] || {}).name || 'event'); }
    const next = cur.stops.find((o) => !o.done), gain = (cur.right || 0) - (R().tacR || 0); if (gain > 0) { R().tacR = cur.right; H.award(4 * gain, 'clean work on tac'); }
    if (next && (cur.right || 0) + cur.stops.filter((o) => o.done).length > 0 && R().tacJob !== cur.no && RQ['tac_' + cur.id] && !P.curCall) { R().tacJob = cur.no; H.saveS(); const k = 'tac_' + cur.id, wh = next.name; P.PACE.beat(() => { try { P.late.radio('TAC 2', 'Any event unit near ' + wh + '? ' + RQ[k].label + '. Only tac has this one.'); P.late.ackChip('📻 TAC 2: ' + RQ[k].label, () => { (S.stat = S.stat || {}).tacJob = ((S.stat || {}).tacJob || 0) + 1; rqScene(k, wh, 'TAC 2'); }); } catch (e) {} }, { key: 'r12tacjob', after: 20 }); } /* the event's own job: only units on TAC 2 hear it */
    if (next && R().tacS !== cur.no + ':' + next.i && !P.curCall) { R().tacS = cur.no + ':' + next.i; const st = (SP.SPECIAL[cur.id].stops || [])[next.i] || {}; try { P.late.radio('TAC 2', (st.title || 'Next stop') + ' at ' + next.name + ' is next. Take it slow and tell me when you\'re there.'); } catch (e) {} }
    return; }
  if (!SP.active() || !cur || R().tacAsk === cur.no || P.curCall || !P.free) return; R().tacAsk = cur.no; R().tacR = cur.right || 0; H.saveS();
  P.PACE.beat(() => { try { P.late.radio('Dispatch', 'Event units, ' + ((SP.SPECIAL[cur.id] || {}).name || 'event') + ' traffic is on TAC 2. Switch over.'); P.late.ackChip('📻 Switch to TAC 2', () => { R().tac = cur.no; (S.stat = S.stat || {}).tac = ((S.stat || {}).tac || 0) + 1; H.saveS(); try { H.beep(1320, .04, 'square', .02); H.beep(1760, .05, 'square', .015, .06); } catch (e) {} tacTick(); }); } catch (e) {} }, { key: 'r12tac', after: 8 });
}


// ---------- 241: officer down ----------
let OD = 0;
function odTick() {
  const P = pc(); if (!P || OD || (S.calls || 0) < 25 || shNo() - (R().od == null ? -99 : R().od) < 6 || P.curCall || !P.free || /[?&]calm\b/.test(location.search) || mock('offdown') || Math.random() > .25) return;
  R().od = shNo(); H.saveS(); P.PACE.beat(() => odStart(), { key: 'r12od', after: 90 });
}
export function odStart() {
  const P = pc(); if (!P || !P.W || OD || P.curCall) return false; const lots = (P.W.lots || []).filter((l) => l.name), l = lots[(Math.random() * lots.length) | 0], where = l ? l.name : 'the rail yard', u = '2-Bravo-9', dn = ((P.dispatcher && P.dispatcher()) || {}).label || 'Dispatch'; OD = 1;
  const el = document.getElementById('radio'); if (el) el.classList.add('r11ET');
  try { P.late.radio(u, 'Officer needs help! ' + where + '! He\'s fighting me!'); setTimeout(() => P.late.radio(dn, 'All units, officer needs assistance, ' + where + '. All units respond.'), 1100); H.beep(1050, .25, 'square', .03); H.beep(1050, .25, 'square', .03, .35); P.PREM.buzz('p1'); } catch (e) {}
  const off = () => { OD = 0; if (el) el.classList.remove('r11ET'); };
  setTimeout(() => { if (OD === 1) { off(); try { P.late.radio(dn, 'All units, ' + u + ' is code 4. Slow it down.'); } catch (e) {} } }, 60000);
  try { P.late.ackChip('🚨 Rolling', () => { OD = 2; odScene(u, where, dn, off); }); } catch (e) { off(); return false; }
  return true;
}
function odScene(u, where, dn, off) {
  const P = pc(), cs = S.cs || 'Unit'; let run = 0, role = 0;
  const done = () => { off(); const good = run && role; (S.stat = S.stat || {})[good ? 'offDownOk' : 'offDownPart'] = ((S.stat || {})[good ? 'offDownOk' : 'offDownPart'] || 0) + 1;
    if (good) { H.award(60, 'officer down: there safe, and useful'); try { const C = P.COND; if (C && C.state) { C.bump(1); C.state.file.push({ id: 'offdown', kind: 'record', sev: 0, what: 'Commended for answering an officer-down call safely and taking the gap at ' + where + '.', owned: true, ans: 'owned', out: 'Commendation', when: Date.now() }); } P.PREM.buzz('moment'); } catch (e) {} }
    else if (run || role) H.award(20, 'officer down: you got there');
    try { P.WL.add('assist', 'Officer down at ' + where + ': ' + (good ? 'there safe, and on the gap' : 'you rolled'), good ? 'Every unit came. You were where nobody else was.' : '', null); } catch (e) {}
    setTimeout(() => { try { P.late.radio(dn, 'All units, ' + u + ' is code 4. Suspect in custody. Thank you all.'); } catch (e) {} }, 1200);
    if (good) P.PACE.beat(() => { try { P.late.radio(u, cs + ', I heard you had the gap at ' + where + '. Thank you. I mean it.'); } catch (e) {} }, { after: 60, key: 'r12odT' });
    H.saveS(); };
  P.dialogue([['narr', 'Every unit in the district is rolling. Your hands are tight on the wheel.'], ['choice', [
    { t: 'Lights and siren, and clear every red before you go', fx: () => { run = 1; }, reply: [['narr', 'You slow at each red, look both ways, and go. You get there in one piece.']] },
    { t: 'Straight through every red at full speed', fx: () => {}, reply: [['narr', 'At Fifth, two cruisers lock brakes in front of you. You make it, shaking. One of them does not.']] },
    { t: 'Cut the wrong way up the one-way to save a block', fx: () => {}, reply: [['narr', 'A delivery van fills the lane. You back out the way you came, a minute lost.']] }].sort(() => Math.random() - .5), 'How you get there matters'],
    ['narr', 'Four units are already on the officer. ' + dn + ': "Nobody has the alley behind ' + where + ', and rescue can\'t get in."'], ['choice', [
    { t: 'Take the alley behind, where he was headed', fx: () => { role = 1; }, reply: [['narr', 'He comes over the back fence right into your light. He stops.']] },
    { t: 'Clear the street so rescue can get in', fx: () => { role = 1; }, reply: [['narr', 'You move two cruisers\' worth of onlookers back. Rescue rolls right up to the officer.']] },
    { t: 'Join the four already on the officer', fx: () => {}, reply: [['narr', 'Five of you on one spot. The alley stays empty, and the second suspect walks out of it.']] }].sort(() => Math.random() - .5), 'Where are you useful?']],
  done, { kicker: 'OFFICER NEEDS ASSISTANCE · ' + where.toUpperCase() });
}


// ---------- 237 + 250: open requests ----------
const RQ = {
  car: { need: 'a stalled car in the travel lane, driver alone', label: 'Stalled car', tag: 'Hazards on, no one helping', open: 'A hatchback sits dead in the lane, hazards blinking. The driver is pushing alone.', opts: [['Lights on behind it, then help push it to the curb', 1, 'It rolls to the curb. Traffic breathes again, and the driver shakes your hand twice.'], ['Wave traffic around it with your hand, no lights', 0, 'A van nearly clips you in the dusk. You get your lights on, late.'], ['Tell the driver to call a tow and go back to patrol', 0, 'You are two blocks away when you hear the horn and the crunch.']] },
  lost: { need: 'an older man asking the same question for an hour', label: 'Older man, asking', tag: 'Someone is worried about him', open: 'An older man in a cardigan asks you which bus goes to Linden Street. He asked the clerk the same thing an hour ago.', opts: [['Sit with him, learn his name, and call his family', 1, 'His daughter was already looking. She is there in fifteen minutes and hugs him for a long time.'], ['Point him to the right bus and wish him well', 0, 'He thanks you and gets on the wrong one. His daughter reports him missing at dinner.'], ['Ask the clerk to keep an eye on him for a while', 0, 'The clerk gets busy. When she looks up again, he has wandered off.']] },
  bag: { need: 'a backpack left behind at a shop since morning', label: 'Left-behind bag', tag: 'The owner is waiting on you', open: 'The owner holds up a blue backpack. Someone left it by the window this morning.', opts: [['Look for a name tag, then log it as found property', 1, 'A student ID in the front pocket. Property calls her that afternoon. Her laptop and her thesis were in it.'], ['Leave it with the shop until somebody comes back', 0, 'Nobody comes back. It sits under the counter for a month.'], ['Tell the owner it has been all day, so toss it', 0, 'It goes in the dumpster. A student calls about it the next day.']] },
  scan: { need: '', label: 'The gray hatchback', tag: 'From last night\'s scanner', open: 'The gray hatchback from the scanner, engine still warm, a ladder strapped to the roof. A man comes out of the house with a coffee.', opts: [['Say hello, ask about the car, and run the tag', 1, 'A roofer, working the house next door. His permit is on the dash. The neighbor who called just never asked. You tell her so, and she laughs at herself.'], ['Write it up for parking and move on', 0, 'He is legal. The ticket gets tossed, and the neighbor still doesn\'t know who he is.'], ['Watch it from down the block for an hour', 0, 'An hour of a man carrying shingles. The neighbor calls it in again tomorrow.']] },
  // the event's own job, heard only on TAC 2 (polish15: 236's below-bar note): one a special shift, between stops
  tac_hurricane: { label: 'Line down in the wind', open: 'A power line lies across the sidewalk, sparking in the rain. Two kids are filming it from a porch.', opts: [['Keep everyone thirty feet back and call the utility', 1, 'The crew cuts the power in twelve minutes. The kids post the video of you waving them inside instead.'], ['Drag it to the gutter with a dry branch, then call', 0, 'The branch was wet. You let go in time, and a sergeant has words for you after.'], ['Tape the block off and leave to answer the next stop', 0, 'A man steps over the tape to his car. The utility crew finds him shaken but fine. Lucky.']] },
  tac_festival: { label: 'A lost little boy', open: 'A boy of about five in a dinosaur shirt is crying by the funnel cake stand. He says his mom has a green hat.', opts: [['Stay put with him and put the green hat out on tac', 1, 'Unit four spots the green hat by the stage in two minutes. She runs the whole way and doesn\'t let go of him.'], ['Walk him through the crowd looking for green hats', 0, 'She came back to the funnel cakes. You were gone. It takes forty minutes to cross paths.'], ['Leave him with the vendor and go search for her', 0, 'The vendor gets a line of customers. The boy wanders off again, and the search starts over.']] },
  tac_blackout: { label: 'Stuck in the elevator', open: 'A building manager waves you down. The elevator stopped between floors when the power went, and someone inside is banging.', opts: [['Talk to them through the doors and get fire rescue going', 1, 'You keep her talking about her cat for twenty minutes. Fire opens the doors, and she asks your name.'], ['Pry the doors open yourself with the manager\'s crowbar', 0, 'The car shifts a few inches. Everyone freezes. Fire takes over and tells you never again.'], ['Tell the manager to wait it out and move on to the stop', 0, 'Her panic attack comes ten minutes later. Fire gets there anyway, with an ambulance this time.']] },
  tac_parade: { label: 'A driver slumped at the wheel', open: 'A float has stopped dead on the route. The driver is slumped and grey, and the crowd is pressing in to see.', opts: [['Check him, call for medics, and clear the crowd back', 1, 'His sugar crashed. The medics have him sitting up and joking before the next float passes.'], ['Climb up and drive the float off the route first', 0, 'Five minutes lost moving a float. The medics reach him late, and he is lucky it was only his sugar.'], ['Hold the parade and wait for the event medics to find him', 0, 'They are working the far end. The crowd films for ten minutes before anyone touches him.']] },
  water: { need: 'water over the road at the underpass. Public works is twenty minutes out', label: 'Water over the road', tag: 'Turn them around', open: 'Brown water sits across both lanes under the bridge. A pickup is creeping toward it.', opts: [['Park short of it, lights on, and turn every car around', 1, 'Public works rolls up with barricades twenty minutes later. Nobody went in.'], ['Wave cars through slowly, one at a time', 0, 'The third car stalls in the middle. Fire has to wade out for the driver.'], ['Drive through it first to see how deep it is', 0, 'Your cruiser bogs down halfway. Now there are two cars in the water.']] }
};
let RQC = null;
function rqTick() {
  const P = pc(); if (!P || !P.ia || !P.ia.CUES || RQC || (S.calls || 0) < 10 || R().rq === shNo() || P.curCall || !P.free || /[?&]calm\b/.test(location.search) || mock('openreq')) return;
  R().rq = shNo(); H.saveS(); P.PACE.beat(() => rqOffer(), { key: 'r12rq', after: 120 });
}
export function rqOffer(kind) {
  const P = pc(); if (!P || !P.W || !P.ia || !P.ia.CUES || P.curCall || RQC) return false; const W = P.W, lots = (W.lots || []).filter((l) => l.name && l.door);
  const far = lots.filter((l) => { const d = Math.hypot(l.door[0] - P.P.x, l.door[1] - P.P.y); return d > 10 && d < 40; }); const l = (far.length ? far : lots)[(Math.random() * (far.length || lots.length)) | 0]; if (!l) return false;
  const k = kind || (P.FX && P.FX.rain ? 'water' : ['car', 'lost', 'bag'][(Math.random() * 3) | 0]), R = RQ[k], dn = ((P.dispatcher && P.dispatcher()) || {}).label || 'Dispatch', where = l.name + (k === 'water' ? ' underpass' : '');
  try { P.late.radio(dn, (k === 'water' ? 'Weather advisory. ' : '') + 'Any unit near ' + where + '? ' + R.need.charAt(0).toUpperCase() + R.need.slice(1) + '.'); } catch (e) {}
  try { P.late.ackChip('📻 I\'m close', () => rqTake(k, l, where, dn)); } catch (e) { return false; }
  return true;
}
function rqTake(k, l, where, dn) {
  const P = pc(), R = RQ[k], cs = S.cs || 'Unit'; (S.stat = S.stat || {}).openReq = ((S.stat || {}).openReq || 0) + 1; H.saveS();
  try { P.late.radio(cs, cs + ', I\'m close. Show me en route to ' + where + '.'); setTimeout(() => P.late.radio(dn, 'Copy, ' + cs + '. Thank you.'), 1200); } catch (e) {}
  const x = l.door[0] + .5, y = l.door[1] + 1.1;
  RQC = P.ia.CUES.add({ id: 'r12rq', x, y, icon: k === 'water' ? '🌊' : '📻', label: R.label, tag: R.tag, w: 2, ttl: 240000, seenR: 10, kind: 'look', remember: false, act: () => { RQC = null; rqScene(k, where, dn); }, gone: () => { RQC = null; try { P.late.radio(dn, cs + ', disregard ' + where + '. Another unit has it.'); } catch (e) {} return null; } });
  try { P.pingAt && P.pingAt(x, y); } catch (e) {}
}
function rqScene(k, where, dn) {
  const P = pc(), R = RQ[k], cs = S.cs || 'Unit'; let pay = k === 'water' ? 12 : /^tac_/.test(k) ? 15 : 10;
  const done = (good) => { if (k === 'scan') pay = 8; (S.stat = S.stat || {})[good ? 'openReqOk' : 'openReqBad'] = ((S.stat || {})[good ? 'openReqOk' : 'openReqBad'] || 0) + 1;
    if (good) { H.award(pay, k === 'water' ? 'a crash that didn\'t happen' : /^tac_/.test(k) ? 'the event\'s own job, on tac' : k === 'scan' ? 'a scanner lead, run down' : 'answering an open request'); try { P.blockTrust(1); P.PREM.buzz('ok'); } catch (e) {} }
    try { P.WL.add('assist', (/^tac_/.test(k) ? (good ? 'TAC 2 job at ' : 'TAC 2 job, rough, at ') : good ? 'Open request at ' : 'Open request, rough, at ') + where + ': ' + R.label.toLowerCase(), good ? 'You were close, and you went.' : ''); } catch (e) {}
    if (k !== 'scan') setTimeout(() => { try { P.late.radio(dn, good ? 'Copy, ' + cs + '. ' + (k === 'water' ? 'Public works has it. Good call turning them around.' : 'Appreciate you taking that one.') : 'Copy, ' + cs + '.'); } catch (e) {} }, 1500); H.saveS(); };
  P.dialogue([['narr', R.open], ['choice', R.opts.map(([t, good, rep]) => ({ t, fx: () => done(!!good), reply: [['narr', rep]] })).sort(() => Math.random() - .5), R.label + ' at ' + where]], () => {}, { kicker: (k === 'scan' ? 'SCANNER PIN · ' : /^tac_/.test(k) ? 'TAC 2 · ' : 'OPEN REQUEST · ') + where.toUpperCase() });
}


// ---------- 232: the pass-down ----------
let PD = [];
function pdOpts() {
  const P = pc(), out = []; if (!P) return out;
  try { const ppl = (P.WL && P.WL.people && P.WL.people()) || [], p = ppl.find((x) => x.who && x.who.name && x.who.where); if (p) out.push({ k: 'who', name: p.who.name, where: p.who.where, t: 'Check on ' + p.who.name + ' at ' + p.who.where }); } catch (e) {}
  try { const hq = (P.HQ && P.HQ()) || null, l = hq && (typeof hq.list === 'function' ? hq.list() : hq.list); const c = Array.isArray(l) && l.find((x) => x && x.title && x.where); if (c) out.push({ k: 'hold', title: c.title, where: c.where, t: String(c.title) + ' at ' + c.where + ' is still holding' }); } catch (e) {}
  return out;
}
export function pdHtml() {
  if ((S.calls || 0) < 5) return ''; PD = pdOpts(); if (!PD.length) return '';
  return '<div class="r12Pd"><small>Leave one pass-down note for the next shift</small>' + PD.map((o, k) => '<button type="button" data-k="' + k + '">📝 ' + esc(o.t) + '</button>').join('') + '</div>';
}
function pdPick(k, b) {
  const o = PD[k]; if (!o) return; R().pd = Object.assign({ sh: shNo() }, o); H.saveS(); (S.stat = S.stat || {}).passDown = ((S.stat || {}).passDown || 0) + 1;
  const box = b.closest('.r12Pd'); if (box) box.innerHTML = '<small>Pass-down left</small><p>📝 ' + esc(o.t) + '. 2-Bravo-7 writes it on the board.</p>';
  try { H.beep(660, .05, 'triangle', .03); H.beep(990, .07, 'triangle', .02, .07); pc().PREM.buzz('touch'); } catch (e) {}
}
function pdTick() {
  const P = pc(), d = R().pd; if (!P || !d || d.sh >= shNo() || d.told || !P.PACE || mock('passdown')) return; d.told = 1; H.saveS();
  P.PACE.beat(() => pdBack(d), { key: 'r12pd', after: 45 });
}
export function pdBack(d) {
  const P = pc(); d = d || R().pd; if (!P || !d) return false; const u = '2-Bravo-7', cs = S.cs || 'Unit';
  const line = d.k === 'who' ? cs + ', your pass-down on ' + d.name + ' at ' + d.where + ': we stopped by. They asked after you.' : cs + ', your pass-down on ' + d.where + ': we cleared the ' + String(d.title).toLowerCase() + '. The caller had been waiting. Good thing we knew.';
  try { P.late.radio(u, line); } catch (e) { try { P.radio(u, line); } catch (er) {} }
  setTimeout(() => { try { H.award(8, 'a pass-down that got used'); if (d.k === 'who') P.blockTrust(1); P.PREM.buzz('ok'); } catch (e) {} }, 900);
  R().pd = null; (S.stat = S.stat || {}).passDownUsed = ((S.stat || {}).passDownUsed || 0) + 1; H.saveS(); return true;
}

export const CSS = '#radio.r12Dead{opacity:.55;filter:grayscale(1)}#radio.r12Dead::after{content:"NO SIGNAL";display:block;font:800 .58rem "Meridian Text",system-ui;letter-spacing:.16em;color:#fca5a5}#radio.r12Tac{box-shadow:inset 3px 0 0 #38bdf8}#radio.r12Tac::before{content:attr(data-tac);display:block;font:800 .58rem "Meridian Text",system-ui;letter-spacing:.16em;color:#7dd3fc}.r12Pd{margin-top:8px;display:grid;gap:6px}.r12Pd small{font:700 .6rem "Meridian Text",system-ui;letter-spacing:.12em;text-transform:uppercase;color:#94a3b8}.r12Pd button{all:unset;cursor:pointer;padding:8px 10px;border-radius:8px;background:rgba(148,163,184,.12);box-shadow:inset 0 0 0 1px rgba(148,163,184,.28);font-size:.8rem;color:#e2e8f0}.r12Pd button:hover,.r12Pd button:focus-visible{background:rgba(245,184,0,.16);box-shadow:inset 0 0 0 1px #f5b800}.r12Pd p{margin:0;font-size:.8rem;color:#e2e8f0}';

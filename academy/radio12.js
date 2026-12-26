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
// run it (lights and siren, and you still clear every red: a crash on the way in helps nobody), then the drive across the
// district (polish16: the siren on, the route set to a red mark in the far half of the district, units sounding off as you
// close in; a curb strike or hard stop while you drive yourself costs the safe run), then, with four units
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
  H = host; S = H.S; MB.pdHtml = pdHtml; MB.scanOpt = scanOpt; MB.scanPlay = scanPlay; MB.r12 = { pdBack, rqOffer, odStart, odArrive, chOffer, chClear, deadTick, mdtSend, chAck, tacTick, rqScene, meetTick }; /* tests reach the installed copy through MB */
  document.addEventListener('click', (e) => { const b = e.target && e.target.closest && e.target.closest('.r12Pd button'); if (b) pdPick(+b.dataset.k, b); });
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  setInterval(tick, 5000);
  try { pc().WV().on('call', (c) => { mdtAfter(c); chAfter(c); return ''; }); pc().WV().on('ack', () => { chAck(); return ''; }); } catch (e) {}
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
// polish16 (249's below-bar note): the channel is learned by how you talk on it, not by any chip you tap. After a call in
// a district whose dispatcher has told you their rule, a chip under the radio offers to clear it on the air in one of two
// ways: one the way this dispatcher wants it, one that's fine anywhere else. Three clears their way and they say you have
// the hang of it (10 RP, their warmer tone); the other way gets their rule back, once a shift, and costs nothing. Once
// you have it, the chip stops asking. Only one prompt at a time: it waits for the street and any other chip.
const CHWAY = {
  velvet: [(w) => w + '. ' + cs() + ' clear, Code 4.', (w) => cs() + ' clear, Code 4, at ' + w + '.', 'Location first, ' + '{cs}' + '. Then the rest.'],
  disp_drummond: [(w) => 'Clear at ' + w + '. Zero hurt, one report, Code 4.', (w) => 'Clear at ' + w + '. Nobody hurt, report to follow, Code 4.', 'Numbers, {cs}. Zero hurt, one report. Count it for me.'],
  disp_coleman: [(w) => 'I am clear at ' + w + ', and the call is Code 4.', (w) => 'Clear. ' + w + '. Code 4. Copy.', 'Full sentence, {cs}. Tell me what you mean.'],
  disp_sloane: [(w) => 'Clear at ' + w + '. Code 4.', (w) => 'All done at ' + w + ', we are good here, Code 4.', 'Shorter, {cs}. Clear, where, Code 4.'],
  disp_benavides: [(w) => 'Clear at ' + w + ', ' + hhmm() + ' hours. Code 4.', (w) => 'Clear at ' + w + ', a minute ago. Code 4.', 'The time, {cs}. Out loud. It goes in the record.']
};
const cs = () => S.cs || 'Unit', hhmm = () => { const P = pc(), h = (P && P.hourNow ? P.hourNow() : 12); return String(Math.floor(h)).padStart(2, '0') + String(Math.floor(h % 1 * 60)).padStart(2, '0'); };
export function chAck() {} /* any chip used to count (polish12); now only a clear said the dispatcher's way does (chClear) */
export function chAfter(c) {
  const P = pc(); if (!P || !P.W || !c || !c.where) return false; const d = P.W.did, ch = (R().ch = R().ch || {})[d]; if (!ch || !ch.told || ch.ok) return false;
  P.PACE.beat(() => chOffer(c.where), { key: 'r12way', after: 8 }); return true;
}
let CHO = null;
export function chOffer(where, tries) {
  const P = pc(); if (!P || !P.W || CHO) return false; const D = P.dispatcher(), way = CHWAY[D.k] || CHWAY.velvet, ch = ((R().ch = R().ch || {})[P.W.did]) || {}; if (!ch.told || ch.ok) return false;
  const busy = P.curCall || !document.getElementById('modal').hidden || !document.getElementById('dlg').hidden || document.querySelector('.ackChip:not(.sent)') || !document.getElementById('banner').hidden || !document.getElementById('toast').hidden || DEAD;
  if (busy) { if ((tries || 0) < 30) setTimeout(() => chOffer(where, (tries || 0) + 1), 2000); return false; } /* one prompt at a time; gives up after a minute */
  const el = CHO = document.createElement('div'); el.className = 'ackChip r12Way'; const r = document.getElementById('radio') && document.getElementById('radio').getBoundingClientRect(); if (r && r.height) el.style.top = Math.round(r.bottom + 6) + 'px';
  const up = (t) => t.charAt(0).toUpperCase() + t.slice(1), opts = [[up(way[0](where)), 1], [up(way[1](where)), 0]].sort(() => Math.random() - .5);
  el.innerHTML = '<small>📻 Clear it on ' + esc(D.label.replace(/^Dispatch \((.*)\)$/, '$1')) + '\'s channel</small>' + opts.map(([t, k]) => '<button type="button" data-k="' + k + '">' + esc(t) + '</button>').join('');
  document.body.appendChild(el); requestAnimationFrame(() => el.classList.add('in'));
  const gone = () => { if (CHO !== el) return; CHO = null; el.classList.remove('in'); setTimeout(() => el.remove(), 300); }, t = setTimeout(gone, 20000);
  el.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; e.stopPropagation(); clearTimeout(t); chClear(b.textContent, b.dataset.k === '1', way[2]); el.classList.add('sent'); b.classList.add('on'); setTimeout(gone, 600); });
  return true;
}
export function chClear(said, fit, fix) {
  const P = pc(); if (!P || !P.W) return; const D = P.dispatcher(), c = ((R().ch = R().ch || {})[P.W.did] = R().ch[P.W.did] || { n: 0 });
  try { P.late.radio(cs(), said); P.PREM.buzz('ok'); } catch (e) {}
  if (!fit) { const once = R().chFix !== shNo() + ':' + P.W.did; R().chFix = shNo() + ':' + P.W.did; H.saveS(); setTimeout(() => { try { P.late.radio(D.label, once ? fix.replace('{cs}', cs()) : 'Copy, ' + cs() + '.'); } catch (e) {} }, 1400); return; }
  c.n = (c.n || 0) + 1; if (c.n < 3) { H.saveS(); setTimeout(() => { try { P.late.radio(D.label, 'Copy, ' + cs() + '. Like that.'); } catch (e) {} }, 1400); return; }
  c.ok = 1; (S.stat = S.stat || {}).chanKnown = ((S.stat || {}).chanKnown || 0) + 1; H.saveS();
  setTimeout(() => { try { P.late.radio(D.label, cs() + '. ' + (CHOK[D.k] || CHOK.velvet)); H.award(10, 'learning ' + D.d.short + '\'s channel'); P.PREM.buzz('ok'); } catch (e) {} }, 1600);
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
  const P = pc(); if (!P || !P.W || OD || P.curCall) return false; const lots = (P.W.lots || []).filter((l) => l.name && l.door), d = (l) => Math.hypot(l.door[0] - P.P.x, l.door[1] - P.P.y);
  /* across the district: the far half of the named places (polish16: 241 is a drive, not a talk in the car) */
  const far = lots.slice().sort((a, b) => d(b) - d(a)).slice(0, Math.max(1, Math.ceil(lots.length / 2))).filter((l) => d(l) > 14), l = far.length ? far[(Math.random() * far.length) | 0] : lots[(Math.random() * lots.length) | 0];
  const where = l ? l.name : 'the rail yard', u = '2-Bravo-9', dn = ((P.dispatcher && P.dispatcher()) || {}).label || 'Dispatch'; OD = 1;
  const el = document.getElementById('radio'); if (el) el.classList.add('r11ET');
  try { P.late.radio(u, 'Officer needs help! ' + where + '! He\'s fighting me!'); setTimeout(() => P.late.radio(dn, 'All units, officer needs assistance, ' + where + '. All units respond.'), 1100); H.beep(1050, .25, 'square', .03); H.beep(1050, .25, 'square', .03, .35); P.PREM.buzz('p1'); } catch (e) {}
  const off = () => { OD = 0; ODR = null; globalThis.__pcC3 = 0; window.__pcHold = null; document.body.classList.remove('r12hold'); if (el) el.classList.remove('r11ET'); const ob = document.getElementById('objBar'); if (ob) { ob.classList.remove('r12od'); ob.dataset.t = ''; } };
  setTimeout(() => { if (OD === 1) { off(); try { P.late.radio(dn, 'All units, ' + u + ' is code 4. Slow it down.'); } catch (e) {} } }, 60000);
  try { P.late.ackChip('🚨 Rolling', () => { OD = 2; odRoll(u, l, where, dn, off); }); } catch (e) { off(); return false; }
  return true;
}
// Rolling: one choice, how you'll run it, then the drive itself: the siren on (game.js reads __pcC3), the route set, a
// cue at the place, and the air filling up as units arrive one by one. Getting there (by the route, the keys or on foot)
// opens the last choice: where you are useful. A curb or a crash on the way costs the safe-run half; the time it took is
// on the scene's first line and in the file.
let ODR = null;
function odRoll(u, l, where, dn, off) {
  const P = pc(), cs = S.cs || 'Unit'; let run = 0;
  P.dialogue([['narr', 'Every unit in the district is rolling. ' + where + ' is across the district.'], ['choice', [
    { t: 'Lights and siren, and clear every red before you go', fx: () => { run = 1; }, reply: [['narr', 'Siren on. Slow at each red, look both ways, then go. A crash on the way helps nobody.']] },
    { t: 'Lights and siren, straight through every red you meet', fx: () => {}, reply: [['narr', dn + ': "All units, clear your intersections. We don\'t need a second scene." You ease off, but you meant it.']] },
    { t: 'Lights and siren, the wrong way up the one-way to save a block', fx: () => {}, reply: [['narr', dn + ': "Negative on the one-way. Fire is coming down it." You will have to go around.']] }].sort(() => Math.random() - .5), 'How you get there matters']],
  () => odDrive(u, l, where, dn, off, run), { kicker: 'OFFICER NEEDS ASSISTANCE · ' + where.toUpperCase() });
}
function odDrive(u, l, where, dn, off, run) {
  const P = pc(); if (OD !== 2) return; const cs = S.cs || 'Unit', x = l ? l.door[0] + .5 : P.P.x, y = l ? l.door[1] + 1.1 : P.P.y, t0 = Date.now(), slips = () => { const v = S.drv || {}; return (v.curbs || 0) + (v.hard || 0); }, c0 = slips(); /* the Driving score's own count (smoothdrive.js): a curb strike or a hard stop while you drive yourself; the route never counts against you */
  const R0 = ODR = { x, y, t0, c0, slips, run, u, where, dn, off, hit: 0 }; globalThis.__pcC3 = t0 + 240000; (S.stat = S.stat || {}).offDownRoll = (S.stat.offDownRoll || 0) + 1;
  /* while it's live the objective bar is the officer-down route (game.js objectiveHud asks __pcHold first), and the
     city's own finds wait: new places aren't checked and a found page's chip holds until the scene is over */
  document.body.classList.add('r12hold'); /* a page chip already up steps out until the scene is over */
  window.__pcHold = (ob) => { const p = pc(); if (!p || !p.P) return false; if (R0.done) { if (!ob.hidden) ob.hidden = true; return true; }
    if (ob.dataset.t !== 'r12od') { ob.dataset.t = 'r12od'; ob._a = null; ob._od = null; ob.classList.remove('side'); ob.classList.add('r12od'); ob.innerHTML = '<i class="objArr">➤</i><span><small>Officer needs assistance</small><b>' + esc(where) + ': get there in one piece</b></span><em id="objD"></em>'; }
    if (ob.hidden) ob.hidden = false; const d = Math.hypot(x - p.P.x, y - p.P.y), a = Math.round(Math.atan2((x + y - p.P.x - p.P.y) * .5, (x - y - p.P.x + p.P.y)) * 40) / 40, D = ob._od || (ob._od = ob.querySelector('#objD')), t = d < 2.5 ? 'here' : Math.round(d * 4) * 5 + ' ft';
    if (ob._a !== a) { ob._a = a; ob.firstChild.style.transform = 'rotate(' + a + 'rad)'; } if (D && D.textContent !== t) D.textContent = t; return true; };
  window.__pcHold.g = { x, y, ax: x, ay: y, side: false, lab: 'Officer down' }; /* the guide arrow and its edge pin point here too */
  try { P.late.radio(cs, cs + ', rolling from ' + ((P.W && P.W.D && P.W.D.name) || 'my beat') + '.'); } catch (e) {}
  let cue = null; try { if (P.ia && P.ia.CUES) cue = P.ia.CUES.add({ id: 'r12od', x, y, icon: '🚨', label: 'Officer down', tag: where, w: 3, ttl: 240000, seenR: 60, kind: 'look', remember: false, act: () => odArrive() }); R0.cue = cue; } catch (e) {}
  try { P.goTo && P.goTo(x, y, () => odArrive()); P.pingAt && P.pingAt(x, y); } catch (e) {}
  /* the air fills as you drive: units sound off as you close the distance (a quarter, half and three quarters of the way,
     or on a clock if you're held up), so a short drive and a long one both hear all three before the scene */
  const air = [[.2, 8, '2-Charlie-4', 'Charlie-4, on scene.'], [.45, 18, u, 'He\'s up! He\'s pulling away from me!'], [.7, 28, '1-Adam-3', 'Adam-3 on scene. Two more coming in behind me.']], d0 = Math.max(1, Math.hypot(P.P.x - x, P.P.y - y)); let ai = 0;
  /* arriving any way counts: a 1 s check covers the keys and a walk (the route's own arrival calls in too); curbs on the way count */
  const iv = setInterval(() => { if (ODR !== R0 || R0.done) { clearInterval(iv); return; } const p = pc() && pc().P, dd = p ? Math.hypot(p.x - x, p.y - y) : d0, el = (Date.now() - t0) / 1000;
    if (ai < air.length && (1 - dd / d0 >= air[ai][0] || el >= air[ai][1])) { const [, , who, t] = air[ai++]; try { P.late.radio(who, t); } catch (e) {} } /* one line a second at most */
    if (dd < 3.2) { clearInterval(iv); odArrive(); return; }
    if (Date.now() - t0 > 240000) { clearInterval(iv); R0.done = 1; try { cue && P.ia.CUES.drop(cue); } catch (e) {} off(); try { P.late.radio(dn, 'All units, ' + u + ' is code 4. Suspect in custody. Slow it down.'); P.WL.add('assist', 'Officer down at ' + where + ': you rolled', ''); } catch (e) {} H.award(10, 'officer down: you rolled'); H.saveS(); } }, 1000);
}
export function odArrive() {
  const R0 = ODR, P = pc(); if (!R0 || R0.done || !P) return false; R0.done = 1; R0.secs = Math.round((Date.now() - R0.t0) / 1000); globalThis.__pcC3 = 0; try { if (R0.cue) P.ia.CUES.drop(R0.cue); } catch (e) {}
  const busy = () => !document.getElementById('modal').hidden || !document.getElementById('dlg').hidden; if (busy()) { const w = setInterval(() => { if (!busy()) { clearInterval(w); odScene(R0); } }, 400); return true; } /* the scene never opens under a card */
  odScene(R0); return true;
}
function odScene(R0) {
  const P = pc(), { u, where, dn, off } = R0, cs = S.cs || 'Unit', secs = R0.secs, tt = Math.floor(secs / 60) + ':' + String(secs % 60).padStart(2, '0'), hit = R0.slips() > R0.c0, run = R0.run && !hit; let role = 0;
  try { P.late.radio(cs, cs + ', on scene.'); P.PREM.buzz('ok'); } catch (e) {}
  const done = () => { off(); const good = run && role; (S.stat = S.stat || {})[good ? 'offDownOk' : 'offDownPart'] = ((S.stat || {})[good ? 'offDownOk' : 'offDownPart'] || 0) + 1;
    if (good) { H.award(60, 'officer down: there safe, and useful'); try { const C = P.COND; if (C && C.state) { C.bump(1); C.state.file.push({ id: 'offdown', kind: 'record', sev: 0, what: 'Commended for answering an officer-down call safely (across the district in ' + tt + ') and taking the gap at ' + where + '.', owned: true, ans: 'owned', out: 'Commendation', when: Date.now() }); } P.PREM.buzz('moment'); } catch (e) {} }
    else if (run || role) H.award(20, 'officer down: you got there');
    try { P.WL.add('assist', 'Officer down at ' + where + ': ' + (good ? 'there safe in ' + tt + ', and on the gap' : 'you rolled'), good ? 'Every unit came. You were where nobody else was.' : hit ? 'A rough drive in. Get there in one piece.' : '', null); } catch (e) {}
    setTimeout(() => { try { P.late.radio(dn, 'All units, ' + u + ' is code 4. Suspect in custody. Thank you all.'); } catch (e) {} }, 1200);
    if (good) P.PACE.beat(() => { try { P.late.radio(u, cs + ', I heard you had the gap at ' + where + '. Thank you. I mean it.'); } catch (e) {} }, { after: 60, key: 'r12odT' });
    H.saveS(); };
  const how = hit ? 'A curb, a hard stop: you are here in ' + tt + ', hands shaking. Fast and rattled helps nobody.' : R0.run ? 'Across the district in ' + tt + ', every red cleared. You are here in one piece.' : 'You are here in ' + tt + '. Nobody got hurt on the way, this time.';
  P.dialogue([['narr', how], ['narr', 'Four units are already on the officer. ' + dn + ': "Nobody has the alley behind ' + where + ', and rescue can\'t get in."'], ['choice', [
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

export const CSS = 'body.r12hold .pageChip{display:none!important}body.r12hold #qTrack{opacity:.4;transition:opacity .3s}.objBar.r12od{border-color:rgba(239,68,68,.75)!important;box-shadow:inset 3px 0 0 #ef4444,0 8px 24px rgba(0,0,0,.4)!important}.objBar.r12od .objArr,.objBar.r12od small{color:#f87171}.ackChip.r12Way{display:grid;gap:5px;max-width:min(340px,calc(100vw - 24px));cursor:default;letter-spacing:.02em}.r12Way small{font:800 .58rem "Meridian Text",system-ui;letter-spacing:.14em;color:#e9c46a;text-transform:uppercase}.r12Way button{text-align:left;padding:7px 9px;border:1px solid rgba(233,196,106,.45);border-radius:3px;background:#1c180e;color:#fde68a;font:600 .74rem "Meridian Text",system-ui;cursor:pointer;line-height:1.3}.r12Way button:hover,.r12Way button:focus-visible{border-color:#fde68a;background:#2a2312}.r12Way.sent button{opacity:.4}body:has(#banner:not([hidden])) .r12Way,body:has(#toast:not([hidden])) .r12Way{opacity:0;pointer-events:none}.r12Way.sent button.on{opacity:1;border-color:#4ade80;color:#86efac}#radio.r12Dead{opacity:.55;filter:grayscale(1)}#radio.r12Dead::after{content:"NO SIGNAL";display:block;font:800 .58rem "Meridian Text",system-ui;letter-spacing:.16em;color:#fca5a5}#radio.r12Tac{box-shadow:inset 3px 0 0 #38bdf8}#radio.r12Tac::before{content:attr(data-tac);display:block;font:800 .58rem "Meridian Text",system-ui;letter-spacing:.16em;color:#7dd3fc}.r12Pd{margin-top:8px;display:grid;gap:6px}.r12Pd small{font:700 .6rem "Meridian Text",system-ui;letter-spacing:.12em;text-transform:uppercase;color:#94a3b8}.r12Pd button{all:unset;cursor:pointer;padding:8px 10px;border-radius:8px;background:rgba(148,163,184,.12);box-shadow:inset 0 0 0 1px rgba(148,163,184,.28);font-size:.8rem;color:#e2e8f0}.r12Pd button:hover,.r12Pd button:focus-visible{background:rgba(245,184,0,.16);box-shadow:inset 0 0 0 1px #f5b800}.r12Pd p{margin:0;font-size:.8rem;color:#e2e8f0}';

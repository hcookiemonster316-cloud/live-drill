// The long way back (the playstyle audit: "a low-standing path has no redemption arc of its own"). A cadet with a wrong
// in their file (conduct.js) meets Officer Ramos at the transport van, parked by whatever station they work from: ten
// years ago he kept chasing a kid on a bike after his sergeant called it off, and the kid broke his arm. The notice's
// clean shifts are the floor, he says; the way back is longer. Three beats over at least four shifts, a personal story
// that plays as an escort:
//   1. the offer, at the van (a hook: ride with him next shift);
//   2. the ride: you drive a man to the courthouse down the sally port lane, and he says the arresting officer took his
//      father's watch and it isn't on his property sheet. Every answer reports it (policy holds); they differ in who
//      makes the call and what you learn (a hook: Ramos's review board, and he asks you to speak);
//   3. the climax, his review: IA asks you, a cadet with a file of your own, whether he's ready for patrol. Gray: he's
//      ready (he goes back to patrol, and the van gets a new driver), he's ready but the van needs him (he trains the
//      cadets with files), or not yet (the honest hard answer; he takes it, and it costs you his warmth).
// Whatever you say, telling a board the truth is the way back: your file gets its own entry, standing comes back, and
// the city remembers (the Gazette, Ramos's own talk afterward, the van's cue gone or changed).
// Works in any district (the van comes to your station). Loop: choose how to handle it -> the city remembers -> your
// career grows. Reads the conduct file and standing (S.cond); feeds standing, the file, the hooks (cliff.js rd1, rd2),
// the Gazette (S.gzB), Ramos's talk (convo.js THREADS) and RP. Lazy: truths.js loads it; its check rides the truths'
// one-second tick and adds at most one cue.
import { THREADS } from './convo.js';
import { SEATS } from './rooms.js';

const CAST = { okoro: { name: 'Mr. Okoro', icon: '⌚', role: 'In the back of the transport van' } };
export const wronged = (S) => { const c = S.cond || {}; return (c.file || []).some((x) => x && x.kind !== 'record' && (x.sev || 0) > 0) && (c.standing == null ? 70 : c.standing) < 66; };
export const RIDE = {
  log: { t: '"I\'m putting that on the transport log. The sergeant hears it today."', reply: [['okoro', 'Thank you. That\'s all I wanted. Somebody to write it down.'], ['ramos', 'By the book. Good. Drive.']],
    out: 'The sergeant pulled the property room that afternoon. The watch was there, tagged under the wrong case number. The arresting officer said you could have just asked him.', back: 'You logged the watch yourself, on the van\'s paper. He let you.' },
  ask: { t: '"Tell me exactly when he took it, and what he put it in."', reply: [['okoro', 'At the car. In a little bag. Blue tape on it.'], ['ramos', 'Blue tape is property. Somebody tagged it wrong. Write that down too.']],
    out: 'You found the blue-taped bag yourself at the property room, under the wrong case number, and walked the receipt to the courthouse before his hearing.', back: 'You asked him the right questions and found the watch. He let you look.' },
  ramos: { t: '"Ramos, you\'ve done more of these. How do we report it?"', reply: [['ramos', 'Same as you would. Log, sergeant, property room. I\'ll make the call. My name\'s on the van.'], ['okoro', 'Either of you. Just somebody.']],
    out: 'Ramos made the call on the radio before you reached the sally port gate. The watch turned up in property, tagged under the wrong case number.', back: 'He made the call on the watch. You were in the seat beside him.' } };
export const REVIEW = {
  ready: { t: '"He\'s ready. He let me make the hard call, and he backed it."', reply: [['iacroft', 'Noted. Officer Ramos, you\'ll hear from the board by roll call.'], ['ramos', '(outside, in the hall, he doesn\'t say anything for a while) Thank you. I mean it.']],
    gz: ['Back on Court Street', 'After ten years driving the county\'s transport van, Officer Ramos returns to patrol on Justice Row this week. The van has a new driver.'], line: 'Patrol again. I keep reaching for the van keys. The new driver searches the back seat. I checked.', file: 'Spoke for Officer Ramos at his review board. He went back to patrol.' },
  van: { t: '"He\'s ready. But the van is where he does the most good."', reply: [['iacroft', 'That\'s a different answer than the one we asked for. Noted.'], ['ramos', '(in the hall) You think I\'m a van cop.'], ['ramos', '...You might be right. I hate that you might be right.']],
    gz: ['The Van as a Classroom', 'Officer Ramos will stay on transport and train cadets on notice, who ride the sally port lane with him before their files are signed off.'], line: 'Three cadets with files rode with me this month. One of them searched the back seat before I asked. That one\'s going to make it.', file: 'Told Officer Ramos\'s review board the van needed him. He trains cadets on notice now.' },
  notyet: { t: '"Not yet. He told me himself the notice is only the floor."', reply: [['iacroft', 'That\'s honest. It\'s also his own words. Noted.'], ['ramos', '(in the hall, not looking at you) I did say that.'], ['ramos', 'I didn\'t think you\'d use it. Fair. Still fair.']],
    gz: ['Transport Officer Stays on Transport', 'The review board kept Officer Ramos on the county transport van. Ramos says he will apply again next year.'], line: 'Next year. I\'m applying next year. You can tell them I\'m ready then, if it\'s true.', file: 'Told Officer Ramos\'s review board he wasn\'t ready yet. He stayed on the van.' } };
const STATION = /^(Patrol HQ|Substation|County Courthouse)$/;

export function installRedeem(H) {
  const S = H.S, R = () => (S.redeem = S.redeem || {}), shifts = () => ((S.stat || {}).shifts || 0), HK = () => H.arcs && H.arcs.hooks;
  const cast = () => { const P = globalThis.__pc; if (P && P.TEMP) for (const k in CAST) if (!P.TEMP[k]) P.TEMP[k] = CAST[k]; }; cast();
  const gated = (arr) => { arr._S = S; if (arr._gated) return; arr._gated = 1; arr.filter = function (f, t) { const S0 = this._S || {}; return Array.prototype.filter.call(this, (x, i, a) => (!x.need || x.need(S0)) && f.call(t, x, i, a)); }; }; /* same gate as money.js */
  if (THREADS.ramos) { gated(THREADS.ramos); if (!THREADS.ramos.some((x) => x.k === 'rd')) THREADS.ramos.push({ k: 'rd', need: (S0) => !!((S0.redeem || {}).rv), o: 'How\'s it been, since the review?', get a() { const S0 = THREADS.ramos._S || S, k = (S0.redeem || {}).rv; return (REVIEW[k] || REVIEW.ready).line; },
    r: [['w:I\'m glad you asked me to speak.', 'I\'m glad you said what you meant. Most people say what you want.'], ['c:Do you still drive the sally port lane?', 'Every chance I get. Old habits. Good ones, mostly.'], ['s:My file\'s clean now. Thank you.', 'Your file\'s yours. You did the shifts. I just drove.']] }); }
  const lot = (W) => W.lots.find((l) => l.name && STATION.test(l.name) && l.door);
  function cue(id, l, label, act) { const C = H.cues && H.cues(); if (!C || C.list.some((x) => x.id === id)) return; C.add({ id, x: l.door[0] + .5, y: l.door[1] + 1.6, icon: '🚐', label, tag: l.name, w: 1, ttl: 1e9, seenR: 7, kind: 'look', remember: false, act }); }
  const ts = (place) => ({ kind: 'talk', place, mood: 'quiet', cast: {} });
  const hookQ = (id) => { const hk = HK(), q = hk && hk.open ? hk.open(id) : null; if (q && H.beat) H.beat(() => H.jot('❓ ' + q), { after: 3, key: id }); };
  const pay = (ev) => { const hk = HK(), out = hk && hk.event ? hk.event(ev) : []; (out || []).forEach((a) => { if (H.beat) H.beat(() => H.jot('🧩 ' + a), { after: 2, key: ev }); }); };
  // 1. the offer
  function offer(place) { const lines = [['narr', 'The transport van idles by the station, back doors open. Officer Ramos is searching the back seat with a flashlight, the way he does every time.'],
      ['ramos', 'Heard about your file. The sally port hears everything.'], ['ramos', '2016. A kid on a bike, Court Street. Sergeant called the chase off. I didn\'t. He went down at the curb and broke his arm.'],
      ['ramos', 'Six months on the bench. Then the van. Ten years.'], ['@think', 'He isn\'t telling you this so you\'ll feel better.'],
      ['ramos', 'The notice says clean shifts. That\'s the floor. The way back is longer. Want to walk it?'],
      ['choice', [{ t: '"Show me."', fx: () => { R().st = 1; }, reply: [['ramos', 'Next shift. I\'m driving somebody in. You take the front seat.']] },
        { t: '"I\'ll get there on my own."', fx: () => { R().no = shifts(); }, reply: [['ramos', 'Maybe. The van comes by again. Offer stands.']] }]]];
    H.dialogue(lines, () => { const r = R(); r.sh = shifts(); if (H.buzz) H.buzz('ok'); if (r.st === 1) { hookQ('rd1'); if (H.award) H.award(10, 'the way back'); if (H.stat) H.stat('redeem'); } if (H.saveS) H.saveS(); }, { kicker: 'THE TRANSPORT VAN · OFFICER RAMOS', ts: ts(place) }); }
  // 2. the ride
  function ride(place) { const lines = [['narr', 'Ramos tosses you the van keys. In the back, behind the cage, a man in a work shirt sits very straight.'],
      ['ramos', 'Mr. Okoro. County Courthouse. You drive. Sally port lane, no turns.'], ['narr', 'Halfway down the lane, Mr. Okoro leans toward the cage.'],
      ['okoro', 'Officer. The one who arrested me took my watch off my wrist. It isn\'t on my property sheet. It was my father\'s.'], ['ramos', '(quietly) Your call, cadet. I\'m just the van.'],
      ['choice', Object.keys(RIDE).map((k) => ({ t: RIDE[k].t, fx: () => { R().ride = k; }, reply: RIDE[k].reply.concat([['narr', RIDE[k].out]]) }))]];
    H.dialogue(lines, () => { const r = R(); r.st = 2; r.sh = shifts(); pay('redeem:1'); if (H.award) H.award(20, 'the watch, reported'); if (H.buzz) H.buzz('ok');
      const c = S.cond = S.cond || {}; c.standing = Math.min(100, (c.standing == null ? 70 : c.standing) + (r.ride === 'ramos' ? 2 : 3)); if (r.ride === 'ask') S.insight = (S.insight || 0) + 2;
      if (H.stat) H.stat('redeem'); hookQ('rd2'); if (H.saveS) H.saveS(); }, { kicker: 'A RIDE WITH RAMOS · THE SALLY PORT LANE', ts: ts(place) }); }
  // 3. the review
  function review(place, at) { if (R().done) { H.dialogue([['ramos', '(straightening a collar that doesn\'t need it) Go on. The board writes it up. I\'ll be in the hall.']], () => {}, { kicker: 'OFFICER RAMOS', focus: at || undefined, ts: ts(place) }); return; } const r = R(), back = (RIDE[r.ride] || RIDE.log).back;
    const lines = [['narr', 'A side room at the station. Lt. Croft from Internal Affairs and the district sergeant at a folding table. Ramos in a pressed uniform he hasn\'t worn in ten years.'],
      ['iacroft', 'Cadet. You rode with Officer Ramos. You have a file of your own. We\'re asking you anyway.'], ['@think', back], ['iacroft', 'Is he ready to go back to patrol?'],
      ['choice', Object.keys(REVIEW).map((k) => ({ t: REVIEW[k].t, fx: () => { R().rv = k; }, reply: REVIEW[k].reply }))]];
    H.dialogue(lines, () => { const r = R(), o = REVIEW[r.rv] || REVIEW.ready; r.st = 3; r.sh = shifts(); r.done = 1; pay('redeem:2');
      const c = S.cond = S.cond || {}; c.standing = Math.min(100, (c.standing == null ? 70 : c.standing) + 6); (c.file = c.file || []).push({ id: 'longway', kind: 'record', sev: 0, what: o.file, owned: true, ans: 'owned', out: 'Came back the long way.', sh: shifts(), when: Date.now() });
      { const G = (S.gzB = S.gzB || []); G.push(o.gz); while (G.length > 3) G.shift(); } S.npc = S.npc || {}; if (r.rv !== 'notyet') S.npc.ramos = (S.npc.ramos || 0) + 1;
      if (H.award) H.award(60, 'the long way back'); if (H.stat) H.stat('redeemDone'); if (H.buzz) H.buzz('moment'); if (H.beat) H.beat(() => H.jot('📁 Your file: came back the long way. Standing +6.'), { after: 4, key: 'rdfile' }); if (H.saveS) H.saveS(); }, { kicker: 'OFFICER RAMOS · REVIEW BOARD', focus: at || undefined, ts: ts(place) }); }
  function tick() { const r = R(); if (r.done) return; const W = H.W && H.W(); if (!W || W.did == null) return; const l = lot(W); if (!l) return; const now = shifts();
    if (!r.st) { if (!wronged(S) || (r.no != null && now < r.no + 3)) return; cue('rd_0', l, 'The transport van', () => offer(l.name)); return; }
    if (now <= (r.sh || 0)) return; /* each beat waits for the next shift */
    if (r.st === 1) cue('rd_1', l, 'Ride with Ramos', () => ride(l.name)); else if (reviewDue()) cue('rd_2', l, 'Ramos\'s review, inside', () => { const P = globalThis.__pc; if (P && P.enterBuilding) P.enterBuilding(l); }); }
  // the review board sits in a side room of the station (rooms.js): Lt. Croft at the table, Ramos standing by the wall
  const reviewDue = () => { const r = R(); return !r.done && r.st === 2 && shifts() > (r.sh || 0) && shifts() >= (r.sh || 0) + 2; };
  const SIDE = { hq: [[[15, 3], [15, 4]], [[16, 4], [14, 4]]], substation: [[[13, 3], [14, 3]], [[14, 4], [13, 4]]], courthouse: [[[13, 6], [14, 6]], [[15, 6], [12, 6]]] };
  SEATS.push((I, l) => { if (!reviewDue() || !l || !l.name || !STATION.test(l.name)) return null; const at = SIDE[I.key] || SIDE.courthouse, place = l.name;
    return [{ id: 'iacroft', name: 'Lt. Croft', icon: '📋', look: { sex: 'f', shirt: '#e5e7eb', pants: '#1f2937', hair: '#4b5563', skin: '#c68e63', tie: '#1e3a8a' }, at: at[0], act() { review(place, [this.x, this.y]); } },
      { id: 'ramos', name: 'Officer Ramos', icon: '🚐', look: { sex: 'm', shirt: '#22355e', pants: '#1b2a4a', hair: '#1f2937', skin: '#a0663c' }, at: at[1], act() { review(place, [this.x, this.y]); } }]; });
  return { tick, offer, ride, review };
}

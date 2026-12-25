// Doing it right is the cool thing (the pitch, STYLE.md). This module makes the safe calls land as wins, in picture,
// sound and a buzz, on meters the player already watches. Loop: drive the city -> take a call -> choose how to handle
// it (here) -> your career grows (conduct standing, the debrief). Event-driven: nothing here runs per frame.
//   Mechanics item 6, ending a pursuit lands as a win: terminating a risky pursuit (or handing it to Air One) plays a
//   calm resolve from "End of Watch", the sergeant says "Good call" on the air, the debrief shows the risk you took off
//   the street as a number, and the first few are a commendation and a point of standing in your career file.
//   Mechanics item 226, status that counts (radio discipline): every status you key this shift is counted: en route
//   (Respond), on scene (the key-up card), acknowledging traffic (the chip under the radio) and back in service. A clean
//   one says so where you pressed it ("Sent · 6 clean"); a muddled or missed on-scene call counts against you. Keep it at
//   85% or better over four or more and backup rolls sooner and from closer; dispatch reads the tally back at end of
//   watch. Weave events and two lines in game.js; nothing per frame.
export function installSafeWins(H) {
  const S = H.S;
  // the sim's crash odds if the chase had gone on, out of 100: a base, plus each hazard the chase ran into (the school
  // zone, rain, a crowded hour, a dark road), plus the time it had already run. It is a teaching number, said as one
  function risk(R) { const seen = (R.mk || []).map((m) => m.label).join(' '), FX = H.FX || {}, h = H.hourNow();
    let r = 14 + Math.min(18, Math.round((R.t || 0) / 2));
    if (/Pinecrest|school/i.test(seen) || (R.dec || 0) >= 1) r += 14; if (FX.rain || FX.storm) r += 12; if (h >= 16 && h < 19) r += 10; if (h >= 22 || h < 5) r += 9;
    return Math.max(10, Math.min(72, r)); }
  const GOOD = [['Good call. We have the plate and a direction. That\'s enough.', 'Good call, {cs}. Nobody got hurt. We\'ll find him.', 'Good call. That\'s the hard one, and you made it.'], ['Good call. Let Air One do the work.', 'Good. Air One has him. Bring it down.']];
  // purEnd hands every ending here, with the debrief's rows (the row goes on the same array)
  function pur(R, how, ordered, rows) { if (!R || !(how === 'term' || how === 'air')) return; const r = risk(R);
    if (ordered) { rows.push(['🛡️', 'Risk', r, 100, 'The sim put the crash risk at ' + r + ' in 100 if it went on. The sergeant had to end it; next time, you end it first.', true]); return; }
    rows.push(['🛡️', 'Risk you avoided', r, 100, 'The sim put the crash risk at ' + r + ' in 100 if it went on. You ended it at zero.', true]);
    S.purWins = (S.purWins || 0) + 1; if (H.stat) H.stat('purWin');
    H.sting('stand'); H.buzz('ok');
    const L = GOOD[how === 'air' ? 1 : 0], line = L[(S.purWins - 1) % L.length].replace('{cs}', S.cs || 'Cadet');
    setTimeout(() => { H.radio('Sgt. Castillo', '(over the radio) ' + line); H.chirp('castillo'); }, 1000);
    // a commendation in the career file, and a point of standing for the first three (standing opens the units)
    const C = H.cond && H.cond(); if (C && C.state) { const pt = (S.purStand || 0) < 3 ? 1 : 0; if (pt) { S.purStand = (S.purStand || 0) + 1; C.bump(1); }
      C.state.file.push({ id: 'purwin', kind: 'record', sev: 0, what: 'Commended for ending a pursuit when the risk outweighed the offense' + (how === 'air' ? ' (handed to Air One)' : '') + '.', owned: true, ans: 'owned', out: 'Commendation', when: Date.now() });
      rows.push(['📁', 'Career file', 0, 0, 'Commendation for a safe call' + (pt ? ', +1 standing' : ''), true]); }
    H.saveS(); }
  // radio discipline: this shift's statuses
  const RD = () => { const sh = H.shiftNo(); return S.rdisc && S.rdisc.sh === sh ? S.rdisc : (S.rdisc = { sh, ok: 0, n: 0, miss: 0, a0: AS() }); }, AS = () => ((S.stat || {}).assists || 0) + ((S.stat || {}).claimed || 0) + ((S.stat || {}).asRole || 0);
  function st(ok, what) { const r = RD(); r.n++; if (ok) r.ok++; else r.miss++; if (ok && what === 'ack') { const c = document.querySelector('.ackChip.sent'); if (c) c.textContent = 'Sent · ' + r.ok + ' clean'; } }
  const sharp = () => { const r = RD(); return r.n >= 4 && r.ok / r.n >= .85; };
  // backup: how long dispatch waits for a classmate before a department unit rolls, and how far out that unit starts
  const bkWait = () => (sharp() ? 4000 : 7000), bkFar = () => (sharp() ? 12 : 18);
  const READ = [['Clean traffic all shift, {cs}. Your backup rolled faster for it.', 'That\'s how the channel should sound. Backup knew where you were every time.'], ['Mostly clean, {cs}. Location first, every time, and backup gets there sooner.', 'A few muddled ones. Say where you are first; it gets you help faster.']];
  function endRow() { const r = S.rdisc; if (!r || r.n < 3) return ''; const pc = Math.round(r.ok / r.n * 100), good = pc >= 85, L = READ[good ? 0 : 1], line = L[(r.n + r.ok) % 2].replace('{cs}', S.cs || 'Cadet');
    /* item 242: the read-back sums the shift in one line (calls, assists, the radio grade) in dispatch's voice */ const nc = ((window.__pc || {}).SS || {}).calls || 0, na = r.a0 == null ? 0 : Math.max(0, AS() - r.a0), gr = pc >= 95 ? 'sharp' : good ? 'clean' : pc >= 60 ? 'fair' : 'rough';
    const sum = nc ? (S.cs || 'Cadet') + ', end of watch: ' + nc + ' call' + (nc > 1 ? 's' : '') + (na ? ', ' + na + ' assist' + (na > 1 ? 's' : '') : '') + ', radio ' + gr + '. ' : ''; const said = sum + line.replace(', ' + (S.cs || 'Cadet') + '.', '.');
    return '<div class="drvRow"><b>📻 Radio discipline · ' + r.ok + ' of ' + r.n + ' statuses clean (' + pc + '%)</b><small>En route, on scene, copies and back in service</small><p>Dispatch: ' + said.replace(/</g, '&lt;') + '</p></div>'; }
  function weave(WV) { WV.on('accept', () => st(1, 'en route')); WV.on('ack', () => st(1, 'ack')); WV.on('call', () => st(1, 'clear')); WV.on('end', endRow); }
  return { pur, risk, st, weave, bkWait, bkFar, sharp, get rd() { return RD(); } };
}

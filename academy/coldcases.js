// Cold cases in Records (journey 133): five old files Navarro keeps in a drawer at Records, each a different kind of
// mystery, so each promises a different satisfaction. The Payroll is a whodunit with a suspect list you narrow down;
// The Empty Shelf is a heist told backward (you start at the empty shelf and put the night back in order); Exhibit 12
// is a courtroom puzzle (find the line of testimony that can't be true); The Night Caller is a ghost story that turns
// out to be a person; Seal 0417 is a procedural against the clock (a hearing in three shifts).
// Facts are the gate: a file comes out of the drawer as you learn (10, 20, 30, 40, 50 facts). Its three clues are in
// the city, each at a named place in its district: a soft cue you can look into or drive past (nothing opens on its
// own). Each look is a short scene, a case-file note and 20 RP. With all three, you lay it out for Navarro from the
// case file; the right read closes it (RP, a line in the watch log, a flag the city reads), a wrong one gets her
// pushback and you can come back to it.
// Loop: drive the city -> look into it -> the city remembers. Reads the facts you've learned, the district and the
// shift count; feeds the cues, the case file, the watch log and your RP. Installed by unitcalls.js after boot, on the
// same host and the same one-second tick as the fronts; does nothing between shifts but check one cue.
import { answer } from './answer.js';

export const COLD = [
  { id: 'payroll', icon: '📒', title: 'The Payroll, 1993', kind: 'Whodunit', facts: 10,
    hook: 'Eighteen thousand dollars of Coastline Freight payroll, gone from the office safe on a Friday in 1993. Three people had the combination.',
    sus: [['Aldous Penn', 'the paymaster'], ['Ida Mae Cole', 'the shift clerk'], ['Ray Sutter', 'the night guard']],
    clues: [
      { d: 3, at: 'Coastline Freight', look: 'the 1993 sign-out book', find: 'Mr. Penn signed out sick at noon that Friday. The foreman initialed it. The safe was found open at four.', clears: 0 },
      { d: 4, at: 'Old Stone Church', look: 'the choir\'s 1993 roll book', find: 'Friday choir practice, three to five. Ida Mae Cole, alto, present. Eleven names signed under hers.', clears: 1 },
      { d: 2, at: 'Hook, Line & Sinker', look: 'the 1993 boat registry', find: 'A twenty-two foot boat, bought the Monday after, paid in cash. The buyer signed it Ray Sutter.' }],
    ask: 'Three names. Who took it?', right: 0, why: ['"Penn went home sick, Cole was at choir, and Sutter bought a boat."', '"Cole ran the shift and the safe log. Logs are where you hide it."', '"Penn had the combination and the payroll. It\'s always the paymaster."'],
    yes: [['navarro', 'Ray Sutter. He died in 2004. His daughter still has the boat.'], ['navarro', 'I\'ll write it up anyway. Penn\'s family has wondered for thirty years.']],
    no: [['navarro', 'Hm. Then explain the sign-out at noon. Or eleven people at choir.'], ['navarro', 'I\'ll keep it out. Come back when you\'ve crossed two of them off.']] },
  { id: 'shelf', icon: '🗂', title: 'The Empty Shelf', kind: 'Heist, told backward', facts: 20,
    hook: 'In 2009, sixty old maps left the library\'s locked map room over one weekend. The shelf is still empty. Start there and walk it back.',
    clues: [
      { d: 0, at: 'Downtown Pawn & Loan', look: 'the 2009 pawn slips', find: 'Monday, March 16, 2009: six hand-colored maps of the river, pawned before nine. The ID was real. The man never came back for them.' },
      { d: 4, at: 'Quick Copy & Notary', look: 'the key-cutting log', find: 'Saturday, March 14, 2009: one brass key copied, stamped DO NOT DUPLICATE. Cash. Nobody asked.' },
      { d: 0, at: 'Central Library', look: 'the key sign-out sheet', find: 'The map-room key, signed out Friday, March 13, 2009, at 4:55 p.m. Initials H.D. Back Monday at eight, before anyone looked.' }],
    ask: 'Put the weekend back together. What happened first?', right: 0, why: ['"Friday, the key sign-out. Then the copy, then the pawn shop."', '"Saturday, the copy. Nothing happens without a second key."', '"Monday, the pawn shop. That\'s when the maps first showed."'],
    yes: [['navarro', 'Friday at five to five. Everybody leaving, nobody watching the key sheet.'], ['navarro', 'H.D. is Harlan Dees, the night custodian. He kept the copy. I think he still has the other fifty-four maps.']],
    no: [['navarro', 'That\'s when it showed. Not when it started.'], ['navarro', 'A heist starts with the boring part. Find the boring part.']] },
  { id: 'ex12', icon: '⚖', title: 'Exhibit 12', kind: 'Courtroom puzzle', facts: 30,
    hook: 'A 2001 burglary conviction. The defendant always said he was somewhere else. The whole case is one officer\'s testimony. Read it against the city.',
    clues: [
      { d: 4, at: 'Courthouse Newsstand', look: 'the 2001 almanac', find: 'November 3, 2001. Sunset 5:41 p.m. By nine it had been dark for over three hours.' },
      { d: 4, at: 'County Administration', look: 'the 2001 city work orders', find: 'Palmetto Row\'s streetlight, out from October 29 to November 9, 2001. Waiting on a part.' },
      { d: 2, at: 'Riverside Vet Clinic', look: 'the 2001 surgery book', find: 'November 3, 2001, 8:30 p.m.: emergency surgery on a beagle. Owner waited in the lobby until 10:15. The owner is the defendant.' }],
    ask: 'Which line of the testimony can\'t be true?', right: 1, why: ['"I responded to the call at nine and found the back door open."', '"I saw his face clearly in the daylight on Palmetto Row."', '"He ran north toward the river when I called out."'],
    yes: [['navarro', 'Daylight at nine in November. And the one streetlight was out.'], ['navarro', 'And he was at the vet with his dog. I\'m sending it to the public defender tonight.']],
    no: [['navarro', 'That one could be true. Doors get left open. People run.'], ['navarro', 'Find the one the almanac and the work orders say can\'t be.']] },
  { id: 'caller', icon: '📻', title: 'The Night Caller', kind: 'A ghost story', facts: 40,
    hook: 'Every October 9 at 2:14 a.m., a voice on a dead frequency says "Unit Twelve, clear." Unit Twelve was retired in 1979, the night Ofc. Lena Marsh died.',
    clues: [
      { d: 3, at: 'North Spur Yard', look: 'the old relay box', find: 'An old relay box on a pole, rusted shut on the outside. Inside, a timer and new batteries.' },
      { d: 1, at: 'Corner Cell Repair', look: 'the special orders', find: 'A crystal for a 1970s radio band, ordered every September for ten years. Same customer. Paid in cash. Very polite.' },
      { d: 2, at: 'Bayou Senior Apartments', look: 'who lives on the top floor', find: 'Mr. Amos Reid, 84. Retired. His window looks straight at North Spur Yard. His name is on a 1979 duty roster: Unit Twelve, the other half.' }],
    ask: 'Who is Unit Twelve?', right: 0, why: ['"Her partner. Amos Reid. He still clears her every year."', '"Somebody playing an old tape. A prank that outlived its joke."', '"Nobody. The relay box has been on a timer since 1979."'],
    yes: [['navarro', 'It\'s an unlicensed transmitter. It has to come down.'], ['navarro', 'So Velvet\'s going to read it at roll call instead. Every October 9. "Unit Twelve, clear." I asked. She said yes before I finished.']],
    no: [['navarro', 'A box doesn\'t buy new batteries. Somebody climbs that pole every year.'], ['navarro', 'Who would?']] },
  { id: 'seal', icon: '🔒', title: 'Seal 0417', kind: 'Against the clock', facts: 50, clock: 3,
    hook: 'A 2019 evidence log has an hour no one signed for. The defense wants a new trial over it. The hearing is in three shifts.',
    clues: [
      { d: 3, at: 'County Evidence Storage', look: 'the door log', find: 'The evidence room door opened at 2:10 a.m. and again at 3:10. Nothing signed between.' },
      { d: 0, at: 'Downtown Urgent Care', look: 'the 2019 night log', find: 'The evidence tech was here from 2:20 to 2:55 that night with a cut hand. He couldn\'t have been in the room.' },
      { d: 4, at: 'County Records Annex', look: 'the building\'s alarm record', find: 'Fire alarm, 2:09 a.m., whole building evacuated. All clear at 3:08. False alarm, a toaster.' }],
    ask: 'What happened in the missing hour?', right: 2, why: ['"The tech took the bag to urgent care with him and brought it back."', '"Somebody else signed in that hour and never wrote it in the log."', '"A fire alarm. Everyone was out, the room was locked, the seal held."'],
    yes: [['navarro', 'Evacuation, a locked door, and seal 0417 still whole in the photo. The log has its hour back.'], ['navarro', 'The hearing\'s tomorrow. It\'ll take four minutes.']],
    no: [['navarro', 'Then the seal would be broken. It isn\'t.'], ['navarro', 'Why would everybody leave a room at once?']],
    late: 'The Seal 0417 hearing went ahead without the missing hour. The judge granted a new trial.' }
];

export function installColdCases(H) {
  const S = H.S; if (S.cold && !Array.isArray(S.cold)) { S.coldRec = S.coldRec || S.cold; S.cold = []; } /* a save from 539d789 */
  const rnd = (a) => a[Math.floor(Math.random() * a.length)];
  const st = (id) => { const C = (S.coldRec = S.coldRec || {}); /* S.cold is investigate.js's list of unsolved calls */ return (C[id] = C[id] || { c: [], open: 0, done: 0 }); };
  const nFacts = () => Object.keys(S.facts || {}).length;
  const BACK = ['You write it down and put the cap back on your pen.', 'You photograph it, then the label, then the room.', 'You read it twice. Then you write down where you read it.'];
  // a file comes out of the drawer as you learn; the clocked one starts its clock when it does
  function opens() { let any = null; for (const K of COLD) { const s = st(K.id); if (!s.open && nFacts() >= K.facts) { s.open = 1; s.sh = H.shiftNo ? H.shiftNo() : 0; any = K; } } if (any) { if (H.saveS) H.saveS(); if (H.note) H.note('Cold case in Records: ' + any.title + '. ' + any.hook); if (H.jot) H.jot('Navarro, on your work cell: "I pulled a cold file for you. ' + any.title + '. It\'s in your case file."'); } }
  let cue = null;
  function place() { const C2 = H.cues && H.cues(), W = H.W(), P = H.P(); if (!C2 || !W || !P) return; if (cue && cue._d !== W.did) C2.drop(cue); if (cue && cue._d === W.did && C2.list.indexOf(cue) >= 0) return; cue = null;
    for (const K of COLD) { const s = st(K.id); if (!s.open || s.done) continue; for (let i = 0; i < K.clues.length; i++) { const c = K.clues[i]; if (c.d !== W.did || s.c.indexOf(i) >= 0) continue; const l = W.lots.find((x) => x.name === c.at && x.door); if (!l) continue;
      cue = C2.add({ id: 'cold', x: l.door[0] + .5, y: l.door[1] + 1.1, icon: K.icon, label: 'Look: ' + c.look, tag: 'Cold case', w: 1, ttl: 1e9, seenR: 9, kind: 'look', remember: false, col: '#a5b4fc', act: () => look(K, i) }); cue._d = W.did; return; } } }
  function look(K, i) { const c = K.clues[i], s = st(K.id), C2 = H.cues && H.cues(); if (C2 && cue) C2.drop(cue); cue = null; H.dialogue([['narr', c.find], ['narr', rnd(BACK)]], () => { if (s.c.indexOf(i) < 0) s.c.push(i); if (H.note) H.note(K.title + ' (' + c.at + '): ' + c.find); if (H.award) H.award(20, 'cold case clue'); if (H.sting) H.sting('lead'); if (H.buzz) H.buzz('confirm'); if (H.saveS) H.saveS(); }, { kicker: 'COLD CASE · ' + K.title.toUpperCase() + ' · ' + (s.c.length + 1) + ' OF 3' }); }
  // the clocked file: the hearing goes ahead without you after its shifts run out
  function clock() { const sh = H.shiftNo ? H.shiftNo() : 0; for (const K of COLD) { const s = st(K.id); if (!K.clock || !s.open || s.done || sh - s.sh < K.clock) continue; s.done = -1; (S.flags = S.flags || {})['cold_' + K.id + '_late'] = 1; if (H.saveS) H.saveS(); if (H.log) H.log(K.late); if (H.radio && H.disp) setTimeout(() => H.radio(H.disp().label, 'For the record, units: ' + K.late), 12000); } }
  let lastSh = -1; function tick() { opens(); const sh = H.shiftNo ? H.shiftNo() : 0; if (sh !== lastSh) { lastSh = sh; clock(); } place(); }
  // laying it out: from the case file, with Navarro; the read is a choice, and the reasons are what the clues gave you
  function solve(id) { const K = COLD.find((x) => x.id === id), s = K && st(id); if (!K || s.done || s.c.length < K.clues.length) return;
    const opts = K.why.map((t, k) => ({ t, reply: k === K.right ? K.yes : K.no, fx: () => { if (k === K.right) { s.done = 1; (S.flags = S.flags || {})['cold_' + id] = 1; if (H.award) H.award(150, 'cold case closed'); if (H.log) H.log('Cold case closed: ' + K.title + '.'); if (H.sting) H.sting('cold'); answer('huge', null, { silent: true }); /* its own sting, the huge tier's beat and buzz (item 2) */ } else { s.miss = (s.miss || 0) + 1; if (H.sting) H.sting('fail'); if (H.buzz) H.buzz('touch'); } if (H.saveS) H.saveS(); } })).sort(() => Math.random() - .5); /* the right read isn't always first */
    const lines = [['navarro', K.hook]].concat(K.sus ? [['navarro', 'The names: ' + K.sus.map((x, k) => x[0] + ', ' + x[1] + (K.clues.some((c) => c.clears === k) ? ' (crossed off)' : '')).join('; ') + '.']] : [], [['navarro', K.ask], ['choice', opts, K.title]]);
    if (H.dialogue) H.dialogue(lines, () => {}, { kicker: 'COLD CASE · ' + K.kind.toUpperCase() }); }
  // the case file's drawer: each file, its kind, its clues found, the suspects crossed off, the clock, and Lay it out
  function html(esc) { const open = COLD.filter((K) => st(K.id).open); if (!open.length) return ''; const sh = H.shiftNo ? H.shiftNo() : 0;
    return '<div class="cfCold"><b>Cold cases in Records</b>' + open.map((K) => { const s = st(K.id), n = s.c.length, left = K.clock ? K.clock - (sh - s.sh) : null;
      return '<div class="cfColdRow' + (s.done ? ' done' : '') + '"><span>' + K.icon + '</span><div><b>' + esc(K.title) + '</b><small>' + esc(K.kind) + (s.done === 1 ? ' · closed' : s.done === -1 ? ' · out of time' : ' · ' + n + ' of 3 clues' + (left != null ? ' · hearing in ' + Math.max(0, left) + ' shift' + (left === 1 ? '' : 's') : '')) + '</small>' +
        (K.sus ? '<p>' + K.sus.map((x, k) => (K.clues.some((c, i) => c.clears === k && s.c.indexOf(i) >= 0) ? '<s>' + esc(x[0]) + '</s>' : esc(x[0]))).join(' · ') + '</p>' : '') +
        (s.done ? '' : n < 3 ? '<p>' + K.clues.map((c, i) => s.c.indexOf(i) >= 0 ? '✓ ' + esc(c.at) : '… somewhere in ' + esc(H.dname ? H.dname(c.d) : 'the city')).join('<br>') + '</p>' : '<button type="button" class="cfColdGo" data-cold="' + K.id + '">Lay it out for Navarro</button>') + '</div></div>'; }).join('') + '</div>'; }
  if (typeof document !== 'undefined') document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('[data-cold]'); if (!b) return; if (H.closeModal) H.closeModal(); setTimeout(() => solve(b.dataset.cold), 200); });
  return { tick, html, solve, look, clock, COLD, state: st };
}

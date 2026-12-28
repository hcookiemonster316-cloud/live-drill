import { MB } from './mechb.js'; // the mailbox (mechanics items 120, 125)
// A squad room at Patrol HQ (rec 124): every squad gets a room with its trophy shelf and its board. The shelf fills
// from what the squad does together (backing each other up, routing calls, clean evidence runs, clues shared on the
// radio), in bronze, silver and brass; the board is this week's squad goals. With no squad, the academy class shares
// a room (Pike, Navarro, Mbeki, Tremblay), so it's never an empty page.
// Loop: your career grows; reads the squad, the week's goals and your co-op stats, feeds the squad goals and the hub.
// Cheap: the room is built when you open it; the door only checks which building you're in twice a second.
const SHELF = [['notesHelpful', '📝', 'Notes rated helpful', [1, 10, 25]], ['sqAssist', '🤝', 'Backed up a squadmate', [1, 10, 25]], ['sqDispatch', '🗺️', 'Squad assignments taken', [1, 10, 25]], ['coopGood', '🛡️', 'Co-op calls by the book', [1, 10, 25]],
  ['dispatchGood', '🎧', 'Calls routed right', [3, 15, 45]], ['evidenceRuns', '📦', 'Clean chain of custody', [1, 10, 25]], ['sharedClues', '📻', 'Clues shared on the radio', [1, 10, 25]], ['mutualAid', '🚓', 'Mutual aid across districts', [1, 5, 15]], ['mdtMsg', '💬', 'MDT messages to backup', [1, 10, 25]]];
const TIER = [['Bronze', '#cd7f32'], ['Silver', '#c9d2dc'], ['Brass', '#d4a537']];
const CLASSMATES = [['Pike', 'Patrol · Rank 4'], ['Navarro', 'Detective track · Rank 14'], ['Mbeki', 'K9 · Rank 18'], ['Tremblay', 'Field training · Rank 26']];
export function installSquadRoom(H) {
  const S = H.S, esc = H.esc; let t = 0, chip = null;
  function tick(dt) { if ((t -= dt) > 0) return; t = .5; const lot = H.inside(), dg = document.getElementById('dlg'), md = document.getElementById('modal'), up = (dg && !dg.hidden) || (md && !md.hidden) || !!document.querySelector('.brief.sc:not(.out)'), at = !!lot && /^(hq|substation)$/.test(lot.kind) && !up; /* first-hour playtest: the chip sat over First Watch's dialogue at HQ (a story scene counts as free) */
    if (!chip) { chip = document.getElementById('srChip'); if (!chip) { chip = document.createElement('div'); chip.id = 'srChip'; chip.className = 'dsChip'; chip.hidden = true; document.body.appendChild(chip); } }
    if (at && lot.kind === 'hq') ida();
    if (at && chip.hidden && H.free()) { chip.innerHTML = '<button type="button">🛡️ ' + (S.squad ? 'Squad room' : 'Class room') + (MB.mailN && MB.mailN() ? ' · 📬 ' + MB.mailN() : '') + '</button>'; chip.hidden = false; chip.querySelector('button').onclick = () => { chip.hidden = true; open(); }; } else if ((!at || !H.free()) && !chip.hidden) chip.hidden = true; } /* a talk or a card at the station steps the chip aside (it sat between a choice's heading and its answers) */
  // the property clerk has a place (mech-k's note: Ms. Ida Bell lived only in the shift report): at HQ she stands by the
  // lost and found, named, and you can log the day's tags at her counter any time instead of at the end of watch. She
  // wants every tag right, fears the item that goes missing between hands, and knows every cadet by their handwriting.
  function ida() { const p = typeof window !== 'undefined' && window.__pc, W = p && p.W; if (!W || !W.inside || !W.staff || W.staff.some((s) => s.ida)) return; const c = (W.caches || [])[0], x = c ? c.x - 1 : W.ox + 2.5, y = c ? c.y : W.oy + 8.5;
    W.staff.push({ ida: 1, x, y, npc: { id: 'idabell', name: 'Ms. Ida Bell', icon: '🏷' }, _look: { sex: 'f', shirt: '#475569', pants: '#1f2937', hair: '#e5e7eb', skin: '#8d5524', top: 'jacket' }, act: () => idaTalk(p) }); }
  function idaTalk(p) { const C = S.clerk || { t: 0, n: 0 }, sh = p.MEM ? p.MEM.shiftNo : 0, n = (S.evid || []).filter((r) => r.sh === sh && !/Statement|Vehicle/.test(r.k)).length, logged = C.sh === sh, id = p.sayAs('idabell', { name: 'Ms. Ida Bell', icon: '🏷', role: 'Property room clerk', look: { sex: 'f', shirt: '#475569', pants: '#1f2937', hair: '#e5e7eb', skin: '#8d5524' } });
    const hi = C.t >= 3 ? 'There\'s my careful one. I know your handwriting from across the room now.' : C.t >= 1 ? 'You again. Good. Your last tags were readable, which puts you ahead of most.' : 'Property room. Every item that comes through that door leaves with the same number it came in with.';
    const L = [[id, hi, { ks: { topic: 'property', place: 'Patrol HQ' } }]]; if (logged) L.push([id, 'You\'re logged for today. Go do something I\'ll have to tag tomorrow.']);
    else if (n) L.push(['choice', [{ t: 'Log today\'s ' + (n > 1 ? n + ' items' : 'item') + ' now', fx: () => setTimeout(() => { if (MB.clerk) MB.clerk(); }, 300), reply: [[id, 'Bring them here. One at a time, tags facing me.']] }, { t: 'I\'ll log them at end of watch', reply: [[id, 'Then I\'ll see you at end of watch. Don\'t lose anything between now and then.']] }], 'The property room']);
    else L.push([id, C.n ? 'Nothing from you today. The bins are quiet. I don\'t trust quiet.' : 'When you bag something on a call, it comes to me before you go home. Tag it right and we\'ll get along.']);
    if (H.stat) H.stat('idaTalk'); if (p.dlg) p.dlg(L); }
  function shelf() { const st = S.stat || {};
    return '<div class="srShelf">' + SHELF.map(([k, icon, name, need]) => { const n = st[k] || 0, tier = need.filter((x) => n >= x).length;
      return '<div class="srCup' + (tier ? '' : ' off') + '" style="--c:' + (tier ? TIER[tier - 1][1] : '#3a3f48') + '"><i>' + (tier ? icon : '?') + '</i><b>' + esc(name) + '</b><small>' + (tier ? TIER[tier - 1][0] + ' · ' + n : 'Not yet') + (tier < 3 ? ' · next at ' + need[tier] : '') + '</small></div>'; }).join('') + '</div>'; }
  function open() { const sq = S.squad, mem = sq ? H.squadMembers() : [];
    const who = sq ? (mem.length ? mem.map((m) => '<span>' + esc(m.c || 'Cadet') + '<small>' + esc(m.u || 'patrol') + '</small></span>').join('') : '<span>' + esc(S.cs) + '<small>you</small></span>') : CLASSMATES.map(([n, r]) => '<span>' + esc(n) + '<small>' + esc(n === 'Pike' && S.pikeLu ? '"' + S.pikeLu.t + '"' : r) + '</small></span>').join('') + '<span>' + esc(S.cs) + '<small>you</small></span>';
    const board = sq ? (H.squadPanel() || '') : (H.classBoard() || '<p class="lkSum">Castillo posts the class board every seventh shift.</p>');
    H.openModal('<div class="sceneHead"><b>PATROL HQ · ' + (sq ? 'SQUAD ROOM' : 'CLASS ROOM') + '</b><h2>' + (sq ? esc(sq.name) + ' <em class="srTag">' + esc(sq.tag) + '</em>' : 'Class 26-10') + '</h2><p>' + (sq ? 'Your squad\'s trophies and this week\'s board.' : 'Start or join a squad to get a room of your own. Until then the class shares this one.') + '</p></div>' +
      '<h3 class="srH">Trophy shelf</h3>' + shelf() + '<h3 class="srH">' + (sq ? 'On the roster' : 'Your class') + '</h3><div class="srWho">' + who + '</div>' + (H.mapBase ? '<h3 class="srH">Map table · live</h3><canvas class="srMap" width="420" height="260" aria-label="Where the squad is"></canvas><p class="srMapK"><i class="me"></i>You <i class="sq"></i>' + (sq ? 'Squad' : 'Classmates') + ' <i class="pin"></i>Pins</p>' : '') + '<h3 class="srH">The board</h3>' + board + prepRow() + (H.fronts ? H.fronts() : '') /* the fronts' clocks, pinned beside the board */ + notes() + (MB.mail ? MB.mail(esc) : '') + '<h3 class="srH">Photo wall</h3>' + wall() + '<div class="qAct"><button type="button" id="mClose">Close</button></div>');
    const x = document.getElementById('mClose'); if (x) x.onclick = H.closeModal; document.querySelectorAll('[data-srp]').forEach((b) => b.onclick = () => { H.closeModal(); if (b.dataset.srp === 'prep') H.examPrep(); else H.squadDrill(); }); wireNotes(); mapTable(); if (H.afterOpen) H.afterOpen(); H.stat('squadRoom'); }
  // pinned to the board (2026-12-21): exam prep and the squad drill used to pop up as chips mid-shift; now they wait here,
  // and the roll-call screen says when the prep list is long. Reads the recall list and the squad's drill day.
  function prepRow() { const n = H.prep ? H.prep() : 0, dr = H.drillDue && H.drillDue(); if (n < 3 && !dr) return '';
    return '<div class="srPrep">' + (n >= 3 ? '<button type="button" data-srp="prep"><b>📚 Exam prep</b><small>' + n + ' facts you keep missing · three at a time</small></button>' : '') + (dr ? '<button type="button" data-srp="drill"><b>🛡️ Squad drill of the day</b><small>Same questions for the whole squad</small></button>' : '') + '</div>'; }
  // the map table (interaction rec 79, Sea of Thieves's map table): the district on the table, where the squad is right
  // now and the pins everyone has dropped, redrawn every two seconds while the room is open. With no squad online, your
  // classmates are out on their beats. Cheap: the minimap's cached base, a few dots, only while the modal is open.
  function mapTable() { const cv = document.querySelector('.srMap'); if (!cv) return; const g = cv.getContext('2d'), N = H.N(), base = H.mapBase(), s = base ? base.width / N : 1, k = cv.width / N * .96;
    const sh = H.shiftNo ? H.shiftNo() : 0, mates = CLASSMATES.map(([n], i) => { const a = (sh * 1.7 + i * 1.57) % 6.283; return { c: n, x: N / 2 + Math.cos(a) * N * .28, y: N / 2 + Math.sin(a * 1.3) * N * .28, sq: 1 }; });
    const draw = () => { if (!document.body.contains(cv)) return clearInterval(iv); g.fillStyle = '#3a2a1c'; g.fillRect(0, 0, cv.width, cv.height); g.save(); g.translate(cv.width / 2, cv.height / 2); g.scale(k * .7071, k * .7071 * .62); g.rotate(Math.PI / 4); g.translate(-N / 2, -N / 2);
      if (base) { g.imageSmoothingEnabled = false; g.globalAlpha = .9; g.drawImage(base, 0, 0, N, N); g.globalAlpha = 1; }
      const dot = (x, y, col, r) => { g.fillStyle = col; g.beginPath(); g.arc(x, y, r / k * 2.6, 0, 6.283); g.fill(); };
      if (H.pinDots) H.pinDots((x, y) => dot(x, y, '#facc15', 2.2));
      const live = (H.squadDots ? H.squadDots() : []); (live.length ? live : mates).forEach((m) => { dot(m.x, m.y, '#34d399', 3.2); });
      const P = H.P(); if (P) dot(P.x, P.y, '#60a5fa', 3.6); g.restore();
      { const lg = g.createRadialGradient(cv.width / 2, cv.height / 2, 10, cv.width / 2, cv.height / 2, cv.width * .6); lg.addColorStop(0, 'rgba(255,236,190,.10)'); lg.addColorStop(1, 'rgba(0,0,0,.35)'); g.fillStyle = lg; g.fillRect(0, 0, cv.width, cv.height); } /* the lamp over the table */ g.fillStyle = 'rgba(255,240,200,.08)'; g.fillRect(0, 0, cv.width, 18); g.fillStyle = '#fde68a'; g.font = '800 10px "Meridian",sans-serif'; g.textAlign = 'left'; g.fillText((H.dname ? H.dname() : 'DISTRICT').toUpperCase(), 8, 13); };
    draw(); const iv = setInterval(draw, 2000); }
  // the photo wall (interaction rec 90): the newest six photos you took in photo mode, pinned up crooked
  function wall() { const W0 = S.wall || []; if (!W0.length) return '<p class="lkSum">Take a photo in photo mode and it gets pinned up here.</p>'; return '<div class="srWall">' + W0.slice().reverse().map((p, k) => '<figure style="--r:' + ((k * 37) % 7 - 3) + 'deg"><img src="' + p.src + '" alt="A photo you took' + (p.d ? ' in ' + esc(p.d) : '') + '"><figcaption>' + esc(p.d || '') + ' · shift ' + p.sh + '</figcaption></figure>').join('') + '</div>'; }
  // notes before the exam (interaction rec 88, Kind Words): in the last three days, leave a classmate a line from set phrases
  const NOTES = ['You know this. Read the question twice.', 'Sleep tonight. Cramming at 2 a.m. never helped anyone.', 'Scene safety first. On the exam too.', 'Proud to be in this class with you.'];
  function notes() { const L0 = H.examLeft ? H.examLeft() : 99; if (L0 > 3 || L0 < 0) return ''; const sent = (S.exNotes = S.exNotes || {}); return '<h3 class="srH">Notes before the exam</h3><p class="lkSum">' + L0 + (L0 === 1 ? ' day' : ' days') + ' left. Leave someone a line.</p><div class="srNotes">' + CLASSMATES.map(([n]) => '<div><b>' + esc(n) + '</b>' + (sent[n] ? '<em>"' + esc(sent[n]) + '"</em>' : NOTES.map((t, i) => '<button type="button" data-n="' + esc(n) + '" data-i="' + i + '">' + esc(t) + '</button>').join('')) + '</div>').join('') + '</div>'; }
  function wireNotes() { document.querySelectorAll('.srNotes [data-n]').forEach((b) => { b.onclick = () => { const n = b.dataset.n, t = NOTES[+b.dataset.i]; (S.exNotes = S.exNotes || {})[n] = t; if (H.saveS) H.saveS(); H.stat('examNote'); if (H.toast) H.toast('✉️ Note left for ' + n + '.'); open(); }; }); }
  return { tick, open, shelf, wall };
}

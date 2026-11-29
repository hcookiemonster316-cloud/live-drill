// A squad room at Patrol HQ (rec 124): every squad gets a room with its trophy shelf and its board. The shelf fills
// from what the squad does together (backing each other up, routing calls, clean evidence runs, clues shared on the
// radio), in bronze, silver and brass; the board is this week's squad goals. With no squad, the academy class shares
// a room (Pike, Navarro, Mbeki, Tremblay), so it's never an empty page.
// Loop: your career grows; reads the squad, the week's goals and your co-op stats, feeds the squad goals and the hub.
// Cheap: the room is built when you open it; the door only checks which building you're in twice a second.
const SHELF = [['sqAssist', '🤝', 'Backed up a squadmate', [1, 10, 25]], ['sqDispatch', '🗺️', 'Squad assignments taken', [1, 10, 25]], ['coopGood', '🛡️', 'Co-op calls by the book', [1, 10, 25]],
  ['dispatchGood', '🎧', 'Calls routed right', [3, 15, 45]], ['evidenceRuns', '📦', 'Clean chain of custody', [1, 10, 25]], ['sharedClues', '📻', 'Clues shared on the radio', [1, 10, 25]], ['mutualAid', '🚓', 'Mutual aid across districts', [1, 5, 15]]];
const TIER = [['Bronze', '#cd7f32'], ['Silver', '#c9d2dc'], ['Brass', '#d4a537']];
const CLASSMATES = [['Pike', 'Patrol · Rank 4'], ['Navarro', 'Detective track · Rank 14'], ['Mbeki', 'K9 · Rank 18'], ['Tremblay', 'Field training · Rank 26']];
export function installSquadRoom(H) {
  const S = H.S, esc = H.esc; let t = 0, chip = null;
  function tick(dt) { if ((t -= dt) > 0) return; t = .5; const lot = H.inside(), at = !!lot && /^(hq|substation)$/.test(lot.kind);
    if (!chip) { chip = document.getElementById('srChip'); if (!chip) { chip = document.createElement('div'); chip.id = 'srChip'; chip.className = 'dsChip'; chip.hidden = true; document.body.appendChild(chip); } }
    if (at && chip.hidden && H.free()) { chip.innerHTML = '<button type="button">🛡️ ' + (S.squad ? 'Squad room' : 'Class room') + '</button>'; chip.hidden = false; chip.querySelector('button').onclick = () => { chip.hidden = true; open(); }; } else if (!at && !chip.hidden) chip.hidden = true; }
  function shelf() { const st = S.stat || {};
    return '<div class="srShelf">' + SHELF.map(([k, icon, name, need]) => { const n = st[k] || 0, tier = need.filter((x) => n >= x).length;
      return '<div class="srCup' + (tier ? '' : ' off') + '" style="--c:' + (tier ? TIER[tier - 1][1] : '#3a3f48') + '"><i>' + (tier ? icon : '?') + '</i><b>' + esc(name) + '</b><small>' + (tier ? TIER[tier - 1][0] + ' · ' + n : 'Not yet') + (tier < 3 ? ' · next at ' + need[tier] : '') + '</small></div>'; }).join('') + '</div>'; }
  function open() { const sq = S.squad, mem = sq ? H.squadMembers() : [];
    const who = sq ? (mem.length ? mem.map((m) => '<span>' + esc(m.c || 'Cadet') + '<small>' + esc(m.u || 'patrol') + '</small></span>').join('') : '<span>' + esc(S.cs) + '<small>you</small></span>') : CLASSMATES.map(([n, r]) => '<span>' + esc(n) + '<small>' + esc(r) + '</small></span>').join('') + '<span>' + esc(S.cs) + '<small>you</small></span>';
    const board = sq ? (H.squadPanel() || '') : (H.classBoard() || '<p class="lkSum">Castillo posts the class board every seventh shift.</p>');
    H.openModal('<div class="sceneHead"><b>PATROL HQ · ' + (sq ? 'SQUAD ROOM' : 'CLASS ROOM') + '</b><h2>' + (sq ? esc(sq.name) + ' <em class="srTag">' + esc(sq.tag) + '</em>' : 'Class 26-10') + '</h2><p>' + (sq ? 'Your squad\'s trophies and this week\'s board.' : 'Start or join a squad to get a room of your own. Until then the class shares this one.') + '</p></div>' +
      '<h3 class="srH">Trophy shelf</h3>' + shelf() + '<h3 class="srH">' + (sq ? 'On the roster' : 'Your class') + '</h3><div class="srWho">' + who + '</div><h3 class="srH">The board</h3>' + board + '<div class="qAct"><button type="button" id="mClose">Close</button></div>');
    const x = document.getElementById('mClose'); if (x) x.onclick = H.closeModal; if (H.afterOpen) H.afterOpen(); H.stat('squadRoom'); }
  return { tick, open, shelf };
}

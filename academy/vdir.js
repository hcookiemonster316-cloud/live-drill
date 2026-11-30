// The variety director (balancing pass 1, owner's call 2026-11-29: "if certain mechanics are never seen there's not
// much point in having them"). Every hands-on moment hangs off a kind of call: flares on a crash, the whistle at a dead
// signal, a foot chase when someone runs, an investigation after a burglary, the document desk on a traffic stop, the
// flashlight on a night business check. Left to chance, some of those calls almost never come. The director remembers
// the shift each moment was last offered and, now and then, turns the next ordinary call into the one you haven't seen
// in longest, never twice in a row, at most twice a shift, never on a story or priority call.
// Loop: take a call. Reads the dispatcher's pick and the shift; feeds which call comes next. Cheap: one small table,
// looked at only when dispatch is about to send a call.
const MECHS = [
  { k: 'flares', c: () => ['Crash with a car still in the lane', 2, 'any', 'Two cars, one still sitting in the travel lane. Traffic is coming over the hill.'] },
  { k: 'tdir', c: () => ['Signal out at a busy intersection', 2, 'any', 'The lights are dark and nobody is taking turns. Somebody is going to get T-boned.'] },
  { k: 'foot', c: () => ['Suspect fled on foot', 2, 'any', 'Shoplifter ran out the side door and into the alleys. Gray hoodie.'] },
  { k: 'inv', c: () => ['Burglary just occurred', 2, 'biz', 'Owner came back from lunch to a smashed back door. Register and two laptops gone.'] },
  { k: 'stop', ops: 'traffic', c: () => ['Traffic enforcement', 3, 'any', 'Your sergeant wants eyes on this stretch. Watch for violations and make the stop.'] },
  { k: 'flash', ops: 'business', night: true, c: () => ['Business check', 3, 'any', 'Closed-up strip mall. Owner asked for a walk-through after hours.'] }];
export function installVarietyDirector(H) {
  const S = H.S; let lastK = null;
  function pick() { const sh = H.shiftNo(); S.vdir = S.vdir || { seen: {}, sh: -1, n: 0 }; const V = S.vdir; if (V.sh !== sh) { V.sh = sh; V.n = 0; }
    if (V.n >= 2 || Math.random() > (H.chance ? H.chance() : .3)) return null;
    const night = H.night(), cand = MECHS.filter((m) => (!m.night || night) && m.k !== lastK && sh - (V.seen[m.k] == null ? -99 : V.seen[m.k]) >= 2).sort((a, b) => (V.seen[a.k] == null ? -99 : V.seen[a.k]) - (V.seen[b.k] == null ? -99 : V.seen[b.k]));
    const m = cand[0]; if (!m) return null; V.seen[m.k] = sh; V.n++; lastK = m.k; H.saveS(); return { k: m.k, c: m.c(), ops: m.ops || null }; }
  // a moment you met on your own counts too, so the director doesn't serve it again next call
  function saw(k) { S.vdir = S.vdir || { seen: {}, sh: -1, n: 0 }; S.vdir.seen[k] = H.shiftNo(); }
  // how long since each moment came up, for the census and the balancing passes
  function census() { const sh = H.shiftNo(), V = (S.vdir || { seen: {} }).seen; return MECHS.map((m) => [m.k, V[m.k] == null ? null : sh - V[m.k]]); }
  return { pick, saw, census, MECHS };
}

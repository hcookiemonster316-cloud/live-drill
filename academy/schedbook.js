// The schedule notebook (interaction rec 18, Majora's Mask's Bombers' Notebook) and stakeouts (rec 62, Yakuza 0,
// Sleeping Dogs). The regulars keep routines (polish.js, act2.js); the notebook only knows what you've seen. Pass a
// regular at an hour and the notebook writes it down: "Delgado, mornings: Founders Plaza." The calendar's people list
// reads the notebook, not the routine table, so "where is she now?" is something you learned. Fill all four parts of
// someone's day and you know them better (friendship +1, a small award).
// A stakeout: park and watch a corner. The clock runs fast for an hour of game time while you watch; the regulars move
// on their routines in front of you (so the notebook fills), and something on the corner gives itself away: a car that
// passes three times, a door that opens at the wrong hour. Each gets written down as a lead you can follow.
// Loop: drive the city -> the city remembers. Reads the routines and the clock; feeds the calendar's people list
// (friendship stories) and the leads on the map. Cheap: a check every 2 seconds over the handful of regulars on screen.
const SLOTS = ['Mornings', 'Afternoons', 'Evenings', 'Nights'];
export const slotOf = (h) => (h < 6 ? 3 : h < 12 ? 0 : h < 18 ? 1 : 2);
const ODD = [
  ['A gray sedan rolls past the corner three times, slower each time. Different drivers? No. Same one.', 'A gray sedan circling the corner'],
  ['The back door of the closed shop opens for a minute, someone carries out two boxes, and it shuts again.', 'Boxes out the back of a closed shop'],
  ['Two people meet by the bench, shake hands too long, and walk off in opposite directions.', 'A hand-off by the bench'],
  ['A kid on a bike checks every car door on the block, one after another.', 'Someone checking car doors'],
  ['The same man walks by twice, looking up at the second-floor windows both times.', 'Someone casing second-floor windows']];
export function installSchedBook(H) {
  const S = H.S; let t = 2;
  const book = () => (S.sched = S.sched || {});
  function note(n, slot, place, quiet) { const B = book(), row = (B[n.id] = B[n.id] || {}); if (row[slot] === place) return false; const fresh = row[slot] == null; row[slot] = place;
    if (fresh) { if (!quiet) H.toast('📒 Noted: ' + n.name + ', ' + SLOTS[slot].toLowerCase() + ' at ' + place + '.'); H.beep(1046, .05, 'triangle', .02); H.beep(1318, .06, 'triangle', .02, .06);
      if (Object.keys(row).length === 4 && !row.full) { row.full = 1; H.award(15, 'you know ' + n.name + '’s day'); H.befriend(n.id); H.toast('📒 ' + n.name + ': every part of the day, written down.'); } }
    return fresh; }
  // every 2 s: the regulars close to you are seen, at this hour, at their spot
  function tick(dt, force) { t -= dt; if (t > 0 && !force) return 0; t = 2; if (H.inside() || !H.W()) return 0; const P = H.P(), slot = slotOf(H.hour()), got = [];
    H.regs().forEach((r) => { if (!r.n || !r.n.name || !r.lot) return; if (Math.hypot(r.x - P.x, r.y - P.y) > 9) return; if (note(r.n, slot, r.lot.name || r.lot.kind, true)) got.push(r.n.name); });
    if (got.length && !force && !S.sbIntro) { S.sbIntro = 1; H.toast('📒 Your notebook writes down who is where, and when. It\'s in the calendar.'); } /* after the first time, notes are written quietly: a soft chime, no toast (owner's call, 2026-11-29: less clutter) */ return got.length; }
  // what the calendar says about where someone is: only what you've seen
  function known(n) { const row = book()[n.id] || {}, p = row[slotOf(H.hour())]; return p ? 'Usually at ' + p + ' around now' : 'Not sure where at this hour'; }
  function rowHtml(n) { const row = book()[n.id] || {}, now = slotOf(H.hour()); return '<span class="sbRow">' + SLOTS.map((s, i) => '<i class="' + (row[i] ? 'k' : '') + (i === now ? ' now' : '') + '" title="' + H.esc(s + ': ' + (row[i] || 'not seen yet')) + '">' + H.esc(row[i] ? s[0] + ' · ' + row[i] : s[0] + ' · ?') + '</i>').join('') + '</span>'; }
  // a stakeout: an hour of game time while you watch; returns what you saw
  function stakeout(done) { if (H.busy()) return; const P = H.P(), W = H.W(); if (!W) return; const h0 = H.hour(); let seen = 0; H.toast('👀 Stakeout. You settle in and watch the corner.'); H.lock(true);
    const steps = 6; let k = 0; const odd = Math.random() < .7 ? ODD[Math.floor(Math.random() * ODD.length)] : null, at = 2 + Math.floor(Math.random() * 3);
    const step = () => { k++; H.advance(10); seen += tick(0, true); if (odd && k === at) { H.say(odd[0]); H.beep(392, .12, 'sine', .03); H.buzz('tap'); }
      if (k < steps) { setTimeout(step, 650); return; }
      H.lock(false); (S.stat = S.stat || {}).stakeouts = (S.stat.stakeouts || 0) + 1; if (odd) H.lead(odd[1], P.x, P.y);
      const msg = (odd ? 'Worth writing down: ' + odd[1].toLowerCase() + '.' : 'Quiet hour. Nothing gave itself away this time.') + (seen ? ' ' + seen + ' new line' + (seen === 1 ? '' : 's') + ' in the notebook.' : '');
      H.toast('👀 ' + msg); if (done) done({ odd: odd ? odd[1] : null, seen, h0 }); };
    setTimeout(step, 500); }
  return { tick, known, rowHtml, stakeout, note, SLOTS, get book() { return book(); } };
}

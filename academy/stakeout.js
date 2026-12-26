// Stakeouts (STORYARCS.md section 7, a new quest type): when you look into a front's portent, you can stay and watch
// the faction's turf instead of writing it up and leaving. Three things happen in front of you, one at a time. Each
// time you choose: log it and keep watching, or move in now. Moving in early gets you one thing and burns the watch
// (they know your car). One beat tempts a move policy doesn't allow (a stop with no reason, a chase through a red
// light); it never pays. Watch it through and the last beat asks one question from the district's lessons: know it,
// and the stakeout counts double against the faction and puts names to faces; the next turning point for that
// faction remembers it (a cross-link on its card).
// Loop: drive the city -> look into what dispatch passed on -> choose -> the city remembers. Reads the fronts (fronts.js
// opens it from a portent), the facts (a firearms question gates the full payoff); feeds the faction's arc (arcs.js:
// each push counts toward its break), the case file (a note), RP and the faction's state (a burned watch).
// Lazy: loaded by arcs.js the first time a stakeout starts.
const rnd = (a) => a[Math.floor(Math.random() * a.length)];
// per faction: three beats, each [what you see, the patient choice, the early move]; tempt: [beat index, the wrong move, what it costs]
export const WATCH = {
  linings: { beats: [['A woman with a foil-lined tote walks the strip twice, counting store doors under her breath.', 'Log her and the time, and keep watching', 'Stop her now and ask about the bag'],
    ['Three more join her outside the urgent care. One holds the door; one watches the camera over it.', 'Write down who does what, and stay put', 'Walk up before they go in'],
    ['They come out fast and split four ways. The counter walks to a white van with no hubcap on the back.', 'Get the van\'s plate and let it go', 'Pull out after the van']],
    tempt: [2, 'Follow the van through the red light on Bay Street', 'The van is gone, and you ran a light in a marked car for a shoplift.'], names: 'Odessa Marlow, the one who counts' },
  backrow: { beats: [['Two kids sit on the plaza curb at the back row, watching the cars and not the stores.', 'Note what they watch, and wait', 'Ask them what they\'re waiting for'],
    ['A tow truck with dual rear wheels idles at the far end, lights off. One kid walks over to the window.', 'Get the truck\'s number and keep still', 'Roll up on the tow truck now'],
    ['The kid comes back and tries a door handle. Then a second one. Locked, both.', 'Call it in for a unit to make contact while you keep the truck', 'Jump out and grab him at the car']],
    tempt: [1, 'Stop the tow truck anyway, and find a reason later', 'Nothing in the truck you can use, and the driver knows your face now.'], names: 'Sonny Wexler, who drives the tow truck' },
  kittredge: { beats: [['A pickup with a sanded-off door logo parks by the co-op dock. The driver photographs every boat name.', 'Write down the boats he picks', 'Ask him who he works for'],
    ['He tapes a notice to the bait shop door. No court stamp. He checks his watch.', 'Photograph the notice from the car and wait', 'Pull the notice down in front of him'],
    ['A second man brings a gas can from the truck bed to the net shed, and sets it down. They argue.', 'Radio fire and dispatch, and keep eyes on both men', 'Run down to the shed alone']],
    tempt: [0, 'Tell him to get off the dock or else', 'He leaves, files a complaint about your tone, and comes back tomorrow.'], names: 'Preston Kittredge\'s site men' },
  spool: { beats: [['A box truck backs up to the rail yard fence. Two men in work gloves get out and wave at the watchman.', 'Log the truck and the wave', 'Walk up and ask what they\'re loading'],
    ['One opens a signal box with a long-handled cutter. He knows which wires are live.', 'Call it in to rail police and the district, quietly', 'Light them up now'],
    ['They load four spools and drive toward the scrap yard on the service road.', 'Give units the direction and let the marked car take the stop', 'Follow them onto the service road alone']],
    tempt: [2, 'Box the truck in with your car on the service road', 'A roadblock on a service road, alone. The sergeant pulls you off it.'], names: 'Wade Ormond, the Foreman' },
  graycoats: { beats: [['A man in a gray coat sits on a bench on Gavel Green, facing a witness\'s front door.', 'Note the time and the bench', 'Go ask him to move along'],
    ['A florist\'s van leaves white lilies on her step. The man on the bench watches it happen.', 'Get the van\'s name and the order number', 'Stop the van'],
    ['He walks to the courthouse side door and hands a folded paper to someone inside.', 'Write it down and tell the deputy at the witness room', 'Follow him through the side door']],
    tempt: [0, 'Search his coat pockets while he sits there', 'An unlawful search on a public bench. Whatever was in the coat stays out of court.'], names: 'Mr. Lisle, who sends the flowers' } };
const SETTLE = ['You find a spot with a view and turn the engine off.', 'You park half a block down, lights off, and settle in.', 'You back into a spot where the streetlight doesn\'t reach.'];
const BURN = ['Whoever it was clocks your car. The watch is over.', 'Heads turn toward your car. That\'s the end of the watch.', 'Somebody points at your car. Nobody comes back tonight.'];

export function runStakeout(H, d, id, at, done) {
  const W = WATCH[id]; if (!W) { done(0); return; } let watched = 0, burned = 0, tempted = 0;
  const q = H.gunQ ? H.gunQ('storage') : null; /* facts are the gate: the full payoff needs one question from this district's lessons */
  // the watch is seen from your car: one stage held for the whole watch (beats are separate talks, so each would open and
  // close its own), let go when the watch ends
  const P0 = globalThis.__pc || {}, SC = P0.SC; let stg = null; try { if (SC && SC.stage && !SC.on && !SC.stageOn && ((P0.S || {}).cfg || {}).stage !== 'off') stg = SC.stage({ kind: 'car', at: 'car' }); } catch (e) { stg = null; }
  const fin = (r) => { if (stg) { try { stg.close(); } catch (e) {} stg = null; } done(r); };
  const run = (lines, cb) => H.dialogue(lines, cb, { kicker: 'STAKEOUT · ' + String(at).toUpperCase(), noStage: !!stg });
  // one beat at a time: an early move or the wrong one ends the watch right there
  function step(i) { if (burned || tempted) { fin({ watched, burned, tempted, right: 0 }); return; }
    if (i >= W.beats.length) { const tail = [['narr', 'It\'s all in your notebook: who, when, which car. Names to go with the faces: ' + W.names + '.']];
      if (q) tail.push(['@think', 'Before you write it up, one thing from class.'], ['q', q, 'castillo']);
      run(tail, (r2) => fin({ watched, burned: 0, tempted: 0, right: q ? ((r2 && r2.right) || 0) : 1, names: W.names })); return; }
    const b = W.beats[i], opts = [{ t: b[1], fx: () => { watched++; }, reply: [['@think', i < 2 ? 'Not yet. Let it play out.' : 'Patient. That\'s the whole job tonight.']] },
      { t: b[2], fx: () => { burned = 1; }, reply: [['narr', rnd(BURN)]] }];
    if (W.tempt[0] === i) opts.push({ t: W.tempt[1], fx: () => { tempted = 1; burned = 1; }, reply: [['narr', W.tempt[2]]] });
    run((i ? [] : [['narr', rnd(SETTLE)]]).concat([['narr', b[0]], ['choice', opts.sort(() => Math.random() - .5), 'What now?']]), () => step(i + 1)); }
  step(0);
}

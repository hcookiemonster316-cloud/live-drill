// Things to touch (owner's call, 2026-11-28: "more little interactables and ways to interact with the world"; the
// Breath of the Wild and Yakuza method: a small thing on the street, a one-line story, a choice, a little reward or a
// little cost). Each district hides eight of them on its sidewalks: a lost-dog poster, a parking meter that ate
// somebody's quarters, a roadside memorial, a bike with a cut lock, a kid's ball rolling toward the road, a wallet on a
// bench, a chalk drawing, a shopping cart blocking a ramp. Walk up and the cadet notices it (in their own head), then
// you decide what to do. What you did is remembered: some come back changed a few shifts later.
//
// Made from scratch: each thing is painted once into a small canvas and reused (one drawImage a frame each, only when
// it's on screen and within thirty tiles). Loop: drive the city (on foot, something to find around the corner);
// reads the street (sidewalk tiles), the clock and the cadet's voice; feeds the collection (Field Journal count), the
// cadet's inner voice, rewards and the case file.
const T = [
  { k: 'poster', icon: '\u{1f415}', name: 'Lost dog poster', say: [['narr', 'A poster on a light pole: LOST DOG, BISCUIT, ANSWERS TO "BISKY." A phone number on tear-off tabs. Two tabs are gone.'], ['@think', 'Two people cared enough to take a number. That\'s something.']],
    ch: [{ t: 'Take a tab and keep an eye out on your beat', rp: 10, note: 'Took a tab from a lost dog poster: Biscuit.', after: 'You took a tab. Somewhere a phone might ring.' }, { t: 'Snap a photo for the shift board', rp: 15, note: 'Lost dog Biscuit posted to the shift board.', after: 'Now every unit on shift knows Biscuit\'s face.' }, { t: 'Leave it', rp: 0, after: 'You leave it. The wind lifts the tabs.' }] },
  { k: 'meter', icon: '\u{1fa99}', name: 'Hungry parking meter', say: [['narr', 'A parking meter with a hand-written sign taped to it: ATE MY QUARTERS. A second sign under it: MINE TOO.'], ['@think', 'Small thing. People hate small things the most.']],
    ch: [{ t: 'Report it to city parking from your terminal', rp: 15, trust: 1, note: 'Reported a broken parking meter.', after: 'City parking says two days. People nearby saw you do it.' }, { t: 'Tape a note: "Reported. Don\'t feed it."', rp: 10, after: 'You save the next person a dollar. Maybe.' }, { t: 'Ignore it, not police business', rp: 0, after: 'Not police business. Still, everybody saw the uniform walk past it.' }] },
  { k: 'memorial', icon: '\u{1f56f}️', name: 'Roadside memorial', say: [['narr', 'A small cross zip-tied to a guardrail. Faded flowers, a photo of a smiling man in a hard hat, a candle that went out.'], ['@think', 'Somebody still comes here. The flowers are from this week.']],
    ch: [{ t: 'Stand for a moment, hat off', rp: 10, after: 'Cars pass. You stand anyway. A driver slows down and nods.' }, { t: 'Relight the candle', rp: 10, after: 'The flame catches. It\'s a small thing to do.' }, { t: 'Look up the crash report later', rp: 20, note: 'Roadside memorial on the guardrail: looked up the crash. A work zone, no flagger, 2019.', after: 'Work zone, no flagger, 2019. You think about that the next time you pass one.' }] },
  { k: 'bike', icon: '\u{1f6b2}', name: 'Bike with a cut lock', say: [['narr', 'A bike locked to a rack, except the lock is cut and hanging. The bike is still here. Somebody got interrupted.'], ['@think', 'Either the thief comes back tonight or the owner never knows how close it was.']],
    ch: [{ t: 'Leave a card on the seat: "Your lock was cut. Call us."', rp: 20, trust: 1, note: 'Bike at a rack with a cut lock. Left a card for the owner.', after: 'The owner calls the next day. New lock. Big thanks.' }, { t: 'Watch the rack for a few minutes', rp: 10, wait: 6, after: 'Nobody comes back. Ten minutes of your shift, and a bike still there.' }, { t: 'Keep moving', rp: 0, after: 'When you pass again, the bike is gone.' }] },
  { k: 'ball', icon: '⚽', name: 'Ball rolling toward the road', say: [['narr', 'A red ball bounces off the curb and rolls toward the street. A kid is running after it, eyes on the ball, not the cars.']],
    ch: [{ t: 'Step out and stop the ball, call to the kid', rp: 25, trust: 1, after: 'You stop it with your boot. The kid stops at the curb. You tell him to look both ways. He does it twice, very seriously.' }, { t: 'Shout "Stop!" from where you are', rp: 10, after: 'He freezes at the curb. The ball rolls under a parked car. He looks at you like you ruined his day. You might have saved it.' }] },
  { k: 'wallet', icon: '\u{1f45b}', name: 'Wallet on a bench', say: [['narr', 'A brown wallet on a bus bench. Eighty dollars, an ID, a photo of two kids in Halloween costumes.'], ['@think', 'Eighty dollars. Nobody would know.']],
    ch: [{ t: 'Log it as found property and call the owner', rp: 30, trust: 2, note: 'Found wallet on a bench. Logged as found property, owner called.', after: 'He picks it up at the substation that afternoon. He counts the money in front of you, then looks embarrassed that he did.' }, { t: 'Leave it with the nearest shop', rp: 5, after: 'The shop says they\'ll hold it. You hope they do.' }, { t: 'Pocket the cash, leave the wallet', bad: 1, rp: 0, note: 'Took cash from a found wallet.', after: 'You walk away eighty dollars heavier. The bench has a camera. You didn\'t see it.' }] },
  { k: 'chalk', icon: '\u{1f58d}️', name: 'Chalk drawing', say: [['narr', 'A chalk drawing on the sidewalk: a police car, a sun, and a stick figure with a hat. Under it, in careful letters: THANK YOU POLICE.'], ['@think', 'Somebody\'s kid drew this. For us. For me, kind of.']],
    ch: [{ t: 'Take a picture for the break room', rp: 15, after: 'It ends up on the fridge at HQ. Castillo pretends not to look at it.' }, { t: 'Add a smiley face in the corner with the chalk left there', rp: 15, after: 'A small yellow face. Tomorrow there\'s a second drawing next to it.' }] },
  { k: 'cart', icon: '\u{1f6d2}', name: 'Cart blocking a ramp', say: [['narr', 'A shopping cart abandoned on the curb ramp. A woman in a wheelchair is waiting at the top of it, looking at it, then at you.']],
    ch: [{ t: 'Move it and ask if she needs anything else', rp: 25, trust: 1, after: 'She says thanks and rolls past. "Third time this week," she says. You make a note about the store.' }, { t: 'Move it to the side and keep going', rp: 15, after: 'Ramp clear. She nods and goes.' }] },
  { k: 'busker', icon: '\u{1f3b8}', name: 'Street musician', say: [['narr', 'A man with a guitar on the corner, case open. He\'s good. A sign says NO PERMIT NEEDED, SMILES ONLY. A store owner is frowning at him from her doorway.'], ['@think', 'He\'s not blocking anything. She just doesn\'t like the noise.']],
    ch: [{ t: 'Check that he\'s clear of doorways, and let him play', rp: 20, after: 'He moves two feet left without being asked. The store owner stops frowning. Mostly.' }, { t: 'Tell him to move along', rp: 0, note: 'Moved a street musician along. No law broken.', after: 'He packs up. There\'s no rule he broke. The corner is quieter, and a little worse.' }, { t: 'Drop a dollar in the case', rp: 5, after: 'He plays a few bars of a song you know from somewhere.' }] },
  { k: 'window', icon: '\u{1f511}', name: 'Car with keys inside', say: [['narr', 'A car parked with the window down and the keys sitting in the cup holder. Engine off. Nobody around.'], ['@think', 'An open invitation. The owner is going to have a very bad day, or a very lucky one.']],
    ch: [{ t: 'Run the plate and call the owner', rp: 25, trust: 1, note: 'Car with keys inside and window down; ran the plate and called the owner.', after: 'She runs out of the laundromat in her socks. "Five minutes! I was gone five minutes!"' }, { t: 'Wait by the car until somebody comes', rp: 10, wait: 8, after: 'Twelve minutes later a man comes out of the barbershop with half a haircut.' }] },
  { k: 'dog', icon: '\u{1f415}‍\u{1f9ba}', name: 'Stray dog', say: [['narr', 'A thin brown dog with a collar and no tag, sitting by a bus stop like it\'s waiting for a bus.']],
    ch: [{ t: 'Check for a microchip at the vet on your next break', rp: 25, note: 'Stray dog at a bus stop; took it for a chip scan.', after: 'Chipped. His name is Pancho. His family lives eleven blocks away and cried on the phone.' }, { t: 'Call animal services', rp: 15, after: 'Animal services picks him up within the hour. He goes without a fuss.' }, { t: 'Give him some water and leave him', rp: 5, after: 'He drinks it all and keeps waiting for his bus.' }] },
  { k: 'flyer', icon: '\u{1f4cc}', name: 'Community board', say: [['narr', 'A cork board outside a laundromat: guitar lessons, a lost cat, a church fish fry, and a flyer with a phone number and nothing else on it.'], ['@think', 'The blank one is the interesting one.']],
    ch: [{ t: 'Read everything, note anything odd', rp: 15, lead: 1, note: 'Community board: a blank flyer with only a phone number. Noted.', after: 'You note the number. People don\'t pay to print nothing.' }, { t: 'Take the fish fry flyer', rp: 5, after: 'Friday at six. Castillo will want to go. She\'ll never admit it.' }] }];

// hidden corners (Breath of the Wild's Korok spots, Elden Ring's vistas): three per district, no marker until you're
// close on foot, a line of story, a little RP; find all three in a district and someone tells you they're impressed
const SIGHTS = [
  ['\u{1f3a8}', 'An alley mural', 'A mural of the 1960s river fleet, half hidden behind a dumpster. Somebody touches it up every spring. Nobody knows who.'],
  ['\u{1f4da}', 'A little free library', 'A birdhouse full of paperbacks on a post. A note inside: TAKE ONE, LEAVE ONE, BE NICE. Someone left a field guide to Florida snakes.'],
  ['\u{1fa91}', 'A bench with a plaque', '"For Gloria, who fed every cat on this block." There is a cat sitting on the bench. Of course there is.'],
  ['\u{1f331}', 'A pocket garden', 'Six tomato plants in buckets between two buildings, with a hose and a hand-lettered sign: WATER ME IF IT\'S HOT.'],
  ['\u{1f3f7}\ufe0f', 'A ghost sign', 'Painted on old brick, faded to almost nothing: MERIDIAN ICE CO. \u00b7 BLOCK OR CUBE \u00b7 1911.'],
  ['\u{1f333}', 'Initials in a tree', 'An oak with "R + L 1974" carved in it, the letters stretched wide by fifty years of growing.'],
  ['\u{1f408}', 'The car cat', 'A gray cat asleep on the warm hood of the same parked car, every day. The owner leaves the hood for it.'],
  ['\u{1f3a3}', 'A quiet fishing spot', 'A culvert where the water runs clear. An old bucket, a folding chair, and nobody around. Someone\'s secret spot.'],
  ['\u{1f4dc}', 'A historic marker', 'A small metal marker on a corner: SITE OF THE FIRST TELEPHONE EXCHANGE IN PORT MERIDIAN, 1898. It is a parking lot now.']];
export function installTouch(H) {
  const S = H.S; S.touch = S.touch || {}; let PL = null, near = null, t = 0;
  // eight spots per district, the same every visit, on sidewalk tiles spread across the map
  function spots() { const W = H.W(); if (!W || H.inside()) return []; if (PL && PL.w === W) return PL.list; const walk = W.walk || [], list = []; let h = 2166136261 + W.did * 7919;
    const r = () => ((h = Math.imul(h ^ (h >>> 13), 1597334677) >>> 0) % 100000) / 100000;
    const kinds = T.slice().sort(() => r() - .5).slice(0, 8);
    for (let i = 0; i < kinds.length && walk.length; i++) { let best = null; for (let n = 0; n < 40; n++) { const w = walk[(r() * walk.length) | 0]; if (list.every((o) => Math.hypot(o.x - w[0], o.y - w[1]) > 14)) { best = w; break; } } if (!best) continue;
      const id = W.did + ':' + kinds[i].k; list.push({ id, x: best[0] + .5, y: best[1] + .5, T: kinds[i] }); }
    PL = { w: W, list }; return list; }
  const open = (o) => { const s = S.touch[o.id]; return !s || (s.back && (H.shiftNo() >= s.back)); };
  // painted once each: a small marker with the thing's icon, drawn by the host's icon renderer
  function draw(list, vis, now) { const P = H.P; for (const o of spots()) { if (!open(o)) continue; const d = Math.abs(o.x - P.x) + Math.abs(o.y - P.y); if (d > 30) continue; const [sx, sy] = H.iso(o.x, o.y); if (!vis(sx, sy)) continue;
      list.push({ d: o.x + o.y + .6, f: () => { if (d < 10) H.ring(sx, sy, '#fef3c7', now); H.bubble(sx, sy - 30, o.T.icon, d < 10 ? '#fde68a' : 'rgba(253,230,138,.55)', now); } }); } }
  function intro() { if (S.touchIntro) return []; S.touchIntro = 1; return [['castillo', '(over the radio) Little things on the street are your business too. A poster, a wallet, a kid near the road. Notice them. People notice you noticing.']]; } // the first one introduces itself (once)
  function use(o) { const T0 = o.T; near = null;
    H.dialogue(intro().concat(T0.say, [['choice', T0.ch.map((c, i) => ({ t: c.t, good: c.bad ? 0 : c.rp >= 15 ? 1 : undefined, bad: c.bad, _i: i, reply: [['narr', c.after]] }))]]), () => {
      const c = T0.ch[(H.lastChoice() || {})._i || 0] || T0.ch[0]; S.touch[o.id] = { c: c.t, at: Date.now(), back: H.shiftNo() + 3 + ((Math.random() * 3) | 0) }; S.touchN = (S.touchN || 0) + 1;
      if (c.rp) H.award(c.rp, 'noticed ' + T0.name.toLowerCase()); if (c.trust) H.trust(c.trust); if (c.note) H.note(c.note); if (c.wait) H.wasteTime(c.wait); if (c.bad) H.conduct('theft'); if (c.lead) H.lead();
      H.stat('touch'); H.saveS(); }, { kicker: T0.name.toUpperCase(), focus: [o.x, o.y] }); }
  // walking up to one: a soft ping, then the moment (on foot, nothing else going on)
  function tick(dt) { t -= dt; if (t > 0) return; t = .4; if (!H.free() || H.P.inCar) return; const P = H.P; for (const o of spots()) { if (!open(o)) continue; if (Math.hypot(o.x - P.x, o.y - P.y) < 1.4) { use(o); return; } } }
  function miniDots(dot) { for (const o of spots()) if (open(o)) dot(o.x, o.y, '#fde68a', 1.6); }
  // the corners: placed away from the things to touch, found by walking up to them
  let SC = null; function corners() { const W = H.W(); if (!W || H.inside()) return []; if (SC && SC.w === W) return SC.list; const walk = W.walk || [], used = spots(), list = []; let h = 40503 + W.did * 104729;
    const r = () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0) % 100000) / 100000; const pick = SIGHTS.slice().sort(() => r() - .5).slice(0, 3);
    for (let i = 0; i < pick.length && walk.length; i++) { for (let n = 0; n < 60; n++) { const w = walk[(r() * walk.length) | 0]; if (used.concat(list).every((o) => Math.hypot(o.x - w[0], o.y - w[1]) > 12)) { list.push({ id: W.did + ':c' + i, x: w[0] + .5, y: w[1] + .5, s: pick[i] }); break; } } }
    SC = { w: W, list }; return list; }
  function find(o) { S.corners = S.corners || {}; S.corners[o.id] = Date.now(); H.award(25, 'found a hidden corner'); H.stat('corners'); H.saveS();
    if (H.sig) H.sig('corner');
    H.dialogue([['narr', o.s[2]], ['@think', 'Nobody told me about this. I just found it.']], () => { const W = H.W(), mine = corners().filter((c) => S.corners[c.id]).length; if (mine >= corners().length) { H.award(60, 'every corner of ' + H.dname()); H.banner('\u{1f5fa}\ufe0f', 'Every hidden corner of ' + H.dname(), 'Three of three. You know this district on foot now.'); /* collections with a payoff (rec 7): the person who knows them all turns up */ setTimeout(() => { const who = H.sayAs ? H.sayAs('walker' + W.did, { name: 'Mr. Abernathy', icon: '🚶', role: 'Walks every street in ' + H.dname() }) : 'narr'; H.dialogue([[who, 'You found the last one. I watched you looking.'], [who, 'Forty years I\'ve walked these. You\'re the first cop who looked up.'], [who, 'Come by the bench sometime. I\'ll tell you which ones I never told anybody about.'], ['@think', 'There are more?']], () => {}); }, 2600); } }, { kicker: o.s[1].toUpperCase(), focus: [o.x, o.y] }); }
  function tick2() { if (!H.free() || H.P.inCar) return; const P = H.P; S.corners = S.corners || {}; for (const o of corners()) { if (S.corners[o.id]) continue; if (Math.hypot(o.x - P.x, o.y - P.y) < 1.5) { find(o); return; } } }
  function draw2(list, vis, now) { const P = H.P; S.corners = S.corners || {}; for (const o of corners()) { if (S.corners[o.id]) continue; const d = Math.abs(o.x - P.x) + Math.abs(o.y - P.y); if (d > 6) continue; const [sx, sy] = H.iso(o.x, o.y); if (!vis(sx, sy)) continue; list.push({ d: o.x + o.y + .6, f: () => H.sparkle(sx, sy - 18, now + o.x * 41, '#bae6fd') }); } }
  const tick0 = tick, draw0 = draw;
  return { tick: (dt) => { tick0(dt); if (t === .4) tick2(); }, draw: (l, v, n) => { draw0(l, v, n); draw2(l, v, n); }, miniDots, spots, use, corners, find, KINDS: T };
}

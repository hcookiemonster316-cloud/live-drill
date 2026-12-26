// Rare finds (owner's call, 2026-11-27: "rare hidden situations"): moments you only meet if you're in the right place at
// the right hour. A hymn from a dark chapel at three in the morning, an alligator on a crosswalk at dawn, sea turtle
// hatchlings walking toward the streetlights, a forty-year-old cruiser idling in the fog, a dog that won't stop leading
// you somewhere. Each opens on a scene in the live city with its own mood, asks one real decision (the right one is
// policy; the wrong ones are corrected, never rewarded), and goes into the Field Journal. Radio gossip hints at them
// after a few shifts, so they can be found on purpose.
//
// Loop: drive the city (exploring at odd hours pays). Reads the clock, the weather, the place you're near and the real
// date; feeds the Field Journal (a lore entry each), the secret trophies and the Service Record (Exploration).

import { TALE_MEMORY } from './tales.js';

export const RARE_CAST = {
  rare_lotman: { name: 'Ernesto Ferro', role: 'Night lot attendant', look: { shirt: '#3f3f46', pants: '#27272a', hair: '#9ca3af', skin: '#c68e63' } },
  rare_bellman: { name: 'Capt. Luis Arceneaux (ret.)', role: 'Station 3, thirty years', look: { shirt: '#7f1d1d', pants: '#1f2937', hair: '#e5e7eb', skin: '#a26a42' } },
  rare_sweeper: { name: 'Benny Quist', role: 'Street sweeper, Route 9', look: { shirt: '#ea580c', pants: '#374151', hair: '#1a1a1a', skin: '#e0b48f' } },
  rare_florist: { name: 'Joaquín Ruelas', role: 'Florist\'s driver', look: { shirt: '#14532d', pants: '#1f2937', hair: '#1a1a1a', skin: '#e0b48f' } },
  rare_organ: { name: 'Mr. Abernathy', role: 'Retired church organist', look: { shirt: '#3f4a5c', pants: '#374151', hair: '#e5e7eb', skin: '#e0ac69' } },
  rare_gator: { name: 'Wanda Pruett', role: 'Neighbor in a bathrobe', look: { shirt: '#f9a8d4', pants: '#94a3b8', hair: '#5a3825', skin: '#c68642' } },
  rare_turtle: { name: 'Dr. Imani Cole', role: 'Sea turtle volunteer', look: { shirt: '#0f766e', pants: '#1f2937', hair: '#1a1a1a', skin: '#8d5524' } },
  rare_ghost: { name: 'Arturo Quintero', role: 'Retired sergeant, Badge 77', look: { shirt: '#1e3a5f', pants: '#1f2937', hair: '#d1d5db', skin: '#c68642' } },
  rare_baker: { name: 'Odile Marchand', role: 'Night baker, on her break', look: { shirt: '#f5f5f4', pants: '#44403c', hair: '#3b2a20', skin: '#c68642' } },
  rare_fisher: { name: 'Sonny Vance', role: 'Night fisherman', look: { shirt: '#4d7c0f', pants: '#1f2937', hair: '#9ca3af', skin: '#e0b48f' } },
  rare_guard: { name: 'Mr. Okonjo', role: 'Night guard, Records Annex', look: { shirt: '#1e3a8a', pants: '#1f2937', hair: '#1a1a1a', skin: '#8d5524' } },
  rare_dog: { name: 'Mrs. Dupree', role: 'Neighbor, 84', look: { shirt: '#a78bfa', pants: '#64748b', hair: '#f1f5f9', skin: '#ffdbac' } }
};

// kinds: lot kinds to be near · hours: [from, to) in game hours (may wrap) · need(): extra conditions · mood: the cue
export const RARE = [
  { id: 'sedanlot', tale: 'sedan', icon: '🚗', title: 'The Sedan, Parked', kinds: ['parking', 'lot'], hours: [0, 5], mood: 'tension', who: 'rare_lotman',
    card: 'A gray sedan is idling in an empty lot, lights off.', hint: 'Somebody keeps seeing a gray sedan idle in empty lots after midnight.',
    say: [['narr', 'The gray sedan. Engine running, nobody in it. On the passenger seat, two coffees, one untouched.'], ['rare_lotman', 'He does that. Parks, leaves two coffees, walks off. Like he\'s waiting for a friend who never shows.']],
    ask: 'The lot attendant waits to see what you do.', opts: [['Note the time and plate for the case file and leave it untouched', 1, [['narr', 'You write it down: 2:10 a.m., same plate. In the morning the coffees are gone and so is the car.']]], ['Open the door and turn the engine off', 0, [['narr', 'Without a reason to enter it, that\'s a search. The defense would love it. You leave the door alone and write it down instead.']]], ['Wait in the shadows to see who comes back', 0, [['narr', 'Nobody comes back while you watch. He knows what a patrol car looks like, even dark. You write it down and go.']]]],
    lore: 'Lassiter\'s habit of two coffees started the week his partner was killed. He never says who the second one is for.' },
  { id: 'firebell', tale: 'fire', icon: '🔔', title: 'The Bell at Station 3', kinds: ['firestation'], hours: [2, 5], mood: 'heartbreak', who: 'rare_bellman',
    card: 'Someone is polishing the old fire bell outside Station 3 at three in the morning.', hint: 'The old bell at Station 3 gets polished in the middle of the night. Nobody admits to it.',
    say: [['narr', 'An old firefighter in a station T-shirt is polishing the brass bell by hand, slow circles.'], ['rare_bellman', 'Maple Court\'s first fire, I was on the hose. We had it out in twenty minutes. Called it electrical. I signed it.']],
    ask: 'He keeps polishing.', opts: [['Ask him, gently, what made him doubt it', 1, [['rare_bellman', 'The outlet was clean. Burn started low, by the door. Electrical doesn\'t start by doors.'], ['narr', 'You write down his name. Captain Arceneaux, retired. That\'s a witness nobody interviewed.']]], ['Tell him the case is closed and he should go home', 0, [['narr', 'He nods and keeps polishing. Later you find out nobody ever asked him anything. You go back.']]], ['Ask if he started it', 0, [['rare_bellman', '{Son|Miss}, I\'ve put out four hundred fires. I never started one.'], ['narr', 'He tells you anyway, eventually. You were lucky he\'s patient.']]]],
    lore: 'Captain Arceneaux signed the first Maple Court report as electrical. He has polished the station bell every night since he retired.' },
  { id: 'tiretrack', tale: 'staged', icon: '🛞', title: 'Skid Marks at Dawn', kinds: ['truckstop', 'gas', 'parking'], hours: [5, 7.5], mood: 'eerie', who: 'rare_sweeper',
    card: 'A street sweeper has stopped next to a fresh set of skid marks.', hint: 'The morning sweeper keeps stopping at the same skid marks on Route 9.',
    say: [['narr', 'The street sweeper idles beside two black stripes on the road. They start nowhere and stop nowhere.'], ['rare_sweeper', 'Third time this month. Same corner. Real panic stops look like a comma. These look like somebody practiced.']],
    ask: 'He\'s waiting to clean them up.', opts: [['Photograph them with a scale before he sweeps', 1, [['narr', 'Even, straight and short. Somebody braked on purpose, at low speed. That goes in the file.']]], ['Let him clean them, they\'re just marks', 0, [['narr', 'The marks are gone in a minute. Later you\'d have liked a photo. You ask him to call you next time.']]], ['Tell him to block the corner off all day', 0, [['narr', 'You can\'t close a road over old skid marks. You photograph them instead.']]]],
    lore: 'Staged crashes leave practiced marks: straight, even, short. The Route 9 sweeper noticed before anyone else did.' },
  { id: 'lilies', tale: 'hour', icon: '🌷', title: 'Lilies at Midnight', kinds: ['church', 'park', 'plaza'], hours: [23, 24], mood: 'tension', who: 'rare_florist',
    card: 'A florist\'s van is delivering lilies to a closed church at midnight.', hint: 'Someone delivers lilies after midnight. Never a card.',
    say: [['narr', 'A florist\'s van, engine running. A young man carries a wrapped bunch of lilies to the church steps and sets them down.'], ['rare_florist', 'Standing order. Cash, every week. No name, no card. I just drive.']],
    ask: 'He wants to get back in the van.', opts: [['Ask who placed the order and how it was paid', 1, [['rare_florist', 'A man in a good coat. Paid a year up front. He said "for whoever needs them."'], ['narr', 'A year of lilies, paid in cash. You write down the shop name.']]], ['Take the lilies as evidence', 0, [['narr', 'They\'re flowers on church steps. Nothing to seize. You get the shop name instead.']]], ['Tell him delivering at midnight is suspicious and send him off', 0, [['narr', 'It\'s not illegal to deliver flowers. You call him back and ask the questions you should have asked.']]]],
    lore: 'Ashford Kade sends lilies to people he has hurt. He calls it manners.' },
  { id: 'organ', icon: '🎵', title: 'The 3 A.M. Hymn', kinds: ['church'], hours: [1, 4.5], mood: 'heartbreak', who: 'rare_organ',
    card: 'A hymn is playing in a chapel that should be dark.', hint: 'Folks by the chapel swear they hear organ music around three in the morning.',
    say: [['narr', 'The side door is propped open with a hymnal. Inside, an old man in pajamas and a church blazer is playing the organ.'], ['rare_organ', 'Oh. Is it Sunday already? I lose track now. I always lose track.']],
    ask: 'He keeps playing, waiting for you to say something.',
    opts: [['Sit with him, ask his name, and call it in for a missing person match', 1, [['narr', 'Dispatch has a Silver Alert from two hours ago: Walter Abernathy, 81, memory loss. His daughter is on her way.'], ['rare_organ', 'I played here every Friday since I was young. They let me keep a key. I suppose I shouldn\'t have one anymore.']]],
      ['Tell him the chapel is closed and walk him back out to the front sidewalk', 0, [['narr', 'Outside, he looks up and down the street and has no idea which way is home. You call it in after all; there\'s a Silver Alert out for him.']]],
      ['Step back outside and wait by the door for an ambulance to come check him', 0, [['narr', 'When you come back in, the bench is empty and the side door is swinging. You find him a block away in the rain and call in the Silver Alert match.']]]],
    lore: 'Walter Abernathy played the organ at First Light Chapel for forty years. On bad nights his feet still know the way there. His daughter keeps the key now, and the chapel leaves a light on.' },
  { id: 'gator', icon: '🐊', title: 'Crossing Guard', kinds: ['park', 'woods', 'farm'], hours: [5.5, 9], mood: 'humor', who: 'rare_gator', need: (H) => H.wet(),
    card: 'Something long and prehistoric is sunning itself on the crosswalk.', hint: 'Dispatch says the rain pushes the big ones out of the retention ponds. Watch the crosswalks at dawn.',
    say: [['narr', 'A seven-foot alligator lies across both lanes, mouth open, not moving. Cars are stopping. A neighbor in a bathrobe has a broom.'], ['rare_gator', 'I can shoo him. I\'ve shooed bigger. You just hit him on the nose.']],
    ask: 'She is stepping off the curb with the broom.',
    opts: [['Hold traffic, keep people back, and call the state nuisance gator line', 1, [['narr', 'You park across the lane with your lights on and keep the crowd thirty feet back. A licensed trapper from the state program arrives in twenty minutes.'], ['rare_gator', 'Well. He was very polite about it. More polite than my ex-husband.']]],
      ['Ease the cruiser forward and nudge it off the road with your front bumper', 0, [['narr', 'The alligator spins, snaps at the bumper and lunges at the curb where people are standing. You back off, hold traffic, and call the state\'s nuisance alligator line.']]],
      ['Let the neighbor try her broom while you keep all the traffic stopped', 0, [['narr', 'The alligator hisses and she jumps back into a hedge, unhurt but furious. Keep people back and call the state\'s nuisance alligator line.']]]],
    lore: 'Florida\'s wildlife commission runs a program for nuisance alligators: a licensed trapper comes out, and nobody on the street gets near it. The one on the crosswalk got a name from the neighbors. They call him Broom.' },
  { id: 'turtle', icon: '🐢', title: 'Wrong Way Home', kinds: ['marina', 'bait'], hours: [21, 3], mood: 'hope', who: 'rare_turtle', need: () => { const m = new Date().getMonth() + 1; return m >= 5 && m <= 10; },
    card: 'Tiny shapes are crawling across the lot, away from the water.', hint: 'In nesting season the hatchlings come up near the marina at night. They go where the light is.',
    say: [['narr', 'Dozens of sea turtle hatchlings, each the size of a cookie, are crawling up from the seawall toward the streetlights and the road.'], ['rare_turtle', 'They head for the brightest horizon. Out here that\'s us. Please, don\'t pick them up.']],
    ask: 'A car is pulling into the lot, headlights on.',
    opts: [['Go dark, stop that car, and call the state wildlife hotline', 1, [['narr', 'You go dark, wave the car to a stop and call it in. With the lot dark, the hatchlings turn back toward the moon on the water.'], ['rare_turtle', 'Every one of those that makes it is a small miracle. You just made about forty.']]],
      ['Scoop them into your hat and carry them down to the water', 0, [['narr', 'The volunteer stops you: sea turtles are protected, and handling them without a permit is against the law. You go dark, hold the car and call the hotline.']]],
      ['Shine your flashlight on the water so they follow it back down', 0, [['narr', 'They turn toward the beam and then circle in confusion when it moves. Lights off is what works. You go dark, hold the car and call the hotline.']]]],
    lore: 'Hatchlings find the sea by the brightest horizon. A parking lot full of lights can walk a whole nest the wrong way. On nesting nights now, the marina turns its lot lights off at nine.' },
  { id: 'ghost', icon: '🚓', title: 'Badge 77', kinds: ['garage', 'parking', 'lot', 'records', 'hq', 'substation'], hours: [2, 5.5], mood: 'eerie', who: 'rare_ghost', need: (H) => H.foggy() || Math.random() < .35,
    card: 'An old cruiser idles in the lot with its dome light off.', hint: 'Records says an old Port Meridian cruiser has been seen out before dawn. Nobody can find it in the fleet.',
    say: [['narr', 'A 1979 Port Meridian cruiser, chrome bumpers, the old gold stripe. The engine is running. A gray-haired man sits behind the wheel, looking at the building.'], ['rare_ghost', 'I signed out of this lot for my first shift forty years ago tonight. Took me nine years to find her and fix her up.']],
    ask: 'He hasn\'t turned to look at you yet.',
    opts: [['Park behind it, call it in, and walk up to talk with the driver', 1, [['narr', 'The plate comes back to Arturo Quintero, retired sergeant. He shows you the logbook from his first shift, still in the glovebox.'], ['rare_ghost', 'Here\'s all I learned in thirty years. Be the same officer at four in the morning that you are at noon.']]],
      ['Pull right alongside him and light him up with your spotlight', 0, [['narr', 'He flinches and puts both hands on the wheel. It\'s a retired sergeant, harmless, and you just treated a sad man like a felony stop. Call it in and talk first.']]],
      ['Drive on past, since an idling car at night is not your concern', 0, [['narr', 'You stop at the corner and come back. An occupied car at four in the morning outside a police building is worth a calm conversation. Call it in and talk first.']]]],
    lore: 'Sgt. Arturo Quintero, Badge 77, restored his first patrol car by hand. Once a year, on the night of his first shift, he parks it outside the old building until the sun comes up.' },
  { id: 'dog', icon: '🐕', title: 'Lassie Rules', kinds: ['houses', 'apartments'], hours: [7, 19], mood: 'tension', who: 'rare_dog',
    card: 'A wet dog with a trailing leash runs up, barks, and runs off. Then back.', hint: 'Somebody on the radio says there\'s a dog on that street that knows exactly who to bring when something\'s wrong.',
    say: [['narr', 'You follow the dog around the side of a house. An elderly woman is on the ground by the garden hose, one leg bent under her.'], ['rare_dog', 'Oh thank goodness. Biscuit, you good boy. I can\'t get up, officer. My hip.']],
    ask: 'She is reaching up for your hand.',
    opts: [['Keep her still, check on her, and call rescue for a possible hip injury', 1, [['narr', 'You kneel, keep her still and warm, and call for rescue. The medics say a broken hip moved the wrong way could have made things much worse.'], ['rare_dog', 'Biscuit gets a whole hot dog tonight. And you get my peach pie, Sunday.']]],
      ['Take both her hands and help her up onto the garden bench to rest a bit', 0, [['narr', 'She cries out as you start to lift. You stop, set her down gently and call rescue. With a possible hip injury, you keep her still and let the medics move her.']]],
      ['Hand her your phone to call her family while you get back on patrol', 0, [['narr', 'You can\'t leave someone hurt on the ground. You stay, keep her still and call rescue for a possible hip injury.']]]],
    lore: 'Biscuit, a mutt with a chewed leash, ran three blocks to find an officer when Mrs. Dupree fell in her garden. The street gave him a medal made from a jar lid. He wears it to the dog park.' },
  // ---------- three blanks, on purpose (journey rec 15): nothing in the game ever explains these. No page, hook, quest,
  // case file entry or person resolves them; the journal keeps only what you saw, and two regulars disagree about each
  // (theory: [who, what they think], said once when you meet them after you've seen it). tests/ttruths.js checks that no
  // other module names them and that nothing on their page explains them.
  { id: 'bk_bell', blank: 1, icon: '🔔', title: 'Two Bells on a Dead Line', kinds: ['shop', 'plaza', 'parking', 'lot', 'marina', 'transit'], hours: [2.5, 4.5], mood: 'eerie', who: 'rare_baker', need: (H) => !!H.W && (H.W.did === 0 || H.W.did === 2) && !!((H.S.lore || {})['chr:gl_plaque'] || (H.S.lore || {})['chr:gl_river']),
    card: 'A bell rings twice down the empty street.', hint: 'The bakery crew on the early shift swears they hear a bell down by the old rails before dawn.',
    say: [['narr', 'Three in the morning, the street empty. Down the lane where the old rails show through, a bell rings. Twice. Clear as a struck glass.'], ['narr', 'There is nothing on the rails. There hasn\'t been for sixty-seven years.'], ['rare_baker', 'You heard it too. Don\'t write down that I said so.']],
    ask: 'The baker waits to see what you do.',
    opts: [['Walk the rails a block each way with your light and log what you heard', 1, [['narr', 'A block each way: nobody, no bicycle, no wire, no bell.'], ['narr', 'You log the time, 3:12 a.m., and what you heard. The log is all there is.']]],
      ['Call it in as a disturbance and ask dispatch to send a second unit', 0, [['narr', 'Dispatch asks what the disturbance is. A bell, you say, and nobody there. A second unit for that pulls a car off a real call. You walk it yourself and log it.']]],
      ['Pry up the loose brick beside the rail to see what\'s under it', 0, [['narr', 'It\'s city street and you have no reason to dig. You set the brick back. Whatever rang, it wasn\'t under a brick. You walk the rails and log it.']]]],
    lore: 'Three in the morning by the old streetcar rails: a bell, twice, clear as struck glass. Nothing on the rails. A block each way, nobody. The log says 3:12 a.m. and nothing else.',
    theory: [['delgado', 'A bell on the old rails? Kids on a bike. I\'d bet you a hot dog. Nobody\'s up at three but me and the bread.'], ['ruth', 'My mother said the old cars rang twice to say goodnight. I\'m not saying that\'s what you heard. I\'m saying that\'s what she said.']] },
  { id: 'bk_lantern', blank: 1, icon: '🏮', title: 'A Lantern in the Dark Light', kinds: ['lighthouse'], hours: [0.5, 4.5], mood: 'eerie', who: 'rare_fisher',
    card: 'A lantern is climbing the dark lighthouse.', hint: 'The night fishermen off Heron Point say they\'ve seen a light climb the tower when the Light is dark.',
    say: [['narr', 'The Light\'s lamp is dark tonight for its cleaning. The notice is taped to the door.'], ['narr', 'In the tower windows, a small lantern climbs, window by window. At the top, it goes out.'], ['narr', 'The door at the base is chained. From the outside. The chain is cold and beaded with dew, as if nobody has touched it in hours.'], ['rare_fisher', 'Third time I\'ve seen it. I quit telling people after the second.']],
    ask: 'The fisherman reels in and watches you.',
    opts: [['Check the chain and windows from outside, log it, tell the keeper at dawn', 1, [['narr', 'The chain is whole, the windows latched. No ladder, no footprints in the dew.'], ['narr', 'At first light you tell Roz Teague. The only key never leaves her, she says. Nothing else.']]],
      ['Cut the chain and climb the tower stairs to see who is up there', 0, [['narr', 'With no one in danger and no reason to enter, that\'s a search of a building that isn\'t yours. You leave the chain alone, check it from outside and log it.']]],
      ['Shout up at the tower until whoever is up there comes down', 0, [['narr', 'Nobody comes down. A porch light comes on across the water. You check the chain and the windows from outside instead, and log it.']]]],
    lore: 'The Light\'s lamp was dark for its cleaning. A lantern climbed the tower stairs, window by window, and went out at the top. The door was chained from the outside, the chain beaded with dew. Roz Teague says the only key never leaves her.',
    theory: [['hal', 'Roz goes up there herself some nights and won\'t admit it. She\'d tell you I\'m wrong. I\'ve known her forty years.'], ['pruitt', 'Fog. The marina lights catch the tower glass and walk right up it. I watched it fool a harbor patrol once.']] },
  { id: 'bk_typer', blank: 1, icon: '📝', title: 'The Typewriter Downstairs', kinds: ['records'], hours: [1.5, 4], mood: 'eerie', who: 'rare_guard',
    card: 'A typewriter is going in a locked basement.', hint: 'The Records Annex guard has asked twice whether anybody works nights. Nobody does.',
    say: [['narr', 'The Records Annex is locked and dark. At the basement window, a desk lamp is on.'], ['narr', 'A typewriter is going. A line, the bell, the return, another line.'], ['narr', 'Through one clear corner of the painted glass: the lamp, a stack of paper, a chair pushed back.'], ['narr', 'Nobody in it. The typing stops.'], ['rare_guard', 'The basement\'s on my rounds. I locked it at ten. I\'ll open it if you want, but I\'m not going down first.']],
    ask: 'The guard holds up the key ring and waits.',
    opts: [['Go down with the guard, who has the key, and log what you find', 1, [['narr', 'The basement: boxes to the ceiling, a desk, a lamp that is off and cold to the touch.'], ['narr', 'A typewriter with no paper in it. You log it: 2:40 a.m., nothing found.']]],
      ['Break the window for a look before whoever it is gets away', 0, [['narr', 'That\'s county property, and the guard is standing there with a key. You wait for him to open it, go down together and log what you find.']]],
      ['Note it and leave, since a locked county building isn\'t your concern', 0, [['narr', 'A light and a sound in a locked public building at night is exactly your concern. You turn back, go down with the guard and log what you find.']]]],
    lore: 'The Records Annex, 2:40 a.m.: a lamp in the locked basement and a typewriter going, line after line. Downstairs with the guard\'s key: the lamp off and cold, a typewriter with no paper in it. The guard had locked the basement at ten.',
    theory: [['hattie', 'Ms. Ada works late and would sooner die than say so. That\'s your typewriter. I\'d put money on it.'], ['okafor', 'Old buildings knock. Pipes, the floor settling, a draft on a lamp chain. My stacks do it every winter. I wouldn\'t read anything into it.']] }
];

export function installRareFinds(H) {
  const S = H.S; S.rare = S.rare || {}; S.rareHint = S.rareHint || {};
  RARE.forEach((r) => (r.theory || []).forEach(([who, line]) => { const M = (TALE_MEMORY[who] = TALE_MEMORY[who] || []); if (!M.some((m) => m[1] === line)) M.push(['flag:bkf_' + r.id, line]); })); /* a blank's two theories, once you've seen it (rec 15) */
  const inWin = (h, [a, b]) => (a < b ? h >= a && h < b : h >= a || h < b);
  let T = 3, busy = false, hintT = 40;
  function near(r) { const W = H.W, P = H.P; if (!W || H.inside) return null; let best = null, bd = 7.5;
    for (const l of W.lots) { if (r.kinds.indexOf(l.kind) < 0 || !l.door) continue; const d = Math.hypot(l.door[0] + .5 - P.x, l.door[1] + .5 - P.y); if (d < bd) { bd = d; best = l; } } return best; }
  const ECHO = [(r) => 'Station chatter: word is a cadet turned up ' + r.title.toLowerCase() + '. Castillo pinned the write-up on the board.', (r) => 'Desk sergeant says the ' + r.title.toLowerCase() + ' story went around roll call twice. Nice find.', (r) => 'Records asked who found ' + r.title.toLowerCase() + '. They want a copy for the archive.'];
  function echo(force) { const e = S.rareEcho; if (!e || e.told || (H.shiftNo() || 0) <= e.sh || (!force && !H.free())) return; const r = RARE.find((x) => x.id === e.id); e.told = 1; H.save(); if (!r) return; H.radio('Dispatch', ECHO[(r.id.length + e.sh) % ECHO.length](r)); H.award(25, 'the station heard'); H.sting('payoff'); }
  let echoT = 8;
  function tick(dt) { if ((echoT -= dt) <= 0) { echoT = 8; echo(); }
    if (busy || (H.mockOff && H.mockOff())) return; // tests set them off by hand (test()), so nothing fires on its own mid-test
    hintT -= dt; if (hintT <= 0) { hintT = 240; hint(); }
    T -= dt; if (T > 0) return; T = 2.5;
    const nt = S.shift === 'night'; if (!H.free() || Date.now() - (S.rareT || 0) < (nt ? 8 : 12) * 60e3) return; // at most one rare moment every twelve minutes (eight on a night shift: 408)
    const h = H.hour();
    for (const r of RARE) { if ((r.tale && r.tale !== (S.tale || 'sedan')) || S.rare[r.id] || !inWin(h, r.hours) || (r.need && !r.need(H))) continue; const l = near(r); if (!l) continue; if (Math.random() > (nt ? .55 : .35)) return; if (H.cue) { S.rareT = Date.now(); H.cue({ id: 'rare:' + r.id, x: l.door[0] + .5, y: l.door[1] + .5, icon: r.icon, label: 'Look: ' + r.card.replace(/\.$/, ''), tag: r.title, w: 2, ttl: 240000, seenR: 12, kind: 'rare', act: () => { if (!busy) play(r, l); }, gone: (c, seen) => (seen ? r.icon + ' ' + r.title + ': gone for tonight. It may come back another night.' : null) }); return; } play(r, l); return; }
  }
  // a hint on the radio, once per find, after a few shifts on the job
  function hint() { if ((H.shiftNo() || 0) < 3 || !H.free()) return; const r = RARE.find((x) => (!x.tale || x.tale === (S.tale || 'sedan')) && !S.rare[x.id] && !S.rareHint[x.id]); if (!r || Math.random() < .5) return; S.rareHint[r.id] = Date.now(); H.save(); H.radio('Dispatch', r.hint); }
  function play(r, l) {
    busy = true; S.rareT = Date.now(); const at = [l.door[0] + .5, l.door[1] + .5];
    const go = () => {
      const opts = r.opts.map(([t, ok, reply]) => ({ t, fx: () => { r._ok = !!ok; }, reply })).sort(() => Math.random() - .5);
      H.dialogue(r.say.concat([['choice', opts, r.ask]]), () => {
        S.rare[r.id] = Date.now(); if (r.blank) { S.flags = S.flags || {}; S.flags['bkf_' + r.id] = Date.now(); } S.rareEcho = { id: r.id, sh: H.shiftNo() || 0 }; H.save(); H.stat('rare'); H.award(r._ok ? 150 : 60, 'rare find'); H.sting(r._ok ? 'done' : 'set'); if (r._ok && H.loot) H.loot('Rare find: ' + r.title, 1, 'r'); /* a rare find pays three ways: RP, a supply drop, and the radio gossip about it next shift (PLANSYS 14) */
        H.banner(r.icon, 'Rare find: ' + r.title, Object.keys(S.rare).length + ' of ' + RARE.length + ' found · in your Field Journal'); busy = false;
      }, { kicker: 'RARE FIND · ' + r.title.toUpperCase(), focus: at });
    };
    H.cin.play([{ k: 'est', at, from: [-6, 5], z0: .95, z1: 1.5, d: 3.6, card: { top: 'RARE FIND', title: r.title, sub: r.card } }, { k: 'push', at, z0: 1.5, z1: 1.8, d: 2.4 }], { key: 'rare:' + r.id, mood: r.mood, big: true }, go);
  }
  const lore = RARE.map((r) => ({ id: 'rare_' + r.id, when: 'rare:' + r.id, title: r.title, text: r.lore }));
  return { tick, echo, list: RARE, lore, get busy() { return busy; }, found: () => Object.keys(S.rare).length, total: RARE.length, test: (id) => { const r = RARE.find((x) => x.id === id); const l = r && near(r); if (r && l) { S.rareT = 0; play(r, l); return true; } return false; } };
}

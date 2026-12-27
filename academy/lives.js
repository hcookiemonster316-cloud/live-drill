// Other Lives: short playable chapters from someone else's side of the job, and flashbacks to the city's past told
// by the people who lived it. Plus the Port Meridian Gazette (the paper writes about what you actually did), Precinct
// Night (a weekly co-op night with bonus pay), and a Field Training Officer title for players who teach others.

export const LIVES = [
  { id: 'velvet', title: 'Thirty-One Years in the Chair', who: 'Velvet, dispatch', year: 'A Tuesday, 3:40 a.m.', icon: '🎧', open: () => true,
    lines: (sa) => [['narr', 'You\'re Velvet. It\'s 3:40 in the morning in the dispatch center. Four screens, a cup of coffee that went cold an hour ago, and a radio that\'s been quiet for eleven minutes. Quiet makes you nervous.'],
      ['narr', 'Then three lines light up at once.'], [sa.caller1, 'My car alarm keeps going off and I need somebody to come look at it.'], [sa.caller2, '(whispering) There\'s somebody in my backyard. I can see a flashlight.'], [sa.caller3, 'My baby\'s choking, she\'s choking, she can\'t...'],
      ['choice', [{ t: 'Take the choking baby first and start CPR coaching', set: 'vlvBaby', reply: [['velvet', 'Ma\'am, listen to my voice. Turn her face down along your arm.'], ['velvet', 'Now give her five firm pats between the shoulder blades. Count them out loud with me.'], ['narr', 'Silence. Then a cough. Then the loudest, most beautiful crying you\'ve ever heard over a phone.']] },
        { t: 'Take the prowler call first, it could turn violent', set: 'vlvProwler', reply: [['velvet', 'Stay inside and lock the door. I\'m sending a car.'], ['narr', 'You switch lines. The mother\'s screaming now. You talk her through it, a minute later than you wanted to. The baby coughs, and then breathes. It\'s a while before you do.']] }], 'Three lines, one of you.'],
      ['velvet', '1-Alpha-9, prowler, 400 block of Oak. Caller\'s inside and whispering. 1-Alpha-4, car alarm, Bay Street, low priority. Medics are on their way to the baby.'],
      ['narr', 'The prowler turns out to be a neighbor with a flashlight looking for his dog. The car alarm\'s just a car alarm. And the baby\'s fine.'],
      ['velvet', '(to nobody) Clear.'], ['narr', 'Thirty-one years. Nobody\'s ever going to know her face. But every officer in this city knows her voice, and so do a few hundred people who were having the worst night of their lives.']] },
  { id: 'depot', title: 'The Depot, 1998', who: 'Tasha, ER nurse', year: 'June 1998', icon: '🩺', open: (S, done) => done('badge214'),
    lines: (sa) => [['narr', 'You\'re Tasha. You\'re forty, and you\'re eleven hours into a twelve-hour shift at Port Meridian General. The radio at the nurses\' station says the old depot\'s on fire.'],
      ['narr', 'The doors bang open. A firefighter carries in a little boy, eight years old, with soot on his face. He\'s coughing.'], [sa.kid, 'A police man carried me out. He had a hat. He said "hold on to my badge."'],
      ['choice', [{ t: 'Get the boy on oxygen and ask him his name', set: 'dpName', reply: [[sa.kid, 'Walt. ...Is the police man okay?'], ['narr', 'You don\'t know. You put the mask over his face and tell him you\'ll find out, because that\'s what you say.']] },
        { t: 'Hand him to the next nurse and ask about the officer', set: 'dpAsk', reply: [['narr', 'The paramedic shakes his head once. Not here. You turn back to the boy. He\'s still holding something tight in his fist.']] }], 'The boy is coughing hard.'],
      ['narr', 'It\'s a police badge. Number 214.'], [sa.kid, 'He told me to hold on to it. So I\'m holding on.'],
      ['narr', 'Two officers come through your ER that night with smoke in their lungs. One of them is a young patrolman named Okonkwo, who\'ll run the watch someday. The other one never makes it in.'],
      ['narr', 'You never find out what happened to that badge. Twenty-eight years later you\'ll see it in a glass case at Patrol HQ and have to sit down.']] },
  { id: 'danny', title: 'The Night He Ran', who: 'Danny Ortega', year: 'Room 12, Eastgate Motel', icon: '🧑', open: (S) => (!S.tale || S.tale === 'sedan') && (S.story[1] || 0) >= 5,
    lines: (sa) => [['narr', 'You\'re Danny Ortega. You\'re nineteen. You\'ve got a fresh scar on your jaw, a borrowed gray sedan in the parking lot, and forty dollars from a man named Vic.'],
      ['narr', 'Your phone buzzes. It\'s Abuela. That\'s her fourth voicemail today. You don\'t play it.'], [sa.friend, 'Vic says one more car and we\'re square. One more, Danny.'],
      ['choice', [{ t: 'Play your grandmother\'s voicemail', set: 'dnVoice', reply: [[sa.rosa, '(voicemail) Mijo. I made the arroz you like. It\'s on the stove. You don\'t have to say anything. Just come eat.'], ['narr', 'You listen to it twice. You don\'t call her back. You don\'t know how.']] },
        { t: 'Put the phone face down on the bed', set: 'dnHide', reply: [['narr', 'The screen lights up through the bedspread. Abuela. You leave it there.']] }], 'The phone keeps buzzing.'],
      ['narr', 'Somebody knocks. "Police." Through the curtain you see two cadets and a sergeant who looks like she\'s seen this exact night a hundred times.'],
      ['narr', 'Your hospital bracelet from the accident is still in your pocket. You don\'t know why you kept it. You shove it under the mattress, like that\'s going to hide anything.'],
      ['narr', 'Later, out of breath behind a boxcar, a cadet\'s going to tell you your grandmother asked them to bring you home. That\'s when you\'ll stop running. You just don\'t know it yet.']] },
  { id: 'landing', title: 'Cypress Landing, 1958', who: 'Pearl, age 23', year: 'Spring 1958', icon: '🛶', open: (S, done) => done('drowned'), flash: true,
    lines: (sa) => [['narr', 'You\'re Pearl. You\'re fourteen, and you\'re in a borrowed canoe. Cypress Landing is under three feet of water, and it\'s rising an inch an hour. The dam gates closed last night. Nobody thought they really would.'],
      [sa.boy, 'Miss Pearl! The Batistes are on their roof!'], ['narr', 'Six kids in four canoes. This morning you all started calling yourselves the River Rats as a joke. Around noon it stopped being a joke.'],
      ['choice', [{ t: 'Paddle to the Batistes first', set: 'plBat', reply: [['narr', 'Mrs. Batiste hands down her grandbaby, then a quilt, then a Bible with a pressed rose in Psalms. "Take the book. I can\'t take everything. Take the book."'], ['narr', 'You take it. Somewhere between the roof and the ridge, it goes over the side. You\'ll think about that rose for the next seventy-seven years.']] },
        { t: 'Send the faster canoes ahead and stay with the youngest', set: 'plKids', reply: [['narr', 'You keep little Eli\'s father\'s canoe in sight the whole way. Never leave a paddler behind. Later, somebody carves that into the railing. You never find out who.']] }], 'The water is still rising.'],
      ['narr', 'By dark, forty-one families are up on the ridge. Nobody drowned. But the town did.'], ['narr', 'Never leave a paddler behind. You were the oldest River Rat. Now you\'re the last one.']] },
  { id: 'carried', title: 'Carried, 1968', who: 'Sgt. Booker', year: 'Overseas, 1968', icon: '🪖', open: (S, done) => done('ocampo'), flash: true,
    lines: (sa) => [['narr', 'You\'re Sergeant Booker. You\'re twenty years old, and your leg won\'t work. The truck isn\'t coming until morning. It\'s dark, and it\'s really loud, and then it\'s really quiet.'],
      [sa.luis, 'Sarge. Hey, Sarge. You\'re from Port Meridian, right? Me too. Magnolia Terrace. Come on. I\'ve got you.'],
      ['choice', [{ t: '"Go back. It\'s against orders."', set: 'bkBack', reply: [[sa.luis, 'Yeah, I know. My mama would kill me. Arm over my shoulder. On three.']] },
        { t: '"What\'s your name?"', set: 'bkName', reply: [[sa.luis, 'You won\'t remember it. Morphine. That\'s okay. Arm over my shoulder. On three.']] }], 'He is already lifting you.'],
      ['narr', 'He talks the whole way there. About his mother\'s rice. About a girl at the Gavel Grill. About how the river smells in June.'],
      ['narr', 'At the aid station he sets you down, wipes his hands on his pants and says, "See you at home, Sarge." Then he heads back the way he came.'],
      ['narr', 'You\'ll spend the next fifty-eight years polishing other men\'s names and trying to remember his.']] },
  { id: 'week9', title: 'Week Nine, 2003', who: 'Cadet Dana Castillo', year: 'Academy, 2003', icon: '🎓', open: (S) => (!S.tale || S.tale === 'sedan') && (S.story[4] || 0) >= 8,
    lines: (sa) => [['narr', 'You\'re Dana Castillo. You\'re twenty-four, it\'s week nine of the academy, and you\'re about to fail the legal exam. You know it. Everybody knows it.'],
      [sa.vic, 'Dana. Hey. Roommate. I got the answers. The real ones, from the instructor\'s printer. Free. For you.'], [sa.vic, 'Everybody takes something, Dana. This is just paper.'],
      ['choice', [{ t: 'Say no and walk away', set: 'w9No', reply: [[sa.vic, 'Your funeral. Don\'t say I never did anything for you.']] },
        { t: 'Say no and ask him to turn them in', set: 'w9Turn', reply: [[sa.vic, 'Turn them in? Dana. Come on. Who\'s it hurting?'], ['narr', 'There\'s nothing you can say that\'ll make him understand. There\'s only an answer that\'s going to cost you a friend.']] }], 'He holds out the folded pages.'],
      ['narr', 'You study until three in the morning and pass by four points. On Friday you walk into the training director\'s office and tell him about the printer.'],
      ['narr', 'Vic washes out that afternoon. He doesn\'t say goodbye. Twenty-three years later, in a courthouse hallway, he\'ll say "Tell Dana I said hello," and you\'ll finally know what those four points cost you.']] },
  // one Other Lives chapter for each of the other main stories (rec 29): the same case from someone else's side
  { id: 'driver', title: 'The Man Who Drove', who: 'Boone Tackett', year: 'The night of the second fire', icon: '🚚', open: (S) => S.tale === 'fire' && (S.story[2] || 0) >= 5,
    lines: () => [['narr', 'You\'re Boone Tackett. You drive a box truck for a living, and tonight you\'re parked behind Maple Court with your lights off and the engine running.'],
      ['narr', 'Varga said nobody would be inside. Varga says a lot of things. There\'s a light on in the third-floor window.'],
      ['choice', [{ t: 'Get out and bang on the door until somebody wakes up', set: 'bnKnock', reply: [['narr', 'You pound on the door with both fists. A woman in a robe comes down, then a kid, then four more. Nobody asks who you are. You don\'t tell them.']] },
        { t: 'Drive. It\'s not your fire', set: 'bnDrove', reply: [['narr', 'You drive. At the light on Bay Street you hear the sirens behind you, going the other way. You turn the radio up until you can\'t.']] }], 'The light is still on.'],
      ['narr', 'Months later a cadet will sit across a table from you and ask why a man who drives for a living was parked with his lights off. You\'ll have an answer ready. It won\'t be the true one, at first.'],
      ['narr', 'The true one is that you saw the light, and you\'ve been seeing it every night since.']] },
  { id: 'walt', title: 'Route 9', who: 'Walt, bus driver', year: 'The morning of the first crash', icon: '🚌', open: (S) => S.tale === 'staged' && (S.story[1] || 0) >= 5,
    lines: () => [['narr', 'You\'re Walt. You\'ve driven Route 9 for fourteen years. You know every pothole and every regular, and you know that the gray car in front of you just braked for nothing.'],
      ['narr', 'The bump is soft. Barely a tap. The man in the gray car gets out holding his neck before he\'s even looked at his bumper.'],
      ['choice', [{ t: 'Write down everything: the time, the plate, how he got out', set: 'wtNotes', reply: [['narr', 'You fill the back of a transfer slip in tiny letters. 7:42. Braked hard, no light, no dog. Holding his neck before he turned around.']] },
        { t: 'Apologize and let the company sort it out', set: 'wtSorry', reply: [['narr', 'You say you\'re sorry. You are, sort of. The company lawyer tells you later that sorry is the most expensive word in English.']] }], 'Passengers are watching.'],
      ['narr', 'The company puts you on light duty pending review. Fourteen years, and a man with a sore neck he didn\'t have is about to take your route.'],
      ['narr', 'If a cadet ever asks you about that morning, you\'ll tell them. Somebody should.']] },
  { id: 'nora', title: 'One Hour', who: 'Nora Bramley', year: 'The night of the hit-and-run', icon: '🌙', open: (S) => S.tale === 'hour' && (S.story[2] || 0) >= 5,
    lines: () => [['narr', 'You\'re Nora Bramley. You\'re sixty-one, you walk the river path every night at ten, and tonight you saw a car hit a man on a bicycle and keep going.'],
      ['narr', 'You saw the plate. Most of it. You also saw who was driving, and you\'ve known his mother for thirty years.'],
      ['choice', [{ t: 'Call it in now, with everything you saw', set: 'nrCalled', reply: [['narr', 'Your hands shake so hard you dial wrong twice. The dispatcher\'s voice is calm. You tell her everything. Even his name.']] },
        { t: 'Go home and decide in the morning', set: 'nrWaited', reply: [['narr', 'You go home. You sit at the kitchen table with your coat on. One hour, you tell yourself. Just one hour to think.']] }], 'The man on the path isn\'t moving.'],
      ['narr', 'Somewhere downtown, an evidence bag is about to go missing for exactly one hour. You don\'t know that yet. You only know your hour.'],
      ['narr', 'When a cadet finally finds you, you\'ll make them tea before you say a word. Then you\'ll say all of it.']] },
];

const HEADS = {
  badge214: ['Badge 214 Comes Home', 'A 1998 fire, a pie ticket and a bus driver\'s secret'], room9: ['Room 9 Stays Lit', 'Founders Elementary opens a homework club after a custodian\'s quiet gift'],
  ninety: ['Seventh Defibrillator Installed Downtown', 'Device signed by a dog named Lucky'], sideb: ['Lost 1979 Recording Plays Again', 'Eastside soul song finds the son it was written for'],
  firstboard: ['Chess Club Takes Third at State', 'Treasurer cleared, plays first board'], sender: ['Thirty-Year-Old Letter Delivered', 'Pelican Diner owner reunited with the family that sheltered her'],
  atthree: ['A Dog, a Fence, and Three O\'Clock', 'Late grandfather\'s routine brings a family back together'], siding9: ['Switchman Cleared After 39 Years', 'Stained glass found on a dead siding, never stolen'],
  hives: ['Stolen Hives Returned', 'Teen buyer becomes the sod farm\'s newest beekeeper'], ocampo: ['One More Name for the Memorial', 'Records petition filed for Pvt. Luis Ocampo'],
  addresses: ['Forty Warrants Recalled', 'Box of unfiled address forms found under a desk'], trail5: ['1,140 Missing Files Returned', 'Records contractor owner surrenders on fraud warrant'],
  blossomgate: ['The Gate That Never Locks', 'Old Grove Farm\'s Sunday-night mystery solved'], drowned: ['Cypress Landing Remembered', 'Belongings from the drowned town returned to 22 families'],
  meridianstar: ['The Meridian Star Bell Rings Again', 'Welder\'s apology delivered after forty years'], streetlight: ['Page 213 Restored', 'Notary reclaims his name after a wrongful conviction']
};

export function installLives(H) {
  const S = H.S, esc = H.esc;
  S.lives = S.lives || {}; const done = (id) => { const q = H.sideQ(id); return !!q && H.sideClosed(q); };
  function cast() { return { caller1: H.sayAs('c1', { name: 'Caller, line 1', icon: '🚗', role: 'Bay Street' }), caller2: H.sayAs('c2', { name: 'Caller, line 2', icon: '🏡', role: 'Oak Avenue' }), caller3: H.sayAs('c3', { name: 'Caller, line 3', icon: '👩', role: 'Harbor View' }),
    kid: H.sayAs('walt8', { name: 'Walt, age 8', icon: '🧒', role: '1998' }), friend: H.sayAs('dnf', { name: 'Marco', icon: '🧑', role: 'Danny\'s friend' }), rosa: 'rosa', boy: H.sayAs('rat', { name: 'River Rat', icon: '🧒', role: '1958' }),
    luis: H.sayAs('luis', { name: 'Pvt. Luis Ocampo', icon: '🪖', role: 'Magnolia Terrace' }), vic: H.sayAs('vic03', { name: 'Vic Lassiter, cadet', icon: '🎓', role: 'Week nine, 2003' }) }; }
  function play(id) {
    const L = LIVES.find((x) => x.id === id); if (!L || !L.open(S, done)) return; H.closeModal(); if (L.flash) document.body.classList.add('flashback');
    const yours = H.lastDeed ? H.lastDeed() : null; /* Other Lives meet your own calls (PLANSYS 56): the chapter ends on the one you worked */
    H.dialogue(L.lines(cast()).concat(yours ? [['@think', '(You think of ' + yours + '. Somebody there had a side of it you never saw, too.)']] : []), () => { document.body.classList.remove('flashback'); const first = !S.lives[id]; S.lives[id] = Date.now(); H.saveS(); if (first) { H.award(80, 'other lives story'); H.stat('lives'); if (LIVES.every((x) => S.lives[x.id])) { H.banner('👣', 'Walked a Mile', 'You\'ve seen the city from every side. Title unlocked.'); S.titles = S.titles || {}; S.titles['Walked a Mile'] = 1; } } },
      { kicker: (L.flash ? 'FLASHBACK · ' : 'OTHER LIVES · ') + L.year.toUpperCase(), noFollow: true, onLeave: () => document.body.classList.remove('flashback') });
  }
  function panel() {
    H.openModal('<div class="sceneHead"><b>OTHER LIVES</b><h2>The job, from the other side</h2><p>Short chapters as someone else: the dispatcher, the nurse, the kid who ran, and the people who remember the city before you. New ones open as you finish stories.</p></div><div class="lvList">' +
      LIVES.map((L) => { const ok = L.open(S, done); return '<button type="button" class="lvRow' + (ok ? '' : ' locked') + (S.lives[L.id] ? ' seen' : '') + '" data-l="' + L.id + '"' + (ok ? '' : ' disabled') + '><i>' + (ok ? L.icon : '🔒') + '</i><div><b>' + esc(ok ? L.title : 'Locked') + '</b><small>' + esc(ok ? L.who + ' · ' + L.year : 'Opens as you finish more of the story') + '</small></div>' + (S.lives[L.id] ? '<em>✓</em>' : '') + '</button>'; }).join('') +
      '</div><div class="qAct"><button type="button" id="mClose">Back</button></div>');
    document.querySelectorAll('.lvRow[data-l]').forEach((b) => b.onclick = () => play(b.dataset.l)); const x = document.getElementById('mClose'); if (x) x.onclick = H.closeModal;
  }
  // ---------------- the Port Meridian Gazette ----------------
  function gazette() {
    const ev = S.ever && S.ever.gz && S.ever.gz.left > 0 ? S.ever.gz : null; /* a turning point leads the next three papers (arcs.js) */ const closed = Object.keys(HEADS).filter((id) => { const q = H.sideQ(id); return q && H.sideClosed(q); }), lead = ev ? [ev.h, ev.dek] : closed.length ? HEADS[closed[closed.length - 1]] : (S.story[4] || 0) >= ((!S.tale || S.tale === 'sedan') ? 8 : 5) ? ['Bail Runner Arrested in Courthouse', 'Cadet makes the arrest by the book'] : ['New Cadets Hit the Streets', 'Port Meridian\'s newest class starts patrol'];
    const sw = ((S.sara && S.sara.won) || []).slice(-1)[0], briefs = (S.gzB || []).slice(-2).reverse().concat(sw ? [['Calls Stop at ' + sw.at, 'After a cadet\'s project on the beat: ' + sw.fix + '. Neighbors say it has been quiet since.']] : []).concat(closed.slice(-4, -1).reverse().map((id) => HEADS[id])).slice(0, 3), /* a solved problem makes the paper (mechanics item 171) */ d = new Date(), w = S.wxLast || 'Fair, 78°', /* the same sky the shift had (events.js) */ ad = (S.cal && S.cal.day) || 1, wday = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'][((ad - 1) % 7 + 7) % 7], /* one calendar: the academy day names the weekday (termtime.js) */
      said = [(S.de || {}).win ? '"talked a man down without ever raising a voice"' : null, S.flags && S.flags.paidTruck ? '"the one who actually paid at the food truck"' : null, Object.keys(S.npc || {}).filter((k) => S.npc[k] >= 3).length >= 3 ? '"knows everybody on the block by name"' : null, (S.calls || 0) >= 25 ? '"always seems to be the one who shows up"' : null, (S.stat || {}).helped ? '"actually answered my question"' : null].filter(Boolean), quote = said.length ? '"calm" and, in one case, ' + said[(closed.length + (S.calls || 0)) % said.length] : '"calm" and "a good listener."';
    const blot = [[S.calls || 0, 'calls for service answered by your unit'], [(S.de || {}).win || 0, 'tense calls talked down'], [Object.keys(S.notes || {}).length, 'notes and plaques read around town'], [Object.keys(S.lives || {}).length, 'stories heard from the other side']].filter((x) => x[0]);
    H.openModal('<div class="gzBox"><div class="gzMast"><small>' + wday + ', ' + d.toLocaleDateString('en-US', { month: 'long', day: 'numeric' }).toUpperCase() + ' · 50¢</small><h1>Port Meridian Gazette</h1><small>' + esc(w) + ' · Serving the city since 1926</small></div>' +
      '<article class="gzLead"><h2>' + esc(lead[0]) + '</h2><p class="gzDek">' + esc(lead[1]) + '</p><p>' + esc(ev && ev.body ? ev.body : (S.cs || 'A cadet') + ' of the Port Meridian Police Academy was on the call. Neighbors described the cadet as ' + quote + (/\."$/.test(quote) ? '' : '.')) + '</p></article>' +
      (briefs.length ? '<div class="gzCols">' + briefs.map((b) => '<article><h3>' + esc(b[0]) + '</h3><p>' + esc(b[1]) + '</p></article>').join('') + '</div>' : '') +
      (globalThis.__pcAround ? globalThis.__pcAround(esc) : '') + /* Around town (aroundtown.js, lazy) */
      (blot.length ? '<div class="gzBlot"><b>POLICE BLOTTER</b>' + blot.map((x) => '<span><em>' + x[0] + '</em> ' + esc(x[1]) + '</span>').join('') + '</div>' : '') +
      '</div><div class="qAct"><button type="button" id="mClose">Fold the paper</button></div>');
    const x = document.getElementById('mClose'); if (x) x.onclick = H.closeModal; H.stat('gazette');
  }
  // ---------------- Precinct Night: Friday evenings, everyone on together ----------------
  const precinct = () => { const d = new Date(); return d.getDay() === 5 && d.getHours() >= 19 && d.getHours() < 23; };
  let told = false;
  function tick() {
    if (precinct() && !told) { told = true; H.banner('🏢', 'Precinct Night', 'Fridays 7 to 11 p.m.: calls pay 25% more and every call counts double toward the district goal. Bring your squad.'); }
    if ((H.st('rideTeach') || 0) >= 3) { S.titles = S.titles || {}; if (!S.titles['Field Training Officer']) { S.titles['Field Training Officer'] = 1; H.saveS(); H.banner('🎖️', 'Field Training Officer', 'You\'ve taught three ride-alongs. New cadets see the FTO badge on your name.'); } }
  }
  return { panel, play, gazette, precinct, mult: () => (precinct() ? 1.25 : 1), tick, LIVES };
}

// People mechanics from the 500-item list, part two (mech-e, 2026-12-24). Loaded the first time a regular knows you
// well enough for one of them, never at boot; mechb.js holds the small hooks that decide when (the talk beat, the tick,
// the repeat-offender call) and this file holds the words.
//
// Item 115, a want you can help with. Each regular, once they trust you (3 hearts), tells you the one thing they want
// for their corner that a cadet can lawfully help with: a lamp, a bench, a crosswalk, a ride to court. You pick who
// handles it (the right city office files it; the wrong one comes back to you). Next shift in that district it's done:
// the thing is there on the street, they get a heart, you get RP, the paper runs a line, and they thank you in person.
// Loop: drive the city -> the people you know -> the city remembers. Reads their hearts (S.npc) and the district's lots;
// feeds their trust, the street (a prop by their place), the map, the Gazette and their journal card.
//
// Item 109, introduce two people. When one regular needs what another has (a mechanic, a coach, a reader for story
// hour), an Introduce option appears in the talk. You walk them over. On a later shift both trust you more, the one
// who helped tells you how it went, and the paper notices. Reads both regulars' hearts; feeds both, the Gazette and
// both journal cards.
//
// Item 114, a second chance for a repeat offender. At the second meeting with someone who keeps turning up on calls
// (offenders.js), you can hand them a referral that fits their trouble (a repair voucher, a youth program, a driving
// course) beside or instead of the ticket. If you treated them fairly, it works: they skip the third run-in, dispatch
// tells you they finished the program, and their arc leans toward turning it around (a tipster who asks for you).
// Reads offenders.js (S.reps) and how you handled the call; feeds their arc, the radio and RP.
// Cheap: built when a talk or call opens; the street is dressed once per district load, nothing per frame.
const sh = (a) => a.slice().sort(() => Math.random() - .5);
const pc = () => (typeof window !== 'undefined' && window.__pc) || {};
const opt = (k) => typeof location !== 'undefined' && new RegExp('[?&]' + k + '\\b').test(location.search);
const now0 = () => { const p = pc(); return p.MEM ? p.MEM.shiftNo : 0; };
const first = (n) => String(n.name || '').replace(/^(Mr\.|Ms\.|Mrs\.|Sgt\.|Dr\.|Doña|Tía|Father|Captain|Coach|Grandma|Big|Old|Clerk|Bailiff|Attorney|Bondsman|Officer|Trucker|Firefighter|Night Guard|Bait Shop)\s+/, '').split(' ')[0];
const npc = (id) => ((pc().NPCS || []).find((x) => x.id === id));
const hearts = (S, id) => (S.npc || {})[id] || 0;
const gz = (S, head, text) => { const G = (S.gzB = S.gzB || []); G.push([head, text]); while (G.length > 3) G.shift(); };

// ------------------------------------------------------------------ item 115: a want you can help with
// who handles what: the options read alike, so you have to know which office does it
export const CH = { pw: 'Put in a work order with Public Works', traffic: 'Send it to the city traffic engineers', school: 'Take it to the school district office', parks: 'Bring it to the Parks Department', transit: 'Send it to the transit authority', port: 'Take it to the port authority office', court: 'Call the victim advocate at the courthouse', code: 'File it with Code Enforcement' };
// [regular, what they ask (their voice), the journal's line, who handles it, the prop it puts on the street, their thanks]
export const WANT = [
  ['delgado', 'The plaza bench by my cart broke in the spring. The old folks eat their lunch standing up now.', 'a bench by his cart', 'parks', 'bench', 'A bench! Look at them sit. Mrs. Alvarez stayed for two hot dogs. You did that.'],
  ['pruitt', 'The lamp by the pigeon coop has been out for weeks. Kids cut through there after dark.', 'the lamp by the pigeon coop', 'pw', 'lamp', 'Lamp\'s back on. Gerald sleeps better. So do I, if I\'m honest.'],
  ['dot', 'The crosswalk out front faded to nothing. My night cook runs for the last bus across four lanes.', 'a crosswalk by the diner', 'traffic', 'xing', 'Fresh paint out front. My cook walks to the bus now. Walks. Coffee\'s on you, though.'],
  ['marcus', 'The light at the tower corner is out. Delivery trucks swing wide and can\'t see us coming.', 'the light at the tower corner', 'pw', 'lamp', 'Corner\'s lit. A truck saw me last night and actually waited. Felt weird. Felt good.'],
  ['okafor', 'The children read on the library steps until close. One tree out front would give them shade.', 'a shade tree by the library', 'parks', 'tree', 'They planted it Tuesday. Three children were under it by noon with picture books.'],
  ['kevin', 'The night shift walks to their cars past a dark side door. One lamp would fix it.', 'a lamp by the tower side door', 'pw', 'lamp', 'Side door\'s lit. Nobody\'s using their phone as a flashlight. Problem closed, ticket resolved.'],
  ['earl', 'Somebody keeps dumping old tires behind my bay at night. Light the lot and they\'ll quit.', 'a light behind his bay', 'pw', 'lamp', 'New lamp out back. No tires since. Whoever it was found somewhere darker, I guess.'],
  ['reyes', 'When the ring\'s full, my kids stand around outside. A hoop by the gym would keep them busy.', 'a hoop outside the gym', 'parks', 'hoop', 'The hoop went up. Now I can\'t get them back inside for practice. Good problem.'],
  ['kim', 'My court date for the break-in is Tuesday. I don\'t drive, and I can\'t close the shop all day.', 'a ride to his court date', 'court', null, 'The advocate drove me both ways. I testified. They said it helped. Thank you.'],
  ['ruth', 'Cars fly down Maple Court. A crosswalk to the mailboxes is all I want, at my age.', 'a crosswalk to the mailboxes', 'traffic', 'xing', 'They painted my crosswalk. I crossed it twice just to feel important.'],
  ['dez', 'We keep getting chased off for chalk. A wall by the center where it\'s allowed would be sick.', 'a legal chalk wall by the center', 'parks', 'chalk', 'The chalk wall\'s legit now. Nobody\'s chasing us. It\'s actually kind of boring. I love it.'],
  ['hal', 'The lamp on the marina walk has been dead a month. Somebody\'s going in the water one night.', 'the lamp on the marina walk', 'port', 'lamp', 'Marina walk\'s lit again. I\'ve stopped counting heads at closing. Thank you, cadet.'],
  ['bobby', 'Rose always wanted flowers out front. The city never answers me about a planter.', 'flowers in front of the shop', 'parks', 'flowers', 'Flowers out front. Rose would have picked different colors. She\'d have loved them anyway.'],
  ['johnson', 'I can\'t be at two corners at once. The back gate needs its own crossing guard.', 'a crossing guard at the back gate', 'school', 'xing', 'There\'s a new guard at the back gate. Retired mailman. The kids already love him.'],
  ['miguel', 'Our food pantry line goes around the block. A few benches would be a mercy for the older ones.', 'benches by the pantry line', 'pw', 'bench', 'Benches came Thursday. Mrs. Ochoa sat for the first time in a year of Saturdays.'],
  ['sam', 'People park right across our bay doors. If we roll and can\'t get out, somebody pays for it.', 'painted lines in front of the bay', 'traffic', 'xing', 'Lines are painted and posted. We rolled out clean twice this week. Clean.'],
  ['gus', 'There\'s no light at the end of the pier. I fish at dawn and can\'t see my own line.', 'a light at the end of the pier', 'parks', 'lamp', 'Light at the end of the pier. I saw my line, and the fish saw me. Fair fight now.'],
  ['gerald', 'Trucks park on the walk by the warehouse. People step into the road to get around them.', 'planters along the warehouse walk', 'code', 'flowers', 'Planters on the walk. The trucks gave up. People walk on the sidewalk again. Imagine that.'],
  ['dee', 'Drivers need a lit spot to sleep safe. One more lamp at the truck stop, that\'s all.', 'a lamp at the truck stop', 'pw', 'lamp', 'New lamp at the far row. I slept six hours straight. First time in a month.'],
  ['carl', 'The lamp on the back fence is dead. I walk that line every night with a flashlight.', 'the lamp on the back fence', 'pw', 'lamp', 'Back fence is lit. I put the flashlight in the drawer. Felt like retiring a partner.'],
  ['shonda', 'Railside kids walk past my yard to school. No crosswalk, and the trucks don\'t slow down.', 'a crosswalk by the yard', 'traffic', 'xing', 'Crosswalk\'s in. The trucks stop for it. I stand out there some mornings just to watch.'],
  ['lupe', 'My lunch crowd eats on the curb in the sun. A couple of trees would give them shade.', 'shade trees by the Lunch Pail', 'parks', 'tree', 'Trees are in. Small ones. My regulars already fight over the shady side.'],
  ['moore', 'People wait on the courthouse steps for hours. They have nowhere to sit but the stone.', 'benches by the courthouse steps', 'pw', 'bench', 'Benches by the steps. A grandmother sat through a whole hearing day. That matters to me.'],
  ['barnes', 'My clients come to court by bus. The stop out front is pitch dark after a late hearing.', 'a light at the courthouse bus stop', 'transit', 'lamp', 'The bus stop\'s lit. My client got home safe after a nine o\'clock verdict. Noted.'],
  ['ray', 'People walk out of the jail at midnight with no ride. The bus stop there is in the dark.', 'a light at the jail bus stop', 'transit', 'lamp', 'They lit the jail stop. I watched a kid wait for the bus without looking over his shoulder.'],
  ['hattie', 'The flower boxes by the clerk\'s window died years ago. I\'d love them back, honey.', 'flower boxes by the clerk\'s window', 'parks', 'flowers', 'My flower boxes are back. People smile before they reach my window now. Thank you, honey.'],
  ['ramos', 'The sally port crossing has no paint. Transport vans and jurors meet right in the middle of it.', 'a painted crossing at the sally port', 'traffic', 'xing', 'Crossing\'s painted. The jurors use it. My vans use the other half. Nobody\'s yelling.']];
const WBY = Object.fromEntries(WANT.map((w) => [w[0], w]));
const WRONG = ['pw', 'traffic', 'parks', 'transit', 'code', 'school'];
function wantAsk(H, n, sid, now) { const w = WBY[n.id], S = H.S, R = (S.want = S.want || {}), r = R[n.id]; if (!w || hearts(S, n.id) < 3 || (r && (r.st !== 'told' || now <= r.sh))) return null;
  const nm = first(n), right = w[3], wrong = sh(WRONG.filter((k) => k !== right)).slice(0, 2);
  const pick = (k) => () => { const ok = k === right; R[n.id] = ok ? { st: 'filed', sh: now, d: n.d, via: k } : { st: 'told', sh: now, miss: ((r && r.miss) || 0) + 1 }; H.stat(ok ? 'wantFiled' : 'wantMiss'); if (H.PREM) H.PREM.buzz(ok ? 'ok' : 'confirm'); H.saveS(); };
  return [[sid, r ? 'That thing I asked about. ' + w[1] : w[1]], ['choice', sh([right].concat(wrong).map((k) => ({ t: CH[k], fx: pick(k),
    reply: k === right ? [[sid, 'You\'d do that? Okay. I won\'t get my hopes up. ...I\'ll get them up a little.', { expr: 'calm' }], ['narr', 'You fill out the request on your phone before you leave. It goes to the office that does it.']]
      : [[sid, 'I tried them already. They said it isn\'t theirs. Find out who does it, and come back?', { expr: 'calm' }]] }))), nm + ' wants ' + w[2]]];
}

// ------------------------------------------------------------------ item 109: introduce two people
// [who needs it, who has it, what they need (their voice), the option, how it went (the helper, a later shift), the paper]
export const PAIRS = [
  ['ruth', 'earl', 'My husband\'s Buick hasn\'t run since he passed. I can\'t sell it like that, and I can\'t afford a shop.', 'Introduce her to Big Earl, the mechanic', 'Fixed up Ruth\'s Buick. She paid me in pie. Best deal I\'ve made all year.', 'A Widow\'s Buick Runs Again'],
  ['dez', 'reyes', 'They closed the ramp at the center. I need something after school or I\'m going to end up in trouble.', 'Introduce him to Coach Reyes at the gym', 'That kid Dez showed up at the gym. Fast hands, and he listens. He\'s here every day now.', 'A Skater Finds the Gym'],
  ['okafor', 'pruitt', 'My Saturday story-hour reader moved away. The children wait on the rug, and nobody comes.', 'Introduce her to Sgt. Pruitt from the park', 'I read to the little ones at the library now. Saturday mornings. Don\'t tell the pigeons.', 'A Retired Sergeant Reads at Story Hour'],
  ['marcus', 'kevin', 'My dispatch app keeps crashing and I lose jobs. I can\'t pay a repair shop on what I make.', 'Introduce him to Kevin up in the tower', 'Fixed Marcus\'s phone. Four hundred tabs open. Four hundred. He\'s getting jobs again.', 'A Messenger Back on the Road'],
  ['johnson', 'sam', 'The school lost its fire safety day this year. The kids love the truck more than anything.', 'Introduce her to Firefighter Sam at Station 3', 'Took the engine to the school. Ms. Johnson made me wear a name tag. Best day of my month.', 'The Engine Comes to School'],
  ['gus', 'bobby', 'My pension doesn\'t stretch to bait anymore. After all these years I might have to quit the pier.', 'Introduce him to Bobby at the bait shop', 'Gus teaches casting at my shop on Saturdays now. I pay him in bait. He\'s never been happier.', 'An Old Fisherman Teaches the Kids'],
  ['lupe', 'dee', 'My produce supplier dropped me. I need somebody hauling from the farm road twice a week.', 'Introduce her to Trucker Dee from the truck stop', 'Hauling Lupe\'s produce on my way in now. Her tomatoes ride better than my last load did.', 'The Lunch Pail Keeps Its Tomatoes'],
  ['shonda', 'gerald', 'My forklift man quit. I\'ve got bales stacked to the roof and a buyer waiting.', 'Introduce her to Gerald from the warehouse', 'Running the lift at Green Bin on Saturdays. Shonda says I\'m the fastest she\'s had.', 'Recycling Yard Clears Its Backlog'],
  ['ray', 'barnes', 'I\'ve got a client who can\'t afford a lawyer, and his hearing\'s Monday. He\'s a good kid.', 'Introduce him to Attorney Barnes', 'Took Ray\'s client pro bono. Charges dropped. Don\'t spread it around. I have a reputation.', 'A Free Lawyer for a Kid in Trouble']];
const PBY = Object.fromEntries(PAIRS.map((p) => [p[0], p]));
function introAsk(H, n, sid, now) { const p = PBY[n.id], S = H.S, I = (S.intro = S.intro || {}); if (!p || I[n.id] || hearts(S, n.id) < 2 || hearts(S, p[1]) < 2) return null;
  const g = npc(p[1]); if (!g) return null; const gn = first(g);
  const set = (v) => () => { I[n.id] = { st: v, sh: now }; H.stat(v === 'met' ? 'introMade' : 'introSkip'); if (v === 'met' && H.PREM) H.PREM.buzz('ok'); H.saveS(); };
  return [[sid, p[2]], ['choice', sh([
    { t: p[3], fx: set('met'), reply: [[sid, 'You know somebody? ...All right. Let\'s go before I talk myself out of it.', { expr: 'calm' }], ['narr', 'You walk ' + first(n) + ' over to ' + gn + ' and do the introductions. Then you step back and let them talk.']] },
    { t: 'Say you\'ll keep an ear out for somebody', fx: set('ear'), reply: [[sid, 'Thanks. If you hear of anyone, you know where I am.', { expr: 'calm' }]] },
    { t: 'Wish them luck with it, and move on', fx: set('luck'), reply: [[sid, 'Yeah. Luck. I\'ll take what I can get.', { expr: 'calm' }]] }]), first(n) + ' needs a hand']];
}

// ------------------------------------------------------------------ the talk beat: a payoff first, then at most one ask a shift
export function talk(H, n, sid, now) { const S = H.S;
  const w = (S.want || {})[n.id]; if (w && w.st === 'done' && !w.thx) { w.thx = 1; H.saveS(); const W = WBY[n.id]; return [[sid, W[5], { expr: 'laugh' }]]; }
  const gv = PAIRS.find((p) => p[1] === n.id && ((S.intro || {})[p[0]] || {}).st === 'done' && !S.intro[p[0]].thx); if (gv) { S.intro[gv[0]].thx = 1; H.saveS(); return [[sid, gv[4], { expr: 'laugh' }]]; }
  if (S.peSh === now || S.mqSh === now || S.fbSh === now || (!opt('people') && Math.random() > .4) || (/[?&]mock\b/.test(location.search) && !opt('people'))) return null;
  const out = introAsk(H, n, sid, now) || wantAsk(H, n, sid, now); if (out) { S.peSh = now; H.saveS(); } return out; }

// ------------------------------------------------------------------ item 114: a second chance for a repeat offender
// [who, the referral that fits their trouble, what they say taking it, what dispatch says when it worked]
export const REFER = {
  dale: ['Hand him the county repair voucher for the truck', 'A voucher? For brakes too? ...I didn\'t know that was a thing.', 'Dale Hutchins used the repair voucher. New brakes, new tires. The pickup passed inspection.'],
  tina: ['Give her the flyer for the skate program at the rec center', 'They have a ramp there? A real one? Okay. Maybe.', 'Tina Marsh signed up for the rec center skate program. She brought two friends.'],
  ray: ['Point him to the county\'s spill compliance class', 'A class instead of a fine? I\'ll go. I don\'t want anybody sliding.', 'Ray Polk finished the spill compliance class. The turn lane has been dry all week.'],
  brennan: ['Give him the card for the supervised track night', 'A track? Legal? ...Okay, that\'s actually kind of great.', 'Cody Brennan showed up for track night at the speedway. Street\'s been quiet since.'],
  gus: ['Point him to the labor board about the boss\'s route', 'The labor board? They\'d listen to a driver? ...Okay.', 'Gus Ortega filed with the labor board. His route got cut to nine stops, and the load gets strapped.'],
  lena: ['Give her the free refresher course at the driving school', 'A refresher? Free? Yes. Please. Yes.', 'Greta Fay finished the refresher course. She merged onto the bridge with nobody honking.'],
  earl: ['Point him to the state grant for a backup camera', 'A grant? For the camera? I\'ve been meaning to. Okay.', 'Earl Tibbs got the backup camera through the grant. No more blind backing at the yard.'],
  mo: ['Give him the card for the fleet safety class', 'A class. On my day off. ...Fine. Because you asked.', 'Mo Danvers passed the fleet safety class. He takes the rail yard corner slow now.'],
  kyle: ['Hand him the county repair voucher for the lights', 'A voucher for the bulbs? I was going to get to it. Fine.', 'Kyle Renner used the voucher. Headlights work, and he hasn\'t been seen dark on the county road since.'],
  sheila: ['Give her the emergency vehicle awareness course card', 'A course? About which way to pull? ...Honestly, yes. I need it.', 'Sheila Voss finished the emergency vehicle course. Pull right and stop. She did it for a fire truck Tuesday.'] };
export function refer(H, c) { const S = H.S, rep = c.rep, F = REFER[rep.id], r = (S.reps || {})[rep.id]; if (!F || !r || r.refO) return [];
  const p = pc(), sid = c.cid || 'narr', nm = rep.name.split(' ')[0];
  const set = (v) => () => { r.refO = 1; if (v) { r.ref = { sh: now0(), fair: c.way !== 'enforce' }; r.right = (r.right || 0) + (r.ref.fair ? 3 : 1); } H.stat(v ? 'referGiven' : 'referNot'); if (v && H.PREM) H.PREM.buzz('ok'); H.saveS(); };
  void p; return [['narr', 'Before you leave, you think about the next time. There will be a next time, unless something changes.'], ['choice', sh([
    { t: F[0], fx: set(1), reply: [['narr', nm + ' looks at it for a long moment.'], [sid, F[1], { expr: 'calm' }]] },
    { t: 'Write the citation, and leave it at that', fx: set(0), reply: [['narr', 'You write it and hand it over. ' + nm + ' folds it without reading it.']] },
    { t: 'Let it go with a warning this time', fx: set(0), reply: [['narr', nm + ' nods. Neither of you thinks it will be the last time.']] }]), 'Before there is a next time']];
}

// ------------------------------------------------------------------ the tick: what you set in motion comes back on a later shift
function dress(H) { const p = pc(), W = p.W, S = H.S; if (!W || !W.lots || W._meD) return; W._meD = 1; let lamp = 0;
  for (const id in S.want || {}) { const r = S.want[id], w = WBY[id], n = npc(id); if (!r || r.st !== 'done' || !w || !w[4] || !n || n.d !== W.did) continue; const l = W.lots.find((q) => q.kind === n.home && q.door); if (!l) continue;
    for (const [dx, dy] of [[1.6, 1.3], [-1.4, 1.4], [1.4, -1.4], [2.4, 0], [0, 2.4]]) { const x = l.door[0] + dx, y = l.door[1] + dy; if (W.walkable && !W.walkable(Math.floor(x), Math.floor(y))) continue; const o = { x, y, t: w[4], dress: 1, meW: id }; if (w[4] === 'lamp') { o.on = 1; lamp = 1; } if (w[4] === 'flowers') o.c = '#f5b800'; W.props.push(o); r.x = x; r.y = y; break; } }
  if (lamp) W._lights = null; }
export function tick(H) { const S = H.S, p = pc(), W = p.W, now = now0(); if (!p.late) return; let did = 0; dress(H);
  for (const id in S.want || {}) { const r = S.want[id]; if (r.st !== 'filed' || now <= r.sh || !W || W.did !== r.d || did) continue; did = 1; const w = WBY[id], n = npc(id); if (!w || !n) { r.st = 'done'; continue; }
    r.st = 'done'; r.dsh = now; H.saveS(); H.PACE.beat(() => { W._meD = 0; dress(H); const f = hearts(S, id); if (p.trustSet) p.trustSet(id, f + 1); H.stat('wantDone'); gz(S, 'Done on the Corner', n.name + ' got ' + w[2] + '. They asked a cadet, and the cadet asked the right office.'); H.saveS();
      p.late.radio('Dispatch', 'Word from the city: ' + n.name + ' got ' + w[2] + '. They asked us to tell you thanks.'); if (H.PREM) H.PREM.buzz('moment'); setTimeout(() => H.award(20, 'helped ' + first(n) + ' get ' + w[2]), 1200); }, { key: 'want' }); }
  for (const id in S.intro || {}) { const r = S.intro[id]; if (r.st !== 'met' || now <= r.sh || did) continue; did = 1; const pr = PBY[id], a = npc(id), b = pr && npc(pr[1]); if (!a || !b) { r.st = 'done'; continue; }
    r.st = 'done'; H.saveS(); H.PACE.beat(() => { [id, pr[1]].forEach((k) => { if (p.trustSet) p.trustSet(k, hearts(S, k) + 1); }); H.stat('introDone'); gz(S, pr[5], first(a) + ' and ' + first(b) + ' met through a cadet on the beat. Both say it\'s working out.'); H.saveS();
      if (p.toast) p.toast('🤝 ' + first(a) + ' and ' + first(b) + ' hit it off. Both of them trust you more.'); if (H.PREM) H.PREM.buzz('moment'); setTimeout(() => H.award(15, 'introduced ' + first(a) + ' to ' + first(b)), 1200); }, { key: 'intro' }); }
  for (const id in S.reps || {}) { const r = S.reps[id]; if (!r.ref || !r.ref.fair || r.ref.told || r.done || now <= r.ref.sh || r.st !== 2 || did) continue; did = 1; const F = REFER[id]; if (!F) continue;
    r.ref.told = 1; r.st = 3; H.saveS(); H.PACE.beat(() => { p.late.radio('Dispatch', F[2]); H.stat('referWorked'); if (H.PREM) H.PREM.buzz('ok'); setTimeout(() => H.award(20, 'a second chance that worked'), 1200); }, { key: 'refer' }); }
}
// the journal card: what they want and who you introduced them to
export function card(S, n) { const r = (S.want || {})[n.id], w = WBY[n.id], out = [];
  if (r && w) out.push(r.st === 'done' ? '✓ You helped with ' + w[2] : r.st === 'filed' ? '⏳ Filed: ' + w[2] : 'Wants ' + w[2] + (r.miss ? ' (find out who handles it)' : ''));
  const pr = PAIRS.find((p) => (p[0] === n.id || p[1] === n.id) && ((S.intro || {})[p[0]] || {}).st && /met|done/.test(S.intro[p[0]].st)); if (pr) { const o = npc(pr[0] === n.id ? pr[1] : pr[0]); if (o) out.push('🤝 You introduced them to ' + o.name); }
  return out.length ? '<span class="tWant" style="display:block;margin:3px 0 0;font-size:.7rem;color:#f5d36b">' + out.join(' · ') + '</span>' : ''; }
export function marks(S, d, add) { for (const id in S.want || {}) { const r = S.want[id], w = WBY[id], n = npc(id); if (r && r.st === 'done' && w && n && n.d === d && r.x != null) add('note', r.x, r.y, 'Done: ' + w[2], '#86efac'); } }

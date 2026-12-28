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
import { FALLOUT } from './fallout.js'; // introductions come back (mech-i): the briefing and the person you helped
import { TALE_MEMORY } from './tales.js';
const sh = (a) => a.slice().sort(() => Math.random() - .5);
const pc = () => (typeof window !== 'undefined' && window.__pc) || {};
const opt = (k) => typeof location !== 'undefined' && new RegExp('[?&]' + k + '\\b').test(location.search);
const now0 = () => { const p = pc(); return p.MEM ? p.MEM.shiftNo : 0; };
const first = (n) => String(n.name || '').replace(/^(Mr\.|Ms\.|Mrs\.|Miss|Judge|DJ|Sgt\.|Dr\.|Doña|Tía|Father|Captain|Coach|Grandma|Big|Old|Clerk|Bailiff|Attorney|Bondsman|Officer|Trucker|Firefighter|Night Guard|Bait Shop)\s+/, '').split(' ')[0];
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
// what the one you helped says the next time you meet, once the introduction worked out (fallout.js flag intro_<id>);
// the briefing has the Gazette's headline (PAIRS[5]) and that both of them named a cadet
const INTRO_SAY = { ruth: 'The Buick runs. I drove it to the watch meeting. Harold was speechless for the first time in nine years.',
  dez: 'Coach Reyes has me jumping rope for an hour a day. My arms hate you. Thanks, officer.', okafor: 'The children call him Sergeant Story now. He does the voices. The pigeon voice is alarming.',
  marcus: 'Kevin fixed the phone, then lectured me about tabs for twenty minutes. Worth it. I\'m getting jobs again.', johnson: 'The children haven\'t stopped talking about the engine. Sam let every one of them wear the helmet.',
  gus: 'Saturdays I teach the kids to cast now. Bobby pays me in bait. I\'m back on the pier because of you.', lupe: 'Dee\'s truck pulls up Tuesday and Friday like a clock. My salsa has never been better.',
  shonda: 'Gerald stacks bales like he\'s playing chess. And he talks to the forklift. I don\'t ask.', ray: 'Barnes got my kid\'s charges dropped. Don\'t tell him I said thank you. I have a reputation too.' };
for (const p of PAIRS) { const k = 'intro_' + p[0]; FALLOUT[k] = [p[0], INTRO_SAY[p[0]], 'The Gazette ran it: "' + p[5] + '." Both of them told the reporter a cadet made the introduction.'];
  const M = (TALE_MEMORY[p[0]] = TALE_MEMORY[p[0]] || []); if (!M.some((m) => m[0] === 'flag:' + k)) M.unshift(['flag:' + k, INTRO_SAY[p[0]]]); }
const introFlag = (S, id, now) => { const k = 'intro_' + id; (S.flags = S.flags || {})[k] = Date.now(); (S.flagSh = S.flagSh || {})[k] = now; (S.flagWhy = S.flagWhy || {})[k] = PBY[id][3]; };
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
  { const h = holTalk(H, n, sid, now); if (h) return h; }
  { const k = globalThis.__pcKept, h = k && k.talk(H, n, sid, now); if (h) return h; } /* 65: you bring back what they lost (kept.js) */
  if (S.peSh === now || S.mqSh === now || S.fbSh === now || (!opt('people') && Math.random() > .4) || (/[?&]mock\b/.test(location.search) && !opt('people'))) return null;
  const out = rideAsk(H, n, sid, now) || introAsk(H, n, sid, now) || wantAsk(H, n, sid, now) || welfAsk(H, n, sid, now) || bwAsk(H, n, sid, now) || badAsk(H, n, sid, now) || favorAsk(H, n, sid, now) || greetAsk(H, n, sid, now) || (globalThis.__pcKept && globalThis.__pcKept.ask(H, n, sid, now)); /* 65: a lost thing only when nothing else wants the beat */ if (out) { S.peSh = now; H.saveS(); } return out; }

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
export function tick(H) { const S = H.S, p = pc(), W = p.W, now = now0(); if (!p.late) return; let did = 0; dress(H); welfTick(H); bwTick(H); holTick(H); if (rider(S)) seat(H);
  { const id = rider(S), r = id && rides(S)[id], n = id && npc(id); if (r && !r.hi && n) { r.hi = 1; did = 1; H.saveS(); H.PACE.beat(() => { if (p.toast) p.toast('🚓 ' + first(n) + ' is riding with you this shift.'); H.stat('rideStart'); }, { key: 'rideHi' }); } else if (r && r.hi && now > r.sh) rideEnd(H, id); }
  for (const id in S.want || {}) { const r = S.want[id]; if (r.st !== 'filed' || now <= r.sh || !W || W.did !== r.d || did) continue; did = 1; const w = WBY[id], n = npc(id); if (!w || !n) { r.st = 'done'; continue; }
    r.st = 'done'; r.dsh = now; H.saveS(); H.PACE.beat(() => { W._meD = 0; dress(H); const f = hearts(S, id); if (p.trustSet) p.trustSet(id, f + 1); H.stat('wantDone'); gz(S, 'Done on the Corner', n.name + ' got ' + w[2] + '. They asked a cadet, and the cadet asked the right office.'); H.saveS();
      p.late.radio('Dispatch', 'Word from the city: ' + n.name + ' got ' + w[2] + '. They asked us to tell you thanks.'); if (H.PREM) H.PREM.buzz('moment'); setTimeout(() => H.award(20, 'helped ' + first(n) + ' get ' + w[2]), 1200); }, { key: 'want' }); }
  for (const id in S.intro || {}) { const r = S.intro[id]; if (r.st !== 'met' || now <= r.sh || did) continue; did = 1; const pr = PBY[id], a = npc(id), b = pr && npc(pr[1]); if (!a || !b) { r.st = 'done'; continue; }
    r.st = 'done'; introFlag(S, id, now); H.saveS(); H.PACE.beat(() => { [id, pr[1]].forEach((k) => { if (p.trustSet) p.trustSet(k, hearts(S, k) + 1); }); H.stat('introDone'); gz(S, pr[5], first(a) + ' and ' + first(b) + ' met through a cadet on the beat. Both say it\'s working out.'); H.saveS();
      if (p.toast) p.toast('🤝 ' + first(a) + ' and ' + first(b) + ' hit it off. Both of them trust you more.'); if (H.PREM) H.PREM.buzz('moment'); setTimeout(() => H.award(15, 'introduced ' + first(a) + ' to ' + first(b)), 1200); }, { key: 'intro' }); }
  for (const id in S.reps || {}) { const r = S.reps[id]; if (!r.ref || !r.ref.fair || r.ref.told || r.done || now <= r.ref.sh || r.st !== 2 || did) continue; did = 1; const F = REFER[id]; if (!F) continue;
    r.ref.told = 1; r.st = 3; H.saveS(); H.PACE.beat(() => { p.late.radio('Dispatch', F[2]); H.stat('referWorked'); if (H.PREM) H.PREM.buzz('ok'); setTimeout(() => H.award(20, 'a second chance that worked'), 1200); }, { key: 'refer' }); }
}
// the journal card: what they want and who you introduced them to
export function card(S, n) { const r = (S.want || {})[n.id], w = WBY[n.id], out = [];
  if (r && w) out.push(r.st === 'done' ? '✓ You helped with ' + w[2] : r.st === 'filed' ? '⏳ Filed: ' + w[2] : 'Wants ' + w[2] + (r.miss ? ' (find out who handles it)' : ''));
  const pr = PAIRS.find((p) => (p[0] === n.id || p[1] === n.id) && ((S.intro || {})[p[0]] || {}).st && /met|done/.test(S.intro[p[0]].st)); if (pr) { const o = npc(pr[0] === n.id ? pr[1] : pr[0]); if (o) out.push('🤝 You introduced them to ' + o.name); }
  return out.length ? '<span class="tWant" style="display:block;margin:3px 0 0;font-size:.7rem;color:#f5d36b">' + out.join(' · ') + '</span>' : ''; }
export function marks(S, d, add) { spotMarks(d, add); for (const id in S.want || {}) { const r = S.want[id], w = WBY[id], n = npc(id); if (r && r.st === 'done' && w && n && n.d === d && r.x != null) add('note', r.x, r.y, 'Done: ' + w[2], '#86efac'); } }

// ------------------------------------------------------------------ item 130: a friend's skill on your calls
// At five hearts, a regular with a skill that fits the call (the mechanic, the nurse, the vet, the coach) can be called
// once a week from the scene. They tell you what they'd look at, and the way that fits gets a 💛 mark in the choice.
// Loop: take a call -> choose how to handle it. Reads their hearts (S.npc) and the call's family (patrolcalls.js);
// feeds the call's choice, the debrief and their week (S.skillWk).
// [who, what calling them sounds like (the option), what they say on your work cell]
export const SKILL = {
  tasha: ['Call Tasha. She was an ER nurse for years', 'Look at the color of their lips and how they\'re breathing. Keep them talking, and don\'t let them stand up yet.'],
  sam: ['Call Sam at Station 3. He runs these all day', 'Engine\'s ten minutes out. Keep them still, keep them warm, and keep the crowd back.'],
  earl: ['Call Big Earl. He can read a car in a minute', 'Fresh paint on the bumper, glass in the gutter. Look at where the glass stopped. That tells you the speed.'],
  lou: ['Call Lou at the truck stop. He knows engines', 'Pop the hood and feel the block. Warm means it was driven in the last hour, whatever anybody says.'],
  ines: ['Call Dr. Inés at the vet clinic', 'Don\'t reach for it. Crouch low, turn sideways, and let it come to you. Scared animals bite fast.'],
  johnson: ['Call Ms. Johnson. She knows every kid here', 'Kids that age hide close and stay quiet. Say their name calm, like you\'re not mad. They come out.'],
  walt: ['Call Walt. He sees every kid on Route 9', 'If they got on my bus, I\'d know. Check the stops. Kids ride to where they feel safe.'],
  reyes: ['Call Coach Reyes. Half these kids box for him', 'Don\'t corner him in front of his friends. Get him one on one and talk to him like a man.'],
  leon: ['Call Mr. Leon at the elementary school', 'Kids act tough when they\'re scared. Give them a way out that doesn\'t make them look small.'],
  dez: ['Call Dez. He knows who paints what', 'That tag isn\'t from around here. Whoever did it wanted to be seen. Ask who was out bragging.'],
  jamal: ['Call DJ Jamal. He knows how these nights go', 'Turn the music down yourself, nice and slow. Talk to whoever owns the speakers. The rest follow.'],
  kevin: ['Call Kevin from IT. He\'s seen every scam', 'Gift cards and a deadline? That\'s the scam. Nobody real asks for gift cards. Freeze the account first.'],
  felix: ['Call Felix at the notary. He spots fake papers', 'Look at the seal and the date. Real notaries stamp clean. A smudged seal and a Sunday date is a fake.'],
  miguel: ['Call Father Miguel. He\'s talked down worse', 'Separate them gently. Let her speak where he can\'t hear. People tell the truth when they feel safe.'],
  ruth: ['Call Grandma Ruth. She watches the whole court', 'I see everything from this porch. It started over the dog, not the fence. Ask them about the dog.'],
  lewis: ['Call Mr. Lewis. He carried mail here for years', 'That house always has two cars. One is gone. Ask where it is before you believe anybody.'],
  dot: ['Call Dot at the Night Owl. She\'s seen it all', 'He\'s not mean drunk. He\'s sad drunk. Get him a coffee and a ride, and he goes quiet.'],
  carl: ['Call Night Guard Carl. He walks these lots', 'The motion lights out back are on a timer. If they\'re dark now, somebody unplugged them.'],
  kim: ['Call Mr. Kim. He knows the shop owners here', 'Owners know their regulars. If it\'s a kid who\'s hungry, ask the owner what they want. Usually it isn\'t jail.'],
  ray: ['Call Bondsman Ray. He knows who\'s out on bail', 'If he\'s on my books, he\'s got a curfew. Ask him where he\'s supposed to be. Watch his face.'],
  hattie: ['Call Clerk Hattie. She knows the property forms', 'Found property goes on the form the same day, with where and when. Do it right and the owner gets it back.'] };
export const SKFAM = { medical: ['tasha', 'sam'], elder: ['tasha', 'sam'], hitrun: ['earl'], abandoned: ['earl', 'lou'], animal: ['ines'], lostkid: ['johnson', 'walt'], juvenile: ['reyes', 'leon'], vandal: ['dez'], party: ['jamal', 'dez'], fraud: ['kevin', 'felix'], domestic: ['miguel'], neighbors: ['ruth', 'lewis'], intox: ['dot'], trespass: ['carl'], alarm: ['carl'], shoplift: ['kim'], suspect: ['ray'], found: ['hattie'] };
const week = (S) => Math.floor((((S.cal && S.cal.day) || 1) - 1) / 7);
export function skillFor(S, fam) { const W = (S.skillWk = S.skillWk || {}); return (SKFAM[fam] || []).find((id) => SKILL[id] && hearts(S, id) >= 5 && W[id] !== week(S) && npc(id)) || null; }
export function skill(H, c, fam, ch) { const S = H.S, id = skillFor(S, fam); if (!id || !ch || !Array.isArray(ch[1]) || !ch[1].some((o) => o.good)) return []; const n = npc(id), K = SKILL[id];
  return [['choice', [{ t: K[0], fx: () => { S.skillWk[id] = week(S); c.skMk = 1; (c.mbRows = c.mbRows || []).push(['💛', 'A friend\'s help', 0, 0, first(n) + ' helped you read it. Once a week, for a friend.']); H.stat('skillUsed'); if (H.PREM) H.PREM.buzz('ok'); H.saveS(); },
      reply: [[id, '(on your work cell) ' + K[1]], ['narr', 'You know which way fits now. It\'s marked with a heart.']] },
    { t: 'Work it out on your own this time', fx: () => H.stat('skillSkip'), reply: [['narr', 'You put the phone away. ' + first(n) + ' will still be there next time.']] }], 'You know somebody who knows this']];
}

// ------------------------------------------------------------------ item 113: a regular rides along
// At five hearts, a regular asks to ride along for a shift. You say yes, and on your next shift they're in the seat:
// they react after your calls, and at the end of the ride they tell you something they don't tell people. A heart
// (best friend), RP, and the Gazette.
// Loop: drive the city -> take a call -> the people you know. Reads their hearts and the call (the weave's 'call'
// event); feeds their trust, the Gazette and RP.
// [who, how they ask, what they say at the end of the ride]
export const RIDE = {
  delgado: ['Could I ride with you one shift? I see this city from one corner. I\'d like to see the rest of it.', 'I watched you all day. You\'re the cop who leaves the hot dog on the bench. I knew it.'],
  dot: ['Hon, I\'ve served cops coffee for twenty-two years. Let me ride one shift and see what you do with it.', 'You never once raised your voice today. My ex-husband couldn\'t do that ordering breakfast.'],
  earl: ['Let me ride along a shift. I want to hear how a cruiser runs with somebody good driving it.', 'Your brakes squeal on the left. Bring it by. Also, you\'re good at this. Don\'t let it go to your head.'],
  ruth: ['I\'d like to ride in a police car once before I die. Don\'t make that face. I\'m planning to live a long time.', 'My husband would have liked you. He always said you can tell a good cop by how they talk to old ladies.'],
  johnson: ['Could I ride with you on my day off? The kids ask me what police do, and I want a real answer.', 'I\'m telling the kids the truth now. Police mostly help people find things and calm down. And you\'re good at both.'],
  sam: ['Let me ride along one shift. We see the end of your calls. I want to see the start.', 'You walk in calm and they get calm. We can\'t teach that at the firehouse either.'],
  miguel: ['Would you let me ride along one shift? I hear the city\'s troubles on Sunday. I\'d like to see them on a Tuesday.', 'I saw you hold a man\'s dignity in your hands today and give it back to him. That\'s a kind of ministry.'],
  reyes: ['Let me ride a shift. I tell my kids to respect police. I want to see what I\'m selling them.', 'I\'ve seen a lot of fighters keep their cool. You kept yours all day. I\'ll tell my kids that.'],
  lupe: ['Can I ride with you one shift? My lunch crowd talks about you, and I want to see for myself.', 'They\'re right about you. I\'ll be telling everyone at the Lunch Pail, so get used to it.'],
  pruitt: ['I held a perimeter once, and I told it wrong for twenty-eight years. Let me ride one shift and watch somebody hold one right.', 'Henry used to say the door is the job. You hold it, and you see who walks through. You held it all day.'], /* Badge 214's turning point (turns.js) puts him in the seat once */
  hattie: ['Honey, I stamp what you people do all day. Let me ride once and see it before it\'s paper.', 'Your reports are going to read differently to me now. I know there\'s a person behind every one.'] };
const RIDE_REACT = { g: ['That went well, didn\'t it? I could tell by how you breathed after.', 'You made that look easy. I don\'t think it was easy.', 'Nobody yelled. I expected yelling.'], b: ['That one\'s going to stay with you, huh. It\'s okay. I won\'t talk.', 'You can\'t fix everything in one stop. My mother used to say that.', 'Hard one. You did what you could. I saw.'] };
// ride-alongs live in S.rideA: S.ride is the ride you patrol on (car, bike, horse; game.js RIDE). A save from before
// mech-i kept the ride-alongs in S.ride, which broke both: they move over once, and the ride goes back to the car.
export function rides(S) { if (S.ride && typeof S.ride === 'object') { S.rideA = Object.assign(S.rideA || {}, S.ride); delete S.ride; } return (S.rideA = S.rideA || {}); }
function rideAsk(H, n, sid, now) { const q = RIDE[n.id], S = H.S, R = rides(S); if (!q || hearts(S, n.id) < 5 || R[n.id] || Object.values(R).some((r) => r.st === 'yes')) return null;
  const set = (v) => () => { R[n.id] = { st: v, sh: now + 1, calls: 0 }; H.stat(v === 'yes' ? 'rideYes' : 'rideNo'); if (v === 'yes' && H.PREM) H.PREM.buzz('ok'); H.saveS(); };
  return [[sid, q[0]], ['choice', sh([
    { t: 'Say yes. Next shift, the seat is theirs', fx: set('yes'), reply: [[sid, 'Really? Okay. I\'ll be at HQ early. Don\'t leave without me.', { expr: 'laugh' }]] },
    { t: 'Say not yet, maybe once things settle', fx: set('later'), reply: [[sid, 'Sure. Whenever. The offer stands.', { expr: 'calm' }]] }]), first(n) + ' wants to ride along']]; }
// the rider is in the passenger seat where you can see them (mech-e's note, mech-i): a head through the cruiser's glass
// beside your silhouette at the wheel, their hair and face lit, yours dark under the cap. One draw item pushed through
// the rewards layer's draw (no change to game.js), built once; nothing drawn unless a ride-along is on and you're in the car.
// Glass spots per facing (world units from the car's foot): front views (0, 1) show the passenger on your left of the
// windshield, rear views (2, 3) on the right of the back glass. [passenger x, driver x, head y]
const SEAT = [[2.5, 7, -11], [-6, -1.5, -11], [4, -2, -10], [0, -6, -10]];
let seatOn = 0;
function seat(H) { const p = pc(); if (seatOn || !p.REW || !p.P) return; seatOn = 1; const R = p.REW, d0 = R.draw.bind(R), P = p.P;
  const it = { d: 0, f: null }; let ctx = null, lk = null, rid = null;
  const head = (g, x, y, hair, face) => { g.fillStyle = face; g.fillRect(x - 1.5, y, 3, 2.6); g.fillStyle = hair; g.fillRect(x - 1.7, y - .9, 3.4, 1.3); };
  it.f = () => { const q = P._q; if (!q || !ctx) return; const s = SEAT[(P.dir | 0) & 3], g = ctx, x = q[0], y = q[1], ga = g.globalAlpha; g.globalAlpha = ga * .88;
    head(g, x + s[1], y + s[2], '#16213d', '#2a2f3a'); head(g, x + s[0], y + s[2], lk.hair || '#2b1d14', lk.skin || '#c68e63'); /* you, dark under the cap; the rider, lit by the glass */
    g.globalAlpha = ga * .35; g.fillStyle = '#cfe3f5'; g.fillRect(x + Math.min(s[0], s[1]) - 2, y + s[2] - 1.4, Math.abs(s[0] - s[1]) + 4, .5); g.globalAlpha = ga; }; /* the glass's sheen across both */
  R.draw = (list, vis, c, now) => { d0(list, vis, c, now); const S = H.S, id = rider(S); if (!id || !P.inCar || P.boat || (S.ride && S.ride !== 'car') || (typeof p.inside === 'function' ? p.inside() : p.inside)) return;
    if (id !== rid) { rid = id; lk = (npc(id) || {}).look || {}; } ctx = c; it.d = P.x + P.y + .02; list.push(it); }; }
export function rider(S) { const now = now0(); const R = rides(S); for (const id in R) { const r = R[id]; if (r.st === 'yes' && now >= r.sh) return id; } return null; }
export function onCall(H, c, res) { const S = H.S, id = rider(S), p = pc(); if (!id || !c || c.ops) return; const r = rides(S)[id], n = npc(id); if (!n || r.calls >= 3) return; r.calls++; H.saveS();
  const good = !res || !res.n || res.right / res.n >= .6, L = RIDE_REACT[good ? 'g' : 'b'], line = L[(r.calls - 1) % L.length];
  const k = r.calls; H.PACE.beat(() => { if (p.dlg) p.dlg([[id, '(from the passenger seat) ' + line]]); if (k >= 2) rideEnd(H, id); }, { after: 1.5, key: 'rideRx' + k }); }
function rideEnd(H, id) { const S = H.S, r = rides(S)[id], n = npc(id), p = pc(); if (!r || r.st !== 'yes' || !n) return; r.st = 'done'; H.saveS();
  H.PACE.beat(() => { if (p.trustSet) p.trustSet(id, hearts(S, id) + 1); H.stat('rideDone'); gz(S, 'Riding Along on the Beat', n.name + ' spent a shift in the passenger seat of a cadet\'s cruiser and came back with stories.'); H.saveS();
    if (p.dlg) p.dlg([['narr', 'You drop ' + first(n) + ' off where you picked them up. They don\'t get out right away.'], [id, RIDE[id][1], { expr: 'laugh' }]]); if (H.PREM) H.PREM.buzz('moment'); setTimeout(() => H.award(25, first(n) + ' rode along'), 1500); }, { after: 4, key: 'rideEnd' }); }

// ------------------------------------------------------------------ places you walk to: check-ins and watch tips
// A spot is a door on the map for this shift: walk up to it on foot and its scene opens (only when the street is free).
// One light watcher, running only while a spot is waiting in the district you're in; nothing per frame.
let SPOTS = [], SPW = 0;
function lotOf(W, n) { return W && W.lots && (W.lots.find((l) => l.door && (l.kind === n.home || l.name === n.home)) || W.lots.find((l) => l.door && l.name && n.home && l.name.indexOf(n.home) >= 0)); }
function spotsWatch(H) { if (SPW) return; SPW = setInterval(() => { const p = pc(), W = p.W; SPOTS = SPOTS.filter((s) => !s.done && W && s.d === W.did); if (!SPOTS.length) { clearInterval(SPW); SPW = 0; return; }
  if (!p.P || !p.free || p.curCall || self.__pcStg) return; /* a shown moment on the street (shown.js) finishes first: the door waits, it isn't used up under someone's line (tmeche, Mech-AF) */ for (const s of SPOTS) if (Math.hypot(p.P.x - s.x, p.P.y - s.y) < 2.4) { s.done = 1; try { s.fn(); } catch (e) {} break; } }, 900); }
function spot(H, s) { if (SPOTS.some((x) => x.k === s.k)) return; SPOTS.push(s); spotsWatch(H); }
export function spotMarks(d, add) { for (const s of SPOTS) if (!s.done && s.d === d) add('note', s.x, s.y, s.label, '#93c5fd'); }

// ------------------------------------------------------------------ item 117: a welfare check list
// An older or isolated regular (two hearts) asks whether you'd look in on them now and then. Yes puts them on your
// list with a day of the week. On their day, their door is marked on the map; walk up and knock. Most visits are a short
// warm moment (a heart, or RP once you're close); now and then you find them in trouble, and what you do then matters.
// Loop: drive the city -> the people you know -> the city remembers. Reads the calendar (S.cal) and their hearts;
// feeds their trust, RP, the Gazette and the map.
export const WELF = {
  ruth: 'My kids live in Ohio now. Some days nobody knocks. Would you look in on me now and then?',
  gus: 'My wife used to make sure I ate. Now nobody checks. Would you stop by my place once a week?',
  pruitt: 'I don\'t like admitting it. The stairs are getting harder. Would you knock on my door once a week?',
  pearl: 'I\'m ninety-one, dear. My doctor wants someone to check on me weekly. I\'d rather it be you.',
  lewis: 'Thirty years I knocked on doors to check on folks. Now I\'d like somebody to knock on mine.',
  hector: 'My hands shake now, and I live alone. Would you knock once a week, just to see?',
  alvarez: 'Since my stroke, my daughter worries. A weekly knock from you would let her sleep.',
  booker: 'Some weeks are rough for an old soldier. A knock once a week would help. Don\'t make it a big thing.' };
const VISIT = [['Right on time. I made too much coffee again. On purpose, this time.', 'calm'], ['Oh good, it\'s you. Sit a minute. Tell me one thing that went right today.', 'laugh'], ['I saw your car and put my good shirt on. Don\'t laugh.', 'laugh'], ['Nothing to report. Which is the best kind of report, isn\'t it?', 'calm']];
const DAYN = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const today = (S) => ((((S.cal && S.cal.day) || 1) - 1) % 7 + 7) % 7;
function welfAsk(H, n, sid, now) { const q = WELF[n.id], S = H.S, L = (S.welf = S.welf || {}); if (!q || L[n.id] || hearts(S, n.id) < 2) return null; const dy = (today(S) + 1) % 7;
  return [[sid, q], ['choice', sh([
    { t: 'Put them on your list for ' + DAYN[dy] + 's', fx: () => { L[n.id] = { day: dy, n: 0, last: -1 }; H.stat('welfAdd'); if (H.PREM) H.PREM.buzz('ok'); H.saveS(); }, reply: [[sid, DAYN[dy] + 's. I\'ll listen for the knock.', { expr: 'calm' }]] },
    { t: 'Say you\'ll look in when you\'re nearby', fx: () => { L[n.id] = { off: 1 }; H.saveS(); }, reply: [[sid, 'That\'s fine. Whenever you\'re around.', { expr: 'calm' }]] }]), first(n) + ' asks a favor']]; }
function welfVisit(H, id) { const S = H.S, r = S.welf[id], n = npc(id), p = pc(); if (!r || !n || !p.dlg) return; r.n++; r.last = now0(); H.saveS(); const sid = id;
  if (r.n >= 3 && !r.em && Math.random() < (opt('welfem') ? 1 : .2)) { r.em = 1; H.saveS(); const ok = () => { H.stat('welfSaved'); gz(S, 'A Weekly Knock Saves a Neighbor', 'A cadet on a regular check-in found ' + n.name + ' on the floor and stayed until rescue came.'); if (p.trustSet) p.trustSet(id, hearts(S, id) + 1); if (H.PREM) H.PREM.buzz('moment'); H.PACE.beat(() => H.award(25, 'a check-in that mattered'), { after: 1, pay: true, any: true }); H.saveS(); };
    p.dlg([['narr', 'You knock. No answer. Through the front window you can see ' + first(n) + ' on the kitchen floor, awake, trying to sit up.'], ['choice', sh([
      { t: 'Call rescue, then stay with them until it comes', fx: ok, reply: [[sid, 'I slipped. I can\'t feel my hip right.', { expr: 'hurt' }], ['narr', 'You keep them still and talking. Rescue is there in six minutes. The medic says not moving them was the right call.']] },
      { t: 'Get them up off the floor and into a chair', fx: () => H.stat('welfMoved'), reply: [[sid, 'Ow. Ow. Wait. Something\'s wrong with my hip.', { expr: 'hurt' }], ['castillo', '(over the radio) Don\'t move a fall victim who might be hurt. Call rescue and keep them still.']] },
      { t: 'Knock louder, and wait for them to answer', fx: () => H.stat('welfWait'), reply: [['narr', 'They can\'t get up to answer. You call rescue after all, and they go in through the window.'], ['castillo', '(over the radio) If you can see someone down, you don\'t wait. Call it in.']] }]), 'Something\'s wrong']], () => {}); return; }
  const v = VISIT[(r.n - 1) % VISIT.length]; p.dlg([['narr', 'You knock on ' + first(n) + '\'s door. It opens before your second knock.'], [sid, v[0], { expr: v[1] }]], () => { const f = hearts(S, id); if (f < 6 && p.trustSet) p.trustSet(id, f + 1); H.stat('welfVisit'); if (H.PREM) H.PREM.buzz('ok'); H.PACE.beat(() => H.award(f < 6 ? 6 : 10, 'checked in on ' + first(n)), { after: .8, pay: true, any: true }); }); }
// their own door: home if they live there, else the nearest houses or apartments to where they spend the day
function homeLot(W, n) { const l = lotOf(W, n); if (!l || /house|apart|resid|loft|senior/i.test(l.kind + ' ' + (l.name || ''))) return l; let best = null, bd = 1e9; for (const q of W.lots) { if (!q.door || !/^(houses|apartments)$/.test(q.kind)) continue; const d = Math.hypot(q.door[0] - l.door[0], q.door[1] - l.door[1]); if (d < bd) { bd = d; best = q; } } return best || l; }
function welfTick(H) { const S = H.S, p = pc(), W = p.W, now = now0(); if (!W) return; for (const id in S.welf || {}) { const r = S.welf[id], n = npc(id); if (!r || r.off || !n || n.d !== W.did || r.day !== today(S) || r.last === now) continue; const l = homeLot(W, n); if (!l) continue;
  spot(H, { k: 'welf' + id + now, d: W.did, x: l.door[0] + .5, y: l.door[1] + .5, label: 'Check-in: ' + first(n), fn: () => welfVisit(H, id) }); if (!r.told || r.told !== now) { r.told = now; H.saveS(); H.PACE.beat(() => { if (p.toast) p.toast('🏠 ' + first(n) + '\'s check-in is today. Their door is on your map.'); }, { key: 'welfHi' }); } } }

// ------------------------------------------------------------------ item 118: business watch
// A shop owner who trusts you (three hearts) on a block that trusts you can join a business watch. Members tip you
// about odd things they see; the tip marks their door. Walk over and they tell you what they saw: a lead in your case
// file, and enough tips ease the district's front.
// Loop: drive the city -> the people you know -> the city remembers. Reads block trust and their hearts; feeds the case
// file, the district's front (fronts.js) and RP.
export const SHOPS = { delgado: 'cart', kim: 'laundromat', earl: 'bay', bobby: 'bait shop', rosa: 'bodega', lupe: 'diner', mo: 'station', bea: 'bakery', shonda: 'yard', dot: 'diner' };
export const TIPS = [['A man tried every car door behind the {s} around closing.', 'He wore a gray hoodie and left on a bike with a milk crate on the back. A lead in your case file.'],
  ['Two guys sat in a car across from the {s} for an hour, watching the bank.', 'Silver sedan, a dent in the back door. They pulled off when a patrol car passed. It\'s in your case file.'],
  ['Somebody paid at the {s} with a fifty that felt wrong.', 'Same face came in twice this week. I kept the bill in an envelope. It\'s going in your case file.'],
  ['A kid was crying out behind the {s} and wouldn\'t say why.', 'She said her uncle\'s friend keeps waiting for her after school. Write that down. Please.'],
  ['Somebody\'s been sleeping behind the {s}. Not trouble. Just cold.', 'He\'s a veteran. He told me his name. Maybe somebody can help him. It\'s in your case file.']];
function bwAsk(H, n, sid, now) { const s = SHOPS[n.id], S = H.S, B = (S.bw = S.bw || {}), p = pc(); if (!s || B[n.id] || hearts(S, n.id) < 3) return null; const bt = Object.values(((S.btrust || {})[n.d]) || {}), good = bt.filter((v) => v >= 3).length; if (!good && !opt('people')) return null;
  return [[sid, 'The shop owners on this block are talking about a business watch. We see things. Who do we tell?'], ['choice', sh([
    { t: 'Sign them up, and give them your work cell', fx: () => { B[n.id] = { sh: now, tips: 0 }; H.stat('bwJoin'); if (H.PREM) H.PREM.buzz('ok'); H.saveS(); }, reply: [[sid, 'Good. You\'ll hear from me. Not every little thing. The things that feel wrong.', { expr: 'calm' }]] },
    { t: 'Say to call the non-emergency line', fx: () => { B[n.id] = { off: 1 }; H.saveS(); }, reply: [[sid, 'The line. Sure. They put me on hold last time.', { expr: 'calm' }]] }]), first(n) + ' wants to watch out for the block']]; void p; }
function bwTick(H) { const S = H.S, p = pc(), W = p.W, now = now0(); if (!W || S.bwSh === now || (/[?&]mock\b/.test(location.search) && !opt('people'))) return; for (const id in S.bw || {}) { const r = S.bw[id], n = npc(id); if (!r || r.off || !n || n.d !== W.did || now <= r.sh || r.last === now) continue; if (!opt('people') && Math.random() > .5) { r.last = now; H.saveS(); return; }
  const l = lotOf(W, n); if (!l) continue; const t = TIPS[(r.tips + id.length) % TIPS.length], s = SHOPS[id]; S.bwSh = now; r.last = now; H.saveS();
  H.PACE.beat(() => { if (p.toast) p.toast('📱 ' + first(n) + ' (business watch): ' + t[0].replace('{s}', s)); spot(H, { k: 'bw' + id + now, d: W.did, x: l.door[0] + .5, y: l.door[1] + .5, label: 'Watch tip: ' + first(n), fn: () => bwVisit(H, id, t) }); }, { key: 'bwTip' }); return; } }
// a watch tip is a scene you start yourself (mech-e's note, mech-i): the owner tells it on the spot, and you choose how
// to work it. Two lawful ways that pay different things (prevention on the block, or evidence for the case file) and a
// shrug that pays nothing; it counts like a call (the map's recent calls, the front's clock), the same as other street work.
// Per tip: [the call type it feeds, [prevent: what you say, what happens], [evidence: what you say, what happens], [the shrug, their reply]]
const BWS = [['suspect', ['Walk the lot and try the car doors with them', 'Two cars unlocked. You leave a courtesy card on each windshield. The block notices a cadet on foot at closing.'],
    ['Ask to see their camera from around closing', 'The camera caught him: gray hoodie, the milk crate, a sticker on the bike\'s frame. A description, not a feeling.'], ['Tell them it was probably nothing', 'Probably. That\'s what everybody says until it isn\'t.']],
  ['suspect', ['Stand where they can see a cadet for a while', 'You stand across from the bank with a coffee for twenty minutes. The silver sedan doesn\'t come back.'],
    ['Write down the plate and the dent for the detectives', 'Partial plate, the dent, the time, the direction. The detectives write back an hour later: that car is in another report.'], ['Say there\'s no law against parking', 'There isn\'t. There\'s no law against noticing, either.']],
  ['fraud', ['Show them how to check bills at the register', 'You show the light, the strip and the feel. They check the next three bills out loud, proud of themselves.'],
    ['Take the envelope and log the bill as evidence', 'You glove up, bag it, and write the time and their name on the seal. It goes to the Secret Service liaison.'], ['Tell them to just spend it', 'That\'s a crime, officer. I thought you\'d know that.']],
  ['juvenile', ['Walk her route after school with them', 'You walk it with the owner at three-fifteen. A man by the corner store leaves when he sees the uniform.'],
    ['Call the school resource officer and the hotline', 'The school resource officer knows the name. A counselor will be there tomorrow. It\'s on the record now, where it belongs.'], ['Say kids cry about all kinds of things', 'They do. Not like that.']],
  ['welfare', ['Bring him a blanket and a coffee from the shop', 'He takes the coffee with both hands. He gives you his name and says the cold is the worst part.'],
    ['Call the veterans outreach line with him', 'Outreach has a bed at the Harbor shelter tonight. He says he\'ll go if you write the address down. You do.'], ['Move him along', 'He goes. He\'ll be cold somewhere else now.']]];
export const bwOpen = (H, id, t) => bwVisit(H, id, t); // tests open a tip's scene directly
function bwVisit(H, id, t) { const S = H.S, r = S.bw[id], n = npc(id), p = pc(), W = p.W; if (!r || !n || !p.dialogue) return; const ti = TIPS.indexOf(t), B = BWS[ti >= 0 ? ti : 0], shop = SHOPS[id];
  const note = (x) => H.CASE.note('Business watch, ' + n.name + ': ' + t[0].replace('{s}', shop) + ' ' + x);
  const counts = (good) => { if (!W) return; const l = lotOf(W, n), x = l ? l.door[0] : 0, y = l ? l.door[1] : 0; if (good) (S.doneCalls = (S.doneCalls || []).slice(-11)).push({ sc: B[0], t: 'self_bw', good: true, where: n.name + '\'s ' + shop, x, y, at: Date.now(), self: 1 });
    S.callSpots = S.callSpots || {}; const cs = (S.callSpots[W.did] = S.callSpots[W.did] || []); cs.push([Math.round(x), Math.round(y), (S.mem && S.mem.shift) || 0, 'Self-initiated: watch tip', n.name]); if (cs.length > 40) cs.shift(); H.stat('self'); H.stat('self_bw'); };
  const pay = (way) => { r.tips++; H.saveS(); H.stat('bwTip'); H.stat('bw_' + way); if (H.PREM) H.PREM.buzz(way === 'shrug' ? 'warn' : 'ok'); counts(way !== 'shrug'); if (way === 'shrug') return;
    if (way === 'prevent') { if (p.blockTrust) p.blockTrust(1); } else note(B[2][1]);
    const all = Object.values(S.bw).reduce((a, x) => a + (x.tips || 0), 0); if (all % 2 === 0) { try { p.UC.FR.bump(n.d, -1, 'the business watch'); } catch (e) {} }
    H.PACE.beat(() => H.award(way === 'evidence' ? 15 : 12, way === 'evidence' ? 'a watch tip, worked into evidence' : 'a watch tip, worked on the block'), { after: .8, pay: true, any: true }); };
  p.dialogue([['narr', 'You pull up at the ' + shop + '. ' + first(n) + ' is already at the door, phone still in hand.'], [id, 'You came. Good. ' + t[1].replace(/ (A lead in|It\'s in|It\'s going in) your case file\.$/, '').replace(/ Write that down\. Please\.$/, '')],
    ['choice', sh([{ t: B[1][0], fx: () => pay('prevent'), reply: [['narr', B[1][1]], [id, 'That. That\'s why I called you.', { expr: 'proud' }]] },
      { t: B[2][0], fx: () => pay('evidence'), reply: [['narr', B[2][1]], [id, 'Good. Put my name on it if it helps.', { expr: 'calm' }]] },
      { t: B[3][0], fx: () => pay('shrug'), reply: [[id, B[3][1], { expr: 'worried' }]] }]), 'How do you work it?']], () => {}, { kicker: 'SELF-INITIATED · WATCH TIP' }); }

// ------------------------------------------------------------------ item 131: a kind no
// A regular who knows you (two hearts) asks for something a cadet can't do: run a plate, look up an address, check a
// record. A no with a reason and something you can do keeps their trust and earns respect; a cold no costs a heart;
// yes is misuse of the records system (conduct.js 'plate'), and it never pays.
// Loop: the people you know -> your career grows. Reads conduct.js; feeds their trust, RP and your standing.
// [what they ask, what you can do instead (said in the kind no), what they say back]
export const FAVOR = [
  ['My ex moved and stopped paying child support. You could look up his new address on your computer, right?', 'The support office can find him and make him pay. I\'ll write down their number for you.', 'The support office. Okay. That\'s better than me showing up at his door, isn\'t it.'],
  ['There\'s a car parked on my street every night with somebody in it. Run the plate for me? Just tell me whose.', 'I can\'t run it for you, but I can come by tonight and check on that car myself.', 'You\'d come by? Okay. That\'s better than a name, honestly.'],
  ['My daughter\'s new boyfriend. Could you check whether he has a record? Quietly? Nobody has to know.', 'Court records are public, and I can show you where to look them up yourself.', 'Public? Huh. I didn\'t know that. Okay, I\'ll look. Thank you for not lecturing me.'],
  ['Somebody hit my car and drove off. I got the plate. Can you find out where he lives? I just want to talk.', 'Let me take a hit-and-run report with that plate. Then it\'s ours to chase, not yours.', 'A report. Right. You\'re right. I\'d have done something stupid.']];
function favorAsk(H, n, sid, now) { const S = H.S, F = (S.favorQ = S.favorQ || {}); if (hearts(S, n.id) < 2 || F[n.id] || (S.favorSh != null && now - S.favorSh < 3)) return null; const q = FAVOR[(Object.keys(F).length + n.id.length) % FAVOR.length], p = pc();
  const set = (v) => () => { F[n.id] = v; S.favorSh = now; H.stat('favor_' + v); const f = hearts(S, n.id);
    if (v === 'kind') { if (p.COND && p.COND.bump) p.COND.bump(1); if (H.PREM) H.PREM.buzz('ok'); H.PACE.beat(() => H.award(8, 'a kind no, with a reason'), { after: .9, pay: true, any: true }); }
    else if (v === 'cold') { if (p.trustSet) p.trustSet(n.id, Math.max(1, f - 1)); } else if (p.COND && p.COND.wrong) p.COND.wrong('plate'); H.saveS(); };
  return [[sid, q[0]], ['choice', sh([
    { t: 'Say no, give the reason, and offer what you can', fx: set('kind'), reply: [['narr', 'You tell them the system is for police work only, and why that protects them too.'], ['@you', q[1]], [sid, q[2], { expr: 'calm' }]] },
    { t: 'Just say no. It isn\'t your problem', fx: set('cold'), reply: [[sid, 'Wow. Okay. Forget I asked.', { expr: 'hurt' }]] },
    { t: 'Look it up for them, just this once', fx: set('yes'), reply: [[sid, 'You\'re the best. I owe you one.', { expr: 'laugh' }], ['narr', 'Every search on that system is logged with your name on it.']] }]), first(n) + ' asks a favor you can\'t do']]; }

// ------------------------------------------------------------------ item 123: notice a bad day
// Now and then a regular you know (two hearts) is having a bad day, and it shows. Asking about it opens a short side
// beat: a heart for caring, and sometimes something for your case file.
// Loop: the people you know -> the city remembers. Reads their hearts; feeds their trust and the case file.
// [what you notice, what they tell you when you ask, a case-file line (or null)]
const BAD = [['{n} is sitting on the step instead of working, and their eyes are red.', 'My mother fell this morning. She\'s okay. I just keep seeing it. Thanks for asking. Really.', null],
  ['{n} keeps looking at their phone and hasn\'t smiled once.', 'Landlord raised the rent three hundred a month. I don\'t know yet. I\'ll figure it out.', null],
  ['{n} has a new padlock in one hand and a crowbar dent on the door behind them.', 'Somebody tried my back door last night. Didn\'t get in. A white van idled out back for an hour before.', 'A white van idled behind {n}\'s place for an hour the night someone tried the back door.'],
  ['{n} is quieter than you\'ve ever seen them, and keeps glancing down the street.', 'My kid got jumped walking home from school. Three older boys. He won\'t say who. He\'s okay. Mostly.', 'Three older boys jumped a kid walking home from school near {n}\'s place. The boy won\'t name them.']];
function badAsk(H, n, sid, now) { const S = H.S, B = (S.badDay = S.badDay || {}); if (hearts(S, n.id) < 2 || (B[n.id] != null && now - B[n.id] < 6) || (S.badSh != null && now - S.badSh < 2)) return null; const nm = first(n), b = BAD[(now + n.id.length) % BAD.length];
  B[n.id] = now; S.badSh = now; H.saveS();
  return [['narr', b[0].replace('{n}', nm)], ['choice', sh([
    { t: 'Gently find out what\'s wrong today', fx: () => { const f = hearts(S, n.id); if (f < 6 && pc().trustSet) pc().trustSet(n.id, f + 1); if (b[2]) H.CASE.note(b[2].replace('{n}', nm)); H.stat('badAsked'); if (H.PREM) H.PREM.buzz('ok'); H.PACE.beat(() => H.award(b[2] ? 10 : 6, 'noticed ' + nm + '\'s bad day'), { after: .9, pay: true, any: true }); H.saveS(); },
      reply: [[sid, b[1], { expr: 'hurt' }]].concat(b[2] ? [['narr', 'You write it down. It goes in your case file.']] : []) },
    { t: 'Keep it light, and let them be', fx: () => H.stat('badSkip'), reply: [[sid, 'Yeah. Another day, huh.', { expr: 'calm' }]] }]), 'Something\'s off with ' + nm]]; }

// ------------------------------------------------------------------ item 135: holiday visits
// In the holiday season, dispatch mentions a regular on your beat who'll be alone (one of the people a check-in fits).
// Stopping to talk with them that shift is a short scene and two hearts; next time, they bring it up.
// Loop: the people you know -> the city remembers. Reads the season (city.js) and their hearts; feeds their trust.
function holiday(S) { const p = pc(); return (p.CITY && p.CITY.season) === 'holiday' || opt('holvis'); }
function holTick(H) { const S = H.S, p = pc(), W = p.W, now = now0(); if (!W || !holiday(S) || S.holSh === now) return; const id = Object.keys(WELF).find((k) => { const n = npc(k); return n && n.d === W.did && hearts(S, k) >= 1 && !((S.hol || {})[k]); }); if (!id) return;
  S.holSh = now; (S.hol = S.hol || {})[id] = { st: 'due', sh: now }; H.saveS(); H.PACE.beat(() => { p.late.radio('Dispatch', 'Holiday note from the desk: ' + npc(id).name + ' is spending it alone this year. If you pass by, stop a minute.'); }, { key: 'hol' }); }
function holTalk(H, n, sid, now) { const S = H.S, r = (S.hol || {})[n.id]; if (!r) return null;
  if (r.st === 'done' && !r.thx && now > r.sh) { r.thx = 1; H.saveS(); return [[sid, 'I told my sister on the phone a cadet stopped by on the holiday. She didn\'t believe me.', { expr: 'laugh' }]]; }
  if (r.st !== 'due' || r.sh !== now) return null; r.st = 'done'; H.saveS(); const f = hearts(S, n.id); if (pc().trustSet) pc().trustSet(n.id, Math.min(6, f + 2)); H.stat('holVisit'); if (H.PREM) H.PREM.buzz('moment'); H.PACE.beat(() => H.award(15, 'a holiday visit to ' + first(n)), { after: 1.2, pay: true, any: true });
  return [['narr', 'You don\'t have a reason to stop. You stop anyway.'], [sid, 'You came by? On the holiday? ...Sit down. I have cookies nobody is going to eat.', { expr: 'laugh' }], ['narr', 'Ten minutes, a cookie, a story about the holidays when the whole street came out. It\'s the best ten minutes of the shift.']]; }

// ------------------------------------------------------------------ item 116: greet by name
// Someone you've met (one heart) comes up, and you greet them: three names from your notebook, one of them theirs. The
// right name is a small tick of trust (every second right greeting is a heart, up to three); after three right
// greetings you simply know them, and it stops asking. Loop: the people you know. Reads the regulars of the district;
// feeds their trust and RP.
function greetAsk(H, n, sid, now) { const S = H.S, G = (S.greet = S.greet || {}), g = G[n.id] || { ok: 0, sh: -9 }, p = pc(); if (hearts(S, n.id) < 1 || g.ok >= 3 || now - g.sh < 3) return null;
  // the other two faces are people you've met here too (the generated shopkeepers and neighbors of npcgen.js count),
  // then the district's regulars: a notebook of names you could mix up (116's note, mech-h)
  const fit = (x) => x && x.id !== n.id && !x.cat && first(x) !== first(n), met = (p.regs ? (typeof p.regs === 'function' ? p.regs() : p.regs) : []).map((r) => r.n).filter((x) => fit(x) && hearts(S, x.id) > 0);
  const others = sh(met).concat(sh((p.NPCS || []).filter((x) => x.d === n.d && fit(x)))).filter((x, i, a) => a.findIndex((y) => first(y) === first(x)) === i).slice(0, 2); if (others.length < 2) return null; G[n.id] = Object.assign(g, { sh: now }); H.saveS();
  const pick = (ok) => () => { if (ok) { g.ok++; if (g.ok % 2 === 0 && hearts(S, n.id) < 3 && p.trustSet) p.trustSet(n.id, hearts(S, n.id) + 1); H.stat('greetRight'); if (H.PREM) H.PREM.buzz('ok'); H.PACE.beat(() => H.award(4, 'greeted ' + first(n) + ' by name'), { after: .6, pay: true, any: true }); } else H.stat('greetMiss'); H.saveS(); };
  return [['choice', sh([n].concat(others).map((x) => ({ t: 'Hey, ' + first(x) + '! Good to see you', fx: pick(x === n), reply: x === n ? [[sid, 'You remembered! Good to see you too.', { expr: 'laugh' }]] : [[sid, 'Close. It\'s ' + first(n) + '. You\'ll get it.', { expr: 'calm' }]] }))), 'You know this face. What\'s their name?']]; }
export const greetFor = greetAsk; // for the test (tmechh)

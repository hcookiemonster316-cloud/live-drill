// Turning points (STORYARCS.md): every arc ends on a climax that changes the game for good, not always for the
// better. This is the one record of those changes, S.ever, and the only module that writes it. Everything else reads
// it: the street (a pixel sign at the place, through the side-case marks in rewards.js), the full map (a gold "changed
// for good" mark), the people who were there (a flag fallout.js turns into what they say and a briefing line), the
// Gazette's front page (lives.js), the radio, the fronts' pace (factions.js) and the case file's board.
// A climax plays one at a time: it waits in S.ever.q for a quiet street, goes through the pacing beat (PACE.beat), opens
// on the place (storycine.js), lands its cue (scoredata.js STINGS.climax, or climaxLost for a loss), and shows what
// changed. The next one waits for the next shift.
// Loop: take the case -> the city remembers -> your career grows. Reads the main story, the fronts and the facts you
// know (learn.js: a front only breaks for a cadet who knows half its district's lessons); feeds the map, the street,
// the radio, the Gazette, the briefing, the fronts and the case file.
// Installed by unitcalls.js (after boot) on the same host and tick. Cheap: one check a second that does nothing most of
// the time; each sign is painted once and kept.
import { MARKS } from './act2.js';
import { DISTRICTS } from './data.js';
import { factProgress, rankFull } from './learn.js';
import { MAIN_TITLE, CHAPTERS } from './story.js';
import { FACTIONS, BY_FRONT, installFactions } from './factions.js';
import { installHooks, HOOKS, frontHook } from './cliff.js';
import { TALE } from './tale.js';
import { FALLOUT } from './fallout.js';
// the people who remember the quest types' turning points (fallout.js reads them: the person, then the briefing)
Object.assign(FALLOUT, { arcCasWatch: [null, null, 'Castillo\'s first memo as watch commander: every FTO debrief starts with a question, not an answer. She signed it "D.C., week nine."'],
  arcCasPartner: [null, null, 'Castillo turned down the watch commander\'s chair. The captain asked twice. She said somebody has to ride with the new FTO.'], arcCasFishing: ['hal', 'Your sergeant ties a better knot than Walsh. Don\'t tell him I said it. Actually, tell him.', 'Castillo\'s retirement party was at the marina. Walsh cried twice and denied it both times.'],
  arcTheoGood: [null, null, 'Officer Brandt cleared his first solo shift. He paid for his coffee and made sure the whole counter saw.'], arcTheoQuit: [null, null, 'Brandt\'s locker was cleared out. Somebody left his name tape on the door anyway.'],
  arcDannyJob: ['earl', 'Danny\'s the only one who cleans the bay without being asked. Don\'t tell him I said so.', 'Danny Ortega started at Big Earl\'s: Saturdays and two nights a week. Earl bought him his own creeper.'],
  arcDannySonny: [null, null, 'Birch Lane has speed humps and a memorial now. The tow yard down the street keeps its lights on all night.'], arcDannyPO: ['rosa', 'I\'m not talking to you. ...The coffee\'s on the counter. Don\'t thank me.', null],
  arcRuleTV: [null, null, 'New on the roll-call board: photograph property before it goes back to its owner. Castillo wrote your case number under it.'],
  arcRuleSign: [null, null, 'The evidence log has a second signature line now. Castillo read the memo out at roll call without looking at anyone.'],
  arcRayBetray: ['ray', 'I said what I knew. You never asked me twice. ...I know. I know what I did.', null], arcRayHeld: ['ray', 'Late twice that month. It was in my own book the whole time. Thanks for making me look.', null],
  arcHattieRetired: ['hattie', 'I stamped my last card the week of that verdict. Then I went home and slept twelve hours.', null], arcVicPlea: ['hattie', 'One more year, I told them. Somebody has to watch that evidence log.', null], arcVicFree: [null, null, 'Victor Lassiter is not wanted and not to be harassed. Log every contact, by the book. Castillo said it twice.'], arcAlmaTestified: ['hattie', 'Mrs. Reyes stops at my window every Friday now. She says she likes to see the stamp go down.', 'Alma Reyes left her porch light on all night. Two neighbors on Magnolia Terrace did the same.'],
  arcAlmaLeft: [null, null, 'Alma Reyes\'s flower boxes went to the neighbor across the green. Somebody waters them every morning.'] });

// ---------- the fronts' turning points: break it (win), lose the ground (loss), take it back (a hard win) ----------
// at: the place the climax changes; sign: [big, small] on the pixel plate (14 letters each at most)
export const FRONT_ARC = [
  { at: 'Downtown Urgent Care', ox: 2.6, brk: ['PHARMACY', 'OPEN LATE'], lost: ['PHARMACY', 'CLOSED'], back: ['PHARMACY', 'REOPENED'],
    say: { brk: 'The lined bags stopped coming. The pharmacy counter at Downtown Urgent Care put its late hours back on the door.', lost: 'The pharmacy counter at Downtown Urgent Care is closed for good. Prescriptions go to Eastside now, two buses.', back: 'A new pharmacist took the counter at Downtown Urgent Care. The late hours are back on the door.' },
    gz: { brk: ['Strip Crew Gone From Downtown', 'Stores share photos; the urgent care pharmacy keeps its late hours'], lost: ['Downtown Pharmacy Counter Closes for Good', 'The urgent care cites losses to an organized crew'], back: ['Downtown Pharmacy Counter Reopens', 'A new pharmacist, and the strip crew hasn\'t been back'] } },
  { at: 'Eastside Plaza', brk: ['BACK ROW', 'LIT ALL NIGHT'], lost: ['LOT FENCED', 'NO PARKING'], back: ['BACK ROW', 'GATE OPEN'],
    say: { brk: 'Floodlights on poles over the plaza\'s back row. The cars stay where people left them.', lost: 'A chain-link fence around the plaza\'s back row. Nobody parks there now, and the shops lost the evening crowd.', back: 'The plaza took its fence down. The back row is lit, and the gate stays open until midnight.' },
    gz: { brk: ['Car Ring Broken on Eastside', 'The plaza lot goes a month without a theft'], lost: ['Eastside Plaza Fences Its Lot', 'Eight cars in one night was the last straw'], back: ['Eastside Plaza Opens Its Back Row Again', 'Lit, gated, and full on a Friday'] } },
  { at: 'Hook, Line & Sinker', brk: ['CO-OP', 'NOT FOR SALE'], lost: ['SOLD', 'CONDOS SOON'], back: ['CO-OP', 'BOUGHT BACK'],
    say: { brk: 'A hand-painted sign on the bait shop: the co-op isn\'t selling. Kittredge Bay Partners pulled its trucks.', lost: 'The bait shop is sold. Slip rent doubled, and two of the old boats are already gone upriver.', back: 'The co-op bought the bait shop back with a loan from the credit union. Hal painted the sign himself.' },
    gz: { brk: ['Fishing Co-op Says No to Developer', 'A lawyer, a vote, and a sign on the bait shop'], lost: ['Riverside Co-op Sells to Developer', 'Forty years of boats, gone by spring'], back: ['Co-op Buys Back the Bait Shop', 'The waterfront stays a working waterfront'] } },
  { at: 'Eastline Rail Yard', brk: ['CROSSING', 'LOCKED BOXES'], lost: ['CROSSING', 'FLAGMAN ONLY'], back: ['CROSSING', 'REWIRED'],
    say: { brk: 'New steel boxes on every signal at the Eastline crossing, padlocked. The copper stays in the ground.', lost: 'The Eastline crossing runs on a flagman now. Trucks back up to the overpass at shift change.', back: 'The railroad rewired the Eastline crossing. The flagman got a handshake and a new post.' },
    gz: { brk: ['Copper Thefts End at Eastline Crossing', 'Locked boxes, and a watchman who calls it in'], lost: ['Eastline Crossing Goes to a Flagman', 'Copper thieves left the signals dead'], back: ['Eastline Crossing Rewired', 'Gates and lights back after months on a flag'] } },
  { at: 'Gavel Green', brk: ['WITNESS ROOM', 'OPEN'], lost: ['MORENO', 'DISMISSED'], back: ['MORENO', 'RETRIED'],
    say: { brk: 'The county opened a witness room off Gavel Green, with a deputy at the door. Nobody backed out this week.', lost: 'The Moreno case is over. Two witnesses won\'t come back, and people on Gavel Green have stopped talking.', back: 'The Moreno case is back on the docket. The witnesses walked in together, past the man in the gray coat.' },
    gz: { brk: ['Witnesses Get a Room of Their Own', 'Justice Row trial goes ahead with every witness'], lost: ['Moreno Case Dismissed', 'Witnesses backed out under pressure'], back: ['Moreno Case Retried', 'The witnesses who backed out came back'] } }];
// cross-links (STORYARCS.md section 8): an old choice from another story comes back in a front's turning point. Not every
// front has one, and only when you made that choice; the card marks it with a link and says how long ago it was.
// [test over the save, the row on the card (who you made it with, what came of it), the Gazette's line]
const flag = (k) => (S) => !!(S.flags || {})[k];
export const LINKS = {
  0: { brk: [flag('paidDelgado'), 'paidDelgado', 'Delgado told the whole plaza you paid two dollars for a hot dog. The clerks on the downtown strip brought their photos to you first.', 'Clerks say they went to the cadet the plaza calls honest.'] },
  1: { brk: [(S) => ((S.ever || {}).who || {}).danny === 'home', 'dannyHome', 'Danny Ortega told Earl which garage the cars went to. Earl told you.', 'A young mechanic who once drove for the ring pointed police to the garage.'] },
  2: { brk: [flag('n2marina'), 'n2marina', 'Captain Hal brought the co-op\'s vote to you first. He remembers you asking about slip nine.', 'A captain on the co-op dock says he knew which officer to call.'],
    lost: [flag('n2marina'), 'n2marina', 'Hal kept one slip for the co-op\'s oldest boat. He says it\'s because you asked about slip nine.', 'One slip stays with the co-op\'s oldest boat.'] },
  3: { brk: [flag('carlLog'), 'carlLog', 'Carl logged the box truck at Lock-It the way he logged the gray sedan, and tore the page out for you.', 'A storage guard\'s gate log named the truck.'] },
  4: { brk: [flag('cardLogged'), 'cardLogged', 'Hattie stamped every witness statement with the time, the way she stamped Lassiter\'s card.', 'The clerk\'s time stamps held up in court.'] } };
const COURT_IDS = { 'hunt:linings': 'caught', 'hunt:spool': 'caught', 'inf:backrow': 'win', 'inf:graycoats': 'win', 'q2:op': 'broken' };
const ICON = { hook: '🧩', next: '❓', link: '🔗', place: '📍', fac: '👥', who: '👤', you: '🎖️', item: '🗂️', mood: '🌤️', rule: '📋' };

export function installArcs(H) {
  const S = H.S, PC = () => globalThis.__pc || {}, FAC = installFactions(H), sh = () => (H.shiftNo ? H.shiftNo() : 0);
  const E = () => { const e = S.ever = S.ever || {}; e.v = 1; e.log = e.log || []; e.place = e.place || {}; e.fac = e.fac || {}; e.who = e.who || {}; e.you = e.you || []; e.q = e.q || []; e.fr = e.fr || {}; return e; };
  const landed = (id) => E().log.some((x) => x.id === id), HK = installHooks(H, E, sh); /* hooks and cliffhangers (cliff.js): every turning point answers the ones it closes and leaves its own */
  const fr = (d) => (E().fr[d] = E().fr[d] || { ab: 0, doom: 0, st: 'open' });
  import('./facfolk.js').then((M) => M.installFacFolk(H, FAC)).catch(() => {}); /* a faction's people on its turf, standing the way its state says (facfolk.js) */
  const knows = (d, p) => { const f = factProgress(S, DISTRICTS[d].lessons); return f.total ? f.done / f.total >= p : true; };

  // ---------- the street: each change is a sign at its place, in the same list as the side cases' signs ----------
  function syncMarks() { for (let i = MARKS.length - 1; i >= 0; i--) if (MARKS[i].ever) MARKS.splice(i, 1);
    const P = E().place; for (const k in P) { const p = P[k], d = +k.split(':')[0], at = k.slice(k.indexOf(':') + 1); MARKS.push({ q: 'ever:' + k + ':' + p.sign, ever: 1, px: 1, d, at, text: p.sign, sub: p.sub, col: p.col || '#f5b800', ox: p.ox || 0 }); } }
  // ---------- writing one climax: every part of S.ever it touches, in one place ----------
  function write(c) { const e = E();
    (c.place || []).forEach((p) => { e.place[p.d + ':' + p.at] = { sign: p.sign, sub: p.sub, col: p.col, ox: p.ox, why: c.title }; });
    (c.fac || []).forEach(([id, s, st]) => (st == null ? FAC.set(id, FAC.of(id).s + s, FAC.of(id).st) : FAC.set(id, s, st))); /* no state: a nudge to its standing */
    Object.assign(e.who, c.who || {}); (c.you || []).forEach((t) => { if (e.you.indexOf(t) < 0) e.you.push(t); });
    const fl = S.flags = S.flags || {}, fs = S.flagSh = S.flagSh || {}, fw = S.flagWhy = S.flagWhy || {}; (c.flags || []).forEach((k) => { fl[k] = Date.now(); fs[k] = sh(); fw[k] = c.title; }); /* fallout.js: the person brings it up, the briefing tells it */
    if (c.gz) e.gz = { h: c.gz[0], dek: c.gz[1], body: c.gz[2] || null, left: 3 };
    e.log.push({ id: c.id, br: c.br || null, sh: sh(), t: Date.now(), h: c.title, kind: c.kind, rows: c.rows }); /* the branch it took: everything that shows it reads this */
    [c.id].concat(c.ev || []).forEach((ev) => HK.event(ev, c.brx || c.br).forEach((a) => c.rows.push(['hook', a]))); { const q = c.hook && HK.open(c.hook, c.hookO); if (q) c.rows.push(['next', q]); } /* what it answers, then what it leaves open */
    if (COURT_IDS[c.id] && COURT_IDS[c.id] === c.br) { (e.ctQ = e.ctQ || []).push({ id: c.id, due: sh() + 2 }); } /* an arrest a story made goes to court (courtdate.js) */
    if (c.after) c.after(); syncMarks(); if (H.saveS) H.saveS(); }

  // ---------- the climaxes ----------
  function sedan() { const home = !!(S.flags || {}).dannyHome, plaza = E().place['1:Eastside Plaza'], was = FAC.of('backrow').st, keep = was === 'broken' || was === 'risen'; const br = home ? 'A' : (S.flags || {}).reportedThreat ? 'B' : 'C'; /* STORYARCS.md section 9: the rail yard and Rosa's warning compound */
    const rows = [['place', plaza ? 'Eastside Plaza keeps its fence. The light over the back row is new.' : 'Eastside Plaza\'s back row, where the sedan was stolen, is lit all night now.'],
      ['fac', keep ? (was === 'broken' ? 'The Back Row was already broken. Lassiter was the last buyer it had.' : 'The Back Row lost its buyer, but it\'s strong enough to find another.') : home ? 'The Back Row split. Danny\'s friends stopped taking cars, and the Eastside car ring moves at half pace.' : 'The Back Row went quiet. Nobody is buying cars yet, and the drivers are waiting for somebody who will.'],
      ['who', home ? 'Danny Ortega works Rosa\'s register after his classes, and Saturdays at Earl\'s, learning brakes.' : br === 'B' ? 'Danny Ortega took a plea: eleven months in county. Rosa put his picture in her window.' : 'Danny Ortega took a plea: eleven months in county.'],
      br === 'C' ? ['mood', 'Rosa\'s Bodega closes at six now. She told Castillo nobody listened the first time.'] : null,
      ['item', 'The gray sedan was seized. The academy motor pool keeps it as the car new cadets learn to search.'],
      ['you', 'You closed the case that started on your first watch.']].filter(Boolean);
    if ((S.flags || {}).ruthListened) rows.splice(3, 0, ['link', 'Grandma Ruth\'s notebook had the 7 on that plate. She started a second notebook, just for the plaza lot.']); /* a side case comes back in the main story's turning point */
    return { id: 'sedan3', arc: 'The Gray Sedan · Arc III', title: 'By the Book', kind: home ? 'win' : 'cost', at: 'Eastside Plaza', d: 1, col: '#f5b800',
      line: home ? 'Eastside, the morning after. Danny Ortega is behind Rosa\'s register, counting the change twice, and the plaza\'s back row is full of cars nobody stole.' : br === 'B' ? 'Eastside, the morning after. The plaza\'s back row is lit, and Rosa\'s window has a new photo in it.' : 'Eastside, the evening after. The plaza\'s back row is lit. Rosa\'s Bodega is dark by six.',
      sign: plaza ? null : ['BACK ROW', 'LIT ALL NIGHT'],
      place: [plaza ? null : { d: 1, at: 'Eastside Plaza', sign: 'BACK ROW', sub: 'LIT ALL NIGHT', col: '#fde68a' }, home ? { d: 1, at: 'Rosa\'s Bodega', sign: 'ROSA & DANNY', sub: 'OPEN LATE', col: '#4ade80' } : br === 'B' ? { d: 1, at: 'Rosa\'s Bodega', sign: 'DANNY', sub: 'COME HOME', col: '#fca5a5' } : { d: 1, at: 'Rosa\'s Bodega', sign: 'ROSA\'S', sub: 'CLOSES AT 6', col: '#94a3b8' }].filter(Boolean),
      fac: keep ? [] : [['backrow', home ? -1 : 0, home ? 'split' : 'holding']], who: Object.assign({ danny: home ? 'home' : 'county', lassiter: 'jail' }, br === 'C' ? { rosa: 'closes at six' } : {}), you: ['Closed the Sedan'], flags: [home ? 'arcDannyEarl' : br === 'B' ? 'arcDannyCounty' : 'arcRosaEarly', 'arcSedanSeized'], br,
      gz: home ? ['Gray Sedan Case Closed at the Bond Window', 'The driver who talked now works the family register', 'The man in sunglasses was arrested at the courthouse. The young man who drove for him works at his grandmother\'s bodega now, and the plaza lot is lit all night.'] : ['Gray Sedan Case Closed at the Bond Window', br === 'B' ? 'One of the drivers takes a plea' : 'One of the drivers takes a plea; a corner store cuts its hours', br === 'B' ? 'The man in sunglasses was arrested at the courthouse. One of the young men who drove for him took a plea, and his grandmother keeps his picture in her store window.' : 'The man in sunglasses was arrested at the courthouse. One of the young men who drove for him took a plea. His grandmother\'s bodega on Eastside now closes at six.'],
      radio: home ? 'Eastside, Big Earl says his Saturday helper did a brake job by himself. He wanted it on the air.' : br === 'B' ? 'Eastside, Rosa\'s Bodega asks units to stop by. She has coffee on, and she wants to talk about her grandson\'s court date.' : 'Eastside, Rosa\'s Bodega is closing at six from now on. She asked that the night units know.',
      rows, hook: 'sedan3', after: () => { const c = (S.fronts || {})[1]; if (c && home) c.n = Math.max(0, (c.n || 0) - 2); /* the drivers stopped: the ring loses two */ } }; }
  const SIGNS = { brk: '#4ade80', lost: '#f87171', back: '#fde68a' };
  function front(d, k) { const A = FRONT_ARC[d], id = BY_FRONT[d], F = FACTIONS[id], sg = A[k], name = F.name, pl = !!F.pl, are = pl ? ' are' : ' is', lost = ' lost';
    const rows = k === 'lost' ? [['place', A.say.lost], ['fac', name + are + ' bolder now. ' + (pl ? 'Their' : 'Its') + ' clock starts every round at one.'], ['mood', DISTRICTS[d].name + ' trusts the department a little less.']]
      : [['place', A.say[k]], ['fac', name + (k === 'back' ? lost + ' the ground ' + (pl ? 'they' : 'it') + ' took.' : are + ' broken.') + ' ' + (pl ? 'Their' : 'Its') + ' clock moves every other shift from now on.'], ['you', k === 'back' ? 'You took back what the district lost.' : 'You wore it down one call at a time.']];
    if (d === 1 && k === 'brk' && landed('sedan3')) rows[0][1] = 'The plaza\'s back row has been lit since the sedan case. Now nobody even tries the doors.';
    { const f0 = fr(d); if (f0.watched && k !== 'lost') rows.splice(1, 0, ['link', 'Your stakeout at ' + f0.watchAt + ' put names to the faces. ' + (k === 'back' ? 'They were the same faces.' : 'That\'s who stopped coming.')]); } /* a stakeout comes back in the turning point */
    const L = (LINKS[d] || {})[k === 'back' ? 'brk' : k], hit = L && L[0](S) ? L : null; let body = A.say[k];
    if (hit) { const s0 = (S.flagSh || {})[hit[1]], n = s0 == null ? null : sh() - s0; rows.splice(1, 0, ['link', hit[2] + (n != null && n > 0 ? ' (' + (n === 1 ? 'last shift' : n + ' shifts ago') + ')' : '')]); body += ' ' + hit[3]; }
    return { id: 'front' + d + k, arc: name + ' · ' + (k === 'back' ? 'Arc II' : 'Arc I'), title: k === 'brk' ? 'Broken' : k === 'lost' ? 'Ground Lost' : 'Taken Back', kind: k === 'lost' ? 'loss' : 'win', at: A.at, d, col: SIGNS[k],
      line: A.say[k], sign: sg, br: k, place: [{ d, at: A.at, sign: sg[0], sub: sg[1], col: SIGNS[k], ox: A.ox || (d === 3 ? 3 : 0) }], fac: [[id, k === 'lost' ? 3 : -3, k === 'lost' ? 'risen' : 'broken']], you: k === 'lost' ? [] : [k === 'back' ? 'Took Back ' + A.at : 'Broke ' + name],
      gz: [A.gz[k][0], A.gz[k][1], body], hook: frontHook(d, k), radio: DISTRICTS[d].name + ', for the log. ' + A.gz[k][1] + '.', rows, after: () => { if (k === 'lost' && H.trust) H.trust(-2); const f = fr(d); f.st = k === 'lost' ? 'lost' : 'done'; f.ab = 0; } }; }

  // ---------- queue and play: one at a time, on a quiet street, through the beat ----------
  function queue(id) { const e = E(); if (landed(id) || e.q.indexOf(id) >= 0) return; e.q.push(id); if (H.saveS) H.saveS(); }
  const build = (id) => (id === 'sedan3' ? sedan() : id === 'detail' ? (PDM && E().pd ? detailC() : null) : id === 'arc4' ? (TRM && E().tr ? Object.assign(TRM.trialClimax(E().tr), { ev: ['trial:2'] }) : null) : /^inf:/.test(id) ? (INM && E().inf ? infC() : null) : id === 'arc5' ? (A5M && E().a5 ? a5C() : null) : /^court:/.test(id) ? (CDM && E().ct ? Object.assign(CDM.courtClimax(E().ct), { after: () => { const t = E().ct, C0 = CDM.CASES[t.id], CR = S.court = S.court || { pend: [], hist: [] }; (CR.hist = CR.hist || []).push({ v: t.out === 'held' ? 'held' : 'plea', how: 'arrest', where: C0.at, did: 4, sh: sh(), honest: t.honest ? 1 : 0, words: t.out === 'held' ? 'The People v. ' + C0.who + ': it held.' : 'The People v. ' + C0.who + ': a plea to less.', t: Date.now() }); E().ct = null; } }) : null) : /^q2:/.test(id) ? (Q2M && (E().q2 || {})[id.slice(3)] ? Object.assign(Q2M.q2Climax(id.slice(3), E().q2[id.slice(3)]), { after: () => { const c0 = Q2M.Q2[id.slice(3)].climax(E().q2[id.slice(3)]); if (c0.trust && H.trust) H.trust(c0.trust); } }) : null) : id === 'missing' ? (MPM && E().mp ? MPM.missingClimax(E().mp) : null) : /^hunt:/.test(id) ? (MHM && E().mh ? Object.assign(MHM.huntClimax(E().mh), { ev: ['hunt:2'], after: () => { E().mhLast = E().mh; E().mh = null; } }) : null) : /^(saga|cold|unit):|^light$/.test(id) ? (TNM ? TNM.turnFor(id, S, E().log.filter((x) => /^cold:/.test(x.id)).length + 1) : null) : /^tale:/.test(id) ? (TLM ? TLM.taleClimax(id.slice(5), S.flags || {}) : null) : /^ta:/.test(id) ? (TAM ? TAM.climaxFor(id.slice(3), E(), S, H, PC) : null) : id === 'arc6' ? (A6M && E().a6 ? Object.assign(A6M.arc6Climax(E().a6), { ev: ['arc6:2'] }) : null) : /^front(\d)(brk|lost|back)$/.test(id) ? front(+RegExp.$1, RegExp.$2) : null);
  let playing = false, waitT = 0, holdT = 0, lastRadio = null;
  // one big moment at a time (owner's pacing rule): no new call is dispatched while a turning point is waiting for its
  // beat or on screen, nor for a beat after it closes (variety.js's hold, which the dispatcher already asks)
  { const V = PC().VAR; if (V && V.hold && !V._arcHold) { const h0 = V.hold; V.hold = function () { return playing || Date.now() < holdT ? 8 : h0.apply(this, arguments); }; V._arcHold = 1; } }
  function present(id, fast) { const c = build(id); if (!c) { E().q = E().q.filter((x) => x !== id); return; } playing = true; if (H.sting) H.sting('climaxPrep'); /* the cue decodes while the cinematic opens (score.js) */ write(c); E().q = E().q.filter((x) => x !== id); E().lastSh = sh();
    holdT = Date.now() + 120000; lastRadio = c.radio || null; /* calls wait while it plays; its line goes on the air after the card */
    const card = () => { if (H.buzz) H.buzz('event'); if (H.sting) H.sting(c.kind === 'loss' ? 'climaxLost' : 'climax'); showCard(c); };
    const SC = PC().SC; if (!fast && SC && SC.climax) SC.climax({ id: c.id, at: c.at, did: c.d, kicker: 'TURNING POINT · ' + c.arc.toUpperCase(), title: c.title, line: c.line, change: (c.rows[0] || [])[1] || '', sign: c.sign, loss: c.kind === 'loss' }, card); else card(); }
  const KIND = { win: 'A win', loss: 'A loss', cost: 'A win, with a cost', betrayal: 'A betrayal', tragedy: 'A tragedy', trade: 'A hard trade' };
  function showCard(c) { const esc = (x) => String(x).replace(/[&<>"]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[m]); styles();
    const html = '<div class="arcCard ' + (c.kind === 'loss' ? 'loss' : '') + '"><small>TURNING POINT · ' + esc(c.arc.toUpperCase()) + '</small><h2>' + esc(c.title) + '</h2><p class="arcKind">' + esc(KIND[c.kind] || '') + '</p><b class="arcFor">CHANGED FOR GOOD</b><ul>' +
      c.rows.map(([k, t]) => '<li' + (k === 'next' ? ' class="next"' : '') + '><span>' + ICON[k] + '</span>' + esc(t) + '</li>').join('') + '</ul></div><div class="qAct"><button type="button" class="ghost" id="arcGz">Read the Gazette</button><button type="button" id="mClose">Back to the street</button></div>';
    const P = PC(); if (!P.openModal) { playing = false; return; } P.openModal(html); const done = () => { playing = false; holdT = Date.now() + 20000; /* a beat after the big moment before the next call */ if (H.stat) H.stat('climax'); const ln = lastRadio; lastRadio = null; if (ln && H.radio) (H.beat ? H.beat(() => H.radio(H.disp ? H.disp().label : 'Dispatch', ln), { after: 4, key: 'climaxRadio' }) : H.radio('Dispatch', ln)); };
    const x = document.getElementById('mClose'); if (x) x.onclick = () => { P.closeModal(); done(); };
    const g = document.getElementById('arcGz'); if (g) g.onclick = () => { P.closeModal(); done(); if (P.LV && P.LV.gazette) P.LV.gazette(); }; }
  let css = 0; function styles() { if (css++ || typeof document === 'undefined') return; const st = document.createElement('style'); st.textContent = '.arcCard{padding:18px 20px 8px;border-left:4px solid var(--gold,#f5b800)}.arcCard.loss{border-left-color:#64748b}.arcCard small{letter-spacing:.14em;color:var(--soft,#a5b0c7);font-size:11px}.arcCard h2{margin:4px 0 0;font-size:26px}.arcKind{margin:2px 0 12px;color:var(--gold,#f5b800);font-weight:700}.arcCard.loss .arcKind{color:#cbd5e1}.arcFor{display:block;font-size:11px;letter-spacing:.14em;color:var(--soft,#a5b0c7);margin-bottom:6px}.arcCard ul{list-style:none;margin:0;padding:0}.arcCard li{display:flex;gap:10px;align-items:flex-start;padding:7px 0;border-top:1px solid rgba(255,255,255,.07);line-height:1.35}.arcCard li span{flex:0 0 22px}.arcCard li.next{color:#f5b800;font-style:italic}.hkQ{display:block;color:#f5b800;font-style:italic;margin-bottom:4px}.fcBoard{margin-top:12px}.fcBoard>b{display:block;font-size:11px;letter-spacing:.14em;color:var(--soft,#a5b0c7);margin-bottom:4px}.fcRow{padding:6px 0 6px 10px;border-left:3px solid var(--fc);margin:4px 0}.fcRow em{color:var(--fc);font-style:normal;font-weight:700;margin-left:4px}.fcRow small{display:block;color:var(--soft,#a5b0c7)}.fcPips{display:inline-flex;gap:2px;vertical-align:middle;margin-left:6px}.fcPip{width:7px;height:7px;border-radius:2px;background:#1e293b}.fcPip.lo{background:#4ade80}.fcPip.hi{background:#f87171}'; document.head.appendChild(st); }

  // ---------- what the fronts tell us (fronts.js calls these) ----------
  function onFront(d, k) { const f = fr(d), id = BY_FRONT[d]; if (!id) return; const st = FAC.of(id).st;
    if (k < 0) { f.ab++; const need = f.st === 'lost' ? 5 : Math.min(5, 3 + f.doom), /* bolder after each doom */ p = f.st === 'lost' ? .75 : .5; if (f.st === 'done' || st === 'broken' || f.ab < need) return;
      if (knows(d, p)) queue(f.st === 'lost' ? 'front' + d + 'back' : 'front' + d + 'brk'); else if (!f.hint) { f.hint = 1; if (H.jot) H.jot('📓 ' + FACTIONS[id].name + ' is on its heels. Knowing ' + DISTRICTS[d].name + '\'s lessons better is what finishes it.'); } }
    else if (k === 'doom') { if (f.st !== 'open') return; f.doom++; if (f.doom >= 2) queue('front' + d + 'lost'); }
    if (H.saveS) H.saveS(); }

  // ---------- stakeouts (stakeout.js, lazy): open once a front has shown its first portent, unless they burned your car lately ----------
  function canStake(d) { const id = BY_FRONT[d], f = fr(d), e = E(); if (!e.staked && e.introSh === sh()) return false; /* one new quest type a shift */ return !!id && FAC.of(id).st !== 'broken' && !(f.burn != null && sh() - f.burn < 3); }
  function stakeout(d, at, cb) { const id = BY_FRONT[d], e = E(); if (!e.staked) { e.staked = 1; e.introSh = sh(); } import('./stakeout.js').then((M) => M.runStakeout(H, d, id, at, (res) => { const f = fr(d);
      if (res.burned) f.burn = sh(); let q = null; if (res.watched >= 3 && res.right) { f.watched = (f.watched || 0) + 1; f.watchAt = at; f.watchSh = sh(); q = HK.open('st', { d, at, names: res.names }); } if (res.tempted && H.log) H.log('Stakeout at ' + at + ': a move outside policy ended it.');
      if (H.stat) H.stat(res.watched >= 3 ? 'stakeoutFull' : 'stakeout'); if (H.saveS) H.saveS(); if (q) H.dialogue([['narr', q]], () => cb(res), { kicker: 'STAKEOUT · ' + String(at).toUpperCase() }); else cb(res); })).catch(() => cb({ watched: 0 })); }
  // ---------- the protection detail (protect.js, lazy): offered once Justice Row's front reaches four ----------
  let PDM = null, offering = 0; const loadPD = () => import('./protect.js').then((M) => { PDM = M; return M; });
  function detailC() { const pd = E().pd, c = PDM.detailClimax(pd, FAC.of('graycoats').st !== 'broken'); c.after = () => { const f = (S.fronts || {})[4]; if (f) f.n = Math.max(0, Math.min(5, (f.n || 0) + c.push)); if (H.trust) H.trust(c.kind === 'loss' ? -1 : 1); }; return c; }
  function detail(s, W) { const e = E(), pd = e.pd, C = H.cues && H.cues();
    if (!pd) { const f = (S.fronts || {})[4]; if (W.did !== 4 || !f || ((f.n || 0) < 4 && !f.doom) || FAC.of('graycoats').st === 'broken' || e.introSh === s) return;
      if (offering) return; offering = 1; const go = () => { offering = 0; if (E().pd) return; e.pd = { st: 1, sh: -1, o: sh() }; e.introSh = sh(); if (H.saveS) H.saveS(); /* one new quest type a shift */
        H.radio(H.disp().label, 'Justice Row, the State Attorney needs a unit to sit with a witness in the Moreno trial. Alma Reyes, Magnolia Terrace. You\'re closest.'); };
      if (H.beat) H.beat(go, { after: 20, key: 'pdOffer' }); else go(); return; }
    if (typeof pd.st !== 'number') return; const gone = pd.st === 1 ? s - pd.o > 4 : s - pd.sh > 3; /* a ticking clock: leave her too long and she stops waiting */
    if (gone) { if (C) { const c0 = C.list.find((x) => x.id === 'detail'); if (c0) C.drop(c0); } if (pd.st === 1) { pd.st = 'gone'; if (H.beat) H.beat(() => H.radio(H.disp().label, 'Justice Row, the Moreno witness detail went to another unit.'), { after: 10, key: 'pdGone' }); } else { pd.out = 'lost'; pd.quit = 1; pd.st = 'done'; loadPD(); queue('detail'); } if (H.saveS) H.saveS(); return; }
    if (W.did !== 4 || s <= pd.sh || !C || C.list.some((x) => x.id === 'detail')) return; const l = W.lots.find((x) => x.name === 'Magnolia Terrace' && x.door); if (!l) return;
    C.add({ id: 'detail', x: l.door[0] + .5, y: l.door[1] + 1.1, icon: '🛡', label: ['', 'Sit with Alma Reyes', 'Alma Reyes asked for you', 'Get Alma Reyes to court'][pd.st], tag: 'Protection detail · ' + pd.st + ' of 3', w: 2, ttl: 1e9, seenR: 9, kind: 'look', remember: false, act: () => stage() }); }
  function stage() { const pd = E().pd; if (!pd || typeof pd.st !== 'number') return; const n = pd.st; loadPD().then((M) => M.runStage(H, pd, n, (id) => HK.open(id), () => { pd.sh = sh(); if (n < 3) HK.event('detail:' + n); /* the last stage's hook is answered on the turning point's card */ if (H.stat) H.stat('detail'); if (H.award) H.award(30, 'protection detail'); if (H.buzz) H.buzz('touch');
      if (n === 3) { pd.st = 'done'; queue('detail'); } else { pd.st = n + 1; if (H.jot) H.jot('🛡 Protection detail: ' + n + ' of 3. Alma Reyes, Magnolia Terrace, next shift.'); } if (H.saveS) H.saveS(); })).catch(() => {}); }
  // ---------- Arc IV, the trial (trial.js, lazy): opens on Justice Row the shift after the Gray Sedan's turning point ----------
  let TRM = null; const loadTR = () => import('./trial.js').then((M) => { TRM = M; return M; });
  const TRAT = ['', 'State Attorney\'s Office', 'County Courthouse'];
  function trial(s, W) { const e = E(), C = H.cues && H.cues(), lg = e.log.find((x) => x.id === 'sedan3'); if (!lg || W.did !== 4 || !C) return;
    if (!e.tr) { if (s <= lg.sh || e.introSh === s || offering) return; offering = 1; H.beat(() => { offering = 0; if (E().tr) return; e.tr = { st: 1, sh: -1, o: sh() }; e.introSh = sh(); if (H.saveS) H.saveS(); H.radio(H.disp().label, 'Justice Row, ADA Okonjo at the State Attorney\'s Office wants the arresting officer on the Lassiter case. Before Friday.'); }, { after: 25, key: 'trOffer' }); return; }
    const tr = e.tr; if (typeof tr.st !== 'number' || s <= tr.sh || C.list.some((x) => x.id === 'trial')) return; const l = W.lots.find((x) => x.name === TRAT[tr.st] && x.door); if (!l) return;
    C.add({ id: 'trial', x: l.door[0] + .5, y: l.door[1] + 1.1, icon: '⚖️', label: tr.st === 1 ? 'ADA Okonjo: the Lassiter case' : 'Testify: The People v. Victor Lassiter', tag: 'Court case · ' + tr.st + ' of 2', w: 2, ttl: 1e9, seenR: 9, kind: 'look', remember: false, act: () => trialStage() }); }
  function trialStage() { const tr = E().tr; if (!tr || typeof tr.st !== 'number') return; const n = tr.st; loadTR().then((M) => M.runTrial(H, tr, n, (id) => HK.open(id), () => { tr.sh = sh(); if (n < 2) HK.event('trial:' + n); if (H.stat) H.stat('trial'); if (H.award) H.award(40, 'court case'); if (H.buzz) H.buzz('touch');
      if (n === 2) { tr.st = 'done'; queue('arc4'); } else { tr.st = 2; if (H.jot) H.jot('⚖️ The Lassiter trial: you testify next shift, at the County Courthouse.'); } if (H.saveS) H.saveS(); })).catch(() => {}); }
  // ---------- the informant (informant.js, lazy): a faction holding or split, rank two and up, in its district ----------
  let INM = null; const loadIN = () => import('./informant.js').then((M) => { INM = M; return M; }), SRC = { backrow: [1, 'Eastgate Motel'], graycoats: [4, 'Gavel Green'], linings: [0, 'Downtown Transit Center'], kittredge: [2, 'The Rowboat Café'], spool: [3, 'Sawdust Lumber Yard'] };
  /* who steps up: a crew holding (loyal enough to plant a tip) or split (people who want out); a risen crew is loyal like one holding; a rising crew pushed back twice this round has people who want out, like one split */
  const infSt = (k) => { const st = FAC.of(k).st; return st === 'holding' || st === 'split' ? st : st === 'risen' ? 'holding' : st === 'rising' && (fr(FACTIONS[k].front).ab || 0) >= 2 ? 'split' : null; };
  function infC() { const c = INM.infClimax(E().inf); c.after = () => { if (c.burned) { if (H.trust) H.trust(-1); if (H.log) H.log('Conduct: a source handled off the books' + (E().inf.cash ? ', paid from your own pocket' : '') + '.'); const CD = PC().COND; if (CD && CD.note) try { CD.note('source'); } catch (er) {} } E().infLast = E().inf; E().inf = null; /* the next faction's source can step up */ }; return c; }
  function informant(s, W) { const e = E(), C = H.cues && H.cues(); if (!C) return; const done = e.infDone = e.infDone || {};
    if (!e.inf) { if (e.introSh === s || offering || rankFull(S.xp || 0).tier < 2) return; const id = Object.keys(SRC).find((k) => !done[k] && SRC[k][0] === W.did && infSt(k)); if (!id) return;
      offering = 1; H.beat(() => { offering = 0; if (E().inf) return; e.inf = { fac: id, st: infSt(id) || 'split', n: 1, sh: -1, o: sh() }; e.introSh = sh(); if (H.saveS) H.saveS(); if (H.jot) H.jot('👤 Someone from ' + FACTIONS[id].name + ' is waiting at ' + SRC[id][1] + '. They want a word.'); }, { after: 30, key: 'infOffer' }); return; }
    const inf = e.inf; if (typeof inf.n !== 'number' || W.did !== SRC[inf.fac][0] || s <= inf.sh || C.list.some((x) => x.id === 'inf')) return; const l = W.lots.find((x) => x.name === SRC[inf.fac][1] && x.door); if (!l) return;
    C.add({ id: 'inf', x: l.door[0] + .5, y: l.door[1] + 1.1, icon: '👤', label: inf.n === 1 ? 'Someone wants a word' : 'Your source asked to meet', tag: FACTIONS[inf.fac].name + ' · a source', w: 2, ttl: 1e9, seenR: 9, kind: 'look', remember: false, act: () => infStage() }); }
  function infStage() { const inf = E().inf; if (!inf || typeof inf.n !== 'number') return; const n = inf.n; loadIN().then((M) => M.runInformant(H, inf, n, (id) => HK.open(id, { who: M.SOURCES[inf.fac].who, fac: inf.fac, check: inf.doc ? M.SOURCES[inf.fac].check : null }), () => { inf.sh = sh(); if (n < 2) HK.event('inf:' + n); if (H.stat) H.stat('informant'); if (H.buzz) H.buzz('touch');
      if (n === 2) { inf.n = 'done'; E().infDone[inf.fac] = 1; queue('inf:' + inf.fac); } else { inf.n = 2; if (H.award && inf.doc) H.award(20, 'a source, logged'); } if (H.saveS) H.saveS(); })).catch(() => {}); }
  // ---------- Arc V (arc5.js, lazy): the Back Row held, Danny is home from county, six shifts after the arrest ----------
  let A5M = null; const loadA5 = () => import('./arc5.js').then((M) => { A5M = M; return M; });
  function a5C() { const c = Object.assign(A5M.arc5Climax(E().a5), { ev: ['arc5:2'] }); c.after = () => { const f = (S.fronts || {})[1]; if (f) f.n = Math.max(0, Math.min(5, (f.n || 0) + c.front)); }; return c; }
  function arc5(s, W) { const e = E(), C = H.cues && H.cues(), lg = e.log.find((x) => x.id === 'sedan3'); if (!lg || !C || W.did !== 1) return;
    if (!e.a5) { if (FAC.of('backrow').st !== 'holding' || e.who.danny !== 'county' || s < lg.sh + 6 || e.introSh === s || offering) return;
      offering = 1; H.beat(() => { offering = 0; if (E().a5) return; e.a5 = { n: 1, sh: -1, o: sh() }; e.introSh = sh(); if (H.saveS) H.saveS(); H.radio(H.disp().label, 'Eastside, Rosa\'s Bodega asks for the cadet from the sedan case. She says her grandson is home.'); }, { after: 25, key: 'a5Offer' }); return; }
    const a5 = e.a5; if (typeof a5.n !== 'number' || s <= a5.sh || C.list.some((x) => x.id === 'arc5')) return; const l = W.lots.find((x) => x.name === 'Rosa\'s Bodega' && x.door); if (!l) return;
    C.add({ id: 'arc5', x: l.door[0] + .5, y: l.door[1] + 1.1, icon: '🧢', label: a5.n === 1 ? 'Danny Ortega is home' : 'Friday: Danny\'s answer', tag: 'The Gray Sedan · Arc V · ' + a5.n + ' of 2', w: 2, ttl: 1e9, seenR: 9, kind: 'look', remember: false, act: () => a5Stage() }); }
  function a5Stage() { const a5 = E().a5; if (!a5 || typeof a5.n !== 'number') return; const n = a5.n; loadA5().then((M) => M.runArc5(H, a5, n, (id) => HK.open(id), () => { a5.sh = sh(); if (n < 2) HK.event('arc5:' + n); if (H.stat) H.stat('arc5'); if (H.award) H.award(40, 'the new buyer'); if (H.buzz) H.buzz('touch');
      if (n === 2) { a5.n = 'done'; queue('arc5'); } else a5.n = 2; if (H.saveS) H.saveS(); })).catch(() => {}); }
  // ---------- Arc VI (arc6.js, lazy): after the trial, rank six and up, most of the city's facts known; Patrol HQ ----------
  let A6M = null, TLM = null, TNM = null, dueT = 0; /* turns.js: sagas, cold cases, the Light, the units */ /* tales3.js: the other three tales' Arc III */
  const loadA6 = () => import('./arc6.js').then((M) => { A6M = M; return M; });
  function arc6(s, W) { const e = E(), C = H.cues && H.cues(), lg = e.log.find((x) => x.id === 'arc4'); if (!lg || !C || W.did !== 0) return;
    if (!e.a6) { if (s <= lg.sh + 2 || e.introSh === s || offering || rankFull(S.xp || 0).tier < 6 || !DISTRICTS.every((D) => knows(D.id, .6))) return; /* facts gate: most of every district */
      offering = 1; H.beat(() => { offering = 0; if (E().a6) return; e.a6 = { n: 1, sh: -1, o: sh() }; e.introSh = sh(); if (H.saveS) H.saveS(); H.radio(H.disp().label, 'Central, Sergeant Castillo asks you to stop by Patrol HQ. She says bring an appetite.'); }, { after: 25, key: 'a6Offer' }); return; }
    const a6 = e.a6; if (typeof a6.n !== 'number' || s <= a6.sh || C.list.some((x) => x.id === 'arc6')) return; const l = W.lots.find((x) => x.name === 'Patrol HQ' && x.door); if (!l) return;
    C.add({ id: 'arc6', x: l.door[0] + .5, y: l.door[1] + 1.1, icon: '🎖️', label: a6.n === 1 ? 'Castillo\'s twenty-third year' : 'Ride with Cadet Brandt', tag: 'The Gray Sedan · Arc VI · ' + a6.n + ' of 2', w: 2, ttl: 1e9, seenR: 9, kind: 'look', remember: false, act: () => a6Stage() }); }
  function a6Stage() { const a6 = E().a6; if (!a6 || typeof a6.n !== 'number') return; const n = a6.n; loadA6().then((M) => M.runArc6(H, a6, n, (id) => HK.open(id), () => { a6.sh = sh(); if (n < 2) HK.event('arc6:' + n); if (H.stat) H.stat('arc6'); if (H.award) H.award(50, 'training a cadet'); if (H.buzz) H.buzz('touch');
      if (n === 2) { a6.n = 'done'; queue('arc6'); } else a6.n = 2; if (H.saveS) H.saveS(); })).catch(() => {}); }
  // ---------- Arc IV to VI of the other three tales (tales4.js, lazy): after that tale's Arc III has landed ----------
  let TAM = null, taP = null; const loadTA = () => taP || (taP = import('./tales4.js').then((M) => { TAM = M; return M; }));
  const TAX = { E, queue: (id) => queue(id), HK, sh, landed, knows, rank: () => rankFull(S.xp || 0).tier, tale: TALE };
  function taleArcs(s, W) { if (!TALE || TALE === 'sedan' || !landed('tale:' + TALE)) return; if (TAM) TAM.tick(H, TAX, s, W); else loadTA(); }
  // ---------- the manhunt (manhunt.js, lazy): a leader runs after their crew breaks; rank three and up ----------
  let MHM = null; const loadMH = () => import('./manhunt.js').then((M) => { MHM = M; return M; }), HUNT = { linings: [0, 'Downtown Transit Center', 2, 'Riverside Marina', 'fb0', 'fk0'], spool: [3, 'Big Rig Truck Stop', 1, 'Fuel Depot', 'fb3', 'fk3'] };
  function hunt(s, W) { const e = E(), C = H.cues && H.cues(); if (!C) return; const done = e.mhDone = e.mhDone || {};
    if (!e.mh) { if (e.introSh === s || offering || rankFull(S.xp || 0).tier < 3) return; const id = Object.keys(HUNT).find((k) => !done[k] && HUNT[k][0] === W.did && [HUNT[k][4], HUNT[k][5]].some((h) => HK.ledger[h] && !HK.ledger[h].p && s > HK.ledger[h].o)); if (!id) return;
      offering = 1; H.beat(() => { offering = 0; if (E().mh) return; e.mh = { fac: id, n: 1, sh: -1, o: sh() }; e.introSh = sh(); if (H.saveS) H.saveS(); H.radio(H.disp().label, 'All units, a possible sighting of ' + (id === 'linings' ? 'Odessa Marlow at the Transit Center' : 'Wade Ormond at the Big Rig Truck Stop') + '. Contain, don\'t chase.'); }, { after: 20, key: 'mhOffer' }); return; }
    const mh = e.mh, at = HUNT[mh.fac]; if (typeof mh.n !== 'number' || W.did !== (mh.n === 1 ? at[0] : at[2]) || s <= mh.sh || C.list.some((x) => x.id === 'hunt')) return; const l = W.lots.find((x) => x.name === (mh.n === 1 ? at[1] : at[3]) && x.door); if (!l) return;
    C.add({ id: 'hunt', x: l.door[0] + .5, y: l.door[1] + 1.1, icon: '🔍', label: mh.n === 1 ? 'The sighting: set it up' : 'The last place to go', tag: 'Manhunt · ' + mh.n + ' of 2', w: 2, ttl: 1e9, seenR: 9, kind: 'look', remember: false, act: () => huntStage() }); }
  function huntStage() { const mh = E().mh; if (!mh || typeof mh.n !== 'number') return; const n = mh.n; loadMH().then((M) => M.runHunt(H, mh, n, (id) => HK.open(id, { who: M.HUNTS[mh.fac].who }), () => { mh.sh = sh(); if (n < 2) HK.event('hunt:' + n); if (H.stat) H.stat('manhunt'); if (H.award) H.award(40, 'manhunt'); if (H.buzz) H.buzz('touch');
      if (n === 2) { mh.n = 'done'; E().mhDone[mh.fac] = 1; queue('hunt:' + mh.fac); } else { mh.n = 2; if (H.jot) H.jot('🔍 Manhunt: the trail goes to ' + DISTRICTS[at2(mh)].name + '. Next shift.'); } if (H.saveS) H.saveS(); })).catch(() => {}); }
  const at2 = (mh) => HUNT[mh.fac][2];
  // ---------- the missing person (missing.js, lazy): Ms. Okafor's brother, after graduation, in Central; one shift ----------
  let MPM = null; const loadMP = () => import('./missing.js').then((M) => { MPM = M; return M; });
  function missing(s, W) { const e = E(), C = H.cues && H.cues(); if (!C) return;
    if (!e.mp) { if (W.did !== 0 || !S.graduated || e.introSh === s || offering || !((S.npc || {}).okafor >= 1) || e.log.length < 1) return;
      offering = 1; H.beat(() => { offering = 0; if (E().mp) return; e.mp = { n: 1, sh: sh(), o: sh() }; e.introSh = sh(); if (H.saveS) H.saveS(); H.radio(H.disp().label, 'Central, a missing adult, seventy-eight, dementia, from near the Central Library. His sister is there now. Any unit.'); }, { after: 20, key: 'mpOffer' }); return; }
    const mp = e.mp; if (typeof mp.n !== 'number') return; if (s > mp.sh && mp.n === 2) { mp.out = 'late'; mp.n = 'done'; queue('missing'); const c0 = C.list.find((x) => x.id === 'missing'); if (c0) C.drop(c0); if (H.saveS) H.saveS(); return; } /* the clock: the first hours are one shift */
    if (s > mp.sh && mp.n === 1) { mp.n = 'gone'; if (H.beat) H.beat(() => H.radio(H.disp().label, 'Central, the missing man from near the library was found by day shift. Code 4.'), { after: 10, key: 'mpGone' }); if (H.saveS) H.saveS(); return; }
    if (W.did !== 0 || C.list.some((x) => x.id === 'missing')) return; const l = W.lots.find((x) => x.name === 'Central Library' && x.door); if (!l) return;
    C.add({ id: 'missing', x: l.door[0] + .5, y: l.door[1] + 1.1, icon: '⏳', label: mp.n === 1 ? 'Ms. Okafor: Samuel is missing' : 'Hour three: where would Samuel go?', tag: 'Missing person · this shift', w: 2, ttl: 1e9, seenR: 9, kind: 'look', remember: false, act: () => mpStage() }); }
  function mpStage() { const mp = E().mp; if (!mp || typeof mp.n !== 'number') return; const n = mp.n; loadMP().then((M) => M.runMissing(H, mp, n, (id) => HK.open(id), () => { if (n < 2) HK.event('mp:' + n); if (H.stat) H.stat('missing'); if (H.award) H.award(30, 'missing person'); if (H.buzz) H.buzz('touch');
      if (n === 2) { mp.n = 'done'; queue('missing'); } else mp.n = 2; if (H.saveS) H.saveS(); })).catch(() => {}); }
  // ---------- five more quest types (quests2.js, lazy): transport, rivalry, community event, disaster response, operation ----------
  let Q2M = null, q2load = 0; const loadQ2 = () => import('./quests2.js').then((M) => { Q2M = M; return M; }), Q2IDS = ['transport', 'rivalry', 'festival', 'storm', 'op'], LAPSE = { transport: 'gap', rivalry: 'rival', festival: 'once', storm: 'hard', op: 'partial' };
  function quests2(s, W) { const e = E(), C = H.cues && H.cues(); if (!C) return; const Q = e.q2 = e.q2 || {}; if (!Q2M) { if (S.graduated && !q2load) { q2load = 1; loadQ2(); } return; }
    const live = Object.keys(Q).find((k) => typeof Q[k].n === 'number');
    if (!live) { if (e.introSh === s || offering) return; const id = Q2IDS.find((k) => !Q[k] && Q2M.Q2[k].can(S, e)); if (!id) return;
      offering = 1; H.beat(() => { offering = 0; if (Q[id]) return; Q[id] = { n: 1, sh: -1, o: sh() }; e.introSh = sh(); if (H.saveS) H.saveS(); H.radio(H.disp().label, Q2M.Q2[id].offer); }, { after: 30, key: 'q2' + live + id }); return; }
    const q = Q[live], D = Q2M.Q2[live]; if (s - Math.max(q.sh, q.o) > 5) { q.out = LAPSE[live]; q.n = 'done'; queue('q2:' + live); const c0 = C.list.find((x) => x.id === 'q2'); if (c0) C.drop(c0); if (H.saveS) H.saveS(); return; } /* left too long, it ends the weaker way, and still pays its hooks */
    const pl = D.places[q.n - 1]; if (W.did !== pl[0] || s <= q.sh || C.list.some((x) => x.id === 'q2')) return; const l = W.lots.find((x) => x.name === pl[1] && x.door); if (!l) return;
    C.add({ id: 'q2', x: l.door[0] + .5, y: l.door[1] + 1.1, icon: D.icon, label: D.labels[q.n - 1], tag: D.name + (D.n > 1 ? ' · ' + q.n + ' of ' + D.n : ''), w: 2, ttl: 1e9, seenR: 9, kind: 'look', remember: false, act: () => q2Stage(live) }); }
  function q2Stage(id) { const q = (E().q2 || {})[id]; if (!q || typeof q.n !== 'number') return; const n = q.n; loadQ2().then((M) => { const D = M.Q2[id]; D.run(H, q, n, (h) => HK.open(h), () => { q.sh = sh(); if (n < D.n) HK.event('q2:' + id + ':' + n); if (H.stat) H.stat('quest2'); if (H.award) H.award(30, D.name.toLowerCase()); if (H.buzz) H.buzz('touch');
      if (n === D.n) { q.n = 'done'; queue('q2:' + id); } else q.n = n + 1; if (H.saveS) H.saveS(); }); }).catch(() => {}); }
  // ---------- story court dates (courtdate.js, lazy): an arrest a story made, two shifts later, County Courthouse ----------
  let CDM = null; const loadCD = () => import('./courtdate.js').then((M) => { CDM = M; return M; });
  function courtDate(s, W) { const e = E(), C = H.cues && H.cues(); if (!C) return; if (!e.ct && (e.ctQ || []).length && s >= e.ctQ[0].due) { const n = e.ctQ.shift(), src = n.id === 'q2:op' ? (e.q2 || {}).op : /^hunt/.test(n.id) ? e.mhLast : e.infLast; e.ct = { id: n.id, st: 1, q: src ? Object.assign({}, src) : {} }; if (H.saveS) H.saveS(); if (H.beat) H.beat(() => H.radio(H.disp().label, 'Justice Row, the State Attorney\'s office has you on the docket this shift. County Courthouse.'), { after: 15, key: 'ctOffer' }); }
    const ct = e.ct; if (!ct || ct.st !== 1 || W.did !== 4 || C.list.some((x) => x.id === 'court')) return; const l = W.lots.find((x) => x.name === 'County Courthouse' && x.door); if (!l) return;
    C.add({ id: 'court', x: l.door[0] + .5, y: l.door[1] + 1.1, icon: '⚖️', label: 'Court date: testify', tag: 'Court case', w: 2, ttl: 1e9, seenR: 9, kind: 'look', remember: false, act: () => loadCD().then((M) => M.runCourt(H, ct, () => { ct.st = 'done'; if (H.stat) H.stat('courtDate'); if (H.award) H.award(30, 'court date'); queue('court:' + ct.id); if (H.saveS) H.saveS(); })) }); }
  // ---------- once a second ----------
  let lastSh = null;
  function tick() { const e = E(), s = sh(); if (playing && typeof document !== 'undefined' && !document.querySelector('.arcCard') && !(PC().SC || {}).on && document.getElementById('modal') && document.getElementById('modal').hidden) playing = false; /* the card closed some other way */
    chapters(); if (lastSh !== s) { if (lastSh != null) HK.onShift(); if (lastSh != null && e.gz && e.gz.left > 0) e.gz.left--; lastSh = s; const W = H.W(); const d = W ? W.did : -1; const ln = d >= 0 && FAC.shiftLine(d, s); if (ln && H.beat) H.beat(() => H.radio(H.disp().label, ln), { after: 40, key: 'fac' + d }); }
    if ((dueT -= 1) <= 0) { dueT = 15; if (TNM) { const ids = TNM.due(S, landed); if (!e.tInit) { e.tInit = 1; ids.forEach((id) => { const c = build(id); if (c) { c.hook = null; c.gz = null; c.ev = null; write(c); } }); /* a save from before these: what was already finished changes the city quietly, without a card each */ } else ids.forEach(queue); } else if (Object.keys(S.side || {}).length || S.coldRec || (S.keeper && S.keeper.ans) || Object.keys(S.units || {}).length > 1) import('./turns.js').then((M) => { TNM = M; }); } /* the side lines' turning points, checked every 15 s */
    { const W = H.W(); if (W) { detail(s, W); trial(s, W); informant(s, W); arc5(s, W); arc6(s, W); taleArcs(s, W); hunt(s, W); missing(s, W); quests2(s, W); courtDate(s, W); } }
    if (MAIN_TITLE !== 'The Gray Sedan' && TALE && TALE !== 'sedan' && S.graduated && ((S.story || {})[4] || 0) >= CHAPTERS[4].steps.length && !landed('tale:' + TALE)) queue('tale:' + TALE); /* the other tales' Arc III (tales3.js) */
    if (!landed('sedan3') && MAIN_TITLE === 'The Gray Sedan' && S.graduated && ((S.story || {})[4] || 0) >= CHAPTERS[4].steps.length) queue('sedan3');
    if (playing || !e.q.length || e.lastSh === s || (waitT -= 1) > 0) return;
    if (H.idle && !H.idle()) return; if (H.quiet && !H.quiet()) return;
    if (e.q[0] === 'detail' && !PDM) { loadPD(); return; } if (e.q[0] === 'arc4' && !TRM) { loadTR(); return; } if (/^inf:/.test(e.q[0]) && !INM) { loadIN(); return; } if (e.q[0] === 'arc5' && !A5M) { loadA5(); return; } if (e.q[0] === 'arc6' && !A6M) { loadA6(); return; } if (/^hunt:/.test(e.q[0]) && !MHM) { loadMH(); return; } if (e.q[0] === 'missing' && !MPM) { loadMP(); return; } if (/^q2:/.test(e.q[0]) && !Q2M) { loadQ2(); return; } if (/^court:/.test(e.q[0]) && !CDM) { loadCD(); return; } if (/^(saga|cold|unit):|^light$/.test(e.q[0]) && !TNM) { import('./turns.js').then((M) => { TNM = M; }); return; } if (/^ta:/.test(e.q[0]) && !TAM) { loadTA(); return; } if (/^tale:/.test(e.q[0]) && !TLM) { import('./tales3.js').then((M) => { TLM = M; }); return; } waitT = 20; const id = e.q[0]; holdT = Date.now() + 30000; if (H.beat) H.beat(() => { if (!playing && (!H.idle || H.idle()) && H.quiet()) present(id); }, { after: 6, key: 'climax' }); else present(id); }

  // ---------- chapters: each one closed answers the last chapter's hook and leaves its own (cliff.js) ----------
  const chHook = (d) => Object.keys(HOOKS).find((k) => HOOKS[k].tale === (TALE || 'sedan') && HOOKS[k].from === 'ch:' + d);
  function chapters() { const e = E(), first = !e.chEv, ev = e.chEv = e.chEv || {}; let top = -1;
    CHAPTERS.forEach((c) => { if (ev[c.d] || ((S.story || {})[c.d] || 0) < c.steps.length) return; ev[c.d] = 1; top = Math.max(top, c.d);
      if (first) return; /* a save from before hooks: the chapters already closed pay nothing now, and only the newest one's hook opens */
      HK.event('ch:' + c.d).forEach((a) => { if (H.beat) H.beat(() => H.jot('🧩 ' + a), { after: 8, pay: true }); }); const k = chHook(c.d); if (k) HK.open(k); });
    if (first && top >= 0) { const k = chHook(top); if (k) HK.open(k); } if (top >= 0 && H.saveS) H.saveS(); }
  // the chapter's end card says its hook (the card is game.js's; the line under "Next" is ours)
  if (typeof document !== 'undefined' && typeof MutationObserver !== 'undefined') { const m = document.getElementById('modal'); if (m) new MutationObserver(() => { const el = m.querySelector('.chEnd .chNext:not([data-hk])'); if (!el) return; el.dataset.hk = 1; chapters();
    const h2 = (m.querySelector('.chEnd h2') || {}).textContent, c = CHAPTERS.find((x) => x.title === h2), k = c && chHook(c.d), r = k && HK.ledger[k]; if (!r || r.p) return; const b = document.createElement('b'); b.className = 'hkQ'; b.textContent = '❓ ' + HOOKS[k].q; el.prepend(b); }).observe(m, { childList: true, subtree: true }); }
  // ---------- the map ----------
  function marks(add) { const W = H.W(); if (!W) return; const P = E().place; for (const k in P) { if (+k.split(':')[0] !== W.did) continue; const at = k.slice(k.indexOf(':') + 1), l = W.lots.find((x) => x.name && x.door && x.name.indexOf(at) >= 0); if (l) add('forever', l.door[0] + .5, l.door[1] + .5, at + ': ' + P[k].sign.toLowerCase() + ', ' + P[k].sub.toLowerCase() + (P[k].why ? ' (' + P[k].why + ')' : ''), P[k].col, true); } }
  syncMarks();
  return { tick, marks, onFront, hooks: HK, taStage: (id) => loadTA().then(() => TAM && TAM.play(H, TAX, TAM.ARC_BY[id])), loadTA, stage, trialStage, infStage, a5Stage, a6Stage, huntStage, mpStage, loadMP, q2Stage, loadQ2, loadMH, loadIN, loadA5, loadA6, get PDM() { return PDM; }, loadPD, loadTR, canStake, stakeout, queue, present, write, build, FAC, paceOk: FAC.paceOk, startAt: FAC.startAt, html: (e) => FAC.html(e), get ever() { return E(); } };
}

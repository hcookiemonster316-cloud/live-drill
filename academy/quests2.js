// Five more quest types (STORYARCS.md section 7), each on one shape so arcs.js drives them the same way: an offer on the
// air when its moment comes, a shield-style cue at its place, one stage a shift (each ends on a hook from cliff.js), then a
// turning point. Each plays differently:
// - Transport: evidence from County Evidence Storage to the Clerk of Court. Seal, sign, and something on the route is
//   wrong. A clean chain of custody is the case.
// - Rivalry: Cadet Pike again, now up for the same promotion. Two meetings; he ends a friend or stays a rival.
// - Community event: Founders Day on the plaza. A crowd, a lost kid, a fight about to start. Run it well and it becomes
//   a tradition the city keeps.
// - Disaster response: the storm. Triage the calls you can't all answer, check the vulnerable; one loss is not yours to
//   stop, and the street that's rebuilt shows what you chose.
// - Multi-shift operation: three shifts against a faction that rose: brief, surveil, serve the warrant. Each shift's
//   choice changes the next shift's plan. One operation can break it.
// Every one has a move outside policy that never pays, and one question from the district's lessons where it counts.
// Loop: take a call -> choose how -> the city remembers. Reads S.ever (faction states, fates), old flags; feeds the
// factions, fates, signs, the hooks ledger and the Gazette (through arcs.js). Lazy: arcs.js loads it once one is due.
import { pickFacts } from './learn.js';
import { DISTRICTS } from './data.js';
import { CARGO, TROUBLE, transportPlan, INCIDENT, CONTEST, rivalPlan, STORM, stormPlan, OPS, opPlan, FEST } from './quests2s.js';
import { season, eventOfWeek } from './events.js';
import { TALE } from './tale.js';
import { rankFull } from './learn.js';

const qOf = (H, d, near) => { const V = (globalThis.__pc || {}).VAR, f = pickFacts(H.S, DISTRICTS[d].lessons, 1, { near }); return (V && V.actify ? V.actify(f) : f)[0]; };
const pick = (opts) => opts.sort(() => Math.random() - .5);
// a stage: lines, then a question where it counts, then its hook; q is the saved state
function stage(H, kick, lines, ques, hookId, hookQ, done) { const run = (l, cb) => H.dialogue(l, cb, { kicker: kick }); run(lines.concat(ques ? [['q', ques, 'castillo']] : []), (r) => { const right = ques ? ((r && r.right) || 0) : 1; const hk = hookId && hookQ(hookId); if (hk) run([['narr', hk]], () => done(right)); else done(right); }); }

export const Q2 = {
  transport: { name: 'Transport', icon: '📦', n: 2, places: [[3, 'County Evidence Storage'], [4, 'Clerk of Court']], labels: ['Pick up the evidence bag', 'Deliver it to the Clerk of Court'],
    can: (S, e) => !!S.graduated && Object.keys(S.facts || {}).length >= 20, offer: 'Industrial Park, County Evidence Storage needs a unit to carry a sealed bag to the Clerk of Court on Justice Row.', plan: (S) => transportPlan(S, TALE),
    run(H, q, n, hookQ, done) { const k = 'TRANSPORT · EVIDENCE · ' + n + ' OF 2';
      if (n === 1) return stage(H, k, [['narr', 'County Evidence Storage. The bag is ' + (CARGO[q.cargo] || CARGO.hour) + '. The clerk slides the log across.'],
        ['choice', pick([{ t: 'Check the seal, sign the log, write the time', fx: () => { q.chain = (q.chain || 0) + 1; }, reply: [['narr', 'Seal 0522, whole. Your name, the time, the clerk\'s name. Two signatures.']] }, { t: 'Grab it and go. The clerk can log it after', reply: [['narr', 'The clerk calls after you about the log. You\'re already at the car.']] }, { t: 'Open it to make sure it\'s all there', fx: () => { q.opened = 1; }, reply: [['narr', 'The seal tears. Now it\'s a bag that a cadet opened, in a hallway, with nobody watching.']] }]), 'The bag']],
        qOf(H, 3, 'evidence chain of custody seal log'), 't1', hookQ, (r) => { q.r1 = r; done(); });
      const T = TROUBLE[q.tr] || TROUBLE.linings; return stage(H, k, [['narr', T.at],
        ['choice', pick([{ t: T.ok[0], fx: () => { q.chain = (q.chain || 0) + 1; }, reply: [['narr', T.ok[1]]] }, { t: T.det[0], fx: () => { q.detour = 1; }, reply: [['narr', T.det[1]]] }, { t: T.bad[0], fx: () => { q.siren = 1; }, reply: [['narr', T.bad[1]]] }]), 'On the route'],
        ['narr', 'The Clerk of Court. Hattie, or whoever has the window, holds the bag up to the light.']], null, null, hookQ, () => { q.out = q.chain >= 2 && !q.opened && !q.detour && !q.siren && q.r1 ? 'clean' : 'gap'; done(); }); },
    climax: (q) => { const ok = q.out === 'clean'; return { title: ok ? 'Two Signatures' : 'A Gap in the Log', kind: ok ? 'win' : 'cost', at: 'Clerk of Court', d: 4, sign: null,
      rows: [ok ? ['item', 'Seal 0522 went in whole and came out whole, with your name at both ends of the log.'] : ['item', 'The bag arrived, but the log has a gap a defense attorney can drive through.'], ok ? ['rule', 'The evidence room uses your log page as the example for new cadets.'] : ['mood', 'The hit-and-run case goes forward, weaker than it was this morning.']],
      who: {}, you: ok ? ['Clean Chain'] : [], flags: [ok ? 'arcChainClean' : 'arcChainGap'], gz: ok ? ['Evidence Arrives Sealed and Signed', 'A case moves forward with a clean chain of custody'] : ['Defense Questions Evidence Log', 'A gap in a chain of custody'], hook: ok ? 't2c' : 't2g', hookO: { tr: q.tr } }; } },
  rivalry: { name: 'Rivalry', icon: '😎', n: 2, places: [[0, 'Patrol HQ'], [0, 'Patrol HQ']], labels: ['Pike wants a word', 'The promotion board'],
    can: (S, e) => !!S.graduated && (e.log || []).length >= 2, offer: 'Central, Officer Pike asks you to meet him at Patrol HQ. He says it\'s about the board.', plan: (S) => rivalPlan(S, rankFull(S.xp || 0).tier),
    run(H, q, n, hookQ, done) { const k = 'RIVALRY · PIKE · ' + n + ' OF 2', F = H.S.flags || {};
      const I = INCIDENT[q.inc] || INCIDENT.alarm, C = CONTEST[q.contest] || CONTEST.corporal;
      if (n === 1) return stage(H, k, [['pike', 'We\'re both up for ' + C + '. Same board, same Tuesday. May the best one win.'],
        F.helpedPike ? ['pike', 'You didn\'t write my report for me, back in the academy. I hated you for a week. Then I passed.'] : ['pike', 'I still remember who finished the academy ahead of me. I don\'t forget.'],
        ['choice', pick([{ t: '"Good luck, Pike. I mean it."', fx: () => { q.warm = (q.warm || 0) + 1; }, reply: [['pike', '...You do mean it. That\'s annoying.']] }, { t: '"May the best one win. It\'s me."', reply: [['pike', 'We\'ll see.']] }, { t: '"Want me to look at your board answers?"', fx: () => { q.coach = 1; }, reply: [['pike', 'Look at them? Sure. Write them? Don\'t you dare.']] }]), 'Pike waits']], null, 'r1', hookQ, () => done());
      return stage(H, k, [['narr', 'The board, for ' + C + '. ' + I.q],
        ['choice', pick([{ t: I.honest, fx: () => { q.warm = (q.warm || 0) + 1; q.honest = 1; }, reply: [['narr', 'The captain writes something down. In the hall, Pike looks at you for a long second.']] }, { t: I.cover, fx: () => { q.cover = 1; }, reply: [['narr', 'It isn\'t true, and the captain has the report that says so.']] }, { t: I.half, reply: [['narr', 'True, and only half of it. Pike hears it through the door.']] }]), 'The board']],
        qOf(H, 0, 'officer report policy'), null, hookQ, (r) => { q.out = !q.cover && q.honest && (q.warm || 0) >= 2 ? 'friend' : 'rival'; q.r2 = r; done(); }); },
    climax: (q) => { const fr = q.out === 'friend'; return { title: fr ? 'Corporals' : 'Still Keeping Score', kind: fr ? 'win' : 'cost', at: 'Patrol HQ', d: 0, sign: null, rows: [fr ? ['who', 'You both came out of the board ahead: the captain found room for two. Pike bought the coffee, and said your name first when he told the story.'] : ['who', 'Pike got ' + (CONTEST[q.contest] || CONTEST.corporal) + '. You didn\'t, this time. He keeps your name on his whiteboard, under "next."'], fr ? ['you', 'A rival who became a friend. He has your back on every call now.'] : ['mood', 'The squad room splits into two pools on every board. Castillo pretends not to see.']],
      who: { pike: fr ? 'friend' : 'rival' }, you: fr ? [q.contest === 'fto' ? 'Field Training Officer' : q.contest === 'unit' ? 'Took the Slot' : 'Corporal'] : [], hookO: { inc: q.inc, contest: q.contest }, flags: [fr ? 'arcPikeFriend' : 'arcPikeRival'], gz: [fr ? 'Two Academy Classmates Come Out Ahead' : 'Promotion Board Picks Its Officer', fr ? 'They say they did it together' : 'A rivalry that started at the academy'], hook: fr ? 'r2f' : 'r2r' }; } },
  festival: { name: 'Community event', icon: '🎉', n: 1, places: [[0, 'Founders Plaza']], labels: ['Founders Day: run the street'],
    can: (S, e) => !!S.graduated && ((S.stat || {}).shifts || 0) >= 12 && season().id === 'spring', offer: 'Central, Founders Day is on the plaza this afternoon. The sergeant wants a unit on foot in the crowd.',
    run(H, q, n, hookQ, done) { stage(H, 'COMMUNITY EVENT · FOUNDERS DAY', [['narr', 'Founders Plaza, packed. A brass band under the depot clock, five minutes slow. Delgado\'s line is forty people long.'],
      ['choice', pick([{ t: 'Walk the crowd and say hello', fx: () => { q.good = (q.good || 0) + 1; }, reply: [['narr', 'Handshakes, a kid\'s high five, Delgado waving a hot dog at you over the line.']] }, { t: 'Stand at the corner with your arms folded', reply: [['narr', 'People step around you. The questions go to the ice cream man.']] }]), 'The crowd'],
      ['narr', 'A girl, maybe six, is crying by the fountain. Nobody near her is looking for her.', { ks: { topic: 'lost', bridge: 1 } }],
      ['choice', pick([{ t: 'Kneel, ask her name, and have the band announce it', fx: () => { q.good = (q.good || 0) + 1; }, reply: [['narr', 'The trombone stops. "Will Maya\'s family come to the fountain?" Her mother is there in a minute.']] }, { t: 'Walk her to the car to wait', reply: [['narr', 'She cries harder. Her mother finds you twenty minutes later, frightened.']] }]), 'The lost kid'],
      ['narr', 'Two men by the beer tent, shoving. A circle is forming. Phones come out.', { ks: { topic: 'fight', bridge: 1 } }],
      ['choice', pick([{ t: 'Step in between, calm voice, separate them', fx: () => { q.good = (q.good || 0) + 1; }, reply: [['narr', 'You talk. They talk. One of them buys the other a lemonade, grudgingly.']] }, { t: 'Arrest both on the spot to make a point', fx: () => { q.tempt = 1; }, reply: [['narr', 'Two arrests for a shove, on video, on Founders Day. The band plays on, louder.']] }]), 'The fight']],
      qOf(H, 0, 'crowd'), null, hookQ, (r) => { q.out = (q.good || 0) + r >= 4 && !q.tempt ? 'tradition' : 'once'; done(); }); },
    climax: (q) => { const t = q.out === 'tradition'; return { title: t ? 'Every Year' : 'Founders Day', kind: t ? 'win' : 'cost', at: 'Founders Plaza', d: 0, sign: t ? ['FOUNDERS DAY', 'EVERY YEAR'] : null, rows: [t ? ['mood', 'Founders Day is a tradition now. The plaza committee asked for you by name for next year.'] : ['mood', 'Founders Day went fine. The committee isn\'t sure they\'ll do it again.'], ['who', 'Maya\'s mother sent a drawing to the substation: a police officer, a fountain, and a very large trombone.']],
      who: {}, you: t ? ['Ran Founders Day'] : [], flags: [t ? 'arcFoundersEvery' : 'arcFoundersOnce'], gz: [t ? 'Founders Day Will Be Back' : 'Founders Day Draws a Crowd', t ? 'Organizers say the street felt safe and friendly' : 'One scuffle, one lost child, one long hot dog line'], hook: t ? 'fdT' : 'fdO', trust: t ? 2 : 0 }; } },
  storm: { name: 'Disaster response', icon: '🌀', n: 2, places: [[2, 'Bayou Senior Apartments'], [2, 'Heron Point']], labels: ['The storm: who first?', 'The morning after'],
    can: (S, e) => !!S.graduated && (e.log || []).length >= 1 && (eventOfWeek().id === 'hurricane' || !!((S.spec || {}).seen || {}).hurricane), /* the seasons' hurricane: Hurricane Prep Week (events.js) or the night Iris came ashore (special.js) */ plan: stormPlan, where: (q) => (STORM[q.sc] || STORM.river).places,
    offer: (S) => { const T = STORM[stormPlan(S).sc]; return 'All units, Iris\'s back side is on us. ' + DISTRICTS[T.d].name + ' has the worst of it: ' + T.calls.split(';')[0].toLowerCase() + '. Every unit to ' + DISTRICTS[T.d].name + '.'; },
    run(H, q, n, hookQ, done) { const k = 'DISASTER RESPONSE · THE STORM · ' + n + ' OF 2';
      const T = STORM[q.sc] || STORM.river;
      if (n === 1) return stage(H, k, [['narr', 'Rain sideways. Three calls at once: ' + T.calls],
        ['choice', pick([{ t: T.senior, fx: () => { q.first = 'seniors'; }, reply: [['narr', T.saved]] }, { t: T.car, fx: () => { q.first = 'car'; }, reply: [['narr', 'The driver is on the roof, cold and fine. ' + T.who + ' waits.']] }, { t: 'Drive through the flooded street to save time', fx: () => { q.tempt = 1; }, reply: [['narr', 'Turn around, don\'t drown. The cruiser stalls in two feet of water and you wait for a tow like everyone else.']] }]), 'Who first?'],
        ['narr', 'The third call burns while you\'re on the other two. Fire is on it. You can\'t be everywhere. Nobody can.']], qOf(H, T.d, 'emergency vehicle priority'), 's1', hookQ, (r) => { q.r1 = r; done(); });
      return stage(H, k, [['narr', T.morning],
        ['choice', pick([{ t: T.keep[0], fx: () => { q.names = 1; }, reply: [['narr', T.keep[1]]] }, { t: T.road[0], fx: () => { q.road = 1; }, reply: [['narr', T.road[1]]] }]), 'What first?']], null, null, hookQ, () => { q.out = q.tempt ? 'hard' : q.first === 'seniors' ? 'kept' : 'cost'; done(); }); },
    climax: (q) => { const kept = q.out === 'kept', names = !!q.names, T = STORM[q.sc] || STORM.river; return { title: kept ? 'Ten Minutes' : 'The Night of the Storm', kind: kept ? 'cost' : 'tragedy', at: T.at, d: T.d, sign: [T.sign[0], names ? T.sign[1] : T.sign[2]],
      rows: [kept ? ['who', T.who + ' made it to safety with minutes to spare, and asked for your name.'] : ['who', T.who + ' waited two hours in the dark. In the hospital now, and going to be all right.'], ['place', T.lost],
        ['place', names ? T.keep[1] : T.road[1]]],
      who: { [q.sc === 'east' ? 'abernathy' : q.sc === 'yard' ? 'ferreira' : 'delacroix']: kept ? 'safe' : 'hospital' }, you: kept ? ['Stood the Storm'] : [], flags: [kept ? 'arcStormKept' : 'arcStormHard'], gz: ['After the Storm', T.gz + (kept ? ' counts its losses, and one close call' : ' counts its losses')], hook: names ? 'sm2n' : 'sm2r', hookO: { sc: q.sc } }; } },
  op: { name: 'Operation', icon: '🗂️', n: 3, places: OPS.backrow.places, labels: ['The briefing', 'Surveillance', 'The warrant'], plan: (S) => opPlan(S) || { fac: 'backrow' }, where: (q) => (OPS[q.fac] || OPS.backrow).places,
    can: (S, e) => !!opPlan(S), offer: (S) => { const O = OPS[(opPlan(S) || { fac: 'backrow' }).fac]; return DISTRICTS[O.d].name + ', the lieutenant is putting together an operation on ' + O.target + '. Briefing at ' + O.places[0][1] + '.'; },
    run(H, q, n, hookQ, done) { const O = OPS[q.fac] || OPS.backrow, k = 'OPERATION · ' + O.at.toUpperCase() + ' · ' + ['', 'BRIEFING', 'SURVEILLANCE', 'THE WARRANT'][n];
      if (n === 1) return stage(H, k, [['narr', O.places[0][1] + ', a map on an easel. The lieutenant wants a plan for ' + O.target + '.'],
        ['choice', pick([{ t: 'Watch the place two nights first, then write the warrant', fx: () => { q.plan = 'watch'; }, reply: [['narr', 'The lieutenant nods. Slower, and the warrant will hold.']] }, { t: 'Hit it tonight with what we have', fx: () => { q.plan = 'fast'; }, reply: [['narr', 'The lieutenant asks what judge signs a warrant on a hunch. Nobody answers.']] }]), 'The plan']], qOf(H, O.d, 'warrant probable cause'), 'o1', hookQ, (r) => { q.r1 = r; done(); });
      if (n === 2) return stage(H, k, [['narr', q.plan === 'watch' ? O.watch : 'With no plan to watch, you get one night at ' + O.places[1][1] + ', and the place knows something is coming.'],
        ['choice', pick([{ t: 'Log every face, plate and time', fx: () => { q.log = 1; }, reply: [['narr', 'Two nights, every coming and going on paper.']] }, { t: 'Walk over and take a closer look', fx: () => { q.burn = 1; }, reply: [['narr', 'A light comes on, somebody makes a phone call, and the place is very quiet the next night.']] }]), 'The watch']], null, 'o2', hookQ, () => done());
      return stage(H, k, [['narr', O.door],
        ['choice', pick([{ t: 'Announce, wait, then go in by the book', fx: () => { q.book = 1; }, reply: [['narr', '"Police, search warrant." A pause. The door opens from inside. Nobody runs.']] }, { t: 'Go in fast and loud before they know', fx: () => { q.loud = 1; }, reply: [['narr', 'Chaos, somebody out the back, and a defense attorney who will want to talk about the knock.']] }]), 'The door']], null, null, hookQ, () => { q.out = q.plan === 'watch' && q.log && !q.burn && q.book && q.r1 ? 'broken' : 'partial'; done(); }); },
    climax: (q) => { const b = q.out === 'broken', O = OPS[q.fac] || OPS.backrow, F = { backrow: 'The Back Row', linings: 'The Linings', kittredge: 'Kittredge Bay Partners', spool: 'The Spool Men', graycoats: 'The Gray Coats' }[q.fac] || 'The Back Row';
      return { title: b ? 'One Operation' : 'Most of It', kind: b ? 'win' : 'cost', at: O.at, d: O.d, sign: [O.sign[0], b ? O.sign[1] : O.sign[2]], rows: [b ? ['fac', F + ' broke in one operation: ' + O.seized + '.'] : ['fac', 'The place closed, but ' + O.ran + ' got away. ' + F + ' is down, not done.'], b ? ['you', 'The lieutenant asked if you\'d ever thought about the Detective Bureau.'] : ['mood', 'The next warrant in ' + DISTRICTS[O.d].name + ' will get a harder look from the judge.']],
      who: { ['op_' + (q.fac || 'backrow')]: b ? 'arrested' : 'gone' }, you: b ? ['Ran an Operation'] : [], flags: [b ? 'arcOpBroken' : 'arcOpPartial'], gz: [b ? F + ' Broken in Dawn Raid' : 'Raid at ' + O.at, b ? O.boss + ' arrested; the evidence seized' : 'Several suspects slip away'], fac: [[q.fac || 'backrow', b ? -3 : -1, b ? 'broken' : 'holding']], hook: b ? 'o3b' : 'o3p', hookO: { fac: q.fac } }; } } };
// a festival for every season (quests2s.js FEST): the same three beats as Founders Day, in its own place and words
function festQ(f, sid) { return { name: 'Community event', icon: '🎉', n: 1, places: [[f.d, f.at]], labels: [f.name + ': run the street'],
  can: (S) => !!S.graduated && ((S.stat || {}).shifts || 0) >= 12 && season().id === sid, offer: f.offer,
  run(H, q, n, hookQ, done) { stage(H, 'COMMUNITY EVENT · ' + f.name.toUpperCase(), [['narr', f.open],
    ['choice', pick([{ t: 'Walk the crowd and say hello', fx: () => { q.good = (q.good || 0) + 1; }, reply: [['narr', 'Handshakes, a kid\'s high five, somebody offering you a plate you have to say no to.']] }, { t: 'Stand at the corner with your arms folded', reply: [['narr', 'People step around you. The questions go to somebody else.']] }]), 'The crowd'],
    ['narr', f.lost, { ks: { topic: 'lost', bridge: 1 } }],
    ['choice', pick([{ t: f.find[0], fx: () => { q.good = (q.good || 0) + 1; }, reply: [['narr', f.find[1]]] }, { t: f.miss[0], reply: [['narr', f.miss[1]]] }]), 'The lost kid'],
    ['narr', f.fight, { ks: { topic: 'fight', bridge: 1 } }],
    ['choice', pick([{ t: f.calm[0], fx: () => { q.good = (q.good || 0) + 1; }, reply: [['narr', f.calm[1]]] }, { t: f.tempt[0], fx: () => { q.tempt = 1; }, reply: [['narr', f.tempt[1]]] }]), 'The argument']],
    qOf(H, f.d, 'crowd'), null, hookQ, (r) => { q.out = (q.good || 0) + r >= 4 && !q.tempt ? 'tradition' : 'once'; done(); }); },
  climax: (q) => { const t = q.out === 'tradition'; return { title: t ? 'Every Year' : f.name, kind: t ? 'win' : 'cost', at: f.at, d: f.d, sign: t ? f.sign : null, rows: [t ? ['mood', f.name + ' is a tradition now. The organizers asked for you by name for next year.'] : ['mood', f.name + ' went fine. The organizers aren\'t sure they\'ll ask for a unit on foot again.'], ['who', 'The family of the lost child sent a drawing to the substation: a police officer, a crowd, and somebody very small holding on.']],
    who: {}, you: t ? ['Ran ' + f.name] : [], flags: [t ? 'arcFest_' + sid : 'arcFestOnce_' + sid], gz: t ? f.gzT : f.gzO, hook: t ? f.hookT : f.hookO, trust: t ? 2 : 0 }; } }; }
['summer', 'hurricane', 'cold'].forEach((sid) => { Q2[FEST[sid].id] = festQ(FEST[sid], sid); });

// the full turning point for arcs.js from a quest's own short one
export function q2Climax(id, q) { const Q = Q2[id], c = Q.climax(q); return Object.assign({ id: 'q2:' + id, ev: Array.from({ length: Q.n }, (_, i) => 'q2:' + id + ':' + (i + 1)) /* every stage's hook is answered, even one left too long */, arc: Q.name + ' · ' + c.title, col: c.kind === 'win' ? '#4ade80' : c.kind === 'tragedy' ? '#94a3b8' : '#fde68a', br: q.out, brx: { k: q.out, sc: q.sc, tr: q.tr, fac: q.fac, inc: q.inc, contest: q.contest } /* the scenario rides along, so the hooks name it */, line: c.rows[0][1],
  place: c.sign ? [{ d: c.d, at: c.at, sign: c.sign[0], sub: c.sign[1], col: c.kind === 'win' ? '#4ade80' : '#fde68a' }] : [], fac: c.fac || [], radio: 'For the log: ' + Q.name.toLowerCase() + ' closed.' }, c, { gz: c.gz ? [c.gz[0], c.gz[1], c.rows[0][1]] : null }); }

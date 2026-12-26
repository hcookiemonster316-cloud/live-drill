// Walking up to a crew's people (STORYARCS.md section 3: "a faction's people act differently on the street"). The people
// facfolk.js stands on a crew's turf can be talked to: a short exchange on the shared conversation state (talkstate.js),
// said the way the crew stands (rising, risen, holding, split, broken, or an ally), what you've done to it (its front's
// turning points, or the Paper Trail's for ClearDocket), and in the crew's own voice: the Back Row's kids talk cars and
// bravado, the Linings count out loud the way Odessa drills them, Kittredge's blazers talk like a sales brochure, the
// Spool Men are working men who wave, the Gray Coats are polite in a way that frightens witnesses, ClearDocket's people
// talk contracts and Thursdays, the Co-op talks weather and nets, and the Porch Watch talks notebooks. Then one choice,
// inside policy:
//   ask how the block's been: a split crew or a broken one gives you a lead (its front's look-into-it on the map), an
//     ally (or ClearDocket, once it's fallen) gives you a rumor to follow; a crew on the rise tells you nothing
//   say the corner is watched: a crew still finding its feet drifts off for the night (its clock holds a shift); a risen
//     one tells you you'll see whose corner it is (a hook, cliff.js 'cw')
//   tell them to empty their pockets: no reason, no search; your sergeant says so on the air, and he won't talk to you
// A split crew's talker also tells you somebody is leaving (the same hook, paid by the front's turning point or on its
// own a few shifts on). Once a shift per crew. Loop: drive the city -> a word on the street -> a lead -> the front, the
// hooks and the rumors. Reads the factions (S.ever.fac) and the turning points (S.ever.log); writes only S.crewT (who
// you talked to, when), the front's hold (S.fronts[d].push) and the hooks ledger through arcs.js. Loaded on first talk.
import { FACTIONS } from './factions.js';
import { TURF } from './facfolk.js';

const pc = () => globalThis.__pc || {};
// each crew's voice: who talks, what they don't wear anymore; the first line by how the crew stands (two each, the shift
// picks); what they say back to each choice; and what you did to them (brk: you broke them or took the ground back; lost:
// they took the ground). 'at' names the turning point that counts as the deed when the crew has no front.
const CREW = {
  backrow: { who: 'Kid in a gray hoodie', look: 'hoodie',
    open: { rising: ['Nice car. Yours, I mean. We don\'t know anything about cars.', 'Sunglasses at night? It\'s a look, officer. Look it up.'],
      risen: ['You still driving that thing? We could get you something nicer. Kidding.', 'Whole lot\'s ours after dark. Ask the lot.'],
      holding: ['We\'re waiting on a ride. Rides take a while out here.', 'Nobody\'s buying cars tonight. Not that we would sell one.'],
      split: ['Keep walking past me like we\'re not talking. Danny\'s old crew watches this row.', 'Half of us got jobs. The other half think that\'s funny.'],
      broken: ['I don\'t wear the hoodie anymore. Hot out. That\'s all.', 'I park cars at the hospital now. Legally. With a little vest.'] },
    ask: { up: 'Block\'s fine. Every car\'s right where somebody left it. Mostly.', risen: 'Block\'s busy. You wouldn\'t understand the business.', quiet: 'Dead. Nobody\'s even trying doors. Come back when somebody is.' },
    lead: { split: 'Off the record? Go look at ', broken: 'Couple of the old guys still do it the old way. Go look at ' }, leave: 'Ask me in a few days. Somebody\'s getting out of the car business, and it isn\'t me.',
    watch: { off: 'Watched. Cool. We\'ll go sit at the bus stop like nice kids.', risen: 'Watched. Sure. Watch real close. You\'ll see whose row it is.' }, search: 'For what? I\'ve got a bus pass and gum.', bye: 'Later, officer. Lock your car.', again: 'We talked already. People are gonna think we\'re friends.',
    brk: 'You lit the back row. Nobody parks a car for us there anymore.', lost: 'That lot went dark again. Funny how fast.' },
  linings: { who: 'Woman with a lined bag', look: 'foil bags',
    open: { rising: ['One, two, three. Sorry. I count. Odessa says count everything.', 'Shopping. People shop. I count the aisles while I do it.'],
      risen: ['Six stores, two clerks. Odessa did the math. You should try it.', 'We count the cameras now. Four on the strip. Three work.'],
      holding: ['Nothing in the bag but receipts. Want to count them?', 'We\'re waiting on Odessa. She\'s counting something.'],
      split: ['Don\'t say my name. She counts who talks to cops too.', 'Half the strip quit. Odessa counted that out loud too. She didn\'t like the number.'],
      broken: ['I don\'t carry the foil bags anymore. Plain paper. Count it.', 'I stock shelves at the grocery now. I still count. It\'s the job now.'] },
    ask: { up: 'Same count as always. Nothing missing that anybody noticed.', risen: 'Block\'s great. Fewer clerks every week.', quiet: 'Quiet. Nobody\'s counting anything tonight but the register.' },
    lead: { split: 'One of us, quietly? Go look at ', broken: 'The ones still counting work out of one place. Go look at ' }, leave: 'Ask me again in a few days. Somebody\'s done counting for her, and it isn\'t me.',
    watch: { off: 'Watched. Fine. We\'ll count the stars tonight.', risen: 'Watched. Count your clerks, officer. You\'ll see whose strip it is.' }, search: 'For what? Count my receipts if you like. I\'ll wait.', bye: 'Night, officer. One, two, gone.', again: 'We talked already. I counted.',
    brk: 'You kept that pharmacy open. Half the strip knows your face now.', lost: 'Remember when the strip had two clerks for six stores? We do.' },
  kittredge: { who: 'Man in a navy blazer', look: 'blazer',
    open: { rising: ['Officer. Lovely evening for the waterfront. Have you seen the renderings?', 'We\'re just admiring the view. Views appreciate, you know.'],
      risen: ['The waterfront is turning a corner. You\'re standing on phase two.', 'Every slip on this dock will have a lobby soon. Imagine it.'],
      holding: ['We\'re waiting on a signature. Paperwork is a virtue.', 'Nothing to report. The market is patient.'],
      split: ['Don\'t smile at me. Head office reads the dock camera.', 'Half the partners moved their money upriver. Very quietly. I didn\'t.'],
      broken: ['No blazer tonight. Just a man looking at a river he can\'t buy.', 'I sell boat insurance now. Honest work. Lower margins.'] },
    ask: { up: 'Very well, thank you. Values are holding.', risen: 'Wonderful. Ask the co-op. Oh, wait.', quiet: 'Quiet. Nobody is buying, nobody is selling. Dreadful.' },
    lead: { split: 'Between us, and not for the minutes? Go look at ', broken: 'Some of the old partners still make offers. Go look at ' }, leave: 'Ask me again in a few days. One of the partners is cashing out, and it isn\'t me.',
    watch: { off: 'Watched. Understood. We\'ll take the evening off and revisit.', risen: 'Watched. Of course. You\'ll see whose waterfront it is.' }, search: 'For what? A business card? Take two.', bye: 'Good evening, officer. Do keep the brochure.', again: 'We\'ve met already this evening. I\'ll have my office call yours.',
    brk: 'The Co-op got a lawyer. Somebody told them how. I wonder who.', lost: 'Two more boats sold this month. Progress.' },
  spool: { who: 'Man in a copper jacket', look: 'copper jacket',
    open: { rising: ['Evening. We wave at everybody. Ask the watchman.', 'Just a working man in a work jacket, officer. Nice night for it.'],
      risen: ['The watchman waves back now. Funny how that works.', 'Whole yard knows our truck. Nobody writes the plate anymore.'],
      holding: ['Waiting on the truck. Truck\'s late. Trucks are like that.', 'Nobody\'s pulling wire tonight. Not that anybody does.'],
      split: ['Don\'t wave at me. Ormond counts who waves at cops.', 'Half the crew went back to the union hall. Ormond took it personal.'],
      broken: ['No copper jacket. Rain jacket. It rains, you know.', 'I strip wire at the scrap yard now. With a receipt. Every pound.'] },
    ask: { up: 'Same as always. Lights work. Mostly.', risen: 'Block\'s fine. Ask the crossing.', quiet: 'Quiet. Nobody\'s even near the boxes. Come back when somebody is.' },
    lead: { split: 'Between working men? Go look at ', broken: 'Couple of the old crew still run the truck. Go look at ' }, leave: 'Ask me again in a few days. Somebody\'s hanging up the jacket, and it isn\'t me.',
    watch: { off: 'Watched. Fair enough. We\'ll call it a night and wave from home.', risen: 'Watched. Sure. Watch the crossing at rush hour. You\'ll see whose wire it is.' }, search: 'For what? Lunch pail\'s empty. Look.', bye: 'Night, officer. We\'ll wave.', again: 'We talked already. I waved and everything.',
    brk: 'Locked boxes on every pole now. You know what a padlock costs a working man?', lost: 'The crossing went dark at rush hour. Not my fault. Not my wire.' },
  graycoats: { who: 'Man in a gray coat', look: 'gray coat',
    open: { rising: ['Good evening, officer. Lovely weather for a trial.', 'Just admiring the steps. So many people climb them. So few come back down sure.'],
      risen: ['Mr. Lisle sends his regards. He sends a lot of things.', 'Witnesses get so nervous. We find a lily helps.'],
      holding: ['We\'re waiting on a docket. Justice takes time.', 'Nothing in the coat but a pen. Nobody\'s buying flowers tonight.'],
      split: ['Please don\'t stand so close. Mr. Lisle reads faces.', 'Half of us stopped wearing gray. Mr. Lisle took it as an insult.'],
      broken: ['No coat tonight. It\'s a warm evening. Simply warm.', 'I clerk for a law office now. The witnesses I meet are happy to see me.'] },
    ask: { up: 'Peaceful. Witnesses come, witnesses go.', risen: 'Very well. Ask anyone who changed their mind.', quiet: 'Quiet. Not a single lily on these steps. Unusual.' },
    lead: { split: 'Since you ask so politely? Go look at ', broken: 'One or two still keep a florist on retainer. Go look at ' }, leave: 'Ask me again in a few days. Someone is retiring the gray coat, and it isn\'t me.',
    watch: { off: 'Watched. How civic. We\'ll take the evening off, then.', risen: 'Watched. Of course. Watch the witness chair. You\'ll see whose steps these are.' }, search: 'For what? A pen and a florist\'s card. Shall I spell it?', bye: 'Good evening, officer. Do take care on the steps.', again: 'We\'ve spoken already. Twice in one night looks like friendship.',
    brk: 'The witness stayed. People talk about it on these steps.', lost: 'Two witnesses changed their minds. Courthouses are stressful places.' },
  cleardocket: { who: 'Man in a ClearDocket polo', look: 'polo', at: 'saga:trail',
    open: { rising: ['Facilities. We\'re waiting on the truck. Thursday is our busy night.', 'Per the contract, officer, this dock is ours until four.'],
      risen: ['We scan eleven million pages a year. Some go missing. That\'s scale.', 'Mr. Vane says every box has a home. We just pick which.'],
      holding: ['Nothing on the dolly tonight. Inventory day.', 'We\'re waiting on paperwork. Ironic, I know.'],
      split: ['Don\'t write me down. Writing things down is how this started.', 'Half the night crew quit when they heard about the ledger.'],
      broken: ['No polo. The company folded. I drive for a bakery now.', 'I load bread at three in the morning now. It always comes back.'] },
    ask: { up: 'Fine. Boxes out, nothing back. The usual Thursday.', risen: 'Busy. You wouldn\'t believe the paperwork.', quiet: 'Quiet. No truck tonight. Ask Ms. Ada about the boxes. She knows where all of them are now.' },
    watch: { off: 'Watched. Noted. We\'ll load another night.', risen: 'Watched. Sure. You\'ll see whose dock it is.' }, search: 'For what? A clipboard and a dock schedule. Read it.', bye: 'Night, officer. Mind the loading lip.', again: 'We talked already. It\'s in my log.',
    brk: 'Eleven hundred and forty boxes went home. Somebody wrote it all down. Not me.', lost: '' }
};
const ALLY = { coop: { who: 'Co-op fisherman', open: ['Officer. The nets are in, the slips are paid. That\'s a good day on this dock.', 'You again. Hal says you\'re the one who asks before you look.'], brk: 'Since the blazers pulled out, my boat\'s the only thing I owe on.',
    ask: 'Funny you ask. There\'s talk on the dock. Somebody you should hear it from.', thank: 'Somebody has to keep an eye out. Wind\'s coming round, too.', bye: 'Fair winds, officer. Mind the wet boards.', again: 'Twice in one tide? Go on, the river needs you more than I do.' },
  porch: { who: 'Porch Watch neighbor', open: ['There you are. Ruth says you actually read what we write down.', 'Evening, officer. The notebook\'s been busy. Want to hear it?'], brk: 'The lot\'s lit now. Ruth sits out past nine. She hasn\'t done that in years.',
    ask: 'Funny you ask. Somebody\'s been sitting in a car on our street. Ruth wrote it down.', thank: 'Somebody has to. You\'re the one who reads it, though.', bye: 'You too. Mind the curb.', again: 'Twice in one shift? Go on, the block needs you more than I do.' } };
// what you see before they say anything, by how the crew stands
const READ = { rising: 'Two of them, easy, watching the street like they own the view.', risen: 'Three of them now, and a lookout on the corner. They don\'t move when you walk up.', holding: 'They keep checking the street. Waiting on somebody who hasn\'t come.',
  split: 'Their backs are to each other. One keeps glancing at the other.', broken: 'Plain clothes, nowhere to be. This one used to stand here in the {look}.' };

export const VOICES = { CREW, ALLY }; /* tests read every crew's lines */
export function talk(s, FAC, H0, done) { const P = pc(), S = P.S, F = FACTIONS[s.id], ally = !!F.ally, st = ally ? 'ally' : FAC.of(s.id).st, sh = H0.shiftNo ? H0.shiftNo() : 0, T = (S.crewT = S.crewT || {}), C = CREW[s.id], A = ALLY[s.id];
  if (!ally && !C) return;
  const plain = s.k === 'w', name = plain ? 'Man with a coffee' : ally ? A.who : C.who, me = P.sayAs('crew_' + s.id + (plain ? 'p' : ''), { name, icon: F.icon, role: plain ? 'Used to stand with ' + F.name : ally ? F.name : 'One of ' + F.name });
  const ts = { kind: 'crew', place: TURF[s.id], mood: st, cast: { [me]: { name, want: ally ? 'to be listened to' : F.want, fear: F.fear, hides: ally ? '' : 'who runs it' } }, known: ['crew:' + s.id] }, kick = (F.name + ' · ' + TURF[s.id]).toUpperCase();
  if (T[s.id] === sh) { P.dialogue([[me, ally ? A.again : C.again, { ks: { topic: 'again' } }]], done, { kicker: kick, ts }); return; }
  T[s.id] = sh; if (H0.saveS) H0.saveS();
  const log = ((S.ever || {}).log || []).map((x) => x.id), fr = F.front != null, d = fr ? F.front : F.d, did = (k) => (fr ? log.indexOf('front' + d + k) >= 0 : k === 'brk' && C && C.at && log.indexOf(C.at) >= 0);
  const pick2 = (a) => a[(sh + s.id.length) % a.length];
  const L = [[me, ally ? pick2(A.open) : pick2(C.open[st] || C.open.rising), { ks: { topic: 'block', learn: 'crew:met' } }]];
  if (!ally) L.push(['@think', (READ[st] || READ.rising).replace('{look}', C.look)]);
  const deed = ally ? (did('brk') || did('back') ? A.brk : null) : did('lost') ? C.lost : did('brk') || did('back') ? C.brk : null; if (deed) L.push([me, deed, { ks: { topic: 'block' } }]);
  const opts = [{ t: '"How has the block been?"', key: 'ask', fx: () => { pick = 'ask'; } }];
  if (ally) opts.push({ t: '"Thanks for keeping an eye out."', key: 'thank', fx: () => { pick = 'thank'; } });
  else if (st !== 'split' && st !== 'broken') opts.push({ t: '"Just so you know, this corner is watched."', key: 'watch', fx: () => { pick = 'watch'; } }, { t: '"Empty your pockets for me."', key: 'search', fx: () => { pick = 'search'; } });
  opts.push({ t: '"Have a good night."', key: 'bye', fx: () => { pick = 'bye'; } });
  let pick = null; L.push(['choice', opts, name]);
  P.dialogue(L, () => after(), { kicker: kick, ts });
  function after() { const R = [], H = P.UC || {}, FR = H.FR, AR = H.AR, rep = (t, k) => R.push([me, t, { ks: { reply: k } }]), rumor = () => R.push(['fx', () => { try { if (P.RUM && P.RUM.hear(true) && P.award) P.award(15, 'a word on the street'); } catch (e) {} }]);
    if (pick === 'ask') {
      if (ally) { rep(A.ask, 'ask'); rumor(); }
      else if (!fr) { /* a crew with no front of its own (ClearDocket): once it has fallen, its people point you to the story that's left */ if (st === 'broken' || st === 'split') { rep(C.ask.quiet, 'ask'); rumor(); } else rep(st === 'risen' ? C.ask.risen : C.ask.up, 'ask'); }
      else if (st === 'split' || st === 'broken') { const Pt = FR && FR.lead ? FR.lead(d) : null;
        if (Pt) { rep(C.lead[st] + Pt.look.toLowerCase() + '.', 'ask'); R.push(['@think', 'A lead. It\'s on the map.']); R.push(['fx', () => { if (P.award) P.award(15, 'a word on the street'); }]); }
        else rep(C.ask.quiet, 'ask');
        if (st === 'split' && AR && AR.hooks) { const q = AR.hooks.open('cw', { d, k: 'split', name: F.name, at: TURF[s.id] }); if (q) R.push([me, C.leave]); } }
      else rep(st === 'risen' ? C.ask.risen : C.ask.up, 'ask'); }
    else if (pick === 'watch') {
      if (st === 'risen') { rep(C.watch.risen, 'watch'); if (fr && AR && AR.hooks) AR.hooks.open('cw', { d, k: 'risen', name: F.name, at: TURF[s.id] }); }
      else { rep(C.watch.off, 'watch'); R.push(['@think', 'They drift off the corner. Whatever they had planned, it waits a shift.']);
        R.push(['fx', () => { const c = fr ? (S.fronts || {})[d] : null; if (c) c.push = sh; (S.crewOff = S.crewOff || {})[s.id] = sh; if (H0.saveS) H0.saveS(); if (P.award) P.award(10, 'a corner watched'); }]); } }
    else if (pick === 'search') { rep(C.search, 'search'); R.push(['castillo', '(over the radio) Standing on a sidewalk isn\'t a reason. You need one before you touch anybody.']); R.push(['@think', 'No reason, no search. And now they won\'t say a word to me.']); }
    else if (pick === 'thank') { rep(A.thank, 'thank'); R.push(['fx', () => { if (P.award) P.award(10, 'kept in touch'); }]); }
    else rep(ally ? A.bye : C.bye, 'bye');
    P.dialogue(R, done || (() => {}), { kicker: kick, ts }); }
}

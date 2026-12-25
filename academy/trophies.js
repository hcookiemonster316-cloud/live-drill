// The trophy list (moved out of game.js, 2026-12-20, to give it room under its 1.1 MB source budget; no change in what
// any trophy asks or when it unlocks). Each row: id, name, how to earn it, tier (b/s/g/p), and the test that game.js's
// trophyCheck runs a quarter of the list at a time. The host passes the live state and the few game values a test reads.
// Loop: your career grows. Reads the save (stats, flags, gear, items) and the city; feeds the trophy toast and journal.
import { CHAPTER } from './fadata.js';
import { DISTRICTS } from './data.js';
import { LORE, SIDE } from './story.js';
import { SLOTS, itemById } from './items.js';
export function trophyList(H) {
  const S = H.S, st = H.st, flagN = H.flagN;
  const TROPHIES = [
    ['first', 'First Call', 'Clear your first call.', 'b', () => S.calls >= 1],
    ['calls25', 'Working the Beat', 'Clear 25 calls.', 's', () => S.calls >= 25],
    ['calls100', 'Seasoned', 'Clear 100 calls.', 'g', () => S.calls >= 100],
    ['stripes', 'Stripes', 'Reach Squad Leader 4.', 'b', () => S.xp >= 200],
    ['guide', 'Guide', 'Reach the rank of Guide.', 's', () => S.xp >= 2000],
    ['graduate', 'Graduate', 'Reach the rank of Graduate.', 'g', () => S.xp >= 9000],
    ['ch0', 'First Watch', 'Finish Chapter 1.', 'b', () => S.lore.ch0],
    ['ch1', 'Where the Car Came From', 'Finish Chapter 2.', 'b', () => S.lore.ch1],
    ['ch2', 'Everything Has a Serial Number', 'Finish Chapter 3.', 's', () => S.lore.ch2],
    ['ch3', 'Clear Every Corner', 'Finish Chapter 4.', 's', () => S.lore.ch3],
    ['ch4', 'By the Book', 'Finish the main story.', 'g', () => S.lore.ch4],
    ['side1', 'Off the Beaten Path', 'Close a side case.', 'b', () => SIDE.some(H.sideClosed)],
    ['sideall', 'Case Load', 'Close every side case.', 'g', () => SIDE.every(H.sideClosed)],
    ['honest', 'Honest Lunch', 'Pay for the hot dog.', 'b', () => S.flags.paidDelgado],
    ['notforsale', 'Not for Sale', 'Refuse to hear out Lassiter\'s offer.', 's', () => S.flags.firmArrest],
    ['custody', 'Chain of Custody', 'Hold the stolen TV as evidence.', 's', () => S.flags.heldEvidence],
    ['casemaker', 'Case Maker', 'Answer every question in the Lassiter file from your own records.', 'g', () => S.cfile && S.cfile.done],
    ['cat', 'Cat Whisperer', 'Earn Exhibit A\'s respect.', 'b', () => S.flags.catPatient],
    ['payforward', 'Pay It Forward', 'Teach Pike instead of doing his work.', 's', () => S.flags.helpedPike],
    ['time', 'Time Keeper', 'Decide the fate of the depot clock.', 'b', () => S.flags.clockFixed || S.flags.clockSlow],
    ['lemon', 'Lemon Bars', 'Help Grandma Ruth start a neighborhood watch.', 'b', () => S.flags.ruthWatch],
    ['drived', 'Driver\'s Ed', 'Set up practice for Kiara.', 'b', () => S.flags.tashaHelp],
    ['allaboard', 'All Aboard', 'Send the 1924 whistle to the depot.', 'b', () => S.flags.whistleMuseum],
    ['pillar', 'Pillar of the Community', 'Become friends with 5 regulars.', 's', () => Object.keys(S.npc || {}).filter((k) => S.npc[k] >= 3).length >= 5],
    ['offmap', 'Off the Map', 'Find 5 secret spots.', 's', () => Object.keys(S.found || {}).length >= 5],
    ['kitted', 'Fully Kitted', 'Collect 15 different items.', 's', () => Object.keys(S.items || {}).length >= 15],
    ['citywide', 'City Wide', 'Unlock all five districts.', 's', () => S.unlocked.length >= 5],
    ['carto', 'Cartographer', 'Explore half of a district.', 's', () => !H.inside && H.exTotal > 1 && H.exCount / H.exTotal >= .5],
    // the investigation's end (mech-j: lineup.js, casechain.js): the case count and a fair array
    ['sixfaces', 'Six Faces', 'Run a fair, blind photo lineup.', 'b', () => st('lineupFair') >= 1], ['closed1', 'Case Closed', 'Close a case all the way to the stamp.', 'b', () => (S.closed | 0) >= 1], ['closed5', 'Shoe Leather', 'Close five cases.', 's', () => (S.closed | 0) >= 5]
  ];
  TROPHIES.push(
    ['p1', 'Hot Call', 'Clear a priority 1 call.', 'b', () => st('p1') >= 1],
    ['p1x10', 'Lights and Sirens', 'Clear 10 priority 1 calls.', 's', () => st('p1') >= 10],
    ['p1x50', 'First In', 'Clear 50 priority 1 calls.', 'g', () => st('p1') >= 50],
    ['p3x20', 'The Unglamorous Work', 'Clear 20 routine calls.', 's', () => st('p3') >= 20],
    ['calls250', 'Two Hundred Fifty', 'Clear 250 calls.', 'g', () => S.calls >= 250],
    ['night10', 'Creature of the Night', 'Clear 10 calls after dark.', 's', () => st('nightCalls') >= 10],
    ['right50', 'Studied', 'Answer 50 questions right.', 'b', () => st('right') >= 50],
    ['right250', 'Book Smart', 'Answer 250 questions right.', 's', () => st('right') >= 250],
    ['right1000', 'Walking Textbook', 'Answer 1,000 questions right.', 'g', () => st('right') >= 1000],
    ['streak10', 'On Fire', 'Hit a 10-answer streak.', 's', () => (S.bestCombo || 0) >= 10],
    ['streak25', 'Unstoppable', 'Hit a 25-answer streak.', 'g', () => (S.bestCombo || 0) >= 25],
    ['sl1', 'Squad Leader 1', 'Reach Squad Leader 1.', 's', () => S.xp >= 1200],
    ['vp', 'Vice President', 'Reach the rank of Vice President.', 's', () => S.xp >= 3000],
    ['statecert', 'State Certified', 'Reach the rank of State Certified.', 'g', () => S.xp >= 7200],
    ['shift1', 'End of Watch', 'Finish a full shift.', 'b', () => st('shifts') >= 1],
    ['shift10', 'Ten Shifts In', 'Finish 10 shifts.', 's', () => st('shifts') >= 10],
    ['gradeS', 'S-Rank Shift', 'Earn an S grade on a shift report.', 's', () => st('gradeS') >= 1],
    ['gradeS5', 'Model Cadet', 'Earn five S grades.', 'g', () => st('gradeS') >= 5],
    ['allshifts', 'Around the Clock', 'Finish a Day, a Midshift and a Night shift.', 's', () => st('shift_day') && st('shift_mid') && st('shift_night')],
    ['indoors', 'Knock Knock', 'Step inside 25 buildings.', 'b', () => st('inside') >= 25],
    ['places30', 'Regular Customer', 'Visit 30 different buildings.', 's', () => Object.keys(S.inside || {}).length >= 30],
    ['disc50', 'Tour Guide', 'Discover 50 places.', 's', () => Object.keys(S.disc || {}).length >= 50],
    ['disc200', 'Knows Every Street', 'Discover 200 places.', 'g', () => Object.keys(S.disc || {}).length >= 200],
    ['secrets15', 'Urban Legend', 'Find 15 secret spots.', 'g', () => Object.keys(S.found || {}).length >= 15],
    ['boat', 'Sea Legs', 'Take out the patrol boat.', 'b', () => st('boat') >= 1],
    ['code3', 'Code 3', 'Run Code 3 to a call.', 'b', () => st('ab_code3') >= 1],
    ['helped10', 'Good Neighbor', 'Help regulars 10 times.', 'b', () => st('helped') >= 10],
    ['bestie', 'Best Friends', 'Max out a friendship with a regular.', 's', () => Object.keys(S.npc || {}).some((k) => S.npc[k] >= 6)],
    ['bestie5', 'Everybody Knows Your Name', 'Max out five friendships.', 'g', () => Object.keys(S.npc || {}).filter((k) => S.npc[k] >= 6).length >= 5],
    ['items40', 'Supply Closet', 'Collect 40 different items.', 's', () => Object.keys(S.items || {}).length >= 40],
    ['items80', 'Quartermaster', 'Collect 80 different items.', 'g', () => Object.keys(S.items || {}).length >= 80],
    ['legend', 'Academy Legend', 'Find a Rank V item.', 's', () => Object.keys(S.items || {}).some((id) => (itemById(id) || {}).r === 'l')],
    ['boots', 'Birds Think They Are Lakes', 'Find the Unnaturally Shiny Boots.', 'g', () => (S.items || {}).boots],
    ['dingle', 'Dingle Dingle', 'Find whatever a Dingle Dingle is.', 'g', () => (S.items || {}).dingle],
    ['fullkit', 'Squared Away', 'Fill all five equipment slots.', 's', () => SLOTS.every((sl) => (S.gear || {})[sl.id])],
    ['snack', 'Snack Break', 'Use 10 consumables.', 'b', () => st('used') >= 10],
    ['photo', 'Say Cheese', 'Take a photo in photo mode.', 'b', () => st('photos') >= 1],
    ['photo20', 'Department Photographer', 'Take 20 photos.', 's', () => st('photos') >= 20],
    ['choices10', 'Consequences', 'Make 10 story choices.', 's', () => flagN() >= 10],
    ['seen', 'Plan First', 'Stop Pike and make a plan at the motel.', 'b', () => S.flags.plannedMotel],
    ['report', 'Write It Down', 'Write up the threat Rosa reported.', 'b', () => S.flags.reportedThreat],
    ['witness', 'Two Signatures', 'Inventory found property with a witness.', 'b', () => S.flags.walletWitness],
    ['perimeter', 'Contain, Then Search', 'Hold the perimeter at North Spur Yard.', 'b', () => S.flags.whistlePlan],
    ['allunits', 'Cross-Trained', 'Serve with three different specialty units.', 's', () => Object.keys(S.unitsUsed || {}).length >= 3],
    // multiplayer
    ['squadup', 'Squad Up', 'Create or join a squad.', 'b', () => st('squadMade') + st('squadJoin') >= 1],
    ['leader', 'Natural Leader', 'Create a squad.', 'b', () => st('squadMade') >= 1],
    ['fullsquad', 'Full Strength', 'Be in a squad with four cadets.', 's', () => H.COMMS.squad && Object.keys(H.COMMS.squad.m || {}).length >= 4],
    ['sqbonus', 'Better Together', 'Earn 500 RP from the squad bonus.', 's', () => st('sqRP') >= 500],
    ['sqbonus5k', 'Band of Cadets', 'Earn 5,000 RP from the squad bonus.', 'g', () => st('sqRP') >= 5000],
    ['assist', 'Backup Is Here', 'Back up another cadet.', 'b', () => st('assists') >= 1],
    ['assist25', 'Always Has Your Back', 'Back up other cadets 25 times.', 'g', () => st('assists') >= 25],
    ['sqassist', 'Squad Cover', 'Back up a squadmate.', 's', () => st('sqAssist') >= 1],
    ['rally', 'Rally Point', 'Rally your squad.', 'b', () => st('sqRally') >= 1],
    ['city', 'Citywide', 'Post on the City channel.', 'b', () => st('city') >= 1],
    ['dm', 'Direct Line', 'Send a direct message.', 'b', () => st('dm') >= 1],
    ['recruiter', 'Recruiter', 'Send 5 squad invites.', 's', () => st('invites') >= 5],
    ['wave', 'Friendly Wave', 'Wave at another cadet.', 'b', () => st('waves') >= 1],
    ['squadchat', 'Squad Chatter', 'Send 25 squad messages.', 's', () => st('sqMsg') >= 25]
  );
  TROPHIES.push(['fact1', 'Know This', 'Complete your first fact.', 'b', () => Object.keys(S.facts || {}).length >= 1], ['fact100', 'Fact Finder', 'Complete 100 facts.', 's', () => Object.keys(S.facts || {}).length >= 100], ['factall', 'Every Fact in the Chapter', 'Complete all 558 facts.', 'g', () => Object.keys(S.facts || {}).length >= 558], ['final1', 'Transfer Orders', 'Pass a District Final Call.', 's', () => st('finals') >= 1], ['exam', 'Graduate', 'Pass the ' + CHAPTER.exam + '.', 'g', () => !!S.graduated]);
  TROPHIES.push(...H.secrets);
  TROPHIES.push(['callS1', 'Textbook', 'Earn an S rank on a call debrief.', 'b', () => st('callS') >= 1], ['callS10', 'By the Book, Every Time', 'Earn 10 S ranks on calls.', 'g', () => st('callS') >= 10], ['coop1', 'Contact and Cover', 'Handle a co-op training call the right way with another cadet.', 's', () => st('coopGood') >= 1], ['caseSet', 'Case Closed', 'Complete a district\'s case file set.', 'g', () => st('caseSet') >= 1], ['season10', 'Halfway There', 'Reach tier 10 on the Academy Season.', 's', () => S.season && S.season.xp >= 4000], ['friends10', 'Ten Friends Deep', 'Become friends with 10 regulars.', 's', () => Object.keys(S.npc || {}).filter((k) => S.npc[k] >= 3).length >= 10]);
  TROPHIES.push(['lore1', 'Local History', 'Discover a piece of lore out in the city.', 'b', () => LORE.some((e) => e.when.slice(0, 6) === 'visit:' && S.lore[e.id])], ['lore20', 'Town Historian', 'Discover 20 lore entries.', 's', () => LORE.filter((e) => S.lore[e.id]).length >= 20], ['loreall', 'Keeper of Port Meridian', 'Discover every lore entry.', 'g', () => LORE.every((e) => S.lore[e.id])], ['side10d', 'Neighborhood Fixture', 'Close all ten side cases in one district.', 's', () => DISTRICTS.some((D) => SIDE.filter((q) => q.d === D.id).every(H.sideClosed))], ['side25', 'Busy Beat', 'Close 25 side cases.', 's', () => SIDE.filter(H.sideClosed).length >= 25]);
  TROPHIES.push(['mg1', 'Rec Room Regular', 'Play a mini game.', 'b', () => st('mg') >= 1], ['mgwin', 'Class Champion', 'Win a multiplayer mini game against other cadets.', 's', () => st('mgwin') >= 1], ['mgall', 'Well-Rounded', 'Play every Rec Room game.', 's', () => ['bowl', 'relay', 'bolo', 'run', 'gauntlet', 'spot', 'dispatch', 'squad'].every((g) => st('mg_' + g) >= 1)], ['mgace', 'Fact Bowl Ace', 'Score 5,600 or more in Fact Bowl.', 'g', () => st('mgbowlace') >= 1], ['mg10', 'Reigning Champ', 'Win 10 multiplayer mini games.', 'g', () => st('mgwin') >= 10]);
  TROPHIES.push(['ops1', 'Out There', 'Finish your first patrol activity.', 'b', () => st('ops') >= 1], ['stop5', 'Eyes on the Road', 'Make five traffic stops you spotted yourself.', 's', () => st('selfStops') >= 5], ['opsClean', 'Clean Patrol', 'Finish ten patrol activities with no unsafe choices.', 'g', () => st('opsClean') >= 10], ['opsAll', 'A Little of Everything', 'Do a traffic stop, a welfare check, a warrant, a transport and a business check.', 's', () => ['traffic', 'welfare', 'warrant', 'transport', 'business'].every((k) => st('ops_' + k) >= 1)]);
  TROPHIES.push(['de1', 'Talked Down', 'Resolve a tense call with words alone.', 'b', () => st('deescWin') >= 1], ['de10', 'Voice of Calm', 'Talk down ten tense calls.', 's', () => st('deescWin') >= 10]);
  TROPHIES.push(['self1', 'Proactive', 'Do your first self-initiated activity.', 'b', () => st('self') >= 1], ['self25', 'Nobody Had to Call', 'Complete 25 self-initiated activities.', 's', () => st('self') >= 25], ['stop1', 'Lights On', 'Make a traffic stop.', 'b', () => st('stops') >= 1], ['stopA', 'Textbook Stop', 'Earn an A on a traffic stop.', 's', () => st('stopA') >= 1], ['stop10', 'Traffic Unit Material', 'Make 10 traffic stops.', 'g', () => st('stops') >= 10], ['decal', 'Custom Cruiser', 'Put a decal on your patrol car.', 'b', () => st('decal') >= 1], ['kidfound', 'Right Where You Left Him', 'Reunite a lost child with family.', 's', () => st('self_kid') >= 1]);
  TROPHIES.push(['off1', 'Off the Clock', 'Go off duty and do something fun.', 'b', () => st('meals') + st('games') + st('skate') + st('fish') >= 1], ['fish10', 'Hooked', 'Catch 10 fish.', 's', () => st('fish') >= 10], ['mossback', 'Old Mossback', 'Land a legendary fish.', 'g', () => st('fishLegend') >= 1], ['skate5', 'Officer Kickflip', 'Land all five tricks with Dez.', 's', () => st('skate5') >= 1], ['ride3', 'Seen It From Every Seat', 'Do all three ride-alongs.', 's', () => st('ride_sam') && st('ride_hal') && st('ride_earl')], ['home1', 'Keys in Hand', 'Get a place of your own.', 's', () => st('homes') >= 1], ['arc1', 'Real Friends', 'Finish a friendship story.', 's', () => st('arcs') >= 1], ['arc10', 'Ten Stories Seen Through', 'Finish all ten friendship stories.', 'g', () => st('arcs') >= 10], ['gators', 'Believe in the Gators', 'See the Gators win at River Stadium.', 'b', () => st('gatorwin') >= 1]);
  TROPHIES.push(['pt1', 'Hooah', 'Finish a PT workout.', 'b', () => st('pt') >= 1], ['ptex', 'Excellent Across the Board', 'Score Excellent on a weekly PT test.', 'g', () => st('ptex') >= 1], ['insp1', 'Inspection Ready', 'Stand a uniform inspection.', 'b', () => st('insp') >= 1], ['inspP', 'Outstanding', 'Pass inspection with every item perfect.', 's', () => st('inspPerfect') >= 1], ['lb1', 'Know Where You Stand', 'Check the class standing.', 'b', () => st('standing') >= 1]);
  TROPHIES.push(['squad1', 'Sim Round Squad', 'Finish a squad scenario.', 'b', () => st('mg_squad') >= 1], ['squadwin', 'Mission Success', 'Finish a squad scenario at 80% or better.', 's', () => st('squadwin') >= 1], ['gaunt', 'Last One Standing', 'Play the Trivia Gauntlet.', 'b', () => st('mg_gauntlet') >= 1]);
  TROPHIES.push(['ev1', 'Community Event', 'Help out at a city event.', 'b', () => st('evtasks') >= 1], ['evgoal', 'All Hands', 'Be part of a city event that reached its goal.', 's', () => st('evgoal') >= 1], ['patch5', 'Patch Collector', 'Find 5 department patches.', 'b', () => st('patches') >= 5], ['patch25', 'Department Historian', 'Find all 25 department patches.', 'g', () => st('patches') >= 25], ['pigeon30', 'Census Taker', 'Count all 30 pigeon flocks for Sgt. Pruitt.', 's', () => Object.keys(S.pigeons || {}).length >= 30], ['album10', 'Shutterbug', 'Photograph 10 landmarks.', 's', () => Object.keys(S.album || {}).length >= 10], ['storm1', 'Weathered It', 'Work a shift through a tropical storm.', 's', () => st('stormShift') >= 1]);
  TROPHIES.push(['daily1', 'Daily Grind', 'Finish a daily challenge.', 'b', () => st('daily') >= 1], ['daily3', 'Clean Sweep', 'Finish all three daily challenges in one day.', 's', () => st('daily3') >= 1], ['moto', 'Motor Unit', 'Ride the police motorcycle.', 's', () => st('ride_moto') >= 1], ['bikecop', 'Pedal Patrol', 'Ride the patrol bicycle.', 's', () => st('ride_bike') >= 1], ['judge2', 'Judge II', 'Ride with the mounted unit.', 'g', () => st('ride_horse') >= 1], ['evgear', 'Dressed for the Occasion', 'Earn a city event outfit.', 's', () => st('evgear') >= 1], ['trustmap', 'Know Your Beat', 'Open the community trust map.', 'b', () => st('trustMap') >= 1]);
  TROPHIES.push(['plat', 'Port Meridian\'s Finest', 'Earn every other trophy.', 'p', () => TROPHIES.every((t) => t[0] === 'plat' || (S.trophies || {})[t[0]])]);
  return TROPHIES;
}

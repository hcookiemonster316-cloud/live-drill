// The Quiet Fire: one of the four main stories (tale.js). Small fires on lots nobody wants, then a vacant unit on
// Maple Court, next door to Grandma Ruth. Somebody is turning a neighborhood into "blight" one fire at a time, so a
// developer can buy it cheap and rezone it. Three people make it work: Boone Tackett sets the fires, Deputy Fire
// Inspector Owen Shaw signs them off as wiring, and Celeste Varga pays for both.
//
// What you choose carries: the kid the crowd wants arrested (Dez), the promise you make a scared mechanic (Earl), how
// you treat an inspector who made one bad choice (Shaw), whether you open a storage unit without a warrant, and whether
// you run into a burning warehouse. Three endings, and the people at your graduation remember which one you earned.
//
// Same five districts and lessons as every story. Loop: the story (take the case, choose, the city remembers); feeds the
// rival on your beat (lassiter.js engine), the case file, the regulars' memory and the side cases that carry its clues.
const Q = (s) => s; // lines are plain strings; kept as a hook for the voice checks

export const TITLE = 'The Quiet Fire';

export const CAST = {
  varga: { name: 'Celeste Varga', role: 'Varga Holdings', icon: '\u{1f3d7}️', look: { shirt: '#f5f0e6', pants: '#3f3a36', plain: true, hat: 'none', hair: '#1c1917' }, skin: '#d9a77c', sex: 'f',
    bio: 'Builds townhomes on lots nobody wanted. Funds the Eastside youth league. Remembers every name. Her father\'s hardware store burned in 1979 and nobody rebuilt it.' },
  shaw: { name: 'Owen Shaw', role: 'Deputy Fire Inspector', icon: '\u{1f9ef}', look: { shirt: '#e5e7eb', pants: '#1e293b', hat: 'cap', hatCol: '#7f1d1d', patch: '#b91c1c' }, skin: '#e8b98f', sex: 'm',
    bio: 'Nineteen years with the fire marshal. A boat he can\'t afford at the marina, and a daughter starting college in the fall.' },
  boone: { name: 'Boone Tackett', role: 'Property manager, Varga Holdings', icon: '\u{1f511}', look: { shirt: '#57534e', pants: '#292524', hat: 'cap', hatCol: '#1c1917' }, skin: '#c98e62', sex: 'm', build: 'heavy',
    bio: 'Carries forty keys on one ring. Drives a white work truck with a logo somebody scraped off.' }
};

export const LORE_OUT = ['graysedan', 'lassiter'];
export const LORE = [
  { id: 'fire79', title: 'The Fires of 1979', when: 'ch2', text: 'In 1979 eleven buildings burned along the river blocks in one summer. The fire marshal called most of them electrical. By 1981 the blocks were a parking garage and a bank. Miss Pearl kept the newspaper clippings in a shoebox.' },
  { id: 'varga', title: 'Varga Holdings', when: 'ch3', text: 'Celeste Varga\'s company owns nothing in a neighborhood until a neighborhood is declared blighted. Then it owns everything. The rezoning request for Maple Court needed three "blighting incidents." It listed four.' }
];

// ---------- the chapters ----------
export const CHAPTERS = [
  { d: 0, title: 'Smoke Downtown', sub: 'Central District · Unit 1–2 · Inspection and Observation', steps: [
    { at: 'Patrol HQ', inside: true, goal: 'Report to Sgt. Castillo inside Patrol HQ', who: 'castillo', say: [
      ['castillo', 'You\'re my new cadet. Sergeant Castillo. Sit, but don\'t get comfortable.'],
      ['narr', 'She slides a printout across the desk without looking at it. Three addresses, three dates, three small fires.'],
      ['castillo', 'Dumpster behind the Night Owl. A shed on Palmetto Row. A car on a lot nobody\'s parked on in a year.'],
      ['castillo', 'Fire department calls them nuisance fires. Kids, cigarettes, bad luck.'],
      ['@think', 'She circled all three. Nobody circles bad luck.'],
      ['castillo', 'Before you go look at anything, show me you know how to look.']], quiz: { les: 0, n: 2 },
      after: [['castillo', 'Good. Start at the diner. Dot sees everything that happens on that block, and she tells you half.']] },
    { at: 'Night Owl Diner', inside: true, goal: 'Ask Dot about the fire behind the Night Owl', who: 'dot', npc: 'dot', say: [
      ['dot', 'Oh, you\'re Dana\'s. Sit down, hon, you look like you skipped breakfast.'],
      ['dot', 'The dumpster? Two in the morning. I was counting the drawer.'],
      ['dot', 'Didn\'t smell like garbage burning, either. Smelled like my daddy\'s lawnmower.'],
      ['narr', 'She sets a coffee in front of you before you can say anything. She doesn\'t ring it up.'],
      ['choice', [
        { t: 'Leave two dollars under the saucer', set: 'paidDot', trust: 2, npc: { dot: 1 }, reply: [['dot', 'Put that away. ...Fine. I\'m telling everybody on this block you paid. They\'ll think you\'re strange.']] },
        { t: 'Drink it and thank her', set: 'freeCoffee', reply: [['dot', 'There you go. First one\'s on the house. So\'s the second, if you come back.'], ['castillo', '(over the radio) Cadet. We\'ll talk about that coffee later.']] },
        { t: 'Thank her, but push it back', set: 'declinedCoffee', trust: 1, reply: [['dot', 'Huh. Okay, Officer Rules. I\'ll drink it myself.']] }]],
      ['dot', 'Third little fire on this block in three weeks. Little ones. Like somebody practicing.']], quiz: { les: 1, n: 2 },
      after: [['dot', 'Marcus rides through here every night on that bike. Ask him what he saw. He won\'t tell you unless you ask.']] },
    { at: 'Founders Plaza', goal: 'Find Marcus the bike messenger at Founders Plaza', who: 'marcus', npc: 'marcus', say: [
      ['narr', 'Marcus is sitting on the fountain\'s edge, one foot on his pedal like he might leave in the middle of a sentence.'],
      ['marcus', 'I didn\'t start any fire, if that\'s where this is going.'],
      ['marcus', 'White work truck. Two in the morning, engine running, no lights. Logo on the door, half scraped off.'],
      ['marcus', 'A V and something. Guy got out with a red can. I figured he was a plumber or whatever.'],
      ['choice', [
        { t: 'Take his statement now, in his own words', set: 'marcusStatement', npc: { marcus: 1 }, reply: [['narr', 'You write it the way he says it. White truck, no lights, a V on the door, a red can.'], ['marcus', 'You\'re actually writing all that down. Okay.']] },
        { t: 'Tell him to call it in later', set: 'marcusBrush', reply: [['marcus', 'Yeah. Sure. I\'ll call.'], ['narr', 'He rides off. You both know he won\'t.']] }]]], quiz: { les: 2, n: 2 },
      after: [['marcus', 'You want to know who called all three fires in? Ask the dispatch lady. Same voice every time, I heard.', { if: 'marcusStatement' }]] },
    { at: 'Dispatch Center', inside: true, goal: 'Ask Velvet who called the fires in', who: 'velvet', say: [
      ['velvet', 'So you\'re the one Dana\'s been bragging on. Pull up a chair, sugar.'],
      ['velvet', 'All three fires came in from the same number. A prepaid phone. Calm caller, every time.'],
      ['velvet', 'Folks who stumble on a fire sound scared. This one sounded like he was ordering a pizza.'],
      ['@think', 'Who reports the fire he set? Somebody who needs it on the record.']], quiz: { les: 3, n: 2 },
      after: [['velvet', 'Go see Navarro at Records. That girl can find a lot\'s owner faster than I can find my reading glasses.']] },
    { at: 'Records', inside: true, goal: 'Run the three fire addresses at Records', who: 'navarro', say: [
      ['navarro', 'Oh. Hi. Castillo said you\'d come. I already pulled the parcels. Sorry. I get excited.'],
      ['navarro', 'Three different owners. But all three got a purchase offer this spring from the same company.'],
      ['navarro', 'Varga Holdings.'],
      ['narr', 'She turns the screen toward you. A smiling woman in a cream blazer, cutting a ribbon on a row of townhomes.'],
      ['navarro', 'They build nice places, honestly. My cousin lives in one.'],
      ['@think', 'Nice places. On lots that were cheap because they burned.']] },
    { at: 'Patrol HQ', inside: true, goal: 'Report back to Sgt. Castillo at HQ', who: 'castillo', say: [
      ['castillo', 'Three fires, one phone, one truck, one company that wanted all three lots.'],
      ['narr', 'She reads Navarro\'s printout twice. Then she pins it to the corkboard behind her, high up, where nobody will move it.'],
      ['castillo', 'That\'s not a case yet. That\'s a shape.'],
      ['castillo', 'Marcus gave you a statement in his own words. That\'s the first thing a prosecutor will ask for.', { if: 'marcusStatement' }],
      ['castillo', 'You let your only witness ride away. He was the one who saw the can.', { if: 'marcusBrush' }],
      ['castillo', 'And Dot\'s coffee. Free things come with a memory attached. Somebody always remembers who took what.', { if: 'freeCoffee' }],
      ['castillo', 'Dot told the whole block you paid for a coffee she gave you. Cheapest reputation you\'ll ever buy.', { if: 'paidDot' }],
      ['castillo', 'Dot says you pushed her coffee back across the counter. She\'s offended. She also likes you now. Both can be true.', { if: 'declinedCoffee' }],
      ['castillo', 'Learn Central and pass the District Final Call. Then we go to Eastside. Varga has offers out on Maple Court too.']], reward: { rp: 150, loot: 'u' } }
  ] },
  { d: 1, title: 'Maple Court', sub: 'Eastside · Unit 2 · Roads, Weather and Crash Avoidance', steps: [
    { at: 'Substation', inside: true, goal: 'Meet Castillo at the Eastside Substation', who: 'castillo', say: [
      ['castillo', 'Vacant unit on Maple Court burned at three this morning. Fire got into the attic of the unit next door.'],
      ['castillo', 'Next door is Ruth\'s.'],
      ['narr', 'She doesn\'t say anything else. She\'s already got her keys out.']] },
    { at: 'Maple Court', goal: 'Talk to Grandma Ruth at Maple Court', who: 'ruth', npc: 'ruth', say: [
      ['narr', 'The vacant unit is a black hole in the middle of the row. Ruth\'s porch is wet from the hoses. She\'s sitting on it anyway.'],
      ['ruth', 'Forty-one years in this house. My husband built that porch rail. It\'s scorched now. I keep touching it.'],
      ['ruth', 'A lady sent me a letter in March. Very nice paper. Offering to buy. I said no. She sent another. I said no again.'],
      ['ruth', 'Last night I saw a boy run past. Skinny. Skateboard under his arm. Running like the devil was behind him.'],
      ['@think', 'Running from a fire, or running from what he saw?']], quiz: { les: 4, n: 2 },
      after: [['ruth', 'Half the street says it was the Dez boy. He\'s at the community center. They\'re all over there now.']] },
    { at: 'Eastside Community Center', inside: true, goal: 'Find Dez at the Eastside Community Center', who: 'dez', npc: 'dez', say: [
      ['narr', 'A crowd has Dez backed against the trophy case. Somebody is filming. Coach Reyes is between him and everybody else.'],
      ['dez', 'I didn\'t do it. I was skating the lot. I saw a dude with a can and I ran. That\'s it.'],
      ['reyes', 'He was at my gym till eleven. Then he goes to that lot every night. Everybody knows that.'],
      ['pike', '(over the radio) Pike. The neighbors want him in cuffs. That\'s a clean close, honestly. Witness puts him at the scene.'],
      ['narr', 'Dez\'s shoes are gray with soot. His hands are clean. He keeps them in his pockets anyway.'],
      ['choice', [
        { t: 'Arrest him. The crowd and the witness put him there', set: 'dezArrested', reply: [['narr', 'The crowd claps when the cuffs go on. Dez doesn\'t look at anybody.'], ['reyes', 'You didn\'t even ask him what he saw.']] },
        { t: 'Detain him, check his hands and his story first', set: 'dezHeard', npc: { dez: 1, reyes: 1 }, reply: [['narr', 'No gas smell on his hands or sleeves. He describes a big man, a ring of keys, a white truck.'], ['dez', 'You\'re the first one who asked.']] }]]], quiz: { les: 5, n: 2 },
      after: [['castillo', '(over the radio) Rosa\'s bodega sells gas cans. Go ask who bought one this week.']] },
    { at: 'Rosa\'s Bodega', inside: true, goal: 'Ask Rosa who bought gas cans this week', who: 'rosa', npc: 'rosa', say: [
      ['rosa', 'Two red cans, Tuesday. Big man. Keys on a ring like a janitor. Paid cash.'],
      ['rosa', 'But he wanted a receipt. For the company, he said. Who keeps a receipt for gas cans?'],
      ['narr', 'She digs the carbon copy out of a shoebox under the register. Printed name at the bottom: VH Property Svcs.'],
      ['@think', 'VH. The V on the truck door.']], quiz: { les: 7, n: 2 },
      after: [['rosa', 'He got in a white truck. Big Earl fixes every truck on this side of town. Earl would know it.']] },
    { at: 'Big Earl\'s Auto', inside: true, goal: 'Ask Big Earl about the white work truck', who: 'earl', npc: 'earl', say: [
      ['earl', 'White F-250, yeah. Boone Tackett. Does property for some company. Brings me three trucks a month.'],
      ['earl', 'Last month he paid me forty bucks to grind the logo off the door. Said they were rebranding.'],
      ['narr', 'Earl keeps wiping the same clean wrench.'],
      ['earl', 'Look. He\'s my biggest customer. If this comes back on me, I lose the shop.'],
      ['choice', [
        { t: 'Promise him his name stays out of it', set: 'earlPromise', npc: { earl: 1 }, reply: [['earl', 'Okay. Okay. Thank you. I\'ll call you if the truck comes in.'], ['@think', 'Can I actually promise that?']] },
        { t: 'Tell him the truth: he may have to testify', set: 'earlHonest', reply: [['earl', 'Yeah. I figured. ...Okay. Least you didn\'t lie to me.'], ['narr', 'He writes down the truck\'s plate and VIN from his service log and hands it over.']] }]]] },
    { at: 'Substation', inside: true, goal: 'Report back to Castillo at the Substation', who: 'castillo', say: [
      ['castillo', 'A name, a truck, a receipt. Good work.'],
      ['castillo', 'You made the arrest the crowd wanted. Now we find out if it was the right one.', { if: 'dezArrested' }],
      ['castillo', 'Reyes vouches for the kid. That buys him nothing in court. It buys us time.', { if: 'dezHeard' }],
      ['castillo', 'Earl\'s scared. You promised him something you can\'t control. Courts subpoena who they want.', { if: 'earlPromise' }],
      ['castillo', 'You told Earl the truth when a lie was easier. He\'ll remember that when it counts.', { if: 'earlHonest' }],
      ['@think', 'Ruth\'s porch rail. She kept touching it.'],
      ['castillo', 'Pass the District Final Call. Riverside next. Fire Station 3 will want to see what\'s left of that attic.']], reward: { rp: 200, loot: 'u' } }
  ] },
  { d: 2, title: 'What the Fire Said', sub: 'Riverside · Unit 3 · Handling and Steering', steps: [
    { at: 'Fire Station 3', inside: true, goal: 'See Firefighter Sam at Fire Station 3', who: 'sam', npc: 'sam', say: [
      ['sam', 'Fire talks if you let it. Look here.'],
      ['narr', 'He lays a charred floorboard from Maple Court on the bay floor. The burn is deepest at the bottom, in a long puddle shape.'],
      ['sam', 'Fire climbs. It burns up and out. When the floor burns worst, something was poured on the floor.'],
      ['sam', 'Funny thing. The inspector signed this one off as electrical. Same guy signed off the shed on Palmetto Row.'],
      ['@think', 'A wiring fire that starts in a puddle.']], quiz: { les: 9, n: 2 },
      after: [['sam', 'Owen Shaw. Deputy inspector. He keeps a boat at the marina. Go easy. He used to be good.']] },
    { at: 'Bayou Senior Apartments', inside: true, goal: 'Visit Miss Pearl at the Bayou Senior Apartments', who: 'pearl', npc: 'pearl', say: [
      ['pearl', 'Sit. You\'re too tall to talk to standing up.'],
      ['narr', 'She has a shoebox of newspaper clippings on her lap before you\'ve finished explaining. She already knew why you came.'],
      ['pearl', 'Nineteen seventy-nine. Eleven buildings on the river blocks. Electrical, electrical, electrical.'],
      ['pearl', 'By eighty-one it was a parking garage. Nobody went to jail. Some people went to Boca.'],
      ['pearl', 'Fire is the cheapest way to change who owns a neighborhood. Always has been.']] },
    { at: 'Riverside Marina', goal: 'Find Inspector Owen Shaw at the Riverside Marina', who: 'shaw', say: [
      ['narr', 'Shaw is sitting on the stern of a boat with a FOR SALE sign zip-tied to the rail. He sees your uniform and puts down his coffee.'],
      ['shaw', 'Maple Court. I figured somebody would come.'],
      ['shaw', 'You want to know how I decide electrical. Thirty seconds into an attic, an old building, old wiring. It\'s usually wiring.'],
      ['narr', 'He says usually twice. He doesn\'t look at the floorboard photo when you hold it up.'],
      ['choice', [
        { t: '"You falsified two reports. Say it."', set: 'shawPushed', reply: [['shaw', 'I\'m done talking. Call my union rep.'], ['narr', 'He goes below deck and shuts the hatch.']] },
        { t: '"Walk me through the attic. Just what you saw."', set: 'shawRoom', npc: { shaw: 1 }, reply: [['shaw', '...The floor. I saw the floor. I wrote down what I saw.'], ['shaw', 'Then I wrote it again. Different.'], ['narr', 'He looks at the FOR SALE sign for a long time.']] },
        { t: '"Talk to me or I go to your chief today."', set: 'shawThreat', reply: [['shaw', 'Go ahead. My chief signs what I sign.'], ['narr', 'He picks his coffee back up. His hand is shaking.']] }]]], quiz: { les: 11, n: 2 },
      after: [['castillo', '(over the radio) There\'s a ribbon cutting on the Riverwalk at noon. Varga Holdings. Go stand where she can see you.']] },
    { at: 'Riverwalk', goal: 'Watch Celeste Varga\'s ribbon cutting on the Riverwalk', who: 'varga', say: [
      ['narr', 'Townhomes with river views. A brass band. Kids from the youth league in matching shirts with VARGA HOLDINGS on the back.'],
      ['varga', 'Officer. Cadet? Dana Castillo\'s cadet. I make a point of knowing who\'s new.'],
      ['varga', 'My father had a hardware store two blocks from here. It burned when I was nine. Nobody rebuilt it.'],
      ['varga', 'So I rebuild. That\'s all this is.'],
      ['narr', 'She presses a card into your hand. On the back, handwritten: dinner, any night. The whole team is welcome.'],
      ['choice', [
        { t: 'Hand the card back politely', set: 'vargaDecline', trust: 1, reply: [['varga', 'Of course. Rules. I like that in a person. It makes them predictable.']] },
        { t: 'Keep the card, say you\'ll think about it', set: 'vargaCard', reply: [['varga', 'Do. I find most people think about it for exactly one week.'], ['@think', 'Why did I keep it?']] },
        { t: 'Ask her about Maple Court', set: 'vargaAsk', reply: [['varga', 'Terrible thing. I sent flowers to the woman next door.'], ['narr', 'Her smile doesn\'t change. A man in a gray suit appears at her elbow. Her lawyer. He was standing there the whole time.']] }]]], quiz: { les: 13, n: 2 } },
    { at: 'Fire Station 3', inside: true, goal: 'Get the lab results from Sam at Fire Station 3', who: 'sam', npc: 'sam', say: [
      ['sam', 'Lab came back on the Maple Court floor. Gasoline. Plain old pump gas.'],
      ['sam', 'That\'s not wiring. It never was.'],
      ['sam', 'And the kid you booked? His clothes came back clean. No gas on him. Not a drop.', { if: 'dezArrested' }],
      ['narr', 'Dez is released at four in the afternoon. Nobody claps. He lost his job at the skate shop while he sat in a cell.', { if: 'dezArrested' }],
      ['sam', 'Good thing you didn\'t lock that skater kid up. His clothes are clean. He was telling the truth.', { if: 'dezHeard' }],
      ['castillo', '(over the radio) Boone\'s truck pings at a storage place in Industrial Park every night. Pass your District Final Call. Then we go look.']], reward: { rp: 250, loot: 'r' } }
  ] },
  { d: 3, title: 'The Unit at the End of the Row', sub: 'Industrial Park · Unit 3 · Braking, Cornering and Backing', steps: [
    { at: 'Substation', inside: true, goal: 'Meet Castillo at the Industrial Park Substation', who: 'castillo', say: [
      ['castillo', 'Lock-It Storage. Boone rents unit thirty-one under a company name. He\'s there every night around one.'],
      ['castillo', 'We go look. We don\'t touch anything we don\'t have a right to touch.'],
      ['@think', 'She said that like she\'s said it before. Like somebody didn\'t listen once.']], quiz: { les: 17, n: 3 } },
    { at: 'Lock-It Storage', goal: 'Look at unit 31 at Lock-It Storage', who: 'carl', npc: 'carl', say: [
      ['narr', 'Unit thirty-one is at the end of the row. The roll-up door has a dent in it the size of a truck bumper. Fresh scrapes in the paint.'],
      ['carl', 'Night guard. Carl. I know what you\'re here for. That guy gives me the creeps.'],
      ['narr', 'He holds up a key on a lanyard.'],
      ['carl', 'Master key. I can pop that door right now. Nobody would ever know.'],
      ['choice', [
        { t: 'Wait for a warrant. Watch the door till then', set: 'warrantFire', reply: [['narr', 'Castillo calls the on-call judge at 2:40. The warrant is signed at 3:55. You watch the dented door for an hour and fifteen minutes.'], ['castillo', 'Longest hour of police work there is. Also the most important.']] },
        { t: 'Let Carl open it', set: 'carlOpened', reply: [['narr', 'The door rattles up. Gas cans. A map of Maple Court with four units circled. A key ring with a Varga Holdings tag.'], ['castillo', 'Close it. Right now.'], ['castillo', 'Everything in there just became evidence nobody can ever use. Including us.']] }]],
      ['narr', 'With the warrant, the door goes up on camera. Six gas cans. A map of Maple Court with four units circled. A key ring with a Varga Holdings tag.', { if: 'warrantFire' }]], quiz: { les: 18, n: 3 } },
    { at: 'Coastline Freight', goal: 'Respond to the warehouse fire at Coastline Freight', who: 'gerald', npc: 'gerald', say: [
      ['velvet', '(over the radio) All units, structure fire, Coastline Freight warehouse, Varga Holdings property. Caller says a worker is still inside.'],
      ['narr', 'Black smoke rolls out of the top of the loading door. Somebody is pounding on the inside of a side door. Fire is four minutes out.'],
      ['narr', 'A white truck is pulling out of the back lot, no lights.'],
      ['choice', [
        { t: 'Run in after the worker', set: 'ranIn', reply: [['narr', 'Three steps in, the smoke takes your breath. You can\'t see your own hand. You find the wall by falling into it.'], ['narr', 'Sam drags you both out ninety seconds later. Gerald is fine. You are on oxygen for an hour.'], ['castillo', 'You became the second person they had to rescue. Never again.']] },
        { t: 'Guide him to the side door from outside, keep everyone back', set: 'heldLine', npc: { gerald: 1 }, reply: [['narr', 'You pound back on the side door and shout. Left, along the wall. Again. Again. The latch rattles and Gerald falls out into the air.'], ['gerald', 'I couldn\'t see anything. I just followed your voice.']] }]],
      ['choice', [
        { t: 'Chase the white truck', set: 'chasedBoone', reply: [['narr', 'He takes the rail crossing at sixty. Castillo calls it off on the radio. He\'s gone.'], ['castillo', 'Arson isn\'t worth a dead family at a crossing. We know who he is. We\'ll find him.']] },
        { t: 'Radio the plate and direction, stay on scene', set: 'radioBoone', reply: [['narr', 'Two units box the truck in at the Big Rig Truck Stop eleven minutes later. Boone gets out with his hands up and a lawyer\'s card in his shirt pocket.'], ['castillo', 'That\'s how you catch somebody. With the radio.']] }]]], quiz: { les: 17, n: 2 } },
    { at: 'Substation', inside: true, goal: 'Report back to Castillo at the Substation', who: 'castillo', say: [
      ['castillo', 'Boone\'s in custody. He hasn\'t said a word, and he won\'t. He\'s more afraid of her than of us.', { if: 'radioBoone' }],
      ['castillo', 'Boone\'s gone to ground. We\'ll get him. It\'ll just cost us a week we didn\'t have.', { if: 'chasedBoone' }],
      ['castillo', 'Somebody came by the front desk an hour ago asking for you. Gray hat. Fire marshal patch.'],
      ['shaw', 'I wrote two reports on Maple Court. The real one\'s in my truck. Here.', { if: 'shawRoom' }],
      ['narr', 'A carbon copy, his handwriting. Low burn pattern, possible accelerant, recommend lab. Crossed out and rewritten: electrical.', { if: 'shawRoom' }],
      ['shaw', 'She paid off my boat. I told myself it was a loan. Ask me anything. I\'ll say it in court.', { if: 'shawRoom' }],
      ['castillo', 'Shaw\'s union lawyer called. He won\'t say a word without a deal. You pushed him into a corner, and he stayed there.', { unless: 'shawRoom' }],
      ['castillo', 'You told a man to admit a felony on his own boat. Nobody does that. People talk when they\'re given somewhere to go.', { if: 'shawPushed' }],
      ['castillo', 'You threatened him with his chief. His chief signed the same reports. Never threaten with something you don\'t control.', { if: 'shawThreat' }],
      ['castillo', 'Pass the District Final Call. Justice Row is where we find out what all of this is worth.']], reward: { rp: 300, loot: 'r' } }
  ] },
  { d: 4, title: 'The Whole Truth', sub: 'Justice Row · Unit 4 · Lights and Sirens', steps: [
    { at: 'Substation', inside: true, goal: 'Meet Castillo at the Justice Row Substation', who: 'castillo', say: [
      ['castillo', 'The State Attorney read everything last night. Every statement, every receipt, the lab, the unit.'],
      ['castillo', 'There\'s a warrant for Celeste Varga. Conspiracy, arson, insurance fraud. She\'s at the courthouse filing her rezoning appeal.', { if: 'warrantFire' }],
      ['castillo', 'There\'s no warrant for Varga. The unit was opened without one, so everything inside it is gone. We have Boone, and Boone isn\'t talking.', { unless: 'warrantFire' }],
      ['@think', 'One hour and fifteen minutes. That was the whole case.', { if: 'warrantFire' }],
      ['@think', 'Carl\'s key. One second. That was the whole case.', { unless: 'warrantFire' }]] },
    { at: 'Clerk of Court', inside: true, goal: 'Pull the rezoning file from Clerk Hattie', who: 'hattie', npc: 'hattie', say: [
      ['hattie', 'Varga Holdings, Maple Court rezoning. To call a block blighted, you need three documented blighting incidents.'],
      ['hattie', 'They listed four. Four fires. Typed up neat as a pin, with the fire marshal\'s signature on two of them.'],
      ['narr', 'She taps the signature line. Owen Shaw.']], quiz: { les: 19, n: 2 },
      after: [['hattie', 'Go on, honey. Do it so nobody can say you didn\'t.']] },
    { at: 'County Courthouse', inside: true, goal: 'Find Celeste Varga at the County Courthouse', who: 'varga', say: [
      ['varga', 'Cadet. Dana\'s cadet. I wondered which of you it would be.'],
      ['varga', 'You still have my card. Everybody keeps the card.', { if: 'vargaCard' }],
      ['varga', 'You handed my card back. I should have known then.', { if: 'vargaDecline' }],
      ['varga', 'You asked me about Maple Court in front of forty people. My lawyer still talks about it.', { if: 'vargaAsk' }],
      ['narr', 'She doesn\'t stand up. She finishes signing her appeal first.', { if: 'warrantFire' }],
      ['choice', [
        { t: '"Celeste Varga, you\'re under arrest."', set: 'firmArrest', reply: [['castillo', 'Ms. Varga, there\'s a warrant. The cadet will explain what happens next. Hands where we can see them.']] },
        { t: '"Go ahead. Say what you came to say."', set: 'heardOffer', reply: [['varga', 'Everybody has a number. Your academy loans, your mother\'s house. Write it on the back of the card.'], ['castillo', 'That\'s a bribe offered to two officers. Write down the time, cadet.']] }], { if: 'warrantFire' }],
      ['choice', [
        { t: 'Watch her walk out of the building', set: 'vargaWalked', reply: [['narr', 'She gathers her papers, nods to you like a neighbor, and walks out into the sun. Her driver is already at the curb.'], ['castillo', 'This is what an hour costs. Remember it.']] },
        { t: 'Tell her this isn\'t over', set: 'vargaWarned', reply: [['varga', 'Nothing ever is, cadet. That\'s what makes it interesting.'], ['castillo', 'Don\'t give her lines. She collects them.']] }], { unless: 'warrantFire' }]], quiz: { les: 19, n: 3 },
      after: [['varga', '...I want my lawyer.', { if: 'warrantFire' }]] },
    { at: 'County Jail', inside: true, goal: 'Finish the booking at the County Jail', who: 'ramos', npc: 'ramos', say: [
      ['ramos', 'Search again before they come through my door. I don\'t care who searched upstairs.'],
      ['ramos', 'Two bookings today on your case. Tackett and Varga. Same lawyer, different floors.', { if: 'warrantFire' }],
      ['ramos', 'Just Tackett. He asked me if anybody called for him. Nobody did.', { unless: 'warrantFire' }]], quiz: { les: 20, n: 3 },
      after: [['ramos', 'Clean booking. Castillo trained you right.']] },
    { at: 'Justice Plaza', goal: 'Meet everybody at Justice Plaza', who: 'castillo', say: [
      ['narr', 'Graduation is in a week. Castillo is on the bench by the old depot clock, five minutes slow.'],
      ['castillo', 'Shaw pled and testified. Every fire, every payment. The jury was out forty minutes.', { if: 'shawRoom' }],
      ['castillo', 'Varga took a plea on the one fire we could prove. Three years. Maple Court sold anyway.', { if: 'warrantFire', unless: 'shawRoom' }],
      ['castillo', 'Boone took the warehouse fire alone. Varga\'s townhomes break ground on Maple Court in March.', { unless: 'warrantFire' }],
      ['castillo', 'You let her make her offer out loud, in front of two officers. That bribe became the count she couldn\'t talk her way out of.', { if: 'heardOffer' }],
      ['castillo', 'Clean arrest. No speeches. Her lawyer had nothing to work with, and he looked.', { if: 'firmArrest' }],
      ['castillo', 'You watched her walk out and you didn\'t say a word. That took more than anything else this week.', { if: 'vargaWalked' }],
      ['castillo', 'You told her it wasn\'t over. She has that in her notes now. Let her wonder what you meant.', { if: 'vargaWarned' }],
      ['ruth', '(over the radio) The bank called. Nobody\'s buying my house. I\'m going to repaint the rail. You come see it.', { if: 'shawRoom' }],
      ['dez', 'Hey. The skate shop hired me back. Coach told them what you did.', { if: 'dezHeard' }],
      ['narr', 'Dez skates past the plaza without stopping. He sees you. He keeps going.', { if: 'dezArrested' }],
      ['earl', '(over the radio) They subpoenaed me. You said they wouldn\'t. I went anyway. Don\'t ever promise me something again.', { if: 'earlPromise' }],
      ['earl', '(over the radio) Testified. Hands were shaking the whole time. Glad I knew it was coming.', { if: 'earlHonest' }],
      ['castillo', 'You stood at that warehouse door and kept your feet outside it. That\'s the hardest thing this job asks.', { if: 'heldLine' }],
      ['castillo', 'Fire is the cheapest way to change who owns a neighborhood. Paper is the only way to change it back.'],
      ['@think', 'Paper. Statements, receipts, a carbon copy, a warrant signed at 3:55.']], reward: { rp: 500, loot: 'l' } }
  ] }
];

// ---------- the rival on your beat (the lassiter.js engine) ----------
const LOOK = { name: 'Celeste Varga', icon: '\u{1f3d7}️', role: 'Varga Holdings', look: CAST.varga.look, skin: CAST.varga.skin, sex: 'f' };
const MEET = [
  { k: 'lunch', due: (st) => st(1) >= 3 && st(4) < 3,
    radio: 'A silver sedan with a driver is idling at {at}. Castillo says it\'s Varga. Keep it civil. No stop.',
    say: [['narr', 'The back window rolls down. She\'s on the phone, and she finishes the call before she looks at you.'],
      ['varga', 'The cadet from Maple Court. I hear you\'re thorough. I like thorough. I hire thorough.'],
      ['varga', 'Have lunch with me. Objection! Espresso, my treat. Bring your sergeant if she\'ll come.']],
    ch: [{ t: 'Ask if she has a minute to talk here', set: 'vgAsk', good: 1, reply: [['varga', 'Here? On the street? How charming.'], ['varga', 'I have every minute you want. Ask about anything but Maple Court. My lawyer gets jealous.']],
        note: 'Talked with Celeste Varga at {at}, consensual. She offered lunch. Declined. Will not discuss Maple Court without counsel.', cas: ['Good. You asked, she stayed, you wrote it down. That\'s the whole job.', 4] },
      { t: 'Tell her to step out of the car', set: 'vgOrder', reply: [['varga', 'On what grounds, officer? I\'m parked. I\'m on the phone. I\'m a taxpayer.'], ['narr', 'The window goes up. The car pulls away, signaling.']],
        note: 'Celeste Varga at {at}. Ordered her out of the car with no grounds. She left.', cas: ['You had no reason to order her anywhere. She knows it. Now her lawyer knows it.', -3] },
      { t: 'Say yes to lunch', set: 'vgLunch', reply: [['varga', 'Wonderful. Thursday. I\'ll send a car.'], ['castillo', '(over the radio) You are not having lunch with her. Call her office and cancel. Today.']],
        note: 'Celeste Varga at {at} invited me to lunch. I said yes, then cancelled.', cas: ['You don\'t eat with people in your own case. Not lunch, not coffee.', -4] }],
    bye: [['varga', 'Port Meridian is a small town wearing a city\'s clothes. We\'ll see each other.'], ['narr', 'The car pulls away. The driver waves.']] },
  { k: 'store', due: (st) => st(3) >= 2 && st(4) < 3, nocar: true,
    radio: 'Caller says a woman in a cream jacket has been standing at {at} for twenty minutes, looking at nothing. Matches Varga.',
    say: [['narr', 'No car. No driver. Just her, alone, looking at a corner where there\'s nothing but a parking garage.'],
      ['varga', 'My father\'s store was right there. Varga Hardware. Nails by the pound.'],
      ['varga', 'The fire marshal said wiring. My father said gasoline. Nobody listened to him. The bank listened to the marshal.'],
      ['varga', 'I learned one thing that year. Land belongs to whoever is still standing on it when the smoke clears.']],
    ch: [{ t: 'Tell her you\'re sorry about her father', set: 'vgSorry', good: 1, reply: [['varga', '...Thank you. Nobody says that. They say "ancient history."'], ['narr', 'For a second she looks nine years old. Then she doesn\'t.']],
        note: 'Celeste Varga at {at}. Talked about her father\'s store, burned 1979. Marshal called it wiring.', cas: ['You let her talk. People like her tell you everything if you let them.', 3] },
      { t: 'Ask her where Boone Tackett is', set: 'vgPush', reply: [['varga', 'Ask my lawyer. I\'m sure he\'ll find time for you.']],
        note: 'Celeste Varga at {at}. Asked about Tackett. Referred me to counsel.', cas: ['She\'s represented. Questions about the case go through her lawyer now. You know that.', -2] },
      { t: 'Say nothing and let her finish', set: 'vgSilent', good: 1, reply: [['varga', 'You\'re very good at standing still. Dana teach you that?'], ['varga', 'He paid the gasoline man, you know. Whoever burned my father out. Somebody always pays the gasoline man.']],
        note: 'Celeste Varga at {at}: "Somebody always pays the gasoline man."', cas: ['Write that line down exactly. She just told you how she thinks.', 4] }],
    bye: [['narr', 'She walks to the garage entrance, looks up at it once, and keeps walking.']] },
  { k: 'light', due: (st) => st(4) >= 1 && st(4) < 3,
    radio: 'Silver sedan stopped at {at}. Varga\'s car. Driver asked which unit is yours.',
    say: [['narr', 'Red light. Her car pulls up beside yours. The back window comes down two inches.'],
      ['varga', 'Justice Row. Hattie keeps a lovely file. Have you read page nine? Read page nine.'],
      ['varga', 'Whatever happens tomorrow, cadet, I built forty homes. Families live in them. Remember that part too.']],
    ch: [{ t: '"I\'ll see you at the courthouse."', set: 'vgSee', reply: [['varga', 'I\'ll wear something you\'ll remember.']], note: 'Varga at {at}, at a light. Said "read page nine" of the rezoning file.', cas: ['Page nine. Read it. Then tell the State Attorney she told you to.', 1] },
      { t: 'Say nothing and wait for the light', set: 'vgQuiet', good: 1, reply: [['narr', 'You give her nothing. The light changes. She goes first.']], note: 'Varga at {at}, at a light. Did not engage.', cas: ['Good. Nothing you say to her helps you, and everything helps her.', 3] }],
    bye: [['narr', 'Her car turns toward the courthouse at exactly the speed limit.']] }];
const LETTER = (f) => f.warrantFire ? [['narr', 'Roll call. An envelope in your box. County Jail. Expensive paper, somehow.'],
  ['varga', 'Cadet. They allow one letter a week. I chose you over my lawyer. He\'ll be offended.'],
  f.vgSorry ? ['varga', 'You said you were sorry about my father. You were the only one in twenty years.'] : ['varga', 'You never asked me why. I would have told you. I\'d have enjoyed it.'],
  ['varga', 'Ruth\'s porch rail. I drove by once. I didn\'t know anyone still sanded wood by hand.'], ['beat', { ms: 1800 }],
  ['varga', 'Your warrant was signed at 3:55. I read the timestamp a hundred times. One hour. - C.V.'],
  ['choice', [{ t: 'Log the letter and tell your sergeant', las: 'logged', good: 1 }, { t: 'Keep the letter in your locker', las: 'kept' }, { t: 'Write her back to close the loop', las: 'wrote' }]]]
  : [['narr', 'Roll call. An envelope in your box. Varga Holdings letterhead. Embossed.'],
    ['varga', 'Congratulations on graduating, Officer. The Maple Court townhomes open in the spring.'],
    ['varga', 'I\'ve reserved a unit at a first-responder rate. In your name. No obligation, of course.'], ['beat', { ms: 1800 }],
    ['varga', 'Everybody keeps the card. - C.V.'],
    ['choice', [{ t: 'Log the letter and tell your sergeant', las: 'logged', good: 1 }, { t: 'Keep the letter in your locker', las: 'kept' }, { t: 'Write back and turn it down', las: 'wrote' }]]];
const LETTER_END = { logged: [['castillo', 'Contact from a defendant goes in the file. Every time. Thank you.'], ['beat', { ms: 1400 }], ['castillo', '(reading it) She keeps score. People like her always do.']],
  kept: [['narr', 'Two days later Castillo asks if anything came for you from Varga.'], ['castillo', 'Anything she sends you gets logged. All of it. Bring it in.']],
  wrote: [['castillo', 'You don\'t write back. Not to turn it down, not to say thank you. Anything you write, her lawyer reads.'], ['castillo', 'Log it. I\'ll tell the State Attorney myself.']] };
export const RIVAL = { id: 'varga', LOOK, MEET, LETTER, LETTER_END, kicker: 'CELESTE VARGA', icon: '\u{1f3d7}️', award: 'handled Varga',
  teaser: (k) => (k === 'lunch' ? 'A silver sedan with a driver has been asking around your beat. Varga Holdings plates.' : k === 'store' ? 'Somebody in a cream jacket keeps standing on the same corner downtown.' : 'Her car again. It was at the courthouse at dawn.'),
  letterTeaser: 'Something came for you with very nice paper. It\'s in your box.' };

// ---------- the case file ----------
export const CASE = { title: 'THE QUIET FIRE', qs: [
  ['phone', 'Who called the fires in, and how?', /prepaid phone/i, 1, 'The same prepaid phone, every time. The man who set them needed them on the record.'],
  ['receipt', 'What did the man who bought the gas cans ask Rosa for?', /VH Property Svcs/, 2, 'A receipt, printed VH Property Svcs. For the company.'],
  ['logo', 'Why was there only half a logo on the white truck?', /grind the logo off/i, 2, 'Boone paid Earl forty dollars to grind it off.'],
  ['floor', 'What did the burned floor at Maple Court show?', /something was poured on the floor/i, 3, 'Fire climbs. A floor that burned worst had something poured on it. Gasoline.'],
  ['unit', 'What was in unit 31?', /four units circled/i, 4, 'Gas cans, a map of Maple Court with four units circled, a Varga Holdings key ring.'],
  ['blight', 'How many fires did the rezoning need, and how many did it list?', /They listed four/i, 5, 'It needed three. It listed four.'],
  ['father', 'What happened to Varga\'s father\'s store?', null, 0, ''],
  ['seventynine', 'Who paid the gasoline man in 1979?', null, 0, '']] };

// ---------- what the regulars remember (TALE_MEMORY lines: [condition, line]) ----------
export const MEMORY = {
  dot: [['flag:paidDot', 'Two dollars for a free coffee. I put it in the tip jar with a note. "From the strange one."'], ['flag:freeCoffee', 'Still on the house, hon. Dana gave me a look about it. I gave her one back.']],
  marcus: [['flag:marcusStatement', 'They read my statement out loud in court. My words. Felt weird. Good weird.'], ['flag:marcusBrush', 'I was gonna call. I didn\'t. Guess neither of us did our part.']],
  ruth: [['flag:shawRoom', 'I sanded the whole rail. Painted it green. Come sit on my porch, it\'s still standing.'], ['flag:carlOpened', 'They\'re building townhomes where my neighbors lived. I watch them pour the concrete.']],
  dez: [['flag:dezHeard', 'You\'re the one who asked. I tell people that. You asked.'], ['flag:dezArrested', '...Officer.']],
  reyes: [['flag:dezHeard', 'The kid trains five nights a week now. Wants to be a firefighter. Go figure.'], ['flag:dezArrested', 'One night in a cell. He lost his job. Don\'t do that to the next one.']],
  earl: [['flag:earlHonest', 'You told me straight. Most people round off the hard parts.'], ['flag:earlPromise', 'Fix your own tires today, Officer.']],
  sam: [['flag:heldLine', 'You kept your boots outside that warehouse. Most rookies don\'t. Most rookies end up on my stretcher.'], ['flag:ranIn', 'How are the lungs? Don\'t do that again. I mean it.']],
  gerald: [['flag:heldLine', 'I still hear you yelling "left, along the wall" in my sleep. In a good way.']],
  pearl: [['main:4', 'Somebody finally read the clippings. Took them forty-seven years.']],
  carl: [['flag:carlOpened', 'I shouldn\'t have offered. You shouldn\'t have said yes. We both know it.'], ['flag:warrantFire', 'Longest hour of my life, watching you watch that door.']],
  hattie: [['flag:warrantFire', 'Varga, Celeste M. Spelled right on the warrant. And on the judgment.']]
};

// ---------- the side cases: the gray sedan in their stories becomes this story\'s white truck ----------
export const SWAP = [[/a gray sedan with no hubcaps/gi, 'a white work truck with a scraped-off logo'], [/the gray sedan/g, 'the white truck'], [/The gray sedan/g, 'The white truck'], [/gray sedan/gi, 'white work truck'], [/Lassiter/g, 'Tackett']];
export const HIDE = [];

// the ending you earned, for the last chapter card
export function ENDING(f) {
  const dez = f.dezArrested ? ' Dez spent a night in a cell for something he didn\'t do.' : f.dezHeard ? ' Dez works at the skate shop again.' : '';
  if (f.warrantFire && f.shawRoom) return { title: 'The Whole Truth', text: 'Varga was convicted on every fire. Shaw testified. Maple Court is still standing, and Ruth painted the rail green.' + dez };
  if (f.warrantFire) return { title: 'Half a Case', text: 'Varga pled to one fire and served three years. Without Shaw, the rest stayed electrical on paper. Maple Court sold anyway.' + dez, hint: 'Shaw was ready to talk. She needed someone to give her a room to do it in.' };
  return { title: 'Thrown Out', text: 'Unit 31 was opened without a warrant, and everything in it was suppressed. Boone took the fall alone. Varga\'s townhomes broke ground in March.' + dez, hint: 'A warrant signed before the unit door opened would have kept every piece of it.' };
}

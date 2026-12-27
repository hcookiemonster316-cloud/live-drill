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
  { d: 0, title: 'Smoke Downtown', sub: 'Central District · 0600 hrs', nodes: { leads: [1, 2, 3, 4], need: 3 } /* journey 98: any three of the four */,
    opp: { from: [0, 1], to: 5, beats: [['f0a', 'Central units, small fire in a dumpster behind the Transit Center overnight. Out on arrival. Fire is calling it a nuisance.'], ['f0b', 'Central, parking enforcement saw a white work truck idling on Palmetto Row at two, no lights. Gone before anyone got to it.'], ['f0c', 'Central, that prepaid number called in a fire on Elm last night. Engine found smoke four minutes after the call.']] }, steps: [
    { at: 'Patrol HQ', inside: true, goal: 'Report to Sgt. Castillo inside Patrol HQ', who: 'castillo', say: [
      ['castillo', 'You\'re my new cadet. Sergeant Castillo. Sit, but don\'t get comfortable.', { unless: 'chany' }], ['castillo', 'Central, finally. You\'ve worked a district already. Sit, but don\'t get comfortable. Downtown is mine.', { if: 'chany' }],
      ['narr', 'She slides a printout across the desk without looking at it. Three addresses, three dates, three small fires.'],
      ['castillo', 'Dumpster behind the Night Owl. A shed on Palmetto Row. A car on a lot nobody\'s parked on in a year.'],
      ['castillo', 'Fire department calls them nuisance fires. Kids, cigarettes, bad luck.'],
      ['@think', 'She circled all three. Nobody circles bad luck.'],
      ['castillo', 'Before you go look at anything, show me you know how to look.']], quiz: { les: 0, n: 2 },
      after: [['castillo', 'Good. Dot at the Night Owl was there for the first one. She tells you half.'], ['castillo', 'Marcus rides that block at night. Velvet took the calls. Navarro can pull who owns the lots.'], ['castillo', 'Any three. Then come tell me what it is. Not what it looks like. What it is.']] },
    { at: 'Night Owl Diner', inside: true, node: 'Diner', set: 'f0dot', goal: 'Ask Dot about the fire behind the Night Owl', who: 'dot', npc: 'dot', say: [
      ['dot', 'Oh, you\'re Dana\'s. Sit down, hon, you look like you skipped breakfast.'],
      ['dot', 'The dumpster? Two in the morning. I was counting the drawer.'],
      ['dot', 'Didn\'t smell like garbage burning, either. Smelled like my daddy\'s lawnmower.'],
      ['dot', 'A white truck? Marcus told you that? Then that\'s what I heard idling out back. I thought it was the trash man.', { if: 'f0marcus' }],
      ['narr', 'She sets a coffee in front of you before you can say anything. She doesn\'t ring it up.'],
      ['choice', [
        { t: 'Leave two dollars under the saucer', set: 'paidDot', trust: 2, npc: { dot: 1 }, reply: [['dot', 'Put that away. ...Fine. I\'m telling everybody on this block you paid. They\'ll think you\'re strange.']] },
        { t: 'Drink it and thank her', set: 'freeCoffee', reply: [['dot', 'There you go. First one\'s on the house. So\'s the second, if you come back.'], ['castillo', '(over the radio) Cadet. We\'ll talk about that coffee later.']] },
        { t: 'Thank her, but push it back', set: 'declinedCoffee', trust: 1, reply: [['dot', 'Huh. Okay, Officer Rules. I\'ll drink it myself.']] }]],
      ['dot', 'Third little fire on this block in three weeks. Little ones. Like somebody practicing.'],
      ['dot', 'And now the transit center. Four, hon. Somebody\'s getting better at it.', { if: 'f0a' }]], quiz: { les: 1, n: 2 },
      after: [['dot', 'Marcus rides through here every night on that bike. Ask him what he saw. He won\'t tell you unless you ask.', { unless: 'f0marcus' }], ['dot', 'Go on. And come back when you want a coffee you pay for.', { if: 'f0marcus' }]] },
    { at: 'Founders Plaza', node: 'Plaza', set: 'f0marcus', goal: 'Find Marcus the bike messenger at Founders Plaza', who: 'marcus', npc: 'marcus', say: [
      ['narr', 'Marcus is sitting on the fountain\'s edge, one foot on his pedal like he might leave in the middle of a sentence.'],
      ['marcus', 'I didn\'t start any fire, if that\'s where this is going.'],
      ['marcus', 'White work truck. Two in the morning, engine running, no lights. Logo on the door, half scraped off.'],
      ['marcus', 'A V and something. Guy got out with a red can. I figured he was a plumber or whatever.'],
      ['marcus', 'Dot smelled gas? Yeah. Plumbers don\'t pour, huh.', { if: 'f0dot' }],
      ['marcus', 'It was on Palmetto Row last night too. Same truck, no lights. I took the long way.', { if: 'f0b' }],
      ['choice', [
        { t: 'Take his statement now, in his own words', set: 'marcusStatement', npc: { marcus: 1 }, reply: [['narr', 'You write it the way he says it. White truck, no lights, a V on the door, a red can.'], ['marcus', 'You\'re actually writing all that down. Okay.']] },
        { t: '"Call it in later."', set: 'marcusBrush', reply: [['marcus', 'Yeah. Sure. I\'ll call.'], ['narr', 'He rides off. You both know he won\'t.']] }]]], quiz: { les: 2, n: 2 },
      after: [['marcus', 'You want to know who called all three fires in? Ask the dispatch lady. Same voice every time, I heard.', { if: 'marcusStatement', unless: 'f0velvet' }]] },
    { at: 'Dispatch Center', inside: true, node: 'Dispatch', set: 'f0velvet', goal: 'Ask Velvet who called the fires in', who: 'velvet', say: [
      ['velvet', 'So you\'re the one Dana\'s been bragging on. Pull up a chair, sugar.'],
      ['velvet', 'All three fires came in from the same number. A prepaid phone. Calm caller, every time.'],
      ['velvet', 'Folks who stumble on a fire sound scared. This one sounded like he was ordering a pizza.'],
      ['velvet', 'And last night he called one in before it was burning, sugar. The engine got there four minutes ahead of the smoke.', { if: 'f0c' }],
      ['@think', 'Who reports the fire he set? Somebody who needs it on the record.']], quiz: { les: 3, n: 2 },
      after: [['velvet', 'Go see Navarro at Records. That girl can find a lot\'s owner faster than I can find my reading glasses.', { unless: 'f0rec' }], ['velvet', 'Navarro already pulled the owners? Then you know who\'d want it on the record, hon.', { if: 'f0rec' }]] },
    { at: 'Records', inside: true, node: 'Records', set: 'f0rec', goal: 'Run the three fire addresses at Records', who: 'navarro', say: [
      ['navarro', 'Oh. Hi. Castillo said you\'d come. I already pulled the parcels. Sorry. I get excited.'],
      ['navarro', 'Three different owners. But all three got a purchase offer this spring from the same company.'],
      ['navarro', 'Varga Holdings.'],
      ['navarro', 'Oh, and the transit center dumpster? That lot got a Varga offer in May. I checked it twice.', { if: 'f0a' }],
      ['narr', 'She turns the screen toward you. A smiling woman in a cream blazer, cutting a ribbon on a row of townhomes.'],
      ['navarro', 'They build nice places, honestly. My cousin lives in one.'],
      ['@think', 'Nice places. On lots that were cheap because they burned.']] },
    { at: 'Patrol HQ', inside: true, goal: 'Report back to Sgt. Castillo at HQ', who: 'castillo', pre: [{ at: 'Downtown Transit Center', inside: true, onlyIf: 'paidDot', set: 'f0tasha', goal: 'Tasha wants a word at the Transit Center', who: 'tasha', npc: 'tasha', say: [['tasha', 'Dot says you paid for a coffee she gave you. So I\'ll tell you what I didn\'t tell the fire department.'], ['tasha', 'The big man who walked past my stop that night smelled like a gas pump.'], ['tasha', 'I worked an ER. I know that smell on a coat.'], ['tasha', 'Forty keys on his belt. He jingled.'], ['castillo', '(over the radio) Write down the keys.']] }] /* journey 210: paying Dot gets around, and it brings a fifth source */, say: [
      ['castillo', 'Tell me what you\'ve got. Not what it means. What you\'ve got.'],
      ['narr', 'She doesn\'t write while you talk. She counts on her fingers, under the desk, where she thinks you can\'t see.'],
      ['beat', { ms: 1200 }],
      ['castillo', 'So. What is this?'], /* journey 96: the cadet names it */
      ['choice', [
        { t: '"Somebody\'s clearing lots. Fire makes land cheap."', set: 'fSaid0', reply: [['castillo', 'Why lots?'], ['choice', [
          { t: '"Three fires, three lots, one company making offers."', if: 'f0rec', set: 'fClue0', reply: [['castillo', 'A buyer before the smoke. That\'s a reason.']] },
          { t: '"He calls them in himself. He needs them on the record."', if: 'f0velvet', set: 'fClue0', reply: [['castillo', 'Nobody wants their own fire on the record. Unless the record is the point. Good.']] },
          { t: '"Gas, not trash. Dot smelled it and Marcus saw the can."', if: ['f0dot', 'f0marcus'], set: 'fClue0', reply: [['castillo', 'Two people who don\'t know each other, one red can. Good.']] },
          { t: '"Tasha smelled gas on a man with forty keys."', if: 'f0tasha', set: 'fClue0', reply: [['castillo', 'A nurse\'s nose and a ring of keys. Keep her name close.']] },
          { t: '"It just feels planned, Sarge."', reply: [['castillo', 'A feeling doesn\'t go in a report. Count what you have.'], ['narr', 'You count it out loud. She stops you at the third one.']] }], 'She waits.', { noQuiet: 1 }]] },
        { t: '"Kids. Bored kids with a lighter."', reply: [['castillo', 'Kids don\'t burn three empty lots in three weeks and leave the shops alone. Again.'], ['choice', [
          { t: '"Somebody grown, then. Burning lots so they sell cheap."', set: 'fSaid0', reply: [['castillo', 'There it is.']] },
          { t: '"Kids with a truck."', reply: [['castillo', 'Kids who pick the same kind of lot every time? No. Somebody wants the land.'], ['narr', 'She doesn\'t say it unkindly. She just says it.']] }], 'She waits.', { noQuiet: 1 }]] },
        { t: '"Owners burning their own places for insurance."', reply: [['castillo', 'Three owners who never met, on lots worth nothing insured? Who gains after?'], ['choice', [
          { t: '"Whoever buys the lots once they burn."', set: 'fSaid0', reply: [['castillo', 'Yes.']] },
          { t: '"The insurance company?"', reply: [['castillo', 'Insurance pays. It doesn\'t buy. Somebody\'s clearing land.']] }], 'She waits.', { noQuiet: 1 }]] }], 'Castillo doesn\'t answer for you.'],
      ['narr', 'She reads Navarro\'s printout twice. Then she pins it to the corkboard behind her, high up, where nobody will move it.', { if: 'f0rec' }],
      ['castillo', 'Navarro ran the lots while you were out. One company made an offer on all three. Varga Holdings.', { unless: 'f0rec' }],
      ['castillo', 'That\'s not a case yet. That\'s a shape.'],
      ['castillo', 'Marcus gave you a statement in his own words. That\'s the first thing a prosecutor will ask for.', { if: 'marcusStatement' }],
      ['castillo', 'You let your only witness ride away. He was the one who saw the can.', { if: 'marcusBrush' }],
      ['castillo', 'And Dot\'s coffee. Free things come with a memory attached. Somebody always remembers who took what.', { if: 'freeCoffee' }],
      ['castillo', 'Dot told the whole block you paid for a coffee she gave you. Cheapest reputation you\'ll ever buy.', { if: 'paidDot' }],
      ['castillo', 'Dot says you pushed her coffee back across the counter. She\'s offended. She also likes you now. Both can be true.', { if: 'declinedCoffee' }],
      ['castillo', 'And a nurse who knows what gas smells like on a coat. Keep that.', { if: 'f0tasha' }],
      ['castillo', 'Learn Central. You sit the district final Thursday. Then we go to Eastside. Varga has offers out on Maple Court too.', { unless: 'chd1' }], ['castillo', 'Learn Central. You sit the district final Thursday. Maple Court already showed us what her offers turn into.', { if: 'chd1' }]], reward: { rp: 150, loot: 'u' } }
  ] },
  { d: 1, title: 'Maple Court', sub: 'Eastside · 1400 hrs', nodes: { leads: [2, 3, 4], need: 3 },
    opp: { from: [0, 6], to: 5, beats: [['f1a', 'Eastside, a neighbor on Maple Court reports a smell of gasoline at a second vacant unit. Engine checked. Nothing burning.'], ['f1b', 'Eastside, Big Earl\'s says a white F-250 was dropped off overnight for a full detail, cab and bed. Earl wanted it noted.'], ['f1c', 'Eastside, Coach Reyes reports a group of neighbors gathering outside Dez\'s building. No disturbance yet.']] }, steps: [
    { at: 'Maple Court', open: 1, radio: 1, goal: 'Castillo\'s on the radio: get to Maple Court', who: 'castillo', say: [
      ['narr', 'Castillo comes over the radio as you turn onto Maple Court, smoke still hanging over the row.'], ['castillo', '(over the radio) Vacant unit on Maple Court burned at three this morning. Fire got into the attic of the unit next door.', { intro: 1 }],
      ['castillo', 'Next door is Ruth\'s.'],
      ['castillo', 'You called it clearing lots. This one wasn\'t empty.', { if: 'fSaid0' }],
      ['narr', 'She doesn\'t say anything else. The radio clicks off.']] },
    { at: 'Maple Court', goal: 'Talk to Grandma Ruth at Maple Court', who: 'ruth', npc: 'ruth', say: [
      ['narr', 'The vacant unit is a black hole in the middle of the row. Ruth\'s porch is wet from the hoses. She\'s sitting on it anyway.'],
      ['ruth', 'My husband built that porch rail the summer we moved in. It\'s scorched now. I keep touching it.'],
      ['ruth', 'A lady sent me a letter in March. Very nice paper. Offering to buy. I said no. She sent another. I said no again.'],
      ['ruth', 'Last night I saw a boy run past. Skinny. Skateboard under his arm. Running like the devil was behind him.'],
      ['@think', 'Running from a fire, or running from what he saw?']], quiz: { les: 4, n: 2 },
      after: [['ruth', 'Half the street says it was the Dez boy. He\'s at the community center. They\'re all over there now.'], ['ruth', 'And there\'s that smell again at the Hollis place, two doors down. Gasoline. I told the fire boys. They said it\'s nothing.', { if: 'f1a' }],
        ['castillo', '(over the radio) Three things. The boy. Who sold the gas: Rosa\'s carries cans. And who fixes that truck: Big Earl. Your order.']] },
    { at: 'Eastside Community Center', inside: true, node: 'Dez', set: 'f1dez', goal: 'Find Dez at the Eastside Community Center', who: 'dez', npc: 'dez', say: [
      ['narr', 'A crowd has Dez backed against the trophy case. Somebody is filming. Coach Reyes is between him and everybody else.'],
      ['narr', 'It\'s bigger than it was. They followed him here from his building.', { if: 'f1c' }],
      ['dez', 'I didn\'t do it. I was skating the lot. I saw a dude with a can and I ran. That\'s it.'],
      ['reyes', 'He was at my gym till eleven. Then he goes to that lot every night. Everybody knows that.'],
      ['pike', '(over the radio) Pike. The neighbors want him in cuffs. That\'s a clean close, honestly. Witness puts him at the scene.'],
      ['narr', 'Dez\'s shoes are gray with soot. His hands are clean. He keeps them in his pockets anyway.'],
      ['choice', [
        { t: 'Arrest him. The crowd and the witness put him there', set: 'dezArrested', reply: [['narr', 'The crowd claps when the cuffs go on. Dez doesn\'t look at anybody.'], ['reyes', 'You didn\'t even ask him what he saw.']] },
        { t: 'Detain him, check his hands and his story first', set: 'dezHeard', npc: { dez: 1, reyes: 1 }, reply: [['narr', 'No gas smell on his hands or sleeves. He describes a big man, a ring of keys, a white truck.'], ['dez', 'You\'re the first one who asked.']] }]]], quiz: { les: 5, n: 2 },
      after: [['@think', 'Big, keys, white truck. Earl\'s best customer.', { if: ['dezHeard', 'f1earl'] }], ['@think', 'A ring of keys. Rosa said that too.', { if: ['dezHeard', 'f1rosa'] }]] },
    { at: 'Rosa\'s Bodega', inside: true, node: 'Rosa\'s', set: 'f1rosa', goal: 'Ask Rosa who bought gas cans this week', who: 'rosa', npc: 'rosa', say: [
      ['rosa', 'Two red cans, Tuesday. Big man. Keys on a ring like a janitor. Paid cash.'],
      ['rosa', 'But he wanted a receipt. For the company, he said. Who keeps a receipt for gas cans?'],
      ['narr', 'She digs the carbon copy out of a shoebox under the register. Printed name at the bottom: VH Property Svcs.'],
      ['@think', 'VH. The V on the truck door.'],
      ['rosa', 'The skater boy? He buys gum here. He didn\'t buy gas. I would remember.', { if: 'f1dez' }],
      ['rosa', 'And he came back yesterday for one more can. I said I was out. I wasn\'t.', { if: 'f1a' }]], quiz: { les: 7, n: 2 },
      after: [['rosa', 'He got in a white truck. Big Earl fixes every truck on this side of town. Earl would know it.', { unless: 'f1earl' }], ['rosa', 'Boone? That\'s his name? He paid cash. Cash people don\'t give names.', { if: 'f1earl' }]] },
    { at: 'Big Earl\'s Auto', inside: true, node: 'Earl\'s', set: 'f1earl', goal: 'Ask Big Earl about the white work truck', who: 'earl', npc: 'earl', say: [
      ['earl', 'White F-250, yeah. Boone Tackett. Does property for some company. Brings me three trucks a month.'],
      ['earl', 'Last month he paid me forty bucks to grind the logo off the door. Said they were rebranding.'],
      ['earl', 'And it\'s in my back bay right now. He wants it detailed, cab and bed.', { if: 'f1b' }], ['earl', 'I haven\'t touched it. I figured you\'d want the bed first.', { if: 'f1b' }],
      ['@think', 'VH Property Svcs on Rosa\'s receipt. Varga Holdings.', { if: ['f1rosa', 'chd0'] }], ['@think', 'VH Property Svcs on Rosa\'s receipt. The same company Boone drives for.', { if: 'f1rosa', unless: 'chd0' }],
      ['narr', 'Earl keeps wiping the same clean wrench.'],
      ['earl', 'Look. He\'s my biggest customer. If this comes back on me, I lose the shop.'],
      ['choice', [
        { t: 'Promise him his name stays out of it', set: 'earlPromise', npc: { earl: 1 }, reply: [['earl', 'Alright. Okay. Thank you. I\'ll call you if the truck comes in.', { unless: 'f1b' }], ['earl', 'Alright. Okay. Thank you. I\'ll leave that bed alone till you send somebody.', { if: 'f1b' }], ['@think', 'Can I actually promise that?']] },
        { t: '"Truth is, you may have to testify."', set: 'earlHonest', reply: [['earl', 'Yeah. I figured. ...Okay. Least you didn\'t lie to me.'], ['narr', 'He writes down the truck\'s plate and VIN from his service log and hands it over.']] }]]] },
    { at: 'Substation', inside: true, goal: 'Report back to Castillo at the Substation', who: 'castillo', pre: [{ at: 'Eastside Community Center', inside: true, onlyIf: 'dezHeard', set: 'lockSticker', goal: 'Coach Reyes says Dez remembered something', who: 'reyes', npc: 'reyes', say: [['reyes', 'He couldn\'t sleep. He kept drawing the truck on a napkin. Look at the back window.'], ['dez', 'There was a sticker. Orange. A padlock. Lock-It, I think. Like the storage place.'], ['reyes', 'You asked him first instead of cuffing him. So he kept thinking.'], ['castillo', '(over the radio) Bag the napkin.']] }] /* journey 210: hearing Dez out brings the sticker, and chapter 4 reads it */, say: [
      ['castillo', 'Who\'s setting them?'], /* journey 96: the cadet names him */
      ['choice', [
        { t: '"Boone Tackett. He does property for VH."', set: 'fSaid1', reply: [['castillo', 'Show me.'], ['choice', [
          { t: '"The receipt says VH. Earl says Boone drives for them."', if: ['f1rosa', 'f1earl'], set: 'fClue1', reply: [['castillo', 'Paper on both ends. Good.']] },
          { t: '"Dez saw a big man with keys. So did Rosa."', if: ['dezHeard', 'f1rosa'], set: 'fClue1', reply: [['castillo', 'Two people who\'d never met, same keys. Good.']] },
          { t: '"Earl ground the logo off. Marcus saw half a V."', if: ['f1earl', 'marcusStatement'], set: 'fClue1', reply: [['castillo', 'Half a logo in one district, the grinder in the other. Good.']] },
          { t: '"He fits, Sarge."', reply: [['castillo', 'Fit isn\'t proof. Count it.'], ['narr', 'You count it out loud. She nods at the receipt.']] }], 'She waits.', { noQuiet: 1 }]] },
        { t: '"The Dez kid. A witness puts him there."', reply: [['castillo', 'A witness saw him run. Running isn\'t a can of gas.'], ['choice', [
          { t: '"Then the man he ran from. Big, keys, white truck."', set: 'fSaid1', reply: [['castillo', 'Boone Tackett. Yes.']] },
          { t: '"Maybe both of them."', reply: [['castillo', 'A kid with clean hands and a man with a receipt. I know which I\'d bet on. Boone Tackett.']] }], 'She waits.', { noQuiet: 1 }]] },
        { t: '"Whoever wanted Ruth to sell."', reply: [['castillo', 'Somebody wanted it. Somebody else carried the can. Which one are we arresting first?'], ['choice', [
          { t: '"The one who carried it. Boone Tackett."', set: 'fSaid1', reply: [['castillo', 'Yes. The other one comes later.']] },
          { t: '"The one who wanted it."', reply: [['castillo', 'Wanting isn\'t a crime. Carrying the can is. Tackett first.']] }], 'She waits.', { noQuiet: 1 }]] }], 'Castillo doesn\'t answer for you.'],
      ['castillo', 'A name, a truck, a receipt. Good work.'],
      ['castillo', 'You made the arrest the crowd wanted. Now we find out if it was the right one.', { if: 'dezArrested' }],
      ['castillo', 'Reyes vouches for the kid. That buys him nothing in court. It buys us time.', { if: 'dezHeard' }],
      ['castillo', 'Earl\'s scared. You promised him something you can\'t control. Courts subpoena who they want.', { if: 'earlPromise' }],
      ['castillo', 'You told Earl the truth when a lie was easier. He\'ll remember that when it counts.', { if: 'earlHonest' }],
      ['castillo', 'And a storage sticker on a napkin. Lock-It. We\'ll want that.', { if: 'lockSticker' }],
      ['@think', 'Ruth\'s porch rail. She kept touching it.'],
      ['castillo', 'Close out your district final first. Then Riverside. Fire Station 3 will want to see what\'s left of that attic.', { unless: 'chd2' }], ['castillo', 'Close out your district final first. Fire Station 3 already read that attic. Now we know who carried the can.', { if: 'chd2' }]], reward: { rp: 200, loot: 'u' } }
  ] },
  { d: 2, title: 'What the Fire Said', sub: 'Riverside · 1800 hrs', nodes: { leads: [1, 2, 3], need: 3 },
    opp: { from: [1, 6], to: 4, beats: [['f2a', 'Riverside, the marina office says the boat in slip nine sold this morning. Cash buyer. Owner is Owen Shaw.'], ['f2b', 'Riverside, the fire marshal\'s office amended the Palmetto Row fire report overnight. Reason given: clerical.'], ['f2c', 'Riverside, Varga Holdings counsel requested Fire Station 3\'s Maple Court file at six this morning.']] }, steps: [
    { at: 'Fire Station 3', inside: true, goal: 'See Firefighter Sam at Fire Station 3', who: 'sam', npc: 'sam', say: [
      ['sam', 'Fire talks if you let it. Look here.'],
      ['narr', 'He lays a charred floorboard from Maple Court on the bay floor. The burn is deepest at the bottom, in a long puddle shape.', { if: 'chd1' }], ['narr', 'He lays a charred floorboard on the bay floor. A vacant unit on Maple Court, Eastside. The burn is deepest at the bottom, in a puddle shape.', { unless: 'chd1' }],
      ['sam', 'Fire climbs. It burns up and out. When the floor burns worst, something was poured on the floor.'],
      ['sam', 'Funny thing. The inspector signed this one off as electrical. Same guy signed off a shed fire on Palmetto Row, downtown.', { intro: 1 }],
      ['@think', 'A wiring fire that starts in a puddle.']], quiz: { les: 9, n: 2 },
      after: [['sam', 'Owen Shaw. Deputy inspector. He keeps a boat at the marina. Go easy. He used to be good.'], ['sam', 'Miss Pearl at the Bayou has watched this river burn before. And Varga cuts a ribbon on the Riverwalk today.', { if: 'chd0' }], ['sam', 'Miss Pearl at the Bayou has watched this river burn before. And a developer, Celeste Varga, cuts a ribbon on the Riverwalk today.', { unless: 'chd0' }], ['sam', 'I\'ll have the lab back by the time you\'ve seen all three.']] },
    { at: 'Bayou Senior Apartments', inside: true, node: 'Pearl', set: 'f2pearl', goal: 'Visit Miss Pearl at the Bayou Senior Apartments', who: 'pearl', npc: 'pearl', say: [
      ['pearl', 'Sit. You\'re too tall to talk to standing up.'],
      ['narr', 'She has a shoebox of newspaper clippings on her lap before you\'ve finished explaining. She already knew why you came.'],
      ['pearl', 'Nineteen seventy-nine. Eleven buildings on the river blocks. Electrical, electrical, electrical.'],
      ['pearl', 'By eighty-one it was a parking garage. Nobody went to jail. Some people went to Boca.'],
      ['pearl', 'Fire is the cheapest way to change who owns a neighborhood. Always has been.'],
      ['pearl', 'Varga? I have her daddy in here. Varga Hardware, July of seventy-nine. Electrical, they said.', { if: 'f2varga' }],
      ['pearl', 'You met the inspector. Did he look at you when he said wiring? They never look at you.', { if: 'f2shaw' }]] },
    { at: 'Riverside Marina', node: 'Marina', set: 'f2shaw', goal: 'Find Inspector Owen Shaw at the Riverside Marina', who: 'shaw', say: [
      ['narr', 'Shaw is sitting on the stern of a boat with a FOR SALE sign zip-tied to the rail. He sees your uniform and puts down his coffee.', { unless: 'f2a' }],
      ['narr', 'Shaw is sitting on the stern of a boat with SOLD written across the FOR SALE sign in marker. He sees your uniform and puts down his coffee.', { if: 'f2a' }],
      ['shaw', 'Maple Court. I figured somebody would come.'],
      ['shaw', 'You want to know how I decide electrical. Thirty seconds into an attic, an old building, old wiring. It\'s usually wiring.'],
      ['narr', 'He says usually twice. He doesn\'t look at the floorboard photo when you hold it up.'],
      ['narr', 'His laptop is open on the bench. The Palmetto Row report, amended at two in the morning.', { if: 'f2b' }],
      ['@think', 'Electrical, electrical, electrical. Pearl said it like a prayer.', { if: 'f2pearl' }],
      ['choice', [
        { t: '"You falsified two reports. Say it."', set: 'shawPushed', reply: [['shaw', 'I\'m done talking. Call my union rep.'], ['narr', 'He goes below deck and shuts the hatch.']] },
        { t: '"Walk me through the attic. Just what you saw."', set: 'shawRoom', npc: { shaw: 1 }, reply: [['shaw', '...The floor. I saw the floor. I wrote down what I saw.'], ['shaw', 'Then I wrote it again. Different.'], ['narr', 'He looks at the FOR SALE sign for a long time.']] },
        { t: '"Talk to me or I go to your chief today."', set: 'shawThreat', reply: [['shaw', 'Go ahead. My chief signs what I sign.'], ['narr', 'He picks his coffee back up. His hand is shaking.']] }]]], quiz: { les: 11, n: 2 },
      after: [['castillo', '(over the radio) The ribbon cutting is still going on the Riverwalk. Go stand where she can see you.', { unless: 'f2varga' }]] },
    { at: 'Riverwalk', node: 'Riverwalk', set: 'f2varga', goal: 'Watch Celeste Varga\'s ribbon cutting on the Riverwalk', who: 'varga', say: [
      ['narr', 'Townhomes with river views. A brass band. Kids from the youth league in matching shirts with VARGA HOLDINGS on the back.'],
      ['varga', 'Officer. Cadet? Dana Castillo\'s cadet. I make a point of knowing who\'s new.'],
      ['varga', 'My father had a hardware store two blocks from here. It burned when I was nine. Nobody rebuilt it.'],
      ['varga', 'So I rebuild. That\'s all this is.'],
      ['@think', 'Her father\'s store. Pearl has the clipping.', { if: 'f2pearl' }],
      ['narr', 'She looks at you one beat longer than at anyone else. Somebody told her you were at the marina.', { if: 'f2shaw' }],
      ['narr', 'She presses a card into your hand. On the back, handwritten: dinner, any night. The whole team is welcome.'],
      ['choice', [
        { t: 'Hand the card back politely', set: 'vargaDecline', trust: 1, reply: [['varga', 'Of course. Rules. I like that in a person. It makes them predictable.']] },
        { t: 'Keep the card, say you\'ll think about it', set: 'vargaCard', reply: [['varga', 'Do. I find most people think about it for exactly one week.'], ['@think', 'Why did I keep it?']] },
        { t: '"Tell me about Maple Court."', set: 'vargaAsk', reply: [['varga', 'Terrible thing. I sent flowers to the woman next door.'], ['narr', 'Her smile doesn\'t change. A man in a gray suit appears at her elbow. Her lawyer. He was standing there the whole time.']] }]]], quiz: { les: 13, n: 2 } },
    { at: 'Fire Station 3', inside: true, node: 'The lab', goal: 'Get the lab results from Sam at Fire Station 3', who: 'sam', npc: 'sam', pre: [{ at: 'Substation', inside: true, onlyIf: 'vargaCard', set: 'fCardLog', goal: 'Log Varga\'s card with Sgt. Whitfield', who: 'whitfield', say: [['whitfield', 'That card. In your pocket.'], ['narr', 'Dinner, any night. The whole team is welcome. He reads it twice and holds out an evidence envelope.'], ['whitfield', 'Logged. Initial here.'], ['@think', 'One week, she said. It didn\'t get one.']] }] /* journey 210: keeping her card adds logging it */, say: [
      ['sam', 'Lab came back on the Maple Court floor. Gasoline. Plain old pump gas.'],
      ['sam', 'That\'s not wiring. It never was.'],
      ['sam', 'Her lawyer asked for our file at six this morning. I sent him the lab. All of it.', { if: 'f2c' }],
      ['castillo', '(over the radio) So who called it wiring, and why?'], /* journey 96 */
      ['choice', [
        { t: '"Shaw. Somebody paid him to see wiring."', set: 'fSaid2', reply: [['castillo', '(over the radio) What makes it paid and not lazy?'], ['choice', [
          { t: '"He wrote it twice. Different the second time."', if: 'shawRoom', set: 'fClue2', reply: [['castillo', '(over the radio) A first draft he didn\'t burn. Good.']] },
          { t: '"A boat he can\'t afford, up for sale the week we came."', if: 'f2shaw', set: 'fClue2', reply: [['castillo', '(over the radio) Money in, money out. Good.']] },
          { t: '"Same as seventy-nine. Electrical, every time, then a buyer."', if: 'f2pearl', set: 'fClue2', reply: [['castillo', '(over the radio) Pearl\'s shoebox. Good.']] },
          { t: '"Lazy doesn\'t amend a report at two in the morning."', if: 'f2b', set: 'fClue2', reply: [['castillo', '(over the radio) No. It doesn\'t. Good.']] },
          { t: '"He just seemed guilty."', reply: [['castillo', '(over the radio) Seeming isn\'t evidence. Go over what you saw.'], ['narr', 'You go over it. The boat. The word usually, twice.']] }], 'Sam waits with you.', { noQuiet: 1 }]] },
        { t: '"An honest mistake. Old building, old wiring."', reply: [['sam', 'It started in a puddle on the floor. Wiring\'s in the walls.'], ['choice', [
          { t: '"Then he saw the puddle and wrote wiring. On purpose."', set: 'fSaid2', reply: [['sam', 'That\'s what I\'ve been afraid to say out loud.']] },
          { t: '"Maybe he missed the floor."', reply: [['sam', 'He\'s been doing this since before I got here. He misses the floor twice? No. He saw it.']] }], 'Sam waits.', { noQuiet: 1 }]] },
        { t: '"Varga. She wrote it herself."', reply: [['castillo', '(over the radio) She doesn\'t sign fire reports. Somebody with a patch does.'], ['choice', [
          { t: '"Shaw signed. She paid."', set: 'fSaid2', reply: [['castillo', '(over the radio) That\'s the shape of it.']] },
          { t: '"Then somebody forged his name."', reply: [['castillo', '(over the radio) He didn\'t look at the photo. Men with forged names look. It\'s Shaw.']] }], 'Sam waits.', { noQuiet: 1 }]] }], 'Sam doesn\'t answer for you.'],
      ['sam', 'And the kid you booked? His clothes came back clean. No gas on him. Not a drop.', { if: 'dezArrested' }],
      ['narr', 'Dez is released at four in the afternoon. Nobody claps. He lost his job at the skate shop while he sat in a cell.', { if: 'dezArrested' }],
      ['sam', 'Good thing you didn\'t lock that skater kid up. His clothes are clean. He was telling the truth.', { if: 'dezHeard' }],
      ['castillo', '(over the radio) Logged that card? Good. She\'ll hear about it.', { if: 'fCardLog' }],
      ['castillo', '(over the radio) Boone\'s truck pings at a storage place in Industrial Park every night. Get your district final behind you. Then we go look.', { if: 'chd1', unless: 'chd3' }], ['castillo', '(over the radio) Somebody runs the gas to these fires in a white truck. It pings at a storage place in Industrial Park every night.', { unless: ['chd1', 'chd3'] }], ['castillo', '(over the radio) Industrial Park already opened his storage unit for us. Get your district final behind you.', { if: 'chd3' }]], reward: { rp: 250, loot: 'r' } }
  ] },
  { d: 3, title: 'The Unit at the End of the Row', sub: 'Industrial Park · 2200 hrs',
    opp: { from: [2, 5], to: 2, beats: [['f3a', 'Industrial units, Lock-It Storage reports a white truck at unit 31 for forty minutes at one this morning. Gone before patrol arrived.'], ['f3b', 'Industrial, Lock-It\'s night guard says unit 31 has a second padlock on it today.'], ['f3c', 'Industrial, Coastline Freight reports a man with a ring of keys walking the loading dock after hours. Varga Holdings property.']] }, steps: [
    { at: 'Lock-It Storage', open: 1, goal: 'Meet Castillo at the Lock-It Storage gate', who: 'castillo', say: [
      ['narr', 'Castillo meets you at the Lock-It Storage gate, her engine still ticking.'], ['castillo', 'Lock-It Storage. Boone rents unit thirty-one under a company name. He\'s there every night around one.', { if: 'chd1' }], ['castillo', 'Lock-It Storage. A man named Boone Tackett rents unit thirty-one under a company name. White truck. There every night around one.', { unless: 'chd1' }],
      ['castillo', 'Lock-It. The sticker Dez drew on a napkin. Same place.', { if: 'lockSticker' }],
      ['castillo', 'He was there last night, forty minutes. Whatever he moved, he moved.', { if: 'f3a' }],
      ['castillo', 'We go look. We don\'t touch anything we don\'t have a right to touch.'],
      ['@think', 'She said that like she\'s said it before. Like somebody didn\'t listen once.']], quiz: { les: 17, n: 3 } },
    { at: 'Lock-It Storage', goal: 'Look at unit 31 at Lock-It Storage', who: 'carl', npc: 'carl', say: [
      ['narr', 'Unit thirty-one is at the end of the row. The roll-up door has a dent in it the size of a truck bumper. Fresh scrapes in the paint.'],
      ['carl', 'Night guard. Carl. I know what you\'re here for. That guy gives me the creeps.'],
      ['carl', 'He put a second lock on it this afternoon. Brand new. Still had the sticker on it.', { if: 'f3b' }],
      ['narr', 'He holds up a key on a lanyard.'],
      ['carl', 'Master key. I can pop that door right now. Nobody would ever know.'],
      ['choice', [
        { t: 'Wait for a warrant. Watch the door till then', set: 'warrantFire', reply: [['narr', 'Castillo calls the on-call judge at 2:40. The warrant is signed at 3:55. You watch the dented door for an hour and fifteen minutes.'], ['castillo', 'Longest hour of police work there is. Also the most important.']] },
        { t: 'Let Carl open it', set: 'carlOpened', reply: [['narr', 'The door rattles up. Gas cans. A map of Maple Court with four units circled. A key ring with a Varga Holdings tag.', { intro: 1 }], ['castillo', 'Close it. Right now.'], ['castillo', 'Everything in there just became evidence nobody can ever use. Including us.']] }]],
      ['narr', 'With the warrant, the door goes up on camera. Six gas cans. A map of Maple Court with four units circled. A key ring with a Varga Holdings tag.', { if: 'warrantFire', unless: 'f3a', intro: 1 }],
      ['narr', 'With the warrant, the door goes up on camera. Four gas cans, two clean squares in the dust. A map of Maple Court with four units circled. A key ring with a Varga Holdings tag.', { intro: 1, if: ['warrantFire', 'f3a'] }],
      ['@think', 'Two cans gone. He took them somewhere last night.', { if: 'f3a' }]], quiz: { les: 18, n: 3 } },
    { at: 'Coastline Freight', goal: 'Respond to the warehouse fire at Coastline Freight', who: 'gerald', npc: 'gerald', say: [
      ['velvet', '(over the radio) All units, structure fire, Coastline Freight warehouse, Varga Holdings property. Caller says a worker is still inside.'],
      ['narr', 'Black smoke rolls out of the top of the loading door. Somebody is pounding on the inside of a side door. Fire is four minutes out.'],
      ['@think', 'The man with the keys on the loading dock. That was him, looking.', { if: 'f3c' }],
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
      ['castillo', 'Varga Holdings is Celeste Varga. Developer. She owns that warehouse, and the lots that keep burning.', { unless: ['chd0', 'chd2'] }], ['castillo', 'Why would she burn her own warehouse?'], /* journey 96 */
      ['choice', [
        { t: '"Insurance, and nothing left to subpoena."', set: 'fSaid3', reply: [['castillo', 'What was in there worth burning?'], ['choice', [
          { t: '"Two cans left unit 31 the night before. They went somewhere."', if: 'f3a', set: 'fClue3', reply: [['castillo', 'Yes. Good.']] },
          { t: '"Something on that dock. The man with her keys walked it the night before."', if: 'f3c', set: 'fClue3', reply: [['castillo', 'Checking what would burn. Good.']] },
          { t: '"A worker who\'d seen Boone come and go."', if: 'heldLine', set: 'fClue3', reply: [['castillo', 'Gerald\'s alive because you stayed outside. Now he\'s a witness. Good.']] },
          { t: '"I don\'t know yet."', reply: [['castillo', 'Honest. Find out before Justice Row.']] }], 'She waits.', { noQuiet: 1 }]] },
        { t: '"She didn\'t. Boone went rogue."', reply: [['castillo', 'Boone does nothing she doesn\'t pay for. Try again.'], ['choice', [
          { t: '"Then she ordered it. Insurance and cleanup."', set: 'fSaid3', reply: [['castillo', 'That\'s my read.']] },
          { t: '"Then he\'s scared of her."', reply: [['castillo', 'He is. That\'s why he burned it for her.']] }], 'She waits.', { noQuiet: 1 }]] }], 'Castillo doesn\'t answer for you.'],
      ['castillo', 'Somebody came by the front desk an hour ago asking for you. Gray hat. Fire marshal patch.'],
      ['shaw', 'I wrote two reports on Maple Court. The real one\'s in my truck. Here.', { if: 'shawRoom' }],
      ['narr', 'A carbon copy, his handwriting. Low burn pattern, possible accelerant, recommend lab. Crossed out and rewritten: electrical.', { if: 'shawRoom' }],
      ['shaw', 'She paid off my boat. I told myself it was a loan. Ask me anything. I\'ll say it in court.', { if: 'shawRoom' }],
      ['castillo', 'Shaw\'s union lawyer called. He won\'t say a word without a deal. You pushed him into a corner, and he stayed there.', { if: 'chd2', unless: 'shawRoom' }], ['castillo', 'He left a card. Deputy fire inspector, Riverside. He\'ll talk to you and nobody else, he says. Not yet.', { unless: ['chd2', 'shawRoom'] }],
      ['castillo', 'You told a man to admit a felony on his own boat. Nobody does that. People talk when they\'re given somewhere to go.', { if: 'shawPushed' }],
      ['castillo', 'You threatened him with his chief. His chief signed the same reports. Never threaten with something you don\'t control.', { if: 'shawThreat' }],
      ['castillo', 'One district final between you and Justice Row. That\'s where we find out what all of this is worth.', { if: 'chall' }], ['castillo', 'One district final, then the rest of the case. Justice Row waits until every piece of it is in.', { unless: 'chall' }]], reward: { rp: 300, loot: 'r' } }
  ] },
  { d: 4, title: 'The Whole Truth', sub: 'Justice Row · 0200 hrs',
    opp: { from: [3, 4], to: 3, beats: [['f4a', 'Justice Row, Varga Holdings counsel filed an emergency motion at one this morning to seal the Maple Court rezoning file.'], ['f4b', 'Justice Row, a silver sedan with a driver is idling at the courthouse loading dock, engine running.'], ['f4c', 'Justice Row, the jail says Tackett asked to call a number that isn\'t his lawyer\'s. Request denied.']] }, steps: [
    { at: 'County Courthouse', open: 1, goal: 'Meet Castillo on the courthouse steps', who: 'castillo', say: [
      ['narr', 'Castillo is on the County Courthouse steps when you pull up, a thick folder under one arm.'], ['castillo', 'The State Attorney read everything last night. Every statement, every receipt, the lab, the unit.'],
      ['castillo', 'There\'s a warrant for Celeste Varga. Conspiracy, arson, insurance fraud. She\'s at the courthouse filing her rezoning appeal.', { if: 'warrantFire' }],
      ['castillo', 'There\'s no warrant for Varga. The unit was opened without one, so everything inside it is gone. We have Boone, and Boone isn\'t talking.', { unless: 'warrantFire' }],
      ['@think', 'One hour and fifteen minutes. That was the whole case.', { if: 'warrantFire' }],
      ['@think', 'Carl\'s key. One second. That was the whole case.', { unless: 'warrantFire' }],
      ['castillo', 'The warehouse. You told me why she\'d burn it, and the State Attorney wrote it down.', { if: 'fClue3' }]] },
    { at: 'Clerk of Court', inside: true, goal: 'Pull the rezoning file from Clerk Hattie', who: 'hattie', npc: 'hattie', say: [
      ['hattie', 'Varga Holdings, Maple Court rezoning. To call a block blighted, you need three documented blighting incidents.'],
      ['hattie', 'They listed four. Four fires. Typed up neat as a pin, with the fire marshal\'s signature on two of them.'],
      ['narr', 'She taps the signature line. Owen Shaw.'],
      ['hattie', 'Her lawyer tried to seal this at one in the morning. I hadn\'t gone home yet. Funny how that works.', { if: 'f4a' }]], quiz: { les: 19, n: 2 },
      after: [['hattie', 'Go on, honey. Do it so nobody can say you didn\'t.']] },
    { at: 'County Courthouse', inside: true, goal: 'Find Celeste Varga at the County Courthouse', who: 'varga', say: [
      ['narr', 'Castillo stops you at the metal detectors. Varga is at the far end of the hall, forty feet in.', { if: 'warrantFire' }], ['castillo', '(quietly, at your shoulder) Is she leaving today?', { if: 'warrantFire' }], /* chapter 5's call at the door, as in The Gray Sedan */
      ['choice', [
        { t: '"Varga is leaving today. We take her in here, now."', set: 'fSaid4', reply: [['castillo', 'What makes it today?'], ['choice', [
          { t: '"Her driver is at the loading dock with the engine running."', if: 'f4b', set: 'fClue4', reply: [['castillo', 'A car at the back door. Good.']] },
          { t: '"Her lawyer tried to seal the file at one in the morning."', if: 'f4a', set: 'fClue4', reply: [['castillo', 'People staying put don\'t hide the paper at one a.m. Good.']] },
          { t: '"Boone tried to call a number that isn\'t his lawyer\'s."', if: 'f4c', set: 'fClue4', reply: [['castillo', 'Somebody warning somebody. Good.']] },
          { t: '"She can\'t drive away from a metal detector."', reply: [['castillo', 'True. Tell me what she did this morning.'], ['narr', 'You go through it. She checks her watch once, then nods.']] }], 'She waits.', { noQuiet: 1 }]] },
        { t: '"She\'s filing an appeal. She\'s staying for the ruling."', reply: [['castillo', 'People who file at two in the morning don\'t plan to wait for a ruling.'], ['choice', [
          { t: '"Then we go in now, before the car."', set: 'fSaid4', reply: [['castillo', 'Yes.']] },
          { t: '"Let her come out to us."', reply: [['castillo', 'Outside she has a driver. In here she has a metal detector. Here.']] }], 'She waits.', { noQuiet: 1 }]] }], { if: 'warrantFire' }],
      ['varga', 'Cadet. Dana\'s cadet. I wondered which of you it would be.'],
      ['varga', 'You still have my card. Everybody keeps the card.', { if: 'vargaCard', unless: 'fCardLog' }],
      ['varga', 'You logged my card. In an evidence envelope. I heard. I was almost proud of you.', { if: 'fCardLog' }],
      ['narr', 'Through the window, her driver at the loading dock, engine running. She was leaving early.', { if: 'f4b' }],
      ['varga', 'You handed my card back. I should have known then.', { if: 'vargaDecline' }],
      ['varga', 'You asked me about Maple Court in front of forty people. My lawyer still talks about it.', { if: 'vargaAsk' }],
      ['narr', 'She doesn\'t stand up. She finishes signing her appeal first.', { if: 'warrantFire' }],
      ['choice', [
        { t: '"Celeste Varga, you\'re under arrest."', set: 'firmArrest', reply: [['castillo', 'Ms. Varga, there\'s a warrant. The cadet will explain what happens next. Hands where we can see them.']] },
        { t: '"Go ahead. Say what you came to say."', set: 'heardOffer', reply: [['varga', 'Everybody has a number. Your academy loans, your mother\'s house. Write it on the back of the card.'], ['castillo', 'That\'s a bribe offered to two officers. Write down the time, cadet.']] }], { if: 'warrantFire' }],
      ['choice', [
        { t: 'Watch her walk out of the building', set: 'vargaWalked', reply: [['narr', 'She gathers her papers, nods to you like a neighbor, and walks out into the sun. Her driver is already at the curb.'], ['castillo', 'This is what an hour costs.']] },
        { t: '"This isn\'t over."', set: 'vargaWarned', reply: [['varga', 'Nothing ever is, cadet. That\'s what makes it interesting.'], ['castillo', 'Don\'t give her lines. She collects them.']] }], { unless: 'warrantFire' }]], quiz: { les: 19, n: 3 },
      after: [['varga', '...I want my lawyer.', { if: 'warrantFire' }]] },
    { at: 'County Jail', inside: true, goal: 'Finish the booking at the County Jail', who: 'ramos', npc: 'ramos', say: [
      ['ramos', 'Search again before they come through my door. I don\'t care who searched upstairs.'],
      ['ramos', 'Two bookings today on your case. Tackett and Varga. Same lawyer, different floors.', { if: 'warrantFire' }],
      ['ramos', 'Just Tackett. He asked me if anybody called for him. Nobody did.', { unless: 'warrantFire' }],
      ['ramos', 'Tackett wanted a call to a number that wasn\'t his lawyer\'s. Everybody gets a call. Not that one.', { if: 'f4c' }]], quiz: { les: 20, n: 3 },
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
      ['ruth', '(on your work cell) The bank called. Nobody\'s buying my house. I\'m going to repaint the rail. You come see it.', { if: 'shawRoom' }],
      ['dez', 'Hey. The skate shop hired me back. Coach told them what you did.', { if: 'dezHeard' }],
      ['narr', 'Dez skates past the plaza without stopping. He sees you. He keeps going.', { if: 'dezArrested' }],
      ['earl', '(on your work cell) They subpoenaed me. You said they wouldn\'t. I went anyway. Don\'t ever promise me something again.', { if: 'earlPromise' }],
      ['earl', '(on your work cell) Testified. Hands were shaking the whole time. Glad I knew it was coming.', { if: 'earlHonest' }],
      ['castillo', 'You stood at that warehouse door and kept your feet outside it. That\'s the hardest thing this job asks.', { if: 'heldLine' }],
      ['castillo', 'Every time I asked what it meant, you told me why, with things you\'d found. Not once on a feeling.', { if: ['fClue0', 'fClue1', 'fClue2'] }],
      ['castillo', 'You named it in Central. Clearing lots. You were right on day one.', { if: 'fSaid0', unless: ['fClue0', 'fClue1', 'fClue2'] }],
      ['castillo', 'Boone, Shaw, the warehouse. You called each one before the paper did.', { if: ['fSaid1', 'fSaid2', 'fSaid3'] }],
      ['tasha', '(on your work cell) Saw it on the news. Forty keys. I told you I know that smell.', { if: 'f0tasha' }],
      ['castillo', 'You read the room at the door, and you were right about her. That\'s the last piece.', { if: ['fSaid4', 'fClue4'] }],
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
      ['varga', 'Have lunch with me at Objection! Espresso. My treat. Bring your sergeant if she\'ll come.']],
    ch: [{ t: '"Got a minute to talk?"', set: 'vgAsk', good: 1, reply: [['varga', 'Here? On the street? How charming.'], ['varga', 'I have every minute you want. Ask about anything but Maple Court. My lawyer gets jealous.']],
        note: 'Talked with Celeste Varga at {at}, consensual. She offered lunch. Declined. Will not discuss Maple Court without counsel.', cas: ['Good. You asked, she stayed, you wrote it down.', 4] },
      { t: '"Step out of the car, please."', set: 'vgOrder', reply: [['varga', 'On what grounds, officer? I\'m parked. I\'m on the phone. I\'m a taxpayer.'], ['narr', 'The window goes up. The car pulls away, signaling.']],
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
    ch: [{ t: '"I\'m sorry about your father."', set: 'vgSorry', good: 1, reply: [['varga', '...Thank you. Nobody says that. They say "ancient history."'], ['narr', 'For a second she looks nine years old. Then she doesn\'t.']],
        note: 'Celeste Varga at {at}. Talked about her father\'s store, burned 1979. Marshal called it wiring.', cas: ['You let her talk. People like her tell you everything if you let them.', 3] },
      { t: '"Where\'s Boone Tackett?"', set: 'vgPush', reply: [['varga', 'Ask my lawyer. I\'m sure he\'ll find time for you.']],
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

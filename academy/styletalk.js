// The city notices how you work (owner's call, 2026-12-26: "Every playstyle is catered to"; the playstyle audit's
// Journey share). Through playstyle.js, one place that reads the save's style, the regulars and your partner each
// notice the kind of officer you've become and treat you that way:
//   a talker gets confided in (something they haven't told anyone; a friend's trust),
//   an observer gets asked what they noticed (insight),
//   a by-the-book officer gets asked to explain a rule, in plain words (RP; the firearms ones wait for their page),
//   a fast responder gets the road talk (a way through that nobody else uses; RP),
//   a community builder gets invited (a seat at their table; a friend's trust),
//   an explorer gets told about a hidden place (a found page, with its year on the timeline).
// One regular a district for each style, so every style hears from someone in every district, in any order. A hybrid
// (builds.js) gets one more beat that only that pair could earn: a piece of an older story, told because you both
// listened and looked (or listened and knew the rule...), a page for the Lore tab. In the car, your partner has a word
// for your style too, once (cartalk.js asks CAR below for a story before its own).
// Loop: drive the city -> the city remembers -> your career grows. Reads the style (playstyle.js) and the talk you've
// had (S.thDone); feeds friendship (S.npc), insight, RP, the Lore tab and timeline (story.js LORE), partner trust.
// Lazy: truths.js loads it; its check rides the truths' one-second tick and pays a finished talk once.
import { THREADS } from './convo.js';
import { LORE } from './story.js';
import { styles, STYLE_NAME } from './playstyle.js';
import { BYNAME, PLANS, SECRETS } from './interiors.js';

// inside as well as outside (owner's call, 2026-12-26): Ms. Okafor's Central Library gets its own floor, and the table
// she told an observer about is in it. Three search spots in plan order: the stacks, the directory table, the return slot
export const LIBRARY = { name: 'Central Library', floor: 'carpet', floor2: 'wood', rug: '#7f1d1d', wall: '#8b7355', blurb: 'Ms. Okafor\'s stacks, the long reading tables, the public computers and the return slot.', plan: [
  '#1##1##6##3##1##1###',
  '#ss.ss.ss.ss.ss.ss.#',
  '#..................#',
  '#ss.ss*ss.ss.ss.ss.#',
  '#..................#',
  '#.TTh..TTh...kk.kk.#',
  '#.h*...........h...#',
  '#..........P.......#',
  '#.cccc@cc.....*....#',
  '#.......?..........#',
  '#########D##########'] };
export const LIB_SPOTS = [
  ['The Highlighted Vehicle Operations Chapter', 'Every single line is yellow. A previous cadet was here.'],
  ['The 1951 City Directory', 'Page 212 is soft from turning. Beside one line, Sorensen, A., tailor, 14 Bay Street, a column of small pencil ticks, one for every Tuesday.'],
  ['The Return Slot', 'A cardboard box under the slot for whatever comes back with no card. On top: a library book due in 1962, and a note in shaky ink, "Sorry. Moved to Ohio. It was a good book."']];
const LIB_PAGE = { id: 'sty_lib_dir', title: 'Tuesdays at Page 212', text: 'In the Central Library\'s 1951 city directory, page 212, the line for Sorensen, A., tailor, 14 Bay Street, has a pencil tick beside it for every Tuesday someone has read it. The shop burned in 1952.' };

const orTold = (S, id) => !!((((S.ever || {}).kn || {}).or || {})[id]); /* origins.js: the rule's page is yours */
// [regular, style, the thread (o your opener, a their answer, r your three replies), the page for an explorer]
export const REG = [
  // ---- Central ----
  ['dot', 'talker', { o: 'You\'ve topped off that cup three times, Dot.', a: ['You\'re easy to talk to. You know that? Half the cops in here just nod.', 'So. I put in for the day shift at the hospital cafeteria. I haven\'t told Hal at the counter. Twenty years of nights.'],
    r: [['w:Twenty years earns you some daylight.', 'That\'s what my daughter says. She says I\'ve never seen a noon.'], ['c:What\'s stopping you from telling him?', 'He\'ll say fine. That\'s what scares me. That nobody will miss the night girl.', [['w:I\'d miss the night girl.', '(laughs, and wipes her eyes with the order pad) Get out of here. Your eggs are getting cold.']]], ['s:Tell him tonight, before the rush.', 'Before the rush. Okay. You sound like a cop. In a good way.']] }],
  ['okafor', 'observer', { o: 'You look like you\'re counting something, Ms. Okafor.', a: ['I am. You notice things, so I\'ll ask you. A man reads the 1951 city directory every Tuesday. Same table, same page.', 'He never checks it out. He leaves a pencil mark in the margin. What would you look at first?'],
    r: [['c:Whose name is next to the mark?', 'Good. Go and look, if you like: the directory table, inside, by the stacks. I\'ll find out if the man shares the name.'], ['s:I\'d look at which hour he comes in.', 'Ten past four. The hour the old Bay Street shops closed. You\'re right, that\'s something.'], ['w:Maybe he\'s just remembering someone.', 'Maybe. People do read their way home. I\'ll leave him the table.']] }],
  ['pruitt', 'book', { o: 'You\'ve got that look, Sergeant. Like a pop quiz.', a: ['You\'re a by-the-book one. Good. Then tell me, in your words, not the manual\'s.', 'Kid steals a hubcap, runs a red light. Why don\'t we chase him through downtown at noon?'],
    r: [['s:The chase is more dangerous than the hubcap.', 'That\'s the whole rule in nine words. Weigh the risk to everybody against what he did.'], ['c:Because we can find him later, safely?', 'Usually you can. A plate, a face, a mother. The street doesn\'t have to pay for it today.'], ['f:Because hubcaps are cheaper than lawsuits?', '(snorts) Cheaper than funerals. That\'s the part they don\'t print. Good answer anyway.']] }],
  ['marcus', 'driver', { o: 'You ride this whole grid every day, Marcus?', a: ['Every day. You drive like you\'ve got somewhere to be, so here\'s one for free.', 'The alley behind the library runs clear to the Transit Center. No lights, no lefts. Delivery trucks only before nine.'],
    r: [['s:Before nine. Got it.', 'After nine it\'s my alley. Don\'t clip me.'], ['c:Why doesn\'t anyone use it?', 'It looks like a dead end from Main. It isn\'t. Most people never drive close enough to find out.'], ['f:You\'re giving away trade secrets.', 'I\'ve got forty more. That\'s the free one.']] }],
  ['delgado', 'community', { o: 'You\'re setting out a lot of chairs, Mr. Delgado.', a: ['First Light Chapel\'s hall, Sunday after church. The cart people feed whoever comes. Every cart, one table.', 'You know half the street by name now. Come sit. In the uniform, out of it, I don\'t care. Just sit.'],
    r: [['w:I\'ll be there. I\'ll bring napkins.', 'Napkins! Finally someone useful. Mrs. Okafor brings books. Nobody eats books.'], ['c:Who usually comes?', 'Everybody who has nobody to eat with on Sunday. More than you\'d think.'], ['s:I\'ll come if I\'m off shift.', 'If you\'re on shift, come on your break. The chair waits.']] }],
  ['kevin', 'explorer', { o: 'What\'s behind that door, Kevin? It says NO ACCESS.', a: ['You\'ve been everywhere else in this city, so okay. The tower\'s basement still has the old pneumatic tubes.', 'Brass. 1958. They ran from the tower to the post office under Main. One still has a canister stuck in it.'],
    r: [['c:What\'s in the canister?', 'Nobody knows. The cap says P.O. 14. I\'m not unscrewing anything that old.'], ['f:Are you sure it\'s not a bomb?', '(laughs) If it were, it\'s had sixty years. It\'s probably a payroll slip.'], ['w:Thanks for showing me.', 'People usually want the Wi-Fi password. You wanted the basement.']] },
    ['The Tube Under Main', 'Brass pneumatic tubes, laid in 1958, still run from the tower basement to the old post office under Main Street. One canister never arrived. Its cap reads P.O. 14.']],
  // ---- Eastside ----
  ['kim', 'talker', { o: 'Slow night, Mr. Kim?', a: ['Slow. Good. You listen, so I tell you. My son wants to sell the laundromat when I retire.', 'I said yes. I did not tell him the six o\'clock rope is in the back room. My father\'s rope.'],
    r: [['w:The rope should stay in the family.', 'Yes. But who rings the bell then? My son does not know the bell.'], ['c:Have you told your son about the bell?', 'No. He thinks I go to church at six. Thirty years. (laughs) Maybe I tell him.'], ['s:Show him the rope before you sign.', 'Before. Yes. Then he decides with all of it in his hands. Thank you, officer.']] }],
  ['ruth', 'observer', { o: 'You\'ve been watching the street a long time today, Ruth.', a: ['I always am, dear. You\'re a noticer too. So tell me.', 'The blue house on the corner. The mail piles up Monday, and by Wednesday it\'s gone. Nobody goes in. What do you make of that?'],
    r: [['c:Does the porch light change?', 'Oh, you\'re good. It\'s on a timer. Off at eleven, every night, exact.'], ['s:I\'d ask the carrier who picks it up.', 'She says a nephew with a key. I\'ll stop worrying, then. Mostly.'], ['w:I can check on them for you.', 'Would you? Old women worry. Young officers check. That\'s a good trade.']] }],
  ['kim', 'book', { o: 'You look like you\'ve got a question, Mr. Kim.', a: ['A man filmed an officer in my parking lot last week. The officer said keep your distance. The man asked me if that was legal.', 'You know the rules. Was it?'],
    r: [['s:Filming us in public is legal. Getting in the way isn\'t.', 'So he can film. From far enough away. Okay. That is what the officer said too.'], ['c:Was he in the way, or just recording?', 'Just recording. By the dryers, near the window. The officer never stopped him.'], ['w:The officer handled it right.', 'Yes. Polite. I gave them both soap samples. Everybody left clean.']] }],
  ['earl', 'driver', { o: 'You ever drive anything slow, Earl?', a: ['Only my wife\'s car. You drive like I used to. So listen.', 'The service road behind the plaza runs from the highway ramp to Maple Court. No lights. Watch the speed hump by the dumpsters.'],
    r: [['s:Speed hump by the dumpsters. Noted.', 'It took the oil pan off a cruiser in 2012. Big Earl\'s fixed that pan twice.'], ['c:Why\'s it so empty?', 'Highway people built it for trucks in \'74 and forgot to tell anybody else.'], ['f:Is this how you get customers?', '(laughs) No. That speed hump is how I get customers.']] }],
  ['reyes', 'community', { o: 'You need a hand with those flyers, Coach?', a: ['Friday fight night at Iron Will. Nobody fights. The kids spar three rounds, the families eat, the money fixes the roof.', 'You know everybody on this side. Come work the door. In uniform, if you want. The kids should see a cop who stays.'],
    r: [['w:I\'ll work the door.', 'Good. You check tickets, I check gloves. Don\'t let Dez in for free.'], ['c:How bad is the roof?', 'When it rains we spar in buckets. Three more nights and it\'s fixed.'], ['s:If I\'m on, I\'ll stop by on my break.', 'On your break is fine. The kids notice who shows up.']] }],
  ['dez', 'explorer', { o: 'Where do you skate when the plaza gets crowded, Dez?', a: ['You actually go places. Okay. Behind the old packing house, the loading dock is still there. Smooth as glass.', 'There\'s a crate label painted on the dock wall. SUNSHINE BRAND, 1949. The paint\'s better than anything they make now.'],
    r: [['c:Who painted it?', 'The packing house, I guess. Somebody signed it in the corner. Just T.'], ['f:Is that where you hurt your knee?', 'That was the rail. The rail was my fault. The dock is innocent.'], ['w:Thanks for trusting me with it.', 'Don\'t tell the city. They\'ll put a fence on it.']] },
    ['Sunshine Brand', 'A loading dock behind the old Eastside packing house still carries a painted crate label: SUNSHINE BRAND, 1949, signed in the corner with a single T.']],
  // ---- Riverside ----
  ['miguel', 'talker', { o: 'You\'re out late, Father.', a: ['So are you. People tell you things, I hear. Let me tell you one.', 'I\'ve been asked to leave this parish in the spring. I haven\'t told the congregation. I\'m not sure I want to go.'],
    r: [['w:Riverside would miss you.', 'Riverside would get used to someone else. That\'s what frightens me, a little.'], ['c:What would make you stay?', 'If someone asked. A letter, a name or two. I can\'t ask for that myself.', [['s:Then I won\'t tell them you asked.', '(smiles) That\'s a very careful answer. Thank you.']]], ['s:You don\'t have to decide tonight.', 'No. Tonight I just have to lock the doors. Goodnight, officer.']] }],
  ['gus', 'observer', { o: 'You\'re not even looking at your line, Gus.', a: ['I\'m looking at the water. You\'re a looker too. Tell me what you see.', 'Every evening this week, a skiff ties up under the old ferry pilings. Ten minutes. No fish. Then it goes.'],
    r: [['c:Which way does it come from?', 'Upriver. Low in the water coming, high going. You\'re thinking what I\'m thinking.'], ['s:I\'d want the numbers on the bow.', 'Painted over. Fresh. That\'s the part I didn\'t like.'], ['w:Thanks for telling me, Gus.', 'Somebody should know. I\'m too old to be the only one.']] }],
  ['gus', 'book', { o: 'You look worried, Gus.', a: ['My grandson comes for the summer. He\'s twelve. I keep my father\'s old revolver in the tackle box, loaded.', 'You know the rules, they say. What\'s the rule here?'],
    r: [['s:A loaded gun has to be locked or stored where a child under sixteen can\'t get it.', 'Locked. Okay. I\'ll get a box. Or a trigger lock.'], ['c:Does it have to be loaded at all?', 'No. My father never fired it in his life. I\'ll unload it tonight.'], ['w:You\'re asking before he gets here. That matters.', 'That\'s what grandfathers are for. Asking. Thank you.']], need: (S) => orTold(S, 'nightstand') }],
  ['bobby', 'driver', { o: 'Bobby, how do you get bait here so fast every morning?', a: ['You like going fast, I hear. Okay. The boat ramp road. Off the bridge, first right, follow the gravel.', 'It runs behind the marina to Willow Street. Nobody drives it but me and the raccoons.'],
    r: [['s:Boat ramp road. First right off the bridge.', 'That\'s it. Slow at the ramp. People back trailers blind.'], ['c:Why\'s it gravel?', 'The city paved it in 2004 and the flood took it. They never came back.'], ['f:What do the raccoons drive?', '(laughs) Nothing legal.']] }],
  ['johnson', 'community', { o: 'That\'s a lot of cupcakes, Ms. Johnson.', a: ['Last day of school party in the Riverside School front hall. Every kid I walk across gets one. Two hundred and six.', 'You know half these families. Come hand them out. The kids should know your face before they need it.'],
    r: [['w:I\'ll hand out cupcakes.', 'Chocolate on the left, vanilla on the right. The Peralta twins will try to get two.'], ['c:Two hundred and six? You count?', 'Every morning. Every afternoon. I count them across and I count them back.'], ['s:I\'ll come if the radio\'s quiet.', 'If it\'s loud, go. I\'ll save you one.']] }],
  ['sam', 'explorer', { o: 'What\'s that hatch in the station floor, Sam?', a: ['You poke around. Fine. It\'s the old fire cistern, from before the hydrants. 1912.', 'Brick, round, still full when it rains. Our captains sign the inside of the hatch when they retire. Twenty-three names.'],
    r: [['c:Whose name is first?', 'J. Teague, 1912. The lighthouse family again. They\'re in everything down here.'], ['f:Do you ever use the water?', 'Once. 2004. The hydrants were under the river. The cistern wasn\'t.'], ['w:Thanks for showing me.', 'Don\'t fall in. We\'d have to sign you.']] },
    ['The Station 3 Cistern', 'Under the floor of Station 3 is the brick fire cistern dug in 1912, before the hydrants. Its captains sign the hatch when they retire; the first name is J. Teague.']],
  // ---- Industrial Park ----
  ['gerald', 'talker', { o: 'You\'re quiet tonight, Gerald.', a: ['You\'re the one people talk to. So I\'ll talk. I failed the foreman test. Twice.', 'My wife thinks I didn\'t take it. I told her they cancelled it.'],
    r: [['w:Twice means you kept trying.', 'Three times would be stubborn. My father was stubborn. He made foreman at fifty.'], ['c:What part trips you up?', 'The written part. I know the work. I don\'t know the words for it.', [['s:Then study the words, not the work.', 'The words. Okay. Shonda has the book. I\'ll ask.']]], ['s:Tell her before you take it again.', 'Before. Yeah. If I pass, she\'ll forgive the lie faster.']] }],
  ['carl', 'observer', { o: 'You keep looking at the fence line, Carl.', a: ['You\'re a noticer, so tell me if I\'m crazy. Section C of the fence has a new padlock. Not ours.', 'Same brand, same color. But the key on my ring doesn\'t fit it.'],
    r: [['c:When did you last open it with your key?', 'Tuesday. So somebody changed it in two days. Okay. Not crazy.'], ['s:Don\'t cut it. Report it and photograph it.', 'Photograph it. Right. I was going to cut it. That\'s why I\'m not a cop.'], ['w:Good catch, Carl.', 'I\'ve walked this fence nine years. It talks to me.']] }],
  ['dee', 'book', { o: 'Something on your mind, Dee?', a: ['Got pulled over on the ramp. Officer told me to step out of the cab. I didn\'t do anything. Can he do that?', 'You\'re the rules one, they say. Tell me straight.'],
    r: [['s:On a lawful stop, he can ask you to step out, yes.', 'Huh. Okay. He was polite about it. I just didn\'t know.'], ['c:Did he say why he stopped you?', 'Taillight. Fair. It was out. I fixed it at the next stop.'], ['w:It\'s for his safety and yours, on a ramp.', 'That ramp. Yeah. Trucks come around it blind. I\'d have told me to step out too.']] }],
  ['shonda', 'driver', { o: 'How do your trucks get out of here so fast, Shonda?', a: ['You drive like my best driver. So here. The rail yard service road, through the east gate.', 'It cuts the whole Industrial Park in half. The gate sticks. Lift it, then push.'],
    r: [['s:Lift, then push. Got it.', 'Everybody pushes first. Everybody gets stuck.'], ['c:Why doesn\'t everyone use it?', 'It looks like private property. It\'s county. Nobody checks.'], ['f:Do I get a recycling discount?', 'You get a road. That\'s better.']] }],
  ['lupe', 'community', { o: 'You\'re open late, Lupe.', a: ['Thursday soup at the Lunch Pail. The night shift and anybody walking. Pay what you can.', 'You know everybody\'s order in this district now. Come help ladle. Gerald washes, I cook.'],
    r: [['w:I\'ll ladle.', 'Small scoops. Big scoops make people shy about seconds.'], ['c:How many come?', 'Forty, some nights. More when the rail yard cuts a shift.'], ['s:If I\'m on, I\'ll eat on my break.', 'Then eat. That counts as helping.']] }],
  ['hector', 'explorer', { o: 'Where do the old welders go to be left alone, Hector?', a: ['You find places. Okay. The roof of Sunrise Bottling. There\'s a ladder behind the ice chute.', 'The old crews scratched their names in the tar paper every summer. The oldest one says 1931.'],
    r: [['c:Is your name up there?', 'Twice. 1968, and again in 1991, the summer the mill closed.'], ['f:Is the ladder safe?', 'Safer than the roof. Go in the morning, before the tar gets soft.'], ['w:Thanks for telling me.', 'Somebody has to know. The new crews don\'t go up.']] },
    ['Names in the Tar', 'On the roof of Sunrise Bottling, behind the old ice chute, crews scratched their names into the tar paper every summer. The oldest reads 1931. Hector\'s is there twice.']],
  // ---- Justice Row ----
  ['hattie', 'talker', { o: 'You\'re here late, Ms. Hattie.', a: ['So are you. People say you\'re easy to talk to. Here\'s something.', 'The county offered me a buyout. Thirty-one years. I want to take it. I\'m afraid of who they\'ll hire.'],
    r: [['w:You\'ve earned the right to go.', 'Earned. Yes. That doesn\'t mean the files will be kind to the next one.'], ['c:Could you train whoever comes?', 'For a month, they said. A month. I\'ll make it a good month.'], ['s:Take it, and write down what only you know.', 'Write it down. Yes. That\'s what a clerk would say. Thank you.']] }],
  ['moore', 'observer', { o: 'You keep glancing at the gallery, Moore.', a: ['You notice. Okay. Same woman, third row, every Thursday docket. She never has a case.', 'She writes the names of every defendant in a little book. What would you look at?'],
    r: [['c:Which case does she stay for longest?', 'Larceny ones. Only larceny. Huh. You\'re right.'], ['s:I\'d ask her, politely, if she needs help.', 'Polite works on Justice Row. Most days.'], ['w:Maybe she\'s waiting for someone.', 'Maybe. Thirty years of Thursdays is a long wait.']] }],
  ['barnes', 'book', { o: 'You look like you\'re about to cross-examine me, counselor.', a: ['Close. You\'re a by-the-book officer, they tell me. Prove it.', 'When do you read my client his rights? Not the movie answer. Yours.'],
    r: [['s:When he\'s in custody and I\'m going to question him.', 'Both. Custody and questioning. Most rookies forget one. You didn\'t.'], ['c:Is he in custody, or just talking to me?', 'Ha. That\'s the right question. That\'s the question I ask the judge.'], ['f:Before you can object to it?', '(laughs) Before I can win on it. Fine. You pass.']] }],
  ['ramos', 'driver', { o: 'How do you get the transport van out so fast, Ramos?', a: ['You drive, I can tell. Sally port lane. Behind the courthouse, out onto Court Street, no turns.', 'Only transport uses it. If you\'re ever bringing someone in hot, I\'ll wave you through.'],
    r: [['s:Sally port lane. I\'ll call ahead.', 'Call ahead. I don\'t open the gate for surprises.'], ['c:Is it always clear?', 'Except jury days. Jurors park anywhere.'], ['f:Do I get a parking spot?', 'You get a wave. That\'s rarer.']] }],
  ['ray', 'community', { o: 'You hanging that banner yourself, Ray?', a: ['Justice Row block party at the Gavel Grill. Bondsmen, lawyers, clerks. Once a year we pretend we like each other.', 'You know everybody on this street now. Come. Ramos is doing the grill.'],
    r: [['w:I\'ll come. I\'ll stay off the grill.', 'Smart. Ramos burns everything. Then he says it\'s seasoned.'], ['c:Do the lawyers and the bondsmen really get along?', 'For one afternoon. The cat sits on the judge\'s chair. Everybody\'s equal.'], ['s:If the radio lets me, I\'ll stop by.', 'The radio never lets anybody. Come anyway.']] }],
  ['hattie', 'explorer', { o: 'Where does that little door behind your counter go?', a: ['You poke into everything, I\'ve noticed. That\'s the old dumbwaiter. 1932. It ran files up to the judges.', 'There\'s a list of every file it carried, inked on the inside of the door. The ink stops in 1961.'],
    r: [['c:Why does it stop in 1961?', 'The elevator went in. The clerks kept the list anyway, for a while. Then they didn\'t.'], ['f:Did anyone ride it?', 'One bailiff, on a bet. 1955. He\'s on the list too, between two divorces.'], ['w:Thank you for showing me.', 'Thank the dumbwaiter. It\'s waited a long time for company.']] },
    ['The Dumbwaiter Door', 'Behind the clerk\'s counter is the courthouse dumbwaiter of 1932. Every file it carried up to the judges is inked inside its door, until 1961. One bailiff rode it, on a bet, in 1955.']]];
// hybrids: a beat only that pair could earn (builds.js HYBRID), a piece of an older story, a page with its year
export const HY = {
  'observer+talker': ['okafor', { o: 'You said you\'d find out about the man at the directory.', a: ['I did. You looked and you listened, so you get the end of it. His name is Abel Sorensen.', 'The tailor in the 1951 directory was his father. The shop burned in 1952. He reads the page so the address is still somewhere.'],
    r: [['w:That\'s a good reason to read a book.', 'The best one. I\'ve put a chair by that table with his name on it.'], ['c:Does he know you know?', 'He does now. He brought me the shop\'s last receipt, for the archive.']] },
    ['The Tailor\'s Page', 'The Bay Street tailor in the 1951 city directory was Anders Sorensen. The shop burned in 1952. His son reads the page every Tuesday, and gave the library its last receipt.'], 'the 1951 directory'],
  'book+talker': ['barnes', { o: 'You look like you want something from me, counselor.', a: ['You talk people down and you know the rules. Rare. Here\'s something I can say out loud now.', 'In 1987 Walter Marsh came to my office. He wanted to sue the city for his name. I was two years out of school. I told him he couldn\'t win.'],
    r: [['c:Did you keep anything of his?', 'His list. Every relief dollar, in his hand, and the roof it went to. I\'ll give it to Della.'], ['s:You gave him the honest answer.', 'I gave him the safe one. Honest would have been "let\'s try." I was wrong.']] },
    ['Walter Marsh\'s List', 'In 1987 Walter Marsh asked a young Attorney Barnes to sue the city for his name, and was told he couldn\'t win. He left his list: every relief dollar, in his hand, and the Eastside roof it paid for.'], 'Walter Marsh\'s list'],
  'driver+talker': ['dee', { o: 'You flashed your lights at me back there, Dee.', a: ['You drive the beat and you talk to it. That\'s how Teague did it, the old drivers say.', 'Martin Teague ran the first squad car here, 1938. He stopped at every porch on his route and talked. The route\'s still painted on a map in the truck stop.'],
    r: [['c:Where\'s the map?', 'Behind the coffee machine. Nobody moves it. Look at the stops. They\'re every regular you know.'], ['w:I\'d have liked him.', 'Everybody did. That was the trick.']] },
    ['The First Car\'s Route', 'Port Meridian\'s first squad car, 1938, was driven by Martin Teague, who stopped at every porch on his route. The route map hangs behind the truck stop\'s coffee machine.'], 'the first squad car'],
  'book+observer': ['hattie', { o: 'What\'s that folder you keep moving, Ms. Hattie?', a: ['You read the rules and you read the room. So you can read this.', 'The 1946 memorial roll. The county\'s order to fix the two names was signed in 1947. It was filed, and then it sat.'],
    r: [['s:Then the order is still good.', 'Still good. Every clerk since has known it. You\'re the one who said it out loud.'], ['c:Who else knows it\'s here?', 'Judge Alvarez suspects. Now you know. That makes two of us who can say it.']] },
    ['The Order of 1947', 'The county ordered the two misspelled names on the 1946 veterans\' roll corrected in 1947. The order was signed, filed, and never carried out.'], 'the 1946 roll'],
  'driver+observer': ['hal', { o: 'You waved me down, Hal.', a: ['You cover ground and you see what\'s on it. So here. The skiff under the pilings Gus told you about.', 'It\'s the Teague ferry\'s old tender. Painted over. Somebody is checking the 1931 landing, every night, the way the ferry used to.'],
    r: [['c:Who\'s running it?', 'My guess is a Teague. My guess is Roz doesn\'t know.'], ['s:I\'ll keep an eye on the landing.', 'Do. It\'s not trouble. It\'s grief, probably. They look alike from the shore.']] },
    ['The Tender', 'The skiff that ties up under the old ferry pilings at dusk is the Teague ferry\'s tender, last registered in 1931, painted over. Someone still checks the landing every night.'], 'the 1931 landing', 'gus:sty_observer'],
  'book+driver': ['ramos', { o: 'You stopped me in the sally port lane, Ramos.', a: ['You drive it right and you sign it right. So here\'s the lane\'s story.', 'They built it in 1961 after a transport crashed on Court Street. The report says the driver had no lane, so he made one. Through a bus stop.'],
    r: [['s:And nobody was hurt?', 'Nobody. Empty bus stop, 3 a.m. They built the lane the next spring.'], ['c:Who was the driver?', 'A deputy named Orrin Pike. He walked the lane the day it opened, and never drove transport again.']] },
    ['The Lane, 1961', 'The courthouse sally port lane was built in 1962, after a 1961 transport crash on Court Street through an empty bus stop. The driver, Deputy Orrin Pike, never drove transport again.'], 'the sally port lane']};
// how each style is paid when its talk is done (the same meters walks.js pays)
const PAY = { talker: [20, 'confided in'], observer: [15, 'what you noticed'], book: [25, 'the rule, explained'], driver: [20, 'a way through'], community: [20, 'an invitation'], explorer: [20, 'a place nobody shows'] };
export const thKey = (st) => 'sty_' + st, hyKey = 'sty_hy', pageId = (id, st) => 'sty_' + id + '_' + st;

// your partner's word for your style, once (cartalk.js: a hook, then the lines; "> " is yours)
export const CAR = {
  walsh: { talker: { hook: 'You know you talk to people like you\'ve got all day?', lines: ['> Is that bad?', 'No. It\'s rare. Most rookies talk like the clock\'s running.', 'Took me ten years to slow down like that.', '> What changed?', 'A lady on Palm. The possum lady. She was lonely. I should\'ve heard that the first Tuesday.'] },
    observer: { hook: 'You look at a scene before you look at me.', lines: ['> Is that a problem?', 'It\'s the right order. I just noticed it.', 'My first sergeant did that. Walked the whole room before he said a word.', '> Did it work?', 'He found a gun in a cereal box once. I never ate cornflakes again.'] },
    book: { hook: 'You quote the policy manual in your sleep, Cadet?', lines: ['> Only the good parts.', 'Good. People laugh at by-the-book. Until a lawyer reads the report.', 'Mine was the only report that held up in 2003. Not because I was smart.', '> Because you wrote it right.', 'Because I wrote it boring. Boring holds up.'] },
    driver: { hook: 'You drive like you\'ve been doing this twenty years.', lines: ['> Thanks?', 'Half a compliment. Fast is good. Fast and alive is better.', 'You brake before the corner, not in it. Somebody taught you right.', '> I just practiced.', 'Then keep practicing. The corner on Fifth doesn\'t care who you are.'] },
    community: { hook: 'Every third person on this beat waves at you.', lines: ['> Is that weird?', 'It\'s the job, done right. Took me years to get waves.', 'When it goes bad out here, those are the people who call first.', '> And tell us the truth.', 'Mostly. Close enough to work with.'] },
    explorer: { hook: 'You know more back roads than I do now.', lines: ['> I get curious.', 'Good. Curious finds the stolen car in the alley nobody checks.', 'There\'s a lot behind the old cannery I\'ve never seen anybody else park in.', '> Show me?', 'Next quiet stretch. Bring coffee.'] } },
  park: { talker: { hook: 'Okay, how do you get people to just tell you stuff?', lines: ['> I ask, and then I wait.', 'I always fill the quiet. I panic and say something.', 'You let it sit there. Then they fill it.', '> Try it next call.', 'Okay. I\'m going to be so bad at it. Watch me.'] },
    observer: { hook: 'You saw the thing with the shoes, right? Back at that call?', lines: ['> The wet ones by the door?', 'Yes! I didn\'t see it until you looked at them.', 'How do you know where to look first?', '> I look at what doesn\'t fit.', 'What doesn\'t fit. Okay. Writing that on my hand.'] },
    book: { hook: 'Can I ask you a policy question without you judging me?', lines: ['> Always.', 'When do we have to turn the camera on? Like, exactly?', '> Before contact. Every time.', 'Every time. Okay. I knew that. I just wanted to hear you say it.', 'You say it like it\'s easy. That\'s helpful, actually.'] },
    driver: { hook: 'You took that turn like a race car and I loved it.', lines: ['> Safely, though.', 'Safely! Totally. I checked. Mostly I screamed.', 'Teach me the thing where you look past the corner?', '> Eyes where you want to go.', 'Eyes where you want to go. That\'s also good life advice.'] },
    community: { hook: 'Did that kid just give you a drawing?', lines: ['> Of the car. With us in it.', 'I\'m in it? Which one is me?', '> The one with the coffee.', 'Accurate. Can we put it on the dash?', 'You\'re the reason they wave at the car now. I just want you to know I know.'] },
    explorer: { hook: 'Where did you even find that alley?', lines: ['> I drove past it a lot.', 'I\'ve driven past it a lot. I never saw it.', 'Do you just go down every street?', '> Every one I can.', 'Okay. Next shift you pick a street. I\'ll bring snacks.'] } },
  castillo: { talker: { hook: 'You talked that man down without raising your voice.', lines: ['> He needed to be heard.', 'Most people need that. Few cadets give it.', 'Keep it. Don\'t let anyone talk you out of it.'] },
    observer: { hook: 'You saw it before I did. Back there.', lines: ['> The window latch?', 'The latch. I was watching the man.', 'Good eyes. Use them first. Talk second.'] },
    book: { hook: 'Your reports don\'t come back to me.', lines: ['> Is that good?', 'It means they\'re right the first time.', 'Right the first time is what I sign without reading twice. Don\'t make me read twice.'] },
    driver: { hook: 'You got us there first. Four calls running.', lines: ['> First and in one piece.', 'In one piece is the part I care about.', 'Keep it that way. I like this car.'] },
    community: { hook: 'That shopkeeper called you by name.', lines: ['> I stop in.', 'Keep stopping in. That\'s how a beat gets safe.', 'The ones who know you will call before it\'s a call.'] },
    explorer: { hook: 'Where are we? I\'ve worked here eleven years.', lines: ['> The old feed lot road.', 'Huh. I didn\'t know it went through.', 'Good. Now I do. Keep finding them.'] } } };
// the one style story a partner hasn't told yet, for the style you are now (one a shift at most, after their first story)
export function carStory(S, k, sh) { const P = CAR[k]; if (!P || (S.ctSty || {}).sh === sh || !Object.keys(S.ctHeard || {}).length) return null; const done = (S.ctSty = S.ctSty || {}).d = S.ctSty.d || {};
  const st = styles(S).find((x) => P[x] && !done[k + ':' + x]); if (!st) return null; return { key: 'sty_' + k + '_' + st, sty: k + ':' + st, s: P[st] }; }
export function carTold(S, sty, sh) { const c = (S.ctSty = S.ctSty || {}); c.d = c.d || {}; c.d[sty] = sh || 1; c.sh = sh; }

export function installStyleTalk(H) {
  const S = H.S, R = () => (S.styT = S.styT || {});
  const gated = (arr) => { arr._S = S; if (arr._gated) return; arr._gated = 1; arr.filter = function (f, t) { const S0 = this._S || {}; return Array.prototype.filter.call(this, (x, i, a) => (!x.need || x.need(S0)) && f.call(t, x, i, a)); }; }; /* same gate as money.js */
  BYNAME[LIBRARY.name] = 'cenlib'; PLANS.cenlib = LIBRARY; SECRETS.cenlib = LIB_SPOTS;
  const libFound = () => Object.keys(S.found || {}).some((k) => /^in:\d+:cenlib:/.test(k) && k.endsWith(':1'));
  if ((S.lore || {})['chr:' + LIB_PAGE.id] && !LORE.some((e) => e.id === LIB_PAGE.id)) LORE.push({ id: LIB_PAGE.id, title: LIB_PAGE.title, when: 'chr:' + LIB_PAGE.id, text: LIB_PAGE.text });
  const pageOf = (id, st, p) => { const pid = pageId(id, st); if (!LORE.some((e) => e.id === pid)) LORE.push({ id: pid, title: p[0], when: 'chr:' + pid, text: p[1] }); return pid; };
  // first in the list, so the stable sort in game.js offers it before the talks you haven't had yet: they noticed you
  REG.forEach(([id, st, th, p]) => { const list = THREADS[id]; if (!list) return; gated(list); if (p && R()[id + ':' + st]) pageOf(id, st, p); if (list.some((x) => x.k === thKey(st))) return;
    const need0 = th.need; list.unshift(Object.assign({}, th, { k: thKey(st), need: (S0) => styles(S0).indexOf(st) >= 0 && (S0.thDone || {})[id + ':' + thKey(st)] == null && (!need0 || need0(S0)) })); });
  for (const hy in HY) { const [id, th, p, , after] = HY[hy], list = THREADS[id]; if (!list) continue; gated(list); if (R()['hy:' + hy]) pageOf(id, 'hy', p); if (list.some((x) => x.k === hyKey && x.hy === hy)) continue;
    const [a, b] = hy.split('+'), own = REG.filter((r) => r[0] === id && (r[1] === a || r[1] === b)).map((r) => id + ':' + thKey(r[1])).concat(after ? [after] : []); /* after that regular's own talk for your pair, if they have one */
    list.unshift(Object.assign({}, th, { k: hyKey, hy, need: (S0) => { const D = S0.thDone || {}; return S0.buildHy === hy && D[id + ':' + hyKey] == null && (!own.length || own.some((x) => D[x] != null)); } })); }
  // a finished talk is paid once, after the talk closes, through the pacing director
  function tick() { const D = S.thDone || {}, r = R(); let any = false;
    // the directory table, found inside: a page for anyone; an observer who heard Okafor's question gets her answer started
    if (!r.lib && libFound()) { r.lib = 1; any = true; if (!LORE.some((e) => e.id === LIB_PAGE.id)) LORE.push({ id: LIB_PAGE.id, title: LIB_PAGE.title, when: 'chr:' + LIB_PAGE.id, text: LIB_PAGE.text }); S.lore = S.lore || {}; S.lore['chr:' + LIB_PAGE.id] = 1;
      const heard = D['okafor:' + thKey('observer')] != null; if (heard) { S.insight = (S.insight || 0) + 1; S.npc = S.npc || {}; S.npc.okafor = (S.npc.okafor || 0) + 1; } if (H.award) H.award(heard ? 20 : 10, heard ? 'the name beside the ticks' : 'page 212'); if (H.stat) H.stat('styleLib');
      if (heard && H.beat) H.beat(() => H.jot('📚 Sorensen, A., tailor. The pencil ticks are somebody\'s Tuesdays.'), { after: 4, key: 'stylib' }); }
    REG.forEach(([id, st, , p]) => { const k = id + ':' + st; if (r[k] || D[id + ':' + thKey(st)] == null) return; r[k] = D[id + ':' + thKey(st)] || 1; any = true; pay(id, st, p); });
    for (const hy in HY) { const [id, , p, what] = HY[hy]; if (r['hy:' + hy] || D[id + ':' + hyKey] == null || S.buildHy !== hy) continue; r['hy:' + hy] = 1; any = true;
      const pid = pageOf(id, 'hy', p); S.lore = S.lore || {}; S.lore['chr:' + pid] = 1; S.npc = S.npc || {}; S.npc[id] = (S.npc[id] || 0) + 1; if (H.award) H.award(35, 'only your pair hears this: ' + what); if (H.stat) H.stat('styleHy'); if (H.buzz) H.buzz('ok'); }
    if (any && H.saveS) H.saveS(); }
  function pay(id, st, p) { const P = PAY[st]; if (H.award) H.award(P[0], P[1]); if (H.stat) H.stat('styleTalk'); if (H.buzz) H.buzz('ok');
    if (st === 'talker' || st === 'community') { S.npc = S.npc || {}; S.npc[id] = (S.npc[id] || 0) + 1; }
    if (st === 'observer') S.insight = (S.insight || 0) + 2;
    if (st === 'explorer' && p) { const pid = pageOf(id, st, p); S.lore = S.lore || {}; S.lore['chr:' + pid] = 1; } }
  return { tick, heard: () => Object.keys(R()).length, name: STYLE_NAME };
}

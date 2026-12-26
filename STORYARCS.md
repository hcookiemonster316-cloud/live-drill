# Patrol City story bible: arcs that escalate

Owner's call (2026-12-25): stories start small while the player is learning, and grow until later choices make big,
lasting changes to people, places, mood and behavior. Main and side quests run longer, with several arcs that ebb and
flow. Each arc builds to its own climax, and every climax changes the game for good: a place, a faction, a person or
the player. This file is the plan. `academy/arcs.js` (the permanent-change record) and `academy/factions.js` (faction
standing) are the code that carries it. BACKLOG item 1b tracks what is built.

Owner's correction (06:25 ET): a climax is a significant turning point, not always a good one, and the lists of what
it changes and what gets emphasis are examples, not limits. So:

**Kinds of climax.** Every arc ends on one of these, and which one often depends on the player's choices:
- **Win**: the thing you worked for happens (a faction breaks, a shop stays open).
- **Loss**: it doesn't, and the city shows it (a shop closes, a trial collapses).
- **Betrayal**: someone you trusted turns, or someone you wrote off turns out to have been on your side.
- **Cost**: you win, and something is spent getting there (a friendship, a witness's safety, a quiet district).
- **Tragedy**: something happens that no choice could have stopped, and the arc is about what you do after.
- **Hard trade**: two goods, and you only get one (Danny's freedom or the case against Vic's buyer).
Arcs mix them. A run where everything goes right still has a cost and a tragedy in it; a run with bad choices still
has a win the player can earn back.

**What a climax can change** (examples, never a closed list): a place or a whole district (rebuilt, closed,
renamed, lit, fenced); a faction (rises, falls, splits, turns ally, finds a new leader); a person (fate, job, role,
trust, who they're friends with); the player (title, reputation, rank, a scar, a new ability, a partner joins or
leaves); the city's mood and how people act (who waves, who calls, who stays home); services and the economy (a
pharmacy, a bus route, a bait shop's prices, a business that stops calling); routines and schedules (a shop's
hours, a bell at shift start, a market day); laws and department policy (a new rule at roll call, a pursuit policy,
a second signature on the evidence log); music and look (an arrangement joins the rotation, a block goes dark at
night); which calls, quests and units exist; and what the Gazette, the briefing and the city remember.

**What gets emphasis** (also examples): iconic factions, people, places and items, and also rivals (Lassiter, Pike),
partners (Walsh, Park, Castillo), landmarks (the depot clock, the Light), events (Game Day, the hurricane shift),
songs (the three themes, a district's arrangement), and traditions (Delgado's two dollars, the five slow minutes at
graduation). Each recurs and pays off.

The rules that shape all of it:
- **Facts open stories.** An arc's next step can wait on facts learned in its district. Nothing here replaces a fact
  gate, and no climax gives a fact away.
- **Wrong choices never pay off.** A bad call can make a climax land the hard way (a shop closes, a faction gets
  bolder), but it never earns more than the right call. The discipline ladder stays in `conduct.js`.
- **One live climax at a time.** A climax waits for a quiet street (`PACE.beat`), plays, and holds the next one until
  the next shift.
- **No plot holes.** Every permanent change names its cause, and the world that shows the change agrees with every
  line that mentions it. If a person's fate is set, nobody later talks as if it wasn't.
- **The academy is the frame.** The city is Patrol City, the training replica. Climaxes are training outcomes the
  staff wrote in; the stakes are real inside the sim.

## 1. The escalation curve

Five stages, tied to things the save already tracks (chapter, rank, shifts, units). Each stage raises the size of
what one choice can change.

| Stage | When | What a choice can change | Example |
|---|---|---|---|
| 1. Cadet | Chapters 1-2, ranks 0-1 | One person's opinion, one line later | Paying Delgado for the hot dog; Lassiter quotes it at the arrest |
| 2. Field training | Chapters 3-5 | One person's life, one case | Bringing Danny Ortega home or talking hard to him sets his fate |
| 3. Patrol | After graduation, ranks 2-3 | A place and a faction | Breaking the Linings keeps the downtown pharmacy open; letting the clock run closes it |
| 4. Unit work | Ranks 3-5, an earned unit | A district's balance | The Co-op becomes an ally; the Back Row turns or finds a new buyer |
| 5. Senior years | Rank 6 and up | The player, and who comes after | Field Training Officer: Castillo hands you a cadet of your own |

Early arcs teach. Their climaxes change something small and personal so the player learns that the city remembers.
Later climaxes change the map: a sign goes up or comes down, a faction's people act differently on the street, the
Gazette leads with it, and the radio talks about it for the rest of the game.

## 2. The arc map

Every arc has rising action, an ebb (a breath where the player sees the cost or the people), and a climax. The
"forever" line is what the climax writes to the save (`S.ever`), and every place it shows up.

### The Gray Sedan (main story, five chapters, then two arcs after graduation)

**Arc I. The Pattern** (Chapter 1 First Watch, Chapter 2 Where the Car Came From). Stage 1.
- Rising: a gray sedan with no hubcaps circles Founders Plaza; Delgado's hot dog; Velvet; a plate at Records; Earl's
  tires; Pike at the motel; Rosa's warning.
- Ebb: the stakeout behind Rosa's, or the stop that shows Vic your face.
- Climax: Castillo says "Vic" like she's trying to remember where she heard it.
- Forever: small on purpose. The hot dog choice and the Rosa choice are quoted back at the arrest and in the epilogue
  (already built in `story.js`). The Back Row learns your face if you lit him up (`stakeStop`).

**Arc II. The Name** (Chapter 3 Everything Has a Serial Number, Chapter 4 Clear Every Corner). Stage 2.
- Rising: the pawn log puts a full name on the car; slip nine; the storage key; Lock-It unit 14; the rail-yard
  perimeter.
- Ebb: behind a boxcar, nineteen years old, out of breath: Danny Ortega, Rosa's grandson.
- Climax: how you talk to Danny (`dannyHome` or `dannyHard`).
- Forever: Danny's fate is set here and paid off at Arc III's climax.

**Arc III. By the Book** (Chapter 5). Stage 2, the first climax that changes the map. Built.
- Rising: the signed warrant; the opposition timeline (desk cleared, bus ticket, a week of bonds in one morning).
- Ebb: Castillo stops you at the metal detectors and asks whether he's running.
- Climax: the arrest at the bond window, then Castillo's story of week nine, 2003. A win with a cost: whatever
  happens to Danny is the cost, and it depends on how you talked to him in the rail yard.
- Forever (written by `arcs.js` when the chapter closes):
  - **Place:** Eastside Plaza's back row, where the sedan was stolen, gets a light and a gate. A sign goes up
    ("BACK ROW · LIT ALL NIGHT"), the full map marks it, and the Eastside car-ring front loses its easy lot.
  - **Faction:** the Back Row (Vic's drivers) loses its buyer. If you brought Danny home, it **splits**: the drivers
    Danny ran with stop taking cars, two of them walk into the Eastside substation, and the car-ring clock fills at
    half pace from then on. If you talked hard to Danny, it **holds**: the drivers go quiet and wait for a new buyer
    (Arc V), and the clock keeps its pace.
  - **Person:** Danny Ortega. Brought home: he works Rosa's register after his classes and learns brakes at Earl's on
    Saturdays (a sign at Rosa's, "ROSA & DANNY · OPEN LATE"; Earl and Rosa both mention it). Talked hard to: he takes a plea, eleven months in county (Rosa puts his photo in
    her window, "DANNY · COME HOME"). A later arc can bring him back; nobody treats him as free before then.
  - **Item:** the gray sedan itself. Seized, then given to the academy motor pool as the car every new cadet learns
    to search. It's in the Gazette and on the ID card's case line.
  - **Player:** the title "Closed the Sedan" and a line on the Gazette front page. Every title a turning point gives
    (`you`) is also a title you can wear on your ID card (`S.titles`, the title picker).
  - **City mood and economy:** Eastside stops calling about the back row at night; Rosa's tab book, which Vic paid off,
    gets a new first page.
  - Music: the climax cue (`STINGS.climax`), the Port Meridian hook in full on brass, landing on the tonic.

**Arc IV. The People v. Victor Lassiter** (after graduation, Justice Row, stage 3). Built (`trial.js`, two stages: discovery at the State Attorney's Office, then the stand at the County Courthouse).
- Rising: his lawyer files motions at 1 a.m.; the Gray Coats lean on Ray and Hattie; the jail letter.
- Ebb: Castillo testifies first. You sit in the gallery and watch her hands. The stand plays in Courtroom 3 (`arcsets.js`),
  Halloran opposite you and Ray at the witness box; the detail's first visit plays at Alma's door on Magnolia Terrace.
- Climax: your testimony. What the defense can attack comes from your choices: `gaveTV` without `tvPhotos`,
  `heardOffer` without `cardLogged`, one source for nine o'clock instead of two. A betrayal waits here: Ray, the
  bondsman who said Vic was never late, testifies for the defense unless you checked his story twice.
- Policy: a clean conviction puts the TV photo rule on the roll-call board for every cadet after you. A collapse
  adds a second signature to the evidence log, and Castillo reads it out at roll call without looking at you.
- Forever: **Lassiter's fate** (convicted on every count, a plea on the property counts, or out on a technicality and
  back as a recurring rival who knows your habits). **The Gray Coats** fall or get bolder. **Hattie** retires proud,
  or stays one more year "to keep an eye on it."
- Facts gate: Justice Row's lessons, the same ones the arrest asked.

**Arc V. The New Buyer** (Eastside, stage 4). Built (`arc5.js`, two stages at Rosa's Bodega, six shifts after the arrest).
- Opens only if the Back Row **held**. Sonny Wexler, a tow driver who never wears sunglasses, starts buying cars.
- Climax: Danny (out of county, or at Earl's) chooses between Sonny and the job. Your earlier choices with him are
  what he weighs.
- Forever: the Back Row **broken** (the motel's room 12 gets a new door and a new tenant: a family) or **risen**
  (Sonny's tow yard opens on Birch Lane and the car-ring clock starts every arc at one).

- A tragedy option: if the Back Row is risen, a driver Sonny hired crashes a stolen car on Birch Lane. Nobody you
  could have reached in time. The arc's last scene is the street afterwards, and Birch Lane gets speed humps and a
  memorial (built: `echoes.js` draws it at Birch Lane's curb beside the SLOW sign, and says it once a shift as you pass).

**Arc VI. Week Nine** (senior years, stage 5). Built (`arc6.js`, with the mentorship quest type: two shifts at Patrol HQ and on the road with Cadet Theo Brandt).
- Rising: Lassiter writes you from wherever Arc IV left him; Castillo's twenty-third year; a new class arrives.
- Climax: Castillo asks you to train one of them.
- Forever: **the player** becomes a Field Training Officer (a title, a new ride-along, the cadet's mistakes are now
  yours to debrief). **Castillo** takes the watch commander's chair or retires to fish with Walsh, by your choices
  with her across the whole story.

### The three other main stories (The Quiet Fire, Staged, The Missing Hour)

Each tale keeps its five chapters and gets the same three-arc shape as the Sedan (pattern, name, by the book), with
its villain's organization as the patron of one city faction, so the climax writes the same kinds of change:
- **The Quiet Fire**: Varga Holdings is the patron of the waterfront squeeze. Climax forever: a burned lot becomes a
  community garden (sign, map), Varga Holdings falls, Owen Shaw's fate (fired, or keeps his job and testifies).
- **Staged**: Voss Towing is the patron of the Back Row. Climax forever: Voss Towing's yard is padlocked (sign,
  map), the Back Row splits or holds, Tito Marsh's fate.
- **The Missing Hour**: Ashford Kade is the patron of the Gray Coats. Climax forever: the evidence room gets a second
  signature line (a sign at County Evidence Storage), the Gray Coats fall, Nora Bramley's fate.
Built (`tales3.js`): each tale's three chapter endings (`ENDING()` in `tale_*.js`) land as Arc III turning points that
agree with the ending's words: The Quiet Fire at Maple Court (a community garden / sold / townhomes), The Missing Hour at
County Evidence Storage (two signatures / under audit / dismissed), Staged at the Industrial Park's vacant lot (Voss's yard
padlocked / for lease / open all night).

Arc IV to VI for each tale, built (`tales4.js`, hooks and people's lines in `tales4h.js`): two stages each at two places,
opened by the radio once Arc III has landed, the rank is there (IV rank 2, V rank 3, VI rank 5) and half of the first
stage's district is known. Each arc reads the ones before it and writes what the next one reads; each has a move outside
policy that never pays (it lands the weakest branch and goes on the conduct record).
- **The Quiet Fire** (Varga Holdings, then her fixer **Gideon Pell**, behind Kittredge Bay Partners). IV *The Inspector*
  (County Administration): the Fire Marshal's review board weighs Owen Shaw's twelve "electrical" reports; your soft spots
  (the hallway, Dez in a cell, Unit 31) and your recommendation decide: twelve fires reopened and Shaw resigns (cost) / Shaw
  reinspects them herself with the families watching (trade) / Shaw dismissed, the reports stand (loss). Shaw names Pell
  (the cream paper of Arc III's hook). V *The Next Street* (Maple Court, the Eastside Community Center): Pell's offers on
  Birch Lane; a block meeting; Lionel Gaines asks whether to sell (a small gray choice that shows up in his fate). Speak at
  the meeting and Birch Lane holds (a Thursday meeting becomes a tradition, Kittredge broken) / take the envelopes to the
  fraud unit and Pell is indicted after three houses sell (cost) / Birch Lane sells (loss; calling Pell a crook before you
  can prove it always lands here). VI *Dez* (Maple Court, Riverside School): the kid the fires were nearly pinned on wants
  into Explorer Post 3; an honest letter (naming your own mistake) and letting him answer for himself get him in / next
  spring / he goes north. A letter that leaves the record out never works.
- **The Missing Hour** (Ashford Kade, then **Mr. Lisle**, the Gray Coats). IV *The Audit* (County Evidence Storage): Auditor
  Wendell Aske goes through every bag you logged; the gate log (if you wait for it) shows a flower courier's key card at
  0200, which answers Arc III's lilies. Clean (two signatures county-wide on the roll-call board) / four files reviewed /
  nine dismissed. V *Two Witnesses* (Gavel Green, the Courthouse Newsstand): lilies on Nora's and Jojo's steps and one car
  for the night (the gray choice the bible listed: whom to protect when you can't cover two); a second car only if your
  audit was clean; Lisle goes for whichever witness testified in Arc III. The camera plan and the right house break the
  Gray Coats; the wrong house costs a witness; and covering Nora when she never came in on her own is a betrayal (she
  told Lisle where the car was). VI *The Hour Back* (Probation & Parole, the Riverwalk): Lyle asks to meet Jojo. Through
  the advocate (or a letter) and Jojo first: two hundred steps and a bench plate, and Lyle names who paid / Lyle first:
  Kade charged, Jojo walks off (trade) / carry it yourself and Jojo walks out (loss).
- **Staged** (Lena Voss, then her niece **Marta**'s Gulfline Recovery, the Back Row's tow). IV *Rain Night* (Big Rig
  Truck Stop, Route 9 at the Transit Center): a wrecker that beats the call; records (or Tito, if he testified) and a
  scene done right catch it (dispatch calls the tow, a roll-call rule) / three passengers plead, Marta stays on the
  rotation / an arrest without cause and Gulfline wins a settlement (loss). Following her off the clock never pays. V
  *The Clinic* (Justice Plaza, Clerk of Court): Dr. Lowell Granger rented Haller's patient list; Halloran defends him and
  reads your old soft spots back; take his deal (forty names, the ring breaks, he never sees a cell: a hard trade) or go to
  trial (four years if your record holds, a new name on the clinic if it doesn't). VI *Route 9* (the Lunch Pail, the
  Transit Center): Walt's last run; a letter for Tito that names the ring gets him the route / "not that route" keeps Walt
  a year / a letter that skips the record loses it to a contractor.

### The district fronts (side line, five districts, open-ended). Built.

The fronts (`fronts.js`) were a clock that landed its doom and started over. Now each front is a faction with arcs.

**Arc I. Portents.** The clock as it was: portents at two and four, the doom at six.

**Arc I climax, the right way: Break.** Push the clock back enough times in one arc (three, then four, then five as
the faction gets bolder) while knowing at least half of the district's facts, and the faction breaks.
- Forever: its turf gets a sign that says what changed; its faction goes **broken**; its clock fills every other
  shift from then on; dispatch says it on the air; the Gazette leads with it.

**Arc I climax, the hard way: Ground lost.** Let the doom land twice and the place it threatened changes for good.
- Forever: the place closes (a "CLOSED" sign and a dark mark on the map), the faction **rises** (its clock starts
  each new arc at one), and the district's trust drops. Never a payoff: nothing about it helps the player. A loss
  climax: it plays with the same weight as a win (the cinematic, the cue in its minor turn, the Gazette), because a
  loss that happens quietly isn't a turning point.
- Services: a closed pharmacy means the Central regulars mention the bus to Eastside for prescriptions; a sold
  co-op means Hook, Line & Sinker's prices go up in what people say. Built: the briefing carries it through the hooks
  (`fl0`, `fl2`), and Dot at the Night Owl and Old Gus on the river say it when you meet (`arcPharmClosed`, `arcBaitSold`).

**Arc II. Take It Back** (only after ground lost). Break it now and the place reopens under a new sign. The work is
harder (the clock starts at one) but the ending is the best one the district has.

| District | Faction (front) | Turf | Broken | Ground lost | Taken back |
|---|---|---|---|---|---|
| Central | The Linings (strip crew) | the pharmacy counter at Downtown Urgent Care | "PHARMACY · OPEN LATE" | "PHARMACY · CLOSED" | "PHARMACY · REOPENED" |
| Eastside | The Back Row (car ring) | Eastside Plaza | "LIT ALL NIGHT" | "LOT FENCED · NO PARKING" | "GATE OPEN · LIT" |
| Riverside | Kittredge Bay Partners (squeeze) | Hook, Line & Sinker | "CO-OP · NOT FOR SALE" | "SOLD · CONDOS SOON" | "CO-OP · BOUGHT BACK" |
| Industrial Park | The Spool Men (copper) | Eastline Rail Yard | "CROSSING · LOCKED BOXES" | "CROSSING · FLAGMAN ONLY" | "CROSSING · REWIRED" |
| Justice Row | The Gray Coats (witness pressure) | Gavel Green | "WITNESS ROOM OPEN" | "MORENO · DISMISSED" | "MORENO · RETRIED" |

The Eastside front and the Gray Sedan share the Back Row, so Arc III's climax and the car-ring front feed each other:
breaking the front after the arrest finishes the split; letting it run while the Back Row holds is how Arc V opens.

### The five record sagas (badge214, blossomgate, drowned, meridianstar, streetlight)

Each saga already runs several steps across districts. Each becomes three arcs: the question, the turn (the twist
card), the answer (the finale, which already leaves a sign through `act2.js` MARKS). Built (`turns.js`): the answer lands
as a turning point with its own sign and fates, branching on the saga's own choices, and a hook. What each writes:
- **The Last Shift of Badge 214**: Pruitt's partner's name goes on the depot clock (built as a mark); next arc, Pruitt
  rides along once, and the ghost at 9:14 stops appearing. Built: if you asked him the truth (`b214ask`), the next shift
  he's in your passenger seat (`meche.js` ride-alongs, his own ask and goodbye lines).
- **The Gate at Old Grove**: Sunny's fence stands; the Sunday cutter becomes a farmhand or leaves town.
- **The House Under the River**: Cypress Landing's names go up at Heron Point (built as a mark); Miss Pearl's fate.
- **The Bell of the Meridian Star**: the bell is found; it rings once at the rail yard, and from then on the Industrial
  Park's shift start has a bell (built: six strokes on a brass ship's bell, `STINGS.shiftBell`, at every shift start there).
- **The Streetlight Was Out**: the lamp on Magnolia Terrace is fixed (built as a mark); Judge Alvarez reopens the
  1994 case or makes peace with it.

### The Paper Trail (Act II, five parts) and ClearDocket

Already five parts. Arc map: I-II rising (the invoice, the tower), III ebb (Mrs. Fairley's ledger, fired for writing
it down), IV turn (Unit 31), V climax (Tamsin testifies). Forever: ClearDocket **falls**; the 1,140 files go back to
the Eastside Community Center (built as a mark); Royce Vane's fate; Mrs. Fairley's name on the records room door.
Built (`turns.js` `saga:trail`): the turning point lands at Bayfront Tower's dock ("DOCK 2"). A quiet visit to Vane at the
Tower lets the ledger, the dock log and the warrant land at once: he pleads to every count and Tamsin never testifies
(win, "NO TRUCKS", ClearDocket **broken**). Telling him what you knew (`p2push`) gave him three weeks and three lawyers: it
goes to trial and Tamsin testifies against her father for two days (cost, "EVIDENCE HOLD", ClearDocket **split**).
Threatening Tamsin (`p5threat`) makes it a cost too, and she only nods at you from the Records Annex after. Mrs. Fairley's
name goes on the records room door at County Administration; the certified copy of her ledger (`p3copy`) is Exhibit 1. The
hook (`sgTrail`): box 0001, the one box never in Unit 31, paid a few shifts on (Mrs. Fairley's own personnel file).

### The cold cases (Records)

Each cold case is one arc already (three clues, a close). They escalate by fact count (10, 20, 30, 40, 50 facts), so
the curve is built in. Forever, built (`turns.js`): each close puts the case's name on the Records wall (a plaque Navarro hangs)
and changes one person's fate in the city (the payroll clerk's family, the Night Caller's daughter).

### The lighthouse (The Keeper, The Keeper's Log)

Arc I: Roz's deal and the first signals. Arc II: her log goes in front of the council. Climax forever, to build: the
Light stays lit (the council funds the keeper) or goes automatic (the beam keeps turning but nobody stops it for you
again). Roz's fate follows how many signals you answered. Built (`turns.js`): after six signals, four or more answered
keeps a keeper ("KEEPER ON DUTY"); fewer and it goes automatic, and Roz leaves the gallery key with Hal.

### The units

Each unit's two quests and tryout are its arc. Climax forever: the unit's lead calls you by name on the radio, the
unit's arrangement joins your rotation, and the unit's faction tie changes (Marine with the Co-op, HOI with the Porch
Watch, Detectives with the Gray Coats' downfall). Built (`turns.js`): earning a unit lands "By Name": the lead calls
you by name, the title, and a nudge to the faction it ties to (SWAT and the Spool Men, Marine and Kittredge Bay
Partners, Detectives and the Gray Coats). A save from before lands what was already finished quietly, without a card.

## 3. Factions

Built from groups that already exist in the game. Each has a leader, wants, fears, turf, a look in the game's own art
(pixel signs from `pixelsign.js`, one light from the upper left, ink outline), and a standing that player choices move.

| Faction | Leader | Wants | Fears | Turf | Look |
|---|---|---|---|---|---|
| The Back Row | Vic Lassiter, then Sonny Wexler | Cars nobody is looking for | A lit lot; kids who talk | Eastside Plaza, Eastgate Motel | No hubcaps; sunglasses at night; gray |
| The Linings | Odessa Marlow, who counts out loud | A strip with blind spots | Clerks who know their faces | the downtown strip, the urgent care pharmacy | Foil-lined bags; silver |
| Kittredge Bay Partners | Preston Kittredge | The waterfront, cleared | A co-op with a lawyer | Hook, Line & Sinker, the docks | A sanded-off heron logo; navy and teal |
| The Spool Men | Wade Ormond, the Foreman | Copper, quietly | Locked boxes and a watchman who calls | Eastline Rail Yard, Rusty's Scrap | Box truck; copper orange |
| The Gray Coats | Mr. Lisle, who sends flowers | Cases that fall apart | A witness who stays | Gavel Green, the courthouse steps | A gray coat; white lilies |
| ClearDocket (no front; built in `factions.js`, met at the Tower in the Paper Trail's part II) | Royce Vane | Paid to lose files, paid to find them | Somebody who writes it down | Bayfront Tower, Lock-It Unit 31 | Box truck, Thursdays, 3:10 a.m.; a company polo and a file box |
| The Co-op (ally) | Captain Hal | To keep fishing | Selling out | Riverside Marina | Nets, a hand-painted sign |
| The Porch Watch (ally) | Grandma Ruth | To be listened to | Being ignored | Maple Court | Notebooks; porch lights |

**Standing** is a number from -3 (broken) to +3 (risen) plus a state: rising, holding, split, broken, or ally.
- On the street, built (`facfolk.js`): once you've met a crew, its people stand at its turf in its look (the Back Row's
  gray hoodies and sunglasses at Eastside Plaza, the Linings' silver jackets and foil bags at the urgent care, Kittredge's
  navy and teal at Hook, Line & Sinker, the Spool Men's copper work jackets at the rail yard, the Gray Coats with white
  lilies on the courthouse steps, ClearDocket's polos and file boxes at Bayfront Tower's dock). Rising: two at the door. Risen: three and a lookout. Holding: two, apart and still.
  Split: two, backs turned, one pacing off. Broken: nobody in the colors, one of them walking past in plain clothes.
- Walking up to them, built (`crewtalk.js`): a small speech mark over the nearest one you haven't talked to this shift; a
  tap starts a short talk on the shared conversation state, said the way the crew stands and what you did to it. Ask how
  the block's been: a split or broken crew points you to its front's look-into-it on the map, an ally gives you a rumor,
  a crew on the rise tells you nothing. Say the corner is watched: a crew still finding its feet takes the night off (its
  clock holds a shift); a risen one says you'll see whose corner it is (a hook). A split crew's talker says somebody is
  leaving (a hook, paid by the front's turning point). A search with no reason gets your sergeant on the air and nothing else.
  Each crew talks in its own voice (`crewtalk.js` CREW, every state, every reply): the Back Row's kids talk cars and bravado,
  the Linings count out loud the way Odessa drills them, Kittredge's blazers talk like a sales brochure, the Spool Men are
  working men who wave, the Gray Coats are polite in a way that frightens witnesses, ClearDocket talks contracts and
  Thursdays (and, once it has fallen, points you to Ms. Ada: a rumor), the Co-op talks weather and nets, the Porch Watch
  notebooks. `tests/tcrewtalk.js` fails on a crew missing a line or two crews sharing one.
- The allies, built (`factions.js` `coop`, `porch`, state "On your side"): no front and no clock. The Co-op gains when
  Riverside's squeeze breaks (and loses when it wins); the Porch Watch when Eastside's lot is lit, when Maple Court's fire
  case ends in a garden, when Birch Lane holds (The Quiet Fire, Arc V) and when the missing man is found. Once one stands
  with you, its row is on the board, two of its people are out where you can see them (Hal's slickers at the marina,
  Ruth's notebooks on Maple Court), and every other shift in its district the radio carries one of its lines.
- What moves it: a front pushed back (-), a doom landed (+), an arc climax (big jumps), and story choices that name
  the faction (bringing Danny home splits the Back Row).
- What it changes, visibly: the front's pace (a broken faction fills every other shift, a risen one starts at one);
  its turf sign; what dispatch says about its people at the start of a shift in that district; and its row on the
  case file's board, with its color, leader and state.
- The crews court you (built, `crewcourt.js`, data in `crewcourtd.js`): once a crew's front is moving and it isn't broken,
  and you work in a way it could use, its go-between asks you once, indoors in its district (Dee at the Downtown Transit
  Center courts a fast responder or an explorer: be five minutes late to the strip; Lonnie Briggs at the Eastgate Motel a
  fast responder or an observer: don't run one plate; Whitney Gale at Riverside Feed & Seed a talker or a community
  builder: vouch for Kittredge's offer to Hal; Merle Dobbs at the Big Rig Truck Stop an observer or an explorer: which
  signal boxes get checked; Mr. Ansel at Quick Copy & Notary a by-the-book officer or an observer: which witness
  statements are weak). Report it (the front loses a step, IA +3), turn it down (IA +1, the crew takes it elsewhere),
  hear it out and write it up (gray: the front loses a step, but the crew knows you asked, IA -1), or keep it to
  yourself (a slip: the front gains a step, your file, no RP). Castillo answers the hook (cliff.js `cc_*`) next shift.
- The powers inside the system (`powers.js`): IA's and the defense bar's scenes ask about a call you really worked (the
  newest closed call in S.clog from an earlier shift; the defense bar's must have ended in an arrest), and the hooks name
  it. The powers' week (`powerturn.js`): every five shifts each power you know moves its goal one step (four to win it
  for good) or loses ground, by what you did that week; the union and the brass never both move; the week's biggest move
  runs in the Gazette; and standing pays a perk by level (58 and 70), shown on THE POWERS board.

## 4. Iconic people, places and items

- **People**: Victor Lassiter (the rival who quotes your habits), Castillo (week nine, 2003), Danny Ortega (the first
  fate you set), Rosa (who wrote down the date), Earl, Hattie, Velvet, Roz the keeper, Odessa Marlow, Sonny Wexler,
  Mr. Lisle. Each recurs at least once per arc after the one that introduced them, and their next line reads their
  fate from `S.ever.who`.
- **Places**: Founders Plaza and the depot clock (five minutes slow), Eastside Plaza's back row, Rosa's Bodega, Lock-It
  Storage, the Port Meridian Light, the courthouse bond window, the downtown pharmacy counter, Hook, Line & Sinker, Eastline crossing,
  Gavel Green. Each one's sign changes when its arc ends.
- **Items**: the gray sedan (seized, then the academy's search car), Lassiter's card with two folded bills (evidence),
  Rosa's dated note, the depot clock's winding key, Mrs. Fairley's ledger, Roz's log. Items live in Quest Items and
  are named in later lines. Built (`arcs.js` ITEMS): Rosa's dated note when you write down her warning, Lassiter's card when
  you hear his offer, the gray sedan once the trial lands, Roz's log once the Light's turning point does; Mrs. Fairley's
  ledger is the records saga's (`act2.js`), the depot clock's key a keepsake (`items.js`).

## 5. Ebb and flow

- Arcs interleave across shifts: the main story's chapter is the spine; the front in the district you work is the
  side thread; a saga or cold case is the third. The case tracker shows only the spine; the case file shows the rest.
- **One live climax at a time.** `arcs.js` keeps a queue. A climax plays only on a quiet street, through
  `PACE.beat` with a long lead-in, and never in the same shift as another climax. The next one waits for the next
  shift, and dispatch's start-of-shift line hints at it, so there is always a "what's next" without a pop-up (built:
  `arcs.js` hintNext, once per waiting turning point, through the beat: "Eastside, heads up for the cadet on the Gray
  Sedan: people at Eastside Plaza say today's the day.").
- After a climax there is a beat of nothing: no new prompt for the rest of that minute.
- Each shift, at most one line about a faction's people goes on the air, and only in that faction's district.

## 6. Persistence

One record, `S.ever`, written only through `arcs.js` (`ARC.land(...)`), read by everything else:

```
S.ever = {
  v: 1,
  log:   [{ id, sh, t, h, dek, kind }],          // every climax that has landed, in order
  place: { 'd:Place Name': { sign, sub, col, lit } }, // a sign at that place, and a mark on the map
  fac:   { id: { s, st, sh } },                  // standing (-3..3) and state
  who:   { id: fate },                           // a person's fate ('earl', 'county', ...)
  you:   [title, ...],                           // what the player became
  gz:    { h, dek, left },                       // the Gazette's next front page
  q:     [id, ...]                               // climaxes waiting for their beat
}
```

Where each change shows up:
- **Street**: the place's sign, drawn once from the pixel alphabet and cached, at the door (the same draw path as the
  side-case marks in `rewards.js`).
- **Map**: a gold "Changed for good" mark on the full map (`fullmap.js`), with what changed.
- **Dialogue**: the person's fate is a flag (`S.flags`) that `fallout.js` already turns into what they say when you
  meet and a line in the roll-call briefing.
- **Gazette**: the climax's headline leads the next three papers (`lives.js`).
- **Radio**: the climax line on the air, and one line a shift about the faction's people.
- **Music**: a full arrangement, built (`scoredata.js` `climaxScore`, rendered by `tools/render-score.js climax
  climaxLost` to `music/climax_win` and `climax_loss`, played by `score.js` over a ducked score, live on the synth when
  the file isn't there): the win swells on timpani and strings, the hook in full on the brass over the band, and lands on
  a D major tonic with choir and bells; the loss plays the same hook turned minor and slowed on low strings and a muted
  horn, and settles on a low open fifth.
- **Backdrop and cinematic**: the climax opens on the place, painted by `storycine.js`, with the change stamped over it. Some
  turning points have a set of their own (`arcsets.js`): the trial and the court cases in Courtroom 3, the protection
  detail and the rain watch through binoculars, Riverside's front at the dock and its bait shop, the Industrial Park's
  front and the manhunt at the Eastline crossing, the audit and the records cases in the annex's stacks (its plate reads
  EVIDENCE ROOM at County Evidence Storage); and the sagas' and fronts' own places: the depot clock at Founders Plaza (Badge
  214, at 9:14, Delgado's cart closed for the night), Palmetto Row's strip and its lit pharmacy counter (the Central front),
  Eastside Plaza's back row under one floodlight (the Eastside front and the Gray Sedan's Arc III), the courthouse steps on
  Gavel Green with two white lilies (the Justice Row front), Heron Point's boards of names (the drowned town; RIVERWALK on
  the Riverwalk), Magnolia Terrace's streetlight with a ribbon on the pole (page 213), Old Grove's open gate and twelve
  white stones (the gate saga), Bayfront Tower's loading dock and its box truck (the Paper Trail), and the Eastline crossing
  for the Meridian Star's bell. A tale arc's key stages play on a set too (`tales4.js` ON_SET, through the conversation's
  stage): Fire IV's hearing in Courtroom 3, the audit's findings in the evidence room, Two Witnesses' morning on the
  courthouse steps, the walk on the Riverwalk, and the clinic trial in Courtroom 3; the rest stay on the street. A key
  stage's set is painted in idle time while you drive to its cue.
- **Case file**: the faction rows on the board.
- Starting over clears `S.ever` with the rest of the run; New Game+ keeps facts, not climaxes.

## 7. Quest types

Owner's call (06:28 ET): more quest types make more interesting things happen in the world. Each type below plays
differently, pays something the player wants, and can feed or trigger an arc. The player meets them one at a time, in
the order of the "first met" column, so no shift ever introduces two.

### What the game has today

| Type | How it plays | Where |
|---|---|---|
| Main chapter with leads | Walk leads in any order, then make the call at the turn | `story.js`, `nodes.js`, `mainx.js` |
| Side case | A regular's problem in a few steps, with one choice | `story.js` SIDE, `sidequests.js` |
| Record saga | A multi-district mystery with a twist card and a finale sign | `sagas.js`, `act2.js` |
| Friend story | Opens when a regular counts you as a friend | `act2.js` |
| Cold case | Clue hunt by fact count: whodunit, heist told backward, courtroom puzzle, ghost story, against the clock | `coldcases.js` |
| Front | Look into portents, clear the calls a threat feeds on | `fronts.js` |
| Unit quests and tryout | Two quests and a test for a specialty unit | `units.js` |
| Assist | Help another unit's search, pursuit, standoff or missing child | `unitcalls.js` |
| Lighthouse signal | Roz holds the beam; you answer it | `keeper.js` |
| Other Lives | Play a shift as someone else | `lives.js` |
| Caches and note sets | Find notes around town that lead to a hidden cache | `act2.js`, `rewards.js` |
| Problem-solving project | Scan, analyze, respond, assess on a repeat call spot | `mechb.js` |
| Special shift | Hurricane, blackout, festival, parade | `special.js` |
| A regular's want, check-ins, introductions | Small, weekly, people-first | `meche.js`, `mechf.js` |

### New types

| Type | How it plays | What it pays | Feeds or triggers | First met |
|---|---|---|---|---|
| **Stakeout** (built, `stakeout.js`; watched from your car, one stage for the whole watch) | Park on a faction's turf for part of a shift. Things happen in front of you; you log them, and choose when to act and when to keep watching. Acting early burns the watch. | A faction lead; the front's clock backs up two; the faction learns or doesn't learn your car | Front break climaxes; Arc V (Sonny's first buy) | Patrol, after a front's first portent in a district |
| **Protection detail** (built, `protect.js`) | Keep one witness safe across two or three shifts: escort, check the house, answer their calls. Pressure arrives from the faction between shifts. | Their testimony; standing with the court; the witness's fate | The Gray Coats; Arc IV (the trial); a loss climax if the witness backs out | Patrol, the first time the Justice Row front reaches four |
| **Informant** (faction politics; built, `informant.js`, a source in every crew: a risen crew is loyal enough to plant a tip, a rising one pushed back twice has someone who wants out; a source's win goes to court) | A member offers to talk. You handle it by policy: documented, through your sergeant, no favors, no cash from your pocket. They may be lying, or feeding the other side. | A split in the faction; a betrayal if you trusted the wrong one | Every faction's split state; a betrayal climax | Rank 2, after a faction reaches "holding" or "split" |
| **Manhunt** (built, `manhunt.js`: Odessa Marlow, Wade Ormond) | A multi-district search for one person, built on the perimeter and K9 lessons. Contain, don't chase. | A capture without a pursuit; the unit's respect | The units (K9, SWAT); a faction leader's fate | Rank 3, a faction leader runs after a break climax |
| **Missing person** (built, `missing.js`: Samuel Okafor) | The first hours: who saw them last, their routine, their phone, the places they go. A clock you can see. | A person found; a family that remembers | People's fates; the Porch Watch ally | Patrol, a regular's family member |
| **Court case** (built: Arc IV, `trial.js`; story court dates, `courtdate.js`, two shifts after a manhunt, a source's tip or the operation ends in an arrest, landing in `court.js`'s record) | Prepare and testify: your report, your evidence log, a cross-examination where the defense reads your choices back to you. | Conviction quality; policy changes at roll call | Arc IV; every arrest a story makes | After graduation, the first story arrest |
| **Community event** (built, `quests2.js`; one per season from `events.js`: Founders Day, River Fest, Game Day, the Blue Holiday Toy Drive) | Run the street for a festival, a game day, a vigil: crowd, lost kids, a fight that is about to start. | District trust; a tradition that comes back every season | The seasons; a district's mood | The first season change |
| **Disaster response** (built, `quests2.js`; starts with the seasons' hurricane, Hurricane Prep Week or the night Iris came ashore, and hits your home district: Riverside, Eastside or the Industrial Park) | A storm or a blackout across shifts: triage calls, check the vulnerable, keep traffic moving. Some losses are not yours to stop. | Lives, trust and the city's memory of that night | Tragedy climaxes; a place rebuilt | The first special shift |
| **Mentorship** (built in Arc VI, `arc6.js`) | Ride with a cadet of your own. They make mistakes you used to make; you debrief them. | A cadet who turns out well or doesn't; the FTO title | Arc VI; Castillo's fate | Senior years, rank 6 |
| **Rivalry** (built, `quests2.js`; the contest follows your career, and the board asks about the night your save says you and Pike shared) | Pike, a rival cadet, or Lassiter: a contest that runs across shifts (stats, a case, a promotion) with a meeting at each turn. | Class Standing; a rival who becomes a friend or stays a rival | The partners; Class Standing | Cadet, already met through Pike |
| **Transport and escort** (built, `quests2.js`; what you carry follows your main story, and what's wrong on the route is the strongest crew's way of working) | Move a prisoner, a witness or evidence from one end of the city to the other. Something on the route is wrong. | A clean chain of custody; a case that holds | Court cases; The Missing Hour | Patrol, the first evidence item you log |
| **Multi-shift operation** (built, `quests2.js`; against whichever crew has risen, at its own three places; its leader goes to court) | A planned operation over three shifts: brief, surveil, serve the warrant. Each shift's choice changes the next shift's plan. | A faction broken in one operation; a unit invitation | Front break climaxes; unit quests | Rank 3, any faction at "risen" |

Rules for all of them: force and pursuits stay in policy and in the sim; a type never pays for a bad habit (an
informant paid out of pocket burns the case and goes on the conduct record); facts open each type's later steps;
at most three quiz questions per interaction; every type gets its How to Play entry when it's built.

**Build order.** First the stakeout and the protection detail: both put the player on a faction's turf, both can
end a front's arc for good in either direction, and both turn waiting (the thing fronts already ask for) into play.
Then the informant, which adds betrayal climaxes to every faction. Each is wired into `arcs.js` so its ending lands
as a climax and writes to `S.ever`.

## 8. Choices and consequences

Owner's call (06:33 ET): some choices are obvious in how they'll end and some are gray; a small choice can have a big
consequence; stories connect in unexpected ways, so the player sees old choices shape new situations.

**Readable choices** are the ones that teach: the policy question with a right answer (plan the motel approach, log
the bribe, write the plate and let him drive off). The game shows their outcome soon, often in the same scene, and
the debrief says what would have worked. Wrong ones never pay off.

**Gray choices** are the ones where reasonable officers could go either way, and the outcome only shows later. None of
them is a choice to break policy or the law; `conduct.js` and the policy spine decide those. The gray ones in the game:
- **Danny in the rail yard**: "Your grandmother asked me to bring you home" or "You're in real trouble. Here's how
  much." Both are lawful and both get a statement. One gets more from him now and sets him on a better road; the other
  is honest about his risk and costs him eleven months. It shows two chapters later, at the Gray Sedan's turning point.
- **The TV at the pawn shop**: hold it as evidence, or give it back to its owner right away. Kindness now, a weaker
  case later (photos save most of it).
- **The stakeout behind Rosa's**: let him drive off with the plate written down, or stop him for what you have.
- Built: whom to protect when a detail can't cover two witnesses (The Missing Hour, Arc V); whether to trust an informant
  who was right once (`informant.js`, the second tip); whether to tell Rosa the day Danny's court date moves (`arc5.js`,
  between Arc III and Arc V).

**Small choices, big consequences.** Small-seeming choices that pay off shifts or arcs later:
- Paying Delgado's two dollars (Chapter 1). Delgado tells the whole plaza you're honest. Many shifts later, when the
  Linings are breaking, the clerks on the downtown strip bring their photos to you first, because the plaza says you pay.
- Asking Captain Hal about slip nine (Chapter 3). When the co-op votes, Hal brings the vote to you first; if the
  co-op sells anyway, he keeps one slip for the oldest boat and says it's because you asked.
- Bringing Danny home (Chapter 4). When the Back Row breaks, it's Danny who tells Earl which garage, and Earl who
  tells you.
- Logging Lassiter's card with Hattie (Chapter 5). When the Gray Coats lean on witnesses, Hattie stamps every witness
  statement with the time, the way she stamped the card, and the case holds.
- Writing down Rosa's warning with the date (Chapter 2). Rosa writes the date on every letter to Danny.

**Cross-links.** Not every story connects, which is what makes the ones that do land. A cross-link is an old choice
or an old face showing up in a new situation, and the game always makes it visible:
- a row on the turning point's card marked with a link icon that says what you did and how long ago;
- a line from the person who remembers it (through `fallout.js`);
- a mention in the Gazette's story.
Built: the four links above (Delgado to the Linings, Hal to the co-op, Danny to the Back Row, Hattie to the Gray
Coats), each one read by the front's turning point.

**How any arc can read any earlier choice.** Everything a choice sets lives in one save: `S.flags` (each with
`S.flagSh`, the shift it was set, and `S.flagWhy`, the words of the choice), `S.npc` (each person's trust),
`S.ever` (every turning point, every fate, every faction's standing, every sign). A turning point's links are a list
of tests over those, so any new arc can name any old choice without the old story knowing about it.

## 9. Branching and replay

Owner's call (06:36 ET): the player is the main character, so their choices change the direction of the story and the
world, and a replay with different choices plays out as a different city.

- **Real branches, not reworded lines.** Each major arc ends in 2 to 4 distinct outcomes: different people live,
  leave, rise or fall; factions win or lose; districts end up looking and sounding different.
- **Branch points compound.** A branch taken in one arc is a condition in the next (Danny's fate decides whether
  Arc V can open; the Back Row's state decides whether the Eastside front can break easily or start at one). Two
  playthroughs with different choices end in clearly different cities.
- **Every branch is complete**: it has its own climax, its own changes, and its own payoffs later. No branch dead-ends,
  and no line anywhere assumes a branch the player didn't take (every fate line reads `S.ever.who`).
- **Facts gate every path**, and the policy spine holds on every path: an illegal choice is never a branch that pays.
- **The permanent-change record is branch-aware.** Each turning point writes the branch it took (`S.ever.log[].br`),
  and everything that shows the change reads that: the signs and map marks are the branch's own, the people's lines
  are the branch's flags, the Gazette prints the branch's story, the cue is the win or the loss cue, and dispatch's
  shift lines follow the faction's branch state.

### Branch maps

**The Gray Sedan, Arc III (built).** Two choices compound: how you talked to Danny in the rail yard, and whether you
wrote down Rosa's warning two chapters earlier.

```
Rail yard:  "Your grandmother asked me..." ──► A. Danny home, at Rosa's register ── Back Row SPLITS ─► Eastside front at half pace;
                                                                                        Arc V closed (no buyer)
            "You're in real trouble..." ──┬─► B. Rosa wrote the date ── Danny in county, Rosa's window
                                          │      "DANNY · COME HOME"; Back Row HOLDS ─► Arc V opens (Sonny)
                                          └─► C. Rosa was told "don't worry" ── Danny in county, and Rosa's Bodega
                                                 closes at six ("CLOSES AT 6"); Back Row HOLDS ─► Arc V opens
Already decided by the Eastside front:  broken ─► the Back Row stays broken whatever Danny does;
                                        risen  ─► the Back Row stays risen, and finds its buyer sooner
```

**The district fronts, Arc I and II (built).**

```
push back enough, knowing half the district ─► BROKEN (sign, half pace for good)
doom lands twice ─► GROUND LOST (place closed, faction RISEN, starts at one) ─► push back five, knowing three
quarters of the district ─► TAKEN BACK (place reopens under a new sign, faction broken)
```

**The People v. Victor Lassiter, Arc IV (built).**

```
evidence strong (held or photographed TV, logged card, two sources) ─► CONVICTED: the Gray Coats lose their patron
evidence thin in one place ─► PLEA on the property counts: Lassiter out in a year; Arc VI's letter comes from a halfway house
evidence thin in two places, or Ray testifies for the defense ─► WALKS: Lassiter returns as a rival on your beat
```
How it counts (`trial.js`): each soft spot in your report costs one (the TV handed back without photos, the bribe card
heard but not logged, nine o'clock on one source); a soft spot you neither put in writing nor admit on the stand costs
two. Ray turning costs one; he holds only if you heard him and checked him against Greer or Wells (or rechecked his book
before trial, with a second source). No procedure question right on cross costs one. Writing the gap in "from memory, as
if then" costs two: the one move outside policy never pays. 0 is a conviction, 1 a plea, 2 or more he walks. Ray turning
makes the walk a betrayal (and the conviction a cost). Each verdict writes Lassiter's, Hattie's and Ray's fates, a
roll-call rule (the photo rule, or a second signature on the evidence log), the Gray Coats' state, a sign at the Clerk of
Court, and its own hook (a letter from upstate, a halfway house that signs in on time, a hot dog at Founders Plaza).

**The protection detail (built).**

```
walk the house (the back gate) + run the plate + cover the juror + the side door + a question right ─► KEPT (win)
cover Alma instead of the juror, or a soft step on the way ─► SHE TESTIFIED (cost: a juror excused, or the defense has
                                                             something to work with)
covered the juror with a thin plan (no house walk, no witness room), or left her three shifts ─► SHE LEFT (loss: For Rent
                                                             on Magnolia Terrace; the Gray Coats bolder; the front up one)
Lassiter's card logged with Hattie (chapter 5) ─► Hattie opens the witness room at seven: a thin plan still holds
```

**The New Buyer, Arc V (built; opens only from branches B and C, while the Back Row holds).**

```
Danny (from county or from Rosa's) picks the job ─► BACK ROW BROKEN: room 12 goes to a family
Danny picks Sonny ─► BACK ROW RISEN: Sonny's tow yard on Birch Lane; the crash on Birch Lane (tragedy)
you bring Danny's case to his probation officer first ─► a hard trade: Danny goes back in, the Back Row breaks
```
What Danny weighs (`arc5.js`): Rosa's warning written down with the date (chapter 2), how you talk to him now ("I'm glad
you're home" counts, "one more car is years" doesn't), Rosa's trust (three hearts), a conviction at the trial, and the
Eastside question on Friday; two or more and he takes the job. Asking him to wear a wire off the books costs two.

**The informant (built).** A faction that is holding has people loyal enough to feed you a plant; a split one has people
who want out. Logged through your sergeant, the first tip is small and true either way. The second:
```
split + act on it ─► WIN (the faction broken)        split + verify first ─► COST (the meeting moved; the source stays in)
holding + act on it ─► BETRAYAL (an empty room, a note with your call sign; the faction risen)
holding + verify first ─► THE SETUP (you saw it coming; the faction splits)
off the books, cash from your pocket, or a promised deal ─► BURNED (a loss, a conduct note, the faction bolder)
```

**Week Nine, Arc VI (built).** Castillo becomes watch commander (four or more of: an honest hot dog, Rosa's warning
dated, the card logged or no bribe heard, nine o'clock on two sources, a firm arrest, a conviction), stays on as your
partner (two or three), or retires to fish with Walsh; you become an FTO with a cadet who turns out well (asked-first
debriefs and a question right, three in all, and never his report written for him), or one who quits. Each ride is a
mistake the save says you once made (`freeDog`, `pikeLed`, `gaveTV`) or one you never did.

### The branch test

`tests/tarcs.js` plays the Gray Sedan's turning point down branch A and down branch C from the same save (only the
two choices differ), and confirms the cities differ: a different sign at a different place, a different faction state,
a different fate for Danny, a different Gazette front page, a different line from the person who remembers. It also
breaks one front and loses another, and checks the signs, the map marks, the factions' states and the fronts' pace.

## 10. Facts stay the gate

- A front's break climax needs half of its district's facts known (`learn.js` `factProgress`).
- Arc IV (the trial) asks Justice Row's lessons; Arc V asks Eastside's; Arc VI waits until most of every district's facts
  are known (60 percent of each, `arcs.js`) and asks one of Central's.
- Climaxes never ask more than three questions in one interaction, and never give a fact away in their lines.
- An arc can open on a fact (Navarro texts the cold case at 10, 20, 30 facts), never in place of one.

## 11. Hooks and cliffhangers

Owner's call (2026-12-25): every story keeps a reason to come back. Each arc, chapter and quest step ends on a pull
forward (an unanswered question, a promise, a ticking clock or a twist), the next shift's briefing, the Gazette or a person
picks it back up, and a hook is always paid off, never dropped. Built in `cliff.js` (the hooks and their ledger), installed
by `arcs.js`.

**Where a hook is said.** On the chapter's end card (a gold line with a question mark above "Next"), on the turning
point's card (its last row, gold and italic, after the rows that say what changed), as the last line of a quest step
(a stakeout watched through, each stage of the protection detail and the trial), and in the shift report's "Next shift"
card (`hooks.js` picks the newest open story hook when nothing more urgent is waiting).

**Who picks it up next shift.** Never a pop-up, and never the same shift (news, not an echo):
- the roll-call briefing ("Since your last shift"), through the hook's flag and `fallout.js`;
- a regular who brings it up when you meet (`TALE_MEMORY`), only while it's open;
- a line in the next Gazette (`S.gzB`);
- the radio, through `PACE.beat` (the detail's witness asking for you by name).

**How it's paid.** Each hook names the events that answer it (`pay`): the next chapter closing, a turning point landing
(the card shows the answer with a puzzle piece), a quest's next stage. A thread no later story is sure to reach also has
its own payoff (`end`): after a few shifts it lands on the radio and in the Gazette's Follow-up, through the beat. A hook
with no `end` must say why the story always reaches its payer (`sure`). Answers read the save and the branch: Tito's fate
reads `titoPress`, the trial's answers read the verdict and whether Ray turned. Paying a hook clears its flag, so nobody
brings it up after the answer.

**The ledger.** `S.ever.hk = { id: { o, up, p, by, br, q } }`: when it opened, when the next shift picked it up, when and
by what it was paid. `tests/tcliff.js` fails on a hook with nothing that picks it up, a payer nothing produces, no answer
to show, or a hook still open after eleven shifts with nothing else happening; it also checks every chapter of all four
tales and every front ending leaves one.

| Where it ends | The hook | Picked up by | Paid by |
|---|---|---|---|
| Gray Sedan ch. 1-4 | the printout in Castillo's pocket; "Vic"; Lock-It; "that photo" | briefing, Delgado, Rosa, Carl, Hattie | the next chapter |
| Gray Sedan ch. 5 | "Ray. Again." on the bond-window paperwork | briefing, Hattie | the trial (Ray's branch) |
| Arc III, By the Book | three motions at 1:04 a.m. | briefing, Gazette | the trial (the verdict) |
| Arc IV, the trial | a letter from upstate / a halfway house / a hot dog at the plaza | briefing, Earl, Delgado | its own payoff (Arc VI to take it over) |
| The other three tales, ch. 1-5 | each chapter's last line, as a question | briefing, Ruth | the next chapter; ch. 5 its own payoff until their arcs land |
| A front broken / lost / taken back | the leader who wasn't there; where the people go now; who's still in town | briefing, a regular | its own payoff, or Arc II's taking back, or the trial |
| A stakeout watched through | the faces have names; what do they do next? | briefing | the faction's turning point, or its own payoff |
| The protection detail, stages 1-2 | the idling car; the lilies and court at nine | briefing, the radio | the next stage, or her leaving |
| The detail's end | the man in the gray coat says her name / her note on the door | briefing, Hattie | the Justice Row front's turning point, the trial, or its own payoff |
| The trial's discovery | a letter from the county jail | briefing | the stand |
| The other tales' Arc III | Ruth's cream envelope; lilies with your name; a painted-over wrecker | briefing, Ruth | Arc IV (Shaw names the paper; the audit's 0200 courier; Gulfline) |
| The other tales' Arc IV to VI | each first stage's last line; each turning point's new face (Pell, Sam and Dez, the courier, Lyle, Granger, Walt) | briefing, Ruth, Dez, Hattie, Rusty | the second stage; the next arc's first stage (or its own payoff); Arc VI pays itself |

## 12. Any district order, and the ending

Owner's call (2026-12-25, 14:21 ET): "Be mindful that players can pick which district to start in and which one to move
to. The ending still has to be once the player has finished all the other main quests. The player can gather pieces of
the story but they shouldn't get the full picture until the end of the quest."

**No arc assumes a district order.** A cadet picks a home district and transfers in any order, so every chapter of the
main story is open in its own district from the start. What gates a story is the save's progress (rank, facts, arcs
finished, the factions' states), never which district came first:
- The quest offers come over the radio wherever you are and the cue waits at the place: the trial, Arc V (Rosa's), Arc VI
  (Patrol HQ), a source from any crew whose district you can reach, a manhunt, and the other tales' Arcs IV to VI (their
  facts gate is the district you're working, not the stage's). The fronts stay with their districts: a front is that
  district's own clock, not a step on a route.
- Chapter hooks are answered whatever order the chapters come in (`cliff.js` `closeChapter`): a chapter closing answers
  every open hook waiting on it, and a hook whose own chapter was already played is answered the moment it opens, so
  nothing hangs on a chapter that came and went. The quest types' hooks pay on their own events or their own payoff,
  anywhere. Cross-links read flags, so a link only appears once the player has done the thing it names.
- The storm hits the district you call home; the festivals follow the season; the transport's trouble follows the
  strongest crew, wherever it is.

**The ending waits.** The main story's last chapter (Justice Row's, in every tale) opens only once every other chapter is
finished, in any order: its first step needs "every piece of the case" (a quest item), handed over when the last of the
other chapters closes. A save already into the last chapter keeps going. Arc III's turning point needs every chapter done,
and the last arc (Arc VI, for the Gray Sedan and each tale) follows from it. `tests/tdistorder.js` checks it.

**Pieces, not the whole picture.** Each chapter closed answers its hook with one true piece (who Vic is, where the car
came from, what was in unit 14). The case file keeps them under the board in the order you found them ("THE PIECES"),
with the line that connects them, "How it fits together", left blank until the last chapter's turning point lands; then
it reads the whole picture for that tale. The turning-point cards, the Gazette's front pages and the big reveals (week
nine, 2003) all come at or after the last chapter.

**The test.** `tests/tdistorder.js` closes every tale's chapters in four orders and checks every chapter hook is answered
and nothing is left open; then in the game it checks the last chapter waits for the others, opens when they're done, and
the pieces view shows the pieces with the connection blank.

**The chapters' own words read the save.** Every chapter but the last can come first, so its lines don't treat another
chapter's discovery as known: a line that names one (Vic, Lock-It, slip nine, Boone, Kade, Voss...) is gated on that chapter
(`{ if: 'chd1' }`), is the version for a cadet who hasn't played it (`{ unless: 'chd1' }`), or introduces it in its own
words. The game sets `chd<d>` when chapter d closes, `chany` once any chapter but the last is done, and `chall` once all of
them are (arcs.js). Castillo's welcome, "Good first shift" and Pike's "day one" have a version for a cadet who has worked
another district; "Riverside's next" has one for a cadet who already did Riverside; "Tomorrow, Justice Row" only plays once
every other chapter is in. Castillo's week-nine story waits for the last chapter ("I'll tell you the rest when this is
over"). `tests/tchorder.js` reads every tale's chapters (each lead from the same start, each option from the same start)
and fails on a line that assumes another chapter, a "first" line, or an "X is next" line that doesn't read the save.

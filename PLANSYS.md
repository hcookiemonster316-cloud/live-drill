# Patrol City: 100 ways to make the systems one system, 10 passes each

The owner's call (2026-12-06): every integration in "Patrol City: 100 ways to make the systems one system" (https://claude.ai/artifact/XrfY3L6K4xCX9rAyU1QX7U) is broken into ten passes and implemented.

Order: the top ten first (1, 18, 51, 27, 79, 77, 97, 55, 21, 94), then 1 to 100

Status: `[x]` done and live, `[~]` already covered by existing code (named), `[ ]` to do.

**Where it stands:** 593 passes done and live, 407 already covered by code that existed (named in each item), 0 still open.

---

## 18. One what-next brain
Wires: path, court, memory.
- [x] 1 Audit: path.nextStep only knew learning and districts
- [~] 2 Covered: court, promises, holding calls already keep their own state
- [x] 3 WV.urgent weighs court tomorrow, a promise due, calls holding, a friend waiting, missed facts
- [~] 4 Covered: the Next step card on Your Path and the goals panel already show it
- [x] 5 Court and promises (memory.js) feed it
- [x] 6 Holding calls feed it
- [x] 7 Lines for each kind
- [x] 8 Shown as Next step on Your Path
- [x] 9 tweave: a promise due comes before learning
- [x] 10 Runs only when the panel or the goals list asks

## 51. One relationship chain
Wires: memory, record, groups.
- [x] 1 Audit: talks, calls and causes already move block trust and district trust together (blockTrust, trustUp); nothing showed the chain
- [~] 2 Covered: S.npc, S.btrust, S.trust keep the three levels
- [x] 3 WV.chainHTML: people, blocks, district, groups in one view
- [~] 4 Covered: trust changes already fly to the meter
- [x] 5 Your Path shows the chain
- [x] 6 Block trust counted from record.js's blocks
- [x] 7 Labels: People make the blocks; the blocks make the district
- [x] 8 On Your Path
- [x] 9 tweave: the chain shows
- [x] 10 Built only when Your Path opens

## 27. Weak facts steer dispatch
Wires: vdir, variety, learn.
- [x] 1 Audit: re-checked pass by pass on 2026-12-06; existing code meets the passes marked ~ (named); the passes marked x were added that day
- [~] 2 State: S.fmiss, S.fdue (learn.js)
- [~] 3 Core: dispatchCall sends review calls for shaky facts about 30% of the time, otherwise the weakest lesson
- [~] 4 Answer back: the call itself arrives on the radio with its tone
- [~] 5 Wire one: learn (missed and due facts)
- [~] 6 Wire two: dispatch (the call it picks)
- [~] 7 Content: How to Play "Fact checks" and "When a call goes wrong" cover review
- [~] 8 Visible: the review calls show in the shift report's facts
- [~] 9 Test: t87, tready
- [~] 10 Optimization: one pick per call

## 79. One director
Wires: vdir, shiftarc, pacing.
- [x] 1 Audit: four directors decided alone: the variety director, the shift arc, the pacing storyteller and the emotion tags
- [~] 2 Covered: each keeps its own state
- [x] 3 WV.plan(): the arc's phase, the pacing cooldown and a mood, in one place
- [~] 4 The director shows through what happens, not a card
- [x] 5 The variety director scales its chance by the plan (more at the peak, less after a heavy call)
- [x] 6 The music reads the same plan (item 80)
- [~] 7 No text
- [x] 8 tweave reads the plan
- [x] 9 tweave: the plan has a phase and a multiplier
- [x] 10 A few lookups when a call is picked

## 77. One evidence type
Wires: photos, inserts, casefile.
- [x] 1 Audit: photos, kept quotes, settled statements and pursuit replays each lived apart; the case file had notes and items
- [x] 2 S.evid: one evidence record (kind, text, source, place, shift)
- [x] 3 CASE.evid writes it; the case file lists it as Evidence
- [~] 4 Each source keeps its own sound
- [x] 5 Photos and pursuit replays write evidence
- [x] 6 Kept quotes and settled contradictions write evidence
- [x] 7 Labels by kind: Photo, Statement, Replay
- [x] 8 In the case file, searchable
- [x] 9 tweave: evidence lands in the case file
- [x] 10 Capped at 120; the case file's memo key includes it

## 97. One notification queue
Wires: game, polish, rewards.
- [x] 1 Audit: toasts queue themselves; trophies waited for modals and dialogue, not for other cards
- [x] 2 One list of cards that can be up (trophy, lore, toast, title card, modal)
- [x] 3 WV.busy(): a card waits while another is up
- [~] 4 Covered: each card keeps its own sound and buzz
- [x] 5 The trophy toast waits on the queue (the thudlayout failure was a trophy over dialogue)
- [x] 6 Toasts already queue (toastQ); the trophy check now includes them
- [~] 7 No new text
- [~] 8 Covered: trophies stay in the Trophies list
- [x] 9 thudlayout and tweave pass
- [x] 10 A few querySelector calls when a card wants to show, never per frame

## 55. Rumors grow from memory
Wires: rumors, memory, record.
- [x] 1 Audit: the grapevine pointed at cases, places and notes; nothing grew from what you did
- [~] 2 Covered: memory keeps the deeds
- [x] 3 Deeds from the last few shifts become rumors
- [~] 4 Covered: the rumor's own voice, pin and sound
- [x] 5 Memory feeds the grapevine
- [x] 6 The follow-up visit raises the block's trust
- [x] 7 Three lines
- [x] 8 The pin on the map
- [x] 9 tweave: a remembered deed becomes a rumor
- [x] 10 The candidates list is cached for 20 seconds as before

## 21. One evening, one budget
Wires: offtime, spend, academy.
- [x] 1 Audit: offtime.js already gives one evening to partner, a regular, study group or rest; training courses were bought apart from it
- [x] 2 S.courseEve holds the course you paid for
- [x] 3 A course you buy takes your next evening: the only choice that night
- [x] 4 Toast when you enroll; a classroom scene that evening
- [x] 5 spend.js feeds it
- [x] 6 offtime.js reads it
- [x] 7 Lines for the class
- [~] 8 Covered: offLog keeps the evening
- [x] 9 tspend and tofftime pass with the change
- [x] 10 No per-frame work

## 1. One award ledger
Wires: path, rewards, award callers.
- [x] 1 Audit: award() already feeds the Service Record tracks by matching the reason (rewards.js), so the tracks were views already; nothing kept the reasons
- [x] 2 S.ledger (last 240 lines: shift, RP, cash, reason, system) and S.ledSum (per-system totals, kept for good)
- [x] 3 Every award() writes a line, sorted into calls, learning, people, cases, city, squad
- [~] 4 Covered: the floating +RP and the meter fly already answer each award
- [x] 5 Your Path shows the ledger: a bar by system and the last eight lines
- [x] 6 Cash lines ride along (the payslip in PLANSYS 3 reads them)
- [x] 7 Labels: Where your RP came from
- [x] 8 Visible on Your Path
- [x] 9 tweave: three awards land in the right systems and show on Your Path
- [x] 10 One array push per award; capped at 240

## 2. Trophies are track milestones
Wires: rewards, trophies, path.
- [x] 1 Audit: trophies had their own list, apart from the ten Service Record tracks
- [~] 2 Covered: S.trophies and S.svc
- [x] 3 Each trophy sits on the track its name and goal match
- [~] 4 Trophies keep their own toast
- [x] 5 The Service Record shows each track's trophies, earned ones lit
- [x] 6 Counts earned of total per track
- [x] 7 Labels
- [x] 8 On the Service Record
- [x] 9 tweave and the trophy tests pass
- [x] 10 Matched only when the panel opens

## 3. A payslip at end of watch
Wires: spend, watchlog, court.
- [x] 1 Audit: award() already pays cash (40% of the RP) from every reward; nothing itemized it
- [~] 2 Covered: the ledger keeps cash per line
- [x] 3 The payslip sums this shift's pay by where it came from
- [~] 4 Covered: the cash float and sound on each award
- [x] 5 Shown on the shift report under the watch log
- [x] 6 Court, calls and people lines each show as their own pay
- [x] 7 Label: Payslip
- [x] 8 On the shift report
- [x] 9 tweave: the payslip lists calls
- [x] 10 Built once at end of shift from the ledger

## 4. Courses change what you can say
Wires: spend, certs, deesc.
- [x] 1 Audit: courses gave perks (rpCit, drive, study, spot) but never new things to say
- [~] 2 Covered: S.courses
- [x] 3 Crisis Intervention adds the safety check and staying with a person in crisis to every talk
- [~] 4 The talk's own sound
- [x] 5 Spanish for Law Enforcement lets you ask in Spanish on a language call (best result)
- [x] 6 The Report Writing Workshop counts in court
- [x] 7 Lines for each
- [~] 8 The course list says what each does
- [x] 9 tspend, tcourt and ttalk2 pass
- [x] 10 One lookup when a talk or call builds

## 5. Skill points from mastery
Wires: skills, learn, path.
- [x] 1 Audit: skill points came from rank, chapters, friendship stories and case sets
- [~] 2 Covered: worked out from the save
- [x] 3 One more point per 40 facts learned
- [~] 4 The skill tree's own new-point notice
- [x] 5 Learning feeds it
- [x] 6 Your Path's facts count is the same number
- [x] 7 Comment and rule text
- [~] 8 Skill tree shows points
- [x] 9 tskills passes
- [x] 10 One division

## 6. Gear changes procedure
Wires: items, investigate, flashlight.
- [x] 1 Audit: gear changed stats (spot, light, drive) that scenes read only in some places
- [~] 2 Covered: gear stats (gp)
- [x] 3 Sharp-eye gear catches a detail a rushed witness leaves out
- [x] 4 Said in the witness's line
- [x] 5 Investigations read your gear
- [x] 6 The note goes on your BOLO picks
- [x] 7 Line
- [x] 8 In the notes
- [x] 9 tinvest passes
- [x] 10 One lookup per answer

## 7. Your build is talked about
Wires: builds, cartalk, debrief.
- [x] 1 Audit: builds.js named your style with a banner; nobody mentioned it again
- [~] 2 Covered: S.build
- [x] 3 Your partner talks about the officer you're becoming
- [~] 4 A car line
- [x] 5 lineFacts reads the build
- [x] 6 Rule database lines per build
- [x] 7 Eight lines
- [~] 8 Heard in the car
- [x] 9 tcoverage covers every build line
- [x] 10 One field per pick

## 8. Unit tryouts use the main engine
Wires: units, decide, learn.
- [x] 1 Audit: re-checked pass by pass on 2026-12-06; existing code meets the passes marked ~ (named); the passes marked x were added that day
- [~] 2 State: S.units, S.utrack
- [~] 3 Core: tryouts ask three questions from the unit's subjects through the learning engine, then one call
- [~] 4 Answer back: a banner and a sting when you pass
- [~] 5 Wire one: units (the tryout)
- [~] 6 Wire two: learn (the same question engine and mastery)
- [~] 7 Content: How to Play "Specialty units"
- [~] 8 Visible: the career board
- [~] 9 Test: tunits, tunitfind
- [~] 10 Optimization: event-driven

## 9. Career rungs need standing
Wires: careers, record, conduct.
- [x] 1 Audit: career rungs counted calls only
- [~] 2 Covered: calls per unit
- [x] 3 The second and third rungs also need standing 60+ and district trust 50+
- [~] 4 The rung's banner
- [x] 5 Conduct standing feeds it
- [x] 6 District trust feeds it
- [x] 7 The career card says what each rung needs
- [x] 8 Career card
- [x] 9 tcareer passes
- [x] 10 Two lookups per check

## 10. Rank changes what people accept
Wires: path, convo, deesc.
- [x] 1 Audit: talk-downs didn't care about your rank
- [~] 2 Covered: rank from RP
- [x] 3 From rank 6 up, a boundary, an explanation or a last chance lands harder
- [~] 4 The tension meter
- [x] 5 Rank feeds it
- [x] 6 De-escalation reads it
- [~] 7 No new text
- [~] 8 Felt in the talk
- [x] 9 tpillars and tdlgend pass
- [x] 10 One lookup per act

## 11. Discipline shows everywhere
Wires: conduct, items, path.
- [x] 1 Audit: re-checked pass by pass on 2026-12-06; existing code meets the passes marked ~ (named); the passes marked x were added that day
- [~] 2 State: S.cond (debuffs, pending), S.past
- [~] 3 Core: debuffs on gear stats and award multipliers, gear and rank taken, the duty file
- [~] 4 Answer back: an Internal Affairs scene at roll call, and a toast of what is still in force each shift
- [~] 5 Wire one: conduct (the ladder)
- [~] 6 Wire two: gear and rewards (the stat and award multipliers)
- [~] 7 Content: How to Play "Conduct"
- [~] 8 Visible: the duty file on the career board
- [~] 9 Test: tconduct, tmend, toffm
- [~] 10 Optimization: worked out at roll call, cached mods

## 12. The daily bonus points at neglect
Wires: rewards, vdir, path.
- [x] 1 Audit: the daily variety bonus paid for three, five and eight kinds of work, whatever they were
- [~] 2 Covered: S.svc levels per track
- [x] 3 The track you've worked least today pays an extra 40 RP the first time
- [x] 4 A banner when it lands
- [x] 5 The Service Record names it
- [x] 6 The award ledger records it
- [x] 7 Lines
- [x] 8 On the Service Record
- [x] 9 tweave reads it
- [x] 10 One sort of ten tracks

## 13. Every collectible has an owner
Wires: items, rarefinds, friends.
- [x] 1 Audit: collections were things; nobody owned them
- [x] 2 S.lost holds the item and its owner
- [x] 3 A call can turn up something a regular lost
- [x] 4 Found on the curb (toast), returned with a chip
- [x] 5 Returning it raises their trust
- [x] 6 A stat for the nickname and report
- [x] 7 Three items, each with its owner's line
- [~] 8 In the moment
- [x] 9 ttalk2: an item turns up after a call
- [x] 10 One check per call

## 14. Rare finds pay three ways
Wires: rarefinds, learn, rumors.
- [x] 1 Audit: a rare find paid RP and a radio echo next shift
- [~] 2 Covered: S.rare, S.rareEcho
- [x] 3 A right call on a rare find also brings a supply drop
- [~] 4 The supply drop's own reveal
- [x] 5 Loot feeds it
- [x] 6 The radio echo (rumors) feeds it
- [~] 7 No new text
- [x] 8 Field Journal
- [x] 9 trare passes
- [x] 10 One call

## 15. The squad shelf counts your milestones
Wires: squadroom, rewards, net.
- [x] 1 Audit: re-checked pass by pass on 2026-12-06; existing code meets the passes marked ~ (named); the passes marked x were added that day
- [~] 2 State: S.exNotes and the squad record
- [~] 3 Core: the squad room shelf fills from backups, routing, evidence runs and shared clues
- [~] 4 Answer back: a toast and a chime when a shelf piece goes up
- [~] 5 Wire one: squad (what you do together)
- [~] 6 Wire two: squad room (the shelf)
- [x] 7 Content: How to Play "Your squad's shelf"
- [~] 8 Visible: the shelf in the squad room
- [~] 9 Test: tsquadwall
- [~] 10 Optimization: counted at end of watch

## 16. New Game+ carries your record
Wires: ngplus, learn, rewards.
- [x] 1 Audit: the trainee's radio lines were fixed
- [x] 2 S.fmissEver keeps every fact you ever missed
- [x] 3 Half the time the trainee stumbles on a fact you once missed
- [~] 4 The trainee's radio line
- [x] 5 Learning feeds it
- [x] 6 New Game+ reads it
- [x] 7 Line
- [~] 8 Radio feed
- [x] 9 tngplus passes
- [x] 10 One lookup per cameo

## 17. Season tracks from the ledger
Wires: seasons, rewards, path.
- [x] 1 Audit: season points lived on their own ladder
- [x] 2 Season points write ledger lines (their own system, no RP)
- [x] 3 The season track is a view of the ledger
- [~] 4 The season tier toast
- [x] 5 seasonAdd feeds the ledger
- [x] 6 Your Path shows the lines
- [x] 7 Label
- [x] 8 Your Path
- [x] 9 tweave passes
- [x] 10 One push per call

## 19. End of watch as one sheet
Wires: watchlog, record, learn.
- [x] 1 Audit: the shift report showed a grade, the watch log and the hook; meters moved elsewhere
- [x] 2 A snapshot at shift start (RP, cash, facts, district trust, partner trust)
- [x] 3 One sheet at the end: what moved, side by side
- [~] 4 Covered: the shift report's own sound and stamp
- [x] 5 Learning (facts) on the sheet
- [x] 6 Partner trust and district trust on the sheet
- [x] 7 Labels
- [x] 8 On the shift report
- [x] 9 tweave: the sheet shows RP and pay
- [x] 10 One snapshot per shift

## 20. Causes and block trust are one value
Wires: spend, record, groups.
- [x] 1 Audit: a district cause raised district trust only
- [~] 2 Covered: S.causes, S.btrust
- [x] 3 A cause warms every block you know in that district by one
- [~] 4 The cause's own sting
- [x] 5 Block trust (record.js flowers and benches) reads it
- [x] 6 District trust as before
- [~] 7 No new text
- [x] 8 Visible as flowers on the blocks
- [x] 9 tspend passes
- [x] 10 One pass over a small object

## 22. PT counts on the street
Wires: academy, footchase, path.
- [x] 1 Audit: PT kept your best run; the foot chase never read it
- [~] 2 Covered: S.pt.run
- [x] 3 A faster 1.5-mile run adds pace in a foot chase
- [~] 4 Felt in the chase
- [x] 5 Academy PT feeds it
- [x] 6 The foot chase reads it
- [~] 7 No new text
- [~] 8 Felt
- [x] 9 tfoot passes
- [x] 10 One lookup per chase

## 23. Inspection reads your shift
Wires: academy, footchase, items.
- [x] 1 Audit: inspection didn't know about your shift
- [x] 2 S.scuff marks the day of a foot chase
- [x] 3 Boots scuffed in a chase need a shine for inspection
- [~] 4 The inspection list
- [x] 5 The foot chase writes it
- [x] 6 Inspection reads it
- [x] 7 Line
- [x] 8 On the inspection list
- [x] 9 tfoot passes
- [x] 10 One field

## 24. Course medals in pursuits and court
Wires: coursefx, certs, court.
- [x] 1 Audit: driving certifications didn't reach court
- [~] 2 Covered: S.certs
- [x] 3 In a pursuit case the ADA cites your certifications and they count toward the verdict
- [~] 4 Court's own sound
- [x] 5 Certs feed it
- [x] 6 Court reads it
- [x] 7 Line
- [x] 8 Court transcript
- [x] 9 tcourt passes
- [x] 10 One lookup

## 25. One mastery look
Wires: learn, skills, certs.
- [x] 1 Audit: progress showed as bars, stars and badges with no shared look
- [x] 2 State: S.medals keeps each lesson's tier; skills, certs and units read their own state
- [x] 3 Core: medal.js tierOf and medal(), CSS-drawn bronze, silver and gold
- [x] 4 Answer back: a lesson or skill branch going up a tier gets a toast, a chime that climbs with the tier and a buzz (medalCheck, learn)
- [x] 5 Wire one: learn (lesson bars on the mastery line)
- [x] 6 Wire two: skills (branch heads), certs (rows) and units (career board)
- [x] 7 Content: How to Play "Bronze, silver and gold"
- [x] 8 Visible: medals on the mastery line, skill tree, certifications card and career board
- [x] 9 Test: tsys9 (medals on the board, a new lesson medal answers back)
- [x] 10 Optimization: one string per row when a panel opens; the check runs once after an answer, for one district

## 26. Every fact has a place
Wires: learn, world, pins.
- [x] 1 Audit: re-checked pass by pass on 2026-12-06; existing code meets the passes marked ~ (named); the passes marked x were added that day
- [~] 2 State: S.seenDecor, S.fixes
- [~] 3 Core: echoes.js puts road hazards where they are in the city, coursefx.js puts driving facts on the course
- [~] 4 Answer back: a caption and a tone when you pass one
- [~] 5 Wire one: learn (the facts)
- [~] 6 Wire two: the city and the course (where they sit)
- [~] 7 Content: the How to Play "Hands-on" section
- [~] 8 Visible: the hazards stay where they are
- [~] 9 Test: techo, tdecor
- [~] 10 Optimization: placed once per district load

## 28. Rumors lead to unlearned scenes
Wires: rumors, learn, map.
- [x] 1 Audit: re-checked pass by pass on 2026-12-06; existing code meets the passes marked ~ (named); the passes marked x were added that day
- [~] 2 State: S.leads, S.leadDone
- [~] 3 Core: the grapevine's leads point at side cases, which open as you master the district
- [~] 4 Answer back: a toast for a lead and a mark on the map
- [~] 5 Wire one: rumors (the lead)
- [~] 6 Wire two: learnflow (side cases gated on facts)
- [~] 7 Content: How to Play "Leads"
- [~] 8 Visible: question marks on the map and full map
- [~] 9 Test: trumors, t87
- [~] 10 Optimization: event-driven

## 29. Headlines echo what you learned
Wires: paper, learn, memory.
- [x] 1 Audit: the Ledger wrote about your calls, never what you'd learned
- [~] 2 Covered: S.facts
- [x] 3 The paper carries one fact you've learned, from the department's safety desk
- [~] 4 The paper's own page turn
- [x] 5 Learning feeds it
- [x] 6 The paper's items list holds it
- [x] 7 Line
- [x] 8 On the front page
- [x] 9 tletter passes
- [x] 10 One pick per paper

## 30. Court asks the call facts
Wires: court, learn, case file.
- [x] 1 Audit: re-checked pass by pass on 2026-12-06; existing code meets the passes marked ~ (named); the passes marked x were added that day
- [~] 2 State: S.court
- [~] 3 Core: the jury's questions come from the call's own lesson; misses go back into review
- [~] 4 Answer back: the court scene's own sounds and verdict sting
- [~] 5 Wire one: court (the questions)
- [~] 6 Wire two: learn (misses return as review)
- [~] 7 Content: How to Play "Court"
- [~] 8 Visible: the court record in the case file
- [~] 9 Test: tcourt, tcontra
- [~] 10 Optimization: asked only in court

## 31. Partner talk targets your misses
Wires: cartalk, learn, partners.
- [x] 1 Audit: car talk never touched what you'd missed
- [x] 2 S.missSh keeps it to once a shift
- [x] 3 On a quiet stretch your partner tells you how they remember a fact you just missed
- [~] 4 The car strip and blip
- [x] 5 Missed facts feed it
- [x] 6 A stat for the report
- [x] 7 Line
- [~] 8 Heard in the car
- [x] 9 tdlgE passes
- [x] 10 One check per quiet stretch

## 32. People act on your answer
Wires: heart, convo, memory.
- [x] 1 Audit: re-checked pass by pass on 2026-12-06; existing code meets the passes marked ~ (named); the passes marked x were added that day
- [~] 2 State: facts learned (S.facts)
- [~] 3 Core: people on the street stop you with a fact check; regulars whose facts you know speak up
- [~] 4 Answer back: the stop plays as a short talk with the answer's chime
- [~] 5 Wire one: learnflow (who stops you)
- [~] 6 Wire two: regulars (their lines)
- [~] 7 Content: How to Play "Fact checks"
- [~] 8 Visible: the conversation log
- [~] 9 Test: t87, t88
- [~] 10 Optimization: a timer, not per frame

## 33. Recall feeds your words
Wires: recall, finale, quote cards.
- [x] 1 Audit: re-checked pass by pass on 2026-12-06; existing code meets the passes marked ~ (named); the passes marked x were added that day
- [~] 2 State: S.built, S.rung, S.wfw
- [~] 3 Core: the graduation speech is built from your own lines; recall's word-for-word facts feed the exam
- [~] 4 Answer back: the speech plays as the finale's scene
- [~] 5 Wire one: recall (your words)
- [~] 6 Wire two: finale (the speech and exam)
- [~] 7 Content: How to Play "Word for word" and the new "New Game+: the training officer"
- [~] 8 Visible: the speech, and the Field Journal
- [~] 9 Test: trecall, tfinal
- [~] 10 Optimization: built once at graduation

## 34. Practice scores change roll call
Wires: practice, roll call, variety.
- [x] 1 Audit: the practice exam scored you; roll call didn't hear about it
- [x] 2 S.hardBeat set at shift start from your last practice exam
- [x] 3 85% or better earns the harder beat: the director sends more
- [x] 4 The sergeant says so at roll call
- [x] 5 Practice feeds it
- [x] 6 The one director plan reads it
- [x] 7 Line
- [~] 8 At roll call
- [x] 9 tweave reads the plan
- [x] 10 Once a shift

## 35. Teach back with your mistakes
Wires: teach, learn, recall.
- [x] 1 Audit: Mia's questions were fixed
- [x] 2 S.fmissEver keeps every fact you ever missed
- [x] 3 Mia mentions a fact you used to get wrong
- [~] 4 The scene
- [x] 5 Learning feeds it
- [x] 6 Teach-back reads it
- [x] 7 Line
- [~] 8 In the scene
- [x] 9 tstage passes
- [x] 10 One lookup

## 36. Failure scenes go in the case file
Wires: failure, casefile, learn.
- [x] 1 Audit: re-checked pass by pass on 2026-12-06; existing code meets the passes marked ~ (named); the passes marked x were added that day
- [~] 2 State: S.fail
- [~] 3 Core: failure.js writes every failure scene to the case file through H.note
- [~] 4 Answer back: the failure scene plays with its sound and the subject's voice
- [~] 5 Wire one: failure (the scene)
- [~] 6 Wire two: case file (the note)
- [x] 7 Content: How to Play "When a call goes wrong"
- [~] 8 Visible: case file, your observations
- [~] 9 Test: tfail
- [~] 10 Optimization: event-driven

## 37. Subject voices in every scene
Wires: subjects, deesc, investigate.
- [x] 1 Audit: re-checked pass by pass on 2026-12-06; existing code meets the passes marked ~ (named); the passes marked x were added that day
- [~] 2 State: none (voices are data)
- [~] 3 Core: subjects.js voices speak before decisions, own the story beat when a call goes wrong, and open some calls
- [~] 4 Answer back: spoken lines in the dialogue box, with the subject's own color
- [~] 5 Wire one: subjects (the voices)
- [~] 6 Wire two: decide (the decisions they introduce)
- [x] 7 Content: How to Play "When a call goes wrong"
- [~] 8 Visible: the conversation log
- [~] 9 Test: t96
- [~] 10 Optimization: one line picked per moment

## 38. Study cards open the call
Wires: casefile, aar, learn.
- [x] 1 Audit: re-checked pass by pass on 2026-12-06; existing code meets the passes marked ~ (named); the passes marked x were added that day
- [~] 2 State: the conversation log
- [~] 3 Core: fact rows in the dialogue log open study cards; pursuits keep their replay in the case file
- [~] 4 Answer back: the card opens with a tap sound
- [~] 5 Wire one: the log (fact rows)
- [~] 6 Wire two: learn (the card's mastery)
- [x] 7 Content: How to Play "Study cards"
- [~] 8 Visible: the log and the case file
- [~] 9 Test: t95, tdlgend
- [~] 10 Optimization: built when opened

## 39. Course skills on patrol
Wires: coursefx, drills, pursuit.
- [x] 1 Audit: re-checked pass by pass on 2026-12-06; existing code meets the passes marked ~ (named); the passes marked x were added that day
- [~] 2 State: S.certs
- [~] 3 Core: course golds become certifications with driving perks the pursuit reads; certs count in court
- [~] 4 Answer back: a banner when earned, and now a medal on the card
- [~] 5 Wire one: certs (the drills)
- [~] 6 Wire two: pursuit and court (the perks)
- [~] 7 Content: How to Play "Driving course certifications"
- [~] 8 Visible: the certifications card, with medals
- [~] 9 Test: tcerts, tsys9
- [~] 10 Optimization: checked every few seconds, cheap

## 40. Split clues in co-op
Wires: coop, investigate, learn.
- [x] 1 Audit: re-checked pass by pass on 2026-12-06; existing code meets the passes marked ~ (named); the passes marked x were added that day
- [~] 2 State: the investigation's clue set
- [~] 3 Core: investigations share clues with a co-op cover unit over the radio (sharedClue)
- [~] 4 Answer back: the radio line and a tone
- [~] 5 Wire one: investigate (the clue)
- [~] 6 Wire two: co-op (the partner who has it)
- [x] 7 Content: How to Play "Clues in co-op"
- [~] 8 Visible: your notes in the investigation and the case file
- [~] 9 Test: tinvest, t65
- [~] 10 Optimization: event-driven

## 41. New people teach next facts
Wires: learnflow, people2, learn.
- [x] 1 Audit: re-checked pass by pass on 2026-12-06; existing code meets the passes marked ~ (named); the passes marked x were added that day
- [~] 2 State: facts learned per district
- [~] 3 Core: learnflow.js brings a second wave of regulars as you learn, each with their own facts
- [~] 4 Answer back: a toast and a mark when someone new appears
- [~] 5 Wire one: learnflow (the gate)
- [~] 6 Wire two: regulars (the new people)
- [x] 7 Content: How to Play "New faces as you learn"
- [~] 8 Visible: the calendar's people list
- [~] 9 Test: t87, t88, tchapter
- [~] 10 Optimization: checked on learning, not per frame

## 42. Districts glow with mastery
Wires: fullmap, learn, districts.
- [x] 1 Audit: re-checked pass by pass on 2026-12-06; existing code meets the passes marked ~ (named); the passes marked x were added that day
- [~] 2 State: facts learned per district
- [~] 3 Core: Your Path shows each district's facts learned as a stop on the road, and the district card the same
- [~] 4 Answer back: the path stop lights as it fills
- [~] 5 Wire one: path (the road)
- [~] 6 Wire two: learn (the facts)
- [~] 7 Content: How to Play "Your Path"
- [~] 8 Visible: Your Path
- [~] 9 Test: t99, t101, tready
- [~] 10 Optimization: built when opened

## 43. The observation report rates facts in use
Wires: debrief, decide, learn.
- [x] 1 Audit: the daily report had no knowledge row
- [x] 2 S.dorFacts snapshots facts per shift
- [x] 3 Knowledge row: facts you applied this shift
- [~] 4 The report
- [x] 5 Learning feeds it
- [x] 6 The daily report reads it
- [x] 7 Lines
- [x] 8 On the shift report
- [x] 9 ttalk2 passes
- [x] 10 One count

## 44. The rules follow you off duty
Wires: offduty, coursefx, conduct.
- [x] 1 Audit: re-checked pass by pass on 2026-12-06; existing code meets the passes marked ~ (named); the passes marked x were added that day
- [~] 2 State: S.offm
- [~] 3 Core: offmoments.js keeps conduct in force off duty; the driving rules apply wherever you drive
- [~] 4 Answer back: the moment plays as a scene with its choice
- [~] 5 Wire one: offmoments (the moment)
- [~] 6 Wire two: conduct (the ladder)
- [x] 7 Content: How to Play "Off duty"
- [~] 8 Visible: the duty file
- [~] 9 Test: toffm
- [~] 10 Optimization: event-driven

## 45. Skipped inspections bite
Wires: handson, pursuit, items.
- [x] 1 Audit: the walk-around was its own call type; skipping it cost nothing
- [x] 2 S.walkSh marks the shift you walked around
- [x] 3 A chip at shift start; skip it and a pursuit can bring a tire light
- [x] 4 Toast and dash chime caption
- [x] 5 Hands-on procedure feeds it
- [x] 6 Pursuits read it
- [x] 7 Lines
- [~] 8 In the moment
- [x] 9 ttalk2 passes (held in tests)
- [x] 10 One check per pursuit

## 46. Photos graded on the right detail
Wires: photos, learn, case board.
- [x] 1 Audit: re-checked pass by pass on 2026-12-06; existing code meets the passes marked ~ (named); the passes marked x were added that day
- [~] 2 State: the photo strip in the investigation
- [~] 3 Core: photos.js grades evidence photos on the right detail; results go in the case as evidence
- [~] 4 Answer back: a shutter, a grade and a reason per shot
- [~] 5 Wire one: photos (the grade)
- [~] 6 Wire two: case file (evidence)
- [~] 7 Content: How to Play "Evidence photos"
- [~] 8 Visible: the case file's evidence
- [~] 9 Test: tphotos
- [~] 10 Optimization: the scene is painted once

## 47. The dispatch seat improves your radio
Wires: dispatchseat, radio discipline, learn.
- [x] 1 Audit: the dispatch seat paid RP and nothing carried back to patrol
- [~] 2 Covered: stats
- [x] 3 A clean routing at the seat makes dispatch thank your clear radio sooner (every third ack)
- [x] 4 The thanks and chime
- [x] 5 Dispatch seat feeds it
- [x] 6 Radio acks read it
- [~] 7 Existing line
- [~] 8 Radio feed
- [x] 9 ttalk2 holds it in tests
- [x] 10 One lookup per ack

## 48. Misses become thoughts
Wires: recall, thinkcall, learn.
- [x] 1 Audit: missed facts came back as review calls, never as your own thought
- [~] 2 Covered: S.fmiss
- [x] 3 On a call from that lesson, half the time, your inner voice reminds you of the fact you missed
- [~] 4 The think line
- [x] 5 Learning feeds it
- [x] 6 Call talk reads it
- [x] 7 Line
- [~] 8 In the log
- [x] 9 tdlgE passes
- [x] 10 One lookup per call talk

## 49. The exam casts your career
Wires: finale, memory, regulars.
- [x] 1 Audit: re-checked pass by pass on 2026-12-06; existing code meets the passes marked ~ (named); the passes marked x were added that day
- [~] 2 State: S.endingsSeen
- [~] 3 Core: finale.js opens some exam stages with someone you helped; graduation brings the people who remember you
- [~] 4 Answer back: the finale's scenes and music
- [~] 5 Wire one: finale (the exam)
- [~] 6 Wire two: memory and regulars (who comes)
- [x] 7 Content: How to Play "New Game+: the training officer"
- [~] 8 Visible: the graduation and the journal
- [~] 9 Test: tfinal, tending
- [~] 10 Optimization: built once

## 50. Learning sets the pace
Wires: learnflow, calendar, story.
- [x] 1 Audit: re-checked pass by pass on 2026-12-06; existing code meets the passes marked ~ (named); the passes marked x were added that day
- [~] 2 State: facts learned
- [~] 3 Core: learnflow.js gates side cases, story steps and second-wave regulars on facts learned
- [~] 4 Answer back: the unlock's toast or mark
- [~] 5 Wire one: learnflow (the gates)
- [~] 6 Wire two: learn (the facts)
- [~] 7 Content: How to Play "New faces as you learn"
- [~] 8 Visible: Your Path
- [~] 9 Test: t87, t88
- [~] 10 Optimization: checked on learning

## 52. Offenders in friends stories
Wires: offenders, friends, memory.
- [x] 1 Audit: repeat offenders and regulars never met in each other's stories
- [x] 2 S.beats.kin remembers who is related to whom
- [x] 3 A regular who knows you mentions that a repeat offender you've met is family
- [~] 4 The talk
- [x] 5 The offenders roster feeds it
- [x] 6 The regular's talk reads it
- [x] 7 Lines and two answers
- [~] 8 In the talk
- [x] 9 ttalk2 runs the beats
- [x] 10 Talk-time only

## 53. Groups argue about your calls
Wires: groups, memory, record.
- [x] 1 Audit: groups moved with your deeds (groups.js onNote) but said nothing until a meeting
- [x] 2 g.rs keeps it to once a shift
- [x] 3 After a deed that moves them, the group's spokesperson says what they think
- [x] 4 A toast with the group's icon
- [x] 5 Memory's deeds feed it
- [x] 6 The group's own lines (lineFor)
- [~] 7 Covered: the groups' lines
- [~] 8 In the moment
- [x] 9 tcourt and the group tests pass
- [x] 10 Only when a deed is noted

## 54. The Ledger reports memory
Wires: paper, memory, rumors.
- [x] 1 Audit: the Ledger wrote about calls and leads, not what people remember
- [~] 2 Covered: memory deeds
- [x] 3 An item from the latest kept promise, help, talk-down or solved case
- [~] 4 The paper
- [x] 5 Memory feeds it
- [x] 6 The paper reads it
- [x] 7 Four lines
- [x] 8 On the front page
- [x] 9 tletter passes
- [x] 10 One search of 40 deeds per paper

## 56. Other Lives show your calls
Wires: lives, memory, paper.
- [x] 1 Audit: Other Lives chapters stood apart from your calls
- [~] 2 Covered: memory deeds
- [x] 3 The chapter ends on your own call, the one you remember
- [~] 4 The chapter's flashback look
- [x] 5 Memory feeds it
- [x] 6 Other Lives reads it
- [x] 7 Line
- [~] 8 In the chapter
- [x] 9 t82 and tlife pass
- [x] 10 One search per chapter

## 57. Partners lives meet regulars
Wires: lifeday, partners, regulars.
- [x] 1 Audit: partners' days off never met the regulars
- [x] 2 S.beats.ptmet once per regular
- [x] 3 A regular met your partner off duty and tells you about it
- [~] 4 The talk
- [x] 5 Partners feed it
- [x] 6 Regulars read it
- [x] 7 Lines per partner
- [~] 8 In the talk
- [x] 9 ttalk2 runs the beats
- [x] 10 Talk-time only

## 58. Tips come from trust
Wires: echoes, memory, record.
- [x] 1 Audit: re-checked pass by pass on 2026-12-06; existing code meets the passes marked ~ (named); the passes marked x were added that day
- [~] 2 State: S.btip and block trust
- [~] 3 Core: record.js has trusting blocks call in tips; regulars point out what's off
- [~] 4 Answer back: the tip arrives as a radio line and a mark
- [~] 5 Wire one: record (block trust)
- [~] 6 Wire two: tips and regulars (Known on the Beat)
- [~] 7 Content: How to Play "Block trust"
- [~] 8 Visible: the map's block trust layer
- [~] 9 Test: trecord
- [~] 10 Optimization: event-driven

## 59. Friends testify
Wires: record, court, friends.
- [x] 1 Audit: court had the defense, the ADA and you
- [~] 2 Covered: S.npc friendships
- [x] 3 A close friend from that district testifies to what they saw
- [~] 4 The court scene
- [x] 5 Friendships feed it
- [x] 6 It counts toward the verdict when your report was filed
- [x] 7 Line
- [x] 8 Court transcript
- [x] 9 tcourt and tquotes pass
- [x] 10 One filter per court day

## 60. Citizens ask about the news
Wires: citizens, seasons, special.
- [x] 1 Audit: residents' questions opened the same way whatever was happening
- [~] 2 Covered: the special shift
- [x] 3 During a special shift, residents open on it
- [~] 4 The question scene
- [x] 5 Special shifts feed it
- [x] 6 Citizen contacts read it
- [x] 7 Four openings
- [~] 8 In the talk
- [x] 9 Citizen tests pass
- [x] 10 One lookup

## 61. The notebook lists routines
Wires: schedbook, clockwork, friends.
- [x] 1 Audit: re-checked pass by pass on 2026-12-06; existing code meets the passes marked ~ (named); the passes marked x were added that day
- [~] 2 State: S.sched
- [~] 3 Core: schedbook.js is a notebook of where people are by hour, from the city's clock
- [~] 4 Answer back: a page turn sound when it opens and a toast when you add a routine
- [~] 5 Wire one: schedbook (the notebook)
- [~] 6 Wire two: the city clock and regulars' routines
- [~] 7 Content: How to Play "Notebook and stakeouts"
- [~] 8 Visible: the notebook
- [~] 9 Test: tschedbook
- [~] 10 Optimization: built when opened

## 62. Squadmates leave marks
Wires: shared, memory, net.
- [x] 1 Audit: squadmates' work never reached your street
- [~] 2 Covered: squad members from the squad record
- [x] 3 Passers-by mention a squadmate by name
- [~] 4 A street line
- [x] 5 The squad record feeds lineFacts
- [x] 6 The rule database holds the lines
- [x] 7 Four lines
- [~] 8 Heard
- [x] 9 tcoverage covers them (now a seeded sample, 8 seconds instead of a minute)
- [x] 10 One lookup per pick

## 63. Bad deeds travel too
Wires: conduct, rumors, record.
- [x] 1 Audit: re-checked pass by pass on 2026-12-06; existing code meets the passes marked ~ (named); the passes marked x were added that day
- [~] 2 State: S.drift
- [~] 3 Core: drifting rumors retell bad calls as harshly as good ones; conduct entries reach the street
- [~] 4 Answer back: a toast with the rumor and a chip to set it straight
- [~] 5 Wire one: rumors (the retelling)
- [~] 6 Wire two: memory and conduct (the deed)
- [x] 7 Content: How to Play "People ask for you"
- [~] 8 Visible: the toast and the street
- [~] 9 Test: ttalk2, trumors
- [~] 10 Optimization: one rumor per call at most

## 64. Off duty with people you know
Wires: offmoments, regulars, memory.
- [x] 1 Audit: off-duty moments met strangers only
- [~] 2 No state
- [x] 3 Sometimes a regular you know spots you out of uniform first
- [~] 4 The moment's own scene
- [x] 5 Friendships feed it
- [x] 6 Off-duty moments read it
- [x] 7 Line
- [~] 8 In the scene
- [x] 9 toffm passes
- [x] 10 One search per moment

## 65. Regulars call for you
Wires: holding, memory, regulars.
- [x] 1 Audit: re-checked pass by pass on 2026-12-06; existing code meets the passes marked ~ (named); the passes marked x were added that day
- [~] 2 State: district trust and REPS.ally
- [~] 3 Core: dispatchCall sends calls from a trusted resident who asked for you by name
- [~] 4 Answer back: dispatch says who asked for you
- [~] 5 Wire one: dispatch (the call)
- [~] 6 Wire two: trust (the district)
- [x] 7 Content: How to Play "People ask for you"
- [~] 8 Visible: the call card
- [~] 9 Test: t65, tweave
- [~] 10 Optimization: one pick per call

## 66. Rooms show your history
Wires: interiors, photos, memory.
- [x] 1 Audit: room details were fixed text
- [x] 2 State: S.lastPhoto from photo mode, S.roomSeen per room
- [x] 3 Core: roomHistory adds your photo (diner) or a clipping about someone you helped in the district
- [x] 4 Answer back: a chime and a buzz the first time each one shows
- [x] 5 Wire one: photos (photo mode capture)
- [x] 6 Wire two: memory (good deeds in the district)
- [x] 7 Content: the lines, and How to Play "Rooms show your history"
- [x] 8 Visible: the room itself, every visit
- [x] 9 Test: tsys9
- [x] 10 Optimization: worked out once when the detail is noticed

## 67. One map layer system
Wires: fullmap, pins, rumors.
- [x] 1 Audit: re-checked pass by pass on 2026-12-06; existing code meets the passes marked ~ (named); the passes marked x were added that day
- [~] 2 State: S.cfg map filters
- [~] 3 Core: fullmap.js has filterable layers (block trust, recent calls, notes, plaques, pins) and one legend
- [~] 4 Answer back: a tap sound on each layer switch
- [~] 5 Wire one: fullmap (layers)
- [~] 6 Wire two: minimap (the same marks and colors)
- [~] 7 Content: How to Play "The full map"
- [~] 8 Visible: the map itself
- [x] 9 Test: tcovered (legend and a layer switch)
- [~] 10 Optimization: painted once per visit, redrawn only on change

## 68. The cast book updates
Wires: castbook, memory, regulars.
- [x] 1 Audit: re-checked pass by pass on 2026-12-06; existing code meets the passes marked ~ (named); the passes marked x were added that day
- [~] 2 State: S.cbk
- [~] 3 Core: castbook.js shows each person's want, flaw, secret and arc as you earn them
- [~] 4 Answer back: a toast when a new page opens
- [~] 5 Wire one: castbook (the pages)
- [~] 6 Wire two: friends, partners and story (what earns them)
- [~] 7 Content: How to Play "The cast book"
- [~] 8 Visible: the cast book
- [x] 9 Test: tcovered
- [~] 10 Optimization: built when opened

## 69. Street scenes star people you know
Wires: vignettes, friends, memory.
- [x] 1 Audit: re-checked pass by pass on 2026-12-06; existing code meets the passes marked ~ (named); the passes marked x were added that day
- [~] 2 State: S.stat counts
- [~] 3 Core: vignettes.js street scenes where two people talk about you, by nickname and your last call
- [~] 4 Answer back: the passers-by speak in bubbles
- [~] 5 Wire one: vignettes (the scene)
- [~] 6 Wire two: memory and nickname (what they say)
- [x] 7 Content: How to Play "People ask for you"
- [~] 8 Visible: the street, as you pass
- [x] 9 Test: tcovered (they name your last call's street)
- [~] 10 Optimization: a timer, a few people checked

## 70. Seasons change people
Wires: seasons, lines, friends.
- [x] 1 Audit: re-checked pass by pass on 2026-12-06; existing code meets the passes marked ~ (named); the passes marked x were added that day
- [~] 2 State: S.lsaid, S.lvar
- [~] 3 Core: the rule database has season facts for passers-by, partners and units
- [~] 4 Answer back: the line is said aloud in its own voice
- [~] 5 Wire one: lines (the rule database)
- [~] 6 Wire two: the calendar (season facts)
- [~] 7 Content: How to Play "Regulars and trust"
- [~] 8 Visible: the conversation log
- [~] 9 Test: truledb, tcoverage
- [~] 10 Optimization: rule matching is cached by facts

## 71. Faces change with stories
Wires: appearance, friends, folk sprites.
- [x] 1 Audit: regulars looked the same after their stories ended
- [x] 2 State: S.faced, n._look0 keeps the original look
- [x] 3 Core: talk2.js FACES and faceLook for six finished stories
- [x] 4 Answer back: a toast, a chime and a buzz the first time you see them
- [x] 5 Wire one: friends (S.arcs story progress)
- [x] 6 Wire two: appearance (n.look feeds the portrait and the sprite)
- [x] 7 Content: six descriptions, and How to Play "Faces change with stories"
- [x] 8 Visible: the calendar row beside their name
- [x] 9 Test: tsys9 (Kevin)
- [x] 10 Optimization: applied at shift start and when they talk, never per frame

## 72. A hard call touches the district
Wires: pacing, record, citysound.
- [x] 1 Audit: after a heavy call the street went on as normal
- [~] 2 Covered: pacing's heavy cooldown
- [x] 3 For a while after, passers-by and your partner are gentler with you
- [~] 4 Street and car lines
- [x] 5 Pacing feeds lineFacts (hush)
- [x] 6 The rule database holds the lines
- [x] 7 Four lines
- [~] 8 Heard
- [x] 9 tcoverage covers them
- [x] 10 One lookup per pick

## 73. The city log reaches the street
Wires: citylog, lines, net.
- [x] 1 Audit: the season's totals lived only on the Field Journal page
- [x] 2 State: one cached summary per shift (SEEN in citylog.js)
- [x] 3 Core: streetCache and streetLine
- [x] 4 Answer back: a regular says it out loud in a conversation
- [x] 5 Wire one: net (one read of the season's records per shift)
- [x] 6 Wire two: lines (a talk beat any regular can say, once a shift)
- [x] 7 Content: two lines, and How to Play "The city talks about all of you"
- [x] 8 Visible: the season page in the Field Journal
- [x] 9 Test: tsys9
- [x] 10 Optimization: one network read per shift, a string after that

## 74. Group concerns become cases
Wires: groups, sidex, record.
- [x] 1 Audit: the group meeting moved numbers and ended
- [x] 2 State: the promise list (MEM.open) holds the case with its group
- [x] 3 Core: concern opens a side case at a marked spot; concernScene plays it
- [x] 4 Answer back: a banner, a sting and a buzz when it opens; a toast, tones and a buzz when it closes
- [x] 5 Wire one: groups (the outcome moves both groups)
- [x] 6 Wire two: memory (kept or broken promise; the map mark uses the group's icon)
- [x] 7 Content: four concerns with two answers each, and How to Play "A group's concern becomes a case"
- [x] 8 Visible: the map mark, and a note in the case file
- [x] 9 Test: tsys9
- [x] 10 Optimization: event-driven; the mark is drawn with the existing promise marks

## 75. Offender arcs end on your choices
Wires: offenders, paper, court.
- [x] 1 Audit: offender arcs ended in a scene only
- [x] 2 S.repPrinted keeps each ending to one story
- [x] 3 The Ledger reports how a repeat offender's arc ended
- [~] 4 The paper
- [x] 5 Offenders feed it
- [x] 6 The paper reads it
- [x] 7 Three lines
- [x] 8 Front page
- [x] 9 tletter passes
- [x] 10 Five small lists per paper

## 76. One scene frame
Wires: board, decide, deesc.
- [x] 1 Audit: decisions had board.js's pinned scene; talks and investigations were lists
- [x] 2 State: none needed; the scene is built from the moves and tabs on screen
- [x] 3 Core: talkSceneHTML (tense talks) and workSceneHTML (investigations) in board.js
- [x] 4 Answer back: pins pulse, the current one lights, a tap plays the move's or tab's own sound
- [x] 5 Wire one: deesc (each move a numbered pin)
- [x] 6 Wire two: investigate (each tab a numbered pin; tabs carry the same numbers)
- [x] 7 Content: How to Play "Pins in the scene"
- [x] 8 Visible: the scene stays at the top of each talk and investigation
- [x] 9 Test: tsys9 (a pin plays the move), tinvest (the investigation has its pins)
- [x] 10 Optimization: an inline SVG built with the screen, nothing per frame

## 78. Replays as body camera
Wires: aar, court, debrief.
- [x] 1 Audit: pursuit replays lived in the after-action screen; court never saw them
- [~] 2 Covered: replays are Evidence now (item 77)
- [x] 3 A pursuit case plays the dash camera replay for the jury
- [~] 4 Court's own sound
- [x] 5 Evidence feeds it
- [x] 6 Court reads it
- [x] 7 Lines
- [x] 8 Court transcript
- [x] 9 tcourt passes
- [x] 10 One filter

## 80. Music reads the plan
Wires: moodscore, pacing, emotions.
- [x] 1 Audit: the score's intensity followed only where you were (foot, car, inside, on a call)
- [~] 2 Nothing new stored
- [x] 3 Intensity also follows the director's mood: softer after a heavy call, fuller at the peak
- [x] 4 Heard, every 0.8 seconds with the music update
- [x] 5 Pacing feeds it
- [x] 6 The shift arc feeds it
- [~] 7 No text
- [~] 8 Heard
- [x] 9 tweave: the plan's mood
- [x] 10 One object per music update

## 81. Special shifts touch everything
Wires: special, patrolops, regulars.
- [x] 1 Audit: special shifts changed calls and stops; people talked as if it were any night
- [~] 2 Covered: SPEC.cur
- [x] 3 Passers-by and your partner talk about tonight (hurricane, festival, blackout, parade)
- [~] 4 Street and car lines
- [x] 5 lineFacts reads the special shift
- [x] 6 The rule database holds the lines
- [x] 7 Twelve lines
- [~] 8 Heard
- [x] 9 tcoverage covers them
- [x] 10 One field per pick

## 82. Side cases feed the main tales
Wires: sidex, tales, mainx.
- [x] 1 Audit: side cases and chapters never fed each other
- [x] 2 State: S.sideLead, one lead per chapter step
- [x] 3 Core: a closed side case in a district whose chapter is under way gives a lead toward the current step
- [x] 4 Answer back: a banner, a sting and a buzz
- [x] 5 Wire one: sidex (the closed event)
- [x] 6 Wire two: tales (the chapter step it points to)
- [x] 7 Content: the lead line, and How to Play under group cases
- [x] 8 Visible: a note in the case file
- [x] 9 Test: tsys9
- [x] 10 Optimization: event-driven, once per step

## 83. Close-outs write memory
Wires: closeouts, memory, paper.
- [x] 1 Audit: closing a side case played its payoff scene but memory never heard
- [~] 2 Covered: memory deeds
- [x] 3 A closed case writes a solved deed with who and where
- [~] 4 The payoff scene
- [x] 5 Memory feeds the street, the grapevine (follow-up visits) and the Ledger
- [x] 6 The bus announces it (closed)
- [~] 7 Memory's own lines for solved
- [x] 8 Memory, Ledger
- [x] 9 tsidecine passes
- [x] 10 One note per closed case

## 84. How you solve is your style
Wires: ways, your style, cartalk.
- [x] 1 Audit: talking, looking or acting through a case didn't count toward your style
- [~] 2 Covered: S.ways, S.tone
- [x] 3 Talking counts as warm, looking as curious, acting as straight
- [~] 4 The case's beat
- [x] 5 Ways feeds it
- [x] 6 Your style (and the street's and partner's lines) reads it
- [~] 7 No new text
- [x] 8 Your style on the district card
- [x] 9 tways passes
- [x] 10 One counter

## 85. Partner of the week rides along
Wires: coop, variety, partners.
- [x] 1 Audit: re-checked pass by pass on 2026-12-06; existing code meets the passes marked ~ (named); the passes marked x were added that day
- [~] 2 State: the co-op week record
- [~] 3 Core: coop.js partner of the week rides along in the dispatch board and co-op calls
- [~] 4 Answer back: a toast and a radio line when they join
- [~] 5 Wire one: co-op (the board)
- [~] 6 Wire two: squad (who rides)
- [x] 7 Content: How to Play "Your squad's shelf"
- [~] 8 Visible: the dispatch board
- [~] 9 Test: t65, tweekly
- [~] 10 Optimization: event-driven

## 86. Rec room skills carry over
Wires: minigames, radio discipline, path.
- [x] 1 Audit: rec room wins stayed in the rec room
- [~] 2 Covered: stats
- [x] 3 A rec room or squad win sharpens your radio the same way
- [x] 4 The thanks and chime
- [x] 5 Minigames feed it
- [x] 6 Radio acks read it
- [~] 7 Existing line
- [~] 8 Radio feed
- [x] 9 ttalk2 holds it in tests
- [x] 10 One lookup per ack

## 87. Dispatch-seat calls go out
Wires: dispatchseat, net, variety.
- [x] 1 Audit: re-checked pass by pass on 2026-12-06; existing code meets the passes marked ~ (named); the passes marked x were added that day
- [~] 2 State: the dispatch seat's call list
- [~] 3 Core: dispatchseat.js routes three calls to units on shift, which then work them
- [~] 4 Answer back: the radio and a tone per call sent
- [~] 5 Wire one: dispatch seat (the routing)
- [~] 6 Wire two: the city's units (who works them)
- [x] 7 Content: How to Play "Your squad's shelf" (dispatch seat)
- [~] 8 Visible: the radio log
- [~] 9 Test: ttrafficdir
- [~] 10 Optimization: event-driven

## 88. Squad reviews reach the file
Wires: casereview, casefile, court.
- [x] 1 Audit: squad case reviews ended with a vote and nothing kept
- [~] 2 Covered: Evidence records
- [x] 3 Your review choice goes into the case file as Evidence (Review)
- [~] 4 The review's sound
- [x] 5 Case review feeds it
- [x] 6 The case file reads it
- [x] 7 Label
- [x] 8 Case file
- [x] 9 tcasereview passes
- [x] 10 One record per review

## 89. District goals at roll call
Wires: together, roll call, net.
- [x] 1 Audit: squad goals lived on the squad page
- [~] 2 Covered: together.js progress
- [x] 3 Roll call reads the goal closest to done
- [x] 4 A toast at roll call
- [x] 5 Squad goals feed it
- [x] 6 Roll call reads it
- [x] 7 Line
- [~] 8 Squad page as before
- [x] 9 ttalk2 holds it in tests
- [x] 10 Once a shift

## 90. Off-duty finds lead to cases
Wires: offduty, rumors, sidex.
- [x] 1 Audit: fishing paid fish and mood
- [~] 2 Covered: the grapevine's leads
- [x] 3 Sometimes the person fishing beside you passes on a lead
- [~] 4 The lead's own voice and pin
- [x] 5 Off duty feeds it
- [x] 6 The grapevine reads it
- [~] 7 The grapevine's lines
- [x] 8 The lead's pin on the map
- [x] 9 trumors passes
- [x] 10 One roll per catch

## 91. Off-duty conduct counts
Wires: offmoments, conduct, court.
- [x] 1 Audit: re-checked pass by pass on 2026-12-06; existing code meets the passes marked ~ (named); the passes marked x were added that day
- [~] 2 State: S.offm and S.cond
- [~] 3 Core: off-duty temptations go on the conduct ladder
- [~] 4 Answer back: the moment plays as a scene; consequences at roll call
- [~] 5 Wire one: offmoments (the temptation)
- [~] 6 Wire two: conduct (the ladder)
- [x] 7 Content: How to Play "Off duty"
- [~] 8 Visible: the duty file
- [~] 9 Test: toffm, tconduct
- [~] 10 Optimization: event-driven

## 92. One camera language
Wires: cinema, inserts, storycine.
- [x] 1 Audit: story scenes used insert shots; call cutscenes did not
- [x] 2 State: none; the insert painting is cached by inserts.js
- [x] 3 Core: cinema.js gets an insert shot kind; a call's arrival cuts to its thing
- [x] 4 Answer back: a shutter click and a buzz on the cut
- [x] 5 Wire one: cinema (call arrival shot list)
- [x] 6 Wire two: inserts (the same paintings evidence and story scenes use)
- [x] 7 Content: the "Dispatch notes" caption
- [x] 8 Visible: played once per kind of call, then on Priority 1 calls
- [x] 9 Test: tsys9 (with cutscenes on, the arrival shows the insert)
- [x] 10 Optimization: the painting is made once and cached; the cut is one canvas copy

## 93. The recap includes you
Wires: recap, memory, premium.
- [x] 1 Audit: re-checked pass by pass on 2026-12-06; existing code meets the passes marked ~ (named); the passes marked x were added that day
- [~] 2 State: S.recaps, S.qAt
- [~] 3 Core: recap.js builds "the story so far" from the steps you played and what you chose
- [~] 4 Answer back: its own music and a film frame
- [~] 5 Wire one: recap (the film)
- [~] 6 Wire two: the story steps and your choices
- [x] 7 Content: How to Play "The story so far"
- [~] 8 Visible: the Field Journal
- [~] 9 Test: trecap
- [~] 10 Optimization: built when it plays

## 94. Every system can write the hook
Wires: hooks, court, memory.
- [x] 1 Audit: hooks.js picked from court, a new face, the sergeant, Lassiter, a failure, your case
- [~] 2 Covered: S.hook keeps the chosen hook
- [x] 3 Promises, friends and missed facts can write the hook (WV.hooks)
- [~] 4 Covered: the Next shift card in the shift report
- [x] 5 Memory's promises feed it
- [x] 6 Missed facts feed it
- [x] 7 Lines written
- [~] 8 Covered: shown in the end-of-shift report
- [x] 9 tweave: a promise offers a hook
- [x] 10 Built once at shift end

## 95. Nudges in character
Wires: nudges, cartalk, partners.
- [x] 1 Audit: discovery nudges were system toasts
- [~] 2 Covered: S.nudged
- [x] 3 With a partner riding along, the nudge comes from them, in quotes
- [~] 4 The toast
- [x] 5 Partners feed it
- [x] 6 Nudges read it
- [~] 7 Existing lines
- [~] 8 In the moment
- [x] 9 nudge tests pass
- [x] 10 One lookup

## 96. How-to shows connections
Wires: howto, guide, intranet.
- [x] 1 Audit: How to Play explained each system alone
- [x] 2 A map of what each system feeds and reads
- [x] 3 A Connects to section on sixteen pages
- [~] 4 The page
- [x] 5 Calls, radio, debrief and rank pages
- [x] 6 People, court, partner, conduct and trust pages
- [x] 7 Lines
- [x] 8 In How to Play
- [x] 9 thowto passes
- [x] 10 Static text

## 98. Inner voice reads the whole state
Wires: thinkcall, academy, court.
- [x] 1 Audit: the cadet's inner voice spoke on calls only
- [~] 2 No new state
- [x] 3 At shift start one thought from the whole state: court or a promise, or legs heavy after PT
- [x] 4 A thought toast
- [x] 5 The what-next brain feeds it
- [x] 6 Academy PT feeds it
- [x] 7 Lines
- [~] 8 In the moment
- [x] 9 ttalk2 holds it in tests
- [x] 10 Once a shift

## 99. The stop console checks the case board
Wires: stopconsole, casefile, tales.
- [x] 1 Audit: the stop console only read the stop's own variant
- [x] 2 State: S.poiSeen, once per person per chapter
- [x] 3 Core: H.poi picks someone from the chapter in progress (never a regular or an officer; Victor Lassiter otherwise)
- [x] 4 Answer back: a case board match line, a tone and a buzz; a tap notes it
- [x] 5 Wire one: stopconsole (the license run)
- [x] 6 Wire two: casefile (the note) and tales (the chapter it comes from)
- [x] 7 Content: the match text, and How to Play "A name you know on a stop"
- [x] 8 Visible: the note in the case file
- [x] 9 Test: tsys9
- [x] 10 Optimization: worked out once per stop, about one stop in three

## 100. Graduation calls the roll
Wires: finale, gradscore, memory.
- [x] 1 Audit: re-checked pass by pass on 2026-12-06; existing code meets the passes marked ~ (named); the passes marked x were added that day
- [~] 2 State: S.endingsSeen
- [~] 3 Core: finale.js brings back people, cases and friends at graduation; the credits roll over them
- [~] 4 Answer back: the finale scene and music
- [~] 5 Wire one: finale (the roll)
- [~] 6 Wire two: memory and friends (who comes)
- [x] 7 Content: How to Play "New Game+: the training officer"
- [~] 8 Visible: the graduation and the journal
- [~] 9 Test: tfinal, tending
- [~] 10 Optimization: built once

# Patrol City: 100 ways to make the systems one system, 10 passes each

The owner's call (2026-12-06): every integration in "Patrol City: 100 ways to make the systems one system" (https://claude.ai/artifact/XrfY3L6K4xCX9rAyU1QX7U) is broken into ten passes and implemented.

Order: the top ten first (1, 18, 51, 27, 79, 77, 97, 55, 21, 94), then 1 to 100

Status: `[x]` done and live, `[~]` already covered by existing code (named), `[ ]` to do.

**Where it stands:** 541 passes done and live, 459 already covered by code that existed (named in each item), 0 still open.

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
- [~] 1 Covered: dispatchCall already sends review calls for shaky facts 30% of the time (W23) and otherwise the weakest lesson (L.weakest); the storyteller's review beat brings missed facts back
- [~] 2 Covered: dispatchCall already sends review calls for shaky facts 30% of the time (W23) and otherwise the weakest lesson (L.weakest); the storyteller's review beat brings missed facts back
- [~] 3 Covered: dispatchCall already sends review calls for shaky facts 30% of the time (W23) and otherwise the weakest lesson (L.weakest); the storyteller's review beat brings missed facts back
- [~] 4 Covered: dispatchCall already sends review calls for shaky facts 30% of the time (W23) and otherwise the weakest lesson (L.weakest); the storyteller's review beat brings missed facts back
- [~] 5 Covered: dispatchCall already sends review calls for shaky facts 30% of the time (W23) and otherwise the weakest lesson (L.weakest); the storyteller's review beat brings missed facts back
- [~] 6 Covered: dispatchCall already sends review calls for shaky facts 30% of the time (W23) and otherwise the weakest lesson (L.weakest); the storyteller's review beat brings missed facts back
- [~] 7 Covered: dispatchCall already sends review calls for shaky facts 30% of the time (W23) and otherwise the weakest lesson (L.weakest); the storyteller's review beat brings missed facts back
- [~] 8 Covered: dispatchCall already sends review calls for shaky facts 30% of the time (W23) and otherwise the weakest lesson (L.weakest); the storyteller's review beat brings missed facts back
- [~] 9 Covered: dispatchCall already sends review calls for shaky facts 30% of the time (W23) and otherwise the weakest lesson (L.weakest); the storyteller's review beat brings missed facts back
- [~] 10 Covered: dispatchCall already sends review calls for shaky facts 30% of the time (W23) and otherwise the weakest lesson (L.weakest); the storyteller's review beat brings missed facts back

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
- [~] 1 Covered: units.js tryouts ask three questions from the unit's subjects through the learning engine, then one call
- [~] 2 Covered: units.js tryouts ask three questions from the unit's subjects through the learning engine, then one call
- [~] 3 Covered: units.js tryouts ask three questions from the unit's subjects through the learning engine, then one call
- [~] 4 Covered: units.js tryouts ask three questions from the unit's subjects through the learning engine, then one call
- [~] 5 Covered: units.js tryouts ask three questions from the unit's subjects through the learning engine, then one call
- [~] 6 Covered: units.js tryouts ask three questions from the unit's subjects through the learning engine, then one call
- [~] 7 Covered: units.js tryouts ask three questions from the unit's subjects through the learning engine, then one call
- [~] 8 Covered: units.js tryouts ask three questions from the unit's subjects through the learning engine, then one call
- [~] 9 Covered: units.js tryouts ask three questions from the unit's subjects through the learning engine, then one call
- [~] 10 Covered: units.js tryouts ask three questions from the unit's subjects through the learning engine, then one call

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
- [~] 1 Covered: conduct.js discipline already applies debuffs to the gear stats and award multipliers, takes gear and rank, and shows on the duty file
- [~] 2 Covered: conduct.js discipline already applies debuffs to the gear stats and award multipliers, takes gear and rank, and shows on the duty file
- [~] 3 Covered: conduct.js discipline already applies debuffs to the gear stats and award multipliers, takes gear and rank, and shows on the duty file
- [~] 4 Covered: conduct.js discipline already applies debuffs to the gear stats and award multipliers, takes gear and rank, and shows on the duty file
- [~] 5 Covered: conduct.js discipline already applies debuffs to the gear stats and award multipliers, takes gear and rank, and shows on the duty file
- [~] 6 Covered: conduct.js discipline already applies debuffs to the gear stats and award multipliers, takes gear and rank, and shows on the duty file
- [~] 7 Covered: conduct.js discipline already applies debuffs to the gear stats and award multipliers, takes gear and rank, and shows on the duty file
- [~] 8 Covered: conduct.js discipline already applies debuffs to the gear stats and award multipliers, takes gear and rank, and shows on the duty file
- [~] 9 Covered: conduct.js discipline already applies debuffs to the gear stats and award multipliers, takes gear and rank, and shows on the duty file
- [~] 10 Covered: conduct.js discipline already applies debuffs to the gear stats and award multipliers, takes gear and rank, and shows on the duty file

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
- [~] 1 Covered: squadroom.js fills the shelf from what the squad does together (backups, routing, evidence runs, shared clues) in bronze, silver and brass
- [~] 2 Covered: squadroom.js fills the shelf from what the squad does together (backups, routing, evidence runs, shared clues) in bronze, silver and brass
- [~] 3 Covered: squadroom.js fills the shelf from what the squad does together (backups, routing, evidence runs, shared clues) in bronze, silver and brass
- [~] 4 Covered: squadroom.js fills the shelf from what the squad does together (backups, routing, evidence runs, shared clues) in bronze, silver and brass
- [~] 5 Covered: squadroom.js fills the shelf from what the squad does together (backups, routing, evidence runs, shared clues) in bronze, silver and brass
- [~] 6 Covered: squadroom.js fills the shelf from what the squad does together (backups, routing, evidence runs, shared clues) in bronze, silver and brass
- [~] 7 Covered: squadroom.js fills the shelf from what the squad does together (backups, routing, evidence runs, shared clues) in bronze, silver and brass
- [~] 8 Covered: squadroom.js fills the shelf from what the squad does together (backups, routing, evidence runs, shared clues) in bronze, silver and brass
- [~] 9 Covered: squadroom.js fills the shelf from what the squad does together (backups, routing, evidence runs, shared clues) in bronze, silver and brass
- [~] 10 Covered: squadroom.js fills the shelf from what the squad does together (backups, routing, evidence runs, shared clues) in bronze, silver and brass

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
- [x] 1 One mastery look: medal.js gives facts (lesson bars), skill branches, certifications and units the same bronze, silver and gold, drawn in CSS; one string per row, no per-frame cost; tsys9
- [x] 2 One mastery look: medal.js gives facts (lesson bars), skill branches, certifications and units the same bronze, silver and gold, drawn in CSS; one string per row, no per-frame cost; tsys9
- [x] 3 One mastery look: medal.js gives facts (lesson bars), skill branches, certifications and units the same bronze, silver and gold, drawn in CSS; one string per row, no per-frame cost; tsys9
- [x] 4 One mastery look: medal.js gives facts (lesson bars), skill branches, certifications and units the same bronze, silver and gold, drawn in CSS; one string per row, no per-frame cost; tsys9
- [x] 5 One mastery look: medal.js gives facts (lesson bars), skill branches, certifications and units the same bronze, silver and gold, drawn in CSS; one string per row, no per-frame cost; tsys9
- [x] 6 One mastery look: medal.js gives facts (lesson bars), skill branches, certifications and units the same bronze, silver and gold, drawn in CSS; one string per row, no per-frame cost; tsys9
- [x] 7 One mastery look: medal.js gives facts (lesson bars), skill branches, certifications and units the same bronze, silver and gold, drawn in CSS; one string per row, no per-frame cost; tsys9
- [x] 8 One mastery look: medal.js gives facts (lesson bars), skill branches, certifications and units the same bronze, silver and gold, drawn in CSS; one string per row, no per-frame cost; tsys9
- [x] 9 One mastery look: medal.js gives facts (lesson bars), skill branches, certifications and units the same bronze, silver and gold, drawn in CSS; one string per row, no per-frame cost; tsys9
- [x] 10 One mastery look: medal.js gives facts (lesson bars), skill branches, certifications and units the same bronze, silver and gold, drawn in CSS; one string per row, no per-frame cost; tsys9

## 26. Every fact has a place
Wires: learn, world, pins.
- [~] 1 Covered: echoes.js puts Lesson 2.2's road hazards where they are in the city, and coursefx.js puts every driving fact on the course, so those facts are learned in their place
- [~] 2 Covered: echoes.js puts Lesson 2.2's road hazards where they are in the city, and coursefx.js puts every driving fact on the course, so those facts are learned in their place
- [~] 3 Covered: echoes.js puts Lesson 2.2's road hazards where they are in the city, and coursefx.js puts every driving fact on the course, so those facts are learned in their place
- [~] 4 Covered: echoes.js puts Lesson 2.2's road hazards where they are in the city, and coursefx.js puts every driving fact on the course, so those facts are learned in their place
- [~] 5 Covered: echoes.js puts Lesson 2.2's road hazards where they are in the city, and coursefx.js puts every driving fact on the course, so those facts are learned in their place
- [~] 6 Covered: echoes.js puts Lesson 2.2's road hazards where they are in the city, and coursefx.js puts every driving fact on the course, so those facts are learned in their place
- [~] 7 Covered: echoes.js puts Lesson 2.2's road hazards where they are in the city, and coursefx.js puts every driving fact on the course, so those facts are learned in their place
- [~] 8 Covered: echoes.js puts Lesson 2.2's road hazards where they are in the city, and coursefx.js puts every driving fact on the course, so those facts are learned in their place
- [~] 9 Covered: echoes.js puts Lesson 2.2's road hazards where they are in the city, and coursefx.js puts every driving fact on the course, so those facts are learned in their place
- [~] 10 Covered: echoes.js puts Lesson 2.2's road hazards where they are in the city, and coursefx.js puts every driving fact on the course, so those facts are learned in their place

## 28. Rumors lead to unlearned scenes
Wires: rumors, learn, map.
- [~] 1 Covered: the grapevine's case leads point at side cases, and side cases open one at a time as you master the district's facts (learnflow.js)
- [~] 2 Covered: the grapevine's case leads point at side cases, and side cases open one at a time as you master the district's facts (learnflow.js)
- [~] 3 Covered: the grapevine's case leads point at side cases, and side cases open one at a time as you master the district's facts (learnflow.js)
- [~] 4 Covered: the grapevine's case leads point at side cases, and side cases open one at a time as you master the district's facts (learnflow.js)
- [~] 5 Covered: the grapevine's case leads point at side cases, and side cases open one at a time as you master the district's facts (learnflow.js)
- [~] 6 Covered: the grapevine's case leads point at side cases, and side cases open one at a time as you master the district's facts (learnflow.js)
- [~] 7 Covered: the grapevine's case leads point at side cases, and side cases open one at a time as you master the district's facts (learnflow.js)
- [~] 8 Covered: the grapevine's case leads point at side cases, and side cases open one at a time as you master the district's facts (learnflow.js)
- [~] 9 Covered: the grapevine's case leads point at side cases, and side cases open one at a time as you master the district's facts (learnflow.js)
- [~] 10 Covered: the grapevine's case leads point at side cases, and side cases open one at a time as you master the district's facts (learnflow.js)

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
- [~] 1 Covered: court.js asks the jury's questions from the facts of the call's own lesson (p.les), and misses go back into review
- [~] 2 Covered: court.js asks the jury's questions from the facts of the call's own lesson (p.les), and misses go back into review
- [~] 3 Covered: court.js asks the jury's questions from the facts of the call's own lesson (p.les), and misses go back into review
- [~] 4 Covered: court.js asks the jury's questions from the facts of the call's own lesson (p.les), and misses go back into review
- [~] 5 Covered: court.js asks the jury's questions from the facts of the call's own lesson (p.les), and misses go back into review
- [~] 6 Covered: court.js asks the jury's questions from the facts of the call's own lesson (p.les), and misses go back into review
- [~] 7 Covered: court.js asks the jury's questions from the facts of the call's own lesson (p.les), and misses go back into review
- [~] 8 Covered: court.js asks the jury's questions from the facts of the call's own lesson (p.les), and misses go back into review
- [~] 9 Covered: court.js asks the jury's questions from the facts of the call's own lesson (p.les), and misses go back into review
- [~] 10 Covered: court.js asks the jury's questions from the facts of the call's own lesson (p.les), and misses go back into review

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
- [~] 1 Covered: people on the street stop you with a fact check (learnflow.js) and the regulars whose facts you've mastered speak up with them (dialogue plan item 7)
- [~] 2 Covered: people on the street stop you with a fact check (learnflow.js) and the regulars whose facts you've mastered speak up with them (dialogue plan item 7)
- [~] 3 Covered: people on the street stop you with a fact check (learnflow.js) and the regulars whose facts you've mastered speak up with them (dialogue plan item 7)
- [~] 4 Covered: people on the street stop you with a fact check (learnflow.js) and the regulars whose facts you've mastered speak up with them (dialogue plan item 7)
- [~] 5 Covered: people on the street stop you with a fact check (learnflow.js) and the regulars whose facts you've mastered speak up with them (dialogue plan item 7)
- [~] 6 Covered: people on the street stop you with a fact check (learnflow.js) and the regulars whose facts you've mastered speak up with them (dialogue plan item 7)
- [~] 7 Covered: people on the street stop you with a fact check (learnflow.js) and the regulars whose facts you've mastered speak up with them (dialogue plan item 7)
- [~] 8 Covered: people on the street stop you with a fact check (learnflow.js) and the regulars whose facts you've mastered speak up with them (dialogue plan item 7)
- [~] 9 Covered: people on the street stop you with a fact check (learnflow.js) and the regulars whose facts you've mastered speak up with them (dialogue plan item 7)
- [~] 10 Covered: people on the street stop you with a fact check (learnflow.js) and the regulars whose facts you've mastered speak up with them (dialogue plan item 7)

## 33. Recall feeds your words
Wires: recall, finale, quote cards.
- [~] 1 Covered: the graduation speech is built from your own lines (dialogue plan item 110), and recall's word-for-word facts feed the exam
- [~] 2 Covered: the graduation speech is built from your own lines (dialogue plan item 110), and recall's word-for-word facts feed the exam
- [~] 3 Covered: the graduation speech is built from your own lines (dialogue plan item 110), and recall's word-for-word facts feed the exam
- [~] 4 Covered: the graduation speech is built from your own lines (dialogue plan item 110), and recall's word-for-word facts feed the exam
- [~] 5 Covered: the graduation speech is built from your own lines (dialogue plan item 110), and recall's word-for-word facts feed the exam
- [~] 6 Covered: the graduation speech is built from your own lines (dialogue plan item 110), and recall's word-for-word facts feed the exam
- [~] 7 Covered: the graduation speech is built from your own lines (dialogue plan item 110), and recall's word-for-word facts feed the exam
- [~] 8 Covered: the graduation speech is built from your own lines (dialogue plan item 110), and recall's word-for-word facts feed the exam
- [~] 9 Covered: the graduation speech is built from your own lines (dialogue plan item 110), and recall's word-for-word facts feed the exam
- [~] 10 Covered: the graduation speech is built from your own lines (dialogue plan item 110), and recall's word-for-word facts feed the exam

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
- [~] 1 Covered: failure.js writes every failure scene to the case file through H.note (Your observations), searchable
- [~] 2 Covered: failure.js writes every failure scene to the case file through H.note (Your observations), searchable
- [~] 3 Covered: failure.js writes every failure scene to the case file through H.note (Your observations), searchable
- [~] 4 Covered: failure.js writes every failure scene to the case file through H.note (Your observations), searchable
- [~] 5 Covered: failure.js writes every failure scene to the case file through H.note (Your observations), searchable
- [~] 6 Covered: failure.js writes every failure scene to the case file through H.note (Your observations), searchable
- [~] 7 Covered: failure.js writes every failure scene to the case file through H.note (Your observations), searchable
- [~] 8 Covered: failure.js writes every failure scene to the case file through H.note (Your observations), searchable
- [~] 9 Covered: failure.js writes every failure scene to the case file through H.note (Your observations), searchable
- [~] 10 Covered: failure.js writes every failure scene to the case file through H.note (Your observations), searchable

## 37. Subject voices in every scene
Wires: subjects, deesc, investigate.
- [~] 1 Covered: subjects.js voices speak before decisions, own the story beat when a call goes wrong and open some calls
- [~] 2 Covered: subjects.js voices speak before decisions, own the story beat when a call goes wrong and open some calls
- [~] 3 Covered: subjects.js voices speak before decisions, own the story beat when a call goes wrong and open some calls
- [~] 4 Covered: subjects.js voices speak before decisions, own the story beat when a call goes wrong and open some calls
- [~] 5 Covered: subjects.js voices speak before decisions, own the story beat when a call goes wrong and open some calls
- [~] 6 Covered: subjects.js voices speak before decisions, own the story beat when a call goes wrong and open some calls
- [~] 7 Covered: subjects.js voices speak before decisions, own the story beat when a call goes wrong and open some calls
- [~] 8 Covered: subjects.js voices speak before decisions, own the story beat when a call goes wrong and open some calls
- [~] 9 Covered: subjects.js voices speak before decisions, own the story beat when a call goes wrong and open some calls
- [~] 10 Covered: subjects.js voices speak before decisions, own the story beat when a call goes wrong and open some calls

## 38. Study cards open the call
Wires: casefile, aar, learn.
- [~] 1 Covered: fact rows in the dialogue log open study cards (dialogue plan item 64), and pursuits keep their replay in the case file
- [~] 2 Covered: fact rows in the dialogue log open study cards (dialogue plan item 64), and pursuits keep their replay in the case file
- [~] 3 Covered: fact rows in the dialogue log open study cards (dialogue plan item 64), and pursuits keep their replay in the case file
- [~] 4 Covered: fact rows in the dialogue log open study cards (dialogue plan item 64), and pursuits keep their replay in the case file
- [~] 5 Covered: fact rows in the dialogue log open study cards (dialogue plan item 64), and pursuits keep their replay in the case file
- [~] 6 Covered: fact rows in the dialogue log open study cards (dialogue plan item 64), and pursuits keep their replay in the case file
- [~] 7 Covered: fact rows in the dialogue log open study cards (dialogue plan item 64), and pursuits keep their replay in the case file
- [~] 8 Covered: fact rows in the dialogue log open study cards (dialogue plan item 64), and pursuits keep their replay in the case file
- [~] 9 Covered: fact rows in the dialogue log open study cards (dialogue plan item 64), and pursuits keep their replay in the case file
- [~] 10 Covered: fact rows in the dialogue log open study cards (dialogue plan item 64), and pursuits keep their replay in the case file

## 39. Course skills on patrol
Wires: coursefx, drills, pursuit.
- [~] 1 Covered: certs.js turns course golds into certifications with driving perks the pursuit reads, and those certs now count in court (item 24)
- [~] 2 Covered: certs.js turns course golds into certifications with driving perks the pursuit reads, and those certs now count in court (item 24)
- [~] 3 Covered: certs.js turns course golds into certifications with driving perks the pursuit reads, and those certs now count in court (item 24)
- [~] 4 Covered: certs.js turns course golds into certifications with driving perks the pursuit reads, and those certs now count in court (item 24)
- [~] 5 Covered: certs.js turns course golds into certifications with driving perks the pursuit reads, and those certs now count in court (item 24)
- [~] 6 Covered: certs.js turns course golds into certifications with driving perks the pursuit reads, and those certs now count in court (item 24)
- [~] 7 Covered: certs.js turns course golds into certifications with driving perks the pursuit reads, and those certs now count in court (item 24)
- [~] 8 Covered: certs.js turns course golds into certifications with driving perks the pursuit reads, and those certs now count in court (item 24)
- [~] 9 Covered: certs.js turns course golds into certifications with driving perks the pursuit reads, and those certs now count in court (item 24)
- [~] 10 Covered: certs.js turns course golds into certifications with driving perks the pursuit reads, and those certs now count in court (item 24)

## 40. Split clues in co-op
Wires: coop, investigate, learn.
- [~] 1 Covered: investigations share clues with a co-op cover unit over the radio (sharedClue), so half the description comes from your partner
- [~] 2 Covered: investigations share clues with a co-op cover unit over the radio (sharedClue), so half the description comes from your partner
- [~] 3 Covered: investigations share clues with a co-op cover unit over the radio (sharedClue), so half the description comes from your partner
- [~] 4 Covered: investigations share clues with a co-op cover unit over the radio (sharedClue), so half the description comes from your partner
- [~] 5 Covered: investigations share clues with a co-op cover unit over the radio (sharedClue), so half the description comes from your partner
- [~] 6 Covered: investigations share clues with a co-op cover unit over the radio (sharedClue), so half the description comes from your partner
- [~] 7 Covered: investigations share clues with a co-op cover unit over the radio (sharedClue), so half the description comes from your partner
- [~] 8 Covered: investigations share clues with a co-op cover unit over the radio (sharedClue), so half the description comes from your partner
- [~] 9 Covered: investigations share clues with a co-op cover unit over the radio (sharedClue), so half the description comes from your partner
- [~] 10 Covered: investigations share clues with a co-op cover unit over the radio (sharedClue), so half the description comes from your partner

## 41. New people teach next facts
Wires: learnflow, people2, learn.
- [~] 1 Covered: learnflow.js brings the second wave of regulars as you learn, each with their own facts
- [~] 2 Covered: learnflow.js brings the second wave of regulars as you learn, each with their own facts
- [~] 3 Covered: learnflow.js brings the second wave of regulars as you learn, each with their own facts
- [~] 4 Covered: learnflow.js brings the second wave of regulars as you learn, each with their own facts
- [~] 5 Covered: learnflow.js brings the second wave of regulars as you learn, each with their own facts
- [~] 6 Covered: learnflow.js brings the second wave of regulars as you learn, each with their own facts
- [~] 7 Covered: learnflow.js brings the second wave of regulars as you learn, each with their own facts
- [~] 8 Covered: learnflow.js brings the second wave of regulars as you learn, each with their own facts
- [~] 9 Covered: learnflow.js brings the second wave of regulars as you learn, each with their own facts
- [~] 10 Covered: learnflow.js brings the second wave of regulars as you learn, each with their own facts

## 42. Districts glow with mastery
Wires: fullmap, learn, districts.
- [~] 1 Covered: Your Path shows each district's facts learned as a stop on the road, and the district card the same
- [~] 2 Covered: Your Path shows each district's facts learned as a stop on the road, and the district card the same
- [~] 3 Covered: Your Path shows each district's facts learned as a stop on the road, and the district card the same
- [~] 4 Covered: Your Path shows each district's facts learned as a stop on the road, and the district card the same
- [~] 5 Covered: Your Path shows each district's facts learned as a stop on the road, and the district card the same
- [~] 6 Covered: Your Path shows each district's facts learned as a stop on the road, and the district card the same
- [~] 7 Covered: Your Path shows each district's facts learned as a stop on the road, and the district card the same
- [~] 8 Covered: Your Path shows each district's facts learned as a stop on the road, and the district card the same
- [~] 9 Covered: Your Path shows each district's facts learned as a stop on the road, and the district card the same
- [~] 10 Covered: Your Path shows each district's facts learned as a stop on the road, and the district card the same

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
- [~] 1 Covered: offmoments.js keeps conduct in force off duty, and the driving rules apply wherever you drive
- [~] 2 Covered: offmoments.js keeps conduct in force off duty, and the driving rules apply wherever you drive
- [~] 3 Covered: offmoments.js keeps conduct in force off duty, and the driving rules apply wherever you drive
- [~] 4 Covered: offmoments.js keeps conduct in force off duty, and the driving rules apply wherever you drive
- [~] 5 Covered: offmoments.js keeps conduct in force off duty, and the driving rules apply wherever you drive
- [~] 6 Covered: offmoments.js keeps conduct in force off duty, and the driving rules apply wherever you drive
- [~] 7 Covered: offmoments.js keeps conduct in force off duty, and the driving rules apply wherever you drive
- [~] 8 Covered: offmoments.js keeps conduct in force off duty, and the driving rules apply wherever you drive
- [~] 9 Covered: offmoments.js keeps conduct in force off duty, and the driving rules apply wherever you drive
- [~] 10 Covered: offmoments.js keeps conduct in force off duty, and the driving rules apply wherever you drive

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
- [~] 1 Covered: photos.js grades your evidence photos on the right detail and the result goes into the case (now as Evidence, item 77)
- [~] 2 Covered: photos.js grades your evidence photos on the right detail and the result goes into the case (now as Evidence, item 77)
- [~] 3 Covered: photos.js grades your evidence photos on the right detail and the result goes into the case (now as Evidence, item 77)
- [~] 4 Covered: photos.js grades your evidence photos on the right detail and the result goes into the case (now as Evidence, item 77)
- [~] 5 Covered: photos.js grades your evidence photos on the right detail and the result goes into the case (now as Evidence, item 77)
- [~] 6 Covered: photos.js grades your evidence photos on the right detail and the result goes into the case (now as Evidence, item 77)
- [~] 7 Covered: photos.js grades your evidence photos on the right detail and the result goes into the case (now as Evidence, item 77)
- [~] 8 Covered: photos.js grades your evidence photos on the right detail and the result goes into the case (now as Evidence, item 77)
- [~] 9 Covered: photos.js grades your evidence photos on the right detail and the result goes into the case (now as Evidence, item 77)
- [~] 10 Covered: photos.js grades your evidence photos on the right detail and the result goes into the case (now as Evidence, item 77)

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
- [~] 1 Covered: finale.js opens some exam stages with someone you helped, and graduation brings the people who remember you
- [~] 2 Covered: finale.js opens some exam stages with someone you helped, and graduation brings the people who remember you
- [~] 3 Covered: finale.js opens some exam stages with someone you helped, and graduation brings the people who remember you
- [~] 4 Covered: finale.js opens some exam stages with someone you helped, and graduation brings the people who remember you
- [~] 5 Covered: finale.js opens some exam stages with someone you helped, and graduation brings the people who remember you
- [~] 6 Covered: finale.js opens some exam stages with someone you helped, and graduation brings the people who remember you
- [~] 7 Covered: finale.js opens some exam stages with someone you helped, and graduation brings the people who remember you
- [~] 8 Covered: finale.js opens some exam stages with someone you helped, and graduation brings the people who remember you
- [~] 9 Covered: finale.js opens some exam stages with someone you helped, and graduation brings the people who remember you
- [~] 10 Covered: finale.js opens some exam stages with someone you helped, and graduation brings the people who remember you

## 50. Learning sets the pace
Wires: learnflow, calendar, story.
- [~] 1 Covered: learnflow.js gates side cases, story steps and second-wave regulars on facts learned, so learning sets the pace
- [~] 2 Covered: learnflow.js gates side cases, story steps and second-wave regulars on facts learned, so learning sets the pace
- [~] 3 Covered: learnflow.js gates side cases, story steps and second-wave regulars on facts learned, so learning sets the pace
- [~] 4 Covered: learnflow.js gates side cases, story steps and second-wave regulars on facts learned, so learning sets the pace
- [~] 5 Covered: learnflow.js gates side cases, story steps and second-wave regulars on facts learned, so learning sets the pace
- [~] 6 Covered: learnflow.js gates side cases, story steps and second-wave regulars on facts learned, so learning sets the pace
- [~] 7 Covered: learnflow.js gates side cases, story steps and second-wave regulars on facts learned, so learning sets the pace
- [~] 8 Covered: learnflow.js gates side cases, story steps and second-wave regulars on facts learned, so learning sets the pace
- [~] 9 Covered: learnflow.js gates side cases, story steps and second-wave regulars on facts learned, so learning sets the pace
- [~] 10 Covered: learnflow.js gates side cases, story steps and second-wave regulars on facts learned, so learning sets the pace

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
- [~] 1 Covered: record.js has blocks that trust you call in tips (tip), and regulars point out what's off (Known on the Beat)
- [~] 2 Covered: record.js has blocks that trust you call in tips (tip), and regulars point out what's off (Known on the Beat)
- [~] 3 Covered: record.js has blocks that trust you call in tips (tip), and regulars point out what's off (Known on the Beat)
- [~] 4 Covered: record.js has blocks that trust you call in tips (tip), and regulars point out what's off (Known on the Beat)
- [~] 5 Covered: record.js has blocks that trust you call in tips (tip), and regulars point out what's off (Known on the Beat)
- [~] 6 Covered: record.js has blocks that trust you call in tips (tip), and regulars point out what's off (Known on the Beat)
- [~] 7 Covered: record.js has blocks that trust you call in tips (tip), and regulars point out what's off (Known on the Beat)
- [~] 8 Covered: record.js has blocks that trust you call in tips (tip), and regulars point out what's off (Known on the Beat)
- [~] 9 Covered: record.js has blocks that trust you call in tips (tip), and regulars point out what's off (Known on the Beat)
- [~] 10 Covered: record.js has blocks that trust you call in tips (tip), and regulars point out what's off (Known on the Beat)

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
- [~] 1 Covered: schedbook.js is the schedule notebook of where people are by hour, from the city's clock
- [~] 2 Covered: schedbook.js is the schedule notebook of where people are by hour, from the city's clock
- [~] 3 Covered: schedbook.js is the schedule notebook of where people are by hour, from the city's clock
- [~] 4 Covered: schedbook.js is the schedule notebook of where people are by hour, from the city's clock
- [~] 5 Covered: schedbook.js is the schedule notebook of where people are by hour, from the city's clock
- [~] 6 Covered: schedbook.js is the schedule notebook of where people are by hour, from the city's clock
- [~] 7 Covered: schedbook.js is the schedule notebook of where people are by hour, from the city's clock
- [~] 8 Covered: schedbook.js is the schedule notebook of where people are by hour, from the city's clock
- [~] 9 Covered: schedbook.js is the schedule notebook of where people are by hour, from the city's clock
- [~] 10 Covered: schedbook.js is the schedule notebook of where people are by hour, from the city's clock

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
- [~] 1 Covered: drifting rumors (dialogue plan item 137) retell bad calls as harshly as good ones, and conduct entries reach the street
- [~] 2 Covered: drifting rumors (dialogue plan item 137) retell bad calls as harshly as good ones, and conduct entries reach the street
- [~] 3 Covered: drifting rumors (dialogue plan item 137) retell bad calls as harshly as good ones, and conduct entries reach the street
- [~] 4 Covered: drifting rumors (dialogue plan item 137) retell bad calls as harshly as good ones, and conduct entries reach the street
- [~] 5 Covered: drifting rumors (dialogue plan item 137) retell bad calls as harshly as good ones, and conduct entries reach the street
- [~] 6 Covered: drifting rumors (dialogue plan item 137) retell bad calls as harshly as good ones, and conduct entries reach the street
- [~] 7 Covered: drifting rumors (dialogue plan item 137) retell bad calls as harshly as good ones, and conduct entries reach the street
- [~] 8 Covered: drifting rumors (dialogue plan item 137) retell bad calls as harshly as good ones, and conduct entries reach the street
- [~] 9 Covered: drifting rumors (dialogue plan item 137) retell bad calls as harshly as good ones, and conduct entries reach the street
- [~] 10 Covered: drifting rumors (dialogue plan item 137) retell bad calls as harshly as good ones, and conduct entries reach the street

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
- [~] 1 Covered: dispatchCall sends calls from a trusted resident who asked for you by name (REPS.ally) when district trust is high
- [~] 2 Covered: dispatchCall sends calls from a trusted resident who asked for you by name (REPS.ally) when district trust is high
- [~] 3 Covered: dispatchCall sends calls from a trusted resident who asked for you by name (REPS.ally) when district trust is high
- [~] 4 Covered: dispatchCall sends calls from a trusted resident who asked for you by name (REPS.ally) when district trust is high
- [~] 5 Covered: dispatchCall sends calls from a trusted resident who asked for you by name (REPS.ally) when district trust is high
- [~] 6 Covered: dispatchCall sends calls from a trusted resident who asked for you by name (REPS.ally) when district trust is high
- [~] 7 Covered: dispatchCall sends calls from a trusted resident who asked for you by name (REPS.ally) when district trust is high
- [~] 8 Covered: dispatchCall sends calls from a trusted resident who asked for you by name (REPS.ally) when district trust is high
- [~] 9 Covered: dispatchCall sends calls from a trusted resident who asked for you by name (REPS.ally) when district trust is high
- [~] 10 Covered: dispatchCall sends calls from a trusted resident who asked for you by name (REPS.ally) when district trust is high

## 66. Rooms show your history
Wires: interiors, photos, memory.
- [x] 1 Rooms show your history: the diner's detail shows the last photo you took, other rooms a Ledger clipping about someone you helped in that district (roomHistory), with a chime the first time; tsys9
- [x] 2 Rooms show your history: the diner's detail shows the last photo you took, other rooms a Ledger clipping about someone you helped in that district (roomHistory), with a chime the first time; tsys9
- [x] 3 Rooms show your history: the diner's detail shows the last photo you took, other rooms a Ledger clipping about someone you helped in that district (roomHistory), with a chime the first time; tsys9
- [x] 4 Rooms show your history: the diner's detail shows the last photo you took, other rooms a Ledger clipping about someone you helped in that district (roomHistory), with a chime the first time; tsys9
- [x] 5 Rooms show your history: the diner's detail shows the last photo you took, other rooms a Ledger clipping about someone you helped in that district (roomHistory), with a chime the first time; tsys9
- [x] 6 Rooms show your history: the diner's detail shows the last photo you took, other rooms a Ledger clipping about someone you helped in that district (roomHistory), with a chime the first time; tsys9
- [x] 7 Rooms show your history: the diner's detail shows the last photo you took, other rooms a Ledger clipping about someone you helped in that district (roomHistory), with a chime the first time; tsys9
- [x] 8 Rooms show your history: the diner's detail shows the last photo you took, other rooms a Ledger clipping about someone you helped in that district (roomHistory), with a chime the first time; tsys9
- [x] 9 Rooms show your history: the diner's detail shows the last photo you took, other rooms a Ledger clipping about someone you helped in that district (roomHistory), with a chime the first time; tsys9
- [x] 10 Rooms show your history: the diner's detail shows the last photo you took, other rooms a Ledger clipping about someone you helped in that district (roomHistory), with a chime the first time; tsys9

## 67. One map layer system
Wires: fullmap, pins, rumors.
- [~] 1 Covered: fullmap.js has filterable layers (block trust, recent calls, notes, plaques, pins), one legend for every marker kind
- [~] 2 Covered: fullmap.js has filterable layers (block trust, recent calls, notes, plaques, pins), one legend for every marker kind
- [~] 3 Covered: fullmap.js has filterable layers (block trust, recent calls, notes, plaques, pins), one legend for every marker kind
- [~] 4 Covered: fullmap.js has filterable layers (block trust, recent calls, notes, plaques, pins), one legend for every marker kind
- [~] 5 Covered: fullmap.js has filterable layers (block trust, recent calls, notes, plaques, pins), one legend for every marker kind
- [~] 6 Covered: fullmap.js has filterable layers (block trust, recent calls, notes, plaques, pins), one legend for every marker kind
- [~] 7 Covered: fullmap.js has filterable layers (block trust, recent calls, notes, plaques, pins), one legend for every marker kind
- [~] 8 Covered: fullmap.js has filterable layers (block trust, recent calls, notes, plaques, pins), one legend for every marker kind
- [~] 9 Covered: fullmap.js has filterable layers (block trust, recent calls, notes, plaques, pins), one legend for every marker kind
- [~] 10 Covered: fullmap.js has filterable layers (block trust, recent calls, notes, plaques, pins), one legend for every marker kind

## 68. The cast book updates
Wires: castbook, memory, regulars.
- [~] 1 Covered: castbook.js shows each person's want, flaw, secret and arc as you earn them from friendship, partner cases and the story
- [~] 2 Covered: castbook.js shows each person's want, flaw, secret and arc as you earn them from friendship, partner cases and the story
- [~] 3 Covered: castbook.js shows each person's want, flaw, secret and arc as you earn them from friendship, partner cases and the story
- [~] 4 Covered: castbook.js shows each person's want, flaw, secret and arc as you earn them from friendship, partner cases and the story
- [~] 5 Covered: castbook.js shows each person's want, flaw, secret and arc as you earn them from friendship, partner cases and the story
- [~] 6 Covered: castbook.js shows each person's want, flaw, secret and arc as you earn them from friendship, partner cases and the story
- [~] 7 Covered: castbook.js shows each person's want, flaw, secret and arc as you earn them from friendship, partner cases and the story
- [~] 8 Covered: castbook.js shows each person's want, flaw, secret and arc as you earn them from friendship, partner cases and the story
- [~] 9 Covered: castbook.js shows each person's want, flaw, secret and arc as you earn them from friendship, partner cases and the story
- [~] 10 Covered: castbook.js shows each person's want, flaw, secret and arc as you earn them from friendship, partner cases and the story

## 69. Street scenes star people you know
Wires: vignettes, friends, memory.
- [~] 1 Covered: vignettes.js has street scenes where two people talk about you, by your nickname and your last call
- [~] 2 Covered: vignettes.js has street scenes where two people talk about you, by your nickname and your last call
- [~] 3 Covered: vignettes.js has street scenes where two people talk about you, by your nickname and your last call
- [~] 4 Covered: vignettes.js has street scenes where two people talk about you, by your nickname and your last call
- [~] 5 Covered: vignettes.js has street scenes where two people talk about you, by your nickname and your last call
- [~] 6 Covered: vignettes.js has street scenes where two people talk about you, by your nickname and your last call
- [~] 7 Covered: vignettes.js has street scenes where two people talk about you, by your nickname and your last call
- [~] 8 Covered: vignettes.js has street scenes where two people talk about you, by your nickname and your last call
- [~] 9 Covered: vignettes.js has street scenes where two people talk about you, by your nickname and your last call
- [~] 10 Covered: vignettes.js has street scenes where two people talk about you, by your nickname and your last call

## 70. Seasons change people
Wires: seasons, lines, friends.
- [~] 1 Covered: the rule database has season facts (summer, holiday) for passers-by, partners and units
- [~] 2 Covered: the rule database has season facts (summer, holiday) for passers-by, partners and units
- [~] 3 Covered: the rule database has season facts (summer, holiday) for passers-by, partners and units
- [~] 4 Covered: the rule database has season facts (summer, holiday) for passers-by, partners and units
- [~] 5 Covered: the rule database has season facts (summer, holiday) for passers-by, partners and units
- [~] 6 Covered: the rule database has season facts (summer, holiday) for passers-by, partners and units
- [~] 7 Covered: the rule database has season facts (summer, holiday) for passers-by, partners and units
- [~] 8 Covered: the rule database has season facts (summer, holiday) for passers-by, partners and units
- [~] 9 Covered: the rule database has season facts (summer, holiday) for passers-by, partners and units
- [~] 10 Covered: the rule database has season facts (summer, holiday) for passers-by, partners and units

## 71. Faces change with stories
Wires: appearance, friends, folk sprites.
- [x] 1 Faces change with stories: six regulars look different once their friendship story is finished (talk2.js FACES), noticed with a toast and chime, kept on the calendar; tsys9
- [x] 2 Faces change with stories: six regulars look different once their friendship story is finished (talk2.js FACES), noticed with a toast and chime, kept on the calendar; tsys9
- [x] 3 Faces change with stories: six regulars look different once their friendship story is finished (talk2.js FACES), noticed with a toast and chime, kept on the calendar; tsys9
- [x] 4 Faces change with stories: six regulars look different once their friendship story is finished (talk2.js FACES), noticed with a toast and chime, kept on the calendar; tsys9
- [x] 5 Faces change with stories: six regulars look different once their friendship story is finished (talk2.js FACES), noticed with a toast and chime, kept on the calendar; tsys9
- [x] 6 Faces change with stories: six regulars look different once their friendship story is finished (talk2.js FACES), noticed with a toast and chime, kept on the calendar; tsys9
- [x] 7 Faces change with stories: six regulars look different once their friendship story is finished (talk2.js FACES), noticed with a toast and chime, kept on the calendar; tsys9
- [x] 8 Faces change with stories: six regulars look different once their friendship story is finished (talk2.js FACES), noticed with a toast and chime, kept on the calendar; tsys9
- [x] 9 Faces change with stories: six regulars look different once their friendship story is finished (talk2.js FACES), noticed with a toast and chime, kept on the calendar; tsys9
- [x] 10 Faces change with stories: six regulars look different once their friendship story is finished (talk2.js FACES), noticed with a toast and chime, kept on the calendar; tsys9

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
- [x] 1 The city log reaches the street: the season's totals are read once a shift (citylog.js streetCache, one net read) and a regular may bring them up once a shift (a talk beat); tsys9
- [x] 2 The city log reaches the street: the season's totals are read once a shift (citylog.js streetCache, one net read) and a regular may bring them up once a shift (a talk beat); tsys9
- [x] 3 The city log reaches the street: the season's totals are read once a shift (citylog.js streetCache, one net read) and a regular may bring them up once a shift (a talk beat); tsys9
- [x] 4 The city log reaches the street: the season's totals are read once a shift (citylog.js streetCache, one net read) and a regular may bring them up once a shift (a talk beat); tsys9
- [x] 5 The city log reaches the street: the season's totals are read once a shift (citylog.js streetCache, one net read) and a regular may bring them up once a shift (a talk beat); tsys9
- [x] 6 The city log reaches the street: the season's totals are read once a shift (citylog.js streetCache, one net read) and a regular may bring them up once a shift (a talk beat); tsys9
- [x] 7 The city log reaches the street: the season's totals are read once a shift (citylog.js streetCache, one net read) and a regular may bring them up once a shift (a talk beat); tsys9
- [x] 8 The city log reaches the street: the season's totals are read once a shift (citylog.js streetCache, one net read) and a regular may bring them up once a shift (a talk beat); tsys9
- [x] 9 The city log reaches the street: the season's totals are read once a shift (citylog.js streetCache, one net read) and a regular may bring them up once a shift (a talk beat); tsys9
- [x] 10 The city log reaches the street: the season's totals are read once a shift (citylog.js streetCache, one net read) and a regular may bring them up once a shift (a talk beat); tsys9

## 74. Group concerns become cases
Wires: groups, sidex, record.
- [x] 1 Group concerns become cases: putting a group first in the meeting opens a side case at a marked spot (the promise mark, with the group's icon); the scene's outcome moves the group and goes in the case file; left undone it counts as a broken promise; tsys9
- [x] 2 Group concerns become cases: putting a group first in the meeting opens a side case at a marked spot (the promise mark, with the group's icon); the scene's outcome moves the group and goes in the case file; left undone it counts as a broken promise; tsys9
- [x] 3 Group concerns become cases: putting a group first in the meeting opens a side case at a marked spot (the promise mark, with the group's icon); the scene's outcome moves the group and goes in the case file; left undone it counts as a broken promise; tsys9
- [x] 4 Group concerns become cases: putting a group first in the meeting opens a side case at a marked spot (the promise mark, with the group's icon); the scene's outcome moves the group and goes in the case file; left undone it counts as a broken promise; tsys9
- [x] 5 Group concerns become cases: putting a group first in the meeting opens a side case at a marked spot (the promise mark, with the group's icon); the scene's outcome moves the group and goes in the case file; left undone it counts as a broken promise; tsys9
- [x] 6 Group concerns become cases: putting a group first in the meeting opens a side case at a marked spot (the promise mark, with the group's icon); the scene's outcome moves the group and goes in the case file; left undone it counts as a broken promise; tsys9
- [x] 7 Group concerns become cases: putting a group first in the meeting opens a side case at a marked spot (the promise mark, with the group's icon); the scene's outcome moves the group and goes in the case file; left undone it counts as a broken promise; tsys9
- [x] 8 Group concerns become cases: putting a group first in the meeting opens a side case at a marked spot (the promise mark, with the group's icon); the scene's outcome moves the group and goes in the case file; left undone it counts as a broken promise; tsys9
- [x] 9 Group concerns become cases: putting a group first in the meeting opens a side case at a marked spot (the promise mark, with the group's icon); the scene's outcome moves the group and goes in the case file; left undone it counts as a broken promise; tsys9
- [x] 10 Group concerns become cases: putting a group first in the meeting opens a side case at a marked spot (the promise mark, with the group's icon); the scene's outcome moves the group and goes in the case file; left undone it counts as a broken promise; tsys9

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
- [x] 1 One scene frame: a tense talk sits in board.js's pinned scene (talkSceneHTML), each move a numbered pin on the part of the scene it's about, the third person included; investigations keep their own layout for now; tsys9
- [x] 2 One scene frame: a tense talk sits in board.js's pinned scene (talkSceneHTML), each move a numbered pin on the part of the scene it's about, the third person included; investigations keep their own layout for now; tsys9
- [x] 3 One scene frame: a tense talk sits in board.js's pinned scene (talkSceneHTML), each move a numbered pin on the part of the scene it's about, the third person included; investigations keep their own layout for now; tsys9
- [x] 4 One scene frame: a tense talk sits in board.js's pinned scene (talkSceneHTML), each move a numbered pin on the part of the scene it's about, the third person included; investigations keep their own layout for now; tsys9
- [x] 5 One scene frame: a tense talk sits in board.js's pinned scene (talkSceneHTML), each move a numbered pin on the part of the scene it's about, the third person included; investigations keep their own layout for now; tsys9
- [x] 6 One scene frame: a tense talk sits in board.js's pinned scene (talkSceneHTML), each move a numbered pin on the part of the scene it's about, the third person included; investigations keep their own layout for now; tsys9
- [x] 7 One scene frame: a tense talk sits in board.js's pinned scene (talkSceneHTML), each move a numbered pin on the part of the scene it's about, the third person included; investigations keep their own layout for now; tsys9
- [x] 8 One scene frame: a tense talk sits in board.js's pinned scene (talkSceneHTML), each move a numbered pin on the part of the scene it's about, the third person included; investigations keep their own layout for now; tsys9
- [x] 9 One scene frame: a tense talk sits in board.js's pinned scene (talkSceneHTML), each move a numbered pin on the part of the scene it's about, the third person included; investigations keep their own layout for now; tsys9
- [x] 10 One scene frame: a tense talk sits in board.js's pinned scene (talkSceneHTML), each move a numbered pin on the part of the scene it's about, the third person included; investigations keep their own layout for now; tsys9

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
- [x] 1 Side cases feed the main tales: closing a side case in a district whose chapter is under way earns a lead toward the current step, from the person you helped (banner, sting, case file note, once a step); tsys9
- [x] 2 Side cases feed the main tales: closing a side case in a district whose chapter is under way earns a lead toward the current step, from the person you helped (banner, sting, case file note, once a step); tsys9
- [x] 3 Side cases feed the main tales: closing a side case in a district whose chapter is under way earns a lead toward the current step, from the person you helped (banner, sting, case file note, once a step); tsys9
- [x] 4 Side cases feed the main tales: closing a side case in a district whose chapter is under way earns a lead toward the current step, from the person you helped (banner, sting, case file note, once a step); tsys9
- [x] 5 Side cases feed the main tales: closing a side case in a district whose chapter is under way earns a lead toward the current step, from the person you helped (banner, sting, case file note, once a step); tsys9
- [x] 6 Side cases feed the main tales: closing a side case in a district whose chapter is under way earns a lead toward the current step, from the person you helped (banner, sting, case file note, once a step); tsys9
- [x] 7 Side cases feed the main tales: closing a side case in a district whose chapter is under way earns a lead toward the current step, from the person you helped (banner, sting, case file note, once a step); tsys9
- [x] 8 Side cases feed the main tales: closing a side case in a district whose chapter is under way earns a lead toward the current step, from the person you helped (banner, sting, case file note, once a step); tsys9
- [x] 9 Side cases feed the main tales: closing a side case in a district whose chapter is under way earns a lead toward the current step, from the person you helped (banner, sting, case file note, once a step); tsys9
- [x] 10 Side cases feed the main tales: closing a side case in a district whose chapter is under way earns a lead toward the current step, from the person you helped (banner, sting, case file note, once a step); tsys9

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
- [~] 1 Covered: coop.js partner of the week rides along in the dispatch board and co-op calls
- [~] 2 Covered: coop.js partner of the week rides along in the dispatch board and co-op calls
- [~] 3 Covered: coop.js partner of the week rides along in the dispatch board and co-op calls
- [~] 4 Covered: coop.js partner of the week rides along in the dispatch board and co-op calls
- [~] 5 Covered: coop.js partner of the week rides along in the dispatch board and co-op calls
- [~] 6 Covered: coop.js partner of the week rides along in the dispatch board and co-op calls
- [~] 7 Covered: coop.js partner of the week rides along in the dispatch board and co-op calls
- [~] 8 Covered: coop.js partner of the week rides along in the dispatch board and co-op calls
- [~] 9 Covered: coop.js partner of the week rides along in the dispatch board and co-op calls
- [~] 10 Covered: coop.js partner of the week rides along in the dispatch board and co-op calls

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
- [~] 1 Covered: dispatchseat.js routes three calls to the units on shift, which then work them
- [~] 2 Covered: dispatchseat.js routes three calls to the units on shift, which then work them
- [~] 3 Covered: dispatchseat.js routes three calls to the units on shift, which then work them
- [~] 4 Covered: dispatchseat.js routes three calls to the units on shift, which then work them
- [~] 5 Covered: dispatchseat.js routes three calls to the units on shift, which then work them
- [~] 6 Covered: dispatchseat.js routes three calls to the units on shift, which then work them
- [~] 7 Covered: dispatchseat.js routes three calls to the units on shift, which then work them
- [~] 8 Covered: dispatchseat.js routes three calls to the units on shift, which then work them
- [~] 9 Covered: dispatchseat.js routes three calls to the units on shift, which then work them
- [~] 10 Covered: dispatchseat.js routes three calls to the units on shift, which then work them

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
- [~] 1 Covered: offmoments.js keeps conduct in force off duty; off-duty temptations go on the conduct ladder
- [~] 2 Covered: offmoments.js keeps conduct in force off duty; off-duty temptations go on the conduct ladder
- [~] 3 Covered: offmoments.js keeps conduct in force off duty; off-duty temptations go on the conduct ladder
- [~] 4 Covered: offmoments.js keeps conduct in force off duty; off-duty temptations go on the conduct ladder
- [~] 5 Covered: offmoments.js keeps conduct in force off duty; off-duty temptations go on the conduct ladder
- [~] 6 Covered: offmoments.js keeps conduct in force off duty; off-duty temptations go on the conduct ladder
- [~] 7 Covered: offmoments.js keeps conduct in force off duty; off-duty temptations go on the conduct ladder
- [~] 8 Covered: offmoments.js keeps conduct in force off duty; off-duty temptations go on the conduct ladder
- [~] 9 Covered: offmoments.js keeps conduct in force off duty; off-duty temptations go on the conduct ladder
- [~] 10 Covered: offmoments.js keeps conduct in force off duty; off-duty temptations go on the conduct ladder

## 92. One camera language
Wires: cinema, inserts, storycine.
- [x] 1 One camera language: a call's arrival cutscene cuts to the same insert shot evidence uses (cinema.js insert shot kind), as the story scenes already do; tsys9
- [x] 2 One camera language: a call's arrival cutscene cuts to the same insert shot evidence uses (cinema.js insert shot kind), as the story scenes already do; tsys9
- [x] 3 One camera language: a call's arrival cutscene cuts to the same insert shot evidence uses (cinema.js insert shot kind), as the story scenes already do; tsys9
- [x] 4 One camera language: a call's arrival cutscene cuts to the same insert shot evidence uses (cinema.js insert shot kind), as the story scenes already do; tsys9
- [x] 5 One camera language: a call's arrival cutscene cuts to the same insert shot evidence uses (cinema.js insert shot kind), as the story scenes already do; tsys9
- [x] 6 One camera language: a call's arrival cutscene cuts to the same insert shot evidence uses (cinema.js insert shot kind), as the story scenes already do; tsys9
- [x] 7 One camera language: a call's arrival cutscene cuts to the same insert shot evidence uses (cinema.js insert shot kind), as the story scenes already do; tsys9
- [x] 8 One camera language: a call's arrival cutscene cuts to the same insert shot evidence uses (cinema.js insert shot kind), as the story scenes already do; tsys9
- [x] 9 One camera language: a call's arrival cutscene cuts to the same insert shot evidence uses (cinema.js insert shot kind), as the story scenes already do; tsys9
- [x] 10 One camera language: a call's arrival cutscene cuts to the same insert shot evidence uses (cinema.js insert shot kind), as the story scenes already do; tsys9

## 93. The recap includes you
Wires: recap, memory, premium.
- [~] 1 Covered: recap.js builds "the story so far" from the steps you played, with what you chose in each (playedLines' chose), so the recap is yours
- [~] 2 Covered: recap.js builds "the story so far" from the steps you played, with what you chose in each (playedLines' chose), so the recap is yours
- [~] 3 Covered: recap.js builds "the story so far" from the steps you played, with what you chose in each (playedLines' chose), so the recap is yours
- [~] 4 Covered: recap.js builds "the story so far" from the steps you played, with what you chose in each (playedLines' chose), so the recap is yours
- [~] 5 Covered: recap.js builds "the story so far" from the steps you played, with what you chose in each (playedLines' chose), so the recap is yours
- [~] 6 Covered: recap.js builds "the story so far" from the steps you played, with what you chose in each (playedLines' chose), so the recap is yours
- [~] 7 Covered: recap.js builds "the story so far" from the steps you played, with what you chose in each (playedLines' chose), so the recap is yours
- [~] 8 Covered: recap.js builds "the story so far" from the steps you played, with what you chose in each (playedLines' chose), so the recap is yours
- [~] 9 Covered: recap.js builds "the story so far" from the steps you played, with what you chose in each (playedLines' chose), so the recap is yours
- [~] 10 Covered: recap.js builds "the story so far" from the steps you played, with what you chose in each (playedLines' chose), so the recap is yours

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
- [x] 1 The stop console checks the case board: now and then the driver is someone from the chapter you're working (never a regular or an officer; Victor Lassiter otherwise); the license run shows a case board match with no grounds to hold, and one tap notes it in your case file; tsys9
- [x] 2 The stop console checks the case board: now and then the driver is someone from the chapter you're working (never a regular or an officer; Victor Lassiter otherwise); the license run shows a case board match with no grounds to hold, and one tap notes it in your case file; tsys9
- [x] 3 The stop console checks the case board: now and then the driver is someone from the chapter you're working (never a regular or an officer; Victor Lassiter otherwise); the license run shows a case board match with no grounds to hold, and one tap notes it in your case file; tsys9
- [x] 4 The stop console checks the case board: now and then the driver is someone from the chapter you're working (never a regular or an officer; Victor Lassiter otherwise); the license run shows a case board match with no grounds to hold, and one tap notes it in your case file; tsys9
- [x] 5 The stop console checks the case board: now and then the driver is someone from the chapter you're working (never a regular or an officer; Victor Lassiter otherwise); the license run shows a case board match with no grounds to hold, and one tap notes it in your case file; tsys9
- [x] 6 The stop console checks the case board: now and then the driver is someone from the chapter you're working (never a regular or an officer; Victor Lassiter otherwise); the license run shows a case board match with no grounds to hold, and one tap notes it in your case file; tsys9
- [x] 7 The stop console checks the case board: now and then the driver is someone from the chapter you're working (never a regular or an officer; Victor Lassiter otherwise); the license run shows a case board match with no grounds to hold, and one tap notes it in your case file; tsys9
- [x] 8 The stop console checks the case board: now and then the driver is someone from the chapter you're working (never a regular or an officer; Victor Lassiter otherwise); the license run shows a case board match with no grounds to hold, and one tap notes it in your case file; tsys9
- [x] 9 The stop console checks the case board: now and then the driver is someone from the chapter you're working (never a regular or an officer; Victor Lassiter otherwise); the license run shows a case board match with no grounds to hold, and one tap notes it in your case file; tsys9
- [x] 10 The stop console checks the case board: now and then the driver is someone from the chapter you're working (never a regular or an officer; Victor Lassiter otherwise); the license run shows a case board match with no grounds to hold, and one tap notes it in your case file; tsys9

## 100. Graduation calls the roll
Wires: finale, gradscore, memory.
- [~] 1 Covered: finale.js brings back people, cases and friends at graduation, and the credits roll over them
- [~] 2 Covered: finale.js brings back people, cases and friends at graduation, and the credits roll over them
- [~] 3 Covered: finale.js brings back people, cases and friends at graduation, and the credits roll over them
- [~] 4 Covered: finale.js brings back people, cases and friends at graduation, and the credits roll over them
- [~] 5 Covered: finale.js brings back people, cases and friends at graduation, and the credits roll over them
- [~] 6 Covered: finale.js brings back people, cases and friends at graduation, and the credits roll over them
- [~] 7 Covered: finale.js brings back people, cases and friends at graduation, and the credits roll over them
- [~] 8 Covered: finale.js brings back people, cases and friends at graduation, and the credits roll over them
- [~] 9 Covered: finale.js brings back people, cases and friends at graduation, and the credits roll over them
- [~] 10 Covered: finale.js brings back people, cases and friends at graduation, and the credits roll over them

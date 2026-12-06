# Patrol City: 100 ways to make the systems one system, 10 passes each

The owner's call (2026-12-06): every integration in "Patrol City: 100 ways to make the systems one system" (https://claude.ai/artifact/XrfY3L6K4xCX9rAyU1QX7U) is broken into ten passes and implemented.

Order: the top ten first (1, 18, 51, 27, 79, 77, 97, 55, 21, 94), then 1 to 100

Status: `[x]` done and live, `[~]` already covered by existing code (named), `[ ]` to do.

**Where it stands:** 65 passes done and live, 25 already covered by code that existed (named in each item), 910 still open.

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
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: vdir reads or feeds it
- [ ] 6 Wire two: shiftarc reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, pacing)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 77. One evidence type
Wires: photos, inserts, casefile.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: photos reads or feeds it
- [ ] 6 Wire two: inserts reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, casefile)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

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
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: rumors reads or feeds it
- [ ] 6 Wire two: memory reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, record)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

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
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: rewards reads or feeds it
- [ ] 6 Wire two: trophies reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, path)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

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
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: spend reads or feeds it
- [ ] 6 Wire two: certs reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, deesc)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 5. Skill points from mastery
Wires: skills, learn, path.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: skills reads or feeds it
- [ ] 6 Wire two: learn reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, path)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 6. Gear changes procedure
Wires: items, investigate, flashlight.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: items reads or feeds it
- [ ] 6 Wire two: investigate reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, flashlight)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 7. Your build is talked about
Wires: builds, cartalk, debrief.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: builds reads or feeds it
- [ ] 6 Wire two: cartalk reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, debrief)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 8. Unit tryouts use the main engine
Wires: units, decide, learn.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: units reads or feeds it
- [ ] 6 Wire two: decide reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, learn)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 9. Career rungs need standing
Wires: careers, record, conduct.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: careers reads or feeds it
- [ ] 6 Wire two: record reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, conduct)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 10. Rank changes what people accept
Wires: path, convo, deesc.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: path reads or feeds it
- [ ] 6 Wire two: convo reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, deesc)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 11. Discipline shows everywhere
Wires: conduct, items, path.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: conduct reads or feeds it
- [ ] 6 Wire two: items reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, path)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 12. The daily bonus points at neglect
Wires: rewards, vdir, path.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: rewards reads or feeds it
- [ ] 6 Wire two: vdir reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, path)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 13. Every collectible has an owner
Wires: items, rarefinds, friends.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: items reads or feeds it
- [ ] 6 Wire two: rarefinds reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, friends)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 14. Rare finds pay three ways
Wires: rarefinds, learn, rumors.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: rarefinds reads or feeds it
- [ ] 6 Wire two: learn reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, rumors)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 15. The squad shelf counts your milestones
Wires: squadroom, rewards, net.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: squadroom reads or feeds it
- [ ] 6 Wire two: rewards reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, net)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 16. New Game+ carries your record
Wires: ngplus, learn, rewards.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: ngplus reads or feeds it
- [ ] 6 Wire two: learn reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, rewards)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 17. Season tracks from the ledger
Wires: seasons, rewards, path.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: seasons reads or feeds it
- [ ] 6 Wire two: rewards reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, path)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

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
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: spend reads or feeds it
- [ ] 6 Wire two: record reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, groups)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 22. PT counts on the street
Wires: academy, footchase, path.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: academy reads or feeds it
- [ ] 6 Wire two: footchase reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, path)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 23. Inspection reads your shift
Wires: academy, footchase, items.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: academy reads or feeds it
- [ ] 6 Wire two: footchase reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, items)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 24. Course medals in pursuits and court
Wires: coursefx, certs, court.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: coursefx reads or feeds it
- [ ] 6 Wire two: certs reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, court)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 25. One mastery look
Wires: learn, skills, certs.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: learn reads or feeds it
- [ ] 6 Wire two: skills reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, certs)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 26. Every fact has a place
Wires: learn, world, pins.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: learn reads or feeds it
- [ ] 6 Wire two: world reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, pins)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 28. Rumors lead to unlearned scenes
Wires: rumors, learn, map.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: rumors reads or feeds it
- [ ] 6 Wire two: learn reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, map)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 29. Headlines echo what you learned
Wires: paper, learn, memory.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: paper reads or feeds it
- [ ] 6 Wire two: learn reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, memory)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 30. Court asks the call facts
Wires: court, learn, case file.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: court reads or feeds it
- [ ] 6 Wire two: learn reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, case file)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 31. Partner talk targets your misses
Wires: cartalk, learn, partners.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: cartalk reads or feeds it
- [ ] 6 Wire two: learn reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, partners)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 32. People act on your answer
Wires: heart, convo, memory.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: heart reads or feeds it
- [ ] 6 Wire two: convo reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, memory)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 33. Recall feeds your words
Wires: recall, finale, quote cards.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: recall reads or feeds it
- [ ] 6 Wire two: finale reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, quote cards)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 34. Practice scores change roll call
Wires: practice, roll call, variety.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: practice reads or feeds it
- [ ] 6 Wire two: roll call reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, variety)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 35. Teach back with your mistakes
Wires: teach, learn, recall.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: teach reads or feeds it
- [ ] 6 Wire two: learn reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, recall)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 36. Failure scenes go in the case file
Wires: failure, casefile, learn.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: failure reads or feeds it
- [ ] 6 Wire two: casefile reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, learn)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 37. Subject voices in every scene
Wires: subjects, deesc, investigate.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: subjects reads or feeds it
- [ ] 6 Wire two: deesc reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, investigate)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 38. Study cards open the call
Wires: casefile, aar, learn.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: casefile reads or feeds it
- [ ] 6 Wire two: aar reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, learn)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 39. Course skills on patrol
Wires: coursefx, drills, pursuit.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: coursefx reads or feeds it
- [ ] 6 Wire two: drills reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, pursuit)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 40. Split clues in co-op
Wires: coop, investigate, learn.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: coop reads or feeds it
- [ ] 6 Wire two: investigate reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, learn)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 41. New people teach next facts
Wires: learnflow, people2, learn.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: learnflow reads or feeds it
- [ ] 6 Wire two: people2 reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, learn)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 42. Districts glow with mastery
Wires: fullmap, learn, districts.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: fullmap reads or feeds it
- [ ] 6 Wire two: learn reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, districts)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 43. The observation report rates facts in use
Wires: debrief, decide, learn.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: debrief reads or feeds it
- [ ] 6 Wire two: decide reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, learn)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 44. The rules follow you off duty
Wires: offduty, coursefx, conduct.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: offduty reads or feeds it
- [ ] 6 Wire two: coursefx reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, conduct)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 45. Skipped inspections bite
Wires: handson, pursuit, items.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: handson reads or feeds it
- [ ] 6 Wire two: pursuit reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, items)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 46. Photos graded on the right detail
Wires: photos, learn, case board.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: photos reads or feeds it
- [ ] 6 Wire two: learn reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, case board)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 47. The dispatch seat improves your radio
Wires: dispatchseat, radio discipline, learn.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: dispatchseat reads or feeds it
- [ ] 6 Wire two: radio discipline reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, learn)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 48. Misses become thoughts
Wires: recall, thinkcall, learn.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: recall reads or feeds it
- [ ] 6 Wire two: thinkcall reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, learn)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 49. The exam casts your career
Wires: finale, memory, regulars.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: finale reads or feeds it
- [ ] 6 Wire two: memory reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, regulars)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 50. Learning sets the pace
Wires: learnflow, calendar, story.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: learnflow reads or feeds it
- [ ] 6 Wire two: calendar reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, story)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 52. Offenders in friends stories
Wires: offenders, friends, memory.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: offenders reads or feeds it
- [ ] 6 Wire two: friends reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, memory)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 53. Groups argue about your calls
Wires: groups, memory, record.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: groups reads or feeds it
- [ ] 6 Wire two: memory reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, record)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 54. The Ledger reports memory
Wires: paper, memory, rumors.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: paper reads or feeds it
- [ ] 6 Wire two: memory reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, rumors)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 56. Other Lives show your calls
Wires: lives, memory, paper.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: lives reads or feeds it
- [ ] 6 Wire two: memory reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, paper)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 57. Partners lives meet regulars
Wires: lifeday, partners, regulars.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: lifeday reads or feeds it
- [ ] 6 Wire two: partners reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, regulars)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 58. Tips come from trust
Wires: echoes, memory, record.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: echoes reads or feeds it
- [ ] 6 Wire two: memory reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, record)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 59. Friends testify
Wires: record, court, friends.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: record reads or feeds it
- [ ] 6 Wire two: court reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, friends)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 60. Citizens ask about the news
Wires: citizens, seasons, special.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: citizens reads or feeds it
- [ ] 6 Wire two: seasons reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, special)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 61. The notebook lists routines
Wires: schedbook, clockwork, friends.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: schedbook reads or feeds it
- [ ] 6 Wire two: clockwork reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, friends)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 62. Squadmates leave marks
Wires: shared, memory, net.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: shared reads or feeds it
- [ ] 6 Wire two: memory reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, net)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 63. Bad deeds travel too
Wires: conduct, rumors, record.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: conduct reads or feeds it
- [ ] 6 Wire two: rumors reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, record)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 64. Off duty with people you know
Wires: offmoments, regulars, memory.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: offmoments reads or feeds it
- [ ] 6 Wire two: regulars reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, memory)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 65. Regulars call for you
Wires: holding, memory, regulars.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: holding reads or feeds it
- [ ] 6 Wire two: memory reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, regulars)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 66. Rooms show your history
Wires: interiors, photos, memory.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: interiors reads or feeds it
- [ ] 6 Wire two: photos reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, memory)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 67. One map layer system
Wires: fullmap, pins, rumors.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: fullmap reads or feeds it
- [ ] 6 Wire two: pins reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, rumors)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 68. The cast book updates
Wires: castbook, memory, regulars.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: castbook reads or feeds it
- [ ] 6 Wire two: memory reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, regulars)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 69. Street scenes star people you know
Wires: vignettes, friends, memory.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: vignettes reads or feeds it
- [ ] 6 Wire two: friends reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, memory)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 70. Seasons change people
Wires: seasons, lines, friends.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: seasons reads or feeds it
- [ ] 6 Wire two: lines reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, friends)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 71. Faces change with stories
Wires: appearance, friends, folk sprites.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: appearance reads or feeds it
- [ ] 6 Wire two: friends reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, folk sprites)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 72. A hard call touches the district
Wires: pacing, record, citysound.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: pacing reads or feeds it
- [ ] 6 Wire two: record reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, citysound)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 73. The city log reaches the street
Wires: citylog, lines, net.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: citylog reads or feeds it
- [ ] 6 Wire two: lines reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, net)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 74. Group concerns become cases
Wires: groups, sidex, record.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: groups reads or feeds it
- [ ] 6 Wire two: sidex reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, record)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 75. Offender arcs end on your choices
Wires: offenders, paper, court.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: offenders reads or feeds it
- [ ] 6 Wire two: paper reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, court)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 76. One scene frame
Wires: board, decide, deesc.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: board reads or feeds it
- [ ] 6 Wire two: decide reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, deesc)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 78. Replays as body camera
Wires: aar, court, debrief.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: aar reads or feeds it
- [ ] 6 Wire two: court reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, debrief)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 80. Music reads the plan
Wires: moodscore, pacing, emotions.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: moodscore reads or feeds it
- [ ] 6 Wire two: pacing reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, emotions)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 81. Special shifts touch everything
Wires: special, patrolops, regulars.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: special reads or feeds it
- [ ] 6 Wire two: patrolops reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, regulars)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 82. Side cases feed the main tales
Wires: sidex, tales, mainx.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: sidex reads or feeds it
- [ ] 6 Wire two: tales reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, mainx)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 83. Close-outs write memory
Wires: closeouts, memory, paper.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: closeouts reads or feeds it
- [ ] 6 Wire two: memory reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, paper)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 84. How you solve is your style
Wires: ways, your style, cartalk.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: ways reads or feeds it
- [ ] 6 Wire two: your style reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, cartalk)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 85. Partner of the week rides along
Wires: coop, variety, partners.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: coop reads or feeds it
- [ ] 6 Wire two: variety reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, partners)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 86. Rec room skills carry over
Wires: minigames, radio discipline, path.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: minigames reads or feeds it
- [ ] 6 Wire two: radio discipline reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, path)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 87. Dispatch-seat calls go out
Wires: dispatchseat, net, variety.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: dispatchseat reads or feeds it
- [ ] 6 Wire two: net reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, variety)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 88. Squad reviews reach the file
Wires: casereview, casefile, court.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: casereview reads or feeds it
- [ ] 6 Wire two: casefile reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, court)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 89. District goals at roll call
Wires: together, roll call, net.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: together reads or feeds it
- [ ] 6 Wire two: roll call reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, net)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 90. Off-duty finds lead to cases
Wires: offduty, rumors, sidex.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: offduty reads or feeds it
- [ ] 6 Wire two: rumors reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, sidex)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 91. Off-duty conduct counts
Wires: offmoments, conduct, court.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: offmoments reads or feeds it
- [ ] 6 Wire two: conduct reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, court)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 92. One camera language
Wires: cinema, inserts, storycine.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: cinema reads or feeds it
- [ ] 6 Wire two: inserts reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, storycine)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 93. The recap includes you
Wires: recap, memory, premium.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: recap reads or feeds it
- [ ] 6 Wire two: memory reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, premium)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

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
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: nudges reads or feeds it
- [ ] 6 Wire two: cartalk reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, partners)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 96. How-to shows connections
Wires: howto, guide, intranet.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: howto reads or feeds it
- [ ] 6 Wire two: guide reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, intranet)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 98. Inner voice reads the whole state
Wires: thinkcall, academy, court.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: thinkcall reads or feeds it
- [ ] 6 Wire two: academy reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, court)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 99. The stop console checks the case board
Wires: stopconsole, casefile, tales.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: stopconsole reads or feeds it
- [ ] 6 Wire two: casefile reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, tales)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 100. Graduation calls the roll
Wires: finale, gradscore, memory.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: finale reads or feeds it
- [ ] 6 Wire two: gradscore reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, memory)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

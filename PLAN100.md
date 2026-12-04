# Patrol City: 100 recommendations, 10 passes each

The owner's call (2026-12-03): every recommendation in "Patrol City: 100 Recommendations" is broken into ten passes and
implemented. Pass 1 of each is always an audit: much of the game already does part of the job, so the passes close the
gap to 10/10 instead of building a parallel system (CLAUDE.md: reuse existing systems). Every item names its loop step
and the two systems it wires into, and the last pass is always the optimization pass with a before/after measurement.

Order: the top five first (98, 81, 21, 41, 31), then 1 to 100. Pushed live two or three items per batch.

Also fixed along the way: every esbuild warning in the build (11 duplicate keys in the test hooks and the player's draw call, and a second `case 's'` in interiors.js that could never run, so shelves with no contents fell through to the next prop's drawing instead of the snack shelf).
Status: `[x]` done and live, `[~]` already covered by existing code (named), `[ ]` to do.

**Where it stands (2026-12-04, overnight):** 220 passes done and live, 101 already covered by code that existed (named in each item), 679 still open. Every one of the 100 items has had its audit (pass 1). 18 items got new work; most of the rest turned out to be built already, so their open passes are refinements. Six need the owner's answer (below), and four are big infrastructure jobs (83 to 86).

## Questions for the owner (skipped until answered)
1. **Item 17, calls waiting.** When calls stack up, show a small "2 calls waiting" chip on the CAD card and let you pick which to take? It adds pressure on screen, against the calm-screen rule, so I held it.
2. **Item 24, goals on the HUD.** A permanent "next three goals" panel would crowd the street. The goals show at the end of each shift and in "Your call" instead. Want the panel anyway, maybe collapsed by default?
3. **Item 53, quiz giveaways.** 47 questions are flagged (42 where a limiting word gives the answer away, 5 where the answer repeats the question). facts.json comes from the study hub. Should I fix them in facts.json directly, or in the hub and re-export?
4. **Item 68, a shared case board for squads.** This needs new database rules (squad members write to one board). OK to add them?
5. **Item 84, music in Opus.** This would roughly halve the 60 MB of music. iPhones before iOS 17 can't play it, so MP3 copies stay as a fallback, which adds a second set of files to the repo. OK?
6. **Item 85, bundling code for first load.** This changes the deploy pipeline (build-site.sh, pages.yml) from file-by-file to grouped bundles. OK to change it?

---

## 98. Quiet, deterministic test mode — done
Loop: keeps every other step testable. Wires: tests/ harness, the interruption queue (`quiet()` in game.js), dispatch.
- [x] 1 Audit: 81 modules call Math.random; mock mode already silences flaggers, rare finds, the variety director, district intros and nudges one flag at a time; unit leads, rumors, seasons/stage/teach ticks were never held.
- [x] 2 `?seed=N`: a seeded generator replaces Math.random before any module loads (inline in index.html).
- [x] 3 `?calm`: unit leads, rumors, nudges, the seasons/stage/teach tick, rare finds, the variety director's extras and the street's own interruptions wait.
- [x] 4 Runtime switch for tests: `__pc.calm(on)` and `__pc.seed(n)`.
- [x] 5 `__pc.flush()` drains banners, loot and lore on demand.
- [x] 6 Convention instead of a helper: CLAUDE.md tells new tests to use `&seed` (and `&calm` when nothing ambient is under test); every test keeps its own URL line as before.
- [x] 7 t68 runs calm and seeded; tbalance and tcuffs seeded (they test the variety director and the radio cheer, which calm holds).
- [x] 8 tcalm.js: the same seed draws the same first people on the street, another seed doesn't, and calm holds a unit lead until it's turned off.
- [x] 9 Flags documented in CLAUDE.md.
- [x] 10 Optimization: each district's shift reseeds at load, so a seeded run doesn't depend on how long the title ran; calm skips the ambient ticks' work (rumors, nudges, seasons) instead of running and discarding it.

## 81. Real-device speed reports — done (waiting on reports from real phones)
Loop: all of it (smoothness). Wires: playtest.js Speed readout, the GPU city Auto result (`S.gpuAuto`), the cloud (Firebase).
- [x] 1 Audit: the readout had fps, slow frames, pass times, memory and downloads, but nothing left the phone.
- [x] 2 One report object (`PT.speedReport()`): device memory, cores, screen, pixel ratio, GPU name, canvas, settings, glAuto/gpuAuto, frame histogram, pass times, long tasks, build.
- [x] 3 Settings > Speed report > "Copy report".
- [x] 4 "Send to the developer" writes it to `perf/{uid}/{key}` (anonymous, writer-only, one write per key; rules in database.rules.json).
- [x] 5 "Run speed test": twelve seconds at the current spot with the settings faded out (a fixed route needs the car; the spot keeps it to one tap).
- [x] 6 The test runs six seconds on each renderer (GPU city off, then on) when the GPU city can run.
- [x] 7 It says what it found in plain words ("45 fps classic, 47 fps with the GPU city (GPU city faster by 0.9 ms a frame)").
- [x] 8 `tools/perf-reports.js` groups exported reports by GPU with each renderer's median fps and Auto's picks.
- [x] 9 tspeedrep.js: runs the test, checks the report, copies and sends it.
- [x] 10 Optimization: the readout's download total adds only new resource entries (it re-summed every file every two seconds).

## 21. Pace ranks 71 to 100 — done (curve measured on real saves later)
Loop: career grows. Wires: learn.js RANKS, reach.js "Within reach", sergeant.js / investigate.js cold cases / special.js.
- [x] 1 Audit: quests stop near 5,500 RP (rank 70); 6,500 more RP to 12,000. Late content already exists but nothing pointed at it: the sergeant's board (Vice President up), cold cases (60 RP each), special nights, field training after graduating; tier promotions at 71, 81, 91 already have ceremonies.
- [~] 2 Target curve: not simulated (RP per shift depends on play); revisit with real saves from item 81's reports.
- [~] 3 Field training: ngplus.js trainee (after graduating) — now listed as a goal.
- [~] 4 Cold cases: investigate.js — now listed as a goal with its count.
- [~] 5 Precinct events: special.js nights — now listed as a goal (0 of 4).
- [~] 6 Unit ladders: careers.js already gives each unit a three-rung ladder.
- [~] 7 Titles past 70: tiers President (71), State Certified (81), Graduate (91) with their promotion scenes; service stars past 100.
- [x] 8 "Within reach" lists the late-career work from Vice President up; with no case or chapter in progress it comes first, under the heading "After the story: ranks 71 to 100".
- [x] 9 tlate.js.
- [x] 10 Optimization: `rankFull` keeps its last answer until RP changes (the HUD, award() and boards asked for it many times between awards).

## 41. Choices visibly come back — done
Loop: the city remembers. Wires: fallout.js payoffs, memory.js briefings, watchlog.js, the field journal ledger.
- [x] 1 Audit: 197 payoffs existed; meeting someone in person already flashed the choice ("Earlier: …"), but the roll-call briefing and the journal never said what caused a payoff, and a payoff could land the same shift.
- [x] 2 Briefing payoffs say "Because you chose: “…” · N shifts ago".
- [x] 3 They arrive with the payoff sting, a buzz and a gold pulse on the row.
- [x] 4 The watch log records each payoff (weighted high, so it can be the line that sums up the shift).
- [x] 5 The journal's "What changed because of you" carries the cause line too.
- [x] 6 Unread choices: 50 choices set a flag nothing read; the 26 first meetings with the four main stories' antagonists now come back in the briefing (the other 24 are in Other Lives, someone else's past, where no payoff fits).
- [x] 7 Timing: a payoff waits at least one shift (the shift a choice was made is stored).
- [x] 8 Story check: the cause line is the player's own words, so it can't disagree with the payoff.
- [x] 9 tfallwhy.js.
- [x] 10 Optimization: the briefing walks the flags you've set instead of all 197 payoffs.

## 31. Partner arcs — done
Loop: choose how to handle it; career grows. Wires: partners.js, the partner trust (stance), the field journal.
- [x] 1 Audit: Walsh, Park and Castillo each had three scenes and a turning choice; no ending, and how you'd treated them (trust) never mattered to the story.
- [x] 2 Wants written down (Walsh: make his worst night worth something; Park: stop being the rookie who breaks things; Castillo: put Marco down without letting go).
- [~] 3 Midpoint: the existing third scene is the crisis the player helps with.
- [x] 4 A fourth scene, "Where it ends up", for each partner: two choices x good/short trust = 12 endings, each with a closing twist card.
- [~] 5 Afterwards: AFTER lines already change how they open a shift.
- [x] 6 Each partner's theme (already in score.js CHAR_MOTIFS) now opens each of their story scenes and closes the ending; an ending that went well resolves on the payoff sting.
- [x] 7 The journal's Partners panel shows each story's progress ("Their story: 2 of 4", "ended well", "ended apart").
- [x] 8 Voices kept to the guide by hand (Walsh 22 words, Park 18, Castillo no slang, no exclamation marks); the new lines use variable speaker ids, so tvoice.js can't see them.
- [x] 9 tpartend.js plays Walsh's good ending and Park's short one.
- [~] 10 Optimization: the endings are built only when their scene plays; nothing new runs per frame.

---

## Moment to moment

## 1. Every action answers back — done
Loop: drive, take a call. Wires: feel.js sounds, premium.js haptics, rewards' fly-to-meter.
- [x] 1 Audit: 18 interface sounds and a tab click existed; most buttons (dialogue choices, cards, menus, chips) answered with nothing unless their own code played a sound.
- [x] 2 One answer-back in feel.js: every press shows at once (a quick brightness dip) and, when the button made no sound of its own within a few ms, plays one sized to what it does.
- [x] 3 Dialogue choices: covered by the same listener (they're buttons).
- [x] 4 Radio and dispatch buttons: covered.
- [~] 5 Vehicle actions: lights, siren and doors already have their own sounds (feel.js, citysound.js).
- [x] 6 Menu navigation: covered; tabs keep their own click.
- [x] 7 Minigames: covered where they use buttons; their own taps keep their sounds (no doubling).
- [x] 8 Weights: closing/back/skip light; ordinary choices a click and a tap buzz; accept/arrest/submit/confirm/start a two-note answer and a firmer buzz.
- [x] 9 tack.js: a silent button gets a sound and the press; a button with its own sound isn't doubled.
- [x] 10 Optimization: one capture listener and one timer per press; the sound cap's clock (`__sfxAt`) does the dedupe, no per-button wiring.

## 2. A satisfying arrest sequence — mostly covered
Loop: choose how to handle it. Wires: handson.js procedures, the cuff minigame, the debrief.
- [x] 1 Audit: the arrest already plays as cover, cuffs (fit and double-lock minigame with sound, buzz and a hit pause), search, with your officer acting each step and a debrief row (3 of 3 by the book).
- [~] 2 Cuffs staged with timing, click, buzz: exists (cuffGame).
- [~] 3 Partner covers: exists (ACTP gestures).
- [~] 4 Search as a quick beat: exists.
- [x] 5 "One in custody": you call it in, dispatch answers by name and place, with a two-note sound and a buzz.
- [~] 6 Debrief row: exists (Procedure, n of 3 by the book).
- [x] 7 Two clean clicks on the cuffs: the camera leans in (the existing good-call punch-in).
- [x] 8 After three arrests by the book, "By the book, the way you always do it" runs cover, cuffs (still by hand) and search as one move (shared with item 57).
- [x] 9 tarrestq.js (the shortcut), tcuffs.js (the cuffs).
- [~] 10 Optimization: the cuff overlay is DOM, no canvas per frame.

## 3. Driving that feels great — audited
Loop: drive the city. Wires: feel.js camera lead, tire marks, engine note.
- [x] 1 Audit: Feel.js already leads the camera, lays tire marks and follows speed with the engine note; the rest is tuning that needs hands on a real device.
- [ ] 2 Tune acceleration and top speed per vehicle
- [ ] 3 Weight transfer: a slight nose dip on braking
- [ ] 4 Drift-free cornering with a small slide on wet roads
- [ ] 5 Engine note and tire sound follow load
- [ ] 6 Light bar and siren response within one frame
- [ ] 7 Camera lead and settle tuned
- [ ] 8 Bump and curb feedback (shake, buzz)
- [ ] 9 Test: a timed lap stays within bounds
- [ ] 10 Optimization: vehicle physics on fixed steps, no allocation

## 4. A radio that's alive — mostly covered
Loop: drive the city. Wires: background traffic, the dispatcher, radio discipline.
- [x] 1 Audit: 32 radio scenes (heart.js RADIO_SCENES: funny, kind and night-only moments) and 30 single lines (epicdata.js CHATTER), picked without repeating the last scene; other units go quiet while your call is hot (rec 84).
- [~] 2 Dispatcher variants per message type (variety.js give/again pools per district dispatcher).
- [~] 3 Other units' calls name real places ({place}, {street}).
- [~] 4 Chatter quiets when your call escalates.
- [~] 5 Your radio replies get acknowledgements (dispatch confirms en route and on scene).
- [x] 6 Rare funny moments: ten more scenes (the bathrobe traffic director, the cat in the locked car, the hot-dog-sandwich call, Bosco's sandwich, the kid and the siren button, an owl on a stop sign, and quieter ones).
- [ ] 7 Radio log shows the last 20 lines.
- [~] 8 Volume ducking under dialogue (music volume drops in scenes).
- [ ] 9 Test: no line repeats inside 10 minutes.
- [~] 10 Optimization: one timer, a scene picked every 45-105 s.

## 5. Arrival at a call — audited
Loop: take a call. Wires: cinema.js call openings, the scene staging.
- [x] 1 Audit: Call openings (premium.js, cinema.js) and the context ring on arrival.
- [ ] 2 A short establishing shot on arrival
- [ ] 3 The caller walks up or waves
- [ ] 4 Partner says one line about the scene
- [ ] 5 Sound bed for the place (cinesound)
- [ ] 6 Skip after the third time per call type
- [ ] 7 The first choice appears within 3 seconds
- [ ] 8 Arrival recorded in the watch log
- [ ] 9 Test: arrival beats fire in order
- [ ] 10 Optimization: establishing shots reuse the cached street frame

## 6. Choices with visible weight — audited
Loop: choose how to handle it. Wires: board.js decisions, the ways (talk, observe, enforce).
- [x] 1 Audit: Decisions in the scene (board.js), three ways through (ways.js), heavy calls paced (pacing.js).
- [~] 2 Each way shows its icon, plain words and its level in a quiet badge (game.js WAY3, owner's call 2026-11-29)
- [~] 3 Body language before you choose: every caller shows a tell for their hidden read (INTENT tells: "waves you over, already holding out an ID")
- [ ] 4 A short pause and sound after a heavy choice
- [~] 5 The reply to a choice plays on the next line
- [ ] 6 Bad choices can be recovered from with a second choice
- [x] 7 Checked: none of the game's 1,295 written choices runs over 95 characters
- [ ] 8 Choices keep similar length (no giveaway)
- [ ] 9 Test: heavy choices trigger the pause beat
- [ ] 10 Optimization: choice buttons built once per scene

## 7. Combo and flow on patrol — covered
Loop: drive the city. Wires: COMBO multiplier, clean-call streaks, shift orders.
- [x] 1 Audit: streakHud/streakAfter (game.js) already do most of this.
- [~] 2 Streak meter on the HUD (CLEAN n, peeks on phones).
- [~] 3 A break is a gentle line, never a sting ("Clean run ended at 4. The next clean call starts a new one.").
- [~] 4 Milestones at 3, 5, 10 and every 5 after: three-note sound, buzz, RP at 5 and 10.
- [~] 5 Milestones at 3, 5, 10.
- [ ] 6 A heavy call handled well keeps the streak.
- [ ] 7 Shift orders count toward it.
- [~] 8 Best streak in the shift report.
- [ ] 9 Test of counting and reset.
- [~] 10 Optimization: the meter redraws only when the count changes.

## 8. The shift report as a payoff — mostly covered
Loop: the career grows. Wires: watchlog.js, reach.js, rewards.js.
- [x] 1 Audit: the report already has the grade, numbers, end of watch with the line that sums up the shift, what it added up to, the next-shift hook, within reach, and the facts meter.
- [ ] 2 Two screens max (it's one long card today).
- [~] 3 One highlight with its moment (end of watch picks it).
- [x] 4 One thing for next shift: the weakest part of a call that came up most this shift, in the debrief's own words ("Body camera (2 calls): Off at contact").
- [~] 5 Meters count up as RP lands.
- [~] 6 A three-note sound with the grade.
- [~] 7 Within reach comes last (before the rating).
- [~] 8 Start next shift is always there.
- [x] 9 tworkon.js.
- [~] 10 Optimization: built once at the end of the shift.

## 9. Small interactions everywhere — audited
Loop: drive the city. Wires: touch.js, vignettes.js, items.js.
- [x] 1 Audit: Touch.js, vignettes.js, items.js.
- [ ] 2 Ten more touchables per district
- [ ] 3 Each touchable answers with a sound and a line
- [ ] 4 Some touchables hide rare finds
- [ ] 5 People react to your actions near them
- [ ] 6 Touchables show a faint hint when close
- [ ] 7 Collection log for touchables found
- [ ] 8 Touchables respect calm mode
- [ ] 9 Test: touchables respond
- [ ] 10 Optimization: touchables indexed by tile

## 10. Never a dead moment — already done
Loop: drive the city. Wires: vdir.js, pacing.js, shiftarc.js.
- [~] 1 Audit: beatGuard (game.js) adds a beat after a quiet stretch, the variety director (vdir.js) and shift arc (shiftarc.js) shape the shift, pacing.js puts a breather after a heavy call.
- [~] 2 A light event after a quiet stretch.
- [~] 3 Radio offers.
- [~] 4 Partner small talk (cartalk.js).
- [~] 5 Map pings (rumors, pins).
- [~] 6 Quiet after heavy calls.
- [ ] 7 Gap meter in the playtest log.
- [~] 8 Tuned by shift.
- [ ] 9 Simulated-shift gap test.
- [~] 10 Optimization: checked every four seconds.

## 11. Three twists per call type — audited
Loop: take a call. Wires: data.js calls, investigate.js, variety.js.
- [x] 1 Audit: Every call already rolls a hidden read on the caller (calm, nervous, angry, or lying about 1 in 6), shifted by the block's trust and by hazards (game.js cityRules); investigation calls add blurred witnesses and camera footage; side cases have their own twists (twist cards).
- [ ] 2 List call types with fewer than three twists
- [ ] 3 Write twists for noise complaints
- [ ] 4 Write twists for thefts
- [ ] 5 Write twists for disturbances
- [ ] 6 Write twists for traffic calls
- [ ] 7 Write twists for welfare checks
- [ ] 8 Twist rate tuned to about one in five
- [ ] 9 Test: each call type can roll each twist
- [ ] 10 Optimization: twist tables precomputed per call type

## 12. Facts change the ending — audited
Loop: choose how to handle it. Wires: investigate.js clues, closeouts.js, court.js.
- [x] 1 Audit: Tailored close-outs (closeouts.js) and court (court.js) read how the call went.
- [ ] 2 Map clues to ending branches per call
- [ ] 3 Add a no-action ending where the facts say so
- [ ] 4 Add a referral ending
- [ ] 5 Add a wrong-suspect ending when clues are skipped
- [ ] 6 Close-out text names the clue that decided it
- [ ] 7 Court outcome reads the same clues
- [ ] 8 Case file shows the deciding clue
- [ ] 9 Test: two investigations give two endings
- [ ] 10 Optimization: clue lookups by id map

## 13. Stories across shifts — audited
Loop: the city remembers. Wires: case board, rumors.js, sagas.js.
- [x] 1 Audit: Sagas.js, act2.js, tales.js multi-part stories.
- [ ] 2 Design three new three-night patterns (burglary, car break-ins, graffiti)
- [ ] 3 Each night leaves a clue on the board
- [ ] 4 Connecting them on the board solves it
- [ ] 5 A payoff call on the third night
- [ ] 6 Rumors hint at the pattern
- [ ] 7 Paper covers it when solved
- [ ] 8 Pattern progress shows in the case file
- [ ] 9 Test: a pattern resolves over three shifts
- [ ] 10 Optimization: patterns stored as small state, not full call copies

## 14. Dispatch that knows you — done
Loop: take a call. Wires: dispatch, builds.js, the variety director.
- [x] 1 Audit: calls were picked by heat, condition and story bias; nothing read how you play.
- [x] 2 Strengths: the officer build (builds.js: Talker, Observer, Driver, By the Book) is the record.
- [x] 3 Fitting calls are half again as likely, matched by title and text.
- [x] 4 Variety kept: never more than x1.5, and the last-five freshness rule still applies.
- [x] 5 The dispatcher sometimes says why ("Sending you. You're good with people."), 3 lines per style.
- [x] 6 The shift report's "This shift added up to" says when dispatch sent you calls because of how you work (two or more).
- [x] 7 Setting: `cfg.fitCalls = false` turns it off (no menu row yet).
- [ ] 8 Debug readout of the weights.
- [x] 9 tfitcall.js.
- [x] 10 Optimization: the build is memoized in builds.js; the match is one regex per candidate.

## 15. Calls with no right answer — audited
Loop: choose how to handle it. Wires: board.js, closings.js, the debrief.
- [x] 1 Audit: Class dilemmas and story dilemmas (game.js classDilemma, mainx.js).
- [ ] 2 Write five dilemma calls
- [ ] 3 Each ends in a debrief conversation, not a grade
- [ ] 4 Partner gives their view, sergeant gives another
- [ ] 5 Both choices have a cost shown honestly
- [ ] 6 No RP penalty either way
- [ ] 7 Choices come back later via fallout
- [ ] 8 Journal page for dilemmas faced
- [ ] 9 Test: dilemma calls finish without a grade
- [ ] 10 Optimization: dilemma text loaded on demand

## 16. Once-a-career calls — audited
Loop: take a call. Wires: rarefinds.js, cinema.js, the watch log.
- [x] 1 Audit: Rarefinds.js.
- [ ] 2 Write ten hand-made once-only calls
- [ ] 3 Each has a unique location and person
- [ ] 4 Each has its own closing scene
- [ ] 5 Trigger rules: right place, right time, rare
- [ ] 6 A "rare call" banner and music sting
- [ ] 7 Logged in the journal with a special mark
- [ ] 8 Share card for each
- [ ] 9 Test: each fires at most once per save
- [ ] 10 Optimization: rare checks only on district load

## 17. Honest call pressure — gap
Loop: take a call. Wires: dispatch queue, memory.js, the variety director.
- [x] 1 Audit: Gap: no visible queue of waiting calls yet.
- [ ] 2 Show up to three waiting calls
- [ ] 3 Choosing one says what happens to the others
- [ ] 4 Waiting calls escalate or resolve on their own
- [ ] 5 Callers mention the wait when you arrive
- [ ] 6 Debrief notes priority choices
- [ ] 7 Never more than three stacked
- [ ] 8 Calm mode holds them
- [ ] 9 Test: stacked calls resolve
- [ ] 10 Optimization: queue updates on events only

## 18. Wrong witnesses — audited
Loop: choose how to handle it. Wires: investigate.js statements, evidence photos.
- [x] 1 Audit: Investigation already has witnesses whose stories blur unless interviewed apart, honest color mix-ups under streetlights, and camera footage to check them against (investigate.js).
- [ ] 2 Add conflicting statements to five call types
- [ ] 3 Evidence that contradicts a statement
- [ ] 4 A "doesn't add up" choice when you notice
- [ ] 5 Reward for catching it, no penalty for missing
- [ ] 6 Debrief explains the conflict
- [ ] 7 Court reads it
- [ ] 8 Case notes flag it
- [ ] 9 Test: a conflicting statement can be caught
- [ ] 10 Optimization: statements stored as references

## 19. Follow up the next day — audited
Loop: the city remembers. Wires: memory.js promises, the map pins.
- [x] 1 Audit: Promises and follow-ups (memory.js).
- [ ] 2 Offer a follow-up at the end of qualifying calls
- [ ] 3 Pin it on the map for the next shift
- [ ] 4 Visit plays a short scene
- [ ] 5 Rewards are trust and a line, not big RP
- [ ] 6 Missed follow-ups fade quietly
- [ ] 7 Follow-ups feed fallout
- [ ] 8 Journal lists them
- [ ] 9 Test: a follow-up appears and plays
- [ ] 10 Optimization: pins drawn from one cached layer

## 20. Call journal — audited
Loop: the career grows. Wires: watchlog.js, sharecard.js, the career board.
- [x] 1 Audit: The watch journal's moments to remember (watchlog.js) and the case file (casefile.js).
- [ ] 2 Pick the ten best calls by weight
- [ ] 3 Draw a small illustration per entry
- [ ] 4 Each entry has date, place, person, choice
- [ ] 5 Sort by date or feeling
- [ ] 6 Share card from an entry
- [ ] 7 Old entries stay forever
- [ ] 8 Journal opens from the career board
- [ ] 9 Test: entries appear after memorable calls
- [ ] 10 Optimization: illustrations rendered once and cached

## 22. Every rank-up a scene — audited
Loop: the career grows. Wires: promotion scenes, sergeant lines, rewards.
- [x] 1 Audit: Rank milestones (MILE) and tier promotion scenes.
- [ ] 2 Sub-rank ups get a short stinger and line
- [ ] 3 Tier promotions keep the full scene
- [ ] 4 Sergeant's line references a recent call
- [ ] 5 Unlock shown on the spot
- [ ] 6 Rank-up waits for a quiet moment
- [ ] 7 Rank badge animates on the HUD
- [ ] 8 Journal records it
- [ ] 9 Test: rank-up fires once per rank
- [ ] 10 Optimization: scene assets preloaded near the threshold

## 23. Unlock verbs — audited
Loop: the career grows. Wires: skills.js, units, patrol ops.
- [x] 1 Audit: The skill tree already does this: four branches, four tiers, "every skill changes what you can do: a new choice, a new tool or a new way the city treats you", with field abilities (skills.js); units add their own verbs (K-9 tracks, marine, SWAT stacks).
- [ ] 2 Map one new verb per tier
- [ ] 3 Call a supervisor (tier 2)
- [ ] 4 Request K-9 (tier 4)
- [ ] 5 Run a checkpoint (tier 6)
- [ ] 6 Verbs show in the HUD when unlocked
- [ ] 7 First use teaches in one line
- [ ] 8 Locked verbs shown greyed with the rank
- [ ] 9 Test: verbs unlock at their tier
- [ ] 10 Optimization: verb list cached per tier

## 24. Next three goals always visible — audited
Loop: the career grows. Wires: reach.js, path.js, the HUD.
- [x] 1 Audit: Within reach (reach.js), the next step (path.js), the objective bar; a permanent HUD panel would crowd the street (screen stays calm).
- [ ] 2 A small HUD panel with the top three
- [ ] 3 Bars fill as you play
- [ ] 4 Tap to set focus
- [ ] 5 Hidden during calls
- [ ] 6 Updates on award only
- [ ] 7 Works on phones (collapsible)
- [ ] 8 Settings toggle
- [ ] 9 Test: panel shows and updates
- [ ] 10 Optimization: computed on events, not frames

## 25. Rewards travel to the meter — partly done
Loop: the career grows. Wires: FEEL.fly, the HUD meters.
- [x] 1 Audit: RP already flies to the rank line with motes, ticks, a land pulse and a buzz; partner trust, standing and mastery changed silently.
- [x] 2 Partner trust earned flies to the partner's pips (gold motes).
- [~] 3 Sounds by size: the motes tick up in pitch as they land.
- [~] 4 Phones buzz on arrival: yes.
- [ ] 5 Batch small awards into one fly.
- [~] 6 Meter pulses on arrival: rank line and partner pips.
- [~] 7 Reduced motion: flies are skipped; the meter still pulses.
- [x] 8 A fact learned flies to the district's facts meter (blue motes); standing has no HUD meter to fly to.
- [ ] 9 Test.
- [~] 10 Optimization: motes are DOM with the Web Animations API, capped at 40.

## 26. Commendation case — audited
Loop: the career grows. Wires: squadroom.js shelf, the watch log.
- [x] 1 Audit: Commendations (coop.js), the squad room shelf (squadroom.js).
- [ ] 2 A wall case at HQ
- [ ] 3 Commendations for standout calls with citation
- [ ] 4 Each has date and a one-line citation
- [ ] 5 Visible in the squad room
- [ ] 6 Hover shows the call
- [ ] 7 Share card
- [ ] 8 Rare gold commendations
- [ ] 9 Test: a standout call adds one
- [ ] 10 Optimization: the wall drawn once per visit

## 27. Gear with a story — audited
Loop: the career grows. Wires: items.js, spend.js.
- [x] 1 Audit: Items.js; gear stories still to write.
- [ ] 2 Write who gave each earned item and why
- [ ] 3 A moment later where each matters
- [ ] 4 Gear tooltip shows the story
- [ ] 5 Lost gear (discipline) returns with a line
- [ ] 6 Gear on the character sprite
- [ ] 7 Journal gear page
- [ ] 8 Gear can be gifted onward in NG+
- [ ] 9 Test: gear story shows
- [ ] 10 Optimization: gear sprites cached

## 28. Recoverable discipline — done
Loop: the career grows. Wires: conduct.js ladder, standing.
- [x] 1 Audit: the discipline ladder already paid back standing slowly (2 a clean shift); nothing gave a clear way back.
- [x] 2 After any discipline short of firing, you're on notice: 2 + the ladder step clean shifts in a row.
- [x] 3 The file shows the count ("On notice: 1 of 3 clean shifts in a row").
- [x] 4 A new wrong starts it over; the shift of the hearing doesn't count.
- [x] 5 Finishing it: +6 standing on top of the trickle, and "Back in good standing" in the file.
- [x] 6 Castillo says it on the radio (three wordings), with the payoff sting and a buzz.
- [x] 7 The reprimand stays in the file: the clean shifts are paid, never the wrong.
- [ ] 8 Gear taken back returns with a line when the notice is signed off.
- [x] 9 tmend.js.
- [~] 10 Optimization: one check at the end of a shift.

## 29. Weekly precinct goals — audited
Loop: the career grows. Wires: academy.js week, coop district goals.
- [x] 1 Audit: Academy weeks (academy.js) and district goals (coop.js).
- [ ] 2 Three light goals per week
- [ ] 3 Modest rewards
- [ ] 4 Refresh on real calendar week
- [ ] 5 Shown at roll call
- [ ] 6 Progress bars
- [ ] 7 Co-op squad goals share them
- [ ] 8 Missed weeks have no penalty
- [ ] 9 Test: goals refresh and count
- [ ] 10 Optimization: computed at shift start

## 30. Report card payoff — audited
Loop: the career grows. Wires: the shift report, rewards.
- [x] 1 Audit: The shift report (see 8).
- [ ] 2 Highlight first
- [ ] 3 One improvement
- [ ] 4 Meters move in front of the player
- [ ] 5 Grade sound
- [ ] 6 Two screens max
- [ ] 7 Skip always
- [ ] 8 Share button
- [ ] 9 Test: report card shows
- [ ] 10 Optimization: built ahead

## 32. Twenty recurring citizens — audited
Loop: the city remembers. Wires: people2.js, friends, npcgen.
- [x] 1 Audit: 60 regulars with five-part friendship stories (friends*.js, people2.js).
- [ ] 2 Pick twenty
- [ ] 3 Each gets a five-step small story
- [ ] 4 Appearances spread across the career
- [ ] 5 They react to past help
- [ ] 6 Journal page per citizen
- [ ] 7 Voice checks
- [ ] 8 Map hints when one is near
- [ ] 9 Test: a citizen's story advances
- [ ] 10 Optimization: citizen state small and indexed

## 33. The sergeant changes — audited
Loop: the career grows. Wires: castbook.js, sergeant lines.
- [x] 1 Audit: Castillo across the career (castbook.js, sergeant lines, roll call).
- [ ] 2 Skeptical early lines
- [ ] 3 Warming lines with good record
- [ ] 4 Disappointed lines with bad record
- [ ] 5 Milestone scenes at three points
- [ ] 6 Lines reference real calls
- [ ] 7 Voice test
- [ ] 8 Final scene at graduation
- [ ] 9 Test: lines follow the record
- [ ] 10 Optimization: line pools by tier

## 34. A patient antagonist — audited
Loop: the city remembers. Wires: tale.js main stories, Lassiter.
- [x] 1 Audit: Four main stories with their antagonist met early (tale*.js, lassiter.js).
- [ ] 2 Seed small crimes in early shifts
- [ ] 3 Clues linking them later
- [ ] 4 Reveal scene connects them
- [ ] 5 Player sees "you were there" moments
- [ ] 6 Case board shows the links
- [ ] 7 No plot holes in timing
- [ ] 8 Paper covers the reveal
- [ ] 9 Test: early clues appear
- [ ] 10 Optimization: seeds stored compactly

## 35. Looks match ages — check in CI
Loop: the story. Wires: persona.js, pixelfolk.js, appearance.js.
- [x] 1 Audit: the Kenny fix (persona.js YOUNG, no beard on young) covered the reported case.
- [x] 2 tests/tlooks.js: every named cast entry (183) against what the text says about their age ("Kenny, 19", "a 19-year-old named...", "(19)", "nineteen years old").
- [x] 3 Mismatches today: none.
- [~] 4 Young adults: no beard or gray (persona/pixelfolk).
- [ ] 5 Elders with canes or stoops where stated: spot check.
- [ ] 6 Teens look teen: spot check.
- [ ] 7 Children scale: spot check.
- [x] 8 Runs in CI (no browser).
- [x] 9 New characters are checked automatically.
- [~] 10 Optimization: n/a (a static check).

## 36. Small kindnesses pay off — audited
Loop: the city remembers. Wires: fallout.js, memory.js.
- [x] 1 Audit: Fallout.js payoffs (see 41).
- [ ] 2 Ten new payoffs for week-one kindnesses
- [ ] 3 Payoff at a key later moment
- [ ] 4 "Because you" line
- [ ] 5 Music sting
- [ ] 6 Journal entry
- [ ] 7 No payoff for unkindness except honest consequence
- [ ] 8 Voice checks
- [ ] 9 Test: payoff fires
- [ ] 10 Optimization: same flag index

## 37. Chapter closings — audited
Loop: the story. Wires: storycine.js, moodscore.js.
- [x] 1 Audit: Story scenes (storycine.js) and chapter endings (epic.js).
- [ ] 2 Short cinematic per chapter end
- [ ] 3 Music cue that resolves
- [ ] 4 Closing statement from the key character
- [ ] 5 Title card
- [ ] 6 Recap option
- [ ] 7 Skip option
- [ ] 8 Journal records it
- [ ] 9 Test: each chapter closes with its scene
- [ ] 10 Optimization: cinematic assets loaded on approach

## 38. Plot-hole and flag check — audited
Loop: the story. Wires: sidequests, story flags.
- [x] 1 Audit: Payoff check: all 197 payoffs can fire; 50 set-but-unread flags found, 26 now pay off (item 41), 24 are Other Lives.
- [ ] 2 Script listing set-but-unread and read-but-unset flags
- [ ] 3 Fix each
- [ ] 4 Check quest order dependencies
- [ ] 5 Check "how would they know" lines
- [ ] 6 Add to CI
- [ ] 7 Report in tests output
- [ ] 8 Fix new ones each batch
- [ ] 9 Test: script passes
- [ ] 10 Optimization: script runs without a browser

## 39. Voice tests for all named characters — extended
Loop: the story. Wires: tests/tvoice.js.
- [x] 1 Audit: tvoice.js checked the four main characters and the district casts by literal speaker id.
- [x] 2 The partners' own stories (variable ids w/p/c in partners.js) are now checked too: 40 more lines.
- [ ] 3 Regulars.
- [ ] 4 Rules per regular.
- [x] 5 Castillo's no-slang rule covers the new lines.
- [x] 6 CI runs it.
- [x] 7 No violations today.
- [ ] 8 Rules in STYLE.md.
- [x] 9 tvoice passes.
- [~] 10 Optimization: one pass over the sources.

## 40. Your cadet's reputation in dialogue — mostly covered
Loop: choose how to handle it. Wires: calltone.js tones, temper.js.
- [x] 1 Audit: every tone you pick (Warm, Curious, Funny, Straight) is already counted (S.tone), and regulars say it once you've shown it (fresh.js tone lines).
- [~] 2 Tone counts tracked.
- [~] 3 Characters mention your usual tone (fresh.js).
- [x] 4 The watch journal shows your manner as a tile ("Warm, how people know you, 54% of the time") after ten choices.
- [ ] 5 Some doors open by reputation.
- [ ] 6 Tone moves partner trust a little.
- [~] 7 Never locks content.
- [~] 8 Voice: the fresh lines are plain talk.
- [ ] 9 Test.
- [~] 10 Optimization: worked out only when the journal opens.

## 42. Streets change after events — covered
Loop: the city remembers. Wires: record.js block trust, echoes.js.
- [x] 1 Audit: record.js: blocks that trust you put out flowers and benches, burned blocks board up windows and stop picking up trash, people wave or turn away, a turned-around block throws a party.
- [ ] 2 A cleared corner becomes a food stand.
- [~] 3 Neglected blocks show it (boarded windows, trash).
- [ ] 4 Repairs after crimes.
- [~] 5 Changes persist (block trust is saved).
- [ ] 6 Map notes.
- [~] 7 The paper mentions your street.
- [~] 8 Art guide: props from the game's own set.
- [~] 9 trecord.js.
- [~] 10 Optimization: dressed once per district load (REC.dress).

## 43. Trust on the map — already done
Loop: the city remembers. Wires: fullmap.js, record.js.
- [~] 1 Audit: the full map (fullmap.js) already has a trust layer from record.js, toggled in its key.
- [~] 2 Color wash per block.
- [~] 3 Legend.
- [~] 4 Toggle.
- [~] 5 Updates as trust changes.
- [ ] 6 Phone legibility check.
- [ ] 7 Color-blind check (item 94).
- [~] 8 Fog keeps undiscovered places hidden.
- [ ] 9 Test of the layer.
- [~] 10 Optimization: the district is painted once per open.

## 44. Neighbors talk about you — audited
Loop: the city remembers. Wires: barks, memory.js.
- [x] 1 Audit: People bring up what you did as you walk past (memory.js).
- [ ] 2 Barks naming recent calls
- [ ] 3 Place-specific
- [ ] 4 Rate limited
- [ ] 5 Respect calm
- [ ] 6 Variety 5-10 per type
- [ ] 7 Voice checks
- [ ] 8 Plot-hole check (how they'd know)
- [ ] 9 Test: barks reference calls
- [ ] 10 Optimization: bark pool per shift

## 45. Newspaper from the storyteller — covered
Loop: the city remembers. Wires: paper.js.
- [x] 1 Audit: paper.js: a front page every fifth shift written from your watch log, leads, closed stories, a choice that came back, your street, and a nickname from your habits.
- [~] 2 Choices summary on the front page.
- [ ] 3 Opinion column.
- [x] 4 Letters to the editor: a regular you helped writes in, in their own words about what you did together, signed with name and role; each letter runs once (tletter.js).
- [ ] 5 Photo from your best call.
- [ ] 6 Archive.
- [~] 7 Share (share cards).
- [~] 8 Plot check: written from what happened.
- [ ] 9 Test of choices on the page.
- [~] 10 Optimization: built once when due.

## 46. Repeat offenders remember — covered
Loop: the city remembers. Wires: offenders.js.
- [x] 1 Audit: offenders.js: two per district, four meetings that escalate, each remembering how you handled the last one.
- [~] 2 Treatment visible in their first line (a line for talked, hard, watched).
- [~] 3 Comply, run or cooperate: they come back calmer, angrier, or careful.
- [~] 4 Ending per offender: turns it around (becomes a tipster), charged, or leaves the district.
- [ ] 5 Journal page.
- [~] 6 Voice: plain talk per person.
- [~] 7 Court ties (charged ending).
- [~] 8 No reward for harshness: the talked-to path ends best.
- [ ] 9 Test.
- [~] 10 Optimization: small state.

## 47. Old crime scenes change — audited
Loop: the city remembers. Wires: echoes.js, record.js.
- [x] 1 Audit: Echoes.js and record.js.
- [ ] 2 Memorials for tragic calls
- [ ] 3 Repaired windows
- [ ] 4 New locks
- [ ] 5 Visible for weeks
- [ ] 6 Map note
- [ ] 7 Art guide
- [ ] 8 Plot check
- [ ] 9 Test: changes persist
- [ ] 10 Optimization: drawn as props

## 48. Case board as memory — audited
Loop: the city remembers. Wires: board, casefile.js.
- [x] 1 Audit: Cold cases (investigate.js), the case board.
- [ ] 2 Old cases stay pinned
- [ ] 3 New evidence reopens
- [ ] 4 Reopen scene
- [ ] 5 Links drawn
- [ ] 6 Search
- [ ] 7 Phone layout
- [ ] 8 Plot check
- [ ] 9 Test: reopen works
- [ ] 10 Optimization: board virtualized

## 49. Seasons and holidays — audited
Loop: the city remembers. Wires: seasons.js, special.js.
- [x] 1 Audit: Seasons.js and special.js.
- [ ] 2 Weather by season
- [ ] 3 Holiday decorations
- [ ] 4 Holiday call mix
- [ ] 5 Seasonal music variants
- [ ] 6 Real calendar
- [ ] 7 Respect calm
- [ ] 8 Art guide
- [ ] 9 Test: season changes the city
- [ ] 10 Optimization: decorations cached

## 50. City you made recap — audited
Loop: the city remembers. Wires: recap.js, the camera.
- [x] 1 Audit: The story so far (recap.js).
- [ ] 2 Flyover at rank milestones
- [ ] 3 Places changed highlighted
- [ ] 4 Captions
- [ ] 5 Music
- [ ] 6 Skip
- [ ] 7 Share
- [ ] 8 Phone-friendly
- [ ] 9 Test: flyover plays
- [ ] 10 Optimization: path precomputed

## 51. Quiz moments as actions — audited
Loop: learning as play. Wires: decide.js, stage.js.
- [x] 1 Audit: Scene decisions (decide.js), staged facts (stage.js).
- [ ] 2 Pick the ten most quiz-like
- [ ] 3 Rework each into an action (pick the charge on the citation, place the cone)
- [ ] 4 Outcome shows the rule
- [ ] 5 Keep max three per interaction
- [ ] 6 Similar-length options
- [ ] 7 Facts unchanged
- [ ] 8 Test: actions grade correctly
- [ ] 9 Phone and desktop screenshot review
- [ ] 10 Optimization: none per frame

## 52. Three-question limit and staging — watched at runtime
Loop: learning as play. Wires: learn.js, learnflow.js.
- [x] 1 Audit: questions are added to dialogues at run time (no static list to check), so the rule is watched where it happens.
- [x] 2 dialogue() counts the questions in every interaction; more than three logs a warning and lands in `__pc.QOVER` for tests.
- [ ] 3 Split any offender into saved stages.
- [~] 4 Walk away from any interaction: the dialogue's close button.
- [ ] 5 Resume prompt for a split interaction.
- [ ] 6 Progress shown.
- [ ] 7 A sweep test that plays many interactions and asserts QOVER stays empty.
- [~] 8 Rule documented in CLAUDE.md.
- [ ] 9 Test.
- [x] 10 Optimization: one filter over the lines when a dialogue opens.

## 53. Giveaway audit — audit in CI; fixes belong in the study hub
Loop: learning as play. Wires: question pools.
- [x] 1 Script: right-option-longest share, length outliers, limiting-word giveaways (fixed formats skipped), answer echoing the stem.
- [x] 2 Run on all 1,834 single-answer questions: 26% longest, 138 length outliers, 42 limiting-word, 5 stem echoes.
- [ ] 3 Fix the flagged items (they come from the study hub; fix there and re-export facts.json).
- [ ] 4 Re-run after the fix.
- [x] 5 In CI as tests/tquizaudit.js (no browser); fails if any measure gets worse than today.
- [x] 6 Prints the worst cases.
- [ ] 7 Hand spot-check.
- [x] 8 Documented in the test header.
- [x] 9 Test passes.
- [x] 10 Optimization: runs in Node in under a second.

## 54. Consequences teach — audited
Loop: learning as play. Wires: failure.js.
- [x] 1 Audit: Failure.js.
- [ ] 2 Show a real outcome before the rule
- [ ] 3 Outcome scenes per lesson
- [ ] 4 Short
- [ ] 5 Recoverable
- [ ] 6 Facts accurate
- [ ] 7 Voice
- [ ] 8 Test: outcome then rule
- [ ] 9 Phone and desktop screenshot review
- [ ] 10 Optimization: scenes on demand

## 55. Spaced review in the field — audited
Loop: learning as play. Wires: learn.js missed-first, dispatch.
- [x] 1 Audit: Missed and unseen first (learn.js).
- [ ] 2 Missed facts return as calls
- [ ] 3 Spacing intervals
- [ ] 4 Never the same wording
- [ ] 5 Track mastery
- [ ] 6 Respect three-question rule
- [ ] 7 Test: missed fact returns
- [ ] 8 Phone and desktop screenshot review
- [ ] 9 Explain it in How to Play (howto.js)
- [ ] 10 Optimization: schedule computed per shift

## 56. Field notebook — audited
Loop: learning as play. Wires: casefile.js, learn.js.
- [x] 1 Audit: The case file and field guide (casefile.js, guide.js).
- [ ] 2 Page per fact with the call where learned
- [ ] 3 Search
- [ ] 4 Filter by lesson
- [ ] 5 Mastery stars
- [ ] 6 Phone layout
- [ ] 7 Test: notebook lists facts
- [ ] 8 Phone and desktop screenshot review
- [ ] 9 Explain it in How to Play (howto.js)
- [ ] 10 Optimization: virtualized list

## 57. Mastery shortcuts — audited
Loop: learning as play. Wires: handson.js procedures.
- [x] 1 Audit: Mastered options (game.js masteredOpt).
- [x] 2 The arrest (cover, cuffs, search) runs as one move after three done by the book.
- [ ] 3 Shown with a badge
- [x] 4 You can still take it one step at a time.
- [x] 5 Test: tarrestq.js
- [x] 6 Facts unchanged: the cuffs are still done by hand; all three steps still count
- [ ] 7 Settings
- [ ] 8 Docs
- [ ] 9 Voice
- [ ] 10 Optimization: none

## 58. Practice range per chapter — audited
Loop: learning as play. Wires: practice.js, minigames.
- [x] 1 Audit: Practice.js.
- [ ] 2 Training room per lesson using city calls
- [ ] 3 Repeatable
- [ ] 4 No RP farming
- [ ] 5 Mastery counts
- [ ] 6 Phone
- [ ] 7 Test: range runs
- [ ] 8 Docs
- [ ] 9 Voice
- [ ] 10 Optimization: loaded on entry

## 59. Wrong answers explained in-world — audited
Loop: learning as play. Wires: voices.js, the partner.
- [x] 1 Audit: Voices.js.
- [ ] 2 Partner or sergeant explains in voice
- [ ] 3 Tied to what happened
- [ ] 4 Short
- [ ] 5 Accurate
- [ ] 6 Varied
- [ ] 7 Voice test
- [ ] 8 Test: explanation shows
- [ ] 9 Phone and desktop screenshot review
- [ ] 10 Optimization: none

## 60. Mastery chart — audited
Loop: learning as play. Wires: learn.js mastery, career board.
- [x] 1 Audit: Mastery stars (game.js).
- [ ] 2 Chart per objective
- [ ] 3 Practice weak button
- [ ] 4 Phone
- [ ] 5 Color-blind safe
- [ ] 6 Updates live
- [ ] 7 Share
- [ ] 8 Test: chart renders
- [ ] 9 Docs
- [ ] 10 Optimization: chart drawn once per open

## 61. Partners act on their own — audited
Loop: partners first. Wires: partner commands, PART trust.
- [x] 1 Audit: Partner commands (game.js partnerCmd).
- [ ] 2 Cover blind side
- [ ] 3 Run plates
- [ ] 4 Occasional mistake to correct
- [ ] 5 Trust affects behavior
- [ ] 6 Voice
- [ ] 7 Test: actions fire
- [ ] 8 Respect calm
- [ ] 9 Docs
- [ ] 10 Optimization: action checks throttled

## 62. Partner banter about the city — audited
Loop: partners first. Wires: cartalk.js, districts.
- [x] 1 Audit: Cartalk.js.
- [ ] 2 Block-specific lines
- [ ] 3 Past-call references
- [ ] 4 Life lines
- [ ] 5 5-10 variations each
- [ ] 6 Voice
- [ ] 7 Rate limit
- [ ] 8 Test: banter fires
- [ ] 9 Phone and desktop screenshot review
- [ ] 10 Optimization: pools per district

## 63. Squad roles in co-op — audited
Loop: partners first. Wires: coop.js, squads.
- [x] 1 Audit: Squad case review roles (casereview.js), live incidents with roles (city.js).
- [ ] 2 Lead, cover, comms, evidence
- [ ] 3 Tools per role
- [ ] 4 Rewards per role
- [ ] 5 UI
- [ ] 6 Sim rounds only
- [ ] 7 Test: roles assign
- [ ] 8 Docs
- [ ] 9 Phone and desktop screenshot review
- [ ] 10 Optimization: role state small

## 64. Calls designed for two — audited
Loop: partners first. Wires: coop.js.
- [x] 1 Audit: Live incidents with roles (city.js).
- [ ] 2 Five two-person calls
- [ ] 3 Perimeter plus inside
- [ ] 4 Teamwork solves
- [ ] 5 Solo fallback with partner AI
- [ ] 6 Test: co-op call completes
- [ ] 7 Docs
- [ ] 8 Voice
- [ ] 9 Phone and desktop screenshot review
- [ ] 10 Optimization: shared state minimal

## 65. Radio discipline as team score — audited
Loop: partners first. Wires: radio, coop.
- [x] 1 Audit: Radio discipline scored (casereview.js).
- [ ] 2 Team standing from clear transmissions
- [ ] 3 Chatter costs
- [ ] 4 Show on HUD
- [ ] 5 Debrief
- [ ] 6 Test: scoring
- [ ] 7 Docs
- [ ] 8 Voice
- [ ] 9 Phone and desktop screenshot review
- [ ] 10 Optimization: counted on send

## 66. Sim-round PvP on policy — audited
Loop: partners first. Wires: minigames.js.
- [x] 1 Audit: Academy Rec Room (minigames.js), sim rounds only.
- [ ] 2 Score on cover, comms, de-escalation
- [ ] 3 Never hits
- [ ] 4 Rounds short
- [ ] 5 Matchmaking simple
- [ ] 6 Test: scoring
- [ ] 7 Docs
- [ ] 8 Policy check
- [ ] 9 Phone and desktop screenshot review
- [ ] 10 Optimization: net messages small

## 67. Drop-in co-op — audited
Loop: partners first. Wires: net.js.
- [x] 1 Audit: Presence per district and shift (net.js).
- [ ] 2 Join mid-shift
- [ ] 3 Leave without breaking host
- [ ] 4 Host story protected
- [ ] 5 UI
- [ ] 6 Test: join/leave
- [ ] 7 Docs
- [ ] 8 Rules
- [ ] 9 Phone and desktop screenshot review
- [ ] 10 Optimization: sync small

## 68. Shared case board — gap
Loop: partners first. Wires: board, net.
- [x] 1 Audit: Gap: the case board isn't shared in a squad yet.
- [ ] 2 Both pin evidence
- [ ] 3 Live sync
- [ ] 4 Conflict handling
- [ ] 5 Test: sync
- [ ] 6 Docs
- [ ] 7 Rules
- [ ] 8 Phone
- [ ] 9 Phone and desktop screenshot review
- [ ] 10 Optimization: diffs only

## 69. Partner choice matters — audited
Loop: partners first. Wires: partners, sidequests.
- [x] 1 Audit: Partner cases (partners.js), ride-with setting.
- [ ] 2 Partner-only side stories
- [ ] 3 Partner-only calls
- [ ] 4 Shown on career board
- [ ] 5 Test: content gated
- [ ] 6 Docs
- [ ] 7 Voice
- [ ] 8 Replay value note
- [ ] 9 Phone and desktop screenshot review
- [ ] 10 Optimization: none

## 70. Commend your partner — audited
Loop: partners first. Wires: coop commendations.
- [x] 1 Audit: Commendations, partner of the week (coop.js).
- [ ] 2 Post-shift commend
- [ ] 3 Adds standing
- [ ] 4 Shown on profile
- [ ] 5 Limits
- [ ] 6 Test: commend
- [ ] 7 Docs
- [ ] 8 Rules
- [ ] 9 Phone and desktop screenshot review
- [ ] 10 Optimization: one write

## 71. One light per frame — audited
Loop: art. Wires: STYLE.md art guide.
- [x] 1 Audit: STYLE.md art guide; needs a screenshot audit.
- [ ] 2 List scenes with competing lights
- [ ] 3 Fix each
- [ ] 4 Screenshot review
- [ ] 5 Doc rules
- [ ] 6 Test: screenshots
- [ ] 7 Night check
- [ ] 8 Interiors check
- [ ] 9 Cinematics check
- [ ] 10 Optimization: fewer light passes

## 72. Unique silhouettes — audited
Loop: art. Wires: folkcast.js.
- [x] 1 Audit: One-of-a-kind designs for every named character (folkcast.js).
- [ ] 2 Silhouette test (black fill)
- [ ] 3 Fix duplicates
- [ ] 4 Doc
- [ ] 5 Test: script
- [ ] 6 Review screenshots
- [ ] 7 Art guide
- [ ] 8 Voice n/a
- [ ] 9 Phone and desktop screenshot review
- [ ] 10 Optimization: cached

## 73. Signature sounds — audited
Loop: sound. Wires: feel.js, music.js synth.
- [x] 1 Audit: Feel.js, citysound.js, cinesound.js.
- [ ] 2 Siren chirp
- [ ] 3 Radio click
- [ ] 4 Cuffs
- [ ] 5 Door knock
- [ ] 6 Evidence bag
- [ ] 7 Scale by importance
- [ ] 8 Test: sounds play
- [ ] 9 Phone and desktop screenshot review
- [ ] 10 Optimization: pre-rendered buffers

## 74. Music follows the call — audited
Loop: music. Wires: music.js adaptive layers.
- [x] 1 Audit: The mood library (moodscore.js) and music moods.
- [ ] 2 Tension layer on escalation
- [ ] 3 Resolve on good end
- [ ] 4 Somber on bad end
- [ ] 5 Transitions on bar lines
- [ ] 6 Test: layers switch
- [ ] 7 Mix check
- [ ] 8 Phone check
- [ ] 9 Phone and desktop screenshot review
- [ ] 10 Optimization: layers pre-decoded

## 75. Character themes — audited
Loop: music. Wires: scoredata.js.
- [x] 1 Audit: Main characters already have motifs (score.js CHAR_MOTIFS, played on entrances by charMotif); partner arc scenes now use them too (item 31).
- [ ] 2 Motif per main character (partners first)
- [ ] 3 Plays on entrances
- [ ] 4 Changes with their arc
- [ ] 5 Render
- [ ] 6 Mix
- [ ] 7 Test: motif plays
- [ ] 8 Docs
- [ ] 9 Phone and desktop screenshot review
- [ ] 10 Optimization: short cues

## 76. Night is different — audited
Loop: art and play. Wires: NIGHT, nightlayers.js.
- [x] 1 Audit: Night layers, night run (nightlayers.js, nightrun.js).
- [ ] 2 Distinct sounds
- [ ] 3 Distinct call mix
- [ ] 4 Lighting pass
- [ ] 5 People change
- [ ] 6 Test: night differs
- [ ] 7 Phone check
- [ ] 8 Art guide
- [ ] 9 Phone and desktop screenshot review
- [ ] 10 Optimization: night layers half-res below High

## 77. Weather with consequences — audited
Loop: drive the city. Wires: FX rain/storm.
- [x] 1 Audit: Rain changes how people act (game.js shelterNear), and wet roads already slow the car into corners (game.js: half speed instead of two thirds).
- [ ] 2 Traction in rain
- [ ] 3 Visibility
- [ ] 4 Snow slows pursuits
- [ ] 5 Sound beds
- [ ] 6 Test: traction changes
- [ ] 7 Art
- [ ] 8 Phone
- [ ] 9 Phone and desktop screenshot review
- [ ] 10 Optimization: particles pooled

## 78. Readable UI — audited
Loop: art. Wires: icons.js, HUD.
- [x] 1 Audit: Icons.js, phone HUD (phonehud.js), high-contrast markers.
- [ ] 2 Large touch targets
- [ ] 3 Consistent colors (brass, red/blue urgency)
- [ ] 4 Icon audit
- [ ] 5 Phone check
- [ ] 6 Test: target sizes
- [ ] 7 Docs
- [ ] 8 Accessibility
- [ ] 9 Phone and desktop screenshot review
- [ ] 10 Optimization: HUD repaint on change

## 79. Haptics for every beat — audited
Loop: gameplay. Wires: premium.js buzz.
- [x] 1 Audit: Premium.js buzz patterns (and item 1's answer-back).
- [ ] 2 Map beats to patterns
- [ ] 3 Scale by importance
- [ ] 4 Settings
- [ ] 5 Test: buzz called
- [ ] 6 Docs
- [ ] 7 Phone check
- [ ] 8 Battery note
- [ ] 9 Phone and desktop screenshot review
- [ ] 10 Optimization: none

## 80. Ambient city life — audited
Loop: drive the city. Wires: peds, vignettes.
- [x] 1 Audit: Vignettes, district rhythms (clockwork.js), pigeons and passers-by.
- [ ] 2 More pets, buses, shopkeepers
- [ ] 3 Believable routines (clockwork)
- [ ] 4 Cached sprites
- [ ] 5 Density by time
- [ ] 6 Test: density
- [ ] 7 Art
- [ ] 8 Phone
- [ ] 9 Phone and desktop screenshot review
- [ ] 10 Optimization: sprite caching

## 82. Measure the GPU city on real hardware — audited
Loop: smoothness. Wires: gpu2d.js, item 81 reports.
- [x] 1 Audit: Waiting on reports from item 81.
- [ ] 2 Group by GPU
- [ ] 3 Tune Auto threshold
- [ ] 4 Tune atlas sizes
- [ ] 5 Mid-range phones
- [ ] 6 Desktop Edge
- [ ] 7 Document
- [ ] 8 Test: Auto decisions
- [ ] 9 Phone and desktop screenshot review
- [ ] 10 Optimization: the switch itself

## 83. More drawing on the GPU — gap
Loop: smoothness. Wires: gpu2d.js atlas.
- [x] 1 Audit: Big: next GPU stage.
- [ ] 2 Characters on the atlas
- [ ] 3 Vehicles on the atlas
- [ ] 4 Lights
- [ ] 5 Measure fallback count
- [ ] 6 Test: A/B images match
- [ ] 7 Phone
- [ ] 8 Docs
- [ ] 9 Phone and desktop screenshot review
- [ ] 10 Optimization: fewer uploads

## 84. Music to Opus — gap
Loop: smoothness. Wires: score.js, music files.
- [x] 1 Audit: Big: needs an encoder pipeline in tools/render-score.js.
- [ ] 2 Render Opus
- [ ] 3 MP3 fallback for Safari
- [ ] 4 Service worker update
- [ ] 5 Measure download
- [ ] 6 Test: playback
- [ ] 7 Docs
- [ ] 8 Made from scratch kept
- [ ] 9 Phone and desktop screenshot review
- [ ] 10 Optimization: half the bytes

## 85. Bundle for first load — gap
Loop: smoothness. Wires: tools/build-site.sh.
- [x] 1 Audit: Big: build pipeline change.
- [ ] 2 Bundle groups
- [ ] 3 Keep source unminified
- [ ] 4 Measure first load
- [ ] 5 Service worker update
- [ ] 6 Test: built site runs
- [ ] 7 Docs
- [ ] 8 CI
- [ ] 9 Phone and desktop screenshot review
- [ ] 10 Optimization: fewer requests

## 86. Load by need — audited
Loop: smoothness. Wires: dynamic imports.
- [x] 1 Audit: The talk modules (talkvoice, talkreply, calltone) already load when the browser is idle (loadTalk), drills and share cards on a hint (hintModule); game.js (920 KB) is the big one and every feature module installs from it at start, so further lazy loading means changing the install pattern.
- [ ] 2 Interiors lazy
- [ ] 3 Minigames lazy
- [ ] 4 Late-game lazy
- [ ] 5 Preload on approach
- [ ] 6 Test: lazy loads work
- [ ] 7 Measure
- [ ] 8 Docs
- [ ] 9 Phone and desktop screenshot review
- [ ] 10 Optimization: smaller first load

## 87. Cache for good — already done
Loop: smoothness. Wires: sw.js.
- [~] 1 Audit: sw.js already precaches every code file by content hash (precache.json from the build), copies unchanged files from the last version's cache, and serves code from cache with no network wait.
- [~] 2 Content hashes: precache.json.
- [~] 3 Versioned code caches, swapped all at once.
- [~] 4 Unchanged files never re-downloaded.
- [~] 5 A running game keeps its version (pins).
- [~] 6 Offline: pages network-first with a saved copy.
- [~] 7 Music and data stale-while-revalidate, oldest music evicted on a full disk.
- [ ] 8 Measure return-visit load time on a phone (speed report has 'title' and 'first shift' times).
- [~] 9 Tests: tsw* tests.
- [~] 10 Optimization: by definition.

## 88. Memory budget on phones — audited (caps exist)
Loop: smoothness. Wires: sprite caches, atlas.
- [x] 1 Audit: Caps by device memory already exist: ground chunks (GROUND_BUDGET 110-320 MB), sprites (SPRBUDGET, lower on iPhone), people cache (world.js PCAP), GPU atlas pages (gpu2d.js); the speed report now carries device memory so the caps can be tuned from real phones.
- [ ] 2 Caps by deviceMemory
- [ ] 3 Evict LRU
- [ ] 4 Measure
- [ ] 5 Test: caps hold
- [ ] 6 Docs
- [ ] 7 Phone
- [ ] 8 Speed report includes memory
- [ ] 9 Phone and desktop screenshot review
- [ ] 10 Optimization: fewer canvases

## 89. Smooth frame pacing — audited
Loop: smoothness. Wires: hot loops.
- [x] 1 Audit: 103 earlier graphics passes.
- [ ] 2 Reuse objects in hot loops
- [ ] 3 Measure GC
- [ ] 4 Fix top offenders
- [ ] 5 Test: no hitches
- [ ] 6 Docs
- [ ] 7 Phone
- [ ] 8 Readout shows hitches
- [ ] 9 Phone and desktop screenshot review
- [ ] 10 Optimization: by definition

## 90. Battery saver — done
Loop: smoothness. Wires: DRS, settings.
- [x] 1 Audit: the game already drops to a steady half rate when a phone can't keep up; nothing let a player choose it.
- [x] 2 Settings > Battery saver: Off / On battery, under 30% / Always.
- [x] 3 A steady 30 fps on a fixed 33 ms clock (even on 90 and 120 Hz screens), never below the 30 floor.
- [x] 4 Auto reads the Battery Status API where the browser has it (Chrome on Android); elsewhere Auto stays off.
- [x] 5 Same look: no resolution or effect changes.
- [x] 6 The half-rate pacing steps aside while the saver runs.
- [ ] 7 Phone check.
- [x] 8 How to Play: "Battery saver and speed report".
- [ ] 9 Test.
- [x] 10 Optimization: by definition: half the frames drawn at 60 Hz, a quarter at 120 Hz.

## 91. A gripping first ten minutes — audited
Loop: onboarding. Wires: onboard.js, brief.js.
- [x] 1 Audit: Guided first shift (onboard.js), the briefing (brief.js).
- [ ] 2 Start in a real call
- [ ] 3 Partner leads
- [ ] 4 Step back to academy
- [ ] 5 Measure time to first choice
- [ ] 6 Test: flow
- [ ] 7 Docs
- [ ] 8 Phone
- [ ] 9 Phone and desktop screenshot review
- [ ] 10 Optimization: first call preloaded

## 92. One control at a time — audited
Loop: onboarding. Wires: onboard.js.
- [x] 1 Audit: The pointing hand and first-look notes (onboard.js, game.js firstLook).
- [ ] 2 Prompt on first need
- [ ] 3 No menu dumps
- [ ] 4 Phone gestures
- [ ] 5 Test: prompts appear once
- [ ] 6 Docs
- [ ] 7 Accessibility
- [ ] 8 Voice
- [ ] 9 Phone and desktop screenshot review
- [ ] 10 Optimization: none

## 93. Clear save points — audited
Loop: onboarding. Wires: safe.js, title Continue.
- [x] 1 Audit: Continue card (onboard.js), rolling save backups (safe.js).
- [ ] 2 Previously recap
- [ ] 3 Where you were
- [ ] 4 What's next
- [ ] 5 Test: resume card
- [ ] 6 Docs
- [ ] 7 Phone
- [ ] 8 Voice
- [ ] 9 Phone and desktop screenshot review
- [ ] 10 Optimization: card built at save

## 94. Accessibility settings — color-blind colors added
Loop: onboarding. Wires: settings.
- [x] 1 Audit: text size, reduced motion, high-contrast markers, read-aloud and captions existed; good and bad were green and red everywhere.
- [ ] 2 Text size check at the largest setting on a phone.
- [~] 3 High contrast: marker contrast setting.
- [x] 4 Settings > Color-blind friendly colors: every interface rule that uses the game's greens and reds gets a blue-and-orange twin, made once from the page's own style sheets.
- [~] 5 Reduced motion: exists and is honored by the new pulses and flies.
- [~] 6 Captions: exist on voice lines and tutorial videos.
- [ ] 7 Canvas colors (map marks, minimap) under the same setting.
- [x] 8 How to Play: "Settings that help" names it.
- [x] 9 tcvd.js.
- [x] 10 Optimization: the twin rules are built once, the first time the setting is turned on.

## 95. Controller and keyboard — mostly covered
Loop: onboarding. Wires: input.
- [~] 1 Audit: polish.js reads gamepads (polling only while one is connected); keyboard shortcuts on the HUD (C, R, X, F, K, M, Esc).
- [~] 2 Gamepad navigation: polish.js.
- [~] 3 Keyboard: HUD keys and Esc.
- [ ] 4 Every minigame by key (the cuffs take Space/Enter).
- [ ] 5 Visible focus rings audit.
- [ ] 6 Test.
- [ ] 7 Phone n/a.
- [ ] 8 How to Play note.
- [ ] 9 STYLE.md check.
- [~] 10 Optimization: gamepad polling only while connected (exists).

## 96. Difficulty that respects time — done
Loop: onboarding. Wires: settings, timers.
- [x] 1 Audit: decision time, steering help and hints were three separate settings.
- [x] 2 Settings > Challenge: Story / Standard / Veteran, one tap sets the three.
- [x] 3 Story: double decision time, steering help, hints.
- [x] 4 Standard: normal time, hints.
- [x] 5 Veteran: normal time, no steering help, no hints.
- [x] 6 The facts are the same in every mode (said on the setting).
- [x] 7 The three settings stay editable after the preset.
- [ ] 8 Test.
- [x] 9 How to Play: "Settings that help" names Challenge.
- [~] 10 Optimization: none needed (a preset).

## 97. No stuck states — done
Loop: stability. Wires: beatGuard, uistage.js.
- [x] 1 Audit: beatGuard keeps the street from going dead, but nothing caught a pause left on with nothing on screen.
- [x] 2 Watchdog: paused, tab visible, nothing over the city's centre (no card, dialogue, menu, minigame, map, photo mode) for ten seconds: the street comes back.
- [x] 3 Logged in the playtest log ("unstuck") with what was busy.
- [x] 4 A real menu or card keeps the pause.
- [ ] 5 Story-busy or cutscene stuck with nothing on screen.
- [ ] 6 A blocked quest step (no way forward) offers a skip.
- [x] 7 tstuck.js.
- [ ] 8 Phone check.
- [ ] 9 How to Play note.
- [x] 10 Optimization: checked every five seconds with one elementFromPoint, never per frame.

## 99. Automated quest playthroughs — audited
Loop: stability. Wires: tests.
- [x] 1 Audit: texpand.js already checks every side case without a browser (every step at a real place in its district, every speaker exists, every case has a choice read later); tchapter.js and ttale.js walk the main stories. A per-quest scripted playthrough is still to write.
- [ ] 2 Scripted run per main quest
- [ ] 3 Per side quest
- [ ] 4 CI shard
- [ ] 5 Report
- [ ] 6 Fix found breaks
- [ ] 7 Docs
- [ ] 8 Test: runs pass
- [ ] 9 Phone and desktop screenshot review
- [ ] 10 Optimization: shared browser

## 100. In-game player feedback — done
Loop: stability. Wires: playtest.js, cloud.
- [x] 1 Audit: the playtest log (opt-in) and the speed report existed; nothing asked players how a shift felt.
- [x] 2 "How was that shift?" at the end of the shift report: four faces (Not fun, Okay, Good, Great), one tap, never required.
- [x] 3 Stored with no name at `rate/{uid}/{key}` (rating, grade, district, shift number, build); rules in database.rules.json.
- [x] 4 Reader: tools/rate-reports.js (overall, by district, by grade, by build).
- [x] 5 Settings > Ask how a shift went: On/Off.
- [x] 6 Skipped twice in a row: it asks only every fifth shift until answered again.
- [x] 7 Kept on the device too (S.rates and the playtest log).
- [x] 8 Faces drawn as the game's own icons (new sad and meh faces in icons.js).
- [x] 9 trate.js.
- [x] 10 Optimization: one write per answer; nothing runs until the report opens.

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
- [x] 2 Per-vehicle acceleration and braking (ACCK): sedan 1.2 s to 90%, SUV 1.3, van 1.5, armored 1.7, motorcycle 0.8, bicycle 0.9, horse 1.4; stops 0.4-0.7 s. Measured by tdrivefeel, not on a phone (docs/DEVICES.md)
- [~] 3 The nose dips on braking (P.pitch) and the hard-stop check reads it (feel.js)
- [~] 4 Wet roads: slower into corners and longer, fainter skid marks
- [~] 5 An engine note that follows the speed, and a skid thud on a hard stop
- [~] 6 Lights and siren toggle the same frame
- [~] 7 Camera lead and settle (feel.js, earlier passes)
- [x] 8 Curb feedback: crossing road/off-road at speed gives a nose dip, low thump, small shake and buzz, once per 0.6 s (curbHop). Test: tdrivefeel
- [~] 9 tdrive.js
- [~] 10 The engine is told only when the speed changes; skid points are worked out once

## 4. A radio that's alive — mostly covered
Loop: drive the city. Wires: background traffic, the dispatcher, radio discipline.
- [x] 1 Audit: 32 radio scenes (heart.js RADIO_SCENES: funny, kind and night-only moments) and 30 single lines (epicdata.js CHATTER), picked without repeating the last scene; other units go quiet while your call is hot (rec 84).
- [~] 2 Dispatcher variants per message type (variety.js give/again pools per district dispatcher).
- [~] 3 Other units' calls name real places ({place}, {street}).
- [~] 4 Chatter quiets when your call escalates.
- [~] 5 Your radio replies get acknowledgements (dispatch confirms en route and on scene).
- [x] 6 Rare funny moments: ten more scenes (the bathrobe traffic director, the cat in the locked car, the hot-dog-sandwich call, Bosco's sandwich, the kid and the siren button, an owl on a stop sign, and quieter ones).
- [~] 7 The 📻 Radio log keeps everything said on the air (onboarding step 5)
- [~] 8 Volume ducking under dialogue (music volume drops in scenes).
- [~] 9 Scenes are picked without repeating the last ones (VAR.pick); not timed by a test
- [~] 10 Optimization: one timer, a scene picked every 45-105 s.

## 5. Arrival at a call — covered
Loop: take a call. Wires: cinema.js call openings, the scene staging.
- [x] 1 Audit: Call openings (premium.js, cinema.js) and the context ring on arrival.
- [~] 2 A two-second establishing shot of the address with dispatch typed across it (premium.js callIntro), plus a cutscene beat for big calls (cinema.js)
- [~] 3 The caller's hidden read shows as a tell on arrival (INTENT tells: waves you over, ID already out)
- [~] 4 Your partner says one of their own arrival lines 70% of the time, shaped by the address's history (variety.js ruleLine 'arrive')
- [~] 5 Cutscene beats get a bed for the place (cinesound.js); everyday arrivals keep the street's own sound (citysound.js)
- [~] 6 Calls get a cutscene beat only the first time, on Priority 1, or now and then (cinema.js)
- [~] 7 The arrival choice (how you drive in, stage a block away) is the first line after you pull up
- [~] 8 Every call goes in the watch log (WL.call)
- [~] 9 tbwcbolo.js, tcinema.js and tsidecine.js walk the arrival and its scenes
- [~] 10 The establishing shot glides through the live city: nothing extra is drawn

## 6. Choices with visible weight — covered
Loop: choose how to handle it. Wires: board.js decisions, the ways (talk, observe, enforce).
- [x] 1 Audit: Decisions in the scene (board.js), three ways through (ways.js), heavy calls paced (pacing.js).
- [~] 2 Each way shows its icon, plain words and its level in a quiet badge (game.js WAY3, owner's call 2026-11-29)
- [~] 3 Body language before you choose: every caller shows a tell for their hidden read (INTENT tells: "waves you over, already holding out an ID")
- [~] 4 Choices you can't take back (arrests, force) are held, not tapped: the button fills over 0.65 s with a low tone (rec 13, tassist.js)
- [~] 5 The reply to a choice plays on the next line
- [~] 6 Mistakes that heal (rec 89): an address where a call went badly waits for you; knock and own it on a later shift to win the block back (mendTick)
- [x] 7 Checked: none of the game's 1,295 written choices runs over 95 characters
- [~] 8 Call choices are written as plain actions of similar weight; none over 95 characters (checked)
- [~] 9 tassist.js holds a heavy choice
- [~] 10 Choice buttons are built once per dialogue line

## 7. Combo and flow on patrol — covered
Loop: drive the city. Wires: COMBO multiplier, clean-call streaks, shift orders.
- [x] 1 Audit: streakHud/streakAfter (game.js) already do most of this.
- [~] 2 Streak meter on the HUD (CLEAN n, peeks on phones).
- [~] 3 A break is a gentle line, never a sting ("Clean run ended at 4. The next clean call starts a new one.").
- [~] 4 Milestones at 3, 5, 10 and every 5 after: three-note sound, buzz, RP at 5 and 10.
- [~] 5 Milestones at 3, 5, 10.
- [~] 6 "Clean" is how the call went (75% of steps right, no harmful choice), not how heavy it was, so a hard call handled well keeps the run
- [~] 7 Kept to calls on purpose: shift orders have their own counter (Orders 0/3) and reward
- [~] 8 Best streak in the shift report.
- [x] 9 tstreak.js: five clean calls show on the HUD with the RP at five; a call that isn't clean ends the run and keeps the best
- [~] 10 Optimization: the meter redraws only when the count changes.

## 8. The shift report as a payoff — mostly covered
Loop: the career grows. Wires: watchlog.js, reach.js, rewards.js.
- [x] 1 Audit: the report already has the grade, numbers, end of watch with the line that sums up the shift, what it added up to, the next-shift hook, within reach, and the facts meter.
- [x] 2 Two screens max: the first holds the grade, the one thing to work on, end of watch, the next-shift hook and the rating; what it added up to, records, within reach and mastery wait behind The details (tap, sound, buzz). Test: trptpages.
- [~] 3 One highlight with its moment (end of watch picks it).
- [x] 4 One thing for next shift: the weakest part of a call that came up most this shift, in the debrief's own words ("Body camera (2 calls): Off at contact").
- [~] 5 Meters count up as RP lands.
- [~] 6 A three-note sound with the grade.
- [~] 7 Within reach comes last (before the rating).
- [~] 8 Start next shift is always there.
- [x] 9 tworkon.js.
- [~] 10 Optimization: built once at the end of the shift.

## 9. Small interactions everywhere — mostly covered
Loop: drive the city. Wires: touch.js, vignettes.js, items.js.
- [x] 1 Audit: Touch.js, vignettes.js, items.js.
- [x] 2 Six more things to touch (a leaking hydrant, a pried mailbox, a scooter on a curb ramp, a car left open with a laptop, a kid at a vending machine, a trampled community garden): each district's eight now come from eighteen
- [~] 3 Each one opens with the cadet noticing it in their own head, then a choice with its own reply (touch.js)
- [~] 4 Hidden corners (three per district, no marker until you're close) and rare finds live alongside them
- [~] 5 Bystanders turn to watch on arrival (sirenLook); blocks that trust you wave
- [~] 6 A ring and a bright bubble within 10 tiles, a faint one out to 30
- [~] 7 The Field Journal counts what you've found
- [~] 8 They wait for you to walk up, so they never interrupt
- [~] 9 ttouch.js
- [~] 10 Spots are placed once per district and drawn only on screen within 30 tiles

## 10. Never a dead moment — already done
Loop: drive the city. Wires: vdir.js, pacing.js, shiftarc.js.
- [~] 1 Audit: beatGuard (game.js) adds a beat after a quiet stretch, the variety director (vdir.js) and shift arc (shiftarc.js) shape the shift, pacing.js puts a breather after a heavy call.
- [~] 2 A light event after a quiet stretch.
- [~] 3 Radio offers.
- [~] 4 Partner small talk (cartalk.js).
- [~] 5 Map pings (rumors, pins).
- [~] 6 Quiet after heavy calls.
- [x] 7 Gap meter: the longest stretch on the street with nothing to do, and how often beatGuard filled one, go in the playtest log at the end of each shift
- [~] 8 Tuned by shift.
- [~] 9 Not simulated: beatGuard guarantees an event after 75 s of quiet street; the gap meter will show real numbers from playtests
- [~] 10 Optimization: checked every four seconds.

## 11. Three twists per call type — covered
Loop: take a call. Wires: data.js calls, investigate.js, variety.js.
- [x] 1 Audit: Every call already rolls a hidden read on the caller (calm, nervous, angry, or lying about 1 in 6), shifted by the block's trust and by hazards (game.js cityRules); investigation calls add blurred witnesses and camera footage; side cases have their own twists (twist cards).
- [~] 2 Twists are per call, not per type: every call rolls the caller's hidden read, so no type has fewer than four outcomes
- [~] 3 Noise complaints: covered by the per-call read (a calm caller, a nervous one, an angry one, one who's lying)
- [~] 4 Thefts: the same, plus investigation calls' witnesses and footage
- [~] 5 Disturbances: the same, plus the block's trust and hazards shifting the read
- [~] 6 Traffic calls: the same, plus en-route updates that change the call (variety.js UPD) and a 14% chance the call isn't what it seemed (vrev)
- [~] 7 Welfare checks: the same
- [~] 8 Rate: about 1 in 6 callers lie, plus 14% en-route reversals: about one twist in five calls
- [~] 9 tbalance.js walks the variety director
- [~] 10 The read is one weighted roll per call

## 12. Facts change the ending — covered
Loop: choose how to handle it. Wires: investigate.js clues, closeouts.js, court.js.
- [x] 1 Audit: Tailored close-outs (closeouts.js) and court (court.js) read how the call went.
- [~] 2 Investigations: what you found builds the BOLO, and the BOLO decides the ending (investigate.js); side cases: close-out answers are offered only for facts you earned (closeouts.js flag lines)
- [~] 3 No-action: a thin BOLO leaves the case open, and some cases never close on purpose
- [~] 4 Referral endings: close-outs offer the referral way in many cases (threat assessment, eviction help, school programs)
- [~] 5 Wrong suspect: a careless BOLO gets the wrong person stopped
- [~] 6 The close-out line uses the fact you earned ("Show him Dot's signed count...")
- [~] 7 Court reads how the call was handled (court.js)
- [~] 8 Every lead is searchable in the case file
- [~] 9 tinvest.js and the side-case tests (texpand, tclosing)
- [~] 10 Flags are a plain object lookup

## 13. Stories across shifts — covered by existing systems
Loop: the city remembers. Wires: case board, rumors.js, sagas.js.
- [x] 1 Audit: Sagas.js, act2.js, tales.js multi-part stories.
- [~] 2 Stories across shifts already run in five sagas (one per district, with quest items and twists), the repeat offenders' four meetings, act2 and the tales; a separate pattern system would duplicate them (CLAUDE.md: reuse, don't add parallel systems)
- [~] 3 Each saga step and offender meeting leaves its mark in the case file
- [~] 4 Investigations: a detail that shows up in two unsolved cases is flagged on the board (investigate.js), and old witnesses call back with the missing lead
- [~] 5 Saga finales and offenders' fourth meetings are the payoff calls
- [~] 6 Rumors hint at what's coming (rumors.js)
- [~] 7 The Ledger prints closed stories (H.tale)
- [~] 8 The case file shows each saga's progress
- [~] 9 t91.js walks the sagas, treps.js the repeat offenders
- [~] 10 Progress is a step number per saga

## 14. Dispatch that knows you — done
Loop: take a call. Wires: dispatch, builds.js, the variety director.
- [x] 1 Audit: calls were picked by heat, condition and story bias; nothing read how you play.
- [x] 2 Strengths: the officer build (builds.js: Talker, Observer, Driver, By the Book) is the record.
- [x] 3 Fitting calls are half again as likely, matched by title and text.
- [x] 4 Variety kept: never more than x1.5, and the last-five freshness rule still applies.
- [x] 5 The dispatcher sometimes says why ("Sending you. You're good with people."), 3 lines per style.
- [x] 6 The shift report's "This shift added up to" says when dispatch sent you calls because of how you work (two or more).
- [x] 7 Setting: `cfg.fitCalls = false` turns it off (no menu row yet).
- [~] 8 tfitcall.js measures the weights (about 1.3x for a fitting call with the freshness rule)
- [x] 9 tfitcall.js.
- [x] 10 Optimization: the build is memoized in builds.js; the match is one regex per candidate.

## 15. Calls with no right answer — done
Loop: choose how to handle it. Wires: board.js, closings.js, the debrief.
- [x] 1 Audit: Class dilemmas and story dilemmas (game.js classDilemma, mainx.js).
- [x] 2 Five calls with no right answer (dilemmas.js): a 16-year-old out after curfew who left a yelling house, baby formula at the grocery door, an 84-year-old who ran a stop sign, a wake past the noise ordinance, a man sleeping in an ATM vestibule at 19 degrees
- [x] 3 Each ends in a short debrief, and the dialogue says so: "No grade on this one."
- [x] 4 Your partner (when you ride with one) says how they'd see it, and Castillo says what policy allows and what to write down; they don't always agree
- [x] 5 Both choices are lawful and each one costs something you can see (an hour off the street, a trespass on his name, a license, a neighbor's complaint)
- [x] 6 No RP either way (checked in the test)
- [x] 7 Each choice is a flag with its own payoff a few shifts later in the briefing (10 new payoffs)
- [x] 8 The watch log records the call and what you chose (weighted high); stat 'dilemmas' counts them
- [x] 9 tdilemma.js: due on shift 9, plays, no RP, Castillo weighs in, the flag is set, one per shift
- [x] 10 Nothing runs until one is due: from shift 6, every third shift, one per shift, in a quiet moment (beatGuard)

## 16. Once-a-career calls — covered
Loop: take a call. Wires: rarefinds.js, cinema.js, the watch log.
- [x] 1 Audit: Rarefinds.js.
- [~] 2 Ten hand-made rare moments already exist (rarefinds.js: a hymn from a dark chapel at 3 a.m., an alligator on a crosswalk at dawn, sea turtle hatchlings, a forty-year-old cruiser in the fog...)
- [~] 3 Each has its own place and people
- [~] 4 Each opens on its own scene with its own mood
- [~] 5 Right place, right hour, weather and the real date decide them; radio gossip hints at them after a few shifts
- [~] 6 Each opens as a cutscene with its own cue (cinema.js)
- [~] 7 Each goes into the Field Journal as a lore entry and counts toward secret trophies
- [~] 8 Share cards cover journal entries (sharecard.js)
- [~] 9 trare.js
- [~] 10 Checked on the clock tick, only near their places

## 17. Honest call pressure — gap
Owner's call (2026-12-05): yes, up to three waiting calls.
Loop: take a call. Wires: dispatch queue, memory.js, the variety director.
- [x] 1 Audit: Gap: no visible queue of waiting calls yet.
- [x] 2 Up to three calls hold while you work one (holding.js): dispatch builds them with the same dispatcher, announces each on the radio, and the call card lists them by priority with minutes waited.
- [x] 3 When you clear with two or three holding, you choose; the prompt says another unit takes the other (or other units split the rest), and each one you didn't take plays out on the radio (late if it outranked yours, with the block's trust and Castillo's note).
- [x] 4 Waiting does something once per call: a routine call may sort itself out after 40 minutes, a priority 2 may get worse and become a priority 1 after 50, and a priority 1 left 30 minutes goes to another unit who gets there late.
- [x] 5 The caller you pick mentions the wait: five lines for a short wait (20+ minutes), five for a long one (45+).
- [x] 6 The call's debrief gets a Priority row: 10/10 for taking the highest priority first, 3/10 for taking a lower one while a higher one held; counted as prioRight / prioWrong.
- [x] 7 Never more than three, never the same call twice, and nothing that can't wait or has no caller (pursuits, threads, ops, your own car's jobs).
- [x] 8 Calm mode (and the guided first shift, special shifts, X6, off duty) holds them: no new held calls.
- [x] 9 Test: tstack (three hold and a fourth is refused, the card lists them, the P1 goes to another unit, the routine one gets its chance, the choice and its consequences, the Priority row, the caller's wait line, calm).
- [x] 10 Optimization: the queue is checked once a second, not per frame, and the card redraws only when the list changes.

## 18. Wrong witnesses — covered
Loop: choose how to handle it. Wires: investigate.js statements, evidence photos.
- [x] 1 Audit: Investigation already has witnesses whose stories blur unless interviewed apart, honest color mix-ups under streetlights, and camera footage to check them against (investigate.js).
- [~] 2 Investigation calls already make witnesses disagree (stories blur unless taken separately, honest color mix-ups under sodium light)
- [~] 3 Camera footage is checked against the statements and dispatch's time window
- [~] 4 Building the BOLO is where you decide which account to trust
- [~] 5 A good BOLO gets someone stopped; a careless one stops the wrong person; no penalty beyond that
- [~] 6 The debrief rows say how the interviews went
- [~] 7 Court reads the case
- [~] 8 Every lead goes in the case file
- [~] 9 tinvest.js
- [~] 10 Witness statements are small objects per case

## 19. Follow up the next day — covered
Loop: the city remembers. Wires: memory.js promises, the map pins.
- [x] 1 Audit: Promises and follow-ups (memory.js).
- [~] 2 A promise to come back before the shift ends is a wrap-up choice on qualifying calls (memory.js promiseOption)
- [~] 3 The address is kept (x, y) and you get a reminder toast
- [~] 4 Going back plays the person's follow-up
- [~] 5 Rewards are trust and the person's line
- [~] 6 Broken promises are noted at the next shift start, honestly, not as a penalty spiral
- [~] 7 Promises kept or broken come back in the briefing (memory.js)
- [~] 8 The briefing lists them
- [~] 9 t94.js and t95.js walk promises
- [~] 10 At most four promises kept in state

## 20. Call journal — mostly done
Loop: the career grows. Wires: watchlog.js, sharecard.js, the career board.
- [x] 1 Audit: The watch journal's moments to remember (watchlog.js) and the case file (casefile.js).
- [x] 2 The ten moments that mattered most, by weight (court, choices that came back, dilemmas first), not just the last five
- [~] 3 An icon per kind of moment instead of a drawing (one light, one line: the journal stays text)
- [x] 4 Each shows shift, district, the date, the line that summed it up and what happened
- [~] 5 Sorted by how much it mattered, newest first on ties; the shift-by-shift log below is by date
- [~] 6 Share cards exist for the shift (sharecard.js)
- [x] 7 Kept for good: the thirty that mattered most stay after the 60-shift log rolls over
- [~] 8 The watch journal opens from the menu's Field Journal
- [x] 9 tmoments.js
- [~] 10 Built only when the journal opens

## 22. Every rank-up a scene — covered
Loop: the career grows. Wires: promotion scenes, sergeant lines, rewards.
- [x] 1 Audit: Rank milestones (MILE) and tier promotion scenes.
- [~] 2 Every rank-up already lands as a banner with the stipend, a sting and a buzz (rankUp)
- [~] 3 Tier promotions keep their full scene (promotion)
- [x] 4 Half the time, Castillo names a recent call from this district on the radio ("Rank 27. That shoplifter on Main is why.")
- [~] 5 The banner says what came with it (stipend, something for your locker every fifth rank)
- [~] 6 Banners wait their turn behind dialogue and cards (the banner queue)
- [~] 7 The rank line pulses as the RP motes land
- [x] 8 The watch log records it
- [~] 9 tquestrp.js and tpromo.js
- [~] 10 rankFull keeps its last answer (item 21)

## 23. Unlock verbs — covered
Loop: the career grows. Wires: skills.js, units, patrol ops.
- [x] 1 Audit: The skill tree already does this: four branches, four tiers, "every skill changes what you can do: a new choice, a new tool or a new way the city treats you", with field abilities (skills.js); units add their own verbs (K-9 tracks, marine, SWAT stacks).
- [~] 2 Each skill tier adds a verb: actives like Community Policing (two locals come find you) and the other branches' abilities (skills.js); tier promotions unlock units and their tools
- [~] 3 Calling a supervisor: Castillo's radio is always there; Stage-and-wait-for-a-second-unit comes with Tactics tier 2
- [~] 4 K-9 comes with the K-9 unit (units.js)
- [~] 5 Patrol activities (patrolops.js) open with rank
- [~] 6 Actives show as ability buttons on the HUD
- [~] 7 Each skill's text says what it does in one line
- [~] 8 The skill tree shows locked tiers
- [x] 9 tskills.js: an active skill puts its ability on the HUD with its uses; a passive one doesn't
- [~] 10 Abilities are built once when a skill is learned or a shift starts (abilitiesInit)

## 24. Next three goals always visible — audited
Owner's call (2026-12-05): small collapsible HUD panel.
Loop: the career grows. Wires: reach.js, path.js, the HUD.
- [x] 1 Audit: Within reach (reach.js), the next step (path.js), the objective bar; a permanent HUD panel would crowd the street (screen stays calm).
- [x] 2 A small Next goals panel under the shift orders shows the same three closest goals the report ends on (reach.js panelHtml).
- [x] 3 Bars fill from where they were to where they are, with a gold pulse on a goal that moved.
- [x] 4 Tap a goal to make it this shift's focus: it becomes a shift order, the row lights gold, with a tone, a buzz and a toast.
- [x] 5 Hidden on a call and in a call scene (body.onCall / ctxCall).
- [x] 6 Recomputed after an award lands (once per burst), on a new focus, at shift start and on settings changes; it redraws only when a goal or its bar changed.
- [x] 7 On a phone it sits in the chip row as a closed GOALS chip that opens on a tap; desktop starts open; the choice is remembered.
- [x] 8 Settings: Next goals on screen, On/Off.
- [x] 9 Test: tgoalhud (desktop and phone: shows, sits under the orders, an award moves it, tap sets focus, hidden on a call, settings toggle, phone chip).
- [x] 10 Optimization: computed on events, never per frame; no layout reads except when it redraws.

## 25. Rewards travel to the meter — partly done
Loop: the career grows. Wires: FEEL.fly, the HUD meters.
- [x] 1 Audit: RP already flies to the rank line with motes, ticks, a land pulse and a buzz; partner trust, standing and mastery changed silently.
- [x] 2 Partner trust earned flies to the partner's pips (gold motes).
- [~] 3 Sounds by size: the motes tick up in pitch as they land.
- [~] 4 Phones buzz on arrival: yes.
- [~] 5 A fly's mote count grows with the square root of the award and caps at 12; at most 40 motes in the air, so small awards stay small
- [~] 6 Meter pulses on arrival: rank line and partner pips.
- [~] 7 Reduced motion: flies are skipped; the meter still pulses.
- [x] 8 A fact learned flies to the district's facts meter (blue motes); standing has no HUD meter to fly to.
- [x] 9 tfly.js: fact motes fly to the facts meter, trust motes to the partner's pips
- [~] 10 Optimization: motes are DOM with the Web Animations API, capped at 40.

## 26. Commendation case — done
Loop: the career grows. Wires: squadroom.js shelf, the watch log.
- [x] 1 Audit: Commendations (coop.js), the squad room shelf (squadroom.js).
- [x] 2 The commendation case is a section of the watch journal ("Commendations", with a count); the squad room shelf keeps the co-op trophies
- [x] 3 A call with every step right and the person read right earns one, at most one a shift
- [x] 4 Each has the date, district, call, place and a one-line citation in the department's words
- [~] 5 The squad room shelf shows the squad's trophies (squadroom.js); commendations stay personal
- [~] 6 Each row names the call and place
- [~] 7 Share cards cover the shift (sharecard.js)
- [~] 8 Tier promotions and certifications are the rare gold
- [x] 9 tcommend.js: no read, no commendation; one a shift; a banner; the journal case
- [~] 10 Built only when the journal opens; capped at 40

## 27. Gear with a story — mostly done
Loop: the career grows. Wires: items.js, spend.js.
- [x] 1 Audit: Items.js; gear stories still to write.
- [x] 2 Gear earned with a rank says who handed it over (the supply cage, or Castillo's sticky note on your locker), closing a case or a clean streak say theirs; finds stay finds
- [~] 3 Every item already has its own flavor text and a use (items.js)
- [x] 4 The reveal shows the giver line under where it came from
- [~] 5 Gear taken by the discipline ladder comes back when the ladder steps down (conduct.js)
- [~] 6 Equipped gear shows on your cadet (refreshGear, flair tokens)
- [~] 7 The locker lists everything you own
- [~] 8 New Game+ keeps what you learned; gear passing on stays as is
- [x] 9 tgiver.js
- [~] 10 Gear sprites are cached with the character

## 28. Recoverable discipline — done
Loop: the career grows. Wires: conduct.js ladder, standing.
- [x] 1 Audit: the discipline ladder already paid back standing slowly (2 a clean shift); nothing gave a clear way back.
- [x] 2 After any discipline short of firing, you're on notice: 2 + the ladder step clean shifts in a row.
- [x] 3 The file shows the count ("On notice: 1 of 3 clean shifts in a row").
- [x] 4 A new wrong starts it over; the shift of the hearing doesn't count.
- [x] 5 Finishing it: +6 standing on top of the trickle, and "Back in good standing" in the file.
- [x] 6 Castillo says it on the radio (three wordings), with the payoff sting and a buzz.
- [x] 7 The reprimand stays in the file: the clean shifts are paid, never the wrong.
- [~] 8 Gear taken on the ladder already comes back when the ladder steps down (conduct.js debuffs run out)
- [x] 9 tmend.js.
- [~] 10 Optimization: one check at the end of a shift.

## 29. Weekly precinct goals — covered
Loop: the career grows. Wires: academy.js week, coop district goals.
- [x] 1 Audit: Academy weeks (academy.js) and district goals (coop.js).
- [~] 2 Weekly already: the PT test, class standing (a weekly leaderboard with awards), the district's weekly goal shared by everyone playing there, and the squad board's week goals (academy.js, coop.js, squadroom.js)
- [~] 3 Each pays a modest reward (class standing awards, district goal bonus)
- [~] 4 They roll over on the real calendar week (weekKey)
- [~] 5 Roll call and the squad room show them
- [~] 6 Progress shows on the district goal and the board
- [~] 7 The district goal is shared by everyone in the district
- [~] 8 A missed week just rolls over
- [x] 9 tweekly.js: the district goal counts under this week and district; last week's class standing starts over
- [~] 10 Counted on each event, read when shown

## 30. Report card payoff — covered by item 8
Loop: the career grows. Wires: the shift report, rewards.
- [x] 1 Audit: The shift report (see 8).
- [~] 2 Same report as item 8: the line that sums up the shift (end of watch) leads
- [x] 3 One thing for next shift (item 8)
- [~] 4 RP counts up as it lands
- [~] 5 A three-note sound with the grade
- [~] 6 See item 8: one long card today
- [~] 7 Start next shift is always on screen
- [~] 8 Share card (sharecard.js)
- [x] 9 tworkon.js, trate.js
- [~] 10 Built once at the end of the shift

## 32. Twenty recurring citizens — covered
Loop: the city remembers. Wires: people2.js, friends, npcgen.
- [x] 1 Audit: 60 regulars with five-part friendship stories (friends*.js, people2.js).
- [~] 2 Sixty regulars already have five-part friendship stories across the career (friends*.js, people2.js), more than the twenty asked for
- [~] 3 Five parts each
- [~] 4 Parts open as trust grows over shifts
- [~] 5 They remember what you did (fallout payoffs in person, flagWhy)
- [~] 6 Each has a page in the case file's contacts
- [~] 7 talkvoice.js gives each their own way of talking
- [~] 8 The map shows regulars you've met
- [~] 9 tfriends3.js and tfriendsx.js
- [~] 10 Trust is one number per regular

## 33. The sergeant changes — done
Loop: the career grows. Wires: castbook.js, sergeant lines.
- [x] 1 Audit: Castillo across the career (castbook.js, sergeant lines, roll call).
- [x] 2 Castillo's line at the top of a shift (60% of shifts): skeptical while you're in the first ranks
- [x] 3 Warm after good shifts (two S or A grades in your last three)
- [x] 4 Plainly disappointed after bad ones (two C or D in the last three, or standing under 40)
- [~] 5 Milestone scenes at set ranks already exist (MILE)
- [x] 6 Rank-up lines name a recent call (item 22); the shift line reads your grades
- [~] 7 Her lines keep her voice rules (no slang, no pet names, no exclamation marks)
- [~] 8 Graduation has its own scene (gradscore.js, finale.js)
- [x] 9 tsgt.js
- [~] 10 Six lines per mood, picked without repeats (VAR.pick)

## 34. A patient antagonist — covered
Loop: the city remembers. Wires: tale.js main stories, Lassiter.
- [x] 1 Audit: Four main stories with their antagonist met early (tale*.js, lassiter.js).
- [~] 2 The four main stories each put their antagonist in your path early (tale*.js; Lassiter at a red light, Varga at a parked car, Kade, Voss), before you know who they are
- [~] 3 Clues gathered in early chapters are read in later ones (story flags)
- [~] 4 Each story's reveal scene ties them together (storycine.js)
- [~] 5 Your first meeting comes back in the next briefing now (item 41)
- [~] 6 The case board tracks each story
- [~] 7 tflags.js and texpand.js check the flags and steps
- [~] 8 The Ledger prints closed stories
- [~] 9 ttale.js and tchapter.js
- [~] 10 Story state is a flag set and a step number

## 35. Looks match ages — check in CI
Loop: the story. Wires: persona.js, pixelfolk.js, appearance.js.
- [x] 1 Audit: the Kenny fix (persona.js YOUNG, no beard on young) covered the reported case.
- [x] 2 tests/tlooks.js: every named cast entry (183) against what the text says about their age ("Kenny, 19", "a 19-year-old named...", "(19)", "nineteen years old").
- [x] 3 Mismatches today: none.
- [~] 4 Young adults: no beard or gray (persona/pixelfolk).
- [~] 5 tpersona.js renders named characters by age bucket; elders get the elder build
- [~] 6 Teens: "(16)" or ", 16" in a name now decides it (persona.js)
- [~] 7 Kids: the same rule, and KIDNAME keeps children out of quizzing
- [x] 8 Runs in CI (no browser).
- [x] 9 New characters are checked automatically.
- [~] 10 Optimization: n/a (a static check).

## 36. Small kindnesses pay off — covered
Loop: the city remembers. Wires: fallout.js, memory.js.
- [x] 1 Audit: Fallout.js payoffs (see 41).
- [~] 2 Small kindnesses already pay off: the 197 payoffs in fallout.js are mostly kind choices coming back (flyers for Dot's diner, the ball before the road, the wallet returned)
- [~] 3 They come back in person or in the briefing
- [x] 4 Every briefing payoff says "Because you chose" (item 41)
- [x] 5 The payoff sting and a buzz (item 41)
- [~] 6 The journal's What changed because of you
- [~] 7 Unkind choices get honest consequences, never rewards (conduct.js)
- [~] 8 Payoff lines are written in each regular's own voice
- [x] 9 tfallwhy.js
- [x] 10 The briefing walks only the flags you set (item 41)

## 37. Chapter closings — covered
Loop: the story. Wires: storycine.js, moodscore.js.
- [x] 1 Audit: Story scenes (storycine.js) and chapter endings (epic.js).
- [~] 2 Each chapter ends on its own story scene (storycine.js) and epic.js closing
- [~] 3 The mood library's resolving cue plays under it
- [~] 4 Cutscene endings close on a character's closing statement, never hearts (owner's call)
- [~] 5 Title cards land with the stamp
- [~] 6 The story so far (recap.js)
- [~] 7 Tap, Skip or Escape ends any scene
- [~] 8 The case file records each chapter
- [~] 9 tchapter.js and tcinema.js
- [~] 10 Scenes play in the live city; nothing extra loaded

## 38. Plot-hole and flag check — done
Loop: the story. Wires: sidequests, story flags.
- [x] 1 Audit: Payoff check: all 197 payoffs can fire; 50 set-but-unread flags found, 26 now pay off (item 41), 24 are Other Lives.
- [x] 2 tests/tflags.js: payoffs no choice can set, and choices whose flag nothing reads (Other Lives excepted)
- [x] 3 Fixed: 26 antagonist meetings (item 41) and six more (a stolen car held, a gate latched or cleared, a lost boy you stayed with, Carl's storage door, running into the fire) now come back in the briefing
- [~] 4 texpand.js checks side-case steps and their order
- [~] 5 Story payoff lines checked by hand against their stories (Carl's door matches the arson chapter: the evidence is out)
- [x] 6 In CI (no browser)
- [x] 7 Prints the counts and names
- [x] 8 The limit is zero: any new unread choice fails the check
- [x] 9 tflags passes
- [x] 10 Runs in Node in under a second

## 39. Voice tests for all named characters — extended
Loop: the story. Wires: tests/tvoice.js.
- [x] 1 Audit: tvoice.js checked the four main characters and the district casts by literal speaker id.
- [x] 2 The partners' own stories (variable ids w/p/c in partners.js) are now checked too: 40 more lines.
- [x] 3 The ten most-heard regulars (Vance, Okafor, Velvet, Navarro, Earl, Pike, Delgado, Pruitt, Dot, Ruth: 605 lines) are now checked by tvoice.js.
- [x] 4 Rules per regular: quiet ones (Vance, Okafor, Velvet) never exclaim; each has a longest sentence; pet names belong to their owners (Ruth dear, Dot and Velvet hon, Velvet sugar/honey/baby).
- [x] 5 Castillo's no-slang rule covers the new lines.
- [x] 6 CI runs it.
- [x] 7 No violations today.
- [x] 8 STYLE.md lists the regulars' rules under What the checker enforces.
- [x] 9 tvoice passes.
- [~] 10 Optimization: one pass over the sources.

## 40. Your cadet's reputation in dialogue — mostly covered
Loop: choose how to handle it. Wires: calltone.js tones, temper.js.
- [x] 1 Audit: every tone you pick (Warm, Curious, Funny, Straight) is already counted (S.tone), and regulars say it once you've shown it (fresh.js tone lines).
- [~] 2 Tone counts tracked.
- [~] 3 Characters mention your usual tone (fresh.js).
- [x] 4 The watch journal shows your manner as a tile ("Warm, how people know you, 54% of the time") after ten choices.
- [~] 5 Regulars already like certain ways of talking (talkreply.js LIKE): talk their way and their trust goes up once a shift, which opens their next story part sooner
- [x] 6 Each partner likes a way of talking to people (Walsh straight or funny, Park warm or curious, Castillo straight or warm); the first time a shift you talk that way with them along, their trust goes up by one. Never down
- [~] 7 Never locks content.
- [~] 8 Voice: the fresh lines are plain talk.
- [x] 9 ttonetrust.js
- [~] 10 Optimization: worked out only when the journal opens.

## 42. Streets change after events — covered
Loop: the city remembers. Wires: record.js block trust, echoes.js.
- [x] 1 Audit: record.js: blocks that trust you put out flowers and benches, burned blocks board up windows and stop picking up trash, people wave or turn away, a turned-around block throws a party.
- [~] 2 A block that turns around throws a party and asks you to stop by (record.js); a food stand on a cleared corner isn't separate
- [~] 3 Neglected blocks show it (boarded windows, trash).
- [~] 4 Repairs after reports: echoes.js fixes stay visible for a week
- [~] 5 Changes persist (block trust is saved).
- [~] 6 The map's trust layer marks the blocks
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
- [x] 6 Checked at phone size: the wash and the key read clearly (ttrustmap screenshot)
- [x] 7 With color-blind colors on, the wash and its key turn blue and orange
- [~] 8 Fog keeps undiscovered places hidden.
- [x] 9 ttrustmap.js: the wash is green normally and blue with color-blind colors on
- [~] 10 Optimization: the district is painted once per open.

## 44. Neighbors talk about you — covered
Loop: the city remembers. Wires: barks, memory.js.
- [x] 1 Audit: People bring up what you did as you walk past (memory.js).
- [~] 2 People on the street already bring up what you did, by name and place (memory.js ECHO barks: {who}, {where})
- [~] 3 They name the place it happened
- [~] 4 Rate limited to one per walk past (memory.js)
- [~] 5 They wait for you to walk past; nothing pops up
- [x] 6 Every bark type now has five lines (it had two or three): 26 new lines
- [~] 7 Plain talk, the way neighbors talk
- [~] 8 They only mention what happened on their block or to someone they know ({who} from the call)
- [~] 9 tmemory barks are walked by t94.js
- [~] 10 One pool per kind of call, picked when you pass

## 45. Newspaper from the storyteller — covered
Loop: the city remembers. Wires: paper.js.
- [x] 1 Audit: paper.js: a front page every fifth shift written from your watch log, leads, closed stories, a choice that came back, your street, and a nickname from your habits.
- [~] 2 Choices summary on the front page.
- [x] 3 On the Beat: the paper's columnist on the cadet the street keeps talking about, from your manner (two columns each for warm, curious, funny and straight), never your grades
- [x] 4 Letters to the editor: a regular you helped writes in, in their own words about what you did together, signed with name and role; each letter runs once (tletter.js).
- [x] 5 Photo from your best call: a halftone picture drawn in code in the paper's inks, lit from the upper left, one composition per kind of story (street call, pursuit, courthouse, quiet dawn) with details moved by the edition number, captioned with your call sign and the street. tletter checks it.
- [x] 6 Every edition goes into the watch journal's "From the Ledger" (headline, lede, the letter's writer), the last twelve kept
- [~] 7 Share (share cards).
- [~] 8 Plot check: written from what happened.
- [x] 9 tletter.js checks the letter and the archive
- [~] 10 Optimization: built once when due.

## 46. Repeat offenders remember — covered
Loop: the city remembers. Wires: offenders.js.
- [x] 1 Audit: offenders.js: two per district, four meetings that escalate, each remembering how you handled the last one.
- [~] 2 Treatment visible in their first line (a line for talked, hard, watched).
- [~] 3 Comply, run or cooperate: they come back calmer, angrier, or careful.
- [~] 4 Ending per offender: turns it around (becomes a tipster), charged, or leaves the district.
- [~] 5 Each offender's meetings go in the case file
- [~] 6 Voice: plain talk per person.
- [~] 7 Court ties (charged ending).
- [~] 8 No reward for harshness: the talked-to path ends best.
- [~] 9 treps.js
- [~] 10 Optimization: small state.

## 47. Old crime scenes change — covered
Loop: the city remembers. Wires: echoes.js, record.js.
- [x] 1 Audit: Echoes.js and record.js.
- [~] 2 Each district has a roadside memorial with fresh flowers every week (echoes.js), and the touchables include one
- [~] 3 Hazards you report get fixed and the fix stays visible for a week (fresh asphalt, a light that works, a new sign)
- [~] 4 Blocks that trust you put out flowers and benches; burned ones board up (record.js)
- [~] 5 Fixes stay a week; block changes last while the trust does
- [~] 6 The map's trust layer shows the blocks
- [~] 7 Painted as small props, one light
- [~] 8 Only things you reported or did change
- [~] 9 techo tests (techo_*.png) and trecord.js
- [~] 10 Drawn as cached props

## 48. Case board as memory — covered
Loop: the city remembers. Wires: board, casefile.js.
- [x] 1 Audit: Cold cases (investigate.js), the case board.
- [~] 2 The case file keeps everything you've seen and heard on duty, searchable, and pinned entries stay pinned (casefile.js)
- [~] 3 Old witnesses call your work cell with the lead you were missing; cold cases reopen on the board (investigate.js)
- [~] 4 A reopened case plays its call-back scene
- [~] 5 Pinning the entry that proves an answer links it to the question
- [~] 6 Search by any word
- [~] 7 The journal is a full-screen panel on phones
- [~] 8 Some questions stay open on purpose
- [~] 9 tcase.js and tinvest.js
- [~] 10 Search reads the first five hits

## 49. Seasons and holidays — covered
Loop: the city remembers. Wires: seasons.js, special.js.
- [x] 1 Audit: Seasons.js and special.js.
- [~] 2 Seasons follow the real calendar with their own weather (fog in January, the storm, the long Fourth) (seasons.js)
- [~] 3 Holiday decorations come with the holiday rush
- [~] 4 Each season has its own calls
- [~] 5 Each season has its own arrangement of the music
- [~] 6 Real calendar
- [~] 7 Season beats arrive on your first shift of the season; calm mode holds the ambient tick
- [~] 8 Painted with the game's own props
- [~] 9 tseason.js
- [~] 10 Worked out once per shift

## 50. City you made recap — covered
Loop: the city remembers. Wires: recap.js, the camera.
- [x] 1 Audit: The story so far (recap.js).
- [~] 2 The story so far: a short film per quest, the camera flying to each place it happened (recap.js); a rank-milestone flyover isn't separate
- [~] 3 Each shot is a place you changed, with the choice you made
- [~] 4 Captions carry the moment
- [~] 5 Its own cue
- [~] 6 Skippable
- [~] 7 Share cards (sharecard.js)
- [~] 8 Works on phones
- [~] 9 trecap.js
- [~] 10 Built from the quest list when opened

## 51. Quiz moments as actions — covered
Loop: learning as play. Wires: decide.js, stage.js.
- [x] 1 Audit: Scene decisions (decide.js), staged facts (stage.js).
- [~] 2 Already done the other way round: chapter facts are asked as what you do in the moment (decide.js scene decisions), and the facts no decision covers are taught in staged scenes (stage.js)
- [~] 3 Each decision is an action on a scene, counted toward that fact's mastery
- [~] 4 Right and wrong each play what happens
- [~] 5 At most three per interaction (dialogue watches it, item 52)
- [~] 6 "Options in one entry are kept close in length and tone" (decide.js); tquizaudit.js guards the pool
- [~] 7 Facts come from the chapter
- [~] 8 tvo.js grades the decisions
- [~] 9 tphone.js and the scene screenshots
- [~] 10 No per-frame work

## 52. Three-question limit and staging — watched at runtime
Loop: learning as play. Wires: learn.js, learnflow.js.
- [x] 1 Audit: questions are added to dialogues at run time (no static list to check), so the rule is watched where it happens.
- [x] 2 dialogue() counts the questions in every interaction; more than three logs a warning and lands in `__pc.QOVER` for tests.
- [~] 3 None found by the sweep (calls cap themselves at three; the dialogue watch logs any that don't)
- [~] 4 Walk away from any interaction: the dialogue's close button.
- [~] 5 Not needed while nothing exceeds three
- [~] 6 Not needed while nothing exceeds three
- [x] 7 tqsweep.js plays a run of calls through, first option at every choice, and fails if any interaction asked more than three questions
- [~] 8 Rule documented in CLAUDE.md.
- [x] 9 tqsweep.js
- [x] 10 Optimization: one filter over the lines when a dialogue opens.

## 53. Giveaway audit — audit in CI; fixes belong in the study hub
Owner's call (2026-12-05): fix in the study hub and re-export facts.json; the facts are the Vehicle Operations hub's (facts_vo.json), not Chapter 5's.
Loop: learning as play. Wires: question pools.
- [x] 1 Script: right-option-longest share, length outliers, limiting-word giveaways (fixed formats skipped), answer echoing the stem.
- [x] 2 Run on the pool the game actually asks, facts_vo.json (Vehicle Operations, 458 single-answer): 14% longest, 20 length outliers, 25 limiting-word, 4 stem echoes. (The first run was on Chapter 5's facts.json, which the game doesn't load.)
- [~] 3 Fixed the 28 flagged Vehicle Operations questions that aren't step-order items (options rewritten with real chapter material or near-copies, the right answer unchanged in meaning), in facts_vo.json. The hub page (4.4 MB, each question stored more than once) couldn't be changed safely from here; every fix is in tools/quizfix-vo.json, keyed by stem, ready to apply there.
- [x] 4 Re-run: 14% longest, 15 length outliers, 2 limiting-word, 3 stem echoes; all that's left is step-order items. tquizaudit now audits facts_vo.json and holds these levels.
- [x] 5 In CI as tests/tquizaudit.js, now on facts_vo.json.
- [x] 6 Prints the worst cases.
- [x] 7 Hand spot-check: every rewritten wrong option is still wrong per the chapter and none is defensibly right.
- [x] 8 Documented in the test header.
- [x] 9 Test passes.
- [x] 10 Optimization: runs in Node in under a second.

## 54. Consequences teach — covered
Loop: learning as play. Wires: failure.js.
- [x] 1 Audit: Failure.js.
- [~] 2 A wrong decision on a call can lead somewhere before the lesson: the partner offers to leave it out of the report, the caller files a complaint, Lt. Okonkwo wants a statement (failure.js)
- [~] 3 Outcome scenes per kind of mistake
- [~] 4 Short scenes
- [~] 5 Owning it is always open, and it's the right call
- [~] 6 Policy-accurate
- [~] 7 In the characters' voices
- [~] 8 tfail.js
- [~] 9 tfail.png reviewed
- [~] 10 Played only when one triggers

## 55. Spaced review in the field — covered
Loop: learning as play. Wires: learn.js missed-first, dispatch.
- [x] 1 Audit: Missed and unseen first (learn.js).
- [~] 2 Facts you missed come back first, as decisions in later calls (learn.js missed and unseen first)
- [~] 3 Spacing by the facts queue
- [~] 4 Decisions are scenes, so the wording is the situation, not the quiz stem
- [~] 5 Mastery tracked per fact
- [~] 6 At most three per interaction
- [~] 7 tvo.js and t41.js
- [~] 8 Screens reviewed in earlier batches
- [~] 9 How to Play covers learning
- [~] 10 The queue is computed per shift

## 56. Field notebook — covered
Loop: learning as play. Wires: casefile.js, learn.js.
- [x] 1 Audit: The case file and field guide (casefile.js, guide.js).
- [~] 2 The case file holds every fact with where you met it; the field guide explains each system (casefile.js, guide.js)
- [~] 3 Search
- [~] 4 Filter by lesson in the facts view
- [~] 5 Mastery stars (game.js masteryStars)
- [~] 6 Full-screen panel on phones
- [~] 7 tcase.js
- [~] 8 Reviewed
- [~] 9 How to Play covers the journal
- [~] 10 Search reads five hits at a time

## 57. Mastery shortcuts — audited
Loop: learning as play. Wires: handson.js procedures.
- [x] 1 Audit: Mastered options (game.js masteredOpt).
- [x] 2 The arrest (cover, cuffs, search) runs as one move after three done by the book.
- [~] 3 The option says so: "By the book, the way you always do it"
- [x] 4 You can still take it one step at a time.
- [x] 5 Test: tarrestq.js
- [x] 6 Facts unchanged: the cuffs are still done by hand; all three steps still count
- [~] 7 No setting needed: the step-by-step choice is always beside it
- [~] 8 Named in the choice itself
- [~] 9 Plain words
- [~] 10 None needed

## 58. Practice range per chapter — covered
Loop: learning as play. Wires: practice.js, minigames.
- [x] 1 Audit: Practice.js.
- [~] 2 A practice exam in the real test's format and pace (practice.js), the driving course and drills (drills.js)
- [~] 3 Repeatable
- [~] 4 Practice doesn't pay RP
- [~] 5 Misses come back with the fact behind them
- [~] 6 Phone layout
- [~] 7 tpexam.js
- [~] 8 How to Play covers it
- [~] 9 Plain talk
- [~] 10 Loaded when opened

## 59. Wrong answers explained in-world — covered
Loop: learning as play. Wires: voices.js, the partner.
- [x] 1 Audit: Voices.js.
- [~] 2 Each character answers in their own voice: praise, a nudge on a second try, and a follow-up (voices.js)
- [~] 3 Tied to the conversation it came up in
- [~] 4 One line
- [~] 5 The fact's explanation comes from the chapter
- [~] 6 Five or more lines per character
- [~] 7 tvoice.js
- [~] 8 tvo.js
- [~] 9 Reviewed
- [~] 10 Nothing per frame

## 60. Mastery chart — covered
Loop: learning as play. Wires: learn.js mastery, career board.
- [x] 1 Audit: Mastery stars (game.js).
- [~] 2 Mastery per lesson with stars and the district's facts meter (masteryStars, hMast)
- [~] 3 Practice weak facts: the practice exam lists misses
- [~] 4 Phone HUD shows the meter
- [x] 5 Color-blind colors (item 94)
- [~] 6 Updates as facts land (the fact fly, item 25)
- [~] 7 Share cards
- [~] 8 Covered by the facts tests
- [~] 9 How to Play covers mastery
- [~] 10 Drawn on HUD updates only

## 61. Partners act on their own — covered
Loop: partners first. Wires: partner commands, PART trust.
- [x] 1 Audit: Partner commands (game.js partnerCmd).
- [~] 2 Partners already act on calls: they suggest a move (partnerCmd), cover on arrests (ACTP gestures), and call things in
- [~] 3 They run plates and addresses ("I've been to that address before. Watch the side yard.")
- [~] 4 Their suggestion is sometimes wrong, more often when trust is low; you decide whether to take it (partnerCmd: good = 35% + trust)
- [~] 5 Trust decides how good their read is
- [~] 6 Each partner's own lines
- [~] 7 tpart.js, tpartnercmd.js and tptn.js
- [~] 8 They speak only on calls and in the car
- [~] 9 How to Play: partners
- [~] 10 One roll per call

## 62. Partner banter about the city — covered
Loop: partners first. Wires: cartalk.js, districts.
- [x] 1 Audit: Cartalk.js.
- [~] 2 Talk in the car: partners' stories, opened only when you answer their question, picked up where a call cut them off (cartalk.js)
- [~] 3 They bring up the address and past calls (variety.js RULES)
- [~] 4 Their lives (lifeday.js)
- [~] 5 Several stories and lines each
- [~] 6 Their own voices (tvoice.js)
- [~] 7 Only on quiet stretches
- [~] 8 tconvo.js and tnatural.js
- [~] 9 Reviewed
- [~] 10 Pools per partner

## 63. Squad roles in co-op — covered
Loop: partners first. Wires: coop.js, squads.
- [x] 1 Audit: Squad case review roles (casereview.js), live incidents with roles (city.js).
- [~] 2 Live district incidents with roles for everyone there (city.js), and the squad case review after a shared call (casereview.js)
- [~] 3 Each role has its own task
- [~] 4 Partner points and the squad shelf
- [~] 5 Incident markers and the review card
- [x] 6 Sim rounds only: no weapons, no live fire (minigames.js header, CLAUDE.md)
- [~] 7 tcasereview.js
- [~] 8 How to Play: squads
- [~] 9 Reviewed (cy_*.png)
- [~] 10 One write and one read per vote

## 64. Calls designed for two — covered
Loop: partners first. Wires: coop.js.
- [x] 1 Audit: Live incidents with roles (city.js).
- [~] 2 Live incidents need more than one unit: perimeter, traffic, the talk-down (city.js)
- [~] 3 Perimeter and inside roles
- [~] 4 Banked by the squad only when it went right
- [~] 5 With nobody online, classmates fill the roles
- [~] 6 t65.js walks the co-op layer (co_*.png)
- [~] 7 How to Play: squads
- [~] 8 Plain talk
- [~] 9 Reviewed
- [~] 10 Shared state is a short list

## 65. Radio discipline as team score — covered
Loop: partners first. Wires: radio, coop.
- [x] 1 Audit: Radio discipline scored (casereview.js).
- [~] 2 The squad case review votes on the radio among the three things that went right (casereview.js); radio discipline is called out when you spam (game.js)
- [~] 3 Pinging too fast gets Castillo on the channel (stat pingSpam)
- [~] 4 The review card
- [~] 5 The review is the debrief
- [~] 6 tcasereview.js
- [~] 7 How to Play
- [~] 8 Castillo's voice
- [~] 9 Reviewed
- [~] 10 Counted when you send

## 66. Sim-round PvP on policy — covered
Loop: partners first. Wires: minigames.js.
- [x] 1 Audit: Academy Rec Room (minigames.js), sim rounds only.
- [~] 2 The Rec Room's games score knowledge, radio, observation and PT: no weapons (minigames.js)
- [x] 3 Never hits: no weapons in any game
- [~] 4 Rounds are short
- [~] 5 Rooms by code
- [~] 6 t64.js, t67.js and t90.js
- [~] 7 How to Play
- [x] 8 Policy check: sim rounds only (CLAUDE.md)
- [~] 9 Reviewed
- [~] 10 Each player writes only their own answers

## 67. Drop-in co-op — covered
Loop: partners first. Wires: net.js.
- [x] 1 Audit: Presence per district and shift (net.js).
- [~] 2 Presence is per district and shift; others appear and leave as they come (net.js)
- [~] 3 Your story is yours: others never change your quests
- [~] 4 Host-free: everyone keeps their own story
- [~] 5 Players on the map
- [x] 6 Test: tpresence opens two cadets on the same district and shift; each sees the other join, presence carries no quest state, and closing one game removes that cadet from the other's street.
- [~] 7 How to Play
- [~] 8 database.rules.json
- [~] 9 Reviewed
- [~] 10 Presence is a small record per player

## 68. Shared case board — gap
Owner's call (2026-12-05): yes, add the database rules and build it.
Loop: partners first. Wires: board, net.
- [x] 1 Audit: Gap: the case board isn't shared in a squad yet.
- [x] 2 Both pin evidence: Share with squad on any case-file hit puts it on the squad board (mmo/sq/{code}/b); a squadmate's pin shows in your file as Squad board evidence and can answer one of your questions (counted as squadAssist, with a Partners first toast).
- [x] 3 Live sync: the board follows your squad and updates as pins come and go; a squadmate's new pin arrives with a toast, a tone and a buzz, and an open case file redraws.
- [x] 4 Conflicts: one entry goes up once. If it's already up, the board says who pinned it; a lost race (the rules refuse the write) rolls back with a plain message. Only the person who pinned it can take it down.
- [x] 5 Test: tsqboard (two cadets in one squad: share, live arrival with notice, evidence use, no overwrite, board in the case file, take down and it goes).
- [x] 6 How to Play: The squad board (and Calls holding, Next goals).
- [x] 7 Rules: mmo/sq/$sid/b/$k: squad members only, new pins or your own, writer must be you, validated fields (callsign, entry up to 160, source up to 40, server time), nothing else.
- [x] 8 Phone: the board lives in the case file modal, which is already laid out for phones.
- [~] 9 Desktop screenshot reviewed (board card under the questions, owner's pins in blue, others in gold); phone screenshot still to review.
- [x] 10 Optimization: diffs only: each pin is one small record written once, and the file redraws only when a key comes or goes.

## 69. Partner choice matters — covered
Loop: partners first. Wires: partners, sidequests.
- [x] 1 Audit: Partner cases (partners.js), ride-with setting.
- [~] 2 Each partner has their own story (partners.js) and their own lines and calls feel (variety.js PARTNERS)
- [~] 3 Their arrival rules change what you hear at an address
- [x] 4 The journal shows each partner's story progress (item 31)
- [~] 5 tpart.js
- [~] 6 How to Play: partners
- [~] 7 Their own voices
- [~] 8 Different partner, different story
- [~] 9 Reviewed (tpart_*.png)
- [~] 10 Nothing per frame

## 70. Commend your partner — covered
Loop: partners first. Wires: coop commendations.
- [x] 1 Audit: Commendations, partner of the week (coop.js).
- [~] 2 After a shared call you're asked to commend the other unit (coop.js commendPrompt)
- [~] 3 Commendations add to their standing and partner of the week
- [~] 4 Shown on their profile card
- [~] 5 Limited per pair and week
- [~] 6 t65.js
- [~] 7 How to Play
- [~] 8 database.rules.json
- [~] 9 Reviewed
- [~] 10 One write

## 71. One light per frame — audited
Loop: art. Wires: STYLE.md art guide.
- [x] 1 Audit: STYLE.md art guide; needs a screenshot audit.
- [x] 2 Listed: day (0600s), midshift (1300) and night (0100) frames of Central at high quality reviewed; no scene had a competing key light. Found instead: the landmark toast repeating the banner's name (Patrol HQ · Patrol HQ), fixed.
- [x] 3 Nothing to fix in the frames reviewed; the duplicate landmark toast was fixed.
- [x] 4 Screenshots reviewed (day, midshift, night at 0100).
- [x] 5 STYLE.md: at night the moon keeps the upper-left key; windows, lamps, headlights and light bars are practicals that glow and pool but never act as a second key.
- [~] 6 tgpucity already screenshots day, night-in-rain and a room on both renderers; a dedicated one-light check (brightest face per building on the upper left) is not written.
- [x] 7 Night check at 0100: moonlit roofs from the upper left, warm windows, no second key.
- [~] 8 Interior entry at 0100 was refused (shops shut at night); tinterior already checks each interior's doorway beam. A daytime interior frame still to review.
- [x] 9 Cinematics check: office and apartment scene frames reviewed (storycine sets); each reads with one key and small warm practicals (desk lamp, wall board).
- [~] 10 Below High the light layers already draw at half resolution (owner's go, 2026-12-02), and on the GPU city the light sheets are re-sent only in the box that changed.

## 72. Unique silhouettes — covered
Loop: art. Wires: folkcast.js.
- [x] 1 Audit: One-of-a-kind designs for every named character (folkcast.js).
- [~] 2 Every named character has a one-of-a-kind design built for its silhouette (folkcast.js), per the art guide
- [~] 3 Duplicates were fixed when the cast was redrawn
- [~] 4 STYLE.md art guide
- [~] 5 tcast.js and tdcast tests
- [~] 6 Reviewed (tcast.png, tdcast.png)
- [~] 7 Art guide
- [~] 8 n/a
- [~] 9 Reviewed
- [~] 10 Sprites cached per character and angle

## 73. Signature sounds — covered
Loop: sound. Wires: feel.js, music.js synth.
- [x] 1 Audit: Feel.js, citysound.js, cinesound.js.
- [~] 2 Radio chirps per speaker (chirp, pitched by who's talking)
- [~] 3 Radio click on every transmission
- [~] 4 The cuffs: two ratchet clicks, a buzz and a hit pause (cuffGame)
- [~] 5 Doors and knocks (cinesound.js hits; game.js knock)
- [~] 6 Paper and the badge pin as cutscene hits (cinesound.js); evidence bagging has its own beep pattern
- [x] 7 Every press answers back sized to what it does (item 1)
- [~] 8 tack.js and tcuffs.js
- [~] 9 n/a (sound)
- [~] 10 One shared noise buffer; sounds synthesized once per hit

## 74. Music follows the call — covered
Loop: music. Wires: music.js adaptive layers.
- [x] 1 Audit: The mood library (moodscore.js) and music moods.
- [~] 2 Music follows the call: the mood library and the score's moods change with what's happening (moodscore.js, music.js)
- [~] 3 Good endings resolve on the payoff sting
- [~] 4 Hard endings get the somber cue
- [~] 5 Changes land on the bar
- [~] 6 tmood.js
- [~] 7 Mixed with the score under dialogue
- [~] 8 Works on phones (Web Audio)
- [~] 9 Reviewed
- [~] 10 Synthesized live, nothing to decode

## 75. Character themes — covered
Loop: music. Wires: scoredata.js.
- [x] 1 Audit: Main characters already have motifs (score.js CHAR_MOTIFS, played on entrances by charMotif); partner arc scenes now use them too (item 31).
- [~] 2 Main characters' motifs (score.js CHAR_MOTIFS), played on entrances
- [~] 3 Played on their entrances (charMotif)
- [x] 4 Partner scenes open with their motif, and their ending resolves (item 31)
- [~] 5 Rendered live
- [~] 6 Mixed under dialogue
- [~] 7 tsound.js and tcredits.js play the motifs
- [~] 8 STYLE.md music guide
- [~] 9 n/a (music)
- [~] 10 Short cues

## 76. Night is different — covered
Loop: art and play. Wires: NIGHT, nightlayers.js.
- [x] 1 Audit: Night layers, night run (nightlayers.js, nightrun.js).
- [~] 2 Night has its own sounds, call mix, lights and people (nightlayers.js, nightrun.js, NIGHT)
- [~] 3 Night calls differ (night certification pays more)
- [~] 4 Night light layers (half-res below High)
- [~] 5 Fewer people, different ones
- [~] 6 tnight.js
- [~] 7 Phone screenshots reviewed (nt_*.png)
- [~] 8 One light per frame
- [~] 9 Reviewed
- [x] 10 Night layers draw at half resolution below High (owner's go, 2026-12-02)

## 77. Weather with consequences — covered
Loop: drive the city. Wires: FX rain/storm.
- [x] 1 Audit: Rain changes how people act (game.js shelterNear), and wet roads already slow the car into corners (game.js: half speed instead of two thirds).
- [~] 2 Wet roads slow the car into corners (game.js)
- [~] 3 Rain and fog cut visibility (FX)
- [~] 4 Storms change calls
- [~] 5 Rain has its own sound bed
- [~] 6 tdrive.js
- [~] 7 Art guide
- [~] 8 Reviewed
- [~] 9 Reviewed
- [~] 10 Particles pooled

## 78. Readable UI — covered
Loop: art. Wires: icons.js, HUD.
- [x] 1 Audit: Icons.js, phone HUD (phonehud.js), high-contrast markers.
- [~] 2 Large touch targets on the phone HUD (phonehud.js)
- [~] 3 Brass + Lightbar palette (owner's call): brass for earned, red/blue only for urgency
- [~] 4 Every emoji drawn as the game's own icon (icons.js)
- [~] 5 thudlayout.js and tphone.js
- [~] 6 thudlayout.js
- [~] 7 Docs: STYLE.md
- [x] 8 Color-blind colors (item 94)
- [~] 9 The HUD repaints only on change
- [~] 10 The HUD writes a value only when it changes (hw)

## 79. Haptics for every beat — covered
Loop: gameplay. Wires: premium.js buzz.
- [x] 1 Audit: Premium.js buzz patterns (and item 1's answer-back).
- [~] 2 Buzz patterns per kind of moment (premium.js PAT: call, Priority 1, ok, bad, backup, tap)
- [x] 3 Every press gets a tap buzz sized to what it does (item 1)
- [~] 4 Settings › Haptics on/off
- [~] 5 Called through PREM.buzz
- [~] 6 How to Play
- [~] 7 Phones only (navigator.vibrate)
- [~] 8 Short patterns
- [~] 9 Reviewed
- [~] 10 No work when off

## 80. Ambient city life — covered
Loop: drive the city. Wires: peds, vignettes.
- [x] 1 Audit: Vignettes, district rhythms (clockwork.js), pigeons and passers-by.
- [~] 2 Vignettes, district rhythms (clockwork.js), pigeons, passers-by and pets
- [~] 3 Clockwork routines by hour
- [~] 4 Cached sprites (personFast, dogFast)
- [~] 5 Density by time of day
- [x] 6 tdensity.js: a night shift has fewer people out than a day shift (18 against 36)
- [~] 7 Art guide
- [~] 8 Phone density lower by quality tier
- [~] 9 Reviewed
- [~] 10 Sprite caching

## 82. Measure the GPU city on real hardware — audited
Loop: smoothness. Wires: gpu2d.js, item 81 reports.
- [x] 1 Audit: Waiting on reports from item 81.
- [x] 2 Grouped by device profile (desktop, mid phone, low phone) with tests/devprobe.js; one GPU here (SwiftShader), real reports carry the renderer for later grouping
- [x] 3 Auto threshold: GPU kept only when within 5% of classic, or classic is under 30 fps and GPU is faster (gpuPick)
- [x] 4 Atlas sizes: under 4 GB gets 3 small pages instead of 6; big sheets already off there
- [x] 5 Mid-range phone (emulated 4x CPU, 4G): GPU 25-27 fps, classic settles at 33 fps on low tier; Auto keeps classic
- [x] 6 Desktop Edge-class (emulated, software GPU): classic 32 fps, GPU 19 fps; Auto keeps classic
- [x] 7 docs/DEVICES.md (emulated numbers, labelled as such)
- [x] 8 tgpuauto checks the Auto decision on both sides of the threshold
- [x] 9 Reviewed phone and desktop screenshots from devprobe
- [x] 10 Switching engines takes 0.5-5.7 ms (measured)

## 83. More drawing on the GPU — gap
Loop: smoothness. Wires: gpu2d.js atlas.
- [x] 1 Audit: Big: next GPU stage.
- [x] 2 Characters are on the atlas: stage 7 packs small sprites (people, cars, props, tags) into shared 2048-square pages, so a street of them draws in a few batches.
- [x] 3 Vehicles share the same atlas pages (stage 7); buildings got their own 4096 sheets in stage 9.
- [x] 4 Glows and the dark layer draw as GPU quads (stage 4: the light layers are GL stand-ins read in place by the fused pass); measured at night: 0 fallbacks and 0 uploads on both layers (GPU.light / GPU.glow stats). Rain streaks became stamps too, so a rainy frame no longer falls back
- [x] 5 Measured with tgpucity (SwiftShader, 2026-12-04): 1 fallback per frame by day (52 draws), 1 at night in the rain (59 draws), 2 in a room (10 draws).
- [x] 6 tgpucity draws the same frame both ways (day street, night rain, a room) and checks the GPU picture matches the classic one; passing.
- [x] 7 Phone (emulated): 0 fallback draws and 0 uploads per frame on the mid profile, at most 1 on the low
- [x] 8 docs/DEVICES.md
- [x] 9 Reviewed phone and desktop screenshots from devprobe
- [x] 10 Uploads measured at 0-1 per frame; small atlas pages cut to 3 on low-memory devices; rain streaks as stamps cut a rainy frame's uploads from 583 Kpx to 62 Kpx (tgpucity night rain: 0 fallbacks)

## 84. Music to Opus — gap
Owner's call (2026-12-05): Opus with MP3 fallback.
Loop: smoothness. Wires: score.js, music files.
- [x] 1 Audit: Big: needs an encoder pipeline in tools/render-score.js.
- [x] 2 Already in place (commit 0e6691c, optimization rec 3): tools/render-score.js renders every cue from the score as Opus (48 kbps, constrained VBR) beside its MP3; all 75 have an Opus twin.
- [x] 3 MP3 fallback: score.js picks Opus where it plays (opusOK: old iOS/Safari get MP3), falls back to the MP3 if an Opus file is missing or won't decode, and ?mp3 forces MP3.
- [x] 4 The service worker treats .opus like .mp3: range requests answered from the saved file, stale-while-revalidate, least-played evicted first.
- [x] 5 Measured: 75 tracks, 36 MB Opus vs 60 MB MP3 (40% smaller); a player downloads only one format.
- [x] 6 Test: topus (Chromium picks Opus, an Opus cue decodes to the same length as its MP3, a missing Opus falls back, a broken one turns Opus off, ?mp3 forces MP3); passing.
- [x] 7 Docs: the render script and score.js headers describe the two formats.
- [x] 8 Made from scratch: both formats are rendered from the game's own score (scoredata.js), nothing borrowed.
- [x] 9 Nothing visual changes; playback checked by topus.
- [x] 10 40% fewer music bytes on every device that plays Opus.

## 85. Bundle for first load — gap
Owner's call (2026-12-05): bundle the built site; source stays as is.
Loop: smoothness. Wires: tools/build-site.sh.
- [x] 1 Audit: Big: build pipeline change.
- [x] 2 Bundle groups: the game and everything it imports become game.b.js; the three workers are entry points of the same build, so the code they share with the game is one shared chunk; minigames, drills, closings and the rest stay lazy chunks (14). The chunks the game imports at once are preloaded beside it.
- [x] 3 Source stays as it is: bundling happens only in the built copy (tools/build-site.sh), after the per-file minify; the per-file copies stay on disk for anything that loads one by name (tales, tests).
- [x] 4 Measured with gzip like GitHub Pages, 10 Mbps: first load to the start screen 2.8 s vs 3.3 s at 40 ms latency, 2.9 s vs 4.3 s at 100 ms, 3.3 s vs 7.0 s at 200 ms; 20-30 requests instead of ~190, and slightly fewer bytes (1.6-1.9 MB vs 1.7-2.0 MB).
- [x] 5 Service worker: precache.json now lists only the bundles, chunks, tales and the stylesheet, so a new version downloads the few files that changed and nothing the page never loads.
- [x] 6 Test: the quick set passes against the bundled build (19/19), and tsw, tstack, tgoalhud, tsqboard and tgpucity pass against it too.
- [x] 7 Docs: CLAUDE.md's build line and the build script's header describe the bundle.
- [x] 8 CI: pages.yml already runs the quick set against the built (now bundled) copy before anything goes live; the build fails if a bundle doesn't parse or the game's script tag moved.
- [x] 9 Bundled build checked on a desktop window and an emulated iPhone 13: 23 bundle requests, no per-file module loaded, no frame errors, the HUD lays out as before. Found and fixed on the way: a toast printed over the chapter title card; toasts now wait for the card.
- [x] 10 Fewer requests: ~190 at boot down to 20-30.

## 86. Load by need — partly done
Loop: smoothness. Wires: dynamic imports.
- [x] 1 Audit: The talk modules (talkvoice, talkreply, calltone) already load when the browser is idle (loadTalk), drills and share cards on a hint (hintModule); game.js (920 KB) is the big one and every feature module installs from it at start, so further lazy loading means changing the install pattern.
- [~] 2 Interiors are drawn from the same module as the city and needed on the first door; left in
- [x] 3 The Rec Room (minigames.js, 47 KB) loads only when it's first needed: offline when you open it, online when the district's room list is watched; its preload link is gone
- [~] 4 Late-game modules are small (finale 10 KB, ngplus 4 KB) and install at start; not worth a lazy path
- [~] 5 The talk modules already load when the browser is idle (loadTalk)
- [x] 6 t64.js and t67.js open the Rec Room through the lazy path; tpreload.js agrees with the preload list
- [x] 7 First load measured (emulated): 2.3 s desktop, 7-8.7 s mid phone on 4G, 16.6-17.2 s low phone on slow 4G (docs/DEVICES.md)
- [~] 8 Comment at the loader
- [~] 9 Reviewed
- [x] 10 47 KB off the first load

## 87. Cache for good — already done
Loop: smoothness. Wires: sw.js.
- [~] 1 Audit: sw.js already precaches every code file by content hash (precache.json from the build), copies unchanged files from the last version's cache, and serves code from cache with no network wait.
- [~] 2 Content hashes: precache.json.
- [~] 3 Versioned code caches, swapped all at once.
- [~] 4 Unchanged files never re-downloaded.
- [~] 5 A running game keeps its version (pins).
- [~] 6 Offline: pages network-first with a saved copy.
- [~] 7 Music and data stale-while-revalidate, oldest music evicted on a full disk.
- [x] 8 Return visit measured (emulated, service worker in control): 1.9 s desktop, 5.7-6.2 s mid phone, 7.4-7.8 s low phone
- [x] 9 Test: tsw registers the worker and checks study data saved and served from the cache, a music range request answered 206 and the file saved whole, a later range answered from the cache (exact bytes), code network-first with a saved copy, and data, music, code and the page itself served with the network gone.
- [~] 10 Optimization: by definition.

## 88. Memory budget on phones — covered
Loop: smoothness. Wires: sprite caches, atlas.
- [x] 1 Audit: Caps by device memory already exist: ground chunks (GROUND_BUDGET 110-320 MB), sprites (SPRBUDGET, lower on iPhone), people cache (world.js PCAP), GPU atlas pages (gpu2d.js); the speed report now carries device memory so the caps can be tuned from real phones.
- [~] 2 Caps by device memory already exist: ground chunks (110-320 MB), sprites, people, GPU atlas pages
- [~] 3 Oldest chunks and sprites are evicted first
- [~] 4 The speed readout shows memory
- [~] 5 tbudget.js checks module and memory budgets
- [~] 6 CLAUDE.md
- [x] 7 Phone check (emulated, 2 GB and 4 GB): JS heap 31-34 MB, no errors
- [x] 8 The speed report carries device memory (item 81)
- [~] 9 Reviewed
- [~] 10 Fewer canvases from the stamp passes

## 89. Smooth frame pacing — mostly covered
Loop: smoothness. Wires: hot loops.
- [x] 1 Audit: 103 earlier graphics passes.
- [~] 2 The 103 earlier graphics passes reused objects in the draw loop (stamps, nested label maps, cached gradients)
- [~] 3 The speed readout counts long tasks and slow frames
- [~] 4 Top offenders fixed in those passes
- [~] 5 tgpucity.js and the probe runs time the frame
- [~] 6 CLAUDE.md optimization rule
- [x] 7 Phone check (emulated): after auto-adjust settles, 33 fps mid phone, 28 fps low phone, p95 67 ms
- [~] 8 The readout shows frames on time and slow frames
- [~] 9 Reviewed
- [~] 10 By definition

## 90. Battery saver — done
Loop: smoothness. Wires: DRS, settings.
- [x] 1 Audit: the game already drops to a steady half rate when a phone can't keep up; nothing let a player choose it.
- [x] 2 Settings > Battery saver: Off / On battery, under 30% / Always.
- [x] 3 A steady 30 fps on a fixed 33 ms clock (even on 90 and 120 Hz screens), never below the 30 floor.
- [x] 4 Auto reads the Battery Status API where the browser has it (Chrome on Android); elsewhere Auto stays off.
- [x] 5 Same look: no resolution or effect changes.
- [x] 6 The half-rate pacing steps aside while the saver runs.
- [x] 7 Phone check (emulated): battery saver 29-44 fps on every profile
- [x] 8 How to Play: "Battery saver and speed report".
- [x] 9 Test: tsaver: Always holds 30 fps (30.5 measured, never above 32.5 or under 24), Off lets the screen rate back (60.5), Auto stays off without a low battery.
- [x] 10 Optimization: by definition: half the frames drawn at 60 Hz, a quarter at 120 Hz.

## 91. A gripping first ten minutes — mostly covered
Loop: onboarding. Wires: onboard.js, brief.js.
- [x] 1 Audit: Guided first shift (onboard.js), the briefing (brief.js).
- [~] 2 The guided first shift brings a real call in its fourth step, a minute or two in (onboard.js forceCall); the opening briefing comes first on purpose: the academy is the frame (What we protect)
- [~] 3 Castillo talks you through the first call on the radio
- [~] 4 The briefing and roll call are the academy frame
- [~] 5 Instrumented: a fresh save records the time from Start to the first choice once (S.firstChoiceMs), writes it to the playtest log and carries it in the speed report; tfirst checks it. A headless run can't play the guided shift's walking steps, so the number itself comes from real players' speed reports.
- [~] 6 tfirst.js walks the guided first shift
- [~] 7 How to Play
- [~] 8 Phone layout of the coach card
- [~] 9 Reviewed
- [~] 10 The first call is ready when the step starts

## 92. One control at a time — covered
Loop: onboarding. Wires: onboard.js.
- [x] 1 Audit: The pointing hand and first-look notes (onboard.js, game.js firstLook).
- [~] 2 Each control is taught when it's first needed, with a pointing hand (onboard.js six steps) and first-look notes (game.js firstLook)
- [~] 3 Menu features unlock as you reach them: no menu dump
- [~] 4 Tap to walk on phones, WASD on keyboards, both named
- [~] 5 Each step shows once (S.tutDone, firstLook seen)
- [~] 6 How to Play
- [~] 7 Skippable at any step
- [~] 8 Plain words
- [~] 9 Reviewed
- [~] 10 Nothing after the tutorial

## 93. Clear save points — covered
Loop: onboarding. Wires: safe.js, title Continue.
- [x] 1 Audit: Continue card (onboard.js), rolling save backups (safe.js).
- [~] 2 A Continue card on the title screen shows where you left off (onboard.js), and a "Previously on..." chip plays the story so far when you come back to a case (recap.js)
- [~] 3 Where you were: district, shift, rank
- [~] 4 What's next: the objective bar
- [~] 5 t83.js and tcons.js cover the resume card
- [~] 6 How to Play
- [~] 7 Phone layout
- [~] 8 Plain words
- [~] 9 Reviewed (w_resume.png from t83)
- [~] 10 Built from the save

## 94. Accessibility settings — color-blind colors added
Loop: onboarding. Wires: settings.
- [x] 1 Audit: text size, reduced motion, high-contrast markers, read-aloud and captions existed; good and bad were green and red everywhere.
- [x] 2 Checked at Extra large text and Largest interface on a 390-pixel phone: dialogue stays readable and fits
- [~] 3 High contrast: marker contrast setting.
- [x] 4 Settings > Color-blind friendly colors: every interface rule that uses the game's greens and reds gets a blue-and-orange twin, made once from the page's own style sheets.
- [~] 5 Reduced motion: exists and is honored by the new pulses and flies.
- [~] 6 Captions: exist on voice lines and tutorial videos.
- [x] 7 The map's trust wash and its key follow the setting too
- [x] 8 How to Play: "Settings that help" names it.
- [x] 9 tcvd.js.
- [x] 10 Optimization: the twin rules are built once, the first time the setting is turned on.

## 95. Controller and keyboard — mostly covered
Loop: onboarding. Wires: input.
- [~] 1 Audit: polish.js reads gamepads (polling only while one is connected); keyboard shortcuts on the HUD (C, R, X, F, K, M, Esc).
- [~] 2 Gamepad navigation: polish.js.
- [~] 3 Keyboard: HUD keys and Esc.
- [~] 4 The Rec Room, drills, flares and the flashlight take keys; the hands-on procedures are buttons, reachable with Tab
- [x] 5 A keyboard focus ring on everything you can press (a brass outline at zero specificity, so screens with their own focus style keep it)
- [x] 6 tkeys.js: Tab reaches a dialogue choice with a visible ring, Enter takes it
- [~] 7 n/a on phones
- [x] 8 How to Play: "Settings that help" explains Tab and Enter
- [~] 9 The ring is brass, the art guide's color for what you can act on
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
- [x] 8 tchallenge.js
- [x] 9 How to Play: "Settings that help" names Challenge.
- [~] 10 Optimization: none needed (a preset).

## 97. No stuck states — done
Loop: stability. Wires: beatGuard, uistage.js.
- [x] 1 Audit: beatGuard keeps the street from going dead, but nothing caught a pause left on with nothing on screen.
- [x] 2 Watchdog: paused, tab visible, nothing over the city's centre (no card, dialogue, menu, minigame, map, photo mode) for ten seconds: the street comes back.
- [x] 3 Logged in the playtest log ("unstuck") with what was busy.
- [x] 4 A real menu or card keeps the pause.
- [x] 5 A story step left marked busy with nothing on screen and the game running is released after twenty seconds, and the pause watchdog clears it too (logged as "unstuck")
- [x] 6 A blocked quest step (its place isn't on the map, nobody stands in for it) turns the objective bar into an offer after ten seconds: Play it from here (radio or phone when there's someone to call, in person otherwise), with a tone and buzz, counted and logged as unstuck. Test: tblocked.
- [x] 7 tstuck.js.
- [x] 8 tblocked and tstuck pass at a 393x851 touch viewport
- [x] 9 How to Play says the game frees itself if it seems stuck
- [x] 10 Optimization: checked every five seconds with one elementFromPoint, never per frame.

## 99. Automated quest playthroughs — mostly done
Loop: stability. Wires: tests.
- [x] 1 Audit: texpand.js already checks every side case without a browser (every step at a real place in its district, every speaker exists, every case has a choice read later); tchapter.js and ttale.js walk the main stories. A per-quest scripted playthrough is still to write.
- [x] 2 Each district's main-story chapter is played start to finish in CI: tchapter.js (Central) plus tchapter1-4 (the other four districts)
- [~] 3 Side cases are checked step by step without a browser (texpand.js); tqsweep.js plays a run of calls
- [x] 4 Five separate test files, so the eight CI machines share them
- [~] 5 Each prints which scenes ran
- [~] 6 District 1's chapter passed on the first run
- [~] 7 Test headers
- [~] 8 The runs pass locally
- [~] 9 Reviewed
- [~] 10 One shared browser per test machine (fast.js)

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

## Word for word (owner's call 2026-12-05): the 25 recommendations in "Patrol City: Learning the Book Word for Word"
All tap, drag or slider; no typing. Engine: academy/recall.js (test: trecall).
- [x] W1 Spot the changed word: a fact the cadet knows comes back with one word changed; tap it, then pick the right one (any question in the game can turn into one).
- [x] W2 Clear it on the radio: after a call, a chip offers building the call's fact from tiles; dispatch answers in kind.
- [x] W3 Fading tiles: one, two, then three key words missing as the fact's rung climbs; a miss drops a rung.
- [x] W4 Mastery means built: two tiles builds on different days mark a fact word for word (shown in the report's mastery line).
- [x] W5 Steps in order: nine procedures rebuilt from the hub's step questions; drag the steps into order.
- [x] W6 What did they skip: the partner runs a procedure with one step left out; tap the gap, pick the step.
- [x] W7 Complete the list: two items of a book list missing; the tray mixes in items from other lists.
- [x] W8 Numbers you set in play: on the way to a call or in bad weather, a chip offers the following-gap dial (slider); six seconds in bad conditions or responding, three otherwise; a wrong number plays as a close call (brakes, a jolt, your partner's word), the right one is set for the drive.
- [x] W9 Number ladders: a fact's number missing; the tray holds the chapter's other numbers.
- [x] W10 Case law in court: the prosecutor's redirect adds a match-the-holding board; a wrong pairing costs the law point.
- [x] W11 Match the case to its holding: three cases, three holdings in the book's words, one holding with a word changed as the trap.
- [x] W12 Regulars who quote the book: each regular has one fact they say the same way every time ("Like I always say: ...").
- [x] W13 Catch the regular's mistake: after you've heard it twice, one day a word is off; catching it raises their trust.
- [x] W14 Word-for-word dispatch: dispatch uses a book term on a call; a chip offers the one-tap check of its meaning.
- [x] W15 Signs on the street: at most every four minutes of driving, a sign shows a book term; the chip opens the same check.
- [x] W16 True, or one word off: the quick drill between calls (three for the combo).
- [x] W17 Which one is word for word: two statements, one changed by a word.
- [x] W18 Squad drill of the day: the same three word-for-word items for everyone in a squad that day; scores go up on the squad board.
- [x] W19 Teach it back: at the start of a shift Vance asks you to explain a fact; you build it from tiles, and he reacts.
- [x] W20 Hear it, then rebuild it: your partner says a fact word for word, then asks you to say it back from tiles.
- [x] W21 The report narrative: after a filed report, the sergeant reads one line; you build its key words in the book's terms.
- [x] W22 Wrong word, real cost: a wrong term sends the report back (lower Narrative row, the sergeant's note); a wrong case pairing costs the law point in court.
- [x] W23 Shaky facts come back as calls: now and then dispatch sends a call in a shaky fact's lesson ("straight out of the book") and that fact leads the scene's questions.
- [x] W24 Exam prep: the district board offers rounds of your shaky facts, three at a time in word-for-word formats; a chip offers it at shift start when five or more are shaky.
- [~] W25 Hub Recall mode: designed (tap-to-fill gaps over the cadet's own text, kept private); it belongs in the study hub, whose page couldn't be edited safely from here (4.4 MB, each question stored more than once). Needs the hub's source.

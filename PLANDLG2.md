# Patrol City: 100 more dialogue recommendations (111 to 210), 10 passes each

The owner's call (2026-12-06): every recommendation in "Patrol City: 100 more ways to make dialogue satisfying" (https://claude.ai/artifact/ExVs2d7ysjSnQTFanwv18S) is broken into ten passes and implemented, the same way as PLANDLG.md.

Order: the top ten first (111, 113, 121, 112, 128, 139, 137, 177, 179, 186), then 111 to 210

Status: `[x]` done and live, `[~]` already covered by existing code (named), `[ ]` to do.

**Where it stands:** 220 passes done and live, 130 already covered by code that existed (named in each item), 650 still open.

---

## 113. Miranda timing
Wires: court, conduct, investigate.
- [x] 1 Audit: the warrant arrest already asks Miranda timing (read rights, let him talk, ask while driving) with a radio correction; nothing reached court
- [x] 2 The answer (sc.mir) rides with the arrest
- [x] 3 The warrant arrest now files a court case with it
- [~] 4 Covered: the court scene's own sound and debrief
- [x] 5 Court: questioning in custody without warnings is suppressed and costs the verdict
- [x] 6 Conduct: the court result moves block trust as before
- [x] 7 Lines for the defense, the judge and the ADA
- [x] 8 In the court debrief and the case file
- [x] 9 tquotes: the defense moves to suppress
- [x] 10 One field on the case

## 121. Cognitive interview
Wires: investigate, learn, case board.
- [~] 1 Covered: investigate.js already has the context question ("Take me back there. Where were you standing?") that brings back the real color under a streetlight (rec 53), tested in tinvest
- [~] 2 Covered: investigate.js already has the context question ("Take me back there. Where were you standing?") that brings back the real color under a streetlight (rec 53), tested in tinvest
- [~] 3 Covered: investigate.js already has the context question ("Take me back there. Where were you standing?") that brings back the real color under a streetlight (rec 53), tested in tinvest
- [~] 4 Covered: investigate.js already has the context question ("Take me back there. Where were you standing?") that brings back the real color under a streetlight (rec 53), tested in tinvest
- [~] 5 Covered: investigate.js already has the context question ("Take me back there. Where were you standing?") that brings back the real color under a streetlight (rec 53), tested in tinvest
- [~] 6 Covered: investigate.js already has the context question ("Take me back there. Where were you standing?") that brings back the real color under a streetlight (rec 53), tested in tinvest
- [~] 7 Covered: investigate.js already has the context question ("Take me back there. Where were you standing?") that brings back the real color under a streetlight (rec 53), tested in tinvest
- [~] 8 Covered: investigate.js already has the context question ("Take me back there. Where were you standing?") that brings back the real color under a streetlight (rec 53), tested in tinvest
- [~] 9 Covered: investigate.js already has the context question ("Take me back there. Where were you standing?") that brings back the real color under a streetlight (rec 53), tested in tinvest
- [~] 10 Covered: investigate.js already has the context question ("Take me back there. Where were you standing?") that brings back the real color under a streetlight (rec 53), tested in tinvest

## 112. Show evidence mid-talk
Wires: case file, investigate, convo.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: case file reads or feeds it
- [ ] 6 Wire two: investigate reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, convo)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 128. Promise ledger
Wires: memory, regulars, path.
- [x] 1 Audit: promises lived in memory.js (open, kept, broken) without a list
- [~] 2 Covered: memory keeps them
- [x] 3 A promise list: open, kept and broken
- [~] 4 The house marker and toast already answer
- [x] 5 On Your Path
- [x] 6 Broken ones are remembered by the people (memory deeds)
- [x] 7 Lines
- [x] 8 Your Path
- [x] 9 ttalk2: the list shows
- [x] 10 Built when Your Path opens

## 139. Texts between shifts
Wires: phone, regulars, memory.
- [x] 1 Audit: phones held contacts and calls (S.cell, S.contacts); nobody texted
- [x] 2 S.texts keeps each text, the shift and your reply
- [x] 3 At shift start, someone whose number you have and who trusts you texts (half the time)
- [x] 4 A two-note phone chime and a buzz; the text as a card
- [x] 5 One tap texts back; their trust grows
- [x] 6 The next talk with them brings up your reply (or that you never answered)
- [x] 7 Lines by how close you are
- [x] 8 Kept in the camera log
- [x] 9 ttalk2: a text arrives with a reply chip
- [x] 10 Runs once a shift on the bus

## 137. Rumors that drift
Wires: rumors, record, memory.
- [x] 1 Audit: rumors.js points at places; nothing retold what you did
- [x] 2 S.drift keeps the retelling
- [x] 3 A closed call gets retold wrong (kinder or harsher than the truth)
- [x] 4 Heard on the street with a chip
- [x] 5 Setting it straight raises the block's trust
- [x] 6 Counted toward your nickname and the daily report
- [x] 7 Lines for good and bad retellings
- [~] 8 Covered: kept in the save; the rumor shows as a toast
- [x] 9 ttalk2: a drifted rumor and its chip
- [x] 10 Once per call, one per shift

## 177. Daily observation report
Wires: debrief, career, learn.
- [x] 1 Audit: debriefs graded calls; nobody wrote up the shift
- [x] 2 S.dor keeps each shift's ratings
- [x] 3 Radio, interviews, community and tone rated 1 to 7 from what you did
- [~] 4 Covered: the shift report's stamp and sound
- [x] 5 Reads radio acknowledgements
- [x] 6 Reads contradictions, kneeling, texts, rumors set straight
- [x] 7 Sgt. Castillo's words
- [x] 8 On the shift report
- [x] 9 ttalk2: the report shows
- [x] 10 Built once at shift end

## 179. Shift handoff
Wires: radio, case board, watchlog.
- [x] 1 Audit: shifts ended without a handoff
- [~] 2 Covered: promises and holding calls keep their own state
- [x] 3 The handoff names what's still open
- [~] 4 The shift report's own sound
- [x] 5 Promises feed it
- [x] 6 Holding calls feed it
- [x] 7 Lines
- [x] 8 On the shift report
- [x] 9 ttalk2: the handoff shows
- [x] 10 Once a shift

## 111. Point out a contradiction
Wires: dialogue log, case board, investigate.
- [x] 1 Audit: investigations already separate witnesses and take a witness back to the moment; nothing let you set one witness's words against the other's
- [~] 2 Covered: the notes list keeps each witness's words by source
- [x] 3 When the second witness's color differs, you can read the first one's words back
- [x] 4 Their answer, a two-note chime and a buzz
- [x] 5 The case file notes the contradiction and what settled it
- [x] 6 The settled color goes into your notes for the BOLO
- [x] 7 Lines for the lit, the mixed-up and the sure witness
- [x] 8 Case file entry
- [x] 9 tinvest passes with it (the option stays away once a witness was taken back to the moment)
- [x] 10 Computed once per answer

## 114. Write that down
Wires: reports, court, case file.
- [x] 1 Audit: letting him talk without questions was already the middle answer
- [~] 2 Covered: the same field (mir 1)
- [x] 3 Court hears that you wrote his own words down, and the statement comes in
- [~] 4 Covered: the court scene answers back
- [x] 5 Court reads it
- [x] 6 The report: you wrote down his words
- [x] 7 Lines
- [x] 8 Court debrief
- [x] 9 tquotes covers the court path
- [x] 10 No cost

## 115. Tap a word to ask about it
Wires: topics, investigate, convo.
- [~] 1 Covered: topic chips (topics.js) let you raise what you've picked up with anyone, and each person answers their own way
- [~] 2 Covered: topic chips (topics.js) let you raise what you've picked up with anyone, and each person answers their own way
- [~] 3 Covered: topic chips (topics.js) let you raise what you've picked up with anyone, and each person answers their own way
- [~] 4 Covered: topic chips (topics.js) let you raise what you've picked up with anyone, and each person answers their own way
- [~] 5 Covered: topic chips (topics.js) let you raise what you've picked up with anyone, and each person answers their own way
- [~] 6 Covered: topic chips (topics.js) let you raise what you've picked up with anyone, and each person answers their own way
- [~] 7 Covered: topic chips (topics.js) let you raise what you've picked up with anyone, and each person answers their own way
- [~] 8 Covered: topic chips (topics.js) let you raise what you've picked up with anyone, and each person answers their own way
- [~] 9 Covered: topic chips (topics.js) let you raise what you've picked up with anyone, and each person answers their own way
- [~] 10 Covered: topic chips (topics.js) let you raise what you've picked up with anyone, and each person answers their own way

## 116. Say it back
Wires: procedural justice pillars, trust, deesc.
- [x] 1 Audit: talks had reflect (name the feeling) and open questions; nothing said the story back
- [~] 2 Covered: the talk state keeps each act
- [x] 3 A new act, Say back what you heard, strongest with someone who needs to be heard, weak as an opener
- [~] 4 Covered: every act moves the tension meter with its sound
- [x] 5 Counts toward Voice on the procedural justice pillars
- [x] 6 Teaching note on the end screen
- [x] 7 Two ways to say it and two notes
- [x] 8 On the talk's end screen
- [x] 9 ttalk2: the act is offered in a talk
- [x] 10 Same cost as any act

## 117. Name the feeling
Wires: deesc, trust, pillars.
- [~] 1 Covered: deesc.js has Name the feeling you are hearing (reflect), strongest with someone who needs to be heard or respected, weaker when it misses
- [~] 2 Covered: deesc.js has Name the feeling you are hearing (reflect), strongest with someone who needs to be heard or respected, weaker when it misses
- [~] 3 Covered: deesc.js has Name the feeling you are hearing (reflect), strongest with someone who needs to be heard or respected, weaker when it misses
- [~] 4 Covered: deesc.js has Name the feeling you are hearing (reflect), strongest with someone who needs to be heard or respected, weaker when it misses
- [~] 5 Covered: deesc.js has Name the feeling you are hearing (reflect), strongest with someone who needs to be heard or respected, weaker when it misses
- [~] 6 Covered: deesc.js has Name the feeling you are hearing (reflect), strongest with someone who needs to be heard or respected, weaker when it misses
- [~] 7 Covered: deesc.js has Name the feeling you are hearing (reflect), strongest with someone who needs to be heard or respected, weaker when it misses
- [~] 8 Covered: deesc.js has Name the feeling you are hearing (reflect), strongest with someone who needs to be heard or respected, weaker when it misses
- [~] 9 Covered: deesc.js has Name the feeling you are hearing (reflect), strongest with someone who needs to be heard or respected, weaker when it misses
- [~] 10 Covered: deesc.js has Name the feeling you are hearing (reflect), strongest with someone who needs to be heard or respected, weaker when it misses

## 118. Offer real choices
Wires: deesc, pillars, conduct.
- [~] 1 Covered: deesc.js has Offer two choices they can live with (options), strongest with someone who needs control
- [~] 2 Covered: deesc.js has Offer two choices they can live with (options), strongest with someone who needs control
- [~] 3 Covered: deesc.js has Offer two choices they can live with (options), strongest with someone who needs control
- [~] 4 Covered: deesc.js has Offer two choices they can live with (options), strongest with someone who needs control
- [~] 5 Covered: deesc.js has Offer two choices they can live with (options), strongest with someone who needs control
- [~] 6 Covered: deesc.js has Offer two choices they can live with (options), strongest with someone who needs control
- [~] 7 Covered: deesc.js has Offer two choices they can live with (options), strongest with someone who needs control
- [~] 8 Covered: deesc.js has Offer two choices they can live with (options), strongest with someone who needs control
- [~] 9 Covered: deesc.js has Offer two choices they can live with (options), strongest with someone who needs control
- [~] 10 Covered: deesc.js has Offer two choices they can live with (options), strongest with someone who needs control

## 119. Only promise what policy allows
Wires: conduct, memory, promises.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: conduct reads or feeds it
- [ ] 6 Wire two: memory reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, promises)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 120. Check they understood
Wires: kids, callers, trust.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: kids reads or feeds it
- [ ] 6 Wire two: callers reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, trust)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 122. Build the sketch
Wires: case board, investigate, photos.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: case board reads or feeds it
- [ ] 6 Wire two: investigate reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, photos)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 123. Drop the jargon
Wires: trust, radio discipline, callers.
- [x] 1 Audit: no answer ever came out as jargon
- [~] 2 No new state (a stat)
- [x] 3 Now and then one answer on a call is radio-speak
- [x] 4 The caller is lost; your inner voice says plain words
- [x] 5 Trust drops (the caller's account)
- [x] 6 Stat for the daily report
- [x] 7 Lines
- [~] 8 Shown in the moment
- [x] 9 ?jargon forces it for tests; tdlgend runs call talk
- [x] 10 One check per call talk

## 124. A patience meter
Wires: deesc, convo, onlookers.
- [~] 1 Covered: every talk has a live tension meter you can read, and a walk-away when it runs out (deesc.js); crisis talks give more time
- [~] 2 Covered: every talk has a live tension meter you can read, and a walk-away when it runs out (deesc.js); crisis talks give more time
- [~] 3 Covered: every talk has a live tension meter you can read, and a walk-away when it runs out (deesc.js); crisis talks give more time
- [~] 4 Covered: every talk has a live tension meter you can read, and a walk-away when it runs out (deesc.js); crisis talks give more time
- [~] 5 Covered: every talk has a live tension meter you can read, and a walk-away when it runs out (deesc.js); crisis talks give more time
- [~] 6 Covered: every talk has a live tension meter you can read, and a walk-away when it runs out (deesc.js); crisis talks give more time
- [~] 7 Covered: every talk has a live tension meter you can read, and a walk-away when it runs out (deesc.js); crisis talks give more time
- [~] 8 Covered: every talk has a live tension meter you can read, and a walk-away when it runs out (deesc.js); crisis talks give more time
- [~] 9 Covered: every talk has a live tension meter you can read, and a walk-away when it runs out (deesc.js); crisis talks give more time
- [~] 10 Covered: every talk has a live tension meter you can read, and a walk-away when it runs out (deesc.js); crisis talks give more time

## 125. Read the room first
Wires: calls, deesc, inserts.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: calls reads or feeds it
- [ ] 6 Wire two: deesc reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, inserts)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 126. Clear up a mix-up
Wires: calls, read-back, trust.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: calls reads or feeds it
- [ ] 6 Wire two: read-back reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, trust)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 127. Apologize properly
Wires: trust, conduct, memory.
- [~] 1 Covered: deesc.js has Own the last thing you said and start over (repair), which takes back most of a spike; partner check-ins credit honesty
- [~] 2 Covered: deesc.js has Own the last thing you said and start over (repair), which takes back most of a spike; partner check-ins credit honesty
- [~] 3 Covered: deesc.js has Own the last thing you said and start over (repair), which takes back most of a spike; partner check-ins credit honesty
- [~] 4 Covered: deesc.js has Own the last thing you said and start over (repair), which takes back most of a spike; partner check-ins credit honesty
- [~] 5 Covered: deesc.js has Own the last thing you said and start over (repair), which takes back most of a spike; partner check-ins credit honesty
- [~] 6 Covered: deesc.js has Own the last thing you said and start over (repair), which takes back most of a spike; partner check-ins credit honesty
- [~] 7 Covered: deesc.js has Own the last thing you said and start over (repair), which takes back most of a spike; partner check-ins credit honesty
- [~] 8 Covered: deesc.js has Own the last thing you said and start over (repair), which takes back most of a spike; partner check-ins credit honesty
- [~] 9 Covered: deesc.js has Own the last thing you said and start over (repair), which takes back most of a spike; partner check-ins credit honesty
- [~] 10 Covered: deesc.js has Own the last thing you said and start over (repair), which takes back most of a spike; partner check-ins credit honesty

## 129. Ask twice
Wires: investigate, case board, callvoice.
- [~] 1 Covered: callvoice.js answers a lying caller with "Tell me the whole thing again, from the beginning," and the second telling shifts
- [~] 2 Covered: callvoice.js answers a lying caller with "Tell me the whole thing again, from the beginning," and the second telling shifts
- [~] 3 Covered: callvoice.js answers a lying caller with "Tell me the whole thing again, from the beginning," and the second telling shifts
- [~] 4 Covered: callvoice.js answers a lying caller with "Tell me the whole thing again, from the beginning," and the second telling shifts
- [~] 5 Covered: callvoice.js answers a lying caller with "Tell me the whole thing again, from the beginning," and the second telling shifts
- [~] 6 Covered: callvoice.js answers a lying caller with "Tell me the whole thing again, from the beginning," and the second telling shifts
- [~] 7 Covered: callvoice.js answers a lying caller with "Tell me the whole thing again, from the beginning," and the second telling shifts
- [~] 8 Covered: callvoice.js answers a lying caller with "Tell me the whole thing again, from the beginning," and the second telling shifts
- [~] 9 Covered: callvoice.js answers a lying caller with "Tell me the whole thing again, from the beginning," and the second telling shifts
- [~] 10 Covered: callvoice.js answers a lying caller with "Tell me the whole thing again, from the beginning," and the second telling shifts

## 130. Say no with a reason
Wires: trust, pillars, regulars.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: trust reads or feeds it
- [ ] 6 Wire two: pillars reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, regulars)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 131. Let them save face
Wires: deesc, onlookers, pillars.
- [x] 1 Audit: no act gave a person a way out in front of a crowd
- [~] 2 Covered: the talk state
- [x] 3 A new act, Give them a way out, strongest with someone who needs respect or control
- [~] 4 Covered: the tension meter
- [x] 5 Counts toward Respect on the pillars
- [x] 6 Onlookers already react to how the talk went (item 77)
- [x] 7 Lines and notes
- [x] 8 On the end screen
- [x] 9 ttalk2: offered in a talk
- [x] 10 Same cost as any act

## 132. Explain the radio
Wires: radio, callers, trust.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: radio reads or feeds it
- [ ] 6 Wire two: callers reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, trust)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 133. Held-back details
Wires: regulars, investigate, memory.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: regulars reads or feeds it
- [ ] 6 Wire two: investigate reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, memory)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 134. Ask for consent the right way
Wires: court, policy spine, patrolops.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: court reads or feeds it
- [ ] 6 Wire two: policy spine reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, patrolops)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 135. Weigh who is talking
Wires: rumors, investigate, memory.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: rumors reads or feeds it
- [ ] 6 Wire two: investigate reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, memory)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 136. Follow-up visits
Wires: memory, map plaques, regulars.
- [x] 1 Audit: nothing sent you back to an address
- [~] 2 Covered: memory deeds keep where and who
- [x] 3 A rumor about what you did leads back to the address
- [x] 4 A short follow-up scene: they're doing better
- [x] 5 The block's trust rises
- [x] 6 RP and a stat
- [x] 7 Lines
- [x] 8 The lead's pin on the map
- [x] 9 tweave: the rumor is offered
- [x] 10 Only when the grapevine looks for leads

## 138. A street nickname
Wires: your style, memory, lines.
- [x] 1 Audit: no nickname existed
- [x] 2 Computed from your stats, never stored
- [x] 3 The street calls you by it (rule database line with {nick})
- [~] 4 Covered: the bubble and blip of a street line
- [x] 5 Kneeling, texting back, setting rumors straight, contradictions, coffee each earn one
- [x] 6 lineFacts reads it
- [x] 7 Four lines
- [~] 8 Heard on the street
- [x] 9 ttalk2 and tcoverage
- [x] 10 A few comparisons when a line is picked

## 140. Opinions that agree
Wires: regulars, rumors, lines.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: regulars reads or feeds it
- [ ] 6 Wire two: rumors reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, lines)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 141. Grudges that soften
Wires: memory, offenders, pillars.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: memory reads or feeds it
- [ ] 6 Wire two: offenders reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, pillars)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 142. Family of past subjects
Wires: memory, calls, offenders.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: memory reads or feeds it
- [ ] 6 Wire two: calls reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, offenders)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 143. Advice they act on
Wires: regulars, callbacks, memory.
- [x] 1 Audit: regulars told their stories; none asked what you'd do
- [x] 2 S.beats.adv keeps the question and your answer
- [x] 3 A regular who trusts you asks for advice, and on a later shift tells you how it went
- [~] 4 Covered: the talk's own blip and choice sound
- [x] 5 The weave bus brings it into a talk
- [x] 6 Their trust and story read it
- [x] 7 Lines for both outcomes
- [~] 8 Kept in the save; told in the talk
- [x] 9 ttalk2: the beat builds
- [x] 10 Runs only when a talk opens

## 144. Dates that matter to people
Wires: calendar, regulars, memory.
- [x] 1 Audit: no dates belonged to people
- [x] 2 A birthday per person, worked out from their id, on a day of the academy term
- [x] 3 On the day, they mention it; you can wish them well
- [~] 4 The talk answers back
- [x] 5 The calendar decides the day
- [x] 6 Trust grows
- [x] 7 Lines
- [~] 8 In the talk
- [x] 9 ttalk2
- [x] 10 One hash per talk

## 145. Inside jokes
Wires: regulars, banter, memory.
- [x] 1 Audit: no running jokes
- [x] 2 S.beats.joke keeps the joke and how often it came back
- [x] 3 The third friendly talk makes one; later talks bring it back, three times at most
- [~] 4 The talk
- [x] 5 Trust gates it
- [x] 6 Each person gets their own joke
- [x] 7 Lines
- [~] 8 In the talk
- [x] 9 ttalk2
- [x] 10 Talk-time only

## 146. Introductions
Wires: district trust, regulars, record.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: district trust reads or feeds it
- [ ] 6 Wire two: regulars reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, record)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 147. Lives off screen
Wires: regulars, seasons, lines.
- [x] 1 Audit: regulars' lives didn't move between visits
- [x] 2 S.beats.news keeps when they last had news
- [x] 3 Every few shifts, a bit of news from their life
- [~] 4 The talk
- [x] 5 Trust gates it
- [x] 6 Lines vary
- [x] 7 Four lives
- [~] 8 In the talk
- [x] 9 ttalk2
- [x] 10 Talk-time only

## 148. Gentle corrections
Wires: investigate, trust, witnesses.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: investigate reads or feeds it
- [ ] 6 Wire two: trust reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, witnesses)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 149. Wary from the past
Wires: trust, pillars, regulars.
- [x] 1 Audit: everyone started neutral
- [x] 2 Some people start wary (one in seven), worked out from their id
- [x] 3 They say why once; owning it earns trust
- [~] 4 The talk
- [x] 5 Trust reads it
- [x] 6 Stat for the daily report
- [x] 7 Lines
- [~] 8 In the talk
- [x] 9 ttalk2
- [x] 10 Once per person

## 150. Update the victim
Wires: case board, phone, memory.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: case board reads or feeds it
- [ ] 6 Wire two: phone reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, memory)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 151. Faces at graduation
Wires: finale, memory, regulars.
- [~] 1 Covered: finale.js brings people you helped and friends to the graduation, with why each came
- [~] 2 Covered: finale.js brings people you helped and friends to the graduation, with why each came
- [~] 3 Covered: finale.js brings people you helped and friends to the graduation, with why each came
- [~] 4 Covered: finale.js brings people you helped and friends to the graduation, with why each came
- [~] 5 Covered: finale.js brings people you helped and friends to the graduation, with why each came
- [~] 6 Covered: finale.js brings people you helped and friends to the graduation, with why each came
- [~] 7 Covered: finale.js brings people you helped and friends to the graduation, with why each came
- [~] 8 Covered: finale.js brings people you helped and friends to the graduation, with why each came
- [~] 9 Covered: finale.js brings people you helped and friends to the graduation, with why each came
- [~] 10 Covered: finale.js brings people you helped and friends to the graduation, with why each came

## 152. Where is your partner
Wires: partners, regulars, lines.
- [x] 1 Audit: nobody asked after your partner
- [~] 2 S.pmem knows your partners
- [x] 3 Riding alone, people who know you ask after the partner you're closest to
- [~] 4 The talk
- [x] 5 Partners feed it
- [x] 6 Once a shift per person
- [x] 7 Lines
- [~] 8 In the talk
- [x] 9 ttalk2
- [x] 10 Talk-time only

## 153. Witnesses remember how they were treated
Wires: investigate, memory, trust.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: investigate reads or feeds it
- [ ] 6 Wire two: memory reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, trust)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 154. Chapter callbacks
Wires: storyteller, chapters, memory.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: storyteller reads or feeds it
- [ ] 6 Wire two: chapters reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, memory)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 155. They ask about you
Wires: academy days, regulars, lines.
- [x] 1 Audit: talks were all about them
- [x] 2 Once a shift per person
- [x] 3 Close friends ask how the academy is going, with your day of the term
- [~] 4 The talk
- [x] 5 The calendar feeds it
- [x] 6 A stat for sharing
- [x] 7 Lines
- [~] 8 In the talk
- [x] 9 ttalk2
- [x] 10 Talk-time only

## 156. They notice your gear
Wires: gear, loot, lines.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: gear reads or feeds it
- [ ] 6 Wire two: loot reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, lines)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 157. Lost and found
Wires: rare finds, regulars, items.
- [x] 1 Audit: no lost-and-found
- [x] 2 S.lost
- [x] 3 A call turns up a lost item with an owner
- [x] 4 Toast and chip
- [x] 5 Trust grows when you return it
- [x] 6 Stat
- [x] 7 Lines
- [~] 8 In the moment
- [x] 9 ttalk2
- [x] 10 One check per call

## 158. Kids grow up
Wires: chapters, regulars, appearance.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: chapters reads or feeds it
- [ ] 6 Wire two: regulars reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, appearance)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 159. Epilogue lines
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

## 160. One relationship that goes wrong
Wires: memory, conduct, regulars.
- [x] 1 Audit: broken promises were noted (memory) but the person didn't say so
- [x] 2 S.beats.cool marks them
- [x] 3 The next talk, they say it once, and their trust drops and stays low
- [~] 4 The talk
- [x] 5 Memory's broken promises feed it
- [x] 6 Trust reads it
- [x] 7 Lines
- [x] 8 Promise list on Your Path shows it
- [x] 9 ttalk2
- [x] 10 Talk-time only

## 161. What would you do
Wires: partners, calls, cartalk.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: partners reads or feeds it
- [ ] 6 Wire two: calls reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, cartalk)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 162. Your partner has a dilemma
Wires: partners, chapters, cartalk.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: partners reads or feeds it
- [ ] 6 Wire two: chapters reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, cartalk)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 163. Partners talk about each other
Wires: partners, cartalk, lines.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: partners reads or feeds it
- [ ] 6 Wire two: cartalk reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, lines)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 164. Your partner borrows your phrase
Wires: your style, partners, cartalk.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: your style reads or feeds it
- [ ] 6 Wire two: partners reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, cartalk)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 165. Shared memories
Wires: memory, cartalk, partners.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: memory reads or feeds it
- [ ] 6 Wire two: cartalk reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, partners)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 166. Quiet is allowed
Wires: music, cartalk, pacing.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: music reads or feeds it
- [ ] 6 Wire two: cartalk reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, pacing)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 167. Cover for me
Wires: conduct, reports, partners.
- [~] 1 Covered: failure.js has a partner offer to leave your mistake out of the report; leaving it out costs trust and comes back as a mismatch
- [~] 2 Covered: failure.js has a partner offer to leave your mistake out of the report; leaving it out costs trust and comes back as a mismatch
- [~] 3 Covered: failure.js has a partner offer to leave your mistake out of the report; leaving it out costs trust and comes back as a mismatch
- [~] 4 Covered: failure.js has a partner offer to leave your mistake out of the report; leaving it out costs trust and comes back as a mismatch
- [~] 5 Covered: failure.js has a partner offer to leave your mistake out of the report; leaving it out costs trust and comes back as a mismatch
- [~] 6 Covered: failure.js has a partner offer to leave your mistake out of the report; leaving it out costs trust and comes back as a mismatch
- [~] 7 Covered: failure.js has a partner offer to leave your mistake out of the report; leaving it out costs trust and comes back as a mismatch
- [~] 8 Covered: failure.js has a partner offer to leave your mistake out of the report; leaving it out costs trust and comes back as a mismatch
- [~] 9 Covered: failure.js has a partner offer to leave your mistake out of the report; leaving it out costs trust and comes back as a mismatch
- [~] 10 Covered: failure.js has a partner offer to leave your mistake out of the report; leaving it out costs trust and comes back as a mismatch

## 168. Dispatchers with styles
Wires: dispatcher arcs, radio, districts.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: dispatcher arcs reads or feeds it
- [ ] 6 Wire two: radio reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, districts)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 169. Radio downtime humor
Wires: radio, pacing, lines.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: radio reads or feeds it
- [ ] 6 Wire two: pacing reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, lines)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 170. The sergeant hears your radio
Wires: roll call, radio discipline, debrief.
- [x] 1 Audit: roll call didn't mention your radio
- [x] 2 S.ackSh snapshots acknowledgements per shift
- [x] 3 The sergeant's note on yesterday's radio at shift start
- [x] 4 Toast at roll call
- [x] 5 Reads the acks
- [x] 6 Matches the daily report
- [x] 7 Three lines
- [~] 8 Shown once at roll call
- [x] 9 ttalk2 covers the bus
- [x] 10 Once a shift

## 171. Units ask for you by name
Wires: squad, career, radio.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: squad reads or feeds it
- [ ] 6 Wire two: career reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, radio)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 172. Co-op quick lines
Wires: co-op, PvP sims, net.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: co-op reads or feeds it
- [ ] 6 Wire two: PvP sims reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, net)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 173. Roles talk differently
Wires: co-op, debrief, deesc.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: co-op reads or feeds it
- [ ] 6 Wire two: debrief reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, deesc)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 174. When co-op partners split
Wires: co-op, deesc, debrief.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: co-op reads or feeds it
- [ ] 6 Wire two: deesc reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, debrief)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 175. Shout-outs at roll call
Wires: squad, roll call, net.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: squad reads or feeds it
- [ ] 6 Wire two: roll call reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, net)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 176. Squad nicknames
Wires: squad, PvP sims, minigames.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: squad reads or feeds it
- [ ] 6 Wire two: PvP sims reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, minigames)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 178. Become the partner
Wires: chapters, cartalk, ngplus.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: chapters reads or feeds it
- [ ] 6 Wire two: cartalk reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, ngplus)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 180. Dispatch thanks clean traffic
Wires: radio discipline, dispatcher, feel.
- [x] 1 Audit: acknowledgements got no answer back
- [x] 2 Counted in S.acks
- [x] 3 Every fifth clean acknowledgement, dispatch says thanks
- [x] 4 A short chime
- [x] 5 Radio feed shows it
- [x] 6 The daily report reads the acks
- [x] 7 Line
- [x] 8 In the radio log
- [x] 9 ttalk2 covers the bus
- [x] 10 One counter

## 181. Reactions on the squad board
Wires: squad board, net, icons.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: squad board reads or feeds it
- [ ] 6 Wire two: net reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, icons)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 182. People remember both of you
Wires: co-op, memory, regulars.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: co-op reads or feeds it
- [ ] 6 Wire two: memory reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, regulars)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 183. Good sport after a sim
Wires: PvP sims, squad, minigames.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: PvP sims reads or feeds it
- [ ] 6 Wire two: squad reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, minigames)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 184. After-shift diner
Wires: partners, trust, offtime.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: partners reads or feeds it
- [ ] 6 Wire two: trust reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, offtime)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 185. Classmates study chat
Wires: academy, quizzes, learn.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: academy reads or feeds it
- [ ] 6 Wire two: quizzes reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, learn)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 186. A light beat after a heavy one
Wires: storyteller, cartalk, pacing.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: storyteller reads or feeds it
- [ ] 6 Wire two: cartalk reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, pacing)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 187. Line of the shift
Wires: recap, quote cards, squad.
- [x] 1 Audit: quotes were kept only by hand (Keep in the log)
- [x] 2 S.lineSh and S.lineLog keep the line
- [x] 3 The weightiest line you said this shift
- [~] 4 The shift report
- [x] 5 On the shift report
- [x] 6 Kept in a log of lines (30)
- [x] 7 Label
- [x] 8 On the shift report
- [x] 9 ttalk2: the line shows
- [x] 10 One field per heavy choice

## 188. They will remember that
Wires: memory, dialogue, feel.
- [x] 1 Audit: heavy choices had a sound and buzz, no words
- [~] 2 Nothing stored
- [x] 3 After the first heavy choice of a shift: "They'll remember that."
- [x] 4 As a toast and a caption
- [x] 5 The choice sound fires the bus
- [x] 6 Once a shift
- [x] 7 Line
- [~] 8 Shown in the moment
- [x] 9 ttalk2 covers the bus
- [x] 10 One check per heavy choice

## 189. Reading comfort
Wires: settings, dialogue box, index.html.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: settings reads or feeds it
- [ ] 6 Wire two: dialogue box reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, index.html)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 190. Weight on one word
Wires: dialogue box, lines, STYLE.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: dialogue box reads or feeds it
- [ ] 6 Wire two: lines reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, STYLE)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 191. Text pace by state
Wires: voice blips, reading speed, emotions.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: voice blips reads or feeds it
- [ ] 6 Wire two: reading speed reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, emotions)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 192. Shot changes
Wires: scene camera, portraits, cinema.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: scene camera reads or feeds it
- [ ] 6 Wire two: portraits reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, cinema)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 193. The world quiets for talk
Wires: sound mix, citysound, music.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: sound mix reads or feeds it
- [ ] 6 Wire two: citysound reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, music)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 194. Timers only when it is urgent
Wires: deesc, settings, pacing.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: deesc reads or feeds it
- [ ] 6 Wire two: settings reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, pacing)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 195. Things you do, not say
Wires: deesc, sprites, pillars.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: deesc reads or feeds it
- [ ] 6 Wire two: sprites reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, pillars)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 196. Paths not taken
Wires: replays, training sims, debrief.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: replays reads or feeds it
- [ ] 6 Wire two: training sims reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, debrief)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 197. Rewind in training
Wires: academy, sims, decide.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: academy reads or feeds it
- [ ] 6 Wire two: sims reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, decide)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 198. Three frames for three channels
Wires: radio, phone, dialogue box.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: radio reads or feeds it
- [ ] 6 Wire two: phone reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, dialogue box)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 199. One light per scene
Wires: art guide, portraits, mood.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: art guide reads or feeds it
- [ ] 6 Wire two: portraits reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, mood)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 200. A theme per regular
Wires: score, regulars, music.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: score reads or feeds it
- [ ] 6 Wire two: regulars reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, music)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 201. Names said the same way
Wires: voice blips, polish, regulars.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: voice blips reads or feeds it
- [ ] 6 Wire two: polish reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, regulars)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 202. Basic Spanish phrases
Wires: academy, language calls, learn.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: academy reads or feeds it
- [ ] 6 Wire two: language calls reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, learn)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 203. Three-person scenes
Wires: deesc, onlookers, convo.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: deesc reads or feeds it
- [ ] 6 Wire two: onlookers reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, convo)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 204. Shapes, not only colors
Wires: choice styles, icons, settings.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: choice styles reads or feeds it
- [ ] 6 Wire two: icons reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, settings)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 205. Thumb reach
Wires: phone layout, dialogue box, settings.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: phone layout reads or feeds it
- [ ] 6 Wire two: dialogue box reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, settings)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 206. Pause anywhere
Wires: save, previously lines, dialogue.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: save reads or feeds it
- [ ] 6 Wire two: previously lines reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, dialogue)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 207. Size by part
Wires: settings, dialogue box, index.html.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: settings reads or feeds it
- [ ] 6 Wire two: dialogue box reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, index.html)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 208. Heads-up for heavy calls
Wires: settings, calls, pacing.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: settings reads or feeds it
- [ ] 6 Wire two: calls reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, pacing)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 209. Your radio sign-off
Wires: radio, your style, lines.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: radio reads or feeds it
- [ ] 6 Wire two: your style reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, lines)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 210. One-tap scene feedback
Wires: playtest log, debrief, settings.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: playtest log reads or feeds it
- [ ] 6 Wire two: debrief reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, settings)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

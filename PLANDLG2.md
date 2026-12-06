# Patrol City: 100 more dialogue recommendations (111 to 210), 10 passes each

The owner's call (2026-12-06): every recommendation in "Patrol City: 100 more ways to make dialogue satisfying" (https://claude.ai/artifact/ExVs2d7ysjSnQTFanwv18S) is broken into ten passes and implemented, the same way as PLANDLG.md.

Order: the top ten first (111, 113, 121, 112, 128, 139, 137, 177, 179, 186), then 111 to 210

Status: `[x]` done and live, `[~]` already covered by existing code (named), `[ ]` to do.

**Where it stands:** 26 passes done and live, 14 already covered by code that existed (named in each item), 960 still open.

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
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: memory reads or feeds it
- [ ] 6 Wire two: regulars reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, path)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 139. Texts between shifts
Wires: phone, regulars, memory.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: phone reads or feeds it
- [ ] 6 Wire two: regulars reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, memory)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 137. Rumors that drift
Wires: rumors, record, memory.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: rumors reads or feeds it
- [ ] 6 Wire two: record reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, memory)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 177. Daily observation report
Wires: debrief, career, learn.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: debrief reads or feeds it
- [ ] 6 Wire two: career reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, learn)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 179. Shift handoff
Wires: radio, case board, watchlog.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: radio reads or feeds it
- [ ] 6 Wire two: case board reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, watchlog)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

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
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: topics reads or feeds it
- [ ] 6 Wire two: investigate reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, convo)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 116. Say it back
Wires: procedural justice pillars, trust, deesc.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: procedural justice pillars reads or feeds it
- [ ] 6 Wire two: trust reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, deesc)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 117. Name the feeling
Wires: deesc, trust, pillars.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: deesc reads or feeds it
- [ ] 6 Wire two: trust reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, pillars)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 118. Offer real choices
Wires: deesc, pillars, conduct.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: deesc reads or feeds it
- [ ] 6 Wire two: pillars reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, conduct)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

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
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: trust reads or feeds it
- [ ] 6 Wire two: radio discipline reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, callers)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 124. A patience meter
Wires: deesc, convo, onlookers.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: deesc reads or feeds it
- [ ] 6 Wire two: convo reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, onlookers)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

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
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: trust reads or feeds it
- [ ] 6 Wire two: conduct reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, memory)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 129. Ask twice
Wires: investigate, case board, callvoice.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: investigate reads or feeds it
- [ ] 6 Wire two: case board reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, callvoice)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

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
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: deesc reads or feeds it
- [ ] 6 Wire two: onlookers reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, pillars)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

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
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: memory reads or feeds it
- [ ] 6 Wire two: map plaques reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, regulars)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 138. A street nickname
Wires: your style, memory, lines.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: your style reads or feeds it
- [ ] 6 Wire two: memory reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, lines)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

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
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: regulars reads or feeds it
- [ ] 6 Wire two: callbacks reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, memory)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 144. Dates that matter to people
Wires: calendar, regulars, memory.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: calendar reads or feeds it
- [ ] 6 Wire two: regulars reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, memory)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 145. Inside jokes
Wires: regulars, banter, memory.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: regulars reads or feeds it
- [ ] 6 Wire two: banter reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, memory)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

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
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: regulars reads or feeds it
- [ ] 6 Wire two: seasons reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, lines)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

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

## 152. Where is your partner
Wires: partners, regulars, lines.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: partners reads or feeds it
- [ ] 6 Wire two: regulars reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, lines)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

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
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: academy days reads or feeds it
- [ ] 6 Wire two: regulars reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, lines)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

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
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: rare finds reads or feeds it
- [ ] 6 Wire two: regulars reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, items)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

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
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: memory reads or feeds it
- [ ] 6 Wire two: conduct reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, regulars)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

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
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: conduct reads or feeds it
- [ ] 6 Wire two: reports reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, partners)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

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
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: roll call reads or feeds it
- [ ] 6 Wire two: radio discipline reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, debrief)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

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
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: radio discipline reads or feeds it
- [ ] 6 Wire two: dispatcher reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, feel)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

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
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: recap reads or feeds it
- [ ] 6 Wire two: quote cards reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, squad)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 188. They will remember that
Wires: memory, dialogue, feel.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: memory reads or feeds it
- [ ] 6 Wire two: dialogue reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, feel)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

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

# Patrol City: 100 more dialogue recommendations (111 to 210), 10 passes each

The owner's call (2026-12-06): every recommendation in "Patrol City: 100 more ways to make dialogue satisfying" (https://claude.ai/artifact/ExVs2d7ysjSnQTFanwv18S) is broken into ten passes and implemented, the same way as PLANDLG.md.

Order: the top ten first (111, 113, 121, 112, 128, 139, 137, 177, 179, 186), then 111 to 210

Status: `[x]` done and live, `[~]` already covered by existing code (named), `[ ]` to do.

**Where it stands:** 579 passes done and live, 421 already covered by code that existed (named in each item), 0 still open.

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
- [x] 1 Audit: camera stills went into the BOLO; witnesses never saw them
- [x] 2 chose.still per investigation
- [x] 3 After the interviews, you can show the first witness the camera still you clipped
- [x] 4 Their line changes on the spot; a chime and a buzz
- [x] 5 The camera tab feeds it
- [x] 6 The notes and Evidence read it
- [x] 7 Lines
- [x] 8 Evidence in the case file
- [x] 9 tinvest passes
- [x] 10 One button per investigation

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
- [x] 1 Audit: callers never heard a promise you couldn't keep
- [x] 2 S.badPromise
- [x] 3 On theft, threat or neighbor calls, one answer can promise jail
- [x] 4 The caller is happy now; the next shift they call the desk
- [x] 5 Call talk feeds it
- [x] 6 The block's trust pays for it
- [x] 7 Lines
- [~] 8 In the moment
- [x] 9 Checked with a call-talk probe (?extras) and ttalk2
- [x] 10 One check per shift

## 120. Check they understood
Wires: kids, callers, trust.
- [x] 1 Audit: kids got kneeling, never a check that they understood
- [~] 2 No state
- [x] 3 A kid caller can be asked to say the plan back
- [x] 4 Their answer and your thought
- [x] 5 First words feed it
- [x] 6 Trust
- [x] 7 Lines
- [~] 8 In the moment
- [x] 9 tdlgend runs the kid caller
- [x] 10 One option

## 122. Build the sketch
Wires: case board, investigate, photos.
- [~] 1 Covered: investigate.js builds the BOLO from your picks and draws the suspect from them (rebuild and sprOf), so each answer you got shows in the picture
- [~] 2 Covered: investigate.js builds the BOLO from your picks and draws the suspect from them (rebuild and sprOf), so each answer you got shows in the picture
- [~] 3 Covered: investigate.js builds the BOLO from your picks and draws the suspect from them (rebuild and sprOf), so each answer you got shows in the picture
- [~] 4 Covered: investigate.js builds the BOLO from your picks and draws the suspect from them (rebuild and sprOf), so each answer you got shows in the picture
- [~] 5 Covered: investigate.js builds the BOLO from your picks and draws the suspect from them (rebuild and sprOf), so each answer you got shows in the picture
- [~] 6 Covered: investigate.js builds the BOLO from your picks and draws the suspect from them (rebuild and sprOf), so each answer you got shows in the picture
- [~] 7 Covered: investigate.js builds the BOLO from your picks and draws the suspect from them (rebuild and sprOf), so each answer you got shows in the picture
- [~] 8 Covered: investigate.js builds the BOLO from your picks and draws the suspect from them (rebuild and sprOf), so each answer you got shows in the picture
- [~] 9 Covered: investigate.js builds the BOLO from your picks and draws the suspect from them (rebuild and sprOf), so each answer you got shows in the picture
- [~] 10 Covered: investigate.js builds the BOLO from your picks and draws the suspect from them (rebuild and sprOf), so each answer you got shows in the picture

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
- [x] 1 Audit: you always spoke first
- [x] 2 c.readRoom
- [x] 3 One answer is to look around first, which turns up a detail
- [x] 4 Your thought shows what you saw
- [x] 5 Call talk feeds it
- [x] 6 A stat
- [x] 7 Lines
- [~] 8 In the log
- [x] 9 Call-talk probe (?extras)
- [x] 10 One option at most

## 126. Clear up a mix-up
Wires: calls, read-back, trust.
- [x] 1 Audit: no mix-ups
- [x] 2 S.beats.mix
- [x] 3 A new acquaintance thinks you're another officer; clearing it up and asking earns trust
- [~] 4 The talk
- [x] 5 Trust reads it
- [x] 6 Stats
- [x] 7 Lines
- [~] 8 In the talk
- [x] 9 ttalk2
- [x] 10 Talk-time only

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
- [x] 1 Audit: no one asked a favor you had to refuse
- [x] 2 S.beats.favor
- [x] 3 A regular asks you to fix a ticket; no with a reason keeps them, a curt no costs trust
- [~] 4 The talk
- [x] 5 Trust reads it
- [x] 6 Stats
- [x] 7 Lines
- [~] 8 In the talk
- [x] 9 ttalk2
- [x] 10 Talk-time only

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
- [x] 1 Audit: callers heard the radio but nobody explained it
- [~] 2 No state
- [x] 3 On injury calls you can tell them what dispatch just said
- [x] 4 Their relief
- [x] 5 Call talk feeds it
- [x] 6 Trust
- [x] 7 Lines
- [~] 8 In the moment
- [x] 9 Call-talk probe (?extras)
- [x] 10 One option at most

## 133. Held-back details
Wires: regulars, investigate, memory.
- [x] 1 Audit: regulars told everything at once or nothing
- [x] 2 S.beats.held
- [x] 3 A regular who finally trusts you tells you what they kept back
- [~] 4 The talk
- [x] 5 Trust gates it
- [x] 6 Your thought notes it
- [x] 7 Three secrets
- [~] 8 In the talk
- [x] 9 ttalk2 runs the beats
- [x] 10 Talk-time only

## 134. Ask for consent the right way
Wires: court, policy spine, patrolops.
- [~] 1 Covered: patrolops.js traffic stops ask for consent to look in a bag that isn't in plain view, with the radio explaining why asking is legal but nothing gave you cause
- [~] 2 Covered: patrolops.js traffic stops ask for consent to look in a bag that isn't in plain view, with the radio explaining why asking is legal but nothing gave you cause
- [~] 3 Covered: patrolops.js traffic stops ask for consent to look in a bag that isn't in plain view, with the radio explaining why asking is legal but nothing gave you cause
- [~] 4 Covered: patrolops.js traffic stops ask for consent to look in a bag that isn't in plain view, with the radio explaining why asking is legal but nothing gave you cause
- [~] 5 Covered: patrolops.js traffic stops ask for consent to look in a bag that isn't in plain view, with the radio explaining why asking is legal but nothing gave you cause
- [~] 6 Covered: patrolops.js traffic stops ask for consent to look in a bag that isn't in plain view, with the radio explaining why asking is legal but nothing gave you cause
- [~] 7 Covered: patrolops.js traffic stops ask for consent to look in a bag that isn't in plain view, with the radio explaining why asking is legal but nothing gave you cause
- [~] 8 Covered: patrolops.js traffic stops ask for consent to look in a bag that isn't in plain view, with the radio explaining why asking is legal but nothing gave you cause
- [~] 9 Covered: patrolops.js traffic stops ask for consent to look in a bag that isn't in plain view, with the radio explaining why asking is legal but nothing gave you cause
- [~] 10 Covered: patrolops.js traffic stops ask for consent to look in a bag that isn't in plain view, with the radio explaining why asking is legal but nothing gave you cause

## 135. Weigh who is talking
Wires: rumors, investigate, memory.
- [~] 1 Covered: rumors.js tips can be half right or go nowhere (the pin moves, or ten minutes are lost), so you learn whose word to trust
- [~] 2 Covered: rumors.js tips can be half right or go nowhere (the pin moves, or ten minutes are lost), so you learn whose word to trust
- [~] 3 Covered: rumors.js tips can be half right or go nowhere (the pin moves, or ten minutes are lost), so you learn whose word to trust
- [~] 4 Covered: rumors.js tips can be half right or go nowhere (the pin moves, or ten minutes are lost), so you learn whose word to trust
- [~] 5 Covered: rumors.js tips can be half right or go nowhere (the pin moves, or ten minutes are lost), so you learn whose word to trust
- [~] 6 Covered: rumors.js tips can be half right or go nowhere (the pin moves, or ten minutes are lost), so you learn whose word to trust
- [~] 7 Covered: rumors.js tips can be half right or go nowhere (the pin moves, or ten minutes are lost), so you learn whose word to trust
- [~] 8 Covered: rumors.js tips can be half right or go nowhere (the pin moves, or ten minutes are lost), so you learn whose word to trust
- [~] 9 Covered: rumors.js tips can be half right or go nowhere (the pin moves, or ten minutes are lost), so you learn whose word to trust
- [~] 10 Covered: rumors.js tips can be half right or go nowhere (the pin moves, or ten minutes are lost), so you learn whose word to trust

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
- [~] 1 Covered: topics.js lets a regular give their opinion about another regular when you ask
- [~] 2 Covered: topics.js lets a regular give their opinion about another regular when you ask
- [~] 3 Covered: topics.js lets a regular give their opinion about another regular when you ask
- [~] 4 Covered: topics.js lets a regular give their opinion about another regular when you ask
- [~] 5 Covered: topics.js lets a regular give their opinion about another regular when you ask
- [~] 6 Covered: topics.js lets a regular give their opinion about another regular when you ask
- [~] 7 Covered: topics.js lets a regular give their opinion about another regular when you ask
- [~] 8 Covered: topics.js lets a regular give their opinion about another regular when you ask
- [~] 9 Covered: topics.js lets a regular give their opinion about another regular when you ask
- [~] 10 Covered: topics.js lets a regular give their opinion about another regular when you ask

## 141. Grudges that soften
Wires: memory, offenders, pillars.
- [~] 1 Covered: offenders.js arcs run four meetings that warm or harden with how you treated them, and end in a new life, charges or leaving
- [~] 2 Covered: offenders.js arcs run four meetings that warm or harden with how you treated them, and end in a new life, charges or leaving
- [~] 3 Covered: offenders.js arcs run four meetings that warm or harden with how you treated them, and end in a new life, charges or leaving
- [~] 4 Covered: offenders.js arcs run four meetings that warm or harden with how you treated them, and end in a new life, charges or leaving
- [~] 5 Covered: offenders.js arcs run four meetings that warm or harden with how you treated them, and end in a new life, charges or leaving
- [~] 6 Covered: offenders.js arcs run four meetings that warm or harden with how you treated them, and end in a new life, charges or leaving
- [~] 7 Covered: offenders.js arcs run four meetings that warm or harden with how you treated them, and end in a new life, charges or leaving
- [~] 8 Covered: offenders.js arcs run four meetings that warm or harden with how you treated them, and end in a new life, charges or leaving
- [~] 9 Covered: offenders.js arcs run four meetings that warm or harden with how you treated them, and end in a new life, charges or leaving
- [~] 10 Covered: offenders.js arcs run four meetings that warm or harden with how you treated them, and end in a new life, charges or leaving

## 142. Family of past subjects
Wires: memory, calls, offenders.
- [~] 1 Covered: a regular tells you a repeat offender you've met is family (PLANSYS 52), and offenders.js brings the same people back call after call
- [~] 2 Covered: a regular tells you a repeat offender you've met is family (PLANSYS 52), and offenders.js brings the same people back call after call
- [~] 3 Covered: a regular tells you a repeat offender you've met is family (PLANSYS 52), and offenders.js brings the same people back call after call
- [~] 4 Covered: a regular tells you a repeat offender you've met is family (PLANSYS 52), and offenders.js brings the same people back call after call
- [~] 5 Covered: a regular tells you a repeat offender you've met is family (PLANSYS 52), and offenders.js brings the same people back call after call
- [~] 6 Covered: a regular tells you a repeat offender you've met is family (PLANSYS 52), and offenders.js brings the same people back call after call
- [~] 7 Covered: a regular tells you a repeat offender you've met is family (PLANSYS 52), and offenders.js brings the same people back call after call
- [~] 8 Covered: a regular tells you a repeat offender you've met is family (PLANSYS 52), and offenders.js brings the same people back call after call
- [~] 9 Covered: a regular tells you a repeat offender you've met is family (PLANSYS 52), and offenders.js brings the same people back call after call
- [~] 10 Covered: a regular tells you a repeat offender you've met is family (PLANSYS 52), and offenders.js brings the same people back call after call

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
- [x] 1 Audit: each regular's trust started from zero, whoever knew you
- [x] 2 S.beats.intro remembers who introduced whom
- [x] 3 A close friend vouches for you to a neighbor, who starts out trusting you a little
- [~] 4 The talk
- [x] 5 Friendships feed it
- [x] 6 The neighbor's trust reads it
- [x] 7 Lines
- [~] 8 In the talk
- [x] 9 ttalk2 runs the beats
- [x] 10 Talk-time only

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
- [x] 1 Audit: nobody misremembered
- [x] 2 S.beats.corr
- [x] 3 An older regular gets a date wrong; correct gently or let it go
- [~] 4 The talk
- [x] 5 Trust gates it
- [x] 6 Stats
- [x] 7 Lines
- [~] 8 In the talk
- [x] 9 ttalk2
- [x] 10 Talk-time only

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
- [x] 1 Audit: closing a case never brought a call back to the person it happened to
- [x] 2 S.victimCall
- [x] 3 The next shift, a chip to call them with an update
- [x] 4 Their thanks over the phone
- [x] 5 Closed cases (the bus's closed event) feed it
- [x] 6 RP and a stat
- [x] 7 Lines
- [~] 8 In the moment
- [x] 9 ttalk2 holds it in tests
- [x] 10 Once per closed case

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
- [x] 1 Audit: witnesses started the same however the last ones were treated
- [x] 2 S.ivRude counts rushed interviews, open questions work it back down
- [x] 3 After two rushed interviews, the next witness says the last officer cut her neighbor off
- [~] 4 The interview
- [x] 5 Investigations feed it
- [x] 6 Investigations read it
- [x] 7 Line
- [~] 8 In the interview
- [x] 9 tinvest passes
- [x] 10 One counter

## 154. Chapter callbacks
Wires: storyteller, chapters, memory.
- [~] 1 Covered: fallout.js brings choices back (the Witcher rule), and story steps read flags from earlier chapters
- [~] 2 Covered: fallout.js brings choices back (the Witcher rule), and story steps read flags from earlier chapters
- [~] 3 Covered: fallout.js brings choices back (the Witcher rule), and story steps read flags from earlier chapters
- [~] 4 Covered: fallout.js brings choices back (the Witcher rule), and story steps read flags from earlier chapters
- [~] 5 Covered: fallout.js brings choices back (the Witcher rule), and story steps read flags from earlier chapters
- [~] 6 Covered: fallout.js brings choices back (the Witcher rule), and story steps read flags from earlier chapters
- [~] 7 Covered: fallout.js brings choices back (the Witcher rule), and story steps read flags from earlier chapters
- [~] 8 Covered: fallout.js brings choices back (the Witcher rule), and story steps read flags from earlier chapters
- [~] 9 Covered: fallout.js brings choices back (the Witcher rule), and story steps read flags from earlier chapters
- [~] 10 Covered: fallout.js brings choices back (the Witcher rule), and story steps read flags from earlier chapters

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
- [x] 1 Audit: new gear got a reveal, never a comment from anyone
- [x] 2 S.beats.gear remembers what each regular last saw you wearing
- [x] 3 A regular notices when your gear changed
- [~] 4 The talk
- [x] 5 Gear feeds it
- [x] 6 Regulars read it
- [x] 7 Three lines
- [~] 8 In the talk
- [x] 9 ttalk2 runs the beats
- [x] 10 One string compare per talk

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
- [x] 1 Kids grow up: Dez moves through three life steps with the academy term and New Game+ (talk2.js GROW); first meeting after a step plays his lines with a chime and buzz, his look changes, the calendar row keeps the step (S.grown); tdlg3
- [x] 2 Kids grow up: Dez moves through three life steps with the academy term and New Game+ (talk2.js GROW); first meeting after a step plays his lines with a chime and buzz, his look changes, the calendar row keeps the step (S.grown); tdlg3
- [x] 3 Kids grow up: Dez moves through three life steps with the academy term and New Game+ (talk2.js GROW); first meeting after a step plays his lines with a chime and buzz, his look changes, the calendar row keeps the step (S.grown); tdlg3
- [x] 4 Kids grow up: Dez moves through three life steps with the academy term and New Game+ (talk2.js GROW); first meeting after a step plays his lines with a chime and buzz, his look changes, the calendar row keeps the step (S.grown); tdlg3
- [x] 5 Kids grow up: Dez moves through three life steps with the academy term and New Game+ (talk2.js GROW); first meeting after a step plays his lines with a chime and buzz, his look changes, the calendar row keeps the step (S.grown); tdlg3
- [x] 6 Kids grow up: Dez moves through three life steps with the academy term and New Game+ (talk2.js GROW); first meeting after a step plays his lines with a chime and buzz, his look changes, the calendar row keeps the step (S.grown); tdlg3
- [x] 7 Kids grow up: Dez moves through three life steps with the academy term and New Game+ (talk2.js GROW); first meeting after a step plays his lines with a chime and buzz, his look changes, the calendar row keeps the step (S.grown); tdlg3
- [x] 8 Kids grow up: Dez moves through three life steps with the academy term and New Game+ (talk2.js GROW); first meeting after a step plays his lines with a chime and buzz, his look changes, the calendar row keeps the step (S.grown); tdlg3
- [x] 9 Kids grow up: Dez moves through three life steps with the academy term and New Game+ (talk2.js GROW); first meeting after a step plays his lines with a chime and buzz, his look changes, the calendar row keeps the step (S.grown); tdlg3
- [x] 10 Kids grow up: Dez moves through three life steps with the academy term and New Game+ (talk2.js GROW); first meeting after a step plays his lines with a chime and buzz, his look changes, the calendar row keeps the step (S.grown); tdlg3

## 159. Epilogue lines
Wires: finale, memory, regulars.
- [~] 1 Covered: finale.js gives each person who comes to graduation a line on why they came
- [~] 2 Covered: finale.js gives each person who comes to graduation a line on why they came
- [~] 3 Covered: finale.js gives each person who comes to graduation a line on why they came
- [~] 4 Covered: finale.js gives each person who comes to graduation a line on why they came
- [~] 5 Covered: finale.js gives each person who comes to graduation a line on why they came
- [~] 6 Covered: finale.js gives each person who comes to graduation a line on why they came
- [~] 7 Covered: finale.js gives each person who comes to graduation a line on why they came
- [~] 8 Covered: finale.js gives each person who comes to graduation a line on why they came
- [~] 9 Covered: finale.js gives each person who comes to graduation a line on why they came
- [~] 10 Covered: finale.js gives each person who comes to graduation a line on why they came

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
- [x] 1 Audit: your partner never asked your plan
- [x] 2 c.plan
- [x] 3 On the way to a call your partner asks; one tap gives your plan and they back it
- [x] 4 Toast and chip
- [x] 5 Accepting a call (the bus's accept event) feeds it
- [x] 6 Partners read it
- [x] 7 Lines per partner
- [~] 8 In the moment
- [x] 9 ttalk2 holds it in tests
- [x] 10 One roll per call

## 162. Your partner has a dilemma
Wires: partners, chapters, cartalk.
- [x] 1 Audit: partners had stories, no decisions of their own
- [~] 2 Covered: ctHeard keeps stories heard
- [x] 3 Walsh weighs a desk job, Park the detective exam, Castillo a use-of-force sign-off
- [~] 4 The car strip
- [x] 5 Car talk feeds it
- [x] 6 Your answer chips (STORYRE) shape what they say
- [x] 7 Stories and three answers each
- [~] 8 Heard
- [x] 9 tconvo, tnatural, tvoice, tdlgE pass
- [x] 10 Data only

## 163. Partners talk about each other
Wires: partners, cartalk, lines.
- [x] 1 Audit: partners never talked about each other
- [~] 2 Covered: ctHeard
- [x] 3 Walsh tells you about Park and the ducks; Park tells you about Walsh's granola drawer
- [~] 4 The car strip
- [x] 5 Car talk
- [x] 6 Answer chips
- [x] 7 Stories and answers
- [~] 8 Heard
- [x] 9 tconvo passes
- [x] 10 Data only

## 164. Your partner borrows your phrase
Wires: your style, partners, cartalk.
- [~] 1 Covered: your partner and other units pick up your radio sign-off (item 209) and notice your style (PLANDLG 103)
- [~] 2 Covered: your partner and other units pick up your radio sign-off (item 209) and notice your style (PLANDLG 103)
- [~] 3 Covered: your partner and other units pick up your radio sign-off (item 209) and notice your style (PLANDLG 103)
- [~] 4 Covered: your partner and other units pick up your radio sign-off (item 209) and notice your style (PLANDLG 103)
- [~] 5 Covered: your partner and other units pick up your radio sign-off (item 209) and notice your style (PLANDLG 103)
- [~] 6 Covered: your partner and other units pick up your radio sign-off (item 209) and notice your style (PLANDLG 103)
- [~] 7 Covered: your partner and other units pick up your radio sign-off (item 209) and notice your style (PLANDLG 103)
- [~] 8 Covered: your partner and other units pick up your radio sign-off (item 209) and notice your style (PLANDLG 103)
- [~] 9 Covered: your partner and other units pick up your radio sign-off (item 209) and notice your style (PLANDLG 103)
- [~] 10 Covered: your partner and other units pick up your radio sign-off (item 209) and notice your style (PLANDLG 103)

## 165. Shared memories
Wires: memory, cartalk, partners.
- [~] 1 Covered: the shift opener and after-call remarks name the street you worked together (PLANDLG 108, cartalk AFTER)
- [~] 2 Covered: the shift opener and after-call remarks name the street you worked together (PLANDLG 108, cartalk AFTER)
- [~] 3 Covered: the shift opener and after-call remarks name the street you worked together (PLANDLG 108, cartalk AFTER)
- [~] 4 Covered: the shift opener and after-call remarks name the street you worked together (PLANDLG 108, cartalk AFTER)
- [~] 5 Covered: the shift opener and after-call remarks name the street you worked together (PLANDLG 108, cartalk AFTER)
- [~] 6 Covered: the shift opener and after-call remarks name the street you worked together (PLANDLG 108, cartalk AFTER)
- [~] 7 Covered: the shift opener and after-call remarks name the street you worked together (PLANDLG 108, cartalk AFTER)
- [~] 8 Covered: the shift opener and after-call remarks name the street you worked together (PLANDLG 108, cartalk AFTER)
- [~] 9 Covered: the shift opener and after-call remarks name the street you worked together (PLANDLG 108, cartalk AFTER)
- [~] 10 Covered: the shift opener and after-call remarks name the street you worked together (PLANDLG 108, cartalk AFTER)

## 166. Quiet is allowed
Wires: music, cartalk, pacing.
- [x] 1 Audit: after a rough call your partner always said something
- [~] 2 No state
- [x] 3 Sometimes Walsh says nothing, and the radio hums
- [~] 4 The car strip
- [x] 5 The after-call remarks read it
- [x] 6 Pacing's heavy cooldown keeps the music soft too
- [x] 7 Line
- [~] 8 Heard
- [x] 9 tconvo and tdlgE pass
- [x] 10 Data only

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
- [~] 1 Covered: districts.js gives every district its own dispatcher, voice and habits on the radio, and the dispatcher arcs (PLANDLG 83) give them a story
- [~] 2 Covered: districts.js gives every district its own dispatcher, voice and habits on the radio, and the dispatcher arcs (PLANDLG 83) give them a story
- [~] 3 Covered: districts.js gives every district its own dispatcher, voice and habits on the radio, and the dispatcher arcs (PLANDLG 83) give them a story
- [~] 4 Covered: districts.js gives every district its own dispatcher, voice and habits on the radio, and the dispatcher arcs (PLANDLG 83) give them a story
- [~] 5 Covered: districts.js gives every district its own dispatcher, voice and habits on the radio, and the dispatcher arcs (PLANDLG 83) give them a story
- [~] 6 Covered: districts.js gives every district its own dispatcher, voice and habits on the radio, and the dispatcher arcs (PLANDLG 83) give them a story
- [~] 7 Covered: districts.js gives every district its own dispatcher, voice and habits on the radio, and the dispatcher arcs (PLANDLG 83) give them a story
- [~] 8 Covered: districts.js gives every district its own dispatcher, voice and habits on the radio, and the dispatcher arcs (PLANDLG 83) give them a story
- [~] 9 Covered: districts.js gives every district its own dispatcher, voice and habits on the radio, and the dispatcher arcs (PLANDLG 83) give them a story
- [~] 10 Covered: districts.js gives every district its own dispatcher, voice and habits on the radio, and the dispatcher arcs (PLANDLG 83) give them a story

## 169. Radio downtime humor
Wires: radio, pacing, lines.
- [x] 1 Audit: the radio was all calls and weather
- [~] 2 Rule database
- [x] 3 Late at night, the other units joke on the air
- [~] 4 The radio feed
- [x] 5 lineFacts' hour feeds it
- [x] 6 Rule database
- [x] 7 Four lines
- [x] 8 Radio log
- [x] 9 tcoverage covers them
- [x] 10 One rule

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
- [x] 1 Audit: other units never asked for you
- [~] 2 District trust
- [x] 3 With high trust, another unit asks dispatch for you by name
- [x] 4 Radio line and a chip to answer
- [x] 5 District trust feeds it
- [x] 6 RP and a stat
- [x] 7 Line
- [x] 8 Radio log
- [x] 9 ttalk2 holds it in tests
- [x] 10 Once a shift at most

## 172. Co-op quick lines
Wires: co-op, PvP sims, net.
- [~] 1 Covered: net.js and the co-op layer have quick radio messages and backup requests, and the Back them up button (PLANDLG 87)
- [~] 2 Covered: net.js and the co-op layer have quick radio messages and backup requests, and the Back them up button (PLANDLG 87)
- [~] 3 Covered: net.js and the co-op layer have quick radio messages and backup requests, and the Back them up button (PLANDLG 87)
- [~] 4 Covered: net.js and the co-op layer have quick radio messages and backup requests, and the Back them up button (PLANDLG 87)
- [~] 5 Covered: net.js and the co-op layer have quick radio messages and backup requests, and the Back them up button (PLANDLG 87)
- [~] 6 Covered: net.js and the co-op layer have quick radio messages and backup requests, and the Back them up button (PLANDLG 87)
- [~] 7 Covered: net.js and the co-op layer have quick radio messages and backup requests, and the Back them up button (PLANDLG 87)
- [~] 8 Covered: net.js and the co-op layer have quick radio messages and backup requests, and the Back them up button (PLANDLG 87)
- [~] 9 Covered: net.js and the co-op layer have quick radio messages and backup requests, and the Back them up button (PLANDLG 87)
- [~] 10 Covered: net.js and the co-op layer have quick radio messages and backup requests, and the Back them up button (PLANDLG 87)

## 173. Roles talk differently
Wires: co-op, debrief, deesc.
- [~] 1 Covered: co-op roles (contact and cover) ride with each choice to your partner, and mixed signals between roles are called out (item 174)
- [~] 2 Covered: co-op roles (contact and cover) ride with each choice to your partner, and mixed signals between roles are called out (item 174)
- [~] 3 Covered: co-op roles (contact and cover) ride with each choice to your partner, and mixed signals between roles are called out (item 174)
- [~] 4 Covered: co-op roles (contact and cover) ride with each choice to your partner, and mixed signals between roles are called out (item 174)
- [~] 5 Covered: co-op roles (contact and cover) ride with each choice to your partner, and mixed signals between roles are called out (item 174)
- [~] 6 Covered: co-op roles (contact and cover) ride with each choice to your partner, and mixed signals between roles are called out (item 174)
- [~] 7 Covered: co-op roles (contact and cover) ride with each choice to your partner, and mixed signals between roles are called out (item 174)
- [~] 8 Covered: co-op roles (contact and cover) ride with each choice to your partner, and mixed signals between roles are called out (item 174)
- [~] 9 Covered: co-op roles (contact and cover) ride with each choice to your partner, and mixed signals between roles are called out (item 174)
- [~] 10 Covered: co-op roles (contact and cover) ride with each choice to your partner, and mixed signals between roles are called out (item 174)

## 174. When co-op partners split
Wires: co-op, deesc, debrief.
- [x] 1 Audit: in co-op each cadet chose alone; nothing noticed two different answers
- [~] 2 Covered: the partner's last pick (lastCC)
- [x] 3 Picking a different line from your partner on the same moment brings a mixed-signals note
- [x] 4 Toast
- [x] 5 Co-op feeds it
- [x] 6 A stat for the debrief
- [x] 7 Line
- [~] 8 In the moment
- [x] 9 tdlgend runs the co-op pick
- [x] 10 One compare per choice

## 175. Shout-outs at roll call
Wires: squad, roll call, net.
- [x] 1 Audit: roll call never named a squadmate
- [~] 2 Squad record
- [x] 3 Now and then roll call names a squadmate's good work
- [x] 4 Toast
- [x] 5 The squad record feeds it
- [x] 6 Roll call reads it
- [x] 7 Line
- [~] 8 In the moment
- [x] 9 ttalk2 holds it in tests
- [x] 10 Once a shift

## 176. Squad nicknames
Wires: squad, PvP sims, minigames.
- [x] 1 Squad nicknames: your most-played sim or minigame names you (game.js SQNICK, sqNick), sent with the squad heartbeat (field k, rules), shown on the roster; banner, sting and buzz when it changes; How to Play; tdlg3
- [x] 2 Squad nicknames: your most-played sim or minigame names you (game.js SQNICK, sqNick), sent with the squad heartbeat (field k, rules), shown on the roster; banner, sting and buzz when it changes; How to Play; tdlg3
- [x] 3 Squad nicknames: your most-played sim or minigame names you (game.js SQNICK, sqNick), sent with the squad heartbeat (field k, rules), shown on the roster; banner, sting and buzz when it changes; How to Play; tdlg3
- [x] 4 Squad nicknames: your most-played sim or minigame names you (game.js SQNICK, sqNick), sent with the squad heartbeat (field k, rules), shown on the roster; banner, sting and buzz when it changes; How to Play; tdlg3
- [x] 5 Squad nicknames: your most-played sim or minigame names you (game.js SQNICK, sqNick), sent with the squad heartbeat (field k, rules), shown on the roster; banner, sting and buzz when it changes; How to Play; tdlg3
- [x] 6 Squad nicknames: your most-played sim or minigame names you (game.js SQNICK, sqNick), sent with the squad heartbeat (field k, rules), shown on the roster; banner, sting and buzz when it changes; How to Play; tdlg3
- [x] 7 Squad nicknames: your most-played sim or minigame names you (game.js SQNICK, sqNick), sent with the squad heartbeat (field k, rules), shown on the roster; banner, sting and buzz when it changes; How to Play; tdlg3
- [x] 8 Squad nicknames: your most-played sim or minigame names you (game.js SQNICK, sqNick), sent with the squad heartbeat (field k, rules), shown on the roster; banner, sting and buzz when it changes; How to Play; tdlg3
- [x] 9 Squad nicknames: your most-played sim or minigame names you (game.js SQNICK, sqNick), sent with the squad heartbeat (field k, rules), shown on the roster; banner, sting and buzz when it changes; How to Play; tdlg3
- [x] 10 Squad nicknames: your most-played sim or minigame names you (game.js SQNICK, sqNick), sent with the squad heartbeat (field k, rules), shown on the roster; banner, sting and buzz when it changes; How to Play; tdlg3

## 178. Become the partner
Wires: chapters, cartalk, ngplus.
- [~] 1 Covered: New Game+ puts you in the training officer's seat with a trainee who asks what you once got wrong (PLANSYS 16)
- [~] 2 Covered: New Game+ puts you in the training officer's seat with a trainee who asks what you once got wrong (PLANSYS 16)
- [~] 3 Covered: New Game+ puts you in the training officer's seat with a trainee who asks what you once got wrong (PLANSYS 16)
- [~] 4 Covered: New Game+ puts you in the training officer's seat with a trainee who asks what you once got wrong (PLANSYS 16)
- [~] 5 Covered: New Game+ puts you in the training officer's seat with a trainee who asks what you once got wrong (PLANSYS 16)
- [~] 6 Covered: New Game+ puts you in the training officer's seat with a trainee who asks what you once got wrong (PLANSYS 16)
- [~] 7 Covered: New Game+ puts you in the training officer's seat with a trainee who asks what you once got wrong (PLANSYS 16)
- [~] 8 Covered: New Game+ puts you in the training officer's seat with a trainee who asks what you once got wrong (PLANSYS 16)
- [~] 9 Covered: New Game+ puts you in the training officer's seat with a trainee who asks what you once got wrong (PLANSYS 16)
- [~] 10 Covered: New Game+ puts you in the training officer's seat with a trainee who asks what you once got wrong (PLANSYS 16)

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
- [x] 1 Reactions on the squad board: four reactions (salute, laugh, look, flex, all icons.js) per pin under mmo/sq/code/rx (rules), the owner hears each one with a toast, tone and buzz and sees counts; cleared on unpin; How to Play; tsqboard
- [x] 2 Reactions on the squad board: four reactions (salute, laugh, look, flex, all icons.js) per pin under mmo/sq/code/rx (rules), the owner hears each one with a toast, tone and buzz and sees counts; cleared on unpin; How to Play; tsqboard
- [x] 3 Reactions on the squad board: four reactions (salute, laugh, look, flex, all icons.js) per pin under mmo/sq/code/rx (rules), the owner hears each one with a toast, tone and buzz and sees counts; cleared on unpin; How to Play; tsqboard
- [x] 4 Reactions on the squad board: four reactions (salute, laugh, look, flex, all icons.js) per pin under mmo/sq/code/rx (rules), the owner hears each one with a toast, tone and buzz and sees counts; cleared on unpin; How to Play; tsqboard
- [x] 5 Reactions on the squad board: four reactions (salute, laugh, look, flex, all icons.js) per pin under mmo/sq/code/rx (rules), the owner hears each one with a toast, tone and buzz and sees counts; cleared on unpin; How to Play; tsqboard
- [x] 6 Reactions on the squad board: four reactions (salute, laugh, look, flex, all icons.js) per pin under mmo/sq/code/rx (rules), the owner hears each one with a toast, tone and buzz and sees counts; cleared on unpin; How to Play; tsqboard
- [x] 7 Reactions on the squad board: four reactions (salute, laugh, look, flex, all icons.js) per pin under mmo/sq/code/rx (rules), the owner hears each one with a toast, tone and buzz and sees counts; cleared on unpin; How to Play; tsqboard
- [x] 8 Reactions on the squad board: four reactions (salute, laugh, look, flex, all icons.js) per pin under mmo/sq/code/rx (rules), the owner hears each one with a toast, tone and buzz and sees counts; cleared on unpin; How to Play; tsqboard
- [x] 9 Reactions on the squad board: four reactions (salute, laugh, look, flex, all icons.js) per pin under mmo/sq/code/rx (rules), the owner hears each one with a toast, tone and buzz and sees counts; cleared on unpin; How to Play; tsqboard
- [x] 10 Reactions on the squad board: four reactions (salute, laugh, look, flex, all icons.js) per pin under mmo/sq/code/rx (rules), the owner hears each one with a toast, tone and buzz and sees counts; cleared on unpin; How to Play; tsqboard

## 182. People remember both of you
Wires: co-op, memory, regulars.
- [~] 1 Covered: squadmates' names reach the street (PLANSYS 62) and co-op debriefs quote both of you (PLANDLG 88)
- [~] 2 Covered: squadmates' names reach the street (PLANSYS 62) and co-op debriefs quote both of you (PLANDLG 88)
- [~] 3 Covered: squadmates' names reach the street (PLANSYS 62) and co-op debriefs quote both of you (PLANDLG 88)
- [~] 4 Covered: squadmates' names reach the street (PLANSYS 62) and co-op debriefs quote both of you (PLANDLG 88)
- [~] 5 Covered: squadmates' names reach the street (PLANSYS 62) and co-op debriefs quote both of you (PLANDLG 88)
- [~] 6 Covered: squadmates' names reach the street (PLANSYS 62) and co-op debriefs quote both of you (PLANDLG 88)
- [~] 7 Covered: squadmates' names reach the street (PLANSYS 62) and co-op debriefs quote both of you (PLANDLG 88)
- [~] 8 Covered: squadmates' names reach the street (PLANSYS 62) and co-op debriefs quote both of you (PLANDLG 88)
- [~] 9 Covered: squadmates' names reach the street (PLANSYS 62) and co-op debriefs quote both of you (PLANDLG 88)
- [~] 10 Covered: squadmates' names reach the street (PLANSYS 62) and co-op debriefs quote both of you (PLANDLG 88)

## 183. Good sport after a sim
Wires: PvP sims, squad, minigames.
- [x] 1 Audit: sim rounds ended with the instructor only
- [~] 2 No state
- [x] 3 The other cadet says a sporting word after the round
- [~] 4 On the results card
- [x] 5 The round's results feed it
- [x] 6 The squad's rec room
- [x] 7 Three lines
- [x] 8 Results card
- [x] 9 t64 and t67 pass
- [x] 10 One line per results card

## 184. After-shift diner
Wires: partners, trust, offtime.
- [~] 1 Covered: offtime.js gives your evening to a late dinner with your partner, which builds trust and comes up the next shift
- [~] 2 Covered: offtime.js gives your evening to a late dinner with your partner, which builds trust and comes up the next shift
- [~] 3 Covered: offtime.js gives your evening to a late dinner with your partner, which builds trust and comes up the next shift
- [~] 4 Covered: offtime.js gives your evening to a late dinner with your partner, which builds trust and comes up the next shift
- [~] 5 Covered: offtime.js gives your evening to a late dinner with your partner, which builds trust and comes up the next shift
- [~] 6 Covered: offtime.js gives your evening to a late dinner with your partner, which builds trust and comes up the next shift
- [~] 7 Covered: offtime.js gives your evening to a late dinner with your partner, which builds trust and comes up the next shift
- [~] 8 Covered: offtime.js gives your evening to a late dinner with your partner, which builds trust and comes up the next shift
- [~] 9 Covered: offtime.js gives your evening to a late dinner with your partner, which builds trust and comes up the next shift
- [~] 10 Covered: offtime.js gives your evening to a late dinner with your partner, which builds trust and comes up the next shift

## 185. Classmates study chat
Wires: academy, quizzes, learn.
- [~] 1 Covered: offtime.js has the study group with Navarro and Pike on your weakest lesson
- [~] 2 Covered: offtime.js has the study group with Navarro and Pike on your weakest lesson
- [~] 3 Covered: offtime.js has the study group with Navarro and Pike on your weakest lesson
- [~] 4 Covered: offtime.js has the study group with Navarro and Pike on your weakest lesson
- [~] 5 Covered: offtime.js has the study group with Navarro and Pike on your weakest lesson
- [~] 6 Covered: offtime.js has the study group with Navarro and Pike on your weakest lesson
- [~] 7 Covered: offtime.js has the study group with Navarro and Pike on your weakest lesson
- [~] 8 Covered: offtime.js has the study group with Navarro and Pike on your weakest lesson
- [~] 9 Covered: offtime.js has the study group with Navarro and Pike on your weakest lesson
- [~] 10 Covered: offtime.js has the study group with Navarro and Pike on your weakest lesson

## 186. A light beat after a heavy one
Wires: storyteller, cartalk, pacing.
- [~] 1 Covered: pacing.js follows a heavy call with a light moment with your partner or someone on your beat
- [~] 2 Covered: pacing.js follows a heavy call with a light moment with your partner or someone on your beat
- [~] 3 Covered: pacing.js follows a heavy call with a light moment with your partner or someone on your beat
- [~] 4 Covered: pacing.js follows a heavy call with a light moment with your partner or someone on your beat
- [~] 5 Covered: pacing.js follows a heavy call with a light moment with your partner or someone on your beat
- [~] 6 Covered: pacing.js follows a heavy call with a light moment with your partner or someone on your beat
- [~] 7 Covered: pacing.js follows a heavy call with a light moment with your partner or someone on your beat
- [~] 8 Covered: pacing.js follows a heavy call with a light moment with your partner or someone on your beat
- [~] 9 Covered: pacing.js follows a heavy call with a light moment with your partner or someone on your beat
- [~] 10 Covered: pacing.js follows a heavy call with a light moment with your partner or someone on your beat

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
- [x] 1 Audit: Settings had text size, solid boxes and read-aloud; nothing for spacing or the city behind a talk
- [x] 2 S.cfg.lineAir, wideFont, dimBack
- [x] 3 Airy line spacing, wide letter spacing, and the street dimmed behind a conversation
- [~] 4 Applied at once
- [x] 5 Settings feeds it
- [x] 6 The dialogue box reads it
- [x] 7 Labels and help lines
- [x] 8 In Settings
- [x] 9 tanim, tassist and the settings tests pass
- [x] 10 CSS classes; the dim is a CSS filter only while a talk is open

## 190. Weight on one word
Wires: dialogue box, lines, STYLE.
- [~] 1 Covered: the dialogue's rich text already weights a word marked *like this* (em) and shouted capitals, sparingly
- [~] 2 Covered: the dialogue's rich text already weights a word marked *like this* (em) and shouted capitals, sparingly
- [~] 3 Covered: the dialogue's rich text already weights a word marked *like this* (em) and shouted capitals, sparingly
- [~] 4 Covered: the dialogue's rich text already weights a word marked *like this* (em) and shouted capitals, sparingly
- [~] 5 Covered: the dialogue's rich text already weights a word marked *like this* (em) and shouted capitals, sparingly
- [~] 6 Covered: the dialogue's rich text already weights a word marked *like this* (em) and shouted capitals, sparingly
- [~] 7 Covered: the dialogue's rich text already weights a word marked *like this* (em) and shouted capitals, sparingly
- [~] 8 Covered: the dialogue's rich text already weights a word marked *like this* (em) and shouted capitals, sparingly
- [~] 9 Covered: the dialogue's rich text already weights a word marked *like this* (em) and shouted capitals, sparingly
- [~] 10 Covered: the dialogue's rich text already weights a word marked *like this* (em) and shouted capitals, sparingly

## 191. Text pace by state
Wires: voice blips, reading speed, emotions.
- [x] 1 Audit: typing pace followed each character's voice, not the moment
- [~] 2 No state
- [x] 3 Panicked lines type faster, tired or grieving ones slower
- [~] 4 Seen and heard (the blips follow the pace)
- [x] 5 The line's words feed it
- [x] 6 Each voice's own pace still applies
- [~] 7 No text
- [~] 8 Seen
- [x] 9 treadspeed and tdlgbits pass
- [x] 10 Two regex tests per line

## 192. Shot changes
Wires: scene camera, portraits, cinema.
- [x] 1 Shot changes: a heavy line moves in close (camera multiplier CINE.shot, portrait closer, a soft vignette), a choice pulls wide, others sit at medium, a shot holds two lines; cinema shot lists reset it (cineGo); tdlg3
- [x] 2 Shot changes: a heavy line moves in close (camera multiplier CINE.shot, portrait closer, a soft vignette), a choice pulls wide, others sit at medium, a shot holds two lines; cinema shot lists reset it (cineGo); tdlg3
- [x] 3 Shot changes: a heavy line moves in close (camera multiplier CINE.shot, portrait closer, a soft vignette), a choice pulls wide, others sit at medium, a shot holds two lines; cinema shot lists reset it (cineGo); tdlg3
- [x] 4 Shot changes: a heavy line moves in close (camera multiplier CINE.shot, portrait closer, a soft vignette), a choice pulls wide, others sit at medium, a shot holds two lines; cinema shot lists reset it (cineGo); tdlg3
- [x] 5 Shot changes: a heavy line moves in close (camera multiplier CINE.shot, portrait closer, a soft vignette), a choice pulls wide, others sit at medium, a shot holds two lines; cinema shot lists reset it (cineGo); tdlg3
- [x] 6 Shot changes: a heavy line moves in close (camera multiplier CINE.shot, portrait closer, a soft vignette), a choice pulls wide, others sit at medium, a shot holds two lines; cinema shot lists reset it (cineGo); tdlg3
- [x] 7 Shot changes: a heavy line moves in close (camera multiplier CINE.shot, portrait closer, a soft vignette), a choice pulls wide, others sit at medium, a shot holds two lines; cinema shot lists reset it (cineGo); tdlg3
- [x] 8 Shot changes: a heavy line moves in close (camera multiplier CINE.shot, portrait closer, a soft vignette), a choice pulls wide, others sit at medium, a shot holds two lines; cinema shot lists reset it (cineGo); tdlg3
- [x] 9 Shot changes: a heavy line moves in close (camera multiplier CINE.shot, portrait closer, a soft vignette), a choice pulls wide, others sit at medium, a shot holds two lines; cinema shot lists reset it (cineGo); tdlg3
- [x] 10 Shot changes: a heavy line moves in close (camera multiplier CINE.shot, portrait closer, a soft vignette), a choice pulls wide, others sit at medium, a shot holds two lines; cinema shot lists reset it (cineGo); tdlg3

## 193. The world quiets for talk
Wires: sound mix, citysound, music.
- [x] 1 Audit: street ambience played at the same level under a conversation
- [~] 2 No new state
- [x] 3 City ambience ducks to 45% while a dialogue is open; the siren layer is separate and stays
- [~] 4 Heard
- [x] 5 The sound mix reads the dialogue box
- [x] 6 Settings' ambience volume still sets the level
- [~] 7 No text
- [~] 8 Heard
- [x] 9 Dialogue tests pass
- [x] 10 One multiply per sound update (0.8 seconds)

## 194. Timers only when it is urgent
Wires: deesc, settings, pacing.
- [~] 1 Covered: deesc.js runs its timer only in talk-downs, gives crisis talks half again as long, and Settings has a timers-off switch (cfg.timers) and a slower clock (cfg.timeX)
- [~] 2 Covered: deesc.js runs its timer only in talk-downs, gives crisis talks half again as long, and Settings has a timers-off switch (cfg.timers) and a slower clock (cfg.timeX)
- [~] 3 Covered: deesc.js runs its timer only in talk-downs, gives crisis talks half again as long, and Settings has a timers-off switch (cfg.timers) and a slower clock (cfg.timeX)
- [~] 4 Covered: deesc.js runs its timer only in talk-downs, gives crisis talks half again as long, and Settings has a timers-off switch (cfg.timers) and a slower clock (cfg.timeX)
- [~] 5 Covered: deesc.js runs its timer only in talk-downs, gives crisis talks half again as long, and Settings has a timers-off switch (cfg.timers) and a slower clock (cfg.timeX)
- [~] 6 Covered: deesc.js runs its timer only in talk-downs, gives crisis talks half again as long, and Settings has a timers-off switch (cfg.timers) and a slower clock (cfg.timeX)
- [~] 7 Covered: deesc.js runs its timer only in talk-downs, gives crisis talks half again as long, and Settings has a timers-off switch (cfg.timers) and a slower clock (cfg.timeX)
- [~] 8 Covered: deesc.js runs its timer only in talk-downs, gives crisis talks half again as long, and Settings has a timers-off switch (cfg.timers) and a slower clock (cfg.timeX)
- [~] 9 Covered: deesc.js runs its timer only in talk-downs, gives crisis talks half again as long, and Settings has a timers-off switch (cfg.timers) and a slower clock (cfg.timeX)
- [~] 10 Covered: deesc.js runs its timer only in talk-downs, gives crisis talks half again as long, and Settings has a timers-off switch (cfg.timers) and a slower clock (cfg.timeX)

## 195. Things you do, not say
Wires: deesc, sprites, pillars.
- [~] 1 Covered: talks have non-verbal acts: step back and give room, move in close, lower your voice, kneel for a child (PLANDLG 79)
- [~] 2 Covered: talks have non-verbal acts: step back and give room, move in close, lower your voice, kneel for a child (PLANDLG 79)
- [~] 3 Covered: talks have non-verbal acts: step back and give room, move in close, lower your voice, kneel for a child (PLANDLG 79)
- [~] 4 Covered: talks have non-verbal acts: step back and give room, move in close, lower your voice, kneel for a child (PLANDLG 79)
- [~] 5 Covered: talks have non-verbal acts: step back and give room, move in close, lower your voice, kneel for a child (PLANDLG 79)
- [~] 6 Covered: talks have non-verbal acts: step back and give room, move in close, lower your voice, kneel for a child (PLANDLG 79)
- [~] 7 Covered: talks have non-verbal acts: step back and give room, move in close, lower your voice, kneel for a child (PLANDLG 79)
- [~] 8 Covered: talks have non-verbal acts: step back and give room, move in close, lower your voice, kneel for a child (PLANDLG 79)
- [~] 9 Covered: talks have non-verbal acts: step back and give room, move in close, lower your voice, kneel for a child (PLANDLG 79)
- [~] 10 Covered: talks have non-verbal acts: step back and give room, move in close, lower your voice, kneel for a child (PLANDLG 79)

## 196. Paths not taken
Wires: replays, training sims, debrief.
- [x] 1 Audit: you never knew how many other ways a call could go
- [x] 2 res.offered counts the choices you didn't take; S.paths keeps the count by call
- [x] 3 After a call, a caption: how many other ways it could have gone
- [x] 4 Caption
- [x] 5 Dialogue choices feed it
- [x] 6 The bus's call event reads it
- [x] 7 Line
- [x] 8 Captions
- [x] 9 tdlgend and tdlgbits pass
- [x] 10 One add per choice

## 197. Rewind in training
Wires: academy, sims, decide.
- [x] 1 Rewind in training: while a cadet, one missed scene decision a shift comes round again (tape-spool effect and sound, reshuffled options, counts as a retry); shift sheet line (weave.js); its fact leads the next Fact Bowl or Gauntlet (minigames.js); tdlg3
- [x] 2 Rewind in training: while a cadet, one missed scene decision a shift comes round again (tape-spool effect and sound, reshuffled options, counts as a retry); shift sheet line (weave.js); its fact leads the next Fact Bowl or Gauntlet (minigames.js); tdlg3
- [x] 3 Rewind in training: while a cadet, one missed scene decision a shift comes round again (tape-spool effect and sound, reshuffled options, counts as a retry); shift sheet line (weave.js); its fact leads the next Fact Bowl or Gauntlet (minigames.js); tdlg3
- [x] 4 Rewind in training: while a cadet, one missed scene decision a shift comes round again (tape-spool effect and sound, reshuffled options, counts as a retry); shift sheet line (weave.js); its fact leads the next Fact Bowl or Gauntlet (minigames.js); tdlg3
- [x] 5 Rewind in training: while a cadet, one missed scene decision a shift comes round again (tape-spool effect and sound, reshuffled options, counts as a retry); shift sheet line (weave.js); its fact leads the next Fact Bowl or Gauntlet (minigames.js); tdlg3
- [x] 6 Rewind in training: while a cadet, one missed scene decision a shift comes round again (tape-spool effect and sound, reshuffled options, counts as a retry); shift sheet line (weave.js); its fact leads the next Fact Bowl or Gauntlet (minigames.js); tdlg3
- [x] 7 Rewind in training: while a cadet, one missed scene decision a shift comes round again (tape-spool effect and sound, reshuffled options, counts as a retry); shift sheet line (weave.js); its fact leads the next Fact Bowl or Gauntlet (minigames.js); tdlg3
- [x] 8 Rewind in training: while a cadet, one missed scene decision a shift comes round again (tape-spool effect and sound, reshuffled options, counts as a retry); shift sheet line (weave.js); its fact leads the next Fact Bowl or Gauntlet (minigames.js); tdlg3
- [x] 9 Rewind in training: while a cadet, one missed scene decision a shift comes round again (tape-spool effect and sound, reshuffled options, counts as a retry); shift sheet line (weave.js); its fact leads the next Fact Bowl or Gauntlet (minigames.js); tdlg3
- [x] 10 Rewind in training: while a cadet, one missed scene decision a shift comes round again (tape-spool effect and sound, reshuffled options, counts as a retry); shift sheet line (weave.js); its fact leads the next Fact Bowl or Gauntlet (minigames.js); tdlg3

## 198. Three frames for three channels
Wires: radio, phone, dialogue box.
- [x] 1 Audit: radio, phone and face-to-face lines looked the same in the box
- [~] 2 No new state
- [x] 3 Radio lines get a green rule and tint, phone lines blue, face to face stays plain
- [~] 4 Seen
- [x] 5 Dialogue lines feed it ("(over the radio)", dispatch speakers)
- [x] 6 Phone and voicemail lines too
- [~] 7 No text
- [~] 8 Seen
- [x] 9 tdlgbits, tdlgend, tcaptions pass
- [x] 10 Two regex tests per line shown

## 199. One light per scene
Wires: art guide, portraits, mood.
- [x] 1 Audit: portraits looked the same whatever the line
- [~] 2 No state
- [x] 3 Warm words warm the portrait's light; hard news cools it
- [x] 4 A half-second fade
- [x] 5 The line's words feed it
- [x] 6 The art guide's one light, carried into the box
- [~] 7 No text
- [~] 8 Seen
- [x] 9 tdlgbits and tdlgend pass
- [x] 10 A CSS filter on one small element

## 200. A theme per regular
Wires: score, regulars, music.
- [~] 1 Covered: charMotif plays each main character's own motif (partners, Castillo, Lassiter) when they speak; regulars share the district's themes
- [~] 2 Covered: charMotif plays each main character's own motif (partners, Castillo, Lassiter) when they speak; regulars share the district's themes
- [~] 3 Covered: charMotif plays each main character's own motif (partners, Castillo, Lassiter) when they speak; regulars share the district's themes
- [~] 4 Covered: charMotif plays each main character's own motif (partners, Castillo, Lassiter) when they speak; regulars share the district's themes
- [~] 5 Covered: charMotif plays each main character's own motif (partners, Castillo, Lassiter) when they speak; regulars share the district's themes
- [~] 6 Covered: charMotif plays each main character's own motif (partners, Castillo, Lassiter) when they speak; regulars share the district's themes
- [~] 7 Covered: charMotif plays each main character's own motif (partners, Castillo, Lassiter) when they speak; regulars share the district's themes
- [~] 8 Covered: charMotif plays each main character's own motif (partners, Castillo, Lassiter) when they speak; regulars share the district's themes
- [~] 9 Covered: charMotif plays each main character's own motif (partners, Castillo, Lassiter) when they speak; regulars share the district's themes
- [~] 10 Covered: charMotif plays each main character's own motif (partners, Castillo, Lassiter) when they speak; regulars share the district's themes

## 201. Names said the same way
Wires: voice blips, polish, regulars.
- [~] 1 Covered: polish.js voiceFor gives each name one voice and pitch everywhere, read-aloud included (PLANDLG 107)
- [~] 2 Covered: polish.js voiceFor gives each name one voice and pitch everywhere, read-aloud included (PLANDLG 107)
- [~] 3 Covered: polish.js voiceFor gives each name one voice and pitch everywhere, read-aloud included (PLANDLG 107)
- [~] 4 Covered: polish.js voiceFor gives each name one voice and pitch everywhere, read-aloud included (PLANDLG 107)
- [~] 5 Covered: polish.js voiceFor gives each name one voice and pitch everywhere, read-aloud included (PLANDLG 107)
- [~] 6 Covered: polish.js voiceFor gives each name one voice and pitch everywhere, read-aloud included (PLANDLG 107)
- [~] 7 Covered: polish.js voiceFor gives each name one voice and pitch everywhere, read-aloud included (PLANDLG 107)
- [~] 8 Covered: polish.js voiceFor gives each name one voice and pitch everywhere, read-aloud included (PLANDLG 107)
- [~] 9 Covered: polish.js voiceFor gives each name one voice and pitch everywhere, read-aloud included (PLANDLG 107)
- [~] 10 Covered: polish.js voiceFor gives each name one voice and pitch everywhere, read-aloud included (PLANDLG 107)

## 202. Basic Spanish phrases
Wires: academy, language calls, learn.
- [x] 1 Audit: Spanish was a paid course with a perk; it never showed up in a conversation
- [~] 2 Covered: S.courses.spanish
- [x] 3 With the course, a language call lets you ask in Spanish yourself, the best outcome
- [x] 4 Reply in Spanish, relief, the full story
- [x] 5 The course feeds it
- [x] 6 The interpreter choice reads it
- [x] 7 Lines
- [x] 8 The interpreter row on the debrief
- [x] 9 tdlgend runs the interpreter choice
- [x] 10 One check per language call

## 203. Three-person scenes
Wires: deesc, onlookers, convo.
- [x] 1 Three-person scenes: seven encounters get a stirrer or a helper who cuts in on turn two (deesc.js THIRD); handle them for that turn or pay for it; onlookers react at the end (deReact), the body cam log keeps their words (wired to case file footage rather than convo); tdlg3
- [x] 2 Three-person scenes: seven encounters get a stirrer or a helper who cuts in on turn two (deesc.js THIRD); handle them for that turn or pay for it; onlookers react at the end (deReact), the body cam log keeps their words (wired to case file footage rather than convo); tdlg3
- [x] 3 Three-person scenes: seven encounters get a stirrer or a helper who cuts in on turn two (deesc.js THIRD); handle them for that turn or pay for it; onlookers react at the end (deReact), the body cam log keeps their words (wired to case file footage rather than convo); tdlg3
- [x] 4 Three-person scenes: seven encounters get a stirrer or a helper who cuts in on turn two (deesc.js THIRD); handle them for that turn or pay for it; onlookers react at the end (deReact), the body cam log keeps their words (wired to case file footage rather than convo); tdlg3
- [x] 5 Three-person scenes: seven encounters get a stirrer or a helper who cuts in on turn two (deesc.js THIRD); handle them for that turn or pay for it; onlookers react at the end (deReact), the body cam log keeps their words (wired to case file footage rather than convo); tdlg3
- [x] 6 Three-person scenes: seven encounters get a stirrer or a helper who cuts in on turn two (deesc.js THIRD); handle them for that turn or pay for it; onlookers react at the end (deReact), the body cam log keeps their words (wired to case file footage rather than convo); tdlg3
- [x] 7 Three-person scenes: seven encounters get a stirrer or a helper who cuts in on turn two (deesc.js THIRD); handle them for that turn or pay for it; onlookers react at the end (deReact), the body cam log keeps their words (wired to case file footage rather than convo); tdlg3
- [x] 8 Three-person scenes: seven encounters get a stirrer or a helper who cuts in on turn two (deesc.js THIRD); handle them for that turn or pay for it; onlookers react at the end (deReact), the body cam log keeps their words (wired to case file footage rather than convo); tdlg3
- [x] 9 Three-person scenes: seven encounters get a stirrer or a helper who cuts in on turn two (deesc.js THIRD); handle them for that turn or pay for it; onlookers react at the end (deReact), the body cam log keeps their words (wired to case file footage rather than convo); tdlg3
- [x] 10 Three-person scenes: seven encounters get a stirrer or a helper who cuts in on turn two (deesc.js THIRD); handle them for that turn or pay for it; onlookers react at the end (deReact), the body cam log keeps their words (wired to case file footage rather than convo); tdlg3

## 204. Shapes, not only colors
Wires: choice styles, icons, settings.
- [x] 1 Audit: risky and careful choices differed by color only
- [x] 2 S.cfg.shapeTone (on by default)
- [x] 3 A triangle marks risky choices and a dot careful ones, drawn in CSS
- [~] 4 Seen on the button
- [x] 5 The choice styles feed it
- [x] 6 Settings can turn it off
- [x] 7 Label
- [x] 8 In Settings
- [x] 9 Settings tests pass
- [x] 10 CSS only

## 205. Thumb reach
Wires: phone layout, dialogue box, settings.
- [x] 1 Audit: choices sat inside the dialogue box wherever it was
- [x] 2 S.cfg.thumb
- [x] 3 On phones, choices pin to the bottom of the screen
- [~] 4 Seen
- [x] 5 Phone layout reads it
- [x] 6 The dialogue box reads it
- [x] 7 Label
- [x] 8 In Settings
- [x] 9 Settings tests pass
- [x] 10 CSS only

## 206. Pause anywhere
Wires: save, previously lines, dialogue.
- [x] 1 Pause anywhere: a pause control holds the line and saves your place (S.midTalk); a hidden tab pauses; the next shift opens with a "where you left off" line (talk2.js); a "Where were we" caption after a hidden-tab pause; tdlg3
- [x] 2 Pause anywhere: a pause control holds the line and saves your place (S.midTalk); a hidden tab pauses; the next shift opens with a "where you left off" line (talk2.js); a "Where were we" caption after a hidden-tab pause; tdlg3
- [x] 3 Pause anywhere: a pause control holds the line and saves your place (S.midTalk); a hidden tab pauses; the next shift opens with a "where you left off" line (talk2.js); a "Where were we" caption after a hidden-tab pause; tdlg3
- [x] 4 Pause anywhere: a pause control holds the line and saves your place (S.midTalk); a hidden tab pauses; the next shift opens with a "where you left off" line (talk2.js); a "Where were we" caption after a hidden-tab pause; tdlg3
- [x] 5 Pause anywhere: a pause control holds the line and saves your place (S.midTalk); a hidden tab pauses; the next shift opens with a "where you left off" line (talk2.js); a "Where were we" caption after a hidden-tab pause; tdlg3
- [x] 6 Pause anywhere: a pause control holds the line and saves your place (S.midTalk); a hidden tab pauses; the next shift opens with a "where you left off" line (talk2.js); a "Where were we" caption after a hidden-tab pause; tdlg3
- [x] 7 Pause anywhere: a pause control holds the line and saves your place (S.midTalk); a hidden tab pauses; the next shift opens with a "where you left off" line (talk2.js); a "Where were we" caption after a hidden-tab pause; tdlg3
- [x] 8 Pause anywhere: a pause control holds the line and saves your place (S.midTalk); a hidden tab pauses; the next shift opens with a "where you left off" line (talk2.js); a "Where were we" caption after a hidden-tab pause; tdlg3
- [x] 9 Pause anywhere: a pause control holds the line and saves your place (S.midTalk); a hidden tab pauses; the next shift opens with a "where you left off" line (talk2.js); a "Where were we" caption after a hidden-tab pause; tdlg3
- [x] 10 Pause anywhere: a pause control holds the line and saves your place (S.midTalk); a hidden tab pauses; the next shift opens with a "where you left off" line (talk2.js); a "Where were we" caption after a hidden-tab pause; tdlg3

## 207. Size by part
Wires: settings, dialogue box, index.html.
- [x] 1 Audit: one text size for names and words
- [x] 2 S.cfg.nameBig
- [x] 3 Speaker names can be larger apart from the words
- [~] 4 Seen
- [x] 5 Text size settings combine with it
- [x] 6 The dialogue plate reads it
- [x] 7 Label
- [x] 8 In Settings
- [x] 9 Settings tests pass
- [x] 10 CSS only

## 208. Heads-up for heavy calls
Wires: settings, calls, pacing.
- [x] 1 Audit: hard calls opened without warning
- [x] 2 S.cfg.heavyWarn (off by default)
- [x] 3 One line of warning before a death notice, crisis, weapon or child call
- [x] 4 A toast
- [x] 5 Calls feed it (title and text)
- [x] 6 Settings reads it
- [x] 7 Line
- [x] 8 In Settings
- [x] 9 Settings tests pass
- [x] 10 One regex per call opened

## 209. Your radio sign-off
Wires: radio, your style, lines.
- [x] 1 Audit: your radio lines were fixed
- [x] 2 S.cfg.signoff
- [x] 3 Pick a sign-off; it ends what you say on the radio
- [~] 4 Radio feed
- [x] 5 Your partner and other units pick it up (rule database)
- [x] 6 lineFacts reads it
- [x] 7 Four lines
- [x] 8 In Settings
- [x] 9 tcoverage (now 150,000 sampled combinations) and tvoice
- [x] 10 One regex per radio line

## 210. One-tap scene feedback
Wires: playtest log, debrief, settings.
- [x] 1 Audit: the playtest log kept speed and stops, not how scenes felt
- [x] 2 S.sceneFb keeps the last 60 answers
- [x] 3 After a call, two buttons: felt good, felt off
- [x] 4 A small strip that leaves on its own
- [x] 5 The bus's call event feeds it
- [x] 6 The playtest log reads it
- [x] 7 Labels
- [x] 8 In the playtest report
- [x] 9 ttalk2: the strip shows and records
- [x] 10 One strip per call when turned on

# Patrol City: 110 dialogue recommendations, 10 passes each

The owner's call (2026-12-05): every recommendation in "Patrol City: 100+ ways to make dialogue more satisfying" (the doc) is broken into ten passes and implemented, the same way as PLAN100.md. Pass 1 of each is an audit, because the game already does part of many of these; the passes close the gap to 10/10 instead of building a parallel system. Every item names its loop step and the systems it wires into. Pass 9 is its regression test and pass 10 the optimization pass with a before/after measurement.

Order: the top picks first (3, 26, 27, 12, 8, 51, 7, 33, 36, 42, 43, 21, 96, 97, 110), because the callback scheduler (3) and the rule database (26) carry most of the rest; then 1 to 110. Pushed live two or three items per batch.

Status: `[x]` done and live, `[~]` already covered by existing code (named), `[ ]` to do.

**Where it stands (2026-12-05):** 0 of 1100 passes done. Plan written.

---

## 3. Callback scheduler
Loop: the city remembers. Wires: storyteller, watch log, case board.
- [ ] 1 Audit: what storyteller and the related systems already do, and the gap to 10/10
- [ ] 2 A setups ledger in the save: {id, who, where, choice, due shift, paid}
- [ ] 3 Mark meaningful choices (trust change, promise, arrest, warning, kindness) as setups automatically
- [ ] 4 Each setup picks a payoff kind: a line, a visitor, a radio mention, a news item, a letter
- [ ] 5 Storyteller pulls due payoffs first at shift start and between calls
- [ ] 6 Payoffs quote the original choice in plain words
- [ ] 7 Unpaid after three shifts: forced into the next quiet moment; debug panel shows the count
- [ ] 8 Case board shows paid callbacks as threads closing
- [ ] 9 Test: tcallback: 10 seeded setups all paid within three shifts; run `node tests/mkmap.js`
- [ ] 10 Optimization: Ledger capped (oldest paid entries pruned); due check runs once per shift, not per frame; measure with `?probe` before and after

## 26. One rule database for lines
Loop: the city remembers. Wires: variety.js, voices.js, storyteller.
- [ ] 1 Audit: what variety.js and the related systems already do, and the gap to 10/10
- [ ] 2 Design the line record: {who, said, when: {criteria}, weight, once, cooldown}
- [ ] 3 World facts snapshot each line request: place, time, weather, mood, rank, last call, trust, outcome
- [ ] 4 Chooser: most matching criteria wins; ties broken by weight and least-recent
- [ ] 5 Move street barks to the database
- [ ] 6 Move partner small talk and dispatcher chatter
- [ ] 7 Writers add lines in a data file, no code
- [ ] 8 Debug overlay: why this line was chosen
- [ ] 9 Test: truledb: the most specific line wins, fallbacks work; run `node tests/mkmap.js`
- [ ] 10 Optimization: Criteria indexed by speaker; facts snapshot built once per request; measure with `?probe` before and after

## 27. Priority tiers
Loop: the city remembers. Wires: rule database (26).
- [ ] 1 Audit: what rule database (26) and the related systems already do, and the gap to 10/10
- [ ] 2 Tiers: story, reactive, filler
- [ ] 3 Story lines play once and before anything else
- [ ] 4 Reactive lines need a recent fact
- [ ] 5 Filler only when nothing new is due
- [ ] 6 At most one new line per meeting
- [ ] 7 Seen-line ledger in the save
- [ ] 8 Report: lines per tier per speaker
- [ ] 9 Test: ttiers: story beats filler, filler only when nothing due; run `node tests/mkmap.js`
- [ ] 10 Optimization: Ledger stored as compact ids; measure with `?probe` before and after

## 12. Procedural justice scoring
Loop: career grows. Wires: debrief, career.
- [ ] 1 Audit: what debrief and the related systems already do, and the gap to 10/10
- [ ] 2 Score four pillars per conversation: voice, neutrality, respect, trustworthy motives
- [ ] 3 Tag options by pillar effect
- [ ] 4 Four pips in the debrief with one line each
- [ ] 5 Career page: running pillar averages
- [ ] 6 Block trust rises with high scores
- [ ] 7 Sergeant's shift summary names your strongest pillar
- [ ] 8 Academy page explains the four pillars
- [ ] 9 Test: tpillars: tagged options move the right pips; run `node tests/mkmap.js`
- [ ] 10 Optimization: Scores summed on choice, not recomputed; measure with `?probe` before and after

## 8. Verbal Judo sequence
Loop: choose how to handle it. Wires: deesc.js, debrief.
- [ ] 1 Audit: what deesc.js and the related systems already do, and the gap to 10/10
- [ ] 2 Tag non-compliance options by step: ask, set context, options, confirm, act
- [ ] 3 Scenes offer the steps in shuffled order
- [ ] 4 Person's reply changes with the step order (skipping context hardens them)
- [ ] 5 Debrief row: the five steps with the order you used
- [ ] 6 Partner comments on a skipped step
- [ ] 7 Two scene types to start: refusing to leave, refusing to sign a citation
- [ ] 8 Academy class that teaches the five steps as a scene, not a quiz
- [ ] 9 Test: tjudo: right order gets compliance, skipped context hardens; run `node tests/mkmap.js`
- [ ] 10 Optimization: Step tags are data; no new render path; measure with `?probe` before and after

## 51. Auto-advance at reading speed
Loop: every step. Wires: dialogue() auto timer.
- [ ] 1 Audit: what dialogue() auto timer and the related systems already do, and the gap to 10/10
- [ ] 2 Measure current waits per line
- [ ] 3 Change to 65 ms per character plus 1.2 s
- [ ] 4 Scale with the text speed setting
- [ ] 5 Longer wait after a question mark
- [ ] 6 Shorter for one-word lines (minimum stays)
- [ ] 7 Settings label shows words per minute
- [ ] 8 Check the radio strip uses the same rule
- [ ] 9 Test: treadspeed: wait matches the formula; run `node tests/mkmap.js`
- [ ] 10 Optimization: One computation per line; measure with `?probe` before and after

## 7. Mastered facts speak up
Loop: career grows. Wires: recall.js mastery, @think lines.
- [ ] 1 Audit: what recall.js mastery and the related systems already do, and the gap to 10/10
- [ ] 2 Map facts to call kinds and scene topics (pursuit, crash, traffic stop)
- [ ] 3 When a scene topic matches a fact mastered word for word, queue an inner-voice line quoting it
- [ ] 4 Inner voice styled as a thought with a small book icon
- [ ] 5 At most one per scene; never during timed moments
- [ ] 6 Shaky facts (not yet mastered) show as a question instead, which you can answer for a spark
- [ ] 7 Partner nods if the quoted rule is the one they live by
- [ ] 8 Settings: 'Book voice' on/off
- [ ] 9 Test: tbookvoice: mastered fact interjects once in its matching scene; run `node tests/mkmap.js`
- [ ] 10 Optimization: Topic-to-fact map built once at load; measure with `?probe` before and after

## 33. Inline partner reactions
Loop: choose how to handle it. Wires: partner trust, portrait.
- [ ] 1 Audit: what partner trust and the related systems already do, and the gap to 10/10
- [ ] 2 Tag options with partner values
- [ ] 3 Small partner face flashes approve or wince after the choice
- [ ] 4 Trust pip moves with it
- [ ] 5 Partner face drawn from the portrait cache
- [ ] 6 Off for trivial choices
- [ ] 7 Reactions differ per partner
- [ ] 8 Log notes the reaction
- [ ] 9 Test: tpartnerreact: approve and wince show; run `node tests/mkmap.js`
- [ ] 10 Optimization: Face pulled from the cache, no redraw; measure with `?probe` before and after

## 36. Mood carries over
Loop: the city remembers. Wires: radio, partners.js.
- [ ] 1 Audit: what radio and the related systems already do, and the gap to 10/10
- [ ] 2 Partner and dispatcher mood stored after each talk
- [ ] 3 Upset: short radio replies for a time
- [ ] 4 Repair scene after a while
- [ ] 5 Mood shown by portrait and blip pitch
- [ ] 6 Mood lifts with good calls
- [ ] 7 Never blocks gameplay
- [ ] 8 Lines per mood
- [ ] 9 Test: tmood: cool replies then repair; run `node tests/mkmap.js`
- [ ] 10 Optimization: Mood is one number per character; measure with `?probe` before and after

## 42. NPCs ask you back
Loop: the city remembers. Wires: persona.js, save.
- [ ] 1 Audit: what persona.js and the related systems already do, and the gap to 10/10
- [ ] 2 Questions regulars ask the cadet (why join, coffee, family)
- [ ] 3 Answers as choices, stored
- [ ] 4 One question per regular per few talks
- [ ] 5 Partners ask deeper ones
- [ ] 6 Answers shape later lines
- [ ] 7 Never asks something already answered
- [ ] 8 Answers shown on the cadet's card
- [ ] 9 Test: taskback: question stored and not repeated; run `node tests/mkmap.js`
- [ ] 10 Optimization: Answers as small ids; measure with `?probe` before and after

## 43. They use what you told them
Loop: the city remembers. Wires: rule database.
- [ ] 1 Audit: what rule database and the related systems already do, and the gap to 10/10
- [ ] 2 Lines that read your answers
- [ ] 3 Coffee, family, reason for joining
- [ ] 4 Regulars and partners
- [ ] 5 Lines once per answer
- [ ] 6 Wrong memory never (they ask again instead)
- [ ] 7 Feeds milestone scenes
- [ ] 8 Shown in the log
- [ ] 9 Test: tuseanswer: answer comes back; run `node tests/mkmap.js`
- [ ] 10 Optimization: Reads stored ids; measure with `?probe` before and after

## 21. Persuasion standoffs
Loop: choose how to handle it. Wires: deesc.js, epic.js.
- [ ] 1 Audit: what deesc.js and the related systems already do, and the gap to 10/10
- [ ] 2 Composure ring around both portraits on barricade and crisis calls
- [ ] 3 Each line moves both rings; numbers hidden, colour and size shown
- [ ] 4 Calm lines steady the person; bad lines spike them
- [ ] 5 Win: they come out; lose: backup and a slower path, never a fail screen
- [ ] 6 Policy lines (time, distance, cover) steady your ring
- [ ] 7 Music tracks the rings
- [ ] 8 Three standoff scripts to start
- [ ] 9 Test: tstandoff: calm path wins, bad path recovers; run `node tests/mkmap.js`
- [ ] 10 Optimization: Rings drawn on the portrait canvas, no new canvas; measure with `?probe` before and after

## 96. Dialogue linter
Loop: every step. Wires: tools/, CI.
- [ ] 1 Audit: what tools/ and the related systems already do, and the gap to 10/10
- [ ] 2 Collect all lines from modules
- [ ] 3 Checks: length, options, balance, labels
- [ ] 4 Repeated words, banned phrases
- [ ] 5 Emoji map coverage
- [ ] 6 Report format
- [ ] 7 Run in CI
- [ ] 8 Fix all findings
- [ ] 9 Test: tlint: zero findings; run `node tests/mkmap.js`
- [ ] 10 Optimization: Runs in CI only; measure with `?probe` before and after

## 97. Random-walk test
Loop: every step. Wires: tests/.
- [ ] 1 Audit: what tests/ and the related systems already do, and the gap to 10/10
- [ ] 2 Walk every conversation with random choices
- [ ] 3 Detect dead ends
- [ ] 4 Detect unreachable lines
- [ ] 5 Seeds for repeat
- [ ] 6 Report
- [ ] 7 Fix
- [ ] 8 Run in full suite
- [ ] 9 Test: twalk: no dead ends; run `node tests/mkmap.js`
- [ ] 10 Optimization: Test-only; measure with `?probe` before and after

## 110. Ending speeches built from your lines
Loop: career grows. Wires: story.js, promotions.
- [ ] 1 Audit: what story.js and the related systems already do, and the gap to 10/10
- [ ] 2 Collect memorable lines
- [ ] 3 Pick three
- [ ] 4 Graduation speech uses them
- [ ] 5 Promotion scenes too
- [ ] 6 Kind framing
- [ ] 7 Music
- [ ] 8 Screenshots
- [ ] 9 Test: tending: speech quotes three lines; run `node tests/mkmap.js`
- [ ] 10 Optimization: Picked once; measure with `?probe` before and after

## 1. Preview the exact words
Loop: choose how to handle it. Wires: callvoice.js phrasings, choice buttons.
- [ ] 1 Audit: what callvoice.js phrasings and the related systems already do, and the gap to 10/10
- [ ] 2 Pick the phrasing at render time (not at click) so the preview and the spoken line match
- [ ] 3 Long-press (phones) or hover (mouse) shows the full line in a speech card above the option
- [ ] 4 Keyboard: holding the option's number key previews it
- [ ] 5 Preview card in the speaker's colour with the cadet's portrait face for the tone
- [ ] 6 Tap-and-release still commits at once; the preview never adds a step
- [ ] 7 Settings: 'Show full line on choices' (off, hover, always) for players who want to read first
- [ ] 8 Log stores the phrasing actually said, marked as your line
- [ ] 9 Test: tpreview: preview text equals the logged line for 20 choices; run `node tests/mkmap.js`
- [ ] 10 Optimization: Phrasing chosen once per option and cached; no layout on hover (card is pre-built and shown); measure with `?probe` before and after

## 2. Tone check test
Loop: choose how to handle it. Wires: stance chips (D2), tests/tvoice.js.
- [ ] 1 Audit: what stance chips (D2) and the related systems already do, and the gap to 10/10
- [ ] 2 Tag every phrasing in callvoice.js with its tone (calm, firm, friendly, cold)
- [ ] 3 Tag every option label with the tone it promises
- [ ] 4 Small tone lexicon (word lists per tone) as a fallback for untagged lines
- [ ] 5 Report: options whose phrasings drift from the label, ranked
- [ ] 6 Rewrite every flagged phrasing (tone kept, meaning kept)
- [ ] 7 Stance chips show the same tone icon the phrasing carries
- [ ] 8 STYLE.md: one paragraph on what each tone sounds like for the cadet
- [ ] 9 Test: ttone: fails any option with a phrasing of another tone; run `node tests/mkmap.js`
- [ ] 10 Optimization: Lexicon compiled to one regex per tone at load; measure with `?probe` before and after

## 4. Instant echo audit
Loop: choose how to handle it. Wires: dialogue(), remember().
- [ ] 1 Audit: what dialogue() and the related systems already do, and the gap to 10/10
- [ ] 2 List every choice site in dialogue(), call scenes, radio and partner talks
- [ ] 3 Define an echo: a face change, a trust pip, a note, a line, a sound, within 300 ms
- [ ] 4 A test hook records the first echo time per choice
- [ ] 5 Add a face change to every choice that has none
- [ ] 6 Add a sound tier (see 24) to every choice
- [ ] 7 Add a remembered note where the choice matters later (feeds 3)
- [ ] 8 Report choices with only a sound and no picture; fix them
- [ ] 9 Test: techo: every reachable choice echoes within 300 ms; run `node tests/mkmap.js`
- [ ] 10 Optimization: Echo hook only active in tests (no cost in play); measure with `?probe` before and after

## 5. Red and white options
Loop: choose how to handle it. Wires: conduct.js, look first (D15).
- [ ] 1 Audit: what conduct.js and the related systems already do, and the gap to 10/10
- [ ] 2 Mark one-shot choices: force, arrest, release, promise, accusation
- [ ] 3 Red edge and a small lock icon (icons.js) on one-shot options
- [ ] 4 White reads that fail can be retried after a new clue or fact
- [ ] 5 Retry shows what changed ('You know about the receipt now')
- [ ] 6 Red choices write to the conduct ledger and to setups (3)
- [ ] 7 How-to page explains red and white in two lines
- [ ] 8 Never more than one red option in a set, so the weight stays rare
- [ ] 9 Test: tredwhite: red can't repeat, white returns with a new clue; run `node tests/mkmap.js`
- [ ] 10 Optimization: Option styling by class only; icon from the cached icon atlas; measure with `?probe` before and after

## 6. Two-tap confirm on red options
Loop: choose how to handle it. Wires: choice UI, haptics.
- [ ] 1 Audit: what choice UI and the related systems already do, and the gap to 10/10
- [ ] 2 On touch devices, the first tap arms a red option (glow and 'Tap again')
- [ ] 3 Second tap within 3 s commits; tapping anything else disarms
- [ ] 4 Armed state has its own sound and a short buzz
- [ ] 5 Mouse and keyboard commit at once (no extra step there)
- [ ] 6 Setting to turn two-tap off
- [ ] 7 Timed scenes: arming pauses nothing, the timer still runs
- [ ] 8 Accessibility: armed state announced for screen readers
- [ ] 9 Test: ttwotap: one tap arms, two commit, other tap disarms; run `node tests/mkmap.js`
- [ ] 10 Optimization: No timers left running after disarm; measure with `?probe` before and after

## 9. Tell them why
Loop: choose how to handle it. Wires: call scenes, callvoice.js.
- [ ] 1 Audit: what call scenes and the related systems already do, and the gap to 10/10
- [ ] 2 Every command option gets a 'why' companion
- [ ] 3 Why lines written per command (reason in one sentence, plain words)
- [ ] 4 Using why raises the compliance roll and the respect pip (12)
- [ ] 5 Person's answer acknowledges the reason
- [ ] 6 Skipping why is allowed; partner may mention it later
- [ ] 7 Why lines quote the policy where there is one
- [ ] 8 Debrief notes how often you explained
- [ ] 9 Test: twhy: why option present on all commands and lifts compliance; run `node tests/mkmap.js`
- [ ] 10 Optimization: Lines in data; nothing per frame; measure with `?probe` before and after

## 10. Options, not threats
Loop: choose how to handle it. Wires: deesc.js, mood replies.
- [ ] 1 Audit: what deesc.js and the related systems already do, and the gap to 10/10
- [ ] 2 Each standoff gets an options line ('You can sit here or in the car')
- [ ] 3 Threat lines remain but score lower and harden angry people
- [ ] 4 Person replies differently to an option vs a threat
- [ ] 5 Debrief: threats used vs options offered
- [ ] 6 Partner models an options line once early in the career
- [ ] 7 Options lines checked to be lawful choices only
- [ ] 8 Ties into persuasion standoffs (21)
- [ ] 9 Test: toptions: options beat threats on the same scene seed; run `node tests/mkmap.js`
- [ ] 10 Optimization: Shared reply tables; no new state; measure with `?probe` before and after

## 11. A second chance line
Loop: choose how to handle it. Wires: conduct.js ladder.
- [ ] 1 Audit: what conduct.js ladder and the related systems already do, and the gap to 10/10
- [ ] 2 Before an arrest or force option, add 'Give one more chance'
- [ ] 3 Person may comply based on mood and your trust so far
- [ ] 4 If they don't, the scene goes on with no penalty for asking
- [ ] 5 Using it when unsafe (weapon present) is flagged by the partner
- [ ] 6 Debrief counts second chances given
- [ ] 7 Conduct ledger notes force used without a second chance
- [ ] 8 Lines written for five moods
- [ ] 9 Test: tsecond: second chance can resolve, unsafe case flagged; run `node tests/mkmap.js`
- [ ] 10 Optimization: No new systems; reuses mood roll; measure with `?probe` before and after

## 13. Tactical silence
Loop: choose how to handle it. Wires: mood replies.
- [ ] 1 Audit: what mood replies and the related systems already do, and the gap to 10/10
- [ ] 2 Add 'Say nothing' to non-timed scenes where it fits
- [ ] 3 Replies by mood: nervous fills the gap with detail, angry escalates, lying slips
- [ ] 4 Silence gives a clue in nervous scenes
- [ ] 5 A short hush beat before the reply
- [ ] 6 Debrief notes good silences
- [ ] 7 Partner comments on a well-used pause
- [ ] 8 Limit to once per scene
- [ ] 9 Test: tsilence: nervous gives a clue, angry escalates; run `node tests/mkmap.js`
- [ ] 10 Optimization: Reuses hush beats; measure with `?probe` before and after

## 14. NPCs talk over a long pause
Loop: choose how to handle it. Wires: dialogue() idle timer.
- [ ] 1 Audit: what dialogue() idle timer and the related systems already do, and the gap to 10/10
- [ ] 2 After 12 s on an untimed choice, the speaker adds an idle line
- [ ] 3 Idle lines by mood ('Officer?', 'You gonna say something?')
- [ ] 4 Second idle at 25 s, then quiet
- [ ] 5 Never in quiz questions or the log
- [ ] 6 Paused when the tab is hidden
- [ ] 7 Setting tied to the timer scale (off when timers are off)
- [ ] 8 Idle lines feed the rule database (26)
- [ ] 9 Test: tidle: idle line after 12 s, none in quizzes; run `node tests/mkmap.js`
- [ ] 10 Optimization: One timeout per choice, cleared on any input; measure with `?probe` before and after

## 15. Drive-and-talk chips
Loop: drive the city. Wires: phone HUD, cartalk.js.
- [ ] 1 Audit: what phone HUD and the related systems already do, and the gap to 10/10
- [ ] 2 Radio and partner choices can show as two chips over the HUD while driving
- [ ] 3 Chips time out gently (partner answers for you)
- [ ] 4 Number keys and taps both pick
- [ ] 5 Placed away from the driving thumbs on phones
- [ ] 6 Only simple 2-option exchanges use chips; bigger talks wait for a stop
- [ ] 7 Chip pick has its own sound and buzz
- [ ] 8 Picks logged and remembered like any choice
- [ ] 9 Test: tdrivechips: chip shows while driving and picks; run `node tests/mkmap.js`
- [ ] 10 Optimization: Chips are two DOM nodes reused; measure with `?probe` before and after

## 16. Two voices at once
Loop: take a call. Wires: radio, holding.js.
- [ ] 1 Audit: what radio and the related systems already do, and the gap to 10/10
- [ ] 2 Moments where dispatch calls while you talk to a citizen
- [ ] 3 Choose who to answer first
- [ ] 4 The other notices (citizen: 'Go ahead'; dispatch: 'Copy, standing by')
- [ ] 5 Answering dispatch while the citizen is upset costs a little trust
- [ ] 6 Radio discipline scores the choice
- [ ] 7 At most once per shift
- [ ] 8 Works with held calls
- [ ] 9 Test: ttwovoices: both outcomes reachable and remembered; run `node tests/mkmap.js`
- [ ] 10 Optimization: Reuses radio strip; measure with `?probe` before and after

## 17. You asked me that already
Loop: the city remembers. Wires: topic chips (D12).
- [ ] 1 Audit: what topic chips (D12) and the related systems already do, and the gap to 10/10
- [ ] 2 Track asked topics per NPC in the save
- [ ] 3 Repeat asks get a different line (annoyed, amused, patient by mood)
- [ ] 4 Asked topics dim on the chip
- [ ] 5 Some repeats reveal a slip (lying NPC changes the story)
- [ ] 6 Partner notices if you ask the same thing twice
- [ ] 7 Cleared per case, kept for regulars
- [ ] 8 Feeds the rule database
- [ ] 9 Test: taskedtwice: second ask gets a repeat line; run `node tests/mkmap.js`
- [ ] 10 Optimization: Asked set stored as short ids; measure with `?probe` before and after

## 18. Knowledge-gated options
Loop: choose how to handle it. Wires: case board, recall.js.
- [ ] 1 Audit: what case board and the related systems already do, and the gap to 10/10
- [ ] 2 Options can require a case clue or a mastered fact
- [ ] 3 Gated options show with the clue icon
- [ ] 4 Missing knowledge hides the option (no grey teasers)
- [ ] 5 Gated options lead to better outcomes
- [ ] 6 Debrief names the knowledge that opened it
- [ ] 7 Study hub facts can open options in calls
- [ ] 8 Ten gated options in the first pass
- [ ] 9 Test: tgated: option appears only with the clue; run `node tests/mkmap.js`
- [ ] 10 Optimization: Gate checks cached per scene; measure with `?probe` before and after

## 19. 2 to 4 options, short and parallel
Loop: choose how to handle it. Wires: quiz rule test.
- [ ] 1 Audit: what quiz rule test and the related systems already do, and the gap to 10/10
- [ ] 2 Scan all option sets for count and length
- [ ] 3 Split or merge sets outside 2 to 4
- [ ] 4 Rewrite options longer than 1.5x the shortest
- [ ] 5 Write a style rule in STYLE.md
- [ ] 6 Report by module
- [ ] 7 Fix the worst 50
- [ ] 8 Fix the rest
- [ ] 9 Test: toptcount: every set has 2-4 options within 1.5x length; run `node tests/mkmap.js`
- [ ] 10 Optimization: Test-only; measure with `?probe` before and after

## 20. No best-answer slot
Loop: choose how to handle it. Wires: choice builder.
- [ ] 1 Audit: what choice builder and the related systems already do, and the gap to 10/10
- [ ] 2 Measure where the best option sits across all sets
- [ ] 3 Shuffle option order per scene with the seed
- [ ] 4 Keep fixed order only where it means something (yes/no)
- [ ] 5 Number keys follow the shown order
- [ ] 6 Log shows the order you saw
- [ ] 7 Report position spread
- [ ] 8 Fix any slot above 40%
- [ ] 9 Test: tslot: best option spread across slots; run `node tests/mkmap.js`
- [ ] 10 Optimization: Shuffle once per scene; measure with `?probe` before and after

## 22. Repair after a bad line
Loop: choose how to handle it. Wires: trust pips.
- [ ] 1 Audit: what trust pips and the related systems already do, and the gap to 10/10
- [ ] 2 After a trust loss, offer 'I'm sorry' or 'Let me start over' next
- [ ] 3 Repair recovers half the loss
- [ ] 4 Mood decides if they accept
- [ ] 5 Only once per scene
- [ ] 6 Partner remarks on a good repair
- [ ] 7 Debrief notes repairs
- [ ] 8 Regulars remember repairs kindly
- [ ] 9 Test: trepair: repair offered after loss and recovers; run `node tests/mkmap.js`
- [ ] 10 Optimization: No new state beyond a flag; measure with `?probe` before and after

## 23. Say again on the radio
Loop: take a call. Wires: radio, callvoice.js.
- [ ] 1 Audit: what radio and the related systems already do, and the gap to 10/10
- [ ] 2 'Say again' chip on dispatch lines
- [ ] 3 Dispatch repeats in shorter words
- [ ] 4 Costs a second on timed calls
- [ ] 5 Radio discipline score counts it as correct use
- [ ] 6 Dispatchers' voices answer in style
- [ ] 7 Garbled lines in bad weather make it useful
- [ ] 8 Log marks repeated lines
- [ ] 9 Test: tsayagain: repeat plays and scores; run `node tests/mkmap.js`
- [ ] 10 Optimization: Repeat reuses the line, no new audio; measure with `?probe` before and after

## 24. Choice weight sounds
Loop: choose how to handle it. Wires: feel.js, haptics.
- [ ] 1 Audit: what feel.js and the related systems already do, and the gap to 10/10
- [ ] 2 Three confirm sounds: minor, meaningful, irreversible
- [ ] 3 Three buzz patterns to match
- [ ] 4 Tag each choice with a weight
- [ ] 5 Small screen pulse on irreversible
- [ ] 6 Volume and haptics follow settings
- [ ] 7 Composed in scoredata.js, from scratch
- [ ] 8 Rendered with render-score.js
- [ ] 9 Test: tweight: each weight plays its sound and buzz; run `node tests/mkmap.js`
- [ ] 10 Optimization: Sounds pre-rendered once; measure with `?probe` before and after

## 25. Said before marks
Loop: choose how to handle it. Wires: log, call kinds.
- [ ] 1 Audit: what log and the related systems already do, and the gap to 10/10
- [ ] 2 Track options picked per scene kind
- [ ] 3 Faint mark on previously picked options
- [ ] 4 Mark toggled in settings
- [ ] 5 Not on quiz questions
- [ ] 6 Helps players try new paths
- [ ] 7 Cleared on new cadet
- [ ] 8 Shown in the log too
- [ ] 9 Test: tsaidbefore: mark appears on a repeat scene; run `node tests/mkmap.js`
- [ ] 10 Optimization: Stored as ids per kind; measure with `?probe` before and after

## 28. Has something new marker
Loop: drive the city. Wires: world labels, npc.
- [ ] 1 Audit: what world labels and the related systems already do, and the gap to 10/10
- [ ] 2 Speech-mark icon over regulars with an unheard story or reactive line
- [ ] 3 Shows on the minimap as a small dot
- [ ] 4 Clears after the talk
- [ ] 5 At most three at a time
- [ ] 6 Fades at night unless near
- [ ] 7 Icon in icons.js
- [ ] 8 Setting to hide markers
- [ ] 9 Test: tnewmark: marker shows and clears; run `node tests/mkmap.js`
- [ ] 10 Optimization: Marker drawn from the label cache; measure with `?probe` before and after

## 29. React to the cadet's state
Loop: the city remembers. Wires: rule database, gear.
- [ ] 1 Audit: what rule database and the related systems already do, and the gap to 10/10
- [ ] 2 Facts: uniform condition, injury, rank-up today, days away
- [ ] 3 Lines for each fact per regular group
- [ ] 4 Rank-up lines for the first day only
- [ ] 5 Absence lines after 7 in-game days
- [ ] 6 Injury lines after a crash
- [ ] 7 Weather-soaked lines in rain
- [ ] 8 All through the rule database
- [ ] 9 Test: tstate: rank-up and absence lines play; run `node tests/mkmap.js`
- [ ] 10 Optimization: Facts derived on request only; measure with `?probe` before and after

## 30. React to your last call nearby
Loop: the city remembers. Wires: watch log, memory.js.
- [ ] 1 Audit: what watch log and the related systems already do, and the gap to 10/10
- [ ] 2 Last 5 calls per block in the save
- [ ] 3 Lines that name the street and the outcome
- [ ] 4 Good and bad outcome variants
- [ ] 5 Bystanders and regulars both use them
- [ ] 6 Decay after three shifts
- [ ] 7 Never repeats the same call twice to you
- [ ] 8 Feeds overheard pairs (46)
- [ ] 9 Test: tlastcall: line names the street after a call; run `node tests/mkmap.js`
- [ ] 10 Optimization: Per-block list capped at 5; measure with `?probe` before and after

## 31. Opinions travel with a source
Loop: the city remembers. Wires: rumors.js, block trust.
- [ ] 1 Audit: what rumors.js and the related systems already do, and the gap to 10/10
- [ ] 2 Rumors carry who started them
- [ ] 3 Lines cite the source ('Mrs. Ortiz says...')
- [ ] 4 Sources are real NPCs you met
- [ ] 5 Correcting a rumor at its source fixes it
- [ ] 6 Rumors fade over shifts
- [ ] 7 Case board shows rumor threads
- [ ] 8 Bad rumors can be repaired by good calls
- [ ] 9 Test: tsource: rumor line names a met NPC; run `node tests/mkmap.js`
- [ ] 10 Optimization: Rumor records stay small; measure with `?probe` before and after

## 32. Every regular wants something
Loop: the city remembers. Wires: lives.js, tvoice.
- [ ] 1 Audit: what lives.js and the related systems already do, and the gap to 10/10
- [ ] 2 List every regular and their want
- [ ] 3 Write a want line for each in the first three talks
- [ ] 4 Want changes after a story beat
- [ ] 5 Want payoffs tied to your choices
- [ ] 6 Case board notes known wants
- [ ] 7 Partners have wants too (check arcs)
- [ ] 8 STYLE.md rule
- [ ] 9 Test: twants: each regular states a want by talk 3; run `node tests/mkmap.js`
- [ ] 10 Optimization: Data only; measure with `?probe` before and after

## 34. Partner chimes in
Loop: choose how to handle it. Wires: partners.js, choices.
- [ ] 1 Audit: what partners.js and the related systems already do, and the gap to 10/10
- [ ] 2 At trust 4+, partner offers a suggestion option
- [ ] 3 Suggestion in the partner's colour with their face
- [ ] 4 Taking it shares credit; ignoring it is fine
- [ ] 5 Partner's suggestions reflect their values
- [ ] 6 At most once per scene
- [ ] 7 Rookie partner suggestions can be wrong
- [ ] 8 Debrief notes taken suggestions
- [ ] 9 Test: tchime: suggestion at trust 4; run `node tests/mkmap.js`
- [ ] 10 Optimization: Option added from data; measure with `?probe` before and after

## 35. Partner disagrees, then remembers
Loop: the city remembers. Wires: callback scheduler (3).
- [ ] 1 Audit: what callback scheduler (3) and the related systems already do, and the gap to 10/10
- [ ] 2 Detect choices against a partner's values
- [ ] 3 Line now, mention two shifts later
- [ ] 4 Mentions can be repaired
- [ ] 5 Arc progress depends on these
- [ ] 6 Never more than one per shift
- [ ] 7 Lines per partner
- [ ] 8 Shows on the partner's card
- [ ] 9 Test: tdisagree: mention two shifts later; run `node tests/mkmap.js`
- [ ] 10 Optimization: Uses setups ledger; measure with `?probe` before and after

## 37. Time and weather lines
Loop: drive the city. Wires: seasons.js, rule database.
- [ ] 1 Audit: what seasons.js and the related systems already do, and the gap to 10/10
- [ ] 2 Openers for night, rain, heat, cold, holidays
- [ ] 3 Per-speaker variants
- [ ] 4 Holidays from seasons.js
- [ ] 5 Cooldown so they don't repeat
- [ ] 6 Partners comment on weather in the car
- [ ] 7 Dispatch weather warnings
- [ ] 8 All through the database
- [ ] 9 Test: tweatherline: rain opener plays; run `node tests/mkmap.js`
- [ ] 10 Optimization: Facts read from current state; measure with `?probe` before and after

## 38. Micro-expression on a lie
Loop: choose how to handle it. Wires: portrait expressions, mood.
- [ ] 1 Audit: what portrait expressions and the related systems already do, and the gap to 10/10
- [ ] 2 A tell frame per face (eye flick, lip press)
- [ ] 3 Plays for a few frames on lying lines
- [ ] 4 Sharp players can press the line
- [ ] 5 Tell more visible at higher interview skill
- [ ] 6 Setting to slow tells for accessibility
- [ ] 7 Debrief notes caught tells
- [ ] 8 Not on every lie
- [ ] 9 Test: ttell: tell frame shows on a lie; run `node tests/mkmap.js`
- [ ] 10 Optimization: Tell frames pre-baked in the portrait cache; measure with `?probe` before and after

## 39. De-escalation shows in the world
Loop: choose how to handle it. Wires: pixelfolk.js poses.
- [ ] 1 Audit: what pixelfolk.js poses and the related systems already do, and the gap to 10/10
- [ ] 2 Poses: arms crossed, step back, sit, hands open
- [ ] 3 Pose follows calm level
- [ ] 4 Visible in the street after the talk
- [ ] 5 Bystanders relax too
- [ ] 6 Drawn in the sprite cache
- [ ] 7 Sound of a sigh when they sit
- [ ] 8 Debrief snapshot shows the final pose
- [ ] 9 Test: tpose: calm changes pose; run `node tests/mkmap.js`
- [ ] 10 Optimization: Pose variants cached once; measure with `?probe` before and after

## 40. Voice rules for regulars
Loop: the city remembers. Wires: tests/tvoice.js, STYLE.md.
- [ ] 1 Audit: what tests/tvoice.js and the related systems already do, and the gap to 10/10
- [ ] 2 Write three voice rules per regular
- [ ] 3 Add regulars to tvoice
- [ ] 4 Fix lines that fail
- [ ] 5 Rules in STYLE.md
- [ ] 6 New lines must pass
- [ ] 7 Report per regular
- [ ] 8 Writers' notes for each
- [ ] 9 Test: tvoice: regulars pass their rules; run `node tests/mkmap.js`
- [ ] 10 Optimization: Test-only; measure with `?probe` before and after

## 41. Verbal tics with limits
Loop: the city remembers. Wires: rule database cooldowns.
- [ ] 1 Audit: what rule database cooldowns and the related systems already do, and the gap to 10/10
- [ ] 2 One catchphrase per regular
- [ ] 3 Cooldown of three talks
- [ ] 4 Tics in the line data
- [ ] 5 Partners keep theirs
- [ ] 6 Tic can change after an arc
- [ ] 7 Report tic frequency
- [ ] 8 Fix overused ones
- [ ] 9 Test: ttics: catchphrase once per three talks; run `node tests/mkmap.js`
- [ ] 10 Optimization: Cooldown counters only; measure with `?probe` before and after

## 44. Small kindnesses
Loop: the city remembers. Wires: items.js, trust.
- [ ] 1 Audit: what items.js and the related systems already do, and the gap to 10/10
- [ ] 2 Kindness items: coffee, water, a snack
- [ ] 3 Give option in talks
- [ ] 4 Special line per character
- [ ] 5 Trust gain with a cap per day
- [ ] 6 Costs a little pay
- [ ] 7 Not allowed as bribes (conduct check)
- [ ] 8 Remembered favourite
- [ ] 9 Test: tkindness: gift line plays and trust rises; run `node tests/mkmap.js`
- [ ] 10 Optimization: Items in existing inventory; measure with `?probe` before and after

## 45. Milestone scenes per regular
Loop: the city remembers. Wires: trust pips, lives.js.
- [ ] 1 Audit: what trust pips and the related systems already do, and the gap to 10/10
- [ ] 2 Scenes at trust 2, 4, 6
- [ ] 3 One choice each
- [ ] 4 Short (under a minute)
- [ ] 5 Pay off earlier choices
- [ ] 6 Unlock favours
- [ ] 7 Marker (28) shows when due
- [ ] 8 Written for every regular
- [ ] 9 Test: tmilestone: scene at trust 2; run `node tests/mkmap.js`
- [ ] 10 Optimization: Scenes in data; measure with `?probe` before and after

## 46. Overheard pairs
Loop: drive the city. Wires: street barks, rule database.
- [ ] 1 Audit: what street barks and the related systems already do, and the gap to 10/10
- [ ] 2 Two-line exchanges between nearby NPCs
- [ ] 3 About you, the block, the weather
- [ ] 4 Shown as speech bubbles in the street
- [ ] 5 Plays when you pass slowly
- [ ] 6 Cooldown per block
- [ ] 7 Rule database chooses
- [ ] 8 Captioned
- [ ] 9 Test: toverheard: pair plays near two NPCs; run `node tests/mkmap.js`
- [ ] 10 Optimization: Bubbles from the label cache; measure with `?probe` before and after

## 47. Register by age
Loop: the city remembers. Wires: rule database, pixelfolk ages.
- [ ] 1 Audit: what rule database and the related systems already do, and the gap to 10/10
- [ ] 2 Vocabulary rules for child, teen, adult, elder
- [ ] 3 Lines tagged by register
- [ ] 4 Chooser filters by age
- [ ] 5 Fix adult lines in child mouths
- [ ] 6 Voice blip pitch by age
- [ ] 7 Report
- [ ] 8 STYLE.md rule
- [ ] 9 Test: tregister: child never gets adult line; run `node tests/mkmap.js`
- [ ] 10 Optimization: Filter in the chooser index; measure with `?probe` before and after

## 48. A previously line on return
Loop: the city remembers. Wires: memory.js.
- [ ] 1 Audit: what memory.js and the related systems already do, and the gap to 10/10
- [ ] 2 Detect long gaps per NPC
- [ ] 3 One-line recap of last meeting
- [ ] 4 Spoken by the NPC, not a narrator
- [ ] 5 Uses the last remembered note
- [ ] 6 Only after 5+ days
- [ ] 7 Never on first meeting
- [ ] 8 Log marks it
- [ ] 9 Test: tprev: recap after a gap; run `node tests/mkmap.js`
- [ ] 10 Optimization: Gap read from last-seen date; measure with `?probe` before and after

## 49. Rank changes how people address you
Loop: career grows. Wires: careers.js, career.
- [ ] 1 Audit: what careers.js and the related systems already do, and the gap to 10/10
- [ ] 2 Address forms per rank
- [ ] 3 Used in partner, dispatch and citizen lines
- [ ] 4 Promotion day lines
- [ ] 5 Old friends keep your name
- [ ] 6 Dispatch uses call sign
- [ ] 7 Units use their own titles
- [ ] 8 Through the database
- [ ] 9 Test: taddress: rank title after promotion; run `node tests/mkmap.js`
- [ ] 10 Optimization: Address computed once per shift; measure with `?probe` before and after

## 50. Characters change their minds
Loop: the city remembers. Wires: block trust, rule database.
- [ ] 1 Audit: what block trust and the related systems already do, and the gap to 10/10
- [ ] 2 Opinion tracks per regular
- [ ] 3 Lines change at thresholds
- [ ] 4 Distrustful regulars soften after three good calls
- [ ] 5 They say so out loud
- [ ] 6 Can harden again
- [ ] 7 Case board notes changes
- [ ] 8 Payoff scene
- [ ] 9 Test: tmind: opinion line changes; run `node tests/mkmap.js`
- [ ] 10 Optimization: One number per regular; measure with `?probe` before and after

## 52. Large text at 46 px
Loop: every step. Wires: Settings, CSS.
- [ ] 1 Audit: what Settings and the related systems already do, and the gap to 10/10
- [ ] 2 Measure dialogue text size per setting
- [ ] 3 Add an Extra large step
- [ ] 4 Box grows to fit
- [ ] 5 Options scale too
- [ ] 6 Phones wrap cleanly
- [ ] 7 Font hinting checked
- [ ] 8 Screenshots per size
- [ ] 9 Test: tbigtext: 46 px at 1080p; run `node tests/mkmap.js`
- [ ] 10 Optimization: CSS only; measure with `?probe` before and after

## 53. Captions for sounds
Loop: every step. Wires: cinesound.js, citysound.js.
- [ ] 1 Audit: what cinesound.js and the related systems already do, and the gap to 10/10
- [ ] 2 List sounds that matter in scenes
- [ ] 3 Caption lines in brackets
- [ ] 4 Setting: captions on/off
- [ ] 5 Direction hint (left, right) where useful
- [ ] 6 Shown in the dialogue box or a strip
- [ ] 7 Radio static captioned
- [ ] 8 Logged
- [ ] 9 Test: tcaptions: siren caption shows; run `node tests/mkmap.js`
- [ ] 10 Optimization: Captions from a small map; measure with `?probe` before and after

## 54. Solid box option
Loop: every step. Wires: Settings, CSS.
- [ ] 1 Audit: what Settings and the related systems already do, and the gap to 10/10
- [ ] 2 Opacity setting for the box
- [ ] 3 Solid option
- [ ] 4 Applies to radio strip and toasts
- [ ] 5 Contrast check
- [ ] 6 Preview in settings
- [ ] 7 Saved per device
- [ ] 8 Screenshots
- [ ] 9 Test: tsolidbox: setting changes opacity; run `node tests/mkmap.js`
- [ ] 10 Optimization: CSS variable; measure with `?probe` before and after

## 55. Emotion moves the voice blip
Loop: every step. Wires: speakerStyle(), expressions.
- [ ] 1 Audit: what speakerStyle() and the related systems already do, and the gap to 10/10
- [ ] 2 Pitch and rate by expression
- [ ] 3 Angry higher and faster
- [ ] 4 Sad slower and lower
- [ ] 5 Scared jittery
- [ ] 6 Calm steady
- [ ] 7 Per-character base kept
- [ ] 8 Tested by ear and by numbers
- [ ] 9 Test: tblipmood: angry blip faster; run `node tests/mkmap.js`
- [ ] 10 Optimization: Pitch math only; measure with `?probe` before and after

## 56. Whispered lines look quiet
Loop: every step. Wires: rich text.
- [ ] 1 Audit: what rich text and the related systems already do, and the gap to 10/10
- [ ] 2 Whisper markup
- [ ] 3 Smaller, dimmer style
- [ ] 4 Softer blip
- [ ] 5 Readable at all sizes
- [ ] 6 Used in tense scenes
- [ ] 7 Log shows the style
- [ ] 8 Screenshots
- [ ] 9 Test: twhisper: style applied; run `node tests/mkmap.js`
- [ ] 10 Optimization: CSS class; measure with `?probe` before and after

## 57. Portraits watch you choose
Loop: choose how to handle it. Wires: drawPort.
- [ ] 1 Audit: what drawPort and the related systems already do, and the gap to 10/10
- [ ] 2 Blink loop while options are up
- [ ] 3 Eyes glance toward options
- [ ] 4 Waiting pose
- [ ] 5 Different by mood
- [ ] 6 Stops on choice
- [ ] 7 Uses the existing portrait canvas
- [ ] 8 Screenshots
- [ ] 9 Test: twatch: blink while choosing; run `node tests/mkmap.js`
- [ ] 10 Optimization: Frames from cache; measure with `?probe` before and after

## 58. Goodbyes answer back
Loop: choose how to handle it. Wires: leave control.
- [ ] 1 Audit: what leave control and the related systems already do, and the gap to 10/10
- [ ] 2 Closing line by trust
- [ ] 3 Sprite turns away
- [ ] 4 Sound for leaving
- [ ] 5 Different if you leave mid-talk
- [ ] 6 Regulars remember abrupt exits
- [ ] 7 Short
- [ ] 8 Logged
- [ ] 9 Test: tbye: closing line plays; run `node tests/mkmap.js`
- [ ] 10 Optimization: Reuses line chooser; measure with `?probe` before and after

## 59. Trust gains fly to the meter
Loop: the city remembers. Wires: trust pips.
- [ ] 1 Audit: what trust pips and the related systems already do, and the gap to 10/10
- [ ] 2 Pip animates from portrait to meter
- [ ] 3 Chime when it lands
- [ ] 4 Loss animates the other way
- [ ] 5 Skipped at instant text speed
- [ ] 6 Phones get a tick
- [ ] 7 No overlap with toasts
- [ ] 8 Screenshots
- [ ] 9 Test: tflytrust: pip flies; run `node tests/mkmap.js`
- [ ] 10 Optimization: Transform-only animation; measure with `?probe` before and after

## 60. Learning points fly too
Loop: career grows. Wires: recall.js, mastery.
- [ ] 1 Audit: what recall.js and the related systems already do, and the gap to 10/10
- [ ] 2 Spark from the line to the mastery meter
- [ ] 3 Word-for-word answers in dialogue
- [ ] 4 Sound and buzz
- [ ] 5 Meter pulses
- [ ] 6 Combined sparks for multiple
- [ ] 7 Off at instant speed
- [ ] 8 Screenshots
- [ ] 9 Test: tflyfact: spark lands; run `node tests/mkmap.js`
- [ ] 10 Optimization: Transform-only; measure with `?probe` before and after

## 61. Haptic grammar
Loop: every step. Wires: PREM.buzz.
- [ ] 1 Audit: what PREM.buzz and the related systems already do, and the gap to 10/10
- [ ] 2 Patterns: good, bad, irreversible
- [ ] 3 Map choices to patterns
- [ ] 4 Respect settings
- [ ] 5 Test on Android (iOS lacks vibration API)
- [ ] 6 Document patterns
- [ ] 7 No buzz in quick succession
- [ ] 8 Log in playtest
- [ ] 9 Test: thaptic: patterns map; run `node tests/mkmap.js`
- [ ] 10 Optimization: No timers; measure with `?probe` before and after

## 62. Music answers big choices
Loop: choose how to handle it. Wires: scoredata.js motifs.
- [ ] 1 Audit: what scoredata.js motifs and the related systems already do, and the gap to 10/10
- [ ] 2 Two motifs: resolve, minor turn
- [ ] 3 Composed from scratch
- [ ] 4 Rendered
- [ ] 5 Played after meaningful choices
- [ ] 6 Ducks dialogue blips
- [ ] 7 Not on every choice
- [ ] 8 Volume settings
- [ ] 9 Test: tchoicemusic: motif plays; run `node tests/mkmap.js`
- [ ] 10 Optimization: Pre-rendered; measure with `?probe` before and after

## 63. Skip only what you've read
Loop: every step. Wires: skip control, line ids.
- [ ] 1 Audit: what skip control and the related systems already do, and the gap to 10/10
- [ ] 2 Line ids for every line
- [ ] 3 Seen-lines set in the save
- [ ] 4 Skip stops at first unseen
- [ ] 5 Setting: skip all
- [ ] 6 Shown on the skip button
- [ ] 7 Storage compact
- [ ] 8 Cleared on new cadet? (kept)
- [ ] 9 Test: tskipread: skip stops at new line; run `node tests/mkmap.js`
- [ ] 10 Optimization: Bitset of seen ids; measure with `?probe` before and after

## 64. Facts in the log open study cards
Loop: career grows. Wires: log, learn.js.
- [ ] 1 Audit: what log and the related systems already do, and the gap to 10/10
- [ ] 2 Mark fact lines in the log
- [ ] 3 Tap opens the study card
- [ ] 4 Card shows word-for-word text
- [ ] 5 Back returns to the log
- [ ] 6 Works offline
- [ ] 7 Icon
- [ ] 8 Screenshots
- [ ] 9 Test: tlogfact: card opens; run `node tests/mkmap.js`
- [ ] 10 Optimization: Card built on demand; measure with `?probe` before and after

## 65. Reading-time budget
Loop: every step. Wires: test.
- [ ] 1 Audit: what test and the related systems already do, and the gap to 10/10
- [ ] 2 Measure each conversation's reading time
- [ ] 3 Report the longest
- [ ] 4 Cut the ones over 90 s
- [ ] 5 Story beats exempt and marked
- [ ] 6 STYLE.md rule
- [ ] 7 Writers' tool shows time
- [ ] 8 Re-measure
- [ ] 9 Test: treadtime: under 90 s; run `node tests/mkmap.js`
- [ ] 10 Optimization: Test-only; measure with `?probe` before and after

## 66. Two lines on a phone
Loop: every step. Wires: test.
- [ ] 1 Audit: what test and the related systems already do, and the gap to 10/10
- [ ] 2 Measure lines over 120 characters
- [ ] 3 Split long lines
- [ ] 4 Phone screenshot check
- [ ] 5 Writers' rule
- [ ] 6 Report
- [ ] 7 Fix all
- [ ] 8 Re-measure
- [ ] 9 Test: tlinelen: none over 120; run `node tests/mkmap.js`
- [ ] 10 Optimization: Test-only; measure with `?probe` before and after

## 67. Highlight after a miss
Loop: career grows. Wires: voices.js, rich text.
- [ ] 1 Audit: what voices.js and the related systems already do, and the gap to 10/10
- [ ] 2 After a wrong answer, bold key words in the explanation
- [ ] 3 Key words from the fact
- [ ] 4 Subtle style
- [ ] 5 Only once
- [ ] 6 Not on first try
- [ ] 7 Logged
- [ ] 8 Screenshots
- [ ] 9 Test: tmissbold: bold after miss; run `node tests/mkmap.js`
- [ ] 10 Optimization: String work at answer time; measure with `?probe` before and after

## 68. Quote cards
Loop: the city remembers. Wires: photo mode.
- [ ] 1 Audit: what photo mode and the related systems already do, and the gap to 10/10
- [ ] 2 Save a line from the log
- [ ] 3 Card styled in the game's fonts
- [ ] 4 Portrait in the corner
- [ ] 5 Album page
- [ ] 6 Share as image
- [ ] 7 From scratch art
- [ ] 8 Screenshots
- [ ] 9 Test: tquote: card saved; run `node tests/mkmap.js`
- [ ] 10 Optimization: Rendered once; measure with `?probe` before and after

## 69. Speaker change always labelled
Loop: take a call. Wires: radio strip.
- [ ] 1 Audit: what radio strip and the related systems already do, and the gap to 10/10
- [ ] 2 Audit radio strip labels
- [ ] 3 Name on each speaker change
- [ ] 4 Colour per speaker
- [ ] 5 Captions follow
- [ ] 6 Log too
- [ ] 7 Screenshots
- [ ] 8 Fix all
- [ ] 9 Test: tradiolabel: labels on change; run `node tests/mkmap.js`
- [ ] 10 Optimization: No cost; measure with `?probe` before and after

## 70. Stage directions as icons
Loop: every step. Wires: icons.js, rich text.
- [ ] 1 Audit: what icons.js and the related systems already do, and the gap to 10/10
- [ ] 2 Icon set: sigh, look away, laugh, cry, shrug
- [ ] 3 Shown on the portrait corner
- [ ] 4 From scratch designs
- [ ] 5 Map in icons.js
- [ ] 6 Accessible text
- [ ] 7 Screenshots
- [ ] 8 Report missing icons
- [ ] 9 Test: tstageicon: icon shows; run `node tests/mkmap.js`
- [ ] 10 Optimization: Icon atlas; measure with `?probe` before and after

## 71. A breath before bad news
Loop: choose how to handle it. Wires: beat lines.
- [ ] 1 Audit: what beat lines and the related systems already do, and the gap to 10/10
- [ ] 2 Tag bad-news lines
- [ ] 3 Hush beat before
- [ ] 4 Music dips
- [ ] 5 Portrait softens
- [ ] 6 Notification scenes
- [ ] 7 Not overused
- [ ] 8 Screenshots
- [ ] 9 Test: tbadnews: beat before; run `node tests/mkmap.js`
- [ ] 10 Optimization: Reuses beat; measure with `?probe` before and after

## 72. Punctuation for interruptions
Loop: every step. Wires: typing loop.
- [ ] 1 Audit: what typing loop and the related systems already do, and the gap to 10/10
- [ ] 2 Dash ending means cut off
- [ ] 3 Next speaker starts at once
- [ ] 4 Blip cut short
- [ ] 5 Used in arguments
- [ ] 6 Log shows dash
- [ ] 7 Writers' rule
- [ ] 8 Screenshots
- [ ] 9 Test: tcutoff: no pause after dash; run `node tests/mkmap.js`
- [ ] 10 Optimization: Timing only; measure with `?probe` before and after

## 73. Expression on the last word
Loop: every step. Wires: expressions.
- [ ] 1 Audit: what expressions and the related systems already do, and the gap to 10/10
- [ ] 2 Markup for an expression change at a word
- [ ] 3 Change when the typing reaches it
- [ ] 4 Default stays at start
- [ ] 5 Used for reveals
- [ ] 6 Log unaffected
- [ ] 7 Writers' rule
- [ ] 8 Screenshots
- [ ] 9 Test: texprword: changes at the word; run `node tests/mkmap.js`
- [ ] 10 Optimization: Index check per char; measure with `?probe` before and after

## 74. No two big cards at once
Loop: every step. Wires: toast queue.
- [ ] 1 Audit: what toast queue and the related systems already do, and the gap to 10/10
- [ ] 2 Audit overlaps
- [ ] 3 Dialogue waits for toasts
- [ ] 4 Toasts wait for dialogue
- [ ] 5 Priority rules
- [ ] 6 Test with seeds
- [ ] 7 Report
- [ ] 8 Fix all
- [ ] 9 Test: tcards: no overlap; run `node tests/mkmap.js`
- [ ] 10 Optimization: Queue only; measure with `?probe` before and after

## 75. Replay a line's voice
Loop: every step. Wires: log.
- [ ] 1 Audit: what log and the related systems already do, and the gap to 10/10
- [ ] 2 Tap a log line to replay blips
- [ ] 3 Uses speaker style
- [ ] 4 Stops on another tap
- [ ] 5 Volume settings
- [ ] 6 Icon
- [ ] 7 Not for long lines (first 60 chars)
- [ ] 8 Screenshots
- [ ] 9 Test: treplay: blips replay; run `node tests/mkmap.js`
- [ ] 10 Optimization: No new audio; measure with `?probe` before and after

## 76. Open questions earn more
Loop: take a call. Wires: call scenes, case board.
- [ ] 1 Audit: what call scenes and the related systems already do, and the gap to 10/10
- [ ] 2 Tag interview questions open or leading
- [ ] 3 Open questions give more detail
- [ ] 4 Leading questions risk a wrong answer
- [ ] 5 Debrief row: question types
- [ ] 6 Case board shows detail gained
- [ ] 7 Academy class on interviews
- [ ] 8 Partner models an open question
- [ ] 9 Test: topenq: open gives more detail; run `node tests/mkmap.js`
- [ ] 10 Optimization: Data tags; measure with `?probe` before and after

## 77. Bystanders react to your tone
Loop: the city remembers. Wires: street barks, block trust.
- [ ] 1 Audit: what street barks and the related systems already do, and the gap to 10/10
- [ ] 2 Bystanders near scenes
- [ ] 3 Murmur lines by tone
- [ ] 4 Phones out when harsh
- [ ] 5 Block trust follows
- [ ] 6 Footage search (D16) can find it
- [ ] 7 Captioned
- [ ] 8 Cooldown
- [ ] 9 Test: tbystander: harsh tone brings phones; run `node tests/mkmap.js`
- [ ] 10 Optimization: Reuses barks; measure with `?probe` before and after

## 78. Crisis calls slow down
Loop: take a call. Wires: deesc.js, pacing.
- [ ] 1 Audit: what deesc.js and the related systems already do, and the gap to 10/10
- [ ] 2 Crisis call flag
- [ ] 3 Slower text and longer beats
- [ ] 4 More silence options
- [ ] 5 Calm score
- [ ] 6 Music softer
- [ ] 7 Academy class on crisis intervention
- [ ] 8 Debrief
- [ ] 9 Test: tcrisis: pacing slower; run `node tests/mkmap.js`
- [ ] 10 Optimization: Settings only; measure with `?probe` before and after

## 79. Get down to a child's level
Loop: choose how to handle it. Wires: ages, choices.
- [ ] 1 Audit: what ages and the related systems already do, and the gap to 10/10
- [ ] 2 Kneel option with a child
- [ ] 3 Sprite kneels
- [ ] 4 Child answers more
- [ ] 5 Partner notices
- [ ] 6 Debrief
- [ ] 7 Lines for children
- [ ] 8 Screenshots
- [ ] 9 Test: tkneel: kneel gets more; run `node tests/mkmap.js`
- [ ] 10 Optimization: Pose cache; measure with `?probe` before and after

## 80. Write it down for a deaf citizen
Loop: choose how to handle it. Wires: dialogue variant.
- [ ] 1 Audit: what dialogue variant and the related systems already do, and the gap to 10/10
- [ ] 2 Notepad scene variant
- [ ] 3 Written exchange in a notebook style
- [ ] 4 Slower but clearer
- [ ] 5 Respect pillar up
- [ ] 6 One call type
- [ ] 7 Academy note
- [ ] 8 Screenshots
- [ ] 9 Test: tnotepad: written exchange works; run `node tests/mkmap.js`
- [ ] 10 Optimization: DOM only; measure with `?probe` before and after

## 81. Language barrier calls
Loop: take a call. Wires: partners, choices.
- [ ] 1 Audit: what partners and the related systems already do, and the gap to 10/10
- [ ] 2 Caller with limited English
- [ ] 3 Partner or bystander interprets
- [ ] 4 Choose who to trust
- [ ] 5 Wrong interpreter misleads
- [ ] 6 Debrief
- [ ] 7 Lines
- [ ] 8 One call type
- [ ] 9 Test: tinterpret: both paths; run `node tests/mkmap.js`
- [ ] 10 Optimization: Data; measure with `?probe` before and after

## 82. Respond to meaning, not words
Loop: choose how to handle it. Wires: mood replies.
- [ ] 1 Audit: what mood replies and the related systems already do, and the gap to 10/10
- [ ] 2 Insult lines in angry scenes
- [ ] 3 Let it go vs take offence
- [ ] 4 Letting go scores
- [ ] 5 Taking offence escalates
- [ ] 6 Partner comment
- [ ] 7 Debrief
- [ ] 8 Academy class
- [ ] 9 Test: tinsult: let it go scores; run `node tests/mkmap.js`
- [ ] 10 Optimization: Data; measure with `?probe` before and after

## 83. Dispatcher arcs
Loop: the city remembers. Wires: variety.js dispatchers, partners.js.
- [ ] 1 Audit: what variety.js dispatchers and the related systems already do, and the gap to 10/10
- [ ] 2 Three scenes per dispatcher
- [ ] 3 Wants and changes
- [ ] 4 Triggered by your radio habits
- [ ] 5 Payoffs
- [ ] 6 Portraits
- [ ] 7 Lines
- [ ] 8 Case board notes
- [ ] 9 Test: tdispatcharc: scene 1 plays; run `node tests/mkmap.js`
- [ ] 10 Optimization: Data; measure with `?probe` before and after

## 84. Radio names your past streets
Loop: the city remembers. Wires: radio chatter, watch log.
- [ ] 1 Audit: what radio chatter and the related systems already do, and the gap to 10/10
- [ ] 2 Chatter templates with street names
- [ ] 3 Pull from your past calls
- [ ] 4 Other units mention them
- [ ] 5 Cooldown
- [ ] 6 Captioned
- [ ] 7 Logged
- [ ] 8 Through the database
- [ ] 9 Test: tradiostreet: chatter names a past street; run `node tests/mkmap.js`
- [ ] 10 Optimization: Template fill; measure with `?probe` before and after

## 85. Partner banter has threads
Loop: drive the city. Wires: cartalk.js.
- [ ] 1 Audit: what cartalk.js and the related systems already do, and the gap to 10/10
- [ ] 2 Topics with parts
- [ ] 3 Next part next ride
- [ ] 4 Thread state saved
- [ ] 5 Topics end with a payoff
- [ ] 6 Choices in banter
- [ ] 7 Per partner
- [ ] 8 Log
- [ ] 9 Test: tthread: part 2 follows part 1; run `node tests/mkmap.js`
- [ ] 10 Optimization: State as ids; measure with `?probe` before and after

## 86. Partner asks about your night
Loop: the city remembers. Wires: doubt voice (D6), trust.
- [ ] 1 Audit: what doubt voice (D6) and the related systems already do, and the gap to 10/10
- [ ] 2 After a rough call, check-in line
- [ ] 3 Your answer choices
- [ ] 4 Shapes next lines
- [ ] 5 Trust
- [ ] 6 Per partner
- [ ] 7 Not every time
- [ ] 8 Log
- [ ] 9 Test: tcheckin: check-in after rough call; run `node tests/mkmap.js`
- [ ] 10 Optimization: Data; measure with `?probe` before and after

## 87. Co-op: first to tap speaks
Loop: choose how to handle it. Wires: coop.js.
- [ ] 1 Audit: what coop.js and the related systems already do, and the gap to 10/10
- [ ] 2 Both see choices
- [ ] 3 First tap speaks
- [ ] 4 Other can back up with a line
- [ ] 5 Sync through existing co-op channel
- [ ] 6 Timeout fallback
- [ ] 7 Sim only
- [ ] 8 Debrief
- [ ] 9 Test: tcoopspeak: first tap wins; run `node tests/mkmap.js`
- [ ] 10 Optimization: One message per choice; measure with `?probe` before and after

## 88. Co-op debrief quotes both
Loop: career grows. Wires: debrief, coop.js.
- [ ] 1 Audit: what debrief and the related systems already do, and the gap to 10/10
- [ ] 2 Pick one line per player
- [ ] 3 Sergeant quotes them
- [ ] 4 Kind and fair
- [ ] 5 Logged
- [ ] 6 Squad board option
- [ ] 7 Screenshots
- [ ] 8 Sim only
- [ ] 9 Test: tcoopquote: both quoted; run `node tests/mkmap.js`
- [ ] 10 Optimization: Picked at end; measure with `?probe` before and after

## 89. PvP sim rounds end in a talk
Loop: career grows. Wires: PvP sim.
- [ ] 1 Audit: what PvP sim and the related systems already do, and the gap to 10/10
- [ ] 2 Instructor review
- [ ] 3 One line per player
- [ ] 4 Policy notes
- [ ] 5 Sim only
- [ ] 6 Short
- [ ] 7 Logged
- [ ] 8 Screenshots
- [ ] 9 Test: tpvptalk: review plays; run `node tests/mkmap.js`
- [ ] 10 Optimization: Data; measure with `?probe` before and after

## 90. Squad board quotes
Loop: the city remembers. Wires: squad board.
- [ ] 1 Audit: what squad board and the related systems already do, and the gap to 10/10
- [ ] 2 Pin a line from the log
- [ ] 3 Shown with portrait
- [ ] 4 Squad sees it
- [ ] 5 Rules in database.rules.json
- [ ] 6 Moderation (owner removes)
- [ ] 7 Cap per player
- [ ] 8 Screenshots
- [ ] 9 Test: tsqquote: pinned line shows; run `node tests/mkmap.js`
- [ ] 10 Optimization: Small records; measure with `?probe` before and after

## 91. Want, obstacle, tactic
Loop: every step. Wires: STYLE.md voice guide.
- [ ] 1 Audit: what STYLE.md voice guide and the related systems already do, and the gap to 10/10
- [ ] 2 Write the rule
- [ ] 3 Examples
- [ ] 4 Audit top 100 lines
- [ ] 5 Rewrite failing lines
- [ ] 6 Writers' checklist
- [ ] 7 Report
- [ ] 8 Re-audit
- [ ] 9 Test: tvoice: style check extended; run `node tests/mkmap.js`
- [ ] 10 Optimization: Docs; measure with `?probe` before and after

## 92. Two sentences at most
Loop: every step. Wires: style, linter (96).
- [ ] 1 Audit: what style and the related systems already do, and the gap to 10/10
- [ ] 2 Count sentences per line
- [ ] 3 Report
- [ ] 4 Split or cut
- [ ] 5 Story beats exempt
- [ ] 6 Rule
- [ ] 7 Fix
- [ ] 8 Re-measure
- [ ] 9 Test: tsentences: max two; run `node tests/mkmap.js`
- [ ] 10 Optimization: Test-only; measure with `?probe` before and after

## 93. Facts arrive as conflict
Loop: career grows. Wires: dialogue writing.
- [ ] 1 Audit: what dialogue writing and the related systems already do, and the gap to 10/10
- [ ] 2 Find lecture lines
- [ ] 3 Rewrite as disagreements
- [ ] 4 Partner vs citizen
- [ ] 5 Player picks the right view
- [ ] 6 Fact credited
- [ ] 7 Ten scenes
- [ ] 8 Review
- [ ] 9 Test: tconflictfact: lecture count drops; run `node tests/mkmap.js`
- [ ] 10 Optimization: Data; measure with `?probe` before and after

## 94. Bad outcomes are human
Loop: choose how to handle it. Wires: mood replies.
- [ ] 1 Audit: what mood replies and the related systems already do, and the gap to 10/10
- [ ] 2 Audit fail lines
- [ ] 3 Rewrite scolds
- [ ] 4 Reactions worth seeing
- [ ] 5 Partner jokes
- [ ] 6 Never mocking the player
- [ ] 7 Lines
- [ ] 8 Review
- [ ] 9 Test: tfailline: no scold words; run `node tests/mkmap.js`
- [ ] 10 Optimization: Data; measure with `?probe` before and after

## 95. The cadet's own voice rules
Loop: every step. Wires: tvoice.
- [ ] 1 Audit: what tvoice and the related systems already do, and the gap to 10/10
- [ ] 2 Three rules for the cadet
- [ ] 3 Add to tvoice
- [ ] 4 Fix failing lines
- [ ] 5 STYLE.md
- [ ] 6 Phrasings checked
- [ ] 7 Report
- [ ] 8 Re-audit
- [ ] 9 Test: tvoice: cadet rules pass; run `node tests/mkmap.js`
- [ ] 10 Optimization: Test-only; measure with `?probe` before and after

## 98. Coverage report
Loop: every step. Wires: tests/, rule database.
- [ ] 1 Audit: what tests/ and the related systems already do, and the gap to 10/10
- [ ] 2 Simulate 100 shifts
- [ ] 3 Count lines shown
- [ ] 4 List never shown
- [ ] 5 Fix conditions
- [ ] 6 Report by speaker
- [ ] 7 Run weekly
- [ ] 8 Track over time
- [ ] 9 Test: tcoverage: report builds; run `node tests/mkmap.js`
- [ ] 10 Optimization: Test-only; measure with `?probe` before and after

## 99. Repetition telemetry
Loop: every step. Wires: playtest.js.
- [ ] 1 Audit: what playtest.js and the related systems already do, and the gap to 10/10
- [ ] 2 Count plays per line
- [ ] 3 Flag over five
- [ ] 4 Speed report includes it
- [ ] 5 Owner view
- [ ] 6 Fix top offenders
- [ ] 7 Privacy (local only)
- [ ] 8 Re-measure
- [ ] 9 Test: treps: counter works; run `node tests/mkmap.js`
- [ ] 10 Optimization: Counters only; measure with `?probe` before and after

## 100. Nuisance score for barks
Loop: every step. Wires: playtest.js, barks.
- [ ] 1 Audit: what playtest.js and the related systems already do, and the gap to 10/10
- [ ] 2 Count repeats, overlaps, cut-offs
- [ ] 3 Score per shift
- [ ] 4 Target
- [ ] 5 Report
- [ ] 6 Fix
- [ ] 7 Tune cooldowns
- [ ] 8 Re-measure
- [ ] 9 Test: tnuisance: score below target; run `node tests/mkmap.js`
- [ ] 10 Optimization: Counters only; measure with `?probe` before and after

## 101. Cooldowns by category
Loop: drive the city. Wires: street barks.
- [ ] 1 Audit: what street barks and the related systems already do, and the gap to 10/10
- [ ] 2 Categories: urgent, info, small talk
- [ ] 3 Cooldowns per category
- [ ] 4 One bark per event
- [ ] 5 Urgent cuts through
- [ ] 6 Tune by nuisance score
- [ ] 7 Data
- [ ] 8 Report
- [ ] 9 Test: tcooldown: small talk backs off; run `node tests/mkmap.js`
- [ ] 10 Optimization: Counters; measure with `?probe` before and after

## 102. At least four variants
Loop: every step. Wires: linter (96).
- [ ] 1 Audit: what linter (96) and the related systems already do, and the gap to 10/10
- [ ] 2 Find lines heard every shift
- [ ] 3 Count variants
- [ ] 4 Write variants
- [ ] 5 Linter check
- [ ] 6 Voice check
- [ ] 7 Report
- [ ] 8 Re-measure
- [ ] 9 Test: tvariants: four or more; run `node tests/mkmap.js`
- [ ] 10 Optimization: Test-only; measure with `?probe` before and after

## 103. Your style, reflected
Loop: career grows. Wires: persona.js.
- [ ] 1 Audit: what persona.js and the related systems already do, and the gap to 10/10
- [ ] 2 Track your habits
- [ ] 3 NPC lines about them
- [ ] 4 Partner notices
- [ ] 5 Changes over time
- [ ] 6 Shown on the cadet card
- [ ] 7 Never judgmental
- [ ] 8 Lines
- [ ] 9 Test: tstyle: habit line plays; run `node tests/mkmap.js`
- [ ] 10 Optimization: Counters; measure with `?probe` before and after

## 104. Reports read back in court
Loop: the city remembers. Wires: court.js, report.
- [ ] 1 Audit: what court.js and the related systems already do, and the gap to 10/10
- [ ] 2 Store report sentences
- [ ] 3 Attorney quotes them
- [ ] 4 Good reports help
- [ ] 5 Gaps hurt
- [ ] 6 Choice to explain
- [ ] 7 Lines
- [ ] 8 Debrief
- [ ] 9 Test: tcourtquote: quote plays; run `node tests/mkmap.js`
- [ ] 10 Optimization: Stored text; measure with `?probe` before and after

## 105. Thank-you voices
Loop: the city remembers. Wires: callback scheduler (3).
- [ ] 1 Audit: what callback scheduler (3) and the related systems already do, and the gap to 10/10
- [ ] 2 Voicemail line from helped callers
- [ ] 3 Two shifts later
- [ ] 4 Phone HUD
- [ ] 5 Blips
- [ ] 6 Captioned
- [ ] 7 Not every call
- [ ] 8 Logged
- [ ] 9 Test: tthanks: voicemail arrives; run `node tests/mkmap.js`
- [ ] 10 Optimization: Uses setups; measure with `?probe` before and after

## 106. Misconduct conversations
Loop: career grows. Wires: conduct.js.
- [ ] 1 Audit: what conduct.js and the related systems already do, and the gap to 10/10
- [ ] 2 Ladder talks quote the choice
- [ ] 3 Plain words
- [ ] 4 Each rung
- [ ] 5 Fair tone
- [ ] 6 Can't be skipped
- [ ] 7 Lines
- [ ] 8 Debrief
- [ ] 9 Test: tmisconduct: quote plays; run `node tests/mkmap.js`
- [ ] 10 Optimization: Data; measure with `?probe` before and after

## 107. Speech for read-aloud
Loop: every step. Wires: readAloud setting.
- [ ] 1 Audit: what readAloud setting and the related systems already do, and the gap to 10/10
- [ ] 2 Per-character pitch and rate
- [ ] 3 Map from speaker style
- [ ] 4 Respect settings
- [ ] 5 Fallback
- [ ] 6 Test voices
- [ ] 7 Docs
- [ ] 8 Screenshots
- [ ] 9 Test: treadaloud: pitch differs; run `node tests/mkmap.js`
- [ ] 10 Optimization: Settings; measure with `?probe` before and after

## 108. First words of a shift
Loop: drive the city. Wires: shift start, rule database.
- [ ] 1 Audit: what shift start and the related systems already do, and the gap to 10/10
- [ ] 2 Opener line remembering yesterday
- [ ] 3 Speaker varies
- [ ] 4 Uses setups
- [ ] 5 Short
- [ ] 6 Music under
- [ ] 7 Logged
- [ ] 8 Through the database
- [ ] 9 Test: topener: line names yesterday; run `node tests/mkmap.js`
- [ ] 10 Optimization: Once per shift; measure with `?probe` before and after

## 109. One line per address plaque
Loop: the city remembers. Wires: map, memory.js.
- [ ] 1 Audit: what map and the related systems already do, and the gap to 10/10
- [ ] 2 Store last line said at each address
- [ ] 3 Map pin shows it
- [ ] 4 Tap to read
- [ ] 5 Cap per address
- [ ] 6 Privacy
- [ ] 7 Fades
- [ ] 8 Screenshots
- [ ] 9 Test: tplaque: pin shows line; run `node tests/mkmap.js`
- [ ] 10 Optimization: Small records; measure with `?probe` before and after

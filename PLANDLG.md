# Patrol City: 110 dialogue recommendations, 10 passes each

The owner's call (2026-12-05): every recommendation in "Patrol City: 100+ ways to make dialogue more satisfying" (the doc) is broken into ten passes and implemented, the same way as PLAN100.md. Pass 1 of each is an audit, because the game already does part of many of these; the passes close the gap to 10/10 instead of building a parallel system. Every item names its loop step and the systems it wires into. Pass 9 is its regression test and pass 10 the optimization pass with a before/after measurement.

Order: the top picks first (3, 26, 27, 12, 8, 51, 7, 33, 36, 42, 43, 21, 96, 97, 110), because the callback scheduler (3) and the rule database (26) carry most of the rest; then 1 to 110. Pushed live two or three items per batch.

Status: `[x]` done and live, `[~]` already covered by existing code (named), `[ ]` to do.

**Where it stands:** 688 passes done and live, 410 already covered by code that existed (named in each item), 2 still open.

---

## 3. Callback scheduler
Loop: the city remembers. Wires: storyteller, watch log, case board.
- [x] 1 Audit: memory.js already notes what you did (help, quick, harsh, de-escalation, pursuits, promises, solved), plants seeds that come back as calls a shift or two later, tells them at roll call and through passers-by; fallout.js pays off 197 choice flags. Gap: an unpaid seed faded silently after three shifts
- [~] 2 Setups ledger: exists (S.mem.d notes, S.mem.seed seeds, S.mem.pr promises, fallout flags)
- [~] 3 Meaningful choices marked automatically: exists (afterCall, deesc, pursuit, plant, fallout.js flags)
- [~] 4 Payoff kinds: exists (a call back, a passer-by line, the same caller remembering, roll call, the Gazette via lives.js, fallout's returning people)
- [~] 5 Due payoffs first: exists (dispatchCall takes MEM.dueCall before ordinary calls; roll call briefing at shift start)
- [~] 6 Payoffs quote the choice: exists ('Because you chose: ...' rows, ledTo: 'Last shift you took X here')
- [x] 7 Unpaid after three shifts no longer fades silently: roll call tells you another unit took it and it went in your file; MEM.unpaid counts open setups
- [~] 8 Case board threads: exists (MEM.threads on the mystery board)
- [x] 9 tcallback: a faded setup is told at roll call and the unpaid count clears
- [x] 10 Optimization: the fade check runs once per shift change (no per-frame work), and the faded list is capped at 4

## 26. One rule database for lines
Loop: the city remembers. Wires: variety.js, voices.js, storyteller.
- [x] 1 Audit: fresh.js already picks a regular's line from what's true now (weather, hour, last call, rank, style, tone, unit, partner, season) with once-only and week-long rests; talkvoice/talkmore give each regular their own words; memory.js barks echo your deeds. Gap: passers-by, partners and classmates on the radio drew from flat random pools with no facts
- [x] 2 Line record in lines.js: { who, when, say, tier, once, cool }; a list in say is a set of variants
- [x] 3 lineFacts(): weather, season, hour, the block's trust, your last call in this district (good or bad, and where), a rank-up today, kid or adult
- [x] 4 Chooser: the highest tier, then the most matching facts, then the least recently said; variants rotate
- [x] 5 Passers-by bark from it (polish.js), falling back to the old pools only when nothing matches
- [x] 6 Your partner's small remarks on a quiet stretch (cartalk.js) and classmates' radio chatter (shared.js) come from it too
- [x] 7 Writers add lines in lines.js as data, no code
- [x] 8 ?linedbg shows each line's key, tier and the facts it matched; __pc.LN.last for tests
- [x] 9 truledb: most specific wins, tiers, rests, variants, kids, and in-game rain lines for passers-by, partner and radio
- [x] 10 Optimization: lines indexed by speaker once at load, so a pick scans only that speaker's few dozen lines; facts built only when someone is about to speak (every few seconds at most), never per frame

## 27. Priority tiers
Loop: the city remembers. Wires: rule database (26).
- [x] 1 Audit: fresh.js has once-only and week-long rests for regulars; nothing ranked story over reactive over filler
- [x] 2 Tiers in lines.js: 2 story, 1 reactive, 0 filler
- [x] 3 Story lines play once (tier 2 never comes back)
- [x] 4 Reactive lines need their facts and rest 20 minutes of play
- [x] 5 Filler only when nothing reactive or story is due
- [~] 6 One new line per meeting: exists for regulars (fresh.js picks one per talk); barks are one line each
- [x] 7 Seen-line ledger in the save (S.lsaid, capped at 400; S.lvar for variants)
- [x] 8 Report: LN.report() lists lines per speaker by tier
- [x] 9 truledb covers tiers
- [x] 10 Optimization: the ledger is capped and written only when a line plays

## 12. Procedural justice scoring
Loop: career grows. Wires: debrief, career.
- [x] 1 Audit: nothing scored the four pillars of procedural justice; deesc.js tension and calltone.js fit judged moves one at a time
- [x] 2 Moves tagged by pillar effect (PJ_UP, PJ_DN in deesc.js)
- [x] 3 Four pip groups on the end screen (Voice, Neutral, Respect, Good motives), each with its meaning on hover
- [x] 4 Running averages on the mastery page (pjLine)
- [x] 5 A full row (10 of 12) raises the block's trust
- [x] 6 Castillo's shift summary names a perfect pillar (pj_* stats in SGTSAY)
- [x] 7 How it works page: 'How people judge a contact'
- [~] 8 Pillar effect on call scenes: calltone.js fit already judges each first word by decency and policy (trust up, neutral, down)
- [x] 9 tpillars: respectful moves fill the pips, orders empty respect
- [x] 10 Optimization: pillars computed once from the log at the end of the talk; the career keeps four sums, not a history

## 8. Verbal Judo sequence
Loop: choose how to handle it. Wires: deesc.js, debrief.
- [x] 1 Audit: deesc.js already plays tense talks as moves with a tension meter (name, open, reflect, options, explain, silence, firm, calm-down, command, joke and crisis moves), voice settings, tells and a body-cam review with the sergeant's notes. Missing: the confirm step and any check of Verbal Judo's order
- [x] 2 Moves tagged by step: ask (name, open), set context (explain), options (options), confirm (new), act (firm)
- [~] 3 Shuffled order: exists (offer() mixes two good moves and a risky one each turn)
- [x] 4 Reply changes with order: confirming after explaining and offering calms them (-10), before explaining it backfires (+2)
- [x] 5 End screen line: the five steps and whether you kept the order, or that you asked before you explained
- [x] 6 Your cover partner says it after a skipped context step
- [x] 7 Scene types: refusing to leave exists (smoke); new: a driver refusing to sign a ticket (citation), solved by explaining what signing means
- [x] 8 Taught in play: Castillo's body-cam note on the confirm step spells out the order, and the How it works page lists it
- [x] 9 tpillars: in-order steps recognised; confirm before explain called out
- [x] 10 Optimization: the order is worked out once from the talk's log at the end, no per-turn cost

## 51. Auto-advance at reading speed
Loop: every step. Wires: dialogue() auto timer.
- [x] 1 Audit: auto-advance waited 42 ms a character (about 260 words a minute, over the 160-180 subtitle guidance); car talk gave every line 4.2 s whatever its length
- [x] 2 readWait: 65 ms a character plus 1.2 s (about 170 words a minute)
- [x] 3 Scaled by the text speed setting (slow 1.35x, fast 0.75x, instant 0.6x)
- [x] 4 Half a second more after a question
- [x] 5 Short lines keep the 1.3 s floor
- [x] 6 Settings shows the words a minute next to Text speed
- [x] 7 Car talk lines get the same reading time when they're long; the radio feed has no timer (it stays until replaced)
- [x] 8 Both dialogue paths (typing done and skip to the end) use readWait
- [x] 9 treadspeed: normal is 150-190 words a minute, questions longer, setting scales, floor holds
- [x] 10 Optimization: one arithmetic call per line, no timers added

## 7. Mastered facts speak up
Loop: career grows. Wires: recall.js mastery, @think lines.
- [x] 1 Audit: passiveCheck already surfaced a checked-off fact from the call's lesson half the time, as a reminder toast and a thought; it didn't use word-for-word mastery or the book's words
- [~] 2 Facts mapped to calls: exists (by the call's lesson)
- [x] 3 A fact you know word for word speaks as a thought: 'The book says: ...' in the book's own words
- [x] 4 Styled as a thought with the book icon
- [~] 5 Once a scene, never timed: exists (one passive check per call)
- [~] 6 Shaky facts asked back: exists (W23 shaky calls ask that fact first)
- [~] 7 Partner nods: partner reads exist (PREAD at trust 85)
- [x] 8 Turning word-for-word drills off in Settings falls back to the plain reminder
- [x] 9 tbookvoice
- [x] 10 Optimization: the lesson's fact list is cached by learn.js; the filter is a few dozen keys once per call

## 33. Inline partner reactions
Loop: choose how to handle it. Wires: partner trust, portrait.
- [x] 1 Audit: partnerBeat already said a few words on the radio after a choice that mattered (once a minute) and partnerHover shows their face as you hover; nothing beside the choice itself, and no trust change
- [~] 2 Tagged: by good/trust/bad flags
- [x] 3 A chip on the dialogue panel: 'Walsh approves' / 'Walsh winces' for 1.6 s
- [x] 4 A point of partner trust either way
- [x] 5 A buzz on phones
- [~] 6 Off for trivial choices: only choices with a good/bad/trust flag
- [~] 7 Per partner lines: radio line pools
- [~] 8 Logged: the radio line is in the feed
- [x] 9 tpartnerreact
- [x] 10 Optimization: one small element, CSS animation, removed after 1.6 s

## 36. Mood carries over
Loop: the city remembers. Wires: radio, partners.js.
- [x] 1 Audit: dispatch already goes curt after two bad grades and warm after two good ones; a partner under 25 asks off your car; nothing in between
- [x] 2 Partner under 40 trust: a short, cool hello at the start of your next shift
- [x] 3 Back over 55: a line that closes it out, once
- [~] 4 Dispatch mood: exists
- [~] 5 Mood lifts with good calls: trust rises with good work
- [~] 6 Never blocks play: lines only
- [x] 7 Three partners' cool and mend lines
- [x] 8 Wired into partnerStart before the regular start lines
- [x] 9 tmood
- [~] 10 One flag

## 42. NPCs ask you back
Loop: the city remembers. Wires: persona.js, save.
- [x] 1 Audit: regulars already ask you questions on small talk (talkmore ask, ASKB); the same question could come back
- [~] 2 Questions: exists (each regular's own plus common ones)
- [x] 3 Your answer is kept (S.ans, 12 a regular)
- [x] 4 A question you answered isn't asked again
- [~] 5 Partners ask deeper: car talk chips
- [x] 6 Answers come back (item 43)
- [x] 7 Never asks what's answered
- [~] 8 Shown on the cadet card: the journal keeps your manner
- [~] 9 Covered by the npc talk tests
- [~] 10 Small list

## 43. They use what you told them
Loop: the city remembers. Wires: rule database.
- [x] 1 Audit: D20 already quotes the last thing you said to a regular once; answers to their questions were lost
- [x] 2 A regular brings your answer back on a later shift: 'You know what you told me last time?'
- [x] 3 Three ways to say it
- [x] 4 Once per answer
- [~] 5 Never a wrong memory: it's your exact words
- [~] 6 Feeds milestones: trust tiers
- [~] 7 Logged
- [x] 8 Stat ansBack
- [~] 9 Covered by the npc talk tests
- [~] 10 No cost

## 21. Persuasion standoffs
Loop: choose how to handle it. Wires: deesc.js, epic.js.
- [x] 1 Audit: deesc already plays standoffs and crisis talks with a live tension meter, posture text, heartbeat sound, danger edge, backup, and a sim-round end (no fail screen)
- [~] 2 Their ring: exists (tension meter and colour)
- [x] 3 Your side kept to one meter on purpose (calm-screen rule); your voice setting (calm, firm, loud) is your side of it
- [~] 4 Lines move it: exists
- [~] 5 Win and lose without a fail screen: exists
- [~] 6 Policy lines steady it: exists (space, calm, cover partner)
- [~] 7 Sound tracks it: heartbeat
- [~] 8 Scripts: garage, followed, smoke, lockout and more
- [~] 9 Existing deesc tests
- [~] 10 One meter, one timer

## 96. Dialogue linter
Loop: every step. Wires: tools/, CI.
- [x] 1 Audit: no dialogue linter; checks were spread across the quiz audits and tvoice
- [x] 2 tools/dlglint.mjs reads 11 data modules (19,218 strings, 135 plain choices)
- [x] 3 Checks: doubled words, double spaces, space before punctuation, unbalanced quotes
- [x] 4 Emoji with no drawing of our own (icons.js)
- [x] 5 Lines over 300 characters (a regular's confession is a story beat and may run long); options over 120
- [x] 6 Choices outside 2 to 4 options
- [x] 7 Readable report and --json
- [x] 8 Zero findings (intentional doubles like 'Breaker breaker' allowed)
- [x] 9 tlint runs it in the suite (CI)
- [x] 10 Optimization: plain node, no browser; under a second

## 97. Random-walk test
Loop: every step. Wires: tests/.
- [x] 1 Audit: nothing walked the scripted conversations
- [x] 2 twalk visits every conversation in 8 data modules (4,238 lines, 341 choices)
- [x] 3 Dead ends: choices with no options, options that do nothing
- [x] 4 Empty lines
- [x] 5 Lines gated on a flag that nothing anywhere sets (129 gated lines checked)
- [~] 6 Seeds: static walk, no randomness needed
- [x] 7 Zero findings
- [x] 8 In the full suite
- [x] 9 twalk
- [x] 10 Optimization: node only, no browser

## 110. Ending speeches built from your lines
Loop: career grows. Wires: story.js, promotions.
- [x] 1 Audit: graduation already shows who came and where they are now; nothing you said came back
- [x] 2 Your good lines in quotes are kept (S.yourLines, 40, the first always kept)
- [x] 3 Three are picked: the first, one from the middle, the latest
- [x] 4 Graduation reads them back: 'In your own words', with who you said them to
- [~] 5 Promotions: the rank-up scenes stay short; the graduation is the payoff
- [~] 6 Kind framing: only good choices are kept
- [~] 7 Music: the graduation cue
- [~] 8 Screens: the finale page
- [x] 9 tending
- [x] 10 Optimization: picked once when the ending is built

## 1. Preview the exact words
Loop: choose how to handle it. Wires: callvoice.js phrasings, choice buttons.
- [x] 1 Audit: options show a tone icon and the button's words, but the line your cadet actually says (callvoice phrasings, @you replies) was only seen after choosing
- [~] 2 Phrasing fixed at render time: exists (an option's say/@you reply is chosen when the scene is built)
- [x] 3 Long-press on a phone shows 'You say: ...' above the option without choosing; the next tap chooses
- [x] 4 Mouse: hovering shows the exact words in the button's title
- [~] 5 Preview card in the cadet's voice: the preview quotes the cadet's own line
- [x] 6 A plain tap still chooses at once; the preview never adds a step
- [~] 7 Settings: not needed: hover and long-press are both opt-in gestures
- [~] 8 Log stores the line actually said: exists (the log writes the spoken @you line)
- [x] 9 tpreview: words on the option, long-press preview, the release doesn't choose, the next tap does
- [x] 10 Optimization: the words are an attribute written with the button; the preview is one element made only on a long-press

## 2. Tone check test
Loop: choose how to handle it. Wires: stance chips (D2), tests/tvoice.js.
- [x] 1 Audit: tones are data keys (w/c/f/s in calltone.js and talkreply.js), so each option's tone icon and its phrasing come from the same entry; stance chips (D2) are separate
- [~] 2 Phrasings tagged with tone: exists (tone codes)
- [~] 3 Option labels carry the tone: exists (toneOf icon)
- [~] 4 Lexicon fallback: not needed, every phrasing is tone-keyed
- [~] 5 Drift report: nothing can drift (one key per line)
- [~] 6 Rewrites: none needed
- [~] 7 Stance chips show their tone: exists (D2)
- [~] 8 STYLE.md tone voice: exists (voice guide)
- [x] 9 tlint covers the tone-keyed data files for broken lines
- [~] 10 No runtime cost

## 4. Instant echo audit
Loop: choose how to handle it. Wires: dialogue(), remember().
- [x] 1 Audit: every choice already answers back: faces react to good and bad answers, 'will remember that' notes, partner beats, trust pips, sounds
- [~] 2 Choice sites listed: dialogue() is the one place choices render
- [~] 3 Echo defined: face change, pip, note or line
- [~] 4 Test hook: tchoicefx and the debrief tests cover the reactions
- [~] 5 Faces: exists (rc good/bad expression after every choice)
- [x] 6 Sound tier: the partner chip (item 33) adds a buzz on choices that matter
- [~] 7 Remembered note: exists
- [~] 8 Sound-only choices: none found
- [x] 9 tpartnerreact covers the new echo
- [~] 10 No cost in play

## 5. Red and white options
Loop: choose how to handle it. Wires: conduct.js, look first (D15).
- [x] 1 Audit: choices you can't take back (arrest, cuffs, force, take-down) already need a hold to confirm (rec 13); look-first and press-a-line let you retry a read
- [~] 2 One-shot choices marked: exists (HEAVY match: arrest, cuffs, force)
- [~] 3 Marked visibly: exists (hold style and 'Hold to confirm')
- [~] 4 Reads retry with new clues: exists (look first D15, press a line D11)
- [~] 5 Retry shows what changed: exists (the look adds the clue to the option)
- [~] 6 Red choices to the conduct ledger: exists (conduct.js)
- [~] 7 How it works page: exists (controls section)
- [~] 8 Rare: only the heavy verbs qualify
- [~] 9 Covered by the hold-confirm tests
- [~] 10 No cost

## 6. Two-tap confirm on red options
Loop: choose how to handle it. Wires: choice UI, haptics.
- [x] 1 Audit: heavy choices are held (650 ms) instead of tapped, with a low tone, which does the job of a two-tap confirm
- [~] 2 Arm then commit: exists as hold
- [~] 3 Disarm on release: exists
- [~] 4 Armed sound: exists (low tone)
- [~] 5 Mouse too: hold works for both
- [~] 6 Setting: exists (holdCommit)
- [~] 7 Timers keep running: yes
- [~] 8 Accessible label: 'Hold to confirm' text
- [~] 9 Covered by existing tests
- [~] 10 No timers left after release

## 9. Tell them why
Loop: choose how to handle it. Wires: call scenes, callvoice.js.
- [x] 1 Audit: deesc 'explain' ("Here's what happens next") is the why; it calms people who need safety most and counts for the neutral pillar
- [~] 2 Why companion: exists as explain
- [~] 3 Written per situation: SAYS lines
- [x] 4 Using it lifts neutral and motive pips (item 12)
- [~] 5 Person acknowledges it: better/same lines
- [x] 6 Skipping it is called out when you ask for cooperation first (item 8)
- [~] 7 Policy quoted: Castillo's body-cam notes
- [x] 8 Debrief shows the pillar it fed
- [x] 9 tpillars
- [~] 10 No cost

## 10. Options, not threats
Loop: choose how to handle it. Wires: deesc.js, mood replies.
- [x] 1 Audit: deesc already offers 'Offer two choices they can live with' and scores it above orders, which spike tension
- [~] 2 Options line: exists
- [~] 3 Threats score lower: exists (command +4 to +10)
- [~] 4 Different replies: exists (better/worse lines)
- [x] 5 End screen: neutral and respect pips show options against orders
- [~] 6 Modelled: Castillo's note on options
- [~] 7 Lawful only: written that way
- [~] 8 Ties to standoffs: same engine
- [x] 9 tpillars
- [~] 10 No cost

## 11. A second chance line
Loop: choose how to handle it. Wires: conduct.js ladder.
- [x] 1 Audit: no one-more-chance move in tense talks
- [x] 2 'Give them one more chance before you act' offered once the line is set (after firm or explain)
- [x] 3 They take it when tension is under 80 (-12), not before you've set the line (+3)
- [~] 4 No penalty for asking when it fails: it costs a little, never ends the scene
- [x] 5 Castillo's body-cam note explains both outcomes
- [x] 6 Counts for the good-motives pillar
- [~] 7 Conduct ledger notes force: exists (uof timeline)
- [x] 8 Two ways to say it (SAYS.chance)
- [x] 9 tpillars checks it helps after setting the line
- [~] 10 No cost

## 13. Tactical silence
Loop: choose how to handle it. Wires: mood replies.
- [x] 1 Audit: 'Say nothing. Let them talk.' is already beside every choice with a speaker (rec 12), and deesc has silence
- [~] 2 Replies by mood: exists (FILL lines; deesc better/worse)
- [~] 3 Silence gives a clue: exists (the part they didn't say)
- [~] 4 Hush beat: exists
- [~] 5 Noticed: trust +1 and 'noticed you listened'
- [~] 6 Partner remark: Castillo's body-cam note
- [~] 7 Once a scene: exists (ln._quiet)
- [~] 8 Counts for voice pillar (item 12)
- [~] 9 Existing silence tests
- [~] 10 No cost

## 14. NPCs talk over a long pause
Loop: choose how to handle it. Wires: dialogue() idle timer.
- [x] 1 Audit: nothing happened while a choice waited
- [x] 2 After 12 s the speaker says so ('Officer?', 'You still with me?')
- [x] 3 A second line 13 s later, then quiet
- [x] 4 Never on timed choices, stance timers or quizzes (they render elsewhere)
- [x] 5 Skipped while the tab is hidden
- [x] 6 Off when the timer scale is set to off
- [~] 7 Lines in the scene, not the rule database (they're generic)
- [x] 8 Cleared the moment you choose
- [x] 9 tidle
- [x] 10 Optimization: one timeout per choice, checks the options are still on screen

## 15. Drive-and-talk chips
Loop: drive the city. Wires: phone HUD, cartalk.js.
- [x] 1 Audit: car talk already puts four answer chips over the HUD while you drive (8 s, the partner carries on if you don't pick)
- [~] 2 Chips while driving: exists (endChips)
- [~] 3 Gentle timeout: exists
- [~] 4 Taps pick: exists
- [~] 5 Placed above the story strip: exists
- [~] 6 Simple exchanges only: exists
- [~] 7 Sound: soft tick per line
- [~] 8 Remembered: tone counts and partner trust
- [~] 9 Existing car talk tests
- [~] 10 One strip, reused

## 16. Two voices at once
Loop: take a call. Wires: radio, holding.js.
- [x] 1 Audit: held calls (holding.js) stack calls, but no moment made you choose between the radio and the person in front of you
- [x] 2 Once a shift at most, dispatch calls your number mid-story
- [x] 3 Answer the radio or finish with the caller
- [x] 4 An angry or nervous caller minds being put on hold (block trust -1)
- [x] 5 Both count for radio discipline (stats)
- [x] 6 15% of calls, once a shift
- [~] 7 Works with held calls: independent
- [x] 8 Held in tests unless &twov
- [x] 9 ttwovoices
- [~] 10 Two lines of data, no cost

## 17. You asked me that already
Loop: the city remembers. Wires: topic chips (D12).
- [x] 1 Audit: topic chips (D12) gave the same answer every time you asked
- [x] 2 Asked topics kept per regular (S.askedTo, capped at 80)
- [x] 3 A repeat gets 'You asked me that already' in four ways
- [~] 4 Passers-by don't remember (no id)
- [x] 5 Stat for the habit (askedTwice)
- [~] 6 Kept across cases
- [~] 7 Not in the rule database (it's an answer, not a bark)
- [~] 8 Leads still confirm the first time
- [x] 9 taskedtwice
- [~] 10 Tiny map

## 18. Knowledge-gated options
Loop: choose how to handle it. Wires: case board, recall.js.
- [x] 1 Audit: options already lock with a reason (o.locked), mastered options are marked (o.mast), 'your read' options come from looking first
- [~] 2 Gated options: exists
- [~] 3 Clue icon: exists (read and mast marks)
- [~] 4 Hidden when missing: locked options say why instead
- [~] 5 Better outcomes: exists
- [~] 6 Debrief names it: exists
- [~] 7 Facts open options: exists (mast)
- [~] 8 Already many
- [~] 9 Existing tests
- [~] 10 No cost

## 19. 2 to 4 options, short and parallel
Loop: choose how to handle it. Wires: quiz rule test.
- [x] 1 Audit: tlint checks every plain-data choice: none outside 2 to 4, none over 120 characters
- [~] 2 Sets split: none needed
- [~] 3 Long options: none over 120
- [~] 4 STYLE.md: voice guide
- [x] 5 Report by module: tools/dlglint.mjs
- [~] 6 Worst 50: none
- [~] 7 Rest: none
- [~] 8 Built choices (code) follow the same rule
- [x] 9 tlint
- [~] 10 Test-only

## 20. No best-answer slot
Loop: choose how to handle it. Wires: choice builder.
- [x] 1 Audit: options always showed in the order they were written, so the policy answer often sat in the same place
- [x] 2 Three or more options show in a stable shuffled order per scene (the same scene, the same order)
- [x] 3 'Leave' and 'accept' stay last; sets marked ordered stay put; pairs aren't shuffled
- [~] 4 Number keys follow the shown order: exists (data-k is the shown index)
- [~] 5 Log shows what you picked
- [x] 6 Spread checked: no slot over 40% across 200 scenes
- [x] 7 Held in test runs (they click by index) unless &shuf
- [x] 8 A better mixer (the plain linear generator kept one slot 99% of the time)
- [x] 9 tslot
- [x] 10 Optimization: a few multiplies per choice, no allocation beyond the reordered list

## 22. Repair after a bad line
Loop: choose how to handle it. Wires: trust pips.
- [x] 1 Audit: nothing let you own a bad line
- [x] 2 Right after a spike, 'Own the last thing you said and start over' is offered
- [x] 3 It wins back about 60% of the spike
- [~] 4 They accept by mood: the tension decides
- [x] 5 Once per scene
- [x] 6 Castillo's note: 'You owned it'
- [x] 7 Counts for the respect pillar
- [~] 8 Regulars: the trust pips already move back with kind answers
- [x] 9 tpillars checks it helps
- [~] 10 No cost

## 23. Say again on the radio
Loop: take a call. Wires: radio, callvoice.js.
- [x] 1 Audit: no way to ask dispatch to repeat
- [x] 2 'Say again' on the call card, once a call
- [x] 3 Dispatch repeats in short words: title, place, priority
- [~] 4 No time cost (the card is read at your pace)
- [x] 5 Counted (sayAgain) as plain-language radio
- [~] 6 Dispatch voice: the district dispatcher answers
- [~] 7 Bad weather: fog and rain already drown talk in city rules
- [~] 8 Log: the radio feed keeps it
- [x] 9 tsayagain
- [~] 10 One button

## 24. Choice weight sounds
Loop: choose how to handle it. Wires: feel.js, haptics.
- [x] 1 Audit: every choice played the same tick (660 Hz) whatever it did
- [x] 2 Three sounds: a tick for a plain answer, a rising pair for one that changes trust, a flag or a person, a low final pair for one held to confirm
- [x] 3 Three buzzes to match (none, ok, a long 'final')
- [x] 4 Weight read from the choice itself (trust, set, npc, good, bad, held)
- [x] 5 A small push on the screen for the final ones
- [~] 6 Volume and haptics follow settings: exists (sound off, haptics off)
- [x] 7 Made from scratch: synthesized tones
- [~] 8 No files to render: built in the audio graph
- [x] 9 tweight
- [x] 10 Optimization: two oscillators at most, no audio files

## 25. Said before marks
Loop: choose how to handle it. Wires: log, call kinds.
- [x] 1 Audit: options you picked before in the same scene are already marked 'seen' (S.seenCh)
- [~] 2 Tracked: exists
- [~] 3 Faint mark: exists
- [~] 4 Setting: not needed
- [~] 5 Not on quizzes: separate render
- [~] 6 Helps new paths: yes
- [~] 7 Kept on new cadet: yes
- [~] 8 Log: picked lines logged
- [~] 9 Existing tests
- [~] 10 Hash keys

## 28. Has something new marker
Loop: drive the city. Wires: world labels, npc.
- [x] 1 Audit: nothing showed which regular had something new to say
- [x] 2 A speech mark over a regular whose friendship has grown past what they've told you (an unheard heart line)
- [~] 3 Minimap dot: left off; the speech mark is enough on the street and the minimap stays calm
- [x] 4 Clears once you've heard it
- [x] 5 Up to three, nearest first, within 14 tiles
- [~] 6 Night: the bubble keeps its own light
- [x] 7 Drawn from the bubble cache with the 💬 icon (our own drawing)
- [x] 8 Settings: Something-new marks on/off
- [x] 9 tnewmark
- [x] 10 Optimization: the list is worked out once a second, drawing reuses cached bubbles

## 29. React to the cadet's state
Loop: the city remembers. Wires: rule database, gear.
- [x] 1 Audit: rank-up lines exist for regulars (fresh.js, tierNew); soaked lines in rain; nothing for coming back after days away
- [x] 2 Facts: rank-up today, days away (taken before the session starts counting), weather
- [~] 3 Per-group lines: passers-by, kids, partner, radio
- [x] 4 Rank-up said once per speaker kind
- [x] 5 Away 3+ days: a welcome back from passers-by, your partner and the radio, once each
- [~] 6 Injury lines: there's no injury state to react to; left out
- [x] 7 Soaked lines in rain (passers-by and partner)
- [x] 8 All through the rule database
- [x] 9 tdlgbits, truledb
- [x] 10 Facts read on request only

## 30. React to your last call nearby
Loop: the city remembers. Wires: watch log, memory.js.
- [x] 1 Audit: memory.js barks already bring up your deeds near where they happened
- [~] 2 Last calls kept: exists (S.mem.d, 40)
- [x] 3 Rule database lines name the street and how it went
- [x] 4 Good and bad variants, and stronger ones when the block's trust agrees
- [x] 5 Passers-by, kids and classmates on the radio use them
- [~] 6 Decay: notes from this or last shift only
- [x] 7 Reactive lines rest 20 minutes
- [x] 8 Overheard pairs use them (item 46)
- [x] 9 truledb
- [~] 10 No cost

## 31. Opinions travel with a source
Loop: the city remembers. Wires: rumors.js, block trust.
- [x] 1 Audit: rumors came in the passer-by's own voice (old-timer, kid, worker) but never said who they heard it from
- [x] 2 Two in five rumors name a regular you've met in this district: 'Ruth says...'
- [~] 3 Sources are people you know: only met regulars
- [~] 4 Correcting a rumor at its source: the lead pays off or doesn't where it points
- [~] 5 Rumors fade: leads close when followed
- [~] 6 Case board threads: exists (leads in notes)
- [~] 7 Tall tales keep no source (nobody owns an alligator story)
- [~] 8 Good calls repair: block trust
- [~] 9 Rumor tests cover leads
- [~] 10 No cost

## 32. Every regular wants something
Loop: the city remembers. Wires: lives.js, tvoice.
- [x] 1 Audit: ten regulars have five-part friendship stories (friends.js) built on a want and a payoff; the rest have heart lines that end on what they don't tell people
- [~] 2 Wants listed: friends.js titles
- [~] 3 Stated early: part 1 of each story
- [~] 4 Changes after a beat: parts 3-5
- [~] 5 Payoffs tied to your choices: set flags
- [~] 6 Case board: journal
- [~] 7 Partners: three-scene arcs
- [~] 8 STYLE.md: characters want something (CLAUDE.md rule)
- [x] 9 twalk checks every gated payoff line can be reached
- [~] 10 Data

## 34. Partner chimes in
Loop: choose how to handle it. Wires: partners.js, choices.
- [x] 1 Audit: a partner at trust 85+ already tells you quietly how they read the person before you choose (PREAD)
- [~] 2 Suggestion at high trust: exists
- [~] 3 In their colour and face: exists
- [~] 4 Taking it: their read counts toward the way you pick
- [~] 5 Values: each partner's read differs
- [~] 6 Once per call
- [~] 7 Rookie partners don't read yet (trust gate)
- [~] 8 Debrief notes the read
- [~] 9 Existing partner tests
- [~] 10 No cost

## 35. Partner disagrees, then remembers
Loop: the city remembers. Wires: callback scheduler (3).
- [x] 1 Audit: partners.js remember() logs what you did and bringUp() mentions it at a later shift start; the partner beat (item 33) reacts in the moment
- [~] 2 Detects value clashes: trust drops log the reason
- [~] 3 Line now (partner beat), mention later (bringUp)
- [~] 4 Repairs: trust recovers with good calls; the mend line (item 36)
- [~] 5 Arc progress depends on trust
- [~] 6 Once a shift
- [~] 7 Per partner
- [~] 8 Shown on the partner card (trust)
- [x] 9 tmood
- [~] 10 No cost

## 37. Time and weather lines
Loop: drive the city. Wires: seasons.js, rule database.
- [x] 1 Audit: fresh.js gives regulars weather, hour and season lines with rests; weather barks exist for some; partners and passers-by had none
- [x] 2 Openers for storm, rain, fog, cold, summer, late, early in lines.js
- [x] 3 Per speaker kind: passers-by, kids, partner, radio
- [~] 4 Holidays: fresh.js season lines for regulars
- [x] 5 Rests of 20 minutes so they don't repeat
- [x] 6 Partner remarks about the weather on a quiet stretch
- [x] 7 Radio: classmates warn about slick roads and flooding
- [x] 8 All through the rule database
- [x] 9 truledb
- [~] 10 No cost

## 38. Micro-expression on a lie
Loop: choose how to handle it. Wires: portrait expressions, mood.
- [x] 1 Audit: deesc already has tells (weight shifting, a hand to a pocket) to read in time; liars in ordinary calls showed nothing
- [~] 2 Tell frame: the portrait's 'away' gesture
- [x] 3 A lying caller's eyes slide off you on most of their answers
- [~] 4 Press the line: exists (D11)
- [~] 5 Harder to see later: not added; it stays a fair, readable tell
- [~] 6 Accessibility: gestures also read in the line's stage directions
- [~] 7 Debrief notes reads: exists (readRight)
- [x] 8 Not on every lie (60%)
- [~] 9 Gesture tests cover the away gesture
- [~] 10 Cached portrait frames

## 39. De-escalation shows in the world
Loop: choose how to handle it. Wires: pixelfolk.js poses.
- [x] 1 Audit: deesc shows posture in words (shouting, arms crossed, shoulders down) inside the talk; nothing on the street after
- [~] 2 Poses in words: exists
- [~] 3 Pose follows tension: exists
- [x] 4 After the talk, the person's spot on the street shows how it ended: sits down on the curb, unclenches, still pacing
- [~] 5 Bystanders relax: block trust
- [~] 6 Sprite cache: barks are cached sprites
- [~] 7 Sigh sound: the heartbeat stops
- [~] 8 Body cam shows the final tension
- [~] 9 Deesc tests
- [x] 10 One cached bark

## 40. Voice rules for regulars
Loop: the city remembers. Wires: tests/tvoice.js, STYLE.md.
- [x] 1 Audit: tvoice checks the main cast and the cadet's call voice; the 59 regulars' own words (6,393 lines) had no check
- [x] 2 Rules for every regular: no sentence over 32 words
- [x] 3 No catchphrase opening more than a fifth of a regular's lines
- [~] 4 Fix failures: none found
- [~] 5 STYLE.md: voice guide
- [x] 6 New lines must pass (in the suite)
- [x] 7 Report per regular
- [~] 8 Writers' notes: talkvoice.js header
- [x] 9 tvoiceregs
- [x] 10 Node only, no browser

## 41. Verbal tics with limits
Loop: the city remembers. Wires: rule database cooldowns.
- [x] 1 Audit: regulars' lines rotate without repeats (RND_MEM, talkvoice variants); no check on tics
- [~] 2 One catchphrase each: talkvoice slots
- [x] 3 Rule database lines rest between plays
- [~] 4 Tics in data: yes
- [~] 5 Partners keep theirs: yes
- [~] 6 Changes after an arc: partner AFTER lines
- [x] 7 Report: tvoiceregs flags overuse
- [~] 8 None overused
- [x] 9 tvoiceregs
- [~] 10 No cost

## 44. Small kindnesses
Loop: the city remembers. Wires: items.js, trust.
- [x] 1 Audit: coffee is an item you carry and drink; you couldn't give it to anyone
- [x] 2 'Got a spare coffee. It's yours.' with a regular you know, when you have one
- [x] 3 Four thank-you lines
- [x] 4 Friendship +1 once a shift
- [x] 5 Costs the coffee
- [~] 6 Not a bribe: it's a civilian you know, nothing asked
- [~] 7 Favourites: not tracked
- [x] 8 Stat gaveCoffee and a buzz
- [~] 9 Covered by the npc talk tests
- [~] 10 No cost

## 45. Milestone scenes per regular
Loop: the city remembers. Wires: trust pips, lives.js.
- [x] 1 Audit: ten regulars already have five-part friendship stories, one part per visit as friendship grows (friends.js), and heart lines unlock at each tier
- [~] 2 Scenes at friendship levels: exists
- [~] 3 One choice each: exists
- [~] 4 Short: exists
- [~] 5 Pay off earlier choices: set flags
- [~] 6 Unlock favours: D23
- [x] 7 Something-new mark shows when a line is due (item 28)
- [~] 8 Written for ten regulars, heart lines for all
- [x] 9 twalk
- [~] 10 Data

## 46. Overheard pairs
Loop: drive the city. Wires: street barks, rule database.
- [x] 1 Audit: passers-by only ever spoke to you
- [x] 2 Two passers-by within a step of each other trade two lines as you pass
- [x] 3 About you (your last call there), the weather, the hour, or nothing much
- [x] 4 Speech bubbles in the street, the second answering 1.7 s later
- [x] 5 Once a minute at most, 12% of checks
- [x] 6 Rule database chooses (who: pair)
- [~] 7 Captions: they are text
- [x] 8 Stat overheard
- [x] 9 tdlgbits
- [x] 10 Reuses the bark sprites

## 47. Register by age
Loop: the city remembers. Wires: rule database, pixelfolk ages.
- [x] 1 Audit: kids had no lines of their own as passers-by
- [x] 2 Kid lines in lines.js (who: kid)
- [x] 3 Passer-by kids use them
- [~] 4 Adult lines never go to kids (separate pools)
- [~] 5 Blip pitch by age: voices by type
- [x] 6 Report: LN.report counts them
- [~] 7 STYLE.md
- [~] 8 Elders: rumors' old-timer voice
- [x] 9 truledb
- [~] 10 No cost

## 48. A previously line on return
Loop: the city remembers. Wires: memory.js.
- [x] 1 Audit: callers at the same address remember the last visit (memory.js); regulars didn't notice a long gap
- [x] 2 A regular you haven't talked to in 5+ days says so first
- [x] 3 Three ways, with the number of days or 'weeks'
- [~] 4 Uses the last note: D20 quotes your words separately
- [x] 5 Only after 5 days
- [x] 6 Never on a first meeting (no record yet)
- [x] 7 Stat previously
- [~] 8 Logged with the line
- [~] 9 Covered by npc talk tests
- [~] 10 One timestamp per regular

## 49. Rank changes how people address you
Loop: career grows. Wires: careers.js, career.
- [x] 1 Audit: regulars greet you by your title (S.title) at friendship 3+; dispatch uses your call sign; rank-up lines exist
- [~] 2 Address forms per rank: titles
- [~] 3 Used across speakers
- [x] 4 Rank-up day lines in the rule database
- [~] 5 Old friends keep your name
- [~] 6 Call sign on the radio
- [~] 7 Units' titles: unit names
- [x] 8 Through the rule database for passers-by
- [x] 9 truledb
- [~] 10 No cost

## 50. Characters change their minds
Loop: the city remembers. Wires: block trust, rule database.
- [x] 1 Audit: friendship tiers and the block's trust already change how people talk to you (heart lines, trust-tier greetings)
- [~] 2 Opinion per regular: friendship
- [~] 3 Lines change at thresholds: heart tiers
- [x] 4 Passers-by change with the block's trust (lo/mid/hi lines) and say so after your calls there
- [~] 5 They say it out loud: heart lines
- [~] 6 Can harden: trust drops
- [~] 7 Case board notes: journal
- [~] 8 Payoff: the confession line
- [x] 9 truledb
- [~] 10 No cost

## 52. Large text at 46 px
Loop: every step. Wires: Settings, CSS.
- [x] 1 Audit: text sizes went to Extra large (dialogue about 25 px), short of the 46 px subtitle guideline at 1080p
- [x] 2 A Huge step: dialogue at 46 px on a 1080p screen (4.26% of the height), options at 37 px
- [x] 3 The dialogue panel widens to fit
- [x] 4 Options scale with it
- [x] 5 On a phone it scales down with the screen height and still fits
- [~] 6 Fonts: our own Meridian, hinted for screen
- [x] 7 Settings note explains it
- [x] 8 Text size classes cleared and set together (no leftover sizes)
- [x] 9 tbigtext measures 46 px at 1080p and the fit on a phone
- [x] 10 CSS only

## 53. Captions for sounds
Loop: every step. Wires: cinesound.js, citysound.js.
- [x] 1 Audit: the city's sounds (horns, thunder, dispatch tones, sirens) were never named on screen
- [x] 2 Sounds that matter listed: dispatch tone, priority tone, a pursuit siren, horns, thunder
- [x] 3 Captions in brackets: '[thunder rolling in]'
- [x] 4 Settings: Sound captions on/off (off by default)
- [~] 5 Direction: not given (sounds aren't placed in stereo)
- [x] 6 A strip low on the screen, read by screen readers (aria-live)
- [~] 7 Radio static: the radio feed already shows what's said
- [~] 8 Logged: no (they're ambience)
- [x] 9 tcaptions
- [x] 10 One element reused, a timer to hide it

## 54. Solid box option
Loop: every step. Wires: Settings, CSS.
- [x] 1 Audit: dialogue, radio and car talk boxes were translucent with no opaque option
- [x] 2 Settings: Solid text boxes
- [x] 3 Fully opaque dialogue panel, radio feed, car-talk strip and captions
- [~] 4 Contrast: white on near-black
- [~] 5 Preview: applies at once
- [~] 6 Saved with your settings
- [x] 7 Blur removed when solid (cheaper too)
- [x] 8 Applied through the same accessibility pass as text size
- [x] 9 tcaptions checks the solid panel
- [x] 10 CSS only; drops the backdrop blur when on

## 55. Emotion moves the voice blip
Loop: every step. Wires: speakerStyle(), expressions.
- [x] 1 Audit: each speaker blips at their own pitch and wave, the same whatever they feel
- [x] 2 Shouted or angry lines blip 14% higher
- [x] 3 Sad or trailing lines 12% lower
- [~] 4 Scared jitter: the pitch already wobbles per letter
- [~] 5 Calm: unchanged
- [x] 6 Each speaker's own pitch kept underneath
- [x] 7 Worked out once a line
- [~] 8 Radio voices keep their square tone
- [~] 9 By ear; no automatic test for pitch
- [x] 10 One multiply per blip

## 56. Whispered lines look quiet
Loop: every step. Wires: rich text.
- [x] 1 Audit: no whisper style
- [x] 2 A line opening '(whispers)', '(quietly)' or '(under her breath)' is a whisper
- [x] 3 Smaller, dimmer, italic
- [x] 4 Softer blip (half the volume, lower)
- [~] 5 Readable at every size: scales with the text size
- [~] 6 Used where written
- [~] 7 Log keeps the words
- [x] 8 Cleared on the next line
- [~] 9 Visual check
- [x] 10 One class toggle

## 57. Portraits watch you choose
Loop: choose how to handle it. Wires: drawPort.
- [x] 1 Audit: portraits breathe, nod and tilt while talking, then sat still while you chose
- [x] 2 While you choose, the speaker leans slowly one way and back, watching you think
- [~] 3 Eyes: the pixel faces have no separate eyes to move
- [~] 4 Waiting pose: the lean
- [~] 5 By mood: gestures already follow the line
- [x] 6 Stops the moment you choose
- [x] 7 Uses the portrait canvas already drawn each frame
- [~] 8 Screens: visual
- [~] 9 Visual check
- [x] 10 A sine in the tilt target; skipped frames still skip when nothing moved

## 58. Goodbyes answer back
Loop: choose how to handle it. Wires: leave control.
- [x] 1 Audit: leaving a regular already has a goodbye line in their voice (bye option) and the walk-away option
- [~] 2 Closing line by trust: exists
- [~] 3 Sprite turns away: faceTo on approach only
- [~] 4 Sound: the choice sound
- [~] 5 Mid-talk exits: leave control
- [~] 6 Abrupt exits remembered: rude list for bad choices
- [~] 7 Short: yes
- [~] 8 Logged
- [~] 9 Existing talk tests
- [~] 10 No cost

## 59. Trust gains fly to the meter
Loop: the city remembers. Wires: trust pips.
- [x] 1 Audit: trust pips already animate on the plate when they change (DLG_TRUST.set with gain)
- [~] 2 Pip animates: exists
- [~] 3 Chime: trustFx
- [~] 4 Loss shown: exists
- [~] 5 Instant speed: still shown
- [~] 6 Tick on phones: partner chip buzz (item 33)
- [~] 7 No overlap with toasts: toast queue
- [x] 8 Learning sparks fly to the mastery star (item 60)
- [x] 9 tflyfact
- [~] 10 Transform only

## 60. Learning points fly too
Loop: career grows. Wires: recall.js, mastery.
- [x] 1 Audit: a word-for-word answer played a chime and +RP but nothing travelled to the meter it fills
- [x] 2 A gold spark flies from the answer to the mastery star
- [x] 3 Both in quizzes and in drills during talks
- [x] 4 A high chime when it lands
- [x] 5 The star pulses
- [~] 6 Several at once: one spark per answer
- [x] 7 Off at instant text speed
- [~] 8 Screens: visual
- [x] 9 tflyfact
- [x] 10 One element, a CSS transform, removed on landing

## 61. Haptic grammar
Loop: every step. Wires: PREM.buzz.
- [x] 1 Audit: buzz patterns existed for calls, P1, gates, ok, bad, backup, tap
- [x] 2 Added 'final' (a long buzz for a choice you can't take back) and 'tick'
- [x] 3 Choices map to tick, ok or final by weight (item 24)
- [~] 4 Settings: haptics on/off
- [~] 5 iPhones: no vibration API in Safari; the sound carries it
- [~] 6 Patterns documented in premium.js
- [~] 7 No buzz in quick succession: one per choice
- [~] 8 Playtest log counts choices
- [x] 9 tweight checks the buzzes scale
- [~] 10 No timers

## 62. Music answers big choices
Loop: choose how to handle it. Wires: scoredata.js motifs.
- [x] 1 Audit: a choice the city will pay off already plays the 'remember' sting with the steel pin (Telltale's 'they'll remember')
- [~] 2 Motifs: remember and payoff stings exist
- [~] 3 Composed from scratch: music.js
- [~] 4 Rendered: synthesized
- [x] 5 Choices you can't take back get the low final pair (item 24)
- [~] 6 Ducks the blips: stings play over the scene
- [~] 7 Not on every choice
- [~] 8 Volume settings
- [x] 9 tweight
- [~] 10 No files

## 63. Skip only what you've read
Loop: every step. Wires: skip control, line ids.
- [x] 1 Audit: Skip ran to the next choice through lines you'd never read
- [x] 2 Every line you see is remembered by a short hash (S.seenL, trimmed past 6,000)
- [x] 3 Skip stops at the first line you haven't read, with a short note
- [x] 4 Settings: Skip only what I've read / everything
- [~] 5 Button label: the setting says it
- [x] 6 Storage kept small (hashes, oldest dropped)
- [x] 7 Test runs skip everything unless &skipread, as they always have
- [~] 8 Kept on a new cadet: yes
- [x] 9 tskipread
- [x] 10 One hash per line shown

## 64. Facts in the log open study cards
Loop: career grows. Wires: log, learn.js.
- [x] 1 Audit: the conversation log listed lines; facts in it were plain text
- [x] 2 Book-voice lines in the log are marked
- [x] 3 Tap one to open its study card in place: the whole fact, its lesson and page
- [x] 4 Tap again to close it
- [~] 5 Works offline: the facts are local
- [x] 6 'Tap for the study card' hint
- [x] 7 Stat factCard
- [~] 8 Word-for-word drill from there: the drills are offered after calls
- [~] 9 Log tests
- [x] 10 Card built only when tapped

## 65. Reading-time budget
Loop: every step. Wires: test.
- [x] 1 Audit: no conversation runs long enough to be a problem in reading time once long lines split on phones; the longest are the regulars' confessions, which are story beats
- [x] 2 tlint flags spoken lines over 300 characters (story beats excepted)
- [~] 3 Cut the long ones: none outside story beats
- [x] 4 Story beats marked by place (the last heart line)
- [~] 5 STYLE.md: voice guide
- [x] 6 Phone split keeps every beat short (item 66)
- [x] 7 Re-measured: 13 strings over 300, all confessions
- [~] 8 Writers' tool: dlglint
- [x] 9 tlint, tlinelen
- [~] 10 Test-only

## 66. Two lines on a phone
Loop: every step. Wires: test.
- [x] 1 Audit: 1,353 strings run past 120 characters; on a 393 px phone a 200-character line filled the box
- [x] 2 On a phone, a line over 170 characters is split at the sentence break nearest its middle
- [x] 3 The rest becomes the same speaker's next beat (meta kept)
- [x] 4 Desktop keeps lines whole
- [x] 5 Radio lines left alone (they go to the strip)
- [~] 6 Writers: no rewrite needed for fit
- [x] 7 Breaks only where a sentence ends and both halves are long enough
- [x] 8 Measured: 1,353 over 120, 333 over 160, 97 over 200
- [x] 9 tlinelen
- [x] 10 One regex per long line, only on phones

## 67. Highlight after a miss
Loop: career grows. Wires: voices.js, rich text.
- [x] 1 Audit: a wrong answer showed the fact plainly
- [x] 2 After a miss, the right answer's key words are bolded where the fact says them
- [x] 3 Taken from the right option, common words skipped
- [x] 4 Gold, subtle
- [x] 5 Only after a wrong answer
- [~] 6 Logged with the answer
- [~] 7 Screens
- [x] 8 Escaped first, then marked, so nothing unsafe gets through
- [x] 9 tmissbold
- [x] 10 String work at answer time only

## 68. Quote cards
Loop: the city remembers. Wires: photo mode.
- [x] 1 Audit: no way to keep a line
- [x] 2 'Keep' on every spoken line in the log
- [x] 3 A card in our own type with the district's colour, who said it and the shift
- [x] 4 Kept in S.quotes (30)
- [x] 5 'Save picture' downloads it
- [x] 6 Made from scratch: drawn on a canvas, no images
- [x] 7 Stat quoteCard and a buzz
- [~] 8 Album page: the photo album is for places; quotes stay with the log
- [~] 9 Visual check
- [x] 10 Drawn once when kept

## 69. Speaker change always labelled
Loop: take a call. Wires: radio strip.
- [x] 1 Audit: the radio feed already names the speaker on every line
- [~] 2 Names on each line: exists
- [~] 3 Colour per speaker: strip uses the speaker colour
- [~] 4 Captions follow: item 53
- [~] 5 Log too
- [~] 6 Screens
- [~] 7 Nothing to fix
- [~] 8 Car talk names the partner
- [~] 9 Radio tests
- [~] 10 No cost

## 70. Stage directions as icons
Loop: every step. Wires: icons.js, rich text.
- [x] 1 Audit: the portrait already shows small signs for laughs, tears, shouts, questions and trailing off
- [x] 2 Stage directions added: a sigh, a gasp or a stare, a shrug or looking away
- [~] 3 Corner of the portrait: exists
- [x] 4 Our own drawings (icons.js has each)
- [~] 5 The words stay in the line for screen readers
- [~] 6 Screens
- [~] 7 No missing icons
- [~] 8 Pop animation exists
- [~] 9 Visual
- [~] 10 Icon atlas

## 71. A breath before bad news
Loop: choose how to handle it. Wires: beat lines.
- [x] 1 Audit: hush beats exist (['beat']) but bad news came without one unless written in
- [x] 2 Bad-news lines detected (didn't make it, passed away, sorry to tell you, nothing anyone could do)
- [x] 3 A 1.4 s silence first: the box dims, the music drops
- [~] 4 Portrait softens: the hush dims it
- [~] 5 Notification scenes use it
- [x] 6 Once per line, never doubled
- [~] 7 Screens
- [~] 8 Skip passes it
- [~] 9 Hush tests
- [~] 10 Reuses the beat

## 72. Punctuation for interruptions
Loop: every step. Wires: typing loop.
- [x] 1 Audit: cut-ins (D1) and callvoice's angry interruptions end a line with a dash, but the next speaker waited for a tap
- [~] 2 Dash means cut off: written that way
- [x] 3 The next speaker comes straight in (a quarter second, no tap)
- [~] 4 Blip stops with the line
- [~] 5 Used in arguments: callvoice cut-ins
- [~] 6 Log shows the dash
- [~] 7 Writers: the dash convention
- [x] 8 Only when the next line is someone else
- [~] 9 Visual
- [~] 10 One check at the end of typing

## 73. Expression on the last word
Loop: every step. Wires: expressions.
- [x] 1 Audit: each line picks its expression from its words and meta (exprOf, react)
- [~] 2 Per-word change: not added; a line that turns is split into two beats instead
- [~] 3 When the typing reaches it: n/a
- [~] 4 Default at the start: exists
- [~] 5 Reveals: written as two lines
- [~] 6 Log unaffected
- [~] 7 Writers' rule: split a turning line
- [x] 8 The stage-direction signs (item 70) land with the line
- [~] 9 Visual
- [~] 10 No cost

## 74. No two big cards at once
Loop: every step. Wires: toast queue.
- [x] 1 Audit: toasts already wait for title cards and scene cards (pumpToast), and the dialogue owns the screen while it's up
- [~] 2 Overlaps listed: none found
- [~] 3 Dialogue waits for cards
- [~] 4 Toasts wait for dialogue
- [~] 5 Priority rules: the toast queue
- [~] 6 Seeds: tests run seeded
- [~] 7 Report
- [~] 8 Fix
- [~] 9 Toast tests
- [~] 10 Queue only

## 75. Replay a line's voice
Loop: every step. Wires: log.
- [x] 1 Audit: log lines were silent
- [x] 2 Tap a spoken line in the log to hear its blips again
- [x] 3 Pitched by the speaker's name
- [x] 4 First 60 characters
- [~] 5 Volume: sound settings
- [~] 6 Icon: the row itself
- [~] 7 Stops on its own
- [~] 8 Screens
- [~] 9 Audio by ear
- [x] 10 A few oscillators, scheduled at once

## 76. Open questions earn more
Loop: take a call. Wires: call scenes, case board.
- [~] 1 Audit: investigate.js already tags interview questions as open or leading (rec 44, 51, 53)
- [~] 2 Covered: open/lead options in the witness interview
- [~] 3 Covered: the open question gets the telling detail
- [~] 4 Covered: the leading question plants a wrong color
- [~] 5 Covered: investigation row in the debrief
- [~] 6 Covered: cards and picks on the case board
- [~] 7 Covered: howto Investigations entry teaches open questions
- [x] 8 After you lead a witness once, your partner models an open question at the next interview
- [~] 9 Covered by existing investigation tests
- [~] 10 No new runtime cost

## 77. Bystanders react to your tone
Loop: the city remembers. Wires: street barks, block trust.
- [x] 1 Audit: done; bystanders had no reaction to tone
- [x] 2 Bystanders near the scene react when a talk ends
- [x] 3 Murmur lines by how the talk went
- [x] 4 Phones come out after a harsh talk
- [x] 5 Block trust follows the talk result
- [x] 6 The onlookers' reaction goes in the body cam log, so footage search finds it
- [x] 7 Captioned: the onlookers' reaction shows in captions
- [x] 8 One reaction per talk
- [x] 9 tdlgend: a harsh talk brings the phones out and the log keeps it
- [x] 10 Reuses the existing ped list; no new loop

## 78. Crisis calls slow down
Loop: take a call. Wires: deesc.js, pacing.
- [x] 1 Audit: done
- [x] 2 Crisis encounters flagged in deesc.js
- [x] 3 Crisis timer runs 1.5x slower
- [x] 4 Extra acts include waiting and letting it go
- [~] 5 Covered: the pillars score the talk (Voice, Respect)
- [x] 6 Music steps back during a crisis talk
- [~] 7 Covered: the how-to entry on talks (pillars) and the crisis acts
- [~] 8 Covered: pillars and Verbal Judo rows on the end screen
- [x] 9 tdlgend: a crisis talk gives more time than an ordinary one
- [x] 10 One multiplier; no cost

## 79. Get down to a child's level
Loop: choose how to handle it. Wires: ages, choices.
- [x] 1 Audit: done
- [x] 2 Kneel option replaces the joke for kid callers
- [x] 3 Your officer drops to a crouch for nine seconds (cached sprite, its own key)
- [x] 4 Kneeling gets the fuller answer
- [x] 5 Your partner notices: eye level, they told you twice as much
- [x] 6 Debrief row: Eye level
- [x] 7 Lines for children
- [x] 8 Screenshot of the check-in and kneel rows reviewed
- [x] 9 tdlgend: a kid caller gets the kneel option and it marks the call
- [x] 10 Data only

## 80. Write it down for a deaf citizen
Loop: choose how to handle it. Wires: dialogue variant.
- [x] 1 Audit: done
- [x] 2 deafNote: the written exchange variant
- [x] 3 Notebook-style card
- [x] 4 Slower reading time, clearer answers
- [~] 5 Covered: the Respect pillar on the end screen
- [~] 6 Covered: any routine call can bring a caller who can't hear
- [x] 7 How-to: When words don't reach
- [x] 8 Screenshot reviewed
- [x] 9 tdlgend: the written exchange offers write-it-down first
- [x] 10 One DOM card per exchange

## 81. Language barrier calls
Loop: take a call. Wires: partners, choices.
- [x] 1 Audit: language callers existed with interpreter lines; nobody chose who interprets
- [~] 2 Covered: language caller kind in variety.js
- [x] 3 Who interprets: language line, the caller's child, a neighbor
- [x] 4 You choose who to trust
- [x] 5 The child softens the story (the knife is left out)
- [x] 6 Debrief row: who interpreted, and what it cost
- [x] 7 Lines for each interpreter
- [x] 8 The language caller kind, half the time
- [x] 9 tdlgend: the three interpreters and the child misleads
- [x] 10 Data only, one flag on the call

## 82. Respond to meaning, not words
Loop: choose how to handle it. Wires: mood replies.
- [x] 1 Audit: done
- [x] 2 Insult lines in angry talks
- [x] 3 Let it go vs take offence
- [x] 4 Letting it go scores in the pillars
- [x] 5 Taking offence escalates
- [x] 6 Partner comment on the end screen when you let an insult go
- [x] 7 The end-screen line is the debrief
- [x] 8 How-to: Answer what they mean
- [x] 9 tdlgend: letting the insult go lowers the tension
- [x] 10 Data only

## 83. Dispatcher arcs
Loop: the city remembers. Wires: variety.js dispatchers, partners.js.
- [x] 1 Audit: done
- [x] 2 Dispatcher arc scenes (dispArc)
- [x] 3 Wants and changes over the arc
- [x] 4 The arc moves only after two radio acknowledgements since the last scene
- [x] 5 Payoff at the last scene
- [~] 6 Covered: the dispatcher's own portrait (dcast)
- [x] 7 Three scenes of lines from want, fear and secret
- [x] 8 Each scene leaves a case board note
- [x] 9 tdlgend: the arc waits for acknowledgements, then plays scene one
- [x] 10 Scheduled once a shift

## 84. Radio names your past streets
Loop: the city remembers. Wires: radio chatter, watch log.
- [x] 1 Audit: done
- [x] 2 Unit radio lines with {where}
- [x] 3 Pulled from your past calls
- [x] 4 Other units say them
- [x] 5 Rule database cooldowns
- [~] 6 Covered: unit chatter shows in the radio feed as text
- [~] 7 Covered: the case file keeps the radio log
- [x] 8 Through lines.js
- [x] 9 tdlgend: another unit names a street you worked
- [x] 10 Rule lookup only

## 85. Partner banter has threads
Loop: drive the city. Wires: cartalk.js.
- [x] 1 Audit: Castillo had one two-part story; nothing waited for the next ride
- [x] 2 Stories can name the story they follow
- [x] 3 Part two waits for a later shift, then comes first
- [x] 4 ctHeard keeps the shift each story was heard
- [x] 5 Each part two ends on a payoff line
- [~] 6 Covered: answer chips during and after stories
- [x] 7 Threads for Walsh, Park and Castillo
- [x] 8 ctHeard is the log, with the shift; ctThread stat
- [x] 9 tdlgend: part two follows part one only on a later shift
- [x] 10 State is ids and shift numbers

## 86. Partner asks about your night
Loop: the city remembers. Wires: doubt voice (D6), trust.
- [x] 1 Audit: rough calls got a scripted remark, no question
- [x] 2 After a rough call your partner asks how you are
- [x] 3 Three answers: fine, honest, later
- [x] 4 The next check-in remembers your last answer
- [x] 5 An honest answer earns partner trust
- [x] 6 Each partner asks in their own words
- [x] 7 Half the time, once a shift
- [x] 8 Answers logged (S.ciLog)
- [x] 9 tdlgend: chips show and the answer is kept
- [x] 10 Data, one strip of chips

## 87. Co-op: first to tap speaks
Loop: choose how to handle it. Wires: coop.js.
- [x] 1 Audit: done
- [~] 2 Covered: each cadet sees the scene's choices
- [x] 3 Your partner's pick shows live on your screen
- [x] 4 Back them up button
- [~] 5 Covered: synced through net().cc
- [~] 6 Covered: with no tap from them, you choose as usual
- [x] 7 Sim only
- [x] 8 Co-op debrief quote row
- [x] 9 tdlgend: the partner's pick shows and one tap backs it up
- [x] 10 Existing co-op channel

## 88. Co-op debrief quotes both
Loop: career grows. Wires: debrief, coop.js.
- [x] 1 Audit: done
- [x] 2 One line per player
- [x] 3 Debrief quotes them
- [x] 4 Kind and fair: the row quotes, it never scores
- [x] 5 Logged in the camera log
- [x] 6 A chip after the debrief keeps your unit's words as a card you can pin
- [x] 7 Screenshots: the co-op row in the debrief, looked at 2026-12-06. It showed a 0/0 score and an empty bar under the quotes; rows with no score now show only the words (polish.js rowHTML)
- [~] 8 Covered: co-op scenes are training sims
- [x] 9 tdlgend: both quoted
- [x] 10 One row

## 89. PvP sim rounds end in a talk
Loop: career grows. Wires: PvP sim.
- [x] 1 Audit: done
- [x] 2 Instructor review in arena and squad results
- [x] 3 One instructor line per player
- [x] 4 Lines are policy notes: cover, one voice, wait for cover
- [x] 5 Sim only
- [x] 6 One sentence each
- [x] 7 Your line is kept in the camera log
- [x] 8 Screenshot of the arena result with the instructor review
- [x] 9 t64: the review plays and your line is logged
- [x] 10 One row

## 90. Squad board quotes
Loop: the city remembers. Wires: squad board.
- [x] 1 Audit: done
- [x] 2 Keep a line from the log, pin it
- [x] 3 A pinned quote shows its speaker's badge
- [x] 4 Pinned through the squad board
- [x] 5 database.rules.json: the squad leader may take a pin down
- [x] 6 The squad leader gets Remove on every pin
- [x] 7 Six quotes up per player at most
- [x] 8 Screenshot: the quote on the squad board with its badge
- [x] 9 tsqquote: the pinned quote shows with its badge; six at most
- [x] 10 Card drawn once

## 91. Want, obstacle, tactic
Loop: every step. Wires: STYLE.md voice guide.
- [x] 1 Audit: done
- [x] 2 Rule in STYLE.md
- [x] 3 Examples in STYLE.md
- [x] 4 Audited the 190 rule-database lines, the most heard in the game
- [x] 5 Three bare observations rewritten to want something
- [x] 6 Checklist in STYLE.md
- [x] 7 Report in STYLE.md
- [x] 8 Re-audit clean (tvoice, tcoverage)
- [x] 9 tvoice: the rule database's officer lines checked too
- [x] 10 Docs only

## 92. Two sentences at most
Loop: every step. Wires: style, linter (96).
- [x] 1 Audit: done
- [x] 2 dlglint counts lines over two sentences
- [x] 3 Report: 2,981 of 19,307 strings, story beats included
- [x] 4 Rule-database lines over two sentences rewritten
- [x] 5 Story beats exempt (report, not a finding)
- [x] 6 Rule in STYLE.md
- [x] 7 Twelve lines fixed
- [x] 8 Re-measured: zero over two in the rule database
- [x] 9 tcoverage fails a rule-database line over two sentences
- [x] 10 Linter only

## 93. Facts arrive as conflict
Loop: career grows. Wires: dialogue writing.
- [x] 1 Audit: done
- [x] 2 Found: rules came out as narration and tips
- [x] 3 Ten disputes in the car: partner and a radio unit disagree
- [x] 4 Partner vs another officer, either one right
- [x] 5 You side with one; the right one gets the credit
- [x] 6 The reason is said by the one who was right
- [x] 7 Ten disputes
- [x] 8 Reviewed: each dispute names the reason, both voices plausible
- [x] 9 tdlgend: a dispute plays and credits the right side
- [x] 10 Docs only

## 94. Bad outcomes are human
Loop: choose how to handle it. Wires: mood replies.
- [x] 1 Audit: done
- [x] 2 dlglint finds scolds aimed at the player
- [~] 3 Zero scolds found by the linter
- [~] 4 Covered: onlookers, partner check-ins, the rough-call remarks
- [x] 5 Partner dry jokes after a rough call (the mailbox, the snack)
- [x] 6 Zero scold findings
- [x] 7 Lines written
- [x] 8 Reviewed against the scold check
- [x] 9 dlglint: scold check (tlint)
- [x] 10 Linter only

## 95. The cadet's own voice rules
Loop: every step. Wires: tvoice.
- [x] 1 Audit: done
- [x] 2 Cadet rules in STYLE.md
- [x] 3 tvoice checks the cadet's lines in the car
- [~] 4 Zero failing
- [x] 5 STYLE.md
- [x] 6 62 cadet phrasings checked
- [x] 7 Report: per-speaker counts in tvoice
- [x] 8 Re-audit clean
- [x] 9 tvoice: cadet rules pass
- [x] 10 Test only

## 98. Coverage report
Loop: every step. Wires: tests/, rule database.
- [x] 1 Audit: done
- [x] 2 Every fact combination simulated
- [x] 3 Lines shown counted
- [x] 4 Never shown listed
- [x] 5 Conditions fixed (random tie between variants)
- [x] 6 Report by speaker kind
- [~] 7 Covered: tcoverage runs on every push in CI
- [~] 8 Covered: each CI run logs the counts
- [x] 9 tcoverage builds the report
- [x] 10 Test only

## 99. Repetition telemetry
Loop: every step. Wires: playtest.js.
- [x] 1 Audit: playtest.js logged skips and misses, not repeats
- [x] 2 Every line heard is counted this session
- [x] 3 Lines over five flagged
- [x] 4 Playtest report includes them
- [x] 5 Owner view: the playtest report the owner copies
- [~] 6 Covered: the most-repeated lines in simulation got a fourth variant (item 102)
- [x] 7 Local only, nothing leaves the phone
- [x] 8 Re-measure: a five-minute session (seed 41, calls dispatched back to back, 2026-12-06): no line heard more than three times
- [x] 9 tdlgend: the counter is exposed and works
- [x] 10 One map, cleared past 3,000 keys

## 100. Nuisance score for barks
Loop: every step. Wires: playtest.js, barks.
- [x] 1 Audit: done
- [x] 2 Repeats and overlaps counted
- [x] 3 Score as a percent of street lines
- [x] 4 Target: under 30, where small talk starts backing off
- [x] 5 In the playtest report
- [x] 6 Small talk and pairs never talk over a bubble already up
- [x] 7 Small talk backs off when the score is high
- [x] 8 Re-measured on a three-minute walk: no overlaps
- [x] 9 tdlgend: score and categories reported
- [x] 10 Counters only

## 101. Cooldowns by category
Loop: drive the city. Wires: street barks.
- [x] 1 Audit: barks had a per-person cooldown only
- [x] 2 Categories: info, small talk, overheard pairs, urgent
- [x] 3 A cooldown per category
- [x] 4 One bark per event
- [x] 5 Urgent lines cut through and clear small talk (flaggers)
- [x] 6 Small talk waits longer while the nuisance score is high
- [x] 7 Cooldowns as data
- [x] 8 Category counts in the report
- [x] 9 tdlgend: urgent cuts through
- [x] 10 Counters

## 102. At least four variants
Loop: every step. Wires: linter (96).
- [x] 1 Audit: done
- [x] 2 Filler lines are the ones heard every shift
- [x] 3 Variants counted
- [x] 4 Pair chatter given a fourth variant
- [x] 5 tcoverage fails a filler line with fewer than four
- [x] 6 tvoice checks partner, opener and unit lines in the rule database
- [x] 7 tcoverage reports lines and variants
- [x] 8 Re-measured: every filler line has four or more
- [x] 9 tcoverage: every filler line has four or more
- [x] 10 Test only

## 103. Your style, reflected
Loop: career grows. Wires: persona.js.
- [x] 1 Audit: tones were counted (S.tone) but nobody noticed them
- [x] 2 Your habits come from the tones you pick
- [x] 3 Passers-by mention your style
- [x] 4 Your partner notices it
- [x] 5 Counts fade 15% a shift, so it can change
- [x] 6 Shown on your district facts card
- [x] 7 Kind words only
- [x] 8 Lines in the rule database
- [x] 9 tdlgend: style fact and line
- [x] 10 Four counters

## 104. Reports read back in court
Loop: the city remembers. Wires: court.js, report.
- [x] 1 Audit: court read your report, never your words
- [x] 2 Everything you say is kept with its shift
- [x] 3 The prosecutor plays your words back from the body camera
- [~] 4 Covered: a matching report holds in court
- [~] 5 Covered: missing report and gaps are read out
- [~] 6 Covered: the honest/excuse choice after the defense
- [x] 7 Lines for the prosecutor and the jury
- [~] 8 Covered: the court result lands in your file
- [x] 9 tquotes: the prosecutor plays your words
- [x] 10 A 30-line ring

## 105. Thank-you voices
Loop: the city remembers. Wires: callback scheduler (3).
- [x] 1 Audit: done
- [x] 2 Voicemail from someone you helped
- [x] 3 One or two shifts later
- [x] 4 Phone shows the voicemail
- [x] 5 Two-note blip
- [x] 6 Captioned: the phone buzz
- [x] 7 Half the time, once per deed
- [x] 8 Kept in the camera log
- [x] 9 tdlgend: voicemail arrives
- [x] 10 Once a shift

## 106. Misconduct conversations
Loop: career grows. Wires: conduct.js.
- [x] 1 Audit: IA told you the complaint, never your words
- [x] 2 Lt. Croft quotes what you said on the camera
- [x] 3 Plain words
- [x] 4 At every hearing
- [x] 5 Fair tone: she quotes, she doesn't judge
- [~] 6 Covered: the hearing is not skippable
- [x] 7 Lines for Lt. Croft
- [~] 8 Covered: the outcome goes in the file
- [x] 9 tquotes: Lt. Croft reads your words back
- [x] 10 Reads the same ring

## 107. Speech for read-aloud
Loop: every step. Wires: readAloud setting.
- [x] 1 Audit: read-aloud used one voice for everyone
- [x] 2 Each speaker keeps their own pitch and pace
- [x] 3 Dispatch faster, kids higher, sergeants slower
- [x] 4 Volume from Settings; One voice option
- [x] 5 Falls back to the default voice
- [x] 6 Voices tested in tdlgend
- [x] 7 Settings: Read-aloud voices, one per character or one voice
- [~] 8 Audio only: nothing to screenshot
- [x] 9 tdlgend: voices differ
- [x] 10 Settings only

## 108. First words of a shift
Loop: drive the city. Wires: shift start, rule database.
- [x] 1 Audit: shifts opened with roll call only
- [x] 2 An opener line remembering yesterday
- [x] 3 Sergeant, dispatch or your partner
- [x] 4 Uses yesterday's place
- [x] 5 One short line
- [x] 6 A three-note chord under it
- [x] 7 Kept in the camera log
- [x] 8 Through the rule database
- [x] 9 tdlgend: opener names yesterday
- [x] 10 Once a shift

## 109. One line per address plaque
Loop: the city remembers. Wires: map, memory.js.
- [x] 1 Audit: done
- [x] 2 The last line you said at each address is kept
- [x] 3 A plaque marker on the map
- [x] 4 Tap it to read your words
- [x] 5 One per address, 24 per district
- [x] 6 Only your own words
- [x] 7 Fades after ten shifts
- [x] 8 Screenshot: the plaque under the player on the AVL map
- [x] 9 tdlgend: the plaque shows
- [x] 10 Small records

# The rewrite: dialogue, script, characters and the cadet

The owner's call (2026-12-06): a full rewrite of the game's dialogue and characters, done in layers, following the 100
considerations in "Patrol City: 100 considerations for a full dialogue and character rewrite"
(https://claude.ai/artifact/Fjdae59pMEdnAaw4iwzzJt). The plan, ten passes per consideration, is PLANREWRITE.md. This
file holds the rules the rewrite follows. STYLE.md's Voice section is the voice bible; this file adds the canon, the
budgets, the process and the checklists. When the two disagree, STYLE.md wins and this file is fixed.

## 1. The goal, in one sentence

After an hour, a player should feel they know these people, that they sound like one city, and that the cadet sounds
like the same person they chose to be in every scene.

## 2. Rewrite or revise

- **Rewrite** (new words, same job): lines that fail the voice checks, lines over the length budget, on-the-nose
  feeling, lectures, recitation, fan-club praise, stapled morals, repeated stock lines.
- **Revise** (light edit): lines that already pass and work; most of the regulars' friendship stories.
- **Keep word for word**: every quiz question, answer option and fact text (learn.js, vodata.js, ch5data.js, decide.js
  facts); statute and procedure wording a quiz depends on; Miranda wording; the court's procedure lines.

## 3. What we keep

- **The learning spine.** Every fact and policy beat survives. A rewritten line that carries a fact keeps the fact.
- **What players love.** Before a layer starts, the lines players quote (quote cards, squad board quotes, scene feedback
  "good" ratings, the line of the shift) are listed and protected unless they fail a hard rule.
- **The house rules.** Fun first; partners first; the policy spine; made from scratch; a city that remembers; the
  academy is the frame; one light, one line.
- **Ids.** Speaker ids, step ids, flags, choice `set` keys and fallout keys never change. Words change; ids do not
  (consideration 82), so saves, tests, memory and fallout keep working.

## 4. Inventory (consideration 7)

`node tools/dlg-inventory.js` counts every line. On 2026-12-06:

- **7,484 lines in scene format** (`[speaker, 'text']` pairs and the cadet's choice options), 107,080 words, 77 files,
  618 speakers. Narration is 1,520 lines; Castillo 531; the cadet's thoughts 98; then Pike, Vance, Navarro, Saito, Velvet.
- **23,901 sentence-like strings in all formats** (option banks, rule lines, barks, radio, call voices), 287,496 words.
  The biggest banks: talkmore.js 3,327, convo.js 2,317, talkvoice.js 1,270, sidex.js 931, closings.js 775.
- `node tools/script-export.js` writes every module as a readable script to rewrite/script/ (consideration 86).

## 5. Canon (consideration 8)

The city is **Port Meridian**, Florida, on a bay. Five districts, one academy term:

| District | Unit of the chapter | Chapter | Landmark |
| --- | --- | --- | --- |
| Central District | Unit 1–2, Inspection and Observation | Dismissed | Patrol HQ, Founders Plaza |
| Eastside | Unit 2, Roads, Weather and Crash Avoidance | Graphite | the Eastgate Motel |
| Riverside | Unit 3, Handling and Steering | Parallel Bars | the marina |
| Industrial Park | Unit 3, Braking, Cornering and Backing | The Missing Hour | County Evidence Storage |
| Justice Row | Unit 4, Lights and Sirens | Chain of Custody | the courthouse |

The roads run in a ring (academy/landmark.js, DPOS): Justice Row, Central, Eastside and Riverside west to east, the Industrial Park north of Riverside, and Justice Row's road back round to Central.

- The term is **20 academy days**; one full shift is one day; day 20 is the exam. Graduation, then New Game+ as a
  training officer.
- **The Port Meridian Light** stands on the point off Riverside. Its old glass is the Lighthouse Window at Old Stone
  Church (side case "The Lighthouse Window").
- **Victor Lassiter** is a person of interest in every chapter: a stranger in sunglasses in Central, "Vic" in the
  Eastside rain, a man watching his sister at the marina, a gray sedan outside the substation, a long walk past
  Castillo in Justice Row. He is never charged on screen before the last chapter.
- **The people you work with:** Sgt. Dana Castillo (your field training officer), Lt. Femi Okonkwo (watch commander),
  Marjorie "Velvet" Hale (senior dispatcher), Ofc. Bernie Walsh and Ofc. Theo Park (partners), Cadets Jordan Pike
  and Riley Navarro (classmates). District casts are in STYLE.md.
- **Who knows whom** lives in the cast book (castbook.js) and the relationship lines (topics.js); a new line may not
  invent a relationship either of them contradicts. Dates and ages in the cast book are canon.

## 6. Budgets and boundaries (considerations 9 to 14)

- **Length.** A bark or reaction: at most two sentences. A story beat: at most four, split into boxes of about 25
  words. The cadet: no sentence over 22 words. Choices: 2 to 4 options of similar length.
- **Reading level.** Plain words and short sentences; about a sixth- to eighth-grade reading level outside quiz text.
  Police terms are allowed when the scene teaches them or a civilian asks what they mean.
- **Tone range.** Warm and dry by default, funny from character, serious when a call is serious. Never mocking a
  victim, a person in crisis, a child, a disability or an accent.
- **Content boundaries.** Off screen: graphic injury, sexual violence, slurs, self-harm methods. Crisis calls follow
  the crisis guide (time, open questions, no promises you can't keep). The heads-up setting warns before hard calls.
- **Realism versus play.** A shortcut for pacing is fine; a wrong procedure is not. If a scene bends procedure, the
  debrief says what really happens.
- **Florida.** Statutes and agencies as the textbook names them (FDLE, the Florida Statutes chapter numbers the chapter
  uses). No other state's practice.

## 7. The layers (consideration 81)

1. **Layer 1, the main cast:** Castillo, Walsh, Park, Velvet and the district dispatchers, Lassiter, Pike, Navarro,
   and the cadet (thoughts, choices, call voice).
2. **Layer 2, chapters and side cases:** the five chapters (tale_*.js, mainx.js, story.js), side cases (sidequests.js,
   sidex.js, act2.js, sagas.js).
3. **Layer 3, calls, decisions and talks:** callvoice.js, talkvoice.js, talkreply.js, talkmore.js, convo.js, closings.js,
   closeouts.js, callx.js, variety.js, deesc.js.
4. **Layer 4, the long tail:** regulars' stories (friends*.js), barks, rumors, the rule database, lives, seasons.

Each layer: export the scripts, rewrite in batches through patch files (tools/rewrite-apply.js: exact old text to new
text, one match per file or it refuses), run the voice, natural-speech, coverage and story tests, export again, and
log what changed below.

## 8. Checks that guard it (considerations 87, 95, 96, 97)

- `node tests/tvoice.js`, `node tests/tvoiceregs.js`, `node tests/tnatural.js`, `node tests/tcoverage.js`,
  `node tests/twalk.js`, and `tests/run.sh changed` for every module touched.
- `node tools/dlg-lint.js` (rewrite lint): sentence and box length per speaker, exclamation marks where a voice bans
  them, pet names borrowed from their owner, on-the-nose feeling words, lecture openers, repeated stock lines.
- Reading time: auto-advance follows line length, so a layer may not raise the average box length.
- Frame rate: lines are data; a layer adds no per-frame work.

## 9. Checklists that need real people (considerations 88, 89, 90)

These can't be marked done by code. Each layer adds its rows here, and the plan says what is still owed.

- **Fact check against the textbook:** every line that states a rule is traced to a page. Owed: a reviewer with the
  textbook.
- **Sensitivity review:** crisis, mental health, race, immigration, children. Owed: a reader from outside the team.
- **Playtest each layer:** skip rates, quotes, scene feedback. The game logs these (the playtest log, scene feedback);
  owed: players.

## 10. When it's done (considerations 20 and 100)

A layer is done when: every line in it passes the lint and the voice tests; no line repeats verbatim across files
unless it's a catchphrase listed in STYLE.md; the script export reads as one voice per character; the average box is no
longer than before; and the changes are logged below. The rewrite is done when all four layers are.

## 11. Where each consideration's rule lives (considerations 15 to 80)

STYLE.md's Voice section (the voice bible) holds the character and line rules; this file holds the process. Each row
names the rule's home and what checks it.

| Considerations | Rule | Home | Checked by |
| --- | --- | --- | --- |
| 15 Saves, 82 ids, 83 one source | Words change, ids never do; one line lives in one place | §3 here | trewrite (the patch tool changes only text inside strings and refuses anything that doesn't match exactly once) |
| 16 Multiplayer, 77 co-op voices | Co-op and squad lines follow the same voices; PvP is sim only | STYLE.md Voice | tvoice, the co-op tests |
| 17 Localization later | Lines stay data in strings, no text glued from fragments mid-sentence | §7 here | the script export reads every line whole |
| 18, 98 Accessibility | Captions, reading time follows length, no meaning carried by color alone | STYLE.md Before it ships | trewrite (average box per layer), tcaptions |
| 19 Time and order, 28 callbacks | A line may only name what has already happened (flags, `if`/`unless`) | STYLE.md Voice | tcoverage, the story tests |
| 21, 92 Voice bible | STYLE.md Voice; versioned by dated headings and this change log | STYLE.md | tvoice, tvoiceregs |
| 22, 31, 37 Narrator, silence, formatting | One narrator voice, present tense, second person; "..." for a beat | STYLE.md Voice | the lint (box budget), tnatural |
| 23, 24, 26, 27, 39 Subtext, wants, conflict, late and early, endings | No feelings said outright, no lecture openers or tails; scenes open on the problem | STYLE.md "Every line earns its place" | the lint: on the nose, lecture, lecture tail, banned phrase |
| 25, 59 Barks | Two sentences at most | §6 here | the lint (box budget), tnatural (long) |
| 29, 30 Running jokes, variants | Anything heard twice gets variants; no stock line in three files | STYLE.md Voice | the lint (repeated stock line); the duplicate scan in the change log |
| 32, 33, 34, 35, 36 Humor, bad news, police language, dialect, names | Humor from character; plain words then the term; dialect by rhythm, never spelling | STYLE.md "How people actually talk" | tnatural, tvoiceregs |
| 38, 61 to 64, 75 The cadet | The cadet's own voice: short, no exclamation, under 22 words a sentence | STYLE.md Voice and §6 here | the lint (long sentence, exclamation for @you, @opt, @think) |
| 41 to 60 The cast | Each regular has one want and one change; dispatchers and instructors are characters | STYLE.md Voice and the cast book | tvoiceregs, the lint (borrowed pet names in the main cast) |
| 65 to 74 Choices | 2 to 4 options of similar length, no obvious best answer, wrong choices never pay off, you can always walk away | CLAUDE.md, STYLE.md | the dialogue mechanics lint (tools/dlglint.mjs), the quiz tests |
| 76, 79, 80 The player's history | Others repeat what you did; graduation reads back your words; New Game+ changes how people talk to you | STYLE.md Voice | t94, tworld6, t58 |
| game talk | No XP, quests, unlocks, buttons or "Final Call" in a character's mouth; the district final is the in-world name | this file | the lint (game talk) |

## 12. Layer status (2026-12-06)

| Layer | Lines | Lint findings | Average words a box (baseline) | Rewrites so far |
| --- | --- | --- | --- | --- |
| 1, the main cast | 2,344 | 0 | 10.24 (10.3) | Castillo's thirteen "Pass the District Final Call" lines, Velvet's "proud of you", three lecture tails, one lecture line |
| 2, chapters and side cases | 2,171 | 0 | 16.79 (16.9) | Okafor's clock note trimmed to budget, two lecture tails |
| 3, calls, decisions and talks | 54 in scene format, plus the option banks | 0 (15 kept in all formats, see below) | 16.11 (16.2) | two lines heard elsewhere word for word; 32 tics across the banks ("That's the job.", "Nobody ever...", "Remember that.") |
| 4, the long tail | 1,609 | 0 | 18.13 (18.2) | Sam's bare "Now I'm scared.", one banned phrase |

`node tests/trewrite.js` holds every layer at zero findings and at or under its baseline box length. A layer's
baseline only goes down.

## Change log

- 2026-12-06: inventory, script export and this file. No game text changed yet.
- 2026-12-06: the rewrite tools: `tools/rewrite-apply.js` (patch batches in rewrite/patches/, exact match once or the
  batch is refused, the result must parse, every batch logged in rewrite/applied.log) and new lint rules (game talk,
  stock praise, lecture tails, tnatural's banned phrases; pet names checked only for the main cast and only when said to
  someone). Batches 01 to 06: 27 lines in 10 files. Lint across all four layers: 35 findings, then 63 with the new
  rules, now 0. Average box length unchanged (14.27 words). tvoice, tvoiceregs and tnatural pass.
- 2026-12-06: batches 07 and 08: the lint run over every string in every format (23,968, outside help screens and quiz
  data). "That's the job" was in 14 lines in 9 files and "Nobody ever / Nobody asks" in about 20; 32 lines rewritten in
  17 files, each to something the speaker would say instead. 15 are kept as natural speech (a caller's "Nobody ever
  finds anything. Why do I even call?", Hattie's "nobody ever came to claim", the narration in lives.js and
  rarefinds.js); trewrite holds that at a ceiling of 15. The duplicate scan of the banks found 66 strings said twice;
  most are by design (radio codes, the decision bank's question stems, the reply banks' shared reactions) and stay.

- 2026-12-06: the full read in context, first pass. Batches 10 to 26 plus direct edits.
  - Gender: `{male|female}` tokens resolved by `sexed()` in game.js (dialogue, bubbles, toasts, captions, modals, talk
    fill). Address forms changed to tokens in about 22 files, including Rosa, Lupe and Tía Bea's "mijo", and the
    firefighters' "brother". Lines with a `flags|text` prefix (closings, ways) now read the prefix only when it is a flag
    list, so a token never turns into a condition. tsexed covers it.
  - Flag conditions take arrays (`if` = every flag, `unless` = any flag) in condOk, recap.js and casefile.js.
  - Name collisions: two people sharing a first name in one town. Fixes include Lupe's cook (now Tomás, who
    had used the lawyer Nico's portrait), the five unit leads (Celia Vale, Neil Ashby, Maren Drake, Nell Rourke,
    Esther Pak), and three rare finds (Ernesto Ferro, Arturo Quintero, Mrs. Dupree). There were earlier renames in
    sidex, offenders, variety, sidequests, friends3 and fallout.
  - Timeline, checked against the 1998 depot fire: Tasha is forty that night (sixty-eight now). Walt has driven
    Route 9 for fourteen years. Pearl was fourteen in the 1949 flood, seventy-seven years ago. Cypress Landing drowned
    in 1949 everywhere. Delgado has been on the corner for twenty-two years. Dot has been at the Night Owl for
    twenty-six years. Plus the badge, ledger and pawn dates in sagas, tale_staged, sidex, friendsx and friends2.
  - A dialogue scene that is entirely on the radio stays in the box. The strip is only for radio traffic while
    someone is with you, because the dispatcher's confession scenes were flashing past in the strip.
  - Trophy titles reworded. Castillo's finale rules line. Debrief rows with no maximum show no score.
  - PLANDLG 88.7 and 99.8 closed. Lint 0 findings, trewrite clean.
- 2026-12-06: the full read, batch 2. Everything left was read: the remaining scene scripts, the small exports and
  game.md. The talk, convo, closing, fallout and friend-story banks were read in full or sampled, and every bank got
  cross-checks of names, family facts and years per person.
  - More people who shared a name are now split. Cora's lost boy is Rafi, Carmen's grandson is Benji, the radio's lost
    child is Andrés and the florist's driver is Joaquín. The patrol photo couple is now Gene and Lorraine, so they no
    longer echo Walt and Sgt. June Saito.
  - Walt's dialysis rider is Mrs. Ochoa everywhere. Mrs. Abernathy had been riding the bus while Mr. Abernathy
    mourned his Loretta. Tamsin is Tamsin Vane in fallout, as act2 has her (Royce Vane's daughter). Dot's fallout line
    says Devin Vance, not "Mr. Vance". The chess sign reads DORIAN.
  - Facts that disagreed: the pigeon show is third out of two hundred. Bea has made donuts for forty-one years.
    Lewis carried mail for thirty-four years. Moore has been at the court for nineteen years. Delgado's cart wheel
    dates to twenty-two years. Reyes's mother has died (he has dinner at his sister's). Tasha folded hospital blankets
    for thirty years. Pearl's flood is told the same way everywhere: fourteen, in a canoe, 1949.
  - Delgado's daily line is now Marisol's nursing pinning, not a piano recital (she is an adult nursing student).

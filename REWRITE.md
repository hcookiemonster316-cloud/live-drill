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

## Change log

- 2026-12-06: inventory, script export and this file. No game text changed yet.

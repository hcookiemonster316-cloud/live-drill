# Patrol City style guide

One guide for how the game looks, sounds and talks. Every new feature is checked against all three parts before it
ships (see "Before it ships" at the end). Everything here is made from scratch: no third-party fonts, icons, images,
sounds or music.

## What we protect

These decide ties. If a feature fights one of them, the feature changes.

1. **Three themes only.** The score rests on "Port Meridian" (the hook), "End of Watch" (the heart) and "All Units".
   Every arrangement, sting and character motif is built from one of them.
2. **Partners first.** Walsh, Park and Castillo are the reason to come back. Features give them something to say or
   do, never take their scenes away.
3. **The policy spine.** Pursuits, arrests and force follow policy. The game rewards ending risky pursuits, safe
   distance, radio discipline and de-escalation, and never rewards a bad habit.
4. **Made from scratch.** Our fonts (Meridian, Meridian Text), our icons (academy/icons.js), our music
   (scoredata.js, rendered with tools/render-score.js), our sound (synthesized in code).
5. **A city that remembers.** Choices leave marks people mention later: notes, trust, the season finale, the
   courtroom.
6. **The academy is the frame.** Everything is a training simulation at the Port Meridian Police Academy: the course,
   the city, co-op and PvP. That's what lets the game be big and fun while staying true to policy.
7. **This art guide.** One light, one line (below).

The pitch, everywhere it matters (title, first minute, store page): **a cop show you learn from, where doing it right
is the cool thing.**

## Art

**People look like who they are** (owner's call, 2026-11-26). A woman reads as a woman and a man as a man; an officer
wears the uniform with their rank (Lt. and up go without the cap); a manager, clerk of court or attorney dresses for
work; a nurse wears scrubs; clergy wear the collar; kids are kid-sized and never gray. Anyone without a hand-made design
in `folkcast.js` gets a look from `persona.js` (name, title and role), and that same look is used on the map and in
the dialogue portrait. When the story calls someone he or she and the name doesn't say, add them to `SAID` in
`persona.js`. `tests/tlooks.js` checks it.

**One light, one line.**
- Key light from the upper left on everything: people, cars, props, buildings. Shadows lean cool and blue,
  highlights lean warm (hue shifting, not just darker or lighter).
- At night the moon takes over the key from the same upper left: roofs and upper-left faces catch it pale and cool.
  Windows, street lamps, headlights and light bars are practicals: they glow and pool on the ground, but they never
  become a second key that lights faces from another side. Screenshot audit (2026-12-04): day, midshift and 0100
  night frames of Central read with one key; none competed.
- Silhouettes get a one-pixel ink line in deep blue-black, never pure black (`rgba(12,16,28,.5)` on the detailed
  figures; the pixel people use the darkest step of their own ramp). Signs, props and trims share that ink line.
- People are pixel sprites (pixelfolk.js): flat shapes snapped to hand-style 8-step ramps, five drawings per pose,
  mirrored for the left-facing three with the light kept on the upper left.
- Building signs are pixel art from our own 5x7 letters (pixelsign.js) on a plate with the ink outline, at exactly
  twice the people's pixel size, so they sit on the same grid. Never draw sign text with a font.
- Named characters each have one signature silhouette element nobody else has (folkcast.js).

**Faces.** Six expressions, used in dialogue: calm, worried, angry, laugh, hurt, proud. They change a few pixels of
brow, eye and mouth, and hurt adds a tear. A line can name its expression (`{ expr: 'hurt' }`); otherwise it's read
from the line, and the replies after a choice react to it (a bad choice makes them angry, a good one gets a nod).

**Rank you can see.** Chevrons on the sleeve (ranks 1, 3, 5), a gold collar pin (6), a gold cap band (8), and from
Squad Leader 1 (4) a gold side stripe and roof bar on your cruiser, because the roof is what reads from across the
map. The ID card shows all of them large.

**Interface.** Navy panels (`--navy #0b1630`, `--navy2 #13244a`), gold for what matters (`--gold #f5b800`), ink text
(`--ink #eef2fa`), soft text (`--soft #a5b0c7`). Green means right, red means wrong, and neither is ever the only
signal. Uppercase letter-spaced kickers name the moment ("THE STORM · A CHOICE"). Inline SVG for insignia and scene
boards, drawn in code.

**Motion.** Small and with weight: portraits breathe and nod, cruisers lean into turns. Respect "reduced motion".

## Voice

People talk like people. Short lines, real rhythm, no lectures. The fact is in the scene; nobody recites it.

### The story spine: who keeps the record (journey rec 5, 2026-12-26)

Port Meridian forgets; officers write it down. Every mystery in the game is one argument about that, each from its own
side, so five record mysteries never read as five copies:
- **Stolen**: the Paper Trail (files carried out of Records, box by box).
- **Faked**: The Missing Hour (an evidence log with an hour written in after the fact).
- **Buried**: the Ledger (1987's relief money, hidden in plain sight as roofs).
- **Misread**: Page 213 (sworn testimony that one exhibit contradicts).
- **Kept by the wrong person**: Badge 214 (a grandfather's shift, finished by a cadet nobody sent).

Rosa's line is the spine said plainly: "Write the date too. Nobody writes the date." Say it straight once a tale, at its
peak; everywhere else it is shown (a tab book, a gate log, a report that holds on cross).

**Six truths every cadet hears** (truths.js, one a roll call from the second shift; each one an arc proves true):
the river decides; Velvet held the channel through the 2004 storm; the 1987 relief money went somewhere; Judge stood
in the street and didn't move; Patrol City was built after the 2019 hurricane closed the old academy; somebody always
remembers who took what. A new arc that touches one of these pays it off in its own words, and nothing contradicts one.

**Every district's trouble has a history** (rec 4): the front that works a district grew out of something that happened
there (the highway through the Eastside groves in 1974, the docks rebuilt on borrowed money after 2004, the courthouse
street that grew up around 1932). The lore entry says it; the dispatcher says it once, after you clear a call of that
front's kind. History explains the present here; it doesn't decorate it.

### Every line earns its place (dialogue plan items 91 to 95, 2026-12-06)

- **Want, obstacle, tactic.** Each line someone says serves what they want, what's in their way, or how they're trying
  to get past it. A line that does none of the three is cut. (Velvet wants a calm channel; the unit that won't answer
  is the obstacle; "Sugar, say again" is the tactic.)
- **Two sentences at most** outside story beats (a regular's confession, a partner's turning point). On a phone a long
  line splits into two beats at its middle sentence break; write so that split reads naturally.
- **Facts arrive as conflict.** A rule comes out because two people disagree about it (the partner and the caller,
  two officers on scene), and the player picks the right view. Nobody lectures.
- **Bad outcomes are human, never a scold.** A wrong choice gets a reaction worth seeing: an eye roll, a partner's dry
  joke, a caller who goes quiet. Nobody tells the player they failed; the debrief says what would have worked.
- **The cadet's own voice:** plain and polite, no exclamation marks, no sentence over 22 words (checked by tvoice).
- **Audit, 2026-12-06:** the 190 lines in the rule database (the most-heard lines in the game) were read against want,
  obstacle, tactic. Three were bare observations with no want ("Can't see a thing in this.") and now ask for
  something; twelve ran past two sentences and were cut. The car disputes carry ten rules as disagreements. Re-audit
  when a batch of lines lands: `node tests/tvoice.js` checks the rule database's officer lines too.
- **Checks:** `node tools/dlglint.mjs` (broken lines, emoji without our own icon, long options, choice sizes),
  `node tests/tvoice.js` (the main cast and the cadet), `node tests/tvoiceregs.js` (every regular), `node tests/twalk.js`
  (no dead ends, no line gated on a flag nothing sets).

### How people actually talk (research, 2026-11-28)

What recorded conversation shows, and what it means for a line in this game:

- **Answers come fast and short; bad news comes slow.** Gaps between turns average 200 to 300 ms, so a yes is
  quick and bare ("Yep."). A no, a refusal or an unwelcome answer is built differently: it's delayed, starts with
  "Well," hedges, and gives a reason ("Well... I'd like to, but it's my sister's birthday"). A bare "No" reads as rude
  or as sulking. *Use it:* agreeable characters answer in a word or two; reluctant ones stall before they answer.
- **People fix their own words mid-line.** Self-repair ("It was blue. No, gray.") and asking again ("Sorry, what?")
  are normal. *Use it:* a rattled caller corrects a detail; nobody delivers a perfect statement under stress.
- **Small words carry a lot.** "Mm-hm", "okay", "yeah" show you're listening without taking the floor. *Use it:*
  praise is usually one of these, not a sentence ("Yep. That's it.", not "Correct. Keep thinking like that.").
- **Fragments are fine.** Spoken grammar drops subjects and trails off ("Saw him run. Toward the bank, I think.").
- **People say less than they feel and don't always answer the question asked.** They leave things out, bend the
  truth a little, change the subject, or go quiet. Subtext beats stated emotion.
- **Names drop after the first time.** Full names once; after that a first name, a nickname or nothing.
- **People like telling stories**, and a long speech only sounds natural framed as one ("So my cousin...").
- **Respect is in the wording.** In 36,000 officer utterances from body-camera footage, the most respectful speech
  had apologies, thanks, softened commands and concern for the person's safety; the least respectful had informal
  titles ("bro", "dude") and bare commands. *Use it:* the cadet's good options carry these; the poor ones don't.
- **Listening is a skill you can hear.** Crisis negotiators use open questions ("Tell me how it happened"), small
  encouragers ("I see"), mirroring the last words back, naming the feeling ("You sound pretty hurt"), and pauses.
  *Use it:* the "Talk it through" lines do exactly this.

### Writing it for the screen (film and game research, 2026-11-28)

Real speech is the raw material; a scene is that material with a purpose. Rules every line in this game follows:

1. **Every line is an action.** A person speaking wants something from the person in front of them: to get rid
   of you, to be believed, to be forgiven, to look tough. Write the want first, then the line that pursues it.
   "I drive." (*Drive*) deflects a question; it doesn't answer it.
2. **Subtext over statement.** Not "I'm scared you're leaving" but "You packed heavy for a weekend trip." Feelings
   come out sideways: a question, a joke, a change of subject, a detail they can't stop mentioning.
3. **Behavior contradicts words.** "I'm fine," said while scrubbing a clean counter. Every important line can carry
   a gesture tag in parentheses that says what the body is doing: `(won't look up from the phone)`.
4. **Pressure shortens answers.** The closer a question gets to the thing they're hiding, the shorter the reply.
5. **No telling people what they already know.** Castillo never explains the academy to a cadet who's in it.
   Information comes out through conflict, or to someone who actually needs it.
6. **Conflicting agendas.** In any two-person exchange, each wants something different. If they want the same
   thing, cut one of them.
7. **On the nose only at the peak.** A blunt, true sentence lands once a story has earned it ("I don't like you
   anymore"). Spent early, it's flat.
8. **The cadet thinks.** Like Disco Elysium's inner voices, the cadet's thoughts reach the player without being
   spoken: a read of the scene, a temptation argued with, a doubt after. Thoughts are shorter and blunter than
   speech, in the voice the player's choices have shaped (warm, wry, by the book, bold). They never repeat what was
   just said; they add what wasn't.
9. **Show it.** When a line names a thing (a dent, a cracked windshield, a phone, a door), the camera shows it: an
   insert shot, then back to faces. Speakers face each other, the camera cuts between them, the listener reacts.

Sources (screen and game): Final Draft, "How to Write Subtext in Dialogue"; No Film School, "6 Things Great
Screenwriters Know About Dialogue" (Jacob Krueger, Gers); PC Gamer on Disco Elysium's skill voices; StudioBinder on
shot reverse shot, reaction shots and inserts.

Sources (speech research): Hoey and Kendrick, *Conversation Analysis* (2018); Loughborough University CA tutorials on preference
organisation; Voigt et al., PNAS 2017 (Stanford); FBI Behavioral Change Stairway, as summarized by The Week;
The Write Practice, "16 Observations About Real Dialogue".

**Sgt. Dana Castillo**, field training officer. Calm, exact, never raises her voice. Complete sentences, often very
short ones. Praise is rare and plain ("Good.", "Earned it."). No slang, no pet names.
*"That's why we watch the tape. Not to catch you. So the next one goes right."*

**Ofc. Bernie Walsh**, 24 years on. Dry, tired, kind underneath. Talks about the old days at red lights. Jokes
instead of saying the sentimental thing, then says it anyway.
*"Fish badly. Coach badly. Sleep past five, which I've never done in my life."*

**Ofc. Theo Park**, eager, a little nervous, takes notes. Short sentences, asides, questions he answers himself.
*"Twenty minutes. Set a timer. Set two timers."*

**Victor Lassiter.** Polite, patient, and that's the threat. Uses your name and other people's. Never curses, never
shouts, never makes a threat he can be quoted on.
*"Justice Row next, isn't it? Hattie at the clerk's office has the cleanest handwriting in the county. Say hello."*

**You**, the cadet, on calls (academy/callvoice.js). Plain, polite, steady. You say what you're doing and why, use
the person's name, and never raise your voice except when an order has to be repeated. No exclamation marks, no
sentence over 22 words. The same choice sounds different to a frightened caller than to an angry one.
*"Okay. You're upset, and you've got a reason. Start from the top. I'm listening."*

**District casts** (academy/districts.js). Each district has its own dispatcher, sergeant and officer, and you
should know who's talking without a name:
- Central: **Velvet Hale** (dispatch) says sugar, hon, baby, and never rushes. **Castillo** runs roll call.
- Eastside: **Winnie Drummond** (dispatch) numbers everything ("One, you're closest. Two..."). **Sgt. Teddy Vargas**
  talks like a coach at halftime and may use exclamation marks. **Cpl. Ana Duarte** uses short sentences and calls
  everyone "Cadet".
- Riverside: **Nadia Coleman** (dispatch) speaks in full sentences and says "whom" when it's correct. **Sgt. Ray
  Whitfield** says four words where others say forty. **Ofc. Pete Bramlett** starts stories with "So my cousin...".
- Industrial Park: **Margo Sloane** (dispatch) is flat and dry ("Try to stay awake."). **Sgt. June Saito** counts
  things. **Ofc. Luz Carrasco** calls buildings by their old company names.
- Justice Row: **Lourdes Benavides** (dispatch) says "for the record". **Sgt. Celeste Moreau** asks "And how do you
  know that?". **Deputy Harold Wells** talks to the back of his van like a cab driver.

**Regulars** can be loud. They're allowed exclamation marks and the odd word in capitals when something wonderful
happens ("WE PASSED!"). The four above are not.

**What the checker enforces** (tests/tvoice.js, run with the rest of the suite):
- Castillo, Walsh, Park and Lassiter never use an exclamation mark or a shouted word in capitals.
- Longest sentence: Castillo 28 words, Lassiter 24, Walsh 22, Park 18.
- Your own lines on calls (callvoice.js) have no exclamation marks and no sentence over 22 words; Walsh's and Park's
  quiz reactions there keep their limits.
- Castillo uses no slang ("gonna", "wanna", "gotta") and no pet names ("buddy", "kiddo", "honey").
- Lassiter never curses or threatens out loud.
- Natural speech (tests/tnatural.js): no textbook recitation, fan club, stapled morals or civilian radio in the
  rewritten modules; game-wide ceilings on boxes over 25 words, menu-label choices and the shared tics.
- Regulars (the ten most-heard townspeople): Vance, Okafor and Velvet never use an exclamation mark. Longest sentence:
  Velvet 26 words, Navarro, Earl and Pike 24, Vance, Okafor, Pruitt, Dot and Ruth 22, Delgado 20. A pet name belongs
  to the person who says it: "dear" is Ruth's, "hon" is Dot's and Velvet's, "sugar", "honey" and "baby" are Velvet's.
  Nobody else borrows them, so a line can be placed without a name.
- District casts: Whitfield's sentences stay at 12 words or fewer, Duarte's at 15, Saito's at 16, Carrasco's at 16 and
  Wells's at 18. None of them, or Moreau, uses an exclamation mark. Vargas and Bramlett may.

**Natural speech** (research, 2026-11-30: 160 sources on conversation, police talk, game and screen dialogue; the
full write-up is the "Natural Conversation" doc). What every line in the game now follows, and what tests/tnatural.js
counts:
- **The button is the line.** When a choice is something the cadet says, the button shows the words in quotes, and the
  cadet says exactly that. A label ("Ask how the block has been") only stays where the choice is an action.
- **Open mid-action, close with a person.** Calls open on arrival, not on the log heading. People close in their own
  words, with a reason in the scene (a bus, a phone, a pot on the stove), never a shared "Don't be a stranger."
- **Nobody recites the course.** A fact you missed goes in your notebook (a 📓 note), not into a partner's mouth. A
  question that sounds like the textbook is something you remember from class, not something Castillo asks at a crash.
- **No fan club.** Civilians don't thank the cadet for being "the first person who ever listened." Satisfaction shows
  as acceptance ("Fair enough. A warning. Okay.").
- **No stapled morals.** Stories end on a beat ("He drank it while I worked the hanger."), not "Lesson:" or "That's the
  job."
- **Who, then mood.** A kid, a manager and a grandmother push back differently even when the scene rolled the same mood.
- **Partners never share a line.** Walsh, Park and Castillo each have their own reaction to the same beat.
- **Civilians aren't on the police radio.** Their messages come to your work cell.
- **Short boxes.** Nothing over about 25 words; split long lines into beats.
- **Tics are rationed:** "N years" as a personality, "Mostly." / "Barely." tags, "Okay. Okay.", "Every time.", "Don't tell
  anybody." The checker caps each game-wide and allows none in the rewritten modules.

**Voice sheets** (what each wants, how they sound, what they never say):
- **Walsh**: wants a quiet shift and you safe. Short, dry. "Well." Never: exclamation marks, "Lesson:", pep talks.
- **Park**: wants to be useful. Quick bursts, lists, fixes his own sentences. Never: exclamation marks, sarcasm.
- **Castillo**: wants you to think, not recite. Clipped questions ("What else?", "Again."). Never: course wording,
  statute numbers, "Remember this:".
- **Dispatchers**: unit first, plain, short; personality only after the traffic. Never: morals, civilian chat.
- **The cadet**: greeting, name and reason together; softened commands; "Here's what happens next." Never: "Calm
  down", "Do you know why I stopped you?", "Have a nice day" after a ticket (those are wrong options, written to
  tempt).
- **Callers**: shaken people speak in fragments, danger first; annoyed people soften after being heard; kids are
  concrete and worried about trouble; learners of English show it in word choice, never misspelling; older people
  talk from their own history.

**Quiz text.** At most three questions per interaction. Four options of similar length; the right one is never the
obvious one; never "all of the above" or "none of the above".

## Music and sound

- **Three themes** (see "What we protect"). Every situation has three arrangements (title, day, night, inside,
  story, side, call, urgent, scene, debrief, friend, water), plus one for each district, unit, shift and season.
- **Seasons.** Each chapter of the year has its own arrangement of the hook; it joins the patrol rotation and plays
  at that chapter's beats.
- **Character motifs.** Castillo: the opening of "All Units" on muted trumpet. Walsh: the first sigh of "End of
  Watch" on sax. Park: the hook, high and quick, on vibes. Lassiter: the hook turned minor, low strings. Each plays
  when they enter a scene, once a minute at most.
- **Tension layer.** A low string pedal in the playing track's key comes in on priority calls and pursuits.
- **Stings** are pieces of the hook (accept, done, promotion, fail).
- **The city.** Traffic, rain, wind, crowds, water, birds at dawn, crickets after dark, passing cars, horns and
  radio static, all synthesized (citysound.js). It sits about 9 dB under the music on a busy street, has its own
  volume, and keeps playing with the music off.
- **Sounds that teach.** The right move sounds right: a crisp radio click, the ABS pulse, a rising note for clean
  cones, one small sound for a mistake.
- **Haptics** go through one gateway (`PREM.buzz` in premium.js) in four tiers, named never in milliseconds: touch
  (8 ms, a tap answered), confirm (16 ms, a choice taken), moment (32 ms, something happened to you: a call, a
  remembered choice), event (a pattern: a beat you can't take back, cuffs, a priority call). It obeys the setting,
  stays silent while the page is hidden or after a minute with no touch (a phone in a pocket), and on iPhone carries
  the moment and event tiers through the system switch tap.
- **Levels.** Rendered tracks average about -26 dB with peaks under -4 dB; check new renders with ffmpeg's
  volumedetect.

## Cut scenes (scene recs 499, 500, 2026-12-27)

How a scripted scene is staged. The scene director (`academy/scenedir.js`) plays scenes written as data; the scene
player (`storycine.js` run()) draws them. Writers (story, arcs, partners) write the rows; the director owns the camera,
cuts, light and sound grammar, so every system stages the same way. Check a new scene with `SC.dir.lint(scene)`.

**The format** (one row per beat, the same shape as every other line in the game):
`{ id, kind, scale, set, at, mood, turn, hook, cue: { start, end }, lights, cast: { id: { mark } }, rows: [[speaker, line, { cam, light, tr, gest, mood, mark, sil, react, hold, d }]] }`.
Speaker `''` is narration, `@you` the cadet, `@think` the cadet's thought; a partner on the ride is `partner`.
`kind` sets the length target (arrival 4 s, beat 12, side 15-35, interview 60-90, story 30-60, finale up to 120);
`scale` sets the letterbox (call: none, beat: thin, side, story, finale: widest). Three or more people on a stage
stand on named marks (L, C, R, FL, FR, ML, MR, BL, BC, BR); the one speaking is lit a step brighter.

**Shot grammar.**
- Eye level by default; low angle for authority the cadet hasn't earned yet, high angle for someone vulnerable, and
  the camera kneels when the cadet does. A dutch tilt only where the world is off balance (the bad night, a hearing).
- Wide to say where and when, then who. Close on the line that matters, over the listener's shoulder; a clean single
  (nothing in the foreground) for a confession. After a choice lands, hold on the person it affected for one beat.
- At most one camera move per line, and no more than two cuts on one line. Nothing cuts while choice buttons are up.
- Moves (`cam`): push (realization, the quiet line), pull (a choice's reach), punch (an impact, four frames), tilt
  up/down (the building, the clue), whip (between arguing speakers, or to the radio), drift (long lines), shake (chaos
  only, and it stops cold when it's safe), dutch, low, high. Every move eases in and out; reduced motion lands on the
  end frame instead.
- Camera rest positions: every set has `rest:wide`, `rest:two` and `rest:close`; reuse them before inventing an angle.

**Transitions** (`tr`), one shared set: cut (the default: films mostly cut), dissolve, dip (through black), black
(smash to black, two seconds, for the end of a bad night), white (memory only; the present never fades through white),
color (travel between districts, through the district's tint), iris (1987 only), wipe (the cruiser crosses the lens),
door, static (radio static and its squelch), page (the case file), gazette (the Ledger spins in and its photo becomes the
scene), pin (the camera dives into a map pin). Moving ones become a dissolve with reduced motion.

**Light.** One light, one line, always: the light has a source you can see. `light`: key (on the speaker), blinds
(secrets), golden (a case closed well), blue (an ending that cost something), dawn (new starts), noon (scrutiny), sepia
(1987), desat (after a loss), cold (institutions), warm (homes, the diner), under (once, for menace), flicker (a failing
tube), bar (the light bar's wash), vignette (a tense hold). Nothing flashes faster than three times a second; with
Reduce flashing the bar and the tube slow down and dim. At most two lights a scene.

**Sound.** Every scene starts and ends a cue, and the cue's last chord lands on the outcome line; a cliffhanger ends
unresolved and the next chapter resolves it. A character's motif plays when they enter, softly, never two at once.
`sil: 'pre'` drops everything for a beat before the line that matters, `'post'` holds the silence after it; the room
comes back first, the music last. Sound leads picture by 0.3 s (J-cut); a witness's last line can run over the walk
away (L-cut). A wrong choice never gets a reward cue.

**Pacing.** Enter late, leave early; one turn per scene (`turn`), a hook out (`hook`). Big techniques (slow motion,
freeze, smash cuts) are rationed so they keep their weight. One cinematic at a time: the pacing director holds every
beat while a scene is up and gives the street four seconds of free play after it. Never take control away for more
than a few seconds unless the player chose to watch.

**The player's controls.** Every scene can be skipped (the line that mattered most comes up on the way out and stays
in the case file's album), sped up (1x, 1.5x, 2x, remembered), and paused on its log (the lines so far). A hidden tab
holds the scene at its line.

**What 10 out of 10 means for a cut scene** (add to the RPG Design Reference's "What 10 out of 10 means"):
1. It has a turn (something changes), a hook out, and a shot plan written in its data (`lint` passes with no errors).
2. Its cue starts and resolves on the outcome line (or is left open on purpose for a cliffhanger).
3. Every frame reads at a glance on a 320-pixel phone held upright and on a wide desktop, with one light.
4. It holds the frame-rate floor (30 fps) on the lowest setting: overlays are painted once and stamped.
5. It can be skipped, sped up and paused, keeps its meaning when skipped, and works with reduced motion and reduced
   flashing.
6. It stays inside its length target, and the pacing director gives it room on both sides.

## Before it ships

1. Art: one light, one line; ink outline, not black; rank and expressions where people are shown.
2. Voice: run `node tests/tvoice.js`; read new lines aloud; nobody recites the textbook.
3. Music and sound: from the three themes; levels checked; it works with the music off.
4. The protect list: which of the seven does this serve, and does it fight any of them?
5. Feel: every press answers in the frame it happens. A tap or click gives its picture, sound and haptic tier from the
   feedback table (`feel.js` FEEDBACK, through `FEEL.act`); a bound key dips its action-bar button or ticks, and a key
   with nothing to do (Say again with no call) gives the softer nothing-here tap, never the success tick; a click on
   the street draws the destination ring. On phones, `tests/tdevset.js` walks five device profiles for overlaps,
   off-screen controls and the 12 px type floor. Checked by `tests/tfeedback.js` (phone) and `tests/tkeyfeel.js` (desktop).
6. Cut scenes: written as scene data, `SC.dir.lint(scene)` passes, and the scene meets the 10 out of 10 list in "Cut
   scenes" above. Checked by `tests/tscenedir.js`.

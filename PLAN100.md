# Patrol City: 100 recommendations, 10 passes each

The owner's call (2026-12-03): every recommendation in "Patrol City: 100 Recommendations" is broken into ten passes and
implemented. Pass 1 of each is always an audit: much of the game already does part of the job, so the passes close the
gap to 10/10 instead of building a parallel system (CLAUDE.md: reuse existing systems). Every item names its loop step
and the two systems it wires into, and the last pass is always the optimization pass with a before/after measurement.

Order: the top five first (98, 81, 21, 41, 31), then 1 to 100. Pushed live two or three items per batch.
Status: `[x]` done and live, `[~]` already covered by existing code (named), `[ ]` to do.

## Questions for the owner (skipped until answered)
- (none yet)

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

## 21. Pace ranks 71 to 100
Loop: career grows. Wires: learn.js RANKS, rewards.js Service Record, units.js tryouts.
- [ ] 1 Audit: what earns RP after quests run out (calls, drills, side activities), and how many shifts 70 to 100 takes now.
- [ ] 2 Target curve: about 35 to 45 shifts from 70 to 100, each rank a little longer, measured in a simulated career.
- [ ] 3 Field training: from rank 70, a newer cadet rides along on some shifts (reuse ngplus.js trainee); teaching earns RP.
- [ ] 4 Cold cases: a late-career case board track of closed-but-unsolved cases from the player's own history.
- [ ] 5 Precinct events: a rotating weekly event for 70+ (reuse special.js shifts) with its own reward.
- [ ] 6 Unit tryout ladders: earned units get a second and third tryout tier for 70+ (units.js, careers.js).
- [ ] 7 Rank titles and a ribbon for every tenth rank past 70.
- [ ] 8 The Career Board shows "after the story" goals once main and side quests are done.
- [ ] 9 Test: a simulated career reaches about 70 from quests and needs the new work for 71 to 100.
- [ ] 10 Optimization: rank lookups use a precomputed threshold table instead of a loop; measure.

## 41. Choices visibly come back
Loop: the city remembers. Wires: fallout.js payoffs, memory.js briefings, the watch log.
- [~] fallout.js pays off 197 choices; memory.js tells them back; rumors.js and paper.js echo them.
- [ ] 1 Audit: which choices have no visible payoff yet and which payoffs never say what caused them.
- [ ] 2 A shared "because you…" line on every payoff (one helper, used by fallout, memory, offenders, closeouts).
- [ ] 3 A small "echo" chip and sound when a payoff fires, so it never happens silently.
- [ ] 4 The watch log records each payoff with the shift it came from.
- [ ] 5 The case file gets a "Choices that came back" page listing cause and effect.
- [ ] 6 Fill payoffs for any choice still unread (audit list from pass 1).
- [ ] 7 Payoff timing: at least one shift between choice and payoff, never more than ten.
- [ ] 8 Story check: every payoff's text agrees with the choice made (no plot holes).
- [ ] 9 Test: make a choice, play shifts, see the payoff with its "because you…" line.
- [ ] 10 Optimization: payoffs index by shift number instead of scanning every flag each tick; measure.

## 31. Partner arcs
Loop: choose how to handle it, career grows. Wires: partners.js cases, lifeday.js, the partner stance (PART).
- [~] partners.js gives Walsh, Park and Castillo a three-part case; lifeday.js and cartalk.js add their lives.
- [ ] 1 Audit each partner: want, flaw, midpoint crisis, ending; note what's missing.
- [ ] 2 Write the missing wants and flaws into castbook.js entries.
- [ ] 3 A midpoint crisis for each partner, where the player's help (or not) changes them.
- [ ] 4 Two endings per partner (good, short), chosen by stance and choices.
- [ ] 5 Partner lines that refer back to the crisis afterwards (cartalk, heart).
- [ ] 6 A theme for each partner that plays at their arc beats (scoredata.js motif).
- [ ] 7 Partner arc progress shows on the Career Board.
- [ ] 8 Voice test entries for each partner in tests/tvoice.js.
- [ ] 9 Test: play an arc to both endings.
- [ ] 10 Optimization: partner line pools are built once per shift, not per line; measure.

---

## Moment to moment

## 1. Every action answers back
Loop: drive, take a call. Wires: feel.js sounds, premium.js haptics, rewards' fly-to-meter.
- [ ] 1 Audit every button and verb for missing sound, picture or buzz.
- [ ] 2 One `FEEL.ack(kind, weight)` helper: sound, flash and buzz scaled by weight.
- [ ] 3 Wire it into every dialogue choice.
- [ ] 4 Wire it into every radio and dispatch action.
- [ ] 5 Wire it into vehicle actions (lights, siren, park, door).
- [ ] 6 Wire it into menu navigation.
- [ ] 7 Wire it into minigames' steps.
- [ ] 8 Weight table reviewed so big moments clearly outrank small ones.
- [ ] 9 Test: every clickable in the HUD triggers ack.
- [ ] 10 Optimization: ack sounds come from a pre-rendered buffer pool; measure.

(Items 2 to 100 follow the same shape: audit, the build passes, a test, an optimization pass. Each gets its ten
passes written out here when its batch starts, from its own audit, so the plan matches the code it lands in.)

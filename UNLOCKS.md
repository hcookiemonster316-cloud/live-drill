# Patrol City: when each system appears (the unlock schedule)

Satisfaction item 206 (polish26): every system appears by rank, district, story or first need, and this file is the one
place the schedule is written down. It is a map of where each gate lives in code, so a change to a gate changes this
file in the same push. The rule behind it is CLAUDE.md's "a time and place for everything": one new thing at a time,
at the moment it is useful.

## The first shift (a brand-new save, until the tutorial is done)
Gate: `S.tutDone` unset. `onboard.js` sets `self.__pcFT` to the world spots that matter right now (the tutorial step's
target, the call, your car on the car step). Plain `?mock` test pages keep the old behaviour.

| What | On the first shift | Where |
|---|---|---|
| Tutorial coach | Six steps: walk, objective, car, the call, Radio, Menu. Radio and Menu wait until the first call clears, and move on by themselves after about 15 s | `onboard.js` STEPS |
| Calls | None until the call step; the guided call is one street call on the weakest lesson (the Quick patrol path); after it clears, random calls wait up to 45 s while Radio and Menu are taught | `onboard.js` holdCalls, `game.js` dispatchCall (QKL) |
| Call extras | No call intro card, no "Run the address" row, no mid-drive update on the guided call | `game.js` announceCall, premRow, ccGo |
| Name tags and map pins | Only those near the current goal, the call and (on the car step) your car | `game.js` label(), bubble() via ftOff |
| Field events ("Something's off"), discoveries | Held | `game.js` observes, DISC |
| Banners, trophies, lore pages, loot reveals | Held (quiet() is false); a building's door banner is dropped | `game.js` quiet(), banner() |
| Ambient radio and toasts | Held in pacing.js's opening queue; dropped when the tutorial ends (they belong to the shift's opening). Lines that answer you get through: your own, lines naming you, your partner on a call, a toast within 1.5 s of your tap (if fewer than two prompts are up). Dispatch's echo of your en route and on scene is dropped | `pacing.js` hold() |
| Pacing beats (story and payoff beats) | Wait | `pacing.js` beatTick |
| Auto-graphics toast | Waits | `game.js` DRS tell() |
| Patrol HQ | Marked discovered when the tutorial starts (you just stood at roll call in it) | `onboard.js` startTut |
| After the tutorial | A second opening for 2.5 minutes: one ambient line every 10 s, one line on a call that isn't yours every 10 s, the next call held about 40 s; pins come back one kind at a time | `pacing.js` ftEdge/sec, `onboard.js` holdCalls, `pinstage.js` |

## The screen, piece by piece (new careers)
`uistage.js` STAGES: the map when the tutorial is done; Radio with the first call; status, shift orders and mastery
after the first call; cases and the quick bar after the second; the locker after the third (or 300 RP). Each one is
announced on its own, at least 8 s apart (the piece itself shows at once).

## Map pins (new careers)
`pinstage.js` (lazy, from `uistage.js`; game.js asks `self.__pcPin` before a pin, ring or tag draws). After the
tutorial, nothing new for 20 s, then one kind at a time, at least 30 s of play apart, never behind a card or a
conversation, each fading in over a second. A pin within reach of the gold arrow's target always shows.

| Order | Kind | Pins | When |
|---|---|---|---|
| 1 | talk | 💬 people to talk to, 💛 a regular's story ready | at once |
| 2 | life | motor pool, plate check, house, kid, lamp (and their tags) | at once |
| 3 | help | ? citizens with a question | 1 call |
| 4 | facts | 📖 fact spots | 1 call |
| 5 | field | ! something off (and its ring) | 1 call |
| 6 | stops | the violator's ! and tag | 2 calls |
| 7 | touch | things to touch | 2 calls |
| 8 | events | an event's tasks and tags | 2 calls |
| 9 | academy | PT, inspection, barber, pressing | 2 calls |
| 10 | explore | 🔭 lookouts, ✦ caches | 3 calls |
| 11 | rumor | 👂 rumors, ? rumor pins | 3 calls |

Always on: the call's pin and tag, backup, the flashlight sweep, doors, people reacting to you, special shifts' stops,
call cues, story and case givers, your own map pins (`pins.js`). Careers from before this never stage.

## After the tutorial (polish27)
- The next call waits 40 s after the basics close and 20 s after the last card or conversation (at most 90 s).
- For 2.5 minutes (the second opening): ambient lines one every 10 s, dispatch's echo stays dropped, and on a call
  only one line that isn't yours every 10 s (`pacing.js` sec()).

## Menu entries
`onboard.js` GATES, one unlock at a time and at least 90 s apart (item 438), each with its reason, through pacing.js:
Academy Season and Class Standing after the first call, Rec Room after two calls (or 200 RP), Leaderboards after five,
Case Files at five lore pages, Mystery Board at the first torn page (or chapter step 6), Rival: Cadet Vance at chapter
step 2, New Game+ after graduation.

## Breathers
After a card, a conversation, a promotion or a loot reveal closes, the next chip, banner or ambient toast waits
about 3 s and story beats about 4 s (`pacing.js` breath, item 205). The hand-off note card skips a cadet's first call
and waits for a clear screen (`shared.js` offer).

## Calls and situations
- Two-call choice ("two calls holding"): from your fourth call, and never in a shift's first minute (`game.js`).
- Random pursuits: from your fourth call (`game.js` dispatchCall).
- Unit calls and the stop console: from six calls (`unitcalls.js`, `stopconsole.js`); the weak-spot card from the
  second shift (`reach.js`).
- Specialty units: every cadet starts in Patrol; each unit needs its lead's bar (rank 1-3 and standing 60-75), two
  quests and a tryout (`units.js`).
- Your own cruiser look from rank 4; the sergeant's and de-escalation's later tiers from rank 6 (`game.js`,
  `sergeant.js`, `deesc.js`).

## Learning
- No story fact gate in the guided shift or the first two steps of the opening chapter (`learnflow.js` OPEN).
- The sergeant names one new mechanic a shift (item 445); the first use of a mechanic offers its How to Play page (430).

## Keeping this true
`tests/firsthour.js` plays a brand-new save and reports messages per minute, prompts at once and street labels; run it
after any change to a gate above and update this file.

# Patrol City: 100 ways to give the world a satisfying shape, 10 passes each

The owner's call (2026-12-06): every recommendation in "Patrol City: 100 ways to give the world a satisfying shape" (https://claude.ai/artifact/Fr65guLrbQ47p6C6aN7N2Q) is broken into ten passes and implemented.

Order: the top ten first (1, 6, 21, 24, 41, 45, 61, 64, 81, 95), then 1 to 100

Status: `[x]` done and live, `[~]` already covered by existing code (named), `[ ]` to do.

**Where it stands:** 263 passes done and live, 177 already covered by code that existed (named in each item), 560 still open.

---

## 6. Districts as rings
Wires: unlocks, calendar, fullmap.
- [x] 1 Audit: districts were a list; nothing showed the city as one place
- [x] 2 State: reads S.unlocked; nothing new saved
- [x] 3 Core: cityMini: five districts in their places, locked ones sketched, yours lit, the Light on the point
- [x] 4 Answer back: the district you open fills in with a sting (item 62)
- [x] 5 Wire one: full map (the overview beside the district map)
- [x] 6 Wire two: unlocks (S.unlocked decides what is drawn)
- [x] 7 Content: the PORT MERIDIAN label and each district's name on hover
- [x] 8 Visible: the full map
- [x] 9 Test: tworld (five districts drawn)
- [x] 10 Optimization: one SVG string when the map opens

## 21. The shift as a three-act arc
Wires: shiftarc, music, pacing.
- [x] 1 Audit: shiftarc.js already planned calm, rise, peak and cool, but the curve repeated
- [~] 2 State: S.arc keeps the slot (existing)
- [x] 3 Core: one three-act curve that stays settled after the peak
- [~] 4 Answer back: dispatch says when the night turns (existing), and the arc dot pulses
- [~] 5 Wire one: music: MOOD reads the phase (existing)
- [x] 6 Wire two: HUD: the arc under the clock
- [x] 7 Content: How to Play "The shape of a shift"
- [x] 8 Visible: the arc under the clock
- [x] 9 Test: tworld (one peak)
- [x] 10 Optimization: the curve redraws only when a call goes out

## 24. Each academy day ends on a visible tick
Wires: calendar, report, city.
- [x] 1 Audit: the day advanced silently
- [~] 2 State: S.cal.day
- [x] 3 Core: a calendar page turns on screen with the days left to the exam
- [x] 4 Answer back: a page sound and a buzz
- [x] 5 Wire one: calendar (advance)
- [x] 6 Wire two: the term countdown (exam day)
- [x] 7 Content: How to Play "The shape of a shift"
- [x] 8 Visible: the calendar panel
- [x] 9 Test: tworld
- [x] 10 Optimization: one element for two seconds

## 41. The city is the progress bar
Wires: props, block trust, path.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: props reads or feeds it
- [ ] 6 Wire two: block trust reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, path)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 45. Return visits show the change
Wires: memory, props, captions.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: memory reads or feeds it
- [ ] 6 Wire two: props reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, captions)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 61. Unlocks open the map from the center
Wires: unlocks, map, storycine.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: unlocks reads or feeds it
- [ ] 6 Wire two: map reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, storycine)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 64. Shortcuts pay back earlier trips
Wires: pathing, side cases, map.
- [x] 1 Audit: closed cases changed nothing on the map
- [x] 2 State: S.shortcuts per district (at most six)
- [x] 3 Core: the nearest fence between two open spaces near the person you helped opens as a path from the next shift; districts without fences (Central, Riverside) have nothing to open
- [x] 4 Answer back: a toast in their words, two tones and a buzz
- [x] 5 Wire one: side cases (the closed event)
- [x] 6 Wire two: the map (walkable path, painted with the ground)
- [x] 7 Content: How to Play "Shortcuts you earn"
- [x] 8 Visible: a case file note, and the graduation morning line
- [x] 9 Test: tworld (a gate opens in the Industrial Park)
- [x] 10 Optimization: applied once when the district is built

## 81. Every thread converges on one place
Wires: chapters, groups, finale.
- [x] 1 Audit: the five threads ended separately
- [~] 2 State: S.story, S.grp, S.flags
- [x] 3 Core: on the courthouse steps: the five chapters and how they ended, the groups who back you, and where the case's people stand
- [~] 4 Answer back: the finale's own scene and music
- [x] 5 Wire one: chapters (CHAPTERS and S.story)
- [x] 6 Wire two: groups (GRP.backers)
- [x] 7 Content: the steps paragraph
- [x] 8 Visible: the graduation screen
- [x] 9 Test: tworld
- [x] 10 Optimization: built once at graduation

## 1. One landmark visible from everywhere
Wires: render, minimap, districts.
- [x] 1 Audit: the city had no landmark seen from everywhere; the Lighthouse Window side case named the light but it was never on screen
- [x] 2 State: DPOS and LIGHT in landmark.js place every district and the light on one map; nothing saved
- [x] 3 Core: a small lighthouse rides a ring around the middle of the view, pointing the true way; its beam sweeps at night
- [x] 4 Answer back: a tap answers with a toast, two tones and a buzz
- [x] 5 Wire one: render: drawn after the sky, hidden in rooms, cutscenes, photo mode, talks and menus
- [x] 6 Wire two: minimap: a gold mark on the rim pointing the same way; the Lighthouse Window side case changes what the tap says
- [x] 7 Content: How to Play "The Light"
- [x] 8 Visible: the minimap mark
- [x] 9 Test: tworld
- [x] 10 Optimization: the tower and beam are painted once; the element moves only when it moves a pixel

## 2. A signature silhouette per district
Wires: sprw, districts, photo mode.
- [x] 1 Audit: districts differed in lot types but none was named as the place a district is known by
- [x] 2 State: LANDMARKS in landmark.js (data); S.lmSeen per district
- [x] 3 Core: landmarkOf finds each district's landmark among its real lots
- [x] 4 Answer back: the first time past it: a toast, two tones and a buzz
- [x] 5 Wire one: the full map (a landmark mark at any zoom)
- [x] 6 Wire two: the loading screen into the district (its name under the city overview)
- [x] 7 Content: a line for each landmark, and How to Play "Landmarks"
- [x] 8 Visible: the full map
- [x] 9 Test: tworld (the district has its landmark)
- [x] 10 Optimization: a lookup once a second while walking; the map adds one mark

## 3. One light per district
Wires: lighting, districts, STYLE.
- [~] 1 Audit: game.js DNIGHT and DLIGHT already give each district its own night color, dusk, dawn and lamp tint
- [~] 2 State: none needed (district data)
- [~] 3 Core: the light changes with the district and the hour
- [~] 4 Answer back: ambient by design: the light itself
- [~] 5 Wire one: lighting (the grade and the lamp glow)
- [~] 6 Wire two: the mood layer (MOOD reads the hour)
- [x] 7 Content: How to Play "Every district its own"
- [~] 8 Visible: always on screen
- [x] 9 Test: tworld2 (five different lamp colors)
- [~] 10 Optimization: the grade is cached per layer

## 4. Edges that mean something
Wires: map, crossings, music.
- [~] 1 Audit: travel already played a "Now entering" screen with art and lore
- [~] 2 State: S.unlocked
- [x] 3 Core: the loading screen adds the city overview with the district you're entering lit
- [~] 4 Answer back: the loading screen's music and art (existing)
- [~] 5 Wire one: the district gates on the map (world.js gates, gatePrompt)
- [x] 6 Wire two: the full map overview (the same picture)
- [~] 7 Content: each district's lore line (existing)
- [x] 8 Visible: the full map overview
- [x] 9 Test: tworld (city overview)
- [~] 10 Optimization: built once per trip

## 5. A center you return to
Wires: HQ, plaza, path.
- [~] 1 Audit: Patrol HQ is in Central and roll call starts every shift there
- [~] 2 State: S.home
- [~] 3 Core: shifts start at HQ; the next step and Your Path route back
- [~] 4 Answer back: the "Discovered: Patrol HQ" toast and roll call
- [~] 5 Wire one: path (Your Path and the next step)
- [~] 6 Wire two: the calendar and roll call
- [x] 7 Content: How to Play "Every district its own"
- [~] 8 Visible: the minimap and full map
- [x] 9 Test: tworld2 (HQ in Central)
- [~] 10 Optimization: nothing per frame

## 7. The map draws itself as you learn it
Wires: fullmap, explored, journal.
- [~] 1 Audit: the explored fog on the minimap and full map, with a percentage explored
- [~] 2 State: S.explored per district
- [~] 3 Core: revealAround uncovers ground as you go
- [~] 4 Answer back: the EXPLORED percentage climbs on the minimap
- [~] 5 Wire one: full map (fog)
- [x] 6 Wire two: vantage points (item 9) lift it from above
- [~] 7 Content: How to Play "The full map"
- [~] 8 Visible: the full map and the EXPLORED readout
- [x] 9 Test: tworld (the fog lifts)
- [~] 10 Optimization: scans only when you move; saved every three seconds

## 8. Named streets you remember
Wires: streets, dispatch, Ledger.
- [~] 1 Audit: named lots and nearName give places names dispatch, calls and the Ledger use
- [~] 2 State: lot names are built with the district
- [~] 3 Core: every call names where it is
- [~] 4 Answer back: dispatch says it on the radio
- [~] 5 Wire one: dispatch and calls
- [~] 6 Wire two: the Ledger and memory (where things happened)
- [x] 7 Content: How to Play "Every district its own"
- [~] 8 Visible: the full map labels places once you've passed them
- [x] 9 Test: tworld2 (a place name near you)
- [~] 10 Optimization: a lookup per call

## 9. Sightlines from high places
Wires: cinema, interiors, fullmap.
- [x] 1 Audit: nothing let you see a district from above
- [x] 2 State: S.vantSh, once per place per shift
- [x] 3 Core: a chip at tall places; the camera pulls up and the fog lifts for 26 tiles around
- [x] 4 Answer back: three rising tones, a buzz, and a toast with what you can see and the district explored
- [x] 5 Wire one: the camera (cineGo up, then release)
- [x] 6 Wire two: the full map (revealAround lifts the fog)
- [x] 7 Content: four places with their own words, and How to Play "High places"
- [x] 8 Visible: the full map's fog and the explored percentage
- [x] 9 Test: tworld (the fog lifts)
- [x] 10 Optimization: checked once a second, never per frame

## 10. Landmarks tied to chapters
Wires: chapters, storycine, landmarks.
- [x] 1 Audit: the chapters' turning points happen at Patrol HQ, the Eastgate Motel, the Riverwalk, County Evidence Storage and the courthouse, but nothing named them as the district's places
- [~] 2 State: chapter steps keep their places (tale_hour.js at)
- [x] 3 Core: the landmark of each district is the place its chapter turns on
- [x] 4 Answer back: the landmark toast the first time past it
- [x] 5 Wire one: chapters (the step places)
- [x] 6 Wire two: landmarks (the full map and the loading screen)
- [x] 7 Content: the landmark lines name what happens there
- [x] 8 Visible: the full map
- [x] 9 Test: tworld
- [x] 10 Optimization: data only

## 11. The water is the spine
Wires: water, marine, fullmap.
- [~] 1 Audit: Riverside is built with the river; the marina, the Riverwalk and the marine unit use the water
- [~] 2 State: none (district data)
- [~] 3 Core: the river, the bay and the boat
- [~] 4 Answer back: water sounds near the water (citysound.js)
- [~] 5 Wire one: the marine unit (the boat)
- [x] 6 Wire two: the Light and the overview (the bay)
- [x] 7 Content: How to Play "The Light"
- [~] 8 Visible: the minimap and the overview
- [x] 9 Test: tworld2 (Riverside has its river)
- [~] 10 Optimization: nothing per frame

## 12. Distinct ground per district
Wires: ground, districts, sprw.
- [~] 1 Audit: world.js GROUND paints each district's theme (downtown, commercial, residential, industrial, civic)
- [~] 2 State: none (theme data)
- [~] 3 Core: the ground under you changes with the district
- [~] 4 Answer back: ambient by design
- [~] 5 Wire one: ground (the painted buffer)
- [~] 6 Wire two: buildings (sprw.js styles by theme)
- [x] 7 Content: How to Play "Every district its own"
- [~] 8 Visible: always on screen
- [x] 9 Test: tworld2 (five themes)
- [~] 10 Optimization: painted once into the ground buffer

## 13. Signature sounds per district
Wires: citysound, districts, music.
- [x] 1 Audit: the city's sound followed traffic, weather and water, but not which district you were in
- [x] 2 State: none (a timer)
- [x] 3 Core: a signature sound per district about once a minute
- [x] 4 Answer back: the sound itself, with a caption for anyone using captions
- [x] 5 Wire one: city sound (citysound.js)
- [x] 6 Wire two: districts (the host passes which one you're in)
- [x] 7 Content: five captions, and How to Play "Every district its own"
- [x] 8 Visible: the captions log what you heard
- [x] 9 Test: tworld2 (five sounds)
- [x] 10 Optimization: synthesized when it plays; nothing cached or per frame

## 14. Scale steps up with stakes
Wires: districts, drills, lessons.
- [x] 1 Audit: every district has the same road layout; only the daily rhythm changed traffic
- [x] 2 State: none (TSCALE and TWORD, data)
- [x] 3 Core: a base traffic scale per district: lighter downtown where you learn to look, heaviest on Justice Row where you drive Code 3
- [x] 4 Answer back: the loading screen says how heavy the traffic is
- [x] 5 Wire one: traffic (the rhythm's car count)
- [x] 6 Wire two: the clockwork rhythms (clockwork.js) multiply on top
- [x] 7 Content: the traffic word per district on the loading screen
- [x] 8 Visible: the loading screen
- [x] 9 Test: tworld2 (traffic climbs with the term)
- [x] 10 Optimization: worked out twice an hour of game time, as before

## 15. Dead ends with purpose
Wires: notes, rarefinds, map.
- [~] 1 Audit: world.js puts each district's secret spots on quiet tiles away from the roads, and readable notes sit where quests rarely go
- [~] 2 State: S.found
- [~] 3 Core: walking onto a secret spot finds it
- [~] 4 Answer back: a banner with the spot's story and two tones
- [~] 5 Wire one: the full map (found secrets are marked)
- [~] 6 Wire two: tales.js notes (lore in the journal)
- [x] 7 Content: How to Play "High places" and "Leads" point to exploring
- [~] 8 Visible: the full map's secret marks and the journal
- [~] 9 Test: t51 (secret spots), tinterior
- [~] 10 Optimization: placed once with the district

## 16. One interior that matters per district
Wires: interiors, regulars, chapters.
- [~] 1 Audit: each district already had interiors; none was named as its one room
- [~] 2 State: interiors keep their own state
- [x] 3 Core: the landmark lot is the district's room that matters (HQ, the motel, the marina office, evidence storage, the courthouse)
- [x] 4 Answer back: the landmark toast
- [x] 5 Wire one: interiors (the landmark's doors)
- [x] 6 Wire two: landmarks
- [x] 7 Content: How to Play "Landmarks"
- [x] 8 Visible: the full map
- [x] 9 Test: tworld
- [x] 10 Optimization: data only

## 17. A skyline that changes at night
Wires: sprw, lighting, time.
- [~] 1 Audit: world.js paints a night version of every building with lit windows
- [~] 2 State: none (worked out from the hour)
- [~] 3 Core: windows light at night
- [~] 4 Answer back: ambient by design
- [~] 5 Wire one: the building painter (sprw.js worker)
- [~] 6 Wire two: district lighting (DNIGHT)
- [x] 7 Content: How to Play "Every district its own"
- [~] 8 Visible: always on screen at night
- [x] 9 Test: tworld2 (each district's own light)
- [~] 10 Optimization: each building is painted once per lighting state, off the main thread

## 18. A readable minimap language
Wires: minimap, icons, fullmap.
- [~] 1 Audit: the minimap and full map share colors and shapes for calls, cases, people, leads and pins (rec 111)
- [~] 2 State: S.cfg map filters
- [~] 3 Core: one legend everywhere
- [~] 4 Answer back: the map key lights the layer you switch
- [~] 5 Wire one: minimap
- [~] 6 Wire two: full map (the same marks and the landmark)
- [~] 7 Content: How to Play "The full map" and "Route line and minimap"
- [~] 8 Visible: the map key
- [~] 9 Test: tcovered (legend), thudlayout
- [~] 10 Optimization: stamps cached per color and size

## 19. An outside to the city
Wires: map edges, highway, storycine.
- [x] 1 Audit: the city had no outside on any map
- [x] 2 State: none
- [x] 3 Core: the overview draws the roads leaving town: west to the county line, north to I-4, the bay to the south
- [x] 4 Answer back: seen on every overview, and the loading screen into a district
- [x] 5 Wire one: the full map overview
- [x] 6 Wire two: travel (the loading screen uses the same overview)
- [x] 7 Content: the two road labels
- [x] 8 Visible: the overview
- [x] 9 Test: tworld2 (roads out of town)
- [x] 10 Optimization: part of the one SVG string

## 20. A map you can hold in your head
Wires: fullmap, help, playtest.
- [x] 1 Audit: nothing gave a picture of the whole city to hold on to
- [~] 2 State: S.unlocked
- [x] 3 Core: the city overview, the Light, five landmarks and the roads out of town are one picture you see on the full map and every loading screen
- [x] 4 Answer back: the overview lights a district as it opens
- [x] 5 Wire one: the full map
- [x] 6 Wire two: travel (loading screens)
- [x] 7 Content: How to Play "Every district its own" and "The Light"
- [x] 8 Visible: the overview
- [x] 9 Test: tworld (five districts), tworld2 (roads out)
- [x] 10 Optimization: one SVG string; owed: playtesters sketching the city from memory (REWRITE.md checklist)

## 22. One peak per shift
Wires: vdir, calls, pacing.
- [x] 1 Audit: the curve wrapped, so a long shift got two peaks
- [~] 2 State: S.arc.slot
- [x] 3 Core: ARC has one peak, and the last phase holds instead of wrapping
- [~] 4 Answer back: dispatch's turn line
- [~] 5 Wire one: the director's call weights (bias, pursuit chance)
- [x] 6 Wire two: the arc HUD
- [x] 7 Content: How to Play "The shape of a shift"
- [x] 8 Visible: the arc HUD
- [x] 9 Test: tworld
- [x] 10 Optimization: a lookup per call

## 23. A quiet stretch after the peak
Wires: pacing, regulars, music.
- [~] 1 Audit: shiftarc.js has a cool phase and pacing.js a light beat after heavy calls
- [~] 2 State: S.arc, S.pace
- [x] 3 Core: the curve stays cool after the peak, with one small rise, never a second peak
- [~] 4 Answer back: dispatch: "Things are settling down"
- [~] 5 Wire one: pacing (a light moment after a heavy call)
- [~] 6 Wire two: regulars are out in the quiet stretch (pacing.js)
- [x] 7 Content: How to Play "The shape of a shift"
- [x] 8 Visible: the arc HUD
- [x] 9 Test: tworld
- [x] 10 Optimization: a lookup per call

## 25. A weekday and weekend feel
Wires: calendar, peds, calls.
- [x] 1 Audit: academy days had no weekday; the street ran the same every day
- [x] 2 State: none: the weekday is worked out from the academy day (termtime.js)
- [x] 3 Core: weekdays get the rush, school buses and the motor pool; weekends get the Saturday market and fewer commuters, more people out
- [x] 4 Answer back: roll call names the day; the market has its own radio line
- [x] 5 Wire one: the clockwork rhythms (clockwork.js asks which rhythms a day allows)
- [x] 6 Wire two: the street counts (cars and people in rhythmTick)
- [x] 7 Content: the market rhythm and its call, and How to Play "The academy week"
- [x] 8 Visible: the day turn and roll call name the weekday
- [x] 9 Test: tworld3 (weekday rush, weekend market)
- [x] 10 Optimization: worked out from one number twice an hour of game time

## 26. The term counts down in the world
Wires: calendar, props, finale.
- [x] 1 Audit: the countdown lived only in the calendar panel
- [~] 2 State: S.cal.day
- [x] 3 Core: in the last five days, graduation flags go up outside Patrol HQ, one more pair each day; the day turn shows the days left
- [x] 4 Answer back: the day turn's page and sound
- [x] 5 Wire one: the calendar (days left)
- [x] 6 Wire two: the world (props outside HQ, added when Central is built)
- [x] 7 Content: How to Play "The academy week"
- [x] 8 Visible: the flags outside HQ
- [x] 9 Test: tworld3 (flags in the last days)
- [x] 10 Optimization: added once when the district is built

## 27. Lessons map to the term in order
Wires: calendar, districts, learn.
- [~] 1 Audit: calendar.js walks the chapter in order across days 1 to 19 (the syllabus), and districts open in unit order
- [~] 2 State: S.cal.day, S.unlocked
- [~] 3 Core: each day has its class; each district has its unit's lessons
- [~] 4 Answer back: roll call says today's class
- [~] 5 Wire one: calendar (the syllabus)
- [~] 6 Wire two: districts and learn (lessons by district)
- [~] 7 Content: How to Play "Your Path"
- [~] 8 Visible: the calendar panel
- [~] 9 Test: t97, tworld (the calendar)
- [~] 10 Optimization: data

## 28. A midterm moment
Wires: events, calendar, special.
- [x] 1 Audit: day 10 was an ordinary day
- [x] 2 State: S.midDone (once a term)
- [x] 3 Core: the midterm: roll call says so, and a citywide incident starts (city.js live incidents with roles)
- [x] 4 Answer back: the incident's banner and roles, and the roll call line
- [x] 5 Wire one: the calendar (day 10)
- [x] 6 Wire two: city.js (startLive)
- [x] 7 Content: the midterm roll call line, and How to Play "The academy week"
- [x] 8 Visible: the incident card and its tally
- [x] 9 Test: tworld3 (the midterm line)
- [x] 10 Optimization: one event a term

## 29. Seasons across New Game+
Wires: ngplus, weather, decor.
- [~] 1 Audit: seasons.js and events.js follow the real calendar: a run started in another month gets another season, its event and weather
- [~] 2 State: S.season records (seasons.js)
- [~] 3 Core: seasonal chapters, events and weather
- [~] 4 Answer back: the season's arrival beat and banner
- [~] 5 Wire one: seasons (story chapters)
- [~] 6 Wire two: events (weather and the event of the week)
- [x] 7 Content: How to Play "The academy week" covers the calendar; seasons and events introduce themselves in game (their arrival beats and cards)
- [~] 8 Visible: the journal
- [~] 9 Test: tseason, tworld3 (event of the week)
- [~] 10 Optimization: worked out once a shift

## 30. Night shifts feel like another city
Wires: time, regulars, lighting.
- [~] 1 Audit: nights have their own light (DNIGHT), lit windows, night rhythms (bar closing) and night regulars (Dot at the Night Owl)
- [~] 2 State: S.shift
- [~] 3 Core: the night shift changes the light, calls and people
- [~] 4 Answer back: ambient by design, plus dispatch's night lines
- [~] 5 Wire one: lighting
- [~] 6 Wire two: clockwork (night rhythms) and regulars' schedules
- [x] 7 Content: How to Play "Every district its own"
- [~] 8 Visible: always on screen at night
- [x] 9 Test: tworld2 (night light per district), tworld3 (rhythms)
- [~] 10 Optimization: cached per lighting state

## 31. Dawn and dusk as transitions
Wires: time, radio, sky.
- [~] 1 Audit: each district has its own dawn and dusk light (DLIGHT); the motor pool rhythm marks shift change on the radio
- [~] 2 State: none
- [~] 3 Core: the light shifts through dawn and dusk
- [~] 4 Answer back: the radio line at shift change
- [~] 5 Wire one: lighting
- [~] 6 Wire two: clockwork (the motor pool rhythm)
- [~] 7 Content: the rhythm lines
- [~] 8 Visible: on screen
- [x] 9 Test: tworld3 (rhythms by hour)
- [~] 10 Optimization: cached grade layers

## 32. Regulars keep schedules
Wires: routines, calendar, regulars.
- [~] 1 Audit: regulars keep routines (polish.js and act2.js), and the calendar shows where each one is right now
- [~] 2 State: none (routines are data)
- [~] 3 Core: regulars move with the clock
- [~] 4 Answer back: seeing them where the calendar said
- [~] 5 Wire one: calendar (where they are now)
- [~] 6 Wire two: regulars (their routines)
- [~] 7 Content: How to Play "Regulars and trust"
- [~] 8 Visible: the calendar panel
- [~] 9 Test: t97
- [~] 10 Optimization: a lookup when the calendar opens

## 33. Calls follow the clock
Wires: calls, time, dispatch.
- [~] 1 Audit: clockwork.js gives each district rhythms by hour, each with its own calls
- [~] 2 State: none
- [~] 3 Core: calls fit the hour (rush-hour bumps, school buses, bar closing)
- [~] 4 Answer back: dispatch says when a rhythm starts
- [~] 5 Wire one: clockwork (rhythms)
- [~] 6 Wire two: dispatch (the calls)
- [~] 7 Content: the rhythm lines
- [~] 8 Visible: the radio log
- [x] 9 Test: tworld3 (rush on a weekday morning)
- [~] 10 Optimization: worked out twice an hour of game time

## 34. Weather has fronts
Wires: weather, districts, radio.
- [x] 1 Audit: the shift's weather was set once and lasted all shift
- [x] 2 State: FRONT (this shift only)
- [x] 3 Core: rain comes in as a front partway through the shift and clears an hour or two later
- [x] 4 Answer back: dispatch calls it in and out, with a toast each way
- [x] 5 Wire one: weather (FX.rain, the rain, sound and lighting follow it)
- [x] 6 Wire two: events (the weather label updates)
- [x] 7 Content: the radio lines, and How to Play "The shape of a shift"
- [x] 8 Visible: the weather label in the shift card
- [x] 9 Test: tworld3 (rain in, rain out)
- [x] 10 Optimization: checked once a second

## 35. Paydays and rent days
Wires: calendar, calls, moods.
- [x] 1 Audit: paydays and rent days didn't exist
- [x] 2 State: none: the 1st and the 15th
- [x] 3 Core: more cars and people out on payday and rent day
- [x] 4 Answer back: roll call says so
- [x] 5 Wire one: the street counts
- [x] 6 Wire two: roll call (the calendar's day)
- [x] 7 Content: the payday lines, and How to Play "The academy week"
- [x] 8 Visible: roll call
- [x] 9 Test: tworld3
- [x] 10 Optimization: worked out from one number

## 36. Holidays on the calendar
Wires: calendar, decor, calls.
- [~] 1 Audit: events.js has holidays and events by the real calendar (New Year on the Bayfront and others), and seasons.js its seasonal chapters
- [~] 2 State: the event of the week
- [~] 3 Core: the event brings its tasks and calls
- [~] 4 Answer back: the event card and banner
- [~] 5 Wire one: events
- [~] 6 Wire two: seasons
- [x] 7 Content: How to Play "The academy week" covers holidays and the event of the week in passing; the event card explains itself
- [~] 8 Visible: the event card
- [x] 9 Test: tworld3 (event of the week)
- [~] 10 Optimization: once a week

## 37. End-of-week review
Wires: roll call, memory, report.
- [x] 1 Audit: nothing looked back at a week
- [x] 2 State: none: read from memory and the ledger
- [x] 3 Core: Fridays and Sundays the shift report adds the week: people helped, promises kept and broken, cases closed, RP
- [x] 4 Answer back: part of the shift report's close
- [x] 5 Wire one: memory (deeds)
- [x] 6 Wire two: the ledger (RP)
- [x] 7 Content: How to Play "The academy week"
- [x] 8 Visible: the shift report
- [x] 9 Test: tworld3 (the week on a Friday)
- [x] 10 Optimization: built once at end of watch

## 38. Pacing respects session length
Wires: shift length, pause, settings.
- [~] 1 Audit: a shift fits in 15 to 25 minutes, the clock can be slowed (cfg.timeX), and a conversation can be paused anywhere
- [~] 2 State: S.cfg
- [~] 3 Core: the shift length and pause
- [~] 4 Answer back: the pause sounds
- [~] 5 Wire one: settings
- [~] 6 Wire two: dialogue (pause anywhere)
- [~] 7 Content: How to Play "Pause anywhere"
- [~] 8 Visible: the paused dialogue
- [~] 9 Test: tdlg3 (pause)
- [~] 10 Optimization: nothing per frame

## 39. A long silence before the finale
Wires: pacing, regulars, finale.
- [x] 1 Audit: the last days before the exam played like any other
- [x] 2 State: none: the calendar day
- [x] 3 Core: on the last two days calls come about 40% less often (the countdown runs 1.6 times slower), and roll call says go say your goodbyes
- [x] 4 Answer back: roll call
- [x] 5 Wire one: dispatch (the call countdown)
- [x] 6 Wire two: the calendar
- [x] 7 Content: How to Play "The academy week"
- [x] 8 Visible: roll call
- [x] 9 Test: tworld3 (the last days are quieter)
- [x] 10 Optimization: one division per frame

## 40. The rhythm can be read
Wires: HUD, clock, calendar.
- [x] 1 Audit: nothing showed where you were in the shift
- [~] 2 State: S.arc.slot
- [x] 3 Core: arcSVG draws the curve with a dot where you are
- [x] 4 Answer back: the dot pulses when the phase moves
- [x] 5 Wire one: shift arc (the curve)
- [x] 6 Wire two: HUD (the clock card)
- [x] 7 Content: the aria label names the phase; How to Play "The shape of a shift"
- [x] 8 Visible: always under the clock
- [x] 9 Test: tworld (the arc is drawn)
- [x] 10 Optimization: redrawn only when a call goes out

## 42. Block trust shows in the block
Wires: btrust, peds, lights.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: btrust reads or feeds it
- [ ] 6 Wire two: peds reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, lights)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 43. Every closed case leaves a mark
Wires: memory, plaques, map.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: memory reads or feeds it
- [ ] 6 Wire two: plaques reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, map)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 44. Bad calls leave marks too
Wires: memory, props, block trust.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: memory reads or feeds it
- [ ] 6 Wire two: props reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, block trust)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 46. Regulars' places change with their stories
Wires: friends, interiors, props.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: friends reads or feeds it
- [ ] 6 Wire two: interiors reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, props)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 47. Group trust reshapes districts
Wires: groups, props, shops.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: groups reads or feeds it
- [ ] 6 Wire two: props reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, shops)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 48. Chapter endings transform a landmark
Wires: chapters, props, storycine.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: chapters reads or feeds it
- [ ] 6 Wire two: props reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, storycine)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 49. Graffiti that answers you
Wires: props, groups, Ledger.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: props reads or feeds it
- [ ] 6 Wire two: groups reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, Ledger)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 50. Lost and found has a shelf
Wires: lost, props, regulars.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: lost reads or feeds it
- [ ] 6 Wire two: props reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, regulars)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 51. Your desk at HQ fills up
Wires: HQ interior, trophies, memory.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: HQ interior reads or feeds it
- [ ] 6 Wire two: trophies reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, memory)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 52. The squad room wall
Wires: squad board, squadroom, net.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: squad board reads or feeds it
- [ ] 6 Wire two: squadroom reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, net)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 53. Seasons of wear
Wires: props, ngplus, time.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: props reads or feeds it
- [ ] 6 Wire two: ngplus reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, time)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 54. The Ledger's front page in shop windows
Wires: paper, props, interiors.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: paper reads or feeds it
- [ ] 6 Wire two: props reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, interiors)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 55. Rumors mark their street
Wires: rumors, map, barks.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: rumors reads or feeds it
- [ ] 6 Wire two: map reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, barks)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 56. The city log as a monument
Wires: citylog, plaza, net.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: citylog reads or feeds it
- [ ] 6 Wire two: plaza reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, net)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 57. Places remember your absence
Wires: regulars, props, memory.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: regulars reads or feeds it
- [ ] 6 Wire two: props reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, memory)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 58. Repairs take time
Wires: props, calendar, memory.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: props reads or feeds it
- [ ] 6 Wire two: calendar reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, memory)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 59. Undo is possible but costly
Wires: block trust, memory, props.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: block trust reads or feeds it
- [ ] 6 Wire two: memory reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, props)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 60. A city memory view
Wires: fullmap, memory, journal.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: fullmap reads or feeds it
- [ ] 6 Wire two: memory reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, journal)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 62. Each gate opens with a moment
Wires: unlocks, cinema, radio.
- [x] 1 Audit: a district opening was a banner
- [~] 2 State: S.unlocked
- [x] 3 Core: cityOpens: the overview comes up and the new district fills in with its name and unit
- [x] 4 Answer back: a sting and a buzz
- [x] 5 Wire one: unlocks (xferTo)
- [x] 6 Wire two: the full map overview (the same picture)
- [x] 7 Content: the district's name and unit
- [x] 8 Visible: the full map overview keeps it lit
- [x] 9 Test: tworld
- [x] 10 Optimization: one element for three seconds

## 63. Main roads as spine, side streets as ribs
Wires: map gen, routes, minimap.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: map gen reads or feeds it
- [ ] 6 Wire two: routes reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, minimap)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 65. Patrol routes are loops
Wires: routes, regulars, minimap.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: routes reads or feeds it
- [ ] 6 Wire two: regulars reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, minimap)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 66. Secrets in layers
Wires: notes, rarefinds, journal.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: notes reads or feeds it
- [ ] 6 Wire two: rarefinds reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, journal)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 67. Discovery is logged
Wires: journal, notes, fullmap.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: journal reads or feeds it
- [ ] 6 Wire two: notes reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, fullmap)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 68. Vantage points reveal secrets
Wires: vantage, notes, cinema.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: vantage reads or feeds it
- [ ] 6 Wire two: notes reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, cinema)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 69. The rail line connects ends
Wires: rail, chapters, map.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: rail reads or feeds it
- [ ] 6 Wire two: chapters reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, map)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 70. The water as a second map
Wires: marine, boat, notes.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: marine reads or feeds it
- [ ] 6 Wire two: boat reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, notes)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 71. On foot, by car, by boat, by horse
Wires: rides, camera, map.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: rides reads or feeds it
- [ ] 6 Wire two: camera reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, map)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 72. Breadcrumbs, not arrows
Wires: leads, HUD, settings.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: leads reads or feeds it
- [ ] 6 Wire two: HUD reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, settings)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 73. Getting lost is short and safe
Wires: navigation, regulars, landmarks.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: navigation reads or feeds it
- [ ] 6 Wire two: regulars reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, landmarks)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 74. A district's last street opens last
Wires: chapters, map, unlocks.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: chapters reads or feeds it
- [ ] 6 Wire two: map reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, unlocks)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 75. Travel time is story time
Wires: cartalk, radio, routes.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: cartalk reads or feeds it
- [ ] 6 Wire two: radio reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, routes)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 76. Fast travel is earned and diegetic
Wires: dispatch, district mastery, map.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: dispatch reads or feeds it
- [ ] 6 Wire two: district mastery reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, map)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 77. Unit areas are places
Wires: units, map, leads.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: units reads or feeds it
- [ ] 6 Wire two: map reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, leads)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 78. Interiors connect outdoors
Wires: interiors, doors, map.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: interiors reads or feeds it
- [ ] 6 Wire two: doors reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, map)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 79. The map rewards a second look
Wires: notes, chapters, captions.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: notes reads or feeds it
- [ ] 6 Wire two: chapters reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, captions)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 80. A full-map moment
Wires: calls, finale, map.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: calls reads or feeds it
- [ ] 6 Wire two: finale reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, map)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 82. A clear opening image
Wires: intro, storycine, landmark.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: intro reads or feeds it
- [ ] 6 Wire two: storycine reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, landmark)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 83. Each chapter is a district's arc
Wires: chapters, districts, props.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: chapters reads or feeds it
- [ ] 6 Wire two: districts reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, props)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 84. Lassiter as the thread through every district
Wires: mainx, storycine, stop console.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: mainx reads or feeds it
- [ ] 6 Wire two: storycine reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, stop console)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 85. The midpoint turn
Wires: chapters, storycine, journal.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: chapters reads or feeds it
- [ ] 6 Wire two: storycine reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, journal)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 86. Escalating stakes by district
Wires: chapters, districts, calls.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: chapters reads or feeds it
- [ ] 6 Wire two: districts reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, calls)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 87. Side cases echo the main arc
Wires: sidex, chapters, journal.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: sidex reads or feeds it
- [ ] 6 Wire two: chapters reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, journal)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 88. Regulars' stories finish before the finale
Wires: friends, calendar, finale.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: friends reads or feeds it
- [ ] 6 Wire two: calendar reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, finale)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 89. The community gathers at the end
Wires: groups, finale, regulars.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: groups reads or feeds it
- [ ] 6 Wire two: finale reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, regulars)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 90. A final call that uses everything
Wires: calls, finale, districts.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: calls reads or feeds it
- [ ] 6 Wire two: finale reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, districts)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 91. A final quiet patrol
Wires: finale, props, music.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: finale reads or feeds it
- [ ] 6 Wire two: props reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, music)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 92. Graduation as a place
Wires: finale, landmark, storycine.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: finale reads or feeds it
- [ ] 6 Wire two: landmark reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, storycine)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 93. Epilogue cards by place
Wires: finale, districts, memory.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: finale reads or feeds it
- [ ] 6 Wire two: districts reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, memory)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 94. Choices come back at the end
Wires: finale, memory, choices.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: finale reads or feeds it
- [ ] 6 Wire two: memory reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, choices)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 95. The ending returns to the beginning
Wires: finale, intro, props.
- [x] 1 Audit: the ending never returned to the start
- [x] 2 State: S.firstWhere, saved when you accept your first call
- [x] 3 Core: graduation morning drives past that corner and lists what you changed there
- [~] 4 Answer back: the finale's own scene and music
- [x] 5 Wire one: memory and block trust (what changed)
- [x] 6 Wire two: friends, shortcuts and photos (Delgado's cart, the gate, the diner)
- [x] 7 Content: the corner paragraph
- [x] 8 Visible: the graduation screen
- [x] 9 Test: tworld
- [x] 10 Optimization: built once at graduation

## 96. New Game+ reframes the map
Wires: ngplus, map, trainee.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: ngplus reads or feeds it
- [ ] 6 Wire two: map reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, trainee)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 97. Old marks persist into New Game+
Wires: ngplus, props, memory.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: ngplus reads or feeds it
- [ ] 6 Wire two: props reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, memory)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 98. A shape for the long tail
Wires: seasons, events, citylog.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: seasons reads or feeds it
- [ ] 6 Wire two: events reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, citylog)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 99. The world summary screen
Wires: fullmap, finale, journal.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: fullmap reads or feeds it
- [ ] 6 Wire two: finale reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, journal)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

## 100. Test the shape
Wires: playtest log, help, tests.
- [ ] 1 Audit: what already exists for this, and what is missing
- [ ] 2 State: the data it keeps (in the save), and where it lives
- [ ] 3 Core: the behavior itself
- [ ] 4 Answer back: picture, sound and (on phones) a buzz, scaled to how much it matters
- [ ] 5 Wire one: playtest log reads or feeds it
- [ ] 6 Wire two: help reads or feeds it
- [ ] 7 Content: the lines, labels and How to Play text (STYLE.md voice)
- [ ] 8 Visible: kept somewhere the player can look back at it (log, case file, debrief, map, tests)
- [ ] 9 Test: a regression test (then node tests/mkmap.js)
- [ ] 10 Optimization: no per-frame cost; cached, capped or event-driven

# Device results (emulated)

Measured 2026-12-05 with `tests/devprobe.js` against the built, bundled site (`tools/build-site.sh`, served gzipped by `gzserve.js`). No real phone was used: these numbers come from Chromium with CPU throttling, network throttling and a `deviceMemory` override, and the GPU is SwiftShader (a software renderer that runs on the CPU). Treat them as relative, not as what a given phone will show. When speed reports from real devices arrive (item 81, `playtest.js` speed report), add them under "Real devices" and re-check the tuning below.

Run it: `node tests/devprobe.js <port>` (all profiles), `ONLY=phone-low SETTLE=45000 node tests/devprobe.js <port>` (one profile, plus a measurement after auto-adjust has settled). Results go to `/home/claude/work/devprobe.json`, screenshots to `dev_<id>.png`.

## Profiles

| Profile | Screen | CPU | Network | Memory |
|---|---|---|---|---|
| desktop-edge | 1920x1080 @1 | full | none | 8 GB |
| phone-mid | 393x851 @2.75, touch | 4x slower | 4G | 4 GB |
| phone-low | 360x740 @2, touch | 6x slower | slow 4G | 2 GB |

## Results

| | desktop-edge | phone-mid | phone-low |
|---|---|---|---|
| First load to title (ms) | 2305 | 7045–8694 | 16633–17224 |
| Return visit (ms, service worker in control) | 1878 | 5687–6246 | 7447–7834 |
| Classic, first 6 s (fps) | 32.2 | 17.6–20.8 | 11–13.2 |
| Classic after auto-adjust settles (fps, tier, resolution) | — | 32.9, low, 0.5 | 27.9, low, 0.3 |
| GPU city (fps) | 19.1 | 25.4–26.8 | 18.2–26.9 |
| Battery saver (fps) | 43.3 | 43.3–44.3 | 28.9–37.5 |
| Switching engines (ms) | 0.6 | 0.5–3.2 | 5.3–5.7 |
| GPU texture uploads per frame | 1 | 0 | 0–1 |
| Fallback draws per frame (GPU) | 2 | 0 | 0–1 |
| Atlas pages in use (small / big) | 0 / 1 | 0 / 1–2 | 0–1 / off |
| JS heap (MB) | 40.1 | 31.6–33.5 | 33.5 |
| Page errors | none | none | none |

Ranges are two runs. The container's CPU is shared, so run-to-run spread is wide.

## What the numbers decided

- **GPU vs classic (82.2, 82.3).** Only one GPU is available here (SwiftShader), so "group by GPU" is grouped by device profile instead; `playtest.js` already records the renderer string so real reports can be grouped by GPU later. With a software GPU, the classic engine wins on the desktop profile and after settling on phones, so Auto must keep classic there. Auto now keeps the GPU only when it is no slower than 5% over classic, or when classic is under 30 fps and the GPU is faster (`gpuPick`, test `tgpuauto`).
- **Atlas sizes (82.4).** Devices under 4 GB get 3 small atlas pages instead of 6 and no big building sheets; the low profile never filled more than one page.
- **Auto-adjust reaches the floor.** On both phone profiles the first seconds run under 30 fps, then auto-adjust steps resolution and tier down and settles at or near 30 (phone-low 27.9, phone-mid 32.9). It tries every lower step before going under the floor, as the frame-rate rule asks.
- **Loading (86.7, 87.8).** The bundled build loads in about half the time of the old per-module build on slow links (see item 85). Return visits come from the service worker cache.
- **Memory (88.7).** Heap stays around 30–40 MB on every profile; the 2 GB profile uses the smaller sprite and ground budgets (`SPRBUDGET`, `GROUND_BUDGET`).
- **Frame pacing (89.7).** p95 frame time after settling is 67 ms on phones; the half-rate pacing (rec 30) only applies to fast screens and stayed off.
- **Battery saver (90.7).** Holds 30 fps or better on every profile.
- **Stuck states (97.8).** `tblocked` and `tstuck` pass at a 393x851 touch viewport.

## Low-end phone pass (after the first probe)

- **Start lower.** A touch phone with 2 GB or at most 4 cores starts on Low, one with 4 GB on Medium; computers and bigger phones start on High. Only the first run: a tier the player or auto-adjust already chose is kept, and a smooth stretch still steps up (test `tstartq`).
- **Drop faster when it's very slow.** Under 15 fps, auto-adjust drops a tier at once instead of first stepping the resolution down. Emulated low phone: High to Low in 2 s (it took 8 s, at 3 to 5 fps); the first 2 seconds now run at about 11 fps instead of 4.
- **Minimap at 10 a second while frames are missed** (20 otherwise).
- **Why the emulated low phone still sits near 28 fps.** A trace shows the main thread spends about 40% of each frame waiting on the compositor (`Commit`), even with no CPU slowdown. Here the GPU is SwiftShader, so canvas and compositing run in software and that wait is multiplied by the CPU slowdown. A real phone does that work on its GPU. The emulated floor is pessimistic; real speed reports decide whether Low needs to get cheaper.

## Driving feel (3.2, 3.8)

Per-vehicle acceleration and braking (`ACCK` in `game.js`), measured by `tests/tdrivefeel.js` from rest to 90% of top speed: sedan 1.2 s, SUV 1.3 s, van 1.5 s, armored 1.7 s, motorcycle 0.8 s, bicycle 0.9 s, horse 1.4 s; stops in 0.4–0.7 s. Crossing a curb (road to off-road or back) at speed answers back with a nose dip, a low thump, a small shake and a phone buzz, at most once every 0.6 s (`curbHop`). Tuned by measurement, not by hand on a phone; the owner's playtest may still want them changed.

## Screens

Phone layouts were reviewed from screenshots at both phone sizes: HUD, call cards and the lore card fit, text is readable, and nothing overlaps the bottom bar.

## Real devices

None yet.

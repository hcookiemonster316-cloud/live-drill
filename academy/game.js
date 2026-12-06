// Patrol City: game loop, camera, input, people and traffic, lighting, dispatch, learning scenes and HUD.
import { installIcons } from './icons.js';
import { installDeesc } from './deesc.js';
import { installLives } from './lives.js'; // first, so every canvas draws the game's own icons instead of system emoji
installIcons();
import { folkWarm } from './world.js';
import { setMotion, N, TW, TH, T, CH, iso, unIso, buildDistrict, drawGround, setRes, setGroundRes, frameStart, setSun, RES, GRES, drawBuilding, drawProp, car, person, personFast, PIXELFOLK, dog, dogFast, vehicle, bikeFast, rideArt, CAR_COLORS, shade, drawPropFast, hiCanvas, recycleGround, spriteBytes, trimSpriteBytes } from './world.js';
import { CHAPTER } from './vodata.js';
import { installShiftArc } from './shiftarc.js';
import { installHandsOn } from './handson.js';
import { installEchoes } from './echoes.js';
import { installReplay } from './replay.js';
import { installOffMoments } from './offmoments.js';
import { installCadet } from './cadet.js';
import { TEMPERS } from './temper.js';
import { MEMORY3 } from './friends3.js';
import { installMood } from './mood.js';
import { installPartners } from './partners.js';
import { installWays, SIGNATURE, SIG_CAST } from './ways.js';
import { installSpecial } from './special.js';
import { FOLK } from './folkcast.js';
import { installUiStage } from './uistage.js';
import { installTogether } from './together.js';
import { installClock } from './clockwork.js';
import { installOffenders } from './offenders.js';
import { installCasefile } from './casefile.js';
import { installCourt } from './court.js';
import { installWatch } from './watchlog.js';
import { installRecord } from './record.js';
const CLOCK = installClock({ radio: (w, m) => radio(w, m) }); let RHY = null, RHYK = -1; // declared up front: load() can run before the rest of this file has been read
import { sprite as folkSpriteOf, sexOfLook, oldOfLook, fromLook as folkFromLookG, SW as FSW, SH as FSH, OX as FOX, OY as FOY } from './pixelfolk.js';
import { momentArt } from './moments.js';
import { DISTRICTS, NPCS, LANDMARKS, CALLS, OBSERVE, SHIFTS, SHIFT_MIN, PHONETIC, QUICK, UNITS, STATS, unitName, RANKS } from './data.js';
import * as L from './learn.js';
import { startNet } from './net.js';
import { peopleFor } from './npcgen.js';
import { WORLD, LORE, CAST, CHAPTERS, SIDE, MAIN_TITLE, VTALE } from './story.js';
import { TALE, TALES as STORIES, taleInfo, markDone, doneTales } from './tale.js';
import { SIDE2, SIDE_CAST, LORE2 } from './sidequests.js';
import { SAGAS, SAGA_CAST, SAGA_LORE, QITEMS, MAIN_ADDS } from './sagas.js';
import { TALES, TALE_CAST, TALE_ITEMS, TALE_LORE, TALE_MEMORY, NOTES, DISTRICT_VOICE, RECAST } from './tales.js';
import { ACT2, ACT2_CAST, ACT2_ITEMS, ACT2_LORE, NOTE_SETS, SET_NOTES, MARKS, MEMORY2, HOOKS, DEEDS } from './act2.js';
for (const k in MEMORY2) TALE_MEMORY[k] = (TALE_MEMORY[k] || []).concat(MEMORY2[k].filter((m) => !(TALE_MEMORY[k] || []).some((x) => x[0] === m[0])));
import { LORE_PEOPLE, LORE_PLACES } from './people2.js';
import { VOICES, ANYONE } from './voices.js';
import { installLife } from './life.js';
import { installOffDuty } from './offduty.js';
import { installAcademy } from './academy.js';
import { installEvents } from './events.js';
import { installPolish } from './polish.js';
import { installPhoneHud } from './phonehud.js';
import { installOps } from './patrolops.js';
import { installStopConsole } from './stopconsole.js';
import { installFlares } from './flares.js';
import { installFlashlight } from './flashlight.js';
import { installPhotos } from './photos.js';
import { installSchedBook } from './schedbook.js';
import { installTrafficDir } from './trafficdir.js';
import { installAAR } from './aar.js';
import { installLeftFlares } from './leftflares.js';
import { installFootChase } from './footchase.js';
import { installPerimeter } from './perimeter.js';
import { installCaseReview } from './casereview.js';
import { installCarTalk } from './cartalk.js';
import { installTopics } from './topics.js';
import { installVarietyDirector } from './vdir.js';
import { installNudges } from './nudges.js';
import { installHowTo } from './howto.js';
import { appearOpts } from './appearance.js';
import { installLearnFlow } from './learnflow.js';
import { installVariety } from './variety.js';
import { installMemory } from './memory.js';
import { installFinale } from './finale.js';
import { installCalendar } from './calendar.js';
import { installGroups } from './groups.js';
import { installPath } from './path.js';
import { installPacing } from './pacing.js';
import { installSubjects } from './subjects.js';
import { NPCS2 } from './people2.js';
import { HEART, HEART_TIER, CALLER as CALLER_SAYS } from './heart.js';
import { installEpic } from './epic.js';
import { installOnboard } from './onboard.js';
import { installFeel } from './feel.js';
import { installSafe } from './safe.js';
import { installNGPlus } from './ngplus.js';
import { installPremium } from './premium.js';
import { installCoop, QUICK_EXTRA } from './coop.js';
import { installDispatchSeat } from './dispatchseat.js';
import { installSquadRoom } from './squadroom.js';
import { installCityLog } from './citylog.js';
import { installRewards } from './rewards.js';
import { installCity } from './city.js';
if (QUICK.length < 10) QUICK.push(QUICK_EXTRA);
SIDE2.forEach((q) => { if (!SIDE.some((o) => o.id === q.id)) SIDE.push(q); }); SIGNATURE.forEach((q) => { if (!SIDE.some((o) => o.id === q.id)) SIDE.push(q); }); SAGAS.forEach((q) => { if (!SIDE.some((o) => o.id === q.id)) SIDE.push(q); }); SAGA_LORE.forEach((e) => { if (!LORE.some((o) => o.id === e.id)) LORE.push(e); });
TALES.forEach((q) => { if (!SIDE.some((o) => o.id === q.id)) SIDE.push(q); }); TALE_LORE.forEach((e) => { if (!LORE.some((o) => o.id === e.id)) LORE.push(e); }); Object.assign(QITEMS, TALE_ITEMS);
ACT2.forEach((q) => { if (!SIDE.some((o) => o.id === q.id)) SIDE.push(q); }); UNIT_QUESTS.forEach((q) => { if (!SIDE.some((o) => o.id === q.id)) SIDE.push(q); }); /* the specialty units' own quests (units.js) */ ACT2_LORE.forEach((e) => { if (!LORE.some((o) => o.id === e.id)) LORE.push(e); }); Object.assign(QITEMS, ACT2_ITEMS);
SET_NOTES.forEach((n) => { if (!NOTES.some((o) => o.id === n.id)) NOTES.push(n); }); NOTE_SETS.forEach((c) => LORE.push({ id: 'c_' + c.id, when: 'note:' + c.d, title: c.title, text: c.find + ' ' + ACT2_ITEMS[c.item].read }));
NOTES.forEach((n) => { if (!LORE.some((o) => o.id === n.id)) LORE.push({ id: n.id, when: 'note:' + n.d, title: n.title, text: n.text }); });
// older side cases hand the radio to the district's own officer instead of Sgt. Castillo
(() => { const nm = { duarte: 'Cpl. Duarte', whitfield: 'Sgt. Whitfield', saito: 'Sgt. Saito' }, swap = (to) => (L) => (L || []).forEach((l) => { if (!Array.isArray(l)) return; if (l[0] === 'choice') return l[1].forEach((o) => swap(to)(o.reply)); if (l[0] === 'castillo') l[0] = to; if (typeof l[1] === 'string') l[1] = l[1].replace(/Sgt\. Castillo|Castillo/g, nm[to]); });
  for (const to in RECAST) RECAST[to].forEach((id) => { const q = SIDE.find((x) => x.id === id); if (!q) return; const sw = swap(to); sw(q.offer); q.steps.forEach((st) => { if (st.who === 'castillo') st.who = to; st.goal = st.goal.replace(/Sgt\. Castillo|Castillo/g, nm[to]); sw(st.say); sw(st.after); }); }); })();
// every side case, expanded (sidex.js): its original steps stay, in order, with new ones around them
for (const id in EXPAND) { const q = SIDE.find((x) => x.id === id); if (!q || q.expanded) continue; const e = EXPAND[id], orig = q.steps.slice();
  if (e.offer) q.offer = (q.offer || []).concat(e.offer);
  q.steps = e.steps.map((st) => { if (st.o == null) return st; const b = orig[st.o]; if (!b) return null; const { o, pre, add, ...rest } = st; return Object.assign(b, rest, { say: (pre || []).concat(rest.say || b.say || [], add || []) }); }).filter(Boolean); q.expanded = 1; }
for (const k in EXP_MEMORY) TALE_MEMORY[k] = (TALE_MEMORY[k] || []).concat(EXP_MEMORY[k]);
for (const k in MEMORY3) TALE_MEMORY[k] = (TALE_MEMORY[k] || []).concat(MEMORY3[k]); // the last thirty regulars remember their stories
rememberAll(TALE_MEMORY); // and every choice you made with them comes back (fallout.js)
// another main story (tale.js): what the regulars say about the Gray Sedan case ('main:' lines) is that story's; the
// chosen story brings its own, and its words for the things side cases mention (the gray sedan becomes its clue)
if (VTALE) { for (const k in TALE_MEMORY) TALE_MEMORY[k] = TALE_MEMORY[k].filter((m) => !/^main:/.test(m[0])); for (const k in VTALE.MEMORY || {}) TALE_MEMORY[k] = (VTALE.MEMORY[k] || []).concat(TALE_MEMORY[k] || []); }
// the side cases outside Central belong to that district's sergeant, in person too (Castillo is your training officer;
// she stays in the main story, the sagas and her own stories)
(() => { const sw = (L, to, nm) => (L || []).forEach((l) => { if (!Array.isArray(l)) return; if (l[0] === 'choice') return l[1].forEach((o) => sw(o.reply, to, nm)); if (l[0] === 'castillo') { l[0] = to; if (typeof l[1] === 'string') l[1] = l[1].replace(/Sgt\. Castillo|Castillo/g, nm); } });
  SIDE2.concat(SIDE.filter((q) => ['wallet', 'clock', 'ghostcar', 'ruth', 'gameday', 'garden', 'lunch', 'whistle', 'exhibit', 'pike'].includes(q.id))).forEach((q0) => { const q = SIDE.find((x) => x.id === q0.id) || q0; if (!(q.d >= 1) || /^(ledger|rival)/.test(q.id)) return; const sg = sergeantOf(q.d), to = sg.id, nm = 'Sgt. ' + sg.short;
    sw(q.offer, to, nm); (q.steps || []).forEach((st) => { if (st.who === 'castillo') st.who = to; if (st.npc === 'castillo') st.npc = to; st.goal = st.goal.replace(/Sgt\. Castillo|Castillo/g, nm); sw(st.say, to, nm); sw(st.after, to, nm); }); }); })();
// every district runs its own radio: in side stories outside Central, Castillo's radio lines go to that district's
// sergeant (she's your training officer, not every district's supervisor). Lines where she's there in person stay hers.
(() => { const radioSwap = (L, to) => (L || []).forEach((l) => { if (!Array.isArray(l)) return; if (l[0] === 'choice') return l[1].forEach((o) => radioSwap(o.reply, to)); if (l[0] === 'castillo' && typeof l[1] === 'string' && /^\(over the radio\)/.test(l[1])) l[0] = to; });
  SIDE.forEach((q) => { if (q.d == null || q.d < 1) return; const to = sergeantOf(q.d).id; radioSwap(q.offer, to); (q.steps || []).forEach((st) => { radioSwap(st.say, to); radioSwap(st.after, to); }); }); })();
MAIN_ADDS.forEach((m) => { for (const ch of CHAPTERS) { const st = ch.steps.find((x) => x.goal === m.goal); if (!st) continue; if (m.add) st.say = m.pre ? m.add.concat(st.say || []) : (st.say || []).concat(m.add); if (m.give) st.give = m.give; if (m.take) st.take = m.take; if (m.twist) st.twist = m.twist; break; } }); LORE2.forEach((e) => { if (!LORE.some((o) => o.id === e.id)) LORE.push(e); }); LORE_PLACES.concat(LORE_PEOPLE).forEach((e) => { if (!LORE.some((o) => o.id === e.id || o.when === e.when)) LORE.push(e); });
// the rebuilt main story: new scenes play before the step they lead into (see mainx.js)
for (const k in MAIN_PRE) { const j = k.indexOf('|'), ch = CHAPTERS.find((c) => c.d === +k.slice(0, j)), st = ch && ch.steps.find((x) => x.goal === k.slice(j + 1)); if (st && MAIN_PRE[k].length) st.pre = MAIN_PRE[k]; }
// the chosen story reaches into the side cases (tale.js): its own side cases join, the ones that only make sense in
// another story step aside, the clues side cases hand over become this story's clues, and a case can be rewritten
if (VTALE) { const KEEPK = { id: 1, set: 1, if: 1, unless: 1, onlyIf: 1, skipIf: 1, who: 1, giver: 1, at: 1, npc: 1, give: 1, take: 1, need: 1, k: 1 }, sw = VTALE.SWAP || [];
  const fix = (x) => { if (typeof x === 'string') return sw.reduce((a, [re, to]) => a.replace(re, to), x); if (Array.isArray(x)) { for (let n = 0; n < x.length; n++) x[n] = fix(x[n]); return x; } if (x && typeof x === 'object' && !(x instanceof RegExp)) { for (const k in x) if (!KEEPK[k] && typeof x[k] !== 'function') x[k] = fix(x[k]); } return x; };
  for (let n = SIDE.length - 1; n >= 0; n--) if ((VTALE.HIDE || []).indexOf(SIDE[n].id) >= 0) SIDE.splice(n, 1);
  (VTALE.SIDE || []).forEach((q) => { if (!SIDE.some((o) => o.id === q.id)) SIDE.push(q); }); if (sw.length) SIDE.forEach(fix);
  for (const id in VTALE.PATCH || {}) { const q = SIDE.find((o) => o.id === id); if (q) try { VTALE.PATCH[id](q); } catch (e) {} } }
import { DCAST, DPEOPLE, DINTRO, dcast, sergeantOf, officerOf } from './districts.js';
import { EXPAND, EXP_CAST, EXP_MEMORY } from './sidex.js';
import { MAIN_PRE, MAIN_CAST } from './mainx.js';
import { ARC_CAST } from './friendsx.js';
import { EMO, EMO_LABEL, HEAVY_EMO, emoOf, contrast } from './emotions.js';
import { installRecap } from './recap.js';
import { installCallVoice } from './callvoice.js';
import { installConduct } from './conduct.js';
import { persona } from './persona.js';
import { installCreator, HAIR_M, HAIR_F, HAIRC, SKINS } from './creator.js';
import { installUnits, UNIT_QUESTS, UNIT_CAST } from './units.js';
import { installInvestigate, installColdCases } from './investigate.js';
import { installBriefing } from './brief.js';
import { installIntranet } from './intranet.js';
import { installSplash } from './splash.js';
import { installCinema } from './cinema.js';
import { installStoryCine } from './storycine.js';
import { installFullMap } from './fullmap.js';
import { installPins, PIN_KINDS } from './pins.js';
import { installCineSound } from './cinesound.js';
import { installRareFinds, RARE_CAST } from './rarefinds.js';
import { installSpend } from './spend.js';
import { installReach } from './reach.js';
import { ARCS } from './friends.js';
import { createMusic } from './music.js';
import { createScore, fetchDecode, soundtrackURLs } from './score.js';
import { THREADS, HEARD, heardKind } from './convo.js';
import { callExchange } from './callx.js';
import { CIT, BUSK as BUSKL, TRUCK } from './citizens.js';
import { thinkGroup } from './thinkcall.js';
import { PC_BUILD } from './build.js';
// rec 69: the talk text (about 340 KB of lines in talkvoice, talkmore, talkreply and calltone) is not needed on the title
// screen, so it loads just after the title is up, in idle time, instead of being parsed before the first frame. Every use
// already falls back to the older lines while it isn't there, and starting a shift asks for it too (it is long done by then).
let TALK = {}, PLAY = {}, REACT = {}, LIKE = {}, FIRST = {}, TALKP = null;
function loadTalk() { if (!TALKP) TALKP = Promise.all([import('./talkvoice.js'), import('./talkreply.js'), import('./calltone.js')]).then(([a, b, c]) => { TALK = a.TALK; PLAY = b.PLAY; REACT = b.REACT; LIKE = b.LIKE; FIRST = c.FIRST; }, (e) => { TALKP = null; console.warn('talk lines', e); }); return TALKP; }
import { BRANCHES, SKILLS, skillById, skillPoints, canLearn } from './skills.js';
import { installBuilds } from './builds.js';
import { installOffTime } from './offtime.js';
import { installSergeant } from './sergeant.js';
import { installCerts } from './certs.js';
import { installCareers } from './careers.js';
import { installHooks } from './hooks.js';
import { installLassiter } from './lassiter.js';
import { installRumors, LEAD_ONLY } from './rumors.js';
import { rememberAll, installFallout, FALLOUT } from './fallout.js';
import { installDilemmas, DL_FALLOUT } from './dilemmas.js';
import { installHolding } from './holding.js';
import { installRecall } from './recall.js';
Object.assign(FALLOUT, DL_FALLOUT); // what you chose on a call with no right answer comes back (PLAN100 item 15)
import { installTouch } from './touch.js';
import { installPaper, nicknameOf } from './paper.js';
import { installPlaytest } from './playtest.js';
import { installShared } from './shared.js';
import { installVignettes } from './vignettes.js';
import { guideHtml } from './guide.js';
import { installFailure } from './failure.js';
import { installLifeday } from './lifeday.js';
import { installCastbook } from './castbook.js';
import { installPractice } from './practice.js';
import { boardHTML } from './board.js';
import { installStage } from './stage.js';
import { installTeach } from './teach.js';
import { installSeasons } from './seasons.js';
import { installCitySound } from './citysound.js';
import { installNightRun } from './nightrun.js';
import { pickFresh, LAST_FRESH } from './fresh.js';
import { CALLS as VO_CALLS } from './vodata.js';
import { ITEMS, RARITY, SLOTS, OUTFITS, itemById, slotOf, roll, reveal, holdReveals, collectionHTML, equipHTML, itemCardHTML, gearTotals, looks } from './items.js';
import { installGLPost } from './glpost.js';
import { makeGL2D } from './gpu2d.js';
import { makeLightTiles } from './nightlayers.js';
import { ENTER, buildInterior, drawFloor, drawFurn, staffDraw, staffLook, visitorDraw, STAFF_LINES } from './interiors.js';

const $ = (id) => document.getElementById(id);
const LOREPOPS = document.getElementsByClassName('lorePop'), TCARDS = document.getElementsByClassName('tCard'); // live lists: their length is the check (pass 39)
const esc = (t) => String(t == null ? '' : t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const S = L.loadState();
// specialty units are earned now (units.js): every save starts back in Patrol once, and keeps only units it has earned
if (!S.unitsV) { S.unit = 'patrol'; S.units = { patrol: 1 }; S.unitsV = 1; } S.units = S.units || { patrol: 1 }; S.units.patrol = 1; if (!S.units[S.unit]) S.unit = 'patrol';
S.gear = S.gear || {}; S.outfit = OUTFITS[S.outfit] ? S.outfit : 'std'; if (S.flair) { delete S.flair; } if (S.items && S.items.vest && !S.gear.uniform) S.gear.uniform = 'vest';
// the street canvas is opaque (every frame paints it edge to edge), so the browser can skip blending it over the page
const cv = $('view'), CTX2 = cv.getContext('2d', /[?&]lowlat\b/.test(location.search) ? { alpha: false, desynchronized: true } : { alpha: false }); let ctx = CTX2; /* the GPU city renderer (gpu2d.js) stands in for it during a frame when it is on */ /* rec 109: ?lowlat tries the low-latency canvas, for measuring input delay; off by default (it can tear) */ /* the street is painted edge to edge every frame (the ground buffer is opaque too): an opaque canvas lets the browser lay it down without blending it over the page */
const DRS = { k: 1, ts: [], at: 0, refresh: 16.7, hz: 0 }; let DLGE = null; // dynamic resolution state (see drsTick)
// measure the screen's refresh rate once, right away, while almost nothing is drawing (a 120 Hz phone shows ~8.3 ms frames)
function measureHz() { let n = 0, prev = 0; const d = []; const f = (t) => { if (document.hidden) return; if (prev) d.push(t - prev); prev = t; if (++n < 45) requestAnimationFrame(f); else { d.sort((a, b) => a - b); const hz = Math.max(6.5, Math.min(17.5, d[Math.floor(d.length * .25)] || 16.7)); if (!DRS.hz || Math.abs(hz - DRS.hz) > 1) DRS.hz = hz; } }; requestAnimationFrame(f); }
measureHz();
// rec 89: power saver, efficiency mode or a move to another monitor can change the refresh rate mid-session, so it is
// measured again when the game comes back into view or focus, and when the window moves to a screen of another size
{ let lastM = 0; const again = () => { const t = Date.now(); if (document.hidden || t - lastM < 4000) return; lastM = t; setTimeout(measureHz, 600); }; addEventListener('focus', again); document.addEventListener('visibilitychange', again); let sw = screen.width; addEventListener('resize', () => { if (screen.width !== sw) { sw = screen.width; again(); } }); }
const lc = document.createElement('canvas'), LX2 = lc.getContext('2d'), glc = document.createElement('canvas'), GX2 = glc.getContext('2d'); let lx = LX2, gx = GX2; /* with the GPU city on, the dark and the glows are drawn on the GPU too (gpu2d.js) */
let LGL = null, GGL = null;
let GPREV = null; const LT = makeLightTiles(32), LT_OFF = /[?&]ltoff\b/.test(location.search); /* the night layers, copied only where a light reaches (nightlayers.js); &ltoff: the old full stretch */
let W = null, G = null, SPR = [], NIGHT = false, net = null, others = {}, myUid = '';
const PITCH = 'A cop show you learn from, where doing it right is the cool thing.'; // the one line on every screen that matters: the title, the first minute, the page description
let CALM = /[?&]calm\b/.test(location.search); /* calm test mode (PLAN100 item 98): the city's own interruptions (unit leads, rumors, nudges, seasons, rare finds, street flaggers, random events) wait; only what the test does happens */
let FACTD0 = null; // the district's facts done at the last HUD update (PLAN100 item 25)
let QUIET_T = 0; // when the street last stopped being quiet (a dialogue, a card); scenes between calls wait for a lull
// zUser is the zoom the player chose; zMul is a short effect (a punch-in); cam.z eases toward zUser x zMul (or a cinematic's zoom)
let EXA = null, EXK = null, exDirty = 0, exT = 0, REW = null, CITY = null;
const weekKeyFn = () => { const d = new Date(), j = new Date(Date.UTC(d.getUTCFullYear(), 0, 1)), w = Math.ceil(((d - j) / 864e5 + j.getUTCDay() + 1) / 7); return d.getUTCFullYear() + 'w' + String(w).padStart(2, '0'); };
const LEAD = { x: 0, y: 0, px: null, py: null };
let cam = { x: 0, y: 0, z: 1, zUser: 1, zMul: 1, free: false }, dpr = 1, DPRB = 1, cw = 0, ch = 0;
const P = { x: 0, y: 0, path: [], face: 1, moving: false, inCar: false, dir: 0, onArrive: null };
let OCOUNT = 0; let pcar = null, peds = [], traffic = [], citizens = [], infos = [], observes = [], call = null, scene = null, clock = 0, nextCall = 15, paused = false, toastT = 0;
const shiftOf = () => SHIFTS.find((s) => s.id === S.shift) || SHIFTS[0];
// ---------- specialty unit: stats and perks ----------
const unitOf = (id) => UNITS.find((u) => u.id === id) || UNITS[0];
const U = () => unitOf(S.unit);
const DBL = { k9: [18], neg: [4, 7, 14, 15], marine: [11, 16], brt: [9, 10], det: [3, 13], sro: [9, 12] }; // lessons whose calls pay double
// unit stats plus whatever gear is equipped (capped at 7)
let CONDM = () => null; // discipline debuffs (conduct.js), added to the gear totals
let GT = {}; const refreshGear = () => { GT = gearTotals(S); { const m = CONDM(); if (m) Object.keys(m).forEach((k) => { GT[k] = (GT[k] || 0) + m[k]; }); } Object.keys(S.skills || {}).forEach((id) => { const k = skillById(id); if (k && k.perk) Object.keys(k.perk).forEach((p) => { GT[p] = (GT[p] || 0) + k.perk[p]; }); });  if (CERTX && CERTX.has('vo')) GT.drive = (GT.drive || 0) + 10; /* Vehicle Operations certification */ if (typeof SPEND !== 'undefined' && SPEND) { const m = SPEND.perks(); Object.keys(m).forEach((k) => { GT[k] = (GT[k] || 0) + m[k]; }); } /* training courses you paid for */ };
let CERTX = null;
const hasSk = (id) => !!(S.skills || {})[id];
// stats are read many times a frame (spot radius per hidden spot, call pay, call wait): they're rebuilt only when the
// gear totals or the unit change, not on every read
let STC = null, STG = null, STU = null;
const ST = () => { const u = U(); if (STC && STG === GT && STU === u) return STC; const b = u.st, o = {}; Object.keys(b).forEach((k) => { o[k] = Math.max(1, Math.min(7, b[k] + (GT[k] || 0))); }); STC = o; STG = GT; STU = u; return o; };
const gp = (k) => GT[k] || 0;
const rapMult = () => 1 + (ST().rap - 3) * .1;
const spotR = () => (3 + ST().per * .8) * (S.unit === 'k9' ? 2 * (CITY ? CITY.animalMult() : 1) : 1) + gp('spot');
const callWait = () => 90 + ST().com * 20 + gp('wait') + (typeof OT !== 'undefined' ? OT.callWaitBonus() : 0); // game minutes before another unit takes the call
function callMult(c) { const u = U(); let m = (c.prio <= 2 ? 1 + (ST().tac - 3) * .1 : 1) * (1 + gp('rpCall') / 100); if (u.id === 'swat' && c.prio === 1) m *= 1.5; if (u.id === 'patrol') m *= 1.1; if ((DBL[u.id] || []).indexOf(c.les) >= 0) m *= 2; if (S.shift === 'night' && CERTX && CERTX.has('night')) m *= 1.15; return m; }
// the cadet's idles (interaction rec 72): after seven still seconds, a small action every few seconds: the radio, arms
// crossed, the notebook. Each is one cached pose, so standing around costs nothing more than standing still.
let IDLE0 = 0, ME_G = ''; const IDLES = [['mic'], ['cross'], ['hold', 'clipboard'], ['cross']];
let pboat = null; const K9 = { x: 0, y: 0, face: 1, moving: false, still: 0 }; let DOORT = -1e9, MICT = -1e9, ACTP = { g: '', until: 0 };

// ---------- sound (tiny synth, no files) ----------
let AC = null; const audio = () => { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } return AC; };
// rec 79: at most a handful of sound effects at once (low-end phones glitch past 10 to 15 sources); one over the cap is
// skipped, which is never noticed under the others
const SFXCAP = navigator.maxTouchPoints > 0 && Math.min(screen.width, screen.height) < 900 ? 10 : 24; let SFXN = 0;
function sfxOk(node) { globalThis.__sfxAt = performance.now(); /* PLAN100 item 1: the answer-back fills in only when a click made no sound of its own */ if (SFXN >= SFXCAP) return false; SFXN++; node.onended = () => { SFXN--; }; return true; }
globalThis.__sfxOk = sfxOk;
function beep(f, d, type, v, when) { if (!S.sound) return; const a = audio(); if (!a) return; const o = a.createOscillator(); if (!sfxOk(o)) return; const g = a.createGain(); o.type = type || 'square'; o.frequency.value = f; const vv = (v || .04) * (S.cfg ? S.cfg.sfx : 1); o.connect(g); g.connect(a.destination); const t = a.currentTime + (when || 0); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vv, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + Math.max(.03, d)); o.start(t); o.stop(t + d + .03); }
const chirp = (who) => { let v = S.cfg && S.cfg.vRadio != null ? S.cfg.vRadio : 1; if (!v) return; let f = 1; if (who) { let h = 7; for (const ch of String(who)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; f = .86 + (h % 9) * .035; } const mu = typeof inside !== 'undefined' && inside ? .55 : 1; v *= mu;
  beep(1400 * f * (mu < 1 ? .8 : 1), .06, 'square', .03 * v); beep(1900 * f * (mu < 1 ? .8 : 1), .07, 'square', .03 * v, .07); if (Math.random() < .5) beep(95 + Math.random() * 60, .05, 'sawtooth', .012 * v, .16); };
// feedback that lands: a good call gets a piece of the theme, a small punch-in of the camera and, now and then, a word
// from whoever is riding with you; a miss gets a soft falling note, never a buzzer. Kept light so it never wears thin:
// the partner speaks at most every few seconds, and the camera move respects reduced motion.
let NODT = -1e9, PUNCHT = 0;
const NODS = { walsh: ['That\'s it.', 'Huh. Textbook.', 'Good. I can stop worrying.', 'Yep. That one.', 'Nice. Don\'t let it go to your head.'],
  park: ['Oh, nice. Writing that down.', 'That was good. Like, really good.', 'Okay, yes. That\'s the book.', 'Wow. Teach me that later.'],
  castillo: ['Good.', 'That\'s how it\'s done.', 'Clean.', 'Keep doing that.', 'Right call.'] };
// restart a CSS animation without forcing a layout: drop the class now, put it back two frames later (the old way read
// offsetWidth in between, which made the browser lay out the whole page on the spot, on every radio line and dialogue line)
function replay(el, cls, drop) { if (!el) return; if (drop) el.classList.remove(...drop); el.classList.remove(cls); const t = (el._rp = (el._rp || 0) + 1); requestAnimationFrame(() => requestAnimationFrame(() => { if (el._rp === t) el.classList.add(cls); })); }
function nod(text, who) { let el = document.getElementById('nod'); if (!el) { el = document.createElement('div'); el.id = 'nod'; document.body.appendChild(el); } el.innerHTML = '<b>' + esc(who) + '</b> ' + esc(text); el.classList.remove('on'); cancelAnimationFrame(el._r); el._r = requestAnimationFrame(() => el.classList.add('on')); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('on'), 2200); }
// Feel (recs 37, 38, 40): a hit pause on big right answers, one short sound per kind of thing, and a camera that leans
// toward what you're about to use. Loop: every action answers back. Cheap: a timestamp, a few oscillator notes, and a
// nearest-target check four times a second.
let HITP = 0; function hitPause(ms) { HITP = performance.now() + (ms || 120); const f = document.getElementById('hitFx') || Object.assign(document.body.appendChild(document.createElement('div')), { id: 'hitFx' }); f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); }
const SIGS = { lead: [[880, .06], [1175, .09, .07]], touch: [[1568, .05], [2093, .08, .06]], reg: [[440, .08], [554, .1, .08]], call: [[660, .05], [660, .05, .09]], corner: [[784, .06], [988, .06, .07], [1319, .1, .14]] };
function sig(k) { if (!S.sound) return; (SIGS[k] || []).forEach(([f, d, t]) => beep(f, d, 'triangle', .035, t || 0)); }
const LEAN = { x: 0, y: 0, tx: 0, ty: 0, t: 0 };
function leanTick(dt) { if ((LEAN.t -= dt) <= 0) { LEAN.t = .25; LEAN.tx = LEAN.ty = 0; if (W && !P.inCar && !inside && S.cfg.motion !== false && !CUT) { let best = null, bd = 2.6; for (const r of regs) { const d = Math.hypot(r.x - P.x, r.y - P.y); if (d < bd && d > .4) { bd = d; best = r; } } if (best) { const [ax, ay] = iso(P.x, P.y), [bx, by] = iso(best.x, best.y), k = .22 * (1 - bd / 2.6) + .1; LEAN.tx = Math.max(-40, Math.min(40, (bx - ax) * k)); LEAN.ty = Math.max(-30, Math.min(30, (by - ay) * k)); } } }
  const kl = 1 - Math.exp(-dt * 2.2); LEAN.x += (LEAN.tx - LEAN.x) * kl; LEAN.y += (LEAN.ty - LEAN.y) * kl; }
const good = () => { const streak = typeof COMBO === 'number' ? COMBO : 0; if (S.sound && music && music.sting) music.sting(streak >= 3 ? 'grade' : 'accept'); else { beep(660, .12, 'triangle', .05); beep(880, .18, 'triangle', .05, .1); }
  if (S.cfg && S.cfg.motion !== false) PUNCHT = .45;
  const now = performance.now(); if (now - NODT > 9000 || streak === 3 || streak === 5) { NODT = now; const pt = VAR && VAR.partner ? VAR.partner() : null, key = pt && NODS[pt.k] ? pt.k : 'castillo', who = pt && pt.p && pt.p.name ? pt.p.name.replace(/^Ofc\. /, '') : 'Sgt. Castillo', L0 = NODS[key];
    nod(streak >= 3 ? streak + ' in a row. ' + L0[(Math.random() * L0.length) | 0] : L0[(Math.random() * L0.length) | 0], who); } };
const bad = () => { beep(392, .14, 'triangle', .035); beep(330, .22, 'triangle', .03, .12); };
let sirenT = 0;

// ---------- pathfinding (A*, 8 directions for walking, 4 for driving) ----------
let ASB = null;
function astar(sx, sy, tx, ty, pass, diag, move) {
  sx = Math.floor(sx); sy = Math.floor(sy); tx = Math.floor(tx); ty = Math.floor(ty);
  if (!pass(tx, ty)) { const alt = nearest(tx, ty, pass); if (!alt) return null; [tx, ty] = alt; }
  /* the search buffers live across calls; a generation stamp marks which entries belong to this search, so nothing is allocated or cleared per path */
  const NN = N * N; if (!ASB || ASB.n !== NN || ASB.gen > 4e9) ASB = { n: NN, g: new Float32Array(NN), came: new Int32Array(NN), seen: new Uint32Array(NN), shut: new Uint32Array(NN), gen: 0 };
  const gen = ++ASB.gen, G = ASB.g, came = ASB.came, seen = ASB.seen, shut = ASB.shut, heap = [], hf = [];
  const gS = (k) => (seen[k] === gen ? G[k] : 1e9), setG = (k, v, c) => { G[k] = v; came[k] = c; seen[k] = gen; };
  const h = (x, y) => { const dx = Math.abs(tx - x), dy = Math.abs(ty - y); return diag ? Math.max(dx, dy) + .414 * Math.min(dx, dy) : dx + dy; };
  const push = (k, f) => { heap.push(k); hf.push(f); let i = heap.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (hf[p] <= hf[i]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; [hf[p], hf[i]] = [hf[i], hf[p]]; i = p; } };
  const pop = () => { const top = heap[0], lk = heap.pop(), lf = hf.pop(); if (heap.length) { heap[0] = lk; hf[0] = lf; let i = 0; for (;;) { const l = i * 2 + 1, r = l + 1; let m = i; if (l < heap.length && hf[l] < hf[m]) m = l; if (r < heap.length && hf[r] < hf[m]) m = r; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; [hf[m], hf[i]] = [hf[i], hf[m]]; i = m; } } return top; };
  const s0 = sy * N + sx, goal = ty * N + tx; if (s0 < 0 || s0 >= NN) return null; setG(s0, 0, -1); push(s0, h(sx, sy)); let guard = 0;
  const dirs = diag ? [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]] : [[1, 0], [-1, 0], [0, 1], [0, -1]];
  while (heap.length && guard++ < 40000) {
    const k = pop(); if (shut[k] === gen) continue; shut[k] = gen;
    if (k === goal) { const out = []; let c = k; while (c !== s0 && c >= 0) { out.push([c % N + .5, Math.floor(c / N) + .5]); c = came[c]; } return out.reverse(); }
    const x = k % N, y = (k - x) / N;
    for (const [dx, dy] of dirs) {
      const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= N || ny >= N) continue; const nk = ny * N + nx; if (shut[nk] === gen || !pass(nx, ny) || (move && !move(x, y, dx, dy))) continue;
      if (dx && dy && (!pass(x + dx, y) || !pass(x, y + dy))) continue;
      const ng = G[k] + (dx && dy ? 1.414 : 1); if (ng < gS(nk)) { setG(nk, ng, k); push(nk, ng + h(nx, ny)); }
    }
  }
  return null;
}
function nearest(x, y, pass) { for (let r = 1; r < 8; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (pass(x + dx, y + dy)) return [x + dx, y + dy]; return null; }
const pedPass = (x, y) => { const v = W.at(x, y); return (v === T.WALK || v === T.PLAZA) && !W.blocked.has(y * N + x); };
const roadPass = (x, y) => W.at(x, y) === T.ROAD && !W.blocked.has(y * N + x);
// keep right: every road is two tiles wide, one lane each way, with the centre line between them. Eastbound (+x) uses the
// southern row, westbound the northern; southbound (+y) the western column, northbound the eastern. Turns happen inside the
// 2x2 intersection by the same rule, so right turns are tight and left turns swing through the middle.
const laneMove = (x, y, dx, dy) => dx ? (y % 11 > 1 ? true : dx > 0 ? y % 11 === 1 : y % 11 === 0) : (x % 11 > 1 ? true : dy > 0 ? x % 11 === 0 : x % 11 === 1);
const roadRoute = (c, x, y) => astar(c.x, c.y, x, y, roadPass, false, laneMove) || astar(c.x, c.y, x, y, roadPass, false); // dead ends: allow the U-turn

// ---------- loading a district ----------
// the hour on the shift clock drives daylight, shadows and lit windows (midshift goes from day into night)
let ATTRACT = false, attractHour = 21.4;
const hourNow = () => (ATTRACT ? attractHour : (shiftOf().start + clock / 60) % 24);
const isNight = (h) => h >= 18 || h < 6; // windows come on with the streetlights at dusk (they waited until 1845, under a sky already going dark)
function sunFor(h) { return isNight(h) ? { len: 0, a: 0 } : { len: Math.round(18 + Math.abs(h - 12.5) * 6), a: .2 }; }
let SUN = null, SPR_LIT = 1, lampT = 0;
// building sprites are drawn the first time they come on screen and dropped again when long unseen
function buildSprites() {
  const h = hourNow(); NIGHT = isNight(h); SUN = sunFor(h); setSun(inside ? 0 : SUN.len); SPR_LIT = !NIGHT ? 0 : h >= 18 && h < 23 ? 1.5 : h >= 23 || h < 2 ? 1 : .5; lampsUpdate(h);
  SPR = W.buildings.map((b) => { const A = iso(b.x, b.y), Bp = iso(b.x + b.w, b.y), C = iso(b.x + b.w, b.y + b.d), Dp = iso(b.x, b.y + b.d), ex = b.dome ? 60 : 30;
    return { b, depth: b.x + b.w - 1 + b.y + b.d - 1 + .9, bx: Dp[0] - 6, by: A[1] - b.h - ex, bw: Bp[0] - Dp[0] + 80, bh: C[1] - A[1] + b.h + ex + 40, canvas: null, lights: [] }; });
}
// when the hour changes the light changes: sprites are marked stale and redrawn a few per frame, still showing the old drawing until then
let RELIT = 0;
function relightSprites() { const h = hourNow(); NIGHT = isNight(h); SUN = sunFor(h); setSun(inside ? 0 : SUN.len); SPR_LIT = !NIGHT ? 0 : h >= 18 && h < 23 ? 1.5 : h >= 23 || h < 2 ? 1 : .5; lampsUpdate(h); SPR.forEach((s) => { if (s.canvas) s.stale = 1; }); }
// a building on screen with no drawing yet is painted right away (never a pop-in); relights and buildings just off
// screen go to the sprite worker, and the old drawing stays up until the new one arrives
function spriteOf(s) {
  if (!s.canvas) { s.stale = 0; setSprite(s, drawBuilding(s.b, NIGHT ? SPR_LIT : false, SUN)); }
  else if (s.stale && !s.pending) { if (SPRW) sprAsk(s); else if (RELIT < 3) { RELIT++; s.stale = 0; setSprite(s, drawBuilding(s.b, NIGHT ? SPR_LIT : false, SUN)); } }
  s.used = performance.now(); return s; }
function setSprite(s, r) { if (s.canvas && s.canvas.close) s.canvas.close(); s.canvas = r.canvas; s.x = r.x; s.y = r.y; s.lights = r.lights; s.res = RES; }
let SPRW = null, SPRN = 0; const SPRJ = new Map();
try { if (typeof OffscreenCanvas !== 'undefined' && !/[?&]noworker\b/.test(location.search)) { SPRW = new Worker(new URL('./sprw.js', import.meta.url), { type: 'module' }); SPRW.onmessage = (e) => { const d = e.data; if (d.tmap != null) { TMW.delete(d.tmap); if (d.lots && !TMAP[d.tmap]) TMAP[d.tmap] = d.lots; return; } /* another district's blocks, laid out off the main thread for the trust map */ const s = SPRJ.get(d.id); SPRJ.delete(d.id); if (!s) { if (d.bmp) d.bmp.close(); return; } s.pending = 0; if (d.fail) { SPRW = null; return; } if (d.res !== RES || s.gen !== SPRGEN) { if (d.bmp) d.bmp.close(); s.stale = 1; return; } d.bmp.lw = d.lw; d.bmp.lh = d.lh; s.stale = 0; setSprite(s, { canvas: d.bmp, x: d.x, y: d.y, lights: d.lights }); }; SPRW.onerror = () => { SPRW = null; }; } } catch (e) { SPRW = null; }
let SPRGEN = 0;
// a new street's prop sprites go to the worker as soon as the district is built, so the first frames that show them
// don't pixelize on the main thread (the fire engine's door lettering needs the game's fonts, so it stays here)
function sprAsk(s) { if (!SPRW || s.pending || SPRJ.size > 6) return; const id = ++SPRN; s.pending = 1; s.gen = SPRGEN; SPRJ.set(id, s); try { SPRW.postMessage({ id, b: s.b, lit: NIGHT ? SPR_LIT : false, sun: SUN, res: RES }); } catch (e) { SPRJ.delete(id); s.pending = 0; SPRW = null; } }
// never drop a building that was on screen in the last second (dropping visible ones made them flash in and out)
// (every frame: counted in one pass with nothing allocated; the lists are only built on the rare frame that trims)
function trimSprites() { const t = performance.now(); let n = 0, recent = 0; for (let i = 0; i < SPR.length; i++) { const s = SPR[i]; if (!s.canvas) continue; n++; if (t - s.used < 1000) recent++; } const cap = Math.max(recent + 12, Math.round(120 / Math.max(1, RES * RES * .6))); if (n < cap + 20) return; SPR.filter((s) => s.canvas && t - s.used >= 1000).sort((a, b) => a.used - b.used).slice(0, n - cap).forEach((s) => { if (s.canvas && s.canvas.close) s.canvas.close(); s.canvas = null; s.lights = []; }); }
// street lights come on one by one at dusk and go off one by one at dawn; each has its own photocell
let specDark = false; // a blackout special shift: every streetlight is out (special.js)
function lampsUpdate(h) { if (!W || !W.props) return; if (h == null) h = hourNow(); W.props.forEach((p) => { if (p.t !== 'lamp') return; const k = ((p.x * 7.13 + p.y * 3.71) % 1 + 1) % 1; p.on = inside ? true : specDark ? false : (h >= 17.55 + k * .6 || h < 5.7 + k * .7); }); }
function focus() { return ATTRACT || !P ? unIso(cam.x, cam.y) : [P.x, P.y]; }
// ground chunks around the camera
// The street is composed once into a screen-sized buffer (plus a margin) and copied to the screen in one pixel-exact
// stroke. When the camera nears the edge of the buffer, the buffer slides over and only the newly uncovered strip is
// drawn. Same pixels as drawing every chunk every frame, a fraction of the work. While zooming, chunks draw directly.
let GB = null, GBX = null, gbZ = 0, gbStable = 0;
function chunkRange(ix0, iy0, ix1, iy1) {
  const pts = [unIso(ix0, iy0), unIso(ix1, iy0), unIso(ix0, iy1), unIso(ix1, iy1)], M = Math.ceil(N / CH) - 1;
  let mnx = 1e9, mxx = -1e9, mny = 1e9, mxy = -1e9; for (const p of pts) { if (p[0] < mnx) mnx = p[0]; if (p[0] > mxx) mxx = p[0]; if (p[1] < mny) mny = p[1]; if (p[1] > mxy) mxy = p[1]; }
  return [Math.max(0, Math.floor(mnx / CH)), Math.min(M, Math.floor(mxx / CH)), Math.max(0, Math.floor(mny / CH)), Math.min(M, Math.floor(mxy / CH))];
}
// manhole covers are part of the street: painted into each ground chunk once when it is made (also into the
// neighbor a cover overlaps), instead of stamping every cover on screen every frame
function groundChunk(W, cx, cy) {
  const c = drawGround(W, cx, cy); if (W.inside) return c;
  const cvs = c.canvas, k = cvs.width / cvs.lw, g = cvs.getContext('2d'), x0 = Math.max(1, cx * CH - 2), x1 = Math.min(N - 2, (cx + 1) * CH + 2), y0 = Math.max(1, cy * CH - 2), y1 = Math.min(N - 2, (cy + 1) * CH + 2);
  let on = false;
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { if (x % 11 !== 1 || y % 11 !== 6 || W.at(x, y) !== T.ROAD) continue;
    const [sx, sy] = iso(x + .5, y + .5), lx = sx + c.ox - 10, ly = sy + c.oy - 5.5; if (lx > cvs.lw || ly > cvs.lh || lx + 20 < 0 || ly + 11 < 0) continue;
    if (!on) { g.save(); g.setTransform(k, 0, 0, k, 0, 0); on = true; } g.drawImage(MANHOLE || (MANHOLE = manholeSprite()), lx, ly, 20, 11); }
  if (on) g.restore(); return c;
}
// ground chunks are painted by a worker (groundw.js) ahead of the camera and arrive as bitmaps; the main thread only
// paints one itself when a chunk is needed on screen and nobody is painting it yet
let GW = null, GWN = 0; const GWJ = new Map();
try { if (typeof OffscreenCanvas !== 'undefined' && !/[?&]noworker\b/.test(location.search)) { GW = new Worker(new URL('./groundw.js', import.meta.url), { type: 'module' }); GW.onmessage = gwDone; GW.onerror = () => { GW = null; GWJ.clear(); }; } } catch (e) { GW = null; }
function gwAsk(cx, cy) { const k = cx + ',' + cy; if (!GW || !W || W.inside || GWJ.has(k) || GWJ.size >= 3) return false; GWJ.set(k, { did: W.did, gres: GRES, G }); GW.postMessage({ id: ++GWN, did: W.did, cx, cy, gres: GRES }); return true; }
function gwDone(e) {
  const d = e.data, k = d.cx + ',' + d.cy, j = GWJ.get(k); GWJ.delete(k);
  if (d.fail) { GW = null; GWJ.clear(); return; } // the device can't paint off the main thread: everything goes back to the old way
  if (!j || !G || j.G !== G || d.gres !== GRES || !W || W.did !== d.did || G.chunks.has(k)) { if (d.bmp && d.bmp.close) d.bmp.close(); }
  else { d.bmp.lw = d.lw; d.bmp.lh = d.lh; G.chunks.set(k, { canvas: d.bmp, ox: d.ox, oy: d.oy, used: performance.now() }); G.ver = (G.ver || 0) + 1; }
  if (G && !G.idle) { G.idle = 1; idleSoon(groundAhead); }
}
// draw the chunks covering an iso rectangle into g (whose transform is already set); returns false if a chunk was missing
let gMade = 0;
function chunksInto(g, ix0, iy0, ix1, iy1, now, miss) {
  const [cx0, cx1, cy0, cy1] = chunkRange(ix0 - 80, iy0 - 80, ix1 + 80, iy1 + 80); let whole = true;
  for (let cy = cy0; cy <= cy1; cy++) for (let cx = cx0; cx <= cx1; cx++) {
    const k = cx + ',' + cy; let c = G.chunks.get(k);
    if (!c) { if ((gMade >= 1 || GWJ.has(k)) && G.chunks.size > 4) { G.miss = 1; whole = false; if (miss && miss.indexOf(k) < 0) miss.push(k); continue; } c = groundChunk(W, cx, cy); G.chunks.set(k, c); G.ver = (G.ver || 0) + 1; gMade++; }
    c.used = now; g.drawImage(c.canvas, -c.ox, -c.oy, c.canvas.lw, c.canvas.lh);
  }
  return whole;
}
function gbCanvas(old, w, h) { if (old && old.width === w && old.height === h) return old; const c = document.createElement('canvas'); c.width = w; c.height = h; c.g = c.getContext('2d', { alpha: false }); return c; }
// paint a device-pixel rectangle (relative to the iso origin) of the buffer
function gbPaint(b, rx, ry, rw, rh, z, now) {
  if (rw <= 0 || rh <= 0) return true; const g = b.c.g; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.beginPath(); g.rect(rx - b.x, ry - b.y, rw, rh); g.clip();
  g.fillStyle = '#0d1422'; g.fillRect(rx - b.x, ry - b.y, rw, rh); g.setTransform(z, 0, 0, z, -b.x, -b.y);
  const ok = chunksInto(g, rx / z, ry / z, (rx + rw) / z, (ry + rh) / z, now, b.miss); g.restore(); return ok;
}
// the ground buffer wraps around (a ring in both directions): world device pixel x lands at x mod width. Sliding the
// view then paints only the strips that come into view; nothing is copied. (Before, every slide copied the whole
// buffer, about twice the screen in pixels, into a second one: the 20-30 ms hitches on the street.)
const gbMod = (v, m) => ((v % m) + m) % m;
function gbSpan(a, w, m) { const p = gbMod(a, m); return p + w <= m ? [[a, w, p]] : [[a, m - p, p], [a + m - p, w - (m - p), 0]]; } // [world start, length, buffer start]
function torPaint(b, rx, ry, rw, rh, z, now) { if (rw <= 0 || rh <= 0) return true; let ok = true; const W2 = b.c.width, H2 = b.c.height;
  for (const [ax, aw, px] of gbSpan(rx, rw, W2)) for (const [ay, ah, py] of gbSpan(ry, rh, H2)) ok = gbPaint({ c: b.c, x: ax - px, y: ay - py, miss: b.miss }, ax, ay, aw, ah, z, now) && ok; return ok; }
function torBlit(b, sx, sy, vw, vh, tx, ty, f) { const W2 = b.c.width, H2 = b.c.height; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  for (const [ax, aw, px] of gbSpan(sx, vw, W2)) for (const [ay, ah, py] of gbSpan(sy, vh, H2)) { if (f === 1) ctx.drawImage(b.c, px, py, aw, ah, ax + tx, ay + ty, aw, ah); else ctx.drawImage(b.c, px, py, aw, ah, ax * f + tx, ay * f + ty, aw * f, ah * f); } ctx.restore(); }
let GPATH = ''; function groundDraw(z, tx, ty) { GPATH = '';
  // pass 17 (2026-12-02): a room's floor goes down 1:1 on whole pixels once the camera has held a zoom for 24 frames
  // (repainted at that exact scale); while zooming it is stretched as before
  if (G.canvas) { const k = RZ; if (G.canvas.k === k) { const m = ctx.getTransform(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(G.canvas, Math.round(-G.ox * k + m.e), Math.round(-G.oy * k + m.f)); ctx.setTransform(m); return; }
    if (G.fk !== k) { G.fk = k; G.fn = 0; } else if (++G.fn === 24 && inside && W && W.ground === G && k > .3 && k < 4) { try { const r = drawFloor(W, k); if (r && r.canvas && r.ox === G.ox && r.oy === G.oy) G.canvas = r.canvas; } catch (e) {} } /* inside, W is the room */
    ctx.drawImage(G.canvas, -G.ox, -G.oy, G.canvas.lw || G.canvas.width, G.canvas.lh || G.canvas.height); return; }
  const now = performance.now(); let vw = cv.width, vh = cv.height; gMade = 0;
  // the buffer is kept at the zoom without dynamic resolution (zb): when the frame's resolution steps down or up, the
  // same ground is drawn scaled (f) instead of repainting the whole buffer, which took 30-70 ms on a slow device and
  // could keep the resolution stepping (each repaint made a slow frame)
  const zb = cam.z * DPRB, f = z / zb;
  gbStable = zb === gbZ ? gbStable + 1 : 0; gbZ = zb;
  const [cx0, cx1, cy0, cy1] = chunkRange(cam.x - vw / 2 / z - 80, cam.y - vh / 2 / z - 80, cam.x + vw / 2 / z + 80, cam.y + vh / 2 / z + 80);
  if (gbStable < 2 || S.cfg && S.cfg.gbuf === false) { GPATH = 'direct'; GB = null; chunksInto(ctx, cam.x - vw / 2 / z, cam.y - vh / 2 / z, cam.x + vw / 2 / z, cam.y + vh / 2 / z, now); }
  else {
    // the screen, in device pixels measured from the iso origin
    const sx = Math.floor(-tx / f), sy = Math.floor(-ty / f), vwb = Math.ceil(cw * DPRB) + 2, vhb = Math.ceil(ch * DPRB) + 2, /* sized from the screen at full resolution, so a resolution step never resizes (and repaints) it */ m = Math.round(Math.max(vwb, vhb) * .2), bw = vwb + m * 2, bh = vhb + m * 2; z = zb; vw = vwb; vh = vhb;
    if (GB && !GB.whole && GB.ver !== G.ver && GB.z === z && GB.G === G && GB.gen === G.gen && GB.c.width === bw && GB.c.height === bh && GB.miss) {
      // chunks that were missing have come in: paint just their rectangles, not the whole buffer again (on a fresh street
      // the chunks arrive one by one, and repainting everything for each one was most of the first seconds' ground cost)
      const left = []; GB.miss.slice().forEach((k) => { const c = G.chunks.get(k); if (!c) { left.push(k); return; } const x = Math.floor(-c.ox * z) - 1, y = Math.floor(-c.oy * z) - 1, w = Math.ceil(c.canvas.lw * z) + 2, h = Math.ceil(c.canvas.lh * z) + 2;
        const x0 = Math.max(x, GB.x), y0 = Math.max(y, GB.y), x1 = Math.min(x + w, GB.x + bw), y1 = Math.min(y + h, GB.y + bh); if (x0 < x1 && y0 < y1) { GB.miss = []; torPaint(GB, x0, y0, x1 - x0, y1 - y0, z, now); GB.miss.forEach((q) => { if (left.indexOf(q) < 0) left.push(q); }); } });
      GB.miss = left; GB.whole = !left.length; GB.ver = G.ver; GPATH += 'miss';
    }
    if (!GB || GB.z !== z || GB.G !== G || GB.gen !== G.gen || GB.c.width !== bw || GB.c.height !== bh || (!GB.whole && GB.ver !== G.ver && !GB.miss)) {
      GB = { c: gbCanvas(GB && GB.c, bw, bh), x: sx - m, y: sy - m, z, G, gen: G.gen, ver: G.ver, miss: [] };
      GB.whole = torPaint(GB, GB.x, GB.y, bw, bh, z, now); GB.ver = G.ver; GPATH += 'full';
    } else if (sx < GB.x || sy < GB.y || sx + vw > GB.x + bw || sy + vh > GB.y + bh) {
      // slide: the buffer wraps around, so only the strips that just came into view are painted (no copy)
      GB.sl = (GB.sl || 0) + 1;
      const nx = sx - m, ny = sy - m, ox0 = Math.max(nx, GB.x), oy0 = Math.max(ny, GB.y), ox1 = Math.min(nx + bw, GB.x + bw), oy1 = Math.min(ny + bh, GB.y + bh); let ok = GB.whole; GB.x = nx; GB.y = ny;
      if (ox0 >= ox1 || oy0 >= oy1) { GB.miss = []; ok = torPaint(GB, nx, ny, bw, bh, z, now); }
      else { ok = torPaint(GB, nx, ny, bw, oy0 - ny, z, now) && ok; ok = torPaint(GB, nx, oy1, bw, ny + bh - oy1, z, now) && ok; ok = torPaint(GB, nx, oy0, ox0 - nx, oy1 - oy0, z, now) && ok; ok = torPaint(GB, ox1, oy0, nx + bw - ox1, oy1 - oy0, z, now) && ok; }
      GB.whole = ok && !GB.miss.length; GB.ver = G.ver;
    }
    // keep chunks under the buffer marked as in use so the memory budget never drops them
    if (gbStable % 30 === 0) chunkRangeTouch(GB, z, now);
    torBlit(GB, sx, sy, vw, vh, tx, ty, f);
  }
  // chunks just outside the view are prepared in idle time (between frames), never inside a frame, so walking and driving stay smooth
  G.view = [cx0, cx1, cy0, cy1]; if (!G.idle) { G.idle = 1; idleSoon(groundAhead); }
  // memory budget for cached ground: only chunks that have been off screen for a while are dropped, oldest first
  if ((G.tick = (G.tick || 0) + 1) % 20) return;
  let bytes = 0; G.chunks.forEach((c) => { bytes += c.canvas.width * c.canvas.height * 4; });
  if (bytes > GROUND_BUDGET && G.chunks.size > (cx1 - cx0 + 1) * (cy1 - cy0 + 1) + 4) { const old = [...G.chunks.entries()].filter((e) => now - e[1].used > 1500).sort((a, b) => a[1].used - b[1].used); for (const [k, c] of old) { if (bytes <= GROUND_BUDGET * .85) break; bytes -= c.canvas.width * c.canvas.height * 4; G.chunks.delete(k); recycleGround(c); } }
}
function chunkRangeTouch(b, z, now) { const [a0, a1, b0, b1] = chunkRange(b.x / z - 80, b.y / z - 80, (b.x + b.c.width) / z + 80, (b.y + b.c.height) / z + 80); for (let cy = b0; cy <= b1; cy++) for (let cx = a0; cx <= a1; cx++) { const c = G.chunks.get(cx + ',' + cy); if (c) c.used = now; } }
// how much memory cached ground may use, by device class
const GROUND_BUDGET = (navigator.deviceMemory >= 8 ? 320 : navigator.deviceMemory >= 4 ? 200 : navigator.deviceMemory ? 110 : (innerWidth < 700 ? 150 : 260)) * 1e6;
const idleSoon = (fn) => (window.requestIdleCallback ? requestIdleCallback(fn, { timeout: 250 }) : setTimeout(() => fn({ timeRemaining: () => 12, didTimeout: false }), 40));
let camPrev = null;
function groundAhead(dl) {
  G.idle = 0; if (!W || !G || G.canvas || inside || !G.view) return; const t0 = performance.now(), [cx0, cx1, cy0, cy1] = G.view, M2 = Math.ceil(N / CH) - 1;
  // look further ahead in the direction the camera is moving
  const vx = camPrev ? cam.x - camPrev[0] : 0, vy = camPrev ? cam.y - camPrev[1] : 0; camPrev = [cam.x, cam.y];
  const ccx = (cx0 + cx1) / 2 + Math.sign(vx + vy * 2) * .8, ccy = (cy0 + cy1) / 2 + Math.sign(vy * 2 - vx) * .8, want = [];
  for (let cy = Math.max(0, cy0 - 2); cy <= Math.min(M2, cy1 + 2); cy++) for (let cx = Math.max(0, cx0 - 2); cx <= Math.min(M2, cx1 + 2); cx++) if (!G.chunks.has(cx + ',' + cy)) want.push([Math.hypot(cx - ccx, cy - ccy), cx, cy]);
  want.sort((a, b) => a[0] - b[0]);
  if (GW && !W.inside) { for (const [, cx, cy] of want) if (!gwAsk(cx, cy) && GWJ.size >= 3) break; return; } // the worker paints them; gwDone asks for more
  let built = 0; for (const [, cx, cy] of want) { if (built && (dl.timeRemaining() < 8 || performance.now() - t0 > 10)) break; const c2 = groundChunk(W, cx, cy); c2.used = performance.now(); G.chunks.set(cx + ',' + cy, c2); G.ver = (G.ver || 0) + 1; built++; if (built >= 2) break; }
  if (want.length > built) { G.idle = 1; idleSoon(groundAhead); }
}

let sprHour = -1;
function tileSig(W) { let h = 2166136261; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { h ^= W.at(x, y) + 1; h = Math.imul(h, 16777619); } return W.did + ':' + (h >>> 0); }
function load(did) {
  if (!ATTRACT) S.lastD = did; // where you were: the next session starts here
  refreshGear();
  inside = null; if (net && net.inside) net.inside(-1);
  const G0 = G, d0 = W && !inside ? W.did : -1;
  W = PREBUILT.get(did) || buildDistrict(did); PREBUILT.delete(did); REC.dress(W, did);
  // the painted ground depends only on the district's tiles: a new shift in the same, unchanged district keeps it, so the
  // next shift doesn't repaint every ground chunk on the main thread (was ~45 ms a chunk set, a few hundred ms per shift change)
  const sig = tileSig(W), same = !!(G0 && d0 === did && G0.sig === sig), SPR0 = SPR; G = same && G0.gres === GRES ? { chunks: G0.chunks, sig, gres: GRES } : { chunks: new Map(), sig, gres: GRES }; buildSprites();
  // same for the buildings: their drawings carry over and are relit by the worker, instead of every one on screen being
  // painted on the main thread before the first frame of the new shift (~80 ms a shift change)
  if (same && SPR0.length === SPR.length) SPR.forEach((s, i) => { const o = SPR0[i], a = o.b, b = s.b; if (o.canvas && !o.pending && o.res === RES && a.x === b.x && a.y === b.y && a.w === b.w && a.d === b.d && a.h === b.h) { s.canvas = o.canvas; s.x = o.x; s.y = o.y; s.lights = o.lights; s.res = o.res; s.stale = 1; } }); sprHour = Math.floor(hourNow()); setTimeout(prebuildSoon, 4000);
  P.x = W.spawn[0] + .5; P.y = W.spawn[1] + .5; P.path = []; P.inCar = false;
  pcar = W.carSpot ? { x: W.carSpot[0], y: W.carSpot[1], dir: 0, bar: false } : null; setTimeout(() => { LIFE.setup(); OFF.setup(); ACAD.setup(); EVT.setup(); }, 0);
  const h0 = hourNow(), busy = isNight(h0) ? (h0 >= 18 && h0 < 22 ? .6 : .38) : 1;
  const ck = CLOCK.traffic(did, h0), cp = CLOCK.people(did, h0); RHY = { busy, did };
  if (window.__seedN && window.__seed) window.__seed(window.__seedN * 131 + did + 1); /* ?seed (PLAN100 item 98): each district's shift starts from the same draw, however long the title screen ran */
  peds = []; for (let i = 0; i < Math.round(30 * busy * cp); i++) peds.push(newPed()); if (window.__seedN) window.__peds0 = peds.slice(0, 8).map((p) => Math.round(p.x * 10) + ':' + Math.round(p.y * 10)).join(' ');
  traffic = []; for (let i = 0; i < Math.round(11 * busy * ck) + 2; i++) traffic.push(newCar());
  citizens = []; infos = []; observes = []; call = null; nextCall = 12; try { HQ.reset(); } catch (e) {} /* held calls go to other units when the district changes */
  W.lots.forEach((l) => { const lm = LANDMARKS[l.kind]; if (lm && lm.info != null && DISTRICTS[did].lessons.indexOf(lm.info) >= 0 && !infos.some((i) => i.kind === l.kind)) infos.push({ x: l.info[0] + .5, y: l.info[1] + .5, les: lm.info, name: lm.name, kind: l.kind, cool: 0 }); });
  const tr = S.trust[did] == null ? 50 : S.trust[did];
  for (let i = 0; i < (tr >= 70 ? 4 : tr < 30 ? 2 : 3) + (S.unit === 'hoi' ? 2 : 0); i++) citizens.push(newCitizen());
  for (let i = 0; i < 2 + (S.unit === 'det' ? 1 : 0); i++) observes.push(newObserve());
  pboat = null; P.boat = false; K9.x = P.x - .8; K9.y = P.y + .4;
  if (W.river && S.unit === 'marine') { const y = Math.max(2, Math.min(N - 3, Math.round(P.y))); pboat = { x: 36.6, y: y + .5, dir: 1, dock: [35.5, y + .5] }; }
  VAR.warmDecisions(W.D.lessons); STREET_T0 = Date.now(); STAGE.set(); exploreInit(); liveInit(); placeRegulars(); ambienceInit(); SS = { rp: 0, calls: 0, right: 0, answered: 0, ords: {}, st0: Object.assign({}, S.story), sd0: Object.assign({}, S.side), facts0: Object.keys(S.facts || {}).length, stat0: Object.assign({}, S.stat || {}) }; COMBO = 0; bestCombo = 0; ordersInit(); comboHud(); if (CERTX) CERTX.check(); abilitiesInit(); $('hExp').textContent = 'Explored ' + Math.floor(exCount / exTotal * 100) + '%';
  cam.x = iso(P.x, P.y)[0]; cam.y = iso(P.x, P.y)[1]; cam.free = false;
  setTimeout(() => { if (PAPER.due() && streetFree(true)) PAPER.show(); }, 2500); /* every fifth shift, the paper */ if (!/[?&]mock\b/.test(location.search)) setTimeout(sgtLine, 9000); setTimeout(examPlan, 7000); setTimeout(classBoard, 12000); setTimeout(sharedRollCall, 8000); setTimeout(reporterRide, 5000); setTimeout(classDilemma, 20000); setTimeout(dejaVu, 16000); setTimeout(sixMonths, 9000); SH.officerOfWeek(); hud(); radio('Dispatch', 'All units, ' + shiftOf().name.toLowerCase() + ' in ' + W.D.name + ' is on. ' + S.cs + ', you are in service.'); VAR.onShift(); PART.onShift(S.vpart); ptnHud(); SARC.onShift(); ECHO.onShift(); MEM.onShift(); COURT.onShift(); WL.start(); SPEC.onShift(); CAL.onShift(); if (SPROUT_R[L.rankOf(S.xp).name] && !S.sproutTip) { S.sproutTip = 1; saveS(); setTimeout(() => toast('🌱 New cadets wear a sprout. Ask for backup any time: veterans earn a bonus for helping you.'), 9000); }
  CHAT.list = []; CHAT.seen = new Set(); if (net && net.chatOn) net.chatOn(did, chatIn); if (MG) MG.watch(did);
  if (net) Promise.resolve(net.join(did, S.shift, { cs: S.cs, unit: S.unit, flair: myTokens(), x: P.x, y: P.y, rank: L.rankFull(S.xp).label })).then(commsJoin).then(() => COOP.joinDistrict()).catch(() => {});
}
// no-repeat line memory: a pick from the same list (known by its first entry) avoids the last few it gave, so a bark,
// a quip or a praise word doesn't come back twice in a row. Cheap: one small array per list, capped at 400 lists.
const RND_MEM = new Map();
const rnd = (a) => { if (!a || a.length < 3) return a && a[Math.floor(Math.random() * a.length)]; const key = typeof a[0] === 'string' ? a[0] : a; let m = RND_MEM.get(key); if (!m) { if (RND_MEM.size > 400) RND_MEM.clear(); RND_MEM.set(key, (m = [])); } const keep = Math.min(a.length - 1, Math.ceil(a.length / 2)); let i, n = 0; do { i = Math.floor(Math.random() * a.length); } while (m.indexOf(i) >= 0 && ++n < 12); m.push(i); while (m.length > keep) m.shift(); return a[i]; };
const SKIN = ['#f1c9a5', '#e0b48f', '#c68e63', '#a26a42', '#7a4b2a', '#5a3620'], SHIRT = ['#c0392b', '#2980b9', '#27ae60', '#f39c12', '#8e44ad', '#ecf0f1', '#16a085', '#d35400', '#7f8c8d', '#f5b7b1'], HAIR = ['#2b1d14', '#4a3020', '#8a5a2b', '#d8b46a', '#1a1a1a', '#9a9a9a'];
function nearTile(list, r) { const c = focus(); for (let k = 0; k < 60; k++) { const t = list[Math.floor(Math.random() * list.length)]; if (t && Math.hypot(t[0] - c[0], t[1] - c[1]) < r) return t; } return list[Math.floor(Math.random() * list.length)]; }
function newPed() { const p0 = newPed0(), p = CITY ? CITY.seasonLook(p0) : p0; folkWarm(p, pedKey(p)); return p; }
const pedKey = (p) => p._pk || (p._pk = 'p' + p.ph + (p.shirt || '') + (p.skin || '') + (p.top || '') + (p.kit ? JSON.stringify(p.kit) : ''));
// weather changes how people act (interaction rec 59, Breath of the Wild): in the rain, people duck under the nearest
// doorway or awning and wait it out, so the sidewalks empty and the doorways fill; the ones you stop to talk to keep it
// short. Reads the weather; feeds who's out to talk to and the passerby lines. Cheap: a doorway search only when a
// walker picks a new destination, over the lots' door list (a few dozen), not every frame.
function shelterNear(p) { let b = null, bd = 14; for (const l of W.lots) { if (!l.door) continue; const d = Math.hypot(l.door[0] - p.x, l.door[1] - p.y); if (d < bd) { const sd = Math.random() < .5 ? -1 : 1; for (const [ox, oy] of [[sd, 0], [-sd, 0], [0, 0], [0, -1]]) { const x = l.door[0] + ox, y = l.door[1] + oy; if (W.walkable(x, y) && W.at(x, y) !== T.ROAD) { bd = d; b = [x, y]; break; } } } } return b; }
function newPed0() { const s = nearTile(W.walk, 22), h = typeof hourNow === 'function' ? hourNow() : 12, r = Math.random(), base = { top: FX && FX.cold ? (Math.random() < .5 ? 'jacket' : 'hoodie') : undefined, x: s[0] + .5, y: s[1] + .5, path: [], wait: Math.random() * 3, sp: 1.1 + Math.random() * .7, s: Math.round((.92 + Math.random() * .16) * 20) / 20, skin: rnd(SKIN), shirt: rnd(SHIRT), hair: rnd(HAIR), pants: rnd(['#3b4a5c', '#2c3e50', '#5d4037', '#455a64', '#1c1c1c']), ph: Math.random() * 9, face: 1 };
  if (r < .12 && h > 5 && h < 20) return Object.assign(base, { jog: true, sp: 2.4 + Math.random() * .6, top: 'tank', acc: 'none', pants: rnd(['#111827', '#1d4ed8', '#be185d']), shoes: rnd(['#f2f2f2', '#22d3ee', '#f97316']) });
  if (r < .21) return Object.assign(base, { dog: rnd(['#8b5a2b', '#f5deb3', '#2b2b2b', '#c08040', '#e5e7eb']), sp: .9 + Math.random() * .3 });
  if (r < .33 && h >= 15 && h < 18.5) return Object.assign(base, { kid: true, s: .72, bike: Math.random() < .55, sp: 1.6 + Math.random() * .6, acc: rnd(['backpack', 'none']) });
  if (h >= 6 && h < 10 && Math.random() < .4) base.acc = 'coffee'; else if (h >= 16.5 && h < 19.5 && Math.random() < .35) base.acc = 'shopping'; else if ((h >= 19.5 || h < 1) && Math.random() < .3) base.acc = 'bag'; else if (h >= 1 && h < 5 && Math.random() < .5) base.acc = 'phone'; /* coffee in the morning, groceries after work, takeout at night, phones at 3 a.m. */
  if (FX && (FX.rain || FX.storm)) base.sp *= 1.3; /* nobody strolls in the rain */
  return base; }
function newCar() { const roads = [], c0 = focus(); for (let i = 0; i < 120; i++) { const x = Math.floor(c0[0] + (Math.random() - .5) * 44), y = Math.floor(c0[1] + (Math.random() - .5) * 44); if (roadPass(x, y)) { roads.push([x, y]); break; } } const s = roads[0] || [0, 0]; const c = { x: s[0] + .5, y: s[1] + .5, path: [], sp: 2.6 + Math.random() * 1.6, color: rnd(CAR_COLORS), dir: 0 };
  if (!traffic.some((t) => t.bus) && !inside) Object.assign(c, { bus: true, sp: 2.1, v: { kind: 'van', body: '#f59e0b', side: '#f59e0b', text: 'ROUTE 9', scale: 1.35 } });
  else if (Math.random() < .14) Object.assign(c, { v: { kind: 'van', body: rnd(['#f5f5f5', '#78350f', '#1d4ed8']), side: '#f5f5f5', text: rnd(['PARCEL', 'FRESH', 'EXPRESS']) }, sp: 2.4 });
  // every driver reacts to a siren their own way: most pull right, some freeze in the lane, a few never hear it
  // (radio up, windows shut), and now and then one panics and stops dead in the middle of the road
  const r = Math.random(); c.temper = r < .72 ? 'pull' : r < .86 ? 'freeze' : r < .95 ? 'deaf' : 'panic';
  return c; }
function newCitizen() { const s = nearTile(W.walk, 26); return { x: s[0] + .5, y: s[1] + .5, skin: rnd(SKIN), shirt: rnd(SHIRT), hair: rnd(HAIR), ph: Math.random() * 9, face: -1, les: rnd(W.D.lessons) }; }
function newObserve() { const did = W.did, ls = W.D.lessons.filter((l) => OBSERVE[l]); const les = rnd(ls.length ? ls : W.D.lessons); const o = rnd(OBSERVE[les] || [['Something looks out of place', 'door']]); let s = nearTile(W.walk, 30); if (o[2] === 'pothole') s = nearest(s[0], s[1], roadPass) || s; return { x: s[0] + .5, y: s[1] + .5, les, text: o[0], kind: o[1], fix: o[2] || null, seen: false, t0: performance.now() }; void did; }

// ---------- dispatch ----------
let HOLD_MODE = false;
// a call goes out on the air: the buzz, dispatch's voice, the card (a fresh call, or one that was holding)
function announceCall(cc) { if (Math.random() < .25) setTimeout(() => termOffer('dispatch'), 2600); /* W14 */
  PREM.buzz(cc.prio === 1 ? 'p1' : 'call'); setTimeout(() => { if (call && !call.accepted) PREM.callIntro(call); }, 650);
  if (cc.prio === 1) { shake(5, .5); EP.zoomPunch(); if (S.sound) setTimeout(() => music.sting('p1'), 300); } const dm = cc.pursuit ? { who: 'Dispatch', msg: S.cs + ', ' + cc.title.toLowerCase() + ' at ' + cc.where + '. ' + cc.text } : VAR.dispatchText(cc); radio(dm.who, dm.msg); chirp(); callCard(); }
// build a call to hold while you're busy (holding.js): the same dispatcher, with nothing that can't wait or be lost
function holdBuild() { const cur = call, nc0 = nextCall; let nc = null; HOLD_MODE = true; try { dispatchCall(); nc = call; } catch (e) { nc = null; } finally { HOLD_MODE = false; call = cur; nextCall = nc0; }
  return nc && nc !== cur && !nc.pursuit && !nc.thread && !nc.ops && !nc.deesc && !nc.overtime && !nc.cons && !nc.rep && !nc.follow && !HOLD_NOT.test(nc.title + ' ' + (nc.text || '')) ? nc : null; }
const HOLD_NOT = /\byou(r)?\b|\bunit\b|patrol car|cruiser|motor pool|roll[- ]?out|sergeant|roll call/i; // in-house jobs (your car, a unit's tire, the sergeant's errand) have no caller waiting on them
function dispatchCall() {
  if (ON.holdCalls) { nextCall = 5; return; } // the guided first shift sends its own call when it's time
  if (SPEC.holdCalls()) { nextCall = 6; return; } // a special shift holds routine calls until its stops are done (special.js)
  { const hd = VAR.hold(); if (hd) { nextCall = hd; return; } }
  const story = PACE.pick(); if (story.hold) { nextCall = story.hold; return; } // the shift storyteller: rest, push, or review
  const shk = !HOLD_MODE && story.k !== 'review' && Math.random() < .3 ? shakyFacts() : [], shf = shk.length ? shk[Math.floor(Math.random() * shk.length)] : null; /* W23 */
  const fav = U().fav.filter((l) => W.D.lessons.indexOf(l) >= 0 && !L.mastery(S, l).done), les = shf ? shf.les : story.k === 'review' ? story.les : fav.length && Math.random() < .3 ? fav[Math.floor(Math.random() * fav.length)] : L.weakest(S, W.did), list0 = CALLS[les] || [['Assist a citizen', 3, 'any', 'Citizen flagging down an officer.']], hotP1 = story.prio === 1 ? (() => { for (const l of [les].concat(W.D.lessons)) { const p1 = (CALLS[l] || []).filter((x) => x[1] === 1); if (p1.length) { const t = rnd(p1).slice(); t.les0 = l; return t; } } return null; })() : null, list = hotP1 ? [hotP1] : list0; const rc = story.k === 'steady' ? CLOCK.call(W.did, hourNow()) : null, rcOk = rc && W.D.lessons.indexOf(rc.les0) >= 0; let c0 = EVT.stormCall() || EP.wxCall(); if (c0 && LASTCT.indexOf(c0[0]) >= 0) c0 = null; /* weather calls skipped the repeat check: the same flooded street came twice in a row */ let c = NG.remix(c0 || (rcOk ? rc : null) || VAR.pickCall(list)); if (c) { LASTCT.push(c[0]); while (LASTCT.length > 3) LASTCT.shift(); } if (rcOk && c && c[0] === rc[0]) c.les0 = rc.les0; // the hour's own calls
  const th = HOLD_MODE ? null : PREM.threadCall(); if (th) c = th.c; else if (!HOLD_MODE) { const sc = CAR.sigCall(); if (sc) c = sc; } // the unit's own call, once you've earned it
  const pur = !HOLD_MODE && !th && pcar && !inside && !P.boat && c[1] !== 1 && (story.k === 'hot' && !hotP1 ? true : Math.random() < .12 * SARC.pursuitMult()) && S.cfg.pursuits !== false; // a hot streak with no priority call here earns a pursuit if (!pur && !th && !hotP1) { const sc = SEA.call(); if (sc) c = sc; } if (hotP1 && c[0] === hotP1[0]) c.les0 = hotP1.les0;
  if (pur) c = ['Vehicle fails to stop for a red light', 1, 'any', 'Driver ran the light on Main and won\'t pull over. Your call how this goes. Policy first.'];
  if (!pur && !th && !hotP1 && (S.trust[W.did] || 50) > 75 && Math.random() < .12) { const ally = REPS.ally(W.did); c = ally ? ['' + ally + ' called in a tip and asked for you', 3, 'any', '(over the radio) ' + ally + ' called it in and asked for you by name. They turned it around after you kept treating them like a person. Now they watch the block for you.'] : ['Resident called in a tip and asked for you', 3, 'any', '(over the radio) A resident you helped before called it in and asked for you by name. Trust brings people to you.']; }
  let opsId = null; if (!HOLD_MODE && !pur && !th && !hotP1 && Math.random() < .28) { opsId = rnd(['traffic', 'welfare', 'warrant', 'welfare', 'warrant'].concat(isNight(hourNow()) ? ['business'] : [])); /* a closed-up strip mall walk-through is a night job */ c = ({ traffic: ['Traffic enforcement', 3, 'any', 'Your sergeant wants eyes on this stretch. Watch for violations and make the stop.'], welfare: ['Welfare check', 2, 'houses', 'Family hasn\'t heard from a resident in three days.'], warrant: ['Serve an active warrant', 2, 'houses', 'Records has a confirmed warrant. Subject is at a family member\'s house.'], business: ['Business check', 3, 'any', 'Night shift asks for a walk-through of the strip mall. Shake the doors.'] })[opsId]; }
  let deId = null; if (!HOLD_MODE && !pur && !th && !hotP1 && !opsId && Math.random() < .2) { const e = rnd(DE.ENCOUNTERS); deId = e.id; c = [e.title, 2, 'any', e.setup.split('. ')[0] + '. Talk it down.']; }
  let repC = null, consC = null; if (!HOLD_MODE && !pur && !th && !hotP1 && !opsId && !deId && story.k !== 'hot') { const dc = MEM.dueCall(W.did), rc2 = dc ? null : REPS.call(W.did, MEM.shiftNo); if (dc && W.D.lessons.indexOf(dc.les0) >= 0) { c = dc; consC = dc.cons; } else if (rc2 && W.D.lessons.indexOf(rc2.les0) >= 0) { c = rc2; repC = rc2.rep; } } /* something from an earlier shift coming back (memory.js) */ /* someone who keeps coming back (offenders.js) */
  let follow = null; if (!HOLD_MODE && !pur && !th && !hotP1 && !opsId && !deId && !repC && !consC) { const fi = (S.followCalls || []).findIndex((f) => f.did === W.did && MEM.shiftNo >= f.sh); if (fi >= 0) { follow = S.followCalls.splice(fi, 1)[0]; c = ['Caller reports: ' + follow.t.toLowerCase(), 2, 'any', 'Same thing you saw on your stakeout. It\'s back, and a resident noticed this time.']; stat('followCall'); } } /* the stakeout's odd thing, back as a call */
  { const vd = !follow && !pur && !th && !hotP1 && !opsId && !deId && !repC && !consC && story.k !== 'hot' && story.k !== 'review' ? VDIR.pick() : null; if (vd) { c = vd.c; if (vd.ops) opsId = vd.ops; stat('vdir_' + vd.k); } } /* the variety director: the moment you haven't seen in longest (balancing pass 1) */
  const place = (c) => {
  let lot = null; if (c[2] !== 'any') { let bd = 1e18; for (const l of W.lots) { if (!(l.kind === c[2] || (c[2] === 'parking' && (l.kind === 'parking' || l.kind === 'lot')))) continue; const dx = l.door[0] - P.x, dy = l.door[1] - P.y, d2 = dx * dx + dy * dy; if (d2 < bd && !(l.name && ECHO.settled(l.name))) { bd = d2; lot = l; } } } /* nearest lot in one pass, no sort */
  const pk = c[2] === 'parking' && !lot && W.parking.length ? (() => { const near = W.parking.filter((t) => Math.hypot(t[0] - P.x, t[1] - P.y) < 30); return rnd(near.length ? near : W.parking); })() : null;
  const spot = lot ? lot.door : pk || nearTile(W.walk, 28), where = lot ? (lot.name || (LANDMARKS[lot.kind] || {}).name || 'the ' + lot.kind) : pk ? 'the parking lot at ' + ((W.lots.find((l) => !l.sub && pk[0] > l.ox && pk[0] < l.ox + 8 && pk[1] > l.oy && pk[1] < l.oy + 9) || {}).name || 'a business') : 'block ' + (100 + spot[1] * 10) + ' ' + ['Main St', 'Bay St', 'Oak Ave', 'Pine St', 'Harbor Rd'][spot[0] % 5];
    return { les: c.les0 != null ? c.les0 : les, title: c[0], prio: c[1], text: c[3], x: spot[0] + .5, y: spot[1] + .5, where, kind: lot ? lot.kind : pk ? 'parking' : 'street', t0: clock, accepted: false, backup: false, season: c.season }; };
  call = Object.assign(place(c), { deesc: deId, ops: opsId, rep: repC }); if (follow) { call.x = follow.x + .5; call.y = follow.y + .5; call.where = nearName(call.x, call.y); call.follow = 1; } if (!HOLD_MODE && call.prio === 1 && DLG_LIVE && DLG_LIVE.cut) DLG_LIVE.cut(); if (consC) Object.assign(call, { cons: consC, x: consC.x, y: consC.y, where: consC.where });
  if (!consC && !repC && !th && !pur && !hotP1 && !opsId && !deId && !/\byou(r)?\b/i.test(call.text || '')) { /* not for calls about your own car or gear */ const tp = REC.tip(W.did, MEM.shiftNo, false, call.kind); if (tp) { Object.assign(call, { x: tp.x, y: tp.y, where: tp.where, kind: tp.kind, tip: 1 }); call.text = (HOME_K.test(tp.kind) ? 'A neighbor on ' + tp.where : 'Somebody at ' + tp.where) + ' asked for you by name. ' + call.text; } /* only to the same kind of place: a porch call stays at a home */ } /* a block that trusts you calls you directly (record.js) */ SARC.onDispatch(call);
  if (shf && call && call.les === shf.les) { call.shaky = shf.id; setTimeout(() => { if (call && call.shaky === shf.id) radio(VAR.dispatcher().label, (S.cs || 'Unit') + ', this one is straight out of ' + String(L.lessonName(shf.les) || 'the book').replace(/^[\d.]+:\s*/, '') + '.'); }, 3200); stat('shakyCall'); }
  if (HOLD_MODE) return; /* building a call to hold (holding.js): it waits in the list, unannounced */
  if (th) { call.thread = th.t; th.t.at = 1e12; saveS(); }
  // one more call (Step E): near the end of the shift the last call is offered as overtime; take it and the shift holds until it's cleared
  if (clock > SHIFT_MIN * .82 && !pur) { call.overtime = true; call.text = 'Last one of the shift, overtime approved if you take it. ' + (call.text || ''); }
  if (pur) { const r0 = nearest(Math.floor(call.x), Math.floor(call.y), roadPass); if (r0) { call.x = r0[0] + .5; call.y = r0[1] + .5; } call.pursuit = true; call.where = 'Main and ' + rnd(['Bay', 'Oak', 'Pine', 'Harbor']); }
  const announce = () => announceCall(call);
  // now and then two calls are holding at once and you pick; another unit takes the other one
  if (!th && !pur && !hotP1 && !opsId && !deId && $('dlg').hidden && !DLG_LIVE && VAR.wantPair()) { /* never while someone is talking to you: the pair's choice took over the dialogue box (a court-steps conversation lost its last choice) */ const ls2 = W.D.lessons.filter((x) => x !== les), les2 = ls2.length ? rnd(ls2) : les, c2 = VAR.pickCall(CALLS[les2] || [c]).slice(); c2.les0 = les2;
    if (c2[0] !== c[0]) { const a = call, b = place(c2); b.les = les2; if (b.where !== a.where) { call = null; nextCall = 999; chirp(); const unit = VAR.offerPair(a, b, (x, y) => { call = x; x.t0 = clock; announce(); VAR.otherOutcome(y, unit, x); }); return; } } }
  announce();
}
// records for anyone (interaction rec 36, Shadows of Doubt): run the address from the MDT on the way. Premise history is
// the city's own memory of calls here (S.callSpots, kept for the map's recent-calls layer), so the city remembers and
// tells you. Running it before you arrive is an officer-safety habit; the debrief counts it, and what it finds rides
// into the scene as a line from your cadet. Loop: take a call. Reads the map's call log; feeds the debrief and the scene.
function premHist(c) { if (!W || c.x == null) return []; return ((S.callSpots || {})[W.did] || []).filter((p) => Math.hypot(p[0] - c.x, p[1] - c.y) < 2.5 && p[2] < MEM.shiftNo); }
function premRow(c) { if (!c.accepted) return ''; const h = c.premH; if (!h) return '<div class="ccRow ccPremR"><i>PREMISE</i><button type="button" class="ghost" id="ccPrem">Run the address</button></div>';
  return '<div class="ccRow ccPremR"><i>PREMISE</i><div class="ccPrem">' + (h.length ? h.length + ' prior call' + (h.length === 1 ? '' : 's') + ': ' + esc(h.slice(-3).reverse().map((p) => (p[3] || 'call') + ' (' + ((MEM.shiftNo - p[2]) === 1 ? 'last shift' : (MEM.shiftNo - p[2]) + ' shifts ago') + ')').join(', ')) : 'No prior calls at this address.') + '</div></div>'; }
function premArrive(c) { if (c.premAt) return; c.premAt = 1; c.premHad = premHist(c).length; const h = Array.isArray(c.premH) ? c.premH : null; if (h && h.length) ME_SAY = { t: (h.length === 1 ? 'Been here before: ' : h.length + ' calls here before. Last: ') + (h[h.length - 1][3] || 'a call').toLowerCase() + '.', until: performance.now() + 3800 }; }
function premRun(c) { if (!c || c.premH) return; c.premH = 'q'; stat('premRun'); const el = document.querySelector('.ccPremR'); if (el) el.innerHTML = '<i>PREMISE</i><div class="ccPrem">QUERYING…</div>'; beep(1200, .03, 'square', .02);
  setTimeout(() => { c.premH = premHist(c); c.premRan = true; beep(880, .05, 'triangle', .03); beep(1320, .06, 'triangle', .03, .07); PREM.buzz('tap'); if (c.premH.length) radio(S.cs, 'Copy. ' + c.premH.length + ' prior at that address. Noted.'); if (call === c) callCard(); }, 700); }
function callCard() {
  document.body.classList.toggle('onCall', !!(call && call.accepted)); /* call-only chips (camera, eye) show only on a call (owner's call, 2026-11-29: less clutter) */
  const el = $('callCard'); if (!call) { el.hidden = true; return; }
  el.hidden = false; el.className = 'callCard p' + call.prio; if (call.q == null) { const qs = CALLER_SAYS[call.title]; call.q = qs ? qs[Math.floor(Math.random() * qs.length)] : ''; }
  if (!call.inc) call.inc = '26-' + String(10000 + Math.floor(Math.random() * 89999)); /* the CAD incident number (MDT, owner's call 2026-11-29) */
  el.innerHTML = '<div class="ccTop"><b>CAD · INC ' + call.inc + ' · ' + (call.prio === 1 ? 'PRIORITY 1' : call.prio === 2 ? 'PRIORITY 2' : 'ROUTINE') + '</b><span>' + esc(L.lessonName(call.les)) + '</span></div><div class="ccRow"><i>NATURE</i><div class="ccT">' + esc(call.title) + '</div></div><div class="ccRow"><i>LOCATION</i><div class="ccW">' + esc(call.where) + '</div></div>' + (() => { try { return HQ.html(esc); } catch (e) { return ''; } })() + (call.q && !call.accepted ? '<div class="ccQ">' + esc(call.q) + '</div>' : '') + premRow(call) +
    '<div class="ccB"><button type="button" id="ccGo">' + (call.accepted ? 'Navigate' : 'Respond') + '</button>' + (!call.accepted && PASSED > 0 && hasSk('pat3') && EP.repOf(W.did).idx >= 2 ? '<button type="button" class="ghost" id="ccPass">Pass it on</button>' : '') + '<button type="button" class="ghost" id="ccBk">' + (call.backup ? 'Code 4 · cancel backup' : 'Request backup') + '</button></div>' + (call.backup ? '<div class="ccBkS">' + (call.aiBk ? esc(call.aiBk.name) + (call.aiBk.arrived ? ' is on scene.' : ' is en route, lights on.') : bkStatus()) + '</div>' : '');
  if ($('ccPass')) $('ccPass').onclick = () => { if (!call || call.accepted) return; PASSED--; radio(S.cs, 'Another unit can take ' + call.where + '. I\'ll take the next one.'); radio('Dispatch', 'Copy. Reassigning.'); { const wh = call.where, u = rnd(['1-Alpha-26', '2-Bravo-9', '1-Charlie-4']); setTimeout(() => radio(u, u + ', on scene at ' + wh + '.'), 35000); setTimeout(() => radio(u, u + ', code 4 at ' + wh + '. Back in service.'), 95000); } /* the call you passed plays out on the radio (rec 176) */ call = null; callCard(); setTimeout(() => { if (!call) dispatchCall(); }, 2500); };
  if ($('ccPrem')) $('ccPrem').onclick = () => premRun(call);
  $('ccGo').onclick = () => { if (!call) return; castilloWarn(call); if (inside) exitBuilding(); if (!call.accepted) { gapOffer(call); VAR.enRoute(call); if (S.sound) music.sting('accept'); CADET.accept(call); PREM.buzz(call.prio === 1 ? 'p1' : 'call'); } call.accepted = true; /* taking a call answers back: the hook's first notes and a buzz */ if (net) net.status('call'); radio(S.cs, 'Copy, ' + (call.where || 'the call') + '. En route.'); /* rec 81: a short read-back of the address grounds it */ { const c0 = call, hh = hourNow(); setTimeout(() => { if (call === c0) { const tt = String(Math.floor(hh)).padStart(2, '0') + String(Math.floor(hh % 1 * 60)).padStart(2, '0'), wh = c0.where || 'the call'; radio('Dispatch', freshLine('dEnr', ['Copy, ' + S.cs + '. Show you en route to ' + wh + ', ' + tt + ' hours.', S.cs + ', copy, en route to ' + wh + ' at ' + tt + '.', 'Copy that, ' + S.cs + '. Got you en route to ' + wh + ', ' + tt + ' hours.', 'Copy, ' + S.cs + '. Showing you en route.'])); } }, 900); } /* dispatch confirms on the air (interaction rec 70) */ goTo(call.x, call.y, () => {}); callCard(); };
  $('ccBk').onclick = () => { if (!call) return; /* the call went to another unit while this card was open */ if (call.backup) { bkCancel('Code 4. No further units needed.'); return; } const c0 = call; COOP.wantPicker((n) => { if (call !== c0) return; requestBackup(c0, n); radio(S.cs, 'Requesting ' + (n === 'any' ? 'backup' : COOP.wantLabel(n).replace(/^\S+ /, '') + ' unit') + ' at ' + c0.where + '.'); chirp(S.cs); callCard(); }); };
}

// ---------- movement ----------
// flood out from where you are and find the reachable tile closest to the goal
function reachClosest(sx, sy, tx, ty, pass) {
  sx = Math.floor(sx); sy = Math.floor(sy); const seen = new Uint8Array(N * N), q = [sy * N + sx]; seen[q[0]] = 1; let best = null, bd = 1e9, h = 0;
  while (h < q.length && h < 25000) { const k = q[h++], x = k % N, y = (k - x) / N, d = Math.hypot(x + .5 - tx, y + .5 - ty); if (d < bd) { bd = d; best = [x, y]; }
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + a, ny = y + b; if (nx < 0 || ny < 0 || nx >= N || ny >= N) continue; const nk = ny * N + nx; if (seen[nk] || !pass(nx, ny)) continue; seen[nk] = 1; q.push(nk); } }
  return best && (best[0] !== sx || best[1] !== sy) ? [best[0] + .5, best[1] + .5] : null;
}
function goTo(x, y, onArrive) { if (STAKE) return; /* on a stakeout, the car stays put */
  const pass = P.boat ? (a, b) => W.at(a, b) === T.WATER : P.inCar ? ridePass() : (a, b) => W.walkable(a, b) && !gateBlock(a, b) && W.at(a, b) !== T.WATER;
  const keepRight = P.inCar && DRIVES() ? (x0, y0, dx, dy) => W.at(x0, y0) !== T.ROAD || laneMove(x0, y0, dx, dy) : null; // the cruiser keeps right too
  let p = (keepRight && astar(P.x, P.y, x, y, pass, false, keepRight)) || astar(P.x, P.y, x, y, pass, !P.inCar || !DRIVES()), short = false;
  if (!p) { const c = reachClosest(P.x, P.y, x, y, pass); if (c) { p = astar(P.x, P.y, c[0], c[1], pass, !P.inCar); short = !!p && Math.hypot(c[0] - x, c[1] - y) > 1.5; } }
  if (!p) { toast('No way through from here.'); return; }
  if (S.cfg.spokenDir && p.length > 14) dirPlan(p); else DIRQ = null; /* directions mode (recs 22, 76) */
  if (p.length) { const e = p[p.length - 1]; short = Math.hypot(e[0] - x, e[1] - y) > 1.8; }
  if (short) { const done = onArrive; onArrive = () => { toast(P.inCar ? 'This is as close as the car gets. Hop out and walk the rest.' : P.boat ? 'This is as close as the boat gets.' : 'This is as close as you can get.'); if (done) done(); }; }
  P.path = p; P.onArrive = onArrive || null; cam.free = false;
}
function gateBlock(x, y) { return W.gates.some((g) => !S.unlocked.includes(g.to) && Math.abs(g.x - x) <= 1 && Math.abs(g.y - y) <= 1 && false); }
// the 8 sprite directions from a step on the map: screen right is +x-y, screen down is +x+y
function dir8From(dx, dy) { const a = Math.atan2((dx + dy) * .5, dx - dy); return [2, 1, 0, 7, 6, 5, 4, 3][(Math.round(a / (Math.PI / 4)) + 8) % 8]; }
function stepAlong(e, dt, sp) {
  if (!e.path.length) { e.moving = false; return true; }
  const [tx, ty] = e.path[0], dx = tx - e.x, dy = ty - e.y, d = Math.hypot(dx, dy), m = sp * dt;
  if (Math.abs(dx - dy) > .01) e.face = dx - dy > 0 ? 1 : -1; e.back = dx + dy < -.01; e.stride = (e.stride || 0) + Math.min(m, d);
  if (d > .001) e.dir8 = dir8From(dx, dy);
  if (Math.abs(dx) > Math.abs(dy)) e.dir = dx > 0 ? 0 : 2; else if (Math.abs(dy) > .01) e.dir = dy > 0 ? 1 : 3;
  e.moving = true;
  if (d <= m) { e.x = tx; e.y = ty; e.path.shift(); return !e.path.length; }
  e.x += dx / d * m; e.y += dy / d * m; return false;
}

// ---------- update ----------
let last = performance.now(), moveSent = 0;
function update(dt, now) {
  if (!CUT) ctxHud(); // the HUD is out of the shot during a cutscene
  if (paused || CUT) FEEL.drive(0, P, false, true); // the engine goes quiet under a menu or a scene
  if (paused) return;
  clock += dt * .75 * (S.cfg && S.cfg.shiftLen === 'short' ? 2 : 1); // one real second is 45 game seconds; a 12-hour shift takes 16 minutes (8 on a short shift)
  rhythmTick(); { const hr = Math.floor(hourNow()); if (hr !== sprHour) { sprHour = hr; const was = NIGHT; relightSprites(); if (was !== NIGHT && NIGHT && !inside) LIFE.nightLamps(); if (was !== NIGHT) radio('Dispatch', NIGHT ? 'All units, sunset. Lights on.' : 'All units, sunrise.'); } }
  const st = ST(), sp = P.boat ? 8 * (1 + gp('drive') / 100) : P.inCar ? (call && call.accepted ? 6.6 : 4.8) * U().ride.speed * (.88 + st.res * .06) * (1 + gp('drive') / 100) * LIFE.carMult() * RIDES[RIDE()].sp * (RIDE() === 'horse' && CITY ? CITY.animalMult() : 1) : (2.9 + st.res * .2) * (1 + gp('speed') / 100); const spB = sp * (clock < BUFF.speedTo ? (BUFF.speedMul || 1.25) : 1) * SPEC.speedMul(P.x, P.y, P.inCar) * (P.inCar && FX.fog ? .8 : 1); /* fog: slow down to what you can see */
  // the cruiser has weight: speed builds over a second, bleeds off near the stop, and the nose dips when braking
  let spW = spB; if (P.inCar && !P.boat && S.cfg.motion !== false) { let left = P.path.length ? Math.hypot(P.path[P.path.length - 1][0] - P.x, P.path[P.path.length - 1][1] - P.y) + (P.path.length - 1) * .7 : 0, corner = P.path.length > 1 && (() => { const a = P.path[0], b = P.path[1], d0 = Math.hypot(a[0] - P.x, a[1] - P.y); if (d0 > 1.7 || d0 < .05) return false; const h0 = Math.atan2(a[1] - P.y, a[0] - P.x), h1 = Math.atan2(b[1] - a[1], b[0] - a[0]); return Math.abs(Math.atan2(Math.sin(h1 - h0), Math.cos(h1 - h0))) > .6; })(), want = P.path.length ? spB * Math.min(corner ? (FX.rain || FX.storm ? .5 : .66) : 1, Math.min(1, Math.max(.32, left / 3.2))) : 0, v0 = P.vel || 0; /* brake before the turn, slower still when the road is wet */
    { const f = FW[P.dir] || FW[0]; for (const o of traffic) { if (!o.blocking || !(o.yieldT > 0)) continue; const rx = o.x - P.x, ry = o.y - P.y, al = rx * f[0] + ry * f[1], sd = Math.abs(rx * f[1] - ry * f[0]); if (al > 0 && al < 2.2 && sd < .7) { want = Math.min(want, 1.2); break; } } } P.vel = v0 + (want - v0) * (1 - Math.exp(-dt * (want > v0 ? ACCK().a : ACCK().b))); curbHop(v0); spW = Math.max(.9, P.vel); P.pitch = (P.pitch || 0) * Math.exp(-dt * 5) + Math.max(-1, Math.min(1, (v0 - P.vel) / Math.max(dt, .001) / 9)) * (1 - Math.exp(-dt * 5)); } else { if (P.inCar && !P.boat && (P.vel || 0) > 2.6 && FEEL.skid) FEEL.skid(P, P.vel, !!(FX.rain || FX.storm)); P.vel = 0; P.pitch = 0; }
  if (PUR && PUR.sus) spW *= PUR.mode * (Math.hypot(PUR.sus.x - P.x, PUR.sus.y - P.y) < 2.2 ? .7 : 1);
  if (P.path.length) { const done = stepAlong(P, dt, spW); if (done && P.onArrive) { const f = P.onArrive; P.onArrive = null; f(); } }
  else P.moving = false;
  if (P.inCar && pcar) { pcar.x = P.x; pcar.y = P.y; pcar.dir = P.dir; pcar.bar = !!(call && call.accepted); }
  FEEL.drive(dt, P, !!(FX.rain || FX.storm), inside || ATTRACT);
  if (P.boat && pboat) { pboat.x = P.x; pboat.y = P.y; pboat.dir = P.dir; }
  if (S.unit === 'k9' && !P.inCar && !P.boat) { const tx = P.x - (P.face > 0 ? .7 : -.7) * .7, ty = P.y + .55, d = Math.hypot(tx - K9.x, ty - K9.y); K9.moving = d > .08; if (d > 6) { K9.x = tx; K9.y = ty; } else { K9.x += (tx - K9.x) * Math.min(1, dt * 4); K9.y += (ty - K9.y) * Math.min(1, dt * 4); } K9.face = P.face; K9.still = K9.moving || P.moving ? 0 : K9.still + dt; }
  // at speed the camera leads where you're heading, so you see the road ahead and feel the speed (a pan only: a zoom
  // that followed the speed kept the ground buffer from settling and redrew the ground from scratch every frame)
  { const car = P.inCar && !P.boat && S.cfg.motion !== false && !ATTRACT, v = car ? (P.vel || 0) : 0, [ix, iy] = iso(P.x, P.y), mx = ix - (LEAD.px == null ? ix : LEAD.px), my = iy - (LEAD.py == null ? iy : LEAD.py), mm = Math.hypot(mx, my); LEAD.px = ix; LEAD.py = iy;
    const want = car && mm > .01 && mm < 40 ? Math.min(70, v * 9) : 0, kl = 1 - Math.exp(-dt * 1.6); LEAD.x += ((want ? mx / mm * want : 0) - LEAD.x) * kl; LEAD.y += ((want ? my / mm * want : 0) - LEAD.y) * kl;
    leanTick(dt); if (!cam.free) { const kf = 1 - Math.exp(-dt * 6); cam.x += (ix + LEAD.x + LEAN.x - cam.x) * kf; cam.y += (iy - 22 + LEAD.y + LEAN.y - cam.y) * kf; } }
  { const f = focus(); peds.forEach((p, k) => { if (Math.hypot(p.x - f[0], p.y - f[1]) > 30) peds[k] = newPed(); }); traffic.forEach((c, k) => { if (!c.bk && Math.hypot(c.x - f[0], c.y - f[1]) > 34) traffic[k] = newCar(); }); }
  sirenLook(false);
  cheerTick();
  peds.forEach((p) => { if (p.wait > 0) { p.wait -= dt; p.moving = false; return; } if (!p.path.length) { if (p.shel === 1) { p.shel = 2; p.wait = FX.rain ? 16 + Math.random() * 22 : 2; return; } p.shel = 0; const wet = (FX.rain || FX.storm) && !inside && !p.jog && !p.kid && Math.random() < .55, sh = wet ? shelterNear(p) : null, t = sh || nearTile(W.walk, 24); const path = Math.hypot(t[0] - p.x, t[1] - p.y) < 16 ? astar(p.x, p.y, t[0], t[1], pedPass, true) : null; if (path) { p.path = path; if (sh) p.shel = 1; } else p.wait = 1; return; } if (stepAlong(p, dt, p.sp)) p.wait = 1 + Math.random() * 4; });
  const lights = P.inCar && call && call.accepted && !inside; TRF = (TRF + 1) % 3; const fv = focus();
  const sceneAt = scene || (call && call.accepted && Math.hypot(call.x - P.x, call.y - P.y) < 4) ? [P.x, P.y] : null;
  traffic.forEach((c, ci) => { const dme = Math.hypot(c.x - P.x, c.y - P.y);
    if (c.bk) { bkDrive(c, dt); return; }
    if (lights && !c.yieldT && dme < (c.temper === 'deaf' ? 1.6 : 5.5)) { c.yieldT = c.temper === 'freeze' ? 3.4 : c.temper === 'panic' ? 2.2 : 2.6; c.yieldK = 0; c.yieldHow = c.temper; trafficMoment(c); }
    if (c.yieldT > 0) { c.yieldT -= dt; c.yieldK = c.yieldHow === 'pull' || c.yieldHow === 'deaf' ? Math.min(1, (c.yieldK || 0) + dt * 2.5) : 0; c.moving = false; if (c.yieldT <= 0) { c.yieldT = 0; c.yieldK = 0; } return; }
    // a marked car nearby makes drivers ease off; a scene makes them slow down and look
    c.spMul = (P.inCar && !lights && dme < 4 ? .7 : sceneAt && Math.hypot(c.x - sceneAt[0], c.y - sceneAt[1]) < 6 ? .45 : 1) * (FX.fog ? .8 : FX.rain ? .88 : 1); // weather slows everyone
    if (Math.abs(c.x - fv[0]) + Math.abs(c.y - fv[1]) > 22 && ci % 3 !== TRF) return; const cdt = Math.abs(c.x - fv[0]) + Math.abs(c.y - fv[1]) > 22 ? dt * 3 : dt;
    if (c.stopped) return; if (c.stopT > 0) { c.stopT -= cdt; c.moving = false; return; } if (!c.path.length) { if (c.bus && !c.stopT0) { c.stopT = 3.5; c.stopT0 = 1; return; } c.stopT0 = 0; if ((c.retryT -= cdt) > 0) return; c.retryT = 1.2; for (let k = 0; k < 6; k++) { const x = Math.floor(c.x + (Math.random() - .5) * 40), y = Math.floor(c.y + (Math.random() - .5) * 40); if (roadPass(x, y)) { const p = roadRoute(c, x, y); if (p && p.length > 3) { c.path = p; break; } } } return; } if (carAhead(c)) { c.waitT = (c.waitT || 0) + cdt; if (c.waitT < 2.5) { c.moving = false; return; } } else c.waitT = 0; stepAlong(c, cdt, c.sp * (c.spMul || 1)); });
  sweepTick();
  // arrive on a call
  if (call && call.pursuit && call.accepted && P.inCar && !PUR && !inside && Math.hypot(call.x - P.x, call.y - P.y) < 5) purStart(call);
  else if (call && !inside && Math.hypot(call.x - P.x, call.y - P.y) < 1.7 && !scene && !heldByLeave() && !RING && !PUR) ringOpen(call);
  if (PUR) purTick(dt);
  HQ.tick(dt); /* calls holding while you work (holding.js) */
  if (!call && !scene && !S.x6 && !S.offDuty && !RIDING && !HQ.list().length) { nextCall -= dt * NR.pace(); if (nextCall <= 0) dispatchCall(); }
  if (call && clock - call.t0 > callWait() + BUFF.wait) { radio('Dispatch', S.cs + ', disregard; another unit took that call.'); if (call.backup && net) net.backup(null); call = null; callCard(); nextCall = 20; if (net) { net.status('patrol'); net.backup(null); } }
  // Known on the Beat: a regular who knows you waves you over and points out something that's off nearby
  if (hasSk('com2') && !inside && (WAVED._t = (WAVED._t || 0) + dt) > 1) { WAVED._t = 0; const r = regs.find((x) => !WAVED[x.n.id] && !x.n.cat && (S.npc[x.n.id] || 0) >= 2 && Math.hypot(x.x - P.x, x.y - P.y) < 5);
    if (r) { WAVED[r.n.id] = 1; r.waveT = performance.now() + 2500; const o = observes.filter((q) => !q.seen).sort((a2, b2) => Math.hypot(a2.x - P.x, a2.y - P.y) - Math.hypot(b2.x - P.x, b2.y - P.y))[0];
      if (o) { o.seen = true; toast(r.n.name + ' waves you over: "Officer, take a look over there."'); } else toast(r.n.name + ' waves: "Quiet one today, officer."'); } }
  // observation moments appear only up close
  observes.forEach((o) => { if (!o.seen && Math.hypot(o.x - P.x, o.y - P.y) < spotR()) { o.seen = true; toast((S.unit === 'k9' ? 'Your K9 alerts. ' : '') + 'Something\'s off: ' + o.text + '. Tap the ! to check it out.'); beep(880, .08, 'sine', .04); if (S.unit === 'k9') { beep(520, .07, 'square', .03, .1); beep(520, .07, 'square', .03, .22); } } });
  infos.forEach((i) => { if (i.cool > 0) i.cool -= dt; });
  // gates
  W.gates.forEach((g) => { if (Math.abs(P.x - (g.x + .5)) < 1.2 && Math.abs(P.y - (g.y + 1)) < 1.6 && !g.prompted) { g.prompted = true; gatePrompt(g); } else if (Math.hypot(P.x - (g.x + .5), P.y - (g.y + 1)) > 3) g.prompted = false; });
  // siren
  if ((P.inCar || P.boat) && call && call.accepted) { sirenT -= dt; if (sirenT <= 0) { sirenT = .9; beep(720, .42, 'sine', .018); beep(980, .42, 'sine', .018, .45); } }
  if (net && now - moveSent > 120) { moveSent = now; net.move(P.x, P.y, P.boat ? 2 : P.inCar ? 1 : 0, P.dir); }
  liveUpdate(dt);
  LIFE.update(dt); escTick(dt); evTick(dt); DSEAT.tick(dt); SROOM.tick(dt); CLOG.tick(dt); UIS.tick(dt); TG.tick(dt); SPEC.tick(dt, P.x, P.y); RF.tick(dt); OFF.tick(dt); OM.tick(dt); CADET.tick(dt); ACAD.tick(dt); EVT.dailyTick(dt); storyUpdate(dt); COLD.tick(dt); if (!CUT) objectiveHud(); trackerHud(dt); trailUpdate(dt); loreCheck(dt); tipsUpdate(dt); musicUpdate(dt); trophyCheck(dt); squadTick(dt); factWatch(); lampT -= dt; if (lampT <= 0) { lampT = 4; lampsUpdate(); }
  if (inside && !P.path.length && Math.hypot(W.door[0] - P.x, W.door[1] - P.y) < .45) exitBuilding();
  hudClock();
  if (clock >= SHIFT_MIN && !scene && !(call && call.accepted && call.overtime && clock < SHIFT_MIN + 90)) endOfWatch(); // overtime holds the shift for the call you took, up to 90 minutes
}

// ---------- drawing ----------
// each district's night: the color of its dark, its dusk and dawn light, and its streetlamps (Central warm white, Eastside
// a pink neon wash, Riverside teal water-dark and gold dusk, the industrial park sodium orange, Justice Row cold LED)
const DNIGHT = { 0: { col: '8,12,34', dusk: '255,140,60', dawn: '255,170,110', lamp: '255,212,140' }, 1: { col: '20,8,40', dusk: '255,90,150', dawn: '255,150,170', lamp: '255,196,222' }, 2: { col: '4,18,32', dusk: '255,184,80', dawn: '176,212,255', lamp: '255,226,180' },
  3: { col: '22,13,6', dusk: '255,118,40', dawn: '232,200,150', lamp: '255,166,64' }, 4: { col: '10,10,42', dusk: '190,120,220', dawn: '255,200,170', lamp: '212,226,255' } };
const dnight = () => DNIGHT[W ? W.did : 0] || DNIGHT[0];
function darkness() {
  if (inside) return { a: 0, tint: null };
  const h = hourNow(), D = dnight();
  // golden hour, then dusk that reads as dusk the minute the night shift starts: the dark eases in fast and the warm
  // light lingers on into blue hour instead of the city sitting at noon until 1830
  if (h >= 7 && h < 16.75) return { a: 0, tint: null };
  if (h >= 16.75 && h < 17.5) { const k = (h - 16.75) / .75; return { a: 0, tint: 'rgba(' + D.dusk + ',' + (.16 * k).toFixed(3) + ')', col: D.col }; }
  if (h >= 17.5 && h < 20) { const k = (h - 17.5) / 2.5, e = 1 - (1 - k) * (1 - k); return { a: e * .74, tint: k < .7 ? 'rgba(' + D.dusk + ',' + (.16 * (1 - k / .7)).toFixed(3) + ')' : null, col: D.col }; }
  if (h >= 5 && h < 7) { const k = (h - 5) / 2; return { a: .74 * (1 - k), tint: k > .3 ? 'rgba(' + D.dawn + ',' + (.12 * k) + ')' : null, col: D.col }; }
  return { a: .74, tint: null, col: D.col };
}
// static things (props, doors, manholes) keep their screen position and their draw entry, so a frame allocates almost nothing for them
// districts you can travel to next are built ahead of time between frames, so a transfer loads instantly
const PREBUILT = new Map();
function prebuildSoon() { idleSoon((dl) => { if (!W || ATTRACT) return; const next = (S.unlocked || []).filter((d) => d !== W.did && !PREBUILT.has(d)).slice(0, 2 - PREBUILT.size); if (!next.length || dl.timeRemaining() < 20 && !dl.didTimeout) { if (next.length) setTimeout(prebuildSoon, 3000); return; } try { PREBUILT.set(next[0], buildDistrict(next[0])); } catch (e) {} if (next.length > 1) setTimeout(prebuildSoon, 2000); }); }
let RNOW = 0, RZ = 1, RES_CAP = 2, resWant = 0, resN = 0;
// sprite resolution follows the on-screen scale once the zoom has settled for a moment (never while pinching)
function spriteResTick(now) {
  // pass 11 (2026-12-02): sprites are painted at exactly the scale they show at, so buildings and props go down 1:1 on
  // whole pixels. They were painted at 1.25x or more in steps of 0.1 and shrunk as they were drawn, the dearest copy
  // there is where the browser draws without the graphics chip (1.8 million pixels a night frame), and a shrink that
  // small softens more than it sharpens. Still repainted only after 24 steady frames at a new zoom
  const t = Math.max(.5, Math.min(RES_CAP, Math.round(zoomTarget() * dpr * 1e4) / 1e4));
  if (t === RES) { resN = 0; return; } if (t !== resWant) { resWant = t; resN = 0; } if (!now && ++resN < 24) return;
  setRes(t); resN = 0; SPR.forEach((x) => { if (x.canvas) x.stale = 1; });
}
const lightProps = () => W._lights || (W._lights = W.props.filter((p) => p.t === 'lamp' || p.t === 'canopy' || p.t === 'mast' || p.t === 'lights'));
const isoC = (o) => o._iso || (o._iso = iso(o.x, o.y));
// props never move once a district is built, so they're sorted once into 512 px screen buckets and each frame only
// visits the buckets the view overlaps, instead of every prop in the district
const PB = 512;
function eachVisIn(list, tag, x0, y0, x1, y1, fn) {
  if (W[tag + 'A'] !== list || W[tag + 'N'] !== list.length) { const m = new Map(); list.forEach((p) => { const q = isoC(p), k = (Math.floor(q[0] / PB) + 2048) * 4096 + Math.floor(q[1] / PB) + 2048; let a = m.get(k); if (!a) m.set(k, a = []); a.push(p); }); W[tag] = m; W[tag + 'A'] = list; W[tag + 'N'] = list.length; }
  const m = W[tag], bx1 = Math.floor(x1 / PB), by1 = Math.floor(y1 / PB);
  for (let bx = Math.floor(x0 / PB); bx <= bx1; bx++) for (let by = Math.floor(y0 / PB); by <= by1; by++) { const a = m.get((bx + 2048) * 4096 + by + 2048); if (a) for (let i = 0; i < a.length; i++) fn(a[i]); }
}
const eachVisProp = (x0, y0, x1, y1, fn) => eachVisIn(W.props, '_pb', x0, y0, x1, y1, fn);
// the street lights near the view this frame: the night layer's three passes walk this short list instead of every light
const VL = [], vlPush = (p) => VL.push(p);
const DLIST = [], DCMP = (a, b) => a.d - b.d;
// ?probe: where a frame's time goes (ground, building the draw list, drawing it, lighting, the top layer), kept for the
// slowest frames, so hitches can be traced to a part of the frame (off by default, a skipped branch)
let PROBE = /[?&](probe|perf)\b/.test(location.search); const PRB = []; /* also on while the Speed readout shows, which reads the pass times (rec 90) */ function probeRec(t, fresh) { const tot = t.reduce((a, b) => a + b, 0); PRB.push({ tot, t: t.map((x) => +x.toFixed(1)), fresh }); if (PRB.length > 900) PRB.shift(); }
// a car's lane spot on screen, worked out once a frame and shared by its light hole, headlight beam and glow (it was three times)
function carIso(c) { if (c._lf !== TRIMN) { c._lf = TRIMN; const off = laneOff(c), q = iso(c.x + off[0], c.y + off[1]); c._lq = c._lq || [0, 0]; c._lq[0] = q[0]; c._lq[1] = q[1]; } return c._lq; }
// every other cadet, without building a new array of their ids (it ran eight times a frame)
function eachOther(fn) { for (const k in others) fn(k, others[k]); }
// a headlight beam, painted once per direction and zoom step and stamped (rec 98: it was a new gradient and path for every
// car, every night frame, about 11 gradients a frame). The same shape and fade: the stamp is drawn at the exact zoom.
const BEAMC = new Map();
function beamSprite(dir, z) { const zq = Math.max(.05, Math.round(z * 100) / 100), k = dir + '|' + zq; /* pass 12: painted at the zoom it shows at (1% steps, was 6%) so it lands 1:1 */ let sp = BEAMC.get(k); if (sp) return sp;
  const f = DIRF[dir], x0 = f[0] * 14, y0 = f[1] * 14 - 4, x1 = f[0] * 120, y1 = f[1] * 120, nx = -f[1] * 34, ny = f[0] * 34;
  const P = [[x0 - nx * .15, y0 - ny * .15], [x1 - nx, y1 - ny], [x1 + nx, y1 + ny], [x0 + nx * .15, y0 + ny * .15]], mx = Math.min(...P.map((p) => p[0])) - 1, my = Math.min(...P.map((p) => p[1])) - 1, w = Math.max(...P.map((p) => p[0])) + 1 - mx, h = Math.max(...P.map((p) => p[1])) + 1 - my;
  const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w * zq)); c.height = Math.max(1, Math.ceil(h * zq)); const g = c.getContext('2d'); if (!g) return { c, ox: 0, oy: 0, w: 0, h: 0 }; g.scale(c.width / w, c.height / h); g.translate(-mx, -my);
  const bg = g.createLinearGradient(x0, y0, x1, y1); bg.addColorStop(0, 'rgba(255,245,215,.22)'); bg.addColorStop(1, 'rgba(255,245,215,0)'); g.fillStyle = bg; g.beginPath(); P.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.fill();
  if (BEAMC.size > 48) BEAMC.clear(); sp = { c, ox: mx, oy: my, w, h }; BEAMC.set(k, sp); return sp; }
const SPRBUDGET = (/iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent)) ? 160 : navigator.deviceMemory && navigator.deviceMemory < 4 ? 256 : 512) * 1048576; // rec 102
// the GPU city renderer (owner's go, 2026-12-02, stage 1, beta): on, the frame's drawing goes to the GPU through gpu2d.js and
// the fused-effects pass reads it there; the GL canvas is shown in the street canvas's place
let GPUW = null, GPUON = false, GPUERR = null; const GPUQ = /[?&]gpu\b/.test(location.search);
let GPUFORCE = null, HOLD = false; // tests: draw one frame on either renderer while the city holds still
function gpuWanted() { return !!(GLP && GLP.ok && !GPUERR && !PHOTO && S.cfg.quality !== 'ultra' && (GPUFORCE !== null ? GPUFORCE : S.cfg.gpu === true || GPUQ || (S.cfg.gpu === 'auto' && (GPA.run ? GPA.try : !!(S.gpuAuto && S.gpuAuto.k === cv.width + 'x' + cv.height && S.gpuAuto.on))))); }
// Auto for the GPU city: once the effects engine is settled for this screen size, time 90 frames with the GPU city on
// against the frame time just measured, and keep it on unless it is slower (a tie keeps it: same speed, less work for the
// processor and the battery). A scene or pause interrupts the timing and it tries again later.
const GPA = { run: false, try: false, t: [], c: 0 };
// the Auto pick between the classic and GPU city (PLAN100 82.3, tuned on the emulated device profiles, 2026-12-05):
// frame times there spread 17 to 46 ms either way, so a 3% edge was noise. The GPU city is kept when its median frame
// is within 5% of the classic one, and always when the classic city is under the 30 fps floor (a median past 33.4 ms)
// and the GPU city is faster: on the slowest profile the GPU city ran at 15 fps against the classic city's 7.
const GPU_TOL = 1.05; function gpuPick(c, f) { return f <= c * GPU_TOL || (c > 33.4 && f < c); }
function gpuAutoTick(now, ms) { const k = cv.width + 'x' + cv.height; if (S.cfg.gpu !== 'auto' || !GLP || !GLP.ok || GPUERR || GLA.run || !(S.glAuto && S.glAuto.k === k)) { GPA.run = false; return; } if (!GPA.run && S.gpuAuto && S.gpuAuto.k === k) return;
  if (!GPA.run) { if (paused || CUT || inside || !W || now < 12000) return; GPA.run = true; GPA.try = false; GPA.t = []; return; }
  if (paused || CUT) { GPA.run = false; return; } GPA.t.push(ms); if (GPA.t.length < 90) return; const med = GPA.t.slice(15).sort((a, b) => a - b)[37];
  if (!GPA.try) { GPA.c = med; GPA.try = true; GPA.t = []; return; } S.gpuAuto = { k, on: gpuPick(GPA.c, med), c: +GPA.c.toFixed(2), f: +med.toFixed(2) }; GPA.run = false; GPA.try = false; saveS(); }
function gpuShow(on) { const g = GLP && GLP.canvas; if (!g) return; if (on) { if (!g.parentNode) { g.id = 'viewGL'; cv.parentNode.insertBefore(g, cv.nextSibling); } g.style.cssText = 'position:absolute;pointer-events:none;left:' + cv.offsetLeft + 'px;top:' + cv.offsetTop + 'px;width:' + cv.clientWidth + 'px;height:' + cv.clientHeight + 'px;'; g.hidden = false; } else if (g.parentNode) g.hidden = true; }
let TRIMN = 0; function render(now) { const pr0 = PROBE ? performance.now() : 0;
  { const want = gpuWanted(); if (want && !GPUW) { try { GPUW = makeGL2D(GLP.gl, cv); } catch (e) { GPUERR = String(e); console.warn('GPU city renderer off:', e); } } const on = want && !!GPUW; if (on !== GPUON) { GPUON = on; gpuShow(on); } if (GPUON) { GPUW.begin(); ctx = GPUW.ctx; } }
  try { renderBody(now, pr0); } finally { if (GPUON) { GPUW.end(); ctx = CTX2; } } }
function renderBody(now, pr0) { RNOW = now; LBLR.length = 0; frameStart(); spriteResTick(false); if ((++TRIMN & 31) === 0) trimSprites(); if ((TRIMN & 127) === 0) trimSpriteBytes(SPRBUDGET); /* building sprites off screen are let go twice a second, day or night (it ran every night frame and never by day, so a day shift kept every building it had drawn) */
  const z = cam.z * dpr; RZ = z; ctx.setTransform(1, 0, 0, 1, 0, 0);
  // the camera lands on whole device pixels: crisper sprites, and the ground buffer copies 1:1 with no resampling
  const tx = Math.round(cv.width / 2 - cam.x * z), ty = Math.round(cv.height / 2 - cam.y * z);
  if (!GB || GB.z !== z || G.canvas || GB.G !== G) { ctx.fillStyle = '#0d1422'; ctx.fillRect(0, 0, cv.width, cv.height); }
  ctx.setTransform(z, 0, 0, z, tx, ty);
  groundDraw(z, tx, ty); if (!inside && FEEL.marks) { ctx.setTransform(z, 0, 0, z, tx, ty); FEEL.marksDraw(ctx, iso, now); } /* the ground blit can leave the canvas in screen space */ const pr1 = PROBE ? performance.now() : 0;
  const vx0 = cam.x - cv.width / 2 / z - 120, vx1 = cam.x + cv.width / 2 / z + 120, vy0 = cam.y - cv.height / 2 / z - 300, vy1 = cam.y + cv.height / 2 / z + 140;
  // anchors of people, cars and props: their sprites reach at most ~80 px sideways, ~140 px up and ~30 px down, so the
  // test is that tight; the wider box above stays for the grid lookups (buildings are culled by their own bounds)
  const sx0 = cam.x - cv.width / 2 / z - 80, sx1 = cam.x + cv.width / 2 / z + 80, sy0 = cam.y - cv.height / 2 / z - 40, sy1 = cam.y + cv.height / 2 / z + 150;
  const vis = (sx, sy) => sx > sx0 && sx < sx1 && sy > sy0 && sy < sy1; BV[0] = cam.x - cv.width / 2 / z - 20; BV[1] = cam.x + cv.width / 2 / z + 20; BV[2] = cam.y - cv.height / 2 / z - 24; BV[3] = cam.y + cv.height / 2 / z + 20;
  const list = DLIST; list.length = 0; // one draw list reused every frame (a new array each frame was garbage)
  if (!inside && LFL.list.length) LFL.drawEach((f) => { const q = iso(f.x, f.y); if (!vis(q[0], q[1])) return; f._sx = q[0]; f._sy = q[1]; list.push(f._it || (f._it = { d: f.x + f.y - .4, f: () => LFL.draw(ctx, f._sx, f._sy, RNOW, f) })); }); /* flares other cadets left on the road (rec 56) */
  if (P.inCar && P.path && P.path.length > 1) { ROUTE_ITEM.z = z; ROUTE_ITEM.tx = tx; ROUTE_ITEM.ty = ty; list.push(ROUTE_ITEM); } /* the route line lies on the road, under every car and person (rec 75) */
  // buildings between you and the camera fade so you can always see yourself (and others near you)
  const [pix, piy] = iso(P.x, P.y), pd = P.x + P.y, cw = REC.crew, [cix, ciy] = cw ? iso(cw.x, cw.y) : [0, 0], cd = cw ? cw.x + cw.y : 1e9; /* and the neighbor taking the plywood down, so you can watch */
  let fresh = 0; RELIT = 0; const PF = (vx1 - vx0) * .5; SPR.forEach((s) => { if (!(s.bx + s.bw > vx0 && s.bx < vx1 && s.by + s.bh > vy0 && s.by < vy1)) { if (SPRW && (!s.canvas || s.stale) && s.bx + s.bw > vx0 - PF && s.bx < vx1 + PF && s.by + s.bh > vy0 - PF && s.by < vy1 + PF) sprAsk(s); return; } { if (!s.canvas) { if (fresh > 6) return; fresh++; } spriteOf(s);
    const b = s.b, near = !ATTRACT && s.depth > pd && P.x < b.x + b.w + 2.5 && P.y < b.y + b.d + 2.5 && P.x > b.x - 3 && P.y > b.y - 3,
      cover = !ATTRACT && s.depth > pd && pix > s.x + 6 && pix < s.x + s.canvas.lw - 6 && piy - 30 > s.y + 10 && piy - 6 < s.y + s.canvas.lh || s.depth > cd && cix > s.x + 6 && cix < s.x + s.canvas.lw - 6 && ciy - 30 > s.y + 10 && ciy - 6 < s.y + s.canvas.lh;
    const target = near || cover ? .3 : 1; s.al = s.al == null ? 1 : s.al + (target - s.al) * .18;
    if (!s._item || s._item.d !== s.depth) s._item = { d: s.depth, f: () => { if (s.al < .98) { ctx.globalAlpha = s.al; ctx.drawImage(s.canvas, Math.round(s.x * RZ) / RZ, Math.round(s.y * RZ) / RZ, s.canvas.lw, s.canvas.lh); ctx.globalAlpha = 1; } else ctx.drawImage(s.canvas, Math.round(s.x * RZ) / RZ, Math.round(s.y * RZ) / RZ, s.canvas.lw, s.canvas.lh); } }; list.push(s._item); } });
  eachVisProp(vx0, vy0, vx1, vy1, (p) => { if (p.hide > RNOW) return; const q = isoC(p), sx = q[0], sy = q[1]; if (!vis(sx, sy)) return; if (!p._item) p._item = { d: p.x + p.y + (p.dz || 0) /* a prop on a wall sorts in front of its building */, f: p.t === 'furn' ? () => { const fade = p.wall && !p.front && p.x > P.x - .3 && p.y > P.y - .3 && (p.x + p.y) - (P.x + P.y) < 4.5; if (fade) ctx.globalAlpha = .28; drawFurn(ctx, p, sx, sy, RNOW, W.wallCol); ctx.globalAlpha = 1; } : CITY.season === 'holiday' && p.t === 'lamp' ? () => { drawPropFast(ctx, p, sx, sy, RNOW, NIGHT); CITY.drawSeason(ctx, sx, sy, p, RNOW); } : () => drawPropFast(ctx, p, sx, sy, RNOW, NIGHT) }; list.push(p._item); });
  if (inside) { W.staff.forEach((st) => { if (st._it) st._it.d = st.x + st.y; list.push(st._it || (st._it = { d: st.x + st.y, f: () => { const now = RNOW; staffDraw(ctx, st, now); if (st.npc) { const [sx, sy] = iso(st.x, st.y); if (Math.hypot(st.x - P.x, st.y - P.y) < 6) label(sx, sy - 48, st.npc.icon + ' ' + st.npc.name, '#fde68a'); if (!talkedNow[st.npc.id]) bubble(sx, sy - 66, '💬', '#fde68a', now); } } })); }); W.visitors.forEach((v) => { if (v._it) v._it.d = v.x + v.y; list.push(v._it || (v._it = { d: v.x + v.y, f: () => visitorDraw(ctx, v, RNOW) })); }); } /* staff and visitors keep one draw item each (they stand still), not a new object and closure every frame */
  else { doorMarks(list, vis, now); regsDraw(list, vis, now); }
  // locked gates get a barricade
  PINS.street((d, f) => list.push({ d, f }), iso, vis, ctx); /* your pins, as flags on the street */
  W.gates.forEach((g) => { const q = g._giso || (g._giso = iso(g.x + .5, g.y + 1)); if (!vis(q[0], q[1])) return; list.push(g._it || (g._it = { d: g.x + g.y + 1.5, f: () => gateArt(q[0], q[1], S.unlocked.includes(g.to), g, RNOW) })); }); /* a gate doesn't move: its spot and draw item are made once */
  // each walker keeps one draw item and its screen spot, reused every frame (was a new object and closure per walker per frame)
  if (!ATTRACT) thanksDraw(list, now, vis);
  for (let i = 0; i < peds.length; i++) { const p = peds[i], q = iso(p.x, p.y); if (!vis(q[0], q[1])) continue; const it = p._it || (p._it = { d: 0, f: () => pedDraw(p) }); p._sx = q[0]; p._sy = q[1]; it.d = p.x + p.y; list.push(it); }
  function pedDraw(p) { const sx = p._sx, sy = p._sy, now = RNOW;
    if (p.bike) { bikeFast(ctx, sx, sy, p.dir || 0, now, !!p.moving, (x, y, o) => { const r = p._rider || (p._rider = { s: .72, shirt: p.shirt, skin: p.skin, hair: p.hair, pants: p.pants, ph: p.ph, glance: false, acc: p.acc }); r.face = o.face; r.back = o.back; r.moving = false; r.s = o.s; personFast(ctx, x, y, r, now, p._rk || (p._rk = 'bk' + p.ph + (p.shirt || '') + (p.skin || '') + (p.hair || '') + (p.pants || ''))); }); return; }
    if (p.dog) { const side = p.face > 0 ? -1 : 1; dogFast(ctx, sx + side * 13, sy + 4, p.face || 1, !!p.moving, now); wShape('leash' + side, sx + side * 8.5, sy - 8, 7, 8, (g) => { g.strokeStyle = 'rgba(30,30,30,.7)'; g.lineWidth = .8; g.beginPath(); g.moveTo(side * -4.5, -6); g.quadraticCurveTo(side * .5, 6, side * 4.5, 4); g.stroke(); }); } /* GPU stage 6: the leash is a stamp */
    if (!p.ent) Object.defineProperty(p, 'ent', { value: p }); /* walkers push off and settle (weight) */ personFast(ctx, sx, sy, p, now, p.wave ? pedKey(p) + '|w' : pedKey(p)); if (p._howl > now && p.dog) speech(sx + (p.face > 0 ? -13 : 13), sy - 22, 'Awooo!'); if (p._cheerAt && now > p._cheerAt - 0 && now < p._cheerAt + 3800 && !CUT) speech(sx, sy - 56, p._cheerLine); }
  citizens.forEach((p) => { const q = iso(p.x, p.y); if (!vis(q[0], q[1])) return; p._sx = q[0]; p._sy = q[1]; const it = p._cit || (p._cit = { d: 0, f: () => { personFast(ctx, p._sx, p._sy, p, RNOW, p._ck || (p._ck = 'c' + p.ph + (p.shirt || '') + (p.skin || '') + (p.hair || '') + (p.kit ? JSON.stringify(p.kit) : ''))); bubble(p._sx, p._sy - 46, '?', '#f5b800', RNOW); } }); it.d = p.x + p.y; list.push(it); }); /* reused items, like the walkers */
  if (PUR && PUR.sus) { const c = PUR.sus, [sx, sy] = iso(c.x, c.y); if (vis(sx, sy)) list.push({ d: c.x + c.y, f: () => car(ctx, sx, sy, c.dir, c.color, false, now, NIGHT, 1) }); }
  traffic.forEach((c, ci) => { const cq = carIso(c), sx = cq[0], sy0 = cq[1]; /* pass 35: the frame's cached spot, no new arrays */ if (vis(sx, sy0)) { /* living machines: a moving car rides on its springs, a fraction of a pixel, each on its own rhythm */ c._sx = sx; c._sy = sy0 - (c.moving !== false && !c.yieldT ? (Math.sin(now / 115 + ci * 1.7) + Math.sin(now / 71 + ci)) * .22 : 0); const it = c._it || (c._it = { d: 0, f: () => trafDraw(c) }); it.d = c.x + c.y; list.push(it); } });
  /* each car keeps one draw item, reused every frame (it was a new object and closure per car per frame), like the walkers */
  function trafDraw(c) { const sx = c._sx, sy = c._sy, now = RNOW; { if (c.viol) ring(sx, sy, '#ef4444', now); const dp = carWeight(c, now); if (dp) { const f = DIRF[c.dir & 3]; ctx.save(); ctx.translate(sx, sy); ctx.rotate(dp * .035 * (f[0] > 0 ? 1 : -1)); ctx.translate(-sx, -sy + Math.abs(dp) * .8); } c.v ? vehicle(ctx, sx, sy, c.dir, c.v, now, NIGHT, !!c.on) : car(ctx, sx, sy, c.dir, c.color, false, now, NIGHT, 1); if (dp) ctx.restore(); } }
  if (!inside && !ATTRACT) { LIFE.drawKid(list, vis, now); PREM.drawSigns(list, vis, ctx); ECHO.draw(list, vis, ctx, observes); REW.draw(list, vis, ctx, now); RUM.draw(list, vis, now); TOUCH.draw(list, vis, now); CITY.draw(list, vis, ctx, now); }
  if (!inside && !ATTRACT) SIDE.forEach((q) => { if (!q.giverAt || !sideAvail(q) || (LEAD_ONLY.has(q.id) && !(S.leadDone || {})['q:' + q.id])) return; /* found only by listening (rumors.js) */ const g = giverPos(q), t = TEMP[q.giver]; if (!g || !t) return; const [sx, sy] = iso(g.x, g.y); if (!vis(sx, sy)) return;
    const it = q._it || (q._it = { d: 0, f: () => { const sx = q._sx, sy = q._sy, t2 = TEMP[q.giver]; { const cl = castLook(q.giver); if (cl) personFast(ctx, sx, sy, (cl._draw || (cl._draw = Object.assign({}, cl, { moving: false, face: -1 }))), RNOW, 'cl' + q.giver); } /* the same person you'll see in the dialogue portrait */ if (t2) label(sx, sy - 50, t2.icon + ' ' + t2.name, '#7dd3fc'); } }); q._sx = sx; q._sy = sy; it.d = g.x + g.y; list.push(it); }); /* one draw item per giver, reused (was a new object, closure and string hash per quest per frame) */
  if (pcar && !P.inCar) { const [sx, sy] = iso(pcar.x, pcar.y); list.push({ d: pcar.x + pcar.y, f: () => { if (RIDE() !== 'car') rideArt(ctx, sx, sy, pcar.dir || 0, RIDE(), now, false, RIDE() === 'horse' ? () => {} : () => {}, false); else { const db = (now - DOORT) / 480, by = db >= 0 && db < 1 ? Math.sin(db * Math.PI * 2.5) * (1 - db) * 1.8 : 0; vehicle(ctx, sx, sy + by, pcar.dir, rankLvl() >= 4 ? myCruiser() : LIFE.ride(U().ride), now, NIGHT, false); } /* the car rocks on its springs when the door shuts */ if (Math.hypot(pcar.x - P.x, pcar.y - P.y) < 5) label(sx, sy - 40, RIDE() === 'car' ? 'Your ' + U().ride.label.toLowerCase() : 'Your ' + RIDES[RIDE()].name.toLowerCase(), '#f5b800'); } }); }
  if (NR.active() && !inside) { const gh = NR.ghost(NR.elapsed()); if (gh) { const [sx, sy] = iso(gh[0], gh[1]); if (vis(sx, sy)) list.push({ d: gh[0] + gh[1], f: () => { const a0 = ctx.globalAlpha; ctx.globalAlpha = .38; vehicle(ctx, sx, sy, gh[2], LIFE.ride(U().ride), now, NIGHT, false); ctx.globalAlpha = a0; } }); } } // your best Shift Rotation run, as a ghost car (rec 129)
  if (pboat && !P.boat) { const [sx, sy] = iso(pboat.x, pboat.y); list.push({ d: pboat.x + pboat.y, f: () => { vehicle(ctx, sx, sy, pboat.dir, { kind: 'boat' }, now, NIGHT, false); if (Math.hypot(pboat.x - P.x, pboat.y - P.y) < 6) label(sx, sy - 30, 'Patrol boat', '#7dd3fc'); } }); }
  if (S.unit === 'k9' && !P.inCar && !P.boat) { const q = iso(K9.x, K9.y); K9._sx = q[0]; K9._sy = q[1]; const it = K9._it || (K9._it = { d: 0, f: () => dogFast(ctx, K9._sx, K9._sy, K9.face, K9.moving, RNOW, call && !call.accepted ? 'alert' : K9.still > 1.6 ? 'sit' : '') }); it.d = K9.x + K9.y; list.push(it); }
  // other cadets: sprite keys and name labels are built when they change (labels at most twice a second), not every frame
  const NEAR_N = cw < 700 ? 10 : 18; // cw is innerWidth cached on resize: reading innerWidth here forced a layout flush every frame
  eachOther((k, o) => { if ((o.n == null ? -1 : o.n) !== (inside ? inside.idx : -1)) return; const oq = iso(o.rx, o.ry); if (!vis(oq[0], oq[1])) return; o._sx = oq[0]; o._sy = oq[1]; o._nn = NEAR_N; /* one reused draw item per cadet (was a new object and closure for each, every frame) */ const oit = o._oit || (o._oit = { d: 0, f: () => { const sx = o._sx, sy = o._sy, now = RNOW, NEAR_N = o._nn; const ou = unitOf(o.u); if (o.v) vehicle(ctx, sx, sy, o.d || 0, o.v === 2 ? { kind: 'boat' } : ou.ride, now, NIGHT, o.st === 'call'); else { const ck = (o.f || '') + '|' + o.u; if (o._ck !== ck) { const tk = String(o.f || 'ostd').split(','), of = (tk.find((t) => /^o(std|pt|unit)$/.test(t)) || 'ostd').slice(1), lk = looks(tk); o._ck = ck; o._kit = kitWith(kitOf(of, o.u), o.f ? lk : {}); o._fl = Object.assign({}, outfitLook(of), lk); o._po = Object.assign({ kit: o._kit, s: 1 }, lookOfToken(tk) || {}); } /* they look like the cadet they made */
      const po = o._po; po.moving = o.moving; po.face = o.face || 1; po.back = o.back; po.stride = o.stride; po.skin = o.skin; if (o._sk !== o.skin || o._pkc !== ck) { o._sk = o.skin; o._pkc = ck; o._pk = 'o' + ck + (o.skin || ''); } personFast(ctx, sx, sy, po, now, o._pk, OCOUNT > 20); if (o.u === 'k9') dogFast(ctx, sx - 14, sy + 6, 1, o.moving, now); if (cam.z > .6 || DRAWN_OTHERS < 25) flair(o._fl, sx, sy, now, 1); } const mate = S.squad && o.g === S.squad.code; if (mate) { ctx.strokeStyle = '#34d399'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(sx, sy, 15, 7.5, 0, 0, Math.PI * 2); ctx.stroke(); } if (mate || o.nearRank < NEAR_N) { if (!o._lt || now > o._ltAt) { o._ltAt = now + 500; o._lt = (sprout(o) ? '🌱 ' : '') + (o.k ? '[' + o.k + '] ' : '') + ou.icon + ' ' + o.c + (o.sh && o.sh !== S.shift ? ' · ' + ({ day: 'Day', mid: 'Mid', night: 'Night' }[o.sh] || '') : ''); } label(sx, sy - (o.v ? 40 : 50), o._lt, '#9cc3ff'); } if (!(mate || o.nearRank < 8)) { /* bubbles only for the closest few */ } else if (o.say && performance.now() - o.sayAt < 7000) speech(sx, sy - (o.v ? 52 : 68), o.say.length > 34 ? o.say.slice(0, 32) + '…' : o.say); else if (o.q && now - o.qAt < 6000) speech(sx, sy - (o.v ? 52 : 68), QUICK[o.q.k] || ''); } }); oit.d = o.rx + o.ry; list.push(oit); });
  if (!ATTRACT && !RIDING) { const [sx, sy] = iso(P.x, P.y); if (ME_SAY && now < ME_SAY.until && !CUT) { const ms = ME_SAY; list.push({ d: 1e9, f: () => speech(sx, sy - (P.inCar ? 84 : 96), ms.t) }); } /* the cadet's line sits above any pin or label on the same spot, drawn last */ list.push({ d: P.x + P.y, f: () => { if (P.boat) vehicle(ctx, sx, sy, P.dir, { kind: 'boat' }, now, NIGHT, call && call.accepted); else if (P.inCar && RIDE() !== 'car') rideArt(ctx, sx, sy, P.dir || 0, RIDE(), now, !!(P.path && P.path.length), riderFn(now), (call && call.accepted) || STOPLIGHTS); else if (P.inCar) { FEEL.wetLights(ctx, sx, sy, now); const rl = FEEL.rollIn(ctx, sx, sy), dip = P.pitch || 0; if (dip) { ctx.save(); const f = DIRF[P.dir & 3]; ctx.translate(sx, sy); ctx.rotate(dip * .035 * (f[0] > 0 ? 1 : -1)); ctx.translate(-sx, -sy + Math.abs(dip) * .8); } vehicle(ctx, sx, sy, P.dir, rankLvl() >= 4 ? myCruiser() : LIFE.ride(U().ride), now, NIGHT, (call && call.accepted) || STOPLIGHTS); if (dip) ctx.restore(); if (rl) ctx.restore(); } else { /* your officer goes through the same cached, finished sprite pipeline as everyone else (ink, rim light, breathing) */ const { b: mb, rk, kk } = meLook(now); { const mic = now < MICT && !scene; if (P.moving || P.inCar || CUT || scene || paused) IDLE0 = now; const idl = !mic && now >= ACTP.until && now - IDLE0 > 7000 && (now - IDLE0 - 7000) % 4400 < 2400 ? IDLES[Math.floor((now - IDLE0 - 7000) / 4400) % IDLES.length] : null, G0 = now < ACTP.until && !P.moving ? ACTP.g : idl ? idl[0] : undefined, IP = idl ? idl[1] : undefined, IMIC = mic || !!(idl && idl[0] === 'mic'); ME_G = (G0 || '') + (IP ? ':' + IP : ''); personFast(ctx, sx, sy, { ent: P, kit: mb.kit, me: true, sex: mb.sex, hst: mb.hst, hair: mb.hair, beard: mb.beard, ph: mb.ph, shirt: mb.shirt, pants: mb.pants, top: mb.top, shorts: mb.shorts, acc: mb.acc, moving: P.moving, face: P.face, back: P.back, stride: P.stride, glance: false, skin: mb.skin, s: 1.08, rank: rk, pet: S.unit === 'k9', gest: G0 === 'mic' ? undefined : G0, prop: IP, mic: IMIC }, now, (IMIC ? kk + '|mic' : kk) + (G0 && G0 !== 'mic' ? '|g' + G0 : '') + (IP ? '|p' + IP : ''), false); } } } }); }
  liveDraw(list, vis, now); if (!ATTRACT) storyCast(list, vis, now);
  ambienceGround(); vfxGround(now, vis); if (!ATTRACT) trailDraw(now);
  const pr2 = PROBE ? performance.now() : 0;
  list.sort(DCMP); for (let i = 0, n = list.length; i < n; i++) list[i].f(); if (FLAGP && FLAGP.flag && !CUT && !inside) { const [fx, fy] = iso(FLAGP.x, FLAGP.y); if (vis(fx, fy)) speech(fx, fy - 70 - (now / 260 % 6 < 3 ? 0 : 2), 'Officer!'); } /* over the buildings: you have to be able to see them wave */ /* 400 items: 56 -> 43 us a frame */ const pr3 = PROBE ? performance.now() : 0;
  ambienceWorld(now); sirenWash(now);
  // fog: you see what is near you and the city fades to gray beyond it, a little further from the car than on foot
  // pass 37: the fog's clear circle around you is painted once per size, strength and zoom and laid down 1:1, with flat
  // fog around it (it was a new radial gradient filled across the whole screen every frame)
  if (FX.fog && !inside) { const [fx, fy] = iso(P.x, P.y), r0 = P.inCar ? 95 : 72, al = (.55 + .35 * FX.fog).toFixed(2), m = ctx.getTransform(), z2 = m.a, R = (r0 + 250) * z2, key = r0 + '|' + al + '|' + z2;
    if (!FOGR || FOGR.key !== key) { const n = Math.ceil(R * 2) + 2, c = FOGR && FOGR.c.width === n ? FOGR.c : document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'), gr = g.createRadialGradient(n / 2, n / 2, r0 * z2, n / 2, n / 2, R); gr.addColorStop(0, 'rgba(205,212,222,0)'); gr.addColorStop(1, 'rgba(205,212,222,' + al + ')'); g.fillStyle = gr; g.fillRect(0, 0, n, n); FOGR = { key, c, col: 'rgba(205,212,222,' + al + ')' }; }
    const c = FOGR.c, n = c.width, X = Math.round(fx * m.a + m.e - n / 2), Y = Math.round((fy - 10) * m.d + m.f - n / 2), W0 = cv.width, H0 = cv.height; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(c, X, Y); ctx.fillStyle = FOGR.col;
    if (Y > 0) ctx.fillRect(0, 0, W0, Y); if (Y + n < H0) ctx.fillRect(0, Y + n, W0, H0 - Y - n); const y0 = Math.max(0, Y), y1 = Math.min(H0, Y + n); if (y1 > y0) { if (X > 0) ctx.fillRect(0, y0, X, y1 - y0); if (X + n < W0) ctx.fillRect(X + n, y0, W0 - X - n, y1 - y0); } ctx.setTransform(m); }
  // player ghost outline so you never lose yourself behind a building
  { const [sx, sy] = iso(P.x, P.y); ctx.globalAlpha = .35; wShape('you', sx, sy, 14, 7.5, (cg) => { cg.strokeStyle = '#f5b800'; cg.lineWidth = 2; cg.beginPath(); cg.ellipse(0, 0, 13, 6.5, 0, 0, Math.PI * 2); cg.stroke(); }); ctx.globalAlpha = 1; } /* pass 52: your ring and the walk target are stamps */
  if (P.path.length) { const [tx, ty] = P.path[P.path.length - 1], [sx, sy] = iso(tx, ty); const rx = 10 + Math.round(Math.sin(now / 150) * 8) / 4; wShape('tgt' + rx, sx, sy, 13, 6, (cg) => { cg.strokeStyle = 'rgba(245,184,0,.8)'; cg.lineWidth = 2; cg.beginPath(); cg.ellipse(0, 0, rx, 5, 0, 0, Math.PI * 2); cg.stroke(); }); }
  // lighting
  const dk = darkness(), GLON = GPUON || !!(GLP && GLP.ok && S.cfg.quality !== 'ultra' && !PHOTO && (S.cfg.glpost === true || (S.cfg.glpost === 'auto' && (GLA.run ? GLA.try : S.glAuto && S.glAuto.k === cv.width + 'x' + cv.height && S.glAuto.on)))); GLF.lc = GLF.gc = GLF.lcTex = GLF.gcTex = null; GLF.tint = null; /* fused effects (Settings > Graphics engine): the layers below are gathered and laid on in one GPU pass at the grade */
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (dk.tint && !/,0(\.00[0-3]\d*)?\)$/.test(dk.tint)) { /* pass 29: a tint too faint to change a pixel is skipped */ if (GLON) { const m = /rgba\(([\d.]+),([\d.]+),([\d.]+),([\d.]+)\)/.exec(dk.tint.replace(/\s/g, '')); if (m) GLF.tint = [m[1] / 255, m[2] / 255, m[3] / 255, +m[4]]; } else { ctx.fillStyle = dk.tint; ctx.globalCompositeOperation = 'multiply'; ctx.fillRect(0, 0, cv.width, cv.height); ctx.globalCompositeOperation = 'source-over'; } }
  if (dk.a > 0.02) {
    const s = GLON || S.cfg.quality === 'low' || S.cfg.quality === 'medium' ? .5 : 1; /* owner's go, 2026-12-02: below High the light layers are drawn at half resolution and smoothed up (light is soft; the dark's cut edges soften a little) */ /* full size: every light lands 1:1 and the layer goes down as a plain copy (the fused path keeps half size: it uploads the layers) */ if (lc.width !== Math.ceil(cv.width * s)) { lc.width = Math.ceil(cv.width * s); lc.height = Math.ceil(cv.height * s); } if (glc.width !== lc.width || glc.height !== lc.height) { glc.width = lc.width; glc.height = lc.height; }
    if (GPUON) { if (!LGL) { LGL = makeGL2D(GLP.gl, lc); GGL = makeGL2D(GLP.gl, glc); } LGL.begin([0, 0, 0, 0]); GGL.begin([0, 0, 0, 0]); lx = LGL.ctx; gx = GGL.ctx; GPREV = null; } /* stage 4: the light layers on the GPU, read in place by the fused pass */
    lx.setTransform(1, 0, 0, 1, 0, 0); lx.globalCompositeOperation = 'copy'; /* one pass: the flat dark replaces last frame's layer outright */
    const dkFill = 'rgba(' + (dk.col || '10,14,38') + ',' + dk.a + ')'; if (!(s === 1 && !LT_OFF && z === SHZ && SHN >= 7)) { lx.fillStyle = dkFill; lx.fillRect(0, 0, lc.width, lc.height); } LT.reset(cv.width, cv.height);
    lx.globalCompositeOperation = 'destination-out';
    const hole = (ix, iy, r, k) => { const x = (ix * z + tx) * s, y = (iy * z + ty) * s, rr = r * z * s; if (x < -rr || y < -rr || x > lc.width + rr || y > lc.height + rr) return; LT.mark(LT.L, (x - rr) / s, (y - rr) / s, (x + rr) / s, (y + rr) / s); stampAt(lx, radSprite('#000'), '#000', x - rr, y - rr, rr * 2, rr * 2, k); };
    VL.length = 0; { const M = 260; eachVisIn(lightProps(), '_lb', -tx / z - M, -ty / z - M, (lc.width / s - tx) / z + M, (lc.height / s - ty) / z + M, vlPush); } // 260: the tallest light reaches 216 above its base
    if (z !== SHZ) { SHZ = z; SHN = 0; } else SHN++; const SHEET = s === 1 && !LT_OFF && SHN >= 8; /* pass 18: the lights that don't move come from the dark sheet, once the zoom has held for 8 frames (while it glides, each frame cuts them as before) */ if (SHEET) { const D = darkSheet(z, tx, ty, lc.width, lc.height, 'rgb(' + (dk.col || '10,14,38') + ')'); lx.globalCompositeOperation = 'copy'; lx.globalAlpha = dk.a; sheetCopy(lx, D.c, D.bx + tx, D.by + ty); lx.globalAlpha = 1; lx.globalCompositeOperation = 'destination-out'; /* the sheet holds the dark at full strength; tonight's strength comes in as it is copied (a cut multiplies the dark either way) */ } else {
    VL.forEach((p) => { const q = isoC(p), ix = q[0], iy = q[1]; if (p.t === 'lamp') { if (p.on) hole(ix + 10, iy - 6, 92, .85); } else if (p.t === 'canopy') hole(ix, iy, 110, .9); else if (p.t === 'mast') hole(ix, iy - 200, 16, .9); else if (p.t === 'lights') hole(ix, iy - 30, 64, .8); }); /* block party string lights light up the night */
    SPR.forEach((sp) => { if (sp.canvas) sp.lights.forEach((q) => hole(q[0], q[1], 34, .55)); }); }
    traffic.forEach((c) => { const cq = carIso(c), ix = cq[0], iy = cq[1], f = DIRF[c.dir]; hole(ix + f[0] * 34, iy + f[1] * 34, 56, .7); });
    { const [ix, iy] = iso(P.x, P.y); hole(ix, iy - 10, (P.inCar || P.boat ? 120 : 96) * BUFF.light * (1 + gp('light') / 100), .8); }
    eachOther((k, o) => { if (o.nearRank > 24) return; const [ix, iy] = iso(o.rx, o.ry); hole(ix, iy - 10, 70, .6); });
    const marks = markerPoints(); marks.forEach((m) => hole(m[0], m[1], 50, .7));
    FX.events.forEach((e) => { const [ix, iy] = iso(e.x, e.y); hole(ix, iy - 10, 70, .7); });
    if (GLON) GLF.lc = lc; else LT.blit(ctx, lc, LT.L, dkFill, LT_OFF || SHEET);
    // additive glows: soft light, so they gather on a half-resolution layer that is added to the frame in one pass
    ctx.globalCompositeOperation = 'lighter';
    if (glc.width !== lc.width || glc.height !== lc.height) { glc.width = lc.width; glc.height = lc.height; }
    gx.setTransform(1, 0, 0, 1, 0, 0); gx.globalCompositeOperation = 'source-over'; let glowN = 0; const GDIR = SHEET && !GLON; /* pass 41: with the glow sheet, the glows are added straight onto the frame (adding is adding: the in-between layer, its copy and its blit are gone) */ if (GDIR) { const GS = glowSheet(z, tx, ty, glc.width, glc.height); ctx.setTransform(1, 0, 0, 1, 0, 0); sheetCopy(ctx, GS.c, GS.bx + tx, GS.by + ty); GPREV = null; } else if (SHEET) { const GS = glowSheet(z, tx, ty, glc.width, glc.height); gx.globalCompositeOperation = 'copy'; sheetCopy(gx, GS.c, GS.bx + tx, GS.by + ty); glowN = 1; GPREV = null; /* pass 19: the glows that don't move come from the glow sheet */ } else if (s === 1 && !LT_OFF) LT.clearDrawn(gx, LT.G, GPREV); else gx.clearRect(0, 0, glc.width, glc.height); gx.globalCompositeOperation = 'lighter';
    const glow = (ix, iy, r, col) => { const x = (ix * z + tx) * s, y = (iy * z + ty) * s, rr = r * z * s; if (x < -rr || y < -rr || x > glc.width + rr || y > glc.height + rr) return; glowN++; LT.mark(LT.G, (x - rr) / s, (y - rr) / s, (x + rr) / s, (y + rr) / s); stampAt(GDIR ? ctx : gx, radSprite(col), col, x - rr, y - rr, rr * 2, rr * 2); };
    if (!SHEET) VL.forEach((p) => { if (p.t !== 'lights') return; const q = isoC(p); ['rgba(245,184,0,.5)', 'rgba(239,68,68,.45)', 'rgba(34,197,94,.45)', 'rgba(59,130,246,.45)', 'rgba(244,114,182,.45)'].forEach((c, k) => { const u = (k * 1.5 + 1) / 8; glow(q[0] - 14 + 28 * u, q[1] - 37 + 22 * u * (1 - u), 9, c); }); glow(q[0], q[1] - 30, 40, 'rgba(255,214,140,.14)'); });
    if (!SHEET) { const LS = lampGlowSpr(dnight().lamp), gw = 104 * z * s, gh = 112 * z * s; VL.forEach((p) => { if (p.t === 'lamp' && p.on) { const q = isoC(p), x = ((q[0] + 10) * z + tx) * s - gw / 2, y = ((q[1] - 37) * z + ty) * s - 46 * z * s; if (x > glc.width || y > glc.height || x + gw < 0 || y + gh < 0) return; glowN++; LT.mark(LT.G, x / s, y / s, (x + gw) / s, (y + gh) / s); stampAt(gx, LS, 'lamp' + dnight().lamp, x, y, gw, gh); } }); } // one stamp per lamp: the head, its halo and the pool it throws on the pavement (three radial stamps before)
    if (FX.rain && !inside && !SHEET) { const glowE = (ix, iy, rx, ry, col) => { const x = (ix * z + tx) * s, y = (iy * z + ty) * s, w = rx * z * s, h = ry * z * s; if (x < -w || y < -h || x > glc.width + w || y > glc.height + h) return; glowN++; LT.mark(LT.G, (x - w) / s, (y - h * .2) / s, (x + w) / s, (y + h * 1.8) / s); stampAt(gx, radSprite(col), col, x - w, y - h * .2, w * 2, h * 2); };
      { const c4 = 'rgba(' + dnight().lamp + ',.22)'; VL.forEach((p) => { if (p.t === 'lamp' && p.on) { const q = isoC(p); glowE(q[0] + 10, q[1] + 4, 9, 26, c4); } }); } }
    // lit windows and signs spill a little warm light; cars show headlights and taillights
    if (!SHEET) SPR.forEach((sp) => { if (sp.canvas) sp.lights.forEach((q, k) => { if (k % 2 === 0) glow(q[0], q[1], 16, 'rgba(255,214,140,.10)'); }); });
    if (dk.a > .3) { const BX = GLON ? gx : ctx; if (GLON) gx.setTransform(s, 0, 0, s, 0, 0); /* fused effects: the headlights join the glow layer */ const beam = (sx, sy, dir) => { const X = (v) => cv.width / 2 + (v - cam.x) * z, Yy = (v) => cv.height / 2 + (v - cam.y) * z, m = 140 * z; if (X(sx) < -m || X(sx) > cv.width + m || Yy(sy) < -m || Yy(sy) > cv.height + m) return; /* headlights of cars off screen aren't built (was a gradient for every car, every night frame) */ const sp = beamSprite(dir & 3, z); if (GLON) BX.drawImage(sp.c, X(sx + sp.ox), Yy(sy + sp.oy), sp.w * z, sp.h * z); else BX.drawImage(sp.c, Math.round(X(sx + sp.ox)), Math.round(Yy(sy + sp.oy))); /* pass 12: whole pixels at the stamp's own size */ if (GLON) glowN++; }; /* the beam is painted once per direction and stamped (it was a new gradient and path for every car, every night frame) */
      traffic.forEach((c) => { const cq = carIso(c), ix = cq[0], iy = cq[1]; beam(ix, iy, c.dir); }); if (P.inCar && !inside) { const [ix, iy] = iso(P.x, P.y); beam(ix, iy, P.dir || 0); } }
    if (GLON) gx.setTransform(1, 0, 0, 1, 0, 0);
    if (dk.a > .3) traffic.forEach((c) => { const cq = carIso(c), ix = cq[0], iy = cq[1], f = DIRF[c.dir]; glow(ix + f[0] * 22, iy + f[1] * 22 - 6, 26, 'rgba(255,245,210,.20)'); glow(ix - f[0] * 14, iy - f[1] * 14 - 6, 9, 'rgba(255,40,30,.45)'); });
    ambienceGlow(glow, now);
    const bar = (x, y, on) => { const ph = Math.floor(now / 180) % 2; glow(x, y - 22, 46, on ? (ph ? 'rgba(255,40,40,.45)' : 'rgba(40,90,255,.45)') : 'rgba(0,0,0,0)'); };
    if ((P.inCar || P.boat) && call && call.accepted) { const [ix, iy] = iso(P.x, P.y); bar(ix, iy, true); }
    eachOther((k, o) => { if (o.v && o.st === 'call') { const [ix, iy] = iso(o.rx, o.ry); bar(ix, iy, true); } });
    if (GPUON) { GLF.lcTex = LGL.done(); GLF.gcTex = glowN ? GGL.done() : (GGL.done(), null); GLF.lc = GLF.gc = null; lx = LX2; gx = GX2; } else if (GLON) GLF.gc = glowN ? glc : null; else if (glowN && !GDIR) { ctx.setTransform(1, 0, 0, 1, 0, 0); LT.blit(ctx, glc, LT.G, null, LT_OFF || SHEET); } if (s === 1 && !SHEET) { if (!GPREV || GPREV.length !== LT.G.length) GPREV = new Uint8Array(LT.G.length); GPREV.set(LT.G); GPREV.w = glc.width; } else GPREV = null; /* after a sheet frame the whole layer is cleared next time (it held the whole sheet); pass 7: next frame clears only these tiles */
    ctx.globalCompositeOperation = 'source-over';
  }
  const pr4 = PROBE ? performance.now() : 0; if (GLON) gradeGL(); else grade(); if (!ATTRACT) MOOD.draw(ctx, cv.width, cv.height, now); rainSnap(); renderTop(now, z, tx, ty);
  if (PROBE) probeRec([pr1 - pr0, pr2 - pr1, pr3 - pr2, pr4 - pr3, performance.now() - pr4], fresh + "|made" + gMade + "|" + GPATH + "|z" + z.toFixed(3));
}
// everything above the color grade: rain, fog, sky effects, markers and the minimap
// which regulars have a friendship story ready (the heart over their head): worked out twice a second, not every frame for everyone
let ARCR = [], ARCRT = -1e9; function arcReadyRegs(now) { if (now - ARCRT > 500 || now < ARCRT) { ARCRT = now; ARCR = regs.filter((r) => OFF.arcReady(r.n.id)); } return ARCR; }
function renderTop(now, z, tx, ty) {
  rainDraw(); EVT.drawFog(); if (!ATTRACT) { EP.skyDraw(ctx, cv, now); EP.fxDraw(ctx, cv); }
  // markers drawn above the lighting so they stay readable
  ctx.setTransform(z, 0, 0, z, cv.width / 2 - cam.x * z, cv.height / 2 - cam.y * z);
  ringPlace(z, tx, ty);
  if (CUT) return; // a clean frame: no pins, labels or route line in the shot during a scene (and less to draw)
  if (!ATTRACT) { routeDraw(now); guideDraw(now, z); evDraw(now); if (!inside) { EVT.draw(now); LIFE.draw(now); OFF.draw(now); ACAD.draw(now); POL.drawBarks(ctx); EP.clueDraw(now); MEM.draw(now); REC.draw(now); arcReadyRegs(now).forEach((r) => { const [sx, sy] = iso(r.x, r.y); if (sx > BV[0] && sx < BV[1] && sy - 92 > BV[2] - 40 && sy - 92 < BV[3]) bubble(sx, sy - 92, '💛', '#f472b6', now); }); } storyMarker(now); floatsDraw(now); pingsDraw(now); if (SELF_SAY.text && performance.now() - SELF_SAY.at < 6000) { const [sx, sy] = iso(P.x, P.y); speech(sx, sy - (P.inCar ? 52 : 70), SELF_SAY.text.length > 34 ? SELF_SAY.text.slice(0, 32) + '…' : SELF_SAY.text); } }
  if (!inside) SPEC.draw(now); // street stops belong to the street, not the room you walked into
  if (call) { const [sx, sy] = iso(call.x, call.y); ring(sx, sy, call.prio === 1 ? '#ff3b4e' : '#c9d2dc', now); bubble(sx, sy - 40, '📻', call.prio === 1 ? '#ff4d4d' : '#f5b800', now); label(sx, sy - 66, call.title, '#ffffff'); }
  infos.forEach((i) => { const [sx, sy] = iso(i.x, i.y); bubble(sx, sy - 30, '📖', i.cool > 0 ? '#6b7280' : '#8b5cf6', now); });
  observes.forEach((o) => { if (!o.seen) return; const [sx, sy] = iso(o.x, o.y); ring(sx, sy, '#a855f7', now); bubble(sx, sy - 30, '!', '#a855f7', now); }); sweepDraw(now);
  eachOther((k, o) => { if (o.b && o.b.t && N0() - o.b.t < 180000) { const [sx, sy] = iso(o.b.x, o.b.y); ring(sx, sy, '#3b82f6', now); bubble(sx, sy - 40, '🚓', '#3b82f6', now); label(sx, sy - 66, 'Backup: ' + o.c, '#9cc3ff'); } });
  // a heart rises from someone who trusts you more: drawn last, over every marker
  if (HEARTS.length && !CUT) { const t0 = performance.now(); ctx.save(); ctx.setTransform(z, 0, 0, z, cv.width / 2 - cam.x * z, cv.height / 2 - cam.y * z); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (let i = HEARTS.length - 1; i >= 0; i--) { const h = HEARTS[i], k = Math.max(0, (t0 - h.t) / 1800); if (k >= 1) { HEARTS.splice(i, 1); continue; } const [sx, sy0] = iso(h.x, h.y), e = 1 - Math.pow(1 - k, 3), sy = sy0 - 78 - e * 40, pop = k < .12 ? .5 + k / .12 * .7 : 1.2 - Math.min(.2, (k - .12) * .6);
      ctx.globalAlpha = k > .72 ? (1 - k) / .28 : 1; if (!HGLOW) { HGLOW = document.createElement('canvas'); HGLOW.width = HGLOW.height = 104; const hg = HGLOW.getContext('2d'), gr = hg.createRadialGradient(52, 52, 4, 52, 52, 52); gr.addColorStop(0, 'rgba(255,214,120,.55)'); gr.addColorStop(1, 'rgba(255,214,120,0)'); hg.fillStyle = gr; hg.fillRect(0, 0, 104, 104); } ctx.drawImage(HGLOW, sx - 26 * pop, sy - 26 * pop, 52 * pop, 52 * pop); /* pass 19: the heart's glow is painted once and sized by its pop */
      ctx.font = '800 ' + Math.round(26 * pop) + 'px Meridian,system-ui,sans-serif'; ctx.fillText('💛', sx, sy); ctx.font = '800 10px Meridian,system-ui,sans-serif'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(8,14,28,.85)'; ctx.strokeText(h.n + ' / 6', sx, sy + 20); ctx.fillStyle = '#ffe9a8'; ctx.fillText(h.n + ' / 6', sx, sy + 20); }
    ctx.restore(); }
  if (CUT && FMAP.on) FMAP.close(); /* a scene takes the screen */
  if (now - MINI_T >= (DRS.miss ? 100 : 48) && !CUT) { MINI_T = now; drawMini(); } /* rec 110: 20 times a second on any screen (every third frame at 60 Hz, as before; on a 144 Hz screen it was 48 a second for the same picture) */ // the minimap is out of the shot during a cutscene
}
const N0 = () => (net ? net.now() : Date.now());
// specialty rides: the marked car, a motorcycle, a patrol bicycle and the mounted unit's horse (Judge II)
// each vehicle carries its own weight (PLAN100 3.2): how fast speed builds and bleeds off. A bigger cruiser (scale) is
// slower to pick up and to stop; the motorcycle and the bike are quick off the line; the horse is gentle both ways.
// 0 to 90% of top speed: patrol sedan about 1.2 s, SUV 1.3 s, van 1.5 s, armored 1.7 s, motorcycle 0.8 s, bicycle 0.9 s,
// horse 1.4 s; 90% of the way to a stop takes 0.4 to 0.7 s.
const ACCR = { car: [1, 1], moto: [1.45, 1.15], bike: [1.3, 1.2], horse: [.8, .75] };
let ACCC = null; function ACCK() { const r = RIDE(), u = U().ride || {}, sc = r === 'car' ? (u.scale || 1) : 1, k = r + '|' + sc; if (ACCC && ACCC.k === k) return ACCC; const m = ACCR[r] || ACCR.car; return (ACCC = { k, a: 1.9 * m[0] * Math.pow(1.05 / sc, 1.6), b: 4.5 * m[1] * Math.pow(1.05 / sc, .8) }); }
// bump and curb feedback (PLAN100 3.8): rolling off the road onto a driveway, lot or sidewalk (or back) at speed is a
// thump you hear and feel: a low knock, the nose bobs, a small shake and a buzz, scaled by speed; once per crossing
let CURB_T = 0, CURB_ON = null;
function curbHop(v) { if (!W || P.boat || ATTRACT) return; const on = W.at(Math.floor(P.x), Math.floor(P.y)) === T.ROAD; if (CURB_ON === null) { CURB_ON = on; return; } if (on === CURB_ON) return; CURB_ON = on; const now = performance.now(); if (v < 1.2 || now - CURB_T < 600) return; CURB_T = now;
  const k = Math.min(1, v / 6); P.pitch = (P.pitch || 0) - .5 * k; if (S.sound) { beep(70 + 20 * k, .07, 'sine', .05 * k + .02); beep(140, .03, 'triangle', .015, .05); } shake(1.5 + 2.5 * k, .12); PREM.buzz('tap'); stat('curbs'); }
const RIDES = { car: { name: 'Patrol car', icon: '🚓', sp: 1, need: 'Standard issue', ok: () => true },
  moto: { name: 'Police motorcycle', icon: '🏍️', sp: 1.2, need: 'Make 5 traffic stops', ok: () => st('stops') >= 5 },
  bike: { name: 'Patrol bicycle', icon: '🚲', sp: .85, need: 'Finish 3 PT workouts', ok: () => st('pt') >= 3 },
  horse: { name: 'Judge II (mounted unit)', icon: '🐎', sp: .8, need: 'Find 10 department patches or finish 3 friendship stories', ok: () => st('patches') >= 10 || st('arcs') >= 3 } };
const RIDE = () => (RIDES[S.ride] && RIDES[S.ride].ok() ? S.ride : 'car'), DRIVES = () => RIDE() === 'car' || RIDE() === 'moto';
const ridePass = () => (DRIVES() ? (a, b) => W.drivable(a, b) : (a, b) => W.walkable(a, b) && !gateBlock(a, b) && W.at(a, b) !== T.WATER);
// the driving course loads only when someone opens it, so the city never pays for it
let DRV = null; // cards worth sharing (Step E): one painter for every card, loaded only when someone shares
const share = (o) => import('./sharecard.js').then((m) => m.shareCard(o, { stat: (k) => stat(k), toast: (t) => toast(t) })).catch(() => toast('Couldn\'t make the card on this device.'));
// rec 74: a lazy module that is about to be wanted gets a modulepreload hint first, so the browser fetches and compiles it
// off the main thread before the player opens it (no visible wait, no cost to the boot)
const HINTED = new Set(); function hintModule(f) { if (HINTED.has(f)) return; HINTED.add(f); try { const l = document.createElement('link'); l.rel = 'modulepreload'; l.href = f; document.head.appendChild(l); } catch (e) {} }
const drillsLoad = () => DRV ? Promise.resolve(DRV) : import('./drills.js').then((m) => (DRV = m.installDrills({ S, L: null, esc, net: () => net, share: (o) => share(o), audio: () => audio(), beep: (...a) => beep(...a), award: (n, w) => award(n, w), stat: (k, n) => stat(k, n), save: () => saveS(),
  record: (q, ok) => { L.record(S, q, ok); SS.answered++; if (ok) SS.right++; }, facts: (ls) => L.factList(ls), carSpec: () => Object.assign({}, rankLvl() >= 4 ? myCruiser() : LIFE.ride(U().ride)), carKind: () => U().ride.kind || 'sedan', wet: () => !!(FX.rain || FX.storm),
  pause: (on) => { paused = on; }, cs: () => S.cs, figure: (g, sx, sy, id, now, face) => { const n = CAST[id] || NPCS.find((x) => x.id === id); if (!n) return; const lk = n.look || {}; personFast(g, sx, sy, Object.assign({ kit: n.kit || npcKit(lk), hair: n.hair || lk.hair, skin: n.skin || lk.skin, glasses: !!(n.glasses || lk.glasses), moving: false, face: face || 1, ph: 0, glance: false, folk: FOLK[id], gest: FOLK[id] && gestOn(now, 3) ? gestOf(id) : '' }, appearOpts(id)), now, 'drill|' + id + '|' + (face || 1)); }, music: (on) => { if (music.intensity) music.intensity(on ? .75 : .5); }, onClose: () => { hud(); } })));
function drivingCourse() { drillsLoad().then((D) => { openModal('<div class="sceneHead"><b>DRIVING COURSE</b><h2>Drive it yourself</h2><p>Short drills from the chapter, about a minute each. Retry as often as you like. Gold needs the chapter\'s technique, not just speed.</p></div>' + D.menuHtml() + '<div class="qAct"><button type="button" id="mClose">Done</button></div>'); $('mClose').onclick = closeModal; D.bindMenu($('modal')); D.onPick = closeModal; document.querySelectorAll('[data-drill]').forEach((b) => { const f = b.onclick; b.onclick = () => { closeModal(); f(); }; }); }).catch(() => toast('The driving course did not load. Check your connection and try again.')); }
function motorPool() {
  const draw = () => { openModal('<div class="sceneHead"><b>MOTOR POOL</b><h2>Choose your ride</h2><p>Specialty rides unlock as you earn them. Bikes and horses can use sidewalks, parks and plazas.</p></div><div class="rides">' + Object.keys(RIDES).map((k) => { const r = RIDES[k], ok = r.ok(); return '<button type="button" data-rd="' + k + '" class="' + (RIDE() === k ? 'on' : '') + (ok ? '' : ' locked') + '"' + (ok ? '' : ' disabled') + '><span>' + (ok ? r.icon : '🔒') + '</span><b>' + r.name + '</b><small>' + (RIDE() === k ? 'Checked out' : ok ? 'Available' : r.need) + '</small></button>'; }).join('') + '</div><button type="button" class="drillGo" id="mDrive"><span>🏁</span><b>Driving course</b><small>Braking, cornering, a wet curve, backing, a night road, a Code 3 run and a pursuit. Drive them yourself.</small></button><div class="qAct"><button type="button" id="mClose">Done</button></div>');
    $('mClose').onclick = closeModal; $('mDrive').onclick = () => { closeModal(); drivingCourse(); }; document.querySelectorAll('[data-rd]').forEach((b) => b.onclick = () => { if (P.inCar) exitCar(); S.ride = b.dataset.rd; saveS(); stat('ride_' + S.ride); if (pcar && W.carSpot) { pcar.x = W.carSpot[0]; pcar.y = W.carSpot[1]; } hud(); toast(RIDES[S.ride].icon + ' ' + RIDES[S.ride].name + ' checked out. It\'s parked out front.'); draw(); }); };
  draw();
}
const riderFn = (now) => (x, y, o) => { const r = Object.assign(meBase(), { glance: false }, o); delete r.prop; if (PIXELFOLK) { r.sit = true; r.moving = false; personFast(ctx, x, y, r, now, 'ride|' + meLook(now).kk); } else person(ctx, x, y, r, now); };
// community trust, block by block: every choice that builds or costs trust is remembered where it happened
function blockTrust(n) { const lot = inside ? inside.lot : null, x = lot ? lot.ox + 4 : P.x, y = lot ? lot.oy + 4 : P.y, bx = Math.floor((x - 2) / 11), by = Math.floor((y - 2) / 11); if (bx < 0 || by < 0 || bx > 12 || by > 12) return; S.btrust = S.btrust || {}; const d = (S.btrust[W.did] = S.btrust[W.did] || {}), k = bx + ',' + by, was = d[k] || 0; d[k] = Math.max(-10, Math.min(10, was + n)); stat('trustAct'); REC.moved(W.did, k, was, d[k]); /* the street shows it */ }
const TMAP = {};
function tmapOf(did) { if (!TMAP[did]) { const Wd = did === W.did && !inside ? W : buildDistrict(did); TMAP[did] = Wd.lots.map((l) => ({ bx: Math.floor((l.ox - 2) / 11), by: Math.floor((l.oy - 2) / 11), name: l.name, zone: l.zone, gen: l.gen })); } return TMAP[did]; }
const TMW = new Set(); function warmTmap(did) { if (TMW.has(did)) return; TMW.add(did); if (SPRW) { try { SPRW.postMessage({ tmap: did }); return; } catch (e) {} } const go = () => { TMW.delete(did); if (!TMAP[did] && !$('modal').hidden) tmapOf(did); }; if (window.requestIdleCallback) requestIdleCallback(go, { timeout: 400 }); else setTimeout(go, 200); }
function trustMap(did) {
  did = did == null ? W.did : did; tmapOf(did);
  const blocks = {}; TMAP[did].forEach((l) => { const k = l.bx + ',' + l.by; if (!blocks[k] || (!l.gen && blocks[k].gen)) blocks[k] = l; });
  const T2 = (S.btrust || {})[did] || {}, ZC = { core: '#64748b', civic: '#6d5f8f', commercial: '#8a6a3c', residential: '#3b5b8a', industrial: '#6b625a', rural: '#7c7445', waterfront: '#2b6a7a' };
  // what happened on each block: a party they threw you, cases from arrests made there
  const MK = {}; Object.values(S.bparty || {}).forEach((p) => { if (p.did === did) (MK[p.k] = MK[p.k] || []).push(['🎉', 'They threw you a block party']); });
  ((S.court && S.court.hist) || []).forEach((h) => { if (h.did !== did || h.x == null) return; const k = Math.floor((h.x - 2) / 11) + ',' + Math.floor((h.y - 2) / 11); (MK[k] = MK[k] || []).push(h.v === 'lost' ? ['⚠️', 'An arrest here fell apart in court'] : ['⚖️', h.v === 'held' ? 'An arrest here held up in court' : 'An arrest here ended in a plea']); });
  const cells = []; for (let by = 0; by < 13; by++) for (let bx = 0; bx < 13; bx++) { const mk = MK[bx + ',' + by] || [], b = blocks[bx + ',' + by], v = T2[bx + ',' + by] || 0, here = !inside && did === W.did && Math.floor((P.x - 2) / 11) === bx && Math.floor((P.y - 2) / 11) === by;
    cells.push('<button type="button" class="tmCell' + (here ? ' here' : '') + '" style="--z:' + (b ? ZC[b.zone] || '#334155' : '#0c4a6e') + ';--t:' + (v > 0 ? 'rgba(34,197,94,' + (.25 + v / 10 * .65) + ')' : v < 0 ? 'rgba(239,68,68,' + (.25 - v / 10 * .65) + ')' : 'transparent') + '" title="' + esc((b && b.name) || (b ? b.zone : 'River')) + (v ? ' · trust ' + (v > 0 ? '+' : '') + v : '') + '" data-tc="' + esc(((b && b.name) || (b ? b.zone : 'River')) + '|' + v + '|' + mk.map((m) => m[1]).join('. ')) + '">' + (mk.length ? '<i class="tmMk">' + mk[mk.length - 1][0] + '</i>' : '') + '</button>'); }
  const tabs = DISTRICTS.map((D, d) => S.unlocked.includes(d) ? '<button type="button" data-td="' + d + '" class="' + (d === did ? 'on' : '') + '">' + esc(D.name) + '</button>' : '').join('');
  openModal('<div class="sceneHead"><b>COMMUNITY TRUST</b><h2>' + esc(DISTRICTS[did].name) + '</h2><p>Every block remembers how you treated people there. Green: they trust you. Red: you have work to do. District trust: ' + Math.round(S.trust[did] == null ? 50 : S.trust[did]) + '/100.</p></div><div class="lkTabs">' + tabs + '</div><div class="tmGrid">' + cells.join('') + '</div>' + (cells.some((x) => /rgba\((34|239),/.test(x)) ? '' : '<p class="tmNone">No block has made up its mind about you yet. Work calls here and the map fills in, green or red.</p>') + '<div class="tmLeg"><span style="--c:#22c55e">Trusts you</span><span style="--c:#ef4444">Work to do</span>' + Object.keys(ZC).map((z) => '<span style="--c:' + ZC[z] + '">' + z + '</span>').join('') + '</div><p class="lkSum" id="tmInfo">Tap a block to see what people there think of you.</p>' +
    GRP.section(did) + '<div class="qAct"><button type="button" class="ghost" id="tmMini">' + (S.cfg.trustMini ? 'Hide on minimap' : 'Show on minimap') + '</button><button type="button" id="mClose">Close</button></div>');
  $('mClose').onclick = closeModal; $('tmMini').onclick = () => { S.cfg.trustMini = !S.cfg.trustMini; saveS(); trustMap(did); };
  document.querySelectorAll('[data-td]').forEach((b) => { const td = +b.dataset.td; b.onclick = () => trustMap(td); if (!TMAP[td]) warmTmap(td); }); /* lay out the other districts' blocks while the player reads this one (the game is paused under the map), so switching tabs is instant */
  document.querySelectorAll('[data-tc]').forEach((b) => b.onclick = () => { const [n, v, m] = b.dataset.tc.split('|'); $('tmInfo').textContent = n + ': ' + (+v > 0 ? 'trust +' + v + '. People here know you.' : +v < 0 ? 'trust ' + v + '. Rebuild it: listen, explain, follow through.' : 'neutral. Nothing memorable yet, good or bad.') + (m ? ' ' + m + '.' : ''); });
  stat('trustMap');
}
// life in the city: self-initiated work, traffic stops, your patrol car (see life.js)
let STOPLIGHTS = false;
const LIFE = installLife({ S, L, get W() { return W; }, get P() { return P; }, get pcar() { return pcar; }, get inside() { return inside; }, NIGHT: () => NIGHT, traffic: () => traffic, call: () => call, clock: () => clock, rain: () => !!FX.rain,
  dialogue: (...a) => dialogue(...a), sayAs: (...a) => sayAs(...a), award: (...a) => award(...a), stat: (...a) => stat(...a), ord: (...a) => ord(...a), toast: (m) => toast(m), banner: (...a) => banner(...a), beep: (...a) => beep(...a), chirp: (w) => chirp(w), good: () => good(), bad: () => bad(), radio: (...a) => radio(...a),
  saveS: () => saveS(), hud: () => hud(), openModal: (h) => openModal(h), closeModal: () => closeModal(), $: (id) => $(id), esc: (x) => esc(x), iso: (x, y) => iso(x, y), get ctx() { return ctx; }, bubble: (...a) => bubble(...a), label: (...a) => label(...a), person: (...a) => person(...a), personFast: (...a) => personFast(...a),
  rideKind: () => RIDE(), motorPool: () => motorPool(), goTo: (...a) => goTo(...a), doorSpot: (l) => doorSpot(l), whereAt: (x, y) => { const n = nearestLotTo(x, y); return n ? 'near ' + n : 'on patrol'; }, lights: (on) => { STOPLIGHTS = on; } });
// off the clock: off-duty mode, leisure, ride-alongs, homes, morale and friendship stories (see offduty.js)
const OFF = installOffDuty({ after: (k) => OM.after(k), mood: (m) => { DLGMOOD = m; }, S, L, get W() { return W; }, get P() { return P; }, get inside() { return inside; }, call: () => call, paused: () => paused || !!scene,
  dialogue: (...a) => dialogue(...a), sayAs: (...a) => sayAs(...a), award: (...a) => award(...a), stat: (...a) => stat(...a), toast: (m) => toast(m), banner: (...a) => banner(...a), beep: (...a) => beep(...a), good: () => good(), bad: () => bad(), radio: (...a) => radio(...a),
  saveS: () => saveS(), hud: () => hud(), openModal: (h) => openModal(h), closeModal: () => closeModal(), $: (id) => $(id), esc: (x) => esc(x), iso: (x, y) => iso(x, y), bubble: (...a) => bubble(...a), label: (...a) => label(...a), doorSpot: (l) => doorSpot(l), queueLoot: (...a) => queueLoot(...a),
  refreshLook: () => { refreshGear(); hud(); }, daily: () => EVT.dailyText(), dailyCard: () => EVT.dailyCard(), clearCall: () => { if (call && !call.accepted) { call = null; callCard(); } }, items: () => ITEMS, trophies: () => { const t = TROPHIES.filter((x) => (S.trophies || {})[x[0]]); return { n: t.length, list: t.map((x) => x[1]) }; } });
// academy life: PT, inspection, class standing (see academy.js)
const ACAD = installAcademy({ S, get W() { return W; }, get P() { return P; }, get inside() { return inside; }, net: () => net, doorSpot: (l) => doorSpot(l), iso: (x, y) => iso(x, y), bubble: (...a) => bubble(...a), label: (...a) => label(...a),
  openModal: (h) => openModal(h), closeModal: () => closeModal(), $: (id) => $(id), esc: (x) => esc(x), dialogue: (...a) => dialogue(...a), sayAs: (...a) => sayAs(...a), award: (...a) => award(...a), stat: (...a) => stat(...a), toast: (m) => toast(m), banner: (...a) => banner(...a), beep: (...a) => beep(...a), saveS: () => saveS(), queueLoot: (...a) => queueLoot(...a),
  mood: (n) => OFF.mood(n), pay: (n, what) => { if ((S.cash || 0) < n) { toast('Not enough cash for ' + what + ' ($' + n + ').'); bad(); return false; } S.cash -= n; saveS(); hud(); return true; } });
// the calendar: weather and seasons, weekly city events, collectibles (see events.js)
const LANDMARK_LIST = (() => { const out = []; DISTRICTS.forEach((D, d) => { const put = (e) => { if (e && e.strip) return e.strip.forEach(put); const nm = Array.isArray(e) ? e[1] : (LANDMARKS[e] || {}).name; if (nm && e !== 'parking') out.push({ k: d + ':' + nm, name: nm }); }; D.lots.forEach(put); }); return out; })();
const EVT = installEvents({ S, L, seasonStatus: () => SEA.status(), get W() { return W; }, get P() { return P; }, get inside() { return inside; }, get ctx() { return ctx; }, net: () => net, doorSpot: (l) => doorSpot(l), sayAs: (...a) => sayAs(...a), dialogue: (...a) => dialogue(...a), award: (...a) => award(...a), stat: (...a) => stat(...a),
  toast: (m) => toast(m), banner: (...a) => banner(...a), good: () => good(), beep: (...a) => beep(...a), saveS: () => saveS(), queueLoot: (...a) => queueLoot(...a), openModal: (h) => openModal(h), closeModal: () => closeModal(), $: (id) => $(id), esc: (x) => esc(x),
  iso: (x, y) => iso(x, y), bubble: (...a) => bubble(...a), label: (...a) => label(...a), dname: (d) => DISTRICTS[d].name, allLandmarks: () => LANDMARK_LIST, refreshLook: () => { refreshGear(); hud(); if (net && net.flair) net.flair(myTokens()); } });
let POLMOOD = null, DLGMOOD = null, COVER = null;
const PREM = installPremium({ shiftNo: () => MEM.shiftNo, S, esc: (x) => esc(x), inside: () => !!inside, busy: () => stageBusy(), clockStr: () => { const h = hourNow(); return String(Math.floor(h)).padStart(2, '0') + String(Math.floor(h % 1 * 60)).padStart(2, '0') + ' hrs'; }, setPaused: (v) => { paused = v; }, cineFocus: (x, y, z) => cineFocus(x, y, z), cineRelease: () => cineRelease(),
  saveS: () => saveS(), sting: (k) => music.sting(k), W: () => W, P, callTitles: () => Object.values(CALLS).flat().map((c) => c[0]), hourAt: (t) => (shiftOf().start + t / 60) % 24, beep: (...a) => beep(...a), radio: (w, m) => radio(w, m), clock: () => clock, iso: (x, y) => iso(x, y), hiCanvas: (...a) => hiCanvas(...a), toast: (m) => toast(m), shiftKey: () => new Date().toDateString() + S.shift });
let RIDING = false;
CITY = installCity({ S, esc: (x) => esc(x), W: () => W, P, N, inside: () => !!inside, busy: () => stageBusy() || !!scene || !!RING || RIDING || !!PUR, net: () => net, weekKey: weekKeyFn, radio: (w, m) => radio(w, m), buzz: (k) => PREM.buzz(k), openModal: (h) => openModal(h), closeModal: () => closeModal(), toast: (m) => toast(m), banner: (...a) => banner(...a),
  sayAs: (...a) => sayAs(...a), dialogue: (...a) => dialogue(...a), award: (...a) => award(...a), stat: (...a) => stat(...a), queueLoot: (...a) => queueLoot(...a), saveS: () => saveS(), dname: (d) => (DISTRICTS[d] || {}).name || 'the district', hour: () => hourNow(), iso: (x, y) => iso(x, y), ring: (...a) => ring(...a), bubble: (...a) => bubble(...a), ride: () => RIDE(),
  rankName: () => L.rankOf(S.xp).name, trackName: (k) => REW.trackName(k), trackIds: () => REW.trackIds(), ptMenu: () => ACAD.ptMenu() });
const LV = installLives({ S, esc: (x) => esc(x), openModal: (h) => openModal(h), closeModal: () => closeModal(), dialogue: (...a) => dialogue(...a), sayAs: (...a) => sayAs(...a), award: (n, w) => award(n, w), stat: (k) => stat(k), st: (k) => st(k), banner: (...a) => banner(...a), saveS: () => saveS(), sideQ: (id) => sideQ(id), sideClosed: (q) => sideClosed(q) });
setTimeout(() => LV.tick(), 9000); setInterval(() => LV.tick(), 30000);
const DE = installDeesc({ S, watcher: (c) => (c && (c.coop || c.cover)) ? String(c.coop || c.cover) : (COVER && Date.now() - COVER.t < 180000 ? COVER.c : (() => { const v = VAR.partner && VAR.partner(); return v && v.p ? v.p.name : null; })()), beep: (...a) => beep(...a), thump: (v) => { if (!S.sound) return; beep(55, .14, 'sine', .09 * v); beep(48, .12, 'sine', .07 * v, .16); }, esc: (x) => esc(x), openModal: (h) => openModal(h), closeModal: () => closeModal(), setPaused: (v) => { paused = v; }, buzz: (k) => PREM.buzz(k), toast: (t) => toast(t), award: (n, w) => award(n, w), saveS: () => saveS() });
REW = installRewards({ S, share: () => CITY.shareCard(), esc: (x) => esc(x), W: () => W, P, N, inside: () => !!inside, busy: () => stageBusy() || !!scene || !!RING || RIDING, banner: (...a) => banner(...a), award: (...a) => award(...a), queueLoot: (...a) => queueLoot(...a), stat: (...a) => stat(...a), saveS: () => saveS(), toast: (m) => toast(m),
  openModal: (h) => openModal(h), closeModal: () => closeModal(), setPaused: (v) => { paused = v; }, cineFocus: (x, y, z) => cineFocus(x, y, z), cineRelease: () => cineRelease(), buzz: (k) => PREM.buzz(k), sting: (k) => { if (S.sound) music.sting(k); }, reveal: (x, y, r) => revealAround(x, y, r), dname: () => W.D.name, LORE, iso: (x, y) => iso(x, y), ring: (...a) => ring(...a), bubble: (...a) => bubble(...a), sparkle: (...a) => sparkle(...a), NOTES, NOTE_SETS, MARKS, qGive: (id) => qGive(id), sideQ: (id) => sideQ(id), sideOpen: (q) => sideOpen(q), sideClosed: (q) => sideClosed(q), nm: (id) => giverName(id), dialogueOpen: () => !!scene || storyBusy, hiCanvas: (...a) => hiCanvas(...a) });
// the grapevine (rumors.js): passers-by pass on leads; follow one and it pays off (or doesn't)
const RUM = installRumors({ S, sig: (k) => sig(k), sayAs: (...x) => sayAs(...x), W: () => W, P, inside: () => !!inside, free: () => !CALM && streetFree(true) && !CIN.on && !SC.on, peds: () => peds, barks: () => POL.barks, iso: (x, y) => iso(x, y), ring: (...a) => ring(...a), bubble: (...a) => bubble(...a),
  SIDE: () => SIDE, sideAvail: (q) => sideAvail(q), giverPos: (q) => giverPos(q), nm: (id) => giverName(id), them: (id) => { const t = TEMP[id] || CAST[id] || NPCS.find((n) => n.id === id) || {}; const sx = t.sex || persona(t.name || giverName(id) || '', t.role || '', id).sex; return sx === 'f' ? 'her' : sx === 'm' ? 'him' : 'them'; }, overlooks: () => REW.overlooks(), notes: () => REW.notes(),
  nearName: (x, y) => { let best = null, bd = 1e9; for (const l of W.lots) { if (!l.name || !l.door) continue; const d = Math.hypot(l.door[0] - x, l.door[1] - y); if (d < bd) { bd = d; best = l; } } return best ? best.name : 'the corner'; },
  mainStop: () => { if (inside) return null; const A = activeQ(); if (!A || A.side || !A.step || A.q.d !== W.did) return null; const lot = stepLot(A.step); if (!lot || !lot.door) return null; return { key: A.q.d + ':' + A.i + ':' + (A.x || 0), x: lot.door[0] + .5, y: lot.door[1] + .9, where: lot.name || A.step.at }; },
  note: (t) => CASE.note(t), toast: (t) => toast(t), buzz: (k) => PREM.buzz(k), stat: (k) => stat(k), award: (n, w) => award(n, w), banner: (...a) => banner(...a), sting: (k) => { if (S.sound) music.sting(k); }, saveS: () => saveS(),
  dialogue: (l, d, o) => dialogue(l, d, o), wasteTime: (m) => { clock += m; }, shiftNo: () => MEM.shiftNo, radio: (w, m) => radio(w, m) });
// things to touch on the sidewalk (touch.js): a poster, a wallet, a ball rolling toward the road
const TOUCH = installTouch({ S, sig: (k) => sig(k), sayAs: (...a) => sayAs(...a), W: () => W, P, inside: () => !!inside, free: () => streetFree(true) && !CIN.on && !SC.on, iso: (x, y) => iso(x, y), ring: (...a) => ring(...a), bubble: (...a) => bubble(...a), shiftNo: () => MEM.shiftNo,
  dialogue: (l, d, o) => { LASTCHOICE = null; dialogue(l, d, o); }, lastChoice: () => LASTCHOICE, award: (n, w) => award(n, w), trust: (n) => blockTrust(n), note: (t) => CASE.note(t), wasteTime: (m) => { clock += m; }, conduct: (id) => COND.wrong(id === 'theft' ? 'cash' : id),
  lead: () => RUM.hear(true), stat: (k) => stat(k), saveS: () => saveS(), sparkle: (...a) => sparkle(...a), banner: (...a) => banner(...a), dname: () => W.D.name });
const SH = installShared({ S, ack: (l, g) => ackChip(l, g), award: (n, w) => award(n, w), shiftNo: () => MEM.shiftNo, net: () => net, did: () => (W ? W.did : 0), othersHere: () => Object.keys(others).length, free: () => streetFree(true) && !CIN.on && !SC.on, radio: (w, m) => radio(w, m), toast: (m) => toast(m), banner: (...a) => banner(...a), esc: (x) => esc(x), stat: (k) => stat(k), saveS: () => saveS() });
const VIG = installVignettes({ S, P, logFound: (k, p) => { if (!p || inside) return; const l = W.lots.filter((x) => x.name && x.door).sort((a, b) => Math.hypot(a.door[0] - p.x, a.door[1] - p.y) - Math.hypot(b.door[0] - p.x, b.door[1] - p.y))[0]; if (l) CLOG.log(k, l.name); }, peds: () => peds, barks: () => POL.barks, hour: () => hourNow(), wet: () => !!(FX.rain || FX.storm), nickname: () => nicknameOf(S), fallText: (k) => (FALLOUT[k] || [])[2] || '', shiftNo: () => MEM.shiftNo, saveS: () => saveS(), award: (n, w) => award(n, w), sig: (k) => sig(k), nearReg: () => regs.find((r) => Math.hypot(r.x - P.x, r.y - P.y) < 2.6), dialogue: (l, d) => dialogue(l, d), free: () => streetFree(true) && !CIN.on && !SC.on, inside: () => !!inside });
const PT = installPlaytest({ S, saveS: () => saveS(), speedInfo: () => { let renderer = ''; try { const g = GLP && GLP.gl; const x = g && g.getExtension('WEBGL_debug_renderer_info'); renderer = g ? g.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : g.RENDERER) : ''; } catch (e) {} return { build: PC_BUILD, renderer, w: cv.width, h: cv.height, q: S.cfg.quality, res: S.cfg.res, gpu: S.cfg.gpu, glpost: S.cfg.glpost, glAuto: S.glAuto || null, gpuAuto: S.gpuAuto || null, gpuOn: GPUON, canGpu: !!(GLP && GLP.ok && !GPUERR && S.cfg.quality !== 'ultra') }; }, forceGPU: (v) => { GPUFORCE = v; }, half: () => !!DRS.half, hz: () => DRS.hz || 16.7, passes: () => { const n = Math.min(60, PRB.length); if (!n) return null; const a = [0, 0, 0, 0, 0]; for (let i = PRB.length - n; i < PRB.length; i++) PRB[i].t.forEach((x, j) => { a[j] += x / n; }); return a; }, canvasMB: () => spriteBytes() / 1048576, cueMB: () => { let b = 0; CUEB.forEach((v) => { const x = v && v.buffer ? v.buffer : v; if (x && x.length) b += x.length * x.numberOfChannels * 4; }); return b / 1048576; }, where: () => (W ? DISTRICTS[W.did].name : 'title') + (call ? ', on a call' : '') + (storyBusy ? ', in the story' : '') + (inside ? ', inside ' + (inside.name || 'a building') : '') });
// the weekly paper at roll call (paper.js): what you did, printed
const PAPER = installPaper({ S, manner: () => { const T = S.tone || {}, n = Object.values(T).reduce((a, b) => a + b, 0), top = Object.keys(T).sort((a, b) => T[b] - T[a])[0]; return n >= 6 ? top : null; }, letter: () => { /* letters to the editor (PLAN100 item 45): a regular you helped writes in, in their own words, about the thing you did together */ const f = S.flags || {}, ks = Object.keys(f).filter((k) => FALLOUT[k] && FALLOUT[k][0] && FALLOUT[k][1]).sort((a, b) => (+f[b] || 0) - (+f[a] || 0)); for (const k of ks) { const n = NPCS.find((x) => x.id === FALLOUT[k][0]); if (n && !(S.letters || {})[k]) { (S.letters = S.letters || {})[k] = 1; return { text: FALLOUT[k][1], who: n.name + (n.role ? ', ' + n.role : '') }; } } return null; }, shiftNo: () => MEM.shiftNo, saveS: () => saveS(), esc: (x) => esc(x), openModal: (h) => openModal(h), closeModal: () => closeModal(), stat: (k) => stat(k),
  tale: () => { const rp = reporterItem(); if (rp) return rp; const c = CHAPTERS.find((x) => (S.story[x.d] || 0) > 0 && (S.story[x.d] || 0) < x.steps.length); return c ? 'Police say the investigation known around HQ as "' + MAIN_TITLE + '" is ongoing in ' + DISTRICTS[c.d].name + '.' : ''; }, fallText: (k) => (FALLOUT[k] || [])[2] || '' });
const DSEAT = installDispatchSeat({ S, noTake: /[?&]mock\b/.test(location.search) && !/[?&]take\b/.test(location.search), esc: (x) => esc(x), net: () => net, others: () => others, W: () => W, outW: () => (inside ? inside.O.W : W), street: () => (inside ? inside.O : P), P, inside: () => (inside ? inside.lot : null), free: () => !paused && $('dlg').hidden && $('modal').hidden && !CUT,
  callTitles: () => Object.values(CALLS).flat(), openModal: (h) => openModal(h), closeModal: () => closeModal(), award: (...a) => award(...a), stat: (...a) => stat(...a), toast: (m) => toast(m), radio: (w, m) => radio(w, m), beep: (...a) => beep(...a), buzz: (k) => PREM.buzz(k), squadCall: (a, d) => squadCall(a, d) });
const SROOM = installSquadRoom({ S, N: () => N, P: () => P, mapBase: () => { const m = $('mini'); return m && m.base; }, pinDots: (fn) => PINS.miniDots((x, y) => fn(x, y)), squadDots: () => Object.values(others).filter((o) => o && S.squad && o.g === S.squad.code && o.rx != null).map((o) => ({ x: o.rx, y: o.ry, c: o.c })), dname: () => W ? W.D.name : '', examLeft: () => CAL.left(), shiftNo: () => MEM.shiftNo, toast: (m) => toast(m), saveS: () => saveS(), esc: (x) => esc(x), inside: () => (inside ? inside.lot : null), free: () => !paused && $('dlg').hidden && $('modal').hidden && !CUT, openModal: (h) => openModal(h), closeModal: () => closeModal(), stat: (...a) => stat(...a),
  squadMembers: () => Object.keys((COMMS.squad || {}).m || {}).map((u) => Object.assign({ uid: u }, COMMS.squad.m[u])), squadPanel: () => TG.panel(), afterOpen: () => { try { TG.bind(); } catch (e) {} }, classBoard: () => castilloBoard() });
const CLOG = installCityLog({ S, esc: (x) => esc(x), net: () => net, uid: () => myUid, termKey: () => termKey(), saveS: () => saveS(), toast: (m) => toast(m), stat: (...a) => stat(...a), award: (...a) => award(...a), sig: (k) => sig(k), P,
  did: () => (inside ? inside.O.W : W).did, lots: () => (inside ? inside.O.W : W).lots.filter((l) => l.name && l.door), inside: () => !!inside, free: () => streetFree(true), peds: () => peds, spawnNear: (x, y) => { const p = newPed(); p.x = x; p.y = y; p.path = []; peds.push(p); return p; }, say: (p, t, d) => POL.barks.push({ e: p, text: t, t: d, t0: d }) });
const COOP = installCoop({ S, esc: (x) => esc(x), net: () => net, weekKey: () => { const d = new Date(), j = new Date(Date.UTC(d.getUTCFullYear(), 0, 1)), w = Math.ceil(((d - j) / 864e5 + j.getUTCDay() + 1) / 7); return d.getUTCFullYear() + 'w' + String(w).padStart(2, '0'); },
  W: () => W, stat: (...a) => stat(...a), toast: (m) => toast(m), banner: (...a) => banner(...a), buzz: (k) => PREM.buzz(k), saveS: () => saveS(), L, dialogue: (...a) => dialogue(...a), sayAs: (...a) => sayAs(...a), award: (...a) => award(...a), busy: () => stageBusy() || !!scene || !!RING,
  setRiding: (v) => { RIDING = v; P.path = []; if (v) { if (P.inCar) exitCar(); call = null; callCard(); } if (net) net.status(v ? 'busy' : 'patrol'); }, follow: (x, y) => { const k = .25; P.x += (x + .45 - P.x) * k; P.y += (y + .35 - P.y) * k; P.path = []; },
  openModal: (h) => openModal(h), closeModal: () => closeModal(), callTitles: () => Object.values(CALLS).flat(), dname: (d) => DISTRICTS[d] ? DISTRICTS[d].name : 'another district', queueLoot: (...a) => queueLoot(...a), now: () => N0(), radio: (w, m) => radio(w, m), beep: (...a) => beep(...a),
  squadMembers: () => Object.keys((COMMS.squad || {}).m || {}).map((u) => Object.assign({ uid: u }, COMMS.squad.m[u])), squadCall: (a, done) => squadCall(a, done),
  anyEnRoute: () => Object.keys(others).some((k) => others[k].a === myUid + '|go' || others[k].a === myUid), aidTravel: (d, then) => { if (inside) exitBuilding(); travel(d, then); }, bkGo: (uid, x, y, c, l) => { BKGO = { uid, x, y, c, l, t: performance.now() }; if (net) net.assist(uid + '|go'); goTo(x, y, () => {}); },
  quick: (k, t) => { if (net) net.quick(k); radio(S.cs, t); chirp(S.cs); SELF_SAY.text = t; SELF_SAY.at = performance.now(); stat('ptt'); } });
// a squad leader's assignment becomes a normal call, already accepted and routed
function squadCall(a, done) { const parts = a.l.split(' · '); call = { les: L.weakest(S, W.did), title: parts[0], prio: a.p || 2, text: 'Assigned by your squad leader.', x: a.x, y: a.y, where: parts[1] || 'the assigned address', kind: 'street', t0: clock, accepted: true, backup: false, sq: done }; if (net) net.status('call'); radio(S.cs, 'Copy the assignment. En route to ' + call.where + '.'); callCard(); goTo(call.x, call.y, () => {}); }
// street gossip: a hook for a story waiting in this district, or a remark about one you finished
const condOK = (w) => w.slice(0, 4) === 'arc:' ? ((S.arcs || {})[w.slice(4)] || 0) >= 5 : w.slice(0, 5) === 'side:' ? sideClosed(sideQ(w.slice(5)) || {}) : w.slice(0, 5) === 'main:' ? (S.story[+w.slice(5)] || 0) >= CHAPTERS[+w.slice(5)].steps.length : !!S.flags[w.slice(5)];
function gossipLine() { if (!W || inside) return null; const hooks = SIDE.filter((q) => HOOKS[q.id] && sideAvail(q)).map((q) => HOOKS[q.id]), deeds = DEEDS.filter(([w, d]) => (d < 0 || d === W.did) && condOK(w)).map((x) => x[2]);
  if (hooks.length && (!deeds.length || Math.random() < .6)) return rnd(hooks); return deeds.length ? rnd(deeds) : null; }
// patrol activities: traffic stops, welfare checks, warrants, transport and business checks, played step by step
// each district's daily rhythm (clockwork.js): how busy the streets are, what the radio says, and the calls that fit the hour
function rhythmTick() { if (!RHY || inside || !W) return; const h = hourNow(), k = Math.floor(h * 2); if (k === RHYK) return; RHYK = k; CLOCK.tick(W.did, h);
  const want = Math.round(11 * RHY.busy * CLOCK.traffic(W.did, h)) + 2, wp = Math.round(30 * RHY.busy * CLOCK.people(W.did, h) * (FX.storm ? .35 : FX.rain ? .6 : FX.heat ? .8 : 1)); // the street fills and empties with the rhythm, and empties out in the rain
  while (traffic.length < want) traffic.push(newCar()); if (traffic.length > want) traffic = traffic.filter((c, i) => c.bk || i < want);
  while (peds.length < wp) peds.push(newPed()); if (peds.length > wp) peds.length = wp; }
const WL = installWatch({ S, hour: () => hourNow(), saveS: () => saveS() });
const REC = installRecord({ S, paused: () => paused, route: (sx, sy, tx, ty) => astar(sx, sy, tx, ty, (a, b) => W.walkable(a, b) && !gateBlock(a, b) && W.at(a, b) !== T.WATER, true), ptnSay: (L) => { const pt = VAR.partner(); if (pt && L[pt.k]) setTimeout(() => radio(ptnName(pt), L[pt.k]), 2200); }, withPartner: () => { const pt = VAR.partner(); if (!pt || !PART.remember(null, null, { party: 1 })) return; ptnHud(true); const L = { walsh: 'Twenty-four years and nobody ever threw me a party. Don\'t get used to it. ...Get me a plate.', park: 'They made a plate for me too! Is this normal? This can\'t be normal.', castillo: 'Remember this one. On the bad nights, remember this one.' }[pt.k]; if (L) setTimeout(() => radio(ptnName(pt), L), 2600); }, log: (t) => WL.add('back', t, t), ally: (d) => REPS.ally(d), newPed: () => newPed(), sting: (k) => { try { if (S.sound && music && music.sting) music.sting(k); } catch (e) {} }, W: () => W, P: () => P, peds: () => peds, inside: () => !!inside, iso: (x, y) => iso(x, y), bubble: (...a) => bubble(...a), radio: (a, b) => radio(a, b), toast: (m) => toast(m), award: (...a) => award(...a), saveS: () => saveS(), shift: () => MEM.shiftNo, trust: (d, n) => { S.trust[d] = Math.max(0, Math.min(100, (S.trust[d] == null ? 50 : S.trust[d]) + n)); }, watch: (t) => WL.add('party', t, t) });
holdReveals(() => !!REC.crew); /* loot waits for the plywood moment too */
const VAR = installVariety({ ss: () => SS, S, L, CALLS, P, style: () => { try { return BLD.style(); } catch (e) { return null; } }, partnerStart: (k) => rankLine(k) || PART.backLine(k) || LD.start(k) || PART.bringUp(k) || PART.startLine(k), /* one entry: a second one further down used to replace this one */ trustAt: (x, y, n) => { const bx = Math.floor((x - 2) / 11), by = Math.floor((y - 2) / 11); if (bx < 0 || by < 0 || bx > 12 || by > 12) return; S.btrust = S.btrust || {}; const d = (S.btrust[W.did] = S.btrust[W.did] || {}), k = bx + ',' + by, was = d[k] || 0; d[k] = Math.max(-10, Math.min(10, was + n)); REC.moved(W.did, k, was, d[k]); S.trust[W.did] = Math.max(0, Math.min(100, (S.trust[W.did] == null ? 50 : S.trust[W.did]) + n * .5)); saveS(); }, arcBias: (c) => SARC.bias(c), partnerBenched: (k) => PART.benched(k), clock: () => clock, hourNow: () => hourNow(), night: () => isNight(hourNow()), cold: () => !!(FX && FX.cold), did: () => W.did, lessons: () => W.D.lessons,
  radio: (w, m) => radio(w, m), chirp: () => chirp(), toast: (t) => toast(t), dialogue: (...a) => dialogue(...a), sayAs: (...a) => sayAs(...a), award: (...a) => award(...a), stat: (...a) => stat(...a), saveS: () => saveS(),
  call: () => call, callCard: () => callCard(), landmark: () => { const ls = W.lots.map((l) => l.name || (LANDMARKS[l.kind] || {}).name).filter(Boolean); return ls.length ? rnd(ls) : 'the plaza'; },
  free: () => !!W && !inside && !scene && !call && !PUR && !storyBusy && !paused && $('dlg').hidden && $('modal').hidden && !ATTRACT && !OPSM.busy && !RIDING && !S.offDuty });
// your voice on a call: lines you say, replies that fit the person, and how each call ended (callvoice.js)
// conduct: wrong choices and what follows (conduct.js)
const COND = installConduct({ S, mended: (m) => { radio('Sgt. Castillo', VAR.pick('mended', [m.need + ' clean shifts in a row. I signed your notice off. It stays in the file, and so does this.', 'Your notice is signed off. You earned that back. Keep it that way.', 'I signed it. ' + m.need + ' shifts, no excuses, no shortcuts. That\'s how it\'s done.'])); if (S.sound && music.sting) music.sting('payoff'); PREM.buzz('ok'); toast('📋 Back in good standing.'); }, sayAs: (id, o) => sayAs(id, o), esc: (x) => esc(x), saveS: () => saveS(), pick: (k, a) => VAR.pick(k, a), shiftNo: () => (S.stat || {}).shifts || 0, tutorial: () => !S.tutDone || !!ON.holdCalls,
  dispId: () => VAR.dispatcher().id, clockAdd: (n) => { clock = Math.max(0, clock + n); }, stat: (k) => stat(k), partner: () => VAR.partner(),
  partnerTrust: (n) => { const p = VAR.partner(); if (!p) return; S.pmem = S.pmem || {}; const m = S.pmem[p.k] = S.pmem[p.k] || { t: 60, log: [] }; m.t = Math.max(0, Math.min(100, m.t + n)); },
  dialogue: (l, d, o) => dialogue(l, d || (() => {}), o), itemName: (id) => { const it = itemById(id); return it ? it.name : 'gear'; }, demote: () => demote(), rankDrop: (n) => { const r0 = L.rankFull(S.xp), step = (r0.hi - r0.lo) || 100, floor = RANKS[r0.tier][0], nx = Math.max(floor, S.xp - n * step); if (nx >= S.xp) return null; S.xp = nx; saveS(); hud(); return L.rankFull(S.xp).label; }, refresh: () => { refreshGear(); },
  rankName: () => L.rankOf(S.xp).name, shiftsServed: () => (S.stat || {}).shifts || 0, pause: (on) => { paused = !!on; }, writeSave: (o) => { window.__pcEnded = 1; L.saveState(o); }, closeAll: () => { try { closeModal(); } catch (e) {} document.querySelectorAll('.lorePop, .callCard, #callCard, .rcChip, .toast').forEach((e) => { e.hidden = true; }); } });
CONDM = () => COND.mods(); refreshGear();
// specialty units are earned (units.js)
const UNITX = installUnits({ S, notice: (u, q) => unitNotice(u, q), esc: (x) => esc(x), UNITS, rankIdx: () => rankIdx(), rankName: (i) => (i == null ? L.rankOf(S.xp).name : (RANKS[Math.max(0, Math.min(RANKS.length - 1, i))] || RANKS[0])[1]), standing: () => COND.standing(),
  stat: (k) => (S.stat || {})[k] || 0, way: (k) => (S.ways || {})[k] || 0, trust: (d) => (S.trust || {})[d] || 50, bestTrust: () => Math.max(50, ...Object.values(S.trust || {}).map((x) => +x || 0)),
  facts: () => Object.keys(S.facts || {}).length, mastered: () => { let n = 0; for (let l = 0; l < 12; l++) if (L.mastery(S, l).done) n++; return n; }, unlocked: (d) => (S.unlocked || []).includes(d), districtName: (d) => DISTRICTS[d].name,
  sideClosed: (q) => !!q && sideClosed(q), sideLive: (q) => !!q && sideLive(q), toast: (t) => toast(t), who: (id) => TEMP[id] || CAST[id] || NPCS.find((n) => n.id === id) || { name: id }, pick: (k, a) => VAR.pick(k, a),
  dialogue: (l, d, o) => dialogue(l, d || (() => {}), o), shiftNo: () => (S.stat || {}).shifts || 0, pickQs: (ls, n) => L.pickFacts(S, ls, n), saveS: () => saveS(), openModal: (h) => openModal(h), closeModal: () => closeModal(), good: () => good(), switchTo: (u) => switchUnit(u), partner: () => VAR.partner() });
// the cadet creator (creator.js)
const CREATOR = installCreator({ S, esc: (x) => esc(x), openModal: (h) => openModal(h), closeModal: () => closeModal(), saveS: () => saveS(), changed: () => { MELOOK = null; if (net && net.flair) net.flair(myTokens()); }, lookFor: (d, sk, off) => lookFor(d, sk, off),
  drawFull: (cv, look) => { const c = portraitOf(look); if (!c) return false; const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; g.clearRect(0, 0, cv.width, cv.height); const sc = Math.min(cv.width / FSW, cv.height / FSH) * 1.75; g.drawImage(c, (cv.width - FSW * sc) / 2, cv.height - FSH * sc + FSH * sc * .06, FSW * sc, FSH * sc); return true; } });
const CV = installCallVoice({ pick: (k, a) => VAR.pick(k, a), partnerId: () => { const p = VAR.partner(); return p ? p.id : null; }, me: () => S.lname || '', calls: () => S.calls || 0 });
// choices that come back: people and places remember what you did and bring it up later (memory.js)
// nothing else is on screen or going on: free to start a street moment
function streetFree(pendingOK) { return !!W && !inside && !scene && !(call && (!pendingOK || call.accepted || call.prio === 1)) && !PUR && !storyBusy && !paused && $('dlg').hidden && $('modal').hidden && !ATTRACT && !OPSM.busy && !RIDING && !S.offDuty; }
const REPS = installOffenders({ S, saveS: () => saveS(), sayAs: (...a) => sayAs(...a) });
const FALL = installFallout({ S, saveS: () => saveS(), shiftNo: () => (MEM ? MEM.shiftNo : 0), logged: (x) => { WL.add('echo', x.text.length > 110 ? x.text.slice(0, 108).replace(/\s+\S*$/, '') + '…' : x.text, x.why ? 'Because you chose: "' + x.why + '"' : ''); if (S.sound && music.sting) setTimeout(() => music.sting('payoff'), 600); PREM.buzz('ok'); } });
const MEM = installMemory({ S, P, fallRows: () => FALL.rows(), arcSummary: () => SARC.takeSummary(), did: () => W.did, saveS: () => saveS(), toast: (t) => toast(t), dialogue: (...a) => dialogue(...a), sayAs: (...a) => sayAs(...a), award: (...a) => award(...a), esc,
  openModal: (h) => openModal(h), closeModal: () => closeModal(), barks: () => POL.barks, peds: () => peds, iso: (x, y) => iso(x, y), bubble: (...a) => bubble(...a),
  trustUp: (n) => { S.trust[W.did] = Math.min(100, (S.trust[W.did] == null ? 50 : S.trust[W.did]) + n); },
  free: () => streetFree(), onNote: (d) => { GRP.onNote(d); PACE.onNote(d); },
  // a promise can be kept while the next call is still waiting to be taken
  freeKeep: () => !!W && !inside && !scene && !(call && call.accepted) && !PUR && !storyBusy && !paused && $('dlg').hidden && $('modal').hidden && !ATTRACT && !OPSM.busy && !RIDING && !S.offDuty });
// a shift with a shape (calm, rising, a peak, a breather) and last shift read back in the briefing
const SARC = installShiftArc({ S, saveS: () => saveS(), esc, radio: (w, m) => radio(w, m), factsDone: () => L.factProgress(S, L.allLessons()).done,
  districtName: (d) => (DISTRICTS[d] || {}).name || 'The district', focus: () => { const l = L.weakest(S, W.did); return l != null ? 'Lesson ' + L.lessonName(l).replace(': ', ' · ') : ''; } });
// procedures you do with your hands: the walk-around inspection
const HANDS = installHandsOn({ S, esc, openModal: (h) => openModal(h), closeModal: () => closeModal(), toast: (t) => toast(t), beep: () => beep(720, .03, 'triangle', .02),
  factList: (ls) => L.factList(ls), factText: (fid) => { const f = fid && L.factById(fid); return f ? f.text : ''; }, record: (q, ok) => { L.record(S, q, ok); SS.answered++; if (ok) SS.right++; saveS(); } });
// investigation on theft and burglary calls, and the cold cases it leaves (investigate.js)
const INV = installInvestigate({ S, esc, stat: (k) => stat(k), tone: (...a) => beep(...a), buzz: (k) => PREM.buzz(k), photos: (o, d) => PHOTOS.open(o, (r) => { firstLook('photos'); d(r); }), coverName: () => (COVER && COVER.uid && others[COVER.uid] ? others[COVER.uid].c : null), sharedClue: (who, clean) => { stat('sharedClues'); if (clean) award(8, 'clear radio'); radio(who, 'Copy. Passing it along.'); }, openModal: (h) => openModal(h), closeModal: () => closeModal(), beep: () => beep(720, .03, 'triangle', .02),
  factList: (ls) => L.factList(ls), factText: (fid) => { const f = fid && L.factById(fid); return f ? f.text : ''; }, record: (q, ok) => { L.record(S, q, ok); SS.answered++; if (ok) SS.right++; saveS(); },
  caseNote: (t) => CASE.note(t), addContact: (id, n) => addContact(id, n), coldAdd: (c, sp) => COLD.add(c, sp), nowMin: () => Math.round(hourNow() * 60) });
const COLD = installColdCases({ S, did: () => (W ? W.did : 0), stat: (k) => stat(k), caseNote: (t) => CASE.note(t), sayAs: (i, o) => sayAs(i, o), dialogue: (l, d, o) => dialogue(l, d || (() => {}), o), award: (n, w) => award(n, w), toast: (t) => toast(t),
  ready: () => !ATTRACT && !looting && !loreBusy && !storyBusy && !scene && !paused && !inside && $('start').hidden && $('modal').hidden && fe().hidden && $('dlg').hidden && !LOREPOPS.length && !TCARDS.length }, INV); /* pass 39: live lists, no document search each frame */
// the studio and engine cards (splash.js)
const SPL = installSplash({ S, audio: () => audio() });
// the menus as the department intranet (intranet.js): the title is the portal, every menu page wears the same shell
const IX = installIntranet({ S, esc, hour: () => hourNow(), rank: () => L.rankFull(S.xp).label, ver: () => STUDIO.ver + ' · A ' + STUDIO.name.replace(/\b(\w)(\w*)/g, (m, a, b) => a + b.toLowerCase()) + ' production' });
// scores that play once in place of the music (the credits' "Last Watch"): loaded once, started at once, faded on the way out
// decoded cues (optimization recs 24, 25): a decoded cue is raw audio, about 14 MB for a 36-second mood, so only the two
// most recent are kept (the file itself stays in the service-worker cache, so a later replay costs a decode, not a
// download), and decodes run one at a time (parallel decodes are what crash iPhone tabs)
const CUEB = new Map(); let DECQ = Promise.resolve(), CUEON = 0;
function cueBuf(a, mf) { let p = CUEB.get(mf); if (p) { CUEB.delete(mf); CUEB.set(mf, p); return p; }
  p = DECQ = DECQ.then(() => fetchDecode(a, mf));
  CUEB.set(mf, p); while (CUEB.size > 2) CUEB.delete(CUEB.keys().next().value); return p; }
// CUEON: while a score plays on its own, the music loop leaves it alone
function cuePlay(name) { if (!S.sound) return () => {}; const a = audio(); if (!a) return () => {}; music.stop(); CUEON++; let src = null, g = null, dead = false;
  cueBuf(a, name)
    .then((buf) => { if (dead || !buf) return; g = a.createGain(); g.gain.value = .9 * (S.cfg.music != null ? S.cfg.music : .8); src = a.createBufferSource(); src.buffer = buf; src.connect(g).connect(a.destination); src.start(); });
  return () => { if (!dead) CUEON = Math.max(0, CUEON - 1); dead = true; if (!src) return; const t = a.currentTime, s0 = src; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + 1.4); setTimeout(() => { try { s0.stop(); } catch (e) {} }, 1500); src = null; }; }
// cutscenes (cinema.js): mood cues dip the score under them rather than stopping it
const MOOD_BEAT = { tension: 60 / 84, heartbreak: 1, triumph: .6, mystery: 60 / 70, danger: .5, humor: 60 / 112, dawn: 60 / 72, aftermath: 60 / 64, pursuit: 60 / 132, hope: .75, eerie: 1.2, resolve: 60 / 90, '@grad_cue': .75 };
function moodPlay(m) { const none = () => {}; none.untilBeat = () => null; none.ready = null; if (!S.sound) return none; const a = audio(); if (!a) return none; let src = null, g = null, dead = false, t0 = 0, readyOk = null; const ready = new Promise((ok) => { readyOk = ok; }); music.volume(S.cfg.music * .15);
  const mf = m[0] === '@' ? m.slice(1) : 'mood_' + m; /* '@file': a scene's own score (the graduation) */
  cueBuf(a, mf)
    .then((buf) => { if (dead || !buf) return; g = a.createGain(); g.gain.value = .9 * (S.cfg.music != null ? S.cfg.music : .8); src = a.createBufferSource(); src.buffer = buf; src.connect(g).connect(a.destination); src.start(); t0 = a.currentTime; if (readyOk) readyOk(); });
  const stop = () => { if (dead) return; dead = true; music.volume(S.cfg.music); if (!src) return; const t = a.currentTime, s0 = src; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + .9); setTimeout(() => { try { s0.stop(); } catch (e) {} }, 1000); src = null; };
  stop.untilBeat = () => { const b = MOOD_BEAT[m]; if (!src || !b) return null; const r = b - ((a.currentTime - t0) % b); return [r < .02 ? 0 : r, b]; }; stop.ready = ready; return stop; } // seconds to the next beat, and the beat (rec 192)
let CUT = false;
function CIN_SFX(k) { if (!S.sound) return; if (k === 'siren') { for (let i = 0; i < 4; i++) beep(i % 2 ? 770 : 960, .22, 'square', .022, i * .24); } else if (k === 'crash') { beep(70, .5, 'sawtooth', .09); beep(140, .3, 'square', .05, .03); beep(46, .7, 'sine', .12, .05); } else if (k === 'door') { beep(90, .18, 'sine', .1); beep(180, .08, 'square', .03, .02); } else if (k === 'shot') beep(60, .4, 'sawtooth', .08); } // heard a beat before it's seen (rec 193)
function CIN_THUD(tone) { if (!S.sound) return; beep(55, .5, 'sine', .14); const f = tone === 'good' ? [523, 784] : tone === 'open' ? [440, 587] : [311, 277]; f.forEach((x, k) => beep(x, .45, 'triangle', .035, .04 + k * .07)); } // the stinger under a stamp or a title
const CIN = installCinema({ S, esc, callEnd: (c, o, go) => { const end = (close) => SC.callEnd({ key: o.key, at: c.where, title: c.title, rebuild: c.inv && c.inv.out ? INV.rebuild(c.inv) : null, who: TEMP.caller ? 'caller' : null, good: o.good, stamp: o.stamp, mood: o.mood, mine: c.thought ? null : CADET.afterLine(o.good), close }, go); /* the caller's closing statement (closings.js): glad, even or let down, by how it went and how you handled it */ if (!TEMP.caller) { end(null); return; } const g = thinkGroup(c), feel = !o.good ? 'neg' : c.way === 'enforce' ? 'neu' : 'pos'; import('./closings.js').then((m) => { const line = g && m.callClosing(g.k, (c.title || '') + ' ' + (c.text || ''), feel); end(line ? { line, feel } : null); }).catch(() => end(null)); }, mockOff: () => /[?&]mock\b/.test(location.search) && !/[?&]cuts\b/.test(location.search),
  ready: () => !inside && !ATTRACT && $('modal').hidden && fe().hidden && !document.querySelector('.brief, .lorePop, .endCareer'), cue: (m) => moodPlay(m), lock: (on) => { CUT = on; document.body.classList.toggle('cnOn', !!on); if (on) P.path = []; }, release: () => cineRelease(),
  cam: (x, y, z, sp, snap) => cineGo(x, y, z, sp, snap), who: (id) => { const n = TEMP[id] || CAST[id] || UNIT_CAST[id] || NPCS.find((x) => x.id === id); return n ? { name: n.name, role: n.role } : null; },
  portrait: (id) => portraitOf(portraitLook(id)), thud: (tone) => CIN_THUD(tone), slow: (d) => EP.slowMo(d), hour: () => hourNow(),
  investigates: (c) => INV.fits(c), me: () => P, save: () => saveS() });
// the story's illustrated scenes (storycine.js): a chapter's opening, each part and the close; they cover the screen, so the
// city isn't drawn while one is up (covered())
{ const ch = document.getElementById('carHud'); if (ch) ch.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('[data-fid]'); if (b) { e.stopPropagation(); fidget(b.dataset.fid, b); } }); }
const PINS = installPins({ S, did: () => (W ? W.did : 0), shiftNo: () => MEM.shiftNo, save: () => saveS(), sfx: () => beep(880, .05, 'triangle', .04), P: () => P, inside: () => !!inside, reached: (p) => { toast('📌 Pin checked off' + (p.n ? ': ' + p.n : '') + '.'); beep(988, .06, 'triangle', .05); beep(1319, .08, 'triangle', .04, .07); PREM.buzz('tap'); } }); // pins on the map (interaction rec 2)
const FMAP = installFullMap({ S, esc, T, stat: (k) => stat(k), trustMap: () => (W && S.btrust && S.btrust[W.did]) || {}, callSpots: () => ((W && S.callSpots && S.callSpots[W.did]) || []).filter((s) => MEM.shiftNo - s[2] < 4), threads: () => (inside ? [] : RUM.threads()), pins: PINS, pinKinds: PIN_KINDS, stale: () => (inside ? [] : beatStale()), N: () => N, world: () => W, get P() { return P; }, inside: () => !!inside, marks: () => mapMarks(), seen: (x, y) => mapSeen(x, y), route: (x, y) => goTo(x, y), board: () => { jTab = 'map'; journal(); }, explored: () => (inside ? null : (S.explored || {})[exKey()] || ''), districtName: () => (W && W.D ? W.D.name : ''), placeName: () => (inside && inside.lot ? inside.lot.name || '' : ''), hour: () => { const h = hourNow(); return String(Math.floor(h)).padStart(2, '0') + String(Math.floor((h % 1) * 60)).padStart(2, '0') + ' HRS'; }, buzz: (k) => PREM.buzz(k) }); // the AVL map (owner's call, 2026-11-29)
const CSND = installCineSound({ S, audio: () => audio() }); // each scene's place under its music (cinematic pass 3)
const SC = installStoryCine({ S, buzz: (k) => PREM.buzz(k), temper: (id) => { const n = NPCS.find((x) => x.id === id) || TEMP[id]; return n ? n.temper || null : null; }, did: () => (W ? W.did : 0), inside: () => !!inside, shiftNo: () => MEM.shiftNo, ended: () => { const nx = chStep(); if (nx && nx.goal) objectiveFlash(nx.goal); }, toast: (m) => toast(m), hush: (on) => { if (S.sound && music && music.volume) music.volume(S.cfg.music * (on ? .12 : 1)); }, mockOff: () => /[?&]mock\b/.test(location.search) && !/[?&]cuts\b/.test(location.search), cue: (m) => moodPlay(m), lock: (on) => { CUT = on; if (on) P.path = []; }, save: () => saveS(),
  thud: (tone) => CIN_THUD(tone), sfx: (k) => CIN_SFX(k), bed: (k, o) => CSND.bed(k, o), hit: (k) => CSND.hit(k), district: (d) => DISTRICTS[d], who: (id) => (id === '@you' ? { name: S.cs || 'You' } : (() => { const n = TEMP[id] || CAST[id] || UNIT_CAST[id] || NPCS.find((x) => x.id === id); return n ? { name: n.name, role: n.role } : null; })()),
  look: (id) => portraitLook(id), hour: () => { const h = hourNow(); return String(Math.floor(h)).padStart(2, '0') + String(Math.floor((h % 1) * 60)).padStart(2, '0') + ' HRS'; }, day: () => { const h = hourNow(); return h >= 6.5 && h < 18.5; } });
// the briefing before the start screen (brief.js): once per new cadet, and from the main menu
const BRIEF = installBriefing({ S, esc, audio: () => audio(), cueLoad: (a, n, v) => fetchDecode(a, n, v), boom: () => boom(), chirp: () => chirp(), castLook: (id) => castLook(id), districts: () => DISTRICTS, save: () => saveS(),
  addressed: () => (S.lname ? 'Cadet ' + S.lname : 'Cadet'), musicStop: () => music.stop() });
// echoes you can see: road hazards you report get fixed and stay fixed
const ECHO = installEchoes({ S, T, N, W: () => W, shiftKey: () => MEM.shiftNo, saveS: () => saveS(), radio: (w, m) => radio(w, m), toast: (t) => toast(t), iso, hiCanvas, did: () => W.did, inside: () => !!inside, nearName: (x, y) => nearName(x, y) });
// every cadet sees a different city: one rotating thread per cadet, built from your calls (replay.js)
const RPL = installReplay({ S, saveS: () => saveS(), radio: (w, m) => radio(w, m), toast: (t) => toast(t), banner: (...a) => banner(...a), caseNote: (t) => CASE.note(t), free: () => streetFree(true),
  dialogue: (l, d) => dialogue(l, d), award: (n, w) => award(n, w), trust: (d, n) => { S.trust[d] = Math.max(0, Math.min(100, (S.trust[d] == null ? 50 : S.trust[d]) + n)); }, stat: (k) => stat(k), sting: (k) => { if (S.sound && music && music.sting) music.sting(k); }, wrong: (id) => COND.wrong(id) });
// off duty, life happens: moments with a right and a wrong way, leads that come back next shift (offmoments.js)
const OM = installOffMoments({ S, saveS: () => saveS(), radio: (w, m) => radio(w, m), toast: (t) => toast(t), caseNote: (t) => CASE.note(t), free: () => streetFree(true), inside: () => inside, get P() { return P; },
  did: () => (W ? W.did : 0), sayAs: (...a) => sayAs(...a), dialogue: (...a) => dialogue(...a), award: (n, w) => award(n, w), mood: (n) => OFF.mood(n), stat: (k) => stat(k), buzz: (k) => PREM.buzz(k),
  trust: (d, n) => { S.trust[d] = Math.max(0, Math.min(100, (S.trust[d] == null ? 50 : S.trust[d]) + n)); }, sting: (k) => { if (S.sound && music && music.sting) music.sting(k); }, wrong: (id) => COND.wrong(id) });
// the cadet's own voice and story (cadet.js): a line now and then over your head, and five scenes across the career
let ME_SAY = null;
const CADET = installCadet({ S, shiftNo: () => MEM.shiftNo, saveS: () => saveS(), bubble: (t) => { ME_SAY = { t, until: performance.now() + 4200 }; }, free: () => streetFree() && !CIN.on && !SC.on, shift: () => (S.stat || {}).shifts || 0,
  cast: (C) => Object.keys(C).forEach((id) => sayAs(id, { name: C[id].name, icon: C[id].icon, look: Object.assign({ ph: hashStr(id) % 997, age: C[id].age }, C[id].look) })),
  scene: (b, d) => SC.beat(b, d), journal: (b) => toast('📓 Your story: ' + b.title), toast: (t) => toast(t) });
// contrast and a color script: the shift's tension and closed cases color the screen
const MOOD = installMood({ inside: () => !!inside, pursuit: () => !!PUR, phase: () => SARC.phase, urgent: () => !!(call && call.accepted && call.prio === 1), day: () => { const h = hourNow(); return h >= 8 && h < 17; }, layer: (k, w, h, p) => gradeLayer(k, w, h, p) });
// partner cases: Walsh, Park and Castillo each have a story told over shifts together
const WAYS = installWays({ get S() { return S; }, saveS: () => saveS(), esc: (x) => esc(x), trustUp: (n) => { S.trust[W.did] = Math.min(100, (S.trust[W.did] == null ? 50 : S.trust[W.did]) + n); } });
const SPEC = installSpecial({ get S() { return S; }, othersHere: () => Object.values(others).filter((o) => o && o.c && o.d === W.did).map((o) => o.c), stat: (k) => stat(k), scene: (k, sp, go) => SC.event(k, sp, W.did, go), saveS: () => saveS(), shiftNo: () => MEM.shiftNo, night: () => isNight(hourNow()), did: () => W.did, tutorial: () => !S.tutDone,
  force: () => { try { return new URLSearchParams(location.search).get('special'); } catch (e) { return null; } },
  // named places for the stops: spread across the district, or clustered around a hub (a plaza, park or stadium) for a crowd
  places: (n, mode) => { const L0 = W.lots.filter((l) => l.name && l.door && !/dispatch|records|hq|station|academy|evidence|jail|lab|range|court/.test(l.kind) && l.name.indexOf('·') < 0), at = (l) => ({ name: l.name, x: l.door[0] + .5, y: l.door[1] + .5 }), d2 = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
    if (mode === 'hub') { const hb = L0.find((l) => /plaza|park|stadium|green|square/i.test(l.name)) || L0[0]; if (!hb) return []; const h0 = at(hb), out = [h0];
      L0.map(at).filter((p) => p.name !== h0.name && d2(p, h0) < 13).sort((a, b) => d2(a, h0) - d2(b, h0)).forEach((p) => { if (out.length < n && out.every((q) => d2(q, p) > 3)) out.push(p); }); out.hub = { x: h0.x, y: h0.y }; return out.length >= n ? out : []; }
    const me = { x: P.x, y: P.y }, out = []; L0.map(at).sort((a, b) => d2(a, me) - d2(b, me)).forEach((p) => { if (out.length < n && d2(p, me) > 4 && out.every((q) => d2(q, p) > 7)) out.push(p); }); return out; },
  radio: (w, m) => radio(w, m), banner: (i, t, sub) => banner(i, t, sub), dialogue: (l, done, o) => dialogue(l, done, o), twist: (t) => twistCard(t), award: (n, why) => award(n, why), ord: (id) => ord(id),
  leave: () => leaveDefault(), whenFree: (fn) => { const t = setInterval(() => { if (streetFree()) { clearInterval(t); fn(); } }, 500); }, free: () => streetFree(),
  setOrders: (list) => { if (!list) { if (S.orders && S.orders.special) { S.orders = null; ordersInit(); } return; } S.orders = { key: new Date().toDateString() + ':' + S.shift + ':' + W.did, special: true, list }; ordersHud(); },
  storm: () => { FX.storm = true; FX.rain = true; FX.wind = Math.max(FX.wind || 0, .8); }, lamps: (on) => { specDark = !!on; lampsUpdate(); },
  crowd: (x, y, n) => { const near = W.walk.filter((t) => Math.hypot(t[0] - x, t[1] - y) < 6); if (!near.length) return; for (let i = 0; i < n; i++) { const p = newPed(), t = near[(Math.random() * near.length) | 0]; p.x = t[0] + .5; p.y = t[1] + .5; peds.push(p); } },
  iso: (x, y) => iso(x, y), ring: (sx, sy, c, now) => ring(sx, sy, c, now), bubble: (sx, sy, t, c, now) => bubble(sx, sy, t, c, now), label: (sx, sy, t, c) => label(sx, sy, t, c), px: () => P.x, py: () => P.y });
// each partner's own theme (score.js CHAR_MOTIFS) opens their story scenes and closes their ending; an ending that went
// well resolves on the payoff sting after it (PLAN100 items 31 and 75)
function motif(k, end) { if (!S.sound || !music.motif) return; try { music.motif(k); MOTIF_T[k] = performance.now(); if (end === 'good' && music.sting) setTimeout(() => music.sting('payoff'), 2600); } catch (e) {} }
const PART = installPartners({ S, saveS: () => saveS(), motif: (k, end) => motif(k, end), rideScene: (o, cb) => SC.ride(Object.assign(o, { wet: !!(FX.rain || FX.storm) }), (shown, n) => cb(shown ? n : 0)), partner: () => VAR.partner(), free: () => streetFree(), dialogue: (...a) => dialogue(...a), twist: (t) => twistCard(t) });
// the exam as a finale: the last shift (finale.js)
const FIN = installFinale({ S, MEM, NPCS, esc, epilogue: () => [].concat(CADET.epilogue() ? [['🔦', 'You', CADET.epilogue()]] : [], RPL.epilogue(Object.keys(S.arcs || {}).filter((id) => S.arcs[id] >= 5 && (TALE_MEMORY[id] || []).some((m) => m[0] === 'arc:' + id)).slice(0, 6).map((id) => { const n = NPCS.concat(NPCS2).find((x) => x.id === id) || { name: id, icon: '💛' }; return [n.icon || '💛', n.name, TALE_MEMORY[id].find((m) => m[0] === 'arc:' + id)[1]]; }))), sagasDone: () => SAGAS.filter((q) => S.side && S.side[q.id] >= q.steps.length).map((q) => ({ title: q.title, name: (SAGA_CAST[q.giver] || CAST[q.giver] || NPCS.concat(NPCS2).find((n) => n.id === q.giver) || { name: 'Someone from "' + q.title + '"' }).name })), backers: () => GRP.backers(), turned: () => [0, 1, 2, 3, 4].flatMap((d) => REPS.roster(d).filter((r) => r.done === 'good').map((r) => r.name)), partners: () => ['walsh', 'park', 'castillo'].filter((k) => S.pmem && S.pmem[k]).map((k) => ({ name: ({ walsh: 'Ofc. Bernie Walsh', park: 'Ofc. Theo Park', castillo: 'Sgt. Dana Castillo' })[k], t: PART.trust(k) })) });
const CAL = installCalendar({ S, NPCS, esc, saveS: () => saveS(), radio: (a, b) => radio(a, b), lessonName: (l) => L.lessonName(l), whereNow: (n) => SB.known(n), sbRow: (n) => SB.rowHtml(n), homeOf: (n) => NPC_AT[n.id] || n.home, openModal: (h) => openModal(h), closeModal: () => closeModal(), did: () => W.did, exam: () => chapterExam() });
// districts whose people disagree: two community groups per district (groups.js)
const GRP = installGroups({ S, esc, saveS: () => saveS(), did: () => W.did, day: () => CAL.day(), free: () => streetFree(), sayAs: (...a) => sayAs(...a), dialogue: (...a) => dialogue(...a), districtName: (d) => DISTRICTS[d].name });
// pacing: a breather after heavy calls, and hints so no case is ever lost (pacing.js)
// one more shift: what's within reach, your call for the shift, and a good place to stop (reach.js)
const REACH = installReach({ S, esc: (x) => esc(x), saveS: () => saveS(), did: () => W.did, districtName: (d) => DISTRICTS[d].name, SIDE, sideClosed: (q) => sideClosed(q), chap: () => chap(),
  regs: () => regs, arcReady: (id) => OFF.arcReady(id), arc: (id) => ARCS[id], mastery: (d) => L.districtMastery(S, d),
  rank: () => { const rk = L.rankOf(S.xp), i = RANKS.findIndex((x) => x[1] === rk.name); return { next: rk.next, lo: RANKS[i] ? RANKS[i][0] : 0 }; },
  openModal: (h) => openModal(h), closeModal: () => closeModal(), ord: (id) => ord(id),
  focusOrder: (text) => { if (!S.orders) return; const o = { id: 'focus', text, need: 1, have: 0, done: false }, k = S.orders.list.findIndex((x) => x.id === 'focus'); if (k >= 0) S.orders.list[k] = o; else S.orders.list[Math.min(2, S.orders.list.length - 1)] = o; ordersHud(); } });
// the story so far: a short film of any quest up to where you are (recap.js)
const RECAP = installRecap({ S, esc: (x) => esc(x), saveS: () => saveS(), sideClosed: (q) => sideClosed(q), sideQ: (id) => sideQ(id), chap: () => chap(),
  who: (id) => id === '@you' ? { name: 'You' } : (TEMP[id] || CAST[id] || NPCS.find((n) => n.id === id) || { name: '' }), districtName: (d) => DISTRICTS[d].name,
  placeOf: (at, d) => { if (!W || W.did !== d || inside) return null; const l = W.lots.find((x) => (x.name || '').indexOf(at) >= 0) || W.lots.find((x) => x.kind === String(at).toLowerCase()); return l ? doorSpot(l) : null; },
  cineFocus: (x, y, z) => cineFocus(x, y, z), cineRelease: () => cineRelease(), pause: (on) => { paused = !!on; }, paused: () => paused,
  drawPortrait: (cv, id) => { const lk = portraitLook(id), g = cv.getContext('2d'); g.imageSmoothingEnabled = false; g.fillStyle = '#0f172a'; g.fillRect(0, 0, cv.width, cv.height); if (!lk || lk.cat) return false; const c = portraitOf(lk); if (!c) return null; /* the worker is still painting it: ask again */ const ps = 4.2; g.setTransform(cv.width / 96, 0, 0, cv.width / 96, 0, 0); g.drawImage(c, 50 - FOX * ps, 40 + 38.6 * ps - FOY * ps, FSW * ps, FSH * ps); g.setTransform(1, 0, 0, 1, 0, 0); return true; },
  music: (on) => { if (S.sound) music.volume(S.cfg.music * (on ? .5 : 1)); } });
const PACE = installPacing({ S, NPCS, saveS: () => saveS(), did: () => W.did, free: () => streetFree(true), // a call waiting to be taken doesn't hold up a breather
  partner: () => VAR.partner(), sayAs: (...a) => sayAs(...a), dialogue: (...a) => dialogue(...a), mood: (n) => OFF.mood(n), radio: (a, b) => radio(a, b), objectiveFlash: () => objectiveFlash(),
  lessonOfFact: (fid) => { const f = L.factById(fid); return f ? f.les : null; }, districtLessons: () => DISTRICTS[W.did].lessons, activeQ: () => activeQ(), stepTarget: () => stepTarget(), regs: () => regs, sideQ: (id) => sideQ(id), sideClosed: (q) => sideClosed(q), districtName: (d) => DISTRICTS[d].name, get LF() { learnFlowInit(); return LF; }, factsHere: () => L.factProgress(S, DISTRICTS[W.did].lessons).done });
// one clear path: the chapter, the districts and the exam in order, with the other progress screens underneath (path.js)
// a practice exam in the real test's format, with the readiness meter's prediction checked against your score (Step F)
const PEX = installPractice({ S, esc: (x) => esc(x), stagedRun: (k, c) => stagedRun(k, c), allFactIds: () => L.allFactIds(), drawIds: (n) => L.drawIds(n), examQsSingle: (ids) => L.examQsSingle(ids),
  saveS: () => saveS(), stat: (k) => stat(k), award: (n, w) => award(n, w), openModal: (h) => openModal(h), closeModal: () => closeModal() });
const PATH = installPath({ S, esc, DISTRICTS, readiness: () => L.readiness(S), practiceCard: () => PEX.card(), practice: () => PEX.start(), TERM: CAL.TERM, day: () => CAL.day(), did: () => W.did, factProgress: (ls) => L.factProgress(S, ls), rankOf: (x) => L.rankOf(x), hint: () => PACE.hint(), get trophyCount() { return TROPHIES.length; },
  openModal: (h) => openModal(h), closeModal: () => closeModal(), exam: () => chapterExam(),
  open: { rec: () => REW.panel(), season: () => POL.seasonPanel(), stand: () => ACAD.standing(), troph: () => trophyRoom(() => PATH.panel()), coll: () => EVT.collections(), cal: () => CAL.panel() } });
// the chapter's subjects as inner voices in scenes (subjects.js)
const SUBJ = installSubjects({ S, sayAs: (...a) => sayAs(...a), lessonName: (l) => L.lessonName(l) });
const FLARES = installFlares({ beep: (...a) => beep(...a), buzz: (k) => PREM.buzz(k), hitPause: (ms) => hitPause(ms) });
const FLASHL = installFlashlight({ esc, beep: (...a) => beep(...a), buzz: (k) => PREM.buzz(k) });
const SB = installSchedBook({ S, esc, toast: (m) => toast(m), beep: (...a) => beep(...a), buzz: (k) => PREM.buzz(k), award: (n, w) => award(n, w), befriend: (id) => { S.npc = S.npc || {}; S.npc[id] = (S.npc[id] || 0) + 1; }, inside: () => !!inside, W: () => W, P: () => P, regs: () => regs, hour: () => hourNow(),
  busy: () => !!scene || paused || storyBusy || CUT || !!(call && call.accepted) || !!(P.path && P.path.length), lock: (on) => { STAKE = on; if (on) P.path = []; document.body.classList.toggle('stakeOn', !!on); let v = document.querySelector('.stakeVig'); if (on && !v) { v = document.createElement('div'); v.className = 'stakeVig'; v.innerHTML = '<b>STAKEOUT</b><span>Watching the corner</span>'; document.body.appendChild(v); requestAnimationFrame(() => v.classList.add('in')); } else if (!on && v) { v.classList.remove('in'); setTimeout(() => v.remove(), 400); } }, advance: (m) => { clock += m; }, say: (t) => toast('👀 ' + t), lead: (t, x, y) => { CASE.note('Stakeout near ' + nearName(x, y) + ': ' + t + '.'); award(10, 'patient eyes'); (S.followCalls = S.followCalls || []).push({ did: W.did, sh: MEM.shiftNo + 1, t, x: Math.round(x), y: Math.round(y) }); /* what you saw comes back (balancing pass 6) */ (S.stakeSeen = S.stakeSeen || []).push({ did: W.did, t }); if (S.stakeSeen.length > 8) S.stakeSeen.shift(); } });
let STAKE = false;
const LFL = installLeftFlares({ S, net: () => net, W: () => W, P: () => P, saveS: () => saveS(), toast: (m) => toast(m), award: (n, w) => award(n, w), stat: (k) => stat(k), inside: () => !!inside, shiftNo: () => MEM.shiftNo, mockOff: () => /[?&]mock\b/.test(location.search) && !/[?&]flares\b/.test(location.search),
  roadNear: (u) => { for (let k = 0, i0 = Math.floor(u * N * N); k < N * N; k += 7) { const i = (i0 + k) % (N * N), x = i % N, y = Math.floor(i / N); if (x > 3 && y > 3 && x < N - 4 && y < N - 4 && W.at(x, y) === T.ROAD) return [x, y, nearName(x, y)]; } return null; } });
const VDIR = installVarietyDirector({ S, shiftNo: () => MEM.shiftNo, night: () => isNight(hourNow()), saveS: () => saveS(), chance: () => (CALM || (/[?&]mock\b/.test(location.search) && !/[?&]vdir\b/.test(location.search)) ? 0 : .3) });
// How to Play (owner's call, 2026-11-29): every mechanic explained, with videos; "Try it" opens the real thing in practice
const TRY = { stop: () => STOPC.open({ tag: 'Florida tag GHT-418', who: 'Dale Mercer' }, rnd(['clean', 'suspended', 'nervous']), () => {}), flares: () => FLARES.open({ demo: !(S.seenDemo || {}).flares }, () => {}), tdir: () => TDIR.open({ demo: !(S.seenDemo || {}).tdir }, () => {}), flash: () => FLASHL.business(() => {}), cuffs: () => cuffGame(() => {}), foot: () => FOOT.open({ wet: !!(FX.rain || FX.storm) }, () => {}), perim: () => { if (!PERIM.open({ x: P.x, y: P.y, dir: [1, 0] }, () => {})) toast('Step out onto the street first.'); }, photos: () => PHOTOS.open({}, () => {}), seat: () => DSEAT.open(), deesc: () => DE.start({ deesc: DE.ENCOUNTERS[0].id, title: DE.ENCOUNTERS[0].title }, () => {}) };
// balancing pass 13: the first time you meet a hands-on mechanic in play, a chip offers its ten-second video
function firstLook(k) { if (/[?&]mock\b/.test(location.search)) return; S.seenHow = S.seenHow || {}; if (S.seenHow[k]) return; S.seenHow[k] = 1; saveS(); setTimeout(() => ackChip('How this works (video)', () => HOWTO.open(null, k)), 1200); }
const HOWTO = installHowTo({ S, esc, openModal: (h) => openModal(h), closeModal: () => closeModal(), beep: () => beep(720, .03, 'triangle', .02), stat: (k) => stat(k), tryIt: (k, check) => { if (check) return !!TRY[k]; if (TRY[k]) { stat('howtoTry'); TRY[k](); } } });
let PARKT = 0; const NUDGES = installNudges({ S, toast: (m) => toast(m), saveS: () => saveS(), stat: (k) => stat(k), ready: () => !CALM && streetFree(true) && !CUT && !document.querySelector(MINIG) && !/[?&]mock\b/.test(location.search), parked: () => PARKT, onWay: () => !!(call && call.accepted && !call.premH) });
const TOP = installTopics({ S, esc, NPCS, beep: (...a) => beep(...a), buzz: (k) => PREM.buzz(k), W: () => W, shiftNo: () => MEM.shiftNo, saveS: () => saveS(), toast: (m) => toast(m), stat: (k) => stat(k), lead: (label, line) => { CASE.note('Asked around about ' + label.toLowerCase() + ': "' + line + '"'); award(8, 'a lead from asking around'); } });
const CT = installCarTalk({ S, esc, saveS: () => saveS(), ptTrust: (k, d) => { S.pmem = S.pmem || {}; const m = (S.pmem[k] = S.pmem[k] || { t: 60, log: [] }); m.t = Math.max(0, Math.min(100, m.t + d)); }, beep: (...a) => beep(...a), stat: (k) => stat(k), partner: () => { if (/[?&]mock\b/.test(location.search) && !/[?&]ctalk\b/.test(location.search)) return null; const v = VAR.partner(); if (!v) return null; return { k: v.k, short: v.p && v.p.name ? v.p.name.split(' ').pop() : 'Castillo' }; }, inCar: () => !!P.inCar, inside: () => !!inside, onCall: () => !!(call && call.accepted) || !!scene || !!PUR, free: () => streetFree(true) && !CUT,
  stopped: () => P.inCar && !(P.path && P.path.length) && Math.abs(P.vel || 0) < .2, nearLot: () => { if (!W) return null; let b = null, bd = 6; W.lots.forEach((l) => { if (!l.door || !l.name) return; const d = Math.hypot(l.door[0] - P.x, l.door[1] - P.y); if (d < bd) { bd = d; b = l; } }); return b; }, heard: () => award(10, 'heard the whole story') });
const CREV = installCaseReview({ esc, net: () => net, uid: () => myUid, award: (n, w) => award(n, w), stat: (k) => stat(k), beep: (...a) => beep(...a), buzz: (k) => PREM.buzz(k), ptAdd: (u, n) => { try { COOP.ptAdd(u, n); } catch (e) {} } });
const PERIM = installPerimeter({ esc, beep: (...a) => beep(...a), buzz: (k) => PREM.buzz(k), W: () => W, N: () => N, base: () => { const m = $('mini'); return m && m.base; } });
const FOOT = installFootChase({ esc, beep: (...a) => beep(...a), buzz: (k) => PREM.buzz(k), radio: (w, m) => radio(w, m) });
const AAR = installAAR({ esc, beep: (...a) => beep(...a) });
let LASTAAR = null;
const TDIR = installTrafficDir({ esc, beep: (...a) => beep(...a), buzz: (k) => PREM.buzz(k) });
const PHOTOS = installPhotos({ esc, beep: (...a) => beep(...a), buzz: (k) => PREM.buzz(k) });
const STOPC = installStopConsole({ esc, beep: (...a) => beep(...a), buzz: (k) => PREM.buzz(k), hitPause: (ms) => hitPause(ms) });
// procedure as music (interaction rec 67, Tetris Effect): every by-the-book step climbs one note of a major scale, a
// workable one holds, a mistake drops to a low minor note; a clean run ends on the resolving chord. Reads the steps;
// feeds the score. Cheap: two oscillators a step.
let PNOTE = 0; const PSCALE = [523, 587, 659, 784, 880, 1047, 1175];
function procNote(pts, clean) { if (pts === -1) { if (clean) [523, 659, 784, 1047].forEach((f, k) => beep(f, .5, 'triangle', .035, k * .05)); PNOTE = 0; return; } if (pts === 2) { beep(PSCALE[Math.min(PNOTE, PSCALE.length - 1)], .18, 'triangle', .04); PNOTE++; } else if (pts === 1) beep(PSCALE[Math.max(0, PNOTE - 1)], .14, 'sine', .03); else { beep(233, .25, 'sawtooth', .02); PNOTE = 0; } }
const OPSM = installOps({ flash: !/[?&]mock\b/.test(location.search) || /[?&]flash\b/.test(location.search) ? (k, done) => { const dn = (r) => { firstLook('flash'); done(r); }; return k === 'car' ? FLASHL.car(dn) : FLASHL.business(dn); } : null, /* test runs opt in with &flash */ note: (p, c) => procNote(p, c), stopConsole: (v, vid, done) => STOPC.open(v, vid, (r) => { firstLook('stop'); done(r); }), dialogue: (...a) => dialogue(...a), debrief: (...a) => POL.debrief(...a), closeModal: () => closeModal(), award: (...a) => award(...a), stat: (...a) => stat(...a), radio: (...a) => radio(...a), cs: () => S.cs, sayAs: (...a) => sayAs(...a), leave: () => leaveDefault(),
  pickFact: (les) => { const ok = les.filter((l) => W.D.lessons.indexOf(l) >= 0); return L.pickFacts(S, [ok.length ? rnd(ok) : L.weakest(S, W.did)], 1)[0]; } });
if (S.cfg && S.cfg.dlgAuto == null) S.cfg.dlgAuto = 'short'; if (S.cfg && S.cfg.dlgFlow == null) S.cfg.dlgFlow = true;
const PH = installPhoneHud({ toast: (m) => toast(m) });
const POL = installPolish({ S, shake: (a, d) => shake(a, d), buzz: (k) => PREM.buzz(k), tick: (k) => beep(1300 + k * 40, .025, 'triangle', .01), gossip: () => gossipLine(), storyNpc: () => { const st = chStep(); return st && st.npc; }, sessLines: () => PREM.sessLines(), NPCS, CHAPTERS, LANDMARKS, esc: (x) => esc(x), $: (id) => $(id), fe: () => fe(), openModal: (h) => openModal(h), closeModal: () => closeModal(), stat: (...a) => stat(...a), saveS: () => saveS(), award: (...a) => award(...a), banner: (...a) => banner(...a), toast: (m) => toast(m), beep: (...a) => beep(...a),
  sting: (k) => { if (S.sound) music.sting(k); }, setMood: (m) => { POLMOOD = m; }, get W() { return W; }, get P() { return P; }, get regs() { return regs; }, get peds() { return peds; }, get inside() { return inside; }, get LORE() { return LORE; },
  cine: () => document.body.classList.contains('cine'), paused: () => paused || !!scene, pause: (on) => { paused = on; }, hour: () => hourNow(), homeOf: (n) => NPC_AT[n.id] || n.home, moveReg: (r, lot) => moveReg(r, lot), faceTo: (r) => { r.face = P.x < r.x ? -1 : 1; },
  iso: (x, y) => iso(x, y), duck: (on) => { if (S.sound) music.volume(S.cfg.music * (on ? .35 : 1)); }, move: (dx, dy) => goTo(P.x + dx * 1.6, P.y + dy * 1.6), use: () => { if (!paused && !scene) tapAtWorld(P.x, P.y); }, journal: () => journal(),
  dname: (d) => DISTRICTS[d].name, activeQ: () => activeQ(), loreDist: (n) => LORE_DIST[n], sideQ: (id) => sideQ(id), placeIcon: (n) => { for (const D of DISTRICTS) { const f = (x) => Array.isArray(x) && x[1] === n ? x : x && x.strip ? x.strip.map(f).find(Boolean) : null; const hit = D.lots.map(f).find(Boolean); if (hit) return (LANDMARKS[hit[0]] || {}).icon || '📍'; } return '📍'; },
  loreHint: (w) => loreHint(w), wxBark: () => EP.wxBark(), ready: () => S.seenCine && !EP.busy && !looting && !loreBusy && !storyBusy && !ATTRACT && $('start').hidden && $('modal').hidden && fe().hidden && $('dlg').hidden && !LOREPOPS.length, hud: () => hud(), refreshLook: () => { refreshGear(); hud(); } });
const loreHint = (w) => w === 'start' ? '' : /^d\d$/.test(w) ? 'Opens with ' + DISTRICTS[+w[1]].name + '.' : w.slice(0, 2) === 'ch' ? 'Keep going with the main story.' : w.slice(0, 5) === 'side:' ? 'Close a side case in ' + ((sideQ(w.slice(5)) && DISTRICTS[sideQ(w.slice(5)).d].name) || 'the city') + '.' : w.slice(0, 6) === 'visit:' ? 'Explore ' + (LORE_DIST[w.slice(6)] || 'the city') + '.' : w.slice(0, 5) === 'note:' ? 'Something written somewhere in ' + DISTRICTS[+w.slice(5)].name + '. Look for a small glint by a doorway.' : w.slice(0, 7) === 'friend:' ? (() => { const n = NPCS.find((x) => x.id === w.slice(7)); return n ? 'Become friends with ' + (S.npc && S.npc[n.id] ? n.name : 'someone') + ' in ' + DISTRICTS[n.d].name + '.' : ''; })() : '';
const CASE = installCasefile({ S, esc: (x) => esc(x), $: (id) => $(id), nameOf: (id) => (CAST[id] || NPCS.find((n) => n.id === id) || NPCS2.find((n) => n.id === id) || { name: id }).name, get QITEMS() { return QITEMS; }, openModal: (h) => openModal(h), closeModal: () => closeModal(), stat: (...a) => stat(...a), saveS: () => saveS(), award: (...a) => award(...a), toast: (m) => toast(m), beep: (...a) => beep(...a), net: () => net, squadCode: () => (S.squad && S.squad.code) || null, myUid: () => myUid, buzz: (k) => PREM.buzz(k) });
setInterval(() => { try { CASE.boardSync(); } catch (e) {} }, 4000); /* the squad board follows your squad (casefile.js) */
// officer builds: skills, gear and how you handle calls add up to a style that changes how calls play (Step D)
const BLD = installBuilds({ S, gp: (k) => gp(k), wayLvl: (k) => wayLvl(k), saveS: () => saveS(), banner: (a, b, c) => banner(a, b, c), toast: (t) => toast(t), note: (t) => CASE.note(t), mark: (t) => (rememberNow ? rememberNow(t) : toast(t)) });
setInterval(() => { if (!W) return; beatGuard(); if (CERTX) CERTX.check(); /* a medal can land while a pop-up is open */ if (!paused) BLD.check(); LAS.tick(); FAIL.tick(); LD.tick(); CB.check(); if (!streetFree()) QUIET_T = Date.now(); else if (!CALM && Date.now() - AMBT > 120000 && quietFor() > 20000 && (SEA.tick() || STAGE.tick() || TEACH.tick())) AMBT = Date.now(); }, 4000); // they wait for a real lull, never the instant a card closes
// one evening between shifts, and who it goes to (Step D)
const DINNER = { walsh: 'Twenty years and this is still the best pie in the county. Don\'t tell my wife.', park: 'Can I ask you something? Do you ever feel like you\'re faking it? ...Okay. Me neither.', castillo: 'You did fine today. Don\'t make it weird.' };
const OT = installOffTime({ S, esc: (x) => esc(x), saveS: () => saveS(), openModal: (h) => openModal(h), closeModal: () => closeModal(), dialogue: (l, d) => dialogue(l, d), toast: (t) => toast(t), radio: (w, m) => radio(w, m), later: (f, ms) => setTimeout(f, ms),
  shiftNo: () => MEM.shiftNo, weakLesson: () => L.weakest(S, W.did), facts: (ls, n) => L.pickFacts(S, ls, n), pmem: (k) => { S.pmem = S.pmem || {}; return (S.pmem[k] = S.pmem[k] || { t: 60, log: [] }); },
  npc: (id) => { const n = NPCS.concat(NPCS2).find((x) => x.id === id); return n ? { id: n.id, name: n.name } : null; },
  partner: () => { const p = VAR.partner(); if (!p || !p.k || !DINNER[p.k]) return null; return { k: p.k, id: p.id, name: (p.p && p.p.name ? p.p.name : 'Castillo').replace(/^(Ofc\.|Sgt\.) /, ''), line: DINNER[p.k] }; },
  tipNear: () => { try { const o = newObserve(); observes.push(o); o.seen = true; PINGS.push({ x: o.x, y: o.y, t: performance.now(), c: '#a855f7' }); } catch (e) {} } });
// sergeant mode: late in a career, run the board for a night (Step D)
const SGT = installSergeant({ S, esc: (x) => esc(x), saveS: () => saveS(), openModal: (h) => openModal(h), closeModal: () => closeModal(), dialogue: (l, d) => dialogue(l, d), toast: (t) => toast(t), radio: (w, m) => radio(w, m),
  rankLvl: () => rankLvl(), shiftNo: () => MEM.shiftNo, lessons: () => W.D.lessons, calls: (les) => VO_CALLS[les], facts: (ls, n) => L.pickFacts(S, ls, n), award: (n, w) => award(n, w), blockTrust: (n) => blockTrust(n),
  pmem: (k) => { S.pmem = S.pmem || {}; return (S.pmem[k] = S.pmem[k] || { t: 60, log: [] }); }, journal: (t) => WL.add('call', t, t) });
// certifications from driving-course golds (Step D)
const CERT = CERTX = installCerts({ S, esc: (x) => esc(x), saveS: () => saveS(), banner: (a, b, c) => banner(a, b, c), journal: (t) => WL.add('call', t, t), refresh: () => { refreshGear(); abilitiesInit(); } });
// a career path for every unit (Step D)
const CAR = installCareers({ S, esc: (x) => esc(x), saveS: () => saveS(), banner: (a, b, c) => banner(a, b, c), journal: (t) => WL.add('call', t, t), unitName: (u) => unitOf(u).name,
  give: (id, why) => { const it = itemById(id); if (!it) return; S.items = S.items || {}; S.items[id] = (S.items[id] || 0) + 1; saveS(); setTimeout(() => toast(it.icon + ' ' + why + ' ' + it.name + '. It\'s in your locker.'), 2500); } });
// endings that pull you forward (Step E): the shift report ends on what's really waiting next shift
const placeName = (r) => (r.lot && (r.lot.name || (LANDMARKS[r.lot.kind] || {}).name)) || 'the corner';
// Lassiter in person (Step F): his own scenes on your beat, the same face in every district
let STREET_T0 = Date.now();
const LAS = installLassiter({ S, rival: VTALE && VTALE.RIVAL, steps: (d) => CHAPTERS[d].steps.length, alive: (r) => regs.includes(r), free: () => streetFree(), onStreetFor: () => Date.now() - STREET_T0, shiftNo: () => MEM.shiftNo, saveS: () => saveS(),
  place: (n) => { if (!W) return null; const ls = W.lots.filter((l) => l.door && Math.hypot(l.door[0] - P.x, l.door[1] - P.y) > 5).sort((a, b) => Math.hypot(a.door[0] - P.x, a.door[1] - P.y) - Math.hypot(b.door[0] - P.x, b.door[1] - P.y)).slice(0, 4); if (!ls.length) return null; const k = regs.length; putOutside(n, ls[(Math.random() * ls.length) | 0]); const r = regs[k]; if (!r) return null; const o = regO(r); o.wave = false; folkWarm(o, r._key);
    if (n.las !== 'photo' && !n.nocar) { const rx = Math.floor(r.x), ry = Math.floor(r.y); let best = null; for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) { const x = rx + dx, y = ry + dy, tt = W.at(x, y), d = Math.abs(dx) + Math.abs(dy); if (d < 1 || (tt !== T.ROAD && tt !== T.LOT) || W.blocked.has(y * N + x) || regs.some((q) => Math.floor(q.x) === x && Math.floor(q.y) === y)) continue; const sc = d + (tt === T.ROAD ? 0 : .5); if (!best || sc < best.sc) best = { x, y, sc, dir: W.at(x + 1, y) === tt && W.at(x - 1, y) === tt ? 0 : 1 }; }
      if (best) { r.car = { x: best.x + .5, y: best.y + .5, dir: best.dir }; W.blocked.add(best.y * N + best.x); } } // his gray sedan, parked legally, engine running
    return r; },
  drop: (r) => { W.blocked.delete(Math.floor(r.y) * N + Math.floor(r.x)); if (r.car) W.blocked.delete(Math.floor(r.car.y) * N + Math.floor(r.car.x)); regs = regs.filter((x) => x !== r); },
  where: (r) => placeName(r), radio: (w, m) => radio(w, m), ping: (r) => { PINGS.push({ x: r.x, y: r.y, t: performance.now(), c: '#e5e7eb' }); r.waveT = performance.now() + 9000; },
  dialogue: (l, d, o) => { LASTCHOICE = null; dialogue(l, d, o); }, lastChoice: () => LASTCHOICE, note: (t) => CASE.note(t), pmem: (k) => { S.pmem = S.pmem || {}; return (S.pmem[k] = S.pmem[k] || { t: 60, log: [] }); },
  later: (f, ms) => setTimeout(f, ms), award: (n, w) => award(n, w), stat: (k) => stat(k) });
// failure opens a scene (Step F): a missed decision can come back as a partner's offer, a complaint or a camera review
const FAIL = installFailure({ S, shiftNo: () => MEM.shiftNo, saveS: () => saveS(), free: () => streetFree(), onStreetFor: () => Date.now() - STREET_T0, did: () => W.did,
  partner: () => VAR.partner(), partnerById: (k) => { const p = VAR.partner(); return p && p.k === k ? { k, id: p.id, name: (p.p && p.p.name) || 'Sgt. Castillo' } : null; },
  dialogue: (l, d, o) => dialogue(l, d, o), note: (t) => CASE.note(t), award: (n, w) => award(n, w), stat: (k) => stat(k), pmem: (k) => { S.pmem = S.pmem || {}; return (S.pmem[k] = S.pmem[k] || { t: 60, log: [] }); } });
// lives outside the job (Step F): a partner's day that changes the shift, and a regular's day you hear about
const LD = installLifeday({ S, tone: (id, sayId, extra, lines, more) => toneReply(NPCS.find((x) => x.id === id) || (regs.find((r) => r.n.id === id) || {}).n || { id, name: '' }, sayId, 'event', { lines, more, extra }), shiftNo: () => MEM.shiftNo, saveS: () => saveS(), overtime: () => (S.stat || {}).overtime || 0, partner: () => VAR.partner(), ptName: (pt) => ptnName(pt), radio: (w, m) => radio(w, m), later: (f, ms) => setTimeout(f, ms),
  free: () => streetFree(), dialogue: (l, d, o) => dialogue(l, d, o), stat: (k) => stat(k), esc: (x) => esc(x), award: (n, w) => award(n, w), pmem: (k) => { S.pmem = S.pmem || {}; return (S.pmem[k] = S.pmem[k] || { t: 60, log: [] }); } });
// each one a real person (Step F): what the people at the center want, their flaw, their secret and their arc
const CB = installCastbook({ S, saveS: () => saveS(), toast: (m) => toast(m) });
// the last facts, staged (Step F): court cases, definitions and numbers taught in short scenes between calls
const STAGE = installStage({ S, L, decisionsFor: (t) => VAR.decisionsFor(t), lessons: () => (S.unlocked || [0]).flatMap((d) => DISTRICTS[d].lessons), free: () => streetFree(), onStreetFor: () => Date.now() - STREET_T0,
  saveS: () => saveS(), dialogue: (l, d, o) => dialogue(l, d, o), stat: (k) => stat(k), sayAs: (id, c) => sayAs(id, c), partner: () => VAR.partner() });
// teach it back (Step F): late in the game, a newer cadet asks how you do something, and you explain it your way
const TEACH = installTeach({ S, esc: (x) => esc(x), free: () => streetFree(), onStreetFor: () => Date.now() - STREET_T0, saveS: () => saveS(), dialogue: (l, d, o) => dialogue(l, d, o), stat: (k) => stat(k), sayAs: (id, c) => sayAs(id, c),
  award: (n, w) => award(n, w), toast: (m) => toast(m), openModal: (h) => openModal(h), closeModal: () => closeModal(), creditFacts: (re) => L.allFacts().filter((f) => re.test(f.text)).forEach((f) => L.record(S, { id: 'T' + f.id, fid: f.id, les: f.les }, true)) });
// seasons with a story (Step E): the real calendar's chapter, with its calls, its music and its three beats
const SEA = installSeasons({ S, L, free: () => streetFree(), shiftCalls: () => SS.calls, onStreetFor: () => Date.now() - STREET_T0, saveS: () => saveS(), dialogue: (l, d, o) => dialogue(l, d, o), stat: (k) => stat(k), sayAs: (id, c) => sayAs(id, c),
  partner: () => VAR.partner(), award: (n, w) => award(n, w), banner: (...a) => banner(...a), get music() { return music; } });
// a city you can hear (Step F): traffic, rain, wind, crowds, water, birds at dawn and radio static, all synthesized, under the music
const CS = installCitySound({ S, audio: () => audio(), state: () => { const px = P ? P.x : 0, py = P ? P.y : 0, near = (o, r) => Math.abs(o.x - px) < r && Math.abs(o.y - py) < r; let cars = 0, close = 0, peds0 = 0; for (const c of traffic) { if (near(c, 9)) { cars++; if (near(c, 2.6) && Math.abs(c.v || c.sp || 1) > .2) close++; } } for (const p of peds) if (near(p, 6)) peds0++;
  return { hour: hourNow(), inside: !!inside, rain: !!FX.rain, storm: !!FX.storm, cars, near: close, peds: peds0, inCar: !!(P && P.inCar), water: !inside && !!(AMB.water && AMB.water.some((w) => Math.abs(w[0] - px) < 5 && Math.abs(w[1] - py) < 5)) }; } });
// a main character's phrase when they enter a scene (once a minute at most each)
const MOTIF_T = {}; function charMotif(id) { const pt = VAR.partner(), key = id === 'castillo' || id === 'lassiter' || id === 'walsh' || id === 'park' ? id : pt && id === pt.id ? pt.k : null; if (!key || !S.sound || performance.now() - (MOTIF_T[key] || -1e9) < 60000) return; if (music.motif && music.motif(key)) MOTIF_T[key] = performance.now(); }
const quietFor = () => Date.now() - QUIET_T; // how long the street has been quiet: no dialogue, card or call in the way
let AMBT = 0; // the scenes that find you between calls (staged facts, teach it back, the season's beats) take turns: one at most every two minutes
const HK = installHooks({ S, esc: (x) => esc(x), saveS: () => saveS(), las: () => LAS.hook(), fail: () => FAIL.hook(), shiftNo: () => MEM.shiftNo, activeQ: () => (W ? activeQ() : null), later: (f, ms) => setTimeout(f, ms),
  newFace: () => { const r = regs.find((x) => !x.n.cat && !(S.npc || {})[x.n.id]); return r ? { id: r.n.id, name: r.n.name, where: placeName(r) } : null; },
  faceCalls: (id) => { const r = regs.find((x) => x.n.id === id); if (!r) return; PINGS.push({ x: r.x, y: r.y, t: performance.now(), c: '#f5c542' }); r.waveT = performance.now() + 9000; radio('Dispatch', r.n.name + ' called the desk asking for you. They\'re at ' + placeName(r) + '.'); } });
// Shift Rotation mode (Step E): a short, hard, scored shift from the title screen, after graduating
const NR = installNightRun({ S, share: (o) => share(o), esc: (x) => esc(x), saveS: () => saveS(), banner: (a, b, c) => banner(a, b, c), travel: (d, then) => travel(d, then), did: () => W.did, dname: (d) => DISTRICTS[d].name, setClock: (m) => { clock = m; },
  weather: (k) => { FX.rain = k === 'rain' || k === 'storm'; FX.storm = k === 'storm'; FX.fog = k === 'fog'; if (k === 'storm') FX.wind = Math.max(FX.wind || 0, .8); } });
const COURT = installCourt({ S, caseQ: () => caseQ(), partnerNote: (k) => { if (PART.remember(null, null, { court: k })) ptnHud(true); }, toast: (m) => toast(m), walked: (p) => MEM.walked(p), lessonQ: (les) => { const f = L.fact(S, les); return f ? f.id : null; }, blockAt: (x, y, n) => { if (x == null || !W) return; const bx = Math.floor((x - 2) / 11), by = Math.floor((y - 2) / 11), d = ((S.btrust = S.btrust || {})[W.did] = S.btrust[W.did] || {}), k = bx + ',' + by, was = d[k] || 0; if (bx < 0 || by < 0 || bx > 12 || by > 12) return; d[k] = Math.max(-10, Math.min(10, was + n)); REC.moved(W.did, k, was, d[k]); }, did: () => W && W.did, watch: (w) => WL.court(w), shift: () => MEM.shiftNo, saveS: () => saveS(), free: () => streetFree(), sayAs: (...a) => sayAs(...a), factQ: (id) => L.factQ(id), dialogue: (...a) => dialogue(...a), trust: (d, n) => { S.trust[d] = Math.max(0, Math.min(100, (S.trust[d] == null ? 50 : S.trust[d]) + n)); }, award: (...a) => award(...a), stat: (...a) => stat(...a), debrief: (o) => POL.debrief(Object.assign({ prio: 2, resp: 0, wrap: 'case', role: 'Witness for the State', xp: 0 }, o), () => closeModal()) });
// radio discipline (natural-speech rec 84): when something is brewing on your call, the background traffic goes quiet
function brewing() { const c = call; return !!(c && (c.prio === 1 || c.pursuit || (c.accepted && Math.hypot(c.x - P.x, c.y - P.y) < 6))) || !!(typeof DE !== 'undefined' && DE && DE.isOpen && DE.isOpen()); }
const EP = installEpic({ S, brewing, gradCine: (line, done) => { const m = gradItems(), pick = m.filter((x) => x[0] !== '📻').slice(0, 2); if (m[0] && m[0][0] === '📻') pick.unshift(m[0]); SC.graduation({ cs: S.cs, line, reel: pick.slice(0, 3).map(([i, x]) => [i, /[.!]$/.test(x) ? x : x + '.']) }, done); }, watch: (t, w) => WL.scene(t, w), caseFile: () => CASE.open(), memNote: (k, o) => MEM.note(k, o), threads: () => MEM.threads().concat(REPS.threads()).concat(COURT.threads()), comfort: () => PREM, NPCS, esc: (x) => esc(x), $: (id) => $(id), fe: () => fe(), openModal: (h) => openModal(h), closeModal: () => closeModal(), stat: (...a) => stat(...a), st: (k) => st(k), statOnce: (k) => { if (!st(k)) stat(k); }, saveS: () => saveS(), award: (...a) => award(...a), banner: (...a) => banner(...a), toast: (m) => toast(m), beep: (...a) => beep(...a),
  creditsMusic: () => cuePlay('credits_cue'), sting: (k) => { if (S.sound) music.sting(k); }, setMood: (m) => { POLMOOD = m; }, get W() { return W; }, get P() { return P; }, get inside() { return inside; }, get LORE() { return LORE; }, get cam() { return cam; }, get studio() { return STUDIO.name; },
  cine: () => document.body.classList.contains('cine'), pause: (on) => { paused = on; }, hour: () => hourNow(), iso: (x, y) => iso(x, y), dname: (d) => DISTRICTS[d].name, loreDist: (n) => LORE_DIST[n], loreAt: (n) => { const e = LORE.find((x) => x.when === 'visit:' + n); return e ? e.id : null; },
  radio: (w, m) => radio(w, m), chirp: (w) => chirp(w), wx: () => Object.assign({ label: '' }, EVT.WX || {}, { rain: FX.rain, storm: FX.storm, wind: FX.wind || 0, cold: FX.cold, fog: FX.fog || 0 }), sparkle: (x, y, now, c) => sparkle(x, y, now, c),
  dialogue: (l, d, o) => dialogue(l, d, o), week: () => ACAD.week(), weekKey: () => EVT.weekKey ? EVT.weekKey() : '', net: () => net, hasSkill: (id) => hasSk(id), ready: () => !ATTRACT && !looting && !loreBusy && !storyBusy && $('start').hidden && $('modal').hidden && fe().hidden && $('dlg').hidden && !document.querySelector('.lorePop, .tCard') && !paused && !scene });
// training courses and district causes (spend.js): money with real uses
var SPEND = installSpend({ S, esc: (x) => esc(x), $: (id) => $(id), openModal: (h) => openModal(h), closeModal: () => closeModal(), pay: (n, w) => { if ((S.cash || 0) < n) { toast('Not enough cash for ' + w + ' ($' + n + ').'); bad(); return false; } S.cash -= n; FEEL.UI.coin(); hud(); return true; },
  rankLvl: () => rankLvl(), saveS: () => saveS(), perks: () => refreshGear(), stat: (k) => stat(k), sting: (k) => { if (S.sound) music.sting(k); }, banner: (i, t, sub) => banner(i, t, sub), radio: (w, t) => radio(w, t), districts: () => DISTRICTS });
refreshGear();
// rare finds (rarefinds.js): the right place at the right hour
const RF = installRareFinds({ S, mockOff: () => CALM || (/[?&]mock\b/.test(location.search) && !/[?&]rare\b/.test(location.search)), get W() { return W; }, get P() { return P; }, get inside() { return !!inside; }, free: () => streetFree() && !CUT && !scene, hour: () => hourNow(), wet: () => !!(FX.rain || FX.storm), foggy: () => !!FX.fog, shiftNo: () => MEM.shiftNo,
  save: () => saveS(), radio: (w, t) => radio(w, t), dialogue: (q, d, o) => dialogue(q, d, o), stat: (k) => stat(k), award: (n, w) => award(n, w), sting: (k) => { if (S.sound) music.sting(k); }, banner: (i, t, sub) => banner(i, t, sub), cin: CIN });
RF.lore.forEach((e) => { if (!LORE.some((o) => o.id === e.id)) LORE.push(e); });
const TG = installTogether({ S, esc: (x) => esc(x), L, weekKey: weekKeyFn, net: () => net, myUid: () => myUid, squad: () => COMMS.squad, toast: (t) => toast(t), award: (x, w) => award(x, w), saveS: () => saveS(), stagedRun: (k, c) => stagedRun(k, c), openModal: (h) => openModal(h), closeModal: () => closeModal(),
  refresh: () => { if (!$('quick').hidden && COMMS.tab === 's') commsPanel(); }, closePanels: () => { $('quick').hidden = true; } });
const UIS = installUiStage({ S, saveS: () => saveS(), relayout: () => placeOrders(), toast: (t) => toast(t), esc: (x) => esc(x), call: () => call, nextStep: () => PATH.nextStep() });
const ON = installOnboard({ S, CHAPTERS, esc: (x) => esc(x), get P() { return P; }, get W() { return W; }, storyBusy: () => storyBusy, dlgOpen: () => !$('dlg').hidden, call: () => call, forceCall: () => { if (!call) nextCall = Math.min(nextCall, 2); },
  ready: () => !ATTRACT && !looting && !loreBusy && !storyBusy && !scene && !paused && $('start').hidden && $('modal').hidden && fe().hidden && $('dlg').hidden && !EP.busy && !!S.seenCine && !document.querySelector('.lorePop, .tCard'),
  banner: (...a) => banner(...a), award: (...a) => award(...a), beep: (...a) => beep(...a), saveS: () => saveS(), dname: (d) => DISTRICTS[d].name,
  toScreen: (x, y) => { const [ix, iy] = iso(x, y); return [(ix - cam.x) * cam.z + cw / 2, (iy - 20 - cam.y) * cam.z + ch / 2]; } });
const FEEL = installFeel({ S, $: (id) => $(id), buzz: (k) => PREM.buzz(k), audio: () => audio(), beep: (...a) => beep(...a), get P() { return P; }, get W() { return W; }, get regs() { return regs; }, get inside() { return inside; },
  paused: () => paused || !!scene, cine: () => document.body.classList.contains('cine'), wet: () => !!(FX.rain || FX.storm), tall: () => ({ suv: 1.35, van: 1.5, truck: 1.3, armored: 1.55 })[U().ride.kind] || 1, lightsOn: () => !!(call && call.accepted) });
const SAFE = installSafe({ S, esc: (x) => esc(x), $: (id) => $(id), fe: () => fe(), toast: (m) => toast(m), saveS: () => saveS(), stat: (...a) => stat(...a), net: () => net, get W() { return W; }, get P() { return P; }, get inside() { return inside; },
  get version() { return STUDIO.ver; }, activeTitle: () => { const A = W && activeQ(); return A ? A.title + ': ' + (A.step && A.step.goal) : null; }, reconnect: () => {} });
const NG = installNGPlus({ S, esc: (x) => esc(x), $: (id) => $(id), fe: () => fe(), banner: (...a) => banner(...a), stat: (...a) => stat(...a), saveS: () => saveS(), snapshot: () => SAFE.snapshot(true), reload: () => location.reload() });
if (S.fto) L.setHard(true);
function moveReg(r, lot) { W.blocked.delete(Math.floor(r.y) * N + Math.floor(r.x)); regs = regs.filter((x) => x !== r); putOutside(r.n, lot); }
function tapAtWorld(x, y) { const [ix, iy] = iso(x, y), rc = cv.getBoundingClientRect(); tap(rc.left + rc.width / 2 + (ix - cam.x) * cam.z, rc.top + rc.height / 2 + (iy - 20 - cam.y) * cam.z); }
// the Rec Room: multiplayer mini games (see minigames.js)
// the Rec Room loads when it's first needed (PLAN100 item 86): its 47 KB stay off the first load; online, it loads when
// the district's room list is watched, offline when you open it
let MGM = null, MGP = null; const mgLoad = () => MGP || (MGP = import('./minigames.js').then((m) => (MGM = m.createMiniGames(MG_DEP))));
const MG = { open: (...a) => mgLoad().then((m) => m.open(...a)), watch: (did) => { if (MGM) MGM.watch(did); else if (net) mgLoad().then((m) => m.watch(did)); }, close: (...a) => (MGM ? MGM.close(...a) : undefined), get busy() { return !!(MGM && MGM.busy); } };
const MG_DEP = ({ get net() { return net; }, now: () => N0(), esc: (x) => esc(x), S, L, PHON: PHONETIC, beep: (...a) => { if (S.sound) beep(...a); }, toast: (m) => toast(m), saveS: () => saveS(),
  award: (n, why) => award(n, why), stat: (k) => stat(k), cs: () => S.cs, icon: () => U().icon, did: () => W.did, dname: () => W.D.name, lessons: () => W.D.lessons,
  pause: (on) => { paused = on; if (on) { P.path = []; } if (S.sound) music.start(on ? 'title' : moodNow()); },
  get squadPost() { return net && S.squad ? (m) => { try { net.post(net.sqChatPath(S.squad.code), { c: S.cs, m }); } catch (e) {} } : null; } });
// cars keep right; a car yielding to lights and sirens eases further over to the curb
// following distance: wait for the car ahead in the same lane, and for anyone already in the intersection in front of us
const FW = [[1, 0], [0, 1], [-1, 0], [0, -1]];
// what you see when a driver reacts badly to your lights: a frozen or panicked driver in your way slows you down until
// you go around, and a driver who never heard the siren is the chapter's lesson in the street (a siren is not a shield)
let TRAFT = 0;
function trafficMoment(c) { if (!P.inCar) return; const f = FW[P.dir] || FW[0], rx = c.x - P.x, ry = c.y - P.y, ahead = rx * f[0] + ry * f[1] > 0;
  if (c.temper === 'pull' || !ahead) return; c.blocking = c.temper !== 'deaf'; const now = performance.now(); if (now - TRAFT < 20000) return; TRAFT = now;
  if (c.temper === 'deaf') { toast('That driver never heard you. Windows up, radio on. A siren is not a shield.'); const f2 = L.factList([10]).find((x) => /siren is not a protective shield/i.test(x.text)); if (f2 && (P.vel || 0) < 3.5) L.record(S, { id: 'street:siren', fid: f2.id, les: 10 }, true); }
  else if (c.temper === 'freeze') toast('Driver froze in your lane. Ease around them, slow and wide.');
  else toast('That driver panicked and stopped dead. Give them room, then go around.'); }
function carAhead(c) { const f = FW[c.dir] || FW[0]; for (const o of traffic) { if (o === c) continue; const rx = o.x - c.x, ry = o.y - c.y, along = rx * f[0] + ry * f[1], side = Math.abs(rx * f[1] - ry * f[0]);
  if (along > .2 && along < 1.25 && side < .6 && (o.dir === c.dir || Math.floor(o.x) % 11 <= 1 && Math.floor(o.y) % 11 <= 1)) return true; } return false; }
const DIRF = [[1, .5], [-1, .5], [-1, -.5], [1, -.5]]; // pass 34: the four facings' screen steps, one shared table (a new table per car per frame before)
const LANEO = [0, 0]; function laneOff(c) { const k = .05 + (c.yieldK || 0) * .3, d = c.dir; LANEO[0] = d === 2 ? -k : d === 3 ? k : 0; LANEO[1] = d === 0 ? k : d === 1 ? -k : 0; return LANEO; } /* pass 32: one shared pair, read at once by its callers (it built five arrays per car per frame) */
let TRF = 0;
const MKP = []; function markerPoints() { const m = MKP; m.length = 0; /* one list, refilled each night frame */ if (call) m.push(iso(call.x, call.y)); infos.forEach((i) => m.push(iso(i.x, i.y))); observes.forEach((o) => o.seen && m.push(iso(o.x, o.y))); citizens.forEach((c) => m.push(iso(c.x, c.y))); return m; }
// pass 34: the call ring is a stamp per step (48 steps), color and zoom, laid down on whole pixels
function ring(sx, sy, col, now) { const ki = Math.round((now % 1400) / 1400 * 48), k = ki / 48; if (ki >= 48) return; const m = ctx.getTransform(), z2 = m.a, rx = (12 + k * 26) * z2; shapeAtM(ctx, m, 'ring' + ki + col + '|' + z2, sx * m.a + m.e, sy * m.d + m.f, rx + 2 * z2, rx / 2 + 2 * z2, (cg) => { cg.strokeStyle = col; cg.globalAlpha = 1 - k; cg.lineWidth = 3 * z2; cg.beginPath(); cg.ellipse(0, 0, rx, rx / 2, 0, 0, Math.PI * 2); cg.stroke(); }); }
// map bubbles ("!", a radio, a heart) are drawn once per icon and color into a small sprite at the on-screen resolution,
// then stamped with their bob each frame, like labels: same look, no per-frame circle, tail and icon text
const BUBC = new Map();
const BV = [-1e9, 1e9, -1e9, 1e9]; // this frame's view in screen-world units: map bubbles outside it aren't drawn (a few px of slack for the bob)
function bubble(sx, sy, txt, col, now) { if (CUT) return;  if (sx < BV[0] || sx > BV[1] || sy < BV[2] || sy > BV[3]) return; const b = Math.sin(now / 260) * 3, bm = nest2(BUBC, txt, col), nk = Math.round(RES * 1000); let c = bm.get(nk); /* pass 43: found through nested maps, no key string per bubble per frame */
  if (!c) { if (++BUBN > 120) { BUBC.clear(); BUBN = 0; } const [cv, g] = hiCanvas(26, 30, RES); g.translate(13, 12); /* pass 31: at the on-screen scale, copied 1:1 on whole pixels */
    g.fillStyle = col; g.beginPath(); g.arc(0, 0, 11, 0, Math.PI * 2); g.fill(); g.beginPath(); g.moveTo(-5, 8); g.lineTo(5, 8); g.lineTo(0, 15); g.fill();
    g.fillStyle = col === '#f5b800' ? '#0b1630' : '#fff'; g.font = '800 13px Meridian,system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 0, 1); c = cv; nest2(BUBC, txt, col).set(nk, c); }
  ctx.drawImage(c, Math.round((sx - 13) * RZ) / RZ, Math.round((sy + b - 12) * RZ) / RZ, c.lw, c.lh); }
// name tags are rendered once per text and colour, then stamped; dozens of players cost one drawImage each
const LABELC = new Map(); let LABN = 0, BUBN = 0; const nest2 = (M, a, b) => { let m1 = M.get(a); if (!m1) M.set(a, m1 = new Map()); let m2 = m1.get(b); if (!m2) m1.set(b, m2 = new Map()); return m2; };
// canvas text uses the game's own fonts; anything cached before they finished loading is redrawn once they have
try { document.fonts.ready.then(() => { LABELC.clear(); BUBC.clear(); SHAPES.clear(); SPW.clear(); }); } catch (e) {} /* and every stamp with text in it */
function label(sx, sy, txt, col) {
  if (CUT) return; // name tags and pins stay out of the shot during a scene
  const ls = Math.min(1, 1.6 / (cam.z || 1)), lq = Math.round(ls * 20) / 20, lm = nest2(LABELC, txt, col), nk = Math.round(RES * 1000) * 100 + Math.round(lq * 20); let c = lm.get(nk); /* pass 44: nested maps, no key string per tag per frame */ /* pass 30: a tag is painted at the size it shows, so it copies 1:1 */
  if (!c) { if (++LABN > 300) { LABELC.clear(); LABN = 0; } ctx.font = '700 11px Meridian,system-ui,sans-serif'; const w = Math.ceil(ctx.measureText(txt).width + 12), [cv, g] = hiCanvas(w + 2, 20, RES * lq);
    g.font = '700 11px Meridian,system-ui,sans-serif'; g.fillStyle = 'rgba(8,14,28,.82)'; g.beginPath(); g.roundRect(1, 1, w, 18, 9); g.fill(); g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 1 + w / 2, 10); c = cv; nest2(LABELC, txt, col).set(nk, c); }
  // labels never stack on each other or cover your officer: one that would collide this frame waits for a clear spot
  // a label keeps its size on screen: zoomed in past 1.6x it shrinks back with the zoom (it used to grow with the world
  // and cover the street), and it steps back a little so the art leads
  const lw = c.lw * ls, lh = c.lh * ls, x0 = Math.round((sx - lw / 2) * RZ) / RZ, y0 = Math.round((sy - 10 * ls) * RZ) / RZ, x1 = x0 + lw, y1 = y0 + lh;
  if (P && !inside) { const [px, py] = iso(P.x, P.y); if (x1 > px - 12 && x0 < px + 12 && y1 > py - 46 && y0 < py + 2) return; }
  for (let i = 0; i < LBLR.length; i += 4) if (x1 > LBLR[i] && x0 < LBLR[i + 2] && y1 > LBLR[i + 1] && y0 < LBLR[i + 3]) return;
  LBLR.push(x0, y0, x1, y1);
  if (ls < 1) { const ga = ctx.globalAlpha; ctx.globalAlpha = ga * .88; ctx.drawImage(c, x0, y0, lw, lh); ctx.globalAlpha = ga; } else ctx.drawImage(c, x0, y0, lw, lh);
}
const LBLR = [];
// pass 48: your spoken line is painted once per line and zoom (text, bubble and tail) and stamped while it shows; it was
// measured and drawn as text every frame
function speech(sx, sy, txt) { let w = SPW.get(txt); if (w == null) { if (SPW.size > 60) SPW.clear(); ctx.font = '800 12px Meridian,system-ui,sans-serif'; w = ctx.measureText(txt).width + 16; SPW.set(txt, w); }
  wShape('sp' + txt, sx, sy, w / 2 + 2, 18, (g) => { g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(-w / 2, -11, w, 22, 8); g.fill(); g.beginPath(); g.moveTo(-4, 10); g.lineTo(4, 10); g.lineTo(0, 16); g.fill(); g.font = '800 12px Meridian,system-ui,sans-serif'; g.fillStyle = '#0b1630'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 0, 0); }); }
const SPW = new Map();
function gateArt(sx, sy, open, g, now) {
  if (open) { label(sx, sy - 30, '→ ' + DISTRICTS[g.to].name, '#86efac'); return; }
  for (let k = -1; k <= 1; k++) { const x = sx + k * 18, y = sy + k * 9; ctx.fillStyle = '#f2f2f2'; ctx.fillRect(x - 12, y - 16, 24, 6); ctx.fillStyle = '#e2742b'; for (let s = 0; s < 4; s++) ctx.fillRect(x - 12 + s * 6, y - 16, 3, 6); ctx.fillStyle = '#555'; ctx.fillRect(x - 10, y - 10, 2, 10); ctx.fillRect(x + 8, y - 10, 2, 10); }
  ctx.fillStyle = Math.floor(now / 500) % 2 ? '#ff9f1a' : '#7a4a0a'; ctx.beginPath(); ctx.arc(sx, sy - 24, 3, 0, Math.PI * 2); ctx.fill();
  label(sx, sy - 40, '🔒 ' + DISTRICTS[g.to].name, '#fca5a5');
}
// minimap
let MINI_T = 0, MINI_N = 0;

// the full map's marks (owner's call, 2026-11-29): the minimap's marks, each with a name you can read
// only what you've discovered (owner's call, 2026-11-29): a mark shows if you've been there (explored ground, or the room
// you're in) or heard about it (dispatch, your quest step, a lead or a rumor); everything else stays hidden
function mapSeen(x, y) { if (inside) return true; const ex = (S.explored || {})[exKey()] || ''; return ex[Math.floor(y) * N + Math.floor(x)] === '1'; }
function mapMarks() { const out = [], add = (k, x, y, label, c, heard) => { if (x != null && y != null && (heard || mapSeen(x, y))) out.push({ k, x, y, label, c }); };
  if (call) add('call', call.x, call.y, (call.prio === 1 ? 'Priority 1 · ' : '') + call.title + (call.where ? ' · ' + call.where : ''), call.prio === 1 ? '#ff3b4e' : '#c9d2dc', true); /* dispatch told you */
  { const t = stepTarget(), st = chStep(); if (t && !t.exit) add('step', t.x, t.y, (st && st.goal) || 'Your next step', null, true); } /* your quest told you */
  citizens.forEach((c) => add('ask', c.x, c.y, 'Someone with a question')); infos.forEach((i) => add('info', i.x, i.y, i.title || i.name || 'Something to read'));
  eachOther((k, o) => { add(S.squad && o.g === S.squad.code ? 'squad' : 'cadet', o.rx, o.ry, o.c || o.n || 'Another cadet', null, true); }); /* on the radio */
  if (!inside) PINS.marks().forEach((m) => out.push(m)); /* your own pins: always yours to see */
  if (!inside) { SIDE.forEach((q) => { if (!sideAvail(q)) return; const r = giverPos(q); if (r) add('side', r.x, r.y, q.title || 'Side case'); });
    (S.myNotes || []).forEach((m) => { if (m.d === W.did && m.x != null) add('note', m.x, m.y, 'Your note: ' + (SH.NOTES[m.n] || '') + (m.by ? ' (helpful to ' + m.by + ')' : ''), null, true); }); /* your notes on the map (rec 8) */
    fallsHere().forEach((f) => add('fall', f.x, f.y, 'Rough call here, ' + (MEM.shiftNo - f.sh <= 0 ? 'this shift' : MEM.shiftNo - f.sh === 1 ? 'last shift' : (MEM.shiftNo - f.sh) + ' shifts ago') + ': ' + f.t, null, true)); /* fall marks (rec 23) */
    (S.leads || []).forEach((l) => { if (!l.done && l.did === W.did && l.x != null) add('lead', l.x, l.y, l.text || ((l.conf ? 'Confirmed: ' : 'Unconfirmed: ') + (l.where || 'a lead you heard about')), null, true); }); /* a hint */
    W.secrets.forEach((x) => { if (S.found[x.id]) add('secret', x.x, x.y, x.name || 'Secret spot', null, true); }); regs.forEach((r) => { if ((S.npc || {})[r.n.id]) add('reg', r.x, r.y, r.n.name + (r.n.role ? ' · ' + r.n.role : ''), null, true); }); /* found, and people you know */
    const dot = (x, y, c) => add('poi', x, y, 'Something worth a look', c), heardDot = (x, y, c) => add('lead', x, y, 'A rumor you heard', c, true); try { REW.miniDots(dot); TOUCH.miniDots(dot); RUM.miniDots(heardDot); } catch (e) {} } /* rumors are hints: they show; the rest only where you've been */
  return out; }
let MINI_EL = null; function drawMini() {
  const m = MINI_EL || (MINI_EL = $('mini')); if (!m) return; const g = m._g || (m._g = m.getContext('2d')), s = m.width / N; /* pass 40: element and context kept */
  if (!m.base || m.w !== W) { const b = document.createElement('canvas'); b.width = m.width; b.height = m.height; const bg = b.getContext('2d'); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const v = W.at(x, y); if (!v) continue; bg.fillStyle = v === T.ROAD ? '#515866' : v === T.BLDG ? '#9aa3b0' : v === T.WATER ? '#2d6c97' : v === T.GRASS ? '#3f6b2f' : v === T.LOT ? '#3a3f47' : '#7a756b'; bg.fillRect(x * s, y * s, s + .5, s + .5); } m.base = b; m.w = W; }
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, m.width, m.height);
  const Z = inside ? 1 : 2.8; g.save(); g.translate(m.width / 2, m.height / 2); g.rotate(Math.PI / 4); g.scale(.72 * Z, .72 * Z); if (inside) g.translate(-m.width / 2, -m.height / 2); else g.translate(-P.x * s, -P.y * s); g.drawImage(m.base, 0, 0);
  const mm = g.getTransform(), sc = Math.hypot(mm.a, mm.b); // pass 49: each dot a stamp per color and size, laid down on whole pixels in screen space (a path per dot before)
  const dot = (x, y, c, r) => { const rr = r / Z * sc, X = mm.a * x * s + mm.c * y * s + mm.e, Y = mm.b * x * s + mm.d * y * s + mm.f; g.setTransform(1, 0, 0, 1, 0, 0); shapeAt(g, 'md' + c + '|' + rr, X, Y, rr + 1, rr + 1, (cg) => { cg.fillStyle = c; cg.beginPath(); cg.arc(0, 0, rr, 0, Math.PI * 2); cg.fill(); }); g.setTransform(mm); };
  if (S.cfg.trustMini && !inside) { const T2 = (S.btrust || {})[W.did] || {}; Object.keys(T2).forEach((k) => { const v = T2[k]; if (!v) return; const [bx, by] = k.split(',').map(Number); g.fillStyle = v > 0 ? 'rgba(34,197,94,' + (.2 + v / 10 * .5) + ')' : 'rgba(239,68,68,' + (.2 - v / 10 * .5) + ')'; g.fillRect((2 + bx * 11) * s, (2 + by * 11) * s, 9 * s, 9 * s); }); }
  const box = (x, y, c, r) => { g.fillStyle = c; const q = r / Z; g.fillRect(x * s - q, y * s - q, q * 2, q * 2); }; // side cases are squares, calls dots, the next step a diamond, leads a question mark: shape as well as colour (rec 111)
  if (call) dot(call.x, call.y, call.prio === 1 ? '#ff3b4e' : '#c9d2dc', 5);
  Object.keys(others).forEach((k) => dot(others[k].rx, others[k].ry, S.squad && others[k].g === S.squad.code ? '#34d399' : '#60a5fa', 3.2));
  infos.forEach((i) => dot(i.x, i.y, '#8b5cf6', 2.5)); if (!inside) SIDE.forEach((q) => { if (!sideAvail(q)) return; const r = giverPos(q); if (r) box(r.x, r.y, '#9db0c3', 3); }); citizens.forEach((c) => dot(c.x, c.y, '#c9d2dc', 2.2));
  if (!inside) { g.font = '700 ' + (9 / Z) + 'px Meridian, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(201,210,220,.75)'; (S.leads || []).forEach((l) => { if (!l.done && l.did === W.did && l.x != null) g.fillText('?', l.x * s, l.y * s); }); } /* places you've only heard about (rec 6) */
  if (!inside) { if (!fogC || fogC.did !== W.did) { fogC = document.createElement('canvas'); fogC.width = m.width; fogC.height = m.height; fogC.did = W.did; const fg = fogC.getContext('2d'); fg.fillStyle = 'rgba(6,10,20,.84)'; fg.fillRect(0, 0, m.width, m.height); const str = S.explored[exKey()] || ''; for (let i = 0; i < N * N; i++) if (str[i] === '1') fg.clearRect((i % N) * s, Math.floor(i / N) * s, s + .6, s + .6); } g.drawImage(fogC, 0, 0); W.secrets.forEach((x) => { if (S.found[x.id]) dot(x.x, x.y, '#a78bfa', 3); }); REW.miniDots(dot); RUM.miniDots(dot); TOUCH.miniDots(dot); PINS.miniDots(dot); regs.forEach((r) => { if ((S.npc || {})[r.n.id]) dot(r.x, r.y, '#fde68a', 2.6); }); }
  if (!inside && P.inCar && P.path && P.path.length > 1 && !PUR) { g.strokeStyle = 'rgba(245,184,0,.75)'; g.lineWidth = 2.2 / Z; g.lineJoin = 'round'; g.beginPath(); g.moveTo(P.x * s, P.y * s); P.path.forEach((p) => g.lineTo(p[0] * s, p[1] * s)); g.stroke(); } /* the route on the minimap too (rec 75) */
  { const t = stepTarget(); if (t && !t.exit) { g.fillStyle = '#e3e8ee'; g.beginPath(); const q = 1 / Z; g.moveTo(t.x * s, t.y * s - 6 * q); g.lineTo(t.x * s + 5 * q, t.y * s); g.lineTo(t.x * s, t.y * s + 6 * q); g.lineTo(t.x * s - 5 * q, t.y * s); g.closePath(); g.fill(); } }
  { const d = [[1, 0], [0, 1], [-1, 0], [0, -1]][(P.dir || 0) & 3], q = 1 / Z, px = P.x * s, py = P.y * s, L2 = 7 * q, W3 = 4.5 * q, nx = -d[1], ny = d[0]; g.fillStyle = 'rgba(245,184,0,.18)'; g.beginPath(); g.arc(px, py, 11 * q, 0, Math.PI * 2); g.fill(); g.fillStyle = '#f5b800'; g.strokeStyle = '#fff'; g.lineWidth = 1.4 * q; g.beginPath(); g.moveTo(px + d[0] * L2, py + d[1] * L2); g.lineTo(px - d[0] * L2 * .6 + nx * W3, py - d[1] * L2 * .6 + ny * W3); g.lineTo(px - d[0] * L2 * .25, py - d[1] * L2 * .25); g.lineTo(px - d[0] * L2 * .6 - nx * W3, py - d[1] * L2 * .6 - ny * W3); g.closePath(); g.fill(); g.stroke(); }
  g.restore();
}

// ---------- exploration, street life, weather and loot ----------
// what changes each shift: weather, birds, a food truck, a street musician, road work, the freight train, boats
let inside = null;
let FX = { rain: false, drops: [], birds: [], events: [], train: null, trainT: 40, sail: null, caches: [], disc: {} };
const BUFF = { speedTo: -1, light: 1, wait: 0 };
const exKey = () => 'd' + W.did;
let fogC = null, exCount = 0, exTotal = 1;
function exploreInit() {
  S.explored = S.explored || {}; S.found = S.found || {}; S.disc = S.disc || {}; S.mile = S.mile || {}; S.items = S.items || {};
  exFlush(true); let str = S.explored[exKey()] || ''; if (str.length !== N * N) str = '0'.repeat(N * N); S.explored[exKey()] = str; EXA = new Uint8Array(N * N); EXK = exKey();
  exTotal = 0; exCount = 0; for (let i = 0; i < N * N; i++) { if (str.charCodeAt(i) === 49) EXA[i] = 1; const v = W.g[i]; if (v !== T.WATER) { exTotal++; if (EXA[i]) exCount++; } }
  fogC = null;
}
// the explored map lives in a byte array; it is written back to the save as text at most every few seconds
function exFlush(force) { if (!EXA || !exDirty || (!force && performance.now() - exT < 3000)) return; exT = performance.now(); exDirty = 0; const parts = []; for (let i = 0; i < EXA.length; i += 4096) parts.push(String.fromCharCode.apply(null, Array.from(EXA.subarray(i, i + 4096), (v) => (v ? 49 : 48)))); S.explored[EXK] = parts.join(''); }
const REV = { x: -99, y: -99, r: 0, a: null };
function revealAround(cx, cy, r) {
  if (inside || !EXA) return;
  // standing still (or nearly): nothing new can come into view, so skip the scan (it walked ~150 tiles every frame)
  if (REV.a === EXA && REV.r === r && Math.abs(cx - REV.x) + Math.abs(cy - REV.y) < .15) { exFlush(false); return; }
  if (EXK !== exKey()) return; REV.a = EXA; REV.r = r; REV.x = cx; REV.y = cy;
  let changed = false; const a = EXA;
  for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) { if (x < 0 || y < 0 || x >= N || y >= N) continue; const i = y * N + x; if (a[i] || Math.hypot(x + .5 - cx, y + .5 - cy) > r) continue; a[i] = 1; changed = true; if (W.g[i] !== T.WATER) exCount++; if (fogC) fogC.getContext('2d').clearRect(x * fogC.width / N, y * fogC.height / N, fogC.width / N + .6, fogC.height / N + .6); }
  if (!changed) { exFlush(false); return; } exDirty = 1; exFlush(false);
  const pct = Math.floor(exCount / exTotal * 100), done = S.mile[exKey()] || 0; { const he = $('hExp'), tx = 'Explored ' + pct + '%'; if (he.textContent !== tx) he.textContent = tx; } /* only when the number changes */
  const next = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100].find((m) => m > done && pct >= m);
  if (next) { S.mile[exKey()] = next; saveS(); banner('🧭', 'Explorer · ' + next + '% of ' + W.D.name, next === 100 ? 'Every street walked. The district knows your name.' : 'Keep wandering. There is more out there.'); queueLoot('Exploration reward: ' + next + '%', 1, next === 100 ? 'r' : next >= 50 ? 'u' : 'c'); award(10 + next, 'exploration'); }
}
function liveInit() {
  const h = hourNow(), night = isNight(h), R2 = Math.random;
  FX = { rain: R2() < .25, drops: [], birds: [], events: [], train: null, trainT: 25 + R2() * 30, sail: null, caches: [], disc: {} };
  { const wx = S.seenCine ? EVT.weather() : { rain: false, storm: false, wind: .15, cold: false }; /* the opening image is a clear dawn */ if (!S.seenCine) FX.rain = false; FX.rain = wx.rain; FX.storm = wx.storm; FX.wind = wx.wind; FX.cold = wx.cold; FX.fog = wx.fog || 0; if (wx.storm) setTimeout(() => { radio('Dispatch', 'All units, tropical storm conditions in ' + W.D.name + '. Expect trees down, flooding and signals out.'); banner('🌀', 'Tropical storm', 'Heavy rain and wind this shift. Storm calls take priority.'); }, 3000); else if (wx.fog) setTimeout(() => radio('Dispatch', 'Heads up: dense fog this morning. Use your low beams.'), 2600); else if (wx.cold) setTimeout(() => radio('Dispatch', 'Cold snap tonight. Check on anyone sleeping outside.'), 2600); }
  BUFF.speedTo = -1; BUFF.speedMul = 0; BUFF.light = 1; BUFF.wait = 0;
  if (FX.rain && !FX.storm) setTimeout(() => radio('Dispatch', 'All units, rain moving through ' + W.D.name + '. Drive careful.'), 2500);
  // birds on open ground, scattering when you get close
  const open = W.quiet.length ? W.quiet : W.walk;
  if (!night) for (let f = 0; f < 4; f++) { const c = open[Math.floor(R2() * open.length)]; for (let i = 0; i < 4 + Math.floor(R2() * 4); i++) FX.birds.push({ x: c[0] + R2() * 1.5, y: c[1] + R2() * 1.5, h: 0, vx: 0, vy: 0, vh: 0, ph: R2() * 9, fly: false }); }
  // street life: two or three things going on this shift
  const ev = ['music', 'truck', 'work'].sort(() => R2() - .5).slice(0, night ? 2 : 3);
  ev.forEach((k) => {
    if (k === 'music') { const c = (W.promenade ? [W.promenade.x + 1, W.promenade.y + 6] : open[Math.floor(R2() * open.length)]); FX.events.push({ k, x: c[0] + .5, y: c[1] + .5, tipped: false }); }
    if (k === 'truck') { const lots = W.parking.length ? W.parking : W.walk, c = lots[Math.floor(R2() * lots.length)]; FX.events.push({ k, x: c[0] + .5, y: c[1] + .5, name: ['Taco Tactics', 'Blue Line BBQ', 'The Donut Patrol', 'Code 4 Coffee', 'Miranda\'s Empanadas'][Math.floor(R2() * 5)] }); }
    if (k === 'work') { const roads = []; for (let y = 2; y < N - 2; y++) for (let x = 2; x < N - 2; x++) if (W.at(x, y) === T.ROAD && W.at(x, y - 1) === T.ROAD && W.at(x, y + 1) === T.ROAD && W.at(x - 1, y) !== T.ROAD) roads.push([x, y]); const c = roads[Math.floor(R2() * roads.length)]; if (c) { FX.events.push({ k, x: c[0] + .5, y: c[1] + .5 }); for (let dy = -1; dy <= 1; dy++) W.blocked.add((c[1] + dy) * N + c[0]); setTimeout(() => radio('Dispatch', 'Heads up: road work has a lane closed in ' + W.D.name + '. Watch for cones.'), 6000); } }
  });
  if (W.river) FX.sail = { x: 40.5, y: 6, dir: 1 };
  // lost & found: three sparkles hidden on quiet ground this shift
  for (let i = 0; i < 3; i++) { const c = open[Math.floor(R2() * open.length)]; if (Math.hypot(c[0] - P.x, c[1] - P.y) > 8) FX.caches.push({ x: c[0] + .5, y: c[1] + .5 }); }
}
const DISC = { W: null, d: null, left: [], x: -99, y: -99 };
function liveUpdate(dt) {
  revealAround(P.x, P.y, (P.inCar || P.boat ? 6.5 : 5.5) * (FX.fog ? .7 : 1) + gp('explore'));
  // first look at a landmark, the promenade or a secret spot
  // only the named places you haven't found yet, keys built once, checked when you've moved (this ran over every lot,
  // building a key string for each, every frame)
  if (DISC.W !== W || DISC.d !== S.disc) { DISC.W = W; DISC.d = S.disc; DISC.x = -99; DISC.left = W.lots.filter((l) => l.name && !S.disc[(l._dk = W.did + ':' + l.name)]); }
  if (DISC.left.length && Math.abs(P.x - DISC.x) + Math.abs(P.y - DISC.y) > .3) { DISC.x = P.x; DISC.y = P.y;
    for (let i = DISC.left.length - 1; i >= 0; i--) { const l = DISC.left[i], k = l._dk; if (S.disc[k]) { DISC.left.splice(i, 1); continue; } if (Math.hypot(l.door[0] - P.x, l.door[1] - P.y) > 4.5) continue; DISC.left.splice(i, 1); S.disc[k] = 1;
      if (l.gen) { saveS(); ord('place'); FLOATS.push({ x: P.x, y: P.y, t: performance.now(), text: l.name, sub: 'new place' }); continue; } saveS(); ord('place'); banner('📍', 'Discovered: ' + l.name, (LANDMARKS[l.kind] || {}).note || W.D.name); award(10, 'new place'); arrivalShot(l); } }
  if (W.promenade) { const k = W.did + ':prom'; if (!S.disc[k] && Math.hypot(W.promenade.x + 1 - P.x, W.promenade.y + 4 - P.y) < 4) { S.disc[k] = 1; saveS(); banner('📍', 'Discovered: ' + W.promenade.name, 'Walk only. No cars, all vibes.'); award(10, 'new place'); } }
  if (W.details) W.details.forEach((x) => { if (x.seen || Math.hypot(x.x - P.x, x.y - P.y) > 1.8) return; x.seen = true; sceneCaption(x.text); stat('details'); }); // the telling detail in an interior, noticed once a visit
  W.secrets.forEach((x) => { if (S.found[x.id] || P.inCar || Math.hypot(x.x - P.x, x.y - P.y) > 1.9 + gp('secret') * .5) return; S.found[x.id] = 1; saveS(); ord('secret'); banner('🗝️', 'Secret spot: ' + x.name, x.text, true); beep(784, .1, 'triangle', .05); beep(1175, .2, 'triangle', .05, .12); queueLoot('Secret spot: ' + x.name, 1, hasSk('inv4') ? 'r' : 'u'); });
  // birds
  FX.birds.forEach((b) => { const d = Math.hypot(b.x - P.x, b.y - P.y); if (!b.fly && d < (P.inCar ? 3.5 : 2.2)) { b.fly = true; b.vx = (b.x - P.x) / (d || 1) * 3 + (Math.random() - .5); b.vy = (b.y - P.y) / (d || 1) * 3 + (Math.random() - .5); b.vh = 40 + Math.random() * 20; if (Math.random() < .2) beep(2200 + Math.random() * 600, .04, 'sine', .015); } if (b.fly) { b.x += b.vx * dt; b.y += b.vy * dt; b.h += b.vh * dt; } });
  FX.birds = FX.birds.filter((b) => b.h < 260);
  // freight train in Industrial Park
  if (W.railY != null) {
    if (!FX.train) { FX.trainT -= dt; if (FX.trainT <= 0) { FX.train = { x: -10, cars: 7, sp: 6 }; radio('Dispatch', 'Freight train coming through the Industrial Park crossings.'); } }
    else { FX.train.x += FX.train.sp * dt; if (FX.train.x - FX.train.cars * 2.2 > N + 4) { FX.train = null; FX.trainT = 60 + Math.random() * 60; } }
    const tx = FX.train ? FX.train.x : -99; W.props.forEach((p) => { if (p.t === 'xing') { const on = !!FX.train && p.x > tx - FX.train.cars * 2.2 - 3 && p.x < tx + 9; if (on && !p.on && Math.hypot(p.x - P.x, p.y - P.y) < 10) { beep(880, .12, 'square', .02); } p.on = on; } });
  }
  if (FX.sail) { FX.sail.y += FX.sail.dir * dt * .5; if (FX.sail.y > N - 4 || FX.sail.y < 3) FX.sail.dir *= -1; }
  if (FX.rain) { for (let i = 0; i < (FX.storm ? 16 : 6); i++) FX.drops.push({ x: Math.random() * 1.3, y: -.05, v: (FX.storm ? 1.5 : .9) + Math.random() * .5 }); FX.drops.forEach((d) => { d.y += d.v * dt; d.x -= (.12 + (FX.wind || 0) * .6) * dt; }); FX.drops = FX.drops.filter((d) => d.y < 1.05); }
}
// the busker's music notes, drawn once as the game's own vector shapes (an eighth note and a pair of beamed notes) and reused
const NOTESPR = [];
function noteSpr(i) { let c = NOTESPR[i]; if (c && c.r === RES) return c; const [cv, g] = hiCanvas(12, 14, RES); g.fillStyle = g.strokeStyle = '#8b5a2b'; g.lineWidth = 1.3; g.lineCap = 'round';
  const head = (x, y) => { g.beginPath(); g.ellipse(x, y, 2.4, 1.8, -.35, 0, Math.PI * 2); g.fill(); };
  if (i === 0) { head(4.2, 11); g.beginPath(); g.moveTo(6.3, 10.4); g.lineTo(6.3, 2); g.quadraticCurveTo(7, 5, 10, 6.5); g.stroke(); }
  else { head(3, 11.4); head(9, 10.2); g.beginPath(); g.moveTo(5.1, 10.8); g.lineTo(5.1, 3); g.moveTo(11.1, 9.6); g.lineTo(11.1, 1.8); g.stroke(); g.lineWidth = 2; g.beginPath(); g.moveTo(5.1, 3); g.lineTo(11.1, 1.8); g.stroke(); }
  cv.r = RES; NOTESPR[i] = cv; return cv; }
// the people at street events (busker, food-truck line, road crew) are cached sprites like everyone else on the street
const BUSK = { shirt: '#6d28d9', pants: '#1f2937', hair: '#1a1a1a', skin: '#a26a42', ph: 0, sex: 'm', acc: 'none' }, CREW = { kit: { shirt: '#ff6b1a', pants: '#1f2937', hat: 'helmet', hatCol: '#f5d000', vest: '#d4ff3a', vestText: '' }, skin: '#c68e63', moving: false }, LINEUP = [];
function liveDraw(list, vis, now) {
  FX.birds.forEach((b) => { const q = iso(b.x, b.y); if (!vis(q[0], q[1])) return; b._sx = q[0]; b._sy = q[1]; const it = b._it || (b._it = { d: 0, f: () => bird(b._sx, b._sy - b.h, b, RNOW) }); it.d = b.x + b.y + (b.fly ? 50 : 0); list.push(it); }); /* rec 39: one draw item per bird, reused */
  FX.events.forEach((e) => { const [sx, sy] = iso(e.x, e.y); if (!vis(sx, sy)) return;
    if (e.k === 'music') list.push({ d: e.x + e.y, f: () => { personFast(ctx, sx, sy, BUSK, now, 'evBusk'); wShape('guitar', sx + 4, sy - 18, 14, 10, (cg) => { cg.rotate(-.5); cg.fillStyle = '#8b5a2b'; cg.fillRect(-8, -2, 16, 4); cg.beginPath(); cg.ellipse(-8, 0, 5, 4, 0, 0, Math.PI * 2); cg.fill(); }); /* pass 53: the busker's guitar is one stamp */ const k = (now / 900) % 1, k2 = (k + .5) % 1, n1 = noteSpr(0), n2 = noteSpr(1); ctx.globalAlpha = 1 - k; ctx.drawImage(n1, sx + 10 + k * 8 - 6, sy - 44 - k * 22 - 11, n1.lw, n1.lh); ctx.globalAlpha = 1 - k2; ctx.drawImage(n2, sx - 6 - k2 * 6 - 6, sy - 44 - k2 * 22 - 11, n2.lw, n2.lh); ctx.globalAlpha = 1; } });
    if (e.k === 'truck') list.push({ d: e.x + e.y, f: () => { vehicle(ctx, sx, sy, 1, { kind: 'van', body: '#f5b800', side: '#e6a800', stripe: '#d22d3d', scale: 1.3, text: 'FOOD' }, now, NIGHT, false); for (let k = 0; k < 3; k++) personFast(ctx, sx - 22 + k * 10, sy + 16 + k * 3, LINEUP[k] || (LINEUP[k] = { shirt: SHIRT[(k * 3) % SHIRT.length], pants: '#2c3e50', hair: HAIR[k], skin: SKIN[k + 1], ph: k }), now, 'evLine' + k); label(sx, sy - 46, e.name, '#ffd34d'); } });
    if (e.k === 'work') list.push({ d: e.x + e.y, f: () => { [[-1, -.4], [-1, .4], [1, -.4], [1, .4]].forEach(([a, b]) => { const [cx, cy] = iso(e.x + b * .6, e.y + a * 1.3); drawProp(ctx, { t: 'cone' }, cx, cy, now, NIGHT); }); personFast(ctx, sx, sy, CREW, now, 'evCrew'); } });
  });
  if (FX.train) { for (let k = 0; k < FX.train.cars; k++) { const x = FX.train.x - k * 2.2; if (x < -3 || x > N + 3) continue; const [sx, sy] = iso(x, W.railY + .5); if (!vis(sx, sy)) continue; list.push({ d: x + W.railY + 1, f: () => drawProp(ctx, { t: 'boxcar', x, y: W.railY + .5, color: k === 0 ? '#f5b800' : ['#8b3a2a', '#2f5d7a', '#556b2f', '#7a6a55'][k % 4] }, sx, sy, now, NIGHT) }); } }
  if (FX.sail) { const [sx, sy] = iso(FX.sail.x, FX.sail.y); if (vis(sx, sy)) list.push({ d: FX.sail.x + FX.sail.y, f: () => sailboat(sx, sy, now) }); }
  FX.caches.forEach((c) => { if (!c.shown && Math.hypot(c.x - P.x, c.y - P.y) > spotR() + 1.5) return; const [sx, sy] = iso(c.x, c.y); list.push({ d: c.x + c.y, f: () => sparkle(sx, sy - 6, now, '#ffe27a') }); });
  W.secrets.forEach((x) => { const [sx, sy] = iso(x.x, x.y); if (!vis(sx, sy)) return; if (S.found[x.id]) list.push({ d: x.x + x.y, f: () => { ctx.font = '16px Meridian,system-ui'; ctx.textAlign = 'center'; ctx.fillText('🗝️', sx, sy - 6); } }); else if (x.shown || Math.hypot(x.x - P.x, x.y - P.y) < 4 + gp('secret')) list.push({ d: x.x + x.y, f: () => sparkle(sx, sy - 6, now, '#c4b5fd') }); });
  if (!P.inCar && !P.boat) { const lk = myLooks(); if (Object.keys(lk).length) { const [sx, sy] = iso(P.x, P.y); list.push({ d: P.x + P.y + .01, f: () => flair(lk, sx, sy, now, 1.08) }); } }
}
// pass 43: a bird is one stamp per pose (sitting or flying, hop and wing steps) and zoom, laid down on whole pixels
const BIRDS = new Map(); function bird(sx, sy, b, now) { const fl = b.fly ? Math.round(Math.sin(now / 50 + b.ph) * 6) / 2 : 0, hop = b.fly ? 0 : Math.round(Math.abs(Math.sin(now / 400 + b.ph)) * 1.2 * 4) / 4, m = ctx.getTransform(), z = m.a, key = (b.fly ? 'f' : 's') + fl + '|' + hop + '|' + z;
  let c = BIRDS.get(key); if (!c) { if (BIRDS.size > 200) BIRDS.clear(); const n = Math.ceil(18 * z) + 2; c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'); g.setTransform(z, 0, 0, z, n / 2, n / 2); if (!b.fly) { g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.ellipse(0, 1, 3, 1.2, 0, 0, Math.PI * 2); g.fill(); } g.fillStyle = '#6b7280'; g.beginPath(); g.ellipse(0, -3 - hop, 3, 2, 0, 0, Math.PI * 2); g.fill(); g.strokeStyle = '#4b5563'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-5, -4 - fl); g.lineTo(0, -3); g.lineTo(5, -4 - fl); g.stroke(); BIRDS.set(key, c); }
  ctx.drawImage(c, (Math.round(sx * m.a + m.e - c.width / 2) - m.e) / m.a, (Math.round(sy * m.d + m.f - c.height / 2) - m.f) / m.d, c.width / m.a, c.height / m.d); } /* pass 38: no transform switch */
function sailboat(sx, sy, now) { const b = Math.sin(now / 500) * 1.5; ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.ellipse(sx, sy + 2, 16, 5, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#f2f2f2'; ctx.beginPath(); ctx.moveTo(sx - 14, sy - 4 + b); ctx.lineTo(sx + 14, sy - 4 + b); ctx.lineTo(sx + 9, sy + 2 + b); ctx.lineTo(sx - 10, sy + 2 + b); ctx.fill(); ctx.fillStyle = '#7a4a2a'; ctx.fillRect(sx - 1, sy - 34 + b, 2, 30); ctx.fillStyle = '#fff7e6'; ctx.beginPath(); ctx.moveTo(sx + 1, sy - 34 + b); ctx.lineTo(sx + 15, sy - 8 + b); ctx.lineTo(sx + 1, sy - 8 + b); ctx.fill(); ctx.fillStyle = '#e84a5f'; ctx.beginPath(); ctx.moveTo(sx - 1, sy - 30 + b); ctx.lineTo(sx - 12, sy - 9 + b); ctx.lineTo(sx - 1, sy - 9 + b); ctx.fill(); }
function sparkle(sx, sy, now, col) { const k = (Math.sin(now / 220) + 1) / 2, r = 5 + k * 5; ctx.save(); const m = ctx.getTransform(), co = Math.cos(now / 1200), si = Math.sin(now / 1200); ctx.setTransform(m.a * co, m.d * si, -m.a * si, m.d * co, sx * m.a + m.e, sy * m.d + m.f); /* pass 35: one transform instead of three */ ctx.fillStyle = col; ctx.globalAlpha = .55 + k * .45; ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, rr = i % 2 ? r * .3 : r; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.closePath(); ctx.fill(); ctx.restore(); ctx.globalAlpha = 1; }
const outfitLook = (o) => (OUTFITS[o] && OUTFITS[o].look) || {};
const myLooks = () => Object.assign({}, outfitLook(S.outfit), looks(Object.values(S.gear || {})), (!S.offDuty && EVT.gearLook()) || {}, (!S.offDuty && POL.seasonLook()) || {});
const kitOf = (outfit, unitId) => { const o = OUTFITS[outfit || 'std']; return o && o.kit ? o.kit : unitOf(unitId).kit; };
const myKit = () => (S.offDuty ? { shirt: S.civShirt || '#2563eb', pants: '#334155', hat: 'none', plain: true } : kitOf(S.outfit, S.unit));
// your look travels with your gear to other players as one token: a, then m/f, hair style, hair color, mustache, skin
function lookToken() { const m = S.me; if (!m) return null; const hs = (m.sex === 'f' ? HAIR_F : HAIR_M).findIndex((h) => h[0] === m.hst), hc = HAIRC.findIndex((h) => h[0] === m.hair), sk = SKINS.indexOf(S.skin); return 'a' + (m.sex === 'f' ? 'f' : 'm') + Math.max(0, hs) + Math.max(0, hc) + (m.beard ? 1 : 0) + (sk < 0 ? 2 : sk); }
function lookOfToken(tk) { const t = (tk || []).find((x) => /^a[mf]\d{4}$/.test(x)); if (!t) return null; const f = t[1] === 'f', H = f ? HAIR_F : HAIR_M; const o = { me: true, sex: f ? 'f' : 'm', hst: (H[+t[2]] || H[0])[0], hair: (HAIRC[+t[3]] || HAIRC[0])[0], skin: SKINS[+t[5]] || SKINS[2] }; if (!f && t[4] === '1') o.beard = 'mustache'; return o; }
const myTokens = () => ['o' + (S.outfit || 'std')].concat(Object.values(S.gear || {}), lookToken() || []).join(',');
// gear that changes how you look: hats swap the kit's cover; the rest is drawn on top
// your kit with everything you've equipped on it: the hat, boots, shirt, vest, lanyard, poncho, the marks on your
// chest and belt, and what you carry in your hand (items.js looks and VIS)
function kitWith(kit, L) { if (!L || !Object.keys(L).length) return kit; const k = Object.assign({}, kit); if (L.hat && !(k.shorts)) { k.hat = L.hat; k.hatCol = L.hatCol; } if (L.boots) k.boots = L.boots; if (L.camelbak) k.camelbak = true;
  if (L.shirt && !k.plain) k.shirt = L.shirt; if (L.vest) k.vest = L.vest; if (L.lanyard) k.lanyard = L.lanyard; if (L.poncho) k.sil = Object.assign({}, k.sil, { coat: '#3f5a3a' }); if (L.clipboard) k.prop = 'clipboard'; if (L.prop) k.prop = L.prop;
  if (L.marks && L.marks.length) k.marks = (k.marks || []).concat(L.marks); return k; }
function flair(L, sx, sy, now, s) {
  if (L.twinkle && !L.shine) { const k = (((now + sx * 37) % 3200) + 3200) % 3200 / 3200; if (k < .14) { const a = k / .14, r = (1 - Math.abs(a * 2 - 1)) * 5 * s; ctx.save(); ctx.translate(sx + (a < .5 ? -3 : 3) * s, sy - 1); ctx.fillStyle = '#ffffff'; ctx.globalAlpha = .95; ctx.beginPath(); for (let i = 0; i < 8; i++) { const ang = i * Math.PI / 4, rr = i % 2 ? r * .25 : r; ctx.lineTo(Math.cos(ang) * rr, Math.sin(ang) * rr); } ctx.closePath(); ctx.fill(); ctx.restore(); } }
  if (L.shine) for (let k = 0; k < L.shine; k++) { const a = now / 300 + k * 2.1; sparkle(sx + Math.cos(a) * 7 * s, sy - 2 + Math.sin(a * 1.3) * 2, now + k * 200, '#ffffff'); }
  if (L.vest) { ctx.fillStyle = 'rgba(214,255,58,.9)'; ctx.beginPath(); ctx.roundRect(sx - 9 * s, sy - 25 * s, 18 * s, 16 * s, 3 * s); ctx.fill(); ctx.fillStyle = '#c0c0c0'; ctx.fillRect(sx - 9 * s, sy - 17 * s, 18 * s, 2 * s); }
  if (L.cord) { ctx.strokeStyle = L.cord; ctx.lineWidth = 1.6 * s; ctx.beginPath(); ctx.moveTo(sx - 6 * s, sy - 23 * s); ctx.quadraticCurveTo(sx - 9 * s, sy - 17 * s, sx - 5 * s, sy - 15 * s); ctx.stroke(); }
  if (L.poncho) { ctx.fillStyle = 'rgba(77,94,58,.92)'; ctx.beginPath(); ctx.moveTo(sx, sy - 27 * s); ctx.lineTo(sx + 10 * s, sy - 9 * s); ctx.lineTo(sx - 10 * s, sy - 9 * s); ctx.closePath(); ctx.fill(); }
  if (L.brass) sparkle(sx + 3 * s, sy - 21 * s, now, '#ffe27a');
  if (L.glow) { ctx.fillStyle = 'rgba(245,184,0,' + (.25 + Math.sin(now / 300) * .15) + ')'; ctx.beginPath(); ctx.ellipse(sx, sy - 34 * s, 10 * s, 3 * s, 0, 0, Math.PI * 2); ctx.fill(); }
  if (L.clipboard) { ctx.fillStyle = '#8b5a2b'; ctx.fillRect(sx + 6 * s, sy - 20 * s, 7 * s, 9 * s); ctx.fillStyle = '#fff'; ctx.fillRect(sx + 7 * s, sy - 18 * s, 5 * s, 6 * s); ctx.fillStyle = '#9ca3af'; ctx.fillRect(sx + 8 * s, sy - 21 * s, 3 * s, 2 * s); }
}
let FLASH = 0;
let THUNB = null; function rainDraw() { if (!FX.rain) return; ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (!inside) { for (let i = 0; i < 26; i++) { const k = (performance.now() / 380 + i * .137) % 1, ki = Math.round(k * 40), kk = ki / 40, x = ((i * 7919) % 997) / 997 * cv.width, y = (((i * 3571) % 991) / 991 * .85 + .1) * cv.height, rx = (1 + kk * 6) * dpr, ry = (.5 + kk * 2.4) * dpr;
    shapeAt(ctx, 'drop' + ki + '|' + dpr, x, y, rx + dpr, ry + dpr, (cg) => { cg.globalAlpha = 1 - kk; cg.strokeStyle = 'rgba(210,225,245,.55)'; cg.lineWidth = dpr; cg.beginPath(); cg.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); cg.stroke(); }); } } /* pass 21: each ring a stamp with its fade baked in */
  if ((NIGHT || FX.storm) && !inside && !ATTRACT && Math.random() < (FX.storm ? .004 : .0009) && S.cfg.motion) { FLASH = 1; if (S.sound) setTimeout(() => { const a = audio(); if (!a) return; const t = a.currentTime, n = a.createBufferSource(); if (!THUNB || THUNB.sampleRate !== a.sampleRate) { THUNB = a.createBuffer(1, a.sampleRate * 2, a.sampleRate); const d = THUNB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2); } n.buffer = THUNB; /* pass 47: the rumble's noise is made once (96,000 samples were built on the main thread mid-storm, a dropped frame per strike) */ const f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 180; const gg = a.createGain(); gg.gain.setValueAtTime(.0001, t); gg.gain.exponentialRampToValueAtTime(.35 * S.cfg.sfx, t + .3); gg.gain.exponentialRampToValueAtTime(.0001, t + 2); n.connect(f); f.connect(gg); gg.connect(a.destination); n.start(t); }, 900); }
  if (FLASH > 0) { ctx.fillStyle = 'rgb(220,230,255)'; ctx.globalAlpha = Math.min(1, FLASH * .35); ctx.fillRect(0, 0, cv.width, cv.height); ctx.globalAlpha = 1; FLASH -= .06; } /* pass 24: the flash's strength as alpha */ ctx.fillStyle = 'rgba(30,40,60,.18)'; ctx.fillRect(0, 0, cv.width, cv.height); const lw = 1.2 * dpr, hw = 2 * dpr + lw, hh = 7 * dpr + lw, dk = 'streak|' + dpr, dd = (cg) => { cg.strokeStyle = 'rgba(190,210,235,.45)'; cg.lineWidth = lw; cg.beginPath(); cg.moveTo(2 * dpr, -7 * dpr); cg.lineTo(-2 * dpr, 7 * dpr); cg.stroke(); }; FX.drops.forEach((d) => shapeAt(ctx, dk, d.x * cv.width - 2 * dpr, d.y * cv.height + 7 * dpr, hw, hh, dd)); } /* 83.10: each streak a stamp of one cached line (one path for all of them was a whole-screen upload every rainy frame on the GPU city: 576 Kpx) */
// a top-of-screen banner for discoveries
let bannerT = 0;
// pop-up traffic control: one thing on screen at a time. Banners wait for conversations, menus, loot and cards to finish.
// live collections: checking their length is a lookup, where querySelector walked the page several times a frame
const STAGE_EL = ['tCard', 'lorePop', 'introCine', 'gradCred', 'recap'].map((c) => document.getElementsByClassName(c)), MODAL_EL = $('modal'), DLG_EL = $('dlg');
function stageBusy() { return !!(scene || storyBusy || looting || loreBusy || (typeof MG !== 'undefined' && MG.busy) || !MODAL_EL.hidden || !DLG_EL.hidden || !fe().hidden || (typeof EP !== 'undefined' && EP.busy) || STAGE_EL.some((c) => c.length > 0)); }
const bannerQ = []; let bannerOn = false, bannerPoll = 0;
// one interruption at a time, at a quiet moment (interface 10/10: the screen stays calm): banners, trophies, lore
// cards and loot each wait for the others, for the first seconds of a shift and for any call you're working, and
// then come one after another at the next lull
let SHIFT_T0 = -1e9; const QUIET_MS = /[?&]mock\b/.test(location.search) && !/[?&]quiet\b/.test(location.search) ? 0 : 20000;
const MINIG = '.flashG, .photoG, .tdirG, .flareG, .stopC, .cuffG, .stakeVig, .rplG, .footG, .perG';
function quiet(me) { if (ATTRACT) return true; if (FMAP.on) return false; /* nothing pops up over the map */ if (document.querySelector(MINIG)) return false; /* nor over a hands-on moment: flares, the flashlight, the camera, the whistle */ if (performance.now() - SHIFT_T0 < QUIET_MS) return false; if (call && call.accepted) return false;
  return !((me !== 'banner' && bannerOn) || (me !== 'trophy' && trBusy) || (me !== 'lore' && loreBusy) || (me !== 'loot' && looting)); }
function banner(icon, title, sub, secret) { if (bannerQ.some((b) => b[1] === title)) return; bannerQ.push([icon, title, sub, secret]); pumpBanner(); }
function pumpBanner() {
  if (bannerOn || !bannerQ.length) return; if (stageBusy() || !quiet('banner') || loreFirst()) { if (!bannerPoll) bannerPoll = setTimeout(() => { bannerPoll = 0; pumpBanner(); }, 600); return; }
  const [icon, title, sub, secret] = bannerQ.shift(), el = $('banner'); bannerOn = true;
  el.className = 'banner' + (secret ? ' secret' : ''); el.innerHTML = '<span>' + icon + '</span><div><b>' + esc(title) + '</b><small>' + esc(sub || '') + '</small></div>'; el.hidden = false;
  clearTimeout(bannerT); bannerT = setTimeout(() => { el.hidden = true; bannerOn = false; setTimeout(pumpBanner, 2600); /* a breath between banners: back to back they read as noise */ }, 4200);
}
// loot: queued so a reveal never lands on top of a question
const lootQ = [];
function queueLoot(where, chance, min) { if (Math.random() > Math.min(1, chance * (1 + gp('loot') / 100) + (chance < 1 ? gp('loot') / 200 : 0))) return; lootQ.push([where, min]); setTimeout(runLoot, 400); }
let looting = false;
// gear with a story (PLAN100 item 27): who handed it over and why, in a line, from what earned it
function giverLine(where, item) { const w = String(where || ''), r = /^Rank (\d+)/.exec(w); if (r) return VAR.pick('giverRank', ['The supply officer signs it out to you at the cage. "Rank ' + r[1] + '. Sarge said give you the good one."', 'It\'s on your locker with a sticky note in Castillo\'s handwriting: "Rank ' + r[1] + '. Earned."', 'The supply cage slides it across. "Rank ' + r[1] + '? Congratulations. Sign here."']);
  if (/case|closed|story|chapter/i.test(w)) return 'Earned closing it. Castillo hands it over at roll call without making a speech about it.'; if (/streak|clean/i.test(w)) return 'The watch commander left it for you. Clean work gets noticed.'; return ''; }
async function runLoot() {
  if (looting || !lootQ.length) return; if (!quiet('loot') || scene || storyBusy || loreBusy || !$('modal').hidden || !$('dlg').hidden || (typeof EP !== 'undefined' && EP.busy) || document.querySelector('.tCard, .lorePop, .introCine, .gradCred, .recap')) { setTimeout(runLoot, 600); return; }
  looting = true; const [where, min] = lootQ.shift(), item = roll(S, min), isNew = !S.items[item.id];
  S.items[item.id] = (S.items[item.id] || 0) + 1; saveS(); paused = true;
  const act = await reveal(item, where, { from: giverLine(where, item), isNew, canEquip: item.slot && slotOpen(item.slot) && (S.gear || {})[item.slot] !== item.id, lockHint: item.slot && !slotOpen(item.slot) ? 'Goes in your ' + slotOf(item.slot).name + ' slot. ' + slotOf(item.slot).hint + '.' : '', sound: (notes) => { if (!S.sound) return; notes.forEach((f, i) => beep(f, .22 + (i === notes.length - 1 ? .4 : 0), 'triangle', .05, i * .09)); } });
  paused = false; looting = false; useItem(item, act); if (lootQ.length) setTimeout(runLoot, 500);
}
const slotOpen = (sid) => S.xp >= slotOf(sid).need;
function equip(item) {
  S.gear = S.gear || {}; const sl = item.slot; if (!slotOpen(sl)) { toast(slotOf(sl).name + ' slot: ' + slotOf(sl).hint + '.'); return; }
  const was = S.gear[sl]; if (was === item.id) { delete S.gear[sl]; toast('Took off: ' + item.name + '.'); } else { S.gear[sl] = item.id; toast('Equipped: ' + item.name + (was ? ' (swapped out ' + itemById(was).name + ')' : '') + '.'); }
  refreshGear(); saveS(); hud(); if (net && net.flair) net.flair(myTokens());
}
function useItem(item, act) {
  if (act === 'equip') equip(item);
  if (act === 'use') {
    if (!item.reuse) { S.items[item.id]--; if (S.items[item.id] <= 0) delete S.items[item.id]; }
    stat('used'); if (item.effect === 'shake') { BUFF.speedTo = clock + 180; BUFF.speedMul = 1.25; } if (item.effect === 'energy') { BUFF.speedTo = clock + 120; BUFF.speedMul = 1.4; } if (item.effect === 'coffee' || item.effect === 'pot') BUFF.wait += 60; if (item.effect === 'light') BUFF.light = 1.5;
    saveS(); toast(item.useText || 'Used.');
  }
}
let lockerTab = 'equip', rememberNow = null;
// dialogue portraits are rasterized in a worker and kept by design: a new speaker never stalls the dialogue (it was ~25 ms
// of main-thread work per new face). The panel slides in while the worker paints, so the face is there when it lands.
const PORT = new Map(), PORTJ = new Map(); let PORTW = null, PORTN = 0;
try { if (typeof Worker !== 'undefined' && !/[?&]noworker\b/.test(location.search)) { PORTW = new Worker(new URL('./folkw.js', import.meta.url), { type: 'module' });
  PORTW.onmessage = (e) => { const d = e.data, j = PORTJ.get(d.id); PORTJ.delete(d.id); if (!j) return; if (d.fail) { PORT.set(j.k, folkSpriteOf(j.D, 7, 0, false)); return; } const c = document.createElement('canvas'); c.width = d.w; c.height = d.h; c.getContext('2d').putImageData(new ImageData(d.a, d.w, d.h), 0, 0); PORT.set(j.k, c); }; } } catch (e) { PORTW = null; }
function portraitOf(look) { const D = look.folk || folkFromLookG(look), k = JSON.stringify(D); const c = PORT.get(k); if (c) return c; if (!PORTW) { const s = folkSpriteOf(D, 7, 0, false); PORT.set(k, s); return s; }
  if (![...PORTJ.values()].some((j) => j.k === k)) { if (PORT.size > 300) PORT.clear(); const id = ++PORTN; PORTJ.set(id, { k, D }); PORTW.postMessage({ id, D, d: 7, ph: 0, mv: false }); } return null; }
const HAND = /\b(here'?s my card|take my card|here,? take (my|a|the|this)|take this|hold onto this|keep this|this is for you|you keep it|give you (this|my))\b/i, BRIBE = /\b(gift card|cash|money|dollars|hundred|envelope|\$\d|comp|on the house|free meal|discount)\b/i;
const KEEP = [[/\bcard\b/i, 'Business card', '📇'], [/\b(case numbers?|notes?|number|address)\b/i, 'Note', '📝'], [/\b(photo|picture)\b/i, 'Photo', '📷'], [/\bkeys?\b/i, 'Spare key', '🔑'], [/\b(patch|pin|coin)\b/i, 'Keepsake', '🎖️'], [/\b(drawing|letter)\b/i, 'Letter', '✉️']];
function handOver(id, name, text) { if (!id || id === '@you' || !HAND.test(text) || BRIBE.test(text)) return; const k = KEEP.find(([re]) => re.test(text)); if (!k) return; // food and drinks are a kindness, not a keepsake
  S.keeps = S.keeps || {}; const key = k[1] + '|' + name; if (S.keeps[key]) return; S.keeps[key] = { n: k[1], i: k[2], from: name, t: Date.now() }; saveS();
  const box = document.querySelector('#dlg .dlgBox, #dlg') || document.body, to = $('bLock'), r0 = box.getBoundingClientRect(), r1 = to && to.offsetParent ? to.getBoundingClientRect() : { left: innerWidth - 60, top: innerHeight - 40, width: 0, height: 0 };
  const m = document.createElement('i'); m.className = 'handFly'; m.textContent = k[2]; document.body.appendChild(m);
  const x0 = r0.left + r0.width * .5, y0 = r0.top + 20, x1 = r1.left + r1.width / 2, y1 = r1.top + r1.height / 2;
  if (S.cfg.motion === false || !m.animate) { m.remove(); } else m.animate([{ transform: 'translate(' + x0 + 'px,' + y0 + 'px) scale(.6)', opacity: 0 }, { transform: 'translate(' + x0 + 'px,' + (y0 - 40) + 'px) scale(1.4)', opacity: 1, offset: .25 }, { transform: 'translate(' + x1 + 'px,' + y1 + 'px) scale(.7)', opacity: 1 }], { duration: 900, easing: 'cubic-bezier(.3,.6,.4,1)' }).onfinish = () => { m.remove(); if (to) { to.classList.remove('land'); void to.offsetWidth; to.classList.add('land'); } beep(990, .05, 'triangle', .03); PREM.buzz('tap'); };
  toast(k[2] + ' ' + k[1] + ' from ' + name + '. It\'s in your locker.'); }
function keepsHtml() { const K = Object.values(S.keeps || {}); if (!K.length) return ''; return '<div class="keepShelf"><b>Keepsakes</b><p>Things people handed you on the job.</p><div>' + K.sort((a, b) => b.t - a.t).map((k) => '<span>' + k.i + ' ' + esc(k.n) + '<small>' + esc(k.from) + '</small></span>').join('') + '</div></div>'; }
function locker() {
  const tabs = '<div class="lkTabs"><button type="button" data-t="equip" class="' + (lockerTab === 'equip' ? 'on' : '') + '">Equipment</button><button type="button" data-t="skills" class="' + (lockerTab === 'skills' ? 'on' : '') + '">Skills</button><button type="button" data-t="all" class="' + (lockerTab === 'all' ? 'on' : '') + '">Collection</button></div>';
  openModal('<div class="sceneHead"><b>YOUR LOCKER</b><h2>' + (lockerTab === 'equip' ? 'Gear up, ' + esc(S.cs) : lockerTab === 'skills' ? 'Training' : 'Everything you have found') + '</h2><p>' + (lockerTab === 'equip' ? 'Five slots, one item each. Duty Belt opens at Squad Leader 3 and Pocket & Carry at Guide.' : 'Five ranks, from Standard Issue to Academy Legend.') + '</p></div>' + tabs +
    (lockerTab === 'equip' ? equipHTML(S, S.xp, ST(), U().st) : lockerTab === 'skills' ? skillsHTML() : keepsHtml() + collectionHTML(S)) + '<div class="qAct"><button type="button" class="ghost" id="mClose">Close</button></div>');
  $('mClose').onclick = closeModal;
  document.querySelectorAll('.lkTabs [data-t]').forEach((b) => b.onclick = () => { lockerTab = b.dataset.t; locker(); });
  document.querySelectorAll('[data-sk]').forEach((b) => b.onclick = () => { learn(b.dataset.sk); locker(); });
  { const rb = document.getElementById('skRespec'); if (rb) rb.onclick = () => { S.skills = {}; S.respecW = weekNow(); saveS(); refreshGear(); abilitiesInit(); hud(); toast('🏋️ Retrained at the academy gym. Your points are back to spend.'); locker(); }; } // respec once a week (rec 109)
  document.querySelectorAll('.lkItem[data-i]').forEach((b) => b.onclick = () => itemCard(itemById(b.dataset.i)));
  document.querySelectorAll('.eqSlot[data-slot]').forEach((b) => b.onclick = () => slotPick(b.dataset.slot));
  document.querySelectorAll('[data-of]').forEach((b) => b.onclick = () => { S.outfit = b.dataset.of; refreshGear(); saveS(); hud(); if (net && net.flair) net.flair(myTokens()); locker(); });
}
function itemCard(it) {
  const on = Object.values(S.gear || {}).includes(it.id);
  openModal(itemCardHTML(it, S) + '<div class="qAct">' + (it.kind === 'use' ? '<button type="button" id="lkUse">Use it</button>' : it.kind === 'gear' ? '<button type="button" id="lkEq"' + (slotOpen(it.slot) ? '' : ' disabled') + '>' + (on ? 'Take it off' : slotOpen(it.slot) ? 'Equip' : slotOf(it.slot).hint) + '</button>' : '') + '<button type="button" class="ghost" id="lkBack">Back</button></div>');
  $('lkBack').onclick = locker; if ($('lkUse')) $('lkUse').onclick = () => { closeModal(); useItem(it, 'use'); }; if ($('lkEq')) $('lkEq').onclick = () => { equip(it); locker(); };
}
function slotPick(sid) {
  const sl = slotOf(sid), have = ITEMS.filter((x) => x.slot === sid && (S.items || {})[x.id]), cur = (S.gear || {})[sid];
  openModal('<div class="sceneHead"><b>' + sl.icon + ' ' + sl.name.toUpperCase() + ' SLOT</b><h2>Pick one</h2><p>' + esc(sl.hint) + '. Swapping is free.</p></div>' +
    (have.length ? '<div class="pickList">' + have.map((x) => '<button type="button" class="pickRow' + (x.id === cur ? ' on' : '') + '" data-i="' + x.id + '" style="--rc:' + RARITY[x.r].color + '"><span>' + x.icon + '</span><div><b>' + esc(x.name) + '</b><small>Rank ' + RARITY[x.r].short + ' · ' + Object.keys(x.perk).map((k) => esc(({ res: 'Response', per: 'Perception', rap: 'Rapport', com: 'Composure', tac: 'Tactics' })[k] ? (x.perk[k] > 0 ? '+' : '') + x.perk[k] + ' ' + ({ res: 'Response', per: 'Perception', rap: 'Rapport', com: 'Composure', tac: 'Tactics' })[k] : k)).join(', ') + '</small></div>' + (x.id === cur ? '<i>ON</i>' : '') + '</button>').join('') + '</div>' : '<p class="lkSum">Nothing for this slot yet. Keep patrolling: gear turns up on calls, inside buildings and in lost & found.</p>') +
    '<div class="qAct">' + (cur ? '<button type="button" class="ghost" id="spOff">Take off ' + esc(itemById(cur).name) + '</button>' : '') + '<button type="button" class="ghost" id="lkBack">Back</button></div>');
  $('lkBack').onclick = locker; if ($('spOff')) $('spOff').onclick = () => { equip(itemById(cur)); locker(); };
  document.querySelectorAll('.pickRow').forEach((b) => b.onclick = () => itemCard(itemById(b.dataset.i)));
}

// ---------- the regulars ----------
// where each one hangs out: a piece of their place's name, or a lot kind
const NPC_AT = { delgado: 'Founders Plaza', pruitt: 'Founders Park', dot: 'Night Owl', marcus: 'Bayfront Tower', okafor: 'Library', kevin: 'Meridian', rosa: "Rosa's", earl: 'Earl', reyes: 'Iron Will', kim: 'Spin City', ruth: 'Maple Court', dez: 'Community', hal: 'Marina', bobby: 'Hook', johnson: 'Riverside School', miguel: 'Church', sam: 'firestation', gus: 'Riverside Park', gerald: 'Coastline', rusty: "Rusty's", dee: 'Truck Stop', carl: 'Lock-It', lupe: 'Lunch Pail', shonda: 'Green Bin', moore: 'courthouse', barnes: 'Barnes', ray: 'Freedom', hattie: 'Clerk', ramos: 'sallyport', exhibita: 'Justice Plaza' };
let regs = [], talkedNow = {};
function placeRegulars() {
  regs.forEach((r) => W.blocked.delete(Math.floor(r.y) * N + Math.floor(r.x))); regs = []; talkedNow = {}; S.npc = S.npc || {};
  const used = new Set(NPCS.map((n) => n.name)), byLot = new Map(), lotOf = (n) => { const at = NPC_AT[n.id] || n.home; return W.lots.find((l) => (l.name || '').indexOf(at) >= 0) || W.lots.find((l) => l.kind === at) || W.lots.find((l) => l.kind === n.home); };
  learnFlowInit(); NPCS.filter((n) => n.d === W.did && LF.npcVisible(n)).forEach((n) => { const l = lotOf(n); if (l) { if (!byLot.has(l)) byLot.set(l, []); byLot.get(l).push(n); } });
  // every named place gets at least two named people; one of them may work inside
  W.lots.forEach((l) => {
    const hand = byLot.get(l) || [], need = Math.max(0, 2 - hand.length), info = (LANDMARKS[l.kind] || {}).info;
    const gen = need ? peopleFor(W.did, l, need, used, W.D.lessons, info) : [];
    l.staffNpcs = ENTER[l.kind] ? gen.filter((g) => g.inside) : [];
    hand.concat(gen.filter((g) => !l.staffNpcs.includes(g))).forEach((n) => putOutside(n, l));
  });
  regsWarm(); // the worker paints everyone's first frame while the street is still loading
}
function putOutside(n, lot) {
  const used = (x, y) => regs.some((r) => Math.floor(r.x) === x && Math.floor(r.y) === y);
  const open = lot.kind === 'park' || lot.kind === 'plaza' || lot.kind === 'parking' || lot.kind === 'lot' || lot.kind === 'railyard' || lot.kind === 'stadium';
  const cand = []; if (open) { for (let y = lot.oy + 1; y <= lot.oy + 8; y++) for (let x = lot.ox + 1; x <= lot.ox + 8; x++) if (W.walkable(x, y) && W.at(x, y) !== T.ROAD && !used(x, y)) cand.push([x, y]); }
  if (!cand.length) { const d = lot.door; for (let dy = 0; dy <= 1; dy++) for (let dx = -3; dx <= 3; dx++) { const x = d[0] + dx, y = d[1] + dy; if (W.walkable(x, y) && W.at(x, y) !== T.ROAD && !used(x, y)) cand.push([x, y]); } }
  const c = cand.length ? cand[Math.floor(Math.random() * cand.length)] : lot.door;
  regs.push({ n, x: c[0] + .5, y: c[1] + .5, face: Math.random() < .5 ? 1 : -1, ph: Math.random() * 9, lot }); W.blocked.add(c[1] * N + c[0]);
}
const COST = new Map(); let COST_V = -1;
function costumeOf(id) { const v = Object.keys(S.flags || {}).length; if (v !== COST_V) { COST.clear(); COST_V = v; } if (COST.has(id)) return COST.get(id); let m = '';
  for (const k in FALLOUT) { const f = FALLOUT[k]; if (f[0] !== id || !(S.flags || {})[k]) continue; const t = (f[1] || '') + ' ' + (f[2] || ''); m = /\b(lost (the|my|his|her) job|fired|laid off|let (him|her|me) go)\b/i.test(t) ? 'job' : /\b(lost|closed|evict|worse|hurt|gave up|moved away|alone)\b/i.test(t) ? 'down' : /\b(thank|better|back on|opened|new job|safe|proud|smil|made it|won|good news)\b/i.test(t) ? 'up' : m; }
  COST.set(id, m); return m; }
const tone = (hex, k) => { const m = /^#?([0-9a-f]{6})$/i.exec(hex || ''); if (!m) return hex; const n = parseInt(m[1], 16), c = [n >> 16, (n >> 8) & 255, n & 255], avg = (c[0] + c[1] + c[2]) / 3; return '#' + c.map((x) => Math.max(0, Math.min(255, Math.round(k > 0 ? x + (255 - x) * k * .55 + (x - avg) * k * .5 : x + (avg - x) * -k * .7 + x * k * .25)))).map((x) => x.toString(16).padStart(2, '0')).join(''); };
function costume(id, kit) { const m = costumeOf(id); if (!m || !kit) return kit; const o = Object.assign({}, kit); if (m === 'up') o.shirt = tone(kit.shirt, .35); else if (m === 'down') o.shirt = tone(kit.shirt, -.45); else if (m === 'job') { o.patch = null; o.vestText = ''; o.shirt = tone(kit.shirt, -.2); } return o; } // brighter after a win, muted after a loss, the name tag off after the job (rec 182)
function npcKit(L) { return { shirt: L.shirt, pants: L.pants, hat: L.cap ? 'cap' : L.hard ? 'helmet' : 'none', hatCol: L.cap || '#f5d000', vest: L.vest ? '#d4ff3a' : L.apron || null, vestText: '', tie: L.tie, plain: !!L.tie, patch: L.badge ? '#f5b800' : L.collar ? '#ffffff' : null }; }
function cat(sx, sy, now, g) { g = g || ctx; const t = Math.sin(now / 600) * 3; g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.ellipse(sx, sy + 1, 7, 3, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#f59e0b'; g.beginPath(); g.ellipse(sx, sy - 5, 7, 4.5, 0, 0, Math.PI * 2); g.fill(); g.beginPath(); g.arc(sx + 6, sy - 10, 4, 0, Math.PI * 2); g.fill(); g.beginPath(); g.moveTo(sx + 3, sy - 13); g.lineTo(sx + 4, sy - 17); g.lineTo(sx + 6, sy - 13); g.moveTo(sx + 7, sy - 13); g.lineTo(sx + 9, sy - 17); g.lineTo(sx + 9.5, sy - 12); g.fill(); g.strokeStyle = '#f59e0b'; g.lineWidth = 2; g.beginPath(); g.moveTo(sx - 6, sy - 6); g.quadraticCurveTo(sx - 12, sy - 10 + t, sx - 10, sy - 16 + t); g.stroke(); g.fillStyle = '#111'; g.fillRect(sx + 6, sy - 11, 1.2, 1.2); g.fillRect(sx + 8, sy - 11, 1.2, 1.2); }
// a regular's drawing options and sprite key, built once per regular (and ahead of time, so the worker can paint them)
// idle gestures (art guide: every named character has one): now and then a regular does their own small thing, Castillo
// lifts her clipboard to read it, Walsh sips his coffee, Park checks his folder, Lassiter stands with a hand on his hip
const GEST = { castillo: 'raise', walsh: 'mic', park: 'raise', lassiter: 'hip', delgado: 'up', pike: 'hip', navarro: 'raise', velvet: 'mic', rosa: 'carry' };
function gestOf(id) { if (GEST[id] !== undefined) return GEST[id]; const f = FOLK[id]; let h = 0; for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return (GEST[id] = f && f.prop && !/stop|flag/.test(f.prop) ? 'raise' : f && f.pose === 'cross' ? 'hip' : h % 2 ? 'hip' : 'cross'); }
const gestOn = (now, ph) => ((now / 1000 + (ph || 0) * 13.7) % 11) < 1.7; // about 1.7 s of every 11, each at their own moment
function regO(r) { const lk = r.n.look || {}, cv = costumeOf(r.n.id); if (r._cv !== cv) { r._cv = cv; r._o = null; r._kph = null; } const o = r._o || (r._o = Object.assign({ kit: costume(r.n.id, r.n.kit || npcKit(lk)), hair: r.n.hair || lk.hair, skin: r.n.skin || lk.skin, glasses: !!(r.n.glasses || lk.glasses), moving: false, glance: false, folk: FOLK[r.n.id] }, r.ap || (r.ap = appearOpts(r.n.id))));
  o.face = r.face; o.ph = r.ph; if (r._kph !== r.ph) { r._kph = r.ph; r._key = 'rg' + r.n.id + '|' + Math.round((r.ph || 0) * 100) + (r._cv || ''); } return o; }
const regsWarm = () => regs.forEach((r) => { if (!r.n.cat) { const o = regO(r); o.wave = false; o.gest = ''; folkWarm(o, r._key); if (FOLK[r.n.id]) { o.gest = gestOf(r.n.id); folkWarm(o, r._key); o.gest = ''; } } }); // their idle gesture too, in the worker
function regsDraw(list, vis, now) {
  regs.forEach((r) => { if (r.car) { const c = r.car, cx = (c.x - c.y) * TW / 2, cy = (c.x + c.y) * TH / 2; if (vis(cx, cy)) { c._sx = cx; c._sy = cy; /* pass 33: the iso spot as two numbers, no array per regular per frame */ const ci = c._rit || (c._rit = { d: 0, f: () => car(ctx, c._sx, c._sy, c.dir, '#8b9099', false, RNOW, NIGHT, 1) }); ci.d = c.x + c.y; list.push(ci); } }
    const rx = (r.x - r.y) * TW / 2, ry = (r.x + r.y) * TH / 2; if (!vis(rx, ry)) return; r._sx = rx; r._sy = ry; r._near = Math.hypot(r.x - P.x, r.y - P.y);
    const it = r._rit || (r._rit = { d: 0, f: () => { const sx = r._sx, sy = r._sy, near = r._near, now = RNOW; /* one reused draw item per regular (was a new object and closure each frame) */
      if (r.n.cat) cat(sx, sy, now); else { const wv = (r.waveT || 0) > performance.now(), o = regO(r); o.wave = wv; o.gest = !wv && FOLK[r.n.id] && gestOn(now, r.ph) ? gestOf(r.n.id) : ''; if (wv && !PIXELFOLK) person(ctx, sx, sy, o, now); else personFast(ctx, sx, sy, o, now, r._key); }
      if (near < 5.5) label(sx, sy - (r.n.cat ? 26 : PIXELFOLK ? 36 : 48), r.n.icon + ' ' + r.n.name, '#fde68a');
      if (!talkedNow[r.n.id] && near < 10) bubble(sx, sy - (r.n.cat ? 42 : PIXELFOLK ? 52 : 66), '💬', '#fde68a', now);
    } }); it.d = r.x + r.y; list.push(it);
  });
}
const hearts = (f) => '<span class="hearts">' + [1, 2, 3, 4, 5, 6].map((k) => '<i class="' + (k <= f ? 'on' : '') + '">★</i>').join('') + '</span>';
// ---------- going inside buildings ----------
function doorSpot(l) { if (l._ds) return l._ds; if (l.bld) return (l._ds = [l.bld.x + l.bld.w / 2, l.bld.y + l.bld.d + .05]); const b = W.buildings.find((b2) => b2.x >= l.ox && b2.x <= l.ox + 8 && b2.y >= l.oy && b2.y <= l.oy + 8); return (l._ds = !b ? [l.door[0] + .5, l.door[1] - .2] : [b.x + b.w / 2, b.y + b.d + .05]); }
// the doors you can walk into, sorted once per map into 8-tile cells, so only the doors near you are looked at
// (was every lot in the district, every frame, in two places)
function doorsNear(r) { const G = W._dg || (W._dg = (() => { const m = new Map(); W.lots.forEach((l) => { if (!ENTER[l.kind] || !l.door) return; const k = (l.door[0] >> 3) * 1024 + (l.door[1] >> 3); let a = m.get(k); if (!a) m.set(k, a = []); a.push(l); }); return m; })()), out = [];
  const x0 = (P.x - r) >> 3, x1 = (P.x + r) >> 3, y0 = (P.y - r) >> 3, y1 = (P.y + r) >> 3; for (let cx = x0; cx <= x1; cx++) for (let cy = y0; cy <= y1; cy++) { const a = G.get(cx * 1024 + cy); if (a) for (let i = 0; i < a.length; i++) out.push(a[i]); } return out; }
function doorMarks(list, vis, now) {
  if (P.inCar || P.boat) return;
  doorsNear(13).forEach((l) => { const ds = doorSpot(l), dx = ds[0], dy = ds[1]; if (Math.hypot(dx - P.x, dy - P.y) > 7) return; const q = l._dq || (l._dq = iso(dx, dy)); if (!vis(q[0], q[1])) return; list.push(l._dit || (l._dit = { d: dx + dy + 2, f: () => { const now = RNOW, k = (Math.sin(now / 300) + 1) / 2, a0 = ctx.globalAlpha; ctx.globalAlpha = a0 * (.25 + k * .25); wShape('door', q[0], q[1], 16, 8, (cg) => { cg.fillStyle = '#f5b800'; cg.beginPath(); cg.ellipse(0, 0, 16, 8, 0, 0, Math.PI * 2); cg.fill(); }); ctx.globalAlpha = a0; /* pass 51: a stamp */ bubble(q[0], q[1] - 26, '🚪', '#f5b800', now); } })); }); /* a door's spot and draw item are made once; the pulse is an alpha, not a new color string every frame */
}
// shops with hours (rec 92): businesses close at night; a locked door says when it opens. Anything a call, a story
// step or a side case needs stays open, and police, fire, medical, the diner, the motel and gas never close.
const HOURS = { cafe: [6, 20], barber: [9, 19], books: [9, 21], pizza: [11, 23], library: [9, 20], clinic: [8, 19], carwash: [7, 20], laundromat: [6, 23], nails: [10, 19], gym: [6, 22], center: [8, 21], bait: [5, 19], scrapyard: [7, 17], office: [7, 19], tower: [6, 21], bank: [9, 17], mall: [10, 21], autoshop: [8, 18], pawn: [10, 19], pharmacy: [8, 22] };
// a season ladder (L11): a second, seasonal rank from by-the-book points only (every right answer on a call), reset
// each academy term (three months), for players who like to climb again. Shown on the ID card.
const termKey = () => { const d = new Date(); return d.getFullYear() + 'T' + (Math.floor(d.getMonth() / 3) + 1); };
const SEASON_TIERS = [[0, 'Unranked'], [20, 'Bronze'], [60, 'Silver'], [140, 'Gold'], [260, 'Brass']];
function seasonAdd(res) { const k = termKey(); if (!S.season || S.season.k !== k) S.season = { k, p: 0 }; const add = (res && res.right) || 0; if (!add) return; const t0 = seasonTier(); S.season.p += add; const t1 = seasonTier(); if (t1 !== t0) setTimeout(() => banner('🏅', 'Season tier: ' + t1, 'By-the-book answers only. Resets next term.'), 2200); }
function seasonTier() { const p = (S.season && S.season.k === termKey()) ? S.season.p : 0; let n = SEASON_TIERS[0][1]; SEASON_TIERS.forEach(([v, nm]) => { if (p >= v) n = nm; }); return n; }
// radio reports scored (rec 103): on one arrival in three, you key up. A short, clear report (who, where, what) earns
// a little; rambling or leaving out where you are costs a second of everyone's channel. Never blocks the scene.
let RR_N = 0;
function radioReport(c) { if (!c || !c.where || c.pursuit || ++RR_N % 3) return; const opts = [[S.cs + ', on scene at ' + c.where + '.', 1], ['Uh, yeah, I\'m here, there\'s a guy and he\'s kind of, I\'ll update.', 0], ['On scene.', 0]].sort(() => Math.random() - .5);
  const box = document.createElement('div'); box.className = 'ntCard rrCard'; box.innerHTML = '<b>📻 Key up: tell dispatch you\'re there</b>' + opts.map((o, i) => '<button type="button" data-i="' + i + '">' + esc(o[0]) + '</button>').join(''); document.body.appendChild(box); const kill = () => box.remove(); const tm = setTimeout(kill, 9000);
  box.querySelectorAll('button').forEach((b) => b.onclick = () => { clearTimeout(tm); kill(); const o = opts[+b.dataset.i]; radio(S.cs, o[0]); if (o[1]) { award(5, 'clear radio'); stat('clearRadio'); setTimeout(() => radio('Dispatch', 'Copy, ' + S.cs + '.'), 1200); } else setTimeout(() => radio('Dispatch', rnd([S.cs + ', say your location.', S.cs + ', I need where you are.', 'Unit calling, repeat your location.'])), 1200); }); }
const weekNow = () => { const d = new Date(), j = new Date(Date.UTC(d.getUTCFullYear(), 0, 1)); return d.getUTCFullYear() + 'w' + Math.ceil(((d - j) / 864e5 + j.getUTCDay() + 1) / 7); };
function shopShut(l) { const hrs = l && HOURS[l.kind]; if (!hrs) return null; const h = hourNow(); if (h >= hrs[0] && h < hrs[1]) return null; const t = stepTarget(); if ((call && call.accepted) || (t && t.lot === l) || (t && l.name && t.name === l.name) || storyBusy || OPSM.busy) return null; return hrs[0]; }
function enterBuilding(l) { { const op = shopShut(l); if (op != null) { toast('🔒 ' + (l.name || 'Closed') + ' is closed. Opens at ' + (op > 12 ? op - 12 + ' p.m.' : op + ' a.m.') + '.'); return; } }
  stat('inside'); if (l && l.name) { S.inside = S.inside || {}; S.inside[W.did + ':' + l.name] = 1; }
  if (inside || P.inCar || P.boat) return;
  const idx = W.lots.indexOf(l), I = buildInterior(l, W, idx);
  inside = { idx, lot: l, O: { W, G, SPR, peds, traffic, citizens, infos, observes, FX, pcar, pboat, NIGHT, x: P.x, y: P.y } };
  W = I; G = I.ground; SPR = []; peds = []; traffic = []; pcar = null; pboat = null; setSun(0);
  citizens = I.citz.map((c) => Object.assign(newCitizen(), { x: c[0], y: c[1], les: rnd(I.D.lessons) }));
  const lmLes = (LANDMARKS[l.kind] || {}).info, inLes = lmLes != null && I.D.lessons.indexOf(lmLes) >= 0 ? lmLes : rnd(I.D.lessons);
  infos = I.infos.map((p) => ({ x: p[0], y: p[1], les: inLes, name: I.name, kind: 'in-' + l.kind, cool: 0 }));
  const obsLes = /warehouse|storage|lumber/.test(l.kind) ? 17 : /jail|sallyport/.test(l.kind) ? 20 : null;
  observes = I.obs.map((p) => { const les = obsLes != null && I.D.lessons.indexOf(obsLes) >= 0 ? obsLes : rnd(I.D.lessons); const o = rnd(OBSERVE[les] || [['Something looks out of place', 'door']]); return { x: p[0], y: p[1], les, text: o[0], kind: o[1], seen: false }; });
  FX = { rain: false, drops: [], birds: [], events: [], train: null, trainT: 1e9, sail: null, caches: I.caches.filter(() => Math.random() < .6), disc: {} };
  (l.staffNpcs || []).forEach((n, k) => { const st = I.staff[k]; if (st) { st.npc = n; st.kit = n.kit; st.skin = n.skin; } else { const c = I.walk[Math.floor(I.walk.length / 2)]; I.staff.push({ x: c[0] + .5, y: c[1] + .5, kit: n.kit, skin: n.skin, npc: n }); I.blocked.add(c[1] * N + c[0]); } });
  P.x = I.spawn[0]; P.y = I.spawn[1]; P.path = []; K9.x = P.x - .6; K9.y = P.y; cam.free = false;
  const [ix, iy] = iso(P.x, P.y); cam.x = ix; cam.y = iy;
  $('hDist').textContent = I.name; $('hExp').textContent = 'Inside'; beep(330, .08, 'triangle', .04); beep(440, .1, 'triangle', .04, .08);
  banner('🚪', I.name, I.blurb); ord('inside'); if (net && net.inside) net.inside(idx);
  const k = W.did + ':in:' + l.kind; if (!S.disc[k]) { S.disc[k] = 1; saveS(); award(10, 'new place'); }
}
function exitBuilding() {
  if (!inside) return; const O = inside.O, l = inside.lot;
  setSun(SUN ? SUN.len : 0);
  W = O.W; G = O.G; SPR = O.SPR; peds = O.peds; traffic = O.traffic; citizens = O.citizens; infos = O.infos; observes = O.observes; FX = O.FX; pcar = O.pcar; pboat = O.pboat;
  inside = null; const [dx, dy] = doorSpot(l); P.x = dx; P.y = dy + .8; P.path = []; K9.x = P.x - .6; K9.y = P.y; cam.free = false; relightSprites();
  $('hDist').textContent = W.D.name; $('hExp').textContent = 'Explored ' + Math.floor(exCount / exTotal * 100) + '%'; beep(440, .08, 'triangle', .04); beep(330, .1, 'triangle', .04, .08);
  if (net && net.inside) net.inside(-1);
}

// ---------- story campaign ----------
// one chapter per district; each step is a place to go and a scene that plays there, inside the world
if (S.tale !== (VTALE || TALE === 'sedan' ? TALE : 'sedan')) S.tale = VTALE || TALE === 'sedan' ? TALE : 'sedan'; /* which main story (tale.js) */ S.story = S.story || {}; S.lore = S.lore || {}; S.found = S.found || {}; S.disc = S.disc || {}; S.explored = S.explored || {}; S.mile = S.mile || {}; S.items = S.items || {}; S.npc = S.npc || {};
const chap = () => CHAPTERS.find((c) => c.d === W.did);
// side cases: S.side[id] is the step reached (absent = not taken yet); S.track is the case shown on the HUD
S.side = S.side || {}; S.track = S.track || 'main';
const sideQ = (id) => SIDE.find((q) => q.id === id);
const sideOpenNoFacts = (q) => S.unlocked.includes(q.d) && (S.story[q.req[0]] || 0) >= q.req[1] && (!q.need || q.need(S));
// side cases also wait for you to learn the district's facts (learnflow.js)
const sideOpen = (q) => sideOpenNoFacts(q) && (!LF || LF.sideFactsOK(q) || S.side[q.id] != null);
const sideAvailRaw = (q) => q.d === W.did && S.side[q.id] == null && sideOpen(q); // cheapest test first: most cases are in another district or already taken
// the cases on offer, worked out twice a second instead of three times per case per frame (markers, minimap, bubbles)
let AVC = null, AVT = 0, AVW = null;
// cases are spread out (owner's call, 2026-11-27: walking to one case, three others popped up on the way): at most two
// new cases are posted in a district at a time, their people far apart, and after you take or close one the next is
// posted only after a breather. The rest wait their turn, in story order.
const SIDE_POST_N = 2, SIDE_POST_GAP = 16, SIDE_POST_REST = 150e3, POSTED = {};
function availSet() { const now = performance.now(); if (AVC && AVW === W && now - AVT < 500) return AVC;
  const raw = SIDE.filter(sideAvailRaw), d = W.did, keep = (POSTED[d] || []).filter((id) => raw.some((q) => q.id === id));
  if (keep.length < SIDE_POST_N && Date.now() - (S.sideRest || 0) > SIDE_POST_REST) for (const q of raw) { if (keep.length >= SIDE_POST_N) break; if (keep.indexOf(q.id) >= 0) continue; const p = giverPos(q); if (!p) continue;
    if (keep.every((id) => { const o = giverPos(sideQ(id)); return !o || Math.hypot(o.x - p.x, o.y - p.y) >= SIDE_POST_GAP; })) keep.push(q.id); }
  POSTED[d] = keep; AVC = new Set(raw.filter((q) => keep.indexOf(q.id) >= 0 || q.unit)); /* a specialty unit's quest is always posted: it is the lead asking for you, not a case on the board */ AVW = W; AVT = now; return AVC; }
const sideAvail = (q) => availSet().has(q);
const sideLive = (q) => S.side[q.id] != null && S.side[q.id] < q.steps.length;
const sideClosed = (q) => S.side[q.id] != null && S.side[q.id] >= q.steps.length;
let LF = null;
function learnFlowInit() { if (LF) return; LF = installLearnFlow({ S, L, DISTRICTS, SIDE, CHAPTERS, NPCS2, sideClosed, sideOpenNoFacts, formatQ: (les) => VAR.formatQ(les), actify: (qs, sh) => VAR.actify(qs, sh), banner: (...a) => banner(...a), placeRegulars: () => placeRegulars(), W: () => W, P: () => P, dialogue: (...a) => dialogue(...a), sayAs: (...a) => sayAs(...a), award: (...a) => award(...a), stat: (...a) => stat(...a),
  free: () => !!W && !inside && !scene && !call && !PUR && !storyBusy && !paused && $('dlg').hidden && $('modal').hidden && !ATTRACT && !OPSM.busy && !(DE && DE.isOpen && DE.isOpen()),
  moving: () => !!(P.path && P.path.length) || !!(P.inCar && Math.abs(P.speed || 0) > .2) || !!P.moving }); }
function activeQ() {
  const t = S.track !== 'main' ? sideQ(S.track) : null, mk = (q) => ({ side: true, q, i: S.side[q.id], step: q.steps[S.side[q.id]], title: q.title });
  if (t && t.d === W.did && sideLive(t)) return mk(t);
  const c = chap(); if (c) { const i = S.story[c.d] || 0; if (i < c.steps.length) {
    // scenes added to a chapter play before the step they lead into (S.storyX counts them), so S.story keeps its old meaning for saves and unlocks
    const pre = c.steps[i].pre; if (pre) { let x = (S.storyX && S.storyX[c.d]) || 0; while (x < pre.length && !stepOn(pre[x])) x++; if (x < pre.length) return { side: false, q: c, i, x, pre: true, step: pre[x], title: c.title }; }
    return { side: false, q: c, i, step: c.steps[i], title: c.title }; } }
  const o = sideIn(W.did).find(sideLive); return o ? mk(o) : null;
}
// side cases grouped by district, in their usual order: activeQ runs a few times a frame and only needs this district's
let SBD = null, SBDN = -1;
function sideIn(d) { if (SBDN !== SIDE.length) { SBD = new Map(); for (const q of SIDE) { let a = SBD.get(q.d); if (!a) SBD.set(q.d, a = []); a.push(q); } SBDN = SIDE.length; } return SBD.get(d) || []; }
const chStep = () => { const a = activeQ(); return a ? a.step : null; };
// a step's lot never moves, so it is looked up once per step and map (stepTarget runs a dozen times a frame; this scanned every lot each time)
const STEPLOT = new WeakMap();
function stepLot(st) { if (!st) return null; const outW = inside ? inside.O.W : W, c = STEPLOT.get(st); if (c && c.W === outW) return c.lot; const lot = outW.lots.find((l) => (l.name || '').indexOf(st.at) >= 0) || outW.lots.find((l) => l.kind === st.at.toLowerCase()) || null; STEPLOT.set(st, { W: outW, lot }); return lot; }
// where the waypoint is, in the current map's coordinates
function stepTarget() {
  const st = chStep(); if (!st) return null; const lot = stepLot(st); if (!lot) return null;
  if (inside) { if (st.inside && inside.lot === lot) { const c = storyCharSpot(); return { x: c[0], y: c[1], here: true }; } return { x: W.door[0], y: W.door[1], exit: true }; }
  if (st.npc && !st.inside) { const r = regs.find((x) => x.n.id === st.npc); if (r) return { x: r.x, y: r.y + .9, lot }; }
  const [dx, dy] = doorSpot(lot); return { x: dx, y: dy + .6, lot, door: st.inside };
}
function storyCharSpot() { const w = W.walk, sp = W.spawn; let best = w[0], bd = 1e9; w.forEach((t) => { const d = Math.abs(Math.hypot(t[0] - sp[0], t[1] - sp[1]) - 3.2); if (d < bd && !W.blocked.has(t[1] * N + t[0])) { bd = d; best = t; } }); return [best[0] + .5, best[1] + .5]; }
let storyBusy = false, storyCool = 0;
const offerNo = {};
// where a side case's giver waits: a regular at their usual spot, or a one-off person at the case's own place (giverAt)
const GSPOT = {};
// regulars by id: four callers ask for every open side case every frame; the list only changes by push or replacement
let RGM = null, RGR = null, RGL = -1;
// trust you can see (owner's call, 2026-11-27: everything satisfying): when someone trusts you more, the pips by their
// name fill with a pop and the strip says so while you're talking; out on the street a heart rises from them, with a
// chime that climbs with each level. Feeds the regulars (S.npc) and reads the conversation and the street.
const HEARTS = []; let DLG_TRUST = null;
const trustVal = (id) => (id && id !== '@you' && ((S.npc || {})[id] != null || NPCS.some((n) => n.id === id)) ? Math.max(0, Math.min(6, (S.npc || {})[id] || 0)) : null);
function trustFx(id, from, to) { if (!(to > from)) return; const rr = regOf(id), n = NPCS.find((x) => x.id === id) || (rr && rr.n) || TEMP[id] || CAST[id], nm = n && n.name;
  if (!$('dlg').hidden && DLG_TRUST && DLG_TRUST.id === id) { DLG_TRUST.set(to, true); if (rememberNow) rememberNow(nm ? nm + ' trusts you a little more' : 'They trust you a little more'); }
  else { const r = rr; if (r && !inside) HEARTS.push({ x: r.x, y: r.y, t: performance.now(), n: to }); if (S.sound) { const f = 587 * Math.pow(2, to / 12); beep(f, .12, 'sine', .028); beep(f * 1.5, .22, 'sine', .022, .11); } }
  PREM.buzz('tap'); }
function trustSet(id, to) { const from = (S.npc || {})[id] || 0; S.npc[id] = Math.max(0, Math.min(6, to)); trustFx(id, from, S.npc[id]); return S.npc[id]; }
function regOf(id) { if (RGR !== regs || RGL !== regs.length) { RGM = new Map(); for (const r of regs) if (!RGM.has(r.n.id)) RGM.set(r.n.id, r); RGR = regs; RGL = regs.length; } return RGM.get(id); }
function giverPos(q) {
  const r = regOf(q.giver); if (r) return r; if (!q.giverAt || !W || q.d !== W.did || inside) return null;
  const c = GSPOT[q.id]; if (c && c.w === W) return c; const l = W.lots.find((x) => (x.name || '').indexOf(q.giverAt) >= 0); if (!l) return null;
  const [dx, dy] = doorSpot(l), p = { x: dx + .8, y: dy + 1.2, w: W }; GSPOT[q.id] = p; return p;
}
const giverName = (id) => { const n = NPCS.find((x) => x.id === id) || CAST[id] || TEMP[id]; return n ? n.name : id; };
function offerSide(q) {
  storyBusy = true; paused = true; P.path = []; LASTCHOICE = null;
  // the opening scene (cinema.js): the camera finds them, the case's name comes up, and they say their first line
  const at = giverPos(q), fi = q.offer.findIndex((ln) => ln[0] === q.giver && typeof ln[1] === 'string' && !ln[2]);
  { const em = emoOf(q), MO = { funny: 'humor', tense: 'tension', sad: 'heartbreak', gray: 'mystery', triumph: 'hope', warm: 'dawn' };
    SC.side('open', { id: q.id, at: q.giverAt || (q.steps[0] || {}).at || '', district: DISTRICTS[q.d] && DISTRICTS[q.d].name, title: q.title, blurb: q.blurb, who: q.giver, line: fi >= 0 ? q.offer[fi][1] : null, mood: MO[em] || 'mystery' }, (said) => offerSideQ(q, said ? fi : -1)); }
}
function offerSideQ(q, skip) {
  const lines = q.offer.filter((_, i) => i !== skip).concat([['choice', [{ t: 'Take the case', accept: true }, { t: 'Not right now', reply: [[q.giver, 'No problem. You know where to find me.']] }]]]);
  dialogue(lines, () => {
    storyBusy = false; paused = false; storyCool = 1.5;
    AVC = null; if (LASTCHOICE && LASTCHOICE.accept) { S.side[q.id] = 0; S.sideRest = Date.now(); /* a breather before the next case is posted */ S.track = q.id; saveS(); music.sting('accept'); banner('📁', 'Side case opened: ' + q.title, q.blurb); objectiveFlash(); }
    else offerNo[q.id] = performance.now() + 90000;
  });
}
// quest pay (owner's call, 2026-12-02): the main story and every side case, finished, bring a cadet to about rank 70 and
// no further; the last thirty ranks come from the street (calls, patrol, training). Each case keeps its own size against
// the others; the whole budget is scaled to fit, worked out from what the cases actually pay (so a new case added later
// shares the same budget instead of pushing it past 70). Rank 70 starts at 5,460 RP; the goal sits inside rank 70.
const QUEST_RP_GOAL = 5500; let QSC = null;
function questScale() { if (QSC && QSC.n === SIDE.length) return QSC.k; let raw = 0;
  const quizN = (steps) => (steps || []).reduce((n, st) => n + (st && st.quiz ? Math.min(3, st.quiz.n || 2) : 0), 0);
  SIDE.forEach((q) => { raw += ((q.reward || {}).rp || 100) * 1.2 + quizN(q.steps) * 20; }); /* the way you close it pays up to 1.2x; each question right pays 20 */
  CHAPTERS.forEach((c) => { const st = c.steps || []; raw += ((st[st.length - 1] || {}).reward || {}).rp || 0; raw += quizN(st) * 20; });
  QSC = { n: SIDE.length, k: Math.min(1, QUEST_RP_GOAL / Math.max(1, raw)), raw }; return QSC.k; }
const questRP = (rp) => Math.max(rp > 0 ? 5 : 0, Math.round((rp || 0) * questScale()));
function sideDone(q) { S.sideRest = Date.now(); AVC = null;
  { const e = emoOf(q); if (e) { S.lastEmo = e; if (HEAVY_EMO[e]) PACE.heavy('quest'); } } // a hard case is followed by a quiet moment, and the next case the city points to feels different
  { const w = q.steps.slice().reverse().find((x) => x.who && !/castillo|velvet/.test(x.who)); if (w) VAR.questDone(q, w.who); }
  UNITX.questDone(q); const rw = q.reward || {}, wy = WAYS.close(q, rw); if (S.track === q.id) S.track = 'main'; AVC = null; saveS();
  // the payoff scene (cinema.js): the last person you helped, their closing line (the one that fits what you chose), the case's name, a stamp
  const last = q.steps[q.steps.length - 1] || {}, wv = (q.steps.slice().reverse().find((x) => x.who && !/castillo|velvet/.test(x.who)) || {}).who, fl = S.flags || {};
  const said = (last.say || []).filter((ln) => ln[0] === wv && typeof ln[1] === 'string'), pick = said.find((ln) => ln[2] && ln[2].if && fl[ln[2].if]) || said.find((ln) => !ln[2]) || said[0];
  const at = (wv && regOf(wv)) || giverPos(q) || P;
  { const em = emoOf(q), MO = { funny: 'humor', tense: 'resolve', sad: 'aftermath', gray: 'aftermath', triumph: 'triumph', warm: 'hope' }, lastAt = ((q.steps[q.steps.length - 1] || {}).at) || q.giverAt || '';
    // their closing statement (closings.js, loaded when a case first closes): how they feel about you and how it came out
    const go = (cl) => SC.side('close', { id: q.id, at: lastAt, district: DISTRICTS[q.d] && DISTRICTS[q.d].name, title: q.title, who: (cl && cl.who) || wv || q.giver, saga: !!q.saga, mine: CADET.close(em), mood: MO[em] || 'resolve', close: cl }, () => sideDoneCard(q, rw, wy));
    import('./closings.js').then((m) => go(m.closingFor(q.id, S.flags || {}, (S.ways || {})[q.id]))).catch(() => go(null)); }
}
function sideDoneCard(q, rw, wy) { music.sting('done');
  const n = SIDE.filter(sideClosed).length;
  if (rw.title) { S.titles = S.titles || {}; S.titles[rw.title] = 1; }
  openModal('<div class="chEnd side' + (q.saga ? ' saga' : '') + '"><span class="chKick">' + (q.saga ? 'Story arc complete' : q.sig ? 'Signature case closed' : 'Side case closed') + (rw.title ? ' · title: ' + esc(rw.title) : '') + '</span><h2>' + esc(q.title) + '</h2><p>' + esc(DISTRICTS[q.d].name) + '</p><div class="chStamp">CASE CLOSED</div>' + wy.html + '<p class="chNext">' + n + ' of ' + SIDE.length + ' side cases closed. People remember how you handled this one.</p></div><div class="qAct"><button type="button" id="mDone">Back to patrol</button></div>');
  good(); $('mDone').onclick = () => { closeModal(); award(questRP(wy.rp), 'side case'); if (rw.loot) queueLoot('Side case: ' + q.title, 1, rw.loot); };
}
function storyUpdate(dt) {
  storyCool -= dt; if (storyBusy || scene || storyCool > 0 || !$('modal').hidden || heldByLeave() || CIN.on) return; // a cutscene finishes first
  if (!inside && !P.inCar) for (const q of SIDE) { if (!sideAvail(q) || (offerNo[q.id] || 0) > performance.now()) continue; /* offered when you walk up, not when you drive past */ const r = giverPos(q); if (r && Math.hypot(r.x - P.x, r.y - P.y) < 1.8) { offerSide(q); return; } }
  const st = chStep(), t = stepTarget(); if (!st || !t) return;
  if (t.exit || t.door) return; // walk to the door; the scene starts once inside
  if (Math.hypot(t.x - P.x, t.y - P.y) < (t.here ? 1.9 : 2.4)) playStep(st);
}
// a scene: letterboxed dialogue over the live world, then questions framed by the scene, then the wrap-up
S.flags = S.flags || {};
const condOk = (l) => { const c = l[2]; if (!c || typeof c !== 'object') return true; if (c.if && !S.flags[c.if]) return false; if (c.unless && S.flags[c.unless]) return false; return true; };
// choices change the world: a flag remembered for later scenes, community trust, and how the regulars see you
let LASTCHOICE = null;
// your partner reacts right after a choice that matters, in a few words, not only in the debrief (Baldur's Gate 3's
// approval moments). Now and then, never twice in a minute, and only with a partner along.
let PBEAT = 0;
function partnerBeat(o) { const pt = typeof VAR !== 'undefined' && VAR.partner && VAR.partner(); if (!pt || !o || performance.now() - PBEAT < 60000) return; const bad = o.bad || o.good === 0 || o.trust < 0, good = !bad && (o.good || o.trust > 0); if (!bad && !good) return; if (Math.random() > (bad ? .6 : .3)) return;
  PBEAT = performance.now(); const line = bad ? rnd(['...Okay. Your call.', 'Hm.', 'We\'re going to talk about that one.', 'That\'s not how I\'d have done it.', 'Noted.']) : rnd(['Nice.', 'Good call.', 'That\'s the one.', 'Mm-hm. Smooth.', 'See, that\'s why I ride with you.']);
  setTimeout(() => radio(ptnName(pt), line), 900); }
// "This will come back" (Telltale's "they'll remember", cutscene rec 158): a choice the city will pay off later gets a
// small steel pin on the dialogue panel for two seconds, so the player knows it mattered without being told how.
// Loop: choose -> the city remembers; reads the fallout table and the story's flags, feeds the journal's memory rows.
let RMB_T = 0, SFLAGS = null; /* flags the main story and side cases set, worked out once */
const storyFlags = () => SFLAGS || (SFLAGS = new Set((JSON.stringify([CHAPTERS, SIDE]).match(/"set":"[^"]+"/g) || []).map((x) => x.slice(7, -1))));
// the callback flash (rec 159): the moment you chose, gray and still for a second, before it comes back
function callbackFlash(said) { if (!said) return; const el = document.createElement('div'); el.className = 'cbFlash'; el.innerHTML = '<p><small>Earlier</small>\u201c' + esc(said) + '\u201d</p>'; document.body.appendChild(el); requestAnimationFrame(() => el.classList.add('on')); setTimeout(() => { el.classList.remove('on'); setTimeout(() => el.remove(), 500); }, S.cfg.motion === false ? 900 : 1500); }
function remembered() { const now = performance.now(); if (now - RMB_T < 4000) return; RMB_T = now; const p = document.querySelector('#dlg .dlgPanel') || $('dlg'); if (!p) return; const m = document.createElement('div'); m.className = 'rmbMark'; m.innerHTML = '<i>📌</i> This will come back.'; p.appendChild(m); setTimeout(() => m.remove(), 2600); if (S.sound && music.sting) music.sting('remember'); if (navigator.vibrate && S.cfg && S.cfg.buzz !== false) try { navigator.vibrate(12); } catch (e) {} }
function applyChoice(o) {
  LASTCHOICE = o;
  if (o.set) { S.flags[o.set] = Date.now(); if (FALLOUT[o.set] || storyFlags().has(o.set)) { remembered(); if (o.t) { S.flagWhy = S.flagWhy || {}; S.flagWhy[o.set] = String(o.t).slice(0, 120); } (S.flagSh = S.flagSh || {})[o.set] = MEM.shiftNo; /* when you chose it: payoffs wait at least a shift (PLAN100 item 41) */ } }
  if (o.trust) blockTrust(o.trust);
  if ((o.trust < 0 || o.bad) && call && call.accepted && call.where && !call.pursuit) { S.mend = S.mend || {}; const k = W.did + ':' + call.where; if (!S.mend[k]) S.mend[k] = { x: call.x, y: call.y, where: call.where, did: W.did, sh: MEM.shiftNo, t: call.title || '' }; } // a call that went badly can be mended later (rec 89)
  if (o.trust > 0) { const nod = PART.street(); if (PART.last && PART.last.w.indexOf('street') > 0 && Date.now() - PART.last.at < 50) { ptnHud(true); const pt = VAR.partner(); if (nod && pt) setTimeout(() => radio(ptnName(pt), nod), 1800); } } /* your partner sees it */
  if (o.trust) { S.trust[W.did] = Math.max(0, Math.min(100, (S.trust[W.did] == null ? 50 : S.trust[W.did]) + o.trust * 4 * (o.trust > 0 && hasSk('com2') ? 1.5 : 1))); }
  if (o.npc) Object.keys(o.npc).forEach((id) => { trustSet(id, (S.npc[id] || 0) + o.npc[id]); cellCheck(id); });
  saveS();
}
// ---------- cinematic scenes ----------
// dialogue(lines, done, opts) plays a letterboxed scene over the live world. Line types:
//   [speakerId, text, cond?]      a spoken line (speaker from CAST, NPCS or TEMP); '(over the radio)' marks radio
//   ['narr', text]                narration, no portrait
//   ['choice', [{ t, reply, ... }]] the player chooses; each option can set flags, trust and friendships
//   ['q', question, speakerId]    a chapter question asked inside the scene; the speaker reacts to the answer
//   ['fx', fn]                    run something mid-scene
// opts: { focus: [x, y], zoom, kicker } frames the camera on the scene and labels it.
const TEMP = Object.assign({}, SIDE_CAST, SAGA_CAST, TALE_CAST, ACT2_CAST, SIG_CAST, EXP_CAST, MAIN_CAST, ARC_CAST, UNIT_CAST, RARE_CAST); Object.keys(DPEOPLE).forEach((k) => { if (k === 'castillo' || k === 'velvet') return; const p = DPEOPLE[k]; TEMP[k] = { name: p.name, icon: p.icon, role: p.role, look: p.look }; }); // the district casts
// after a right answer: praise, then a tip about something else worth doing nearby
function hintLine() {
  const opts = [], nm = (id) => giverName(id);
  const av = inside ? [] : SIDE.filter(sideAvail); if (av.length) { const dif = contrast(av.filter((x) => VAR.offerOK(x, av)), S.lastEmo), q = rnd(dif.length ? dif : contrast(av, S.lastEmo)); opts.push(nm(q.giver) + ' has been asking for an officer. Look for the blue mark.', 'Word is ' + nm(q.giver) + ' could use a hand. Might be worth a stop.'); }
  const live = SIDE.filter((q) => sideLive(q) && S.track !== q.id); if (live.length) { const q = rnd(live); opts.push('Don\'t forget "' + q.title + '". Next up: ' + q.steps[S.side[q.id]].goal.toLowerCase() + '.'); }
  try { const m = L.districtMastery(S, W.did); if (!m.ready) opts.push((m.facts.total - m.facts.done) + ' facts left in ' + W.D.name + ' before your Final Call. Navarro runs fact drills from the City board.'); else opts.push('You\'re cleared for the ' + W.D.name + ' Final Call. Open the City board when you\'re ready.'); } catch (e) {}
  if (citizens.length) opts.push('There\'s a citizen out there flagging down an officer. Keep an eye out for the yellow question mark.');
  const un = SIDE.filter((q) => q.d === W.did && !sideOpen(q)).length; if (un) opts.push('Keep the main case moving and more people in ' + W.D.name + ' will start trusting you with their problems.');
  if (S.x6) opts.push('You\'re still X6. Go X8 when you want calls again.');
  return opts.length ? rnd(opts) : 'Keep it up.';
}
// how people really answer: a right answer gets a word or two; a correction stalls a beat, then gives the reason
const PRAISE = ['Yep. That\'s it.', 'There you go.', 'That\'s the one.', 'Right. By the book.', 'Mm-hm. Exactly.', 'Good.'];
const CORRECT = ['No. Thing is:', 'Close, but no.', 'Not quite. The way it works:', 'Hm. No. The book says:', 'Well, no.'];
const CINE = { on: false, x: 0, y: 0, z: 1, z0: 1, back: 0, sp: 1 };
// a directed shot (cinema.js): aim the camera at a spot with its own glide speed, or put it there at once
function cineGo(x, y, z, sp, snap) { const [ix, iy] = iso(x, y); CINE.on = true; CINE.x = ix; CINE.y = iy - 18; CINE.z = Math.min(2.2, Math.max(.6, z || 1.5)); CINE.back = 0; CINE.sp = sp || 1; if (snap) { cam.free = true; cam.x = CINE.x; cam.y = CINE.y; cam.z = CINE.z * (cam.zMul || 1); } }
function cineFocus(x, y, z) { const [ix, iy] = iso(x, y); CINE.on = true; CINE.x = ix; CINE.y = iy - 18; CINE.z = Math.min(2.2, Math.max(cam.zUser, z || (innerWidth < 600 ? 1.35 : 1.7))); CINE.back = 0; }
// arrival shots (rec 142): the first time you find a named place, the camera eases onto its door for a moment and
// back, so the place registers. Only on foot or stopped, never over a call or a scene, at most once a minute.
let ARR_T = 0;
// Castillo's warnings (rec 167): before a kind of call that goes wrong in a known way, one line from her on the radio.
// Each kind at most once every three shifts. Reads the call title and the shift count; feeds the fact checks after.
const WARN = [[/weapon|gun|knife|armed|shots/i, 'gun', 'This is how these go: watch the hands, not the face. Hands kill.'], [/domestic|family fight|couple|argument/i, 'dv', 'Domestics turn fast. Separate them, and don\'t stand between anybody and a kitchen.'], [/pursuit|fled|fleeing/i, 'pur', 'Pursuits end two ways. Make sure yours ends the boring way.'], [/robbery|burglary in progress|break-in/i, 'rob', 'Don\'t run in. Wait for cover. He might still be inside.'], [/crash|collision|wreck/i, 'crash', 'Park upstream, lights on. The second crash is the one that gets us.']];
// captions on key words (rec 152): plates, times and street addresses said in a conversation go into the case notebook
// as they're said, with a small mark, so the player doesn't have to write them down. Each value once.
const KEYW = /\b([A-Z]{2,3}[- ]?\d{3,4}|\d{1,2}:\d{2}\s?(?:a\.m\.|p\.m\.|am|pm)?|\d{2,5} [A-Z][a-z]+ (?:Street|St|Avenue|Ave|Road|Rd|Drive|Dr|Lane|Ln|Court|Ct|Way|Boulevard|Blvd))\b/g; const KEYSEEN = new Set();
// lore on tap (rec 171): when a line names something your Field Journal has a page on (a person, a place, a story),
// a small chip appears on the panel; tap it for the page, without leaving the conversation.
let LORE_RE = null;
function loreChip(t) { if (!LORE_RE) { const ts = LORE.filter((l) => l.title && l.title.length > 4).map((l) => l.title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')); LORE_RE = ts.length ? new RegExp('\\b(' + ts.join('|') + ')\\b') : /$^/; } const m = String(t || '').match(LORE_RE); if (!m) return; const L0 = LORE.find((l) => l.title === m[1]); if (!L0 || !(S.lore || {})[L0.id]) return;
  const p = document.querySelector('#dlg .dlgPanel'); if (!p || p.querySelector('.loreChip')) return; const b = document.createElement('button'); b.type = 'button'; b.className = 'loreChip'; b.innerHTML = '<i>📖</i> ' + esc(L0.title); p.appendChild(b); const kill = setTimeout(() => b.remove(), 6000);
  b.onclick = (e) => { e.stopPropagation(); clearTimeout(kill); b.remove(); const c = document.createElement('div'); c.className = 'ntCard loreCard'; c.innerHTML = '<b>' + esc(L0.title) + '</b><p>' + esc(L0.text) + '</p><button type="button">Close</button>'; document.body.appendChild(c); c.querySelector('button').onclick = (e2) => { e2.stopPropagation(); c.remove(); }; setTimeout(() => c.remove(), 15000); }; }
function keyNotes(t) { if (!/\d/.test(t || '')) return; /* no digit, no plate, time or address: skip the big pattern */ const m = String(t || '').match(KEYW); if (!m) return; const fresh = m.filter((x) => !KEYSEEN.has(x)); if (!fresh.length) return; fresh.forEach((x) => KEYSEEN.add(x)); if (KEYSEEN.size > 400) KEYSEEN.clear(); try { CASE.note('Noted: ' + fresh.join(', ')); } catch (e) {} const p = document.querySelector('#dlg .dlgPanel'); if (p) { const n = document.createElement('div'); n.className = 'rmbMark keyMark'; n.innerHTML = '<i>📝</i> ' + esc(fresh.join(' · ')); p.appendChild(n); setTimeout(() => n.remove(), 2600); } }
function castilloWarn(c) { if (!c || !c.title || c.accepted) return; const w = WARN.find((x) => x[0].test(c.title)); if (!w) return; S.warned = S.warned || {}; if (MEM.shiftNo - (S.warned[w[1]] || -9) < 3) return; S.warned[w[1]] = MEM.shiftNo; setTimeout(() => radio('Sgt. Castillo', w[2]), 1800); }
function arrivalShot(l) { const d = l && (l.door || [l.x, l.y]); if (!d || S.cfg.motion === false || (call && call.accepted) || scene || storyBusy || CIN.on || performance.now() - ARR_T < 60000 || (P.inCar && (P.vel || 0) > .5)) return; ARR_T = performance.now();
  cineFocus(d[0] + .5, d[1] + .5, innerWidth < 600 ? 1.5 : 1.85); setTimeout(cineRelease, 1700); }
function cineRelease() { CINE.sp = 1; if (!CINE.on) return; CINE.on = false; CINE.back = 1; }
function cineCam(dt) {
  if (!S.cfg || S.cfg.motion === false) { if (CINE.on) { cam.x = CINE.x; cam.y = CINE.y; } cam.z = (CINE.on ? CINE.z : cam.zUser); if (!CINE.on && CINE.back > 0) { CINE.back = 0; cam.free = false; } return; }
  if (PUNCHT > 0) { PUNCHT -= dt; cam.zMul = 1 + .03 * Math.sin(Math.max(0, PUNCHT) / .45 * Math.PI); if (PUNCHT <= 0) cam.zMul = 1; } // the good-call punch-in
  // one place eases the zoom, so cinematics, punch-ins, settings and resizes can never snap it
  const sp = CINE.on ? CINE.sp || 1 : 1, k = 1 - Math.exp(-dt * 2.6 * sp), kz = 1 - Math.exp(-dt * 3.2 * sp);
  if (CINE.on) { cam.free = true; cam.x += (CINE.x - cam.x) * k; cam.y += (CINE.y - cam.y) * k; }
  else if (CINE.back > 0) { CINE.back -= dt * 1.2; if (CINE.back <= 0) cam.free = false; }
  const tz = (CINE.on ? CINE.z : cam.zUser) * (cam.zMul || 1); if (Math.abs(tz - cam.z) < .0008) cam.z = tz; else cam.z += (tz - cam.z) * kz;
}
function zoomTarget() { return CINE.on ? CINE.z : cam.zUser; }
function scoreAnswer(q, ans, retry) {
  if (q && q._hint) retry = true; /* a hinted answer counts, without the combo */
  const ok = L.isRight(q, ans), isRev = ok && q.fid && ((S.fmiss || {})[q.fid] || ((S.fdue || {})[q.fid] && Date.now() >= S.fdue[q.fid])), r0 = isRev ? L.readiness(S).pct : 0, rev = L.record(S, q, ok && !(q._hint >= 2)); SS.answered++; /* two hints or more: the fact comes back for review */
  if (rev) { const r1 = L.readiness(S).pct; setTimeout(() => toast('📻 Review: that one\'s fixed. Readiness ' + r0 + '% → ' + r1 + '%' + ((S.frev || {})[q.fid] > 1 ? ' · locked in a little more' : '') + '.'), 1600); } // review in the flow: the meter moves where you can see it if (ok) TG.bump('r'); if (LF) LF.answered();
  if (ok && retry) { SS.right++; stat('right'); stat('retryRight'); COMBO = 0; good(); }
  else if (ok) { SS.right++; stat('right'); S.bestCombo = Math.max(S.bestCombo || 0, COMBO + 1); COMBO++; if (COMBO >= 3 || q.scen || (q.diff || 0) >= 3 || isRev) hitPause(COMBO >= 5 ? 160 : 120); bestCombo = Math.max(bestCombo, COMBO); ord('right'); if (COMBO === 5) ord('streak'); good(); } else { COMBO = 0; bad(); }
  comboHud(); return ok;
}
// ---------- dialogue presentation: live portraits, voiced typewriter, rich text, tone-tagged choices, log, auto and skip ----------
const DLG_LOG = []; let DLG_HIDE_T = 0, DLG_LIVE = null;
const hashStr = (s) => [...String(s)].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, 7);
// how a speaker looks in their portrait (null: use their icon)
// the look of anyone without a hand-made design, worked out from who they are (persona.js): the same look on the map and
// in the dialogue portrait. Officers wear the uniform (with their rank), managers dress like managers, residents like
// residents, and a woman reads as a woman and a man as a man.
const CLOOK = new Map();
// the hand-made designs of women get the same small face cues (lashes, lip colour) as everyone else
{ const named = Object.assign({}, CAST, TEMP); NPCS.forEach((n) => { named[n.id] = n; }); Object.keys(FOLK).forEach((id) => { const n = named[id]; if (n && n.name && persona(n.name, n.role, id).sex === 'f') FOLK[id] = Object.assign({}, FOLK[id], { fem: 1 }); }); }
function castLook(id) {
  const t = TEMP[id]; if (!t) return null; const ck = id + '|' + t.name; let lk = CLOOK.get(ck); if (lk) return lk;
  const P = persona(t.name, /^Caller ·/.test(t.role || '') ? '' : t.role, id); /* a caller's look comes from who they are, not from where they called */ if (P.animal) { CLOOK.set(ck, null); return null; }
  const h = hashStr(id + t.name), L = t.look || {};
  lk = { ph: h % 997, shirt: L.shirt || ['#c0392b', '#2e86de', '#16a085', '#8e44ad', '#e67e22', '#2c3e50', '#d35400', '#27ae60'][h % 8], pants: L.pants, skin: L.skin || ['#f1c27d', '#e0ac69', '#c68642', '#8d5524', '#ffdbac', '#a0662f'][(h >> 3) % 6],
    hair: L.hair || (P.age === 'elder' ? ['#9a9a9a', '#d1d5db', '#e5e7eb'] : ['#2b1d14', '#5a3825', '#1a1a1a', '#b07b3c', '#3b2416'])[(h >> 5) % (P.age === 'elder' ? 3 : 5)], sex: P.sex, job: P.job, kid: P.age === 'kid', age: P.age === 'elder' ? 'elder' : P.age === 'teen' ? 'teen' : undefined, young: P.age === 'young' ? 1 : undefined, old: P.age === 'young' ? false : undefined, folk: FOLK[id] };
  if (P.job === 'officer') { const nm = t.name || ''; lk.kit = { shirt: L.shirt || '#22355e', pants: L.pants || '#1b2a4a', hat: /^(lt|lieutenant|capt|captain|chief)\b/i.test(nm) || (P.sex === 'f' && L.hat !== 'helmet') ? 'none' : /* a woman's hair shows: no cap over it */ L.hat && L.hat !== 'headset' ? L.hat : 'cap', hatCol: L.hat === 'helmet' ? '#111827' : '#16213d', patch: '#f5b800' }; lk.rank = /^(capt|captain|chief)\b/i.test(nm) ? 8 : /^(lt|lieutenant)\b/i.test(nm) ? 6 : /^(sgt|sergeant)\b/i.test(nm) ? 5 : /^(cpl|corporal)\b/i.test(nm) ? 3 : 0; }
  if (CLOOK.size > 600) CLOOK.clear(); CLOOK.set(ck, lk); return lk;
}
function portraitLook(id) {
  if (String(id).startsWith('v_')) return null; // an inner voice shows its subject's icon, never a face
  if (PLOOK[id]) return PLOOK[id];
  if (id === '@you') return meBase();
  if (id === '@you:grad') { const b = meBase(); return Object.assign({}, b, { folk: undefined, kit: Object.assign({}, b.kit || {}, { shirt: '#1b2a4a', pants: '#141f38', hat: 'cap', hatCol: '#0f1830', patch: '#d4a537' }) }); } // dress blues, for the graduation
  if (id === '@you:off') { const o = S.offDuty; S.offDuty = true; try { return meBase(); } finally { S.offDuty = o; } } // the cadet at home, out of uniform
  const c = CAST[id]; if (c && c.look) return { kit: c.look, skin: c.skin, hair: '#1a1a1a', folk: FOLK[id] };
  const n = NPCS.find((x) => x.id === id); if (n) { if (n.cat) return { cat: true }; const lk = n.look || {}, r = regs.find((x) => x.n.id === id); return { kit: costume(id, n.kit || npcKit(lk)), hair: n.hair || lk.hair, skin: n.skin || lk.skin, ph: r ? r.ph : undefined, folk: FOLK[id] }; }
  if (TEMP[id]) return castLook(id);
  return null;
}
// a speaker's accent colour and voice (pitch, timbre) stay the same every time you meet them
function speakerStyle(id, lk) {
  let col; const h = hashStr(id); const vc = SUBJ.col(id); if (vc) return { col: vc, f: 120, wave: 'sine', voice: true }; col = id === '@you' ? '#c9d2dc' : CAST[id] ? '#c9d2dc' : lk && (lk.kit ? lk.kit.shirt : lk.shirt) || ['#38bdf8', '#a78bfa', '#34d399', '#fb923c', '#f472b6'][h % 5];
  const rgb = /^#[0-9a-f]{6}$/i.test(col) ? [1, 3, 5].map((k) => parseInt(col.substr(k, 2), 16)) : null; if (rgb && !CAST[id] && id !== '@you' && (Math.max(...rgb) - Math.min(...rgb) < 40 || Math.max(...rgb) < 70)) col = ['#38bdf8', '#a78bfa', '#34d399', '#fb923c', '#f472b6'][h % 5];
  return { col, f: id === 'exhibita' ? 720 : 150 + (h % 9) * 24, wave: ['triangle', 'sine', 'triangle', 'square'][(h >> 4) % 4] };
}
const lighten = (hex, k) => { const n = parseInt(hex.slice(1), 16); const m = (v) => Math.round(v + (255 - v) * k); return 'rgb(' + m(n >> 16 & 255) + ',' + m(n >> 8 & 255) + ',' + m(n & 255) + ')'; };
// rich text: (stage directions), *emphasis*, ~wavy~, and shouted CAPS on an exclaimed line
function richChars(text) {
  const out = []; let dir = 0, em = false, wave = false; const loud = /!/.test(text);
  const caps = new Set(); if (loud) { const re = /\b[A-Z][A-Z'!]{3,}\b/g; let m; while ((m = re.exec(text))) for (let k = m.index; k < m.index + m[0].length; k++) caps.add(k); }
  for (let k = 0; k < text.length; k++) {
    const ch = text[k];
    if (ch === '*') { em = !em; continue; } if (ch === '~') { wave = !wave; continue; }
    if (ch === '(') dir++;
    out.push({ ch, cls: (dir ? 'dir ' : '') + (em ? 'em ' : '') + (wave ? 'wave ' : '') + (caps.has(k) ? 'shout' : '') });
    if (ch === ')' && dir) dir--;
  }
  return out;
}
function emoteFor(text, mood) {
  if (mood === 'ok') return '✨'; if (mood === 'no') return '📘';
  if (/\b(ha(ha)+|lol|laugh)/i.test(text)) return '😄'; if (/\b(cry|cried|crying|tears|miss (him|her)|passed away|died)\b/i.test(text)) return '💧';
  if (/!/.test(text) && /\b[A-Z]{4,}\b/.test(text)) return '❗'; if (/\?\s*["']?$/.test(text.trim())) return '❓'; if (/^\s*(\.\.\.|…)/.test(text)) return '💭';
  return '';
}
function toneOf(o) {
  const t = o.t || '', em = t.match(/^(\p{Extended_Pictographic})\uFE0F?\s*/u); if (em) return [em[1], '', em[0].length]; if (o.accept) return ['📁', 'Accept']; if (o.bye) return ['👋', 'Leave'];
  if (/^["“]/.test(t)) return ['💬', 'Say'];
  // no icons picked from the first word of a judgment call: an icon on some options and not others gives the answer away
  return ['▸', ''];
}
// after walking away, the same person or call does not grab you again until you have moved off (or a little while passes)
let LEFT = null;
function leaveHere() { LEFT = { x: P.x, y: P.y, t: performance.now() }; }
function heldByLeave() { if (!LEFT) return false; if (Math.hypot(P.x - LEFT.x, P.y - LEFT.y) > 2.6 || performance.now() - LEFT.t > 25000) { LEFT = null; return false; } return true; }
function leaveDefault() { storyBusy = false; if (!PAUSED_BY_MENU) paused = false; scene = null; storyCool = 2; if (net) net.status('patrol'); if (S.sound) music.start(moodNow()); }
// radio traffic during a scene plays in a strip at the top of the screen instead of stopping the conversation
// people under 16 (named like "Lucia, age 8"): no number swapping, and they never ask you test questions
const KIDNAME = (n) => { const m = /\bage (\d+)\b/i.exec(n || ''); return !!m && +m[1] < 16; };
function radioStrip(name, text, col) {
  let el = $('dlgRadio'); if (!el) { el = document.createElement('div'); el.id = 'dlgRadio'; el.className = 'dlgRadio'; el.setAttribute('role', 'status'); el.setAttribute('aria-live', 'polite'); document.body.appendChild(el); }
  const last = el.lastElementChild; if (last && last.dataset.t === name + '|' + text && !last.classList.contains('out')) return; // the same line twice in a row shows once
  const row = document.createElement('div'); row.className = 'drRow'; row.dataset.t = name + '|' + text; row.style.setProperty('--acc', col || '#c9d2dc'); row.innerHTML = '<i>📻</i><div><b>' + esc(name) + '</b><span>' + esc(text) + '</span></div>';
  el.appendChild(row); while (el.children.length > 2) el.firstChild.remove(); // two lines at most, so the strip never reaches the speaker
  setTimeout(() => { row.classList.add('out'); setTimeout(() => row.remove(), 400); }, Math.max(4200, text.length * 70));
}
// an opening line of narration fades over the map like a film caption
function sceneCaption(text) {
  let el = $('sceneCap'); if (!el) { el = document.createElement('div'); el.id = 'sceneCap'; el.className = 'sceneCap'; document.body.appendChild(el); }
  // the fade restarts on the next frame instead of forcing a layout of the freshly built dialogue (~16 ms on the first call scene)
  el.textContent = text; el.classList.remove('on'); cancelAnimationFrame(el._r); el._r = requestAnimationFrame(() => el.classList.add('on')); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('on'), Math.max(3600, text.length * 55));
}
const AFTER_NO = ['Shake it off. We\'re still working.', 'Okay. Breathe. Next thing.', 'You\'ll remember that one. Let\'s keep going.', 'Happens to everybody once. Don\'t let it happen twice.'];
const ACT_NO = ['That one got away from us.', 'Okay. Next time.', 'Okay. Learn from that one.', 'That\'s on us.', 'We\'ll do that one again.'];
// the rule you missed, written in your notebook as a note, not said out loud (natural-speech rec 29)
const noteFx = (fact) => ['fx', () => { if (fact) toast('📓 ' + String(fact).split(/(?<=[.;])\s/)[0].replace(/;$/, '.')); return []; }];
// expressions on the dialogue portrait (art guide: six per named character): from a line's own tag, or read from what they say
let DLG_EXPR = '';
const EXPR_RE = [[/\((laugh|grin|chuckl|snort)|\bha(ha)+\b|\bheh\b/i, 'laugh'], [/\((cr(y|ies|ying)|tear|voice (breaks|cracking)|swallow)|\bfuneral\b|passed away|didn.t make it|\bdied\b|I miss (him|her)/i, 'hurt'],
  [/\((angr|snap|furious|slams?|glar)|What the hell|\bdamn\b|Back off|Get out of|Don.t you dare|You.re kidding me/i, 'angry'], [/\((worr|nerv|hesit|quiet(ly)?\)|looks away)|\b(afraid|scared|terrified)\b|I don.t know what|Is (she|he|everyone) okay|please,? (hurry|help)/i, 'worried'],
  [/\((proud|smil|nods)|good work|nice work|well done|proud of|that.s how it.s done|that.s the job|I knew you/i, 'proud']];
const exprOf = (t) => { const m = EXPR_RE.find(([re]) => re.test(t || '')); return m ? m[1] : ''; };
const EXPRC = new WeakMap(); // one look object per expression, so its portrait sprite is drawn once
function exprLook(lk, ex) { if (!ex || ex === 'calm' || lk.cat) return lk; let m = EXPRC.get(lk); if (!m) EXPRC.set(lk, m = {}); return m[ex] || (m[ex] = Object.assign({}, lk, { folk: Object.assign({}, lk.folk || folkFromLookG(lk), { expr: ex }), _spr: null })); }
// when you've given your last name, people use it: "Sit down, cadet." becomes "Sit down, Cadet Rivera."
function addressed(t) { const L = S.lname; if (!L || t.indexOf('adet') < 0) return t; return t.replace(/,\s*cadet(?=[.?!,])/g, ', Cadet ' + L).replace(/(^|[.?!]\s+)Cadet(?=[,.?!])/g, '$1Cadet ' + L); }
// each character's own pace (dialogue rec D38): a stable factor per speaker, Castillo clipped, kids quick, the old slow
const VPACE = { castillo: .82, velvet: 1.1, dispatch: .9, '@you': .92, narr: 1 };
function voicePace(id) { if (!id) return 1; if (VPACE[id] != null) return VPACE[id]; const lk = portraitLook(id); return lk && lk.kid ? .8 : lk && lk.age === 'old' ? 1.25 : .9 + (hashStr(String(id)) % 30) / 100; }
// fresh lines (dialogue rec D37, Hades): a pool remembers when each line was last used and picks the one heard longest ago
function freshLine(key, arr) { const L0 = (S.lineSeen = S.lineSeen || {}); let best = 0, bt = Infinity; for (let k = 0; k < arr.length; k++) { const t = L0[key + k] || 0; if (t < bt - 1) { bt = t; best = k; } else if (t === bt && Math.random() < .5) best = k; } L0[key + best] = Date.now(); return arr[best]; }
// one of a regular's own lines (talkvoice.js): a slot holds 5 to 10 variants; the one said least recently comes next
function tv(id, slot, i) { let v = (TALK[id] || {})[slot]; if (v == null) return null; if (i != null) v = v[i]; return Array.isArray(v) ? freshLine('tv_' + id + '_' + slot + (i == null ? '' : i), v) : v; }
// your reply to something a regular just told you, in four tones you pick from (owner's call, 2026-11-30: choices fit the
// situation, every new piece of information gets its own set, and the player plays their own personality). Curious gets
// more of what they were talking about; the others get that person's own reaction. People like some tones more than
// others (talkreply.js LIKE): a reply in a tone they like builds trust, once a shift. Your mix of tones is counted.
const TONES = [['warm', '🤝'], ['curious', '🔍'], ['funny', '😄'], ['straight', '🎖']];
// your first words to a caller, in your own tone (calltone.js): written for the kind of caller, answered the way that
// caller would, and judged by fit (a joke helps a sheepish caller and hurts a shaken one): trust builds or costs
// the caller's account of this kind of call, and your answer to it (callx.js): call and response on every ordinary call.
// A tone that doesn't fit this caller (a joke to someone shaken) costs trust, as with first words.
function callTalk(c, cid) { if (c.prio <= 1 || (c.vc && /^(kid|language)$/.test(c.vc.k))) return null; /* a child or someone working in a second language gets first words written for them, not an adult's account */ const g = thinkGroup(c), ex = g && callExchange(g.k, c, (L) => { const k = 'cx_' + g.k; S.cxN = S.cxN || {}; const i = (S.cxN[k] = ((S.cxN[k] || 0) + 1)) % L.length; return L[(i + hashStr(c.title || '')) % L.length]; }); if (!ex) return null;
  const C = c.vc && FIRST[c.vc.k], opts = ex.r.map((r) => { const m = /^([wcfs]):(.*)$/s.exec(r[0]) || [0, 's', r[0]], t = TCODE[m[1]], f = C && C.fit ? C.fit[t] || 0 : 0; return Object.assign({ t: TICON[t] + ' "' + m[2] + '"', reply: [[cid, r[1]]], fx: () => { (S.tone = S.tone || {})[t] = (S.tone[t] || 0) + 1; stat('tone_' + t); toneTrust(t); stat('callTalk'); } }, f ? { trust: f } : {}); });
  return [[cid, ex.a], ['choice', opts, 'You heard the caller out.', { noQuiet: 1 }]]; }
function firstWords(c, cid) { const C = c.vc && FIRST[c.vc.k]; if (!C || c.prio <= 1) return null; /* a hot call starts with the danger, not small talk */
  const opts = TONES.map(([t, ic]) => { const f = C.fit[t] || 0; return Object.assign({ t: ic + ' "' + freshLine('cf_' + c.vc.k + t, C[t]) + '"', reply: [[cid, freshLine('cfr_' + c.vc.k + t, C.re[t])]], fx: () => { (S.tone = S.tone || {})[t] = (S.tone[t] || 0) + 1; stat('tone_' + t); toneTrust(t); } }, f ? { trust: f } : {}); });
  return ['choice', opts, 'First words to the caller.', { noQuiet: 1 }]; }
function toneReply(n, id, kind, ctx) { ctx = ctx || {}; const first = (n.name || '').replace(/^(Mr\.|Ms\.|Mrs\.|Dr\.|Sgt\.|Coach|Captain|Father|Grandma|Old|Miss|Doña|Tía|Officer|Judge|DJ|Big)\s+/, '').split(' ')[0];
  const fill = (x) => x.replace(/\{first\}/g, first).replace(/\{place\}/g, ctx.place || 'over there'), P = ctx.lines || PLAY[kind]; if (!P) return ['fx', () => {}]; /* ctx.lines: replies written for one situation */
  const opts = TONES.map(([t, ic]) => { const said = fill(Array.isArray(P[t]) ? freshLine('tp_' + kind + t, P[t]) : P[t]), R = (REACT[n.id] || {})[t];
    const back = t === 'curious' && ctx.more ? (typeof ctx.more === 'function' ? ctx.more() : ctx.more) : ctx.lines && ctx.lines.re && ctx.lines.re[t] ? ctx.lines.re[t] : R ? freshLine('tr_' + n.id + t, R) : freshLine('trx_' + t, REACT._any[t]);
    return { t: ic + ' "' + said + '"', fx: () => { (S.tone = S.tone || {})[t] = (S.tone[t] || 0) + 1; stat('tone_' + t); toneTrust(t); const lk = LIKE[n.id] || []; S.toneSh = S.toneSh || {}; if (lk.indexOf(t) >= 0 && S.toneSh[n.id] !== MEM.shiftNo) { S.toneSh[n.id] = MEM.shiftNo; trustSet(n.id, (S.npc[n.id] || 0) + 1); } saveS(); }, reply: [[id, back]] }; });
  return ['choice', ctx.extra ? [ctx.extra].concat(opts) : opts, first + ' told you something.', { noQuiet: 1 }]; }
// a conversation thread (convo.js): their answer, then your reply to exactly what they said, in your own tone, then
// theirs, sometimes one round more. A tone they like builds trust once a shift, the same as every tone choice.
const TCODE = { w: 'warm', c: 'curious', f: 'funny', s: 'straight' }, TICON = { warm: '🤝', curious: '🔍', funny: '😄', straight: '🎖' };
function threadLines(n, id, th) { const first = (n.name || '').replace(/^(Mr\.|Ms\.|Mrs\.|Dr\.|Sgt\.|Coach|Captain|Father|Grandma|Old|Miss|Doña|Tía|Officer|Judge|DJ|Big|Bait Shop|Trucker|Night Guard|Firefighter|Attorney|Bondsman|Clerk|Bailiff)\s+/, '').split(' ')[0];
  const opt = (r) => { const m = /^([wcfs]):(.*)$/s.exec(r[0]) || [0, 's', r[0]], t = TCODE[m[1]];
    return { t: TICON[t] + ' "' + m[2] + '"', fx: () => { (S.tone = S.tone || {})[t] = (S.tone[t] || 0) + 1; stat('tone_' + t); toneTrust(t); const lk = LIKE[n.id] || []; S.toneSh = S.toneSh || {}; if (lk.indexOf(t) >= 0 && S.toneSh[n.id] !== MEM.shiftNo) { S.toneSh[n.id] = MEM.shiftNo; trustSet(n.id, (S.npc[n.id] || 0) + 1); } saveS(); },
      reply: [[id, r[1]]].concat(r[2] && r[2].length ? [['choice', r[2].map(opt), first + ' is still talking.', { noQuiet: 1 }]] : []) }; };
  return [].concat(th.a).map((x) => [id, x]).concat([['choice', th.r.map(opt), 'You heard what ' + first + ' said.', { noQuiet: 1 }]]); }
// your answer to the first thing they said (convo.js HEARD): three tones, each answered in kind
let LTYPE = null;
function heardChoice(n, id, k) { const H = HEARD[k], first = (n.name || '').replace(/^(Mr\.|Ms\.|Mrs\.|Dr\.|Sgt\.|Coach|Captain|Father|Grandma|Old|Miss|Doña|Tía|Officer|Judge|DJ|Big|Bait Shop|Trucker|Night Guard|Firefighter|Attorney|Bondsman|Clerk|Bailiff)\s+/, '').split(' ')[0];
  return ['choice', ['w', 'f', 's'].map((c) => { const t = TCODE[c]; return { t: TICON[t] + ' "' + freshLine('hd_' + k + c, H[c]) + '"', fx: () => { (S.tone = S.tone || {})[t] = (S.tone[t] || 0) + 1; stat('tone_' + t); toneTrust(t); const lk = LIKE[n.id] || []; S.toneSh = S.toneSh || {}; if (lk.indexOf(t) >= 0 && S.toneSh[n.id] !== MEM.shiftNo) { S.toneSh[n.id] = MEM.shiftNo; trustSet(n.id, (S.npc[n.id] || 0) + 1); } saveS(); }, reply: [[id, freshLine('hdr_' + k + c, H.re[c])]] }; }), 'You heard what ' + first + ' said.', { noQuiet: 1 }]; }
let TALKN = 0;
const QOVER = []; // interactions that asked more than three questions (PLAN100 item 52)
let FRESH_T = 0;
function dialogue(lines, done, opts) { QUIET_T = Date.now(); if (FRESH_T && S.firstChoiceMs == null && (lines || []).some((l) => l && l[0] === 'choice')) { S.firstChoiceMs = Math.round(performance.now() - FRESH_T); FRESH_T = 0; try { if (globalThis.__ptLog) globalThis.__ptLog('first choice', Math.round(S.firstChoiceMs / 1000) + ' s after Start'); } catch (e) {} } { const nq = (lines || []).filter((l) => l && l[0] === 'q').length; if (nq > 3) { QOVER.push(nq + ' questions: ' + String(((lines.find((l) => l && l[0] !== 'narr') || [])[1]) || '').slice(0, 60)); console.warn('PLAN100 item 52: an interaction asks ' + nq + ' questions (the rule is three at most)'); } } /* the three-question rule, watched (tests read __pc.QOVER) */
  { const lp = document.querySelector('.lorePop:not(.out)'); if (lp && lp.__yield) lp.__yield(); } // nothing sits on top of a conversation
  opts = opts || {}; const box = $('dlg'); let seq = lines.slice(), i = -1, typing = null, full = '', auto = !!(S.cfg && S.cfg.autoDlg), skipping = false, autoT = 0, alive = true, lastSp = null, lastName = '', waiting = false;
  // a new conversation retires one that was still mid-way (its leftover timers cleared the new one's tap handler and the
  // scene froze); one paused on a mini-game is left alone, since that game may open a conversation and then resume it
  if (DLG_LIVE && !DLG_LIVE.waiting()) DLG_LIVE.kill(); const me = { waiting: () => waiting, kill: () => { alive = false; clearTimeout(typing); clearTimeout(autoT); } }; DLG_LIVE = me;
  const res = { right: 0, n: 0, choices: [] }; let said = '', lastC = null;
  const flow = !S.cfg || S.cfg.dlgFlow !== false; // smart flow: merge short lines, radio in a strip, captions, beats
  const who = (id) => id === '@you' ? { name: 'You', icon: '', role: S.cs || '' } : TEMP[id] || CAST[id] || NPCS.find((n) => n.id === id) || { name: id, icon: '💬', role: '' };
  const kick = opts.kicker ? '<div class="dlgKick">' + esc(opts.kicker) + '</div>' : '';
  // the frame is built once; each line swaps the body so the portrait and controls can animate between speakers
  box.innerHTML = '<div class="dlgBar top">' + kick + '</div><div class="dlgBar bot"></div><div class="dlgMem" hidden></div>' +
    '<div class="dlgPanel"><div class="dlgPlate"><b></b><small></small><span class="dlgTrust" hidden><i></i><i></i><i></i><i></i><i></i><i></i></span></div><div class="dlgPortWrap"><div class="dlgPort"><canvas class="dlgCv" width="192" height="192"></canvas><span class="dlgIco"></span></div><span class="dlgEmo"></span></div>' +
    '<div class="dlgBody"></div><div class="dlgCtl"><button type="button" data-c="log" title="Conversation log">📜</button><button type="button" data-c="auto" title="Auto-advance">▶</button><button type="button" data-c="skip" title="Skip to the next choice">⏩</button><button type="button" data-c="card" class="dlgCard" title="Swap numbers" hidden>📇 Swap numbers</button><button type="button" data-c="leave" class="dlgLeave" title="Walk away (Esc)">🚶 Leave</button></div><i class="dlgNext">▸</i></div><div class="dlgLogBox" hidden></div>';
  clearTimeout(DLG_HIDE_T); const wasOpen = !box.hidden; box.hidden = false; if (wasOpen) box.classList.add('on'); else requestAnimationFrame(() => box.classList.add('on'));
  const panel = box.querySelector('.dlgPanel'), body = box.querySelector('.dlgBody'), plate = box.querySelector('.dlgPlate'), portW = box.querySelector('.dlgPortWrap'), port = box.querySelector('.dlgPort'), cvp = box.querySelector('.dlgCv'), ico = box.querySelector('.dlgIco'), emo = box.querySelector('.dlgEmo'), mem = box.querySelector('.dlgMem'), logBox = box.querySelector('.dlgLogBox');
  let cardWho = null; const ctl = (c) => box.querySelector('[data-c="' + c + '"]'); ctl('auto').classList.toggle('on', auto); if (opts.noSkip) ctl('skip').hidden = true; if (opts.noLeave) ctl('leave').hidden = true;
  // the live portrait: the speaker's own character, breathing, nodding when they talk
  const pg = cvp.getContext('2d'); let pSig = null, pLast = null, pLook = null, pTalk = 0, pNod = 0, pTilt = 0, pRaf = 0, pAway = 0, pShake = 0;
  const drawPort = (now) => {
    if (!alive) return; pRaf = requestAnimationFrame(drawPort);
    pNod *= .9; pShake *= .95; pTilt += ((pTalk && full.trim().slice(-1) === '?' ? .06 : 0) + pAway - pTilt) * .08; const shk = pShake > .05 ? Math.sin(now / 55) * .08 * pShake : 0; /* gestures: a nod, looking away, a slow head shake */
    const bob = (typing ? Math.abs(Math.sin(now / 90)) * 1.6 : Math.sin(now / 900) * .6) + pNod * 3, s = pLook ? (pLook.kid ? 2.9 : 3.4) : 0;
    // pass 36: the pixel portrait lands on whole pixels, so a frame whose bob and tilt round to the last one's is skipped
    const sig = pLook && PIXELFOLK && !pLook.cat ? Math.round(bob * 2) + '|' + Math.round((pTilt + shk) * 400) : null; if (sig && sig === pSig && pLook === pLast && pLook._spr) return; pSig = sig; pLast = pLook;
    pg.setTransform(2, 0, 0, 2, 0, 0); pg.clearRect(0, 0, 96, 96); if (!pLook) return;
    pg.save(); pg.translate(48, 96); pg.rotate(pTilt + shk); pg.translate(-48, -96);
    if (pLook.cat) { pg.translate(48, 72 - bob); pg.scale(3.4, 3.4); cat(0, 0, now, pg); }
    else if (PIXELFOLK) { // the speaker's own pixel sprite, head and shoulders, turned toward the text
      // a child's or teen's sprite is shorter, so the feet move up by the same amount and the face lands where an adult's does (it used to sit at the bottom edge, eyes cut off)
      const ks = pLook.kid ? .78 : pLook.age === 'teen' ? .94 : 1, ps = 4.2, c = pLook._spr || (pLook._spr = portraitOf(pLook)); if (c) { pg.imageSmoothingEnabled = false; pg.drawImage(c, 50 - FOX * ps, 40 + 38.6 * ks * ps - FOY * ps - bob, FSW * ps, FSH * ps); } }
    else person(pg, 50, 50 + 29 * s - bob, Object.assign({}, pLook, { s, moving: false, face: -1, glance: false, noShadow: true }), now);
    pg.restore();
  }; pRaf = requestAnimationFrame(drawPort);
  const setSpeaker = (id, c, radio, mood, ex) => {
    const lk0 = id ? portraitLook(id) : null, lk = lk0 && ex ? exprLook(lk0, ex) : lk0, st = speakerStyle(id || 'narr', lk0), changed = id !== lastSp; DLG_EXPR = lk0 ? ex || 'calm' : '';
    if (!changed && ex === 'calm' && lk !== pLook) pNod = 1; /* a reply that went well: they nod */
    pLook = lk; panel.classList.toggle('dlgVoice', !!st.voice); ico.textContent = lk ? '' : (radio ? '📻' : c ? c.icon : ''); port.className = 'dlgPort' + (radio ? ' radio' : '') + (mood ? ' ' + mood : '') + (lk ? '' : ' emoji');
    panel.style.setProperty('--acc', st.col); panel.style.setProperty('--accL', lighten(st.col.startsWith('#') ? st.col : '#f5b800', .55));
    if (changed && id) { replay(portW, 'swap'); charMotif(id); }
    if (changed) { const tv = trustVal(id), tb = plate.querySelector('.dlgTrust'); tb.hidden = tv == null; DLG_TRUST = tv == null ? null : { id, set: (v, gain) => { [...tb.children].forEach((p, k) => { p.className = k < v ? 'on' + (gain && k === v - 1 ? ' gain' : '') : ''; }); } }; if (DLG_TRUST) { DLG_TRUST.set(tv, false); tb.title = 'Trust ' + tv + ' of 6'; } } // their trust in you, by their name
    lastSp = id; return st;
  };
  const showEmote = (e) => { emo.textContent = e; if (e) replay(emo, 'pop'); else { emo._rp = (emo._rp || 0) + 1; emo.classList.remove('pop'); } };
  const remember = (txt) => { mem.textContent = txt; mem.hidden = false; replay(mem, 'in'); beep(880, .1, 'sine', .025); beep(1320, .14, 'sine', .02, .09); clearTimeout(mem._t); mem._t = setTimeout(() => { mem.hidden = true; }, 2600); };
  rememberNow = remember; /* other systems can leave the same small in-scene note */
  const log = (name, text, col) => { DLG_LOG.push({ name, text, col }); if (DLG_LOG.length > 120) DLG_LOG.shift(); if (name && text) { const cl = (S.camLog = S.camLog || []); cl.push([MEM.shiftNo, String(name).slice(0, 24), String(text).replace(/[*~]/g, '').slice(0, 200), opts.kicker ? String(opts.kicker).slice(0, 40) : '']); if (cl.length > 400) cl.splice(0, cl.length - 400); } };
  const next = () => { clearTimeout(autoT); POL.hush(); do { i++; } while (i < seq.length && !condOk(seq[i])); if (i < seq.length) show(); else end(); };
  const setChoiceMode = (on) => { panel.classList.toggle('dlgChoice', on); box.onclick = on ? null : click; if (on) { const cap = $('sceneCap'); if (cap) cap.classList.remove('on'); } }; /* choices fill the screen: a film caption never sits on top of them */
  const show = () => {
    { const l0 = seq[i]; if (l0 && l0[0] === 'velvet' && typeof l0[1] === 'string' && /^\(over the radio\)/.test(l0[1]) && !opts.velvet && !/\b(hon|sugar|baby|Dot|Kevin)\b/.test(l0[1]) && W && W.did !== 0 && !inside) { const dv = VAR.dispatcher(); if (dv.id !== 'velvet') seq[i] = [dv.id, l0[1]].concat(l0.slice(2)); } } // routine radio comes from the district's own dispatcher; Velvet keeps her own voice and her own lines
    { const l1 = seq[i]; if (l1 && l1[0] === 'castillo' && S.vpart === 'castillo' && typeof l1[1] === 'string' && /^\(over the radio\)\s*/.test(l1[1]) && !inside) seq[i] = ['castillo', l1[1].replace(/^\(over the radio\)\s*/, '')].concat(l1.slice(2)); } // she's in the passenger seat today: no radio
    const THINK = !!(seq[i] && seq[i][0] === '@think'); if (THINK) seq[i] = ['@you', seq[i][1], Object.assign({}, seq[i][2] || {}, { think: 1 })]; // the cadet's thought: heard by you, said to nobody
    const ln = seq[i]; panel.classList.remove('dlgNarr', 'dlgQuiz', 'dlgThink'); showEmote(''); if (ln && typeof ln[1] === 'string') TALKN++;
    if (ln[0] === 'fx') { let add = null; try { add = ln[1](res); } catch (e) {} if (Array.isArray(add) && add.length && Array.isArray(add[0])) seq.splice(i + 1, 0, ...add); return next(); }
    // ['beat', { ms }]: a silence. The box dims, the music drops to a hush and taps wait, then the scene goes on (the
    // biggest moments get one before the line that matters)
    if (ln[0] === 'beat') { const o = ln[1] || {}, ms = skipping ? 0 : Math.min(4000, o.ms || 1800); box.onclick = null; box.classList.add('dlgHush'); document.body.classList.add('hushOn'); if (S.sound && o.hush !== false) music.volume(S.cfg.music * .16);
      setTimeout(() => { if (!alive) return; box.classList.remove('dlgHush'); document.body.classList.remove('hushOn'); if (S.sound && o.hush !== false) music.volume(S.cfg.music); box.onclick = click; next(); }, ms); return; }
    // ['look', { details: [[label, option|null]], who }]: a few seconds to look before you speak (dialogue rec D15,
    // interaction rec 25): what you notice can add an option to the next choice; the rest is just a sleeve or a shoe
    if (ln[0] === 'look') { const o = ln[1] || {}, ms = 5000 * (+S.cfg.timeX || 1); box.onclick = null; setChoiceMode(true); plate.querySelector('b').textContent = 'Look first'; plate.querySelector('small').textContent = 'Before you say anything';
      body.innerHTML = '<div class="dlgTxt"><p class="dlgQ">What do you notice?</p><div class="dlgTimer"><i style="animation-duration:' + (ms / 1000) + 's"></i></div><div class="dlgLook">' + o.details.map((d, k) => '<button type="button" data-l="' + k + '">' + esc(d[0]) + '</button>').join('') + '</div></div>'; let gone = false;
      const go = (k) => { if (gone) return; gone = true; clearTimeout(lt); const d = k == null ? null : o.details[k]; if (d && d[1]) { const nc = seq.slice(i + 1).find((l) => l[0] === 'choice' && Array.isArray(l[1])); if (nc) nc[1].unshift(Object.assign({ read: true }, d[1])); remember('🧠  You noticed: ' + d[0].toLowerCase() + '.'); stat('lookRight'); beep(880, .05, 'triangle', .03); } else if (d) { remember('🧠  ' + d[0] + '. Probably nothing.'); stat('lookMiss'); } setChoiceMode(false); box.onclick = click; next(); };
      body.querySelectorAll('[data-l]').forEach((b) => { b.onclick = (e) => { e.stopPropagation(); go(+b.dataset.l); }; }); const lt = setTimeout(() => go(null), ms); return; }
    // ['gate', need, haltLines]: missed the fact check? the conversation stops here and picks back up next time
    // ['interrupt', { say, act, ok, miss, ms }]: a moment you can step into (interaction rec 11, Mass Effect): a big button
    // and a draining bar; tap in time and the ok lines play, let it pass and the miss lines do. Never a fail screen.
    if (ln[0] === 'interrupt') { const o = ln[1] || {}, ms = (o.ms || 2200) * (+S.cfg.timeX || 1); skipping = false; box.onclick = null; setChoiceMode(true); plate.querySelector('b').textContent = 'Now'; plate.querySelector('small').textContent = 'Step in?';
      body.innerHTML = '<div class="dlgTxt"><p class="dlgQ">' + esc(o.say || '') + '</p><button type="button" class="dlgInt">' + esc(o.act || 'Step in') + '<i><u></u></i></button></div>'; const b = body.querySelector('.dlgInt'), u = b.querySelector('u'), t0 = performance.now(); let done0 = false; PREM.buzz('gate'); beep(220, .12, 'square', .03);
      const fin = (ok) => { if (done0) return; done0 = true; clearInterval(it); if (ok) { beep(660, .06, 'triangle', .04); beep(990, .08, 'triangle', .04, .06); PREM.buzz('ok'); hitPause(80); stat('interruptOk'); } else stat('interruptMiss'); seq.splice(i + 1, 0, ...((ok ? o.ok : o.miss) || [])); if (o.fx) { try { o.fx(ok, res); } catch (e) {} } setChoiceMode(false); box.onclick = click; next(); };
      const it = setInterval(() => { const f = 1 - (performance.now() - t0) / ms; u.style.width = Math.max(0, f * 100) + '%'; if (f <= 0) fin(false); }, 40); b.onclick = (e) => { e.stopPropagation(); fin(true); }; b.focus(); return; }
    // ['statement', { who, parts: [[text, wrong?]...], why, fx }]: the witness's words as taps; tap the piece that doesn't
    // fit (rec 35). One tap: the right piece gets a "that's not right" beat, the wrong one a correction
    if (ln[0] === 'statement') { const o = ln[1] || {}; skipping = false; box.onclick = null; setChoiceMode(true); const sp = o.who && who(o.who); if (sp) { setSpeaker(o.who, sp, false, ''); plate.querySelector('b').textContent = sp.name; } plate.querySelector('small').textContent = 'Tap the part that doesn\'t fit';
      body.innerHTML = '<div class="dlgTxt"><p class="dlgStmt">' + o.parts.map(([t], k) => '<button type="button" data-w="' + k + '">' + esc(t) + '</button>').join(' ') + '</p><button type="button" class="dlgStmtOk">It all fits</button></div>'; let done1 = false;
      const fin = (k) => { if (done1) return; done1 = true; const ok = k >= 0 && o.parts[k][1], wk = o.parts.findIndex((p) => p[1]); body.querySelectorAll('[data-w]').forEach((b) => { b.disabled = true; if (+b.dataset.w === wk) b.classList.add('wrongw'); }); PREM.buzz(ok ? 'ok' : 'bad'); beep(ok ? 880 : 300, .08, 'triangle', .04); if (o.fx) { try { o.fx(ok); } catch (e) {} }
        seq.splice(i + 1, 0, ok ? ['@think', 'That\'s not right. ' + o.why] : ['@think', 'Wait. "' + o.parts[wk][0] + '" ' + o.why], ok ? [o.who, '...Okay. Maybe I\'ve got the time mixed up.'] : ['narr', 'You let it go for now. It goes in your notes anyway.']); setTimeout(() => { setChoiceMode(false); box.onclick = click; next(); }, 700); };
      body.querySelectorAll('[data-w]').forEach((b) => b.onclick = (e) => { e.stopPropagation(); fin(+b.dataset.w); }); body.querySelector('.dlgStmtOk').onclick = (e) => { e.stopPropagation(); fin(-1); }; return; }
    if (ln[0] === 'gate') { if (res.right < ln[1]) { seq = seq.slice(0, i + 1).concat(ln[2] || []); res.halted = true; } return next(); }
    // ['wait', fn(res, resume)]: hand the scene to something else (a mini-game) and pick it back up when it's done
    if (ln[0] === 'wait') { skipping = false; setChoiceMode(true); waiting = true; let once = false; const resume = () => { if (once || !alive) return; once = true; waiting = false; DLG_LIVE = me; setChoiceMode(false); next(); }; try { ln[1](res, resume); } catch (e) { resume(); } return; }
    if (ln[0] === 'choice') {
      skipping = false; const opts2 = ln[1], ctxKey = hashStr((seq[0] && seq[0][1]) || '') % 99991;
      S.seenCh = S.seenCh || {};
      // the person you're talking to stays on screen while you decide; the prompt is the situation, not a "You" label
      if (lastC && lastSp && lastSp !== '@you') { setSpeaker(lastSp, lastC, false, ''); plate.querySelector('b').textContent = lastC.name; } else { setSpeaker('@you', null, false, ''); plate.querySelector('b').textContent = 'Your call'; }
      plate.querySelector('small').textContent = ln[2] || 'What do you do?';
      opts2.forEach(spokenT); /* a choice that is a line you say shows the line, not a label for it (natural-speech rec 10) */
      body.innerHTML = '<div class="dlgTxt"><div class="dlgOpts">' + opts2.map((o, k) => { const [ti, tl, cut] = toneOf(o), seen = S.seenCh[ctxKey + ':' + hashStr(o.t)]; return '<button type="button" data-k="' + k + '"' + (o.locked ? ' disabled aria-disabled="true"' : '') + ' class="' + (o.locked ? 'locked ' : '') + (seen ? 'seen' : '') + (o.read ? ' read' : '') + (o.mast ? ' mast' : '') + '" style="--d:' + (k * 60) + 'ms"><span class="kk">' + (k + 1) + '</span><span class="tone" title="' + tl + '">' + ti + '</span><span class="ot">' + esc(cut ? o.t.slice(cut) : o.t) + (o.wayName ? '<small class="wlv">' + esc(o.wayName) + ' · Lv ' + o.lv + '</small>' : '') + (o.odds != null ? '<em class="odds" title="Chance they push back. Levels in this way lower it.">' + o.odds + '% pushback</em>' : '') + '</span>' + (o.read ? '<span class="rd">💬 Your read</span>' : '') + (o.locked ? '<span class="lockWhy">' + esc(o.locked) + '</span>' : '') + (o.les != null ? '<span class="subj">[' + esc(String(L.lessonName(o.les) || '').replace(/^[\d.]+:\s*/, '').split(/[,:]/)[0].slice(0, 28)) + ']</span>' : '') + '</button>'; }).join('') /* lines that lean on a lesson say which (dialogue rec D10) */ + '</div></div>';
      setChoiceMode(true); const bs = [...body.querySelectorAll('[data-k]')]; bs.forEach((b, k) => b.onmouseenter = () => b.focus());
      const STC = ln[3] && ln[3].stance ? stanceRow(ln[3].stance, body.querySelector('.dlgOpts')) : null; /* one stance per person, on a short timer (D2, interaction rec 28) */
      partnerHover(bs, opts2, body); /* your partner's face as you hover (interaction rec 29) */
      let picked = false; // one tap per choice: a quick double-tap played the choice (and its reply) twice
      const HEAVY = /\b(arrest|handcuff|cuff (him|her|them)|put (him|her|them) in cuffs|use force|taser|draw (your|my) (weapon|gun)|tackle|take (him|her|them) down|pepper spray)\b/i;
      bs.forEach((b) => { const o = opts2[+b.dataset.k]; if (S.cfg.holdCommit === false || !HEAVY.test((o.t0 || '') + ' ' + (o.t || ''))) return; b.classList.add('hold'); b.insertAdjacentHTML('beforeend', '<em class="holdHint">Hold to confirm</em>'); let ht = 0; const go = () => { b.dataset.held = '1'; b.click(); }; b.onpointerdown = () => { b.classList.add('holding'); ht = setTimeout(go, 650); beep(110, .5, 'sine', .05); }; b.onpointerup = b.onpointerleave = () => { clearTimeout(ht); b.classList.remove('holding'); }; }); /* a choice you can't take back is held, not tapped (rec 13) */
      if (lastSp && lastSp !== '@you' && lastC && !ln._quiet && !(ln[3] && ln[3].noQuiet) && opts2.length >= 2 && !opts2.some((o) => o.accept || o.bye)) { /* silence is an answer (rec 12) */
        const qb = document.createElement('button'); qb.type = 'button'; qb.className = 'dlgQuiet'; qb.textContent = '…  Say nothing. Let them talk.'; body.querySelector('.dlgOpts').after(qb); /* beside the options, not one of them */
        qb.onclick = (e) => { e.stopPropagation(); if (picked) return; picked = true; ln._quiet = 1; const id = lastSp, tr = (S.npc || {})[id], FILL = ['…Sorry. I keep thinking about it. I just want somebody to hear the whole thing.', '…Sorry. I\'m going on. It\'s just been a week.', 'Okay. Here\'s the part I didn\'t say. It\'s been going on longer than I told you.', '…It\'s been a long day. Thanks for letting me get that out.', 'I didn\'t want to say it, but it\'s not the first time.', 'Right. Where was I. The thing is, I\'m scared it happens again.'];
          const fl = FILL[hashStr(id + ':' + String(seq[0] && seq[0][1] || '')) % FILL.length]; log('You', '(say nothing)', '#94a3b8'); beep(330, .12, 'sine', .03);
          S.quietT = S.quietT || {}; if (tr != null && tr < 3 && S.quietT[id] !== MEM.shiftNo) { S.quietT[id] = MEM.shiftNo; trustSet(id, tr + 1); remember('🧠  ' + (lastName || 'They') + ' noticed you listened.'); }
          if (!S.seenQuiet) { S.seenQuiet = 1; toast('Active listening: a pause gives people room to tell you more.'); }
          seq.splice(i, 0, ['narr', '(You wait. You let the quiet do the work.)'], [id, fl, { react: 'good' }]); i--; setChoiceMode(false); next(); };
      }
      bs.forEach((b) => b.onclick = (e) => { e.stopPropagation(); if (picked) return; if (b.classList.contains('hold') && !b.dataset.held) { const now0 = performance.now(); if (b._arm && now0 - b._arm < 1600) { b.dataset.held = '1'; } else { b._arm = now0; b.classList.add('armed'); setTimeout(() => b.classList.remove('armed'), 1600); return; } } picked = true; const o = opts2[+b.dataset.k]; S.seenCh[ctxKey + ':' + hashStr(o.t)] = 1; const ks = Object.keys(S.seenCh); if (ks.length > 800) delete S.seenCh[ks[0]];
        if (STC) { const sr = STC.commit(); if (sr && sr.st !== 'quiet' && Math.random() < .6) { const RX = sr.st === sr.pref ? { calm: '(Their shoulders come down.)', firm: '(They nod. Straight talk suits them.)', friendly: '(That gets half a smile.)' } : { calm: '(They wait for you to get to the point.)', firm: '(Their smile goes a little flat.)', friendly: '(They don\'t smile back.)' }; o.reply = [['narr', RX[sr.st]]].concat(o.reply || []); } } if (lastSp && lastSp !== '@you' && o.t && !o.bye && !o.accept && TOP.promise(lastSp, lastName, o.t) && rememberNow) rememberNow('🧠  ' + (lastName || 'They') + ' will hold you to that.'); /* the ledger (D19) */ (res.points = res.points || []).push({ p: String(ln[2] || 'What do you do?').replace(/^💛+\s*/, ''), o: opts2.filter((x) => !x.bye).map((x) => String(x.t || '').replace(/^(\p{Extended_Pictographic})\uFE0F?\s*/u, '')), k: opts2.filter((x) => !x.bye).indexOf(o) }); /* the call flowchart (D35) */ if (lastSp && NPCS.some((x) => x.id === lastSp) && !o.accept && !o.bye && o.t && o.t.length > 18 && !/\?"?$/.test(o.t) && !o.k) { (S.saidTo = S.saidTo || {})[lastSp] = { t: String(o.t).slice(0, 90), sh: MEM.shiftNo }; } /* what you told a regular, for later (D20) */
        if (lastSp && (o.bad || o.good === 0 || (o.trust || 0) < 0 || (o.npc || 0) < 0) && NPCS.some((x) => x.id === lastSp)) { (S.rude = S.rude || {})[lastSp] = MEM.shiftNo; }
        said = o.say || (o.reply && o.reply[0] && o.reply[0][0] === '@you') ? '' : o.t; /* you say it yourself: no echo of the button */ res.choices.push(o); COOP.onChoice(o); if (typeof CADET !== 'undefined' && !o.accept && !o.bye) CADET.chose(o); /* your choices forge the cadet's voice */ if (o.take) qTake(o.take); if (o.give) qGive(o.give); applyChoice(o); beep(660, .08, 'triangle', .04); log('You', o.t, '#f5b800');
        if ((o.set || o.npc || o.trust > 0) && lastName && !o.accept && !o.bye) remember('🧠  ' + lastName + ' will remember that.');
        if (o.fx) { try { o.fx(res); } catch (er) {} } partnerBeat(o); { const rc = o.good === 0 || o.trust < 0 || o.npc < 0 || o.bad ? 'bad' : o.good || o.trust > 0 || o.npc > 0 ? 'good' : ''; /* faces react to what you said */ seq.splice(i + 1, 0, ...(o.say || []).filter(Boolean), ...(o.reply || []).map((l) => (rc && Array.isArray(l) && l[0] !== 'narr' && typeof l[1] === 'string' && l.length === 2 ? [l[0], l[1], { react: rc }] : l))); } setChoiceMode(false); next(); });
      return;
    }
    if (ln[0] === 'q' && ln[1] && ln[1].act && !ln[1]._v && Math.random() < .6) { ln[1]._v = 1; const vl = SUBJ.nudge(ln[1].les); if (vl) { seq.splice(i, 0, vl); return show(); } }
    if (ln[0] === 'q') {
      skipping = false; let q = ln[1]; if (!q.act && !q.exam && !q.timer && !S.fto && !q.multi) { const mq = RC.morph(q); if (mq.rc) q = Object.assign(mq, { c: 0, opts: ['', ''], multi: false }); } /* a known fact may come back word for word, said by whoever is talking (recall.js) */ const sp0 = ln[2] || 'castillo', sp = KIDNAME(who(sp0).name) && !q.act ? 'castillo' : sp0, c = who(sp); /* a child never quizzes you on the law */ let picked = []; /* let: the tactics skill swaps in a longer timer */ window.__curQ = q; const recall = !q.act && /\b(the (chapter|course|text|lesson)('s)?|according to)\b/i.test(q.stem || ''); setSpeaker(recall ? '@you' : sp, recall ? who('@you') : c, false, ''); panel.classList.add('dlgQuiz'); panel.classList.toggle('dlgAct', !!q.act);
      plate.querySelector('b').textContent = recall ? 'From class' : c.name; plate.querySelector('small').textContent = q.act ? 'Your call' : L.lessonName(q.les != null ? q.les : W.D.lessons[0]) || '';
      const BD = !q.exam && !S.fto && !q.rc ? boardHTML(q, esc) : null; /* a decision in the scene: the choices sit on what you'd use */
      if (q.rc) { body.innerHTML = '<div class="dlgTxt dlgRc"><small class="dlgQs"></small>' + RC.html(q, esc) + (q.rc.kind === 'tiles' || q.rc.kind === 'order' ? '<div class="qAct"><button type="button" id="qGo" disabled>Check</button></div>' : '') + '</div>'; body.querySelector('.dlgRc').addEventListener('click', (e) => e.stopPropagation()); RC.wire(q, body, (ok) => { picked = [ok ? 0 : 1]; RC.after(q, ok); finish(); }); } else
      body.innerHTML = '<div class="dlgTxt"><small class="dlgQs"></small><p class="dlgQ">' + esc(q.stem) + '</p>' + (q.multi ? '<em class="dlgHint">Select ' + (Array.isArray(q.c) ? q.c.length : 'all') + ' that apply, then confirm.</em>' : '') + (BD ? BD.scene : '') + '<div class="dlgOpts q' + (BD ? ' bd' : '') + '">' + q.opts.map((o, k) => '<button type="button" data-k="' + k + '" style="--d:' + (k * 50) + 'ms">' + (BD ? BD.opt(o, k) : '<span class="kk">' + 'ABCDEF'[k] + '</span><span class="ot">' + esc(o) + '</span>') + '</button>').join('') + '</div>' + (q.multi ? '<div class="dlgConfirm"><button type="button" id="dlgOk" disabled>Confirm</button></div>' : '') + '</div>';
      setChoiceMode(true); log(c.name, q.stem, speakerStyle(sp, portraitLook(sp)).col);
      // Field Notes: once a shift, cross out two wrong answers
      if (hasSk('inv2') && !q.multi && !q.act && !S.fto && NOTEBK > 0 && q.opts.length >= 3) { const nb = document.createElement('button'); nb.type = 'button'; nb.className = 'dlgNotes'; nb.textContent = '📒 Check my notes'; body.querySelector('.dlgTxt').appendChild(nb);
        nb.onclick = (e) => { e.stopPropagation(); NOTEBK--; nb.remove(); let cut = 0; body.querySelectorAll('.dlgOpts.q [data-k]').forEach((b) => { const k = +b.dataset.k; if (k !== q.c && cut < Math.min(2, q.opts.length - 2) && !b.disabled) { b.disabled = true; b.classList.add('no'); cut++; } }); toast('Your notes rule out ' + cut + ' answer' + (cut === 1 ? '' : 's') + '.'); }; }
      q._hint = 0;
      if (!q.multi && !q.exam && !S.fto && q.opts.length >= 3 && S.cfg.hints !== false) { const hb = document.createElement('button'); hb.type = 'button'; hb.className = 'dlgHintB'; const COST = ['costs your combo', 'brings this fact back for review', 'brings this fact back for review'], lab = () => { hb.innerHTML = '<b>Hint ' + ((q._hint || 0) + 1) + ' of 3</b><span>' + COST[q._hint || 0] + '</span>'; }; q._hint = 0; lab(); body.querySelector('.dlgTxt').appendChild(hb); /* the hint ladder (interaction rec 99) */
        hb.onclick = (e) => { e.stopPropagation(); if (picked.length) return; const h = ++q._hint; beep(520 + h * 120, .06, 'triangle', .035); PREM.buzz('tap');
          if (h === 1) { const t = document.createElement('em'); t.className = 'dlgHintT'; t.textContent = 'Think about: ' + (String(L.lessonName(q.les != null ? q.les : W.D.lessons[0]) || 'what this lesson covers').replace(/^[\d.]+:\s*/, '').replace(/\.$/, '')) + '.'; body.querySelector('.dlgQ').after(t); replay(t, 'in'); }
          else { const wrong = [...body.querySelectorAll('.dlgOpts.q [data-k]')].filter((b) => +b.dataset.k !== q.c && !b.disabled); if (wrong.length > 1) { const b = wrong[(Math.random() * wrong.length) | 0]; b.disabled = true; b.classList.add('no', 'struck'); } }
          if (h >= 3 || body.querySelectorAll('.dlgOpts.q [data-k]:not([disabled])').length <= 2) hb.remove(); else lab(); }; }
      if (q.timer && call && call.accepted && call.prio === 1 && hasSk('tac4')) q = Object.assign({}, q, { timer: 0 }); // Calm Under Pressure
      let tries = q.timer ? 1 : 0, qT = 0;
      if (q.timer) { const tb = document.createElement('div'); tb.className = 'dlgTimer'; tb.innerHTML = '<i style="animation-duration:' + q.timer + 's"></i>'; body.querySelector('.dlgTxt').prepend(tb); const tx = +S.cfg.timeX || 1; tb.firstChild.style.animationDuration = (q.timer * tx) + 's'; qT = setTimeout(() => { if (!picked.length) { picked = [-1]; finish(); } }, q.timer * tx * 1000 + 350); } /* decision time assist; a tap just after the bar empties still counts (rec 69) */
      const finish = () => { clearTimeout(qT); const ans = q.multi ? picked.slice() : picked[0];
        // a wrong first answer gets one more try (no streak, but it still counts and completes the fact)
        if (q.exam) { const ok = L.isRight(q, ans); L.record(S, q, ok); SS.answered++; if (ok) SS.right++; res.qs = res.qs || []; res.qs.push({ stem: q.stem, ok, fact: (q.fact || q.ex || '').trim(), fid: q.fid });
          body.querySelectorAll('[data-k]').forEach((b) => { b.disabled = true; if (+b.dataset.k === ans) b.classList.add('sel'); }); setTimeout(() => { setChoiceMode(false); next(); }, 260); return; } // the practice exam: no feedback until it's handed in
        if (tries === 0 && !S.fto && !q.act && !q.rc && !L.isRight(q, ans)) { tries = 1; bad(); COMBO = 0; comboHud(); showEmote('🤔'); port.classList.add('no'); setTimeout(() => port.classList.remove('no'), 700);
          body.querySelectorAll('[data-k]').forEach((b) => { const k = +b.dataset.k; if (!q.multi && k === ans) { b.disabled = true; b.classList.add('no'); } b.classList.remove('sel'); }); picked = [];
          const tx = body.querySelector('.dlgQs'); if (tx) tx.innerHTML = '<b class="dlgRetry">Not quite. One more try.</b>'; if (q.multi && $('dlgOk')) $('dlgOk').disabled = true; return; }
        const ok = scoreAnswer(q, ans, tries > 0); if (ok && COMBO >= 3 && COMBO % 3 === 0) EP.slowMo(.7); res.qs = res.qs || []; res.qs.push({ stem: q.stem, ok, fid: q.fid, fact: (q.fact || q.ex || '').trim(), q: q.act && !q.multi ? { id: q.id, fid: q.fid, kind: q.kind, stem: q.stem, opts: q.opts.slice(), c: q.c, les: q.les, fact: q.fact, act: 1, good: q.good, bad: q.bad } : null }); /* a missed decision can come back as a scene */ res.n++; if (ok) res.right++; if (tries && ok) res.retry = (res.retry || 0) + 1; showEmote(ok ? '✨' : '📘');
        body.querySelectorAll('[data-k]').forEach((b) => { const k = +b.dataset.k, isC = q.multi ? q.c.indexOf(k) >= 0 : k === q.c; b.disabled = true; b.classList.add(isC ? 'ok' : picked.indexOf(k) >= 0 ? 'no' : 'dim'); });
        const fact = (q.fact || q.ex || '').trim(); setTimeout(() => { const V = VOICES[sp] || VOICES[String(sp).replace(/^reg_/, '')] || (() => { const nn = NPCS.find((x) => x.id === sp); return nn && TEMPERS[nn.temper]; })() || (SCENE_C && SCENE_C.cid === sp && CV.voice(SCENE_C)) || (() => { const pt = VAR.partner(); return pt && pt.id === sp ? CV.partnerVoice(pt.k) : null; })() || ANYONE, nx = seq[i + 1], more = !nx || nx[0] !== 'q', add = q.act && (ok ? q.good : q.bad)
            // a decision plays out in the scene: what happens next, then the person with you says why
            ? (ok ? [['narr', q.good]].concat(Math.random() < .35 && SUBJ.right(q.les) ? [SUBJ.right(q.les)] : []).concat([[sp, rnd(V.p), { quiz: 'ok' }]])
              // a wrong call is a story beat: what happens, then the subject's voice names the rule, then the scene goes on
              : SUBJ.wrong(q.les, fact) ? [['narr', q.bad], SUBJ.wrong(q.les, fact), noteFx(fact), [sp, rnd(AFTER_NO), { quiz: 'no' }]] : [['narr', q.bad], [sp, rnd(ACT_NO), { quiz: 'no' }], noteFx(fact)])
            : !ok && !tries && q.les != null && SUBJ.on() && Math.random() < .5 && SUBJ.wrong(q.les, fact) ? [SUBJ.wrong(q.les, fact), noteFx(fact), [sp, rnd(AFTER_NO), { quiz: 'no' }]]
            : [[sp, ok ? rnd(tries ? V.r : V.p) : rnd(CORRECT) + (fact ? ' ' + fact : ''), { quiz: ok ? 'ok' : 'no' }]];
          // a question is part of the conversation, not the end of it: when the scene goes on, the reaction leads straight
          // back into it; only when the question was the last thing does the person wrap up with a closing line
          const goesOn = seq.slice(i + 1).some((x) => x && x[0] !== 'fx');
          if (more && !opts.noFollow && !goesOn) { add.push([sp, rnd(V.a)]); if (ok && sp !== 'exhibita' && Math.random() < .4) add.push([sp, (V === ANYONE ? 'Oh, and officer? ' : 'Oh, and one more thing. ') + hintLine()]); }
          if (!ok && !q.exam && Math.random() < .3) { const th = CADET.think('miss'); if (th) add.push(th); } // sometimes you hear yourself kick it
          seq.splice(i + 1, 0, ...add); setChoiceMode(false); next(); }, 750); };
      body.querySelectorAll('[data-k]').forEach((b) => b.onclick = (e) => { e.stopPropagation(); const k = +b.dataset.k; if (q.multi) { const at = picked.indexOf(k); if (at >= 0) picked.splice(at, 1); else picked.push(k); b.classList.toggle('sel'); $('dlgOk').disabled = !picked.length; } else { picked = [k]; finish(); } });
      if (q.multi) $('dlgOk').onclick = (e) => { e.stopPropagation(); if (picked.length) finish(); };
      if (BD) body.querySelectorAll('.bdPin').forEach((pn) => { const ob = body.querySelector('.dlgOpts.q [data-k="' + pn.dataset.pk + '"]'); pn.onclick = (e) => { e.stopPropagation(); if (ob && !ob.disabled) ob.click(); };
        if (ob) { const on = (v) => () => pn.classList.toggle('on', v); ob.addEventListener('pointerenter', on(true)); ob.addEventListener('pointerleave', on(false)); ob.addEventListener('focus', on(true)); ob.addEventListener('blur', on(false)); } });
      return;
    }
    let text = ln[1]; if (typeof text === 'string' && ln[0] !== '@you') text = addressed(text);
    if (typeof text === 'string' && text.length > 14 && ln[0] !== 'narr') { const said0 = (res._said = res._said || new Set()), key0 = ln[0] + '|' + text; if (said0.has(key0)) return next(); said0.add(key0); } /* nothing is said twice in one conversation (natural-speech rec 97) */
    { const sid = ln[0], nm = sid && who(sid).name; const ok = typeof text === 'string' && sid && sid !== 'narr' && sid !== '@you' && !/^v_/.test(sid) && nm && !KIDNAME(nm) && !OFFICERISH(sid) && !hasCell(sid, nm) && !/^\(over the radio\)/.test(text); cardWho = ok ? sid : null; const cb = ctl('card'); if (cb) cb.hidden = !ok; } // the card button follows who's talking
    const narr = ln[0] === 'narr', id = narr ? '' : ln[0], c = narr ? null : who(id), mood = ln[2] && ln[2].quiz;
    // only police, fire, EMS and dispatch are on the air; anyone else "on the radio" is really calling your work cell
    const cell = !narr && typeof text === 'string' && /^\(over the radio\)/.test(text) && !ON_AIR(id); if (cell) text = text.replace(/^\(over the radio\)\s*/, '');
    const radio = !narr && /^\(over the radio\)/.test(text);
    if (flow && !skipping) {
      // radio traffic doesn't stop the scene: it plays in a strip at the top while the conversation keeps going
      if (radio && !mood && seq.slice(i + 1).some((x) => x && x[0] !== 'fx')) { radioStrip(c.name, text.replace(/^\(over the radio\)\s*/, ''), speakerStyle(id, portraitLook(id)).col); log(c.name, text.replace(/^\(over the radio\)\s*/, ''), speakerStyle(id, portraitLook(id)).col); chirp(); clearTimeout(autoT); const at = i; autoT = setTimeout(() => alive && i === at && next(), 120); return; }
      // an opening line of narration sets the scene as a caption over the map instead of a box you have to tap
      if (narr && i === 0 && text.length < 170 && seq.length > 2 && !opts.noCaption) { sceneCaption(text); log('', text, '#94a3b8'); return next(); }
      // short lines in a row from the same person read as one breath
      while (!mood && !THINK && seq[i + 1] && seq[i + 1][0] === ln[0] && typeof seq[i + 1][1] === 'string' && seq[i + 1].length === 2 && !/^\(over the radio\)/.test(seq[i + 1][1]) === !radio && (text + seq[i + 1][1]).length < 200 && !narr === !(seq[i + 1][0] === 'narr')) { i++; text = text + ' ' + seq[i][1].replace(/^\(over the radio\)\s*/, ''); }
    }
    full = text.replace(/^\(over the radio\)\s*/, '');
    { const gs = (ln[2] && ln[2].gesture) || (/^\((nods|a small nod)/i.test(full) ? 'nod' : /^\([^)]*(looks? away|not looking at you|stares at|looks out|looks down)/i.test(full) ? 'away' : /^\([^)]*shakes? (his|her|their) head/i.test(full) ? 'shake' : ''); pAway = gs === 'away' ? -.15 : 0; if (gs === 'nod') pNod = 1.2; if (gs === 'shake') pShake = 1; }
    const st = setSpeaker(narr ? null : id, c, radio, mood || '', narr || radio ? '' : (ln[2] && ln[2].expr) || exprOf(full) || (ln[2] && ln[2].react === 'bad' ? 'angry' : ln[2] && ln[2].react === 'good' ? 'calm' : ''));
    if (!narr) lastC = c;
    if (!narr) lastName = (c.name || '').replace(/\s*\(.*\)$/, '').split(' ').filter((w) => !/^(Mr|Mrs|Ms|Dr|Sgt|Lt|Det|Judge|Father|Pastor|Coach|Captain|Tía|Doña|Miss)\.?$/.test(w))[0] || c.name;
    log(narr ? '' : THINK ? c.name + ' (thinking)' : c.name, full, st.col); if (!narr && !THINK) { keyNotes(full); handOver(id, c.name, full); } loreChip(full);
    if (skipping) return next();
    if (narr) panel.classList.add('dlgNarr'); if (THINK) panel.classList.add('dlgThink');
    plate.querySelector('b').innerHTML = narr ? '' : THINK ? 'You <em>💭 thinking</em>' : esc(c.name) + (radio ? ' <em>📻 on the radio</em>' : cell ? ' <em>📱 work cell</em>' : ''); plate.querySelector('small').textContent = narr ? '' : THINK ? 'Nobody hears this but you' : c.role || '';
    const chars = richChars(full);
    const saidHtml = said ? '<div class="dlgSaid"><b>You</b> ' + esc(said.replace(/^(\p{Extended_Pictographic})\uFE0F?\s*/u, '')) + '</div>' : ''; said = '';
    body.innerHTML = saidHtml + '<div class="dlgTxt' + (narr ? ' narr' : '') + '"><p id="dlgP">' + chars.map((x, k) => '<span class="h ' + x.cls + '" style="--i:' + k + '">' + esc(x.ch) + '</span>').join('') + '</p></div>';
    const spans = body.querySelectorAll('#dlgP span'), base = 30 / ({ slow: .6, normal: 1, fast: 2, instant: 999 }[S.cfg.text] || 1) * voicePace(lastSp); /* each character types at their own pace (dialogue rec D38) */
    let k = 0; clearTimeout(typing); pTalk = narr ? 0 : 1;
    if (!narr && !radio && !THINK && id && !/^(castillo|velvet|dispatch|@you|partner)$/.test(id) && call && call.accepted && !call.pressed && call.rules && call.rules.intent && !skipping && !NPCS.some((x) => x.id === id)) { const pb = document.createElement('button'); pb.type = 'button'; pb.className = 'dlgPress'; pb.textContent = 'What do you mean by that?'; body.appendChild(pb); /* press a line (dialogue rec D11, Ace Attorney) */
      pb.onclick = (e) => { e.stopPropagation(); if (!call || call.pressed) return; call.pressed = 1; pb.remove(); const it = call.rules.intent, EL = { calm: 'I mean exactly that. I\'d like to get back to my day, officer.', nervous: 'I— sorry. I mean, I didn\'t see all of it. Just the end. I don\'t want to get anyone in trouble.', angry: 'I mean what I SAID. Are you even listening to me?', lying: 'What? I mean... what I told you. Why are you asking me twice?' };
        if (it === 'angry') { call.pressAngry = 1; remember('🧠  That pushed them. More heat, not more detail.'); stat('pressAngry'); } else { remember('🧠  More detail. A little less patience.'); stat('pressed'); } clearTimeout(typing); typing = null; seq.splice(i + 1, 0, ['@you', 'What do you mean by that?'], [id, EL[it] || 'Just... it\'s been a long day.']); next(); }; }
    { const nx = seq[i + 1]; if (!narr && !radio && id && id !== '@you' && nx && nx[0] === 'choice' && full.length > 70 && !skipping) { const cb = document.createElement('button'); cb.type = 'button'; cb.className = 'dlgCut'; cb.textContent = 'Cut in'; body.appendChild(cb); /* answer mid-line (dialogue rec D1, Oxenfree) */
      cb.onclick = (e) => { e.stopPropagation(); cb.remove(); if (!typing) { next(); return; } clearTimeout(typing); typing = null; const ex = exprOf(full), tv = trustVal(id); if (ex === 'angry') { remember('🧠  You cut in before it built. Good timing.'); stat('cutGood'); beep(740, .06, 'triangle', .03); } else if (ex === 'hurt' || ex === 'worried') { remember('🧠  They stopped mid-sentence. They were opening up.'); stat('cutBad'); if (tv != null && tv > 0 && NPCS.some((x) => x.id === id)) trustSet(id, tv - 1); beep(220, .1, 'sine', .03); } else { remember('🧠  You cut in. They let it go.'); stat('cutIn'); } log('You', '(cut in)', '#94a3b8'); next(); }; } }
    const step = () => {
      if (!alive) return; if (k >= spans.length) { typing = null; pTalk = 0; if (flowAfter()) return; if (auto) { const go = () => { if (!alive || !box.onclick) return; if (POL.speaking) { autoT = setTimeout(go, 300); return; } next(); }; autoT = setTimeout(go, Math.max(1300, full.length * 42)); } return; }
      const sp = spans[k], ch = chars[k].ch; sp.classList.remove('h'); k++;
      if (!narr && !THINK && S.sound && /[a-z0-9]/i.test(ch) && k % 2 === 1 && !/dir/.test(chars[k - 1].cls)) beep(st.f * (radio ? 1.6 : 1) * (.92 + ((k * 7) % 5) * .04), radio ? .03 : .045, radio ? 'square' : st.wave, radio ? .012 : .016);
      if (ch === '!' && !narr) pNod = 1;
      const nx = chars[k] ? chars[k].ch : ' ', pause = /[.!?]/.test(ch) && /[\s"')]/.test(nx) ? 9 : /[,;:]/.test(ch) ? 4 : ch === '—' ? 5 : 0;
      typing = setTimeout(step, base * (1 + pause));
    };
    typing = setTimeout(step, base > 100 ? 0 : flow && /^\s*(\.\.\.|…)/.test(full) ? 520 : 60);
    if (base > 100) { spans.forEach((s) => s.classList.remove('h')); k = spans.length; }
    const e = emoteFor(full, mood); if (e && !narr) setTimeout(() => alive && showEmote(e), 220);
    if (radio) chirp();
    if (!narr && POL.voiceOn(opts)) POL.speak(id, c.name, full, radio);
  };
  document.body.classList.add('cine'); if (opts.focus) cineFocus(opts.focus[0], opts.focus[1], opts.zoom);
  const end = () => { if (alive && !opts.noClock && !inside && W && TALKN >= 4) clock += Math.min(12, TALKN * .45); TALKN = 0; /* a long talk moves the shift clock (dialogue rec D3) */ if (DLG_LIVE === me) DLG_LIVE = null; alive = false; POL.hush(); DLGMOOD = null; cancelAnimationFrame(pRaf); clearTimeout(typing); clearTimeout(autoT); document.body.classList.remove('cine'); box.classList.remove('on'); if (opts.focus) cineRelease(); clearTimeout(DLG_HIDE_T); DLG_HIDE_T = setTimeout(() => { if (!box.classList.contains('on')) { box.hidden = true; box.innerHTML = ''; } }, 250); box.onclick = null; removeEventListener('keydown', keys); saveS(); done && done(res); };
  // after a line finishes: a cut-off line ("I just...") gets interrupted by whoever speaks next, and short lines
  // carry on by themselves (Settings: Dialogue flow) so a scene isn't a wall of taps
  function flowAfter() {
    if (!flow || auto) return false; const nx = seq[i + 1];
    const plain = (x) => x && typeof x[1] === 'string' && x[0] !== 'choice' && x[0] !== 'q' && x[0] !== 'fx';
    if (plain(nx) && nx[0] !== seq[i][0] && /(\.\.\.|…|—)\s*["']?$/.test(full.trim()) && !/^\s*(\.\.\.|…)\s*$/.test(full)) { autoT = setTimeout(() => alive && box.onclick && next(), 380); return true; }
    if (S.cfg && S.cfg.dlgAuto === 'short' && full.length <= 70 && plain(nx)) { autoT = setTimeout(() => alive && box.onclick && next(), 1100 + full.length * 30); return true; }
    return false;
  }
  const finishTyping = () => { clearTimeout(typing); typing = null; pTalk = 0; body.querySelectorAll('#dlgP span.h').forEach((s) => s.classList.remove('h')); if (auto) { const go = () => { if (!alive || !box.onclick) return; if (POL.speaking) { autoT = setTimeout(go, 300); return; } next(); }; autoT = setTimeout(go, Math.max(1300, full.length * 42)); } };
  const click = () => { if (!logBox.hidden) return; if (typing) { finishTyping(); return; } next(); };
  const openLog = () => { logBox.innerHTML = '<div class="dlgLogHead"><b>Conversation log</b><input type="search" class="dlgFind" placeholder="Search the body cam log" aria-label="Search every line on your body cam log"><button type="button" data-c="word">Your word</button><button type="button" data-c="replay">Replay</button><button type="button" data-c="close">Close</button></div><div class="dlgLogList">' + DLG_LOG.slice(-60).map((l) => '<div class="dlgLogRow' + (l.name ? '' : ' narr') + '" style="--acc:' + l.col + '">' + (l.name ? '<b>' + esc(l.name) + '</b>' : '') + '<p>' + esc(l.text.replace(/[*~]/g, '')) + '</p></div>').join('') + '</div>'; logBox.hidden = false; const ls = logBox.querySelector('.dlgLogList'); ls.scrollTop = ls.scrollHeight; logBox.querySelector('[data-c="close"]').onclick = (e) => { e.stopPropagation(); logBox.hidden = true; };
    logBox.querySelector('[data-c="replay"]').onclick = (e) => { e.stopPropagation(); const R0 = S.replays || []; ls.innerHTML = '<p class="dlgFindN">Replay a talk at the academy, knowing what you know now</p>' + (R0.length ? R0.map((r, k) => '<button type="button" class="dlgRp" data-rp="' + k + '">Shift ' + r.sh + ' · ' + esc(r.t) + '</button>').reverse().join('') : '<p class="dlgFindN">Nothing to replay yet. Calls you finish are kept here.</p>'); ls.querySelectorAll('[data-rp]').forEach((b) => { b.onclick = (ev) => { ev.stopPropagation(); const k = +b.dataset.rp; logBox.hidden = true; end(); setTimeout(() => replayTalk(k), 400); }; }); };
    logBox.querySelector('[data-c="word"]').onclick = (e) => { e.stopPropagation(); ls.innerHTML = '<p class="dlgFindN">What you promised, and to whom</p>' + TOP.html(); };
    const fi = logBox.querySelector('.dlgFind'), all0 = ls.innerHTML; fi.onclick = (e) => e.stopPropagation(); fi.onkeydown = (e) => e.stopPropagation(); fi.oninput = () => { const q = fi.value.trim().toLowerCase(); if (q.length < 2) { ls.innerHTML = all0; return; } const hits = (S.camLog || []).filter((r) => r[2].toLowerCase().indexOf(q) >= 0).slice(-40); const hl = (t) => esc(t).replace(new RegExp('(' + q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig'), '<mark>$1</mark>');
      ls.innerHTML = hits.length ? '<p class="dlgFindN">' + hits.length + ' line' + (hits.length === 1 ? '' : 's') + ' said "' + esc(fi.value.trim()) + '"</p>' + hits.map((r) => '<div class="dlgLogRow"><b>' + esc(r[1]) + ' <small>shift ' + r[0] + (r[3] ? ' · ' + esc(r[3].toLowerCase()) : '') + '</small></b><p>' + hl(r[2]) + '</p></div>').join('') : '<p class="dlgFindN">Nobody said that on camera.</p>'; if (hits.length) stat('camSearch'); }; }; /* search the footage (dialogue rec D16, Her Story) */
  ctl('log').onclick = (e) => { e.stopPropagation(); openLog(); };
  ctl('auto').onclick = (e) => { e.stopPropagation(); auto = !auto; S.cfg.autoDlg = auto; ctl('auto').classList.toggle('on', auto); if (auto && !typing && box.onclick) autoT = setTimeout(() => alive && box.onclick && next(), 900); else clearTimeout(autoT); };
  ctl('skip').onclick = (e) => { e.stopPropagation(); if (!box.onclick) return; skipping = true; finishTyping(); next(); };
  // walk away at any point: nothing is lost (answers already given still count), and the person is there when you come back
  let leaveArm = 0; const walkAway = () => { if (!alive || opts.noLeave) return; const b = ctl('leave'); if (Date.now() - leaveArm > 2200) { leaveArm = Date.now(); b.classList.add('arm'); b.textContent = 'Tap again to leave'; setTimeout(() => { if (alive && b) { b.classList.remove('arm'); b.textContent = '🚶 Leave'; } }, 2200); return; }
    const d = done; done = null; end(); leaveHere(); try { (opts.onLeave || leaveDefault)(res); } catch (er) {} toast('🚶 You stepped away. Come back anytime.'); };
  me.cut = () => { if (!alive || opts.noLeave) return false; const who = lastSp && lastSp !== '@you' && lastSp !== 'narr' ? ((TEMP[lastSp] || CAST[lastSp] || NPCS.find((x) => x.id === lastSp) || {}).name || '') : ''; const d = done; done = null; end(); leaveHere(); try { (opts.onLeave || leaveDefault)(res); } catch (er) {} toast('📻 Priority call. ' + (who ? who + ': ' : '') + '"Go. We\'ll finish this later."'); if (LEFT) PINGS.push({ x: LEFT.x, y: LEFT.y, t: performance.now(), c: '#c9d2dc' }); stat('interrupted'); return true; }; // a priority call cuts it short (rec 177)
  ctl('leave').onclick = (e) => { e.stopPropagation(); walkAway(); };
  ctl('card').onclick = (e) => { e.stopPropagation(); if (cardWho) { addContact(cardWho, who(cardWho)); ctl('card').hidden = true; } };
  logBox.onclick = (e) => e.stopPropagation();
  const keys = (e) => {
    if (box.hidden || !alive) return;
    if (!logBox.hidden) { if (e.key === 'Escape' || e.key === 'l' || e.key === 'L') { logBox.hidden = true; e.preventDefault(); } return; }
    if (e.key === 'Escape') { walkAway(); e.preventDefault(); return; }
    const opt = [...box.querySelectorAll('.dlgOpts [data-k]:not([disabled])')];
    if (opt.length && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) { const at = opt.indexOf(document.activeElement); const nx = opt[(at + (e.key === 'ArrowDown' ? 1 : opt.length - 1) + (at < 0 && e.key === 'ArrowDown' ? 0 : 0)) % opt.length] || opt[0]; nx.focus(); e.preventDefault(); return; }
    const b = box.querySelector('[data-k="' + (parseInt(e.key, 10) - 1) + '"]') || (/^[a-f]$/i.test(e.key) ? box.querySelector('.dlgOpts.q [data-k="' + ('abcdef'.indexOf(e.key.toLowerCase())) + '"]') : null);
    if (b && !b.disabled) { b.click(); e.preventDefault(); return; }
    if (e.key === 'Enter' && opt.indexOf(document.activeElement) >= 0) { document.activeElement.click(); e.preventDefault(); return; }
    if ((e.key || '').toLowerCase() === ((S.cfg.keys || {}).log || 'l')) { openLog(); e.preventDefault(); return; }
    if ((e.key === ' ' || e.key === 'Enter') && box.onclick) { e.preventDefault(); click(); }
  };
  addEventListener('keydown', keys);
  box.onclick = click;
  next();
}
// ---------- quest items: things you carry for a story, which you can inspect in the menu ----------
S.qitems = S.qitems || {}; S.qkept = S.qkept || {};
function qGive(id) { const it = QITEMS[id]; if (!it || S.qitems[id]) return; S.qitems[id] = Date.now(); saveS(); setTimeout(() => banner(it.icon, 'Quest item: ' + it.name, it.text.length > 90 ? it.text.slice(0, 88) + '…' : it.text), 600); stat('qitems'); }
function qTake(id) { if (!S.qitems[id]) return; delete S.qitems[id]; S.qkept[id] = Date.now(); saveS(); }
function qItemsPanel(sel) {
  const have = Object.keys(S.qitems).filter((k) => QITEMS[k]), kept = Object.keys(S.qkept).filter((k) => QITEMS[k] && !S.qitems[k]), cur = sel || have[0] || kept[0], it = QITEMS[cur];
  const tile = (k, past) => '<button type="button" class="qiT' + (k === cur ? ' on' : '') + (past ? ' past' : '') + '" data-q="' + k + '"><span>' + QITEMS[k].icon + '</span><b>' + esc(QITEMS[k].name) + '</b></button>';
  openModal('<div class="sceneHead"><b>QUEST ITEMS</b><h2>What you\'re carrying</h2><p>Story items you pick up along the way. Look closely: some of them tell you where to go next.</p></div>' + (have.length || kept.length ? '<div class="qiWrap"><div class="qiList">' + have.map((k) => tile(k)).join('') + (kept.length ? '<small>Given away or returned</small>' + kept.map((k) => tile(k, 1)).join('') : '') + '</div>' + (it ? '<div class="qiView"><div class="qiBig">' + it.icon + '</div><h3>' + esc(it.name) + '</h3><p>' + esc(it.text) + '</p><button type="button" class="ghost" id="qiRead">🔍 Look closer</button><p class="qiRead" hidden>' + esc(it.read || '') + '</p></div>' : '') + '</div>' : '<p class="lkSum">Nothing yet. People will hand you things: photos, letters, keys. Keep them.</p>') + '<div class="qAct"><button type="button" id="mClose">Back</button></div>');
  document.querySelectorAll('.qiT').forEach((b) => b.onclick = () => qItemsPanel(b.dataset.q)); const r = $('qiRead'); if (r) r.onclick = () => { r.hidden = true; document.querySelector('.qiRead').hidden = false; beep(880, .06, 'triangle', .03); stat('qread'); }; $('mClose').onclick = closeModal;
}
// a turn in the story gets its own title card, after the scene that reveals it
// a story turn. Key moments (moments.js) are staged: a framed illustration, the music drops out for a beat, and the
// words come in after the picture; the card can't be tapped away during that first beat
function twistCard(t) {
  const art = momentArt(t.art || t.title), el = document.createElement('div'); el.className = 'twist' + (art ? ' moment' : '');
  el.innerHTML = '<i class="tcBar t"></i><i class="tcBar b"></i><div class="twIn">' + (art ? '<figure class="mFrame">' + art + '</figure>' : '') + '<small>' + esc(t.kicker || 'THE STORY TURNS') + '</small><h2>' + esc(t.title) + '</h2><p>' + esc(t.text) + '</p><em>Tap to continue</em></div>';
  document.body.appendChild(el); requestAnimationFrame(() => el.classList.add('on')); PREM.buzz('p1'); paused = true;
  if (art) { if (S.sound) music.volume(S.cfg.music * .04); setTimeout(() => { if (S.sound) { music.volume(S.cfg.music); music.sting('p1'); } }, 3200); } else if (S.sound) music.sting('p1');
  const t0 = performance.now(), close = () => { if (art && performance.now() - t0 < 1500) return; el.classList.remove('on'); setTimeout(() => el.remove(), 450); paused = false; if (art && S.sound) music.volume(S.cfg.music); };
  el.onclick = close; setTimeout(() => { if (el.isConnected) close(); }, art ? 14000 : 9000); stat('twists'); if (art) stat('moments');
}
// a step can be skipped or required by an earlier choice, so the story branches
const stepOn = (st) => !(st.onlyIf && !S.flags[st.onlyIf]) && !(st.skipIf && S.flags[st.skipIf]);
// where you are in a story, under its title: "3 of 6" (a chapter counts its added scenes too), so a long case never
// feels endless and you know when the ending is near
function partOf(A) { const c = A.q, on = (x) => stepOn(x); let n = 0, at = 0;
  c.steps.forEach((s, k) => { if (!A.side) { const pre = (s.pre || []).filter(on); if (k < A.i) at += pre.length; else if (k === A.i) at += A.pre ? A.x : pre.length; n += pre.length; } if (on(s) || k === A.i) { if (k < A.i) at++; n++; } });
  return n > 1 ? ' · ' + Math.min(n, at + 1) + ' OF ' + n : ''; }
// a hint toward the next step: the person, where they are, and a reason to see them, never just a destination
function stepHint(nx) {
  const n = nx.who ? (TEMP[nx.who] || CAST[nx.who] || NPCS.find((x) => x.id === nx.who)) : null, at = nx.at ? (/^[a-z]/.test(nx.at) ? 'the ' + nx.at : nx.at) : '';
  if (!n) return rnd(['Something at ' + at + ' might be worth a closer look.', 'I keep thinking about ' + at + '. Might be worth seeing it for ourselves.', 'If there\'s anything left to find, ' + at + ' seems like the place.']);
  const nm = n.name, f = persona(nm, n.role || '', nx.who).sex === 'f', he = f ? 'she' : 'he', him = f ? 'her' : 'him', His = f ? 'Her' : 'His', g = (nx.goal || '').toLowerCase();
  if (OFFICERISH(nx.who)) return rnd([nm + ' will want to know where this stands. A call from your work cell is quicker than going back in.', 'Might be worth calling ' + nm + '. Easier than the radio for something like this.', 'Before it goes further, ' + nm + ' should hear about this. Your phone works.']);
  if (hasCell(nx.who, nm)) return rnd(['You have ' + nm + '\'s number. A call might be all this needs.', nm + ' gave you a number. Might be worth a call before driving over.']);
  if (/tell|update|return|bring|give|let .* know|report back/.test(g)) return rnd([nm + ' will want to know how this turned out. ' + He(he) + '\'s usually at ' + at + '.', 'Somebody should tell ' + nm + ' where this landed. ' + He(he) + '\'s at ' + at + '.']);
  if (/ask|talk|interview|debrief|check with|find out|hear/.test(g)) return rnd([nm + ' at ' + at + ' might know more about this. Could be worth asking ' + him + '.', nm + ' sees a lot from ' + at + '. ' + He(he) + ' may have noticed something.', 'If anyone saw something, it\'s ' + nm + '. ' + His + ' place is ' + at + '.']);
  return rnd([nm + ' at ' + at + ' might be able to help with this.', 'Might be worth a word with ' + nm + '. ' + He(he) + '\'s at ' + at + '.']);
}
const He = (w) => w.charAt(0).toUpperCase() + w.slice(1);
// a step with someone on your phone: step aside and call instead of driving over (the work cell, not the radio)
// one name for whoever a step is with: someone met this shift, the cast, a unit lead, a resident, or a saved contact
function stepName(id) { const n = TEMP[id] || CAST[id] || UNIT_CAST[id] || NPCS.find((x) => x.id === id); if (n && n.name) return n.name; const c = (S.contacts || {})[id] || (S.cell || {})[id]; return c && c.name ? c.name : null; }
// the objective bar asks every frame; the answer only changes with the step or your numbers, so it is worked out once per change
let PHC = { st: null, c: null, l: null, v: -1, r: false }, CONTACT_V = 0;
function phoneable(st) { if (!st || !st.who || st.give || st.take || st.need || st.twist) return false; if (PHC.st === st && PHC.c === S.contacts && PHC.l === S.cell && PHC.v === CONTACT_V) return PHC.r; const nm = stepName(st.who); if (!nm) return false; /* a name can arrive later in the shift, so no answer is kept without one */ PHC = { st, c: S.contacts, l: S.cell, v: CONTACT_V, r: OFFICERISH(st.who) || hasCell(st.who, nm) }; return PHC.r; }
let PHONE_STEP = null; const BLK = { st: null, t: 0 };
// a blocked step plays where you stand: from the radio or the phone when it has someone to talk to, in person otherwise
function skipBlocked() { const A = activeQ(), st = A && A.step; if (!st || stepLot(st) || storyBusy || scene || !$('dlg').hidden) return; PHONE_STEP = (st.who && stepName(st.who)) || null; stat('blockedSkips'); try { if (globalThis.__ptLog) globalThis.__ptLog('unstuck', 'blocked step played from here: ' + st.at); } catch (e) {} beep(660, .06, 'triangle', .03); PREM.buzz('tap'); BLK.st = null; $('objBar').dataset.t = ''; playStep(st); }
function phoneStep() { const A = activeQ(), st = A && A.step; if (!phoneable(st) || storyBusy || scene || !$('dlg').hidden) return; PHONE_STEP = stepName(st.who) || 'them'; stat('phoneSteps'); playStep(st); }
function playStep(st) {
  if (st.need && !S.qitems[st.need]) { const it = QITEMS[st.need]; toast('You need ' + (it ? it.icon + ' ' + it.name : 'something') + ' for this. Check Quest Items.'); storyCool = 4; return; }
  storyBusy = true; paused = true; P.path = []; const byPhone = PHONE_STEP; PHONE_STEP = null;
  const A = activeQ(), c = A.q, idx = A.i;
  learnFlowInit(); if (!A.side && !A.pre && LF.gateStep(c, idx, st.who, () => { storyBusy = false; paused = false; storyCool = 4; })) return;
  // the main story opens each part with an illustrated scene (storycine.js); its first line is said there, once
  if (!A.side && !A.pre && !byPhone) { const l0 = SC.openLines(st); SC.part(c, idx, st, (said) => playStepQ(st, A, c, idx, byPhone, said ? l0 : null)); return; } // the opening lines play in the scene
  playStepQ(st, A, c, idx, byPhone, ESC_SAID && ESC_SAID.st === st && ESC_SAID.lines.length ? ESC_SAID.lines.slice() : null); ESC_SAID = null; ESC = null; // lines said on the walk over aren't said twice
}
function playStepQ(st, A, c, idx, byPhone, drop) {
  let nextI = idx + 1; while (nextI < c.steps.length && !stepOn(c.steps[nextI])) nextI++; let last = !A.pre && nextI >= c.steps.length;
  const finish = () => {
    // a choice in this scene can open or close later steps (a route in a signature case), so the next step is worked out again here
    nextI = idx + 1; while (nextI < c.steps.length && !stepOn(c.steps[nextI])) nextI++; last = !A.pre && nextI >= c.steps.length;
    if (st.give) qGive(st.give); if (st.take) qTake(st.take);
    // every errand pays off: a delivery mid-case earns a little and the person remembers you for it
    if ((st.take || st.need) && !st.give && !st.twist && !last) { award(40, 'errand'); if (st.who) { trustSet(st.who, (S.npc[st.who] || 0) + 1); cellCheck(st.who); } }
    RECAP.stepped(c, A.side); S.storyX = S.storyX || {}; if (A.side) S.side[c.id] = nextI; else if (A.pre) S.storyX[c.d] = A.x + 1; else { S.story[c.d] = nextI; S.storyX[c.d] = 0; } if (st.set) S.flags[st.set] = Date.now(); saveS(); ord('story'); storyBusy = false; paused = false; storyCool = 2;
    const go = () => { if (last) (A.side ? sideDone(c) : chapterDone(c)); else { const nx = chStep(); if (nx) { objectiveFlash(nx.goal); if (A.side && !byPhone) walkWith(st, nx); } } }; // they may walk you to the next spot (rec 175)
    if (st.twist) { twistCard(st.twist); setTimeout(go, 1200); } else go();
  };
  const tg = stepTarget(), say = (c.saga ? (st.say || []).map((l) => (l[0] === 'choice' ? ['choice', l[1].slice().sort(() => Math.random() - .5), l[2]] : l)) : st.say || []).filter((l) => !(Array.isArray(drop) && Array.isArray(drop[0]) ? drop.includes(l) : l === drop));
  // one continuous scene: the fact check happens inside the conversation, before the payoff, and the story always goes on.
  // A wrong answer gets corrected in character (it still counts toward mastery) instead of stopping the story cold.
  let seq = say.slice();
  if (st.quiz) {
    const les = W.D.lessons.indexOf(st.quiz.les) >= 0 ? [st.quiz.les] : W.D.lessons, qs = VAR.actify(L.pickFacts(S, les, Math.min(3, st.quiz.n || 2))), sp = st.who || 'castillo', v2 = A.side ? sergeantOf(c.d).id : 'castillo';
    const here = !!st.who || say.some((l) => l[0] === 'castillo' && !/^\(over the radio\)/.test(l[1] || ''));
    const lead = [sp, (here ? '' : '(over the radio) ') + rnd(['Hang on. Before we go any further, help me with something.', 'Wait, let me ask you something first.', 'Quick question, then we keep going.', 'Hold that thought. Tell me this first.'])];
    const qLines = [lead].concat(qs.map((q, k) => ['q', q, k % 2 && st.who !== v2 ? v2 : sp]));
    // where the question goes: before the first decision; else before the payoff; a scene with its payoff in "after" keeps its order
    // a scene that turns (a twist card) or runs long asks its question right after it sets the place, so the check never
    // lands in the middle of a reveal, and a wrong answer sends you to study before the story has moved on
    let at = say.findIndex((l) => l[0] === 'choice');
    if (st.twist || say.length >= 6) at = Math.min(1, say.length);
    else if (at < 0) at = st.after && st.after.length ? say.length : Math.max(1, Math.ceil(say.length / 2));
    const need = Math.ceil(qs.length / 2), halt = [[sp, (here ? '' : '(over the radio) ') + rnd(['Hmm. That\'s not quite it. Go look that up, and come find me. We\'ll pick this up right where we left off.', 'No, that\'s not right. Brush up on it and come back. I\'ll still be here.', 'Not quite. Go over that one again, then come see me and we\'ll keep going.'])]];
    seq = say.slice(0, at).concat(qLines, [['gate', need, halt]], say.slice(at));
  }
  seq = seq.concat(st.after || []);
  if (byPhone) seq.unshift(['narr', rnd(['You step to the side and call ' + byPhone + ' on your work cell.', 'You pull out your work cell and call ' + byPhone + '.', 'You find a quiet spot and call ' + byPhone + '.'])]);
  // a scene that ends without saying where to go next gets a closing line that points the way
  const nx = A.pre ? (c.steps[idx].pre.slice(A.x + 1).find(stepOn) || c.steps[idx]) : !last ? c.steps[nextI] : null, endsQuiz = seq.length && (seq[seq.length - 1][0] === 'q' || seq[seq.length - 1][0] === 'gate');
  if (nx && (endsQuiz || !(st.after || []).length) && nx.goal && (st.who || 'castillo') !== nx.who) {
    // a hint, not an order (owner's call, 2026-11-27): who might help and why, said by the person you're with or noted
    // by you, and a nudge to just call when the next person is on your phone
    const h = stepHint(nx), pt = VAR.partner(), cw = st.who && OFFICERISH(st.who) && st.who !== nx.who;
    if (cw) seq.push([st.who, h]); else if (pt && pt.id !== nx.who) seq.push([pt.id, h]); else seq.push(['narr', 'You make a note: ' + h]);
  }
  seq = VAR.questSeq({ c, st, seq, side: A.side, quiet: !!(st.twist || HEAVY_EMO[emoOf(c)]) });
  seq = WAYS.seq(c, st, seq, last, A.side); // the last scene of a side case: talk, look into it, or by the book (ways.js)
  dialogue(seq, (r) => { if (r && r.n && r.right) award(questRP(r.right * 20), 'story'); if (r && r.halted) { storyBusy = false; paused = false; storyCool = 4; return; } finish(); }, { focus: tg ? [tg.x, tg.y] : [P.x, P.y], kicker: (A.side ? (c.saga ? 'STORY ARC · ' : c.sig ? 'SIGNATURE CASE · ' : 'SIDE CASE · ') : '') + c.title.toUpperCase() + partOf(A), voiced: !A.side });
}
function chapterDone(c) { SC.finale(c, () => EP.ending(c, () => chapterDone2(c))); } // the close of the chapter, then Castillo's question
// the last chapter: which ending you earned, and how many of the city's stories you've finished ("Story 1 of ?": the
// others are only found by playing again)
function storyCount() { const done = markDone(TALE), en = VTALE && VTALE.ENDING ? VTALE.ENDING(S.flags || {}) : null; let found = ''; if (en) { try { const E = JSON.parse(localStorage.getItem('patrolcity:endings') || '{}'); E[TALE] = E[TALE] || {}; E[TALE][en.title] = 1; localStorage.setItem('patrolcity:endings', JSON.stringify(E)); found = '<p class="chTale"><b>Endings found</b> · ' + Object.keys(E[TALE]).length + ' of 3 in this story.</p>'; } catch (e) {} } /* a branch map after graduation (rec 161): how many endings, not what they are */
  return (en ? '<p class="chEndT"><b>Ending · ' + esc(en.title) + '</b> ' + esc(en.text) + (en.hint ? '<small class="chHint">What might have changed it: ' + esc(en.hint) + '</small>' : '') + '</p>' : '') + '<p class="chTale"><b>Story ' + done.length + ' of ' + (done.length >= STORIES.length ? STORIES.length : '?') + '</b> · ' + esc(MAIN_TITLE) + '. ' + (done.length >= STORIES.length ? 'You\'ve worked every case Port Meridian has.' : 'This city has other cases. A new cadet, or New Game+, may find one.') + '</p>' + found; }
// the choices that shaped a chapter (rec 160): up to three options you picked in it, read back on the end card
function shapedBy(c) { const f = S.flags || {}, got = []; const walk = (x) => { if (!x || got.length >= 3) return; if (Array.isArray(x)) { if (x[0] === 'choice' && Array.isArray(x[1])) x[1].forEach((o) => { if (o && o.set && f[o.set] && o.t && got.length < 3) got.push(o.t); }); else x.forEach(walk); } else if (typeof x === 'object') Object.values(x).forEach(walk); }; c.steps.forEach((st) => walk(st.say)); return got.length ? '<div class="chShaped"><b>What shaped it</b><ul>' + got.map((t) => '<li>' + esc(t) + '</li>').join('') + '</ul></div>' : ''; }
function chapterDone2(c) { { const e = EMO['main' + c.d]; if (e) S.lastEmo = e; }
  const rw = c.steps[c.steps.length - 1].reward || {}; S.lore['ch' + c.d] = 1; saveS();
  openModal('<div class="chEnd"><span class="chKick">Chapter ' + (c.d + 1) + ' complete</span><h2>' + esc(c.title) + '</h2><p>' + esc(c.sub) + '</p><div class="chStamp">CASE NOTES FILED</div>' + shapedBy(c) +
    '<p class="chNext">' + (c.d < 4 ? 'Next: Chapter ' + (c.d + 2) + ', ' + esc(CHAPTERS[c.d + 1].title) + '. It opens when ' + esc(DISTRICTS[c.d + 1].name) + ' does.' : 'The story is complete. Port Meridian is yours to keep patrolling.') + '</p>' + (c.d === 4 ? storyCount() : '') + '<p class="chLore">New entries in your Field Journal · +1 skill point</p></div><div class="qAct"><button type="button" id="mDone">Back to patrol</button></div>');
  good(); music.sting('done'); setTimeout(() => beep(1047, .3, 'triangle', .05), 200);
  $('mDone').onclick = () => { closeModal(); if (rw.rp) award(questRP(rw.rp), 'chapter complete'); if (rw.loot) queueLoot('Chapter ' + (c.d + 1) + ': ' + c.title, 1, rw.loot); if (c.d === 4 && !S.graduated) setTimeout(() => EP.graduation(), 1500); };
}
function objectiveFlash(text) { replay($('objBar'), 'flash'); }
// the objective bar only touches the page when something on it changed: the arrow turns a visible step, the distance
// reads differently (writing the same values every frame cost a style recalculation each time)
function objSet(el, ang, dist) { if (el.hidden) el.hidden = false; const a = Math.round(ang * 40) / 40; if (el._a !== a) { el._a = a; el.querySelector('.objArr').style.transform = 'rotate(' + a + 'rad)'; } const D = $('objD'); if (D && D.textContent !== dist) D.textContent = dist; }
function objectiveHud() {
  const el = $('objBar'), A = activeQ(), st = A && A.step, t = stepTarget();
  if ((!st || !t) && !scene) { const G = guideTarget(), q = S.track !== 'main' ? sideQ(S.track) : null; if (G && q && sideLive(q)) { const d = Math.hypot(G.x - P.x, G.y - P.y), [tx, ty] = iso(G.x, G.y), [px, py] = iso(P.x, P.y), txt = (inside ? 'Head outside, then to ' : 'Head to ') + DISTRICTS[q.d].name + ': ' + q.steps[S.side[q.id]].goal;
    if (el.dataset.t !== txt) { el.dataset.t = txt; el.innerHTML = '<i class="objArr">➤</i><span><small>Side case · ' + esc(q.title) + '</small><b>' + esc(txt) + '</b></span><em id="objD"></em>'; el.classList.add('side'); }
    objSet(el, Math.atan2(ty - py, tx - px), Math.round(d * 4) * 5 + ' ft'); return; } }
  if (st && !t && !scene && !inside && !storyBusy && !call) { const tn = performance.now(); if (BLK.st !== st) { BLK.st = st; BLK.t = tn; } if (tn - BLK.t > 10000) { const key = 'blk|' + st.goal; /* a blocked step (PLAN100 item 97): its place isn't on this map and nobody stands in for it, so after ten seconds the bar says so and offers to play it from here */
      if (el.dataset.t !== key) { el.dataset.t = key; el.innerHTML = '<i class="objArr">?</i><span><small>' + (A.side ? 'Side case · ' : '') + esc(A.title) + '</small><b>' + esc(st.goal) + '</b></span><button type="button" class="objCall" id="objSkip">▶ Play it from here</button>'; el.classList.toggle('side', !!A.side); el.hidden = false; const sb = $('objSkip'); if (sb) sb.onclick = (e) => { e.stopPropagation(); skipBlocked(); }; }
      return; } } else if (BLK.st && (t || !st)) BLK.st = null;
  if (!st || !t || scene) { if (!el.hidden) el.hidden = true; return; }
  const d = Math.hypot(t.x - P.x, t.y - P.y), [tx, ty] = iso(t.x, t.y), [px, py] = iso(P.x, P.y), ang = Math.atan2(ty - py, tx - px);
  const txt = t.exit ? 'Head outside: ' + st.goal : st.goal, nm = phoneable(st) && d >= 2.5 ? stepName(st.who) : null, key = txt + (nm ? '|p' + nm : '');
  if (el.dataset.t !== key) { el.dataset.t = key; el.innerHTML = '<i class="objArr">➤</i><span><small>' + (A.side ? 'Side case · ' : '') + esc(A.title) + '</small><b>' + esc(txt) + '</b></span><em id="objD"></em>' + (nm ? '<button type="button" class="objCall" id="objCall">📱 Call ' + esc(nm) + '</button>' : ''); el.classList.toggle('side', !!A.side); const cb = $('objCall'); if (cb) cb.onclick = (e) => { e.stopPropagation(); phoneStep(); }; }
  objSet(el, ang, d < 2.5 ? 'here' : Math.round(d * 4) * 5 + ' ft');
}
// evidence runs (rec 68): after an investigation, the bag has to get to the property room at the district's
// station before the clock runs out; a clean chain of custody scores for you and, on a co-op call, for your partner
let EVR = null;
function evStart(c) { if (!c.inv || !c.inv.out || c.inv.out === 'wrong' || inside || !W) return; const to = W.lots.filter((l) => l.door && /^(substation|hq|records)$/.test(l.kind)).sort((a, b) => Math.hypot(a.door[0] - P.x, a.door[1] - P.y) - Math.hypot(b.door[0] - P.x, b.door[1] - P.y))[0]; if (!to) return;
  const d = Math.hypot(to.door[0] - P.x, to.door[1] - P.y); EVR = { ph: c.inv.photo === 3, what: c.title, x: to.door[0] + .5, y: to.door[1] + .5, name: to.name || 'the station', t: Math.round(60 + d * 2.2), t0: 0, mate: COVER && COVER.uid };
  setTimeout(() => { if (EVR) { objectiveFlash('Evidence run: get the bag to the property room at ' + EVR.name + '.'); radio('Dispatch', S.cs + ', log your evidence at ' + EVR.name + ' when you clear.'); } }, 1200); }
function evTick(dt) { const E = EVR; if (!E || paused) return; E.t0 += dt; if (Math.hypot(E.x - P.x, E.y - P.y) < 2.4 && !inside) { EVR = null; award(E.ph ? 45 : 35, E.ph ? 'chain of custody, photos attached' : 'chain of custody'); stat('evidenceRuns'); toast('📦 Logged in at the property room. Chain of custody: clean.' + (E.ph ? ' Your photos go in with it.' : '')); if (E.mate) { try { COOP.ptAdd(E.mate, 5); } catch (e) {} } sig('corner'); return; }
  if (E.t0 > E.t) { EVR = null; stat('evidenceGap'); toast('📦 The bag sat in your car too long. There\'s a gap in the chain of custody now.'); radio('Castillo', 'Evidence goes straight to the property room. Every minute it doesn\'t is a question the defense gets to ask.'); } }
function evDraw(now) { const E = EVR; if (!E || inside) return; const [sx, sy] = iso(E.x, E.y), b = Math.sin(now / 280) * 3, left = Math.max(0, Math.ceil(E.t - E.t0)), low = left < 30;
  ctx.fillStyle = low ? 'rgba(255,59,78,.2)' : 'rgba(201,210,220,.18)'; ctx.beginPath(); ctx.moveTo(sx - 7, sy); ctx.lineTo(sx - 2, sy - 110); ctx.lineTo(sx + 2, sy - 110); ctx.lineTo(sx + 7, sy); ctx.closePath(); ctx.fill();
  label(sx, sy - 78 + b, '📦 Property room · ' + Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0'), low ? '#ff3b4e' : '#c9d2dc'); }
function storyMarker(now) {
  if (!inside) { const z = cam.z * dpr, hw = cv.width / 2 / z + 40, hh = cv.height / 2 / z + 90; availSet().forEach((q) => { const r = giverPos(q); if (!r) return; const sx = (r.x - r.y) * TW / 2, sy = (r.x + r.y) * TH / 2; /* pass 50: no array per giver per frame */ if (sx < cam.x - hw || sx > cam.x + hw || sy < cam.y - hh || sy > cam.y + hh) return; bubble(sx, sy - 66, '!', '#38bdf8', now); }); } /* only the available givers, only on screen (was every side case, every frame) */
  const t = stepTarget(); if (!t || t.exit) return; const A = activeQ(), col = A && A.side ? '#38bdf8' : '#f5b800';
  const [sx, sy] = iso(t.x, t.y), b = Math.sin(now / 300) * 4;
  // pass 49: the waypoint's beam and diamond are stamps (one per color and zoom), the diamond laid at its bob
  const sd = !!(A && A.side); wShape('wpB' + sd, sx, sy - 60, 9, 61, (g) => { g.fillStyle = sd ? 'rgba(56,189,248,.18)' : 'rgba(245,184,0,.18)'; g.beginPath(); g.moveTo(-8, 60); g.lineTo(-3, -60); g.lineTo(3, -60); g.lineTo(8, 60); g.closePath(); g.fill(); });
  wShape('wpD' + col, sx, sy - 74 + b, 11, 14, (g) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, 12); g.lineTo(9, 0); g.lineTo(0, -12); g.lineTo(-9, 0); g.closePath(); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.stroke(); });
}
// story characters stand where their scene happens
let ESC = null, ESC_SAID = null;
function walkWith(st, nx) { ESC = null; if (!nx || !st.who || nx.who !== st.who || nx.inside || st.inside || P.inCar || inside || nx.at === st.at) return; const t = stepTarget(); if (!t || t.exit || t.door) return; const d = Math.hypot(t.x - P.x, t.y - P.y); if (d < 6 || d > 60) return;
  const lines = (nx.say || []).filter((l) => l && l[0] === nx.who && typeof l[1] === 'string' && !l[2]).slice(0, 3); if (!lines.length) return; ESC = { who: st.who, st: nx, x: P.x + .7, y: P.y + .3, face: -1, mv: false, lines, i: 0, t: 1.8 }; ESC_SAID = { st: nx, lines: [] }; }
function escTick(dt) { const E = ESC; if (!E) return; if (chStep() !== E.st || inside) { ESC = null; return; } const t = stepTarget();
  if (!t || Math.hypot(t.x - E.x, t.y - E.y) < 2.2) { ESC = null; return; } // they've walked you there
  if (P.inCar) { POL.barks.push({ e: { x: E.x, y: E.y }, text: 'Go on, I\'ll meet you there.', t: 3, t0: 3 }); ESC = null; return; }
  const dx = P.x - E.x, dy = P.y - E.y, d = Math.hypot(dx, dy); E.mv = d > 1.2; if (E.mv) { const k = Math.min(1, (3.4 * dt) / d) * (d > 4 ? 1.6 : 1); E.x += dx * k; E.y += dy * k; E.face = dx >= 0 ? 1 : -1; }
  if ((E.t -= dt) <= 0 && E.i < E.lines.length) { const l = E.lines[E.i++]; POL.barks.push({ e: E, text: l[1], t: 4.2, t0: 4.2 }); ESC_SAID.lines.push(l); E.t = 4.6; } }
function storyCast(list, vis, now) {
  const st = chStep(); if (!st || (st.npc && !st.inside)) return; const tmp = TEMP[st.who] && !CAST[st.who] && !NPCS.some((x) => x.id === st.who) ? TEMP[st.who] : null, c = CAST[st.who], n = !c && !tmp && NPCS.find((x) => x.id === st.who); if (!c && !n && !tmp) return; const t = stepTarget(); if (!t || t.exit || t.door) return;
  if (!inside && st.inside) return;
  const walking = ESC && ESC.st === st && !inside, x = walking ? ESC.x : inside ? t.x : t.x + .8, y = walking ? ESC.y : inside ? t.y : t.y - .2, [sx, sy] = iso(x, y), mv = walking && ESC.mv, fc = walking ? ESC.face : -1;
  if (!vis(sx, sy)) return;
  list.push({ d: x + y, f: () => { if (tmp) { { const cl = castLook(st.who); if (cl) { const dr = cl._draw || (cl._draw = Object.assign({}, cl, { moving: false, face: -1 })); dr.moving = mv; dr.face = fc; personFast(ctx, sx, sy, dr, now, 'cl' + st.who); } } label(sx, sy - 50, tmp.icon + ' ' + tmp.name, '#7dd3fc'); return; } if (c) { personFast(ctx, sx, sy, { kit: c.look, skin: c.skin, hair: '#1a1a1a', moving: mv, face: fc, s: 1.04, folk: FOLK[st.who] }, now, 'cast' + c.name); label(sx, sy - 50, c.icon + ' ' + c.name, '#f5b800'); return; } if (n.cat) cat(sx, sy, now); else { const lk = n.look || {}; personFast(ctx, sx, sy, { kit: npcKit(lk), hair: lk.hair, skin: lk.skin, moving: mv, face: fc }, now, 'npc' + n.name + JSON.stringify(lk)); } label(sx, sy - (n.cat ? 26 : 48), n.icon + ' ' + n.name, '#7dd3fc'); } });
}
function unlockLore() { let n = 0; LORE.forEach((e) => { if (S.lore[e.id]) return; const w = e.when; if (w === 'start' || (w[0] === 'd' && S.unlocked.includes(+w.slice(1))) || (w.slice(0, 2) === 'ch' && S.lore[w])) { S.lore[e.id] = 1; n++; } }); if (n) saveS(); return n; }
let jTab = 'story';
function journal() {
  const tabs = '<div class="lkTabs"><button type="button" data-j="map" class="' + (jTab === 'map' ? 'on' : '') + '">Districts</button><button type="button" data-j="story" class="' + (jTab === 'story' ? 'on' : '') + '">Quests</button><button type="button" data-j="cast" class="' + (jTab === 'cast' ? 'on' : '') + '">People</button><button type="button" data-j="lore" class="' + (jTab === 'lore' ? 'on' : '') + '">Lore</button><button type="button" data-j="watch" class="' + (jTab === 'watch' ? 'on' : '') + '">Your watch</button><button type="button" data-j="guide" class="' + (jTab === 'guide' ? 'on' : '') + '">Guide</button></div>';
  if (jTab === 'map') return districtBoard(tabs);
  let body = '';
  if (jTab === 'story') body = CHAPTERS.map((c) => { const i = S.story[c.d] || 0, done = i >= c.steps.length, open = S.unlocked.includes(c.d); return '<div class="jCh' + (done ? ' done' : '') + (open ? '' : ' locked') + '"><div class="jChH"><span>Chapter ' + (c.d + 1) + '</span><b>' + (open ? esc(c.title) : '🔒 Locked') + '</b><small>' + esc(c.sub) + '</small></div><div class="jSteps">' + c.steps.map((st, k) => '<i class="' + (k < i ? 'ok' : k === i && open ? 'cur' : '') + '" title="' + esc(st.goal) + '"></i>').join('') + '</div>' + (open && (i > 0 || ((S.storyX || {})[c.d] || 0) > 0) ? '<button type="button" class="jRecap" data-rcm="' + c.d + '">▶ Story so far</button>' : '') + (open && !done ? '<p>Now: ' + esc(c.steps[i].goal) + '</p>' : done ? '<p>Case closed.</p>' : '<p>Opens with ' + esc(DISTRICTS[c.d].name) + '.</p>') + '</div>'; }).join('');
  if (jTab === 'story') {
    const tr = (id) => '<button type="button" class="jTrack' + (S.track === id ? ' on' : '') + '" data-tr="' + id + '">' + (S.track === id ? 'Tracking' : 'Track') + '</button>';
    const rc = (id) => { const q = sideQ(id); return q && RECAP.canPlay(q, true) ? '<button type="button" class="jRecap" data-rc="' + id + '">▶ Story so far</button>' : ''; };
    body = '<div class="jSec"><b>Main storyline · ' + esc(MAIN_TITLE) + '</b>' + tr('main') + '</div>' + body + '<div class="jSec"><b>Side cases · ' + SIDE.filter(sideClosed).length + '/' + SIDE.length + ' closed</b></div>' + DISTRICTS.map((D) => { const qs = SIDE.filter((q) => q.d === D.id), live = qs.filter(sideLive).length, av = qs.filter((q) => sideOpen(q) && S.side[q.id] == null).length; return '<details class="jDist"' + (D.id === W.did || live ? ' open' : '') + '><summary><i style="background:' + D.color + '"></i><b>' + esc(D.name) + '</b><span>' + qs.filter(sideClosed).length + '/' + qs.length + ' closed' + (live ? ' · ' + live + ' active' : '') + (av ? ' · <em>' + av + ' new</em>' : '') + '</span></summary>' + qs.map((q) => {
      const open = sideOpen(q), st = S.side[q.id], done = sideClosed(q), live = sideLive(q), giver = NPCS.find((n) => n.id === q.giver) || TEMP[q.giver] || CAST[q.giver] || {};
      return '<div class="jCh side' + (done ? ' done' : '') + (open ? '' : ' locked') + '"><div class="jChH"><span>' + esc(DISTRICTS[q.d].name) + /* no mood badge: you find out what kind of case it is by playing it (owner's call, 2026-11-28) */ '' + '</span><b>' + (open || st != null ? esc(q.title) : '🔒 Not yet') + '</b><small>' + (open || st != null ? esc(q.blurb) : 'Keep going with the main story in ' + esc(DISTRICTS[q.d].name) + '.') + '</small></div>' +
        (live ? '<div class="jSteps">' + q.steps.map((x, k) => '<i class="' + (k < st ? 'ok' : k === st ? 'cur' : '') + '"></i>').join('') + '</div><p>Now: ' + esc(q.steps[st].goal) + '</p>' + tr(q.id) + rc(q.id) : done ? '<p>Case closed.</p>' + rc(q.id) : open ? '<p>Find ' + esc(giver.icon || '') + ' ' + esc(giver.name || 'someone') + (q.giverAt ? ' at ' + esc(q.giverAt) : '') + ' in ' + esc(DISTRICTS[q.d].name) + '. Look for the blue <b>!</b></p>' : q.friend ? '<p>Become friends with ' + esc(giver.name || 'them') + ' to hear this story.</p>' : q.act ? '<p>Continues after the previous part of the Paper Trail.</p>' : '') + '</div>';
    }).join('') + '</details>'; }).join('');
  }
  if (jTab === 'cast') { const cbHtml = CB.html(esc); const met = (id) => Object.keys(CAST).indexOf(id) >= 0 ? CHAPTERS.some((c) => c.steps.slice(0, S.story[c.d] || 0).some((st) => st.who === id || (st.say || []).some((l) => l[0] === id))) : false; body = cbHtml + '<div class="jSec"><b>Cast</b></div>' + Object.keys(CAST).map((id) => { const c = CAST[id], m = met(id); return '<div class="jP' + (m ? '' : ' unk') + '"><span>' + (m ? c.icon : '❔') + '</span><div><b>' + (m ? esc(c.name) : 'Not met yet') + '</b><small>' + (m ? esc(c.role) : '') + '</small>' + (m ? '<p>' + esc(c.bio) + '</p>' : '') + '</div></div>'; }).join('') + (() => { const known = NPCS.filter((n) => (S.npc || {})[n.id] > 0).length, tierOf = (f) => f >= 6 ? 'Best friends' : f >= 3 ? 'Friends' : f >= 1 ? 'Knows your name' : '', hearts = (f) => '💛'.repeat(Math.min(6, f)) + '<span style="opacity:.25">' + '🤍'.repeat(Math.max(0, 6 - f)) + '</span>'; return '<div class="jSec"><b>People you know · ' + known + '/' + NPCS.length + '</b></div>' + DISTRICTS.map((D) => { const ns = NPCS.filter((n) => n.d === D.id); return '<div class="jSec"><b>' + esc(D.name) + ' · ' + ns.filter((n) => (S.npc || {})[n.id] > 0).length + '/' + ns.length + '</b></div>' + ns.map((n) => { const f = (S.npc || {})[n.id] || 0, at0 = NPC_AT[n.id] || n.home, at = Object.keys(LORE_DIST).find((k) => LORE_DIST[k] === D.name && k.indexOf(at0) >= 0) || at0, arc = (S.arcs || {})[n.id] || 0; return f > 0 ? '<div class="jP"><span>' + n.icon + '</span><div><b>' + esc(n.name) + '</b><small>' + esc(n.role) + ' · ' + tierOf(f) + '</small><p>' + hearts(f) + (arc ? ' · story ' + arc + '/5' : '') + '<br>Usually near ' + esc(at) + '.</p></div></div>' : '<div class="jP unk"><span>❔</span><div><b>Not met yet</b><small>Someone ' + (/^[A-Z]/.test(at) ? 'hangs around ' + esc(at) : 'in ' + esc(D.name)) + '</small></div></div>'; }).join(''); }).join(''); })(); }
  if (jTab === 'lore') { const hint = loreHint;
    const grp = [['The city', (e) => e.when === 'start' || /^d\d$/.test(e.when)], ['The story', (e) => e.when.slice(0, 2) === 'ch'], ['Places', (e) => e.when.slice(0, 6) === 'visit:'], ['Side cases', (e) => e.when.slice(0, 5) === 'side:'], ['People', (e) => e.when.slice(0, 7) === 'friend:'], ['Notes & signs', (e) => e.when.slice(0, 5) === 'note:']];
    body = '<p class="lkSum">' + LORE.filter((e) => S.lore[e.id]).length + ' of ' + LORE.length + ' entries discovered</p>' + grp.map(([nm, f]) => { const es = LORE.filter(f); return '<div class="jSec"><b>' + nm + ' · ' + es.filter((e) => S.lore[e.id]).length + '/' + es.length + '</b></div>' + es.map((e) => S.lore[e.id] ? '<details class="jLore"' + (JLORE === e.id ? ' open' : '') + '><summary>' + esc(e.title) + '</summary><p>' + esc(e.text) + '</p></details>' : '<div class="jLore unk">??? <small>' + esc(hint(e.when) || 'Keep patrolling to uncover this.') + '</small></div>').join(''); }).join(''); JLORE = null; }
  if (jTab === 'watch') body = WL.screen(esc, { papers: S.papers || [], commends: S.commends || [], manner: (() => { const T = S.tone || {}, n = Object.values(T).reduce((a, b) => a + b, 0), top = Object.keys(T).sort((a, b) => T[b] - T[a])[0]; return n >= 10 && top ? { name: { warm: 'Warm', curious: 'Curious', funny: 'Funny', straight: 'Straight' }[top] || top, pct: Math.round(T[top] / n * 100) } : null; })(), /* your manner, as the city knows it (PLAN100 item 40) */ partners: ['walsh', 'park', 'castillo'].filter((k) => S.pmem && S.pmem[k]).map((k) => ({ name: ({ walsh: 'Walsh', park: 'Park', castillo: 'Castillo' })[k], t: PART.trust(k), st: PART.stance(k), word: PTN_WORD[PART.stance(k)], arc: (() => { const a = PART.arc(k); return a.stage >= 4 ? 'Their story: ' + (a.end === 'good' ? 'ended well' : 'ended apart') : a.stage ? 'Their story: ' + a.stage + ' of 4' : 'Their story: not started'; })() })) });
  if (jTab === 'guide') body = guideHtml(S, esc); // the field guide (rec 110)
  if (jTab === 'watch') { body = ledgerHtml() + castilloBoard() + '<div class="jLedger" id="jCity"></div>' + histHtml() + albumHtml() + body; setTimeout(() => CLOG.fill(document.getElementById('jCity')), 0); SH.gradWall().then((L2) => { const el = document.querySelector('.jLedger') || document.querySelector('#modal .lkTabs'); if (!L2.length || !el || document.querySelector('.gradWall')) return; const d = document.createElement('div'); d.className = 'gradWall'; d.innerHTML = '<b>Graduation wall · ' + esc(SH.cohort()) + '</b><p>' + L2.map((x) => esc(x.c)).join(' · ') + '</p>'; el.after(d); }); } // a ledger of you (rec 13): the choices that changed the city most
  openModal('<div class="sceneHead"><b>FIELD JOURNAL · ' + esc(WORLD.city.toUpperCase()) + '</b><h2>' + ({ story: 'Quests', cast: 'The people you know', lore: 'Port Meridian', watch: 'Your watch', guide: 'How things work' })[jTab] + '</h2><p>' + esc(S.cs) + ' · ' + esc(unitName(U())) + '</p></div>' + tabs + '<div class="jBody">' + body + '</div><div class="qAct"><button type="button" class="ghost" id="mClose">Close</button></div>');
  $('mClose').onclick = closeModal; document.querySelectorAll('[data-rc]').forEach((b) => b.onclick = () => { const q = sideQ(b.dataset.rc); if (q) { closeModal(); RECAP.play(q, true); } }); document.querySelectorAll('[data-rcm]').forEach((b) => b.onclick = () => { const q = CHAPTERS.find((c) => c.d === +b.dataset.rcm); if (q) { closeModal(); RECAP.play(q, false); } }); document.querySelectorAll('[data-j]').forEach((b) => b.onclick = () => { jTab = b.dataset.j; journal(); }); document.querySelectorAll('[data-tr]').forEach((b) => b.onclick = () => { S.track = b.dataset.tr; saveS(); beep(660, .06, 'triangle', .04); journal(); });
}

// Castillo's board (rec 95): your best and worst calls are pinned on her office board, with a note in her hand. Three
// clean shifts after the worst one and she takes it down. Reads the career journal; feeds the watch tab.
// graduation reel (rec 195): when you pass, your own biggest moments roll in one at a time under the result, from your
// save: calls, people helped, the choices the city remembered, your street name. Built once, on the result screen.
function gradItems() { const st = S.stat || {}, m = [], n = (k) => st[k] || 0, nick = nicknameOf(S);
  if (S.calls) m.push(['📻', S.calls + ' calls answered']); if (n('deesc')) m.push(['🤝', n('deesc') + ' talked down without force']); if (n('helped')) m.push(['❤️', n('helped') + ' people helped on the street']);
  if (n('pursuits')) m.push(['🚓', n('pursuits') + ' pursuits handled by the book']); if (n('mended')) m.push(['🚪', n('mended') + ' bad calls owned and mended']); if (n('returned')) m.push(['🔑', n('returned') + ' lost things returned']); { const r = Object.keys(S.rare || {}).length; if (r) m.push(['🔍', r + ' rare finds']); }
  Object.keys(S.fallTold || {}).filter((k) => FALLOUT[k] && FALLOUT[k][2]).slice(-3).forEach((k) => m.push(['📰', FALLOUT[k][2].split('.')[0] + '.']));
  if (nick) m.push(['🏷️', 'The street calls you ' + nick + '.']); return m; }
function gradReel() { const m = gradItems(); if (!m.length) return '';
  return '<div class="gReel"><b>Your reel</b>' + m.slice(0, 9).map((x, i) => '<p style="--i:' + i + '"><span>' + x[0] + '</span>' + esc(x[1]) + '</p>').join('') + '<p class="gEnd" style="--i:' + Math.min(9, m.length) + '">Port Meridian remembers.</p></div>'; }
// the city's history (rec 117): one dated timeline of what you changed, newest first: choices that came back, rare
// finds, rank milestones and graduation. Read from dates already in the save, built when the page opens.
function histHtml() { const ev = [], d = (t) => new Date(+t).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  for (const k in S.fallTold || {}) if (FALLOUT[k] && FALLOUT[k][2] && +S.fallTold[k] > 1e12) ev.push([+S.fallTold[k], FALLOUT[k][2].split('.')[0] + '.']);
  for (const k in S.rare || {}) if (+S.rare[k] > 1e12) { const r = (RF.list || []).find((x) => x.id === k); ev.push([+S.rare[k], 'Found ' + (r ? r.title.toLowerCase() : 'something rare') + '.']); }
  if (S.graduated) ev.push([+S.graduated, 'Graduated the academy.']); if (ev.length < 2) return '';
  return '<div class="jLedger"><b>City history</b><ul>' + ev.sort((a, b) => b[0] - a[0]).slice(0, 8).map((e) => '<li><i>' + d(e[0]) + '</i> ' + esc(e[1]) + '</li>').join('') + '</ul></div>'; }
function albumHtml() { const T = Object.values(S.cutT || {}).sort((a, b) => b[0] - a[0]); if (!T.length) return ''; return '<div class="jLedger"><b>Scenes you\'ve watched · ' + T.length + '</b><ul>' + T.slice(0, 8).map((x) => '<li>' + esc(x[1]) + '</li>').join('') + '</ul></div>'; } // the scene album (rec 194)
function castilloBoard() { const J = (S.journal || []).slice(-30), rows = []; J.forEach((e, i) => (e.lines || []).forEach((l) => rows.push({ l, i }))); const calls = rows.filter((x) => / right\.|Cleared\./.test(x.l));
  const score = (l) => /every question right/.test(l) ? 1 : (() => { const m = l.match(/Got (\d+) of (\d+)/); return m ? +m[1] / +m[2] : .5; })();
  const best = calls.slice().reverse().find((x) => score(x.l) === 1), worst = calls.slice().reverse().find((x) => score(x.l) < .5); if (!best && !worst) return '';
  const cleanAfter = worst ? J.slice(worst.i + 1).filter((e) => (e.lines || []).every((l) => !/Got (\d+) of/.test(l) || score(l) >= .67)).length : 0, down = worst && cleanAfter >= 3;
  return '<div class="jLedger cBoard"><b>Castillo\'s board</b>' + (best ? '<p><i>Pinned:</i> ' + esc(best.l) + ' <em>"This one. Do this one again." D.C.</em></p>' : '') + (worst ? (down ? '<p class="down"><i>Taken down:</i> ' + esc(worst.l) + ' <em>"Better. It comes down." D.C.</em></p>' : '<p><i>Pinned:</i> ' + esc(worst.l) + ' <em>"We\'ll talk about this one." D.C.</em></p>') : '') + '</div>'; }
function ledgerHtml() { const told = S.fallTold || {}, f = S.flags || {}, rows = Object.keys(told).filter((k) => FALLOUT[k] && FALLOUT[k][2]).sort((a, b) => (+f[b] || 0) - (+f[a] || 0)).slice(0, 5);
  return rows.length ? '<div class="jLedger"><b>What changed because of you</b><ul>' + rows.map((k) => '<li>' + esc(FALLOUT[k][2]) + (FALL.why(k) ? '<small class="memWhy">Because you chose: \u201c' + esc(FALL.why(k)) + '\u201d</small>' : '') + '</li>').join('') + '</ul></div>' : ''; }
// ---------- quest tracker: every open case at a glance, plus a GPS trail on the ground ----------
const TRAIL = { t: 0, path: null };
function trailUpdate(dt) {
  TRAIL.t -= dt; if (TRAIL.t > 0) return; TRAIL.t = .7;
  const t = stepTarget(); if (!t || scene || ATTRACT || (S.cfg && S.cfg.trail === false) || Math.hypot(t.x - P.x, t.y - P.y) < 3) { TRAIL.path = null; return; }
  const pass = P.boat ? (a, b) => W.at(a, b) === T.WATER : P.inCar ? ridePass() : (a, b) => W.walkable(a, b) && !gateBlock(a, b) && W.at(a, b) !== T.WATER;
  TRAIL.path = astar(P.x, P.y, t.x, t.y, pass, !P.inCar); if (!TRAIL.path) { const c = reachClosest(P.x, P.y, t.x, t.y, pass); if (c) TRAIL.path = astar(P.x, P.y, c[0], c[1], pass, !P.inCar); }
}
function trailDraw(now) {
  const p = TRAIL.path; if (!p || p.length < 3 || document.body.classList.contains('cine')) return; const A = activeQ(), col = A && A.side ? '56,189,248' : '245,184,0', n = Math.min(p.length - 1, 80);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // pass 23: each chevron sets its own transform from the frame's (no save and restore of the whole state) and fades by
  // alpha with one color each (two new color strings per chevron per frame before)
  const m0 = ctx.getTransform(), a0 = ctx.globalAlpha, cs = 'rgb(' + col + ')';
  for (let i = 1; i < n; i += 2) {
    const a = p[i], b = p[i + 1], [x0, y0] = iso(a[0], a[1]), [x1, y1] = iso(b[0], b[1]);
    const al = (.28 + .6 * Math.pow((Math.sin(i * .55 - now / 170) + 1) / 2, 3)) * Math.min(1, (n - i) / 12 + .25);
    // GPU stage 6: a chevron is a stamp per heading (the route runs along the grid, so a handful), laid at its fade
    const ang = Math.round(Math.atan2((y1 - y0) * 2, x1 - x0) / (Math.PI / 32)) * (Math.PI / 32); ctx.globalAlpha = a0 * al;
    wShape('chev' + ang.toFixed(3) + cs, x0, y0, 10, 10, (g) => { g.scale(1, .5); g.rotate(ang); g.lineCap = 'round'; g.lineJoin = 'round'; g.globalAlpha = .35; g.strokeStyle = '#000'; g.lineWidth = 6; g.beginPath(); g.moveTo(-6, -7); g.lineTo(3, 0); g.lineTo(-6, 7); g.stroke(); g.globalAlpha = 1; g.strokeStyle = cs; g.lineWidth = 3.4; g.beginPath(); g.moveTo(-6, -7); g.lineTo(3, 0); g.lineTo(-6, 7); g.stroke(); });
  }
  ctx.setTransform(m0); ctx.globalAlpha = a0;
}
let trkT = 0;
function trackerList() {
  const A = activeQ(), out = [], seen = new Set();
  const add = (side, q, cur) => { const key = side ? q.id : 'main' + q.d; if (seen.has(key)) return; seen.add(key); const i = side ? S.side[q.id] : (S.story[q.d] || 0); out.push({ side, q, i, cur, here: q.d === W.did, key, track: side ? q.id : 'main' }); };
  if (A) add(A.side, A.q, true);
  const c = chap(); if (c && (S.story[c.d] || 0) < c.steps.length) add(false, c, false);
  SIDE.filter((q) => q.d === W.did && sideLive(q)).forEach((q) => add(true, q, false));
  SIDE.filter((q) => q.d !== W.did && sideLive(q)).forEach((q) => add(true, q, false));
  return out;
}
// the facts line, read at a glance: a count, a thin bar, and only the very next thing it opens (it was a sentence)
function qtFacts(nl) { const nx = [[nl.nextCase, 'case'], [nl.nextNpc, 'new face']].filter((x) => x[0] != null).sort((a, b) => a[0] - b[0])[0];
  return '<div class="qtFacts"><span>🧠 <b>' + nl.have + '</b>/' + nl.total + ' facts</span><u style="--p:' + Math.round(100 * nl.have / Math.max(1, nl.total)) + '%"></u>' + (nx ? '<em>' + nx[1] + ' at ' + nx[0] + '</em>' : '') + '</div>'; }
function trackerHud(dt) {
  const el = $('qTrack'); if (!el) return; trkT -= dt; if (trkT > 0) return; trkT = .4;
  if (ATTRACT || scene) { el.hidden = true; return; }
  const list = trackerList(), avail = inside ? 0 : SIDE.filter(sideAvail).length, mini = S.cfg && S.cfg.trackMin != null ? S.cfg.trackMin : innerWidth < 620;
  learnFlowInit(); const nl = LF.nextLock(W.did), nlTxt = nl.have >= nl.total ? '' : [nl.nextCase != null ? 'next case opens at ' + nl.nextCase + ' facts' : '', nl.nextNpc != null ? 'someone new shows up at ' + nl.nextNpc + ' facts' : ''].filter(Boolean).join(' · ');
  if (!list.length && !avail && !nlTxt) { el.hidden = true; return; }
  const t = stepTarget(), dist = t ? Math.hypot(t.x - P.x, t.y - P.y) : 0;
  const key = nl.have + '|' + nlTxt + '|' + W.did + '|' + !!inside + '|' + mini + '|' + avail + '|' + list.map((r) => r.key + r.i + r.cur).join(',') + '|' + S.track;
  if (el.dataset.k !== key) {
    el.dataset.k = key; el.classList.toggle('min', !!mini);
    const rows = list.slice(0, 4).map((r) => { const st = r.q.steps[r.i]; return '<div class="qtRow' + (r.cur ? ' cur' : '') + (r.side ? ' side' : '') + '" data-qt="' + r.track + '"><i>' + (r.side ? '📁' : '★') + '</i><div><small>' + (r.side ? 'Side case' : 'Main · Ch. ' + (r.q.d + 1)) + (r.here ? '' : ' · ' + esc(DISTRICTS[r.q.d].name)) + '</small><b>' + esc(r.q.title) + '</b><p>' + esc(st ? st.goal : '') + '</p><span class="qtPips">' + r.q.steps.map((x, k) => '<u class="' + (k < r.i ? 'ok' : k === r.i ? 'now' : '') + '"></u>').join('') + '</span></div>' + (r.cur ? '<button type="button" class="qtGo" title="Guide me there">🧭<em id="qtD"></em></button>' : '') + '</div>'; }).join('');
    el.innerHTML = '<button type="button" class="qtHead" id="qtTog"><span>📋 Cases</span><b>' + list.length + (avail ? ' <em>+' + avail + ' new</em>' : '') + '</b><i>' + (mini ? '▸' : '▾') + '</i></button>' + (mini ? '' : rows + (list.length > 4 ? '<div class="qtMore">+' + (list.length - 4) + ' more in your Field Journal</div>' : '') + (avail ? '<div class="qtNew">' + avail + ' new case' + (avail > 1 ? 's' : '') + ' in ' + esc(W.D.name) + '. Look for the blue <b>!</b></div>' : '') + (nlTxt ? qtFacts(nl) : ''));
    $('qtTog').onclick = (e) => { e.stopPropagation(); S.cfg.trackMin = !mini; saveS(); trkT = 0; el.dataset.k = ''; };
    el.querySelectorAll('[data-qt]').forEach((rw) => rw.onclick = (e) => { if (e.target.closest('.qtGo')) return; S.track = rw.dataset.qt; saveS(); beep(660, .06, 'triangle', .04); objectiveFlash(); TRAIL.t = 0; trkT = 0; });
    const go = el.querySelector('.qtGo'); if (go) go.onclick = (e) => { e.stopPropagation(); const tg = stepTarget(); if (!tg) return; if (tg.exit && inside) { exitBuilding(); return; } goTo(tg.x, tg.y); beep(880, .06, 'triangle', .04); };
  }
  el.hidden = false; const lk = ['hExp', 'hCombo'].map((id) => { const e = $(id); return e ? (e.hidden ? 0 : 1) + ':' + e.className + ':' + e.textContent.length + ':' + e.style.top : '-'; }).join('|') + innerWidth + 'x' + innerHeight + el.dataset.k; /* measure the layout only when something that moves it changed (was a forced layout every 0.4 s) */
  if (!PH.on() && lk !== el._lk) { el._lk = lk; let top = 0; ['hExp', 'hCombo'].forEach((id) => { const e = $(id); if (e && !e.hidden) { const r = e.getBoundingClientRect(); if (r.height) top = Math.max(top, r.bottom); } /* fixed pieces have no offsetParent: the size says whether it shows */ }); if (top) el.style.top = (top + 8) + 'px'; const pt = $('ptt'), pr = pt && pt.getBoundingClientRect(); if (pr && pr.height && pr.left < innerWidth && pr.right > el.getBoundingClientRect().left) { el.style.maxHeight = Math.max(64, Math.round(pr.top - 10 - (top ? top + 8 : el.getBoundingClientRect().top))) + 'px'; el.style.overflowY = 'auto'; } else { el.style.maxHeight = ''; el.style.overflowY = ''; } /* the case list stops above the radio button and scrolls, never runs under it */ }
  const dd = $('qtD'); if (dd) dd.textContent = !t ? '' : t.exit ? 'exit' : dist < 2.5 ? 'here' : Math.round(dist * 4) * 5 + ' ft';
}

// the guide arrow: whenever a case is tracked, an arrow at your feet points the way (and one at the screen edge when it's off screen)
function guideTarget() {
  if (BKGO && !inside) return { x: BKGO.x, y: BKGO.y, ax: BKGO.x, ay: BKGO.y, side: false, lab: 'Backup' };
  const t = stepTarget(); if (t) { const p = TRAIL.path, a = p && p.length > 4 ? p[Math.min(4, p.length - 1)] : null; return { x: t.x, y: t.y, ax: a ? a[0] : t.x, ay: a ? a[1] : t.y, side: (activeQ() || {}).side, lab: t.exit ? 'Exit' : '' }; }
  { const uq = S.unitGo ? sideQ(S.unitGo) : null; /* a unit lead waiting for you: their spot, or the way to their district */
    if (uq && (sideLive(uq) || sideClosed(uq))) { S.unitGo = null; } else if (uq && !inside) { if (uq.d === W.did) { const g = giverPos(uq); if (g) return { x: g.x, y: g.y, ax: g.x, ay: g.y, side: true, lab: (TEMP[uq.giver] || { name: '' }).name }; } else { const gt = W.gates.find((x) => x.to === uq.d) || W.gates.find((x) => S.unlocked.includes(x.to)); if (gt) return { x: gt.x + .5, y: gt.y + .5, ax: gt.x + .5, ay: gt.y + .5, side: true, lab: DISTRICTS[uq.d].name }; } } }
  const q = S.track !== 'main' ? sideQ(S.track) : null, d = q && sideLive(q) ? q.d : null; if (d == null || d === W.did) return null;
  if (inside) return { x: W.door[0], y: W.door[1], ax: W.door[0], ay: W.door[1], side: true, lab: 'Exit' };
  const g = W.gates.find((x) => x.to === d) || W.gates.find((x) => S.unlocked.includes(x.to)); if (!g) return null;
  return { x: g.x + .5, y: g.y + .5, ax: g.x + .5, ay: g.y + .5, side: true, lab: DISTRICTS[d].name };
}
// Shortcut Sense: your route shows on the street, a dotted line ahead of the car
// pat2 (Know the Roads): your route as gold dots on the street. All dots go into one path and one fill, and dots
// far off screen are skipped, so a long route costs about the same as a short one.
// the route line (interaction rec 75, GTA V's GPS line): a faint line on the road to where you're going, fading out
// over the last few tiles so arriving feels like arriving. Each path point keeps its screen spot (pt.s) the first time
// it's drawn, so the line and the dots cost no iso math after that (the optimization pass for this feature).
const isoP = (pt) => pt.s || (pt.s = iso(pt[0], pt[1]));
function routeLine() { if (inside || !P.inCar || !P.path || P.path.length < 2 || PUR || CUT || S.cfg.routeLine === false) return; const n = P.path.length, a = Math.min(1, (n - 1) / 7) * .42; if (a < .02) return;
  const [ox, oy] = iso(P.x, P.y); ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(ox, oy); { const pp = P.path; for (let i = 0; i < n; i++) { if (i > 0 && i < n - 1) { const a0 = pp[i - 1], a1 = pp[i], a2 = pp[i + 1]; if ((a1[0] - a0[0]) * (a2[1] - a1[1]) === (a1[1] - a0[1]) * (a2[0] - a1[0])) continue; } const p = isoP(pp[i]); ctx.lineTo(p[0], p[1]); } } /* only the corners: a grid route is mostly straight runs, so a handful of vertices instead of one per tile (perf pass: the line cost ~2 ms a frame in software rendering) */
  ctx.strokeStyle = 'rgba(0,0,0,' + (a * .6).toFixed(3) + ')'; ctx.lineWidth = 6; ctx.stroke(); ctx.strokeStyle = 'rgba(245,184,0,' + a.toFixed(3) + ')'; ctx.lineWidth = 3; ctx.stroke(); ctx.restore(); }
const ROUTE_ITEM = { d: -1e9, f: () => { ctx.setTransform(ROUTE_ITEM.z, 0, 0, ROUTE_ITEM.z, ROUTE_ITEM.tx, ROUTE_ITEM.ty); routeLine(); } };
function routeDraw(now) { if (!hasSk('pat2') || inside || !P.inCar || !P.path || P.path.length < 2) return;
  const m = ctx.getTransform(), sc = Math.hypot(m.a, m.b) || 1, x0 = -m.e / sc - 40, y0 = -m.f / sc - 40, x1 = x0 + ctx.canvas.width / sc + 80, y1 = y0 + ctx.canvas.height / sc + 80;
  const odd = Math.floor((now / 120) % 1 * 2); ctx.beginPath(); let n = 0;
  for (let i = odd ? 1 : 0; i < P.path.length; i += 2) { const [sx, sy] = isoP(P.path[i]); if (sx < x0 || sx > x1 || sy < y0 || sy > y1) continue; ctx.moveTo(sx + 3.2, sy); ctx.ellipse(sx, sy, 3.2, 1.6, 0, 0, Math.PI * 2); n++; }
  if (n) { ctx.fillStyle = 'rgba(245,184,0,.55)'; ctx.fill(); } }
function guideDraw(now, z) {
  if (scene || document.body.classList.contains('cine')) return; const G = guideTarget(); if (!G) return; const dist = Math.hypot(G.x - P.x, G.y - P.y); if (dist < 2) return;
  const col = G.side ? '56,189,248' : '245,184,0', [px, py] = iso(P.x, P.y), [ax, ay] = iso(G.ax, G.ay), ang = Math.atan2((ay - py) * 2, ax - px), pul = 1 + Math.sin(now / 220) * .08;
  const m0 = ctx.getTransform(); ctx.translate(px, py); ctx.scale(1, .5); ctx.rotate(ang); ctx.translate(40 + Math.sin(now / 260) * 4, 0); ctx.scale(pul, pul); /* pass 36: the frame's transform put back by hand, colors made once (no save and restore) */
  ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.moveTo(16, 2); ctx.lineTo(-8, -14); ctx.lineTo(-3, 2); ctx.lineTo(-8, 18); ctx.closePath(); ctx.fill();
  ctx.fillStyle = G.side ? 'rgba(56,189,248,.95)' : 'rgba(245,184,0,.95)'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(16, 0); ctx.lineTo(-8, -16); ctx.lineTo(-3, 0); ctx.lineTo(-8, 16); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.setTransform(m0);
  // off screen: pin an arrow to the edge of the screen
  const [tx, ty] = iso(G.x, G.y), sx = cv.width / 2 + (tx - cam.x) * z, sy = cv.height / 2 + (ty - 40 - cam.y) * z, m = 46 * (cv.width / innerWidth);
  if (sx > m && sy > m && sx < cv.width - m && sy < cv.height - m) return;
  const cx = cv.width / 2, cy = cv.height / 2, a2 = Math.atan2(sy - cy, sx - cx), k = Math.min((cv.width / 2 - m) / Math.abs(Math.cos(a2) || 1e-6), (cv.height / 2 - m * 1.6) / Math.abs(Math.sin(a2) || 1e-6)), ex = cx + Math.cos(a2) * k, ey = cy + Math.sin(a2) * k, sc = cv.width / innerWidth;
  ctx.save(); ctx.setTransform(sc, 0, 0, sc, 0, 0); const X = ex / sc, Y = ey / sc;
  ctx.fillStyle = 'rgba(8,14,28,.85)'; ctx.beginPath(); ctx.arc(X, Y, 22, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(' + col + ',1)'; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.translate(X, Y); ctx.rotate(a2); ctx.fillStyle = 'rgba(' + col + ',1)'; ctx.beginPath(); ctx.moveTo(13, 0); ctx.lineTo(-6, -9); ctx.lineTo(-2, 0); ctx.lineTo(-6, 9); ctx.closePath(); ctx.fill(); ctx.rotate(-a2);
  ctx.font = '800 10px Meridian,system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const lab = G.lab || (Math.round(dist * 4) * 5 + ' ft'); const w = ctx.measureText(lab).width + 10, ly = Y > cv.height / sc / 2 ? -34 : 34;
  ctx.fillStyle = 'rgba(8,14,28,.85)'; ctx.beginPath(); ctx.roundRect(-w / 2, ly - 8, w, 16, 8); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillText(lab, 0, ly); ctx.restore();
}

// ---------- lore: discovered by exploring, by the story and by closing side cases ----------
const loreQ = []; let loreT = 3, loreBusy = false, loreWait = 0; // loreWait: since when a lore card has been waiting its turn
// a fair queue: once a lore card has waited three seconds, the next banner or trophy lets it go first
const loreFirst = () => loreQ.length && !loreBusy && loreWait && performance.now() - loreWait > 3000 && performance.now() - loreWait < 30000;
function loreCheck(dt) {
  loreT -= dt; if (loreT > 0 || ATTRACT) return; loreT = 1.2; const fresh = [];
  LORE.forEach((e) => {
    if (S.lore[e.id]) return; const w = e.when; let ok = false;
    if (w === 'start') { S.lore[e.id] = 1; saveS(); return; } // the opening entries are in the journal from day one
    if (w[0] === 'd' && /^d\d$/.test(w)) ok = S.unlocked.includes(+w.slice(1));
    else if (w.slice(0, 2) === 'ch') ok = !!S.lore[w];
    else if (w.slice(0, 5) === 'side:') { const q = sideQ(w.slice(5)); ok = !!q && sideClosed(q); }
    else if (w.slice(0, 7) === 'friend:') ok = ((S.npc || {})[w.slice(7)] || 0) >= 2;
    else if (w.slice(0, 5) === 'rare:') ok = !!(S.rare || {})[w.slice(5)];
    else if (w.slice(0, 6) === 'visit:' && !inside) { const nm = w.slice(6), l = W.lots.find((x) => x.name && x.name.indexOf(nm) >= 0); if (l) { const [dx, dy] = doorSpot(l); ok = Math.hypot(dx - P.x, dy - P.y) < 4.5; } }
    if (ok) { S.lore[e.id] = 1; fresh.push(e); }
  });
  if (fresh.length) { saveS(); loreQ.push(fresh); stat('lore', fresh.length); setTimeout(lorePop, 300); }
}
// pass 16 (2026-12-02): a pop-up's sparkle layer is the whole screen, but the sparkles cover a small part of it; each
// frame clears only the box they covered last frame (plus their size) instead of every pixel
function fxBox() { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; return { add(x, y, r) { x0 = Math.min(x0, x - r - 2); y0 = Math.min(y0, y - r - 2); x1 = Math.max(x1, x + r * 2 + 2); y1 = Math.max(y1, y + r * 2 + 2); }, clear(g) { if (x1 >= x0) { g.globalAlpha = 1; g.clearRect(Math.floor(x0), Math.floor(y0), Math.ceil(x1 - x0) + 1, Math.ceil(y1 - y0) + 1); } else g.clearRect(0, 0, g.canvas.width, g.canvas.height); x0 = y0 = 1e9; x1 = y1 = -1e9; } }; }
function lorePop() {
  if (loreBusy || !loreQ.length) { loreWait = 0; return; } loreWait = loreWait || performance.now(); if (!quiet('lore') || ON.active || scene || (call && !call.accepted) /* a call waiting for your answer comes first */ || storyBusy || looting || MG.busy || !$('modal').hidden || !$('dlg').hidden || !fe().hidden || EP.busy || document.querySelector('.tCard, .introCine, .gradCred, .recap, .brief, .cn')) { setTimeout(lorePop, 700); return; }
  loreBusy = true; loreWait = 0; PREM.onLore(); const es = loreQ.shift(), e = es[0], many = es.length > 1, tot = LORE.length, have = LORE.filter((x) => S.lore[x.id]).length;
  const el = document.createElement('div'); el.className = 'lorePop';
  el.innerHTML = '<canvas class="lpFx"></canvas><div class="lpCard"><div class="lpBook"><span>📜</span></div><small>' + (many ? es.length + ' lore entries discovered' : 'Lore discovered') + ' · ' + have + ' of ' + tot + '</small><h2>' + esc(many ? es.map((x) => x.title).join(' · ') : e.title) + '</h2><p>' + esc(many ? 'New pages in your Field Journal.' : e.text) + '</p><div class="lpBtns"><button type="button" data-a="read">' + 'Read in journal' + '</button><button type="button" class="ghost" data-a="ok">Back to patrol</button></div></div>';
  document.body.appendChild(el); paused = true;
  const fx = el.querySelector('.lpFx'), g = fx.getContext('2d'), dpr = Math.min(2, devicePixelRatio || 1); fx.width = innerWidth * dpr; fx.height = innerHeight * dpr;
  let parts = [], raf = 0; for (let i = 0; i < 70; i++) { const a = Math.random() * Math.PI * 2, v = (2 + Math.random() * 6) * dpr; parts.push({ x: fx.width / 2, y: fx.height * .42, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2 * dpr, s: (1.5 + Math.random() * 3) * dpr, life: 1 }); }
  const box = fxBox(); const loop = () => { if (!el.isConnected) return; /* pass 14: stops with its card */ box.clear(g); parts.forEach((p) => { p.x += p.vx; p.y += p.vy; p.vx *= .97; p.vy = p.vy * .97 + .03 * dpr; p.life -= .007; const al = Math.max(0, p.life), sq = Math.round(p.s * 2) / 2; if (al > .004) { g.globalAlpha = al; shapeAt(g, 'ember' + sq, p.x, p.y, sq + 1, sq + 1, (cg) => { cg.fillStyle = '#ffe9a8'; cg.beginPath(); cg.arc(0, 0, sq, 0, 7); cg.fill(); }); g.globalAlpha = 1; } box.add(p.x, p.y, p.s + 2); }); /* pass 48: one stamp per size, its fade from the copy's own alpha (it was a stamp per size and fade step: 300 to make) */ /* pass 24: each ember a stamp by fade step */ parts = parts.filter((p) => p.life > 0); if (Math.random() < .25) parts.push({ x: Math.random() * fx.width, y: fx.height + 5, vx: 0, vy: -1.2 * dpr, s: 1.6 * dpr, life: 1 }); raf = requestAnimationFrame(loop); }; loop();
  requestAnimationFrame(() => el.classList.add('in'));
  if (S.sound) [523, 659, 784, 1047, 1319].forEach((f, i) => beep(f, .5, 'sine', .025, i * .11));
  const close = (read) => { el.classList.remove('in'); el.classList.add('out'); setTimeout(() => { cancelAnimationFrame(raf); el.remove(); paused = false; loreBusy = false; if (read) { jTab = 'lore'; JLORE = e.id; journal(); } else setTimeout(lorePop, 400); }, 380); };
  el.querySelectorAll('[data-a]').forEach((b) => b.onclick = (ev) => { ev.stopPropagation(); close(b.dataset.a === 'read'); });
  el.__yield = () => { cancelAnimationFrame(raf); el.remove(); loreBusy = false; paused = false; loreQ.unshift(es); setTimeout(lorePop, 700); }; // a conversation that starts now goes first; the card comes back after it
}
let JLORE = null;
const LORE_DIST = {}; DISTRICTS.forEach((D) => { const put = (x) => { if (Array.isArray(x) && x[1]) LORE_DIST[x[1]] = D.name; else if (x && x.strip) x.strip.forEach(put); }; D.lots.forEach(put); });

// ---------- field abilities from the skill tree ----------
let ABIL = {};
let NOTEBK = 1, PASSED = 1, WAVED = {};
function abilitiesInit() { ABIL = {}; NOTEBK = 1; PASSED = 1; WAVED = {}; SKILLS.forEach((k) => { if (k.active && hasSk(k.id)) ABIL[k.active.key] = { left: k.active.uses, icon: k.active.icon, name: k.name, until: 0 }; }); if (CERTX && CERTX.has('evo') && !ABIL.code3) ABIL.code3 = { left: 1, icon: '🚨', name: 'Code 3 (certified)', until: 0 }; abilHud(); }
function abilHud() {
  const el = $('abil'); if (!el) return; const keys = Object.keys(ABIL);
  el.hidden = !keys.length || !!inside && false; el.innerHTML = keys.map((k) => '<button type="button" data-ab="' + k + '" class="' + (ABIL[k].left ? '' : 'used') + (ABIL[k].until > clock ? ' on' : '') + '" title="' + esc(ABIL[k].name) + '"><span>' + ABIL[k].icon + '</span><em>' + ABIL[k].left + '</em></button>').join('');
  el.querySelectorAll('[data-ab]').forEach((b) => b.onclick = () => useAbility(b.dataset.ab));
}
function useAbility(k) { stat('ab_' + k);
  const a = ABIL[k]; if (!a || !a.left || paused) return; a.left--;
  if (k === 'summon') { for (let i = 0; i < 2; i++) { const c = newCitizen(); const near = (inside ? W.walk : W.walk).filter((t) => Math.hypot(t[0] - P.x, t[1] - P.y) < 7 && Math.hypot(t[0] - P.x, t[1] - P.y) > 2); const t = near.length ? near[Math.floor(Math.random() * near.length)] : null; if (t) { c.x = t[0] + .5; c.y = t[1] + .5; } citizens.push(c); } radio(S.cs, 'Community Policing: a couple of locals want a word.'); }
  if (k === 'code3') { const dur = hasSk('pat4') ? 360 : 180; a.until = clock + dur; BUFF.speedTo = Math.max(BUFF.speedTo, clock + dur); BUFF.speedMul = Math.max(BUFF.speedMul || 1, 1.35); BUFF.wait += 40; radio(S.cs, 'Code 3, lights and siren.'); if (S.sound) { beep(720, .4, 'sine', .02); beep(980, .4, 'sine', .02, .45); } }
  if (k === 'canvass') { const R2 = 13; observes.forEach((o) => { if (Math.hypot(o.x - P.x, o.y - P.y) < R2) o.seen = true; }); FX.caches.forEach((c) => { c.shown = Math.hypot(c.x - P.x, c.y - P.y) < R2; }); W.secrets.forEach((x) => { if (Math.hypot(x.x - P.x, x.y - P.y) < R2) x.shown = true; }); FX.pulse = { t: performance.now() }; radio(S.cs, 'Canvassing the area.'); beep(440, .3, 'sine', .04); }
  abilHud();
}
// tips from regulars when you are a pillar of the district
let tipT = 90;
// your work cell: friends on your beat (friendship 3 of 6) get the number, and you hear about it once
// your contacts: swap numbers with anyone in a conversation (the card button), and good friends on your beat have it
// already. Anyone in your contacts can call you with a tip, and a case step with them can be a phone call.
const TEMP_IDS = /^(caller|cit|amb|staff|busker|truck|mate|partner|evp|inc|server|fan|driver)$/;
const contactKey = (id, name) => (TEMP_IDS.test(id) ? 'n:' + name : id);
const hasCell = (id, name) => !!(S.cell || {})[id] || !!(S.contacts || {})[contactKey(id, name || '')];
const ON_AIR = (id) => !!id && (OFFICERISH(id) || /^disp_/.test(id) || /^(fire|medic)$/.test((castLook(id) || {}).job || ''));
const OFFICERISH = (id) => !!(id && (id === 'castillo' || CAST[id] || UNIT_CAST[id] || /^(officer|plain|dispatch)$/.test((castLook(id) || {}).job || '')));
function addContact(id, n) { S.contacts = S.contacts || {}; const k = contactKey(id, n.name); if (S.contacts[k]) return; CONTACT_V++; S.contacts[k] = { name: n.name, role: n.role || '', d: W ? W.did : 0, at: Date.now() }; saveS(); toast('📇 You and ' + n.name + ' swapped numbers. You can call each other now.'); stat('contacts'); }
function cellCheck(id) { if (!id || hasCell(id) || (S.npc[id] || 0) < 3) return; /* friends have it already */ const n = NPCS.find((x) => x.id === id) || TEMP[id]; if (!n || n.cat) return; S.cell = S.cell || {}; S.cell[id] = 1; CONTACT_V++; toast('📱 You gave ' + n.name + ' your work cell. Next time they see something, they can call you directly.'); }
function tipsUpdate(dt) { if (!hasSk('com4') || inside) return; tipT -= dt; if (tipT > 0) return; tipT = 120 + Math.random() * 80; const r = regs.filter((x) => (S.npc || {})[x.n.id] > 0); const c = FX.caches.find((x) => !x.shown) || null; if (!r.length) return; const who = r[Math.floor(Math.random() * r.length)].n; const tip = (msg) => hasCell(who.id) ? radio('📱 ' + who.name + ' (work cell)', msg) : radio('Dispatch', who.name + ' called the non-emergency line and asked us to pass this to you: ' + msg); /* people call it in, or call your work cell if you gave them the number */
  if (c) { c.shown = true; tip('There\'s something out on the street you should see. I marked where.'); } else { const o = newObserve(); o.seen = true; observes.push(o); tip('Something doesn\'t look right near ' + esc(W.D.name) + '. Thought you should know.'); } }
// the skill tree screen
function skillsHTML() {
  const lvl = [0, 200, 600, 1200, 2000, 3000, 4200, 5600, 7200, 9000].filter((t) => S.xp >= t).length, chd = CHAPTERS.filter((c) => (S.story[c.d] || 0) >= c.steps.length).length, pts = skillPoints(S, lvl, chd);
  return BLD.card() + CAR.card() + CERT.card() + '<p class="lkSum"><b class="skPts">' + pts + '</b> skill point' + (pts === 1 ? '' : 's') + ' to spend. You earn one with every promotion, story chapter, finished friendship story and case file set.' + (Object.keys(S.skills || {}).length && S.respecW !== weekNow() ? ' <button type="button" class="feBtn" id="skRespec">Retrain at the gym (once a week)</button>' : '') + '</p><div class="skTree">' + BRANCHES.map((b) => '<div class="skCol" style="--bc:' + b.color + '"><div class="skH"><span>' + b.icon + '</span><b>' + b.name + '</b><small>' + b.blurb + '</small></div>' +
    SKILLS.filter((k) => k.b === b.id).map((k) => { const has = hasSk(k.id), can = canLearn(S, k) && pts > 0; return '<button type="button" class="skNode' + (has ? ' has' : can ? ' can' : ' no') + (k.active ? ' act' : '') + '" data-sk="' + k.id + '"' + (has || !can ? ' disabled' : '') + '><i>' + (has ? '✓' : k.tier) + '</i><span><b>' + esc(k.name) + (k.active ? ' <em>Active</em>' : '') + '</b><small>' + esc(k.text) + '</small></span></button>'; }).join('') + '</div>').join('') + '</div>';
}
function learn(id) { S.skills = S.skills || {}; S.skills[id] = Date.now(); saveS(); refreshGear(); abilitiesInit(); hud(); beep(784, .12, 'triangle', .05); beep(1175, .2, 'triangle', .05, .1); }

// ---------- ambience: clouds, fireflies, steam, wet reflections, color grade ----------
let AMB = { grass: [], holes: [] };
function ambienceInit() {
  AMB = { grass: [], holes: [], water: [], puddles: [] }; if (!W || W.inside) return;
  for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) { const v = W.at(x, y); if (v === T.GRASS && (x * 7 + y * 13) % 5 === 0) AMB.grass.push([x + .5, y + .5, Math.random() * 9]); if (v === T.ROAD && x % 11 === 1 && y % 11 === 6) AMB.holes.push([x + .5, y + .5]); if (v === T.WATER && (x + y * 3) % 2 === 0) AMB.water.push([x, y]); if ((v === T.ROAD || v === T.LOT || v === T.WALK) && ((x * 92821) ^ (y * 68917)) % 23 === 0) AMB.puddles.push([x + .3 + ((x * 7) % 5) / 12, y + .3 + ((y * 11) % 5) / 12, .6 + ((x + y) % 4) / 6]); }
}
// with chunked ground the covers are baked in (groundChunk); only a single prebuilt ground canvas still needs them here
function ambienceGround() { if (inside || !G || !G.canvas) return; const z = cam.z * dpr, hw = cv.width / 2 / z + 40, hh = cv.height / 2 / z + 40; AMB.holes.forEach((h) => { const q = h._iso || (h._iso = iso(h[0], h[1])), sx = q[0], sy = q[1]; if (sx < cam.x - hw || sx > cam.x + hw || sy < cam.y - hh || sy > cam.y + hh) return; ctx.drawImage(MANHOLE || (MANHOLE = manholeSprite()), sx - 10, sy - 5.5, 20, 11); }); }
let MANHOLE = null;
function manholeSprite() { const [c, g] = hiCanvas(20, 11, 3); g.fillStyle = '#2b3038'; g.beginPath(); g.ellipse(10, 5.5, 9, 4.5, 0, 0, Math.PI * 2); g.fill(); g.strokeStyle = '#4a515c'; g.lineWidth = 1; g.stroke(); return c; }
// water sparkles, grouped once per district into 8x8-tile blocks with their screen bounds (vfxGround)
let WCH = null, WCHF = null;
function waterChunks() { if (WCHF === AMB.water && WCH) return WCH; WCHF = AMB.water; const m = new Map();
  for (const [x, y] of AMB.water) { const k = (x >> 3) + ',' + (y >> 3), ph = x * 1.7 + y * 2.3, p = iso(x + .5 + Math.sin(ph) * .3, y + .5 + Math.cos(ph) * .3); let B = m.get(k); if (!B) m.set(k, B = { a: [], x0: 1e9, x1: -1e9, y0: 1e9, y1: -1e9 }); B.a.push(ph, p[0], p[1]); B.x0 = Math.min(B.x0, p[0] - 6); B.x1 = Math.max(B.x1, p[0] + 6); B.y0 = Math.min(B.y0, p[1] - 4); B.y1 = Math.max(B.y1, p[1] + 4); }
  WCH = [...m.values()].map((B) => ({ t: Float32Array.from(B.a), x0: B.x0, x1: B.x1, y0: B.y0, y1: B.y1 })); return WCH; }
// rain puddles by block, with each puddle's screen spot and ripple offset worked out once: [x, r, sx, sy, ox, oy] per puddle
let PCH = null, PCHF = null; const RIPQ = [], PUDQ = []; const RIPC = Array.from({ length: 41 }, (_, i) => 'rgba(220,235,250,' + (.5 * i / 40).toFixed(4) + ')');
function puddleChunks() { if (PCHF === AMB.puddles && PCH) return PCH; PCHF = AMB.puddles; const m = new Map();
  for (const [x, y, r] of AMB.puddles) { const k = (x >> 3) + ',' + (y >> 3), [sx, sy] = iso(x, y); let B = m.get(k); if (!B) m.set(k, B = { a: [], x0: 1e9, x1: -1e9, y0: 1e9, y1: -1e9 }); B.a.push(x, r, sx, sy, Math.sin(x * 9) * 6, Math.cos(y * 7) * 2); const w = 20 * r + 14; B.x0 = Math.min(B.x0, sx - w); B.x1 = Math.max(B.x1, sx + w); B.y0 = Math.min(B.y0, sy - 12 * r - 8); B.y1 = Math.max(B.y1, sy + 12 * r + 8); }
  PCH = [...m.values()].map((B) => ({ t: Float32Array.from(B.a), x0: B.x0, x1: B.x1, y0: B.y0, y1: B.y1 })); return PCH; }
function vfxGround(now, vis) { // under the objects: puddles in the rain, sparkles on the water
  if (inside) return; const h = hourNow(), day = h >= 7 && h < 18.5;
  if (FX.rain) { const ch = puddleChunks(); ctx.lineWidth = .8; // in 8x8-tile blocks like the river: blocks off screen are skipped whole, and each puddle's place is worked out once
    for (let c = 0; c < ch.length; c++) { const B = ch[c]; if (B.x1 < BV[0] || B.x0 > BV[1] || B.y1 < BV[2] || B.y0 > BV[3]) continue; const t = B.t;
      for (let i = 0; i < t.length; i += 6) { const sx = t[i + 2], sy = t[i + 3]; if (!vis(sx, sy)) continue; PUDQ.push(sx, sy, Math.round(t[i + 1] * 10) / 10);
        const k = ((now / 700 + t[i] * 3.1) % 1), ki = Math.round(k * 40); RIPQ.push(sx + t[i + 4], sy + t[i + 5], ki); } }
    // pass 20: the rings are stamps (one per step of 40 and zoom), laid down on whole pixels after the puddles
    // pass 25: the puddles too, painted at the screen's own scale and laid down 1:1 instead of stretched from a 2x sprite
    if (PUDQ.length) { const m = ctx.getTransform(), z2 = m.a; ctx.setTransform(1, 0, 0, 1, 0, 0); for (let i = 0; i < PUDQ.length; i += 3) { const q = PUDQ[i + 2]; shapeAt(ctx, 'pud' + (day ? 'd' : 'n') + q + '|' + z2, PUDQ[i] * m.a + m.e, PUDQ[i + 1] * m.d + m.f, (18 * q + 1) * z2, (8 * q + 1) * z2, (cg) => { cg.scale(z2, z2); const pg = cg.createRadialGradient(-4, -2, 1, 0, 0, 16 * q); pg.addColorStop(0, day ? 'rgba(200,220,240,.35)' : 'rgba(255,220,160,.22)'); pg.addColorStop(.7, 'rgba(60,80,110,.25)'); pg.addColorStop(1, 'rgba(60,80,110,0)'); cg.fillStyle = pg; cg.beginPath(); cg.ellipse(0, 0, 18 * q, 8 * q, 0, 0, Math.PI * 2); cg.fill(); }); } ctx.setTransform(m); PUDQ.length = 0; }
    if (RIPQ.length) { const m = ctx.getTransform(), z2 = m.a; ctx.setTransform(1, 0, 0, 1, 0, 0); for (let i = 0; i < RIPQ.length; i += 3) { const ki = RIPQ[i + 2], k = ki / 40, rx = (1 + k * 7) * z2, ry = (.5 + k * 3.5) * z2; shapeAt(ctx, 'rip' + ki + '|' + z2, RIPQ[i] * m.a + m.e, RIPQ[i + 1] * m.d + m.f, rx + z2, ry + z2, (cg) => { cg.strokeStyle = RIPC[40 - ki]; cg.lineWidth = .8 * z2; cg.beginPath(); cg.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); cg.stroke(); }); } ctx.setTransform(m); RIPQ.length = 0; } }
  if (S.cfg.quality !== 'low') { const tw = now / 1000 * 2.2, ch = waterChunks(); // the river in 8x8-tile blocks: blocks off screen are skipped whole, and each sparkle's place and phase are worked out once
    for (let c = 0; c < ch.length; c++) { const B = ch[c]; if (B.x1 < BV[0] || B.x0 > BV[1] || B.y1 < BV[2] || B.y0 > BV[3]) continue; const t = B.t;
      for (let i = 0; i < t.length; i += 3) { const k = Math.sin(tw + t[i]); if (k < .86) continue; const sx = t[i + 1], sy = t[i + 2]; if (!vis(sx, sy)) continue; const a = (k - .86) / .14; ctx.fillStyle = day ? 'rgba(255,255,255,' + (.8 * a) + ')' : 'rgba(255,240,200,' + (.45 * a) + ')'; ctx.beginPath(); ctx.moveTo(sx - 4 * a, sy); ctx.lineTo(sx, sy - 1.5 * a); ctx.lineTo(sx + 4 * a, sy); ctx.lineTo(sx, sy + 1.5 * a); ctx.fill(); } } }
}
function sirenWash(now) { // emergency lights wash over the street, day and night
  if (inside) return; const ph = Math.floor(now / 160) % 2, night = NIGHT, src = [];
  if ((P.inCar || P.boat) && call && call.accepted) src.push([P.x, P.y]);
  eachOther((k, o) => { if (o.v && o.st === 'call') src.push([o.rx, o.ry]); });
  if (!src.length) return; ctx.save(); ctx.globalCompositeOperation = 'lighter';
  // pass 13 (2026-12-02): each wash is one glow shape per color, made once and stamped at the size it lands on screen
  // (it was a new gradient and path for every light, every frame)
  const m = ctx.getTransform(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  src.forEach(([x, y]) => { const [sx, sy] = iso(x, y); [[-1, ph ? '255,40,40' : '40,90,255'], [1, ph ? '40,90,255' : '255,40,40']].forEach(([d, c]) => { const gx = sx + d * 26, gy = sy + 4, X = gx * m.a + m.e, Y = gy * m.d + m.f, key = 'wash' + c + (night ? 1 : 0); stampAt(ctx, washSprite(c, night), key, X - 90 * m.a, Y - 46 * m.d, 180 * m.a, 92 * m.d); }); });
  ctx.restore();
}
function ambienceWorld(now) { // drawn in world space, after objects, before lighting
  const h = hourNow(), day = h >= 7 && h < 18;
  if (day && !inside) { // cloud shadows drifting across the city
    ctx.save(); ctx.fillStyle = 'rgba(10,20,40,.10)';
    for (let k = 0; k < 4; k++) { const t = now / 1000 * 6 + k * 700, x = ((t % 2600) - 1300) + (k % 2) * 300, y = -200 + k * 380 + Math.sin(t / 900) * 40; ctx.beginPath(); ctx.ellipse(x, y + 300, 260, 110, -.25, 0, Math.PI * 2); ctx.ellipse(x + 160, y + 330, 180, 80, -.2, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
  }
  if (!inside) { const z = cam.z * dpr, hw = cv.width / 2 / z + 60, hh = cv.height / 2 / z + 80; AMB.holes.forEach((h, k) => { if (k % 2) return; const q = h._iso || (h._iso = iso(h[0], h[1])), sx = q[0], sy = q[1]; if (sx < cam.x - hw || sx > cam.x + hw || sy < cam.y - hh || sy > cam.y + hh) return;
    const m = ctx.getTransform(), z2 = m.a; ctx.setTransform(1, 0, 0, 1, 0, 0); for (let i = 0; i < 4; i++) { const a = ((now / 2600 + i / 4 + k * .17) % 1), ai = Math.round(a * 32), aa = ai / 32, r = (5 + aa * 12) * z2, X = (sx + Math.sin(a * 6 + i) * 6) * m.a + m.e, Y = (sy - a * 46) * m.d + m.f;
      shapeAt(ctx, 'puff' + ai + '|' + z2, X, Y, r + 1, r + 1, (cg) => { cg.globalAlpha = .22 * (1 - aa); cg.fillStyle = '#e6ecf5'; cg.beginPath(); cg.arc(0, 0, r, 0, Math.PI * 2); cg.fill(); }); } ctx.setTransform(m); }); } /* pass 23: puffs are stamps by size step, laid on whole pixels */ /* the steam fades by alpha: no new color string per puff per frame */
}
function ambienceGlow(glow, now) { // additive pass at night
  const h = hourNow(), night = h >= 19.5 || h < 5.5;
  if (night && !inside) AMB.grass.forEach(([x, y, ph]) => { const t = now / 1000 + ph, fx = x + Math.sin(t * .7) * .6, fy = y + Math.cos(t * .5) * .6, [ix, iy] = iso(fx, fy), on = (Math.sin(t * 2.3) + 1) / 2; if (on > .45) glow(ix, iy - 14 - Math.sin(t) * 6, 6 + on * 4, 'rgba(210,255,120,' + (.35 * on) + ')'); });
  if (FX.rain && !inside) VL.forEach((p) => { if (p.t !== 'lamp' || !p.on) return; /* the lights on screen this frame (VL), not every lamp in the district */ const q = isoC(p), ix = q[0], iy = q[1]; glow(ix + 10, iy + 10, 22, 'rgba(255,214,150,.22)'); glow(ix + 10, iy + 26, 14, 'rgba(255,214,150,.14)'); });
}
// the grade and the sun bloom are smooth gradients that only change with the hour band, so they are painted once at
// half resolution and stamped onto each frame (the same look, without re-rasterising two gradients every frame)
// (speed pass, 2026-12-01) The frame's own layers are painted at full size: stretching a half-size layer over the screen
// costs about fifteen times a 1:1 copy where the browser draws without the graphics chip, and three of them went down
// every frame. A full-size gradient is the same picture (smoother, if anything). The fused shader path keeps the half-
// size ones: it uploads each layer to the graphics chip once. Kept layers stay under about six screens of pixels.
const GRADEC = new Map(); let gradePx = 0;
function gradeLayer(key, w, h, paint, full) { const k = (full ? 'F' : '') + key; let c = GRADEC.get(k); if (!c) { const sc = full ? 1 : .5; c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w * sc)); c.height = Math.max(1, Math.ceil(h * sc)); const px = c.width * c.height;
    while (GRADEC.size && (gradePx + px > 6 * w * h || GRADEC.size > 12)) { const [k0, c0] = GRADEC.entries().next().value; GRADEC.delete(k0); gradePx -= c0.width * c0.height; }
    const g = c.getContext('2d'); g.scale(sc, sc); paint(g, w, h); GRADEC.set(k, c); gradePx += px; } else { GRADEC.delete(k); GRADEC.set(k, c); } return c; }
// the night's desaturation: 28% of the way to each color's own brightness (the one place the frame uses that blend)
function nightSat(W0, H0) { ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = 'rgba(128,128,128,.28)'; ctx.fillRect(0, 0, W0, H0); ctx.globalCompositeOperation = 'source-over'; }
// a color with the night's desaturation already in it (28% toward its own brightness, as the 'saturation' pass does)
function desat(rgba) { const m = rgba.match(/[\d.]+/g).map(Number), L = .3 * m[0] + .59 * m[1] + .11 * m[2], f = (v) => +(v + .28 * (L - v)).toFixed(2); return 'rgba(' + f(m[0]) + ',' + f(m[1]) + ',' + f(m[2]) + ',' + m[3] + ')'; }
// each district's own light at dawn, day, dusk and night (top of the screen, bottom): Central the warm civic default,
// Eastside neon at night and hot afternoons, Riverside mist at dawn and gold off the water at dusk, the industrial park
// hazy by day and sodium-orange at night, Justice Row cool marble and a violet dusk
const DLIGHT = { [-1]: [['rgba(255,170,120,.16)', 'rgba(255,220,180,0)'], ['rgba(255,240,210,.07)', 'rgba(120,170,255,.05)'], ['rgba(255,110,90,.16)', 'rgba(255,170,90,.08)'], ['rgba(40,70,160,.12)', 'rgba(10,20,60,.06)']],
  0: [['rgba(255,170,120,.16)', 'rgba(255,220,180,0)'], ['rgba(255,244,220,.08)', 'rgba(150,190,255,.05)'], ['rgba(255,120,90,.16)', 'rgba(255,180,100,.08)'], ['rgba(60,80,170,.12)', 'rgba(20,30,70,.06)']],
  1: [['rgba(255,150,170,.15)', 'rgba(255,210,190,.02)'], ['rgba(255,232,196,.10)', 'rgba(255,196,140,.05)'], ['rgba(255,90,150,.17)', 'rgba(140,80,210,.09)'], ['rgba(160,60,210,.14)', 'rgba(20,130,170,.09)']],
  2: [['rgba(190,220,255,.17)', 'rgba(200,240,220,.05)'], ['rgba(230,255,240,.07)', 'rgba(100,190,220,.07)'], ['rgba(255,190,100,.19)', 'rgba(255,140,90,.08)'], ['rgba(40,100,150,.14)', 'rgba(10,50,70,.08)']],
  3: [['rgba(232,204,160,.16)', 'rgba(200,190,170,.05)'], ['rgba(242,226,190,.11)', 'rgba(190,185,170,.07)'], ['rgba(255,130,60,.19)', 'rgba(180,90,60,.08)'], ['rgba(255,150,50,.12)', 'rgba(70,45,30,.08)']],
  4: [['rgba(255,200,170,.13)', 'rgba(220,220,240,.04)'], ['rgba(235,240,255,.09)', 'rgba(170,180,225,.06)'], ['rgba(190,120,210,.17)', 'rgba(255,150,120,.08)'], ['rgba(80,90,190,.14)', 'rgba(30,30,85,.08)']] };
function grade(dk) { // screen-space color grade by time of day
  if (S.cfg.quality === 'low') return;
  const h = hourNow(), W0 = cv.width, H0 = cv.height, ultra = S.cfg.quality === 'ultra'; ctx.setTransform(1, 0, 0, 1, 0, 0);
  const band = h >= 6 && h < 8.5 ? 0 : h >= 8.5 && h < 16.5 ? 1 : h >= 16.5 && h < 19.5 ? 2 : 3;
  const dd = inside || !W ? -1 : W.did, DG = DLIGHT[dd] || DLIGHT[-1];
  const gl = () => gradeLayer('g' + band + '|' + dd + ultra + W0 + 'x' + H0, W0, H0, (g) => { const gr = g.createLinearGradient(0, 0, 0, H0); gr.addColorStop(0, DG[band][0]); gr.addColorStop(1, DG[band][1]);
    if (!ultra) g.globalAlpha = .55; g.fillStyle = gr; g.fillRect(0, 0, W0, H0); }, true);
  const night = h >= 19.5 || h < 5.5, day = h >= 8 && h < 17, gk = h >= 15.5 && h < 18.5 ? (h < 17.25 ? (h - 15.5) / 1.75 : 1 - (h - 17.25) / 1.25) : 0, vk = (night ? .42 : h >= 17.5 && h < 19.5 ? .3 : .17) + (FX.storm ? .1 : 0);
  // dawn and early evening: nothing is blended between the grade and the vignette, and both are plain layers laid over the
  // frame, so they are painted into one layer and laid down once (one full-screen pass instead of two, the same picture)
  if (!ultra && !inside && !night && !day && gk <= .02) { ctx.drawImage(gradeLayer('gv' + band + '|' + dd + '|' + vk + W0 + 'x' + H0, W0, H0, (g) => { const gr = g.createLinearGradient(0, 0, 0, H0); gr.addColorStop(0, DG[band][0]); gr.addColorStop(1, DG[band][1]); g.globalAlpha = .55; g.fillStyle = gr; g.fillRect(0, 0, W0, H0); g.globalAlpha = vk; vigPaint(g, W0, H0); g.globalAlpha = 1; }, true), 0, 0, W0, H0); return; }
  // night: grade, then the desaturation, then the vignette. The desaturation is a straight mix of each color toward its
  // own brightness, so it can go first and the grade's colors can carry it already: the desaturation, then one layer
  // holding the desaturated grade and the vignette (two full-screen passes instead of three, the same picture)
  if (!ultra && !inside && night) { nightSat(W0, H0);
    ctx.drawImage(gradeLayer('gn' + band + '|' + dd + '|' + vk + W0 + 'x' + H0, W0, H0, (g) => { const gr = g.createLinearGradient(0, 0, 0, H0); gr.addColorStop(0, desat(DG[band][0])); gr.addColorStop(1, desat(DG[band][1])); g.globalAlpha = .55; g.fillStyle = gr; g.fillRect(0, 0, W0, H0); g.globalAlpha = vk; vigPaint(g, W0, H0); g.globalAlpha = 1; }, true), 0, 0); return; }
  if (ultra) ctx.globalCompositeOperation = 'soft-light'; ctx.drawImage(gl(), 0, 0, W0, H0); ctx.globalCompositeOperation = 'source-over';
  if (inside) return;
  if (night) nightSat(W0, H0);
  else if (day) { // the sun sits up and to the left; a soft warm bloom from that corner
    const bloomPaint = (g) => { const sg = g.createRadialGradient(W0 * .1, -H0 * .1, 0, W0 * .1, -H0 * .1, Math.max(W0, H0) * .9); sg.addColorStop(0, 'rgba(255,236,190,' + (FX.rain ? .04 : .14) + ')'); sg.addColorStop(1, 'rgba(255,236,190,0)'); g.fillStyle = sg; g.fillRect(0, 0, W0, H0); };
    if (gk > .02) { // late afternoon: the bloom and the golden hour are both screened on, and screen over screen is one screen of the two together, so they go down as one layer (one pass, the same picture)
      const gq = Math.round(Math.min(1, gk) * 64) / 64, gd = DNIGHT[W.did] || DNIGHT[0], key = 'bg' + (FX.rain ? 1 : 0) + gd.dusk + gq + W0 + 'x' + H0; if (!BGL || BGL.k !== key) { const c = BGL && BGL.c && BGL.c.width === W0 && BGL.c.height === H0 ? BGL.c : document.createElement('canvas'); c.width = W0; c.height = H0; const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); bloomPaint(g); g.globalCompositeOperation = 'screen'; g.globalAlpha = gq; goldPaint(g, W0, H0, gd); BGL = { k: key, c }; }
      ctx.globalCompositeOperation = 'screen'; ctx.drawImage(BGL.c, 0, 0, W0, H0); ctx.globalCompositeOperation = 'source-over'; vigDraw(vk, W0, H0); return; }
    const bl = gradeLayer('b' + (FX.rain ? 1 : 0) + W0 + 'x' + H0, W0, H0, bloomPaint, true);
    ctx.globalCompositeOperation = 'screen'; ctx.drawImage(bl, 0, 0, W0, H0); ctx.globalCompositeOperation = 'source-over';
  }
  // golden hour: the sun drops to the left edge and lays a low amber glow across the city (it was a flat afternoon right
  // up to dark). Painted once per screen size and faded in with the hour, so it costs one copy.
  if (gk > .02) { const gd = DNIGHT[W.did] || DNIGHT[0], gl2 = gradeLayer('gh' + gd.dusk + (FX.rain ? 1 : 0) + W0 + 'x' + H0, W0, H0, (g) => goldPaint(g, W0, H0, gd), true);
    ctx.globalAlpha = Math.min(1, gk); ctx.globalCompositeOperation = 'screen'; ctx.drawImage(gl2, 0, 0, W0, H0); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; }
  // a lens vignette, as on the title cards: the eye settles in the middle of the frame where the player is. Deeper at
  // night and in storms; one cached layer stamped at the hour's strength.
  vigDraw(vk, W0, H0);
}
// fused effects: the same cached layers grade() would lay on, handed to one shader pass with the night layers
const GLF = { lc: null, gc: null, tint: null }; let GLP = null; try { GLP = installGLPost(); } catch (e) { GLP = null; }
function gradeGL() { const W0 = cv.width, H0 = cv.height, f = { src: cv, lc: GLF.lc, gc: GLF.gc, lcTex: GLF.lcTex, gcTex: GLF.gcTex, tint: GLF.tint, grade: null, bloom: null, gold: null, goK: 0, vig: null, vk: 0, sat: 0 };
  if (S.cfg.quality !== 'low') { const h = hourNow(), band = h >= 6 && h < 8.5 ? 0 : h >= 8.5 && h < 16.5 ? 1 : h >= 16.5 && h < 19.5 ? 2 : 3, dd = inside || !W ? -1 : W.did, DG = DLIGHT[dd] || DLIGHT[-1];
    f.grade = gradeLayer('g' + band + '|' + dd + false + W0 + 'x' + H0, W0, H0, (g) => { const gr = g.createLinearGradient(0, 0, 0, H0); gr.addColorStop(0, DG[band][0]); gr.addColorStop(1, DG[band][1]); g.globalAlpha = .55; g.fillStyle = gr; g.fillRect(0, 0, W0, H0); });
    if (!inside) { const night = h >= 19.5 || h < 5.5, day = h >= 8 && h < 17, gk = h >= 15.5 && h < 18.5 ? (h < 17.25 ? (h - 15.5) / 1.75 : 1 - (h - 17.25) / 1.25) : 0;
      if (night) f.sat = .28; else if (day) f.bloom = gradeLayer('b' + (FX.rain ? 1 : 0) + W0 + 'x' + H0, W0, H0, (g) => { const sg = g.createRadialGradient(W0 * .1, -H0 * .1, 0, W0 * .1, -H0 * .1, Math.max(W0, H0) * .9); sg.addColorStop(0, 'rgba(255,236,190,' + (FX.rain ? .04 : .14) + ')'); sg.addColorStop(1, 'rgba(255,236,190,0)'); g.fillStyle = sg; g.fillRect(0, 0, W0, H0); });
      if (gk > .02) { const gd = DNIGHT[W.did] || DNIGHT[0]; f.gold = gradeLayer('gh' + gd.dusk + (FX.rain ? 1 : 0) + W0 + 'x' + H0, W0, H0, (g) => goldPaint(g, W0, H0, gd)); f.goK = Math.min(1, gk); }
      f.vk = (night ? .42 : h >= 17.5 && h < 19.5 ? .3 : .17) + (FX.storm ? .1 : 0); f.vig = gradeLayer('vg' + W0 + 'x' + H0, W0, H0, (g) => vigPaint(g, W0, H0)); } }
  if (GPUON) { f.tex = GPUW.worldDone(); GLP.run(f); ctx.setTransform(1, 0, 0, 1, 0, 0); return; } /* the GPU city: the frame was never on the CPU side; the fused pass draws it to the screen and the markers go on top */
  const out = GLP.run(f); if (!out) { grade(); return; } ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'copy'; ctx.drawImage(out, 0, 0); ctx.globalCompositeOperation = 'source-over'; }
let BGL = null; // the merged bloom and golden-hour layer (one at a time: it changes as the hour turns)
function goldPaint(g, W0, H0, gd) { const R = Math.max(W0, H0), sg = g.createRadialGradient(-W0 * .08, H0 * .3, 0, -W0 * .08, H0 * .3, R * 1.05); sg.addColorStop(0, 'rgba(' + gd.dusk + ',' + (FX.rain ? .08 : .28) + ')'); sg.addColorStop(.45, 'rgba(' + gd.dusk + ',' + (FX.rain ? .04 : .12) + ')'); sg.addColorStop(1, 'rgba(' + gd.dusk + ',0)'); g.fillStyle = sg; g.fillRect(0, 0, W0, H0); }
function vigPaint(g, W0, H0) { const R = Math.hypot(W0, H0) / 2, vg = g.createRadialGradient(W0 / 2, H0 * .54, R * .42, W0 / 2, H0 * .54, R); vg.addColorStop(0, 'rgba(6,9,22,0)'); vg.addColorStop(.6, 'rgba(6,9,22,.45)'); vg.addColorStop(1, 'rgba(6,9,22,1)'); g.fillStyle = vg; g.fillRect(0, 0, W0, H0); }
// pass 9 (2026-12-02): the vignette is fully clear inside 42% of its radius, so only the frame around a square inside
// that circle is laid down (four 1:1 strips; the middle would have added nothing)
function vigDraw(vk, W0, H0) { ctx.globalAlpha = vk; const L = gradeLayer('vg' + W0 + 'x' + H0, W0, H0, (g) => vigPaint(g, W0, H0), true), R = Math.hypot(W0, H0) / 2 * .42 / Math.SQRT2 - 2, cx = W0 / 2, cy = H0 * .54;
  if (L.width !== W0 || R < 8) ctx.drawImage(L, 0, 0, W0, H0); else { const x0 = Math.max(0, Math.floor(cx - R)), x1 = Math.min(W0, Math.ceil(cx + R)), y0 = Math.max(0, Math.floor(cy - R)), y1 = Math.min(H0, Math.ceil(cy + R)), b = (x, y, w, h) => { if (w > 0 && h > 0) ctx.drawImage(L, x, y, w, h, x, y, w, h); };
    b(0, 0, W0, y0); b(0, y1, W0, H0 - y1); b(0, y0, x0, y1 - y0); b(x1, y0, W0 - x1, y1 - y0); } ctx.globalAlpha = 1; }

// ---------- title screen: the city at night behind the logo, then the start screen ----------
let attT = 0;
function attractStart() {
  ATTRACT = true; document.body.classList.add('attract');
  const did = S.home != null ? S.home : 0;
  W = buildDistrict(did); G = { chunks: new Map() }; buildSprites();
  peds = []; for (let i = 0; i < 18; i++) peds.push(newPed()); traffic = []; for (let i = 0; i < 10; i++) traffic.push(newCar());
  citizens = []; infos = []; observes = []; call = null; regs = [];
  FX = { rain: Math.random() < .35, drops: [], birds: [], events: [], train: null, trainT: 1e9, sail: W.river ? { x: 40.5, y: 6, dir: 1 } : null, caches: [], disc: {} };
  cam.z = cam.zUser = innerWidth < 600 ? .8 : 1.05; attT = 0; ambienceInit();
}
function attractUpdate(dt, now) {
  lampT -= dt; if (lampT <= 0) { lampT = 4; lampsUpdate(); }
  attT += dt;
  const cx = N / 2 + Math.cos(attT * .045) * 13, cy = N / 2 + Math.sin(attT * .06) * 11, [ix, iy] = iso(cx, cy);
  cam.x += (ix - cam.x) * Math.min(1, dt * .8); cam.y += (iy - cam.y) * Math.min(1, dt * .8);
  { const f = focus(); peds.forEach((p, k) => { if (Math.hypot(p.x - f[0], p.y - f[1]) > 30) peds[k] = newPed(); }); traffic.forEach((c, k) => { if (!c.bk && Math.hypot(c.x - f[0], c.y - f[1]) > 34) traffic[k] = newCar(); }); }
  peds.forEach((p) => { if (p.wait > 0) { p.wait -= dt; p.moving = false; return; } if (!p.path.length) { const t = nearTile(W.walk, 24); const path = Math.hypot(t[0] - p.x, t[1] - p.y) < 16 ? astar(p.x, p.y, t[0], t[1], pedPass, true) : null; if (path) p.path = path; else p.wait = 1; return; } if (stepAlong(p, dt, p.sp)) p.wait = 1 + Math.random() * 4; });
  traffic.forEach((c) => { if (c.stopped) return; if (!c.path.length) { if ((c.retryT -= dt) > 0) return; c.retryT = 1.2; for (let k = 0; k < 6; k++) { const x = Math.floor(c.x + (Math.random() - .5) * 40), y = Math.floor(c.y + (Math.random() - .5) * 40); if (roadPass(x, y)) { const p = roadRoute(c, x, y); if (p && p.length > 3) { c.path = p; break; } } } return; } stepAlong(c, dt, c.sp); });
  if (FX.rain) { for (let i = 0; i < (FX.storm ? 16 : 6); i++) FX.drops.push({ x: Math.random() * 1.3, y: -.05, v: (FX.storm ? 1.5 : .9) + Math.random() * .5 }); FX.drops.forEach((d) => { d.y += d.v * dt; d.x -= (.12 + (FX.wind || 0) * .6) * dt; }); FX.drops = FX.drops.filter((d) => d.y < 1.05); }
  if (FX.sail) { FX.sail.y += FX.sail.dir * dt * .5; if (FX.sail.y > N - 4 || FX.sail.y < 3) FX.sail.dir *= -1; }
}
function endAttract() { ATTRACT = false; document.body.classList.remove('attract'); musT = 0; }
// adaptive score (music.js): the mood follows what is happening on the street
const music = createScore(() => audio(), createMusic(() => audio())); // the recorded Patrol City score, with the synth score as a fallback
let trackToast = 0; music.onTrack = (name, id) => { if (id === 'orig' || !S.sound || (S.cfg && S.cfg.nowPlaying === false)) return; const n = performance.now(); if (n - trackToast < 180000) return; trackToast = n; setTimeout(() => { if (!scene && !storyBusy && !call) toast('🎵 ' + name); }, 2500); };
// browsers only let audio start from a tap or key press: every tap makes sure the music is actually running
// (this also wakes it after the phone locks or the tab goes to the background)
['pointerdown', 'touchend', 'keydown'].forEach((ev) => addEventListener(ev, () => { if (!S.sound) return; const a = audio(); if (!a) return; if (a.state !== 'running' && a.resume) { try { const r = a.resume(); if (r && r.catch) r.catch(() => {}); } catch (e) {} } if (!music.mood) { try { music.volume(S.cfg ? S.cfg.music : .8); music.start(ATTRACT ? 'title' : moodNow()); } catch (e) {} } }, { passive: true, capture: true }));
document.addEventListener('visibilitychange', () => { if (!S.sound || !AC) return; if (document.hidden) { if (music.hide) music.hide(true); if (AC.state === 'running' && AC.suspend) AC.suspend().catch(() => {}); return; } /* in the background the music and the audio engine rest (battery and CPU) */ if (music.hide) music.hide(false); if (AC.state !== 'running' && AC.resume) AC.resume().catch(() => {}); });
let musT = 0;
function moodNow() {
  if (ATTRACT) return 'title';
  if (POLMOOD) return POLMOOD;
  if (document.body.classList.contains('cine')) { if (DLGMOOD) return DLGMOOD; const A = activeQ(); return A && A.side ? 'side' : 'story'; }
  if (scene) return 'scene';
  if (call && call.accepted && (call.prio === 1 || BUFF.speedTo > clock)) return 'urgent';
  if (call) return 'call';
  if (!inside && REC.atParty) return 'party'; // a block party plays its own song
  if (inside) return 'inside';
  if (P.boat) return 'water';
  const h = hourNow(); return h >= 19 || h < 6 ? 'night' : 'day';
}
function musicUpdate(dt) { musT -= dt; if (musT > 0) return; musT = .8; CS.update(.8); if (!S.sound || CUEON || BRIEF.on) return; music.rain(FX.rain); if (music.context && !inside) music.context({ d: W && W.did, u: S.unit, s: S.shift, n: SEA.id }); const md = moodNow(); music.start(md);
  // the score leans in when things happen: soft on foot, fuller in the car, full on a call, in a story scene or a menu
  if (music.intensity) music.intensity(md === 'title' || md === 'story' || md === 'side' || md === 'debrief' || (call && call.accepted) ? 1 : P.inCar || P.boat ? .75 : inside ? .6 : .5);
  if (music.tension) music.tension(PUR || (call && call.accepted && call.prio === 1) ? 1 : scene ? .8 : call && call.accepted ? .75 : 0); } // the tension layer rises with the call
function titleScreen() {
  const t = $('title'); t.hidden = false;
  t.innerHTML = IX.home({ badge: '<div class="tiBadge"><svg viewBox="0 0 64 72"><defs><linearGradient id="tiG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3b0"/><stop offset=".5" stop-color="#f5b800"/><stop offset="1" stop-color="#a86f00"/></linearGradient></defs><path d="M32 3l25 9v19c0 18-11 31-25 38C18 62 7 49 7 31V12z" fill="url(#tiG)" stroke="#5c3d00" stroke-width="1.6"/><path d="M32 10l19 7v14c0 14-8 24-19 30-11-6-19-16-19-30V17z" fill="#0b1630" stroke="#ffe27a" stroke-width="1.2"/><path d="M32 17l3 6.2 6.8 1-4.9 4.8 1.2 6.8-6.1-3.2-6.1 3.2 1.2-6.8-4.9-4.8 6.8-1z" fill="#ffe27a"/><text x="32" y="52" text-anchor="middle" font-family="Meridian,sans-serif" font-weight="800" font-size="8" fill="#ffe27a" letter-spacing="1">PMPD</text></svg></div>', sub: WORLD.city + ' · Field Immersion Program · ' + (WORLD.tagline.split('·')[1] || '').trim() + ' · ' + CHAPTER.name, pitch: PITCH,
    tools: '<button type="button" id="tiSnd">' + (S.sound ? '🔊 Sound on' : '🔇 Sound off') + '</button>' });
  requestAnimationFrame(() => t.classList.add('in')); if (!S.seenBrief) BRIEF.prefetch(); // the briefing's score loads while the title is up
  $('tiSnd').onclick = (e) => { e.stopPropagation(); S.sound = !S.sound; saveS(); $('tiSnd').textContent = S.sound ? '🔊 Sound on' : '🔇 Sound off'; if (S.sound) { audio(); music.start('title'); } else music.stop(); };
  let started = false; const go = () => { if (started) return; started = true; if (S.sound) { audio(); music.start('title'); } /* no audio engine at all until sound is on */ if (S.sound) { beep(392, .5, 'triangle', .05); beep(587, .7, 'triangle', .05, .15); } t.classList.add('out'); setTimeout(() => { t.hidden = true; t.classList.remove('in', 'out'); const on = () => { if (!S.seenIntro) coldOpen(startScreen); else startScreen(); }; if (!S.seenBrief && !FAST) BRIEF.play(() => { if (S.sound) music.start('title'); on(); }); else on(); }, 900); };
  mainMenu(go); t.onclick = null; if (S.sound) { audio(); music.volume(S.cfg.music); music.start('title'); }
}
// first time only: the world in four lines, over the city
function coldOpen(done) {
  const el = $('intro'); let i = 0; el.hidden = false;
  const show = () => { el.classList.remove('in'); void el.offsetWidth; if (i >= WORLD.intro.length) { el.classList.remove('in'); setTimeout(() => { el.hidden = true; S.seenIntro = 1; saveS(); done(); }, 600); return; } el.innerHTML = '<p class="inLine">' + esc(WORLD.intro[i]) + '</p><small>Tap to continue · <button type="button" id="inSkip">Skip</button></small>'; el.classList.add('in'); $('inSkip').onclick = (e) => { e.stopPropagation(); i = 99; show(); }; i++; };
  el.onclick = show; show();
}

// ---------- input ----------
let ptrs = new Map(), downAt = null, panFrom = null, pinch0 = 0, z0 = 1;
cv.addEventListener('pointerdown', (e) => { if (S.sound) audio(); /* the audio engine only exists once sound is on */ cv.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, [e.clientX, e.clientY]); if (ptrs.size === 1) { downAt = [e.clientX, e.clientY, performance.now()]; panFrom = [cam.x, cam.y]; } else if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch0 = Math.hypot(a[0] - b[0], a[1] - b[1]); z0 = cam.z; downAt = null; } });
cv.addEventListener('pointermove', (e) => { if (!ptrs.has(e.pointerId)) return; ptrs.set(e.pointerId, [e.clientX, e.clientY]); if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; const d = Math.hypot(a[0] - b[0], a[1] - b[1]); setZoom(z0 * d / pinch0); return; } if (downAt && Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 10) { cam.free = true; cam.x = panFrom[0] - (e.clientX - downAt[0]) / cam.z; cam.y = panFrom[1] - (e.clientY - downAt[1]) / cam.z; } });
cv.addEventListener('contextmenu', (e) => { e.preventDefault(); pingAt(e.clientX, e.clientY); }); /* right-click pings */
cv.addEventListener('pointerup', (e) => { ptrs.delete(e.pointerId); if (downAt && !cam.free && performance.now() - downAt[2] >= 650 && Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) <= 12 && e.pointerType !== 'mouse') pingAt(e.clientX, e.clientY); /* long-press pings */ else if (downAt && !cam.free && performance.now() - downAt[2] < 600) tap(e.clientX, e.clientY); else if (downAt && cam.free && Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) <= 10) tap(e.clientX, e.clientY); downAt = null; });
cv.addEventListener('wheel', (e) => { e.preventDefault(); setZoom(cam.zUser * (e.deltaY < 0 ? 1.1 : .9)); }, { passive: false });
// pinch and the mouse wheel follow the fingers exactly; the + and - buttons glide
let ZPULL = 0; function setZoom(z, glide) { if (z < .45 && cam.zUser <= .451 && !inside && !FMAP.on && !scene && !CUT) { ZPULL += .45 - z; if (ZPULL > .1) { ZPULL = 0; document.body.classList.add('zoomToMap'); setTimeout(() => document.body.classList.remove('zoomToMap'), 450); FMAP.open(); } } else if (z > cam.zUser) ZPULL = 0; /* keep pulling out and the street becomes the full map (rec 83) */ cam.zUser = Math.max(.45, Math.min(2.2, z)); S.zoom = cam.zUser; if (!glide && !CINE.on) cam.z = cam.zUser * (cam.zMul || 1); }
function toWorld(px, py) { const r = cv.getBoundingClientRect(); const ix = (px - r.left - r.width / 2) / cam.z + cam.x, iy = (py - r.top - r.height / 2) / cam.z + cam.y; return [ix, iy]; }
function tap(px, py) {
  if (paused || scene) return;
  const [ix, iy] = toWorld(px, py), near = (x, y, r) => { const [sx, sy] = iso(x, y); return Math.hypot(sx - ix, (sy - 20) - iy) < r; };
  const reach = (x, y, fn) => { if (Math.hypot(x - P.x, y - P.y) < 1.9) fn(); else goTo(x, y, fn); };
  if (!inside && BOLO && BOLO.on) for (const c of traffic) if (c.color === BOLO.color && near(c.x, c.y, 30)) return boloCheck(c); /* a car that could be the BOLO: run it (rec 53) */
  if (!inside && LIFE.tapViolator(near)) return;
  if (!inside && EVT.tap(near, reach)) return;
  if (!inside) for (const a of LIFE.acts) if (near(a.x, a.y, 30)) return reach(a.x, a.y, () => LIFE.run(a));
  if (!inside) for (const a of ACAD.acts) if (near(a.x, a.y, 30)) return reach(a.x, a.y, () => ACAD.run(a));
  if (!inside) for (const a of OFF.acts) if (near(a.x, a.y, 30)) return (P.boat ? a.boat : true) ? (Math.hypot(a.x - P.x, a.y - P.y) < (P.boat ? 3 : 1.9) ? OFF.run(a) : goTo(a.x, a.y, () => OFF.run(a))) : null;
  for (const c of FX.caches) if ((c.shown || Math.hypot(c.x - P.x, c.y - P.y) <= spotR() + 1.5) && near(c.x, c.y, 30)) return reach(c.x, c.y, () => { FX.caches.splice(FX.caches.indexOf(c), 1); ord('secret'); queueLoot('Lost & found', 1, hasSk('inv4') ? 'u' : 'c'); });
  for (const e of FX.events) if (near(e.x, e.y, 34) && e.k !== 'work') return reach(e.x, e.y, () => streetLife(e));
  if (!inside) for (const r of regs) if (near(r.x, r.y, 30)) return reach(r.x, r.y + .9, () => npcTalk(r));
  for (const c of citizens) if (near(c.x, c.y, 30)) return reach(c.x, c.y, () => citizenTalk(c));
  if (!inside && !call && !P.inCar) for (const p of peds) if (!p.bike && !p.flag && Math.hypot(p.x - P.x, p.y - P.y) < 4 && near(p.x, p.y, 16)) return reach(p.x, p.y, () => pedVerbs(p)); /* anyone on the street: check on them, or move them along (rec 31) */
  for (const i of infos) if (near(i.x, i.y, 28)) return reach(i.x, i.y, () => infoPoint(i));
  for (const o of observes) if (o.seen && near(o.x, o.y, 30)) return reach(o.x, o.y, () => observeScene(o));
  if (call && near(call.x, call.y, 34)) { call.accepted = true; callCard(); return goTo(call.x, call.y); }
  for (const k in others) { const o = others[k]; if (o.b && near(o.b.x, o.b.y, 34)) return reach(o.b.x, o.b.y, () => backupScene(k, o)); }
  if (pcar && !P.inCar && !P.boat && near(pcar.x, pcar.y, 34)) return reach(pcar.x, pcar.y, enterCar);
  if (inside) {
    if (near(W.door[0], W.door[1], 30)) return reach(W.door[0], W.door[1] - .6, exitBuilding);
    for (const st of W.staff) if (near(st.x, st.y, 30)) return reach(st.x, st.y + 1, () => { if (st.npc) return npcTalk({ n: st.npc, x: st.x, y: st.y }); const L2 = STAFF_LINES(W.key), sw = STAFF_WHO[W.key] || ['Employee', '🙂'], id = sayAs('staff', { name: st.name || sw[0], icon: st.icon || sw[1], role: st.role || W.name, look: st.kit ? staffLook(st) : undefined }); if (!st.talked) { st.talked = true; award(3, 'small talk'); }
      dialogue([[id, L2[Math.floor(Math.random() * L2.length)]], ['choice', [
        { t: 'Anything I should know about this place?', reply: [[id, W.blurb || 'Not much to tell. We keep it running, that\'s all.']] },
        { t: 'Mind if I take a look around?', reply: [[id, 'Go right ahead, officer. Just don\'t touch the coffee machine. It\'s temperamental.']], fx: () => { const sc = (W.secrets || []).find((x) => !S.found[x.id]); if (sc) PINGS.push({ x: sc.x, y: sc.y, t: performance.now(), c: '#a855f7' }); } },
        { t: 'Thanks. Have a good shift.', reply: [[id, 'You too. Stay safe.']] }]]], null, { focus: [st.x, st.y], kicker: (W.name || '').toUpperCase() }); });
  } else if (!P.inCar && !P.boat) {
    for (const l of doorsNear(11)) { if (Math.hypot(l.door[0] + .5 - P.x, l.door[1] - P.y) > 9) continue; const [dx, dy] = doorSpot(l); if (near(dx, dy, 26)) return reach(dx, dy + .7, () => enterBuilding(l)); }
  }
  if (pboat && !P.boat && !P.inCar && near(pboat.x, pboat.y, 34)) return reach(pboat.dock[0], pboat.dock[1], enterBoat);
  if (P.boat) { const [wx, wy] = unIso(ix, iy); if (W.at(Math.floor(wx), Math.floor(wy)) !== T.WATER) { toast('Docking. Tap the water to keep patrolling.'); return exitBoat(); } }
  const [wx, wy] = unIso(ix, iy); goTo(wx, wy);
}
addEventListener('keydown', (e) => { if (scene || paused || ATTRACT || (e.target.closest && e.target.closest('input,textarea'))) return; POL.onKey(e); });
function enterCar() { P.inCar = true; P.pitch = -.7; /* settles as you get in */ P.x = pcar.x; P.y = pcar.y; const ok = ridePass(), r = nearest(Math.floor(P.x), Math.floor(P.y), (x, y) => ok(x, y)); if (r) { P.x = r[0] + .5; P.y = r[1] + .5; } toast(RIDE() === 'car' ? 'In your ' + U().ride.label.toLowerCase() + '. Tap the road to drive; lights and siren come on when you respond to a call.' : RIDE() === 'moto' ? 'On the police motorcycle. Fast and nimble, roads only.' : RIDE() === 'bike' ? 'On the patrol bike. Sidewalks, parks and plazas are all yours.' : 'Mounted up on Judge II. People love the horse. Parks and sidewalks are fine.'); hud(); }
function enterBoat() { if (!pboat) return; stat('boat'); P.boat = true; P.x = pboat.x; P.y = pboat.y; P.path = []; toast('Patrol boat launched. Tap the water to move; tap the shore to dock.'); hud(); }
function exitBoat() { if (!P.boat) return; P.boat = false; P.path = []; pboat.x = P.x; pboat.y = P.y; const r = nearest(Math.floor(P.x), Math.floor(P.y), (x, y) => W.at(x, y) === T.SAND); if (r) { P.x = r[0] + .5; P.y = r[1] + .5; pboat.dock = [P.x, P.y]; } hud(); }
function exitCar() { if (!P.inCar) return; P.inCar = false; DOORT = performance.now(); P.path = []; pcar.x = P.x; pcar.y = P.y; const r = nearest(Math.floor(P.x), Math.floor(P.y), (x, y) => W.walkable(x, y) && W.at(x, y) !== T.ROAD); if (r) { P.x = r[0] + .5; P.y = r[1] + .5; } hud(); }

// ---------- learning scenes ----------
function openModal(html) { const m = $('modal'), cap = $('sceneCap'); if (cap) cap.classList.remove('on'); /* a film caption never sits on top of a card */ if (m.hidden && typeof FEEL !== 'undefined' && S.sound) FEEL.UI.open(); m.innerHTML = '<div class="mBox">' + (typeof UIS !== 'undefined' ? UIS.footer(html) : html) + '</div>'; m.hidden = false; paused = false;  setTimeout(() => { const on = m.querySelector('.lkTabs .on'); if (on && on.scrollIntoView) try { on.scrollIntoView({ block: 'nearest', inline: 'center' }); } catch (e) {} }, 0); /* a scrolling tab row shows the tab you're on */ }
// short beats (design doc: arrivals, arrests and promotions get a moment): a small camera punch-in and a sweep of
// light across the screen edges, red and blue as you arrive on scene, gold with a stamp on a by-the-book arrest
function beat(kind) { if (kind === 'cuffs') hitPause(90); /* the cuffs click: the world holds for a beat (rec 68) */ if (S.cfg.motion === false) return; PUNCHT = .45; let el = document.getElementById('beatFx'); if (!el) { el = document.createElement('div'); el.id = 'beatFx'; el.setAttribute('aria-hidden', 'true'); document.body.appendChild(el); }
  el.className = ''; el.innerHTML = kind === 'cuffs' ? '<b>BY THE BOOK</b>' : ''; replay(el, 'on', []); el.dataset.k = kind; clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('on'), 1400); }
function closeModal() { QUIET_T = Date.now(); const m = $('modal'); if (!m.hidden && typeof FEEL !== 'undefined' && S.sound) FEEL.UI.close(); if (!m.hidden) modalGhost(m); m.hidden = true; scene = null; }
// a card leaves instead of vanishing: a copy of it drops and fades over the world (the real one is already gone, so
// whatever opens next is never held up). Quick and out of the way; off with "Reduced motion".
function modalGhost(m) { if (S.cfg.motion === false) return; const b = m.querySelector('.mBox'); if (!b) return; const r = b.getBoundingClientRect(); if (!r.width) return;
  const gh = b.cloneNode(true); gh.removeAttribute('id'); gh.querySelectorAll('[id]').forEach((x) => x.removeAttribute('id')); gh.className = 'mBox mGhost'; Object.assign(gh.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
  document.body.appendChild(gh); setTimeout(() => gh.remove(), 200); }
// a run of questions with feedback; done(result) at the end
function runQuestions(head, qs, done) {
  let i = 0, right = 0; scene = { qs };
  const show = () => {
    const q = qs[i] = RC.morph(qs[i]); let picked = []; /* a fact answered before may come back word for word (recall.js) */
    const scoreIt = (q, ok) => { L.record(S, q, ok); const rr = RC.after(q, ok); SS.answered++; if (ok) { SS.right++; stat('right'); S.bestCombo = Math.max(S.bestCombo || 0, COMBO + 1); COMBO++; bestCombo = Math.max(bestCombo, COMBO); ord('right'); if (COMBO === 5) ord('streak'); } else COMBO = 0; comboHud(); if (ok) { right++; good(); } else bad();
      $('qFb').innerHTML = '<div class="fb ' + (ok ? 'ok' : 'no') + '"><b>' + (ok ? (COMBO >= 3 ? '🔥 ' + COMBO + ' in a row. ' : 'Correct.') : 'Not quite.' + (bestCombo >= 3 && COMBO === 0 ? ' Streak reset.' : '')) + '</b> ' + esc(q.fact || q.ex) + (q.pg ? ' <em>p. ' + esc(q.pg) + '</em>' : '') + '</div>' + (rr && rr.wfwNew ? '<div class="fb wfw"><b>Word for word.</b> You built this one from memory on two different days. It counts as mastered.</div>' : '');
      if (rr && rr.wfwNew) { stat('wfw'); setTimeout(() => { beep(988, .08, 'triangle', .04); beep(1319, .12, 'triangle', .04, .09); PREM.buzz('ok'); award(8, 'word for word'); }, 120); }
      const go = $('qGo'); go.disabled = false; go.textContent = i < qs.length - 1 ? 'Next' : 'Finish'; go.onclick = () => { i++; if (i < qs.length) show(); else { saveS(); done({ right, n: qs.length }); } };
    };
    if (q.rc) { openModal(head + '<div class="qProg">' + qs.map((_, k) => '<i class="' + (k < i ? 'd' : k === i ? 'c' : '') + '"></i>').join('') + '</div>' + RC.html(q, esc) + '<div class="qFb" id="qFb"></div><div class="qAct"><button type="button" id="qGo" disabled>Pick an answer</button></div>');
      RC.wire(q, $('modal'), (ok) => scoreIt(q, ok)); return; }
    openModal(head + '<div class="qProg">' + qs.map((_, k) => '<i class="' + (k < i ? 'd' : k === i ? 'c' : '') + '"></i>').join('') + '</div>' +
      (q.kind === 'tf' ? '<div class="qKind">True or false?</div>' : q.kind === 'jq' ? '<div class="qKind">Fill the blank</div>' : '') +
      '<p class="qStem">' + esc(q.stem) + '</p>' + (q.multi ? '<p class="qHint">Select ' + (Array.isArray(q.c) ? q.c.length : 'all') + ' that apply.</p>' : '') +
      '<div class="qOpts">' + q.opts.map((o, k) => '<button type="button" class="qOpt" data-k="' + k + '"><span>' + 'ABCDEF'[k] + '</span>' + esc(o) + '</button>').join('') + '</div><div class="qFb" id="qFb"></div><div class="qAct"><button type="button" id="qGo" disabled>' + (q.multi ? 'Submit' : 'Pick an answer') + '</button></div>');
    const opts = [...document.querySelectorAll('.qOpt')];
    const submit = () => {
      const ans = q.multi ? picked.slice() : picked[0], ok = L.isRight(q, ans);
      opts.forEach((b) => { const k = +b.dataset.k, isC = q.multi ? q.c.indexOf(k) >= 0 : k === q.c; b.disabled = true; if (isC) b.classList.add('ok'); else if (picked.indexOf(k) >= 0) b.classList.add('no'); });
      scoreIt(q, ok); };
    opts.forEach((b) => b.onclick = () => { const k = +b.dataset.k; if (q.multi) { const at = picked.indexOf(k); if (at >= 0) picked.splice(at, 1); else picked.push(k); b.classList.toggle('sel'); $('qGo').disabled = !picked.length; } else { picked = [k]; submit(); } });
    $('qGo').onclick = () => { if (q.multi && picked.length) submit(); };
  };
  show();
}
const FLOATS = [];
let COMBO = 0, bestCombo = 0;
const comboMult = () => 1 + Math.min(COMBO, 10) * .03;
function award(xp, why) {
  LASTBEAT = performance.now(); clearTimeout(GOAL_T); GOAL_T = setTimeout(goalsHud, 900); /* the goals panel moves after the reward lands */
  const before = L.rankOf(S.xp).name, rk0 = L.rankFull(S.xp).rank; const sqm = squadMult(); if (sqm > 1) { stat('sqRP', Math.round(xp * (sqm - 1))); } xp = Math.round(xp * comboMult() * sqm * LIFE.rpMult() * OFF.rpMult() * (P.inCar && RIDE() === 'horse' ? 1.03 : 1)); S.cash = (S.cash || 0) + Math.round(xp * .4); S.xp += xp; if (CITY) { if (/\bpt\b|pt test|workout|cadence/i.test(why || '')) CITY.onPT(xp); if (/new place|overlook|exploration/i.test(why || '')) CITY.beatAdd('explore', 1); if (/small talk|citizen contact/i.test(why || '')) CITY.beatAdd('talk', 1); } if (REW) { REW.onAward(xp, why); if (/citizen contact|small talk|call cleared|co-op call/i.test(why || '')) REW.rumor(); } SS.rp += xp; POL.seasonXP(xp); ACAD.weekAdd('rp', xp); const after = L.rankOf(S.xp).name; saveS(); if (xp > 0 && !CUT && !ATTRACT) { const [ix, iy] = iso(P.x, P.y); FEEL.fly(xp, innerWidth / 2 + (ix - cam.x) * cam.z, innerHeight / 2 + (iy - cam.y) * cam.z - 44 * cam.z); } hud(); // the RP flies to the counter, then it counts
  FLOATS.push({ x: P.x, y: P.y, t: performance.now(), text: '+' + xp + ' RP', sub: why + (COMBO >= 3 ? ' · 🔥x' + comboMult().toFixed(2).replace(/0$/, '') : '') });
  if (after !== before) setTimeout(() => promotion(after), 700); else if (xp > 0 && L.rankFull(S.xp).rank > rk0) setTimeout(() => rankUp(L.rankFull(S.xp)), 700); // a new rank inside the tier: a small moment of its own
  if ((S.cash || 0) >= 800 && !S.spendHint) { S.spendHint = 1; setTimeout(() => toast('You have $' + S.cash + ' saved. Training courses and district causes are in the menu under Training and Causes.'), 2600); } // money with somewhere to go
  if (net) net.status('patrol');
}
// a floating "+10 new place" is lettered once into a little sprite at the sprite resolution, then drawn and faded every
// frame (it used to set two fonts and stroke and fill four lines of text per float per frame)
function floatSprite(f) { const r = RES; if (f._s && f._r === r) return f._s; const c = document.createElement('canvas'), g2 = c.getContext('2d'), F1 = '900 17px "Meridian",system-ui', F2 = '700 10px Meridian,system-ui';
  g2.font = F1; const w1 = g2.measureText(f.text).width; g2.font = F2; const w2 = f.sub ? g2.measureText(f.sub).width : 0, w = Math.ceil(Math.max(w1, w2) + 10), h = 36;
  c.width = Math.ceil(w * r); c.height = Math.ceil(h * r); g2.scale(r, r); g2.textAlign = 'center'; g2.lineJoin = 'miter'; const cx = w / 2, y = 19;
  g2.font = F1; g2.lineWidth = 4; g2.strokeStyle = 'rgba(8,14,28,.85)'; g2.strokeText(f.text, cx, y); g2.fillStyle = '#f5b800'; g2.fillText(f.text, cx, y);
  if (f.sub) { g2.font = F2; g2.lineWidth = 3; g2.strokeText(f.sub, cx, y + 13); g2.fillStyle = '#e5e7eb'; g2.fillText(f.sub, cx, y + 13); }
  f._s = c; f._r = r; c.lw = w; c.lh = h; return c; }
function floatsDraw(now) {
  for (let k = FLOATS.length - 1; k >= 0; k--) { const f = FLOATS[k], a = (now - f.t) / 1600; if (a > 1) { FLOATS.splice(k, 1); continue; } const [sx, sy] = iso(f.x, f.y), y = sy - 70 - a * 46 - k * 4, s = floatSprite(f);
    ctx.globalAlpha = a < .15 ? a / .15 : 1 - Math.max(0, (a - .6) / .4); ctx.drawImage(s, sx - s.lw / 2, y - 19, s.lw, s.lh); ctx.globalAlpha = 1; }
}
// the promotion ceremony
// your rank as a number (0 Cadet ... 9 Graduate): it shows on your sleeve, your collar, your cap and your cruiser
// your officer's look and sprite key, rebuilt four times a second instead of every frame (it reads the outfit, gear, events and season, then stringifies)
let MELOOK = null, MELOOKT = -1e9;
// you, as you made yourself in the cadet creator: sex, hair, mustache; off duty, the outfit you picked
const ME_DEF = { sex: 'm', hst: 'short', hair: '#1a1a1a', beard: null, off: { top: 'tee', shirt: '#2563eb', pants: '#334155' } };
function meStyle() { const m = Object.assign({}, ME_DEF, S.me || {}); const st = { me: true, sex: m.sex, hst: m.hst, hair: m.hair }; if (m.sex === 'm' && m.beard) st.beard = 'mustache'; return st; }
function meBase() { const st = meStyle(), sk = S.skin || '#c68e63'; if (S.offDuty) { const o = Object.assign({}, ME_DEF.off, (S.me || {}).off || {}); return Object.assign(st, { ph: 7, shirt: o.shirt, pants: o.pants, top: o.top, shorts: !!o.shorts, acc: 'none', skin: sk, shoes: o.top === 'tank' ? '#f1f1f1' : '#2b2b2b' }); } return Object.assign(st, { kit: kitWith(myKit(), myLooks()), skin: sk }); }
function lookFor(d, skin, off) { const st = { me: true, sex: d.sex, hst: d.hst, hair: d.hair }; if (d.sex === 'm' && d.beard) st.beard = 'mustache';
  if (off) return Object.assign(st, { ph: 7, shirt: d.off.shirt, pants: d.off.pants, top: d.off.top, shorts: !!d.off.shorts, acc: 'none', skin, shoes: d.off.top === 'tank' ? '#f1f1f1' : '#2b2b2b' }); const was = S.offDuty; S.offDuty = false; const kit = kitWith(myKit(), myLooks()); S.offDuty = was; return Object.assign(st, { kit, skin }); }
function meLook(now) { if (MELOOK && now - MELOOKT < 250 && now >= MELOOKT) return MELOOK; MELOOKT = now; const b = meBase(), rk = S.cfg.rankShow && !S.offDuty ? rankLvl() : 0; /* rank on the sleeve only if you want it (Settings) */ return (MELOOK = { b, kt: b.kit, sk: b.skin, rk, kk: 'me|' + JSON.stringify(b) + '|r' + rk }); }
const RANK_XP = [0, 200, 600, 1200, 2000, 3000, 4200, 5600, 7200, 9000];
let RKX = -1, RKV = 0; function rankLvl() { const x = S.xp || 0; if (x !== RKX) { RKX = x; RKV = RANK_XP.filter((t) => x >= t).length - 1; } return RKV; } /* worked out when the XP changes, not every frame */
let MYCAR = null, MYCARK = null; // one object per ride, so the vehicle sprite cache keeps hitting
function myCruiser() { const r = LIFE.ride(U().ride), rk = !!S.cfg.rankShow && rankLvl() >= 4; if (MYCARK !== r || MYCAR.rk !== rk) { MYCARK = r; MYCAR = Object.assign({}, r, rk ? { stripe: '#d4a017', roofBar: '#e3b341' } : {}); Object.defineProperty(MYCAR, 'rk', { value: rk }); } return MYCAR; } // the gold stripe and roof bar come with Squad Leader 1 (rank 4)
// the people you ride with notice: once after each promotion, your partner's first line is about it
const RANK_LINES = {
  walsh: ['Squad Leader, huh? Don\'t let it go to your head. Let it go to your paperwork.', 'Look at the stripes on you. Fine. You pick lunch today.', 'They\'re putting cadets behind you now. Drive like somebody\'s watching.', 'State certified. I still remember mine. I\'m proud of you, kid.'],
  park: ['You got promoted? Okay. Okay! That\'s great. I\'m only a little jealous.', 'Can I ask you something about traffic stops? You\'re good at them.', 'Everybody in my class asks about you. I tell them you\'re nice. Mostly.', 'You\'re certified. Can I still ride with you sometimes?'],
  castillo: ['New rank. Same rules. Watch the hands.', 'You\'re starting to drive like a cop. That\'s a compliment. Barely.', 'You call the approach today. Don\'t make me regret it.', 'I don\'t say this often. Good work. Now go do it again.']
};
function rankLine(k) { const lv = rankLvl(), L2 = RANK_LINES[k]; S.rankSeen = S.rankSeen || {}; if (!L2 || lv < 1 || (S.rankSeen[k] || 0) >= lv) return null; S.rankSeen[k] = lv; saveS(); return L2[lv >= 8 ? 3 : lv >= 5 ? 2 : lv >= 3 ? 1 : 0]; }
// your ID card (art guide: rank you can see): the academy credential, with your officer as drawn right now (kit, rank) and
// the insignia drawn large: each piece lit once you've earned it, the rest waiting with the rank that brings it
function insigniaSVG(kind, on, n) { const g = on ? '#e3b341' : '#3b4357', o = on ? '#7a5a12' : '#262c3b';
  if (kind === 'chev') { let p = ''; for (let i = 0; i < (n || 1); i++) { const y = 8 + i * 9 + (3 - (n || 1)) * 4.5; p += '<path d="M6 ' + y + ' L20 ' + (y + 9) + ' L34 ' + y + ' L34 ' + (y + 5) + ' L20 ' + (y + 14) + ' L6 ' + (y + 5) + ' Z" fill="' + g + '" stroke="' + o + '" stroke-width="1.4" stroke-linejoin="round"/>'; } return '<svg viewBox="0 0 40 40" width="40" height="40">' + p + '</svg>'; }
  if (kind === 'pin') return '<svg viewBox="0 0 40 40" width="40" height="40"><rect x="9" y="16" width="22" height="8" rx="2" fill="' + g + '" stroke="' + o + '" stroke-width="1.5"/><rect x="13" y="18.5" width="14" height="3" rx="1" fill="' + o + '"/></svg>';
  if (kind === 'band') return '<svg viewBox="0 0 40 40" width="40" height="40"><path d="M7 22 Q20 12 33 22 L33 27 Q20 18 7 27 Z" fill="' + g + '" stroke="' + o + '" stroke-width="1.5" stroke-linejoin="round"/><path d="M5 27 Q20 22 35 27 L35 30 L5 30 Z" fill="#16213d"/></svg>';
  return '<svg viewBox="0 0 40 40" width="40" height="40"><rect x="4" y="15" width="32" height="11" rx="5" fill="#22355e" stroke="#16213d" stroke-width="1.5"/><rect x="4" y="18.5" width="32" height="4" fill="' + g + '"/></svg>'; } // the cruiser's stripe
function idCard() { const rk = rankLvl(), names = RANKS.map((r) => r[1]), look = Object.assign(meStyle(), { kit: kitWith(myKit(), myLooks()), skin: S.skin || '#c68e63', rank: rk }), un = U();
  const piece = (kind, at, label, n) => '<div class="idPc' + (rk >= at ? ' on' : '') + '">' + insigniaSVG(kind, rk >= at, n) + '<b>' + label + '</b><small>' + (rk >= at ? 'Earned' : names[at]) + '</small></div>';
  openModal('<div class="idCard"><div class="idTop"><b>PORT MERIDIAN POLICE ACADEMY</b><small>Training simulation · Cadet credential</small></div><div class="idBody"><canvas id="idPort" width="192" height="192"></canvas><div class="idInfo"><h2>' + esc(S.cs || 'Cadet') + '</h2><p class="idRk">' + esc(names[rk] || 'Cadet') + ' · ' + esc(SH.cohort()) + masteryStars() + ' · season ' + esc(seasonTier()) + ' (' + ((S.season && S.season.k === termKey()) ? S.season.p : 0) + ')' + (S.bkBest ? ' · backup streak ' + (S.bkStreak || 0) + ' (best ' + S.bkBest + ')' : '') + '</p><p>' + esc(unitName(un)) + '</p><p>Home district: ' + esc((DISTRICTS[S.home || 0] || DISTRICTS[0]).name) + '</p><p>Known for: ' + esc(CADET.traits().join(' · ') || 'Still finding their voice') + '</p><p>' + (S.calls || 0) + ' calls cleared · ' + Object.keys(S.facts || {}).length + ' facts learned</p></div></div>' +
    '<div class="idRank"><small>RANK YOU CAN SEE</small><div class="idPcs">' + piece('chev', 1, 'One chevron', 1) + piece('chev', 3, 'Two chevrons', 2) + piece('chev', 5, 'Three chevrons', 3) + piece('stripe', 4, 'Cruiser stripe') + piece('pin', 6, 'Collar pin') + piece('band', 8, 'Cap band') + '</div></div>' +
    '<div class="qAct"><button type="button" id="mClose">Done</button></div></div>');
  $('mClose').onclick = closeModal; const cv = $('idPort'), g = cv.getContext('2d'), draw = () => { const c = portraitOf(look); if (!c || !$('idPort')) return; g.clearRect(0, 0, 192, 192); g.imageSmoothingEnabled = false; const ps = 7.6; g.drawImage(c, 98 - FOX * ps, 70 + 38.6 * ps - FOY * ps, FSW * ps, FSH * ps); };
  draw(); setTimeout(draw, 120); setTimeout(draw, 600); stat('idCard'); }
const RANK_GOT = { 1: 'A gold chevron on your sleeve', 3: 'A second chevron on your sleeve', 4: 'A gold stripe on your cruiser', 5: 'A third chevron on your sleeve', 6: 'A gold pin on your collar', 8: 'A gold band on your cap' };
// every rank answers back (L1, L2): a banner, a sting, a buzz and a stipend; every fifth rank a locker reward
// mastery stars (L8): one star for each lesson mastered, beside the rank, so learning shows as well as RP. Counted when
// the HUD redraws, from the answer log (about forty short arrays).
let MS_K = '', MS_V = ''; function masteryStars() { const k = Object.keys(S.log || {}).map((l) => l + ':' + (S.log[l] || []).length).join(','); if (k === MS_K) return MS_V; MS_K = k; let n = 0; DISTRICTS.forEach((D) => D.lessons.forEach((l) => { if (L.mastery(S, l).done) n++; })); return (MS_V = n ? ' \u00b7 \u2605' + n : ''); } /* cached until the answer log grows */
// rank milestones (L9): at ranks 25, 50 and 75 Castillo takes a minute to say where you stand in the class
const MILE = { 25: [['castillo', 'Twenty-five. Quarter of the way. Half the class is still asking where the radio button is.'], ['castillo', 'You\'re not. Keep it that way.'], ['@think', 'She doesn\'t say that to everybody. I think.']],
  50: [['castillo', 'Halfway. Sit down a second.'], ['castillo', 'Pike asked me last week how you\'re ahead of him. I told him you read the call before you answer it.'], ['castillo', 'Don\'t let that go to your head. Go back out.']],
  75: [['castillo', 'Seventy-five. You know what happens around here now?'], ['castillo', 'People start asking for you by name. That\'s heavier than it sounds.'], ['@think', 'It does sound heavy.']] };
function rankUp(r) { if (CUT || ATTRACT) return; if (MILE[r.rank] && !(S.miles || {})[r.rank]) { S.miles = S.miles || {}; S.miles[r.rank] = 1; setTimeout(() => { if (streetFree(true)) dialogue(MILE[r.rank], () => {}); }, 4200); } const pay = 10 + r.rank * 3; S.cash = (S.cash || 0) + pay; saveS(); hud();
  banner('\u2b50', r.tierName + ' \u00b7 Rank ' + r.rank, '+$' + pay + ' stipend' + (r.rank % 5 === 0 ? ' \u00b7 something for your locker' : '') + '. Next rank at ' + r.hi + ' RP.'); if (S.sound) music.sting('done'); PREM.buzz('ok');
  if (r.rank % 5 === 0) queueLoot('Rank ' + r.rank, 1, r.rank >= 50 ? 'r' : 'u');
  // the sergeant noticed what got you here (PLAN100 item 22): a call from this district, by name, and it goes in the log
  { const L0 = ((S.callSpots || {})[W && W.did] || []).slice(-3).reverse().find((x) => x[3]); WL.add('rank', 'Made rank ' + r.rank + '.', ''); if (L0 && Math.random() < .5 && !MILE[r.rank]) setTimeout(() => { const t = String(L0[3]).replace(/\.$/, '').toLowerCase(), wh = L0[4] ? ' on ' + L0[4] : ''; radio('Sgt. Castillo', VAR.pick('rankNote', ['Rank ' + r.rank + '. That ' + t + wh + ' is why. Keep it up.', 'Saw your rank come through. The ' + t + wh + ' was good work.', 'Rank ' + r.rank + '. I read your report on the ' + t + '. That\'s how it\'s done.'])); }, 2600); } }
function promotion(rank) {
  // two ranks at once (a big reward) play one after the other, never stacked on top of each other
  if (document.querySelector('.promo')) { setTimeout(() => promotion(rank), 900); return; }
  // and never on top of the neighbor taking the plywood down: the moment you earned plays out first (the crew leaves within ~25 s)
  if (REC.crew) { setTimeout(() => promotion(rank), 700); return; }
  music.sting('promo'); shake(8, .6); S.tierNew = { n: String(rank && rank.name || rank || ''), t: Date.now(), seen: {} }; /* the regulars' first line next time is about it (L3) */
  const lvl = [0, 200, 600, 1200, 2000, 3000, 4200, 5600, 7200, 9000].filter((t) => S.xp >= t).length, opened = SLOTS.filter((sl) => sl.need && S.xp >= sl.need && S.xp - sl.need < 400);
  const el = document.createElement('div'); el.className = 'promo';
  el.innerHTML = '<canvas class="rvFx"></canvas><div class="promoRays"></div><div class="promoBox"><div class="promoBadge"><svg viewBox="0 0 64 72"><defs><linearGradient id="pbG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe27a"/><stop offset="1" stop-color="#d49b00"/></linearGradient></defs><path d="M32 3l25 9v19c0 18-11 31-25 38C18 62 7 49 7 31V12z" fill="url(#pbG)" stroke="#7a5600" stroke-width="2"/><path d="M32 10l19 7v14c0 14-8 24-19 30-11-6-19-16-19-30V17z" fill="#13234a" stroke="#ffe27a" stroke-width="1.5"/><path d="M32 15l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8-4.2-4.1 5.8-.8z" fill="#ffe27a"/><text x="32" y="51" text-anchor="middle" font-family="Meridian,sans-serif" font-weight="800" font-size="17" fill="#fff">' + lvl + '</text></svg></div>' +
    '<span class="promoKick">Promoted</span><h2>' + esc(rank) + '</h2><p>' + esc(S.cs) + ' · ' + esc(unitName(U())) + '</p>' + '<p class="promoNew">+1 skill point · spend it in your Locker</p>' + (RANK_GOT[rankLvl()] ? '<p class="promoNew">' + RANK_GOT[rankLvl()] + '</p>' : '') + '<p class="promoNew">Your partner will notice next shift</p>' + (opened.length ? '<p class="promoNew">New equipment slot: ' + opened.map((x) => x.icon + ' ' + x.name).join(', ') + '</p>' : '') + '<p class="promoQ">"' + esc(['Stand where it counts.', 'Train like it matters. Because it will.', 'Slow is smooth. Smooth is fast.', 'Write it down while it is fresh.', 'Watch the hands.'][lvl % 5]) + '" · Sgt. Castillo</p><button type="button">Carry on</button><button type="button" class="ghost promoShare">Share</button></div>';
  document.body.appendChild(el); paused = true;
  if (S.sound) [392, 523, 659, 784, 1047].forEach((f, i) => beep(f, .35, 'triangle', .05, i * .12));
  const fx = el.querySelector('canvas'), g = fx.getContext('2d'), d = Math.min(2, devicePixelRatio || 1); fx.width = innerWidth * d; fx.height = innerHeight * d; let ps = [];
  for (let i = 0; i < 180; i++) { const a = Math.random() * Math.PI * 2, v = (3 + Math.random() * 9) * d; ps.push({ x: fx.width / 2, y: fx.height * .38, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 3 * d, c: ['#f5b800', '#fff3b0', '#ffffff', '#3b82f6'][i % 4], s: (3 + Math.random() * 4) * d, l: 1 }); }
  let raf = 0; const box = fxBox(); const loop = () => { if (!el.isConnected) return; /* pass 15: stops with its card */ box.clear(g); ps.forEach((p) => { p.x += p.vx; p.y += p.vy; p.vy += .22 * d; p.l -= .007; g.globalAlpha = Math.max(0, p.l); g.fillStyle = p.c; g.fillRect(p.x, p.y, p.s, p.s / 2); box.add(p.x, p.y, p.s); }); ps = ps.filter((p) => p.l > 0); if (ps.length) raf = requestAnimationFrame(loop); else box.clear(g); /* and once the confetti has fallen */ }; loop();
  setTimeout(() => el.classList.add('in'), 20);
  el.querySelector('.promoShare').onclick = () => share({ kick: 'PROMOTED', icon: '🎖️', title: rank, sub: S.cs + ' · ' + unitName(U()), rows: [['🚓', (S.calls || 0) + ' calls cleared'], ['📚', Object.keys(S.facts || {}).length + ' facts learned'], ['🤝', Object.keys(S.npc || {}).filter((k) => S.npc[k] >= 3).length + ' friends on the beat']], file: 'promoted' });
  el.querySelector('button').onclick = () => { cancelAnimationFrame(raf); el.classList.add('out'); setTimeout(() => el.remove(), 300); paused = false; S.promoted = rank; saveS(); /* the pinning happens at the start of the next shift, in the briefing room */ };
}
// promotions you can watch (Step D): a short pinning at HQ with the people you've earned (your partner if they trust
// you, a regular or two who count you as a friend, your classmates), skippable like any scene; the next shift dispatch
// says it on the air
function ceremony(rank, done) { done = done || (() => {}); if (S.cfg && S.cfg.ceremony === false) return done();
  const who = [], pt = ['walsh', 'park', 'castillo'].filter((k) => k !== 'castillo' && S.pmem && S.pmem[k] && S.pmem[k].t >= 65).sort((a, b) => S.pmem[b].t - S.pmem[a].t)[0];
  const friends = NPCS.concat(NPCS2).filter((n) => (S.npc || {})[n.id] >= 3).sort((a, b) => S.npc[b.id] - S.npc[a.id]).slice(0, 2);
  const PT = { walsh: ['Ofc. Bernie Walsh', 'Twenty years I\'ve been doing this. Don\'t get it in your head that you\'re smarter than me. You might be, but don\'t.'], park: ['Ofc. Theo Park', 'I told everybody in my class. Is that weird? That\'s weird. Congratulations.'] };
  const L = [['narr', 'Patrol HQ, the briefing room. Somebody found a sheet cake. The frosting says ' + rank.toUpperCase() + ', spelled right this time.']];
  const LOOK = { walsh: { shirt: '#1e3a8a', pants: '#1f2937', hat: 'cap', hair: '#9ca3af', skin: '#e0b48f', age: 'senior', build: 'heavy', beard: 'mustache' }, park: { shirt: '#1e3a8a', pants: '#1f2937', hat: 'cap', hair: '#1a1a1a', skin: '#e0b48f', age: 'adult', build: 'slim' } };
  if (pt) { const id = sayAs('partner', { name: PT[pt][0], icon: '👮', role: 'Your partner', look: LOOK[pt] }); L.push(['narr', PT[pt][0] + ' is leaning on the back wall.'], [id, PT[pt][1]]); }
  friends.forEach((n, i) => L.push(['narr', n.name + (i ? ' came too.' : ' showed up in their good jacket.')]));
  L.push(['navarro', 'Pike owes me five dollars. I said you\'d get there first.'], ['pike', 'I said I\'d get there first. Different bet.'],
    ['castillo', 'Hold still.'], ['narr', 'Sgt. Castillo pins it to your collar. Her hands are steady. She doesn\'t make a speech.'], ['beat', { ms: 1500 }], ['castillo', 'Earned it. Back on the street tomorrow.']);
  dialogue(L, () => { setTimeout(() => radio('Dispatch', 'All units, help me congratulate ' + S.cs + ', ' + rank + ' as of today. Try to keep up.'), 2500); done(); }); }
function pendingCeremony(done) { const r = S.promoted; if (!r || !S.tutDone) return done(); S.promoted = null; saveS(); ceremony(r, done); }
// ---------- shift orders: three objectives a shift ----------
const ORDERS = [
  ['call', 'Clear 3 calls', 3], ['pri1', 'Clear a priority 1 call', 1], ['citizen', 'Help 2 citizens with a question', 2], ['regular', 'Help out 2 regulars', 2],
  ['right', 'Answer 12 questions right', 12], ['streak', 'Hit a 5-answer streak', 1], ['place', 'Discover 2 new places', 2], ['secret', 'Find a secret spot or lost & found', 1],
  ['inside', 'Visit 3 buildings', 3], ['study', 'Check 3 study points', 3], ['story', 'Finish a story scene', 1]
];
let SS = { rp: 0, calls: 0, right: 0, answered: 0, ords: {} };
// what this shift added up to (Persona's daily wrap-up): story steps moved, side cases advanced, facts learned
// one thing to work on (PLAN100 item 8): the part of a call that went worst most often this shift, in the debrief's own
// words, so the report ends on something specific to do next time instead of a general grade
// commendations (PLAN100 item 26): a call where you got every step right and read the person right earns one, at most
// one a shift, with a one-line citation in the department's words; they hang in the watch journal for good
function commendCheck(c, r) { if (!r || !r.n || r.right !== r.n || !c.readRight || SS.commend || c.pursuit) return; SS.commend = 1; const L0 = (S.commends = S.commends || []);
  const t = String(c.title || 'a call').replace(/\.$/, ''), cit = VAR.pick('citation', ['For reading ' + (c.rules && c.rules.intent === 'lying' ? 'a false story' : 'the person') + ' correctly and resolving the call by the book.', 'For calm, correct handling under policy from arrival to clearance.', 'For sound judgment and complete, accurate procedure on a call for service.', 'For treating everyone on scene with respect while doing the job right.']);
  L0.push({ at: Date.now(), sh: MEM.shiftNo, title: t, where: c.where || '', district: DISTRICTS[W.did].name, cit }); if (L0.length > 40) L0.shift(); saveS(); WL.add('court', 'Commendation: ' + t + (c.where ? ' on ' + c.where : '') + '.', 'You earned a commendation: ' + cit.charAt(0).toLowerCase() + cit.slice(1));
  setTimeout(() => { banner('🎖️', 'Commendation', t + (c.where ? ' on ' + c.where : '') + '. ' + cit); if (S.sound) music.sting('done'); PREM.buzz('ok'); }, 2200); }
// the sergeant changes (PLAN100 item 33): one line from Castillo at the top of a shift, from how your record actually
// reads: skeptical while you're new, warm after good shifts, plainly disappointed after bad ones. Once a shift, not
// every shift. Reads your rank, your last three grades and your standing; feeds the radio.
const SGTL = { new: ['Morning. Let\'s see if you remember yesterday.', 'Clock\'s running. Show me something today.', 'Start slow. Get it right. Fast comes later.', 'I\'m going to read your reports today. All of them.', 'You\'re not here to be liked. You\'re here to be right.', 'Most cadets talk more than they work. Don\'t be most cadets.'],
  good: ['Good week. Don\'t let it go to your head.', 'Your reports are getting read upstairs. In a good way.', 'I told the lieutenant you\'re one to watch. Don\'t make me wrong.', 'Keep doing what you did last shift. That\'s the whole speech.', 'You make my job easier. That isn\'t a small thing.', 'Somebody on your beat asked for you by name. That\'s the job.'],
  bad: ['Last few shifts weren\'t you. Fix it today.', 'I read your reports. We\'ll talk after shift. Until then, by the book.', 'I\'m not angry. I\'m watching. There\'s a difference.', 'Slow down. Every call, every step. I mean it.', 'You know better than what I\'ve been reading. Show me.', 'One good shift starts it over. Go have one.'],
  mid: ['Same as always. Every call, every step.', 'Be where you say you are. That\'s all I ask.', 'Check your gear twice. Then go.', 'Questions, you call me. During, not after.', 'Radio first, then go in. Every time.', 'Take care of each other out there.'] };
function sgtLine() { if (!W || ATTRACT || CALM || S.vpart === 'castillo' || S.sgtSh === MEM.shiftNo || Math.random() > .6) return; S.sgtSh = MEM.shiftNo; const g = (S.recentG || []).slice(-3), bad = g.filter((x) => /[CD]/.test(x)).length >= 2 || (COND.standing && COND.standing() < 40), good = g.length >= 2 && g.filter((x) => /[SA]/.test(x)).length >= 2;
  const k = bad ? 'bad' : rankIdx() <= 1 ? 'new' : good ? 'good' : 'mid'; radio("Sgt. Castillo", VAR.pick("sgt_" + k, SGTL[k])); }
// your manner moves your partner a little (PLAN100 item 40): each partner likes a way of talking to people (Walsh: straight
// or funny; Park: warm or curious; Castillo: straight or warm), and the first time a shift you talk that way with them
// riding along, their trust ticks up by one. Never down: a tone is never wrong, only more or less their style.
const TONE_LIKE = { walsh: ['straight', 'funny'], park: ['warm', 'curious'], castillo: ['straight', 'warm'] }, TONE_WHY = { straight: 'kept it plain and straight with people', funny: 'got people laughing when it helped', warm: 'were kind to people who needed it', curious: 'asked people good questions' };
function toneTrust(t) { const pt = VAR.partner(); if (!pt || !(TONE_LIKE[pt.k] || []).includes(t) || S.toneTr === MEM.shiftNo) return; S.toneTr = MEM.shiftNo; PART.remember(null, null, { tone: TONE_WHY[t] || 'talked to people their way' }); try { ptnHud(true); } catch (e) {} }
function gapLog() { try { if (globalThis.__ptLog && SS.gapMax) globalThis.__ptLog('gap', 'longest quiet stretch ' + Math.round(SS.gapMax / 1000) + ' s' + (SS.gapFill ? ', filled ' + SS.gapFill + 'x with something up the street' : '')); } catch (e) {} }
function workOn() { const L = SS.lows || []; if (!L.length) return ''; const n = {}; L.forEach(([k]) => { n[k] = (n[k] || 0) + 1; }); const k = Object.keys(n).sort((a, b) => n[b] - n[a])[0], note = (L.slice().reverse().find((x) => x[0] === k) || [])[1]; return '<p class="rptWork"><b>One thing for next shift</b>' + esc(k) + (n[k] > 1 ? ' (' + n[k] + ' calls)' : '') + ': ' + esc(note) + '</p>'; }
function addsUp() { const st0 = SS.st0 || {}, sd0 = SS.sd0 || {}, ch = CHAPTERS.find((c) => (S.story[c.d] || 0) > (st0[c.d] || 0)), sides = Object.keys(S.side || {}).filter((k) => (S.side[k] || 0) > (sd0[k] || 0)).length, nf = Object.keys(S.facts || {}).length - (SS.facts0 || 0), rows = [];
  if (ch) rows.push('\u{1f4d6} ' + ch.title + ': ' + Math.min(S.story[ch.d], ch.steps.length) + ' of ' + ch.steps.length + ' parts'); if (sides) rows.push('\u{1f4c1} ' + sides + ' side case' + (sides > 1 ? 's' : '') + ' moved forward'); if (nf > 0) rows.push('\u2705 ' + nf + ' new fact' + (nf > 1 ? 's' : '') + ' checked off');
  const lf = (S.leads || []).filter((l) => l.done && !l.cold && l.done > Date.now() - 4 * 3600e3).length; if (lf) rows.push('\u{1f442} ' + lf + ' lead' + (lf > 1 ? 's' : '') + ' followed');
  if (SS.fit >= 2) { const nm = { talker: 'you\'re good with people', observer: 'you notice things', driver: 'you get there first', book: 'you do it by the book' }[SS.fitK] || 'of how you work'; rows.push('\u{1f4fb} Dispatch sent you ' + SS.fit + ' calls because ' + nm); } /* PLAN100 item 14 */
  return rows.length ? '<div class="ewAdds"><b>THIS SHIFT ADDED UP TO</b><ul>' + rows.map((r) => '<li>' + esc(r) + '</li>').join('') + '</ul></div>' : ''; }
function ordersInit() {
  try { $('orders').classList.toggle('open', !!localStorage.getItem('patrolcity:ordOpen')); } catch (e) {}
  const key = new Date().toDateString() + ':' + S.shift + ':' + W.did;
  if (!S.orders || S.orders.key !== key) { const pool = ORDERS.slice().sort(() => Math.random() - .5).slice(0, 3); S.orders = { key, list: pool.map((o) => ({ id: o[0], text: o[1], need: o[2], have: 0, done: false })) }; saveS(); }
  ordersHud(); setTimeout(() => { GOAL_KEYS = ''; goalsHud(); }, 0); setTimeout(teachOffer, 45000); /* W19 */ setTimeout(prepOffer, 100000); /* W24, W18 */
}
function ord(id, n) {
  SS.ords[id] = (SS.ords[id] || 0) + (n || 1); if (!S.orders) return; let changed = false;
  S.orders.list.forEach((o) => { if (o.id !== id || o.done) return; o.have = Math.min(o.need, o.have + (n || 1)); changed = true; if (o.have >= o.need) { o.done = true; FLOATS.push({ x: P.x, y: P.y, t: performance.now() + 300, text: 'ORDER COMPLETE', sub: o.text }); beep(784, .12, 'triangle', .05); beep(1175, .2, 'triangle', .05, .1); setTimeout(() => award(60, 'shift order'), 300); if (S.orders.list.every((x) => x.done)) setTimeout(() => queueLoot('All shift orders complete', 1, 'r'), 900); else queueLoot('Shift order: ' + o.text, .4); } });
  if (changed) { saveS(); ordersHud(); }
}
// clean calls in a row (interaction rec 71): right on the facts, nothing against policy. A brass bar on the MDT grows
// with each one; 3, 5 and 10 answer back; a break says where the run ended, without a scold. Loop: take a call ->
// your career grows. Reads the call's result; feeds rewards (an award at 5 and 10) and the MDT. Cheap: one span.
// fall marks (interaction rec 23, Dark Souls' bloodstains): where a call went rough, a faded mark on the full map that
// fades over five shifts. A reminder of what that block taught you, not a scar. Reads call results; feeds the full map.
// tone in a quiet moment (interaction rec 26): once a shift, a beat after a call, you pick how your cadet feels. Not what
// they do: how they are. Their thoughts for the rest of the shift follow it. Reads the shift; feeds the cadet's voice.
function moodAsk() { S.cadet = S.cadet || {}; if (S.cadet.moodAsked === MEM.shiftNo || !streetFree()) return; S.cadet.moodAsked = MEM.shiftNo; const set = (k) => () => { S.cadet.mood = { k, at: MEM.shiftNo }; saveS(); stat('mood'); };
  dialogue([['@think', 'Quiet for a second. How am I, actually?'], ['choice', [{ t: 'Tired. It\'s been a long one.', fx: set('tired'), reply: [['@think', 'Tired. Okay. Then double-check everything.']] }, { t: 'Proud. That one went right.', fx: set('proud'), reply: [['@think', 'Proud. Hang on to it. Don\'t spend it all at once.']] }, { t: 'Shaken. It\'s still with me.', fx: set('shaken'), reply: [['@think', 'Shaken. That\'s allowed. Talk to someone at end of watch.']] }], 'How you feel']], () => {}); }
// where you park at a stop (interaction rec 49, Police Quest): a car length back, offset toward the traffic side, wheels
// out, so the cruiser shields your walk up. A good spot is noticed; a bad one is explained. Loop: choose how to handle
// it. Reads the traffic stop; feeds the stop's safety (c.park) and your conduct stats.
function parkPick(c, go) { const o = [{ t: 'A car length back, offset toward traffic, wheels turned out', fx: () => { c.park = 2; stat('parkGood'); blockTrust(0); }, reply: [['narr', 'Your cruiser sits between you and the passing cars. You walk up in the lane it protects.']] },
    { t: 'Right on their bumper, so they can\'t pull away', fx: () => { c.park = 0; stat('parkBad'); }, reply: [['castillo', '(over the radio) Too close. If they back up or someone rear-ends you, you\'re pinned between two cars. Leave a car length.']] },
    { t: 'Straight behind them, lined up with their car', fx: () => { c.park = 1; }, reply: [['castillo', '(over the radio) Not bad. Offset it toward traffic next time, so the car covers your walk up.']] }].sort(() => Math.random() - .5);
  dialogue([['@think', 'Pulling in behind them. Where do I put the car?'], ['choice', o, 'Where you park']], () => go()); }
// the body camera (interaction rec 51): a chip on the MDT. Turn it on before a contact; it stops itself when the call
// clears and the footage goes with the case. Arrive with it off and Castillo says so, the debrief notes it, and if the
// call ends in an arrest the defense brings it up in court. Loop: take a call -> the city remembers. Reads calls;
// feeds conduct, the debrief and court.
function bwcSet(on, saved) { S.bwc = !!on; const b = $('hBwc'); if (b) { b.classList.toggle('on', S.bwc); b.textContent = S.bwc ? 'REC' : 'BWC OFF'; b.setAttribute('aria-pressed', String(S.bwc)); } if (on) { beep(1760, .04, 'square', .02); beep(1760, .04, 'square', .02, .09); PREM.buzz('tap'); if (call && call.accepted && !scene) call.bwcOff = 0; stat('bwcOn'); } else if (saved) { toast('📹 Footage saved to the case.'); } }
{ const b = document.getElementById('hBwc'); if (b) { b.onclick = (e) => { e.stopPropagation(); bwcSet(!S.bwc); }; b.classList.toggle('on', !!S.bwc); b.textContent = S.bwc ? 'REC' : 'BWC OFF'; } }
// ping the world (interaction rec 3, Apex Legends): long-press (or right-click) a car, a person or a place and the radio
// call writes itself in plain language: what, where, which way. A ring marks it on the street and the minimap. The channel
// is shared, so two pings inside ten seconds earn a word about radio discipline. Loop: drive the city -> take a call.
// Reads traffic, people and places; feeds the radio, squad goals (net) and radio scoring.
let PINGT = -1e9, PINGN = 0; const DIRW = ['northeast', 'southeast', 'southwest', 'northwest'];
function pingAt(px, py) { if (!W || inside || paused || scene || CUT) return; const [ix, iy] = toWorld(px, py), near = (x, y, r) => { const [sx, sy] = iso(x, y); return Math.hypot(sx - ix, (sy - 20) - iy) < r; }; let msg = null, at = null;
  const car = traffic.find((c) => !c.bk && near(c.x, c.y, 30)); if (car) { const col = { '#c0392b': 'red', '#2c3e50': 'dark blue', '#ecf0f1': 'white', '#7f8c8d': 'gray', '#2980b9': 'blue', '#27ae60': 'green', '#f39c12': 'orange', '#8e44ad': 'purple', '#34495e': 'dark gray', '#d35400': 'orange', '#bdc3c7': 'silver', '#16a085': 'teal' }[car.color] || 'dark'; msg = 'Eyes on a ' + col + ' car at ' + nearName(car.x, car.y) + ', heading ' + DIRW[car.dir & 3] + '.'; at = car; }
  if (!msg) { const p = peds.find((q) => near(q.x, q.y, 24)); if (p) { msg = 'One on foot at ' + nearName(p.x, p.y) + ', ' + (p.moving ? 'walking ' + DIRW[(p.dir || 0) & 3] : 'standing by') + '.'; at = p; } }
  if (!msg) { const [wx, wy] = unIso(ix, iy + 20), l = nearestLotTo(wx, wy); msg = 'Marking ' + (l || 'this spot') + '.'; at = { x: wx, y: wy }; }
  const now = performance.now(), fast = now - PINGT < 10000; PINGT = now; PINGN++; radio(S.cs, msg); chirp(S.cs); PINGS.push({ x: at.x, y: at.y, t: now, c: '#93c5fd' }); PREM.buzz('tap'); stat('pings');
  if (fast) { stat('pingSpam'); setTimeout(() => radio('Sgt. Castillo', '(over the radio) One at a time, ' + S.cs + '. Other units need the channel.'), 900); } else if (net && net.radio) { try { net.radio(msg); } catch (e) {} } }
// officer's eye (interaction rec 40, Arkham's detective mode, kept a skill): press E or the EYE chip and for a moment
// the details within reach stand out: something off on the street, a stash in the bushes, a sign worth reading. Three
// uses, refilled at each call. Reads observations, caches and info points; feeds evidence (a revealed cache can be
// picked up). Cheap: one pass over a few short lists, then rings that fade on their own.
function eyeHud() { const b = $('hEye'); if (!b) return; const n = S.eye == null ? 3 : S.eye; b.textContent = 'EYE ' + n; b.disabled = n <= 0; }
function eyeUse() { if (!W || inside || paused || scene || CUT) return; if (S.eye == null) S.eye = 3; if (S.eye <= 0) { toast('Officer\'s eye: used up. It refills on your next call.'); return; } S.eye--; eyeHud(); const tn = performance.now(); let n = 0;
  const mark = (x, y, c) => { PINGS.push({ x, y, t: tn, c }); n++; }; observes.forEach((o) => { if (Math.hypot(o.x - P.x, o.y - P.y) < 12) { o.seen = true; mark(o.x, o.y, '#a855f7'); } }); FX.caches.forEach((c) => { if (Math.hypot(c.x - P.x, c.y - P.y) < 10) { c.shown = true; mark(c.x, c.y, '#fde047'); } }); infos.forEach((i) => { if (Math.hypot(i.x - P.x, i.y - P.y) < 12) mark(i.x, i.y, '#93c5fd'); });
  document.body.classList.remove('eyeOn'); void document.body.offsetWidth; document.body.classList.add('eyeOn'); setTimeout(() => document.body.classList.remove('eyeOn'), 2700); beep(320, .3, 'sine', .03); beep(640, .25, 'sine', .02, .1); PREM.buzz('tap'); stat('eye');
  ME_SAY = { t: n ? (n === 1 ? 'There. One thing.' : n + ' things worth a look.') : 'Nothing here. Good to know.', until: tn + 2600 }; }
{ const b = document.getElementById('hEye'); if (b) b.onclick = (e) => { e.stopPropagation(); eyeUse(); }; eyeHud(); addEventListener('keydown', (e) => { if ((e.key === 'e' || e.key === 'E') && !e.repeat && !(e.target && e.target.closest && e.target.closest('input,textarea')) && $('dlg').hidden && $('modal').hidden) eyeUse(); }); }
// directions on the radio (interaction recs 22 and 76, Ghost of Tsushima's wind, Odyssey's exploration mode): turn it on
// and dispatch talks you there instead of only the arrow: "Head north two blocks, then right at the church." Each turn
// is called as you reach it. Reads the route; feeds the radio. Cheap: the route is read once into a few turns.
let DIRQ = null; const DIRW4 = { '1,0': 'east', '-1,0': 'west', '0,1': 'south', '0,-1': 'north' };
function dirPlan(p) { const segs = []; let d0 = null, n = 0, start = [P.x, P.y]; for (let i = 1; i < p.length; i++) { const dx = Math.sign(p[i][0] - p[i - 1][0]), dy = Math.sign(p[i][1] - p[i - 1][1]), k = dx + ',' + dy; if (!DIRW4[k]) continue; if (k !== d0) { if (d0) segs.push({ k: d0, n, at: p[i - 1] }); d0 = k; n = 0; } n++; } if (d0) segs.push({ k: d0, n, at: p[p.length - 1] });
  const big = segs.filter((s) => s.n >= 3); if (!big.length) { DIRQ = null; return; } DIRQ = big.map((s, j) => ({ ...s, next: big[j + 1] })); dirSay(0); }
const turnWord = (a, b) => { const [ax, ay] = a.split(',').map(Number), [bx, by] = b.split(',').map(Number), cr = ax * by - ay * bx; return cr > 0 ? 'right' : cr < 0 ? 'left' : 'straight'; };
function dirSay(j) { const s = DIRQ && DIRQ[j]; if (!s) return; const blocks = Math.max(1, Math.round(s.n / 11)), land = nearName(s.at[0], s.at[1]); const then = s.next ? ', then ' + turnWord(s.k, s.next.k) + ' at ' + land : ', and you\'re there'; radio('Dispatch', (j ? 'Now ' : 'Head ') + DIRW4[s.k] + ' ' + (blocks === 1 ? 'a block' : blocks + ' blocks') + then + '.'); DIRQ.j = j; }
function dirTick() { if (!DIRQ || DIRQ.j == null) return; const s = DIRQ[DIRQ.j]; if (s && Math.hypot(s.at[0] - P.x, s.at[1] - P.y) < 1.6) { if (DIRQ.j + 1 < DIRQ.length) dirSay(DIRQ.j + 1); else DIRQ = null; } }
// "What's your location?" (interaction rec 77): now and then on a quiet patrol dispatch asks where you are; you answer by
// the nearest landmark. Right is a "copy", wrong gets the AVL read back to you. Reads the map; feeds radio scoring.
let LOCN = 300 + Math.random() * 200;
function locTick(dt) { if (!STREETAMB || (LOCN -= dt) > 0 || !streetFree() || CUT || P.inCar === undefined) return; LOCN = 420 + Math.random() * 300; locAsk(); }
function locAsk() { if (!W) return; const here = nearName(P.x, P.y), others = W.lots.filter((l) => l.name && l.door && l.name !== here).sort((a, b) => Math.hypot(a.door[0] - P.x, a.door[1] - P.y) - Math.hypot(b.door[0] - P.x, b.door[1] - P.y)).slice(3, 6).map((l) => l.name); if (!here || others.length < 2) return;
  const opts = [{ t: 'Near ' + here, fx: () => { stat('locRight'); }, reply: [['velvet', '(over the radio) Copy, ' + S.cs + '. That\'s what I show.']] }].concat(others.slice(0, 2).map((o) => ({ t: 'Near ' + o, fx: () => { stat('locWrong'); }, reply: [['velvet', '(over the radio) Say again? AVL puts you near ' + here + '.'], ['@think', 'Look at the signs. Know where you are before you need to.']] }))).sort(() => Math.random() - .5);
  dialogue([['velvet', '(over the radio) ' + S.cs + ', what\'s your location?'], ['choice', opts, 'Your location']], () => {}); }
function fallAdd(c) { if (!c || c.x == null || !W) return; S.falls = S.falls || {}; const L0 = (S.falls[W.did] = S.falls[W.did] || []); L0.push({ x: Math.round(c.x), y: Math.round(c.y), sh: MEM.shiftNo, t: String(c.title || 'a call').slice(0, 60) }); if (L0.length > 12) L0.shift(); }
function fallsHere() { if (!W || !S.falls || !S.falls[W.did]) return []; const L0 = S.falls[W.did].filter((f) => MEM.shiftNo - f.sh < 6); if (L0.length !== S.falls[W.did].length) S.falls[W.did] = L0; return L0; }
function streakHud(up) { const el = $('hStreak'); if (!el) return; const n = S.callStreak || 0; if (el._n === n && !up) return; el._n = n; /* drawn only when the count changes */ el.hidden = n < 2; if (n < 2) return; el.innerHTML = 'CLEAN <i style="--n:' + Math.min(10, n) + '"></i><b>' + n + '</b>'; el.title = n + ' clean calls in a row'; if (up) replay(el, 'up'); el.classList.add('peek'); clearTimeout(el._pk); el._pk = setTimeout(() => el.classList.remove('peek'), 4500); /* on a phone it shows when it changes, then gets out of the way */ }
function streakAfter(clean) { const was = S.callStreak || 0; if (clean) { const n = S.callStreak = was + 1; S.bestStreak = Math.max(S.bestStreak || 0, n); streakHud(true);
    if (n === 3 || n === 5 || n === 10 || (n > 10 && n % 5 === 0)) { toast('▮ ' + n + ' clean calls in a row.'); beep(784, .07, 'triangle', .05); beep(988, .07, 'triangle', .05, .08); beep(1319, .12, 'triangle', .05, .16); PREM.buzz('ok'); if (n === 5 || n === 10) award(n === 5 ? 15 : 30, n + ' clean calls in a row'); } }
  else { S.callStreak = 0; streakHud(false); if (was >= 3) toast('Clean run ended at ' + was + '. The next clean call starts a new one.'); } }
// things to fidget with in the car (interaction rec 74): each answers at once in sound, picture and a tap of the phone
const LIFE_HUDNOW = () => { const el = $('carHud'), h = el && el.offsetHeight; if (h) document.body.style.setProperty('--chH', h + 'px'); };
let DIALI = 0; const STATIONS = ['KPMR 88.1 · Harbor bridge is moving, one lane closed at the toll plaza.', 'WMRD 1140 · Light rain off the bay after dark. Bring a jacket.', '91.3 · A late saxophone and a slow bass line.', 'KPMR 88.1 · The Founders Plaza market runs until six tonight.', '...static...', 'WMRD 1140 · High school football Friday: Port Meridian at Eastgate.'];
function fidget(k, b) { PREM.buzz('tap'); if (b) replay(b, 'tick');
  if (k === 'wipe') { beep(220, .09, 'triangle', .03); beep(196, .09, 'triangle', .03, .32); const w = document.createElement('div'); w.className = 'wipeFx'; document.body.appendChild(w); setTimeout(() => w.remove(), 900); if (S.car) S.car.dirt = Math.max(0, (S.car.dirt || 0) - .002); }
  else if (k === 'watch') { if (!P.inCar || STAKE) return; if ((call && call.accepted) || (P.path && P.path.length) || scene) { toast('👀 Not now. Park first, with no call waiting.'); return; } beep(330, .08, 'triangle', .02); SB.stakeout(); }
  else if (k === 'dial') { for (let j = 0; j < 5; j++) beep(900 + Math.random() * 1400, .025, 'sawtooth', .012, j * .035); DIALI = (DIALI + 1) % STATIONS.length; const lcd = document.querySelector('#carHud .fidLcd'); if (lcd) { lcd.textContent = STATIONS[DIALI]; lcd.hidden = false; replay(lcd, 'in'); LIFE_HUDNOW(); clearTimeout(lcd._t); lcd._t = setTimeout(() => { lcd.hidden = true; LIFE_HUDNOW(); }, 4200); } }
  else if (k === 'dome') { const on = document.body.classList.toggle('domeOn'); beep(on ? 1320 : 990, .04, 'square', .02); if (b) b.classList.toggle('on', on); } }
function comboHud() { const el = $('hCombo'); if (!el) return; el.hidden = COMBO < 2; el.innerHTML = '🔥 <b>' + COMBO + '</b><small>x' + comboMult().toFixed(2) + '</small>'; replay(el, 'pop'); }
// the next three goals panel (PLAN100 item 24): computed on events (an award, a new focus, a district, settings),
// never per frame; bars that moved fill from where they were; hidden on a call; a chip on phones, open on desktop
let GOAL_T = 0, GOAL_PREV = {}, GOAL_KEYS = '', GOAL_LIST = [];
function goalsHud() { const el = $('goalHud'); if (!el) return; if (!W || S.cfg.goalHud === false || !S.tutDone) { el.hidden = true; return; }
  let r = null; try { r = REACH.panelHtml(GOAL_PREV); } catch (e) { r = null; } if (!r) { el.hidden = true; GOAL_KEYS = ''; return; }
  el.hidden = false; if (r.keys === GOAL_KEYS && el.firstChild) return; GOAL_KEYS = r.keys; GOAL_LIST = r.list;
  if (!el.dataset.init) { el.dataset.init = 1; let o = null; try { o = localStorage.getItem('patrolcity:goalOpen'); } catch (e) {} if (o === '1' || (o == null && !PH.on())) el.classList.add('open'); }
  el.innerHTML = '<button type="button" class="ordHead" id="goalT"><b>Next goals</b><span>' + r.n + '</span></button><div class="ordList gList">' + r.html + '</div>';
  $('goalT').onclick = () => { el.classList.toggle('open'); beep(el.classList.contains('open') ? 700 : 560, .04, 'triangle', .02); PREM.buzz('tap'); try { localStorage.setItem('patrolcity:goalOpen', el.classList.contains('open') ? '1' : '0'); } catch (e) {} placeOrders(); };
  el.querySelectorAll('[data-gk]').forEach((b) => b.onclick = () => { const g = GOAL_LIST[+b.dataset.gk]; if (!g) return; if (REACH.focus && REACH.focus.k === g.k) { toast('🎯 Already your focus: ' + g.title); return; } REACH.setFocus(g); beep(880, .06, 'triangle', .03); beep(1320, .07, 'triangle', .03, .07); PREM.buzz('tap'); toast('🎯 Your focus this shift: ' + g.title + '. It\'s one of your shift orders now.'); GOAL_KEYS = ''; goalsHud(); });
  requestAnimationFrame(() => el.querySelectorAll('.rchBar>i[data-to]').forEach((i) => { i.style.width = i.dataset.to + '%'; }));
  GOAL_PREV = {}; r.list.forEach((g) => { GOAL_PREV[g.k] = Math.max(4, Math.min(100, Math.round(g.pct * 100))); }); placeOrders(); }
function ordersHud() {
  const el = $('orders'); if (!el || !S.orders) return; const L2 = S.orders.list, d = L2.filter((o) => o.done).length;
  el.innerHTML = '<button type="button" class="ordHead" id="ordT"><b>Shift Orders</b><span>' + d + '/3</span></button><div class="ordList">' + L2.map((o) => '<div class="' + (o.done ? 'ok' : '') + '"><i>' + (o.done ? '✓' : '') + '</i><span>' + esc(o.text) + '</span><em>' + o.have + '/' + o.need + '</em></div>').join('') + '</div>';
  $('ordT').onclick = () => { el.classList.toggle('open'); requestAnimationFrame(placeOrders); try { localStorage.setItem('patrolcity:ordOpen', el.classList.contains('open') ? '1' : ''); } catch (e) {} };
}

// judgment calls on the way in: each choice is reasonable, and each has a consequence that shows up later
const APPROACH = [
  { les: [10, 11], fit: (c) => c.prio === 1, q: 'Running code to this one. How do you drive it?', opts: [
    { t: 'Lights and siren, slowing at every intersection', eff: 'smart', reply: [['velvet', ['(over the radio) Copy, emergency response. Clear each intersection.', '(over the radio) Copy, running code. Every intersection, all the way stopped if you have to.']]] },
    { t: 'Lights and siren, holding your speed through lights', eff: 'front', trust: -1, reply: [['castillo', ['(over the radio) Your siren isn\'t a shield. Not everyone hears it. Slow down at the intersections.', '(over the radio) Windows up, radio on. They won\'t hear you. Slow at every light.']]] }] },
  { les: [1, 2, 3, 9], fit: () => !!FX.rain || isNight(hourNow()), q: 'Wet, dark streets on the way. How do you drive in?', opts: [
    { t: 'Slow it down and leave six seconds to the car ahead', eff: 'smart', reply: [['castillo', ['(over the radio) Good. Bad weather, six seconds.', '(over the radio) Six seconds. Good.', '(over the radio) Good. Wet road, long gap.']]] },
    { t: 'Keep your speed, it\'s only a few blocks away', eff: 'direct', reply: [['velvet', ['(over the radio) Copy, en route.', '(over the radio) Copy. Show you en route.', '(over the radio) En route, copy.']]] }] },
  { les: [0, 4, 5, 6, 7, 8], fit: (c) => (c.prio || 3) >= 3, q: 'The car sat all shift. Before you roll?', opts: [
    { t: 'Quick walk-around: tires, leaks, lights', eff: 'smart', reply: [['castillo', ['(over the radio) Good habit. Thirty seconds now saves the shift.', '(over the radio) Good. Tires, leaks, lights. Every time.', '(over the radio) Good.']]] },
    { t: 'Jump in and go, it was fine this morning', eff: 'direct', reply: [['velvet', ['(over the radio) Copy, en route.', '(over the radio) Copy. Show you en route.', '(over the radio) En route, copy.']]] }] },
  { les: [1, 3, 11], fit: (c) => /vehicle|car\b|truck|van\b|driver|plate|tag\b|bolo|stolen|speed|reckless|swerv|weav|follow/i.test((c.title || '') + ' ' + (c.text || '')) && !/stockroom|inside|apartment|house|store/i.test(c.text || ''), q: 'The car you\'re looking for hasn\'t seen you yet.', opts: [
    { t: 'Hang back and watch it for a minute', eff: 'observe', reply: [['castillo', '(over the radio) Good. Where is it headed? Who is inside?']] },
    { t: 'Pull right up behind it', eff: 'contact', reply: [['castillo', '(over the radio) Okay. Leave yourself room, and tell dispatch where you are.']] }] }
];
// three ways through every call, each lawful under policy, each a skill that grows with use (S.ways counts them):
// talk (slower, builds trust on the block, lowers the chance it turns), observe (takes a minute, and what you notice
// rules out a wrong answer on the first question), or enforce (fast and by the book, costs a little trust and can
// turn into an argument you have to settle). Levels 1 to 5 sharpen each one.
// two lawful conclusions (interaction rec 38, Sherlock Holmes: Crimes & Punishments): every way through a case is
// lawful; the debrief names the other one that would also have held, what it would have cost, and why yours did.
function demoFirst(k) { if (/[?&]mock\b/.test(location.search) && !/[?&]demo\b/.test(location.search)) return false; S.seenDemo = S.seenDemo || {}; if (S.seenDemo[k]) return false; S.seenDemo[k] = 1; saveS(); return true; } /* a new hands-on verb shows itself once first (rec 96) */
// what Castillo says at end of watch: the two things you did this shift that she'd mention, in her words
const SGTSAY = [['footCatch', 'You ran a man down in the alleys and kept us on the radio the whole way.'], ['perimeterGood', 'You boxed in a runner with three units and a map. That\'s supervisor thinking.'], ['flaresGood', 'Your flare line kept the next driver out of that wreck.'], ['trafficGood', 'You stood in a dead intersection with a whistle and it moved.'], ['callTakeGood', 'On the 911 line you got the address first. Every time.'], ['stakeouts', 'You sat on a corner and watched. Most rookies can\'t sit still that long.'], ['caughtWords', 'You caught a statement that didn\'t add up.'], ['comfort', 'You took a second to make somebody comfortable before you asked them anything.'], ['evidenceRuns', 'Your evidence went straight to the property room. Clean chain.'], ['flaresHonored', 'You slowed for another cadet\'s flares. You read the road.'], ['checkOn', 'You checked on people who didn\'t call us.'], ['reviewAgree', 'You and your partner saw the same call the same way.'], ['camSearch', 'You went back through the footage before you wrote it up.'], ['deesc', 'You talked somebody down.'], ['tips', 'People told you things. That\'s earned.']];
// a rookie's doubt (dialogue rec D6, Hellblade): after a call that went badly, a doubting voice; your training answers;
// whichever you side with colors the next thing you think on a call
function doubtBeat(c) { if (S.doubtSh === MEM.shiftNo) return; S.doubtSh = MEM.shiftNo; let tries = 0; const why = c && c.rules && c.rules.intent && c.readRight === false ? { nervous: 'They were shaking and you went straight to ID.', angry: 'He was yelling and you got louder.', lying: 'The story didn\'t add up and you took it anyway.', calm: 'They wanted it quick and you made it long.' }[c.rules.intent] : null; const go = () => { if (!streetFree(true)) { if (++tries < 12) setTimeout(go, 5000); return; } dialogue([['@think', why || freshLine('dbt', ['You froze. Everybody saw it.', 'Maybe you\'re not cut out for this.', 'Castillo\'s going to read that report and wonder why she bothered.', 'You talked over them. Twice.', 'You had the answer. You just didn\'t say it.'])], ['@think', freshLine('dbt2', ['Steps. You know the steps.', 'One call. Not the whole job.', 'Breathe. You\'ve done harder in training.'])], ['choice', [
  { t: '"Yeah. I blew it."', fx: () => { S.doubt = 'doubt'; stat('doubtSided'); }, reply: [['@think', 'The thought sits there, heavy, for the rest of the drive.']] },
  { t: '"Next one, by the steps."', good: 1, fx: () => { S.doubt = 'train'; stat('trainSided'); }, reply: [['@think', 'Breathe. Same steps as always. That\'s what they\'re for.']] }], 'The voice in the car']], () => {}, { kicker: 'AFTER THE CALL', noClock: true }); }; setTimeout(go, 9000); }
// stance chips (dialogue rec D2, interaction rec 28, Alpha Protocol): calm, firm or friendly before a short timer runs
// out; saying nothing counts as one. Each regular prefers one; the right one with the right person builds trust, once a
// shift, and the chip shows what you used last time with them
// a choice that is a line you say shows that line (natural-speech rec 10): the label it used to show stays as o.t0 for
// anything that reads the action (the hold-to-confirm check)
function spokenT(o) { if (!o || o._sp || o.keepT || typeof o.t !== 'string' || /^\S*\s*"/.test(o.t)) return; o._sp = 1; const y = (a) => Array.isArray(a) && Array.isArray(a[0]) && a[0][0] === '@you' && typeof a[0][1] === 'string' ? a[0][1] : null, l = y(o.say) || y(o.reply); if (!l) return; const ic = (/^(\p{Extended_Pictographic})\uFE0F?\s*/u.exec(o.t) || [''])[0]; o.t0 = o.t; o.t = ic + '"' + l.replace(/^\([^)]*\)\s*/, '') + '"'; }
const STANCES = [['calm', 'Calm'], ['firm', 'Firm'], ['friendly', 'Friendly']];
function stancePref(id) { return STANCES[hashStr(String(id)) % 3][0]; }
function stanceRow(id, opts) { if (!opts) return null; const last = (S.stance || {})[id]; let pick = null, done = false; const el = document.createElement('div'); el.className = 'dlgStance';
  el.innerHTML = '<i class="stT"><u style="animation-duration:' + (6 * (+S.cfg.timeX || 1)) + 's"></u></i><small class="stL">Your manner</small>' + STANCES.map(([k, t]) => '<button type="button" data-st="' + k + '"' + (last === k ? ' class="last" title="Last time"' : '') + '>' + t + '</button>').join(''); opts.before(el);
  el.querySelectorAll('[data-st]').forEach((b) => { b.onclick = (e) => { e.stopPropagation(); if (done) return; pick = b.dataset.st; el.querySelectorAll('[data-st]').forEach((x) => x.classList.toggle('on', x === b)); beep(560, .04, 'triangle', .02); PREM.buzz('tap'); }; });
  const tm = setTimeout(() => { if (done || pick) return; pick = 'quiet'; el.classList.add('quiet'); el.querySelectorAll('[data-st]').forEach((x) => { x.disabled = true; }); }, 6000 * (+S.cfg.timeX || 1));
  return { commit: () => { if (done) return; done = true; clearTimeout(tm); const st = pick || 'quiet'; S.stance = S.stance || {}; S.stance[id] = st; stat('stance_' + st); const pref = stancePref(id), n = NPCS.find((x) => x.id === id);
    const ret = { st, pref }; if (st === pref || (st === 'quiet' && pref === 'calm')) { S.stanceSh = S.stanceSh || {}; if (S.stanceSh[id] !== MEM.shiftNo) { S.stanceSh[id] = MEM.shiftNo; const tv = trustVal(id); if (tv != null && n) trustSet(id, tv + 1); stat('stanceRight'); if (rememberNow) rememberNow('🧠  ' + (n ? n.name.split(' ')[0] : 'They') + ' likes it ' + (st === 'quiet' ? 'calm' : st) + '.'); } } return ret; } }; }
// your partner reacts as you hover (interaction rec 29, Baldur's Gate 3): not to whether you're right, to how you'd do
// it: a partner who likes to talk nods at talking, one who's by-the-book nods at the book. On a call only.
function partnerHover(bs, opts2, body) { const v = call && call.accepted ? VAR.partner() : null; if (!v || !v.p) return; const style = hashStr(v.k) % 2 ? 'talk' : 'book', nm = String(v.p.name || 'Castillo').split(' ').pop(); /* Castillo rides without a name field */ const tag = document.createElement('div'); tag.className = 'dlgPartR'; tag.hidden = true; body.querySelector('.dlgTxt').appendChild(tag);
  const BAD = /\b(calm down|why'd you call|not here to hurt|i know how you feel|do you know why i stopped|keep it up and|put the phone away|this isn't a debate|not going to say it again)\b/i;
  const kind = (t) => BAD.test(t) ? 'bad' : /\b(ask|talk|explain|listen|calm|sit|why|tell me|help|take your time|walk me|what happened|you okay|i'm listening|sorry)\b|\?/i.test(t) ? 'talk' : /\b(cite|ticket|arrest|order|warn|by the book|policy|ID|license|step out|name and date|i need)\b/i.test(t) ? 'book' : '';
  bs.forEach((b) => { const show = () => { const k = kind(opts2[+b.dataset.k].t || ''); if (!k) { tag.hidden = true; return; } tag.hidden = false; tag.className = 'dlgPartR ' + (k === style ? 'yes' : 'meh'); tag.textContent = nm + (k === 'bad' ? ' winces.' : k === style ? ' gives a small nod.' : ' raises an eyebrow.'); }; b.addEventListener('mouseenter', show); b.addEventListener('focus', show); }); }
// the call as a flowchart (dialogue rec D35, Detroit: Become Human): each decision, the way you went, and the ways you didn't
function flowOpen(title, pts) { openModal('<div class="sceneHead"><b>THE CALL, AS A FLOWCHART</b><h2>' + esc(title || 'Your last call') + '</h2><p>Every decision point, the way you went, and the ways you didn\'t.</p></div><div class="flowCh">' + pts.map((p, n) => '<div class="fcNode"><small>' + (n + 1) + '</small><b>' + esc(p.p) + '</b><div class="fcBr">' + p.o.map((t, k) => '<span class="' + (k === p.k ? 'took' : 'not') + '">' + esc(t.length > 70 ? t.slice(0, 68) + '…' : t) + '</span>').join('') + '</div></div>').join('<i class="fcArrow"></i>') + '</div><div class="qAct"><button type="button" id="mClose">Close</button></div>'); $('mClose').onclick = closeModal; stat('flowchart'); beep(660, .05, 'triangle', .03); beep(990, .07, 'triangle', .03, .08); } /* feel pass: it opens with a sound like every other panel */
const LOVES = [['their garden', 'Oh, the tomatoes came in! Fourteen. I counted. You want some? I\'m serious.', '"Tomatoes come in yet?"', 'I\'ve got tomatoes going out back. If they ever come in.'], ['the Marlins', 'Don\'t get me started. Okay, get me started. Bullpen\'s a disaster.', '"You catch the game?"', 'You follow the Marlins? Don\'t. Save yourself.'], ['their grandkids', 'Three of them now. The little one bit me. I\'ve never been prouder.', '"How are the grandkids?"', 'My grandkids are coming Sunday. All three. Pray for me.'], ['the old neighborhood', 'This block used to have a movie theater. Right there. A dollar on Tuesdays.', '"Was this block always like this?"', null], ['their dog', 'He ate a sock yesterday. The vet says he\'s fine. The sock is not.', '"How\'s the dog?"', 'I\'ve got a dog at home who thinks he runs the place. He\'s right.'], ['what they\'re reading', 'A mystery. I figured out the killer on page twelve. Still reading. It\'s cozy.', '"What are you reading?"', 'I\'m in the middle of a mystery. Up till one last night with it.']]; // [what, their answer, your question, how they first mention it (null: a question anyone could ask)]
// the regular who shades the truth: you followed their tip and there's nothing there; from then on you know
function liarOf(n) { if (!W) return false; const L0 = NPCS.filter((x) => x.d === W.did && !x.cat).sort((a, b) => hashStr(a.id + 'lie') - hashStr(b.id + 'lie')); return L0.length > 2 && L0[0].id === n.id; }
function liarTick() { const b = S.liarBait; if (!b || inside || !W) return; if (b.sh !== MEM.shiftNo) { S.liarBait = null; return; } if (Math.hypot(b.x - P.x, b.y - P.y) < 2.5) { S.liarBait = null; (S.liarCaught = S.liarCaught || {})[b.id] = 1; saveS(); stat('liarCaught'); toast('🤔 Nothing here. ' + b.name.split(' ')[0] + ' shades the truth. Good to know.'); } }
// replay a talk at the academy (dialogue rec D39, Life is Strange): the last few calls' conversations, kept as words
// (who said what, the choices and their replies), replayed in training knowing what you know now; no score, no clock
function keepTalk(title, seq0) { const L0 = (S.replays = S.replays || []), plain = (l) => Array.isArray(l) && typeof l[0] === 'string' && typeof l[1] === 'string' ? [l[0], l[1]] : null; const out = [];
  for (const l of seq0) { if (!Array.isArray(l)) continue; if (l[0] === 'choice' && Array.isArray(l[1])) out.push(['choice', l[1].filter((o) => o && o.t).map((o) => ({ t: o.t, reply: (o.reply || []).map(plain).filter(Boolean).slice(0, 3) })), typeof l[2] === 'string' ? l[2] : 'What do you do?']); else { const p = plain(l); if (p && p[0] !== 'fx') out.push(p); } }
  if (out.filter((l) => l[0] === 'choice').length < 1 || out.length < 3) return; L0.push({ t: String(title || 'A call').slice(0, 60), sh: MEM.shiftNo, l: out.slice(0, 40) }); if (L0.length > 5) L0.shift(); }
function replayTalk(k) { const r = (S.replays || [])[k]; if (!r) return; stat('academyReplay'); dialogue([['narr', 'Academy training room. The tape rolls back to shift ' + r.sh + ': ' + r.t + '. This time, you know how it went.']].concat(r.l).concat([['castillo', 'Same people, same words. Did you hear it differently this time? That\'s the point.']]), () => {}, { kicker: 'ACADEMY REPLAY · ' + r.t.toUpperCase(), noClock: true }); }
// how a regular says hello (owner's call, 2026-11-29: conversations start and end naturally and never repeat): by how
// well they know you, the hour, the weather, and whether you already talked today; each person cycles through their own
function greetFor(n, f, again) { const h = hourNow(), wet = FX.rain || FX.storm, nm = n.name.split(' ')[0], k = 'hi_' + n.id;
  const rd = (S.rude || {})[n.id]; if (rd != null && MEM.shiftNo - rd <= 4 && !again) return freshLine(k + 'r', ['Oh. It\'s you.', 'Officer.', 'Mm. Can I help you?', 'You again. Okay.']);
  if (again) return freshLine(k + 'a', ['Twice in one day? People will talk.', 'Back already? Forget something?', 'Oh, hi again.', 'You again! Good. I thought of something.', 'Still out here, huh?']);
  const tod = h < 5 ? ['Out late, officer.', 'You\'re up late. Or early. Which is it?'] : h < 11 ? ['Morning, officer.', 'Morning! Coffee yet?', 'Early start, huh?'] : h < 17 ? ['Afternoon, officer.', 'Hey there. Slow day?', 'Oh, hello.'] : ['Evening, officer.', 'Long day? You look it.', 'Evening. Quiet one so far?'];
  const T = TALK[n.id], wx = wet ? (T && T.wx ? [tv(n.id, 'wx', 0)] : ['Some weather, huh? Get under here.', 'You\'re soaked. Come stand by the door.']) : [];
  const V = VOICES[n.id], own = f >= 1 ? (V && V.hi && V.hi.length ? V.hi.concat(T && T.hi ? T.hi : []) : T && T.hi ? T.hi : null) : null; /* someone who knows you greets you from what you share (natural-speech rec 3) */
  const pool = own ? own.concat(f >= 3 ? ['Look who it is.'] : []) : f >= 3 ? ['Hey, you. Come here, come here.', 'Look who it is.', 'I was hoping you\'d come by.'] : f >= 1 ? ['Oh, hey. Back again?', 'Cadet. Good to see you.', 'Hey, I remember you.', 'Officer. How\'ve you been?'] : ['Can I help you, officer?', 'Oh. Hello there.', 'Is everything all right?'];
  return freshLine(k, own ? pool.concat(wx) : pool.concat(tod, wx)); }
// a call's optional beats (a thought, an interruption, a partner's command, a deduction, a friend's call, a look) are
// each good alone and crowded together; three at most, so the talk keeps moving (balancing pass 12: conversation flow)
function extraOK(c, peek) { const n = c.extras || 0; if (n >= 3) return false; if (!peek) c.extras = n + 1; return true; }
function sgtSays(grade) { const st = S.stat || {}, s0 = (SS && SS.stat0) || {}, hits = SGTSAY.filter(([k]) => (st[k] || 0) - (s0[k] || 0) > 0); if (!hits.length) return { t: null, k: null };
  const two = hits.slice(0, 2).map((h) => h[1]), close = { S: 'That\'s a watch I\'d sign.', A: 'Good shift.', B: 'Keep doing that.', C: 'Now tighten the rest up.', D: 'Hold on to those. Fix the rest.' }[grade] || ''; return { t: 'Castillo: "' + two.join(' ') + ' ' + close + '"', k: hits[0][0] }; }
function waysRow(c) { const best = { calm: 'enforce', nervous: 'talk', angry: 'talk', lying: 'observe' }[(c.rules || {}).intent] || null, alt = best && best !== c.way ? best : Object.keys(WAY3).find((k) => k !== c.way);
  return ['⚖️', 'Two lawful ways', best ? (best === c.way ? 5 : 3) : 4, 5, WAY3[alt].name + ' would also have held (' + WAY3[alt].cost + '). ' + (best === c.way ? 'Yours fit what this person needed.' : best ? 'Yours held; ' + WAY3[best].name.toLowerCase() + ' fit this person better.' : 'Yours held.')]; }
const WAY3 = { talk: { icon: '💬', name: 'Talk it through', cost: 'slower, builds trust' }, observe: { icon: '👀', name: 'Look it over first', cost: 'takes a minute, you notice more' }, enforce: { icon: '📋', name: 'Handle it by the book, fast', cost: 'quick, costs some trust' } };
const wayLvl = (k) => Math.min(5, 1 + Math.floor(Math.sqrt(((S.ways || {})[k] || 0) / 2)));
// the five city rules: every call runs through the same five systems, so the same call plays differently on a rainy
// festival night than on a quiet Tuesday. Weather (rain drowns out talk, fog hides what you'd notice), traffic and
// sirens (a full street means a hurry and an audience on wheels), crowds (people watching make a hard line cost more
// trust), the person's intent (cooperative, nervous, angry or lying: each one shows, and each has a way that works
// best) and your partner's mood (a good day backs you up, a bad one costs you a sharp word). One line sets the scene,
// and the way you pick is judged against all five.
// a partner who trusts you (85+) tells you quietly how they read the person, in their own voice
const PREAD = { walsh: { calm: 'This one just wants it handled. Be quick, be polite, get them on their way.', nervous: 'Scared, not dangerous. Slow down and talk them through it.', angry: 'Let him burn it off. Talk low, don\'t match him.', lying: 'Story\'s too clean. Watch before you ask anything.' },
  park: { calm: 'I think they just want this done? Like, fast?', nervous: 'They\'re shaking. Maybe we go slow with this one.', angry: 'Okay he\'s really mad. Maybe we just let him talk first?', lying: 'Something\'s off. They keep looking at the car. Let\'s watch a sec.' },
  castillo: { calm: 'Simple one. Handle it and move on.', nervous: 'Nervous. Talk.', angry: 'Angry. Lower your voice, not your guard.', lying: 'Lying. Watch first.' } };
const INTENT = { calm: { best: 'enforce', tells: ['waves you over, already holding out an ID', 'is waiting at the curb with keys in hand', 'checks a watch as you walk up', 'gives you a small wave and a tired smile', 'has it all written on the back of an envelope'] }, nervous: { best: 'talk', tells: ['is twisting a dish towel into a rope', 'can\'t keep their hands still', 'keeps looking back at the door', 'starts talking before you\'re close enough to hear', 'holds a phone in both hands like it might ring'] }, angry: { best: 'talk', tells: ['is already shouting before you\'re out of the car', 'is pacing a line in the grass', 'meets you halfway down the driveway, jaw tight', 'points at you, then at the problem, then at you', 'has been waiting outside a long time, and wants you to know it'] }, lying: { best: 'observe', tells: ['answers before you finish asking, and won\'t look at you', 'keeps glancing at the car', 'is very friendly, very fast', 'has the whole story ready before you ask for any of it', 'laughs at nothing while you get out'] } };
// change what the scene line says when the mood is decided again (a consequence or a regular overrides the roll)
function retell(c, ci) { const R = c.rules; if (!R || !R.tell) return; const t = rnd(INTENT[ci].tells); R.line = R.line.replace(R.tell, t); R.tell = t; R.intent = ci; }
// how the block where a call happens feels about you (record.js shows it on the street)
function blockAt(c) { if (!c || c.x == null || !W) return 0; const bx = Math.floor((c.x - 2) / 11), by = Math.floor((c.y - 2) / 11); return (((S.btrust || {})[W.did] || {})[bx + ',' + by]) || 0; }
function cityRules(c, noPerson) { let intent0 = true; const h = hourNow(), bv = blockAt(c), r0 = Math.random(), r = bv >= 4 ? r0 * .7 : bv <= -4 ? .38 + r0 * .62 : r0 /* a block that trusts you is calmer; one you burned never is */, hazard = /lights out|flood|ladder|pothole|spill|debris|stalled|tree|power|outage|fog|wires|oil|hosing|rolled|spun out|smell/i.test((c.title || '') + ' ' + (c.text || '')), intent = r < .38 ? 'calm' : r < .66 ? 'nervous' : r < .83 || hazard ? 'angry' : 'lying', /* nobody lies to you about a dark traffic light: a hazard call's caller is calm, rattled or fed up */ ppl = CLOCK.people(W.did, h) * (FX.rain ? .6 : 1), trf = CLOCK.traffic(W.did, h), pt = VAR.partner(), pmood = pt ? PART.trust(pt.k) : 70; /* the partner's trust in you decides how they act */
  if (noPerson) intent0 = null; const R = { weather: FX.storm ? 'storm' : FX.rain ? 'rain' : FX.fog ? 'fog' : 'clear', traffic: trf >= 1.3 ? 'heavy' : trf <= .6 ? 'empty' : 'normal', crowd: ppl >= 1.3 ? 'crowd' : 'few', intent: intent0 ? intent : null, partner: pt ? (pmood >= 60 ? 'good' : pmood < 40 ? 'short' : 'even') : null, pname: pt && pt.p && pt.p.name ? pt.p.name.replace(/^Ofc\. /, '') : null };
  const bits = [R.weather === 'rain' ? 'Rain hammers the street' : R.weather === 'storm' ? 'The storm is loud enough to shout over' : R.weather === 'fog' ? 'Fog sits low over everything' : null,
    R.traffic === 'heavy' ? 'traffic crawls past, every driver staring' : R.traffic === 'empty' ? 'the street is empty' : null, R.crowd === 'crowd' ? 'a crowd is gathering with phones out' : null].filter(Boolean);
  R.block = bv; R.tell = R.intent ? rnd(INTENT[intent].tells) : null; const who0 = c.vcn ? CV.callName(c) : 'The caller'; R.line = (bits.length ? bits.join(', ') + '. ' : '').replace(/^./, (x) => x.toUpperCase()) + (R.intent ? who0 + ' ' + R.tell + '.' : '') + (R.partner === 'short' ? ' ' + R.pname + rnd([' gets out without a word.', ' turns the radio down before you can say anything.', ' answers your last question with one word.']) : '') + (bv >= 7 ? ' A neighbor is already outside, waving you over: they saw the whole thing.' : bv <= -7 ? ' Curtains move up and down the street. Nobody comes out, and nobody saw anything.' : bv <= -4 ? ' People on the block watch from their porches. Nobody waves.' : '');
  return R; }
// options unlocked by facts you've mastered (interaction rec 27): when you've checked off a fact from this call's
// lesson, the by-the-book way comes sharper: you say the rule plainly, nobody argues, and the block hears it.
// Marked in the book's color. Loop: choose how to handle it. Reads fact mastery; feeds block trust and your voice.
// comfort gestures (interaction rec 14, Spiritfarer's hug): a shaken caller gets offered something before the questions:
// water from the car, a seat, the blanket from the trunk when it's cold or wet. Your officer does it, they steady, and a
// calmer witness remembers better (one wrong answer drops off the first question). Loop: choose how to handle it.
// Reads the caller's state and the weather; feeds trust and the questions that follow.
function comfortChoice(c, cid, qs) { const wet = FX && (FX.cold || FX.rain || FX.storm), calm = (line) => () => { c.calmed = 1; ACTP = { g: 'hold', until: performance.now() + 2400 }; stat('comfort'); const q = qs && qs[0]; if (q && !q.multi && q.opts && q.opts.length > 2) { const w = q.opts.findIndex((o, i) => i !== q.c); if (w >= 0) { q.opts.splice(w, 1); if (w < q.c) q.c--; } } };
  return ['choice', [
    { t: '"Want some water? I\'ve got some in the car."', trust: 1, fx: calm(), reply: [['narr', 'You hand it over and wait while they drink.'], [cid, 'Thank you. Okay. Okay. I can do this.']] },
    wet ? { t: 'Get the blanket from the trunk', trust: 1, fx: calm(), reply: [['narr', 'You put it around their shoulders. The shaking slows.'], [cid, 'I didn\'t even notice I was cold. Thanks.']] } : { t: '"Want to sit down first?"', trust: 1, fx: calm(), reply: [['narr', 'They sit on the step. You crouch so you\'re not standing over them.'], [cid, 'Sorry. My legs just went. Okay. Ask me.']] },
    { t: 'Go straight to the questions', reply: [[cid, '…Right. Sorry. Yes. What do you need?']] }], 'They\'re shaking. Anything first?']; }
// show the odds (interaction rec 34, Disco Elysium): the by-the-book way can draw pushback; its chance is on the button,
// and it drops as that way levels up, so a check you lost is one you can train for. A mastered fact removes it.
function oddsOpt(ch, c) { if (!ch || !Array.isArray(ch[1])) return ch; const o = ch[1].find((x) => x.eff === 'direct'); if (o && !o.mast && c._argP != null) o.odds = Math.round(c._argP * 100); return ch; }
// partner commands (interaction rec 10, Mass Effect squad orders, Pikmin): with a partner on the call, send them to one
// job before you start: take the witness, cover the back, or run the plate. How well they do it follows how much they
// trust you (partners.js). Loop: choose how to handle it. Reads the partner and their trust; feeds the questions that
// follow, block trust and the partner's memory of the call.
function partnerCmd(c, cid, qs) { const pt = typeof VAR !== 'undefined' && VAR.partner && VAR.partner(); if (!pt || !pt.id || c.ops || c.deesc || Math.random() < .45) return null; const nm = ptnName(pt), tr = PART.trust(pt.k), good = Math.random() * 100 < 35 + tr * .6;
  const drop = () => { const q = qs && qs[0]; if (q && !q.multi && q.opts && q.opts.length > 2) { const w = q.opts.findIndex((o, i) => i !== q.c); if (w >= 0) { q.opts.splice(w, 1); if (w < q.c) q.c--; } } };
  return ['choice', [
    { t: '"' + nm + ', grab the witness?"', fx: () => { c.pcmd = 'witness'; if (good) drop(); stat('partnerCmd'); }, reply: good ? [[pt.id, 'Got it. ...The neighbor saw the whole thing. Writing it down.'], ['narr', nm + ' comes back with a name and a time. One answer you won\'t have to guess.']] : [[pt.id, 'On it.'], ['narr', nm + ' gets a shrug and a closed door. Nothing to add.']] },
    { t: '"Cover the back for me."', fx: () => { c.pcmd = 'back'; if (good) blockTrust(1); stat('partnerCmd'); }, reply: good ? [[pt.id, '(over the radio) In position. Back door\'s covered.'], ['narr', 'Nobody leaves out the back. The neighbors on that side see a uniform and relax.']] : [[pt.id, '(over the radio) ...Took the long way around. I\'m here now.']] },
    { t: '"Run the plate on that car out front?"', fx: () => { c.pcmd = 'plate'; if (good) drop(); stat('partnerCmd'); }, reply: good ? [[pt.id, '(over the radio) Comes back to the caller\'s brother. That helps.'], ['narr', 'One fact you didn\'t have to dig for.']] : [[pt.id, '(over the radio) Plate\'s clean. Nothing there.']] },
    { t: '"Stay with me."', reply: [[pt.id, 'Right behind you.']] }], 'Your partner']; }
// small deductions on routine calls (interaction rec 41, Duck Detective): one detail the weather or the hour makes
// readable, and one "so..." to draw from it. Right earns a word from the block; wrong costs nothing but a correction.
// Loop: choose how to handle it. Reads the weather and the hour; feeds the block and the call's notes.
function deduction(c) { const h = hourNow(), night = h >= 20 || h < 6, D = [];
  if (FX && (FX.rain || FX.storm)) D.push(['The car out front has a wet roof, but the pavement under it is dry.', 'It was parked before the rain started.', 'It pulled in a minute ago.']);
  if (night) D.push(['The engine of the car in the driveway is still ticking. The hood is warm.', 'Someone drove it in the last few minutes.', 'It has been parked here all evening.']);
  if (FX && FX.cold) D.push(['Every windshield on the block is frosted except one, and that one has a clear patch on the inside.', 'Somebody has been sitting in that car with the engine off.', 'That car was just washed.']);
  D.push(['There\'s fresh red mud on the tires. None of the streets here have any.', 'The car came from somewhere with dirt roads or construction.', 'The car has been parked here all day.'], ['The screen door is propped open with a brick, and there\'s a bag of groceries on the step.', 'Someone was carrying things in and stopped partway.', 'Nobody has been home today.']);
  const d = D[(c.title || '').length % D.length], o = [{ t: d[1], good: 1, fx: () => { blockTrust(1); stat('deduceRight'); c.deduced = 1; }, reply: [['@think', 'Right. Write that down.']] }, { t: d[2], fx: () => { stat('deduceWrong'); }, reply: [['@think', '...No. Look again. ' + d[1]]] }].sort(() => Math.random() - .5);
  return [['@think', d[0]], ['choice', o, 'So...']]; }
// tap the wrong words (interaction rec 35, Danganronpa): a witness gives a short statement in pieces; one piece doesn't
// fit what you can see for yourself (the hour, the weather). Tap it. Reads the call's time and weather; feeds the case
// file (c.caught) and the witness's credibility.
function statementLine(c, cid) { const h = hourNow(), night = h >= 20 || h < 6, wet = FX && (FX.rain || FX.storm), place = c.where || 'the corner';
  const parts = night ? [['I was out front', 0], ['in broad daylight,', 1], ['and I saw him run', 0], ['toward ' + place + '.', 0]] : wet ? [['It was dry as a bone,', 1], ['I was walking my dog,', 0], ['and he came out', 0], ['of the side gate.', 0]] : [['I was out front', 0], ['when the streetlights came on,', 1], ['and I saw him run', 0], ['toward ' + place + '.', 0]];
  const why = night ? 'It\'s the middle of the night. Daylight was hours ago.' : wet ? 'It\'s been raining for hours. Nothing out here is dry.' : 'It\'s the middle of the day. The streetlights aren\'t on.';
  return ['statement', { who: cid, parts, why, fx: (ok) => { c.caught = ok ? 1 : 0; stat(ok ? 'caughtWords' : 'missedWords'); if (ok) blockTrust(1); } }]; }
function masteredOpt(ch, c, cid) { if (!ch || ch[0] !== 'choice' || !Array.isArray(ch[1])) return ch; const fs = L.factList([c.les]).filter((f) => (S.facts || {})[f.id]); if (!fs.length) return ch;
  const o = ch[1].find((x) => /^\S+\s+By the Book|enforce/i.test(x.t) || x.eff === 'direct'); if (!o) return ch; const f = fs[hashStr(String(c.title || '') + c.les) % fs.length];
  let g = String(f.text || '').split(/(?<=[.;:])\s/)[0].replace(/[;:.]$/, ''); if (g.length > 90) g = g.slice(0, g.lastIndexOf(' ', 86)) + '...';
  o.mast = true; o.les = c.les; /* the MASTERED tag says the rest */ o.reply = [['@think', rnd(['You know this one cold.', 'You\'ve got this one.', 'Say it plain. You know it.'])], ['fx', () => { toast('📓 ' + g + '.'); return []; }]].concat((o.reply || []).filter((l) => !(Array.isArray(l) && (l[0] === 'choice' || (l[0] === cid && /^Hold on/.test(String(l[1])))))));
  const f0 = o.fx; o.fx = (r) => { if (f0) f0(r); blockTrust(1); stat('mastOpt'); }; return ch; }
function waysChoice(c, cid, qs) { S.ways = S.ways || {}; c._argP = BLD.argue(Math.max(.08, .32 - .05 * wayLvl('enforce'))); /* the odds you see are the odds you get (rec 34) */ const use = (k) => { S.ways[k] = (S.ways[k] || 0) + 1; c.way = k; saveS(); const n = S.ways[k], lv = wayLvl(k); if (n > 1 && wayLvl(k) > Math.min(5, 1 + Math.floor(Math.sqrt((n - 1) / 2)))) setTimeout(() => { banner(WAY3[k].icon, WAY3[k].name + ' \u00b7 Level ' + lv, 'You get better at what you actually do.'); if (S.sound) music.sting('done'); PREM.buzz('ok'); const pt = VAR.partner(); if (pt) setTimeout(() => radio(ptnName(pt), CV.pt(pt.k, 'level')), 1600); }, 600); }; // a level-up lands in the moment: banner, sound, a buzz and a word from your partner
  const R = c.rules || {};
  if (R.block >= 7 && !c.witness) { const q = qs[0]; if (q && !q.multi && q.opts && q.opts.length > 2) { const w = q.opts.findIndex((o, i) => i !== q.c); if (w >= 0) { q.opts.splice(w, 1); if (w < q.c) q.c--; c.witness = 1; } } } /* the neighbor who saw it narrows the first question */
  const rulesFx = (k) => { if (!R.intent) return; const right = INTENT[R.intent].best === k; c.readRight = right; if (right) { blockTrust(1); setTimeout(() => toast('Right read: ' + (R.intent === 'lying' ? 'watching first caught the story not adding up.' : R.intent === 'calm' ? 'they wanted it handled, and you handled it.' : 'they needed someone to slow down and listen.')), 900); }
      if (k === 'enforce' && R.crowd === 'crowd' && R.partner !== 'good') blockTrust(-1); /* a partner who trusts you holds the crowd */ if (k === 'talk' && (R.weather === 'rain' || R.weather === 'storm')) clock += 2; if (R.partner === 'good' && right) blockTrust(1); };
  const best = BLD.read(R.intent), opt = (k, reply, fx) => ({ read: best === k, t: WAY3[k].icon + ' ' + CV.wayAct(k), lv: wayLvl(k), wayName: WAY3[k].name, /* what you'd do, in plain words; the way and its level sit in a quiet badge (owner's call, 2026-11-29) */ eff: k === 'talk' ? 'quiet' : k === 'observe' ? 'observe' : 'direct', reply: CV.way(k, c, cid, reply.slice(0, 1)).concat(reply.slice(1), R.partner === 'short' && k === 'enforce' ? [[VAR.partner().id, CV.pt(VAR.partner().k, 'short')]] : R.partner === 'good' && k === 'enforce' && R.crowd === 'crowd' ? [[VAR.partner().id, CV.pt(VAR.partner().k, 'crowd')]] : R.partner === 'good' && R.intent && INTENT[R.intent].best === k ? [[VAR.partner().id, CV.pt(VAR.partner().k, 'read')]] : []), fx: () => { use(k); rulesFx(k); fx && fx(); if (k === 'enforce') clock += BLD.bookTime(); BLD.afterWay(c); } });
  return ['choice', [
    opt('talk', [['narr', 'You take your time. Names first, then what happened, in their words.']], () => { clock += 3; blockTrust(wayLvl('talk') >= 3 ? 2 : 1); }),
    opt('observe', [['narr', 'You stand back for a minute and take it all in: hands, exits, the car, who keeps looking where.']], () => { clock += 2; const q = qs[0]; if (q && !q.multi && q.opts && q.opts.length > 2) { const drop = R.weather === 'fog' ? 1 : (wayLvl('observe') >= 4 && q.opts.length > 3) ? 2 : 1; for (let k = 0; k < drop; k++) { const w = q.opts.findIndex((o, i) => i !== q.c); if (w < 0) break; q.opts.splice(w, 1); if (w < q.c) q.c--; } q.observed = true; } }),
    opt('enforce', [['narr', 'You go straight to it: identify, explain the law, state what happens next.']].concat(Math.random() < c._argP ? [[cid, CV.argueBack(c)], ['choice', [
      { t: 'Lower your voice and explain why you\'re here', eff2: 'calm', say: [CV.say('argue', 'calm', c)], reply: [[cid, rnd(['...Okay. Go ahead.', '...Fine. Okay. Ask.', 'Okay. Sorry. Go ahead.'])]] }, { t: 'Repeat the order, louder', say: [CV.say('argue', 'loud', c)], reply: [[cid, 'Fine. Whatever you say.'], ['narr', 'It works, but nobody on the block will forget how it sounded.']], fx: () => blockTrust(-1) }].sort(() => Math.random() - .5), 'It\'s turning into an argument.']] : []), () => { blockTrust(-1); })
  ], 'How do you want to handle this?']; }
// calls with nobody to talk to: drills, checks on your own car, backing out of a dead end, a ride-along's question, a
// report. They skip everything built for a stranger (how you approach them, their lines, a case number to hand over)
const SOLO_RE = /drill|ride-along|back from the shop|reports a low tire|prisoner transport|smell on patrol|wheel shaking|load the van|wheels spinning|dead end|turnaround|dark road patrol|report due|backed into a post|fails to stop|pursuit|wrong-way|officer needs help|^inspect/i;
const soloCall = (c) => SOLO_RE.test(c.title || '');
function approachFor(c) { const les = c.les, a = APPROACH.filter((x) => x.les.indexOf(les) >= 0 && (!x.fit || x.fit(c))); /* each one has to fit the call: no wet streets at noon, no car to watch at a stockroom */ return a.length ? a[Math.floor(Math.random() * a.length)] : null; }
// consequences, some immediate and some later in the shift
function consequence(eff, c) {
  if (eff === 'loud' && c.les === 11) setTimeout(() => { const o = newObserve(); o.les = c.les; o.text = 'Fresh footprints leading away from the call you just cleared. Someone heard you coming'; observes.push(o); radio('Dispatch', 'Caller says someone ran out the back when the siren got close.'); }, 9000);
  if (eff === 'neighbors') { const n = newCitizen(); n.les = c.les; citizens.push(n); radio('Dispatch', 'The neighbor you spoke with wants to tell you something else. Look for them nearby.'); }
  if (eff === 'front') S.trust[W.did] = Math.max(0, (S.trust[W.did] == null ? 50 : S.trust[W.did]) - 2);
  if (eff === 'observe' && Math.random() < .5) setTimeout(() => queueLoot('Spotted while you watched: dropped by the subject', 1, 'c'), 1200);
}
const APPROACH_BONUS = { quiet: 1.25, smart: 1.2, neighbors: 1.1, observe: 1.2, loud: .9, front: .85, direct: 1, contact: .95 };
// ---------- every interaction is a scene with choices ----------
// a speaker can carry the exact look they have in the street, so the dialogue portrait is the same person you walked up to
const PLOOK = {};
const sayAs = (id, o) => { TEMP[id] = { name: o.name, icon: o.icon || '💬', role: o.role || '' }; if (o.look) PLOOK[id] = o.look; else delete PLOOK[id]; return id; };
// who calls depends on where the call is: residents at homes, staff at businesses, workers at the yards
// the person you meet inside a place, when they aren't a named regular
const STAFF_WHO = { houses: ['Homeowner', '🏡'], apartments: ['Building manager', '🔧'], church: ['Church volunteer', '⛪'], school: ['Front office', '🏫'], hq: ['Desk sergeant', '🗂️'], substation: ['Duty officer', '🚓'], dispatch: ['Dispatcher', '🎧'], records: ['Records clerk', '📁'], bank: ['Teller', '💵'], diner: ['Waitress', '☕'], store: ['Store clerk', '🧾'], gas: ['Night clerk', '🧾'], pawn: ['Pawn clerk', '💍'], motel: ['Front desk', '🛎️'], autoshop: ['Mechanic', '🔧'], firestation: ['Firefighter', '🧑‍🚒'], warehouse: ['Shift supervisor', '📦'], storage: ['Rental clerk', '🔐'], courthouse: ['Court clerk', '🗂️'], jail: ['Booking deputy', '🧾'], office: ['Receptionist', '📞'] };
const CALLER_BY = {
  houses: [['Homeowner', '🏡'], ['Neighbor', '🏠'], ['Resident', '🚪']], apartments: [['Tenant', '🧑'], ['Neighbor', '🏠'], ['Building manager', '🔧']],
  shop: [['Store owner', '🛒'], ['Store clerk', '🧾'], ['Customer', '🛍️']], pharmacy: [['Pharmacist', '💊'], ['Store clerk', '🧾']], mall: [['Store manager', '🛍️'], ['Mall security', '🛡️'], ['Shopper', '👜']],
  gas: [['Night clerk', '🧾'], ['Customer', '⛽']], diner: [['Manager', '🍳'], ['Waitress', '☕'], ['Customer', '🍽️']], cafe: [['Barista', '☕'], ['Customer', '💻']], pizza: [['Owner', '🍕'], ['Delivery driver', '🛵']],
  barber: [['Barber', '✂️'], ['Customer', '💈']], nails: [['Salon owner', '💅'], ['Customer', '💁']], books: [['Bookseller', '📖']], laundromat: [['Attendant', '🧺'], ['Customer', '🧦']], carwash: [['Car wash attendant', '🫧']],
  autoshop: [['Service manager', '📋'], ['Mechanic', '🔧']], pawn: [['Pawn clerk', '💍']], bank: [['Bank manager', '💵'], ['Teller', '🧾']], motel: [['Night manager', '🛎️'], ['Guest', '🧳']], bait: [['Bait shop clerk', '🎣']],
  truckstop: [['Truck stop manager', '🍳'], ['Trucker', '🚚']], warehouse: [['Shift supervisor', '📦'], ['Security guard', '🔦'], ['Dock worker', '🚛']], lumber: [['Yard foreman', '🪵'], ['Security guard', '🔦']],
  storage: [['Rental clerk', '🔐'], ['Unit renter', '📦']], scrapyard: [['Scale operator', '⚖️'], ['Yard worker', '🦺']], railyard: [['Rail worker', '🚂'], ['Rail security', '🔦']],
  school: [['Principal', '🏫'], ['Teacher', '🍎'], ['School resource officer', '🛡️']], church: [['Pastor', '⛪'], ['Volunteer', '🥫']], center: [['Program director', '📣'], ['Youth coach', '🏀']],
  park: [['Park ranger', '🌲'], ['Witness', '👀'], ['Jogger', '🏃']], plaza: [['Witness', '👀'], ['Vendor', '🌭']], stadium: [['Stadium security', '🛡️'], ['Usher', '🎟️']], marina: [['Dock hand', '⚓'], ['Boat owner', '🛥️']],
  parking: [['Lot attendant', '🅿️'], ['Car owner', '🚗'], ['Witness', '👀']], lot: [['Property owner', '📋'], ['Witness', '👀']], library: [['Librarian', '📚']], transit: [['Station agent', '🎟️'], ['Bus driver', '🚌']],
  clinic: [['Nurse', '🩺'], ['Front desk', '📋']], gym: [['Gym owner', '🥊']], tower: [['Building security', '🛡️'], ['Office manager', '🏢']], office: [['Receptionist', '📞'], ['Office manager', '💼']],
  courthouse: [['Court deputy', '🛡️'], ['Clerk', '🗂️']], records: [['Records clerk', '📁']], bonds: [['Bail agent', '📄']], defender: [['Investigator', '🔎']], farm: [['Farmer', '🌾']], woods: [['Hiker', '🥾'], ['Neighbor', '🏠']],
  firestation: [['Fire captain', '🧑‍🚒']], jail: [['Booking deputy', '🧾']], sallyport: [['Transport deputy', '🚐']],
  garage: [['Garage attendant', '🅿️'], ['Car owner', '🚗']], radio: [['Radio technician', '📡']], dispatch: [['Dispatcher', '🎧']], hq: [['Desk sergeant', '🗂️']], substation: [['Duty officer', '🚓']],
  street: [['Caller', '📞'], ['Witness', '👀'], ['Passerby', '🚶'], ['Driver', '🚗']]
};
const CALLER = CALLER_BY.street, callerFor = (c) => rnd(CALLER_BY[c.kind] || ((LANDMARKS[c.kind] || {}).name ? [['Manager', '📋'], ['Employee', '🧾']] : CALLER));
function sceneEnd(kind, x, y) { stat('scenes'); }
let factReady = null;
function factWatch() {
  if (inside || ATTRACT) return; const m = L.districtMastery(S, W.did);
  if (S.newFact) { ACAD.weekAdd('f', S.newFact); FLOATS.push({ x: P.x, y: P.y, t: performance.now() + 200, text: 'FACT ✓' + (S.newFact > 1 ? ' ×' + S.newFact : ''), sub: m.facts.done + ' / ' + m.facts.total + ' in ' + W.D.name }); S.newFact = 0; saveS(); hud(); }
  if (factReady === null) factReady = m.ready; else if (m.ready && !factReady) { factReady = true; banner('🚨', 'District Final Call unlocked', 'Every fact in ' + W.D.name + ' is complete. Open the City map to take it.'); music.sting('done'); } else factReady = m.ready;
}
// regulars: a conversation with real options, not a menu
// a regular's coffee order (interaction recs 24 and 94, Stardew's gifts): at the third friendly talk a regular tells you
// how they take it; after that, every few shifts, you can bring one. They notice you remembered. Loop: the city
// remembers. Reads friendship and cash; feeds trust and the regulars' lines.
const COFFEES = ['large black coffee, no room', 'small decaf with two sugars', 'oat milk latte, extra hot', 'cafe con leche, sweet', 'iced coffee, even in winter', 'green tea, plain'];
function coffeeTalk(n, id, f) { S.coffee = S.coffee || {}; const k = (S.coffee[n.id] = S.coffee[n.id] || { talks: 0, order: null, last: -9 }); k.talks++;
  if (!k.order) { if (k.talks < 3) return false; k.order = COFFEES[hashStr(n.id) % COFFEES.length]; saveS(); dialogue([[id, rnd(['Can I tell you something completely useless? ', 'Since you keep coming by: ']) + 'my order is a ' + k.order + '. In case you\'re ever buying.'], ['@think', 'A ' + k.order + '. Remember that.']], () => { toast('☕ ' + n.name + ': ' + k.order + '. Noted.'); }); return true; }
  if (MEM.shiftNo - k.last < 3 || (S.cash || 0) < 4) return false; k.last = MEM.shiftNo;
  dialogue([[id, rnd(['Officer! Good to see you.', 'Hey, you.'])], ['choice', [{ t: 'Hand over a ' + k.order + ' ($4)', fx: () => { S.cash -= 4; trustSet(n.id, f + 1); stat('coffee'); PREM.buzz('ok'); }, reply: [[id, rnd(['You remembered. Nobody remembers.', 'Wait. Exactly how I like it? Okay, you\'re my favorite officer now.', 'Oh, you didn\'t have to. Thank you. Really.'])]] }, { t: 'Just saying hi today', reply: [[id, 'Hi yourself. Stay safe out there.']] }]]], () => {}); return true; }
// a regular's line from the book (word for word, W12 and W13): each regular has one fact they always say the same way.
// After you've heard it twice, one day they get one word wrong; catching it (tap the word, pick the right one) earns
// their respect. Hearing the same words in the same voice ties the wording to a person. Reads the fact bank and the
// recall engine; feeds the regular's trust and the spaced review.
function caseQ() { if (S.cfg.recall === false || (/[?&]mock\b/.test(location.search) && !/[?&]recall\b/.test(location.search))) return null; const it = RC.match(3); if (!it) return null; return { id: 'CASE:' + it.fids.join(','), fid: null, les: 11, kind: 'rc', rc: it, stem: 'Match each case to its holding.', opts: ['', ''], c: 0, fact: 'Every holding, the way the court wrote it, is in Lesson 11.', pg: '' }; }
// shaky facts come back as calls (W23): a fact missed twice sits on rung 1; now and then dispatch sends a call in that
// fact's lesson and the fact leads the scene's questions, so review is a scene, not a quiz
// the report narrative (W21, W22): after the fill-in report, the sergeant reads one line of the narrative, a fact of
// this call's lesson in the book's terms, built from tiles. A wrong term sends the report back: a lower Narrative
// row in the debrief and a note from the sergeant. Precision is part of the job.
function narrative(c, done) { if (S.cfg.recall === false || (/[?&]mock\b/.test(location.search) && !/[?&]recall\b/.test(location.search))) { done([]); return; }
  const kn = L.factList([c.les]).filter((f) => (S.facts || {})[f.id]); if (!kn.length) { done([]); return; } const f = kn[Math.floor(Math.random() * kn.length)], q = L.factQ(f.id), it = RC.make(f, 'tiles'); if (!q || !it) { done([]); return; }
  runQuestions('<h2>\ud83d\udcdd The narrative</h2><p class="mSub">Your sergeant reads one line. Put the key words in the book\'s terms.</p>', [Object.assign(q, { rc: it, kind: 'rc' })], (res) => { closeModal(); stat(res.right ? 'narrOk' : 'narrBack');
    if (!res.right) setTimeout(() => radio('Sgt. Castillo', rnd(['Your narrative came back. One term was off. Fix it before court sees it.', 'Narrative\'s back on your desk. Wrong word in the second line. Words matter.', 'I sent your report back. Close isn\'t the book.', 'Fix the narrative. A defense attorney will find that word before I do.', 'Report\'s returned. One term. Look it up.'])), 1500);
    done([res.right ? ['\ud83d\udcdd', 'Narrative', 10, 10, 'In the book\'s words'] : ['\ud83d\udcdd', 'Narrative', 4, 10, 'Sent back: one term was off']]); }); }
// exam prep (W24, "night before the test"): the facts you've missed or haven't built yet come back three at a time in
// word-for-word formats, in saved rounds you can walk away from; each round ends with how many are left
function prepFacts() { if (!W) return []; const fm = S.fmiss || {}, rg = S.rung || {}, fd = S.fdue || {}, now = Date.now(); return L.factList(W.D.lessons).filter((f) => (S.facts || {})[f.id] && !(S.wfw || {})[f.id] && (fm[f.id] || rg[f.id] === 1 || (fd[f.id] && fd[f.id] <= now))); }
const prepCount = () => (S.cfg.recall === false ? 0 : prepFacts().length);
function examPrep() { const fs = prepFacts().sort(() => Math.random() - .5).slice(0, 3); if (!fs.length) { toast('Nothing shaky right now. Every fact you know is holding.'); return; } const qs = fs.map((f) => { const q = L.factQ(f.id), it = RC.make(f); return q && it ? Object.assign(q, { rc: it, kind: 'rc' }) : q; }).filter(Boolean);
  runQuestions('<h2>\ud83d\udcda Exam prep</h2><p class="mSub">Your shaky facts, three at a time. Walk away any time; the rest will wait.</p>', qs, (res) => { closeModal(); stat('prepRound'); if (res.right) award(res.right * 4, 'exam prep'); const left = prepFacts().length; setTimeout(() => toast(left ? '\ud83d\udcda ' + res.right + ' of ' + res.n + '. ' + left + ' shaky fact' + (left === 1 ? '' : 's') + ' left. Open the district board for another round.' : '\ud83d\udcda Nothing shaky left in this district. You\'re ready.'), 400); }); }
// the squad drill of the day (W18): everyone in a squad gets the same three items that day (seeded by the squad and
// the date); your score goes up on the squad board, so it plays as a race without anyone waiting on anyone
function squadDrill() { const sq = S.squad && S.squad.code; if (!sq) { toast('Join a squad to run the squad drill.'); return; } const day = Math.floor(Date.now() / 864e5), R0 = Math.random, rr = L.seedRand(sq + '|' + day); let qs = [];
  try { Math.random = rr; const all = L.allFacts().slice().sort(() => rr() - .5); for (const f of all) { if (qs.length >= 3) break; const q = L.factQ(f.id), it = RC.make(f, ['spot', 'tiles', 'pair'][qs.length]); if (q && it) qs.push(Object.assign(q, { rc: it, kind: 'rc' })); } } finally { Math.random = R0; }
  if (!qs.length) return; (S.sqDrill = S.sqDrill || {}); if (S.sqDrill.day === day) { toast('You already ran today\'s squad drill: ' + S.sqDrill.r + ' of 3.'); return; }
  runQuestions('<h2>\ud83e\udd1d Squad drill of the day</h2><p class="mSub">Same three for everyone in your squad today. Your score goes on the squad board.</p>', qs, (res) => { closeModal(); S.sqDrill = { day, r: res.right }; saveS(); stat('sqDrill'); if (res.right) award(res.right * 5, 'squad drill');
    try { CASE.share({ id: 'duel' + day + (myUid || '').slice(0, 8), text: (S.cs || 'Cadet') + ' went ' + res.right + ' of 3 on today\'s squad drill.', kind: 'Squad drill', src: 'day ' + day }); } catch (e) {} }); }
function prepOffer() { if (S.cfg.recall === false || !W || drillMock()) return; const n = prepCount(); if (n >= 5) ackChip('Exam prep: ' + n + ' shaky facts', () => { if (!call && !scene) examPrep(); }); else if (S.squad && S.squad.code && (S.sqDrill || {}).day !== Math.floor(Date.now() / 864e5)) ackChip('Squad drill of the day', () => { if (!call && !scene) squadDrill(); }); }
// numbers you set in play (W8): the following gap is a dial you set on the way to a call or in bad weather. The book's
// number depends on the conditions (three seconds in good conditions at the posted speed; six in bad weather, fog,
// smoke, an emergency response or with other units). The right number shows as GAP on the HUD for the drive; a wrong
// one plays as a close call on the street: brakes, a jolt and your partner's word on it.
let GAPSH = -1;
function gapOffer(c) { if (S.cfg.recall === false || !W || drillMock() || GAPSH === MEM.shiftNo || Math.random() > .5) return; const bad = !!(FX.fog || FX.rain || FX.storm), resp = c && c.prio <= 2; if (!bad && !resp) return; GAPSH = MEM.shiftNo; setTimeout(() => ackChip('Set your following gap', () => gapDial(bad, resp)), 1800); }
function gapDial(bad, resp) { const V = [2, 3, 4, 6], want = bad || resp ? 6 : 3, why = bad ? (FX.fog ? 'Fog on the road.' : 'Wet road, bad weather.') : resp ? 'You are responding to a call with lights and siren.' : 'Good weather, posted speed.';
  const fa = L.allFacts().find((f) => want === 6 ? /six-second rule also applies when driving faster/i.test(f.text) || /^In poor road conditions or bad weather use the six-second rule/i.test(f.text) : /three-second rule is meant for the posted speed limit/i.test(f.text));
  openModal('<h2>\u23f1\ufe0f Following gap</h2><p class="mSub">' + esc(why) + ' How many seconds behind the car ahead?</p><div class="gapDial"><b id="gapV">3</b><span>seconds</span><input type="range" id="gapR" min="0" max="3" step="1" value="1" aria-label="Following gap in seconds"><div class="gapTicks">' + V.map((v) => '<i>' + v + '</i>').join('') + '</div></div><div class="qFb" id="qFb"></div><div class="qAct"><button type="button" id="gapSet">Set it</button></div>');
  const r = $('gapR'), out = $('gapV'); r.oninput = () => { out.textContent = V[+r.value]; beep(500 + +r.value * 90, .03, 'triangle', .02); PREM.buzz('tap'); };
  $('gapSet').onclick = () => { const v = V[+r.value], ok = v === want; if (fa) L.record(S, { id: 'GAP:' + fa.id, fid: fa.id, les: fa.les }, ok); stat(ok ? 'gapOk' : 'gapMiss');
    $('qFb').innerHTML = '<div class="fb ' + (ok ? 'ok' : 'no') + '"><b>' + (ok ? want + ' seconds. Gap set.' : v + ' seconds is wrong here. The book says ' + want + '.') + '</b> ' + esc(fa ? fa.text : '') + '</div>';
    $('gapSet').textContent = 'Drive'; $('gapSet').onclick = () => { closeModal();
      if (ok) { award(6, 'following gap by the book'); S.gapSet = { v, sh: MEM.shiftNo }; beep(880, .07, 'triangle', .04); PREM.buzz('ok'); toast('\u23f1\ufe0f Gap set: ' + v + ' seconds.'); }
      else { beep(180, .25, 'sawtooth', .03); shake(7, .35); PREM.buzz('bad'); hitPause(140); const pt = VAR.partner(); setTimeout(() => toast(pt ? '\ud83d\udcac ' + pt.name.split(' ').pop() + ': "Easy! That was close. ' + want + ' seconds out here."' : '\u26a0\ufe0f Brake lights ahead. Too close. The book says ' + want + ' seconds here.'), 300); } }; }; }
function shakyFacts() { const fm = S.fmiss || {}, r = S.rung || {}; return L.factList(W.D.lessons).filter((f) => fm[f.id] && (r[f.id] || 1) <= 1); }
function shakyFirst(c, qs) { if (!c || !c.shaky) return qs; const q = L.factQ(c.shaky); if (!q) return qs; return [q].concat(qs.filter((x) => x.fid !== c.shaky)).slice(0, qs.length || 3); }
function bookFact(nid) { const fs = L.factList(W.D.lessons).filter((f) => f.text.length < 170 && RC.keys(f).length); return fs.length ? fs[hashStr(nid) % fs.length] : null; }
const BOOK_INTRO = ['Like I always say: ', 'You know what my old instructor drilled into us? ', 'Words to live by: ', 'I tell everybody this: ', 'Write this down, officer: '];
function bookLine(n, id, r, f) { if (S.cfg.recall === false || (/[?&]mock\b/.test(location.search) && !/[?&]recall\b/.test(location.search))) return false; const B = (S.bookL = S.bookL || {}), k = (B[n.id] = B[n.id] || { n: 0, caught: 0 }), fa = bookFact(n.id); if (!fa || Math.random() > (k.n < 2 ? .3 : .25)) return false;
  const intro = BOOK_INTRO[hashStr(n.id) % BOOK_INTRO.length], focus = { focus: [r.x, r.y], kicker: n.name.toUpperCase() };
  if (k.n < 2 || k.caught) { k.n++; saveS(); dialogue([[id, intro + fa.text], ['fx', () => { L.record(S, { id: 'BK:' + fa.id, fid: fa.id, les: fa.les }, true); }]], () => {}, focus); return true; }
  const it = RC.make(fa, 'spot'), q = L.factQ(fa.id); if (!it || !q) return false; k.n++;
  q.rc = it; q.kind = 'rc'; q.stem = 'That\'s not how they said it before.';
  dialogue([[id, intro + it.toks.join(' ')], ['@you', '(Wait. That\'s not how you said it last time.)'], ['q', q, id], ['fx', (res) => { if (res.right) { k.caught = 1; stat('bookCaught'); trustSet(n.id, f + 1); award(12, n.name + ': you were listening'); toast('\ud83d\udcac ' + n.name + ': "' + rnd(['Ha. You were actually listening.', 'Huh. You\'re right. That\'s how it goes.', 'Okay, okay. Somebody pays attention.', 'Well, look at that. You caught me.', 'Right. That\'s the one. Good ear.']) + '"'); } saveS(); }]], () => {}, focus); return true; }
function npcTalk(r) { LTYPE = null;
  if (r.n.las && LAS.talk(r)) return; // Lassiter's own scene
  const n = r.n, f = S.npc[n.id] || 0, first = !talkedNow[n.id]; talkedNow[n.id] = talkedNow[n.id] || 1;
  const lk0 = n.look || {}, look = n.cat ? { cat: true } : Object.assign({ kit: costume(n.id, n.kit || npcKit(lk0)), hair: n.hair || lk0.hair, skin: n.skin || lk0.skin, glasses: !!(n.glasses || lk0.glasses), ph: r.ph }, appearOpts(n.id));
  const id = NPCS.find((x) => x.id === n.id) ? n.id : sayAs('reg_' + n.id, { name: n.name, icon: n.icon, role: n.role, look }); PLOOK[id] = look;
  { const lt = !n.cat && LD.regTalk(n.id, id, n.name); if (lt) { if (first) award(2, 'small talk'); dialogue(lt, () => {}, { focus: [r.x, r.y], kicker: n.name.toUpperCase() }); return; } } // a day in their life, told once
  if (!n.cat && f >= 3 && first && coffeeTalk(n, id, f)) return; /* rec 24 */
  if (!n.cat && first && bookLine(n, id, r, f)) return; /* the regular's own line from the book, and the day they get it wrong (W12, W13) */
  const tier = f >= 6 ? 'best friends' : f >= 3 ? 'friends' : f >= 1 ? 'knows your name' : 'stranger';
  let mem = (TALE_MEMORY[n.id] || []).filter(([w]) => w.slice(0, 4) === 'arc:' ? ((S.arcs || {})[w.slice(4)] || 0) >= 5 : w.slice(0, 5) === 'side:' ? sideClosed(sideQ(w.slice(5)) || {}) : w.slice(0, 5) === 'main:' ? (S.story[+w.slice(5)] || 0) >= CHAPTERS[+w.slice(5)].steps.length : !!S.flags[w.slice(5)]), line = mem.length && (first || Math.random() < .4) ? mem[(S.calls || 0) % mem.length][1] : n.temper && TEMPERS[n.temper] && Math.random() < .5 ? rnd(TEMPERS[n.temper].hi) : n.lines[(f + (S.calls || 0)) % n.lines.length], helped = talkedNow[n.id] === 2;
  { S.memSaid = S.memSaid || {}; const fr = mem.find(([w]) => w.slice(0, 5) === 'flag:' && !S.memSaid[n.id + '|' + w]); if (fr) { line = fr[1]; LTYPE = 'memory'; S.memSaid[n.id + '|' + fr[0]] = 1; if (S.sound && music.sting) setTimeout(() => music.sting('payoff'), 400); callbackFlash((S.flagWhy || {})[fr[0].slice(5)]); } } // something you did together that they haven't brought up yet comes first
  // the regulars open up as the friendship grows: each step of trust unlocks one more honest line, the last is what they don't tell people
  const H4 = HEART[n.id], htier = HEART_TIER(f); let heartNew = -1; S.heart = S.heart || {};
  if (H4) { const seen = S.heart[n.id] == null ? -1 : S.heart[n.id]; if (htier > seen) { heartNew = htier; line = H4[htier]; LTYPE = htier === 3 ? 'heart' : null; } else if (!(mem.length && first) && Math.random() < .55) { const hi = Math.floor(Math.random() * (htier + 1)); line = H4[hi]; LTYPE = hi === 3 ? 'heart' : null; } /* only the honest last line gets the answers to something honest */ }
  // regulars who stay fresh (Step F): small talk that reacts to now (weather, hour, your last call, a new stripe, your style), never repeated within a week
  if (heartNew < 0 && !n.cat && !(mem.length && first) && Math.random() < .6) { const lc = (S.clog || [])[(S.clog || []).length - 1], pt = VAR.partner();
    const TW = (TALK[n.id] || {}).wx, fl = pickFresh(S, n.id, { storm: !!FX.storm, rain: !!FX.rain, fog: !!FX.fog, cold: !!FX.cold, hour: hourNow(), lastWhere: lc && lc[1] === MEM.shiftNo && lc[3] ? lc[3] : null, rankLvl: rankLvl(), rankName: L.rankOf(S.xp).name, style: BLD.style(), unit: S.unit, partner: pt && pt.p && pt.p.name ? pt.p.name.replace(/^(Ofc\.|Sgt\.) /, '').split(' ').pop() : null, season: CITY && CITY.season, tone: (() => { const T = S.tone || {}, k = Object.keys(T).sort((a, b) => T[b] - T[a])[0]; return k && T[k] >= 8 ? k : null; })() }, Date.now(), TW ? { 'wx-rain': tv(n.id, 'wx', 0), 'wx-storm': tv(n.id, 'wx', 0), 'wx-cold': tv(n.id, 'wx', 1), 't-late': tv(n.id, 'wx', 2) } : null); if (fl) { line = fl; LTYPE = heardKind(LAST_FRESH); } }
  { const ow = first && !n.cat ? TOP.owed(n.id) : null; if (ow) { ow.raised = 1; LTYPE = 'promise'; line = 'You said, "' + ow.t.replace(/^\S+\s+(?=[A-Z"])/, '').replace(/^"|"$/g, '').replace(/\.$/, '') + '." I remember. Did you?'; stat('promiseRaised'); } } /* the people you promised bring it up (D19) */
  { const sd = (S.saidTo || {})[n.id]; if (first && !n.cat && sd && !sd.q && MEM.shiftNo > sd.sh && !/I remember. Did you/.test(line)) { sd.q = 1; LTYPE = 'quote'; line = 'You told me, "' + sd.t.replace(/^\S+\s+(?=[A-Z])/, '').replace(/\.$/, '') + '." I\'ve been thinking about that.'; stat('quoted'); } /* they repeat your words (dialogue rec D20) */
    else if (first && !n.cat && !/I remember. Did you/.test(line) && S.lastShift && S.lastShift.sh === MEM.shiftNo - 1 && !(S.lsSaid || {})[n.id] && Math.random() < .5) { (S.lsSaid = S.lsSaid || {})[n.id] = 1; const ls = S.lastShift; LTYPE = 'gossip'; line = ls.did === 'footCatch' ? 'Heard you chased somebody down the alleys last night. On foot! You okay?' : ls.did === 'flaresGood' || ls.did === 'trafficGood' ? 'Somebody said you were out in the road last shift keeping people safe. Good.' : ls.grade === 'D' ? 'Rough one last time, huh? It shows. You\'re still here, though.' : /[SA]/.test(ls.grade) ? 'People are talking about your last shift. In a good way, for once.' : line; } } /* they react to your last shift (D21) */
  if (first) award(2, 'small talk');
  const help = () => { const les = W.D.lessons.indexOf(n.help) >= 0 ? n.help : rnd(W.D.lessons), q = L.pickFacts(S, [les], 1)[0];
    return [[id, n.cat ? '(The cat stares at you, waiting for the correct answer.)' : (TALK[n.id] ? tv(n.id, 'help') : rnd(['Actually, yeah. My nephew asked me this and I didn\'t know. Help me out.', 'You\'d know. Settle an argument I\'m having with my neighbor.', 'Can I ask you a work question? It\'s been bugging me all week.', 'Okay. My cousin swears about this. Is he right?']))], ['q', q, id],
      ['fx', (res) => { talkedNow[n.id] = 2; if (res.right) { ord('regular'); stat('helped'); const nf = trustSet(n.id, f + 1); saveS(); award(Math.round(15 * rapMult() * (1 + gp('rpCit') / 100)), n.name + ' remembers that'); if (nf === 3 && f < 3) setTimeout(() => { banner(n.icon, n.name + ' is your friend now', 'They have something for you.'); queueLoot('A gift from ' + n.name, 1, 'u'); }, 600); else if (nf === 6 && f < 6) setTimeout(() => { banner(n.icon, 'Best friends with ' + n.name, 'They saved the good stuff for you.'); queueLoot('A gift from ' + n.name, 1, 'e'); }, 600); } else award(3, 'gave it a shot'); }]]; };
  const tip = () => { const sec = (W.secrets || []).filter((x) => !S.found[x.id]).sort((a, b) => Math.hypot(a.x - P.x, a.y - P.y) - Math.hypot(b.x - P.x, b.y - P.y))[0];
    if (f >= 1 && liarOf(n) && !(S.liarCaught || {})[n.id] && Math.random() < .5) { const sp = nearTile(W.walk, 14); return [[id, 'Oh, you want something real? Big doings over by ' + (nearestLotTo(sp[0], sp[1]) || 'the corner') + '. Trust me.'], ['fx', () => { PINGS.push({ x: sp[0], y: sp[1], t: performance.now(), c: '#a855f7' }); S.liarBait = { id: n.id, name: n.name, x: sp[0], y: sp[1], sh: MEM.shiftNo }; stat('tips'); }]]; } /* some people shade the truth, and you learn who (D18) */
    const TT = (TALK[n.id] || {}).tip; const lot = nearestLotTo(sec ? sec.x : 0, sec ? sec.y : 0) || 'the old lot'; if (f >= 1 && sec) return [[id, TT ? tv(n.id, 'tip', 0).replace('{place}', lot) : 'Between you and me? People keep poking around near ' + (nearestLotTo(sec.x, sec.y) || 'the old lot') + '. Never found out why.'], ['fx', () => { PINGS.push({ x: sec.x, y: sec.y, t: performance.now(), c: '#a855f7' }); stat('tips'); }]].concat(TT ? [toneReply(n, id, 'tipLead', { place: lot, more: () => tv(n.id, 'tip', 1) })] : []);
    if (f >= 1) return [[id, TT ? tv(n.id, 'tip', 1) : 'Something felt off over that way, earlier. Might be nothing.'], ['fx', () => { const o = newObserve(); observes.push(o); o.seen = true; PINGS.push({ x: o.x, y: o.y, t: performance.now(), c: '#a855f7' }); stat('tips'); }]].concat(TT ? [toneReply(n, id, 'tipHunch', { more: () => tv(n.id, 'tip', 1) })] : []);
    return [[id, TT ? tv(n.id, 'tip', 2) : 'I don\'t really know you yet, cadet. Maybe next time.']]; };
  const V = VOICES[n.id] || TEMPERS[n.temper] || ANYONE, bye = { t: n.cat ? 'Back away slowly' : '"' + freshLine(FX.rain || FX.storm ? 'byeR' : 'byeT', ['Take care. I\'ll check on you later.', 'I\'ll let you get back to it.', FX.rain || FX.storm ? 'Good talking to you. Stay out of the rain.' : 'Good talking to you. See you next time.', 'I should keep moving. See you around.', 'Okay. You know where to find me.', 'Okay. I\'ve got to get back out there.', 'Alright. Back to it.']) + '"', bye: true, reply: [[id, n.cat ? '(The cat blinks once. You have been dismissed.)' : freshLine('bye_' + n.id, V.bye || ['Stay safe out there, cadet.', 'You too, officer. Well, almost-officer.', 'See you around.', 'Okay. Go on.', 'Go on, they need you more than I do.', 'Mind the potholes on Fifth.'])]] }; // each person says goodbye their own way
  const arc = OFF.arcOption(n);
  const ASKB = [['You eat yet?', [['"Not yet."', 'Go eat. I mean it.'], ['"Grabbed something."', 'Something. Okay. That\'s not food.']]], ['How\'s the academy treating you?', [['"Long days."', 'They get longer. Then they get shorter.'], ['"Good. Honestly."', 'Good. Hold on to that.']]], ['They got you on nights yet?', [['"Not yet."', 'Enjoy it while it lasts.'], ['"Sometimes."', 'Bring a jacket. And a snack.']]], ['You from around here?', [['"Not really."', 'Well. You are now.'], ['"Grew up close."', 'I can tell. You drive like it.']]], ['They treating you okay out there?', [['"Mostly."', 'Mostly is good. Mostly is most of it.'], ['"Ask me after tonight."', 'Ha. Fair.']]]];
  const askB = !n.cat && f >= 1 && Math.random() < .5 ? (() => { const A = TALK[n.id] && TALK[n.id].ask && (hashStr(n.id + MEM.shiftNo) % 3) ? TALK[n.id].ask[hashStr(n.id + 'q' + MEM.shiftNo) % TALK[n.id].ask.length] : ASKB[hashStr(n.id + MEM.shiftNo) % ASKB.length]; /* mostly their own question, sometimes a common one */ return [[id, A[0]], ['choice', A[1].map(([t, r]) => ({ t, reply: [[id, r]] })), n.name.split(' ')[0] + ' asked you something.', { noQuiet: 1 }]]; })() : [];
  // a confession is asked for, not poured out on small talk (natural-speech rec 23): the deeper trust lines wait for "You okay?"
  const deep = heartNew >= 2 && !n.cat, heartFx = () => { if (heartNew >= 0) { S.heart[n.id] = heartNew; stat('heartLines'); if (heartNew === 3) { stat('confided'); setTimeout(() => banner(n.icon, n.name + ' trusts you', 'They told you something they don\'t tell people.'), 600); } saveS(); } };
  const TK = TALK[n.id] || null; /* each regular's own words for the everyday moments (owner's call, 2026-11-30: everybody talks differently) */
  const deepR = deep ? [[id, TK ? tv(n.id, 'deflect') : rnd(['Fine. You know. Fine.', 'It\'s going. It\'s a day.', 'Oh, you know.'])], ['narr', rnd(['(They start to say something, then look at the street instead.)', '(They straighten something that was already straight.)', '(They go quiet a second too long.)'])], ['choice', [{ t: '"You okay?"', fx: heartFx, reply: [[id, line]] }, { t: '"I\'ll let you be. I\'ll come back."', reply: [[id, 'Yeah. Okay. Thanks.']] }], (n.name || '').split(' ')[0] + ' went quiet.', { noQuiet: 1 }]] : null;
  const topics = [{ k: 'chat', t: n.cat ? 'Crouch down and say hello' : '"How\'s it going today?"', reply: deep ? deepR : [[id, line]].concat(LTYPE && HEARD[LTYPE] ? [heardChoice(n, id, LTYPE)] : askB), fx: () => { if (deep) return; if (heartNew >= 0) { S.heart[n.id] = heartNew; stat('heartLines'); if (heartNew === 3) { stat('confided'); setTimeout(() => banner(n.icon, n.name + ' trusts you', n.cat ? 'Hattie says this has never happened.' : 'They told you something they don\'t tell people.'), 600); } saveS(); } if (f < 1 && !n.cat && Math.random() < .5) { S.npc[n.id] = Math.max(S.npc[n.id] || 0, 1); saveS(); } } }];
  if (arc) topics.unshift(Object.assign({ k: 'arc' }, arc));
  if (!helped) topics.push({ k: 'help', t: n.cat ? 'Offer an answer to the silent question' : '"Anything I can help you with?"', reply: help() });
  if (!n.cat) topics.push({ k: 'tip', t: '"Seen anything unusual around here?"', reply: tip() });
  if (!n.cat) { const tpo = TOP.option(n.id, n.name); if (tpo) topics.push(tpo); } /* topic chips (D12) */
  if (!n.cat) { const lv = LOVES[hashStr(n.id + 'lv') % LOVES.length], bday = (hashStr(n.id + 'bd') % 19) + 1, today = CAL.day ? CAL.day() : -1; S.lvSh = S.lvSh || {}; /* what each regular cares about, and their birthday (D22) */
    // a birthday is something you find out before you can mention it (owner's report, 2026-11-30: wishing a happy birthday
    // to someone you just met, with no way of knowing). A regular who knows you mentions it a few days ahead; on the day,
    // if they told you, you can bring it up; if they didn't, they let it slip themselves and you answer that
    const bk = n.id + ':' + S.cohort, bdKnown = !!(S.bdKnow || {})[bk], bdDone = !!(S.bdSaid || {})[bk], wish = () => { (S.bdSaid = S.bdSaid || {})[bk] = 1; trustSet(n.id, (S.npc[n.id] || 0) + 1); award(20, n.name.split(' ')[0] + '\'s birthday'); stat('birthdays'); };
    const chat = topics.find((t) => t.k === 'chat');
    if (f >= 1 && !deep && chat && !bdKnown && today > 0 && bday - today >= 1 && bday - today <= 3) { const dl = bday - today; const when = dl === 1 ? 'tomorrow' : 'in ' + dl + ' days'; chat.reply = chat.reply.concat([[id, TK && TK.bday ? tv(n.id, 'bday', 0).replace('{when}', when).replace(/^./, (c) => c.toUpperCase()).replace(/([?.!] )([a-z])/g, (m, p1, p2) => p1 + p2.toUpperCase()) : rnd([(dl === 1 ? 'Tomorrow' : 'In ' + dl + ' days') + '\'s my birthday, by the way. Not that I\'m counting.', 'My birthday\'s ' + when + '. Don\'t make it a thing.'])]].concat(TK ? [toneReply(n, id, 'bdayAhead', { more: () => tv(n.id, 'bday', 3) })] : [])); const fx0 = chat.fx; chat.fx = () => { (S.bdKnow = S.bdKnow || {})[bk] = 1; if (fx0) fx0(); }; }
    if (today === bday && !bdDone && bdKnown) topics.unshift({ k: 'bday', t: '🎈 "Happy birthday. You said it was today."', fx: wish, reply: [[id, TK && TK.bday ? tv(n.id, 'bday', 2) : 'You remembered? ...Okay. Okay, come here. Thank you.']] });
    else if (today === bday && !bdDone && f >= 1 && !deep && chat) chat.reply = chat.reply.concat([[id, TK && TK.bday ? tv(n.id, 'bday', 1) : rnd(['It\'s my birthday, actually. Don\'t tell anybody.', 'Today\'s my birthday. I\'m not saying which one.'])], ['choice', [{ t: '"Happy birthday."', fx: wish, reply: [[id, TK && TK.bday ? tv(n.id, 'bday', 2) : rnd(['Thank you. That\'s nice of you.', 'Ha. Thanks, officer.'])]] }, { t: '"Doing anything for it?"', fx: wish, reply: [[id, TK && TK.bday ? tv(n.id, 'bday', 3) : rnd(['Cake later. That\'s the whole plan.', 'Nope. And that\'s how I like it.'])]] }], (n.name || '').split(' ')[0] + '\'s birthday.', { noQuiet: 1 }]]);
    else if (f >= 1 && lv[3] && !(S.lvKnow || {})[n.id] && !deep && chat && today !== bday && !(bday - today >= 1 && bday - today <= 3)) { chat.reply = chat.reply.concat([[id, lv[3]]]); const fx1 = chat.fx; chat.fx = () => { (S.lvKnow = S.lvKnow || {})[n.id] = 1; if (fx1) fx1(); }; } /* you only ask about the grandkids once you know there are grandkids */
    else if (f >= 1 && (!lv[3] || (S.lvKnow || {})[n.id])) topics.push({ k: 'love', t: lv[2], fx: () => { if (S.lvSh[n.id] !== MEM.shiftNo) { S.lvSh[n.id] = MEM.shiftNo; trustSet(n.id, (S.npc[n.id] || 0) + 1); stat('lovesAsked'); } }, reply: [[id, lv[1]]] }); }
  if (!n.cat) { const rough = (S.recentG || []).slice(-1)[0] === 'D' || (S.morale != null && S.morale < 35), likes = (hashStr(n.id) % 3) !== 0, sm = (good) => () => { if (good && S.smSh !== MEM.shiftNo + ':' + n.id) { S.smSh = MEM.shiftNo + ':' + n.id; trustSet(n.id, (S.npc[n.id] || 0) + 1); stat('smallTalkGood'); } else stat('smallTalkMiss'); }; /* small talk moves, read against the person (D26); a line you can't say right now (D5) */
    topics.push({ k: 'joke', t: FX.rain || FX.storm ? rnd(['"Nice day for ducks."', '"Supposed to clear up. Supposed to."']) : FX.cold ? rnd(['"Cold enough for you?"', '"Florida winter. All four hours of it."']) : rnd(['"Hot enough for you?"', '"At least the car has AC. Some days."']), locked: rough ? 'Too wound up after that last call to joke.' : null, fx: sm(likes), reply: [[id, TK && TK.joke ? tv(n.id, 'joke', likes ? 0 : 1) : likes ? rnd(['Ha! Okay, that was decent. For a cop.', '(laughs) Don\'t quit your day job, officer.']) : rnd(['…Was that a joke? Okay.', 'I\'m not really in a laughing mood, officer.'])]] }); }
  if (!n.cat) topics.push({ k: 'more', t: rnd(['"So what\'s your story?"', '"How long have you been around here?"', '"What\'s the neighborhood really like?"']), reply: TK ? [[id, rnd(V.a)], [id, tv(n.id, 'story')], toneReply(n, id, 'story', { more: () => tv(n.id, 'story') })] : [[id, rnd(V.a)], [id, TK && TK.story && Math.random() < .5 ? tv(n.id, 'story') : H4 && htier > 0 && Math.random() < .6 ? H4[Math.floor(Math.random() * htier)] : n.lines[(f + 1 + (S.calls || 0)) % n.lines.length]]] });
  if (TK && TK.today) { const hr = hourNow(), slot = hr < 11 ? 0 : hr < 17 ? 1 : 2; topics.push({ k: 'today', t: rnd(['"What are you up to?"', '"Busy today?"', '"Keeping busy?"']), reply: [[id, tv(n.id, 'today', slot % TK.today.length)], toneReply(n, id, 'today', { more: () => tv(n.id, 'today', slot % TK.today.length) })] }); } /* what they're doing right now, morning, afternoon or night */
  // the story they tell you is remembered, so later you can ask about it (convo.js know threads open only then)
  { const mo = topics.find((t) => t.k === 'more'); if (mo && TK && TK.story) { const st = [].concat(TK.story), told = mo.reply[1] && mo.reply[1][1], ix = st.indexOf(told); if (ix >= 0) { const fx0 = mo.fx; mo.fx = () => { const h = (S.heardSt = S.heardSt || {})[n.id] = S.heardSt[n.id] || []; if (h.indexOf(ix) < 0) h.push(ix); if (fx0) fx0(); }; } } }
  // call and response (owner's call, 2026-12-01): what you can see about them, and what they've told you before, open
  // their own conversations; each is an exchange where your choices answer what they just said. With those on offer the
  // everyday questions step back: the menu shows the threads, "how's it going", help and a tip, and one of the rest
  { const heard = ((S.heardSt || {})[n.id] || []), done = (S.thDone = S.thDone || {}), ths = n.cat ? [] : (THREADS[n.id] || []).filter((th) => (th.k !== 'know' || heard.indexOf(0) >= 0) && !(done[n.id + ':' + th.k] > MEM.shiftNo - 4)).sort((x, y) => (done[n.id + ':' + x.k] || -1) - (done[n.id + ':' + y.k] || -1) || (x.k === 'know' ? -1 : 0)).slice(0, 2); /* at most two on offer: the ones you've had longest ago (or never) first */
    if (ths.length) { const tt = ths.map((th) => ({ k: 'th_' + th.k, t: (th.k === 'know' ? '💭 ' : '👀 ') + '"' + th.o + '"', fx: () => { done[n.id + ':' + th.k] = MEM.shiftNo; stat('threads'); saveS(); }, reply: threadLines(n, id, th) }));
      const keep = new Set(['arc', 'bday', 'chat', 'help', 'tip']), rest = topics.filter((t) => !keep.has(t.k)), pick = rest.length ? rest[hashStr(n.id + MEM.shiftNo + (S.calls || 0)) % rest.length] : null;
      const kept = topics.filter((t) => keep.has(t.k) || t === pick); topics.length = 0; kept.forEach((t) => topics.push(t)); const ci = topics.findIndex((t) => t.k === 'chat'); topics.splice(ci >= 0 ? ci : topics.filter((t) => t.k === 'arc' || t.k === 'bday').length, 0, ...tt); } }
  // after each topic the talk keeps going: the menu comes back with what's left, until you say goodbye
  // people wrap a conversation up on their own, the way people do: strangers after a topic or two, friends talk longer
  const maxT = n.cat ? 2 : f >= 6 ? 4 : f >= 3 ? 3 : 2;
  const wrapUp = () => [[id, n.cat ? '(The cat stands, stretches, and walks off. That\'s the end of that.)' : (V.bye && Math.random() < .5 ? rnd(V.bye) : rnd(f >= 3 ? ['Oh, that\'s my phone. Sorry. Come back, okay?', 'Look at the time. Go on, they\'ll be looking for you.', 'Okay, get out of here. Be safe tonight.'] : ['Oh, somebody needs me inside. Sorry.', 'Anyway, I\'d better get back before somebody notices.', 'Okay. Don\'t let me keep you.']))]];
  const menu = (left, dep) => left.map((o) => Object.assign({}, o, { reply: o.reply.concat(left.length > 1 && dep < maxT ? [['choice', menu(left.filter((x) => x !== o), dep + 1).concat([bye]), rnd(f >= 3 ? ['What else?', 'Anything else on your mind?'] : ['Something else?', 'Was there something else?'])]] : wrapUp()) }));
  const opts = menu(topics, 1).concat([bye]);
  if ((S.liarCaught || {})[n.id]) opts.forEach((o) => { if (o.k === 'tip') o.t += '  (they shade the truth)'; });
  dialogue([[id, n.cat ? '(Exhibit A regards you from a sunny spot.)' : greetFor(n, f, !first)], ['choice', opts, (f > 0 ? '💛'.repeat(Math.min(6, f)) + '  ' : '') + n.name + ' · ' + tier.charAt(0).toUpperCase() + tier.slice(1), n.cat ? undefined : { stance: n.id }]], () => sceneEnd('npc'), { focus: [r.x || P.x, r.y || P.y], kicker: n.name.toUpperCase() + ' · ' + (n.role || '').toUpperCase() });
}
function nearestLotTo(x, y) { let best = null, bd = 1e9; (inside ? inside.O.W : W).lots.forEach((l) => { if (!l.name) return; const d = Math.hypot(l.door[0] - x, l.door[1] - y); if (d < bd) { bd = d; best = l.name; } }); return best; }
// calls: dispatch, arrival, your approach, the people on scene, then how you wrap it up
let SCENE_C = null; const LASTCT = []; // the call whose scene is playing: its caller answers in their own voice (callvoice.js)
function bwcArrive(c) { if (c.bwcOff != null) return; if (c.where && !c.ops && !c.pursuit) setTimeout(() => radio('Dispatch', rnd(['Copy, ' + S.cs + ', on scene.', 'Show you on scene, ' + S.cs + '.', S.cs + ', copy. Advise if you need another unit.'])), 1800); /* rec 70 */ S.eye = 3; eyeHud(); c.bwcOff = S.bwc ? 0 : 1; if (!S.bwc && c.x != null) setTimeout(() => { if (!S.bwc) { radio('Sgt. Castillo', 'Your camera\'s dark, cadet. Turn it on before contact.'); replay($('hBwc'), 'nag'); } }, 2500); }
function openCallScene(c) { bwcArrive(c); premArrive(c); radioReport(c); SH.arrive(c); try { sirenLook(true); } catch (e) {} /* bystanders stop and turn to watch (rec 178) */ CIN.callArrive(c, () => openCallSceneQ(c)); } // a note left here by another cadet shows as you arrive
// lines that only make sense at a home, or only at a business, are dropped where they don't fit the place: a caller
// at Big Earl's doesn't mention her porch, and a caller on her front step doesn't mention her register. Fx lines are
// wrapped so what they add is checked too. Choices keep every option; only their replies are checked.
const HOME_K = /^(houses|apartments|motel|farm)$/, OPEN_K = /^(street|parking|lot|park|woods|plaza)$/;
const HOME_W = /\b(my (house|home|porch|yard|driveway|apartment|front door|back door|kitchen|living room|bedroom|garage door|mailbox)|next door|my neighbou?rs?|the neighbou?r'?s|her porch|his porch|porch|backyard|front yard)\b/i;
const BIZ_W = /\b(my (store|shop|register|customers?|employees?|manager|business)|the register|behind the counter|my counter|our customers?)\b/i;
// a passive check (Disco Elysium): something you've already mastered from this call's lesson surfaces on its own as a
// thought, so what you learned shows up where it's useful. Only facts you've checked off; about half the time.
function passiveCheck(c) { if (Math.random() > .5) return null; const fs = L.factList([c.les]).filter((f) => (S.facts || {})[f.id]); if (!fs.length) return null; const f = fs[(Math.random() * fs.length) | 0];
  let t = String(f.text || '').split(/(?<=[.;:])\s/)[0].replace(/[;:]$/, '.'); if (t.length > 150) t = t.slice(0, t.lastIndexOf(' ', 146)) + '...'; if (!/[.!?]$/.test(t)) t += '.'; stat('passive');
  return ['fx', () => { toast('📓 ' + t); return [['@think', rnd(['You know this one.', 'You\'ve seen this before.', 'Same as in training.', 'Okay. You know how this goes.'])]]; }]; }
// the first call you clear each day pays double (League's first win of the day): a reason to come back tomorrow
function firstOfDay() { const d = new Date().toDateString(); if (S.firstDay === d) return 1; S.firstDay = d; S.firstBonusNow = 1; saveS(); return 2; }
function placeOK(t, kind) { if (typeof t !== 'string' || !kind || OPEN_K.test(kind)) return true; return HOME_K.test(kind) ? !BIZ_W.test(t) : !HOME_W.test(t); }
function placeFit(L, c) { const k = c.kind; if (!k || OPEN_K.test(k)) return L;
  for (let i = L.length - 1; i >= 0; i--) { const l = L[i]; if (!Array.isArray(l)) continue;
    if (l[0] === 'fx') { const f = l[1]; L[i] = ['fx', (res) => { const a = f(res); return Array.isArray(a) && a.length && Array.isArray(a[0]) ? placeFit(a, c) : a; }]; continue; }
    if (l[0] === 'choice') { (l[1] || []).forEach((o) => { if (Array.isArray(o.reply)) o.reply = o.reply.filter((r) => !Array.isArray(r) || placeOK(r[1], k)); }); continue; }
    if (l[0] !== 'q' && l[0] !== 'wait' && !placeOK(l[1], k)) L.splice(i, 1); }
  return L; }
function openCallSceneQ(c) { bwcArrive(c); premArrive(c);
  if (SCENE_C === c && $('dlg').classList.contains('on')) return; // already on this call: a second tap or a second arrival never starts the scene over
  if (net) net.status('call'); paused = true; beat('arrive');
  const n = 3, qs = shakyFirst(c, VAR.mixQs(c.les, L.pickFacts(S, [c.les], n, { near: [c.title, c.text, c.where].filter(Boolean).join(' ') }), true)), /* questions about this call first */ fast = clock - c.t0 < BLD.fastWin(), a = approachFor(c), cl = VAR.caller(c), rw = c.rep ? REPS.who(c.rep) : null, cid = sayAs('caller', rw || { name: cl[0], icon: cl[1], role: 'Caller · ' + c.where }), dsp = VAR.dispatcher(); c.cid = cid; SCENE_C = c; const solo = soloCall(c); c.solo = solo;
  // how you drive in comes first, then dispatch logs you on scene (it came after "you're on scene", and the reply was
  // always Velvet's, even in another district's channel)
  const aCh = a ? ['choice', (hasSk('tac2') ? a.opts.concat([{ t: 'Stage a block away and wait for a second unit', eff: 'quiet', reply: [['velvet', '(over the radio) Copy. Second unit is two minutes out. Hold at the corner.'], ['castillo', '(over the radio) Good. Nobody walks into a call alone if they don\'t have to.']] }]) : a.opts).map((o) => Object.assign({}, o, { reply: (o.reply || []).map((r) => { const t = Array.isArray(r[1]) ? rnd(r[1]) : r[1]; return [r[0] === 'velvet' ? dsp.id : r[0], t]; }) })), a.q] : null; /* each reply has a few wordings, so the same one isn't heard every call */
  const lines = [['narr', VAR.pick('arrive', ['You pull up at ' + c.where + '.', 'You roll up to ' + c.where + ' and park where you can see the door.', c.where + '. You leave the engine running a second and look.', 'You ease in at ' + c.where + '.', 'You get out at ' + c.where + '.']) + (c.swNotes && c.swNotes.length ? ' Before going in, you ' + c.swNotes.join(' and ') + '.' : '')]].concat(aCh ? [aCh] : [], [[dsp.id, '(over the radio) ' + VAR.pick('onScene', ['Copy, ' + S.cs + '. ', 'Copy. ', S.cs + ', copy. ', 'Copy, on scene. ']) + c.text]]);
  { const wl = HQ.waitLine(c); if (wl) lines.push([cid, wl]); } /* the caller mentions the wait (holding.js) */
  const cover = c.cover || (COVER && Date.now() - COVER.t < 180000 ? COVER.c : null); c.coop = cover;
  if (solo) c.open = null; if (c.open === 'assess') lines.push(['narr', 'You stop short and take in the whole scene first: exits, hands, who is watching.']); else if (c.open === 'id') lines.push(['narr', 'You ask for ID up front. The caller fumbles for a wallet, then hands it over.']); // what you chose on arrival happens first
  if (cover) lines.push(['castillo', '(over the radio) ' + cover + ' is right behind you on this one.'], ['choice', [
    { t: 'Tell dispatch you\'re both on scene', ok: 1, say: [CV.say('cover', 'ok', c)], reply: [['narr', 'Dispatch logs both units. Everybody knows where the two of you are.'], ['castillo', '(over the radio) Good. Stay in contact the whole time.']] },
    { t: 'Skip the radio, you can see each other', say: [CV.say('cover', 'skip', c)], reply: [['narr', 'The two of you go to work. Dispatch still shows ' + cover + ' en route.'], ['castillo', '(over the radio) Dispatch can\'t see you. Tell them who\'s on scene.']] },
    { t: 'Wave them off to the next call holding', say: [CV.say('cover', 'wave', c)], reply: [['narr', cover + ' pulls back out. You\'re on your own again.'], ['castillo', '(over the radio) They came to help. Use them, and tell dispatch they\'re there.']] }].sort(() => Math.random() - .5), 'Your backup just pulled in behind you.']);
  if (cover) { c.job = TG.jobFor(c.title, true); TG.jobLines(c.job, 'castillo').forEach((x) => lines.push(x)); } // two officers, two jobs (item 12)
  if (c.aiBk && c.aiBk.arrived && cover === c.aiBk.name) { lines.push(['narr', c.aiBk.name + ' ' + c.aiBk.job + '.']); c.bkRow = ['🤝', 'Backup', c.prio <= 2 ? 10 : 6, 10, 'Called ' + c.aiBk.name.replace(/ \(.*\)/, '') + ' and let them do their job']; }
  { const rv = EP.rivalCameo(); if (rv) lines.push(rv); const tr = NG.cameo(); if (tr) lines.push(tr); }
  if (!c.ops && !c.deesc) { c.rules = cityRules(c, HANDS.fits(c) || solo); if (c.cons) { lines.push(['narr', MEM.consLine(c.cons)]); const ci = MEM.consIntent(c.cons); if (ci && c.rules.intent && ci !== c.rules.intent) retell(c, ci); } if (c.rep) { const rl = REPS.lines(c.rep, cid); rl.lines.forEach((x) => lines.push(x)); if (rl.intent && c.rules.intent && rl.intent !== c.rules.intent) retell(c, rl.intent); } if (c.rules.line) lines.push(['narr', c.rules.line]); if (!solo) { VAR.callerLines(c, cid).forEach((x) => lines.push(x)); MEM.callerLine(c, cid).forEach((x) => lines.push(x)); c.greeted = 1; { const ct = callTalk(c, cid); if (ct) ct.forEach((x) => lines.push(x)); else { const ft = firstWords(c, cid); if (ft) lines.push(ft); } } { const it = c.rules.intent, hz = !/angry|lying|nervous/.test(it || '') && /\b(lights out|flood\w*|ladder|pothole|spill|debris|stalled|tree|power|outage|fog|wires|oil|hosing|rolled|spun out|smell)\b/i.test((c.title || '') + ' ' + (c.text || '')), th = passiveCheck(c) || CADET.think(hz ? 'hazard' : it || 'calm', .8, c); if (th) lines.push(th); } if (Array.isArray(c.premH) && c.premH.length && !c.mdtLine) { const ch0 = lines.find((l) => l[0] === 'choice' && Array.isArray(l[1])); if (ch0) { c.mdtLine = 1; const ph = c.premH[c.premH.length - 1]; ch0[1].push({ t: '"I see we\'ve been out here before. ' + String(ph[3] || 'A call').replace(/\.$/, '') + '."', fx: () => { stat('mdtLine'); blockTrust(1); }, reply: [['narr', '(That lands. They can tell you did your homework before you knocked.)']] }); } } /* MDT facts as lines (D27) */ if (S.doubt && !c.doubted && extraOK(c)) { c.doubted = 1; lines.splice(1, 0, ['@think', S.doubt === 'train' ? 'Same steps as always. You know them.' : 'Don\'t blow this one too.']); if (S.doubt === 'train') stat('trainCarried'); S.doubt = null; } /* the doubt, or the training, rides into the next call (D6) */ if (/fled on foot|ran off|took off running/i.test(c.title || '') && !c.foot && (!/[?&]mock\b/.test(location.search) || /[?&]foot\b/.test(location.search))) { c.foot = 1; /* test runs opt in with &foot (rec 80) */ lines.push(['narr', 'There. Gray hoodie, cutting into the alley. You go after him on foot.'], ['wait', (res, resume) => FOOT.open({ where: c.where, wet: !!(FX.rain || FX.storm), cs: S.cs }, (r) => { c.footR = r; VDIR.saw('foot'); firstLook('foot'); S.mudSh = MEM.shiftNo; /* the chase is on your uniform now (D8) */ if (r && r.ok && !c.footCuffed) { c.footCuffed = 1; return cuffGame((q) => { c.cuffQ = q; stat(q === 2 ? 'cuffsClean' : 'cuffsDone'); c.footRow = ['🏃', 'Foot pursuit', 6 + Math.min(4, Math.round(r.calls / r.cues * 4)), 10, 'Caught up, ' + r.calls + ' of ' + r.cues + ' call-outs' + (q === 2 ? ', cuffs double-locked' : '')]; resume(); }); } /* the chase ends in cuffs (balancing pass 6) */ if (r) { stat(r.ok ? 'footCatch' : 'footLost'); if (r.cuts) stat('footCuts', r.cuts); if (!r.ok) { const pd = [[1, 0], [0, 1], [-1, 0], [0, -1]][(Math.random() * 4) | 0]; const pe = PERIM.open({ x: c.x + pd[0] * 3, y: c.y + pd[1] * 3, dir: pd, where: c.where }, (p) => { c.perR = p; firstLook('perim'); if (p) { stat(p.ok ? 'perimeterGood' : 'perimeterSet'); c.perRow = ['🗺', 'Perimeter', Math.round(p.pct / 10), 10, p.pct + '% of the routes covered' + (p.ok ? '; he walked into unit two' : '')]; if (p.ok) { c.footR.ok = true; blockTrust(1); } } resume(); }); if (pe) { c.footRow = ['🏃', 'Foot pursuit', 2 + Math.min(4, Math.round(r.calls / r.cues * 4)), 10, 'Lost him, ' + r.calls + ' of ' + r.cues + ' call-outs']; return; } } c.footRow = ['🏃', 'Foot pursuit', (r.ok ? 6 : 2) + Math.min(4, Math.round(r.calls / r.cues * 4)), 10, (r.ok ? 'Caught up' : 'Lost him') + ', ' + r.calls + ' of ' + r.cues + ' call-outs' + (r.cuts ? ', ' + r.cuts + ' shortcut' + (r.cuts > 1 ? 's' : '') : '')]; } resume(); })], ['fx', () => [c.footR && c.footR.ok ? ['castillo', '(over the radio) Good foot work. And you kept us with you the whole way.'] : c.footR ? ['castillo', '(over the radio) We\'ve got the description out. Call your location every corner; that\'s what keeps you alive back there.'] : ['@think', 'Not worth a chase down a dark alley alone. Description goes out on the radio.']]]); } if (/lights? out|signal out/i.test(c.title || '') && !c.tdir && (!/[?&]mock\b/.test(location.search) || /[?&]tdir\b/.test(location.search))) { c.tdir = 1; /* test runs opt in with &tdir (rec 47) */ lines.push(['narr', 'The signal is dark and the box is a mess. You step into the middle with your whistle.'], ['wait', (res, resume) => TDIR.open({ where: c.where, demo: demoFirst('tdir') }, (r) => { c.tdirR = r; VDIR.saw('tdir'); firstLook('tdir'); if (r) { stat(r.res === 2 ? 'trafficGood' : 'trafficDone'); if (r.res === 2) blockTrust(1); else if (r.near > 1) blockTrust(-1); c.tdRow = ['🚦', 'Traffic direction', r.res * 5, 10, r.through + ' through, ' + r.near + ' near miss' + (r.near === 1 ? '' : 'es')]; } resume(); })], ['fx', () => [c.tdirR && c.tdirR.res === 2 ? ['castillo', '(over the radio) Good hands out there. That corner moved.'] : c.tdirR ? ['castillo', '(over the radio) Stop everyone before you switch. Every time.'] : ['@think', 'Somebody else can take the whistle.']]]); } if (/\b(crash|collision|wreck|fender|rear-?ended|spun out|rolled over|stalled)\b/i.test((c.title || '') + ' ' + (c.text || '')) && !c.flared && (!/[?&]mock\b/.test(location.search) || /[?&]flares\b/.test(location.search))) { c.flared = 1; /* test runs opt in with &flares */ lines.push(['narr', 'Traffic is still coming. First, light the approach.'], ['wait', (res, resume) => FLARES.open(Object.assign(c, { demo: demoFirst('flares') }), (q) => { c.flares = q; VDIR.saw('flares'); firstLook('flares'); if (q != null) { stat(q === 2 ? 'flaresGood' : 'flaresSet'); if (q === 2) blockTrust(1); if (q >= 1) LFL.leave(c.x, c.y, c.where); } resume(); })], ['fx', () => [c.flares === 2 ? ['castillo', '(over the radio) Good flare line. Now nobody else ends up in that wreck.'] : c.flares === 1 ? ['castillo', '(over the radio) They stopped. Barely. Farther back next time.'] : c.flares === 0 ? ['castillo', '(over the radio) Reset those flares farther back before you do anything else.'] : ['@think', 'Flares later. People first.']]]); } /* crash scene setup (rec 48) */ if (c.rules && c.rules.intent === 'angry' && !c.intr && Math.random() < .5 && extraOK(c)) { c.intr = 1; lines.push(['interrupt', { say: rnd(['The neighbor steps in, finger in his face. His hand balls into a fist.', 'Someone from the crowd shoves forward, shouting. The caller turns to meet him.', 'He grabs the other man\'s collar. The other man pulls back his arm.']), act: 'Step between them', ok: [['narr', 'You slide in between them, hands open and up. "Hey. Both of you. Look at me, not at each other."'], [cid, '...Fine. Fine. I\'m listening.']], miss: [['narr', 'The shove lands. Nobody falls, but now there are two complaints and a crowd.'], [cid, 'You saw that! You saw him!']], fx: (ok) => { if (ok) blockTrust(1); else c.shoved = 1; } }]); } /* interrupts (rec 11) */ if (c.t0 != null && clock - c.t0 > 25 && !c.ops && !c.deesc) { c.faded = 1; lines.push([cid, rnd(['It was a while ago now. Some of it\'s already fuzzy.', 'I\'ve gone over it so many times I\'m not sure what I saw anymore.', 'Sorry. It felt like forever. The details are slipping.'])]); } /* memory fades (rec 42) */ if (c.rules && c.rules.intent === 'nervous') lines.push(comfortChoice(c, cid, qs)); { const pc0 = extraOK(c, true) ? partnerCmd(c, cid, qs) : null; if (pc0) { lines.push(pc0); c.extras = (c.extras || 0) + 1; } } /* partner commands (rec 10) */ if (!c.ops && !c.deesc && Math.random() < .35 && extraOK(c, true)) { const dd = deduction(c); if (dd) lines.push(...dd); } else if (!c.ops && !c.deesc && Math.random() < .3 && (!/[?&]mock\b/.test(location.search) || /[?&]stmt\b/.test(location.search))) { const sm = statementLine(c, cid); if (sm) lines.push(sm); } /* small deductions (rec 41), tap the wrong words (rec 35) */ lines.push(oddsOpt(waysChoice(c, cid, qs), c)); /* the mastered-fact tag on 'by the book' is gone (owner's call, 2026-11-29): it interrupted the talk and rarely fit the call */ } } // they say hello, you size them up (in your head), then you choose how to handle them // the five city rules set the scene, then three ways through it
  { const pt1 = VAR.partner(); if (pt1 && !c.ops && !c.deesc && c.rules && c.rules.intent && PART.trust(pt1.k) >= 85 && PREAD[pt1.k]) { lines.push([pt1.id, PREAD[pt1.k][c.rules.intent]]); c.ptRead = 1; } } /* a partner who trusts you shares their read */
  if (/warrant|arrest/i.test(c.title)) arrestLines(c).forEach((x) => lines.push(x));
  if (!solo && !c.greeted) { VAR.callerLines(c, cid).forEach((x) => lines.push(x)); MEM.callerLine(c, cid).forEach((x) => lines.push(x)); const ct = callTalk(c, cid); if (ct) ct.forEach((x) => lines.push(x)); else { const ft = firstWords(c, cid); if (ft) lines.push(ft); } } { const ov = SUBJ.open(c.les); if (ov) lines.push(ov); } if (!c.rep && !solo) VAR.complication(c, cid).forEach((x) => lines.push(x)); { const mg = !solo && VAR.sceneMini(c); if (mg) lines.push(mg); }
  PREM.threadLines(c, 'velvet').forEach((x) => lines.push(x));
  const pt = VAR.partner(); if (INV.fits(c)) lines.push([cid, rnd(['They were gone before I even called. Please tell me you can find them.', 'I came back and it was just gone. Somebody had to see something.', 'It happened so fast. I don\'t even know what to tell you first.'])], ['wait', (res, resume) => INV.run(c, cid, res, () => resume())]); else if (HANDS.fits(c)) lines.push(['castillo', '(over the radio) Walk around it like you mean it. Tires, under the hood, under the car, inside, the trunk.'], ['wait', (res, resume) => HANDS.inspect(c, res, resume)]); else qs.forEach((q, k) => { /* this chapter's questions are about driving and the car, so your partner and your FTO ask them; the caller (a man yelling at his landlord, a store guard) never quizzes you on tire wear */ lines.push(['q', q, k % 2 && pt ? pt.id : 'castillo']); if (k === 0 && qs.length > 2 && !solo) lines.push(CV.dressMid(VAR.midChoice(c, cid, () => { const z = newCitizen(); z.les = c.les; citizens.push(z); }), c, cid)); });
  if (!c.rep && !c.cons) { const tl = COND.tempt(c, cid, NIGHT); const ci = tl.findIndex((x) => x[0] === 'choice'); if (ci >= 0) { const th = CADET.think('tempt', null, c); if (th) tl.splice(ci, 0, th); } tl.forEach((x) => lines.push(x)); } // now and then, the chance to do the wrong thing (conduct.js)
  lines.push(['fx', (res) => (c.inv && c.inv.out ? INV.ending(c, cid) : CV.ending(c, cid, res))]); // how it ended, then their last word
  lines.push(['fx', (res) => VAR.afterLines(c, res)]);
  lines.push(['fx', (res) => { const th = CADET.think(res.n && res.right / res.n < .6 ? 'rough' : 'good', .45, c); if (th) c.thought = 1; return th ? [th] : []; }]); // and what you think of how it went (said once: the wrap-up scene won't think it again)
  if (!solo && /theft|stolen|burglar|break|assault|fight|dispute|disturbance|shout|yell|threat|lockout|prowler|suspicious|package|wallet/i.test((c.title || '') + ' ' + (c.text || ''))) lines.push(['fx', () => (Math.random() < .6 ? [[cid, CV.askNext()]] : [])]); /* what happens now (rec 8) */
  if (!solo) { const wc = CV.dressWrap(VAR.wrapChoice(c, cid, () => { nextCall = Math.max(8, nextCall - 10); }), c, cid); if (c.x != null && c.vcn) wc[1].splice(2, 0, MEM.promiseOption(c, cid)); lines.push(wc); lines.push(['fx', () => CV.lastWord(c, cid)]); }
  placeFit(lines, c); // nobody talks about their porch at an auto shop (owner's call, 2026-11-28)
  c.talkSeq = lines; /* kept for an academy replay (D39) */
  { const fr = !c.ops && !c.favor && extraOK(c, true) ? NPCS.filter((n) => n.d === W.did && !n.cat && (S.npc || {})[n.id] >= 6) : []; if (fr.length && Math.random() < .4) { const n = fr[(Math.random() * fr.length) | 0]; c.favor = n.id; stat('favor'); const at = Math.max(1, lines.findIndex((l) => l[0] === 'choice')); lines.splice(at, 0, [n.id, '(on your work cell) It\'s ' + n.name.split(' ')[0] + '. I heard it\'s you on this one. ' + freshLine('favor', ['The man you want went toward the bus depot. I watched him go.', 'Whoever called it in, they\'re scared, not lying. I know the family.', 'There\'s a back way out of that lot. Watch the alley.', 'The car out front isn\'t theirs. It\'s been parked there since Tuesday.'])], ['@think', 'A friend on the block is worth a whole squad.']); } } /* a regular's rank unlocks a real favor on a hard call (dialogue rec D23, Persona 5) */
  if (!c.ops && !c.deesc && c.rules && c.rules.intent && !c.looked && extraOK(c) && (!/[?&]mock\b/.test(location.search) || /[?&]look\b/.test(location.search))) { const at = lines.findIndex((l) => l[0] === 'choice'); if (at > 0) { c.looked = 1; const LK = { nervous: ['Their hands are shaking', { t: '"Take a breath. You\'re not in trouble."', trust: 1, fx: () => stat('lookUsed') }], angry: ['Fists clenched at their sides', { t: '"I can see you\'re upset. Tell me what happened, start to finish."', trust: 1, fx: () => stat('lookUsed') }], lying: ['They keep glancing at the car', { t: '"Anything in the car I should know about?"', fx: () => stat('lookUsed') }], calm: ['They keep checking their watch', { t: '"I\'ll keep this quick."', fx: () => stat('lookUsed') }] }, hit = LK[c.rules.intent], NO = ['A coffee stain on one sleeve', 'Brand-new sneakers', 'A library book under one arm', 'A sticker on their phone case'];
    if (hit) { const ds = [hit].concat(NO.sort(() => Math.random() - .5).slice(0, 2).map((x) => [x, null])).sort(() => Math.random() - .5); lines.splice(at, 0, ['look', { details: ds }]); } } } /* look before you speak (D15, interaction rec 25) */
  dialogue(lines, (res) => {
    if (c.aiBk && c.aiBk.arrived) { const nm = c.aiBk.name; setTimeout(() => ackChip('Salute ' + nm, () => { ACTP = { g: 'up', until: performance.now() + 1800 }; radio(S.cs, nm + ', thanks for the cover.'); setTimeout(() => radio(nm, rnd(['(a nod from the window) Anytime, ' + S.cs + '.', 'Copy. Good work in there.', 'You\'d do the same. Stay safe.'])), 900); S.salutes = (S.salutes || 0) + 1; stat('salute'); }), 1200); } /* rec 86 */
    if (c.backup && net) { net.backup(null); c.backup = false; } if (c.aiBk && c.aiBk.car) { const bc = c.aiBk.car; bc.on = false; bc.bk = false; } c.backup = false;
    if (c.sq) { try { c.sq(); } catch (e) {} } CLOG.count(c); COOP.dgAdd(); if (LV.precinct()) COOP.dgAdd(); CITY.beatAdd('calls', 1); if (c.thread && c.threadOk) CITY.openCase(c.thread, c.where); const cov = COVER && COVER.uid ? COVER : null; COOP.coopEnd(); if (cov) setTimeout(() => COOP.commendPrompt(cov.uid, cov.c, 'your cover officer'), 6000); setTimeout(() => toast(COOP.dgLine()), 3500);
    paused = false; VAR.afterScene(c, res); FAIL.afterCall(c, res); LD.afterCall(); SEA.afterCall(c); const eff = (res.choices.find((o) => o.eff) || {}).eff; c.eff = eff; MEM.afterCall(c); PACE.afterCall(c); { const ro = REPS.after(c, MEM.shiftNo); if (ro) { WL.regular(ro.text); S.trust[W.did] = Math.max(0, Math.min(100, (S.trust[W.did] || 50) + (ro.end === 'good' ? 6 : ro.end === 'hard' ? 1 : -2))); setTimeout(() => toast((ro.end === 'good' ? '🤝 ' : ro.end === 'hard' ? '⚖️ ' : '🚚 ') + ro.text), 1800); c.repRow = ['🔁', 'A regular', ro.end === 'good' ? 10 : ro.end === 'hard' ? 7 : 5, 10, ro.text.split('.')[0]]; } else if (c.rep) c.repRow = ['🔁', 'A regular', 8, 10, 'They\'ll remember how you handled this. Meeting ' + (c.rep.stage + 1) + ' of 4']; } ECHO.afterCall(c, res); RPL.afterCall(); PART.afterCall(); if (eff) consequence(eff, c);
    const r = { right: res.right, n: res.n }; CASE.call(c, r); WL.call(c, r); commendCheck(c, r); { const pd = PART.remember(c, r), pt0 = VAR.partner(); if (pd && pt0) { const L0 = PART.last; c.ptRow = ['🤝', ptnName(pt0) + '\'s trust', L0.t, 100, (pd > 0 ? '+' : '') + pd + ': you ' + L0.w + '.', 'info']; ptnHud(true); } } { const pl = MEM.plant(c, r); if (pl === 'fixed' || pl === 'still') WL.back(c.where, pl === 'fixed'); if (pl === 'fixed') { setTimeout(() => toast('⏳ You went back to ' + c.where + ' and got it right this time. That one is closed.'), 2400); c.consRow = ['⏳', 'Came back to it', 10, 10, 'Fixed what got missed on an earlier shift']; } else if (pl === 'still') c.consRow = ['⏳', 'Came back to it', 4, 10, 'Went back, still not all the way fixed']; else if (pl === 'missed') c.consRow = ['⏳', 'Left open', 3, 10, 'Something here got missed. It may come back on a later shift']; else if (pl === 'callback') c.consRow = ['⏳', 'Left open', 4, 10, 'You left before their questions were answered']; else if (pl === 'complaint') c.consRow = ['⏳', 'Left open', 3, 10, 'How hard you came in will come up again']; } /* delayed consequences */
    if (S.bwc) { bwcSet(false, true); } /* the call's over: footage saved */
    S.calls++; SS.calls++; { S.callSpots = S.callSpots || {}; const cs0 = (S.callSpots[W.did] = S.callSpots[W.did] || []); if (c.x != null) { cs0.push([Math.round(c.x), Math.round(c.y), MEM.shiftNo, String(c.title || '').slice(0, 40), c.where || '']); if (cs0.length > 40) cs0.shift(); } } /* for the map's recent-calls layer (rec 78) */ { const cl = !(res.n && res.right / res.n < .75) && !res.choices.some((o) => o.bad || o.good === 0 || (o.trust || 0) < 0); streakAfter(cl); if (!cl) fallAdd(c); if (STREETAMB) setTimeout(moodAsk, 6000); } S.lastCallWhere = c.where || null; seasonAdd(res); CAR.onCall(); setTimeout(() => { if (!call && streetFree(true)) SH.offer(c); }, 2600); /* leave a note for the next unit */ if (c.overtime) { stat('overtime'); setTimeout(() => award(25, 'Stayed for one more'), 1200); } else if (clock > SHIFT_MIN * .7 && clock < SHIFT_MIN * .82) { nextCall = Math.min(nextCall, 4); setTimeout(() => radio('Dispatch', S.cs + ', one more holding if you\'ve got it in you.'), 2500); } TG.bump('c'); NG.callCleared(); PACE.onCallDone(); stat('p' + c.prio); if (inside) stat('inCall'); if (NIGHT) stat('nightCalls'); const effM = (APPROACH_BONUS[c.eff] || 1) * ((APPROACH_BONUS[c.eff] || 1) > 1 ? 1 : 1); ord('call'); if (c.prio === 1) ord('pri1'); const mult = callMult(c) * effM * EP.callMult() * LV.mult() * NG.mult(), xp = Math.round((r.right * 25 + (fast ? BLD.fastPay() : 0) + (r.right === r.n ? 20 : 0) + (c.wrap === 'case' || c.wrap === 'resources' ? 10 : 0)) * mult); S.trust[W.did] = Math.max(0, Math.min(100, (S.trust[W.did] || 50) + (r.right - (r.n - r.right)) * (S.unit === 'brt' && (c.les === 9 || c.les === 10) ? 2 : 1)));
    const coopOk = c.coop && res.choices.some((o) => o.ok), mrow = cov ? mentorBonus(cov.uid) : null, xpT = Math.round(xp * (coopOk ? 1.25 * (hasSk('pat4') ? 1.15 : 1) : 1) * (mrow ? 1.5 : 1)); if (FX.storm) stat('stormCall'); EP.squadCall(); if (c.coop) { stat('coop'); if (coopOk) stat('coopGood'); }
    const readRow = c.rules && c.rules.intent && c.way ? ['🧭', 'Read the scene', c.readRight ? (c.pressAngry ? 8 : 10) : 4, 10, c.readRight ? 'Handled it the way this person needed' : ({ calm: 'They wanted it handled quickly', nervous: 'They needed you to slow down and talk', angry: 'They needed you to slow down and talk', lying: 'Watching first would have caught the story' })[c.rules.intent]] : null, more = [mrow, readRow, sweepRow(c), c.repRow, c.phRow, c.tdRow, c.tlRow, c.footRow, c.perRow, c.consRow, c.invRow, c.bkRow, c.posRow, PREM.threadDone(c), c.ptRow, c.faded != null || (c.t0 != null && !c.ops) ? ['🕒', 'Statement', c.faded ? 3 : 5, 5, c.faded ? 'Taken late, some detail drifted' : 'Taken while it was fresh'] : null, c.way && WAY3[c.way] ? waysRow(c) : null, (c.premHad || c.premRan) ? ['🗂', 'Premise check', c.premRan ? 5 : 0, 5, c.premRan ? (c.premHad ? 'Ran the address; you knew its history going in' : 'Ran the address on the way') : 'There was history here, and you didn\'t run it'] : null, c.bwcOff != null ? ['📹', 'Body camera', c.bwcOff ? 0 : 5, 5, c.bwcOff ? 'Off at contact' : 'On before contact'] : null, c.procOk != null ? ['🔗', 'Procedure', Math.round(c.procOk / 3 * 10), 10, c.procOk + ' of 3 arrest steps by the book'] : null].filter(Boolean); if (c.procOk === 3) stat('arrestBook'); { const lo = more.filter((r) => r && r[3] > 0 && r[2] / r[3] < .6 && r[4]).sort((a, b) => a[2] / a[3] - b[2] / b[3])[0]; if (lo) (SS.lows = SS.lows || []).push([lo[1], lo[4]]); } /* the weakest part of each call, for the report's one thing to work on (PLAN100 item 8) */ /* three of these and the arrest can be run as one move (PLAN100 item 57) */ PREM.helped(c); PREM.seedThread(c);
    const report = (go) => (PREM.needsReport(c) ? PREM.report(c, (row) => narrative(c, (nr) => go([row].concat(nr)))) : go([]));
    MOOD.resolve(r.n ? r.right / r.n : 0); // a case closed well: a moment of gold
    try { if (c.talkSeq) keepTalk(c.title, c.talkSeq); } catch (e) {}
    CIN.callResolve(c, () => EP.afterCall(c, (extra0) => report((rr) => (fileArrest(c, rr), evStart(c), POL.debrief({ loop: loopOf(c, xpT), extra: (extra0 || []).concat(more, rr, HQ.row(c)), title: c.title, where: c.where, prio: c.prio, right: r.right, n: r.n, fast, resp: (clock - c.t0), approach: !a ? undefined : !c.eff ? null : (APPROACH_BONUS[c.eff] || 1) > 1 ? 'good' : 'ok', wrap: c.wrap, calm: res.choices.some((o) => o.eff2 === 'calm'), qs: res.qs || [], coop: coopOk ? c.coop : null, xp: xpT, role: c.coop ? 'Contact officer' : '' }, (g) => { closeModal(); if (r.points && r.points.length >= 2) { const pts = r.points.slice(), ti = c.title; setTimeout(() => ackChip('See the call as a flowchart', () => flowOpen(ti, pts)), 5200); } (S.recentG = S.recentG || []).push(g || 'B'); if (S.recentG.length > 5) S.recentG.shift(); if (/[CD]/.test(g || '')) doubtBeat(c); thanksAt(c, g); cheerAt(c, g); if (c.coop && (!/[?&]mock\b/.test(location.search) || /[?&]crev\b/.test(location.search))) setTimeout(() => CREV.open(Object.assign(c, { coopName: String(c.coop), coopUid: COVER && COVER.uid, fast })), 1800); /* the squad case review (rec 87) */ CADET.after(/[SAB]/.test(g || '')); officerCheckIn(); setTimeout(() => drillOffer(c), 5200); /* a word-for-word drill offered as a chip (recall.js) */ radio(S.cs, freshLine('clr', ['Clear, back in service.', 'Code 4, back in service.', 'Clear. Available.', 'Back in service.'])); award(Math.round(xpT * CITY.beatMult(c) * firstOfDay()), c.coop ? 'co-op call cleared' : S.firstBonusNow ? 'first call of the day \u00b7 x2' : 'call cleared'); S.firstBonusNow = 0; queueLoot('Found on scene: ' + c.title, r.right === r.n ? .6 : .3); nextCall = (25 + Math.random() * 25) * (S.unit === 'patrol' ? .75 : 1); if (net) net.backup(null); COVER = null; })))));
  }, { focus: [c.x, c.y], kicker: (c.prio === 1 ? 'PRIORITY 1' : c.prio === 2 ? 'PRIORITY 2' : 'ROUTINE') + ' · ' + c.where.toUpperCase(), onLeave: () => { leaveDefault(); c.accepted = true; call = c; callCard(); } });
}
function streetLife(e) {
  if (e.k === 'music') { const id = sayAs('busker', { name: 'Street Musician', icon: '🎸', role: 'Founders Plaza regular', look: BUSK }); // the same man you see playing
    const bk = BUSKL[(S.buskN = ((S.buskN || 0) + 1)) % BUSKL.length]; /* five ways he opens, each answered in kind (citizens.js) */
    dialogue([[id, bk.a], ['choice', [
      { t: bk.tip[0], reply: [[id, bk.tip[1]]], fx: () => { if (!e.tipped) { e.tipped = true; award(8, 'community morale'); } } },
      { t: bk.req[0], reply: [[id, bk.req[1]]], fx: () => { if (!e.tipped) { e.tipped = true; award(5, 'community morale'); } } },
      { t: bk.rule[0], reply: [[id, bk.rule[1]]], fx: () => { stat('ordinance'); } }]]], null, { focus: [e.x, e.y], kicker: 'STREET LIFE' }); }
  if (e.k === 'truck') { const id = sayAs('truck', { name: e.name || 'Food Truck', icon: '🌮', role: 'Parked for the shift' });
    const tk = TRUCK[(S.truckN = ((S.truckN || 0) + 1)) % TRUCK.length];
    dialogue([[id, tk.a], ['choice', [
      { t: tk.pay[0], trust: 1, reply: [[id, tk.pay[1]]], fx: () => { if (!e.tipped) { e.tipped = true; award(6, 'integrity'); queueLoot(e.name, .45, 'c'); } S.flags.paidTruck = Date.now(); } },
      { t: tk.free[0], reply: [[id, tk.free[1]], ['narr', 'It is a very good taco. Somewhere, Sgt. Castillo frowns and does not know why.']], fx: () => { if (!e.tipped) { e.tipped = true; queueLoot(e.name, .35, 'c'); } S.flags.freeTaco = Date.now(); } },
      { t: tk.no[0], reply: [[id, tk.no[1]]] }]]], null, { focus: [e.x, e.y], kicker: 'STREET LIFE' }); }
}
// two verbs for anyone on the street (interaction rec 31, Red Dead's greet and antagonize, made into policy): check on
// them, or ask them to move along. Each person remembers you (by their look, for the rest of the shift and after).
// Checking on people builds the block's trust once a shift each; moving someone along needs a reason, and at night by a
// closed storefront there is one; otherwise Castillo explains why it isn't a stop you get to make.
// Loop: drive the city. Reads the street people and the hour; feeds block trust and the people you know.
// a one-line read on anyone (dialogue rec D34, Watch Dogs 2): what a cop would guess at a glance, from what they carry,
// where they're going and the hour; never who they are
function pedRead(p) { const h = hourNow(), night = h >= 22 || h < 5; if (p.jog) return 'Out for a run'; if (p.dog) return 'Walking the dog'; if (p.kid) return p.bike ? 'Kid on a bike, school\'s out' : 'Kid on the way home';
  if (p.acc === 'coffee') return 'Morning commute, coffee first'; if (p.acc === 'shopping') return 'Errands after work'; if (p.acc === 'bag') return night ? 'Late takeout run' : 'Carrying a bag somewhere'; if (p.acc === 'phone') return night ? 'Night shift, walking home' : 'On the phone, not looking up';
  if (p.shel) return 'Waiting out the rain'; return night ? 'Out late, in no hurry' : freshLine('pedRd', ['On the sidewalk', 'Headed somewhere', 'Taking the long way', 'Lunch break, probably']); }
function pedVerbs(p) { const k = pedKey(p), m = ((S.pedMem = S.pedMem || {})[k] = S.pedMem[k] || { c: 0, m: 0, sh: -1 }); const ks = Object.keys(S.pedMem); if (ks.length > 300) delete S.pedMem[ks[0]];
  p.wait = Math.max(p.wait || 0, 6); p.path = []; p.moving = false; p.face = Math.sign((P.x - P.y) - (p.x - p.y)) || 1;
  const id = sayAs('ped', { look: Object.assign({}, p, { moving: false, path: null, x: 0, y: 0 }), name: 'Passerby', icon: '🙋', role: m.c || m.m ? 'Remembers you' : pedRead(p) }), h = hourNow(), night = h >= 22 || h < 5;
  const hi = S.mudSh === MEM.shiftNo ? freshLine('pvMud', ['Whoa. Rough night? You\'ve got mud all down one leg.', 'Did you chase somebody through a hedge? You\'ve got leaves on you.', 'Officer, you\'re, um. You\'ve got a little something. Everywhere.']) : (FX.rain || FX.storm) && !inside ? rnd(['Can we make it quick? I\'m getting soaked.', 'Officer. Some weather, huh. What is it?', 'Under here, under here. What do you need?']) : m.m ? rnd(['Oh. You again. I\'m not doing anything.', 'Last time you told me to move. I moved.']) : m.c ? rnd(['Hey, it\'s you! Still fine, officer, thanks for asking.', 'Twice in one week. People will talk.']) : freshLine('pvHi', ['Hi. Everything okay?', 'Officer? Did I do something?', 'Evening.', 'Oh, hey.', 'Morning, officer. Or afternoon. I lose track.', 'Hey. Nice to see a cop walking for once.', 'Is something going on?', 'Oh! You scared me. Hi.']);
  dialogue([[id, hi], ['choice', [
    { t: '"Hi there. Just checking in. Everything okay out here?"', good: 1, fx: () => { m.c++; if (m.sh !== MEM.shiftNo) { m.sh = MEM.shiftNo; blockTrust(1); toast('🤝 A good word for the block.'); } stat('checkOn'); }, reply: [[id, freshLine('pvOk', ['All good. Nice to see you walking, honestly.', 'Yeah, all good. The streetlight on the corner\'s been out a week, if that helps.', 'I\'m fine. Thanks for asking. Nobody asks.', 'Better now. Have a good one, officer.', 'Long day, but good. You too, okay?', 'All right. Somebody keeps leaving shopping carts in the alley, if you want something to do.', 'Fine, fine. My kid wants to be a cop, you know.'])]] },
    { t: '"I need you to move along, okay?"', fx: () => { m.m++; stat('moveAlong'); if (!night) blockTrust(-1); }, reply: night ? [[id, rnd(['Yeah, okay. The shop\'s closed anyway.', 'Fine. Going.'])], ['castillo', '(over the radio) Closed storefront at night, the owner asked us to keep it clear. That\'s a reason. Good.']] : [[id, rnd(['…Why? I\'m waiting for the bus.', 'Am I being detained? I\'m just standing here.'])], ['castillo', '(over the radio) Moving someone along needs a reason: a complaint, a hazard, a business that asked. Standing on a public sidewalk isn\'t one.']] },
    TOP.option(null, 'Passerby', id), { t: 'Never mind. Have a good one.', bye: true }].filter(Boolean)]], () => {}); }
function citizenTalk(c) {
  const sx = sexOfLook(c), old = oldOfLook(c), who = old ? [sx === 'f' ? 'Retired teacher' : 'Retired mail carrier', sx === 'f' ? '👵' : '🧔'] : rnd([['Curious resident', '🙋'], ['Local business owner', '🧑‍💼'], ['Commuter', '🙋'], ['College student', '🧑‍🎓']]); /* the name fits the person standing there */
  const q = L.pickFacts(S, [c.les], 1)[0], id = sayAs('cit', { look: Object.assign({}, c, { moving: false, path: null, x: 0, y: 0 }), name: who[0], icon: who[1], role: 'Has a question' });
  let rude = false;
  // who they are shapes how they open, and your answers answer that opening (citizens.js)
  const ck = { 'Retired teacher': 'teacher', 'Retired mail carrier': 'mail', 'Curious resident': 'resident', 'Local business owner': 'owner', 'Commuter': 'commuter', 'College student': 'student' }[who[0]] || 'resident', CL = CIT[ck], cn = (S.citN = S.citN || {}), op = CL[(cn[ck] = ((cn[ck] || 0) + 1)) % CL.length];
  dialogue([[id, op.a], ['choice', [
    { t: '"' + op.w[0] + '"', trust: 1, reply: [[id, op.w[1]]] },
    { t: '"' + op.b[0] + '"', reply: [[id, op.b[1]]] },
    { t: '"' + op.r[0] + '"', trust: -1, reply: [[id, op.r[1]]], fx: () => { rude = true; } }], 'They\'re waiting on your answer.', { noQuiet: 1 }],
    ['fx', () => {}]], (res) => {
    if (rude) { const i0 = citizens.indexOf(c); if (i0 >= 0) citizens[i0] = newCitizen(); radio('Dispatch', 'Complaint line got a call about a short-tempered cadet. Just so you know.'); return; }
    dialogue([['q', q, id]], (r) => { if (r.right) ord('citizen'); award(Math.round((r.right ? 15 : 5) * rapMult() * (S.unit === 'hoi' ? 1.5 : 1) * (1 + gp('rpCit') / 100)), 'citizen contact'); if (r.right && Math.random() < .35) radio('Dispatch', 'A resident called in to say a cadet was really helpful. Nice work.'); queueLoot('A thankful citizen hands you something', .15); const i0 = citizens.indexOf(c); if (i0 >= 0) citizens[i0] = newCitizen(); }, { focus: [c.x, c.y], kicker: 'CITIZEN CONTACT' });
  }, { focus: [c.x, c.y], kicker: 'CITIZEN CONTACT' });
}
function observeScene(o) {
  const q = L.pickFacts(S, [o.les], 1)[0];
  dialogue([['narr', 'Something\'s off. ' + o.text + '.'], ['choice', [
    { t: 'Hang back and watch a little longer', reply: [['narr', 'You take a minute. Details start to line up.']], fx: () => { o.watch = 1; } },
    { t: 'Walk up and take a closer look', reply: [['narr', 'Up close, it\'s clearer what you\'re looking at.']] },
    { t: 'Radio it in before doing anything', reply: [['velvet', '(over the radio) Copy, ' + S.cs + '. Logging it. Let me know what you find.']], fx: () => { o.radioed = 1; } }], 'How do you handle it?'],
    ['q', q, 'castillo']], (r) => { award(r.right ? 25 + (o.watch ? 5 : 0) + (o.radioed ? 5 : 0) : 5, 'sharp eyes'); queueLoot('Something\'s off: ' + o.text, o.watch ? .4 : .25); ECHO.report(o); const i0 = observes.indexOf(o); if (i0 >= 0) observes[i0] = newObserve(); }, { focus: [o.x, o.y], kicker: 'SOMETHING\'S OFF' });
}
function infoPoint(i) {
  if (i.cool > 0) { toast('You checked ' + i.name + ' recently. Come back in a bit.'); return; }
  const f = L.fact(S, i.les); if (!f) return; const q = L.factQ(f.id);
  dialogue([['narr', i.name + '. ' + L.lessonName(i.les) + (f.done ? '. A fact you already know.' : '. A new fact.')], ['narr', f.text], ['choice', [
    { t: f.done ? 'Check yourself on it again' : 'Lock it in: check yourself now', reply: [['q', q, 'navarro']] },
    { t: 'Copy it into your notebook and move on', reply: [['narr', 'You write it down. Neatly. Navarro would be proud.']], fx: () => { award(4, 'notes'); } }], 'Study point']], (r) => { i.cool = S.unit === 'det' ? 60 : 120; ord('study'); if (r.n) award(Math.round((r.right ? 10 : 3) * rapMult() * (S.unit === 'sro' ? 2 : 1) * (1 + gp('rpStudy') / 100)), 'study point'); queueLoot('Left behind at ' + i.name, .1); }, { focus: [i.x, i.y], kicker: 'STUDY POINT · ' + i.name.toUpperCase() });
}
function backupScene(uid, o) {
  const myR = L.rankFull(S.xp).rank, thR = +(((o.r || o.rank || '') + '').match(/Rank (\d+)/) || [])[1] || myR, synced = thR + 10 <= myR, ls = synced ? DISTRICTS[Math.max(0, Math.min(W.did, Math.floor(thR / 15)))].lessons : W.D.lessons; if (synced) toast('🔁 Level sync: questions at ' + o.c + '\'s level. You still earn full credit.'); // friends of any rank ride together (rec 67)
  const qs = VAR.actify(L.pickFacts(S, ls, 2)), id = sayAs('mate', { name: o.c, icon: (unitOf(o.u) || {}).icon || '🚓', role: 'Cadet requesting backup', look: o._po || undefined });
  if (net) net.assist(uid); stat('assists'); if (S.squad && others[uid] && others[uid].g === S.squad.code) { stat('sqAssist'); TG.bump('b'); } COOP.coopStart(uid, 'cover'); COOP.ptAdd(uid, 10);
  dialogue([[id, '(over the radio) ' + S.cs + ', glad you\'re here. ' + (o.b.l || 'Need a second set of eyes.')], ['choice', [
    { t: 'Leave a real gap behind them and stay on the air', ok: 1, reply: [[id, 'Copy, I see you back there. Talk to me the whole way.']] },
    { t: 'Tuck in right on their bumper to clear traffic', reply: [[id, 'Back off! Nobody ahead can see your lights behind mine.'], ['castillo', '(over the radio) Leave a proper gap behind other emergency vehicles. Six seconds when you run with other units.']] },
    { t: 'Go quiet on the radio until you get there', reply: [[id, 'Where are you? I can\'t plan if I can\'t hear you.'], ['castillo', '(over the radio) Stay in contact with dispatch and the other units the whole way in.']] }].sort(() => Math.random() - .5), 'You\'re the second unit rolling to their call. How do you run it?'],
    ['narr', 'Two units on one call: leave a real gap behind the lead car and stay on the radio the whole way. Training call, sim rules.'],
    ...TG.jobLines(TG.jobFor(o.b.l, false), 'castillo'),
    ['q', qs[0], id], ['q', qs[1], 'castillo']], (r) => { if (net) net.assist(null); COOP.coopEnd(); setTimeout(() => { COOP.commendPrompt(uid, o.c, 'you backed them up'); if (COOP.aid) COOP.aidDone(); }, 2500); stat('coop'); const ok = r.choices.some((x) => x.ok); if (ok) stat('coopGood');
      const mrow = mentorBonus(uid), bxp = Math.round((30 + r.right * 20) * (ok ? 1.25 : 1) * (mrow ? 1.5 : 1)) /* answering someone else's backup pays more than your own call (rec 66) */;
      POL.debrief({ extra: mrow ? [mrow] : [], title: 'Backup: ' + (o.b.l || 'second unit'), where: W.D.name, prio: 2, right: r.right, n: r.n, fast: true, resp: 0, approach: ok ? 'good' : null, wrap: 'case', calm: ok, qs: r.qs || [], coop: ok ? o.c : null, xp: bxp, role: 'Backup unit · ' + TG.jobName(TG.jobFor(o.b.l, false)) + (synced ? ' · synced to ' + o.c : '') }, () => { closeModal(); award(bxp, mrow ? 'co-op backup + mentoring' : 'co-op backup'); });
    }, { focus: [o.b.x, o.b.y], kicker: 'CO-OP TRAINING · BACKUP UNIT' });
}

// after a call: one optional drill, offered as a chip so it never interrupts. Clear it on the radio (build the call's
// fact from tiles), put a procedure in order, catch what a partner skipped, or a quick three for the combo. At most
// one offer every other call; right answers pay RP and feed the same spaced review as every other question.
let DRILL_N = 0;
function drillOffer(c) { if (S.cfg.recall === false || !W || call || scene || CALM || (/[?&]mock\b/.test(location.search) && !/[?&]drill\b/.test(location.search))) return; if ((DRILL_N++) % 2) return;
  const known = (ls) => L.factList(ls).filter((f) => (S.facts || {})[f.id]), seqs = L.stepSeqs(), mine = seqs.filter((q) => W.D.lessons.indexOf(q.les) >= 0), r = Math.random();
  if (mine.length && r < .3) { const sq = mine[Math.floor(Math.random() * mine.length)], it = Math.random() < .5 ? RC.skip(sq, seqs) : RC.order(sq); if (it) { const pn = partnerName(); ackChip(it.kind === 'skip' ? (pn ? pn + ' skipped a step: catch it' : 'Catch the skipped step') : 'Put the steps in order', () => drillRun(it.kind === 'skip' ? (pn ? pn + ' runs it and leaves one out.' : 'Someone ran this and left one out.') : 'From the book, in order.', [{ id: 'SEQ:' + sq.title, les: sq.les, rc: it, kind: 'rc', fact: sq.title + ': ' + sq.steps.join(' \u2192 '), pg: '' }], 'drill')); return; } }
  const kc = known([c && c.les != null ? c.les : W.D.lessons[0]]), kd = known(W.D.lessons);
  if (S.vpart && kd.length && r >= .3 && r < .45) { const f = kd[Math.floor(Math.random() * kd.length)], q = L.factQ(f.id), it = RC.make(f, 'tiles'), pt = VAR.partner(); if (q && it && pt) { ackChip(partnerName() + ' has a line for you', () => { if (call || scene) return; dialogue([[pt.id, rnd(['Say it with me: ', 'My FTO made me repeat this one: ', 'Remember this one, word for word: ', 'Here\'s one that saves lives: ', 'Out of the book: ']) + f.text], [pt.id, 'Now you. Same words.'], ['q', Object.assign(q, { rc: it, kind: 'rc' }), pt.id], ['fx', (res) => { stat('echo'); if (res.right) award(6, 'heard it, said it'); }]], () => {}, { kicker: 'RIDE-ALONG' }); }); return; } } /* W20: hear it, then rebuild it */
  if (kc.length && r < .65) { const f = kc[Math.floor(Math.random() * kc.length)], q = L.factQ(f.id), it = RC.make(f, 'tiles'); if (q && it) { ackChip('Clear it on the radio', () => drillRun('Dispatch wants it in the book\'s words before you clear.', [Object.assign(q, { rc: it, kind: 'rc' })], 'radio')); return; } }
  if (kd.length >= 3) { const pick = kd.slice().sort(() => Math.random() - .5).slice(0, 3), qs = pick.map((f, i) => { const q = L.factQ(f.id), it = RC.make(f, ['off', 'pair', 'spot'][i]); return q && it ? Object.assign(q, { rc: it, kind: 'rc' }) : null; }).filter(Boolean); if (qs.length) ackChip('Quick drill: three for the combo', () => drillRun('Three quick ones while it\'s quiet.', qs, 'quick')); } }
const drillMock = () => /[?&]mock\b/.test(location.search) && !/[?&]drill\b/.test(location.search);
// a book term on the way (W14 dispatch, W15 street signs): dispatch uses a term from the chapter, or a sign along the
// road shows one; a chip offers the one-tap check of its meaning in the book's words. Never a card on its own.
let SIGN_T = 0;
function termOffer(kind) { if (S.cfg.recall === false || !W || scene || CALM || drillMock()) return false; const it = RC.term(); if (!it) return false; const q = L.factQ(it.fid); if (!q) return false;
  const lab = kind === 'dispatch' ? 'Dispatch said "' + it.term + '": what does it mean?' : 'A sign on ' + (nearestLotTo(P.x, P.y) || 'the corner') + ': "' + it.term + '"';
  ackChip(lab, () => drillRun(kind === 'dispatch' ? 'Dispatch used a term from the book. Say what it means before you roll up.' : 'The academy puts these up around the city. Know it word for word.', [Object.assign(q, { rc: it, kind: 'rc' })], 'term', true)); return true; }
function signTick() { if (!W || !P.inCar || call || scene || paused || !$('modal').hidden || performance.now() - SIGN_T < 240000) return; if (Math.random() < .35 && termOffer('sign')) SIGN_T = performance.now(); }
setInterval(signTick, 20000);
// teach it back (W19): at the start of a shift a classmate, Vance, asks you to explain one fact you know; you build it
// from tiles in the book's words. Explaining it is the strongest check there is.
function teachOffer() { if (S.cfg.recall === false || !W || drillMock() || Math.random() > .35) return; const kn = L.factList(W.D.lessons).filter((f) => (S.facts || {})[f.id] && ((S.rung || {})[f.id] || 1) >= 2); if (kn.length < 1) return; const f = kn[Math.floor(Math.random() * kn.length)], q = L.factQ(f.id), it = RC.make(f, 'tiles'); if (!q || !it) return;
  ackChip('Vance wants you to explain one', () => drillRun('Vance missed this one in class. Explain it in the book\'s words.', [Object.assign(q, { rc: it, kind: 'rc' })], 'teach')); }
function partnerName() { return S.vpart ? ({ walsh: 'Walsh', park: 'Park', castillo: 'Castillo' })[S.vpart] || '' : ''; }
function drillRun(sub, qs, kind, okOnCall) { if ((call && !(okOnCall && !call.onScene)) || scene) { toast('Clear your call first. The drill will keep.'); return; } runQuestions('<h2>' + (kind === 'radio' ? '\ud83d\udcfb Clear it on the radio' : kind === 'quick' ? '\u26a1 Quick drill' : kind === 'term' ? '\ud83d\udcd6 Word for word' : kind === 'teach' ? '\ud83c\udf93 Teach it back' : '\ud83d\udcd8 By the book') + '</h2><p class="mSub">' + esc(sub) + '</p>', qs, (res) => { closeModal(); stat('drills');
    if (res.right) award(res.right * (kind === 'quick' ? 3 : 5), kind === 'radio' ? 'cleared by the book' : kind === 'teach' ? 'taught it back' : 'word for word');
    if (kind === 'teach') { stat(res.right ? 'taught' : 'teachMiss'); setTimeout(() => toast('\ud83d\udcac Vance: "' + (res.right ? rnd(['Okay. That actually makes sense now.', 'Huh. Why didn\'t the instructor just say it like that?', 'Got it. Owe you a coffee.', 'Right. Writing that down.', 'Okay, okay. I get it now.']) : rnd(['Wait, that\'s not what my notes say.', 'Hm. I think we both need to look that one up.', 'You sure? That doesn\'t sound right.', 'Let\'s check the book on that one.', 'Okay, now I\'m more confused.'])) + '"'), 500); }
    if (kind === 'radio') { const q = qs[0]; radio(S.cs, res.right ? 'Clear, by the book. Back in service.' : 'Clear. Back in service.'); if (res.right) setTimeout(() => radio(VAR.dispatcher().label, freshLine('drok', ['Copy. Nicely put.', 'Copy, word for word.', 'Copy. Textbook.', 'Copy that. Clean.', 'Copy. Somebody studied.'])), 900); } }); }
function masteryLine() {
  const m = L.districtMastery(S, W.did), f = m.facts;
  const ids = L.factList(W.D.lessons).map((x) => x.id), wf = RC.wfwCount(ids), shk = ids.filter((x) => (S.rung || {})[x] === 1 && (S.facts || {})[x]).length;
  return '<div class="mLine"><b>' + esc(W.D.name) + ' facts</b>' + (wf || shk ? '<p class="mWfw">Word for word: <b>' + wf + '</b> of ' + ids.length + (shk ? ' · shaky: ' + shk : '') + '</p>' : '') + '<div class="mBars">' + W.D.lessons.map((l, k) => { const x = m.lessons[k].facts; return '<span title="' + esc(L.lessonName(l)) + ': ' + x.done + '/' + x.total + '" class="' + (x.done >= x.total ? 'done' : '') + '"><i style="width:' + Math.round(x.total ? x.done / x.total * 100 : 0) + '%"></i></span>'; }).join('') + '</div><small>' + f.done + ' of ' + f.total + ' facts completed' + (m.ready ? ' · District Final Call is ready' : '') + '</small></div>';
}

// ---------- district board and final call ----------
function districtBoard(tabs) {
  const rows = DISTRICTS.map((d) => {
    const un = S.unlocked.includes(d.id), cl = S.cleared.includes(d.id), m = L.districtMastery(S, d.id), here = W.did === d.id;
    return '<div class="dRow' + (here ? ' here' : '') + (un ? '' : ' locked') + '" style="--dc:' + d.color + '"><div class="dHead"><b>' + (un ? '' : '🔒 ') + esc(d.name) + '</b><span>' + esc(d.unit) + '</span></div>' +
      (un ? '<div class="dFacts"><b>' + m.facts.done + '</b> of ' + m.facts.total + ' facts completed</div><div class="dLes">' + d.lessons.map((l, k) => { const x = m.lessons[k].facts; return '<div class="dL"><span>' + esc(L.lessonName(l)) + ' <em>' + x.done + '/' + x.total + '</em></span><i><b style="width:' + Math.round(x.total ? x.done / x.total * 100 : 0) + '%" class="' + (x.done >= x.total ? 'ok' : '') + '"></b></i></div>'; }).join('') + '</div>' : (S.xferOpen ? '<p class="dLock">Your transfer orders are signed. You can choose this district.</p>' : '<p class="dLock">Pass any district\'s Final Call to earn a transfer, then choose where you go.</p>')) +
      '<div class="dAct">' + (cl ? '<span class="cleared">★ District cleared</span>' : '') + (un && !here ? '<button type="button" data-go="' + d.id + '">Patrol here</button>' : '') + (!un && S.xferOpen ? '<button type="button" data-xf="' + d.id + '">Transfer here</button>' : '') + (here && m.facts.done < m.facts.total ? '<button type="button" data-drill="1">Fact drill with Navarro</button>' : '') + (here && prepCount() ? '<button type="button" data-prep="1">Exam prep: ' + prepCount() + ' shaky fact' + (prepCount() === 1 ? '' : 's') + '</button>' : '') + (here && !cl ? '<button type="button" data-final="1" ' + (m.ready ? '' : 'disabled') + '>' + (m.ready ? 'Take the District Final Call' : 'Final Call · ' + (m.facts.total - m.facts.done) + ' facts to go') + '</button>' : '') + '</div></div>';
  }).join('');
  openModal('<div class="uNow" style="--uc:' + U().color + '"><span>' + U().icon + '</span><div><b>' + esc(unitName(U())) + '</b><small>' + esc(U().perk) + '</small></div><button type="button" id="uSw">Career board</button><button type="button" id="meEdit">Your look</button></div><div class="sceneHead"><b>CITY MAP · DISTRICTS</b><h2>Complete every fact to unlock the Final Call</h2><p>A fact is complete once you get its check right: at study points, on calls, with citizens and regulars, or in a fact drill. Pass a district\'s Final Call to transfer to any district you choose.</p></div>' + (S.cleared.length >= 5 ? '<div class="dExam"><b>' + CHAPTER.exam + '</b><span>' + (S.graduated ? '★ Passed' : 'Every district cleared. Facts from the whole chapter, 85% to pass.') + '</span><button type="button" data-exam="1">' + (S.graduated ? 'Retake the exam' : 'Take the Chapter Exam') + '</button></div>' : '') + '' + (tabs || '') + '<div class="dList">' + rows + '</div><div class="qAct"><button type="button" class="ghost" id="mClose">Close</button></div>');
  $('mClose').onclick = closeModal; $('uSw').onclick = unitPicker; { const me = $('meEdit'); if (me) me.onclick = () => { closeModal(); CREATOR.open(() => journal()); }; } document.querySelectorAll('[data-j]').forEach((b) => b.onclick = () => { jTab = b.dataset.j; journal(); }); document.querySelectorAll('[data-tr]').forEach((b) => b.onclick = () => { S.track = b.dataset.tr; saveS(); beep(660, .06, 'triangle', .04); journal(); });
  document.querySelectorAll('[data-go]').forEach((b) => b.onclick = () => { closeModal(); S.home = S.home == null ? +b.dataset.go : S.home; saveS(); clock = 0; travel(+b.dataset.go); });
  const fb = document.querySelector('[data-final]'); if (fb) fb.onclick = () => { closeModal(); finalCall(); }; xferWire();
  const dr = document.querySelector('[data-drill]'); if (dr) dr.onclick = () => { closeModal(); factDrill(); };
  const pp = document.querySelector('[data-prep]'); if (pp) pp.onclick = () => { closeModal(); examPrep(); };
  const ex = document.querySelector('[data-exam]'); if (ex) ex.onclick = () => { closeModal(); chapterExam(); };
}
// fact drill: Navarro runs open facts with you, three at a time
function factDrill() {
  const qs = L.pickFacts(S, W.D.lessons, 3), id = 'navarro';
  dialogue([[id, rnd(['Okay. Flashcards. Real ones, not the ones Pike drew on.', 'Fact drill. True or false, fast. I timed myself last night. Don\'t ask.', 'Let\'s knock out some facts. You\'ll thank me at the Final Call.'])]].concat(qs.map((q) => ['q', q, id])).concat([['fx', () => {}]]), (r) => {
    const fp = L.districtMastery(S, W.did).facts; award(r.right * 6, 'fact drill'); ord('study', 1);
    dialogue([[id, r.right + ' of ' + r.n + '. ' + (fp.done >= fp.total ? 'That\'s every fact in ' + W.D.name + '. The Final Call is open. Go.' : (fp.total - fp.done) + ' facts left in ' + W.D.name + '. Same time tomorrow?')]], null, { focus: [P.x, P.y] });
  }, { focus: [P.x, P.y], kicker: 'FACT DRILL · ' + W.D.name.toUpperCase() });
}
// the District Final Call: a major incident built from this district's facts. Pass to transfer.
// long interactions come in short stages of at most three questions. Between stages you can keep going or step
// away; the run is saved and picks up at the same stage next time
function stagedRun(key, cfg) {
  S.runs = S.runs || {}; const per = 3, stages = Math.ceil(cfg.total / per); let run = S.runs[key];
  const kick = (i) => (cfg.kick ? cfg.kick(i, stages) : cfg.kicker + ' · STAGE ' + (i + 1) + ' OF ' + stages);
  const stage = (first) => {
    const i = run.stage, k = Math.min(per, cfg.total - i * per), qs = cfg.pick(k, i, run); paused = true;
    const lines = (first ? cfg.intro(run, stages) : []).concat(cfg.beat ? cfg.beat(i, stages, qs) : []).concat(qs.map((q, j) => ['q', q, cfg.speakers[(i * per + j) % cfg.speakers.length]]));
    dialogue(lines, (r) => {
      if (cfg.onStage) cfg.onStage(r, run.stage, run); run.right += r.right; run.n += r.n; run.stage++; saveS();
      if (run.stage >= stages) { delete S.runs[key]; saveS(); paused = false; cfg.done({ right: run.right, n: run.n }, run); return; }
      dialogue([['choice', [{ t: 'Keep going: stage ' + (run.stage + 1) + ' of ' + stages, go: 1, reply: [] }, { t: 'Step away for now (progress is saved)', reply: [] }], cfg.hideScore ? Math.min(cfg.total, run.stage * per) + ' of ' + cfg.total + ' answered' : run.right + ' of ' + run.n + ' by the book so far']], (r2) => {
        if (r2.choices[0] && r2.choices[0].go) stage(false); else { paused = false; toast('💾 Saved at stage ' + (run.stage + 1) + ' of ' + stages + '. Pick it up anytime.'); }
      }, { focus: [P.x, P.y], kicker: kick(run.stage), noFollow: true, onLeave: () => { leaveDefault(); } });
    }, { focus: [P.x, P.y], kicker: kick(i), onLeave: () => { leaveDefault(); toast('💾 Saved at stage ' + (run.stage + 1) + ' of ' + stages + '.'); } });
  };
  const fresh = () => { run = S.runs[key] = { stage: 0, right: 0, n: 0, t: Date.now() }; if (cfg.init) cfg.init(run); saveS(); stage(true); };
  if (run && run.stage > 0 && run.stage < stages) { paused = true; dialogue([['choice', [{ t: 'Resume at stage ' + (run.stage + 1) + ' of ' + stages + ' (' + (cfg.hideScore ? Math.min(cfg.total, run.stage * per) + ' answered' : run.right + ' of ' + run.n + ' so far') + ')', go: 1, reply: [] }, { t: 'Start over from stage 1', reply: [] }], cfg.kicker]], (r) => { if (r.choices[0] && r.choices[0].go) stage(true); else fresh(); }, { focus: [P.x, P.y], kicker: cfg.kicker }); }
  else fresh();
}
// the District Final Call: a major incident built from this district's facts, played in five short stages
const FINAL_BEATS = [['narr', 'Staging. Units pull up two blocks out and wait for a plan.'], ['narr', 'The perimeter goes up. Tape, cones, a lane closed.'], ['narr', 'Contact. Someone at the scene wants to talk, right now.'], ['narr', 'Evidence and witnesses. Nobody leaves without a name.'], ['narr', 'Wrap-up. Command wants it by the book before anyone clears.']];
// transfer orders: passing a district's Final Call earns one, and you choose which district it opens (any you
// haven't opened yet), from the pass screen, the City map or a district line
function xferButtons() { return DISTRICTS.filter((d) => !S.unlocked.includes(d.id)).map((d) => '<button type="button" data-xf="' + d.id + '" title="' + esc(d.unit) + '">Transfer to ' + esc(d.name) + '</button>').join(''); }
function xferTo(d, then) { if (!S.xferOpen || S.unlocked.includes(d)) return false; S.unlocked.push(d); S.xferOpen--; S.home = d; saveS(); closeModal(); if (then) then(); clock = 0; banner('🚓', 'Transfer approved', DISTRICTS[d].name + '. ' + DISTRICTS[d].unit + '.'); travel(d); return true; }
function xferWire(then) { document.querySelectorAll('[data-xf]').forEach((b) => b.onclick = () => xferTo(+b.dataset.xf, then)); }
function finalCall() {
  const m = L.districtMastery(S, W.did); if (!m.ready) { toast('Complete every fact in ' + W.D.name + ' first (' + m.facts.done + '/' + m.facts.total + ').'); return; }
  const cid = sayAs('ic', { name: 'Incident Command', icon: '🛡️', role: W.D.name + ' · Final Call' }), did = W.did;
  music.set && music.start('urgent');
  stagedRun('final' + did, { total: 15, kicker: 'DISTRICT FINAL CALL · ' + W.D.name.toUpperCase(), speakers: ['castillo', 'okonkwo', cid], pick: (k) => L.pickFacts(S, W.D.lessons, k, { exam: true }),
    intro: (run, n) => [['narr', 'Major incident. ' + W.D.name + '. Every unit in the district is rolling.'], ['okonkwo', '(over the radio) ' + S.cs + ', this is your Final Call. Everything you learned in ' + W.D.name + '. ' + n + ' short stages, three questions each. Thirteen of fifteen by the book and you transfer out.'],
      ['choice', [{ t: 'Copy. Show me the scene.', reply: [['castillo', 'Breathe. Slow is smooth. Smooth is fast.']] }, { t: 'Request a moment to check my notes', reply: [['navarro', '(over the radio) You know this. You studied every single fact. Go.']] }], 'Ready?']],
    beat: (i) => [FINAL_BEATS[i % FINAL_BEATS.length]],
    done: (r) => {
      const pass = r.right / r.n >= 13 / 15 - 1e-9; const fresh = pass && !S.cleared.includes(did); if (pass) { if (fresh) S.cleared.push(did); if (fresh && DISTRICTS.some((d) => !S.unlocked.includes(d.id))) S.xferOpen = (S.xferOpen || 0) + 1; stat('finals'); } saveS(); /* a pass earns a transfer: you choose which district */
      const allDone = S.cleared.length >= 5;
      openModal('<div class="sceneHead ' + (pass ? 'done' : 'p1') + '"><b>' + (pass ? 'DISTRICT CLEARED · TRANSFER APPROVED' : 'FINAL CALL · NOT YET') + '</b><h2>' + r.right + ' of ' + r.n + ' by the book</h2><p>' + (pass ? (allDone ? 'Every district cleared. The ' + CHAPTER.exam + ' is open on the City map.' : S.xferOpen ? 'Transfer orders are signed. Choose any district to patrol next:' : 'Every district is already open to you. Patrol any of them from the City map.') : 'You need 13 of 15. Review the facts you missed and come back.') + '</p></div><div class="qAct">' + (pass && !allDone && S.xferOpen ? xferButtons() : '') + '<button type="button" class="' + (pass && !allDone && S.xferOpen ? 'ghost' : '') + '" id="mDone">' + (pass && !allDone && S.xferOpen ? 'Decide later (City map)' : 'Back to patrol') + '</button></div>');
      if (pass) { good(); music.sting('promo'); shake(6, .5); }
      $('mDone').onclick = () => { closeModal(); award(pass ? 300 : 40, pass ? 'district cleared' : 'final call attempt'); if (pass) queueLoot('District cleared: ' + W.D.name, 1, 'r'); };
      xferWire(() => { award(300, 'district cleared'); queueLoot('District cleared: ' + W.D.name, 1, 'r'); });
    } });
}
// after all five districts: the Vehicle Operations Final Exam, facts from the whole chapter, 85% to pass, in stages of three
function chapterExam() {
  const all = [0, 1, 2, 3, 4].flatMap((d) => DISTRICTS[d].lessons); music.start('story');
  const N = L.factCount();
  if (S.runs && S.runs.exam && !S.runs.exam.order) delete S.runs.exam; // a run saved before the exam covered every fact
  stagedRun('exam', { total: N, kicker: 'LAST SHIFT · ' + CHAPTER.exam.toUpperCase(), kick: FIN.kick, speakers: ['castillo', 'okonkwo', 'navarro'], init: (run) => { run.order = L.examOrder(); },
    pick: (k, i, run) => { if (!run.order) run.order = L.examOrder(); return L.examQs(run.order.slice(i * 3, i * 3 + k)); },
    intro: (run, n) => FIN.intro(n, N), beat: (i, n, qs) => FIN.beat(i, n, qs),
    done: (r) => {
      // the score is the exam, unchanged; the ending around it shows who you helped on the way here
      const E = FIN.ending(r), pass = E.pass; if (pass) { S.graduated = Date.now(); stat('exam'); SH.graduated(); } saveS();
      openModal(E.html + (pass ? gradReel() : '') + '<div class="qAct"><button type="button" id="mDone">' + (pass ? 'Carry on' : 'Back to patrol') + '</button></div>');
      if (pass) { music.sting('promo'); shake(8, .6); }
      $('mDone').onclick = () => { closeModal(); award(pass ? 1000 : 50, pass ? 'chapter exam passed' : 'exam attempt'); if (pass) queueLoot(CHAPTER.exam, 1, 'l'); };
    } });
}
function gatePrompt(g) { PREM.buzz('gate');
  const d = DISTRICTS[g.to];
  if (!S.unlocked.includes(g.to) && S.xferOpen) { openModal('<div class="sceneHead"><b>DISTRICT LINE · TRANSFER ORDERS</b><h2>Transfer to ' + esc(d.name) + '?</h2><p>' + esc(d.unit) + '. ' + esc(d.blurb) + ' Your orders let you open any district; this uses them here.</p></div><div class="qAct"><button type="button" data-xf="' + g.to + '">Transfer to ' + esc(d.name) + '</button><button type="button" class="ghost" id="gMap">Choose on the City map</button><button type="button" class="ghost" id="gNo">Stay here</button></div>'); xferWire(); $('gMap').onclick = () => { closeModal(); districtBoard(); }; $('gNo').onclick = closeModal; return; }
  if (!S.unlocked.includes(g.to)) { toast('🔒 ' + d.name + ' is locked. Pass a district\'s Final Call to earn a transfer, then choose where you go.'); return; }
  openModal('<div class="sceneHead"><b>DISTRICT LINE</b><h2>Head into ' + esc(d.name) + '?</h2><p>' + esc(d.unit) + '. ' + esc(d.blurb) + '</p></div><div class="qAct"><button type="button" id="gGo">Patrol ' + esc(d.name) + '</button><button type="button" class="ghost" id="gNo">Stay here</button></div>');
  $('gGo').onclick = () => { closeModal(); travel(g.to); }; $('gNo').onclick = closeModal;
}
function endOfWatch() { if (S.reporter && S.reporter.sh === MEM.shiftNo && !S.reporter.out) { S.reporter.out = { c: SS.calls, r: SS.right, n: SS.answered }; saveS(); } // what the reporter saw goes in the next paper
  scene = {}; const acc = SS.answered ? SS.right / SS.answered : 0, od = S.orders ? S.orders.list.filter((o) => o.done).length : 0;
  const score = acc * .6 + Math.min(SS.calls, 6) / 6 * .25 + od / 3 * .15, grade = score >= .92 ? 'S' : score >= .8 ? 'A' : score >= .65 ? 'B' : score >= .5 ? 'C' : 'D';
  COND.endWatch(); CLOG.push(); stat('shifts'); stat('shift_' + S.shift); stat('grade' + grade); stat('d' + W.did + 'shifts');
  { const ptn = VAR.partner(); if (ptn) WL.partner(ptn.p && ptn.p.name ? ptn.p.name.replace(/^Ofc\. /, '') : 'Castillo', { good: 'has your back now.', even: 'is still making up ' + (ptn.k === 'castillo' ? 'her' : 'his') + ' mind about you.', /* Walsh and Park are men, Castillo a woman: no "their" for one person */ short: 'has gone quiet around you.' }[PART.stance(ptn.k)]); }
  { const ptn = VAR.partner(), out = ptn && PART.endWatch(ptn.k); if (out) { WL.add('partner', out.name + ' asked for a different partner.', out.name + ' asked to ride with someone else. Trust like that takes shifts to build back.'); setTimeout(() => { radio(out.name, out.said); toast('🤝 ' + out.name + ' is sitting out your next two shifts.'); }, 1500); } }
  const ew = WL.close({ sh: MEM.shiftNo, shift: shiftOf().name, district: W.D.name, grade }), hook = HK.pick(), nrHtml = NR.finish(grade, acc); HK.close(hook);
  const said = sgtSays(grade); /* Castillo sums up what you actually did (dialogue rec D32) */ S.lastShift = { sh: MEM.shiftNo, grade, did: said.k }; saveS();
  const note0 = { S: 'Outstanding watch. Castillo actually smiled. Witnesses are unsure.', A: 'Sharp work. The kind of shift people remember.', B: 'Solid shift. Clean up the misses and you\'re there.', C: 'You showed up and did the work. Now do it by the book.', D: 'Rough one. Every officer has them. Review, rest, come back.' }[grade], note = said.t || note0;
  openModal('<div class="rpt"><div class="rptHead"><span>PORT MERIDIAN PD · SHIFT REPORT</span><b>' + esc(shiftOf().name) + ' · ' + esc(W.D.name) + '</b><small>' + esc(S.cs) + ' · ' + esc(unitName(U())) + '</small></div>' +
    '<div class="rptGrid"><div><em>' + SS.calls + '</em><span>Calls cleared</span></div><div><em>' + Math.round(acc * 100) + '%</em><span>Accuracy</span></div><div><em>' + bestCombo + '</em><span>Best streak</span></div><div><em>' + od + '/3</em><span>Shift orders</span></div><div><em>' + SS.rp + '</em><span>RP earned</span></div><div><em>' + esc(L.rankOf(S.xp).name) + '</em><span>Rank</span></div></div>' +
    '<div class="rptGrade g' + grade + '"><span>' + grade + '</span></div><p class="rptNote">' + esc(note) + '</p>' + (gapLog(), workOn()) + WL.html(ew, esc) + HK.html(hook) + rateHtml() + rptMore(addsUp() + nrHtml + LD.endWatch() + REACH.records(SS, bestCombo) + REACH.reportHtml() + masteryLine()) + '</div><div class="qAct"><button type="button" id="eNext">Start next shift</button></div>'); rateWire(grade); rptMoreWire();
  if (S.sound) [523, 659, 784].forEach((f, i) => beep(f, .25, 'triangle', .05, .5 + i * .1));
  $('eNext').onclick = () => { clock = 0; /* the evening plays with the shift already closed: no second end of watch */ OT.choose(() => { if (FX.storm) stat('stormShift'); CAL.advance(); const i = SHIFTS.findIndex((x) => x.id === S.shift); S.shift = SHIFTS[(i + 1) % 3].id; saveS(); clock = 0; closeModal(); load(W.did); award(grade === 'S' ? 120 : grade === 'A' ? 80 : 50, 'full shift · grade ' + grade); queueLoot('End of watch: found in your duty bag', 1, grade === 'S' ? 'r' : grade === 'A' ? 'u' : 'c'); OT.onShiftStart(); SGT.onShiftStart(); HK.onShiftStart(); setTimeout(() => pendingCeremony(() => {}), 600); }); };
}

// "How was that shift?" (PLAN100 item 100): one optional tap at the end of the shift report, never required, never
// asked twice in a row if skipped twice. Kept on the device (playtest log) and, if the player taps one, sent with no
// name: the rating, the grade, the district, the shift number and the build. Off in Settings with the playtest log's
// neighbor "Ask how a shift went".
// the shift report is two screens at most (PLAN100 item 8): the first is the grade, the one thing to work on, end of
// watch with its highlight, the next-shift hook and the rating; the rest (what it added up to, records, within reach,
// mastery) waits behind one button, so the payoff reads at a glance and the details are a tap away
function rptMore(h) { if (!h) return ''; return '<button type="button" class="rptMoreBtn" id="rptMoreBtn" aria-expanded="false">The details \u203a</button><div class="rptMore" id="rptMore" hidden>' + h + '</div>'; }
function rptMoreWire() { const b = $('rptMoreBtn'), m = $('rptMore'); if (!b || !m) return; b.onclick = () => { const open = m.hidden; m.hidden = !open; b.setAttribute('aria-expanded', String(open)); b.textContent = open ? 'Fewer details \u2039' : 'The details \u203a'; beep(open ? 660 : 520, .06, 'triangle', .03); PREM.buzz('tap'); if (open) m.scrollIntoView({ block: 'start', behavior: 'smooth' }); }; }
function rateHtml() { if (S.cfg.rateAsk === false || ((S.rateSkip || 0) >= 2 && (S.stat || {}).shifts % 5)) return ''; return '<div class="rate" id="rateBox"><small>How was that shift?</small><div>' + [['1', '😞', 'Not fun'], ['2', '😐', 'Okay'], ['3', '🙂', 'Good'], ['4', '😄', 'Great']].map(([v, ic, t]) => '<button type="button" data-rate="' + v + '" aria-label="' + t + '">' + ic + '<i>' + t + '</i></button>').join('') + '</div></div>'; }
function rateWire(grade) { const box = $('rateBox'); if (!box) return; let done = false; box.querySelectorAll('[data-rate]').forEach((b) => b.onclick = () => { if (done) return; done = true; const v = +b.dataset.rate; S.rateSkip = 0; (S.rates = S.rates || []).push([MEM.shiftNo, v]); if (S.rates.length > 40) S.rates.shift(); saveS(); box.classList.add('sent'); box.querySelector('small').textContent = v >= 3 ? 'Thanks. Glad it was a good one.' : 'Thanks. That helps make the next one better.'; PREM.buzz('ok'); try { if (globalThis.__ptLog) globalThis.__ptLog('rate', v + ' after a ' + grade + ' shift in ' + DISTRICTS[W.did].name); } catch (e) {} try { if (net && net.rateSend) net.rateSend({ r: v, g: grade, d: W.did, sh: MEM.shiftNo, b: PC_BUILD }); } catch (e) {} });
  const nx = $('eNext'); if (nx) nx.addEventListener('click', () => { if (!done) { S.rateSkip = (S.rateSkip || 0) + 1; saveS(); } }, { once: true, capture: true }); }

// ---------- HUD ----------
// crisp line icons for the bottom bar (drawn, not emoji)
const ICON = {
  key: '<circle cx="8" cy="14" r="4"/><path d="M11 11.5l8.5-8.5M16 6l2.5 2.5M14 8l2 2"/>',
  play: '<path d="M8 5.5v13l10.5-6.5z"/>', star: '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8-4.3-4.1 5.9-.9z"/>', book: '<path d="M4.5 5.5A2 2 0 0 1 6.5 3.5H19v15H6.5a2 2 0 0 0-2 2z"/><path d="M4.5 20.5V5.5M8.5 7.5h6"/>',
  pad: '<rect x="2.5" y="7" width="19" height="10.5" rx="5"/><path d="M7.5 10.5v4M5.5 12.5h4M15 11.5h.01M17.5 13.5h.01"/>', coffee: '<path d="M5 9h11v5.5a4.5 4.5 0 0 1-4.5 4.5h-2A4.5 4.5 0 0 1 5 14.5z"/><path d="M16 10.5h1.5a2.5 2.5 0 0 1 0 5H16M8 3.5v2.5M11 3.5v2.5"/>',
  dumbbell: '<path d="M6.5 7v10M17.5 7v10M3.5 9.5v5M20.5 9.5v5M6.5 12h11"/>', shirt: '<path d="M8.5 4l-5 3 2 4 2-1v10h9V10l2 1 2-4-5-3a3.5 3.5 0 0 1-7 0z"/>', bars: '<path d="M5 20V12M12 20V5M19 20v-5"/>',
  cal: '<rect x="4" y="5.5" width="16" height="15" rx="2.5"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4M9 15l2 2 4-4"/>', city: '<path d="M3.5 20.5h17M5.5 20.5V9l5-3v14.5M10.5 20.5V4.5l8 3.5v12.5"/><path d="M13.5 10h2M13.5 13h2M13.5 16h2M7.5 12h1M7.5 15h1"/>',
  trophy: '<path d="M8 4.5h8v5a4 4 0 0 1-8 0z"/><path d="M8 6.5H5a3 3 0 0 0 3 4M16 6.5h3a3 3 0 0 1-3 4M12 13.5v3.5M8.5 20.5h7l-1-3.5h-5z"/>', puzzle: '<path d="M9.5 4.5h5v2.5a1.5 1.5 0 0 0 3 0V4.5h2v5h-2.5a1.5 1.5 0 0 0 0 3h2.5v7h-15v-7h2.5a1.5 1.5 0 0 0 0-3H4.5v-5h5z"/>',
  rival: '<circle cx="9" cy="8" r="3.5"/><path d="M3 20a6 6 0 0 1 12 0M16 4.5v8M16 4.5l4 1.6-4 1.6"/>', podium: '<path d="M9 9.5h6v11H9zM3.5 13.5H9v7H3.5zM15 15.5h5.5v5H15zM12 3.5l.9 1.8 2 .3-1.4 1.4.3 2-1.8-1-1.8 1 .3-2-1.4-1.4 2-.3z"/>',
  folder: '<path d="M3.5 7.5a2 2 0 0 1 2-2h4l2 2.5h7a2 2 0 0 1 2 2v8.5a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/>', grid: '<rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/>',
  heart: '<path d="M12 20s-7.5-4.5-7.5-10A4.3 4.3 0 0 1 12 7.3 4.3 4.3 0 0 1 19.5 10c0 5.5-7.5 10-7.5 10z"/>', camera: '<path d="M4 8.5a2 2 0 0 1 2-2h2.5l1.5-2h4l1.5 2H18a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><circle cx="12" cy="13" r="3.5"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 3.5v2.5M12 18v2.5M3.5 12H6M18 12h2.5M6 6l1.8 1.8M16.2 16.2L18 18M6 18l1.8-1.8M16.2 7.8L18 6"/>', keys: '<rect x="3" y="7" width="18" height="10.5" rx="2"/><path d="M6.5 10.5h.01M9.5 10.5h.01M12.5 10.5h.01M15.5 10.5h.01M17.5 10.5h.01M7.5 14h9"/>',
  screen: '<rect x="3.5" y="4.5" width="17" height="11.5" rx="2"/><path d="M9 20h6M12 16v4"/>', cloud: '<path d="M7 18.5a4.5 4.5 0 0 1-.5-9 6 6 0 0 1 11.5 1.5A3.8 3.8 0 0 1 17.5 18.5z"/><path d="M12 11v5M9.8 13.2L12 11l2.2 2.2"/>',
  redo: '<path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3"/><path d="M19.5 4.5v4h-4"/>', flag: '<path d="M5.5 21V4M5.5 4.5h11l-2 4 2 4h-11"/>', power: '<path d="M12 3.5v8"/><path d="M7 6.5a7.5 7.5 0 1 0 10 0"/>',
  radio: '<rect x="3.5" y="8.5" width="17" height="11.5" rx="2.5"/><path d="M7 8.5l9-5M7.5 14h.01M7.5 16.5h.01M10.5 12.5h6v5h-6z"/>', eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
  idcard: '<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><circle cx="8.5" cy="11" r="2"/><path d="M5.5 16a3 3 0 0 1 6 0M14 10h4M14 13.5h3"/>', chat: '<path d="M4.5 5.5h15v10h-9l-4.5 3.5v-3.5H4.5z"/><path d="M8.5 10.5h7"/>', badge: '<path d="M12 3l7 3v5.5c0 4.5-3 8-7 9.5-4-1.5-7-5-7-9.5V6z"/><path d="M9.5 12l2 2 3.5-3.5"/>',
  car: '<path d="M5 16h14M6.5 16l1.4-5.2A2 2 0 0 1 9.8 9.3h4.4a2 2 0 0 1 1.9 1.5L17.5 16"/><rect x="3.5" y="13" width="17" height="5" rx="1.6"/><circle cx="7.5" cy="18.5" r="1.6"/><circle cx="16.5" cy="18.5" r="1.6"/><path d="M10 6.5h4M12 4.5v2"/>',
  walk: '<circle cx="13" cy="4.5" r="1.8"/><path d="M12.5 8l-2.5 5 3 2.5 1 5M10 13l-2.5 7M12.5 8l3 3.5 3 .5M12.5 8L9 9.5 7.5 12.5"/>',
  anchor: '<circle cx="12" cy="5" r="2"/><path d="M12 7v13M8 10h8M4.5 13.5A7.5 7.5 0 0 0 12 20a7.5 7.5 0 0 0 7.5-6.5"/>',
  comms: '<rect x="6" y="7" width="12" height="14" rx="2"/><path d="M9 3l3 4M9 11h6M9 14h6M9 17h3"/><circle cx="15" cy="17" r=".6"/>',
  target: '<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="2.5"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3"/>',
  locker: '<path d="M8 7V5.5A2.5 2.5 0 0 1 10.5 3h3A2.5 2.5 0 0 1 16 5.5V7"/><rect x="4.5" y="7" width="15" height="13.5" rx="3"/><path d="M4.5 12.5h15M10.5 12.5v2.5h3v-2.5"/>',
  map: '<path d="M3.5 6.5l5.5-2.5 6 2.5 5.5-2.5v13.5l-5.5 2.5-6-2.5-5.5 2.5z"/><path d="M9 4v13.5M15 6.5V20"/>',
  sound: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>',
  mute: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/>',
  menu: '<path d="M4.5 7h15M4.5 12h15M4.5 17h15"/>'
};
const ico = (k) => '<svg viewBox="0 0 24 24" aria-hidden="true">' + ICON[k] + '</svg>';
// desktop: the action bar has keyboard shortcuts, shown as small key caps on the buttons
const BAR_KEYS = { c: 'bCar', r: 'bRadio', f: 'bMe', k: 'bLock', m: 'bMap', x: 'bX' };
addEventListener('keydown', (e) => { if (e.ctrlKey || e.metaKey || e.altKey || (e.target.closest && e.target.closest('input,textarea,select'))) return; const id = BAR_KEYS[(e.key || '').toLowerCase()]; if (!id || ATTRACT || !$('start').hidden || !$('modal').hidden || !$('dlg').hidden || !fe().hidden) return; const b = $(id); if (b && b.offsetParent) { b.click(); e.preventDefault(); } });
function setIcons() { Object.entries(BAR_KEYS).forEach(([k, id]) => { const b = $(id); if (b) b.dataset.k = k.toUpperCase(); }); { const b = $('bPause'); if (b) b.dataset.k = 'Esc'; } [['bRadio', 'comms', 'Comms'], ['bMe', 'target', 'Center'], ['bLock', 'locker', 'Locker'], ['bMap', 'map', 'Map'], ['bPause', 'menu', 'Menu']].forEach(([id, k, t]) => { const b = $(id); if (!b) return; const badge = b.querySelector('.bBadge'); b.innerHTML = '<i>' + ico(k) + '</i><span>' + t + '</span>'; if (badge) b.appendChild(badge); }); }
// the HUD writes only what changed (it used to rebuild the Car and Sound buttons and reset every label on each call)
const hw = (id, k, v) => { const e = $(id); if (e && e['_hw' + k] !== v) { e['_hw' + k] = v; if (k[0] === '-') e.style.setProperty(k, v); else e[k] = v; } return e; };
let MAST0 = null;
function hud() { streakHud(false);
  const r = L.rankOf(S.xp), m = L.districtMastery(S, W.did);
  hw('hCs', 'textContent', U().icon + ' ' + (S.fto ? 'FTO · ' : '') + S.cs); hw('hUnit', 'textContent', unitName(U())); hw('hUnit', '--uc', U().color); { const rf0 = L.rankFull(S.xp); FEEL.rankLine(S.title ? '🏷️ ' + S.title + ' · ' : '', rf0.tierName + ' · Rank ' + rf0.rank + (rf0.stars ? '+' + rf0.stars : '') + masteryStars(), S.xp, S.cash || 0); const hr = $('hRank'); if (hr && rf0.rank >= 100) hr.title = rf0.label + (masteryStars() ? ' · ' + masteryStars().replace(/^ · /, '') + ' lessons mastered' : ''); } /* compact on the HUD: Rank 100+7 means seven service stars past 100 */ { const rf = L.rankFull(S.xp), nx = rf.rank + 1, el = $('hRank'); if (el && rf.rank < 100) { const t = 'Next: Rank ' + nx + ' at ' + rf.hi + ' RP · +$' + (10 + nx * 3) + ' stipend' + (nx % 10 === 1 ? ' · a new tier and its ceremony' : nx % 5 === 0 ? ' · something for your locker' : ''); if (el.title !== t) el.title = t; } } /* the next rank's reward, visible (L6) */
  hw('hDist', 'textContent', inside ? W.name : W.D.name); hw('hDist', '--dc', W.D.color);
  // the mastery ring fills (it's an animated property) and flashes when you learn something in this district
  { if (FACTD0 != null && FACTD0.did === W.did && m.facts.done > FACTD0.n && !CUT && !ATTRACT) { const [ix, iy] = iso(P.x, P.y); FEEL.fly(30, innerWidth / 2 + (ix - cam.x) * cam.z, innerHeight / 2 + (iy - cam.y) * cam.z - 44 * cam.z, 'hMast', 'fact'); } FACTD0 = { did: W.did, n: m.facts.done }; } /* a fact learned flies to the district's facts meter (PLAN100 item 25) */
  { const pc = Math.round(m.pct * 100); hw('hMast', '--mp', String(pc)); hw('hMastN', 'textContent', Math.floor(m.pct * 100) + '%'); hw('hMast', 'title', m.facts.done + ' of ' + m.facts.total + ' facts in ' + W.D.name);
    if (MAST0 && MAST0.d === W.did && pc > MAST0.p) { const e = $('hMast'); e.classList.remove('gain'); requestAnimationFrame(() => e.classList.add('gain')); } MAST0 = { d: W.did, p: pc }; }
  { const k = U().ride.kind, lab = P.boat ? 'Dock' : P.inCar ? 'Exit' : RIDE() === 'moto' ? 'Moto' : RIDE() === 'bike' ? 'Bike' : RIDE() === 'horse' ? 'Horse' : k === 'van' ? 'Van' : k === 'armored' || k === 'truck' ? 'Truck' : k === 'suv' ? 'SUV' : 'Car'; hw('bCar', 'innerHTML', '<i>' + ico(P.boat ? 'anchor' : P.inCar ? 'walk' : 'car') + '</i><span>' + lab + '</span>'); } $('bCar').classList.toggle('on', P.inCar || P.boat);
  ptnHud(); hw('bSnd', 'innerHTML', '<i>' + ico(S.sound ? 'sound' : 'mute') + '</i><span>Sound</span>'); if (!setIcons.done) { setIcons.done = 1; setIcons(); }
}
// your partner's trust, on the HUD: who is riding with you, how much they trust you, and a pulse when it moves
const ptnName = (pt) => (pt.p && pt.p.name ? pt.p.name.replace(/^Ofc\. /, '').split(' ').pop() : 'Castillo');
const PTN_WORD = { good: 'has your back', even: 'still deciding', short: 'keeping distance' };
function ptnHud(pulse) { const el = $('hPtn'); if (!el) return; const pt = VAR.partner(); if (!pt || inside && !pulse) { if (!el.hidden) el.hidden = true; return; }
  const t = PART.trust(pt.k), st = PART.stance(pt.k), key = pt.k + t; if (el.hidden) el.hidden = false; if (el.dataset.k !== key) { el.dataset.k = key;
    el.innerHTML = '<b>' + esc(ptnName(pt)) + '</b><u class="pip">' + [1, 2, 3, 4, 5].map((i) => '<i class="' + (t >= i * 20 - 10 ? 'on' : '') + '"></i>').join('') + '</u><em>' + PTN_WORD[st] + '</em>'; el.className = 'hPtn ' + st; el.title = ptnName(pt) + ' trusts you ' + t + ' of 100'; }
  if (pulse && PART.last) { const L0 = PART.last; replay(el, L0.d > 0 ? 'up' : 'dn', ['up', 'dn']); if (L0.d > 0 && !CUT && W) { const [ix, iy] = iso(P.x, P.y); FEEL.fly(L0.d * 6, innerWidth / 2 + (ix - cam.x) * cam.z, innerHeight / 2 + (iy - cam.y) * cam.z - 44 * cam.z, 'hPtn', 'trust'); } } } /* trust earned flies to the partner's pips (PLAN100 item 25) */
function hudClock() { const t = (shiftOf().start * 60 + Math.floor(clock)) % 1440; const s = String(Math.floor(t / 60)).padStart(2, '0') + String(t % 60).padStart(2, '0') + ' hrs'; const el = $('hClock'); if (el.dataset.s !== s + EVT.WX.label) (el.dataset.s = s + EVT.WX.label, el.textContent = shiftOf().name + ' · ' + s + (EVT.WX.label ? ' ' + EVT.WX.label.split(' ')[0] : '')); }
const feed = [];
function radio(who, msg) { if (who === 'Dispatch' && typeof msg === 'string' && !/^All units/.test(msg)) { const g = S.recentG || []; const bad = g.length >= 2 && g.slice(-2).every((x) => /[CD]/.test(x)), good = g.length >= 2 && g.slice(-2).every((x) => /[SA]/.test(x)); if (bad) msg = msg.replace(/^Copy,\s*/, '').replace(/\s*(Thanks|Nice work|Good work)[^.]*\.?$/i, ''); else if (good && Math.random() < .3 && msg.length < 120) msg += ' ' + freshLine('dWarm', ['Nice work today.', 'Good to hear your voice.', 'Keep it up out there.']); } /* the radio tightens and warms (dialogue rec D7) */ { const rf = L.rankFull(S.xp); if (who === 'Dispatch' && rf.tier >= 2 && S.cs && typeof msg === 'string' && msg.indexOf(S.cs) === 0 && Math.random() < .35) msg = rf.tierName + ' ' + msg; } /* people use your rank once you hold it (L5) */ feed.push([who, msg]); CS.radio(); CASE.radio(who, msg); /* the case file keeps your radio log */
  // small gestures: your officer keys the shoulder mic when you talk or dispatch calls your number, and the radio button blinks
  if (S.cs && (who === S.cs || String(msg).indexOf(S.cs) >= 0)) MICT = performance.now() + 1700;
  replay($('bRadio'), 'rx'); while (feed.length > 30) feed.shift(); const el = $('radio'); el.innerHTML = feed.slice(-3).map((f) => '<div><b>' + esc(f[0]) + ':</b> ' + esc(f[1]) + '</div>').join(''); /* the shift orders follow the radio box through a ResizeObserver, which reads after layout instead of forcing one per radio line */ }
// desktop HUD (owner's call, 2026-11-30: nothing overlaps): the top cards grow with the desktop UI zoom and with what
// they show, so the radio feed, the minimap, its explored tag, the saving mark and the toast are placed under the cards
// they belong to, measured when a card changes size (ResizeObserver), never per frame. The phone HUD lays out in CSS
function placeTop() { if (PH.on()) return; const me = document.querySelector('.hTop .hMe'), sh = document.querySelector('.hTop .hShift'); if (!me || !sh) return;
  const zm = (e) => parseFloat(getComputedStyle(e).zoom) || 1, A = me.getBoundingClientRect(), B = sh.getBoundingClientRect(), r = $('radio'), mw = document.querySelector('.mini'), ex = $('hExp'), sv = $('saving'), to = $('toast');
  if (r && A.height) r.style.top = Math.round((A.bottom + 6) / zm(r)) + 'px';
  let low = B.bottom; if (mw && B.height) { mw.style.top = Math.round((B.bottom + 10) / zm(mw)) + 'px'; const m = mw.getBoundingClientRect(); if (m.height) low = m.bottom; }
  if (ex && B.height) ex.style.top = Math.round((low + 8) / zm(ex)) + 'px';
  if (sv && B.width) { sv.style.right = Math.round(innerWidth - B.left + 10) + 'px'; sv.style.top = Math.round(B.top + 8) + 'px'; } /* beside the clock card, not on it */
  if (to && r) { const rb = r.getBoundingClientRect(); to.style.top = Math.round(Math.max(196, A.bottom + 10, rb.height ? rb.bottom + 10 : 0)) + 'px'; }
  const qt = $('qTrack'); if (qt) { qt._lk = null; /* and re-measures on its next tick */ if (!qt.hidden && ex) { const eb = ex.getBoundingClientRect(); if (eb.height) qt.style.top = Math.round(eb.bottom + 8) + 'px'; } } placeOrders(); }
function placeOrders() { const r = $('radio'), o = $('orders'); if (!r || !o || PH.on()) return; /* phone HUD lays these out in CSS: no forced layout per radio line */ const b = r.getBoundingClientRect(); o.style.top = Math.max(b.bottom + 6, 0) + 'px'; const g = $('goalHud'); if (g && !g.hidden) { const ob = o.getBoundingClientRect(); g.style.top = Math.round(Math.max(ob.bottom, b.bottom) + 6) + 'px'; } }
addEventListener('resize', placeTop); if (window.ResizeObserver && $('radio')) { const ro = new ResizeObserver(() => placeTop()); ro.observe($('radio')); document.querySelectorAll('.hTop .hCard').forEach((c) => ro.observe(c)); } setTimeout(placeTop, 0);
const toastQ = []; let toastOn = false;
function toast(t) { if (toastOn && $('toast').dataset.t === t) return; if (toastQ.indexOf(t) >= 0) return; if (toastQ.length >= 3) toastQ.shift(); toastQ.push(t); pumpToast(); }
/* a toast never sits on top of what it's telling you about: if the neighbor at work (or you) would be under it, it drops to just above the bottom bar, and follows while it's up */
let TDT = 0, TDS = null;
function toastDodge() { const el = $('toast'); clearTimeout(TDT); if (el.hidden || !toastOn) return; const cc = $('callCard'), ccOn = !!(cc && !cc.hidden && cc.offsetParent), key = el.textContent + '|' + ccOn + '|' + innerWidth + 'x' + innerHeight;
  /* both spots are measured once per toast (or when the call card or the window changes), not every check: the checks themselves read no layout */
  if (!TDS || TDS.key !== key) { const was = el.classList.contains('low'); el.classList.remove('low'); el.style.bottom = ''; const hi = el.getBoundingClientRect(); const bot = ccOn ? innerHeight - cc.getBoundingClientRect().top + 8 + 'px' : ''; el.style.bottom = bot; el.classList.add('low'); const lo = el.getBoundingClientRect(); el.classList.toggle('low', was); if (!was) el.style.bottom = ''; TDS = { key, hi, lo, bot }; }
  const spots = [[P.x, P.y]], cw = REC.crew; if (cw) spots.unshift([cw.x, cw.y]); const rc = cvRect(), hm = 70 * cam.z;
  const hit = (r) => spots.some(([x, y]) => { const [ix, iy] = iso(x, y), sx = rc.left + rc.width / 2 + (ix - cam.x) * cam.z, sy = rc.top + rc.height / 2 + (iy - cam.y) * cam.z; return sx > r.left - 20 && sx < r.right + 20 && sy - hm < r.bottom + 8 && sy + 8 > r.top; });
  const low = el.classList.contains('low'), up = hit(TDS.hi), lo = up && !hit(TDS.lo) ? true : !up ? false : low;
  if (lo !== low) { el.classList.toggle('low', lo); el.style.bottom = lo ? TDS.bot : ''; } else if (lo && el.style.bottom !== TDS.bot) el.style.bottom = TDS.bot;
  TDT = setTimeout(toastDodge, 300); }
/* the canvas fills the window, so its box only changes on resize */
let CVR = null; const cvRect = () => CVR || (CVR = cv.getBoundingClientRect()); addEventListener('resize', () => { CVR = null; });
let TCW = 0;
function pumpToast() { if (toastOn || !toastQ.length) return; if (document.querySelector('.tCard')) { clearTimeout(TCW); TCW = setTimeout(pumpToast, 600); return; } /* a toast waits for a title card to finish instead of printing over its words */ const el = $('toast'); el.textContent = el.dataset.t = toastQ.shift(); el.hidden = false; toastOn = true; toastDodge(); clearTimeout(toastT); toastT = setTimeout(() => { el.hidden = true; toastOn = false; setTimeout(pumpToast, 250); }, toastQ.length ? 2600 : 3800); }
$('bCar').onclick = () => { if (inside) { toast('Head outside first. The door is the glowing spot by the exit.'); return; } if (P.boat) exitBoat(); else if (P.inCar) exitCar(); else if (pcar) { if (Math.hypot(pcar.x - P.x, pcar.y - P.y) < 2.2) enterCar(); else { toast('Walking back to your ' + U().ride.label.toLowerCase() + '.'); goTo(pcar.x, pcar.y, enterCar); } } };
$('bMap').onclick = () => FMAP.open(); { const mn = $('mini'); if (mn) { mn.style.cursor = 'pointer'; mn.onclick = () => FMAP.open(); } } /* the full map, from the bar or a tap on the minimap */ $('bLock').onclick = locker;
$('bPause').onclick = () => pauseMenu();
$('bSnd').onclick = () => { S.sound = !S.sound; saveS(); hud(); if (S.sound) { audio(); music.start(moodNow()); } else music.stop(); };
$('bMe').onclick = () => { cam.free = false; }; { const mm = document.querySelector('.mini'); if (mm) mm.addEventListener('click', () => { cam.free = false; }); }
// X6 (busy): dispatch stops sending you calls. X8 (available): back in the rotation.
function statusBtn() { const b = $('bX'); if (!b) return; b.classList.toggle('busy', !!S.x6); b.innerHTML = '<i class="xCode">' + (S.x6 ? 'X6' : 'X8') + '</i><span><em class="lg">' + (S.x6 ? 'Busy' : 'Available') + '</em><em class="sm">' + (S.x6 ? 'Busy' : 'Avail') + '</em></span>'; b.title = S.x6 ? 'X6 (Busy): no calls. Tap to go X8 (Available).' : 'X8 (Available): taking calls. Tap to go X6 (Busy).'; }
function setStatus(busy) {
  if (busy && call && call.accepted) { toast('Clear your current call before going X6.'); return; }
  S.x6 = !!busy; saveS(); chirp(); statusBtn();
  if (busy) { radio(S.cs, S.cs + ', out of service for a few.'); /* rec 83: plain words on the air, the code stays on the button */ if (call) { call = null; callCard(); } setTimeout(() => radio('Dispatch', 'Copy, ' + S.cs + ', out of service. Holding your calls.'), 900); if (net) net.status('busy'); }
  else { radio(S.cs, S.cs + ', back in service.'); nextCall = Math.min(nextCall, 10); setTimeout(() => radio('Dispatch', 'Copy, ' + S.cs + ', back in service.'), 900); if (net) net.status('patrol'); }
}
if ($('bX')) { $('bX').onclick = () => setStatus(!S.x6); statusBtn(); }
$('zIn').onclick = () => setZoom(cam.zUser * 1.2, true); $('zOut').onclick = () => setZoom(cam.zUser / 1.2, true);
$('bRadio').onclick = () => { const m = $('quick'); m.hidden = !m.hidden; $('bRadio').classList.remove('ping'); if (!m.hidden) { commsPanel(); setTimeout(() => { if (innerWidth > 700) { const i = $('chIn'); if (i) i.focus(); } }, 50); } };

// ---------- district chat ----------
// in the radio feed, as bubbles over each cadet, and in the Radio panel with history and quick replies
const CHAT = { list: [], seen: new Set(), last: 0, muted: new Set(JSON.parse((() => { try { return localStorage.getItem('patrolcity:muted') || '[]'; } catch (e) { return '[]'; } })())) };
const BAD = /\b(f+u+c+k+\w*|s+h+i+t+\w*|b+i+t+c+h+\w*|a+s+s+h+o+l+e+\w*|d+a+m+n+\w*|c+u+n+t+\w*|d+i+c+k+\w*|p+u+s+s+y+\w*|b+a+s+t+a+r+d+\w*|n+i+g+g+\w*|f+a+g+\w*|r+e+t+a+r+d+\w*|w+h+o+r+e+\w*|s+l+u+t+\w*)\b/gi;
const clean = (t) => String(t).replace(BAD, (w) => w[0] + '*'.repeat(Math.max(2, w.length - 1)));
function chatIn(all) {
  const rows = Object.keys(all).map((k) => Object.assign({ k }, all[k])).filter((m) => m && m.m && m.t).sort((a, b) => a.t - b.t).slice(-60);
  rows.forEach((m) => {
    if (CHAT.seen.has(m.k)) return; CHAT.seen.add(m.k); CHAT.list.push(m); if (CHAT.list.length > 60) CHAT.list.shift();
    if (CHAT.muted.has(m.u)) return; const fresh = N0() - m.t < 60000;
    if (fresh) { radio(m.c, clean(m.m)); const o = others[m.u]; if (o) { o.say = clean(m.m); o.sayAt = performance.now(); } if (m.u !== myUid) { const b = $('bRadio'); if (b && $('quick').hidden) b.classList.add('ping'); } }
  });
  if (!$('quick').hidden && COMMS.tab === 'd') commsPanel();
}
function chatSend(text) {
  text = String(text || '').replace(/\s+/g, ' ').trim().slice(0, 140); if (!text) return;
  if (Date.now() - CHAT.last < 2500) { toast('Easy on the radio. One message every few seconds.'); return; }
  CHAT.last = Date.now(); const m = clean(text);
  if (net && net.chatSend) net.chatSend(m, S.cs, S.shift); else radio(S.cs, m);
  SELF_SAY.text = m; SELF_SAY.at = performance.now(); chirp();
}
const SELF_SAY = { text: '', at: 0 };

// ---------- comms: district, city-wide, squad and direct messages, plus people and squads ----------
const COMMS = { tab: 'd', city: { list: [], seen: new Set() }, sq: { list: [], seen: new Set() }, dm: {}, dmOpen: null, inbox: {}, invites: {}, squad: null, unread: { d: 0, c: 0, s: 0, m: 0 }, started: false, sqStop: null, sqChatStop: null, cityStop: null, sqT: 0 };
S.squad = S.squad || null; S.dmRead = S.dmRead || {}; S.contacts = S.contacts || {};
const MAXSQ = 4;
function rankIdx() { let i = 0; RANKS.forEach((r, k) => { if (S.xp >= r[0]) i = k; }); return i; }
// discipline: down one rank (the RP sits at the bottom of the rank below)
function demote() { const i = rankIdx(); if (i <= 0) return null; S.xp = RANKS[i - 1][0]; saveS(); return RANKS[i - 1][1]; }
function stat(k, n) { if (/^callGrade[SABCD]$/.test(k) && typeof PREM !== 'undefined') { PREM.onCall(k.slice(9)); PACE.onGrade(k.slice(9)); } if (k === 'mgwin') ACAD.weekAdd('w', 1); S.stat = S.stat || {}; S.stat[k] = (S.stat[k] || 0) + (n == null ? 1 : n); }
const sqCode = () => { const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let c = ''; for (let i = 0; i < 6; i++) c += A[Math.floor(Math.random() * A.length)]; return c; };
const tagFrom = (n) => (String(n).toUpperCase().replace(/[^A-Z0-9 ]/g, '').split(/\s+/).filter(Boolean).map((w) => w[0]).join('') || 'SQD').slice(0, 4).padEnd(2, 'X');
const meInfo = () => ({ c: S.cs, u: S.unit, r: L.rankFull(S.xp).label, d: W && W.did != null ? (inside ? inside.O.W.did : W.did) : 0, s: S.shift, st: call && call.accepted ? 'call' : 'patrol' });
function commsJoin() {
  if (!net || !net.listen) return;
  if (S.squad) net.squadTag(S.squad.code, S.squad.tag);
  if (COMMS.started) return; COMMS.started = true;
  COMMS.cityStop = net.listen(net.cityPath(), (all) => chanIn('c', all), 60);
  net.listen(net.inboxPath(), (all) => { COMMS.inbox = all; Object.keys(all).forEach((u) => { const m = all[u]; if (!m) return; S.contacts[u] = m.c; if (m.t > (S.dmRead[u] || 0) && N0() - m.t < 6e5 && !(COMMS.tab === 'm' && COMMS.dmOpen === u && !$('quick').hidden)) { if (!COMMS.dmToast || COMMS.dmToast[u] !== m.t) { COMMS.dmToast = COMMS.dmToast || {}; COMMS.dmToast[u] = m.t; radio('DM · ' + m.c, clean(m.m)); chirp(); } } }); badge(); if (!$('quick').hidden && COMMS.tab === 'm') commsPanel(); });
  net.listen(net.invPath(), (all) => { COMMS.invites = all; Object.keys(all).forEach((u) => { const v = all[u]; if (v && N0() - v.t < 6e5 && !(COMMS.seenInv || {})[u + v.t]) { COMMS.seenInv = COMMS.seenInv || {}; COMMS.seenInv[u + v.t] = 1; inviteCard(u, v); } }); badge(); });
  if (S.squad) squadListen(S.squad.code);
}
function chanIn(key, all) {
  const C = COMMS[key === 'c' ? 'city' : 'sq'], rows = Object.keys(all).map((k) => Object.assign({ k }, all[k])).filter((m) => m && m.m && m.t).sort((a, b) => a.t - b.t).slice(-60);
  rows.forEach((m) => { if (C.seen.has(m.k)) return; C.seen.add(m.k); C.list.push(m); if (C.list.length > 60) C.list.shift(); if (CHAT.muted.has(m.u) || m.u === myUid) return; S.contacts[m.u] = m.c;
    if (N0() - m.t < 60000) { radio((key === 'c' ? 'City · ' : (S.squad ? '[' + S.squad.tag + '] ' : '')) + m.c, clean(m.m)); if ($('quick').hidden || COMMS.tab !== key) { COMMS.unread[key]++; badge(); } } });
  if (!$('quick').hidden) commsPanel();
}
function badge() {
  const dmU = Object.keys(COMMS.inbox).filter((u) => COMMS.inbox[u] && COMMS.inbox[u].t > (S.dmRead[u] || 0)).length; COMMS.unread.m = dmU;
  const inv = Object.keys(COMMS.invites).filter((u) => COMMS.invites[u]).length, n = COMMS.unread.c + COMMS.unread.s + dmU + inv, b = $('bRadio'); if (!b) return;
  let el = b.querySelector('.bBadge'); if (!el) { el = document.createElement('em'); el.className = 'bBadge'; b.appendChild(el); } el.textContent = n > 9 ? '9+' : n; el.hidden = !n;
}
// ---- squads ----
function squadListen(code) {
  if (COMMS.sqStop) COMMS.sqStop(); if (COMMS.sqChatStop) COMMS.sqChatStop(); COMMS.sq = { list: [], seen: new Set() };
  // two small listeners (squad info and members) instead of the whole squad tree, which also holds every day's chat and the weekly records
  const part = {}, onSq = (v) => {
    const i = v.i, m = v.m || {};
    if (!i || !m[myUid]) { if (S.squad && S.squad.code === code && COMMS.squad) { toast('You are no longer in ' + (S.squad.name || 'your squad') + '.'); squadDrop(); } else if (!i) squadDrop(); return; }
    const first = !COMMS.squad; COMMS.squad = { code, i, m }; S.squad = { code, name: i.n, tag: i.g, lead: i.l === myUid }; saveS(); net.squadTag(code, i.g); if (first) COOP.squadWatch();
    if (first) radio('[' + i.g + '] Squad', 'Squad channel open. ' + Object.keys(m).length + ' member' + (Object.keys(m).length === 1 ? '' : 's') + '.');
    if (!$('quick').hidden && (COMMS.tab === 's' || COMMS.tab === 'p')) commsPanel();
  }, both = () => { if ('i' in part && 'm' in part) onSq(part); };
  const s1 = net.listen('mmo/sq/' + code + '/i', (v) => { part.i = v && v.n ? v : null; both(); }), s2 = net.listen('mmo/sq/' + code + '/m', (v) => { part.m = v || {}; both(); });
  COMMS.sqStop = () => { s1(); s2(); };
  COMMS.sqChatStop = net.listen(net.sqChatPath(code), (all) => chanIn('s', all), 60);
  net.sqBeat(code, meInfo());
}
function squadDrop() { if (COMMS.sqStop) COMMS.sqStop(); if (COMMS.sqChatStop) COMMS.sqChatStop(); COMMS.sqStop = COMMS.sqChatStop = null; COMMS.squad = null; S.squad = null; saveS(); if (net) net.squadTag(null, null); if (!$('quick').hidden) commsPanel(); }
async function squadCreate(name) {
  if (!net) return toast('Squads need a connection.'); name = clean(String(name || '').trim()).slice(0, 24); if (name.length < 2) return toast('Give your squad a name (2 to 24 letters).');
  const code = sqCode(), tag = tagFrom(name);
  try { await net.sqCreate(code, name, tag); await net.sqJoin(code, meInfo()); } catch (e) { return toast('Could not create the squad. Try again.'); }
  S.squad = { code, name, tag, lead: true }; saveS(); stat('squadMade'); squadListen(code); music.sting('accept'); banner('🛡️', 'Squad formed: ' + name + ' [' + tag + ']', 'Share code ' + code + ' or invite cadets from People.');
}
async function squadJoin(code, from) {
  if (!net) return toast('Squads need a connection.'); code = String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (code.length !== 6) return toast('Squad codes are 6 letters and numbers.');
  if (S.squad && S.squad.code === code) return toast('You are already in this squad.');
  let v = null; try { v = await net.sqGet(code); } catch (e) {}
  if (!v || !v.i) return toast('No squad found with code ' + code + '.');
  if (Object.keys(v.m || {}).length >= MAXSQ) return toast(v.i.n + ' is full (' + MAXSQ + ' cadets).');
  if (S.squad) await squadLeave(true);
  try { await net.sqJoin(code, meInfo()); } catch (e) { return toast('Could not join. Try again.'); }
  if (from) net.invClear(from); S.squad = { code, name: v.i.n, tag: v.i.g, lead: false }; saveS(); stat('squadJoin'); squadListen(code); music.sting('accept');
  banner('🛡️', 'Joined ' + v.i.n + ' [' + v.i.g + ']', 'Squad channel is open. Stay close for the squad RP bonus.');
  net.post(net.sqChatPath(code), { c: S.cs, m: S.cs + ' joined the squad.' });
}
async function squadLeave(quiet) {
  if (!S.squad || !net) return; const sq = COMMS.squad, code = S.squad.code;
  if (sq && sq.i.l === myUid) { const rest = Object.keys(sq.m).filter((u) => u !== myUid); if (rest.length) { try { await net.sqLead(code, rest[0]); } catch (e) {} } }
  try { await net.sqLeave(code); } catch (e) {} squadDrop(); if (!quiet) toast('You left the squad.');
}
function nearSquad() { if (!S.squad) return 0; let n = 0; eachOther((k, o) => { if (o.g === S.squad.code && Math.hypot(o.rx - P.x, o.ry - P.y) < 16) n++; }); return n; }
function squadMult() { return nearSquad() ? 1 + .1 + gp('rpSquad') / 100 : 1; }
function squadTick(dt) {
  if (!S.squad || !net) { const sq = $('sqChip'); if (sq && !sq.hidden) sq.hidden = true; return; } COMMS.sqT -= dt; if (COMMS.sqT <= 0) { COMMS.sqT = 25; net.sqBeat(S.squad.code, meInfo()); }
  const n = nearSquad(), el = $('sqChip'); if (!el) return; if (el.hidden !== !n) el.hidden = !n; if (n) { const tx = '🛡️ Squad +' + Math.round((squadMult() - 1) * 100) + '% RP'; if (el.textContent !== tx) el.textContent = tx; }
}
function inviteCard(from, v) {
  const el = $('invCard'); if (!el) return;
  el.innerHTML = '<span>📨</span><div><b>' + esc(v.c) + '</b> invited you to <b>' + esc(v.n) + (v.g ? ' [' + esc(v.g) + ']' : '') + '</b></div><button type="button" id="ivY">Join</button><button type="button" class="ghost" id="ivN">Decline</button>';
  el.hidden = false; chirp();
  $('ivY').onclick = () => { el.hidden = true; squadJoin(v.s, from); }; $('ivN').onclick = () => { el.hidden = true; net.invClear(from); delete COMMS.invites[from]; badge(); };
  clearTimeout(inviteCard.t); inviteCard.t = setTimeout(() => { el.hidden = true; }, 20000);
}
// ---- the comms panel ----
const fmtT = (t) => { const d = new Date(t); return String(d.getHours()).padStart(2, '0') + String(d.getMinutes()).padStart(2, '0'); };
function msgRows(rows, empty) {
  return rows.length ? rows.map((m) => { const me = m.u === myUid; return '<div class="chMsg' + (me ? ' me' : '') + '"><b>' + (me ? esc(m.c) : '<button type="button" class="chWho" data-u="' + esc(m.u) + '" data-c="' + esc(m.c) + '">' + esc(m.c) + '</button>') + (m.s && m.s !== S.shift ? ' <i>' + ({ day: 'Day', mid: 'Mid', night: 'Night' }[m.s] || '') + '</i>' : '') + (m.d != null && COMMS.tab === 'c' ? ' <i>' + esc((DISTRICTS[m.d] || {}).name || '') + '</i>' : '') + ' <time>' + fmtT(m.t) + '</time></b><span>' + esc(clean(m.m)) + '</span></div>'; }).join('') : '<p class="chEmpty">' + empty + '</p>';
}
function commsPanel() {
  const keep = $('chIn') && document.activeElement === $('chIn') ? $('chIn').value : ($('chIn') ? $('chIn').value : null), hadFocus = $('chIn') && document.activeElement === $('chIn'), keepId = ['sqName', 'sqCodeIn'].map((id) => $(id) ? [id, $(id).value] : null).filter(Boolean);
  const q = $('quick'), T = COMMS.tab, inv = Object.keys(COMMS.invites).filter((u) => COMMS.invites[u]).length;
  if (T === 'c') COMMS.unread.c = 0; if (T === 's') COMMS.unread.s = 0; badge();
  const tabs = [['d', '📻 District'], ['c', '🏙️ City'], ['s', '🛡️ Squad' + (S.squad ? ' [' + esc(S.squad.tag) + ']' : '')], ['m', '✉️ Direct'], ['p', '👥 People']];
  const cnt = { c: COMMS.unread.c, s: COMMS.unread.s + (S.squad ? 0 : inv), m: COMMS.unread.m };
  let body = '', form = '';
  const sendForm = (ph) => '<form class="chForm" id="chForm"><input id="chIn" maxlength="140" autocomplete="off" placeholder="' + esc(ph) + '" aria-label="Message"><button type="submit">Send</button></form>';
  if (T === 'd') { body = '<div class="chList" id="chList">' + msgRows(CHAT.list.filter((m) => !CHAT.muted.has(m.u)).slice(-40), 'Quiet channel. Say hi to the cadets on shift in ' + esc(W.D.name) + '.') + '</div><div class="chQuick">' + QUICK.map((t, k) => '<button type="button" data-q="' + k + '">' + esc(t) + '</button>').join('') + '</div>'; form = sendForm('Message ' + W.D.name + '…'); }
  if (T === 'c') { body = '<div class="chList" id="chList">' + msgRows(COMMS.city.list.filter((m) => !CHAT.muted.has(m.u)).slice(-40), 'The city-wide channel reaches every district and every shift.') + '</div>'; form = sendForm('Message all of Port Meridian…'); }
  if (T === 's') {
    if (!S.squad) {
      body = '<div class="sqNone">' + (inv ? '<div class="sqInv"><b>Invitations</b>' + Object.keys(COMMS.invites).filter((u) => COMMS.invites[u]).map((u) => { const v = COMMS.invites[u]; return '<div class="sqRow"><span>📨 <b>' + esc(v.n) + (v.g ? ' [' + esc(v.g) + ']' : '') + '</b><small>from ' + esc(v.c) + '</small></span><button type="button" data-ij="' + esc(u) + '">Join</button><button type="button" class="ghost" data-in="' + esc(u) + '">Decline</button></div>'; }).join('') + '</div>' : '') +
        '<h3>Start a squad</h3><p>Up to ' + MAXSQ + ' cadets. Squadmates share a private channel, see where everyone is from any district, and earn <b>+10% RP</b> when they work close together.</p><form class="chForm" id="sqMake"><input id="sqName" maxlength="24" placeholder="Squad name, e.g. Night Owls" autocomplete="off"><button type="submit">Create</button></form>' +
        '<h3>Join with a code</h3><form class="chForm" id="sqJoinF"><input id="sqCodeIn" maxlength="6" placeholder="6-character code" autocomplete="off" style="text-transform:uppercase"><button type="submit">Join</button></form></div>';
    } else {
      const sq = COMMS.squad, mem = sq ? sq.m : {}, lead = sq && sq.i.l === myUid;
      body = '<div class="sqHead"><div><b>' + esc(S.squad.name) + ' <em>[' + esc(S.squad.tag) + ']</em></b><small>Code <code id="sqCode">' + esc(S.squad.code) + '</code> <button type="button" class="ghost tiny" id="sqCopy">Copy</button></small></div><button type="button" class="ghost tiny" id="sqLeave">Leave</button></div>' +
        '<div class="sqMem">' + Object.keys(mem).map((u) => { const m = mem[u], on = N0() - (m.t || 0) < 90000, here = others[u], isLead = sq.i.l === u; return '<div class="sqRow' + (u === myUid ? ' me' : '') + '"><span><i class="dot' + (on ? ' on' : '') + '"></i><b>' + (isLead ? '⭐ ' : '') + esc(m.c) + '</b><small>' + esc(unitName(UNITS.find((x) => x.id === m.u) || UNITS[0])) + ' · ' + esc(m.r || '') + ' · ' + (on ? esc((DISTRICTS[m.d] || {}).name || '') + (m.st === 'call' ? ' · on a call' : '') : 'offline') + '</small></span>' +
          (u === myUid ? '' : '<button type="button" class="ghost tiny" data-dm="' + esc(u) + '" data-c="' + esc(m.c) + '">✉️</button>' + (here ? '<button type="button" class="ghost tiny" data-loc="' + esc(u) + '">📍</button>' : on && m.d !== W.did && S.unlocked.includes(m.d) ? '<button type="button" class="ghost tiny" data-go="' + m.d + '">Go</button>' : '') + (lead ? '<button type="button" class="ghost tiny" data-kick="' + esc(u) + '">✕</button>' : '')) + '</div>'; }).join('') + (Object.keys(mem).length < MAXSQ ? '<p class="sqHint">' + (MAXSQ - Object.keys(mem).length) + ' open spot' + (MAXSQ - Object.keys(mem).length === 1 ? '' : 's') + '. Invite cadets from People, or share the code.</p>' : '') + '</div>' +
        TG.panel() + '<div class="chList short" id="chList">' + msgRows(COMMS.sq.list.slice(-40), 'Squad channel. Only your squad can see this.') + '</div><div class="chQuick"><button type="button" id="sqPing">📍 Share my location</button><button type="button" id="sqRally">🚓 Rally on me</button></div>';
      form = sendForm('Message your squad…');
    }
  }
  if (T === 'm') {
    if (COMMS.dmOpen) { const u = COMMS.dmOpen, c = S.contacts[u] || (others[u] || {}).c || 'Cadet', th = COMMS.dm[u] || { list: [] };
      body = '<div class="dmHead"><button type="button" class="ghost tiny" id="dmBack">‹ Back</button><b>' + esc(c) + '</b>' + (others[u] ? '<small>on shift here</small>' : '') + '</div><div class="chList" id="chList">' + msgRows(th.list.slice(-50), 'Direct messages are private between you and ' + esc(c) + '.') + '</div>'; form = sendForm('Message ' + c + '…');
    } else { const us = [...new Set(Object.keys(COMMS.inbox).concat(Object.keys(COMMS.dm)))].filter((u) => u !== myUid);
      body = '<div class="dmList">' + (us.length ? us.sort((a, b) => ((COMMS.inbox[b] || {}).t || 0) - ((COMMS.inbox[a] || {}).t || 0)).map((u) => { const ib = COMMS.inbox[u], un = ib && ib.t > (S.dmRead[u] || 0); return '<button type="button" class="dmRow' + (un ? ' un' : '') + '" data-dm="' + esc(u) + '" data-c="' + esc(S.contacts[u] || (ib || {}).c || 'Cadet') + '"><b>' + esc(S.contacts[u] || (ib || {}).c || 'Cadet') + '</b><small>' + (ib ? esc(clean(ib.m)) : 'Open conversation') + '</small>' + (un ? '<i></i>' : '') + '</button>'; }).join('') : '<p class="chEmpty">No messages yet. Tap any cadet\'s name in a channel or in People to message them directly.</p>') + '</div>';
    }
  }
  if (T === 'p') {
    const ks = Object.keys(others).sort((a, b) => Math.hypot(others[a].rx - P.x, others[a].ry - P.y) - Math.hypot(others[b].rx - P.x, others[b].ry - P.y));
    body = '<div class="pplList"><p class="pplNote">' + (ks.length ? ks.length + ' cadet' + (ks.length === 1 ? '' : 's') + ' on shift in ' + esc(W.D.name) + (S.shift === 'mid' ? ' (Day and Night can see you too)' : '') : 'Nobody else is on shift in ' + esc(W.D.name) + ' right now. Try the City channel to find squadmates.') + '</p>' +
      ks.map((k) => { const o = others[k], u = UNITS.find((x) => x.id === o.u) || UNITS[0], d = Math.hypot(o.rx - P.x, o.ry - P.y); return '<button type="button" class="pplRow" data-pp="' + esc(k) + '"><span class="pplIco">' + u.icon + '</span><span><b>' + (o.k ? '<em>[' + esc(o.k) + ']</em> ' : '') + esc(o.c) + '</b><small>' + esc(unitName(u)) + ' · ' + esc(o.r || 'Cadet') + ' · ' + ({ day: 'Day', mid: 'Mid', night: 'Night' }[o.sh] || '') + (o.st === 'call' ? ' · on a call' : '') + '</small></span><em>' + Math.round(d * 4) * 5 + ' ft</em></button>'; }).join('') + '</div>';
  }
  q.innerHTML = '<div class="chHead"><b>Comms</b><span>' + (Object.keys(others).length + 1) + ' on shift · ' + esc(W.D.name) + '</span><button type="button" id="chX" aria-label="Close">×</button></div><div class="chTabs">' + tabs.map(([k, t]) => '<button type="button" data-t="' + k + '" class="' + (T === k ? 'on' : '') + '">' + t + (cnt[k] ? '<i>' + cnt[k] + '</i>' : '') + '</button>').join('') + '</div>' + body + form + '<p class="chRule">Keep it professional. Everyone here is a cadet in training.</p>';
  const L2 = $('chList'); if (L2) L2.scrollTop = L2.scrollHeight;
  if (keep && $('chIn')) { $('chIn').value = keep; } if (hadFocus && $('chIn')) $('chIn').focus(); keepId.forEach(([id, v]) => { if ($(id)) $(id).value = v; });
  $('chX').onclick = () => { q.hidden = true; };
  q.querySelectorAll('[data-t]').forEach((b) => b.onclick = () => { COMMS.tab = b.dataset.t; COMMS.dmOpen = null; feSound('move'); commsPanel(); });
  q.querySelectorAll('[data-q]').forEach((b) => b.onclick = () => { radio(S.cs, QUICK[+b.dataset.q]); if (net) net.quick(+b.dataset.q); SELF_SAY.text = QUICK[+b.dataset.q]; SELF_SAY.at = performance.now(); chirp(); q.hidden = true; });
  q.querySelectorAll('.chWho').forEach((b) => b.onclick = () => profileCard(b.dataset.u, b.dataset.c));
  q.querySelectorAll('[data-pp]').forEach((b) => b.onclick = () => profileCard(b.dataset.pp, others[b.dataset.pp].c));
  q.querySelectorAll('[data-dm]').forEach((b) => b.onclick = () => openDM(b.dataset.dm, b.dataset.c));
  q.querySelectorAll('[data-ij]').forEach((b) => b.onclick = () => squadJoin(COMMS.invites[b.dataset.ij].s, b.dataset.ij));
  q.querySelectorAll('[data-in]').forEach((b) => b.onclick = () => { net.invClear(b.dataset.in); delete COMMS.invites[b.dataset.in]; commsPanel(); });
  q.querySelectorAll('[data-kick]').forEach((b) => b.onclick = () => { if (!confirmLite(b, 'Remove?')) return; net.sqLeave(S.squad.code, b.dataset.kick); });
  q.querySelectorAll('[data-loc]').forEach((b) => b.onclick = () => { const o = others[b.dataset.loc]; if (o) { const [sx, sy] = iso(o.rx, o.ry); cam.free = true; cam.x = sx; cam.y = sy; PINGS.push({ x: o.rx, y: o.ry, t: performance.now(), c: '#34d399' }); q.hidden = true; } });
  q.querySelectorAll('[data-go]').forEach((b) => b.onclick = () => { q.hidden = true; travel(+b.dataset.go); });
  if ($('sqMake')) $('sqMake').onsubmit = (e) => { e.preventDefault(); squadCreate($('sqName').value); };
  if ($('sqJoinF')) $('sqJoinF').onsubmit = (e) => { e.preventDefault(); squadJoin($('sqCodeIn').value); };
  TG.bind(q);
  if ($('sqLeave')) $('sqLeave').onclick = (e) => { if (!confirmLite(e.target, 'Leave squad?')) return; squadLeave(); };
  if ($('sqCopy')) $('sqCopy').onclick = () => { try { navigator.clipboard.writeText(S.squad.code); toast('Squad code copied: ' + S.squad.code); } catch (e) { toast('Squad code: ' + S.squad.code); } };
  if ($('sqPing')) $('sqPing').onclick = () => { const lot = nearestLot(); net.post(net.sqChatPath(S.squad.code), { c: S.cs, m: '📍 ' + (lot ? 'near ' + lot : 'here') + ', ' + W.D.name + '.', d: W.did }); stat('sqPing'); };
  if ($('sqRally')) $('sqRally').onclick = () => { net.backup({ x: P.x, y: P.y, l: 'Squad rally: ' + S.squad.tag }); net.post(net.sqChatPath(S.squad.code), { c: S.cs, m: '🚓 Rally on me in ' + W.D.name + '. Look for the blue marker.', d: W.did }); stat('sqRally'); toast('Rally point set. Your squad can see your marker.'); };
  if ($('dmBack')) $('dmBack').onclick = () => { COMMS.dmOpen = null; commsPanel(); };
  if ($('chForm')) $('chForm').onsubmit = (e) => { e.preventDefault(); const v = $('chIn').value; $('chIn').value = ''; commsSend(v); };
}
function confirmLite(b, txt) { if (b.dataset.sure) return true; b.dataset.sure = 1; const was = b.textContent; b.textContent = txt; setTimeout(() => { if (b.isConnected) { delete b.dataset.sure; b.textContent = was; } }, 2500); return false; }
function nearestLot() { const outW = inside ? inside.O.W : W; let best = null, bd = 1e9; outW.lots.forEach((l) => { if (!l.name) return; const d = Math.hypot(l.door[0] - P.x, l.door[1] - P.y); if (d < bd) { bd = d; best = l.name; } }); return bd < 12 ? best : null; }
function commsSend(text) {
  const T = COMMS.tab; text = String(text || '').replace(/\s+/g, ' ').trim().slice(0, 140); if (!text) return;
  if (T === 'd') return chatSend(text);
  if (Date.now() - CHAT.last < 2000) { toast('Easy on the radio. One message every few seconds.'); return; } CHAT.last = Date.now();
  const m = clean(text); if (!net) { toast('Comms need a connection.'); return; }
  if (T === 'c') { net.post(net.cityPath(), { c: S.cs, m, s: S.shift, d: W.did }); stat('city'); }
  if (T === 's' && S.squad) { net.post(net.sqChatPath(S.squad.code), { c: S.cs, m, s: S.shift, d: W.did }); stat('sqMsg'); }
  if (T === 'm' && COMMS.dmOpen) { net.dmSend(COMMS.dmOpen, m, S.cs); stat('dm'); }
  chirp();
}
function openDM(u, c) {
  if (u === myUid) return; if (c) S.contacts[u] = c; COMMS.tab = 'm'; COMMS.dmOpen = u; $('quick').hidden = false; closeModal();
  if (!COMMS.dm[u]) { COMMS.dm[u] = { list: [], seen: new Set() }; COMMS.dm[u].stop = net ? net.listen(net.dmPath(u), (all) => { const th = COMMS.dm[u]; Object.keys(all).map((k) => Object.assign({ k }, all[k])).sort((a, b) => a.t - b.t).forEach((m) => { if (th.seen.has(m.k)) return; th.seen.add(m.k); th.list.push(m); }); if (COMMS.dmOpen === u) { S.dmRead[u] = Date.now() + 1; badge(); if (!$('quick').hidden) commsPanel(); } }, 60) : null; }
  S.dmRead[u] = Date.now() + 1; saveS(); badge(); commsPanel();
}
function profileCard(u, c) {
  if (u === myUid) return; const o = others[u], un = o && (UNITS.find((x) => x.id === o.u) || UNITS[0]), mem = COMMS.squad && COMMS.squad.m[u], muted = CHAT.muted.has(u);
  openModal('<div class="ppCard"><div class="ppIco">' + (un ? un.icon : '👤') + '</div><h2>' + (o && o.k ? '<em>[' + esc(o.k) + ']</em> ' : '') + esc(c || (o && o.c) || 'Cadet') + '</h2><p>' + (o ? esc(unitName(un)) + ' · ' + esc(o.r || 'Cadet') + '<br>' + esc(W.D.name) + ' · ' + ({ day: 'Day', mid: 'Midshift', night: 'Night' }[o.sh] || '') + ' · ' + Math.round(Math.hypot(o.rx - P.x, o.ry - P.y) * 4) * 5 + ' ft away' : 'Not on shift in your district right now') + '</p>' + (mem ? '<p class="ppSq">🛡️ Your squadmate</p>' : '') + '</div>' +
    '<div class="ppAct"><button type="button" id="ppDm">✉️ Message</button>' + (S.squad && !mem && Object.keys((COMMS.squad || {}).m || {}).length < MAXSQ ? '<button type="button" id="ppInv">🛡️ Invite to ' + esc(S.squad.tag) + '</button>' : !S.squad ? '<button type="button" id="ppNew">🛡️ Start a squad together</button>' : '') + (o ? '<button type="button" id="ppLoc">📍 Show on map</button><button type="button" id="ppWave">👋 Wave</button>' + (COOP.partnerOf(u) ? '' : '<button type="button" id="ppPt">🤝 Partner this week</button>') + (!COOP.riding ? '<button type="button" id="ppRide">🚓 Invite to ride along</button>' : '') + '<button type="button" id="ppCm">🎖️ Commend</button>' : '') + '<button type="button" class="ghost" id="ppMute">' + (muted ? 'Unmute' : '🔇 Mute') + '</button></div><div class="qAct"><button type="button" class="ghost" id="mClose">Close</button></div>');
  $('mClose').onclick = closeModal; $('ppDm').onclick = () => openDM(u, c || o.c);
  if ($('ppInv')) $('ppInv').onclick = () => { net.invite(u, { s: S.squad.code, n: S.squad.name, g: S.squad.tag, c: S.cs }); stat('invites'); toast('Invite sent to ' + (c || o.c) + '.'); closeModal(); };
  if ($('ppNew')) $('ppNew').onclick = () => { closeModal(); COMMS.tab = 's'; $('quick').hidden = false; commsPanel(); setTimeout(() => { const i = $('sqName'); if (i) i.focus(); }, 50); toast('Name your squad, then invite ' + (c || o.c) + ' from People.'); };
  if ($('ppLoc')) $('ppLoc').onclick = () => { const [sx, sy] = iso(o.rx, o.ry); cam.free = true; cam.x = sx; cam.y = sy; PINGS.push({ x: o.rx, y: o.ry, t: performance.now(), c: '#60a5fa' }); closeModal(); };
  if ($('ppPt')) $('ppPt').onclick = () => { COOP.partnerAsk(u, c || o.c, false); closeModal(); };
  if ($('ppRide')) $('ppRide').onclick = () => { COOP.partnerAsk(u, c || o.c, true); closeModal(); };
  if ($('ppCm')) $('ppCm').onclick = () => { closeModal(); COOP.commendPrompt(u, c || o.c, ''); };
  if ($('ppWave')) $('ppWave').onclick = () => { if (net) net.quick(8); SELF_SAY.text = '👋'; SELF_SAY.at = performance.now(); stat('waves'); closeModal(); };
  $('ppMute').onclick = () => { if (muted) CHAT.muted.delete(u); else CHAT.muted.add(u); try { localStorage.setItem('patrolcity:muted', JSON.stringify([...CHAT.muted])); } catch (e) {} toast(muted ? 'Unmuted.' : 'Muted. You won\'t see their messages.'); closeModal(); };
}
// short-lived map pings (locate a cadet)
const PINGS = [];
function pingsDraw(now) { for (let i = PINGS.length - 1; i >= 0; i--) { const p = PINGS[i], a = Math.max(0, (now - p.t) / 2400); if (a > 1) { PINGS.splice(i, 1); continue; } const [sx, sy] = iso(p.x, p.y); ctx.strokeStyle = p.c; ctx.globalAlpha = 1 - a; ctx.lineWidth = 3; for (let k = 0; k < 3; k++) { const r = ((a * 3 + k / 3) % 1) * 60; ctx.beginPath(); ctx.ellipse(sx, sy, r, r / 2, 0, 0, Math.PI * 2); ctx.stroke(); } ctx.globalAlpha = 1; } }

// ---------- multiplayer ----------
// ---------- vehicle pursuits, played by policy ----------
// You follow at a safe distance with lights and siren, call out your location, and make the calls policy asks for:
// terminate when the risk outweighs the offense, hand off to the air unit, never ram or box in alone. Sim rules.
let PUR = null;
// Pursuit Driving certification: Air One gets overhead sooner
// pursuits called off for a reason (rec 34): the scene adds its own risks (rain, a crowded hour, the dark), and the
// reason you terminate for has to match what's in front of you. Reads the weather and the clock; feeds the debrief.
const PUR_SCENE = () => { const h = hourNow(), out = []; if (FX.rain || FX.storm) out.push({ at: 11, text: 'Rain is sheeting off the windshield. The car ahead fishtails at the light.', opts: [['Terminate: wet road, the risk outweighs a stolen car', 'term', 20], ['Stay on it, the rain slows him down too', 'go', 2], ['Speed up and end it before he crashes', 'bad', 0]] });
  else if (h >= 16 && h < 19) out.push({ at: 11, text: 'Rush hour. Both lanes are packed and people are crossing against the light.', opts: [['Terminate: too many people, broadcast the plate', 'term', 20], ['Weave through and stay with him', 'bad', 0], ['Keep following, siren on, at a distance', 'go', 4]] });
  else if (h >= 22 || h < 5) out.push({ at: 11, text: 'He kills his headlights on a dark road.', opts: [['Terminate: you can\'t see what he\'ll hit. Call it in', 'term', 20], ['Light him up with your spotlight and close in', 'bad', 0], ['Hang back and follow the sound', 'go', 3]] });
  return out; };
const purDec = () => { if (PUR && PUR._dec) return PUR._dec; const base = CERTX && CERTX.has('pursuit') ? PUR_DEC.map((d) => (/Air One is overhead/.test(d.text) ? Object.assign({}, d, { at: Math.max(9, d.at - 5) }) : d)) : PUR_DEC; const list = base.concat(PUR_SCENE()).sort((a, b) => a.at - b.at); if (PUR) PUR._dec = list; return list; }; /* worked out once a pursuit, so the order can't shift mid-chase */
const PUR_DEC = [
  { at: 7, text: 'The car swerves toward Pinecrest Elementary. School is letting out.', opts: [['Terminate the pursuit and broadcast the plate and direction', 'term', 20], ['Stay with it, lights and siren, and keep calling it out', 'go', 4], ['Close the gap to end it before the school', 'bad', 0]] },
  { at: 15, text: 'Air One is overhead and has eyes on the vehicle.', opts: [['Back off and let Air One track it', 'air', 20], ['Stay on its bumper so you don\'t lose it', 'bad', 0], ['Try to box it in with your car alone', 'bad', 0]] }
];
function purStart(c) { if (PUR) return; /* one chase at a time: a second start opened a second radio builder over the first */ VAR.logEvent(4);
  const ok = (x, y) => roadPass(x, y); let far = null;
  for (let k = 0; k < 40 && !far; k++) { const x = Math.floor(c.x + (Math.random() - .5) * 90), y = Math.floor(c.y + (Math.random() - .5) * 90); if (x > 1 && y > 1 && x < N - 2 && y < N - 2 && ok(x, y) && Math.hypot(x - c.x, y - c.y) > 30) far = [x, y]; }
  const path = far ? astar(Math.floor(c.x), Math.floor(c.y), far[0], far[1], ok, false) : null; if (!path || path.length < 12) { c.pursuit = false; return; }
  call = null; callCard(); ringClose(); const sus = { x: c.x, y: c.y, path, sp: 5.2, dir: 0, color: rnd(['#b91c1c', '#1f2937', '#e5e7eb', '#1d4ed8']) };
  PUR = { c, sus, t: 0, inBand: 0, tot: 0, calls: 0, need: 0, dec: 0, judge: [], mode: 1, cueT: 5, end: null };
  P.path = []; music.start && S.sound && music.start('urgent'); PREM.buzz('p1'); shake(3, .3);
  // the first transmission is yours to build; the chase holds until you key the mic (or skip it)
  const car = rnd(['Red sedan', 'Dark coupe', 'Silver hatchback']) + ', one occupant'; paused = true;
  HANDS.radioBuild({ cs: S.cs, where: c.where, dir: rnd(['north', 'south', 'east', 'west']), car, why: 'running a red light' }, (sent) => {
    paused = false; if (!PUR) return; PUR.told = sent ? sent.told : true; atTheWheel();
    radio(S.cs, sent ? sent.said.charAt(0).toUpperCase() + sent.said.slice(1) + '.' : 'In pursuit, ' + c.where + '. ' + car + '.'); chirp(S.cs);
    if (sent && sent.notes.length) setTimeout(() => { radio('Sgt. Castillo', '(over the radio) ' + sent.notes[0]); chirp('castillo'); }, 1600);
    else if (sent && sent.full) setTimeout(() => { radio('Dispatch', 'Copy, ' + S.cs + '. All units, clear the channel. Pursuit in progress.'); chirp('Dispatch'); }, 1400); });
  const el = $('purHud'); el.hidden = false; el.innerHTML = '<div class="puTop"><b>🚨 PURSUIT</b><span id="puT">0s</span></div><div class="puBar"><i class="puBand"></i><i id="puMe"></i></div><small>Stay in the green: close enough to see, far enough to stop.</small><div class="puBtns"><button type="button" id="puBack">Back off</button><button type="button" id="puCall" class="call">📻 Call it out</button><button type="button" id="puEnd" class="end">Terminate</button></div>';
  $('puBack').onclick = () => { PUR.mode = PUR.mode === 1 ? .78 : 1; $('puBack').textContent = PUR.mode === 1 ? 'Back off' : 'Close up'; };
  $('puCall').onclick = () => { if (!PUR || PUR.need <= 0) return; PUR.calls++; (PUR.mk = PUR.mk || []).push({ t: PUR.t, label: 'You called out the direction and the cross street.', ok: true }); PUR.need = 0; $('puCall').classList.remove('cue'); const dirs = ['east', 'south', 'west', 'north']; radio(S.cs, 'Still southbound… correction, ' + dirs[PUR.sus.dir & 3] + 'bound near ' + nearName(PUR.sus.x, PUR.sus.y) + ', speed increasing.'); chirp(S.cs); };
  $('puEnd').onclick = () => purEnd('term', true);
}
// the chase itself is driven at the wheel, on the driving course's physics: the same decisions, the same car, and the
// result (gap kept, call-outs, judgement, how it ended) comes back here for the arrest, the report and the debrief
function atTheWheel() { const R0 = PUR; if (!R0) return; R0.wheel = true; $('purHud').hidden = true; paused = true;
  drillsLoad().then((D) => D.pursuit({ decisions: purDec(), color: R0.sus.color }, (res) => { paused = false; if (PUR !== R0) return; R0.inBand = res.inBand; R0.tot = res.tot; R0.calls = res.calls; R0.t = Math.max(6, res.cues * 6); R0.judge = res.judge; R0.handoff = res.how === 'air'; purEnd(res.how || 'lost', false, res.ordered); }))
    .catch(() => { R0.wheel = false; paused = false; $('purHud').hidden = false; }); } // if the course can't load, the chase runs on the street as before
function nearName(x, y) { let b = null, bd = 1e9; W.lots.forEach((l) => { if (!l.name) return; const d = Math.hypot(l.door[0] - x, l.door[1] - y); if (d < bd) { bd = d; b = l.name; } }); return b || 'the next intersection'; }
function purTick(dt) {
  const R = PUR; if (!R || R.end || paused || R.wheel) return; R.t += dt; const s = R.sus;
  { const tr = (R.tr = R.tr || []); if (!tr.length || R.t - tr[tr.length - 1][0] >= .25) { tr.push([R.t, P.x, P.y, s.x, s.y]); if (tr.length > 600) tr.splice(0, tr.length - 600); } } /* the replay's trace (rec 20) */
  if (s.path.length) { const before = s.path.length; stepAlong(s, dt, s.sp * (R.handoff ? .9 : 1)); if (s.path.length < before || !P.path.length) P.path.push([s.x, s.y]); if (P.path.length > 40) P.path.splice(0, P.path.length - 40); }
  const d = Math.hypot(s.x - P.x, s.y - P.y); R.tot += dt; if (d >= 2.4 && d <= 7) R.inBand += dt;
  if (d < 2 && R.mode === 1) { P.vel = Math.min(P.vel || 0, s.sp * .7); }
  const me = $('puMe'); if (me) me.style.left = Math.min(100, d / 10 * 100) + '%'; const tt = $('puT'); if (tt) tt.textContent = Math.round(R.t) + 's';
  R.cueT -= dt; if (R.cueT <= 0) { R.cueT = 6; R.need = 3; const b = $('puCall'); if (b) b.classList.add('cue'); } if (R.need > 0) { R.need -= dt; if (R.need <= 0) { const b = $('puCall'); if (b) b.classList.remove('cue'); } }
  const dec = purDec()[R.dec]; if (dec && R.t >= dec.at && !stageBusy()) { R.dec++; purDecide(dec); return; }
  if (!s.path.length || R.t > 32 || d > 16) purEnd(R.handoff ? 'air' : d > 16 ? 'lost' : 'stopped');
}
function purDecide(dec) {
  paused = true; const el = $('purDec'); el.hidden = false; const opts = dec.opts.slice().sort(() => Math.random() - .5);
  el.innerHTML = '<div class="pdIn"><small>DECISION · PURSUIT POLICY</small><p>' + esc(dec.text) + '</p>' + opts.map((o, k) => '<button type="button" data-k="' + k + '">' + esc(o[0]) + '</button>').join('') + '</div>'; PREM.buzz('gate');
  el.querySelectorAll('[data-k]').forEach((b) => b.onclick = () => { const o = opts[+b.dataset.k]; el.hidden = true; paused = false; PUR.judge.push(o[2]); (PUR.mk = PUR.mk || []).push({ t: PUR.t, label: 'Decision: ' + o[0] + '.', ok: o[2] >= 15 ? true : o[2] <= 6 ? false : null });
    if (o[1] === 'term') purEnd('term', false); else if (o[1] === 'air') { PUR.handoff = true; PUR.mode = .72; radio('Air One', 'Air One has the vehicle. Ground units, back it down. We\'ll guide you in.'); chirp('Air One'); }
    else if (o[1] === 'bad') { radio('Sgt. Castillo', '(over the radio) ' + S.cs + ', negative. That\'s how people get hurt. Terminate. Now.'); chirp('castillo'); purEnd('term', false, true); } });
}
function purEnd(how, early, ordered) {
  const R = PUR; if (!R || R.end) return; R.end = how; MEM.pursuit(R.c, how, ordered); $('purHud').hidden = true; $('purDec').hidden = true; P.path = []; P.vel = Math.min(P.vel || 0, 2);
  const judge = R.judge.length ? Math.round(R.judge.reduce((a, b) => a + b, 0) / R.judge.length) : (how === 'term' ? 16 : 10), band = R.tot ? R.inBand / R.tot : 0, cuesTot = Math.max(1, Math.floor(R.t / 6)), rows = [
    ['📏', 'Safe distance', Math.round(band * 15), 15, Math.round(band * 100) + '% of the pursuit in the safe zone'],
    ['📻', 'Radio', Math.min(10, Math.round(R.calls / cuesTot * 10)), 10, R.calls + ' location call-out' + (R.calls === 1 ? '' : 's')],
    ['⚖️', 'Judgement', ordered ? 0 : judge, 20, ordered ? 'Supervisor ordered the termination' : how === 'term' ? 'Terminated when the risk outweighed the offense' : how === 'air' ? 'Handed off to Air One' : 'Stayed safe and kept it called out']];
  const c = R.c; c.purRows = rows; hitPause(110);
  { const mk = (R.mk = R.mk || []); mk.push({ t: R.t, label: how === 'term' ? 'Terminated: lights off, slowing down.' : how === 'air' ? 'Handed off to Air One.' : how === 'lost' ? 'Lost sight of the vehicle.' : 'The vehicle stopped.', ok: how === 'lost' ? null : true }); LASTAAR = { trace: R.tr || [], marks: mk, title: 'Pursuit near ' + (c.where || 'the district'), verdict: 'Safe distance ' + Math.round(band * 100) + '% of the time. ' + rows[2][4] + '.' }; if (LASTAAR.trace.length >= 4) setTimeout(() => ackChip('Watch the replay', () => aarOpen()), 2600); } /* the after-action replay (rec 20) */ radio(S.cs, how === 'term' ? 'Terminating pursuit. Lights off, slowing down.' : how === 'air' ? 'Backing off. Air One has it.' : 'Lost sight. Broadcasting the description.'); chirp(S.cs);
  const after = how === 'term' || how === 'lost' ? 'Air One followed the car to an apartment lot on the east side. The driver walked out with his hands up. 2-Baker-14 has him. Meet them for the arrest.' : 'Stop sticks ahead. The car rolls to a stop on flattened tires. The driver stays inside.';
  setTimeout(() => { PUR = null; const sp = nearest(Math.floor(P.x), Math.floor(P.y), (x, y) => W.at(x, y) === T.WALK) || [P.x, P.y]; c.x = sp[0] + .5; c.y = sp[1] + .5; c.title = 'Pursuit: arrest after the stop'; c.where = nearName(c.x, c.y);
    dialogue([['narr', after]].concat(arrestLines(c)).concat([['castillo', '(over the radio) Good. Now the part that keeps it all legal.'], ['q', Object.assign(L.pickFacts(S, [L.weakest(S, W.did)], 1)[0] || {}, { timer: 12 }), 'castillo'],
      ['castillo', 'One more thing. Pursuits get written up. Today.'], ['wait', (res, resume) => HANDS.pursuitReport({ how, ordered, told: R.told !== false, why: 'Ran a red light and wouldn\'t stop' }, res, resume)]]), (res) => {
      const rep = res.report; COURT.file({ how, ordered, wrong: rep ? rep.wrong : 0, filed: !!rep, procOk: c.procOk, where: c.where }); /* the report goes to court */ WL.pursuit(how, ordered, c.where); if (PART.remember(c, null, { pur: how, ordered })) ptnHud(true); const rrow = ['📝', 'Report', rep ? Math.max(0, 10 - rep.wrong * 3) : 0, 10, rep ? (rep.wrong ? rep.wrong + ' line' + (rep.wrong === 1 ? '' : 's') + ' didn\'t match the log' : 'Matched the radio log and the video') : 'Not filed yet'];
      rows.push(rrow); const prow = ['🔗', 'Procedure', Math.round((c.procOk || 0) / 3 * 10), 10, (c.procOk || 0) + ' of 3 arrest steps by the book'], xp = 40 + rows.reduce((a, r) => a + r[2], 0) + prow[2] * 2 + res.right * 20;
      stat('pursuits'); if (how === 'term' || how === 'air') stat('pursuitSafe'); if ((c.procOk || 0) === 3) { stat('arrestClean'); beat('cuffs'); }
      POL.debrief({ extra: rows.concat([prow]), title: 'Pursuit and arrest', where: c.where, prio: 1, right: res.right, n: res.n, fast: true, resp: 0, wrap: 'case', calm: (c.procOk || 0) >= 2, qs: res.qs || [], xp, role: 'Primary unit' }, () => { closeModal(); award(Math.round(xp * .6), 'pursuit'); award(Math.round(xp * .4), 'arrest procedure'); nextCall = 30; if (net) net.status('patrol'); });
    }, { focus: [P.x, P.y], kicker: 'PURSUIT · ARREST', onLeave: () => { leaveDefault(); } });
  }, 1400);
}
// three by-the-book arrest steps (sim): commands from cover, handcuffing, search incident to arrest
// an arrest on an ordinary call goes to court too: the defense goes after the steps you skipped, the prosecutor needs
// the law from the call's own lesson, and the verdict gets back to the block where it happened
function fileArrest(c, rr) { if (!/warrant|arrest/i.test(c.title || '') || c.procDone == null) return; const r = rr && rr[0], right = r ? +((String(r[4]).match(/^(\d)/) || [])[1] || 0) : 3;
  COURT.file({ how: 'arrest', bwc: !c.bwcOff, knock: c.knock, les: c.les, miss: ['cover', 'cuffs', 'search'].filter((k) => !c.procDone[k]), wrong: r ? 3 - right : 0, filed: true, procOk: c.procOk, where: c.where, x: c.x, y: c.y, did: W.did, title: c.title }); }
// cuffs checked (interaction rec 50): two timed taps on one bar. First the fit (a finger's width: the wide zone), then the
// double-lock (the pin: a narrow zone). Each tap clicks like the real ratchet; a miss gets a second pass, never a fail.
// Loop: choose how to handle it. Reads the arrest steps; feeds the cuffing note in the scene and court (cuffQ).
function cuffGame(done, sp) { sp = sp || 1; /* sp: marker speed (tests slow it down) */ const el = document.createElement('div'); el.className = 'cuffG'; el.innerHTML = '<div class="cgBox"><small>HANDCUFFING · SIM</small><b>Check the fit</b><p>Tap when the marker is in the green: snug, one finger\'s width.</p><div class="cgBar"><i class="cgZ"></i><i class="cgM"></i></div><em>Tap, click or press Space</em></div>'; document.body.appendChild(el); requestAnimationFrame(() => el.classList.add('in'));
  const bar = el.querySelector('.cgBar'), z = el.querySelector('.cgZ'), m = el.querySelector('.cgM'), b = el.querySelector('b'), p = el.querySelector('p'); let step = 0, good = 0, tries = 0, t0 = performance.now(), raf = 0, live = true, pos = 0;
  const zones = [[.56, .2], [.7, .09]]; const setZ = () => { const [c0, w] = zones[step]; z.style.left = (c0 - w / 2) * 100 + '%'; z.style.width = w * 100 + '%'; }; setZ();
  const loop = (now) => { if (!live) return; const t = (now - t0) / 1000; pos = .5 - .5 * Math.cos(t * (step ? 2.6 : 2.1) * sp); m.style.left = pos * 100 + '%'; raf = requestAnimationFrame(loop); }; raf = requestAnimationFrame(loop);
  const tap = (e) => { if (e) { e.preventDefault(); e.stopPropagation(); } if (!live) return; const [c0, w] = zones[step], hit = Math.abs(pos - c0) <= w / 2 + .015; tries++;
    if (S.sound) { beep(2400, .018, 'square', .03); beep(1500, .025, 'square', .025, .03); if (hit && step) beep(900, .04, 'square', .03, .07); } PREM.buzz(hit ? 'ok' : 'tap'); replay(bar, hit ? 'hit' : 'miss');
    if (!hit && tries < 2 + step * 2) { p.textContent = step ? 'Not on the pin. Again: wait for it.' : 'Too loose or too tight. Again.'; return; }
    if (hit) good++; if (step === 0) { step = 1; tries = 0; t0 = performance.now(); setZ(); b.textContent = 'Double-lock'; p.textContent = 'Now push the pin: tap when the marker is on it.'; bar.classList.add('pin'); return; }
    if (hit) hitPause(90); finish(); };
  const key = (e) => { if (e.key === ' ' || e.key === 'Enter') tap(e); else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); finish(); } };
  const finish = () => { if (!live) return; live = false; cancelAnimationFrame(raf); removeEventListener('keydown', key, true); el.classList.remove('in'); setTimeout(() => el.remove(), 250); if (good >= 2 && S.cfg.motion !== false) PUNCHT = .45; /* two clean clicks: the camera leans in (PLAN100 item 2) */ done(good); };
  el.addEventListener('pointerdown', tap); addEventListener('keydown', key, true); }
function arrestLines(c) {
  c.procOk = 0; c.procDone = {}; const ok0 = (k) => () => { c.procOk = (c.procOk || 0) + 1; c.procDone[k] = 1; ACTP = { g: { cover: 'up', cuffs: 'hold', search: 'carry' }[k], until: performance.now() + 2600 }; /* your officer acts it out: a hand up giving commands, hands forward cuffing, reaching in to search */ }, sh = (a) => a.sort(() => Math.random() - .5);
  const knock = /warrant/i.test(c.title || '') ? [['choice', sh([{ t: 'Stand beside the frame, knock hard: "Police, we have a warrant!"', fx: () => { c.knock = 1; stat('knockGood'); }, reply: [['narr', 'A pause. Footsteps. The door opens on the chain, and a face looks out at where you aren\'t standing.']] },
    { t: 'Knock and wait right in front of the door', fx: () => { c.knock = 0; }, reply: [['castillo', '(over the radio) Never in front of the door. Off to the side, by the frame. Doors aren\'t cover.']] },
    { t: 'Try the handle first, quietly', fx: () => { c.knock = -1; }, reply: [['castillo', '(over the radio) Knock and announce first: who you are, why you\'re there, and a fair chance to answer. Then the warrant.']] }]), 'At the door']] : []; /* knock and announce (interaction rec 60) */
  const FULL = [['choice', sh([{ t: 'Give clear commands from cover, one at a time', fx: ok0('cover'), reply: [['narr', 'The driver follows each command. Hands visible the whole time.']] }, { t: 'Walk straight up to the driver\'s window', reply: [['castillo', '(over the radio) Get cover first. You don\'t know what\'s in that car.']] }, { t: 'Shout several commands at the same time', reply: [['castillo', '(over the radio) One command at a time. When people get confused, they get hurt.']] }]), 'Making contact'],
    ['choice', sh([{ t: 'Check the fit, then double-lock both cuffs', fx: ok0('cuffs'), reply: [['wait', (res, resume) => cuffGame((q) => { c.cuffQ = q; resume(); })], ['fx', () => [['narr', c.cuffQ === 2 ? 'Snug, not tight, double-locked. Two clean clicks.' : c.cuffQ === 1 ? 'A little off on the first try. You fix it and double-lock. Snug, not tight.' : 'You check the fit twice, slower this time, and double-lock. Snug, not tight.']]]] }, { t: 'Cuff as tight as they go so they can\'t slip', reply: [['castillo', '(over the radio) Too tight means an injury and a complaint. Check the fit and double-lock them.']] }, { t: 'Skip the double-lock, it\'s a short ride', reply: [['castillo', '(over the radio) If you don\'t double-lock them, the cuffs keep tightening. Double-lock every time.']] }]), 'Handcuffing'],
    ['choice', sh([{ t: '"Anything sharp in your pockets? Anything that\'ll stick me?"', fx: ok0('search'), reply: [['narr', 'He mentions a box cutter in his jacket pocket. You find it right where he said.']] }, { t: 'Skip the search, he\'s been calm the whole time', reply: [['castillo', '(over the radio) Him being calm doesn\'t mean you skip the search. Every arrest, every time.']] }, { t: 'Leave the search for the jail staff to do', reply: [['castillo', '(over the radio) You search at the time of arrest. That\'s for your safety and his.']] }]), 'Search'], ['fx', () => { /* one in custody (PLAN100 item 2): you call it in, dispatch answers, and the arrest lands with a sound and a buzz */ const D = VAR.dispatcher(); radio(S.cs, VAR.pick('custody', ['One in custody. Starting a time.', 'One detained, cuffs double-locked, searched. Show me transporting shortly.', 'Code 4, one in custody.'])); if (S.sound) { beep(1046, .05, 'triangle', .03); beep(1568, .09, 'triangle', .025, .06); } PREM.buzz('ok'); setTimeout(() => radio(D.label, VAR.pick('custodyAck', ['Copy, one in custody. Time noted.', 'Copy. ' + S.cs + ', one in custody at ' + (c.where || 'your location') + '.', 'Copy, Code 4. Good work.'])), 1400); }]];
  // a procedure you know cold (PLAN100 items 2 and 57): after three arrests done by the book, you can run it as one
  // move. The cuffs are still yours to do by hand; nothing is skipped, it just stops asking what you already know.
  if (((S.stat || {}).arrestBook || 0) >= 3) { const QUICK = [['narr', 'Cover first. One clear command at a time. Hands where you can see them.'], ['wait', (res, resume) => cuffGame((q) => { c.cuffQ = q; resume(); })], ['fx', () => { ok0('cover')(); ok0('cuffs')(); ok0('search')(); return [['narr', (c.cuffQ === 2 ? 'Snug, not tight, double-locked. ' : 'You fix the fit and double-lock. ') + 'Pockets checked, a lighter and keys. By the book, start to finish.']]; }], ['fx', () => { /* one in custody (PLAN100 item 2): you call it in, dispatch answers, and the arrest lands with a sound and a buzz */ const D = VAR.dispatcher(); radio(S.cs, VAR.pick('custody', ['One in custody. Starting a time.', 'One detained, cuffs double-locked, searched. Show me transporting shortly.', 'Code 4, one in custody.'])); if (S.sound) { beep(1046, .05, 'triangle', .03); beep(1568, .09, 'triangle', .025, .06); } PREM.buzz('ok'); setTimeout(() => radio(D.label, VAR.pick('custodyAck', ['Copy, one in custody. Time noted.', 'Copy. ' + S.cs + ', one in custody at ' + (c.where || 'your location') + '.', 'Copy, Code 4. Good work.'])), 1400); }]];
    return knock.concat([['choice', [{ t: 'By the book, the way you always do it', fx: () => { c.quickA = 1; } }, { t: 'Take it one step at a time', fx: () => { c.quickA = 0; } }], 'You\'ve done this before'], ['fx', () => (c.quickA ? QUICK : FULL)]]); }
  return knock.concat(FULL);
}
// ---------- arriving on scene: context actions appear around the address, console style; walk off and they fold away ----------
let RING = null;
const RING_OPTS = [['contact', 'chat', 'Make contact'], ['assess', 'eye', 'Assess first'], ['id', 'idcard', 'ID first'], ['backup', 'radio', 'Backup']];
function ringOpen(c) {
  if (soloCall(c) && !c.ops && !c.deesc && !c.pursuit) { RING = { c, t: performance.now() }; ringPick('contact'); return; } // a pursuit keeps its own start: it begins once you're in the car // nobody to size up or ID on a drill or a pursuit: straight in
  RING = { c, t: performance.now() }; P.path = []; PREM.buzz('tap'); const el = $('ring');
  el.innerHTML = '<div class="rgHub"><b>' + esc(c.title) + '</b><small>' + esc(c.where) + '</small></div>' + RING_OPTS.filter((o) => o[0] !== 'backup' || (net && !c.backup)).map((o, k) => '<button type="button" data-r="' + o[0] + '" style="--k:' + k + '"><i>' + ico(o[1]) + '</i><span>' + o[2] + '</span></button>').join('');
  el.hidden = false; requestAnimationFrame(() => el.classList.add('on')); beep(740, .06, 'triangle', .03);
  el.querySelectorAll('[data-r]').forEach((b) => b.onclick = (e) => { e.stopPropagation(); ringPick(b.dataset.r); });
}
function ringClose() { const el = $('ring'); el.classList.remove('on'); setTimeout(() => { if (!RING) el.hidden = true; }, 220); RING = null; }
function ringPick(k) {
  const c = RING && RING.c; if (!c) return;
  if (k === 'backup') { COOP.wantPicker((n) => { if (!RING || RING.c !== c) return; requestBackup(c, n); radio(S.cs, 'On scene, requesting ' + (n === 'any' ? 'a cover unit' : 'a ' + COOP.wantLabel(n).replace(/^\S+ /, '') + ' unit') + '.'); chirp(S.cs); callCard(); const b = $('ring').querySelector('[data-r="backup"]'); if (b) b.remove(); }); return; }
  const d = Math.hypot(P.x - c.x, P.y - c.y);
  // positioning is part of the score: a clear view beats standing in the doorway
  c.posRow = k === 'assess' ? ['📐', 'Positioning', 10, 10, 'Stepped back and took in the scene first'] : d < .8 ? ['📐', 'Positioning', 3, 10, 'Stood in the doorway'] : ['📐', 'Positioning', 7, 10, 'Workable position'];
  c.open = k; ringClose(); call = null; callCard();
  if (c.ops) { if (net) net.status('call'); VAR.logEvent(2); OPSM.start(c, (how) => { S.calls++; SS.calls++; CAR.onCall(); ord('call'); CITY.beatAdd('calls', 1); if (how === 'ok') S.trust[W.did] = Math.min(100, (S.trust[W.did] || 50) + 1); radio(S.cs, freshLine('clr', ['Clear, back in service.', 'Code 4, back in service.', 'Clear. Available.', 'Back in service.'])); nextCall = (25 + Math.random() * 25) * (S.unit === 'patrol' ? .75 : 1); if (net) { net.backup(null); net.status('patrol'); } COVER = null; }); return; }
  if (c.deesc) { if (net) net.status('call'); VAR.logEvent(2.5); DE.start(c, (how) => { MEM.deesc(c, how); S.calls++; SS.calls++; if (how === 'win' || how === 'lose') streakAfter(how === 'win'); /* a partial or a walk-away neither builds nor breaks the run */ CAR.onCall(); stat('deesc'); if (how === 'win') stat('deescWin'); S.trust[W.did] = Math.max(0, Math.min(100, (S.trust[W.did] || 50) + (how === 'win' ? 3 : how === 'lose' ? -2 : 0))); CITY.beatAdd('calls', 1); radio(S.cs, freshLine('clr', ['Clear, back in service.', 'Code 4, back in service.', 'Clear. Available.', 'Back in service.'])); nextCall = (25 + Math.random() * 25) * (S.unit === 'patrol' ? .75 : 1); if (net) net.backup(null); COVER = null; }); return; }
  openCallScene(c);
}
// self-initiated traffic stops: while you drive, now and then a car nearby does something worth a stop
let violT = 25; const VIOL = ['Taillight out', 'Rolled the stop sign', 'Speeding, 15 over', 'Drifting across the line', 'No headlights after dark', 'Expired tag'];
let opsAcc = 0;
function opsTick(dt) {
  if ((opsAcc += dt) < .25) return; dt = opsAcc; opsAcc = 0; // four checks a second is plenty for a button
  const btn = $('stopBtn'); let v = null;
  if (P.inCar && !inside && !call && !scene && !PUR && !OPSM.busy && $('dlg').hidden && $('modal').hidden && !ATTRACT) {
    v = traffic.find((c) => c.viol && !c.v && Math.hypot(c.x - P.x, c.y - P.y) < 6);
    if ((violT -= dt) <= 0) { violT = 35 + Math.random() * 40; traffic.forEach((c) => { if (c.viol && Math.hypot(c.x - P.x, c.y - P.y) > 14) c.viol = null; });
      if (!traffic.some((c) => c.viol)) { const cand = traffic.filter((c) => !c.v && !c.bus && Math.hypot(c.x - P.x, c.y - P.y) < 12 && Math.hypot(c.x - P.x, c.y - P.y) > 3); if (cand.length) { rnd(cand).viol = rnd(VIOL); } } }
  }
  if (!btn) return; if (!v) { if (!btn.hidden) btn.hidden = true; return; }
  if (btn.dataset.v !== v.viol) { btn.dataset.v = v.viol; btn.innerHTML = '<b>🚨 Make a traffic stop</b><small>' + esc(v.viol) + '</small>'; }
  btn.hidden = false; btn.onclick = () => { btn.hidden = true; v.stopped = true; v.moving = false; const why = v.viol; v.viol = null; stat('selfStops');
    const c = { les: L.weakest(S, W.did), title: 'Traffic stop: ' + why.toLowerCase(), prio: 3, x: v.x, y: v.y, where: nearName(v.x, v.y), kind: 'street', ops: 'traffic', opsV: rnd(['clean', 'clean', 'suspended', 'dui', 'nervous']) };
    radio(S.cs, 'Traffic stop, ' + c.where + '.'); chirp(S.cs); if (net) net.status('call');
    parkPick(c, () => OPSM.start(c, () => { v.stopped = false; S.calls++; SS.calls++; CAR.onCall(); ord('call'); CITY.beatAdd('calls', 1); radio(S.cs, 'Clear from the stop, back in service.'); if (net) net.status('patrol'); })); };
}
function ringTick() { if (!RING) return; if (!call || call !== RING.c || Math.hypot(RING.c.x - P.x, RING.c.y - P.y) > 3 || inside) ringClose(); }
function ringPlace(z, tx, ty) { if (!RING) return; const [ix, iy] = iso(RING.c.x, RING.c.y), el = $('ring'); el.style.transform = 'translate(' + ((ix * z + tx) / dpr).toFixed(1) + 'px,' + ((iy * z + ty) / dpr - 30).toFixed(1) + 'px)'; }
// ---------- backup requests: ask, others accept, they get a route, arrive, and take the cover role ----------
let BKGO = null, BKQ = [], BKDECL = {}, BKT = 0;
function bkStatus() { const go = Object.keys(others).filter((k) => others[k].a === myUid + '|go').map((k) => others[k].c), on = Object.keys(others).filter((k) => others[k].a === myUid).map((k) => others[k].c);
  return on.length ? '🛡️ On scene: ' + on.map(esc).join(', ') : go.length ? '🚓 En route: ' + go.map(esc).join(', ') : '📻 Waiting for a unit to accept…'; }
function requestBackup(c, n) { c.backup = true; c.bkT = performance.now(); if (net) net.backup({ x: c.x, y: c.y, l: c.title.slice(0, 48), p: c.prio, n: n || 'any' });
  // if no classmate takes it within a few seconds, a unit from the department rolls (the kind you asked for)
  setTimeout(() => { if (!c.backup || c.aiBk || call !== c) return; const taken = Object.keys(others).some((k) => others[k].a && String(others[k].a).indexOf(myUid) === 0); if (!taken) aiBackup(c, n || 'any'); }, 7000); }
// backup that shows up and does something: a marked unit drives across the map to your call, lights on, and when it
// is there before you start, it joins the scene with a job that fits the unit (cover, a perimeter, the dog, a talker)
const BK_UNITS = { any: ['2-Baker-14', 'takes cover and watches hands'], k9: ['4-King-7 (K9)', 'sets up a perimeter with the dog'], swat: ['SWAT 2', 'holds the perimeter and the exits'], neg: ['Crisis Negotiator Ruiz', 'takes over the talking, slow and calm'], brt: ['Behavioral Resource Team', 'brings the counselor to the door'], det: ['Detective Moss', 'starts canvassing the neighbors'], marine: ['Marine 1', 'covers the waterfront side'], sro: ['School Resource Officer Diaz', 'knows the kids by name'], hoi: ['Homeless Initiative team', 'brings a bed for tonight and a ride'] };
function aiBackup(c, n) { const u = BK_UNITS[n] || BK_UNITS.any, end = nearest(Math.floor(c.x), Math.floor(c.y), roadPass); if (!end) return; let start = null;
  for (let k = 0; k < 40 && !start; k++) { const a = Math.random() * 6.283, x = Math.floor(c.x + Math.cos(a) * 18), y = Math.floor(c.y + Math.sin(a) * 18); if (x > 1 && y > 1 && x < N - 2 && y < N - 2 && roadPass(x, y)) start = [x, y]; }
  if (!start) return; const car0 = { x: start[0] + .5, y: start[1] + .5, path: [], sp: 5.2, dir: 0, bk: true, on: true, v: { kind: n === 'swat' ? 'armored' : n === 'k9' ? 'suv' : 'sedan', body: '#111418', side: '#111418', doors: '#f2f2f2', bar: 'full', push: true, text: 'POLICE' } };
  car0.path = roadRoute(car0, end[0], end[1]) || []; if (!car0.path.length) return; traffic.push(car0); c.aiBk = { name: u[0], job: u[1], n, car: car0, arrived: false };
  radio('Dispatch', u[0] + ', respond to back ' + S.cs + ' at ' + c.where + '.'); setTimeout(() => radio(u[0], 'Copy, en route.'), 1500); callCard(); }
function bkDrive(car0, dt) { if (car0.path.length) { stepAlong(car0, dt, car0.sp); car0.moving = true; return; } car0.moving = false; const c = call; if (!c || !c.aiBk || c.aiBk.car !== car0) { car0.on = false; car0.bk = false; return; } if (!c.aiBk.arrived) { c.aiBk.arrived = true; radio(c.aiBk.name, 'On scene at ' + c.where + '.'); chirp(); if (!scene && !c.cover) c.cover = c.aiBk.name; callCard(); } }
function bkCancel(why) { if (call) call.backup = false; if (net) net.backup(null); radio(S.cs, why); callCard(); }
function bkOffer(uid, v) { if (!S.cfg || S.cfg.bkOff) return; if (!COOP.wantOk(v.b) && !COOP.partnerOf(uid)) return; const key = uid + ':' + v.b.t; if (BKDECL[key] || (BKGO && BKGO.uid === uid)) return; BKQ = BKQ.filter((x) => x.uid !== uid); BKQ.push({ uid, key, c: v.c, u: v.u, b: v.b, at: performance.now() }); }
function bkCardTick() {
  const el = $('bkCard'); BKQ = BKQ.filter((x) => others[x.uid] && others[x.uid].b && performance.now() - x.at < 45000);
  const r = BKQ[0], free = !stageBusy() && $('dlg').hidden && $('modal').hidden && !scene && !inside;
  if (!r || !free || BKGO) { if (!el.hidden) el.hidden = true; return; }
  if (el.dataset.k === r.key && !el.hidden) { const left = Math.max(0, 45 - (performance.now() - r.at) / 1000); el.style.setProperty('--left', (left / 45).toFixed(3)); return; }
  const d = Math.round(Math.hypot(r.b.x - P.x, r.b.y - P.y) * 4), un = unitOf(r.u) || {}; el.dataset.k = r.key; el.hidden = false; el.className = 'bkCard p' + (r.b.p || 2);
  el.innerHTML = '<div class="bkTop"><b>' + (r.b.p === 1 ? '🚨 PRIORITY BACKUP' : '📻 BACKUP REQUEST') + '</b><span>' + d + ' m away</span></div><div class="bkWho">' + (un.icon || '🚓') + ' <b>' + esc(r.c) + '</b> needs ' + (COOP.wantLabel(r.b.n) ? 'a ' + esc(COOP.wantLabel(r.b.n)) + ' unit' : 'a cover officer') + (COOP.partnerOf(r.uid) ? ' · <i class="bkPt">your partner</i>' : '') + (sprout(others[r.uid]) ? ' · <i class="bkPt">🌱 new cadet' + (isVet() ? ', mentor bonus' : '') + '</i>' : '') + '</div><div class="bkWhat">' + esc(r.b.l || 'Cover officer requested') + '</div>' +
    '<div class="bkBtns"><button type="button" id="bkYes">Accept · en route</button><button type="button" class="ghost" id="bkNo">Decline</button></div><i class="bkTime"></i>';
  $('bkYes').onclick = () => bkAccept(r); $('bkNo').onclick = () => { BKDECL[r.key] = 1; BKQ.shift(); el.hidden = true; };
}
function bkAccept(r) { BKQ = BKQ.filter((x) => x !== r); $('bkCard').hidden = true; BKGO = { uid: r.uid, x: r.b.x, y: r.b.y, c: r.c, l: r.b.l, t: performance.now() };
  if (net) net.assist(r.uid + '|go'); radio(S.cs, 'Copy, ' + r.c + '. En route to back you up.'); chirp(); if (inside) exitBuilding(); goTo(r.b.x, r.b.y, () => {}); toast('🧭 Follow the blue route to ' + r.c + '.'); }
function bkStood(msg) { BKGO = null; if (net) net.assist(null); toast('📻 ' + msg); }
// your beat, block by block (interaction rec 82): the last shift you walked or drove each block, so the full map can dim
// the blocks you haven't patrolled in a while; and the places you find (rec 84): the first time you pass a landmark's
// door you hear its name, and the map labels it from then on
const LM_KINDS = new Set(['hq', 'substation', 'courthouse', 'jail', 'firestation', 'library', 'transit', 'school', 'clinic', 'church', 'marina', 'tower', 'dispatch', 'records', 'park', 'plaza', 'carwash', 'center']);
function beatTick() { if (inside || !W || ATTRACT) return; const bx = Math.floor((P.x - 2) / 11), by = Math.floor((P.y - 2) / 11); S.beatSeen = S.beatSeen || {}; const B = (S.beatSeen[W.did] = S.beatSeen[W.did] || {}), k = bx + ',' + by; if (B[k] !== MEM.shiftNo) B[k] = MEM.shiftNo;
  S.lmSeen = S.lmSeen || {}; for (const l of W.lots) { if (!l.door || !l.name || !LM_KINDS.has(l.kind)) continue; const id = W.did + ':' + l.name; if (S.lmSeen[id] || Math.hypot(l.door[0] + .5 - P.x, l.door[1] + .5 - P.y) > 2.6) continue; if (toastOn || toastQ.length) break; /* a landmark waits its turn: it never pushes a notice that matters out of the queue */ S.lmSeen[id] = 1; saveS(); { const kn = (LANDMARKS[l.kind] || {}).name || l.kind; toast('📍 ' + (kn === l.name ? l.name : l.name + ' · ' + kn) + '. Marked on your map.'); } beep(740, .05, 'triangle', .03); break; } }
const beatStale = () => { const B = ((S.beatSeen || {})[W ? W.did : -1]) || {}, out = []; for (const k in B) { const age = MEM.shiftNo - B[k]; if (age >= 3) { const [bx, by] = k.split(',').map(Number); out.push([bx, by, age]); } } return out; };
// the compass bar (interaction rec 81, optional): the call, your next step and your pins along a strip at the top, placed
// by the direction they lie on screen, for phones where the minimap is small
let CMP = null; function compassTick() { const on = !!S.cfg.compass && W && !inside && !ATTRACT; if (!on) { if (CMP) CMP.hidden = true; return; } if (!CMP) { CMP = document.createElement('div'); CMP.id = 'compass'; CMP.className = 'compass'; document.body.appendChild(CMP); } CMP.hidden = false;
  const [px, py] = iso(P.x, P.y), out = [], put = (x, y, c, cls) => { const [sx, sy] = iso(x, y), a = Math.atan2(sx - px, -(sy - py)) * 180 / Math.PI; if (Math.abs(a) > 110) return; const ft = Math.round(Math.hypot(x - P.x, y - P.y) * 2) * 10; out.push('<i class="' + cls + (out.length % 2 ? ' lo' : '') + '" style="left:' + (50 + a / 110 * 48).toFixed(1) + '%;--c:' + c + '"><b>' + ft + '</b></i>'); };
  if (call) put(call.x, call.y, call.prio === 1 ? '#ff3b4e' : '#c9d2dc', 'cCall'); { const t = stepTarget(); if (t && !t.exit) put(t.x, t.y, '#e3e8ee', 'cStep'); } PINS.all().forEach((p) => { if (!p.done) put(p.x, p.y, PIN_KINDS[p.k][1], 'cPin'); });
  const h = out.join(''); if (CMP._h !== h) { CMP._h = h; CMP.innerHTML = '<span class="cTick">◂</span>' + h + '<span class="cTick r">▸</span>'; } }
// read aloud (assists): whatever you point at or focus is read, and each dialogue line as it appears, in the device's own
// voice; and a sound that points the way (rec 95): a soft ping every few seconds, panned toward your next step and louder
// when it's in front of you
let RA_LAST = '', RA_T = 0; function readAloud(text) { if (!S.cfg.readAloud || !window.speechSynthesis || !text) return; const t = String(text).replace(/\s+/g, ' ').trim().slice(0, 240); if (!t || t === RA_LAST && performance.now() - RA_T < 4000) return; RA_LAST = t; RA_T = performance.now(); try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.rate = 1.05; speechSynthesis.speak(u); } catch (e) {} }
addEventListener('focusin', (e) => { if (S.cfg && S.cfg.readAloud && e.target && e.target.matches && e.target.matches('button, [role=button], input, select')) readAloud(e.target.getAttribute('aria-label') || e.target.innerText || e.target.value); });
addEventListener('pointerover', (e) => { if (!S.cfg || !S.cfg.readAloud || e.pointerType !== 'mouse') return; const b = e.target.closest && e.target.closest('button'); if (b) readAloud(b.getAttribute('aria-label') || b.innerText); });
try { const dlgEl = document.getElementById('dlg'); if (dlgEl) new MutationObserver(() => { if (!S.cfg.readAloud || dlgEl.hidden) return; const q = dlgEl.querySelector('.dlgQ') || [...dlgEl.querySelectorAll('.dlgTxt p, .dlgLine')].pop(); if (q) readAloud(q.textContent); }).observe(dlgEl, { childList: true, subtree: true }); } catch (e) {}
let NAVP = 0; function navPing(dt) { if (!S.cfg.navPing || !S.sound || ATTRACT || !W || (NAVP -= dt) > 0) return; NAVP = 2.6; const t = stepTarget() || (call && call.accepted ? { x: call.x, y: call.y } : null); if (!t) return; const a = audio(); if (!a) return;
  const [px, py] = iso(P.x, P.y), [tx, ty] = iso(t.x, t.y), dx = tx - px, dy = ty - py, d = Math.hypot(dx, dy) || 1, pan = Math.max(-1, Math.min(1, dx / d)), ahead = -dy / d, near = Math.max(0, 1 - Math.hypot(t.x - P.x, t.y - P.y) / 40);
  try { const o = a.createOscillator(), g = a.createGain(), p = a.createStereoPanner(), t0 = a.currentTime; o.type = 'sine'; o.frequency.value = 880 + near * 440; p.pan.value = pan; g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime((.03 + .05 * Math.max(0, ahead)) * (S.cfg.sfx != null ? S.cfg.sfx : .8), t0 + .01); g.gain.exponentialRampToValueAtTime(.0001, t0 + .25); o.connect(p).connect(g).connect(a.destination); o.start(t0); o.stop(t0 + .3); } catch (e) {} }
// flagged down (interaction rec 63): every few minutes of free patrol, someone near the road starts waving and calling
// "Officer!". No marker: you have to notice. Walk up (or stop the car beside them) and they ask for something small.
// Loop: drive the city -> take a call. Reads street people and free time; feeds block trust and the citizens you know.
let FLAGN = 80 + Math.random() * 60, FLAGP = null, STREETAMB0 = !/[?&]mock\b/.test(location.search) || /[?&]ambient\b/.test(location.search), STREETAMB = !CALM && STREETAMB0; /* AMB: the street's own interruptions (flaggers, cheers, the mood beat); test runs turn them on by hook or &ambient */
const FLAGS = [
  { k: 'lost', icon: '🧭', name: 'Visitor', role: 'Waved you down', ask: 'Officer! Sorry, I\'m turned around. Which way to Founders Plaza?', good: 'Walk them to the corner and point the way', bad: 'Tell them to look it up on their phone', gl: 'Oh, that\'s easy. Thank you. People here are nicer than I heard.', bl: 'Right. Sure. Thanks anyway.' },
  { k: 'wallet', icon: '🙋', name: 'Jogger', role: 'Waved you down', ask: 'Officer! I found this wallet on the bench. There\'s an ID in it.', good: 'Take it and log it as found property', bad: 'Tell them to keep it, someone will come back', gl: 'Good. I\'d want somebody to do that for me.', bl: '…Keep it? I can\'t keep it.' },
  { k: 'hole', icon: '🚧', name: 'Bus rider', role: 'Waved you down', ask: 'Officer! There\'s a hole by the bus stop a kid could break an ankle in.', good: 'Note the spot and call it in to public works', bad: 'Tell them that\'s not a police problem', gl: 'Thank you. I\'ve told three people. You\'re the first one who wrote it down.', bl: 'Then whose problem is it?' }];
function flagTick(dt) { if (FLAGP) { const p = FLAGP, tn = performance.now(); if (!peds.includes(p) || tn > p.flag.until || inside) { p.flag = null; p.wave = false; FLAGP = null; return; } p.wait = 9; p.path = []; p.moving = false; p.face = Math.sign((P.x - P.y) - (p.x - p.y)) || 1;
    if (Math.hypot(p.x - P.x, p.y - P.y) < (P.inCar ? 2.6 : 1.8) && !P.moving && streetFree()) { const f = p.flag.f; p.flag = null; p.wave = false; FLAGP = null; flagTalk(p, f); } return; }
  if (!STREETAMB || (FLAGN -= dt) > 0 || !streetFree() || CUT || paused || ATTRACT) return; FLAGN = 150 + Math.random() * 110;
  const near = peds.filter((q) => !q.bike && !q.dog && !q.flag && q.x + q.y >= P.x + P.y - 1 && Math.hypot(q.x - P.x, q.y - P.y) > 5 && Math.hypot(q.x - P.x, q.y - P.y) < 11); /* on the camera's side of you, so a building doesn't hide them */ if (!near.length) return;
  const p = near[(Math.random() * near.length) | 0]; p.flag = { f: FLAGS[(Math.random() * FLAGS.length) | 0], until: performance.now() + 45000 }; p.wave = true; WAVERS.push(p); FLAGP = p; beep(1480, .05, 'sine', .02); beep(1320, .07, 'sine', .02, .09); }
function flagTalk(p, f) { const id = sayAs('cit', { look: Object.assign({}, p, { moving: false, path: null, x: 0, y: 0, wave: false }), name: f.name, icon: f.icon, role: f.role });
  dialogue([[id, f.ask], ['choice', [{ t: f.good, good: 1, fx: () => { blockTrust(1); toast('📣 You stopped for them. The block noticed.'); PREM.buzz('ok'); stat('flagged'); }, reply: [[id, f.gl]] }, { t: f.bad, good: 0, fx: () => { blockTrust(-1); }, reply: [[id, f.bl]] }]]], () => {}); }
// a quick acknowledgment chip under the radio (recs 86, 94): one at a time, gone in ten seconds, one tap to send
function aarOpen() { if (!LASTAAR) return null; const m = $('mini'); return AAR.open(Object.assign({ base: m && m.base, N }, LASTAAR), () => {}); }
const ACKQ = [], ackNext = () => setTimeout(() => { const n = ACKQ.shift(); if (n && !ACK) ackChip(n[0], n[1]); }, 700); /* one chip at a time; the next waits its turn (balancing pass 2) */
let ACK = null; function ackChip(label, go) { if (ACK && !ACK.isConnected) ACK = null; if (ACK && !ACK.classList.contains('sent')) { if (!ACKQ.some((q) => q[0] === label)) ACKQ.push([label, go]); if (ACKQ.length > 3) ACKQ.shift(); return; } if (ACK) ACK.remove(); const b = document.createElement('button'); b.type = 'button'; b.className = 'ackChip'; b.textContent = label + ' ▸'; { const r = $('radio') && $('radio').getBoundingClientRect(); if (r && r.height) b.style.top = Math.round(r.bottom + 6) + 'px'; } /* just under the radio line it answers */ document.body.appendChild(b); ACK = b; requestAnimationFrame(() => b.classList.add('in')); const t = setTimeout(() => { b.classList.remove('in'); setTimeout(() => b.remove(), 300); if (ACK === b) { ACK = null; ackNext(); } }, 10000);
  b.onclick = (e) => { e.stopPropagation(); clearTimeout(t); beep(880, .05, 'triangle', .04); beep(1175, .07, 'triangle', .04, .06); PREM.buzz('ok'); b.classList.add('sent'); b.textContent = 'Sent'; setTimeout(() => { b.remove(); if (ACK === b) { ACK = null; ackNext(); } }, 700); go(); }; }
let CHEERN = 200 + Math.random() * 120; const CLEARS = [['1-Bravo-7', 'Code 4 on the robbery at the corner store. One in custody, nobody hurt.'], ['3-Charlie-2', 'Clear on the crash at the bridge. Lanes are open.'], ['2-Baker-14', 'Code 4. The missing kid is home with his mom.'], ['1-David-9', 'Clear on the fight call. Both parties separated, no arrests.']];
function radioCheerTick(dt) { if (!STREETAMB || (CHEERN -= dt) > 0 || !streetFree() || CUT || ATTRACT) return; CHEERN = 240 + Math.random() * 180; const [u, m] = CLEARS[(Math.random() * CLEARS.length) | 0]; radio(u, m); ackChip('Good work, ' + u, () => { radio(S.cs, 'Good work, ' + u + '.'); setTimeout(() => radio(u, rnd(['Appreciate it, ' + S.cs + '.', 'Thanks. Long one.', 'Copy that, ' + S.cs + '. Means something.'])), 900); S.cheers = (S.cheers || 0) + 1; stat('cheer'); }); }
// a BOLO in traffic (interaction rec 53, Watch Dogs): early in the shift dispatch puts out a lookout: a color, a make, a
// partial plate, why. A few minutes later that car is somewhere in the traffic around you, and nothing marks it: you
// have to notice. Tap a car that matches the color to run it; the plate tells you if it's the one. Then the call is
// yours: hang back, call it in, wait for a second unit. Loop: drive the city -> take a call. Reads traffic; feeds
// calls, block trust and the debrief of the stop. Cheap: one check every quarter second while a BOLO is out.
let BOLO = null; const BOLOS = [['#8e44ad', 'purple', 'sedan', 'KX', 'wanted in a hit-and-run on the east side'], ['#27ae60', 'green', 'sedan', 'TR', 'used in a gas station robbery, no weapon seen'], ['#f39c12', 'orange', 'hatchback', 'JM', 'reported stolen this morning']];
function boloTick(dt) { if (ATTRACT || inside) return; if (!BOLO) { if (S.boloSh === MEM.shiftNo || !streetFree() || (MEM.shiftT || 0) < 0) return; if ((BOLOT -= dt) > 0) return; S.boloSh = MEM.shiftNo; const b = BOLOS[(MEM.shiftNo || 0) % BOLOS.length]; BOLO = { color: b[0], name: b[1] + ' ' + b[2], part: b[3], why: b[4], plate: b[3] + '-' + (100 + ((MEM.shiftNo * 37) % 900)), on: false, t: 150 + Math.random() * 120, life: 0 }; radio('Dispatch', 'All units, BOLO: a ' + BOLO.name + ', partial plate ' + BOLO.part + ', ' + BOLO.why + '. Do not stop it alone. Call it in.'); return; }
  if (BOLO.done) return; if (!BOLO.on) { if ((BOLO.t -= dt) > 0 || !streetFree()) return; const near = traffic.filter((c) => !c.bk && !c.stopped && Math.hypot(c.x - P.x, c.y - P.y) > 5 && Math.hypot(c.x - P.x, c.y - P.y) < 14); if (!near.length) return; const c = near[(Math.random() * near.length) | 0]; c.color = BOLO.color; c._it = null; c.bolo = 1; BOLO.on = true; BOLO.life = 120; return; }
  if ((BOLO.life -= dt) <= 0 || !traffic.some((c) => c.bolo)) { BOLO.done = true; traffic.forEach((c) => { c.bolo = 0; }); radio('2-Baker-14', 'Dispatch, I\'ve got eyes on that ' + BOLO.name + ' across the district. Following.'); } }
let BOLOT = 40;
function boloCheck(c) { if (!c.bolo) { const pl = (['GHT', 'LMW', 'BNR', 'PZE'][(c.x * 7 + c.y * 3 | 0) % 4]) + '-' + (100 + ((c.x * 13 + c.y * 29) | 0) % 900); ME_SAY = { t: 'Runs as ' + pl + '. Not it.', until: performance.now() + 3500 }; /* answered right away, over your head */ beep(440, .06, 'triangle', .03); stat('boloMiss'); return; }
  BOLO.done = true; c.bolo = 0; stat('boloSpot'); PREM.buzz('ok'); beep(880, .06, 'triangle', .04); beep(1175, .08, 'triangle', .04, .07);
  dialogue([['@think', 'Plate ' + BOLO.plate + '. That\'s the BOLO car.'], ['choice', [
    { t: 'Hang back, call it in and follow until a second unit arrives', good: 1, fx: () => { blockTrust(1); award(25, 'spotted the BOLO'); }, reply: [[S.cs, 'Dispatch, ' + S.cs + ', I have the ' + BOLO.name + ' from the BOLO, plate ' + BOLO.plate + '. Following at a distance.'], ['velvet', '(over the radio) Copy, ' + S.cs + '. 2-Baker-14 is two minutes out. Felony stop when they\'re with you.'], ['narr', 'Two units, lights on together. The driver puts both hands out the window. It goes by the book.']] },
    { t: 'Light it up now, by yourself', good: 0, reply: [['castillo', '(over the radio) The BOLO said don\'t stop it alone. You wait for a second unit, every time.'], ['narr', 'You back off and call it in. 2-Baker-14 joins you a block later.']] },
    { t: 'Let it go. Someone else will see it', reply: [['@think', 'Someone else. That\'s what everyone thinks.'], ['narr', 'You lose it at the light. The BOLO stays open.']] }], 'The BOLO car']], () => {}); }
// visible patrol works (interaction rec 57): park the cruiser on a block and stay a while on foot, and the block settles:
// once per block per shift it earns a little trust. Reads where your car is and where you are; feeds block trust.
let VPT = 0; function visTick(dt) { if (!W || inside || !pcar || P.inCar || ATTRACT || Math.hypot(pcar.x - P.x, pcar.y - P.y) > 4) { VPT = 0; return; } if ((VPT += dt) < 45) return; VPT = -1e9; const bx = Math.floor((P.x - 2) / 11), by = Math.floor((P.y - 2) / 11), k = W.did + ':' + bx + ',' + by; S.vp = S.vp || {}; if (S.vp[k] === MEM.shiftNo) return; S.vp[k] = MEM.shiftNo; blockTrust(1); stat('visiblePatrol'); toast('🚓 A parked cruiser and an officer on foot: the block settles.'); }
let RATET = 30; function bkTick() { PARKT = P.inCar && !(P.path && P.path.length) && !(call && call.accepted) ? PARKT + .25 : 0; NUDGES.tick(.25); liarTick(); visTick(.25); SB.tick(.25); LFL.tick(.25); CT.tick(.25); dirTick(); locTick(.25); if ((RATET -= .25) <= 0) { RATET = 90; if (streetFree()) SH.rated(); } beatTick(); compassTick(); navPing(.25); flagTick(.25); radioCheerTick(.25); if (STREETAMB) boloTick(.25);
  bkCardTick(); if (!BKGO) return; const o = others[BKGO.uid];
  if (!o || !o.b) { if (performance.now() - BKGO.t < 15000) return; return bkStood((BKGO.c || 'The unit') + ' cleared the call. Backup no longer needed.'); }
  if (Math.hypot(BKGO.x - P.x, BKGO.y - P.y) < 2 && !stageBusy() && $('dlg').hidden && !scene) { const uid = BKGO.uid, onTime = performance.now() - BKGO.t < 120000; BKGO = null; SH.backupAnswered(onTime); backupScene(uid, o); }
  else if (performance.now() - BKGO.t > 240000) bkStood('Backup request timed out.');
}
// new cadets (the first two ranks) wear a sprout over their name for everyone else; a veteran (Squad Leader 2 and up)
// who backs one up or works a call with one as cover earns a mentor bonus, and five of those make a Field Training Officer
const SPROUT_R = { 'Cadet': 1, 'Squad Leader 4': 1 }, sprout = (o) => !!(o && SPROUT_R[o.r]), isVet = () => S.xp >= 1200;
function mentorBonus(uid) { const o = others[uid]; if (!isVet() || !sprout(o)) return null;
  S.mentor = (S.mentor || 0) + 1; stat('mentor'); saveS();
  if (S.mentor === 5) { S.titles = S.titles || {}; S.titles['Field Training Officer'] = 1; saveS(); setTimeout(() => banner('🌱', 'Field Training Officer', 'Five calls worked with new cadets. That is how the next class learns.'), 2500); }
  return ['🌱', 'Mentoring', 10, 10, 'You worked this with a new cadet (' + o.c + '). Mentor bonus +50%']; }
function onPlayers(all, uid) {
  myUid = uid; COOP.online(uid); DSEAT.online(uid); const now = N0(), seen = {};
  Object.keys(all).forEach((k) => {
    if (k === uid) return; const v = all[k]; if (!v || !v.t || now - v.t > 45000) return; if (S.cfg.family && !(S.squad && v.g === S.squad.code) && !COOP.partnerOf(k)) return; /* family mode (rec 127): only your squad and partner */ seen[k] = 1;
    const o = others[k] || (others[k] = { rx: v.x, ry: v.y, skin: rnd(SKIN) });
    const close = COOP.partnerOf(k) || (S.squad && v.g === S.squad.code) || Math.hypot((v.x || 0) - P.x, (v.y || 0) - P.y) < 40 || Object.keys(all).length < 16;
    if (v.q && (!o.q || o.q.t !== v.q.t) && now - v.q.t < 8000) { o.qAt = performance.now(); if (close) radio(v.c, QUICK[v.q.k] || ''); }
    if (v.b && v.b.t && (!o.b || o.b.t !== v.b.t) && now - v.b.t < 60000 && close) { radio(v.c, 'Requesting backup: ' + (v.b.l || '')); chirp(v.c); bkOffer(k, v); PREM.buzz('backup'); }
    if (o.b && !v.b && BKGO && BKGO.uid === k) bkStood(v.c + ' is Code 4. Backup no longer needed. Thanks for rolling.');
    if (v.a === uid + '|go' && o.a !== v.a) { radio(v.c, 'En route to back you up.'); toast('🚓 ' + v.c + ' accepted your backup request and is en route.'); good(); setTimeout(() => call && callCard(), 0); }
    COOP.sawPlayer(k, v);
    if (v.a === uid && o.a !== uid) { toast('🛡️ ' + v.c + ' is on scene as your cover officer.'); good(); COVER = { c: v.c, t: Date.now(), uid: k }; COOP.coopStart(k, 'contact'); COOP.ptAdd(k, 10); if (call) call.cover = v.c; setTimeout(() => call && callCard(), 0); }
    Object.assign(o, { n: v.n, f: v.f, u: v.u, sh: v.s, tx: v.x, ty: v.y, c: v.c, v: v.v, d: v.d, st: v.st, q: v.q, b: v.b, a: v.a, g: v.g || null, k: v.k || null, r: v.r }); if (S.squad && v.g === S.squad.code && !o.sqHello) { o.sqHello = 1; toast('🛡️ Squadmate ' + v.c + ' is on shift nearby.'); }
  });
  Object.keys(others).forEach((k) => { if (!seen[k]) delete others[k]; });
  { const ho = $('hOn'), tx = (Object.keys(others).length + 1) + ' on shift'; if (ho.textContent !== tx) ho.textContent = tx; }
}
let DRAWN_OTHERS = 0, rankT = 0;
function rankOthers(dt) { rankT -= dt; if (rankT > 0) return; rankT = .5; const ks = Object.keys(others); DRAWN_OTHERS = ks.length; ks.map((k) => [k, Math.hypot(others[k].rx - P.x, others[k].ry - P.y)]).sort((a, b) => a[1] - b[1]).forEach(([k], i) => { others[k].nearRank = i; }); }
function smoothOthers(dt) { rankOthers(dt); OCOUNT = Object.keys(others).length; eachOther((k, o) => { if (o.tx == null) return; const dx = o.tx - o.rx, dy = o.ty - o.ry, dd = Math.hypot(dx, dy); o.moving = dd > .05; if (o.moving) { if (Math.abs(dx - dy) > .02) o.face = dx - dy > 0 ? 1 : -1; o.back = dx + dy < -.02; } const kk = Math.min(1, dt * 5); o.stride = (o.stride || 0) + dd * kk; o.rx += dx * kk; o.ry += dy * kk; }); }

// ---------- unit picker ----------
// the career board: switch between the units you've earned, see the road to the rest, and your file (units.js, conduct.js)
// the unit name on the HUD opens the Career Board
setTimeout(() => { const u = $('hUnit'); if (u) { u.style.cursor = 'pointer'; u.title = 'Specialty units: see what each lead wants'; u.onclick = (e) => { e.stopPropagation(); if (!paused && $('modal').hidden) unitPicker(); }; } }, 0);
function unitPicker() {
  const draw = () => { openModal('<div class="sceneHead"><b>CAREER BOARD</b><h2>Your units</h2><p>Every unit is earned on the street: its lead notices you, you finish their quests, and you pass their tryout. Switch freely between the ones you\'ve earned.</p></div>' + COND.fileHtml() + UNITX.boardHtml(S.unit) + '<div class="qAct"><button type="button" class="ghost" id="uNo">Close</button></div>');
    document.querySelectorAll('.uCard').forEach((b) => b.onclick = () => { const u = b.dataset.u, st = b.dataset.st; if (st === 'in') { if (u !== S.unit) { closeModal(); switchUnit(u); } } else if (st === 'tryout') { closeModal(); UNITX.tryout(u); } else if (st === 'noticed' || st === 'quests') { closeModal(); unitShow(u); } });
    $('uNo').onclick = closeModal; };
  draw();
}
// a lead notices you: they reach you on the radio by name and say where to meet, the case goes in your notes, and the
// guide arrow points at them until you take their quest
function unitNotice(u, q) { const U = UNITS.find((x) => x.id === u), lead = UNITX.lead(u), n = TEMP[lead] || { name: lead }; if (!U || !q) return; if (CALM || CUT || paused || !$('dlg').hidden || (call && call.accepted) || document.querySelector('.tCard, .brief, .cn, .introCine')) return false; /* the lead waits for a quiet moment: never over a conversation, a scene or a call */
  const where = q.giverAt + ', ' + DISTRICTS[q.d].name; S.unitGo = q.id; saveS();
  setTimeout(() => { radio(n.name, VAR.pick('unitNotice', ['Cadet, I\'ve been reading your file. Come find me at ' + where + '. I have something for you.', 'You\'re the one with the numbers I keep seeing. ' + where + ', when you\'re free. Ask for me.', 'I don\'t do this often. Meet me at ' + where + '. ' + U.name + ' wants a look at you.'])); toast(U.icon + ' ' + n.name + ' (' + U.name + ') noticed you. Meet them at ' + where + '.'); CASE.note(U.icon + ' ' + n.name + ' of ' + U.name + ' wants to meet you at ' + where + '.'); PREM.buzz('ok'); if (S.sound) music.sting('accept'); }, 1200); }
function unitShow(u) { const q = UNITX.openQuest(u); if (!q) return; if (sideLive(q)) { S.track = q.id; S.unitGo = null; } else S.unitGo = q.id; saveS(); toast((UNITS.find((x) => x.id === u) || {}).icon + ' ' + (q.giverAt || '') + ', ' + DISTRICTS[q.d].name + '. Follow the arrow.'); }
function switchUnit(u) { if (!UNITX.has(u)) return; if (P.inCar) exitCar(); if (P.boat) exitBoat(); S.unit = u; S.unitsUsed = S.unitsUsed || {}; S.unitsUsed[u] = 1; saveS(); load(W.did); }

// ---------- start screen ----------
function callsign(did) { return (did + 1) + '-' + rnd(PHONETIC) + '-' + (10 + Math.floor(Math.random() * 89)); }
function startScreen() {
  let did = S.home != null ? S.home : 0, shift = SHIFTS.some((x) => x.id === S.shift) ? S.shift : 'day', unit = S.unit && (S.units || {})[S.unit] ? S.unit : 'patrol';
  // call sign: district number - phonetic letter - unit number the cadet picks
  const old = /^(\d)-([A-Za-z]+)-(\d{1,3})$/.exec(S.cs || ''); let pre = old ? old[1] : String((S.home != null ? S.home : 0) + 1), phon = old ? (PHONETIC.includes(old[2]) ? old[2] : PHONETIC.find((p) => p[0] === old[2][0].toUpperCase()) || 'Alpha') : 'Alpha', num = old ? old[3] : String(10 + Math.floor(Math.random() * 89)), lname = S.lname || '', byName = !!S.lname; /* an older call sign keeps its letter in the military alphabet (Adam becomes Alpha) */ /* a new cadet gets a number to start with (change it any time) so the start button works right away */
  const csNow = () => (pre || '#') + '-' + phon + '-' + (num || '##');
  const draw = () => {
    $('start').innerHTML = '<div class="stBox"><div class="stBrand"><span class="stBadge" data-noicon><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17l-5.6 3 1.1-6.3L2.9 9.3l6.3-.9z" fill="#0f1a33" stroke="#fff3b0" stroke-width=".8" stroke-linejoin="round"/></svg></span><div><b>PATROL CITY</b><small>Learn the job on the street · ' + CHAPTER.name + '</small></div></div>' +
      '<label class="stL">Your call sign</label><div class="stCs"><b id="stCsNow">' + esc(csNow()) + '</b></div>' +
      '<div class="stCsPick"><input id="stPre" class="stPre" inputmode="numeric" maxlength="1" aria-label="First number, 1 to 9" value="' + esc(pre) + '"><select id="stPhon" aria-label="Phonetic letter">' + PHONETIC.map((p) => '<option' + (p === phon ? ' selected' : '') + '>' + p + '</option>').join('') + '</select><input id="stNum" inputmode="numeric" maxlength="3" placeholder="Unit #" aria-label="Unit number, 1 to 999" value="' + esc(num) + '"></div><p class="stNote">Your whole unit number: the first number (1 to 9), a letter in the military alphabet, and your unit number (1 to 999).</p>' +
      '<label class="stL">What people call you</label><div class="stS stName"><button type="button" data-nm="0" class="' + (byName ? '' : 'on') + '"><b>Cadet</b><small>Just "Cadet"</small></button><button type="button" data-nm="1" class="' + (byName ? 'on' : '') + '"><b>Your last name</b><small>"Cadet ' + esc(lname || 'Rivera') + '"</small></button></div>' + (byName ? '<input id="stLname" class="stLname" maxlength="18" autocomplete="family-name" placeholder="Last name" aria-label="Your last name" value="' + esc(lname) + '">' : '') +
      '<label class="stL">Pick your shift</label><div class="stS">' + SHIFTS.map((s) => '<button type="button" class="' + (s.id === shift ? 'on' : '') + '" data-s="' + s.id + '"><b>' + s.name + '</b><span>' + s.hours + '</span><small>' + s.note + '</small></button>').join('') + '</div>' +
      (S.home == null ? '<label class="stL">Pick your district</label><div class="stD">' + DISTRICTS.map((d) => '<button type="button" class="' + (d.id === did ? 'on' : '') + '" data-d="' + d.id + '" style="--dc:' + d.color + '"><b>' + esc(d.name) + '</b><span>' + esc(d.unit) + '</span></button>').join('') + '</div><p class="stNote">You start locked to this district. Master it to open the next one.</p>' : '<p class="stNote">Your district: <b>' + esc(DISTRICTS[S.home].name) + '</b>. Change districts from the city map once others are open.</p>') +
      '<label class="stL">Today\'s uniform</label><div class="stS stO">' + ['std', 'pt', 'unit'].map((k) => '<button type="button" class="' + (k === (S.outfit || 'std') ? 'on' : '') + '" data-o="' + k + '"><b>' + OUTFITS[k].icon + ' ' + OUTFITS[k].name + '</b><span>' + esc(OUTFITS[k].text) + '</span></button>').join('') + '</div>' +
      '<label class="stL">Your unit</label><p class="stNote stUnit">' + esc(unitOf(unit).icon + ' ' + unitName(unitOf(unit))) + (Object.keys(S.units || {}).length > 1 ? '. Switch between your earned units from the career board.' : '. Specialty units are earned on the street: meet a lead\'s bar, finish their quests and pass the tryout.') + '</p>' +
      
      '<button type="button" class="stGo" id="stGo">Start roll call</button><p class="stFine">Sim training game for FBRTP cadets. Answers come from your ' + CHAPTER.name + ' study material.</p></div>';
    const csOk = () => /^[1-9]\d{0,2}$/.test(num) && /^[1-9]$/.test(pre) && (!byName || lname.length >= 2);
    const goState = () => { const b = $('stGo'); b.disabled = !unit || !csOk(); b.textContent = !/^[1-9]$/.test(pre) ? 'Pick a first number, 1 to 9' : !/^[1-9]\d{0,2}$/.test(num) ? 'Type your unit number' : !csOk() ? 'Type your last name' : !unit ? 'Pick a specialty unit' : 'Start roll call'; $('stCsNow').textContent = csNow(); };
    $('stPhon').onchange = (e) => { phon = e.target.value; goState(); };
    $('stPre').oninput = (e) => { pre = e.target.value.replace(/[^1-9]/g, '').slice(0, 1); e.target.value = pre; goState(); };
    document.querySelectorAll('[data-nm]').forEach((b) => b.onclick = () => { byName = b.dataset.nm === '1'; draw(); const ln = $('stLname'); if (ln) ln.focus(); });
    { const ln = $('stLname'); if (ln) ln.oninput = (e) => { lname = e.target.value.replace(/[^A-Za-z' -]/g, '').replace(/^\s+/, '').slice(0, 18); if (lname) lname = lname[0].toUpperCase() + lname.slice(1); e.target.value = lname; goState(); }; }
    $('stNum').oninput = (e) => { num = e.target.value.replace(/\D/g, '').replace(/^0+/, '').slice(0, 3); e.target.value = num; goState(); };
    document.querySelectorAll('[data-d]').forEach((b) => b.onclick = () => { did = +b.dataset.d; draw(); });
    document.querySelectorAll('[data-s]').forEach((b) => b.onclick = () => { shift = b.dataset.s; draw(); });
    document.querySelectorAll('[data-o]').forEach((b) => b.onclick = () => { S.outfit = b.dataset.o; draw(); });
    goState();
    $('stGo').onclick = () => { if (!unit || !csOk()) return; loadTalk(); setTimeout(() => { hintModule('drills.js'); hintModule('sharecard.js'); }, 30000); try { if (!performance.getEntriesByName('pc-play').length) performance.mark('pc-play'); } catch (e) {} if (S.sound) audio(); endAttract(); const freshCareer = !S.cs; if (freshCareer && S.firstChoiceMs == null) FRESH_T = performance.now(); /* time to the first choice in a fresh save (PLAN100 item 91), in the speed report */ { const away = S.lastOn ? Date.now() - S.lastOn : 0; S.lastOn = Date.now(); if (!freshCareer && away > 2 * 864e5) setTimeout(() => { award(Math.min(300, 60 * Math.floor(away / 864e5)), 'welcome back'); radio('Sgt. Castillo', rnd(['You were gone a few days. The city noticed. So did I.', 'Look who\'s back. Your locker missed you. I didn\'t. Much.', 'Welcome back. The coffee is still terrible.'])); }, 9000); } /* rested: coming back after a break pays a little and somebody noticed (WoW's rested bonus) */ S.cs = csNow(); S.lname = byName ? lname.trim() : ''; if (freshCareer) UIS.start(); S.shift = shift; S.unit = unit; S.unitsUsed = S.unitsUsed || {}; S.unitsUsed[unit] = 1; if (S.home == null) { S.home = did; S.unlocked = [did]; } saveS(); $('start').hidden = true; clock = 0; const go = () => travel(S.lastD != null && (S.unlocked || []).includes(S.lastD) ? S.lastD : S.home != null && S.unlocked.includes(did) ? did : S.home, rollCall); if (!S.me && !(/[?&]mock\b/.test(location.search) && !/[?&]creator\b/.test(location.search))) CREATOR.open(go, true); else go(); }; /* tests (mock) skip the creator unless they ask for it */ // you pick up where you left off: the last district you were in
  };
  draw(); $('start').hidden = false;
}
function rollCall() {
  COND.checkpoint(); // the start of every shift is a save you can come back to
  SHIFT_T0 = performance.now(); // the shift's first seconds are yours: nothing pops up
  { let n = 0; const rc = () => { if (++n > 40) return; if (!$('modal').hidden || storyBusy || scene) { setTimeout(rc, 1500); return; } COND.rollCall(() => { const db = COND.state.debuffs.filter((d) => d.left > 0); if (db.length) toast('⚖️ ' + db.map((d) => d.why + ': ' + d.left + ' shift' + (d.left > 1 ? 's' : '') + ' left').join(' · ')); REACH.offer(() => setTimeout(() => RECAP.offerAtRollCall(), 600)); }); }; setTimeout(rc, 1500); } // Internal Affairs first, if they're waiting // then your call for the shift // coming back to a case: "Previously on..." once roll call is done
  if (S.nightRun === 1 && S.tutDone) { NR.begin(); return; } // a Shift Rotation run starts right away: no roll call
  if (S.promoted && S.tutDone) return pendingCeremony(() => rollCall()); // a promotion earned last session is pinned before roll call
  const d = W.D;
  // a brand-new cadet gets the sergeant, not a rulebook: the guided shift teaches the controls, and unit perks and lesson lists start showing from the second roll call
  if (!S.tutDone) { openModal('<div class="sceneHead"><b>ROLL CALL · ' + esc(shiftOf().name.toUpperCase()) + '</b><h2>' + esc(d.name) + '</h2><p>' + esc(d.blurb) + '</p></div><p class="fact"><b>Sgt. Castillo:</b> ' + esc(S.cs) + ', first day. You stay close to me this morning. I show you around, then you take your first call. Got questions, ask me.</p><div class="qAct"><button type="button" id="mDone">Hit the street</button></div>'); $('mDone').onclick = closeModal; return; }
  openModal('<div class="sceneHead"><b>ROLL CALL · ' + esc(shiftOf().name.toUpperCase()) + '</b><h2>' + esc(d.name) + '</h2><p>' + esc(d.blurb) + '</p></div>' + rcSarge() + '<p class="fact">' + U().icon + ' <b>' + esc(unitName(U())) + '.</b> ' + esc(U().perk) + ': ' + esc(U().perkText) + '</p><p class="fact">Focus this shift: ' + d.lessons.map((l) => esc(L.lessonName(l))).join(' · ') + '.</p><ul class="how"><li>Tap the street to walk; tap your patrol car to drive.</li><li>Answer dispatch calls, help citizens with a <b>?</b>, check study points <b>i</b> and anything that looks off <b>!</b>.</li><li>Master every lesson here, then pass the District Final Call to earn a transfer to any district you choose.</li></ul><div class="qAct"><button type="button" id="mDone">Hit the street</button></div>');
  $('mDone').onclick = () => { closeModal(); const d0 = W.did; setTimeout(() => { if (W.did === d0) districtIntro(d0); }, 500); };
  if (SGT.can()) { const q = document.querySelector('#modal .qAct'); if (q) { const b = document.createElement('button'); b.type = 'button'; b.className = 'ghost'; b.id = 'mSgt'; b.textContent = 'Run the board tonight'; q.appendChild(b); b.onclick = () => { closeModal(); SGT.open(); }; } } // sergeant mode
}

// ---------- front end: studio boot, main menu, settings, pause, loading, trophies, photo mode, credits ----------
// Meridian Forge is the game's fictional in-world studio (it belongs to the Port Meridian setting).
const STUDIO = { name: 'MERIDIAN FORGE', sub: 'INTERACTIVE', engine: 'SENTRY ENGINE', ver: 'v1.5.0' };
/* first run only: a phone with little memory or few cores starts lower so its first shift isn't a slideshow while auto-adjust finds its level; a smooth stretch steps it back up (drsTick) */
const FASTQ = !/[?&]mock\b/.test(location.search) || /[?&]fastq\b/.test(location.search); /* test runs keep the old, slower steps: on slow CI machines the instant drop moved timing-sensitive tests around */
const START_Q = (() => { const n = typeof navigator !== 'undefined' ? navigator : {}, touch = (n.maxTouchPoints || 0) > 0 && typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches, mem = n.deviceMemory || 0, cores = n.hardwareConcurrency || 0; if (!touch || /[?&]mock\b/.test(location.search) && !/[?&]startq\b/.test(location.search)) return 'high'; if ((mem && mem <= 2) || (cores && cores <= 4)) return 'low'; if (mem && mem <= 4) return 'medium'; return 'high'; })();
S.cfg = Object.assign({ challenge: 'standard', music: .8, sfx: .8, quality: START_Q, res: 'auto', shake: true, text: 'normal', motion: !(typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches), autoQ: true, rankShow: false, timeX: 1, steerAssist: false, hiMark: false, readAloud: false, navPing: false, holdCommit: !/[?&]mock\b/.test(location.search) || /[?&]hold\b/.test(location.search), glpost: !/[?&]mock\b/.test(location.search) ? 'auto' : false, gpu: !/[?&]mock\b/.test(location.search) ? 'auto' : false /* owner's call, 2026-12-03: the GPU city is the default where it is at least as fast (Auto times it) */ /* owner's go, 2026-12-02: phones too (it was mouse-driven computers only); Auto times both engines and keeps fused effects only where they are faster */ } /* test runs tap choices; they opt in with &hold */ /* rec 29: a mouse-driven computer starts on Auto, which times both graphics engines once and keeps the faster (the same picture either way); phones keep Classic; test runs choose for themselves */, S.cfg || {}); // rank on the uniform and car is off unless you turn it on // a device set to reduce motion starts with Reduced
const fe = () => $('fe');
// a menu page drawn into #fe is moved into the intranet shell right after (its buttons keep their handlers); the page's own heading is the breadcrumb
{ const feEl = document.getElementById('fe'); if (feEl) new MutationObserver(() => { if (feEl.hidden || !/\b(menuBg|pauseBg)\b/.test(feEl.className) || !feEl.firstElementChild || feEl.querySelector(':scope > .ix')) return;
  const h = feEl.querySelector('.feHead h2, .pmHead h2'), kids = [...feEl.childNodes], paused0 = feEl.classList.contains('pauseBg'); feEl.innerHTML = IX.page(paused0 ? ['Duty status'] : [h ? h.textContent : 'Menu'], '', 'ixPanel'); const body = feEl.querySelector('.ixBody'); kids.forEach((k) => body.appendChild(k)); IX.startClock(); }).observe(feEl, { childList: true }); }
// the start screen (report for duty) wears the same shell; it redraws on every pick, so it is wrapped after each draw
{ const stEl = document.getElementById('start'); if (stEl) new MutationObserver(() => { const box = stEl.querySelector(':scope > .stBox'); if (!box) return; stEl.innerHTML = IX.page(['Report for duty'], '', 'ixPanel ixStart'); stEl.querySelector('.ixBody').appendChild(box); }).observe(stEl, { childList: true }); }
function feSound(kind) { if (!S.sound) return; if (kind === 'move') beep(880, .03, 'triangle', .02); else if (kind === 'ok') { beep(660, .06, 'triangle', .04); beep(990, .09, 'triangle', .035, .05); } else if (kind === 'back') beep(440, .07, 'triangle', .035); }
// low boom and shimmer for the studio logo
function boom() { if (!S.sound) return; const a = audio(); if (!a) return; const t = a.currentTime, o = a.createOscillator(), g = a.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(90, t); o.frequency.exponentialRampToValueAtTime(32, t + 1.6); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.5 * S.cfg.sfx, t + .04); g.gain.exponentialRampToValueAtTime(.0001, t + 2.2); o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + 2.3); [1047, 1319, 1568, 2093].forEach((f, i) => beep(f, 1.4, 'sine', .018, .5 + i * .09)); }
// one tap to start: browsers only allow sound after a tap, so the studio logos play after it
function bootSequence(done) {
  const el = fe(); el.hidden = false; el.className = 'fe boot';
  el.innerHTML = '<div class="bootGate"><div class="bgMark">PATROL CITY</div><button type="button" class="bgGo">Press to start</button><small>🎧 Best with sound</small></div>';
  // the studio and engine cards play on every launch: they're the first impression (owner's call, 2026-11-27); Skip is always there
  const go = () => { el.onclick = null; if (S.sound) audio(); logos(); };
  el.onclick = go; addEventListener('keydown', function k(e) { if (el.querySelector('.bootGate')) { removeEventListener('keydown', k); go(); } });
  const logos = () => {
    const seq = [
      '<div class="advis fbrtp"><small>MADE FOR</small><h3>FBRTP Cadets</h3><p>Every fact in Port Meridian comes from the Florida Basic Recruit Training Program. Learn it on the street, then prove it in class.</p></div>',
      '<div class="advis"><h3>Training Simulation Advisory</h3><p>Patrol City is a training simulation. Every scenario uses <b>simulation rounds</b>. Nothing here replaces your agency\'s policy, your instructors, or the law.</p><p class="advSave"><span class="saveIco"></span>This game saves automatically. Don\'t close the page while this icon is showing.</p></div>'];
    let i = -1, tm = 0;
    const next = () => { clearTimeout(tm); i++; if (i >= seq.length) { el.onclick = null; el.classList.add('out'); setTimeout(() => { el.hidden = true; el.className = 'fe'; el.innerHTML = ''; done(); }, 700); return; }
      el.className = 'fe boot'; el.innerHTML = '<div class="bootSlide">' + seq[i] + '</div><button type="button" class="bootSkip">Skip ›</button>';
      el.querySelector('.bootSkip').onclick = (e) => { e.stopPropagation(); i = seq.length - 1; next(); };
      tm = setTimeout(next, i === seq.length - 1 ? 4200 : 3200); };
    // the studio and the engine first, as their own cinematic cards (splash.js), then the advisories
    el.onclick = null; SPL.play(el, () => { el.onclick = next; next(); }, () => { el.onclick = next; i = seq.length - 2; next(); });
  };
}
// ---- settings ----
// every car has weight, not only yours: the nose dips when it brakes to a stop and the car squats as it pulls away,
// then settles on its springs (art guide: weight). Off with "Reduced motion".
function carWeight(c, now) { const mv = c.moving !== false && !c.yieldT; if (c._wm === undefined) { c._wm = mv; return 0; } if (c._wm !== mv) { c._wm = mv; if (S.cfg.motion !== false) { c._wp = mv ? -.6 : .9; c._wt = now; } }
  if (!c._wp) return 0; const a = (now - c._wt) / 1000; if (a > .9) { c._wp = 0; return 0; } return c._wp * Math.exp(-a * 5) * Math.cos(a * 9); }
// a siren going by: people on the sidewalk stop and turn to watch it pass (once in a while each, never mid-crossing)
// the street answers the lightbar (interaction rec 58): people stop and turn, some wave (the young ones nearly always), and
// a dog on a leash howls along. The waves end on their own; one short list, walked only while someone is waving.
const WAVERS = []; let HOWLT = 0;
function howl() { if (!S.sound) return; [520, 590, 660, 700, 640, 560].forEach((f, k) => beep(f, .16, 'sine', .035, k * .13)); }
function sirenLook(force) { const sir = force || (P.inCar && !P.boat && ((call && call.accepted) || STOPLIGHTS)), tn = performance.now(); let n = 0;
    for (let j = WAVERS.length - 1; j >= 0; j--) { const w = WAVERS[j]; if (w._wv < tn && !w.flag) { w.wave = false; WAVERS.splice(j, 1); } }
    if (sir) for (const p of peds) { if (p._lk > tn || p.bike || Math.abs(p.x - P.x) + Math.abs(p.y - P.y) > 7 || !W.walk || (pedPass && !pedPass(Math.floor(p.x), Math.floor(p.y)))) continue; p._lk = tn + 12000; p.wait = Math.max(p.wait || 0, 1.3 + Math.random() * .6); if (!p.dog && !p.flag && (p.age === 'teen' || p.kid || Math.random() < .22)) { p.wave = true; p._wv = tn + 2400; WAVERS.push(p); } if (p.dog && tn > HOWLT && !force) { HOWLT = tn + 9000; p._howl = tn + 1800; howl(); } p.face = Math.sign((P.x - P.y) - (p.x - p.y)) || 1; p.back = (P.x + P.y) < (p.x + p.y); p.moving = false; n++; } return n; }
// panels by context (interface 10/10: only what matters now): on a call the side chips and the status chip step back so
// the call card, the radio and the way there lead; in the car the status chip steps back. A class on the body, set
// only when the context changes
let CTXK = ''; function ctxHud() { const k = (call && call.accepted) || scene ? 'call' : P && P.inCar ? 'car' : 'foot'; if (k === CTXK) return; CTXK = k; const b = document.body.classList; b.toggle('ctxCall', k === 'call'); b.toggle('ctxCar', k === 'car'); }
// never 90 seconds without a choice (fun 10/10): any choice you make or reward you get resets the clock; if a free
// patrol goes 75 seconds with nothing, something you can act on turns up close by (a moment from this district's
// lessons, so it teaches), and if a call is still a while off, dispatch moves it up
let LASTBEAT = performance.now(); const BEAT_MS = 75000;
document.addEventListener('click', (e) => { if (e.target.closest && e.target.closest('#dlg [data-k], #modal button, #callCard button, .ring button, .lorePop button')) LASTBEAT = performance.now(); }, true);
// stuck-state watchdog (PLAN100 item 97): the game is paused, but nothing is on screen over the city (no card, dialogue,
// menu, minigame, map or photo mode) and the tab is visible: something closed without unpausing. After ten seconds of
// that, the street comes back and the playtest log says what was stuck. Checked every five seconds, never per frame.
// calls with no right answer (PLAN100 item 15): two lawful ways, each with a cost, no grade; partner and Castillo
// see it differently; it comes back in the briefing. One every third shift from shift 6, in a quiet moment.
const RC = installRecall({ S, allFacts: () => L.allFacts(), factById: (id) => L.factById(id), off: () => S.cfg.recall === false || (/[?&]mock\b/.test(location.search) && !/[?&]recall\b/.test(location.search)), /* tests that click answers keep the ordinary questions unless they ask */ esc: (t) => esc(t),
  fx: (k) => { if (k === 'tile') { beep(740, .035, 'triangle', .025); PREM.buzz('tap'); } else if (k === 'untile') beep(520, .03, 'triangle', .02); else if (k === 'miss') beep(220, .08, 'sawtooth', .02); } });
const HQ = installHolding({ S, clock: () => clock, calm: () => CALM, mock: () => /[?&]mock\b/.test(location.search), ok: () => !!W && !ATTRACT && !S.offDuty && !S.x6 && !ON.holdCalls && !SPEC.holdCalls(),
  busy: () => !!(call && call.accepted) || !!scene || !!RING || !!PUR, free: () => !call && !scene && !storyBusy && !paused && !CUT && $('dlg').hidden && $('modal').hidden,
  build: () => holdBuild(), cur: () => call, give: (c) => { call = c; c.t0 = clock; announceCall(c); }, other: (o, u, mine) => VAR.otherOutcome(o, u, mine),
  late: (c, u) => { VAR.otherOutcome(c, u, { prio: 9 }); }, radio: (w, m) => radio(w, m), dispatcher: () => VAR.dispatcher().label, dispatcherId: () => VAR.dispatcher().id, chirp: () => chirp(), buzz: (k) => PREM.buzz(k), stat: (k) => stat(k),
  dialogue: (l, d, o) => dialogue(l, d, o), changed: () => { if (call) callCard(); } });
const DLM = installDilemmas({ S, saveS: () => saveS(), shiftNo: () => MEM.shiftNo, free: () => !call && !paused && streetFree(true), sayAs: (id, o) => sayAs(id, o), partner: () => VAR.partner(), radio: (w, m) => radio(w, m), dispatcher: () => VAR.dispatcher().label, cs: () => S.cs, dialogue: (l, d, o) => dialogue(l, d, o),
  logged: (d, w) => { WL.add('dilemma', d.title + ': ' + (w === 'a' ? d.a.t : d.b.t) + '.', 'No right answer. You chose and owned it.'); stat('dilemmas'); } });
let STUCK = 0; function stuckWatch() { if (!W || ATTRACT || PHOTO || FMAP.on || document.hidden || !paused) { STUCK = 0; return; }
  const el = document.elementFromPoint(innerWidth / 2, innerHeight / 2), free = !!el && (el.id === 'view' || el.id === 'viewGL'); if (!free || !$('modal').hidden || !$('dlg').hidden || document.querySelector(MINIG)) { STUCK = 0; return; }
  if (++STUCK < 3) return; STUCK = 0; paused = false; if (storyBusy) storyBusy = false; /* a story step that ended without letting go (PLAN100 item 97) */ try { if (globalThis.__ptLog) globalThis.__ptLog('unstuck', 'paused with nothing on screen' + (CUT ? ', in a cutscene' : '') + (storyBusy ? ', story busy' : '')); } catch (e) {} console.warn('watchdog: paused with nothing on screen; unpaused'); }
setInterval(stuckWatch, 5000);
// the same for a story step left marked busy with nothing on screen and the game running: twenty seconds, then let go
let STUCK2 = 0; setInterval(() => { if (!W || paused || !storyBusy || CUT || ATTRACT || document.hidden || !$('dlg').hidden || !$('modal').hidden || document.querySelector(MINIG)) { STUCK2 = 0; return; } if (++STUCK2 < 4) return; STUCK2 = 0; storyBusy = false; try { if (globalThis.__ptLog) globalThis.__ptLog('unstuck', 'story busy with nothing on screen'); } catch (e) {} console.warn('watchdog: story busy with nothing on screen; released'); }, 5000);
function beatGuard() { const tn = performance.now(); if (!call && SS && !paused && streetFree()) SS.gapMax = Math.max(SS.gapMax || 0, tn - LASTBEAT); /* the gap meter (PLAN100 item 10): the longest stretch with nothing to do, in the playtest log at the end of the shift */ if (!S.tutDone || !streetFree() || call || tn - SHIFT_T0 < 30000 || tn - LASTBEAT < BEAT_MS) return false; LASTBEAT = tn; SS.gapFill = (SS.gapFill || 0) + 1; if (!CALM && (!/[?&]mock\b/.test(location.search) || /[?&]dilemma\b/.test(location.search)) && DLM.due() && DLM.start()) return true; /* off in test saves unless asked for, like the other ambient moments */
  if (nextCall > 20) nextCall = 12 + Math.random() * 6;
  const o = newObserve(), t = nearTile(W.walk, 6); if (t) { o.x = t[0] + .5; o.y = t[1] + .5; } observes.push(o); o.seen = true; PINGS.push({ x: o.x, y: o.y, t: tn, c: '#a855f7' }); toast('Something\'s off just up the street: ' + o.text + '. Tap the ! to check it out.'); beep(880, .08, 'sine', .04); return true; }
// ---------- the scene check (Phase 6: calls you work with your hands) ----------
// As you close in on a call, two things you can look at turn up around the address (a flashlight marker). Walk up to
// one and make a quick call about it; what you found comes up in the scene ("before you went in, you...") and scores
// a Scene check row in the debrief. Reads the call; feeds the conversation, the debrief and your weak facts' clock.
const SWEEP = [
  { k: 'crash', see: 'Fluid is pooling under the front of the car.', note: 'kept people back from the leaking car', ok: 'Keep everyone back and ask for fire rescue', no: 'Have the driver start it to see if it runs', why: 'A leak near a hot engine can catch. Space first, then fire rescue.' },
  { k: 'road', see: 'Your cruiser is about to stop right behind the scene.', note: 'angled the cruiser to shield the lane', ok: 'Angle it to shield the lane, lights left on', no: 'Pull it tight to the curb, out of the way', why: 'The cruiser protects the scene. Angled, lit, between traffic and the people.' },
  { k: 'crash', see: 'There are skid marks leading up to where it happened.', note: 'marked where the skid marks start and stop', ok: 'Note where they start and stop for the report', no: 'Clear the road first and sketch them later', why: 'Skid marks fade and get driven over. Record them while they\'re there.' },
  { k: 'any', see: 'Someone on the corner saw the whole thing.', note: 'got the witness\'s name before they left', ok: 'Get their name and what they saw right now', no: 'Let them go; the drivers will tell you what happened', why: 'Independent witnesses walk away fast. Get them first.' },
  { k: 'crash', see: 'Broken glass is spread across the open lane.', note: 'kept the lane closed until the glass was cleared', ok: 'Keep the lane closed until the glass is cleared', no: 'Sweep it to the shoulder and wave traffic through', why: 'An open lane full of glass makes a second crash. Close it, then clear it.' },
  { k: 'any', see: 'A man across the street is filming you on his phone.', note: 'let the man filming keep his distance and record', ok: 'Let him record from where he\'s standing', no: 'Tell him to put the phone away while you work', why: 'Recording police in public is legal. Distance, not the phone, is the safety issue.' },
  { k: 'crash', see: 'The engine is still running and the driver\'s door is open.', note: 'shut the engine off and kept the keys', ok: 'Turn the engine off and keep the keys with you', no: 'Leave it running so the driver can move it soon', why: 'A running car can roll or leave. Engine off, keys with you.' },
  { k: 'road', see: 'It\'s getting dark and your scene is just past a curve.', note: 'set out warning lights before the curve', ok: 'Put warning lights out before the curve', no: 'Rely on your light bar to warn the traffic', why: 'Drivers coming around the curve need warning before they see your lights.' }];
const SWEEPK = (t) => /crash|rolled|spun|backed into|cut the corner|idling|fails to stop/i.test(t) ? 'crash' : /spill|ladder|flood|pothole|wrong-way|fog|dark|child|pedestrian|lane|curve/i.test(t) ? 'road' : null; // only scenes on the road get one
function sweepSpawn(c) { if (c.hs || c.pursuit || c.ops || c.deesc) return; const kind = SWEEPK(c.title || ''); c.hs = []; if (!kind) return; const pool = SWEEP.filter((x) => x.k === kind || x.k === 'any' || (kind === 'crash' && x.k === 'road')).sort(() => Math.random() - .5);
  for (let i = 0; i < 2; i++) { let t = null; for (let k = 0; k < 30 && !t; k++) { const a = Math.random() * Math.PI * 2, r = 1.8 + Math.random() * 1.4, x = Math.floor(c.x + Math.cos(a) * r), y = Math.floor(c.y + Math.sin(a) * r); if (W.walkable(x, y) && !c.hs.some((h) => Math.hypot(h.x - x - .5, h.y - y - .5) < 1.5)) t = [x, y]; } if (t) c.hs.push({ x: t[0] + .5, y: t[1] + .5, it: pool[i], done: false }); } }
function sweepTick() { const c = call; if (!c || !c.accepted || inside || PUR) return; if (!c.hs && Math.hypot(c.x - P.x, c.y - P.y) < 8) sweepSpawn(c); if (!c.hs || scene || storyBusy || RING || !$('dlg').hidden || !$('modal').hidden) return;
  const h = c.hs.find((q) => !q.done && Math.hypot(q.x - P.x, q.y - P.y) < 1.1); if (!h) return; h.done = true; P.path = []; const it = h.it, opts = [{ t: it.ok, fx: () => { c.swGood = (c.swGood || 0) + 1; (c.swNotes = c.swNotes || []).push(it.note); }, reply: [['narr', it.why]] }, { t: it.no, fx: () => { c.swMiss = (c.swMiss || 0) + 1; }, reply: [['castillo', '(over the radio) ' + it.why]] }].sort(() => Math.random() - .5);
  dialogue([['narr', it.see], ['choice', opts, 'Scene check']], () => {}); }
function sweepDraw(now) { const c = call; if (!c || !c.hs || inside) return; c.hs.forEach((h) => { if (h.done) return; const [sx, sy] = iso(h.x, h.y); ring(sx, sy, '#38bdf8', now); bubble(sx, sy - 30, '🔦', '#38bdf8', now); }); }
function sweepRow(c) { const n = (c.hs || []).length; if (!n) return null; const g = c.swGood || 0, seen = (c.hs || []).filter((h) => h.done).length; return ['🔦', 'Scene check', Math.round(g / n * 10), 10, seen ? g + ' of ' + n + ' things on scene handled by the book' : 'Went straight in without looking around']; }
// the loop on the debrief (Phase 6): what you chose, what the city keeps from it, and how far your career moved, so
// every call ends by showing where it goes
function loopOf(c, xp) { const how = { contact: 'went straight to the caller', assess: 'took in the scene first', id: 'checked IDs first' }[c.open] || 'handled it', wrapT = { case: 'left a case number', resources: 'connected them with help', clear: 'cleared it quickly' }[c.wrap] || '';
  const rw = c.rep && REPS.who ? REPS.who(c.rep) : null, keep = rw && rw.name ? rw.name + ' will remember how you handled this.' : (c.swNotes && c.swNotes.length ? 'Your scene notes go in the report; ' : '') + c.where + ' will remember you next time you\'re called there.';
  const xpNow = S.xp + (xp || 0), rk = L.rankOf(xpNow), R = RANKS, i = R.findIndex((x) => x[1] === rk.name), lo = R[i] ? R[i][0] : 0, hi = rk.next ? rk.next[0] : lo, pct = rk.next ? Math.max(0, Math.min(100, Math.round((xpNow - lo) / Math.max(1, hi - lo) * 100))) : 100;
  return { chose: 'You ' + how + (wrapT ? ' and ' + wrapT : '') + '.', keep, rank: rk.name, next: rk.next ? rk.next[1] : null, pct }; }
// the city remembers, where you can see it (Phase 6): after a call that went well, the person you helped stays out
// at the address for the rest of the shift. Drive or walk past and they wave; come close and they thank you, once
// (a small reward moment that also resets the no-choice clock). Reads the debrief grade; feeds the beat clock.
const THANKS = [];
// the block notices (owner's call, 2026-11-27: the city reacts where you can see it): after an A or S on a call, up to
// four people nearby stop, turn to you and wave, and one of them says something. Reads the debrief grade and the street;
// feeds the city remembering (with the thank-you visitor below) and the score of the moment.
const CHEER = [], CHEER_LINES = ['That\'s how it\'s done.', 'Thank you, officer.', 'See? Told you they\'d come.', 'Good job out here.', 'Appreciate y\'all.', 'Nice and calm. I like that.'];
function cheerAt(c, g) { if (inside || c.x == null || !/[SA]/.test(g || '')) return; const now = performance.now(), near = peds.filter((p) => !p.bike && !p.dog && Math.hypot(p.x - c.x, p.y - c.y) < 9).sort((x, y) => Math.hypot(x.x - P.x, x.y - P.y) - Math.hypot(y.x - P.x, y.y - P.y)).slice(0, 4);
  near.forEach((p, i) => { CHEER.push({ p, until: now + 8000 }); if (i === 0) { p._cheerLine = rnd(CHEER_LINES); p._cheerAt = now + 700; } }); }
function cheerTick() { if (!CHEER.length) return; const now = performance.now(); for (let i = CHEER.length - 1; i >= 0; i--) { const c = CHEER[i], p = c.p; if (now > c.until || peds.indexOf(p) < 0) { p.wave = false; CHEER.splice(i, 1); continue; } p.wait = Math.max(p.wait || 0, .3); p.moving = false; p.wave = true; p.face = Math.sign((P.x - P.y) - (p.x - p.y)) || 1; } }
function thanksAt(c, g) { if (inside || c.x == null || !/[SAB]/.test(g || '') || !W) return; const t = nearest(Math.floor(c.x), Math.floor(c.y), (x, y) => W.walkable(x, y)) || [Math.floor(c.x), Math.floor(c.y)]; const p = newPed0();
  Object.assign(p, { x: t[0] + .5, y: t[1] + .5, path: [], moving: false, wait: 1e9, did: W.did, until: performance.now() + 12 * 60000, said: false, line: rnd(['Thanks again, officer!', 'Hey! Thank you for earlier.', 'You made that a lot easier. Thanks.', 'Appreciate you coming out.']) }); if (THANKS.length > 4) THANKS.shift(); THANKS.push(p); }
function thanksDraw(list, now, vis) { if (inside) return; for (let i = THANKS.length - 1; i >= 0; i--) { const p = THANKS[i]; if (now > p.until || p.did !== W.did) { THANKS.splice(i, 1); continue; } const d = Math.hypot(p.x - P.x, p.y - P.y), [sx, sy] = iso(p.x, p.y); if (!vis(sx, sy)) continue;
  if (d < 4 && !p.said) { p.said = true; p.sayT = now + 3500; LASTBEAT = performance.now(); }
  p.wave = d < 8; p.face = Math.sign((P.x - P.y) - (p.x - p.y)) || 1; p._sx = sx; p._sy = sy; list.push(p._it || (p._it = { d: p.x + p.y, f: () => { personFast(ctx, p._sx, p._sy, p, RNOW, pedKey(p)); if (p.sayT > RNOW) speech(p._sx, p._sy - 56, p.line); } })); } }
// the district's own sergeant runs roll call (districts.js), one line from them each shift
function rcSarge() { const sg = sergeantOf(W.did); if (!sg.rollcall) return ''; return '<p class="fact rcSgt"><b>' + esc(sg.name) + ':</b> "' + esc(sg.rollcall[(Math.random() * sg.rollcall.length) | 0]) + '"</p>'; }
// the first shift in a district: meet its sergeant, dispatcher and officer (and Castillo checks in); the choice is kept
function districtIntro(d) { if (!d || !DINTRO[d] || inside) return false; if (/[?&]mock\b/.test(location.search) && !/[?&]intro\b/.test(location.search)) return false; S.dmet = S.dmet || {}; if (S.dmet[d]) return false; if (!$('chCard').hidden || stageBusy()) { setTimeout(() => { if (W.did === d) districtIntro(d); }, 800); return true; } /* after the chapter card, never on top of another scene */ S.dmet[d] = { t: Date.now() }; saveS();
  const lines = DINTRO[d].map((l) => l[0] === 'choice' ? ['choice', l[1].map((o) => ({ t: o.t, reply: o.reply, fx: () => { S.flags = S.flags || {}; S.flags[o.set] = 1; S.dmet[d].pick = o.set; saveS(); } })), l[2]] : l);
  dialogue(lines, () => {}, { kicker: DISTRICTS[d].name.toUpperCase() + ' · YOUR FIRST SHIFT HERE' }); return true; }
// after a call in a district with its own officer, now and then they come on the radio (they were nearby, they saw)
function officerCheckIn() { const o = officerOf(W.did); if (!o || !o.radio || inside || Math.random() > .3) return; setTimeout(() => radio(o.short, o.radio[(Math.random() * o.radio.length) | 0].replace(/^\(over the radio\) /, '')), 2600); }
// color-blind friendly colors (PLAN100 item 94): good and bad in the interface are green and red, the pair most people
// with red-green color blindness can't tell apart. With the setting on, every style rule that uses those greens and
// reds gets a twin that uses blue and orange instead (the safe pair), made once from the page's own style sheets.
let CVD = null; function cvdSheet() { if (CVD) return; const G = [['rgb(74, 222, 128', 'rgb(96, 165, 250'], ['rgba(74, 222, 128', 'rgba(96, 165, 250'], ['rgb(34, 197, 94', 'rgb(59, 130, 246'], ['rgba(34, 197, 94', 'rgba(59, 130, 246'], ['rgb(52, 211, 153', 'rgb(56, 189, 248'], ['rgba(52, 211, 153', 'rgba(56, 189, 248'], ['rgb(22, 163, 74', 'rgb(37, 99, 235'], ['rgba(22, 163, 74', 'rgba(37, 99, 235'], ['rgb(248, 113, 113', 'rgb(251, 146, 60'], ['rgba(248, 113, 113', 'rgba(251, 146, 60'], ['rgb(239, 68, 68', 'rgb(249, 115, 22'], ['rgba(239, 68, 68', 'rgba(249, 115, 22'], ['rgb(220, 38, 38', 'rgb(234, 88, 12'], ['rgba(220, 38, 38', 'rgba(234, 88, 12'], ['rgba(34, 197, 94,', 'rgba(59, 130, 246,'], ['rgba(239, 68, 68,', 'rgba(249, 115, 22,']], out = []; /* the browser hands back colors as rgb()/rgba() with spaces */
  const swap = (t) => { let x = t, hit = false; for (const [a, b] of G) if (x.indexOf(a) >= 0) { x = x.split(a).join(b); hit = true; } return hit ? x : null; };
  for (const sh of document.styleSheets) { let rs; try { rs = sh.cssRules; } catch (e) { continue; } for (const r of rs) { if (!r.selectorText || !r.style) continue; const t = swap(r.style.cssText); if (t) out.push(r.selectorText.split(',').map((x) => 'body.cvd ' + x.trim()).join(',') + '{' + t + '}'); } }
  CVD = document.createElement('style'); CVD.id = 'cvdCss'; CVD.textContent = out.join('\n'); document.head.appendChild(CVD); }
function applyCfg() { saverSet(); try { GOAL_KEYS = ''; goalsHud(); } catch (e) {} if (S.cfg.cvd) cvdSheet(); document.body.classList.toggle('cvd', !!S.cfg.cvd); document.body.classList.toggle('qLow', (S.cfg.quality || 'high') === 'low'); /* Low drops the HUD's frosted glass: every blurred panel is re-blurred each frame */ PROBE = /[?&](probe|perf)\b/.test(location.search) || !!S.cfg.perf; document.body.classList.toggle('hiMark', !!S.cfg.hiMark); if (typeof PT !== 'undefined') PT.readout(); setMotion(S.cfg.motion); music.volume(S.sound ? S.cfg.music : 0); resize(); if (typeof POL !== 'undefined') POL.applyA11y(); if (typeof EP !== 'undefined') EP.applyDisplay(); }
// the exam countdown (task 159): set your real test date in Settings and each shift opens with the days left, the facts
// still to learn, a daily target and the district with the most left. Loop: career grows; reads the fact list and the
// calendar, feeds roll call and the district picker. Cheap: counted once a shift.
// rivals in your class (rec 24): every seventh shift Castillo reads the weekly board at roll call: right answers on
// calls for you, Pike and Navarro. Their numbers track yours with their own swings, so the race stays close and winnable.
// Loop: career grows; reads your answer count and the shift count, feeds the radio and Pike and Navarro's lines.
// Pike and Navarro's own choices (rec 94): twice in a career a classmate brings you a problem of their own. What you
// tell them changes them, and the board, the radio and the finale remember it. Reads the shift count; feeds flags.
const DILEMMA = { 10: ['pike', [['pike', 'Got a second? Off the record.'], ['pike', 'Call this morning, a guy dropped two twenties running from the bus. Nobody saw. They\'re in my pocket.'], ['pike', 'It\'s forty bucks. Nobody\'s going to miss forty bucks.'], ['choice', [
    { t: '"Turn it in, Pike. Found property goes in."', set: 'pikeHonest', reply: [['pike', '...Yeah. Yeah, I know. I just wanted somebody to say it.']] },
    { t: 'Your call. I didn\'t hear anything', set: 'pikeKept', reply: [['pike', 'Right. ...Right.'], ['@think', 'That felt wrong the second I said it.']] }]]]],
  20: ['navarro', [['navarro', 'Can I tell you something? I froze last night. Domestic. Guy came at the door and I just... stood there.'], ['navarro', 'Walsh had to step in. I keep thinking maybe I\'m not built for this.'], ['choice', [
    { t: '"Sarge, I froze. I want more scenario time."', set: 'navarroStays', reply: [['navarro', 'She\'ll know anyway. Better from me. ...Okay.']] },
    { t: 'Everybody freezes once. Don\'t tell anyone', set: 'navarroHid', reply: [['navarro', 'Yeah. Maybe.'], ['@think', 'She didn\'t look like she believed me.']] }]]]] };
function classDilemma() { const d = DILEMMA[MEM.shiftNo]; if (!d || (S.dilemma || {})[MEM.shiftNo] || !streetFree(true)) return; S.dilemma = S.dilemma || {}; S.dilemma[MEM.shiftNo] = 1; saveS(); dialogue(d[1], () => {}); }
// a journalist rides along (rec 101): once a term, a Ledger reporter rides one shift with you, and the next paper
// prints what they saw: how many calls, how you talked to people. Reads the season and shift stats; feeds the paper.
function reporterRide() { if (MEM.shiftNo < 6 || (S.reporter && S.reporter.k === termKey()) || Math.random() > .2 || !streetFree(true)) return; S.reporter = { k: termKey(), sh: MEM.shiftNo }; saveS(); radio('Sgt. Castillo', 'You\'ve got a reporter from the Ledger riding with you today. Be yourself. Your better self.'); setTimeout(() => radio('Reporter', 'Hi. Pretend I\'m not here. I\'m just going to write down everything you do.'), 4200); }
function reporterItem() { const r = S.reporter; if (!r || !r.out || r.printed) return ''; r.printed = 1; saveS(); const o = r.out, rate = o.n ? o.r / o.n : 0; return 'Ride-along: a Ledger reporter spent a shift with cadet ' + (S.cs || '') + '. ' + (o.c ? o.c + ' call' + (o.c > 1 ? 's' : '') + '. ' : 'A quiet shift. ') + (rate >= .8 ? '"They explained everything before they did it. People calmed down."' : rate >= .5 ? '"Learning on the job, and it shows, mostly in a good way."' : '"A rough day. They kept their voice level anyway."'); }
// shared roll call (rec 114): cadets starting a shift in the same district hear their callsigns read out together.
function sharedRollCall() { const cs = Object.keys(others).map((k) => others[k].c).filter(Boolean).slice(0, 6); if (!cs.length || S.rollRead === MEM.shiftNo) return; S.rollRead = MEM.shiftNo; radio('Sgt. Castillo', 'Roll call. ' + [S.cs].concat(cs).join(', ') + '. Same district, same rules. Look out for each other.'); }
function classBoard() { const n = MEM.shiftNo; if (n < 7 || n % 7 || S.boardAt === n || !streetFree(true)) return; S.boardAt = n; const st = S.stat || {}, you = Math.max(0, (st.right || 0) - (S.boardRight || 0)); S.boardRight = st.right || 0;
  const r = (k) => (Math.sin(n * 12.9898 + k * 78.233) * 43758.5453) % 1, pike = Math.max(1, Math.round(you * (.72 + Math.abs(r(1)) * .5)) + 1), nav = Math.max(1, Math.round(you * (.8 + Math.abs(r(2)) * .45)) + 2);
  const rows = [['you', you], ['Pike', pike], ['Navarro', nav]].sort((a, b) => b[1] - a[1]), line = rows.map(([w, v]) => (w === 'you' ? 'you' : w) + ' ' + v).join(', '), top = rows[0][0];
  { const f = S.flags || {}; if (f.pikeHonest && !S.pikePaid) { S.pikePaid = 1; setTimeout(() => radio('Pike', 'Turned in the forty, by the way. Guy came to the desk for it. He cried. It was weird. It was good.'), 6500); } if (f.pikeKept && !S.pikePaid) { S.pikePaid = 1; setTimeout(() => radio('Sgt. Castillo', 'Pike\'s on a written reprimand. Found property he kept. He says a friend told him it was fine. Some friend.'), 6500); } if (f.navarroStays && !S.navPaid) { S.navPaid = 1; setTimeout(() => radio('Navarro', 'Scenario lab twice a week now. Haven\'t frozen since. Thanks for the push.'), 9500); } if (f.navarroHid && !S.navPaid) { S.navPaid = 1; setTimeout(() => radio('Sgt. Castillo', 'Navarro\'s taking a week off. If you knew something, next time say so.'), 9500); } }
  radio('Sgt. Castillo', 'Weekly board. ' + line.charAt(0).toUpperCase() + line.slice(1) + '. ' + (top === 'you' ? 'Don\'t let it go to your head.' : top === 'Pike' ? 'Pike, stop smiling.' : 'Navarro, again.'));
  if (top !== 'you') setTimeout(() => radio(top, top === 'Pike' ? 'Told you. Next week, same bet?' : 'Close one. Buy you a coffee when you catch me.'), 3200); stat('boards'); saveS(); }
// a second run that knows (rec 26): on a new career in a browser that has finished a story before, Castillo has the
// feeling she's met you. Once, early, and never explained. Reads the finished-stories record; feeds the start of a run.
function sixMonths() { if (!S.graduated || S.sixMonths || !streetFree(true)) return; const told = Object.keys(S.fallTold || {}).filter((k) => FALLOUT[k] && FALLOUT[k][2]).slice(-4); if (!told.length) return; S.sixMonths = 1; saveS();
  dialogue([['narr', 'Six months later.']].concat(told.map((k) => ['narr', FALLOUT[k][2]])).concat([['@think', 'I was there for all of it. Huh.']]), () => {}, { kicker: 'SIX MONTHS LATER' }); } // "six months later" epilogues (rec 197)
function dejaVu() { if (S.dejaVu || (S.calls || 0) > 3 || !doneTales().length || !streetFree(true) || !S.tutDone) return; S.dejaVu = 1; saveS();
  dialogue([['castillo', 'Hm.'], ['castillo', 'Have we met? You stand like somebody I trained once.'], ['castillo', 'Never mind. Different cadet. Go.'], ['@think', 'Weird. I\'ve never been here. ...Have I?']], () => {}); }
// mistakes that heal (rec 89): an address where a call went badly waits for you. On a later shift, on foot, you can
// knock and own it. The apology costs nothing but a minute and wins back the block. Reads the call's outcome and the
// shift count; feeds block trust and the fallout ledger.
let MEND_T = 0;
// convoys (rec 113): driving to a call alongside another cadet who is also on a call, lights on, for ten seconds or
// more, pays a small team bonus once per call. Reads presence and your car; feeds RP and the watch log.
let CONVOY_T = 0;
function convoyTick() { if (!call || !call.accepted || !P.inCar || call.convoy) { CONVOY_T = 0; return; } const near = Object.keys(others).some((k) => { const o = others[k]; return o.st === 'call' && o.v === 1 && Math.hypot(o.rx - P.x, o.ry - P.y) < 5; }); if (!near) { CONVOY_T = 0; return; } if ((CONVOY_T += .25) >= 10) { call.convoy = 1; award(15, 'convoy'); stat('convoy'); toast('🚓 Rolling in convoy. Lights on, spacing right.'); } }
function mendTick() { if (!S.mend || !W || P.inCar || inside || performance.now() < MEND_T || !streetFree(true)) return; for (const k in S.mend) { const m = S.mend[k]; if (m.did !== W.did || m.sh === MEM.shiftNo || Math.hypot(m.x - P.x, m.y - P.y) > 2.2) continue; MEND_T = performance.now() + 60000; const who = sayAs('mendr', { name: 'Resident', icon: '🚪', role: m.where });
  dialogue([['narr', 'The door at ' + m.where + '. Last time you were here, it didn\'t go well.'], ['choice', [
    { t: 'Knock. Say you handled it badly, and you\'re sorry', trust: 2, reply: [['narr', 'A long pause. Then the door opens a few inches.'], [who, 'Huh. Nobody ever comes back to say that.'], [who, 'Okay. ...Thanks for coming back.']], fx: () => { delete S.mend[k]; award(15, 'came back and owned it'); stat('mended'); saveS(); } },
    { t: 'Not today', reply: [['@think', 'Another time. Maybe.']] }]]], () => {}); return; } }
function examPlan() { const d = S.cfg && S.cfg.examDate; if (!d || S.examTold === MEM.shiftNo || !streetFree(true)) return; const days = Math.ceil((new Date(d + 'T12:00:00') - Date.now()) / 864e5); if (!(days >= 0) || days > 400) return; S.examTold = MEM.shiftNo;
  const F = S.facts || {}; let left = 0, best = null; DISTRICTS.forEach((D, i) => { const n = L.factList(D.lessons).filter((f) => !F[f.id]).length; left += n; if (n && (!best || n > best[1])) best = [i, n]; });
  const msg = days === 0 ? 'Exam day. You know more than you think. Breathe.' : !left ? days + ' day' + (days > 1 ? 's' : '') + ' to your exam, and every fact is checked off. Keep them warm.' : days + ' day' + (days > 1 ? 's' : '') + ' to your exam. ' + left + ' facts to go, about ' + Math.ceil(left / Math.max(1, days)) + ' a day. Most left in ' + DISTRICTS[best[0]].name + '.';
  toast('📅 ' + msg); saveS(); }
function settingsPanel(back) {
  if (S.cfg.goalHud == null) S.cfg.goalHud = true; if (S.cfg.recall == null) S.cfg.recall = true; const c = S.cfg, seg = (k, opts) => '<div class="seg" data-k="' + k + '">' + opts.map(([v, t]) => '<button type="button" data-v="' + v + '" class="' + (String(c[k]) === String(v) ? 'on' : '') + '">' + t + '</button>').join('') + '</div>';
  const el = fe(); el.hidden = false; el.onclick = null; el.className = 'fe menuBg';
  el.innerHTML = '<div class="feCard"><div class="feHead"><span>Options</span><h2>Settings</h2></div><div class="setGrid">' +
    '<label>Sound<div class="seg" data-k="sound"><button type="button" data-v="true" class="' + (S.sound ? 'on' : '') + '">On</button><button type="button" data-v="false" class="' + (S.sound ? '' : 'on') + '">Off</button></div></label>' +
    '<label>Music volume<input type="range" min="0" max="1" step=".05" value="' + c.music + '" data-r="music"></label>' +
    '<label>City sound<input type="range" min="0" max="1" step=".05" value="' + (c.amb != null ? c.amb : .7) + '" data-r="amb"></label>' +
    '<label>Effects volume<input type="range" min="0" max="1" step=".05" value="' + c.sfx + '" data-r="sfx"></label>' +
    '<label>Graphics quality' + seg('quality', [['low', 'Low'], ['medium', 'Medium'], ['high', 'High'], ['ultra', 'Ultra 4K']]) + '</label>' +
    '<label>Resolution' + seg('res', [['auto', 'Auto'], ['1', 'Full'], ['.75', '3/4'], ['.5', 'Half']]) + '<small class="setNote">Fewer pixels runs smoother on older phones and laptops. Auto follows Graphics quality.</small></label>' +
    '<label>Auto-adjust graphics' + seg('autoQ', [[true, 'On'], [false, 'Off']]) + '</label>' +
    '<label>Show rank on your uniform and car' + seg('rankShow', [[false, 'Off'], [true, 'On']]) + '</label>' +
    '<label>Compass bar (marks by direction)' + seg('compass', [[false, 'Off'], [true, 'On']]) + '</label>' +
    '<label>Shift length' + seg('shiftLen', [['full', 'Full (16 min)'], ['short', 'Short (8 min)']]) + '</label>' +
    '<label>Text speed' + seg('text', [['slow', 'Slow'], ['normal', 'Normal'], ['fast', 'Fast'], ['instant', 'Instant']]) + '</label>' +
    '<label>Camera shake' + seg('shake', [[true, 'On'], [false, 'Off']]) + '</label>' +
    '<label>Motion effects' + seg('motion', [[true, 'Full'], [false, 'Reduced']]) + '</label>' +
    '<label>Voice acting' + seg('voice', [['story', 'Story scenes'], ['all', 'Everyone'], ['off', 'Off']]) + '</label>' +
    '<label>Text size' + seg('tsize', [['normal', 'Normal'], ['large', 'Large'], ['xl', 'Extra large']]) + '</label>' +
    '<label>Colour mode' + seg('cmode', [['none', 'Standard'], ['deut', 'Deuteranopia'], ['prot', 'Protanopia'], ['trit', 'Tritanopia'], ['hc', 'High contrast']]) + '</label>' +
    '<label>Font' + seg('font', [['default', 'Default'], ['readable', 'Device font']]) + '</label>' +
    '<label>Conversation timers' + seg('timers', [['on', 'Timed'], ['off', 'No time limit']]) + '</label>' +
    '<h3 class="setH">Assists</h3><p class="setNote">Assists never cut what you earn. They are here so everyone can learn the chapter.</p>' +
    '<label>Challenge' + seg('challenge', [['story', 'Story'], ['standard', 'Standard'], ['veteran', 'Veteran']]) + '<small class="setNote">' + ({ story: 'More time to decide, steering help on the course, hints on.', veteran: 'Normal time, no steering help, no hints. The facts are the same in every mode.' }[c.challenge] || 'Normal time to decide, hints on. The facts are the same in every mode.') + '</small></label>' +
    '<label>Decision time' + seg('timeX', [[1, 'Normal'], [1.5, 'Longer'], [2, 'Double'], [3, 'Triple']]) + '</label>' +
    '<label>Steering help on the driving course' + seg('steerAssist', [[false, 'Off'], [true, 'On']]) + '</label>' +
    '<label>Color-blind friendly colors' + seg('cvd', [[false, 'Off'], [true, 'On']]) + '<small class="setNote">Good and bad show as blue and orange instead of green and red.</small></label>' +
    '<label>Marker contrast' + seg('hiMark', [[false, 'Normal'], [true, 'High']]) + '</label>' +
    '<label>Read menus and dialogue aloud' + seg('readAloud', [[false, 'Off'], [true, 'On']]) + '</label>' +
    '<label>A sound that points to your next step' + seg('navPing', [[false, 'Off'], [true, 'On']]) + '</label>' +
    '<label>Word-for-word drills' + seg('recall', [[true, 'On'], [false, 'Off']]) + '<small>Facts you already know come back as tiles to build, a changed word to catch, or one word off. All by tapping.</small></label>' +
    '<label>Next goals on screen' + seg('goalHud', [[true, 'On'], [false, 'Off']]) + '<small>Your three closest goals, under the shift orders. Tap one to make it your focus.</small></label>' +
    '<label>Directions on the radio' + seg('spokenDir', [[false, 'Off'], [true, 'On']]) + '</label>' +
    '<label>Hold to confirm arrests and force' + seg('holdCommit', [[true, 'On'], [false, 'Off']]) + '</label>' +
    '<label>Dialogue flow' + seg('dlgFlow', [[true, 'Smart'], [false, 'Classic']]) + '</label>' +
    '<label>Short lines' + seg('dlgAuto', [['short', 'Continue on their own'], ['tap', 'Wait for a tap']]) + '</label>' +
    '<label>Family mode: only my squad online' + seg('family', [[false, 'Off'], [true, 'On']]) + '</label>' +
    '<label>Ride with' + seg('rideWith', [['any', 'Whoever\'s on'], ['walsh', 'Walsh'], ['park', 'Park'], ['castillo', 'Castillo'], ['solo', 'Alone']]) + '</label>' +
    '<label>Soundtrack offline<button type="button" class="feBtn" id="sndAll">Save the whole soundtrack</button><small class="setNote" id="sndAllN"></small></label>' +
    '<label>Battery saver' + seg('saver', [[false, 'Off'], ['auto', 'On battery, under 30%'], [true, 'Always']]) + '<small class="setNote">A steady 30 frames a second. Looks the same, uses less power.</small></label>' +
    '<label>Ask how a shift went' + seg('rateAsk', [[true, 'On'], [false, 'Off']]) + '</label>' +
    '<label>Speed readout' + seg('perf', [[false, 'Off'], [true, 'On']]) + '</label>' +
    '<label>Speed report<span class="spBtns"><button type="button" class="feBtn" id="spRun">Run speed test</button><button type="button" class="feBtn" id="spCopy">Copy report</button><button type="button" class="feBtn" id="spSend">Send to the developer</button></span><small class="setNote" id="spNote">Twelve seconds standing where you are: six on each renderer. Sending shares your phone model and these numbers only.</small></label>' +
    (GLP && GLP.ok ? '<label>Graphics engine' + seg('glpost', [[false, 'Classic'], [true, 'Fused effects (beta)'], ['auto', 'Auto: test both']]) + (c.glpost === 'auto' && S.glAuto ? '<small class="setNote">Picked ' + (S.glAuto.on ? 'fused' : 'classic') + ': ' + S.glAuto.c + ' ms classic, ' + S.glAuto.f + ' ms fused per frame</small>' : '') + '</label><label>GPU city' + seg('gpu', [[false, 'Off'], ['auto', 'Auto'], [true, 'On']]) + '<small class="setNote">Draws the whole street on the graphics chip, not only its effects. Same picture. Auto keeps it on unless it is slower here.' + (GPUERR ? ' Not available on this device.' : S.cfg.gpu === 'auto' && S.gpuAuto ? ' Auto: ' + (S.gpuAuto.on ? 'on' : 'off') + ' (' + S.gpuAuto.f + ' vs ' + S.gpuAuto.c + ' ms a frame).' : '') + '</small></label>' : '') + /* the screen effects in one GPU pass: try it on a desktop that runs slow */
    '<label>Playtest log' + seg('playtest', [[false, 'Off'], [true, 'On']]) + (c.playtest ? '<button type="button" class="feBtn" id="ptCopy">Copy playtest report</button>' : '') + '</label>' +
    '<label>My exam date<input type="date" data-d="examDate" value="' + esc(c.examDate || '') + '"></label>' +
    '</div><div class="feBtns"><button type="button" class="feBtn" id="setBack">Back</button></div></div>';
  el.querySelectorAll('.seg button').forEach((b) => b.onclick = () => { const k = b.closest('.seg').dataset.k; let v = b.dataset.v; if (v === 'true') v = true; else if (v === 'false') v = false;
    if (k === 'sound') { S.sound = v; if (v) { audio(); music.start(ATTRACT ? 'title' : moodNow()); } else music.stop(); hud && !ATTRACT && hud(); } else { c[k] = v; if (k === 'quality') c.qMax = v; if (k === 'challenge') Object.assign(c, { story: { timeX: 2, steerAssist: true, hints: true }, standard: { timeX: 1, steerAssist: false, hints: true }, veteran: { timeX: 1, steerAssist: false, hints: false } }[v] || {}); /* difficulty that respects time (PLAN100 item 96): one choice sets the pieces below it; the lessons never change */ } saveS(); applyCfg(); feSound('move'); settingsPanel(back); });
  el.querySelectorAll('[data-r]').forEach((r) => r.oninput = () => { c[r.dataset.r] = +r.value; applyCfg(); if (r.dataset.r === 'sfx') beep(880, .05, 'triangle', .04); }); el.querySelectorAll('[data-r]').forEach((r) => r.onchange = () => saveS());
  { const note = $('spNote'), say = (t) => { if (note) note.textContent = t; }, run = $('spRun'), cp = $('spCopy'), sd = $('spSend'); /* speed reports from real devices (PLAN100 item 81) */
    if (run) run.onclick = (e) => { e.preventDefault(); if (PT.benching) return; feSound('move'); say('Testing… hold still for twelve seconds.'); run.disabled = true; const m = $('modal'); if (m) m.classList.add('spBench'); /* the settings card fades so the city is what gets drawn */ PT.bench(() => { run.disabled = false; if (m) m.classList.remove('spBench'); feSound('ok'); PREM.buzz && PREM.buzz('ok'); say(PT.speedText(PT.speedReport())); }); };
    if (cp) cp.onclick = async (e) => { e.preventDefault(); const r = await PT.speedCopy(); feSound('move'); say(r === true ? 'Copied. Paste it in a message.' : 'Copy failed. Select the text below.'); if (r !== true) { const t = document.createElement('textarea'); t.value = r; t.className = 'ptText'; cp.parentNode.after(t); } };
    if (sd) sd.onclick = async (e) => { e.preventDefault(); if (sd.disabled) return; sd.disabled = true; const r = PT.speedReport(); let ok = false; try { ok = !!(net && net.perfSend && await net.perfSend(r)); } catch (er) {} feSound(ok ? 'ok' : 'back'); say(ok ? 'Sent. Thank you: this is how the game gets faster on phones like yours.' : 'Couldn\'t send right now (offline?). Copy the report instead.'); if (!ok) sd.disabled = false; }; }
  { const b = $('ptCopy'); if (b) b.onclick = async (e) => { e.preventDefault(); const r = await PT.copy(); b.textContent = r === true ? 'Copied. Paste it in a message.' : 'Copy failed: long-press to select'; if (r !== true) { const t = document.createElement('textarea'); t.value = r; t.className = 'ptText'; b.after(t); } }; }
  el.querySelectorAll('[data-d]').forEach((r) => r.onchange = () => { c[r.dataset.d] = r.value || ''; S.examTold = null; saveS(); feSound('move'); });
  { const b = $('sndAll'); if (b) { b.onclick = (e) => { e.preventDefault(); feSound('move'); saveSoundtrack($('sndAllN')); }; soundtrackLeft().then((m) => { const n = $('sndAllN'); if (n && m) n.textContent = m.left.length ? m.left.length + ' of ' + m.all + ' tracks still to save' : 'All ' + m.all + ' tracks saved on this device'; }); } }
  $('setBack').onclick = () => { feSound('back'); back(); };
}
// recs 55-56: the whole soundtrack saved for offline play. Where the browser has Background Fetch (Chrome, Edge, Android)
// it downloads in the background, even with the game closed; elsewhere (iPhone, Firefox) one track at a time at low
// priority, each kept as it lands, so a dropped connection loses nothing and the next launch carries on where it stopped
async function soundtrackLeft() { try { if (!window.caches) return null; const all = soundtrackURLs(), left = []; for (const u of all) if (!(await caches.match(u))) left.push(u); return { all: all.length, left }; } catch (e) { return null; } }
let SNDBUSY = false;
async function saveSoundtrack(note) { if (SNDBUSY) return; const m = await soundtrackLeft(); const say = (t) => { if (note && note.isConnected) note.textContent = t; };
  if (!m) { say('This browser can\'t keep files for offline play.'); return; } if (!m.left.length) { S.sndAll = 0; saveS(); say('All ' + m.all + ' tracks saved on this device'); return; }
  S.sndAll = 1; saveS(); try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (e) {}
  try { const reg = navigator.serviceWorker && (await navigator.serviceWorker.getRegistration()); if (reg && reg.backgroundFetch) { const id = 'soundtrack'; const old = await reg.backgroundFetch.get(id); if (!old) await reg.backgroundFetch.fetch(id, m.left, { title: 'Patrol City soundtrack' }); say('Downloading ' + m.left.length + ' tracks in the background. You can keep playing.'); return; } } catch (e) {}
  SNDBUSY = true; let done = m.all - m.left.length;
  for (const u of m.left) { try { const r = await fetch(u, { priority: 'low' }); if (!r.ok) break; await r.arrayBuffer(); await new Promise((ok) => setTimeout(ok, 400)); /* the service worker keeps it; a short breath between tracks */ done++; say(done + ' of ' + m.all + ' tracks saved'); } catch (e) { break; } }
  SNDBUSY = false; const n = await soundtrackLeft(); if (n && !n.left.length) { S.sndAll = 0; saveS(); say('All ' + n.all + ' tracks saved on this device'); } }
// a download left unfinished goes on quietly a little after the next launch
setTimeout(() => { const cn = navigator.connection; if (S.sndAll && navigator.onLine !== false && !(cn && (cn.saveData || /2g/.test(cn.effectiveType || "")))) saveSoundtrack(null); }, 45000);
// ---- trophies ----
const TROPHIES = [
  ['first', 'First Call', 'Clear your first call.', 'b', () => S.calls >= 1],
  ['calls25', 'Working the Beat', 'Clear 25 calls.', 's', () => S.calls >= 25],
  ['calls100', 'Seasoned', 'Clear 100 calls.', 'g', () => S.calls >= 100],
  ['stripes', 'Stripes', 'Reach Squad Leader 4.', 'b', () => S.xp >= 200],
  ['guide', 'Guide', 'Reach the rank of Guide.', 's', () => S.xp >= 2000],
  ['graduate', 'Graduate', 'Reach the rank of Graduate.', 'g', () => S.xp >= 9000],
  ['ch0', 'First Watch', 'Finish Chapter 1.', 'b', () => S.lore.ch0],
  ['ch1', 'Where the Car Came From', 'Finish Chapter 2.', 'b', () => S.lore.ch1],
  ['ch2', 'Everything Has a Serial Number', 'Finish Chapter 3.', 's', () => S.lore.ch2],
  ['ch3', 'Clear Every Corner', 'Finish Chapter 4.', 's', () => S.lore.ch3],
  ['ch4', 'By the Book', 'Finish the main story.', 'g', () => S.lore.ch4],
  ['side1', 'Off the Beaten Path', 'Close a side case.', 'b', () => SIDE.some(sideClosed)],
  ['sideall', 'Case Load', 'Close every side case.', 'g', () => SIDE.every(sideClosed)],
  ['honest', 'Honest Lunch', 'Pay for the hot dog.', 'b', () => S.flags.paidDelgado],
  ['notforsale', 'Not for Sale', 'Refuse to hear out Lassiter\'s offer.', 's', () => S.flags.firmArrest],
  ['custody', 'Chain of Custody', 'Hold the stolen TV as evidence.', 's', () => S.flags.heldEvidence],
  ['casemaker', 'Case Maker', 'Answer every question in the Lassiter file from your own records.', 'g', () => S.cfile && S.cfile.done],
  ['cat', 'Cat Whisperer', 'Earn Exhibit A\'s respect.', 'b', () => S.flags.catPatient],
  ['payforward', 'Pay It Forward', 'Teach Pike instead of doing his work.', 's', () => S.flags.helpedPike],
  ['time', 'Time Keeper', 'Decide the fate of the depot clock.', 'b', () => S.flags.clockFixed || S.flags.clockSlow],
  ['lemon', 'Lemon Bars', 'Help Grandma Ruth start a neighborhood watch.', 'b', () => S.flags.ruthWatch],
  ['drived', 'Driver\'s Ed', 'Set up practice for Kiara.', 'b', () => S.flags.tashaHelp],
  ['allaboard', 'All Aboard', 'Send the 1924 whistle to the depot.', 'b', () => S.flags.whistleMuseum],
  ['pillar', 'Pillar of the Community', 'Become friends with 5 regulars.', 's', () => Object.keys(S.npc || {}).filter((k) => S.npc[k] >= 3).length >= 5],
  ['offmap', 'Off the Map', 'Find 5 secret spots.', 's', () => Object.keys(S.found || {}).length >= 5],
  ['kitted', 'Fully Kitted', 'Collect 15 different items.', 's', () => Object.keys(S.items || {}).length >= 15],
  ['citywide', 'City Wide', 'Unlock all five districts.', 's', () => S.unlocked.length >= 5],
  ['carto', 'Cartographer', 'Explore half of a district.', 's', () => !inside && exTotal > 1 && exCount / exTotal >= .5]
];
const st = (k) => (S.stat || {})[k] || 0, flagN = () => Object.keys(S.flags || {}).length;
TROPHIES.push(
  ['p1', 'Hot Call', 'Clear a priority 1 call.', 'b', () => st('p1') >= 1],
  ['p1x10', 'Lights and Sirens', 'Clear 10 priority 1 calls.', 's', () => st('p1') >= 10],
  ['p1x50', 'First In', 'Clear 50 priority 1 calls.', 'g', () => st('p1') >= 50],
  ['p3x20', 'The Unglamorous Work', 'Clear 20 routine calls.', 's', () => st('p3') >= 20],
  ['calls250', 'Two Hundred Fifty', 'Clear 250 calls.', 'g', () => S.calls >= 250],
  ['night10', 'Creature of the Night', 'Clear 10 calls after dark.', 's', () => st('nightCalls') >= 10],
  ['right50', 'Studied', 'Answer 50 questions right.', 'b', () => st('right') >= 50],
  ['right250', 'Book Smart', 'Answer 250 questions right.', 's', () => st('right') >= 250],
  ['right1000', 'Walking Textbook', 'Answer 1,000 questions right.', 'g', () => st('right') >= 1000],
  ['streak10', 'On Fire', 'Hit a 10-answer streak.', 's', () => (S.bestCombo || 0) >= 10],
  ['streak25', 'Unstoppable', 'Hit a 25-answer streak.', 'g', () => (S.bestCombo || 0) >= 25],
  ['sl1', 'Squad Leader 1', 'Reach Squad Leader 1.', 's', () => S.xp >= 1200],
  ['vp', 'Vice President', 'Reach the rank of Vice President.', 's', () => S.xp >= 3000],
  ['statecert', 'State Certified', 'Reach the rank of State Certified.', 'g', () => S.xp >= 7200],
  ['shift1', 'End of Watch', 'Finish a full shift.', 'b', () => st('shifts') >= 1],
  ['shift10', 'Ten Shifts In', 'Finish 10 shifts.', 's', () => st('shifts') >= 10],
  ['gradeS', 'S-Rank Shift', 'Earn an S grade on a shift report.', 's', () => st('gradeS') >= 1],
  ['gradeS5', 'Model Cadet', 'Earn five S grades.', 'g', () => st('gradeS') >= 5],
  ['allshifts', 'Around the Clock', 'Finish a Day, a Midshift and a Night shift.', 's', () => st('shift_day') && st('shift_mid') && st('shift_night')],
  ['indoors', 'Knock Knock', 'Step inside 25 buildings.', 'b', () => st('inside') >= 25],
  ['places30', 'Regular Customer', 'Visit 30 different buildings.', 's', () => Object.keys(S.inside || {}).length >= 30],
  ['disc50', 'Tour Guide', 'Discover 50 places.', 's', () => Object.keys(S.disc || {}).length >= 50],
  ['disc200', 'Knows Every Street', 'Discover 200 places.', 'g', () => Object.keys(S.disc || {}).length >= 200],
  ['secrets15', 'Urban Legend', 'Find 15 secret spots.', 'g', () => Object.keys(S.found || {}).length >= 15],
  ['boat', 'Sea Legs', 'Take out the patrol boat.', 'b', () => st('boat') >= 1],
  ['code3', 'Code 3', 'Run Code 3 to a call.', 'b', () => st('ab_code3') >= 1],
  ['helped10', 'Good Neighbor', 'Help regulars 10 times.', 'b', () => st('helped') >= 10],
  ['bestie', 'Best Friends', 'Max out a friendship with a regular.', 's', () => Object.keys(S.npc || {}).some((k) => S.npc[k] >= 6)],
  ['bestie5', 'Everybody Knows Your Name', 'Max out five friendships.', 'g', () => Object.keys(S.npc || {}).filter((k) => S.npc[k] >= 6).length >= 5],
  ['items40', 'Supply Closet', 'Collect 40 different items.', 's', () => Object.keys(S.items || {}).length >= 40],
  ['items80', 'Quartermaster', 'Collect 80 different items.', 'g', () => Object.keys(S.items || {}).length >= 80],
  ['legend', 'Academy Legend', 'Find a Rank V item.', 's', () => Object.keys(S.items || {}).some((id) => (itemById(id) || {}).r === 'l')],
  ['boots', 'Birds Think They Are Lakes', 'Find the Unnaturally Shiny Boots.', 'g', () => (S.items || {}).boots],
  ['dingle', 'Dingle Dingle', 'Find whatever a Dingle Dingle is.', 'g', () => (S.items || {}).dingle],
  ['fullkit', 'Squared Away', 'Fill all five equipment slots.', 's', () => SLOTS.every((sl) => (S.gear || {})[sl.id])],
  ['snack', 'Snack Break', 'Use 10 consumables.', 'b', () => st('used') >= 10],
  ['photo', 'Say Cheese', 'Take a photo in photo mode.', 'b', () => st('photos') >= 1],
  ['photo20', 'Department Photographer', 'Take 20 photos.', 's', () => st('photos') >= 20],
  ['choices10', 'Consequences', 'Make 10 story choices.', 's', () => flagN() >= 10],
  ['seen', 'Plan First', 'Stop Pike and make a plan at the motel.', 'b', () => S.flags.plannedMotel],
  ['report', 'Write It Down', 'Write up the threat Rosa reported.', 'b', () => S.flags.reportedThreat],
  ['witness', 'Two Signatures', 'Inventory found property with a witness.', 'b', () => S.flags.walletWitness],
  ['perimeter', 'Contain, Then Search', 'Hold the perimeter at North Spur Yard.', 'b', () => S.flags.whistlePlan],
  ['allunits', 'Cross-Trained', 'Serve with three different specialty units.', 's', () => Object.keys(S.unitsUsed || {}).length >= 3],
  // multiplayer
  ['squadup', 'Squad Up', 'Create or join a squad.', 'b', () => st('squadMade') + st('squadJoin') >= 1],
  ['leader', 'Natural Leader', 'Create a squad.', 'b', () => st('squadMade') >= 1],
  ['fullsquad', 'Full Strength', 'Be in a squad with four cadets.', 's', () => COMMS.squad && Object.keys(COMMS.squad.m || {}).length >= 4],
  ['sqbonus', 'Better Together', 'Earn 500 RP from the squad bonus.', 's', () => st('sqRP') >= 500],
  ['sqbonus5k', 'Band of Cadets', 'Earn 5,000 RP from the squad bonus.', 'g', () => st('sqRP') >= 5000],
  ['assist', 'Backup Is Here', 'Back up another cadet.', 'b', () => st('assists') >= 1],
  ['assist25', 'Always Has Your Back', 'Back up other cadets 25 times.', 'g', () => st('assists') >= 25],
  ['sqassist', 'Squad Cover', 'Back up a squadmate.', 's', () => st('sqAssist') >= 1],
  ['rally', 'Rally Point', 'Rally your squad.', 'b', () => st('sqRally') >= 1],
  ['city', 'Citywide', 'Post on the City channel.', 'b', () => st('city') >= 1],
  ['dm', 'Direct Line', 'Send a direct message.', 'b', () => st('dm') >= 1],
  ['recruiter', 'Recruiter', 'Send 5 squad invites.', 's', () => st('invites') >= 5],
  ['wave', 'Friendly Wave', 'Wave at another cadet.', 'b', () => st('waves') >= 1],
  ['squadchat', 'Squad Chatter', 'Send 25 squad messages.', 's', () => st('sqMsg') >= 25]
);
TROPHIES.push(['fact1', 'Know This', 'Complete your first fact.', 'b', () => Object.keys(S.facts || {}).length >= 1], ['fact100', 'Fact Finder', 'Complete 100 facts.', 's', () => Object.keys(S.facts || {}).length >= 100], ['factall', 'Every Fact in the Chapter', 'Complete all 558 facts.', 'g', () => Object.keys(S.facts || {}).length >= 558], ['final1', 'Transfer Orders', 'Pass a District Final Call.', 's', () => st('finals') >= 1], ['exam', 'Graduate', 'Pass the ' + CHAPTER.exam + '.', 'g', () => !!S.graduated]);
TROPHIES.push(...EP.SECRETS);
TROPHIES.push(['callS1', 'Textbook', 'Earn an S rank on a call debrief.', 'b', () => st('callS') >= 1], ['callS10', 'By the Book, Every Time', 'Earn 10 S ranks on calls.', 'g', () => st('callS') >= 10], ['coop1', 'Contact and Cover', 'Handle a co-op training call the right way with another cadet.', 's', () => st('coopGood') >= 1], ['caseSet', 'Case Closed', 'Complete a district\'s case file set.', 'g', () => st('caseSet') >= 1], ['season10', 'Halfway There', 'Reach tier 10 on the Academy Season.', 's', () => S.season && S.season.xp >= 4000], ['friends10', 'Everybody Knows Your Name', 'Become friends with 10 regulars.', 's', () => Object.keys(S.npc || {}).filter((k) => S.npc[k] >= 3).length >= 10]);
TROPHIES.push(['lore1', 'Local History', 'Discover a piece of lore out in the city.', 'b', () => LORE.some((e) => e.when.slice(0, 6) === 'visit:' && S.lore[e.id])], ['lore20', 'Town Historian', 'Discover 20 lore entries.', 's', () => LORE.filter((e) => S.lore[e.id]).length >= 20], ['loreall', 'Keeper of Port Meridian', 'Discover every lore entry.', 'g', () => LORE.every((e) => S.lore[e.id])], ['side10d', 'Neighborhood Fixture', 'Close all ten side cases in one district.', 's', () => DISTRICTS.some((D) => SIDE.filter((q) => q.d === D.id).every(sideClosed))], ['side25', 'Busy Beat', 'Close 25 side cases.', 's', () => SIDE.filter(sideClosed).length >= 25]);
TROPHIES.push(['mg1', 'Rec Room Regular', 'Play a mini game.', 'b', () => st('mg') >= 1], ['mgwin', 'Class Champion', 'Win a multiplayer mini game against other cadets.', 's', () => st('mgwin') >= 1], ['mgall', 'Well-Rounded', 'Play every Rec Room game.', 's', () => ['bowl', 'relay', 'bolo', 'run', 'gauntlet', 'spot', 'dispatch', 'squad'].every((g) => st('mg_' + g) >= 1)], ['mgace', 'Fact Bowl Ace', 'Score 5,600 or more in Fact Bowl.', 'g', () => st('mgbowlace') >= 1], ['mg10', 'Reigning Champ', 'Win 10 multiplayer mini games.', 'g', () => st('mgwin') >= 10]);
TROPHIES.push(['ops1', 'Out There', 'Finish your first patrol activity.', 'b', () => st('ops') >= 1], ['stop5', 'Eyes on the Road', 'Make five traffic stops you spotted yourself.', 's', () => st('selfStops') >= 5], ['opsClean', 'By the Book', 'Finish ten patrol activities with no unsafe choices.', 'g', () => st('opsClean') >= 10], ['opsAll', 'A Little of Everything', 'Do a traffic stop, a welfare check, a warrant, a transport and a business check.', 's', () => ['traffic', 'welfare', 'warrant', 'transport', 'business'].every((k) => st('ops_' + k) >= 1)]);
TROPHIES.push(['de1', 'Talked Down', 'Resolve a tense call with words alone.', 'b', () => st('deescWin') >= 1], ['de10', 'Voice of Calm', 'Talk down ten tense calls.', 's', () => st('deescWin') >= 10]);
TROPHIES.push(['self1', 'Proactive', 'Do your first self-initiated activity.', 'b', () => st('self') >= 1], ['self25', 'Nobody Had to Call', 'Complete 25 self-initiated activities.', 's', () => st('self') >= 25], ['stop1', 'Lights On', 'Make a traffic stop.', 'b', () => st('stops') >= 1], ['stopA', 'Textbook Stop', 'Earn an A on a traffic stop.', 's', () => st('stopA') >= 1], ['stop10', 'Traffic Unit Material', 'Make 10 traffic stops.', 'g', () => st('stops') >= 10], ['decal', 'Custom Cruiser', 'Put a decal on your patrol car.', 'b', () => st('decal') >= 1], ['kidfound', 'Right Where You Left Him', 'Reunite a lost child with family.', 's', () => st('self_kid') >= 1]);
TROPHIES.push(['off1', 'Off the Clock', 'Go off duty and do something fun.', 'b', () => st('meals') + st('games') + st('skate') + st('fish') >= 1], ['fish10', 'Hooked', 'Catch 10 fish.', 's', () => st('fish') >= 10], ['mossback', 'Old Mossback', 'Land a legendary fish.', 'g', () => st('fishLegend') >= 1], ['skate5', 'Officer Kickflip', 'Land all five tricks with Dez.', 's', () => st('skate5') >= 1], ['ride3', 'Seen It From Every Seat', 'Do all three ride-alongs.', 's', () => st('ride_sam') && st('ride_hal') && st('ride_earl')], ['home1', 'Keys in Hand', 'Get a place of your own.', 's', () => st('homes') >= 1], ['arc1', 'Real Friends', 'Finish a friendship story.', 's', () => st('arcs') >= 1], ['arc10', 'Everybody Knows Your Name', 'Finish all ten friendship stories.', 'g', () => st('arcs') >= 10], ['gators', 'Believe in the Gators', 'See the Gators win at River Stadium.', 'b', () => st('gatorwin') >= 1]);
TROPHIES.push(['pt1', 'Hooah', 'Finish a PT workout.', 'b', () => st('pt') >= 1], ['ptex', 'Excellent Across the Board', 'Score Excellent on a weekly PT test.', 'g', () => st('ptex') >= 1], ['insp1', 'Squared Away', 'Stand a uniform inspection.', 'b', () => st('insp') >= 1], ['inspP', 'Outstanding', 'Pass inspection with every item perfect.', 's', () => st('inspPerfect') >= 1], ['lb1', 'Know Where You Stand', 'Check the class standing.', 'b', () => st('standing') >= 1]);
TROPHIES.push(['squad1', 'Sim Round Squad', 'Finish a squad scenario.', 'b', () => st('mg_squad') >= 1], ['squadwin', 'Mission Success', 'Finish a squad scenario at 80% or better.', 's', () => st('squadwin') >= 1], ['gaunt', 'Last One Standing', 'Play the Trivia Gauntlet.', 'b', () => st('mg_gauntlet') >= 1]);
TROPHIES.push(['ev1', 'Community Event', 'Help out at a city event.', 'b', () => st('evtasks') >= 1], ['evgoal', 'All Hands', 'Be part of a city event that reached its goal.', 's', () => st('evgoal') >= 1], ['patch5', 'Patch Collector', 'Find 5 department patches.', 'b', () => st('patches') >= 5], ['patch25', 'Department Historian', 'Find all 25 department patches.', 'g', () => st('patches') >= 25], ['pigeon30', 'Census Taker', 'Count all 30 pigeon flocks for Sgt. Pruitt.', 's', () => Object.keys(S.pigeons || {}).length >= 30], ['album10', 'Shutterbug', 'Photograph 10 landmarks.', 's', () => Object.keys(S.album || {}).length >= 10], ['storm1', 'Weathered It', 'Work a shift through a tropical storm.', 's', () => st('stormShift') >= 1]);
TROPHIES.push(['daily1', 'Daily Grind', 'Finish a daily challenge.', 'b', () => st('daily') >= 1], ['daily3', 'Clean Sweep', 'Finish all three daily challenges in one day.', 's', () => st('daily3') >= 1], ['moto', 'Motor Unit', 'Ride the police motorcycle.', 's', () => st('ride_moto') >= 1], ['bikecop', 'Pedal Patrol', 'Ride the patrol bicycle.', 's', () => st('ride_bike') >= 1], ['judge2', 'Judge II', 'Ride with the mounted unit.', 'g', () => st('ride_horse') >= 1], ['evgear', 'Dressed for the Occasion', 'Earn a city event outfit.', 's', () => st('evgear') >= 1], ['trustmap', 'Know Your Beat', 'Open the community trust map.', 'b', () => st('trustMap') >= 1]);
TROPHIES.push(['plat', 'Port Meridian\'s Finest', 'Earn every other trophy.', 'p', () => TROPHIES.every((t) => t[0] === 'plat' || (S.trophies || {})[t[0]])]);
const TIER = { b: ['Bronze', '#cd7f32'], s: ['Silver', '#c9d2dd'], g: ['Gold', '#f5b800'], p: ['Platinum', '#9ee7ff'] };
let trT = 3, trQ = [], trBusy = false;
// a quarter of the trophies every half second (the same two-second cycle, no 0.8 ms burst in one frame)
let trK = 0; function trophyCheck(dt) { trT -= dt; if (trT > 0 || ATTRACT) return; trT = .5; S.trophies = S.trophies || {}; let got = false; const k = trK++ & 3; TROPHIES.forEach((t, i) => { if ((i & 3) !== k) return; if (S.trophies[t[0]]) return; let ok = false; try { ok = !!t[4](); } catch (e) {} if (ok) { S.trophies[t[0]] = Date.now(); trQ.push(t); got = true; } }); if (got) { saveS(); trophyToast(); } }
function trophyToast() {
  if (trBusy || !trQ.length) return; if (!quiet('trophy') || loreFirst() || stageBusy() || !$('modal').hidden || !$('dlg').hidden) { setTimeout(trophyToast, 900); return; } trBusy = true; const t = trQ.shift(), [tn, col] = TIER[t[3]], el = $('trToast');
  el.innerHTML = '<span class="trCup" style="--c:' + col + '">🏆</span><div><small>Trophy unlocked · ' + tn + '</small><b>' + esc(t[1]) + '</b><em>' + esc(t[2]) + '</em></div>'; el.hidden = false; el.classList.remove('in'); void el.offsetWidth; el.classList.add('in');
  if (S.sound) [784, 988, 1175, 1568].forEach((f, i) => beep(f, .4, 'sine', .03, i * .07));
  setTimeout(() => { el.classList.remove('in'); setTimeout(() => { el.hidden = true; trBusy = false; /* a run of trophies leaves a gap so a waiting lore card or banner gets its turn */ if (loreQ.length || bannerQ.length) setTimeout(trophyToast, 1200); else trophyToast(); }, 450); }, 4200);
}
function trophyRoom(back) {
  S.trophies = S.trophies || {}; const n = TROPHIES.filter((t) => S.trophies[t[0]]).length, el = fe(); el.hidden = false; el.onclick = null; el.className = 'fe menuBg';
  el.innerHTML = '<div class="feCard wide"><div class="feHead"><span>' + n + ' of ' + TROPHIES.length + ' · ' + Math.round(n / TROPHIES.length * 100) + '%</span><h2>Trophies</h2><div class="trBar"><i style="width:' + (n / TROPHIES.length * 100) + '%"></i></div></div><div class="trGrid">' +
    TROPHIES.map((t) => { const has = S.trophies[t[0]], [tn, col] = TIER[t[3]], hid = t[5] === 'secret' && !has; return '<div class="trItem' + (has ? ' has' : '') + '" style="--c:' + col + '"><span>' + (has ? '🏆' : hid ? '❔' : '🔒') + '</span><div><b>' + (hid ? 'Secret trophy' : esc(t[1])) + '</b><small>' + (hid ? 'Hidden' : tn) + (has ? ' · ' + new Date(has).toLocaleDateString() + (t[5] === 'secret' ? ' · secret' : '') : '') + '</small><em>' + (hid ? 'Keep exploring. You\'ll know it when you find it.' : esc(t[2])) + '</em></div></div>'; }).join('') +
    '</div><div class="feBtns"><button type="button" class="feBtn" id="trBack">Back</button></div></div>';
  $('trBack').onclick = () => { feSound('back'); back(); };
}
// ---- credits (the fictional studio's team) ----
function credits(back) {
  const el = fe(); el.hidden = false; el.onclick = null; el.className = 'fe credits';
  const roll = [['A ' + STUDIO.name + ' Production', ''], ['PATROL CITY', 'big'], ['Game Director', 'Avery Lindqvist'], ['Creative Director', 'Marcus Okoye'], ['Lead Writer', 'Simone Delacroix'], ['Narrative Design', 'Theo Park · Rania Haddad'], ['Lead Designer', 'Jonah Whitfield'], ['Systems Design', 'Priya Raman · Cole Brennan'], ['Level & World Design', 'Inez Moreno · Dmitri Volkov · Hana Sato'], ['Art Director', 'Celeste Navarro'], ['Environment Art', 'Kofi Mensah · Lena Fischer · Omar Aziz'], ['Character Art', 'Mei Tanaka · Ruth Adeyemi'], ['Lighting & VFX', 'Gabriel Costa'], ['Lead Engineer', 'Nadia Petrov'], ['Engine (' + STUDIO.engine + ')', 'Samuel Achebe · Ilse Varga · Diego Ruiz'], ['Online & Chat', 'Tara Quinn'], ['Audio Director', 'Elias Montgomery'], ['Original Score', 'Elias Montgomery · Joy Ferreira'], ['Sound Design', 'Felix Brandt'], ['UX & Accessibility', 'Amara Osei'], ['QA Lead', 'Ben Carver'], ['Subject Matter Review', 'The Port Meridian Training Unit'], ['Featuring', 'Sgt. Dana Castillo · Lt. Femi Okonkwo · Marjorie "Velvet" Hale · Cadet Jordan Pike · Cadet Riley Navarro · Exhibit A, as herself'], ['Special Thanks', 'Class 26-10 · every cadet who studied for this · Mr. Delgado\'s hot dog cart'], ['', 'No cadets were harmed in the making of this game. Every scenario is a sim round.'], ['', 'Meridian Forge, the Port Meridian Police Department and everyone in Port Meridian are fictional.'], ['THANK YOU FOR PLAYING', 'big']];
  el.innerHTML = '<div class="crRoll">' + roll.map(([a, b]) => b === 'big' ? '<h2>' + esc(a) + '</h2>' : '<div class="crRow">' + (a ? '<small>' + esc(a) + '</small>' : '') + '<b>' + esc(b) + '</b></div>').join('') + '</div><button type="button" class="bootSkip" id="crBack">Back ›</button>';
  const stopCue = cuePlay('credits_cue'), done = () => { stopCue(); if (S.sound) music.start('title'); back(); };
  const r = el.querySelector('.crRoll'); r.style.animationDuration = '68s' /* as long as "Last Watch": the motif lands with the last names */; r.addEventListener('animationend', done);
  $('crBack').onclick = (e) => { e.stopPropagation(); feSound('back'); done(); };
}
// ---- Shift Rotation: what it is, before you start (only after graduating) ----
function rotationInfo(go, back) {
  const el = fe(); el.hidden = false; el.onclick = null; el.className = 'fe menuBg'; const nx = ['Day shift', 'Midshift', 'Night shift'][(S.nightRuns || 0) % 3];
  el.innerHTML = '<div class="feCard"><div class="feHead"><span>After graduation</span><h2>Shift Rotation</h2></div><div class="rotInfo">' +
    '<p>One short, hard shift for a score. Each run rotates to the next shift: day, mid, then night.</p>' +
    '<p>You start right away (no roll call) in a random district you\'ve opened, in rough weather, and calls come faster.</p>' +
    '<p>Everything you do still counts for your career, and your own shift is kept. At end of watch you get a score and your best.</p>' +
    '<p class="rotNext"><b>Next up:</b> ' + nx + (S.nightBest ? ' · <b>Best:</b> ' + S.nightBest : '') + '</p></div>' +
    '<div class="feBtns"><button type="button" class="feBtn" id="rotBack">Back</button><button type="button" class="feBtn pri" id="rotGo">Start the shift</button></div></div>';
  $('rotBack').onclick = () => { feSound('back'); back(); };
  $('rotGo').onclick = () => { feSound('ok'); S.nightRun = 1; saveS(); el.hidden = true; el.innerHTML = ''; el.className = 'fe'; go(); };
  setTimeout(() => $('rotGo') && $('rotGo').focus({ preventScroll: true }), 50);
}
// ---- main menu on the title screen ----
function mainMenu(go) {
  const t = $('title'), has = !!S.cs, items = [[has ? 'Continue' : 'Begin Your Career', go, has ? S.cs + ' · ' + L.rankFull(S.xp).label : 'Port Meridian is waiting'], ...(has && S.graduated ? [['Shift Rotation', () => rotationInfo(go, menuBack), 'A scored challenge shift' + (S.nightBest ? ' · best ' + S.nightBest : '')]] : []), ['The Briefing', () => BRIEF.play(() => { if (S.sound) music.start('title'); }), 'Replay the opening cinematic'], ['Settings', () => settingsPanel(menuBack), 'Sound, display, controls and saves'], ['Trophies', () => trophyRoom(menuBack), (S.trophies ? Object.keys(S.trophies).length : 0) + ' / ' + TROPHIES.length], ['Credits', () => credits(menuBack), 'Who built Port Meridian']];
  function menuBack() { const el = fe(); el.hidden = true; el.innerHTML = ''; el.className = 'fe'; t.querySelector('.tiMenu button') && t.querySelector('.tiMenu button').focus(); }
  const m = t.querySelector('.tiMenu'); { const old = t.querySelector('.tiCont'); if (old) old.remove(); if (has) { const slot = t.querySelector('.ixAssign'); if (slot) { slot.innerHTML = ON.continueCard(); const cc = slot.querySelector('.tiCont'); if (cc) { cc.setAttribute('role', 'button'); cc.tabIndex = 0; cc.onclick = (e) => { e.stopPropagation(); feSound('ok'); items[0][1](); }; } } /* the assignment card is the way back in: one tap, like a console's continue tile */ else m.insertAdjacentHTML('beforebegin', ON.continueCard()); } }
  m.innerHTML = items.map((x, i) => '<button type="button" data-i="' + i + '"' + (i === 0 ? ' class="pri"' : '') + '><b>' + esc(x[0]) + '</b>' + (x[2] ? '<small>' + esc(x[2]) + '</small>' : '') + '</button>').join('');
  m.querySelectorAll('button').forEach((b) => { b.onmouseenter = () => feSound('move'); b.onclick = (e) => { e.stopPropagation(); feSound('ok'); items[+b.dataset.i][1](); }; });
  m.onkeydown = (e) => { const bs = [...m.querySelectorAll('button')], i = bs.indexOf(document.activeElement); if (e.key === 'ArrowDown') { bs[(i + 1) % bs.length].focus(); feSound('move'); e.preventDefault(); } if (e.key === 'ArrowUp') { bs[(i - 1 + bs.length) % bs.length].focus(); feSound('move'); e.preventDefault(); } };
  setTimeout(() => { const b = m.querySelector('button'); if (b) b.focus({ preventScroll: true }); }, 900);
}
// ---- pause menu ----
let PAUSED_BY_MENU = false;
// the pause menu is grouped by what you want to do; every entry has an icon from the same set as the action bar
const PM_GROUPS = [['Learn', ['How to Play']], ['On duty', ['District Incident', 'My Beat', 'Investigations', 'Partner Care', 'Weekend PT Meet', 'Go off duty', 'Go back on duty', 'Training and Causes', 'Squad Dispatch Board', 'Rec Room · Mini Games', 'PT', 'Uniform Inspection', 'Daily Challenges', 'Academy Calendar', 'This Week in the City', 'Photo Mode']],
  ['Progress', ['Your Path', 'Specialty Units', 'Other Lives', 'The Gazette', 'Service Record', 'Field Journal', 'Case Files', 'Mystery Board', 'Collections', 'Trophies', 'Academy Season', 'Class Standing', 'Leaderboards', 'Rival: Cadet Vance', 'Community Trust Map', 'Locker', 'Quest Items']],
  ['Options', ['Settings', 'Controls', 'Display & Audio', 'Saves & Backups', 'New Game+ · FTO', 'Report a problem', 'Quit to Title']]];
const PATH_MERGED = new Set(['Service Record', 'Academy Season', 'Class Standing', 'Trophies', 'Collections', 'Academy Calendar']);
const PM_ICON = { 'How to Play': 'book', 'Specialty Units': 'star', 'Your Path': 'flag', 'Other Lives': 'walk', 'The Gazette': 'book', 'Quest Items': 'key', 'District Incident': 'flag', 'My Beat': 'map', Investigations: 'folder', 'Partner Care': 'heart', 'Weekend PT Meet': 'dumbbell', 'Service Record': 'star', 'Squad Dispatch Board': 'map', 'Field Journal': 'book', 'Rec Room · Mini Games': 'pad', 'Go off duty': 'coffee', 'Training and Causes': 'star', 'Go back on duty': 'badge', PT: 'dumbbell', 'Uniform Inspection': 'shirt', 'Class Standing': 'bars', 'Daily Challenges': 'cal', 'Academy Calendar': 'cal', 'This Week in the City': 'city', 'Academy Season': 'trophy', 'Mystery Board': 'puzzle', 'Rival: Cadet Vance': 'rival', Leaderboards: 'podium', 'Case Files': 'folder', Collections: 'grid', 'Community Trust Map': 'heart', Locker: 'locker', 'Photo Mode': 'camera', Trophies: 'trophy', Settings: 'gear', Controls: 'keys', 'Display & Audio': 'screen', 'Saves & Backups': 'cloud', 'New Game+ · FTO': 'redo', 'Report a problem': 'flag', 'Quit to Title': 'power' };
const ICON_FILL_PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z"/></svg>';
function pauseMenu() {
  if (ATTRACT || PHOTO || !$('start').hidden || looting || document.querySelector('.lorePop, .tCard, .introCine')) return; const el = fe(); if (!el.hidden) return;
  const was = paused; paused = true; PAUSED_BY_MENU = true; el.hidden = false; el.className = 'fe pauseBg';
  const close = () => { el.hidden = true; el.innerHTML = ''; el.className = 'fe'; paused = was; PAUSED_BY_MENU = false; };
  const items = [['Resume', close], ['ID Card', () => { close(); idCard(); }], ['Service Record', () => { close(); REW.panel(); }], ['Specialty Units', () => { close(); unitPicker(); }], ['Quest Items', () => { close(); qItemsPanel(); }], ['My Beat', () => { close(); CITY.beatPanel(); }], ['Investigations', () => { close(); CITY.casesPanel(); }], ['Weekend PT Meet', () => { close(); CITY.meetPanel(); }], ...(CITY.hasAnimal() ? [['Partner Care', () => { close(); CITY.animalPanel(); }]] : []), ...(CITY.live ? [['District Incident', () => { close(); CITY.pickRole(); }]] : []), ...(S.squad && S.squad.lead ? [['Squad Dispatch Board', () => { close(); COOP.board(); }]] : []), ['Field Journal', () => { close(); journal(); }], ['Rec Room · Mini Games', () => { close(); MG.open(); }], [S.offDuty ? 'Go back on duty' : 'Go off duty', () => { close(); OFF.toggle(); }], ['Training and Causes', () => { close(); SPEND.panel(); }], ['PT', () => { close(); ACAD.ptMenu(); }], ['Uniform Inspection', () => { close(); ACAD.inspMenu(); }], ['Class Standing', () => { close(); ACAD.standing(); }], ['Daily Challenges', () => { close(); EVT.dailyCard(); }], ['Academy Calendar', () => { close(); CAL.panel(); }], ['This Week in the City', () => { close(); EVT.eventCard(); }], ['Academy Season', () => { close(); POL.seasonPanel(); }], ['Mystery Board', () => { close(); EP.board(); }], ['Rival: Cadet Vance', () => { close(); EP.rivalPanel(); }], ['Leaderboards', () => { close(); EP.boards(); }], ['Case Files', () => { close(); POL.caseFiles(); }], ['Collections', () => { close(); EVT.collections(); }], ['Community Trust Map', () => { close(); trustMap(); }], ['Locker', () => { close(); locker(); }], ['Photo Mode', () => { close(); photoMode(); }], ['Other Lives', () => { close(); LV.panel(); }], ['The Gazette', () => { close(); LV.gazette(); }], ['Trophies', () => trophyRoom(pauseMenuAgain)], ['Settings', () => settingsPanel(pauseMenuAgain)], ['Controls', () => POL.controlsPanel(pauseMenuAgain)], ['Display & Audio', () => EP.calibrate(pauseMenuAgain)], ['Saves & Backups', () => SAFE.savesPanel(pauseMenuAgain)], ['New Game+ · FTO', () => NG.panel(pauseMenuAgain)], ['Report a problem', () => SAFE.reportPanel(pauseMenuAgain)], ['Quit to Title', () => { saveS(); location.reload(); }]];
  // the progress screens now live under Your Path
  for (let k = items.length - 1; k > 0; k--) if (PATH_MERGED.has(items[k][0].replace(/ <i.*$/, ''))) items.splice(k, 1);
  items.splice(1, 0, ['Your Path', () => { close(); PATH.panel(); }]); items.splice(1, 0, ['How to Play', () => { close(); HOWTO.open(); }]);
  ON.gateMenu(items); SAFE.cloudSave(false);
  function pauseMenuAgain() { el.hidden = true; paused = was; PAUSED_BY_MENU = false; pauseMenu(); }
  const h = hourNow(), hh = String(Math.floor(h)).padStart(2, '0') + String(Math.floor((h % 1) * 60)).padStart(2, '0');
  const groups = PM_GROUPS.map(([gname, labels]) => [gname, items.map((x, i) => [x, i]).filter(([x]) => labels.indexOf(x[0].replace(/ <i.*$/, '')) >= 0)]).filter((gx) => gx[1].length), used = new Set(groups.flatMap((gx) => gx[1].map((y) => y[1])));
  const rest = items.map((x, i) => [x, i]).filter(([x, i]) => i > 0 && !used.has(i)); if (rest.length) groups.splice(1, 0, ['More', rest]);
  const tile = ([x, i]) => { const base = x[0].replace(/ <i.*$/, ''), tag = x[0].indexOf('newTag') >= 0 ? '<i class="newTag">NEW</i>' : ''; return '<button type="button" class="pmT' + (/Quit|Report/.test(base) ? ' danger' : '') + '" data-i="' + i + '"><span class="uiIco">' + ico(PM_ICON[base] || PM_ICON[base.replace(/^Go (off|back on) duty$/, 'Go off duty')] || 'star') + '</span>' + esc(base) + tag + '</button>'; };
  el.innerHTML = '<div class="pmBox v2"><div class="pmTop"><div class="pmHead"><small>' + esc(W.D.name) + ' · ' + hh + ' hrs</small><h2>Paused</h2><p>' + esc(S.cs) + ' · ' + esc(unitName(U())) + ' · ' + esc(L.rankOf(S.xp).name) + '</p></div><button type="button" class="pmResume" data-i="0">' + ICON_FILL_PLAY + 'Resume</button></div><div class="pmSecs">' + groups.map(([gname, list]) => '<div class="pmSec"><small><i class="pmApp">' + ({ 'On duty': 'CAD', Progress: 'RMS', Options: 'SYS', More: 'LMS' }[gname] || 'APP') + '</i>' + gname + '</small><div class="pmGrid">' + list.map(tile).join('') + '</div></div>').join('') + '</div><div class="pmFoot">' + (activeQ() ? '<b>' + esc(activeQ().title) + '</b> · ' + esc(activeQ().step.goal) : 'Patrol your district') + '</div></div>';
  el.querySelectorAll('[data-i]').forEach((b) => { b.onmouseenter = () => feSound('move'); b.onclick = () => { feSound('ok'); items[+b.dataset.i][1](); }; });
  el.onclick = (e) => { if (e.target === el) close(); };
  setTimeout(() => { const b = el.querySelector('.pmResume'); if (b) b.focus({ preventScroll: true }); }, 50);
  pauseMenu.close = close;
}
addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { if (document.querySelector('.brief')) return; /* Escape skips the cutscene; it never also opens the pause menu behind it */ { const gc = document.querySelector('.gradCred .icSkip'); if (gc) { gc.click(); return; } } /* and closes the credits */ if (PHOTO) { photoExit(); return; } const el = fe(); if (!el.hidden && PAUSED_BY_MENU && pauseMenu.close) { pauseMenu.close(); return; } if (!$('modal').hidden || !$('dlg').hidden) return; pauseMenu(); }
  if ((e.key || '').toLowerCase() === ((S.cfg.keys || {}).photo || 'p') && !(e.target.closest && e.target.closest('input,textarea')) && !ATTRACT && $('modal').hidden && fe().hidden) { if (PHOTO) photoExit(); else photoMode(); }
});
// ---- loading screen between districts ----
const TIPS = ['Walk around your car before every shift. Tires, leaks, lights.', 'Regulars remember how you treat them. So does the city.', 'Side cases change the main story in ways you won\'t see coming.', 'Code 3 gets you there faster, but it costs you later.', 'Press P (or Menu › Photo Mode) for photo mode. Port Meridian is photogenic at 1900 hrs.', 'Equip gear in the Locker. The right boots matter more than you think.', 'Answer streaks multiply your RP. Keep the fire going.', 'Midshift sees both Day and Night units on the street.', 'Exhibit A does not come when called. Exhibit A comes when ready.'];
function travel(did, then) {
  if (FAST) { load(did); if (then) then(); return; }
  const D = DISTRICTS[did], mine = EP.loadLore(did), lore = mine || LORE.find((x) => x.when === 'd' + did) || LORE[0], el = $('ld'), rp = EP.repOf(did);
  el.innerHTML = EP.loadArt(did) + '<div class="ldTxt"><small>Now entering · <span style="color:' + rp.col + '">' + esc(rp.name) + '</span></small><h2>' + esc(D.name) + '</h2>' + (mine ? '<div class="ldLore"><b>📖 From your field journal: ' + esc(mine.title) + '</b><p>' + esc(mine.text) + '</p></div>' : '<p>' + esc(lore.text.split('. ')[0]) + '.</p>') + '</div><div class="ldFoot"><div class="ldTip"><b>Tip</b> ' + esc(rnd(TIPS.concat(EP.TIPS2))) + '</div><div class="ldBar"><i></i></div></div>';
  el.hidden = false; el.classList.remove('out'); paused = true;
  const bar = el.querySelector('.ldBar i'); let p = 0; const t0 = performance.now();
  requestAnimationFrame(() => requestAnimationFrame(() => {
    load(did);
    /* the bar used to run a fixed 1.5 s plus a 0.5 s fade even though the district is built by now; it now fills in 0.6 s and fades in 0.3 s (about 1.1 s sooner into play, every trip) */ const tick = () => { p = Math.min(1, (performance.now() - t0) / 600); bar.style.width = (p * 100) + '%'; if (p < 1) requestAnimationFrame(tick); else { el.classList.add('out'); setTimeout(() => { el.hidden = true; paused = false; if (then) then(); setTimeout(chapterCard, 400); }, 300); } };
    tick();
  }));
}
// ---- cinematic chapter cards ----
const NUMW = ['One', 'Two', 'Three', 'Four', 'Five'];
function chapterCard(force) {
  if (FAST || inside) return; if (!$('modal').hidden || paused || !fe().hidden) { setTimeout(() => chapterCard(force), 700); return; }
  const c = chap(); S.cards = S.cards || {}; if (!c || (!force && (S.cards[c.d] || (S.story[c.d] || 0) > 0))) return; S.cards[c.d] = 1; saveS();
  const el = $('chCard'); el.innerHTML = '<div class="ccBars"></div><div class="ccIn"><small>Chapter ' + NUMW[c.d] + '</small><h2>' + esc(c.title) + '</h2><p>' + esc(c.sub) + '</p></div>'; el.hidden = false; el.classList.remove('out'); void el.offsetWidth; el.classList.add('in');
  music.sting('promo'); paused = true; document.body.classList.add('cine'); const end = () => { el.onclick = null; el.classList.add('out'); document.body.classList.remove('cine'); setTimeout(() => { el.hidden = true; el.classList.remove('in', 'out'); paused = false; }, 600); };
  const tm = setTimeout(end, 4200); el.onclick = () => { clearTimeout(tm); end(); };
}
// ---- autosave icon ----
let saveVisT = 0;
// saves made during one action (end of watch alone saved five times) are written once, at the end of that action:
// the write happens before control returns to the browser, so nothing is lost on a reload or a closed tab
let SAVEQ = false;
function saveS() { if (SAVEQ) return; SAVEQ = true; queueMicrotask(() => { SAVEQ = false; saveNow(); }); }
function saveNow() { if (window.__pcEnded) return; /* a career just ended: the next save is already written */ exFlush(true); L.saveState(S); const now = performance.now(); if (now - saveVisT < 5000 || ATTRACT) return; saveVisT = now; const el = $('saving'); el.hidden = false; el.classList.add('in'); setTimeout(() => { el.classList.remove('in'); setTimeout(() => { el.hidden = true; }, 400); }, 1400); }
// ---- camera shake ----
const SHK = { t: 0, a: 0 };
function shake(a, d) { if (!S.cfg.shake || !S.cfg.motion) return; SHK.a = Math.max(SHK.a, a); SHK.t = Math.max(SHK.t, d || .4); }
function shakeUpdate(dt) { if (SHK.t <= 0) { if (cv.style.transform) cv.style.transform = ''; return; } SHK.t -= dt; const k = SHK.a * Math.max(0, SHK.t); cv.style.transform = 'translate(' + ((Math.random() - .5) * k * 2).toFixed(1) + 'px,' + ((Math.random() - .5) * k * 2).toFixed(1) + 'px)'; if (SHK.t <= 0) SHK.a = 0; }
// ---- photo mode ----
let PHOTO = null;
const FILTERS = [['Natural', 'none'], ['Noir', 'grayscale(1) contrast(1.3) brightness(.95)'], ['Golden Hour', 'sepia(.35) saturate(1.4) hue-rotate(-12deg) brightness(1.06)'], ['Midnight', 'saturate(.65) hue-rotate(18deg) brightness(.85) contrast(1.15)'], ['Vintage Film', 'sepia(.6) contrast(.92) brightness(1.08) saturate(.8)'], ['Vivid', 'saturate(1.65) contrast(1.12)']];
function photoMode() {
  if (PHOTO || ATTRACT) return; closeModal(); PHOTO = { f: 0, vig: true, mark: true, was: paused }; paused = true; document.body.classList.add('photo');
  const el = $('photo'); el.hidden = false;
  const draw = () => { el.innerHTML = '<div class="phTop"><b>PHOTO MODE</b><small>Drag to frame · pinch or ± to zoom</small></div><div class="phBar"><div class="phF">' + FILTERS.map((f, i) => '<button type="button" data-f="' + i + '" class="' + (i === PHOTO.f ? 'on' : '') + '">' + f[0] + '</button>').join('') + '</div><div class="phR"><button type="button" id="phV" class="' + (PHOTO.vig ? 'on' : '') + '">Vignette</button><button type="button" id="phM" class="' + (PHOTO.mark ? 'on' : '') + '">Logo</button><button type="button" id="phZo">−</button><button type="button" id="phZi">+</button><button type="button" class="phShot" id="phShot">📸 Capture</button><button type="button" id="phX">Exit</button></div></div><div class="phVig' + (PHOTO.vig ? '' : ' off') + '"></div>' + (PHOTO.mark ? '<div class="phMark"><b>PATROL CITY</b><small>' + esc(WORLD.city) + ' · ' + esc(W.D.name) + '</small></div>' : '');
    cv.style.filter = FILTERS[PHOTO.f][1] === 'none' ? '' : FILTERS[PHOTO.f][1];
    el.querySelectorAll('[data-f]').forEach((b) => b.onclick = () => { PHOTO.f = +b.dataset.f; feSound('move'); draw(); });
    $('phV').onclick = () => { PHOTO.vig = !PHOTO.vig; draw(); }; $('phM').onclick = () => { PHOTO.mark = !PHOTO.mark; draw(); };
    $('phZi').onclick = () => { cam.zUser = Math.min(2.6, cam.zUser * 1.15); }; $('phZo').onclick = () => { cam.zUser = Math.max(.5, cam.zUser / 1.15); };
    $('phShot').onclick = capture; $('phX').onclick = photoExit; };
  draw();
}
function capture() { try { const [cx, cy] = unIso(cam.x, cam.y); EVT.photo(cx, cy); } catch (e) {}
  const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; const g = c.getContext('2d');
  g.filter = FILTERS[PHOTO.f][1]; g.drawImage(cv, 0, 0); g.filter = 'none';
  if (PHOTO.vig) { const v = g.createRadialGradient(c.width / 2, c.height / 2, Math.min(c.width, c.height) * .35, c.width / 2, c.height / 2, Math.max(c.width, c.height) * .75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.55)'); g.fillStyle = v; g.fillRect(0, 0, c.width, c.height); }
  if (PHOTO.mark) { const s = c.width / 1400; g.font = '900 ' + Math.round(54 * s) + 'px "Meridian", sans-serif'; g.fillStyle = 'rgba(255,255,255,.92)'; g.textBaseline = 'bottom'; g.fillText('PATROL', 36 * s, c.height - 62 * s); g.fillStyle = '#f5b800'; g.fillText('CITY', 36 * s + g.measureText('PATROL ').width, c.height - 62 * s); g.font = '700 ' + Math.round(18 * s) + 'px Meridian,system-ui'; g.fillStyle = 'rgba(255,255,255,.75)'; g.fillText(WORLD.city + ' · ' + W.D.name + ' · ' + S.cs, 38 * s, c.height - 36 * s); }
  const fl = document.createElement('div'); fl.className = 'phFlash'; document.body.appendChild(fl); setTimeout(() => fl.remove(), 600);
  if (S.sound) { beep(2400, .03, 'square', .03); beep(1200, .06, 'square', .02, .05); }
  try { const a = document.createElement('a'); a.download = 'patrol-city-' + new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-') + '.png'; a.href = c.toDataURL('image/png'); a.click(); } catch (e) { toast('Could not save the photo on this device.'); }
  try { const t = document.createElement('canvas'); t.width = 192; t.height = Math.round(192 * c.height / c.width); t.getContext('2d').drawImage(c, 0, 0, t.width, t.height); S.wall = (S.wall || []).concat([{ src: t.toDataURL('image/jpeg', .72), sh: MEM.shiftNo, d: W ? W.D.name : '' }]).slice(-6); } catch (e) {} /* a small copy for the squad room wall (rec 90) */
  S.photos = (S.photos || 0) + 1; stat('photos'); saveS();
}
function photoExit() { if (!PHOTO) return; cv.style.filter = ''; document.body.classList.remove('photo'); $('photo').hidden = true; $('photo').innerHTML = ''; paused = PHOTO.was; PHOTO = null; }

// ---------- boot ----------
const FAST = /[?&]skiptitle\b/.test(location.search); // test / dev: no logos or loading screens
function resize(drs) { setTimeout(() => { if (GPUON) gpuShow(true); }, 0); /* the GPU city's canvas follows the street canvas */ const q = (S.cfg || {}).quality || 'high', dev = window.devicePixelRatio || 1; dpr = q === 'ultra' ? Math.min(3, Math.max(dev, 3840 / Math.max(innerWidth, innerHeight))) : Math.min(q === 'low' ? 1 : q === 'medium' ? 1.5 : 2, dev); { const rs = Number((S.cfg || {}).res); if (rs > 0 && q !== 'ultra') dpr = Math.max(.5, dev * rs); } /* Resolution in Settings (owner's idea, 2026-12-01): a share of the screen's real pixels, the player's own trade of sharpness for speed; Auto leaves it to the quality */ const base = dpr; DPRB = base; dpr = Math.max(Math.min(1, base) * Math.min(1, DRS.k / .6), base * DRS.k); /* normal steps stop at one drawing pixel per screen pixel; the floor's last steps (under 60%, only on the lowest tier still under 30 fps) ease below it, with no jump back */
  { const want = Math.min(q === 'low' ? 1 : q === 'medium' ? 1.5 : q === 'ultra' ? 3 : 2, Math.ceil(base * 1.25 * 2) / 2); const gw = Math.min(2, want); if (gw !== GRES) { setGroundRes(gw); if (G && G.chunks) { G.chunks.clear(); G.gres = gw; G.gen = (G.gen || 0) + 1; } } RES_CAP = want; spriteResTick(true); } cw = innerWidth; ch = innerHeight; cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr); if (DPB && dpr === dev && DPB[0] && Math.abs(DPB[0] - cv.width) <= 2 && Math.abs(DPB[1] - cv.height) <= 2) { cv.width = DPB[0]; cv.height = DPB[1]; } /* rec 32: at full resolution, the exact device pixels the screen shows (125% and 150% Windows scaling), so the picture is never resampled */ cv.style.width = cw + 'px'; cv.style.height = ch + 'px'; cam.zUser = S.zoom || (cw < 600 ? .85 : 1.15); if (!ZINIT) { ZINIT = 1; cam.z = cam.zUser; } }
let ZINIT = 0;
let DPB = null; try { new ResizeObserver((es) => { const b = es[0] && es[0].devicePixelContentBoxSize && es[0].devicePixelContentBoxSize[0]; if (!b) return; const n = [b.inlineSize, b.blockSize]; if (!DPB || n[0] !== DPB[0] || n[1] !== DPB[1]) { DPB = n; resize(true); } }).observe(cv, { box: 'device-pixel-content-box' }); } catch (e) {} /* Chromium only; elsewhere the rounded size stays */
addEventListener('resize', resize); resize();
// soft round light and shadow spots are drawn once per color and stamped, instead of building a new gradient for every lamp every frame
const RADS = new Map(); let HGLOW = null; let FOGR = null;
// pass 50: a light sheet is twice the screen each way; only the part on screen is named in the copy, so the copy never
// walks the three quarters that fall off the edges
function sheetCopy(g, c, x, y) { const W = g.canvas.width, H = g.canvas.height, x0 = Math.max(0, Math.round(x)), y0 = Math.max(0, Math.round(y)), x1 = Math.min(W, Math.round(x) + c.width), y1 = Math.min(H, Math.round(y) + c.height); if (x1 > x0 && y1 > y0) g.drawImage(c, x0 - Math.round(x), y0 - Math.round(y), x1 - x0, y1 - y0, x0, y0, x1 - x0, y1 - y0); } // the fog's clear circle (pass 37)
// a streetlight's whole glow, drawn once per lamp color: the bright head, its soft halo and the warm oval pool it lays on
// the pavement below (in perspective, wider than deep, so it reads as light on the ground and not a ball in the air)
const LGS = new Map();
function lampGlowSpr(LM) { let c = LGS.get(LM); if (c) return c; c = document.createElement('canvas'); c.width = 208; c.height = 224; const g = c.getContext('2d'); g.scale(2, 2); g.globalCompositeOperation = 'lighter';
  const blob = (x, y, r, sy, a) => { g.save(); g.translate(x, y); g.scale(1, sy); const gr = g.createRadialGradient(0, 0, 0, 0, 0, r); gr.addColorStop(0, 'rgba(' + LM + ',' + a + ')'); gr.addColorStop(.5, 'rgba(' + LM + ',' + (a * .45).toFixed(3) + ')'); gr.addColorStop(1, 'rgba(' + LM + ',0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fill(); g.restore(); };
  blob(52, 81, 52, .5, .26); blob(52, 81, 22, .5, .2); blob(52, 46, 46, 1, .12); blob(52, 46, 18, 1, .55); LGS.set(LM, c); return c; }
// a light stamped at the size it lands on screen, made once per size (speed pass, 2026-12-01): a stretched draw costs
// about fifteen times a 1:1 copy where the browser draws without the graphics chip, and the night layers take dozens of
// lights a frame. The stamp is the very same sprite drawn at that size; its corner is placed on the nearest pixel.
// Sizes change while the camera zooms, so at most six new stamps are made a frame (the rest are drawn stretched, as
// before) and the stamps kept stay under about 12 MB.
const STAMPS = new Map(), STAMPK = new Map(); let stampPx = 0, stampNew = 0, stampFrame = -1;
// pass 18 (2026-12-02): the dark sheet. Street lamps, canopies, masts, string lights and lit windows don't move, but each
// frame cut every one of them out of the night's dark again (most of the lighting's cost). They are cut once into a
// sheet anchored to the world, larger than the screen by half a screen each way; each frame copies the screen's part
// 1:1 and cuts only what moves (cars, you, other players, markers, scenes). The sheet is made again when you travel past
// its margin, the zoom or the dark changes, or a lamp turns on or off. A building whose windows light up later (its
// drawing arrives) has its windows cut into the sheet then: a cut multiplies what's left of the dark, so cuts made later
// land exactly as they would have. Its origin and the camera are whole pixels, so every cut lands where it did.
let DS = null, SHZ = 0, SHN = 0;
function sheetHole(g, ix, iy, r, k, ox, oy, z) { const x = ix * z + ox, y = iy * z + oy, rr = r * z; stampAt(g, radSprite('#000'), '#000', x - rr, y - rr, rr * 2, rr * 2, k); }
function darkSheet(z, tx, ty, W0, H0, dkFill) { /* dkFill: the dark's color at full strength */
  const sig = dkFill + '|' + z + '|' + W.did + '|' + (inside ? 1 : 0), vx0 = -tx, vy0 = -ty;
  if (!DS || DS.sig !== sig || DS.W0 !== W0 || DS.H0 !== H0 || vx0 < DS.bx || vy0 < DS.by || vx0 + W0 > DS.bx + DS.c.width || vy0 + H0 > DS.by + DS.c.height) {
    const mw = Math.round(W0 * .5), mh = Math.round(H0 * .5), c = DS && DS.c.width === W0 + mw * 2 && DS.c.height === H0 + mh * 2 ? DS.c : document.createElement('canvas'); c.width = W0 + mw * 2; c.height = H0 + mh * 2;
    const g = c.getContext('2d'), bx = vx0 - mw, by = vy0 - mh; g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'copy'; g.fillStyle = dkFill; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'destination-out';
    DS = { c, g, bx, by, sig, W0, H0, gen: (DS ? DS.gen : 0) + 1 };
  }
  // the fixed lights: each is cut once per sheet; a lamp coming on at dusk is cut when it does, and one going off at dawn
  // (a cut can't be put back) makes the sheet again next frame
  { const g = DS.g, gen = DS.gen, bx = DS.bx, by = DS.by, c = DS.c, M = 260; eachVisIn(lightProps(), '_lb', bx / z - M, by / z - M, (bx + c.width) / z + M, (by + c.height) / z + M, (p) => {
    if (p._ds === gen) { if (p.t === 'lamp' && !p.on) DS.sig = 'lamp off'; return; } if (p.t === 'lamp' && !p.on) return; p._ds = gen;
    const q = isoC(p), ix = q[0], iy = q[1]; if (p.t === 'lamp') sheetHole(g, ix + 10, iy - 6, 92, .85, -bx, -by, z); else if (p.t === 'canopy') sheetHole(g, ix, iy, 110, .9, -bx, -by, z); else if (p.t === 'mast') sheetHole(g, ix, iy - 200, 16, .9, -bx, -by, z); else if (p.t === 'lights') sheetHole(g, ix, iy - 30, 64, .8, -bx, -by, z); }); }
  const wx0 = DS.bx / z - 40, wy0 = DS.by / z - 40, wx1 = (DS.bx + DS.c.width) / z + 40, wy1 = (DS.by + DS.c.height) / z + 40;
  SPR.forEach((sp) => { if (!sp.canvas || !sp.lights.length || sp._ds === DS.gen && sp._dsL === sp.lights) return; if (sp._ds === DS.gen) { DS.sig = 'relit'; return; } /* windows changed: made again next frame */
    if (sp.bx + sp.bw < wx0 || sp.bx > wx1 || sp.by + sp.bh < wy0 || sp.by > wy1) return; sp.lights.forEach((q) => sheetHole(DS.g, q[0], q[1], 34, .55, -DS.bx, -DS.by, z)); sp._ds = DS.gen; sp._dsL = sp.lights; });
  return DS; }
// pass 19: the same for the glows that don't move (lamp heads and pools, string lights, window spill, the lamps' wet
// reflections in rain). Glows add, and adding caps at full brightness the same way in any order, so a lamp coming on
// is added when it does; one going off makes the sheet again
let GSH = null;
function glowSheet(z, tx, ty, W0, H0) {
  const lamp = dnight().lamp, wet = FX.rain && !inside, sig = lamp + '|' + (wet ? 1 : 0) + '|' + z + '|' + W.did + '|' + (inside ? 1 : 0), vx0 = -tx, vy0 = -ty;
  if (!GSH || GSH.sig !== sig || GSH.W0 !== W0 || GSH.H0 !== H0 || vx0 < GSH.bx || vy0 < GSH.by || vx0 + W0 > GSH.bx + GSH.c.width || vy0 + H0 > GSH.by + GSH.c.height) {
    const mw = Math.round(W0 * .5), mh = Math.round(H0 * .5), c = GSH && GSH.c.width === W0 + mw * 2 && GSH.c.height === H0 + mh * 2 ? GSH.c : document.createElement('canvas'); c.width = W0 + mw * 2; c.height = H0 + mh * 2;
    const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'lighter';
    GSH = { c, g, bx: vx0 - mw, by: vy0 - mh, sig, W0, H0, gen: (GSH ? GSH.gen : 0) + 1 }; }
  const g = GSH.g, gen = GSH.gen, ox = -GSH.bx, oy = -GSH.by, c = GSH.c, M = 260, LS = lampGlowSpr(lamp), gw = 104 * z, gh = 112 * z, c4 = 'rgba(' + lamp + ',.22)';
  const glow = (ix, iy, r, col) => { const x = ix * z + ox, y = iy * z + oy, rr = r * z; stampAt(g, radSprite(col), col, x - rr, y - rr, rr * 2, rr * 2); };
  eachVisIn(lightProps(), '_lb', GSH.bx / z - M, GSH.by / z - M, (GSH.bx + c.width) / z + M, (GSH.by + c.height) / z + M, (p) => {
    if (p._gs === gen) { if (p.t === 'lamp' && !p.on) GSH.sig = 'lamp off'; return; } if (p.t === 'lamp' && !p.on) return; if (p.t !== 'lamp' && p.t !== 'lights') return; p._gs = gen; const q = isoC(p);
    if (p.t === 'lights') { ['rgba(245,184,0,.5)', 'rgba(239,68,68,.45)', 'rgba(34,197,94,.45)', 'rgba(59,130,246,.45)', 'rgba(244,114,182,.45)'].forEach((col, k) => { const u = (k * 1.5 + 1) / 8; glow(q[0] - 14 + 28 * u, q[1] - 37 + 22 * u * (1 - u), 9, col); }); glow(q[0], q[1] - 30, 40, 'rgba(255,214,140,.14)'); return; }
    stampAt(g, LS, 'lamp' + lamp, (q[0] + 10) * z + ox - gw / 2, (q[1] - 37) * z + oy - 46 * z, gw, gh);
    if (wet) { const w = 9 * z, h = 26 * z, x = (q[0] + 10) * z + ox, y = (q[1] + 4) * z + oy; stampAt(g, radSprite(c4), c4, x - w, y - h * .2, w * 2, h * 2); } });
  const wx0 = GSH.bx / z - 40, wy0 = GSH.by / z - 40, wx1 = (GSH.bx + c.width) / z + 40, wy1 = (GSH.by + c.height) / z + 40;
  SPR.forEach((sp) => { if (!sp.canvas || !sp.lights.length || sp._gs === gen && sp._gsL === sp.lights) return; if (sp._gs === gen) { GSH.sig = 'relit'; return; }
    if (sp.bx + sp.bw < wx0 || sp.bx > wx1 || sp.by + sp.bh < wy0 || sp.by > wy1) return; sp.lights.forEach((q, k) => { if (k % 2 === 0) glow(q[0], q[1], 16, 'rgba(255,214,140,.10)'); }); sp._gs = gen; sp._gsL = sp.lights; });
  return GSH; }
// small shapes drawn dozens of times a frame (rain ripples, raindrop rings, steam puffs), made once per size and step
// and laid down on whole pixels (passes 20, 21, 23, 2026-12-02); draw(g) paints it centered in a box of half-size hw, hh
// a shape in world units at (x, y) on the city's canvas: stamped in screen space at the zoom's own scale
function wShape(key, x, y, hw, hh, paint) { const m = ctx.getTransform(), z = m.a; shapeAtM(ctx, m, key + '|' + z, x * m.a + m.e, y * m.d + m.f, hw * z + 2, hh * z + 2, (cg) => { cg.scale(z, z); paint(cg); }); }
// pass 38: a stamp laid down without leaving the city's transform: its whole-pixel screen spot is mapped back through the
// zoom, so the copy still lands 1:1 on whole pixels, and the two setTransform calls per stamp are gone (they were 3% of a
// night frame once dozens of things became stamps)
function shapeAtM(g, m, key, X, Y, hw, hh, draw) { const c = shapeCanvas(key, hw, hh, draw); g.drawImage(c, (Math.round(X - c.width / 2) - m.e) / m.a, (Math.round(Y - c.height / 2) - m.f) / m.d, c.width / m.a, c.height / m.d); }
function shapeAt(g, key, X, Y, hw, hh, draw) { const c = shapeCanvas(key, hw, hh, draw); g.drawImage(c, Math.round(X - c.width / 2), Math.round(Y - c.height / 2)); }
const SHAPES = new Map(); function shapeCanvas(key, hw, hh, draw) { let c = SHAPES.get(key); if (!c) { if (SHAPES.size > 600) { let n = 150; for (const k of SHAPES.keys()) { SHAPES.delete(k); if (--n <= 0) break; } } /* the oldest go, not the ones in use */ c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(hw * 2) + 2); c.height = Math.max(1, Math.ceil(hh * 2) + 2); const cg = c.getContext('2d'); cg.translate(c.width / 2, c.height / 2); draw(cg); SHAPES.set(key, c); } return c; }
function stampAt(g, src, key, x, y, w, h, al) { const W = Math.round(w), H = Math.round(h); if (W < 1 || H < 1) return; if (W > 700 || H > 700) { if (al != null) g.globalAlpha = al; g.drawImage(src, x, y, w, h); if (al != null) g.globalAlpha = 1; return; }
  /* pass 8: a hole's strength is baked into its shape, so each cut is a plain copy; pass 10: looked up by numbers, no text key built per light */ const sub = STAMPK.get(key) || (STAMPK.set(key, new Map()), STAMPK.get(key)), nk = (W * 4096 + H) * 1000 + (al != null ? Math.round(al * 999) + 1 : 0), k = sub.get(nk) || (sub.set(nk, key + '|' + W + 'x' + H + '|' + (al != null ? al : '')), sub.get(nk)); let c = STAMPS.get(k);
  if (!c) { if (stampFrame !== RNOW) { stampFrame = RNOW; stampNew = 0; } if (stampNew >= 6) { if (al != null) g.globalAlpha = al; g.drawImage(src, x, y, w, h); if (al != null) g.globalAlpha = 1; return; } stampNew++;
    c = document.createElement('canvas'); c.width = W; c.height = H; { const cg = c.getContext('2d'); if (al != null) cg.globalAlpha = al; cg.drawImage(src, 0, 0, W, H); } STAMPS.set(k, c); stampPx += W * H;
    while (stampPx > 3e6 && STAMPS.size > 1) { const [k0, c0] = STAMPS.entries().next().value; STAMPS.delete(k0); stampPx -= c0.width * c0.height; } }
  else { STAMPS.delete(k); STAMPS.set(k, c); } // most recently used last, so the oldest go first
  g.drawImage(c, Math.round(x), Math.round(y)); }
const WASH = new Map(); function washSprite(c, night) { const k = c + (night ? 1 : 0); let w = WASH.get(k); if (w) return w; w = document.createElement('canvas'); w.width = 360; w.height = 184; const g = w.getContext('2d'); g.scale(2, 2); const gg = g.createRadialGradient(90, 46, 2, 90, 46, 90); gg.addColorStop(0, 'rgba(' + c + ',' + (night ? .45 : .2) + ')'); gg.addColorStop(1, 'rgba(' + c + ',0)'); g.fillStyle = gg; g.beginPath(); g.ellipse(90, 46, 90, 46, 0, 0, Math.PI * 2); g.fill(); WASH.set(k, w); return w; }
function radSprite(col) { let c = RADS.get(col); if (c) return c; if (RADS.size > 64) RADS.clear(); c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); RADS.set(col, c); return c; }
// dynamic resolution: watch the real frame rate against the screen's refresh rate (60, 90, 120 Hz...) and trade a little
// sharpness for smoothness when frames run long, then sharpen back up when there's headroom
// Graphics engine: Auto. Once per screen size, after the street has settled, the game times 90 frames each way (classic
// and fused effects) and keeps whichever ran faster on this machine; a tie keeps classic. Frame intervals, so the GPU's
// share of the work counts, not just the script's.
const GLA = { run: false, try: false, t: [], at: 0 };
function glAutoTick(now, ms) { if (S.cfg.glpost !== 'auto' || !GLP || !GLP.ok) { GLA.run = false; return; } const k = cv.width + 'x' + cv.height; if (!GLA.run && S.glAuto && S.glAuto.k === k) return;
  if (!GLA.run) { if (paused || CUT || inside || !W || now < 8000) return; GLA.run = true; GLA.try = false; GLA.t = []; GLA.c = null; return; }
  if (paused || CUT) { GLA.run = false; return; } /* a scene interrupted the timing: try again later */ GLA.t.push(ms); if (GLA.t.length < 90) return;
  const med = GLA.t.slice(15).sort((a, b) => a - b)[37]; if (!GLA.try) { GLA.c = med; GLA.try = true; GLA.t = []; return; }
  S.glAuto = { k, on: med < GLA.c * .95, c: +GLA.c.toFixed(2), f: +med.toFixed(2) }; GLA.run = false; GLA.try = false; saveS(); }
function drsTick(now, ms) {
  glAutoTick(now, ms); gpuAutoTick(now, ms);
  if (S.cfg && S.cfg.drs === false) return;
  if (CINE.on || !(DLGE || (DLGE = $('dlg'))).hidden) { DRS.ts = []; DRS.at = now; return; } /* no resolution steps while the camera holds on a conversation: on a desktop that can't keep up, the steps came every 1.5 s and the picture jumped each time */ DRS.ts.push(ms); if (DRS.ts.length > 90) DRS.ts.shift(); if (now - DRS.at < (DRS.miss ? 750 : 1500) || DRS.ts.length < (DRS.miss ? 10 : 20)) return; DRS.at = now; /* under the 30 fps floor, it looks twice as often */
  const sorted = DRS.ts.slice().sort((a, b) => a - b), best = sorted[Math.floor(sorted.length * .1)], med = sorted[Math.floor(sorted.length / 2)]; DRS.miss = med > 33.4;
  DRS.refresh = DRS.hz ? Math.min(DRS.hz, Math.max(6.9, best)) : Math.max(6.9, Math.min(17, best)); // the screen's refresh interval
  // rec 30, even pacing: on a fast screen (100 Hz and up) that misses frames even at the lowest resolution, draw every
  // second refresh (72 fps on a 144 Hz screen) at a steady beat instead of missing frames at random, and look again every
  // 12 s in case the load has eased. A 60 Hz screen never halves.
  if (DRS.half) { if (now - DRS.hAt > 12000) { DRS.half = false; DRS.ts = []; } return; }
  if (S.cfg.pace !== false && DRS.hz && DRS.hz < 10 && DRS.k <= .6 && med > DRS.hz * 1.5) { DRS.half = true; DRS.hAt = now; DRS.ts = []; return; }
  // the floor (owner's call, 2026-12-01: never under a steady 30 fps): resolution chases the screen's own rate down to
  // 60%; on the lowest tier, still under 30 fps there, it may go on down (to half a pixel per screen pixel) rather than stop
  const lowest = S.cfg.quality === 'low' || S.cfg.autoQ === false, kMin = lowest && (med > 33.4 || DRS.k < .6) ? .3 : .6;
  let k = DRS.k; if (med > DRS.refresh * 1.3 && k > kMin) k = Math.max(kMin, k - (DRS.miss ? .15 : .1)); else if (med < DRS.refresh * 1.08 && k < 1) k = Math.min(1, k + .05);
  if (k !== DRS.k) { DRS.k = k; DRS.ts = []; resize(true); }
  // auto quality: if even the lowest resolution can't keep up, step the graphics tier down; step back up after a long smooth stretch
  if (S.cfg.autoQ !== false) { const tiers = ['low', 'medium', 'high', 'ultra'], qi = tiers.indexOf(S.cfg.quality), cap = tiers.indexOf(S.cfg.qMax || 'high');
    let now1 = false; if (med > 66 && qi > 0 && !DRS.deep && FASTQ) { now1 = true; DRS.deep = 1; } /* under 15 fps: a tier at once, without waiting for the resolution steps (the first seconds on a slow phone ran at 3-5 fps for 8 s) */ else DRS.deep = 0;
    if (now1) DRS.hiN = 0; else if (k <= .6 && med > Math.max(DRS.refresh * 1.3, 20)) { DRS.lowN = (DRS.lowN || 0) + 1; DRS.hiN = 0; } /* a tier only goes under 50 fps: on a 120 Hz screen, 70 fps at full quality beats chasing 120 with less */ else if (k >= 1 && med < DRS.refresh * 1.05) { DRS.hiN = (DRS.hiN || 0) + 1; DRS.lowN = 0; } else { DRS.lowN = 0; DRS.hiN = 0; }
    if ((now1 || DRS.lowN >= (DRS.miss ? 2 : 4)) && qi > 0) { S.cfg.quality = tiers[qi - 1]; DRS.lowN = 0; DRS.k = DRS.miss ? DRS.k : 1; /* under the floor, keep the resolution it already gave up */ resize(true); saveS(); document.body.classList.toggle('qLow', S.cfg.quality === 'low'); const q = S.cfg.quality, tell = () => document.querySelector('.tCard, .brief, .cn, .introCine') ? setTimeout(tell, 1500) : toast('⚙️ Graphics set to ' + q + ' to keep things smooth.'); tell(); } // never over a title card or a scene
    else if (DRS.hiN >= 24 && qi < cap) { S.cfg.quality = tiers[qi + 1]; DRS.hiN = 0; resize(true); saveS(); document.body.classList.toggle('qLow', S.cfg.quality === 'low'); } }
}
// a full-screen menu hides the city behind a blur: keep the last frame instead of redrawing (and re-blurring) it every frame
let FE_EL = null, coverN = 0;
// the driving course covers the whole screen with its own canvas: the city underneath isn't drawn while it's open
let DRILL_EL = null;
function covered() { const e = FE_EL || (FE_EL = $('fe')); if (!DRILL_EL || !DRILL_EL.isConnected) DRILL_EL = document.getElementById('drill'); const c = !!DRILL_EL || BRIEF.on || SC.on || !e.hidden && (e.classList.contains('menuBg') || e.classList.contains('boot') /* the boot screens and the studio cards are opaque: the city behind them isn't drawn */ || (paused && e.classList.contains('pauseBg'))); coverN = c ? coverN + 1 : 0; return coverN > 18; }
// while the game is paused behind a conversation and the camera has settled, the street only has slow ambient motion
// (a tree sway, a blinking light), so it is redrawn every other frame; anything faster brings back every frame
let QS = 0;
// in the rain the drops must keep falling every frame, so the street under them is kept as a snapshot on the full
// frames and the skipped frames stamp it back and draw only the rain and markers on top (half the street draws, same look)
let RSC = null, RSX = null, RSOK = false, QRAIN = false;
function rainSnap() { RSOK = false; if (!QRAIN || cv.width < 2) return; if (!RSC) { RSC = document.createElement('canvas'); RSX = RSC.getContext('2d'); }
  if (RSC.width !== cv.width || RSC.height !== cv.height) { RSC.width = cv.width; RSC.height = cv.height; }
  ctx.setTransform(1, 0, 0, 1, 0, 0); RSX.globalCompositeOperation = 'copy'; RSX.drawImage(cv, 0, 0); RSOK = true; }
function rainFrame(now) { if (!RSOK || RSC.width !== cv.width || RSC.height !== cv.height) { render(now); return; } RNOW = now;
  const z = cam.z * dpr, tx = Math.round(cv.width / 2 - cam.x * z), ty = Math.round(cv.height / 2 - cam.y * z);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'copy'; ctx.drawImage(RSC, 0, 0); ctx.globalCompositeOperation = 'source-over'; renderTop(now, z, tx, ty); }
function quietSkip() { const tz = (CINE.on ? CINE.z : cam.zUser) * (cam.zMul || 1), settled = Math.abs(cam.z - tz) < .001 && (!CINE.on || Math.abs(cam.x - CINE.x) + Math.abs(cam.y - CINE.y) < .6);
  if (!paused || !settled || ATTRACT || (call && call.prio === 1) || PHOTO || S.cfg.quietSkip === false || FX.rain || FX.storm) { QS = 0; QRAIN = false; return false; } QRAIN = false; /* in the rain every frame is drawn: copying the screen to a snapshot cost more than the frames it saved (measured: 3.4 ms mean and 15 ms spikes with it, 1.6 ms and 5 ms without) */ return (QS = (QS + 1) % 2) === 1; }
// the opening title is a scene too: while it's up, the frame is clean (no pins, labels or HUD bits behind the words)
let CUT_INTRO = false;
// the next frame is asked for FIRST, and a frame that throws is caught and logged: one bad frame used to stop the loop for
// good, freezing the picture while pop-ups and the map (timers and the DOM) carried on (owner's report, 2026-11-29)
// battery saver (PLAN100 item 90): a steady 30 frames a second, at the 30 fps floor and never below it, for long sessions
// on a phone. On: always. Auto: while the phone is on battery and under 30% (where the browser says). Frames are
// skipped on a fixed 33 ms clock, so the pace stays even on 60, 90 and 120 Hz screens.
let SAVER = false, SAVT = 0; function saverSet() { const m = S.cfg && S.cfg.saver; if (m === true) { SAVER = true; return; } SAVER = false; if (m === 'auto' && navigator.getBattery) navigator.getBattery().then((b) => { const f = () => { SAVER = S.cfg.saver === 'auto' && !b.charging && b.level <= .3; }; f(); b.onchargingchange = f; b.onlevelchange = f; }).catch(() => {}); }
let HALFP = 0, FRN = 0; const FRAME_ERR = []; function frame(now) { requestAnimationFrame(frame); if (HOLD) return; if (SAVER) { if (now - SAVT < 31) return; SAVT = now - Math.min(8, now - SAVT - 31); } if (DRS.half && !SAVER && (HALFP ^= 1)) return; FRN++; try { frameBody(now); } catch (e) { try { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; } catch (e2) {} if (FRAME_ERR.length < 20) { FRAME_ERR.push(String(e && e.stack || e).slice(0, 400)); console.error('frame', e); try { const m = /(\w+\.js):(\d+)/.exec(String(e && e.stack || '')) || []; dispatchEvent(new ErrorEvent('error', { message: 'frame: ' + (e && e.message || e), filename: m[1] ? location.origin + '/academy/' + m[1] : '', lineno: +m[2] || 0, error: e })); } catch (e3) {} } /* still sent to the quiet error report, so the cause reaches the owner */ } }
function frameBody(now) { { const on = STAGE_EL[2].length > 0 || STAGE_EL[0].length > 0; if (on !== CUT_INTRO) { CUT_INTRO = on; CUT = on || CIN.on || SC.on; } } /* a running scene keeps its own clean frame */ const dt = Math.min(.05, (now - last) / 1000) * (typeof EP !== 'undefined' ? EP.timeScale() : 1); drsTick(now, now - last); last = now; shakeUpdate(dt); cineCam(dt); if (W) { if (ATTRACT) attractUpdate(dt, now); else { if (now >= HITP) update(dt, now); smoothOthers(dt); if ((BKT -= dt) <= 0) { BKT = .25; bkTick(); UNITX.tick(); ringTick(); opsTick(dt); if (LF) LF.tick(.25); VAR.tick(.25); MEM.tick(.25); COURT.tick(.25); REC.tick(.25); ECHO.tick(.25); ECHO.walkBy(.25, P); PART.tick(); GRP.tick(.25); PACE.tick(.25); mendTick(); convoyTick(); if (NR.active()) NR.rec(.25, P); REACH.tick(.25); } COOP.tick(dt, others, call); PINS.tick(dt); REW.tick(dt); RUM.tick(dt); SH.tick(dt); VIG.tick(dt); TOUCH.tick(dt); CITY.tick(dt); PREM.memoryBarks(dt); POL.tick(dt); EP.tick(dt); ON.tick(dt); FEEL.tick(dt); if (!S.seenCine && !EP.busy && W && !inside && !ATTRACT && $('start').hidden && $('modal').hidden && fe().hidden && $('dlg').hidden && !paused) EP.intro(); } if (!covered()) { if (!quietSkip()) render(now); else if (QRAIN) rainFrame(now); }; } }
// ---------- the unlock from the study hub ----------
// The hub opens this page with a pass code once the cadet passes a 100-question test at 85% or better.
function hubCheck(s) { let h = 2166136261; const t = s + '|patrol-city'; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h.toString(36); }
function unlocked() {
  const q = new URLSearchParams(location.search), code = q.get('pass');
  if (/[?&]mock\b/.test(location.search) || CHAPTER.open) return true;
  if (code) {
    const [body, sig] = code.split('.');
    try { const d = JSON.parse(decodeURIComponent(escape(atob(body.replace(/-/g, '+').replace(/_/g, '/'))))); if (sig === hubCheck(body) && d.n >= 100 && d.p >= 85 && d.ch === CHAPTER.id) { localStorage.setItem('patrolcity:pass', JSON.stringify(d)); } } catch (e) {}
    q.delete('pass'); try { history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q : '')); } catch (e) {}
  }
  try { const d = JSON.parse(localStorage.getItem('patrolcity:pass') || 'null'); return !!(d && d.n >= 100 && d.p >= 85 && d.ch === CHAPTER.id); } catch (e) { return false; }
}
function lockedScreen() {
  const hub = CHAPTER.hub;
  $('loading').hidden = true; const st = $('start'); st.hidden = false;
  st.innerHTML = '<div class="stBox lockBox"><div class="stBrand"><span class="stBadge">🔒</span><div><b>PATROL CITY</b><small>Learn the job on the street · ' + CHAPTER.name + '</small></div></div>' +
    '<h2 class="lockH">Earn your way onto the street</h2><p class="lockP">Patrol City opens from your ' + CHAPTER.name + ' study hub once you pass a <b>100-question test with 85% or better</b>. Then tap <b>Play Patrol City</b> in the hub\'s Game Center and you\'re in for good on this device.</p>' +
    '<a class="stGo lockGo" href="' + hub + '">Open the study hub</a><p class="stFine">Already unlocked on another device? Open Patrol City from the hub on this one too.</p></div>';
}

(async function boot() {
  if (!unlocked()) { lockedScreen(); return; }
  $('loading').textContent = 'Loading the city…';
  try { await Promise.all([L.loadBank(CHAPTER.bank), L.loadFacts(CHAPTER.facts)]); S.facts = Object.fromEntries(Object.entries(S.facts || {}).filter(([k]) => k[0] === 'F')); } catch (e) { $('loading').textContent = 'Could not load the question bank. Check your connection and refresh.'; return; }
  $('loading').hidden = true;
  attractStart(); requestAnimationFrame(frame); applyCfg(); if (FAST) { S.seenIntro = 1; startScreen(); } else bootSequence(titleScreen);
  COOP.pttInit(); { const b = $('ptt'); if (b) b.innerHTML = ico('radio'); }
  try { net = await startNet(onPlayers); if (net && W && !ATTRACT) { if (net.chatOn) net.chatOn(W.did, chatIn); MG.watch(W.did); EVT.watch(); } if (net && W && !ATTRACT) Promise.resolve(net.join(W.did, S.shift, { cs: S.cs, unit: S.unit, flair: myTokens(), x: P.x, y: P.y, rank: L.rankOf(S.xp).name })).then(commsJoin).catch(() => {}); } catch (e) { net = null; }
  if (!net) $('hOn').textContent = 'Offline';
})();
window.__pc = { get FRAME_ERR() { return FRAME_ERR; }, get FRN() { return FRN; }, RC: () => RC, gpuPick: (c, f) => gpuPick(c, f), ACCK: () => ACCK(), TROAD: T.ROAD, curbHop: (v) => curbHop(v), get CURB_T() { return CURB_T; }, gapDial: (b, r) => gapDial(b, r), squadDrill: () => squadDrill(), examPrep: () => examPrep(), prepCount: () => prepCount(), narrative: (c, d) => narrative(c, d), shakyFirst: (c, q) => shakyFirst(c, q), termOffer: (k) => termOffer(k), teachOffer: () => teachOffer(), caseQ: () => caseQ(), bookLine: (n, id, r, f) => bookLine(n, id, r, f), bookFact: (nid) => bookFact(nid), drillOffer: (c) => { DRILL_N = 0; drillOffer(c); }, drillRun: (s1, q, k) => drillRun(s1, q, k), stepSeqs: () => L.stepSeqs(), runQuestions: (h, qs, d) => runQuestions(h, qs, d), factQ: (id) => L.factQ(id), goalsHud: () => { GOAL_KEYS = ''; goalsHud(); }, HQ: () => HQ, holdBuild: () => holdBuild(), get BLK() { return BLK; }, skipBlocked: () => skipBlocked(), stepLotOf: (st) => stepLot(st), get SAVER() { return SAVER; }, get QOVER() { return QOVER; }, get PT() { return PT; }, get PAPER() { return PAPER; }, get DLM() { return DLM; }, learnSkill: (id) => learn(id), commendCheck: (c, r) => commendCheck(c, r), get bannerQ() { return bannerQ; }, sgtLine: () => sgtLine(), toneTrust: (t) => toneTrust(t), streakAfter: (c) => streakAfter(c), get SS() { return SS; }, get REACH() { return REACH; }, applyCfg: () => applyCfg(), setPaused: (on) => { paused = !!on; }, calm: (on) => { CALM = !!on; STREETAMB = !CALM && STREETAMB0; return CALM; }, seed: (n) => { if (window.__seed) window.__seed(n); return !!window.__seed; }, flush: () => { pumpBanner(); runLoot(); lorePop(); }, hold: (on) => { HOLD = !!on; }, drawFrame: (t, gpu) => { GPUFORCE = gpu; render(t); }, get GPU() { return { on: GPUON, err: GPUERR, stats: GPUW && GPUW.stats, light: LGL && LGL.stats, glow: GGL && GGL.stats, gla: { run: GLA.run, try: GLA.try, n: GLA.t.length }, gpa: { run: GPA.run, try: GPA.try, n: GPA.t.length }, paused, CUT }; }, unitTick: () => UNITX.tick(true), guideTarget: () => guideTarget(), questScale: () => (questScale(), QSC), questRP: (n) => questRP(n), get PRB() { return PRB; }, get LT() { return LT; }, get DRS() { return DRS; }, get DLG_LOG() { return DLG_LOG; }, SH, late: { extraOK: (c, p) => extraOK(c, p), STOPC, HOWTO, VDIR, liarOf: (n) => liarOf(n), keepTalk: (t, l) => keepTalk(t, l), replayTalk: (k) => replayTalk(k), TOP, CT, flowOpen: (t, p) => flowOpen(t, p), stancePref: (id) => stancePref(id), sgtSays: (g) => sgtSays(g), doubtBeat: () => doubtBeat(), pedRead: (p) => pedRead(p), npcTalk: (r) => npcTalk(r), PHOTOS, SB, TDIR, AAR, LFL, FOOT, PERIM, CREV, get LASTAAR() { return LASTAAR; }, aarOpen: () => aarOpen(), get STAKE() { return STAKE; }, premRun: (c) => premRun(c), premHist: (c) => premHist(c), get ROUTE() { return ROUTE_ITEM; }, get meGest() { return ME_G; }, get pcar() { return pcar; }, FLASHL, procNote: (p, c) => procNote(p, c), get PNOTE() { return PNOTE; }, visTick: (d) => visTick(d), locAsk: () => locAsk(), dirPlanTo: (x, y) => { const c = S.cfg.spokenDir; S.cfg.spokenDir = true; goTo(x, y, () => {}); S.cfg.spokenDir = c; }, get DIRQ() { return DIRQ; }, eyeUse: () => eyeUse(), deduction: (c) => deduction(c), statementLine: (c, cid) => statementLine(c, cid), pingAt: (x, y) => pingAt(x, y), partnerCmd: (c, cid, qs) => partnerCmd(c, cid, qs), get toastQ() { return toastQ; }, get BOLO() { return BOLO; }, boloNow: () => { STREETAMB = true; BOLOT = 0; S.boloSh = -1; }, boloOn: () => { if (BOLO) BOLO.t = 0; }, boloCheck: (c) => boloCheck(c), bwcSet: (o, s) => bwcSet(o, s), FLARES, oddsOpt: (ch, c) => oddsOpt(ch, c), waysChoice: (c, cid, qs) => waysChoice(c, cid, qs), parkPick: (c, g) => parkPick(c, g), arrestLines: (c) => arrestLines(c), clearTalked: () => { talkedNow = {}; }, moodAsk: () => moodAsk(), comfortChoice: (c, cid, qs) => comfortChoice(c, cid, qs), pedVerbs: (p) => pedVerbs(p), fallAdd: (c) => fallAdd(c), masteredOpt: (ch, c, cid) => masteredOpt(ch, c, cid), factList: (l) => L.factList(l), cuffGame: (d, sp) => cuffGame(d, sp), ackChip: (l, g) => ackChip(l, g), cheerNow: () => { STREETAMB = true; CHEERN = 0; radioCheerTick(0); }, flagNow: () => { STREETAMB = true; FLAGN = 0; }, get flagP() { return FLAGP; }, sirenLook: (f) => sirenLook(f), get wavers() { return WAVERS.length; }, unpause: () => { paused = false; }, mapMarks: () => mapMarks(), mapSeen: (x, y) => mapSeen(x, y), DSEAT, SROOM, CLOG, evStart: (c) => evStart(c), evr: () => EVR, evTick: (d) => evTick(d), costume: (id, k) => costume(id, k), costumeOf: (id) => costumeOf(id), fallout: () => FALLOUT, esc: () => ESC, escTick: (d) => escTick(d), callbackFlash: (s) => callbackFlash(s), handOver: (i, n, t) => handOver(i, n, t), keepsHtml: () => keepsHtml(), histHtml: () => histHtml(), gradReel: () => gradReel(), castilloBoard: () => castilloBoard(), reporterItem: () => reporterItem(), sharedRollCall: () => sharedRollCall(), VIG, shopShut: (l) => shopShut(l), guide: () => guideHtml(S, esc), seasonAdd: (r) => seasonAdd(r), seasonTier: () => seasonTier(), radioReport: (c) => radioReport(c), classDilemma: () => classDilemma(), classBoard: () => classBoard(), mendTick: () => mendTick(), keyNotes: (t) => keyNotes(t), masteryStars: () => masteryStars(), castilloWarn: (c) => castilloWarn(c), ledgerHtml: () => ledgerHtml(), examPlan: () => examPlan(), dejaVu: () => dejaVu(), applyChoice: (o) => applyChoice(o), hitPause: (ms) => hitPause(ms), get HITP() { return HITP; }, sig: (k) => sig(k), rankUp: (r) => rankUp(r), radio: (w, m) => radio(w, m), get feed() { return feed; }, set call(v) { call = v; } }, get NPCS() { return NPCS; }, CADET, get ME_SAY() { return ME_SAY; }, sayAs: (...a) => sayAs(...a), portraitLook: (id) => portraitLook(id), OM, RPL, SC, FEEL, LEAD, RF, SPEND, cheerAt: (c, g) => cheerAt(c, g), CHEER, gp: (k) => gp(k), trustSet: (id, v) => trustSet(id, v), HEARTS, sideAvail: (q) => sideAvail(q), sideAvailRaw: (q) => sideAvailRaw(q), hud: () => hud(), award: (n, w) => award(n, w), offerSide: (q) => offerSide(q), sideDone: (q) => sideDone(q), giverPos: (q) => giverPos(q), CIN, IX, BRIEF, INV, COLD, onAir: (id) => ON_AIR(id), phoneable: () => { const A = activeQ(); return { st: A && A.step && A.step.who, ph: phoneable(A && A.step), t: !!stepTarget() }; }, lookTok: () => { const t = lookToken(); return { t, back: lookOfToken([t]) }; }, meLookFor: () => meBase(), TEMP, castLook: (id) => castLook(id), drawFace: (cv, id) => { const lk = portraitLook(id), g = cv.getContext('2d'); g.imageSmoothingEnabled = false; g.fillStyle = '#0f172a'; g.fillRect(0, 0, cv.width, cv.height); if (!lk || lk.cat) return false; const c = lk._spr || (lk._spr = portraitOf(lk)); if (!c) return null; const ps = 4.2; g.setTransform(cv.width / 96, 0, 0, cv.width / 96, 0, 0); g.drawImage(c, 50 - FOX * ps, 40 + 38.6 * ps - FOY * ps, FSW * ps, FSH * ps); g.setTransform(1, 0, 0, 1, 0, 0); return true; }, get clock() { return clock; }, COND, UNITX, careerBoard: () => unitPicker(), stats: () => ST(), rankIdx: () => rankIdx(), dlg: (l, d) => dialogue(l, d || (() => {})), reach: REACH, rcOffer: () => RECAP.offerAtRollCall(), recap: RECAP, districtIntro: (d) => districtIntro(d), rcSarge: () => rcSarge(), dispatcher: () => VAR.dispatcher(), drsSet: (k) => { DRS.k = k; resize(true); }, probe: () => PRB, thanks: { at: (c, g) => thanksAt(c, g), get list() { return THANKS; } }, loopOf: (c, x) => loopOf(c, x), sweep: { spawn: (c) => sweepSpawn(c), tick: () => sweepTick(), row: (c) => sweepRow(c), set call(v) { call = v; } }, beatGuard: () => beatGuard(), set lastBeat(v) { LASTBEAT = v; }, quietTest: { set0: (t) => { SHIFT_T0 = t; }, banner: (a, b) => banner('📻', a, b), trophy: () => { trQ.push(TROPHIES[1]); trophyToast(); }, lore: () => { loreQ.push([LORE[0], LORE[1]]); lorePop(); }, get ctx() { return CTXK; } }, sirenLook: (f) => sirenLook(f), get ACTP() { return ACTP; }, arrestLines: (c) => arrestLines(c), carWeight: (c, n) => carWeight(c, n), beat: (k) => beat(k), openModal: (h) => openModal(h), LAS, RUM, TOUCH, addsUp: () => addsUp(), placeFit: (L, c) => placeFit(L, c), FAIL, LD, PEX, STAGE, TEACH, SEA, CS, idCard: () => idCard(), gestOf: (id) => gestOf(id), charMotif: (id) => charMotif(id), settings: () => settingsPanel(), get dlgExpr() { return DLG_EXPR; }, exprOf: (t) => exprOf(t), floatsDraw: (n) => floatsDraw(n), get FLOATS() { return FLOATS; }, revealAround: (x, y, r) => revealAround(x, y, r), get AMB() { return AMB; }, vfxGround: (n, v) => vfxGround(n, v), scoreAnswer: (q, a, r) => scoreAnswer(q, a, r), get GB() { return GB; }, gbReset: () => { GB = null; }, REC, BLD, OT, SGT, CERT, CAR, HK, NR, ST: () => ST(), callMult: (c) => callMult(c), purDec: () => purDec(), abil: () => ABIL, rollCall: () => rollCall(), callWait: () => callWait(), toast: (m) => toast(m), scr: (x, y) => { const [ix, iy] = iso(x, y), r = cv.getBoundingClientRect(); return [r.left + r.width / 2 + (ix - cam.x) * cam.z, r.top + r.height / 2 + (iy - 20 - cam.y) * cam.z]; }, ptnHud: (p) => ptnHud(p), journalTab: (t) => { jTab = t; journal(); }, blockTrust: (n) => blockTrust(n), WL, PART, COURT, CASE, REPS, requestBackup: (c, n) => requestBackup(c, n), good: () => good(), get cam() { return cam; }, purStart: (c) => purStart(c), drivingCourse: () => drivingCourse(), drillsLoad: () => drillsLoad(), get DRV() { return DRV; }, get LF() { learnFlowInit(); return LF; }, TG, SARC, HANDS, ECHO, MOOD, SPEC, WAYS, get free() { return streetFree(); }, get paused() { return paused; }, get observes() { return observes; }, VAR, dialogue: (...x) => dialogue(...x), MEM, FIN, SUBJ, CAL, GRP, PATH, PACE, eachVisProp: (...a) => eachVisProp(...a), POLB: () => POL.barks, get curCall() { return call; }, dropCall: () => { call = null; callCard(); }, openCallScene: (c) => openCallSceneQ(c), L, OPSM, DE, LV, gossip: () => gossipLine(), POL, EP, SAFE, ON, playStep: (st) => playStep(st), activeQ: () => activeQ(), SIDE, CHAPTERS, get storyBusy() { return storyBusy; }, chapterDone: (i) => chapterDone(CHAPTERS[i]), travel: (d, t) => travel(d, t), openCall: () => { call.accepted = true; openCallScene(call); }, backupScene: (u, o) => backupScene(u, o), hourNow: () => hourNow(), doorSpot: (l) => doorSpot(l), S, MG, LIFE, OFF, ACAD, EVT, motorPool, RIDE, trustMap, get traffic() { return traffic; }, onPlayers: (a, u) => onPlayers(a, u), closeModal: () => closeModal(), get citizens() { return citizens; }, get infos() { return infos; }, citizenTalk: (c) => citizenTalk(c), infoPoint: (i) => infoPoint(i), observeScene: (o) => observeScene(o), streetLife: (e) => streetLife(e), dbg: () => ({ paused, storyBusy, storyCool, scene: !!scene, inside: !!inside, cine: document.body.className, overlays: [...document.body.children].filter((e) => !e.hidden && getComputedStyle(e).position === "fixed" && e.getBoundingClientRect().width > 300).map((e) => e.id || e.className).join(",") }), get W() { return W; }, get G() { return G; }, get scene() { return scene; }, get music() { return music; }, moodNow: () => moodNow(), get peds() { return peds; }, P, stepTarget, promotion, endOfWatch, journal, locker, useAbility, get regs() { return regs; }, npcTalk, queueLoot, enterBuilding, exitBuilding, get inside() { return inside; }, get FX() { return FX; }, enterBoat, unitPicker, setClock: (m) => { clock = m; }, get pboat() { return pboat; }, tapAt: (x, y) => { const [ix, iy] = iso(x, y); const r = cv.getBoundingClientRect(); tap(r.left + r.width / 2 + (ix - cam.x) * cam.z, r.top + r.height / 2 + (iy - 20 - cam.y) * cam.z); }, dispatchCall, get call() { return call; }, finalCall, chapterExam, PREM, COOP, REW, get CITY() { return CITY; }, get PUR() { return PUR; }, profileCard: (u, c) => profileCard(u, c), get myUid() { return myUid; }, get RIDING() { return RIDING; }, get LEFT() { return LEFT; }, districtBoard, goTo, load, get others() { return others; } };

window.__booted = true; try { performance.mark('pc-title'); } catch (e) {} (window.requestIdleCallback ? requestIdleCallback(loadTalk, { timeout: 2500 }) : setTimeout(loadTalk, 600)); { const bf = document.getElementById('bootFail'); if (bf) bf.remove(); } // the boot guard in index.html stands down
// repeat visits open from the device's cache (skipped in tests so they always run the files on disk)
// a page saved on a slow signal can be older than the code it loads (styles missing for new screens): the build stamps
// both, and an older page reloads once with a version tag the service worker always fetches fresh
{ const pg = document.querySelector('meta[name="pc-build"]'), pb = pg && pg.content;
  if (PC_BUILD.indexOf('__') < 0 && pb !== PC_BUILD) { let tried = ''; try { tried = sessionStorage.getItem('pcReload'); } catch (e) {} if (tried !== PC_BUILD) { try { sessionStorage.setItem('pcReload', PC_BUILD); } catch (e) {} const u = new URL(location.href); u.searchParams.set('v', PC_BUILD); location.replace(u.href); } } }
if ('serviceWorker' in navigator && !/[?&](mock|skiptitle)\b/.test(location.search) && location.protocol === 'https:') addEventListener('load', () => { navigator.serviceWorker.register('sw.js').catch(() => {});
  // rec 17: ask the browser to keep the saved game files when space runs low. Chrome, Edge and Safari decide quietly;
  // Firefox would show a prompt, so it is not asked there
  const st = navigator.storage; if (st && st.persist && !('mozInnerScreenX' in window)) st.persisted().then((p) => p || st.persist()).catch(() => {}); });

// What this city knows (journey recs 2, 4 and 5): six truths every cadet hears at roll call, each one a promise the
// stories keep. Port Meridian's spine is who keeps the record (STYLE.md, "The story spine"): the city forgets, officers
// write it down. A truth is said once, on Briefing Room B's screen, by the district's sergeant (one a shift, from the
// second shift, only on a roll call nobody else needs). It goes in the case file under the pieces. When an arc proves it
// true (a turning point, or the Ledger's last page), the turning point's card says so, the case file stamps it gold with
// what proved it, and it pays 25 RP. A truth proved before you heard it is heard right then, on the card.
// Each district's trouble has a history too (rec 4): the front that works it grew out of something that happened there,
// said once by the district's dispatcher after you clear a call of the kind that front feeds on, and written in the
// district's lore entry (story.js).
// Loop: the city remembers -> your career grows. Reads the turning points (arcs.js write), the Ledger (epicdata.js) and
// the calls you clear (S.doneCalls, fronts.js FRONTS); feeds roll call (mechb.js MB.rcScr), the case file (arcs.js
// pieces), the turning point's card, the journal's timeline (timeline.js) and the radio through PACE.beat. Lazy: arcs.js
// loads it after boot. No per-frame
// work: arcs.js calls land() when it writes a turning point, and tick() rides its one-second tick (two compares a second).
import { MB } from './mechb.js';
import { rcSlot } from './rollscreen.js';
import { sergeantOf } from './districts.js';
import { FRONTS } from './fronts.js';
import { MYSTERY } from './epicdata.js';
import { CHAPTERS, LORE } from './story.js';
import { TALE } from './tale.js';
import { DISTRICTS } from './data.js';
import { eventOfWeek } from './events.js';

// id, what the sergeant puts on the screen, what she says after it, what proves it (turning point ids, or a save check),
// and what the card and the case file say once it's proved (by the branch where it matters)
export const TRUTHS = [
  { id: 'river', line: 'Port Meridian was built at a bend in the river. The river decides. We just work here.', say: 'Every cadet before you heard that in this room. Some of them believed it the first time.',
    tp: /^(q2:storm|saga:drowned|light)$/, seen: (id) => (id === 'light' ? 'The Light still turns over the water. The river decides; somebody has to keep watch anyway.' : id === 'saga:drowned' ? 'Heron Point is under the river now. The boards with the names stay up.' : 'Iris came up the river and took what it wanted. You worked the night after.') },
  { id: 'velvet', line: 'In 2004 the hurricane took out half the city. Velvet held the channel for nineteen hours. If dispatch is calm, you are calm.', say: 'She won\'t tell you about it. Don\'t ask her. Just listen to how she sounds at two in the morning.',
    tp: /^(q2:storm|cold:caller)$/, seen: (id) => (id === 'cold:caller' ? 'The Night Caller turned out to be a person. Velvet read him clear at roll call, the way she reads every unit home.' : 'The storm night, the channel never raised its voice. Somebody learned that from Velvet in 2004.') },
  { id: 'money', line: 'In 1987 two million dollars of hurricane relief money disappeared. Somebody in this city still knows where it went.', say: 'Della Marsh at the Ledger has been asking for thirty years. Nobody has answered her yet.',
    chk: (S) => { const q = MYSTERY.find((m) => m.id === 'ledger5'); return !!q && ((S.side || {}).ledger5 || 0) >= q.steps.length; }, seen: () => 'The 1987 money never vanished. It came back as roofs on the Eastside, and Walter Marsh kept the books honest.' },
  { id: 'judge', line: 'In 1911 the department had one marshal, two deputies and a horse named Judge. Judge once stopped a runaway wagon by standing still.', say: 'Half this job is standing in the right place and not moving. The other half is knowing which place.',
    tp: /^hunt:/, br: 'caught', seen: () => 'You held the perimeter and let him walk into it. Judge would have stood right where you stood.' },
  { id: 'academy', line: 'A hurricane closed the old academy in 2019. Patrol City is what they built instead, so you train on the real streets.', say: 'Somebody built every block of this for you. Some day you\'ll walk somebody else through it.',
    tp: /^(arc6|ta:(fire|hour|staged)6)$/, seen: () => 'Now you\'re the one walking somebody new through the replica. The streets they built for you are teaching again.' },
  { id: 'record', line: 'Somebody in this city always remembers who took what. Make sure it\'s written down by the time they tell you.', say: 'Write the date too. Nobody writes the date.',
    tp: /^(sedan3|arc4|tale:(fire|hour|staged))$/, no: /^walks$/, seen: (id) => (/^tale:/.test(id) ? 'Every piece of the case came from somebody who remembered, and it held because somebody wrote it down at the time.' : id === 'sedan3' ? 'Rosa\'s tab book, Delgado\'s two dollars, Ruth\'s notebook: somebody remembered who took what, and you wrote it down.' : 'In court, the record was what you wrote down at the time. Somebody remembered; your report proved it.') }];

// each front's trouble grew out of something that happened in its district (rec 4); said once a district, after a call
// of the kind it feeds on (the order follows FRONTS, one per district)
export const ROOTS = [
  'Downtown lost its passenger trains in the fifties and its big stores to the highway in the seventies. What\'s left is small shops with one clerk on a shift, and that\'s what a crew like the strip crew looks for.',
  'The highway split the Eastside groves in 1974. The groves became strip malls and parking lots, and a lot full of cars nobody watches is everything a car ring needs.',
  'After the 2004 storm, half the Riverside docks were rebuilt on money the families borrowed against them. Now the notes on those docks are worth more to a developer than the fish.',
  'When the railroad cut back, the Industrial Park warehouses emptied out. An empty building full of old copper wire is a copper crew\'s whole business plan.',
  'The courthouse went up in 1932 and the street grew around it: bail offices, lawyers, the jail. Where the cases are, so is the pressure on whoever has to testify.'];

// every chapter is written from a real PMPD case (rec 19, the academy frame): its number, district and year on the
// chapter's end card, and the year pinned on the timeline. One per chapter of each tale; years before the replica.
export const CASES = { sedan: [['09-0412', 2009], ['11-1147', 2011], ['13-0388', 2013], ['16-2093', 2016], ['18-0761', 2018]],
  fire: [['07-2210', 2007], ['10-0935', 2010], ['12-1804', 2012], ['15-0067', 2015], ['17-1452', 2017]],
  hour: [['08-1319', 2008], ['11-0526', 2011], ['14-2241', 2014], ['16-0718', 2016], ['18-1903', 2018]],
  staged: [['06-0844', 2006], ['09-1630', 2009], ['12-0279', 2012], ['15-1188', 2015], ['17-0506', 2017]] };
export const caseLine = (tale, d) => { const c = (CASES[tale] || CASES.sedan)[d]; return c ? 'Written from PMPD case ' + c[0] + ', ' + DISTRICTS[d].name + ', ' + c[1] + '.' : ''; };
// the other three stories leave traces in the city everyone walks (rec 8): a page you find at a place in a career that
// isn't playing that story, true to it and giving nothing away, so a second career recognizes what the first walked past
export const SEEDS = [
  { tale: 'fire', id: 'seed_fire', title: 'A Notice on a Pole', when: 'visit:Maple Court', text: 'A public notice stapled to a pole on Maple Court, half rained off: "...a hearing on a request to rezone parcels on Maple Court from residential to commercial. Applicant: C. Varga." Underneath, in marker, in Grandma Ruth\'s capitals: "NOT FOR SALE."' },
  { tale: 'staged', id: 'seed_staged', title: 'First on Scene', when: 'visit:Founders Plaza', text: 'A Gazette clipping taped inside the Founders Plaza bus shelter: "Tow Driver First on Scene, Again." The photo is an orange wrecker with Voss Towing on the door, at a crash that can\'t have been five minutes old. The caption calls it civic-minded. Somebody has circled the time on the clock in the background.' },
  { tale: 'hour', id: 'seed_hour', title: 'The Card in the Window', when: 'visit:Courthouse Newsstand', text: 'A card in Mrs. Greer\'s newsstand window, curling at the corners: "JOJO. Bike messenger. Hit on Main Street and left in the road. The case was dismissed. Somebody saw. Somebody always sees." Mrs. Greer says she\'ll take it down when somebody does something.' }];
// a founding myth per district, told by its own people (rec 26): the first roll call you stand in each district, its
// sergeant puts what the district says about itself on the screen, before any truth
export const MYTHS = [
  ['Downtown says it\'s the city\'s front porch: the depot, the plaza, the clock. Everybody passes through here sooner or later.', 'Which means everybody\'s business passes through here too. Keep your eyes open.'],
  ['Eastside says it was the groves before it was the highway, and it hasn\'t forgiven the highway yet.', 'Folks out here remember who built what over whose trees. So should you.'],
  ['Riverside says it was here first and it\'ll be here last. The houses are up on stilts for a reason.', 'The old families here know the water better than any map. Ask them before you guess.'],
  ['The Industrial Park says it built this city with its hands, and nobody\'s said thank you since the trains slowed down.', 'The people who still work here work hard. Treat them like it.'],
  ['Justice Row says everything in this city ends up here sooner or later, one way or another.', 'Every report you write anywhere comes through this street. Write it like it will.']];
// the Gazette's back issues (rec 21): four front pages on microfilm at the Central Library, each one the start of
// something the city still lives with (the highway, the relief money, the storm, the replica)
export const BACK = [
  { id: 'gz_1974', title: 'The Ledger, May 1974', text: 'Microfilm, reel 12, the Port Meridian Ledger, May 1974: "HIGHWAY CUTS THROUGH EASTSIDE GROVES. Four hundred acres to be paved by fall; growers paid by the acre." Below the fold, a photo of Maple Court with every porch full, watching the surveyors.' },
  { id: 'gz_1987', title: 'The Ledger, October 1987', text: 'Microfilm, reel 31, October 1987: "RELIEF FUND COMES UP SHORT. Two million dollars in hurricane relief cannot be accounted for, the city auditor says." The reporter\'s name is cut off the bottom of the frame. Della Marsh has a printout of this page on her wall.' },
  { id: 'gz_2004', title: 'The Ledger, September 2004', text: 'Microfilm, reel 58, September 2004: "HURRICANE SHUTS THE CITY DOWN FOR TWO DAYS." On page three, one paragraph: "Police dispatch never went off the air. Officers credit a dispatcher they would only call Velvet."' },
  { id: 'gz_2019', title: 'The Ledger, June 2019', text: 'Microfilm, the last reel, June 2019: "STORM CLOSES POLICE ACADEMY; STAFF PROPOSE A REPLICA CITY." A training officer\'s sketch shows five districts as boxes on a grid. Somebody at the paper has drawn a little horse in the corner.' }];
// seasonal events have origins on the timeline (rec 30): the week an event is on, the page about how it started turns
// up in the journal, with the regular whose family was there
export const EV_ORIGINS = {
  parade: { title: 'The First Founders Day, 1926', text: 'The first Founders Day parade, 1926: one brass band, two floats and Judge at the front with the marshal. Sgt. Pruitt (Ret.) says his grandfather Amos walked beside the horse the whole way, because Judge didn\'t like drums.' },
  riverfest: { title: 'The First River Fest, 1961', text: 'River Fest started in 1961 as a canoe race the River Rat Society dared the high school to lose. Captain Hal says he was the smallest kid in the losing canoe, and that the trophy was a bucket.' },
  nightmarket: { title: 'The First Night Market, 1975', text: 'The year after the highway, the Eastside groves were parking lots, so the families who used to sell fruit from their trucks parked in the new lot after dark and sold it there. Rosa says the first Night Market was eleven trucks and one radio.' },
  toydrive: { title: 'The First Toy Drive, 2004', text: 'The Blue Holiday Toy Drive started in December 2004, three months after the hurricane, when the dispatch room passed a hat for the families on Birch Lane. Velvet still keeps the hat. Nobody is allowed to wash it.' } };
export function installTruths(H, E) {
  const S = H.S, rec = () => { const e = E(), r = (e.kn = e.kn || {}); r.h = r.h || {}; r.p = r.p || {}; r.rt = r.rt || {}; return r; }; /* S.ever.kn: what this city knows (S.ever.tr is the trial's) */
  const heard = (id) => !!rec().h[id], proved = (id) => rec().p[id] || null;
  // ---------- roll call: one truth a shift, from the second shift, when the screen is free ----------
  const shifts = () => (S.stat || {}).shifts || 0;
  // the screen goes by rollscreen.js's rule: a letter, then this, then today's condition. On the roll call card (its
  // letter slot is for letters) the sergeant says it on the air instead; behind a letter it waits a shift.
  rcSlot(MB, 2, 'truths', (free, why) => { if (free) return plant(); if (why !== 'card') return null; const t = plant(); if (t && H.beat && H.radio) { const W = H.W && H.W(), sg = W ? sergeantOf(W.did) : null; H.beat(() => H.radio(sg ? sg.name : 'Sergeant', t[0] + ': ' + t[1] + ' ' + t[2]), { after: 18, key: 'truthAir' }); } return null; });
  function plant() { const r = rec(), now = shifts(); if (now < 1 || r.at === now) return null;
    { const W = H.W && H.W(), d = W ? W.did : -1, my = (r.my = r.my || {}); if (d >= 0 && MYTHS[d] && !my[d]) { const PC0 = globalThis.__pc || {}, wv0 = typeof PC0.WV === 'function' ? PC0.WV() : null; if (!(wv0 && wv0.urgent && wv0.urgent())) { my[d] = now; r.at = now; if (H.saveS) H.saveS(); return ['What ' + DISTRICTS[d].name + ' says about itself', MYTHS[d][0], MYTHS[d][1]]; } } } /* rec 26: the district's own story first, once */ const PC = globalThis.__pc || {}, wv = typeof PC.WV === 'function' ? PC.WV() : null; if (wv && wv.urgent && wv.urgent()) return null; /* a shift with something urgent keeps its screen */
    const t = TRUTHS.find((x) => !r.h[x.id]); if (!t) return null; r.h[t.id] = now; r.at = now; if (H.stat) H.stat('truthHeard'); if (H.saveS) H.saveS(); return ['What this city knows', t.line, t.say]; }
  // ---------- a turning point proves one: a row on its card (arcs.js write calls this before the card shows) ----------
  function land(c) { if (!c || !c.id) return; TRUTHS.forEach((t) => { if (!t.tp || !t.tp.test(c.id) || proved(t.id) || (t.br && c.br !== t.br) || (t.no && t.no.test(c.br || ''))) return; /* a verdict that walked proves nothing about the record */ prove(t, c.id, c.title); (c.rows = c.rows || []).push(['truth', t.seen(c.id)]); }); }
  function prove(t, by, title) { const r = rec(); if (!r.h[t.id]) r.h[t.id] = shifts(); r.p[t.id] = { by, h: title || '', sh: shifts(), line: t.seen(by) }; if (H.award) H.award(25, 'A truth of the city'); if (H.stat) H.stat('truth'); if (H.buzz) H.buzz('ok'); if (H.saveS) H.saveS(); }
  // ---------- the checks that aren't turning points (the Ledger's last page), and the district roots ----------
  let lastK = -1;
  function tick() { const r = rec(); if (J2) J2.tick(); if (OR) OR.tick(); if (CH) CH.tick(); if (GL) GL.tick(); if (KL) KL.tick(); if (MO) MO.tick(); if (MN) MN.tick(); if (AX) AX.tick(); if (NK) NK.tick(); if (HW) HW.tick(); if (MT) MT.tick(); if (HR) HR.tick(); if (WK) WK.tick(); if (ST) ST.tick(); if (RD) RD.tick(); if (CT) CT.tick(); if (RM) RM.tick(); if (AT) AT.tick(); if (EV) EV.tick(); if (PW) PW.tick(); if (CC) CC.tick(); if (PO) PO.tick(); if (SK) SK.tick(); if (CS) CS.tick(); if (NG) NG.tick(); if (EL) EL.tick(); if (MD) MD.tick(); if (CO) CO.tick(); if (PL) PL.tick(); if (SH) SH.tick(); if (AN) AN.tick();
    if (r.evAt !== shifts()) { r.evAt = shifts(); let ev = null; try { ev = eventOfWeek(); } catch (e) {} const o = ev && EV_ORIGINS[ev.id]; if (o) { const id = 'evo_' + ev.id; S.lore = S.lore || {}; if (!LORE.some((x) => x.id === id)) LORE.push({ id, title: o.title, when: 'chr:' + id, text: o.text }); if (!S.lore['chr:' + id]) { S.lore['chr:' + id] = 1; if (H.saveS) H.saveS(); } } } /* rec 30: the week's event brings its first year */ TRUTHS.forEach((t) => { if (!t.chk || proved(t.id) || !t.chk(S)) return; prove(t, t.id, ''); if (H.beat) H.beat(() => H.jot('📜 What this city knows, proved: ' + t.seen(t.id)), { after: 6, key: 'truth' + t.id }); });
    const dc = S.doneCalls || [], last = dc[dc.length - 1]; if (!last || last.at === lastK) return; const fresh = lastK !== -1; lastK = last.at; if (!fresh) return; /* only a call cleared while we watch */
    const W = H.W && H.W(); if (!W || W.did == null || r.rt[W.did] || !last.good) return; const f = FRONTS[W.did]; if (!f || f.feeds.indexOf(last.sc) < 0) return; r.rt[W.did] = shifts(); if (H.saveS) H.saveS();
    if (H.beat) H.beat(() => H.radio(H.disp ? H.disp().label : 'Dispatch', ROOTS[W.did]), { after: 10, key: 'root' + W.did }); }
  // ---------- the case file: under the pieces ----------
  function html(esc) { const e = esc || ((x) => x); return truthsHtml(e) + courtHtml(e) + powHtml(e); }
  // the powers (powers.js, journey recs 36, 37): each one you've met and where you stand with it
  function powHtml(e) { const rows = PW ? PW.rows() : []; if (!rows.length) return '';
    return '<div class="fcBoard tru"><b>THE POWERS</b>' + rows.map((x) => '<div class="fcRow" style="--fc:' + (x.v >= 58 ? '#22c55e' : x.v >= 43 ? '#f5b800' : '#ef4444') + '">' + e(x.name) + ' · ' + x.v + '<small>' + e(x.word.charAt(0).toUpperCase() + x.word.slice(1)) + (x.line ? ' · ' + e(x.line) : '') + '</small></div>').join('') + '</div>'; }
  // who courts you (courts.js, journey rec 62): each group that knows you, its renown and what you are to it
  function courtHtml(e) { const rows = CT ? CT.rows() : []; if (!rows.length) return '';
    return '<div class="fcBoard tru"><b>WHO COURTS YOU</b>' + rows.map((x) => '<div class="fcRow" style="--fc:' + (x.renown >= 4 ? '#22c55e' : x.renown >= 2 ? '#f5b800' : '#94a3b8') + '">' + x.icon + ' ' + e(x.name) + ' · ' + (x.renown ? '★'.repeat(x.renown) + ' ' : '') + x.renown + ' of 5' + '<small>' + e(x.word.charAt(0).toUpperCase() + x.word.slice(1)) + (x.how ? ' · ' + e(x.how) : '') + '</small></div>').join('') + '</div>'; }
  function truthsHtml(e) { const r = rec(), got = TRUTHS.filter((t) => r.h[t.id]); if (!got.length) return '';
    return '<div class="fcBoard tru"><b>WHAT THIS CITY KNOWS</b>' + got.map((t) => { const p = r.p[t.id]; return '<div class="fcRow" style="--fc:' + (p ? '#f5b800' : '#94a3b8') + '">' + (p ? '📜 ' : '') + e(t.line) + (p ? '<small>Proved' + (p.h ? ' by ' + e(p.h) : '') + ': ' + e(p.line) + '</small>' : '<small>Not proved yet. The city will show you.</small>') + '</div>'; }).join('') + '<div class="fcRow" style="--fc:#475569"><small>' + got.length + ' of ' + TRUTHS.length + ' heard at roll call · ' + TRUTHS.filter((t) => r.p[t.id]).length + ' proved</small></div></div>'; }
  // every rule has a story in this city (origins.js): a found page once you master a fact it rests on, one a shift
  let OR = null; import('./origins.js').then((M) => { OR = M.installOrigins(H, rec); }).catch(() => {});
  // the academy's own history: the class photos in the HQ back hall (cityhist.js)
  // the 1913 streetcar line under the asphalt: three forgotten stops and the man who rode the last car (ghostline.js)
  // the Light's log, one book from 1889: Roz answers what really happened once her deal is made (keeplog.js)
  // the 1926 survey map: Okafor's map drawer, then a layer on the full map (mapold.js)
  // which way the money runs: a storefront per district follows its crew, and Ray at the bail window sees the cash (money.js)
  // the Records Annex's rooms, the 1987 letters in its basement and the held cabinet (annex.js)
  let AX = null; import('./annex.js').then((M) => { AX = M.installAnnex(H); }).catch(() => {});
  // places have two names: fifteen local words, heard from regulars and callers, in the Lore tab (nicknames.js)
  // the weather has a past: flood gauge posts on Riverside's streets, and Miss Pearl's calendar (highwater.js)
  // the motto and the counter-motto: three regulars say the street's saying, Hal says the academy's back (motto.js)
  // history's villains have living families: three wrongs, both families still here (heirs.js)
  // names on things: fifteen plates on benches and fountains, read with Look closely (plaques.js)
  let PQ = null; import('./plaques.js').then((M) => { PQ = M.installPlaques(H); }).catch(() => {});
  // a walk with the oldest regular: four stops a district, a hook kept for the next shift, a last stop that notices your style (walks.js)
  let WK = null; import('./walks.js').then((M) => { WK = M.installWalks(H); }).catch(() => {});
  // the city notices how you work: a regular a district for each style, a beat only a hybrid hears (styletalk.js)
  let ST = null; import('./styletalk.js').then((M) => { ST = M.installStyleTalk(H); }).catch(() => {});
  // the long way back: Officer Ramos and a cadet with a file (redeem.js)
  let RD = null; import('./redeem.js').then((M) => { RD = M.installRedeem(H); }).catch(() => {});
  // the city's groups court the kind of officer they want, and none of them is of one mind (courts.js)
  let CT = null; import('./courts.js').then((M) => { CT = M.installCourts(H); }).catch(() => {});
  // rooms of their own: the story's scenes inside, people placed in them, three locked doors and who holds the keys (rooms.js)
  let RM = null; import('./rooms.js').then((M) => { RM = M.installRooms(H); }).catch(() => {});
  // what came of it: the regulars' confidences and oddities, a few shifts later, shaped by what you said (aftertalk.js)
  let AT = null; import('./aftertalk.js').then((M) => { AT = M.installAfterTalk(H); }).catch(() => {});
  // their evening, your seat: a community builder's invitation is an evening in the host's own room (evenings.js)
  let EV = null; import('./evenings.js').then((M) => { EV = M.installEvenings(H); }).catch(() => {});
  // the powers inside the system: IA, the union and the brass, the press, the defense bar (powers.js)
  let PW = null; import('./powers.js').then((M) => { PW = M.installPowers(H); }).catch(() => {});
  // the crews court you too, from the wrong side: a go-between's offer fitted to your style (crewcourt.js)
  let CC = null; import('./crewcourt.js').then((M) => { CC = M.installCrewCourt(H); }).catch(() => {});
  // the Porch Watch could go too far, and the allies court the officer they want (porchwatch.js)
  // the stakes questions, answered by how you played, for the finale (stakes.js)
  let SK = null; import('./stakes.js').then((M) => { SK = M.installStakes(H); }).catch(() => {});
  // two powers want the same evidence, and the law wants it logged (contest.js)
  let CS = null; import('./contest.js').then((M) => { CS = M.installContest(H); }).catch(() => {});
  // neutral ground: once a week the diner's back booth, politics to leave alone or a crime to report (neutral.js)
  let NG = null; import('./neutral.js').then((M) => { NG = M.installNeutral(H); }).catch(() => {});
  // the District 2 election, worked in uniform and stayed out of (election.js)
  let EL = null; import('./election.js').then((M) => { EL = M.installElection(H); }).catch(() => {});
  // a weekly sit-down between a district's two groups, over coffee (mediate.js)
  let MD = null; import('./mediate.js').then((M) => { MD = M.installMediate(H); }).catch(() => {});
  // groups from two districts stand together against a shared front (coalition.js)
  // each power's three cases, unlocked by standing (powerline.js)
  let PL = null; import('./powerline.js').then((M) => { PL = M.installPowerLine(H); }).catch(() => {});
  // the county sheriff next door: a rival on your main case, in three beats (sheriff.js)
  let SH = null; import('./sheriff.js').then((M) => { SH = M.installSheriff(H); }).catch(() => {});
  // Around town: a hook hiding in the Gazette, found only by reading it (aroundtown.js)
  let AN = null; import('./aroundtown.js').then((M) => { AN = M.installAround(H); }).catch(() => {});
  // the district sergeant's own case and the civil matter you say no to (hooks2.js: sgtcase.js, civil.js)
  let J2 = null; import('./hooks2.js').then((M) => { J2 = M.installHooks2(H); }).catch(() => {});
  let CO = null; import('./coalition.js').then((M) => { CO = M.installCoalition(H); }).catch(() => {});
  let PO = null; import('./porchwatch.js').then((M) => { PO = M.installPorch(H); }).catch(() => {});
  let HR = null; import('./heirs.js').then((M) => { HR = M.installHeirs(H); }).catch(() => {});
  let MT = null; import('./motto.js').then((M) => { MT = M.installMotto(H); }).catch(() => {});
  let HW = null; import('./highwater.js').then((M) => { HW = M.installHighWater(H); }).catch(() => {});
  let NK = null; import('./nicknames.js').then((M) => { NK = M.installNicknames(H); }).catch(() => {});
  let MN = null; import('./money.js').then((M) => { MN = M.installMoney(H); }).catch(() => {});
  let MO = null; import('./mapold.js').then((M) => { MO = M.installMapOld(H); }).catch(() => {});
  let KL = null; import('./keeplog.js').then((M) => { KL = M.installKeepLog(H); }).catch(() => {});
  let GL = null; import('./ghostline.js').then((M) => { GL = M.installGhostLine(H, rec); }).catch(() => {});
  let CH = null; import('./cityhist.js').then((M) => { CH = M.installCityHist(H, rec); }).catch(() => {});
  // the city's timeline in the journal's Lore tab (timeline.js): the lore you've found, and the truths you've heard
  import('./timeline.js').then((M) => M.installTimeline(H, () => TRUTHS.filter((t) => heard(t.id)).map((t) => ({ id: 'truth:' + t.id, title: 'What this city knows', text: t.line, src: 'heard at roll call' }))
    .concat(Object.keys(rec().cs || {}).map((d) => ({ id: 'case:' + d, title: CHAPTERS[+d] ? CHAPTERS[+d].title : 'A chapter', text: caseLine(TALE || 'sedan', +d), src: 'the real case behind a chapter' }))).concat(NK ? NK.pins() : []).concat(PQ ? PQ.pins() : []))).catch(() => {});
  // the chapter's end card says the real case it was written from (rec 19); the year goes on the timeline
  if (typeof document !== 'undefined' && typeof MutationObserver !== 'undefined') { const m = document.getElementById('modal'); if (m) new MutationObserver(() => { const el = m.querySelector('.chEnd:not(.side):not([data-case]) .chStamp'); if (!el) return; const box = el.closest('.chEnd'); box.dataset.case = 1;
    const h2 = (box.querySelector('h2') || {}).textContent, c = CHAPTERS.find((x) => x.title === h2); if (!c) return; const t = caseLine(TALE || 'sedan', c.d); if (!t) return; const r = rec(); (r.cs = r.cs || {})[c.d] = 1; if (H.saveS) H.saveS();
    el.insertAdjacentHTML('afterend', '<p class="chCase" style="margin:6px 0 0;font-size:12px;letter-spacing:.04em;color:var(--soft,#a5b0c7)">🗂 ' + t + '</p>'); }).observe(m, { childList: true, subtree: true }); }
  for (const k in EV_ORIGINS) { const id = 'evo_' + k; if ((S.lore || {})['chr:' + id] && !LORE.some((x) => x.id === id)) LORE.push({ id, title: EV_ORIGINS[k].title, when: 'chr:' + id, text: EV_ORIGINS[k].text }); } /* pages already found stay */
  BACK.forEach((x) => { if (!LORE.some((e) => e.id === x.id)) LORE.push({ id: x.id, title: x.title, when: 'visit:Central Library', text: x.text }); }); /* rec 21: found on the library's microfilm */
  SEEDS.forEach((x) => { if ((TALE || 'sedan') !== x.tale && !LORE.some((e) => e.id === x.id)) LORE.push({ id: x.id, title: x.title, when: x.when, text: x.text }); }); /* only the stories this career isn't playing */
  // a save from before the truths: what its turning points already proved is stamped quietly (no pay, no card)
  { const r = rec(); (E().log || []).forEach((x) => TRUTHS.forEach((t) => { if (!t.tp || r.p[t.id] || !t.tp.test(x.id) || (t.br && x.br !== t.br) || (t.no && t.no.test(x.br || ''))) return; r.p[t.id] = { by: x.id, h: x.h || '', sh: x.sh || 0, line: t.seen(x.id), old: 1 }; if (!r.h[t.id]) r.h[t.id] = x.sh || 0; })); }
  return { land, tick, html, heard, proved, plant };
}

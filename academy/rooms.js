// Rooms of their own (owner's call, 2026-12-26: "Inside as well as outside, and a pull toward everything"). The story
// scenes that used to play on a doorstep now happen in the room they talk about, with their people standing in it:
// - Claire Cobb's front room on Magnolia Terrace (the Cobb house), the Eastside Community Center's gym under the LARKIN
//   HALL brass, and the Palmetto Paper mill office over the empty machine floor (heirs.js meetings);
// - a side room at the station for Officer Ramos's review board (redeem.js);
// - the Clerk of Court's office in County Administration (Clerk Hattie, her 1932 dumbwaiter door), Fire Station 3 with
//   the 1912 cistern hatch in its floor (Firefighter Sam), and Sunrise Bottling with the ladder to its roof, where the
//   crews scratched their names in the tar (Hector).
// Each room has its own search spots (interiors.js SECRETS, found the way every secret spot is found). Three of them
// start locked: the dumbwaiter is STAFF ONLY, the cistern hatch is bolted, the roof hatch is padlocked. Finding the lock
// is the pull (a locked door says come back): a word goes through the pacing director that the regular would know, and
// that regular, whatever your style, has a talk about it; after it the spot opens, and finding it is a page and that
// regular's trust. An explorer who already heard the place from them gets the door open from the start.
// People are placed when the room is built (interiors.js BUILT), on floor tiles that keep every tile of the room
// reachable, and they stand where you can walk up to them; talking to one plays the scene with the room as its stage.
// Loop: drive the city -> go inside -> the city remembers. Reads the regulars' talk (S.thDone) and the search spots
// (S.found); feeds the interior plans, the regulars' talk (convo.js THREADS), the timeline (story.js LORE), trust
// (S.npc) and RP. Lazy: truths.js loads it; its check rides the truths' one-second tick and adds at most one beat.
// Save key: S.rooms (not used anywhere else).
import { BYNAME, PLANS, SECRETS, STAFF, DETAILS, BUILT } from './interiors.js';
import { THREADS } from './convo.js';
import { LORE } from './story.js';
import { NPCS } from './data.js';

export const ROOMS = {
  cobbhome: { lot: 'Magnolia Terrace', plan: { name: 'The Cobb House', floor: 'wood', floor2: 'wood', rug: '#7f1d1d', wall: '#b0703f', blurb: 'Claire Cobb\'s front room, the kitchen with a stack of grading, and a study full of her grandfather\'s boxes.', plan: [
    '##1##2###1##3##1##',
    '#gwwF.t.#.[[[..H.#',
    '#.....h.#........#',
    '#..*....#.d..*...#',
    '###_#######_######',
    '#................#',
    '#[[..:::::...V...#',
    '#....:::::.......#',
    '#.e..:::::..e..*.#',
    '#P.......l....P..#',
    '########D#########'] },
    spots: [['The Grading Pile', 'Fourth-grade essays, MY HERO. The one on top, in big careful letters: "My Great-Uncle Walter Built Sixty-One Houses." A gold star, and in red pen, "Thank you for telling me about him."'],
      ['A Shoebox Marked GRANDPA', 'Birthday cards from Harlan Cobb, one a year. Every one is signed "Your grandfather, the mayor." This year\'s is signed "Harlan."'],
      ['The Front Window', 'On the sill, the Gazette folded to CORRECTION, 1987. A phone number in pencil in the margin, and a name beside it: Della.']],
    detail: ['board', 'A school photo on the bookcase: Ms. Cobb\'s fourth grade. One boy in the second row has the Marsh family\'s ears.'] },
  larkin: { lot: 'Eastside Community Center', plan: { name: 'Eastside Community Center', floor: 'wood', floor2: 'wood', rug: '#9a3412', wall: '#b0703f', blurb: 'The gym under the LARKIN HALL brass, the kitchen that runs on volunteers, and the director\'s office.', plan: [
    '#1##4##2##9999##1###',
    '#=====.......=====.#',
    '#..................#',
    '#..::::::::::::....#',
    '#..::::::::::::..*.#',
    '#..::::::::::::....#',
    '#..................#',
    '#########_##########',
    '#gwwF.#.......#.T.h#',
    '#..@..#...i...#.d.H#',
    '#.*..._.......#..*.#',
    '#P.................#',
    '#########D##########'] },
    spots: [['The Dedication Photo, 1974', 'Framed by the gym doors: Commissioner R. Larkin cutting a ribbon. Nobody from Maple Court is in the picture. Somebody has written their street name on the glass in grease pencil, small.'],
      ['The Volunteer Board', 'A sign-up sheet for Saturday lunches. Rosa Ortega\'s name is on every Saturday for six years, in the same blue pen.'],
      ['The Director\'s Bottom Drawer', 'A rolled tube of blueprints, LARKIN HALL 1974. Clipped to it, a note in Laura\'s hand: "Ask the board. Ask Rosa first."']],
    detail: ['board', 'Kids\' height marks on the gym door frame, in marker. The tallest one says DEZ and has an arrow: STILL GROWING.'] },
  millofc: { lot: 'Palmetto Paper Co.', plan: { name: 'Palmetto Paper Co.', floor: 'concrete', floor2: 'lino', rug: '#a16207', wall: '#78716c', blurb: 'The empty machine floor, the bolt pads where the paper machines stood, and the mill office with its window over all of it.', plan: [
    '#1###4####3####1####',
    '#..................#',
    '#.xx...........xx..#',
    '#..................#',
    '#....,,,,..,,,,....#',
    '#....,,,,..,,,,..*.#',
    '#..................#',
    '#########_##########',
    '#H.d.h.#..[[[...H..#',
    '#H.k...#........*..#',
    '#....*.............#',
    '#P.................#',
    '#########D##########'] },
    spots: [['The Machine Pads', 'Four bolt pads in the floor where the paper machines stood. The bolts were cut clean with a torch, and the cuts have rusted the same as everything else. Nobody hurried.'],
      ['The Time Clock', 'Every card is still in the rack, punched in on a Monday in May 1991. None of them is punched out.'],
      ['The Office Calendar', 'May 1991. One Tuesday, four months before the strike, circled in red: "GA mill, trucks 6 a.m." In Edwin Pembrook\'s hand.']],
    detail: ['board', 'A softball team photo, LOCAL 12, 1990, on the office wall. Somebody kept it up after everything.'] },
  clerkofc: { lot: 'County Administration', plan: { name: 'County Administration', floor: 'marble', floor2: 'carpet', rug: '#7f1d1d', wall: '#6b5b4e', blurb: 'The Clerk of Court\'s office: the long counter, file shelves to the ceiling, Clerk Hattie\'s stamps, and a small door in the wall behind her.', plan: [
    '###1###6####1####3#',
    '#ssss.ssss.ssss.UU#',
    '#.................#',
    '#ssss.ssss.ssss...#',
    '#...........*.....#',
    '#.cccc@ccccc..H.H.#',
    '#.................#',
    '#.==..==....i..k..#',
    '#.......?......h..#',
    '#P..............P.#',
    '########D##########'] },
    spots: [['The Dumbwaiter Door', 'Inside the little door behind the counter, in faded ink on the wood: every file the dumbwaiter carried up to the judges, 1932 to 1961. Halfway down, between two divorces: "Bailiff O\'Day, on a bet, 1955."']],
    lock: ['The Door Behind the Counter', 'A small wooden door in the wall behind Hattie\'s stamps. A card taped over the latch: STAFF ONLY. THAT MEANS YOU, CADET.'],
    who: 'hattie', staff: ['"Take a number. I\'ll know if you didn\'t."', '"Received. That\'s the most important word in this building."'] },
  st3: { lot: 'Fire Station 3', plan: { name: 'Fire Station 3', floor: 'concrete', floor2: 'tile', rug: '#7c2d12', wall: '#b5302b', blurb: 'The engine bay with the old cistern hatch in its floor, turnout gear, the bunk room and a kitchen that out-cooks yours.', plan: [
    '#1##6##3###4##1##1##',
    '#GGGGGG........LLLL#',
    '#..................#',
    '#..E.......E.......#',
    '#..................#',
    '#.......*..........#',
    '#..................#',
    '#####_#######_######',
    '#,,,,,,,,,#uu.uu.uu#',
    '#gwwF,,tt,#........#',
    '#,,,,,?,,,#..*..ee.#',
    '#P,i,,,,,,_.......P#',
    '####D###############'] },
    spots: [['The Cistern Hatch, 1912', 'An iron hatch in the bay floor, the bolt undone. On its underside, twenty-three captains\' names in paint pen, the first J. Teague, 1912. Under the last name, room for one more.'],
      ['The Chili Recipe Vault', 'A locked recipe box with a sign: "CAPTAIN ONLY".']],
    lock: ['The Hatch in the Bay Floor', 'An iron hatch between the engines, bolted, with a padlock through the bolt. Stenciled on it: CISTERN 1912. ASK THE ENGINEER.'],
    who: 'sam' },
  bottling: { lot: 'Sunrise Bottling', plan: { name: 'Sunrise Bottling', floor: 'concrete', floor2: 'concrete', rug: '#3f3f46', wall: '#8f9aa4', blurb: 'The bottling line, the old ice chute, the dock office, and a ladder to the roof the new crews never climb.', plan: [
    '#1###4####3####1####',
    '#,,,,,,,,,,,,,,,*,,#',
    '#,,,,,,,,,xx,,,,,,,#',
    '#####.Z#############',
    '#rrrr.rrrr.rrrr.xx.#',
    '#..................#',
    '#rrrr.rrrr.rrrr..K.#',
    '#........!.........#',
    '#xxx..xx......$..*.#',
    '###########_########',
    '#H.d...@...,i,.....#',
    '#H.h......?......QO#',
    '#####D##############'] },
    spots: [['Names in the Tar', 'Up the ladder, behind the old ice chute: names scratched into the roof\'s tar paper, one summer at a time. The oldest is 1931. HECTOR \'68, and again, HECTOR \'91.'],
      ['The Meridian Fizz Crate', 'A wooden crate of Meridian Fizz, 1983, the year it was discontinued. One bottle is missing. The slot has a note in it: "IOU. Hector."']],
    lock: ['The Ladder Hatch', 'The roof ladder ends at a hatch with a new padlock. A tag on it in marker: ROOF CLOSED. KEY: HECTOR.'],
    who: 'hector', staff: ['"Watch the forklift. It has the right of way and it knows it."', '"Shift change at six. Don\'t block the dock."'] } };

// the regulars who hold the keys: what you ask once you've found the lock, in any style, and what they say
export const KEYS = {
  hattie: { o: 'The little door behind your counter says staff only.', a: 'It does. I wrote it. Fine. You\'ve been polite for three visits running. Go look, the latch lifts. Touch nothing.',
    r: [['c:What\'s in there?', 'A list. Every file it ever carried, inked on the door. Read it, don\'t add to it.'], ['w:Thank you, Ms. Hattie.', 'Don\'t thank me. Sign the visitor log on your way out.'], ['f:What if I\'d just opened it?', 'Then I\'d have stamped you RECEIVED and filed you under trouble.']] },
  sam: { o: 'There\'s a bolted hatch in your bay floor, Sam.', a: 'The cistern. 1912, from before the hydrants. The captain keeps the padlock key, and the captain is me this week. Come on, I\'ll pull the bolt.',
    r: [['c:Why keep it locked?', 'It\'s full of water and eleven feet deep. Locks are for the curious, and you\'re curious.'], ['w:I\'d like to see it.', 'Mind the edge. Twenty-three captains signed the underside.'], ['f:Anything down there?', 'Water. And a bucket somebody dropped in 1957. We say hello to it.']] },
  hector: { o: 'The roof hatch at Sunrise Bottling has your name on the padlock tag.', a: 'Because I put the padlock on. Insurance said close the roof. Here. The key\'s on my ring, it\'s the green one. Go in the morning, before the tar gets soft.',
    r: [['c:What\'s up there?', 'Names. Every summer crew since 1931. Look for mine. Twice.'], ['w:I\'ll bring it right back.', 'You\'ll bring it back because I know where you work.'], ['f:Why the roof?', 'Best breeze in the district. And nobody yells at you on a roof.']] } };
// the page each opened spot leaves on the timeline
export const PAGES = {
  clerkofc: { id: 'rm_dumbwaiter', title: 'The Dumbwaiter\'s List', text: 'Inside the Clerk of Court\'s dumbwaiter door, the clerks inked every file it carried to the judges from 1932 to 1961. The last line is a divorce, the week the elevator went in. One bailiff rode it, on a bet, in 1955.' },
  st3: { id: 'rm_cistern', title: 'Twenty-Three Captains', text: 'The 1912 cistern under Fire Station 3\'s bay floor is still eleven feet of water. Every captain who retired signed the underside of its hatch, J. Teague first. Under the last name there is room for one more.' },
  bottling: { id: 'rm_tar', title: 'Summers in the Tar', text: 'On Sunrise Bottling\'s roof, behind the old ice chute, the summer crews scratched their names into the tar paper from 1931 on. Hector\'s is there twice: 1968, and 1991, the summer the mill closed.' } };
// the explorer's talk with the same regular (styletalk.js) already opened the door
const HINT = { hattie: 'Clerk Hattie keeps that door.', sam: 'Firefighter Sam has the key.', hector: 'The tag says Hector.' };
const EXPLORED = { clerkofc: 'hattie:sty_explorer', st3: 'sam:sty_explorer', bottling: 'hector:sty_explorer' };

// the plans go in as soon as anything imports this module (heirs.js and redeem.js seat people in them)
for (const key in ROOMS) { const o = ROOMS[key]; BYNAME[o.lot] = key; PLANS[key] = o.plan; SECRETS[key] = o.spots.map((x) => x.slice());
  if (o.detail) DETAILS[key] = o.detail; const base = (STAFF[{ cobbhome: 'houses', larkin: 'center', millofc: 'warehouse', clerkofc: 'courthouse', st3: 'firestation', bottling: 'warehouse' }[key]] || STAFF.office);
  if (!STAFF[key]) STAFF[key] = [base[0], o.staff || base[1]]; }

// ---------- people in a room ----------
// a seat is (I, lot) => [person], person: { id, name, icon, look, at: [col, row] or a list to try, act }
export const SEATS = [];
const mirrored = (I) => I.variant === 1 || I.variant === 3;
export const cell = (I, c, r) => [I.ox + (mirrored(I) ? I.w - 1 - c : c), I.oy + r];
// every walkable tile of the room is still reachable from the door with this tile taken
function keepsWay(I, x, y, ws) { const N0 = Math.sqrt(I.g.length) | 0, k0 = y * N0 + x, sx = Math.floor(I.door[0]), sy = Math.floor(I.door[1]) - 1, seen = new Set([sy * N0 + sx]), q = [[sx, sy]];
  while (q.length) { const [a, b] = q.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (b + dy) * N0 + a + dx; if (k !== k0 && ws.has(k) && !seen.has(k)) { seen.add(k); q.push([a + dx, b + dy]); } } }
  return I.walk.every(([a, b]) => (a === x && b === y) || seen.has(b * N0 + a)); }
export function place(I, p) { const N0 = Math.sqrt(I.g.length) | 0, ws = new Set(I.walk.filter(([a, b]) => !I.blocked.has(b * N0 + a)).map(([a, b]) => b * N0 + a));
  const tries = (Array.isArray(p.at[0]) ? p.at : [p.at]).map(([c, r]) => cell(I, c, r));
  const free = I.walk.slice().sort((a, b) => Math.hypot(a[0] - tries[0][0], a[1] - tries[0][1]) - Math.hypot(b[0] - tries[0][0], b[1] - tries[0][1])).slice(0, 24); /* then the nearest free tiles to the first wish */
  const spot = tries.concat(free).find(([x, y]) => ws.has(y * N0 + x) && !(I.door && Math.hypot(x + .5 - I.door[0], y + .5 - I.door[1]) < 2) && keepsWay(I, x, y, ws)); if (!spot) return null;
  const [x, y] = spot; I.blocked.add(y * N0 + x); I.walk = I.walk.filter(([a, b]) => a !== x || b !== y);
  const st = { x: x + .5, y: y + .5, seat: p.id, npc: { id: p.id, name: p.name, icon: p.icon }, _look: Object.assign({ moving: false, face: -1 }, p.look), act: p.act }; I.staff.push(st); return st; }
BUILT.push((I, lot) => { SEATS.forEach((f) => { let L = null; try { L = f(I, lot); } catch (e) { L = null; } (L || []).forEach((p) => place(I, p)); }); });

// the regulars' talks: the same gate as money.js
const gated = (arr, S) => { if (!arr) return; arr._S = S; if (arr._gated) return; arr._gated = 1; arr.filter = function (f, t) { const S0 = this._S || {}; return Array.prototype.filter.call(this, (x, i, a) => (!x.need || x.need(S0)) && f.call(t, x, i, a)); }; };
const foundIn = (S0, key, tail) => Object.keys((S0 || {}).found || {}).some((k) => k.indexOf(':' + key + ':') > 0 && /^in:\d+:/.test(k) && k.endsWith(tail));
export const opened = (S0, key) => { const D = (S0 || {}).thDone || {}, w = ROOMS[key].who; return D[w + ':rm_' + key] != null || (EXPLORED[key] && D[EXPLORED[key]] != null); };

export function installRooms(H) {
  const S = H.S, R = () => (S.rooms = S.rooms || {});
  const page = (p) => { if (!LORE.some((e) => e.id === p.id)) LORE.push({ id: p.id, title: p.title, when: 'chr:' + p.id, text: p.text }); S.lore = S.lore || {}; if (S.lore['chr:' + p.id]) return false; S.lore['chr:' + p.id] = 1; return true; };
  for (const k in PAGES) if ((S.lore || {})['chr:' + PAGES[k].id] && !LORE.some((e) => e.id === PAGES[k].id)) LORE.push({ id: PAGES[k].id, title: PAGES[k].title, when: 'chr:' + PAGES[k].id, text: PAGES[k].text }); /* pages already found stay */
  // a locked spot until its regular opens it: the room is built with the lock in the spot's place
  BUILT.push((I) => { const o = ROOMS[I.key]; if (!o || !o.lock || opened(S, I.key)) return; const s0 = I.secrets[0]; if (!s0) return; s0.id += ':lock'; s0.name = o.lock[0]; s0.text = o.lock[1]; });
  // Clerk Hattie works behind her own counter: the clerk's place at it is hers, and a talk with her there is her usual talk
  BUILT.push((I) => { if (I.key !== 'clerkofc' || (S.aftT || {}).hattie) return; /* once she's taken the buyout (aftertalk.js), the new clerk has the counter */ const n = NPCS.find((x) => x.id === 'hattie'), st = (I.staff || [])[0]; if (!n || !st) return; st.seat = 'hattie'; st.npc = n; st._look = Object.assign({ moving: false, face: -1 }, n.look); });
  // the keyholders' talk, for any style, once you've found their lock
  for (const key in ROOMS) { const o = ROOMS[key], list = THREADS[o.who]; if (!o.lock || !list) continue; gated(list, S); if (list.some((x) => x.k === 'rm_' + key)) continue;
    list.unshift(Object.assign({ k: 'rm_' + key, need: (S0) => foundIn(S0, key, ':lock') && !opened(S0, key) }, KEYS[o.who])); }
  function tick() { const r = R(), D = S.thDone || {}; let ch = false;
    for (const key in ROOMS) { const o = ROOMS[key]; if (!o.lock) continue; const st = r[key] = r[key] || {};
      if (!st.l && foundIn(S, key, ':lock')) { st.l = 1; ch = true; if (!opened(S, key) && H.beat) H.beat(() => H.jot('🔒 ' + o.lock[0] + '. ' + HINT[o.who]), { after: 4, key: 'rml' + key }); }
      if (!st.k && D[o.who + ':rm_' + key] != null) { st.k = 1; ch = true; if (H.award) H.award(10, 'a key from ' + { hattie: 'Hattie', sam: 'Sam', hector: 'Hector' }[o.who]); }
      if (!st.f && opened(S, key) && foundIn(S, key, ':0')) { st.f = 1; ch = true; const fresh = page(PAGES[key]); S.npc = S.npc || {}; S.npc[o.who] = (S.npc[o.who] || 0) + 1; if (fresh && H.award) H.award(20, 'behind the locked door'); if (H.stat) H.stat('roomOpened'); if (H.buzz) H.buzz('ok'); } }
    if (ch && H.saveS) H.saveS(); }
  return { tick };
}

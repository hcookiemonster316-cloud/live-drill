// Scene helpers (cinematic recs, 2026-12-17/18): the parts of the call-scene director and the place-aware feedback that
// don't need the game's state, kept out of game.js (its 1.1 MB source budget). game.js wires them to the dialogue,
// the call scene builder and the quiz feedback; tests import them directly.
// Loop: take a call -> the scene plays with one turn, the right place and a person's reaction. Reads the call and the
// partner; feeds the dialogue engine and the beat log.
export const rangeText = (t) => /\brange\b|firing line|on the line\b|\blane (one|two|three|four|five|\d)\b|qualification/i.test(t || '');
// a beat budget for call scenes (item 3, 2026-12-17): the optional generators tag their lines, and before the scene
// plays a director keeps one Turn at most (the temptation, else the complication, else the two voices) and trims
// optional color (cameos, radio threads, side notes, the wait line, the mini scene) until no more than 14 lines come
// before the call's Button (how it ended). Removing a beat means it never happened; nothing half-plays.
export const tagG = (g, a) => (a || []).map((l) => tag1(g, l));
export function tag1(g, l) { if (!Array.isArray(l)) return l; const x = l.slice(); x._g = g; return x; }
export const TRIM = ['cameo', 'thread', 'deaf', 'wait', 'mini', 'subj'];
export function beatPlan(L, c) {
  const gens = new Set(L.filter((l) => l && l._g).map((l) => l._g)), turns = ['turn:tempt', 'turn:comp', 'turn:two'].filter((t) => gens.has(t)), keep = turns[0];
  const drop = (g) => { for (let i = L.length - 1; i >= 0; i--) if (L[i] && L[i]._g === g) L.splice(i, 1); };
  turns.slice(1).forEach(drop); if (keep !== 'turn:tempt' && c.tempt) c.tempt = null;
  const before = () => { const b = L.findIndex((l) => l && l._g === 'button'); return (b < 0 ? L : L.slice(0, b)).filter((l) => l && l[0] !== 'fx' && l[0] !== 'wait').length; };
  for (const g of TRIM) { if (before() <= 14) break; drop(g); }
  const used = new Set(L.filter((l) => l && l._g && l._g !== 'button').map((l) => l._g));
  (globalThis.__beatLog = globalThis.__beatLog || []).push({ title: c.title, turns: turns.length ? 1 : 0, turnsOffered: turns.length, before: before(), gens: used.size, offered: gens.size - (gens.has('button') ? 1 : 0) }); if (globalThis.__beatLog.length > 400) globalThis.__beatLog.shift();
  c.beats = { turn: keep || null, before: before() }; if (globalThis.__beatDump) globalThis.__beatDump.push(L.slice(0, Math.max(0, L.findIndex((l) => l && l._g === 'button'))).map((l) => (l._g ? '[' + l._g + ']' : '') + l[0] + ':' + (typeof l[1] === 'string' ? l[1].slice(0, 40) : l[0] === 'q' ? 'Q' : ''))); return L;
}
// on calls, facts are asked in the scene's voice (item 292): nobody standing on a street says "the chapter". The statute's
// own name (Chapter 776, F.S.) stays word for word.
export const INSCENE = [[/What does the chapter say to do\?/g, 'What do you do?'], [/What does the chapter say\?/g, 'What\'s the rule?'], [/What does the chapter say about /g, 'What\'s the rule about '], [/ does the chapter call for /g, ' do you use '], [/the chapter's /g, 'the '], [/\bthe chapter\b/g, 'the book']];
export const inScene = (t) => { let x = String(t || ''); if (!/\bchapter\b/.test(x)) return x; INSCENE.forEach(([re, w]) => { x = x.replace(re, w); }); return x; };
// what the call is about is what the scene is about (item 83, partial): a range or academy call drops street business
// (traffic, plates, the pre-drive walk-around, a kitchen towel) wherever a generator slipped it in
export const RANGE_W = /\btraffic\b|every driver|run the plate|the plate\b|walk-?around|sat all shift|dish towel|kitchen|porch|front yard/i;
export const rangeCall = (c) => c && (c.kind === 'hq' || /\brange\b|on the line\b|\blane \w+\b|qualification|armory|draw drill|reload drill/i.test((c.title || '') + ' ' + (c.text || '')));
// quiz feedback that belongs to the place (items 4 and 169)
const FR_RANGE = /^(The range instructor nods and moves on\.|The range instructor stops the line and walks over\.|Cease fire\. You will hear about this at debrief\.|That is how cadets get hurt\.)\s+/;
const FR_ANY = /^(Clean\. Your partner notices\.|Your partner shakes her head and shows you the right way\.|That is the book, and it holds up\.|Done right, nobody gets hurt\.)\s+/;
export function placeOut0(txt, ok, o) {
  const t = String(txt || ''), m = FR_RANGE.exec(t) || FR_ANY.exec(t); if (!m) return { frame: t, rest: '' }; const rest = t.slice(m[0].length);
  if (o.range) return { frame: FR_RANGE.test(t) ? m[1] : ok ? 'The range instructor nods and moves on.' : 'The range instructor stops the line and walks over.', rest };
  const pt = o.pt; if (pt) return { frame: null, rest, pt }; // the partner's own line is the reaction
  return { frame: ok ? (o.inCar ? 'You ease back into the seat. That was right.' : 'Nobody gets hurt. That was right.') : (o.inCar ? 'You sit with that one for a second.' : 'That could have hurt somebody.'), rest };
}

// the bug class the owner reported (sweep, 2026-12-18): nothing on screen may answer a question before the player does.
// A line said just before a question gives it away when it carries the right option's own content words (or a number
// from it) that the wrong options don't share.
const STOP = new Set('the a an and or of to in on at for with by from your you is are be it its that this then than when what which who into onto out over under only not no do does'.split(' '));
const words = (t) => String(t || '').toLowerCase().replace(/[^a-z0-9' ]+/g, ' ').split(' ').filter((w) => w.length > 3 && !STOP.has(w) || /^\d+$/.test(w));
export function givesAway(line, q) {
  if (!q || !Array.isArray(q.opts) || typeof line !== 'string') return false; const cs = Array.isArray(q.c) ? q.c : [q.c], right = cs.map((k) => q.opts[k]).join(' '), wrong = q.opts.filter((_, k) => cs.indexOf(k) < 0).join(' ');
  const W = new Set(words(wrong)), said = new Set(words(line)), stem = new Set(words(q.stem)); return words(right).some((w) => said.has(w) && !W.has(w) && !stem.has(w)); }
// the scene stage (owner's call, 2026-12-19): which painted stage fits a call or a talk. o: { kind (the place's lot
// kind), title, text, where, inCar, inside }. Stages: street (house front and porch), apt (apartment hallway), shop
// (storefront and counter), stop (roadside traffic stop), park, yard (alley, lot, yard), office, court, range,
// briefing, car (the cruiser interior), garage, motel, marina, school, firehouse, jail, plaza (sidewalk).
const STOPT = /traffic stop|pull(ed)? over|fails to stop|speed|plate|tag\b|tail ?light|headlight|tinted|license|reckless|DUI|drunk driv|stalled|crash|fender|cruiser flagged|bald tires/i;
const RANGET = /\brange\b|firing line|on the line\b|qualification|reload drill|draw drill|squib|low-light drill|armory/i;
const KIND_STAGE = { street: 'stop', houses: 'street', apartments: 'apt', motel: 'motel', shop: 'shop', gas: 'shop', pawn: 'shop', cafe: 'shop', pizza: 'shop', diner: 'shop', pharmacy: 'shop', nails: 'shop', bodega: 'shop', mall: 'shop', bank: 'office', clinic: 'office', park: 'park', plaza: 'plaza', parking: 'yard', lot: 'yard', storage: 'yard', railyard: 'yard', lumber: 'yard', warehouse: 'yard', truckstop: 'garage', garage: 'garage', autoshop: 'garage', records: 'office', dispatch: 'office', substation: 'office', radio: 'office', defender: 'office', bonds: 'office', courthouse: 'court', jail: 'jail', sallyport: 'jail', marina: 'marina', lighthouse: 'light', school: 'school', firestation: 'firehouse', stadium: 'plaza', church: 'plaza', hq: 'office' };
export function stageKind(o) {
  const t = (o.title || '') + ' ' + (o.text || ''); if (o.inCar) return 'car'; if (RANGET.test(t)) return 'range'; if (/briefing|roll call|academy class|classroom/i.test(t)) return 'briefing';
  if (STOPT.test(t) && !/houses|apartments|shop|gas|park|range/.test(o.kind || '')) return 'stop';
  if (/Meridian Light/i.test((o.kind || '') + ' ' + (o.where || '') + ' ' + t)) return 'light'; // the Port Meridian Light and the keeper's calls
  return KIND_STAGE[o.kind] || (/Apartments|Arms|Towers/i.test(o.where || '') ? 'apt' : /Park|Walk/i.test(o.where || '') ? 'park' : /Row|Lane|Court|Terrace|Drive|Way\b|Street|Place\b/.test(o.where || '') ? 'street' : 'plaza'); }

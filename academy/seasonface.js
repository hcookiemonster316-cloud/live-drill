// Season people hand out the season in person (journey rec 95). Each season in seasons.js has a character (SEASONS[].who:
// the bridge tender, the lifeguard captain, the principal...). When one of the season's beats that person is in comes due,
// instead of a word over the radio they come and find you: they stand by the door of a place in whatever district you are
// working (their own place where it is in this district, otherwise your station, where people come to ask for an
// officer), with a cue you can see from a block away. Stop and talk, and they open the beat in person (a line that says
// who they are and why they came, then the season's scene where it happens). Driven past on three shifts, the beat goes
// back to the old way (the word on the radio), so a season's story is never lost.
// Loop: drive the city (a face you know is waiting) -> take the season's case -> choose (the season's pick) -> the city
// remembers (the finale, a title). Reads the season's beat and its calls (seasons.js claims the beat here first, one line in
// its tick), the other story doors (one cue at a time: it waits while a door, a lure or a power's cue is up, and they wait
// for it, hooks2.js OTHER) and the district's lots; feeds the season's beat (which feeds titles, RP and the music), the
// stats How to Play counts and the talk state (the person's look and name on their lines).
// Cheap: nothing per frame; one check a truths tick, the person is one ordinary walker.
// Save key: S.j15.sf = { '<season><year>:<beat>': [shift, ...] } (shifts the person stood waiting).
import { SEASONS } from './seasons.js';
// how each season's person looks, where they belong, and what they say in person before each beat they are in.
// {at} is the place they wait at; 'WHO' is the person. Beats they are not in (the radio, your partner) are not here.
export const FACE = {
  fog: { look: { shirt: '#1e3a5f', pants: '#3f3f46', hair: '#9ca3af', skin: '#c68642' }, home: ['Riverside Marina'],
    b: { 1: [['narr', 'Lou Varga is waiting by the door of {at}, a big flashlight in one fist and fog beaded on the jacket.'], ['WHO', 'Officer. Lou Varga, I tend the causeway bridge. I need you on my span before sunup. Ride out with me?']],
      2: [['narr', 'Lou Varga again, by the door of {at}, the causeway gate keys on a ring.'], ['WHO', 'County closes the span at dawn. Follow me out for the last crossing. I want you there when the gates come down.']] } },
  spring: { look: { shirt: '#dc2626', pants: '#1f2937', hair: '#3b2414', skin: '#8d5524' }, home: [],
    b: { 1: [['narr', 'Dana Ruiz is outside {at} in a red lifeguard jacket, sand still on the boots.'], ['WHO', 'Officer? Dana Ruiz, captain of the beach lifeguards. There\'s something at my stand you need to see before the kids come back from lunch.']],
      2: [['narr', 'Dana Ruiz, by the door of {at} again, sunburned and grinning.'], ['WHO', 'Last weekend of the break. Come down to the beach lot with me. I\'ve been counting something all spring, and you\'ll want the number.']] } },
  grad: { look: { shirt: '#6b21a8', pants: '#1f2937', hair: '#111827', skin: '#5c3a21', glasses: 1 }, home: [],
    b: { 1: [['narr', 'Ana Whitfield is waiting by the door of {at}, a school lanyard around the neck and a folder held shut.'], ['WHO', 'I\'m Ana Whitfield, principal at Port Meridian High. Five minutes, here, where none of my students can hear?']],
      2: [['narr', 'Ana Whitfield, by the door of {at}, in a black gown with the hood folded over one arm.'], ['WHO', 'The ceremony is over. Walk me out to the stadium lot? I want to tell you something before the lights go off.']] } },
  fourth: { look: { shirt: '#1f2937', pants: '#111827', hair: '#1c1917', skin: '#3d2314' }, home: [],
    b: { 1: [['narr', 'Marcus Bell from Station 2 is leaning on the rail outside {at}, helmet under one arm.'], ['WHO', 'Lieutenant Bell, Station 2. There\'s something on the river I want you to hear for yourself. Come down to Riverside Park with me.']],
      2: [['narr', 'Marcus Bell outside {at} again, in a clean Station 2 shirt for once.'], ['WHO', 'Fireworks start at nine. Walk the river with me tonight, Officer. My crew wants to see you out there.']] } },
  school: { look: { shirt: '#a3e635', pants: '#374151', hair: '#e5e7eb', skin: '#4a2c1a' }, home: [],
    b: { 0: [['narr', 'Delphine Okoro waits by the door of {at}, a stop sign tucked under one arm.'], ['WHO', 'Officer. Delphine Okoro, crossing guard at Riverside Elementary. Come see my corner before the first bell?']],
      1: [['narr', 'Delphine Okoro is back by the door of {at}, still in the vest.'], ['WHO', 'I came straight from the corner. Can we talk out here, where nobody from the school can hear?']],
      2: [['narr', 'Delphine Okoro by the door of {at}, waving the stop sign like a flag.'], ['WHO', 'Last day of the first month. Ride over for the drill? I want you to see it with your own eyes.']] } },
  storm: { look: { shirt: '#c2410c', pants: '#44403c', hair: '#d6d3d1', skin: '#f1c27d', glasses: 1 }, home: ['County Administration'],
    b: { 0: [['narr', 'A county truck pulls up outside {at}. The driver climbs down with a clipboard and a rain jacket over one shoulder.']],
      2: [['narr', 'Gail Dorsey outside {at}, soaked to the knees, the clipboard in a plastic bag.'], ['WHO', 'It\'s turning. Stay close to me through the night, Officer. I want you where I can reach you.']] } },
  holiday: { look: { shirt: '#111827', pants: '#111827', hair: '#0a0a0a', skin: '#e0ac69' }, home: [],
    b: { 1: [['narr', 'Benny Tran, Harbor Mall security, is outside {at} in a black blazer, a radio clipped to the pocket.'], ['WHO', 'Got a minute, Officer? Come walk the mall with me. I\'ll explain on the way.'], ['narr', 'Harbor Mall, the week before Christmas. Every store has a line out the door.']],
      2: [['narr', 'Benny Tran by the door of {at}, holding two coffees.'], ['WHO', 'The toy drive rolls out of Justice Plaza tonight. Ride along with me? You earned a look at it.']] } } };
const STATION = /^(Patrol HQ|Substation)$/;
const kit = (l) => ({ kit: { shirt: l.shirt, pants: l.pants, hat: 'none', hatCol: '#f5d000', vest: null, vestText: '', tie: null, plain: false, patch: null }, hair: l.hair, skin: l.skin, glasses: !!l.glasses });
export const atName = (n) => (/^(Substation|Marina|Plaza)$/.test(n) ? 'the ' + n : n);
export let LIVE = null; /* the running copy, for the tests */
export function installSeasonFace(H, J) {
  const S = H.S, shiftNow = () => ((S.stat || {}).shifts || 0), R = () => { const r = (S.j15 = S.j15 || {}); r.sf = r.sf || {}; return r.sf; };
  const loc = typeof location !== 'undefined' ? location.search : '', on = !/[?&]mock\b/.test(loc) || /[?&]sface\b/.test(loc);
  SEASONS.forEach((c) => { const F = FACE[c.id]; if (F && c.who && c.who[1] && !c.who[1].look) c.who[1].look = kit(F.look); }); /* their lines carry their face */
  const key = (c, i) => c.id + new Date().getFullYear() + ':' + i;
  let cur = null; /* { c, i, e, cue, d, at } */
  const lotFor = (W, c) => { const F = FACE[c.id], ls = (W.lots || []).filter((l) => l.door); return ls.find((l) => F.home.indexOf(l.name) >= 0) || ls.find((l) => STATION.test(l.name || '')); };
  // another door's cue holds them back while it is fresh or near their door; one left up far away for minutes does not
  // (a sergeant's door ignored all shift no longer keeps a season's person home; two cues are never in view together)
  const pos = (x) => (x.ent ? [x.ent.x, x.ent.y] : x.x != null ? [x.x, x.y] : null);
  const others = (C, l) => C.list.some((x) => { if (!(x.id === 'j12' || x.id === 'lure' || (J && J.OTHER && J.OTHER.test(String(x.id)) && x.id !== 'season'))) return false;
    const p = pos(x); if (!p || !l) return true; return Math.hypot(p[0] - l.door[0], p[1] - l.door[1]) < 30 || Date.now() - (x.born || 0) < 180000; });
  function clear() { if (!cur) return; const C = H.cues && H.cues(); if (C && cur.cue) C.drop(cur.cue); if (cur.e && H.unspawn) { try { H.unspawn(cur.e); } catch (e) {} } cur = null; }
  // seasons.js asks here first when a beat comes due: true means the person has it (standing, or waiting their turn)
  function claim(c, r, go) { if (!on) return false; const i = r.beat, F = FACE[c.id]; if (!F || !F.b[i]) return false;
    const k = key(c, i), sh = R()[k] || [], n = shiftNow(); if (sh.length >= 3 && sh[sh.length - 1] !== n) return false; /* passed by on three shifts: the word on the radio instead */
    if (cur && cur.k === k) { cur.go = go; return true; }
    const W = H.W && H.W(), C = H.cues && H.cues(); if (!W || W.did == null || W.inside || !C || !H.spawn) return false; const l = lotFor(W, c); if (!l) return false;
    if (!cur && others(C, l)) { const wk = k + '~', ws = R()[wk] || []; if (ws[ws.length - 1] !== n) { ws.push(n); R()[wk] = ws; } return ws.length < 4 || ws[ws.length - 1] !== n ? true : false; } /* held back on four shifts: the radio */
    if (cur) return true; /* another door's cue is up nearby or just went up: they wait their turn (a shift spent waiting is not one they stood) */
    if (sh[sh.length - 1] !== n) { sh.push(n); R()[k] = sh; if (H.saveS) H.saveS(); }
    const lk = F.look, p = c.who[1], e = H.spawn(l.door[0] + 1.6, l.door[1] + 1.5, Object.assign({}, p.look || { shirt: lk.shirt, pants: lk.pants, hair: lk.hair, skin: lk.skin, glasses: !!lk.glasses }, { face: -1 })); /* the same look their talk card draws (one look per person) */
    const spec = { id: 'season', ent: e, icon: p.icon, label: 'Talk: ' + p.name, tag: p.role, w: 1, ttl: 1e9, seenR: 12, kind: 'look', remember: false, act: () => stop() };
    cur = { k, c, i, e, spec, cue: C.add(spec), d: W.did, at: atName(l.name), go }; if (H.stat) H.stat('seasonFaceSeen'); return true; }
  function stop() { if (!cur || !cur.go) return false; const x = cur, r0 = ((S.sea || {})[x.c.id + new Date().getFullYear()]) || {}; if (H.stat) H.stat('seasonFace'); if (H.buzz) H.buzz('tap'); x.live = 1; try { x.go(); } finally { x.live = 0; }
    if ((r0.beat || 0) === x.i && cur === x) { const C = H.cues && H.cues(); if (C) x.cue = C.add(x.spec); return false; } return true; } /* the street wasn't free after all: they keep waiting */
  // the lines they say in person, before the season's own scene (seasons.js pre, only on a beat they opened)
  function pre(c, i) { if (!cur || !cur.live || cur.c !== c || cur.i !== i) return []; const F = FACE[c.id], who = H.sayAs ? H.sayAs(c.who[0], c.who[1]) : c.who[0];
    return F.b[i].map((l) => [l[0] === 'WHO' ? who : l[0], l[1].replace('{at}', cur.at)]); }
  function tick() { if (!cur) return; const W = H.W && H.W(), rec = ((S.sea || {})[cur.c.id + new Date().getFullYear()]) || {}, G = globalThis.__pc || {};
    if (!W || W.did !== cur.d || W.inside || (rec.beat || 0) !== cur.i || !(G.peds || []).includes(cur.e)) clear(); }
  // the camera looks at them while they speak (seasons.js dialogue opts, only on a beat they opened)
  const focus = () => (cur && cur.live && cur.e ? [cur.e.x, cur.e.y] : undefined);
  globalThis.__pcSeaFace = { claim, pre, focus };
  return (LIVE = { tick, claim, pre, focus, stop, clear, cur: () => cur, state: R, FACE, cues: () => H.cues && H.cues() });
}

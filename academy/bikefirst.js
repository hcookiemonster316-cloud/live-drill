// Calls only a bike or a horse gets to first (polish17; every playstyle is catered to, owner's call 2026-12-26: transport
// that suits the style). When you are out on the bike or on Judge, once a shift, a call may come in from the one place a
// car can't go: the district's walk-only promenade. Dispatch says so on the air ("cars can't get in; bike or mounted unit,
// it's yours"), the car units stop at the curb, and you ride right up to it (bikes and horses use the walkways). Clear
// it while you're still in the saddle and you were first in: +15 RP, a point of block trust, the car unit's word on the
// radio, a line in the watch log, and it counts toward the Bike Officer and Mounted Officer titles' review (career19.js).
// Loop: take a call, the city remembers, your career grows. Reads transport (S.ride, career19 titles), the promenade
// (world.js W.promenade) and the call; feeds RP, block trust, the radio and the watch log. Nothing per frame: one look
// when a call is announced (game.js announceCall asks MB.reach), one when it clears.
import { MB } from './mechb.js';
import { N } from './world.js';
let H = null;
const pc = () => window.__pc;
const RIDES = { bike: ['bike', 'Bike unit'], horse: ['mounted', 'Mounted unit'] };
// only calls that make sense out on a walkway, and never one whose text puts it inside a building or at a car
const FIT = /argument|fight|disturb|loud|noise|suspicious|lost|missing|child|juvenile|teen|theft|stole|pickpocket|purse|bag|wallet|found|bike|skate|vendor|panhandl|intoxicat|drunk|medical|fell|fall|injur|assist|welfare|trespass|vandal|graffiti|dog|animal|harass|elderly|confused|crowd|music|busk/i;
const NOT = /vehicle|car\b|cars\b|crash|collision|traffic|driv|park(ed|ing)|dui|tow|road|speed|motor|pursuit|hit and run|red light|stop sign|boat|water|fire|alarm|burglar|apartment|house|home|store|shop\b|bar\b|school|office|inside|room|hotel|motel|bank|church|garage|yard|kitchen|neighbor|door|warehouse|clinic|hospital|restaurant|diner|lobby|resist|officer|unit\b|your\b|you\b/i;
const shNow = () => (pc().MEM ? pc().MEM.shiftNo : 0);
function ride() { const p = pc(), P = p && p.P; if (!P || !P.inCar || P.boat) return null; const r = H.S.ride; return RIDES[r] ? r : null; }
// a free spot on the promenade's walkway, close enough to ride to
function spot(W, P) { const pr = W && W.promenade; if (!pr) return null; const d = Math.hypot(pr.x + 1 - P.x, pr.y + 4 - P.y); if (d < 6 || d > 48) return null;
  for (const [dx, dy] of [[0, 2], [1, 2], [0, 6], [1, 6], [0, 4], [1, 5]]) { const x = pr.x + dx, y = pr.y + dy; if (W.walkable(x, y) && !(W.blocked && W.blocked.has(y * N + x))) return [x + .5, y + .5, pr.name]; }
  return null; }
export function relocate(cc) {
  try { const p = pc(), S = H.S, r = ride(); if (!cc || !r || !p || !p.W || p.inside || /[?&]calm\b/.test(location.search) && !/[?&]reach\b/.test(location.search)) return;
    if (cc.prio === 1 || cc.pursuit || cc.ops || cc.deesc || cc.cons || cc.rep || cc.follow || cc.thread || cc.keeper || cc.tip || cc.reach || !FIT.test(cc.title || '') || NOT.test((cc.title || '') + ' ' + (cc.text || ''))) return;
    const R = (S.reach = S.reach || { n: 0 }), sh = shNow(); if (R.sh === sh || (!/[?&]reach\b/.test(location.search) && Math.random() > .4)) return;
    const s = spot(p.W, p.P); if (!s) return; R.sh = sh; Object.assign(cc, { x: s[0], y: s[1], where: s[2], kind: 'plaza', reach: r }); H.stat('reachOffer');
    setTimeout(() => { try { if (p.call === cc || p.curCall === cc) p.late.radio('Dispatch', 'That one\'s on ' + s[2] + '. Walk-only, cars can\'t get in. ' + RIDES[r][1] + ', it\'s yours.'); } catch (e) {} }, 2600);
  } catch (e) {} }
export function cleared(c) { if (!c || !c.reach) return; const r = c.reach, p = pc(), S = H.S, same = ride() === r; c.reach = null; if (!same) return;
  const R = (S.reach = S.reach || { n: 0 }); R.n++; H.stat('reachFirst'); try { p.blockTrust(1); } catch (e) {} H.saveS();
  const u = ['2-Charlie-4', '1-Adam-3', '2-Baker-14'][R.n % 3], cs = S.cs || 'Unit';
  const beat = (f, o) => { try { p.PACE.beat(f, o); } catch (e) { setTimeout(f, 3000); } };
  beat(() => { try { p.late.radio(u, r === 'horse' ? 'We\'re still at the curb on ' + c.where + '. ' + cs + ' and Judge had it before we found a gap in the bollards.' : 'Still parked at the bollards on ' + c.where + '. ' + cs + ' was in and done on the bike. Nice.'); } catch (e) {}
    H.award(15, 'first in where cars can\'t go'); try { p.WL.add('assist', 'First in on ' + c.where + ', ' + (r === 'horse' ? 'on Judge' : 'on the bike'), 'Walk-only. The cars waited at the curb.'); } catch (e) {} try { p.PREM.buzz('ok'); } catch (e) {} }, { after: 3, key: 'reachT', pay: true, any: true }); }
export function install(h) { H = h; MB.reach = relocate;
  const w = pc().WV && pc().WV(); if (w && w.on) w.on('call', (c) => { try { cleared(c); } catch (e) {} });
  return { relocate, cleared }; }

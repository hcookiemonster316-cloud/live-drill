// Names on things (journey rec 27): most benches, fountains and lampposts in Patrol City are anonymous; fifteen are not. Each
// district has three with a small brass plate: who gave it, for whom, and when, pulled from the city's own history
// and its groups (the River Rat Society's bench on the Riverwalk, the stationmasters' bench under the slow clock, the
// county trustees' bench on Gavel Green). You find them with Look closely: near one, the plate gets a mark like any
// other detail, and noticing it reads it in the caption. Each one you read goes in Names on Things in the Lore tab
// (with its district), its year pins on the timeline, and the plate on Gavel Green reads differently once the record
// says who really built the bench (cityhist.js). Reading pays a little (3 RP, the whole set 40), and a plate named for
// a group is one more thing their people bring up.
// Loop: drive the city -> the city remembers. Reads the world's props (W.props: the bench or fountain nearest each
// place) and the disputes' corrections (S.ever.place); feeds Look closely (lookclose.js MORE), the Lore tab, the
// timeline (truths.js passes pins()) and RP. Lazy: truths.js loads it. Each district's plates are matched to props
// once per world (cached); Look closely asks only while it is on.
import { MORE } from './lookclose.js';

// [id, district, the place it stands by, prop kind, the plate (the {r} part only once the record corrected it)]
export const PLATES = [
  ['clock', 0, 'Founders Plaza', 'bench', 'For the late shift. Given by the depot stationmasters, 1951.'],
  ['fdfount', 0, 'Founders Plaza', 'fountain', 'Founders Day, 1926. The first fountain in Port Meridian with cold water.'],
  ['biscuit', 0, 'Bayfront Dog Run', 'bench', 'For Biscuit, who outran the K9 unit twice. From the Downtown Business Association.'],
  ['kite', 1, 'Eastgate Pines', 'bench', 'Eastside Kite Day, 1988. Thirty kids, one kite, flown from this hill.'],
  ['grove', 1, 'Eastside Dog Park', 'bench', 'Sit where the grove was. From the Maple Court Tenants, 1975.'],
  ['parents', 1, 'The Donut Stop', 'bench', 'For the crossing guards, who get the first dozen. From the Eastside Parents\' Group.'],
  ['rats', 2, 'Riverwalk', 'bench', 'Given by the River Rat Society, 1979. Feet off the rail.'],
  ['fest', 2, 'Riverside Park', 'bench', 'River Fest, first year, 1961. Paid for in fish fry tickets by the River Market Old-Timers.'],
  ['keepers', 2, 'Port Meridian Light', 'bench', 'For the Teague keepers, who kept her lit from 1889. From the Riverwalk Merchants.'],
  ['spur', 3, 'North Spur Pines', 'bench', 'The spur crew, 1902. They laid the first rails by hand.'],
  ['local12', 3, 'Millworker Row', 'lamp', 'Lit by the Millworkers Union Hall, so the night shift could walk home.'],
  ['switch', 3, 'Railside Apartments', 'lamp', 'For the switchmen of the rail yard. From the Business Park Owners.'],
  ['trustees', 4, 'Gavel Green', 'bench', 'Given by Old Stone Church, 1952.', ' Built by four county trustees in nine days.'],
  ['court32', 4, 'Justice Plaza', 'fountain', 'The courthouse opened, 1932. From the Courthouse Bar.'],
  ['vets', 4, 'Veterans Memorial Park', 'bench', 'From the Magnolia Terrace Residents, for the ones who came home.']
];
const DN = ['Central', 'Eastside', 'Riverside', 'Industrial Park', 'Justice Row'];
export const textOf = (p, S) => p[4] + (p[5] && ((S.ever || {}).place || {})['4:Old Stone Church'] ? p[5] : ''); /* the bench dispute, settled: the plate got its second line */
const titleOf = (p) => 'On a ' + p[3] + ' at ' + p[2];

export function installPlaques(H) {
  const S = H.S, R = () => (S.plaq = S.plaq || {});
  // each plate on the bench or fountain nearest its place, matched once per world
  let wM = null, spots = [];
  function match(W) { if (W === wM) return spots; wM = W; spots = []; if (!W || !W.props || !W.lots) return spots; const used = new Set();
    for (const p of PLATES) { if (p[1] !== W.did) continue; const l = W.lots.find((x) => x.name === p[2] && x.door); if (!l) continue; let best = null, bd = 6; /* close to its place, or no plate at all */
      for (const o of W.props) { if (o.t !== p[3] || used.has(o)) continue; const d = Math.hypot(o.x - l.door[0], o.y - l.door[1]); if (d < bd) { bd = d; best = o; } }
      if (best) { used.add(best); spots.push({ p, x: best.x, y: best.y }); } }
    return spots; }
  function read(p) { const r = R(); if (r[p[0]] != null) return; r[p[0]] = ((S.stat || {}).shifts || 0); const n = Object.keys(r).length;
    if (H.stat) H.stat('plaque'); if (H.award) H.award(n === PLATES.length ? 40 : 3, n === PLATES.length ? 'every name on every thing' : 'a name on a thing'); if (H.saveS) H.saveS();
    if (n === PLATES.length && H.beat) H.beat(() => H.jot('🪧 All fifteen plates. You know who gave the city its benches.'), { after: 3, key: 'plaqAll' }); }
  MORE.push((P, near) => { const W = H.W && H.W(); if (!W || (globalThis.__pc && globalThis.__pc.inside)) return []; return match(W).filter((s) => near(s)).map((s) => ({ key: 'pl:' + s.p[0], x: s.x, y: s.y, kind: 'item', txt: 'A brass plate: "' + textOf(s.p, S) + '"', who: 'plaque', fn: () => read(s.p) })); });
  // the Lore tab, under the city's words
  const esc = (x) => String(x).replace(/[&<>"]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[m]);
  function html() { const r = R(), got = PLATES.filter((p) => r[p[0]] != null); if (!got.length) return '';
    return '<details class="jLore jFound plSec"><summary>Names on things · ' + got.length + '/' + PLATES.length + '</summary>' + got.map((p) => '<details class="jLore pl"><summary>' + esc(titleOf(p)) + '</summary><p>"' + esc(textOf(p, S)) + '" <small>' + esc(DN[p[1]]) + ', on a ' + p[3] + '</small></p></details>').join('') +
      '<p><small>' + (got.length < PLATES.length ? 'Some benches, fountains and lamps carry a plate. Look closely when you stand near one.' : 'Every plate in the city.') + '</small></p></details>'; }
  if (typeof document !== 'undefined' && typeof MutationObserver !== 'undefined') { const m = document.getElementById('modal'); if (m) new MutationObserver(() => { if (!m.querySelector('.lkTabs [data-j="lore"].on') || m.querySelector('.plSec')) return; const first = m.querySelector('.jSec'); if (!first) return; const h = html(); if (h) first.insertAdjacentHTML('beforebegin', h); }).observe(m, { childList: true, subtree: true }); }
  const pins = () => PLATES.filter((p) => R()[p[0]] != null && /\b(18|19|20)\d\d\b/.test(p[4])).map((p) => ({ id: 'plaque:' + p[0], title: titleOf(p), text: textOf(p, S), src: 'a plate on a ' + p[3] }));
  return { match, read, html, pins };
}

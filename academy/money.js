// Money has a direction in Port Meridian (journey rec 14). The founding lore says citrus, then rail, then "everything
// else" and stops; here the money moves, and the crews you push on decide which way. In each district one storefront
// tells you: while the district's crew is on the rise, outside money is buying and local money is leaving (a SOLD sign
// at the feed store, WE BUY GOLD at the pawn shop, a freight house closing); once you break or split the crew, local
// money comes back (the Co-op owns the feed store, the paper mill is a union shop again). A sign that changes makes a
// Gazette brief. Ray at Freedom Bail Bonds sees where cash meets the court: once you've seen two of the signs, ask him
// where the money is going and he names the crew posting cash bail this week, and that front's clock steps back one.
// Loop: the city remembers -> your career grows. Reads the crews' standing (factions.js, S.ever.fac) and the fronts
// (S.fronts); feeds the street signs and the full map (S.ever.place, act2.js MARKS), the Gazette (S.gzB), a lore page
// on the timeline, Ray's talk (convo.js THREADS) and a front's clock. Lazy (truths.js loads it); its check rides the
// truths' one-second tick and does work once a shift or when a crew's state changes.
import { MARKS } from './act2.js';
import { LORE } from './story.js';
import { THREADS } from './convo.js';
import { FACTIONS } from './factions.js';

const WHY = 'Which way the money runs', WHERE = ['the downtown strip', 'the Eastgate Motel', 'the waterfront', 'the rail yard', 'the courthouse steps']; // where Ray says the envelope comes from
// a district's crew, its storefront and the two signs: in = outside money buying while the crew rises; home = local
// money back once the crew breaks or splits. Each with the Gazette brief it makes
export const FLOW = {
  0: { fac: 'linings', in: ['Downtown Pawn & Loan', 'WE BUY GOLD', 'CASH TODAY', 'Downtown Pawn Buying More Gold', 'The counter on the strip says more families are selling jewelry than buying it. The shops beside it keep shorter hours.'],
    home: ['Spokes & Spares', 'NOW HIRING', 'TWO MECHANICS', 'Spokes & Spares Hires Two', 'With the strip quieter, the bike shop is staying open late again and has two jobs posted on its door.'] },
  1: { fac: 'backrow', in: ['Eastgate Motel', 'WEEKLY RATES', 'CASH ONLY', 'Eastgate Motel Goes Cash Only', 'Weekly rooms, no cards, no questions. Neighbors on Eastgate say the cars out front change every night.'],
    home: ['Sunrise Café', 'OPEN LATE', 'NEW HOURS', 'Sunrise Café Stays Open Late', 'The owner says the plaza is lit and full of shoppers again, so the grill stays on until ten.'] },
  2: { fac: 'kittredge', in: ['Riverside Feed & Seed', 'SOLD', 'KBP HOLDINGS', 'Feed Store Sold to Bay Partners', 'Kittredge Bay Partners bought the Riverside Feed & Seed, its fourth lot on the water this year. The owner would not say what they paid.'],
    home: ['Riverside Feed & Seed', 'CO-OP OWNED', 'SINCE 1931', 'Co-op Buys the Feed Store', 'The fishing co-op pooled its money and bought the Riverside Feed & Seed before a developer could. Captain Hal signed for it.'] },
  3: { fac: 'spool', in: ['Coastline Freight', 'CLOSING', 'LAST WEEK', 'Coastline Freight to Close', 'After its third copper theft this year, the freight house says the insurance costs more than the work brings in.'],
    home: ['Palmetto Paper Co.', 'UNION SHOP', 'NOW HIRING', 'Union Hall Fills the Paper Mill Floor', 'Sal Romano says the old Palmetto Paper floor is hiring through the union hall again, now that the yard is quiet.'] },
  4: { fac: 'graycoats', in: ['Courtside Lofts', 'PRE-LEASING', 'FROM $2,900', 'Courtside Lofts Pre-Leasing', 'The lofts beside the courthouse are pre-leasing at prices nobody on Magnolia Terrace can pay. The developer is a holding company with a post office box.'],
    home: ['Courtside Lofts', 'RENT CAPPED', 'TENANTS ASSN.', 'Courtside Tenants Win a Rent Cap', 'With witnesses showing up and cases holding, the tenants\' association took its landlord to court and won.'] } };

const PAGE = { id: 'money', title: 'Which Way the Money Runs', text: 'Port Meridian was oranges first: the groves paid for the depot, the depot paid for the rail spur, the rail spur paid for the paper mill. When the oranges stopped paying, the grid filled in. The mill closed in 1991 and the city has run on "everything else" since: the port, the courthouse, the stores. Money still has a direction here. Watch the storefronts: where a crew is rising, somebody from outside is buying and somebody local is selling. Where a crew breaks, the neighborhood buys itself back. Ray at the bail window says the same thing another way: watch who pays cash.' };

const gated = (arr, S) => { if (!arr) return; arr._S = S; if (arr._gated) return; arr._gated = 1; arr.filter = function (f, t) { const S0 = this._S || {}; return Array.prototype.filter.call(this, (x, i, a) => (!x.need || x.need(S0)) && f.call(t, x, i, a)); }; }; /* same gate as cityhist.js */

// where the money is going: rising or risen = in, broken or split = home, holding (or a crew you've never seen) = none
export function dirOf(S, d) { const F = FLOW[d]; if (!F) return null; const e = S.ever || {}, f = (e.fac || {})[F.fac], fr = (S.fronts || {})[d];
  if (!f && !(fr && (fr.n || 0) >= 1)) return null; const st = f ? f.st : 'rising'; return st === 'rising' || st === 'risen' ? 'in' : st === 'broken' || st === 'split' ? 'home' : null; }
// the crew Ray sees posting cash bail: the one furthest up, among the districts showing a sign
export function flush(S) { let best = null, bs = -9; for (const d in FLOW) { if (dirOf(S, +d) !== 'in') continue; const f = ((S.ever || {}).fac || {})[FLOW[d].fac] || { s: 0 }; const s = (f.s || 0) + (((S.fronts || {})[d] || {}).n || 0) * .1; if (s > bs) { bs = s; best = +d; } } return best; }

export function installMoney(H) {
  const S = H.S, R = () => (S.money = S.money || { sg: {}, seen: {} }), shifts = () => ((S.stat || {}).shifts || 0);
  const has = (S0) => Object.keys(((S0 || S).money || {}).seen || {}).length >= 2;
  if ((S.lore || {})['chr:money'] && !LORE.some((e) => e.id === PAGE.id)) LORE.push({ id: PAGE.id, title: PAGE.title, when: 'chr:money', text: PAGE.text });
  // Ray's question: his answer reads the week (a getter, so it's what he sees today)
  { const list = THREADS.ray; if (list) { gated(list, S); if (!list.some((x) => x.k === 'money')) list.push({ k: 'money', need: (S0) => has(S0) && !((S0.money || {}).ray),
    o: 'The storefronts keep changing hands. Where is the money going?',
    get a() { const d = flush(THREADS.ray._S || S) /* the save that's playing (the last install) */, F = d == null ? null : FACTIONS[FLOW[d].fac]; return F ? 'Watch who pays cash. This week it\'s ' + F.name + ': three bonds, all in twenties, all from the same envelope. Twenties that crisp slept somewhere. Start at ' + WHERE[d] + '.' : 'Nobody\'s paying cash this week. Cards, payment plans, a grandmother with a cashier\'s check. That\'s what a quiet city looks like from my window.'; },
    r: [['c:Who carries the envelope?', 'Never the same kid twice. But the envelope comes from the same place. You\'re the one with the badge.'], ['w:Thanks for trusting me with that.', 'I trust the court date. You show up to yours, I\'ll keep telling you things.'], ['f:Is any money in this town clean?', 'The quarters in my coffee can. Everything else, ask where it slept last night.']] }); } }
  function setSign(d, k) { const e = (S.ever = S.ever || {}); e.place = e.place || {}; const F = FLOW[d], r = R(), old = r.sg[d];
    if (old) { const ok = old.k ? old.at : null; if (ok && e.place[d + ':' + ok] && e.place[d + ':' + ok].why === WHY) { delete e.place[d + ':' + ok]; for (let i = MARKS.length - 1; i >= 0; i--) if (MARKS[i].q === 'ever:' + d + ':' + ok + ':' + old.sign) MARKS.splice(i, 1); } }
    if (!k) { delete r.sg[d]; return null; } const [at, sign, sub, h, body] = F[k], key = d + ':' + at; if (e.place[key] && e.place[key].why !== WHY) { r.sg[d] = { k, at: null }; return null; } /* a turning point's sign stays */
    e.place[key] = { sign, sub, col: k === 'in' ? '#fca5a5' : '#86efac', why: WHY }; MARKS.push({ q: 'ever:' + key + ':' + sign, ever: 1, px: 1, d, at, text: sign, sub, col: k === 'in' ? '#fca5a5' : '#86efac', ox: 0 }); r.sg[d] = { k, at, sign }; return [h, body]; }
  // a sign in the district you're in counts as seen; the second one points you to Ray
  function seen(r) { const W = H.W && H.W(); if (!W || !r.sg[W.did] || !r.sg[W.did].at || r.seen[W.did]) return 0; r.seen[W.did] = shifts(); if (Object.keys(r.seen).length === 2 && H.beat) H.beat(() => H.jot('💵 Two storefronts changed hands. Ray at Freedom Bail Bonds on Justice Row watches who pays cash.'), { after: 8, key: 'money' }); return 1; }
  let lastSig = '';
  function tick() { if (shifts() < 2) return; const r = R(); let ch = 0; ch += seen(r); /* a sign in the district you're in counts as seen */
    const sig = shifts() + '|' + Object.keys(FLOW).map((d) => dirOf(S, +d) || '-').join(''); if (sig === lastSig) { if (ch && H.saveS) H.saveS(); return; } lastSig = sig;
    for (const d in FLOW) { const k = dirOf(S, +d), was = r.sg[d] ? r.sg[d].k : null; if (k === was) continue; const gz = setSign(+d, k); ch++; if (gz && r.init) { const G = (S.gzB = S.gzB || []); G.push(gz); while (G.length > 3) G.shift(); } } /* the first look sets the signs quietly; a change after makes a brief */
    ch += seen(r); r.init = 1; if (ch && H.saveS) H.saveS(); }
  function after() { const r = R(); if (r.ray || (S.thDone || {})['ray:money'] == null) return; r.ray = shifts(); const d = flush(S); S.lore = S.lore || {}; S.lore['chr:money'] = 1; if (!LORE.some((e) => e.id === PAGE.id)) LORE.push({ id: PAGE.id, title: PAGE.title, when: 'chr:money', text: PAGE.text });
    let step = ''; if (d != null) { const f = (S.fronts || {})[d]; if (f && (f.n || 0) > 0) { f.n--; step = ' ' + FACTIONS[FLOW[d].fac].name + '\'s clock steps back one.'; } r.tip = d; }
    if (H.award) H.award(30, 'Ray\'s tip'); if (H.stat) H.stat('moneyTip'); if (H.buzz) H.buzz('ok'); if (H.beat) H.beat(() => H.jot('💵 You know which way the money runs.' + step + ' A page in your Lore tab.'), { after: 2, key: 'moneyTip' }); if (H.saveS) H.saveS(); }
  return { tick: () => { tick(); after(); }, dirOf: (d) => dirOf(S, d), flush: () => flush(S) };
}

// Stakes questions you play to find out (journey rec 44; Dungeon World's stakes questions per front). Each front asks
// two questions nobody has written the answer to (fronts.js STAKES, shown under the front on the case file's board as
// "Play to find out"), and the answer is set by what the player did across several systems: the front's own clock and
// its dooms, the crew's standing and state (factions.js), the district's trust, the allies (porchwatch.js), the crews'
// offers (crewcourt.js), the powers (powers.js) and the people the turning points moved (S.ever.who). The answers are
// written once a shift into S.stk, so the season finale (in the boot) shows THE STAKES without loading this module.
// Loop: the city remembers -> your career grows. Reads the fronts (S.fronts), the crews (S.ever.fac), trust, S.porch,
// S.hal, S.ccr, S.pow; feeds the finale and the case file's board. Lazy: truths.js loads it; one pass a shift.
import { FRONTS, STAKES } from './fronts.js';
const CREW = ['linings', 'backrow', 'kittredge', 'spool', 'graycoats'];
// each answer: [good, middle, bad] lines, and how the save picks one (2 good, 1 middle, 0 bad)
export const ANS = [
  [{ a: ['Yes. The pharmacy\'s lights stay on till midnight, and the clerks share photos of faces with each other now.', 'Most of them. Two closed at nine for good; the rest put a buzzer on the door.', 'No. The strip locks up at eight now, and the pharmacy is a phone store.'],
      pick: (x) => (x.doom(0) >= 2 || x.st(0) === 'risen' ? 0 : x.down(0) || x.tr(0) >= 65 ? 2 : 1) },
    { a: ['No. The kids who used to count out loud for Odessa Marlow work the registers she used to rob.', 'A few. The crew is smaller and older, and it stays off the strip in daylight.', 'Yes. A new crew drills behind the strip on Sundays, counting out loud.'],
      pick: (x) => (x.cc('linings') === 'slip' || x.st(0) === 'risen' ? 0 : x.down(0) ? 2 : 1) }],
  [{ a: ['Yes, and more of one. Porch lights, a phone tree, and people who know each other\'s cars.', 'Mostly. People still wave, but fewer of them sit out after dark.', 'Barely. Three houses for sale on one block, and nobody sits on a porch at night.'],
      pick: (x) => (x.porch === 'model' || (x.tr(1) >= 65 && x.porch !== 'bad') ? 2 : (x.porch === 'bad' && x.F.porchGone) || x.st(1) === 'risen' ? 0 : 1) },
    { a: ['No. The ring went down with Victor Lassiter, and the all-night garage is a tire shop.', 'In pieces. A couple of his drivers still work, for themselves, and badly.', 'Yes. Somebody else runs the all-night garage now, and the cars still go in.'],
      pick: (x) => ((x.who.lassiter && x.down(1)) ? 2 : x.st(1) === 'risen' || x.cc('backrow') === 'slip' ? 0 : 1) }],
  [{ a: ['Yes. Slip nine is still the co-op\'s, and so are the four beside it.', 'For now. Two captains sold; slip nine is still Hal\'s, on a year-to-year lease.', 'No. Slip nine has a heron on the piling now, and the bait shop is a coffee bar.'],
      pick: (x) => (x.doom(2) >= 1 || x.st(2) === 'risen' || x.hal === 3 ? 0 : x.down(2) || x.hal === 0 || x.hal === 2 ? 2 : 1) },
    { a: ['The people who fish it. The co-op\'s sign is on the marina gate, hand-painted and finished.', 'Nobody yet. The council tabled the rezoning, and both sides are waiting for spring.', 'Kittredge Bay Partners. The marina has a gate code, and the co-op isn\'t given it.'],
      pick: (x) => (x.st(2) === 'risen' || x.doom(2) >= 2 ? 0 : x.tr(2) >= 65 && x.ally('coop') >= 2 ? 2 : 1) }],
  [{ a: ['Yes. Every gate on the Industrial Park line came down on time all season.', 'Mostly. One gate stuck on manual for a week; a watchman stood there with a flag.', 'No. A gate failed at rush hour, and the railroad put flaggers at every crossing.'],
      pick: (x) => (x.doom(3) >= 1 ? 0 : x.st(3) === 'risen' ? 1 : x.down(3) || x.tr(3) >= 60 ? 2 : 1) },
    { a: ['Straight, some of them. Two Spool Men sort scrap at the yard now, with receipts.', 'Neither. They moved down the line to the next county and took the box truck.', 'Neither. They\'re still here, still waving from the box truck.'],
      pick: (x) => (x.st(3) === 'split' ? 2 : x.st(3) === 'broken' ? 1 : 0) }],
  [{ a: ['Yes. The Moreno witness testified, and two more came forward after her.', 'One did. The others asked to be excused, and the judge let them.', 'No. White lilies on three porches, and three witnesses asked to be excused.'],
      pick: (x) => (x.st(4) === 'risen' || x.doom(4) >= 2 ? 0 : x.down(4) || x.pow('def') >= 58 ? 2 : 1) },
    { a: ['Yes. People eat lunch on the courthouse lawn again, and nobody wears a gray coat.', 'At noon. After dark, people still cross the street from a gray coat.', 'No. The lunch carts moved to the other side of the courthouse.'],
      pick: (x) => (x.st(4) === 'risen' || x.cc('graycoats') === 'slip' ? 0 : x.down(4) && x.tr(4) >= 55 ? 2 : 1) }]];
export function answers(S) { const f = S.fronts || {}, fac = ((S.ever || {}).fac) || {}, x = { F: S.flags || {}, who: ((S.ever || {}).who) || {}, porch: (S.porch || {}).end || '', hal: S.hal ? S.hal.k : -1,
    st: (d) => (fac[CREW[d]] || {}).st || 'rising', down: (d) => /^(broken|split)$/.test((fac[CREW[d]] || {}).st || ''), doom: (d) => (f[d] || {}).doom || 0, tr: (d) => ((S.trust || {})[d] == null ? 50 : S.trust[d]),
    cc: (id) => ((S.ccr || {})[id] || {}).k || '', ally: (id) => (fac[id] || {}).s || 0, pow: (k) => { const v = ((S.pow || {}).v || {})[k]; return v == null ? 50 : v; } };
  const out = []; FRONTS.forEach((F, d) => { if (!f[d] || f[d].sh < 0) return; ANS[d].forEach((q, i) => { out.push([F.icon, STAKES[d][i], q.a[2 - q.pick(x)]]); }); }); return out; }
export function installStakes(H) { const S = H.S; let last = -1;
  function tick() { const n = ((S.stat || {}).shifts) || 0; if (n === last) return; last = n; const a = answers(S); if (JSON.stringify(a) !== JSON.stringify(S.stk || [])) { S.stk = a; if (H.saveS) H.saveS(); } }
  return { tick, answers: () => answers(S) }; }

// The archives as places you explore (journey rec 17) and 1987 as the city's original sin (rec 20).
// The County Records Annex on Justice Row gets rooms of its own instead of the generic records office: Ms. Ada's
// counter, the stacks, the microfilm desk, a locked county cabinet stenciled 1987, and down the back stairs the
// basement where boxes go to be forgotten. Four search spots, found the way every secret spot is found (walk up to
// it: the banner, the chime, the stamp book and the Secret Spots trophy count them); each leaves a page on the timeline.
// The basement box holds the complaint letters Riverside and Eastside sent city hall after the 1987 storm, every one
// stamped RECEIVED and never answered. That is why those two districts don't trust city hall: Grandma Ruth and Captain
// Hal say so when you ask, in their own words, and once the Ledger case is closed (epicdata.js ledger5: Walter Marsh
// kept the relief money from the mayor and built sixty-one houses with it) they say something different, and the
// Gazette runs it. The cabinet is a hook (cliff.js ax87): it is held for a case, and Ms. Ada opens it when the
// Ledger closes: Mayor Cobb's own memo asking for the fund.
// Loop: drive the city -> the city remembers. Reads the Ledger (S.side), the secret spots (S.found) and the hooks;
// feeds the interior plans (interiors.js BYNAME/PLANS/SECRETS), the timeline (story.js LORE), three people's talk
// (convo.js THREADS), the Gazette (S.gzB) and the hook ledger. Lazy (truths.js loads it); its check rides the truths'
// one-second tick; nothing per frame.
import { BYNAME, PLANS, SECRETS, STAFF } from './interiors.js';
import { LORE } from './story.js';
import { THREADS } from './convo.js';

const NAME = 'County Records Annex';
// the back rows are the basement (behind the partition, down the stairs at Z); one search spot a row, so a mirrored
// variant keeps each one on its own furniture
export const PLAN = { name: 'County Records Annex', floor: 'lino', floor2: 'wood', rug: '#3f3a33', wall: '#7b7363', blurb: 'Ms. Ada\'s counter, the stacks, the microfilm desk, a locked cabinet, and the stairs down to the basement.', plan: [
  '#1##1##6##3##1##1###',
  '#x.xx.xx...xx.x.xx.#',
  '#x.....*........x..#',
  '#xx.xx.xx.xxx..xx..#',
  '###.Z###############',
  '#[[[[[.[[[[[.[[[[[.#',
  '#........*.........#',
  '#[[[[[.[[[[[.kk.kk.#',
  '#............h*.h..#',
  '#ss*...............#',
  '#.cccc@cc.....P..".#',
  '#.......?..........#',
  '#########D##########'] };
export const SPOTS = [
  ['Where Boxes Go to Be Forgotten', 'Down the back stairs, a box marked COMPLAINTS 1987-88, never opened: letters from Riverside and Eastside about roofs the storm relief was supposed to pay for. Every one stamped RECEIVED. Not one answered.'],
  ['The Grove Company Plat Book', 'The Meridian Grove Company\'s plat book, 1911. Every lot in Central was a numbered row of orange trees once, in pencil.'],
  ['Reel 87-09', 'The microfilm reel for September 1987. The sign-out card has one name on it, forty times: D. Marsh.'],
  ['The Locked Cabinet, 1987', 'A gray county cabinet stenciled 1987, with a padlock newer than the cabinet. The tag says HOLD, PENDING CASE.']];
const PAGES = [
  { id: 'ax_letters', title: 'Received, 1987', text: 'A box of letters to city hall after the 1987 storm, from Riverside and Eastside: roofs gone, boats gone, a relief fund promised on the radio. Every letter was stamped RECEIVED. None was answered. The fund, two million dollars, was said to have vanished, and the city blamed its accountant. The people who wrote these letters stopped writing to city hall.' },
  { id: 'ax_plat', title: 'The Grove Company Plat, 1911', text: 'The Meridian Grove Company platted Central as orange groves: numbered rows, one lane for the packing wagons, a spur for the rail. The streets came later, on the rows.' },
  { id: 'ax_reel', title: 'Reel 87-09', text: 'September 1987 on microfilm: the storm, the relief fund announced by Mayor Harlan Cobb, and three weeks later the fund "unaccounted for." The sign-out card shows Della Marsh has read it forty times.' },
  { id: 'ax_cabinet', title: 'The Mayor\'s Memo, 1987', text: 'From the Annex\'s held cabinet, opened when the Ledger case closed: a memo on Mayor Harlan Cobb\'s letterhead asking the city accountant to move the relief fund "to the general account, for flexibility." Walter Marsh wrote one word in the margin, "No," and moved it somewhere else.' }];

const gated = (arr, S) => { if (!arr) return; arr._S = S; if (arr._gated) return; arr._gated = 1; arr.filter = function (f, t) { const S0 = this._S || {}; return Array.prototype.filter.call(this, (x, i, a) => (!x.need || x.need(S0)) && f.call(t, x, i, a)); }; }; /* same gate as cityhist.js */
const found = (S0, n) => Object.keys((S0 || {}).found || {}).some((k) => /^in:\d+:annex:/.test(k) && k.endsWith(':' + n));
const solved = (S0) => ((S0 || {}).side || {}).ledger5 >= 1; /* the Ledger's last part, done */

export function installAnnex(H) {
  const S = H.S, R = () => (S.annex = S.annex || {}), shifts = () => ((S.stat || {}).shifts || 0), HK = () => H.arcs && H.arcs.hooks, cur = (k) => (THREADS[k] && THREADS[k]._S) || S;
  BYNAME[NAME] = 'annex'; PLANS.annex = PLAN; SECRETS.annex = SPOTS;
  if (STAFF.records && !STAFF.annex) STAFF.annex = [STAFF.records[0], ['"Gloves for anything older than you are."', '"The basement is open to the public. Nobody believes me."', '"Microfilm reader two eats reels. Use one."']];
  const page = (p) => { if (!LORE.some((e) => e.id === p.id)) LORE.push({ id: p.id, title: p.title, when: 'chr:' + p.id, text: p.text }); S.lore = S.lore || {}; if (!S.lore['chr:' + p.id]) { S.lore['chr:' + p.id] = 1; return true; } return false; };
  PAGES.forEach((p) => { if ((S.lore || {})['chr:' + p.id] && !LORE.some((e) => e.id === p.id)) LORE.push({ id: p.id, title: p.title, when: 'chr:' + p.id, text: p.text }); }); /* pages already found stay */
  // Ruth and Hal: why their districts don't trust city hall (after the letters, or once you've been around); the answer
  // changes once the Ledger is closed
  const CH = {
    ruth: { o: 'Folks on the Eastside don\'t seem to trust city hall much.', pre: 'After the \'87 storm I took the calls at the sheriff\'s switchboard. City hall said there\'d be relief. Then they said the money was gone, and they blamed one quiet man. My roof got fixed by somebody who never sent a bill. City hall never even wrote back.',
      post: 'Now we know who fixed my roof. Walter Marsh, with the money city hall wanted. Thirty-some years we blamed the wrong man and trusted the wrong building. I went to a council meeting last week. First one since 1987. I took my notebook.',
      r: [['c:Did you ever write to them?', 'Twice. Both letters came back stamped RECEIVED. That\'s all. Received.'], ['w:I\'m sorry nobody answered.', 'You\'re asking, dear. That\'s more than they did.'], ['f:Maybe the letters got lost.', 'Two of them? From the same lady? No. They got put somewhere.']] },
    hal: { o: 'Why does Riverside keep its distance from city hall?', pre: 'Fifty-one boats lost in \'87. The mayor stood on the dock and promised relief. Then two million dollars "disappeared" and they hung it on the accountant. Somebody paid to put Mrs. Benoit\'s house up on stilts, and it wasn\'t the city. Riverside fixes its own.',
      post: 'So the stranger who put Mrs. Benoit\'s house on stilts was the city\'s own accountant, keeping the money away from the mayor. And city hall let him carry it. I\'ll go to one council meeting. One. I want to see their faces.',
      r: [['c:Did anybody at city hall answer?', 'A form letter. Same one to every boat. They spelled my name wrong.'], ['w:That should never have happened.', 'Lots of things shouldn\'t. The river doesn\'t care. City hall should have.'], ['f:City hall is different now.', 'Is it? Show me the letters they never answered, and then tell me.']] } };
  for (const id in CH) { const list = THREADS[id], c = CH[id]; if (!list) continue; gated(list, S); if (list.some((x) => x.k === 'cityhall')) continue;
    list.push({ k: 'cityhall', need: (S0) => found(S0, 0) || ((S0.stat || {}).shifts || 0) >= 4, o: c.o, get a() { return solved(cur(id)) ? c.post : c.pre; }, r: c.r }); }
  // Ms. Ada: the held cabinet, once you've found it; she opens it when the Ledger case closes
  { const list = THREADS.ada; if (list) { gated(list, S); if (!list.some((x) => x.k === 'cab87')) list.push({ k: 'cab87', need: (S0) => found(S0, 3) && !((S0.annex || {}).cab),
    o: 'What\'s in the locked cabinet stenciled 1987?', get a() { return solved(cur('ada')) ? 'The Ledger case is closed, so the hold is off. Here. One memo, the mayor\'s letterhead, asking the accountant to move the relief fund "for flexibility." Look at the margin. Walter Marsh wrote "No."' : 'A county hold. It opens when the case it belongs to is closed, and not one day before. Ask Della Marsh which case. Then finish it.'; },
    r: [['c:Who put the hold on it?', 'The county, in 1988. Somebody wanted it kept and nobody wanted it read.'], ['w:Thank you for keeping it safe.', 'Keeping things is my job. Reading them is yours.'], ['f:Can\'t you just open it?', 'I could. Then it\'s a box I opened. Held, it\'s evidence.']] }); } }
  function tick() { const r = R(); let ch = 0;
    SPOTS.forEach((sp, n) => { if (r['f' + n] || !found(S, n)) return; r['f' + n] = shifts(); ch++; if (n < 3 && page(PAGES[n]) && H.award) H.award(15, 'explore: the Annex'); /* the cabinet's page waits until it opens */ if (H.stat) H.stat('annexSpot');
      if (n === 3 && HK() && HK().open) { const q = HK().open('ax87'); if (q && H.beat) H.beat(() => H.jot('❓ ' + q), { after: 3, key: 'ax87' }); } });
    const asked = (S.thDone || {})['ada:cab87'] != null; if (asked && !solved(S) && !r.early) { r.early = 1; ch++; } /* asked too early: she said which case */
    if (asked && solved(S) && r.early && !r.reopen) { r.reopen = 1; delete S.thDone['ada:cab87']; ch++; } /* the case closed: the question comes back for her other answer */
    if (!r.cab && (S.thDone || {})['ada:cab87'] != null && solved(S) && (!r.early || r.reopen)) { r.cab = shifts(); ch++; page(PAGES[3]); if (HK() && HK().event) HK().event('annex:cab'); if (H.award) H.award(30, 'the held cabinet'); if (H.stat) H.stat('annexCab'); if (H.buzz) H.buzz('ok'); if (H.beat) H.beat(() => { const note = () => H.jot('🗄 The 1987 cabinet is open. A page in your Lore tab.'); if (globalThis.__pcScene) globalThis.__pcScene('sig:memo87', note); else note(); }, { after: 2, key: 'axcab' }); }
    if (!r.gz && solved(S)) { r.gz = shifts(); ch++; const G = (S.gzB = S.gzB || []); G.push(['Riverside and Eastside Come to the Council', 'For the first time since 1987, residents of Riverside and Eastside filled the council chamber, holding letters city hall stamped RECEIVED and never answered.']); while (G.length > 3) G.shift(); }
    if (ch && H.saveS) H.saveS(); }
  return { tick };
}

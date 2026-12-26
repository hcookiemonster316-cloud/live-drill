// Places have two names (journey rec 23). Locals rarely use the official name: the bus signs say Founders Plaza and
// everybody says "meet you at the Clock". Fifteen places, three a district, each with the word a regular uses for it,
// the regular who says it and why it's called that. Dispatch never uses them; the people on your beat do. You hear a
// word two ways: a regular uses it when you ask them about their corner (a talk topic, convo.js THREADS), or a caller
// on a call at that place waves you over with it (dispatch said the official name, so you work it out). Every word
// lands in "The city's words" in the journal's Lore tab, and the ones with a year pin on the timeline. Knowing the
// word pays where it matters: a caller who says the local name and hears that you know it gives you a block's trust
// (once a shift), so knowing the city's words is part of knowing the city.
// Loop: take a call -> the city remembers. Reads the regulars' talk (S.thDone) and calls (MB.gen and MB.ptSug,
// mechb.js, with the call's place, c.where); feeds the call's lines, block trust, RP, the Lore tab and the timeline
// (truths.js passes pins()). Lazy: truths.js loads it; its check rides the truths' one-second tick and only reads
// a dozen keys; the glossary is drawn only when the Lore tab opens.
import { THREADS } from './convo.js';
import { MB } from './mechb.js';

// [district, the official name (a lot, as dispatch says it), the word, who says it, the glossary line, the caller's
// line, the regular's topic {o, a, r}]
export const WORDS = [
  [0, 'Founders Plaza', 'the Clock', 'hollis', 'The depot clock stands over it, and it runs five minutes slow. Everybody meets "at the Clock."', '(waving you over) Here. Under the Clock.',
    { o: 'Where do people around here meet up?', a: 'Under the Clock. "Meet you at the Clock." Founders Plaza is for the bus signs.',
      r: [['c:Which clock?', 'The depot clock. It runs five minutes slow, so everybody who meets there is a little late.'], ['w:I\'ll meet you there for a game sometime.', 'Bring your own clock. I play fast.'], ['f:Is it ever right?', 'A slow one? Never. That\'s the charm.']] }],
  [0, 'Downtown Transit Center', 'the Barn', 'walt', 'The streetcars were kept there until 1959. Bus drivers never stopped calling it the Barn.', '(waving from the curb) Over here. Side door of the Barn.',
    { o: 'Where does Route 9 end its night?', a: 'Back at the Barn. Last bus in at one, lights off by two. The sign says Transit Center. Nobody who drives says that.',
      r: [['c:Why the Barn?', 'Streetcars slept there till 1959. The rails are still under the bus lanes.'], ['w:Long night for you, then.', 'Long night, good seat. I get the whole city in one loop.'], ['f:Do the buses get hay?', 'Diesel. Tastes worse.']] }],
  [0, 'Bayfront Tower', 'the Pencil', 'marcus', 'Tall, thin and sharp on top. Bike messengers named it, and the lawyers inside write for a living.', '(pointing up the street) Here. Round the back of the Pencil.',
    { o: 'What\'s the fastest way across downtown on a bike?', a: 'Down Bay, cut behind the Pencil, out by the pier. Dispatch says Bayfront Tower. Messengers say the Pencil.',
      r: [['c:Why the Pencil?', 'Look at it. Tall, skinny, sharp on top. And everybody in it writes things down for money.'], ['w:Ride safe back there.', 'I ride safe. It\'s the delivery vans that don\'t.'], ['f:Is there an eraser building?', 'The courthouse. Ask anybody who lost a case.']] }],
  [1, 'Eastside Plaza', 'the Packing House', 'bea', 'Oranges were packed in that building until the 1974 highway cut the groves. The plaza kept the roof.', '(waving from the lot) Back here. By the Packing House doors.',
    { o: 'Where does everybody go on a Saturday out here?', a: 'The Packing House, mija. The plaza. My mother packed oranges in that building before it had a parking lot.',
      r: [['c:It was a packing house?', 'Crates to the ceiling. When the highway cut the groves in 1974, the oranges stopped coming. The roof stayed.'], ['w:Your mother worked hard.', 'She did. She would laugh at people paying to park where she ate lunch.'], ['f:Do they still pack anything?', 'Shopping bags. Same doors, different fruit.']] }],
  [1, 'Old Grove Farm', 'the Last Grove', 'sunny', 'The only grove the 1974 highway left standing. Every other one between here and the river is pavement.', '(waving from the rows) Back here. In the Last Grove.',
    { o: 'How old are these trees?', a: 'Older than the road. People call this the Last Grove. Every other one between here and the river is pavement now.',
      r: [['c:What happened to the others?', 'The highway, in 1974. My grandfather sold half to keep the other half. This is the half.'], ['w:I\'m glad it\'s still here.', 'Come back in March. You\'ll smell the blossoms from the motel.'], ['f:Do the trees know they\'re the last?', 'They act like it. Best fruit in the county, every winter.']] }],
  [1, 'Maple Court', 'Porch Row', 'lewis', 'Somebody sits out on every porch, every afternoon. The mail carriers named it.', '(from a porch step) Up here. On Porch Row.',
    { o: 'Which street did you like best on your route?', a: 'Porch Row. Maple Court, on the map. Somebody on every porch, every afternoon. I never had to leave a slip.',
      r: [['c:Why is everybody out on the porch?', 'No air in those houses when they went up. You sat out or you cooked. The habit stayed after the air came.'], ['w:Sounds like a good street to walk.', 'Best on the route. Ruth had lemonade waiting by July.'], ['f:Did the dogs like you?', 'On Porch Row the dogs had porches too.']] }],
  [2, 'Riverwalk', 'the Bend', 'cora', 'The river turns there. Port Meridian was founded in 1887 at the bend, so the name came first.', '(waving from the rail) Here. Down at the Bend.',
    { o: 'Where\'s the best spot on the river to sell ice cream?', a: 'The Bend. Where the Riverwalk turns. People walking the river stop there to look back, and that\'s when they\'re hungry.',
      r: [['c:Why do they call it the Bend?', 'The river turns there. Port Meridian was founded in 1887 at the bend, so the name came first.'], ['w:I\'ll stop by on my break.', 'Pistachio on Thursdays. I\'ll know if you get vanilla.'], ['f:Does the river buy ice cream?', 'The river takes it. Ask the kid who dropped his cone off the rail.']] }],
  [2, 'Willow Street', 'Paddle Street', 'pearl', 'In 2004 the water came up so high the mail came down it in a canoe. The old folks have called it Paddle Street since.', '(waving from a porch) Here. Paddle Street, this side.',
    { o: 'Has Willow Street always been this quiet?', a: 'Quiet now. In 2004 we called it Paddle Street, and we still do. The mailman came down it in a canoe.',
      r: [['c:The mail came by canoe?', 'Eli\'s canoe. I tipped the mailman a dollar out the window. He saluted.'], ['w:I\'m glad you came through it.', 'I\'ve come through four of them. That one was the wettest.'], ['f:Did the mail arrive dry?', 'Drier than I was.']] }],
  [2, 'Riverside Marina', 'the Basin', 'hal', 'The paper mill\'s log barges turned around in it before there were slips.', '(waving from the dock) Down here. In the Basin.',
    { o: 'Who really runs the marina?', a: 'Nobody runs the Basin. You keep the log and stay out of the river\'s way. Riverside Marina is for the sign.',
      r: [['c:Why the Basin?', 'Before the slips it was a turning basin. The mill\'s log barges swung around in it.'], ['w:The river\'s lucky to have you.', 'The river doesn\'t do lucky. It does tides.'], ['f:Does the river read the sign?', 'Once, in 2004. It read the whole sign and took it with it.']] }],
  [3, 'Sunrise Bottling', 'the Ice House', 'hector', 'Before it bottled soda it made ice for the citrus rail cars, packed in at each end.', '(waving from the dock door) Back here. Behind the Ice House.',
    { o: 'What did you weld, back when?', a: 'Ammonia lines at the Ice House. Sunrise Bottling now. Back then it made ice for the citrus cars.',
      r: [['c:Ice for oranges?', 'Rail cars had no cold of their own. You packed ice in each end and ran for the coast.'], ['w:That sounds like hard work.', 'Cold work. I never sweated a summer till I retired.'], ['f:Is there still ice in there?', 'Only in the soda. And in the foreman, they tell me.']] }],
  [3, 'Gulf Packaging', 'the Heller building', 'gerald', 'Heller made orange crates there until the oranges stopped paying. The name is still cut in the brick over the dock.', '(waving from the loading bay) Here. The Heller building, dock end.',
    { o: 'Which warehouse out here is the busiest?', a: 'The Heller building. Gulf Packaging, on the sign. Anybody who drove a forklift here before the sign still says Heller.',
      r: [['c:Who was Heller?', 'Made orange crates. When the oranges stopped paying, Heller stopped too. The name is cut in the brick over the dock.'], ['w:I\'ll remember that.', 'Carrasco will check. She checks everybody.'], ['f:Does Gulf Packaging mind?', 'They answer the phone "Heller" half the time.']] }],
  [3, 'Big Rig Truck Stop', 'Mile Zero', 'dee', 'The highway starts counting in its lot. The first mile marker went in with the highway in 1974, behind the scale.', '(waving from between two rigs) Over here. Mile Zero, by the scale.',
    { o: 'Where do the long-haul drivers stop for the night?', a: 'Mile Zero. The truck stop. The highway starts counting in its driveway, so that\'s what goes on the log.',
      r: [['c:The highway starts there?', 'Since 1974. The first mile marker is in their lot, behind the scale. Somebody painted it gold.'], ['w:Safe miles out there.', 'Safe miles. I\'ll take that.'], ['f:Does anybody make it to Mile One?', 'Everybody. Coming back is the hard part.']] }],
  [4, 'Gavel Green', 'the Jury Lawn', 'greer', 'Jurors waited out the August recesses under its oaks, back when the 1932 courthouse had no air.', '(waving from under the oaks) Here. On the Jury Lawn.',
    { o: 'Where do you eat lunch on trial days?', a: 'The Jury Lawn. Gavel Green, officially. Jurors ate under those oaks before the courthouse had air, and they still do.',
      r: [['c:The courthouse had no air?', 'Built in 1932, cooled in the sixties. Until then the jury waited out August on the lawn.'], ['w:Sounds peaceful.', 'Peaceful until the verdict. Then everybody eats fast.'], ['f:Do the oaks ever vote?', 'They abstain. Very professional.']] }],
  [4, 'County Administration', 'the Icebox', 'alvarez', 'The first building in the county with air conditioning. In August the judges held chambers there.', '(waving from the steps) Here. Out front of the Icebox.',
    { o: 'Where did the judges go when court let out?', a: 'The Icebox. County Administration, to you. The first building in the county with air, so in August we held chambers there.',
      r: [['c:Judges moved buildings for the cold?', 'Judges, clerks, a defendant or two. Nobody argues well at ninety-five degrees.'], ['w:You must have stories from there.', 'Good ones I can\'t tell. Ask me about the ones I can, some evening.'], ['f:Is it still cold?', 'Colder. Nobody ever learned to turn it down.']] }],
  [4, 'Clerk of Court', 'the Vault', 'nico', 'It was a bank. The vault door is still in the back hall, and the clerk\'s oldest files are kept behind it.', '(waving from the door) Here. By the Vault.',
    { o: 'Where do the lawyers come from before their coffee?', a: 'The Vault. The Clerk of Court. It was a bank, and the vault door is still in the back hall.',
      r: [['c:What\'s in the vault now?', 'The clerk\'s oldest files. Paper kept like money.'], ['w:I\'ll stop in for a coffee after.', 'Double shot. Everybody leaving the Vault needs one.'], ['f:Is there still money in it?', 'Filing fees. Counted twice.']] }]
];
const NAME = { hollis: 'Hollis', walt: 'Walt', marcus: 'Marcus', bea: 'Tía Bea', sunny: 'Sunny', lewis: 'Mr. Lewis', cora: 'Cora', pearl: 'Miss Pearl', hal: 'Captain Hal', hector: 'Hector', gerald: 'Gerald', dee: 'Trucker Dee', greer: 'Mrs. Greer', alvarez: 'Judge Alvarez', nico: 'Nico' };
const DN = ['Central', 'Eastside', 'Riverside', 'Industrial Park', 'Justice Row'];
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
export const titleOf = (w) => cap(w[2]) + ' (' + w[1] + ')'; /* the glossary entry's heading; the timeline opens it by this */
const keyOf = (w) => w[3];

export function installNicknames(H) {
  const S = H.S, R = () => (S.nick = S.nick || { w: {} }), shNo = () => { const P = typeof window !== 'undefined' && window.__pc; return P && P.MEM ? P.MEM.shiftNo : ((S.stat || {}).shifts || 0); };
  // the regulars' topics: second on their list, so a regular you meet early says it early
  WORDS.forEach((w) => { const list = THREADS[w[3]]; if (!list || list.some((x) => x.k === 'nick')) return; list.splice(Math.min(1, list.length), 0, Object.assign({ k: 'nick' }, w[6])); });
  function land(w, by) { const r = R(), k = keyOf(w); if (r.w[k]) return false; r.w[k] = { sh: shNo(), by }; const n = Object.keys(r.w).length;
    if (H.stat) H.stat('nickWord'); if (H.award) H.award(n === WORDS.length ? 50 : 5, n === WORDS.length ? 'every one of the city\'s words' : 'a word the city uses'); if (H.saveS) H.saveS();
    const line = n === WORDS.length ? '📖 All fifteen of the city\'s words. You talk like you\'re from here.' : '📖 The city\'s words: "' + w[2] + '" is ' + w[1] + '. In your Lore tab.';
    if (H.beat) H.beat(() => H.jot(line), { after: 3, key: 'nick' + k }); else if (H.jot) H.jot(line); return true; }
  function tick() { const D = S.thDone || {}; for (const w of WORDS) if (D[w[3] + ':nick'] != null && !R().w[keyOf(w)]) land(w, NAME[w[3]]); }
  // a call at one of the places: the caller says the word (dispatch said the official name)
  function onCall(c, lines, cid) { if (!c || !cid || !Array.isArray(lines) || c.nickDone || c.pursuit) return; const W = H.W && H.W(); if (!W || W.did == null) return;
    const w = WORDS.find((x) => x[0] === W.did && x[1] === c.where); if (!w) return; const i = lines.findIndex((l) => Array.isArray(l) && l[0] === cid && typeof l[1] === 'string'); if (i < 0) return;
    c.nickDone = 1; const r = R(), known = !!r.w[keyOf(w)], word = w[2];
    const add = known ? [[cid, w[5]], ['@you', cap(word) + '. I know it. On my way to you.'], ['fx', () => { if (r.pay === shNo()) return []; r.pay = shNo(); try { window.__pc.blockTrust(1); } catch (e) {} if (H.award) H.award(5, 'knew the local name'); if (H.stat) H.stat('nickKnew'); if (H.buzz) H.buzz('ok'); if (H.saveS) H.saveS();
        return [[cid, '(the shoulders come down a little) Right. You know it.']]; }]]
      : [[cid, w[5]], ['fx', () => { land(w, 'a caller'); return [['@think', '(' + cap(word) + '? Dispatch said ' + w[1] + '. Same place, then.)']]; }]];
    lines.splice(i, 0, ...add); }
  MB.nick = onCall;
  // the Lore tab: "The city's words", above the first group of pages
  function html(esc) { const r = R(), got = WORDS.filter((w) => r.w[keyOf(w)]); if (!got.length) return '';
    const left = DN.map((n, d) => [n, WORDS.filter((w) => w[0] === d && !r.w[keyOf(w)]).length]).filter((x) => x[1]);
    return '<details class="jLore jFound nkSec"><summary>The city\'s words · ' + got.length + '/' + WORDS.length + '</summary>' + got.map((w) => { const g = r.w[keyOf(w)];
      return '<details class="jLore nk"><summary>' + esc(titleOf(w)) + '</summary><p>' + esc(w[4]) + ' <small>' + esc(DN[w[0]]) + ' · heard from ' + esc(g.by || NAME[w[3]]) + '</small></p></details>'; }).join('') +
      '<p><small>' + (left.length ? 'Still to hear: ' + left.map(([n, k]) => esc(n) + ' ' + k).join(' · ') + '. Dispatch never says them; the people who live there do.' : 'Every word. You talk like you\'re from here.') + '</small></p></details>'; }
  const esc = (x) => String(x).replace(/[&<>"]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[m]);
  if (typeof document !== 'undefined' && typeof MutationObserver !== 'undefined') { const m = document.getElementById('modal'); if (m) new MutationObserver(() => { if (!m.querySelector('.lkTabs [data-j="lore"].on') || m.querySelector('.nkSec')) return; const first = m.querySelector('.jSec'); if (!first) return; const h = html(esc); if (!h) return; first.insertAdjacentHTML('beforebegin', h); if (H.stat) H.stat('nickRead'); }).observe(m, { childList: true, subtree: true }); }
  // the timeline: a word whose story has a year pins there
  const pins = () => WORDS.filter((w) => R().w[keyOf(w)] && /\b(18|19|20)\d\d\b/.test(w[4])).map((w) => ({ id: 'nick:' + keyOf(w), title: titleOf(w), text: w[4], src: 'the city\'s words' }));
  return { tick, html, pins, land: (k) => { const w = WORDS.find((x) => x[3] === k); return w ? land(w, NAME[k]) : false; }, onCall };
}

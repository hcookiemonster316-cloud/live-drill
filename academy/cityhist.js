// The academy has a history of its own (journey rec 12): the back hall at Patrol HQ has a class photo for every year,
// and a cadet who stops to look finds Walsh with hair, Castillo at twenty-two in the front row, and, in The Gray Sedan,
// one face in the class of 2003 scratched out. Nobody explains it; the main story does, later, in Castillo's own
// words (story.js reads hallPhoto), and the hook ledger keeps the question open until then (cliff.js 'hall').
// Loop: drive the city -> the city remembers. Reads the shift count and the tale; feeds a cue at Patrol HQ, the hook
// ledger, the main story's last chapter and the case file's pieces. Lazy: truths.js loads it; its check rides the
// truths' one-second tick (one cue, once).
import { TALE } from './tale.js';
import { MARKS } from './act2.js';
import { LORE } from './story.js';
import { THREADS } from './convo.js';

export const HALL = (sedan) => [
  ['narr', 'The back hall at Patrol HQ: a class photo for every year since the academy opened, in the same brown frames. Most cadets walk past them on the way to the lot.'],
  ['narr', 'Class of 2002. Second row, a young officer with a full head of hair and the exact frown Walsh still wears.'],
  ['narr', 'Class of 2003. Front row, hat square, chin up: Dana Castillo, twenty-three years younger.'],
  sedan ? ['narr', 'Third row of the same photo, one face is scratched out. Carefully, with something sharp. The print was never replaced.'] : ['narr', 'Somebody keeps the glass on every frame clean. Not a fingerprint on any of them.'],
  sedan ? ['@think', 'Nobody scratches a face out of a photo by accident.'] : ['@think', 'Twenty years from now, somebody will walk past yours.']];

// official history and street history disagree (rec 10): three plaques and the old-timer who says it didn't happen that
// way. Read the plaque and know the person, and the question opens (a hook: they tell you their side when you meet);
// the Records Annex on Justice Row keeps the paper that settles it. Sometimes the street is right and the plaque gets a
// correction you can see on the street; sometimes the plaque was right all along.
// id, the plaque (a note's lore id), who disputes it, the record that settles it, and what changes (null: the plaque stood)
export const DISPUTES = [
  { id: 'rat', note: 's_rat3', who: 'hal', d: 2, at: 'Cypress Hammock', title: 'The oldest dock', record: [['narr', 'The Records Annex keeps the old harbor books in a gray cabinet nobody has opened since the storm. 1931, page 40, in fountain pen:'], ['narr', '"Pilings driven at the river bend for the Teague ferry landing. Twelve, cypress." The trail marker\'s 1958 is the year the county bolted the marker on.'], ['@think', 'Hal\'s father tied up to those pilings. Hal was right.']], sign: ['TRAIL MARKER', 'PILINGS 1931'] },
  { id: 'bench', note: 's_wag3', who: 'hattie', d: 4, at: 'Old Stone Church', title: 'The bench on Gavel Green', record: [['narr', 'The county woodshop ledger for 1952, a carbon copy, the ink gone brown:'], ['narr', '"One bench, oak, for Gavel Green, at the request of Old Stone Church. Built by trustees, county jail woodshop. Four men, nine days."'], ['@think', 'The church gave it. The trustees built it. Both true, and only one of them got a plaque.']], sign: ['GAVEL GREEN', 'TRUSTEES BUILT'] },
  { id: 'clock', note: 'founding', who: 'delgado', d: 0, at: 'Downtown Transit Center', title: 'The depot clock', record: [['narr', 'The city electrician\'s work orders for 1951 are in one thin folder. The one you want is typed:'], ['narr', '"Set depot clock five minutes slow at the stationmaster\'s request, so the last train waits for the late shift. Do not correct."'], ['@think', 'The plaque was right. Some stories are true exactly the way the city tells them.']], sign: null }];

// the founders' families are still here (recs 11 and 25): three stones by the Old Grove gate (Pruitt, Teague, Ortega), and the people they belong to answer
// when you bring them up (a talk thread that only opens once you've read the stones)
export const STONES = { id: 'grave_old', title: 'Three Stones by the Gate', when: 'visit:Old Grove', text: 'Stones by the Old Grove gate, a few rows apart. "Amos Pruitt, 1878 to 1950. He kept the department\'s stable, 1911 to 1934. He kept Judge." And older, the letters worn soft: "Elias Teague, 1851 to 1921. First keeper of the Port Meridian Light. He kept the lamp lit." Nearer the road, newer: "Teodoro Ortega, 1931 to 1999. He knew every tree on Maple Court." Somebody leaves birdseed on the first stone, a brass lamp wick on the second, and an orange on the third.' };
export const KIN = {
  pruitt: { k: 'stone', o: 'I saw your grandfather\'s stone in Old Grove. "He kept Judge."', a: 'Amos. He shoveled that horse\'s stall for twenty-three years and never once rode him. Said a horse like Judge wasn\'t for riding. He was for standing next to.',
    r: [['w:You still leave him birdseed.', 'He fed every pigeon on the depot roof. Somebody has to keep it up. The birds don\'t know he\'s gone and I don\'t tell them.'], ['c:Did he ever see Judge stop that wagon?', 'He was twelve, holding the reins of another horse across the street. Told it the same way for sixty years. The wagon got smaller every time and Judge got bigger.'], ['s:Twenty-three years is a long time in one job.', 'Runs in the family. So does standing still when it counts.']] },
  rosa: { k: 'stone', o: 'There\'s an Ortega stone at Old Grove. Teodoro.', a: 'My husband\'s father. He picked oranges on Maple Court till 1974, then he drove a truck on the highway they put through the grove. He used to say they paid him twice for the same trees.',
    r: [['w:You still take him an orange.', 'Every Sunday after church. He liked them cold, straight from the box.'], ['c:Did he mind the highway?', 'He minded that nobody asked. He drove on it thirty years anyway. A man has to eat.'], ['s:He\'s why you know everybody on Maple Court.', 'He knew every tree. I just know who planted what in the lots where the trees were.']] },
  roz: { k: 'stone', o: 'I found Elias Teague\'s stone at Old Grove. First keeper.', a: 'My great-great-grandfather. He lit her the first night in 1889 and his whole family climbed those stairs for a hundred years after. The wick on his stone is from her old lamp. I take him a new one every spring.',
    r: [['w:Then you\'re keeping his promise.', 'Somebody has to. The council would rather keep the point. ...Thank you for going out there.'], ['c:What was he like?', 'Stubborn. Wrote down every boat that passed in a log nobody asked him to keep. I still have it. Same handwriting as mine, near enough.'], ['s:A hundred years is a long line.', 'Longest in the city, near as I can tell. Ask the harbor book at the Records Annex if you don\'t believe me.']] } };
// history you can ask about (rec 18): the city's oldest regulars answer "the old days" from their own lives, and what
// they tell you becomes a page with their name on it (and a pin on the timeline when it has a year)
export const OLD = {
  ruth: { th: { k: 'olddays', o: 'What was Maple Court like before the highway?', a: 'Orange trees, all of it, right up to the porch. You could smell the blossoms from the bus. Then 1974, and the surveyors came with their little flags, and by Christmas half the grove was a parking lot.',
    r: [['w:You stayed through all of it.', 'Where would I go? The porch didn\'t move. The view did.'], ['c:Did anybody fight it?', 'My husband went to every meeting with a petition. Forty names. The highway had more.'], ['s:That\'s a lot of change for one street.', 'Change is fine, dear. It\'s nobody asking that sticks.']] },
    page: { id: 'old_ruth', title: 'Grandma Ruth, on Maple Court', text: 'Grandma Ruth, on her porch: "Orange trees right up to the porch. You could smell the blossoms from the bus. Then 1974, the surveyors with their little flags, and by Christmas half the grove was a parking lot. My husband took a petition to every meeting. Forty names. The highway had more."' } },
  hal: { th: { k: 'olddays', o: 'What was the river like before the bridge?', a: 'You crossed on the Teague ferry or you didn\'t cross. My father ran the night trips for old man Teague when he was sixteen. Ten cents, and you held the lantern yourself.',
    r: [['c:What happened to the ferry?', 'The bridge happened. Last trip, the whole town rode it for free and cried like it was a funeral. Then they drove home over the bridge.'], ['w:Your father must have known everybody.', 'Everybody who couldn\'t swim, which was most of them.'], ['f:Held the lantern yourself?', 'Union rules. Teague\'s rules, anyway. He said a man who holds his own light watches where he steps.']] },
    page: { id: 'old_hal', title: 'Captain Hal, on the Ferry', text: 'Captain Hal, from the marina: "Before the bridge you crossed on the Teague ferry or you didn\'t cross. My father ran the night trips at sixteen. Ten cents, and you held the lantern yourself. The last trip, the whole town rode for free and cried like it was a funeral. Then they drove home over the bridge."' } } };

const gated = (arr, S) => { if (!arr) return; arr._S = S; if (arr._gated) return; arr._gated = 1; arr.filter = function (f, t) { const S0 = this._S || {}; return Array.prototype.filter.call(this, (x, i, a) => (!x.need || x.need(S0)) && f.call(t, x, i, a)); }; }; /* a thread with need(S) only shows once it's true (game.js filters these lists) */

export function installCityHist(H, rec) {
  const S = H.S, R = () => { const r = rec(); return (r.ch = r.ch || {}); }, shifts = () => (S.stat || {}).shifts || 0;
  const sedan = () => (TALE || 'sedan') === 'sedan';
  if (!LORE.some((e) => e.id === STONES.id)) LORE.push(Object.assign({}, STONES));
  for (const id in OLD) { const list = THREADS[id]; if (list && !list.some((x) => x.k === 'olddays')) list.push(Object.assign({}, OLD[id].th)); }
  const oldPages = () => { const D = S.thDone || {}; for (const id in OLD) { const p = OLD[id].page; if (D[id + ':olddays'] == null) continue; if (!LORE.some((e) => e.id === p.id)) LORE.push({ id: p.id, title: p.title, when: 'chr:' + p.id, text: p.text }); S.lore = S.lore || {}; if (!S.lore['chr:' + p.id]) { S.lore['chr:' + p.id] = 1; if (H.stat) H.stat('oldDays'); if (H.saveS) H.saveS(); } } };
  for (const id in KIN) { const list = THREADS[id]; if (!list) continue; gated(list, S); if (!list.some((x) => x.k === KIN[id].k)) list.push(Object.assign({ need: (S0) => !!(S0.lore || {})[STONES.id] }, KIN[id])); }
  function play() { const SC = (globalThis.__pc || {}).SC, set = SC && SC.XS && SC.XS.PAINT.hall ? { kind: 'hall', at: sedan() ? 'HQ Hall 2003' : 'HQ Hall', who: null, extra: [] } : null;
    H.dialogue(HALL(sedan()), () => { const r = R(); r.hall = shifts(); S.flags = S.flags || {}; S.flags.hallPhoto = Date.now(); if (H.award) H.award(15, 'the class photos'); if (H.stat) H.stat('hallPhoto'); if (H.buzz) H.buzz('ok');
      const HK = H.arcs && H.arcs.hooks; const q = sedan() && HK && HK.open ? HK.open('hall') : null; if (q && H.beat) H.beat(() => H.jot('❓ ' + q), { after: 3, key: 'hallQ' }); if (H.saveS) H.saveS(); }, { kicker: 'PATROL HQ · THE BACK HALL', ts: { kind: 'look', place: 'Patrol HQ', mood: 'quiet', cast: {} }, set }); }
  // ---------- the disputes: open one a shift; the record waits at the Records Annex ----------
  const HK = () => H.arcs && H.arcs.hooks, dsp = () => (R().dp = R().dp || {});
  function disputes(W, C) { const dp = dsp(), hk = HK(); if (!hk || !hk.open) return; const lore = S.lore || {}, npc = S.npc || {};
    if (dp.at !== shifts()) { const x = DISPUTES.find((q) => !dp[q.id] && lore[q.note] && (npc[q.who] || 0) >= 1); if (x) { dp[x.id] = { o: shifts() }; dp.at = shifts(); hk.open('dp_' + x.id); if (H.saveS) H.saveS(); } }
    const due = DISPUTES.find((q) => dp[q.id] && !dp[q.id].done && shifts() > dp[q.id].o); if (!due || !W || W.did !== 4 || !C || C.list.some((c) => c.id === 'records')) return;
    const l = W.lots.find((q) => q.name === 'County Records Annex' && q.door); if (!l) return;
    C.add({ id: 'records', x: l.door[0] + .5, y: l.door[1] + 1.1, icon: '🗄', label: 'Look up the record: ' + due.title.toLowerCase(), tag: 'County Records Annex', w: 1, ttl: 1e9, seenR: 7, kind: 'look', remember: false, act: () => settle(due) }); }
  function settle(x) { const SC = (globalThis.__pc || {}).SC, set = SC && SC.XS && SC.XS.PAINT.annex ? { kind: 'annex', at: 'County Records Annex', who: null, extra: [] } : null;
    H.dialogue(x.record, () => { const dp = dsp(); dp[x.id].done = shifts(); if (x.sign) mark(x); const hk = HK(); const out = hk && hk.event ? hk.event('disp:' + x.id) : []; (out || []).forEach((a) => { if (H.beat) H.beat(() => H.jot('🧩 ' + a), { after: 2, key: 'dp' + x.id }); });
      if (H.award) H.award(20, 'the record'); if (H.stat) H.stat('dispute'); if (H.buzz) H.buzz('ok'); if (H.saveS) H.saveS(); }, { kicker: 'COUNTY RECORDS ANNEX · ' + x.title.toUpperCase(), ts: { kind: 'look', place: 'County Records Annex', mood: 'quiet', cast: {} }, set }); }
  // a correction is a lasting sign at the plaque (the same place record the turning points keep, so the full map marks it)
  function mark(x) { const e = (S.ever = S.ever || {}); e.place = e.place || {}; const k = x.d + ':' + x.at; if (e.place[k]) return; e.place[k] = { sign: x.sign[0], sub: x.sign[1], col: '#cbd5e1', why: 'The record settled it' };
    MARKS.push({ q: 'ever:' + k + ':' + x.sign[0], ever: 1, px: 1, d: x.d, at: x.at, text: x.sign[0], sub: x.sign[1], col: '#cbd5e1', ox: 0 }); }
  function tick() { const r = R(), W = H.W && H.W(), C = H.cues && H.cues(); disputes(W, C); oldPages(); if (r.hall != null || shifts() < 2) return; if (!W || W.did !== 0 || !C || C.list.some((x) => x.id === 'hall')) return;
    const l = W.lots.find((x) => x.name === 'Patrol HQ' && x.door); if (!l) return;
    C.add({ id: 'hall', x: l.door[0] - .6, y: l.door[1] + 1.1, icon: '🖼', label: 'The class photos in the back hall', tag: 'Patrol HQ', w: 1, ttl: 1e9, seenR: 7, kind: 'look', remember: false, act: () => play() }); }
  return { tick, play, settle, disputes };
}

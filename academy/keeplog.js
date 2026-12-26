// The Light is the city's memory keeper (journey rec 16). The Port Meridian Light's log is one book that four keepers wrote
// in, from Elias Teague's first line in 1889 to Roz's pencil tonight. Once you've made Roz's deal ("The Keeper", act2.js),
// she is the person who answers "what really happened": ask her about the first keeper, the Lady Ann, the day the
// Meridian Star's bell rang at the yard, and the 2004 storm, and she reads you the line from the log. Each answer is a page
// with the keeper's name and its year (so the timeline pins it); a question only comes up once you know enough to ask it
// (the Lady Ann after her log is on the table, the bell once you know Ramón Ortiz's name, the storm once Velvet's truth is
// yours). Ask all four and she writes your call sign in the book: the fifth hand in it.
// Loop: the city remembers. Reads Roz's sagas (S.side.keeper, keeperlog), the Meridian Star saga and the truths (truths.js
// rec().h); feeds Roz's talk (convo.js THREADS), the Lore tab and timeline (story.js LORE), the Exploration track (the
// award's reason) and the case file's quiet stat. Lazy (truths.js loads it); tick() rides arcs.js's one-second tick.
import { LORE } from './story.js';
import { THREADS } from './convo.js';

const side = (S, k) => ((S.side || {})[k] || 0);
const deal = (S) => side(S, 'keeper') >= 3;
// [thread, page]; need(S, heard) on top of the deal
export const LOG = [
  { th: { k: 'log_first', o: 'How far back does the Light\'s log go?', a: 'To the first night. Elias Teague, 1889, my great-grandfather. First line in his hand: "Lamp lit at dusk. Wind southeast. All well." Every keeper since wrote under it. Same book. We sew new pages in.',
    r: [['c:Every keeper?', 'Four of us. Elias, then my grandfather Ezra, then my mother, June, then me. Same four things every night.'], ['w:Same book for all of them?', 'The cover\'s the third cover. The first page is the first page. Nobody\'s allowed to copy it out but me.'], ['f:"All well" is a good first line.', 'He wrote it on the night a boat went aground on the bar. Keepers lie a little on the first page.']] },
    page: { id: 'kl_1889', title: 'The Light\'s Log, 1889', text: 'The first page of the Port Meridian Light\'s log, in Elias Teague\'s hand: "Lamp lit at dusk. Wind southeast. All well." Under it, four keepers in one book: Elias, Ezra, June and Roz Teague, each writing the same four things a night: time, weather, what passed, anything odd.' }, need: () => true },
  { th: { k: 'log_ladyann', o: 'What really happened the night the Lady Ann went down?', a: 'Read past 0210. Nobody did. "0214. Took the boat out. Two men off the bar, alive, brought in. Five not found. Light burning." He saved two men and never told the inquiry, because they never asked him about the boat.',
    r: [['w:He let them blame him.', 'He let them be wrong. He thought the log would say it for him one day. It took ninety-five years.'], ['c:Who were the two men?', 'The log only says "two men off the bar." He didn\'t write names he didn\'t know. He wrote what he saw.'], ['s:That changes the story.', 'It doesn\'t change it. It finishes it.']] },
    page: { id: 'kl_1931', title: 'The Light\'s Log, March 1931', text: 'Ezra Teague\'s log, the night the Lady Ann went down off the point: "0210. Light burning. Vessel\'s lights bearing south, two miles. Then not." And the line the inquiry never read: "0214. Took the boat out. Two men off the bar, alive, brought in. Five not found. Light burning."' }, need: (S) => side(S, 'keeperlog') >= 1 },
  { th: { k: 'log_bell', o: 'Did the Light see anything the day Ramón Ortiz died at the yard?', a: 'My mother wrote it. 1979. "1105. Yard bell, long, for a man down. 1140. A ship\'s bell from the new hull on the slip. Once. By hand." Nobody rings a bell on an unlaunched ship. Somebody did.',
    r: [['c:Who rang it?', 'She didn\'t write a name. She wrote what she heard. You found the bell. You know more than she did.'], ['w:She wrote down a bell nobody else noticed.', 'That was her whole job. Hearing the thing nobody else wrote down.'], ['s:Once, by hand.', 'Like a man who couldn\'t say it out loud.']] },
    page: { id: 'kl_1979', title: 'The Light\'s Log, 1979', text: 'June Teague\'s log, from the gallery across the water from the shipyard: "1105. Yard bell, long, for a man down. 1140. A ship\'s bell from the new hull on the slip. Once. By hand." The new hull was the Meridian Star. The man down was Ramón Ortiz.' }, need: (S) => side(S, 'meridianstar') >= 3 },
  { th: { k: 'log_storm', o: 'What did the Light do in the 2004 storm?', a: 'Power was out on the point for nineteen hours. The backup was the old clockwork, so I wound it by hand every two hours on the stairs, with the radio on. Velvet\'s voice the whole night. My log for it is one word an hour: "Lit."',
    r: [['w:Nineteen hours on the stairs.', 'Same nineteen hours she was on the air. I listened to her. She didn\'t know anybody was.'], ['c:Did anybody see it?', 'Two shrimp boats came in on it. Their captains came up the stairs in the morning and didn\'t say anything. They just stood there.'], ['f:One word an hour.', 'You try writing in a hurricane.']] },
    page: { id: 'kl_2004', title: 'The Light\'s Log, September 2004', text: 'Roz Teague\'s log, the night of the 2004 storm: nineteen lines, one an hour, each one word: "Lit." Power was out on the point the whole night; she wound the old clockwork by hand every two hours with the radio on. Two shrimp boats came in on the beam.' }, need: (S, heard) => heard('velvet') }];

const gated = (arr, S) => { if (!arr) return; arr._S = S; if (arr._gated) return; arr._gated = 1; arr.filter = function (f, t) { const S0 = this._S || {}; return Array.prototype.filter.call(this, (x, i, a) => (!x.need || x.need(S0)) && f.call(t, x, i, a)); }; }; /* same gate as cityhist.js */

export function installKeepLog(H) { /* a truth heard at roll call lives at S.ever.kn.h (truths.js) */
  const S = H.S, list = THREADS.roz, done = () => S.thDone || {};
  const page = (p) => { if (!LORE.some((e) => e.id === p.id)) LORE.push({ id: p.id, title: p.title, when: 'chr:' + p.id, text: p.text }); S.lore = S.lore || {}; if (S.lore['chr:' + p.id]) return false; S.lore['chr:' + p.id] = 1; return true; };
  LOG.forEach((l) => { if ((S.lore || {})['chr:' + l.page.id]) page(l.page); });
  if (list) { gated(list, S); LOG.forEach((l) => { if (!list.some((x) => x.k === l.th.k)) list.push(Object.assign({ need: (S0) => deal(S0) && l.need(S0, (id) => !!((((S0.ever || {}).kn || {}).h || {})[id])) }, l.th)); }); }
  function tick() { let n = 0; LOG.forEach((l) => { if (done()['roz:' + l.th.k] == null) return; n++; if (page(l.page)) { if (H.award) H.award(20, 'lore: the Light\'s log'); if (H.stat) H.stat('keepLog'); if (H.saveS) H.saveS(); } });
    const k = (S.keeper = S.keeper || { ans: 0, miss: 0, log: [] }); if (n === LOG.length && !k.hand) { k.hand = Date.now(); if (H.award) H.award(40, 'lore: the fifth hand in the Light\'s log'); if (H.beat) H.beat(() => H.jot('🗼 Roz wrote ' + (S.cs || 'your call sign') + ' on the inside cover of the Light\'s log, under four Teagues.'), { after: 4, key: 'klHand' }); if (H.saveS) H.saveS(); } }
  return { tick, LOG };
}

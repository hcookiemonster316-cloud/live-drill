// What came of it (the playstyle notes: "the talkers' confidences and the observers' oddities have no follow-up"). A
// regular who confided in a talker, or asked an observer what they made of something odd (styletalk.js), tells you how
// it turned out a few shifts later, and how it turned out follows the answer you gave them then (game.js keeps it in
// S.thR): Dot tells Hal or doesn't, Father Miguel stays or goes, Gerald passes or tries again, Hattie leaves a book or a
// month behind her; Ruth's blue house is an old woman's pension being taken, Carl's padlock is a copper ring staging in
// his yard, Moore's woman in the gallery is a juror from 1994 looking for the man she convicted. Each is a talk on the
// regular's own list (three tone replies), offered once, at least three shifts after the first (two for an observer);
// it pays their trust, RP, insight for an observer, and the two that change the city run in the Gazette.
// Loop: talk -> the city remembers. Reads S.thDone and S.thR; feeds the regulars' talk (convo.js THREADS), trust
// (S.npc), insight, RP and the Gazette (S.gzB). Lazy: truths.js loads it; its check rides the truths' one-second tick
// and pays through the pacing director. Save key: S.aftT.
import { THREADS } from './convo.js';
import { thKey } from './styletalk.js';

const T3 = (a, b, c) => [['w:' + a[0], a[1]], ['c:' + b[0], b[1]], ['s:' + c[0], c[1]]];
// id: [style, opener, answers by the tone you gave first time (w warm, c curious, s straight; f falls back to s), replies, a Gazette brief by tone]
export const FOLLOW = {
  dot: ['talker', 'Did you ever tell Hal about the day shift, Dot?', {
    w: 'My daughter drove me to the interview and waited in the lot. I got it. Hal found out from the schedule. He hasn\'t spoken to me in two days, and he keeps refilling my coffee.',
    c: 'I told him. He didn\'t say fine. He said "who pours for the night cops," and then he asked me to train the new girl. I start days in two weeks.',
    s: 'I told him before the rush, like you said. He said fine. Then he made me a plate and didn\'t charge me. Days start Monday. Come see a noon with me.' },
    T3(['I\'m glad you went for it.', 'Me too. I bought sunglasses. Twenty years and I never owned sunglasses.'], ['Who\'s the new night girl?', 'Tasha. Nineteen. She calls everyone "officer." Even Hal.'], ['The night cops will survive.', 'They\'ll survive. They won\'t like the coffee.'])],
  kim: ['talker', 'Did your son ever see the six o\'clock rope, Mr. Kim?', {
    w: 'I gave him the rope, for the family. He hung it on his wall in the city. Now nobody rings at six. I go back Sundays and ring it myself, early. Old habit.',
    c: 'I told him about the bell. He laughed for an hour. Then he asked if he could come at six. He came. He was late by a minute.',
    s: 'I showed him before I signed. He held it a long time. He is not selling. He rings it Sundays. Late by a minute, every time.' },
    T3(['That sounds like your father.', 'My father was never late. My son will learn. Maybe.'], ['Does the bell still sound right?', 'A little flat. Like me. It still wakes the block.'], ['So the laundromat stays.', 'The laundromat stays. Machine seven still eats quarters.'])],
  miguel: ['talker', 'Have you decided about the spring, Father?', {
    w: 'I\'m going, in May. Riverside will get used to someone else, and that is how it should be. Come to the last Mass. Sit in the back, like you do.',
    c: 'Someone wrote to the bishop. Forty names. I didn\'t ask for it, and you didn\'t tell them I wanted it. I\'m staying.',
    s: 'I didn\'t decide that night. I decided on a Tuesday, at the food pantry, with a can of beans in each hand. One more year.' },
    T3(['Riverside is lucky either way.', 'Riverside is stubborn either way. That\'s why I love it.'], ['What changed your mind?', 'A woman at the pantry asked who would do Tuesdays. Nobody had an answer. Including me.'], ['I\'ll be there Sunday.', 'Back row. I\'ll see you. I always see the back row.'])],
  gerald: ['talker', 'Did you take the foreman test again, Gerald?', {
    w: 'Third time. Stubborn, like my father. Missed by two points. I\'m going again in the spring, and this time she knows. She quizzes me at dinner.',
    c: 'Shonda\'s book. The words, not the work. I passed. They call me Foreman now and I keep looking behind me.',
    s: 'I told my wife first. She was mad for a day. Then she quizzed me every night for a month. I passed. She framed the letter.' },
    T3(['That\'s a good partner you\'ve got.', 'Better than I deserve. Don\'t tell her I said that.'], ['What was the hardest question?', 'Lockout, tagout. I knew how. I didn\'t know it had a name.'], ['Congratulations, either way.', 'Either way is right. Thanks for not laughing.'])],
  hattie: ['talker', 'Did you take the county\'s buyout, Ms. Hattie?', {
    w: 'I took it. The files are not being kind to the new one. I go in Thursdays, unpaid, and sit in the corner. Don\'t tell the county.',
    c: 'I took it, and I gave them a month. The new clerk stamps like she means it. Received. Every time. I taught her that.',
    s: 'I took it. I wrote down ninety pages of what only I knew. The new clerk keeps it under the counter like a bible. She calls it "the Hattie."' },
    T3(['You earned the rest.', 'Rest. I organized my spice rack by year of purchase. That\'s rest.'], ['How\'s the new clerk doing?', 'She asked me why the dumbwaiter list stops in 1961. Good sign.'], ['The counter won\'t be the same.', 'The counter never was the same. That\'s why it needed a clerk.'])],
  ruth: ['observer', 'Did you ever find out about the blue house, Ruth?', {
    w: 'You checked on it, like you said. Nobody lives there. The owner is in the county home, and her nephew has been taking her mail, pension checks and all. The home\'s social worker reported it. She has her checks back.',
    c: 'The timer, dear. You asked about the timer. Nobody lives there. The owner is in the county home, and her nephew was taking her pension checks out of the box. Adult protective services has it now.',
    s: 'The carrier did tell me a nephew with a key. She didn\'t say the aunt has been in the county home since spring. He was taking her pension checks. It\'s reported, and she has them back.' },
    T3(['I\'m glad she\'s all right.', 'All right enough. I visit her Tuesdays. She remembers the street better than I do.'], ['What gave him away?', 'The light went off at eleven. Nobody old stays up till eleven on a timer. Somebody wanted it to look lived in.'], ['It was right to report it.', 'It was. I almost didn\'t. Old women worry. Sometimes we\'re right.']),
    { c: ['A Porch Light on a Timer', 'A Riverside neighbor\'s eye for a porch light on a timer led to a report of a nephew taking his aunt\'s pension checks. Adult protective services says the checks are back with her.'] }],
  carl: ['observer', 'Did that padlock on Section C ever get explained, Carl?', {
    w: 'Your good catch was a good catch. The Gulf Packaging night guard had the same lock on their fence. Somebody\'s been staging stolen copper in our yard between pickups. The yard detective has it now.',
    c: 'Tuesday to Thursday, like you said. That\'s the window. Somebody swapped locks on three yards to stage stolen copper overnight. The yard detective has it.',
    s: 'I photographed it and reported it, didn\'t cut it. Good thing. The detective lifted a print off the shackle. Stolen copper, staged in three yards. They have a name.' },
    T3(['You did the work, Carl.', 'I walked the fence, same as every night. Nine years of nothing, then this week.'], ['Whose name did they get?', 'Not mine to say. Somebody who used to work here. That\'s the part I don\'t like.'], ['Keep photographing what changes.', 'I bought a little notebook. Section, date, lock. Look at me.']),
    { s: ['A Print on a Padlock', 'A yard worker\'s photograph of a padlock that wasn\'t his led detectives to stolen copper staged in three Industrial yards. A print lifted from the shackle named a former employee.'] }],
  moore: ['observer', 'Did you ever find out who the woman in the gallery is, Moore?', {
    w: 'She was waiting for someone. Thirty years. She was a juror in 1994, a larceny case, and she thinks they got it wrong. She found him: Ray, the bondsman. They had coffee. Neither one cried. Both of them told me that.',
    c: 'Larceny, only larceny, like you said. She sat on a jury in 1994 and voted guilty, and she never stopped wondering. She found the man. It\'s Ray at the bail window. They had coffee.',
    s: 'I asked her, politely. She was a juror in 1994 and never stopped thinking about the man they convicted. He\'s Ray at Freedom Bail now. She found him. They had coffee, and she stopped coming Thursdays.' },
    T3(['That\'s a long time to carry a vote.', 'Thirty years of Thursdays. She said it felt like five minutes once she sat down with him.'], ['What did Ray say to her?', 'He said the verdict was wrong and the jury wasn\'t. I\'ve thought about that all week.'], ['The gallery will be quieter.', 'Quieter. I keep looking at the third row anyway.'])] };
const PAY = { talker: [15, 'what came of it'], observer: [15, 'you noticed, and it mattered'] };
export const aftKey = (st) => 'aft_' + st;
const shiftNow = (S0) => { const P = globalThis.__pc; return P && P.MEM && P.MEM.shiftNo != null ? P.MEM.shiftNo : ((S0 || {}).stat || {}).shifts || 0; };
export const toneOf = (S0, id, st) => { const t = ((S0 || {}).thR || {})[id + ':' + thKey(st)]; return t === 'w' || t === 'c' ? t : 's'; };

export function installAfterTalk(H) {
  const S = H.S, R = () => (S.aftT = S.aftT || {});
  const gated = (arr) => { arr._S = S; if (arr._gated) return; arr._gated = 1; arr.filter = function (f, t) { const S0 = this._S || {}; return Array.prototype.filter.call(this, (x, i, a) => (!x.need || x.need(S0)) && f.call(t, x, i, a)); }; }; /* same gate as money.js */
  for (const id in FOLLOW) { const [st, o, A, r] = FOLLOW[id], list = THREADS[id]; if (!list) continue; gated(list); if (list.some((x) => x.k === aftKey(st))) continue;
    const wait = st === 'observer' ? 2 : 3;
    list.unshift({ k: aftKey(st), o, r, need: (S0) => { const D = S0.thDone || {}, t = D[id + ':' + thKey(st)]; return t != null && D[id + ':' + aftKey(st)] == null && shiftNow(S0) >= t + wait; }, get a() { const S0 = list._S || S; return A[toneOf(S0, id, st)]; } }); }
  function tick() { const D = S.thDone || {}, r = R(); let ch = false;
    for (const id in FOLLOW) { const [st, , , , gz] = FOLLOW[id]; if (r[id] || D[id + ':' + aftKey(st)] == null) continue; r[id] = 1; ch = true;
      S.npc = S.npc || {}; S.npc[id] = (S.npc[id] || 0) + 1; if (st === 'observer') S.insight = (S.insight || 0) + 1; const g = gz && gz[toneOf(S, id, st)];
      if (g) { const G = (S.gzB = S.gzB || []); if (!G.some((x) => x[0] === g[0])) { G.push(g); while (G.length > 3) G.shift(); } }
      if (H.beat) H.beat(() => { if (H.award) H.award(PAY[st][0], PAY[st][1]); if (H.buzz) H.buzz('ok'); if (g && H.jot) H.jot('📰 The Gazette has it next shift: ' + g[0] + '.'); }, { after: 3, key: 'aft' + id }); else if (H.award) H.award(PAY[st][0], PAY[st][1]);
      if (H.stat) H.stat('afterTalk'); }
    if (ch && H.saveS) H.saveS(); }
  return { tick };
}

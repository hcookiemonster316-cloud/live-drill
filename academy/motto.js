// The motto and the counter-motto (journey rec 31). Over the briefing room door at Patrol HQ: TRAIN LIKE IT MATTERS.
// BECAUSE IT WILL. The street has its own answer, and a few regulars say it to every new face in blue: "Cops come and
// go. The river stays." Mr. Delgado in Central, Big Earl in Eastside and Captain Hal in Riverside each say it the first
// time you talk (the first topic on their list); whoever you meet first says it as the city's saying, the others as a
// thing you've surely heard by now, so it works in any district order. Hal is the one who turns it around: once his
// own story is done (The Logbook, friends.js, where he learns to hand the river's log to someone younger), he says
// your motto back to you, word for word, and tells you where he keeps it now. That pays 20 RP and a page (The Motto
// and the River) on the timeline of what you changed.
// Loop: the city remembers -> your career grows. Reads the regulars' talk (S.thDone), Hal's story (S.arcs.hal) and
// whether Junie took the log (S.flags.halJunie); feeds three regulars' talk (convo.js THREADS), the Lore tab (story.js
// LORE) and RP. Lazy: truths.js loads it; its check rides the truths' one-second tick and reads three keys.
import { THREADS } from './convo.js';
import { LORE } from './story.js';

export const SAYING = 'Cops come and go. The river stays.', MOTTO = 'Train like it matters. Because it will.';
const WHO = ['delgado', 'earl', 'hal'];
const heardFrom = (S) => WHO.filter((id) => (S.thDone || {})[id + ':motto'] != null);
// each says it first if nobody else has; otherwise, as a thing you've heard
const LINES = {
  delgado: { o: 'How long do cadets usually last on this corner?', first: 'Long enough. You know what we say out here? ' + SAYING + ' No offense. It\'s about the river, not you.', again: 'Somebody told you already. ' + SAYING + ' Every new class, I watch it come true.',
    r: [['c:What does the river have to do with it?', 'Everything here started on it and ends up in it. Chiefs, cadets, hot dog carts. Mine floated once.'], ['w:I\'d like to stay a while.', 'Then stay. I\'ll put mustard on the record.'], ['f:Does the river ever come and go?', 'Twice a day, at the pier. That\'s the tide. Different thing.']] },
  earl: { o: 'Do people out here trust the police?', first: 'Some. Most of us grew up on a saying. ' + SAYING + ' You learn not to count on a badge staying.', again: 'You heard the saying, right? ' + SAYING + ' Out here we got the highway instead of a river. Same idea.',
    r: [['c:Who told you that one?', 'My old man. He fixed cruisers his whole life and never learned a single cop\'s name.'], ['w:I\'d like to be one who stays.', 'Then park here when your brakes squeal. I\'ll know your name.'], ['f:Do cars come and go too?', 'Cars come in. They go out when they\'re paid for.']] },
  hal: { o: 'What do folks on the docks think of cadets?', first: 'They\'ve got a saying for you. ' + SAYING + ' Don\'t take it hard. I\'ve said it about harbor masters.', again: 'You\'ve heard it. ' + SAYING + ' I\'ve logged the river every morning of my life. It\'s still here. Most of the faces aren\'t.',
    r: [['c:Do you believe it?', 'I believe the river. People I take one at a time.'], ['w:I\'d like to prove it wrong.', 'Plenty have said that. Come back in a year and say it again.'], ['f:Does the river take cops too?', 'Only the ones who park on the boat ramp.']] }
};
const PAGE = { id: 'motto', title: 'The Motto and the River', text: 'Painted over the briefing room door at Patrol HQ: "Train like it matters. Because it will." Painted nowhere, and said on every corner: "Cops come and go. The river stays." Captain Hal said the street\'s version to you the first week. Then he said the academy\'s back to you, word for word, and kept it in the river\'s log.' };

export function installMotto(H) {
  const S = H.S, R = () => (S.motto = S.motto || {});
  const gated = (arr) => { arr._S = S; if (arr._gated) return; arr._gated = 1; arr.filter = function (f, t) { const S0 = this._S || {}; return Array.prototype.filter.call(this, (x, i, a) => (!x.need || x.need(S0)) && f.call(t, x, i, a)); }; }; /* same gate as money.js */
  WHO.forEach((id) => { const list = THREADS[id], L = LINES[id]; if (!list || list.some((x) => x.k === 'motto')) return; gated(list);
    list.unshift({ k: 'motto', o: L.o, get a() { const S0 = THREADS[id]._S || S, h = heardFrom(S0).filter((x) => x !== id); return h.length ? L.again : L.first; }, r: L.r }); });
  { const list = THREADS.hal; if (list && !list.some((x) => x.k === 'motto2')) list.push({ k: 'motto2', need: (S0) => ((S0.arcs || {}).hal || 0) >= 5 && (S0.thDone || {})['hal:motto'] != null,
    o: 'You told me cops come and go.', get a() { const S0 = THREADS.hal._S || S, j = (S0.flags || {}).halJunie; return 'I did. Then you kept showing up. "' + MOTTO + '" That\'s on your wall, isn\'t it? ' + (j ? 'Junie wrote it inside the log\'s cover.' : 'I wrote it inside the log\'s cover.'); },
    r: [['c:Why write it in the log?', 'Every morning somebody opens that book. Now they read it first.'], ['w:That means a lot, Hal.', 'Don\'t make it a speech. The river\'s listening.'], ['f:Does the river agree?', 'The river doesn\'t read. That\'s why we do.']] }); }
  function tick() { const r = R(), D = S.thDone || {}; if (!r.saw && heardFrom(S).length) { r.saw = 1; if (H.stat) H.stat('mottoHeard'); if (H.saveS) H.saveS(); }
    if (D['hal:motto2'] != null && !r.back) { r.back = 1; S.lore = S.lore || {}; S.lore['chr:motto'] = 1; if (!LORE.some((e) => e.id === PAGE.id)) LORE.push({ id: PAGE.id, title: PAGE.title, when: 'chr:motto', text: PAGE.text }); if (H.award) H.award(20, 'Hal said your motto back'); if (H.stat) H.stat('mottoBack'); if (H.buzz) H.buzz('ok'); if (H.saveS) H.saveS(); } }
  if ((S.lore || {})['chr:motto'] && !LORE.some((e) => e.id === PAGE.id)) LORE.push({ id: PAGE.id, title: PAGE.title, when: 'chr:motto', text: PAGE.text });
  return { tick };
}

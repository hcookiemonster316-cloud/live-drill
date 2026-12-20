// Regulars who stay fresh (Action plan, Step F). On top of each regular's own lines and their heart lines, small talk
// reacts to what's true right now: the weather, the hour, the call you just came from, a new stripe on your sleeve,
// the kind of officer you've become, the unit you ride with, the season. Each regular remembers what they've already
// said to you: most of these come back only after a week, and the ones about your rank and your style are said once.
// Plain talk, the way people on a block actually talk to the officer they know.

const DAY = 864e5;
export function freshLines(c) {
  const out = [], add = (key, line, once) => out.push({ key, line, once: !!once });
  if (c.storm) add('wx-storm', 'They say it gets worse before midnight. You be careful out there.');
  else if (c.rain) add('wx-rain', 'You\'re soaked. Come stand under here a minute, the street isn\'t going anywhere.');
  if (c.fog) add('wx-fog', 'Can\'t see the end of the block in this. Drive slow, all right?');
  if (c.cold) add('wx-cold', 'Cold one. You want a coffee? I\'m only asking once.');
  if (c.hour < 7) add('t-early', 'You\'re out early. I didn\'t think anybody was up but me.');
  else if (c.hour >= 22 || c.hour < 2) add('t-late', 'You work nights too? Nobody should have to work nights.');
  if (c.lastWhere) add('call-' + c.lastWhere, 'Heard you were over on ' + c.lastWhere + ' earlier. Everything all right over there?');
  if (c.rankLvl > 0) add('rank-' + c.rankLvl, 'Is that a new stripe? Look at you. ' + c.rankName + '.', true);
  if (c.style === 'talker') add('style-talker', 'You actually listen when people talk. You know how rare that is?', true);
  if (c.style === 'observer') add('style-observer', 'You notice everything, don\'t you? I can see you doing it right now.', true);
  if (c.style === 'driver') add('style-driver', 'I see you come around that corner every day. You drive like you mean it, but you stop like you mean it too.', true);
  if (c.style === 'book') add('style-book', 'You\'re always so formal. It\'s fine. It\'s kind of nice, actually.', true);
  // the way you talk to people, noticed once you've shown it (talkreply.js tones)
  if (c.tone === 'warm') add('tone-warm', 'You always ask how people are doing. Like you actually want to know.', true);
  if (c.tone === 'curious') add('tone-curious', 'You ask a lot of questions, you know that? Good ones, though.', true);
  if (c.tone === 'funny') add('tone-funny', 'There\'s the comedian. Everybody on the block knows your jokes now.', true);
  if (c.tone === 'straight') add('tone-straight', 'You don\'t waste words, do you? I like that.', true);
  if (c.unit === 'k9') add('u-k9', 'Can I pet him? I\'m going to pet him. Is that allowed?');
  if (c.partner) { const her = /castillo/i.test(c.partner); add('p-' + c.partner, 'Is that ' + c.partner + ' riding with you? Tell ' + (her ? 'her she looks' : 'him he looks') + ' like ' + (her ? 'she needs' : 'he needs') + ' a coffee.'); }
  if (c.season === 'holiday') add('s-holiday', 'You working through the holidays? That\'s rough. Bring your partner by, I\'ll have cookies.');
  if (c.season === 'summer' && !c.cold && !c.rain) add('s-summer', 'Hot one. You drinking water? You look like you aren\'t drinking water.');
  return out;
}
// the first line this regular hasn't said lately (or ever, for the once-only ones); null if they've said them all
export let LAST_FRESH = null; // which kind of line was picked last (convo.js answers it)
export function pickFresh(S, id, c, now, own) { // own: this person's own words for some keys (talkvoice.js wx)
  const said = (S.said = S.said || {})[id] || {}, rk0 = said.rkSeen, cands = freshLines(c).filter((x) => (!(x.key in said) || (!x.once && now - said[x.key] > 7 * DAY)) && (!/^rank-/.test(x.key) || (rk0 != null && rk0 < c.rankLvl))); /* a new stripe is new only to someone who saw the old one (alive #134) */
  if (c.rankLvl != null) { said.rkSeen = c.rankLvl; S.said[id] = said; }
  if (!cands.length) return null; const x = cands[0]; LAST_FRESH = x.key; S.said[id] = Object.assign(said, { [x.key]: now });
  const ks = Object.keys(S.said[id]); if (ks.length > 40) delete S.said[id][ks[0]]; return (own && own[x.key]) || x.line;
}

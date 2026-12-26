// Every playstyle is catered to (owner's call, 2026-12-26): the story's side of it. One place that reads what kind of
// officer the save says you are, from what it already tracks, so a story line or an option can notice your style and
// pay it: the build you've become (builds.js S.build and its hybrid S.buildHy: the Talker, the Observer, the Driver,
// By the Book), plus two styles that show in what you do rather than how you clear calls: the community builder (six
// or more regulars who count you a friend) and the explorer (25 or more places found). A save can be several at once.
// Read by the story modules (walks.js first); writes nothing.
export const STYLE_NAME = { talker: 'a talker', observer: 'an observer', driver: 'a fast responder', book: 'by the book', community: 'a community builder', explorer: 'an explorer' };
export function styles(S) { const out = [], b = S && S.build; if (b && STYLE_NAME[b]) out.push(b); const hy = S && S.buildHy; if (hy && typeof hy === 'string') hy.split('+').forEach((k) => { if (STYLE_NAME[k] && out.indexOf(k) < 0) out.push(k); });
  const npc = (S && S.npc) || {}; if (Object.keys(npc).filter((k) => npc[k] >= 3).length >= 6) out.push('community');
  if (((S && S.discLog) || []).length >= 25) out.push('explorer'); return out; }
export const has = (S, k) => styles(S).indexOf(k) >= 0;

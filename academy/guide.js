// A field guide to every system (rec 110): a Field Journal page with one short paragraph per system, each unlocked the
// first time you meet it, so nothing is explained before it matters and nothing stays a mystery after. What you've met
// is read from your save (leads followed, corners found, a paper read), so there are no hooks to forget.
// Loop: career grows; reads the save, feeds the journal. Cheap: built when the page opens.
const G = [
  ['calls', 'Calls', 'Dispatch sends calls to the card at the bottom. Take one, drive there, and handle it your way: talk, look first, or enforce. How you handled it comes back later.', (S) => (S.calls || 0) > 0],
  ['ranks', 'Ranks and tiers', 'RP fills your rank. Every ten ranks is a new tier with a ceremony; every fifth rank pays something for your locker. Past rank 100, each 1,000 RP adds a service star.', () => true],
  ['mastery', 'Mastery stars', 'Get a lesson right often enough and it\'s mastered: a star beside your rank. Stars are learning, not RP, so they show what you know.', (S) => Object.keys(S.log || {}).length > 0],
  ['leads', 'Leads', 'People on the street pass on tips. Leads go on your map as question marks and go cold after two shifts. Some are only half right; noticing the mistake pays.', (S) => (S.leads || []).length > 0],
  ['corners', 'Hidden corners', 'Each district hides three places you only find on foot. A sparkle means you\'re close. Find all three and someone who knows them turns up.', (S) => Object.keys(S.corners || {}).length > 0],
  ['remember', 'Choices that come back', 'A pin that says "This will come back" means the city will remember that choice. Your Field Journal lists the ones that changed the most.', (S) => Object.keys(S.fallTold || {}).length > 0],
  ['mend', 'Mending a bad call', 'If a call goes badly, the address remembers. On a later shift, on foot, you can knock and own it.', (S) => !!S.mend],
  ['notes', 'Notes at the scene', 'After a call you can leave a short note for the next unit sent to that address. Notes from others show as you arrive.', (S) => ((S.stat || {}).notes || 0) > 0],
  ['paper', 'The Ledger', 'Every fifth shift the city paper prints what you did, good weeks and bad. The street gives you a nickname from your habits.', (S) => !!S.paperAt],
  ['board', 'The weekly board', 'Every seventh shift Castillo reads right answers on calls for you, Pike and Navarro.', (S) => !!S.boardAt],
  ['exam', 'Your exam date', 'Set your real test date in Settings and each shift opens with the days left, the facts to go and a daily target.', (S) => !!(S.cfg && S.cfg.examDate)],
  ['partner', 'Partners', 'Walsh, Park or Castillo may ride with you; pick one in Settings or let the shift decide. They talk about the shift and react to your choices.', (S) => !!S.vpart || !!(S.pmem && Object.keys(S.pmem).length)],
  ['units', 'Specialty units', 'Everyone starts in Patrol. SWAT, K9, negotiators, detectives and the rest are earned: meet a lead\'s bar (rank, a clean file, and what their unit cares about), finish their two quests, then pass the tryout. Open Specialty Units in the menu, or tap your unit name at the top, to see what each lead is waiting for.', () => true],
  ['stories', 'Stories', 'Port Meridian has more than one main case. You get one per career; finish it and the next career may find another.', (S) => Object.values(S.story || {}).some((v) => v > 0)]];
export function guideHtml(S, esc) {
  const met = G.filter((g) => g[3](S)), rest = G.length - met.length;
  return '<div class="fgList">' + met.map((g) => '<div class="fgRow"><b>' + esc(g[1]) + '</b><p>' + esc(g[2]) + '</p></div>').join('') + (rest ? '<p class="fgMore">' + rest + ' more to find. They\'ll explain themselves when you meet them.</p>' : '') + '</div>';
}

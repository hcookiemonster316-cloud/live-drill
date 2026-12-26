// Every rule has a story in this city (journey rec 6): the firearms rules the academy teaches each have a Port
// Meridian origin, the time somebody here got it wrong. When you master a fact a rule rests on, the page that tells
// its origin turns up in your Field Journal, one a shift: a found document (an incident report, a range log, a shooting
// review, a channel log) with the "New page" chip like any other lore. The year goes on the city's timeline.
// Facts are the gate: an origin only comes after its fact is yours, and it never gives the fact away before.
// Loop: drive -> take a call -> your career grows. Reads the facts you've mastered (S.facts, learn.js); feeds the lore
// pages (story.js LORE, game.js loreCheck shows the chip and the card) and the timeline. Lazy: truths.js loads it; its
// check rides truths.js's one-second tick (a few lookups, only until every origin is told).
import { LORE } from './story.js';
import { allFacts } from './learn.js';

// id, the facts it rests on (their opening words in facts_fa.json), the page's title and its text
export const ORIGINS = [
  { id: 'nightstand', at: ['Under s. 790.174, a person who leaves a loaded firearm', 'For this storage statute, a minor is a person under the age of 16', 'The storage requirement does not apply while the firearm is carried'], title: 'The Nightstand, 1998',
    text: 'Incident report, Riverside, 1998, Officer R. Halvorsen: "Twelve-year-old with a loaded revolver from his father\'s nightstand, showing it to two friends on the porch. Recovered without injury. Father states he kept it close for safety." In the margin, in another pen: "Close enough to grab as fast as if he wore it. A nightstand across the bedroom isn\'t." Halvorsen kept trigger locks in his trunk after that and left one on every family call.' },
  { id: 'yellowline', at: ['Do not pick up dropped ammunition, magazines or equipment until the range instructor declares it safe'], title: 'The Yellow Line, 2009',
    text: 'The old academy range master\'s log, 2009: "Cadet bent down for a dropped magazine with the line still hot. Lane four\'s round went through the target frame a foot over his back. Line closed. Paint the yellow line before 0600." When they built Patrol City\'s range, the yellow line was the first thing they painted.' },
  { id: 'icemachine', at: ['Cover is any object that creates a bullet-resistant barrier', 'Concealment is anything that creates a visual barrier', 'Cover can be concealment, but concealment is not necessarily cover'], title: 'The Ice Machine, 2001',
    text: 'From the shooting review, Eastgate Motel, 2001: "The officer took a position behind the ice machine. Three rounds passed through it." He went home that night because the other man\'s gun jammed. The motel never replaced the machine. It is still out back with three holes in the door, and Eastside\'s training officers walk every cadet past it once.' },
  { id: 'console', at: ['Do not put ammunition in the patrol vehicle\'s radio holder'], title: 'Car 14\'s Console, 2013',
    text: 'Motor pool repair ticket, 2013, car 14: "Spare rounds stored in the radio holder. One discharged in the console. No injuries. Replace holder, replace radio, replace cadet\'s habits." The mechanic framed the ticket. The scorched holder is still in a drawer at Big Earl\'s.' },
  { id: 'lint', at: ['Routine cleaning reduces the chance of a malfunction'], title: 'The Armorer\'s Board, 2015',
    text: 'On the armorer\'s board at the county range, behind glass: a pistol with lint packed in the slide and a tag, "Failed to fire twice on the qualification line, 2015." Its owner cleaned it every week after that. The armorer kept it on the board anyway. He says it teaches more than he does.' },
  { id: 'fourcount', at: ['To manage survival stress: take slow, deep breaths', 'OODA loop: observe (take in information with the senses)'], title: 'Breathe for Four, 2004',
    text: 'Dispatch channel log, the 2004 hurricane, 2:14 a.m.: an officer keys up from a flooded street and can\'t get the words out. Velvet: "Breathe in for four. Now tell me what you see." He did, and then he told her where everyone was. She wrote "In for four. What do you see?" on an index card, and there is a copy taped to every console in dispatch.' }];
const entry = (o) => ({ id: 'or_' + o.id, title: o.title, when: 'chr:' + o.id, text: o.text });

export function installOrigins(H, rec) {
  const S = H.S, R = () => { const r = rec(); return (r.or = r.or || {}); }, shifts = () => (S.stat || {}).shifts || 0;
  const add = (o) => { if (!LORE.some((e) => e.id === 'or_' + o.id)) LORE.push(entry(o)); };
  ORIGINS.forEach((o) => { if (R()[o.id]) add(o); }); /* pages already told are in the journal; the rest stay out of it until their fact is yours (no "???" row that gives a rule away) */
  let fid = null; const fids = () => { if (fid) return fid; const all = allFacts() || []; if (!all.length) return null; fid = {}; ORIGINS.forEach((o) => { fid[o.id] = all.filter((f) => o.at.some((w) => f.text.indexOf(w) === 0)).map((f) => f.id); }); return fid; };
  function tick() { const r = R(), F = fids(); if (!F || r.at === shifts()) return; const got = S.facts || {};
    const o = ORIGINS.find((x) => !r[x.id] && (F[x.id] || []).some((id) => got[id])); if (!o) return;
    r[o.id] = shifts(); r.at = shifts(); add(o); S.lore = S.lore || {}; S.lore['chr:' + o.id] = 1; /* game.js loreCheck opens the page (chip, card) on its next pass */ if (H.stat) H.stat('origin'); if (H.saveS) H.saveS(); }
  return { tick, told: (id) => !!R()[id], fids };
}

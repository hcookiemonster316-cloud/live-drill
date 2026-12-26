// Factions (STORYARCS.md section 3): the groups behind the district fronts and the main story, each with a leader,
// a want, a fear, turf, a look and a standing that your choices move. Standing is a number from -3 (broken) to +3
// (risen) and a state (rising, holding, split, broken, ally). It changes how the front in its district moves (a
// broken faction's clock fills every other shift, a risen one starts each round at one), what dispatch says about its
// people at the start of a shift there, and its row on the case file's board.
// Loop: the city remembers -> your career grows. Reads the fronts (fronts.js) and the climaxes (arcs.js, which is the
// only writer of S.ever); feeds the fronts' pace, the radio and the case file.
// Cheap: plain data and a few lookups; nothing here draws or ticks on its own.

// d: its district; front: the fronts.js index it drives; col: its color on the board and the map
export const FACTIONS = {
  linings: { name: 'The Linings', pl: 1, d: 0, front: 0, icon: '🛍️', col: '#cbd5e1', leader: 'Odessa Marlow', tell: 'counts out loud, like a drill', want: 'a strip with blind spots', fear: 'clerks who know their faces', turf: 'the downtown strip' },
  backrow: { name: 'The Back Row', d: 1, front: 1, icon: '🚗', col: '#94a3b8', leader: 'Victor Lassiter', tell: 'sunglasses at night, no hubcaps', want: 'cars nobody is looking for', fear: 'a lit lot and kids who talk', turf: 'Eastside Plaza' },
  kittredge: { name: 'Kittredge Bay Partners', pl: 1, d: 2, front: 2, icon: '⚓', col: '#38bdf8', leader: 'Preston Kittredge', tell: 'a heron logo, sanded off', want: 'the waterfront, cleared', fear: 'a co-op with a lawyer', turf: 'Hook, Line & Sinker' },
  spool: { name: 'The Spool Men', pl: 1, d: 3, front: 3, icon: '🔌', col: '#f59e0b', leader: 'Wade Ormond', tell: 'a box truck, and they wave', want: 'copper, quietly', fear: 'locked boxes and a watchman who calls', turf: 'Eastline Rail Yard' },
  graycoats: { name: 'The Gray Coats', pl: 1, d: 4, front: 4, icon: '⚖️', col: '#64748b', leader: 'Mr. Lisle', tell: 'a gray coat, white lilies', want: 'cases that fall apart', fear: 'a witness who stays', turf: 'Gavel Green' },
  // a crew with no front: ClearDocket's arc is the Paper Trail (act2.js); you meet it at the Tower (trail2), and the trail's
  // turning point (turns.js 'saga:trail') breaks it or splits it. Its insider is Tamsin, so it has no source of its own.
  cleardocket: { name: 'ClearDocket', d: 0, meet: 'trail2', icon: '📦', col: '#e2e8f0', leader: 'Royce Vane', tell: 'a box truck, Thursdays, 3:10 a.m.', want: 'to be paid to lose files and paid to find them', fear: 'somebody who writes it down', turf: 'Bayfront Tower' },
  // the allies (STORYARCS.md section 3): no front and no clock; their standing rises with what you do for their people
  coop: { name: 'The Co-op', d: 2, ally: 1, icon: '🎣', col: '#22c55e', leader: 'Captain Hal', tell: 'nets and a hand-painted sign', want: 'to keep fishing', fear: 'selling out', turf: 'Riverside Marina' },
  porch: { name: 'The Porch Watch', d: 1, ally: 1, icon: '🧶', col: '#c4b5fd', leader: 'Grandma Ruth', tell: 'notebooks and porch lights', want: 'to be listened to', fear: 'being ignored', turf: 'Maple Court' }
};
export const BY_FRONT = Object.keys(FACTIONS).reduce((o, k) => { if (FACTIONS[k].front != null) o[FACTIONS[k].front] = k; return o; }, {});
export const CREWS = Object.keys(FACTIONS).filter((k) => !FACTIONS[k].ally); /* the five behind the fronts and ClearDocket; the allies are the other two */
export const STATES = { rising: 'Rising', holding: 'Holding', split: 'Split', broken: 'Broken', risen: 'Risen', ally: 'On your side' };
// what dispatch says about a faction's people, once a shift in its district, by its state (the members act differently)
export const TALK = {
  linings: { broken: ['The strip says the crew with the lined bags hasn\'t been back since the pharmacy stayed open.', 'The downtown strip reports a quiet night. Store managers are sharing photos with each other now.'],
    risen: ['The strip crew hit two stores before noon. They don\'t bother hiding the bags anymore.', 'The strip\'s clerks are asking for a unit at closing. The crew is walking in in daylight.'] },
  backrow: { split: ['Eastside, two of the young men from the motel came by the substation asking about the job fair. They said Danny sent them.', 'Big Earl says two kids he used to chase off his lot asked for work. He put one on tires.'],
    holding: ['Eastside, the kids who used to hang by room 12 haven\'t been around. Nobody\'s buying cars, sounds like. Yet.', 'Eastgate Motel says the back rooms are empty this week. The regulars there are waiting on something.'],
    broken: ['Eastside Plaza\'s back row stayed full all night. Every car still there this morning.', 'Eastside, no stolen car reports from the plaza lot overnight. The light\'s doing its job.'],
    risen: ['Eastside, three cars gone from Birch Lane overnight. Somebody is paying the kids again.', 'Eastgate Motel reports cars coming and going all night. Fresh plates on every one.'] },
  kittredge: { broken: ['The co-op on the river put out a sign. They\'re not selling, and they\'ve got a lawyer now.', 'Riverside, Kittredge Bay Partners pulled their trucks off the docks this morning.'],
    risen: ['Riverside, surveyors on the co-op dock again. Kittredge Bay Partners has a permit now.', 'The bait shop on the river says the new owners raised the rent on every slip.'] },
  spool: { broken: ['Rail says the new locked boxes held overnight. Nobody even tried.', 'Industrial Park, the night watchman called in a truck at the old plant. It left before he finished the plate.'],
    risen: ['Rail has a flagman on the Eastline crossing again. Copper\'s gone from another box.', 'Industrial Park, the box truck is back behind the old plant. They wave at the watchman now.'] },
  graycoats: { broken: ['For the record, the witness room on Justice Row was full today. Nobody backed out.', 'Justice Row, the clerk says no flowers came for any witness this week.'],
    risen: ['For the record, another witness asked to be excused. White lilies on her porch this morning.', 'Justice Row, a juror\'s husband called about a man in a gray coat across the street.'] },
  coop: { ally: ['Riverside, Captain Hal says the co-op boats are all in, and the fish fry is Friday. He says bring the cadet.', 'Riverside, the co-op put a new hand-painted sign on the marina gate. It says the boats are not for sale, in two colors.'] },
  porch: { ally: ['Eastside, the Porch Watch called in a car idling on Birch Lane. Plate, time and color, from three porches at once.', 'Eastside, Grandma Ruth asks the cadet to stop by Maple Court. She has a new notebook, and she wants to show you the system.'] }
};

// the record lives in S.ever.fac (arcs.js writes it); these only read it and work out what it means for a front
export function installFactions(H) {
  const S = H.S, rec = () => ((S.ever = S.ever || {}).fac = S.ever.fac || {}), of = (id) => rec()[id] || { s: 0, st: FACTIONS[id] && FACTIONS[id].ally ? 'ally' : 'rising' };
  const forFront = (d) => BY_FRONT[d];
  // does this shift fill the front's clock? a broken faction moves every other shift
  function paceOk(d, sh) { const id = forFront(d); if (!id) return true; return of(id).st === 'broken' || of(id).st === 'split' ? sh % 2 === 0 : true; }
  // where a front's clock starts after its doom lands: a risen faction starts at one
  const startAt = (d) => { const id = forFront(d); return id && of(id).st === 'risen' ? 1 : 0; };
  function set(id, s, st) { const r = rec(), was = r[id] ? r[id].st : 'rising'; r[id] = { s: Math.max(-3, Math.min(3, s)), st, sh: H.shiftNo ? H.shiftNo() : 0 }; if (H.saveS) H.saveS(); return was; }
  // one line about a faction's people, in its district, at most once a shift (the beat queue decides when)
  function shiftLine(d, sh) { const id0 = forFront(d), al = Object.keys(FACTIONS).find((k) => FACTIONS[k].ally && FACTIONS[k].d === d && rec()[k] && rec()[k].s >= 2); const id = al && sh % 2 ? al : id0; /* an ally your work has won speaks every other shift in its district */ if (!id) return null; const f = of(id), T = TALK[id] && TALK[id][f.st]; if (!T || !T.length) return null; const said = (S.ever.facSaid = S.ever.facSaid || {}); if (said[id] === sh) return null; said[id] = sh; return T[sh % T.length]; }
  // the board in the case file: a row for each faction you've met (its front has started), with its standing
  function pips(s) { let o = ''; for (let i = -3; i <= 3; i++) if (i) o += '<i class="fcPip' + ((s < 0 && i < 0 && i >= s) || (s > 0 && i > 0 && i <= s) ? (i < 0 ? ' lo' : ' hi') : '') + '"></i>'; return '<span class="fcPips" aria-hidden="true">' + o + '</span>'; }
  function html(esc) { const e = esc || ((x) => x), fr = S.fronts || {}; const rows = Object.keys(FACTIONS).filter((id) => fr[FACTIONS[id].front] && fr[FACTIONS[id].front].sh >= 0 || rec()[id] || FACTIONS[id].meet && ((S.side || {})[FACTIONS[id].meet] || 0) >= 1).map((id) => { const F = FACTIONS[id], f = of(id), W0 = S.ever.who || {}, lead = id === 'backrow' && W0.lassiter ? 'Lassiter is in county; nobody is buying yet' : id === 'cleardocket' && W0.vane ? 'Royce Vane turned himself in' : F.leader;
    return '<div class="fcRow" style="--fc:' + F.col + '"><b>' + e(F.name) + '</b> ' + pips(f.s) + ' <em>' + e(STATES[f.st] || 'Rising') + '</em><small>' + e(lead + ' · ' + F.turf + ' · wants ' + F.want + '; fears ' + F.fear) + '</small></div>'; });
    return rows.length ? '<div class="fcBoard"><b>WHO\'S BEHIND IT</b>' + rows.join('') + '</div>' : ''; }
  return { of, set, paceOk, startAt, shiftLine, html, forFront, FACTIONS };
}

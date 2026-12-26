// The side lines' turning points (STORYARCS.md section 2): the five record sagas, the Paper Trail, the cold cases in Records, the
// lighthouse and the specialty units each end on a turning point that writes S.ever, the same way the main story does.
// Sagas already leave a sign through act2.js MARKS; their turning point changes the people and the city's routine (a
// ghost that stops, a bell at shift start, a judge's old case). Cold cases go up on the Records wall, one plaque each, and
// change one person's fate. The Light stays lit or goes automatic by how many of Roz's signals you answered. A unit you
// earn calls you by name on the radio and changes its tie to a faction.
// Loop: finish what you started -> the city remembers. Reads what the save already tracks (S.side for sagas, S.coldRec,
// S.keeper, S.units); feeds S.ever (arcs.js lands it), the factions, the hooks ledger and the Gazette. Lazy: arcs.js loads
// it once one of these is due. Plain data.
import { SAGAS } from './sagas.js';
import { COLD } from './coldcases.js';

const UNIT = { swat: ['SWAT', 'Lt. Rhonda Keel', 3, 'spool', 'The Spool Men know the tactical team rolls in the Industrial Park now.'], k9: ['K9', 'Sgt. Abel Fontaine', 2, null, ''], neg: ['Crisis Negotiation', 'Lt. Celia Vale', 4, null, ''],
  marine: ['the Marine unit', 'Sgt. Neil Ashby', 2, 'kittredge', 'The Marine unit ties up at the co-op dock now. Kittredge Bay Partners noticed.', 'coop', 'Captain Hal keeps the end of the co-op dock clear for the Marine boat.'], brt: ['the Behavioral Resource Team', 'Maren Drake', 0, null, ''], hoi: ['Homeless Outreach', 'Ofc. Calvin Reddick', 1, null, '', 'porch', 'The Porch Watch puts Reddick\'s number at the top of every notebook now.'],
  det: ['the Detective Bureau', 'Det. Sgt. Nell Rourke', 4, 'graycoats', 'The Detective Bureau opened a file on the Gray Coats. Their name is on it now.'], sro: ['the School Resource Officers', 'Ofc. Esther Pak', 1, null, ''] };
// what's due: ids of turning points whose story is finished and that haven't landed
export function due(S, landed) { const out = [], side = S.side || {}, cold = S.coldRec || {}, K = S.keeper || {}, U = S.units || {};
  SAGAS.forEach((q) => { if ((side[q.id] || 0) >= q.steps.length && !landed('saga:' + q.id)) out.push('saga:' + q.id); });
  if ((side.trail5 || 0) >= 2 && !landed('saga:trail')) out.push('saga:trail'); /* the Paper Trail (act2.js): ClearDocket falls */
  COLD.forEach((c) => { if ((cold[c.id] || {}).done === 1 && !landed('cold:' + c.id)) out.push('cold:' + c.id); });
  if ((K.ans || 0) + (K.miss || 0) >= 6 && !landed('light')) out.push('light');
  Object.keys(UNIT).forEach((u) => { if (U[u] && !landed('unit:' + u)) out.push('unit:' + u); }); return out; }

const SAGA_T = {
  badge214: (f) => ({ at: 'Founders Park', d: 0, title: 'Nine-Fourteen', sign: ['BADGE 214', 'HOME AT HQ'], kind: 'win', rows: [['mood', 'Nobody stands at the depot clock at 9:14 anymore. The night bus crowd says the ghost went home.'],
      f.b214ask ? ['who', 'Pruitt told one more person the truth about the perimeter: his wife. He rides along with you once, and holds the door.'] : ['who', 'Pruitt still says he held the perimeter. He says it more quietly now.'], ['you', 'Badge 214 is in the memorial case at HQ, with its name and the receipt for the pie.']],
    who: { pruitt: f.b214ask ? 'at peace' : 'quiet' }, gz: ['Badge 214 Comes Home', 'A cadet finds a fallen officer\'s badge, twenty-eight years on'], hook: 'sgBadge',
    after: f.b214ask ? () => { import('./meche.js').then((M) => { const S = (globalThis.__pc || {}).S, R = S && M.rides(S); if (R && !R.pruitt) { R.pruitt = { st: 'yes', sh: (((globalThis.__pc || {}).MEM || {}).shiftNo || 0) + 1, calls: 0 }; } }).catch(() => {}); } : null }), /* the ride-along the row promises: next shift, Pruitt's in the passenger seat (meche.js) */
  blossomgate: (f) => ({ at: 'Old Grove Farm', d: 1, title: 'The Gate That Never Locks', sign: ['THE GATE', 'NEVER LOCKS'], kind: f.bgHard ? 'cost' : 'win', rows: [['place', 'Old Grove Farm has a gate that doesn\'t lock, and twelve stones with names painted on them in white.'],
      f.bgHard ? ['who', 'The Sunday cutter left town. Sunny says the fence is quieter, and she misses the argument.'] : ['who', 'The Sunday cutter works Sunny\'s grove now, Sundays included. He fixed the fence he used to cut.'], ['mood', 'Mr. Lewis brings his grandchildren to the stones on Sundays.']],
    who: { cutter: f.bgHard ? 'left town' : 'farmhand' }, gz: ['The Gate That Never Locks', 'Old Grove Farm\'s Sunday-night mystery solved'], hook: 'sgGate' }),
  drowned: (f) => ({ at: 'Bayou Senior Apartments', d: 2, title: 'Forty-One Families', sign: ['41 FAMILIES', 'REMEMBERED'], kind: 'win', rows: [['who', 'Miss Pearl is teaching Eli the names. They\'re up to thirty. She sings the ones she can\'t say.'],
      ['place', 'Cypress Landing\'s names are going up at Heron Point, one board at a time.'], f.drBuy ? ['item', 'You bought the music box back at River Pawn. It plays on Miss Pearl\'s windowsill.'] : ['item', 'The music box went home to Miss Pearl. Nobody had to buy it.']],
    who: { pearl: 'teaching the names' }, gz: ['Cypress Landing Remembered', 'A drowned town\'s families, found one name at a time'], hook: 'sgDrown' }),
  meridianstar: () => ({ at: 'The Lunch Pail', d: 3, title: 'The Bell', sign: ['THE BELL', 'RINGS AT SIX'], kind: 'win', rows: [['rule', 'Shift start in the Industrial Park has a bell now. Wanda rings it at six.'], ['who', 'Hector said Ramón Ortiz\'s name out loud, twice, in front of everyone.'], ['mood', 'Every forklift in the Industrial Park stops for the bell. The drivers wave.']],
    who: { hector: 'said the name' }, gz: ['The Meridian Star\'s Bell Rings Again', 'A shipyard bell, found, rings for a man nobody named'], hook: 'sgBell' }),
  streetlight: (f) => ({ at: 'Justice Plaza', d: 4, title: 'Page 213', sign: ['PAGE 213', f.p213found ? 'REOPENED' : 'AT PEACE'], kind: f.p213found ? 'win' : 'cost', rows: [f.p213found ? ['who', 'Judge Alvarez reopened the 1994 case. The page that was missed is in the file now.'] : ['who', 'Judge Alvarez made her peace with 1994. "Small things," she says. She keeps the page on her desk.'],
      ['place', 'The streetlight on Magnolia Terrace works. Somebody tied a ribbon on the pole.'], f.slPush ? ['mood', 'Nico doesn\'t wave you over anymore.'] : ['mood', 'Nico pours your espresso before you ask.']],
    who: { alvarez: f.p213found ? 'reopened' : 'at peace' }, gz: ['A Judge Reopens 1994', 'The streetlight was out, and a page was missed'], hook: 'sgLight' }) };
const COLD_T = { payroll: 'Penn\'s family came to Records to see the plaque. His granddaughter read it out loud.', shelf: 'Harlan Dees brought the other fifty-four maps to Records in a grocery bag. He apologized to every one.',
  ex12: 'The public defender filed the motion. The man who was at the vet with his dog has a hearing date.', caller: 'Velvet reads "Unit Twelve, clear" at roll call every October 9. The Night Caller\'s daughter came to hear it.', seal: 'The hearing took four minutes. Seal 0417\'s hour is back in the log for good.' };

// the Paper Trail's turning point: ClearDocket falls either way; how you went at it decides how. Telling Vane what you knew
// at the Tower (p2push) gave him three weeks and three lawyers: it goes to trial and Tamsin testifies against her father in
// open court (a cost); a quiet visit lets the ledger, the dock log and the warrant land at once and he pleads (a win).
// Threatening Tamsin (p5threat) is remembered by her; the certified copy of the ledger (p3copy) is what the plea was built on.
function trail(f) { const tr = !!f.p2push, cost = tr || !!f.p5threat;
  const rows = [['fac', tr ? 'ClearDocket is finished, but not quietly. Vane hired three lawyers the day you visited him, and it went to trial.' : 'ClearDocket is finished. Royce Vane pleaded to every count before a jury was ever called.'],
    ['who', tr ? 'Tamsin testified against her father in open court for two days. He watched her the whole time. She never looked away.' : 'Tamsin never had to testify. Her father signed the plea and asked the clerk to tell her he was proud of her.'],
    ['place', 'Mrs. Fairley\'s name is on the records room door at County Administration, in gold, above the word SUPERVISOR.'],
    f.p5threat ? ['mood', 'Tamsin works at the Records Annex now. She still nods at you, and nothing more.'] : ['mood', 'Tamsin works at the Records Annex now. She keeps an index card on her desk with your name on it.']];
  if (f.p3copy) rows.splice(2, 0, ['item', 'The certified copy of Mrs. Fairley\'s ledger is Exhibit 1. The original stays in her lap.']);
  return { id: 'saga:trail', arc: 'The Paper Trail · Arc III', title: tr ? 'Two Days on the Stand' : 'Every Count', kind: cost ? 'cost' : 'win', at: 'Bayfront Tower', d: 0, col: '#fde68a', br: tr ? 'trial' : 'plea',
    line: tr ? 'Bayfront Tower, a Thursday, 3:10 a.m. The loading dock is dark. A sheriff\'s notice is taped to the roll-up door.' : 'Bayfront Tower, a Thursday, 3:10 a.m. The loading dock is empty. Nobody is coming for the boxes anymore.',
    sign: ['DOCK 2', tr ? 'EVIDENCE HOLD' : 'NO TRUCKS'], place: [{ d: 0, at: 'Bayfront Tower', sign: 'DOCK 2', sub: tr ? 'EVIDENCE HOLD' : 'NO TRUCKS', col: '#fde68a' }], fac: [['cleardocket', tr ? -1 : -3, tr ? 'split' : 'broken']],
    who: { vane: tr ? 'convicted' : 'pleaded', tamsin: f.p5threat ? 'annex, distant' : 'annex', fairley: 'name on the door' }, you: ['Closed the Paper Trail'], flags: ['arcTrail_' + (tr ? 'trial' : 'plea')],
    gz: [tr ? 'ClearDocket Owner Convicted After Daughter Testifies' : 'ClearDocket Owner Pleads to Every Count', 'Seven years of lost county files, and the ledger that counted them', 'The records supervisor who was fired for writing it down has her name on the records room door.'],
    radio: 'For the log: ClearDocket\'s truck won\'t be at Bayfront Tower this Thursday, or any Thursday.', rows, hook: 'sgTrail' }; }

export function turnFor(id, S, n) { const f = S.flags || {}; if (id === 'saga:trail') return trail(f);
  if (/^saga:/.test(id)) { const sid = id.slice(5), q = SAGAS.find((x) => x.id === sid), T = SAGA_T[sid] && SAGA_T[sid](f); if (!q || !T) return null;
    return { id, arc: q.title + ' · Arc III', title: T.title, kind: T.kind, at: T.at, d: T.d, col: '#fde68a', br: T.kind, line: T.rows[0][1], sign: T.sign, place: [{ d: T.d, at: T.at, sign: T.sign[0], sub: T.sign[1], col: '#fde68a' }], fac: [], who: T.who, you: ['Closed ' + q.title], flags: ['arcSaga_' + sid], gz: [T.gz[0], T.gz[1], T.rows[0][1]], radio: 'For the log: ' + q.title.replace(/^The /, 'the ') + ' is closed. Nice work.', rows: T.rows, hook: T.hook, after: T.after }; }
  if (/^cold:/.test(id)) { const c = COLD.find((x) => x.id === id.slice(5)); if (!c) return null; const k = n || 1;
    return { id, arc: 'Cold Case · ' + c.title, title: 'On the Records Wall', kind: 'win', at: 'County Records Annex', d: 4, col: '#a5b4fc', br: 'closed', line: 'Records, the morning after. Navarro is on a step stool, leveling a new plaque: ' + c.title + '.', sign: ['RECORDS WALL', k + (k === 1 ? ' CASE CLOSED' : ' CASES CLOSED')],
      place: [{ d: 4, at: 'County Records Annex', sign: 'RECORDS WALL', sub: k + (k === 1 ? ' CASE CLOSED' : ' CASES CLOSED'), col: '#a5b4fc' }], fac: [], who: { ['cold_' + c.id]: 'closed' }, you: k >= 3 ? ['Reads Every Page'] : [], flags: ['arcCold_' + c.id],
      gz: ['Cold Case Closed: ' + c.title, 'A plaque goes up in Records', COLD_T[c.id] || ''], radio: 'For the log: cold case ' + c.title + ' is closed.', rows: [['place', 'Navarro hung a plaque for ' + c.title + ' on the Records wall. That makes ' + k + '.'], ['who', COLD_T[c.id] || 'Somebody\'s question has an answer.']], hook: 'cold', hookO: { title: c.title } }; }
  if (id === 'light') { const K = S.keeper || {}, lit = (K.ans || 0) >= 4;
    return { id, arc: 'The Keeper · Arc II', title: lit ? 'The Light Stays Lit' : 'Automatic', kind: lit ? 'win' : 'cost', at: 'Port Meridian Light', d: 2, col: lit ? '#fde68a' : '#94a3b8', br: lit ? 'lit' : 'auto', line: lit ? 'The point, after dark. The beam turns, stops on the water for a second, and turns again. Roz waves from the gallery.' : 'The point, after dark. The beam turns and turns. Nobody is in the gallery.',
      sign: lit ? ['THE LIGHT', 'KEEPER ON DUTY'] : ['THE LIGHT', 'AUTOMATIC'], place: [{ d: 2, at: 'Port Meridian Light', sign: 'THE LIGHT', sub: lit ? 'KEEPER ON DUTY' : 'AUTOMATIC', col: lit ? '#fde68a' : '#94a3b8' }], fac: [], who: { roz: lit ? 'keeper' : 'retired' }, you: lit ? ['Answered the Light'] : [], flags: [lit ? 'arcLightLit' : 'arcLightAuto'],
      gz: lit ? ['Council Funds the Keeper', 'Roz Teague\'s log goes in front of the council, and the Light keeps its keeper'] : ['Port Meridian Light Goes Automatic', 'The council votes for a timer; the keeper retires'], radio: lit ? 'Riverside, the Light is staying lit. The council voted it tonight. Roz says thank you.' : 'Riverside, the Light goes automatic at midnight. Roz says goodnight to every unit.',
      rows: [lit ? ['place', 'The council funded the keeper. The beam still stops for you when something needs an officer.'] : ['place', 'The Light went automatic. The beam keeps turning, but it won\'t stop for you again.'], lit ? ['who', 'Roz Teague keeps the Light. Her log is in the council minutes, every signal you answered.'] : ['who', 'Roz Teague retired to her sister\'s porch upriver. She can still see the beam from there.']], hook: lit ? 'litL' : 'litA' }; }
  if (/^unit:/.test(id)) { const u = id.slice(5), U = UNIT[u]; if (!U) return null; const rows = [['you', 'You\'re in ' + U[0] + '. ' + U[1] + ' calls you by name on the radio now.'], ['mood', 'The ' + (U[0].replace(/^the /, '')) + ' arrangement joins your rotation.']]; if (U[3]) rows.push(['fac', U[4]]); if (U[5]) rows.push(['fac', U[6]]); /* the ally the unit stands with (STORYARCS.md: Marine and the Co-op, HOI and the Porch Watch) */
    return { id, arc: U[0].replace(/^the /, '').replace(/^./, (c) => c.toUpperCase()) + ' · The Tryout', title: 'By Name', kind: 'win', at: 'Patrol HQ', d: 0, col: '#fde68a', br: u, line: U[1] + ' keys the radio and says your name, not your call sign.', sign: null, place: [], fac: (U[3] ? [[U[3], -1, null]] : []).concat(U[5] ? [[U[5], 1, null]] : []), who: {}, you: ['Joined ' + U[0].replace(/^the /, '')], flags: ['arcUnit_' + u],
      gz: ['A New Name in ' + U[0].replace(/^the /, ''), 'The academy\'s graduate earns a specialty unit'], radio: U[1] + ' to all units: welcome our newest. Use their name.', rows, hook: 'unit', hookO: { u: U[0], lead: U[1] } }; }
  return null; }

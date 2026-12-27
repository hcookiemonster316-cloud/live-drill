// The powers' week (journey recs 38 and 41; owner's calls 2026-12-25 and 2026-12-26: the city's powers are visibly busy,
// and every mechanic pays the player something they want). Once a week (five shifts, a work week), after you have met
// at least one of the powers inside the system (powers.js), each one you know moves its own goal one step, or loses a
// step's ground, and the week's biggest move runs in the Gazette's briefs where a cop would see it. A goal is four steps;
// the fourth changes the department for good (a line on the case file's POWERS board and a page in the Gazette).
// Whether a power moves reads what you did that week, not a dice roll:
//   Internal Affairs moves when your file stayed clean, or Croft trusts you;
//   the union and the brass pull against each other: only one moves a week, the one that thinks better of you (a tie
//     goes to the one that didn't move last week), so the overtime fight has a winner every week and never two;
//   the press moves when the Gazette carried something from your work, or Della thinks well of you;
//   the defense bar moves when a report of yours came back clean that week, or Soto trusts you.
// Per-level perks (rec 41): where you stand with a power pays you each week, on a meter you already watch. "Thinks well
// of you" (58+) and "trusts you" (70+) each have their own, and the board says what you get.
// Loop: the city remembers -> your career grows. Reads the powers' standing (S.pow.v), the file (S.cond), the report
// record (S.stat), the Gazette (S.gzB); feeds standing, district trust, RP, the Gazette and the POWERS board.
// Cheap: plain data and one function a week; nothing draws or ticks here.
// Save keys: S.pow.wk (the week last turned), S.pow.g (each goal's step), S.pow.last (who moved last week and how),
// S.pow.w0 (the week's starting counts).
export const WEEK = 5;
// each power's goal: four steps forward, and what a lost week looks like
export const TRACK = {
  ia: { goal: 'early review for every district', steps: ['IA posts its complaint numbers on the roll call board, the first time in years.', 'Lt. Croft starts an early review: a sergeant can send an officer in to talk before a complaint is ever filed.', 'IA\'s closing times run in the Ledger. Most complaints close inside a month now.', 'The department adopts Croft\'s early review in every district.'],
    lost: 'IA\'s backlog grew by a dozen files this week. Lt. Croft worked Saturday.', head: ['Complaints Close Faster', 'Internal Affairs says its early review is now department policy.'] },
  union: { goal: 'a fair rotation in the contract', steps: ['The union posts the overtime list by seniority on the hall door.', 'Officer Kerrigan gets a seat on the scheduling committee.', 'The festival rotation is printed in the new contract draft.', 'The new contract puts a fair overtime rotation in writing.'],
    lost: 'The union hall\'s vote on the rotation failed by six. Kerrigan says next month.', head: ['Police Contract Signed', 'Overtime now goes by a posted rotation, the union and the city say.'] },
  brass: { goal: 'the river detail fully staffed', steps: ['Deputy Chief Hollis moves two desk officers to the river detail.', 'The city council hears Hollis\'s overtime memo, the one she writes every March.', 'Half the festival overtime comes back in the city budget.', 'The river detail is fully staffed for the season, every weekend.'],
    lost: 'The council tabled the overtime memo again. Hollis filed the copy with the others.', head: ['River Detail Fully Staffed', 'The city restores festival overtime after four years of requests.'] },
  press: { goal: 'pursuit numbers posted every month', steps: ['The Ledger starts a weekly police blotter with the PIO\'s numbers.', 'Della Marsh files a records request for the department\'s pursuit logs.', 'The Ledger\'s pursuit series runs four Sundays in a row.', 'The department now posts its pursuit numbers every month.'],
    lost: 'The PIO stopped returning the Ledger\'s calls this week. Della wrote about that instead.', head: ['Pursuit Numbers Go Public', 'After a Ledger series, the department will post them monthly.'] },
  def: { goal: 'clean reports taught at the academy', steps: ['Soto\'s wall of reports gets a second row.', 'The public defender\'s office starts a report-writing night that cadets can attend.', 'A judge on Justice Row cites "times, names and what was seen" from the bench.', 'The bar and the academy put clean reports in the cadet curriculum.'],
    lost: 'A case on Justice Row fell apart on a report with no times in it. Soto pinned it to the other wall.', head: ['Reports Join the Curriculum', 'The academy and the defense bar agree on what a clean report needs.'] } };
const NAME = { ia: 'Internal Affairs', union: 'The union', brass: 'The brass', press: 'The press', def: 'The defense bar' };
// the perks, by level: what you get each week, and the line the board shows
export const PERK = {
  ia: [{ at: 58, line: 'A clean week: +2 standing', fx: { stand: 2, clean: 1 } }, { at: 70, line: 'Croft signs your clean week: +4 standing', fx: { stand: 4, clean: 1 } }],
  union: [{ at: 58, line: 'The delegate\'s comp slip: +15 RP a week', fx: { rp: 15 } }, { at: 70, line: 'First pick at the overtime board: +30 RP a week', fx: { rp: 30 } }],
  brass: [{ at: 58, line: 'Hollis notes your hours: +2 standing', fx: { stand: 2 } }, { at: 70, line: 'Named in the command memo: +3 standing, +15 RP', fx: { stand: 3, rp: 15 } }],
  press: [{ at: 58, line: 'Your good calls make the blotter: +3 trust here', fx: { trust: 3 } }, { at: 70, line: 'The Ledger quotes you by name: +5 trust here', fx: { trust: 5 } }],
  def: [{ at: 58, line: 'Soto\'s wall: +15 RP when a report holds', fx: { rp: 15, held: 1 } }, { at: 70, line: 'Reports read once, not twice: +30 RP when one holds', fx: { rp: 30, held: 1 } }] };
// A won goal changes the game's rules, not just the board (Journey8 below-bar note): won(S, k) is read where the rule
// lives. IA: an owned first-step wrong is an early review, a talk instead of a reprimand (conduct.js decide, once in ten
// shifts); the union: the last call's overtime is paid by the posted rotation, 45 RP instead of 25 (game.js); the
// brass: the river detail is staffed, so backup is sent sooner (game.js bkWait x .6); the press: a chase ended safely
// counts in the monthly numbers, +3 trust in your district (game.js pursuit debrief); the defense bar: the curriculum
// lets you strike one wrong sentence on an incident report and write it again (epic.js report).
export const won = (S, k) => ((((S || {}).pow || {}).g || {})[k] || 0) >= 4;
// The week in person (Journey8 below-bar note: the week was a Gazette brief and a board line). The power whose move was
// the week's biggest posts it where it lives, and its face is there for the rest of the week, indoors: Croft at the roll
// call board, Kerrigan at the hall door, Hollis by the overtime board, Della at the diner counter, Soto at his wall.
// Walk in and they tell you what moved it and what moves it next week (the lever), or, once it's won, the new rule.
// who: the face; act: what they're doing; moved/lost/won: what they say.
export const NOTE = {
  ia: { who: 'iacroft', act: 'Lt. Croft is pinning this week\'s complaint numbers to the roll call board.',
    moved: 'A clean week from people like you is a file I never have to open. That\'s the whole of how this moves.', lost: 'Too many files and not enough weeks. One clean week from you is one fewer on my desk.',
    won: 'It\'s policy now. Own a small mistake before I find it, and it\'s a talk in my office, not a reprimand. Once.' },
  union: { who: 'kerrigan', act: 'Officer Kerrigan is taping a sheet to the union hall door, by the overtime board.',
    moved: 'The hall counts who stands with us over the front office. This week it was us. Keep it that way.', lost: 'The brass had the better week. Next week\'s ours, if the people on this list stand with the hall.',
    won: 'It\'s in the contract. Overtime goes by the posted list now, and the list pays in full. Take the last call.' },
  brass: { who: 'hollis', act: 'Deputy Chief Hollis is reading a memo by the overtime board, a copy in her hand for the wall.',
    moved: 'Hours logged as worked. Every one of them goes in my memo, and the memo is finally working.', lost: 'Tabled again. I\'ll write it again in March. Give me a week of hours I can count.',
    won: 'The river detail is staffed. When you call for a second unit now, there\'s one close enough to come.' },
  press: { who: 'marsh', act: 'Della Marsh has this morning\'s Ledger folded open on the counter, her pen on the briefs.',
    moved: 'Something from your work made the paper this week. Readers notice that more than you think.', lost: 'Nothing I could print from the street this week. Give me something on the record, through the PIO.',
    won: 'The numbers go up on the first of every month. End a chase safely, and the whole city reads it.' },
  def: { who: 'soto', act: 'Attorney Soto is pinning a report to the wall behind his desk, squaring it with the others.',
    moved: 'A report of yours held up this week. That\'s how a wall gets a second row, cadet.', lost: 'No report of yours came back this week. Write me one I can\'t argue with, and I\'ll pin it.',
    won: 'It\'s in the curriculum. Get a sentence wrong on a report and you strike it and write it again, once.' } };
// the lines for a notice: what they're doing, what moved, what they say, and what your standing gets you
export function noteLines(S, k, v, kind, line) { const N = NOTE[k]; if (!N) return null; const p = perkOf(k, v), q = nextPerk(k, v), out = [['narr', N.act]];
  if (kind === 'moved') out.push(['narr', line]);
  out.push([N.who, kind === 'won' || kind === 'held' ? N.won : kind === 'lost' ? N.lost : N.moved]);
  out.push(['@think', p ? 'Where you stand with ' + NAME[k].replace(/^The /, 'the ') + ' pays: ' + p.line.charAt(0).toLowerCase() + p.line.slice(1) + '.' : q ? 'If ' + NAME[k].replace(/^The /, 'the ') + ' thought better of you (' + q.at + '), it would pay: ' + q.line.charAt(0).toLowerCase() + q.line.slice(1) + '.' : 'The week moved without you. Next week doesn\'t have to.']);
  return out; }
export const perkOf = (k, v) => { const L = PERK[k] || []; let p = null; L.forEach((x) => { if (v >= x.at) p = x; }); return p; };
export const nextPerk = (k, v) => (PERK[k] || []).find((x) => v < x.at) || null;
const fileN = (S) => (((S.cond || {}).file) || []).filter((x) => x && x.sev > 0).length;
const st = (S, k) => ((S.stat || {})[k] || 0);
// one week's turn: who moves, what it posts, what it pays. v(k) is a power's standing; met is the list of powers you know
export function weekTurn(S, v, met, H) { const r = S.pow, wk = Math.floor(st(S, 'shifts') / WEEK); if (r.wk === wk) return null;
  const snap = () => ({ file: fileN(S), rp: st(S, 'reportPerfect'), gz: ((S.gzB || []).slice(-1)[0] || [''])[0] }), w0 = r.w0 || snap(), first = r.wk == null; r.wk = wk;
  if (first) { r.w0 = snap(); return null; } /* the first look only sets the week's starting counts */
  const g = r.g = r.g || {}, last = r.last || {}, clean = fileN(S) === w0.file, held = st(S, 'reportPerfect') > w0.rp, inPaper = ((S.gzB || []).slice(-1)[0] || [''])[0] !== w0.gz;
  const ub = met.indexOf('union') >= 0 && met.indexOf('brass') >= 0 ? (v('union') > v('brass') ? 'union' : v('brass') > v('union') ? 'brass' : last.ub === 'union' ? 'brass' : 'union') : null;
  const fwd = { ia: clean || v('ia') >= 70, union: ub ? ub === 'union' : v('union') >= 50, brass: ub ? ub === 'brass' : v('brass') >= 50, press: inPaper || v('press') >= 58, def: held || v('def') >= 70 };
  const moves = [], pay = { stand: 0, rp: 0, trust: 0, lines: [] };
  met.forEach((k) => { const T = TRACK[k]; if (!T) return; const n = g[k] || 0;
    if (n >= 4) { moves.push({ k, n, done: 1, line: NAME[k] + ' holds what it won: ' + T.goal + '.' }); }
    else if (fwd[k]) { g[k] = n + 1; moves.push({ k, n: n + 1, line: T.steps[n], won: n + 1 === 4 }); }
    else moves.push({ k, n, lost: 1, line: T.lost });
    const p = perkOf(k, v(k)) || ((r.ally || {})[k] != null ? (PERK[k] || [])[0] : null); if (!p) return; const f = p.fx; if (f.clean && !clean) return; if (f.held && !held) return;
    pay.stand += f.stand || 0; pay.rp += f.rp || 0; pay.trust += f.trust || 0; pay.lines.push(NAME[k] + ': ' + p.line.split(':')[0].toLowerCase()); });
  r.last = { wk, ub, moves: moves.map((m) => [m.k, m.n, m.lost ? 'lost' : m.done ? 'held' : 'moved', m.line]) };
  // the week's biggest move goes in the Gazette's briefs: a goal won, else a step forward, else a lost week
  const top = moves.find((m) => m.won) || moves.find((m) => !m.lost && !m.done) || moves.find((m) => m.lost);
  if (top) { const G = (S.gzB = S.gzB || []), T = TRACK[top.k], b = top.won ? T.head : [NAME[top.k] + (top.lost ? ', a Lost Week' : ', Week by Week'), top.line]; if (!G.some((x) => x[0] === b[0] && x[1] === b[1])) { G.push(b.slice()); while (G.length > 3) G.shift(); } }
  // the perks: standing and trust on the meters you watch, RP through the award (it flies to the meter)
  if (pay.stand) { const c = S.cond = S.cond || {}; c.standing = Math.min(100, (c.standing == null ? 70 : c.standing) + pay.stand); }
  if (pay.trust && H && H.W) { const W = H.W(), d = W && W.did; if (d != null) { S.trust = S.trust || {}; S.trust[d] = Math.min(100, (S.trust[d] == null ? 50 : S.trust[d]) + pay.trust); } }
  if (pay.rp && H && H.award) H.award(pay.rp, 'the powers\' week');
  r.epi = epiRows(S, v, met); /* the finale's lines for the powers (finale.js reads S.pow.epi, so the boot never loads this) */
  r.w0 = snap(); /* after the week's own brief, so next week counts only what you did */
  return { moves, pay, top }; }
// the board's line for a power: where its goal stands this week and what your standing gets you
export function boardLine(S, k, v) { const r = S.pow || {}, n = (r.g || {})[k] || 0, T = TRACK[k], m = ((r.last || {}).moves || []).find((x) => x[0] === k), p = perkOf(k, v) || ((r.ally || {})[k] != null ? (PERK[k] || [])[0] : null), q = nextPerk(k, v);
  return (T ? (n >= 4 ? 'Won: ' + T.goal : 'Goal: ' + T.goal + ', step ' + n + ' of 4' + (m && m[2] === 'lost' ? ' (lost ground last week)' : '')) : '') + (p ? ' · You get: ' + p.line : q ? ' · At ' + q.at + ': ' + q.line : ''); }
// the season finale's word on each power you know (journey 57): where its goal ended and what it thinks of you, written
// from the week's turn so the finale (in the boot) needs only the saved lines
const ICON = { ia: '📋', union: '🛡', brass: '⭐', press: '📰', def: '⚖' };
const FACE = { ia: 'Lt. Croft', union: 'Officer Kerrigan', brass: 'Deputy Chief Hollis', press: 'Della Marsh', def: 'Attorney Soto' };
export function epiRows(S, v, met) { const g = (S.pow || {}).g || {};
  return met.filter((k) => TRACK[k]).map((k) => { const n = g[k] || 0, x = v(k), T = TRACK[k];
    const goal = n >= 4 ? 'Won: ' + T.goal + '. ' : n >= 2 ? 'Halfway to ' + T.goal + ', still pushing. ' : 'Still fighting for ' + T.goal + '. ';
    const you = x >= 70 ? FACE[k] + ' asks for you by name.' : x >= 58 ? FACE[k] + ' thinks well of you.' : x >= 43 ? FACE[k] + ' knows your name, and that\'s all.' : FACE[k] + ' would rather you were someone else.';
    return [ICON[k], NAME[k], goal + you]; }); }

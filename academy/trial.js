// Arc IV, The People v. Victor Lassiter (STORYARCS.md section 2; the court case quest type, section 7). Two stages on
// Justice Row after the Gray Sedan's turning point. One: the State Attorney's office goes through your report and
// evidence log, and the defense's 1 a.m. motions name every soft spot in it, all of them choices you made chapters ago
// (the TV handed back without photos, the bribe card heard but never logged, nine o'clock on one source). You can put a
// soft spot in writing yourself, or not; and you can check Ray's story one more time, if you ever heard it. Two: Castillo
// testifies first, then you take the stand, and the defense reads your choices back to you. Ray, who said Vic was never
// late, testifies for the defense unless you checked his story twice: a betrayal you set up two chapters ago.
// Three verdicts: convicted on every count, a plea on the property counts, or Lassiter walks and comes back as a rival.
// The move outside policy (fill the gap in the report from memory, as if you'd written it then) never pays: it is the
// one thing that turns a soft spot into a collapse.
// Loop: the city remembers -> your career grows. Reads the main story's flags (story.js), the facts (Justice Row's
// lessons gate the cross-examination); feeds S.ever (Lassiter's, Hattie's and Ray's fates, a policy at roll call, the
// Gray Coats), the hooks ledger and the Gazette. Lazy: arcs.js loads it when the trial opens. Plays as dialogue.
import { onSet } from './arcsets.js';
import { allFacts } from './learn.js';

// the soft spots: [flag that makes it, flag that closes it, what the defense says, the honest answer, the bad answer]
export const SOFT = [
  ['gaveTV', 'tvPhotos', 'tv', 'Officer, you handed the television back to its owner the same day. So there is no television in evidence, is there?', 'No. I returned it to its owner. I should have photographed it first.', 'It was handled by the book.'],
  ['heardOffer', 'cardLogged', 'card', 'You say my client offered you money. Where is that card now? Not in any evidence log I\'ve seen.', 'It isn\'t logged. I heard the offer and wrote the time, and I didn\'t log the card.', 'It was all logged properly.'],
  ['', 'nineTwice', 'nine', 'You went to the courthouse at nine because of one piece of paper. One. Is that your investigation?', 'One source for nine o\'clock, and I said so in my report.', 'We had plenty of sources.']];
export const softSpots = (F) => SOFT.filter((x) => (!x[0] || F[x[0]]) && !F[x[1]]);
// Ray holds if you heard him and checked his story against someone else's; the defense gets him otherwise
export const rayHolds = (F) => !!(F.n4ray && (F.n4greer || F.n4wells));
// the stand's two procedure questions, written for this trial (Arcs4's note): Halloran asks them the way a defense lawyer
// would, to make the cadet doubt the stand, and each is the book's own fact (facts_fa.json: survival stress in Lesson 12,
// Justice Row's; s. 776.05 in Lesson 1). Wrong options are real neighbours from the same pages (a proven threat; s.
// 776.07's escape clause), so only someone who knows the line word for word is sure. The answer counts toward its fact.
export const TRIAL_QS = [
  { at: 'Survival stress is the body and mind\'s response to a perceived threat', stem: 'My client never raised a hand. So there was nothing to be stressed about, was there? Tell the jury, Officer: survival stress is the body\'s response to what?',
    opts: ['A perceived threat', 'A proven threat', 'A spoken threat', 'A visible threat'], c: 0 },
  { at: 'Section 776.05, F.S., justifies an officer\'s force in two general areas', stem: 'He walked out of that courthouse with you, quietly. Remind the jury: section 776.05 lets an officer use force in two general areas. Which two?',
    opts: ['Making an arrest, and defending yourself or others', 'Making an arrest, and preventing an escape from jail', 'Defending yourself, and protecting public property', 'Preventing a crime, and defending yourself or others'], c: 0 }];
function qs(H) { let all = []; try { all = allFacts() || []; } catch (e) {} const out = [];
  for (const w of TRIAL_QS) { const f = all.find((x) => x.text.indexOf(w.at) === 0); if (!f) continue; const order = w.opts.map((_, i) => i).sort(() => Math.random() - .5);
    out.push({ id: 'TR' + f.id, fid: f.id, kind: 'fact', own: 1, les: f.les, stem: w.stem, opts: order.map((i) => w.opts[i]), c: order.indexOf(w.c), multi: false, ex: f.text, pg: f.pg, fact: f.text }); }
  return out; }
const META = { kind: 'trial', place: 'Justice Row', mood: 'tense', cast: { tr_ada: { name: 'ADA Okonjo', want: 'a case that holds', fear: 'a surprise on cross', hides: 'that she has two other trials this week' }, tr_def: { name: 'Mr. Halloran', want: 'one doubt', fear: 'a witness who admits the gap first', hides: 'who is paying him' } } };

export function runTrial(H, tr, n, hookQ, done) {
  const F = H.S.flags || {}, say = (id, o) => (H.sayAs ? H.sayAs(id, o) : id), run = (l, cb, st) => H.dialogue(l, cb, { kicker: 'THE PEOPLE V. VICTOR LASSITER · ' + (n === 1 ? 'DISCOVERY' : 'THE STAND'), ts: META, set: st });
  const ADA = say('tr_ada', { name: 'ADA Okonjo', icon: '⚖️', role: 'State Attorney\'s Office' }), DEF = say('tr_def', { name: 'Mr. Halloran', icon: '💼', role: 'For the defense' }), RAY = say('tr_ray', { name: 'Bondsman Ray', icon: '📄', role: 'Freedom Bail Bonds' });
  const soft = softSpots(F);
  if (n === 1) { const lines = [['narr', 'The State Attorney\'s Office, 7 a.m. Three motions from the defense are stacked on the desk, each one time-stamped after midnight.'],
      [ADA, soft.length ? 'Your report is good. It isn\'t perfect, and Halloran found the places it isn\'t. ' + soft.length + (soft.length === 1 ? ' of them.' : ' of them.') : 'Your report is clean. Halloran looked hard, filed three motions, and found nothing in it to stand on.', { ks: { topic: 'report', learn: 'soft:' + soft.length } }]];
    if (soft.length) lines.push([ADA, 'He\'ll ask about ' + soft.map((x) => ({ tv: 'the television', card: 'the card', nine: 'nine o\'clock' })[x[2]]).join(', ') + '. What do you want the jury to hear first?', { ks: { topic: 'report' } }],
      ['choice', [{ t: 'Write a supplemental: exactly what happened, gaps and all', fx: () => { tr.disc = 1; }, reply: [[ADA, 'Good. I\'ll disclose it today. A gap you admit is a gap. A gap he finds is a lie.']] },
        { t: 'Leave the report as it is and see if he raises it', reply: [[ADA, 'He will. He filed a motion about it at one in the morning.']] },
        { t: 'Add the missing details from memory, as if written then', fx: () => { tr.tamper = 1; }, reply: [[ADA, '...I didn\'t hear that. A report written after the fact, dated before it, is the end of your case and your badge. Write the supplemental. Date it today.'], ['fx', () => { tr.disc = 1; }]] }].sort(() => Math.random() - .5), 'The soft spots']);
    lines.push([ADA, 'One more thing. Halloran put Bondsman Ray on his witness list. "Never late once," he\'ll say.', { ks: { topic: 'ray', bridge: 1, learn: 'ray:defense' } }]);
    if (F.n4ray) lines.push(['choice', [{ t: 'Walk down to Freedom Bail Bonds and go through Ray\'s book with him', fx: () => { tr.recheck = 1; }, reply: [[RAY, 'You want the dates? Fine. Here. ...Huh. He was late, that Tuesday. Twice that month. I never wrote it down as late.'], ['@think', 'Two sources now, if Greer\'s log says the same.']] },
        { t: 'Leave Ray alone. He told you what he knows', reply: [[ADA, 'Then we\'ll hear it in court with everybody else.']] }], 'Ray']);
    else lines.push(['@think', 'You never talked to Ray. Whatever he says, you\'ll hear it for the first time on the stand.']);
    run(lines, () => { const q = hookQ('tr1'); if (q) run([['narr', q]], () => done()); else done(); }, onSet('office', 'State Attorney\'s Office', lines, { day: 1 })); return; } /* seven in the morning, across the ADA's desk (arcsets.js) */
  // the stand
  const Q = qs(H), holds = rayHolds(F) || (tr.recheck && (F.n4greer || F.n4wells)), seq = [['narr', 'Courtroom 3. Castillo testifies first. She keeps her hands flat on the rail the whole time, and when Halloran says "week nine," she doesn\'t move them.'],
    ['narr', 'Then the bailiff says your name.'], [DEF, 'Officer, let\'s start with your report. You wrote it yourself? Every word?', { ks: { topic: 'report' } }]];
  let held = 0; soft.forEach((x) => { seq.push([DEF, x[3], { ks: { topic: x[2], bridge: 1 } }], ['choice', [{ t: x[4], fx: () => { held++; }, reply: [['narr', tr.disc ? 'The jury already heard it from the State this morning. Halloran moves on faster than he wanted to.' : 'A juror writes something down. Halloran lets it sit, then moves on.']] }, { t: x[5], reply: [[DEF, 'Then you won\'t mind if I show the jury the log. ...No entry. Nothing further on that.']] }].sort(() => Math.random() - .5), 'Halloran waits']); });
  seq.push([DEF, 'A few questions about procedure, Officer. Take your time.', { ks: { topic: 'procedure', bridge: 1 } }]); Q.forEach((q) => seq.push(['q', q, DEF]));
  seq.push(holds ? [RAY, '(on the stand, for the defense) Never late once, I told the officer. Then the officer made me check the book. He was late. Twice that month. I\'m sorry, Vic.', { ks: { topic: 'ray', bridge: 1 } }] : [RAY, '(on the stand, for the defense) Two years, Vic ran my paper. Never late once. That officer never asked me twice.', { ks: { topic: 'ray', bridge: 1 } }]);
  run(seq, (r) => { const right = Q.length ? ((r && r.right) || 0) : 2, weak = soft.length + (tr.disc ? 0 : soft.length - held) /* each soft spot costs one; hidden and denied on the stand, two */ + (holds ? 0 : 1) + (right < 1 ? 1 : 0) + (tr.tamper ? 2 : 0);
    tr.ray = holds ? 'held' : 'betray'; tr.v = weak <= 0 ? 'convicted' : weak === 1 ? 'plea' : 'walks'; tr.right = right; done(); }, onSet('courtroom', 'County Courthouse', seq)); /* the stand, in Courtroom 3 (arcsets.js) */
}

// the turning point (arcs.js lands it): three verdicts, and Ray's betrayal on any of them
export function trialClimax(tr) {
  const v = tr.v || 'plea', bet = tr.ray === 'betray', kind = v === 'convicted' ? (bet ? 'cost' : 'win') : v === 'plea' ? 'trade' : (bet ? 'betrayal' : 'loss');
  const rows = [v === 'convicted' ? ['who', 'Victor Lassiter: convicted on every count. He asked the bailiff for paper and a pen.'] : v === 'plea' ? ['who', 'Victor Lassiter took a plea on the property counts. A year, maybe less, in a halfway house.'] : ['who', 'Victor Lassiter walked out the front door of the courthouse and waved at your car.'],
    bet ? ['link', 'Ray testified for the defense: "never late once." You heard him once, two chapters ago, and never checked.'] : ['link', 'Ray told the jury he checked his book because you asked him to. Vic was late, twice that month.'],
    v === 'convicted' ? ['rule', 'Roll call has a new rule for every cadet after you: photograph property before it goes back to its owner.'] : ['rule', 'The evidence log gets a second signature line. Castillo read the memo out at roll call without looking at you.'],
    ['fac', v === 'walks' ? 'The Gray Coats got their patron back. Witnesses on Justice Row will feel it.' : 'The Gray Coats lost the man who paid for the flowers.'],
    ['who', v === 'convicted' ? 'Hattie is retiring, proud. She stamped her last card the day of the verdict.' : 'Hattie is staying one more year, "to keep an eye on it."']];
  if (v === 'convicted' && !bet) rows.push(['you', 'You testified, and every word held.']);
  return { id: 'arc4', arc: 'The Gray Sedan · Arc IV', title: v === 'convicted' ? 'Every Count' : v === 'plea' ? 'The Property Counts' : 'Not Guilty', kind, at: 'Clerk of Court', d: 4, col: v === 'walks' ? '#94a3b8' : '#fde68a', br: v, brx: { v, ray: tr.ray },
    line: v === 'convicted' ? 'Justice Row, the afternoon of the verdict. Hattie\'s window has a hand-lettered card in it. The courthouse steps are empty of lilies.' : v === 'plea' ? 'Justice Row, the afternoon of the plea. The courtroom empties fast. Nobody looks at anybody.' : 'Justice Row, the afternoon of the verdict. Lassiter stops on the courthouse steps, puts his sunglasses on, and looks straight at your car.',
    sign: v === 'convicted' ? ['HATTIE', 'RETIRED PROUD'] : ['CLERK', 'ONE MORE YEAR'], place: [{ d: 4, at: 'Clerk of Court', sign: v === 'convicted' ? 'HATTIE' : 'CLERK', sub: v === 'convicted' ? 'RETIRED PROUD' : 'ONE MORE YEAR', col: v === 'convicted' ? '#fde68a' : '#cbd5e1' }],
    fac: [['graycoats', v === 'walks' ? 2 : -2, v === 'walks' ? 'rising' : 'split']], who: { lassiter: v === 'convicted' ? 'prison' : v === 'plea' ? 'halfway' : 'free', hattie: v === 'convicted' ? 'retired' : 'stays', ray: bet ? 'defense' : 'state' },
    you: v === 'convicted' && !bet ? ['Testified Clean'] : [], flags: [v === 'convicted' ? 'arcRuleTV' : 'arcRuleSign', bet ? 'arcRayBetray' : 'arcRayHeld', v === 'walks' ? 'arcVicFree' : v === 'convicted' ? 'arcHattieRetired' : 'arcVicPlea'],
    gz: v === 'convicted' ? ['Lassiter Convicted on Every Count', 'The arresting cadet\'s report holds up on cross', 'The man in sunglasses was convicted on every count. The defense attacked the arresting officer\'s report for an afternoon and found nothing it could use.'] : v === 'plea' ? ['Lassiter Pleads to Property Counts', 'A year, and the bribery charge dropped', 'Victor Lassiter pleaded guilty to the property counts in exchange for dropping the rest. Prosecutors cited gaps in the evidence log.'] : ['Lassiter Walks', 'Jury acquits after the defense picks apart the evidence', 'Victor Lassiter was found not guilty. Jurors said the arresting officer was honest, and the paperwork wasn\'t enough.'],
    radio: v === 'walks' ? 'All units, for the log: Victor Lassiter was released from the courthouse at 4:10. He is not wanted. He is not to be harassed.' : 'Justice Row, for the log: the Lassiter trial is over. ' + (v === 'convicted' ? 'Convicted, every count.' : 'A plea on the property counts.'),
    rows, hook: v === 'convicted' ? 'tr4c' : v === 'plea' ? 'tr4p' : 'tr4w' };
}

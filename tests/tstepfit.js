// a story step's question fits the step (owner's screenshot, 2026-12-20: Dot, asked about the fire behind the Night Owl,
// put the steps of backing up a patrol car to you). Node only. For every quest chain and story step with a fact check
// (the four tales, the sedan story's side cases, sagas, side quests, act two) and every course's facts for its lesson,
// the split in stepfit.js asks in the scene only facts that share a topic with the step (its goal, place, speaker's
// words), and game.js's playStepQ uses that split. Prints the audit: how many steps ask in the scene, how many go over
// the course afterwards. The step-order question renders as a tap-in-order tray, not four arrow chains.
const fs = require('fs'), path = require('path'), A = path.join(__dirname, '../academy/');
(async () => { const errs = []; const SF = await import('../academy/stepfit.js');
  const courses = fs.readdirSync(A).filter((f) => /^facts(_\w+)?\.json$/.test(f)).map((f) => ({ f, d: JSON.parse(fs.readFileSync(A + f, 'utf8')) }));
  const factsOf = (d, les) => d.f.map((x) => ({ les: x[0], text: x[1] })).filter((x) => x.les === les);
  const steps = [];
  const add = (src, list) => { for (const ch of list || []) for (const st of ch.steps || []) if (st.quiz) steps.push({ src: src + ': ' + (ch.title || ch.id || '?'), st }); };
  for (const f of ['tale_fire.js', 'tale_hour.js', 'tale_staged.js']) { try { const m = await import('../academy/' + f); add(f, m.CHAPTERS); } catch (e) { errs.push(f + ' did not load: ' + e.message); } }
  for (const [f, keys] of [['sagas.js', ['SAGAS']], ['sidequests.js', ['SIDE2']], ['story.js', ['SIDE', 'CHAPTERS']], ['act2.js', null]]) { try { const m = await import('../academy/' + f); for (const k of keys || Object.keys(m)) if (Array.isArray(m[k])) add(f + ' ' + k, m[k]); } catch (e) { console.log('  (skipped ' + f + ': ' + e.message.slice(0, 60) + ')'); } }
  let inScene = 0, moved = 0, none = 0, n = 0;
  for (const { src, st } of steps) for (const c of courses) { const fs0 = factsOf(c.d, st.quiz.les); if (!fs0.length) continue; n++;
    const sp = SF.splitFacts(st, fs0), tg = SF.tagsOf(SF.stepText(st));
    for (const q of sp.mid) if (!SF.fits(tg, q)) errs.push(src + ' / ' + st.goal + ' (' + c.f + '): a fact asked in the scene does not fit it: ' + q.text.slice(0, 80));
    if (sp.mid.length) inScene++; else moved++; if (!tg.size) none++; }
  // the owner's case: Dot and the fire, with the driving course: no backing-up step in her mouth
  const fire = (await import('../academy/tale_fire.js')).CHAPTERS[0].steps.find((s) => s.who === 'dot'), vo = courses.find((c) => /_vo/.test(c.f));
  if (!fire) errs.push('Dot\'s step in Smoke Downtown not found');
  else { const tg = SF.tagsOf(SF.stepText(fire)); if (!tg.has('fire')) errs.push('Dot\'s step is not tagged fire: ' + [...tg].join(','));
    if (SF.fits(tg, { text: 'Backing up: foot on the brake, shift into reverse, turn your upper body to the right, look out the rear window and scan, release the brake and back up slowly.' })) errs.push('a backing-up fact fits Dot\'s fire step');
    if (vo) { const sp = SF.splitFacts(fire, vo.d.f.map((x) => ({ les: x[0], text: x[1] })).filter((x) => x.les === fire.quiz.les)); for (const q of sp.mid) if (/back(ing)? up|reverse|rear window/i.test(q.text)) errs.push('Dot asks a backing-up fact: ' + q.text.slice(0, 80)); } }
  // the wiring: playStepQ splits the facts, and the order question is a tray
  const G = fs.readFileSync(A + 'game.js', 'utf8'), V = fs.readFileSync(A + 'variety.js', 'utf8');
  if (!/splitFacts\(st, L\.pickFacts\(/.test(G)) errs.push('playStepQ does not split the step\'s facts by fit');
  if (!/rc: \{ kind: 'order'/.test(V)) errs.push('the step-order question is not a tap-in-order tray');
  console.log(steps.length + ' steps with a fact check, ' + n + ' step-course pairs: ' + inScene + ' ask in the scene, ' + moved + ' go over the course afterwards, ' + none + ' with no topic words');
  if (errs.length) { console.log('ERRORS ' + [...new Set(errs)].join('\n')); process.exit(1); } console.log('no errors');
})();

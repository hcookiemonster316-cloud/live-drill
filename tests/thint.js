// the hint ladder and options unlocked by mastery (interaction recs 99, 27): a question offers three hints (the topic,
// then a wrong answer struck, then another); a hinted right answer keeps no combo; a mastered fact makes the by-the-book
// way sharper and marks it, and an unmastered lesson leaves it alone
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:8765/academy/?mock&skiptitle');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 3000, calls: 30, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 2 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 }); await a.waitForTimeout(1500);
  await a.evaluate(() => { window.__pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); window.__pc.late.unpause(); });
  await a.evaluate(() => window.__pc.dlg([['q', { stem: 'Which comes first at a crash scene?', opts: ['Scene safety', 'Witness names', 'Photos of damage', 'Tow request'], c: 0 }]]));
  await a.waitForSelector('.dlgHintB', { timeout: 6000 }).catch(() => errs.push('no hint button on a question'));
  if (await a.$('.dlgHintB')) { await a.click('.dlgHintB'); await a.waitForTimeout(150); const t1 = await a.evaluate(() => (document.querySelector('.dlgHintT') || {}).textContent || ''); console.log('hint 1:', t1); if (!/^Think about/.test(t1)) errs.push('the first hint gave no topic');
    await a.click('.dlgHintB'); await a.waitForTimeout(150); await a.click('.dlgHintB').catch(() => {}); await a.waitForTimeout(150);
    const st = await a.evaluate(() => ({ struck: document.querySelectorAll('.dlgOpts.q .struck').length, right: !document.querySelector('.dlgOpts.q [data-k="0"]').disabled, btn: !!document.querySelector('.dlgHintB') })); console.log('after three hints', JSON.stringify(st));
    if (st.struck !== 2) errs.push('hints 2 and 3 did not strike two wrong answers'); if (!st.right) errs.push('a hint struck the right answer'); if (st.btn) errs.push('the hint button stayed after the last hint');
    await a.click('.dlgOpts.q [data-k="0"]'); await a.waitForTimeout(500); for (let i = 0; i < 12 && await a.evaluate(() => document.getElementById('dlg').classList.contains('on')); i++) { await a.evaluate(() => { const d = document.getElementById('dlg'), x = d.querySelector('.dlgOpts [data-k]:not([disabled])'); if (x) x.click(); else d.click(); }); await a.waitForTimeout(300); } }
  // mastery
  const m = await a.evaluate(() => { const pc = window.__pc, fs = pc.late.factList([0]); const mk = () => ['choice', [{ t: 'Talk', eff: 'quiet', reply: [] }, { t: 'By the Book: explain the law', eff: 'direct', reply: [['cit', 'Hold on, you can\'t just walk up!'], ['choice', []], ['narr', 'ok']] }]];
    pc.S.facts = {}; const no = pc.late.masteredOpt(mk(), { les: 0, title: 't' }, 'cit'); fs.forEach((f) => { pc.S.facts[f.id] = 1; }); const yes = pc.late.masteredOpt(mk(), { les: 0, title: 't' }, 'cit');
    return { facts: fs.length, before: !!no[1][1].mast, after: !!yes[1][1].mast, t: yes[1][1].t, reply: yes[1][1].reply.map((l) => l[0]) }; });
  console.log('mastery', JSON.stringify(m)); if (!m.facts) errs.push('no facts for lesson 0'); if (m.before) errs.push('the sharp option showed without mastery'); if (!m.after) errs.push('mastery did not sharpen the option');
  if (m.reply && (m.reply.includes('choice') || m.reply.includes('cit'))) errs.push('the argument stayed in the sharp option'); if (m.reply && m.reply[0] !== '@think') errs.push('the fact is not recalled in the sharp option');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();

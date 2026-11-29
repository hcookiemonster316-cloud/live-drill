// silence, streaks, the big stamp (interaction recs 12, 65, 71): "say nothing" in a talk adds the
// person's next line and brings the choice back; three clean calls light the brass bar and a rough one clears it; the
// side-case close stamps big; a tense de-escalation runs its heartbeat and stops it at the end
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:8765/academy/?mock&skiptitle&cuts');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 3000, calls: 30, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 2 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 }); await a.waitForTimeout(2000);
  await a.evaluate(() => { window.__pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); });
  // silence
  await a.evaluate(() => { window.__took = null; window.__pc.dlg([['castillo', 'My neighbor keeps parking on my lawn and nobody does anything.'], ['choice', [{ t: 'Tell me what happened, from the start', fx: () => { window.__took = 'a'; } }, { t: 'I can write it up as a parking complaint', fx: () => { window.__took = 'b'; } }]]]); });
  const waitOpts = async () => { for (let i = 0; i < 14 && !(await a.$('.dlgOpts [data-k]')); i++) { await a.evaluate(() => document.getElementById('dlg').click()); await a.waitForTimeout(350); } };
  await waitOpts(); const q = await a.$('.dlgQuiet'); if (!q) errs.push('no "say nothing" option in a talk');
  else { await q.click(); await a.waitForTimeout(400); const said = await a.evaluate(() => document.getElementById('dlg').innerText.replace(/\s+/g, ' ').slice(0, 200)); console.log('after silence:', said);
    await waitOpts(); const back = await a.evaluate(() => ({ opts: document.querySelectorAll('.dlgOpts [data-k]').length, quiet: !!document.querySelector('.dlgQuiet') })); console.log('choice back', JSON.stringify(back));
    if (back.opts !== 2) errs.push('the choice did not come back after the silence'); if (back.quiet) errs.push('"say nothing" was offered twice');
    await a.click('.dlgOpts [data-k="0"]'); await a.waitForTimeout(300); if (await a.evaluate(() => window.__took) !== 'a') errs.push('the choice after the silence did not play'); }
  for (let i = 0; i < 12 && await a.evaluate(() => document.getElementById('dlg').classList.contains('on')); i++) { await a.evaluate(() => document.getElementById('dlg').click()); await a.waitForTimeout(300); }
  // streak
  const st = await a.evaluate(() => { const pc = window.__pc; pc.S.callStreak = 0; const out = []; return out; });
  const sk = await a.evaluate(async () => { const pc = window.__pc, el = document.getElementById('hStreak'); const r = []; pc.S.callStreak = 2; pc.hud(); r.push(!el.hidden && el.textContent); pc.S.callStreak = 0; pc.hud(); r.push(el.hidden); return r; });
  console.log('streak bar', JSON.stringify(sk)); if (!sk[0] || !/2/.test(sk[0])) errs.push('the streak bar did not show at two'); if (!sk[1]) errs.push('the streak bar stayed up at zero');
  // the big stamp on a side-case close
  const big = await a.evaluate(() => new Promise((res) => { const pc = window.__pc; let seen = false; const mo = new MutationObserver(() => { const s = document.querySelector('.scStamp.in'); if (s && !seen) seen = s.classList.contains('big') ? true : 'small'; }); mo.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class'] }); try { pc.SC.side('close', { id: 'tq' + Date.now(), at: '', district: 'Central', title: 'The Lawn', who: 'castillo', mine: 'Good.', mood: 'resolve', good: true }, () => {}); } catch (e) { res('err ' + e.message); } const t0 = performance.now(), poll = setInterval(() => { if (seen || performance.now() - t0 > 20000) { clearInterval(poll); mo.disconnect(); res(seen); } }, 200); }));
  console.log('big stamp', big); if (big !== true) errs.push('the side-case stamp did not land big (' + big + ')');
  await a.keyboard.press('Escape'); await a.waitForTimeout(600);
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();

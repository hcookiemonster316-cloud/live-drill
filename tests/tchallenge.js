// difficulty that respects time (PLAN100 item 96): Settings › Challenge sets decision time, steering help and hints in
// one tap (Story, Standard, Veteran); the three stay editable after
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 800 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  const U = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=27';
  await a.goto(U); await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 99 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 });
  await a.evaluate(() => { window.__pc.closeModal(); window.__pc.settings(); });
  const pick = async (v) => { await a.click('[data-k="challenge"][data-v="' + v + '"], .seg[data-k="challenge"] [data-v="' + v + '"]').catch(async () => { await a.evaluate((v) => { const b = [...document.querySelectorAll('button')].find((x) => x.textContent.trim() === v[0].toUpperCase() + v.slice(1)); if (b) b.click(); }, v); }); await a.waitForTimeout(300); return a.evaluate(() => { const c = window.__pc.S.cfg; return { ch: c.challenge, t: c.timeX, s: c.steerAssist, h: c.hints }; }); };
  const st = await pick('story'), vet = await pick('veteran'); console.log(JSON.stringify({ st, vet }));
  if (st.ch !== 'story' || st.t !== 2 || st.s !== true || st.h !== true) errs.push('Story did not set double time, steering help and hints');
  if (vet.ch !== 'veteran' || vet.t !== 1 || vet.s !== false || vet.h !== false) errs.push('Veteran did not set normal time and no help');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();

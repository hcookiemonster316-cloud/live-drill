// the voice ladder, readable tells and interrupts (interaction recs 7, 6, 11): loud makes a hot person hotter and calm
// softens; a tell gives a short window and acting on it brings tension down; an interrupt in a talk plays its ok or
// miss lines
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:8765/academy/?mock&skiptitle');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 3000, calls: 30, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 2 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 }); await a.waitForTimeout(1500);
  await a.evaluate(() => { window.__pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); window.__pc.late.unpause(); });
  await a.evaluate(() => { const pc = window.__pc; pc.DE.start({ deesc: 'lockout', where: 'Main St', x: pc.P.x, y: pc.P.y }, () => {}); }); await a.waitForSelector('.deVoice [data-vo="loud"]', { timeout: 5000 }).catch(() => errs.push('no voice ladder in a tense talk'));
  const v = await a.evaluate(() => { const D = window.__pc.DE, st = D.state, T0 = st.T; st.T = 80; st.voice = 'calm'; const c = D.eff('calm', st); st.voice = 'loud'; const l = D.eff('calm', st); st.T = 20; const l2 = D.eff('firm', st); st.voice = 'calm'; st.T = T0; return { calm: c, loud: l, loudCool: l2 }; });
  console.log('voice', JSON.stringify(v)); if (!(v.loud > v.calm)) errs.push('a loud voice did not make it worse when they were hot');
  await a.click('.deVoice [data-vo="firm"]'); if (!(await a.evaluate(() => window.__pc.DE.state.voice === 'firm'))) errs.push('the voice buttons do not set the voice');
  await a.evaluate(() => { const D = window.__pc.DE; D.state.T = 70; D.tellNow(); }); await a.waitForSelector('#deTellB', { timeout: 3000 }).catch(() => errs.push('no tell showed'));
  if (await a.$('#deTellB')) { const t0 = await a.evaluate(() => window.__pc.DE.state.T); await a.click('#deTellB'); await a.waitForTimeout(200); const t1 = await a.evaluate(() => window.__pc.DE.state.T); console.log('tell', t0, '->', t1); if (!(t1 < t0)) errs.push('acting on the tell did not bring tension down'); }
  await a.evaluate(() => { const D = window.__pc.DE; D.state.T = 70; D.tellNow(); }); await a.waitForFunction(() => window.__pc.DE.state && window.__pc.DE.state.tellMiss === 1, null, { timeout: 9000 }).catch(() => {}); const miss = await a.evaluate(() => [window.__pc.DE.state.T, window.__pc.DE.state.tellMiss]); console.log('missed tell', JSON.stringify(miss)); if (miss[1] !== 1) errs.push('a missed tell did not count');
  await a.evaluate(() => document.getElementById('deLeave').click()); await a.waitForTimeout(400); await a.evaluate(() => { window.__pc.closeModal(); window.__pc.late.unpause(); });
  // an interrupt
  await a.evaluate(() => { window.__ok = null; window.__pc.dlg([['castillo', 'Watch them.'], ['interrupt', { say: 'He balls a fist.', act: 'Step between them', ok: [['narr', 'OK path.']], miss: [['narr', 'MISS path.']], fx: (ok) => { window.__ok = ok; } }]]); });
  for (let i = 0; i < 10 && !(await a.$('.dlgInt')); i++) { await a.evaluate(() => document.getElementById('dlg').click()); await a.waitForTimeout(250); }
  if (!(await a.$('.dlgInt'))) errs.push('the interrupt did not show'); else { await a.click('.dlgInt'); await a.waitForTimeout(300); const ok = await a.evaluate(() => [window.__ok, document.getElementById('dlg').innerText.includes('OK path')]); console.log('interrupt', JSON.stringify(ok)); if (ok[0] !== true) errs.push('stepping in did not take the ok path'); }
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();

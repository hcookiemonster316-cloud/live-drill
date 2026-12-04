// where a partner's story ends up (PLAN100 item 31): a fourth scene, a few rides after the turn, chosen by the choice
// you helped them make and how they feel about you now; it closes on a twist card, and the field journal shows how
// far each partner's story has come
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const errs = [];
  async function play(k, out, t) { const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); a.on('pageerror', (e) => errs.push(e.message));
    const U = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=9';
    await a.goto(U); await a.evaluate(([k, out, t]) => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 1500, calls: 40, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 99 }, cfg: { rideWith: k },
      pcase: { [k]: { rides: 12, stage: 3, out, last: -1 } }, pmem: { [k]: { t, log: [] } } })), [k, out, t]);
    await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W && window.__pc.PART, null, { timeout: 30000 });
    const r0 = await a.evaluate((k) => { const pc = window.__pc; pc.closeModal(); const p = pc.PART; const sc = p.END[k]; return { has: !!sc, partner: (pc.late && pc.late.partner ? pc.late.partner() : null) }; }, k);
    // run the scene the way a cleared call does
    for (let i = 0; i < 40; i++) { const txt = await a.evaluate(() => (document.getElementById('dlg') && !document.getElementById('dlg').hidden ? document.getElementById('dlg').textContent : '')); if (txt) break;
      await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); pc.PART.afterCall(); }); await a.waitForTimeout(3000); await a.evaluate(() => window.__pc.PART.tick()); await a.waitForTimeout(800); }
    const seen = [];
    for (let i = 0; i < 40; i++) { const st = await a.evaluate(() => { const d = document.getElementById('dlg'); if (!d || d.hidden) return null; const c = d.querySelector('.dlgOpts button, .choice button, [data-o]'); return { t: d.textContent.slice(0, 160), c: !!c }; }); if (!st) break; seen.push(st.t);
      await a.evaluate(() => { const d = document.getElementById('dlg'); const c = d.querySelector('.dlgOpts button, .choice button, [data-o]'); if (c) c.click(); else d.click(); }); await a.waitForTimeout(350); }
    await a.waitForSelector('.twist', { timeout: 5000 }).catch(() => {}); const card = await a.evaluate(() => ((document.querySelector('.twist') || {}).textContent || '').slice(0, 200));
    const arc = await a.evaluate((k) => window.__pc.PART.arc(k), k); await a.close(); return { seen: seen.join(' || ').slice(0, 300), card, arc, r0 }; }
  const w = await play('walsh', 'talk', 85); console.log(JSON.stringify(w));
  if (!/Thursday class/.test(w.seen)) errs.push('Walsh\'s good ending did not play');
  if (!/every spring/i.test(w.card)) errs.push('no twist card for Walsh\'s ending: ' + w.card);
  if (w.arc.stage !== 4 || w.arc.end !== 'good') errs.push('Walsh\'s arc did not close as good: ' + JSON.stringify(w.arc));
  const p = await play('park', 'cover', 20); console.log(JSON.stringify(p));
  if (!/moving me to nights/.test(p.seen)) errs.push('Park\'s short ending did not play');
  if (p.arc.end !== 'short') errs.push('Park\'s arc did not close as short');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();

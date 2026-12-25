// polish10, Core loop: Look before you speak runs a clock only on a Priority 1 or 2 call (58); on a routine call there
// is no bar, nothing moves on by itself, and Nothing stands out moves on when you are done
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:8765/academy/?mock&skiptitle&calm&seed=5');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 99 }, cfg: { callCine: false } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {});
  await a.waitForFunction(() => window.__pc && window.__pc.W && window.__pc.late && window.__pc.late.ackChip, null, { timeout: 30000 }); await a.waitForTimeout(1200);
  await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); document.querySelectorAll('.tCard,.lorePop,.rv').forEach((x) => x.remove()); pc.late.unpause(); pc.VAR.wantPair = () => false; pc.holdCalls(9999); });
  const look = (tmd, wait) => a.evaluate(async ([tmd, wait]) => { const pc = window.__pc, w = (ms) => new Promise((r) => setTimeout(r, ms)); let done = false; pc.dialogue([['castillo', 'He is standing by the car.'], ['look', { details: [['Fists clenched', { t: '"I can see you are upset."' }], ['New sneakers', null]], tmd }], ['choice', [{ t: 'Ask for ID' }, { t: 'Wait' }]]], () => { done = true; });
    const d = document.getElementById('dlg'); for (let i = 0; i < 12 && !d.querySelector('.dlgLook'); i++) { d.click(); await w(150); } if (!d.querySelector('.dlgLook')) return 'no look';
    const bar = !!d.querySelector('.dlgTimer'), none = d.querySelector('.dlgLook [data-l="-1"]'); await w(wait); const still = !!d.querySelector('.dlgLook'); let moved = null; if (still && none) { none.click(); await w(250); moved = !d.querySelector('.dlgLook') && !!d.querySelector('.dlgOpts [data-k]'); }
    const opts = [...d.querySelectorAll('.dlgOpts [data-k]')].map((x) => x.textContent).join(' | '); for (let i = 0; i < 8 && !d.hidden; i++) { const o = d.querySelector('.dlgOpts [data-k]'); if (o) o.click(); else d.click(); await w(150); } return { bar, none: !!none, still, moved, opts }; }, [tmd, wait]);
  const hot = await look(true, 5600), cool = await look(false, 6000); console.log('priority', JSON.stringify(hot)); console.log('routine', JSON.stringify(cool));
  if (typeof hot === 'string' || typeof cool === 'string') errs.push('the look did not open: ' + hot + ' ' + cool); else {
    if (!hot.bar) errs.push('a priority call shows no clock'); if (hot.still) errs.push('the priority clock did not move on'); if (hot.none) errs.push('a priority look offers Nothing stands out');
    if (cool.bar) errs.push('a routine look shows a clock'); if (!cool.still) errs.push('a routine look moved on by itself'); if (!cool.none) errs.push('a routine look has no Nothing stands out'); if (!cool.moved) errs.push('Nothing stands out did not move on');
    if (/upset/.test(cool.opts)) errs.push('Nothing stands out still added the noticed line'); }
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();

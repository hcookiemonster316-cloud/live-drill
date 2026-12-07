// people talk to the cadet you made (the full read, 2026-12-06): "{mijo|mija}"-style pairs say the first word to a male
// cadet and the second to a female one, in dialogue, cards, toasts, captions, bubbles and talk; every pair in the game's text is well formed.
const { chromium } = require('playwright');
const U = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=43';
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message)); a.on('console', (m) => { if (/^STEP/.test(m.text())) console.log(m.text()); });
  await a.goto(U); await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 2 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 });
  const r = await a.evaluate(async () => { const pc = window.__pc, S = pc.S, o = {};
    S.me = Object.assign({}, S.me, { sex: 'f' }); o.f = pc.sexed('{Mijo|Mija}! Sit. Thank you, {son|miss}.'); o.deep = pc.sexed([['rosa', '{mijo|mija}', { if: 'x' }]])[0][1];
    S.me = Object.assign({}, S.me, { sex: 'm' }); o.m = pc.sexed('{Mijo|Mija}! Sit. Thank you, {son|miss}.'); o.flag = pc.sexed([['rosa', 'x', { if: 'a|b' }]])[0][2].if;
    S.me = Object.assign({}, S.me, { sex: 'f' }); pc.openModal('<p id="sxT">Credit, {mijo|mija}.</p>'); o.toast = (document.getElementById('sxT') || {}).textContent || ''; pc.closeModal(); pc.dialogue([['rosa', '{Mijo|Mija}! Sit down.']]); await new Promise((res) => setTimeout(res, 1600)); o.dlg = (document.getElementById('dlg') || {}).textContent || '';
    return o; });
  console.log(JSON.stringify(r));
  if (r.f !== 'Mija! Sit. Thank you, miss.' || r.deep !== 'mija') errs.push('a female cadet is not addressed as one: ' + r.f);
  if (r.m !== 'Mijo! Sit. Thank you, son.') errs.push('a male cadet is not addressed as one: ' + r.m);
  if (r.flag !== 'a|b') errs.push('a flag was changed');
  if (!/mija/.test(r.toast) || /\{/.test(r.toast)) errs.push('a card shows the raw pair: ' + r.toast);
  if (!/Mija/.test(r.dlg) || /\{/.test(r.dlg)) errs.push('dialogue shows the raw pair: ' + r.dlg.slice(0, 80));
  { const fs = require('fs'), path = require('path'), A = path.join(__dirname, '..', 'academy'); fs.readdirSync(A).filter((f) => f.endsWith('.js')).forEach((f) => { const t = fs.readFileSync(path.join(A, f), 'utf8'); (t.match(/\{[A-Z][a-z][^{}|]*\|[^{}]*\}|\{[a-z][a-z ']*\|[^{}]*\}/g) || []).forEach((m) => { if (!/^\{[^{}|\n]+\|[^{}|\n]+\}$/.test(m) || m.length > 80) errs.push(f + ': malformed pair ' + m.slice(0, 40)); }); }); }
  console.log(errs.length ? 'ERRORS ' + errs.slice(0, 6).join(' | ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();

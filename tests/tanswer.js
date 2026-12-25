// weighted feedback tiers (mechanics item 2): one answer function, five tiers; each blends picture (a ring sized to the
// tier, the gold flash for big and huge), the buzz through premium.js's tiers (touch, confirm, moment, event) and, for
// huge, a slow-motion beat; the action button, a found gun's lead, a perk and a closed case all answer through it
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:8765/academy/?mock&skiptitle&calm&seed=5');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 99 }, cfg: { callCine: false } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {});
  await a.waitForFunction(() => window.__pc && window.__pc.W && window.__pc.REW, null, { timeout: 30000 }); await a.waitForTimeout(1200);
  await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); pc.late.unpause(); });
  await a.keyboard.press('Shift'); /* the pocket guard wants a recent input */
  const r = await a.evaluate(async () => { const { answer, TIERS } = await import('/academy/answer.js'); const out = {}; const w = (ms) => new Promise((res) => setTimeout(res, ms));
    for (const t of TIERS) { globalThis.__buzzLog = []; globalThis.__answerLog = []; const h0 = window.__pc.late.HITP || 0; answer(t, { x: 300, y: 300 }); const ring = document.querySelector('.ansR.t-' + t), flash = !!document.querySelector('.ansF');
      out[t] = { buzz: (globalThis.__buzzLog[0] || [])[1], ring: ring ? ring.getBoundingClientRect().width > 0 && parseInt(ring.style.width, 10) : 0, flash, slow: (window.__pc.late.HITP || 0) > h0 + 300, log: globalThis.__answerLog.join() }; await w(950); }
    out.left = document.querySelectorAll('.ansR,.ansF').length; return out; });
  console.log(JSON.stringify(r));
  const want = { tap: 'touch', small: 'confirm', medium: 'moment', big: 'event', huge: 'event' };
  Object.keys(want).forEach((t) => { if (!r[t]) return errs.push('no answer for ' + t); if (r[t].buzz !== want[t]) errs.push(t + ' buzzed ' + r[t].buzz + ', not ' + want[t]); if (!r[t].ring) errs.push(t + ' drew no ring'); });
  if (!(r.tap.ring < r.small.ring && r.small.ring < r.medium.ring && r.medium.ring < r.big.ring && r.big.ring < r.huge.ring)) errs.push('the rings do not grow with the tier');
  if (r.tap.flash || r.medium.flash || !r.big.flash || !r.huge.flash) errs.push('the gold flash is not only on big and huge');
  if (!r.huge.slow || r.big.slow) errs.push('the slow-motion beat is not only on huge');
  if (r.left) errs.push(r.left + ' answer elements were left behind');
  // the modules that answer through it
  const fs = require('fs'), path = require('path'), src = (f) => fs.readFileSync(path.join(__dirname, '..', 'academy', f), 'utf8');
  [['actbtn.js', /answer\(w >= 3 \? 'medium'/], ['mechb.js', /answer\('medium'/], ['replay.js', /answer\('huge'\)/], ['coldcases.js', /answer\('huge'/], ['knowhow.js', /answer\('big'\)/]].forEach(([f, re]) => { if (!re.test(src(f))) errs.push(f + ' does not answer through the tiers'); });
  console.log(errs.length ? 'FAIL\n' + errs.join('\n') : 'PASS'); await b.close(); process.exit(errs.length ? 1 : 0); })();

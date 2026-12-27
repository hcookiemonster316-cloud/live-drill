// crisis talk (natural-speech recs 66-71): a man at the rail only hints, and the direct question about suicide opens the
// real conversation; "I'm not here to hurt you" and "I know how you feel" push him back; with a man who hears things you
// say you don't hear it and stay, and telling him it isn't real makes it worse; a crash victim is asked if she's hurt
// first; the key move is spoken, with the technique under it
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:8765/academy/?mock&skiptitle');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, ch: 'fa', tutDone: 1, story: { 0: 99 }, cfg: { callCine: false, timers: 'off' } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 }); await a.waitForTimeout(1200);
  const opts = () => a.evaluate(() => [...document.querySelectorAll('.deOpts [data-k]')].map((x) => x.innerText));
  const click = (re) => a.evaluate((s) => { const r = new RegExp(s); const bs = [...document.querySelectorAll('.deOpts [data-k]')]; const x = bs.find((q) => r.test(q.innerText)); if (!x) return false; x.click(); return true; }, re.source);
  const T = () => a.evaluate(() => window.__pc.DE.state && window.__pc.DE.state.T);
  // the garage: first a safe move, then he hints
  await a.evaluate(() => { window.__pc.closeModal(); window.__pc.DE.start({ deesc: 'garage', deV: 0, where: 'Harbor Street Garage' }, () => {}); }); await a.waitForSelector('.deOpts [data-k]');
  if (!/anybody's problem/.test(await a.evaluate(() => document.querySelector('.deLine').innerText))) errs.push('he does not open with a hint');
  // the safe move is picked by what it does (the calmest act on offer), not by its words, so a reworded line or a random
  // offer can't send a risky move first and spike him before he hints (CI 52125156205)
  const safe = await a.evaluate(() => { const DE = window.__pc.DE, st = DE.state, ks = st.opts.map((k, i) => [i, DE.eff(k, st)]).sort((x, y) => x[1] - y[1]); return ks[0]; });
  if (!(safe[1] < 4)) errs.push('no safe move on offer: ' + JSON.stringify(safe));
  await a.evaluate((i) => document.querySelector('.deOpts [data-k="' + i + '"]').click(), safe[0]);
  await a.waitForTimeout(200); const o2 = await opts();
  if (!o2.some((t) => /killing yourself|suicide/.test(t))) errs.push('the direct question is not offered after he hints: ' + o2.join(' | '));
  if (!o2.some((t) => /not here to hurt|going to hurt/.test(t))) errs.push('the kind-sounding wrong line is not beside it');
  const t0 = await T(); await click(/killing yourself|suicide/); await a.waitForTimeout(200); const t1 = await T();
  if (!(t1 < t0 - 8)) errs.push('asking directly did not bring him down: ' + t0 + ' -> ' + t1);
  if (!/Yeah/.test(await a.evaluate(() => document.querySelector('.deLine').innerText))) errs.push('he does not answer the question honestly');
  const o3 = await opts(); if (!o3.some((t) => /kept you going/.test(t))) errs.push('the key move is not spoken after the question: ' + o3.join(' | '));
  if (o3.some((t) => /kept you going/.test(t)) && !o3.some((t) => /^\d?\s*"What's kept you going[\s\S]*Ask what has kept/.test(t))) errs.push('the key move has no technique under it');
  // effects by the numbers
  const fx = await a.evaluate(() => { const DE = window.__pc.DE, g = DE.ENCOUNTERS.find((e) => e.id === 'garage'), f = DE.ENCOUNTERS.find((e) => e.id === 'followed'), v = DE.ENCOUNTERS.find((e) => e.id === 'fender'), st = (p, x) => Object.assign({ T: 60, p, used: {}, turn: 2 }, x || {});
    return { reassure: DE.eff('reassure', st(g)), relate: DE.eff('relate', st(g)), believe: DE.eff('believe', st(f)), notreal: DE.eff('notreal', st(f)), check0: DE.eff('check', st(v, { turn: 0 })), check5: DE.eff('check', st(v, { turn: 5 })), audit: DE.eff('audit', st(v)) }; });
  console.log('effects', JSON.stringify(fx));
  if (!(fx.reassure > 0 && fx.relate > 0)) errs.push('the kind-sounding lines do not cost anything');
  if (!(fx.believe < -8 && fx.notreal > 8)) errs.push('arguing with what he hears is not worse than staying with it');
  if (!(fx.check0 < fx.check5)) errs.push('asking a victim if she is hurt is not best done first');
  if (!(fx.audit < -6)) errs.push('naming what she thinks of you does not help');
  await a.screenshot({ path: 'crisis.png' });
  // the man who hears things gets believe/notreal; the landlord call never sees crisis moves
  await a.evaluate(() => { window.__pc.closeModal(); window.__pc.DE.start({ deesc: 'followed', deV: 0, where: 'Bus bench' }, () => {}); }); await a.waitForTimeout(300); await a.waitForSelector('.deOpts [data-k]');
  let seen = new Set(); for (let i = 0; i < 6; i++) { (await opts()).forEach((t) => seen.add(t.split('\n').pop())); await click(/Step back|Say nothing|Wait|Take your time|don't see|can't hear/) || await click(/./); await a.waitForTimeout(150); if (!(await a.$('.deOpts [data-k]'))) break; }
  console.log('followed moves', [...seen].join(' | '));
  await a.evaluate(() => { window.__pc.closeModal(); window.__pc.DE.start({ deesc: 'lockout', deV: 0, where: 'Main St' }, () => {}); }); await a.waitForSelector('.deOpts [data-k]');
  for (let i = 0; i < 6; i++) { const o = await opts(); if (o.some((t) => /suicide|isn't real|hurt you/.test(t))) { errs.push('crisis moves leaked into the landlord call'); break; } await click(/./); await a.waitForTimeout(150); if (!(await a.$('.deOpts [data-k]'))) break; }
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();

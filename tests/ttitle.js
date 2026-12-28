// the title screen lets go (owner's bug, 2026-12-28: the live game stuck on PRESS TO START): a brand-new save, booted
// WITHOUT &skiptitle, on a phone (touch) and a desktop: tapping or pressing start must bring the next screen (the studio
// splash, the opening or PMPD Connect) within a few seconds of frames, and keep going to the career screen. Runs in the
// quick set, so CI checks it against the built copy (_site) too. Two saves each: brand new, and a new career reloaded
// mid-staging (uiStage 1 with a stage due: uistage.js saved during install and the boot threw, the owner's stuck screen).
const { chromium, devices } = require('playwright');
(async () => { const b = await chromium.launch(); const errs = [];
  for (const [dev, sv] of (process.env.DEVS || 'phone,iphone,desk').split(',').flatMap((d) => [[d, null], [d, { ch: 'fa', cs: '1-Alpha-12', home: 0, unlocked: [0, 1], shift: 'day', unit: 'patrol', seenIntro: 1, seenCine: 1, tutDone: 1, calls: 1, uiStage: 1, uiSeen: { map: 1 }, sound: false }]])) {
    const ctx = await b.newContext(dev === 'phone' ? devices['Galaxy S9+'] : dev === 'iphone' ? devices['iPhone 13'] : { viewport: { width: 1280, height: 800 } }); const a = await ctx.newPage(); const pe = [];
    a.on('pageerror', (e) => pe.push(e.message.slice(0, 200))); a.on('console', (m) => { if (m.type() === 'error') pe.push('console: ' + m.text().slice(0, 200)); });
    await a.goto('http://localhost:' + (process.env.PORT || 8765) + '/academy/' + (process.env.TQS || '?mock&seed=3'));
    await a.evaluate((sv) => { localStorage.clear(); if (sv) localStorage.setItem('patrolcity:v1', JSON.stringify(sv)); }, sv); await a.reload();
    const press = await a.waitForFunction(() => { const v = (e) => e && !e.hidden && e.getBoundingClientRect().width > 0 && getComputedStyle(e).visibility !== 'hidden' && getComputedStyle(e).display !== 'none'; return [...document.querySelectorAll('button, [role="button"]')].some((x) => v(x) && /press to start/i.test(x.innerText)); }, null, { timeout: 45000 }).then(() => true).catch(() => false);
    if (!press) { errs.push(dev + (sv ? ' (staged save)' : '') + ': no PRESS TO START: ' + pe.slice(0, 3).join(' | ')); await ctx.close(); continue; }
    await a.waitForTimeout(400);
    const btn = a.locator('button, [role="button"]').filter({ hasText: /press to start/i }).first();
    if (dev !== 'desk') await btn.tap(); else await btn.click();
    // the next screen: the title's button goes away and something else takes over
    const moved = await a.waitForFunction(() => { const v = (e) => e && !e.hidden && e.getBoundingClientRect().width > 0 && getComputedStyle(e).visibility !== 'hidden' && getComputedStyle(e).display !== 'none' && +getComputedStyle(e).opacity > .1; return ![...document.querySelectorAll('button, [role="button"]')].some((x) => v(x) && /press to start/i.test(x.innerText)); }, null, { timeout: 8000 }).then(() => true).catch(() => false);
    if (!moved) errs.push(dev + (sv ? ' (staged save)' : '') + ': PRESS TO START did not let go: ' + JSON.stringify(await a.evaluate(() => ({ body: document.body.className.slice(0, 200), sw: !!navigator.serviceWorker && !!navigator.serviceWorker.controller }))) + ' ' + pe.slice(0, 3).join(' | '));
    else { // and on to the career screen (skip what can be skipped, like a player in a hurry)
      let ok = false; for (let i = 0; i < 40 && !ok; i++) { await a.waitForTimeout(500); ok = await a.evaluate(() => { const v = (e) => e && !e.hidden && e.getBoundingClientRect().width > 0; if (v(document.getElementById('stGo')) || /PMPD CONNECT/i.test(document.body.innerText) && /\bcontinue\b|begin your career/i.test(document.body.innerText) || [...document.querySelectorAll('button')].some((x) => v(x) && /begin your career|^continue|resume|report for duty/i.test(x.innerText.trim()))) return true; const s = [...document.querySelectorAll('button')].find((x) => v(x) && /^skip/i.test(x.innerText.trim())); if (s) s.click(); return false; }); }
      // satisfaction 457: Begin Your Career answers the first tap, the moment it shows (Polish27 saw it take two headless)
      if (ok && !sv) { const bb = a.locator('#title .tiMenu button').filter({ hasText: /begin your career/i }).first(); if (await bb.count()) { if (dev !== 'desk') await bb.tap(); else await bb.click();
        const left = await a.waitForFunction(() => ![...document.querySelectorAll('#title .tiMenu button')].some((x) => x.offsetWidth && /begin your career/i.test(x.innerText) && getComputedStyle(document.getElementById('title')).visibility !== 'hidden' && !document.getElementById('title').hidden), null, { timeout: 6000, polling: 'raf' }).then(() => true).catch(() => false);
        if (!left) errs.push(dev + ': Begin Your Career did not answer the first tap: ' + JSON.stringify(await a.evaluate(() => { const b = [...document.querySelectorAll('#title .tiMenu button')].find((x) => /begin/i.test(x.innerText)), r = b && b.getBoundingClientRect(), t = r && document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return { top: t && (t.id || t.className), act: document.activeElement && document.activeElement.tagName }; }))); } }
      if (!ok) { errs.push(dev + (sv ? ' (staged save)' : '') + ': never reached PMPD Connect after the title: ' + JSON.stringify(await a.evaluate(() => [...document.querySelectorAll('button')].filter((x) => x.offsetWidth).map((x) => x.innerText.trim().slice(0, 20)).slice(0, 8)))); if (process.env.SHOTS) await a.screenshot({ path: process.env.SHOTS + '/ttitle_' + dev + '.png' }); }
    }
    const pe2 = pe.filter((x) => !/Failed to load resource/.test(x)); if (pe2.length) errs.push(dev + (sv ? ' (staged save)' : '') + ' page errors: ' + pe2.slice(0, 3).join(' | '));
    await ctx.close(); }
  // polish29: a title that stops answering (the owner's phone ran an old saved copy) must say so: a dead Press to start
  // brings the reload panel with what went wrong, and the panel's clean reload keeps the save
  { const ctx = await b.newContext(devices['Galaxy S9+']); const a = await ctx.newPage();
    await a.goto('http://localhost:' + (process.env.PORT || 8765) + '/academy/' + (process.env.TQS || '?mock&seed=3')); await a.evaluate(() => { localStorage.clear(); localStorage.setItem('patrolcity:v1', JSON.stringify({ ch: 'fa', cs: '1-Alpha-12', home: 0, unlocked: [0, 1], seenIntro: 1, seenCine: 1, tutDone: 1, calls: 9, sound: false })); }); await a.reload();
    await a.waitForFunction(() => window.__booted && document.querySelector('#fe .bootGate .bgGo'), null, { timeout: 45000 }).catch(() => {});
    await a.evaluate(() => { const f = document.getElementById('fe'); f.onclick = null; setTimeout(() => { throw new Error('test: the title is dead'); }, 0); }); await a.waitForTimeout(300);
    await a.locator('#fe .bgGo').first().tap().catch(() => {});
    const pan = await a.waitForFunction(() => { const d = document.getElementById('bootFail'); return d && d.innerText; }, null, { timeout: 12000 }).then((h) => h.jsonValue()).catch(() => '');
    if (!pan) errs.push('a dead title brought no reload panel'); else if (!/did not answer/.test(pan) || !/title is dead/.test(pan)) errs.push('the reload panel does not say what went wrong: ' + pan.slice(0, 200));
    else { await a.click('#bootRe'); await a.waitForFunction(() => /[?&]r=/.test(location.search) && document.readyState !== 'loading', null, { timeout: 20000 }).catch(() => {}); const kept = await a.evaluate(() => { try { return JSON.parse(localStorage.getItem('patrolcity:v1')).calls; } catch (e) { return null; } }); if (kept !== 9) errs.push('the clean reload lost the save: ' + kept); }
    await ctx.close(); }
  await b.close(); console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); })();

// a broken save never stops the game (polish30, owner's phone 2026-12-28: a normal Chrome tab stuck on the title while
// incognito, with no save, started). Boots with deliberately damaged saves (wrong types everywhere, a save with almost
// nothing in it, runaway lists, an old chapter's save, a save that isn't an object, text that isn't JSON) on a phone,
// WITHOUT &skiptitle: each must reach PRESS TO START, let go of it, and come to the city, with the repairs listed in
// __pcSaveFix. Then the boot panel: it shows what went wrong in plain view, Copy details holds the report, and Start with a
// backup keeps the whole career under patrolcity:keep:* and starts from the core copy. Conditions, waited by frames.
const { chromium, devices } = require('playwright');
const OBJ = ['cfg', 'npc', 'items', 'stat', 'titles', 'mile', 'lore', 'pace', 'ways', 'found', 'menuSeen', 'facts', 'fmiss', 'story'], ARR = ['cleared', 'unlocked', 'followCalls', 'callSpots'];
const base = { ch: 'fa', cs: '1-Alpha-12', home: 0, unlocked: [0, 1], shift: 'day', unit: 'patrol', seenIntro: 1, seenCine: 1, tutDone: 1, calls: 12, xp: 900, sound: false };
const SAVES = {
  types: Object.assign({}, base, Object.fromEntries(OBJ.map((k) => [k, 'x'])), Object.fromEntries(ARR.map((k) => [k, { a: 1 }])), { xp: 'lots', calls: null, cs: 42, shift: 7, home: 'Central', sound: 'yes', zoom: 1e400 }),
  missing: { cs: '1-Alpha-12' },
  huge: Object.assign({}, base, { cleared: Array.from({ length: 60000 }, (_, i) => i), followCalls: Array.from({ length: 9000 }, () => ({ title: 'x' })), lore: Object.fromEntries(Array.from({ length: 3000 }, (_, i) => ['l' + i, 1])) }),
  old: { cs: '1-Bravo-3', home: 2, unlocked: [0, 1, 2], xp: 5400, calls: 140, log: { 3: { n: 5 } }, facts: { f1: 1 }, cleared: [1, 2], graduated: true, shift: 'night', sound: false, ch: 'ch5', seenIntro: 1, seenCine: 1, tutDone: 1 },
  home5: Object.assign({}, base, { home: 5 }),
  homeName: Object.assign({}, base, { home: 'Central District', unlocked: [0, null, 1] }),
  house: Object.assign({}, base, { home: 'apt', homes: ['apt'], unlocked: [2, 0] }), /* offduty.js wrote the house's id into home before polish30 */
  array: [1, 2, 3],
  junk: 'not json {'
};
(async () => { const b = await chromium.launch(); const errs = []; const URL0 = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/' + (process.env.TQS || '?mock&seed=3');
  const vis = () => { const v = (e) => e && !e.hidden && e.getBoundingClientRect().width > 0 && getComputedStyle(e).visibility !== 'hidden' && getComputedStyle(e).display !== 'none' && +getComputedStyle(e).opacity > .1; return [...document.querySelectorAll('button, [role="button"]')].some((x) => v(x) && /press to start/i.test(x.innerText)); };
  for (const [name, sv] of Object.entries(SAVES)) { const ctx = await b.newContext(devices['Galaxy S9+']); const a = await ctx.newPage(); const pe = []; a.on('pageerror', (e) => pe.push(e.message.slice(0, 160)));
    await a.goto(URL0); await a.evaluate((sv) => { localStorage.clear(); localStorage.setItem('patrolcity:v1', typeof sv === 'string' ? sv : JSON.stringify(sv)); }, sv); await a.reload();
    const press = await a.waitForFunction(vis, null, { timeout: 45000, polling: 'raf' }).then(() => true).catch(() => false);
    if (!press) { errs.push(name + ': no PRESS TO START: ' + JSON.stringify(await a.evaluate(() => ({ e: window.__pcErrs, panel: !!document.getElementById('bootFail') }))) + ' ' + pe.slice(0, 2).join(' | ')); await ctx.close(); continue; }
    await a.locator('button, [role="button"]').filter({ hasText: /press to start/i }).first().tap().catch(() => {});
    const moved = await a.waitForFunction((v) => !(new Function('return ' + v))()(), vis.toString(), { timeout: 15000, polling: 'raf' }).then(() => true).catch(() => false);
    if (!moved) { errs.push(name + ': PRESS TO START did not let go ' + pe.slice(0, 2).join(' | ')); await ctx.close(); continue; }
    let city = false; for (let i = 0; i < 80 && !city; i++) { city = await a.evaluate(() => { const pc = window.__pc; if (pc && pc.W && pc.P) return true; const v = (e) => e && !e.hidden && e.getBoundingClientRect().width > 0; const g = [...document.querySelectorAll('button')].find((x) => v(x) && /^(skip|begin your career|continue|resume|report for duty|start|done|got it|let's go|next)/i.test(x.innerText.trim())); if (g) g.click(); const st = document.getElementById('stGo'); if (v(st)) st.click(); return false; }); if (!city) await a.waitForTimeout(500); }
    const st = await a.evaluate(() => ({ fix: (window.__pcSaveFix || []).length, panel: !!document.getElementById('bootFail'), cs: window.__pc && window.__pc.S && window.__pc.S.cs }));
    console.log(name + ': title ok, city ' + city + ', repairs ' + st.fix + (pe.length ? ', page errors: ' + pe.slice(0, 2).join(' | ') : ''));
    if (!city) errs.push(name + ': never reached the city'); if (st.panel) errs.push(name + ': the boot panel came up');
    if (name === 'house') { const h = await a.evaluate(() => [window.__pc.S.home, window.__pc.S.house]); if (h[0] !== 2 || h[1] !== 'apt') errs.push('house: home ' + h[0] + ', house ' + h[1] + ' (want 2, apt)'); }
    if (name === 'types' && st.fix < 10) errs.push('types: only ' + st.fix + ' repairs listed');
    await ctx.close(); }
  // the panel: plain-view errors, Copy details, Start with a backup keeps the career
  { const ctx = await b.newContext(devices['Galaxy S9+']); const a = await ctx.newPage(); await a.goto(URL0);
    await a.evaluate(() => { localStorage.clear(); localStorage.setItem('patrolcity:v1', JSON.stringify({ ch: 'fa', cs: '1-Alpha-12', home: 0, unlocked: [0, 1], seenIntro: 1, seenCine: 1, tutDone: 1, calls: 33, sound: false, oddField: { deep: 1 } })); }); await a.reload();
    await a.waitForFunction(() => window.__booted && window.__bootFail, null, { timeout: 45000 }).catch(() => {});
    await a.evaluate(() => { sessionStorage.setItem('pcClean', '1'); (window.__pcErrs = window.__pcErrs || []).push('test: a field broke the title'); window.__bootFail('The title did not answer the tap.', true); });
    const pan = await a.waitForFunction(() => { const d = document.getElementById('bootWhy'); return d && d.innerText; }, null, { timeout: 8000 }).then((h) => h.jsonValue()).catch(() => '');
    if (!/did not answer/.test(pan) || !/a field broke/.test(pan)) errs.push('the panel does not show what went wrong in plain view: ' + pan.slice(0, 160));
    const det = await a.evaluate(() => { const t = document.getElementById('bootInfo'); return t ? t.value : ''; }); if (!/page .* code/.test(det) || !/save: \d+ chars/.test(det) || !/a field broke/.test(det)) errs.push('Copy details lacks the build, the save or the errors: ' + det.slice(0, 200));
    if (!(await a.$('#bootCopy'))) errs.push('no Copy details button');
    await a.click('#bootSafe'); await a.waitForFunction(() => /[?&]r=/.test(location.search) && window.__booted, null, { timeout: 45000 }).catch(() => errs.push('Start with a backup did not start the game'));
    const after = await a.evaluate(() => { const ks = Object.keys(localStorage).filter((k) => /^patrolcity:keep:/.test(k)); const kept = ks.length ? JSON.parse(localStorage.getItem(ks[0])) : null; return { kept: kept && kept.calls, odd: kept && !!kept.oddField, fix: window.__pcSaveFix || [], calls: window.__pc && window.__pc.S.calls }; });
    console.log('backup start:', JSON.stringify(after).slice(0, 300));
    if (after.kept !== 33 || !after.odd) errs.push('the whole career was not kept under patrolcity:keep:*');
    if (after.calls !== 33) errs.push('the repaired copy lost the career: calls ' + after.calls);
    if (!after.fix.some((x) => /core copy/.test(x))) errs.push('the start did not use the core copy');
    await ctx.close(); }
  await b.close(); console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0); })();

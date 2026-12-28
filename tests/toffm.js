// off duty, life happens (offmoments.js): a moment opens as a scene with three choices in random order; the right one
// raises morale and district trust and queues a lead that pays off over the radio next shift; the wrong one goes to
// Internal Affairs and the hearing says it happened off duty; meals, games and home trigger their own moments.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const a = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage(); const fail = []; a.on('pageerror', (e) => fail.push(e.message));
  const shots = process.env.SHOTS || require('os').tmpdir();
  await a.goto('http://localhost:' + (process.env.PORT || 8765) + '/' + (process.env.ROOT_PATH || '') + 'academy/?mock&skiptitle');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, cash: 500, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 99 }, trust: { 0: 50 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W && window.__pc.OM, null, { timeout: 20000 });
  const clear = () => a.evaluate(() => { document.querySelectorAll('.lorePop [data-a]:not([data-a="read"]), .promo button, .rv [data-a="keep"]').forEach((x) => x.click()); const m = document.getElementById('modal'); if (!m.hidden) { const d = document.getElementById('mDone') || document.getElementById('mClose'); if (d) d.click(); } });
  const choose = async (re) => {
    await a.waitForFunction(() => !document.getElementById('dlg').hidden, null, { timeout: 8000 }).catch(() => fail.push('no scene'));
    for (let i = 0; i < 8; i++) { if (await a.evaluate(() => document.querySelectorAll('#dlg .dlgOpts button').length >= 3)) break; await a.evaluate(() => document.getElementById('dlg').click()); await a.waitForTimeout(450); }
    const lens = await a.evaluate(() => [...document.querySelectorAll('#dlg .dlgOpts button')].map((x) => x.textContent.length));
    await a.screenshot({ path: shots + '/offm.png' });
    const ok = await a.evaluate((src) => { const o = [...document.querySelectorAll('#dlg .dlgOpts button')].find((x) => new RegExp(src).test(x.textContent)); if (o) o.click(); return !!o; }, re);
    if (!ok) fail.push('option not found: ' + re);
    for (let i = 0; i < 10; i++) { await a.waitForTimeout(350); await a.evaluate(() => { const d = document.getElementById('dlg'); if (!d.hidden) d.click(); }); }
    return lens;
  };
  await a.evaluate(() => { const pc = window.__pc; pc.S.offDuty = true; pc.S.morale = 50; });
  await clear();
  // the right way
  await a.evaluate(() => window.__pc.OM.start('shoplift')); const lens = await choose('call it in');
  if (Math.max(...lens) / Math.min(...lens) > 1.25) fail.push('options uneven ' + lens);
  const r1 = await a.evaluate(() => { const S = window.__pc.S; return { m: S.morale, t: S.trust[0], leads: S.offm.leads.length }; });
  if (!(r1.m > 50) || !(r1.t > 50) || r1.leads !== 1) fail.push('good choice did not pay: ' + JSON.stringify(r1));
  // the wrong way: reaches IA, marked off duty
  await a.evaluate(() => window.__pc.OM.start('plate')); await choose('next shift');
  const r2 = await a.evaluate(() => (window.__pc.COND.state.pending || []).filter((p) => p.id === 'offplate' && p.off).length);
  if (r2 !== 1) fail.push('wrong choice not on file for IA');
  // back on duty: the lead comes back over the radio
  await clear(); await a.waitForTimeout(400); await clear();
  const r3 = await a.evaluate(() => { const pc = window.__pc; pc.S.offDuty = false; for (let i = 0; i < 4; i++) pc.OM.tick(10); return { left: pc.S.offm.leads.length, radio: document.getElementById('radio').textContent, notes: (pc.S.olog || []).filter((r) => /Off duty, paid forward/.test(r[2])).length }; });
  /* the lead's line may wait for a shown moment to end (pacing.js stgHold, f1935ba) and come a breath after: wait for it by frames */ for (let i = 0; i < 100 && !/Elm/.test(r3.radio); i++) { await a.evaluate(() => new Promise((ok) => { let n = 0; const f = () => (++n >= 15 ? ok() : requestAnimationFrame(f)); requestAnimationFrame(f); })); r3.radio = await a.evaluate(() => document.getElementById('radio').textContent); }
  if (r3.left !== 0 || !/Elm/.test(r3.radio) || !r3.notes) fail.push('lead did not pay next shift: ' + JSON.stringify(r3));
  // the hearing says it happened off duty
  await clear();
  await a.evaluate(() => { const pc = window.__pc, k = pc.COND.state; k.pending.forEach((p) => { p.sh -= 1; p.seen = true; }); pc.COND.rollCall(() => {}); });
  let hear = ''; for (let i = 0; i < 6; i++) { await a.waitForTimeout(600); hear += await a.evaluate(() => { const d = document.getElementById('dlg'), t = d.hidden ? '' : d.textContent; if (!d.hidden) d.click(); return t; }); if (/off duty/i.test(hear)) break; }
  if (!/off duty/i.test(hear)) fail.push('hearing does not mention off duty: ' + hear.slice(0, 160));
  console.log(fail.length ? 'ERRORS ' + fail.join(' | ') : 'no errors'); await b.close(); process.exit(fail.length ? 1 : 0);
})();

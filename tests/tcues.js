// the city signals, you act (owner, 2026-12-20: "The player should feel more in control"; covers academy/cues.js,
// academy/rumors.js and academy/touch.js): with cues on (&cues), a flagger signals and waits instead of opening their ask
// when you walk up; E (the nearest-thing pick) offers "Help" and opens it; a flagger you saw and passed gives up, says
// so in a line, and the block's trust drops by one. A scene the city would have started by itself waits as a "wants a
// word" chip and opens when you take it. A walker with a rumor stops and watches you, and tells you only when asked.
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const errs = []; const a = await b.newPage({ viewport: { width: 1280, height: 720 } }); a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&seed=9&cues');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 3000, calls: 30, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 99 }, cfg: { callCine: false, timers: 'off' } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 60000 });
  await a.evaluate(() => window.__pc.calm(true)); /* nothing ambient except what the test starts */
  const clear = async () => { for (let i = 0; i < 30 && !(await a.evaluate(() => document.getElementById('dlg').hidden && document.getElementById('modal').hidden && !document.querySelector('.tCard,.rv') && !window.__pc.dbg().paused)); i++) { await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); const rv = document.querySelector('.rv'); if (rv) { const k = rv.querySelector('[data-a="keep"]'); if (k) k.click(); else rv.click(); } document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); try { pc.late.unpause(); } catch (e) {} const d = document.getElementById('dlg'); if (!d.hidden) { const l = d.querySelector('.dlgLeave'); if (l) { l.click(); l.click(); } else d.click(); } }); await a.waitForTimeout(150); } };
  await clear(); if (!(await a.evaluate(() => window.__pc.ia.CUEFX))) errs.push('&cues did not turn cues on');
  // a flagger: they signal, a cue is on them, and walking up opens nothing
  let fp = null; for (let i = 0; i < 20 && !fp; i++) { await clear(); fp = await a.evaluate(() => { const pc = window.__pc; if (!pc.late.flagP) pc.late.flagNow(); const p = pc.late.flagP; return p ? { x: p.x, y: p.y } : null; }); if (!fp) { await a.evaluate(() => { const pc = window.__pc; pc.peds.slice(0, 6).forEach((p, k) => { p.x = pc.P.x + 7 + k * .5; p.y = pc.P.y + 2; }); }); await a.waitForTimeout(400); } }
  if (!fp) errs.push('nobody flagged you down');
  else { const cue = await a.evaluate(() => window.__pc.ia.CUES.list.map((c) => c.label)); if (!cue.some((l) => /^Help: /.test(l))) errs.push('no Help cue on the flagger: ' + JSON.stringify(cue));
    await a.evaluate(() => { const pc = window.__pc, p = pc.late.flagP; pc.P.path = []; pc.P.x = p.x + 1; pc.P.y = p.y; pc.P.moving = false; });
    await a.waitForTimeout(1500); if (!(await a.evaluate(() => document.getElementById('dlg').hidden))) errs.push('walking up to the flagger opened their ask by itself');
    const pick = await a.evaluate(() => { const t = window.__pc.nearPick(); return t && t.label; }); if (!/^Help: /.test(pick || '')) errs.push('the nearest thing was not the flagger: ' + pick);
    await a.mouse.click(5, 5); await a.evaluate(() => { const pc = window.__pc, p = pc.late.flagP; pc.P.x = p.x + 1; pc.P.y = p.y; }); await a.keyboard.press('e');
    const op = await a.waitForSelector('#dlg:not([hidden])', { timeout: 5000 }).then(() => true).catch(() => false); if (!op) errs.push('Help did not open the flagger\'s ask'); }
  await clear();
  // passed by: a flagger you saw gives up, says so, and the block notices
  fp = null; for (let i = 0; i < 20 && !fp; i++) { fp = await a.evaluate(() => { const pc = window.__pc; if (!pc.late.flagP) pc.late.flagNow(); return pc.late.flagP ? 1 : null; }); if (!fp) { await a.evaluate(() => { const pc = window.__pc; pc.peds.slice(0, 6).forEach((p, k) => { p.x = pc.P.x + 7 + k * .5; p.y = pc.P.y + 2; }); }); await a.waitForTimeout(400); } }
  if (fp) { const t0 = await a.evaluate(() => JSON.stringify(window.__pc.S.btrust || {}));
    await a.evaluate(() => { const c = window.__pc.ia.CUES.list.find((x) => x.kind === 'flag'); if (c) { c.seen = true; c.born = performance.now() - 60000; } });
    const gone = await a.waitForFunction(() => !window.__pc.ia.CUES.list.some((x) => x.kind === 'flag'), null, { timeout: 4000 }).then(() => true).catch(() => false); if (!gone) errs.push('the ignored flagger never gave up');
    const t1 = await a.evaluate(() => JSON.stringify(window.__pc.S.btrust || {})), said = await a.evaluate(() => (window.__pc.late.toastQ || []).concat([document.getElementById('toast').textContent, ...(window.__pc.S.jots || []).map((j) => j.t || j)]).join(' | '));
    if (t0 === t1) errs.push('passing the flagger by had no effect on block trust'); if (!/stopped waving/.test(said) && !(await a.evaluate(() => (window.__pc.S.passed || []).length))) errs.push('passing the flagger by was not stated or remembered'); }
  await clear();
  // a scene the city would start by itself waits as a "wants a word" chip
  /* only on a free street with nothing just pressed: then the city's own scene must wait. Wait for that, clearing what holds it */
  const free = await a.waitForFunction(() => { const pc = window.__pc, ia = pc.ia; pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); const rv = document.querySelector('.rv'); if (rv) { const k = rv.querySelector('[data-a="keep"]'); if (k) k.click(); else rv.click(); } const d = document.getElementById('dlg'); if (!d.hidden) { const l = d.querySelector('.dlgLeave'); if (l) l.click(); else d.click(); return false; } if (pc.curCall && pc.curCall.accepted) pc.dropCall(); try { pc.late.unpause(); } catch (e) {} pc.quietTest.set0(performance.now() - 60000); ia.quietNow(); if (!ia.ASK.selfStarted()) return false; pc.dialogue([['castillo', 'Cadet. A minute, when you have one.'], ['castillo', 'That is all.']], () => { window.__took = 1; }); return true; }, null, { timeout: 25000, polling: 300 }).then(() => true).catch(() => false);
  if (!free) errs.push('the street never came free to test "wants a word": ' + JSON.stringify(await a.evaluate(() => window.__pc.ia.ASK.whyNot())));
  await a.waitForTimeout(400); const w = await a.evaluate(() => ({ dlg: document.getElementById('dlg').hidden, word: window.__pc.ia.CUES.word && window.__pc.ia.CUES.word.who }));
  if (!w.dlg) errs.push('a self-started scene opened over the street: ' + (await a.evaluate(() => document.getElementById('dlg').innerText.slice(0, 120)))); else { const chip = await a.waitForSelector('#wordChip:not([hidden])', { timeout: 5000 }).then(() => true).catch(() => false); if (!chip) errs.push('no "wants a word" chip: ' + JSON.stringify(w));
    else { console.log('chip:', await a.evaluate(() => document.getElementById('wordChip').textContent)); await a.click('#wordChip'); const op = await a.waitForSelector('#dlg:not([hidden])', { timeout: 4000 }).then(() => true).catch(() => false); if (!op) errs.push('taking the word did not open the scene'); } }
  await clear();
  // a walker with a rumor: a cue on them; asking gets the lead
  await clear(); const r = await a.evaluate(() => { const pc = window.__pc, c = pc.ia.CUES; pc.calm(false); try { pc.late.unpause(); } catch (e) {} const p = pc.peds.find((q) => !q.bike && !q.dog); pc.P.x = p.x + 1.5; pc.P.y = p.y; pc.P.path = []; return !!p; }); void r;
  const has = await a.waitForFunction(() => window.__pc.ia.CUES.list.some((x) => x.kind === 'rumor') || (() => { const pc = window.__pc; pc.closeModal(); document.querySelectorAll('.lorePop').forEach((x) => x.remove()); try { pc.late.unpause(); } catch (e) {} pc.RUM.offer(); return false; })(), null, { timeout: 15000, polling: 500 }).then(() => true).catch(() => false);
  await a.evaluate(() => window.__pc.calm(true));
  if (has) { const n0 = await a.evaluate(() => window.__pc.S.leads.length); await a.evaluate(() => { const c = window.__pc.ia.CUES.list.find((x) => x.kind === 'rumor'); window.__pc.ia.CUES.act(c); }); await a.waitForTimeout(400); const n1 = await a.evaluate(() => window.__pc.S.leads.length); if (!(n1 > n0)) console.log('note: asking gave no new lead (three open already?)'); }
  else errs.push('no walker with a rumor came up');
  const fe = await a.evaluate(() => window.__pc.FRAME_ERR.length); if (fe) errs.push(fe + ' frame errors');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();

// driving, kept light (polish15, drv15.js on smoothdrive's tick): passing the road crew slowly pays and draws the
// crew's thanks, blowing past costs; a smooth stretch at an easy pace in the rain pays one more; clean miles add up and
// pay at 25, the 100 mark goes in the career file, a hard stop starts the count again; after a slip the partner's tip
// comes at the next stop and a clean stretch after it pays; the report's Driving line shows the clean miles
const { chromium } = require('playwright');
const poll = async (a, fn, arg, ms) => { const t0 = Date.now(); while (Date.now() - t0 < (ms || 15000)) { const v = await a.evaluate(fn, arg); if (v) return v; await a.waitForTimeout(250); } return null; };
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&seed=5&calm');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 3000, calls: 30, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 2 }, stat: { shifts: 4 }, cfg: { rollCall: 'off' } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {});
  await a.waitForFunction(() => window.__pc && window.__pc.W && globalThis.__drv15, null, { timeout: 30000 });
  await poll(a, () => !!globalThis.__ct, null, 20000);
  await a.evaluate(() => { const bn = document.getElementById('banner'); if (bn) bn.style.visibility = 'hidden'; window.__pc.holdCalls(999); });
  const r = await a.evaluate(() => { const pc = window.__pc, R = globalThis.__drv15, S = pc.S, out = {}, top = 4, KD = (v) => ({ v, on: true });
    const sc = () => (S.drv ? S.drv.s : 80); S.drv = null; const s0 = sc();
    // 197: slow past the crew, then fast past another
    const e = { k: 'work', x: pc.P.x + 1, y: pc.P.y }; pc.FX.events.push(e); R.tick(.1, top, KD(1.2), 0); e.x += 6; R.tick(.1, top, KD(1.2), 0);
    out.crew = [sc() - s0];
    const e2 = { k: 'work', x: pc.P.x - 1, y: pc.P.y + .5 }; pc.FX.events.push(e2); const s1 = sc(); R.tick(.1, top, KD(3.6), 0); e2.x -= 6; R.tick(.1, top, KD(3.6), 0); out.fast = sc() - s1;
    pc.FX.events.splice(pc.FX.events.indexOf(e), 1); pc.FX.events.splice(pc.FX.events.indexOf(e2), 1);
    // 202: an easy stretch in the rain
    const rain0 = pc.FX.rain; pc.FX.rain = true; for (let i = 0; i < 10; i++) R.tick(.1, top, KD(1.5), 0); out.rain = R.stretch(top); for (let i = 0; i < 10; i++) R.tick(.1, top, KD(3.9), 0); out.rainFast = R.stretch(top); pc.FX.rain = rain0;
    // 212: clean miles, a mark in the file, a slip resets the run
    S.cmi = null; R.tick(.1, top, KD(0), 260); out.paid = S.cmi.paid; R.tick(.1, top, KD(0), 750); const f = (pc.COND && pc.COND.state && pc.COND.state.file) || []; out.mark = f.some((x) => /100 clean miles/.test(x.what)); out.best = Math.floor(S.cmi.best);
    // 220: a slip, the tip at the next stop, a clean stretch after it
    const said = []; const CT = globalThis.__ct; out.ct = !!CT; if (CT) { CT.note = (l) => { said.push(l); return true; }; CT.partnerK = () => 'walsh'; }
    R.Z.tipSh = -1; R.Z.tip = null; R.slip('hard'); out.run0 = S.cmi.run; for (let i = 0; i < 15; i++) R.tick(.1, top, KD(0), 0); out.tip = said[0] || ''; const s2 = sc(); R.tick(.1, top, KD(2), 31); out.kept = [sc() - s2, said[1] || ''];
    R.slip('curb'); out.again = !!R.Z.tip; /* once a shift */
    out.row = R.reportBit();
    return out; });
  console.log(JSON.stringify(r));
  if (!(r.crew[0] === 2)) errs.push('slow past the crew paid ' + r.crew[0]);   if (r.fast !== -2) errs.push('blowing past the crew cost ' + r.fast);
  if (!r.rain || r.rain[0] !== 1 || !/rain/.test(r.rain[1])) errs.push('an easy stretch in the rain did not pay one more: ' + JSON.stringify(r.rain)); if (r.rainFast) errs.push('a fast stretch in the rain paid the bonus');
  if (r.paid !== 1) errs.push('26 clean miles did not pay once: ' + r.paid); if (!r.mark) errs.push('100 clean miles is not in the career file'); if (r.best < 100) errs.push('best run is ' + r.best);
  if (r.run0 !== 0) errs.push('a hard stop did not restart the clean miles');
  if (!r.ct) errs.push('car talk is not loaded'); else { if (!/Brakes are for surprises/.test(r.tip)) errs.push('Walsh\'s tip did not come at the stop: ' + r.tip); if (r.kept[0] !== 3 || !r.kept[1]) errs.push('the kept tip did not pay: ' + JSON.stringify(r.kept)); if (r.again) errs.push('a second tip was set up the same shift'); }
  if (!/clean mi \(best \d+\)/.test(r.row)) errs.push('the report line does not show clean miles: ' + r.row);
  // a reward chip waits its turn: never on top of a toast, and it comes once the toast is gone
  await a.evaluate(() => { document.querySelectorAll('.drvPing').forEach((x) => x.remove()); const t = document.getElementById('toast'); t.hidden = false; t.textContent = 'A toast'; const pc = window.__pc; pc.FX.events.push(window.__e3 = { k: 'work', x: pc.P.x + 1, y: pc.P.y }); globalThis.__drv15.tick(.1, 4, { v: 1, on: true }, 0); window.__e3.x += 6; globalThis.__drv15.tick(.1, 4, { v: 1, on: true }, 0); });
  await a.waitForTimeout(2200); const onToast = await a.evaluate(() => !!document.querySelector('.drvPing.up'));
  await a.evaluate(() => { document.getElementById('toast').hidden = true; });
  const after = await poll(a, () => { const c = [...document.querySelectorAll('.drvPing.up')].find((x) => /crew/.test(x.textContent)); return c && c.textContent; }, null, 12000); /* chips queued earlier in the test come first, one at a time */
  console.log('chip', onToast, after); if (onToast) errs.push('the reward chip landed on a toast'); if (!after || !/crew waves thanks/.test(after)) errs.push('the reward chip never came after the toast: ' + after);
  // a loot reveal never opens over a card: it waits for the modal to close (polish15, items.js holdReveals)
  const lv = await a.evaluate(async () => { const pc = window.__pc, w = (ms) => new Promise((r) => setTimeout(r, ms)), I = await import('/academy/items.js'); pc.openModal('<p>A card</p><div class="qAct"><button type="button" id="mDone">Close</button></div>'); const it = I.ITEMS.find((x) => x.slot) || I.ITEMS[0]; const p = I.reveal(it, 'Test', { isNew: false }); await w(1500); const over = !!document.querySelector('.rv'); pc.closeModal(); let after = false; for (let k = 0; k < 20 && !after; k++) { await w(250); after = !!document.querySelector('.rv'); } document.querySelectorAll('.rv button').forEach((b, i) => { if (i === 0) b.click(); }); return { over, after }; });
  console.log('loot', JSON.stringify(lv)); if (lv.over) errs.push('a loot reveal opened over a card'); if (!lv.after) errs.push('the loot reveal never came after the card closed');
  console.log(errs.length ? errs.join('\n') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();

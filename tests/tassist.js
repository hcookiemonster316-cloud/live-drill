// assists (interaction recs 13, 24, 69, 73, 95, 99): the settings carry an Assists section; marker contrast flips the
// body class; a heavy choice (an arrest) needs a held press, a quick tap only arms it; a quiz timer stretches with the
// decision-time assist; a removed pin can be undone from the map; the nav ping and read-aloud run without errors
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:8765/academy/?mock&skiptitle&hold');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 3000, calls: 30, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 2 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 }); await a.waitForTimeout(2000);
  const clear = () => a.evaluate(() => { window.__pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); });
  await clear();
  // settings: the Assists section and its rows
  await a.evaluate(() => window.__pc.settings()); await a.waitForTimeout(300);
  const set = await a.evaluate(() => { const h = [...document.querySelectorAll('.setH')].find((x) => /assists/i.test(x.textContent)); return { h: !!h, rows: ['timeX', 'steerAssist', 'hiMark', 'readAloud', 'navPing', 'holdCommit'].filter((k) => document.querySelector('[data-k="' + k + '"], [data-s="' + k + '"]')).length, txt: document.getElementById('fe').innerText }; });
  console.log('assists', set.h, set.rows); if (!set.h) errs.push('no Assists heading in the settings'); if (!/Decision time/i.test(set.txt) || !/Hold to confirm/i.test(set.txt)) errs.push('the Assists rows are missing');
  await a.click('.seg[data-k="hiMark"] button[data-v="true"]').catch(() => errs.push('no marker contrast row')); await a.waitForTimeout(150);
  if (!await a.evaluate(() => document.body.classList.contains('hiMark'))) errs.push('high marker contrast did not apply');
  await a.click('.seg[data-k="timeX"] button[data-v="2"]').catch(() => errs.push('no decision time row'));
  await a.evaluate(() => { const f = document.getElementById('fe'); if (f) f.hidden = true; window.__pc.closeModal(); window.__pc.late.unpause(); }); /* opened bare from the hook, so there's no menu to go back to */
  // hold to commit: a tap arms the arrest, a held press takes it
  await clear(); let took = null; await a.evaluate(() => { window.__took = null; window.__pc.dlg([['castillo', 'He ran a red and he is shaking. Your call.'], ['choice', [{ t: 'Arrest him for the red light', fx: () => { window.__took = 'arrest'; } }, { t: 'Ask for his license and talk him down', fx: () => { window.__took = 'talk'; } }]]]); });
  for (let i = 0; i < 12 && !(await a.$('.dlgOpts button')); i++) { await a.evaluate(() => { const d = document.getElementById('dlg'); if (d) d.click(); }); await a.waitForTimeout(400); }
  const heavy = await a.$('.dlgOpts button.hold'); if (!heavy) errs.push('the arrest choice is not marked hold-to-confirm');
  else { await heavy.click(); await a.waitForTimeout(250); took = await a.evaluate(() => ({ t: window.__took, armed: !!document.querySelector('.dlgOpts button.hold.armed') }));
    console.log('after a tap', JSON.stringify(took)); if (took.t) errs.push('a single tap took the arrest');
    const bx = await heavy.boundingBox(); await a.mouse.move(bx.x + bx.width / 2, bx.y + bx.height / 2); await a.mouse.down(); await a.waitForTimeout(900); await a.mouse.up(); await a.waitForTimeout(300);
    took = await a.evaluate(() => window.__took); console.log('after a hold', took); if (took !== 'arrest') errs.push('holding did not take the arrest'); }
  for (let i = 0; i < 15 && await a.evaluate(() => { const d = document.getElementById('dlg'); return d && !d.hidden; }); i++) { await a.evaluate(() => { const d = document.getElementById('dlg'); d.click(); }); await a.waitForTimeout(300); }
  // a timed question gets longer with the decision-time assist
  await clear(); await a.evaluate(() => { window.__pc.dlg([['q', { stem: 'Which comes first at a crash scene?', opts: ['Scene safety', 'Witness names', 'Photos of damage', 'Tow request'], c: 0, timer: 8 }]]); });
  await a.waitForSelector('.dlgTimer i', { timeout: 5000 }).catch(() => {}); const dur = await a.evaluate(() => { const i = document.querySelector('.dlgTimer i'); return i ? parseFloat(i.style.animationDuration) : null; });
  console.log('timer seconds', dur); if (dur !== 16) errs.push('the decision-time assist did not stretch the timer (' + dur + ')');
  await a.keyboard.press('1'); await a.waitForTimeout(500);
  for (let i = 0; i < 20 && await a.evaluate(() => { const d = document.getElementById('dlg'); return d && d.classList.contains('on'); }); i++) { await a.evaluate(() => { const d = document.getElementById('dlg'), x = d.querySelector('.dlgOpts [data-k]:not([disabled]), .dlgGo, .dlgNext'); if (x) x.click(); else d.click(); }); await a.waitForTimeout(350); }
  console.log('dialogue closed', await a.evaluate(() => !document.getElementById('dlg').classList.contains('on')));
  // undo a removed pin
  await clear(); const did = await a.evaluate(() => { const pc = window.__pc, N = Math.round(Math.sqrt((pc.S.explored['d' + pc.W.did] || '').length)) || 128; pc.S.explored['d' + pc.W.did] = '1'.repeat(N * N); pc.S.pins = {}; return pc.W.did; });
  await a.click('#bMap'); await a.waitForSelector('.fmap.in');
  { const bx = await (await a.$('.fmCv')).boundingBox(); await a.mouse.move(bx.x + bx.width / 2 + 60, bx.y + bx.height / 2); await a.mouse.down(); await a.waitForTimeout(700); await a.mouse.up(); await a.waitForTimeout(300); }
  const n0 = await a.evaluate((d) => ((window.__pc.S.pins || {})[d] || []).length, did); if (!n0) errs.push('no pin to remove');
  else { await a.click('.fmDel').catch(() => errs.push('the pin card has no Remove')); await a.waitForTimeout(200); const n1 = await a.evaluate((d) => window.__pc.S.pins[d].length, did);
    await a.click('.fmUndo button').catch(() => errs.push('no Undo after removing a pin')); await a.waitForTimeout(200); const n2 = await a.evaluate((d) => window.__pc.S.pins[d].length, did);
    console.log('pins', n0, n1, n2); if (n1 !== n0 - 1 || n2 !== n0) errs.push('undo did not bring the pin back'); }
  await a.keyboard.press('m'); await a.waitForTimeout(300);
  // nav ping and read-aloud: on, a call to point at, a few seconds of play with no errors
  const hm = await a.evaluate(() => { const pc = window.__pc; pc.S.cfg.navPing = true; pc.S.cfg.readAloud = true; pc.S.sound = true; pc.dispatchCall(); return document.body.classList.contains('hiMark'); });
  await a.waitForTimeout(3500); await a.evaluate(() => { window.__pc.S.sound = false; });
  console.log('hiMark class', hm);
  const fe = await a.evaluate(() => window.__pc.FRAME_ERR.length); if (fe) errs.push(fe + ' frame errors');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();

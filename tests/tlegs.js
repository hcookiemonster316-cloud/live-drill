// everyone whole above a choice card on desktop (owner, 2026-12-21: the card covered people's legs): a talk on a stage
// with four long choices, at 1280x720, 1366x768 and 1920x1080; once the choices are up, the cast's feet stand above the
// card's top edge (storycine.js reports where the feet are after the camera tilt) and the card is no taller than 300 px.
const { chromium } = require('playwright'); const C = require('./_calls.js');
(async () => { const errs = [], b = await chromium.launch();
  for (const [w, h] of [[1280, 720], [1366, 768], [1920, 1080]]) {
    const a = await (await b.newContext({ viewport: { width: w, height: h } })).newPage(); a.on('pageerror', (e) => errs.push(e.message));
    await C.boot(a, { cfg: { sound: false, rideWith: 'walsh', dlgAuto: 'tap' } }, '&seed=11&calm');
    await a.evaluate(() => { const pc = window.__pc; new MutationObserver(() => { const x = document.querySelector('.lorePop [data-a="ok"]'); if (x) x.click(); }).observe(document.body, { childList: true, subtree: true }); const reg = pc.NPCS.find((n) => !n.cat && n.d === 0).id;
      pc.dialogue([[reg, 'You came back. I was hoping you would, honestly.'], ['choice', [{ t: '"I wanted to check how the block has been since the last time I was here."', reply: [[reg, 'Better.']] }, { t: '"Tell me what happened after I left, start to finish, and take your time."', reply: [[reg, 'Okay.']] }, { t: '"Is there anyone else on the street I should talk to before I go?"', reply: [[reg, 'Maybe.']] }, { t: '"I can come by tomorrow if now is a bad time for you."', reply: [[reg, 'Fine.']] }]]], () => {}, { focus: [pc.P.x, pc.P.y], place: 'houses' }); });
    for (let i = 0; i < 24; i++) { await a.waitForTimeout(250); if (await a.evaluate(() => !!document.querySelector('#dlg .dlgOpts button'))) break; await a.evaluate(() => document.getElementById('dlg').click()); }
    await a.waitForTimeout(1500);
    const m = await a.evaluate(() => { const st = window.__pc.SC.stageOn, p = document.querySelector('#dlg .dlgPanel').getBoundingClientRect(); return { stage: !!st, feet: st && st.feet, panelH: Math.round(p.height), panelTop: Math.round(p.top) }; });
    console.log(w + 'x' + h + ': ' + JSON.stringify(m)); await a.screenshot({ path: 'w_legs_' + w + '.png' });
    if (!m.stage) errs.push(w + ': no stage'); else { if (m.feet.y == null || m.feet.y > m.panelTop + 2) errs.push(w + ': feet at ' + m.feet.y + ', the card starts at ' + m.panelTop); }
    if (m.panelH > 300) errs.push(w + ': the choice card is ' + m.panelH + ' px tall');
    await a.close(); }
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0);
})();

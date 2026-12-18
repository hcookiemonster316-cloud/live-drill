// de-escalation happens on the street, not in a form (rec 8, 2026-12-18): the landlord call's turns play over the live
// city with no modal open, the tone chips sit under the options, the technique names are not shown on the buttons,
// and the body cam log afterwards still lists each technique used.
const { chromium } = require('playwright'); const C = require('./_calls.js');
(async () => {
  const b = await chromium.launch(); const fail = [];
  for (const [w, h, tag] of [[1280, 720, 'desk'], [390, 844, 'phone']]) {
    const a = await (await b.newContext({ viewport: { width: w, height: h } })).newPage(); a.on('pageerror', (e) => fail.push(e.message));
    await C.boot(a, {}, '&seed=4&calm');
    await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); window.__deDone = null; pc.DE.start({ deesc: 'lockout', where: 'Main St', x: pc.P.x + 2, y: pc.P.y + 1 }, (how) => { window.__deDone = how || 'done'; }); });
    await a.waitForSelector('.deOpts [data-k]'); await a.waitForTimeout(500); await a.screenshot({ path: 'w_destreet_' + tag + '.png' });
    const t = await a.evaluate(() => { const m = document.getElementById('modal'), o = document.querySelector('.deOpts'), v = document.querySelector('.deVoice'), b0 = document.querySelector('.deOpts [data-k] .wlv'); return { modal: !m.hidden, live: !!document.querySelector('#deLive .deOpts'), voiceUnder: !!(o && v && v.getBoundingClientRect().top >= o.getBoundingClientRect().bottom - 2), label: b0 ? b0.getBoundingClientRect().width : -1, cine: document.body.classList.contains('cine') }; });
    console.log(tag + ' turn 1: ' + JSON.stringify(t)); if (t.modal) fail.push(tag + ': a modal is open during the turn'); if (!t.live) fail.push(tag + ': turn not in the street panel'); if (!t.voiceUnder) fail.push(tag + ': tone chips not under the options'); if (t.label > 2) fail.push(tag + ': technique names shown on the buttons');
    const used = []; for (let i = 0; i < 9; i++) { const st = await a.evaluate(() => { const m = document.getElementById('modal'); const bs = [...document.querySelectorAll('#deLive .deOpts [data-k]')]; if (!bs.length) return { done: true, modal: !m.hidden }; const pick = bs.find((x) => /hear|sorry|name|what happened|tell me|sounds|options|explain/i.test(x.innerText)) || bs[0]; const lab = (pick.querySelector('.wlv') || {}).textContent, open0 = !m.hidden; pick.click(); return { lab, modal: open0, mt: m.hidden ? '' : m.innerText.slice(0, 60) + ' E=' + !!window.__pc.DE.state + ' live=' + document.querySelectorAll('#deLive').length }; }); if (st.done) break; if (st.modal) fail.push(tag + ': modal opened mid-talk: ' + st.mt); used.push(st.lab); await a.waitForTimeout(250); }
    await a.waitForFunction(() => !document.getElementById('modal').hidden, null, { timeout: 8000 }).catch(() => {});
    // the debrief (modal) and the body cam log keep the technique names
    const deb = await a.evaluate(() => document.getElementById('modal').innerText); const named = used.filter((u) => u && deb.indexOf(u) >= 0).length;
    console.log(tag + ' used: ' + used.join(' / ') + ' | in debrief: ' + named); await a.screenshot({ path: 'w_destreet_' + tag + '_end.png' });
    if (!/●|■|STOP|REPORT|went home|got away|another day/i.test(deb)) fail.push(tag + ': no debrief after the talk');
    const cam = await a.evaluate(async () => { const b = [...document.querySelectorAll('#modal button')].find((x) => /body cam/i.test(x.innerText)); if (!b) return null; b.click(); await new Promise((r) => setTimeout(r, 500)); return document.getElementById('modal').innerText; });
    if (cam == null) fail.push(tag + ': no body cam review'); else { const inCam = used.filter((u) => u && cam.indexOf(u) >= 0).length; console.log(tag + ' body cam names ' + inCam + ' of ' + used.length + ' techniques'); if (inCam < used.filter(Boolean).length) fail.push(tag + ': body cam log misses techniques'); }
    await a.close();
  }
  console.log(fail.length ? 'ERRORS ' + fail.join(' | ') : 'no errors'); await b.close(); process.exit(fail.length ? 1 : 0);
})();

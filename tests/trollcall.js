// roll call goes back to Briefing Room B (item 6, 2026-12-17): starting a shift after the first shows the room scene
// (sergeant at the lectern, the projector, the partner) instead of the roll-call modal, the perk and lesson focus land on
// a quiet strip afterwards, and the how-to bullets are gone after shift two.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const fail = [];
  for (const [w, h, tag] of [[1280, 720, 'desk'], [390, 844, 'phone']]) {
    const a = await (await b.newContext({ viewport: { width: w, height: h } })).newPage(); a.on('pageerror', (e) => fail.push(e.message));
    await a.goto('http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&cuts&seed=2&calm');
    await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'night', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 99 }, cards: { ch0: 1 }, stat: { shifts: 3 }, cfg: { rideWith: 'walsh' } })));
    await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo');
    let rc = false, modal = false, caps = ''; for (let i = 0; i < 120; i++) { const s = await a.evaluate(() => { const c = document.querySelector('.brief.rc .bfCap'); return { rc: !!document.querySelector('.brief.rc'), cap: c ? c.textContent : '', m: /ROLL CALL/.test((document.querySelector('#modal:not([hidden]) .sceneHead') || {}).textContent || '') }; }); if (s.rc) { rc = true; if (s.cap && caps.indexOf(s.cap) < 0) caps += ' | ' + s.cap; if (i % 10 === 5) await a.screenshot({ path: 'w_rollcall_' + tag + '_' + i + '.png' }); } if (s.m) modal = true; if (rc && !s.rc) break; await a.waitForTimeout(250); }
    if (!rc) fail.push(tag + ': no roll-call room scene'); if (modal) fail.push(tag + ': the old roll-call modal opened');
    const st = await a.waitForSelector('.rcStrip', { timeout: 4000 }).then(() => true).catch(() => false); if (!st) fail.push(tag + ': no perk strip after roll call');
    const cuts = await a.evaluate(() => (globalThis.__rcCuts || []).map((x) => x[1])), bar = 4 * 60 / 70; /* night shift theme, 70 bpm */ const off = []; for (let i = 1; i < cuts.length; i++) { const d = (cuts[i] - cuts[i - 1]) / 1000, r = d % bar; off.push(Math.min(r, bar - r).toFixed(2)); if (Math.min(r, bar - r) > .2) fail.push(tag + ': a roll-call cut fell ' + Math.min(r, bar - r).toFixed(2) + ' s off the bar'); }
    console.log(tag + ': ' + caps.slice(0, 200) + ' | cut offsets from the bar ' + off.join(',')); await a.close();
  }
  const src = require('fs').readFileSync(require('path').join(__dirname, '..', 'academy', 'game.js'), 'utf8'); if (!/shifts \|\| 0\) >= 2 \? '' : '<ul class="how">/.test(src)) fail.push('how-to bullets not gated after shift two');
  console.log(fail.length ? 'ERRORS ' + fail.join(' | ') : 'no errors'); await b.close(); process.exit(fail.length ? 1 : 0);
})();

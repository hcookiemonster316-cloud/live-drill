// One dramatic question per case (dq.js, dqdata.js, journey 100). No browser for the rules: every chapter of the four
// main stories and every side case has a question that ends in a question mark, is short enough for a tracker row, and is
// used once. Then the game: the journal shows the open chapter's question under its title, and the tracker row shows the
// question of the case you're on.
const url = require('url'), path = require('path'), fs = require('fs'), SHOTS = process.env.SHOTS || path.join(__dirname, 'out'); fs.mkdirSync(SHOTS, { recursive: true });
const mod = (f) => import(url.pathToFileURL(path.resolve(__dirname, '../academy/' + f)).href);
(async () => { const errs = [], D = await mod('dqdata.js');
  for (const f of ['story.js', 'tale_fire.js', 'tale_hour.js', 'tale_staged.js']) { const M = await mod(f), C = M.CHAPTERS; C.forEach((c) => { if (!D.DQ_MAIN[c.title]) errs.push(f + ': no question for ' + c.title); }); }
  const sides = []; for (const [f, k] of [['story.js', 'SIDE'], ['sidequests.js', 'SIDE2'], ['sagas.js', 'SAGAS'], ['ways.js', 'SIGNATURE'], ['act2.js', 'ACT2']]) { const X = (await mod(f))[k]; (Array.isArray(X) ? X : []).forEach((q) => sides.push(q)); }
  sides.forEach((q) => { if (!D.DQ_SIDE[q.id]) errs.push('no question for side case ' + q.id + ' (' + q.title + ')'); });
  const all = Object.values(D.DQ_MAIN).concat(Object.values(D.DQ_SIDE)); all.forEach((t) => { if (!/\?$/.test(t)) errs.push('not a question: ' + t); if (t.length > 95) errs.push('too long for a tracker row: ' + t); });
  if (new Set(all).size !== all.length) errs.push('a question is used twice'); console.log('questions', all.length, 'side cases', sides.length);
  if (process.env.NOBROWSER) { console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0); }
  const { chromium } = require('playwright'), PORT = process.env.PORT || 8765, b = await chromium.launch();
  for (const [vw, vh, tag] of (process.env.ONE ? [[1280, 800, 'desk']] : [[1280, 800, 'desk'], [400, 860, 'phone']])) {
    const a = await b.newPage({ viewport: { width: vw, height: vh } }); a.on('pageerror', (e) => errs.push(tag + ': ' + e.message));
    await a.goto('http://localhost:' + PORT + '/academy/?mock&skiptitle&calm&seed=7'); await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Adam-7', home: 1, unlocked: [0, 1], shift: 'day', unit: 'patrol', xp: 900, calls: 30, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, bg: 'none', story: { 0: 99, 1: 1 }, stat: { shifts: 6 } })));
    await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.click('#mDone', { timeout: 3000 }).catch(() => {});
    await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 40000 }); await a.evaluate(() => { window.__pc.holdCalls(9999); window.__pc.closeModal(); });
    const j = await a.evaluate(async () => { const pc = window.__pc; pc.journal(); await new Promise((r) => setTimeout(r, 600)); const b0 = [...document.querySelectorAll('[data-j]')].find((x) => /stor|quest|case/i.test(x.dataset.j + x.textContent)); if (b0) { b0.click(); await new Promise((r) => setTimeout(r, 400)); } return [...document.querySelectorAll('#modal .jDQ')].map((e) => e.textContent).slice(0, 3); });
    await a.screenshot({ path: SHOTS + '/j18_dqjournal_' + tag + '.png' }); console.log(tag, 'journal', JSON.stringify(j)); if (!j.some((t) => /gray sedan came from/.test(t))) errs.push(tag + ': the journal does not show the open chapter\'s question');
    let tq = null; for (let i = 0; i < 20 && !tq; i++) { tq = await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); const e = document.querySelector('#qTrack .qtQ'); return e ? e.textContent : null; }); if (!tq) await a.waitForTimeout(500); }
    await a.screenshot({ path: SHOTS + '/j18_dqtrack_' + tag + '.png' }); console.log(tag, 'tracker', tq); if (!tq) errs.push(tag + ': the tracker shows no question');
    await a.close(); }
  await b.close(); console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0); })();

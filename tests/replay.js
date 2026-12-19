// rec 462: a replay benchmark. Speed A/B runs used to play a fixed spot for a few seconds; real play (driving, calls,
// talking, choosing) wasn't repeatable. A session is a list of real inputs with their times since the shift began:
// clicks and taps (on the street by screen position, on the HUD and dialogue by the element they hit) and keys.
//   capture(page)            starts recording on a page that is in a shift; stop() returns the events
//   play(page, events, ms)   plays them back at the same times (a seeded shift: &seed=N, the same as when recorded)
//   node tests/replay.js record [out.json] [seconds]   records a session played by a small bot through real clicks
//                                                      (drive to far corners, take calls, talk them through)
// tests/speedab.js plays tests/replay/shift60.json on both builds when REPLAY=1 (or a path) is set.
const fs = require('fs'), path = require('path');
const SAVE = { cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 99 } };
const SEED = 21, VIEW = { width: 1280, height: 720 };
// start a seeded shift the same way for recording and playback
async function enter(page, base) {
  await page.goto(base + '?mock&skiptitle&seed=' + SEED); await page.evaluate((s) => localStorage.setItem('patrolcity:v1', JSON.stringify(s)), SAVE);
  await page.goto(base + '?mock&skiptitle&seed=' + SEED); await page.waitForSelector('#start:not([hidden])', { timeout: 180000 }); await page.click('#stGo');
  await page.waitForFunction(() => window.__pc && window.__pc.W && (!document.getElementById('ld') || document.getElementById('ld').hidden), null, { timeout: 120000 });
}
async function capture(page) {
  await page.evaluate(() => { const t0 = performance.now(), ev = window.__REC = [];
    const sel = (el) => { for (let e = el; e && e !== document.body; e = e.parentElement) { if (e.id) return '#' + e.id + (e === el ? '' : ' ' + el.tagName.toLowerCase() + (el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/)[0] : '')); } return null; };
    document.addEventListener('pointerdown', (e) => { const s = e.target.id === 'view' ? null : sel(e.target), opts = e.target.closest && e.target.closest('.dlgOpts button, .dlgOpts [data-k]'); const all = opts ? [...opts.parentElement.children].indexOf(opts) : -1; ev.push({ t: Math.round(performance.now() - t0), k: 'tap', x: Math.round(e.clientX), y: Math.round(e.clientY), sel: s, opt: all }); }, true);
    document.addEventListener('keydown', (e) => ev.push({ t: Math.round(performance.now() - t0), k: 'key', key: e.key }), true); });
  return { stop: () => page.evaluate(() => window.__REC.slice()) };
}
// taps on the street go by screen position; on anything else by the element (falling back to the position)
async function play(page, events, ms) {
  const t0 = Date.now(); let i = 0;
  while (Date.now() - t0 < ms) { const now = Date.now() - t0;
    while (i < events.length && events[i].t <= now) { const e = events[i++];
      try { if (e.k === 'key') await page.keyboard.press(e.key === ' ' ? 'Space' : e.key);
        else if (e.opt >= 0) { const b = page.locator('.dlgOpts > *').nth(e.opt); if (await b.count()) await b.click({ timeout: 300 }); else await page.mouse.click(e.x, e.y); }
        else if (e.sel && !/^#view\b/.test(e.sel)) { const l = page.locator(e.sel).first(); if (await l.isVisible().catch(() => false)) await l.click({ timeout: 300 }).catch(() => page.mouse.click(e.x, e.y)); else await page.mouse.click(e.x, e.y); }
        else await page.mouse.click(e.x, e.y); } catch (err) {} }
    await page.waitForTimeout(Math.max(5, Math.min(100, (events[i] ? events[i].t : ms) - (Date.now() - t0)))); }
  return i;
}
module.exports = { capture, play, enter, SEED, VIEW };
if (require.main === module && process.argv[2] === 'record') (async () => {
  const { chromium } = require('playwright'); const out = process.argv[3] || path.join(__dirname, 'replay', 'shift60.json'), secs = +(process.argv[4] || 60);
  const b = await chromium.launch(); const page = await (await b.newContext({ viewport: VIEW })).newPage();
  await enter(page, 'http://localhost:' + (process.env.PORT || 8765) + '/academy/'); const rec = await capture(page); const t0 = Date.now();
  // the bot plays through the same doors a player uses: it only clicks
  while (Date.now() - t0 < secs * 1000) {
    const act = await page.evaluate(() => { const vis = (id) => { const e = document.getElementById(id); return e && !e.hidden && e.offsetParent !== null; };
      if (vis('modal')) { const b = [...document.querySelectorAll('#modal #mDone, #modal #mClose, #modal button')].find((x) => x.offsetParent !== null && x.getBoundingClientRect().width > 0); if (b) { const r = b.getBoundingClientRect(); return ['click', r.x + r.width / 2, r.y + r.height / 2]; } }
      if (vis('dlg')) { const o = document.querySelector('#dlg .dlgOpts > *'); const t = o || document.querySelector('#dlg .dlgPanel'); if (t) { const r = t.getBoundingClientRect(); return ['click', r.x + r.width / 2, r.y + r.height / 2]; } }
      const pc = window.__pc, P = pc.P; if (P.path && P.path.length > 1) return ['wait'];
      const cc = document.getElementById('ccGo'); if (cc && cc.offsetParent !== null && !(pc.curCall && pc.curCall.accepted)) { const r = cc.getBoundingClientRect(); return ['click', r.x + r.width / 2, r.y + r.height / 2]; }
      if (!P.inCar) { const b = document.getElementById('bCar'); if (b && b.offsetParent !== null) { const r = b.getBoundingClientRect(); return ['click', r.x + r.width / 2, r.y + r.height / 2]; } }
      const W = pc.W, N = Math.round(Math.sqrt(W.g.length)), rnd = () => { window.__botR = (Math.imul(window.__botR || 12345, 1103515245) + 12345) >>> 0; return window.__botR / 4294967296; }; /* the bot's own dice: the game's seeded ones stay as they would be in playback */ for (let k = 0; k < 60; k++) { const x = Math.floor(rnd() * N), y = Math.floor(rnd() * N); if (W.g[y * N + x] !== pc.TROAD) continue; const d = Math.hypot(x - P.x, y - P.y); if (d < 6 || d > 14) continue; const [sx, sy] = pc.scr(x + .5, y + .5); if (sx > 40 && sy > 90 && sx < innerWidth - 160 && sy < innerHeight - 90) return ['click', sx, sy]; } return ['wait']; });
    if (act[0] === 'click') await page.mouse.click(act[1], act[2]); await page.waitForTimeout(act[0] === 'click' ? 700 : 400); }
  const ev = await rec.stop(); fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, JSON.stringify({ seed: SEED, view: VIEW, secs, events: ev }, null, 0) + '\n');
  console.log('recorded', ev.length, 'inputs in', secs, 's ->', out); await b.close(); })();

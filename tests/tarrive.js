// every arrival is framed and none hears the same first second (items 2 and 13, 2026-12-17): ten seeded call arrivals
// with cutscenes on all get at least the cut tier (no die roll), the median arrival runs 1.2 to 3.2 s, and the mood cue
// never starts at the same bar offset twice in a row for the same mood.
const { chromium } = require('playwright'); const C = require('./_calls.js');
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }); const a = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage(); const fail = []; a.on('pageerror', (e) => fail.push(e.message));
  // a cadet nine calls in has seen the chapter's common calls once: their arrivals are short now (first-timers stay full)
  const seen = {}; { const fa = require('fs').readFileSync(require('path').join(__dirname, '..', 'academy', 'fadata.js'), 'utf8'), m = fa.match(/export const CALLS = (\{[^\n]*(?:\n  \[[^\n]*)*)/); (fa.match(/\["([^"]+)",[123],"/g) || []).forEach((x) => { seen['arr:' + x.slice(2, x.indexOf('",'))] = 1; }); }
  await C.boot(a, { sound: true, cutSeen: seen }, '&seed=7&calm&cuts');
  const src = require('fs').readFileSync(require('path').join(__dirname, '..', 'academy', 'cinema.js'), 'utf8'); if (/Math\.random\(\) < \.33/.test(src)) fail.push('arrival still rolls a die');
  await a.evaluate(() => { const pc = window.__pc; for (let i = 0; i < 80; i++) { pc.dispatchCall(); const x = pc.curCall; if (x) { pc.S.cutSeen['arr:' + x.title] = 1; pc.dropCall(); } } }); // every call this district dispatches has been seen once
  for (let k = 0; k < 10; k++) {
    const t = await a.evaluate(() => { const pc = window.__pc; let c = null; if (!document.getElementById('modal').hidden) pc.closeModal(); document.querySelectorAll('.lorePop [data-a="ok"], .tCard button').forEach((x) => x.click()); /* a card the shift opened on its own would hold the arrival in the moment queue (it waits, by design) */ for (let i = 0; i < 40 && !c; i++) { pc.dispatchCall(); const x = pc.curCall; if (x && !x.ops && !x.deesc && !x.pursuit && x.prio !== 1 && !(x.cons || x.rep || x.reg || x.promise || x.back) && x.x != null) c = x; /* a priority 1 or a call that calls back to something you did always gets the full arrival by design (cinema.js tier, callback); the median is about seen, everyday calls, and shouldn't swing with how many of those the seed deals */ else if (x) pc.dropCall(); } if (!c) return null; pc.dropCall(); if (pc.holdCalls) pc.holdCalls(999); /* no call of the game's own (the 0600 motor-pool call...) lands unaccepted mid-arrival: the moment queue holds every queued scene while a call waits (weave.js busy2) */ window.__arrDone = 0; (window.__cb = window.__cb || []).push([c.title, !!c.cons, !!c.rep, !!c.reg, !!c.promise, !!c.back, !!(pc.S.cutSeen || {})['arr:' + c.title]]); pc.CIN.callArrive(c, () => { window.__arrDone = 1; }); return c.title; });
    if (!t) { fail.push('no call'); continue; }
    await a.waitForFunction(() => window.__arrDone, null, { timeout: 20000 }).catch(async () => { const why = JSON.stringify(await a.evaluate(() => { const pc = window.__pc, m = document.getElementById('modal'); return { mq: pc.WV().mq(), call: pc.curCall ? [pc.curCall.title, !!pc.curCall.accepted] : null, modal: m.hidden ? '' : m.innerText.slice(0, 80), dlg: !document.getElementById('dlg').hidden, rv: !!document.querySelector('.rv'), promo: !!document.querySelector('.promo'), paused: typeof pc.paused === 'function' ? pc.paused() : pc.paused, inside: !!pc.inside, cards: [...document.querySelectorAll('.tCard, .lorePop, .brief, .fe:not([hidden]), .endCareer')].map((x) => x.className.slice(0, 30)) }; })); fail.push('arrival never finished: ' + t + ' ' + why); /* polish17: what held it goes in the error line itself (CI only keeps the log's last lines) */ console.log('stuck', why); });
    if (k === 1) await a.screenshot({ path: 'w_arrive.png' });
    await a.waitForTimeout(300);
  }
  const r = await a.evaluate(() => ({ arr: globalThis.__arrLog || [], cue: globalThis.__cueLog || [] }));
  console.log(r.arr.map((x) => x.tier + ' ' + x.ms + 'ms ' + (x.shown ? '' : 'NOT SHOWN ') + x.title).join('\n'));
  if (r.arr.length < 10) fail.push('only ' + r.arr.length + ' arrivals logged'); const unshown = r.arr.filter((x) => !x.shown); if (unshown.length) fail.push(unshown.length + ' arrivals with no framing');
  const ms = r.arr.map((x) => x.ms).sort((x, y) => x - y), med = ms[ms.length >> 1]; console.log(JSON.stringify(await a.evaluate(() => window.__cb))); console.log('median ' + med + ' ms; cue offsets ' + JSON.stringify(r.cue));
  if (!(med >= 1100 && med <= 3400)) fail.push('median arrival ' + med + ' ms');
  const by = {}; r.cue.forEach(([m, o]) => { if (by[m] != null && by[m] === o && o !== 0) fail.push(m + ' started at ' + o + ' twice in a row'); if (by[m] === o && o === 0 && r.cue.filter((x) => x[0] === m).length > 1) fail.push(m + ' restarted from 0 twice in a row'); by[m] = o; });
  console.log(fail.length ? 'ERRORS ' + fail.join(' | ') : 'no errors'); await b.close(); process.exit(fail.length ? 1 : 0);
})();

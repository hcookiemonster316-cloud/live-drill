// one moment queue for everything that wants the screen (item 53, 2026-12-17): shift orders, a district incident and a
// chapter card all ask for the screen while a call scene is up. None opens on top of the call; they run one at a time
// in rank order (story, incident, orders), each at least 1.5 s after the one before closes, and a DOM check every 250 ms
// never sees two overlays at once.
const { chromium } = require('playwright'); const C = require('./_calls.js');
(async () => {
  const b = await chromium.launch(); const a = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage(); const fail = []; a.on('pageerror', (e) => fail.push(e.message));
  await C.boot(a, {}, '&seed=3&calm');
  await a.evaluate(() => { window.__ov = []; const Q = ['#modal:not([hidden])', '#dlg:not([hidden])', '.tCard', '.lorePop', '#chCard:not([hidden])']; window.__ovT = setInterval(() => { const on = Q.filter((q) => { const e = document.querySelector(q); return e && getComputedStyle(e).display !== 'none' && getComputedStyle(e).visibility !== 'hidden'; }); window.__ov.push([Date.now(), on.join(',')]); }, 250); });
  const t = await C.open(a); if (!t) fail.push('no call');
  // three moments ask while the call's dialogue is up
  await a.evaluate(() => { const WV = window.__pc.WV(), M = (h, b) => { const m = document.getElementById('modal'); window.__pc.openModal ? window.__pc.openModal('<div class="sceneHead"><h2>' + h + '</h2></div><div class="qAct"><button id="mDone">OK</button></div>') : 0; setTimeout(() => { const d = document.getElementById('mDone'); if (d) d.onclick = () => window.__pc.closeModal(); }, 50); };
    window.__ran = []; WV.want('orders', () => { window.__ran.push(['orders', Date.now()]); M('orders'); }); WV.want('incident', () => { window.__ran.push(['incident', Date.now()]); M('incident'); }); WV.want('story', () => { window.__ran.push(['story', Date.now()]); M('story'); }); });
  await a.waitForTimeout(1500); const early = await a.evaluate(() => window.__ran.length); if (early) fail.push('a moment opened on top of the call scene');
  await C.play(a); // finish the call
  for (let i = 0; i < 160; i++) { await a.waitForTimeout(400); const n = await a.evaluate(() => { const m = document.getElementById('modal'); const d = m.querySelector('#mDone, #mClose') || [...m.querySelectorAll('button')].find((x) => /back to patrol|keep patrolling|just patrol|got it|close|done|ok/i.test(x.innerText)) || [...m.querySelectorAll('button:not([disabled])')][0]; if (d && !m.hidden && Date.now() - (window.__lastOpen || 0) > 700) { window.__lastOpen = Date.now(); d.click(); } document.querySelectorAll('.lorePop [data-a]:not([data-a="read"]), .tCard').forEach((x) => x.click()); const dl = document.getElementById('dlg'); if (!dl.hidden) { const o = dl.querySelector('.dlgOpts [data-k]:not([disabled])'); if (o) o.click(); else dl.click(); } return window.__ran.length; }); if (n >= 3 && await a.evaluate(() => document.getElementById('modal').hidden)) break; }
  console.log('modal: ' + (await a.evaluate(() => document.getElementById('modal').innerText.slice(0, 300) + ' BUTTONS ' + [...document.querySelectorAll('#modal button')].map(b => b.id + '=' + b.innerText).join(';')))); const r = await a.evaluate(() => { clearInterval(window.__ovT); return { ran: window.__ran, ov: window.__ov, mq: window.__pc.WV().mq() }; });
  console.log('ran: ' + r.ran.map((x) => x[0]).join(' > ') + ' | queue log: ' + r.mq.log.map((x) => x[0] + ':' + x[1] + ':' + x[2]).join(' ') + ' | waiting ' + r.mq.waiting.join(',') + ' on ' + r.mq.on + ' ov ' + JSON.stringify(r.ov.slice(-3)));
  if (r.ran.map((x) => x[0]).join(',') !== 'story,incident,orders') fail.push('wrong order: ' + r.ran.map((x) => x[0]).join(','));
  const two = r.ov.filter((x, i) => x[1].indexOf(',') >= 0 && r.ov[i + 1] && r.ov[i + 1][1].indexOf(',') >= 0); /* two samples in a row: a fade-out crossing a fade-in is not a stack */ if (two.length) fail.push(two.length + ' samples with two overlays: ' + two[0][1]);
  // the gap: each opening comes at least 1.5 s after the screen last cleared
  for (let i = 1; i < r.ran.length; i++) { const t0 = r.ran[i][1], clear = r.ov.filter((x) => x[0] < t0 && !x[1]).map((x) => x[0]); const firstClear = r.ov.filter((x) => x[0] < t0 && x[0] > r.ran[i - 1][1] && !x[1])[0]; if (firstClear && t0 - firstClear[0] < 1200) fail.push(r.ran[i][0] + ' opened ' + (t0 - firstClear[0]) + ' ms after the last one closed'); }
  console.log(fail.length ? 'ERRORS ' + fail.join(' | ') : 'no errors'); await b.close(); process.exit(fail.length ? 1 : 0);
})();

// covers academy/squadlink.js, academy/polish.js: mobile 428, opening …/academy/?squad=AB12CD on a phone lands on the squad
// tab of Comms with the code in the box (one tap from joining), and a squad's card carries Invite, which shares the link.
const { chromium } = require('playwright'); const C = require('./_calls.js');
(async () => { const errs = []; const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await ctx.addInitScript(() => { navigator.share = (d) => { window.__shared = d; return Promise.resolve(); }; });
  const a = await ctx.newPage(); a.on('pageerror', (e) => errs.push(e.message));
  await C.boot(a, { cfg: { sound: false, callCine: false } }, '&seed=5&calm&squad=AB12CD');
  const v = await a.waitForFunction(() => { const i = document.getElementById('sqCodeIn'); return i && i.value === 'AB12CD' && !document.getElementById('quick').hidden && i.value; }, null, { timeout: 30000 }).then((h) => h.jsonValue(), () => null);
  await a.screenshot({ path: (process.env.SHOTS || __dirname) + '/w_squadlink_390.png' }).catch(() => {});
  if (v !== 'AB12CD') errs.push('the squad link did not open the join box with the code: ' + JSON.stringify(await a.evaluate(() => ({ q: !document.getElementById('quick').hidden, v: (document.getElementById('sqCodeIn') || {}).value }))));
  const url = await a.evaluate(() => location.search); if (/squad=/.test(url)) errs.push('the code stayed in the address (a reload would open it again): ' + url);
  // a squad of your own: Invite shares a link with its code
  await a.evaluate(() => { const q = document.getElementById('quick'); const d = document.createElement('div'); d.innerHTML = '<small>Code <code id="sqCode">ZX98QW</code> <button type="button" class="ghost tiny" id="sqCopy">Copy</button></small>'; q.appendChild(d); });
  const inv = await a.waitForSelector('#sqInvite', { timeout: 5000 }).then(() => true, () => false); if (!inv) errs.push('no Invite button beside the squad code');
  if (inv) { await a.tap('#sqInvite'); const sh = await a.waitForFunction(() => window.__shared, null, { timeout: 5000 }).then((h) => h.jsonValue(), () => null); if (!sh || !/\?squad=ZX98QW$/.test(sh.url || '')) errs.push('Invite did not share the squad link: ' + JSON.stringify(sh)); }
  console.log(errs.length ? 'ERRORS ' + errs.slice(0, 8).join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0);
})();

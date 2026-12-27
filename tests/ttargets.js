// covers academy/index.html (mobile rec 484): a touch-target census on a 390x844 phone. Each screen (the street, the pause
// menu, the full map, Comms) counts its visible, topmost controls under 44x44 px; the counts are kept in
// tests/targets.json and may only go down. A count above its baseline fails; one below it is reported so the baseline can
// be lowered (UPDATE=1 writes the new counts).
const fs = require('fs'), path = require('path'); const { chromium } = require('playwright'); const C = require('./_calls.js');
const FILE = path.join(__dirname, 'targets.json');
const census = () => { const out = []; for (const e of document.querySelectorAll('button,a[href],input,select,[role=button]')) { const r = (e.closest('label') || e).getBoundingClientRect(); /* a field inside its label: the whole label takes the tap */ if (!r.width || !r.height || r.bottom <= 0 || r.top >= innerHeight || r.right <= 0 || r.left >= innerWidth) continue; const cs = getComputedStyle(e); if (cs.visibility === 'hidden' || +cs.opacity < .05 || e.closest('[hidden]')) continue; const h = document.elementFromPoint(Math.min(innerWidth - 1, Math.max(0, (r.left + r.right) / 2)), Math.min(innerHeight - 1, Math.max(0, (r.top + r.bottom) / 2))); if (!h || !(h === e || e.contains(h))) continue; if (r.width < 43.5 || r.height < 43.5) out.push((e.id || String(e.className).split(' ')[0] || e.tagName) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height)); } return out; };
(async () => { const errs = []; const base = fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, 'utf8')) : {}; const now = {};
  const b = await chromium.launch(); const a = await (await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true })).newPage(); a.on('pageerror', (e) => errs.push(e.message));
  await C.boot(a, { cfg: { sound: false, callCine: false } }, '&seed=9&calm'); await a.waitForFunction(() => document.querySelectorAll('.hBot button').length > 3, null, { timeout: 30000 }); await a.waitForTimeout(1200);
  const shot = async (k) => { const L = await a.evaluate(census); now[k] = L.length; console.log(k + ': ' + L.length + ' under 44 px ' + JSON.stringify(L.slice(0, 12))); };
  await shot('street');
  await a.tap('#bPause'); await a.waitForTimeout(800); await shot('pause'); await a.keyboard.press('Escape'); await a.waitForTimeout(600);
  await a.tap('#bMap'); await a.waitForTimeout(1000); await shot('map'); await a.keyboard.press('Escape'); await a.waitForTimeout(600);
  await a.tap('#bRadio'); await a.waitForTimeout(800); await shot('comms');
  if (process.env.UPDATE) { fs.writeFileSync(FILE, JSON.stringify(now, null, 1) + '\n'); console.log('baseline written'); }
  else for (const k in now) { if (base[k] == null) errs.push('no baseline for ' + k + ' (run with UPDATE=1)'); else if (now[k] > base[k]) errs.push(k + ': ' + now[k] + ' targets under 44 px, baseline ' + base[k]); else if (now[k] < base[k]) console.log(k + ' went down from ' + base[k] + ' to ' + now[k] + ': lower the baseline (UPDATE=1)'); }
  console.log(errs.length ? 'ERRORS ' + errs.slice(0, 8).join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0);
})();

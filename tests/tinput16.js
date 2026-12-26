// no text input zooms the page on iOS (mobile rec 280): on a touch phone every text input, select and textarea the game
// makes (intranet search, body cam log search, How to Play search, case file search, a map pin's name) computes to 16 px or more.
// covers academy/index.html
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const errs = [];
  const ctx = await b.newContext({ viewport: { width: 390, height: 664 }, isMobile: true, hasTouch: true }); const a = await ctx.newPage(); a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&seed=2&calm'); await a.waitForSelector('#start:not([hidden])');
  const r = await a.evaluate(() => { const host = document.createElement('div'); host.className = 'dlg'; host.innerHTML = '<input type="search" class="dlgFind"><input type="search" class="htQ"><input id="cfIn" type="search"><input class="fmName" type="text"><div class="itn"><input type="search"></div><select><option>a</option></select><textarea></textarea>'; document.body.appendChild(host);
    const out = [...host.querySelectorAll('input,select,textarea')].map((e) => [e.className || e.id || e.tagName, parseFloat(getComputedStyle(e).fontSize)]); host.remove(); return out; });
  console.log(JSON.stringify(r)); r.forEach(([k, px]) => { if (px < 16) errs.push(k + ' is ' + px + ' px on a phone (iOS zooms the page)'); });
  const d = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage(); await d.goto('http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle'); await d.waitForSelector('#start:not([hidden])');
  const dk = await d.evaluate(() => { const e = document.createElement('input'); e.className = 'dlgFind'; e.type = 'search'; document.body.appendChild(e); const px = parseFloat(getComputedStyle(e).fontSize); e.remove(); return px; }); console.log('desktop dlgFind', dk);
  console.log(errs.length ? 'ERRORS ' + errs.join(' | ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();

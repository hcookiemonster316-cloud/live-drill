// a phone type floor (mobile recs 115, 116): on the owner's phone size (412x915, touch, 2.625x) and the small one (360x740),
// no visible text on the street HUD, a call card, a conversation, the pause menu or a card is under 12 CSS px, and the
// action bar's labels are 11 px or more. Census of every visible text node (the canvas draws its own type and isn't here).
const { chromium } = require('playwright'); const C = require('./_calls.js');
(async () => { const errs = [], b = await chromium.launch();
  for (const [w, h, dpr] of [[412, 915, 2.625], [360, 740, 2]]) {
    const a = await (await b.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true, deviceScaleFactor: dpr })).newPage(); a.on('pageerror', (e) => errs.push(e.message));
    await C.boot(a, { cfg: { sound: false } }, '&seed=9&calm');
    const census = (tag) => a.evaluate((tag) => { const out = new Map(), walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n;
      while ((n = walk.nextNode())) { const t = n.nodeValue.trim(); if (!t || !/[A-Za-z0-9]/.test(t)) continue; const el = n.parentElement; if (!el || el.closest('[hidden],[aria-hidden="true"],script,style,svg,canvas,.srOnly,.sr')) continue; const r = el.getBoundingClientRect(); if (!r.width || !r.height || r.bottom <= 0 || r.top >= innerHeight || r.right <= 0 || r.left >= innerWidth) continue;
        let p = el, vis = true; while (p && p !== document.body) { const s = getComputedStyle(p); if (s.visibility === 'hidden' || s.display === 'none' || +s.opacity < .05) { vis = false; break; } p = p.parentElement; } if (!vis) continue;
        const fs = parseFloat(getComputedStyle(el).fontSize); if (fs > 0 && fs < 11.95) { const nm = (e) => e.id ? '#' + e.id : e.tagName.toLowerCase() + (e.className && typeof e.className === 'string' && e.className.trim() ? '.' + e.className.trim().split(/\s+/).join('.') : ''), k = (el.parentElement && !el.id ? nm(el.parentElement) + ' > ' : '') + nm(el) + ' ' + fs.toFixed(1) + 'px'; if (!out.has(k)) out.set(k, t.slice(0, 24)); } }
      return [...out].map(([k, t]) => tag + ' ' + k + ' "' + t + '"'); }, tag);
    const pass = async (tag) => { await a.waitForTimeout(600); const l = await census(w + ' ' + tag); console.log(w + ' ' + tag + ': ' + (l.length ? '\n  ' + l.join('\n  ') : 'nothing under 12 px')); errs.push(...l); };
    await a.evaluate(() => document.querySelectorAll('.lorePop').forEach((x) => x.remove())); await pass('street');
    const bar = await a.evaluate(() => [...document.querySelectorAll('.hBot button')].filter((x) => x.offsetParent).map((x) => { const l = [...x.childNodes].find((c) => c.nodeType === 3 && c.nodeValue.trim()) ? x : x.querySelector('span,small,b,em'); return Math.round(parseFloat(getComputedStyle(l || x).fontSize) * 10) / 10; }));
    console.log(w + ' action bar labels: ' + bar.join(', ')); if (bar.some((v) => v < 11)) errs.push(w + ': action bar labels under 11 px (' + bar.join(', ') + ')');
    const t = await C.open(a); if (t) { await pass('call scene'); await C.clear(a); }
    await a.evaluate(() => window.__pc.motorPool()); await pass('card'); await a.evaluate(() => window.__pc.closeModal());
    await a.keyboard.press('Escape'); await pass('pause menu'); await a.keyboard.press('Escape');
    await a.close(); }
  console.log(errs.length ? 'ERRORS ' + errs.length + ' small texts' : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0);
})();

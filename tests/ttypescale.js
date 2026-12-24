// covers academy/index.html (mobile rec 117): one type scale for phones. Every phone-scoped rule (body.phHud /
// body.phLand / body.ffPhone) sizes text with the tokens (--t-body 16, --t-line 17, --t-small 13, --t-label 12,
// --t-head 22), never a hard-coded size; and on a 412x915 street no visible HUD text is under 12 px.
const fs = require('fs'), path = require('path'); const { chromium } = require('playwright'); const C = require('./_calls.js');
(async () => { const errs = [], html = fs.readFileSync(path.join(__dirname, '..', 'academy', 'index.html'), 'utf8');
  const css = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join('\n').replace(/\/\*[\s\S]*?\*\//g, '');
  let n = 0; for (const m of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) { const sel = m[1], body = m[2]; if (!/phHud|phLand|ffPhone/.test(sel)) continue; for (const f of body.matchAll(/font-size:\s*([^;}!]+)/g)) { n++; const v = f[1].trim(); if (!/^var\(--t-[a-z]+\)$|^0$|^inherit$/.test(v)) errs.push(sel.trim().slice(-60) + ' { font-size: ' + v + ' }'); } }
  console.log(n + ' phone font sizes checked');
  const b = await chromium.launch(); const a = await (await b.newContext({ viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true })).newPage(); a.on('pageerror', (e) => errs.push(e.message));
  await C.boot(a, { cfg: { sound: false, callCine: false } }, '&seed=9&calm'); await a.waitForTimeout(800);
  const small = await a.evaluate(() => { const out = [], tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let t; while ((t = tw.nextNode())) { const s = t.textContent.trim(), e = t.parentElement; if (!s || !e || e.closest('[hidden],#dlg,#modal,#fe,svg,canvas,.lorePop')) continue; const r = e.getBoundingClientRect(); if (!r.width || r.bottom < 0 || r.top > innerHeight) continue; const cs = getComputedStyle(e); if (cs.visibility === 'hidden' || +cs.opacity < .1) continue; let z = 1, q = e; while (q) { z *= parseFloat(getComputedStyle(q).zoom) || 1; q = q.parentElement; } const fs = parseFloat(cs.fontSize) * z; if (fs > 0 && fs < 11.95) /* 0: text hidden on purpose (a dot, an icon-only chip) */ out.push((e.id || String(e.className).split(' ')[0] || e.tagName) + ' "' + s.slice(0, 16) + '" ' + fs.toFixed(1)); } return [...new Set(out)]; });
  console.log('street text under 12 px: ' + JSON.stringify(small.slice(0, 12))); await a.screenshot({ path: 'w_typescale.png' }); if (small.length) errs.push('text under 12 px on the phone street: ' + small.slice(0, 6).join(', '));
  console.log(errs.length ? 'ERRORS ' + errs.slice(0, 8).join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0);
})();

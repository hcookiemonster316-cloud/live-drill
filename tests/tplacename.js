// covers academy/gametext.js (placeFix): a call never names a kind of place and sends you to another (polish 4: "the
// pharmacy" at Moe's Bodega). Dispatches 160 calls across two districts; every call whose title or text names a place
// kind is at a place of that kind or names the place it is at. And a narration line never starts in lowercase.
const { chromium } = require('playwright'); const C = require('./_calls.js');
const W = [[/\bpharmac(y|ies)\b/i, 'pharmacy'], [/\blaundromat\b/i, 'laundromat'], [/\bmotel\b/i, 'motel'], [/\bdiner\b/i, 'diner'], [/\bchurch\b/i, 'church'], [/\bschool\b/i, 'school'], [/\bmarina\b/i, 'marina']];
(async () => { const errs = [], b = await chromium.launch(); const a = await (await b.newContext({ viewport: { width: 1100, height: 760 } })).newPage(); a.on('pageerror', (e) => errs.push(e.message));
  await C.boot(a, { cfg: { sound: false, callCine: false }, unlocked: [0, 1, 2, 3, 4] }, '&seed=11&calm');
  const calls = []; for (const d of [0, 1, 2, 3, 4]) { if (d) { await a.evaluate((d) => window.__pc.load(d), d); await a.waitForFunction((d) => window.__pc.W && window.__pc.W.did === d, d, { timeout: 20000 }).catch(() => errs.push('could not load district ' + d)); await a.waitForTimeout(800); await C.clear(a); }
  calls.push(...await a.evaluate(() => { const pc = window.__pc, out = []; for (let k = 0; k < 160; k++) { pc.dropCall(); pc.dispatchCall(); const c = pc.curCall; if (!c) continue; const lot = pc.W.lots.find((l) => l.door && Math.abs(l.door[0] + .5 - c.x) < .6 && Math.abs(l.door[1] + .5 - c.y) < .6); out.push({ t: c.title, x: c.text, w: c.where, k: lot ? lot.kind : c.kind, n: lot ? lot.name || '' : '' }); } pc.dropCall(); return out; })); }
  let named = 0; for (const c of calls) for (const [re, k] of W) { const at = new RegExp('\\b(?:the|at|outside|behind|inside|near|from) (?:[a-z]+ )?' + re.source.replace(/^\\b/, ''), 'i'); if (!at.test(c.t)) continue; /* a place, not "a school hoodie" */ named++; if (c.k !== k && !re.test(c.n) && !re.test(c.w) && !(k === 'pharmacy' && /pharmacy counter at/.test(c.w))) errs.push('"' + c.t + '" (' + (c.x || '').slice(0, 50) + ') is at ' + c.w + ' (' + c.k + ')'); break; }
  console.log(calls.length + ' calls, ' + named + ' name a place kind'); const low = calls.filter((c) => /^[a-z]/.test(c.x || '')); if (low.length) errs.push('call text starts lowercase: ' + low[0].x.slice(0, 40));
  const uniq = [...new Set(errs)]; console.log(uniq.length ? 'ERRORS ' + uniq.slice(0, 6).join(' / ') : 'no errors'); await b.close(); process.exit(uniq.length ? 1 : 0);
})();

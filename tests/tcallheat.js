// covers academy/callheat.js, academy/fullmap.js (satisfaction 95; Mech-AD): the full map's Call heat layer glows at
// places that keep calling (city26.js's hot spots); a place that cooled since the last look turns the layer on for that
// look, cools in front of you and is named under the map; a fixed place is a blue ring; a second look has no news; a tap on a glow names the place, its calls and Route (Mech-AE).
const { chromium } = require('playwright'); const C = require('./_calls.js');
const SHOTS = (process.env.SHOTS || '.') + '/';
(async () => { const b = await chromium.launch(); const errs = [];
  for (const vp of [{ tag: 'phone', width: 390, height: 844, isMobile: true, hasTouch: true }, { tag: 'desk', width: 1280, height: 800 }]) {
    const ctx = await b.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: !!vp.isMobile, hasTouch: !!vp.hasTouch }); const a = await ctx.newPage(); const pe = []; a.on('pageerror', (e) => pe.push(e.message));
    await C.boot(a, { cfg: { sound: false } }, '&seed=6&calm');
    await a.waitForFunction(() => !!document.getElementById('chmCss'), null, { timeout: 40000 }).catch(() => errs.push(vp.tag + ': callheat.js never installed'));
    const setup = await a.evaluate(() => { const pc = window.__pc, S = pc.S, W = pc.W, P = pc.P, sh = pc.MEM.shiftNo, d = W.did; const lots = (W.lots || []).filter((l) => l.name && l.door).sort((p, q) => Math.hypot(p.door[0] - P.x, p.door[1] - P.y) - Math.hypot(q.door[0] - P.x, q.door[1] - P.y)).slice(0, 3);
      const k = lots.map((l) => d + ':' + l.name); S.c26 = S.c26 || { hs: {}, fx: {}, why: {} }; S.c26.hs = {}; S.c26.fx = {};
      S.c26.hs[k[0]] = { n: [sh, sh, sh - 1, sh - 2, sh - 3], t: 'Noise complaint', x: lots[0].door[0], y: lots[0].door[1] }; S.c26.hs[k[1]] = { n: [sh, sh - 1, sh - 2, sh - 3], t: 'Shoplifting', x: lots[1].door[0], y: lots[1].door[1] }; S.c26.hs[k[2]] = { n: [sh, sh - 1], t: 'Fight', x: lots[2].door[0], y: lots[2].door[1] };
      S.chm = { seen: {} }; return { k, names: lots.map((l) => l.name) }; });
    const look = async (name, mid) => { await a.evaluate(() => document.getElementById('bMap').click()); await a.waitForSelector('canvas.fmCv', { timeout: 8000 }); await a.waitForTimeout(mid ? 1100 : 2900);
      if (name) await a.screenshot({ path: SHOTS + 'tmechad_heat_' + name + '_' + vp.tag + '.png' });
      const r = await a.evaluate(() => { const f = document.querySelector('[data-f="heat"]'), c = document.querySelector('.chmCap'); return { key: !!f, on: !!(f && f.classList.contains('on')), cap: c ? c.textContent : null, capOn: !!(c && c.classList.contains('on')), seen: JSON.stringify(window.__pc.S.chm.seen), cooled: (window.__pc.S.stat || {}).heatCooled || 0 }; });
      if (!mid) { await a.waitForTimeout(400); } await a.keyboard.press('Escape'); await a.waitForTimeout(500); return r; };
    const first = await look('first');
    // two shifts of work: the busiest place's calls thin out, the second is fixed from the hot spot list
    await a.evaluate((k) => { const S = window.__pc.S, sh = window.__pc.MEM.shiftNo; S.c26.hs[k[0]].n = [sh, sh - 3]; S.c26.fx[k[1]] = { k: 'fix', sh: sh - 2, done: sh }; }, setup.k);
    const mid = await look('cooling', true); const after = await a.evaluate(() => window.__pc.S.stat.heatCooled || 0);
    const again = await look('');
    // the layer is drawn: warm pixels where the heat is, blue at the fixed place
    await a.evaluate(() => document.getElementById('bMap').click()); await a.waitForSelector('[data-f="heat"]'); await a.click('[data-f="heat"]'); await a.waitForTimeout(700);
    const px = await a.evaluate(() => { const c = document.querySelector('canvas.fmCv'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let warm = 0, blue = 0, bm = [0]; for (let i = 0; i < d.length; i += 16) { if (d[i + 2] - d[i] > bm[0]) bm = [d[i + 2] - d[i], d[i], d[i + 1], d[i + 2]]; const r = d[i], G = d[i + 1], B = d[i + 2]; if (r > 150 && r > G + 50 && r > B + 70) warm++; if (B > 100 && B > G + 12 && B > r + 40) blue++; } return { warm, blue, bm }; });
    await a.screenshot({ path: SHOTS + 'tmechad_heat_layer_' + vp.tag + '.png' });
    // a tap on the hottest glow opens a card naming the place and its calls (Mech-AE)
    const hot = await a.evaluate(() => { const c = document.querySelector('canvas.fmCv'), r = c.getBoundingClientRect(), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let best = -1, at = null; for (let y = 0; y < c.height; y += 2) for (let x = 0; x < c.width; x += 2) { const i = (y * c.width + x) * 4, v = d[i] - d[i + 2] + d[i + 1] * .2; if (d[i] > 200 && v > best) { best = v; at = [x, y]; } } return at && [r.left + at[0] * r.width / c.width, r.top + at[1] * r.height / c.height]; });
    let tap = null; if (hot) { if (vp.hasTouch) await a.touchscreen.tap(hot[0], hot[1]); else await a.mouse.click(hot[0], hot[1]); await a.waitForTimeout(400); tap = await a.evaluate(() => { const c = document.querySelector('.fmCard'); return c && !c.hidden ? c.textContent : null; }); await a.screenshot({ path: SHOTS + 'tmechae_heat_tap_' + vp.tag + '.png' }); }
    if (!tap || !/Call heat/.test(tap) || !/calls? in 20 shifts|you fixed it/.test(tap) || !setup.names.some((n) => tap.includes(n)) || !/Route/.test(tap)) errs.push(vp.tag + ': a tap on a hot spot did not name the place and its calls: ' + tap);
    await a.keyboard.press('Escape');
    console.log(vp.tag, JSON.stringify({ first, mid, after, again, px }));
    if (!first.key) errs.push(vp.tag + ': no Call heat layer in the map key'); if (first.on || first.cap) errs.push(vp.tag + ': the first look turned the layer on or had news');
    if (!mid.on) errs.push(vp.tag + ': a cooled place did not turn the layer on'); if (!mid.cap || !setup.names.slice(0, 2).every((n) => mid.cap.includes(n)) || mid.cap.includes(setup.names[2])) errs.push(vp.tag + ': the line under the map did not name the two cooled places only: ' + mid.cap);
    if (!mid.capOn) errs.push(vp.tag + ': the cooled line was not shown'); if (after !== 2) errs.push(vp.tag + ': heatCooled counted ' + after);
    if (again.cap || again.on) errs.push(vp.tag + ': a second look had news again'); if (!(px.warm > 20)) errs.push(vp.tag + ': the heat glow was not drawn ' + JSON.stringify(px)); if (!(px.blue > 2)) errs.push(vp.tag + ': the fixed place\'s blue ring was not drawn ' + JSON.stringify(px));
    if (pe.length) errs.push(vp.tag + ' page errors: ' + pe.slice(0, 2).join(' / ')); await ctx.close(); }
  await b.close(); console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0);
})();

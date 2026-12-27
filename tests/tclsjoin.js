// Join a classmate's call in progress, solo (mechanics 289 solo, clsjoin.js): the classmate on your beat takes a call a
// few blocks away (on the radio, and their cruiser on the street with its lights on, drawn like any cadet on a call);
// walking up offers one chip; on scene they say what they need and the three choices belong to that call (two right,
// each tagged with a way, one plausible mistake); the right help pays you (RP) and them (trust, the class night); the
// mistake pays nothing; each classmate's two calls alternate (the one you had longest ago first). Shots on phone and
// desktop: their lights on the street, and the scene.
const { chromium } = require('playwright'); const fs = require('fs'); const C = require('./_calls.js');
(async () => { const errs = []; const shots = process.env.SHOTS || '.'; try { fs.mkdirSync(shots, { recursive: true }); } catch (e) {}
  const b = await chromium.launch();
  for (const vp of [{ width: 1280, height: 800, tag: 'desk' }, { width: 390, height: 844, tag: 'phone' }]) {
    const ctx = await b.newContext({ viewport: { width: vp.width, height: vp.height } }); const a = await ctx.newPage(); a.on('pageerror', (e) => errs.push(vp.tag + ': ' + e.message));
    await C.boot(a, { xp: 900, calls: 20, stat: { shifts: 4 } }, '&calm&seed=17');
    await a.evaluate(() => { const pc = window.__pc; pc.holdCalls(99999); if (pc.curCall) pc.dropCall(); pc.closeModal(); });
    { let ok = false; for (let i = 0; i < 360 && !ok; i++) { ok = await a.evaluate(async () => { const m = await import('./mechb.js'); return !!(m.MB.clsJoin && m.MB.cls); }); if (!ok) await a.waitForTimeout(250); } if (!ok) { errs.push(vp.tag + ': clsjoin.js never loaded'); await ctx.close(); continue; } }
    // every call: three choices, two right and one wrong, each with a way and a reply; two calls per classmate
    const tab = await a.evaluate(async () => { const { SCN } = await import('./clsjoin.js'), out = []; Object.keys(SCN).forEach((id) => { if (SCN[id].length < 2) out.push(id + ' has one call'); SCN[id].forEach((s) => { const r = s.opts.filter((o) => o[2]).length; if (s.opts.length !== 3 || r !== 2) out.push(id + ':' + s.k + ' is not two right and one wrong'); s.opts.forEach((o) => { if (!/^(talk|look|book|fast)$/.test(o[1]) || !o[3]) out.push(id + ':' + s.k + ' option without a way or a reply'); }); const L = s.opts.map((o) => o[0].length); if (Math.max(...L) > Math.min(...L) * 1.7) out.push(id + ':' + s.k + ' options differ a lot in length ' + L.join('/')); }); }); return out; });
    tab.forEach((m) => errs.push(vp.tag + ': ' + m));
    const st = await a.evaluate(async () => { const pc = window.__pc, m = await import('./mechb.js'), J = m.MB.clsJoin, mate = m.MB.cls.MATES[0]; const ok = J.start(mate, J.SCN.pike[0]), L = J.state(), o = pc.CMH.others[L && L.key]; return { ok, key: L && L.key, st: o && o.st, v: o && o.v, d: L ? Math.hypot(L.x - pc.P.x, L.y - pc.P.y) : -1, radio: [...document.querySelectorAll('#radioLog *, .rlLine, #rl *')].map((x) => x.textContent).join('|').slice(-300) }; });
    console.log(vp.tag, 'start', JSON.stringify(st)); if (!st.ok || st.st !== 'call' || !st.v || !(st.d >= 7 && st.d <= 15)) errs.push(vp.tag + ': the classmate\'s call did not show a few blocks away ' + JSON.stringify(st));
    // walk up: the chip
    await a.evaluate(async () => { const pc = window.__pc, L = (await import('./mechb.js')).MB.clsJoin.state(); pc.P.x = L.x + 2.5; pc.P.y = L.y + 1.5; pc.P.path = []; pc.late.unpause && pc.late.unpause(); });
    await a.waitForTimeout(1800); await a.screenshot({ path: shots + '/tmechz_clsjoin_street_' + vp.tag + '.png' });
    const chip = await a.waitForFunction(() => [...document.querySelectorAll('.ackChip')].some((x) => /second officer/.test(x.textContent)), null, { timeout: 30000 }).then(() => true).catch(() => false);
    if (!chip) errs.push(vp.tag + ': no join chip when you walked up');
    const xp0 = await a.evaluate(() => window.__pc.S.xp), t0 = await a.evaluate(() => (window.__pc.S.npc || {}).pike || 0);
    if (chip) await a.evaluate(() => [...document.querySelectorAll('.ackChip')].find((x) => /second officer/.test(x.textContent)).click()); else await a.evaluate(async () => (await import('./mechb.js')).MB.clsJoin.join());
    await a.waitForFunction(() => document.querySelectorAll('.dlgOpts [data-k], .dlgOpts button').length >= 3 || /reaching/.test((document.getElementById('dlg') || document.body).innerText), null, { timeout: 8000 }).catch(() => {});
    for (let i = 0; i < 6 && !(await a.evaluate(() => document.querySelectorAll('.dlgOpts button').length >= 3)); i++) { await a.evaluate(() => { const n = document.querySelector('.dlgNext, #dlgNext, .dlgTap'); if (n) n.click(); }); await a.waitForTimeout(300); }
    const opts = await a.evaluate(() => [...document.querySelectorAll('.dlgOpts button')].map((x) => x.innerText));
    await a.screenshot({ path: shots + '/tmechz_clsjoin_scene_' + vp.tag + '.png' });
    if (!opts.some((o) => /passenger side/.test(o))) errs.push(vp.tag + ': the scene\'s choices are not this call\'s ' + JSON.stringify(opts));
    await a.evaluate(() => { const x = [...document.querySelectorAll('.dlgOpts button')].find((q) => /passenger side/.test(q.innerText)); if (x) x.click(); window.__pc.calm(false); }); /* the pay waits for a free beat, which &calm holds */
    for (let i = 0; i < 12 && (await a.evaluate(() => { const d = document.getElementById('dlg'); return !!(d && !d.hidden); })); i++) { await a.evaluate(() => { const d = document.getElementById('dlg'); if (d && !d.querySelector('.dlgOpts button')) d.click(); }); await a.waitForTimeout(400); } /* the reply, then the scene closes */
    await a.waitForFunction((x0) => window.__pc.S.xp > x0, xp0, { timeout: 8000 }).catch(() => {});
    const r = await a.evaluate(() => ({ xp: window.__pc.S.xp, t: (window.__pc.S.npc || {}).pike || 0, n: (window.__pc.S.clsNight || {}).n || 0, done: !!(window.__pc.CMH.others.cls_pike || {}).st }));
    console.log(vp.tag, 'paid', JSON.stringify(r), xp0, t0); if (!(r.xp > xp0) || !(r.t > t0) || !r.n) errs.push(vp.tag + ': the right help did not pay both ' + JSON.stringify(r));
    // the next call from Pike is his other one
    const nx = await a.evaluate(async () => { const m = await import('./mechb.js'); return m.MB.clsJoin.pick('pike', window.__pc.S).k; }); if (nx !== 'stair') errs.push(vp.tag + ': Pike\'s next call is not his other one: ' + nx);
    await ctx.close(); }
  await b.close(); console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0); })();

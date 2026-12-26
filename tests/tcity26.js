// The city remembers (city26.js): 191 the hot spot list on the front board (a reason found by walking up, a response,
// off the list two shifts after fixing the cause), 178 a balanced patrol and a block that felt watched, 189 prevention
// adds up on the shift report with a bonus for two kinds.
const { chromium } = require('playwright'); const fs = require('fs'); const C = require('./_calls.js');
(async () => { const errs = [];
  const shots = process.env.SHOTS || 'out'; try { fs.mkdirSync(shots, { recursive: true }); } catch (e) {}
  const b = await chromium.launch();
  for (const vp of [{ width: 1100, height: 760, tag: 'desk' }, { width: 390, height: 780, tag: 'phone' }]) {
    const a = await b.newPage({ viewport: { width: vp.width, height: vp.height } }); a.on('pageerror', (e) => errs.push(vp.tag + ': ' + e.message));
    await C.boot(a, { xp: 1300, calls: 60, stat: { shifts: 15, survey: 1 }, cal: { day: 6 }, survey: { 0: 0 } }, '&calm&seed=26');
    await a.evaluate(() => { const pc = window.__pc; pc.VAR.wantPair = () => false; pc.holdCalls(99999); if (pc.curCall) pc.dropCall(); const bn = document.getElementById('banner'); if (bn) bn.style.visibility = 'hidden'; });
    let ok = false; for (let i = 0; i < 80 && !ok; i++) { ok = await a.evaluate(async () => !!(await import('./mechb.js')).MB.c26); if (!ok) await a.waitForTimeout(250); } if (!ok) { errs.push('city26.js did not load'); break; }
    // ---------- 191 ----------
    const L = await a.evaluate(async () => { const pc = window.__pc, W = pc.W, M = (await import('./mechb.js')).MB.c26, l = W.lots.filter((x) => x.name && x.door && /store|gas|pawn|bar|diner|shop|retail|cafe/.test(x.kind || ''))[0] || W.lots.find((x) => x.name && x.door);
      const one = M.list(W.did).length; ['Shoplifter in the back aisle', 'Shoplifter left on foot'].forEach((t) => pc.WV().emit('call', { title: t, where: l.name, did: W.did, x: l.door[0] + .5, y: l.door[1] + .5 }, { n: 1, right: 1, choices: [] }));
      pc.WV().emit('call', { title: 'Loud music next door', where: 'Some Other Place', did: W.did, x: 5, y: 5 }, { n: 1, right: 1, choices: [] });
      const li = M.list(W.did); return { one, n: li.length, where: li[0] && li[0].where, name: l.name, kind: l.kind, door: l.door }; });
    console.log(vp.tag, 'hot', JSON.stringify(L)); if (L.one || L.n !== 1 || L.where !== L.name) errs.push(vp.tag + ': the hot spot list did not list the place that called twice (and only it)');
    await a.evaluate((L) => { const pc = window.__pc; pc.P.x = L.door[0] + .5; pc.P.y = L.door[1] + 1.5; }, L);
    let why = null; for (let i = 0; i < 40 && !why; i++) { why = await a.evaluate(async () => { const M = (await import('./mechb.js')).MB.c26; M.tick(); return Object.keys(M.X().why)[0] || null; }); if (!why) await a.waitForTimeout(250); }
    if (!why) errs.push(vp.tag + ': walking up to the hot spot did not show its reason');
    await a.evaluate(() => window.__pc.CASE.open()); await a.waitForTimeout(400);
    const bd = await a.evaluate(() => { const h = document.querySelector('.c26Hot'); if (h) h.scrollIntoView({ block: 'center' }); return h ? h.textContent : ''; }); await a.waitForTimeout(200);
    await a.screenshot({ path: shots + '/tmechr_hotspots_' + vp.tag + '.png' });
    if (!/HOT SPOTS/.test(bd) || !/dead/.test(bd)) errs.push(vp.tag + ': the front board does not show the hot spot and its reason: ' + bd.slice(0, 160));
    const opts = await a.evaluate(() => { const b0 = document.querySelector('[data-c26f]'); if (!b0) return null; b0.click(); return [...document.querySelectorAll('.c26Opts button')].map((x) => x.textContent); });
    await a.waitForTimeout(150); await a.screenshot({ path: shots + '/tmechr_hotresp_' + vp.tag + '.png' });
    console.log(vp.tag, 'opts', JSON.stringify(opts)); if (!opts || opts.length !== 3) errs.push(vp.tag + ': no three responses on the hot spot');
    else { const ln = opts.map((t) => t.length); if (Math.max(...ln) - Math.min(...ln) > 16) errs.push(vp.tag + ': the responses are not similar in length: ' + ln); }
    const fx = await a.evaluate(async () => { const pc = window.__pc, M = (await import('./mechb.js')).MB.c26; const b1 = [...document.querySelectorAll('.c26Opts button')].find((x) => /light/.test(x.textContent)); if (!b1) return 'no fix button'; b1.click(); const Z = M.X(), k = Object.keys(Z.fx)[0];
      const early = (pc.S.stat || {}).hotFixed || 0; M.onShift(); const still = !Z.fx[k].done; Z.fx[k].sh -= 2; M.onShift(); return { early, still, done: !!Z.fx[k].done, st: (pc.S.stat || {}).hotFixed || 0, left: M.list(pc.W.did).length, settled: !!((pc.S.callers || {})[k] || {}).settled }; });
    console.log(vp.tag, 'fix', JSON.stringify(fx)); if (!fx || !fx.still || !fx.done || !fx.st || fx.left) errs.push(vp.tag + ': fixing the cause did not take the place off the list after two shifts: ' + JSON.stringify(fx));
    await a.evaluate(() => document.querySelector('#mClose, .mClose, [data-close]') && document.querySelector('#mClose, .mClose, [data-close]').click());
    if (vp.tag === 'phone') { await a.close(); continue; }
    // ---------- 178 ----------
    const bal = await a.evaluate(async () => { const pc = window.__pc, M = (await import('./mechb.js')).MB.c26, Z = M.X(); Z.bp = { sh: pc.MEM.shiftNo, did: pc.W.did, c: {}, n: 0 }; for (let i = 0; i < 10; i++) { Z.bp.c[i + ',3'] = 4; Z.bp.n += 4; }
      const xp0 = pc.S.xp, h = M.balEnd(); await new Promise((r) => setTimeout(r, 900)); const warm = Object.keys((pc.S.btrust || {})[pc.W.did] || {}).filter((k) => /,3$/.test(k)).length;
      Z.bp = { sh: pc.MEM.shiftNo, did: pc.W.did, c: { '6,6': 60, '6,7': 5 }, n: 65 }; const h2 = M.balEnd(); return { h, warm, xp: pc.S.xp - xp0, h2, w: ((pc.S.btrust || {})[pc.W.did] || {})['6,6'] }; });
    console.log('bal', JSON.stringify(bal).slice(0, 400)); if (!/balanced patrol/.test(bal.h) || !bal.warm || bal.xp < 15) errs.push('a balanced patrol was not paid'); if (!/felt watched|feel watched/.test(bal.h2) || bal.w !== -1) errs.push('a block you parked on did not feel watched');
    // ---------- 189 ----------
    const pv = await a.evaluate(async () => { const pc = window.__pc, M = (await import('./mechb.js')).MB.c26, Z = M.X(); Z.pv = null; M.tick(); Z.pv = Z.pv || { sh: pc.MEM.shiftNo, b: {} }; Z.pv.b = Object.assign({}, Z.pv.b, { survey: 0, checkKept: 0, hotFixed: 0 }); pc.S.stat.survey = 1; pc.S.stat.checkKept = 1;
      const xp0 = pc.S.xp, h = M.prevEnd(); await new Promise((r) => setTimeout(r, 1300)); return { h, xp: pc.S.xp - xp0 }; });
    console.log('prev', JSON.stringify(pv).slice(0, 400)); if (!/PREVENTION/.test(pv.h) || pv.xp < 10) errs.push('prevention work was not added up and paid');
    const ht = await a.evaluate(async () => { const H = await import('./howto.js'); const all = H.HOWTO.flatMap((s) => s[1]); return ['hotspots', 'balpatrol', 'prevention'].filter((k) => !all.some((e) => e[0] === k) || !H.MECHANICS[k]); });
    if (ht.length) errs.push('no How to Play page for ' + ht.join(', '));
    await a.close(); }
  await b.close(); console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0); })();

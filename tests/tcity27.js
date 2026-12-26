// The city remembers, part two (city27.js, mech-s): 179 the trust map says what each block gives you (camera, neighbors'
// tips, phone tree) and marks the blocks that give you something; +5 a neighbor's tip and the read mark on calls there;
// 184 the phone tree takes a wrong answer off the first question; 185 a red block shows why and two ways back: the door
// talk (owning it pays, defensiveness costs) and a clean call there (+1 more).
const { chromium } = require('playwright'); const fs = require('fs'); const C = require('./_calls.js');
(async () => { const errs = [];
  const shots = process.env.SHOTS || 'out'; try { fs.mkdirSync(shots, { recursive: true }); } catch (e) {}
  const b = await chromium.launch();
  for (const vp of [{ width: 1100, height: 760, tag: 'desk' }, { width: 390, height: 780, tag: 'phone' }]) {
    const a = await b.newPage({ viewport: { width: vp.width, height: vp.height } }); a.on('pageerror', (e) => errs.push(vp.tag + ': ' + e.message));
    await C.boot(a, { xp: 1300, calls: 60, stat: { shifts: 15 }, cal: { day: 6 } }, '&calm&seed=27');
    await a.evaluate(() => { const pc = window.__pc; pc.VAR.wantPair = () => false; pc.holdCalls(99999); if (pc.curCall) pc.dropCall(); const bn = document.getElementById('banner'); if (bn) bn.style.visibility = 'hidden'; });
    let ok = false; for (let i = 0; i < 120 && !ok; i++) { ok = await a.evaluate(async () => !!(await import('./mechb.js')).MB.c27); if (!ok) await a.waitForTimeout(250); } if (!ok) { errs.push('city27.js did not load'); break; }
    // ---------- +5 tip and read; +7 phone tree ----------
    const g = await a.evaluate(async () => { const pc = window.__pc, S = pc.S, did = pc.W.did, M = (await import('./mechb.js')).MB.c27; const bx = 4, by = 4, k = bx + ',' + by, x = bx * 11 + 7, y = by * 11 + 7;
      S.btrust = S.btrust || {}; S.btrust[did] = S.btrust[did] || {}; S.btrust[did][k] = 5;
      const L = [['caller', 'Hi.'], ['choice', [{ t: 'a', wayName: 'w', eff: 'quiet' }, { t: 'b', wayName: 'w', eff: 'observe' }, { t: 'c', wayName: 'w', eff: 'direct' }], 'How?']], c = { title: 'x', x, y, did, rules: { intent: 'nervous' } };
      M.gen(c, L); const tip = L.find((l) => l[0] === 'narr'), rd = L.find((l) => l[0] === 'choice')[1].filter((o) => o.read).map((o) => o.eff);
      M.X().tree[did] = { [k]: 1 }; const q = { q: 'Q?', opts: ['A', 'B', 'C', 'D'], c: 2 }, L2 = [['choice', [{ t: 'a' }], 'x'], ['q', q, 'castillo']]; M.gen({ title: 'y', x, y, did, rules: {} }, L2); await new Promise((r) => setTimeout(r, 20));
      const P = M.perks(did, k); return { tip: tip && tip[1], rd, n: q.opts.length, right: q.opts[q.c], tree: !!L2.find((l) => l[0] === 'narr'), perks: P.out };
    });
    console.log(vp.tag, 'gen', JSON.stringify(g));
    if (!g.tip || /\b(he|she|him|her)\b/i.test(g.tip)) errs.push(vp.tag + ': no neutral neighbor tip on a +5 block: ' + g.tip);
    if (g.rd.join() !== 'quiet') errs.push(vp.tag + ': the read mark did not go on the way that fits a nervous person: ' + g.rd);
    if (g.n !== 3 || g.right !== 'C' || !g.tree) errs.push(vp.tag + ': the phone tree did not take one wrong answer off (and keep the right one)');
    if (g.perks.length < 2) errs.push(vp.tag + ': perks() does not list the tip and the tree');
    // ---------- 185: red block, why, the door chip ----------
    const r = await a.evaluate(async () => { const pc = window.__pc, S = pc.S, did = pc.W.did, M = (await import('./mechb.js')).MB.c27; const bx = Math.floor((pc.P.x - 2) / 11), by = Math.floor((pc.P.y - 2) / 11), k = bx + ',' + by;
      S.btrust[did][k] = -3; M.why({ x: pc.P.x, y: pc.P.y, did }, 'On the call at the corner store you chose to search the next customer\'s bag, and the block saw it.'); M.X().ask = {}; M.tick(); return { k, v: S.btrust[did][k] }; });
    let chip = null; for (let i = 0; i < 180 && !chip; i++) { chip = await a.evaluate(() => { const c = [...document.querySelectorAll('.ackChip')].find((x) => /Ask at a door/.test(x.textContent)); if (c) { c.click(); return c.textContent; } return null; }); if (!chip) await a.waitForTimeout(250); }
    if (!chip) errs.push(vp.tag + ': no door chip on a red block; chips up: ' + await a.evaluate(() => [...document.querySelectorAll('.ackChip')].map((x) => x.textContent + '|' + x.className).join(' / ') + ' free=' + JSON.stringify({ sb: window.__pc.storyBusy, sc: !!window.__pc.scene, dlg: document.getElementById('dlg').hidden, m: document.getElementById('modal').hidden, cur: !!window.__pc.curCall }))); else {
      let opts = null; for (let i = 0; i < 60 && !opts; i++) { opts = await a.evaluate(() => { const d = document.getElementById('dlg'); if (!d || d.hidden) return null; const bs = [...d.querySelectorAll('.dlgOpts [data-k]:not([disabled])')]; if (bs.length >= 4) return bs.map((x) => x.innerText.replace(/\s+/g, ' ').trim()); if (bs.length) bs[0].click(); else d.click(); return null; }); if (!opts) await a.waitForTimeout(200); }
      if (!opts) errs.push(vp.tag + ': the door talk never offered its answers'); else { await a.waitForTimeout(250); await a.screenshot({ path: shots + '/tmechs_doortalk_' + vp.tag + '.png' }); const ln = opts.map((t) => t.replace(/^\d+\s*/, '').length); if (Math.max(...ln) - Math.min(...ln) > 16) errs.push(vp.tag + ': door answers differ in length ' + ln);
        await a.evaluate(() => { const bs = [...document.querySelectorAll('#dlg .dlgOpts [data-k]:not([disabled])')]; bs.find((x) => /got it wrong/.test(x.innerText)).click(); }); await a.waitForTimeout(400);
        const v = await a.evaluate((k) => window.__pc.S.btrust[window.__pc.W.did][k], r.k); if (v !== r.v + 2) errs.push(vp.tag + ': owning it did not add 2 trust (' + r.v + ' -> ' + v + ')');
        await a.evaluate(() => { const pc = window.__pc; for (let i = 0; i < 12; i++) { const d = document.getElementById('dlg'); if (!d || d.hidden) break; d.click(); } try { pc.dlg && pc.dlg.close && pc.dlg.close(); } catch (e) {} const d = document.getElementById('dlg'); if (d) d.hidden = true; pc.setPaused && pc.setPaused(false); }); } }
    // a clean call on a block still in the red pays one more
    const cc = await a.evaluate(async () => { const pc = window.__pc, S = pc.S, did = pc.W.did; const bx = 8, by = 2, k = bx + ',' + by; S.btrust[did][k] = -2; pc.WV().emit('call', { title: 'Noise complaint', where: 'Elm St', did, x: bx * 11 + 7, y: by * 11 + 7 }, { right: 1, choices: [{ good: 1 }], qs: [{ ok: true }] }); return S.btrust[did][k]; });
    if (cc !== -1) errs.push(vp.tag + ': a clean call on a red block did not pay +1 (' + cc + ')');
    // ---------- the map ----------
    await a.evaluate(() => { const pc = window.__pc, S = pc.S, did = pc.W.did; S.btrust[did]['4,4'] = 7; S.btrust[did]['8,2'] = -3; });
    await a.evaluate(() => { const b0 = document.getElementById('bPause'); if (b0) b0.click(); }); await a.waitForTimeout(300);
    let opened = false; for (let i = 0; i < 40 && !opened; i++) { opened = await a.evaluate(() => { const t = [...document.querySelectorAll('.pmT')].find((x) => /Community Trust Map/.test(x.innerText)); if (t) { t.click(); return true; } return false; }); if (!opened) await a.waitForTimeout(250); }
    if (!opened) errs.push(vp.tag + ': could not open the trust map'); else {
      let marked = 0; for (let i = 0; i < 20 && !marked; i++) { marked = await a.evaluate(() => document.querySelectorAll('.tmCell.c27Has').length); if (!marked) await a.waitForTimeout(150); }
      if (!marked) errs.push(vp.tag + ': no cell marked as giving you something');
      const t1 = await a.evaluate(() => { const g = document.querySelector('.tmGrid'); g.children[4 * 13 + 4].click(); return document.getElementById('tmInfo').innerText; });
      const t2 = await a.evaluate(() => { const g = document.querySelector('.tmGrid'); g.children[2 * 13 + 8].click(); const i = document.getElementById('tmInfo'); i.scrollIntoView({ block: 'center' }); return i.innerText; });
      await a.waitForTimeout(200); await a.screenshot({ path: shots + '/tmechs_trustmap_' + vp.tag + '.png' });
      console.log(vp.tag, 'map', JSON.stringify([t1, t2]));
      if (!/gives you/.test(t1) || !/phone tree/.test(t1)) errs.push(vp.tag + ': the map does not say what a +7 block gives you');
      const ad = await a.evaluate(async () => { const M = (await import('./mechb.js')).MB.c27; for (let i = 0; i < 20 && !M.season(); i++) await new Promise((r) => setTimeout(r, 100)); const g = document.querySelector('.tmGrid'); g.children[4 * 13 + 4].click(); const bt = document.querySelector('[data-c27ad]'); if (!bt) return { none: 1, sea: M.season() }; bt.click(); await new Promise((r) => setTimeout(r, 50)); const A = M.X().ad; const S = window.__pc.S, did = window.__pc.W.did; S.btrust[did]['4,4'] += 3; window.__pc.WV().emit('call', { title: 'Noise complaint', where: 'Elm', did, x: 4 * 11 + 7, y: 4 * 11 + 7 }, { right: 1, choices: [{ good: 1 }], qs: [] }); g.children[4 * 13 + 4].click(); const txt = document.getElementById('tmInfo').innerText, mark = g.children[4 * 13 + 4].classList.contains('c27Ad1'); A.sea = 'old-season'; const rp0 = S.xp; M.seasonTurn(); return { A: !!A, txt, mark, paid: A.paid }; });
      await a.waitForTimeout(150); await a.screenshot({ path: shots + '/tmechs_adopt_' + vp.tag + '.png' }); console.log(vp.tag, 'adopt', JSON.stringify(ad));
      if (!ad.A || !ad.mark || !/Your block this season: trust \+3/.test(ad.txt) || !/1 call/.test(ad.txt) || !ad.paid) errs.push(vp.tag + ': adopting a block did not mark it, track it and pay at the season\'s turn ' + JSON.stringify(ad));
      if (!/Why:/.test(t2) || !/Two ways back/.test(t2)) errs.push(vp.tag + ': the map does not say why a red block doubts you and how back'); }
    if (vp.tag === 'desk') { const ht = await a.evaluate(async () => { const H = await import('./howto.js'); const all = H.HOWTO.flatMap((s) => s[1]); return ['trustperks', 'wayback', 'adopt'].filter((k) => !all.find((e) => e[0] === k) || !H.MECHANICS[k]); }); if (ht.length) errs.push('no How to Play page or registry row for ' + ht); }
    await a.close(); }
  await b.close(); console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0); })();

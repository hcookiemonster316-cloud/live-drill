// Co-op 289 and 300 (coop3.js, mech-x): a classmate holding cover makes the arrest a two-person arrest (the line in
// the arrest's script, the debrief row, 5 RP and trust); a squadmate on a call nearby offers one chip to join as the
// second officer, the role pays, your presence shows you on their call, and their cover counts for your arrest.
const { chromium } = require('playwright'); const fs = require('fs'); const C = require('./_calls.js');
(async () => { const errs = [];
  const shots = process.env.SHOTS || 'out'; try { fs.mkdirSync(shots, { recursive: true }); } catch (e) {}
  const b = await chromium.launch();
  for (const vp of [{ width: 1100, height: 760, tag: 'desk' }, { width: 390, height: 780, tag: 'phone' }].filter((v) => !process.env.VP || v.tag === process.env.VP)) {
    const ctx = await b.newContext({ viewport: { width: vp.width, height: vp.height } }); const a = await ctx.newPage(); a.on('pageerror', (e) => errs.push(vp.tag + ': ' + e.message));
    await a.goto(C.BASE('&calm&seed=73')); await a.evaluate(() => { localStorage.removeItem('liveMockDB'); sessionStorage.setItem('liveMockUid', 'umechx2'); });
    await C.boot(a, { xp: 1300, calls: 60, stat: { shifts: 15 }, cal: { day: 6 }, sqCsTold: 1 }, '&calm&seed=73');
    await a.evaluate(() => { const pc = window.__pc; pc.holdCalls(99999); if (pc.curCall) pc.dropCall(); });
    let ok = false; for (let i = 0; i < 320 && !ok; i++) { ok = await a.evaluate(async () => { const MB = (await import('./mechb.js')).MB; return !!(MB.coop3 && MB.cls && window.__pc.CMH && window.__pc.CMH.net); }); if (!ok) await a.waitForTimeout(250); }
    if (!ok) { errs.push(vp.tag + ': coop3.js did not load'); await ctx.close(); continue; }
    // 300 solo: a classmate on scene holds cover while you cuff clean
    const x0 = await a.evaluate(() => window.__pc.S.xp);
    const cf = await a.evaluate(async () => { const pc = window.__pc, MB = (await import('./mechb.js')).MB; const c = { title: 'Warrant service', prio: 1, accepted: true, x: pc.P.x, y: pc.P.y, where: 'the duplex', clsR: { id: 'tremblay', on: 1 }, aiBk: { name: 'Cadet Tremblay (academy class)', n: 'cls_tremblay', arrived: true } };
      const L = pc.late.arrestLines(c), fx = L.find((n) => n[0] === 'fx' && /cuffLines/.test(String(n[1]))); c.procDone = { cover: 1, cuffs: 1 }; c.cuffQ = 2; const line = fx ? fx[1]() : []; const t0 = (pc.S.npc || {}).tremblay || 0; pc.EP.afterCall(c, () => {}); pc.closeModal();
      return { fx: !!fx, line: (line[0] || [])[1] || '', rows: (c.mbRows || []).map((r) => r[1]), tr: ((pc.S.npc || {}).tremblay || 0) - t0 }; });
    let paid = 0; for (let i = 0; i < 80 && paid < 5; i++) { paid = await a.evaluate((x0) => { const rv = document.querySelector('.rv [data-a="keep"]'); if (rv) rv.click(); return window.__pc.S.xp - x0; }, x0); if (paid < 5) await a.waitForTimeout(250); }
    console.log(vp.tag, 'cuff', JSON.stringify(cf), paid); if (!cf.fx || !/^Cadet Tremblay held cover/.test(cf.line) || cf.rows.indexOf('Two-person arrest') < 0 || cf.tr !== 2 || /* one for the rally hand, one for the cover */ paid < 5) errs.push(vp.tag + ': the two-person arrest did not play ' + JSON.stringify(cf) + ' ' + paid);
    const none = await a.evaluate(async () => { const MB = (await import('./mechb.js')).MB; const c = { procDone: { cuffs: 1 }, cuffQ: 2 }; return MB.coop3.cuffLines(c).length; });
    if (none) errs.push(vp.tag + ': an arrest with nobody on cover still played the cover line');
    // 289: a squadmate on a call nearby, one chip, join as the second officer
    await a.evaluate(() => window.__pc.CMH.squadCreate('Night Owls'));
    const code = await a.waitForFunction(() => { const s = window.__pc.CMH.COMMS.squad; return s && s.code; }, null, { timeout: 15000 }).then((h) => h.jsonValue()).catch(() => null);
    if (!code) { errs.push(vp.tag + ': no squad'); await ctx.close(); continue; }
    const did = await a.evaluate(() => window.__pc.W.did), shift = await a.evaluate(() => window.__pc.S.shift);
    await a.evaluate(({ code, did, shift }) => { const pc = window.__pc, n = pc.CMH.net; n.gset('mmo/sq/' + code + '/m/ufake', { c: '1-Bravo-7', u: 'patrol', t: Date.now() }); return n.gset('mmo/' + did + '/' + shift + '/p/ufake', { c: '1-Bravo-7', s: shift, u: 'patrol', x: pc.P.x + 2, y: pc.P.y + 1, v: 0, n: -1, st: 'call', g: code, t: n.TS }); }, { code, did, shift });
    await a.waitForFunction(() => !!(window.__pc.CMH.COMMS.squad.m || {}).ufake && !!window.__pc.CMH.others.ufake, null, { timeout: 10000 }).catch(() => errs.push(vp.tag + ': the squadmate never showed'));
    const beat = () => a.evaluate(({ code, did, shift }) => { const pc = window.__pc, n = pc.CMH.net; return n.gset('mmo/' + did + '/' + shift + '/p/ufake', { c: '1-Bravo-7', s: shift, u: 'patrol', x: pc.P.x + 2, y: pc.P.y + 1, v: 0, n: -1, st: 'call', g: code, t: n.TS }); }, { code, did, shift }); /* a real squadmate's presence keeps beating; the fake one goes stale while our chip waits */
    let chip = false; for (let i = 0; i < 280 && !chip; i++) { if (i % 12 === 11) await beat(); chip = await a.evaluate(() => { const rv = document.querySelector('.rv [data-a="keep"]'); if (rv) rv.click(); const c = [...document.querySelectorAll('.ackChip:not(.sent)')].find((x) => /is on a call\. Join/.test(x.textContent)); if (c) { c.click(); return true; } /* a chip already up (the class review, a board) holds the one slot up to its 10 s: ours waits in line behind it */ return false; }); if (!chip) await a.waitForTimeout(250); }
    if (!chip) errs.push(vp.tag + ': no join chip ' + await a.evaluate(async () => { const MB = (await import('./mechb.js')).MB, pc = window.__pc; return JSON.stringify({ near: MB.coop3.nearCalls(), chips: [...document.querySelectorAll('.ackChip')].map((x) => x.className + ':' + x.textContent), dbg: pc.PACE.dbg, dlg: document.getElementById('dlg').hidden, modal: document.getElementById('modal').hidden, P: [pc.P.x, pc.P.y], cc: !!pc.curCall, ins: !!pc.inside, beats: pc.PACE && pc.PACE.beats }); }));
    await a.waitForFunction(() => { if ([...document.querySelectorAll('#dlg button')].some((x) => /side they can't watch/.test(x.textContent))) return true; const d = document.getElementById('dlg'); if (d && !d.hidden) d.click(); return false; }, null, { timeout: 8000, polling: 300 }).catch(async () => errs.push(vp.tag + ': the join scene did not open ' + await a.evaluate(async () => { const MB = (await import('./mechb.js')).MB, pc = window.__pc; return JSON.stringify({ J: MB.coop3.JOIN, cc: pc.curCall && pc.curCall.title, dlg: document.getElementById('dlg').hidden, txt: document.getElementById('dlg').innerText.slice(0, 200), modal: document.getElementById('modal').hidden, st: (pc.S.stat || {}).joinCall }); })));
    await a.waitForTimeout(400); await a.screenshot({ path: shots + '/tmechx_joincall_' + vp.tag + '.png' });
    const x1 = await a.evaluate(() => window.__pc.S.xp);
    await beat();
    await a.evaluate(() => { const bt = [...document.querySelectorAll('#dlg button')].find((x) => /side they can't watch/.test(x.textContent)); if (bt) bt.click(); });
    for (let i = 0; i < 30; i++) { const open = await a.evaluate(() => { const d = document.getElementById('dlg'); if (d && !d.hidden) { d.click(); return true; } return false; }); if (!open) break; await a.waitForTimeout(200); }
    let p2 = 0; for (let i = 0; i < 80 && p2 < 10; i++) { p2 = await a.evaluate((x1) => window.__pc.S.xp - x1, x1); if (p2 < 10) await a.waitForTimeout(250); }
    const jn = await a.evaluate(async ({ did, shift }) => { const pc = window.__pc, st = pc.S.stat || {}; return { join: st.joinCall, as: st.assists, sq: st.sqAssist, a: await pc.CMH.net.gget('mmo/' + did + '/' + shift + '/p/umechx2/a') }; }, { did, shift });
    console.log(vp.tag, 'join', JSON.stringify(jn), p2); if (jn.join !== 1 || !(jn.as >= 1) || !(jn.sq >= 1) || jn.a !== 'ufake' || p2 < 10) errs.push(vp.tag + ': joining did not pay or show ' + JSON.stringify(jn) + ' ' + p2);
    await ctx.close(); }
  await b.close(); console.log(errs.length ? errs.join('\n') : 'no errors'); process.exit(errs.length ? 1 : 0); })();

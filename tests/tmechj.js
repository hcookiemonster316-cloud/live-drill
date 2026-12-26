// story/systems mechanics, mech-j: a fair photo lineup (item 72). After a solved BOLO the detective asks for an array
// through one chip; you pick five fillers, who shows it and what the witness hears; the six go by one at a time. A fair,
// blind array files a court date whose cross reads it back and holds; a suggestive one is attacked and suppressed. The
// pick goes in the case file and the hook goes in cliff.js's ledger, paid by the testimony.
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const errs = [];
  const PORT = process.env.PORT || 8765, shots = process.env.SHOTS || 'out'; try { fs.mkdirSync(shots, { recursive: true }); } catch (e) {}
  const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); a.on('pageerror', (e) => errs.push(e.message));
  const save = { cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 2000, calls: 20, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 99, 1: 99, 2: 99, 3: 99 }, stat: { shifts: 6 } };
  await a.goto('http://localhost:' + PORT + '/academy/?mock&skiptitle&calm&seed=5&lineup&camreg');
  await a.evaluate((s) => localStorage.setItem('patrolcity:v1', JSON.stringify(s)), save);
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo');
  await a.waitForFunction(() => window.__pc && window.__pc.W && window.__pc.UC && window.__pc.UC.AR && window.__pc.late, null, { timeout: 40000 });
  await a.evaluate(() => { const pc = window.__pc; pc.VAR.wantPair = () => false; pc.holdCalls(99999); if (pc.curCall) pc.dropCall(); try { pc.closeModal(); } catch (e) {} document.querySelectorAll('.rv').forEach((x) => x.remove()); const bn = document.getElementById('banner'); if (bn) bn.style.visibility = 'hidden'; });
  const clearTalk = async () => { for (let i = 0; i < 60; i++) { const open = await a.evaluate(() => { const d = document.getElementById('dlg'); if (d.hidden) return false; const o = d.querySelector('.dlgOpts [data-k]'); if (o) o.click(); else d.click(); return true; }); if (!open) break; await a.waitForTimeout(200); } };
  // wait for something that comes through the beat queue: it needs the street free, so keep talks and cards out of the way
  const settle = async (fn, ms) => { for (let t0 = Date.now(); Date.now() - t0 < ms;) { const r = await a.evaluate(fn).catch(() => null); if (r) return r; await a.evaluate(() => { const d = document.getElementById('dlg'); if (!d.hidden) { const o = d.querySelector('.dlgOpts [data-k]'); if (o) o.click(); else d.click(); } const m = document.getElementById('modal'); if (m && !m.hidden) { const x = m.querySelector('#mDone,#mClose,.qAct button'); if (x) x.click(); } document.querySelectorAll('.rv button').forEach((b) => { if (/later|locker/i.test(b.textContent)) b.click(); }); const pr = document.querySelector('.promo'); if (pr) pr.click(); }); await a.waitForTimeout(400); } return null; }; /* loot reveals and the promotion card hold the street */
  await a.waitForTimeout(1500); await clearTalk(); await a.evaluate(() => { try { window.__pc.closeModal(); } catch (e) {} });
  const SUS = { sex: 'm', top: 'hoodie', col: 'red', hat: 'cap', bag: 'pack', dir: 'east', mark: 'scar', ph: 123 };
  // ---------- the offer: a solved BOLO queues it; the detective's chip comes through the beat queue ----------
  await a.evaluate((cul) => import('./mechb.js').then((m) => m.MB.luOffer({ title: 'Burglary just occurred', where: 'Corner Market', les: 4 }, { cul, w2: 'Dana Whitcomb', key: true })), SUS);
  const chip = await settle(() => !![...document.querySelectorAll('.ackChip')].find((x) => /photo lineup/.test(x.textContent)), 60000);
  if (!chip) errs.push('no photo lineup chip after a solved BOLO'); else await a.evaluate(() => [...document.querySelectorAll('.ackChip')].find((x) => /photo lineup/.test(x.textContent)).click());
  await clearTalk();
  if (!await a.waitForSelector('.luG.in', { timeout: 8000 }).catch(() => null)) { errs.push('the lineup sheet did not open'); await a.evaluate(() => import('./mechb.js').then((m) => m.MB.lineup())); await a.waitForSelector('.luG.in', { timeout: 8000 }).catch(() => errs.push('MB.lineup did not open the sheet')); }
  // ---------- a fair run: five who fit, shown blind, the right words first ----------
  const fill = async (good) => a.evaluate((good) => { const q = window.__pc.S.luQ, P = q.pool, ok = P.map((p, i) => [p, i]).filter(([p]) => p.ok).map((x) => x[1]), off = P.map((p, i) => [p, i]).filter(([p]) => !p.ok).map((x) => x[1]);
    (good ? ok : off.concat(ok.slice(0, 1))).forEach((i) => document.querySelector('.luGrid [data-i="' + i + '"]').click()); return { ok: ok.length, off: off.length, picked: document.querySelectorAll('.luGrid button.on').length }; }, good);
  const f1 = await fill(true); if (f1.ok !== 5 || f1.off !== 6 || f1.picked !== 5) errs.push('the file pool is not five that fit and six off (color, hat, top, sex, age, build): ' + JSON.stringify(f1));
  const cnt = await a.evaluate(() => document.querySelector('.luCount').textContent); if (!/5 of 5/.test(cnt)) errs.push('the count does not read 5 of 5: ' + cnt);
  await a.waitForTimeout(400); await a.screenshot({ path: shots + '/tmechj_lineup_fill.png' });
  const lens = await a.evaluate(async () => { document.querySelector('.luNext').click(); await new Promise((r) => setTimeout(r, 100)); const w = [...document.querySelectorAll('.luG [data-o]')].map((b) => b.textContent.length); document.querySelector('.luG [data-o="blind"]').click(); await new Promise((r) => setTimeout(r, 100));
    const s = [...document.querySelectorAll('.luG [data-o]')].map((b) => b.textContent.length); document.querySelector('.luG [data-o="may"]').click(); return { w, s }; });
  [lens.w, lens.s].forEach((L) => { if (Math.max(...L) - Math.min(...L) > 14) errs.push('the options differ a lot in length: ' + JSON.stringify(L)); });
  await a.waitForSelector('.luShow', { timeout: 4000 }).catch(() => errs.push('the six did not go by'));
  await a.waitForTimeout(1200); await a.screenshot({ path: shots + '/tmechj_lineup_show.png' });
  await a.waitForSelector('.luDone', { timeout: 15000 }).catch(() => errs.push('no result card'));
  const r1 = await a.evaluate(() => { const S = window.__pc.S, p = (S.court.pend || []).slice(-1)[0], L = window.__pc.UC.AR.hooks.ledger; return { txt: document.querySelector('.luG').innerText, lu: p && p.lu, luQ: S.luQ, hk: L.lu0 ? (L.lu0.p ? 'paid' : 'open') : 'none', evid: JSON.stringify(S.caseNotes || S.case || '').length }; });
  await a.screenshot({ path: shots + '/tmechj_lineup_result.png' });
  if (!r1.lu || !r1.lu.counts || r1.lu.pick !== 'sus') errs.push('a fair blind array did not file an identification that counts: ' + JSON.stringify(r1.lu));
  if (!/will hold/.test(r1.txt) || (r1.txt.match(/✓/g) || []).length !== 3) errs.push('the result card does not show three checks: ' + r1.txt.replace(/\s+/g, ' ').slice(0, 300));
  if (r1.luQ) errs.push('the lineup stayed queued after it was done'); if (r1.hk !== 'open') errs.push('the lineup hook is not open in the ledger: ' + r1.hk);
  await a.evaluate(() => document.querySelector('.luDone').click()); await a.waitForTimeout(400);
  // ---------- 75: the warrant, next shift: a first draft with a rumor and a fishing scope comes back; the second is signed ----------
  await a.waitForFunction(() => window.__pc.S.chain && window.__pc.S.chain.st === 'wr', null, { timeout: 8000 }).catch(() => errs.push('the lineup did not start the case chain'));
  await a.evaluate(() => { window.__pc.S.chain.sh = -1; });
  const wchip = await settle(() => !![...document.querySelectorAll('.ackChip')].find((x) => /search warrant/.test(x.textContent)), 60000);
  if (!wchip) errs.push('no search warrant chip the shift after the lineup'); else await a.evaluate(() => [...document.querySelectorAll('.ackChip')].find((x) => /search warrant/.test(x.textContent)).click());
  await clearTalk(); if (!await a.waitForSelector('.ccW.in', { timeout: 8000 }).catch(() => null)) { await a.evaluate(() => import('./casechain.js').then(async (m) => m.openWarrant((await import('./mechb.js')).MB.H, window.__pc.S.chain))); await a.waitForSelector('.ccW.in', { timeout: 5000 }).catch(() => errs.push('the warrant sheet did not open')); }
  await a.screenshot({ path: shots + '/tmechj_warrant.png' });
  const wr1 = async (cards, scope, pickRe) => { await a.evaluate(async ([cards, scope]) => { document.querySelectorAll('.ccCards button.on').forEach((b) => b.click()); for (const c of cards) { document.querySelector('.ccCards [data-c="' + c + '"]').click(); await new Promise((r) => setTimeout(r, 30)); } document.querySelector('.ccNext').click(); await new Promise((r) => setTimeout(r, 80)); document.querySelector('.ccG [data-o="' + scope + '"]').click(); }, [cards, scope]);
    let saw = ''; for (let i = 0; i < 40; i++) { await a.waitForTimeout(220); const st = await a.evaluate(() => { const d = document.getElementById('dlg'); if (d.hidden) return null; const t = d.innerText; const o = d.querySelector('.dlgOpts [data-k]'); if (o) o.click(); else d.click(); return t; }); if (st == null && saw) break; if (st) saw += ' ' + st; } return saw; };
  const j1 = await wr1(['rumor', 'lease'], 'any'); if (!/Struck/.test(j1) || !/Not today/.test(j1)) errs.push('a weak draft was not sent back: ' + j1.replace(/\s+/g, ' ').slice(0, 300));
  await a.waitForTimeout(300); await a.evaluate(() => import('./casechain.js').then(async (m) => m.openWarrant((await import('./mechb.js')).MB.H, window.__pc.S.chain))); await a.waitForSelector('.ccW.in', { timeout: 5000 }).catch(() => errs.push('the warrant did not reopen'));
  const kept = await a.evaluate(() => document.querySelectorAll('.ccCards button.on').length); if (kept !== 2) errs.push('the first draft was not kept for the second: ' + kept);
  const j2 = await wr1(['stop', 'carry', 'lease'], 'spec'); if (!/Signed/.test(j2)) errs.push('a good draft was not signed: ' + j2.replace(/\s+/g, ' ').slice(0, 300));
  await a.waitForSelector('.ccS.in', { timeout: 6000 }).catch(() => errs.push('the search did not open'));
  // the search is a room (mech-m, mech-j's note): wait for it, then tap the nightstand on the picture itself
  const roomIdle = async () => { for (let i = 0; i < 40; i++) { if (await a.evaluate(() => !!document.querySelector('.ccS button[data-sp]:not([disabled])') || !!document.querySelector('.ccS .ccOk'))) return; await a.waitForTimeout(100); } };
  await a.waitForSelector('.ccS canvas.ccRoom', { timeout: 5000 }).catch(() => errs.push('the search is not drawn as a room'));
  const tapAt = await a.evaluate(() => { const cv = document.querySelector('.ccS canvas.ccRoom'); if (!cv || !cv.room) return null; const r = cv.getBoundingClientRect(), b = cv.room.boxes().find((x) => x[0] === 'pill'); return [r.left + b[1] * r.width, r.top + b[2] * r.height]; });
  if (tapAt) await a.mouse.click(tapAt[0], tapAt[1]); else await a.evaluate(() => document.querySelector('.ccS button[data-sp="pill"]').click()); /* the nightstand, tapped on the picture */
  await a.waitForTimeout(150); await a.screenshot({ path: shots + '/tmechj_room_walk.png' }); await roomIdle();
  const outSay = await a.evaluate(() => document.querySelector('.ccS .ggOut').textContent); if (!/outside your warrant/.test(outSay)) errs.push('a pill bottle was not outside the scope: ' + outSay);
  for (const k of ['closet', 'bed']) { if (await a.$('.ccS .ccOk')) break; await a.evaluate((k) => { const b = document.querySelector('.ccS button[data-sp="' + k + '"]'); if (b && !b.disabled) b.click(); }, k); await a.waitForTimeout(100); await roomIdle(); }
  await a.screenshot({ path: shots + '/tmechj_search.png' });
  await a.evaluate(() => document.querySelector('.ccS .ccOk').click()); await a.waitForTimeout(400);
  const c0 = await a.evaluate(() => { const S = window.__pc.S, p = S.court.pend.slice(-1)[0], L = window.__pc.UC.AR.hooks.ledger; return { st: S.chain && S.chain.st, wr: p.lu.wr, cc: L.cc0 ? 'open' : 'none', alv: (S.npc || {}).alvarez || 0 }; });
  if (c0.st !== 'ret' || !c0.wr || c0.wr.slips !== 1 || c0.cc !== 'open') errs.push('the search did not reach the court date and the ledger: ' + JSON.stringify(c0));
  // ---------- 92 and 80: the property goes home in person, then the board clears ----------
  await a.evaluate(() => import('./casechain.js').then(async (m) => m.giveBack((await import('./mechb.js')).MB.H, window.__pc.S.chain)));
  await a.waitForTimeout(500); await a.screenshot({ path: shots + '/tmechj_return.png' }); await clearTalk();
  const ret = await a.evaluate(() => { const S = window.__pc.S, L = window.__pc.UC.AR.hooks.ledger; return { mail: (S.mail.box || []).slice(-1)[0], cc: L.cc0 && L.cc0.p ? 'paid' : 'open' }; });
  if (!ret.mail || !/didn't have to bring it yourself/.test(ret.mail.t)) errs.push('no thank-you letter in the mailbox: ' + JSON.stringify(ret.mail)); if (ret.cc !== 'paid') errs.push('handing it back did not pay the hook');
  if (!await settle(() => !!document.querySelector('.ccC.in'), 60000)) errs.push('no case closed ceremony after the return');
  await a.waitForSelector('.ccC .ccStamp', { timeout: 8000 }).catch(() => errs.push('the CLOSED stamp did not land')); await a.waitForTimeout(500); await a.screenshot({ path: shots + '/tmechj_closed.png' });
  const cl = await a.evaluate(() => ({ n: window.__pc.S.closed, chain: window.__pc.S.chain, snapped: [...document.querySelectorAll('.ccC .ccS line')].every((l) => l.style.opacity === '0') })); if (cl.n !== 1 || cl.chain || !cl.snapped) errs.push('the case did not close cleanly: ' + JSON.stringify(cl));
  await a.evaluate(() => { const b = document.querySelector('.ccC .ccOk'); if (b) b.click(); }); await a.waitForTimeout(300);
  // ---------- its court date: the cross reads the array back, the motion is denied, the hook is paid ----------
  const testify = async (pickRe) => { await a.evaluate(() => { const H = window.__pc.S && null; return import('./mechb.js').then((m) => { const C = m.MB.H.COURT, p = m.MB.H.S.court.pend.slice(-1)[0]; window.__lus = C.strength(p); C.testify(p); }); });
    const h0 = await a.evaluate(() => (window.__pc.S.court.hist || []).length - 1); let saw = ''; for (let t0 = Date.now(); Date.now() - t0 < 30000;) { const st = await a.evaluate((re) => { const d = document.getElementById('dlg'); if (d.hidden) return { done: 1 }; const t = d.innerText, q = window.__curQ; if (d.querySelector('.dlgOpts.q') && q) { (q.multi ? q.c : [q.c]).forEach((k) => { const x = d.querySelector('.dlgOpts.q [data-k="' + k + '"]'); if (x) x.click(); }); const ok = document.getElementById('dlgOk'); if (ok && !ok.disabled) ok.click(); return { t }; }
        const o = [...d.querySelectorAll('.dlgOpts [data-k]')]; const m = o.find((x) => new RegExp(re).test(x.innerText)) || o[0]; if (m) { m.click(); const ok = document.getElementById('dlgOk'); if (ok && !ok.disabled && ok.offsetParent) ok.click(); } else d.click(); return { t }; }, pickRe);
      if (st.done && await a.evaluate((n) => window.__pc.S.court.hist.length > n, h0)) break; saw += ' ' + st.t; await a.waitForTimeout(180); } return saw; };
  const testifyFree = async (re) => { await a.waitForFunction(() => !document.getElementById('dlg').hidden, null, { timeout: 15000 }).catch(() => {}); for (let i = 0; i < 40; i++) { const open = await a.evaluate((re) => { const d = document.getElementById('dlg'); if (d.hidden) return false; const o = [...d.querySelectorAll('.dlgOpts [data-k]')]; const m = o.find((x) => new RegExp(re).test(x.innerText)) || o[0]; if (m) m.click(); else d.click(); return true; }, re); if (!open) break; await a.waitForTimeout(200); } };
  const saw1 = await testify('That.s right');
  if (!/open something they couldn.t fit in/.test(saw1)) errs.push('the search outside its scope was not asked about in court');
  if (!/Motion denied/.test(saw1) || !/who showed the witness those photos/.test(saw1)) errs.push('the fair array was not read back on cross: ' + saw1.replace(/\s+/g, ' ').slice(0, 400));
  const c1 = await a.evaluate(() => { const S = window.__pc.S, h = S.court.hist.slice(-1)[0], L = window.__pc.UC.AR.hooks.ledger; return { v: h && h.v, lu: h && h.lu, hk: L.lu0 && L.lu0.p ? 'paid' : 'open', part: (window.__lus.parts || []).find((x) => x[0] === 'Identification') }; });
  if (!c1.lu) errs.push('the court record does not mark the lineup case: ' + JSON.stringify(c1) + saw1.replace(/\s+/g, ' ').slice(-600)); if (c1.hk !== 'paid') errs.push('the testimony did not pay the lineup hook');
  if (!c1.part || c1.part[1] !== 2) errs.push('case strength has no green Identification chip: ' + JSON.stringify(c1.part));
  await a.waitForTimeout(600); await clearTalk(); await a.evaluate(() => { try { window.__pc.closeModal(); } catch (e) {} document.querySelectorAll('.dbCard,.debrief').forEach((x) => x.remove()); }); await clearTalk();
  // ---------- a suggestive run on a phone: four that don't fit, the detective shows it, "we caught him" ----------
  await a.setViewportSize({ width: 390, height: 844 });
  await a.evaluate((cul) => { const S = window.__pc.S; S.luQ = { t: 'Bike stolen', w: 'Suds Laundromat', les: 4, d: 0, cul: Object.assign({}, cul, { ph: 456, col: 'blue', hat: 'none' }), wit: 'Luis', key: false, at: Date.now(), sh: 0 }; return import('./mechb.js').then((m) => m.MB.lineup()); }, SUS);
  await a.waitForSelector('.luG.in', { timeout: 8000 }).catch(() => errs.push('the second sheet did not open'));
  await fill(false); await a.waitForTimeout(300); await a.screenshot({ path: shots + '/tmechj_lineup_phone.png' });
  await a.evaluate(async () => { document.querySelector('.luNext').click(); await new Promise((r) => setTimeout(r, 80)); document.querySelector('.luG [data-o="det"]').click(); await new Promise((r) => setTimeout(r, 80)); document.querySelector('.luG [data-o="caught"]').click(); });
  for (let i = 0; i < 12; i++) { if (await a.$('.luDone')) break; await a.evaluate(() => { const g = document.querySelector('.luG'); if (g) g.click(); }); await a.waitForTimeout(250); }
  await a.waitForSelector('.luDone', { timeout: 8000 }).catch(() => errs.push('no result card on the second run'));
  await a.screenshot({ path: shots + '/tmechj_lineup_phone_result.png' });
  const r2 = await a.evaluate(() => { const p = window.__pc.S.court.pend.slice(-1)[0]; return { lu: p && p.lu, txt: document.querySelector('.luG').innerText }; });
  if (!r2.lu || r2.lu.counts || r2.lu.taint[0] !== 'fill' || r2.lu.taint.length !== 3) errs.push('a suggestive array was not marked: ' + JSON.stringify(r2.lu));
  if (await a.evaluate(() => document.querySelectorAll('.luRow.n').length) !== 3) errs.push('the suggestive result does not show three misses: ' + r2.txt.replace(/\s+/g, ' ').slice(0, 300));
  await a.evaluate(() => document.querySelector('.luDone').click()); await a.waitForTimeout(400);
  const saw2 = await testify('array was fair');
  if (!/only one in this array/.test(saw2) || !/suppresses the identification anyway/.test(saw2)) errs.push('the suggestive array was not attacked and suppressed: ' + saw2.replace(/\s+/g, ' ').slice(0, 400));
  const c2 = await a.evaluate(() => (window.__lus.parts || []).find((x) => x[0] === 'Identification')); if (!c2 || c2[1] !== 0) errs.push('case strength does not show the array in red: ' + JSON.stringify(c2));
  // ---------- 73: the camera registry: a trusting block offers a camera; a theft nearby opens with its clip ----------
  await a.setViewportSize({ width: 1100, height: 760 }); await clearTalk(); await a.evaluate(() => { try { window.__pc.closeModal(); } catch (e) {} });
  await a.evaluate(() => { const pc = window.__pc, S = pc.S, x = 30, y = 30, k = Math.floor((x - 2) / 11) + ',' + Math.floor((y - 2) / 11); S.btrust = S.btrust || {}; (S.btrust[pc.W.did] = S.btrust[pc.W.did] || {})[k] = 4; window.__camK = k;
    return import('./mechb.js').then((m) => m.MB.camOffer({ x, y, where: '120 Palm Ave', title: 'Noise complaint', ended: { good: true } }, { right: 1, n: 1 })); });
  const cchip = await settle(() => !![...document.querySelectorAll('.ackChip')].find((x) => /register their camera/.test(x.textContent)), 60000);
  if (!cchip) errs.push('no camera registry chip on a trusting block'); else { await a.evaluate(() => [...document.querySelectorAll('.ackChip')].find((x) => /register their camera/.test(x.textContent)).click()); await a.waitForTimeout(800); await testifyFree('register it'); }
  const reg = await a.evaluate(() => { const pc = window.__pc, D = ((pc.S.camReg || {})[pc.W.did]) || {}; return D[window.__camK] || null; }); if (!reg || reg.who !== '120 Palm Ave') errs.push('the camera was not registered: ' + JSON.stringify(reg));
  const tab = await a.evaluate(async () => { const pc = window.__pc; pc.INV.run({ title: 'Bike stolen from the rack', where: 'Cedar Ave', x: 33, y: 28, les: 4 }, 'narr', { n: 0, right: 0 }, () => {}); await new Promise((r) => setTimeout(r, 300));
    const b = [...document.querySelectorAll('#ivTabs button')].find((x) => x.dataset.t === 'cam'); const out = b ? { t: b.textContent, dis: b.disabled } : null; if (b) b.click(); await new Promise((r) => setTimeout(r, 200)); out.say = (document.querySelector('#ivBody .ivSay') || {}).textContent; document.getElementById('ivLater').click(); return out; });
  if (!tab || !/Registered camera/.test(tab.t) || tab.dis || !/on your registry/.test(tab.say || '')) errs.push('a theft near a registered camera did not open with its clip: ' + JSON.stringify(tab));
  // ---------- 138: one row of the daily observation report to work on; three good days pay ----------
  const df = await a.evaluate(async () => { const MB = (await import('./mechb.js')).MB, S = window.__pc.S, esc = (t) => String(t); S.dorF = null; const pick = MB.dorFocus([['Radio', 6, ''], ['Tone', 4, '']], esc); S.dorF = { k: 'Radio', st: 0 }; const out = [];
    for (let i = 0; i < 3; i++) { S.dorF.sh = -5 - i; out.push(MB.dorFocus([['Radio', 6, ''], ['Tone', 4, '']], esc)); } return { pick: /data-dorf="Tone"/.test(pick), mid: out[1], last: out[2], up: S.dorF.up, k: S.dorF.k }; });
  if (!df.pick || !/2 of 3/.test(df.mid) || df.up !== 1 || df.k || !/three days running/.test(df.last)) errs.push('the report focus did not count three good days: ' + JSON.stringify(df));
  const how = await a.evaluate(() => { const HT = window.__pc.late.HOWTO; return !!HT.all().find((e) => e.k === 'lineup') && !!HT.gets('lineup') && !!HT.MECHANICS.lineup; }); if (!how) errs.push('the lineup has no How to Play page, registry row or What it gets you');
  await b.close();
  if (errs.length) { console.log('FAIL\n' + errs.join('\n')); process.exit(1); } console.log('no errors'); })();

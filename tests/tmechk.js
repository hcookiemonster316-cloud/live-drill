// investigation mechanics, mech-k (mechk.js): weigh what each witness saw (item 82) and the links the notes suggest
// (item 96). After both witnesses talk, each says where they were, the light and how long they looked; you mark the
// three and each mark is checked; their chips then say strong or weak view, in the BOLO too. Two notes from different
// sources that agree get a dotted string; confirming a real one pays and counts toward the Observer build.
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const errs = [];
  const PORT = process.env.PORT || 8765, shots = process.env.SHOTS || 'out'; try { fs.mkdirSync(shots, { recursive: true }); } catch (e) {}
  const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); a.on('pageerror', (e) => errs.push(e.message));
  const save = { cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 2000, calls: 20, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'ch5', tutDone: 1, story: { 0: 99, 1: 99, 2: 99, 3: 99 }, stat: { shifts: 6 } };
  await a.goto('http://localhost:' + PORT + '/academy/?mock&skiptitle&calm&seed=7');
  await a.evaluate((s) => localStorage.setItem('patrolcity:v1', JSON.stringify(s)), save);
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo');
  await a.waitForFunction(() => window.__pc && window.__pc.W && window.__pc.INV && window.__pc.late, null, { timeout: 40000 });
  await a.evaluate(() => { const pc = window.__pc; pc.VAR.wantPair = () => false; pc.holdCalls(99999); if (pc.curCall) pc.dropCall(); try { pc.closeModal(); } catch (e) {} document.querySelectorAll('.rv').forEach((x) => x.remove()); const bn = document.getElementById('banner'); if (bn) bn.style.visibility = 'hidden'; });
  const clearTalk = async () => { for (let i = 0; i < 60; i++) { const open = await a.evaluate(() => { const d = document.getElementById('dlg'); if (d.hidden) return false; const o = d.querySelector('.dlgOpts [data-k]'); if (o) o.click(); else d.click(); return true; }); if (!open) break; await a.waitForTimeout(200); } };
  await a.waitForTimeout(1200); await clearTalk(); await a.evaluate(() => { try { window.__pc.closeModal(); } catch (e) {} });
  // a burglary worked by the book: the streetlight shifts the stock clerk's color, so their view should come out weak
  const xp0 = await a.evaluate(() => { const pc = window.__pc, c = { title: 'Burglary just occurred', where: 'Corner Market', les: 4, prio: 2 }; window.__mkc = c;
    c.inv = pc.INV.spec(c); c.inv.lit = true; c.inv.seed = .8; c.inv.cul = Object.assign(c.inv.cul, { col: 'red', top: 'hoodie' }); c.inv.dec = Object.assign(c.inv.dec, { col: 'red', top: 'hoodie' });
    pc.INV.run(c, 'mk1', { n: 0, right: 0 }, (o) => { window.__mkOut = o; }); return pc.S.xp; });
  await a.waitForSelector('#ivTabs', { timeout: 6000 }).catch(() => errs.push('the investigation did not open'));
  await a.evaluate(() => [...document.querySelectorAll('#ivBody .woOpt')].find((x) => /Separate them/.test(x.innerText)).click()); await a.waitForTimeout(200);
  for (let w = 0; w < 2; w++) { await a.evaluate(() => { { const e = document.querySelector('#ivBody [data-e="rap"]'); if (e) { e.click(); document.getElementById('mkEngOn').click(); } } /* Engage first (PEACE, mechk.js) */ [...document.querySelectorAll('#ivBody .woOpt')].find((x) => /Start wherever/.test(x.innerText)).click(); }); await a.waitForTimeout(200); await a.evaluate(() => { const m = document.querySelector('#ivBack [data-q="move"]'); if (m) m.click(); const cl = document.getElementById('mkClo'); if (cl) cl.click(); document.getElementById('woNext').click(); }); await a.waitForTimeout(250); }
  // ---------- 82: the weigh panel, one witness at a time ----------
  const p1 = await a.waitForSelector('.mkView', { timeout: 5000 }).catch(() => null); if (!p1) errs.push('no weigh panel after both witnesses talked');
  else {
    const say = await a.evaluate(() => document.querySelector('.mkView .ivSay').textContent); if (!/streetlight|getting dark/.test(say)) errs.push('the clerk under the streetlight did not say so: ' + say);
    const lens = await a.evaluate(() => [...document.querySelectorAll('.mkVRow')].map((r) => [...r.querySelectorAll('button')].map((x) => x.textContent.length)));
    lens.forEach((L) => { if (Math.abs(L[0] - L[1]) > 6) errs.push('a weigh row\'s two answers differ in length: ' + JSON.stringify(L)); });
    await a.screenshot({ path: shots + '/tmechk_weigh.png' });
    // answer from the truth (a player reads it from the line)
    const t = await a.evaluate(() => import('./mechk.js').then((m) => m.viewTruth(window.__mkc.inv, 'w1', false)));
    for (const r of ['near', 'good', 'long']) await a.evaluate(([r, v]) => document.querySelector('.mkVRow[data-r="' + r + '"] button[data-v="' + (v ? 1 : 0) + '"]').click(), [r, t[r]]);
    await a.waitForTimeout(300); const ok = await a.evaluate(() => document.querySelectorAll('.mkVRow button.ok').length); if (ok !== 3) errs.push('three right marks did not all check: ' + ok);
    await a.screenshot({ path: shots + '/tmechk_weigh_done.png' });
    await a.waitForFunction(() => window.__mkc.inv.view.w1 && document.querySelector('.mkView small') && document.querySelector('.mkView small').textContent.includes(window.__mkc.inv.w2.split(' ').pop().toUpperCase()), null, { timeout: 10000 }).catch(() => errs.push('the second witness\'s panel did not follow the first'));
    // the second witness: one wrong mark, and the reason is shown
    const t2 = await a.evaluate(() => import('./mechk.js').then((m) => m.viewTruth(window.__mkc.inv, 'w2', false)));
    await a.waitForTimeout(200);
    await a.evaluate((v) => document.querySelector('.mkVRow[data-r="long"] button[data-v="' + (v ? 0 : 1) + '"]').click(), t2.long);
    const why = await a.evaluate(() => document.querySelector('.mkVRow[data-r="long"] i').textContent); if (!/glance/i.test(why)) errs.push('a wrong mark did not say why: ' + why);
    for (const r of ['near', 'good']) await a.evaluate(([r, v]) => document.querySelector('.mkVRow[data-r="' + r + '"] button[data-v="' + (v ? 1 : 0) + '"]').click(), [r, t2[r]]);
    await a.waitForFunction(() => window.__mkc.inv.view.w2 && ![...document.querySelectorAll('.ivChip em')].some((e) => !/view/.test(e.textContent) && !/Ave|rumor|camera/.test(e.textContent)), null, { timeout: 8000 }).catch(() => {}); await a.waitForTimeout(300);
    const chips = await a.evaluate(() => [...document.querySelectorAll('.ivChip')].map((e) => e.textContent)); console.log('chips', JSON.stringify(chips));
    const v = await a.evaluate(() => window.__mkc.inv.view); if (!v.w1 || v.w1.st !== false) errs.push('the clerk under the streetlight, far off, was not a weak view: ' + JSON.stringify(v));
    if (!v.w2 || v.w2.st !== true) errs.push('the passer-by close up in daylight was not a strong view: ' + JSON.stringify(v));
    if (!chips.some((c) => /weak view/.test(c)) || !chips.some((c) => /strong view/.test(c))) errs.push('the chips do not carry the weight: ' + JSON.stringify(chips));
  }
  // ---------- 88: the five stages lit, and what rapport and the read-back added ----------
  { const pz = await a.evaluate(() => ({ on: document.querySelectorAll('.mkPeace span.on').length, chips: [...document.querySelectorAll('.ivChip')].map((c) => c.textContent) }));
    if (pz.on !== 5) errs.push('the five interview stages are not all lit after plan, engage, account, closure and evaluate: ' + pz.on);
    if (!pz.chips.some((c) => /read-back/.test(c))) errs.push('a read-back after rapport added nothing: ' + JSON.stringify(pz.chips));
    const hat = await a.evaluate(() => { const H = { none: 'No hat', cap: 'Ball cap', beanie: 'Beanie' }; return H[window.__mkc.inv.cul.hat]; }); if (!pz.chips.some((c) => c.startsWith(hat))) errs.push('rapport and an open question did not earn the hat: ' + hat); }
  // ---------- 96: a dotted string between two notes that agree ----------
  await a.evaluate(() => document.querySelector('#ivTabs [data-t="door"]').click()); await a.waitForTimeout(150);
  await a.evaluate(() => { const i = window.__mkc.inv.doors.findIndex((d) => d.r === 'saw'); document.querySelector('.ivDoor[data-i="' + i + '"]').click(); }); await a.waitForTimeout(300);
  const link = await a.waitForSelector('.mkLink', { timeout: 4000 }).catch(() => null);
  if (!link) errs.push('no suggested link between two notes that agree'); else {
    const svg = await a.evaluate(() => { const p = document.querySelector('.mkLinkSvg path'); return p ? p.getAttribute('stroke-dasharray') : null; }); if (!svg) errs.push('the suggested link has no dotted string');
    await a.evaluate(() => document.querySelector('.mkLink').scrollIntoView({ block: 'center' })); await a.waitForTimeout(200); await a.screenshot({ path: shots + '/tmechk_link.png' });
    const pair = await a.evaluate(() => [...document.querySelectorAll('.ivChip.mkPair')].map((c) => c.dataset.ni)); if (pair.length !== 2) errs.push('the link does not mark two chips: ' + pair.length);
    const ins0 = await a.evaluate(() => window.__pc.S.insight | 0);
    await a.evaluate(() => document.querySelector('.mkLink [data-l="1"]').click()); await a.waitForTimeout(300);
    const after = await a.evaluate(() => ({ say: [...document.querySelectorAll('#ivNotes .ivLink')].map((p) => p.textContent).pop(), conf: document.querySelectorAll('.ivChip.conf').length, ins: window.__pc.S.insight | 0 }));
    if (!/Confirmed|Do they/.test(after.say || '')) errs.push('confirming a link said nothing: ' + after.say);
    if (/Confirmed/.test(after.say) && (after.conf < 2 || after.ins <= ins0)) errs.push('a confirmed real link did not confirm the chips or count as insight: ' + JSON.stringify(after));
  }
  // ---------- 83: the canvass as the block; 93: a print lifted after the photos ----------
  await a.evaluate(() => document.querySelector('#ivTabs [data-t="door"]').click()); await a.waitForTimeout(200);
  const heat = await a.evaluate(() => { const s = document.querySelector('#ivHeat svg'); return s ? [...s.querySelectorAll('text')].map((t) => t.textContent) : null; });
  if (!heat || !heat.includes('Saw something')) errs.push('the canvass map does not show the door that saw something: ' + JSON.stringify(heat));
  if (heat && !heat.includes('Try here')) errs.push('no warm door beside the one that saw something: ' + JSON.stringify(heat));
  await a.evaluate(() => document.querySelector('#ivHeat').scrollIntoView({ block: 'center' })); await a.screenshot({ path: shots + '/tmechk_heat.png' });
  await a.evaluate(() => { window.__mkc.inv.photo = 3; document.querySelector('#ivTabs [data-t="photo"]').click(); }); await a.waitForTimeout(200);
  const pc = await a.$('#ivPrint canvas'); if (!pc) errs.push('no print to lift after the photos'); else {
    await a.evaluate(() => document.querySelector('#ivPrint canvas').scrollIntoView({ block: 'center' })); const bb = await pc.boundingBox(), P = (x, y) => [bb.x + x * bb.width / 300, bb.y + y * bb.height / 150];
    await a.mouse.move(...P(10, 10)); await a.mouse.down(); for (let y = 10; y < 150; y += 28) for (let x = 10; x < 300; x += 24) await a.mouse.move(...P(x, y)); await a.mouse.up(); await a.waitForTimeout(100);
    const s1 = await a.evaluate(() => document.querySelector('.mkPrSay').textContent); if (!/Ridges/.test(s1)) errs.push('dusting did not bring up the ridges: ' + s1);
    await a.mouse.click(...P(150, 78)); await a.waitForTimeout(100);
    await a.mouse.move(...P(72, 80)); await a.mouse.down(); for (let x = 72; x <= 228; x += 12) await a.mouse.move(...P(x, 80 + (x % 24 ? 2 : -2))); await a.mouse.up(); await a.waitForTimeout(200);
    const s2 = await a.evaluate(() => ({ t: document.querySelector('.mkPrSay').textContent, p: window.__mkc.inv.print, rows: window.__mkc.mbRows })); if (s2.p !== 1 || !/Clean/.test(s2.t)) errs.push('a steady lift was not clean: ' + JSON.stringify(s2));
    if (!(s2.rows || []).some((r) => r[1] === 'Latent print')) errs.push('the print did not reach the debrief rows');
    await a.screenshot({ path: shots + '/tmechk_print.png' });
  }
  // ---------- the BOLO lists who said it, with their view ----------
  await a.evaluate(() => document.getElementById('ivBolo').click()); await a.waitForTimeout(200);
  const opts = await a.evaluate(() => [...document.querySelectorAll('#ivBody select[data-r="col"] option')].map((o) => o.textContent));
  if (!opts.some((o) => /view/.test(o))) errs.push('the BOLO\'s color choices do not carry the witness\'s view: ' + JSON.stringify(opts));
  const sk = await a.evaluate(() => { const e = document.querySelector('.mkSk'); return e ? { t: e.innerText, pic: !!e.querySelector('canvas'), n: window.__mkc.inv.sketch } : null; });
  if (!sk || !sk.pic || !/OF 5 FROM OPEN ANSWERS/.test(sk.t)) errs.push('no sketch over the BOLO: ' + JSON.stringify(sk)); else if (sk.n < 4) errs.push('open questions to both witnesses made a thin sketch: ' + sk.n);
  await a.screenshot({ path: shots + '/tmechk_bolo.png' });
  const xp1 = await a.evaluate(() => window.__pc.S.xp); if (!(xp1 > xp0)) errs.push('weighing and linking paid no RP (the investigation\'s award): ' + xp0 + ' -> ' + xp1);
  await a.evaluate(() => document.getElementById('ivLater').click());
  // ---------- 77: the crash diagram, between finding the evidence and piecing it together ----------
  await a.evaluate(() => { window.__skRows = null; const c = { title: 'Rear-end crash', where: 'Harbor Ave', prio: 3, x: 10, y: 10 }; window.__pc.EP.sceneTest('rearend', c, (rows) => { window.__skRows = rows; try { window.__pc.closeModal(); } catch (e) {} }, 0); });
  await a.waitForSelector('[data-iv]', { timeout: 5000 }).catch(() => errs.push('the crash scene did not open'));
  for (const k of [0, 1, 2, 3]) { await a.evaluate((k) => document.querySelector('[data-iv="' + k + '"]').click(), k); await a.waitForTimeout(120); } // the four that matter in this version: skids, phone, brake lights, water
  await a.evaluate(() => document.getElementById('ivNext').click());
  if (!await a.waitForSelector('.skG.in', { timeout: 5000 }).catch(() => null)) errs.push('found skid marks did not open the crash diagram'); else {
    const P = await a.evaluate(() => import('./skid.js').then((m) => { window.__sk = m.LAST; return m.LAST.P; })); const box = await (await a.$('.skG canvas')).boundingBox(), sx = box.width / 600, sy = box.height / 260;
    const pt = (x, y) => [box.x + x * sx, box.y + y * sy];
    // a short tape first: it says where the marks really start
    await a.mouse.move(...pt(P.x0 + 40, P.y)); await a.mouse.down(); await a.mouse.move(...pt(P.x1, P.y), { steps: 6 }); await a.mouse.up(); await a.waitForTimeout(150);
    const hint = await a.evaluate(() => document.querySelector('.skSay').textContent); if (!/start further back/.test(hint)) errs.push('a tape that started late did not say so: ' + hint);
    await a.mouse.move(...pt(P.x0, P.y)); await a.mouse.down(); await a.mouse.move(...pt(P.x1, P.y), { steps: 8 }); await a.mouse.up(); await a.waitForTimeout(200);
    await a.screenshot({ path: shots + '/tmechk_skid_tape.png' });
    const said = await a.evaluate(() => document.querySelector('.skSay').textContent); if (!new RegExp(P.ft + ' feet').test(said)) errs.push('the tape did not read the skid\'s length: ' + said + ' / ' + P.ft);
    await a.waitForFunction((n) => window.__sk && window.__sk.st.step >= n, 1, { timeout: 8000 }).catch(() => errs.push('the diagram did not reach step 1')); await a.mouse.click(...pt(P.x1, P.y)); await a.waitForFunction((n) => window.__sk && window.__sk.st.step >= n, 2, { timeout: 8000 }).catch(() => errs.push('the diagram did not reach step 2'));
    await a.mouse.click(...pt(P.rest[0][0], P.rest[0][1])); await a.waitForTimeout(150); await a.mouse.click(...pt(P.rest[1][0], P.rest[1][1])); await a.waitForSelector('.skOpts [data-s]', { timeout: 8000 }).catch(() => {});
    const surf = await a.evaluate(() => [...document.querySelectorAll('.skOpts [data-s]')].map((b) => b.dataset.s)); if (surf.length !== 2) errs.push('no road surface choice after the marks: ' + JSON.stringify(surf));
    await a.evaluate((wet) => document.querySelector('.skOpts [data-s="' + (wet ? 'wet' : 'dry') + '"]').click(), P.wet); await a.waitForTimeout(500);
    const stamp = await a.evaluate(() => (document.querySelector('.skStamp') || {}).textContent || ''); if (!/MPH MINIMUM/.test(stamp)) errs.push('no speed estimate stamped: ' + stamp);
    await a.screenshot({ path: shots + '/tmechk_skid.png' });
    await a.evaluate(() => document.querySelector('.skGo').click()); await a.waitForTimeout(400);
    // the deduction sheet comes next; leave it for the board and the row rides along
    await a.evaluate(() => { const b = [...document.querySelectorAll('#modal button')].find((x) => /later|board|leave/i.test(x.textContent)); if (b) b.click(); }); await a.waitForTimeout(400);
    const rows = await a.evaluate(() => window.__skRows); if (!rows || !rows.some((r) => r && r[1] === 'Crash diagram' && r[2] === 10)) errs.push('the debrief did not get a full Crash diagram row: ' + JSON.stringify(rows));
  }
  // ---------- 105 + 85: a hit and run's car, asked along its way and run on the MDT ----------
  await a.evaluate(() => { window.__hrRows = null; window.__pc.EP.sceneTest('hitrun', { title: 'Hit and run', where: 'Bayfront lot', prio: 3 }, (rows) => { window.__hrRows = rows; }, 1); });
  await a.waitForSelector('[data-iv]', { timeout: 5000 }).catch(() => errs.push('the hit-and-run scene did not open'));
  for (const k of [0, 1, 2, 3]) { await a.evaluate((k) => document.querySelector('[data-iv="' + k + '"]').click(), k); await a.waitForTimeout(100); }
  await a.evaluate(() => document.getElementById('ivNext').click()); await a.waitForTimeout(400);
  await a.evaluate(() => { const b = [...document.querySelectorAll('#modal button')].find((x) => /later|board|leave/i.test(x.textContent)); if (b) b.click(); });
  if (!await a.waitForSelector('.hrG.in', { timeout: 5000 }).catch(() => null)) errs.push('no route after the hit and run was pieced together'); else {
    const T = await a.evaluate(() => import('./hitrun.js').then((m) => ({ col: m.LAST.T.col, dir: m.LAST.T.dir, key: m.LAST.T.key, dig: m.LAST.T.dig })));
    if (T.col !== 'blue' || T.dir !== 'east') errs.push('the car is not the scene\'s blue car going east: ' + JSON.stringify(T));
    const ql = await a.evaluate(() => [...document.querySelectorAll('.hrWho [data-w="jogger"]')].map((b) => b.textContent.length)); if (Math.abs(ql[0] - ql[1]) > 6) errs.push('the two questions differ a lot in length: ' + ql);
    await a.evaluate(() => document.querySelector('[data-w="jogger"][data-q="way"]').click()); await a.waitForTimeout(80);
    await a.evaluate(() => document.querySelector('[data-w="bus"][data-q="plate"]').click()); await a.waitForTimeout(80);
    await a.evaluate(() => document.querySelector('[data-w="vendor"][data-q="plate"]').click()); await a.waitForTimeout(80);
    const said = await a.evaluate(() => document.querySelector('.hrWho').innerText); if (!said.includes(T.key.split('').join(' ')) || !said.includes(T.dig) || !said.includes(T.dir)) errs.push('the answers did not carry the plate and the way: ' + said);
    await a.screenshot({ path: shots + '/tmechk_route.png' });
    await a.evaluate(() => document.querySelector('[data-go]').click()); await a.waitForTimeout(150);
    const n0 = await a.evaluate(() => document.querySelectorAll('.hrList button').length);
    for (const [f, v] of [['col', T.col], ['area', T.dir], ['key', '1'], ['dig', '1']]) { await a.evaluate(([f, v]) => document.querySelector('.hrF [data-f="' + f + '"][data-v="' + v + '"]').click(), [f, v]); await a.waitForTimeout(80); }
    const n1 = await a.evaluate(() => document.querySelectorAll('.hrList button').length); if (n1 !== 1 || n0 < 8) errs.push('the filters did not narrow ' + n0 + ' records to one: ' + n1);
    await a.screenshot({ path: shots + '/tmechk_mdt.png' });
    await a.evaluate(() => document.querySelector('.hrList button').click()); await a.waitForTimeout(400);
    const talk = await a.evaluate(() => document.getElementById('dlg').innerText); if (!/missing|panicked/.test(talk)) errs.push('a hit did not go to the driver\'s door: ' + talk.slice(0, 200));
    await clearTalk(); await a.waitForTimeout(300);
    const rows = await a.evaluate(() => window.__hrRows); if (!rows || !rows.some((r) => r && r[1] === 'Partial plate' && r[2] === 10)) errs.push('the debrief did not get a full Partial plate row: ' + JSON.stringify(rows));
  }
  // ---------- 87: casings marked before the photo ----------
  await a.evaluate(() => { window.__csRows = null; window.__pc.EP.afterCall({ title: 'Shots heard behind Harbor Mall', where: 'Harbor Mall', prio: 1 }, (rows) => { window.__csRows = rows; }); });
  if (!await a.waitForSelector('.csG.in', { timeout: 5000 }).catch(() => null)) errs.push('a shots call did not open the scene markers'); else {
    const G = await a.evaluate(() => import('./casings.js').then((m) => m.LAST.G.map((o) => ({ k: o.k, x: o.x, y: o.y }))));
    const box = await (await a.$('.csG canvas')).boundingBox(), P = (x, y) => [box.x + x * box.width / 560, box.y + y * box.height / 300];
    const cap = G.find((o) => o.k === 'cap'); await a.mouse.click(...P(cap.x, cap.y)); await a.waitForTimeout(80);
    const cs = await a.evaluate(() => document.querySelector('.csSay').textContent); if (!/bottle cap/i.test(cs)) errs.push('a bottle cap was not turned away: ' + cs);
    for (const o of G.filter((o) => o.k === 'brass' || o.k === 'item')) { await a.mouse.click(...P(o.x, o.y)); await a.waitForTimeout(60); }
    await a.screenshot({ path: shots + '/tmechk_casings.png' });
    const m = await a.evaluate(() => import('./casings.js').then((m) => m.LAST.marks.length)); if (m !== G.filter((o) => o.k === 'brass' || o.k === 'item').length) errs.push('not every casing and item got a marker: ' + m);
    await a.evaluate(() => document.querySelector('.csG [data-ph]').click()); await a.waitForTimeout(400);
    const rows = await a.evaluate(() => window.__csRows); if (!rows || !rows.some((r) => r && r[1] === 'Scene markers' && r[2] === 10)) errs.push('a complete set did not make a full Scene markers row: ' + JSON.stringify(rows));
  }
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0);
})();

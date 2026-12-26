// the case desk, mech-k (desk.js): the pawn log sweep (item 94), a cross-district request (95) and the property room
// clerk (91). An open theft's item turns up in the pawn logs: matched by its mark and held (the hold-order fact), the case
// closes with its ceremony. A second case goes to another district's detective; their answer next shift closes it. At
// the end of a watch with evidence, the shift report offers the property room: catch the bad tag and the drop is clean.
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const errs = [];
  const PORT = process.env.PORT || 8765, shots = process.env.SHOTS || 'out'; try { fs.mkdirSync(shots, { recursive: true }); } catch (e) {}
  const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); a.on('pageerror', (e) => errs.push(e.message));
  const sp = (k) => ({ k, base: 790, cul: { sex: 'm', top: 'hoodie', col: 'red', hat: 'cap', bag: 'pack', dir: 'east', mark: 'scar', ph: 1 }, win: [10, 20], seed: .3, doors: [], w1: 'Luis', w2: 'Priya' });
  const save = { cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 2000, calls: 20, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'ch5', tutDone: 1, story: { 0: 99 }, stat: { shifts: 6 },
    cold: [{ t: 'Bike stolen', w: 'Suds Laundromat', d: 1, at: 1, sp: sp(3), cards: ['Luis'], myst: null, done: 0 }, { t: 'Burglary just occurred', w: 'Corner Market', d: 2, at: 1, sp: sp(0), cards: [], myst: null, done: 0 }] };
  await a.goto('http://localhost:' + PORT + '/academy/?mock&skiptitle&calm&seed=3');
  await a.evaluate((s) => localStorage.setItem('patrolcity:v1', JSON.stringify(s)), save);
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo');
  await a.waitForFunction(() => window.__pc && window.__pc.W && window.__pc.late, null, { timeout: 40000 });
  await a.evaluate(() => { const pc = window.__pc; pc.VAR.wantPair = () => false; pc.holdCalls(99999); if (pc.curCall) pc.dropCall(); try { pc.closeModal(); } catch (e) {} document.querySelectorAll('.rv').forEach((x) => x.remove()); const bn = document.getElementById('banner'); if (bn) bn.style.visibility = 'hidden'; });
  // a start-of-shift modal (the shift focus picker and the like) holds the beat queue: close it when nothing of ours is in it
  const clearModal = () => a.evaluate(() => { const m = document.getElementById('modal'); if (m && !m.hidden && !m.querySelector('.ccC, .dkG, .luG')) try { window.__pc.closeModal(); } catch (e) {} });
  const clearTalk = async () => { await clearModal(); for (let i = 0; i < 40; i++) { const open = await a.evaluate(() => { const d = document.getElementById('dlg'); if (d.hidden) return false; const o = d.querySelector('.dlgOpts [data-k]'); if (o) o.click(); else d.click(); return true; }); if (!open) break; await a.waitForTimeout(200); } };
  await a.waitForTimeout(1200); await clearTalk();
  // ---------- 94: the pawn logs ----------
  const can = await a.evaluate(() => import('./desk.js').then((m) => m.canSweep(window.__pc.S))); if (!can) errs.push('two open thefts and no sweep yet did not make the pawn logs due');
  await a.evaluate(() => import('./mechb.js').then((m) => m.MB.desk())); await a.waitForSelector('.dkG.in', { timeout: 5000 }).catch(() => errs.push('the case desk did not open'));
  const L = await a.evaluate(() => import('./desk.js').then((m) => ({ items: m.LAST.items.map((x) => [x.t, x.k ? x.k.t : null]) })));
  await a.screenshot({ path: shots + '/tmechk_desk.png' });
  await a.evaluate(() => document.querySelector('.dkC [data-c="0"]').click());
  const wrongI = L.items.findIndex((x) => x[1] === 'Burglary just occurred'), rightI = L.items.findIndex((x) => x[1] === 'Bike stolen');
  if (wrongI < 0 || rightI < 0) errs.push('the pawn log does not hold both cases\' items: ' + JSON.stringify(L.items));
  await a.evaluate((j) => document.querySelector('.dkI [data-i="' + j + '"]').click(), wrongI); const w = await a.evaluate(() => document.querySelector('.dkOut').textContent); if (!/different case/.test(w)) errs.push('a wrong match was not turned back: ' + w);
  await a.evaluate((j) => document.querySelector('.dkI [data-i="' + j + '"]').click(), rightI);
  const hl = await a.evaluate(() => [...document.querySelectorAll('.dkOut [data-h]')].map((x) => x.textContent.length)); if (hl.length !== 3 || Math.max(...hl) - Math.min(...hl) > 12) errs.push('the hold-order answers are missing or uneven: ' + JSON.stringify(hl));
  await a.evaluate(() => document.querySelector('.dkOut [data-h="90"]').click()); await a.waitForTimeout(300);
  const c0 = await a.evaluate(() => window.__pc.S.cold[0].done); if (c0 !== 1) errs.push('a pawn match did not close the case');
  // ---------- 95: ask another district ----------
  await a.evaluate(() => document.querySelector('.dkC [data-xd="1"]').click()); await a.evaluate(() => document.querySelector('.dkOut [data-det]').click());
  const xd = await a.evaluate(() => window.__pc.S.cold[1].xd); if (!xd) errs.push('the request was not sent');
  await a.screenshot({ path: shots + '/tmechk_desk2.png' });
  await a.evaluate(() => document.querySelector('.dkG [data-x]').click()); await a.waitForTimeout(300);
  // the ceremony for the pawn case comes through the beat queue; let it play and close
  for (let i = 0; i < 30; i++) { const c = await a.evaluate(() => { const x = document.querySelector('.ccC'); if (!x) return false; const bt = [...x.querySelectorAll('button')].find((y) => /File it/.test(y.textContent)) || x.querySelector('button'); if (bt) bt.click(); else x.click(); return true; }); if (!c && i > 8) break; await clearTalk(); await a.waitForTimeout(400); }
  await a.evaluate(() => { window.__pc.S.cold[1].xd.sh = -1; window.__rad = []; const r = window.__pc.late.radio; window.__pc.late.radio = (who, t) => { window.__rad.push(who + ': ' + t); return r(who, t); }; });
  await a.evaluate(() => import('./mechb.js').then(async (m) => (await import('./desk.js')).xdReply(m.MB.H)));
  await a.waitForTimeout(300); const r = await a.evaluate(() => { const d = document.getElementById('dlg'), seen = []; for (let i = 0; i < 4 && !d.hidden; i++) { seen.push(d.innerText); d.click(); } return { rad: window.__rad.concat(seen.map((t) => t.replace(/\s+/g, ' '))), done: window.__pc.S.cold[1].done, face: !!document.querySelector('#dlg canvas, #dlg .dlgPort') }; }); /* the answer is a radio card with the detective's face (mech-m) */ if (r.done !== 1 || !r.rad.some((x) => /Det\./.test(x) && /name/.test(x))) errs.push('the detective\'s answer did not come in their voice and close the case: ' + JSON.stringify(r));
  { let filed = false; for (let i = 0; i < 80 && !filed; i++) { filed = await a.evaluate(() => { const x = document.querySelector('.ccC .ccOk:not([disabled])'); if (x) { x.click(); return true; } return false; }); await clearTalk(); await a.waitForTimeout(400); } if (!filed) console.log('DBG', await a.evaluate(() => JSON.stringify({ modal: !document.getElementById('modal').hidden, mtxt: document.getElementById('modal').textContent.slice(0, 160), dlg: document.getElementById('dlg').hidden, bq: window.__pc.PACE && window.__pc.PACE.BQ ? window.__pc.PACE.BQ.length : null, chips: [...document.querySelectorAll('.ackChip')].map((x) => x.textContent) }))); if (!filed) errs.push('the cross-district case had no case-closed ceremony'); await a.waitForTimeout(600); }
  // ---------- 91: the property room ----------
  await a.evaluate(() => { const S = window.__pc.S, sh = window.__pc.MEM.shiftNo; S.evid = (S.evid || []).concat([{ k: 'Photo', text: 'Evidence photos at the back door: 3 of 3', src: 'Your camera', sh, t: Date.now() }, { k: 'Print', text: 'Latent print lifted from the back door', src: 'Your lift', sh, t: Date.now() }]); });
  const line = await a.evaluate(() => window.__pc.WV().emit('end').join('')); if (!/Property room: 2 items/.test(line)) errs.push('the shift report has no property room line: ' + line.slice(0, 200));
  for (let tries = 0; tries < 6; tries++) { await a.evaluate(() => import('./mechb.js').then((m) => m.MB.clerk())); await a.waitForSelector('.dkG.in .dkTag', { timeout: 5000 });
    const bad = await a.evaluate(() => import('./desk.js').then((m) => m.LAST.clerk.bad)); if (bad < 0) { await a.evaluate(() => document.querySelector('.dkG').remove()); await a.evaluate(() => { window.__pc.S.clerk.sh = -1; }); continue; }
    await a.evaluate((i) => document.querySelector('.dkTag [data-l="' + i + '"]').click(), bad); const say = await a.evaluate(() => document.querySelector('.dkOut').textContent); if (!/defense lawyer/.test(say)) errs.push('a bad tag logged was not caught: ' + say);
    await a.screenshot({ path: shots + '/tmechk_clerk.png' });
    await a.evaluate((i) => document.querySelector('.dkTag [data-f="' + i + '"]').click(), bad);
    for (let i = 0; i < 2; i++) await a.evaluate(() => { const x = document.querySelector('.dkTag [data-l]'); if (x) x.click(); });
    const C = await a.evaluate(() => ({ c: window.__pc.S.clerk, out: document.querySelector('.dkOut').textContent })); if (!/Next time/.test(C.out)) errs.push('a fix at the window was called clean: ' + C.out);
    break; }
  // ---------- 90: the alibi, checked by phone, answered after the next call ----------
  await a.evaluate(() => { const x = document.querySelector('.dkG [data-x]'); if (x) x.click(); document.querySelectorAll('.dkG').forEach((e) => e.remove()); }); await a.waitForTimeout(300);
  for (let i = 0; i < 50; i++) { const c = await a.evaluate(() => { const x = document.querySelector('.ccC'); if (!x) return false; const bt = x.querySelector('.ccOk:not([disabled])'); if (bt) bt.click(); return true; }); if (!c) break; await a.waitForTimeout(400); }
  await a.evaluate(() => import('./mechb.js').then(async (m) => (await import('./mechk.js')).alibiOffer(m.MB.H, { title: 'Burglary just occurred', where: 'Corner Market' }, { seed: .1, cul: { sex: 'f' } }, 'solved')));
  let chip = false; for (let i = 0; i < 60 && !chip; i++) { await clearModal(); chip = await a.evaluate(() => { const c = [...document.querySelectorAll('.ackChip')].find((x) => /have dispatch check/.test(x.textContent)); if (c) { c.click(); return true; } return false; }); if (!chip) { await clearTalk(); await a.waitForTimeout(500); } }
  if (!chip) await a.screenshot({ path: shots + '/tmechk2_noalibi.png' }); if (!chip) errs.push('no alibi chip after a solved BOLO: ' + await a.evaluate(() => JSON.stringify({ chips: [...document.querySelectorAll('.ackChip')].map((x) => x.className + ':' + x.textContent), al: window.__pc.S.alibi, bq: window.__pc.PACE.beats, sheets: [...document.querySelectorAll(".dkG,.ccC,.hrG,.skG,.csG")].map((x) => x.className), modal: !document.getElementById("modal").hidden, dlg: !document.getElementById("dlg").hidden }))); else {
    await a.waitForTimeout(300); const st = await a.evaluate(() => window.__pc.S.alibi.st); if (st !== 'asked') errs.push('taking the chip did not ask dispatch: ' + st);
    await a.evaluate(() => { window.__rad = []; const r = window.__pc.late.radio; window.__pc.late.radio = (who, t) => { window.__rad.push(who + ': ' + t); return r(who, t); }; window.__pc.WV().emit('call', { title: 'Noise complaint', where: 'Palm Ave' }, { n: 0 }); });
    let got = null; for (let i = 0; i < 60 && !got; i++) { got = await a.evaluate(() => window.__rad.find((x) => /alibi/.test(x)) || null); if (!got) { await clearTalk(); await a.waitForTimeout(500); } }
    if (!got) errs.push('dispatch never called back after the next call'); else if (!/doesn't hold/.test(got)) errs.push('a solved BOLO\'s alibi did not break: ' + got);
  }
  // ---------- 99 + 98: a lead's warmth on its label, and a source's record ----------
  const lr0 = await a.evaluate(() => { const pc = window.__pc, S = pc.S, sh = pc.MEM.shiftNo, W = pc.W; const mk = (id) => ({ id, by: 'Ruth', k: 'place', did: W.did, x: pc.P.x + 1, y: pc.P.y, where: 'Pho 88', said: 'Ruth says check Pho 88.', t: Date.now(), sh });
    S.tipRec = { Ruth: { r: 2, w: 0 } }; const l = mk('p:test1'); S.leads.push(l); window.__lt = l; return 1; });
  for (let i = 0; i < 20; i++) { const t = await a.evaluate(() => { try { window.__pc.closeModal(); } catch (e) {} window.__pc.RUM.tick(3); return window.__lt.text; }); if (t) break; await clearTalk(); await a.waitForTimeout(300); }
  const lr2 = await a.evaluate(() => { const pc = window.__pc, S = pc.S, l = window.__lt; const label = l.text; const xp0 = S.xp; pc.RUM.follow(l); return { label, gain: S.xp - xp0, rec: S.tipRec.Ruth, notes: JSON.stringify(S.caseNotes || S.notes || '').slice(-400) }; });
  const lr = lr2; if (!/warm/.test(lr.label || '')) errs.push('an open lead heard this shift does not say it is warm: ' + lr.label);
  if (!lr.rec || lr.rec.r !== 3) errs.push('a right tip did not go on the source\'s record: ' + JSON.stringify(lr.rec));
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0);
})();

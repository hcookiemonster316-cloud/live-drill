// people mechanics, part five (mech-h): meet the family (122) and greet by name with the people you've met (116).
// Delgado at five hearts with four parts of his story done: his talk offers "Meet Marisol" before the last part;
// the scene plays to its hook, a heart and a Family friend rung, the journal card says so, the last part of
// his story opens, and Marisol is on the graduation guest list. Greet by name draws its other faces from people met.
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  const PORT = process.env.PORT || 8765, shots = process.env.SHOTS || 'out';
  const save = { cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 99 }, stat: { shifts: 3 },
    npc: { delgado: 5 }, arcs: { delgado: 4 } };
  await a.goto('http://localhost:' + PORT + '/academy/?mock&skiptitle&calm&seed=7');
  await a.evaluate((s) => localStorage.setItem('patrolcity:v1', JSON.stringify(s)), save);
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo');
  await a.waitForFunction(() => window.__pc && window.__pc.W && window.__pc.regs && window.__pc.regs.some((r) => r.n.id === 'delgado'), null, { timeout: 30000 });
  await a.evaluate(() => { const pc = window.__pc; pc.VAR.wantPair = () => false; pc.holdCalls(99999); if (pc.curCall) pc.dropCall(); try { pc.closeModal(); } catch (e) {} document.querySelectorAll('.rv').forEach((x) => x.remove()); });
  // the shift's goal picker names the family step, not the last part
  const pick = await a.waitForFunction(() => { const m = document.querySelector('#modal:not([hidden])'); return m && /What's this shift for/.test(m.innerText) ? m.innerText : null; }, null, { timeout: 12000 }).then((h) => h.jsonValue()).catch(() => null);
  if (pick && !/Meet Marisol, his daughter, first/.test(pick)) errs.push('the shift goal picker does not name the family step: ' + pick.replace(/\s+/g, ' ').slice(0, 200));
  await a.evaluate(() => { try { window.__pc.closeModal(); } catch (e) {} });
  // the talk offers the family once family.js has loaded (it loads at three hearts)
  await a.evaluate(() => import('./family.js'));
  let opened = false;
  for (let k = 0; k < 4 && !opened; k++) {
    await a.evaluate(() => { const pc = window.__pc; const d = document.getElementById('dlg'); if (!d.hidden) d.click(); const r = pc.regs.find((x) => x.n.id === 'delgado'); pc.npcTalk(r); });
    for (let i = 0; i < 30 && !opened; i++) { await a.waitForTimeout(250); opened = await a.evaluate(() => { const o = [...document.querySelectorAll('#dlg .dlgOpts [data-k]')].find((x) => /Meet Marisol/.test(x.innerText)); if (o) { o.click(); return true; } const d = document.getElementById('dlg'); if (!d.hidden && !d.querySelector('.dlgOpts [data-k]')) d.click(); return false; }); }
    if (!opened) await a.evaluate(() => { for (let i = 0; i < 30; i++) { const d = document.getElementById('dlg'); if (d.hidden) break; const o = d.querySelector('.dlgOpts [data-k]'); if (o) o.click(); else d.click(); } });
  }
  if (!opened) errs.push('no Meet Marisol option in Delgado\'s talk');
  else {
    let saw = '', shot = false;
    for (let i = 0, t0 = Date.now(); Date.now() - t0 < 25000; i++) { const st = await a.evaluate(() => { const d = document.getElementById('dlg'); if (d.hidden) return { done: 1 }; const t = d.innerText; const o = d.querySelector('.dlgOpts [data-k]'); return { t, o: !!o }; });
      if (st.done) break; saw += ' ' + st.t; if (!shot && /payroll/.test(st.t)) { shot = true; await a.screenshot({ path: shots + '/tmechh_family.png' }); }
      await a.evaluate(() => { const d = document.getElementById('dlg'); const o = d.querySelector('.dlgOpts [data-k]'); if (o) o.click(); else d.click(); }); await a.waitForTimeout(220); }
    if (!/making you something/.test(saw)) errs.push('the family scene did not end on its hook');
    await a.waitForFunction(() => (window.__pc.S.fam || {}).delgado && window.__pc.S.npc.delgado === 6, null, { timeout: 8000 }).catch(() => errs.push('meeting the family gave no heart'));
    const after = await a.evaluate(() => import('./mechb.js').then((m) => { const pc = window.__pc, n = pc.NPCS.find((x) => x.id === 'delgado'); return { lad: m.MB.lad(n, 6), ready: pc.OFF ? pc.OFF.arcReady('delgado') : null }; }));
    if (!/Family friend/.test(after.lad)) errs.push('the journal card does not say you met the family: ' + after.lad.slice(0, 200));
    if (after.ready === false) errs.push('the last part of the story did not open');
  }
  // graduation: the family member is on the guest list
  const g = await a.evaluate(() => { const pc = window.__pc, F = pc.FIN || (pc.late && pc.late.FIN); return F && F.helpers ? F.helpers().map((x) => x.name + ': ' + x.why).join(' | ') : null; });
  if (g == null) errs.push('no graduation guest list'); else if (!/Marisol.*met the family/.test(g)) errs.push('Marisol is not at graduation: ' + g);
  // 116: greet by name draws its other faces from people you've met, generated people included
  const gr = await a.evaluate(() => import('./meche.js').then((m) => { const pc = window.__pc, gen = pc.regs.filter((r) => /^g:/.test(r.n.id)).slice(0, 3); if (gen.length < 3) return 'few generated people'; gen.forEach((r) => { pc.S.npc[r.n.id] = 1; }); pc.S.greet = {}; pc.S.peSh = -1;
    const H = { S: pc.S, saveS: () => {}, stat: () => {}, award: () => {}, PACE: pc.PACE }, L = m.talk ? null : null; const n = gen[0].n; return import('./meche.js').then(() => { const out = m.greetFor ? m.greetFor(H, n, 'x', 9) : null; return out ? out[0][1].map((o) => o.t).join(' / ') : 'no greetFor'; }); }));
  if (/^few|^no/.test(gr)) errs.push('greet by name: ' + gr);
  else { const names = await a.evaluate(() => window.__pc.regs.filter((r) => /^g:/.test(r.n.id)).slice(0, 3).map((r) => r.n.name.split(' ')[0])); if (names.filter((nm) => gr.indexOf(nm) >= 0).length < 2) errs.push('greet by name did not use the generated people you met: ' + gr + ' vs ' + names); }
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();

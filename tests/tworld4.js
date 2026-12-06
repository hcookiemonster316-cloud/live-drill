// places that change and remember (PLANWORLD 43, 46, 47, 48): where things went right is marked on the map; a finished
// friendship story puts flowers outside the regular's place; a group that trusts you puts its table on the plaza; a
// closed chapter puts flags at the district's landmark
const { chromium } = require('playwright');
const U = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=29';
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto(U); await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 2 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 });
  const r = await a.evaluate(async () => { const pc = window.__pc, S = pc.S, m = await import('/academy/world.js'); const o = {};
    pc.MEM.note('help', { who: 'Mrs. Test', where: 'Palm Street', x: pc.P.x + 2, y: pc.P.y + 1, did: pc.W.did }); o.deed = pc.mapMarks2().some((k) => k.k === 'deed');
    S.arcs = S.arcs || {}; S.arcs.delgado = 5; S.grp = S.grp || {}; S.grp[0] = { v: [80, 80], met: 0, last: [0, 0] }; const ch = pc.CHAPTERS.find((c) => c.d === 0); S.story[0] = ch.steps.length;
    S.chDoneSh = { 0: pc.MEM.shiftNo - 1 }; const W0 = m.buildDistrict(0); pc.worldDress(W0); const d = W0.props.filter((p) => p.dress); o.flowers = d.filter((p) => p.t === 'flowers').length; o.stalls = d.filter((p) => p.t === 'stall').length; o.flags = d.filter((p) => p.t === 'flag').length; o.cones = 0; { S.chDoneSh = { 0: pc.MEM.shiftNo }; const W1 = m.buildDistrict(0); pc.worldDress(W1); o.cones = W1.props.filter((p) => p.dress && p.t === 'cone').length; }
    { S.ng = 2; const W2 = m.buildDistrict(0); pc.worldDress(W2); o.trees = W2.props.filter((p) => p.dress && p.t === 'tree').length; S.ng = 0; }
    { const n = pc.NPCS.find((x) => x.id === 'delgado'); S.lostBack = { delgado: 'a set of keys' }; o.lostRow = /keys back/.test(pc.T2().grewRow(n)); }
    { S.journal = [{ why: 'Talked a man down on Palm Street.', lines: ['Talked a man down on Palm Street.'] }]; o.window = /Ledger/.test(pc.roomHistory({ id: 'shop', text: 'A rack of sunglasses.' })); }
    pc.t2force(true); const pl = pc.W.lots.find((l) => l.kind === 'plaza' && l.door); if (pl) { pc.P.x = pl.door[0] + .5; pc.P.y = pl.door[1] + .5; S.boardSh = -1; pc.boardTick(); await new Promise((res) => setTimeout(res, 600)); o.board = (S.stat || {}).cityBoard || 0; } pc.t2force(false);
    { const n = pc.NPCS.find((x) => x.id === 'delgado'); S.talkAt = S.talkAt || {}; S.talkAt[n.id] = Date.now() - 7 * 864e5; S.npc[n.id] = 3; const st0 = (S.stat || {}).previously || 0; try { pc.npcTalk({ n, x: pc.P.x + 1, y: pc.P.y }); } catch (e) {} await new Promise((res) => setTimeout(res, 400)); o.absence = ((S.stat || {}).previously || 0) > st0; const d = document.getElementById('dlg'); for (let k = 0; k < 30 && !d.hidden; k++) { d.click(); await new Promise((res) => setTimeout(res, 120)); } }
    S.story[0] = 2; return o; });
  console.log(JSON.stringify(r));
  if (!r.deed) errs.push('no mark where things went right');
  if (!r.flowers) errs.push('no flowers for a finished story');
  if (r.stalls < 2) errs.push('the groups that trust you left no mark: ' + r.stalls);
  if (r.cones < 2) errs.push('no work cones the shift the chapter closed');
  if (!r.trees) errs.push('the trees did not grow across runs');
  if (!r.lostRow) errs.push('the calendar forgot the lost thing you returned');
  if (!r.window) errs.push('no Ledger in the shop window');
  if (!r.board) errs.push('no season board in Founders Plaza');
  if (!r.absence) errs.push('a regular did not notice you\'d been away');
  if (r.flags < 2) errs.push('no flags at the landmark after the chapter: ' + r.flags);
  console.log(errs.length ? 'ERRORS ' + errs.join(' | ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();

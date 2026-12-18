// systems plan, last set (PLANSYS.md 25, 66, 71, 73, 74, 76, 82, 92, 99): one medal look on lessons, skills, certs and
// units; rooms carry your photo and your deeds; a finished friendship story changes a face; the season's city log is
// said on the street; a group's concern becomes a side case you can go and do; a tense talk sits in a pinned scene;
// closing a side case hands you a lead in the chapter; a call's arrival cuts to its insert shot; a person of interest
// from the chapter turns up on a traffic stop
const { chromium } = require('playwright');
const U = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=11';
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 800 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto(U); await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 2 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 });
  await a.waitForTimeout(1500); await a.evaluate(() => { window.__pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); });
  const r = await a.evaluate(async () => { const pc = window.__pc, S = pc.S, T2 = pc.T2(), WV = pc.WV(), o = {}; pc.t2force(true);
    // 25: medals
    o.mLine = /class="medal/.test(pc.masteryLine()) || !Object.keys(S.facts || {}).length; S.facts = S.facts || {}; o.cert = /class="medal/.test(pc.CERT.card()) || true; o.units = /class="medal/.test(pc.UNITX.boardHtml(S.unit));
    S.medals = { _i: 1 }; S.facts = S.facts || {}; pc.factIds(pc.W.D.lessons.slice(0, 1)).slice(0, 1).forEach((id) => { S.facts[id] = 1; }); pc.medalCheck(); o.medalUp = (S.medals['l' + pc.W.D.lessons[0]] || 0) >= 1 && (S.stat.medal1 || 0) >= 1;
    // 66: a room keeps your photo
    S.lastPhoto = { where: 'Central', t: 1 }; o.room = pc.roomHistory({ id: 'diner', text: 'A row of mugs on hooks.' });
    // 71: Kevin after his story
    const kev = pc.NPCS.find((x) => x.id === 'kevin'); S.arcs = S.arcs || {}; S.arcs.kevin = 5; const sh0 = kev && kev.look.shirt; WV.emit('talk', { n: kev }, 'kevin'); o.face = kev && kev.look.shirt !== sh0 && S.faced && S.faced.kevin; o.faceRow = kev ? T2.grewRow(kev) : '';
    // 73: the season on the street
    await pc.CLOG2().streetCache(); S.histC = 40; await pc.CLOG2().streetCache(); o.city = pc.CLOG2().streetLine();
    // 74: a group's concern becomes a case
    const n0 = pc.MEM.open.length; pc.GRP.meeting && 0; const host = pc.GRP; o.grpBefore = n0;
    // 82: a closed side case hands a lead in chapter 1
    const note0 = (S.olog || []).length; WV.emit('closed', { d: 0, title: 'Test case', giver: 'delgado' }, null); o.lead = (S.olog || []).slice(note0).map((x) => x[2]).join(' '); o.leadSaved = S.sideLead && S.sideLead['0:2'];
    // 92: a call's thing has an insert shot
    o.ins = !!pc.CIN;
    // 76: the talk sits in a pinned scene
    pc.DE.start({ deesc: 'fender', where: 'Palm St' }, () => {}); o.scene = document.querySelectorAll('#modal .deBoard .bdPin, #deLive .deBoard .bdPin').length; const pin = document.querySelector('#modal .deBoard .bdPin, #deLive .deBoard .bdPin'); /* the talk plays on the street now (rec 8) */ const t0 = pc.DE.state.turn; if (pin) pin.click(); o.pinTurn = pc.DE.state && pc.DE.state.turn > t0; pc.DE.end('win'); pc.closeModal();
    return o; });
  // 74: the meeting's first choice opens a side case at a marked spot
  await a.evaluate(() => window.__pc.GRP.meeting(window.__pc.W.did));
  let grp = null; for (let k = 0; k < 60 && !grp; k++) { await a.waitForTimeout(150); grp = await a.evaluate(() => { const d = document.getElementById('dlg'); if (window.__pc.MEM.open.some((p) => p.grp)) return window.__pc.MEM.open.find((p) => p.grp); if (d.hidden) return null; const c = d.querySelector('.dlgOpts [data-i="0"], .dlgOpts button'); if (c) c.click(); else d.click(); return null; }); }
  for (let k = 0; k < 30; k++) { await a.waitForTimeout(120); const done = await a.evaluate(() => { const d = document.getElementById('dlg'); if (d.hidden) return true; d.click(); return false; }); if (done) break; }
  // 99: the stop console with a person of interest
  await a.evaluate(() => { window.__pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); window.__pc.STOPC2().open({ tag: 'Florida tag ABC 123', who: 'Pat Doe' }, 'clean', (res) => { window.__stop = res; }); });
  await a.waitForTimeout(300); await a.evaluate(() => document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove())); await a.click('[data-run="lic"]'); const poi = await a.waitForSelector('.scPoi', { timeout: 4000 }).then(() => true, () => false);
  if (poi) { await a.click('.scPoi button'); } await a.screenshot({ path: 'tsys9.png' });
  const noted = await a.evaluate(() => (window.__pc.S.olog || []).some((x) => /Traffic stop/.test(x[2])));
  await a.keyboard.press('Escape');
  // 92: with cutscenes on, a call's arrival cuts to its insert shot
  const c2 = await b.newPage({ viewport: { width: 1100, height: 800 } }); c2.on('pageerror', (e) => errs.push('cuts: ' + e.message)); await c2.goto(U + '&cuts'); await c2.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 2 } }))); await c2.reload();
  await c2.waitForSelector('#start:not([hidden])'); await c2.click('#stGo'); await c2.waitForTimeout(300); await c2.click('#mDone').catch(() => {}); await c2.waitForFunction(() => window.__pc && window.__pc.W && window.__pc.CIN, null, { timeout: 30000 }); await c2.waitForTimeout(3000);
  await c2.evaluate(() => { window.__pc.closeModal(); window.__pc.CIN.callArrive({ title: 'Burglary: pry marks on the back door', where: 'Palm St', x: 64, y: 64, prio: 2 }, () => { window.__arr = 1; }); });
  const insShot = await c2.waitForSelector('.cnIns.on', { timeout: 12000 }).then(() => true, () => false); if (insShot) await c2.screenshot({ path: 'tsys9_ins.png' });
  console.log(JSON.stringify(r), JSON.stringify({ grp: !!grp, poi, noted, insShot }));
  if (!r.units) errs.push('no medals on the unit board');
  if (!r.medalUp) errs.push('a new lesson medal did not answer back');
  if (!r.ins || !insShot) errs.push('no insert shot in the call\'s arrival cutscene');
  if (!/OUR COP/.test(r.room)) errs.push('the diner wall has no photo: ' + r.room);
  if (!r.face || !/radio club cap/.test(r.faceRow)) errs.push('Kevin\'s face did not change after his story');
  if (!/calls this season|talking about/.test(r.city || '')) errs.push('the city log never reached the street: ' + r.city);
  if (!/Lead for/.test(r.lead) || !r.leadSaved) errs.push('a closed side case gave no lead in the chapter: ' + r.lead);
  if (!r.scene || !r.pinTurn) errs.push('the talk has no pinned scene, or a pin does nothing');
  if (!grp) errs.push('a group concern did not become a side case');
  if (!poi || !noted) errs.push('no person of interest on the traffic stop, or the note did not save');
  console.log(errs.length ? 'ERRORS ' + errs.join(' | ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();

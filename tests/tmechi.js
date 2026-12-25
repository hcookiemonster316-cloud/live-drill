// story/systems mechanics, mech-i: meet the family for every regular with a story (122's notes): the table covers all
// fifty-nine (the courthouse cat aside), each scene ends on a hook its last part pays off, the family member walks onto
// the stage (not just the portrait), and the hook goes in cliff.js's ledger, paid when the last part plays.
const { chromium } = require('playwright'); const url = require('url'), path = require('path');
const mod = (f) => import(url.pathToFileURL(path.resolve(__dirname, '../academy/' + f)).href);
(async () => { const errs = [];
  // ---------- the table ----------
  const FR = await mod('friends.js'), FX = await mod('famx.js'), FM = await mod('family.js');
  for (const id of Object.keys(FR.ARCS)) { if (id === 'exhibita') continue; const F = FR.FAMILY[id], X = FM.SCENES[id], L = FX.LOOKX[id] || (id in FX.SCENEX ? null : 1);
    if (!F) { errs.push(id + ': no family'); continue; } if (!X) { errs.push(id + ': no family scene'); continue; } if (!L) errs.push(id + ': no stage look');
    if (!/^(his|her|their) /.test(F[1])) errs.push(id + ': relation does not start with a pronoun: ' + F[1]);
    if (X.length !== 5 || X[3].length !== 2 || X[3].some((w) => w.length !== 2)) errs.push(id + ': scene shape');
    X[3].forEach((w) => { if (w[0].length > 46) errs.push(id + ': answer too long for a choice: ' + w[0]); });
    if (X[4].length < 40) errs.push(id + ': hook too short'); }
  const lens = Object.keys(FM.SCENES).map((k) => FM.SCENES[k][3].map((w) => w[0].length)); lens.forEach((p, i) => { if (Math.abs(p[0] - p[1]) > 22) errs.push(Object.keys(FM.SCENES)[i] + ': the two answers differ a lot in length'); });
  // ---------- the hook in the ledger ----------
  { const HK = await mod('cliff.js'); let s = 0; const S = { flags: {}, flagSh: {}, ever: {} }, L = HK.installHooks({ S, saveS() {}, beat: (f) => f(), radio() {}, disp: () => ({ label: 'D' }) }, () => S.ever, () => s);
    const q = L.open('fam', { d: 12, id: 'ivy', fam: 'Rosie', name: 'Ivy' }); if (!/Rosie hinted/.test(q || '')) errs.push('the family hook did not open: ' + q);
    if (!S.ever.hk.fam12) errs.push('the family hook is not keyed per regular'); if (L.open('fam', { d: 13, id: 'pat', fam: 'Gene', name: 'Pat' }) == null) errs.push('a second family hook could not open');
    s = 1; L.onShift(); const a = L.event('fam:ivy'); if (!a.length || !S.ever.hk.fam12.p) errs.push('the last part did not pay the family hook'); if (S.ever.hk.fam13.p) errs.push('one regular paid another\'s hook'); }
  // ---------- in the game: Pruitt's granddaughter on the stage ----------
  const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); a.on('pageerror', (e) => errs.push(e.message));
  const PORT = process.env.PORT || 8765, shots = process.env.SHOTS || 'out';
  const save = { cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 2000, calls: 20, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 99, 1: 99, 2: 99, 3: 99 }, stat: { shifts: 6 },
    npc: { pruitt: 5 }, arcs: { pruitt: 4 } };
  await a.goto('http://localhost:' + PORT + '/academy/?mock&skiptitle&calm&seed=7');
  await a.evaluate((s) => localStorage.setItem('patrolcity:v1', JSON.stringify(s)), save);
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo');
  await a.waitForFunction(() => window.__pc && window.__pc.W && window.__pc.UC && window.__pc.UC.AR && window.__pc.regs && window.__pc.regs.some((r) => r.n.id === 'pruitt'), null, { timeout: 40000 }).catch(() => errs.push('Pruitt is not on the street'));
  await a.evaluate(() => { const pc = window.__pc; pc.VAR.wantPair = () => false; pc.VAR.waveB = null; pc.holdCalls(99999); if (pc.curCall) pc.dropCall(); try { pc.closeModal(); } catch (e) {} document.querySelectorAll('.rv').forEach((x) => x.remove()); });
  const pick = await a.waitForFunction(() => { const m = document.querySelector('#modal:not([hidden])'); return m && /What's this shift for/.test(m.innerText) ? m.innerText : null; }, null, { timeout: 12000 }).then((h) => h.jsonValue()).catch(() => null);
  if (pick && !/Meet Abby, his granddaughter, first/.test(pick)) errs.push('the shift goal picker does not name the family step: ' + pick.replace(/\s+/g, ' ').slice(0, 200));
  await a.evaluate(() => { try { window.__pc.closeModal(); } catch (e) {} });
  await a.evaluate(() => { const pc = window.__pc; pc.OFF.arcOption(pc.regs.find((x) => x.n.id === 'pruitt').n); }); await a.waitForTimeout(1200); /* offduty.js loads family.js on the first ask */
  let opened = false;
  for (let k = 0; k < 4 && !opened; k++) {
    await a.evaluate(() => { const pc = window.__pc; const d = document.getElementById('dlg'); if (!d.hidden) d.click(); const r = pc.regs.find((x) => x.n.id === 'pruitt'); if (r) pc.npcTalk(r); });
    for (let i = 0; i < 30 && !opened; i++) { await a.waitForTimeout(250); opened = await a.evaluate(() => { const o = [...document.querySelectorAll('#dlg .dlgOpts [data-k]')].find((x) => /Meet Abby/.test(x.innerText)); if (o) { o.click(); return true; } const d = document.getElementById('dlg'); if (!d.hidden && !d.querySelector('.dlgOpts [data-k]')) d.click(); return false; }); }
    if (!opened) await a.evaluate(() => { for (let i = 0; i < 30; i++) { const d = document.getElementById('dlg'); if (d.hidden) break; const o = d.querySelector('.dlgOpts [data-k]'); if (o) o.click(); else d.click(); } });
  }
  if (!opened) { errs.push('no Meet Abby option in Pruitt\'s talk: ' + await a.evaluate(() => { const d = document.getElementById('dlg'), m = document.getElementById('modal'); return (d.hidden ? 'dlg hidden' : d.innerText.replace(/\s+/g, ' ').slice(0, 160)) + ' / modal ' + (m && !m.hidden ? m.innerText.replace(/\s+/g, ' ').slice(0, 120) : 'none'); })); await a.screenshot({ path: shots + '/tmechi_fail.png' }); }
  else {
    let saw = '', staged = null;
    for (let t0 = Date.now(); Date.now() - t0 < 25000;) { const st = await a.evaluate(() => { const d = document.getElementById('dlg'); if (d.hidden) return { done: 1 }; return { t: d.innerText }; });
      if (st.done) break; saw += ' ' + st.t;
      if (staged == null && /dollar a visit/.test(st.t)) { await a.waitForTimeout(900); await a.screenshot({ path: shots + '/tmechi_family.png' }); staged = 1; }
      await a.evaluate(() => { const d = document.getElementById('dlg'); const o = d.querySelector('.dlgOpts [data-k]'); if (o) o.click(); else d.click(); }); await a.waitForTimeout(220); }
    if (!/Pretend you didn/.test(saw)) errs.push('the family scene did not end on its hook');
    await a.waitForFunction(() => (window.__pc.S.fam || {}).pruitt, null, { timeout: 8000 }).catch(() => errs.push('meeting the family was not kept'));
    const led = await a.evaluate(() => { const L = window.__pc.UC.AR.hooks.ledger; return Object.keys(L).filter((k) => /^fam/.test(k)).map((k) => k + ':' + (L[k].p ? 'paid' : 'open')).join(','); });
    if (!/^fam\d+:open$/.test(led)) errs.push('the family hook is not in the ledger: ' + led);
  }
  // ---------- mech-e's notes ----------
  const me = await a.evaluate(async () => { const pc = window.__pc, S = pc.S, m = await import('./meche.js'), H = (await import('./mechb.js')).MB.H, out = {}; try { pc.closeModal(); } catch (e) {} for (let i = 0; i < 20 && !document.getElementById('dlg').hidden; i++) document.getElementById('dlg').click();
    // the ride-along in the passenger seat: an old save kept it in S.ride; it moves to S.rideA and the ride goes back to the car
    S.ride = { dot: { st: 'yes', sh: pc.MEM.shiftNo, calls: 0, hi: 1 } }; out.rider = m.rider(S); out.ride = typeof S.ride; m.tick(H); pc.P.inCar = true; const L = []; pc.REW.draw(L, () => true, pc.ctx, performance.now()); out.seat = L.length; pc.P.inCar = false; S.rideA = {};
    // a watch tip is a scene: three ways, it counts like a call, the evidence way writes the case file
    return out; });
  if (me.rider !== 'dot' || me.ride !== 'undefined') errs.push('an old ride-along save did not move to S.rideA: ' + JSON.stringify(me));
  if (!me.seat) errs.push('the rider is not drawn in the cruiser');
  // the watch tip scene
  await a.evaluate(async () => { const pc = window.__pc, S = pc.S, n = pc.NPCS.find((x) => x.id === 'kim'); S.npc.kim = 3; S.bw = { kim: { sh: -1, tips: 0 } }; window.__dc0 = (S.doneCalls || []).length; const m = await import('./meche.js'); m.bwOpen((await import('./mechb.js')).MB.H, 'kim', m.TIPS[0]); });
  const bwOpts = await a.waitForFunction(() => { const o = [...document.querySelectorAll('#dlg .dlgOpts [data-k]')]; if (o.length) return o.map((x) => x.innerText).join(' | '); const d = document.getElementById('dlg'); if (!d.hidden) d.click(); return null; }, null, { timeout: 8000 }).then((h) => h.jsonValue()).catch(() => '');
  if (!/camera/.test(bwOpts) || !/car doors/.test(bwOpts) || !/probably nothing/.test(bwOpts)) errs.push('the watch tip scene has the wrong ways: ' + bwOpts);
  else { await a.screenshot({ path: shots + '/tmechi_bw.png' }); await a.evaluate(() => { const o = [...document.querySelectorAll('#dlg .dlgOpts [data-k]')].find((x) => /camera/.test(x.innerText)); o.click(); });
    for (let i = 0; i < 20; i++) { const h = await a.evaluate(() => { const d = document.getElementById('dlg'); if (d.hidden) return 1; d.click(); return 0; }); if (h) break; await a.waitForTimeout(200); }
    const bw = await a.evaluate(() => ({ tips: window.__pc.S.bw.kim.tips, calls: (window.__pc.S.doneCalls || []).length - window.__dc0, ev: (window.__pc.S.stat || {}).bw_evidence }));
    if (bw.tips !== 1 || bw.calls !== 1 || bw.ev !== 1) errs.push('working a watch tip into evidence did not count: ' + JSON.stringify(bw)); }
  // check-ins feed the shift's focus; introductions feed the briefing; the freebie you take never pays
  const misc = await a.evaluate(async () => { const pc = window.__pc, S = pc.S, out = {}; const day = ((((S.cal && S.cal.day) || 1) - 1) % 7 + 7) % 7; S.welf = { pruitt: { day, n: 0, last: -1 } };
    const RC = pc.REACH; out.focus = RC ? RC.candidates().filter((g) => /^welf:/.test(g.k)).map((g) => g.title).join(',') : 'no REACH';
    const F = await import('./fallout.js'); out.intro = !!(F.FALLOUT.intro_ruth && /Gazette/.test(F.FALLOUT.intro_ruth[2]));
    const D = await import('./mechd.js'), n = pc.NPCS.find((x) => x.id === 'dot'); S.fb = {}; delete S.fbSh; delete S.mqSh; S.npc.dot = 2; let paid = 0, wrong = 0; const w0 = pc.COND.wrong; pc.COND.wrong = (k) => { wrong++; return w0 && w0.call(pc.COND, k); };
    const H = { S, saveS() {}, stat() {}, award: () => { paid++; }, PACE: { beat: (f) => f() }, PREM: null }; const L = D.freebie(H, n, 'dot', 99, 'force'); const take = L && L[1][1].find((o) => /Take it/.test(o.t)); if (take) take.fx(); pc.COND.wrong = w0;
    out.free = { took: S.fb.dot, wrong, paid, npc: S.npc.dot }; return out; });
  if (!misc.intro) errs.push('introductions have no fallout payoff'); if (!/Check in on Sgt\. Pruitt/.test(misc.focus)) errs.push('a due check-in is not offered as the shift\'s focus: ' + misc.focus);
  if (misc.free.took !== 'took' || misc.free.wrong !== 1 || misc.free.paid || misc.free.npc !== 2) errs.push('taking the freebie paid or went unrecorded: ' + JSON.stringify(misc.free));
  const st = await mod('scoredata.js'); ['hornets', 'hornetsLoss', 'coffee'].forEach((k) => { if (!st.STINGS[k]) errs.push('no ' + k + ' cue'); });
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();

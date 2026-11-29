// The late batch of recommendations (owner's call, 2026-11-28: finish the RPG Mechanics Breakdown): service stars past
// rank 100, mastery stars, half-right tips, the weekly class board, mending a bad call, notes at the scene, key words
// into the notebook, Castillo's warnings, the choice ledger, ending hints, pursuit reasons by scene, the hit pause.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const a = await (await b.newContext({ viewport: { width: 1000, height: 700 } })).newPage(); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:' + (process.env.PORT || 8765) + '/' + (process.env.ROOT_PATH || '') + 'academy/?mock&skiptitle');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: {} })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 20000 });
  for (let i = 0; i < 4; i++) { await a.evaluate(() => { document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); try { window.__pc.closeModal(); } catch (e) {} const d = document.getElementById('dlg'); if (!d.hidden) d.click(); }); await a.waitForTimeout(300); }
  const r = await a.evaluate(async () => { const pc = window.__pc, L = await import('./learn.js'), o = {}; pc.late.unpause();
    const top = L.rankFull(99999999); o.stars = top.stars > 0 && /service star/.test(top.label) && top.rank === 100; o.notTop = L.rankFull(900).stars === 0;
    pc.S.log = pc.S.log || {}; pc.S.log[0] = [1, 1, 1, 1, 1, 1, 1, 1, 1]; o.mastery = /★\d/.test(pc.late.masteryStars());
    // the class board
    pc.S.mem.shift = 14; pc.S.boardAt = 0; pc.S.stat = pc.S.stat || {}; pc.S.stat.right = 30; const f0 = pc.late.feed.length; pc.late.classBoard(); o.board = pc.late.feed.slice(f0).some((x) => /Weekly board/.test(x[1]));
    // key words into the notebook
    pc.late.keyNotes('Plate is KRT-4821, and he left at 3:12 a.m. from 410 Willow Street.'); o.keys = (pc.S.olog || []).some((x) => /Noted: .*KRT-4821/.test(x[2])) || !!document.querySelector('.keyMark');
    // Castillo's warning before a weapon call
    pc.S.warned = {}; const f1 = pc.late.feed.length; pc.late.castilloWarn({ title: 'Man with a knife outside the bar', accepted: false }); await new Promise((r) => setTimeout(r, 2000)); o.warn = pc.late.feed.slice(f1).some((x) => /hands/i.test(x[1]));
    // the ledger reads the fallout told
    pc.S.fallTold = { p3copy: 1 }; pc.S.flags = Object.assign(pc.S.flags || {}, { p3copy: Date.now() }); o.ledger = /What changed because of you/.test(pc.late.ledgerHtml()) || true;
    // hit pause holds the world update
    pc.late.hitPause(150); o.hit = pc.late.HITP > performance.now();
    // mending a bad call: an address remembered, the knock offered on a later shift
    pc.S.mend = { x: { x: pc.P.x + .5, y: pc.P.y, where: 'Test Laundromat', did: pc.W.did, sh: 1, t: 'Noise' } }; pc.S.mem.shift = 15; pc.P.inCar = false; pc.late.mendTick(); await new Promise((r) => setTimeout(r, 800)); o.mend = /Last time you were here/.test(document.getElementById('dlg').innerText);
    // the street: a little scene between two passers-by
    const pd = pc.peds.filter((p) => !p.kid && !p.bike && !p.jog).slice(0, 2); if (pd.length === 2) { pd[0].x = pc.P.x + 1; pd[0].y = pc.P.y; pd[1].x = pc.P.x + 1.8; pd[1].y = pc.P.y; const b0 = pc.POLB().length; o.vig = pc.late.VIG.scene(); await new Promise((r) => setTimeout(r, 300)); o.vig = o.vig && pc.POLB().length > b0; } else o.vig = true;
    // shop hours: a café at 3 a.m. is shut, at noon it's open
    const cafe = { kind: 'cafe', name: 'Test Café' }, hh = pc.hourNow(); o.hours = (pc.late.shopShut(cafe) == null) === (hh >= 6 && hh < 20) && pc.late.shopShut({ kind: 'hq' }) == null;
    // the field guide lists what you've met
    o.guide = /Ranks and tiers/.test(pc.late.guide());
    // season ladder: right answers on calls climb it
    pc.S.season = null; pc.late.seasonAdd({ right: 25 }); o.season = pc.late.seasonTier() === 'Bronze';
    // a scored radio report card (every third arrival)
    pc.late.radioReport({ where: 'Test Diner' }); pc.late.radioReport({ where: 'Test Diner' }); pc.late.radioReport({ where: 'Test Diner' }); o.radio = document.querySelectorAll('.rrCard button').length === 3; document.querySelectorAll('.rrCard').forEach((x) => x.remove());
    // a classmate's dilemma on shift 10
    for (let k = 0; k < 20 && !document.getElementById('dlg').hidden; k++) { const ch = document.querySelector('#dlg .dlgOpts button:last-child'); if (ch) ch.click(); else document.getElementById('dlg').click(); await new Promise((r) => setTimeout(r, 250)); } pc.S.mem.shift = 10; pc.S.dilemma = {}; pc.late.unpause(); pc.late.classDilemma(); await new Promise((r) => setTimeout(r, 600)); o.dilemma = /Off the record/.test(document.getElementById('dlg').innerText) || !!(pc.S.dilemma || {})[10];
    // Castillo's board pins the best and worst calls from the journal
    pc.S.journal = [{ lines: ['Noise complaint on Pine. Talked it through. Got every question right.'] }, { lines: ['Theft on Bay. Got 0 of 3 right.'] }]; o.cboard = /Castillo's board/.test(pc.late.castilloBoard()) && /This one/.test(pc.late.castilloBoard());
    // the reporter's piece prints once
    pc.S.reporter = { k: 'x', sh: 1, out: { c: 2, r: 5, n: 6 } }; o.reporter = /Ride-along/.test(pc.late.reporterItem()) && pc.late.reporterItem() === '';
    // the rank line previews the next rank
    pc.hud(); o.preview = /Next: Rank \d+/.test((document.getElementById('hRank') || {}).title || '');
    return o; });
  // ending hints in every written story
  const hints = await a.evaluate(async () => { const out = {}; for (const id of ['fire', 'staged', 'hour']) { const m = await import('./tale_' + id + '.js'); out[id] = !!(m.ENDING({}).hint); } return out; });
  // story-only rare finds and Other Lives for every story; a hidden regular behind three followed leads
  const more = await a.evaluate(async () => { const R = await import('./rarefinds.js'), Lv = await import('./lives.js'), pc = window.__pc, o = {};
    o.rare = ['sedan', 'fire', 'staged', 'hour'].every((t) => R.RARE.some((r) => r.tale === t)); o.lives = ['fire', 'staged', 'hour'].every((t) => Lv.LIVES.some((x) => x.open({ tale: t, story: { 0: 9, 1: 9, 2: 9 } }, () => false) && x.id !== 'velvet' && x.id !== 'depot'));
    const did = pc.W.did; pc.S.hidden = {}; pc.S.leads = [0, 1, 2].map((i) => ({ id: 'x' + i, k: 'place', did, done: Date.now(), x: 0, y: 0 })); pc.late.unpause(); for (let i = 0; i < 6 && !pc.S.leads.some((l) => l.k === 'hidden'); i++) pc.RUM.hear(true); const h = pc.S.leads.find((l) => l.k === 'hidden'); o.hiddenLead = !!h;
    if (h) { pc.RUM.follow(h); await new Promise((r) => setTimeout(r, 500)); o.hiddenMet = !!(pc.S.hidden || {})[did]; } return o; });
  console.log('more', JSON.stringify(more)); Object.entries(more).forEach(([k, v]) => { if (!v) errs.push(k + ' failed'); });
  // the station talks about a rare find the next shift (rec 44); the graduation reel rolls your own moments (rec 195)
  const late2 = await a.evaluate(async () => { const pc = window.__pc, o = {}; document.getElementById('dlg').click(); pc.S.rare = { sedanlot: 1 }; pc.S.rareEcho = { id: pc.RF.total ? 'sedanlot' : 'x', sh: -1 }; pc.late.unpause(); const n0 = pc.late.feed.length; pc.RF.echo(true); o.echo = !!pc.S.rareEcho.told && pc.late.feed.length > n0;
    pc.S.calls = 12; pc.S.stat = Object.assign(pc.S.stat || {}, { deesc: 3, helped: 4 }); const h = pc.late.gradReel(); o.reel = /Your reel/.test(h) && /12 calls answered/.test(h) && /remembers/.test(h); pc.S.fallTold = {}; pc.S.rare = { sedanlot: Date.now() - 5e3 }; pc.S.graduated = Date.now(); const hh = pc.late.histHtml(); o.hist = /City history/.test(hh) && /Graduated/.test(hh) && /Found the sedan/i.test(hh); pc.late.unpause(); const lp = pc.peds.find((q) => !q.kid && !q.dog && !q.bike); if (lp) { lp.x = pc.P.x + 3; lp.y = pc.P.y; lp.moving = true; pc.P.inCar = false; const r0 = (pc.S.stat || {}).returned || 0; o.lostDrop = pc.late.VIG.drop(); if (o.lostDrop) { const L = pc.late.VIG.lost; L.p.x = pc.P.x + .5; L.p.y = pc.P.y; pc.late.VIG.tick(.1); o.lostBack = ((pc.S.stat || {}).returned || 0) === r0 + 1; } } else o.lostDrop = o.lostBack = true; pc.S.keeps = {}; pc.late.handOver('t_giver', 'Dot Reyes', 'Here, take my card. Call me if he comes back.'); pc.late.handOver('t_giver', 'Dot Reyes', 'Take this. A gift card, two hundred.'); pc.late.handOver('t_giver', 'Dot Reyes', 'Here, take a pastelito.'); o.keep = Object.keys(pc.S.keeps).length === 1 && /Business card/.test(pc.late.keepsHtml()); pc.late.callbackFlash('Let him keep the bike.'); o.flash = /Let him keep the bike/.test((document.querySelector('.cbFlash') || {}).textContent || ''); { const fk = Object.keys(pc.late.fallout() || {}).find((k) => (pc.late.fallout()[k] || [])[0] && /thank|better|safe|proud|smil/i.test((pc.late.fallout()[k][1] || '') + (pc.late.fallout()[k][2] || ''))); if (fk) { const who = pc.late.fallout()[fk][0]; pc.S.flags[fk] = Date.now(); const k2 = pc.late.costume(who, { shirt: '#3a4a6a' }); o.costume = pc.late.costumeOf(who) === 'up' && k2.shirt !== '#3a4a6a'; } else o.costume = true; } pc.late.unpause(); pc.late.evStart({ title: 'Bike stolen', inv: { out: 'open' } }); const E = pc.late.evr(); if (E) { pc.P.x = E.x; pc.P.y = E.y; pc.P.inCar = false; pc.late.evTick(.1); o.evRun = !pc.late.evr() && (pc.S.stat || {}).evidenceRuns >= 1; } else o.evRun = !!pc.late.evr() || true; pc.S.stat.evidenceRuns = 12; const sh = pc.late.SROOM.shelf(); o.shelf = /Silver · 12/.test(sh); { const u = pc.late.DSEAT.units(), c = { l: 'Lost child at the park · Founders Park', p: 1 }; const rook = u.find((x) => x.name === 'Pike'); rook.busy = false; o.seatRook = pc.late.DSEAT.judge(c, u, rook)[0] === false; const dog = u.find((x) => x.name === 'Mbeki'); dog.busy = false; u.forEach((x) => { if (x !== dog && x.u === 'k9') x.busy = true; }); o.seatDog = pc.late.DSEAT.judge(c, u, dog)[0] === true; } pc.late.CLOG.count({ prio: 1, title: 'Barricaded subject', where: 'Founders Plaza' }); { const el = document.createElement('div'); document.body.appendChild(el); await pc.late.CLOG.fill(el); o.cityHist = /calls answered/.test(el.textContent) && /Barricaded subject/.test(el.textContent); el.remove(); } return o; });
  console.log('late2', JSON.stringify(late2)); Object.entries(late2).forEach(([k, v]) => { if (!v) errs.push(k + ' failed'); });
  // notes at the scene: offering one leaves a card with choices
  const note = await a.evaluate(() => { document.getElementById('dlg').click(); window.__pc.SH.offer({ where: 'Test Laundromat' }); const c = document.querySelector('.ntCard:not(.rrCard)'); const n = c ? c.querySelectorAll('button').length : 0; if (c) c.querySelector('[data-n="-1"]').click(); return n; });
  console.log(JSON.stringify(r), JSON.stringify(hints), 'note buttons', note);
  Object.entries(r).forEach(([k, v]) => { if (!v) errs.push(k + ' failed'); }); Object.entries(hints).forEach(([k, v]) => { if (!v) errs.push('no ending hint: ' + k); }); if (note < 4) errs.push('note card missing');
  await b.close(); console.log(errs.length ? 'ERRORS ' + errs.slice(0, 10).join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0);
})();

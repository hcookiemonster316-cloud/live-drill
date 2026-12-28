// polish9's feedback pieces (juice2.js, mechanics 7, 35, 20): a parked car you pass wears a gold fact ping when you know
// a fact about cover, and tapping it asks that fact as today's review (right there pays the due-day RP); a regular who
// greets you with a wave gets a wave back on the first tap (a heart, a step of trust every third day) and the next tap
// talks; a cue that needs you starting off screen pulses at the edge on its side
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=5&fping&waveb&edge');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 99 }, cfg: { callCine: false }, cal: { day: 3 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {});
  await a.waitForFunction(() => window.__pc && window.__pc.W && window.__pc.late && window.__pc.late.ackChip, null, { timeout: 30000 }); await a.waitForTimeout(1200);
  await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); pc.late.unpause(); pc.VAR.wantPair = () => false; if (pc.curCall) pc.dropCall(); pc.holdCalls(999); }); /* a call on the card holds every street ping (CI: no fact ping with a call up) */
  const ok = await a.evaluate(async () => { const m = await import('./mechb.js'), j = await import('./juice.js'); if (!m.MB.ju || m.MB.ju.then) m.MB.ju = j.installJuice(m.MB.H); for (let i = 0; i < 40 && !m.MB.ju.j2; i++) await new Promise((r) => setTimeout(r, 100)); window.__aw = []; const H = m.MB.H, aw = H.award; H.award = (n, w) => { window.__aw.push([n, w]); return aw(n, w); }; return !!m.MB.ju.j2; });
  if (!ok) errs.push('juice2.js did not load from juice.js');
  // 7: no ping before you know a few facts; then a parked car you pass gets one
  const none = await a.evaluate(async () => { const pc = window.__pc, J = (await import('./mechb.js')).MB.ju.j2; pc.S.facts = {}; const car = pc.W.props.find((p) => p.t === 'car'); pc.P.x = car.x + 1.2; pc.P.y = car.y + .6; await new Promise((r) => setTimeout(r, 1600)); return !!document.querySelector('.fPing'); });
  if (none) errs.push('a fact ping showed before the cadet knew any facts');
  await a.evaluate(() => { const pc = window.__pc; pc.S.facts = {}; pc.L.allFacts().forEach((f) => { pc.S.facts[f.id] = 1; }); document.getElementById('toast').hidden = true; if (pc.curCall) pc.dropCall(); pc.holdCalls(999); });
  const el = await a.waitForSelector('.fPing.on', { timeout: 25000 }).catch(() => null);
  if (!el) { errs.push('no fact ping by a parked car'); console.log('no ping', JSON.stringify(await a.evaluate(async () => { const pc = window.__pc, H = (await import('./mechb.js')).MB.H; return { dbg: H.PACE && H.PACE.dbg, beats: H.PACE && H.PACE.beats, modal: !document.getElementById('modal').hidden, dlg: !document.getElementById('dlg').hidden, banner: !document.getElementById('banner').hidden, toast: !document.getElementById('toast').hidden, call: !!pc.curCall, chips: document.querySelectorAll('.ackChip:not(.sent)').length }; }))); } else {
    const pg = await a.evaluate(() => { const e = document.querySelector('.fPing'), fid = e.dataset.fid, f = window.__pc.L.allFacts().find((x) => x.id === fid); return { k: e.textContent, fid, text: f && f.text }; });
    console.log('ping', JSON.stringify(pg)); if (!/engine block|cover|bullet|trees and cars/i.test(pg.text || '')) errs.push('the ping is not about cover: ' + pg.text);
    await a.screenshot({ path: 'tjuice2_ping.png' });
    const two = await a.evaluate(async () => { const J = (await import('./mechb.js')).MB.ju.j2; J.pingCheck(); await new Promise((r) => setTimeout(r, 300)); return document.querySelectorAll('.fPing').length; }); if (two !== 1) errs.push('more than one ping at a time: ' + two);
    await el.click(); await a.waitForSelector('#modal .qOpt, #modal [data-o], #modal button.opt, #modal .opts button', { timeout: 4000 }).catch(() => {});
    const q = await a.evaluate(() => ({ txt: (document.getElementById('modal') || {}).innerText || '', due: (window.__pc.S.fdue || {})[document.querySelector('.fPing') ? '' : Object.keys(window.__pc.S.fdue || {})[0]] }));
    if (!/Today's review/.test(q.txt)) errs.push('tapping the ping did not ask the fact as a review');
    // answer it right: the due-day review pays
    const paid = await a.evaluate(async (fid) => { const pc = window.__pc, scene = pc.scene, qq = scene && scene.qs && scene.qs[0]; if (!qq) return 'no question'; const opts = [...document.querySelectorAll('#modal [data-i], #modal .qOpt, #modal .opt')]; const right = opts[qq.c]; if (!right) return 'no options ' + opts.length; right.click(); await new Promise((r) => setTimeout(r, 150)); const go = document.getElementById('qGo'); if (go && !go.disabled && /Submit|Check/.test(go.textContent)) go.click(); await new Promise((r) => setTimeout(r, 2400)); return window.__aw.slice(); }, pg.fid);
    console.log('paid', JSON.stringify(paid)); if (!Array.isArray(paid) || !paid.some((x) => x[0] === 15)) errs.push('a right answer on the ping did not pay the due-day review: ' + JSON.stringify(paid));
    await a.evaluate(() => { const g = document.getElementById('qGo'); if (g && !g.disabled) g.click(); window.__pc.closeModal(); }); }
  // 35: a regular greets you with a wave: the first tap waves back, the second talks
  const wv = await a.evaluate(async () => { const pc = window.__pc, rg = pc.regs.find((x) => !x.n.cat); pc.P.x = rg.x + 1; pc.P.y = rg.y + .5; await new Promise((r) => setTimeout(r, 500)); pc.S.npc[rg.n.id] = 0; pc.S.waveB = { [rg.n.id]: [2, 0] }; rg._greet = performance.now(); pc.npcTalk(rg); await new Promise((r) => setTimeout(r, 250));
    const o = { dlg1: !document.getElementById('dlg').hidden, heart: !!document.querySelector('.wvHeart.up'), npc: pc.S.npc[rg.n.id] };
    const g2 = performance.now(); rg._greet = g2; pc.npcTalk(rg); await new Promise((r) => setTimeout(r, 120)); o.dlg15 = !document.getElementById('dlg').hidden; o.npc2 = pc.S.npc[rg.n.id]; /* the same day again: a wave, no more trust */
    pc.npcTalk(rg); for (let i = 0; i < 30 && document.getElementById('dlg').hidden; i++) await new Promise((r) => setTimeout(r, 100)); o.dlg2 = !document.getElementById('dlg').hidden; o.busy = pc.busy(); return o; });
  console.log('wave', JSON.stringify(wv));
  if (wv.dlg1) errs.push('the first tap on a waving regular opened the talk instead of waving back'); if (!wv.heart) errs.push('no heart rose over the regular'); if (wv.npc !== 1) errs.push('the third day of waving back did not raise trust a step');
  if (wv.npc2 !== 1) errs.push('waving twice in a day raised trust twice'); if (!wv.dlg2) errs.push('the tap after the wave did not talk');
  for (let i = 0; i < 120 && await a.evaluate(() => !document.getElementById('dlg').hidden); i++) { await a.evaluate(() => { const c = document.querySelector('#dlg .dlgOpts button:not([disabled])'); if (c) c.click(); else document.getElementById('dlg').click(); }); await a.waitForTimeout(200); } /* click the talk closed, however long it is */
  // 20: a cue that needs you, off screen to the right, pulses at the right edge
  const ed = await a.evaluate(async () => { const pc = window.__pc, C = pc.ia.CUES; if (!C) return null; pc.closeModal(); C.add({ id: 'tEdge', x: pc.P.x + 16, y: pc.P.y - 16, w: 2, icon: '🙋', label: 'Someone waving', ttl: 30000 }); for (let i = 0; i < 20 && !document.querySelector('.edgeP'); i++) await new Promise((r) => setTimeout(r, 100)); const e = document.querySelector('.edgeP'); return e ? [parseInt(e.style.left, 10), parseInt(e.style.top, 10), innerWidth] : 'none'; });
  console.log('edge', JSON.stringify(ed)); if (!Array.isArray(ed) || ed[0] < ed[2] - 40) errs.push('no pulse at the right edge for a cue off screen: ' + JSON.stringify(ed));
  const ed2 = await a.evaluate(async () => { const pc = window.__pc, C = pc.ia.CUES; document.querySelectorAll('.edgeP').forEach((x) => x.remove()); (await import('./mechb.js')).MB.ju.j2.reset(); C.add({ id: 'tNear', x: pc.P.x + .5, y: pc.P.y, w: 2, icon: '🙋', label: 'Right here', ttl: 30000 }); await new Promise((r) => setTimeout(r, 900)); return document.querySelectorAll('.edgeP').length; });
  if (ed2) errs.push('a cue on screen pulsed at the edge');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();

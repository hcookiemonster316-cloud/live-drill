// Walking up to a crew's people (crewtalk.js, facfolk.js): a pip over the nearest one you haven't talked to this shift;
// a tap walks you over and starts a short talk on the shared conversation state, said the way the crew stands. A split
// crew asked how the block's been gives a lead (its front's look-into-it on the map) and opens a hook ('cw', cliff.js);
// a crew still finding its feet told its corner is watched takes the night off (gone from its turf, its clock held a
// shift); asking to empty pockets gets your sergeant on the air and nothing else; an ally gives you a rumor. Once a shift.
const { chromium } = require('playwright'); const C = require('./_calls.js');
(async () => { const errs = []; const b = await chromium.launch(); const a = await (await b.newContext({ viewport: { width: 1000, height: 700 } })).newPage(); a.on('pageerror', (e) => errs.push('page: ' + e.message));
  await C.boot(a, { home: 1, unlocked: [0, 1, 2, 3, 4], xp: 9000, calls: 40, tale: 'sedan', story: { 0: 1 } }, '&seed=4&calm');
  await a.waitForFunction(() => window.__pc && window.__pc.UC && window.__pc.UC.AR, null, { timeout: 30000 });
  await a.waitForFunction(async () => !!(await import('/academy/facfolk.js')).LIVE, null, { timeout: 20000 });
  const setup = (st, id) => a.evaluate(async ([st, id]) => { const pc = window.__pc, S = pc.S, M = await import('/academy/facfolk.js'); pc.closeModal(); document.querySelectorAll('.tCard,.lorePop,.lootBox').forEach((x) => x.remove()); pc.late.unpause(); if (pc.VAR) pc.VAR.wantPair = () => false; if (pc.call) pc.dropCall();
    S.fronts = S.fronts || {}; S.fronts[1] = Object.assign(S.fronts[1] || {}, { n: 2, sh: 0, port: {} }); S.ever = S.ever || {}; S.ever.fac = S.ever.fac || {}; S.ever.fac[id] = { s: st === 'ally' ? 2 : 0, st, sh: 0 }; S.crewT = {}; S.crewOff = {};
    const sp = M.LIVE.spots().filter((s) => s.id === id); if (!sp[0]) return null; pc.P.x = sp[0].x + 1.5; pc.P.y = sp[0].y + 1.2; await new Promise((r) => setTimeout(r, 400)); return { n: sp.length, near: !!M.LIVE.near, x: sp[0].x, y: sp[0].y }; }, [st, id]);
  const talk = async (want) => { const s = await a.evaluate(async () => { const M = await import('/academy/facfolk.js'), pc = window.__pc, n = M.LIVE.near || M.LIVE.spots()[0]; if (!n) return false; for (let i = 0; i < 3 && document.getElementById('dlg').hidden; i++) { pc.tapAt(n.x, n.y); await new Promise((r) => setTimeout(r, 2500)); } return true; }); if (!s) return null;
    await a.waitForFunction(() => !document.getElementById('dlg').hidden, null, { timeout: 12000 }).catch(() => errs.push('a tap on one of the crew started no talk'));
    const r1 = await C.play(a, { choose: (ch) => Math.max(0, ch.findIndex((t) => want.test(t))) }); const r2 = await C.play(a, {}); return r1.log.concat(r2.log); };
  // a split crew: the lead, and the hook
  const s0 = await setup('split', 'backrow'); if (!s0 || !s0.near) errs.push('no pip over the split crew: ' + JSON.stringify(s0));
  const l1 = await talk(/How has the block/); const t1 = l1.map((x) => x.text || '').join(' | ');
  const r1 = await a.evaluate(() => { const pc = window.__pc, cues = (pc.CB && pc.CB.list) || []; return { cue: !!(pc.UC.FR && (pc.S.fronts[1].port[2] || pc.S.fronts[1].port[4]) && Object.values(pc.S.fronts[1].port).some((p) => p.open)), hook: !!(pc.S.ever.hk || {}).cw1, talked: pc.S.crewT.backrow != null }; });
  console.log('split', JSON.stringify(r1), t1.slice(0, 300));
  if (!/look at/i.test(t1) || !r1.cue) errs.push('a split crew asked how the block has been gave no lead: ' + t1.slice(0, 160));
  if (!r1.hook || !/leaving/.test(t1)) errs.push('the split crew\'s talker opened no hook'); if (!r1.talked) errs.push('the talk was not kept for the shift');
  const again = await talk(/./); console.log('again', JSON.stringify(again).slice(0, 300)); if (!/talked already/.test(again.map((x) => x.text || '').join(' '))) errs.push('a second talk in the same shift did not say so');
  // a holding crew told its corner is watched: the night off
  await setup('holding', 'backrow'); const l2 = await talk(/corner is watched/); const r2 = await a.evaluate(async () => { const pc = window.__pc, M = await import('/academy/facfolk.js'); return { push: pc.S.fronts[1].push, sh: pc.MEM.shiftNo, left: M.LIVE.spots().filter((s) => s.id === 'backrow').length }; });
  console.log('holding', JSON.stringify(r2)); if (r2.push !== r2.sh || r2.left) errs.push('a crew told its corner is watched did not take the night off: ' + JSON.stringify(r2));
  // empty your pockets: the sergeant, and nothing for it
  await setup('rising', 'backrow'); const l3 = await talk(/empty their pockets/); const t3 = l3.map((x) => x.who + ': ' + (x.text || '')).join(' | ') + ' | ' + (await a.evaluate(() => JSON.stringify((window.__pc.DLG_LOG || []).slice(-8))));
  console.log('t3', t3); if (!/Castillo[^|]*isn't a reason/i.test(t3) && !/isn't a reason/.test(t3)) errs.push('a search with no reason got no correction: ' + t3.slice(0, 200)); if (/look at/i.test(t3)) errs.push('a search with no reason paid a lead');
  // an ally: a rumor to follow
  const s4 = await setup('ally', 'porch'); const l4 = s4 ? await talk(/How has the block/) : []; if (s4 && !/Ruth wrote it down/.test(l4.map((x) => x.text || '').join(' '))) errs.push('the Porch Watch gave no word on the street');
  const ts = await a.evaluate(() => (globalThis.__tsLog || []).filter((v) => v.conv === 'crew')); if (ts.length) errs.push('the conversation state caught: ' + JSON.stringify(ts.slice(0, 3)));
  await a.screenshot({ path: process.env.SHOTDIR ? process.env.SHOTDIR + '/tcrewtalk.png' : 'tcrewtalk.png' }).catch(() => {});
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();

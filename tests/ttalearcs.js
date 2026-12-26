// The other eight tale arcs played start to finish in the game (ttalearc.js plays Staged's Arc IV with its offer and its
// cue): The Quiet Fire's and The Missing Hour's Arcs IV, V and VI, and Staged's V and VI, each in a save where the arc
// before it has landed. Each arc's two stages play as dialogue the way a player taps them (a different branch per arc),
// stage one leaves its hook and stage two pays it, the turning point lands with its card, the log keeps the branch, the
// sign goes up at its place, and every arc but the last leaves the hook the next one answers.
const { chromium } = require('playwright'); const C = require('./_calls.js');
const PLAN = { fire: { pre: 'tale:fire', arcs: ['fire4', 'fire5', 'fire6'], home: 4 }, hour: { pre: 'tale:hour', arcs: ['hour4', 'hour5', 'hour6'], home: 3 }, staged: { pre: 'ta:staged4', arcs: ['staged5', 'staged6'], home: 4, seed: ['tale:staged'] } };
const only = process.env.TALES ? process.env.TALES.split(',') : Object.keys(PLAN);
(async () => { const errs = [], b = await chromium.launch(), seen = [];
  for (const tale of only) { const P = PLAN[tale], a = await (await b.newContext({ viewport: { width: 1100, height: 720 } })).newPage(); a.on('pageerror', (e) => errs.push(tale + ' page: ' + e.message));
    await C.boot(a, { home: P.home, unlocked: [0, 1, 2, 3, 4], xp: 20000, calls: 80, tale, story: { 0: 99, 1: 99, 2: 99, 3: 99, 4: 99 } }, '&seed=9&calm');
    await a.waitForFunction(() => window.__pc && window.__pc.UC && window.__pc.UC.AR, null, { timeout: 30000 });
    await a.evaluate(async ([P]) => { const pc = window.__pc, S = pc.S, L = await import('/academy/learn.js'), D = (await import('/academy/data.js')).DISTRICTS; pc.closeModal(); pc.late.unpause(); if (pc.VAR) pc.VAR.wantPair = () => false; pc.S.cfg = pc.S.cfg || {}; pc.S.cfg.callCine = false; /* no call intros: each hid the screen and paused the street, so the turning point never found a quiet moment (as in tcliff) */ if (pc.call) pc.dropCall();
      S.graduated = Date.now(); S.facts = S.facts || {}; D.forEach((d) => L.factList(d.lessons).forEach((f) => { S.facts[f.id] = 1; })); /* every district's facts known: the arcs' gates and their questions */
      const e = pc.UC.AR.ever; (P.seed || []).concat([P.pre]).forEach((id) => e.log.push({ id, br: id === 'ta:staged4' ? 'caught' : 'A', sh: -1, t: Date.now(), h: id, kind: 'win', rows: [] })); e.lastSh = -9; await pc.UC.AR.loadTA(); }, [P]);
    let k = 0;
    for (const id of P.arcs) { k++;
      const hk1 = await a.evaluate((id) => { const pc = window.__pc, e = pc.UC.AR.ever; e.ta = e.ta || {}; e.ta[id] = { n: 1, sh: -1, o: -1 }; return (window.__TA4 = null), id; }, id);
      for (const n of [1, 2]) {
        await a.evaluate((id) => { const pc = window.__pc; document.querySelectorAll('.tCard,.lorePop,.lootBox').forEach((x) => x.remove()); pc.closeModal(); if (pc.call) pc.dropCall(); pc.UC.AR.taStage(id); }, id);
        const r = await C.play(a, { choose: (ch) => (ch.length > 1 ? (k + n) % ch.length : 0), right: () => true });
        if (!r.log.length) errs.push(id + ': stage ' + n + ' never played');
        for (let i = 0; i < 40; i++) { const g = await a.evaluate((id) => (window.__pc.UC.AR.ever.ta[id] || {}).n, id); if (g === (n === 1 ? 2 : 'done')) break; await C.play(a, {}); await a.waitForTimeout(600); } /* a loaded machine is slow to close a stage */
        const st = await a.evaluate((id) => window.__pc.UC.AR.ever.ta[id].n, id); if (st !== (n === 1 ? 2 : 'done')) errs.push(id + ': stage ' + n + ' did not move the arc on (' + st + ')'); }
      const tp = await a.evaluate((id) => { const pc = window.__pc, AR = pc.UC.AR, e = AR.ever; document.querySelectorAll('.tCard,.lorePop,.lootBox').forEach((x) => x.remove()); pc.closeModal(); e.lastSh = -9; AR.present('ta:' + id, true);
        const card = document.querySelector('.arcCard'), rows = card ? [...card.querySelectorAll('li')].map((x) => x.innerText) : [], log = e.log.find((x) => x.id === 'ta:' + id); pc.closeModal();
        const A = window.__TAM && window.__TAM.ARC_BY ? window.__TAM.ARC_BY[id] : null; return { card: !!card, title: card ? (card.querySelector('h2,b') || {}).innerText : '', rows, br: log && log.br, place: Object.keys(e.place).filter((p) => e.place[p] && e.place[p].sign).length, hk: Object.keys(e.hk || {}).filter((h) => !e.hk[h].p) }; }, id);
      const hooks = await a.evaluate(async (id) => { const M = await import('/academy/tales4.js'), A = M.ARC_BY[id], e = window.__pc.UC.AR.ever; return { h1: A.hook1, paid1: !!(e.hk[A.hook1] || {}).p, next: Object.keys(e.hk).filter((h) => !e.hk[h].p && h !== A.hook1) }; }, id);
      seen.push(id + ':' + tp.br); console.log(id, JSON.stringify({ card: tp.card, br: tp.br, rows: tp.rows.length, signs: tp.place, h1: hooks.h1, paid1: hooks.paid1, open: hooks.next.slice(-3) }));
      if (!tp.card) errs.push(id + ': no turning point card'); if (!tp.br) errs.push(id + ': the log has no branch'); if (new Set(tp.rows).size !== tp.rows.length) errs.push(id + ': two rows on the card say the same thing: ' + tp.rows.join(' | '));
      if (!hooks.paid1) errs.push(id + ': stage one\'s hook (' + hooks.h1 + ') was not paid by its own turning point');
      if (k < P.arcs.length && !hooks.next.length) errs.push(id + ': left no hook for the next arc'); }
    await a.close(); }
  console.log('played', seen.join(' '));
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();

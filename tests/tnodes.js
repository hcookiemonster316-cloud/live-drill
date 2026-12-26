// journey 98: chapters as node maps. Plays The Gray Sedan's chapters 1 to 3 with the leads taken in reverse order
// covers academy/journal.js (the field journal, lazy)
// (the last lead first), every added scene included, and checks: each chapter finishes, every scene that waits on
// another lead still plays (on the way to the next one), no scene plays twice, the tracker shows the leads as chips
// you can tap, the journal shows the node map, and a lead closing answers with the map card. node tests/tnodes.js
const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch(); const errs = []; const EARLY = !!process.env.EARLY; // EARLY=1: take only the leads a chapter needs, then its turn (item 2: two of three is enough)
  for (const d of (process.argv[2] ? process.argv.slice(2).map(Number) : [1])) { // one chapter per run fits CI's five minutes; node tests/tnodes.js 0 1 2 for all
    const c = await b.newContext({ ...devices['Pixel 7'] }); const a = await c.newPage(); a.on('pageerror', (e) => errs.push('ch' + (d + 1) + ': ' + e.message + ' @' + (e.stack || '').split('\n')[1]));
    await a.goto('http://localhost:8765/academy/?mock&skiptitle&seed=7&calm' + (process.env.TALE ? '&tale=' + process.env.TALE : '')); // TALE=fire node tests/tnodes.js 0 plays another story's chapter
    await a.evaluate((h) => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: h, unlocked: [0, 1, 2, 3, 4], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, ch: 'fa', tutDone: 1, story: [0, 1, 2, 3, 4].reduce((o, k) => (o[k] = k < h ? 99 : 0, o), {}), cards: { ch0: 1, ch1: 1, ch2: 1, ch3: 1, ch4: 1 }, cfg: { callCine: false } })), d);
    await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone'); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 20000 }); await a.waitForTimeout(2500);
    const clear = async () => { for (let i = 0; i < 4; i++) { await a.evaluate(() => { const bb = [...document.querySelectorAll('button')].find((x) => /back to patrol|keep patrolling/i.test(x.innerText) && x.offsetParent); if (bb) bb.click(); document.querySelectorAll('.tCard,.nodeCard').forEach((x) => x.click()); document.querySelectorAll('.lorePop').forEach((x) => x.remove()); const m = document.getElementById('modal'); if (!m.hidden && !/STORY ARC|Story arc/.test(m.innerText)) { const q = [...m.querySelectorAll('button')].pop(); q && q.click(); } }); await a.waitForTimeout(300); } };
    await clear(); await a.evaluate(() => { const pc = window.__pc; pc.S.track = 'main'; pc.S.cfg.trackMin = false; const lf = typeof pc.LF === 'function' ? pc.LF() : pc.LF; lf.gateStep = () => false; pc.CHAPTERS.forEach((ch) => ch.steps.forEach((s) => { delete s.quiz; })); });
    const goals = []; let chips = 0, svg = 0, cards = 0;
    for (let k = 0; k < 30; k++) {
      // in the lead phase, follow the last open lead that isn't the funnel
      const info = await a.evaluate(([d, early]) => { const pc = window.__pc, S = pc.S, ch = pc.CHAPTERS[d]; let A = pc.activeQ(); if (!A || A.side || A.q.d !== d) return null;
        if (A.node) { const ls = ch.nodes.leads, done = (S.nodes && S.nodes[d]) || [], open = ls.filter((j) => done.indexOf(j) < 0), f = ls[ls.length - 1] + 1; if (early && done.length >= (ch.nodes.need || 2)) { (S.nodePick = S.nodePick || {})[d] = f; A = pc.activeQ(); } else if (open.length) { (S.nodePick = S.nodePick || {})[d] = open[open.length - 1]; A = pc.activeQ(); } }
        return { goal: A.step.goal, pre: !!A.pre, node: !!A.node }; }, [d, EARLY]); if (!info) break;
      goals.push((info.pre ? '+ ' : '') + (info.node ? '[lead] ' : '') + info.goal);
      if (info.node) { await a.waitForTimeout(600); const t = await a.evaluate(() => { const q = document.getElementById('qTrack'); if (q) { q.dataset.k = ''; } return 0; }); await a.waitForTimeout(700); const nch = await a.evaluate(() => document.querySelectorAll('#qTrack .qtLeads a').length); if (nch && !chips) await a.screenshot({ path: 'tnodes_track.png' }); chips = Math.max(chips, nch); }
      await a.evaluate(() => { const pc = window.__pc; pc.playStep(pc.activeQ().step); });
      for (let s = 0; s < 140; s++) { if (!(await a.evaluate(() => window.__ncShot)) && await a.evaluate(() => !!document.querySelector('.nodeCard.in'))) { await a.evaluate(() => { window.__ncShot = 1; }); await a.screenshot({ path: 'tnodes_card.png' }); }
      const st = await a.evaluate(() => { if (document.querySelector('.nodeCard')) window.__nc = (window.__nc || 0) + 1; const tw = document.querySelector('.twist'); if (tw) { tw.click(); return 'go'; } const dl = document.getElementById('dlg'); if (!dl.hidden) { const q = [...dl.querySelectorAll('.dlgOpts [data-k]:not([disabled])')].find((x) => !/^\s*Leave/.test(x.innerText)); if (q) q.click(); else dl.click(); return 'go'; } return window.__pc.storyBusy ? 'busy' : 'done'; }); if (st === 'done') break; await a.waitForTimeout(400); }
      await a.waitForTimeout(900); cards = Math.max(cards, await a.evaluate(() => document.querySelectorAll('.nodeCard').length + (window.__nc ? 1 : 0)));
      if (k === 3 && d === 1) { await clear(); await a.evaluate(() => window.__pc.journal()); await a.waitForTimeout(500); svg = await a.evaluate(() => document.querySelectorAll('.jNodes svg .nmLead').length); if (svg) await a.screenshot({ path: 'tnodes_journal.png' }); }
      await clear();
    }
    const S = await a.evaluate((d) => { const pc = window.__pc; return { story: pc.S.story[d], len: pc.CHAPTERS[d].steps.length, nodes: (pc.S.nodes || {})[d] }; }, d);
    console.log((process.env.TALE || 'sedan') + ' chapter ' + (d + 1) + '\n  ' + goals.join('\n  ')); console.log('  story', S.story + '/' + S.len, 'leads in order', JSON.stringify(S.nodes), '| chips', chips, '| node cards', cards, d === 1 ? '| journal nodes ' + svg : '');
    if (S.story < S.len) errs.push('chapter ' + (d + 1) + ' did not finish');
    const dup = goals.filter((g, i) => goals.indexOf(g) !== i); if (dup.length) errs.push('chapter ' + (d + 1) + ' played twice: ' + dup.join(' / '));
    const ls = await a.evaluate(([d, early]) => { const n = window.__pc.CHAPTERS[d].nodes, r = n.leads.slice().reverse(); return early ? r.slice(0, n.need || 2) : r; }, [d, EARLY]); if (JSON.stringify(S.nodes) !== JSON.stringify(ls)) errs.push('chapter ' + (d + 1) + ' leads not walked in the order picked: ' + JSON.stringify(S.nodes));
    const pres = await a.evaluate((d) => { const ch = window.__pc.CHAPTERS[d], S = window.__pc.S, out = []; ch.steps.forEach((st) => (st.pre || []).forEach((p) => { if (!(p.onlyIf && !S.flags[p.onlyIf]) && !(p.skipIf && S.flags[p.skipIf])) out.push(p.goal); })); return out; }, d);
    const missed = pres.filter((g) => !goals.some((x) => x.indexOf(g) >= 0)); if (missed.length) errs.push('chapter ' + (d + 1) + ' never played: ' + missed.join(' / '));
    if (!chips) errs.push('chapter ' + (d + 1) + ': the tracker never showed lead chips'); if (!cards) errs.push('chapter ' + (d + 1) + ': no lead card');
    if (d === 1 && !svg) errs.push('the journal never drew the node map');
    await c.close();
  }
  console.log(errs.length ? errs : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0);
})();

// other units' calls develop over a shift (unitcalls.js): for each kind (pursuit, search, standoff, missing child) the
// call opens on the radio in the unit's and the dispatcher's words, moves through its beats with the map label following
// it, offers help only as a cue at the spot (nothing opens by itself), the help scene is in policy (the right choice is
// rewarded, a firearms question only where a gun is really in it), and the ending comes back on the air with the unit's
// thanks. Every pool has five or more ways to say it.
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 2.625, isMobile: true, hasTouch: true }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  const U = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=11';
  await a.goto(U); await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 99 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {});
  await a.waitForFunction(() => window.__pc && window.__pc.W && window.__pc.UC && window.__pc.ia && window.__pc.ia.CUES, null, { timeout: 40000 });
  // the pools: five or more each
  const pools = await a.evaluate(() => { const UC = window.__pc.UC, bad = []; const chk = (n, p) => { if (!p || p.length < 5) bad.push(n + ': ' + (p ? p.length : 0)); };
    for (const [k, K] of Object.entries(UC.KINDS)) K.beats.forEach((B, i) => ['u', 'd', 's', 'u2', 'good', 'bad'].forEach((f) => { if (B[f]) chk(k + '.' + i + '.' + f, B[f]); }));
    for (const [k, H] of Object.entries(UC.HELP)) { if (k === 'missing') continue; chk(k + '.ask', H.ask); H.opts.forEach((o, i) => chk(k + '.opt' + i, o.r)); }
    chk('kid', UC.KID); chk('kid good', UC.KIDR.good); chk('kid bad', UC.KIDR.bad); chk('thanks', UC.THANKS); chk('thanks poor', UC.THANKS_POOR); chk('found', UC.DFOUND); return bad; });
  if (pools.length) errs.push('pools under five: ' + pools.join(', '));
  const clearUI = () => a.evaluate(() => { const pc = window.__pc; pc.closeModal(); pc.dropCall(); pc.holdCalls(99999); document.querySelectorAll('.ackChip').forEach((c) => c.remove()); });
  const tx = [];
  for (const kind of (process.env.UCK || 'pursuit,search').split(',')) { /* tunitcalls2 runs the standoff and the missing child */ await clearUI();
    const st = await a.evaluate((k) => { const pc = window.__pc; pc.late.feed.length = 0; pc.UC.fast = 1; const ok = pc.UC.start(k); return { ok, kind: pc.UC.cur && pc.UC.cur.kind }; }, kind);
    if (!st.ok || st.kind !== kind) { errs.push(kind + ': did not start'); continue; }
    await a.waitForTimeout(400);
    let helpDone = false;
    for (let i = 0; i < 6; i++) { const s = await a.evaluate(() => { const pc = window.__pc, X = pc.UC.cur; const mk = pc.mapMarks2().find((m) => m.k === 'unit'); const cue = pc.ia.CUES.list.find((c) => c.id === 'unitcall'); return { i: X && X.i, done: X && X.done, mark: mk && mk.label, cue: cue && cue.label, modal: !document.getElementById('modal').hidden && (document.querySelector('#modal h2') || {}).textContent, dlg: !document.getElementById('dlg').hidden && document.getElementById('dlg').innerText.slice(0, 200), feed: pc.late.feed.slice(-4).map((f) => f[0] + ': ' + f[1]) }; });
      if (!s.i && s.i !== 0) break; tx.push(kind + ' beat ' + s.i + (s.done ? ' (end)' : '') + ' | map: ' + s.mark + (s.cue ? ' | cue: ' + s.cue : '')); s.feed.forEach((f) => tx.push('   ' + f));
      if (!s.mark) errs.push(kind + ' beat ' + s.i + ': not on the map'); if (/ASSIST/.test((s.dlg || '') + (s.modal || ''))) errs.push(kind + ' beat ' + s.i + ': something opened on its own: ' + (s.dlg || s.modal));
      if (s.cue && !helpDone) { helpDone = true; await a.click('text=Back to patrol').catch(() => {}); await a.evaluate(() => { const pc = window.__pc, c = pc.ia.CUES.list.find((x) => x.id === 'unitcall'); pc.P.x = c.x + 1.4; pc.P.y = c.y + .8; }); await a.waitForTimeout(1500); await a.click('text=Save for later').catch(() => {}); await a.click('text=Back to patrol').catch(() => {}); await a.waitForTimeout(600); await a.screenshot({ path: (process.env.SHOTS || '.') + '/unitcall_cue_' + kind + '.png' }); if (kind === 'search') await a.screenshot({ path: process.env.SHOTS ? process.env.SHOTS + '/unitcall_cue.png' : 'tunitcalls_cue.png' });
        const okT = await a.evaluate((k) => { document.getElementById('dlg').hidden = true; window.__pc.closeModal(); const pc = window.__pc, c = pc.ia.CUES.list.find((x) => x.id === 'unitcall'); pc.P.x = c.x + 1; pc.P.y = c.y + .5; pc.ia.CUES.act(c); return k === 'missing' ? 'Nobody\'s mad' : pc.UC.HELP[k].opts.find((o) => o.ok).t; }, kind);
        if (kind === 'missing') { await a.waitForSelector('.mlG.in .mlGrid', { timeout: 5000 }).catch(() => errs.push('missing: the search grid did not open at the cue')); const at = await a.evaluate(() => window.__pc.UC.cur && window.__pc.UC.cur.gat); await a.click('.mlGrid [data-q="' + at + '"]').catch(() => {}); await a.click('#mlRun').catch(() => {}); await a.waitForSelector('#mlGo', { timeout: 3000 }).catch(() => errs.push('missing: the grid did not find the child')); await a.click('#mlGo').catch(() => {}); } /* the search grid first (mechanics item 78) */
        let picked = false, q = false; await a.waitForTimeout(600); for (let k = 0; k < 24; k++) { const r = await a.evaluate((okT) => { const d = document.getElementById('dlg'); if (d.hidden) return 'closed'; const bs = [...d.querySelectorAll('.dlgOpts:not(.q) [data-k]:not([disabled])')]; const UC0 = window.__pc.UC, nat = UC0.cur && UC0.NAT[UC0.cur.kind], rp = nat && bs.find((x) => x.textContent.indexOf(nat === 'corner' ? 'I\'ll take a corner' : 'I\'ve got traffic') >= 0); if (rp) { rp.click(); return 'next'; } /* your role on the assist first (item 229): the one this kind naturally needs */ const bt = bs.find((x) => x.textContent.indexOf(okT) >= 0); if (bt) { bt.click(); return 'picked'; } const qb = d.querySelector('.dlgOpts.q [data-k]:not([disabled])'); if (qb) { qb.click(); return 'q'; } d.click(); return 'next'; }, okT);
          if (r === 'picked') { picked = true; if (kind === 'search') await a.screenshot({ path: process.env.SHOTS ? process.env.SHOTS + '/unitcall_help.png' : 'tunitcalls_help.png' }); } if (r === 'q') q = true; if (r === 'closed') break; await a.waitForTimeout(350); }
        const h = await a.evaluate(() => window.__pc.UC.cur && window.__pc.UC.cur.helped); tx.push('   [you helped: ' + (picked ? 'the right way' : 'no pick') + (q ? ', with a firearms question' : '') + ']');
        if (!picked || h !== 1) errs.push(kind + ': the right help was not taken or not counted'); if (kind === 'pursuit' && q) errs.push('a firearms question in the pursuit (no gun in it)'); await clearUI(); }
      if (s.done) break; await a.evaluate(() => window.__pc.UC.beat()); await a.waitForTimeout(400); }
    const end = await a.evaluate(() => window.__pc.late.feed.map((f) => f[1]).join(' | ')); if (!/Thanks|Appreciate|Owe you|right spot|showing up/.test(end)) errs.push(kind + ': no thanks on the air after you helped');
    await a.evaluate(() => { const pc = window.__pc; while (pc.UC.cur) pc.UC.beat(); }); }
  if (process.env.TX) require('fs').writeFileSync(process.env.TX, tx.join('\n') + '\n'); console.log(tx.slice(0, 30).join('\n'));
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();

// story and systems mechanics (mechb.js): the found firearm procedure (item 74) and neighbors as witnesses (item 112).
// The gun: steps tapped in order make it safe and evidence; a step out of order says what comes first and costs the
// score, never the call; a clean run pays RP, files the evidence and (for a stolen gun) a serial lead; the debrief gets
// its row. Neighbors: a regular at that kind of place speaks as much as their hearts allow.
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:8765/academy/?mock&skiptitle&calm&seed=7&gunproc');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 99 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {});
  await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 }); await a.waitForTimeout(1200);
  await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); if (pc.late && pc.late.unpause) pc.late.unpause(); });
  // 1) the stolen car's pistol: one slip, then every step in order
  await a.evaluate(async () => { const m = await import('./mechb.js'), F = await import('./patrolfam.js'), T = F.FAMILIES.flatMap((f) => f.truths).find((t) => t.gun && /stolen/.test(t.what));
    window.__c = { where: 'Oak Ave', title: 'Abandoned car' }; window.__xp0 = window.__pc.S.xp; window.__done = 0; window.__order = m.GUN_STEPS.map((s) => s[0]); m.MB.gun(window.__c, T, () => { window.__done = 1; }); });
  await a.waitForSelector('.gunG.in');
  const slip = await a.evaluate(() => { document.querySelector('[data-g="mag"]').click(); return document.querySelector('.ggOut').textContent; }); console.log('slip:', slip);
  if (!/^Not yet\. People first/.test(slip)) errs.push('a step out of order did not say what comes first: ' + slip);
  for (const k of await a.evaluate(() => window.__order)) { await a.click('[data-g="' + k + '"]'); await a.waitForTimeout(60); }
  await a.waitForSelector('.ggSealB'); if (await a.$('.ggStamp')) errs.push('the procedure finished before the bag was sealed'); await a.click('.ggSealB'); /* item 17: one tap seals the bag */
  await a.waitForSelector('.ggStamp'); await a.waitForTimeout(500); { const sl = await a.evaluate(() => [(document.querySelector('.ggSeal') || {}).textContent, JSON.stringify((window.__pc.S.evid || []).filter((e) => e.k === 'gun').pop() || {})]); console.log('seal', JSON.stringify(sl)); if (!/^SEALED \d{4} · 1-Alpha-12/.test(sl[0] || '') || !/sealed \d{4}/.test(JSON.stringify(sl[1] || ''))) errs.push('the seal does not carry the time and call sign into the report: ' + JSON.stringify(sl)); }
  if (process.env.SHOT) await a.screenshot({ path: process.env.SHOT });
  const g = await a.evaluate(() => ({ row: window.__c.gunRow, p: window.__c.gunProc, xp: window.__pc.S.xp - window.__xp0, ev: (window.__pc.S.evid || []).filter((e) => e.k === 'gun').length, stamp: document.querySelector('.ggStamp').textContent }));
  console.log('gun', JSON.stringify(g));
  if (!g.row || g.row[2] !== 8 || g.row[1] !== 'Found firearm') errs.push('one slip should score 8 of 10: ' + JSON.stringify(g.row));
  if (!g.ev) errs.push('the gun is not in the case file');
  await a.click('.ggLeave'); await a.waitForFunction(() => window.__done === 1, null, { timeout: 3000 }).catch(() => errs.push('the scene did not resume'));
  const xp = await a.evaluate(() => window.__pc.S.xp - window.__xp0); console.log('rp', xp); if (xp < 15) errs.push('processing the gun paid no RP');
  const lead = await a.waitForFunction(() => (window.__pc.S.olog || []).concat(window.__pc.S.cf && window.__pc.S.cf.olog || []).some((x) => /Serial trace/.test(JSON.stringify(x))) || /Serial trace/.test(JSON.stringify(window.__pc.S)), null, { timeout: 3000 }).then(() => true).catch(() => false);
  if (!lead) errs.push('the stolen gun\'s serial opened no lead');
  // the stolen gun goes to court: the defense reads the property report as the chain of custody (one slip: owned or denied)
  const ct = await a.evaluate(() => { const P = (window.__pc.S.court || {}).pend || [], p = P.filter((x) => x.gun).pop(); return p ? { slips: p.gun.slips, les: p.les } : null; });
  if (!ct || ct.slips !== 1) errs.push('the stolen gun filed no court case with its chain of custody: ' + JSON.stringify(ct));
  else { const gs = await a.evaluate(() => window.__pc.COURT.threads().map((t) => t.gauge).join(' ')); if (!/case<\/b>/.test(gs) || !/Evidence: one step out of order/.test(gs)) errs.push('the court date shows no case strength with the gun\'s weak spot: ' + gs.slice(0, 200)); /* item 79 */
    await a.evaluate(() => { const pc = window.__pc, p = pc.S.court.pend.filter((x) => x.gun).pop(); pc.COURT.testify(p); }); let seen = '';
    for (let i = 0; i < 160; i++) { const r = await a.evaluate(() => { const d = document.getElementById('dlg'); if (!d || d.hidden) return null; const t = d.innerText, b = d.querySelector('.dlgOpts [data-k]:not([disabled])'); if (b) { if (window.__curQ) { const c = Array.isArray(window.__curQ.c) ? window.__curQ.c[0] : window.__curQ.c; const r = [...d.querySelectorAll('.dlgOpts.q [data-k]')].find((x) => +x.dataset.k === c); (r || b).click(); const ok = document.getElementById('dlgOk'); if (ok) { ok.disabled = false; ok.click(); } } else b.click(); } else d.click(); return t; }); if (r == null) break; seen += r; await a.waitForTimeout(200); }
    if (!/out of order/.test(seen)) errs.push('court did not ask about the found gun\'s chain of custody'); await a.waitForTimeout(400); await a.evaluate(() => { try { window.__pc.closeModal(); } catch (e) {} document.querySelectorAll('.dbf,.debrief').forEach((x) => x.remove()); }); }
  // stepping away resumes the scene and scores what was done (the defense attorney may wait on the courthouse steps
  // first: click that talk until it closes, so the gun sheet gets the keys)
  for (let i = 0; i < 12; i++) { const open = await a.evaluate(() => { const d = document.getElementById('dlg'); if (d.hidden) return false; const o = d.querySelector('.dlgOpts [data-k]'); if (o) o.click(); else d.click(); return true; }); if (!open && i > 4) break; await a.waitForTimeout(250); }
  await a.evaluate(() => document.querySelectorAll('.gunG').forEach((x) => x.remove())); /* the first sheet can still be fading out on a slow machine: the new one must be the one under test */
  await a.evaluate(async () => { const m = await import('./mechb.js'), F = await import('./patrolfam.js'), T = F.FAMILIES.flatMap((f) => f.truths).find((t) => t.gun && /guard/.test(t.what)); window.__c2 = { where: 'the park' }; window.__done2 = 0; m.MB.gun(window.__c2, T, () => { window.__done2 = 1; }); });
  await a.waitForSelector('.gunG.in'); await a.click('[data-g="clear"]'); await a.waitForSelector('.gunG .ggDone span'); /* the step has landed before the key */ await a.keyboard.press('Escape'); if (!await a.waitForFunction(() => window.__done2 && !document.querySelector('.gunG'), null, { timeout: 4000 }).catch(() => null)) { /* a key handler left by an earlier step of this long test (the arrest's cuff game) can take Escape first under load; step away by the button instead and say so */ console.log('Escape did not reach the gun sheet; overlays:', await a.evaluate(() => [...document.querySelectorAll('body > div')].filter((x) => x.offsetParent && getComputedStyle(x).position === 'fixed').map((x) => x.className).join(','))); await a.evaluate(() => { const b = document.querySelector('.gunG .ggLeave'); if (b) b.click(); }); await a.waitForFunction(() => window.__done2 && !document.querySelector('.gunG'), null, { timeout: 4000 }).catch(() => {}); }
  const away = await a.evaluate(() => ({ d: window.__done2, row: window.__c2.gunRow, open: !!document.querySelector('.gunG') })); console.log('away', JSON.stringify(away));
  if (!away.d || away.open || !away.row || !/stepped away/.test(away.row[4])) errs.push('stepping away did not resume the scene: ' + JSON.stringify(away));
  // 2) neighbors: Dot at the diner, by hearts
  const nb = await a.evaluate(async () => { const m = await import('./mechb.js'), S = window.__pc.S, dot = window.__pc.NPCS.find((n) => n.home === 'diner' && n.d === window.__pc.W.did); if (!dot) return { none: 1 };
    window.__pc.NPCS.filter((n) => n.home === 'diner').forEach((n) => { S.npc[n.id] = 0; }); const run = (h) => { S.npc[dot.id] = h; return m.MB.neighbor({ kind: 'diner', where: 'the Night Owl' }, { fix: 'navy hoodie' }); };
    const lo = run(1), mid = run(3), hi = run(5); const fx = hi.find((l) => l[0] === 'fx'); const x0 = S.xp; if (fx) fx[1](); return { id: dot.id, lo: lo.length, lo0: lo[0][0], mid: mid.map((l) => l[1]), hi: hi.length, paid: S.xp - x0, ev: (S.evid || []).some((e) => e.k === 'witness') }; });
  console.log('neighbor', JSON.stringify(nb));
  if (nb.none) errs.push('no regular at the diner'); else {
    if (nb.lo !== 1 || nb.lo0 !== 'narr') errs.push('a neighbor at one heart said something');
    if (!nb.mid.some((t) => /Navy hoodie/.test(t))) errs.push('a neighbor at three hearts did not give the detail');
    if (nb.hi < 4 || nb.paid < 8 || !nb.ev) errs.push('a neighbor at five hearts gave no lead'); }
  const none = await a.evaluate(async () => { const m = await import('./mechb.js'); return m.MB.neighbor({ kind: 'nowhere-at-all' }, { fix: 'x' }); }); if (none) errs.push('a neighbor came from a place nobody lives');
  // 3) partner strengths (item 251): trust turns them on; Park's notes land in the debrief and the case file
  const ps = await a.evaluate(async () => { const m = await import('./mechb.js'), S = window.__pc.S; S.pmem = S.pmem || {}; const was = S.vpart;
    S.vpart = 'walsh'; S.pmem.walsh = { t: 60, log: [] }; const w0 = m.MB.ps('walsh'); S.pmem.walsh.t = 75; const w1 = m.MB.ps('walsh');
    S.vpart = 'park'; S.pmem.park = { t: 90, log: [] }; const p2 = m.MB.ps('park'), c = { where: 'Bay St' }; m.MB.sceneNotes(c, 'a wallet with rent money in it', true); m.MB.sceneNotes(c, 'again', true);
    const other = m.MB.ps('castillo'); S.vpart = was; return { w0, w1, p2, rows: (c.mbRows || []).length, row: (c.mbRows || [])[0], other }; });
  console.log('partners', JSON.stringify(ps));
  if (ps.w0 !== 0 || ps.w1 !== 1 || ps.p2 !== 2) errs.push('partner strength does not follow trust: ' + JSON.stringify(ps));
  if (ps.rows !== 1 || !/Bay St/.test(ps.row[4])) errs.push('Park\'s notes missing or written twice'); if (ps.other) errs.push('a partner not riding with you helped');
  // 4) a review on its due day pays more than a late one (item 302)
  const rv = await a.evaluate(async () => { const Lm = await import('./learn.js'), S = window.__pc.S, now = Date.now(); S.fdue = S.fdue || {}; S.frev = S.frev || {}; S.fdue.F900 = now - 1000; S.frev.F900 = 1; S.fdue.F901 = now - 3 * 864e5; S.frev.F901 = 1;
    const x0 = S.xp; Lm.record(S, { id: 'q900', fid: 'F900', les: 0 }, true); Lm.record(S, { id: 'q901', fid: 'F901', les: 0 }, true); await new Promise((r) => setTimeout(r, 2600)); return { paid: S.xp - x0, on: (S.stat || {}).rvOnDay, late: (S.stat || {}).rvLate }; });
  console.log('review', JSON.stringify(rv)); if (rv.on !== 1 || rv.late !== 1 || rv.paid < 20) errs.push('due-day review bonus wrong: ' + JSON.stringify(rv));
  // 5) quote the book (item 305): the exact rule beside versions one word off, all about the same length
  const qt = await a.evaluate(async () => { const m = await import('./mechb.js'), ids = ['F40', 'F41', 'F42', 'F43', 'F44', 'F45', 'F46', 'F47', 'F48', 'F51', 'F52', 'F53'], got = [];
    ids.forEach((id) => { const q = window.__pc.factQ(id), r = m.MB.quote(q); if (r) got.push({ id, fact: q.fact, opts: r.opts }); }); return got; });
  console.log('quotes', qt.length, qt[0] && JSON.stringify(qt[0].opts.map((o) => [o.v, o.t.slice(0, 60)])));
  if (!qt.length) errs.push('no court law fact can be quoted');
  qt.forEach((r) => { const ex = r.opts.filter((o) => o.v === 2); if (ex.length !== 1 || ex[0].t.replace(/[".]/g, '') !== r.fact.replace(/[".]/g, '')) errs.push(r.id + ': the exact quote is not the fact'); const L = r.opts.map((o) => o.t.length); if (Math.max(...L) - Math.min(...L) > Math.max(...L) * .35) errs.push(r.id + ': quote options differ in length'); if (new Set(r.opts.map((o) => o.t)).size !== r.opts.length) errs.push(r.id + ': two quote options are the same'); });
  // 6) the call mix follows the city (173) and a prevention survey pushes the front back (172, 175)
  const tn = await a.evaluate(async () => { const m = await import('./mechb.js'), S = window.__pc.S, d = window.__pc.W.did; S.trust = S.trust || {}; const t0 = S.trust[d]; S.trust[d] = 90; const hi = m.MB.tone(); S.trust[d] = 10; const lo = m.MB.tone(); S.trust[d] = 50; const mid = m.MB.tone(); S.trust[d] = t0; return { hi, lo, mid }; });
  console.log('tone', JSON.stringify(tn)); if (!(tn.hi > .5 && tn.lo < -.5 && tn.mid === 0)) errs.push('the city tone does not follow trust: ' + JSON.stringify(tn));
  // the survey never opens over a conversation (time and place): finish whatever is talking first (court leaves the defense attorney on the steps)
  for (let i = 0, quiet = 0; i < 200 && quiet < 6; i++) { const up = await a.evaluate(() => { const d = document.getElementById('dlg'); if (!d || d.hidden) return false; const b = d.querySelector('.dlgOpts [data-k]:not([disabled])'); if (b) b.click(); else d.click(); return true; }); quiet = up ? 0 : quiet + 1; await a.waitForTimeout(250); }
  await a.evaluate(() => { try { window.__pc.closeModal(); } catch (e) {} });
  await a.evaluate(async () => { const m = await import('./mechb.js'), S = window.__pc.S, d = window.__pc.W.did; S.fronts = S.fronts || {}; window.__pc.UC.FR.tick(); const c = S.fronts[d]; if (c) c.n = 3; window.__fr0 = c ? c.n : null; window.__pc.dialogue([['narr', 'A conversation is still on screen.'], ['narr', 'Then it ends.']], () => {}); await new Promise((r) => setTimeout(r, 300)); m.MB.survey(d); });
  await a.waitForTimeout(700); if (await a.evaluate(() => !!document.querySelector('.svG'))) errs.push('the survey opened over a conversation');
  for (let i = 0; i < 80 && await a.evaluate(() => !document.getElementById('dlg').hidden); i++) { await a.evaluate(() => document.getElementById('dlg').click()); await a.waitForTimeout(250); } /* under load the lines type slower: click until the talk is closed, not a fixed 20 times */
  await a.waitForFunction(() => { if (document.querySelector('.svG.in [data-sv]')) return true; { const g = document.querySelector('.gunG.in:not(.svG) .ggLeave'); if (g) g.click(); } /* a found gun's sheet from a later call (forced by &gunproc) waits to be finished, like any sheet */ window.__svT = (window.__svT || 0) + 1; if (window.__svT % 15 === 0) import('./mechb.js').then((m) => m.MB.survey(window.__pc.W.did)); /* asked again, as a player would tap the board again */ const d = document.getElementById('dlg'); if (d && !d.hidden) { const b = d.querySelector('.dlgOpts [data-k]:not([disabled])'); if (b) b.click(); else d.click(); } return false; }, null, { timeout: 60000, polling: 400 }).catch(async (e) => { console.log('DBG', await a.evaluate(() => { const d = document.getElementById('dlg'), S = window.__pc.S, m = document.getElementById('modal'); return JSON.stringify({ dlg: d.hidden ? 'hidden' : d.innerText.slice(0, 160), sv: S.survey, sh: window.__pc.MEM.shiftNo, did: window.__pc.W.did, gun: [...document.querySelectorAll('.gunG')].map((x) => x.className + ':' + x.innerText.slice(0, 60)), modal: !m.hidden && m.innerText.slice(0, 100) }); })); throw e; }); /* the sheet waits for every conversation to close (time and place); anything that talks meanwhile (a beat, a hook, a regular) is clicked through, the way a player would */ const bad = await a.evaluate(async () => { const m = await import('./mechb.js'), yes = new Set(m.SPOTS.filter((x) => x[2]).map((x) => x[0])); document.querySelectorAll('.svG [data-sv]').forEach((b) => { if (yes.has(b.dataset.sv)) b.click(); }); return [...document.querySelectorAll('.svG [data-sv]')].length; });
  if (process.env.SHOT) { await a.evaluate(() => { const r = [...document.querySelectorAll('button')].find((b) => /^\W*resume\W*$/i.test(b.innerText) && b.offsetParent); if (r) r.click(); }); await a.waitForTimeout(400); await a.screenshot({ path: process.env.SHOT.replace('.png', '_survey.png') }); } /* a clean shot: nothing else up behind the sheet */
  await a.click('.svG .svGo'); await a.waitForTimeout(300);
  const sv = await a.evaluate(() => { const S = window.__pc.S, d = window.__pc.W.did; return { n: (S.fronts[d] || {}).n, was: window.__fr0, prev: (S.prevent || {})[d] != null, stamp: !!document.querySelector('.svG .ggStamp'), fix: (S.svFix || []).length }; });
  console.log('survey', bad, JSON.stringify(sv)); if (!sv.stamp || !sv.prev || !sv.fix) errs.push('a good survey did not order fixes: ' + JSON.stringify(sv)); if (sv.was != null && sv.n !== sv.was - 1) errs.push('the survey did not push the front back');
  await a.click('.svG .ggLeave'); await a.waitForTimeout(300);
  // 7) the judgment simulator (276): the lawful, proportionate choice at each moment scores; the rule is quoted
  await a.evaluate(async () => { const m = await import('./mechb.js'); m.MB.judge('car'); }); await a.waitForSelector('.judgeG.in [data-j]', { timeout: 8000 });
  for (let i = 0; i < 2; i++) { await a.evaluate(async () => { const J = await import('./judge.js'), sim = J.SIMS.find((x) => x.id === 'car'), h = document.querySelector('.judgeG h3').textContent, b = sim.beats.find((x) => x[0] === h); const best = b[1].find((o) => o[1] === 2)[0]; [...document.querySelectorAll('.judgeG [data-j]')].find((x) => x.textContent === best).click(); });
    await a.waitForFunction((i) => i ? !!document.querySelector('.judgeG .ggStamp') : !!document.querySelector('.judgeG .qBody:not([data-lock]) [data-j]') && /runs between/.test(document.querySelector('.judgeG h3').textContent), i, { timeout: 8000 }).catch(() => {}); }
  if (process.env.SHOT) await a.screenshot({ path: process.env.SHOT.replace('.png', '_judge.png') });
  const jd = await a.evaluate(() => ({ st: (document.querySelector('.judgeG .ggStamp') || {}).textContent, best: ((window.__pc.S.jsim || {}).best || {}).car, cite: /deadly force/i.test(document.querySelector('.judgeG').innerText) }));
  console.log('judge', JSON.stringify(jd)); if (jd.st !== '4 OF 4' || jd.best !== 4 || !jd.cite) errs.push('the judgment sim did not score or quote: ' + JSON.stringify(jd));
  await a.click('.judgeG .ggLeave');
  const ht = await a.evaluate(async () => { const m = await import('./howto.js'), all = m.HOWTO.flatMap(([, l]) => l); return ['gunproc', 'nbwit', 'recon', 'pstrength', 'dueday', 'quote', 'mixcity', 'survey', 'judge'].filter((k) => !all.some((e) => e[0] === k) || !m.MECHANICS[k]); });
  if (ht.length) errs.push('How to Play is missing ' + ht.join(', '));
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();

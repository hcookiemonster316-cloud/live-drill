// patrol jobs, de-escalations and pursuits as scenes on the shared conversation state (callops.js, callplay.js ops and
// pursuit, deesc.js; owner's call 2026-12-20: every conversation tells a story that makes sense). Each job and variant,
// each de-escalation and each pursuit ending plays with a seed and fails on: a repeated line, a line that contradicts
// the state, a known-information leak, a reply that doesn't follow its prompt, no closing statement from the people in
// the scene, more than three questions, or a scene that doesn't play at all. Split from tdialog.js (its time limit).
const { chromium } = require('playwright'); const C = require('./_calls.js');
(async () => { const errs = []; const { installCallPlay, sceneFits } = await import('../academy/callplay.js'); const SC = installCallPlay({ S: {}, TS: {} }).SCENES;
  const b = await chromium.launch(); const a = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage(); a.on('pageerror', (e) => errs.push('page: ' + e.message));
  await C.boot(a, { home: 3, unlocked: [0, 1, 2, 3, 4], shift: 'night', story: { 0: 99, 1: 99, 2: 99, 3: 99, 4: 99 } }, '&seed=11&calm');
  const tsLog = () => a.evaluate(() => { const l = (globalThis.__tsLog || []).slice(); (globalThis.__tsLog || []).length = 0; return l.filter((v) => !(v.conv === 'amb:radio' && v.k === 'repeat')); }); /* the test dispatches dozens of calls to find one: the radio repeats itself on purpose here */
  await tsLog();
  // patrol jobs as scenes (callops.js): each job and variant plays on the state; the people's lines read their sheet,
  // the last word is a closing statement from someone in the scene, and the fact is kept for the car afterwards
  const { OPSCENE } = await import('../academy/callops.js'); let jobs = 0;
  for (const op of Object.keys(OPSCENE)) for (const vid of Object.keys(OPSCENE[op])) { const seed = 7 + jobs, tag = op + ':' + vid;
    const ok = await a.evaluate(([op, vid, seed]) => { const pc = window.__pc; pc.seed(seed); pc.dispatchCall(); let c = pc.curCall; if (c) pc.dropCall(); else { const l = pc.W.lots.find((x) => x.door && x.name); if (!l) return false; c = { x: l.door[0] + .5, y: l.door[1] + .5, where: l.name, kind: l.kind || 'any', les: pc.W.D.lessons[0], t0: pc.clock, accepted: true, prio: 3 }; } globalThis.__cpLast = null;
      Object.assign(c, { ops: op, opsV: vid, title: op, rep: null, cons: null, pursuit: null, deesc: null }); pc.ringOpen(c); const b = document.querySelector('#ring [data-r=contact]') || document.querySelector('#ring [data-r]'); if (b) b.click(); return true; }, [op, vid, seed]);
    if (!ok) { errs.push(tag + ': no call to dress'); continue; }
    const r = await C.play(a, { choose: (t) => (seed + t.length) % t.length, right: () => true }); jobs++;
    const cp = await a.evaluate(() => globalThis.__cpLast); if (!cp || cp.scene !== 'ops:' + op) { errs.push(tag + ': the job did not play as a scene'); await C.clear(a); continue; }
    if (r.log.some((l) => l.stuck)) errs.push(tag + ': stuck: ' + r.log.find((l) => l.stuck).stuck.slice(0, 120));
    const qn = cp.lines.filter((l) => l[0] === 'q').length; if (qn > 3) errs.push(tag + ': ' + qn + ' questions');
    const said = r.log.filter((l) => l.text && !l.q && l.who !== 'From class' && !/^(Your call|From class)$/.test(l.sub || '')).map((l) => l.who + '|' + l.text), dup = said.filter((x, i) => said.indexOf(x) !== i && x.length > 30);
    if (dup.length) errs.push(tag + ': repeated line: ' + dup[0].slice(0, 100));
    const names = Object.values(OPSCENE[op][vid].cast).map((w) => w.name).filter(Boolean), spoke = r.log.filter((l) => l.text && l.who && l.who !== 'narr' && !/Castillo|Walsh|Park|Dispatch|Velvet/i.test(l.who));
    if (!spoke.length) errs.push(tag + ': nobody in the scene spoke'); else if (names.length && OPSCENE[op][vid].close.who !== 'main' && !spoke.some((l) => names.some((n) => l.who.indexOf(n) >= 0))) errs.push(tag + ': the closing statement is not from the person on the sheet');
    for (const v of await tsLog()) errs.push(tag + ': ' + v.k + ': ' + v.t + (v.need ? ' (needs ' + v.need + ')' : v.is ? ' (is ' + v.is + ')' : ''));
    for (let leg = 0; leg < 2; leg++) { /* an arrest rides on to the jail: the transport plays next, then its own debrief */
    if (leg) { const tr = await a.waitForFunction(() => !document.getElementById('dlg').hidden, null, { timeout: 2500 }).then(() => true).catch(() => false); if (!tr) break; await C.play(a, { choose: () => 0, right: () => true }); }
    await a.waitForFunction(() => !document.getElementById('modal').hidden && document.getElementById('mDone'), null, { timeout: 6000 }).catch(() => {});
    for (let w = 0; w < 8; w++) { const more = await a.evaluate(() => { const b = document.getElementById('mClose') || document.getElementById('mDone') || [...document.querySelectorAll('#modal button')].find((x) => /done|continue|back|service/i.test(x.innerText)); if (b && b.getClientRects().length) { b.click(); return true; } return !document.getElementById('modal').hidden; }); if (!more) break; await a.waitForTimeout(400); } /* the debrief closes, so the next job can start */ }
    await C.clear(a);
  }
  console.log('patrol jobs played', jobs);
  // de-escalation on the state (deesc.js, callops.js DESHEET): no line twice in one talk, the first story is the
  // sheet's lie when you ask what happened, and the end card carries their closing statement
  const { DESHEET, PURSHEET } = await import('../academy/callops.js'); let des = 0;
  for (const id of Object.keys(DESHEET)) { const seed = 31 + des;
    await a.evaluate(([id, seed]) => { window.__pc.seed(seed); window.__pc.DE.start({ deesc: id, where: 'Harbor View Apartments' }, () => {}); }, [id, seed]);
    const lines = []; let fin = false;
    for (let k = 0; k < 24 && !fin; k++) { await a.waitForTimeout(250);
      const st = await a.evaluate((k) => { if (document.querySelector('.deClose') || document.getElementById('mClose') && !document.getElementById('modal').hidden) return { fin: 1, close: (document.querySelector('.deClose') || {}).innerText || '' };
        const ln = document.querySelector('#deLive .deLine'), bs = [...document.querySelectorAll('.deOpts [data-k]')]; if (!bs.length) return { line: ln ? ln.innerText : '' }; const bad = /calm down|Order them|humor|Move in closer/; const good = bs.filter((b) => !bad.test(b.innerText)); (good[k % Math.max(1, good.length)] || bs[0]).click(); return { line: ln ? ln.innerText : '' }; }, k);
      if (st.fin) { fin = true; if (!st.close) errs.push('deesc/' + id + ': the end has no closing statement'); } else if (st.line && lines[lines.length - 1] !== st.line) lines.push(st.line); }
    if (!fin) errs.push('deesc/' + id + ': did not finish in 24 turns');
    const dup = lines.filter((x, i) => lines.indexOf(x) !== i && x.length > 30); if (dup.length) errs.push('deesc/' + id + ': repeated line: ' + dup[0].slice(0, 100));
    for (const v of await tsLog()) errs.push('deesc/' + id + ': ' + v.k + ': ' + v.t);
    await a.evaluate(() => { const b = document.getElementById('mClose'); if (b) b.click(); }); await C.clear(a); des++; }
  console.log('de-escalations played', des);
  // the pursuit's driver as a scene (callplay.js pursuit): the lie first, custody decides where the truth comes from,
  // the last word theirs; every why, every way it ended
  let purs = 0;
  for (const why of Object.keys(PURSHEET)) for (const how of ['term', 'stopped']) { const seed = 41 + purs;
    await a.evaluate(([why, how, seed]) => { const pc = window.__pc; pc.seed(seed); const S0 = pc.CPL.pursuit(why, how, false); pc.dialogue(S0.lines, () => {}, { ts: S0.st, kicker: 'PURSUIT · ARREST' }); }, [why, how, seed]);
    const r = await C.play(a, { choose: (t) => (seed + t.length) % t.length }); purs++; const tag = 'pursuit/' + why + '/' + how;
    const spoke = r.log.filter((l) => l.text && l.who === PURSHEET[why].name); if (spoke.length < 2) errs.push(tag + ': the driver spoke ' + spoke.length + ' times');
    if (r.log.some((l) => l.stuck)) errs.push(tag + ': stuck');
    for (const v of await tsLog()) errs.push(tag + ': ' + v.k + ': ' + v.t + (v.want != null ? ' (answers ' + v.want + ', after ' + v.got + ')' : ''));
    await C.clear(a); }
  console.log('pursuits played', purs);
  await b.close(); if (errs.length) { console.log([...new Set(errs)].join('\n')); process.exit(1); } console.log('no errors');
})();

// Turning points that branch (STORYARCS.md sections 6 and 9; owner's calls 2026-12-25): the Gray Sedan's turning point
// played down two branches from the same save (only the rail-yard choice and Rosa's warning differ) leaves two
// different cities: a different sign at a different place, a different faction state, a different fate for Danny, a
// different Gazette front page and a different person who remembers. Then one front breaks and another loses its
// ground: their signs go up on the street and the full map, the factions' states change, a broken front moves every
// other shift, a lost one starts at one, and a break waits on the district's facts.
const { chromium } = require('playwright');
const PORT = process.env.PORT || 8765, ROOT = process.env.ROOT_PATH || '';
(async () => { const b = await chromium.launch(); const errs = [];
  // the stakeout (stakeout.js) without a browser: patient through all three beats and the question right pays double;
  // an early move or the move outside policy ends it there
  { const ST = await import(require('url').pathToFileURL(require('path').resolve(__dirname, '../academy/stakeout.js')).href);
    const play = (pick, right) => new Promise((res) => { const seen = []; const H = { gunQ: () => ({ q: 'x' }), dialogue: (lines, cb) => { const c = lines.find((l) => l[0] === 'choice'); if (c) { const o = pick(c[1], seen.length); seen.push(o.t); if (o.fx) o.fx(); } cb({ right }); } }; ST.runStakeout(H, 2, 'kittredge', 'Hook, Line & Sinker', (r) => res([r, seen])); });
    const W = ST.WATCH.kittredge, patient = (os, i) => os.find((o) => o.t === W.beats[i][1]);
    const [full, s1] = await play(patient, 1); if (!(full.watched === 3 && full.right && !full.burned)) errs.push('stakeout: patient and right did not pay in full ' + JSON.stringify(full));
    const [early, s2] = await play((os, i) => (i === 1 ? os.find((o) => o.t === W.beats[1][2]) : patient(os, i)), 1); if (!early.burned || s2.length !== 2) errs.push('stakeout: an early move did not end the watch ' + JSON.stringify(early) + s2.length);
    const [bad] = await play((os, i) => os.find((o) => o.t === W.tempt[1]) || patient(os, i), 1); if (!bad.tempted || bad.right) errs.push('stakeout: the move outside policy paid ' + JSON.stringify(bad));
    for (const k in ST.WATCH) ST.WATCH[k].beats.forEach((b) => { if (b[1].length > 70 || b[2].length > 70) errs.push('stakeout: a long choice in ' + k); }); }
  async function play(flags, label) { const a = await (await b.newContext({ viewport: { width: 1280, height: 760 } })).newPage(); a.on('pageerror', (e) => errs.push(label + ': ' + e.message));
    await a.goto('http://localhost:' + PORT + '/' + ROOT + 'academy/?mock&skiptitle&seed=3&calm');
    await a.evaluate((fl) => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 1, unlocked: [0, 1, 2, 3, 4], shift: 'day', unit: 'patrol', xp: 9000, calls: 40, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, tutDone: 1, tale: 'sedan', story: { 0: 6, 1: 5, 2: 5, 3: 4, 4: 8 }, flags: fl })), flags);
    await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {});
    await a.waitForFunction(() => window.__pc && window.__pc.W && window.__pc.UC && window.__pc.UC.AR, null, { timeout: 30000 });
    await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); pc.late.unpause(); if (pc.VAR) pc.VAR.wantPair = () => false; pc.S.graduated = Date.now(); });
    // it queues itself once the story is done and you've graduated, then plays on a quiet street
    let shown = false; for (let i = 0; i < 120 && !shown; i++) { await a.waitForTimeout(1000); shown = await a.evaluate(() => { if (document.querySelector('.arcCard')) return true; const pc = window.__pc; document.querySelectorAll('.tCard,.lorePop,.lootBox').forEach((x) => x.remove()); if (!document.getElementById('modal').hidden) pc.closeModal(); return false; }); } /* roll call and loot cards put away, so the street goes quiet */
    if (!shown) { errs.push(label + ': the turning point never played'); return { a, r: { place: [], signs: [], flags: [], mk: [], card: '' } }; }
    const r = await a.evaluate(() => { const pc = window.__pc, S = pc.S, e = S.ever, log = e.log.find((x) => x.id === 'sedan3') || {};
      const mk = []; pc.UC.AR.marks((k, x, y, t) => mk.push([k, t]));
      return { br: log.br, place: Object.keys(e.place).sort(), signs: Object.keys(e.place).map((k) => e.place[k].sign + ' ' + e.place[k].sub).sort(), fac: (e.fac.backrow || {}).st, danny: e.who.danny, gz: e.gz && e.gz.dek, flags: Object.keys(S.flags).filter((k) => /^arc/.test(k)).sort(), card: document.querySelector('.arcCard').innerText, mk };
    });
    await a.screenshot({ path: '/tmp/tarcs-' + label + '.png' }).catch(() => {});
    return { a, r }; }
  const A = await play({ dannyHome: 1, reportedThreat: 1, paidDelgado: 1, n2marina: 1 }, 'A');
  const C = await play({ dannyHard: 1, shrugThreat: 1 }, 'C');
  console.log('A', JSON.stringify(A.r.signs), A.r.fac, A.r.danny); console.log('C', JSON.stringify(C.r.signs), C.r.fac, C.r.danny);
  if (A.r.br !== 'A' || C.r.br !== 'C') errs.push('branches not recorded: ' + A.r.br + ' / ' + C.r.br);
  if (JSON.stringify(A.r.signs) === JSON.stringify(C.r.signs)) errs.push('both branches put up the same signs');
  if (A.r.signs.indexOf('ROSA & DANNY OPEN LATE') < 0 || C.r.signs.indexOf("ROSA'S CLOSES AT 6") < 0) errs.push('the branch signs are wrong: ' + A.r.signs + ' / ' + C.r.signs);
  if (A.r.fac !== 'split' || C.r.fac !== 'holding') errs.push('faction states: ' + A.r.fac + ' / ' + C.r.fac);
  if (A.r.danny !== 'home' || C.r.danny !== 'county') errs.push('Danny\'s fate: ' + A.r.danny + ' / ' + C.r.danny);
  if (A.r.gz === C.r.gz) errs.push('the same Gazette front page on both branches');
  if (A.r.flags.indexOf('arcDannyEarl') < 0 || C.r.flags.indexOf('arcRosaEarly') < 0) errs.push('the people who remember got no flag: ' + A.r.flags + ' / ' + C.r.flags);
  if (!A.r.mk.some((m) => m[0] === 'forever')) errs.push('no gold mark on the full map');
  if (/picture in her window/.test(C.r.card) || !/closes at six/.test(C.r.card)) errs.push('branch C card tells the wrong story');
  // the street: the branch's own sign is in the sign list the street draws, and the Gazette leads with it
  const st = await A.a.evaluate(async () => { const M = await import('/academy/act2.js'); const pc = window.__pc; pc.closeModal(); pc.LV.gazette(); const gz = (document.querySelector('.gzLead h2') || {}).textContent; pc.closeModal(); return { signs: M.MARKS.filter((m) => m.ever).map((m) => m.text + ' ' + m.sub), gz }; });
  if (!st.signs.some((s) => /ROSA & DANNY/.test(s))) errs.push('Rosa\'s sign is not on the street: ' + st.signs);
  if (!/Gray Sedan/.test(st.gz || '')) errs.push('the Gazette does not lead with it: ' + st.gz);
  // the fronts: no break without the district's facts; then a break with them; a loss after two dooms
  const fr = await A.a.evaluate(async () => { const pc = window.__pc, AR = pc.UC.AR, S = pc.S, L = await import('/academy/learn.js'), D = (await import('/academy/data.js')).DISTRICTS;
    S.ever.lastSh = -9; for (let i = 0; i < 4; i++) AR.onFront(0, -1); const before = S.ever.q.slice();
    S.facts = S.facts || {}; L.factList(D[0].lessons).forEach((f) => { S.facts[f.id] = 1; }); AR.onFront(0, -1); const queued = S.ever.q.slice();
    AR.onFront(3, 'doom'); AR.onFront(3, 'doom'); const lostQ = S.ever.q.slice();
    AR.present('front0brk', true); pc.closeModal(); AR.present('front3lost', true); pc.closeModal();
    const e = S.ever; return { before, queued, lostQ, f0: e.fac.linings, f3: e.fac.spool, p0: AR.paceOk(0, 3), p0b: AR.paceOk(0, 4), s3: AR.startAt(3), place: Object.keys(e.place), board: AR.html().length, gzd: e.gz.h };
  });
  console.log('fronts', JSON.stringify(fr));
  if (fr.before.indexOf('front0brk') >= 0) errs.push('a front broke without the district\'s facts');
  if (fr.queued.indexOf('front0brk') < 0) errs.push('the front did not break with the facts known');
  if (fr.lostQ.indexOf('front3lost') < 0) errs.push('two dooms did not lose the ground');
  if (!fr.f0 || fr.f0.st !== 'broken' || !fr.f3 || fr.f3.st !== 'risen') errs.push('front factions: ' + JSON.stringify([fr.f0, fr.f3]));
  if (fr.p0 || !fr.p0b) errs.push('a broken front still moves every shift');
  if (fr.s3 !== 1) errs.push('a risen front does not start at one');
  if (fr.place.indexOf('0:Downtown Urgent Care') < 0 || fr.place.indexOf('3:Eastline Rail Yard') < 0) errs.push('front signs missing');
  if (!fr.board) errs.push('no faction board in the case file');
  await b.close();
  if (errs.length) { console.log('FAIL\n' + errs.join('\n')); process.exit(1); } console.log('no errors'); })();

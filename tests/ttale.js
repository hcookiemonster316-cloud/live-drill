// the four main stories (tale.js, owner's call 2026-11-28). Without a browser, for every story other than The Gray
// Sedan: five chapters in district order, every speaker exists, every place is a real place in that chapter's
// district, every chapter asks questions, every choice flag is read later (or by the ending), Castillo keeps her voice,
// the rival's meetings and letter are whole, and the case file's proofs are words the story actually says.
// In the browser: ?tale=fire loads that story, its rival, its case file, and the side cases carry its clue, not the gray sedan;
// then two of its scenes play through to the end.
const { chromium } = require('playwright');
(async () => {
  const B = require('url').pathToFileURL(require('path').resolve(__dirname, '../academy')).href + '/', errs = [];
  const st = await import(B + 'story.js'), w = await import(B + 'world.js'), dt = await import(B + 'data.js'), dc = await import(B + 'districts.js'), tl = await import(B + 'tale.js');
  const places = [0, 1, 2, 3, 4].map((d) => w.buildDistrict(d).lots.map((l) => l.name).filter(Boolean));
  for (const T of tl.TALES.filter((t) => t.id !== 'sedan')) {
    let V; try { V = await import(B + 'tale_' + T.id + '.js'); } catch (e) { if (require('fs').existsSync(require('path').resolve(__dirname, '../academy/tale_' + T.id + '.js'))) errs.push(T.id + ': ' + e.message); else console.log(T.id + ': not written yet'); continue; }
    const known = new Set(['narr', '@you', '@think', 'beat'].concat(Object.keys(st.CAST), Object.keys(V.CAST || {}), Object.keys(dc.DPEOPLE), dt.NPCS.map((n) => n.id)));
    const sets = new Set(), reads = new Set(); let text = '';
    const rd = (x) => [].concat(x || []).forEach((f) => reads.add(f)); // a line or option may name one flag or several
    const walk = (L) => (L || []).forEach((l) => { if (!Array.isArray(l)) return; if (l[2] && (l[2].if || l[2].unless)) { rd(l[2].if); rd(l[2].unless); }
      if (l[0] === 'choice') return l[1].forEach((o) => { if (o.set) sets.add(o.set); rd(o.if); rd(o.unless); walk(o.reply); }); if (typeof l[1] !== 'string') return; if (!known.has(l[0])) errs.push(T.id + ': unknown speaker ' + l[0]); text += ' ' + l[1];
      if (l[0] === 'castillo') { if (/!/.test(l[1])) errs.push(T.id + ': Castillo exclaims: ' + l[1].slice(0, 50)); l[1].split(/(?<=[.?])\s+/).forEach((s) => { if (s.split(/\s+/).length > 28) errs.push(T.id + ': Castillo runs long: ' + s.slice(0, 50)); }); } });
    if (!V.CHAPTERS || V.CHAPTERS.length !== 5) errs.push(T.id + ': needs five chapters');
    (V.CHAPTERS || []).forEach((c, i) => { if (c.d !== i) errs.push(T.id + ': chapter ' + i + ' is in district ' + c.d); if (!c.steps.some((s) => s.quiz)) errs.push(T.id + ': chapter ' + i + ' asks no questions');
      if (!(c.steps[c.steps.length - 1].reward)) errs.push(T.id + ': chapter ' + i + ' last step has no reward');
      const one = (s) => { if (!places[i].some((n) => n.indexOf(s.at) >= 0)) errs.push(T.id + ': no place "' + s.at + '" in district ' + i); if (s.who && !known.has(s.who)) errs.push(T.id + ': unknown person ' + s.who); if (!s.goal || s.goal.length > 60) errs.push(T.id + ': goal missing or long: ' + s.goal); walk(s.say); walk(s.after); };
      c.steps.forEach((s) => { one(s); (s.pre || []).forEach((p) => { one(p); if (p.onlyIf) reads.add(p.onlyIf); if (p.wait) reads.add(p.wait); if (p.set) sets.add(p.set); }); });
      // journey 98/99 (node maps, the other side moves): leads in a row with a funnel after them, each lead labeled and
      // flagged so the other scenes can say they know it; a timeline's beats are read by that chapter's own lines
      const ls = c.nodes && c.nodes.leads; if (ls) { if (ls.some((k, j) => j && k !== ls[j - 1] + 1) || !c.steps[ls[ls.length - 1] + 1]) errs.push(T.id + ': chapter ' + i + ' leads must be a run with a step after it');
        ls.forEach((k) => { const st = c.steps[k]; if (!st || !st.node || !st.set) errs.push(T.id + ': chapter ' + i + ' lead ' + k + ' needs node and set'); }); }
      if (c.opp) { const own = JSON.stringify(c.steps); c.opp.beats.forEach((b) => { if (own.indexOf("'" + b[0] + "'") < 0 && own.indexOf('"' + b[0] + '"') < 0) errs.push(T.id + ': chapter ' + i + ' never reads its beat ' + b[0]); if (!b[1] || b[1].split(/\s+/).length > 30) errs.push(T.id + ': beat radio missing or long ' + b[0]); }); }
      else errs.push(T.id + ': chapter ' + i + ' has no opposition timeline'); });
    // every lead is cross-referenced: some other scene says it knows you've been there (no plot holes when the order changes)
    (V.CHAPTERS || []).forEach((c, i) => ((c.nodes && c.nodes.leads) || []).forEach((k) => { const f = c.steps[k].set; if (!reads.has(f)) errs.push(T.id + ': chapter ' + i + ' lead flag ' + f + ' is never read'); }));
    const R = V.RIVAL; if (!R || !R.MEET || R.MEET.length < 2 || !R.LETTER || !R.LETTER_END) errs.push(T.id + ': rival incomplete'); else { R.MEET.forEach((m) => { walk(m.say); walk(m.bye); m.ch.forEach((o) => { sets.add(o.set); walk(o.reply); if (!o.note || !o.cas) errs.push(T.id + ': meeting choice without note/cas ' + o.set); }); });
      const L = R.LETTER({}); if (L[L.length - 1][0] !== 'choice') errs.push(T.id + ': letter must end in a choice'); ['logged', 'kept', 'wrote'].forEach((k) => { if (!R.LETTER_END[k]) errs.push(T.id + ': letter end ' + k); }); }
    const endSrc = String(V.ENDING), memSrc = JSON.stringify(V.MEMORY || {});
    [...sets].forEach((f) => { if (!reads.has(f) && endSrc.indexOf(f) < 0 && memSrc.indexOf(f) < 0 && !(R && R.MEET.some((m) => m.ch.some((o) => o.set === f)))) errs.push(T.id + ': choice flag never comes back: ' + f); });
    (V.CASE ? V.CASE.qs : []).forEach((q) => { if (q[2] && !q[2].test(text)) errs.push(T.id + ': case proof not in the story: ' + q[0]); });
    const e = V.ENDING({}); if (!e || !e.title) errs.push(T.id + ': no ending');
    console.log(T.id + ': ' + V.CHAPTERS.reduce((n, c) => n + c.steps.length, 0) + ' steps, ' + sets.size + ' choices, about ' + text.split(/\s+/).length + ' words');
  }
  // in the browser
  const b = await chromium.launch(); const a = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage(); a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:' + (process.env.PORT || 8765) + '/' + (process.env.ROOT_PATH || '') + 'academy/?mock&skiptitle&tale=fire');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: {} })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 20000 });
  const r = await a.evaluate(() => { const pc = window.__pc; return { tale: pc.S.tale, t0: pc.CHAPTERS[0].title, rival: pc.LAS.id, cq: pc.CASE.QS[0][0], sedan: /gray sedan/i.test(JSON.stringify(pc.SIDE)), truck: /white (work )?truck/i.test(JSON.stringify(pc.SIDE)) }; });
  if (r.tale !== 'fire') errs.push('save is on ' + r.tale); if (r.t0 !== 'Smoke Downtown') errs.push('chapter one is ' + r.t0); if (r.rival !== 'varga') errs.push('rival is ' + r.rival); if (r.cq !== 'phone') errs.push('case file is not this story\'s');
  if (r.sedan || !r.truck) errs.push('side cases still carry the gray sedan');
  const drive = async () => { for (let k = 0; k < 300; k++) { await a.waitForTimeout(140);
      const s = await a.evaluate(() => { const d = document.querySelector('#dlg'), m = document.querySelector('#modal'); return { dlg: !d.hidden && d.classList.contains('on'), choice: !!d.querySelector('.dlgOpts:not(.q) [data-k]:not([disabled])'), q: !!d.querySelector('.dlgOpts.q [data-k]:not([disabled])'), modal: !m.hidden, done: !m.hidden && !!m.querySelector('#mDone'), busy: window.__pc.storyBusy }; });
      if (s.choice) { await a.evaluate(() => { const o = document.querySelector('#dlg .dlgOpts:not(.q) [data-k="0"]'); if (o) o.click(); }); continue; }
      if (s.q) { await a.evaluate(() => { const o = document.querySelector('#dlg .dlgOpts.q [data-k]:not([disabled])'); if (o) o.click(); }); await a.waitForTimeout(100); await a.evaluate(() => { const ok = document.querySelector('#dlgOk'); if (ok && !ok.disabled) ok.click(); }); continue; }
      if (s.dlg) { await a.evaluate(() => document.querySelector('#dlg').click()); continue; }
      if (s.done) { await a.evaluate(() => document.querySelector('#modal #mDone').click()); continue; }
      if (!s.modal && !s.busy) return true; } console.log('stuck:', await a.evaluate(() => JSON.stringify({ m: document.querySelector('#modal').hidden ? '' : document.querySelector('#modal').innerText.slice(0, 160), d: document.querySelector('#dlg').innerText.slice(0, 160), busy: window.__pc.storyBusy, f: window.__pc.S.flags }))); return false; };
  await a.evaluate(async () => { const L = await import('./learn.js'), D = (await import('./data.js')).DISTRICTS, S = window.__pc.S; S.facts = S.facts || {}; L.factList(D[0].lessons).forEach((f) => { S.facts[f.id] = 1; }); }); await a.waitForTimeout(3200); // the learn gate is open (its count is cached for three seconds)
  for (const i of [1, 2, 1, 2, 1, 2]) { if (await a.evaluate(() => { const f = window.__pc.S.flags; return !!(f.paidDot || f.freeCoffee || f.declinedCoffee || f.marcusStatement || f.marcusBrush); })) break; /* a missed fact check halts a scene before its choice: try again */ await a.evaluate((i) => { const pc = window.__pc; pc.S.story[0] = i; pc.playStep(pc.CHAPTERS[0].steps[i]); }, i); if (!(await drive())) errs.push('step ' + i + ' never finished'); if (process.env.DBG) console.log(i, await a.evaluate(() => window.__pc.DLG_LOG.slice(-8).map((x) => x.name + ': ' + x.text.slice(0, 60)).join('\n'))); }
  const f = await a.evaluate(() => window.__pc.S.flags); if (!(f.paidDot || f.freeCoffee || f.declinedCoffee || f.marcusStatement || f.marcusBrush)) /* a missed fact check can halt a scene before its choice, so one is enough */ errs.push('choices did not set their flags: ' + Object.keys(f).join(','));
  // every other written story loads in the browser with its own first chapter and rival
  for (const [id, t0, rv] of [['staged', 'First on Scene', 'voss'], ['hour', 'Dismissed', 'kade']]) { const p = await (await b.newContext({ viewport: { width: 1000, height: 700 } })).newPage(); p.on('pageerror', (e) => errs.push(id + ': ' + e.message));
    await p.goto('http://localhost:' + (process.env.PORT || 8765) + '/' + (process.env.ROOT_PATH || '') + 'academy/?mock&skiptitle&tale=' + id); await p.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: {} })));
    await p.reload(); await p.waitForSelector('#start:not([hidden])'); await p.click('#stGo'); await p.waitForTimeout(300); await p.click('#mDone').catch(() => {}); await p.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 20000 });
    const q = await p.evaluate(() => ({ tale: window.__pc.S.tale, t0: window.__pc.CHAPTERS[0].title, rival: window.__pc.LAS.id })); if (q.tale !== id || q.t0 !== t0 || q.rival !== rv) errs.push(id + ' did not load: ' + JSON.stringify(q));  if (id === 'hour') { const pp = await p.evaluate(async () => { const { installPaper, nicknameOf } = await import('./paper.js'); const S = { stat: { leads: 6 }, flags: {}, ways: {}, journal: [{ why: 'Talked a man down on Elm Street. Nobody hurt.', lines: ['Shift 5 on Elm Street.'] }], leads: [{ done: 1 }], cs: '1-Alpha-12' }; let html = ''; const P = installPaper({ S, shiftNo: () => 10, saveS: () => {}, esc: (x) => x, openModal: (h) => { html = h; }, closeModal: () => {}, stat: () => {}, tale: () => 'Story line.', fallText: () => '' }); const due = P.due(); P.show(); return { due, nick: nicknameOf(S), html, again: P.due() }; }); if (!pp.due || pp.again || pp.nick !== 'the one who listens' || !/LEDGER/.test(pp.html) || !/the one who listens/.test(pp.html)) errs.push('paper: ' + JSON.stringify(pp).slice(0, 200)); } }
  await b.close();
  console.log(errs.length ? 'ERRORS ' + errs.slice(0, 14).join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0);
})();

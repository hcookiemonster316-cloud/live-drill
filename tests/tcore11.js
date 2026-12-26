// polish11, Core loop: in their words (57): the debrief quotes the person's last word with how it left them, and the call
// card keeps it; the partner's suggestion (60) also comes on a call that isn't written as a scene (the three ways);
// the CAD card's difficulty pips (56) show on a phone
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const errs = [];
  const open = async (vp) => { const a = await b.newPage({ viewport: vp }); a.on('pageerror', (e) => errs.push(e.message));
    await a.goto('http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=4');
    await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 1500, calls: 12, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 99 }, cfg: { callCine: false } })));
    await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {});
    await a.waitForFunction(() => window.__pc && window.__pc.W && window.__pc.late && window.__pc.late.ackChip, null, { timeout: 30000 }); await a.waitForTimeout(1200);
    await a.evaluate(async () => { const pc = window.__pc; pc.closeModal(); document.querySelectorAll('.tCard,.lorePop,.rv').forEach((x) => x.remove()); pc.late.unpause(); pc.VAR.wantPair = () => false; pc.holdCalls(9999); const { MB } = await import('./mechb.js'); MB.gen({}, [], null); MB.cad({ title: 'x' }, (t) => t); window.__MB = MB; await import('./core11.js'); await new Promise((r) => setTimeout(r, 6500)); /* call cards load in idle time (polish.js, 7 s) */ });
    return a; };
  const a = await open({ width: 1100, height: 760 });
  // 57: a caller's last word on the debrief and on the card
  let q = await a.evaluate(async () => { const pc = window.__pc, MB = window.__MB, w = (ms) => new Promise((r) => setTimeout(r, ms)); const cid = pc.sayAs('caller', { name: 'Marta Quill', icon: '👩', role: 'Caller · Elm St' });
    MB.gen({ cid, where: 'Elm St', rules: { intent: 'nervous' } }, [], cid); let done = false; pc.dialogue([[cid, 'Thank you. I can breathe again now that you came by.']], () => { done = true; });
    const d = document.getElementById('dlg'); for (let i = 0; i < 20 && !done; i++) { d.click(); await w(150); }
    pc.POL.debrief({ title: 'Welfare check on a neighbor', where: 'Elm St', prio: 3, right: 2, n: 2, fast: false, resp: 100, wrap: 'case', calm: true, qs: [], xp: 20 }, () => {}); await w(400);
    const el = document.querySelector('#modal .dbfQ'), k = Object.keys(pc.S.ccard || {}).find((x) => pc.S.ccard[x].last && pc.S.ccard[x].last.q); return { html: el ? el.innerText : '', card: k ? pc.S.ccard[k].last.q : null, k }; });
  await a.screenshot({ path: 'tcore11_desk.png' });
  Object.assign(q, await a.evaluate(async (k) => { const pc = window.__pc, w = (ms) => new Promise((r) => setTimeout(r, ms)), r = {}; pc.closeModal(); await w(200);
    // a later call with nobody quoted keeps no stale quote
    pc.POL.debrief({ title: 'Welfare check on a neighbor', where: 'Oak St', prio: 3, right: 2, n: 2, fast: false, resp: 100, wrap: 'case', calm: true, qs: [], xp: 20 }, () => {}); await w(300); r.none = !document.querySelector('#modal .dbfQ'); r.stale = k ? pc.S.ccard[k].last.q : null; pc.closeModal(); return r; }, q.k));
  console.log('quote', JSON.stringify(q));
  if (!/breathe again/.test(q.html) || !/Marta Quill/.test(q.html) || !/relieved/.test(q.html)) errs.push('the debrief does not quote the caller with how it left them');
  if (!q.card || !/breathe/.test(q.card.t)) errs.push('the call card did not keep the quote'); if (!q.none) errs.push('a quote showed on a call nobody was quoted on'); if (q.stale) errs.push('a stale quote stayed on the card');
  // 60: the suggestion on the three ways
  const s = await a.evaluate(async () => { const pc = window.__pc, MB = window.__MB; pc.S.c11 = pc.S.c11 || {}; pc.S.c11.rn = pc.MEM.shiftNo; /* run-a-name (item 239) is tested in tradio12 */ pc.S.vpart = 'walsh'; pc.S.ptSugSh = -1; (pc.S.pmem = pc.S.pmem || {}).walsh = Object.assign(pc.S.pmem.walsh || { log: [] }, { t: 70 });
    const cid = pc.sayAs('caller', { name: 'Dee Rowan', icon: '👩', role: 'Caller' }), c = { title: 'Loud argument', where: 'Pine St', prio: 2, rules: { intent: 'nervous' }, cid }, qs = [{ stem: 'q', opts: ['a', 'b', 'c'], c: 0 }];
    const lines = [['narr', 'You pull up.'], pc.late.waysChoice(c, cid, qs)]; MB.gen(c, lines, cid); const i = lines.findIndex((l) => l[0] === 'choice'); const say = i > 0 ? lines[i - 1][1] : '';
    const talk = lines[i][1].find((o) => o.eff === 'quiet'), t0 = pc.PART.trust('walsh'); if (talk && talk.fx) talk.fx(); const yl = (a) => (Array.isArray(a) && Array.isArray(a[0]) && a[0][0] === '@you' && typeof a[0][1] === 'string' ? a[0][1].replace(/^\([^)]*\)\s*/, '') : null); return { say, talk: talk && ((yl(talk.say) ? '" ' + yl(talk.say) : null) || (yl(talk.reply) ? '" ' + yl(talk.reply) : null) || talk.t) /* the button's spoken line, say or reply (game.js spokenT, prep.js 089962f) */, dt: pc.PART.trust('walsh') - t0, sh: pc.S.ptSugSh === pc.MEM.shiftNo }; });
  console.log('suggest', JSON.stringify(s));
  if (!/If it were me: .+ Your call/.test(s.say)) errs.push('no partner suggestion before the three ways'); else if (s.talk && s.say.indexOf(s.talk.replace(/^\S+\s/, '').slice(0, 18)) < 0) errs.push('a trusting partner did not name the way that fits a nervous caller');
  if (!(s.dt > 0)) errs.push('taking a right suggestion on the three ways did not add trust'); if (!s.sh) errs.push('the suggestion is not marked for the shift');
  // 45, 40+49, 54: one extra beat a call, each with its own row
  const x = await a.evaluate(async () => { const pc = window.__pc, MB = window.__MB, S = pc.S, r = {}, shNoX = () => pc.MEM.shiftNo; const mk = (title, extra) => Object.assign({ title, where: 'Ash St', prio: 3, rules: { intent: 'calm' } }, extra || {}); const pickOpt = (ls, good) => { const ch = ls.find((l) => l[0] === 'choice'); return ch ? ch[1] : []; };
    S.calls = 14; S.c11 = { lk: pc.MEM.shiftNo }; S.ccard = S.ccard || {}; S.ccard['ANIMAL CALL'] = { n: 3, a: 3, h: 0, g: 'A' }; const rnd = Math.random; Math.random = () => 0.1;
    let ls = [['narr', 'You pull up.'], ['choice', [{ t: 'a' }]]]; MB.gen(mk('Raccoon in a garage'), ls); r.tw = ls.map((l) => l[0]).join(','); r.twTxt = (ls[1] || [])[1]; const o = pickOpt(ls).find((y) => /voice low/.test(y.t)); if (o) o.fx(); r.star = S.ccard['ANIMAL CALL'].h; r.twRow = MB.c11Rows().map((y) => y[1]).join();
    ls = [['narr', 'x'], ['choice', [{ t: 'a' }]]]; MB.gen(mk('Raccoon in a garage'), ls); r.twAgain = ls.length;
    ls = [['narr', 'x'], ['choice', [{ t: 'a' }]]]; const t0 = pc.clock; MB.gen(mk('Runaway juvenile at the mall', { prio: 2 }), ls); const sup = pickOpt(ls); r.sup = sup.map((y) => y.t).join(' | '); if (sup[0]) sup[0].fx(); r.dclock = pc.clock - t0; r.supRow = MB.c11Rows().map((y) => y[4]).join(); r.settle = MB.c11Settle('D'); r.rc = !!S.c11.rc;
    ls = [['narr', 'x'], ['choice', [{ t: 'a' }]]]; MB.gen(mk('Garage burglary, tools taken'), ls); r.seed = ls.map((l) => l[1]).filter((t) => typeof t === 'string' && /describes one thing/.test(t)).length; r.th = S.c11.ch && S.c11.ch.th;
    ls = [['narr', 'x'], ['choice', [{ t: 'a' }]]]; MB.gen(mk('Suspicious person by the lot'), ls); const ch = pickOpt(ls); r.chain = ch.map((y) => y.t).join(' | '); r.seen = ls.some((l) => typeof l[1] === 'string' && l[1].indexOf(r.th) >= 0); const good = ch.find((y) => /this shift/.test(y.t)); if (good) good.fx(); r.chRow = MB.c11Rows().map((y) => y[1] + ':' + y[2]).join();
    S.c11.sup = S.c11.tw = -5; S.c11.rn = shNoX(); S.c11.ch = null; const cid = pc.sayAs('caller', { name: 'Ann Lee', icon: '👩', role: 'Caller' }), cb = mk('Noise complaint', { backup: true, rules: { intent: 'nervous' }, cid }); ls = [['narr', 'x'], pc.late.waysChoice(cb, cid, [])]; MB.gen(cb, ls, cid); const ro = ls.find((l) => l[0] === 'choice' && /Contact or cover/.test(l[2] || '')); r.roles = ro ? ro[1].map((y) => y.t).join(' | ') : ''; if (ro) ro[1][1].fx(); r.read = ls.filter((l) => l[0] === 'choice').pop()[1].filter((y) => y.read).map((y) => y.eff).join(); r.roRow = MB.c11Rows().map((y) => y[1]).join();
    S.c11.ho = -5; S.ccard['ANIMAL CALL'].last = { t: 'Raccoon', ch: 'Let them tell it from the beginning', g: 'A' }; const ho = MB.handoff([{ title: 'Raccoon in a garage', where: 'Elm St' }], '2-Bravo-9'); r.ho = ho ? ho[1][1].map((y) => y.t).join(' | ') : ''; r.hoAgain = !!MB.handoff([{ title: 'Raccoon in a garage', where: 'Elm St' }], '2-Bravo-9');
    // 61 + 59: a district's repeat caller on a routine call, and a mid-call look on a call with none on arrival
    S.c11.lk = -5; S.c11.rn = shNoX(); S.c11.rcl = {}; const cid2 = pc.sayAs('caller', { name: 'Random Person', icon: '👩', role: 'Caller' }), cn = mk('Loud music complaint', { rules: { intent: 'nervous' }, cid: cid2 }); ls = [['narr', 'You pull up.'], pc.late.waysChoice(cn, cid2, [])]; MB.gen(cn, ls, cid2);
    r.rc = ls.map((l) => typeof l[1] === 'string' ? l[1] : '').filter((t) => / again/.test(t)).join(); r.rcName = pc.speakerOf(cid2).name; const lk = ls.find((l) => l[0] === 'choice' && /A moment before/.test(l[2] || '')); r.look = lk ? lk[1].map((y) => y.t).join(' | ') : ''; r.lookDet = lk ? lk[1][0].reply[1][1].details.filter((d) => d[1]).length : 0; r.rcSet = MB.c11Settle('A'); r.lkRow = MB.c11Rows().length;
    // 64: a tool on an alarm call
    S.c11.tl = -5; S.c11.lk = shNoX(); ls = [['narr', 'x'], ['choice', [{ t: 'a' }]]]; MB.gen(mk('Burglar alarm at the pharmacy', { prio: 2 }), ls); const tl = ls.find((l) => l[0] === 'choice' && /Pick a tool/.test(l[2] || '')); r.tools = tl ? tl[1].map((y) => y.t).join(' | ') : '';
    // 53: the check-in call itself
    const c11 = await import('./core11.js'); c11.checkIn(MB.H, { name: 'Marta Quill', where: 'Elm St', good: true, sh: 0 }); await new Promise((q) => setTimeout(q, 900)); r.ci = (document.getElementById('dlg').innerText || '').replace(/\s+/g, ' ').slice(0, 160); const dd = document.getElementById('dlg'); for (let i = 0; i < 20 && !dd.hidden; i++) { dd.click(); await new Promise((q) => setTimeout(q, 150)); }
    Math.random = rnd; return r; });
  console.log('beats', JSON.stringify(x));
  if (!/narr,narr,choice,choice/.test(x.tw) || !/three times/.test(x.twTxt || '')) errs.push('no harder variant after three A clears'); if (x.star !== 1 || !/Harder/.test(x.twRow)) errs.push('the harder variant did not star the card or leave its row'); if (x.twAgain !== 2) errs.push('a second harder variant in the same shift');
  if (!/Ask Sgt. Castillo out \| Handle it now/.test(x.sup)) errs.push('no supervisor choice on a juvenile call'); if (!(x.dclock >= 3.99)) errs.push('asking the sergeant out did not cost time'); if (!/can't cost you standing/.test(x.supRow)) errs.push('no supervisor row'); if (x.settle) errs.push('asking the sergeant out still cost standing'); if (!x.rc) errs.push('no roll-call note queued');
  if (!/You take contact .* You take cover/.test(x.roles)) errs.push('no contact-or-cover choice with backup on scene'); if (x.read !== 'quiet' || x.roRow !== 'Cover') errs.push('cover did not mark the way that fits a nervous caller: ' + x.read);
  if (!/what worked: let them tell it/.test(x.ho) || !/No note/.test(x.ho)) errs.push('no hand-off note from your last call of that kind'); if (x.hoAgain) errs.push('a second hand-off note in one shift');
  if (!x.rc || !/Finch|Pell|Okon|Haldane|Marlow|Brandvold|Quayle|Albee|Crane|Voss/.test(x.rcName)) errs.push('no repeat caller on a routine call: ' + x.rcName); if (!/trusts you a little more \(1 of 3\)/.test(x.rcSet)) errs.push('handling the repeat caller well did not raise their trust: ' + x.rcSet);
  if (!/Look closely before you go on/.test(x.look) || x.lookDet !== 2) errs.push('no mid-call look with two details worth noticing'); if (!/Flashlight.*Camera.*Radio/.test(x.tools)) errs.push('no tool choice on an alarm call: ' + x.tools); if (!/checked back|quiet since/.test(x.ci)) errs.push('the check-in call did not open: ' + x.ci);
  if (x.seed !== 1) errs.push('the theft call did not describe the thing'); if (!x.seen || !/this shift/.test(x.chain)) errs.push('the thing did not turn up at the later call'); if (!/Connected:15/.test(x.chRow)) errs.push('spotting the connection did not pay');
  await a.close();
  // 56 on a phone: the pips show though the type tag's words don't
  const p = await open({ width: 390, height: 780 });
  const pip = await p.evaluate(async () => { const pc = window.__pc, w = (ms) => new Promise((r) => setTimeout(r, ms)); pc.holdCalls(0); for (let k = 0; k < 20 && !pc.call; k++) { pc.dispatchCall(); await w(150); } await w(500); const e = document.querySelector('#callCard .ccPip'), sp = document.querySelector('#callCard .ccTop span');
    return { ph: document.body.classList.contains('phHud'), pip: !!e && e.getBoundingClientRect().width > 4, txt: sp ? sp.getBoundingClientRect().width : -1, tw: e ? e.getBoundingClientRect().width : 0 }; });
  console.log('pip', JSON.stringify(pip)); if (pip.ph && !pip.pip) errs.push('no pips on the phone CAD card'); if (pip.ph && pip.txt > pip.tw + 14) errs.push('the type tag words came back on the phone');
  await p.screenshot({ path: 'tcore11_phone.png' }); await p.close();
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();

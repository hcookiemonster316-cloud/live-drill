// every conversation tells a story that makes sense (owner's call, 2026-12-20). Plays each dialogue system with several
// seeds on the shared conversation state (academy/talkstate.js) and fails on: a repeated line, a reply that doesn't
// follow its prompt, a line that contradicts the state, a known-information leak, or a topic jump with no bridge.
// Calls (academy/callplay.js): every scene family, two seeds each; a question asked mid-scene has to fit the scene,
// at most three questions, every scene ends on a closing statement in a person's own words.
// Ambient channels (radio, street bubbles, car talk): no line names the wrong time of day or weather, and street and
// car lines don't come back within a dozen.
// Patrol jobs (callops.js OPSCENE), de-escalations (DESHEET) and the pursuit's driver (PURSHEET): each plays on the
// state; no repeats, the lie and the truth agree, the last word is a closing statement from someone in the scene.
// Other systems: regulars, citizens and street life, played through with random choices; no line repeats inside one
// conversation and the state log stays clean.
const { chromium } = require('playwright'); const C = require('./_calls.js');
const FAM = [['prowler', 'Prowler in the dark', 'Caller sees someone moving between rail cars after dark. Bring your flashlight.', 2], ['unsecured', 'Unsecured gun reported at a house', 'A neighbor says a loaded pistol is sitting on a kitchen table where kids are visiting.', 2],
  ['gunpublic', 'Man with a gun at the park', 'Caller reports a man showing a handgun near the river walk. Approach with care.', 1], ['shots', 'Shots fired near the courthouse', 'Shots fired near the courthouse steps. Find cover and report what you see.', 1],
  ['barricade', 'Barricaded subject', 'A man with a rifle is barricaded in an apartment. Take a position of cover.', 1], ['road', 'Minor crash in fog', 'Two cars touched bumpers in the fog. Drivers are out of their cars.', 3],
  ['driver', 'New driver frozen in the turn lane', 'A teen driver has stopped in the turn lane and won\'t move. Traffic is backing up.', 3], ['range', 'Draw drill at substation', 'Your sergeant runs a quick draw and holster drill at the substation lot.', 3],
  ['line', 'Malfunction on the line', 'A cadet\'s pistol jammed mid-string at the range. The instructor wants you to talk him through it.', 2], ['officer', 'Prisoner transport, weapon check', 'Secure your firearm before the transport. Unload it and lock it as policy says.', 3],
  ['hazard', 'Gas station hosing oil onto the road', 'Caller says the gas station is hosing an oil spill into the street. Cars are sliding at the light.', 3], ['active', 'Active shooter at the courthouse', 'Multiple shots inside the courthouse. You are the first unit there.', 1], ['welfare', 'Cold-night welfare check', 'A daughter in another state hasn\'t heard from her parent in two days.', 2]];
(async () => { const errs = []; const { installCallPlay, sceneFits } = await import('../academy/callplay.js'); const SC = installCallPlay({ S: {}, TS: {} }).SCENES;
  const b = await chromium.launch(); const a = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage(); a.on('pageerror', (e) => errs.push('page: ' + e.message));
  await C.boot(a, { home: 3, unlocked: [0, 1, 2, 3, 4], shift: 'night', story: { 0: 99, 1: 99, 2: 99, 3: 99, 4: 99 } }, '&seed=11&calm');
  const tsLog = () => a.evaluate(() => { const l = (globalThis.__tsLog || []).slice(); (globalThis.__tsLog || []).length = 0; return l.filter((v) => !(v.conv === 'amb:radio' && v.k === 'repeat')); }); /* the test dispatches dozens of calls to find one: the radio repeats itself on purpose here */
  await tsLog(); let calls = 0;
  for (const [id, title, text, prio] of FAM) for (const seed of [3, 17]) {
    const ok = await a.evaluate(([title, text, prio, seed]) => { const pc = window.__pc; pc.seed(seed); let c = null; for (let k = 0; k < 40 && !c; k++) { pc.dispatchCall(); const x = pc.curCall; if (x && !x.ops && !x.deesc && !x.pursuit) c = x; else if (x) pc.dropCall(); } if (c) pc.dropCall(); else { const l = pc.W.lots.find((x) => x.door && x.name); if (!l) return false; c = { x: l.door[0] + .5, y: l.door[1] + .5, where: l.name, kind: l.kind || 'any', les: pc.W.D.lessons[0], t0: pc.clock, accepted: true }; } /* dispatch can hold its calls for a while: build one at a door */
      Object.assign(c, { title, text, prio, pre: null, rep: null, cons: null, cover: null }); pc.P.x = c.x; pc.P.y = c.y; globalThis.__cpLast = null; pc.openCallScene(c); return true; }, [title, text, prio, seed]);
    if (!ok) { errs.push(id + ': no call to dress'); continue; }
    const r = await C.play(a, { choose: (t) => (seed + t.length) % t.length, right: (i) => (i + seed) % 3 !== 1 }); calls++;
    const cp = await a.evaluate(() => globalThis.__cpLast); const tag = id + '/' + seed;
    if (!cp) { errs.push(tag + ': the call did not play as a scene'); continue; } if (cp.scene !== id) errs.push(tag + ': played as ' + cp.scene);
    if (cp.approach && !/^(prowler|shots|gunpublic|barricade|unsecured)$/.test(id)) errs.push(tag + ': a drive-in approach choice on a call where it doesn\'t fit'); /* no 'hang back and watch it' at a parked fender bender */
    for (const l of r.log.filter((x) => x.ch || x.opts)) if (!l.picked) errs.push(tag + ': a choice with nothing picked: ' + (l.ch || l.opts).join(' / ').slice(0, 80));
    const qn = cp.lines.filter((l) => l[0] === 'q').length; if (qn > 3) errs.push(tag + ': ' + qn + ' questions');
    for (const s of cp.mid || []) if (!sceneFits(id, s, SC)) errs.push(tag + ': a question mid-scene doesn\'t fit it: ' + s.slice(0, 90));
    const said = r.log.filter((l) => l.text && !l.q && !/^(Your call|From class)$/.test(l.sub || '') && l.who !== 'From class').map((l) => l.who + '|' + l.text), dup = said.filter((x, i) => said.indexOf(x) !== i && x.length > 30);
    if (dup.length) errs.push(tag + ': repeated line: ' + dup[0].slice(0, 100));
    if (!r.log.some((l) => /\[|·/.test(l.sub || '') || l.who) ) errs.push(tag + ': empty transcript');
    if (r.log.some((l) => l.stuck)) errs.push(tag + ': stuck: ' + r.log.find((l) => l.stuck).stuck.slice(0, 120));
    for (const v of await tsLog()) errs.push(tag + ': ' + v.k + ': ' + v.t + (v.need ? ' (needs ' + v.need + ')' : v.is ? ' (is ' + v.is + ')' : v.want != null ? ' (answers ' + v.want + ', after ' + v.got + ')' : v.from ? ' (' + v.from + ' -> ' + v.to + ')' : ''));
    await a.evaluate(() => { const pc = window.__pc; try { pc.closeModal(); } catch (e) {} }); await C.clear(a);
  }
  console.log('calls played', calls);
  // the checker itself: a line that names something never planted, a reply to the wrong prompt, a jump with no bridge
  const self = await a.evaluate(async () => { const pc = window.__pc; (globalThis.__tsLog || []).length = 0; pc.dialogue([['narr', 'You stop at the gate and look down the dark rows.', { ks: { topic: 'yard' } }], ['narr', 'The foreman says it is the third night this week.', { ks: { needs: 'thirdNight' } }], ['narr', 'Meanwhile the bake sale at the church raised forty dollars.', { ks: { topic: 'bake sale' } }]], () => {}); await new Promise((r) => setTimeout(r, 300)); for (let i = 0; i < 12 && !document.getElementById('dlg').hidden; i++) { document.getElementById('dlg').click(); await new Promise((r) => setTimeout(r, 250)); } return (globalThis.__tsLog || []).map((v) => v.k); });
  if (self.indexOf('leak') < 0) errs.push('the state did not catch a line naming a fact never planted'); if (self.indexOf('jump') < 0) errs.push('the state did not catch a topic jump with no bridge'); await tsLog(); await C.clear(a);
  // the other systems: regulars, citizens and street life
  let convs = 0;
  for (const seed of [5, 23]) {
    const kinds = await a.evaluate((seed) => { const pc = window.__pc; pc.seed(seed); const out = []; const rs = pc.regs.filter((r) => r.n && !r.n.cat); if (rs.length) out.push(['reg', rs[seed % rs.length].n.id]); if (pc.citizens && pc.citizens.length) out.push(['cit', seed % pc.citizens.length]); out.push(['truck', 0], ['music', 0]); return out; }, seed);
    for (const [k, v] of kinds) {
      await a.evaluate(([k, v]) => { const pc = window.__pc; if (k === 'reg') { const r = pc.regs.find((x) => x.n && x.n.id === v); pc.P.x = r.x; pc.P.y = r.y + 1; pc.npcTalk(r); } else if (k === 'cit') pc.citizenTalk(pc.citizens[v]); else pc.streetLife({ k, x: pc.P.x, y: pc.P.y, name: 'Taco Truck' }); }, [k, v]);
      const r = await C.play(a, { choose: (t) => (seed * 7 + t.length) % t.length }); convs++;
      const said = r.log.filter((l) => l.text).map((l) => l.who + '|' + l.text), dup = said.filter((x, i) => said.indexOf(x) !== i && x.length > 30);
      if (dup.length) errs.push(k + '/' + seed + ': repeated line: ' + dup[0].slice(0, 100));
      for (const v2 of await tsLog()) errs.push(k + '/' + seed + ': ' + v2.k + ': ' + v2.t);
      await C.clear(a);
    }
  }
  console.log('conversations played', convs);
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

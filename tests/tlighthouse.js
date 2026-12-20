// the Port Meridian Light as a real place (owner, 2026-12-19): the point in Riverside with its tower and the keeper's
// cottage; Roz Teague lives there; her case opens on the Light's own stage; once the deal is made her beam is a call
// signal (the beam holds, dispatch relays, the call goes out where it points); answering it goes in her log, the city's
// memory and the case file; two answered nights open her second case; the compass shows only while the Light matters;
// the first time you come out to the point there's an establishing shot.
const { chromium } = require('playwright'); const C = require('./_calls.js');
(async () => { const b = await chromium.launch(); const a = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage(); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await C.boot(a, { home: 2, unlocked: [0, 1, 2], shift: 'night', xp: 3000, calls: 30, story: { 0: 99, 1: 99, 2: 99 } }, '&seed=5&calm&cuts');
  const settle = async () => { for (let i = 0; i < 60; i++) { const busy = await a.evaluate(() => { const pc = window.__pc, m = document.getElementById('modal'), d = document.getElementById('dlg'); document.querySelectorAll('.tCard, .brief .bfSkip, .lorePop [data-a]:not([data-a="read"])').forEach((x) => x.click()); const rv = document.querySelector('.rv'); if (rv) { const bs = [...rv.querySelectorAll('button')]; (bs.find((x) => /later/i.test(x.textContent)) || bs.pop() || rv).click(); rv.click(); return true; } if (!m.hidden) { pc.closeModal(); return true; } if (!d.hidden) { const o = d.querySelector('.dlgOpts [data-k]:not([disabled])'); if (o) o.click(); else d.click(); return true; } return pc.dbg().paused || !!document.querySelector('.cn'); }); if (!busy) return; await a.waitForTimeout(300); } };
  // 1 the place
  const pl = await a.evaluate(() => { const pc = window.__pc, W = pc.W, L = W.lh; pc.holdCalls(900); pc.P.x = 120.5; pc.P.y = 100.5; pc.S.keeper = { ans: 0, miss: 0, log: [], seen: 1 };
    return L ? { lot: L.lot.name, tower: W.props.some((p) => p.t === 'lighthouse' && p.block), cottage: !!L.lot.bld, roz: pc.regs.some((r) => r.n && r.n.id === 'roz' && r.x > 133 && r.y > 120 && r.y < 138), on: pc.LHK.on() } : null; });
  console.log('place', JSON.stringify(pl)); if (!pl || pl.lot !== 'Port Meridian Light' || !pl.tower || !pl.cottage) errs.push('no lighthouse grounds in Riverside'); else { if (!pl.roz) errs.push('the keeper is not at the Light'); if (pl.on) errs.push('the compass shows with no lighthouse story on'); }
  // 1b the first time out to the point: the establishing shot with the place's card
  await a.evaluate(() => { const pc = window.__pc; pc.S.keeper.seen = 0; pc.P.x = 128.5; pc.P.y = 126.5; });
  const shot = await a.waitForFunction(() => { const c = document.querySelector('.cn .cnCard.on b'); return c && /Port Meridian Light/.test(c.textContent) ? c.parentElement.textContent : false; }, null, { timeout: 15000 }).then((h) => h.jsonValue(), () => null);
  console.log('arrival', shot); if (!shot || !/Roz Teague/.test(shot)) errs.push('no establishing shot at the Light');
  await settle();
  // 2 her case, on her stage
  await a.evaluate(() => { const pc = window.__pc; pc.P.x = 135.5; pc.P.y = 129.5; pc.S.side.keeper = 0; pc.S.track = 'keeper'; globalThis.__grammar = []; });
  const r = { log: [] }; for (let i = 0; i < 3; i++) { await settle(); const at = await a.evaluate(() => { const pc = window.__pc, A = pc.activeQ(); if (!A || A.q.id !== 'keeper') return null; pc.playStep(A.step); return A.step.at; }); if (!at) break; const rr = await C.play(a, { choose: (t) => Math.max(0, t.findIndex((x) => /dispatch first|why didn/i.test(x))) }); r.log.push(...rr.log); }
  await settle(); await a.waitForTimeout(1500);
  const k1 = await a.evaluate(() => { const pc = window.__pc; return { side: pc.S.side.keeper, f: pc.S.flags || {}, st: (globalThis.__grammar || []).filter((e) => e[0] === 'stage-in').map((e) => e[1]) }; });
  console.log('keeper', JSON.stringify({ side: k1.side, st: k1.st, kp: Object.keys(k1.f).filter((x) => /^kp/.test(x)) }), r.log.length + ' lines');
  if (k1.side !== 3) errs.push('her case did not close: ' + k1.side); if (k1.st[0] !== 'light') errs.push('her case did not open on the Light\'s stage: ' + k1.st); if (!k1.f.kpRadio) errs.push('the dispatch-first choice was not kept'); if (!k1.f.kpPact) errs.push('the deal was not remembered (kpPact)');
  if (!r.log.some((l) => /Coleman/.test(l.who) && /arrangement/.test(l.text))) errs.push('dispatch did not change how it logs her calls'); if (!r.log.some((l) => /Hal/.test(l.who) && /pulled him in/.test(l.text))) errs.push('Hal never told what she did'); if (!r.log.some((l) => /Roz/.test(l.who) && /lighthouse lady/.test(l.text))) errs.push('what Hal said never came back in her words');
  // 3 the signal: the beam holds, dispatch relays, the call goes where it points; answering it goes in her log
  const answer = async (id) => a.evaluate(async (id) => { const pc = window.__pc; await new Promise((r) => setTimeout(r, 300)); globalThis.__grammar = []; pc.LHK.signal(id); const held = pc.LHK.held(), on = pc.LHK.on(); await new Promise((r) => setTimeout(r, 3200)); const c = pc.curCall; if (!c) return { held, err: 'no call' };
    pc.P.x = c.x; pc.P.y = c.y; await new Promise((r) => setTimeout(r, 2500)); const rad = document.getElementById('radio').textContent; (pc.S.clog = pc.S.clog || []).push([Date.now(), 1, c.title, c.where, '3 of 3', 'talk', 'A']); pc.dropCall();
    for (let i = 0; i < 40 && pc.LHK.live; i++) await new Promise((r) => setTimeout(r, 250)); await new Promise((r) => setTimeout(r, 2200));
    return { held, on, keeper: c.keeper, where: c.where, lead: (globalThis.__grammar || []).some((e) => e[0] === 'lead' && e[1] === 'keeper'), arrive: /Keeper says/.test(rad), back: /[Kk]eeper/.test(document.getElementById('radio').textContent), ans: pc.S.keeper.ans, log: pc.S.keeper.log.length, deed: (pc.MEM.deeds || []).some((d) => d.k === 'light'), evid: (pc.S.evid || []).some((e) => /Keeper's log/.test(e.text)), after: pc.LHK.held() }; }, id);
  const s1 = await answer('fire'); console.log('signal 1', JSON.stringify(s1));
  if (!s1.held || !s1.on || !s1.lead) errs.push('the beam did not stop and hold as a signal');
  if (s1.keeper !== 'fire' || s1.where !== 'Heron Point' && !/Heron Point/.test(s1.where || '')) errs.push('the signal did not become a call where it pointed: ' + JSON.stringify(s1));
  else { if (!s1.arrive) errs.push('dispatch did not relay the keeper when you got there'); if (s1.ans !== 1 || s1.log !== 1) errs.push('the answered call is not in her log'); if (!s1.deed) errs.push('the city memory does not have it'); if (!s1.evid) errs.push('the case file does not have it'); if (s1.after) errs.push('the beam is still held after the call cleared'); }
  await settle(); const s2 = await answer('skiff'); console.log('signal 2', JSON.stringify({ keeper: s2.keeper, ans: s2.ans }));
  const open2 = await a.evaluate(() => { const pc = window.__pc, q = pc.SIDE.find((x) => x.id === 'keeperlog'); return !!q && q.need(pc.S); }); if (!open2) errs.push('two answered nights did not open The Keeper\'s Log');
  // 5 her log in front of the council: two scenes, both logs if you ask for them, the vote
  await settle(); const lg = []; await a.evaluate(() => { const pc = window.__pc; pc.S.side.keeperlog = 0; pc.S.track = 'keeperlog'; });
  for (let i = 0; i < 3; i++) { await settle(); const st = await a.evaluate(() => { const pc = window.__pc, A = pc.activeQ(); if (!A || A.q.id !== 'keeperlog') return null; pc.playStep(A.step); return A.step.at; }); if (!st) break; const rr = await C.play(a, { choose: (t) => Math.max(0, t.findIndex((x) => /both logs|plainly|tell the council/i.test(x))) }); lg.push(st + ':' + rr.log.length); }
  await settle(); const kl = await a.evaluate(() => { const pc = window.__pc; return { side: pc.S.side.keeperlog, f: Object.keys(pc.S.flags || {}).filter((x) => /^kp(Both|Spoke|Pearl)/.test(x)) }; }); console.log('keeper log', lg.join(' '), JSON.stringify(kl));
  if (kl.side !== 3 || kl.f.length < 3) errs.push('The Keeper\'s Log did not play through: ' + JSON.stringify(kl));
  console.log(errs.length ? 'ERRORS ' + errs.join(' | ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();

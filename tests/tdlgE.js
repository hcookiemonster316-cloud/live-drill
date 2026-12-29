// dialogue, fifth batch (dialogue recs D28, D29, D30, D12, D19; interaction recs 30, 33, 32): car talk you start, that a
// call cuts off and that resumes "as I was saying"; asking a regular about a lead confirms it; a promise goes in the
// ledger and the person brings it up later
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&ctalk');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 3000, calls: 30, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 2 }, vpart: 'walsh', ctHeard: { home_walsh_call: 1, home_walsh_draw: 1 } }))); /* his life off duty is heard already: it is staged in the car (home.js), and this test is the strip */
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 }); await a.waitForTimeout(1500);
  await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); pc.late.unpause(); pc.dropCall(); });
  const clean = () => a.evaluate(() => { const pc = window.__pc; document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); pc.late.unpause(); if (pc.curCall && !pc.curCall.accepted) pc.dropCall(); });
  // car talk: start it, a call cuts in, it resumes
  await a.evaluate(() => { const pc = window.__pc; pc.P.inCar = true; pc.S.vpart = 'walsh'; pc.late.CT.start({ k: 'walsh', short: 'Walsh' }); });
  for (let i = 0; i < 30; i++) { await clean(); if (await a.evaluate(() => { const s = document.querySelector('.carTalk'); return s && !s.hidden && /Walsh/.test(s.textContent); })) break; await a.waitForTimeout(300); }
  const l1 = await a.evaluate(() => (document.querySelector('.carTalk') || {}).textContent || ''); console.log('talk', l1.slice(0, 80)); if (!/Walsh/.test(l1)) errs.push('the car talk never started');
  await a.evaluate(() => window.__pc.late.CT.interrupt()); await a.waitForTimeout(200);
  const held = await a.evaluate(() => [!!window.__pc.late.CT.held, (document.querySelector('.carTalk') || {}).textContent]); if (!held[0] || !/Walsh/.test(held[1] || '')) errs.push('a call did not cut the story off: ' + JSON.stringify(held));
  await a.evaluate(() => window.__pc.late.CT.start({ k: 'walsh', short: 'Walsh' })); await a.waitForTimeout(300); const r = await a.evaluate(() => (document.querySelector('.carTalk') || {}).textContent); if (!/Anyway|Okay|Where was I|So\./.test(r || '')) errs.push('the story did not resume: ' + r);
  if (process.env.SHOT) await a.screenshot({ path: process.env.SHOT });
  // ask a regular about a lead
  const tp = await a.evaluate(async () => { const pc = window.__pc, r = pc.regs.find((x) => x.n && pc.NPCS.some((n) => n.id === x.n.id) && !x.n.cat); if (!r) return 'no regular'; pc.S.leads = (pc.S.leads || []).concat([{ id: 'tl1', k: 'place', did: pc.W.did, x: pc.P.x + 4, y: pc.P.y, where: 'the old rail yard', t: Date.now() }]); pc.S.ledger = [{ who: r.n.id, n: r.n.name, t: 'I\'ll walk past the shop every night.', sh: pc.MEM.shiftNo - 3 }]; pc.late.clearTalked(); pc.late.npcTalk(r); const d = document.getElementById('dlg'); let txt = '';
    for (let i = 0; i < 40 && !d.hidden; i++) { txt += ' ' + d.textContent; const ask = [...d.querySelectorAll('.dlgOpts [data-k]')].find((b) => /ask you about something/i.test(b.textContent)); if (ask) { ask.click(); await new Promise((r) => setTimeout(r, 300)); const chip = [...d.querySelectorAll('.dlgOpts [data-k]')].find((b) => /rail yard/.test(b.textContent)); if (chip) chip.click(); await new Promise((r) => setTimeout(r, 300)); break; } d.click(); await new Promise((r) => setTimeout(r, 150)); }
    for (let i = 0; i < 40 && !d.hidden; i++) { const o = [...d.querySelectorAll('.dlgOpts [data-k]:not([disabled])')].pop(); if (o) o.click(); else d.click(); await new Promise((r) => setTimeout(r, 100)); }
    return [pc.S.leads.find((l) => l.id === 'tl1').conf, !!pc.S.ledger[0].raised]; });
  console.log('topics', JSON.stringify(tp)); if (!Array.isArray(tp) || tp[0] !== 1) errs.push('asking a regular about a lead did not confirm it'); if (Array.isArray(tp) && !tp[1]) errs.push('the regular did not bring up your promise');
  // a promise to anyone goes in the ledger
  const pl = await a.evaluate(async () => { const pc = window.__pc; pc.S.ledger = []; pc.dialogue([['castillo', 'Can you check the shop tonight?'], ['choice', [{ t: 'I\'ll check it twice before end of watch.' }, { t: 'Not tonight.' }]]], () => {}); const d = document.getElementById('dlg'); for (let i = 0; i < 20 && !d.hidden; i++) { const o = d.querySelector('.dlgOpts [data-k="0"]'); if (o) o.click(); else d.click(); await new Promise((r) => setTimeout(r, 100)); } return pc.S.ledger.length; });
  if (pl !== 1) errs.push('a promise did not go in the ledger');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();

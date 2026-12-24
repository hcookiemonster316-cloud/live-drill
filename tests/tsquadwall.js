// a regular's coffee, the photo wall and notes before the exam (interaction recs 24, 90, 88): a friend tells you their
// order on the third friendly talk and later you can bring it; a photo lands on the squad room wall; in the last days
// before the exam you can leave classmates a note
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:8765/academy/?mock&skiptitle');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 3000, calls: 30, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 2 }, cash: 50 })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 }); await a.waitForTimeout(1500);
  const clear = () => a.evaluate(() => { window.__pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); window.__pc.late.unpause(); });
  const finish = async () => { for (let i = 0; i < 12 && await a.evaluate(() => document.getElementById('dlg').classList.contains('on')); i++) { await a.evaluate(() => { const d = document.getElementById('dlg'), x = d.querySelector('.dlgOpts [data-k="0"]'); if (x) x.click(); else d.click(); }); await a.waitForTimeout(300); } };
  await clear();
  // coffee: three friendly talks, then the order; a few shifts later, bring it
  const r0 = await a.evaluate(() => { const pc = window.__pc, r = pc.regs.find((x) => x.n && !x.n.cat && !x.n.las); if (!r) return null; pc.S.npc[r.n.id] = 3; window.__r = r; return r.n.id; }); if (!r0) errs.push('no regular on the street');
  let order = null; for (let k = 0; k < 4 && r0 && !order; k++) { await clear(); await a.evaluate(() => { const pc = window.__pc; pc.late.clearTalked && pc.late.clearTalked(); pc.npcTalk(window.__r); }); await a.waitForTimeout(300); await finish(); order = await a.evaluate((id) => ((window.__pc.S.coffee || {})[id] || {}).order, r0); }
  console.log('order', order); if (r0 && !order) errs.push('a friend never told you their order');
  if (order) { const t0 = await a.evaluate((id) => [window.__pc.S.npc[id], window.__pc.S.cash], r0); let t1 = t0; for (let k = 0; k < 4 && t1[0] === t0[0]; k++) { await clear(); await a.evaluate((id) => { const pc = window.__pc; pc.S.coffee[id].last = -9; pc.late.clearTalked(); pc.npcTalk(window.__r); }, r0); await a.waitForTimeout(300); await finish(); t1 = await a.evaluate((id) => [window.__pc.S.npc[id], window.__pc.S.cash], r0); } /* a regular's own story can take a talk first */
    console.log('trust and cash', JSON.stringify(t0), '->', JSON.stringify(t1)); if (!(t1[0] > t0[0]) || t1[1] !== t0[1] - 4) errs.push('bringing the coffee did not land'); }
  // photo wall and exam notes
  await clear(); await a.evaluate(() => { const pc = window.__pc; pc.S.wall = [{ src: 'data:image/gif;base64,R0lGODlhAQABAAAAACw=', sh: 1, d: 'Central District' }]; pc.CAL.left = () => 2; pc.late.SROOM.open(); });
  await a.waitForSelector('#modal:not([hidden]) .srWall figure', { timeout: 4000 }).catch(() => errs.push('the photo wall did not show'));
  for (let r = 0; r < 10 && await a.evaluate(() => { const v = document.querySelector('.rv [data-a="keep"]'); if (v) v.click(); return !!document.querySelector('.rv'); }); r++) await a.waitForTimeout(300); /* a loot reveal held through the scene lands when it ends: keep it first, as a player would */
  const nb = await a.$('.srNotes [data-n]'); if (!nb) errs.push('no notes before the exam'); else { await nb.click(); await a.waitForTimeout(300); const sent = await a.evaluate(() => Object.keys(window.__pc.S.exNotes || {}).length); if (sent !== 1) errs.push('the note was not left'); }
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();

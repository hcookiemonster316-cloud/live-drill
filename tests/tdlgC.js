// dialogue, third batch (dialogue recs D2, D5, D26, D1; interaction rec 28): stance chips with a regular, the one they
// prefer builds trust; a joke locked after a rough call; cutting in on an angry line mid-sentence
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:8765/academy/?mock&skiptitle');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 3000, calls: 30, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 2 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 }); await a.waitForTimeout(1500);
  await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); pc.late.unpause(); });
  const tapAll = () => a.evaluate(async () => { const d = document.getElementById('dlg'); for (let i = 0; i < 80 && !d.hidden; i++) { const ch = [...d.querySelectorAll('.dlgOpts [data-k]:not([disabled])')].pop(); if (ch) ch.click(); else d.click(); await new Promise((r) => setTimeout(r, 100)); } });
  const toChoice = (re) => a.evaluate(async (src) => { const re = new RegExp(src), d = document.getElementById('dlg'); for (let i = 0; i < 30 && !d.hidden; i++) { if ([...d.querySelectorAll('.dlgOpts [data-k]')].some((b) => re.test(b.textContent))) return true; d.click(); await new Promise((r) => setTimeout(r, 150)); } return false; }, re.source);
  // stance with a regular they like
  const st = await a.evaluate(async () => { const pc = window.__pc, r = pc.regs.find((x) => x.n && pc.NPCS.some((n) => n.id === x.n.id) && !x.n.cat); if (!r) return 'no regular'; pc.S.recentG = ['D']; pc.S.npc[r.n.id] = 1; pc.late.clearTalked(); pc.late.npcTalk(r); window.__rid = r.n.id; return [r.n.id, pc.late.stancePref(r.n.id)]; });
  if (!Array.isArray(st)) errs.push(st); else {
    if (!await toChoice(/How's it going/)) errs.push('never reached the regular\'s choices');
    const ui = await a.evaluate(() => [!!document.querySelector('.dlgStance'), [...document.querySelectorAll('.dlgOpts [data-k]')].filter((b) => b.disabled && /joke/i.test(b.textContent)).length, (document.querySelector('.lockWhy') || {}).textContent]);
    console.log('ui', JSON.stringify(ui)); if (!ui[0]) errs.push('no stance chips with a regular'); if (ui[1] !== 1) errs.push('the joke was not locked after a rough call');
    if (process.env.SHOT) await a.screenshot({ path: process.env.SHOT });
    await a.evaluate((p) => document.querySelector('.dlgStance [data-st="' + p + '"]').click(), st[1]); await a.evaluate(() => [...document.querySelectorAll('.dlgOpts [data-k]')].find((b) => /How's it going/.test(b.textContent)).click()); await a.waitForTimeout(300);
    const got = await a.evaluate((id) => [window.__pc.S.stance[id], window.__pc.S.npc[id]], st[0]); console.log('stance', JSON.stringify(got)); if (got[0] !== st[1] || got[1] !== 2) errs.push('the stance they prefer did not build trust');
    await tapAll(); }
  // cut in on an angry line
  await a.evaluate(() => { const pc = window.__pc; pc.S.recentG = []; pc.dialogue([['castillo', 'What the hell were you thinking out there, leaving your cover behind like that, on a call with a known runner?'], ['choice', [{ t: 'I know. It won\'t happen again.' }, { t: 'I had a reason.' }]]], () => {}); });
  await a.waitForSelector('.dlgCut', { timeout: 4000 }).catch(() => errs.push('no Cut in button on a long line before a choice'));
  await a.evaluate(() => { const c = document.querySelector('.dlgCut'); if (c) c.click(); }); await a.waitForTimeout(300); const ct = await a.evaluate(() => [(window.__pc.S.stat || {}).cutGood, !!document.querySelector('.dlgOpts [data-k]')]); if (ct[0] !== 1 || !ct[1]) errs.push('cutting in on an angry line did not count or did not jump to the choice: ' + ct);
  await tapAll();
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();

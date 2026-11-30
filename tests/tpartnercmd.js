// partner commands (interaction rec 10): with a partner on a call you can send them to one job; a trusted partner who
// takes the witness narrows the first question; you can always keep them with you
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:8765/academy/?mock&skiptitle');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 3000, calls: 30, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 2 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 }); await a.waitForTimeout(1500);
  const r = await a.evaluate(() => { const pc = window.__pc, pt = pc.VAR.partner(); if (!pt) return { pt: null }; const out = { pt: pt.id, n: 0, opts: 0, keep: false, drops: 0 }; const oldR = Math.random;
    for (let i = 0; i < 40; i++) { const qs = [{ stem: 'x', opts: ['a', 'b', 'c', 'd'], c: 1 }], c = { title: 'Noise' }; const ch = pc.late.partnerCmd(c, 'castillo', qs); if (!ch) continue; out.n++; out.opts = ch[1].length; out.keep = /Keep|Stay with me/.test(ch[1][3].t); ch[1][0].fx(); if (qs[0].opts.length === 3 && qs[0].opts[qs[0].c] === 'b') out.drops++; }
    return out; });
  console.log('partner', JSON.stringify(r)); if (!r.pt) console.log('no partner on this save; skipping'); else { if (!r.n) errs.push('no partner command offered in 40 calls'); if (r.opts !== 4 || !r.keep) errs.push('the partner choice lacks its four options'); if (!r.drops) errs.push('a witness taken never narrowed a question'); }
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();

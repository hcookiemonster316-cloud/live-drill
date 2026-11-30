// one watches, one talks; everyone on a post (interaction recs 91, 93): with a cover unit on scene, the tell comes
// with their name and a longer window; a special shift gives each other cadet a post that checks in on the radio
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:8765/academy/?mock&skiptitle');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 3000, calls: 30, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'vo', tutDone: 1, story: { 0: 2 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 }); await a.waitForTimeout(1500);
  await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); pc.late.unpause(); });
  // a de-escalation with Pike covering
  await a.evaluate(() => { const pc = window.__pc, e = pc.DE.ENCOUNTERS[0]; pc.DE.start({ deesc: e.id, coop: 'Pike', title: e.title }, () => {}); pc.DE.tellNow(); }); await a.waitForTimeout(300);
  const w = await a.evaluate(() => { const t = document.querySelector('.deTell'); return t ? [t.className, t.textContent.slice(0, 60)] : null; }); console.log('tell', JSON.stringify(w)); if (!w || !/watched/.test(w[0]) || !/Pike is watching/.test(w[1])) errs.push('the cover unit did not call the tell');
  await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); pc.late.unpause(); });
  // a special shift: four posts, a check-in on the radio
  const sp = await a.evaluate(async () => { const pc = window.__pc, k = Object.keys(pc.SPEC.SPECIAL)[0]; pc.SPEC.start(k); const cur = pc.SPEC.cur; if (!cur) return 'no shift'; cur.postT = 0; pc.SPEC.tick(0.1, -99, -99); return [cur.posts.length, cur.posts.map((p) => p.who), pc.late.feed.slice(-3).map((x) => x.join(': ')).join(' | ')]; });
  console.log('posts', JSON.stringify(sp)); if (!Array.isArray(sp) || sp[0] < 3 || !/post at/.test(sp[2])) errs.push('the special shift did not put others on posts');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();

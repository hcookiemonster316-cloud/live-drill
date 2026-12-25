// tap a meter to see what filled it (mechanics item 1): awards, a fact learned, morale and trust each land in their
// meter's log with where and when; a tap on the rank line, the facts ring, morale or the explored chip opens one small
// card with the last five (newest first) and Your Path's next step; a second tap or a tap elsewhere closes it; the
// morale tap no longer opens the daily card; the "what paid" line says once that the card is a tap away
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: +process.env.VW || 1100, height: +process.env.VH || 760 }, hasTouch: !!process.env.VW, isMobile: !!process.env.VW }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:8765/academy/?mock&skiptitle&calm&seed=5');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 99 }, morale: 50, cfg: { callCine: false } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {});
  await a.waitForFunction(() => window.__pc && window.__pc.W && window.__pc.REW && window.__pc.REW.MT, null, { timeout: 30000 }); await a.waitForTimeout(1500);
  await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); pc.late.unpause(); });
  // fill the meters
  const hinted = await a.evaluate(async () => { const pc = window.__pc, w = (ms) => new Promise((r) => setTimeout(r, ms)); pc.award(10, 'call cleared'); await w(2200); pc.award(20, 'report filed · Harbor St'); await w(2200); pc.award(12, 'disturbance call'); /* one kind of work: no variety bonus reveal over the cards */
    const t0 = (document.querySelector('.rwLine') || {}).textContent || ''; await w(1500); const t = t0 + ' | ' + (document.querySelector('.rwLine') || {}).textContent || ''; const ids = pc.factIds([pc.W.D.lessons[0]]), id = ids.find((x) => !(pc.S.facts || {})[x]); pc.S.facts[id] = 1; pc.S.newFact = (pc.S.newFact || 0) + 1;
    pc.S.morale = 58; pc.S.trust[pc.W.did] = (pc.S.trust[pc.W.did] || 50) + 4; await w(1300); return t; });
  if (!/disturbance call/.test(hinted.split(' | ')[0])) errs.push('the line did not say what paid first: ' + hinted);
  if (!/(tap|click) to see what filled it/.test(hinted)) errs.push('the "what paid" line did not say the card is a tap away: ' + hinted);
  const lg = await a.evaluate(() => { const L = window.__pc.REW.MT.log(); return { rp: L.rp.map((r) => r[2]), at: L.rp.map((r) => r[3]), facts: L.facts.length, morale: L.morale.map((r) => r[1]), trust: L.trust.map((r) => r[1]) }; });
  console.log('log', JSON.stringify(lg));
  if (lg.rp.length < 3) errs.push('awards did not land in the RP log: ' + lg.rp);
  if (!lg.at.every((x) => x)) errs.push('an RP row has no place: ' + lg.at);
  if (lg.facts !== 1) errs.push('the fact learned is not in the facts log: ' + lg.facts);
  if (!lg.morale.some((d) => d >= 8)) errs.push('the morale rise is not in its log: ' + lg.morale);
  if (!lg.trust.some((d) => d >= 4)) errs.push('the trust rise is not in its log: ' + lg.trust);
  // tap each meter
  const tap = (sel) => a.evaluate((s) => { const e = document.querySelector(s); if (!e) return 'no ' + s; e.click(); const c = document.querySelector('.mtCard'); if (!c) return null; const r = c.getBoundingClientRect(); return { k: c.dataset.k, rows: [...c.querySelectorAll('li b')].map((x) => x.textContent), small: [...c.querySelectorAll('li small')].map((x) => x.textContent), next: (c.querySelector('.mtNext') || {}).textContent || '', inView: r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight }; }, sel);
  const rp = await tap('.hMe .hId'); console.log('rp card', JSON.stringify(rp));
  if (!rp || rp.k !== 'rp') errs.push('tapping the rank line did not open its card');
  else { if (rp.rows[0] !== 'Disturbance call' || rp.rows.indexOf('Report filed') < 0 || rp.rows.length > 5) errs.push('the RP card is not newest first or lost a row: ' + rp.rows); if (!/ago|just now/.test(rp.small[0])) errs.push('the RP card does not say when: ' + rp.small[0]); if (!rp.next) errs.push('no next step on the card'); if (!rp.inView) errs.push('the RP card runs off screen'); }
  if (process.env.SHOT) { await a.waitForTimeout(300); await a.screenshot({ path: process.env.SHOT }); }
  const again = await a.evaluate(() => { document.querySelector('.hMe .hId').click(); return !!document.querySelector('.mtCard'); }); if (again) errs.push('a second tap did not close the card');
  const fc = await tap('#hMast'); if (!fc || fc.k !== 'facts' || !/^Lesson/.test(fc.rows[0] || '')) errs.push('the facts card does not show the fact learned: ' + JSON.stringify(fc));
  const mo = await tap('#offHud > span[title="Morale"]'); if (!mo || mo.k !== 'morale') errs.push('tapping morale did not open its card: ' + JSON.stringify(mo));
  const daily = await a.evaluate(() => !document.getElementById('modal').hidden); if (daily) errs.push('the morale tap also opened the daily card');
  const tr = await tap('#hExp'); if (!tr || tr.k !== 'trust') errs.push('tapping the explored chip did not open the trust card: ' + JSON.stringify(tr));
  // phones have no trust chip: the rank card carries the district's trust line, and the line opens the trust card
  const ph = await a.evaluate(() => { document.querySelectorAll('.mtCard').forEach((x) => x.remove()); window.__pc.REW.MT.close(); const hx = document.getElementById('hExp'); hx.style.display = 'none'; document.querySelector('.hMe .hId').click(); const c = document.querySelector('.mtCard'), t = c && c.querySelector('.mtTrust'); const out = { line: t ? t.innerText.replace(/\n+/g, ' | ') : null }; if (t) { t.click(); const c2 = document.querySelector('.mtCard'); out.k = c2 && c2.dataset.k; out.n = document.querySelectorAll('.mtCard').length; } hx.style.display = ''; window.__pc.REW.MT.close(); return out; });
  console.log('phone trust line', JSON.stringify(ph)); if (!ph.line || !/trust \d+\/100/.test(ph.line)) errs.push('no trust line on the rank card without the chip: ' + JSON.stringify(ph)); else if (ph.k !== 'trust' || ph.n !== 1) errs.push('the trust line did not open the trust card in place: ' + JSON.stringify(ph));
  const desk = await a.evaluate(() => { document.querySelector('.hMe .hId').click(); const has = !!document.querySelector('.mtCard .mtTrust'); window.__pc.REW.MT.close(); return has; }); if (desk) errs.push('the trust line shows beside the trust chip');
  if (process.env.SHOT2) { await a.waitForTimeout(300); await a.screenshot({ path: process.env.SHOT2 }); }
  const off = await a.evaluate(() => { document.getElementById('view').dispatchEvent(new MouseEvent('click', { bubbles: true })); return !!document.querySelector('.mtCard'); }); if (off) errs.push('a tap elsewhere did not close the card');
  // saved: the log survives a reload
  const kept = await a.evaluate(() => { window.__pc.S.mlog = window.__pc.S.mlog; return JSON.parse(localStorage.getItem('patrolcity:v1')).mlog; }).catch(() => null);
  if (!kept || !kept.rp || !kept.rp.length) errs.push('the meter log is not saved');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();

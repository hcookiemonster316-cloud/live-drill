// status that counts (mechanics item 226): Respond, a copy, a clean on-scene key-up and back in service each count as a
// clean status; a muddled or missed on-scene call counts against; a copy says the tally where you pressed it; 85% over
// four or more makes backup roll sooner and from closer; dispatch reads the tally back at end of watch
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:8765/academy/?mock&skiptitle&calm&seed=6');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 3000, calls: 30, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 2 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W && window.__pc.WV(), null, { timeout: 30000 }); await a.waitForTimeout(1500);
  await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); pc.late.unpause(); pc.VAR.wantPair = () => false; pc.holdCalls(9999); pc.S.rdisc = null; });
  const r0 = await a.evaluate(() => { const SW = window.__pc.SW; return { wait: SW.bkWait(), far: SW.bkFar() }; });
  // a copy: the chip says the tally
  const chip = await a.evaluate(async () => { const pc = window.__pc; pc.late.ackChip('Copy', () => {}); await new Promise((r) => setTimeout(r, 300)); const c = document.querySelector('.ackChip'); if (!c) return 'no chip'; c.click(); await new Promise((r) => setTimeout(r, 60)); return (document.querySelector('.ackChip.sent') || {}).textContent || 'gone'; });
  console.log('chip', chip); if (!/Sent · 1 clean/.test(chip)) errs.push('a copy does not say the tally: ' + chip);
  // en route, back in service, a clean on-scene key-up, then a muddled one
  const r = await a.evaluate(async () => { const pc = window.__pc, WV = pc.WV(), w = (ms) => new Promise((r) => setTimeout(r, ms)); WV.emit('accept', {}); WV.emit('call', {}, { choices: [] });
    const key = async (good) => { for (let k = 0; k < 3; k++) { pc.late.radioReport({ where: 'Main and 3rd' }); if (document.querySelector('.rrCard')) break; } const btn = [...document.querySelectorAll('.rrCard button')].find((x) => (good ? /on scene at/ : /^On scene\.$/).test(x.textContent)); if (!btn) return false; btn.click(); await w(50); return true; };
    const k1 = await key(true), wait = pc.SW.bkWait(), far = pc.SW.bkFar(), k2 = await key(false); return { k1, k2, rd: Object.assign({}, pc.SW.rd), wait, far, wait2: pc.SW.bkWait() }; });
  console.log('tally', JSON.stringify(r), 'before', JSON.stringify(r0));
  if (!r.k1 || !r.k2) errs.push('the on-scene key-up card did not come up');
  if (r.rd.n !== 5 || r.rd.ok !== 4 || r.rd.miss !== 1) errs.push('the statuses were not counted: ' + JSON.stringify(r.rd));
  if (!(r0.wait > r.wait && r0.far > r.far)) errs.push('four clean statuses did not bring backup sooner: ' + JSON.stringify([r0, r]));
  if (r.wait2 !== r0.wait) errs.push('80% still counted as sharp: ' + r.wait2);
  const end = await a.evaluate(() => window.__pc.WV().emit('end').join('')); const row = (end.match(/Radio discipline[^<]*/) || [''])[0]; console.log('end row', row);
  if (!/4 of 5 statuses clean \(80%\)/.test(row) || !/Dispatch: /.test(end)) errs.push('dispatch did not read the tally back at end of watch: ' + row);
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();

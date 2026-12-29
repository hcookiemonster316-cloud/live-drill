// covers academy/home.js, academy/cartalk.js, academy/storycine.js (satisfaction 256, split from thome.js by Journey23 so
// neither half nears the runner's cap): the drawing on the dash as a player walks it: a seeded boot riding with Walsh at
// trust 60 with the call home heard two shifts back, the chip, the car's stage with the drawing on the dash (nothing else
// over it), a walk-away mid-talk that comes back ("Anyway. The lighthouse."), the talk to the end, and +3 trust flying to
// the partner's pips as the stage wipes out; in the rain (drops on the glass, the wipers). Shots: $SHOTS/$SHOTP_home_<dev>*.png.
const url = require('url'), path = require('path');
setTimeout(() => play([]), 0);

// ---------- the path, played ----------
const { chromium } = require('playwright');
const PORT = process.env.PORT || 8765, SH = process.env.SHOTS || __dirname, TAG = process.env.SHOTP || 'j25';
async function play() { const b = await chromium.launch(); const out = []; const _p = out.push.bind(out); out.push = (x) => { console.error(x); return _p(x); }; for (const dev of (process.env.DEV || 'desk').split(',')) { const ph = dev === 'phone';
  const ctx = await b.newContext({ viewport: ph ? { width: 390, height: 844 } : { width: 1280, height: 800 }, deviceScaleFactor: ph ? 2 : 1, isMobile: ph, hasTouch: ph }); const a = await ctx.newPage(); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:' + PORT + '/academy/?mock&skiptitle&ctalk&seed=7&calm');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 3000, calls: 30, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 2 }, cfg: { rideWith: 'walsh' }, pmem: { walsh: { t: 60, log: [] } } })));
  const boot = async () => { await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W && window.__pc.late && window.__pc.late.CT, null, { timeout: 30000 }); await a.waitForTimeout(1200); await clean(); await a.evaluate(() => window.__pc.dropCall()); await a.click('#bCar').catch(() => {}); await a.waitForTimeout(800); };
  const clean = () => a.evaluate(() => { const pc = window.__pc; const m = document.getElementById('modal'); if (m && !m.hidden && !document.querySelector('.stage')) pc.closeModal && pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); if (pc.curCall && !pc.curCall.accepted) pc.dropCall(); pc.holdCalls && pc.holdCalls(30); });
  const chipWait = async (n) => { for (let i = 0; i < n; i++) { await clean(); const c = await a.evaluate(() => (document.querySelector('.ctChip:not(.in) , .ctChip') || {}).textContent || ''); if (c && !/^[^\w]*"/.test(c)) return c; await a.waitForTimeout(500); } return ''; };
  const S = () => a.evaluate(() => { const pc = window.__pc; return { sh: pc.MEM.shiftNo, heard: Object.keys(pc.S.ctHeard || {}).filter((k) => /^home_/.test(k)).map((k) => k + '@' + pc.S.ctHeard[k]).join(' '), t: pc.S.pmem.walsh.t }; });
  // the call home was two shifts ago
  await a.evaluate(() => { const s = JSON.parse(localStorage.getItem('patrolcity:v1')); s.ctHeard = { home_walsh_call: -2 }; localStorage.setItem('patrolcity:v1', JSON.stringify(s)); });
  await boot(); await a.evaluate(() => { const F = window.__pc.FX; if (F) F.rain = 1; }); /* in the rain: drops gather on the glass and the wipers sweep them */ let c = await chipWait(160); const s3 = await S(); out.push(dev + ' shift ' + s3.sh + ' chip: ' + c); if (!/taped to the dash/.test(c)) errs.push('no drawing chip two shifts after the call: ' + c);
  const busy = await a.evaluate(() => [...document.querySelectorAll('.ctChip,.pageChip,.wordChip,.ackChip,.usePrompt')].filter((e) => e.getClientRects().length && getComputedStyle(e).opacity > .1).map((e) => e.className + ':' + e.textContent.slice(0, 30)));
  out.push(dev + ' chips on screen with it: ' + JSON.stringify(busy));
  await a.click('.ctChip'); await a.waitForSelector('.brief.sc.stage', { timeout: 8000 }).catch(() => errs.push('no stage opened for the drawing')); await a.waitForTimeout(1600);
  const cover = await a.evaluate(() => { const st = document.querySelector('.brief.sc.stage'), cs = [...document.querySelectorAll('.ctChip,.pageChip,.wordChip,.ackChip,.homeDraw,#mini,.mapPin')].filter((e) => e.getClientRects().length && getComputedStyle(e).opacity > .1 && +getComputedStyle(e).zIndex > 17).map((e) => e.className || e.id); return { car: !!(window.__pc.SC.stageOn || {}).car, over: cs }; });
  out.push(dev + ' stage: ' + JSON.stringify(cover)); if (!cover.car) errs.push('the drawing was not staged in the car'); if (cover.over.length) errs.push('on top of the moment: ' + cover.over.join(','));
  await a.screenshot({ path: SH + '/' + TAG + '_home_' + dev + '.png' });
  const t0 = (await S()).t; let said = []; for (let i = 0; i < 80; i++) { const st = await a.evaluate(() => { const d = document.getElementById('dlg'); return d.hidden ? null : d.textContent.slice(0, 400); }); if (st === null) break; if (said[said.length - 1] !== st) said.push(st); if (/little figure/.test(st) && !said.shot) { said.shot = 1; await a.waitForTimeout(900); await a.screenshot({ path: SH + '/' + TAG + '_home_' + dev + '_b.png' }); }
    if (/drew the lighthouse/.test(st) && !said.two) { said.two = 1; await a.waitForTimeout(500); await a.screenshot({ path: SH + '/' + TAG + '_home_' + dev + '_talk.png' }); }
    if (/drew the lighthouse/.test(st) && !said.left) { said.left = 1; /* walk away mid-talk: it comes back next time from there, the drawing on the dash again */
      for (let k = 0; k < 2; k++) { await a.evaluate(() => document.querySelector('#dlg .dlgLeave').click()); await a.waitForTimeout(250); } await a.waitForFunction(() => document.getElementById('dlg').hidden, null, { timeout: 8000 }).catch(() => {});
      const cut = await a.evaluate(() => [window.__pc.S.ctHomeAt, !!window.__pc.SC.stageOn, document.getElementById('dlg').hidden, (document.querySelector('#dlg .dlgLeave') || {}).textContent, (document.querySelector('#dlg .dlgLeave') || {}).hidden]); out.push(dev + ' left mid-talk: ' + JSON.stringify(cut)); if (!cut[0] || cut[0].key !== 'home_walsh_draw' || !(cut[0].at >= 0)) errs.push('leaving mid-talk did not keep its place');
      const c2 = await chipWait(160); out.push(dev + ' chip again: ' + c2); if (!/Anyway\. The lighthouse/.test(c2)) errs.push('the cut-off drawing did not come back as "Anyway": ' + c2);
      await a.click('.ctChip'); await a.waitForSelector('.brief.sc.stage', { timeout: 8000 }).catch(() => errs.push('no stage when the drawing came back')); await a.waitForTimeout(900);
      const back = await a.evaluate(() => document.getElementById('dlg').textContent); if (!/still taped to the dash/.test(back)) errs.push('the resumed talk did not open on the drawing: ' + back.slice(0, 80)); continue; }
    await a.evaluate(() => { const d = document.getElementById('dlg'), o = d.querySelector('.dlgOpts [data-k]:not([disabled])'); if (o) o.click(); else d.click(); }); await a.waitForTimeout(450); }
  for (let i = 0; i < 40 && !said.fly; i++) { if (await a.evaluate(() => document.querySelectorAll('i.mote.trust').length)) { said.fly = 1; await a.waitForTimeout(250); await a.screenshot({ path: SH + '/' + TAG + '_home_' + dev + '_pay.png' }); } else await a.waitForTimeout(50); }
  await a.waitForTimeout(1200); const s4 = await S(); out.push(dev + ' said ' + said.length + ': ' + said.map((x) => x.slice(0, 50)).join(' | ')); out.push(dev + ' end: ' + JSON.stringify(s4) + ' trust ' + t0 + ' -> ' + s4.t);
  if (!/home_walsh_draw/.test(s4.heard)) errs.push('the drawing did not count as heard'); if (s4.t < t0 + 3) errs.push('the +3 trust did not land'); if (!said.fly) errs.push('no spark flew');
  out.push(dev + (errs.length ? ' ERRORS ' + errs.join(' / ') : ' ok')); await ctx.close(); }
  console.log(out.join('\n')); await b.close(); const bad = out.filter((x) => / ERRORS /.test(x)); console.log(bad.length ? 'ERRORS ' + bad.join(' / ') : 'no errors'); process.exit(bad.length ? 1 : 0); }


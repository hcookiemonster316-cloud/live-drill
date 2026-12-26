// the rest of Onboarding and Accessibility (polish14, onb14.js + a11y14.js): the practice room lists every minigame,
// a run earns a medal (a gold pays once), How to Play's Try it reaches the practice version and the room's button is
// at the top; right-clicking a HUD element explains it and opens its page; the first calls teach one verb each with a
// chip at the end; held Look closely turns off on release; signal sounds chime and caption; story assist cuts a wrong
// link; cuffing assist widens the zone
const { chromium } = require('playwright');
const poll = async (a, fn, arg, ms) => { const t0 = Date.now(); while (Date.now() - t0 < (ms || 15000)) { const v = await a.evaluate(fn, arg); if (v) return v; await a.waitForTimeout(250); } return null; };
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:8765/academy/?mock&skiptitle&seed=5&calm');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 3000, calls: 2, sound: true, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 2 }, stat: { shifts: 2 }, cfg: { rollCall: 'off' } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {});
  await a.waitForFunction(() => window.__pc && window.__pc.W && window.__pr14 && window.__a14, null, { timeout: 40000 });
  await a.evaluate(() => { const pc = window.__pc; pc.holdCalls(999); pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); const bn = document.getElementById('banner'); if (bn) bn.style.visibility = 'hidden'; pc.VAR.wantPair = () => false; pc.late.unpause && pc.late.unpause(); });
  // 444: the room, a run, a medal
  const room = await a.evaluate(() => { window.__pr14.room(); const m = document.getElementById('modal'); return m.querySelectorAll('.prRoom [data-pr]').length; }); console.log('room', room); if (room < 12) errs.push('the practice room has ' + room + ' minigames');
  const med = await a.evaluate(() => { const P = window.__pr14; P.result('cuffs', true); const m1 = P.medal('cuffs'); P.result('cuffs', true); P.result('cuffs', true); return [m1, P.medal('cuffs'), P.X.m.cuffs.paid]; }); console.log('medals', JSON.stringify(med)); if (med[0] !== 2 || med[1] !== 3 || !med[2]) errs.push('medals did not climb to gold: ' + med);
  if (!(await poll(a, () => (window.__pc.S.ledger || []).some((r) => Array.isArray(r) && /Practice room gold/.test(r[3])), null, 15000))) errs.push('a first gold did not pay');
  await a.evaluate(() => window.__pc.closeModal());
  const cuff = await a.evaluate(async () => { window.__pr14.run('cuffs'); await new Promise((r) => setTimeout(r, 400)); const z = document.querySelector('.cuffG .cgZ'); const w0 = z && parseFloat(z.style.width); document.querySelector('.cuffG') && document.querySelector('.cuffG').remove(); window.__pc.S.cfg.cuffAssist = true; window.__pc.late.cuffGame(() => {}); await new Promise((r) => setTimeout(r, 400)); const z2 = document.querySelector('.cuffG .cgZ'); const w1 = z2 && parseFloat(z2.style.width); document.querySelectorAll('.cuffG').forEach((x) => x.remove()); window.__pc.S.cfg.cuffAssist = false; return [w0, w1]; });
  console.log('cuff zone', JSON.stringify(cuff)); if (!(cuff[0] > 0)) errs.push('the practice room did not open the cuffing game'); if (!(cuff[1] > cuff[0])) errs.push('cuffing assist did not widen the zone');
  // 439: Try it from a page goes to practice; the room's button sits at the top of How to Play
  const ht = await a.evaluate(async () => { const pc = window.__pc; pc.late.HOWTO.open(null, 'casings'); await new Promise((r) => setTimeout(r, 600)); const m = document.getElementById('modal'); const tb = !!m.querySelector('.prRoomBtn'); const tr = m.querySelector('.htE[data-k="casings"] .htTry, [data-try="casings"]'); return [tb, !!tr]; });
  console.log('how to play', JSON.stringify(ht)); if (!ht[0]) errs.push('no Practice room button in How to Play'); if (!ht[1]) errs.push('the casings page has no Try it');
  await a.evaluate(() => window.__pc.closeModal());
  // 443: right-click explains a HUD element and opens its page
  const tip = await a.evaluate(async () => { const el = document.getElementById('hClock'); el.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 10, clientY: 10 })); await new Promise((r) => setTimeout(r, 100)); const t = document.querySelector('.hudTip'); if (!t) return null; const txt = t.textContent; t.querySelector('button').click(); await new Promise((r) => setTimeout(r, 600)); return [txt, !!document.querySelector('#modal .htE.open[data-k="arc"], #modal .htE[data-k="arc"]')]; });
  console.log('tip', JSON.stringify(tip)); if (!tip) errs.push('right-clicking the clock explained nothing'); else if (!tip[1]) errs.push('the tip did not open the clock\'s page');
  await a.evaluate(() => window.__pc.closeModal());
  // 447: a call's verb is named on accept and learned on clear
  const vb = await a.evaluate(() => { const pc = window.__pc, w = pc.WV(), c = { title: 'Loose dog in the park', where: 'Bay St', prio: 3 }; window.__rl = ''; const L = pc.late, r0 = L.radio; L.radio = (wh, m) => { window.__rl += ' | ' + wh + ': ' + m; return r0(wh, m); }; w.emit('accept', c); w.emit('call', c); return [c.o14v, pc.S.onb14.w.look]; });
  console.log('verb', JSON.stringify(vb)); if (vb[0] !== 0 || !vb[1]) errs.push('the first call did not teach look first');
  if (!(await poll(a, () => { if (window.__pc.flush) window.__pc.flush(); return /look before you say a word/.test(window.__rl) && [...document.querySelectorAll('.ackChip')].some((x) => /Learned: Look first/.test(x.textContent)); }, null, 30000))) errs.push('no verb line or no Learned chip: ' + (await a.evaluate(() => window.__rl.slice(-200))));
  // 454: held Look closely turns off on release
  await a.evaluate(async () => { const pc = window.__pc; pc.closeModal(); document.querySelectorAll('.ackChip').forEach((x) => x.remove()); pc.S.cfg.lookHold = true; const L = await pc.ia.loadLook(); if (L.on) L.toggle(); });
  await a.keyboard.down('v'); const on1 = await poll(a, () => window.__pc.ia.LOOK && window.__pc.ia.LOOK.on, null, 3000); await a.waitForTimeout(300); await a.keyboard.up('v'); await a.waitForTimeout(300);
  const lk = [!!on1, await a.evaluate(() => { const L = window.__pc.ia.LOOK, o = !!(L && L.on); if (o) L.toggle(); window.__pc.S.cfg.lookHold = false; return o; })];
  console.log('hold', JSON.stringify(lk)); if (!Array.isArray(lk) || lk[0] !== true || lk[1] !== false) errs.push('held Look closely did not follow the press: ' + JSON.stringify(lk));
  // 455: a chime and a caption for the study ping
  const sg = await a.evaluate(async () => { const pc = window.__pc; Object.assign(pc.S.cfg, { sigSnd: true, captions: true }); const st0 = (pc.S.stat || {}).sigSnd || 0; const el = document.createElement('button'); el.className = 'fPing'; document.body.appendChild(el); await new Promise((r) => setTimeout(r, 150)); el.remove(); const c = document.querySelector('.sndCap'); return [((pc.S.stat || {}).sigSnd || 0) - st0, c && c.textContent]; });
  console.log('signal', JSON.stringify(sg)); if (sg[0] !== 1) errs.push('the study ping made no sound'); if (!/chime/.test(sg[1] || '')) errs.push('the chime was not captioned');
  // 465: story assist cuts a wrong link
  const sa = await a.evaluate(async () => { const M = await import('/academy/mechk.js'), pc = window.__pc; pc.S.cfg.storyAssist = true; const box = document.createElement('div'); box.innerHTML = '<span data-ni="0">a</span><span data-ni="1">b</span><span data-ni="2">c</span>'; document.body.appendChild(box);
    const notes = [{ row: 'car', val: 'red', src: 'Ann (heard)', bad: 1 }, { row: 'car', val: 'red', src: 'Bo' }, { row: 'car', val: 'red', src: 'Cy' }], sp = {}; M.drawLink(box, { H: { S: pc.S, award: () => {}, stat: () => {} }, sp, notes, esc: (x) => x });
    const bar = box.querySelector('.mkLink'), out = [sp.cut.length, bar ? bar.textContent : '', !!box.querySelector('.mkSure')]; box.remove(); pc.S.cfg.storyAssist = false; return out; });
  console.log('assist', JSON.stringify(sa)); if (sa[0] < 1 || !/Bo and Cy/.test(sa[1]) || !sa[2]) errs.push('story assist did not cut the wrong link and light the right one');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();

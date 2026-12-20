// never a black screen (owner's phone report, 2026-12-20: the whole game went black on an Android phone). Every veil that
// covers the street must clear itself: a scene whose frame throws ends instead of freezing on its black fade-up; a scene
// stage left behind by a talk that's gone is taken down; the district loading card lifts even when the frames that lift
// it never come; the painted canvases the GPU let go of in the background are repainted on the way back; hiding the page
// saves. After each, the street is drawn again (the middle of the screen isn't black) and nothing covers it.
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const errs = [];
  const ctx = await b.newContext({ viewport: { width: 412, height: 743 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }); const a = await ctx.newPage(); a.on('pageerror', (e) => { if (!/boom/.test(e.message)) errs.push(e.message); });
  await a.goto('http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=3&cards');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-19', home: 0, unlocked: [0, 1], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 99 }, cfg: { stage: 'full' } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.click('#mDone').catch(() => {});
  await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 60000 });
  const settle = async () => { for (let i = 0; i < 16; i++) { await a.evaluate(() => { const pc = window.__pc; const jp = [...document.querySelectorAll('button')].find((x) => /^Just patrol$/.test(x.textContent.trim())); if (jp) jp.click(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); try { pc.closeModal(); pc.late.unpause(); } catch (e) {} }); await a.waitForTimeout(150); } };
  await settle();
  // the street is drawn: the middle of the screen has the city's colors, not black, and no full-screen piece is on top
  const street = async (what) => { await a.waitForTimeout(700); const r = await a.evaluate(() => { const els = document.elementsFromPoint(innerWidth / 2, innerHeight / 2), top = els.find((e) => { if (e === document.body || e === document.documentElement) return false; const cs = getComputedStyle(e); if (+cs.opacity < .5 || cs.visibility === 'hidden' || /rgba\(0, 0, 0, 0\)|transparent/.test(cs.backgroundColor) && !/brief|ld\b/.test(e.className)) return false; const r = e.getBoundingClientRect(); return r.width >= innerWidth * .95 && r.height >= innerHeight * .95 && e.id !== 'view'; });
      return { cover: top ? (top.id || top.className) : '', stage: document.body.classList.contains('stageOn'), brief: !!document.querySelector('.brief'), ld: !document.getElementById('ld').hidden }; });
    const buf = await a.screenshot({ clip: { x: 156, y: 321, width: 100, height: 100 } });
    const px = await a.evaluate(async (b64) => { const im = new Image(); im.src = 'data:image/png;base64,' + b64; await im.decode(); const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, c.width, c.height).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += d[i] + d[i + 1] + d[i + 2]; return s / (d.length / 4) / 3; }, buf.toString('base64'));
    console.log(what.padEnd(26), JSON.stringify(r), 'mean', Math.round(px)); if (px < 14) errs.push(what + ': the middle of the screen is black (mean ' + Math.round(px) + ')'); if (r.cover || r.stage || r.brief || r.ld) errs.push(what + ': still covered ' + JSON.stringify(r)); };
  await street('start');
  // 1. a scene whose frame throws ends (it used to freeze on the black fade-up)
  await a.evaluate(() => { const pc = window.__pc; window.__sd = null; pc.SC._run('tblack', 'hope', [{ d: 3, draw: (g, t) => { g.fillStyle = '#000'; g.fillRect(0, 0, 640, 360); if (t > .25) throw new Error('boom'); } }, { d: 3, draw: (g) => { g.fillStyle = '#000'; g.fillRect(0, 0, 640, 360); } }], (s) => { window.__sd = s; }); });
  await a.waitForFunction(() => window.__sd !== null, null, { timeout: 6000 }).catch(() => errs.push('a scene whose frame threw never ended'));
  await street('scene that threw');
  // 2. a stage with no talk behind it comes down by itself
  await a.evaluate(() => { const pc = window.__pc; window.__stg = pc.SC.stage({ kind: 'plaza', at: 'Founders Plaza' }); });
  const up = await a.evaluate(() => document.body.classList.contains('stageOn')); if (!up) errs.push('the test stage did not open');
  await a.waitForFunction(() => !document.body.classList.contains('stageOn') && !document.querySelector('.brief.stage'), null, { timeout: 6000 }).catch(() => errs.push('an orphaned scene stage stayed up'));
  await street('orphaned stage');
  // a stage that belongs to a talk stays while the talk is open
  await a.evaluate(() => { const pc = window.__pc; window.__dd = 0; pc.dialogue([['castillo', 'Stay with me on this one. It matters.'], ['castillo', 'All right.']], () => { window.__dd = 1; }, { focus: [pc.P.x + 1, pc.P.y], kicker: 'TEST' }); });
  await a.waitForTimeout(3500); const kept = await a.evaluate(() => ({ dlg: !document.getElementById('dlg').hidden, st: document.body.classList.contains('stageOn') })); console.log('talk with a stage', JSON.stringify(kept)); if (kept.dlg && !kept.st && kept.dlg) console.log('(no stage for this talk: stage setting or place)');
  for (let i = 0; i < 12 && await a.evaluate(() => !window.__dd); i++) { await a.mouse.click(206, 600); await a.waitForTimeout(450); }
  await settle(); await street('after a talk');
  // 3. the loading card lifts when the frames that would lift it never come
  await a.evaluate(() => { const pc = window.__pc, raf = window.requestAnimationFrame; let skip = 1; window.requestAnimationFrame = (f) => (skip-- > 0 ? 0 : raf(f)); try { pc.travel(1); } finally { window.requestAnimationFrame = raf; } });
  const ldUp = await a.evaluate(() => !document.getElementById('ld').hidden); if (!ldUp) errs.push('the loading card did not show (test setup)');
  await a.waitForFunction(() => document.getElementById('ld').hidden, null, { timeout: 15000 }).catch(() => errs.push('the loading card never lifted'));
  const did = await a.evaluate(() => window.__pc.W.did); if (did !== 1) errs.push('the district did not load behind the lifted card: ' + did);
  await settle(); await street('loading card, no frames');
  // 4. back from the background with the GPU's canvases blank: they repaint
  const fx = await a.evaluate(async () => { const pc = window.__pc, V = pc.VEIL, n0 = V.fixed; V.snt.g.clearRect(0, 0, 300, 300); document.dispatchEvent(new Event('visibilitychange')); await new Promise((r) => setTimeout(r, 50)); return { n: V.fixed - n0, why: (V.log[V.log.length - 1] || [])[1], snt: V.snt.g.getImageData(150, 150, 1, 1).data[3] }; });
  console.log('context loss', JSON.stringify(fx)); if (fx.n !== 1 || fx.why !== 'blank' || fx.snt !== 255) errs.push('a blank canvas on the way back was not repaired: ' + JSON.stringify(fx));
  await street('after context loss');
  // 5. hiding the page saves (mobile rec 328)
  const sv = await a.evaluate(async () => { const pc = window.__pc; pc.S.hideMark = 4242; const d = Object.getOwnPropertyDescriptor(Document.prototype, 'hidden'); Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')); delete document.hidden; await new Promise((r) => setTimeout(r, 30)); return JSON.parse(localStorage.getItem('patrolcity:v1') || '{}').hideMark; });
  if (sv !== 4242) errs.push('hiding the page did not save: ' + sv);
  // 6. back after 5 s away mid de-escalation: the moment waits under a "tap to pick it back up" veil, and its clock holds
  const bv = await a.evaluate(async () => { const pc = window.__pc; pc.DE.start({ deesc: 'lockout', where: 'Main St' }, () => {}); await new Promise((r) => setTimeout(r, 1500)); const bar = () => (document.getElementById('deT') || {}).style ? document.getElementById('deT').style.transform : ''; pc.VEIL.hidAt = Date.now() - 5000; document.dispatchEvent(new Event('visibilitychange')); const up = !!document.querySelector('.backV'); const b0 = bar(); await new Promise((r) => setTimeout(r, 1200)); const b1 = bar(); document.querySelector('.backV') && document.querySelector('.backV').click(); await new Promise((r) => setTimeout(r, 100)); const gone = !document.querySelector('.backV') && !document.body.classList.contains('backVeil'); try { pc.DE.end('leave'); } catch (e) {} return { up, held: b0 === b1, gone, b0, b1 }; });
  console.log('back veil', JSON.stringify(bv)); if (!bv.up || !bv.held || !bv.gone) errs.push('the back-from-hidden veil did not hold the de-escalation: ' + JSON.stringify(bv));
  // 7. one shared pause clock (mobile rec 330): hidden time is counted once, for every timed mode that reads it
  const hc = await a.evaluate(async () => { const pc = window.__pc, h0 = pc.heldMs(); Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')); await new Promise((r) => setTimeout(r, 1200)); delete document.hidden; document.dispatchEvent(new Event('visibilitychange')); const h1 = pc.heldMs(); await new Promise((r) => setTimeout(r, 300)); return { held: Math.round(h1 - h0), still: Math.round(pc.heldMs() - h1) }; });
  console.log('pause clock', JSON.stringify(hc)); if (hc.held < 1000 || hc.held > 1600 || hc.still > 50) errs.push('the shared pause clock did not count the hidden time once: ' + JSON.stringify(hc));
  await a.screenshot({ path: 'noblack_end.png' });
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();

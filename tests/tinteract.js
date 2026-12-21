// the action button and the street animations (owner, 2026-12-20: "Can we change the way the player interacts with the
// world around them?" -> Action button; "there should be animations for every interaction"). On a phone one big button
// follows the nearest usable thing: next to a walker it says Talk, a press turns your officer to them with a gesture,
// they turn back and gesture, and their small talk opens; with a call waiting on the CAD card it says Copy and a press
// responds; next to a door it says Enter, the door swings, then you are inside. With nothing near it is empty. It sits
// in the radio button's row and covers no other HUD control.
// covers academy/actbtn.js, academy/interact.js, academy/nearuse.js and academy/icons.js (the verbs' icons)
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const errs = []; const ctx = await b.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 2.625, isMobile: true, hasTouch: true }); const a = await ctx.newPage(); a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=5&doorfx');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 99 }, cfg: { callCine: false, timers: 'off' } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 60000 });
  const clear = async () => { for (let i = 0; i < 30 && !(await a.evaluate(() => document.getElementById('dlg').hidden && document.getElementById('modal').hidden && !document.querySelector('.tCard,.rv') && !window.__pc.dbg().paused && !window.__pc.curCall)); i++) { await a.evaluate(() => { const pc = window.__pc; const rv = document.querySelector('.rv'); if (rv) { const k = rv.querySelector('[data-a="keep"]'); if (k) k.click(); else rv.click(); } /* a loot reveal (an order completed) */ pc.closeModal(); pc.dropCall(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); try { pc.late.unpause(); } catch (e) {} const d = document.getElementById('dlg'); if (!d.hidden) { const l = d.querySelector('.dlgLeave'); if (l) l.click(); else d.click(); } }); await a.waitForTimeout(150); } };
  await clear();
  const verb = () => a.evaluate(() => { const e = document.getElementById('actBtn'); return e && !e.hidden ? (e.classList.contains('idle') ? '' : e.querySelector('.abV').textContent) : null; });
  await a.waitForFunction(() => { const e = document.getElementById('actBtn'); return e && !e.hidden; }, null, { timeout: 8000 }).catch(() => errs.push('no action button on a phone'));
  // nothing near: empty. Stand in an open spot far from everyone
  await a.evaluate(() => { const pc = window.__pc; pc.P.path = []; const far = pc.W.walk.find((t) => pc.peds.concat(pc.citizens, pc.regs).every((p) => Math.hypot(p.x - t[0], p.y - t[1]) > 5) && pc.W.lots.every((l) => !l.door || Math.hypot(l.door[0] - t[0], l.door[1] - t[1]) > 5)); if (far) { pc.P.x = far[0] + .5; pc.P.y = far[1] + .5; } pc.peds.forEach((p) => { p.wait = 0; }); });
  await a.waitForTimeout(400); const v0 = await verb(); if (v0 !== '' && v0 !== null) console.log('note: something near the empty spot:', v0);
  // a regular: Talk, and the press answers (button, officer pose, the dialogue)
  let talked = false; for (let t = 0; t < 4 && !talked; t++) { await clear();
    await a.evaluate(() => { const pc = window.__pc, r = pc.regs.find((x) => x.n && !x.n.cat); pc.P.x = r.x - 1.1; pc.P.y = r.y + .4; pc.P.path = []; });
    await a.waitForFunction(() => { const e = document.getElementById('actBtn'); return e && /talk/i.test(e.textContent); }, null, { timeout: 3000 }).catch(() => {});
    if ((await verb()) !== 'Talk') continue;
    const r0 = await a.evaluate(() => { document.getElementById('actBtn').click(); const l = window.__pc.ia.last; return { g: l && l.g, hit: document.getElementById('actBtn').classList.contains('hit') }; });
    if (r0.g !== 'raise') errs.push('the officer did not gesture on Talk: ' + JSON.stringify(r0)); if (!r0.hit) errs.push('the button did not answer the press');
    talked = await a.waitForSelector('#dlg:not([hidden])', { timeout: 6000 }).then(() => true).catch(() => false); }
  if (!talked) errs.push('Talk on the action button opened no conversation (' + (await verb()) + ', ' + (await a.evaluate(() => JSON.stringify(window.__pc.dbg()))) + ')');
  // a walker: they turn and gesture back
  await clear(); const ped = await a.evaluate(() => { const pc = window.__pc, p = pc.peds.find((q) => !q.bike && !q.dog); if (!p) return null; pc.ia.anim('talk', p.x, p.y); return { gest: p.gest, wait: p.wait }; });
  if (!ped || !ped.gest) errs.push('the other person did not answer the gesture: ' + JSON.stringify(ped));
  // a call on the CAD card: Copy responds
  await clear(); await a.evaluate(() => { const pc = window.__pc; for (let i = 0; i < 8 && !pc.curCall; i++) pc.dispatchCall(); const c = pc.curCall; if (c) { const t = pc.W.walk.find((w) => Math.hypot(w[0] - c.x, w[1] - c.y) > 12 && Math.hypot(w[0] - c.x, w[1] - c.y) < 25); if (t) { pc.P.x = t[0] + .5; pc.P.y = t[1] + .5; pc.P.path = []; } } }); /* away from the call, so arriving doesn't open its ring */
  for (let i = 0; i < 20 && (await a.evaluate(() => !document.getElementById('dlg').hidden || !document.getElementById('modal').hidden)); i++) { await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); const d = document.getElementById('dlg'); if (!d.hidden) { const l = d.querySelector('.dlgLeave'); if (l) l.click(); else d.click(); } }); await a.waitForTimeout(200); } /* a question card after the dispatch tone, never the call itself */
  await a.waitForFunction(() => { const e = document.getElementById('actBtn'); return e && /copy/i.test(e.textContent); }, null, { timeout: 6000 }).catch(async () => errs.push('no Copy with a call waiting ' + (await a.evaluate(() => { const e = document.getElementById('actBtn'), pc = window.__pc; return JSON.stringify({ hid: e.hidden, t: e.textContent, call: !!pc.curCall, acc: pc.curCall && pc.curCall.accepted, card: !document.getElementById('callCard').hidden, cls: document.body.className, dbg: pc.dbg() }); }))));
  await a.evaluate(() => document.getElementById('actBtn').click()); await a.waitForTimeout(300);
  if (!(await a.evaluate(() => window.__pc.curCall && window.__pc.curCall.accepted))) errs.push('Copy did not respond to the call');
  // a door: Enter, the door swings, then inside
  await clear(); let inside = false;
  const lots = await a.evaluate(() => window.__pc.W.lots.map((l, i) => (l.door && l.name && window.__pc.late.shopShut(l) == null ? i : -1)).filter((i) => i >= 0).slice(0, 14)); /* open doors only */
  for (const i of lots) { if (inside) break; await clear();
    await a.evaluate((i) => { const pc = window.__pc, l = pc.W.lots[i], d = pc.doorSpot(l); pc.P.x = d[0] + .6; pc.P.y = d[1] + .9; pc.P.path = []; }, i);
    const ok = await a.waitForFunction(() => { const e = document.getElementById('actBtn'); return e && /enter/i.test(e.textContent); }, null, { timeout: 1500 }).then(() => true).catch(() => false); if (!ok) continue;
    await a.evaluate(() => document.getElementById('actBtn').click());
    const sw = await a.waitForFunction(() => !!window.__pc.ia.doorSw || window.__pc.inside || !document.getElementById('dlg').hidden, null, { timeout: 3000 }).then(() => true).catch(() => false); if (!sw) { errs.push('no door swing on Enter ' + (await a.evaluate(() => JSON.stringify({ t: document.getElementById('actBtn').textContent, dbg: window.__pc.dbg(), P: [window.__pc.P.x, window.__pc.P.y] })))); break; }
    inside = await a.waitForFunction(() => !!window.__pc.inside || !document.getElementById('dlg').hidden || document.body.classList.contains('stageOn'), null, { timeout: 5000 }).then(() => true).catch(() => false); if (!inside) errs.push('Enter did not take you in (no room, no scene)'); } /* some doors (a plaza, a stage) open on a scene, not a room */
  if (!inside) console.log('note: no open door found to enter');
  await clear(); if (await a.evaluate(() => !!window.__pc.inside)) await a.evaluate(() => window.__pc.exitBuilding());
  // it covers nothing: the button's box overlaps no other control on the phone HUD
  await clear(); await a.waitForTimeout(600);
  const ov = await a.evaluate(() => { const e = document.getElementById('actBtn'), r = e.getBoundingClientRect(), hit = []; for (const q of ['.hBot button', '.ptt', '.offHud', '#objBar', '.mini', '#radio', '#hChips', '.lookBtn']) for (const x of document.querySelectorAll(q)) { if (x.hidden || !x.getClientRects().length) continue; const b = x.getBoundingClientRect(); if (r.right > b.left + 1 && r.left < b.right - 1 && r.bottom > b.top + 1 && r.top < b.bottom - 1) hit.push(q); } return { box: [r.left, r.top, r.right, r.bottom].map(Math.round), hit }; });
  console.log('button', JSON.stringify(ov)); if (ov.hit.length) errs.push('the action button covers ' + ov.hit.join(', '));
  const fe = await a.evaluate(() => window.__pc.FRAME_ERR.length); if (fe) errs.push(fe + ' frame errors');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();

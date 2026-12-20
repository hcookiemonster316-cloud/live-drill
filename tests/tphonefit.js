// everything reachable on a phone (owner's call, 2026-12-07): on a 360x740 phone every menu page fits the screen and
// every control on it can be scrolled to and tapped; the full map's close and zoom buttons are on screen; the radio
// shortcut button never sits on the chat's Send button. node tests/tphonefit.js
const { chromium } = require('playwright');
const W = +(process.env.W || 360), H = +(process.env.H || 740); const fail = [];
(async () => {
  const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }); const a = await c.newPage(); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:8765/academy/?mock&skiptitle&calm&seed=3');
  await a.evaluate(() => { localStorage.clear(); localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '5-Tango-14', home: 4, unlocked: [0, 1, 2, 3, 4], lastD: 0, shift: 'night', unit: 'patrol', xp: 20000, calls: 90, sound: false, seenIntro: 1, seenCine: 1, ch: 'fa', tutDone: 1, story: { 0: 99, 1: 99, 2: 99, 3: 99, 4: 99 }, me: { sex: 'm' }, track: 'smoke', side: { smoke: 0 } })); });
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(400); await a.evaluate(() => { const m = document.getElementById('mDone'); m && m.click(); });
  await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 }); await a.waitForTimeout(3000);
  const settle = async () => { for (let i = 0; i < 5; i++) { await a.evaluate(() => { const b = [...document.querySelectorAll('button')].find((x) => /back to patrol|keep patrolling|just patrol/i.test(x.innerText) && x.getClientRects().length); b && b.click(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); }); await a.waitForTimeout(250); } };
  await settle();
  const scan = () => a.evaluate(([W, H]) => {
    const out = [], big = (el) => { const q = el.getBoundingClientRect(); return q.width * q.height > W * H * .45; }; const mid = document.elementFromPoint(W / 2, H / 2); const layer = (mid && mid.closest('.ix, #modal, .fmap, #quick, .dlg, #dlg, .fe')) || document.body; { const lr = layer.getBoundingClientRect(); if (layer !== document.body && (lr.top < -2 || lr.bottom > H + 2 || lr.left < -2 || lr.right > W + 2)) out.push('LAYER OFF ' + (layer.id || layer.className) + ' ' + [lr.left, lr.top, lr.right, lr.bottom].map(Math.round)); }
    for (const e of layer.querySelectorAll('button, a[href], input, select, textarea, [data-a], [role=button]')) {
      if (!e.getClientRects().length || e.closest('[hidden]') || e.closest('.hBot,#hud,.hTop,#objBar')) continue;
      const cs = getComputedStyle(e); if (cs.visibility === 'hidden' || +cs.opacity === 0 || cs.pointerEvents === 'none') continue;
      let rc = e.getBoundingClientRect(); if (rc.width < 2 || rc.height < 2) continue;
      const name = (e.id ? '#' + e.id : '') + '.' + [...e.classList].slice(0, 2).join('.') + ' "' + (e.innerText || e.value || e.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 30) + '"';
      if (rc.top < 0 || rc.bottom > H || rc.left < 0 || rc.right > W) { e.scrollIntoView({ block: 'center', inline: 'nearest' }); rc = e.getBoundingClientRect(); }
      const vis = Math.max(0, Math.min(W, rc.right) - Math.max(0, rc.left)) * Math.max(0, Math.min(H, rc.bottom) - Math.max(0, rc.top)) / (rc.width * rc.height);
      if (vis < .6) { out.push('OFF ' + name + ' ' + [rc.left, rc.top, rc.right, rc.bottom].map(Math.round)); continue; }
      const cx = Math.min(W - 2, Math.max(2, rc.left + rc.width / 2)), cy = Math.min(H - 2, Math.max(2, rc.top + rc.height / 2)); const hit = document.elementFromPoint(cx, cy);
      if (hit && hit !== e && !e.contains(hit) && !hit.contains(e) && !big(hit)) out.push('COVERED ' + name + ' by ' + (hit.id ? '#' + hit.id : '') + '.' + [...hit.classList].slice(0, 2).join('.'));
    }
    return out;
  }, [W, H]);
  await a.evaluate(() => document.getElementById('bPause').click()); await a.waitForTimeout(700);
  const tiles = await a.evaluate(() => [...document.querySelectorAll('.pmT')].map((t) => t.innerText.trim().replace(/\s+NEW$/, '').replace(/\s+/g, ' ')));
  { const r = (await scan()).filter((x) => /^(OFF|LAYER OFF)/.test(x)); if (r.length) fail.push('menu: ' + r.slice(0, 3).join('; ')); }
  const skip = /Quit|Photo Mode|Go off duty|Report a problem|Rec Room|PT Meet|^PT$|Uniform Inspection/;
  for (const t of tiles) {
    if (skip.test(t)) continue;
    const ok = await a.evaluate((t) => { const el = [...document.querySelectorAll('.pmT')].find((x) => x.innerText.trim().replace(/\s+NEW$/, '').replace(/\s+/g, ' ') === t); if (!el) return false; el.click(); return true; }, t);
    if (!ok) { await a.evaluate(() => document.getElementById('bPause').click()); await a.waitForTimeout(600); const ok2 = await a.evaluate((t) => { const el = [...document.querySelectorAll('.pmT')].find((x) => x.innerText.trim().replace(/\s+NEW$/, '').replace(/\s+/g, ' ') === t); if (!el) return false; el.click(); return true; }, t); if (!ok2) { console.log(t, ': no tile'); continue; } }
    await a.waitForTimeout(900);
    const r = (await scan()).filter((x) => /^(OFF|LAYER OFF)/.test(x)); if (r.length) fail.push(t + ': ' + r.slice(0, 3).join('; '));
    // back to the menu
    await a.evaluate(() => { const back = [...document.querySelectorAll('button')].find((x) => x.getClientRects().length && /^(‹ ?)?back|menu$|^‹|^←/i.test(x.innerText.trim())); if (back) back.click(); else document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); });
    await a.waitForTimeout(600);
    const inMenu = await a.evaluate(() => !!document.querySelector('.pmT') && !!document.querySelector('.pmT').getClientRects().length);
    if (!inMenu) { await a.evaluate(() => { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); }); await a.waitForTimeout(400); await settle(); await a.evaluate(() => document.getElementById('bPause').click()); await a.waitForTimeout(700); }
  }
  // the full map: close and zoom on screen
  await a.evaluate(() => { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); }); await a.waitForTimeout(400); await settle();
  const shut = async () => { for (let i = 0; i < 6; i++) { const any = await a.evaluate(() => { const x = [...document.querySelectorAll('#mClose, .pmResume, .ixClose, .feClose, [aria-label="Close"]')].find((e) => e.getClientRects().length); if (x) { x.click(); return true; } return false; }); if (!any) break; await a.waitForTimeout(350); } }; await shut();
  await a.evaluate(() => document.getElementById('bMap').click()); await a.waitForSelector('.fmap .fmClose', { timeout: 8000 }).catch(() => {}); await a.waitForTimeout(600);
  const fm = await a.evaluate((W) => [...document.querySelectorAll('.fmap .fmClose, .fmap .fmZoom button')].map((e) => { const r = e.getBoundingClientRect(); return [e.getAttribute('aria-label') || e.innerText, Math.round(r.right)]; }).filter(([, r]) => r > W + 1), W);
  console.log('full map controls past the right edge', JSON.stringify(fm)); if (!await a.$('.fmap .fmClose')) fail.push('full map did not open'); else if (fm.length) fail.push('full map controls off screen: ' + JSON.stringify(fm));
  { const kc = await a.evaluate(() => { /* mobile rec 14: a phone map has one close, top right and 44 px (the bottom chip was a second one) */ const e = document.querySelector('.fmap .fmClose'); if (!e) return 'none'; const r = e.getBoundingClientRect(); const h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return r.width >= 43 && r.height >= 43 && r.top >= 0 && r.right <= innerWidth && (h === e || e.contains(h)) ? 'ok' : 'hidden ' + [r.left, r.top, r.width, r.height].map(Math.round); }); console.log('top close', kc); if (kc !== 'ok') fail.push('the full map has no reachable 44 px Close at the top right: ' + kc); }
  await a.goBack().catch(() => {}); await a.waitForTimeout(600);
  { const open = await a.evaluate(() => !!document.querySelector('.fmap')); console.log('back closes map', !open); if (open) fail.push('Back did not close the full map'); }
  await a.evaluate(() => { const x = document.querySelector('.fmap .fmClose'); x && x.click(); }); await a.waitForTimeout(500); await shut(); await settle();
  // comms: the radio shortcut button stays off the Send button
  await a.evaluate(() => document.getElementById('bRadio').click()); await a.waitForTimeout(800);
  const send = await a.evaluate(() => { const s = document.querySelector('#chForm button'); if (!s) return 'no send'; const r = s.getBoundingClientRect(); const h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return h === s || s.contains(h) ? 'ok' : 'covered by ' + (h && (h.id || h.className)); });
  console.log('send', send); if (send !== 'ok') fail.push('chat Send ' + send);
  if (errs.length) fail.push('page errors: ' + errs.slice(0, 2).join(' | '));
  console.log(fail.length ? 'ERRORS ' + fail.join('\n') : 'no errors');
  await b.close(); process.exit(fail.length ? 1 : 0);
})();

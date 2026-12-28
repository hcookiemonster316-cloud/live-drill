// the first-hour playtest (satisfaction 451-460; run by hand, not part of the suite): a brand-new save on a seeded city,
// played like a first-time player (&quiet: the shift's real opening, its 20 s quiet window and the opening radio queue) for MIN minutes: the guided shift, then every call answered, every dialogue read
// through, quizzes answered, chips tapped after a moment, and the gold arrow followed when there is nothing to do.
// It logs every message the player is shown (radio lines, toasts, banners, chips, cards, pings, ticks, cut scenes,
// dialogue and modals), samples the screen twice a second (prompts at once, floating labels on the street), and saves
// the busiest frame. Out: OUT/firsthour_<dev>.json and OUT/p25_busiest_<dev>_<n>.png.
//   PORT=8798 DEV=phone MIN=60 OUT=/home/claude/recs/shots/mech node tests/firsthour.js
const { chromium, devices } = require('playwright'); const fs = require('fs');
const DEV = process.env.DEV || 'phone', MIN = +(process.env.MIN || 60), OUT = process.env.OUT || '/tmp', SEED = process.env.SEED || '8';
(async () => { const b = await chromium.launch(); const ctx = await b.newContext(DEV === 'phone' ? devices['iPhone 13'] : { viewport: { width: 1280, height: 800 } }); const a = await ctx.newPage(); const errs = [];
  a.on('pageerror', (e) => errs.push(e.message.slice(0, 200)));
  await a.addInitScript(() => { const L = (window.__fh = { ev: [], t0: 0, samp: [] }); const now = () => (performance.now() - L.t0) / 1000;
    const log = (k, t) => { if (!L.t0) return; t = (t || '').replace(/\s+/g, ' ').trim().slice(0, 140); const last = L.ev[L.ev.length - 1]; if (last && last[1] === k && last[2] === t && now() - last[0] < 2) return; L.ev.push([+now().toFixed(1), k, t]); };
    const seen = new WeakSet(); const vis = (e) => { if (!e || e.hidden) return false; const r = e.getBoundingClientRect(); if (!r.width || !r.height) return false; const cs = getComputedStyle(e); return cs.visibility !== 'hidden' && cs.display !== 'none' && +cs.opacity > .05; };
    const watch = () => { const q = (sel, k) => document.querySelectorAll(sel).forEach((e) => { if (!seen.has(e) && vis(e)) { seen.add(e); log(k, e.innerText); } });
      q('.ackChip', 'chip'); q('.tCard', 'card'); q('.lorePop', 'lore'); q('.fPing', 'ping'); q('.s13Tick', 'tick'); q('.brief.sc', 'scene'); q('.cIntro', 'scene'); q('.coach', 'coach'); q('.promo', 'promo');
      for (const [id, k] of [['toast', 'toast'], ['banner', 'banner'], ['modal', 'modal'], ['dlg', 'dlg'], ['callCard', 'call']]) { const e = document.getElementById(id); const on = vis(e), key = '_fh' + id, txt = on ? e.innerText.slice(0, 60) : ''; if (on && e[key] !== txt) log(k, e.innerText); e && (e[key] = txt); } };
    const obs = () => { if (!document.documentElement) return setTimeout(obs, 20); new MutationObserver(watch).observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ['hidden', 'class'] }); }; obs();
    const hookRadio = () => { const p = window.__pc; if (!p || !p.late || p.late._fh) return; const r0 = p.late.radio; p.late._fh = 1; const el = document.getElementById('radio'); if (el) new MutationObserver(() => { const c = el.lastElementChild; log('radio', c ? c.innerText : el.innerText.split('\n').pop()); }).observe(el, { subtree: true, childList: true, characterData: true }); };
    setInterval(() => { hookRadio(); if (!L.t0) return; const p = window.__pc; let labels = 0; try { labels = p.tagsHud()[0].length / 4; } catch (e) {}
      const prompts = ['.ackChip', '.tCard', '.lorePop', '.fPing', '.s13Tick', '.coach'].reduce((n, s) => n + [...document.querySelectorAll(s)].filter(vis).length, 0) + ['toast', 'banner', 'callCard'].filter((i) => vis(document.getElementById(i))).length;
      const busy = !!(p && (p.curCall || !p.free)); L.samp.push([+now().toFixed(1), prompts, labels, busy ? 1 : 0, vis(document.getElementById('dlg')) ? 1 : 0, vis(document.getElementById('modal')) ? 1 : 0]); }, 500); });
  await a.goto('http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&quiet&skiptitle&seed=' + SEED);
  await a.evaluate(() => { localStorage.clear(); localStorage.setItem('patrolcity:v1', JSON.stringify({ sound: false })); }); await a.reload();
  await a.waitForSelector('#start:not([hidden]), #stGo', { timeout: 60000 }).catch(() => {});
  await a.evaluate(() => { window.__fh.t0 = performance.now(); });
  const T0 = Date.now(); let busiest = [-1, -1], shots = 0, lastAct = '', stuck = 0;
  const act = () => a.evaluate(() => { const vis = (e) => { if (!e || e.hidden) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden'; }; const p = window.__pc, $ = (i) => document.getElementById(i); const click = (e, w) => { e.click(); return w; };
    { const g = $('stGo'); if (vis(g)) return click(g, 'start'); }
    { const pm = document.querySelector('.fe.pauseBg'); if (vis(pm)) { const r = [...pm.querySelectorAll('button')].find((x) => /resume/i.test(x.innerText)); if (r) return click(r, 'pause:resume'); } } /* a player looks at the menu, then goes back */
    { const rv = document.querySelector('.rv'); if (vis(rv)) { const bt = [...rv.querySelectorAll('button')].find(vis); return click(bt || rv, 'loot:' + ((bt && bt.innerText.trim().slice(0, 14)) || 'tap')); } } /* a loot reveal: take it, like a player */
    { const pr = document.querySelector('.promo.in'); if (pr) return click(pr.querySelector('button') || pr, 'promo'); }
    { const sk = [...document.querySelectorAll('.brief .bfSkip, .cIntro button')].find(vis); if (sk && Math.random() < .15) return click(sk, 'skip-scene'); } /* most players watch; a few skip */
    { const d = $('dlg'); if (vis(d)) { const opts = [...d.querySelectorAll('button')].filter((x) => vis(x) && !/^(Leave|Walk away|Later|LOG|PAUSE|AUTO|SKIP|PLAY|RESUME|NOTES?|BOOK)\b/i.test(x.innerText.trim().replace(/^\W+/, '')) && x.innerText.trim().length > 3); const D = (window.__fhD = window.__fhD || {}), dk = d.innerText.slice(0, 80); D[dk] = (D[dk] || 0) + 1; if (D[dk] > 6) { const lv = [...d.querySelectorAll('button')].find((x) => vis(x) && /^(Leave|Walk away|Later)/i.test(x.innerText)); D[dk] = 0; if (lv) return click(lv, 'dlg:leave'); } if (opts.length) { const o = opts[Math.floor(Math.random() * Math.min(3, opts.length))]; return click(o, 'dlg:choose:' + o.innerText.trim().slice(0, 30)); } return click(d, 'dlg:next'); } }
    { const m = $('modal'); if (vis(m)) { const bs = [...m.querySelectorAll('button')].filter((x) => vis(x) && !x.disabled); const ttl = m.innerText.slice(0, 40), M = (window.__fhM = window.__fhM || {}); M[ttl] = (M[ttl] || 0) + 1;
        if (M[ttl] > 40) { const ex = bs.find((x) => /^(Close|Later|Not now|Back|Skip|Leave|Done|×|✕)/i.test(x.innerText.trim())); if (ex) return click(ex, 'modal-exit:' + ex.innerText.trim().slice(0, 12)); p && p.closeModal(); M[ttl] = 0; return 'modal-close'; } /* a player gives up on something they can't work out */
        const tap = bs.find((x) => /^TAP$/i.test(x.innerText.trim())); if (tap) { for (let i = 0; i < 6; i++) setTimeout(() => tap.click(), i * 110); return 'minigame-tap'; } const quiz = bs.filter((x) => x.closest('.qOpts, .opts, .ans, .quiz')); if (quiz.length) return click(quiz[Math.floor(Math.random() * quiz.length)], 'modal:answer');
        const go = bs.find((x) => /^(Back to patrol|Continue|Done|Got it|Close|Keep patrolling|Clear|Start|Next|OK|Let's go|Respond)/i.test(x.innerText.trim())) || bs.find((x) => !x.classList.contains('ghost')) || bs[0]; if (go) return click(go, 'modal:' + go.innerText.trim().slice(0, 20)); } }
    { const c = document.querySelector('.coach'); if (vis(c) && !c.classList.contains('hide') && p && p.W) { const t = c.innerText; if (/street to walk/.test(t)) { p.tapAt(p.P.x + 2.5, p.P.y + 1); return 'coach:walk'; } if (/First head outside/.test(t) && p.inside) { try { p.exitBuilding(); } catch (e) {} return 'coach:exit'; } if (/Car to get in/.test(t) && vis($('bCar'))) return click($('bCar'), 'coach:car'); if (/Respond/.test(t) && vis($('ccGo'))) return click($('ccGo'), 'coach:respond'); if (/Radio is/.test(t) && vis($('bRadio'))) return click($('bRadio'), 'coach:radio'); if (/Menu holds/.test(t) && vis($('bPause'))) return click($('bPause'), 'coach:menu'); } }
    { const t = [...document.querySelectorAll('.tCard')].find(vis); if (t) return click(t, 'card'); }
    { const c = [...document.querySelectorAll('.ackChip')].find((x) => vis(x) && !x.classList.contains('sent')); if (c) { c._fhT = c._fhT || performance.now(); if (performance.now() - c._fhT > 2500 && Math.random() < .6) return click(c, 'chip'); } }
    if (!p || !p.W) return 'wait';
    { const tb = [...document.querySelectorAll('button')].find((x) => vis(x) && !x.closest('#dlg, #modal') && /^(💬\s*)?TALK\b|^Talk to /i.test(x.innerText.trim())); if (tb && Math.random() < .7) return click(tb, 'talk-button'); }
    { const g = p.guideTarget && p.guideTarget(); if (g && !p.curCall && !p.P.path.length) { const dd = Math.hypot(g.x - p.P.x, g.y - p.P.y); if (dd > 2) { p.goTo(g.x, g.y, () => {}); return 'follow-arrow'; } if (dd <= 2.5) return 'key:e'; } }
    { const g = $('ccGo'); if (vis(g) && /Respond/.test(g.innerText)) return click(g, 'respond'); }
    if (p.curCall && p.curCall.accepted && !p.P.path.length && p.free) { const c = p.curCall; if (Math.hypot(c.x - p.P.x, c.y - p.P.y) > 3) { p.goTo(c.x, c.y, () => {}); return 'drive-to-call'; } }
    if (p.free && !p.curCall && !p.P.path.length) { const near = (p.regs || []).find((r) => r && r.n && Math.hypot(r.x - p.P.x, r.y - p.P.y) < 2.2 && !r._fh); if (near && Math.random() < .3) { near._fh = 1; try { p.npcTalk(near); } catch (e) {} return 'talk-regular'; }
      const g = p.guideTarget && p.guideTarget(); if (g && Math.hypot(g.x - p.P.x, g.y - p.P.y) > 2) { p.goTo(g.x, g.y, () => {}); return 'follow-arrow'; } }
    return 'idle'; });
  while (Date.now() - T0 < MIN * 60000) { await a.waitForTimeout(700); let w = 'err'; try { w = await act(); } catch (e) { w = 'err:' + e.message.slice(0, 60); }
    if (w === 'key:e') await a.keyboard.press('e').catch(() => {});
    if (w === lastAct && /idle|wait|follow|drive/.test(w)) stuck++; else stuck = 0; lastAct = w; if (w !== 'idle' && w !== 'wait') await a.evaluate((w) => window.__fh.ev.push([+((performance.now() - window.__fh.t0) / 1000).toFixed(1), 'act', w]), w).catch(() => {});
    if (stuck > 120) { await a.evaluate(() => { const p = window.__pc; if (p) { p.closeModal(); const d = document.getElementById('dlg'); if (!d.hidden) d.click(); } }).catch(() => {}); stuck = 0; }
    const s = await a.evaluate(() => { const S = window.__fh.samp; return S[S.length - 1] || null; }).catch(() => null);
    if (s && s[1] * 3 + s[2] > busiest[0] * 3 + busiest[1] && shots < 6) { busiest = [s[1], s[2]]; shots++; await a.screenshot({ path: OUT + '/p25_busiest_' + DEV + '_' + shots + '.png' }); } }
  if (process.env.SHOTEND) await a.screenshot({ path: process.env.SHOTEND });
  const L = await a.evaluate(() => ({ ev: window.__fh.ev, samp: window.__fh.samp, S: { calls: (window.__pc && window.__pc.S.calls) || 0, xp: window.__pc && window.__pc.S.xp, shifts: window.__pc && (window.__pc.S.stat || {}).shifts, tut: window.__pc && window.__pc.S.tutDone } }));
  // the numbers: messages per minute, the longest stretch with nothing new and nothing to do, prompts at once
  const msg = L.ev.filter((e) => e[1] !== 'act'), per = []; for (const e of msg) { const m = Math.floor(e[0] / 60); per[m] = (per[m] || 0) + 1; }
  let gap = 0, gapAt = 0, lastT = 0; const busyAt = (t) => { const x = L.samp.find((q) => q[0] >= t); return x && (x[3] || x[4] || x[5]); };
  for (const e of msg) { const g = e[0] - lastT; if (g > gap && !busyAt(lastT + g / 2)) { gap = g; gapAt = lastT; } lastT = e[0]; }
  const pmax = Math.max(0, ...L.samp.map((q) => q[1])), lmax = Math.max(0, ...L.samp.map((q) => q[2])), p2 = L.samp.filter((q) => q[1] >= 2).length / Math.max(1, L.samp.length);
  const sum = { dev: DEV, minutes: MIN, perMinute: per.map((x) => x || 0), firstMinute: per[0] || 0, longestQuiet: +gap.toFixed(1), quietAt: gapAt, promptsMax: pmax, labelsMax: lmax, twoPlusPromptsShare: +p2.toFixed(3), state: L.S, errors: errs.slice(0, 10), kinds: msg.reduce((o, e) => ((o[e[1]] = (o[e[1]] || 0) + 1), o), {}) };
  fs.writeFileSync(OUT + '/firsthour_' + DEV + '.json', JSON.stringify({ sum, ev: L.ev, samp: L.samp }));
  console.log(JSON.stringify(sum)); await b.close(); })();

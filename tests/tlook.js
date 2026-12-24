// Look closely (owner, 2026-12-20: "Look closely mode"; covers academy/lookclose.js, academy/talkstate.js and academy/callplay.js): V turns
// it on, time slows, the street dims, and details around you get marks; tapping one notices it. Noticing a walker's
// details before talking puts the line that fits them first in their conversation; noticing a regular's gives that
// conversation its own beat where you bring it up; the shared conversation state knows what you saw ('seen:'); the
// fact checks are untouched (a quiz line is never replaced). V again turns it off and time runs normally.
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const errs = []; const a = await b.newPage({ viewport: { width: 1280, height: 720 } }); a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle&calm&seed=11');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 99 }, cfg: { callCine: false, timers: 'off' } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 60000 });
  const clear = async () => { for (let i = 0; i < 30 && !(await a.evaluate(() => document.getElementById('dlg').hidden && document.getElementById('modal').hidden && !document.querySelector('.tCard,.rv') && !window.__pc.dbg().paused)); i++) { await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); const rv = document.querySelector('.rv'); if (rv) { const k = rv.querySelector('[data-a="keep"]'); if (k) k.click(); else rv.click(); } document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); try { pc.late.unpause(); } catch (e) {} const d = document.getElementById('dlg'); if (!d.hidden) { const l = d.querySelector('.dlgLeave'); if (l) { l.click(); l.click(); } else d.click(); } }); await a.waitForTimeout(150); } };
  await clear();
  // stand among walkers and hold them there
  const ok = await a.evaluate(() => { const pc = window.__pc, ps = pc.peds.filter((p) => !p.bike && !p.dog); if (!ps.length) return false; const p = ps[0]; pc.P.x = p.x + 1.2; pc.P.y = p.y + .6; pc.P.path = []; ps.forEach((q) => { q.wait = 60; q.path = []; q.moving = false; }); window.__tp = p; return true; });
  if (!ok) errs.push('no walkers');
  await a.mouse.click(5, 5); await clear(); await a.keyboard.press('v');
  const on = await a.waitForFunction(() => { const L = window.__pc.ia.LOOK; return !!(L && L.on && L.marks().length > 0); }, null, { timeout: 4000 }).then(() => true).catch(() => false);
  if (!on) errs.push('V did not open Look closely with marks: ' + JSON.stringify(await a.evaluate(() => ({ L: !!window.__pc.ia.LOOK, on: (window.__pc.ia.LOOK || {}).on, dbg: window.__pc.dbg() }))));
  const st = await a.evaluate(() => ({ slow: window.__pc.ia.LOOKS, veil: !!document.querySelector('#lookVeil:not([hidden])'), body: document.body.classList.contains('lookOn') }));
  if (!(st.slow < 1)) errs.push('time did not slow'); if (!st.veil || !st.body) errs.push('the street did not dim');
  // notice the walker's details by tapping their marks
  const got = await a.evaluate(() => { const pc = window.__pc, L = pc.ia.LOOK, k = L.marks().filter((x) => x.startsWith('p:' + window.__tp._lk2 + ':')); k.forEach((x) => L.notice(x)); return { k: k.length, n: L.noticed().length, ts: (pc.L && 0) || 0 }; });
  if (!got.k) errs.push('the walker next to you had no marks'); if (!got.n) errs.push('nothing was noticed');
  const mk = await a.evaluate(() => { const e = document.querySelector('.lkMark.got'), c = document.getElementById('lookCap'); return e && c && !c.hidden ? c.textContent : ''; }); if (!mk) errs.push('a noticed mark did not show what you saw'); /* the mark turns gold, and the caption says what you saw */
  await a.keyboard.press('v'); await a.waitForTimeout(200);
  const off = await a.evaluate(() => ({ on: window.__pc.ia.LOOK.on, slow: window.__pc.ia.LOOKS, marks: document.querySelectorAll('.lkMark').length }));
  if (off.on || off.slow !== 1 || off.marks) errs.push('V did not end Look closely: ' + JSON.stringify(off));
  // the payoff: the walker's conversation leads with the line that fits what you saw
  await a.evaluate(() => window.__pc.late.pedVerbs(window.__tp));
  let opts = []; for (let i = 0; i < 12 && !opts.length; i++) { await a.waitForTimeout(300); opts = await a.evaluate(() => [...document.querySelectorAll('.dlgOpts [data-k]')].map((x) => x.textContent)); if (!opts.length) await a.evaluate(() => document.getElementById('dlg').click()); }
  console.log('walker options', JSON.stringify(opts)); if (!opts.length || /Hi there|move along|Never mind/.test(opts[0]) || opts.length < 4) errs.push('no fitting line first in the walker\'s talk: ' + JSON.stringify(opts));
  await clear();
  // a regular: notice them, then talk: the conversation gets a beat to bring it up, before its first choice
  await a.evaluate(() => window.__pc.ia.loadLook()); const r = await a.evaluate(() => { const pc = window.__pc, r = pc.regs.find((x) => x.n && !x.n.cat); if (!r) return null; pc.P.x = r.x - 1.2; pc.P.y = r.y + .4; pc.P.path = []; pc.ia.LOOK.start(); return r.n.id; });
  if (r) { await a.waitForTimeout(800); const n = await a.evaluate((id) => window.__pc.ia.LOOK.notice('r:' + id), r); if (!n) errs.push('no mark on the regular');
    await a.evaluate(() => window.__pc.ia.LOOK.off()); await a.evaluate(() => { const pc = window.__pc, g = pc.regs.find((x) => x.n && !x.n.cat); pc.npcTalk(g); });
    let beat = false; for (let i = 0; i < 25 && !beat; i++) { await a.waitForTimeout(300); beat = await a.evaluate(() => [...document.querySelectorAll('.dlgOpts [data-k]')].some((x) => /Keep it to yourself/.test(x.textContent))); if (!beat) await a.evaluate(() => { const d = document.getElementById('dlg'); if (!d.querySelector('.dlgOpts [data-k]')) d.click(); else { const o = d.querySelectorAll('.dlgOpts [data-k]'); o[o.length - 1].click(); } }); }
    if (!beat) errs.push('the regular\'s conversation had no beat for what you noticed');
    const seen = await a.evaluate((id) => { const c = window.__pc.ia.TS.cur; return !!(c && c.known && c.known.has('seen:r:' + id)); }, r); if (!seen) errs.push('the conversation state did not know what you saw'); }
  await clear();
  // a crowd: the markers never overlap (each with its label), one caption at a time, and toasts wait until you're done
  { await a.evaluate(() => { const pc = window.__pc, ps = pc.peds.filter((p) => !p.bike && !p.dog).slice(0, 6); ps.forEach((p, k) => { p.x = pc.P.x + .6 + (k % 3) * .5; p.y = pc.P.y - .5 + Math.floor(k / 3) * .6; p.wait = 60; p.path = []; p.moving = false; }); pc.ia.LOOK.start(); });
    await a.waitForFunction(() => document.querySelectorAll('.lkMark.in').length >= 3, null, { timeout: 4000 }).catch(() => errs.push('a crowd got fewer than three marks'));
    await a.waitForFunction(() => { const m = [...document.querySelectorAll('.lkMark')]; return m.length && m.every((e) => e.style.transform); }, null, { timeout: 2000 }).catch(() => {});
    const ov = await a.evaluate(() => { const bx = [...document.querySelectorAll('.lkMark')].map((e) => { const r = e.getBoundingClientRect(), s = e.querySelector('small').getBoundingClientRect(); return [Math.min(r.left, s.left), r.top, Math.max(r.right, s.right), Math.max(r.bottom, s.bottom)]; }); let n = 0; for (let i = 0; i < bx.length; i++) for (let j = i + 1; j < bx.length; j++) { const p = bx[i], q = bx[j]; if (p[0] < q[2] - 1 && q[0] < p[2] - 1 && p[1] < q[3] - 1 && q[1] < p[3] - 1) n++; } return { n, of: bx.length }; });
    console.log('marks', JSON.stringify(ov)); if (ov.n) errs.push(ov.n + ' marker pairs overlap (of ' + ov.of + ')');
    await a.evaluate(() => { const L = window.__pc.ia.LOOK; L.marks().slice(0, 3).forEach((k) => L.notice(k)); window.__pc.toast('⚠️ held toast'); });
    const caps = await a.evaluate(() => ({ caps: document.querySelectorAll('#lookCap:not([hidden])').length, toast: !document.getElementById('toast').hidden && /held toast/.test(document.getElementById('toast').textContent) }));
    if (caps.caps !== 1) errs.push(caps.caps + ' captions at once'); if (caps.toast || !(await a.evaluate(() => document.getElementById('toast').hidden))) errs.push('a toast showed over Look closely');
    await a.evaluate(() => window.__pc.ia.LOOK.off()); await a.waitForFunction(() => /held toast/.test(document.getElementById('toast').textContent), null, { timeout: 14000 }).catch(() => errs.push('the held toast never came after Look closely ended')); }
  await clear();
  // a call's tell: seen before contact, the scene's first choice uses it; the fact checks stay
  { const t = await a.evaluate(() => { const pc = window.__pc; if (pc.VAR) pc.VAR.wantPair = () => false; /* one call at a time: a 'two calls holding' offer would open over Look closely */ let c = null, tl = null; for (let k = 0; k < 60 && !c; k++) { pc.dispatchCall(); const x = pc.curCall; const y = x && !x.ops && !x.deesc && !x.pursuit ? pc.ia.tellOf(x) : null; if (y) { c = x; tl = y; } else if (x) pc.dropCall(); } if (!c) return null; window.__tc = c; pc.P.x = c.x + 2.6; pc.P.y = c.y + .4; pc.P.path = []; return { inc: c.inc, tl }; }); await clear(); await a.evaluate(() => window.__pc.ia.LOOK.start()); /* a question card can follow the dispatch tone */
    if (!t) console.log('note: no call with a tell came up'); else {
      const key = 'call:' + t.inc + ':tell'; let got = false; for (let i = 0; i < 3 && !got; i++) { if (i) { await clear(); await a.evaluate(() => window.__pc.ia.LOOK.start()); } /* a card or the arrival can close Look closely: open it again, as you would */ got = await a.waitForFunction((k) => window.__pc.ia.LOOK.marks().includes(k), key, { timeout: 4000 }).then(() => true).catch(() => false); }
      if (!got) errs.push('no mark for the call\'s tell (' + t.tl.txt + ')'); else {
        await a.evaluate((k) => { const L = window.__pc.ia.LOOK; L.notice(k); L.off(); const pc = window.__pc, c = window.__tc; pc.dropCall(); c.pre = null; pc.ia.arrived(); pc.openCallScene(c); }, key); /* as if you walked up to it */
        let seen = false, qs = 0; for (let i = 0; i < 40 && !seen; i++) { await a.waitForTimeout(250); const r = await a.evaluate((ask) => { const d = document.getElementById('dlg'), o = [...d.querySelectorAll('.dlgOpts [data-k]')]; if (o.some((x) => x.textContent.indexOf(ask.slice(1, 24)) >= 0)) return 'tell'; if (o.length) { o[0].click(); return 'pick'; } if (!d.hidden) d.click(); return ''; }, t.tl.ask); if (r === 'tell') seen = true; }
        if (!seen) errs.push('the scene\'s first choice did not use the tell you saw: ' + t.tl.ask);
        qs = await a.evaluate(() => (globalThis.__cpLast && globalThis.__cpLast.mid ? globalThis.__cpLast.mid.length : -1)); console.log('tell', t.tl.id, 'fact checks in the scene', qs); } } }
  const fe = await a.evaluate(() => window.__pc.FRAME_ERR.length); if (fe) errs.push(fe + ' frame errors');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();

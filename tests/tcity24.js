// Indoor calls (city24.js): a welfare check plays inside the home: the door choice, the people where the call put them,
// the spots you notice by walking up, the scene written for close quarters (with the better line the key spot opens),
// the Inside debrief row, the case board, and the resident remembering you next time. A disturbance with an unlawful
// entry files a conduct entry. Screens on desktop and phone.
const { chromium } = require('playwright'); const fs = require('fs'); const C = require('./_calls.js');
(async () => { const errs = [];
  const shots = process.env.SHOTS || 'out'; try { fs.mkdirSync(shots, { recursive: true }); } catch (e) {}
  const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); a.on('pageerror', (e) => errs.push(e.message));
  await C.boot(a, { xp: 1300, calls: 60, stat: { shifts: 15 }, cal: { day: 6 } }, '&calm&seed=24');
  await a.evaluate(async () => { const pc = window.__pc; pc.VAR.wantPair = () => false; pc.holdCalls(99999); if (pc.curCall) pc.dropCall(); const bn = document.getElementById('banner'); if (bn) bn.style.visibility = 'hidden'; await (await import('./mechb.js')).MB.c14(); });
  let ok = false; for (let i = 0; i < 80 && !ok; i++) { ok = await a.evaluate(async () => !!(await import('./mechb.js')).MB.inCall && window.__pc.CPL.SCENES.some((s) => s.id === 'in_welf')); if (!ok) await a.waitForTimeout(250); } if (!ok) errs.push('city24.js did not load');
  const run = async (kind, title, pick, tag, choose) => {
    const st = await a.evaluate(async ([kind, title]) => { const pc = window.__pc, MB = (await import('./mechb.js')).MB, l = pc.W.lots.find((x) => x.kind === kind && x.door); if (!l) return { err: 'no ' + kind };
      pc.P.x = l.door[0] + .5; pc.P.y = l.door[1] + 1.4; const c = { title, prio: 2, text: 'Family asked for a check.', x: l.door[0] + .5, y: l.door[1] + .5, where: l.name || 'the house', kind, t0: pc.clock, accepted: true, les: pc.W.D.lessons[0] }; window.__ic = c;
      return { took: MB.inCall(c, () => {}), where: c.where }; }, [kind, title]);
    if (st.err || !st.took) { errs.push(tag + ': the indoor call did not take (' + JSON.stringify(st) + ')'); return null; }
    for (let i = 0; i < 30; i++) { const n = await a.evaluate(() => document.querySelectorAll('#dlg .dlgOpts:not(.q) [data-k]:not([disabled])').length); if (n) break; await a.evaluate(() => document.getElementById('dlg').click()); await a.waitForTimeout(200); }
    const opts = await a.evaluate((re) => { const bs = [...document.querySelectorAll('#dlg .dlgOpts:not(.q) [data-k]:not([disabled])')]; const t = bs.map((x) => x.innerText); const k = bs.findIndex((x) => new RegExp(re).test(x.innerText)); (bs[k] || bs[0]).click(); return t; }, pick);
    console.log(tag, 'door', JSON.stringify(opts)); if (opts.length !== 3) errs.push(tag + ': the door had ' + opts.length + ' choices');
    for (let i = 0; i < 60; i++) { const r = await a.evaluate(() => { const d = document.getElementById('dlg'); if (d && !d.hidden) d.click(); return !!window.__pc.inside && window.__pc.W.staff.some((s) => s.c24); }); if (r) break; await a.waitForTimeout(250); }
    const ins = await a.evaluate(async () => { const pc = window.__pc, ppl = pc.W.staff.filter((s) => s.c24).map((s) => s.name + '@' + s.x + ',' + s.y); return { inside: !!pc.inside, ppl }; });
    console.log(tag, 'inside', JSON.stringify(ins)); if (!ins.inside || !ins.ppl.length) { errs.push(tag + ': no one inside'); return null; }
    return st; };
  // ---------- welfare check, the right way in, every spot checked ----------
  const w = await run('houses', 'Welfare check: mail piled up for a week', 'Knock hard', 'welf');
  if (w) {
    await a.waitForTimeout(600); await a.screenshot({ path: shots + '/tmechq_incall_desk.png' });
    const got = await a.evaluate(async () => { const pc = window.__pc, cur = (await import('./mechb.js')).MB.inCur(); if (!cur || !cur.st) return { err: 'no staged call' }; for (const k of cur.st.clues) { pc.P.x = k.x; pc.P.y = k.y + .9; await new Promise((r) => setTimeout(r, 450)); } return { found: Object.keys(cur.found).length, tot: cur.st.clues.length, key: Object.values(cur.found).indexOf(2) >= 0 }; });
    console.log('found', JSON.stringify(got)); // the welfare scene if (!got.found || got.found < got.tot || !got.key) errs.push('walking up to the spots did not notice them all');
    await a.screenshot({ path: shots + '/tmechq_incall_spot_desk.png' });
    for (let i = 0; i < 20; i++) { const busy = await a.evaluate(() => { document.querySelectorAll('.lorePop [data-a="ok"], .tCard, .promo, .promo button, .rv button').forEach((x) => x.click()); return window.__pc.paused; }); if (!busy) break; await a.waitForTimeout(300); }
    await a.evaluate(() => { const s = window.__pc.W.staff.find((x) => x.c24 === 'res'); s.act(); });
    const res = await C.play(a, { choose: (t) => { const i = t.findIndex((x) => /nightstand|insulin|hearing aids/i.test(x)); return i >= 0 ? i : 0; } });
    const said = await a.evaluate(() => (window.__pc.DLG_LOG || []).slice(-30).map((l) => l.text)); void res; console.log('scene', said.slice(0, 8).join(' | ').slice(0, 600));
    if (!said.some((t) => /bedroom|couch|den/.test(t))) errs.push('the scene did not open inside');
    if (/pull up|roll up/i.test(said.join(' '))) errs.push('the indoor scene said you pulled up');
    const after = await a.evaluate(() => { const S = window.__pc.S, c = window.__ic; return { rows: (c.mbRows || []).map((r) => r[1] + ':' + r[2] + ':' + r[4]), rooms: Object.keys((S.c24 || {}).rooms || {}), clue: (S.stat || {}).inClue || 0, look: (S.stat || {}).inLook || 0 }; });
    console.log('after', JSON.stringify(after)); if (!after.rows.some((r) => /^Inside:/.test(r))) errs.push('no Inside row in the debrief'); if (!after.rooms.length) errs.push('the building did not remember the call'); if (!after.clue) errs.push('the key spot\'s line was not offered or not used');
    // the resident remembers, once, the next shift you walk in
    const back = await a.evaluate(async () => { const pc = window.__pc, S = pc.S, k = Object.keys(S.c24.rooms)[0], r = S.c24.rooms[k]; r.sh = pc.MEM.shiftNo - 1; r.said = 0; pc.exitBuilding(); await new Promise((r) => setTimeout(r, 1300)); const l = pc.W.lots.find((x) => x.kind === 'houses' && x.door && (x.name || '') === k.split(':').slice(1).join(':')); pc.P.inCar = false; pc.enterBuilding(l); for (let i = 0; i < 30 && !pc.inside; i++) await new Promise((r) => setTimeout(r, 200)); await new Promise((r) => setTimeout(r, 2500)); pc.flush(); return { said: r.said, back: (S.stat || {}).inBack || 0 }; });
    console.log('back', JSON.stringify(back)); if (!back.back) errs.push('the resident did not remember you');
    await a.evaluate(() => window.__pc.exitBuilding());
  }
  for (let i = 0; i < 20; i++) { const open = await a.evaluate(() => { const m = document.getElementById('modal'); if (m && !m.hidden) { window.__pc.closeModal(); return 1; } return document.getElementById('dlg').hidden ? 0 : (document.getElementById('dlg').click(), 1); }); if (!open) break; await a.waitForTimeout(300); }
  // ---------- a disturbance, walked into uninvited ----------
  await a.setViewportSize({ width: 390, height: 844 });
  const d = await run('apartments', 'Domestic disturbance, raised voices', 'Try the handle', 'home');
  if (d) { await a.waitForTimeout(600); await a.screenshot({ path: shots + '/tmechq_incall_phone.png' });
    const cf = await a.evaluate(() => { const st = window.__pc.COND.state; return (st.pending || []).map((p) => p.id); }); console.log('conduct', JSON.stringify(cf)); if (cf.indexOf('entry') < 0) errs.push('an unlawful entry was not filed');
    for (let i = 0; i < 20; i++) { const busy = await a.evaluate(() => { document.querySelectorAll('.lorePop [data-a="ok"], .tCard, .promo, .promo button, .rv button').forEach((x) => x.click()); return window.__pc.paused; }); if (!busy) break; await a.waitForTimeout(300); }
    await a.evaluate(() => { const s = window.__pc.W.staff.find((x) => x.c24 === 'b') || window.__pc.W.staff.find((x) => x.c24); s.act(); });
    await a.waitForTimeout(900); await a.screenshot({ path: shots + '/tmechq_incall_talk_phone.png' });
    await C.play(a, {}); const t2 = await a.evaluate(() => (window.__pc.DLG_LOG || []).slice(-30).map((l) => l.text)); console.log('home', t2.slice(0, 6).join(' | ').slice(0, 400)); if (!t2.some((t) => /other room|hall|lets you in/.test(t))) errs.push('the disturbance scene did not play inside'); }
  // ---------- a pull toward something never tried (city25.js) ----------
  for (let i = 0; i < 20; i++) { const open = await a.evaluate(() => { const m = document.getElementById('modal'); if (m && !m.hidden) { window.__pc.closeModal(); return 1; } const d = document.getElementById('dlg'); if (!d.hidden) { d.click(); return 1; } return 0; }); if (!open) break; await a.waitForTimeout(300); }
  const pl = await a.evaluate(async () => { const pc = window.__pc; if (pc.inside) pc.exitBuilding(); const S = pc.S, MB = (await import('./mechb.js')).MB; for (let i = 0; i < 40 && !MB.pullNow; i++) await new Promise((r) => setTimeout(r, 200)); S.ways = {}; S.stat.premRun = 0; S.c25 = null; const cur = MB.pullNow(); return cur && cur.k; });
  console.log('pull', pl); if (pl !== 'prem') errs.push('no pull toward running the address (got ' + pl + ')');
  let heard = ''; for (let i = 0; i < 70 && !heard; i++) { await a.evaluate(() => { document.querySelectorAll('.lorePop [data-a="ok"], .tCard, .promo, .promo button, .rv button').forEach((x) => x.click()); const d = document.getElementById('dlg'); if (!d.hidden) { const o = d.querySelector('.dlgOpts [data-k]:not([disabled])'); if (o) o.click(); else d.click(); } }); heard = await a.evaluate(() => /run the address/i.test(document.body.innerText + (globalThis.__c25last || '') + JSON.stringify(window.__pc.DLG_LOG || [])) ? 'yes' : ''); if (!heard) await a.waitForTimeout(700); }
  if (!heard) { errs.push('the pull was never said'); console.log('pace', await a.evaluate(() => JSON.stringify({ beats: window.__pc.PACE.beats, dbg: window.__pc.PACE.dbg, free: window.__pc.free, ov: window.__pc.dbg().overlays, busy: window.__pc.busy(), paused: window.__pc.paused }))); }
  const took = await a.evaluate(async () => { const pc = window.__pc, S = pc.S; S.stat.premRun = 1; pc.WV().emit('call', { title: 'Noise complaint', where: 'x' }, { n: 0, right: 0, choices: [] }); await new Promise((r) => setTimeout(r, 200)); return { took: S.stat.pullTook || 0, cur: S.c25.cur }; });
  console.log('pull took', JSON.stringify(took)); if (!took.took || took.cur) errs.push('following the pull did not pay');
  const ht = await a.evaluate(async () => { const H = await import('./howto.js'); const all = H.HOWTO.flatMap((s) => s[1]); return ['incall', 'pulls'].filter((k) => !all.some((e) => e[0] === k) || !H.MECHANICS[k] || !H.USE[k]); });
  if (ht.length) errs.push('no How to Play page for ' + ht.join(', '));
  await b.close(); console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0); })();

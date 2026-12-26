// Playstyles in the career (career19.js, mech-p): the five-shift review and the monthly awards name your style and pay
// something that fits; the partner you ride with leans the call mix and pays back their kind of call, with their own
// evening; days and mids say what they bring and pay it; foot, bike and horse titles on the ID card and in the career
// log; three rests or three study groups in four evenings pay back the next shift.
const { chromium } = require('playwright'); const fs = require('fs'); const C = require('./_calls.js');
(async () => { const errs = [];
  const shots = process.env.SHOTS || 'out'; try { fs.mkdirSync(shots, { recursive: true }); } catch (e) {}
  const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); a.on('pageerror', (e) => errs.push(e.message));
  await C.boot(a, { xp: 1300, calls: 30, cash: 100, stat: { shifts: 15 }, cal: { day: 6 }, build: 'talker', npc: {}, cfg: { rideWith: 'walsh' } }, '&calm&seed=19');
  await a.evaluate(async () => { const pc = window.__pc; pc.VAR.wantPair = () => false; pc.holdCalls(99999); if (pc.curCall) pc.dropCall(); document.querySelectorAll('.rv').forEach((x) => x.remove()); const bn = document.getElementById('banner'); if (bn) bn.style.visibility = 'hidden'; const MB = (await import('./mechb.js')).MB; await MB.c14(); });
  let loaded = false; for (let i = 0; i < 80 && !loaded; i++) { loaded = await a.evaluate(async () => { const MB = (await import('./mechb.js')).MB; return !!(MB.c19rev && MB.ptLean && MB.ptEve); }); if (!loaded) await a.waitForTimeout(250); } if (!loaded) errs.push('career19.js did not load');
  const drain = async () => { for (let i = 0; i < 40; i++) { const d = await a.evaluate(() => { document.querySelectorAll('.promo button, .rv button').forEach((x) => x.click()); const d = document.getElementById('dlg'); if (d.hidden) return true; const o = d.querySelector('.dlgOpts [data-k]'); if (o) o.click(); else d.click(); return false; }); if (d) return; await a.waitForTimeout(220); } };
  // ---------- the review names your style and pays it ----------
  const rv = await a.evaluate(async () => { const pc = window.__pc, S = pc.S, N = [].concat(pc.NPCS), n = N.find((x) => x.id) || {}; S.npc[n.id] = 3; S.dor = [1, 2, 3, 4, 5].map(() => ({ r: [5, 4, 6, 3, 5] })); S.rev = null;
    const m = await import('./career15.js'); S.build = 'talker'; const h = m.review(); /* set after the await: the build check can run in between */ return { h, n: n.id, v: S.npc[n.id] }; });
  console.log('review', rv.h.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').slice(-260), 'friendship', rv.v);
  if (!/c19Sty/.test(rv.h) || !/a talker/.test(rv.h)) errs.push('the review did not name the talker'); if (rv.v !== 4) errs.push('the talker\'s reward did not reach the best regular');
  // a hybrid gets its own name and both rewards
  const hy = await a.evaluate(async () => { const S = window.__pc.S; S.buildHy = 'book+talker'; const s0 = window.__pc.COND.standing(); const h = (await import('./mechb.js')).MB.c19rev(); const s1 = window.__pc.COND.standing(); S.buildHy = null; return { h, up: s1 - s0 }; });
  if (!/The Mediator/.test(hy.h) || !(hy.up > 0)) errs.push('a hybrid was not named or did not get both rewards: ' + hy.up);
  // ---------- the monthly awards ----------
  await a.evaluate(() => { const S = window.__pc.S; S.carLog = [['ribbon', 'Pinned the comm ribbon', 3, 'Noise complaint']]; S.cere = { m: 'x', at: 0 }; });
  await a.evaluate(async () => (await import('./career17.js')).ceremony());
  let said = ''; for (let i = 0; i < 30; i++) { const r = await a.evaluate(() => { const d = document.getElementById('dlg'); const t = d.hidden ? '' : d.textContent; if (!d.hidden) d.click(); return t; }); if (/Yours: /.test(r)) said = r; if (await a.evaluate(() => !!document.querySelector('.c17C'))) break; await a.waitForTimeout(200); }
  const cm = await a.evaluate(() => (document.querySelector('.c19Cs') || {}).textContent || ''); console.log('awards', cm, '|', said.slice(0, 120));
  if (!said) errs.push('Castillo did not name your style at the awards'); if (!/Your style/.test(cm)) errs.push('the awards card has no style row');
  await a.waitForTimeout(1200); await a.screenshot({ path: shots + '/tmechp_awards_desk.png' }); await a.evaluate(() => { const b = document.getElementById('c17Ok'); if (b) b.click(); });
  // ---------- the partner's kind of call ----------
  const ln = await a.evaluate(async () => { const S = window.__pc.S, MB = (await import('./mechb.js')).MB; S.vpart = 'walsh'; const r = { dispute: MB.ptLean(['Neighbor dispute over a fence', 2, 'any', 'x']), theft: MB.ptLean(['Phone stolen at the bus stop', 3, 'any', 'x']) };
    S.vpart = null; S.cfg.rideWith = 'solo'; r.solo3 = MB.ptLean(['Snake in a garage', 3, 'any', 'x']); r.solo1 = MB.ptLean(['Cover requested', 1, 'any', 'x']); S.vpart = 'walsh'; S.cfg.rideWith = 'walsh'; return r; });
  console.log('lean', JSON.stringify(ln)); if (ln.dispute !== 1.5 || ln.theft !== 1 || ln.solo3 !== 1.5 || ln.solo1 !== 1) errs.push('the call mix does not lean to the partner you picked');
  const pk = await a.evaluate(async () => { const pc = window.__pc, S = pc.S; S.pmem = S.pmem || {}; S.pmem.walsh = { t: 60, log: [] }; pc.WV().emit('call', { title: 'Noise complaint on Ibis', prio: 3 }, { choices: [] }); return { t: S.pmem.walsh.t, n: (S.stat || {}).ptKind || 0 }; });
  if (pk.t !== 61 || !pk.n) errs.push('Walsh\'s kind of call did not pay his trust: ' + JSON.stringify(pk));
  // the partner's own evening, then the next shift leans harder
  const eo = await a.evaluate(async () => { const MB = (await import('./mechb.js')).MB; return MB.ptEve(window.__pc.S); }); if (!eo || eo.pk !== 'walsh') errs.push('no evening with Walsh on the card');
  if (eo) { await a.evaluate(async (o) => { const MB = (await import('./mechb.js')).MB; window.__evd = 0; MB.ptEvePlay(o, () => { window.__evd = 1; }); }, eo); await drain();
    const ev = await a.evaluate(async () => { const S = window.__pc.S, MB = (await import('./mechb.js')).MB; return { done: window.__evd, t: S.pmem.walsh.t, pe: S.c19.pe, again: !!MB.ptEve(S) }; }); console.log('evening', JSON.stringify(ev));
    if (!ev.done || ev.t !== 65 || !ev.pe || ev.again) errs.push('the evening with Walsh did not pay, set the next shift or stay once a week'); }
  // ---------- days and mids ----------
  const dm = await a.evaluate(async () => { const pc = window.__pc, S = pc.S; S.shift = 'day'; const n = [].concat(pc.NPCS).filter((x) => !x.cat)[1]; pc.WV().emit('talk', { n }, 'x'); pc.WV().emit('talk', { n }, 'x'); const day = (S.c19.dt || {}).n;
    S.shift = 'mid'; pc.WV().emit('call', { title: 'Cover requested: man with a bat', prio: 1 }, { choices: [] }); return { day, pd: S.c19.pd || null, regs: (pc.regs || []).length }; });
  console.log('day/mid', JSON.stringify(dm)); if (dm.day !== 1) errs.push('a day shift did not count the regular once'); if (dm.regs && !dm.pd) errs.push('a mid shift gave no pass-down');
  if (dm.pd) { const ok = await a.evaluate((pd) => { const pc = window.__pc; pc.WV().emit('talk', { n: { id: pd.id, name: pd.name } }, 'x'); return !!pc.S.c19.pd.done; }, dm.pd); if (!ok) errs.push('checking on the pass-down name did not pay'); }
  // ---------- foot, bike, horse titles ----------
  await a.evaluate(() => { window.__pc.S.c19.tm.bike = 399; });
  const ad = await a.evaluate(async () => { const S = window.__pc.S, MB = (await import('./mechb.js')).MB; MB.c19add('bike', 5); return { id: MB.c19id(), t: S.c19.ttl.bike, log: (S.carLog || []).some((x) => x[0] === 'title' && /Bike Officer/.test(x[1])), card: window.__pc.idCard ? 1 : 0 }; });
  console.log('title', JSON.stringify(ad)); if (ad.t !== 1 || !/Bike Officer/.test(ad.id) || !ad.log) errs.push('400 bike tiles did not earn Bike Officer on the card and in the log');
  // ---------- quiet evenings ----------
  const qe = await a.evaluate(() => { const pc = window.__pc, S = pc.S; S.offLog = [{ k: 'partner' }, { k: 'rest' }, { k: 'rest' }, { k: 'rest' }]; pc.WV().emit('shift'); return S.c19.boostR || null; });
  if (!qe || qe.n !== 2) errs.push('three rests in four did not set rested and sharp');
  const sq = await a.evaluate(() => { const pc = window.__pc, S = pc.S; S.offLog = S.offLog.concat([{ k: 'study' }, { k: 'study' }, { k: 'study' }]); pc.WV().emit('shift'); return { c: S.c19.captain, log: (S.carLog || []).some((x) => /Study captain/.test(x[1])) }; });
  if (!sq.c || !sq.log) errs.push('three study groups did not make you study captain');
  // ---------- How to Play ----------
  const ht = await a.evaluate(async () => { const H = await import('./howto.js'); const all = H.HOWTO.flatMap((s) => s[1]); return ['mystyle', 'ptkind', 'shiftperk', 'modetitle', 'evestyle'].filter((k) => !all.some((e) => e[0] === k) || !H.MECHANICS[k]); });
  if (ht.length) errs.push('no How to Play page or registry row for ' + ht.join(', '));
  await b.close(); console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0); })();

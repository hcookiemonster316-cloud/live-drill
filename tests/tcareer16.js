// Career, part four (career16.js): 143 the CIT course books a class, its role-play certifies you (two of three), and a
// crisis talk then offers mobile crisis: Dana arrives two turns later as a helper, and a win with her is a warm handoff
// that pays; 144 the armory bench at inspection (the chapter's cleaning order, a wrong card says the rule, a clean
// weapon is a bonus row and a Ready mark); 145 safe storage at home (a lapse is a conduct note, the right way +1
// standing once a week)
const { chromium } = require('playwright'); const fs = require('fs'); const C = require('./_calls.js');
(async () => { const errs = [];
  const shots = process.env.SHOTS || 'out'; try { fs.mkdirSync(shots, { recursive: true }); } catch (e) {}
  const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); a.on('pageerror', (e) => errs.push(e.message));
  await C.boot(a, { xp: 900, calls: 12, cash: 9000, stat: { shifts: 3 } }, '&calm&seed=7');
  await a.evaluate(async () => { const pc = window.__pc; pc.VAR.wantPair = () => false; pc.holdCalls(99999); if (pc.curCall) pc.dropCall(); document.querySelectorAll('.rv').forEach((x) => x.remove()); const bn = document.getElementById('banner'); if (bn) bn.style.visibility = 'hidden'; const MB = (await import('./mechb.js')).MB; await MB.c14(); });
  let loaded = false; for (let i = 0; i < 60 && !loaded; i++) { loaded = await a.evaluate(async () => { const MB = (await import('./mechb.js')).MB; return !!(MB.citClass); }); if (!loaded) await a.waitForTimeout(250); } if (!loaded) errs.push('the career modules did not load');
  const tap = async (sel) => { await a.waitForSelector(sel); await a.evaluate((q) => { document.querySelectorAll('.promo button, .rv button').forEach((x) => x.click()); document.querySelector(q).click(); }, sel); };
  // play a dialogue: advance lines, pick options by a test
  const play = async (want, shot) => { let shotDone = false; for (let i = 0; i < 160; i++) { const st = await a.evaluate((w) => { document.querySelectorAll('.promo button, .rv button').forEach((x) => x.click()); const d = document.getElementById('dlg'); if (d.hidden) return 'done'; const o = [...d.querySelectorAll('.dlgOpts [data-k]')]; if (o.length) { const re = new RegExp(w, 'i'); const k = o.find((x) => re.test(x.innerText)) || o[0]; return { n: o.length, pick: o.indexOf(k) }; } d.click(); return 'line'; }, want);
      if (st === 'done') return true; if (st && st.n) { if (shot && !shotDone) { shotDone = true; await a.screenshot({ path: shot }); } await a.evaluate((k) => document.querySelectorAll('#dlg .dlgOpts [data-k]')[k].click(), st.pick); } await a.waitForTimeout(160); } return false; };
  // ---------- 143: the course books a class ----------
  await a.evaluate(() => window.__pc.SPEND.buy('c:cit')); const en = await a.evaluate(() => { const S = window.__pc.S; return { c: !!(S.courses || {}).cit, eve: S.courseEve, cert: !!(S.certs || {}).cit }; });
  console.log('enrolled', JSON.stringify(en)); if (!en.c || !/CIT/.test(en.eve || '') || en.cert) errs.push('buying CIT should enroll and book the class, not certify');
  await a.evaluate(() => window.__pc.closeModal());
  await a.evaluate(() => { window.__eveDone = 0; window.__pc.OT.choose(() => { window.__eveDone = 1; }); }); await a.waitForSelector('.otPick'); const opt = await a.evaluate(() => document.querySelector('.otPick').innerText); if (!/Class tonight/.test(opt)) errs.push('the evening is not the class: ' + opt);
  await tap('.otPick');
  const RIGHT = 'killing yourself|believe you\'re scared|someone you trust';
  // the first try: miss two of three, so the class sits again next evening
  let n = 0; const ok1 = await play('so much to live|isn\'t real|ambulance is coming'); if (!ok1) errs.push('the role-play did not finish'); await a.waitForTimeout(400);
  const after1 = await a.evaluate(() => { const S = window.__pc.S; return { eve: S.courseEve, cert: !!(S.certs || {}).cit }; }); console.log('after a miss', JSON.stringify(after1)); if (after1.cert || !/CIT/.test(after1.eve || '')) errs.push('a missed role-play should keep the class booked, uncertified');
  await a.evaluate(() => { window.__pc.OT.choose(() => { window.__eveDone = 2; }); }); await a.waitForSelector('.otPick'); await tap('.otPick');
  await a.setViewportSize({ width: 390, height: 844 }); const ok2 = await play(RIGHT, shots + '/tmecho_cit_class_phone.png'); await a.setViewportSize({ width: 1100, height: 760 }); if (!ok2) errs.push('the second role-play did not finish');
  for (let i = 0; i < 20; i++) { await a.waitForTimeout(250); const d = await a.evaluate(() => { const d = document.getElementById('dlg'); if (!d.hidden) { d.click(); return false; } return true; }); if (d) break; }
  const cert = await a.evaluate(() => { const S = window.__pc.S; return { cert: !!(S.certs || {}).cit, stat: (S.stat || {}).citCert || 0, log: (S.carLog || []).some((x) => /Crisis Intervention/.test(x[1])), eve: window.__eveDone, card: window.__pc.CERT ? /Crisis Intervention Team/.test(window.__pc.CERT.card()) : null }; });
  console.log('certified', JSON.stringify(cert)); if (!cert.cert || !cert.stat || !cert.log) errs.push('passing the role-play did not certify (or the career log missed it)'); if (cert.eve !== 2) errs.push('the evening did not hand back to the next shift');
  // ---------- 143: mobile crisis on a crisis talk ----------
  await a.evaluate(() => { const pc = window.__pc; window.__deHow = null; pc.DE.start({ deesc: 'garage', title: 'Man at the rail', where: 'Harbor Street garage' }, (how) => { window.__deHow = how; }); });
  await a.waitForSelector('#deLive .deOpts [data-k]'); const btn = await a.evaluate(() => { const b = document.getElementById('deMct'); return b ? b.innerText : null; }); if (!/mobile crisis/i.test(btn || '')) errs.push('no Request mobile crisis button on a crisis talk: ' + btn);
  await a.setViewportSize({ width: 390, height: 844 }); await a.waitForTimeout(500); await a.screenshot({ path: shots + '/tmecho_cit_talk_phone.png' }); await a.setViewportSize({ width: 1100, height: 760 });
  await tap('#deMct'); let dana = false, used = false;
  for (let i = 0; i < 12; i++) { await a.waitForTimeout(250); const s = await a.evaluate(() => { const el = document.getElementById('deLive'); if (!el || el.hidden) return 'end'; const th = el.querySelector('.deThird'); const o = [...el.querySelectorAll('.deOpts [data-k]')]; const pick = o.find((x) => /Dana's here|She's good at this/.test(x.innerText)) || o.find((x) => /suicide|killing|kept you going/i.test(x.innerText)) || o.find((x) => /side-on|step back|listen|feeling|happened/i.test(x.innerText)) || o[0]; const r = { th: !!th && /Dana/.test(th.innerText), dana: !!pick && /good at this/.test(pick.innerText), lbl: pick ? pick.innerText : '' }; if (pick) pick.click(); return r; });
    if (s === 'end') break; if (s.th && !dana) { dana = true; await a.screenshot({ path: shots + '/tmecho_cit_dana_desk.png' }); } if (s.dana) used = true; }
  if (!dana) errs.push('Dana never arrived on the talk'); if (!used) errs.push('the talk never offered "bring the counselor in"');
  for (let i = 0; i < 30; i++) { const e = await a.evaluate(() => { const el = document.getElementById('deLive'); if (!el || el.hidden) return true; const o = el.querySelector('.deOpts [data-k]'); if (o) o.click(); return false; }); if (e) break; await a.waitForTimeout(250); }
  await a.waitForTimeout(500); const endTxt = await a.evaluate(() => { const m = document.getElementById('modal'); return m.hidden ? '' : m.innerText; }); const ho = await a.evaluate(() => ((window.__pc.S.stat || {}).citHandoff || 0)); console.log('talk end', JSON.stringify(endTxt.slice(0, 160)), 'handoffs', ho);
  if (!/Dana|mobile crisis/i.test(endTxt)) errs.push('the end of the talk says nothing about mobile crisis');
  await a.evaluate(() => { const b = [...document.querySelectorAll('#modal button')].pop(); if (b) b.click(); window.__pc.closeModal(); });
  // ---------- 144: the armory bench ----------
  const steps = await a.evaluate(async () => (await import('./career16.js')).STEPS.map((s) => s[1]));
  await a.evaluate(() => window.__pc.ACAD.inspMenu()); await a.waitForSelector('#inGun'); await tap('#inGun'); await a.waitForSelector('.c16Cards button');
  // one wrong card first: it says the rule
  await a.evaluate((s0) => { const w = [...document.querySelectorAll('.c16Cards button')].find((x) => x.innerText.trim() !== s0); w.click(); }, steps[0]); const sayNo = await a.evaluate(() => document.querySelector('.c16Say').innerText); if (!/Not yet/.test(sayNo)) errs.push('a wrong card did not say the rule: ' + sayNo);
  for (let k = 0; k < steps.length; k++) { await a.waitForFunction((t) => [...document.querySelectorAll('.c16Cards button')].some((x) => x.innerText.trim() === t && !x.disabled), steps[k], { timeout: 4000 }).catch(() => errs.push('step ' + (k + 1) + ' card missing'));
    if (k === 3) { await a.setViewportSize({ width: 390, height: 844 }); await a.waitForTimeout(400); await a.screenshot({ path: shots + '/tmecho_bench_phone.png' }); await a.setViewportSize({ width: 1100, height: 760 }); }
    await a.evaluate((t) => { const x = [...document.querySelectorAll('.c16Cards button')].find((y) => y.innerText.trim() === t); if (x) x.click(); }, steps[k]); await a.waitForTimeout(120); }
  await a.waitForSelector('#c16Ok'); await a.waitForTimeout(500); await a.evaluate(() => document.querySelectorAll('.promo button, .rv button').forEach((x) => x.click())); await a.waitForTimeout(400); await a.screenshot({ path: shots + '/tmecho_bench_done_desk.png' }); await tap('#c16Ok'); await a.waitForSelector('#inGo');
  const insp = await a.evaluate(() => ({ row: /Duty weapon cleaned/.test(document.querySelector('.inGun').innerText) && !!document.querySelector('.inGun .ok'), ready: window.__pc.S.wReady, dis: document.getElementById('inGun').disabled }));
  console.log('inspection', JSON.stringify(insp)); if (!insp.row || !insp.ready || !insp.dis) errs.push('a clean weapon did not show on inspection or leave the Ready mark');
  await a.evaluate(() => window.__pc.closeModal());
  // ---------- 145: safe storage ----------
  const run = async (re) => { await a.evaluate(async () => { const MB = (await import('./mechb.js')).MB; window.__hsDone = 0; window.__hsOn = MB.homeStore(() => { window.__hsDone = 1; }); }); if (!(await a.evaluate(() => window.__hsOn))) { errs.push('no storage scene'); return; } await play(re); };
  const s0 = await a.evaluate(() => window.__pc.COND.standing());
  await run('Top shelf'); const lapse = await a.evaluate(() => (window.__pc.COND.state.pending || []).some((p) => p.id === 'storage')); if (!lapse) errs.push('a lapse made no conduct note');
  const again = await a.evaluate(async () => (await import('./mechb.js')).MB.homeStore(() => {})); if (again) errs.push('the storage scene came twice in one shift');
  await a.evaluate(() => { window.__pc.S.hstore.sh = -9; }); await run('gun box'); const s1 = await a.evaluate(() => window.__pc.COND.standing()); console.log('standing', s0, '->', s1, 'done', await a.evaluate(() => window.__hsDone));
  if (!(s1 > s0)) errs.push('storing it right did not add standing');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();

// people mechanics, part two (meche.js): a want you can help with (item 115), introducing two people (item 109) and a
// second chance for a repeat offender (item 114).
// Want: a regular at 3 hearts names what they want; the right office files it; next shift in their district it is on
// the street (a prop by their place), they get a heart, the Gazette runs it, and they thank you the next time you talk.
// Introduce: a regular who needs what another has; Introduce walks them over; a later shift brings a heart from each.
// Referral: at the second meeting with a repeat offender, a referral that fits; handled fairly, the third run-in is
// skipped and dispatch says it worked.
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  const PORT = process.env.PORT || 8765;
  await a.goto('http://localhost:' + PORT + '/academy/?mock&skiptitle&calm&seed=7&people&refer');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 99 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {});
  await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 }); await a.waitForTimeout(1200);
  await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); if (pc.late && pc.late.unpause) pc.late.unpause(); });
  const pickOpt = async (re, tries) => { for (let i = 0; i < (tries || 40); i++) { await a.waitForTimeout(250); const r = await a.evaluate((src) => { const d = document.getElementById('dlg'), o = [...d.querySelectorAll('.dlgOpts [data-k]')], m = o.find((x) => new RegExp(src).test(x.textContent)); if (m) { m.click(); return 'hit'; } if (o.length) return 'other:' + o.map((x) => x.textContent).join(' | '); if (!d.hidden) d.click(); return ''; }, re.source); if (r === 'hit') return true; if (r.slice(0, 6) === 'other:') return r; } return false; };
  const finish = async () => { for (let i = 0; i < 40; i++) { const open = await a.evaluate(() => { const d = document.getElementById('dlg'); if (d.hidden) return false; const o = d.querySelector('.dlgOpts [data-k]'); if (o) o.click(); else d.click(); return true; }); if (!open) return; await a.waitForTimeout(200); } };
  const said = () => a.evaluate(() => (window.__pc.DLG_LOG || []).slice(-12).map((x) => (Array.isArray(x) ? x.join(' ') : JSON.stringify(x))).join(' / '));
  const talkTo = (id) => a.evaluate((id) => { const pc = window.__pc; pc.closeModal(); const n = pc.NPCS.find((x) => x.id === id); pc.npcTalk({ n, x: pc.P.x, y: pc.P.y, ph: 0 }); }, id);
  const ready = async () => { await a.evaluate(async () => { (await import('./mechb.js')).MB.memTalk({ n: window.__pc.NPCS.find((x) => x.id === 'delgado') }, 'x'); }); await a.waitForFunction(async () => (await import('./mechb.js')).MB.meReady(), null, { timeout: 8000 }).catch(() => errs.push('meche.js never loaded')); };
  // 1) a want: Delgado's bench
  await a.evaluate(() => { const S = window.__pc.S; S.npc.delgado = 3; S.want = {}; delete S.peSh; delete S.mqSh; delete S.fbSh; }); await ready();
  await a.evaluate(() => { delete window.__pc.S.peSh; window.__pc.S.want = {}; }); await talkTo('delgado');
  const w1 = await pickOpt(/Parks Department/); if (w1 !== true) errs.push('Delgado did not name what he wants: ' + w1);
  await a.waitForTimeout(300); if (process.env.SHOT) await a.screenshot({ path: process.env.SHOT }); await finish();
  const wf = await a.evaluate(() => JSON.stringify(window.__pc.S.want.delgado)); console.log('want', wf); if (!/filed/.test(wf)) errs.push('the right office did not file it');
  await a.evaluate(async () => { const pc = window.__pc, S = pc.S; S.want.delgado.sh = -1; S.want.delgado.d = pc.W.did; window.__xp0 = S.xp; const m = await import('./meche.js'); m.tick((await import('./mechb.js')).MB.H); });
  const done = await a.waitForFunction(() => (window.__pc.S.stat || {}).wantDone, null, { timeout: 25000 }).then(() => true).catch(() => false); if (!done) errs.push('the want was never granted (pacing beat)');
  await a.waitForTimeout(1600);
  const wr = await a.evaluate(() => { const pc = window.__pc, S = pc.S, pr = pc.W.props.find((p) => p.meW === 'delgado'); if (pr) pc.P.x = pr.x - 2, pc.P.y = pr.y - 1; return { npc: S.npc.delgado, prop: pr && pr.t, gz: (S.gzB || []).length, xp: S.xp - window.__xp0, st: S.want.delgado.st }; });
  console.log('granted', JSON.stringify(wr)); if (wr.npc !== 4 || wr.prop !== 'bench' || !wr.gz) errs.push('granting did not change the street, trust and paper: ' + JSON.stringify(wr));
  await a.waitForTimeout(800); if (process.env.SHOT2) await a.screenshot({ path: process.env.SHOT2 });
  await talkTo('delgado'); await a.waitForTimeout(600); const th = await said(); await finish(); if (!/Look at them sit/.test(th)) errs.push('Delgado did not thank you: ' + th.slice(-200));
  // 2) introduce Ms. Okafor to Sgt. Pruitt
  await a.evaluate(() => { const S = window.__pc.S; S.npc.okafor = 2; S.npc.pruitt = 2; S.intro = {}; delete S.peSh; }); await talkTo('okafor');
  const i1 = await pickOpt(/Introduce her to Sgt\. Pruitt/); if (i1 !== true) errs.push('no Introduce option for Okafor: ' + i1); await finish();
  await a.evaluate(async () => { const S = window.__pc.S; S.intro.okafor.sh = -1; const m = await import('./meche.js'); m.tick((await import('./mechb.js')).MB.H); });
  const idn = await a.waitForFunction(() => (window.__pc.S.stat || {}).introDone, null, { timeout: 25000 }).then(() => true).catch(() => false); if (!idn) errs.push('the introduction never paid off');
  const ir = await a.evaluate(() => ({ o: window.__pc.S.npc.okafor, p: window.__pc.S.npc.pruitt })); console.log('intro', JSON.stringify(ir)); if (ir.o !== 3 || ir.p !== 3) errs.push('introducing gave no hearts: ' + JSON.stringify(ir));
  await talkTo('pruitt'); await a.waitForTimeout(600); const pt = await said(); await finish(); if (!/story hour|little ones/.test(pt)) errs.push('Pruitt did not say how it went: ' + pt.slice(-200));
  // 3) a referral for Dale Hutchins at the second meeting
  await a.evaluate(async () => { const pc = window.__pc, S = pc.S, m = await import('./mechb.js'), sid = pc.sayAs('t_dale', { name: 'Dale Hutchins', icon: '🧔', role: 'Drives a rusted pickup' }); pc.closeModal(); S.reps = S.reps || {}; S.reps.dale = { st: 1, w: ['talk'], last: 'talk', right: 0, sh: -1 };
    window.__c3 = { rep: { id: 'dale', stage: 1, name: 'Dale Hutchins' }, way: 'talk', cid: sid }; pc.dialogue(m.MB.refer(window.__c3), () => {}, { kicker: 'CALL' }); });
  const r1 = await pickOpt(/repair voucher/); if (r1 !== true) errs.push('no referral at the second meeting: ' + r1); await a.waitForTimeout(300); if (process.env.SHOT3) await a.screenshot({ path: process.env.SHOT3 }); await finish();
  await a.evaluate(async () => { const S = window.__pc.S; S.reps.dale.st = 2; S.reps.dale.ref.sh = -1; const m = await import('./meche.js'); m.tick((await import('./mechb.js')).MB.H); });
  const rw = await a.waitForFunction(() => (window.__pc.S.stat || {}).referWorked, null, { timeout: 25000 }).then(() => true).catch(() => false);
  const rr = await a.evaluate(() => window.__pc.S.reps.dale); console.log('refer', JSON.stringify(rr)); if (!rw || rr.st !== 3 || rr.right < 3) errs.push('the referral did not skip the third run-in: ' + JSON.stringify(rr));
  const twice = await a.evaluate(async () => (await import('./mechb.js')).MB.refer(window.__c3).length); if (twice) errs.push('the referral was offered twice');
  // 4) the journal card names the want and the introduction
  await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); pc.journal(); }); await a.waitForTimeout(300);
  await a.evaluate(() => { const t = document.querySelector('.lkTabs [data-j="cast"]'); if (t) t.click(); }); await a.waitForTimeout(400);
  const jw = await a.evaluate(() => { const l = [...document.querySelectorAll('.tWant')]; if (l[0]) l[0].scrollIntoView(); return l.map((x) => x.textContent); }); console.log('journal', JSON.stringify(jw));
  if (process.env.SHOT4) await a.screenshot({ path: process.env.SHOT4 });
  if (!jw.some((t) => /helped with a bench/.test(t)) || !jw.some((t) => /introduced them/.test(t))) errs.push('the journal card does not show the want or the introduction');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();

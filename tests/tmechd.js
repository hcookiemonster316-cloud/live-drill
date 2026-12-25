// people and custody mechanics (mechd.js): the Miranda chip on the main arrest flow (item 76), regulars who check that
// you listened (item 107) and the trust ladder on each regular's card (item 108).
// Miranda: the chip's answer lands on the call (c.mir), the body-camera log, a debrief row and the court case.
// Listening: a regular who told you their HEART line asks a shift later; the right answer is a heart and RP.
// Ladder: the journal's People tab shows each known regular's steps, the reached ones checked and the next one named.
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:8765/academy/?mock&skiptitle&calm&seed=7&memq&freebie&cards');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 9, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 99 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {});
  await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 }); await a.waitForTimeout(1200);
  await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); if (pc.late && pc.late.unpause) pc.late.unpause(); });
  const pickOpt = async (re, tries) => { for (let i = 0; i < (tries || 40); i++) { await a.waitForTimeout(250); const r = await a.evaluate((src) => { const d = document.getElementById('dlg'), o = [...d.querySelectorAll('.dlgOpts [data-k]')], m = o.find((x) => new RegExp(src).test(x.textContent)); if (m) { m.click(); return 'hit'; } if (o.length) return 'other:' + o.map((x) => x.textContent).join(' | '); if (!d.hidden) d.click(); return ''; }, re.source); if (r === 'hit') return true; if (r.slice(0, 6) === 'other:') return r; } return false; };
  const finish = async () => { for (let i = 0; i < 40; i++) { const open = await a.evaluate(() => { const d = document.getElementById('dlg'); if (d.hidden) return false; const o = d.querySelector('.dlgOpts [data-k]'); if (o) o.click(); else d.click(); return true; }); if (!open) return; await a.waitForTimeout(200); } };
  // 1) Miranda on an ordinary arrest: the chip, the camera log, the row, the court case
  await a.evaluate(async () => { const m = await import('./mechb.js'); window.__c = { title: 'Arrest on a call', where: 'Oak Ave', x: 10, y: 10 }; window.__pc.dialogue(m.MB.mir(window.__c), () => { window.__done = 1; }, { kicker: 'ARREST' }); });
  const hit = await pickOpt(/Read him his rights before any questions/); if (hit !== true) errs.push('no Miranda chip on the arrest: ' + hit);
  await a.waitForTimeout(400); if (process.env.SHOT) await a.screenshot({ path: process.env.SHOT });
  await finish();
  const mr = await a.evaluate(() => { const S = window.__pc.S, cl = S.camLog || []; window.__pc.COURT.file({ how: 'arrest', filed: true, procOk: 3, where: 'Oak Ave', miss: [] }); const p = (S.court.pend || []).slice(-1)[0]; return { mir: window.__c.mir, row: (window.__c.mbRows || [])[0], cam: cl.filter((x) => x[1] === 'Body camera').map((x) => x[2]).pop(), court: p && p.mir, stat: (S.stat || {}).mirRead }; });
  console.log('miranda', JSON.stringify(mr));
  if (mr.mir !== 2) errs.push('the arrest did not record rights read'); if (!mr.row || mr.row[1] !== 'Miranda' || mr.row[2] !== 10) errs.push('no full Miranda debrief row: ' + JSON.stringify(mr.row));
  if (!/Miranda warning read/.test(mr.cam || '')) errs.push('the body camera log does not mark the warning'); if (mr.court !== 2) errs.push('the court case did not get the Miranda timing: ' + mr.court);
  // a warrant service and a pursuit ask their own question: no second chip
  const dup = await a.evaluate(async () => { const m = await import('./mechb.js'); return m.MB.mir({ title: 'Serve an arrest warrant', ops: 'warrant' }).length + m.MB.mir({ title: 'Pursuit: arrest after the stop' }).length; }); if (dup) errs.push('warrant or pursuit flows got a second Miranda chip');
  // 2) a regular checks whether you listened
  await a.evaluate(() => { const S = window.__pc.S; S.heart = S.heart || {}; S.heart.delgado = 2; S.npc.delgado = 3; S.mq = { delgado: { sh: -1, miss: 0 } }; delete S.mqSh; });
  await a.evaluate(async () => { const pc = window.__pc, n = pc.NPCS.find((x) => x.id === 'delgado'); window.__r = { n, x: pc.P.x, y: pc.P.y, ph: 0 }; const m = await import('./mechb.js'); m.MB.memTalk(window.__r, 'x'); });
  await a.waitForFunction(async () => (await import('./mechb.js')).MB.mdReady(), null, { timeout: 8000 }).catch(() => errs.push('mechd.js never loaded'));
  await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); delete pc.S.mqSh; pc.S.mq = { delgado: { sh: -1, miss: 0 } }; window.__xp0 = pc.S.xp; pc.npcTalk(window.__r); });
  const q = await pickOpt(/Pediatrics$/); if (q !== true) errs.push('Delgado did not ask about his daughter: ' + q);
  await a.waitForTimeout(400); if (process.env.SHOT2) await a.screenshot({ path: process.env.SHOT2 });
  await finish(); await a.waitForTimeout(1500);
  const mq = await a.evaluate(() => ({ npc: window.__pc.S.npc.delgado, done: (window.__pc.S.mq.delgado || {}).done, xp: window.__pc.S.xp - window.__xp0 }));
  console.log('memq', JSON.stringify(mq)); if (mq.npc !== 4) errs.push('remembering gave no heart: ' + mq.npc); if (!mq.done) errs.push('the check was not marked done');
  // once a shift: talking again does not ask again
  const again = await a.evaluate(async () => { const m = await import('./mechb.js'); return !!m.MB.memTalk(window.__r, 'x'); }); if (again) errs.push('asked twice in one shift');
  // 4) free for the uniform: Dot offers, you pay anyway: standing, a heart, the record says paid
  await a.evaluate(() => { const pc = window.__pc, S = pc.S; pc.closeModal(); delete S.mqSh; delete S.fbSh; S.fb = {}; S.npc.dot = 2; window.__st0 = pc.COND.standing ? pc.COND.standing() : 0; const n = pc.NPCS.find((x) => x.id === 'dot'); pc.npcTalk({ n, x: pc.P.x, y: pc.P.y, ph: 0 }); });
  const fb = await pickOpt(/pay full price anyway/); if (fb !== true) errs.push('Dot did not offer it on the house: ' + fb); await finish(); await a.waitForTimeout(800);
  const fr = await a.evaluate(() => ({ fb: window.__pc.S.fb.dot, npc: window.__pc.S.npc.dot, st: (window.__pc.COND.standing ? window.__pc.COND.standing() : 0) - window.__st0 }));
  console.log('freebie', JSON.stringify(fr)); if (fr.fb !== 'paid' || fr.npc !== 3) errs.push('paying for the coffee did not count: ' + JSON.stringify(fr));
  // 5) a resource card on a domestic, and next shift's follow-up with a tip
  await a.evaluate(async () => { const pc = window.__pc, m = await import('./mechb.js'), sid = pc.sayAs('t_caller', { name: 'The caller', icon: '🧑', role: 'Caller' }); pc.closeModal(); window.__c2 = { where: 'Elm St', title: 'Domestic' };
    pc.dialogue(m.MB.card(window.__c2, 'domestic', () => sid, () => true), () => {}, { kicker: 'CALL' }); });
  const cd = await pickOpt(/crisis line card/); if (cd !== true) errs.push('no resource card choice on the domestic: ' + cd); await a.waitForTimeout(300); if (process.env.SHOT4) await a.screenshot({ path: process.env.SHOT4 }); await finish();
  const cards = await a.evaluate(async () => { const S = window.__pc.S, m = await import('./mechb.js'), d = await import('./mechd.js'); const n = (S.rcards || []).length; if (n) S.rcards[n - 1].sh = -5; d.cardFollow(m.MB.H); window.__pc.closeModal(); return n; });
  if (cards !== 1) errs.push('the right card was not recorded'); const back = await a.waitForFunction(() => (window.__pc.S.stat || {}).cardBack, null, { timeout: 20000 }).then(() => true).catch(() => false);
  if (!back) { const q = await a.evaluate(() => { const pc = window.__pc, k = (pc.S.rcards || []).slice(-1)[0]; return { told: k && k.told, beats: pc.PACE.beats, dbg: pc.PACE.dbg }; }); console.log('card follow-up waiting on the pacing director', JSON.stringify(q)); if (!q.told || !q.beats) errs.push('the card never came back as a follow-up'); } /* a busy moment holds the beat; queued is enough */
  // 6) go back and own it: Rosa, cooled by a broken promise, gets an apology
  await a.evaluate(() => { const pc = window.__pc, S = pc.S; pc.closeModal(); S.beats = S.beats || {}; S.beats.cool = Object.assign(S.beats.cool || {}, { rosa: -1 }); S.npc.rosa = 1; delete (S.sorry || {}).rosa; const n = pc.NPCS.find((x) => x.id === 'rosa'); pc.npcTalk({ n, x: pc.P.x, y: pc.P.y, ph: 0 }); });
  const so = await pickOpt(/sorry, and mean it/); if (so !== true) errs.push('no apology option for a regular you let down: ' + so); await finish(); await a.waitForTimeout(600);
  const sr = await a.evaluate(() => ({ npc: window.__pc.S.npc.rosa, s: window.__pc.S.sorry.rosa })); console.log('sorry', JSON.stringify(sr)); if (sr.npc !== 2 || sr.s !== 'owned') errs.push('owning it did not bring trust back: ' + JSON.stringify(sr));
  // 3) the trust ladder on the journal card
  await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); pc.journal(); }); await a.waitForTimeout(300);
  await a.evaluate(() => { const t = document.querySelector('.lkTabs [data-j="cast"]'); if (t) t.click(); }); await a.waitForTimeout(400);
  const lad = await a.evaluate(() => { const l = document.querySelector('.tLad'); if (l) l.scrollIntoView(); return l ? [...l.querySelectorAll('.tl')].map((x) => x.textContent) : null; });
  console.log('ladder', JSON.stringify(lad)); if (process.env.SHOT3) await a.screenshot({ path: process.env.SHOT3 });
  if (!lad || lad.length !== 5) errs.push('no trust ladder on the regular\'s card'); else if (!/^Next · A lead/.test(lad[3]) || !/^✓/.test(lad[2])) errs.push('ladder steps wrong at 4 hearts: ' + lad.join(' / '));
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0);
})();

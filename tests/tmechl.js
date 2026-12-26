// investigation, part three, mech-l (mechl.js): the search grid for a missing child and for Samuel at the depot (item
// 78), back at the hour (97), the detective shadow day and its second knock (100), and the notebook that holds ten (104)
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const errs = [];
  const PORT = process.env.PORT || 8765, shots = process.env.SHOTS || 'out'; try { fs.mkdirSync(shots, { recursive: true }); } catch (e) {}
  const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); a.on('pageerror', (e) => errs.push(e.message));
  const save = { cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 2000, calls: 20, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'ch5', tutDone: 1, story: { 0: 99 }, stat: { shifts: 6 }, grp: { 0: { v: [70, 40], met: 99, last: [0, 0] } } };
  await a.goto('http://localhost:' + PORT + '/academy/?mock&skiptitle&calm&seed=5&mechl');
  await a.evaluate((s) => localStorage.setItem('patrolcity:v1', JSON.stringify(s)), save);
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo');
  await a.waitForFunction(() => window.__pc && window.__pc.W && window.__pc.late, null, { timeout: 40000 });
  await a.evaluate(() => { const pc = window.__pc; pc.VAR.wantPair = () => false; pc.holdCalls(99999); if (pc.curCall) pc.dropCall(); try { pc.closeModal(); } catch (e) {} document.querySelectorAll('.rv').forEach((x) => x.remove()); const bn = document.getElementById('banner'); if (bn) bn.style.visibility = 'hidden'; });
  const clearTalk = async (want) => { for (let i = 0; i < 50; i++) { const open = await a.evaluate((w) => { if (document.querySelector('.mlG')) return 'grid'; const d = document.getElementById('dlg'); if (d.hidden) return false; const os = [...d.querySelectorAll('.dlgOpts [data-k]')]; const o = (w && os.find((x) => new RegExp(w).test(x.textContent))) || os[0]; if (o) o.click(); else d.click(); return true; }, want || null); if (!open || open === 'grid') return open; await a.waitForTimeout(200); } };
  await a.waitForTimeout(1200); await clearTalk();
  const host = 'const pc = window.__pc, H = { S: pc.S, award: pc.award, trust: pc.blockTrust, stat: () => {}, saveS: () => {}, CASE: { note: (t) => (window.__mlN = (window.__mlN || []).concat([t])) } };';
  // ---------- 78: a missing child's grid ----------
  const xp0 = await a.evaluate(() => window.__pc.S.xp);
  await a.evaluate(new Function(host + ' window.__x = { k: "Mia", he: 0, u: "2-Baker-4", w2: "Founders Park", xy: [pc.P.x + 3, pc.P.y + 2], seenXY: [pc.P.x, pc.P.y] }; window.__go = 0; return import("./mechl.js").then((m) => m.kidGrid(H, window.__x, () => { window.__go = 1; }));'));
  await a.waitForSelector('.mlG.in .mlGrid', { timeout: 5000 }).catch(() => errs.push('the search grid did not open'));
  const G = await a.evaluate(() => ({ n: document.querySelectorAll('.mlGrid [data-q]').length, team: [...document.querySelectorAll('.mlTeam span')].map((x) => x.textContent), at: window.__x.gat, cand: window.__x.why[1], why: document.querySelector('.mlP .mlSay').textContent, map: !!document.querySelector('.mlGrid.onMap canvas') }));
  if (!G.map) errs.push('the grid is not drawn on the map');
  if (G.n !== 9) errs.push('the grid has ' + G.n + ' squares, not nine'); if (G.team.length < 2) errs.push('no partner or volunteers on the team: ' + G.team);
  if (!G.team.some((t) => /Linda/.test(t))) errs.push('the shop owners (70/100) sent no volunteer: ' + G.team); if (!/Mia/.test(G.why)) errs.push('the mother\'s word is missing: ' + G.why);
  // a first sweep away from the child: squares come back clear or warm, the clock moves
  const far = [0, 1, 2, 3, 4, 5, 6, 7, 8].filter((i) => i !== G.at && G.cand.indexOf(i) < 0).slice(0, G.team.length);
  for (const i of far) await a.click('.mlGrid [data-q="' + i + '"]');
  await a.screenshot({ path: shots + '/tmechl_grid_assign.png' });
  await a.click('#mlRun'); await a.waitForTimeout(200);
  const s1 = await a.evaluate(() => ({ clr: document.querySelectorAll('.mlGrid .clr, .mlGrid .warm').length, clock: document.querySelector('.mlClock').textContent, hit: !!document.querySelector('.mlGrid .hit') }));
  if (s1.clr !== far.length) errs.push('a sweep did not clear its squares: ' + JSON.stringify(s1)); if (!/10 min/.test(s1.clock)) errs.push('the clock did not move: ' + s1.clock); if (s1.hit) errs.push('found the child in a square she was not in');
  await a.click('.mlGrid [data-q="' + G.at + '"]'); await a.click('#mlRun'); await a.waitForSelector('.mlGrid .hit', { timeout: 3000 }).catch(() => errs.push('sending a searcher to her square did not find her'));
  await a.screenshot({ path: shots + '/tmechl_grid_found.png' });
  await a.click('#mlGo'); await a.waitForTimeout(400);
  const k1 = await a.evaluate(() => ({ go: window.__go, grid: window.__x.grid, seen: window.__x.seen, kidL: window.__x.kidL, S: window.__pc.S.grid, xp: window.__pc.S.xp, open: !!document.querySelector('.mlG') }));
  if (!k1.go || !k1.grid || k1.grid.r !== 2) errs.push('the grid did not hand back to the scene: ' + JSON.stringify(k1)); if (!k1.seen || !k1.kidL) errs.push('no square or first words for the scene'); if (!k1.S || k1.S.n !== 1) errs.push('the find was not kept');
  if (!(k1.xp > xp0)) errs.push('a find paid no RP'); if (k1.open) errs.push('the grid did not close');
  // where she was found stays on the full map this shift, at the real place
  const fm = await a.evaluate(() => { const pc = window.__pc, m = pc.S.gridMk, UC = pc.UC, out = []; if (UC && UC.marks) UC.marks((k, x, y, label) => out.push({ k, x, y, label })); return { m, mk: out.find((o) => /Found Mia/.test(o.label)), xy: window.__x.xy }; });
  if (!fm.m || !fm.mk) errs.push('the find left no mark on the full map: ' + JSON.stringify(fm)); else if (Math.hypot(fm.mk.x - fm.xy[0], fm.mk.y - fm.xy[1]) > .5) errs.push('the full map mark is not where she was: ' + JSON.stringify(fm));
  // phone size
  await a.setViewportSize({ width: 390, height: 780 });
  await a.evaluate(new Function(host + ' const x = { k: "Leo", he: 1, u: "2-Baker-4", w2: "Founders Park" }; return import("./mechl.js").then((m) => m.kidGrid(H, x, () => {}));'));
  await a.waitForSelector('.mlG.in .mlGrid'); await a.waitForTimeout(250); await a.screenshot({ path: shots + '/tmechl_grid_phone.png' });
  const fit = await a.evaluate(() => { const r = document.querySelector('.mlP').getBoundingClientRect(); return r.right <= innerWidth && r.bottom <= innerHeight; }); if (!fit) errs.push('the grid does not fit a phone');
  await a.evaluate(() => document.querySelectorAll('.mlG').forEach((x) => x.remove())); await a.setViewportSize({ width: 1100, height: 760 });
  // ---------- 78: Samuel at the depot ----------
  await a.evaluate(() => { window.__mp = {}; window.__mpd = 0; return import('./missing.js').then((m) => m.runMissing({ S: window.__pc.S, dialogue: (l, d) => window.__pc.dlg(l, d), sayAs: window.__pc.sayAs }, window.__mp, 2, () => null, () => { window.__mpd = 1; })); });
  const r2 = await clearTalk('depot'); if (r2 !== 'grid') errs.push('choosing the depot did not open the grid: ' + r2);
  await a.waitForSelector('.mlG.in .mlGrid', { timeout: 4000 }).catch(() => {});
  await a.click('.mlGrid [data-q="1"]'); await a.click('#mlRun'); await a.waitForSelector('.mlGrid .hit', { timeout: 3000 }).catch(() => errs.push('the ticket windows did not find Samuel'));
  await a.screenshot({ path: shots + '/tmechl_grid_depot.png' }); await a.click('#mlGo'); await a.waitForTimeout(300); await clearTalk();
  const mp = await a.evaluate(() => ({ mp: window.__mp, d: window.__mpd })); if (!mp.d || mp.mp.out !== 'found' || !mp.mp.grid) errs.push('the depot scene did not finish after the grid: ' + JSON.stringify(mp));
  // ---------- 97: back at the hour ----------
  const hc = await a.evaluate(async () => { const pc = window.__pc, W = pc.W, l = W.lots.find((x) => x.name && x.door), h = Math.floor(pc.hourNow()) % 24;
    pc.S.cold = [{ t: 'Burglary just occurred', w: l.name, d: W.did, at: 1, sp: { base: h * 60 + 5, win: [10, 20], k: 0, seed: .2, cul: { dir: 'east', bag: 'none' } }, cards: [], myst: null, done: 0 }];
    (await import('./mechb.js')).MB.mlTick(); for (let i = 0; i < 30 && !pc.ia.CUES.list.some((c) => c.id === 'hourclue'); i++) await new Promise((r) => setTimeout(r, 100));
    const c = pc.ia.CUES.list.find((x) => x.id === 'hourclue'); if (!c) return { none: 1, h }; const lab = c.label; c.act(); return { lab }; });
  if (hc.none) errs.push('no look cue at the place during the hour it happened (' + hc.h + ')'); else { await clearTalk(); const k = await a.evaluate(() => window.__pc.S.cold[0]); if (k.hr !== 1 || !k.cards.length || k.at !== 0) errs.push('looking at the hour paid no lead: ' + JSON.stringify(k)); }
  const off = await a.evaluate(async () => { const pc = window.__pc; pc.S.cold[0].hr = 0; pc.S.cold[0].sp.base += 180; return (await import('./mechl.js')).hourDue(pc.S); }); if (off) errs.push('the hour cue is due at the wrong hour');
  // ---------- 100: the shadow day ----------
  await a.evaluate(new Function(host + ' return Promise.all([import("./mechl.js"), import("./desk.js"), import("./learn.js"), import("./data.js")]).then(([m, d, L, D]) => (L.pickFacts(window.__pc.S, D.DISTRICTS[0].lessons, 1, {}).length || 1) && m.shadowDay(H, d.DET, () => [], D.DISTRICTS[0].lessons));'));
  await a.waitForTimeout(400); await a.screenshot({ path: shots + '/tmechl_shadow.png' }); await clearTalk('hear');
  const sh = await a.evaluate(() => import('./mechl.js').then((m) => ({ S: window.__pc.S.shadow, btn: m.knockBtn(window.__pc.S), say: m.knockSay(window.__pc.S, { dir: 'east', bag: 'pack' }, { pack: 'Backpack' }), ins: window.__pc.S.insight, can: m.canShadow(window.__pc.S, window.__pc) })));
  if (!sh.S || sh.S.t !== 1 || sh.S.ok !== 1) errs.push('the shadow day did not hand over the tool: ' + JSON.stringify(sh.S)); if (!/ivKnock2/.test(sh.btn)) errs.push('the second knock is not in the canvass'); if (!/east/.test(sh.say) || !(sh.ins > 0)) errs.push('the second knock paid nothing'); if (sh.can) errs.push('the shadow day would come again');
  // ---------- 104: the notebook holds ten ----------
  const nb = await a.evaluate(() => import('./mechl.js').then((m) => { const N = []; for (let i = 0; i < 10; i++) N.push({ row: i ? 'col' : 'mark', val: 'v' + i, src: 's', bad: i === 3 }); N[1].pin = 1; N.push({ row: 'top', val: 'x', src: 's' }); const fell = m.cap(N);
    const box = document.createElement('div'); box.id = 'nbT'; box.innerHTML = N.map((n, i) => '<span class="ivChip" data-ni="' + i + '">' + n.val + '</span>').join(''); document.body.appendChild(box); m.pins(box, N, fell, (n) => n.val); box.querySelectorAll('.mlPin')[2].click();
    const S = { insight: 0 }, line = m.pinPay(S, N); const r = { len: N.length, fell: fell && fell.val, pins: box.querySelectorAll('.mlPin').length, pinned: N.filter((n) => n.pin).map((n) => n.val), line, ins: S.insight, txt: box.querySelector('.mlFell').textContent }; box.remove(); return r; }));
  if (nb.len !== 10 || nb.fell !== 'v2') errs.push('the notebook did not drop its oldest unpinned note: ' + JSON.stringify(nb)); if (nb.pins !== 9) errs.push('pins on the key note or missing: ' + nb.pins);
  if (!/Fell off: v2/.test(nb.txt)) errs.push('the fallen note is not named'); if (nb.pinned.length !== 2 || !(nb.ins >= 1) || !/held up/.test(nb.line)) errs.push('pins paid nothing: ' + JSON.stringify(nb));
  // the crash diagram reaches court (mech-k's note)
  const ct = await a.evaluate(() => { const pc = window.__pc; pc.S.sceneEv = { k: 'skid', sc: 9, of: 10, line: 'The estimate holds', sh: pc.MEM.shiftNo }; pc.COURT.file({ how: 'arrest', where: 'Elm St', filed: true }); const p = pc.S.court.pend[pc.S.court.pend.length - 1]; return { scene: p.scene, used: pc.S.sceneEv.used }; });
  if (!ct.scene || ct.scene.k !== 'skid' || !ct.used) errs.push('the crash diagram did not go with the case to court: ' + JSON.stringify(ct));
  // ---------- 142: the career goal ----------
  const cg0 = await a.evaluate(() => import('./mechl.js').then((m) => m.canGoal(window.__pc.S, window.__pc)));
  if (!cg0) errs.push('Castillo would not ask about a goal past the first rank');
  await a.evaluate(new Function(host + ' return import("./mechl.js").then((m) => m.goalAsk(H));')); await clearTalk('K9');
  const cg = await a.evaluate(async () => { const pc = window.__pc, MB = (await import('./mechb.js')).MB; MB.mlTick(); for (let i = 0; i < 30 && !MB.goalRow(); i++) await new Promise((r) => setTimeout(r, 100)); const row = MB.goalRow(); pc.S.goalN = 0; const xp = pc.S.xp; (await import('./mechl.js')).goalTick({ S: pc.S, award: pc.award, stat: () => {}, saveS: () => {} }); return { goal: pc.S.goal, row, paid: pc.S.xp > xp, n: pc.S.goalN, again: (await import('./mechl.js')).canGoal(pc.S, pc) }; });
  if (cg.goal !== 'k9' || !/Your goal: K9/.test(cg.row)) errs.push('the goal is not on Your Path: ' + JSON.stringify(cg)); if (cg.n > 0 && !cg.paid) errs.push('crossing a row toward the goal paid nothing'); if (cg.again) errs.push('Castillo would ask again');
  // How to Play
  // Pike's payoff (mech-l's note): he held the photos, so he hears how court took them; his line stays in the class room
  const pk = await a.evaluate(() => import('./lineup.js').then((m) => { const pc = window.__pc, heard = []; const R0 = pc.late.radio; pc.late.radio = (w, t) => heard.push([w, t]); const H = { S: pc.S, saveS: () => {}, stat: () => {}, PACE: { beat: (fn) => fn() } };
    try { m.done(H, { lu: { admin: 'Officer Pike', counts: true, n: 0, pick: 'sus' } }, 'held'); m.done(H, { lu: { admin: 'You', counts: true, n: 1, pick: 'sus' } }, 'held'); } finally { pc.late.radio = R0; }
    pc.late.SROOM.open(); const room = document.getElementById('modal').innerText; pc.closeModal(); return { heard, S: pc.S.pikeLu, room: /Pike\s*"/.test(room) && room.indexOf(pc.S.pikeLu && pc.S.pikeLu.t) >= 0 }; }));
  console.log('pike', JSON.stringify(pk));
  if (!pk.S || !pk.heard.some((h) => h[0] === 'Officer Pike')) errs.push('Pike said nothing after the array he held: ' + JSON.stringify(pk)); if (pk.heard.filter((h) => h[0] === 'Officer Pike').length !== 1) errs.push('Pike spoke about an array he did not hold'); if (!pk.room) errs.push('Pike\'s line is not under his name in the class room');
  const ht = await a.evaluate(() => { const HT = window.__pc.late.HOWTO, all = HT.all(); return ['searchgrid', 'hourclue', 'shadowday', 'pinclue'].filter((k) => !all.find((e) => e.k === k) || !HT.gets(k) || !(HT.MECHANICS || {})[k]); }); if (ht.length) errs.push('How to Play is missing ' + ht);
  await b.close(); console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0);
})();

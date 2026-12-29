// covers academy/favors.js, academy/mates.js, academy/personsheet.js, academy/talkfit.js (satisfaction 258, Journey23;
// shown and fitted, Journey24): small favors for the regulars, no quiz.
// The rules: never for a stranger (no hearts), one a shift, the same regular every five shifts at most; the favor comes
// from what the person's sheet says they want (a homeowner is never handed a shop's favor; a retired teacher has no
// team ball), two per want taken in turn, so the next ask is different; the callback is a street line a shift later;
// no exclamation marks, two sentences at most. Then in the game: a regular at one heart, you talk, they ask, you say
// sure, the act plays on the talk's stage (favorShown) with your sprite moving, the heart (+1) and 5 RP land, and they
// thank you; a shift later, on foot beside them, they call it back in the street (favorBack, a bubble, not a talk).
// Shots $SHOTS/$SHOTP_favor_<dev>[_act|_land|_back].png.
const url = require('url'), path = require('path'), C = require('./_calls.js'), { chromium } = require('playwright');
const SHOTS = process.env.SHOTS || path.join(__dirname, 'out'), PFX = process.env.SHOTP || 'j27';
(async () => { const errs = [], M = await import(url.pathToFileURL(path.resolve(__dirname, '../academy/favors.js')).href), PS = await import(url.pathToFileURL(path.resolve(__dirname, '../academy/personsheet.js')).href);
  const n = { id: 'x', name: 'Mo Haddad', role: 'Corner store owner' }, S = { npc: {} };
  if (M.due(S, n, 5)) errs.push('a favor from a stranger'); S.npc.x = 1; const d = M.due(S, n, 5); if (!d || d.k !== 'ask') errs.push('no favor at one heart');
  for (let i = 0; i < 40; i++) { const h = { id: 'h' + i, name: 'Pat ' + i, role: 'Homeowner' }, sh = PS.sheetOf(h); if (sh.kind !== 'home') { errs.push('a homeowner read as ' + sh.kind); break; } const F = M.fitFor(h); if (F.some((f) => f.want && !f.want.test(sh.want))) { errs.push('a favor that does not fit "' + sh.want + '"'); break; } }
  if (M.fitFor({ id: 'r', name: 'Ruth', role: 'Retired teacher' }).some((f) => f.k.indexOf('ball') === 0)) errs.push('a retired teacher with a team ball'); if (M.kindFor({ id: 'c', name: 'Coach Reyes', role: 'Coach' }).k !== 'ball') errs.push('the coach has no ball');
  S.fav = { sh: 5, k: { x: { sh: 5, n: 1, a: 1, v: 0, said: 0 } } }; if (M.due(S, n, 5)) errs.push('two in a shift'); if (M.later(S, n, 5)) errs.push('the callback the same shift'); const c = M.later(S, n, 6); if (!c || c !== M.favorFor(n, 0)) errs.push('no callback the next shift');
  S.fav.k.x.said = 1; if (M.later(S, n, 7)) errs.push('the callback twice'); if (M.due(S, n, 8)) errs.push('again before five shifts'); const c2 = M.due(S, n, 10); if (!c2 || c2.f === M.favorFor(n, 0)) errs.push('the next ask is the same favor');
  const acts = new Set(); for (const f of M.FAVORS) { acts.add(f.act); for (const w of ['ask', 'thanks', 'later', 'did']) { const t = f[w] || ''; if (!t) errs.push(f.k + ' ' + w + ' missing'); if (/!/.test(t)) errs.push(f.k + ' ' + w + ': exclamation'); if ((t.match(/[.?]( |$)/g) || []).length > 2) errs.push(f.k + ' ' + w + ': over two sentences: ' + t); } }
  for (const w of ['want', 'role']) { const by = {}; M.FAVORS.filter((f) => f[w]).forEach((f) => { const k = String(f[w]); by[k] = (by[k] || 0) + 1; }); for (const [k, v] of Object.entries(by)) if (v < 2) errs.push(k + ': one favor only'); }
  if (errs.length) { console.log('ERRORS ' + errs.join(' / ')); process.exit(1); }
  const b = await chromium.launch(); const out = [];
  for (const [tag, vp] of [['desk', { width: 1280, height: 800 }], ['phone', { width: 390, height: 844, isMobile: true, hasTouch: true }]]) { if (process.env.DEV ? process.env.DEV.indexOf(tag) < 0 : tag !== 'desk') continue;
    const a = await b.newPage({ viewport: vp }); a.on('pageerror', (e) => errs.push(tag + ': ' + e.message));
    await C.boot(a, { stat: { shifts: 6 }, cfg: { rideWith: 'solo' } }, '&calm&seed=21&favor');
    const want = process.env.FAVOR || ''; /* FAVOR=up|down|hand|hold|carry: pick a regular whose first favor is that act (for shots) */
    const r0 = await a.evaluate(async (want) => { const pc = window.__pc; for (let i = 0; i < 80 && !globalThis.__pcFavors; i++) await new Promise((r) => setTimeout(r, 250)); if (!globalThis.__pcFavors) return 'not installed'; pc.holdCalls && pc.holdCalls(999); pc.dropCall && pc.dropCall(); const F = globalThis.__pcFavors;
      const L = pc.regs.filter((x) => x.n && !x.n.cat); const r = (want && L.find((x) => F.favorFor(x.n, 0).act === want)) || L[0]; if (!r) return 'no regular'; pc.S.npc = pc.S.npc || {}; pc.S.npc[r.n.id] = 1; pc.S.heart = pc.S.heart || {}; pc.S.heart[r.n.id] = 9; pc.P.x = r.x; pc.P.y = r.y + 1.4; pc.P.path = []; return { id: r.n.id, name: r.n.name, role: r.n.role, favor: F.favorFor(r.n, 0).k, act: F.favorFor(r.n, 0).act }; }, want);
    out.push(tag + ' regular: ' + JSON.stringify(r0)); if (typeof r0 === 'string') { errs.push(tag + ': ' + r0); await a.close(); continue; }
    let said = [], asked = false, acted = false, rp0 = await a.evaluate(() => window.__pc.S.xp);
    for (let tries = 0; tries < 6 && !asked; tries++) { await a.evaluate((id) => { const pc = window.__pc; pc.npcTalk(pc.regs.find((x) => x.n.id === id)); }, r0.id); await a.waitForSelector('#dlg:not([hidden])', { timeout: 6000 }).catch(() => {});
      for (let i = 0; i < 40; i++) { const tx = await a.evaluate(() => { const d = document.getElementById('dlg'); return d.hidden ? null : d.innerText.replace(/\s+/g, ' ').slice(0, 300); }); if (tx === null) break; if (said[said.length - 1] !== tx) said.push(tx);
        if (/Sure\. Show me/.test(tx) && !asked) { asked = true; await a.screenshot({ path: SHOTS + '/' + PFX + '_favor_' + tag + '.png' }); const x0 = await a.evaluate(() => { const st = window.__pc.SC && window.__pc.SC.stageOn; return st ? 1 : 0; });
          await a.evaluate(() => { const o = [...document.querySelectorAll('#dlg .dlgOpts [data-k]:not([disabled])')].find((x) => /Sure\. Show me/.test(x.textContent)); if (o) o.click(); });
          if (x0) { await a.waitForTimeout(r0.act === 'carry' ? 1500 : 1100); await a.screenshot({ path: SHOTS + '/' + PFX + '_favor_' + tag + '_act.png' }); acted = await a.evaluate(() => !!((window.__pc.S.stat || {}).favorShown)); for (let k = 0; k < 20 && !(await a.evaluate(() => (window.__pc.S.stat || {}).favorDone)); k++) await a.waitForTimeout(150); await a.waitForTimeout(500); await a.screenshot({ path: SHOTS + '/' + PFX + '_favor_' + tag + '_land.png' }); }
          await a.waitForTimeout(1800); continue; }
        await a.evaluate(() => { const d = document.getElementById('dlg'), o = d.querySelector('.dlgOpts [data-k]:not([disabled])'); if (o && !/Next time/.test(o.textContent)) o.click(); else d.click(); }); await a.waitForTimeout(450); } }
    out.push(tag + ' said: ' + said.map((x) => x.slice(0, 60)).join(' | ')); if (!asked) { errs.push(tag + ': no favor asked'); await a.close(); continue; }
    if (!acted) errs.push(tag + ': the act was not staged');
    const r = await a.evaluate((id) => ({ h: window.__pc.S.npc[id], n: (window.__pc.S.stat || {}).favorDone || 0, xp: window.__pc.S.xp, fav: window.__pc.S.fav }), r0.id); out.push(tag + ' after: ' + JSON.stringify(r) + ' xp from ' + rp0);
    if (!(r.h >= 2)) errs.push(tag + ': the heart did not land'); if (!r.n) errs.push(tag + ': not counted'); if (!(r.xp >= rp0 + 5)) errs.push(tag + ': no 5 RP');
    // the next shift: on foot beside them, they call it back in the street
    for (let i = 0; i < 20 && !(await a.evaluate(() => document.getElementById('dlg').hidden)); i++) { await a.evaluate(() => document.getElementById('dlg').click()); await a.waitForTimeout(300); }
    for (let i = 0; i < 30 && (await a.evaluate(() => !!document.querySelector('.rv:not(.out)'))); i++) { await a.evaluate(() => { const r = document.querySelector('.rv'), bt = r && r.querySelector('[data-a]'); if (bt && r.classList.contains('shown')) bt.click(); else if (r) r.click(); }); await a.waitForTimeout(500); } /* a reveal card (a rank or a new thing) holds the street until it is tapped */
    const back = await a.evaluate(async (id) => { const pc = window.__pc, Z = pc.S.fav.k[id]; Z.sh = pc.MEM.shiftNo - 1; const r = pc.regs.find((x) => x.n.id === id); pc.P.x = r.x + .2; pc.P.y = r.y + 1.6; pc.P.path = []; const later = globalThis.__pcFavors.favorFor(r.n, Z.v || 0).later;
      for (let i = 0; i < 60; i++) { globalThis.__pcFavors.streetTick(); const B = (pc.POL && pc.POL.barks) || []; if (B.some((x) => x.text === later)) return { ok: 1, said: Z.said, dlg: !document.getElementById('dlg').hidden }; await new Promise((res) => setTimeout(res, 250)); } return { ok: 0, quiet: globalThis.__pcShown.quiet(), stage: globalThis.__pcShown.stage(), said: Z.said, why: [...document.querySelectorAll('.cutscene, .cn, .brief.sc:not(.out), .lorePop, .rv, .ntCard, .tCard')].map((e) => e.className).concat(['dlg:' + document.getElementById('dlg').hidden, 'modal:' + (document.getElementById('modal') || {}).hidden, 'banner:' + (document.getElementById('banner') || {}).hidden, 'call:' + !!pc.curCall]) }; }, r0.id);
    out.push(tag + ' back: ' + JSON.stringify(back)); if (!back.ok) errs.push(tag + ': no street callback'); else { if (back.dlg) errs.push(tag + ': the callback opened a talk'); await a.waitForTimeout(700); await a.screenshot({ path: SHOTS + '/' + PFX + '_favor_' + tag + '_back.png' }); }
    await a.close(); }
  await b.close(); console.log(out.join('\n')); console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0); })();

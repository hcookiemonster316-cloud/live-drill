// covers academy/favors.js, academy/mates.js (satisfaction 258, Journey23): small favors for the regulars, no quiz.
// The rules: never for a stranger (no hearts), one a shift, the same regular every five shifts at most; each regular's
// favors come in turn, so the next ask is a different favor; the callback comes once, a shift later, and fits the
// favor done; no exclamation marks, two sentences at most. Then in the game: a regular at one heart, you talk, they ask,
// you say sure, what you did is said, they thank you with the heart lit on their plate (+1 heart) and 5 RP, and the
// next shift's talk brings it up. Shots $SHOTS/$SHOTP_favor_<dev>.png.
const url = require('url'), path = require('path'), C = require('./_calls.js'), { chromium } = require('playwright');
const SHOTS = process.env.SHOTS || path.join(__dirname, 'out'), PFX = process.env.SHOTP || 'j26';
(async () => { const errs = [], M = await import(url.pathToFileURL(path.resolve(__dirname, '../academy/favors.js')).href);
  const n = { id: 'x', name: 'Mo Haddad', role: 'Corner store owner' }, S = { npc: {} };
  if (M.due(S, n, 5)) errs.push('a favor from a stranger'); S.npc.x = 1; const d = M.due(S, n, 5); if (!d || d.k !== 'ask' || M.kindFor(n).k !== 'boxes') errs.push('no favor at one heart, or the wrong kind');
  S.fav = { sh: 5, k: { x: { sh: 5, n: 1, a: 1, v: 0, said: 0 } } }; if (M.due(S, n, 5)) errs.push('two in a shift'); let c = M.due(S, n, 6); if (!c || c.k !== 'later' || c.f !== M.favorFor(n, 0)) errs.push('no callback the next shift');
  S.fav.k.x.said = 1; if (M.due(S, n, 8)) errs.push('again before five shifts'); c = M.due(S, n, 10); if (!c || c.k !== 'ask' || c.f === M.favorFor(n, 0)) errs.push('the next ask is the same favor');
  for (const K of M.FAVORS) { if (K.v.length < 2) errs.push(K.k + ': one favor only'); for (const f of K.v) for (const w of ['ask', 'did', 'thanks', 'later']) { const t = f[w] || ''; if (!t) errs.push(K.k + ' ' + w + ' missing'); if (/!/.test(t)) errs.push(K.k + ' ' + w + ': exclamation'); if ((t.match(/[.?]( |$)/g) || []).length > 2) errs.push(K.k + ' ' + w + ': over two sentences: ' + t); } }
  if (errs.length) { console.log('ERRORS ' + errs.join(' / ')); process.exit(1); }
  const b = await chromium.launch(); const out = [];
  for (const [tag, vp] of [['desk', { width: 1280, height: 800 }], ['phone', { width: 390, height: 844, isMobile: true, hasTouch: true }]]) { if (process.env.DEV ? process.env.DEV.indexOf(tag) < 0 : tag !== 'desk') continue;
    const a = await b.newPage({ viewport: vp }); a.on('pageerror', (e) => errs.push(tag + ': ' + e.message));
    await C.boot(a, { stat: { shifts: 6 }, cfg: { rideWith: 'solo' } }, '&calm&seed=21&favor');
    const r0 = await a.evaluate(async () => { const pc = window.__pc; for (let i = 0; i < 80 && !globalThis.__pcFavors; i++) await new Promise((r) => setTimeout(r, 250)); if (!globalThis.__pcFavors) return 'not installed'; pc.holdCalls && pc.holdCalls(999); pc.dropCall && pc.dropCall(); const r = pc.regs.find((x) => x.n && !x.n.cat); if (!r) return 'no regular'; pc.S.npc = pc.S.npc || {}; pc.S.npc[r.n.id] = 1; pc.S.heart = pc.S.heart || {}; pc.S.heart[r.n.id] = 9; pc.P.x = r.x; pc.P.y = r.y + 1.4; pc.P.path = []; return { id: r.n.id, name: r.n.name, role: r.n.role }; });
    out.push(tag + ' regular: ' + JSON.stringify(r0)); if (typeof r0 === 'string') { errs.push(tag + ': ' + r0); await a.close(); continue; }
    let said = [], asked = false, rp0 = await a.evaluate(() => window.__pc.S.xp);
    for (let tries = 0; tries < 6 && !asked; tries++) { await a.evaluate((id) => { const pc = window.__pc; pc.npcTalk(pc.regs.find((x) => x.n.id === id)); }, r0.id); await a.waitForSelector('#dlg:not([hidden])', { timeout: 6000 }).catch(() => {});
      for (let i = 0; i < 30; i++) { const tx = await a.evaluate(() => { const d = document.getElementById('dlg'); return d.hidden ? null : d.innerText.replace(/\s+/g, ' ').slice(0, 300); }); if (tx === null) break; if (said[said.length - 1] !== tx) said.push(tx);
        if (/A SMALL FAVOR|A small favor|Sure\. Show me/.test(tx)) { asked = true; if (!said.shot) { said.shot = 1; await a.screenshot({ path: SHOTS + '/' + PFX + '_favor_' + tag + '.png' }); } }
        await a.evaluate(() => { const d = document.getElementById('dlg'), o = [...d.querySelectorAll('.dlgOpts [data-k]:not([disabled])')].find((x) => /Sure\. Show me/.test(x.textContent)) || d.querySelector('.dlgOpts [data-k]:not([disabled])'); if (o) o.click(); else d.click(); }); await a.waitForTimeout(450);
        if (asked && !said.thx) { const t2 = await a.evaluate(() => document.getElementById('dlg').innerText); if (/You (carry|read|both|roll|get|push|wave|count|point|hold)|Two taps|You find/.test(t2)) { said.thx = 1; } } } }
    out.push(tag + ' said: ' + said.map((x) => x.slice(0, 60)).join(' | ')); if (!asked) { errs.push(tag + ': no favor asked'); await a.close(); continue; }
    for (let i = 0; i < 20 && !(await a.evaluate(() => (window.__pc.S.stat || {}).favorDone)); i++) await a.waitForTimeout(200);
    await a.waitForTimeout(800); const r = await a.evaluate((id) => ({ h: window.__pc.S.npc[id], n: (window.__pc.S.stat || {}).favorDone || 0, xp: window.__pc.S.xp, fav: window.__pc.S.fav }), r0.id); out.push(tag + ' after: ' + JSON.stringify(r) + ' xp from ' + rp0);
    if (!(r.h >= 2)) errs.push(tag + ': the heart did not land'); /* a talk can add its own heart too */ if (!r.n) errs.push(tag + ': not counted'); if (!(r.xp >= rp0 + 5)) errs.push(tag + ': no 5 RP'); if (!said.thx) errs.push(tag + ': what you did was never said');
    await a.close(); }
  await b.close(); console.log(out.join('\n')); console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0); })();

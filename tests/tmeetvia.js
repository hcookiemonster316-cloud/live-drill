// covers academy/meetvia.js, academy/mates.js, academy/personsheet.js, academy/game.js (satisfaction 259, Journey24): a
// regular introduces you to someone new. The rules: only at three hearts, each regular once, one every four shifts,
// three newcomers a district; who they bring fits what the regular wants (the sheet); a relative shares the family
// name and nobody else does; a nephew has a man's name, a niece a woman's; no exclamation marks. Then in the game: a
// regular at three hearts asks, you say yes, the talk ends, the newcomer walks up the sidewalk (their walk cycle, a
// regular on the street with the sex their name says), opens their own talk, you answer, they answer what you said;
// the introducer gets +1 heart, the newcomer starts at one, 10 RP; a district reload puts them back at their spot.
// Shots $SHOTS/$SHOTP_meet_<dev>[_walk|_hello].png.
const url = require('url'), path = require('path'), C = require('./_calls.js'), { chromium } = require('playwright');
const SHOTS = process.env.SHOTS || path.join(__dirname, 'out'), PFX = process.env.SHOTP || 'j27';
(async () => { const errs = [], M = await import(url.pathToFileURL(path.resolve(__dirname, '../academy/meetvia.js')).href), PS = await import(url.pathToFileURL(path.resolve(__dirname, '../academy/persona.js')).href);
  const n = { id: 'x', name: 'Mo Haddad', role: 'Corner store owner' }, S = { npc: { x: 2 } };
  if (M.canAsk(S, n, 9, 0)) errs.push('asked at two hearts'); S.npc.x = 3; if (!M.canAsk(S, n, 9, 0)) errs.push('not asked at three hearts');
  S.mv259 = { sh: 7, by: {}, p: [] }; if (M.canAsk(S, n, 9, 0)) errs.push('two shifts after the last'); S.mv259.sh = 5; S.mv259.by.x = 1; if (M.canAsk(S, n, 20, 0)) errs.push('the same regular twice');
  S.mv259 = { sh: -99, by: {}, p: [1, 2, 3].map((i) => ({ did: 0, n: { id: 'q' + i } })) }; if (M.canAsk(S, n, 20, 0)) errs.push('a fourth newcomer in one district'); if (!M.canAsk(S, n, 20, 1)) errs.push('another district counted');
  if (M.canAsk({ npc: { 'mv:z': 5 } }, { id: 'mv:z', name: 'Theo X', mv: 'z' }, 20, 0)) errs.push('a newcomer introduces someone');
  for (const w of M.WHO) { for (const t of [w.ask, w.hello].concat(w.re.flat())) { if (/!/.test(t)) errs.push(w.rel + ': exclamation'); if ((t.match(/[.?]( |$)/g) || []).length > 3) errs.push(w.rel + ': long: ' + t); } if (w.re.length !== 2) errs.push(w.rel + ': two answers');
    for (let i = 0; i < 12; i++) { const by = { id: 'b' + i + w.rel, name: 'Coach Dana Ruiz' }, p = M.personFor(by, w, 0, new Set()), last = p.name.split(' ').pop(); if (w.fam ? last !== 'Ruiz' : last === 'Ruiz') { errs.push(w.rel + ': family name wrong (' + p.name + ')'); break; } if (PS.sexOf(p.name, '', p.id) !== p.sex) { errs.push(w.rel + ': ' + p.name + ' is not ' + p.sex); break; } if (/Coach\b/.test(p.name)) { errs.push('a title in the name'); break; } } }
  if (errs.length) { console.log('ERRORS ' + errs.join(' / ')); process.exit(1); }
  const b = await chromium.launch(); const out = [];
  for (const [tag, vp] of [['desk', { width: 1280, height: 800 }], ['phone', { width: 390, height: 844, isMobile: true, hasTouch: true }]]) { if (process.env.DEV ? process.env.DEV.indexOf(tag) < 0 : tag !== 'desk') continue;
    const a = await b.newPage({ viewport: vp }); a.on('pageerror', (e) => errs.push(tag + ': ' + e.message));
    await C.boot(a, { stat: { shifts: 8 }, cfg: { rideWith: 'solo' } }, '&calm&seed=27&meetvia');
    const r0 = await a.evaluate(async () => { const pc = window.__pc; for (let i = 0; i < 80 && !globalThis.__pcMeetVia; i++) await new Promise((r) => setTimeout(r, 250)); if (!globalThis.__pcMeetVia) return 'not installed'; pc.holdCalls && pc.holdCalls(999); pc.dropCall && pc.dropCall();
      const L = pc.regs.filter((x) => x.n && !x.n.cat && !x.n.mv && pc.W.walk.some((t) => Math.hypot(t[0] - x.x, t[1] - x.y) < 2)); const r = L.find((x) => x.n.gen) || L[0]; if (!r) return 'no regular'; pc.S.npc = pc.S.npc || {}; pc.S.npc[r.n.id] = 3; pc.S.fav = { sh: pc.MEM.shiftNo, k: {} }; /* no favor in this talk */ pc.P.x = r.x; pc.P.y = r.y + 1.4; pc.P.path = []; return { id: r.n.id, name: r.n.name, role: r.n.role, who: globalThis.__pcMeetVia.whoFor(r.n).rel }; });
    out.push(tag + ' regular: ' + JSON.stringify(r0)); if (typeof r0 === 'string') { errs.push(tag + ': ' + r0); await a.close(); continue; }
    let asked = false, said = []; const xp0 = await a.evaluate(() => window.__pc.S.xp);
    for (let tries = 0; tries < 8 && !asked; tries++) { await a.evaluate((id) => { const pc = window.__pc; pc.npcTalk(pc.regs.find((x) => x.n.id === id)); }, r0.id); await a.waitForSelector('#dlg:not([hidden])', { timeout: 6000 }).catch(() => {});
      for (let i = 0; i < 40; i++) { const tx = await a.evaluate(() => { const d = document.getElementById('dlg'); return d.hidden ? null : d.innerText.replace(/\s+/g, ' ').slice(0, 300); }); if (tx === null) break; if (said[said.length - 1] !== tx) said.push(tx);
        const k = await a.evaluate(() => { const d = document.getElementById('dlg'), o = [...d.querySelectorAll('.dlgOpts [data-k]:not([disabled])')], y = o.find((x) => /like that/.test(x.textContent)); if (y) { y.click(); return 'yes'; } const f = o.find((x) => !/Another time/.test(x.textContent)); if (f) f.click(); else d.click(); return ''; }); if (k === 'yes') asked = true; await a.waitForTimeout(450); } }
    out.push(tag + ' said: ' + said.map((x) => x.slice(0, 50)).join(' | ')); if (!asked) { errs.push(tag + ': no introduction asked'); await a.close(); continue; }
    const id2 = 'mv:' + r0.id; let walked = false, shot = false;
    for (let i = 0; i < 90; i++) { await a.evaluate(() => { const r = document.querySelector('.rv:not(.out)'), bt = r && r.querySelector('[data-a]'); if (bt && r.classList.contains('shown')) bt.click(); else if (r) r.click(); }); /* a reveal from the talk goes first; tap it away */ const st = await a.evaluate((id2) => { const pc = window.__pc, r = pc.regs.find((x) => x.n.id === id2); return { r: r ? { x: r.x, y: r.y, mv: !!(r._o && r._o.moving), sex: r._o && r._o.sex, name: r.n.name } : null, dlg: !document.getElementById('dlg').hidden }; }, id2);
      if (st.r && st.r.mv) { walked = true; if (!shot && i > 2) { shot = true; await a.screenshot({ path: SHOTS + '/' + PFX + '_meet_' + tag + '_walk.png' }); out.push(tag + ' walking: ' + JSON.stringify(st.r)); } } if (st.dlg && walked) break; await a.waitForTimeout(200); }
    if (!walked) errs.push(tag + ': the newcomer never walked up');
    const said2 = []; let ans = false;
    for (let i = 0; i < 30; i++) { const tx = await a.evaluate(() => { const d = document.getElementById('dlg'); return d.hidden ? null : d.innerText.replace(/\s+/g, ' ').slice(0, 300); }); if (tx === null) break; if (said2[said2.length - 1] !== tx) said2.push(tx);
      if (/This is \w+, my /.test(tx) && !said2.s1) { said2.s1 = 1; await a.waitForTimeout(900); await a.screenshot({ path: SHOTS + '/' + PFX + '_meet_' + tag + '_intro.png' }); }
      if (/MEETING|Meeting/.test(tx) && !said2.s2) { said2.s2 = 1; await a.waitForTimeout(500); await a.screenshot({ path: SHOTS + '/' + PFX + '_meet_' + tag + '_hello.png' }); }
      const k = await a.evaluate(() => { const d = document.getElementById('dlg'), o = d.querySelector('.dlgOpts [data-k]:not([disabled])'); if (o && /^"/.test(o.textContent.replace(/^\s*\d*\s*▸?\s*/, ''))) { o.click(); return o.textContent; } d.click(); return ''; }); if (k) ans = k; await a.waitForTimeout(450); }
    out.push(tag + ' met: ' + said2.map((x) => x.slice(0, 60)).join(' | ') + ' / answered ' + ans);
    const W = await a.evaluate(() => globalThis.__pcMeetVia.WHO.map((w) => w.re.map((r) => [r[0], r[1]])));
    if (!said2.some((x) => /This is \w+, my /.test(x))) errs.push(tag + ': the introducer did not introduce them'); /* the one who brought them is on the stage and speaks first */
    if (!ans) errs.push(tag + ': no answer chosen'); else { const pair = W.flat().find((p) => ans.indexOf(p[0].replace(/"/g, '')) >= 0); if (!pair || !said2.some((x) => x.indexOf(pair[1].slice(0, 24)) >= 0)) errs.push(tag + ': their answer did not follow yours'); }
    for (let i = 0; i < 20 && !(await a.evaluate(() => (window.__pc.S.stat || {}).metVia)); i++) await a.waitForTimeout(200); await a.waitForTimeout(900);
    const r = await a.evaluate((o) => { const pc = window.__pc; return { by: pc.S.npc[o.id], me: pc.S.npc[o.id2], n: (pc.S.stat || {}).metVia || 0, xp: pc.S.xp, p: (pc.S.mv259.p || []).map((p) => p.n.name + '@' + p.x + ',' + p.y) }; }, { id: r0.id, id2 }); out.push(tag + ' after: ' + JSON.stringify(r) + ' xp from ' + xp0);
    if (!(r.by >= 4)) errs.push(tag + ': the introducer heart did not land'); if (!(r.me >= 1)) errs.push(tag + ': the newcomer does not know you'); if (!r.n) errs.push(tag + ': not counted'); if (!(r.xp >= xp0 + 10)) errs.push(tag + ': no 10 RP');
    const back = await a.evaluate(async (id2) => { const pc = window.__pc, R = pc.regs, i = R.findIndex((x) => x.n.id === id2); if (i >= 0) R.splice(i, 1); globalThis.__pcMeetVia.keep(); const r = pc.regs.find((x) => x.n.id === id2); return r ? { x: r.x, y: r.y } : null; }, id2); /* a district load rebuilds the list without them */
    out.push(tag + ' back: ' + JSON.stringify(back)); if (!back) errs.push(tag + ': not put back after a reload');
    await a.close(); }
  await b.close(); console.log(out.join('\n')); console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0); })();

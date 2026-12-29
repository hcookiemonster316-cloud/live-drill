// covers academy/ptback.js, academy/interact.js, academy/mates.js (satisfaction 254): your partner remembers a call
// weeks later (5+ shifts) and says it, in the scene, when you pull up to the same place or the same kind of call; you
// answer and they answer what you said; getting right what they remember you getting wrong pays +2 trust (ptBackFixed)
// with their word on the debrief. First the picking rules without a browser, then a real call: riding with Walsh, a
// theft he remembers you rushing six shifts ago, the scene opens with his line, played to the end. Shots
// $SHOTS/$SHOTP_ptback_<dev>.png.
const url = require('url'), path = require('path'), C = require('./_calls.js'), { chromium } = require('playwright');
const SHOTS = process.env.SHOTS || path.join(__dirname, 'out'), PFX = process.env.SHOTP || 'j25';
(async () => { const errs = [], M = await import(url.pathToFileURL(path.resolve(__dirname, '../academy/ptback.js')).href);
  // the rules
  const B = [{ sh: 2, g: false, w: 'left that shoplifting before it was done', where: 'Moe\u2019s Bodega', kind: 'theft', back: 0 }, { sh: 3, g: true, w: 'read that person right', where: 'Elm Park', kind: 'welfare check', back: 0 }];
  if (M.recall(B, { title: 'Shoplifting at a corner store', where: 'Moe\u2019s Bodega' }, 5)) errs.push('a memory came back three shifts later (the rule is five)');
  let m = M.recall(B, { title: 'Shoplifting at a corner store', where: 'Moe\u2019s Bodega' }, 8); if (!m || m.how !== 'p') errs.push('the same place did not bring it back'); else { const l = M.lineFor('walsh', m, 'theft'); if (!/left that shoplifting/.test(l) || /\{/.test(l)) errs.push('the line does not name what you did: ' + l); }
  m = M.recall(B, { title: 'Theft from the mall kiosk', where: 'Harbor Mall' }, 8); if (!m || m.how !== 'k') errs.push('the same kind of call did not bring it back');
  if (M.recall(B, { title: 'Noise complaint', where: 'Somewhere' }, 8)) errs.push('an unrelated call brought a memory back');
  B[0].back = 8; if (M.recall(B, { title: 'Shoplifting at a corner store', where: 'Moe\u2019s Bodega' }, 9)) errs.push('a memory came back twice');
  { const u = {}, L = ['a', 'b', 'c'], got = [1, 2, 3, 4, 5, 6].map((sh) => M.spaced(u, 'x', L, sh)); if (got.slice(0, 3).sort().join('') !== 'abc' || got[3] !== got[0]) errs.push('memory lines are not spaced: ' + got.join('')); } /* every line of a cell before any repeats (Journey23) */
  for (const k of ['walsh', 'park', 'castillo']) for (const c of ['gp', 'gk', 'bp', 'bk']) { const n = M.SAY[k][c].length; if (n < 4) errs.push(k + ' ' + c + ': only ' + n + ' lines'); }
  for (const k of ['walsh', 'park', 'castillo']) for (const g of [true, false]) for (const how of ['p', 'k']) { const l = M.lineFor(k, { e: { sh: 1, g, w: 'did a thing' }, how }, 'theft'); if (!/did a thing/.test(l) || /!/.test(l)) errs.push(k + ' ' + g + how + ': ' + l); }
  if (errs.length) { console.log('ERRORS ' + errs.join(' / ')); process.exit(1); }
  // the real call
  const b = await chromium.launch(); const out = [];
  for (const [tag, vp] of [['desk', { width: 1280, height: 800 }], ['phone', { width: 390, height: 844, isMobile: true, hasTouch: true }]]) { if (process.env.DEV && process.env.DEV.indexOf(tag) < 0) continue;
    const a = await b.newPage({ viewport: vp }); a.on('pageerror', (e) => errs.push(tag + ': ' + e.message));
    await C.boot(a, { xp: 3000, calls: 30, cfg: { rideWith: 'walsh' }, pmem: { walsh: { t: 60, log: [] } } }, '&calm&seed=31');
    const ok = await a.evaluate(async () => { for (let i = 0; i < 60 && !globalThis.__pcPtBack; i++) await new Promise((r) => setTimeout(r, 250)); const pc = window.__pc; if (!globalThis.__pcPtBack) return 'not installed'; if (!pc.VAR.partner()) return 'no partner'; pc.holdCalls && pc.holdCalls(999); pc.S.ptb = { sh: -1, k: { walsh: [{ sh: pc.MEM.shiftNo - 6, g: false, w: 'left that shoplifting before it was done', where: 'nowhere in particular', kind: 'theft', back: 0 }] } }; return 'ok'; });
    if (ok !== 'ok') { errs.push(tag + ': ' + ok); await a.close(); continue; }
    const t = await C.open(a, '(x) => /shoplift|theft|stole|kiosk/i.test(x.title)'); if (!t) { errs.push(tag + ': no theft call to open'); await a.close(); continue; }
    let said = null; for (let i = 0; i < 40 && !said; i++) { said = await a.evaluate(() => { const d = document.getElementById('dlg'); return d && !d.hidden && /left that shoplifting/.test(d.innerText) ? d.innerText : null; }); if (said) break; await a.evaluate(() => { const d = document.getElementById('dlg'); if (!d || d.hidden) return; const o = d.querySelector('.dlgOpts [data-k]:not([disabled])'); if (o) o.click(); else d.click(); }); await a.waitForTimeout(350); }
    out.push(tag + ' ' + t + ': ' + (said ? said.replace(/\s+/g, ' ').slice(0, 120) : 'no memory line'));
    if (!said) { errs.push(tag + ': Walsh did not bring up the old call as the scene opened'); await a.close(); continue; }
    await a.waitForTimeout(1200); await a.screenshot({ path: SHOTS + '/' + PFX + '_ptback_' + tag + '.png' });
    // answer him: his reply answers what you said
    const rep = await a.evaluate(async () => { const d = document.getElementById('dlg'); for (let i = 0; i < 12; i++) { const o = [...d.querySelectorAll('.dlgOpts [data-k]:not([disabled])')].find((b) => /thought about it|on me/.test(b.textContent)); if (o) { const mine = o.textContent; o.click(); await new Promise((r) => setTimeout(r, 1600)); for (let j = 0; j < 8; j++) { if (/show me|hold you to it|other half|all I wanted|go see|owning it/i.test(d.innerText)) return [mine, d.innerText.slice(0, 200)]; d.click(); await new Promise((r) => setTimeout(r, 500)); } return [mine, d.innerText.slice(0, 200)]; } d.click(); await new Promise((r) => setTimeout(r, 400)); } return null; });
    if (!rep || !/show me|hold you to it|other half|all I wanted|go see|owning it/i.test(rep[1] || '')) errs.push(tag + ': his reply did not answer yours ' + JSON.stringify(rep));
    const t0 = await a.evaluate(() => window.__pc.S.pmem.walsh.t); await C.play(a, { right: () => true }); await a.waitForTimeout(1500);
    const r = await a.evaluate(() => { const pc = window.__pc; return { t: pc.S.pmem.walsh.t, fixed: (pc.S.stat || {}).ptBackFixed || 0, back: (pc.S.stat || {}).ptBack || 0, row: JSON.stringify((window.__lastCall || {}).mbRows || []).slice(0, 300) }; });
    out.push(tag + ' after: ' + JSON.stringify(r) + ' from ' + t0); if (!r.back) errs.push(tag + ': ptBack not counted');
    if (!r.fixed) out.push(tag + ': (not all right on this call, so no fix pay: ' + r.row + ')'); else { if (!(r.t >= t0 + 2)) errs.push(tag + ': the +2 did not land'); if (!/difference|learning|Night and day/.test(r.row)) errs.push(tag + ': his word is not on the debrief'); }
    { /* the pay path on a clean call (the test's player doesn't play every call cleanly): right this time after wrong before */
      const z = await a.evaluate(async () => { const pc = window.__pc, t0 = pc.S.pmem.walsh.t, c = { title: 'Shoplifting', ptb: { k: 'walsh', g: false } }; let motes = 0; const ob = new MutationObserver(() => { motes = Math.max(motes, document.querySelectorAll('i.mote.trust').length); }); ob.observe(document.body, { childList: true }); globalThis.__pcPtBack.done(c, { n: 2, right: 2 }); await new Promise((r) => setTimeout(r, 1600)); ob.disconnect(); return { d: pc.S.pmem.walsh.t - t0, row: (c.mbRows || []).map((x) => x[4]).join(' '), motes }; });
      if (z.d !== 2) errs.push(tag + ': a clean call after a wrong one did not pay +2 (' + z.d + ')'); if (!/difference|learning|Night and day/.test(z.row)) errs.push(tag + ': no word on the debrief'); if (!z.motes) errs.push(tag + ': the trust did not fly to the pips'); out.push(tag + ' clean pay: ' + JSON.stringify(z)); }
    await a.close(); }
  await b.close(); console.log(out.join('\n')); console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0); })();

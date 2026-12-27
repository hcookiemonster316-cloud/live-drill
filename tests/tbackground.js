// Where you come from (backgrounds.js, journey 71). No browser for the rules: three backgrounds, each owning one
// two-beat case inside, in its own district, only for that background, opening after your second shift there (any
// order of districts); four answers a beat of similar length, two good; somebody who knew your family speaks first; every
// place is a fixed place. Then the game: closing the creator (a new cadet, or an older save from the Field Journal) asks where you come from, the pick is kept,
// and the case's door is ready in that district.
const url = require('url'), path = require('path'), fs = require('fs'), SHOTS = process.env.SHOTS || path.join(__dirname, 'out'); fs.mkdirSync(SHOTS, { recursive: true });
const mod = (f) => import(url.pathToFileURL(path.resolve(__dirname, '../academy/' + f)).href);
(async () => { const errs = [];
  const B = await mod('backgrounds.js'), data = fs.readFileSync(path.resolve(__dirname, '../academy/data.js'), 'utf8');
  const fixed = (d, name) => { if (name === 'station') return true; const i = data.indexOf('{ id: ' + d + ', name:'), j = d < 4 ? data.indexOf('{ id: ' + (d + 1) + ', name:') : data.length, seg = data.slice(i, j); return seg.indexOf("'" + name.replace(/'/g, "\\'") + "'") >= 0 || (name === 'Dispatch Center' && /'dispatch'/.test(seg)) || (name === 'County Courthouse' && /'courthouse'/.test(seg)); };
  if (B.BG.length !== 3 || B.BGCASES.length !== 3) errs.push('not three backgrounds with a case each');
  B.BG.forEach((b) => { const ch = B.BGCASES.find((c) => c.id === 'bg_' + b.k); if (!ch) { errs.push(b.k + ' has no case'); return; } if (ch.d !== b.d) errs.push(b.k + ' case is not in its district');
    if (ch.beats.length !== 2 || ch.beats.some((x) => x.street)) errs.push(ch.id + ' is not two beats inside');
    const S0 = { bg: b.k, stat: { shifts: 5, ['d' + b.d + 'shifts']: 2 } }; if (!ch.beats[0].start(S0)) errs.push(ch.id + ' does not open for its background');
    if (ch.beats[0].start(Object.assign({}, S0, { bg: 'none' })) || ch.beats[0].start(Object.assign({}, S0, { stat: { shifts: 5, ['d' + b.d + 'shifts']: 1 } }))) errs.push(ch.id + ' opens for the wrong cadet or too early');
    B.BG.filter((o) => o.k !== b.k).forEach((o) => { if (ch.beats[0].start(Object.assign({}, S0, { bg: o.k }))) errs.push(ch.id + ' opens for ' + o.k); });
    const first = ch.beats[0].set({}, { c: [] }).find((l) => l[0] !== 'narr'); if (!first || !/your (grandmother|parent|family)|you served/i.test(first[1])) errs.push(ch.id + ' nobody who knew you speaks first: ' + (first && first[1]));
    ch.beats.forEach((Bt, n) => { if (!fixed(ch.d, Bt.at)) errs.push(ch.id + ':' + n + ' at ' + Bt.at + ' is not a fixed place'); const o = Bt.opts({ c: [] }); if (o.length !== 4) errs.push(ch.id + ':' + n + ' answers ' + o.length);
      if (o.filter((x) => x[1] === 'good').length !== 2) errs.push(ch.id + ':' + n + ' good answers'); const ls = o.map((x) => x[0].length); if (Math.max(...ls) > Math.min(...ls) * 1.45) errs.push(ch.id + ':' + n + ' answer lengths ' + ls);
      o.forEach((x) => { if (x[4] && x[1] !== 'slip') errs.push(ch.id + ': a file entry on a non-slip answer'); if (/\b(he|she)\b/.test(x[0]) && n === 1 && ch.id === 'bg_river') {} });
      Bt.set({}, { c: [{ f: 'x' }] }).concat(...o.map((x) => x[2])).forEach((l) => { if (/Ostrander|11:40/.test(l[1])) errs.push(ch.id + ': borrows Mr. Ostrander'); }); });
    if (!ch.beats[1].end || !ch.beats[1].end.good || !ch.beats[1].end.mixed) errs.push(ch.id + ' has no ending lines'); if (typeof ch.rc({ end: 'good' }) !== 'string') errs.push(ch.id + ' has no roll call line'); });
  if (/Math\.random/.test(fs.readFileSync(path.resolve(__dirname, '../academy/backgrounds.js'), 'utf8'))) errs.push('backgrounds.js picks at random');
  // each case leaves a hook question after its first scene, with an answer for each of the four picks, and ends in the Gazette
  B.BGCASES.forEach((ch) => { const h = ch.beats[0].hq; if (!h || !h.q.good || !h.q.mixed || !h.up) errs.push(ch.id + ' has no hook question'); else if (new Set([0, 1, 2, 3].map((k) => h.a({ k }))).size !== 4) errs.push(ch.id + ' hook answers repeat');
    const gz = ch.beats[ch.beats.length - 1].gz; if (!gz || gz.length !== 2 || /\b(he|she|his|her)\b/i.test(gz[1].replace(/Mrs\. Fontenot/, ''))) errs.push(ch.id + ' has no Gazette line (or guesses a pronoun)'); });
  // an older save is asked once in the car: four answers (every background and rather not say), each sets the save and
  // gets its own reply; the hook is in hooks2's tick, behind the pacing director
  { const S = {}, ls = B.askLines({ S, sayAs: (id) => id, saveS: () => {} }), ch = ls.find((l) => l[0] === 'choice'); if (!ch || ch[1].length !== 4) errs.push('the in-car ask does not offer four answers');
    else { const ks = ch[1].map((o) => { o.fx(); return S.bg; }); if (ks.join() !== 'river,disp,mil,none') errs.push('the in-car answers set ' + ks); if (new Set(ch[1].map((o) => o.reply[0][1])).size !== 4) errs.push('two in-car answers share a reply');
      const L0 = ch[1].map((o) => o.t.length); if (Math.max(...L0) > Math.min(...L0) * 1.6) errs.push('the in-car answers differ a lot in length: ' + L0); }
    if (!/S\.bg == null && !S\.bgAsk[^\n]*H\.beat/.test(fs.readFileSync(path.resolve(__dirname, '../academy/hooks2.js'), 'utf8'))) errs.push('hooks2 does not ask an older save through the pacing director'); }
  if (process.env.NOBROWSER) { console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0); }
  const { chromium } = require('playwright'), PORT = process.env.PORT || 8765, b = await chromium.launch();
  for (const [vw, vh, tag] of (process.env.ONE ? [[1280, 800, 'desk']] : [[1280, 800, 'desk'], [400, 860, 'phone']])) {
    const a = await b.newPage({ viewport: { width: vw, height: vh } }); a.on('pageerror', (e) => errs.push(tag + ': ' + e.message));
    await a.goto('http://localhost:' + PORT + '/academy/?mock&skiptitle&calm&seed=7'); await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Adam-7', home: 2, unlocked: [0, 2], shift: 'day', unit: 'patrol', xp: 900, calls: 30, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 3, 2: 3 }, stat: { shifts: 6, d2shifts: 3 }, j12: { ch: {} }, cfg: { text: 'instant', dlgAuto: 'tap' } })));
    await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.click('#mDone', { timeout: 3000 }).catch(() => {});
    await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 40000 }); await a.waitForTimeout(1500);
    // an older save with no background: opening the creator from the Field Journal asks once, after the looks
    const opened = await a.evaluate(async () => { const pc = window.__pc; pc.holdCalls(9999); pc.closeModal(); pc.journalTab('map'); await new Promise((r) => setTimeout(r, 600)); const me = document.getElementById('meEdit'); if (!me) return 'no creator button in the journal'; me.click(); await new Promise((r) => setTimeout(r, 400)); const d = document.getElementById('ccDone'); if (!d) return 'no done'; d.click(); return 'ok'; });
    if (opened !== 'ok') errs.push(tag + ': ' + opened);
    let shown = false; for (let i = 0; i < 20 && !shown; i++) { await a.waitForTimeout(250); shown = await a.evaluate(() => document.querySelectorAll('.bgOpt').length === 4); }
    if (!shown) errs.push(tag + ': the background pick did not follow the creator'); else { await a.screenshot({ path: SHOTS + '/j18_bgpick_' + tag + '.png' }); await a.evaluate(() => document.querySelector('.bgOpt[data-bg="river"]').click()); }
    const st = await a.evaluate(async () => { const pc = window.__pc; await new Promise((r) => setTimeout(r, 400)); const M = await import('./hooks2.js'); for (let i = 0; i < 40 && !(M.LIVE); i++) await new Promise((r) => setTimeout(r, 250)); if (!M.LIVE) return { bg: pc.S.bg }; M.CHAINS.forEach((ch) => { if (ch.id !== 'bg_river' && !M.LIVE.st(ch).n) M.LIVE.st(ch).end = 'good'; }); const x = M.LIVE.ready(pc.W); return { bg: pc.S.bg, modal: document.querySelectorAll('.bgOpt').length > 0, ready: x ? x[0].id + ':' + x[1].at : null }; });
    console.log(tag, JSON.stringify(st)); if (st.bg !== 'river') errs.push(tag + ': the pick was not kept'); if (st.modal) errs.push(tag + ': the pick stayed open'); if (st.ready !== 'bg_river:Pelican Diner') errs.push(tag + ': the Riverside case door is not ready: ' + st.ready);
    await a.close(); }
  await b.close(); console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0); })();

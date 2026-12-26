// Places have two names (nicknames.js, journey rec 23): fifteen local words, three a district, each for a real place
// and said by a regular from that district. The regular says it when you ask about their corner (second on their
// topics); a caller at that place waves you over with it while dispatch says the official name. Each word lands once
// (5 RP, all fifteen 50), a word you know pays a block's trust on a call once a shift, the Lore tab lists them and the
// ones with a year pin on the timeline. No dispatcher ever says one. Then in the browser: the Lore tab shows the words.
const url = require('url'), path = require('path'), fs = require('fs');
(async () => { const errs = [], mod = (f) => import(url.pathToFileURL(path.resolve(__dirname, '../academy/' + f)).href);
  const N = await mod('nicknames.js'), { THREADS } = await mod('convo.js'), { DISTRICTS, NPCS } = await mod('data.js'), { NPCS2 } = await mod('people2.js'), { MB } = await mod('mechb.js');
  const ALL = [...NPCS, ...NPCS2];
  if (N.WORDS.length !== 15) errs.push('fifteen words: ' + N.WORDS.length);
  for (let d = 0; d < 5; d++) if (N.WORDS.filter((w) => w[0] === d).length !== 3) errs.push('three words in district ' + d);
  const words = new Set();
  N.WORDS.forEach((w) => { const [d, at, word, who, why, call, th] = w; if (words.has(word)) errs.push('a word twice: ' + word); words.add(word);
    const lots = (DISTRICTS[d].lots || []).map((l) => (Array.isArray(l) ? l[1] : null)); if (lots.indexOf(at) < 0) errs.push(at + ' is not a place in ' + DISTRICTS[d].name);
    const n = ALL.find((x) => x.id === who); if (!n) errs.push('no regular ' + who); else if (n.d !== d) errs.push(who + ' is not from district ' + d);
    const bare = word.replace(/^the /, ''); if (th.o.indexOf(bare) >= 0) errs.push('the cadet says the word before hearing it: ' + word); if (th.a.indexOf(bare) < 0) errs.push(who + '\'s answer does not use ' + word);
    if (call.indexOf(bare) < 0) errs.push('the caller does not use ' + word); if (!th.r || th.r.length !== 3) errs.push(who + ' needs three replies');
    [th.a, why, call].concat(th.r.map((r) => r[1])).forEach((t) => String(t).split(/(?<=[.?!])\s+/).forEach((s) => { if (s.split(/\s+/).length > 22) errs.push('a sentence over 22 words: ' + s); }));
    if (/!/.test(th.a + th.r.map((r) => r[1]).join(' '))) errs.push(who + ' uses an exclamation mark'); });
  // dispatch never says the words: the dispatchers' lines in districts.js
  { const src = fs.readFileSync(path.resolve(__dirname, '../academy/districts.js'), 'utf8'), disp = (src.match(/disp(?:atch)?\s*:\s*\{[\s\S]*?\n\s*\}/g) || []).join(' ');
    N.WORDS.forEach((w) => { if (w[2].length > 6 && disp.indexOf(N.titleOf(w).split(' (')[0].replace(/^The /, '')) >= 0 && w[2] !== 'the Heller building') errs.push('a dispatcher says ' + w[2]); }); }
  // install: each regular gets the topic second on the list
  const S = { stat: { shifts: 3 }, thDone: {} }, out = { award: 0, jot: [], tr: 0 }; let W = { did: 0 };
  globalThis.window = { __pc: { MEM: { shiftNo: 3 }, blockTrust: (n) => { out.tr += n; } } };
  const H = { S, W: () => W, award: (n) => { out.award += n; }, stat: (k) => { S.stat[k] = (S.stat[k] || 0) + 1; }, buzz: () => {}, saveS: () => {}, jot: (t) => out.jot.push(t), beat: (f) => f() };
  const NK = N.installNicknames(H);
  N.WORDS.forEach((w) => { const L = THREADS[w[3]] || [], i = L.findIndex((x) => x.k === 'nick'); if (i < 0 || i > 1) errs.push(w[3] + '\'s topic is at ' + i); });
  N.installNicknames(H); if (THREADS.hollis.filter((x) => x.k === 'nick').length !== 1) errs.push('the topic went in twice');
  if (typeof MB.nick !== 'function') errs.push('no MB.nick hook');
  // hear it from a regular
  S.thDone['walt:nick'] = 3; NK.tick(); if (!(S.nick.w.walt)) errs.push('Walt\'s word did not land'); if (out.award !== 5) errs.push('a word pays 5 RP: ' + out.award); if (!out.jot.some((t) => /the Barn/.test(t))) errs.push('no chip for the Barn');
  NK.tick(); if (out.award !== 5) errs.push('a word paid twice');
  // a caller at Founders Plaza: unknown word, then dispatch's name in the cadet's head
  { const c = { where: 'Founders Plaza' }, lines = [['narr', 'You pull up.'], ['cl', 'He took my bag.'], ['choice', []]]; MB.nick(c, lines, 'cl');
    if (lines[1][0] !== 'cl' || lines[1][1].indexOf('Clock') < 0) errs.push('the caller does not say the Clock first'); const fx = lines[2]; if (fx[0] !== 'fx') errs.push('no fx after the caller');
    const r = fx[1](); if (!S.nick.w.hollis || S.nick.w.hollis.by !== 'a caller') errs.push('a caller\'s word did not land'); if (!/Dispatch said Founders Plaza/.test(r[0][1])) errs.push('the cadet does not work it out: ' + JSON.stringify(r));
    const again = [['cl', 'x']]; MB.nick(c, again, 'cl'); if (again.length !== 1) errs.push('the same call got the word twice'); }
  // a known word: a block's trust once a shift
  { const tr0 = out.tr, a0 = out.award, c = { where: 'Downtown Transit Center' }, lines = [['cl', 'Hi.']]; MB.nick(c, lines, 'cl'); if (lines[1][0] !== '@you' || !/The Clock|The Barn/.test(lines[1][1])) errs.push('the cadet does not say the word back'); const r = lines[2][1]();
    if (out.tr - tr0 !== 1 || out.award - a0 !== 5) errs.push('a known word did not pay a block\'s trust and 5 RP'); if (!r.some((l) => l[0] === 'cl')) errs.push('the caller does not react to a known word');
    const l2 = [['cl', 'Hi.']]; MB.nick({ where: 'Downtown Transit Center' }, l2, 'cl'); if (l2[2][1]().length) errs.push('the caller reacted twice in a shift'); if (out.tr - tr0 !== 1) errs.push('a known word paid twice in a shift'); }
  // another district's place, a pursuit, no caller: nothing
  { const l = [['cl', 'x']]; MB.nick({ where: 'Riverwalk' }, l, 'cl'); MB.nick({ where: 'Founders Plaza', pursuit: true }, l, 'cl'); MB.nick({ where: 'Founders Plaza' }, l, null); if (l.length !== 1) errs.push('a word on the wrong call'); }
  // the Lore tab and the timeline
  { const h = NK.html((x) => x); if (!/The city's words · 2\/15/.test(h) || !/The Barn \(Downtown Transit Center\)/.test(h) || !/Still to hear: Central 1 · Eastside 3/.test(h)) errs.push('the glossary is wrong: ' + h.slice(0, 200)); const p = NK.pins(); if (!p.some((x) => /1959/.test(x.text))) errs.push('the Barn does not pin 1959'); if (p.some((x) => /Clock/.test(x.title))) errs.push('a word with no year pinned'); }
  // all fifteen pay 50
  { const a0 = out.award; N.WORDS.forEach((w) => NK.land(w[3])); if (out.award - a0 !== 13 * 5 - 5 + 50) errs.push('all fifteen should pay 50 on the last: ' + (out.award - a0)); }
  // the browser: a save with two words, the Lore tab shows them
  if (!process.env.NOBROWSER) { const { chromium } = require('playwright'), b = await chromium.launch(), PORT = process.env.PORT || 8765;
    const pg = await b.newPage({ viewport: { width: 390, height: 844 } }); const pe = []; pg.on('pageerror', (e) => pe.push(e.message));
    await pg.goto('http://localhost:' + PORT + '/academy/?mock&skiptitle&seed=3&calm');
    await pg.evaluate(() => { localStorage.clear(); localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', unitsV: 1, units: { patrol: 1 }, xp: 900, sound: false, seenIntro: 1, seenCine: 1, tutDone: 1, stat: { shifts: 4 }, thDone: { 'walt:nick': 1, 'cora:nick': 2 } })); });
    await pg.reload(); await pg.waitForSelector('#start:not([hidden])'); await pg.click('#stGo'); await pg.waitForTimeout(300); await pg.click('#mDone').catch(() => {}); await pg.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 20000 });
    let ok = 0; for (let i = 0; i < 60 && !ok; i++) { await pg.waitForTimeout(500); ok = await pg.evaluate(() => !!(window.__pc && window.__pc.S && window.__pc.S.nick && window.__pc.S.nick.w && window.__pc.S.nick.w.cora)); }
    if (!ok) errs.push('the words did not land in the game');
    else { await pg.evaluate(() => { const b0 = document.getElementById('banner'); if (b0) b0.style.visibility = 'hidden'; window.__pc.journal && window.__pc.journal(); });
      let shown = 0; for (let i = 0; i < 20 && !shown; i++) { await pg.waitForTimeout(300); shown = await pg.evaluate(() => { const t = [...document.querySelectorAll('#modal .lkTabs [data-j="lore"]')][0]; if (t && !t.classList.contains('on')) t.click(); return !!document.querySelector('#modal .nkSec'); }); }
      if (!shown) errs.push('the Lore tab has no city\'s words'); else { const txt = await pg.evaluate(() => document.querySelector('#modal .nkSec').textContent); if (!/2\/15/.test(txt)) errs.push('the Lore tab count: ' + txt);
        if (process.env.SHOT) { await pg.evaluate(() => { const d = document.querySelector('#modal .nkSec'); d.open = true; d.querySelector('details').open = true; d.scrollIntoView(); }); await pg.screenshot({ path: process.env.SHOT }); } } }
    if (pe.length) errs.push('page errors: ' + pe.slice(0, 3).join(' | ')); await b.close(); }
  if (errs.length) { console.log('FAIL tnick\n - ' + errs.join('\n - ')); process.exit(1); } console.log('tnick: fifteen words, heard from regulars and callers, paid once, the Lore tab and the timeline'); console.log('no errors');
})().catch((e) => { console.log('FAIL tnick', e); process.exit(1); });

// the cadet has a voice (cadet.js): dialogue choices forge their personality (the ID card says what they're known for),
// they say a line over their head when a call is accepted, their story scenes speak in that voice, and side cases
// open and close as illustrated scenes where the close gives the cadet's own line instead of repeating the person's.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const a = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage(); const fail = []; a.on('pageerror', (e) => fail.push(e.message));
  const shots = process.env.SHOTS; const snap = async (n) => { if (shots) await a.screenshot({ path: shots + '/' + n + '.png' }); };
  await a.goto('http://localhost:' + (process.env.PORT || 8765) + '/' + (process.env.ROOT_PATH || '') + 'academy/?mock&skiptitle&cuts');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 900, calls: 4, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 99 }, cards: { ch0: 1 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W && window.__pc.CADET, null, { timeout: 20000 });
  await a.waitForTimeout(1500); await a.evaluate(() => { document.querySelectorAll('.tCard, .brief .bfSkip').forEach((x) => x.click()); });
  // choices forge the voice
  const v = await a.evaluate(() => { const C = window.__pc.CADET, v0 = C.voice(); for (let i = 0; i < 9; i++) C.chose({ t: i % 3 ? 'Ask how she is holding up' : 'Thank her and listen' }); C.chose({ t: 'Write it up and radio dispatch' }); return { v0, v: C.voice(), tr: C.traits() }; });
  if (v.v0 !== 'plain' || v.v !== 'warm' || v.tr[0] !== 'Warm') fail.push('voice not forged: ' + JSON.stringify(v));
  // a line over the cadet's head
  const said = await a.evaluate(() => { const pc = window.__pc; pc.S.cadet.lastLine = 0; const t = pc.CADET.accept(); return { t, me: pc.ME_SAY && pc.ME_SAY.t }; });
  if (!said.t || said.me !== said.t) fail.push('no line over the cadet: ' + JSON.stringify(said));
  await a.waitForTimeout(300); await snap('cadet-say');
  // a story scene in that voice
  await a.evaluate(() => { window.__done1 = null; window.__pc.CADET.play(1, (s) => { window.__done1 = s; }); });
  let caps = ''; for (let i = 0; i < 70; i++) { await a.waitForTimeout(500); const st = await a.evaluate(() => { const c = document.querySelector('.brief.sc .bfCap'); return { cap: c ? c.textContent : '', done: window.__done1 }; }); if (st.cap && caps.indexOf(st.cap) < 0) caps += ' | ' + st.cap; if (i === 6) await snap('cadet-beat-a'); if (i === 16) await snap('cadet-beat-b'); if (st.done !== null) break; }
  if (/\bcat\b/.test(caps)) fail.push('journal remembers a cat nobody met: ' + caps.slice(0, 200)); // item 12: no memory of things that didn't happen
  if (!/Long day\. Good long/.test(caps)) fail.push('empty shift log: warm line did not fall back: ' + caps.slice(0, 200));
  // with a person logged this shift, the warm voice names that person
  await a.evaluate(() => { const pc = window.__pc; pc.WL.call({ title: 'Unsecured gun reported at a house', where: 'Palmetto Row', vcn: 'Wendy Zhao (caller)' }, { n: 2, right: 2 }); delete pc.S.cutSeen.cadet1; window.__done1 = null; pc.CADET.play(1, (s) => { window.__done1 = s; }); });
  await a.evaluate(() => { window.__caps2 = ''; window.__capT = setInterval(() => { const c = document.querySelector('.brief.sc .bfCap'); if (c && c.textContent.length > 0) window.__caps2 += '|' + c.textContent; }, 60); });
  await a.waitForFunction(() => window.__done1 !== null, null, { timeout: 60000 }).catch(() => fail.push('second flashlight scene never ended'));
  const caps2 = await a.evaluate(() => { clearInterval(window.__capT); return window.__caps2; });
  if (!/thinking about Wendy Zhao on Palmetto Row/.test(caps2)) fail.push('warm line did not name the logged person: ' + (caps2.match(/Long day[^|]*/g) || []).slice(-2).join(' / '));
  // a side case opens and closes as an illustrated scene
  const q = await a.evaluate(() => { const pc = window.__pc; const k = pc.sayAs('tside', { name: 'Mrs. Gaines', icon: '👵' }); window.__so = null; pc.SC.side('open', { id: 'tsideq', at: 'Willow Street', district: 'Central District', title: 'The Missing Cat', blurb: 'A cat, a ladder, a neighbor.', who: k, line: 'He has been up there since breakfast.', mood: 'humor' }, (s) => { window.__so = s; }); return k; });
  await a.waitForTimeout(4500); await snap('side-open'); await a.waitForFunction(() => window.__so !== null, null, { timeout: 30000 }).catch(() => fail.push('side open never ended'));
  const so = await a.evaluate(() => window.__so); if (so !== true) fail.push('open scene did not report its line as shown');
  await a.evaluate((k) => { const pc = window.__pc; window.__sc = null; window.__scCaps = ''; pc.SC.side('close', { id: 'tsideq', at: 'Willow Street', title: 'The Missing Cat', who: k, mine: pc.CADET.close('funny'), mood: 'humor' }, () => { window.__sc = 1; }); }, q);
  for (let i = 0; i < 60; i++) { await a.waitForTimeout(400); const c = await a.evaluate(() => { const e = document.querySelector('.brief.sc .bfCap'); if (e && window.__scCaps.indexOf(e.textContent) < 0) window.__scCaps += ' | ' + e.textContent; return window.__sc; }); if (i === 12) await snap('side-close'); if (c) break; }
  const sc = await a.evaluate(() => window.__scCaps); if (/since breakfast/.test(sc)) fail.push('close repeated the line'); if (!/academy|years|tombstone/.test(sc)) fail.push('close missing the cadet line: ' + sc);
  // a call's wrap-up: the cadet's line, never the ending line again
  await a.evaluate(() => { const pc = window.__pc; pc.sayAs('caller', { name: 'Caller', icon: '📞' }); window.__ce = null; window.__ceCaps = ''; pc.SC.callEnd({ key: 'res:test', at: 'Founders Park', title: 'Car idling on dry grass', who: 'caller', good: true, stamp: ['CLEARED', 'good'], mood: 'resolve', mine: pc.CADET.afterLine(true) }, () => { window.__ce = 1; }); });
  for (let i = 0; i < 50; i++) { await a.waitForTimeout(400); const c = await a.evaluate(() => { const e = document.querySelector('.brief.sc .bfCap'); if (e && window.__ceCaps.indexOf(e.textContent) < 0) window.__ceCaps += ' | ' + e.textContent; return window.__ce; }); if (i === 4) await snap('call-end-a'); if (i === 10) await snap('call-end-b'); if (c) break; }
  const ce = await a.evaluate(() => window.__ceCaps); if (!/You · thinking\S/.test(ce)) fail.push('call wrap-up missing the cadet thought: ' + ce); // the wrap-up line is a thought now (2026-11-28)
  console.log(fail.length ? 'ERRORS ' + fail.join(' | ') : 'no errors'); await b.close(); process.exit(fail.length ? 1 : 0);
})();

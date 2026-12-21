// the player starts encounters (owner, 2026-12-20/21): a long seeded shift with no input at all, and nothing may open
// on its own except dispatch (the call card, the radio) and a true emergency. Every modal, dialogue, card, lore page,
// reward reveal, quiz or offer chip that shows up without a press fails the test, with what it was and when.
// Time runs eight times fast: &warp=8 scales the frame clock (every ticker that counts dt) and Playwright's clock jumps
// the timers ahead seven seconds for every real one, so twelve game minutes pass in about ninety seconds.
const { chromium } = require('playwright');
const MIN = +(process.env.NOPOP_MIN || 12);
(async () => { const b = await chromium.launch(); const errs = [], seen = [];
  const a = await b.newPage({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true }); a.on('pageerror', (e) => errs.push('page error: ' + e.message));
  const U = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&cues&skiptitle&warp=8&seed=' + (process.env.SEED || 5);
  await a.goto(U); await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0, 1], shift: 'day', unit: 'patrol', xp: 2200, calls: 24, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 99 }, stat: { shifts: 6 },
    /* enough shaky facts for exam prep, a squad for the drill, and lore waiting to be found: every old pop-up has its reason */
    recall: Object.fromEntries(Array.from({ length: 8 }, (_, i) => ['f' + i, { miss: 2, n: 3 }])), squad: { code: 'ZZ1', name: 'Night Owls', tag: 'OWL' } })));
  await a.clock.install(); await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {});
  await a.waitForFunction(() => window.__pc && window.__pc.W && window.__pc.peds && window.__pc.peds.length, null, { timeout: 40000 });
  // roll call is the player's own screen: let it finish, then hands off
  for (let i = 0; i < 20; i++) { const busy = await a.evaluate(() => { const m = document.getElementById('modal'); if (!m.hidden) { const b = m.querySelector('#mDone,#mClose'); if (b) b.click(); return 1; } const br = document.querySelector('.brief'); if (br) { const k = br.querySelector('.bfSkip'); if (k) k.click(); return 1; } return 0; }); if (!busy) break; await a.waitForTimeout(500); }
  await a.evaluate(() => { const pc = window.__pc; pc.dropCall && pc.dropCall(); window.__pop = []; window.__t0 = performance.now();
    const what = () => { const o = [], vis = (el) => el && !el.hidden && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden' && +getComputedStyle(el).opacity > .05;
      const m = document.getElementById('modal'); if (vis(m)) o.push('modal: ' + (m.innerText || '').replace(/\s+/g, ' ').slice(0, 90));
      const d = document.getElementById('dlg'); if (vis(d)) o.push('dialogue: ' + (d.innerText || '').replace(/\s+/g, ' ').slice(0, 100));
      const ch = document.getElementById('chCard'); if (vis(ch)) o.push('chapter card: ' + ch.innerText.slice(0, 60));
      document.querySelectorAll('.tCard,.lorePop,.rv,.ackChip,.brief,.qCard,.quiz,.wordChip').forEach((x) => { if (vis(x)) o.push((x.id || x.className.split(' ')[0]) + ': ' + (x.innerText || '').replace(/\s+/g, ' ').slice(0, 80)); });
      return o; };
    window.__cueIds = {}; const tick = () => { const C = pc.ia && pc.ia.CUES; if (C) C.list.forEach((c) => { window.__cueIds[c.id] = (c.label || '') + ' | ' + (c.tag || ''); }); for (const w of what()) { if (!window.__pop.some((p) => p.w === w)) window.__pop.push({ w, t: Math.round((performance.now() - window.__t0) / 1000) }); } };
    window.__popTick = tick; setInterval(tick, 400); });
  // no input: only the clock moves, a game-minute at a time
  for (let m = 0; m < MIN; m++) { for (let k = 0; k < 8; k++) { await a.waitForTimeout(1000); await a.clock.fastForward(7000); } await a.evaluate(() => window.__popTick()); const n = await a.evaluate(() => window.__pop.length); process.stdout.write('minute ' + (m + 1) + ': ' + n + ' opened\n'); }
  const pop = await a.evaluate(() => window.__pop);
  /* chips you choose to take (someone wants a word, a new journal page) are allowed: they open nothing */
  /* the shift's own frame is allowed: the end-of-watch ride and report close the shift the way roll call opens it */
  const ok = (w) => /^dialogue: .{0,40}(DISPATCH|CALLS HOLDING|EMERGENCY|MAYDAY|OFFICER DOWN|END OF WATCH)/.test(w) || /^modal: PORT MERIDIAN PD · SHIFT REPORT/.test(w) || /^(callCard|radio|wordChip)\b/.test(w) || (/^ackChip/.test(w) && !/Exam prep|Squad drill/.test(w));
  for (const p of pop) { seen.push(p.t + 's ' + p.w); if (!ok(p.w)) errs.push('opened on its own at ' + p.t + 's: ' + p.w); }
  const cues = await a.evaluate(() => window.__cueIds); console.log('cues the city put out:', JSON.stringify(cues));
  // what used to open on its own still reaches you: a street moment stands as a cue, and taking it plays the scene
  const took = await a.evaluate(async () => { const pc = window.__pc, C = pc.ia.CUES; let c = C.list.find((x) => x.id === 'moment' || x.id === 'grpmeet');
    if (!c && pc.VAR && pc.VAR.placeTest) c = pc.VAR.placeTest(); if (!c) return 'no person cue to take'; const lbl = c.label; C.act(c); await new Promise((r) => setTimeout(r, 1500)); const d = document.getElementById('dlg'); return d.hidden ? 'taking ' + lbl + ' opened nothing' : 'ok ' + lbl + ': ' + d.innerText.replace(/\s+/g, ' ').slice(0, 90); });
  console.log('took a cue:', took); if (!/^ok /.test(took)) errs.push(took);
  console.log(seen.join('\n')); await a.screenshot({ path: (process.env.SHOTS || '.') + '/tnopop_end.png' });
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();

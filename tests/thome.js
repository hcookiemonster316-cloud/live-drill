// covers academy/home.js, academy/cartalk.js, academy/storycine.js (satisfaction 256): a partner's life off duty comes in
// the car at trust 60+: the call home first, the drawing on the dash two or more shifts later, never both in one shift,
// never under 60; every beat has an opening line, a line of yours to answer and a way back after a call cuts in. Then the
// call home as a player walks it (Journey23: staged like the drawing): a seeded boot riding with Walsh at trust 60, in the
// car, the chip, the car's stage with the phone ringing on the dash (NELL), his side of the call with the phone to his ear,
// a walk-away mid-call that comes back after the call ("Anyway. Nell."), the talk to the end and +3 trust flying from the
// phone to his pips; a tall phone shows the car's headliner above the frame, never an empty band; then a new shift with no
// drawing yet. The drawing half is thomedraw.js. Shots: $SHOTS/$SHOTP_call_<dev>*.png (DEV=desk,phone for both).
const url = require('url'), path = require('path');
(async () => { const errs = [], M = await import(url.pathToFileURL(path.resolve(__dirname, '../academy/home.js')).href);
  for (const k of ['walsh', 'park', 'castillo']) { const L = M.HOMES[k]; if (!L || L.length !== 2) { errs.push(k + ': two beats'); continue; }
    L.forEach((st) => { if (!st.hook || !st.back || !st.lines.some((l) => /^> /.test(l))) errs.push(st.key + ': hook, back and a line of yours'); if (/!/.test(st.lines.join(' ') + st.hook)) errs.push(st.key + ': exclamation'); });
    const S = { pmem: { [k]: { t: 50 } }, ctHeard: {} }; if (M.homeStory(S, k, 5)) errs.push(k + ': a beat under trust 60');
    S.pmem[k].t = 70; let h = M.homeStory(S, k, 5); if (!h || !/call$/.test(h.key)) errs.push(k + ': the call home is not first ' + (h && h.key)); else S.ctHeard[h.key] = 5;
    if (M.homeStory(S, k, 5) || M.homeStory(S, k, 6)) errs.push(k + ': the drawing came too soon');
    h = M.homeStory(S, k, 7); if (!h || !/draw$/.test(h.key) || !h.s.draw) errs.push(k + ': no drawing two shifts later'); else S.ctHeard[h.key] = 7;
    if (M.homeStory(S, k, 20)) errs.push(k + ': a beat after both were heard'); }
  // cartalk reads it
  const fs = require('fs'), ct = fs.readFileSync(path.resolve(__dirname, '../academy/cartalk.js'), 'utf8'); if (!/homeStory\(/.test(ct) || !/ctHome/.test(ct)) errs.push('cartalk.js does not ask home.js or pay it');
  if (errs.length) { console.log('ERRORS ' + errs.join(' / ')); process.exit(1); } await play(errs); })();

// ---------- the path, played ----------
const { chromium } = require('playwright');
const PORT = process.env.PORT || 8765, SH = process.env.SHOTS || __dirname, TAG = process.env.SHOTP || 'j25';
async function play() { const b = await chromium.launch(); const out = []; const _p = out.push.bind(out); out.push = (x) => { console.error(x); return _p(x); }; for (const dev of (process.env.DEV || 'desk').split(',')) { const ph = dev === 'phone';
  const ctx = await b.newContext({ viewport: ph ? { width: 390, height: 844 } : { width: 1280, height: 800 }, deviceScaleFactor: ph ? 2 : 1, isMobile: ph, hasTouch: ph }); const a = await ctx.newPage(); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:' + PORT + '/academy/?mock&skiptitle&ctalk&seed=7&calm');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 3000, calls: 30, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 2 }, cfg: { rideWith: 'walsh' }, pmem: { walsh: { t: 60, log: [] } } })));
  const boot = async () => { await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W && window.__pc.late && window.__pc.late.CT, null, { timeout: 30000 }); await a.waitForTimeout(1200); await clean(); await a.evaluate(() => window.__pc.dropCall()); await a.click('#bCar').catch(() => {}); await a.waitForTimeout(800); };
  const clean = () => a.evaluate(() => { const pc = window.__pc; const m = document.getElementById('modal'); if (m && !m.hidden && !document.querySelector('.stage')) pc.closeModal && pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); if (pc.curCall && !pc.curCall.accepted) pc.dropCall(); pc.holdCalls && pc.holdCalls(30); });
  const chipWait = async (n) => { for (let i = 0; i < n; i++) { await clean(); const c = await a.evaluate(() => (document.querySelector('.ctChip:not(.in) , .ctChip') || {}).textContent || ''); if (c && !/^[^\w]*"/.test(c)) return c; await a.waitForTimeout(500); } return ''; };
  const S = () => a.evaluate(() => { const pc = window.__pc; return { sh: pc.MEM.shiftNo, heard: Object.keys(pc.S.ctHeard || {}).filter((k) => /^home_/.test(k)).map((k) => k + '@' + pc.S.ctHeard[k]).join(' '), t: pc.S.pmem.walsh.t }; });
  // shift 1: the call home, staged in the car
  await boot(); let c = await chipWait(160); const s0 = await S(); out.push(dev + ' shift ' + s0.sh + ' chip: ' + c); if (!/Walsh.*phone buzzes/.test(c)) errs.push('the call home was not the first chip at trust 60: ' + c);
  await a.click('.ctChip'); await a.waitForSelector('.brief.sc.stage', { timeout: 8000 }).catch(() => errs.push('no stage opened for the call home')); await a.waitForTimeout(1400);
  const cover = await a.evaluate(() => { const cs = [...document.querySelectorAll('.ctChip,.pageChip,.wordChip,.ackChip,#mini,.mapPin')].filter((e) => e.getClientRects().length && getComputedStyle(e).opacity > .1 && +getComputedStyle(e).zIndex > 17).map((e) => e.className || e.id), up = document.querySelector('.brief.stage .stgUp'); return { car: !!(window.__pc.SC.stageOn || {}).car, over: cs, up: up ? Math.round(up.getBoundingClientRect().height) : 0, txt: document.getElementById('dlg').textContent.slice(0, 200) }; });
  out.push(dev + ' stage: ' + JSON.stringify(cover)); if (!cover.car) errs.push('the call home was not staged in the car'); if (cover.over.length) errs.push('on top of the moment: ' + cover.over.join(',')); if (!/NELL/.test(cover.txt)) errs.push('the ringing phone was not said: ' + cover.txt.slice(0, 80)); if (ph && cover.up < 40) errs.push('a tall phone shows an empty band above the car');
  await a.screenshot({ path: SH + '/' + TAG + '_call_' + dev + '.png' });
  const t0 = (await S()).t; let said = []; for (let i = 0; i < 80; i++) { const st = await a.evaluate(() => { const d = document.getElementById('dlg'); return d.hidden ? null : d.textContent.slice(0, 400); }); if (st === null) break; if (said[said.length - 1] !== st) said.push(st);
    if (/spelling test/.test(st) && !said.two) { said.two = 1; await a.waitForTimeout(700); await a.screenshot({ path: SH + '/' + TAG + '_call_' + dev + '_ear.png' }); }
    if (/spelling test/.test(st) && !said.left) { said.left = 1; /* walk away mid-call: it comes back after the call, the phone back in its mount */
      for (let k = 0; k < 2; k++) { await a.evaluate(() => document.querySelector('#dlg .dlgLeave').click()); await a.waitForTimeout(250); } await a.waitForFunction(() => document.getElementById('dlg').hidden, null, { timeout: 8000 }).catch(() => {});
      const cut = await a.evaluate(() => window.__pc.S.ctHomeAt); out.push(dev + ' left mid-call: ' + JSON.stringify(cut)); if (!cut || cut.key !== 'home_walsh_call') errs.push('leaving mid-call did not keep its place');
      const c2 = await chipWait(160); out.push(dev + ' chip again: ' + c2); if (!/Anyway\. Nell/.test(c2)) errs.push('the cut-off call did not come back as "Anyway": ' + c2);
      await a.click('.ctChip'); await a.waitForSelector('.brief.sc.stage', { timeout: 8000 }).catch(() => errs.push('no stage when the call came back')); await a.waitForTimeout(900);
      const back = await a.evaluate(() => document.getElementById('dlg').textContent); if (!/back in its mount/.test(back)) errs.push('the resumed talk did not open on the phone: ' + back.slice(0, 80)); continue; }
    if (said.left && /spelling test|L-I-G-H-T|Love you/.test(st)) errs.push('the call itself replayed after a walk-away');
    await a.evaluate(() => { const d = document.getElementById('dlg'), o = d.querySelector('.dlgOpts [data-k]:not([disabled])'); if (o) o.click(); else d.click(); }); await a.waitForTimeout(450); }
  for (let i = 0; i < 40 && !said.fly; i++) { if (await a.evaluate(() => document.querySelectorAll('i.mote.trust').length)) { said.fly = 1; await a.waitForTimeout(250); await a.screenshot({ path: SH + '/' + TAG + '_call_' + dev + '_pay.png' }); } else await a.waitForTimeout(50); }
  await a.waitForTimeout(1200); const s1 = await S(); out.push(dev + ' said ' + said.length + ': ' + said.map((x) => x.slice(0, 50)).join(' | ')); out.push(dev + ' after: ' + JSON.stringify(s1) + ' trust ' + t0 + ' -> ' + s1.t);
  if (!/home_walsh_call/.test(s1.heard)) errs.push('the call home did not count as heard'); if (s1.t < t0 + 3) errs.push('the +3 trust did not land'); if (!said.fly) errs.push('no spark flew'); if (!said.some((x) => /still come home on time/.test(x))) errs.push('the talk did not reach its end');
  await a.evaluate(() => window.__pc.saveNow && window.__pc.saveNow());
  // shift 2: no drawing yet
  await boot(); c = await chipWait(60); const s2 = await S(); out.push(dev + ' shift ' + s2.sh + ' chip: ' + c); if (/taped to the dash/.test(c)) errs.push('the drawing came one shift after the call');
  out.push(dev + (errs.length ? ' ERRORS ' + errs.join(' / ') : ' ok')); await ctx.close(); }
  console.log(out.join('\n')); await b.close(); const bad = out.filter((x) => / ERRORS /.test(x)); console.log(bad.length ? 'ERRORS ' + bad.join(' / ') : 'no errors'); process.exit(bad.length ? 1 : 0); }


// How to Play: the menu opens it; every section lists its mechanics; search finds across sections; a video entry has a
// playable clip, its poster and captions on disk; Try it opens the real mechanic
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:8765/academy/?mock&skiptitle');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 3000, calls: 30, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 2 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 }); await a.waitForTimeout(1500);
  await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); pc.late.unpause(); });
  // from the pause menu
  await a.evaluate(() => document.getElementById('bPause').click()); await a.waitForTimeout(400); const tile = await a.evaluate(() => { const t = [...document.querySelectorAll('.pmT, .pmResume')].find((x) => /How to Play/.test(x.textContent)); if (t) t.click(); return !!t; }); if (!tile) errs.push('no How to Play in the menu');
  await a.waitForSelector('.htList .htE', { timeout: 4000 }).catch(() => errs.push('How to Play did not open'));
  // every section has entries; every entry with a video has its files
  const secs = await a.evaluate(async () => { const out = []; for (const b of document.querySelectorAll('.htTabs [data-s]')) { b.click(); await new Promise((r) => setTimeout(r, 50)); out.push([b.dataset.s, document.querySelectorAll('.htList .htE').length]); } return out; });
  // every mechanic has its page (owner's rule, 2026-12-24): the investigation's mechanics each need an entry with what,
  // how and why, and a line on what it gets you. Add a mechanic, add it here.
  const MECH = ['actbtn', 'lookclose', 'cues', 'witness', 'unitcalls', 'fronts', 'nodemap', 'opposition', 'coldcases', 'sagas', 'checkin', 'lorecards', 'ledger', 'leads', 'topics', 'sidecases', 'drivekeys', 'gamepad', 'thumbpad', 'drivescore'];
  const GOT = ['actbtn', 'lookclose', 'cues', 'witness', 'unitcalls', 'fronts', 'nodemap', 'opposition', 'coldcases', 'sagas', 'checkin', 'lorecards'];
  const mech = await a.evaluate(([M, G]) => { const all = window.__pc.late.HOWTO.all(), out = []; M.forEach((k) => { const e = all.find((x) => x.k === k); if (!e) out.push('no How to Play entry for ' + k); else if (!e.what || !e.how || !e.why) out.push(k + ' is missing what, how or why'); });
    for (const k of G) { const b = document.querySelector('.htTabs [data-s="Cases and clues"]'); if (b) b.click(); const el = document.querySelector('.htE[data-k="' + k + '"]'); if (!el) { out.push(k + ' is not listed'); continue; } if (!/What it gets you/.test(el.innerHTML)) out.push(k + ' does not say what it gets you'); } return out; }, [MECH, GOT]);
  mech.forEach((m) => errs.push(m)); console.log('mechanics', MECH.length, mech.length ? mech : 'all have pages');
  console.log('sections', JSON.stringify(secs)); secs.forEach(([s, n]) => { if (n < 3) errs.push(s + ' has only ' + n + ' entries'); });
  const vids = await a.evaluate(() => window.__pc.late.HOWTO.all().filter((e) => e.vid).map((e) => e.vid)); vids.forEach((v) => ['mp4', 'jpg', 'vtt'].forEach((x) => { if (!fs.existsSync(path.join(__dirname, '..', 'academy', 'howto', v + '.' + x))) errs.push('missing howto/' + v + '.' + x); })); console.log('videos', vids.length);
  // search across sections, open the entry, the video loads and plays
  await a.fill('.htQ', 'flare'); await a.waitForTimeout(200); const fl = await a.evaluate(() => [...document.querySelectorAll('.htList .htE')].map((x) => x.dataset.k)); if (fl.indexOf('flares') < 0) errs.push('search did not find flares: ' + fl);
  const played = await a.evaluate(async () => { const e = document.querySelector('.htE[data-k="flares"]'); if (!e.classList.contains('open')) e.querySelector('.htH').click(); const v = e.querySelector('video'); v.muted = true; try { await v.play(); } catch (er) { return 'play failed: ' + er.message; } await new Promise((r) => setTimeout(r, 1500)); return [v.currentTime > .3, v.textTracks.length]; });
  console.log('played', JSON.stringify(played)); if (!Array.isArray(played) || !played[0]) errs.push('the flares video did not play: ' + played);
  if (process.env.SHOT) await a.screenshot({ path: process.env.SHOT });
  // Try it opens the real mechanic
  await a.evaluate(() => document.querySelector('.htE[data-k="flares"] [data-try]').click()); await a.waitForSelector('.flareG', { timeout: 4000 }).catch(() => errs.push('Try it did not open the flares'));
  await a.keyboard.press('Escape');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();

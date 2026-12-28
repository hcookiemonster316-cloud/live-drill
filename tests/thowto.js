// How to Play: the menu opens it; every section lists its mechanics; search finds across sections; a video entry has a
// playable clip, its poster and captions on disk; Try it opens the real mechanic
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
(async () => { const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:' + (process.env.PORT || 8765) + '/academy/?mock&skiptitle');
  await a.evaluate(() => localStorage.setItem('patrolcity:v1', JSON.stringify({ cs: '1-Alpha-12', home: 0, unlocked: [0], shift: 'day', unit: 'patrol', xp: 3000, calls: 30, sound: false, seenIntro: 1, seenCine: 1, seenBrief: 1, ch: 'fa', tutDone: 1, story: { 0: 2 } })));
  await a.reload(); await a.waitForSelector('#start:not([hidden])'); await a.click('#stGo'); await a.waitForTimeout(300); await a.click('#mDone').catch(() => {}); await a.waitForFunction(() => window.__pc && window.__pc.W, null, { timeout: 30000 }); await a.waitForTimeout(1500);
  await a.evaluate(() => { const pc = window.__pc; pc.closeModal(); document.querySelectorAll('.tCard,.lorePop').forEach((x) => x.remove()); pc.late.unpause(); });
  // from the pause menu
  await a.evaluate(() => document.getElementById('bPause').click()); await a.waitForTimeout(400); const tile = await a.evaluate(() => { const t = [...document.querySelectorAll('.pmT, .pmResume')].find((x) => /How to Play/.test(x.textContent)); if (t) t.click(); return !!t; }); if (!tile) errs.push('no How to Play in the menu');
  await a.waitForSelector('.htList .htE', { timeout: 4000 }).catch(() => errs.push('How to Play did not open'));
  // every section has entries; every entry with a video has its files
  const secs = await a.evaluate(async () => { const out = []; for (const b of document.querySelectorAll('.htTabs [data-s]')) { b.click(); await new Promise((r) => setTimeout(r, 50)); out.push([b.dataset.s, document.querySelectorAll('.htList .htE').length]); } return out; });
  // every mechanic has its page (owner's rule, 2026-12-24; mechanics audit 421-423): each row of the registry (howto.js
  // MECHANICS) has a page with what, how and why, a "What it gets you" line that shows, and its menu tile really exists
  const menuSrc = ['game.js', 'menus.js'].map((f) => fs.readFileSync(path.join(__dirname, '..', 'academy', f), 'utf8')).join('\n'); /* the pause menu's tiles live in menus.js since Mech-AE */
  const mech = await a.evaluate(() => { const HT = window.__pc.late.HOWTO, all = HT.all(), out = [], M = HT.MECHANICS || {}; if (!Object.keys(M).length) out.push('no mechanic registry');
    for (const k in M) { const [pg, tile] = M[k], e = all.find((x) => x.k === pg); if (!e) { out.push('no How to Play page for ' + k); continue; } if (!e.what || !e.how || !e.why) out.push(k + ' is missing what, how or why'); if (!HT.gets(pg)) out.push(k + ' does not say what it gets you'); }
    const pages = new Set(Object.values(M).map((r) => r[0])); all.forEach((e) => { if (!pages.has(e.k)) out.push('How to Play page with no registry row: ' + e.k); }); /* every page is a registered mechanic (item 422) */
    return { out, tiles: Object.values(M).map((r) => r[1]).filter(Boolean), keys: Object.keys(M) }; });
  mech.out.forEach((m) => errs.push(m)); mech.tiles.forEach((t) => { if (menuSrc.indexOf("['" + t + "', () =>") < 0) errs.push('registry names a menu tile that does not exist: ' + t); });
  ['Daily Challenges', 'Weekend PT Meet', 'Uniform Inspection', 'Leaderboards', 'Other Lives', 'Mystery Board', 'The Gazette', 'Trophies', 'Specialty Units', 'Locker'].forEach((t) => { if (mech.tiles.indexOf(t) < 0) errs.push('menu tile with no page: ' + t); });
  const shown = await a.evaluate(async () => { const b = document.querySelector('.htTabs [data-s="Cases and clues"]'); if (b) b.click(); await new Promise((r) => setTimeout(r, 60)); const el = document.querySelector('.htE[data-k="nodemap"]'); return !!el && /What it gets you/.test(el.innerHTML); }); if (!shown) errs.push('"What it gets you" does not show on a page');
  console.log('mechanics', mech.keys.length);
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

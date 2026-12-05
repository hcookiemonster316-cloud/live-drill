// the service worker's caching (PLAN100 item 87): study data is saved and then served from the cache, a music file asked
// for in pieces is answered 206 and saved whole for the next play, code is network-first locally (no manifest), a page
// opens from the cache with the network gone, and a saved music file plays its pieces offline
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const ctx = await b.newContext(); const a = await ctx.newPage(); const errs = [];
  const base = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/';
  await a.goto(base + '?mock&skiptitle');
  const reg = await a.evaluate(async () => { try { await navigator.serviceWorker.register('sw.js'); await navigator.serviceWorker.ready; return 'ok'; } catch (e) { return String(e); } });
  if (reg !== 'ok') { console.log('ERRORS the worker did not register: ' + reg); await b.close(); process.exit(1); }
  await a.reload(); await a.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 10000 }).catch(() => errs.push('the page was never controlled'));
  const r = await a.evaluate(async () => { const out = {};
    const f = await fetch('facts_vo.json'); out.facts = f.status; await new Promise((ok) => setTimeout(ok, 600));
    const c = await caches.open('pc-v3'); out.factsSaved = !!(await c.match('facts_vo.json'));
    const m = await fetch('music/brief_cue.mp3', { headers: { range: 'bytes=0-99' } }); out.range1 = m.status; await m.arrayBuffer();
    for (let i = 0; i < 40 && !(await c.match(new URL('music/brief_cue.mp3', location.href).href)); i++) await new Promise((ok) => setTimeout(ok, 150));
    out.musicSaved = !!(await c.match(new URL('music/brief_cue.mp3', location.href).href));
    const m2 = await fetch('music/brief_cue.mp3', { headers: { range: 'bytes=10-59' } }); out.range2 = m2.status; out.len2 = (await m2.arrayBuffer()).byteLength; out.cr2 = m2.headers.get('content-range');
    const j = await fetch('data.js'); out.code = j.status; out.codeSaved = !!(await c.match(new URL('data.js', location.href).href));
    return out; });
  console.log(JSON.stringify(r));
  if (r.facts !== 200 || !r.factsSaved) errs.push('study data was not saved');
  if (r.range1 !== 206 && r.range1 !== 200) errs.push('a music range request failed: ' + r.range1);
  if (!r.musicSaved) errs.push('the music file was not saved whole after a range request');
  if (r.range2 !== 206 || r.len2 !== 50 || !/^bytes 10-59\//.test(r.cr2 || '')) errs.push('the saved music did not answer a range from the cache (' + r.range2 + ', ' + r.len2 + ', ' + r.cr2 + ')');
  if (r.code !== 200 || !r.codeSaved) errs.push('code was not network-first with a saved copy');
  await ctx.setOffline(true);
  const off = await a.evaluate(async () => { const out = {}; try { const f = await fetch('facts_vo.json'); out.facts = f.status; } catch (e) { out.facts = 'fail'; }
    try { const m = await fetch('music/brief_cue.mp3', { headers: { range: 'bytes=0-9' } }); out.music = m.status; } catch (e) { out.music = 'fail'; }
    try { const j = await fetch('data.js'); out.code = j.status; } catch (e) { out.code = 'fail'; } return out; });
  await a.reload({ timeout: 15000, waitUntil: 'domcontentloaded' }).then(() => off.page = 'ok', (e) => { off.page = 'fail'; off.why = String(e).slice(0, 160); }); off.title = await a.title().catch(() => '');
  console.log('offline', JSON.stringify(off));
  if (off.facts !== 200) errs.push('study data not served offline'); if (off.music !== 206) errs.push('music not served offline'); if (off.code !== 200) errs.push('code not served offline'); if (off.page !== 'ok') errs.push('the page did not open offline');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();

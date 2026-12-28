// a code update that can't download every file still takes over (owner's stuck title, 2026-12-28): one file that failed
// used to fail the whole precache, so the worker kept serving the old code version for good while a private tab ran the
// new one. Here the manifest lists a file the server doesn't have: the new version must still become current (the missing
// file listed in pc-meta 'miss'), and its files come from the new version's cache.
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const ctx = await b.newContext(); const errs = [];
  let v = 'tA'; await ctx.route('**/academy/precache.json', (r) => r.fulfill({ contentType: 'application/json', body: JSON.stringify({ v, files: { 'data.js': v + '1', 'no_such_file_p29.js': v + '2' } }) }));
  const a = await ctx.newPage(); const base = 'http://localhost:' + (process.env.PORT || 8765) + '/academy/';
  await a.goto(base + '?mock&skiptitle');
  const reg = await a.evaluate(async () => { try { await navigator.serviceWorker.register('sw.js'); await navigator.serviceWorker.ready; return 'ok'; } catch (e) { return String(e); } });
  if (reg !== 'ok') { console.log('ERRORS the worker did not register: ' + reg); await b.close(); process.exit(1); }
  const meta = () => a.evaluate(async () => { const m = await caches.open('pc-meta'); const t = async (k) => { const r = await m.match(k); return r ? r.text() : null; }; return { cur: await t('current'), miss: await t('miss') }; });
  let m = null; for (let i = 0; i < 60; i++) { m = await meta(); if (m.cur) break; await a.waitForTimeout(250); }
  if (!m.cur) errs.push('a precache with one missing file left no current code version (the old version would keep loading)');
  else if (m.cur !== 'pc-code-tA') errs.push('current is ' + m.cur);
  if (!/no_such_file_p29/.test(m.miss || '')) errs.push('the missing file is not listed: ' + m.miss);
  const has = await a.evaluate(async () => !!(await (await caches.open('pc-code-tA')).match(new URL('data.js', location.href).href)));
  if (!has) errs.push('the files that did download are not in the new version\'s cache');
  await b.close(); console.log('meta', JSON.stringify(m)); console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); })();

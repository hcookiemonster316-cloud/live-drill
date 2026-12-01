// Speed readout and playtest kit (task 178). Two tools for testing on real phones:
//  - Speed readout (Settings > Speed readout, or ?perf): a small corner card with frames per second, the slowest
//    frames (95th percentile, in ms), graphics quality and pixel ratio. It reads its own animation-frame clock, so it
//    measures what the player actually sees, and redraws twice a second.
//  - Playtest mode (Settings > Playtest log, or ?playtest): records where people stop, what they skip and which facts
//    they miss, with times, in this browser only. "Copy report" puts a short summary on the clipboard to paste into a
//    message. Nothing leaves the phone unless the player sends it.
// Loop: none directly; it measures the loop. Reads the frame clock, the fact checks and scene skips; feeds Settings.
// Cheap: one rAF reading and an array of the last 240 frame times; the log is capped at 400 entries.
const KEY = 'patrolcity:playtest';
export function installPlaytest(H) {
  const S = H.S, q = location.search;
  const on = (k, flag) => !!((S.cfg && S.cfg[k]) || new RegExp('[?&]' + flag + '\\b').test(q));
  let card = null, raf = 0, last = 0, FT = [], shown = 0;
  const V = document.getElementById('view'); /* the canvas size in device pixels: on a desktop this says how much the game is really drawing */
  function frame(t) { if (last) { FT.push(t - last); if (FT.length > 240) FT.shift(); } last = t;
    if (t - shown > 500 && card) { shown = t; const s = FT.slice().sort((a, b) => a - b), avg = s.reduce((a, b) => a + b, 0) / (s.length || 1), p95 = s[Math.floor(s.length * .95)] || 0, mem = performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) + ' MB' : '';
      const hf = H.half && H.half(); /* even pacing: the game draws every second refresh */ const top = Math.round(1000 / (avg || 16.7) / (hf ? 2 : 1)) + ' fps' + (hf ? ' (steady half rate)' : '') + ' · slow frames ' + p95.toFixed(1) + ' ms · ' + ((S.cfg && S.cfg.quality) || 'high') + ' · x' + (window.devicePixelRatio || 1).toFixed(1) + (V ? ' · ' + V.width + '×' + V.height : '') + (mem ? ' · ' + mem : '');
      card.textContent = top + (DET ? '\n' + DET : ''); if (t - detAt > 2000) { detAt = t; details(); } }
    raf = requestAnimationFrame(frame); }
  // the second and third lines (recs 88, 93, 81, 62, 129-134): how frames land against the screen's own refresh, what
  // each part of the frame costs, canvas and decoded-audio memory, storage, what this launch downloaded, how long the
  // title and the first shift took, and main-thread long tasks. Worked out every two seconds, never per frame.
  let DET = '', detAt = 0, LT = 0, STO = '', stoAt = 0;
  try { new PerformanceObserver((l) => { LT += l.getEntries().length; }).observe({ type: 'longtask', buffered: true }); } catch (e) {}
  const mb = (b) => (b / 1048576).toFixed(b < 10485760 ? 1 : 0);
  function details() { const hz = (H.hz && H.hz()) || 16.7, n = FT.length || 1; let a = 0, b = 0, c = 0; for (const x of FT) { if (x <= hz * 1.25) a++; else if (x <= hz * 2.25) b++; else c++; }
    const L = ['frames on time ' + Math.round(a / n * 100) + '% · one late ' + Math.round(b / n * 100) + '% · hitches ' + c + ' · long tasks ' + LT];
    const ps = H.passes && H.passes(); if (ps) L.push('ms: ground ' + ps[0].toFixed(1) + ' · build ' + ps[1].toFixed(1) + ' · draw ' + ps[2].toFixed(1) + ' · effects ' + ps[3].toFixed(1) + ' · grade+top ' + ps[4].toFixed(1));
    let net = 0, files = 0; try { for (const r of performance.getEntriesByType('navigation').concat(performance.getEntriesByType('resource'))) { net += r.transferSize || 0; files++; } } catch (e) {}
    const mk = (k) => { try { const m = performance.getEntriesByName(k)[0]; return m ? (m.startTime / 1000).toFixed(1) + ' s' : '–'; } catch (e) { return '–'; } };
    L.push('sprites ' + (H.canvasMB ? H.canvasMB().toFixed(0) : '?') + ' MB · cues ' + (H.cueMB ? H.cueMB().toFixed(0) : '?') + ' MB' + STO + ' · this launch ' + mb(net) + ' MB in ' + files + ' files · title ' + mk('pc-title') + ' · first shift ' + mk('pc-play'));
    DET = L.join('\n');
    if (Date.now() - stoAt > 10000 && navigator.storage && navigator.storage.estimate) { stoAt = Date.now(); navigator.storage.estimate().then((e) => { STO = ' · saved ' + mb(e.usage || 0) + ' of ' + mb(e.quota || 0) + ' MB'; }).catch(() => {}); } }
  function readout() { const want = on('perf', 'perf'); if (want && !card) { card = document.createElement('div'); card.id = 'perfCard'; document.body.appendChild(card); last = 0; FT = []; raf = requestAnimationFrame(frame); } else if (!want && card) { cancelAnimationFrame(raf); card.remove(); card = null; } }
  // the playtest log
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } };
  let LOG = load(), t0 = Date.now();
  function log(k, d) { if (!on('playtest', 'playtest')) return; LOG.push([Date.now(), k, d || '']); if (LOG.length > 400) LOG.splice(0, LOG.length - 400); try { localStorage.setItem(KEY, JSON.stringify(LOG)); } catch (e) {} }
  globalThis.__ptLog = log; // scenes and the fact checks call this (cinema.js, storycine.js, learn.js)
  addEventListener('visibilitychange', () => { if (document.hidden) log('left', H.where() + ', ' + Math.round((Date.now() - t0) / 60000) + ' min in'); else t0 = Date.now(); });
  addEventListener('pagehide', () => log('closed', H.where()));
  function report() { const n = (k) => LOG.filter((x) => x[1] === k).length, miss = {}, skip = {}; LOG.forEach(([, k, d]) => { if (k === 'miss') miss[d] = (miss[d] || 0) + 1; if (k === 'skip') skip[d] = (skip[d] || 0) + 1; });
    const top = (o) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([k, v]) => '  ' + v + 'x ' + k).join('\n') || '  none';
    return 'Patrol City playtest, ' + (S.cs || 'cadet') + ', ' + new Date().toLocaleDateString() + '\nSessions left or closed: ' + (n('left') + n('closed')) + '\nScenes skipped: ' + n('skip') + '\n' + top(skip) + '\nFacts missed: ' + n('miss') + '\n' + top(miss) + '\nWhere people stopped:\n' + LOG.filter((x) => x[1] === 'left' || x[1] === 'closed').slice(-8).map((x) => '  ' + new Date(x[0]).toLocaleTimeString() + ' ' + x[2]).join('\n'); }
  async function copy() { const r = report(); try { await navigator.clipboard.writeText(r); return true; } catch (e) { return r; } }
  // rec 53: Safari wipes a site's saved files after seven days without a visit (home-screen games are exempt). When the
  // game's saved code is gone but this save had seen it, the playtest log says so: it shows how often players re-download
  try { if (window.caches && navigator.serviceWorker && navigator.serviceWorker.controller !== undefined) caches.has('pc-meta').then((h) => { if (h) { if (!S.cacheSeen) { S.cacheSeen = 1; H.saveS && H.saveS(); } } else if (S.cacheSeen) { log('cache wiped', 'saved files were gone at launch' + (matchMedia('(display-mode: standalone)').matches ? ' (home screen)' : ' (browser tab)')); S.cacheSeen = 0; H.saveS && H.saveS(); } }).catch(() => {}); } catch (e) {}
  readout();
  return { readout, log, report, copy, clear: () => { LOG = []; try { localStorage.removeItem(KEY); } catch (e) {} } };
}

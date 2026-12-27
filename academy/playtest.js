// Speed readout and playtest kit (task 178). Two tools for testing on real phones:
//  - Speed readout (Settings > Speed readout, or ?perf): a small corner card with frames per second, the slowest
//    frames (95th percentile, in ms), graphics quality and pixel ratio. It reads its own animation-frame clock, so it
//    measures what the player actually sees, and redraws twice a second.
//  - Playtest mode (Settings > Playtest log, or ?playtest): records where people stop, what they skip and which facts
//    they miss, with times, in this browser only. "Copy report" puts a short summary on the clipboard to paste into a
//    message. Nothing leaves the phone unless the player sends it.
// Loop: none directly; it measures the loop. Reads the frame clock, the fact checks and scene skips; feeds Settings.
// Cheap: one rAF reading and an array of the last 240 frame times; the log is capped at 400 entries.
import { onGrammar } from './grammar.js';
const KEY = 'patrolcity:playtest';
export function installPlaytest(H) {
  const S = H.S, q = location.search;
  const on = (k, flag) => !!((S.cfg && S.cfg[k]) || new RegExp('[?&]' + flag + '\\b').test(q));
  let card = null, raf = 0, last = 0, FT = [], shown = 0;
  const V = document.getElementById('view'); /* the canvas size in device pixels: on a desktop this says how much the game is really drawing */
  function frame(t) { if (last) { FT.push(t - last); if (FT.length > 240) FT.shift(); } last = t;
    if (t - shown > 500 && card) { shown = t; const s = FT.slice().sort((a, b) => a - b), avg = s.reduce((a, b) => a + b, 0) / (s.length || 1), p95 = s[Math.floor(s.length * .95)] || 0, mem = performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) + ' MB' : '';
      const hf = H.half && H.half(), lv = H.lever ? H.lever() : ''; /* even pacing: the game draws every second refresh */ const top = Math.round(1000 / (avg || 16.7) / (hf ? 2 : 1)) + ' fps' + (hf ? ' (steady half rate)' : '') + (/^capped by the browser/.test(lv) ? ' (' + lv + ')' : '') + ' · slow frames ' + p95.toFixed(1) + ' ms · ' + ((S.cfg && S.cfg.quality) || 'high') + ' · x' + (window.devicePixelRatio || 1).toFixed(1) + (V ? ' · ' + V.width + '×' + V.height : '') + (mem ? ' · ' + mem : '');
      card.textContent = top + (DET ? '\n' + DET : ''); if (t - detAt > 2000) { detAt = t; details(); } }
    raf = requestAnimationFrame(frame); }
  // the second and third lines (recs 88, 93, 81, 62, 129-134): how frames land against the screen's own refresh, what
  // each part of the frame costs, canvas and decoded-audio memory, storage, what this launch downloaded, how long the
  // title and the first shift took, and main-thread long tasks. Worked out every two seconds, never per frame.
  let DET = '', detAt = 0, LT = 0, LTMAX = 0, LTWHERE = {}, BLD = 0, BLDAT = 0, BLDR = 0, STO = '', stoAt = 0, NETN = 0, NETB = 0, NETF = 0;
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) { LT++; if (e.duration > LTMAX) LTMAX = Math.round(e.duration); let w = 'start'; try { w = String(H.where ? H.where() : '').split(',')[0].slice(0, 30) || 'start'; } catch (x) {} LTWHERE[w] = (LTWHERE[w] || 0) + 1; } }).observe({ type: 'longtask', buffered: true }); } catch (e) {}
  // rec 305: how long taps and key presses take to show a result (Event Timing, entries over 16 ms), kept as the last 120
  // durations with the worst one's target; rec 461: frames over 50 ms (Long Animation Frames, Chromium) attributed to the
  // scripts that ran in them, the top five by time. Both go in the readout and the shared speed report.
  const INP = [], INPW = { d: 0, t: '' }, LOAF = {}; let LOAFN = 0;
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) { if (!e.interactionId && e.entryType === 'event') continue; INP.push(e.duration); if (INP.length > 120) INP.shift(); if (e.duration > INPW.d) { INPW.d = Math.round(e.duration); const tg = e.target; INPW.t = e.name + (tg ? ' ' + (tg.id ? '#' + tg.id : tg.className && typeof tg.className === 'string' ? '.' + tg.className.split(' ')[0] : tg.tagName || '') : ''); } } }).observe({ type: 'event', durationThreshold: 16, buffered: true }); } catch (e) {}
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) { if (e.duration < 50) continue; LOAFN++; for (const sc of e.scripts || []) { const k = String(sc.sourceURL || '').split('/').pop().split('?')[0] + ':' + (sc.sourceFunctionName || sc.invoker || '?'); LOAF[k] = (LOAF[k] || 0) + Math.round(sc.duration || 0); } } }).observe({ type: 'long-animation-frame', buffered: true }); } catch (e) {}
  const inpP75 = () => { if (!INP.length) return 0; const s2 = INP.slice().sort((a, b) => a - b); return Math.round(s2[Math.floor(s2.length * .75)]); };
  const loafTop = () => Object.entries(LOAF).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const mb = (b) => (b / 1048576).toFixed(b < 10485760 ? 1 : 0);
  function details() { const hz = (H.hz && H.hz()) || 16.7, n = FT.length || 1; let a = 0, b = 0, c = 0; for (const x of FT) { if (x <= hz * 1.25) a++; else if (x <= hz * 2.25) b++; else c++; }
    const L = [(H.lever && H.lever() ? 'auto-adjust: ' + H.lever() + ' · ' : '') + 'frames on time ' + Math.round(a / n * 100) + '% · one late ' + Math.round(b / n * 100) + '% · hitches ' + c + ' · long tasks ' + LT + (LTMAX ? ' (worst ' + LTMAX + ' ms)' : '')];
    const ps = H.passes && H.passes(); if (ps) L.push('ms: sim ' + (ps[5] || 0).toFixed(1) + ' · ground ' + ps[0].toFixed(1) + ' · build ' + ps[1].toFixed(1) + ' · draw ' + ps[2].toFixed(1) + ' · effects ' + ps[3].toFixed(1) + ' · grade+top ' + ps[4].toFixed(1) + ' · browser ' + (ps[6] || 0).toFixed(1));
    { const fs = H.frameStats && H.frameStats(); if (fs) { const now = Date.now(); if (BLDAT) BLDR = Math.round((fs.builds - BLD) / ((now - BLDAT) / 1000)); BLD = fs.builds; BLDAT = now; L.push('draw calls ' + fs.draws + ' a frame · sprite builds ' + BLDR + ' a second'); if (fs.px) L.push((fs.px.path === 'gpu' ? 'GPU city' : 'classic') + (fs.px.fused ? ' + fused effects' : '') + ' · night copy ' + fs.px.nightCopyMP + ' MP · beams ' + fs.px.beams + ' (' + fs.px.beamsMP + ' MP) · screen ' + fs.px.screenMP + ' MP'); } }
    /* what this launch downloaded: only the entries new since the last look are added (it re-summed every file every two seconds before; PLAN100 item 81's speed pass) */ try { if (!NETN) for (const r of performance.getEntriesByType('navigation')) { NETB += r.transferSize || 0; NETF++; } const rs = performance.getEntriesByType('resource'); for (let i = NETN; i < rs.length; i++) { NETB += rs[i].transferSize || 0; NETF++; } NETN = rs.length || NETN || 1; } catch (e) {} const net = NETB, files = NETF;
    const mk = (k) => { try { const m = performance.getEntriesByName(k)[0]; return m ? (m.startTime / 1000).toFixed(1) + ' s' : '–'; } catch (e) { return '–'; } };
    L.push((H.canvasTot && H.canvasTot()[1] ? 'canvas ' + H.canvasTot()[0].toFixed(0) + ' of ' + H.canvasTot()[1] + ' MB · ' : '') + 'sprites ' + (H.canvasMB ? H.canvasMB().toFixed(0) : '?') + ' MB · cues ' + (H.cueMB ? H.cueMB().toFixed(0) : '?') + ' MB' + STO + ' · this launch ' + mb(net) + ' MB in ' + files + ' files · title ' + mk('pc-title') + ' · first shift ' + mk('pc-play'));
    { const cl = H.clamps && H.clamps(); if (cl) L.push('canvas cap: ' + cl); } /* rec 432 */
    if (INP.length) L.push('taps answered: p75 ' + inpP75() + ' ms · worst ' + INPW.d + ' ms (' + INPW.t + ')'); /* rec 305 */
    if (LOAFN) L.push('slow frames ' + LOAFN + ' · from ' + loafTop().slice(0, 3).map(([k, v]) => k + ' ' + v + ' ms').join(', ')); /* rec 461 */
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
    return 'Patrol City playtest, ' + (S.cs || 'cadet') + ', ' + new Date().toLocaleDateString() + '\nSessions left or closed: ' + (n('left') + n('closed')) + framedText() + '\nScenes skipped: ' + n('skip') + '\n' + top(skip) + '\nFacts missed: ' + n('miss') + '\n' + top(miss) + (H.repeats ? '\nLines heard more than 5 times this session:\n' + (H.repeats(5).slice(0, 5).map(([k, v]) => '  ' + v + 'x ' + k).join('\n') || '  none') : '') + (H.nuisance ? '\nStreet chatter nuisance score: ' + JSON.stringify(H.nuisance()) : '') + '\nWhere people stopped:\n' + LOG.filter((x) => x[1] === 'left' || x[1] === 'closed').slice(-8).map((x) => '  ' + new Date(x[0]).toLocaleTimeString() + ' ' + x[2]).join('\n'); }
  // cinematic coverage per minute (item 483, 2026-12-17): once a second, is the frame "framed"? A scene grammar is up (a
  // story or call scene, the arrival ring, the dialogue camera, roll call, a cinema shot) or the player is driving with
  // nothing laid over the street. Kept per minute of play for the first hour; the report shows the curve and flags any
  // five-minute stretch after minute five that falls below 70% of the first five minutes.
  const FR = { min: [], t0: 0, cur: [0, 0] }, BC = document.body.classList, GR = {}; onGrammar((e) => { GR[e[0]] = (GR[e[0]] || 0) + 1; }); // the scene grammar's events (rec 1) count toward the feel report
  function frameTick() { if (document.hidden) return; const now = Date.now(); if (!FR.t0) FR.t0 = now; const m = Math.floor((now - FR.t0) / 60000); if (m >= 60) return;
    const scene = BC.contains('cine') || BC.contains('cnOn') || BC.contains('ringOn') || !!document.querySelector('.brief'), over = !!document.querySelector('#modal:not([hidden]), .tCard, .lorePop'), drive = H.driving && H.driving() && !over;
    const r = FR.min[m] || (FR.min[m] = [0, 0]); r[1]++; if (scene || drive) r[0]++; }
  setInterval(frameTick, 1000);
  const framed = () => FR.min.map((r) => (r && r[1] ? Math.round(r[0] / r[1] * 100) : null));
  function framedDrop() { const f = framed(), avg = (a) => { const v = a.filter((x) => x != null); return v.length ? v.reduce((x, y) => x + y, 0) / v.length : null; }, base = avg(f.slice(0, 5)); if (base == null || f.length < 10) return null; let worst = null; for (let i = 5; i + 5 <= f.length; i++) { const w = avg(f.slice(i, i + 5)); if (w != null && (worst == null || w < worst[1])) worst = [i, w]; } return worst ? { base: Math.round(base), worstAt: worst[0], worst: Math.round(worst[1]), ok: worst[1] >= base * .7 } : null; }
  const framedText = () => { const f = framed(); if (!f.length) return ''; const d = framedDrop(); return '\nScene grammar: ' + (Object.keys(GR).map((k) => GR[k] + ' ' + k).join(', ') || 'none yet') + '\nFramed seconds per minute (%): ' + f.map((x) => (x == null ? '-' : x)).join(' ') + (d ? '\nFirst five minutes ' + d.base + '%; weakest five from minute ' + (d.worstAt + 1) + ': ' + d.worst + '%' + (d.ok ? '' : ' (below 70% of the start)') : ''); };
  async function copy() { const r = report(); try { await navigator.clipboard.writeText(r); return true; } catch (e) { return r; } }
  // rec 53: Safari wipes a site's saved files after seven days without a visit (home-screen games are exempt). When the
  // game's saved code is gone but this save had seen it, the playtest log says so: it shows how often players re-download
  try { if (window.caches && navigator.serviceWorker && navigator.serviceWorker.controller !== undefined) caches.has('pc-meta').then((h) => { if (h) { if (!S.cacheSeen) { S.cacheSeen = 1; H.saveS && H.saveS(); } } else if (S.cacheSeen) { log('cache wiped', 'saved files were gone at launch' + (matchMedia('(display-mode: standalone)').matches ? ' (home screen)' : ' (browser tab)')); S.cacheSeen = 0; H.saveS && H.saveS(); } }).catch(() => {}); } catch (e) {}
  // Speed reports from real devices (PLAN100 item 81): what the phone is, what it's set to, what Auto picked, and how
  // its frames land, as one small object. "Run speed test" draws the same spot for six seconds on each renderer (GPU
  // city off, then on) so reports from different phones compare like with like; Copy puts it on the clipboard; Send
  // stores it anonymously for tuning (nothing personal: no call sign, no save). Cheap: the test is the only time it
  // samples frames on its own; the report reads what the readout already keeps.
  const hist = (ft) => { const hz = (H.hz && H.hz()) || 16.7, n = ft.length || 1, s = ft.slice().sort((a, b) => a - b); let a = 0, b = 0, c = 0; for (const x of ft) { if (x <= hz * 1.25) a++; else if (x <= hz * 2.25) b++; else c++; }
    const avg = s.reduce((x, y) => x + y, 0) / n; return { n: ft.length, fps: Math.round(1000 / (avg || 16.7)), p50: +(s[Math.floor(n * .5)] || 0).toFixed(1), p95: +(s[Math.floor(n * .95)] || 0).toFixed(1), onTime: Math.round(a / n * 100), late: Math.round(b / n * 100), hitch: c }; };
  let BENCH = null;
  function bench(done) { if (BENCH) return; const info0 = H.speedInfo ? H.speedInfo() : {}, can = !!info0.canGpu, modes = can ? [false, true] : [null], out = {}; let i = 0, ft = [], last = 0, t0 = 0, raf2 = 0;
    BENCH = { stop: () => { cancelAnimationFrame(raf2); H.forceGPU && H.forceGPU(null); BENCH = null; } };
    const next = () => { if (i >= modes.length) { BENCH.stop(); LASTB = { at: Date.now(), modes: out }; done && done(LASTB); return; } H.forceGPU && H.forceGPU(modes[i]); ft = []; last = 0; t0 = 0; raf2 = requestAnimationFrame(f); };
    const f = (t) => { if (!t0) t0 = t; if (t - t0 > 1000) { if (last) ft.push(t - last); } last = t; /* the first second settles the switch */ if (t - t0 > 7000) { out[modes[i] === null ? 'now' : modes[i] ? 'gpu' : 'classic'] = hist(ft); i++; next(); return; } raf2 = requestAnimationFrame(f); };
    next(); }
  let LASTB = null;
  function speedReport() { const nav = navigator, info = H.speedInfo ? H.speedInfo() : {}, ps = H.passes && H.passes();
    return { v: 1, at: Date.now(), build: info.build || '', ua: String(nav.userAgent || '').slice(0, 160), mem: nav.deviceMemory || 0, cores: nav.hardwareConcurrency || 0, scr: screen.width + 'x' + screen.height, dpr: +(devicePixelRatio || 1).toFixed(2), gl: String(info.renderer || '').slice(0, 120),
      canvas: info.w + 'x' + info.h, q: info.q || '', res: String(info.res || ''), gpu: String(info.gpu), glpost: String(info.glpost), gpuOn: !!info.gpuOn, glAuto: info.glAuto || null, gpuAuto: info.gpuAuto || null,
      now: FT.length > 30 ? hist(FT) : null, passes: ps ? ps.map((x) => +x.toFixed(1)) : null, longTasks: LT, longWorst: LTMAX, longWhere: LTWHERE, frame: H.frameStats ? H.frameStats() : null, heapMB: performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) : null, spritesMB: H.canvasMB ? Math.round(H.canvasMB()) : null, canvas: H.canvasTot ? H.canvasTot().map(Math.round) : null, load: (() => { const m = (k) => { try { const e = performance.getEntriesByName(k)[0]; return e ? Math.round(e.startTime) : null; } catch (x) { return null; } }; return { title: m('pc-title'), play: m('pc-play') }; })(), bench: LASTB, heat: (window.__pc && window.__pc.DRS && window.__pc.DRS.heat) || null, firstChoice: H.S && H.S.firstChoiceMs != null ? H.S.firstChoiceMs : null, inp: INP.length ? { p75: inpP75(), worst: INPW.d, on: INPW.t, n: INP.length } : null, loaf: LOAFN ? { n: LOAFN, top: loafTop() } : null }; }
  function speedText(r) { const L = []; const b = r.bench && r.bench.modes; if (b && b.classic && b.gpu) { const d = 1000 / b.classic.fps - 1000 / b.gpu.fps; /* average milliseconds a frame */ L.push('Speed test: ' + b.classic.fps + ' fps classic, ' + b.gpu.fps + ' fps with the GPU city (' + (Math.abs(d) < .3 ? 'about the same' : d > 0 ? 'GPU city faster by ' + d.toFixed(1) + ' ms a frame' : 'classic faster by ' + (-d).toFixed(1) + ' ms a frame') + ').'); }
    else if (b && b.now) L.push('Speed test: ' + b.now.fps + ' fps, ' + b.now.onTime + '% of frames on time.'); else if (r.now) L.push('Right now: ' + r.now.fps + ' fps, ' + r.now.onTime + '% of frames on time.'); else L.push('Run the speed test for numbers.');
    L.push('Device: ' + (r.mem ? r.mem + ' GB memory, ' : '') + (r.cores ? r.cores + ' cores, ' : '') + r.scr + ' at ' + r.dpr + 'x' + (r.gl ? ', ' + r.gl : '') + '.');
    L.push('Settings: ' + r.q + ' quality, GPU city ' + (r.gpu === 'auto' ? 'Auto (' + (r.gpuAuto ? (r.gpuAuto.on ? 'picked on' : 'picked off') : 'not decided yet') + ')' : r.gpu === 'true' ? 'On' : 'Off') + '.');
    if (r.canvas && r.canvas[1]) L.push('Canvas: ' + r.canvas[0] + ' MB of the ' + r.canvas[1] + ' MB budget for this iPhone or iPad (sprites, ground, the street and its light).'); if (r.heat) L.push('Heat: at minute ' + Math.floor(r.heat.at) + ' the frame had grown from ' + r.heat.base[0] + ' to ' + r.heat.now[0] + ' ms, so resolution was held ' + (r.heat.to < r.heat.from ? 'one step down (' + Math.round(r.heat.from * 100) + '% to ' + Math.round(r.heat.to * 100) + '%).' : 'where it was (' + Math.round(r.heat.to * 100) + '%).'));
    if (r.firstChoice != null) L.push('First choice: ' + Math.round(r.firstChoice / 1000) + ' s after Start, in this save\'s first shift.');
    return L.join('\n'); }
  async function speedCopy() { const r = speedReport(), t = 'Patrol City speed report\n' + speedText(r) + '\n' + JSON.stringify(r); try { await navigator.clipboard.writeText(t); return true; } catch (e) { return t; } }
  readout();
  return { framed, framedDrop, readout, log, report, copy, bench, speedReport, speedText, speedCopy, get benching() { return !!BENCH; }, clear: () => { LOG = []; try { localStorage.removeItem(KEY); } catch (e) {} } };
}

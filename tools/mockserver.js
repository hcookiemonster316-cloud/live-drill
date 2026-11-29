// A shared stand-in for the live database, for load tests (owner's call, 2026-11-28: "stress test the server with 60
// players"). It serves the site like `python3 -m http.server` and adds a tiny database that many browsers (and light
// Node bots) share: one tree in memory, writes by POST, live updates by Server-Sent Events. db.js uses it when the page
// is opened with ?mock=net. It mirrors the narrow API the game uses (get, set, update, remove, on, onKids, onLast,
// last, top), not Firebase itself: Firebase's own capacity is far past 60 players, so what this measures is the game's
// side of it (how much each client sends, receives and draws as the district fills up).
//   node tools/mockserver.js [port]    then open /academy/?mock=net&skiptitle
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), PORT = +(process.argv[2] || 8765);
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.mp3': 'audio/mpeg', '.woff': 'font/woff', '.svg': 'image/svg+xml' };
let tree = {}; const subs = new Set(); const stats = { writes: 0, bytesIn: 0, bytesOut: 0, events: 0, t0: Date.now() };
const parts = (p) => String(p || '').split('/').filter(Boolean);
const at = (p) => parts(p).reduce((n, k) => (n == null ? null : n[k] == null ? null : n[k]), tree);
const fill = (v) => (Array.isArray(v) ? v.map(fill) : v && typeof v === 'object' ? (v['.sv'] ? Date.now() : Object.fromEntries(Object.entries(v).map(([k, x]) => [k, fill(x)]))) : v);
function put(p, v) { const ks = parts(p); if (!ks.length) { tree = v == null ? {} : fill(v); return; } let n = tree; for (let i = 0; i < ks.length - 1; i++) { if (n[ks[i]] == null || typeof n[ks[i]] !== 'object') n[ks[i]] = {}; n = n[ks[i]]; } if (v == null) delete n[ks[ks.length - 1]]; else n[ks[ks.length - 1]] = fill(v); }
// tell every listener whose path overlaps the written one (a listener on a parent or a child of it). Listeners are
// marked and flushed together every 150 ms (Firebase also batches), and each path is serialised once per flush.
const dirty = new Set();
function notify(p) { const w = parts(p).join('/'); subs.forEach((s) => { const sp = s.p; if (w === sp || w.startsWith(sp + '/') || sp.startsWith(w + '/') || !sp || !w) dirty.add(s); }); }
setInterval(() => { if (!dirty.size) return; const cache = new Map(); dirty.forEach((s) => { if (!subs.has(s)) return; let j = cache.get(s.p); if (j === undefined) { j = JSON.stringify(at(s.p)); cache.set(s.p, j); } if (j === s.last) return; s.last = j; const msg = 'data: ' + j + '\n\n'; s.res.write(msg); stats.bytesOut += msg.length; stats.events++; }); dirty.clear(); }, 150);
const server = http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x');
  if (u.pathname === '/__db/on') { res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive' }); const s = { p: parts(u.searchParams.get('p')).join('/'), res, last: undefined }; subs.add(s); const j = JSON.stringify(at(s.p)); s.last = j; res.write('data: ' + j + '\n\n'); req.on('close', () => subs.delete(s)); return; }
  if (u.pathname === '/__db/get') { const j = JSON.stringify(at(u.searchParams.get('p'))); stats.bytesOut += j.length; res.writeHead(200, { 'Content-Type': 'application/json' }); res.end(j); return; }
  if (u.pathname === '/__db/w' && req.method === 'POST') { let b = ''; req.on('data', (c) => { b += c; }); req.on('end', () => { stats.writes++; stats.bytesIn += b.length; try { const { op, p, v } = JSON.parse(b); if (op === 'update') Object.entries(v || {}).forEach(([k, x]) => put(p + '/' + k, x)); else put(p, op === 'remove' ? null : v); notify(p); } catch (e) {} res.writeHead(204); res.end(); }); return; }
  if (u.pathname === '/__db/stats') { res.writeHead(200, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(Object.assign({ subs: subs.size, secs: (Date.now() - stats.t0) / 1000 }, stats))); return; }
  if (u.pathname === '/__db/reset') { tree = {}; Object.assign(stats, { writes: 0, bytesIn: 0, bytesOut: 0, events: 0, t0: Date.now() }); res.writeHead(204); res.end(); return; }
  let f = path.join(ROOT, decodeURIComponent(u.pathname)); if (!f.startsWith(ROOT)) { res.writeHead(403); res.end(); return; }
  fs.stat(f, (e, st) => { if (!e && st.isDirectory()) f = path.join(f, 'index.html'); fs.readFile(f, (e2, data) => { if (e2) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(data); }); });
});
server.listen(PORT, () => console.log('mock server on ' + PORT));

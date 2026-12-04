// Speed reports from players' devices (PLAN100 item 81), for tuning. Export the database's `perf` node from the
// Firebase console (or `firebase database:get /perf > perf.json`), then: node tools/perf-reports.js perf.json
// Prints one line per GPU: how many reports, the median frame rate on each renderer from the speed test, and what
// Auto picked, so the GPU city's switch-over point is set from real phones.
const fs = require('fs'); const all = JSON.parse(fs.readFileSync(process.argv[2] || 'perf.json', 'utf8')) || {};
const rows = []; for (const u in all) for (const k in all[u]) rows.push(all[u][k]);
const med = (a) => { a = a.filter((x) => x != null).sort((x, y) => x - y); return a.length ? a[Math.floor(a.length / 2)] : '–'; };
const by = {}; for (const r of rows) { const g = (r.gl || 'unknown').replace(/\(0x[0-9a-f]+\)/gi, '').slice(0, 70); (by[g] = by[g] || []).push(r); }
console.log(rows.length + ' reports from ' + Object.keys(all).length + ' devices\n');
Object.entries(by).sort((a, b) => b[1].length - a[1].length).forEach(([g, rs]) => { const m = (k) => rs.map((r) => r.bench && r.bench.modes && r.bench.modes[k] ? r.bench.modes[k].fps : null);
  const on = rs.filter((r) => r.gpuAuto && r.gpuAuto.on).length, off = rs.filter((r) => r.gpuAuto && !r.gpuAuto.on).length;
  console.log(String(rs.length).padStart(4) + '  classic ' + String(med(m('classic'))).padStart(3) + ' fps · GPU city ' + String(med(m('gpu'))).padStart(3) + ' fps · Auto on ' + on + ' / off ' + off + ' · mem ' + med(rs.map((r) => r.mem)) + ' GB · ' + g); });

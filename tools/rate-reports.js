// "How was that shift?" answers (PLAN100 item 100). Export the database's `rate` node from the Firebase console (or
// `firebase database:get /rate > rate.json`), then: node tools/rate-reports.js rate.json
// Prints how shifts felt overall, by district, by shift grade and by build, so a change that made shifts less fun shows.
const fs = require('fs'); const all = JSON.parse(fs.readFileSync(process.argv[2] || 'rate.json', 'utf8')) || {};
const rows = []; for (const u in all) for (const k in all[u]) rows.push(all[u][k]);
const D = ['Central', 'Eastside', 'Riverside', 'Industrial Park', 'Justice Row'], W = ['Not fun', 'Okay', 'Good', 'Great'];
const sum = (rs) => { const n = rs.length, avg = n ? rs.reduce((a, r) => a + r.r, 0) / n : 0, c = [1, 2, 3, 4].map((v) => rs.filter((r) => r.r === v).length); return n + ' answers, average ' + avg.toFixed(2) + ' of 4 · ' + c.map((x, i) => W[i] + ' ' + x).join(', '); };
const by = (f, name) => { const g = {}; rows.forEach((r) => { const k = f(r); (g[k] = g[k] || []).push(r); }); console.log('\n' + name); Object.keys(g).sort().forEach((k) => console.log('  ' + String(k).padEnd(12) + sum(g[k]))); };
console.log('All: ' + sum(rows)); by((r) => D[r.d] || r.d, 'By district'); by((r) => r.g, 'By shift grade'); by((r) => r.b || '?', 'By build');

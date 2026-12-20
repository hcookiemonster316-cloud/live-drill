// speed guards from the compression research (optimization recs 136-139): the boot download stays inside its budget,
// no new advanced blend mode (multiply, screen, soft-light...: a destination copy per full-screen pass on Windows) and no
// new CPU readback (getImageData stalls the GPU) creep into the code without being looked at, and no code file grows
// past the size where it should be split. Counts are the reviewed baseline: raising one means a review, then a new
// baseline here. Runs without a browser.
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..', 'academy') + '/'; const errs = [];
const html = fs.readFileSync(root + 'index.html', 'utf8'), pre = [...html.matchAll(/rel="modulepreload" href="([^"]+)"/g)].map((m) => m[1]);
const bootKB = Math.round(pre.reduce((a, f) => a + fs.statSync(root + f).size, 0) / 1024), BOOT_KB = 5600; // source bytes; the built, gzipped boot is about 2.2 MB
console.log('boot modules ' + pre.length + ', ' + bootKB + ' KB of source (budget ' + BOOT_KB + ' KB)'); if (bootKB > BOOT_KB) errs.push('the boot set grew past ' + BOOT_KB + ' KB: lazy-load something (import()) or raise the budget after measuring');
const BLEND = { 'game.js': 7, 'mood.js': 2, 'storycine.js': 4 }, READ = { 'world.js': 6, 'interiors.js': 1, 'gpu2d.js': 1, 'veil.js': 1 }; // veil.js: one 1-pixel read of the context-loss sentinel, only when the page comes back from the background // gpu2d.js: its getImageData stands in for the 2D one (the Speed probe and tests); nothing in the frame calls it
for (const f of fs.readdirSync(root).filter((f) => f.endsWith('.js'))) { const s = fs.readFileSync(root + f, 'utf8');
  const b = (s.match(/globalCompositeOperation = '(multiply|saturation|soft-light|overlay|screen|color-dodge|color-burn|hard-light|difference|exclusion|hue|color|luminosity|darken|lighten)'/g) || []).length; if (b > (BLEND[f] || 0)) errs.push(f + ' has ' + b + ' advanced blend modes (reviewed: ' + (BLEND[f] || 0) + '); use the fused WebGL pass or a plain blend');
  const r = (s.match(/getImageData/g) || []).length; if (r > (READ[f] || 0)) errs.push(f + ' reads pixels back ' + r + ' times (reviewed: ' + (READ[f] || 0) + '); keep readbacks out of the frame loop');
  if (s.length > 1100 * 1024) errs.push(f + ' is over 1.1 MB of source: split it'); }
console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0);

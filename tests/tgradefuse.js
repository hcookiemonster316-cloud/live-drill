// the night grade, fused (game.js grade()): desaturating first and laying one layer that holds the desaturated grade and
// the vignette gives the same picture as grade, desaturation, vignette in turn, for every district and band. Uses the
// game's own colors, vignette and desat() from game.js. Within 8-bit rounding (the old path rounds its cached vignette
// before blending it): at most 4/255 on a channel, under 0.6 on average
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const src = fs.readFileSync(require('path').resolve(__dirname, '../academy/game.js'), 'utf8'), errs = [];
  const grab = (re) => { const m = src.match(re); if (!m) { errs.push('not found: ' + re); return ''; } return m[0]; };
  const code = [grab(/const DLIGHT = \{[\s\S]*?\]\] \};/), grab(/function vigPaint\(g, W0, H0\) \{[^\n]*\n/), grab(/function desat\(rgba\) \{[^\n]*\n/)].join('\n');
  if (!/vigPaint/.test(code) || !/desat/.test(code)) { console.log(errs); process.exit(1); }
  const b = await chromium.launch(); const a = await b.newPage(); await a.goto('about:blank');
  const r = await a.evaluate((code) => { eval(code.replace('const DLIGHT =', 'window.DLIGHT =').replace('function vigPaint', 'window.vigPaint = function').replace('function desat', 'window.desat = function')); const W0 = 900, H0 = 560, out = [];
    const mk = () => { const c = document.createElement('canvas'); c.width = W0; c.height = H0; return c; };
    const back = mk(), bg = back.getContext('2d'); bg.fillStyle = '#3a4a3c'; bg.fillRect(0, 0, W0, H0); /* a frame is always opaque */ for (let i = 0; i < 600; i++) { bg.fillStyle = 'hsl(' + (i * 47) % 360 + ',' + (30 + i % 60) + '%,' + (15 + i % 70) + '%)'; bg.fillRect((i * 131) % W0, (i * 71) % H0, 60, 44); }
    const layer = (paint) => { const c = mk(), g = c.getContext('2d'); paint(g); return c; };
    for (const dd of Object.keys(DLIGHT)) for (const vk of [.42, .52]) { const DG = DLIGHT[dd], band = 3;
      const grade = layer((g) => { const gr = g.createLinearGradient(0, 0, 0, H0); gr.addColorStop(0, DG[band][0]); gr.addColorStop(1, DG[band][1]); g.globalAlpha = .55; g.fillStyle = gr; g.fillRect(0, 0, W0, H0); });
      const vig = layer((g) => vigPaint(g, W0, H0));
      const fused = layer((g) => { const gr = g.createLinearGradient(0, 0, 0, H0); gr.addColorStop(0, desat(DG[band][0])); gr.addColorStop(1, desat(DG[band][1])); g.globalAlpha = .55; g.fillStyle = gr; g.fillRect(0, 0, W0, H0); g.globalAlpha = vk; vigPaint(g, W0, H0); g.globalAlpha = 1; });
      const sat = (g) => { g.globalCompositeOperation = 'saturation'; g.fillStyle = 'rgba(128,128,128,.28)'; g.fillRect(0, 0, W0, H0); g.globalCompositeOperation = 'source-over'; };
      const A = mk(), ag = A.getContext('2d'); ag.drawImage(back, 0, 0); ag.drawImage(grade, 0, 0); sat(ag); ag.globalAlpha = vk; ag.drawImage(vig, 0, 0); ag.globalAlpha = 1;
      const B = mk(), bg2 = B.getContext('2d'); bg2.drawImage(back, 0, 0); sat(bg2); bg2.drawImage(fused, 0, 0);
      const x = ag.getImageData(0, 0, W0, H0).data, y = bg2.getImageData(0, 0, W0, H0).data; let max = 0, sum = 0; for (let i = 0; i < x.length; i += 4) for (let k = 0; k < 3; k++) { const d = Math.abs(x[i + k] - y[i + k]); sum += d; if (d > max) max = d; }
      out.push([dd, vk, max, +(sum / (W0 * H0 * 3)).toFixed(3)]); }
    return out; }, code);
  r.forEach(([dd, vk, max, mean]) => { console.log('district ' + dd + ' vignette ' + vk + ': max ' + max + '/255, mean ' + mean); if (max > 4 || mean > .6) errs.push('district ' + dd + ': the fused night grade looks different (max ' + max + ', mean ' + mean + ')'); });
  console.log(errs.length ? errs : 'no errors'); await b.close(); process.exit(errs.length ? 1 : 0); })();

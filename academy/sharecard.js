// Cards worth sharing (Action plan, Step E). A gold medal, a rank-up or a Night Shift run makes a clean card in the
// game's own style (Meridian type, the game's own icons, the department gold on navy) that you can save or send.
// One painter for every card, so they look like a set.
import { paint, iconFor } from './icons.js';

export async function shareCard(o, H) {
  try { await Promise.all([document.fonts.load("800 40px 'Meridian'"), document.fonts.load("600 40px Meridian Text"), document.fonts.load("700 40px Meridian Text")]); } catch (e) {}
  const c = document.createElement('canvas'); c.width = 1080; c.height = 1350; const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 1350);
  gr.addColorStop(0, '#13244a'); gr.addColorStop(1, '#060b18'); g.fillStyle = gr; g.fillRect(0, 0, 1080, 1350);
  g.strokeStyle = '#f5b800'; g.lineWidth = 6; g.strokeRect(36, 36, 1008, 1278);
  g.fillStyle = '#f5b800'; g.font = "800 40px 'Meridian', sans-serif"; g.fillText('PATROL CITY · ' + o.kick, 80, 120);
  const big = iconFor(o.icon); if (big) paint(g, big, 80, 170, 150);
  g.fillStyle = '#fff'; g.font = "800 92px 'Meridian', sans-serif"; wrap(g, o.title, 80, 420, 920, 100); // one or two lines, ending at the same baseline
  g.fillStyle = '#94a3b8'; g.font = "600 38px Meridian Text, sans-serif"; g.fillText(o.sub || '', 80, 500);
  let y = 640; (o.rows || []).filter((r) => r && !/^0 /.test(r[1])).slice(0, o.best ? 3 : 9).forEach(([ic, t]) => { const n = iconFor(ic); if (n) paint(g, n, 80, y - 40, 48); g.fillStyle = '#e8eef8'; g.font = "700 40px Meridian Text, sans-serif"; g.fillText(t, 150, y); y += 80; });
  if (o.best && o.best.img) { const im = new Image(); try { await new Promise((ok, no) => { im.onload = ok; im.onerror = no; im.src = o.best.img; }); const by = Math.max(y - 10, 700); g.drawImage(im, 80, by, 384, 216); g.strokeStyle = '#f5b800'; g.lineWidth = 4; g.strokeRect(80, by, 384, 216); /* the shift's best moment, framed (shift14.js highlights) */
    g.fillStyle = '#f5b800'; g.font = "800 30px 'Meridian', sans-serif"; g.fillText('BEST MOMENT · ' + (o.best.hh || ''), 500, by + 40); g.fillStyle = '#e8eef8'; g.font = "700 36px Meridian Text, sans-serif"; wrap(g, o.best.t || '', 500, by + 130, 500, 44); } catch (e) {} }
  if (o.walk && o.walk.length) { const n = o.walk.length, sp = Math.min(92, 900 / n), x0 = 540 - sp * (n - 1) / 2; g.strokeStyle = '#f5b800'; g.lineWidth = 4; g.beginPath(); g.moveTo(x0, 1150); g.lineTo(x0 + sp * (n - 1), 1150); g.stroke(); /* the end-of-watch walk: the shift's icons on a gold line */
    o.walk.forEach((ic, i) => { const x = x0 + sp * i; g.fillStyle = '#13244a'; g.beginPath(); g.arc(x, 1150, 36, 0, 6.283); g.fill(); g.strokeStyle = '#f5b800'; g.lineWidth = 3; g.stroke(); const nm = iconFor(ic); if (nm) paint(g, nm, x - 22, 1128, 44); }); g.fillStyle = '#f5b800'; g.font = "700 26px 'Meridian', sans-serif"; g.fillText('YOUR SHIFT', 80, 1090); }
  g.fillStyle = '#64748b'; g.font = "600 30px Meridian Text, sans-serif"; g.fillText('Sim training · FBRTP Vehicle Operations', 80, 1270);
  return new Promise((done) => c.toBlob(async (blob) => { const name = 'patrol-city-' + (o.file || 'card') + '.png', file = new File([blob], name, { type: 'image/png' });
    try { if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: o.title }); H.stat('shared'); return done('shared'); } } catch (e) {}
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); H.toast('🖼️ Saved the card.'); H.stat('shared'); done('saved'); }, 'image/png'));
}
function wrap(g, t, x, y, w, lh) { const words = String(t).split(' '); let line = '', yy = y - lh; const lines = []; words.forEach((wd) => { const tr = line ? line + ' ' + wd : wd; if (g.measureText(tr).width > w && line) { lines.push(line); line = wd; } else line = tr; }); if (line) lines.push(line); lines.slice(0, 2).forEach((l, i) => g.fillText(l, x, y - (lines.length > 1 ? lh : 0) + i * lh)); }

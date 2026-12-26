// Shoulder patches, made from scratch (polish17; playstyles, owner's call 2026-12-26). One small embroidered patch per
// way of getting around (Beat Walker, Bike Officer, Mounted Officer; career19.js titles) and per build and hybrid
// (builds.js): the department's arched shape, a navy field, one pale emblem, a silver rim; the veteran's version has a
// gold rim and a star at the crown. Each is painted once into a small canvas and kept as a data URL, so the ID card,
// the career log and the title banner show it as a plain <img> (nothing redraws per frame).
// Loop: your career grows (it reads the titles and the build); feeds the ID card (career14 ribId), the career log
// (career15) and the banner that announces a title.
const CACHE = {};
const W0 = 60, H0 = 68;
function shape(g) { g.beginPath(); g.moveTo(4, 16); g.quadraticCurveTo(30, -2, 56, 16); g.lineTo(56, 44); g.quadraticCurveTo(56, 58, 30, 66); g.quadraticCurveTo(4, 58, 4, 44); g.closePath(); }
const EM = {
  foot(g) { // two boot prints, one stepping ahead
    const sole = (x, y, r) => { g.save(); g.translate(x, y); g.rotate(r); g.beginPath(); g.ellipse(0, -4, 4.2, 6.2, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(0, 6.5, 3.4, 3.2, 0, 0, 7); g.fill(); g.restore(); };
    sole(-6, 4, -.15); sole(6, -5, .12); },
  bike(g) { g.lineWidth = 2.6; g.beginPath(); g.arc(-10, 5, 7, 0, 7); g.stroke(); g.beginPath(); g.arc(10, 5, 7, 0, 7); g.stroke();
    g.beginPath(); g.moveTo(-10, 5); g.lineTo(-2, -6); g.lineTo(7, -6); g.lineTo(10, 5); g.moveTo(-2, -6); g.lineTo(1, 5); g.lineTo(-10, 5); g.moveTo(7, -6); g.lineTo(5, -11); g.lineTo(9, -11); g.stroke(); },
  horse(g) { // a horse's head and neck, facing left
    g.beginPath(); g.moveTo(9, 14); g.lineTo(6, 2); g.quadraticCurveTo(4, -3, -2, -1); g.lineTo(-10, 4); g.quadraticCurveTo(-14, 3, -13, -1); g.lineTo(-4, -10); g.lineTo(-2, -15); g.lineTo(1, -11); g.quadraticCurveTo(12, -10, 14, 4); g.lineTo(15, 14); g.closePath(); g.fill();
    g.fillStyle = '#14213d'; g.beginPath(); g.arc(-3, -6, 1.3, 0, 7); g.fill(); },
  talker(g) { g.beginPath(); g.moveTo(-13, -9); g.lineTo(13, -9); g.quadraticCurveTo(15, -9, 15, -7); g.lineTo(15, 4); g.quadraticCurveTo(15, 6, 13, 6); g.lineTo(-2, 6); g.lineTo(-8, 12); g.lineTo(-7, 6); g.lineTo(-13, 6); g.quadraticCurveTo(-15, 6, -15, 4); g.lineTo(-15, -7); g.quadraticCurveTo(-15, -9, -13, -9); g.fill();
    g.fillStyle = '#14213d'; [-7, 0, 7].forEach((x) => { g.beginPath(); g.arc(x, -1.5, 1.8, 0, 7); g.fill(); }); },
  observer(g) { g.beginPath(); g.moveTo(-15, 0); g.quadraticCurveTo(0, -13, 15, 0); g.quadraticCurveTo(0, 13, -15, 0); g.fill(); g.fillStyle = '#14213d'; g.beginPath(); g.arc(0, 0, 5.2, 0, 7); g.fill(); g.fillStyle = '#e8e2d0'; g.beginPath(); g.arc(-1.6, -1.6, 1.5, 0, 7); g.fill(); },
  driver(g) { g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 12, 0, 7); g.stroke(); g.beginPath(); g.arc(0, 0, 3.4, 0, 7); g.fill(); g.lineWidth = 2.6; g.beginPath(); g.moveTo(-12, -1); g.lineTo(-3, 0); g.moveTo(12, -1); g.lineTo(3, 0); g.moveTo(0, 3); g.lineTo(0, 12); g.stroke(); },
  book(g) { g.beginPath(); g.moveTo(0, -6); g.quadraticCurveTo(-8, -11, -15, -8); g.lineTo(-15, 9); g.quadraticCurveTo(-8, 6, 0, 11); g.quadraticCurveTo(8, 6, 15, 9); g.lineTo(15, -8); g.quadraticCurveTo(8, -11, 0, -6); g.fill();
    g.strokeStyle = '#14213d'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(0, -5); g.lineTo(0, 10); [-1, 1].forEach((s) => { [-3, 1, 5].forEach((y) => { g.moveTo(s * 3, y - 1); g.lineTo(s * 11, y - 2); }); }); g.stroke(); }
};
// key: foot | bike | horse | talker | observer | driver | book | 'a+b' (a hybrid: both emblems, small, side by side)
export function patch(key, vet) {
  const id = key + (vet ? '*' : ''); if (CACHE[id]) return CACHE[id]; if (typeof document === 'undefined') return '';
  const c = document.createElement('canvas'), R = 2; c.width = W0 * R; c.height = H0 * R; const g = c.getContext('2d'); g.scale(R, R);
  const rim = vet ? '#f5b800' : '#a7b1c2';
  shape(g); g.fillStyle = rim; g.fill(); g.save(); g.translate(30, 34.5); g.scale(.86, .86); g.translate(-30, -34.5); shape(g); g.fillStyle = '#14213d'; g.fill(); g.restore();
  g.save(); g.translate(30, 34.5); g.scale(.78, .78); g.translate(-30, -34.5); shape(g); g.strokeStyle = 'rgba(232,226,208,.28)'; g.lineWidth = .9; g.setLineDash([1.6, 1.6]); g.stroke(); g.restore(); // the stitch line
  const ks = String(key).split('+').filter((k) => EM[k]);
  const em = (k, x, y, s) => { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = '#e8e2d0'; g.strokeStyle = '#e8e2d0'; g.lineCap = 'round'; g.lineJoin = 'round'; EM[k](g); g.restore(); };
  if (ks.length === 2) { em(ks[0], 19.5, 34, .62); em(ks[1], 40.5, 34, .62); g.fillStyle = rim; g.fillRect(29.4, 24, 1.2, 20); } else if (ks.length) em(ks[0], 30, vet ? 38 : 35, vet ? .85 : .95);
  if (vet) { g.fillStyle = '#f5b800'; g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 2.2 : 5.2, a = -Math.PI / 2 + i * Math.PI / 5; g.lineTo(30 + Math.cos(a) * r, 18.5 + Math.sin(a) * r); } g.closePath(); g.fill(); }
  return (CACHE[id] = c.toDataURL());
}
export const img = (key, vet, cls, alt) => '<img class="' + (cls || 'pPatch') + '" src="' + patch(key, vet) + '" alt="' + String(alt || '').replace(/"/g, '') + '">';
export const CSS = '.pPatch{height:1.35em;width:auto;vertical-align:-.32em;margin-right:3px;filter:drop-shadow(0 1px 1px rgba(0,0,0,.55))}.banner .pPatch{height:30px;vertical-align:middle;margin:0}li > i > .pPatch{height:1.9em;margin:0}.c19Id > span{white-space:nowrap}';
let styled = 0;
export function css() { if (styled || typeof document === 'undefined') return; styled = 1; const s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s); }

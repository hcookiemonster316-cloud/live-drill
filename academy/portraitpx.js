// rec 216: the talking portrait's pixel art at the screen's density and on whole pixels. The dialogue canvas is sized to
// its CSS box times the device pixel ratio (it was a fixed 2x backing, soft on DPR 3 phones); here each art pixel
// becomes a whole number of device pixels (it was 4.2 portrait units at 2x: 8.4 device pixels, so rows and columns
// alternated 8 and 9). The sprite is scaled up once by nearest neighbour; untilted it is copied 1:1 on whole pixels,
// and a tilt turns that sharp copy with smoothing on, so its edges stay clean (nearest-neighbour turning left stair steps).
import { SW, SH, OX, OY } from './pixelfolk.js';
const PRE = new WeakMap();
// pg: the portrait context; c: the speaker's sprite (SW x SH); U: device pixels per portrait unit (the canvas is 96 units
// wide); ang: the head's tilt in radians; bob: the breathing and talking bob in units; ks: the sprite's height scale
export function drawPixelPortrait(pg, c, U, ang, bob, ks) {
  const P = Math.max(1, Math.round(4.2 * U)), ps = P / U; let pre = PRE.get(c);
  if (!pre || pre.P !== P) { const q = document.createElement('canvas'); q.width = c.width * P; q.height = c.height * P; const qg = q.getContext('2d'); qg.imageSmoothingEnabled = false; qg.drawImage(c, 0, 0, q.width, q.height); pre = { P, c: q }; PRE.set(c, pre); }
  const X = Math.round((50 - OX * ps) * U), Y = Math.round((40 + 38.6 * ks * ps - OY * ps - bob) * U), w = SW * P, h = SH * P;
  if (portraitFlat(ang, U)) { pg.setTransform(1, 0, 0, 1, 0, 0); pg.drawImage(pre.c, X, Y, w, h); }
  else { const co = Math.cos(ang), si = Math.sin(ang), px = 48 * U, py = 96 * U; pg.setTransform(co, si, -si, co, px - co * px + si * py, py - si * px - co * py); pg.imageSmoothingEnabled = true; pg.drawImage(pre.c, X, Y, w, h); }
  pg.setTransform(1, 0, 0, 1, 0, 0);
}
// a tilt that moves the far edge less than a quarter of a device pixel is drawn untilted (every art pixel the same size)
export const portraitFlat = (ang, U) => Math.abs(ang) * 96 * U < .25;

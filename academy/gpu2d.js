// GPU city renderer, stage 1 (owner's go, 2026-12-02): a stand-in for the street canvas's 2D context that draws on the
// GPU. The city draws as it always has (one depth-sorted list of cached sprites), but each sprite copy becomes a quad in
// a batch on WebGL instead of a pixel copy on the CPU-side canvas, and the frame goes to the fused-effects pass without
// being uploaded first. What the GPU path can't do itself (the few paths and lines still drawn live: rain streaks, a
// leash, a skid mark) is drawn on a 2D scratch layer and laid in at that point in the order, so nothing changes on screen.
// Loop: it draws the city you drive (every part of it); reads the sprite caches and light layers from game.js; feeds the
// fused-effects pass (glpost.js) and the Speed readout. Off unless Settings > Graphics engine > GPU city (beta) or ?gpu.
const VS = `#version 300 es
in vec2 a_p; in vec3 a_t; in vec4 a_c; uniform vec2 uRes; uniform float uFlip; out vec2 t; out vec4 c; flat out float n;
void main() { t = a_t.xy; n = a_t.z; c = a_c; gl_Position = vec4(a_p.x / uRes.x * 2. - 1., uFlip * (1. - a_p.y / uRes.y * 2.), 0., 1.); }`;
const FS = `#version 300 es
precision highp float; in vec2 t; in vec4 c; flat in float n; uniform sampler2D T; out vec4 o;
// stage 8: pixel art asks for nearest sampling per quad (n = 1): the texel's center is sampled, so one batch holds both kinds
void main() { vec2 sz = vec2(textureSize(T, 0)); vec2 uv = n > .5 ? (floor(t * sz) + .5) / sz : t; o = texture(T, uv) * c; }`;
const MAXQ = 4096, FL = 9; // quads per batch, floats per vertex: x y u v nearest r g b a

// every 2D draw onto any canvas bumps that canvas's version, so a texture made from it is re-sent only when it changed
let HOOKED = false, EPOCH = 0; const ORIG = {}, ORIGD = {}, WR = {}; const GDBG = /[?&]gpudbg\b/.test(typeof location !== 'undefined' ? location.search : ''), BIGUP = [];
// rec 49: the hooks are on only while the GPU city draws (gpuHooks(true/false) from game.js as it turns on and off), so a
// device that Auto keeps on classic pays nothing per 2D call; each time they come back on, EPOCH moves, and every canvas
// the GPU knows is sent again whole (drawing while the hooks were off left no version behind)
export function gpuHooks(on) { if (on) hookVersions(); else if (HOOKED) { HOOKED = false; const P = CanvasRenderingContext2D.prototype; for (const k in ORIG) if (P[k] === WR[k]) P[k] = ORIG[k]; /* a wrapper laid over ours (the probe's draw count) stays, and ours inside it passes straight through */ for (const k in ORIGD) Object.defineProperty(HTMLCanvasElement.prototype, k, ORIGD[k]); } }
export const gpuHooked = () => HOOKED;
function hookVersions() { if (HOOKED) return; HOOKED = true; EPOCH++; const P = CanvasRenderingContext2D.prototype;
  // stage 3: on a big canvas (the ground buffer, the light sheets) a copy, fill or clear also widens the box it changed, so
  // only that box is re-sent (the ground buffer scrolls a strip at a time; it was re-sent whole)
  const box = (c, g, x, y, w, h) => { const m = g.getTransform(); let X0 = 1e9, Y0 = 1e9, X1 = -1e9, Y1 = -1e9; for (let i = 0; i < 4; i++) { const px = i & 1 ? x + w : x, py = i & 2 ? y + h : y, X = m.a * px + m.c * py + m.e, Y = m.b * px + m.d * py + m.f; if (X < X0) X0 = X; if (Y < Y0) Y0 = Y; if (X > X1) X1 = X; if (Y > Y1) Y1 = Y; }
    const d = c.__d || (c.__d = [1e9, 1e9, -1e9, -1e9]); if (X0 - 1 < d[0]) d[0] = X0 - 1; if (Y0 - 1 < d[1]) d[1] = Y0 - 1; if (X1 + 1 > d[2]) d[2] = X1 + 1; if (Y1 + 1 > d[3]) d[3] = Y1 + 1; };
  const all = (c) => { const d = c.__d || (c.__d = [0, 0, 0, 0]); d[0] = -1e9; d[1] = -1e9; d[2] = 1e9; d[3] = 1e9; };
  const BIG = 400000;
  for (const k of ['drawImage', 'fill', 'fillRect', 'stroke', 'strokeRect', 'fillText', 'strokeText', 'clearRect', 'putImageData']) { if (WR[k] && P[k] !== WR[k]) continue; /* still in the chain under another wrapper */ const o = ORIG[k] || (ORIG[k] = P[k]); P[k] = WR[k] = WR[k] || function (a0, a1, a2, a3, a4, a5, a6, a7, a8) { const c = HOOKED && this.canvas; if (c) { const a = arguments; /* fixed parameters: no rest array built on every call */ c.__v = (c.__v || 0) + 1; if (c.width * c.height > BIG) { const op = this.globalCompositeOperation; if (op === 'copy' || op === 'destination-in' || op === 'source-in' || op === 'source-out' || op === 'destination-atop') all(c); else if (k === 'fillRect' || k === 'clearRect') box(c, this, a[0], a[1], a[2], a[3]); else if (k === 'drawImage' && a.length >= 5) a.length >= 9 ? box(c, this, a[5], a[6], a[7], a[8]) : box(c, this, a[1], a[2], a[3], a[4]); else if (k === 'drawImage' && a[0]) box(c, this, a[1], a[2], a[0].width, a[0].height); else if (k === 'putImageData') { const d = c.__d || (c.__d = [1e9, 1e9, -1e9, -1e9]); d[0] = Math.min(d[0], a[1]); d[1] = Math.min(d[1], a[2]); d[2] = Math.max(d[2], a[1] + a[0].width); d[3] = Math.max(d[3], a[2] + a[0].height); } else all(c); } } return o.apply(this, arguments); }; }
  for (const k of ['width', 'height']) { const d = ORIGD[k] || (ORIGD[k] = Object.getOwnPropertyDescriptor(HTMLCanvasElement.prototype, k)); Object.defineProperty(HTMLCanvasElement.prototype, k, { get: d.get, set(v) { this.__v = (this.__v || 0) + 1; if (this.__d) { this.__d[0] = -1e9; this.__d[1] = -1e9; this.__d[2] = 1e9; this.__d[3] = 1e9; } d.set.call(this, v); }, configurable: true }); } }

const BLEND = { 'source-over': [1, 0x0303], lighter: [1, 1], 'destination-out': [0, 0x0303], 'destination-in': [0, 0x0302], multiply: [0x0306, 0x0303], screen: [1, 0x0301], copy: [1, 0] };
const PROPS = { globalAlpha: 1, globalCompositeOperation: 'source-over', imageSmoothingEnabled: true, imageSmoothingQuality: 'low', fillStyle: '#000', strokeStyle: '#000', lineWidth: 1, lineCap: 'butt', lineJoin: 'miter', miterLimit: 10, lineDashOffset: 0, font: '10px sans-serif', textAlign: 'start', textBaseline: 'alphabetic', direction: 'inherit', filter: 'none', shadowBlur: 0, shadowColor: 'rgba(0,0,0,0)', shadowOffsetX: 0, shadowOffsetY: 0, letterSpacing: '0px' };
const FALL = ['beginPath', 'moveTo', 'lineTo', 'arc', 'arcTo', 'ellipse', 'rect', 'roundRect', 'quadraticCurveTo', 'bezierCurveTo', 'closePath', 'fill', 'stroke', 'fillText', 'strokeText', 'strokeRect', 'setLineDash', 'clip'];

export function makeGL2D(gl, view) {
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
  const prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error('gpu2d link');
  const uRes = gl.getUniformLocation(prog, 'uRes'), uFlip = gl.getUniformLocation(prog, 'uFlip'), uT = gl.getUniformLocation(prog, 'T');
  const vao = gl.createVertexArray(); gl.bindVertexArray(vao); const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, MAXQ * 4 * FL * 4, gl.DYNAMIC_DRAW);
  const ib = gl.createBuffer(), idx = new Uint16Array(MAXQ * 6); for (let i = 0; i < MAXQ; i++) { const v = i * 4, o = i * 6; idx[o] = v; idx[o + 1] = v + 1; idx[o + 2] = v + 2; idx[o + 3] = v + 2; idx[o + 4] = v + 1; idx[o + 5] = v + 3; }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
  [['a_p', 2, 0], ['a_t', 3, 8], ['a_c', 4, 20]].forEach(([n, k, off]) => { const l = gl.getAttribLocation(prog, n); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, k, gl.FLOAT, false, FL * 4, off); });
  gl.bindVertexArray(null);
  const smpL = gl.createSampler(), smpN = gl.createSampler(); for (const [s, f] of [[smpL, gl.LINEAR], [smpN, gl.NEAREST]]) { gl.samplerParameteri(s, gl.TEXTURE_MIN_FILTER, f); gl.samplerParameteri(s, gl.TEXTURE_MAG_FILTER, f); gl.samplerParameteri(s, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.samplerParameteri(s, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); }
  const V = new Float32Array(MAXQ * 4 * FL); let nq = 0, bTex = null, bSmp = null, bOp = null;
  // textures: one per source canvas or bitmap, re-sent when its version moves, let go when unused for a while
  const TX = new WeakMap(), LIVE = new Set(); let frame = 0, sent = 0, sentPx = 0;
  // stage 7: small sprites (people, cars, props, tags, stamps) share 2048-square atlas pages, packed in shelves with a
  // 2-pixel gap, so a street of them draws in a few batches instead of one per sprite; a changed sprite is re-sent into
  // its own slot; a full page set starts over (its sprites are packed again as they are drawn)
  // stage 9 (owner's call, 2026-12-03): buildings get sheets too: a second set of 4096-square pages for sprites up to 1024
  // on a side, where the chip allows 4096 textures and the device has 4 GB or more (a sheet costs 64 MB of graphics
  // memory; on smaller devices buildings keep a texture each). If the street's buildings don't fit (the pages keep
  // filling and starting over), building sheets switch off for the session rather than re-sending every frame.
  const PAD = 2, ATL = new WeakMap(); const MAXT = gl.getParameter(gl.MAX_TEXTURE_SIZE) || 0, MEM = (typeof navigator !== 'undefined' && navigator.deviceMemory) || 8;
  const packer = (AP, max, lim) => ({ AP, max, lim, PAGES: [], gen: 0, resets: [], off: false });
  const SMALL = packer(2048, MEM < 4 ? 3 : 6, 256), BIG = packer(4096, 3, 1024); /* PLAN100 82.4: the device profiles used one small page at most, so a phone under 4 GB keeps 3 (48 MB) instead of 6 (96 MB) */ if (MAXT < 4096 || MEM < 4) BIG.off = true;
  const newPage = (K) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, K.AP, K.AP, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); const p = { t, x: PAD, y: PAD, rowH: 0, g: 0, last: frame }; K.PAGES.push(p); return p; };
  const atlasOf = (src, K) => { const AP = K.AP; let a = ATL.get(src); const v = (src.__v || 0) + EPOCH * 4294967296, w = src.width, h = src.height;
    if (a && (a.K !== K || a.a.gen !== K.gen || a.a.pg !== a.a.p.g || a.a.w !== w || a.a.h !== h)) { ATL.delete(src); a = null; }
    if (!a) { let p = K.PAGES[K.PAGES.length - 1]; if (!p || p.x + w + PAD > AP) { if (p) { p.x = PAD; p.y += p.rowH + PAD; p.rowH = 0; } }
      if (!p || p.y + h + PAD > AP) { let lru = null; if (K.PAGES.length >= K.max) { flush(); for (const q of K.PAGES) if (!lru || q.last < lru.last) lru = q; /* rec 173: the page used longest ago is emptied and reused; the others keep their sprites (a full reset re-sent every sprite on screen at once) */ if (lru && lru.last < frame) { lru.x = PAD; lru.y = PAD; lru.rowH = 0; lru.g++; K.PAGES.splice(K.PAGES.indexOf(lru), 1); K.PAGES.push(lru); } else { lru = null; K.PAGES.forEach((q) => gl.deleteTexture(q.t)); K.PAGES.length = 0; K.gen++; } K.resets.push(frame); while (K.resets.length && frame - K.resets[0] > 300) K.resets.shift(); if (K.resets.length > 3 * K.max) { K.off = true; return null; } } p = lru || newPage(K); }
      a = { p, x: p.x, y: p.y, w, h, v: -1, gen: K.gen, pg: p.g }; p.x += w + PAD; if (h > p.rowH) p.rowH = h; ATL.set(src, { u: a.x / AP, v: a.y / AP, sw: w / AP, sh: h / AP, a, K }); }
    const A = ATL.get(src).a; A.p.last = frame; if (A.v !== v) { flush(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, A.p.t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texSubImage2D(gl.TEXTURE_2D, 0, A.x, A.y, gl.RGBA, gl.UNSIGNED_BYTE, src); A.v = v; sent++; sentPx += w * h; } return A.p.t; };
  const texOf = (src) => { if (src !== scratch) { const w = src.width, h = src.height, K = !BIG.off && w <= BIG.lim && h <= BIG.lim ? BIG : w <= SMALL.lim && h <= SMALL.lim ? SMALL : null; /* with big sheets on, everything shares them (one or two textures for the whole street) */
      if (K && !K.off) { const t = atlasOf(src, K); if (t) return t; ATL.delete(src); } else ATL.delete(src); }
    let e = TX.get(src); const v = (src.__v || 0) + EPOCH * 4294967296; if (!e) { e = { t: gl.createTexture(), v: -1, w: 0, h: 0, last: 0, src: new WeakRef(src) }; TX.set(src, e); LIVE.add(e); }
    e.last = frame; if (e.v !== v || e.w !== src.width || e.h !== src.height) { flush(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, e.t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      const d = src.__d, same = e.w === src.width && e.h === src.height && e.v >= 0 && e.ep === EPOCH; e.ep = EPOCH; let px = src.width * src.height;
      if (same && d && d[0] > -1e8) { const x0 = Math.max(0, Math.floor(d[0])), y0 = Math.max(0, Math.floor(d[1])), x1 = Math.min(src.width, Math.ceil(d[2])), y1 = Math.min(src.height, Math.ceil(d[3])); px = Math.max(0, x1 - x0) * Math.max(0, y1 - y0);
        if (px > 0) { gl.pixelStorei(gl.UNPACK_SKIP_PIXELS, x0); gl.pixelStorei(gl.UNPACK_SKIP_ROWS, y0); gl.pixelStorei(gl.UNPACK_ROW_LENGTH, src.width); gl.texSubImage2D(gl.TEXTURE_2D, 0, x0, y0, x1 - x0, y1 - y0, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.pixelStorei(gl.UNPACK_SKIP_PIXELS, 0); gl.pixelStorei(gl.UNPACK_SKIP_ROWS, 0); gl.pixelStorei(gl.UNPACK_ROW_LENGTH, 0); } }
      else if (same) gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, src); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
      if (GDBG && px > 100000 && BIGUP.length < 10) BIGUP.push(src.width + 'x' + src.height + ' ' + px + ' ' + (src.id || src.className || '') + ' ' + new Error().stack.split('\n').slice(2, 6).map((l) => l.replace(/.*\/([\w.]+\.js:\d+).*/, '$1')).join('<')); if (d) { d[0] = 1e9; d[1] = 1e9; d[2] = -1e9; d[3] = -1e9; } e.v = v; e.w = src.width; e.h = src.height; sent++; sentPx += px; } return e.t; };
  const white = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, white); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([255, 255, 255, 255]));
  // colors: parsed once each through a 2D context and kept
  const scratch = document.createElement('canvas'), sx = scratch.getContext('2d'); const COL = new Map();
  const rgba = (s) => { let c = COL.get(s); if (c) return c; sx.fillStyle = '#000'; sx.fillStyle = s; const n = sx.fillStyle; let m; if (n[0] === '#') c = [parseInt(n.slice(1, 3), 16) / 255, parseInt(n.slice(3, 5), 16) / 255, parseInt(n.slice(5, 7), 16) / 255, 1]; else if ((m = /rgba?\(([^)]+)\)/.exec(n))) { const p = m[1].split(',').map(Number); c = [p[0] / 255, p[1] / 255, p[2] / 255, p.length > 3 ? p[3] : 1]; } else c = [0, 0, 0, 1]; if (COL.size > 2000) COL.clear(); COL.set(s, c); return c; };
  // where it draws: the world (an offscreen texture the fused pass reads) or the screen
  let fbo = null, fboTex = null, fw = 0, fh = 0, toScreen = false;
  const ensureFBO = (w, h) => { if (fbo && fw === w && fh === h) return; if (!fbo) { fbo = gl.createFramebuffer(); fboTex = gl.createTexture(); } gl.bindTexture(gl.TEXTURE_2D, fboTex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, fboTex, 0); fw = w; fh = h; };
  const bindTarget = () => { const w = view.width, h = view.height; if (toScreen) { gl.bindFramebuffer(gl.FRAMEBUFFER, null); if (gl.canvas.width !== w || gl.canvas.height !== h) { gl.canvas.width = w; gl.canvas.height = h; } } else { ensureFBO(w, h); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); } gl.viewport(0, 0, w, h); };
  function flush() { if (!nq) return; gl.useProgram(prog); gl.bindVertexArray(vao); bindTarget(); gl.uniform2f(uRes, view.width, view.height); gl.uniform1f(uFlip, toScreen ? 1 : -1);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, bTex); gl.bindSampler(0, bSmp); gl.uniform1i(uT, 0); const b = BLEND[bOp] || BLEND['source-over']; gl.enable(gl.BLEND); gl.blendFunc(b[0], b[1]);
    gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, V, 0, nq * 4 * FL); gl.drawElements(gl.TRIANGLES, nq * 6, gl.UNSIGNED_SHORT, 0); nq = 0; draws++;
    gl.bindSampler(0, null); gl.bindVertexArray(null); }
  // the state a 2D context keeps, with save and restore
  let st = Object.assign({ m: [1, 0, 0, 1, 0, 0] }, PROPS); const stack = [];
  const ctx = { canvas: view };
  for (const k in PROPS) Object.defineProperty(ctx, k, { get: () => st[k], set: (v) => { if (k === 'globalAlpha') { v = +v; if (!(v >= 0 && v <= 1)) return; } st[k] = v; }, enumerable: true });
  ctx.save = () => { stack.push(Object.assign({}, st, { m: st.m.slice() })); }; ctx.restore = () => { const s = stack.pop(); if (s) st = s; };
  ctx.setTransform = (a, b, c, d, e, f) => { const m = st.m; if (typeof a === 'object' && a) { m[0] = a.a; m[1] = a.b; m[2] = a.c; m[3] = a.d; m[4] = a.e; m[5] = a.f; } else if (a === undefined) { m[0] = 1; m[1] = 0; m[2] = 0; m[3] = 1; m[4] = 0; m[5] = 0; } else { m[0] = a; m[1] = b; m[2] = c; m[3] = d; m[4] = e; m[5] = f; } };
  ctx.resetTransform = () => ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.getTransform = () => new DOMMatrix(st.m);
  ctx.transform = (a, b, c, d, e, f) => { const m = st.m, n0 = m[0] * a + m[2] * b, n1 = m[1] * a + m[3] * b, n2 = m[0] * c + m[2] * d, n3 = m[1] * c + m[3] * d, n4 = m[0] * e + m[2] * f + m[4], n5 = m[1] * e + m[3] * f + m[5]; m[0] = n0; m[1] = n1; m[2] = n2; m[3] = n3; m[4] = n4; m[5] = n5; };
  ctx.translate = (x, y) => { const m = st.m; m[4] += m[0] * x + m[2] * y; m[5] += m[1] * x + m[3] * y; };
  ctx.scale = (x, y) => { const m = st.m; m[0] *= x; m[1] *= x; m[2] *= y; m[3] *= y; };
  ctx.rotate = (r) => { const c = Math.cos(r), s = Math.sin(r); ctx.transform(c, s, -s, c, 0, 0); };
  // a quad: four corners through the transform, texture corners, one premultiplied color
  const quad = (tex, smp, op, x, y, w, h, u0, v0, u1, v1, r, g, b, a) => { const nn = smp === smpN ? 1 : 0; smp = smpL; if (bTex !== tex || bSmp !== smp || bOp !== op || nq >= MAXQ) { flush(); bTex = tex; bSmp = smp; bOp = op; }
    const m = st.m, o = nq * 4 * FL, x1 = x + w, y1 = y + h; let k = o;
    for (let i = 0; i < 4; i++) { const px = i & 1 ? x1 : x, py = i & 2 ? y1 : y; V[k++] = m[0] * px + m[2] * py + m[4]; V[k++] = m[1] * px + m[3] * py + m[5]; V[k++] = i & 1 ? u1 : u0; V[k++] = i & 2 ? v1 : v0; V[k++] = nn; V[k++] = r * a; V[k++] = g * a; V[k++] = b * a; V[k++] = a; }
    nq++; };
  let fallN = 0, scratchDirty = false, scratchOp = 'source-over', draws = 0, opMiss = 0;
  const opOK = () => { const op = st.globalCompositeOperation; if (BLEND[op]) return true; opMiss++; return false; };
  const copyClear = () => { if (st.globalCompositeOperation === 'copy') { flush(); bindTarget(); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); } };
  ctx.drawImage = (img, a1, a2, a3, a4, a5, a6, a7, a8) => { if (!img || !img.width || !img.height) return; flushScratch(); opOK(); copyClear(); const tex = texOf(img), iw = img.width, ih = img.height, al = st.globalAlpha, smp = st.imageSmoothingEnabled ? smpL : smpN, op = BLEND[st.globalCompositeOperation] ? st.globalCompositeOperation : 'source-over';
    const A = ATL.get(img); if (A) { const U = A.u, Vv = A.v, sw = A.sw, sh2 = A.sh; // an atlas slot: the source's own corners map into the page
      if (a3 === undefined) quad(tex, smp, op, a1, a2, iw, ih, U, Vv, U + sw, Vv + sh2, 1, 1, 1, al);
      else if (a5 === undefined) quad(tex, smp, op, a1, a2, a3, a4, U, Vv, U + sw, Vv + sh2, 1, 1, 1, al);
      else quad(tex, smp, op, a5, a6, a7, a8, U + a1 / iw * sw, Vv + a2 / ih * sh2, U + (a1 + a3) / iw * sw, Vv + (a2 + a4) / ih * sh2, 1, 1, 1, al); return; }
    if (a3 === undefined) quad(tex, smp, op, a1, a2, iw, ih, 0, 0, 1, 1, 1, 1, 1, al);
    else if (a5 === undefined) quad(tex, smp, op, a1, a2, a3, a4, 0, 0, 1, 1, 1, 1, 1, al);
    else quad(tex, smp, op, a5, a6, a7, a8, a1 / iw, a2 / ih, (a1 + a3) / iw, (a2 + a4) / ih, 1, 1, 1, al); };
  // stage 5: a gradient fill (the fog's veil, a wash) is painted once into its own picture, kept with that gradient object
  // while the rectangle and transform hold, and laid in as a copy (it was a whole-screen scratch upload every frame)
  const GRC = new WeakMap();
  const gradRect = (x, y, w, h) => { const m = st.m, key = x + ',' + y + ',' + w + ',' + h + ',' + m.join(',') + ',' + view.width + 'x' + view.height, g = st.fillStyle; /* the view's size too: a picture clipped to a smaller view after a resolution step left a hard seam down the screen (owner's phone, 2026-12-20) */ let e = GRC.get(g);
    if (!e || e.key !== key) { let X0 = 1e9, Y0 = 1e9, X1 = -1e9, Y1 = -1e9; for (let i = 0; i < 4; i++) { const px = i & 1 ? x + w : x, py = i & 2 ? y + h : y, X = m[0] * px + m[2] * py + m[4], Y = m[1] * px + m[3] * py + m[5]; X0 = Math.min(X0, X); Y0 = Math.min(Y0, Y); X1 = Math.max(X1, X); Y1 = Math.max(Y1, Y); }
      X0 = Math.max(0, Math.floor(X0)); Y0 = Math.max(0, Math.floor(Y0)); X1 = Math.min(view.width, Math.ceil(X1)); Y1 = Math.min(view.height, Math.ceil(Y1)); if (X1 <= X0 || Y1 <= Y0) return;
      const c = e && e.c ? e.c : document.createElement('canvas'); c.width = X1 - X0; c.height = Y1 - Y0; const cg = c.getContext('2d'); cg.setTransform(m[0], m[1], m[2], m[3], m[4] - X0, m[5] - Y0); cg.fillStyle = g; cg.fillRect(x, y, w, h); e = { key, c, X0, Y0 }; GRC.set(g, e); }
    const m0 = st.m; st.m = [1, 0, 0, 1, 0, 0]; ctx.drawImage(e.c, e.X0, e.Y0); st.m = m0; };
  ctx.fillRect = (x, y, w, h) => { if (typeof st.fillStyle !== 'string') { if (st.fillStyle instanceof CanvasGradient && !st.shadowBlur && st.filter === 'none') return gradRect(x, y, w, h); return fallback('fillRect', [x, y, w, h]); } flushScratch(); opOK(); copyClear(); const c = rgba(st.fillStyle), op = BLEND[st.globalCompositeOperation] ? st.globalCompositeOperation : 'source-over'; quad(white, smpN, op, x, y, w, h, 0, 0, 1, 1, c[0], c[1], c[2], c[3] * st.globalAlpha); };
  ctx.clearRect = (x, y, w, h) => { flushScratch(); const m = st.m; if (x <= 0 && y <= 0 && m[0] === 1 && m[3] === 1 && !m[1] && !m[2] && !m[4] && !m[5] && w >= view.width && h >= view.height) { flush(); bindTarget(); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); return; } quad(white, smpN, 'destination-out', x, y, w, h, 0, 0, 1, 1, 1, 1, 1, 1); };
  // the 2D scratch layer for what isn't a copy or a flat fill: same transform and state, laid in at its place in the order
  const syncScratch = () => { if (scratch.width !== view.width || scratch.height !== view.height) { scratch.width = view.width; scratch.height = view.height; } const m = st.m; sx.setTransform(m[0], m[1], m[2], m[3], m[4], m[5]); for (const k in PROPS) if (sx[k] !== st[k]) sx[k] = st[k]; };
  // stage 2: the scratch layer keeps the box its drawing touched (path points through the transform, widened by line width
  // and radius), and only that box is sent to the GPU and laid in: a leash or a skid mark costs its own few pixels, not a
  // whole screen
  let bx0 = 1e9, by0 = 1e9, bx1 = -1e9, by1 = -1e9, px0 = 1e9, py0 = 1e9, px1 = -1e9, py1 = -1e9;
  const pt = (x, y, r) => { const m = st.m, X = m[0] * x + m[2] * y + m[4], Y = m[1] * x + m[3] * y + m[5], R = (r || 0) * Math.max(Math.hypot(m[0], m[1]), Math.hypot(m[2], m[3])); if (X - R < px0) px0 = X - R; if (Y - R < py0) py0 = Y - R; if (X + R > px1) px1 = X + R; if (Y + R > py1) py1 = Y + R; };
  const PTS = { moveTo: (a) => pt(a[0], a[1]), lineTo: (a) => pt(a[0], a[1]), arc: (a) => pt(a[0], a[1], a[2]), arcTo: (a) => { pt(a[0], a[1], a[4]); pt(a[2], a[3], a[4]); }, ellipse: (a) => pt(a[0], a[1], Math.max(a[2], a[3])),
    rect: (a) => { pt(a[0], a[1]); pt(a[0] + a[2], a[1] + a[3]); pt(a[0] + a[2], a[1]); pt(a[0], a[1] + a[3]); }, roundRect: (a) => PTS.rect(a), quadraticCurveTo: (a) => { pt(a[0], a[1]); pt(a[2], a[3]); }, bezierCurveTo: (a) => { pt(a[0], a[1]); pt(a[2], a[3]); pt(a[4], a[5]); } };
  const grow = (pad) => { const s = Math.max(Math.hypot(st.m[0], st.m[1]), Math.hypot(st.m[2], st.m[3])) * pad + 2; if (px0 - s < bx0) bx0 = px0 - s; if (py0 - s < by0) by0 = py0 - s; if (px1 + s > bx1) bx1 = px1 + s; if (py1 + s > by1) by1 = py1 + s; };
  function fallback(k, a) { const op = st.globalCompositeOperation, draw = /fill|stroke|Text|Rect/.test(k); if (scratchDirty && op !== scratchOp && draw) flushScratch(); syncScratch();
    if (k === 'beginPath') { px0 = py0 = 1e9; px1 = py1 = -1e9; } else if (PTS[k]) PTS[k](a);
    if (draw) { if (GDBG && FDBG.length < 40) FDBG.push(k + (typeof st.fillStyle === 'string' ? '' : ':grad') + '@' + new Error().stack.split('\n')[3].replace(/.*\/([\w.]+\.js:\d+).*/, '$1')); scratchDirty = true; scratchOp = op; sx.globalCompositeOperation = 'source-over';
      if (k === 'fillText' || k === 'strokeText') { const w = sx.measureText(a[0]).width, f = parseFloat(/(\d+(\.\d+)?)px/.exec(st.font) || [0, 16]) || 16, sv = [px0, py0, px1, py1]; px0 = py0 = 1e9; px1 = py1 = -1e9; pt(a[1] - w, a[2] - f * 1.4); pt(a[1] + w, a[2] + f * 1.4); grow(st.lineWidth + 2); [px0, py0, px1, py1] = sv; }
      else if (k === 'fillRect' || k === 'strokeRect') { const sv = [px0, py0, px1, py1]; px0 = py0 = 1e9; px1 = py1 = -1e9; PTS.rect(a); grow(st.lineWidth + st.shadowBlur * 2); [px0, py0, px1, py1] = sv; }
      else grow((k === 'stroke' ? st.lineWidth : 0) + st.shadowBlur * 2 + 1); }
    if (k === 'clip') { bx0 = by0 = -1e9; bx1 = by1 = 1e9; } return sx[k](...a); }
  const scr = { t: null, w: 0, h: 0 }; const FDBG = [], FAREA = [];
  function flushScratch() { if (!scratchDirty) return; scratchDirty = false; fallN++; const W0 = view.width, H0 = view.height, x0 = Math.max(0, Math.floor(bx0)), y0 = Math.max(0, Math.floor(by0)), x1 = Math.min(W0, Math.ceil(bx1)), y1 = Math.min(H0, Math.ceil(by1)); bx0 = by0 = 1e9; bx1 = by1 = -1e9; if (x1 <= x0 || y1 <= y0) { sx.setTransform(1, 0, 0, 1, 0, 0); sx.clearRect(0, 0, scratch.width, scratch.height); return; }
    flush(); if (!scr.t) scr.t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, scr.t); if (scr.w !== W0 || scr.h !== H0) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, W0, H0, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); scr.w = W0; scr.h = H0; }
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.pixelStorei(gl.UNPACK_SKIP_PIXELS, x0); gl.pixelStorei(gl.UNPACK_SKIP_ROWS, y0); gl.pixelStorei(gl.UNPACK_ROW_LENGTH, W0); gl.texSubImage2D(gl.TEXTURE_2D, 0, x0, y0, x1 - x0, y1 - y0, gl.RGBA, gl.UNSIGNED_BYTE, scratch);
    gl.pixelStorei(gl.UNPACK_SKIP_PIXELS, 0); gl.pixelStorei(gl.UNPACK_SKIP_ROWS, 0); gl.pixelStorei(gl.UNPACK_ROW_LENGTH, 0); sent++; sentPx += (x1 - x0) * (y1 - y0); if (GDBG && FAREA.length < 20) FAREA.push((x1 - x0) + 'x' + (y1 - y0) + ':' + FDBG.join(','));
    const m = st.m.slice(), al = st.globalAlpha; st.m = [1, 0, 0, 1, 0, 0]; st.globalAlpha = 1; const op = BLEND[scratchOp] ? scratchOp : 'source-over';
    quad(scr.t, smpN, op, x0, y0, x1 - x0, y1 - y0, x0 / W0, y0 / H0, x1 / W0, y1 / H0, 1, 1, 1, 1); flush(); st.m = m; st.globalAlpha = al; sx.setTransform(1, 0, 0, 1, 0, 0); sx.clearRect(x0, y0, x1 - x0, y1 - y0); }
  for (const k of FALL) ctx[k] = (...a) => fallback(k, a);
  for (const k of ['createLinearGradient', 'createRadialGradient', 'createConicGradient', 'createPattern', 'measureText', 'isPointInPath', 'getLineDash']) ctx[k] = (...a) => sx[k](...a);
  ctx.getImageData = (x, y, w, h) => { flushScratch(); flush(); bindTarget(); const d = new Uint8ClampedArray(w * h * 4); gl.readPixels(x, toScreen ? view.height - y - h : y, w, h, gl.RGBA, gl.UNSIGNED_BYTE, d); return new ImageData(d, w, h); };
  return {
    ctx,
    // start a frame: draw the world into the offscreen texture
    begin(cl) { if (view === view.ownerDocument?.getElementById?.('view')) BIGUP.length = 0; FDBG.length = 0; FAREA.length = 0; frame++; toScreen = false; fallN = 0; draws = 0; sent = 0; sentPx = 0; opMiss = 0; st = Object.assign({ m: [1, 0, 0, 1, 0, 0] }, PROPS); stack.length = 0; bindTarget(); const c = cl || [.051, .078, .133, 1]; gl.clearColor(c[0], c[1], c[2], c[3]); gl.clear(gl.COLOR_BUFFER_BIT);
      if ((frame & 255) === 0) for (const e of LIVE) if (frame - e.last > 600) { gl.deleteTexture(e.t); LIVE.delete(e); const s = e.src.deref(); if (s) TX.delete(s); } },
    // the world is done: everything after this goes straight to the screen (over the fused pass's output)
    worldDone() { flushScratch(); flush(); toScreen = true; return fboTex; },
    end() { flushScratch(); flush(); toScreen = false; },
    // an offscreen layer (the dark, the glows) is finished: its texture, for the fused pass
    done() { flushScratch(); flush(); return fboTex; },
    get stats() { return { fallN, draws, sent, sentPx, opMiss, tex: LIVE.size, areas: FAREA.slice(), big: BIGUP.slice(), sheets: { small: SMALL.PAGES.length + '/' + SMALL.gen + (SMALL.off ? ' off' : ''), big: BIG.PAGES.length + '/' + BIG.gen + (BIG.off ? ' off' : '') } }; },
  };
}

// Fused effects (speed pass, 2026-11-30): the frame's screen effects in one GPU pass instead of six.
// Loop: none directly; it draws the frame the loop produces. Reads the street canvas and the night light layers from
// game.js; feeds the Speed readout and Settings (Graphics engine).
//
// The classic path lays these over the street one after another, each a full-screen pass, several with blend modes that
// Windows graphics have to emulate by copying the screen first: the dusk/dawn tint (multiply), the darkness with its light
// holes, the additive glows and headlights, the color grade, the night desaturation, the sun bloom and golden hour
// (screen) and the vignette. Here the street is handed to WebGL once and one shader does the same math in the same order;
// the gradient layers are the very same cached pictures the classic path uses, uploaded once each and kept on the GPU.
const VS = `#version 300 es
in vec2 p; out vec2 uv; void main() { uv = vec2(p.x * .5 + .5, .5 - p.y * .5); gl_Position = vec4(p, 0., 1.); }`;
const FS = `#version 300 es
precision highp float;
in vec2 uv; out vec4 o;
uniform sampler2D W, LC, GC, GR, BL, GO, VG;
uniform vec4 tint; uniform float lcOn, gcOn, grOn, sat, blOn, goK, vk;
vec3 screen(vec3 d, vec3 s) { return d + s - d * s; }
void main() {
  vec3 c = texture(W, uv).rgb;
  c *= 1. - tint.a + tint.a * tint.rgb;                                   // dusk and dawn tint (multiply)
  if (lcOn > .5) { vec4 l = texture(LC, uv); c = l.rgb + c * (1. - l.a); } // the dark, with its light holes
  if (gcOn > .5) c = min(vec3(1.), c + texture(GC, uv).rgb);              // glows and headlights (added)
  if (grOn > .5) { vec4 g = texture(GR, uv); c = g.rgb + c * (1. - g.a); } // the hour's color grade
  if (sat > 0.) { float l = dot(c, vec3(.3, .59, .11)); c = mix(c, vec3(l), sat); } // night desaturation
  if (blOn > .5) c = screen(c, texture(BL, uv).rgb);                      // the sun's bloom
  if (goK > 0.) c = screen(c, texture(GO, uv).rgb * goK);                 // golden hour
  if (vk > 0.) { vec4 v = texture(VG, uv) * vk; c = v.rgb + c * (1. - v.a); } // the vignette
  o = vec4(c, 1.);
}`;
let LOST = 0; export const glLost = () => LOST;
export function installGLPost() {
  let cv = null, gl = null, prog = null, U = {}, T = {}, ok = false; const LAYER = new WeakMap();
  try {
    cv = document.createElement('canvas'); /* X66: phones drop GPU contexts (backgrounding, memory pressure). When this one is lost, ok goes false and the game falls back to the classic renderer on the next frame, for the rest of the session */ cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); ok = false; LOST++; }); gl = cv.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, premultipliedAlpha: true, preserveDrawingBuffer: /[?&]keepgl\b/.test(location.search), /* rec 145: no copy of the drawing buffer every frame (tile GPUs paid it on every frame); the classic copy-back reads the result in the same task; &keepgl keeps it for a test that reads pixels later */ powerPreference: 'high-performance' });
    if (gl) {
      const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
      prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error('link');
      gl.useProgram(prog); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); const lp = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 0, 0);
      ['W', 'LC', 'GC', 'GR', 'BL', 'GO', 'VG', 'tint', 'lcOn', 'gcOn', 'grOn', 'sat', 'blOn', 'goK', 'vk'].forEach((n) => (U[n] = gl.getUniformLocation(prog, n)));
      ['W', 'LC', 'GC', 'GR', 'BL', 'GO', 'VG'].forEach((n, i) => { gl.uniform1i(U[n], i); });
      const tex = () => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE7); /* a spare unit: making a texture must not unbind a layer in use */ gl.bindTexture(gl.TEXTURE_2D, t); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; };
      T.W = tex(); T.LC = tex(); T.GC = tex(); T.blank = tex(); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); /* the pixels as they are: no color-space conversion on the way in */ /* canvases hand over premultiplied color, the shader's math expects it */
      T.mk = tex; ok = true;
    }
  } catch (e) { ok = false; }
  const up = (unit, t, src) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); if (src) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); };
  // rec 144: the frame and the night layers change every frame but rarely change size: their storage is allocated once per
  // size (texStorage2D) and each frame only writes the pixels (texSubImage2D), instead of re-specifying the texture
  const dyn = (unit, key, src) => { const w = src.width, h = src.height; let t = T[key]; if (!t || t._w !== w || t._h !== h) { if (t) gl.deleteTexture(t); t = T[key] = T.mk(); t._w = w; t._h = h; gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); if (w && h) gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, w, h); } else { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); } if (w && h) gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, src); };
  // a cached gradient layer: uploaded the first time it's seen, then it stays on the GPU
  const layer = (unit, c) => { if (!c) { up(unit, T.blank); return; } let t = LAYER.get(c); if (!t) { t = T.mk(); LAYER.set(c, t); up(unit, t, c); } else up(unit, t); };
  return {
    get ok() { return ok; }, canvas: cv, get gl() { return gl; },
    // f: { src (the street canvas), lc, gc (night layers or null), tint [r,g,b,a] (0..1, a 0 = none), grade, bloom, gold,
    // goK, vig, vk, sat } -> the finished frame on this module's canvas, to be laid back over the street
    // f.tex: the GPU city renderer's own frame (gpu2d.js), already on the GPU, read in place of uploading f.src
    run(f) { if (!ok) return null; const W0 = f.src.width, H0 = f.src.height; if (cv.width !== W0 || cv.height !== H0) { cv.width = W0; cv.height = H0; } gl.useProgram(prog); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.disable(gl.BLEND); gl.viewport(0, 0, W0, H0);
      if (f.tex) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, f.tex); } else dyn(0, 'W', f.src); if (f.lcTex) { gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, f.lcTex); } else if (f.lc) dyn(1, 'LC', f.lc); else up(1, T.blank); if (f.gcTex) { gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, f.gcTex); } else if (f.gc) dyn(2, 'GC', f.gc); else up(2, T.blank);
      layer(3, f.grade); layer(4, f.bloom); layer(5, f.gold); layer(6, f.vig);
      gl.uniform4fv(U.tint, f.tint || [1, 1, 1, 0]); gl.uniform1f(U.lcOn, f.lc || f.lcTex ? 1 : 0); gl.uniform1f(U.gcOn, f.gc || f.gcTex ? 1 : 0); gl.uniform1f(U.grOn, f.grade ? 1 : 0); gl.uniform1f(U.sat, f.sat || 0); gl.uniform1f(U.blOn, f.bloom ? 1 : 0); gl.uniform1f(U.goK, f.gold ? f.goK : 0); gl.uniform1f(U.vk, f.vig ? f.vk : 0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); return cv; }
  };
}

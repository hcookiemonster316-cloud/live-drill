// A QR code maker written from scratch for the join screen (made from scratch: no third-party scripts). It covers what
// the join link needs: byte mode, error correction level M, versions 1 to 10 (up to 213 bytes), all eight masks
// scored by the standard's penalty rules. Same small surface the page used before: qrcode(0, 'M').addData(text);
// .make(); .createSvgTag({ cellSize, margin, scalable }).
(function () {
  // GF(256) with the QR polynomial x^8 + x^4 + x^3 + x^2 + 1
  const EXP = new Uint8Array(512), LOG = new Uint8Array(256);
  for (let i = 0, x = 1; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 256) x ^= 0x11d; }
  for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
  const mul = (a, b) => (a && b ? EXP[LOG[a] + LOG[b]] : 0);
  function rsGen(n) { let g = [1]; for (let i = 0; i < n; i++) { const r = new Array(g.length + 1).fill(0); for (let j = 0; j < g.length; j++) { r[j] ^= g[j]; r[j + 1] ^= mul(g[j], EXP[i]); } g = r; } return g; }
  function rsEc(data, n) { const g = rsGen(n), r = data.concat(new Array(n).fill(0)); for (let i = 0; i < data.length; i++) { const c = r[i]; if (c) for (let j = 0; j < g.length; j++) r[i + j] ^= mul(g[j], c); } return r.slice(data.length); }
  // level M: [EC codewords per block, blocks in group 1, data codewords each, blocks in group 2, data codewords each]
  const BLK = [null, [10, 1, 16], [16, 1, 28], [26, 1, 44], [18, 2, 32], [24, 2, 43], [16, 4, 27], [18, 4, 31], [22, 2, 38, 2, 39], [22, 3, 36, 2, 37], [26, 4, 43, 1, 44]];
  const ALIGN = [null, [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]];
  const dataCw = (v) => { const b = BLK[v]; return b[1] * b[2] + (b[3] || 0) * (b[4] || 0); };
  const bch = (val, poly, bits) => { const deg = (p) => 31 - Math.clz32(p); let r = val << (deg(poly)); while (deg(r) >= deg(poly)) r ^= poly << (deg(r) - deg(poly)); return (val << bits) | r; };
  const MASKS = [(r, c) => (r + c) % 2 === 0, (r) => r % 2 === 0, (r, c) => c % 3 === 0, (r, c) => (r + c) % 3 === 0, (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0,
    (r, c) => ((r * c) % 2) + ((r * c) % 3) === 0, (r, c) => (((r * c) % 2) + ((r * c) % 3)) % 2 === 0, (r, c) => (((r + c) % 2) + ((r * c) % 3)) % 2 === 0];
  function encode(bytes) {
    let v = 1; while (v <= 10 && 4 + (v < 10 ? 8 : 16) + bytes.length * 8 > dataCw(v) * 8) v++; if (v > 10) throw new Error('too long for this QR maker');
    const bits = []; const put = (x, n) => { for (let i = n - 1; i >= 0; i--) bits.push((x >>> i) & 1); };
    put(4, 4); put(bytes.length, v < 10 ? 8 : 16); bytes.forEach((b) => put(b, 8));
    const cap = dataCw(v) * 8; put(0, Math.min(4, cap - bits.length)); while (bits.length % 8) bits.push(0);
    const cw = []; for (let i = 0; i < bits.length; i += 8) cw.push(bits.slice(i, i + 8).reduce((a, b) => (a << 1) | b, 0));
    for (let p = 0; cw.length < dataCw(v); p++) cw.push(p % 2 ? 0x11 : 0xec);
    // split into blocks, add error correction, interleave
    const b = BLK[v], blocks = []; let k = 0; for (let g = 0; g < 2; g++) { const nb = b[1 + g * 2] || 0, nd = b[2 + g * 2] || 0; for (let i = 0; i < nb; i++) { const d = cw.slice(k, k + nd); k += nd; blocks.push([d, rsEc(d, b[0])]); } }
    const out = [], maxD = Math.max(...blocks.map((x) => x[0].length)); for (let i = 0; i < maxD; i++) blocks.forEach((x) => { if (i < x[0].length) out.push(x[0][i]); }); for (let i = 0; i < b[0]; i++) blocks.forEach((x) => out.push(x[1][i]));
    return { v, out };
  }
  function build(v, out, mask) {
    const n = v * 4 + 17, m = [], fn = []; for (let i = 0; i < n; i++) { m.push(new Array(n).fill(0)); fn.push(new Array(n).fill(false)); }
    const set = (r, c, on) => { m[r][c] = on ? 1 : 0; fn[r][c] = true; };
    const finder = (r0, c0) => { for (let r = -1; r <= 7; r++) for (let c = -1; c <= 7; c++) { const rr = r0 + r, cc = c0 + c; if (rr < 0 || cc < 0 || rr >= n || cc >= n) continue; const on = r >= 0 && r <= 6 && c >= 0 && c <= 6 && (r === 0 || r === 6 || c === 0 || c === 6 || (r >= 2 && r <= 4 && c >= 2 && c <= 4)); set(rr, cc, on); } };
    finder(0, 0); finder(0, n - 7); finder(n - 7, 0);
    for (let i = 8; i < n - 8; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
    const al = ALIGN[v], la = al.length - 1; al.forEach((r, i) => al.forEach((c, j) => { if ((i === 0 && j === 0) || (i === 0 && j === la) || (i === la && j === 0)) return; /* the three finder corners */ for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) set(r + y, c + x, Math.max(Math.abs(x), Math.abs(y)) !== 1); }));
    // format bits (level M = 00) and, from version 7, version bits
    const fmt = bch(mask, 0x537, 10) ^ 0x5412;
    const fb = (i) => (fmt >> i) & 1; // (row, col)
    for (let i = 0; i <= 5; i++) set(i, 8, fb(i)); set(7, 8, fb(6)); set(8, 8, fb(7)); set(8, 7, fb(8)); for (let i = 9; i < 15; i++) set(8, 14 - i, fb(i));
    for (let i = 0; i < 8; i++) set(8, n - 1 - i, fb(i)); for (let i = 8; i < 15; i++) set(n - 15 + i, 8, fb(i));
    set(n - 8, 8, 1); // the dark module
    if (v >= 7) { const vb = bch(v, 0x1f25, 12); for (let i = 0; i < 18; i++) { const on = (vb >> i) & 1, a = Math.floor(i / 3), c = (i % 3) + n - 11; set(a, c, on); set(c, a, on); } }
    // data, in two-column zigzags from the bottom right, skipping the timing column
    let bit = 0; const total = out.length * 8, get = () => (bit < total ? (out[bit >> 3] >> (7 - (bit++ & 7))) & 1 : 0);
    for (let col = n - 1, up = true; col > 0; col -= 2, up = !up) { if (col === 6) col--; for (let i = 0; i < n; i++) { const r = up ? n - 1 - i : i; for (let c = col; c >= col - 1; c--) { if (fn[r][c]) continue; let d = get(); if (MASKS[mask](r, c)) d ^= 1; m[r][c] = d; } } }
    return m;
  }
  function penalty(m) { const n = m.length; let p = 0;
    for (let pass = 0; pass < 2; pass++) for (let i = 0; i < n; i++) { let run = 1; for (let j = 1; j <= n; j++) { const a = pass ? m[j - 1] && m[j - 1][i] : m[i][j - 1], b = j < n ? (pass ? m[j][i] : m[i][j]) : -1; if (b === a) run++; else { if (run >= 5) p += run - 2; run = 1; } } }
    for (let r = 0; r < n - 1; r++) for (let c = 0; c < n - 1; c++) { const s = m[r][c] + m[r][c + 1] + m[r + 1][c] + m[r + 1][c + 1]; if (s === 0 || s === 4) p += 3; }
    const pat = [1, 0, 1, 1, 1, 0, 1]; for (let r = 0; r < n; r++) for (let c = 0; c + 6 < n; c++) for (let pass = 0; pass < 2; pass++) { let ok = true; for (let k = 0; k < 7 && ok; k++) ok = (pass ? m[c + k][r] : m[r][c + k]) === pat[k]; if (!ok) continue; const at = (k) => (pass ? (m[k] || [])[r] : m[r][k]); const lw = [1, 2, 3, 4].every((k) => !at(c - k)), rw = [1, 2, 3, 4].every((k) => !at(c + 6 + k)); if (lw || rw) p += 40; }
    let dark = 0; m.forEach((row) => row.forEach((x) => { dark += x; })); p += Math.floor(Math.abs(dark * 100 / (n * n) - 50) / 5) * 10; return p; }
  window.qrcode = function () { let text = '', mat = null;
    return { addData: (t) => { text += t; }, make: () => { const bytes = [...new TextEncoder().encode(text)], { v, out } = encode(bytes); let best = null, bp = Infinity; for (let k = 0; k < 8; k++) { const mm = build(v, out, k), p = penalty(mm); if (p < bp) { bp = p; best = mm; } } mat = best; },
      getModuleCount: () => mat.length, isDark: (r, c) => !!mat[r][c],
      createSvgTag: (o) => { o = o || {}; const cs = o.cellSize || 2, mg = o.margin == null ? cs * 4 : o.margin, n = mat.length, size = n * cs + mg * 2; let d = '';
        for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (mat[r][c]) d += 'M' + (mg + c * cs) + ',' + (mg + r * cs) + 'h' + cs + 'v' + cs + 'h-' + cs + 'z';
        return '<svg xmlns="http://www.w3.org/2000/svg"' + (o.scalable ? '' : ' width="' + size + 'px" height="' + size + 'px"') + ' viewBox="0 0 ' + size + ' ' + size + '" preserveAspectRatio="xMinYMin meet"><rect width="100%" height="100%" fill="#ffffff"/><path d="' + d + '" fill="#000000"/></svg>'; } }; };
})();

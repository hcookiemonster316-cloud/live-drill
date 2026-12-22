// Renders the investigation stings (academy/scoredata.js STINGS) offline with the game's own synth, the same notes and
// voices music.sting plays, and prints their levels (ffmpeg volumedetect) so a new sting can be checked against the
// score's (about -26 dB mean, peaks under -4 dB). Writes WAVs to the temp folder for listening; nothing in the repo.
// Needs the local server: PORT=8765 by default. Usage: node tools/render-sting.js [id ...]
const { chromium } = require('playwright'); const fs = require('fs'); const { spawnSync } = require('child_process');
const PORT = process.env.PORT || 8765, OUT = require('os').tmpdir() + '/';
(async () => {
  const b = await chromium.launch(); const a = await b.newPage(); const errs = []; a.on('pageerror', (e) => errs.push(e.message));
  await a.goto('http://localhost:' + PORT + '/academy/index.html?norun'); await a.setContent('<html><body>render</body></html>');
  await a.addScriptTag({ type: 'module', content: "import { createMusic } from 'http://localhost:" + PORT + "/academy/music.js'; import { STINGS } from 'http://localhost:" + PORT + "/academy/scoredata.js'; window.R = { createMusic, STINGS };" });
  await a.waitForFunction(() => window.R);
  const ids = process.argv.slice(2).length ? process.argv.slice(2) : await a.evaluate(() => Object.keys(window.R.STINGS));
  for (const id of ids) {
    const b64 = await a.evaluate(async (id) => { const C = window.R.STINGS[id], sr = 32000, end = Math.max(...C.notes.concat(C.bell || []).map((n) => n[1] + n[2])) + 2.5, oc = new OfflineAudioContext(2, Math.ceil(sr * end), sr);
      const ev = []; C.notes.forEach(([m, t, d]) => C.voices.forEach((k, i) => ev.push({ k, m, t, d: k === 'strings' ? d * 1.3 : d, v: C.v * (i ? .6 : 1), p: i === 1 ? -.2 : i === 2 ? .2 : 0 }))); (C.bell || []).forEach(([m, t, d]) => ev.push({ k: 'bell', m, t, d, v: C.v * .5, p: .15 }));
      const mu = window.R.createMusic(() => oc); mu.cue(ev, 0); const buf = await oc.startRendering(); const L = buf.getChannelData(0), Rr = buf.getChannelData(1), n = L.length, out = new Int16Array(n * 2);
      for (let i = 0; i < n; i++) { out[i * 2] = Math.max(-1, Math.min(1, L[i])) * 32767; out[i * 2 + 1] = Math.max(-1, Math.min(1, Rr[i])) * 32767; }
      const u8 = new Uint8Array(out.buffer); let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); }, id);
    const raw = OUT + 'sting_' + id + '.raw', wav = OUT + 'sting_' + id + '.wav'; fs.writeFileSync(raw, Buffer.from(b64, 'base64'));
    spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 's16le', '-ar', '32000', '-ac', '2', '-i', raw, wav]); fs.unlinkSync(raw);
    const v = spawnSync('ffmpeg', ['-hide_banner', '-i', wav, '-af', 'volumedetect', '-f', 'null', '-']).stderr.toString(), g = (k) => (v.match(new RegExp(k + ': (-?[\\d.]+) dB')) || [])[1];
    console.log(id, 'mean', g('mean_volume'), 'dB, peak', g('max_volume'), 'dB ->', wav);
  }
  console.log(errs.length ? errs.slice(0, 5) : 'no errors'); await b.close();
})();

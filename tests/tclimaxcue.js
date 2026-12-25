// The turning point's music (STORYARCS.md section 6): a full arrangement, not a sting. The win plays the Port Meridian
// hook in full on the brass and lands on the tonic (a D major chord with the brass on D); the loss plays the same hook
// turned minor and settles on a low open fifth (D and A, no third above them). Both are rendered to music/ in Opus and
// MP3, and score.js plays them for the 'climax' and 'climaxLost' stings. Runs without a browser.
const url = require('url'), path = require('path'), fs = require('fs');
(async () => { const errs = [], M = await import(url.pathToFileURL(path.resolve(__dirname, '../academy/scoredata.js')).href);
  const HOOK = [69, 74, 72, 74, 72, 69, 67, 69, 64, 62];
  for (const k of ['climax', 'climaxLost']) { const C = M.CLIMAX_CUES[k]; if (!C) { errs.push('no cue for ' + k); continue; }
    ['opus', 'mp3'].forEach((x) => { const f = path.join(__dirname, '../academy/music/' + C.file + '.' + x); if (!fs.existsSync(f) || fs.statSync(f).size < 20000) errs.push(C.file + '.' + x + ' is not rendered'); });
    const E = M.climaxScore(k), notes = E.filter((e) => e.d), kinds = new Set(notes.map((e) => e.k)); if (kinds.size < 4) errs.push(k + ': only ' + kinds.size + ' instruments: not an arrangement');
    if (E.some((e) => e.t + (e.d || 0) > C.len + .01)) errs.push(k + ': a note runs past the cue\'s ' + C.len + ' s'); const end = Math.max(...notes.map((e) => e.t)), last = notes.filter((e) => e.t >= end - 2.2 && e.t + e.d >= C.len - .6).map((e) => e.m % 12);
    if (k === 'climax') { const brass = notes.filter((e) => e.k === 'brass').sort((a, b) => a.t - b.t).map((e) => e.m); if (brass.slice(0, HOOK.length).join() !== HOOK.join()) errs.push('the win does not play the hook in full on the brass: ' + brass.slice(0, 10));
      if (last.indexOf(2) < 0 || last.indexOf(6) < 0 || last.indexOf(5) >= 0) errs.push('the win does not land on D major: ' + last); }
    else { const low = notes.filter((e) => e.t + e.d >= C.len - .3 && e.m < 52).map((e) => e.m % 12); if (low.indexOf(2) < 0 || low.indexOf(9) < 0) errs.push('the loss does not settle on a low open fifth: ' + low); if (last.some((m) => m === 5 || m === 6)) errs.push('the loss has a third over its fifth: ' + last); }
    console.log(k, notes.length + ' notes', [...kinds].join(' ')); }
  { const B = M.STINGS.shiftBell; if (!B || B.notes.length !== 6 || B.voices[0] !== 'bell') errs.push('the Meridian Star\'s bell is not six strokes on a bell'); }
  const sc = fs.readFileSync(path.join(__dirname, '../academy/score.js'), 'utf8'); if (!/CLIMAX_CUES\[kind\]/.test(sc) || !/isOn: \(\) => on/.test(sc)) errs.push('score.js does not play the cue (or says it is never on)');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0); })();

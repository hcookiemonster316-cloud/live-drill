// covers academy/home.js, academy/cartalk.js (satisfaction 256): a partner's life off duty comes in the car at trust
// 60+: the call home first, the drawing on the dash two or more shifts later, never both in one shift, never under 60;
// every beat has an opening line, a line of yours to answer and a way back after a call cuts in; each partner's
// drawing paints. Runs without a browser.
const url = require('url'), path = require('path');
(async () => { const errs = [], M = await import(url.pathToFileURL(path.resolve(__dirname, '../academy/home.js')).href);
  for (const k of ['walsh', 'park', 'castillo']) { const L = M.HOMES[k]; if (!L || L.length !== 2) { errs.push(k + ': two beats'); continue; }
    L.forEach((st) => { if (!st.hook || !st.back || !st.lines.some((l) => /^> /.test(l))) errs.push(st.key + ': hook, back and a line of yours'); if (/!/.test(st.lines.join(' ') + st.hook)) errs.push(st.key + ': exclamation'); });
    const S = { pmem: { [k]: { t: 50 } }, ctHeard: {} }; if (M.homeStory(S, k, 5)) errs.push(k + ': a beat under trust 60');
    S.pmem[k].t = 70; let h = M.homeStory(S, k, 5); if (!h || !/call$/.test(h.key)) errs.push(k + ': the call home is not first ' + (h && h.key)); else S.ctHeard[h.key] = 5;
    if (M.homeStory(S, k, 5) || M.homeStory(S, k, 6)) errs.push(k + ': the drawing came too soon');
    h = M.homeStory(S, k, 7); if (!h || !/draw$/.test(h.key) || !h.s.draw) errs.push(k + ': no drawing two shifts later'); else S.ctHeard[h.key] = 7;
    if (M.homeStory(S, k, 20)) errs.push(k + ': a beat after both were heard'); }
  // cartalk reads it
  const fs = require('fs'), ct = fs.readFileSync(path.resolve(__dirname, '../academy/cartalk.js'), 'utf8'); if (!/homeStory\(/.test(ct) || !/ctHome/.test(ct)) errs.push('cartalk.js does not ask home.js or pay it');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0); })();

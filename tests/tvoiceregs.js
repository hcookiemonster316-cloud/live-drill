// dialogue plan items 40, 41: the regulars' own words (talkvoice.js, talkmore.js) keep their voice: no sentence over 32
// words, and no catchphrase (the same opening three words) on more than a fifth of a regular's lines, so a tic stays
// a tic and not every line. Runs without a browser
(async () => { const { TALK } = await import('../academy/talkvoice.js'); const bad = []; let n = 0;
  const flat = (o) => (Array.isArray(o) ? o.flatMap(flat) : o && typeof o === 'object' ? Object.values(o).flatMap(flat) : typeof o === 'string' ? [o] : []);
  for (const id of Object.keys(TALK)) { const L = flat(TALK[id]).filter((t) => /\s/.test(t)); n += L.length; const open = {};
    L.forEach((t) => { for (const s of t.replace(/^\([^)]*\)\s*/, '').split(/(?<=[.?!])\s+/)) { const w = s.split(/\s+/).filter(Boolean).length; if (w > 32) bad.push(id + ': sentence of ' + w + ' words: "' + s.slice(0, 60) + '..."'); }
      const k = t.toLowerCase().replace(/[^a-z' ]/g, '').split(/\s+/).slice(0, 3).join(' '); if (k.split(' ').length === 3) open[k] = (open[k] || 0) + 1; });
    const top = Object.entries(open).sort((a, b) => b[1] - a[1])[0]; if (top && L.length >= 20 && top[1] > L.length / 5) bad.push(id + ': "' + top[0] + '..." opens ' + top[1] + ' of ' + L.length + ' lines'); }
  console.log(Object.keys(TALK).length + ' regulars, ' + n + ' lines'); bad.slice(0, 20).forEach((x) => console.log(' - ' + x));
  console.log(bad.length ? 'ERRORS ' + bad.length : 'no errors'); process.exit(bad.length ? 1 : 0); })();

// the city picture (the "100 ways to make the city map picture better" doc, items 1-20, 86, 94, 96, 97): every district
// shows its name; the one you're in says "you"; locked districts have no color and a lock, open ones are filled; the
// next to open says "next"; no label leaves the frame, crosses another district's tile or sits on another label; the
// picture describes itself for screen readers. Checked for every number of open districts and every current one.
// Node only, no browser.
(async () => { const errs = [];
  const { cityMini, cmGeom } = await import('../academy/fullmap.js'), { DISTRICTS } = await import('../academy/data.js');
  const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const inD = (px, py, t) => Math.abs(px - t.x) / t.hw + Math.abs(py - t.y) / t.hh < 1;
  let n = 0;
  for (let open = 1; open <= 5; open++) for (let cur = 0; cur < open; cur++) { n++;
    const ds = DISTRICTS.map((x, i) => ({ name: x.name, color: x.color, unit: x.unit, open: i < open, pct: i < open ? 40 : null, sec: i < open ? 3 : 0, done: i < open - 1, next: i === open }));
    const svg = cityMini(ds, cur, esc), g = cmGeom(ds, cur), tag = open + ' open, in ' + DISTRICTS[cur].name;
    ['Central', 'Eastside', 'Riverside', 'Industrial', 'Justice Row'].forEach((nm) => { if (!svg.includes('>' + nm + '<')) errs.push(tag + ': no name ' + nm); });
    if ((svg.match(/>you</g) || []).length !== 1) errs.push(tag + ': "you" is not shown exactly once');
    if (open < 5 && !svg.includes('>next<')) errs.push(tag + ': the next district is not marked');
    if (!/aria-label="Port Meridian\. You are in /.test(svg)) errs.push(tag + ': no description for screen readers');
    if ((svg.match(/stroke-dasharray="3 2\.5"/g) || []).length !== 5 - open) errs.push(tag + ': locked districts are not drawn as outlines');
    const own = {}; let ti = -1; g.boxes.forEach((b) => { const nmI = ['Central', 'Eastside', 'Riverside', 'Industrial', 'Justice Row'].indexOf(b.t); if (nmI >= 0) ti = nmI; own[g.boxes.indexOf(b)] = ['you', 'next'].includes(b.t) ? ti : nmI; });
    g.boxes.forEach((b, k) => { if (b.x < 0 || b.y < 0 || b.x + b.w > g.W || b.y + b.h > g.H) errs.push(tag + ': "' + b.t + '" leaves the frame');
      const pts = [[b.x, b.y], [b.x + b.w, b.y], [b.x, b.y + b.h], [b.x + b.w, b.y + b.h], [b.x + b.w / 2, b.y + b.h / 2]];
      g.tiles.forEach((t, i) => { if (i === own[k]) return; if (pts.some(([px, py]) => inD(px, py, t))) errs.push(tag + ': "' + b.t + '" sits on ' + DISTRICTS[i].name); });
      g.boxes.forEach((c, j) => { if (j <= k) return; if (b.x < c.x + c.w && c.x < b.x + b.w && b.y < c.y + c.h && c.y < b.y + b.h) errs.push(tag + ': "' + b.t + '" overlaps "' + c.t + '"'); }); }); }
  console.log(JSON.stringify({ pictures: n, problems: errs.length }));
  console.log(errs.length ? 'ERRORS ' + [...new Set(errs)].slice(0, 8).join(' | ') : 'no errors'); process.exit(errs.length ? 1 : 0); })();

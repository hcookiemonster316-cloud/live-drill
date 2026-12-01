// the inner voice is introspective (owner's call, 2026-12-01): the cadet's own thoughts, opinions and feelings about
// this call, never instructions. Every kind of call has its own thoughts on the way in, after a good call and after a
// rough one, at least five of each; the general thoughts have five per voice; every call in the game finds its group;
// no thought is used twice; and none reads like a checklist. Runs without a browser.
(async () => { const errs = []; const { THINKC, thinkGroup } = await import('../academy/thinkcall.js'), { THINK, LINES } = await import('../academy/cadet.js');
  const seen = new Map(), all = []; const add = (l, where) => { all.push([l, where]); if (seen.has(l)) errs.push('"' + l + '" used in both ' + seen.get(l) + ' and ' + where); seen.set(l, where); };
  for (const g of THINKC) for (const s of ['in', 'good', 'rough']) { if (!g[s] || g[s].length < 5) errs.push(g.k + ' has fewer than 5 ' + s + ' thoughts'); (g[s] || []).forEach((l) => add(l, g.k + '.' + s)); }
  for (const k in THINK) for (const v of ['plain', 'warm', 'wry', 'book', 'bold']) { const L = THINK[k][v] || []; if (L.length < 5) errs.push(k + ' ' + v + ' has fewer than 5 thoughts'); L.forEach((l) => add(l, k + '.' + v)); }
  for (const k of ['accept', 'good', 'rough']) for (const v of ['plain', 'warm', 'wry', 'book', 'bold']) if ((LINES[k][v] || []).length < 5) errs.push('bubble ' + k + ' ' + v + ' has fewer than 5');
  for (const k in LINES.close) if (LINES.close[k].length < 5) errs.push('case close ' + k + ' has fewer than 5');
  // a checklist is not a thought: no bare orders to yourself in the call thoughts
  for (const [l, w] of all) if (/^(identify|document|create distance|lower your|match the|short sentences|hazard first|scene safety|watch first|policy is clear\.$)/i.test(l)) errs.push(w + ' reads like a checklist: "' + l + '"');
  const { CALLS } = await import('../academy/vodata.js'), { CALLS_CH5 } = await import('../academy/ch5data.js'), { WX_CALLS } = await import('../academy/epicdata.js');
  const calls = []; const walk = (x) => { if (Array.isArray(x)) { if (typeof x[0] === 'string' && typeof x[1] === 'number') calls.push({ title: x[0], text: x[3] }); else x.forEach(walk); } else if (x && typeof x === 'object') Object.values(x).forEach(walk); };
  walk(CALLS); walk(CALLS_CH5); walk(WX_CALLS); let hit = 0; const miss = []; for (const c of calls) { if (thinkGroup(c)) hit++; else miss.push(c.title); }
  if (miss.length > 4) errs.push('calls with no thoughts of their own: ' + miss.join(', '));
  if (thinkGroup({ title: 'Death notification' }).k !== 'death') errs.push('a death notification must get its own thoughts');
  if (thinkGroup({ title: 'Run a tag: possible stolen' }).k === 'theft') errs.push('running a tag is radio work, not a theft');
  console.log(THINKC.length + ' kinds of call, ' + hit + ' of ' + calls.length + ' calls have their own thoughts, ' + seen.size + ' thoughts');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0); })();

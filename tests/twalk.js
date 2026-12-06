// dialogue plan item 97: a walk over every scripted conversation held as data. Fails on a dead end (a choice with no
// options, an option that neither replies nor does anything), a broken line (no speaker or no text), and a line gated
// on a flag that no choice anywhere ever sets (it could never be shown)
(async () => { const MODS = ['friends', 'friends2', 'friends3', 'dilemmas', 'sidequests', 'closeouts', 'callx', 'talkreply'];
  const sets = new Set(), gates = [], bad = []; let lines = 0, choices = 0;
  const visit = (mod, v, path, seen) => { if (!v || typeof v !== 'object' || seen.has(v)) return; seen.add(v);
    if (Array.isArray(v)) {
      if (v[0] === 'choice') { choices++; const o = v[1]; if (!Array.isArray(o) || !o.length) bad.push(mod + ':' + path.join('.') + ' choice with no options'); else o.forEach((x, i) => { if (!x || typeof x !== 'object') return; if (x.set) String(x.set).split(/[ ,]/).forEach((f) => sets.add(f)); if (!x.reply && !x.fx && !x.set && !x.next && !x.bye && !x.accept && x.t != null && !x.go && !x.k) bad.push(mod + ':' + path.join('.') + '.' + i + ' option does nothing: ' + x.t); }); }
      else if (typeof v[0] === 'string' && typeof v[1] === 'string' && v.length <= 3 && !/^(fx|q|wait|choice)$/.test(v[0]) && path.length > 1) { lines++; if (!v[1].trim()) bad.push(mod + ':' + path.join('.') + ' empty line'); const c = v[2]; if (c && typeof c === 'object') { if (c.if) gates.push([mod + ':' + path.join('.'), c.if]); } }
      v.forEach((x, i) => visit(mod, x, path.concat(i), seen)); return; }
    if (v.set && typeof v.set === 'string') v.set.split(/[ ,]/).forEach((f) => sets.add(f));
    for (const k of Object.keys(v)) visit(mod, v[k], path.concat(k), seen); };
  for (const m of MODS) { let M; try { M = await import('../academy/' + m + '.js'); } catch (e) { bad.push(m + ' could not load: ' + e.message); continue; } visit(m, M, [], new Set()); }
  // flags can also be set by code (S.flags[x] = ...) anywhere in the game
  const fs = require('fs'), src = fs.readdirSync(__dirname + '/../academy').filter((f) => f.endsWith('.js')).map((f) => fs.readFileSync(__dirname + '/../academy/' + f, 'utf8')).join('\n');
  const never = gates.filter(([, f]) => !sets.has(f) && src.indexOf("'" + f + "'") === src.lastIndexOf("'" + f + "'"));
  never.forEach(([w, f]) => bad.push(w + ' gated on "' + f + '", which nothing sets'));
  console.log(lines + ' lines, ' + choices + ' choices, ' + gates.length + ' gated lines, ' + sets.size + ' flags set'); bad.slice(0, 25).forEach((x) => console.log(' - ' + x));
  console.log(bad.length ? 'ERRORS ' + bad.length : 'no errors'); process.exit(bad.length ? 1 : 0); })();

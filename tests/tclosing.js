// closing statements (closings.js): no hearts; the person you helped says how they feel about you and how it came out.
// Every case that closes has one, positive, neutral and negative, several of each, plain English, from someone in the
// case, keyed to choices that really exist in it; every kind of call has its own set too
(async () => {
  const B = require('path').resolve(__dirname, '../academy') + '/', errs = [];
  const M = await import(B + 'closings.js'), { CLOSING, CALLCLOSE, feelOf, closingFor, callClosing } = M;
  const st = await import(B + 'story.js'), sq = await import(B + 'sidequests.js'), a2 = await import(B + 'act2.js'), un = await import(B + 'units.js'), sg = await import(B + 'sagas.js'), tl = await import(B + 'tales.js'), w = await import(B + 'ways.js'), cx = await import(B + 'callx.js');
  const all = [].concat(st.SIDE || [], sq.SIDE2 || [], a2.ACT2 || [], un.UNIT_QUESTS || [], sg.SAGAS || [], tl.TALES || [], w.SIGNATURE || []);
  const sets = (x, out) => { if (!x) return out; if (Array.isArray(x)) { if (x[0] === 'choice' && Array.isArray(x[1])) x[1].forEach((o) => { if (o && o.set) out.add(o.set); }); x.forEach((y) => sets(y, out)); } else if (typeof x === 'object') Object.values(x).forEach((y) => sets(y, out)); return out; };
  const seen = new Map(); let lines = 0;
  const english = /[^ -~’—éóáí]|(mijo|mija|ay|tia|tía|señor|gracias|por favor|dios|hola|abuela)\b/i;
  const ids = new Set();
  for (const q of all) { if (!q || !q.id || ids.has(q.id)) continue; ids.add(q.id); const e = CLOSING[q.id]; if (!e) { errs.push(q.id + ': no closing statement'); continue; }
    const F = sets(q.steps, new Set()); if (q.sig) ['talk', 'look', 'book'].forEach((k) => F.add('sg' + 'ABCDE'['sigCentral sigEast sigRiver sigInd sigJustice'.split(' ').indexOf(q.id)] + '_' + k));
    const ppl = new Set([q.giver].concat(q.steps.map((s) => s.who)).filter(Boolean)); if (e.w && !ppl.has(e.w)) errs.push(q.id + ': ' + e.w + ' is not in this case');
    ['P', 'U', 'N'].forEach((k) => (e[k] || '').split(' ').filter(Boolean).forEach((f) => { if (!F.has(f.replace(/^!/, ''))) errs.push(q.id + '.' + k + ': no choice sets ' + f); }));
    for (const feel of ['pos', 'neu', 'neg']) { const L = e[feel] || []; if (L.filter((v) => !/^[!\w&.:-]+\|/.test(v)).length < 2 || L.length < 3) errs.push(q.id + '.' + feel + ': needs 3 lines, 2 of them plain');
      L.forEach((v) => { lines++; const cm = /^([!\w&.:-]+)\|/.exec(v), i = cm ? cm[0].length - 1 : -1, t = v.slice(i + 1); if (i > 0) cm[1].split('&').forEach((f) => { if (!F.has(f.replace(/^!/, ''))) errs.push(q.id + ': line needs ' + f + ', which nothing sets'); });
        if (english.test(t)) errs.push(q.id + ': not plain English: ' + t); if (t.length > 120) errs.push(q.id + ': too long: ' + t); if (seen.has(t)) errs.push('said twice: ' + t + ' (' + seen.get(t) + ', ' + q.id + ')'); seen.set(t, q.id); }); }
    // a feeling always gives a line, and a flagged line never shows without its flag
    for (const way of ['talk', 'look', 'book', undefined]) { const c = closingFor(q.id, {}, way); if (!c || !c.line) errs.push(q.id + ': no line with nothing set (' + way + ')'); else if ((e[c.feel] || []).some((v) => v.indexOf('|') > 0 && v.slice(v.indexOf('|') + 1) === c.line)) errs.push(q.id + ': flagged line shown without its flag'); }
  }
  Object.keys(CLOSING).forEach((id) => { if (!ids.has(id)) errs.push(id + ': closing for a case that does not exist'); });
  // the feeling follows what you did
  const T = { P: 'a', U: 'b', N: 'c' }; const chk = (F, way, want) => { const got = feelOf(T, F, way); if (got !== want) errs.push('feelOf ' + JSON.stringify(F) + ' ' + way + ' -> ' + got + ', wanted ' + want); };
  chk({ a: 1 }, 'book', 'pos'); chk({ c: 1 }, 'talk', 'neg'); chk({ a: 1, c: 1 }, 'talk', 'neu'); chk({ b: 1 }, 'talk', 'neu'); chk({}, 'talk', 'pos'); chk({}, 'book', 'neu'); if (feelOf({ N: '!x' }, {}, 'talk') !== 'neg' || feelOf({ N: '!x' }, { x: 1 }, 'talk') !== 'pos') errs.push('a never-made choice should count');
  // calls: every kind of call, every feeling
  Object.keys(cx.CALLX).forEach((k) => { if (!CALLCLOSE[k]) errs.push('call kind ' + k + ': no closing'); else ['pos', 'neu', 'neg'].forEach((f) => { const L = CALLCLOSE[k][f] || []; if (L.length < 3 || L.filter((v) => v[0] !== '/').length < 2) errs.push(k + '.' + f + ': needs 3 lines, 2 plain'); L.forEach((v) => { const t = v.replace(/^\/[^/]*\//, ''); lines++; if (english.test(t)) errs.push(k + ': not plain English: ' + t); if (seen.has(t)) errs.push('said twice: ' + t); seen.set(t, k); }); if (!callClosing(k, 'nothing in particular', f)) errs.push(k + '.' + f + ': no plain line'); }); });
  if (CALLCLOSE.animal && !/wag/.test(callClosing('animal', 'Loose dog in traffic', 'pos'))) errs.push('a /dog/ line should win on a dog call');
  console.log(ids.size + ' cases, ' + lines + ' closing lines');
  console.log(errs.length ? errs.slice(0, 15) : 'no errors'); if (errs.length) process.exitCode = 1;
})();

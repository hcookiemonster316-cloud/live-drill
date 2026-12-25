// Any district order, in the chapters' own words (owner's call, 2026-12-25: "players can pick which district to start in
// and which one to move to"; STORYARCS.md section 12). Without a browser. Every main-story chapter but the last (which
// waits for all the others) can come first, so no line in it may treat another chapter's discovery as already known
// unless it reads the save: a line naming something another chapter turns up (Vic, Lock-It, slip nine...) must be gated
// on that chapter being done ({ if: 'chd1' }, or a flag only that chapter sets), be the version for a cadet who hasn't
// played it ({ unless: 'chd1' }), or introduce it in its own words ({ intro: 1 }). The game sets chd<d> when chapter d
// closes (arcs.js), chany once any chapter but the last is, chall once all of them are. Also: no "first shift" or "new cadet" line unless no other chapter is done, and no "X is next" line
// naming a chapter's district unless that chapter isn't done (the last chapter only once the others are).
// Leads inside a chapter run in any order too, so each lead starts from what the chapter knew before the leads.
const url = require('url'), path = require('path');
const mod = (f) => import(url.pathToFileURL(path.resolve(__dirname, '../academy/' + f)).href);
// what each chapter turns up, by tale: a pattern and the chapters that introduce it
const KNOW = {
  sedan: [[/\bVic\b|Victor(?! A\.)/, [1, 2]], [/Lassiter/, [2]], [/Lock-It/, [2]], [/\bunit 14\b|\bfourteen\b(?= at Lock)/i, [2, 3]], [/slip nine/i, [2]], [/Theresa/, [2]],
    [/\bDanny\b/, [1, 3]], [/VL Holdings/, [3]], [/\bthe (gray )?sedan\b|\bour sedan\b|\bthat (gray )?sedan\b/i, [0], /\ba gray (sedan|car)\b/i], [/docket/, [3]]],
  fire: [[/Marcus/, [0]], [/Palmetto Row/, [0]], [/Varga/, [0]], [/\bDez\b/, [1]], [/Boone|Tackett/, [1]], [/\bShaw\b/, [2]], [/Maple Court/, [0, 1]]],
  hour: [[/Marcus/, [0]], [/Jojo/, [0, 1]], [/\bKade\b/, [1]], [/\bLyle\b/, [0, 1]], [/Earl's|lilies/i, [1]], [/\bthe (paint-chip )?bag\b/i, [0]]],
  staged: [[/\bVoss\b/, [0]], [/Meridian Wellness/, [0]], [/\bTito\b/, [1]], [/\bWalt\b/, [0]], [/\bKip\b/, [1]], [/Haller/, [4]], [/the plaza crash|swoop|squat car/i, [0]]]
};
const FIRST = /\b(first shift|first day|day one|my new cadet)\b/i, NEXT = /\b(next|then|we're going to|tomorrow|let's go to|then we go|between you and)\b/i;
(async () => { const errs = [], St = await mod('story.js'), Mx = await mod('mainx.js'), D = (await mod('data.js')).DISTRICTS;
  const tales = { sedan: St.CHAPTERS };
  for (const k in Mx.MAIN_PRE) { const j = k.indexOf('|'), ch = St.CHAPTERS.find((c) => c.d === +k.slice(0, j)), st = ch && ch.steps.find((x) => x.goal === k.slice(j + 1)); if (st && !st._pre) { st._pre = 1; st.pre = Mx.MAIN_PRE[k].concat(st.pre || []); } }
  (await mod('sagas.js')).MAIN_ADDS.forEach((m) => { const st = St.CHAPTERS.flatMap((c) => c.steps).find((x) => x.goal === m.goal); if (st && m.add) st.say = m.pre ? m.add.concat(st.say || []) : (st.say || []).concat(m.add); }); /* the sagas' additions, as game.js applies them */
  for (const t of ['fire', 'hour', 'staged']) tales[t] = (await mod('tale_' + t + '.js')).CHAPTERS;
  let lines = 0, leadKnow = {};
  for (const tale in tales) { const CH = tales[tale], last = CH.reduce((m, c) => (c.d > m.d ? c : m), CH[0]), flagCh = {};
    const sets = (L, d) => (L || []).forEach((l) => { if (!Array.isArray(l) || l[0] !== 'choice') return; (l[1] || []).forEach((o) => { if (!o) return; if (o.set) flagCh[o.set] = d; sets(o.reply, d); }); });
    CH.forEach((c) => { const o = c.opp, fc = o && CH.find((x) => x.d === o.from[0]); ((o && o.beats) || []).forEach((b) => { flagCh[b[0]] = c.d; if (fc && o.from[1] >= fc.steps.length) (flagCh['opp:' + b[0]] = fc.d); }); /* a timeline that starts when another chapter closes: its beats mean that chapter is done */ c.steps.forEach((st) => { if (st.set) flagCh[st.set] = c.d; if (st.node) flagCh[st.set] = c.d; sets(st.say, c.d); sets(st.after, c.d); (st.pre || []).forEach((p) => { if (p.set) flagCh[p.set] = c.d; sets(p.say, c.d); }); }); });
    const others = (d) => CH.filter((c) => c !== last && c.d !== d).map((c) => 'chd' + c.d);
    const knowsBy = (f, C) => f === 'chd' + C || f === 'chall' || flagCh[f] === C || flagCh['opp:' + f] === C || !(f in flagCh) && !/^ch(d\d|any|all)$/.test(f); /* chd<C>, every chapter, a flag only chapter C sets, or a side case's own flag (it carries its clue) */
    for (const c of CH) { if (c === last) continue; const d = c.d, tag = (i, s) => tale + ' ch' + d + '.' + i + ': ' + s.slice(0, 90);
      const check = (txt, cond, known, where, gate) => { lines++; const ifs = [].concat((cond && cond.if) || [], (gate && gate.if) || []), uns = [].concat((cond && cond.unless) || [], (gate && gate.unless) || []);
        KNOW[tale].forEach(([re, I, intro], n) => { if (I.indexOf(d) >= 0 || known.has(n)) return; if (intro && intro.test(txt)) { known.add(n); return; } if (!re.test(txt)) return;
          if (ifs.some((f) => I.some((C) => knowsBy(f, C)) || (leadKnow[f] && leadKnow[f].has(n)))) return; /* it reads the save, or a lead already walked */
          if (uns.some((f) => I.some((C) => f === 'chd' + C)) || (cond && cond.intro)) { known.add(n); return; } /* the version for a cadet who hasn't played it, or it introduces it */
          errs.push(tag(where, txt) + ' [assumes ' + re.source.slice(0, 20) + ' from ch' + I.join('/') + ']'); known.add(n); });
        if (FIRST.test(txt)) { const need = others(d); if (uns.indexOf('chany') < 0 && !need.every((f) => uns.indexOf(f) >= 0)) errs.push(tag(where, txt) + ' [a "first" line while another chapter may be done]'); }
        if (NEXT.test(txt)) CH.forEach((o) => { if (o.d === d || !D[o.d] || txt.indexOf(D[o.d].name) < 0) return;
          const ok = o === last ? ifs.indexOf('chall') >= 0 || uns.indexOf('chall') >= 0 || others(o.d).filter((f) => f !== 'chd' + d).every((f) => ifs.indexOf(f) >= 0) : uns.indexOf('chd' + o.d) >= 0;
          if (!ok) errs.push(tag(where, txt) + ' [names ' + D[o.d].name + ' as next without reading the save]'); }); };
      const walk = (L, known, where, gate) => (L || []).forEach((l) => { if (!Array.isArray(l)) return; if (l[0] === 'choice') { const br = (l[1] || []).filter(Boolean).map((o) => { const k2 = new Set(known); check(o.t || '', o, k2, where, gate); walk(o.reply, k2, where, { if: [].concat((gate && gate.if) || [], o.if || []), unless: [].concat((gate && gate.unless) || [], o.unless || []) }); return k2; }); br.forEach((k2) => k2.forEach((x) => known.add(x))); return; } /* each option from the same start */
        if (l[0] === 'beat' || typeof l[1] !== 'string') return; KNOW[tale].forEach(([re], n) => { if (new RegExp(re.source, 'i').test(l[0])) known.add(n); }); /* a person speaking puts their name on screen */ check(l[1], l[2] && typeof l[2] === 'object' ? l[2] : null, known, where, gate); });
      const stepWalk = (st, i, known) => { (st.pre || []).forEach((p) => walk(p.say, known, i + ' pre', p.onlyIf ? { if: [].concat(p.onlyIf) } : null)); walk(st.say, known, i, null); walk(st.after, known, i + ' after', null); };
      const ls = (c.nodes && c.nodes.leads) || [], known = new Set(); leadKnow = {};
      c.steps.forEach((st, i) => { if (ls.indexOf(i) < 0) return stepWalk(st, i, known); if (i !== ls[0]) return; const got = ls.map((j) => { const k = new Set(known); stepWalk(c.steps[j], j, k); if (c.steps[j].set) leadKnow[c.steps[j].set] = k; return k; }); /* each lead from the same start */
        got.forEach((k) => k.forEach((x) => { if (c.nodes.need >= ls.length || got.every((g) => g.has(x))) known.add(x); })); }); } }
  console.log('lines checked', lines);
  console.log(errs.length ? 'ERRORS ' + errs.length + '\n' + errs.join('\n') : 'no errors'); process.exit(errs.length ? 1 : 0); })();

// the caller's account and your answer (callx.js, owner's call 2026-12-01): every kind of call a caller can be on has at
// least five accounts, each answered by three replies of yours in at least two tones, with the caller's answer to each;
// no light tone on a call about a child; accounts never add a pet, a weapon or a new injury to the call; and no line
// is used twice. Runs without a browser.
(async () => { const errs = []; const { CALLX } = await import('../academy/callx.js'); const seen = new Set(); let n = 0;
  for (const k of ['child', 'crash', 'theft', 'break', 'suspicious', 'disturbance', 'welfare', 'civil', 'animal', 'fire', 'hazard', 'stop', 'community']) { const L = CALLX[k]; if (!L || L.length < 5) { errs.push(k + ' calls have fewer than 5 accounts'); continue; }
    for (const x of L) { n++; if (!x.r || x.r.length < 3) errs.push(k + ': fewer than 3 replies to "' + x.a + '"'); if (new Set(x.r.map((r) => r[0][0])).size < 2) errs.push(k + ': one tone only for "' + x.a + '"');
      for (const r of x.r) { if (!/^[wcfs]:./.test(r[0])) errs.push(k + ' reply has no tone: ' + r[0]); if (k === 'child' && r[0][0] === 'f') errs.push('a light reply on a call about a child: ' + r[0]); }
      for (const l of [x.a].concat(...x.r)) { if (/\b(gun|knife|weapon|blood|bleeding|my cat|broken (arm|leg))\b/i.test(l) && k !== 'animal') errs.push(k + ' line adds something the call never had: "' + l + '"'); if (seen.has(l)) errs.push('"' + l + '" is used twice'); seen.add(l); } } }
  console.log(n + ' caller accounts, ' + seen.size + ' lines'); console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0); })();

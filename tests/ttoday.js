// Today's feeling (alive #131): every person you can talk to has a feeling for the shift, rolled from their own sheet
// (the same all shift, different across shifts), said sideways in their own kind of life, once a shift, never to a
// stranger, and carried in the conversation state's cast so other lines can read it. Runs without a browser.
(async () => { const errs = []; const { todayOf, installSheets, sheetOf } = await import('../academy/personsheet.js');
  const people = ['reg_dot', 'reg_earl', 'gen_14', 'gen_77', 'reg_pike', 'gen_3', 'gen_91', 'reg_ruth'].map((id, i) => ({ id, name: 'P' + i, role: ['Shop owner', 'Retired', 'Clerk', 'Officer'][i % 4] }));
  installSheets({ S: {}, TS: { pick: (k, p) => p[0] } }); await new Promise((r) => setTimeout(r, 300)); /* the extra lines and the at-home lines load after boot (radiolife.js) */
  const kinds = new Set(), feels = new Set();
  for (const n of people) { const a = todayOf(n, 4), b = todayOf(n, 4); if (!a || a.k !== b.k) errs.push(n.id + ': feeling changed inside one shift'); feels.add(a.k); kinds.add(sheetOf(n).kind);
    const across = new Set([1, 2, 3, 4, 5, 6, 7, 8, 9].map((sh) => todayOf(n, sh).k)); if (across.size < 2) errs.push(n.id + ': the same feeling every shift'); if (a.lines.length < 5) errs.push(n.id + ': fewer than 5 lines for ' + a.k);
    for (const t of a.lines) if (/\b(morning|afternoon|evening|tonight|midnight)\b/i.test(t) && !/this morning/.test(t)) errs.push(n.id + ': a today line names the hour: ' + t); }
  if (feels.size < 3) errs.push('only ' + feels.size + ' feelings across eight people');
  let picked = []; const TS = { pick: (k, pool) => pool[0] }, S = {}; let sh = 2; const SH = installSheets({ S, TS, shiftNo: () => sh });
  const n = people[0]; let todays = 0; for (let i = 0; i < 60; i++) { const l = SH.line(n, 2, true); if (l && l.kind === 'today') todays++; } if (todays !== 1) errs.push('today\'s feeling said ' + todays + ' times in one shift (want once)');
  for (let i = 0; i < 40; i++) { const l = SH.line(people[1], 0, true); if (l && l.kind === 'today') errs.push('a stranger told you how their day is going'); }
  const c = SH.cast(n, 'x'); if (!c.x || !c.x.today) errs.push('the conversation state\'s cast has no feeling'); void picked;
  console.log('feelings ' + [...feels].join(', ') + '; kinds ' + [...kinds].join(', '));
    // a call you cleared at their own place comes first, once, and sets how they feel (alive #131)
  { const S2 = { doneCalls: [{ sc: 'shoplift', t: 'booster', good: true, where: 'the Night Owl Diner', at: Date.now() - 60000 }] }, H2 = installSheets({ S: S2, TS: { pick: (k, p) => p[0] }, shiftNo: () => 3, home: (n) => n.home }), dot = { id: 'reg_dot', name: 'Dot', role: 'Waitress', home: 'Night Owl' }; await new Promise((r) => setTimeout(r, 200));
    let at = null; for (let i = 0; i < 20 && !at; i++) { const l = H2.line(dot, 2, true); if (l && /theft/.test(l.t)) at = l; } if (!at) errs.push('a call at their own place never came up in their talk'); else if (at.feel !== 'good') errs.push('a good call at their place did not make it a good day');
    if (H2.today(dot).k !== 'good') errs.push('today\'s feeling ignores the call at their place'); const again = [0, 1, 2, 3, 4, 5].map(() => H2.line(dot, 2, true)).filter((l) => l && /theft/.test(l.t)); if (again.length) errs.push('the call at their place came up twice');
    S2.doneCalls[0].good = false; S2.doneCalls[0].at = Date.now() - 50000; if (H2.today(dot).k !== 'worried') errs.push('a bad call at their place did not worry them');
    const far = installSheets({ S: { doneCalls: [{ sc: 'alarm', good: false, where: '12 Pine St', at: Date.now() }] }, TS: { pick: (k, p) => p[0] }, shiftNo: () => 3, home: (n) => n.home }); if (far.today(dot).at) errs.push('a call somewhere else counted as their place'); }
console.log(errs.length ? 'ERRORS ' + errs.slice(0, 10).join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0); })();

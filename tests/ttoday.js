// Today's feeling (alive #131): every person you can talk to has a feeling for the shift, rolled from their own sheet
// (the same all shift, different across shifts), said sideways in their own kind of life, once a shift, never to a
// stranger, and carried in the conversation state's cast so other lines can read it. Runs without a browser.
(async () => { const errs = []; const { todayOf, installSheets, sheetOf } = await import('../academy/personsheet.js');
  const people = ['reg_dot', 'reg_earl', 'gen_14', 'gen_77', 'reg_pike', 'gen_3', 'gen_91', 'reg_ruth'].map((id, i) => ({ id, name: 'P' + i, role: ['Shop owner', 'Retired', 'Clerk', 'Officer'][i % 4] }));
  const kinds = new Set(), feels = new Set();
  for (const n of people) { const a = todayOf(n, 4), b = todayOf(n, 4); if (!a || a.k !== b.k) errs.push(n.id + ': feeling changed inside one shift'); feels.add(a.k); kinds.add(sheetOf(n).kind);
    const across = new Set([1, 2, 3, 4, 5, 6, 7, 8, 9].map((sh) => todayOf(n, sh).k)); if (across.size < 2) errs.push(n.id + ': the same feeling every shift'); if (a.lines.length < 3) errs.push(n.id + ': fewer than 3 lines for ' + a.k);
    for (const t of a.lines) if (/\b(morning|afternoon|evening|tonight|midnight)\b/i.test(t) && !/this morning/.test(t)) errs.push(n.id + ': a today line names the hour: ' + t); }
  if (feels.size < 3) errs.push('only ' + feels.size + ' feelings across eight people');
  let picked = []; const TS = { pick: (k, pool) => pool[0] }, S = {}; let sh = 2; const SH = installSheets({ S, TS, shiftNo: () => sh });
  const n = people[0]; let todays = 0; for (let i = 0; i < 60; i++) { const l = SH.line(n, 2, true); if (l && l.kind === 'today') todays++; } if (todays !== 1) errs.push('today\'s feeling said ' + todays + ' times in one shift (want once)');
  for (let i = 0; i < 40; i++) { const l = SH.line(people[1], 0, true); if (l && l.kind === 'today') errs.push('a stranger told you how their day is going'); }
  const c = SH.cast(n, 'x'); if (!c.x || !c.x.today) errs.push('the conversation state\'s cast has no feeling'); void picked;
  console.log('feelings ' + [...feels].join(', ') + '; kinds ' + [...kinds].join(', '));
  console.log(errs.length ? 'ERRORS ' + errs.slice(0, 10).join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0); })();

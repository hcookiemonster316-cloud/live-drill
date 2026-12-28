// The reward ladder (first-hour playtest, Mech-AC): a new cadet's random finds stop at Inspection Ready (III); Honor
// Guard (IV) opens after a first shift or 8 calls, Academy Legend (V) after three shifts or 25 calls; a find that names
// its floor keeps it. Runs without a browser.
(async () => { const errs = []; const M = await import('../academy/items.js'); let s = 7; Math.random = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const top = (S, n) => { let m = 0; for (let i = 0; i < n; i++) m = Math.max(m, M.ORDER.indexOf(M.roll(S).r)); return m; };
  const fresh = { calls: 0, stat: { shifts: 0 }, items: {} }, one = { calls: 3, stat: { shifts: 1 }, items: {} }, vet = { calls: 40, stat: { shifts: 6 }, items: {} };
  const a = top(fresh, 600), b = top(one, 600), c = top(vet, 600); console.log('top rank: fresh', a, 'one shift', b, 'veteran', c);
  if (a > 2) errs.push('a fresh cadet found rank ' + (a + 1)); if (b > 3) errs.push('one shift in, rank ' + (b + 1)); if (b < 3) errs.push('Honor Guard never turned up after a shift'); if (c < 4) errs.push('a veteran never found an Academy Legend');
  if (M.roll({ calls: 0, stat: {}, items: {} }, 'l').r !== 'l') errs.push('a find with its own floor lost it');
  console.log(errs.length ? 'ERRORS ' + errs.join(' / ') : 'no errors'); process.exit(errs.length ? 1 : 0); })();

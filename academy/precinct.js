// Satisfaction 70 (Mech-AG): the precinct changes over your career. Your station (Patrol HQ or a district substation)
// dresses itself from your save each time you walk in: the old wooden desks give way to new ones with monitors once you
// reach Squad Leader 2; a trophy case goes up by the wall with one cup for every trophy you've earned (up to eight on
// the shelves); from Guide your photo hangs by the front desk, in a gold frame once you graduate. The first time a
// piece appears, whoever is on the front desk says so, a line on the street's shown stage (shown.js). Feeds and reads:
// your rank (learn.js), trophies (S.trophies) and the station interior (interiors.js draws 'c' up, 'tcase', deco 12).
// Save: S.prec = { desk, tcase, photo } (what you've already been shown). Cheap: runs once per visit, nothing per frame.
const SAY = { desk: 'New desks came in this week. Somebody upstairs likes the numbers out of this squad.', tcase: 'Facilities put up a trophy case. Your stuff is in it. Don\'t let it go to your head.', photo: 'They hung your photo by the desk. Every cadet who walks in sees it now.', gold: 'Gold frame on your photo now. Graduate. The new kids ask who you are.' };
export function dress(I, S, tier) {
  if (!I || !/^(hq|substation)$/.test(I.key)) return [];
  const P = (S.prec = S.prec || {}), news = [], N = Math.round(Math.sqrt(I.g.length)); /* the interior's grid side: blocked tiles are y * N + x */
  const desks = tier >= 3; let nd = 0; I.props.forEach((p) => { if (p.t === 'furn' && p.k === 'c') { p.up = desks ? 1 : 0; p.v = desks ? 'u' : ''; nd++; /* the furniture cache keys on v */ } });
  if (desks && nd && !P.desk) { P.desk = 1; news.push('desk'); }
  const n = Object.keys(S.trophies || {}).filter((k) => S.trophies[k]).length;
  if (n && !I.props.some((p) => p.k === 'tcase')) { const walk = new Set(I.walk.map(([x, y]) => y * 1000 + x)), door = I.door || [0, 0];
    const w = I.props.filter((p) => p.wall && p.face === 'y' && !p.front && !p.deco).map((p) => [Math.floor(p.x), Math.floor(p.y) + 1]).find(([x, y]) => walk.has(y * 1000 + x) && walk.has(y * 1000 + x + 1000) && !I.blocked.has(y * N + x) && Math.hypot(x + .5 - door[0], y + .5 - door[1]) > 4 && !(I.staff || []).some((s) => Math.hypot(s.x - x - .5, s.y - y - .5) < 1.5));
    if (w) { const [x, y] = w, cups = () => Math.min(8, Object.keys(S.trophies || {}).filter((k) => S.trophies[k]).length); I.props.push({ t: 'furn', k: 'tcase', get n() { return cups(); }, get v() { return 'n' + cups(); }, x: x + .5, y: y + .5, block: true, seed: 0 }); /* live: a trophy you win while you're inside goes straight onto the shelf */ I.blocked.add(y * N + x); I.walk = I.walk.filter(([a, b]) => a !== x || b !== y); if (!P.tcase) { P.tcase = 1; news.push('tcase'); } } }
  if (tier >= 5) { const d = (I.staff || [])[0] || { x: (I.door || [0, 0])[0], y: (I.door || [0, 0])[1] }, gold = tier >= 9;
    const wl = I.props.filter((p) => p.wall && p.face && !p.front && (!p.deco || p.deco === 12)).sort((a, b) => Math.hypot(a.x - d.x, a.y - d.y) - Math.hypot(b.x - d.x, b.y - d.y))[0];
    if (wl) { wl.deco = 12; wl.gold = gold ? 1 : 0; wl.v = gold ? 'g' : 'p'; /* the wall cache keys on v */ if (!P.photo) { P.photo = 1; if (gold) P.gold = 1; /* already gold the first time: one announcement */ news.push('photo'); } else if (gold && !P.gold) { P.gold = 1; news.push('gold'); } } }
  if (news.length) { const k = news[news.length - 1], who = (I.staff || [])[0]; let tries = 0; const go = () => { const sw = globalThis.__pcShown, pc = globalThis.__pc || {}; if (!who || !sw || !sw.bark || !pc.inside || ++tries > 34) return; if ((sw.stage && sw.stage()) || (sw.quiet && !sw.quiet())) { setTimeout(go, 600); return; } try { sw.bark(who, SAY[k], 4800); } catch (e) {} try { if (pc.PREM) pc.PREM.buzz('good'); } catch (e) {} }; setTimeout(go, 1600); /* a breath after the door, then, once the screen is clear (no card, no dialogue), the front desk says what's new: the newest piece, one line */
    S.stat = S.stat || {}; S.stat.precNew = (S.stat.precNew || 0) + 1; }
  return news;
}

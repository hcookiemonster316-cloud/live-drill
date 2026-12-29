// Satisfaction 70 (Mech-AG, reworked by Mech-AH): the precinct changes over your career. Your station (Patrol HQ or a
// district substation) dresses itself from your save each time you walk in, in the room you walk into (the bullpen by
// the door), so you see it from the doorway:
//  - the old wooden desks give way to new ones with monitors, a mug and a stack of reports once you reach Squad Leader 2;
//  - a trophy case stands against the back wall nearest the door, lit from inside, one cup for every trophy you've
//    earned (up to eight); win one while you're in the room and it goes up that visit (a case appears, or a cup joins);
//  - from Guide your photo hangs beside it under a brass picture lamp, in a gold frame once you graduate;
//  - your commendations (S.commends) hang framed beside the photo, up to four;
//  - the room fills in with your rank: more officers working the bullpen as you climb (one at Squad Leader 2, up to four
//    at Graduate), so a high rank walks into a busy, lived-in room, not an empty one.
// The first time a piece appears it gets the screen to itself: once the screen is clear, the camera pushes in on it,
// a warm spot comes up on it (the art guide's one light), and the officer nearest it says what's new, one line on the
// street's shown stage (shown.js). The spot fades with the line and the camera lets go with it.
// Feeds and reads: your rank (learn.js), trophies (S.trophies), commendations (S.commends), the station interior
// (interiors.js draws 'c' up, 'tcase', 'spot', wall deco 12 and 13) and the shown stage. Save: S.prec = { desk, tcase,
// photo, gold } (what you've already been shown). Cheap: runs once per visit plus a one-second trophy check while you're
// in the room; nothing per frame.
const SAY = { desk: 'New desks came in this week. Somebody upstairs likes the numbers out of this squad.', tcase: 'Facilities put up a trophy case. Your stuff is in it. Don\'t let it go to your head.', photo: 'They hung your photo by the case. Every cadet who walks in sees it now.', gold: 'Gold frame on your photo now. Graduate. The new kids ask who you are.', cup: 'Another cup for the case. Somebody find a bigger shelf.', susp: 'Your badge stays on my desk till the suspension\'s served. Then we talk.', duty: 'Desk duty, Officer. Your reports are on that desk. Clean shifts sign you off.', back: 'Here. It\'s yours again. Wear it like you earned it back.' };
const cupsOf = (S) => Object.keys(S.trophies || {}).filter((k) => S.trophies[k]).length;
const STAFFKIT = { shirt: '#22355e', pants: '#1b2a4a', hat: 'cap', hatCol: '#16213d', patch: '#f5b800' }, SKINS = ['#8d5524', '#f1c27d', '#c68642', '#e0ac69'];
export function dress(I, S, tier) {
  if (typeof document !== 'undefined' && !document.getElementById('precCss')) { const st = document.createElement('style'); st.id = 'precCss'; st.textContent = 'body.pcStage #srChip,body:has(#modal:not([hidden])) #srChip{display:none!important}'; document.head.appendChild(st); } /* the room chip steps aside for a shown moment or a card (it sat on the album's buttons and under the reveals) */
  if (!I || !/^(hq|substation)$/.test(I.key)) return [];
  const P = (S.prec = S.prec || {}), news = [], N = Math.round(Math.sqrt(I.g.length)), door = I.door || [0, 0]; /* blocked tiles are y * N + x */
  const desks = tier >= 3; let nd = 0; I.props.forEach((p) => { if (p.t === 'furn' && p.k === 'c') { p.up = desks ? 1 : 0; p.v = desks ? 'u' : ''; nd++; /* the furniture cache keys on v */ } });
  if (desks && nd && !P.desk) { P.desk = 1; news.push(['desk', I.props.filter((p) => p.k === 'c').sort((a, b) => Math.hypot(a.x - door[0], a.y - door[1]) - Math.hypot(b.x - door[0], b.y - door[1]))[0]]); }
  const used = new Set(I.props.map((p) => Math.floor(p.y) * 1000 + Math.floor(p.x))), walk = new Set(I.walk.map(([x, y]) => y * 1000 + x)), isW = (x, y) => I.props.some((p) => p.wall && !p.front && Math.floor(p.x) === x && Math.floor(p.y) === y);
  const backs = I.props.filter((p) => p.wall && (p.face === 'y' || p.face === 'x') && !p.front && Math.hypot(p.x - door[0], p.y - door[1]) < 9.5);
  // the trophy case: a free floor tile against a back wall of the room by the door, not in a doorway, not on a chair
  let caseAt = null; const placeCase = () => { if (I.props.some((p) => p.k === 'tcase')) return I.props.find((p) => p.k === 'tcase');
    const c = backs.map((p) => { const wx = Math.floor(p.x), wy = Math.floor(p.y), y = p.face === 'y', fx = y ? wx : wx + 1, fy = y ? wy + 1 : wy, ok = walk.has(fy * 1000 + fx) && !used.has(fy * 1000 + fx) && !I.blocked.has(fy * N + fx) && (y ? isW(wx - 1, wy) && isW(wx + 1, wy) : isW(wx, wy - 1) && isW(wx, wy + 1)) && walk.has((fy + (y ? 1 : 0)) * 1000 + fx + (y ? 0 : 1)) && !(I.staff || []).some((s) => Math.hypot(s.x - fx - .5, s.y - fy - .5) < 1.4), d = Math.hypot(fx + .5 - door[0], fy + .5 - door[1]); return ok && d > 2.5 ? { p, fx, fy, d } : null; }).filter(Boolean).sort((a, b) => a.d - b.d)[0];
    if (!c) return null; const cups = () => Math.min(8, cupsOf(S)); const t = { t: 'furn', k: 'tcase', get n() { return cups(); }, get v() { return 'n' + cups(); }, x: c.fx + .5, y: c.fy + .5, block: true, seed: 0, wallP: c.p }; /* live: a trophy you win while you're inside goes straight onto the shelf */
    I.props.push(t); I.blocked.add(c.fy * N + c.fx); used.add(c.fy * 1000 + c.fx); I.walk = I.walk.filter(([a, b]) => a !== c.fx || b !== c.fy); return t; };
  if (cupsOf(S)) { caseAt = placeCase(); if (caseAt && !P.tcase) { P.tcase = 1; news.push(['tcase', caseAt]); } }
  // the photo and the commendations: bare back walls of the same room, beside the case (or nearest the door)
  const anchor = caseAt ? caseAt.wallP : null, bare = backs.filter((p) => (!p.deco || p.deco === 12 || p.deco === 13) && p !== anchor && (!anchor || p.face === anchor.face) && !(caseAt && Math.abs((p.x - p.y) - (caseAt.x - caseAt.y)) < 1.3 && p.x + p.y < caseAt.x + caseAt.y)) /* never a wall the case stands in front of on screen */.sort((a, b) => (anchor ? Math.hypot(a.x - anchor.x, a.y - anchor.y) - Math.hypot(b.x - anchor.x, b.y - anchor.y) : Math.hypot(a.x - door[0], a.y - door[1]) - Math.hypot(b.x - door[0], b.y - door[1])));
  if (tier >= 5) { const gold = tier >= 9, wl = bare.find((p) => p.deco === 12) || bare.shift(); bare.splice(bare.indexOf(wl), bare.indexOf(wl) >= 0 ? 1 : 0);
    if (wl) { I._photoW = wl; I._photoSeen = 0; wl.deco = 12; wl.gold = gold ? 1 : 0; wl.v = gold ? 'g' : 'p'; /* the wall cache keys on v */ if (!P.photo) { P.photo = 1; if (gold) P.gold = 1; /* already gold the first time: one announcement */ news.push(['photo', wl]); } else if (gold && !P.gold) { P.gold = 1; news.push(['gold', wl]); } } }
  { const n = Math.min(4, (S.commends || []).length), wl = n && (bare.find((p) => p.deco === 13) || bare.find((p) => !p.deco)); if (wl) { wl.deco = 13; wl.n = n; wl.v = 'c' + n; } }
  // the room fills in with your rank: officers at work in the bullpen (a few steps from the desks, facing them)
  if (!I._precStaff) { I._precStaff = 1; const want = tier >= 9 ? 4 : tier >= 7 ? 3 : tier >= 5 ? 2 : tier >= 3 ? 1 : 0, dk = I.props.filter((p) => p.k === 'c'); let put = 0;
    for (const [d, dy] of dk.map((d) => [d, 1]).concat(dk.map((d) => [d, -1]))) { if (put >= want) break; const fx = Math.floor(d.x), fy = Math.floor(d.y) + dy; if (!walk.has(fy * 1000 + fx) || used.has(fy * 1000 + fx) || I.blocked.has(fy * N + fx) || (I.staff || []).some((s) => Math.hypot(s.x - fx - .5, s.y - fy - .5) < 1.9) || Math.hypot(fx + .5 - door[0], fy + .5 - door[1]) < 2) continue; /* in front of a desk, or behind it, spread out */
      (I.staff = I.staff || []).push({ x: fx + .5, y: fy + .5, kit: STAFFKIT, skin: SKINS[put % SKINS.length], busy: 1 }); used.add(fy * 1000 + fx); I.blocked.add(fy * N + fx); put++; } }
  // satisfaction 76: the discipline ladder (conduct.js) is shown in the station. Suspended: your badge lies on the
  // sergeant's desk (and is gone from your shirt, pixelfolk nobadge). On notice: desk duty, your reports and a placard
  // on the desk by the door (and the clipboard in your hand). Served it: the sergeant hands the badge back, once.
  { const deb = ((S.cond || {}).debuffs || []).filter((x) => x.left > 0), susp = deb.some((x) => /^Susp/.test(x.why)), duty = !susp && deb.some((x) => /notice/i.test(x.why)), sg = (I.staff || []).filter((q) => !q.thing)[0];
    I.props = I.props.filter((p) => p.k !== 'badgep' && p.k !== 'duty');
    const deskBy = (q) => I.props.filter((p) => p.t === 'furn' && /^[dcq]$/.test(p.k)).sort((a, b) => Math.hypot(a.x - q[0], a.y - q[1]) - Math.hypot(b.x - q[0], b.y - q[1]))[0];
    if (susp && sg) { const d = deskBy([sg.x, sg.y]); if (d) { const b = { t: 'furn', k: 'badgep', x: d.x, y: d.y, dz: .02, block: false, seed: 0 }; I.props.push(b); if (P.susp !== (S.cond.file || []).length) { P.susp = (S.cond.file || []).length; news.push(['susp', b, sg]); } P.badgeOff = 1; } }
    else if (P.badgeOff && sg) { P.badgeOff = 0; news.push(['back', sg, sg]); }
    if (duty) { const d = deskBy(door); if (d) { const b = { t: 'furn', k: 'duty', x: d.x, y: d.y, dz: .02, block: false, seed: 0 }; I.props.push(b); const sh = (globalThis.__pc && globalThis.__pc.MEM) ? globalThis.__pc.MEM.shiftNo : 0; if (P.duty !== sh) { P.duty = sh; news.push(['duty', b]); } } } }
  import('./albm.js').then((A) => { A.place(I, S); }).catch(() => {}); /* your album in your locker (satisfaction 92) */
  if (news.length) reveal(I, S, news[news.length - 1]);
  I._precTier = tier; if (!I._precW) { I._precW = 1; watch(I, S); }
  return news.map((n) => n[0]);
}
// the reveal: a clear screen, then the push-in, the spot and the line; the spot goes as the line ends (every hold lets go)
function reveal(I, S, nw) { const [k, piece, by] = nw; let tries = 0; if (k === 'cup' && I._precPend) return; /* a cup that lands while a reveal waits its turn: the case is already on its way to the screen */ I._precPend = (I._precPend || 0) + 1; const done = () => { I._precPend = Math.max(0, (I._precPend || 0) - 1); };
  const go = () => { const sw = globalThis.__pcShown, pc = globalThis.__pc || {}; if (!sw || !sw.bark || !pc.inside || pc.W !== I || ++tries > 34) return done(); if ((sw.stage && sw.stage()) || (sw.quiet && !sw.quiet())) { setTimeout(go, 600); return; }
    const at = piece || { x: pc.P.x, y: pc.P.y }, who = by || (I.staff || []).filter((q) => !q.thing && Math.hypot(q.x - (I.door || [0, 0])[0], q.y - (I.door || [0, 0])[1]) < 9).sort((a, b) => Math.hypot(a.x - at.x, a.y - at.y) + (Math.abs((a.x - a.y) - (at.x - at.y)) < 1.4 ? 4 : 0) - Math.hypot(b.x - at.x, b.y - at.y) - (Math.abs((b.x - b.y) - (at.x - at.y)) < 1.4 ? 4 : 0))[0] /* someone in this room, and not standing right under the piece on screen (their line would cover it) */, MS = 4800; if (!who) return done(); setTimeout(done, MS);
    const wallP = piece && piece.wall, fx = wallP ? piece.x + (piece.face === 'x' ? .6 : 0) : at.x, fy = wallP ? piece.y + (piece.face === 'y' ? .6 : 0) : at.y; /* a wall piece is lit from the room side */
    const sp = { t: 'furn', k: 'spot', x: fx, y: fy, dz: .05, t0: performance.now(), ms: MS, block: false, seed: 0 }; I.props.push(sp); setTimeout(() => { const i = I.props.indexOf(sp); if (i >= 0) I.props.splice(i, 1); }, MS + 600);
    try { sw.bark(who, SAY[k], MS); } catch (e) {} try { if (pc.cineF && sw.stage && sw.stage() && pc.P && !pc.P.moving) { const dw = Math.hypot(who.x - fx, who.y - fy), k = dw < 6 ? .3 : 0; pc.cineF(fx + (who.x - fx) * k - .4, fy + (who.y - fy) * k - .4, dw < 3.5 ? (innerWidth < 600 ? 2 : 2.2) : (innerWidth < 600 ? 1.7 : 1.9)); } /* the piece, with whoever's telling you in the frame */ /* pushed in on the new piece (the stage lets go of the camera with the line) */ } catch (e) {}
    try { if (pc.PREM) pc.PREM.buzz('good'); } catch (e) {} };
  setTimeout(go, 1600); /* a breath after the door, then, once the screen is clear (no card, no dialogue) */
  S.stat = S.stat || {}; S.stat.precNew = (S.stat.precNew || 0) + 1; }
// your photo up close (Mech-AI): at room zoom the frame is a few pixels, so when you stop by it (within two and a half
// tiles, standing still a second) the camera pushes in on it for a few seconds, once a visit, with the room quiet;
// moving off or the time running out lets the camera go. Rides the one-second room check below (nothing per frame).
function look(I, pc) { const w = I._photoW, me = pc.P, sw = globalThis.__pcShown; if (!w || !me || I._photoSeen || I._photoCam) return; const fx = w.x + (w.face === 'x' ? .6 : 0), fy = w.y + (w.face === 'y' ? .6 : 0), d = Math.hypot(me.x - fx, me.y - fy);
  if (d > 2.5 || me.moving || (me.path && me.path.length) || (sw && sw.stage && sw.stage()) || (sw && sw.quiet && !sw.quiet()) || !pc.cineF) { I._photoNear = 0; return; } if (!I._photoNear) { I._photoNear = 1; return; } /* a second standing by it */
  I._photoSeen = 1; I._photoCam = 1; const x0 = me.x, y0 = me.y, B = document.body.classList, mine = !B.contains('pcStage'), end = () => { if (!I._photoCam) return; I._photoCam = 0; clearInterval(iv); if (mine && !self.__pcStg) B.remove('pcStage'); try { pc.cineF(null); } catch (e) {} }; if (mine) { B.add('pcStage'); try { if (pc.toastHold) pc.toastHold(); } catch (e) {} } /* the photo gets the screen to itself: the chips and banners step back, and come back as you step off */
  try { pc.cineF(fx - .3, fy - .3, innerWidth < 600 ? 2.7 : 3.1); } catch (e) {} S0(pc).stat = S0(pc).stat || {}; S0(pc).stat.photoLook = (S0(pc).stat.photoLook || 0) + 1;
  const iv = setInterval(() => { if (!pc.inside || pc.W !== I || Math.hypot(pc.P.x - x0, pc.P.y - y0) > .6 || (sw && sw.stage && sw.stage())) end(); }, 200); setTimeout(end, 3400); }
const S0 = (pc) => pc.S || {};
// a trophy won while you're in the room: the case goes up (or the cup joins) that visit, with the same reveal
function watch(I, S) { let n0 = cupsOf(S); const iv = setInterval(() => { const pc = globalThis.__pc || {}; if (!pc.inside || pc.W !== I) { clearInterval(iv); return; } look(I, pc); const n = cupsOf(S); if (n <= n0) { n0 = n; return; } n0 = n;
    const had = I.props.find((p) => p.k === 'tcase'); if (had) { if (n <= 8) reveal(I, S, ['cup', had]); return; } dress(I, S, I._precTier || 0); /* the case goes up now, with its reveal (dress is safe to run again: what's up stays up) */ }, 1000); /* one check a second, only in the room */ }

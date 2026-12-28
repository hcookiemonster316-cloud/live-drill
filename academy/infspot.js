// Satisfaction 79 (Mech-AD): your source stands in their spot, and how they stand says how you've treated them.
// Between the two meetings, and after it ends, the informant (informant.js SOURCES) is drawn at the place they named,
// a step off the door, in their own look:
//   logged through your sergeant   at ease: a hand at the hip, turns to you as you pass, a small nod and one line
//                                  (once a shift, +5 RP that flies; a source who trusts the file is worth keeping)
//   off the books, or paid         nervous: arms folded, looks over one shoulder then the other; come close and they
//                                  step back to the wall and say not here
//   after a burned case            sees you, turns, and walks off down the block
//   after a win                    one last look (Mech-AE): a bag at their feet, a thank-you, 10 RP, then down the block for
//                                  good (once); after a betrayal or a setup they are gone (never yours); after "too careful" they're still inside,
//                                  still talking, and stand at ease
// Loop: choose how (the source meeting) -> the city remembers -> drive the city. Reads arcs.js's informant record
// (S.ever ... inf / infLast: doc, off, cash, out) and the source table; feeds the street (a spawned person, peds' own
// cached poses), shown.js's stage (the line), RP and the stats How to Play counts (srcEasy, srcNervous). Cheap: nothing
// per frame; one look a second from arcs.js's tick, a 4 Hz watch only while they stand within sight.
import { SOURCES } from './informant.js';
const pc = () => globalThis.__pc || {};
const EASY = ['(a small nod, hands easy) Still good. Your sergeant\'s line picks up every time.', '(leaning on the wall) Quiet week. That\'s how I like it. You know where I am.', '(nods once) Nobody asked about you. That means it\'s working.'],
  NERV = ['(eyes on the street, not on you) Not here. Somebody\'s always watching this door.', '(steps back to the wall) Don\'t walk up to me like that. People see.', '(looks over one shoulder, then the other) Keep moving. Please.'],
  COLD = ['(turns away) No. We\'re done.', '(already walking) I don\'t know you.'];
const LAST = ['(a bag at their feet, a bus ticket in hand) They\'re moving me tonight. You did it right. Thank you.', '(zips the bag, looks up) New town Monday. I wanted you to know it held.'];
export function installInfSpot(H, E) {
  const S = H.S, sh = () => (pc().MEM ? pc().MEM.shiftNo : 0), Z = () => (S.infsp = S.infsp || {});
  let L = null; /* { fac, mood, e, iv, said } */
  function want(W) { const e = E(); let inf = e.inf, k = null;
    if (inf && inf.n === 2) k = inf.off || inf.cash ? 'nerv' : 'easy';
    else if (e.infLast && e.infLast.out && (!inf || inf.fac !== e.infLast.fac)) { inf = e.infLast; /* a new source offered since (arcs.js infOffer) never takes the old one's goodbye or cold shoulder away: they stand at their own spot */ k = { cost: 'easy', burned: 'cold', win: Z()['last_' + inf.fac] ? null : 'last' }[inf.out] || null; } /* after a win: one last look before the bus, once */
    if (!k || !inf || !SOURCES[inf.fac] || SOURCES[inf.fac].d !== W.did) return null; return { inf, k, src: SOURCES[inf.fac] }; }
  function clear() { if (!L) return; clearInterval(L.iv); try { H.unspawn && H.unspawn(L.e); } catch (e) {} L = null; }
  const dist = (e) => { const P = pc().P; return P ? Math.hypot(e.x - P.x, e.y - P.y) : 99; };
  const face = (e) => { const P = pc().P; if (P) e.face = (P.x - P.y) - (e.x - e.y) >= 0 ? 1 : -1; };
  function say(e, t) { const sw = globalThis.__pcShown; if (sw && sw.bark && !(sw.stage && sw.stage())) { try { sw.bark(e, t, 4200); return true; } catch (x) {} } return false; }
  function watch() { if (!L || !L.e) return; const e = L.e, d = dist(e), now = performance.now(), Zs = Z(), s = sh(), p = pc(); if (p.curCall || p.inside) return;
    if (L.k === 'last' && !L.gone) { e.gest = 'hip'; e.gestT = now + 900; if (d < 9) face(e); } /* waiting by the bag, watching for you */
    if (L.k === 'easy') { e.gest = 'hip'; e.gestT = now + 900; if (d < 8) face(e);
      if (d < 5 && Zs[L.fac] !== s && say(e, EASY[(Zs.n = (Zs.n || 0) + 1) % EASY.length])) { Zs[L.fac] = s; H.saveS && H.saveS(); try { H.stat('srcEasy'); } catch (x) {} try { (p.PREM || H.PREM).buzz('tap'); } catch (x) {} if (H.award) setTimeout(() => H.award(5, 'a source at ease'), 1600); } }
    else if (L.k === 'nerv') { e.gest = 'cross'; e.gestT = now + 900; if (!L.g || now > L.g) { e.face = -(e.face || 1); L.g = now + (d < 9 ? 700 : 1400); } /* a look over one shoulder, then the other: faster when you're near */
      if (d < 4.5 && !L.back) { L.back = 1; e.path = [[L.x0 + .9, L.y0 - .7]]; e.wait = 0; if (Zs[L.fac] !== s && say(e, NERV[(Zs.n = (Zs.n || 0) + 1) % NERV.length])) { Zs[L.fac] = s; H.saveS && H.saveS(); try { H.stat('srcNervous'); } catch (x) {} } }
      if (L.back && e.path && !e.path.length) e.wait = 1e9; }
    else if (L.k === 'last' && d < 6 && !L.gone && say(e, LAST[(Zs.n = (Zs.n || 0) + 1) % LAST.length])) { L.gone = 1; face(e); e.gest = 'hip'; e.gestT = now + 5200; try { H.stat('srcLast'); } catch (x) {} try { (p.PREM || H.PREM).buzz('good'); } catch (x) {} if (H.award) setTimeout(() => H.award(10, 'a source, safe'), 2400);
      const fac = L.fac; setTimeout(() => { if (!L || L.e !== e) return; e.face = -e.face; e.path = [[e.x + 5, e.y + .3], [e.x + 11, e.y + .5]]; e.wait = 0; }, 4400); setTimeout(() => { Zs['last_' + fac] = s; H.saveS && H.saveS(); if (L && L.e === e) clear(); }, 10500); } /* the relocated source's last glimpse: a word, then down the block for good */
    else if (L.k === 'cold' && d < 7 && !L.gone) { L.gone = 1; face(e); setTimeout(() => { if (!L || L.e !== e) return; e.face = -e.face; e.path = [[e.x + 6, e.y + .4], [e.x + 12, e.y + .6]]; e.wait = 0; }, 900); if (Zs[L.fac] !== s && say(e, COLD[(Zs.n = (Zs.n || 0) + 1) % COLD.length])) { Zs[L.fac] = s; H.saveS && H.saveS(); }
      setTimeout(() => { if (L && L.e === e) { L.done = s; Zs['gone_' + L.fac] = s; clear(); } }, 7000); } }
  function tick(W) { if (!W || W.inside || pc().inside || !H.spawn) { clear(); return; } const w = want(W), Zs = Z(); if (!w || (w.k === 'cold' && Zs['gone_' + w.inf.fac] === sh())) { clear(); return; }
    if (L && (L.fac !== w.inf.fac || L.k !== w.k)) clear(); const l = W.lots.find((x) => x.name === w.src.at && x.door); if (!l) return; const x0 = l.door[0] + 1.7, y0 = l.door[1] + .9, P = pc().P;
    if (!P || Math.hypot(x0 - P.x, y0 - P.y) > 24) { clear(); return; } if (L) return;
    const e = H.spawn(x0, y0, Object.assign({}, w.src.look, { sex: w.src.sex || 'm', face: -1 })); if (!e) return; L = { fac: w.inf.fac, k: w.k, e, x0, y0 }; L.iv = setInterval(() => { try { watch(); } catch (x) {} }, 250); }
  return { tick, clear, get live() { return L && { k: L.k, x: L.e.x, y: L.e.y, gest: L.e.gest, face: L.e.face, fac: L.fac }; }, want };
}

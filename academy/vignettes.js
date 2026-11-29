// Little scenes on the street (recs 17, 84, 91, 93, 96): two people stop and have a moment as you walk by.
//  - Little scenes: a couple arguing over a map, a kid selling lemonade, a dad teaching a kid to ride, two neighbors
//    and a fence. They change with the hour (night has its own) and the weather.
//  - Overheard talk: now and then the two of them are talking about you, picked from what you've actually done: your
//    street nickname, your last call, a choice that came back.
//  - Pets that know you: a dog you helped with runs up to you; its owner says so.
//  - Regulars' bad days: once in a while a regular is short with you; the next time you see them they explain.
// Loop: drive the city -> the city remembers. Reads passers-by, the clock, the weather, the nickname, the fallout
// told and the regulars; feeds the speech bubbles. Cheap: checked every few seconds, only on foot.
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const DAY = [
  [['Left. The map says left.', 'The map is upside down, Carl.']], [['Lemonade! Fifty cents!', 'It was a quarter yesterday.', 'Inflation.']],
  [['Pedal! Keep pedaling!', 'I AM pedaling!']], [['Your hedge is on my side again.', 'Your side is on my hedge.']],
  [['Did you lock the car?', '...Yes.', 'You didn\'t.']], [['Is this the line for the bus?', 'This is the line for the line.']],
  [['Two coffees, one is decaf, I won\'t say which.', 'Why would you say it like that.']]];
const NIGHT = [[['You hear that?', 'It\'s a cat. It\'s always a cat.']], [['Last bus left at eleven.', 'Then we\'re walking.']], [['Keep your voice down, people are sleeping.', 'People are always sleeping.']]];
const RAIN = [[['You said it wouldn\'t rain.', 'I said it might not rain.']], [['Share the umbrella.', 'It\'s a one-person umbrella.']]];
export function installVignettes(H) {
  const S = H.S; let t = 20, badT = 0;
  function say(p, text, at) { setTimeout(() => { const b = H.barks(); if (b && p) b.push({ e: p, text, t: 3.6, t0: 3.6 }); }, at); }
  function aboutYou() { const nick = H.nickname(), f = Object.keys(S.fallTold || {}).slice(-1)[0], brief = f && H.fallText(f), last = S.lastCallWhere;
    const opts = []; if (nick) opts.push([['That\'s ' + nick + '.', 'For real? Huh.']]); if (last) opts.push([['Police were over at ' + last + ' earlier.', 'Everybody okay?', 'Sounds like it.']]); if (brief) opts.push([['Did you hear? ' + brief.split('.')[0] + '.', 'Huh. Good.']]);
    return opts.length ? pick(opts) : null; }
  function scene() { const P = H.P, peds = H.peds() || [], near = peds.filter((p) => !p.kid && !p.bike && !p.jog && Math.hypot(p.x - P.x, p.y - P.y) < 6);
    for (const a of near) { const b = near.find((q) => q !== a && Math.hypot(q.x - a.x, q.y - a.y) < 2.2); if (!b) continue;
      const h = H.hour(), mine = Math.random() < .35 && aboutYou(), set = mine || pick(H.wet() ? RAIN : h >= 21 || h < 5 ? NIGHT : DAY)[0];
      [a, b].forEach((p) => { p.wait = Math.max(p.wait || 0, 3 + set.length * 2.2); p.moving = false; }); a.face = Math.sign(b.x - a.x) || 1; b.face = -a.face;
      set.forEach((line, i) => say(i % 2 ? b : a, line, i * 2100)); return true; }
    return false; }
  function pet() { if (!(S.flags || {}).freeDog || S.petT === H.shiftNo()) return false; const P = H.P, d = (H.peds() || []).find((p) => p.dog && Math.hypot(p.x - P.x, p.y - P.y) < 4); if (!d) return false; S.petT = H.shiftNo(); H.saveS(); say(d, pick(['He remembers you. Look at that tail.', 'Sorry, sorry, he likes you. He doesn\'t like anybody.', 'Okay, okay, say hi. You know this one, huh?']), 0); H.sig && H.sig('reg'); return true; }
  function badDay() { const r = H.nearReg(); if (!r || (S.badDay || {}).id) return false; if (Math.random() > .04 || badT > performance.now()) return false; badT = performance.now() + 600000; S.badDay = { id: r.n.id, sh: H.shiftNo() }; H.saveS(); const b = H.barks(); if (b) b.push({ e: r, text: pick(['Not today. Sorry.', '(doesn\'t look up)', 'Can you... another time.']), t: 3.4, t0: 3.4 }); return true; }
  function badDayAfter() { const bd = S.badDay; if (!bd || !bd.id || bd.done || bd.sh === H.shiftNo()) return false; const r = H.nearReg(); if (!r || r.n.id !== bd.id) return false; bd.done = 1; H.saveS(); H.dialogue([[bd.id, 'Hey. About the other day.'], [bd.id, 'I got some news that morning. Family stuff. I wasn\'t... it wasn\'t you.'], ['@think', 'I figured. Still nice to hear.']], () => {}); return true; }
  const LOST = [['keys', 'Oh my God, my keys. I\'d have been locked out all night.'], ['wallet', 'My wallet? I didn\'t even feel it go. Thank you. Really.'], ['phone', 'That\'s my phone. My whole life is on there. Thank you.'], ['glove', 'My glove! My wife knitted these. You have no idea.']];
  let lost = null;
  function drop() { const P = H.P, p = (H.peds() || []).find((q) => !q.kid && !q.dog && !q.bike && q.moving !== false && Math.hypot(q.x - P.x, q.y - P.y) < 5 && Math.hypot(q.x - P.x, q.y - P.y) > 2); if (!p) return false;
    const it = pick(LOST); lost = { p, it, until: performance.now() + 30000 }; const b = H.barks(); if (b) b.push({ e: p, text: '(drops ' + (it[0] === 'keys' ? 'their ' : 'a ') + it[0] + ' and keeps walking)', t: 3.2, t0: 3.2 }); H.sig && H.sig('lead'); return true; }
  function lostTick() { if (!lost) return false; const P = H.P, p = lost.p; if (performance.now() > lost.until || !p) { const L0 = lost; lost = null; if (L0 && L0.p && H.logFound) H.logFound(L0.it[0], L0.p); return false; } // too late to catch them: it goes in as found property (rec 119) if (P.inCar || Math.hypot(p.x - P.x, p.y - P.y) > 1.6) return false;
    const it = lost.it; lost = null; p.wait = 3; p.moving = false; S.stat = S.stat || {}; S.stat.returned = (S.stat.returned || 0) + 1; H.saveS(); H.award(20, 'returned ' + it[0]); say(p, it[1], 0); H.sig && H.sig('reg'); return true; }
  function tick(dt) { if (lostTick()) { t = 25; return; } if ((t -= dt) > 0) return; t = 4; if (!H.free() || H.P.inCar || H.inside()) return; if (badDayAfter() || pet()) { t = 30; return; } if (Math.random() < .03 && badDay()) { t = 40; return; } if (!lost && Math.random() < .025 && drop()) { t = 6; return; } if (Math.random() < .18 && scene()) t = 35 + Math.random() * 30; }
  return { tick, scene, aboutYou, drop, get lost() { return lost; } };
}

// The Port Meridian Light at night (owner's call, 2026-12-19: the lighthouse is a real place in Riverside, with a keeper,
// night calls and the beam as the call signal). Roz Teague keeps the Light; once you make her deal ("The Keeper", act2.js),
// on a night shift in Riverside she can stop the lens and hold the beam on something she sees from the gallery. The
// beam stopping is the signal: it holds, dispatch relays her, and the call goes out at that spot. You arrive, she lets
// the light go; you clear it, and she writes it in her log. Two answered signals open "The Keeper's Log", where her log
// goes in front of the council.
// Loop: drive the city at night -> take a call (one the city's own lighthouse points you to) -> the city remembers (her log,
// the briefing, the case file). Reads the storyteller (no signal on a tired shift), the dispatcher, the hour and the call
// log; feeds dispatch (a follow-up call), the city memory (MEM 'light'), the case file and the compass (landmark.js).
// Cheap: one beam stamp painted once, drawn rotated on the light layer only at night and only while the tower is near
// the view; the tick runs once a second.
import { iso } from './world.js';

const rnd = (a) => a[(Math.random() * a.length) | 0];
// what she can see from the gallery: where (a named place, the pier, or her own jetty), the call, what dispatch relays
// when you get there
const SEEN = [
  { id: 'skiff', at: 'Riverside Marina', where: 'the water off the marina', title: 'Skiff drifting with no lights', text: 'The keeper is holding the Light on a small boat drifting past the marina. No running lights. Someone aboard may be hurt.', arrive: 'Keeper says the skiff drifted past the second piling. One person aboard, not moving much.' },
  { id: 'pier', at: 'pier', title: 'Older man alone on the fishing pier', text: 'The keeper has the Light on the end of the fishing pier. An older man has been out there two hours. She says he looks lost.', arrive: 'Keeper says he is still at the rail. He waved at the beam like he knows it.' },
  { id: 'bait', at: 'Hook, Line & Sinker', where: 'the bait shop', title: 'Flashlights inside the bait shop after closing', text: 'The keeper saw flashlights moving inside Hook, Line & Sinker. The shop closed at nine.', arrive: 'Keeper says two lights, still inside. One went toward the back door.' },
  { id: 'fire', at: 'Heron Point', title: 'Bonfire spreading on Heron Point', text: 'The keeper is holding the Light on a fire at Heron Point. Wind is pushing it toward the dry brush. She counts six people.', arrive: 'Keeper says the fire is bigger than five minutes ago. The people are still standing around it.' },
  { id: 'ramp', at: 'Riverside Park', where: 'the boat ramp', title: 'Car at the boat ramp, engine running', text: 'The keeper has the Light on a car at the Riverside Park boat ramp. Engine running an hour, headlights off.', arrive: 'Keeper says nobody has gotten out. The windows are fogged.' },
  { id: 'swim', at: 'Riverwalk', where: 'the water off the Riverwalk', title: 'Swimmer in trouble off the Riverwalk', prio: 1, text: 'The keeper saw a swimmer off the Riverwalk stop moving toward shore. Fire rescue is being notified.', arrive: 'Keeper says the swimmer is holding the third piling. She is keeping the beam right on them.' },
  { id: 'jetty', at: 'jetty', title: 'Someone sitting at the end of the keeper\'s jetty', text: 'The keeper reports someone at the end of her jetty, feet over the water, not talking. She asks for one officer, not a crowd.', arrive: 'Keeper says she is staying back on the cottage step. The person has not moved.' },
  { id: 'dog', at: 'Riverside Marina', where: 'a sailboat at the marina', title: 'Dog barking on a dark sailboat', text: 'The keeper says a dog has been barking on a sailboat at the marina for an hour. No lights on board.', arrive: 'Keeper says the dog stopped barking a minute ago. She does not like that.' }];
// her word back through dispatch once it's cleared, by how it went
const BACK = {
  good: ['Message from the keeper: "Tell Riverside I saw. That\'s all. I saw."', 'Keeper logged it. Officer came, it got handled. Her words.', 'Keeper says the light can turn again. She says thank you.', 'Keeper says, quote, "Good. Now I can finish my coffee."', 'Keeper says thank Riverside, but not too much, it\'ll go to your head.', 'Keeper logged the time you arrived. She underlined it.'],
  ok: ['Keeper logged it. Took a while, got done. Her words.', 'Keeper says thanks. She also says next time, quicker.', 'Keeper logged it. She says it could have gone smoother.', 'Keeper says it\'s in the log. No comment, she says. That\'s a comment.', 'Keeper says she watched the whole thing. She\'s writing it down.', 'Keeper says fine. Just fine.'],
  bad: ['Keeper says she saw how that went from up there. She\'s logging it anyway.', 'Keeper logged it. She is not happy with how it went.', 'Keeper says, quote, "That\'s not what I held the light for."', 'Keeper logged it with a question mark. Make of that what you will.', 'Keeper says the next one had better go better.', 'Keeper says she\'s writing down exactly what she saw.'],
  none: ['Keeper says nobody came to where she held the light. She\'s logging it as no response.', 'Keeper says she held the light for nothing. It\'s going in the log.', 'Keeper let the light go. She says no one came.'] };
export function installKeeper(H) {
  const S = H.S, K = () => (S.keeper = S.keeper || { ans: 0, miss: 0, log: [] });
  let sig = null, wait = 90 + Math.random() * 90, live = null, held = null, arr = false;
  const lh = () => { const W = H.W(); return W && W.lh && W.did === 2 ? W.lh : null; };
  const pact = () => !!(H.sideDone && H.sideDone('keeper'));
  const spotOf = (s) => { const W = H.W(); if (!W) return null; if (s.at === 'pier' && W.pier) return { x: W.pier.x + 4.5, y: W.pier.y + .5, where: 'the end of the fishing pier' }; if (s.at === 'jetty' && W.lh) return { x: W.lh.x + 2, y: W.lh.y + 3.5, where: 'the keeper\'s jetty' };
    const l = (W.lots || []).find((q) => q.name === s.at); return l && l.door ? { x: l.door[0] + .5, y: l.door[1] + .5, where: s.where || s.at } : null; };
  // the beam stops: the signal. Dispatch relays her a moment later and the call goes out at that spot.
  function signal(s) { const p = spotOf(s); if (!p) return false; const k = K(); sig = { s, x: p.x, y: p.y, where: p.where, t0: performance.now() }; held = [p.x, p.y]; k.last = H.shift(); H.saveS();
    H.gEvent('lead', 'keeper'); H.caption('🗼 The Light has stopped turning. It\'s holding on ' + p.where + '.'); H.beep(196, .5, 'triangle', .05); H.beep(294, .7, 'triangle', .05, .35); H.buzz('call'); H.stat('keeperSignal');
    setTimeout(() => { if (!sig || H.call()) { sig = null; held = null; return; } (S.followCalls = S.followCalls || []).push({ did: 2, sh: 0, keeper: s.id, title: s.title, text: s.text, prio: s.prio || 2, t: s.title, x: Math.floor(p.x), y: Math.floor(p.y) });
      H.radio(H.dispatcher(), (S.cs || 'Riverside') + ', the keeper is holding the Light on ' + p.where + '. Her call.'); H.dispatch(); const c = H.call(); if (c && c.keeper) { live = { c, id: s.id, where: p.where, title: c.title, t0: Date.now(), n: (S.clog || []).length }; arr = false; } else { held = null; S.followCalls = (S.followCalls || []).filter((f) => !f.keeper); } sig = null; }, 2600); return true; }
  // once a second: start a signal on a quiet night in Riverside, follow the call it made, write it down when it's done
  let tLast = 0; function tick() { const now = performance.now(); if (now - tLast < 1000) return; const step = tLast ? Math.min(5, (now - tLast) / 1000) : 1; tLast = now; /* real seconds, whatever the frame rate */ const W = H.W(), P = H.P(), L = lh();
    if (L && P && !K().seen && H.free() && Math.hypot(P.x - L.x, P.y - L.y) < 14) { K().seen = 1; H.saveS(); arrival(); }
    if (live) { const c = H.call();
      if (c === live.c) { if (!arr && P && Math.hypot(P.x - c.x, P.y - c.y) < 6) { arr = true; const s = SEEN.find((x) => x.id === live.id); if (s) H.radio(H.dispatcher(), s.arrive); setTimeout(() => { if (live) held = null; }, 4000); } return; }
      const rows = S.clog || [], row = rows.length > live.n ? rows.slice(live.n).reverse().find((r) => r[2] === live.title) : null, k = K();
      const fr = row && /^(\d+) of (\d+)$/.exec(row[4] || ''), g = row ? String(row[6] || '') : '', ok = fr ? +fr[1] / Math.max(1, +fr[2]) : null;
      const how = !row ? 'none' : /^[SA]/.test(g) || ok >= .75 ? 'good' : /^[B]/.test(g) || ok >= .5 || (ok == null && !/^[DF]/.test(g)) ? 'ok' : 'bad';
      setTimeout(() => H.radio(H.dispatcher(), rnd(BACK[how])), 1800);
      const hm = H.clock(); k.log.push([H.shift(), hm, live.where, live.title, how]); if (k.log.length > 40) k.log.shift();
      if (row) { k.ans = (k.ans || 0) + 1; H.note('light', { who: 'the keeper', where: live.where }); H.evid('keeper', 'Keeper\'s log, ' + hm + ': ' + live.title.toLowerCase() + ' at ' + live.where + '. Light held. Officer came.', 'Keeper\'s log', 'Port Meridian Light'); H.stat('keeperAns');
        if (k.ans === 2 && !H.sideDone('keeperlog')) setTimeout(() => H.toast('🗼 Two nights in the keeper\'s log. Roz wants to see you at the Light.'), 5200); }
      else { k.miss = (k.miss || 0) + 1; H.evid('keeper', 'Keeper\'s log, ' + hm + ': ' + live.title.toLowerCase() + ' at ' + live.where + '. Light held. No response.', 'Keeper\'s log', 'Port Meridian Light'); }
      H.saveS(); live = null; held = null; return; }
    if (pact() && !(S.flags = S.flags || {}).kpPact) { S.flags.kpPact = 1; H.saveS(); } // the window at Old Stone Church remembers the deal (sidex.js)
    if (sig || !L || !pact() || !H.night() || H.call() || !H.free() || H.tired() || (H.calm && H.calm())) { /* &calm and a running story hold her signal like the city's other interruptions */ wait = Math.max(wait, 20); return; }
    if (K().last === H.shift() && (K().twice === H.shift() || Math.random() < .6)) return; // one a night, now and then two
    if ((wait -= step) > 0) return; wait = 150 + Math.random() * 150;
    const k = K(), recent = k.log.slice(-3).map((x) => x[3]), pick = SEEN.filter((s) => recent.indexOf(s.title) < 0 && spotOf(s)); if (!pick.length) return;
    if (k.last === H.shift()) k.twice = H.shift(); signal(rnd(pick)); }
  // the first time you come out to the point: an establishing shot, the place's own card
  function arrival() { const L = lh(); if (!L || !H.cine) return; const n = H.night();
    H.cine([{ k: 'est', at: [L.x, L.y], from: [-7, 6], z0: 1.0, z1: 1.45, d: 3.2, card: { top: 'RIVERSIDE · LIT SINCE 1889', title: 'Port Meridian Light', sub: 'Keeper: Roz Teague' } }], { mood: n ? 'mystery' : 'hope', key: 'lh:arrive', big: true }); }
  // the beam, on the light layer: a lit lantern and one long beam that sweeps the water every eight seconds (a circle
  // flattened onto the ground), or holds on what she's pointing at, pulsing
  let BEAM = null, GLOW = null; const beamSpr = () => { if (BEAM) return BEAM; const c = document.createElement('canvas'); c.width = 512; c.height = 64; const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 512, 0);
    gr.addColorStop(0, 'rgba(255,240,190,.55)'); gr.addColorStop(.35, 'rgba(255,236,170,.22)'); gr.addColorStop(1, 'rgba(255,236,170,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(0, 29); g.lineTo(512, 0); g.lineTo(512, 64); g.lineTo(0, 35); g.closePath(); g.fill(); return (BEAM = c); };
  const glowSpr = () => { if (GLOW) return GLOW; const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 1, 32, 32, 32); gr.addColorStop(0, 'rgba(255,244,200,.95)'); gr.addColorStop(.3, 'rgba(255,226,150,.4)'); gr.addColorStop(1, 'rgba(255,226,150,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return (GLOW = c); };
  function beam(g, X, Y, z, cw, ch) { const L = lh(); if (!L) return false; const [ix, iy] = iso(L.x, L.y), sx = X(ix), sy = Y(iy - 151), reach = 720 * z;
    if (sx < -reach || sx > cw + reach || sy < -reach || sy > ch + reach) return false; const now = performance.now(), b = beamSpr();
    let a, len = 560 * z, al = 1; if (held) { const [tx, ty] = iso(held[0], held[1]); a = Math.atan2((ty - iy) * 2, tx - ix); len = Math.min(900 * z, Math.hypot(tx - ix, (ty - iy) * 2) * z + 40 * z); al = .8 + .2 * Math.sin(now / 160); } else a = (now / 8000) * Math.PI * 2;
    g.save(); g.globalAlpha = al; g.translate(sx, sy); g.scale(1, .5); g.rotate(a); g.drawImage(b, 0, -36 * z, len, 72 * z); g.restore();
    const r = 26 * z * (held ? 1.25 : 1); g.drawImage(glowSpr(), sx - r, sy - r, r * 2, r * 2); return true; }
  // the compass shows only while one of the Light's stories is on, or while she's holding the beam on something
  // the compass shows while one of the Light's stories is the case you're following (S.track: the owner's call,
  // 2026-12-19, "the case is the reason"), or while her signal or call is up, or while a step of one of her stories
  // happens at the Light or the marina below it. A Light story merely open in the case list no longer puts the tower
  // over the city (owner's phone report, 2026-12-20: it rode over the police building in Central with no reason shown)
  const atLight = (id) => { const q = H.sideQ && H.sideQ(id); if (!q || !H.sideLive(id)) return false; const st = q.steps[(S.side || {})[id] || 0]; return !!st && /Port Meridian Light|Marina/.test(st.at || ''); };
  const on = () => !!(sig || live || held) || ['keeper', 'keeperlog', 'lighthouse'].some((id) => S.track === id) || ['keeper', 'keeperlog'].some(atLight);
  const near = () => { const L = lh(), P = H.P(); return !!(L && P && Math.hypot(P.x - L.x, P.y - L.y) < 26); }; // the real tower is in view: no compass needed
  return { tick, beam, on, near, held: () => !!held, signal: (id) => signal(SEEN.find((s) => s.id === id) || SEEN[0]), SEEN, get live() { return live; }, get sig() { return sig; } };
}

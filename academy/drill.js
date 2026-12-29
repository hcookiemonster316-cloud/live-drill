// Satisfaction 91 (Mech-AH): your training shows on the academy grounds. When you join a classmate's call and help the
// right way (clsjoin.js), they keep the technique. On a later shift, by the PT pad outside your station (the academy's
// grounds, academy.js's PT spot), that classmate is drilling a new recruit in it: the cover stance a step behind the
// door, the light through the back window, the list of names, the clear radio log. Walk past and they say it to the
// recruit, word for word what you did, and that you're who they got it from; they nod to you (+1 trust with them, 5 RP).
// Each technique is drilled once, a shift or more after you showed it; a different one later brings a different drill.
// Loop: take a call -> choose how to handle it (the right help) -> the city remembers (the class copies you) -> your
// career grows (a classmate's trust). Reads clsjoin's right roles (S.taught), the classmates (classmates.js MATES)
// and the station door; feeds classmate trust (S.npc), RP, the shown stage and the How to Play stat drillSeen.
// Lazy: loaded by marks23.js (its host has spawn and the stage). Cheap: one look a tick, two walkers at most.
const pc = () => globalThis.__pc || {};
const KIT = { shirt: '#3a4f6b', pants: '#1f2a3a', hat: 'cap', hatCol: '#22304a', patch: '#c9d2dc' }, RKIT = { shirt: '#9aa8b8', pants: '#1f2a3a', hat: 'cap', hatCol: '#5b6b80', patch: '#c9d2dc' }; // a cadet's class-B shirt; the recruit's grey PT kit
const SKIN = { pike: '#e0ac69', navarro: '#c68642', mbeki: '#8d5524', tremblay: '#f1c27d' };
const GEST = { book: 'cross', look: 'raise', talk: 'raise', radio: 'hip' };
// the drill, by the kind of help you gave: the half-right try (pose and line), the correction's first words, the right
// pose, and the recruit getting it. 'near': the recruit stands in too close and steps back into place.
const DR = { book: { bad: 'hip', good: 'hold', near: 1, tryL: 'Like this? Right up close?', fix: 'A step back.', got: 'A step back. I can see everything from here.' },
  look: { bad: 'cross', good: 'raise', tryL: 'I wait for them to tell me what\'s there?', fix: 'Don\'t wait for it.', got: 'Look first, then ask. Got it.' },
  talk: { bad: 'hip', good: 'reach', tryL: 'I only need the person who called, right?', fix: 'Not just the caller.', got: 'Everyone who saw it, before they walk. Got it.' },
  radio: { bad: 'cross', good: 'mic', tryL: 'I tell dispatch once it\'s over?', fix: 'Now, not after.', got: 'Air it now, while it\'s happening. Got it.' } };
export function installDrill(H, SH) {
  const S = H.S, sh = () => (pc().MEM ? pc().MEM.shiftNo : 0); let live = null;
  const spot = () => { const W = pc().W; if (!W || W.inside) return null; const l = (W.lots || []).find((q) => q.door && (q.kind === 'hq' || q.kind === 'substation')); if (!l) return null; const d = pc().doorSpot ? pc().doorSpot(l) : l.door; return [d[0] - 3, d[1] + 1.4]; }; /* the PT pad, academy.js */
  function drop() { if (!live) return; [live.e, live.r].forEach((e) => { try { if (e) H.unspawn(e); } catch (x) {} }); live = null; }
  function tick() { const me = pc().P, T = S.taught || {}; if (!me || pc().inside || me.inCar && !live) { if (pc().inside) drop(); return; }
    const sp = spot(); if (!sp) { drop(); return; } const d = Math.hypot(sp[0] - me.x, sp[1] - me.y);
    if (live && (d > 20 || live.sh !== sh())) { drop(); return; }
    if (!live) { if (d > 14 || pc().curCall) return; const id = Object.keys(T).filter((k) => !T[k].seen && T[k].sh < sh()).sort((a, b) => T[a].sh - T[b].sh)[0]; if (!id || !H.spawn) return; const t = T[id];
      const e = H.spawn(sp[0], sp[1], { skin: SKIN[id] || '#c68642', shirt: KIT.shirt, pants: KIT.pants, face: 1, kit: KIT }), r = H.spawn(sp[0] + .9, sp[1] + .5, { skin: '#a56b46', shirt: RKIT.shirt, pants: RKIT.pants, face: -1, kit: RKIT });
      if (!e || !r) { [e, r].forEach((x) => { try { if (x) H.unspawn(x); } catch (y) {} }); return; } [e, r].forEach((x) => { x.path = []; x.wait = 1e9; }); e.gest = GEST[t.way] || 'raise'; e.gestT = 1e15; live = { id, t, e, r, sh: sh() }; return; }
    if (live.said || d > 3.6 || pc().curCall || !SH.quiet() || SH.stage()) return; live.said = 1; const t = live.t, nm = (S.lname || 'you'), name = String(t.n || 'Cadet').replace(/^Cadet\s+/, ''), D = DR[t.way] || DR.book;
    T[live.id].seen = sh(); H.saveS && H.saveS(); const e = live.e, r = live.r, L = live, faceTo = (a, b) => { a.face = Math.sign((b.x - b.y) - (a.x - a.y)) || 1; }, pose = (x, g) => { x.gest = g; x.gestT = 1e15; };
    // a short drill you can read from across the pad: the recruit tries it the half way (too close, arms folded, waiting),
    // the classmate stops them, says what you did word for word and shows it, the recruit steps into it and gets it; then
    // the classmate looks over and nods to you. Each beat is its own staged line, so the moment has the screen and lets go.
    const ok = () => live === L && Math.hypot(e.x - me.x, e.y - me.y) < 9, slide = (x, dx, dy, ms) => { const x0 = x.x, y0 = x.y, t0 = performance.now(), st = () => { const k = Math.min(1, (performance.now() - t0) / ms); x.x = x0 + dx * k; x.y = y0 + dy * k; if (k < 1 && live === L) requestAnimationFrame(st); }; st(); };
    faceTo(r, e); pose(r, D.bad); if (D.near) slide(r, -.45, -.25, 380); e.gest = ''; SH.say(r, D.tryL, 2600); /* 1: the recruit tries */
    setTimeout(() => { if (!ok()) return; faceTo(e, r); pose(e, D.good); SH.say(e, D.fix + ' ' + String(t.t).replace(/\.$/, '') + '. That\'s how ' + nm + ' did it on my ' + String(t.sc || 'call').replace(/^an? /, '') + '.', 4300); }, 2800); /* 2: the classmate corrects, and shows it */
    setTimeout(() => { if (!ok()) return; if (D.near) slide(r, .45, .25, 420); pose(r, D.good); SH.say(r, D.got, 2600); if (H.buzz) H.buzz('tap'); try { const F = pc().FEEL; if (F && F.act) F.act('choice'); } catch (x) {} }, 7300); /* 3: the recruit gets it */
    if (H.stat) H.stat('drillSeen');
    setTimeout(() => { if (live !== L) return; faceTo(e, me); e.gest = 'raise'; e.gestT = performance.now() + 1400; const N = (S.npc = S.npc || {}); N[live.id] = Math.min(6, (N[live.id] || 0) + 1); { const P = pc(), F = P.FEEL, c = P.cam, q = P.isoXY && P.isoXY(e.x, e.y); try { if (F && F.fly && c && q) F.fly(5, innerWidth / 2 + (q[0] - c.x) * c.z, innerHeight / 2 + (q[1] - c.y) * c.z - 40 * c.z, 'hRank', 'rp'); } catch (x) {} } /* a spark from the classmate to your meter */ if (H.award) H.award(5, name + ' is teaching what you showed them'); }, 10200); /* then a nod to you, and the pay after the drill, not over it */ }
  return { tick, live: () => live };
}

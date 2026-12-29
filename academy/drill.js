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
    if (live.said || d > 3.6 || pc().curCall || !SH.quiet() || SH.stage()) return; live.said = 1; const t = live.t, nm = (S.lname || 'you'), name = String(t.n || 'Cadet').replace(/^Cadet\s+/, '');
    T[live.id].seen = sh(); H.saveS && H.saveS(); const e = live.e; e.face = Math.sign((live.r.x - live.r.y) - (e.x - e.y)) || 1;
    SH.say(e, 'Again. ' + String(t.t).replace(/\.$/, '') + '. That\'s how ' + nm + ' did it on my ' + String(t.sc || 'call').replace(/^an? /, '') + '.'); /* to the recruit, what you did, word for word */
    setTimeout(() => { if (live && live.r) { live.r.gest = GEST[t.way] || 'raise'; live.r.gestT = 1e15; } }, 1800); /* and the recruit copies the stance */
    if (H.stat) H.stat('drillSeen'); if (H.buzz) H.buzz('tap');
    setTimeout(() => { if (!live || live.e !== e) return; e.face = Math.sign((me.x - me.y) - (e.x - e.y)) || 1; e.gest = 'raise'; e.gestT = performance.now() + 1400; const N = (S.npc = S.npc || {}); N[live.id] = Math.min(6, (N[live.id] || 0) + 1); if (H.award) H.award(5, name + ' is teaching what you showed them'); }, 4400); /* then a nod to you */ }
  return { tick, live: () => live };
}

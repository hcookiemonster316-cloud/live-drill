// Clear the intersection lane by lane (mechanics item 196): on a Code 3 run (a Priority 1 call you took, or the Code 3
// ability running) the cruiser comes up on a main-road crossing, and you clear it the way Vehicle Operations teaches:
// slow at the line, stop if you need to, and check each lane of the cross street before you go through. Four small
// lights in the cruiser panel's Driving row (and the thumb pad's readout) light one lane at a time while you're at a
// crawl; a lane with a car still moving in it waits until that car stops or pulls over. Through with every lane checked
// is a "Cleared" (+2 on the Driving score); through at speed with lanes unchecked costs 4. It rewards slowing down, never
// speed. Kept light (owner's call, 2026-12-24: driving yourself is a fun minigame most players won't use, so nothing
// important depends on it): it only moves the Driving score. Loop: drive the city -> take a call -> the Driving score.
// Optimization pass: rides on smoothdrive's ten-a-second tick; a crossing is looked for at most four tiles ahead, only on
// a Code 3 run, and the lights are written only when a lane changes.
import { T } from './world.js';
const LANES = 4;
export function installLanes(H, api) {
  const S = H.S, main = (b) => ((b % 11) + 11) % 11 <= 1;
  const Z = { id: null, lit: 0, t: 0, inside: false, fast: false, el: null, pad: null, shown: '' };
  // the crossing ahead (or the one you're in): a main-road tile whose row and column are both main-road lanes
  function ahead() { const P = H.P, W = H.W(), f = H.FW[P.dir & 3] || [1, 0]; for (let k = 0; k <= 3; k++) { const x = Math.floor(P.x + f[0] * k), y = Math.floor(P.y + f[1] * k); if (main(x) && main(y) && W.at(x, y) === T.ROAD) return { id: Math.floor(x / 11) + ',' + Math.floor(y / 11), k, cx: Math.floor(x / 11) * 11 + 1, cy: Math.floor(y / 11) * 11 + 1 }; } return null; }
  // a lane is clear when no car is still moving through the crossing (one that stopped or pulled over for you is clear)
  function busy(cx, cy) { for (const o of H.traffic()) if (o.moving && !(o.yieldT > 0) && Math.abs(o.x - cx) < 3.2 && Math.abs(o.y - cy) < 3.2) return true; return false; }
  function lights() { if (!Z.id && !Z.el && !Z.pad) return; const row = api.row(), pad = api.pad(); if (row && !Z.el) { Z.el = document.createElement('span'); Z.el.className = 'c3L'; Z.el.title = 'Clear each lane before you go through'; Z.el.hidden = true; Z.el.innerHTML = 'Clear <i></i><i></i><i></i><i></i>'; row.appendChild(Z.el); style(); }
    if (pad && !Z.pad) { Z.pad = document.createElement('span'); Z.pad.className = 'c3L'; Z.pad.hidden = true; Z.pad.innerHTML = '<i></i><i></i><i></i><i></i>'; pad.appendChild(Z.pad); style(); }
    const key = (Z.id ? 1 : 0) + ':' + Z.lit + ':' + (Z.wait ? 1 : 0); if (key === Z.shown) return; Z.shown = key;
    for (const e of [Z.el, Z.pad]) { if (!e) continue; e.hidden = !Z.id; e.classList.toggle('wait', !!Z.wait); [...e.querySelectorAll('i')].forEach((d, i) => d.classList.toggle('on', i < Z.lit)); } }
  function done(lit, fast) { const c3 = (S.c3 = S.c3 || { clean: 0, blown: 0 });
    if (lit >= LANES) { c3.clean++; api.bump(2, 'Cleared'); if (H.buzz) H.buzz(); }
    else if (fast) { c3.blown++; api.bump(-4, 'Through without clearing'); } }
  // ten times a second from smoothdrive's tick, while you drive yourself
  function tick(dt, top, KD) { const on = H.code3 && H.code3() && H.DRIVES && H.DRIVES(); const a = on ? ahead() : null, v = Math.max(0, KD.v);
    if (Z.id && (!a || a.id !== Z.id)) { if (Z.inside) done(Z.lit, Z.fast); Z.id = null; Z.inside = false; Z.fast = false; Z.lit = 0; Z.wait = 0; } /* past it (or the run ended): judged once */
    if (a && !Z.id) { Z.id = a.id; Z.lit = 0; Z.t = 0; Z.inside = false; Z.fast = false; }
    if (Z.id) { const slow = v <= Math.max(1.1, top * .3);
      Z.wait = busy(a.cx, a.cy) ? 1 : 0; if (slow && !Z.wait && Z.lit < LANES) { Z.t += dt; if (Z.t >= .3) { Z.t = 0; Z.lit++; if (H.beep && S.sound !== false) H.beep(880 + Z.lit * 70, .04, 'triangle', .015); } }
      if (a.k === 0) { if (!Z.inside) { Z.inside = true; Z.fast = !slow && Z.lit < LANES; } else if (!slow && Z.lit < LANES) Z.fast = true; } }
    lights(); }
  let styled = false; function style() { if (styled) return; styled = true; const s = document.createElement('style');
    s.textContent = '.c3L{display:inline-flex;align-items:center;gap:3px;margin-left:6px;font-size:.62rem;letter-spacing:.06em;color:#fde68a}.c3L[hidden]{display:none}.c3L i{width:7px;height:7px;border-radius:50%;border:1px solid #fde68a;box-sizing:border-box}.c3L i.on{background:#86efac;border-color:#86efac}.c3L.wait i:not(.on){border-color:#fca5a5}.tpDrv .c3L{margin-left:4px}';
    document.head.appendChild(s); }
  const R = { tick, render: () => lights(), get Z() { return Z; }, H }; globalThis.__lanes = R; /* tests (tlanes.js) */ return R;
}

// Satisfaction 95 (Mech-AD): a district's call heat cools on the map after your work. The full map has a "Call heat"
// layer: a warm glow at every place that keeps calling (city26.js's hot spot record: calls there in the last 20
// shifts), bigger and redder the more it calls. A place you fixed from the hot spot list (two quiet shifts, off the
// list) is a cool blue ring. When you open the map and a place has cooled since you last looked (fewer calls, or
// fixed), the layer turns itself on for that look, the glow starts at its old heat and cools in front of you, and
// one line under the map names the places ("Cooler since you last looked: Rosa's Market"), with a soft falling chime.
// Loop: the city remembers -> drive the city. Reads city26's hot spots (S.c26.hs, .fx) and the shift clock; feeds the
// full map (an OVERLAYS layer, fullmap.js), the stats How to Play counts (heatCooled) and the buzz.
// Cheap: nothing per frame on the street; the layer is painted once per change into one cached canvas, and only the
// 1.8 s cooling repaints it (twenty steps at most). Save key: S.chm = { seen: { did: { 'did:where': heat } } }.
import { OVERLAYS } from './fullmap.js';
const pc = () => globalThis.__pc || {};
const DUR = 1800, DELAY = 450;
export function install(H) {
  const S = H.S, sh = () => (pc().MEM ? pc().MEM.shiftNo : 0), Z = () => (S.chm = S.chm || { seen: {} });
  function spots(did) { const C = S.c26 || {}, hs = C.hs || {}, fx = C.fx || {}, now = sh(), out = [];
    for (const k in hs) { if (k.split(':')[0] !== String(did)) continue; const h = hs[k]; if (h.x == null) continue; const f = fx[k], fixed = !!(f && f.done), n = (h.n || []).filter((s) => now - s < 20).length;
      if (!n && !fixed) continue; out.push({ k, where: k.slice(k.indexOf(':') + 1), x: h.x, y: h.y, n: fixed ? 0 : n, fixed }); }
    return out; }
  const heat = (n) => Math.min(1, n / 5);
  let A = null, auto = false; /* the cooling under way: { did, t0, from: { k: heat } } */
  const CACHE = { key: '', c: null };
  function img(W, N, PX) { if (!W || W.inside) return null; const L = spots(W.did); if (!L.length) return null; const now = performance.now();
    let ph = 1; if (A && A.did === W.did) { ph = Math.max(0, Math.min(1, (now - A.t0) / DUR)); if (ph >= 1) A = null; }
    const step = Math.round((1 - (1 - ph) * (1 - ph)) * 20) / 20; /* eased out: quick to start cooling, gentle at the end */
    const key = W.did + ':' + PX + ':' + L.map((s) => s.k + s.n + (s.fixed ? 'f' : '')).join('|') + ':' + (A ? step : 'x'); if (CACHE.key === key && CACHE.c) return CACHE.c;
    const Zs = N * PX, c = CACHE.c && CACHE.c.width === Zs ? CACHE.c : document.createElement('canvas'); c.width = c.height = Zs; const g = c.getContext('2d'); g.clearRect(0, 0, Zs, Zs);
    for (const s of L) { const to = heat(s.n), from = A && A.from[s.k] != null ? A.from[s.k] : to, h = from + (to - from) * step, x = (s.x + .5) * PX, y = (s.y + .5) * PX;
      if (h > .02) { const r = (6 + h * 10) * PX, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,' + Math.round(150 - h * 110) + ',60,' + (.45 + h * .45).toFixed(2) + ')'); gr.addColorStop(.5, 'rgba(249,115,22,' + (.22 + h * .25).toFixed(2) + ')'); gr.addColorStop(1, 'rgba(249,115,22,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fill(); }
      const cool = s.fixed ? 1 : A && A.from[s.k] != null && A.from[s.k] > to ? step : 0; /* a fixed place, or one cooling right now, gets the blue ring */
      if (cool > 0) { g.strokeStyle = 'rgba(125,211,252,' + (.4 + cool * .6).toFixed(2) + ')'; g.lineWidth = PX * 1.1; g.beginPath(); g.arc(x, y, (3 + (1 - cool) * 4) * PX, 0, 6.283); g.stroke(); g.fillStyle = 'rgba(125,211,252,' + (cool * .6).toFixed(2) + ')'; g.beginPath(); g.arc(x, y, PX * 1.3, 0, 6.283); g.fill(); } }
    CACHE.key = key; CACHE.c = c; return c; }
  // the map opens: compare with the last look, and if something cooled, show it cooling
  function open(S0, redraw, el, setOn, focus) { const p = pc(), W = p.W; if (!W || p.inside) return; const L = spots(W.did), seen = (Z().seen[W.did] = Z().seen[W.did] || {}), from = {}, names = [];
    for (const s of L) { const was = seen[s.k], to = heat(s.n); if (was != null && was > to + .001) { from[s.k] = was; names.push(s.where); } seen[s.k] = to; }
    for (const k in seen) if (!L.some((s) => s.k === k)) delete seen[k]; /* a place that stopped calling and dropped off the record */
    H.saveS && H.saveS(); if (!names.length) { if (auto) { auto = false; setOn(false); } return; } /* a layer it turned on for news goes back off; one you turned on stays */
    setOn(true); auto = true; { const c = L.filter((s) => from[s.k] != null), mx = c.reduce((a, s) => a + s.x, 0) / c.length, my = c.reduce((a, s) => a + s.y, 0) / c.length; if (focus) focus(mx, my); } /* the map opens on what cooled */ A = { did: W.did, t0: performance.now() + DELAY, from }; const end = A.t0 + DUR + 60; const loop = () => { if (!el.isConnected) { A = null; return; } redraw(); if (performance.now() < end) requestAnimationFrame(loop); }; requestAnimationFrame(loop);
    const v = el.querySelector('.fmView') || el, cap = document.createElement('div'); cap.className = 'chmCap'; cap.setAttribute('role', 'status');
    cap.textContent = 'Cooler since you last looked: ' + (names.length > 2 ? names.slice(0, 2).join(', ') + ' and ' + (names.length - 2) + ' more' : names.join(' and ')); v.appendChild(cap);
    setTimeout(() => { cap.classList.add('on'); try { if (H.S.sound !== false && H.beep) { H.beep(880, .09, 'sine', .03); H.beep(659, .1, 'sine', .03, .14); H.beep(523, .16, 'sine', .025, .3); } } catch (e) {} try { (H.PREM || p.PREM).buzz('tap'); } catch (e) {} }, DELAY + 200);
    setTimeout(() => cap.classList.remove('on'), DELAY + DUR + 4200); names.forEach(() => { try { H.stat('heatCooled'); } catch (e) {} }); }
  // a tap on a hot spot names it and its calls, with Route like any mark (fullmap.js reads marks())
  function marks(W) { if (!W || W.inside) return []; return spots(W.did).map((s) => ({ k: 'heat', x: s.x + .5, y: s.y + .5, c: s.fixed ? '#7dd3fc' : '#f97316', label: s.where + (s.fixed ? ' · quiet now: you fixed it' : ' · ' + s.n + (s.n === 1 ? ' call' : ' calls') + ' in 20 shifts') })); }
  if (!OVERLAYS.some((o) => o.k === 'heat')) OVERLAYS.push({ k: 'heat', name: 'Call heat', col: '#f97316', has: () => { const W = pc().W; return !!(W && spots(W.did).length); }, img, open, marks });
  if (!document.getElementById('chmCss')) { const st = document.createElement('style'); st.id = 'chmCss';
    st.textContent = '.chmCap{position:absolute;left:50%;bottom:12px;transform:translate(-50%,8px);max-width:min(92%,460px);padding:7px 12px;border-radius:9px;background:rgba(6,10,18,.88);border:1px solid rgba(125,211,252,.55);color:#e0f2fe;font:600 13px/1.3 "Meridian Text",system-ui,sans-serif;text-align:center;opacity:0;transition:opacity .35s,transform .35s;pointer-events:none;z-index:3}.chmCap.on{opacity:1;transform:translate(-50%,0)}@media (prefers-reduced-motion:reduce){.chmCap{transition:none}}';
    document.head.appendChild(st); }
  return { spots, img, open, marks, get anim() { return A; } };
}

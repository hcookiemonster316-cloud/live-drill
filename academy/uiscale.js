// One HUD scale for desktop screens (desktop recs 174, 175, 211). The HUD used two fixed zoom steps (1.16 over 1100 px,
// 1.3 over 1600) on a partial list of panels, so at 2560x1440 it was the size it was at 1920, and the Cases panel, the
// goals and the minimap stayed small beside a larger radio. Now one number, --ui, scales every HUD panel together:
//   --ui = clamp(1, min(width / 1280, height / 720) * 0.92, 2) x the player's Interface scale (80 to 150%),
// never so large that the HUD's own room shrinks under 1100 x 620 (where the layout tests prove it fits).
// Loop: it frames the street you drive and the call you take on any screen. Reads the settings (S.cfg.uiScale) and the
// window; feeds the HUD layout (index.html's zoom list) and placeOrders, which divides by the zoom it reads.
// Cheap: computed on resize and when the setting changes, one custom property, nothing per frame.
export function installUiScale(H) {
  const root = document.documentElement; let last = '';
  const hover = () => { try { return matchMedia('(hover:hover)').matches; } catch (e) { return false; } };
  function value() {
    const w = innerWidth, h = innerHeight; if (!hover() || w < 1100 || h < 600) return 1;
    const user = Math.max(.8, Math.min(1.5, parseFloat(H.S.cfg && H.S.cfg.uiScale) || 1));
    const auto = Math.max(1, Math.min(2, Math.min(w / 1280, h / 720) * .92));
    return Math.max(.8, Math.min(auto * user, w / 1100, h / 620));
  }
  // ultrawide framing (desktop rec 177): wider than 2.1:1, the HUD sits inside a centred 16:9 frame (2560 wide at 1440
  // tall) so the clock and the ID card stay near the street you're watching; the world still fills the screen. Settings
  // > HUD on wide screens: Screen edges puts it back. --fxu is the frame's inset in the HUD's own zoomed px.
  let lastF = '';
  function frame(v) { const w = innerWidth, h = innerHeight, on = hover() && w / h > 2.1 && !(H.S.cfg && H.S.cfg.hudEdge), fx = on ? Math.round((w - h * 16 / 9) / 2) : 0, k = on + '|' + fx + '|' + v; if (k === lastF) return false; lastF = k;
    document.body.classList.toggle('hudFrame', on); root.style.setProperty('--fxu', (on ? (fx / v).toFixed(1) : 0) + 'px'); return true; }
  function apply() { const v = value().toFixed(3), fr = frame(+v); if (v === last && !fr) return; last = v; root.style.setProperty('--ui', v); try { H.changed && H.changed(+v); } catch (e) {} }
  // the story column (desktop rec 176): on a wide screen (1760 px and up, 16:9 or wider, a mouse) the Cases panel, the
  // radio log, the shift orders and the goals stop floating over the street in separate boxes: they stack in one 340 px
  // column on the right under the minimap (navy glass, lit from the upper left), which scrolls on its own, and the camera
  // keeps you in the middle of the street that's left (game.js reads body.dataset.cx). The panels move into the column
  // (the same way the phone HUD gathers its chips), so each keeps its own markup and listeners. Checked on resize only.
  const COLQ = ['qTrack', 'radio', 'orders', 'goalHud']; let col = null;
  function column() { const w = innerWidth, h = innerHeight, on = hover() && w >= 1760 && w / h >= 1.76 && !document.body.classList.contains('phHud'); const B = document.body;
    if (on && on === B.classList.contains('wideCol')) { const cw = Math.round(Math.min(340, w / 6 - 12)); B.style.setProperty('--colW', cw + 'px'); B.dataset.cx = String(Math.round(cw / 2)); return; } if (on === B.classList.contains('wideCol')) return; B.classList.toggle('wideCol', on); const cw = Math.round(Math.min(340, w / 6 - 12)); B.style.setProperty('--colW', cw + 'px'); B.dataset.cx = on ? String(Math.round(cw / 2)) : ''; /* 340 px, but never into the street's centre two-thirds */
    if (on) { if (!col) { col = document.createElement('div'); col.id = 'hCol'; col.className = 'hCol'; col.setAttribute('aria-label', 'Radio, orders and cases'); B.appendChild(col); } COLQ.forEach((id) => { const e = document.getElementById(id); if (e && e.parentNode !== col) { e.style.top = ''; col.appendChild(e); } }); col.hidden = false; colTop(); watch(); }
    else if (col) { [...col.children].forEach((e) => B.insertBefore(e, col)); col.hidden = true; } }
  function colTop() { if (!col || col.hidden) return; const z = parseFloat(getComputedStyle(col).zoom) || 1; let b = 0; ['hExp', 'mini'].forEach((id) => { const e = document.getElementById(id) || document.querySelector('.' + id); if (e && e.getClientRects().length) b = Math.max(b, e.getBoundingClientRect().bottom); }); col.style.top = Math.round(((b || 320) + 10) / z) + 'px'; col.style.maxHeight = Math.round((innerHeight - (b || 320) - 18) / z) + 'px'; } /* as tall as its panels, never past the screen */
  let RO = null; const watch = () => { if (RO || typeof ResizeObserver !== 'function') return; RO = new ResizeObserver(() => colTop()); ['hExp', 'mini'].forEach((id) => { const e = document.getElementById(id) || document.querySelector('.' + id); if (e) RO.observe(e); }); document.querySelectorAll('.hTop > *').forEach((e) => RO.observe(e)); }; /* the minimap and the status card settle after boot: the column follows them, no polling */
  addEventListener('resize', () => { column(); colTop(); }); setTimeout(() => { column(); if (col && !col.hidden) watch(); }, 0);
  addEventListener('resize', apply); apply();
  return { apply, get value() { return +last || 1; } };
}

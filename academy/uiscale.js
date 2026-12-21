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
  function apply() { const v = value().toFixed(3); if (v === last) return; last = v; root.style.setProperty('--ui', v); try { H.changed && H.changed(+v); } catch (e) {} }
  addEventListener('resize', apply); apply();
  return { apply, get value() { return +last || 1; } };
}

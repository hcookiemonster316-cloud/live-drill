// The words follow the hands (desktop rec 10, mobile rec 26): a phone hears "tap", a mouse hears "click". The last
// pointer used decides; before any input, the device's main pointer does. Only interface lines go through tapw():
// instructions inside quiz questions and facts ("tap the brakes") are about the real world and never change.
// Loop: all of it (how the game talks to you). Reads pointer events; feeds the HUD, the cards and the coach.
let last = null; try { addEventListener('pointerdown', (e) => { last = e.pointerType === 'mouse' ? 'mouse' : e.pointerType === 'pen' ? 'touch' : 'touch'; }, { capture: true, passive: true }); } catch (e) {}
export const mouseNow = () => (last ? last === 'mouse' : (() => { try { return !matchMedia('(pointer:coarse)').matches; } catch (e) { return false; } })());
export const tapw = (s) => (mouseNow() ? String(s).replace(/\b([Tt])ap(s|ped|ping)?\b/g, (m, t, x) => (t === 'T' ? 'Click' : 'click') + (x === 's' ? 's' : x === 'ped' ? 'ed' : x === 'ping' ? 'ing' : '')) : s);

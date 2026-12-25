// The words follow the hands (desktop rec 10, mobile rec 26): a phone hears "tap", a mouse hears "click". The last
// pointer used decides; before any input, the device's main pointer does. Only interface lines go through tapw():
// instructions inside quiz questions and facts ("tap the brakes") are about the real world and never change.
// Loop: all of it (how the game talks to you). Reads pointer events; feeds the HUD, the cards and the coach.
// The keyboard counts too (desktop rec 461): after a key press, "Tap again to leave" reads "Press Esc again to leave"
// (Esc is how a keyboard leaves) and any other "Tap again" reads "Press again" (Enter on the same button).
let last = null, keys = false; try { addEventListener('pointerdown', (e) => { keys = false; last = e.pointerType === 'mouse' ? 'mouse' : e.pointerType === 'pen' ? 'touch' : 'touch'; }, { capture: true, passive: true }); addEventListener('keydown', (e) => { if (e.isTrusted && !/^(Shift|Control|Alt|Meta|CapsLock|Unidentified)$/.test(e.key)) keys = true; }, { capture: true, passive: true }); } catch (e) {}
export const keysNow = () => keys;
export const mouseNow = () => (last && !keys ? last === 'mouse' : (() => { try { return !matchMedia('(pointer:coarse)').matches; } catch (e) { return false; } })());
const keyw = (s) => String(s).replace(/\b[Tt]ap again to leave\b/g, 'Press Esc again to leave').replace(/\b([Tt])ap again\b/g, (m, t) => (t === 'T' ? 'P' : 'p') + 'ress again');
export const tapw = (s0) => { const s = keys ? keyw(s0) : String(s0); return mouseNow() ? s.replace(/\b([Tt])ap(s|ped|ping)?\b/g, (m, t, x) => (t === 'T' ? 'Click' : 'click') + (x === 's' ? 's' : x === 'ped' ? 'ed' : x === 'ping' ? 'ing' : '')) : s; };

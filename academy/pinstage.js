// Map pins come back one system at a time (satisfaction 208, polish27). On a new career the guided first shift shows
// only the goal's pins (onboard.js __pcFT). When it ends, the rest used to return in one frame: nine pins and two
// event labels at once. Now each kind of pin waits until its system is useful (UNLOCKS.md, "Map pins") and the kinds
// come out one at a time, at least GAP seconds of play apart, each fading in over a second where you're looking.
// A pin near the gold arrow's target always shows: the objective never points at nothing.
// Loaded lazily by uistage.js (pins.js is the player's own map pins; this is the staging of the game's pins); game.js asks self.__pcPin(txt, col, sx, sy) before a pin, ring or tag draws
// (0 = not yet, else the alpha to draw at). Careers from before this, and test saves without uiStage, never stage.
import { TICONS } from './touch.js';
const GAP = 30, FIRST = 20, FADE = 1200;
const calls = (S) => S.calls || 0;
// each kind: what it draws (pin text and colour, or a ring or tag colour) and when it becomes useful
export const PIN_GROUPS = [
  { k: 'talk', when: () => true, m: (t, c) => t === '💬' || t === '💛' },
  { k: 'life', when: () => true, m: (t, c) => (t === '🚔' && c === '#1e40af') || (t === '🔍' && c === '#64748b') || (t === '🏠' && c === '#16a34a') || t === '🧒' || (t === '💡' && c === '#eab308') || (!t && c === '#e2e8f0') },
  { k: 'help', when: (S) => calls(S) >= 1, m: (t, c) => t === '?' && c === '#f5b800' },
  { k: 'facts', when: (S) => calls(S) >= 1, m: (t) => t === '📖' },
  { k: 'field', when: (S) => calls(S) >= 1, m: (t, c) => c === '#a855f7' && (t === '!' || !t) },
  { k: 'stops', when: (S) => calls(S) >= 2, m: (t, c) => (t === '!' && (c === '#ef4444' || c === '#2563eb')) || (!t && c === '#fecaca') },
  { k: 'touch', when: (S) => calls(S) >= 2, m: (t, c) => (t && TICONS.has(t)) || (!t && c === '#fef3c7') },
  { k: 'events', when: (S) => calls(S) >= 2, m: (t, c) => c === '#ec4899' || (!t && c === '#fbcfe8') },
  { k: 'academy', when: (S) => calls(S) >= 2, m: (t) => t === '🏋️' || t === '🎖️' || t === '💈' || t === '👔' },
  { k: 'explore', when: (S) => calls(S) >= 3, m: (t, c) => t === '🔭' || (c === '#fbbf24' && t === '✦') },
  { k: 'rumor', when: (S) => calls(S) >= 3, m: (t, c) => t === '👂' || (t === '?' && c === '#fde68a') }
];
export function installPinStage(H) {
  const S = H.S, KEY = new Map(), T0 = {}; let wait = FIRST, tgt = null, tgtT = 0;
  const groupOf = (t, c) => { const key = t + '\u0001' + c; let g = KEY.get(key); if (g === undefined) { g = PIN_GROUPS.find((q) => q.m(t, c)); g = g ? g.k : null; if (KEY.size > 400) KEY.clear(); KEY.set(key, g); } return g; };
  function ask(t, c, sx, sy) { const g = groupOf(t || '', c); if (!g) return 1; if (S.pinSeen[g]) { const f = T0[g] ? (performance.now() - T0[g]) / FADE : 1; return f >= 1 ? 1 : Math.max(.05, f); }
    if (tgt && sx != null && Math.abs(tgt[0] - sx) < 40 && sy < tgt[1] + 12 && sy > tgt[1] - 100) return 1; /* the spot itself: its pin and tag sit up to ~90 px above it */ return 0; }
  const staged = () => S.pinStage === 1 || (S.pinStage == null && S.uiStage === 1 && !S.tutDone);
  function done() { S.pinStage = 0; H.saveS(); self.__pcPin = null; }
  function busy() { const d = document.getElementById('dlg'), m = document.getElementById('modal'); return (d && !d.hidden) || (m && !m.hidden) || document.body.classList.contains('cine') || !!self.__pcHold; }
  function tick(dt) {
    if (!staged()) { if (self.__pcPin) self.__pcPin = null; return; }
    if (S.pinStage == null) { S.pinStage = 1; H.saveS(); }
    S.pinSeen = S.pinSeen || {}; self.__pcPin = ask;
    tgtT -= dt; if (tgtT <= 0) { tgtT = .5; const p = self.__pc, g = p && p.guideTarget && p.guideTarget(); tgt = g && p.isoXY ? p.isoXY(g.x, g.y) : null; }
    if (self.__pcFT || !S.tutDone) { wait = FIRST; return; } // the guided shift has its own rule (only the goal's pins)
    if (wait > 0) { wait -= dt; return; }
    if (busy()) return; // a new kind comes out where you can see it, not behind a card
    const g = PIN_GROUPS.find((q) => !S.pinSeen[q.k]); if (!g) return done();
    if (!g.when(S)) return;
    S.pinSeen[g.k] = 1; T0[g.k] = performance.now(); H.saveS(); wait = GAP;
    if (PIN_GROUPS.every((q) => S.pinSeen[q.k])) setTimeout(done, FADE + 100);
  }
  const start = () => { S.pinStage = 1; S.pinSeen = {}; };
  return { tick, start, ask, groupOf, staged };
}

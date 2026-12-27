// Button glyphs for the pad in use (desktop rec 145). Loaded by polish.js when a gamepad connects. The first press on the
// pad turns the keyboard caps into pad glyphs (within the next poll, 10 a second), and any key or mouse press turns them
// back: the act button wears A, the focused choice in a talk or a quiz wears A where its number or letter was (the others
// go blank, since the pad moves with the D-pad), the Menu button wears Start, and the other action-bar caps, which have
// no pad button, step aside. A PlayStation pad (vendor 054c) gets its own shapes: cross, and Options. Every glyph is drawn
// here as a small vector (no font, no icon set).
const svg = (s) => 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">' + s + '</svg>') + '")';
const RING = (c) => '<circle cx="10" cy="10" r="8.6" fill="#0d1117" stroke="' + c + '" stroke-width="1.8"/>';
const G = {
  xbox: { a: svg(RING('#3ddc84') + '<path d="M6.8 14.2 10 5.8l3.2 8.4M8 11.3h4" fill="none" stroke="#3ddc84" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>'), start: svg('<rect x="2.5" y="4.5" width="15" height="11" rx="3" fill="#0d1117" stroke="#cbd5e1" stroke-width="1.4"/><path d="M6.5 8h7M6.5 10h7M6.5 12h7" stroke="#cbd5e1" stroke-width="1.3" stroke-linecap="round"/>') },
  ps: { a: svg(RING('#7aa7ff') + '<path d="m6.6 6.6 6.8 6.8m0-6.8-6.8 6.8" stroke="#7aa7ff" stroke-width="1.9" stroke-linecap="round"/>'), start: svg('<rect x="2.5" y="4.5" width="15" height="11" rx="3" fill="#0d1117" stroke="#cbd5e1" stroke-width="1.4"/><path d="M6.5 8h7M6.5 10h7M6.5 12h7" stroke="#cbd5e1" stroke-width="1.3" stroke-linecap="round"/>') }
};
const CSS = 'body.padOn .hBot button[data-k]:not(#bPause)::after{display:none}' +
  'body.padOn .hBot #bPause[data-k]::after{content:"";width:16px;height:16px;padding:0;border:0;left:4px;right:auto;background:var(--padStart) center/contain no-repeat}' +
  'body.padOn #actBtn::before{content:"";position:absolute;left:-5px;top:-5px;width:22px;height:22px;background:var(--padA) center/contain no-repeat;z-index:3;pointer-events:none}' +
  'body.padOn .kk{color:transparent!important;background:rgba(201,210,220,.1)!important}' +
  'body.padOn button:focus .kk{background:var(--padA) center/contain no-repeat!important}';
export function installPadGlyph(H) {
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const B = document.body.classList; let kind = '', prev = '';
  const set = (on, k) => { if (on && k !== kind) { kind = k; document.body.style.setProperty('--padA', G[k].a); document.body.style.setProperty('--padStart', G[k].start); } if (on !== B.contains('padOn')) B.toggle('padOn', on); };
  const off = () => set(false); addEventListener('keydown', (e) => { if (e.isTrusted) off(); }, true); addEventListener('mousedown', off, true);
  const poll = () => { let gp = null; try { gp = [...(navigator.getGamepads ? navigator.getGamepads() : [])].find((g) => g && g.connected); } catch (e) {} if (!gp) return;
    const sig = gp.buttons.map((b) => (b && b.pressed ? 1 : 0)).join('') + gp.axes.map((v) => (Math.abs(v) > .5 ? 1 : 0)).join(''); if (sig !== prev) { const any = /1/.test(sig); prev = sig; if (any) set(true, /054c/i.test(gp.id) ? 'ps' : 'xbox'); } };
  setInterval(poll, 100);
  return { get on() { return B.contains('padOn'); }, get kind() { return kind; }, poll };
}

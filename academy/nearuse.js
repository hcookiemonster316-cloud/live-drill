// Interact with the nearest thing (desktop rec 33). The use key used to tap the exact tile you stood on, so it only
// worked on top of someone. Now it takes the nearest thing you can use within 2.2 tiles (the call, a regular, a door,
// a plaque, anyone with a question), and with a mouse and keyboard a small prompt above it says what the key will do
// ("E  Talk to Ezra Quinn") before you press it.
// Loop: drive the city, take a call. Reads the people, doors and the call from game.js; feeds the same tap the mouse
// uses, so every talk, door and call opens exactly as a click would. Cheap: the prompt is checked five times a second,
// over a handful of nearby things, and the element moves only when its target or spot changes.
export function installNearUse(H) {
  const R = 2.2; let el = null, cur = null, lastK = '';
  function pick() { const P = H.P(); if (!P) return null; let best = null, bd = R; const add = (x, y, label, pri) => { const d = Math.hypot(x - P.x, y - P.y) - (pri || 0); if (d < bd) { bd = d; best = { x, y, label }; } };
    for (const o of H.cands()) add(o[0], o[1], o[2], o[3]); return best; }
  function use() { const t = pick(); if (t) H.tapAt(t.x, t.y); else { const P = H.P(); if (P) H.tapAt(P.x, P.y); } }
  const fine = () => { try { return matchMedia('(pointer:fine)').matches; } catch (e) { return false; } };
  function tick() { if (document.hidden) return; const ok = fine() && H.free(); const t = ok ? pick() : null;
    if (!t) { if (el && !el.hidden) el.hidden = true; cur = null; return; }
    if (!el) { el = document.createElement('div'); el.className = 'usePrompt'; el.setAttribute('aria-hidden', 'true'); document.body.appendChild(el); }
    const k = H.key().toUpperCase() + '|' + t.label; if (k !== lastK) { lastK = k; el.innerHTML = '<kbd>' + H.esc(H.key().toUpperCase()) + '</kbd> ' + H.esc(t.label); }
    const s = H.toScreen(t.x, t.y); el.style.transform = 'translate(' + Math.round(s[0]) + 'px,' + Math.round(s[1] - 62) + 'px) translateX(-50%)'; if (el.hidden) el.hidden = false; cur = t; }
  setInterval(tick, 200);
  return { pick, use, get cur() { return cur; } };
}

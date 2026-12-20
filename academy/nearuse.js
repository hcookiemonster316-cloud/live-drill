// Interact with the nearest thing (desktop rec 33). The use key used to tap the exact tile you stood on, so it only
// worked on top of someone. Now it takes the nearest thing you can use within 2.2 tiles (the call, a regular, a door,
// a plaque, anyone with a question), and with a mouse and keyboard a small prompt above it says what the key will do
// ("E  Talk to Ezra Quinn") before you press it.
// Loop: drive the city, take a call. Reads the people, doors and the call from game.js; feeds the same tap the mouse
// uses, so every talk, door and call opens exactly as a click would. Cheap: the prompt is checked five times a second,
// over a handful of nearby things, and the element moves only when its target or spot changes.
export function installNearUse(H) {
  const R = 2.2; let el = null, cur = null, lastK = '';
  function pick() { const P = H.P(); if (!P) return null; let best = null, bd = R; const add = (x, y, label, pri, fn) => { const d = Math.hypot(x - P.x, y - P.y) - (pri || 0); if (d < bd) { bd = d; best = { x, y, label, fn }; } };
    for (const o of H.cands()) add(o[0], o[1], o[2], o[3], o[4]); return best; }
  function use() { const t = pick(); if (t && t.fn) t.fn(); else if (t) H.tapAt(t.x, t.y); /* the thing itself, not whatever a tap at that spot finds first */ else { const P = H.P(); if (P) H.tapAt(P.x, P.y); } }
  const fine = () => { try { return matchMedia('(pointer:fine)').matches; } catch (e) { return false; } };
  function tick() { if (document.hidden) return; const ok = fine() && H.free(); const t = ok ? pick() : null;
    if (!t) { if (el && !el.hidden) el.hidden = true; cur = null; return; }
    if (!el) { el = document.createElement('div'); el.className = 'usePrompt'; el.setAttribute('aria-hidden', 'true'); document.body.appendChild(el); }
    const k = H.key().toUpperCase() + '|' + t.label; if (k !== lastK) { lastK = k; el.innerHTML = '<kbd>' + H.esc(H.key().toUpperCase()) + '</kbd> ' + H.esc(t.label); }
    const s = H.toScreen(t.x, t.y); el.style.transform = 'translate(' + Math.round(s[0]) + 'px,' + Math.round(s[1] - 62) + 'px) translateX(-50%)'; if (el.hidden) el.hidden = false; cur = t;
    /* never on top of the HUD: a prompt that would cover a panel waits until the street under it is clear */ const r = el.getBoundingClientRect(); if (HUDQ.some((q) => [...document.querySelectorAll(q)].some((e) => { if (e.hidden || !e.offsetParent) return false; const b = e.getBoundingClientRect(); return b.width && r.right > b.left && r.left < b.right && r.bottom > b.top && r.top < b.bottom; }))) el.hidden = true; }
  const HUDQ = ['.hTop > *', '.hBot', '#radio', '#orders', '#goalHud', '#qTrack', '#objBar', '#callCard', '.mini', '#toast', '.banner', '.trToast', '#hChips', '.offHud', '.carHud', '.ptt', '.hExp', '.zoom', '.abil'];
  setInterval(() => { try { tick(); } catch (e) {} }, 200); /* never throws on a page whose HUD is gone (tests replace the page) */
  // a mouse click on the street answers where you clicked (desktop rec 95): a gold ring that settles on the spot you'll
  // walk to and a soft tick, or a red cross and a low knock when there's no way there
  function mark(x, y, ok) { const s = H.toScreen(x, y), el = document.createElement('i'); el.className = 'goMark' + (ok ? '' : ' no'); el.style.left = Math.round(s[0]) + 'px'; el.style.top = Math.round(s[1] + 20) + 'px'; document.body.appendChild(el); setTimeout(() => el.remove(), 760); if (H.beep) { if (ok) H.beep(720, .03, 'triangle', .02); else { H.beep(150, .09, 'sine', .05); H.beep(110, .12, 'sine', .04, .06); } } }
  return { pick, use, mark, get cur() { return cur; } };
}

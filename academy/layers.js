// One Esc, one layer (desktop rec 35; the phone's Back reaches it through backnav.js, the gamepad's B through polish.js).
// The layer stack is what is on screen: every open overlay, ordered by its stacking order (z-index, then page order).
// Esc pops the top one and nothing under it: a card or a menu through its own Close / Done / Back button (so whatever it
// was waiting for still runs), the comms panel, a lore card, a title card, the pause menu, Settings back to the pause
// menu. Layers that own their keys (the dialogue with its log and Leave, a cutscene's skip, the full map, the mini-games,
// the photo board, the credits, the veil) keep their own Esc: the stack only makes sure nothing under them answers too.
// A card that needs an answer keeps it (Esc does nothing there). With nothing open, Esc falls through to the pause menu.
// Loop: every interaction can be walked away from the same way. Reads the screen, feeds the pause menu and backnav.
// Cost: runs only on Esc / Back; nothing per frame. It listens last among the layers' own handlers: anything that takes Esc
// itself (capture listeners, a search field's own listener) has already answered and stopped it.
const OWN = '#dlg, .brief, .fmap, .backV, .rplG, .flareG, .perG, .stopC, .footG, .flPick, .tdirG, .photoG, .gradCred, .introCine, .endCareer';
const MINE = '#modal, #fe, #quick, .lorePop, .tCard';
const CLOSE_T = /^\s*(✕|×|‹)?\s*(close|done|back|not now|later|cancel|resume|hit the street|back to patrol|got it|skip)\b/i;
export function installLayers(H) {
  const shown = (el) => { if (!el || el.hidden || !el.isConnected || el.closest('[hidden]')) return false; const cs = getComputedStyle(el); return cs.display !== 'none' && cs.visibility !== 'hidden' && el.getClientRects().length > 0; };
  const zOf = (el) => { for (let e = el; e && e !== document.body; e = e.parentElement) { const v = parseInt(getComputedStyle(e).zIndex, 10); if (!isNaN(v)) return v; } return 0; };
  // what is open, bottom first
  function stack() { const out = []; document.querySelectorAll(OWN + ',' + MINE).forEach((el) => { if (shown(el)) out.push(el); });
    return out.map((el) => [el, zOf(el)]).sort((a, b) => a[1] - b[1] || (a[0].compareDocumentPosition(b[0]) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1)).map((x) => x[0]); }
  // a layer's own way out: its close button by id, then by label
  function closer(el) { const id = el.querySelector('#mClose, #mDone, #setBack, #ksBack, #chX, [data-a="ok"], .feBtns [id$="Back"]'); if (id && shown(id)) return id;
    return [...el.querySelectorAll('button, [role="button"]')].find((b) => shown(b) && !b.disabled && (CLOSE_T.test(b.textContent || '') || /^close$/i.test(b.getAttribute('aria-label') || ''))) || null; }
  const name = (el) => el.id ? '#' + el.id : '.' + String(el.className).split(' ')[0];
  // pops the top layer: returns what it did ('own' when the layer keeps its own Esc, null when nothing is open)
  function pop() {
    const st = stack(), top = st[st.length - 1];
    if (!top) { if (H.photo && H.photo()) { H.photoExit(); return 'photo'; } return null; }
    if (top.matches(OWN)) return 'own';
    if (top.id === 'fe') { if (H.pauseOpen && H.pauseOpen()) { H.pauseClose(); return '#fe pause'; } if (/\bboot\b/.test(top.className)) return 'own'; const b = closer(top); if (b) { b.click(); return '#fe'; } return 'kept'; }
    if (top.id === 'quick') { top.hidden = true; return '#quick'; }
    if (top.classList.contains('tCard')) { top.click(); return '.tCard'; }
    const b = closer(top); if (b) { b.click(); return name(top); } return 'kept'; /* a card that needs an answer keeps it */
  }
  addEventListener('keydown', (e) => { if (e.key !== 'Escape' || e.defaultPrevented) return; const r = pop(); LAST.r = r;
    if (r && r !== 'own') { e.preventDefault(); e.stopImmediatePropagation(); if (H.sound) H.sound(r === 'kept' ? 'no' : 'back'); } }); /* bubble phase on window: a panel or a field that handles its own Esc (the cuffs, a mini-game, a search box) answers first and stops it; this runs before the street's own listeners (registered later) */
  const LAST = { r: null };
  return { stack: () => stack().map(name), pop, get last() { return LAST.r; } };
}

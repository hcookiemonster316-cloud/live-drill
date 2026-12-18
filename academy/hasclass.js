// Body state classes (smoothness rec 393). The stylesheet used about twenty page-wide :has() rules anchored on body
// (body:has(#modal:not([hidden])) ...): every DOM change anywhere, including the HUD's text many times a second, could
// make the browser re-check them. Instead one observer watches the few elements those rules asked about and keeps a
// class on <body> for each state; the rules read the classes. Loop: none (layout only). Reads the HUD's own elements;
// feeds the stylesheet (dialogue, call card, modal, menus, toasts).
const STATES = [
  ['dlgOn', '.dlg.on'], ['tCardOn', '.tCard'], ['dlgOpen', '#dlg:not([hidden])'], ['carHudOn', '#carHud:not([hidden])'],
  ['quickOpen', '#quick:not([hidden])'], ['fmapOn', '.fmap'], ['pauseBgOn', '.fe.pauseBg:not([hidden])'], ['menuBgOn', '.fe.menuBg:not([hidden])'],
  ['modalOpen', '#modal:not([hidden])'], ['callCardOn', '#callCard:not([hidden])'], ['recapOn', '.recap']];
export function installBodyStates() {
  const b = document.body; let queued = false;
  const sync = () => { queued = false; for (const [c, sel] of STATES) { const on = !!document.querySelector(sel); if (b.classList.contains(c) !== on) b.classList.toggle(c, on); } };
  // a batch of changes costs one check of eleven selectors, after the batch (never during it)
  const kick = () => { if (!queued) { queued = true; queueMicrotask(sync); } };
  new MutationObserver((ms) => { for (const m of ms) { if (m.type === 'attributes' || m.target === b || (m.target.nodeType === 1 && m.target.matches && m.target.matches('.fe, .tCard, .recap, .fmap, #modal, #dlg, #quick, #callCard, #carHud'))) { kick(); return; } for (const n of m.addedNodes) if (n.nodeType === 1) { kick(); return; } for (const n of m.removedNodes) if (n.nodeType === 1) { kick(); return; } } })
    .observe(b, { subtree: true, childList: true, attributes: true, attributeFilter: ['hidden', 'class'] });
  // the text-size classes also size the root (html:has(body.ts-l) before)
  new MutationObserver(() => { const r = document.documentElement.classList; r.toggle('ts-l', b.classList.contains('ts-l')); r.toggle('ts-xl', b.classList.contains('ts-xl')); }).observe(b, { attributes: true, attributeFilter: ['class'] });
  sync(); { const r = document.documentElement.classList; r.toggle('ts-l', b.classList.contains('ts-l')); r.toggle('ts-xl', b.classList.contains('ts-xl')); }
}

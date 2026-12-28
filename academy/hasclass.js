// Body state classes (smoothness rec 393). The stylesheet used about twenty page-wide :has() rules anchored on body
// (body:has(#modal:not([hidden])) ...): every DOM change anywhere, including the HUD's text many times a second, could
// make the browser re-check them. Instead one observer watches the few elements those rules asked about and keeps a
// class on <body> for each state; the rules read the classes. Loop: none (layout only). Reads the HUD's own elements;
// feeds the stylesheet (dialogue, call card, modal, menus, toasts).
const STATES = [
  ['dlgOn', '.dlg.on'], ['tCardOn', '.tCard'], ['dlgOpen', '#dlg:not([hidden])'], ['carHudOn', '#carHud:not([hidden])'],
  ['quickOpen', '#quick:not([hidden])'], ['fmapOn', '.fmap'], ['pauseBgOn', '.fe.pauseBg:not([hidden])'], ['menuBgOn', '.fe.menuBg:not([hidden])'],
  ['modalOpen', '#modal:not([hidden])'], ['callCardOn', '#callCard:not([hidden])'], ['recapOn', '.recap'], ['rptOn', '.rpt'], /* the incident report sheet (polish28: the radio card sat over its header) */
  // the phone notification lane (owner's phone report, 2026-12-20): a banner or trophy up, or a toast in the lane
  ['laneCard', '#banner:not([hidden]):not(.bow), #trToast.in'], ['laneToast', '#toast:not([hidden]):not(.low)'], ['laneTalk', '.ctChip, .carTalk:not([hidden])']];
export const ST = { batches: 0, syncs: 0 }; // counts for the speed probe
export function installBodyStates() {
  const b = document.body; let queued = false;
  const sync = () => { queued = false; ST.syncs++; for (const [c, sel] of STATES) { const on = !!document.querySelector(sel); if (b.classList.contains(c) !== on) b.classList.toggle(c, on); } };
  // a batch of changes costs one check of eleven selectors, after the batch (never during it)
  const kick = () => { if (!queued) { queued = true; queueMicrotask(sync); } };
  // only changes that can flip a state wake it (this pass, 2026-12-20): a class or hidden change on one of the watched
  // elements, or a watched element added or removed. It used to check all thirteen selectors after any attribute change
  // or any element added anywhere in the page, and the HUD rewrites its text and chips many times a second.
  const SEL = '.fe, .tCard, .recap, .rpt, .fmap, #modal, #dlg, #quick, #callCard, #carHud, #banner, #trToast, #toast, .ctChip, .carTalk';
  const hit = (n) => n.nodeType === 1 && (n.matches(SEL) || (n.firstElementChild && !!n.querySelector(SEL)));
  new MutationObserver((ms) => { ST.batches++; for (const m of ms) { if (m.type === 'attributes' ? m.target !== b && m.target.matches && m.target.matches(SEL) : (m.target.nodeType === 1 && m.target.matches && m.target.matches(SEL))) { kick(); return; } for (const n of m.addedNodes) if (hit(n)) { kick(); return; } for (const n of m.removedNodes) if (hit(n)) { kick(); return; } } })
    .observe(b, { subtree: true, childList: true, attributes: true, attributeFilter: ['hidden', 'class'] });
  // the text-size classes also size the root (html:has(body.ts-l) before)
  new MutationObserver(() => { const r = document.documentElement.classList; r.toggle('ts-l', b.classList.contains('ts-l')); r.toggle('ts-xl', b.classList.contains('ts-xl')); }).observe(b, { attributes: true, attributeFilter: ['class'] });
  sync(); { const r = document.documentElement.classList; r.toggle('ts-l', b.classList.contains('ts-l')); r.toggle('ts-xl', b.classList.contains('ts-xl')); }
}

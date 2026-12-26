// Accessibility, the rest (mechanics 500, polish14). Loaded by shift14.js; the rows are in Settings (settings.js).
// Nothing per frame: listeners, one observer for the fact ping, and a wrap on the cue list.
//  454  Look closely: tap to toggle (as before) or hold. Held, it is on while V or the eye button is down, and off when
//       you let go. Nothing you can find changes.
//  455  a sound for every visual signal: with Sounds for signals on, the fact ping and a new thing to look into get a
//       short chime (the edge pulse already has its tone), and each is captioned when Sound captions are on.
//  465  story assist: in an investigation, a link your notes suggest that is wrong is cut for you, and the right one
//       glows (mechk.js reads S.cfg.storyAssist).
//  466  cuffing assist: a wider fit zone and pin (game.js cuffGame reads S.cfg.cuffAssist).
// Loop: every part of the loop, for every player. Reads Settings, Look closely, the fact ping and the cues; feeds
// nothing new.
import { MB } from './mechb.js';
const pc = () => (typeof window !== 'undefined' ? window.__pc : null);
export function install(H) {
  const P = pc(); if (!P || install.done) return; install.done = true; const S = H.S; S.cfg = S.cfg || {}; const stat = (k) => { try { H.stat(k); } catch (e) {} };
  // ---------- 454: hold for Look closely ----------
  const look = () => (P.ia && P.ia.LOOK) || null, key = () => { try { return (P.POL.keyOf('look') || 'v').toLowerCase(); } catch (e) { return 'v'; } };
  let held = false; const off = () => { const L = look(); if (held && L && L.on) { L.toggle(); stat('lookHoldOff'); } held = false; };
  addEventListener('keydown', (e) => { if (!S.cfg.lookHold || e.repeat || (e.key || '').toLowerCase() !== key()) return; setTimeout(() => { const L = look(); held = !!(L && L.on); }, 0); }); /* interact.js turns it on; we only remember that this press did */
  addEventListener('keyup', (e) => { if (S.cfg.lookHold && (e.key || '').toLowerCase() === key()) off(); });
  addEventListener('pointerdown', (e) => { if (!S.cfg.lookHold || !e.target.closest || !e.target.closest('.lookBtn')) return; e.preventDefault(); const L = look(); if (L && !L.on) { (P.ia.toggleLook || L.toggle)(); held = true; stat('lookHoldOn'); } else if (!L && P.ia && P.ia.loadLook) P.ia.loadLook().then((l) => { if (!l.on) { l.toggle(); held = true; } }); }, true);
  ['pointerup', 'pointercancel'].forEach((t) => addEventListener(t, () => { if (S.cfg.lookHold && held) off(); }, true));
  addEventListener('click', (e) => { if (S.cfg.lookHold && e.target.closest && e.target.closest('.lookBtn')) { e.preventDefault(); e.stopPropagation(); } }, true); /* held mode: the click that follows the release doesn't toggle it back */
  addEventListener('blur', () => { if (held) off(); });
  // ---------- 455: a chime for the signals that were only seen ----------
  let lastC = 0; function chime(kind, cap) { if (!S.cfg.sigSnd || !S.sound) return; const now = performance.now(); if (now - lastC < 1500) return; lastC = now; const b = MB.H && MB.H.beep; if (b) { if (kind === 'ping') { b(1320, .07, 'triangle', .018); b(1760, .09, 'triangle', .014, .07); } else { b(988, .06, 'sine', .018); b(1319, .08, 'sine', .014, .06); } }
    try { P.caption(cap); } catch (e) {} stat('sigSnd'); }
  new MutationObserver((ms) => { for (const m of ms) for (const n of m.addedNodes) if (n.classList && n.classList.contains('fPing')) chime('ping', '[soft chime: something you studied is here]'); }).observe(document.body, { childList: true });
  let wrapped = false; function wrapCues() { if (wrapped) return; const C = P.ia && P.ia.CUES; if (!C || !C.add) return; wrapped = true; const a0 = C.add.bind(C); C.add = (o) => { const had = (C.list || []).some((c) => c.id === o.id), r = a0(o); if (!had) chime('cue', '[chime: something to look into nearby]'); return r; }; }
  setInterval(() => { try { wrapCues(); } catch (e) {} }, 3000);
  const api = { off, chime, held: () => held }; window.__a14 = api; return api;
}

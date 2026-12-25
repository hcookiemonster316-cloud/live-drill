// rebind every key (desktop rec 78): every letter the street answers to is an action in ACTIONS, and Settings ›
// Controls can put any of them on another key. The game's own handlers keep listening for each action's default
// key; this layer, on the document's capture phase, turns the key you pressed into the default of the action you bound
// it to (keydown and keyup both, so a held movement key walks and stops) and swallows a default key that now belongs
// to nothing. Binding a key another action has swaps the two, so nothing is ever left without a key. Arrows, Enter,
// Space, Esc, Tab, F1 and the number keys stay where they are: they are the always-there fallback, and the choices in
// a conversation. The layer only works where the bindings mean something (the street, plus the conversation log in a
// conversation); with no custom bindings it does nothing at all (one property read a key press).
export const ACTIONS = [['up', 'Move up / gas', 'w', 'Moving'], ['down', 'Move down / brake', 's', 'Moving'], ['left', 'Move left / steer', 'a', 'Moving'], ['right', 'Move right / steer', 'd', 'Moving'],
  ['use', 'Talk / interact', 'e', 'On the street'], ['eye', 'Officer\'s eye', 'q', 'On the street'], ['look', 'Look closely', 'v', 'On the street'], ['car', 'In or out of the car', 'c', 'On the street'], ['me', 'Camera back to you', 'f', 'On the street'],
  ['radio', 'Radio log', 'r', 'Panels'], ['status', 'Available or busy', 'x', 'Panels'], ['map', 'City map', 'm', 'Panels'], ['locker', 'Locker', 'k', 'Panels'], ['journal', 'Field journal', 'j', 'Panels'], ['photo', 'Photo mode', 'p', 'Panels'], ['log', 'Conversation log', 'l', 'Panels'],
  ['again', 'Say again', 'g', 'A call comes in'], ['backup', 'Request backup', 'h', 'A call comes in']];
const TALK = { log: 1 }; // the actions that also work while a conversation is open
export const bindable = (k) => typeof k === 'string' && k.length === 1 && /[a-z;',./[\]\\`=-]/.test(k);
export function installKeyMap(H) {
  const S = H.S, DEF = {}; ACTIONS.forEach((a) => { DEF[a[0]] = a[2]; });
  const keyOf = (a) => { const c = (S.cfg.keys || {})[a]; return (bindable(c) ? c : DEF[a] || '').toLowerCase(); };
  // physical key -> the action it's bound to now
  let MAPK = '', MAP = null; const map = () => { const c = S.cfg.keys || {}, sig = JSON.stringify(c); if (sig === MAPK && MAP) return MAP; MAPK = sig; MAP = {}; ACTIONS.forEach(([a]) => { MAP[keyOf(a)] = a; }); return MAP; };
  const custom = () => { const c = S.cfg.keys; if (!c) return false; for (const a in c) if (bindable(c[a]) && c[a] !== DEF[a]) return true; return false; };
  const ctx = () => { const d = H.$('dlg'); if (d && !d.hidden) return 'talk'; const m = H.$('modal'), f = H.fe(), st = H.$('start'); if ((m && !m.hidden) || (f && !f.hidden) || (st && !st.hidden) || document.body.classList.contains('deOn') || document.querySelector('.tCard,.backV')) return null; return 'street'; };
  const layer = (e) => {
    if (!e.isTrusted || !S.cfg || !S.cfg.keys || e.ctrlKey || e.metaKey || e.altKey) return; const k = (e.key || '').toLowerCase(); if (!bindable(k)) return;
    if (e.target && e.target.closest && e.target.closest('input,textarea,select,[contenteditable]')) return; if (!custom()) return;
    const c = ctx(); if (!c) return; const M = map(), a = M[k], ok = (x) => x && (c === 'street' || TALK[x]);
    if (ok(a)) { if (DEF[a] === k) return; e.preventDefault(); e.stopImmediatePropagation(); (e.target || document.body).dispatchEvent(new KeyboardEvent(e.type, { key: DEF[a], code: e.code, repeat: e.repeat, shiftKey: e.shiftKey, bubbles: true, cancelable: true })); return; }
    const own = ACTIONS.find((x) => x[2] === k); if (ok(own && own[0])) { e.preventDefault(); e.stopImmediatePropagation(); } /* its default key, now bound to nothing here */ };
  document.addEventListener('keydown', layer, true); document.addEventListener('keyup', layer, true);
  // keyboard-only play (desktop rec 461): Enter with nothing focused presses the screen's main button, where a screen
  // has one and nothing else would take the key (the start screen's Start roll call; the frame around it re-renders
  // and drops focus)
  const MAIN = ['#start:not([hidden]) #stGo:not([disabled])', '#ring.on [data-r]', '.promo .promoBox button', '.tCard'];
  // a talk that's said its last line and waits on Leave (a contact offer beside it): Space or Enter walks on, as the
  // box itself would on any other line (Esc still walks away anywhere)
  addEventListener('keydown', (e) => { if ((e.key !== ' ' && e.key !== 'Enter') || e.repeat) return; const d = document.getElementById('dlg'); if (!d || d.hidden || d.onclick || (document.activeElement && document.activeElement !== document.body)) return; const m = document.getElementById('modal'); if (m && !m.hidden) return; if (d.querySelector('.dlgOpts [data-k]:not([disabled])')) return; const lv = d.querySelector('.dlgLeave'); if (lv && lv.offsetParent) { e.preventDefault(); lv.click(); } });
  // a card's sentence choices (the incident report and other choice cards built as .dlgOpts) take the number keys too
  addEventListener('keydown', (e) => { if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || !/^[1-9]$/.test(e.key) || (e.target && e.target.closest && e.target.closest('input,textarea,select'))) return; const m = document.getElementById('modal'); if (!m || m.hidden) return; const bs = [...m.querySelectorAll('.dlgOpts button:not([disabled])')].filter((x) => x.offsetParent); const b = bs[+e.key - 1]; if (b) { e.preventDefault(); b.click(); } });
  // the scene ring's ways in take the number keys (1 Make contact, 2 Assess, 3 ID, 4 Backup), as a conversation's choices do
  addEventListener('keydown', (e) => { if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || !/^[1-9]$/.test(e.key) || (e.target && e.target.closest && e.target.closest('input,textarea,select'))) return; const r = document.getElementById('ring'); if (!r || r.hidden || !r.classList.contains('on')) return; const d = document.getElementById('dlg'), m = document.getElementById('modal'); if ((d && !d.hidden) || (m && !m.hidden)) return; const b = r.querySelectorAll('[data-r]')[+e.key - 1]; if (b) { e.preventDefault(); b.click(); } });
  addEventListener('keydown', (e) => { if (e.key !== 'Escape' || e.repeat) return; const pb = document.querySelector('.promo .promoBox button'); if (pb && pb.offsetParent) { e.preventDefault(); e.stopImmediatePropagation(); pb.click(); } }, true); /* the promotion card: Esc carries on, before anything behind it hears the key */
  addEventListener('keydown', (e) => { if ((e.key !== 'Enter' && e.key !== ' ') || e.repeat || (document.activeElement && document.activeElement !== document.body)) return; for (const q of MAIN) { if (e.key === ' ' && q.indexOf('#ring') !== 0 && q !== '.tCard') continue; const b = document.querySelector(q); if (b && b.offsetParent) { e.preventDefault(); b.click(); return; } } });
  // A card that redraws itself keeps the keyboard's place (desktop rec 461): the locker's tabs and slots, a slot's pick
  // list and the case file's pin flow all rebuild the card on Enter. On the keyboard, focus goes back to the control
  // with the same data (the tab you pressed), or, when that control is gone, to what the new card asks you to pick
  // (the questions a pin can answer, a slot's items). A mouse or a touch turns it off until the next key.
  { let kb = false, sig = null; const sigOf = (el) => { if (!el || !el.tagName) return null; if (el.id) return '#' + CSS.escape(el.id); const d = [...el.attributes].filter((x) => x.name.indexOf('data-') === 0).map((x) => '[' + x.name + '="' + CSS.escape(x.value) + '"]').join(''); return d ? el.tagName.toLowerCase() + d : null; };
    addEventListener('keydown', (e) => { if (e.isTrusted && !/^(Shift|Control|Alt|Meta)$/.test(e.key)) kb = true; }, true); addEventListener('pointerdown', () => { kb = false; }, true);
    const m0 = document.getElementById('modal'); if (m0) { m0.addEventListener('focusin', (e) => { sig = sigOf(e.target); }); new MutationObserver((recs) => { if (recs.some((r) => r.type === 'attributes')) sig = null; /* opened or closed: a fresh card, not a redraw */ if (!kb || m0.hidden) return; { const m = document.getElementById('modal'); if (!m || m.hidden || m.contains(document.activeElement)) return; const was = sig; let t = null; try { t = was && m.querySelector(was); } catch (e) {} if (!t || t.disabled) t = m.querySelector('[data-pq]:not([disabled]), .pickRow:not([disabled])'); if (t && t.offsetParent) try { t.focus({ preventScroll: true }); } catch (e) {} } setTimeout(() => { const m = document.getElementById('modal'); if (!kb || !m || m.hidden || m.contains(document.activeElement)) return; const b = m.querySelector('.qAct button:not([disabled])') || m.querySelector('button:not([disabled])'); if (b) try { b.focus({ preventScroll: true }); } catch (e) {} }, 40); /* a card with only a ghost button (Back) still takes the keyboard */ }).observe(m0, { childList: true, attributes: true, attributeFilter: ['hidden'] }); } }
  // a binding: the key you pressed goes to this action; whoever had it takes this action's old key
  function bind(a, k) { k = (k || '').toLowerCase(); if (!DEF[a] || !bindable(k)) return false; const was = keyOf(a), other = map()[k]; S.cfg.keys = Object.assign({}, S.cfg.keys || {}); if (other && other !== a) S.cfg.keys[other] = was; S.cfg.keys[a] = k;
    Object.keys(S.cfg.keys).forEach((x) => { if (S.cfg.keys[x] === DEF[x] || !DEF[x]) delete S.cfg.keys[x]; }); H.saveS(); return other && other !== a ? other : true; }
  return { ACTIONS, keyOf, bind, label: (a) => (ACTIONS.find((x) => x[0] === a) || [])[1] || a, def: (a) => DEF[a] };
}

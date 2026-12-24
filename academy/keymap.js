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
  // a binding: the key you pressed goes to this action; whoever had it takes this action's old key
  function bind(a, k) { k = (k || '').toLowerCase(); if (!DEF[a] || !bindable(k)) return false; const was = keyOf(a), other = map()[k]; S.cfg.keys = Object.assign({}, S.cfg.keys || {}); if (other && other !== a) S.cfg.keys[other] = was; S.cfg.keys[a] = k;
    Object.keys(S.cfg.keys).forEach((x) => { if (S.cfg.keys[x] === DEF[x] || !DEF[x]) delete S.cfg.keys[x]; }); H.saveS(); return other && other !== a ? other : true; }
  return { ACTIONS, keyOf, bind, label: (a) => (ACTIONS.find((x) => x[0] === a) || [])[1] || a, def: (a) => DEF[a] };
}

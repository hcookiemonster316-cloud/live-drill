// The game's window on a computer (desktop recs 301, 302).
// - Full screen: Alt+Enter (the Windows game key; F stays Center) or Settings > Display toggles real full screen through
//   requestFullscreen, with a two-second "Esc or Alt+Enter to leave" note in the game's own type. The choice is
//   remembered; the next launch offers it again on the first key or click (browsers only allow it from a gesture).
// - One window per save: two tabs on the same save both wrote it, and the last write won (a call's results or a rank
//   lost). The first window takes a Web Lock; a second one shows "Patrol City is open in another window" with "Play here
//   instead", which asks the first to save and step aside over a BroadcastChannel, then takes the lock and reloads.
// Loop: all of it (the window you play in). Reads the save and the settings; feeds the save (only one writer) and the
// display settings. Cheap: one lock request at start, one channel, two listeners.
export function installWinGuard(H) {
  const S = H.S, fsEl = () => document.fullscreenElement, can = !!(document.documentElement.requestFullscreen);
  let hintT = 0;
  function hint(t) { let el = document.getElementById('fsHint'); if (!el) { el = document.createElement('div'); el.id = 'fsHint'; el.className = 'fsHint'; document.body.appendChild(el); } el.textContent = t; el.classList.add('in'); clearTimeout(hintT); hintT = setTimeout(() => el.classList.remove('in'), 2000); }
  function setFull(on) { if (!can) return Promise.resolve(false); S.cfg.fullscreen = !!on; H.saveS(); if (on && !fsEl()) return document.documentElement.requestFullscreen({ navigationUI: 'hide' }).then(() => { hint('Full screen. Esc or Alt+Enter to leave.'); return true; }, () => false); if (!on && fsEl()) return document.exitFullscreen().then(() => true, () => false); return Promise.resolve(true); }
  const toggle = () => setFull(!fsEl());
  addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.altKey && !e.ctrlKey && !e.metaKey) { e.preventDefault(); e.stopPropagation(); toggle(); } }, true);
  // left full screen with Esc or F11: the setting follows what the window really is
  document.addEventListener('fullscreenchange', () => { const on = !!fsEl(); if (S.cfg.fullscreen !== on) { S.cfg.fullscreen = on; H.saveS(); } document.querySelectorAll('[data-k="fullscreen"] button').forEach((b) => b.classList.toggle('on', String(on) === b.dataset.v)); });
  // the next launch: full screen again on the first key or click, if that's how you left it
  if (S.cfg.fullscreen && can) { const once = (e) => { removeEventListener('pointerdown', once, true); removeEventListener('keydown', once, true); if (e.altKey && e.key === 'Enter') return; if (!fsEl()) setFull(true); }; addEventListener('pointerdown', once, true); addEventListener('keydown', once, true); }
  const row = () => (can ? '<label>Full screen<div class="seg" data-k="fullscreen"><button type="button" data-v="true" class="' + (fsEl() ? 'on' : '') + '">On</button><button type="button" data-v="false" class="' + (fsEl() ? '' : 'on') + '">Off</button></div><small class="setNote">Alt+Enter switches it any time.</small></label>' : '');

  // ---------- one window per save ----------
  let owner = false, chan = null, WAIT = false; const id = (globalThis.crypto && crypto.randomUUID) ? crypto.randomUUID() : String(performance.timeOrigin) + performance.now(); /* not Math.random: tests seed it, and two tabs drew the same id */
  try { chan = new BroadcastChannel('patrolcity-save'); } catch (e) {}
  function blocked() { window.__pcNotOwner = true; if (document.getElementById('winBlock')) return; const el = document.createElement('div'); el.id = 'winBlock'; el.className = 'winBlock'; el.setAttribute('role', 'dialog');
    el.innerHTML = '<div class="wbCard"><small>PMPD CONNECT</small><h2>Patrol City is open in another window</h2><p>Two windows on one save would write over each other, so this one waits. Your career is safe in the other window.</p><button type="button" id="wbHere">Play here instead</button></div>';
    document.body.appendChild(el); H.hold(true);
    document.getElementById('wbHere').onclick = () => { const b = document.getElementById('wbHere'); b.disabled = true; b.textContent = 'Saving the other window…'; WAIT = true; if (chan) chan.postMessage({ t: 'yield', from: id }); setTimeout(() => location.reload(), 4000); /* the other window says when it let go; this is the fallback */ }; }
  if (chan) chan.onmessage = (e) => { const m = e.data || {}; if (m.t === 'yield' && owner && m.from !== id) { try { H.saveNow(); } catch (x) {} owner = false; window.__pcNotOwner = true; H.hold(true); const el = document.createElement('div'); el.className = 'winBlock'; el.innerHTML = '<div class="wbCard"><small>PMPD CONNECT</small><h2>Playing in the other window now</h2><p>Your shift was saved here first. Close this tab, or reload it to take over again.</p><button type="button" onclick="location.reload()">Take over here</button></div>'; document.body.appendChild(el); if (release) release(); setTimeout(() => { try { chan.postMessage({ t: 'released', from: id }); } catch (x) {} }, 50); } else if (m.t === 'released' && WAIT && m.from !== id) location.reload(); };
  let release = null;
  const Q = location.search; if (navigator.locks && navigator.locks.request && !/[?&]nolock\b/.test(Q) && (!/[?&]mock\b/.test(Q) || /[?&]lockon\b/.test(Q))) { /* tests run many pages on one save: only &lockon tests the guard */
    navigator.locks.request('patrolcity-save', { ifAvailable: true }, (lock) => { if (!lock) { blocked(); return null; } owner = true; return new Promise((res) => { release = res; }); }).catch(() => {});
  } else owner = true;
  return { setFull, toggle, row, get owner() { return owner; } };
}

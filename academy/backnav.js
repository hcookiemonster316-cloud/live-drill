// Android's Back closes the top layer (mobile rec 243). The system back gesture used to leave the game (or reload the
// page before it) from the middle of a shift. Now, once a shift is live, one history entry sits on top of the page:
// Back takes it and steps out of whatever is on top, exactly as Esc does (a card through its own close button, the
// talk's Leave, the log, the pause menu...), and from the street it opens the pause menu. From the pause menu Back says
// "Press back again to leave"; a second Back within 2 s leaves. The full map keeps its own entry (fullmap.js).
// Loop: every interaction can be walked away from; this gives the phone's own gesture the same exit. Reads the game's
// state (live, pause) and feeds the same Escape path the keyboard and the gamepad use. Cheap: one check a second.
export function installBackNav(H) {
  let trapped = false, armed = 0, leaving = false;
  const trap = () => { if (trapped || leaving || !H.live()) return; try { history.pushState({ pcTrap: 1 }, ''); trapped = true; } catch (e) {} };
  // the leave prompt can't wait in the toast queue: it is only true for two seconds, so it has its own note
  let nt = null, ntT = 0; const note = (m) => { if (!nt) { nt = document.createElement('div'); nt.className = 'backNote'; nt.setAttribute('role', 'status'); document.body.appendChild(nt); } nt.textContent = m; nt.hidden = false; nt.classList.remove('on'); void nt.offsetWidth; nt.classList.add('on'); clearTimeout(ntT); ntT = setTimeout(() => { nt.hidden = true; }, 2000); try { H.buzz && H.buzz('tap'); } catch (e) {} };
  const esc = () => { const t = document.activeElement && document.activeElement !== document.documentElement ? document.activeElement : document.body; t.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })); };
  addEventListener('popstate', (e) => {
    if (history.state && history.state.pcTrap) return; /* a layer above ours (the map) took its own entry */
    if (!trapped || leaving) return; trapped = false;
    if (!H.live()) return; /* off the street (title, start page): Back behaves as the browser's */
    if (H.mapOpen && H.mapOpen()) { trap(); return; } /* the map closes itself on the same event */
    if (H.pauseOpen()) {
      if (performance.now() - armed < 2000) { leaving = true; try { history.back(); } catch (er) {} return; }
      armed = performance.now(); note('Press back again to leave. Your shift is saved.'); trap(); return;
    }
    esc(); trap();
  });
  setInterval(trap, 1000);
  return { get trapped() { return trapped; } };
}

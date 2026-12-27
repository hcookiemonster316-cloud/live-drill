// Join a squad from a link in one tap (mobile rec 428). Classmates share squad codes in group chats; typing six characters on
// a phone keyboard is the slow part. The squad card's Copy row gains Invite: it builds …/academy/?squad=CODE and opens the
// phone's share sheet (navigator.share), or copies the link where there is none. Opening such a link drops the cadet on
// the squad tab of Comms with the code already in the box, one tap from joining (codes typed by hand still work).
// Loaded by polish.js in idle time; it reads the page, so game.js carries nothing for it.
export function installSquadLink(H) {
  const want = (/[?&]squad=([A-Za-z0-9]{6})\b/.exec(location.search) || [])[1];
  const link = (code) => location.origin + location.pathname + '?squad=' + encodeURIComponent(code);
  const addInvite = () => { const cp = document.getElementById('sqCopy'), code = (document.getElementById('sqCode') || {}).textContent; if (!cp || !code || document.getElementById('sqInvite')) return;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'ghost tiny'; b.id = 'sqInvite'; b.textContent = 'Invite'; b.title = 'Share a link that opens this squad';
    b.onclick = async () => { const url = link(code.trim()), text = 'Join my squad in Patrol City: ' + code.trim(); if (H.buzz) H.buzz('touch'); try { if (navigator.share) { await navigator.share({ title: 'Patrol City squad', text, url }); return; } } catch (e) { if (e && e.name === 'AbortError') return; } try { await navigator.clipboard.writeText(url); H.toast('Squad link copied. Paste it in your group chat.'); } catch (e) { H.toast('Squad link: ' + url); } };
    cp.after(b); };
  const q = document.getElementById('quick'); if (q) new MutationObserver(addInvite).observe(q, { childList: true, subtree: true });
  if (!want) return { want: null };
  let tries = 0; const open = () => { if (++tries > 120) return; const busy = H.free && !H.free(); const comms = [...document.querySelectorAll('.hBot button')].find((x) => /comms/i.test(x.textContent || ''));
    if (busy || !comms || !q) { setTimeout(open, 1000); return; }
    if (q.hidden) comms.click(); setTimeout(() => { const tab = q.querySelector('.chTabs [data-t="s"]'); if (tab && !tab.classList.contains('on')) tab.click(); setTimeout(() => { const i = document.getElementById('sqCodeIn'); if (i) { i.value = want.toUpperCase(); i.focus({ preventScroll: true }); } try { history.replaceState(null, '', location.pathname + location.search.replace(/([?&])squad=[^&]*&?/, '$1').replace(/[?&]$/, '')); } catch (e) {} }, 120); }, 120); };
  setTimeout(open, 1500);
  return { want };
}

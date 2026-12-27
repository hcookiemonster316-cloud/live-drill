// Interact with the nearest thing (desktop rec 33). The use key used to tap the exact tile you stood on, so it only
// worked on top of someone. Now it takes the nearest thing you can use within 2.2 tiles (the call, a regular, a door,
// a plaque, anyone with a question), and with a mouse and keyboard a small prompt above it says what the key will do
// ("E  Talk to Ezra Quinn") before you press it.
// Loop: drive the city, take a call. Reads the people, doors and the call from game.js; feeds the same tap the mouse
// uses, so every talk, door and call opens exactly as a click would. Cheap: the prompt is checked five times a second,
// over a handful of nearby things, and the element moves only when its target or spot changes.
export function installNearUse(H) {
  const R = 2.2; let el = null, cur = null, lastK = ''; let rg = null; /* mechanics 22: a brass ring at the feet of what E will use; it tightens onto each new target */
  function pick() { const P = H.P(); if (!P) return null; let best = null, bd = R; const add = (x, y, label, pri, fn) => { const d = Math.hypot(x - P.x, y - P.y) - (pri || 0); if (d < bd) { bd = d; best = { x, y, label, fn }; } };
    for (const o of H.cands()) add(o[0], o[1], o[2], o[3], o[4]); return best; }
  function use() { const t = pick(); if (t && t.fn) t.fn(); else if (t) H.tapAt(t.x, t.y); /* the thing itself, not whatever a tap at that spot finds first */ else { const P = H.P(); if (P) H.tapAt(P.x, P.y); } }
  /* pointer type read once and on change, not five times a second */ let FINE = false; try { const mq = matchMedia('(pointer:fine)'); FINE = mq.matches; mq.addEventListener && mq.addEventListener('change', (e) => { FINE = e.matches; }); } catch (e) {}
  // the HUD's boxes are read fresh at each check (five a second, only while a prompt is up, only with a mouse) and at once when a watched panel
  // changes or the window resizes; a phone never runs it (no hover pointer)
  let hb = null, hbT = 0, pw = 0, ph = 0, lastTf = '';
  const boxes = () => { const now = performance.now(); if (hb && now - hbT < 150) return hb; hbT = now; hb = []; /* fresh every check: a cached second let the radio's new line or a toast slide under the prompt (thudlayout on CI) */
    for (const q of HUDQ) for (const e of document.querySelectorAll(q)) { if (e === el || e.hidden) continue; const r = e.getBoundingClientRect(); if (!(r.width > 2 && r.height > 2)) continue; if (getComputedStyle(e).visibility === 'hidden') continue; /* a faded panel still holds its lane: it can fade back in at any moment (the radio's next line did, under the prompt) */ hb.push([r.left, r.top, r.right, r.bottom]); }
    return hb; };
  let tn = 0, tc = null; /* on a touch screen the ring marks the action button's target; the pick there runs every other tick (the button runs its own), the ring follows the camera every tick */
  function tick() { if (document.hidden) return; const ab = !FINE && document.getElementById('actBtn'), ok = (FINE || (ab && !ab.hidden)) && H.free() && !ht; const t = !ok ? null : FINE ? pick() : (tn++ % 2 ? tc : (tc = pick()));
    if (!t) { if (el && !el.hidden) el.hidden = true; if (rg && !rg.hidden) rg.hidden = true; cur = null; return; }
    if (!el) { el = document.createElement('div'); el.className = 'usePrompt'; el.setAttribute('aria-hidden', 'true'); document.body.appendChild(el); }
    if (!rg) { const st = document.createElement('style'); st.textContent = '.useRing{position:fixed;left:0;top:0;z-index:3;width:30px;height:14px;margin:-7px 0 0 -15px;border-radius:50%;border:2px solid #d4a843;box-shadow:0 0 0 1px rgba(8,12,22,.45),0 0 8px rgba(212,168,67,.35);pointer-events:none}.useRing[hidden]{display:none}.useRing.lock{animation:urLk .3s cubic-bezier(.2,1.4,.4,1)}@keyframes urLk{from{scale:2;opacity:.15}}@media (prefers-reduced-motion: reduce){.useRing.lock{animation:none}}'; document.head.appendChild(st); rg = document.createElement('i'); rg.className = 'useRing'; rg.setAttribute('aria-hidden', 'true'); document.body.appendChild(rg); }
    const k = H.key().toUpperCase() + '|' + t.label; if (k !== lastK) { lastK = k; rg.classList.remove('lock'); void rg.offsetWidth; rg.classList.add('lock'); el.innerHTML = '<kbd>' + H.esc(H.key().toUpperCase()) + '</kbd> ' + H.esc(t.label); const h0 = el.hidden; el.hidden = false; pw = el.offsetWidth; ph = el.offsetHeight; el.hidden = h0; }
    if (pw < 4) { const h0 = el.hidden; el.hidden = false; pw = el.offsetWidth; ph = el.offsetHeight; el.hidden = h0; if (pw < 4) { el.hidden = true; return; } } /* measured while a scene hid it (display:none), the box was a point and the prompt sat on the radio (CI) */
    const s = H.toScreen(t.x, t.y), x = Math.round(s[0]), y = Math.round(s[1] - 62), tf = 'translate(' + x + 'px,' + y + 'px) translateX(-50%)'; if (tf !== lastTf) { lastTf = tf; el.style.transform = tf; } cur = t;
    /* never on top of the HUD: a prompt that would cover a panel waits until the street under it is clear */ const L = x - pw / 2, R = x + pw / 2, B = y + ph;
    const tst = document.getElementById('toast'), busy = !!(tst && !tst.hidden && tst.getClientRects().length && +getComputedStyle(tst).opacity > .05); /* a toast is moving in: the prompt waits it out wherever it is */
    const hit = busy || boxes().some((b) => R + 6 > b[0] && L - 6 < b[2] && B + 6 > b[1] && y - 6 < b[3]); if (el.hidden !== (hit || !FINE)) el.hidden = hit || !FINE;
    const rt = 'translate(' + x + 'px,' + Math.round(s[1]) + 'px)'; if (rg.style.transform !== rt) rg.style.transform = rt; if (rg.hidden !== hit) rg.hidden = hit; }
  const HUDQ = ['.hTop > *', '.hBot', '.hCard', '#radio', '#orders', '#goalHud', '#qTrack', '#objBar', '.objBar', '#callCard', '#bkCard', '#invCard', '.ntCard', '.mini', '#mini', '#toast', '.banner', '#banner', '.trToast', '#trToast', '#ring', '#purHud', '#quick', '#stopBtn', '#sqChip', '#hChips', '.offHud', '.carHud', '.ptt', '.hExp', '.zoom', '#zIn', '#zOut', '.abil', '#hCombo'];
  setInterval(() => { try { if (ht) hover(); tick(); } catch (e) {} }, 200); /* a hovered person who walks off takes the ring with them */ /* never throws on a page whose HUD is gone (tests replace the page) */
  addEventListener('resize', () => { hb = null; }); try { document.fonts.addEventListener('loadingdone', () => { pw = 0; }); } catch (e) {} /* the game's font arriving changes the prompt's width */
  /* a toast or a card that pops up between two checks takes the spot at once: the prompt steps aside the same frame,
     instead of sitting on top of it for up to a fifth of a second (CI caught that at 1280x720) */
  let qd = 0; const soon = () => { hb = null; if (qd || !el || el.hidden && !cur) return; qd = 1; requestAnimationFrame(() => { qd = 0; try { tick(); } catch (e) {} }); };
  const watch = () => { if (typeof MutationObserver !== 'function') return; const mo = new MutationObserver(soon); ['toast', 'callCard', 'trToast', 'banner', 'bkCard', 'invCard', 'objBar', 'orders', 'qTrack', 'radio', 'carHud', 'offHud'].forEach((id) => { const e = document.getElementById(id); if (e) mo.observe(e, { attributes: true, attributeFilter: ['hidden', 'class', 'style'], childList: id === 'toast' || id === 'callCard' || id === 'radio', subtree: id === 'radio' || id === 'callCard', characterData: id === 'radio' || id === 'toast' }); }); };
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', watch); else watch();
  // hover shows what a click will do (desktop rec 93): with a mouse over the street, the person, door, plaque or call under
  // the pointer gets a gold ring at its feet and a tag with the verb ('Talk · Ezra Quinn', 'Enter · Diner'), and the
  // pointer becomes a hand; empty street shows nothing. One hit test a frame at most, only while the mouse moves.
  let hq = 0, hx = 0, hy = 0, ht = null, htag = null, hring = null, hK = '';
  // the game's own cursors (desktop rec 94): cursors.js, loaded on the first mouse hover (not in the boot set)
  let CUR = {}; let curL = 0; const curs = () => { if (!curL) { curL = 1; import('./cursors.js').then((m) => { CUR = m.CUR; }).catch(() => {}); } };
  // the tile under the pointer: toScreen is linear in the map, so three of its answers give its inverse (no new host call)
  const under = (px, py) => { const o = H.toScreen(0, 0), a = H.toScreen(1, 0), b = H.toScreen(0, 1), ax = a[0] - o[0], ay = a[1] - o[1], bx = b[0] - o[0], by = b[1] - o[1], d = ax * by - ay * bx; if (!d) return null; const dx = px - o[0], dy = py - o[1]; return [(dx * by - dy * bx) / d, (ax * dy - ay * dx) / d]; };
  function ground(px, py) { const W = H.W && H.W(); if (!W || !W.walkable || !H.view) return hoverOff(); const m = under(px, py); if (!m) return hoverOff(); const pc = H.pcar && H.pcar(), c = (pc && Math.hypot(pc.x - m[0], pc.y - m[1]) < .9 ? CUR.key : W.walkable(Math.floor(m[0]), Math.floor(m[1])) ? CUR.walk : CUR.nogo) || '';
    if (htag && !htag.hidden) htag.hidden = true; if (hring && !hring.hidden) hring.hidden = true; ht = null; hK = ''; if (H.view.style.cursor !== c) H.view.style.cursor = c; }
  const VERB = (l) => l.replace(/^Talk to /, 'Talk · ').replace(/^Go into /, 'Enter · ').replace(/^Read about /, 'Read · ').replace(/^Respond: /, 'Respond · ');
  function hoverOff() { if (htag && !htag.hidden) htag.hidden = true; if (hring && !hring.hidden) hring.hidden = true; if (H.view && H.view.style.cursor) H.view.style.cursor = ''; ht = null; hK = ''; }
  function hover() { hq = 0; if (!FINE || !H.free()) return hoverOff(); let best = null, bd = 1e9;
    for (const o of H.cands(18)) { const s = H.toScreen(o[0], o[1]), dx = Math.abs(s[0] - hx), dy = hy - s[1]; if (dx > 22 || dy > 12 || dy < -44) continue; const d = dx + Math.abs(dy + 16); if (d < bd) { bd = d; best = [o, s]; } } /* a person stands above their feet: the box runs up from the anchor */
    if (!best) return ground(hx, hy);
    if (!htag) { htag = document.createElement('div'); htag.className = 'usePrompt hoverTag'; htag.setAttribute('aria-hidden', 'true'); hring = document.createElement('i'); hring.className = 'hoverRing'; document.body.append(htag, hring); }
    const [o, s] = best, lab = VERB(o[2]); if (lab !== hK) { hK = lab; htag.textContent = lab; if (H.beep && ht === null) H.beep(980, .015, 'triangle', .008); }
    const x = Math.round(s[0]), y = Math.round(s[1]); htag.style.transform = 'translate(' + x + 'px,' + (y - 62) + 'px) translateX(-50%)'; hring.style.transform = 'translate(' + x + 'px,' + y + 'px)';
    const tb = htag.getBoundingClientRect(), hit = boxes().some((b) => tb.right > b[0] && tb.left < b[2] && tb.bottom > b[1] && tb.top < b[3]); htag.hidden = hit; hring.hidden = false; ht = o; if (H.view) { const c = CUR[lab.split(' · ')[0]] || 'pointer'; if (H.view.style.cursor !== c) H.view.style.cursor = c; }
    if (el && !el.hidden) el.hidden = true; /* the hover tag says it already: one label over a person, not two */ }
  if (H.view) { H.view.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse' || e.buttons) { if (ht) hoverOff(); return; } hx = e.clientX; hy = e.clientY; curs(); if (!hq) { hq = 1; requestAnimationFrame(() => { try { hover(); } catch (er) { hoverOff(); } }); } }, { passive: true });
    H.view.addEventListener('pointerleave', hoverOff); H.view.addEventListener('pointerdown', () => { if (hring && !hring.hidden) { hring.classList.remove('press'); void hring.offsetWidth; hring.classList.add('press'); } }); }
  // a mouse click on the street answers where you clicked (desktop rec 95): a gold ring that settles on the spot you'll
  // walk to and a soft tick, or a red cross and a low knock when there's no way there
  function mark(x, y, ok, quiet) { const s = H.toScreen(x, y), el = document.createElement('i'); el.className = 'goMark' + (ok ? '' : ' no'); el.style.left = Math.round(s[0]) + 'px'; el.style.top = Math.round(s[1] + 20) + 'px'; document.body.appendChild(el); setTimeout(() => el.remove(), 760); if (H.beep && !quiet) { if (ok) { if (H.act) H.act('walk'); else H.beep(720, .03, 'triangle', .02); } else { H.beep(150, .09, 'sine', .05); H.beep(110, .12, 'sine', .04, .06); } } }
  return { pick, use, mark, get hover() { return ht && VERB(ht[2]); }, ts: (x, y) => H.toScreen(x, y), get cur() { return cur; } };
}

// One bottom sheet for Orders, Cases and Goals on a phone held upright (mobile recs 90, 91). The top of the screen
// only reads out (status strip, minimap); everything you press lives at the bottom. Closed, the sheet is one slim
// grip just above the step bar that says where things stand ("Orders 1/3 · Cases 2"); tap it or drag it up to half
// the screen, drag again for nearly all of it; drag it down or tap the grip to close. Three tabs, and the panels are
// the game's own (shift orders, the case tracker, the goals), moved in whole, so they keep their markup and listeners.
// Loop: the shift's orders, the case you're on and your next goals, in thumb reach without covering the city. Reads
// the panels the game already draws; feeds the stack layout (phonehud.js measures the grip). Cheap: an observer on the
// two headers keeps the grip's summary current; nothing per frame.
const PANES = [['orders', 'Orders', 'orders'], ['cases', 'Cases', 'qTrack'], ['goals', 'Goals', 'goalHud']];
export function installSheet(H) {
  const body = document.body; let el = null, st = 'closed', tab = 'cases', obs = null;
  const $ = (id) => document.getElementById(id);
  function build() {
    if (el) return el; el = document.createElement('div'); el.id = 'hSheet'; el.className = 'hSheet'; el.dataset.st = 'closed'; el.hidden = true;
    el.innerHTML = '<button type="button" class="shGrip" aria-expanded="false" aria-controls="shBody"><i class="shHandle"></i><span class="shSum">Orders · Cases</span><b class="shArr">▴</b></button><div class="shTabs" role="tablist">' + PANES.map(([k, l]) => '<button type="button" role="tab" data-t="' + k + '">' + l + '</button>').join('') + '</div><div class="shBody" id="shBody">' + PANES.map(([k]) => '<div class="shPane" data-p="' + k + '"></div>').join('') + '</div>';
    body.appendChild(el); const g = el.querySelector('.shGrip');
    el.querySelectorAll('.shTabs [data-t]').forEach((b) => b.addEventListener('click', (e) => { e.stopPropagation(); show(b.dataset.t); if (H.tick) H.tick(); }));
    // drag: up a step, down a step; a short press is a tap (closed <-> half)
    let y0 = null, t0 = 0, moved = false;
    g.addEventListener('pointerdown', (e) => { y0 = e.clientY; t0 = performance.now(); moved = false; try { g.setPointerCapture(e.pointerId); } catch (x) {} e.stopPropagation(); });
    g.addEventListener('pointermove', (e) => { if (y0 == null) return; const dy = e.clientY - y0; if (Math.abs(dy) > 8) { moved = true; el.style.setProperty('--shDrag', Math.max(-60, Math.min(60, dy)) + 'px'); } });
    const end = (e) => { if (y0 == null) return; const dy = e.clientY - y0; y0 = null; el.style.removeProperty('--shDrag'); if (moved && dy < -30) set(st === 'closed' ? 'half' : 'full'); else if (moved && dy > 30) set(st === 'full' ? 'half' : 'closed'); else if (!moved || performance.now() - t0 < 300) set(st === 'closed' ? 'half' : 'closed'); };
    g.addEventListener('pointerup', end); g.addEventListener('pointercancel', () => { y0 = null; el.style.removeProperty('--shDrag'); });
    g.addEventListener('click', (e) => e.stopPropagation());
    // a tap on the street closes it, the way any sheet does
    document.addEventListener('pointerdown', (e) => { if (st !== 'closed' && el && !el.contains(e.target) && e.target.id === 'view') set('closed'); }, true);
    return el;
  }
  function set(s) { if (s === st) return; st = s; el.dataset.st = s; el.querySelector('.shGrip').setAttribute('aria-expanded', String(s !== 'closed')); body.classList.toggle('sheetOpen', s !== 'closed'); if (s !== 'closed') unfold(); if (H.tick) H.tick(); try { if (navigator.vibrate) navigator.vibrate(8); } catch (x) {} }
  function show(k) { tab = k; el.querySelectorAll('.shTabs [data-t]').forEach((b) => { const on = b.dataset.t === k; b.classList.toggle('on', on); b.setAttribute('aria-selected', String(on)); }); el.querySelectorAll('.shPane').forEach((p) => { p.hidden = p.dataset.p !== k; }); unfold(); }
  // in the sheet the panels are open: the orders list shows, the tracker isn't folded
  function unfold() { const o = $('orders'), q = $('qTrack'), gh = $('goalHud'); if (gh && gh.closest('#hSheet') && !gh.classList.contains('open')) gh.classList.add('open'); if (o && o.closest('#hSheet') && !o.classList.contains('open')) o.classList.add('open'); if (q && q.closest('#hSheet') && q.classList.contains('min')) q.classList.remove('min'); }
  function sum() { if (!el) return; const o = $('orders'), q = $('qTrack'), os = o && o.querySelector('.ordHead span'), qe = q && q.querySelector('.qtHead'), cur = q && q.querySelector('.qtRow.cur b');
    const ld = q ? q.querySelectorAll('.qtRow.cur .qtLeads a.on').length : 0; /* the case you're on and, once it reaches its leads, how many are open: the lead shows without opening anything */
    const t = (os ? 'Orders ' + os.textContent.trim() : 'Orders') + ' · ' + (cur ? cur.textContent.trim() + (ld ? ' · ' + ld + (ld > 1 ? ' leads' : ' lead') + ' open' : '') : qe ? 'Cases ' + ((qe.querySelector('em') || {}).textContent || '').trim() : 'Cases'), s = el.querySelector('.shSum'); if (s.textContent !== t) s.textContent = t.replace(/\s+/g, ' '); }
  // the phone HUD hands the panels over when it's upright (phonehud.js apply), and takes them back otherwise
  function adopt(on, back) { build(); if (on) { PANES.forEach(([k, , id]) => { const e = $(id), p = el.querySelector('.shPane[data-p="' + k + '"]'); if (e && e.parentNode !== p) { e.style.top = ''; p.appendChild(e); } }); el.hidden = false; show(tab); unfold(); sum();
      if (!obs && typeof MutationObserver === 'function') { obs = new MutationObserver(() => { sum(); if (st !== 'closed') unfold(); }); PANES.forEach(([, , id]) => { const e = $(id); if (e) obs.observe(e, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['class'] }); }); } }
    else { if (st !== 'closed') set('closed'); PANES.forEach(([, , id]) => { const e = $(id); if (e && e.closest('#hSheet')) back(e); }); el.hidden = true; } }
  return { adopt, set, show, get el() { return el; }, get state() { return st; } };
}

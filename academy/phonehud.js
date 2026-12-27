import { installSheet } from './sheet.js';
// Phone HUD: on a portrait phone the HUD gets out of the way of the city.
// - one slim status strip on top; the radio is a one-line ticker that fades out after a few seconds (tap it for the full log)
// - shift orders, cases and the combo sit together in one row of chips instead of three floating cards
// - everything you press lives at the bottom, in thumb reach; Locker and Sound move into the Menu, pinch replaces the zoom buttons
// - tap the clock for Clean view: only the city, the objective and the action bar
export function installPhoneHud(H) {
  const $ = (id) => document.getElementById(id), body = document.body, SH = installSheet({ buzz: () => (H.act ? H.act('sheet') : H.buzz && H.buzz()), tick: () => !H.act && H.tick && H.tick() }); /* the sheet's row of the feedback table (feel.js, mobile 301): slide, page turn, touch */
  // a phone held upright, or a phone turned sideways (short and touch-first): the landscape phone got the desktop HUD,
  // which collided with itself at 844x390 (mobile recs 6, 154); it shares the phone HUD with a side rail (phLand)
  const mq = matchMedia('(max-width:620px) and (orientation:portrait), (max-height:500px) and (orientation:landscape) and (pointer:coarse)'), mqL = matchMedia('(max-height:500px) and (orientation:landscape) and (pointer:coarse)');
  let wrap = null;
  // the device class (mobile rec 154), apart from the window's shape: phone = a touch screen whose short side is under
  // 500 px, tablet = touch and 500 or more, desktop = a fine pointer; orientation separate. Body classes ffPhone / ffTablet /
  // ffDesk and portrait / landscape, for layouts that follow the device instead of the width alone
  const ff = () => { const coarse = matchMedia('(pointer:coarse)').matches, m = Math.min(screen.width || innerWidth, screen.height || innerHeight); return coarse ? (m < 500 ? 'phone' : 'tablet') : 'desk'; };
  const apply = () => {
    { const f = ff(), port = innerHeight >= innerWidth; body.classList.toggle('ffPhone', f === 'phone'); body.classList.toggle('ffTablet', f === 'tablet'); body.classList.toggle('ffDesk', f === 'desk'); body.classList.toggle('portrait', port); body.classList.toggle('landscape', !port); H.formFactor = f; }
    const on = mq.matches; body.classList.toggle('phHud', on); body.classList.toggle('phLand', on && mqL.matches);
    const up = on && !mqL.matches; /* upright: orders, cases and goals live in the bottom sheet (sheet.js, mobile recs 90, 91) */
    if (on) {
      if (!wrap) { wrap = document.createElement('div'); wrap.id = 'hChips'; wrap.className = 'hChips'; body.appendChild(wrap); }
      SH.adopt(up, (e) => wrap.appendChild(e));
      (up ? ['hCombo'] : ['orders', 'goalHud', 'qTrack', 'hCombo']).forEach((id) => { const e = $(id); if (e && e.parentNode !== wrap) { e.style.top = ''; wrap.appendChild(e); } });
    } else { SH.adopt(false, (e) => body.appendChild(e)); if (wrap) [...wrap.children].forEach((e) => body.insertBefore(e, wrap)); }
    try { body.classList.toggle('phClean', on && localStorage.getItem('patrolcity:clean') === '1'); } catch (e) {}
  };
  // turning the phone mid-conversation (mobile rec 153): the box crossfades into its new layout in 200 ms instead of
  // jumping, keeps where its choices were scrolled and which one had focus, and the line waits (game.js holds the line
  // timer while body.dlgRot is on) for 400 ms so nothing advances while you turn
  const turned = () => { const d = $('dlg'); if (!d || d.hidden) { apply(); return; } const pn = d.querySelector('.dlgPanel'), st = pn ? pn.scrollTop : 0, opts = [...d.querySelectorAll('.dlgOpts [data-k]')], fi = opts.indexOf(document.activeElement);
    body.classList.add('dlgRot'); apply(); requestAnimationFrame(() => { const p2 = d.querySelector('.dlgPanel'); if (p2) p2.scrollTop = st; const o2 = [...d.querySelectorAll('.dlgOpts [data-k]')]; if (fi >= 0 && o2[fi]) o2[fi].focus({ preventScroll: true }); }); clearTimeout(turned.t); turned.t = setTimeout(() => body.classList.remove('dlgRot'), 400); };
  mq.addEventListener ? mq.addEventListener('change', turned) : mq.addListener(turned); { const mo = matchMedia('(orientation:portrait)'); mo.addEventListener ? mo.addEventListener('change', turned) : mo.addListener(turned); } apply();

  // a banner or trophy never covers the status cards (polish 4): on a wide screen they sit in the gap between the ID card and
  // the clock; where that gap is narrower than the card (an iPad mini upright, a narrow desktop window) the card rises
  // from just above the action bar instead, clear of the step bar and the call card. Measured once when a card shows (two
  // attribute observers, no polling); the phone HUD keeps its own lane under the status strip.
  const slot = (el) => { if (el.hidden || body.classList.contains('phHud')) { if (el.classList.contains('bLow')) el.classList.remove('bLow'); return; } const w = el.getBoundingClientRect().width, z = parseFloat(getComputedStyle(el).zoom) || 1, cx = innerWidth / 2; let gl = 0, gr = innerWidth;
    document.querySelectorAll('.hTop > *').forEach((c) => { if (!c.getClientRects().length) return; const r = c.getBoundingClientRect(); if (!r.width) return; if (r.left + r.width / 2 < cx) gl = Math.max(gl, r.right); else gr = Math.min(gr, r.left); });
    const low = cx - w / 2 < gl + 8 || cx + w / 2 > gr - 8; if (el.classList.contains('bLow') !== low) el.classList.toggle('bLow', low); if (!low) return;
    let top = innerHeight; ['.hBot', '#objBar', '#callCard', '#thumbPad', '.offHud', '.ptt', '.lookBtn', '.actBtn'].forEach((q) => { const e = document.querySelector(q); if (!e || e.hidden || !e.getClientRects().length || getComputedStyle(e).visibility === 'hidden') return; const r = e.getBoundingClientRect(); if (r.height && r.right > cx - w / 2 && r.left < cx + w / 2) top = Math.min(top, r.top); });
    const v = Math.round((innerHeight - top + 12) / z) + 'px'; /* a tablet zooms the card, and its offset with it */ if (el.style.getPropertyValue('--bLowB') !== v) el.style.setProperty('--bLowB', v); }; /* written only when it changes: another observer rewrites the class on a style change */
  ['banner', 'trToast'].forEach((id) => { const el = $(id); if (el) new MutationObserver(() => slot(el)).observe(el, { attributes: true, attributeFilter: ['hidden', 'class'] }); });
  addEventListener('resize', () => ['banner', 'trToast'].forEach((id) => { const el = $(id); if (el && !el.hidden) slot(el); }));
  // iOS's own pinch events zoom the page from any HUD card (mobile rec 277): the street has its own pinch; the page never zooms
  ['gesturestart', 'gesturechange'].forEach((t) => document.addEventListener(t, (e) => e.preventDefault(), { passive: false }));
  // and if the page got zoomed anyway (an accessibility "force zoom", a double tap on a card), it springs back: the viewport
  // tag is rewritten for one frame with maximum-scale=1, which iOS and Chrome both honor, then restored, so a pinch on the
  // street (our own zoom) never leaves the HUD off the screen. Runs only when the visual viewport resizes; not while typing
  // (a focused field may zoom on purpose).
  { const vv = window.visualViewport, mt = document.querySelector('meta[name="viewport"]'); let busy = 0; if (vv && mt) vv.addEventListener('resize', () => { if (busy || vv.scale <= 1.01) return; const f = document.activeElement; if (f && /^(INPUT|TEXTAREA|SELECT)$/.test(f.tagName)) return; busy = 1; const c0 = mt.getAttribute('content'); mt.setAttribute('content', c0.replace(/,?\s*maximum-scale=[^,]*/g, '') + ',maximum-scale=1'); requestAnimationFrame(() => requestAnimationFrame(() => { mt.setAttribute('content', c0); busy = 0; H.zoomReset = (H.zoomReset || 0) + 1; })); }); }
  // a conversation's choices that run past the panel say so (owner's 412x915 screenshot: option D cut off with no sign the
  // list scrolls): the body fades at its lower edge and a 'More below' tab shows until the end is in view. Checked when
  // the talk's content changes or it scrolls, one frame at most; nothing runs while no talk is open.
  const LBL = { log: 'Log', pause: 'Pause', auto: 'Auto', skip: 'Skip' }; /* the talk's icon buttons get a word and an aria name (owner's screenshot: three bare icons) */
  { const dl = $('dlg'); let q = 0; const chk = () => { q = 0; if (dl) dl.querySelectorAll('.dlgCtl [data-c]:not([data-lbl])').forEach((x) => { const w = LBL[x.dataset.c]; if (w) { x.dataset.lbl = w; x.setAttribute('aria-label', x.title || w); } }); const b = dl && !dl.hidden && dl.querySelector('.dlgBody'); if (!b) return; const more = b.scrollHeight - b.clientHeight - b.scrollTop > 6; if (b.classList.contains('moreBelow') !== more) b.classList.toggle('moreBelow', more); const p = b.parentNode; let t = p.querySelector('.dlgMoreTab'); if (more && !t) { t = document.createElement('button'); t.type = 'button'; t.className = 'dlgMoreTab'; t.textContent = 'More below ▾'; t.setAttribute('aria-label', 'Scroll to see more choices'); t.addEventListener('click', (e) => { e.stopPropagation(); b.scrollBy({ top: b.clientHeight * .8, behavior: 'smooth' }); }); p.appendChild(t); } if (t) t.hidden = !more; };
    const soon = () => { if (!q) { q = 1; requestAnimationFrame(chk); } };
    if (dl) { new MutationObserver(soon).observe(dl, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'class'] }); dl.addEventListener('scroll', soon, { capture: true, passive: true }); addEventListener('resize', soon); } }
  // the radio ticker: show the newest line, then fade so the street shows through
  const r = $('radio'); let t = 0;
  if (r) {
    new MutationObserver(() => { r.classList.add('fresh'); clearTimeout(t); t = setTimeout(() => r.classList.remove('fresh'), body.classList.contains('phHud') ? 7000 : 14000); /* desktop shows three lines, so they stay up longer, then the street shows through */ }).observe(r, { childList: true });
    r.addEventListener('click', () => { if (body.classList.contains('phHud')) { const b = $('bRadio'); if (b) b.click(); } });
  }
  // the radio and ability buttons ride above the call card, however tall it is (ResizeObserver: no forced layout)
  const cc = $('callCard'); if (cc && typeof ResizeObserver !== 'undefined') new ResizeObserver((es) => { const bb = es[0].borderBoxSize, h = bb && bb[0] ? bb[0].blockSize : es[0].target.getBoundingClientRect().height; /* the card's whole box: the content box left its padding and border under the radio button */ if (h) body.style.setProperty('--ccH', Math.round(h + 12) + 'px'); measure(); }).observe(cc);
  // Clean view
  const sh = document.querySelector('.hShift');
  if (sh) sh.addEventListener('click', () => {
    if (!body.classList.contains('phHud')) return; const on = !body.classList.contains('phClean'); body.classList.toggle('phClean', on);
    try { localStorage.setItem('patrolcity:clean', on ? '1' : ''); } catch (e) {}
    if (H.toast) H.toast(on ? 'Clean view. Tap the clock to bring the HUD back.' : 'Full HUD');
  });
  // the layout follows what's really on screen (owner's phone report, 2026-12-20): the minimap, the ticker and the chips
  // hang under the tallest top card (the shift card grows a line when a partner rides), and a partner's line or story chip
  // sits above whatever is stacked at the bottom left (objective, morale, the car panel), never on it. Measured from
  // ResizeObserver callbacks and twice a second while the phone HUD is on (a few rect reads), never per frame.
  const top = document.querySelector('.hTop'), sv = $('saving'), me = document.querySelector('.hMe');
  let topB = -1, topL = -1, stH = -1, objH = -1, obB = -1, miniL = 0, drvT = -1e9; const measure = () => { if (!body.classList.contains('phHud') || document.hidden) return;
    if (top) { let b = 0, bl = 0; for (const c of top.children) { const r = c.getBoundingClientRect(); if (r.height) { b = Math.max(b, r.bottom); if (r.left < innerWidth / 2) bl = Math.max(bl, r.bottom); } } b = Math.round(b); bl = Math.round(bl); if (b && b !== topB) { topB = b; body.style.setProperty('--hTopB', b + 'px'); } if (bl && bl !== topL) { topL = bl; body.style.setProperty('--hTopL', bl + 'px'); } }
    { const ob = $('objBar'), hb = document.querySelector('.hBot'); if (hb && hb.getClientRects().length) { const hh = Math.round(innerHeight - hb.getBoundingClientRect().top) + 'px'; if (body.style.getPropertyValue('--hBotH') !== hh) body.style.setProperty('--hBotH', hh); } let y = innerHeight - 70; if (ob && !ob.hidden && ob.getClientRects().length && getComputedStyle(ob).visibility !== 'hidden') { y = ob.getBoundingClientRect().top; const ob2 = Math.round(innerHeight - y); if (ob2 !== obB) { obB = ob2; body.style.setProperty('--obB', ob2 + 'px'); } const gp = SH.el && !SH.el.hidden && SH.state === 'closed' && SH.el.querySelector('.shGrip'); if (gp && gp.getClientRects().length) y = Math.min(y, gp.getBoundingClientRect().top); } /* the grip sits on the step bar; the stack stands on the grip */ else if (body.classList.contains('phLand')) y = innerHeight - 6; else if (hb && hb.getClientRects().length) { y = hb.getBoundingClientRect().top; const ob2 = Math.round(innerHeight - y); if (ob2 !== obB) { obB = ob2; body.style.setProperty('--obB', ob2 + 'px'); } const gp = SH.el && !SH.el.hidden && SH.state === 'closed' && SH.el.querySelector('.shGrip'); if (gp && gp.getClientRects().length) y = Math.min(y, gp.getBoundingClientRect().top); } /* sideways, the bar is a rail at the side: nothing stands under the stack */ const oh = Math.round(innerHeight - y); if (oh > 0 && oh !== objH) { objH = oh; body.style.setProperty('--objH', oh + 'px'); } } /* the bottom-left stack stands on the objective bar, however many lines it has */
    let t = innerHeight; for (const id of ['objBar', 'offHud', 'carHud', 'ptt', 'abil']) { const e = $(id); if (!e || e.hidden || !e.getClientRects().length) continue; const cs = getComputedStyle(e); if (cs.visibility === 'hidden' || +cs.opacity < .05) continue; const r = e.getBoundingClientRect(); if (r.height > 0 && r.top > innerHeight * .4) t = Math.min(t, r.top); }
    const h = Math.round(innerHeight - t); if (h !== stH) { stH = h; body.style.setProperty('--stackH', h + 'px'); }
    { const mn = document.querySelector('.mini'); const l = mn && mn.getClientRects().length ? Math.round(mn.getBoundingClientRect().left) : 0; if (l > 0 && l !== miniL) { miniL = l; body.style.setProperty('--miniL', l + 'px'); } } /* the radio line and the chips stop before the minimap, however wide a phone draws it */
    { const P = H.P && H.P(), drv = !!(P && P.inCar && (P.moving || (P.path && P.path.length) || Math.abs(P.vel || 0) > .3)); if (drv) drvT = performance.now(); const on = drv || performance.now() - drvT < 1500; if (on !== body.classList.contains('phDrive')) body.classList.toggle('phDrive', on); } /* driving: the chips step back; they return 1.5 s after the car stops */ };
  if (typeof ResizeObserver !== 'undefined') { const ro = new ResizeObserver(() => measure()); [top, $('objBar'), $('offHud'), $('carHud')].forEach((e) => e && ro.observe(e)); }
  setInterval(measure, 500); addEventListener('resize', () => requestAnimationFrame(measure)); requestAnimationFrame(measure);
  // the "Saving" mark is a small dot on the call-sign ring on a phone, not a word over the shift card (mobile recs 20, 42)
  const placeSaving = () => { if (!sv || !me) return; if (body.classList.contains('phHud')) { if (sv.parentNode !== me) me.appendChild(sv); } else if (sv.parentNode === me) body.appendChild(sv); };
  placeSaving(); mq.addEventListener ? mq.addEventListener('change', placeSaving) : mq.addListener(placeSaving);
  // sideways, there is no room for the open cases list beside the stacks on the left: the Cases chip opens the case
  // files instead of unfolding (mobile rec 6)
  document.addEventListener('click', (e) => { if (!body.classList.contains('phLand') || !H.cases) return; const t = e.target.closest && e.target.closest('#qtTog'); if (!t) return; e.stopPropagation(); e.preventDefault(); H.cases(); }, true);
  // after a one-finger pan the camera stays where you left it; on a phone there was no way back to your officer but
  // tapping somewhere, which also walks. A recentre button shows while the camera is free (mobile rec 48)
  const rc = document.createElement('button'); rc.type = 'button'; rc.className = 'phRecenter'; rc.hidden = true; rc.setAttribute('aria-label', 'Back to your officer'); rc.textContent = '◎'; body.appendChild(rc);
  rc.addEventListener('click', (e) => { e.stopPropagation(); const c = H.cam && H.cam(); if (c) c.free = false; rc.hidden = true; });
  setInterval(() => { const c = H.cam && H.cam(), want = !!(c && c.free && body.classList.contains('phHud') && !document.hidden); if (rc.hidden === want) rc.hidden = !want; }, 300);
  // a tap on the street answers where the finger was, within a frame, before the walk line appears (mobile rec 53)
  const view = document.getElementById('view'); let dn = null;
  if (view) { view.addEventListener('pointerdown', (e) => { dn = e.pointerType === 'touch' ? [e.clientX, e.clientY, performance.now()] : null; }, { passive: true });
    view.addEventListener('pointerup', (e) => { if (!dn || e.pointerType !== 'touch') return; const d = dn; dn = null; if (performance.now() - d[2] > 600 || Math.hypot(e.clientX - d[0], e.clientY - d[1]) > 10) return; const r = document.createElement('i'); r.className = 'tapRing'; r.style.left = e.clientX + 'px'; r.style.top = e.clientY + 'px'; body.appendChild(r); setTimeout(() => r.remove(), 420); }, { passive: true }); }
  // the long-press ping (mobile rec 49): a ring grows under a still finger from 200 ms, and the ping fires at 650 ms while
  // the finger is still down (it used to wait for the lift, with nothing on screen, so players lifted early). game.js's
  // lift asks lp(e) first so the same press never pings twice. A move past 12 px, a second finger or a lift cancels it.
  let lp = null, lpDone = -1; const ring = document.createElement('i'); ring.className = 'lpRing'; ring.hidden = true; ring.setAttribute('aria-hidden', 'true'); body.appendChild(ring);
  const lpEnd = () => { if (lp) { clearTimeout(lp.t1); clearTimeout(lp.t2); lp = null; } ring.hidden = true; ring.classList.remove('go'); };
  if (view) { view.addEventListener('pointerdown', (e) => { lpEnd(); lpDone = -1; if (e.pointerType !== 'touch' || !e.isPrimary) return; const x = e.clientX, y = e.clientY, id = e.pointerId, open = () => !$('modal').hidden || !$('dlg').hidden;
      lp = { x, y, id, t1: setTimeout(() => { if (!lp || open()) return; ring.style.left = x + 'px'; ring.style.top = y + 'px'; ring.hidden = false; void ring.offsetWidth; ring.classList.add('go'); }, 200),
        t2: setTimeout(() => { if (!lp) return; lpEnd(); if (open()) return; lpDone = id; if (H.ping) H.ping(x, y); }, 650) }; }, { passive: true });
    view.addEventListener('pointermove', (e) => { if (lp && e.pointerId === lp.id && Math.hypot(e.clientX - lp.x, e.clientY - lp.y) > 12) lpEnd(); }, { passive: true });
    view.addEventListener('pointerup', (e) => { if (lp && e.pointerId === lp.id) lpEnd(); }, { passive: true }); view.addEventListener('pointercancel', lpEnd, { passive: true }); }
  return { on: () => body.classList.contains('phHud'), measure, lp: (e) => { const r = lpDone === e.pointerId; lpDone = -1; return r; } };
}

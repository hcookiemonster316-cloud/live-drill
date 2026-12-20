// Never a black screen (owner's report, 2026-12-20: on an Android phone the whole game went black). Three ways it could:
// - the GPU let go of the big painted canvases while the tab was in the background (Chrome on Android drops them under
//   memory pressure and hands them back blank): a 300 px sentinel painted at start is read once on the way back (one
//   pixel, never in the frame loop); if it came back blank, or the street canvas reported a restored context, the game
//   lets go of the ground, the building and light sheets, the name tags and the stage sets, and they repaint
// - a scene stage outlived the talk it belonged to (the stage covers the street, which then isn't drawn): checked every
//   half second, and closed after 2 s with no talk and no de-escalation open
// - a scene or the loading card stopped mid-fade: both carry their own timers (storycine.js, travel() in game.js)
// Hiding the page also saves (mobile rec 328: a phone often kills a backgrounded tab without another event), and coming
// back after more than 3 s in the middle of something timed (a talk-down, a foot chase, a drill) shows a dim "tap to
// pick it back up" with what you were doing; their clocks read body.backVeil and hold (mobile recs 218, 330, 331).
// Loop: every part of it (it keeps the street on screen). Reads the scene stage, the talk and the de-escalation from
// game.js; feeds the save, the haptic gateway and the timed modes' clocks. Cheap: one interval at 2 Hz, two listeners.
export function installVeil(H) {
  const V = { snt: null, lost: 0, stg: 0, fixed: 0, hidAt: 0, log: [] }, B = document.body.classList;
  { const c = document.createElement('canvas'); c.width = c.height = 300; const g = c.getContext('2d'); const paint = () => { g.fillStyle = '#7f3f1f'; g.fillRect(0, 0, 300, 300); }; paint(); V.snt = { c, g, paint };
    try { c.addEventListener('contextrestored', () => { V.lost = 1; }); H.cv.addEventListener('contextrestored', () => { V.lost = 1; }); } catch (e) {} }
  const note = (why) => { V.fixed++; V.log.push([Date.now(), why]); if (V.log.length > 10) V.log.shift(); };
  function recover(why) { note(why); try { H.flush(); } catch (e) {} V.snt.paint(); }
  function check() { let blank = false; try { blank = V.snt.g.getImageData(150, 150, 1, 1).data[3] === 0; } catch (e) {} if (V.lost || blank) { V.lost = 0; recover(blank ? 'blank' : 'restored'); } }
  function backVeil() { const busy = H.deOpen() ? 'De-escalation' : document.querySelector('.footG.in') ? 'Foot pursuit' : document.getElementById('drill') ? 'Driving course' : H.mgLocal && H.mgLocal() ? 'Rec Room practice' : ''; if (!busy || document.querySelector('.backV')) return;
    const el = document.createElement('button'); el.type = 'button'; el.className = 'backV'; el.innerHTML = '<small>Paused</small><b>' + H.esc(busy) + '</b><span>' + (H.tapw ? H.tapw('Tap to pick it back up') : 'Tap to pick it back up') + '</span>'; document.body.appendChild(el); B.add('backVeil');
    const go = (e) => { if (e) { e.preventDefault(); e.stopPropagation(); } el.remove(); B.remove('backVeil'); mark(); removeEventListener('keydown', key, true); try { H.beep(660, .05, 'triangle', .03); } catch (x) {} H.buzz('touch'); };
    const key = (e) => { if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') go(e); }; el.addEventListener('click', go); /* on the click, not the press: a press that removed it let the click land on a choice underneath */ addEventListener('keydown', key, true); requestAnimationFrame(() => el.classList.add('in')); }
  // one shared pause clock (mobile rec 330): the time the page was hidden or held under the veil. Timed modes that run
  // on their own clock (the Rec Room's practice rounds) subtract it, so a phone call never eats a round
  let held = 0, holdAt = null; const mark = () => { const h = document.hidden || B.contains('backVeil'), n = performance.now(); if (h && holdAt == null) holdAt = n; else if (!h && holdAt != null) { held += n - holdAt; holdAt = null; } };
  const heldMs = () => held + (holdAt != null ? performance.now() - holdAt : 0);
  const save = () => { try { if (H.live()) { if (H.snap) H.snap(); H.saveNow(); } } catch (e) {} };
  document.addEventListener('visibilitychange', () => { if (document.hidden) { V.hidAt = Date.now(); mark(); save(); return; } check(); if (V.hidAt && Date.now() - V.hidAt > 3000) backVeil(); mark(); });
  addEventListener('pagehide', save); addEventListener('freeze', save);
  setInterval(() => { if (document.hidden) return; const st = H.stage(); if (st && !H.talk() && !H.deOpen()) { if (++V.stg >= 4) { V.stg = 0; try { st.close(true); } catch (e) {} note('stage'); } } else V.stg = 0; }, 500);
  return { V, check, backVeil, heldMs };
}

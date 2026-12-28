// First ten minutes: a guided first shift with a pointing hand, menu features that unlock as you reach them,
// and a Continue card on the title screen that shows where you left off.
export function installOnboard(H) {
  const S = H.S, esc = H.esc;
  S.menuSeen = S.menuSeen || {}; S.menuOpen = S.menuOpen || {};
  // players who were already playing before the tutorial existed skip it
  if (S.tutDone == null && ((S.calls || 0) > 0 || (S.xp || 0) > 150 || Object.keys(S.story || {}).some((k) => S.story[k] > 1))) S.tutDone = 1;

  // ================= 5. guided first shift =================
  // the words match the hands (mobile rec 26): a phone hears about taps and pinches, a keyboard about WASD
  const inHQ = () => { try { return !!(window.__pc && window.__pc.inside); } catch (e) { return false; } };
  const touch = () => { try { return matchMedia('(pointer:coarse)').matches; } catch (e) { return false; } };
  const STEPS = [
    { id: 'move', text: () => (touch() ? 'Tap the street to walk there. Pinch to zoom in and out.' : 'Click the street to walk there, or use WASD or the arrow keys.'), target: () => ({ world: [H.P.x + 2.5, H.P.y + 1] }), done: (st) => Math.hypot(H.P.x - st.x0, H.P.y - st.y0) > 3 },
    { id: 'goal', text: 'Your current objective is in the bar at the bottom. Follow the gold arrow to get there, then talk to whoever is waiting.', target: () => ({ el: '#objBar' }), done: (st) => H.storyBusy() || H.dlgOpen() || (S.story[H.W.did] || 0) > st.story0 },
    { id: 'car', text: () => (inHQ() ? 'First head outside: walk to the glowing spot by the door. Then ' + (touch() ? 'tap' : 'click') + ' 🚓 Car to get in.' : (touch() ? 'Tap' : 'Click') + ' 🚓 Car to get in. Driving is faster, and you can park anywhere.'), target: () => (inHQ() ? null : { el: '#bCar' }), done: () => H.P.inCar }, /* first-hour playtest: this step came up inside HQ after First Watch and Car only answered 'Head outside first' */
    { id: 'call', text: () => 'A call is coming in. ' + (touch() ? 'Tap' : 'Click') + ' Respond, then drive to the marker.', target: () => (H.call() && !H.call().accepted ? { el: '#ccGo' } : null), enter: () => H.forceCall(), done: () => H.call() && H.call().accepted },
    { id: 'radio', text: '📻 Radio is your dispatch log. Everything said on the air ends up here.', target: () => ({ el: '#bRadio' }), click: '#bRadio' },
    { id: 'menu', text: '☰ Menu holds your field journal, case files, settings and more. New things appear there as you earn them.', target: () => ({ el: '#bPause' }), click: '#bPause' }
  ];
  let tut = null, coach = null, hand = null, clicked = {};
  function startTut() {
    if (S.tutDone || tut) return; tut = { i: -1 };
    try { for (const l of H.W.lots || []) if (l.name && l.kind === 'hq') (S.disc = S.disc || {})[H.W.did + ':' + l.name] = 1; } catch (e) {} /* you've just stood at roll call in it: no 'Discovered: Patrol HQ' after the tutorial (polish26) */ coach = document.createElement('div'); coach.className = 'coach'; hand = document.createElement('div'); hand.className = 'tHand'; hand.innerHTML = '<span>👆</span>';
    document.body.appendChild(coach); document.body.appendChild(hand); next();
    document.addEventListener('click', (e) => { const s = STEPS[tut && tut.i]; if (s && s.click && e.target.closest && e.target.closest(s.click)) clicked[s.id] = 1; }, true);
  }
  function next() {
    tut.i++; if (tut.i >= STEPS.length) return finish(); const s = STEPS[tut.i]; tut.x0 = H.P.x; tut.y0 = H.P.y; tut.story0 = S.story[H.W.did] || 0; tut.entered = false; tut.shown = 0;
    coach.innerHTML = '<div class="coIn"><small>FIRST SHIFT · ' + (tut.i + 1) + ' OF ' + STEPS.length + '</small><p>' + esc(typeof s.text === 'function' ? s.text() : s.text) + '</p><button type="button" class="coSkip">Skip tutorial</button></div>';
    coach.classList.remove('pop'); void coach.offsetWidth; coach.classList.add('pop'); coach.querySelector('.coSkip').onclick = (e) => { e.stopPropagation(); finish(true); };
  }
  let doneAt = 0, busyAt = 0; // polish27: the next call waits 40 s after the basics close and 20 s after the last card or conversation closes (at most 90 s), so the end of the tutorial gets its own beat (minute 2 was ~24 messages)
  function finish(skipped) { if (!skipped) doneAt = Date.now(); S.tutDone = 1; self.__pcFT = false; H.saveS(); if (coach) coach.remove(); if (hand) hand.remove(); coach = hand = null; tut = null; if (!skipped) { H.banner('🎓', 'First shift basics: done', 'Castillo has the rest. Keep following the gold arrow.'); H.award(25, 'tutorial'); } }
  // the guided first shift is calm (polish26, satisfaction 202/207/208): while it runs, self.__pcFT lists the world spots
  // that matter right now (the step's target, the call, your car on the car step); game.js draws only the name tags and
  // pins near them, holds the field events, discoveries, banners, trophies and loot until the tutorial is done, and
  // pacing.js holds the ambient radio and toasts. Plain ?mock (tests) keeps the old behaviour, like the 20 s quiet window.
  const MQ = /[?&]mock\b/.test(location.search) && !/[?&]quiet\b/.test(location.search);
  let ftN = 0; self.__pcFT = S.tutDone || MQ ? false : []; /* from the first frame: you spawn beside HQ's door */
  function ftPts() { if (S.tutDone || MQ) return false; const o = [], p = window.__pc; try { const g = p && p.guideTarget && p.guideTarget(); if (g) o.push(g); const c = H.call(); if (c) o.push(c); const s = tut && STEPS[tut.i]; if (s && s.id === 'car' && p.pcar) o.push(p.pcar); } catch (e) {} return o; }
  function tutTick() {
    if (!(ftN++ % 6) || S.tutDone) self.__pcFT = ftPts(); /* every sixth frame is plenty: the spots barely move */
    if (!tut) { if (!S.tutDone && H.ready() && H.W) startTut(); return; }
    const s = STEPS[tut.i], quiet = (H.ready() || (s.id === 'goal' && (H.storyBusy() || H.dlgOpen()))) && !((s.id === 'radio' || s.id === 'menu') && H.call()); /* first-hour playtest: Radio and Menu were taught 1 s after Respond, while you drove to your first call; they wait until it clears */
    coach.classList.toggle('hide', !quiet); hand.classList.toggle('hide', !quiet);
    if (!quiet) return;
    if (!tut.entered && s.enter) { tut.entered = true; s.enter(); }
    if (typeof s.text === 'function') { const tx = s.text(), pe = coach.querySelector('.coIn p'); if (pe && pe.textContent !== tx) pe.textContent = tx; } /* the words follow where you are (inside or out) */
    if (s.click) tut.shown = (tut.shown || 0) + 1 / 60; /* about seconds at 60 fps; a look-only step (Radio, Menu) moves on by itself after ~15 s (polish26) */
    const ok = s.click ? clicked[s.id] || tut.shown > 15 : s.done(tut); if (ok) { H.beep(880, .08, 'triangle', .04); H.beep(1320, .12, 'triangle', .03, .08); return next(); }
    const t = s.target(); let x = null, y = null;
    if (t && t.el) { const e = document.querySelector(t.el); if (e && e.offsetParent) { const r = e.getBoundingClientRect(); x = r.left + r.width / 2; y = r.top + r.height / 2; } }
    else if (t && t.world) { const p = H.toScreen(t.world[0], t.world[1]); x = p[0]; y = p[1]; }
    if (x == null) hand.classList.add('hide'); else { hand.style.left = x + 'px'; hand.style.top = y + 'px'; hand.classList.toggle('up', y > innerHeight * .6); }
  }

  // ================= 6. features that unlock as you reach them =================
  const GATES = {
    'Academy Season': [() => (S.calls || 0) >= 1, '🌀', 'Every RP you earn now fills a season track of free cosmetic rewards.'],
    'Case Files': [() => Object.keys(S.lore || {}).length >= 5, '🗂️', 'Your lore pages are collectible cards now. Finish a district for a title.'],
    'Mystery Board': [() => Object.keys(S.clues || {}).length >= 1 || (S.story || {})[0] >= 6, '📜', 'Torn ledger pages are hidden around the city. The board has riddles.'],
    'Rival: Cadet Vance': [() => ((S.story || {})[0] || 0) >= 2, '🎖️', 'Cadet Devin Vance is first in the class. He wants a word.'],
    'Leaderboards': [() => (S.calls || 0) >= 5, '🏅', 'Weekly boards for S-ranks, lore, friends and more.'],
    'Rec Room · Mini Games': [() => (S.calls || 0) >= 2 || (S.xp || 0) >= 200, '🎮', 'Play mini games with other cadets between calls.'],
    'Class Standing': [() => (S.calls || 0) >= 1, '📊', 'See how you rank against your class this week.'],
    'New Game+ · FTO': [() => !!S.graduated, '🎖️', 'Train the next cadet: replay the story as a Field Training Officer.']
  };
  function gateMenu(items) {
    for (let i = items.length - 1; i >= 0; i--) { const lbl = items[i][0], g = GATES[lbl]; if (!g) continue; if (!g[0]()) { items.splice(i, 1); continue; }
      if (!S.menuOpen[lbl]) { const fn = items[i][1]; items[i] = [lbl + ' <i class="newTag">NEW</i>', () => { S.menuOpen[lbl] = 1; H.saveS(); fn(); }]; } }
    return items;
  }
  const UNDER_PATH = { 'Service Record': 1, 'Academy Season': 1, 'Class Standing': 1, Trophies: 1, Collections: 1 }; // these open from Your Path now
  let gT = 3;
  // item 438 (polish13): one unlock at a time, each with its reason, at least a minute and a half apart, so a returning
  // save or a big promotion never lands a wall of "new things in the menu"; the rest wait their turn (still gated)
  let gLast = -1e9;
  function gateTick(dt) { gT -= dt; if (gT > 0) return; gT = 3; if (Date.now() - gLast < 90000) return; let fresh = null; for (const [lbl, g] of Object.entries(GATES)) { if (S.menuSeen[lbl] || !g[0]()) continue; fresh = [lbl, g]; break; } if (!fresh) return;
    const [lbl, g] = fresh; S.menuSeen[lbl] = Date.now(); gLast = Date.now(); H.saveS(); const show = () => H.banner(g[1], (UNDER_PATH[lbl] ? 'New in Your Path: ' : 'New in the menu: ') + lbl.replace(' · Mini Games', ''), g[2]); const PA = typeof window !== 'undefined' && window.__pc && window.__pc.PACE; if (PA && PA.beat) PA.beat(show, { key: 'menuGate', after: 6 }); else show(); } /* polish15: the unlock waits its turn in pacing.js (a breath after any reward, never in a scene) */

  // ================= 7. Continue card on the title screen =================
  function continueCard() {
    if (!S.cs) return ''; const d = S.home || 0, ch = H.CHAPTERS.find((c) => c.d === d), at = (S.story || {})[d] || 0, goal = ch && at < ch.steps.length ? ch.steps[at].goal : 'Free patrol';
    const ago = S.lastSeen ? Math.round((Date.now() - S.lastSeen) / 60000) : null, when = ago == null ? '' : ago < 2 ? 'just now' : ago < 60 ? ago + ' min ago' : ago < 1440 ? Math.round(ago / 60) + ' hr ago' : Math.round(ago / 1440) + ' days ago';
    return '<div class="tiCont"><small>CONTINUE' + (S.fto ? ' · NEW GAME+ ' + (S.ng || 1) + ' · FTO' : '') + (when ? ' · LAST PLAYED ' + esc(when.toUpperCase()) : '') + '</small><b>' + esc(H.dname(d)) + (ch ? ' · Chapter ' + (d + 1) + ': ' + esc(ch.title) : '') + '</b><p>➤ ' + esc(goal) + '</p></div>';
  }
  return { tick: (dt) => { tutTick(); gateTick(dt); }, gateMenu, continueCard, get active() { return !!tut; }, /* true until the guided shift reaches its own call: random calls wait so the first minutes teach one thing at a time */ get holdCalls() { if (S.tutDone) { if (!doneAt || H.call()) return false; const n = Date.now(); if (document.querySelector('#dlg:not([hidden]), #modal:not([hidden])')) busyAt = n; return n - doneAt < 90000 && n < Math.max(doneAt + 40000, busyAt + 20000); } const ci = STEPS.findIndex((x) => x.id === 'call'); if (!tut || tut.i < ci) return true; if (tut.i === ci) return false; if (H.call()) return false; tut.after = tut.after || Date.now(); return Date.now() - tut.after < 45000; } /* and after it, while Radio and Menu are taught (up to 45 s), so the next call doesn't land on them and keep the tutorial open (polish26) */, finish };
}

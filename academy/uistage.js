// Never "what do I do now?" (Phase 4, item 10).
// 1) A new career starts with a quiet screen: the street, your ID card, the objective bar, Car and Menu. Everything
//    else appears the first time it's needed, with one line saying what it's for. Careers started before this
//    existed keep the full screen.
// 2) Every card and panel ends with one line saying what's next.
export function installUiStage(H) {
  const S = H.S; const save = () => setTimeout(() => { try { H.saveS(); } catch (e) {} }, 0); // never inside install: at boot game.js's save queue isn't initialised yet, and a save reloaded mid-staging threw there and the game never booted (owner's bug, 2026-12-28: stuck on PRESS TO START)
  // each piece of the screen, when it shows up, and the one line that introduces it
  const STAGES = [
    { k: 'map', sel: ['.mini', '#hExp', '#bMap', '#bMe'], when: () => !!S.tutDone, say: 'Your map is on. The gold arrow and the map always point to your next stop.' },
    { k: 'radio', sel: ['#bRadio', '#radio'], when: () => !!S.tutDone || (S.calls || 0) >= 1 || !!(H.call() && H.call().accepted), say: 'Radio is on. Everything dispatch says ends up in the log.' },
    { k: 'status', sel: ['#bX', '#offHud'], when: () => (S.calls || 0) >= 1, say: 'Your status button is on. Show yourself available to get the next call.' },
    { k: 'orders', sel: ['#orders'], when: () => (S.calls || 0) >= 1, say: 'Shift orders are on. Finish them before the shift ends for a bonus.' },
    { k: 'cases', sel: ['#qTrack'], when: () => (S.calls || 0) >= 2 || Object.keys(S.side || {}).length > 0, say: 'Cases are on. People around the city have work for you. Watch for someone waving you over.' },
    { k: 'quick', sel: ['#quick', '#sqChip'], when: () => (S.calls || 0) >= 2, say: '' },
    { k: 'locker', sel: ['#bLock'], when: () => (S.calls || 0) >= 3 || (S.xp || 0) >= 300, say: 'Your locker is open. Gear and looks you earn go there.' },
    { k: 'mastery', sel: ['#hMast'], when: () => (S.calls || 0) >= 1, say: '' }
  ];
  const css = document.createElement('style');
  css.textContent = STAGES.map((s) => 'body.uiStaged:not(.ui-' + s.k + ') :is(' + s.sel.join(',') + '){display:none!important}').join('') +
    '.uiNew{animation:uiNew 1.2s ease-out 3}@keyframes uiNew{0%{box-shadow:0 0 0 0 rgba(201,210,220,.8)}100%{box-shadow:0 0 0 14px rgba(201,210,220,0)}}' +
    '.whatNext{margin:12px 0 0;padding:8px 10px;border-radius:10px;background:rgba(201,210,220,.1);border:1px solid rgba(201,210,220,.28);font-size:.86em;line-height:1.35;color:#e3e8ee}.whatNext b{color:#c9d2dc;margin-right:4px}';
  document.head.appendChild(css);
  let sayT = -1e9;
  function apply(announce) {
    const staged = !!S.uiStage; document.body.classList.toggle('uiStaged', staged); if (!staged) return;
    S.uiSeen = S.uiSeen || {};
    let grew = false;
    let said = false; const now = performance.now();
    for (const s of STAGES) { if (!s.when()) continue; if (!document.body.classList.contains('ui-' + s.k)) { document.body.classList.add('ui-' + s.k); grew = true; } if (S.uiSeen[s.k]) continue;
      if (announce && s.say && (said || now - sayT < 8000)) continue; /* one at a time, 8 s apart (polish26: after the first call four came at once); the piece itself is already on screen */
      S.uiSeen[s.k] = 1; save();
      if (announce && s.say) { said = true; sayT = now; H.toast(s.say); for (const q of s.sel) { const e = document.querySelector(q); if (e) { e.classList.remove('uiNew'); void e.offsetWidth; e.classList.add('uiNew'); setTimeout(() => e.classList.remove('uiNew'), 4000); } } } }
    if (grew && H.relayout) H.relayout(); // panels that stack under the radio log find their place again
    if (STAGES.every((s) => S.uiSeen[s.k])) { S.uiStage = 0; save(); document.body.classList.remove('uiStaged'); } // everything is out: back to the normal screen
  }
  let t = 0;
  let PN = null, pnL = 0; // map pins come back one system at a time on a new career (pinstage.js, lazy)
  function pins(dt) { if (PN) return PN.tick(dt); if (pnL || !(S.pinStage === 1 || (S.pinStage == null && S.uiStage === 1 && !S.tutDone))) return; pnL = 1; import('./pinstage.js').then((m) => { PN = m.installPinStage({ S, saveS: H.saveS }); }).catch(() => { pnL = 0; }); }
  function tick(dt) { pins(dt); t += dt; if (t < .8) return; t = 0; apply(true); }
  // one line, what to do next, for the bottom of any card
  function nextLine() {
    const ob = document.getElementById('objBar'); if (ob && !ob.hidden && ob.dataset.t) return ob.dataset.t.split('|p')[0]; // the key carries the phone contact after '|p'; the Next line wants only the goal
    const c = H.call(); if (c && c.accepted) return 'Get to the call. Follow the marker on your map.';
    if (c && !c.accepted) return 'A call is waiting. Tap Respond to take it.';
    const n = H.nextStep && H.nextStep(); return n ? n.t + '.' : '';
  }
  function footer(html) { if (/class="(whatNext|chNext)"|data-nonext|>Next: /.test(html)) return html; /* a card with its own next step never gets a second, different one (sweep 2026-12-18) */ const n = nextLine(); return n ? html + '<p class="whatNext"><b>Next</b>' + H.esc(n) + '</p>' : html; }
  apply(false);
  return { apply, tick, nextLine, footer, start: () => { S.uiStage = 1; S.uiSeen = {}; S.pinStage = 1; S.pinSeen = {}; H.saveS(); apply(false); } };
}

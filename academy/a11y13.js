// Accessibility and comfort (mechanics 500, polish13). Loaded by shift13.js right after boot. The settings live in
// Settings (settings.js); this applies them. Nothing per frame: a 1 s check of the settings, one style sheet.
//  451  no time limits: Timers in talks, questions and looks set to "No time limit" (game.js TXF) stretch every timed
//       moment out of the way; the de-escalation already honored it
//  452  reduce flashing: the CSS animations that blink or flash (the action button's flash, warnings, the body-camera
//       light, hits, the edge pulse) play as one soft fade instead; on the canvas, the light bars, their glow on the
//       street and on wet roads, the crossing lights and the stalled car's reflectors hold a steady glow (__pcRF)
//  453  one thing at a time: the city's own interruptions wait (unit leads, rumors, nudges, rare finds, flaggers,
//       random events), the same quiet the tests run in (__pc.calm)
//  456  meters speak: the HUD's bars carry role="meter" and a spoken value for screen readers
//  460  simple HUD: the extras step back (next goals, the compass, explored, the combo and the streak)
//  462  left-handed: the action buttons and zoom move to the left edge, the abilities to the right
//  463  large targets: every button is at least 52 px
//  467  pattern meters: bars get stripes, so a meter reads without color
//  468  vibration strength: full, light or off, for every buzz in the game (premium.js reads it)
// Loop: every part of the loop, for every player. Reads Settings; feeds the HUD, the dialogue clock and the city's pace.
const pc = () => (typeof window !== 'undefined' ? window.__pc : null);
const FLASHY = ['flash', 'abFlash', 'blink', 'deBlink', 'bwcRec', 'bwcNag', 'hitFx', 'dEdge', 'cgHit', 'abHit'];
const CSS = 'body.a13simple #goalHud,body.a13simple .compass,body.a13simple #hExp,body.a13simple #hCombo,body.a13simple #hStreak{display:none!important}' +
  '@media (orientation:portrait) and (max-width:700px){body.a13lefty .actBtn,body.a13lefty .zoom{right:auto!important;left:calc(8px + var(--safe-x,0px))!important}body.a13lefty .lookBtn{right:auto!important;left:calc(82px + var(--safe-x,0px))!important}body.a13lefty .abil{left:auto!important;right:calc(8px + var(--safe-x,0px))!important}}' + /* the portrait phone, mirrored */
  'body.a13big button{min-height:52px;min-width:52px}body.a13big .ackChip{min-height:52px;padding:10px 16px}' +
  'body.a13pattern .grpBar>span,body.a13pattern .rchBar>i,body.a13pattern [class*="Bar"]>i,body.a13pattern .meter>i{background-image:repeating-linear-gradient(135deg,rgba(255,255,255,.28) 0 4px,transparent 4px 9px)!important}';
export function install(H) {
  const P = pc(); if (!P || install.done) return; install.done = true; const S = H.S; S.cfg = S.cfg || {}; if (S.cfg.haptics == null) S.cfg.haptics = true; if (!S.cfg.flash) S.cfg.flash = 'normal';
  { const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st); }
  // 468: Settings' Vibration (full, light, off) is read by the one haptic gateway (premium.js buzz)
  // 452: rewrite the flashing keyframes as one soft fade (and back when it's turned off)
  const saved = new Map(); function flashes(off) { for (const sh of document.styleSheets) { let rules; try { rules = sh.cssRules; } catch (e) { continue; } for (const r of rules) { if (r.type !== 7 || FLASHY.indexOf(r.name) < 0) continue;
    if (off && !saved.has(r)) { saved.set(r, [...r.cssRules].map((k) => k.cssText)); while (r.cssRules.length) r.deleteRule(r.cssRules[0].keyText); r.appendRule('0%{opacity:.85}'); r.appendRule('100%{opacity:1}'); }
    else if (!off && saved.has(r)) { while (r.cssRules.length) r.deleteRule(r.cssRules[0].keyText); saved.get(r).forEach((t) => r.appendRule(t)); saved.delete(r); } } } }
  // 456: the HUD's bars, read aloud as numbers
  function meters() { const set = (el, name, now, max) => { if (!el) return; el.setAttribute('role', 'meter'); el.setAttribute('aria-label', name); el.setAttribute('aria-valuemin', '0'); el.setAttribute('aria-valuemax', String(max)); el.setAttribute('aria-valuenow', String(Math.round(now))); el.setAttribute('aria-valuetext', Math.round(now) + ' of ' + max); };
    const m = S.morale == null ? 70 : S.morale; document.querySelectorAll('[title="Morale"]').forEach((el) => set(el, 'Morale', m, 100));
    const mast = document.getElementById('hMast'); if (mast) { const n = parseInt((document.getElementById('hMastN') || {}).textContent, 10); if (!isNaN(n)) set(mast, 'District mastery, percent', n, 100); }
    const rk = document.getElementById('hRank'); if (rk) rk.setAttribute('aria-label', 'Rank and RP: ' + rk.textContent.replace(/\s+/g, ' ').trim()); }
  let last = ''; function tick() { const c = S.cfg, k = [c.flash, c.oneAtATime, c.simpleHud, c.lefty, c.bigTargets, c.patternMeters, c.timers].join('|'); meters(); if (k === last) return; last = k;
    const b = document.body.classList; b.toggle('a13simple', !!c.simpleHud); b.toggle('a13lefty', !!c.lefty); b.toggle('a13big', !!c.bigTargets); b.toggle('a13pattern', !!c.patternMeters); flashes(c.flash === 'reduced'); globalThis.__pcRF = c.flash === 'reduced' ? 1 : 0; /* the canvas's emergency lights (world.js, game.js, feel.js) glow steady */
    try { if (c.oneAtATime) P.calm(true); else if (P.calm && last0 && !/[?&]calm\b/.test(location.search)) P.calm(false); } catch (e) {} last0 = !!c.oneAtATime; }
  let last0 = false; tick(); setInterval(tick, 1000);
  const api = { tick, flashes, meters }; window.__a13 = api; return api;
}

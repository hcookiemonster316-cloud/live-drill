// Polish9's feedback pieces (mechanics list, Feedback and juice), loaded lazily by juice.js, never at boot.
//    7 Fact ping: you pass something a fact you've learned is about (a parked car's engine block is cover, a hedge is
//      concealment, cones mark a work zone, a dark block at night) and a small gold ping marks it for a few seconds. Tap
//      it: that fact comes due today and you answer it there, one question; right on the spot pays the due-day review.
//   35 Wave back: a regular who greets you and waves gets a wave back on your first tap (the next tap talks). Once a day
//      each, a heart rises over them; every third day you waved back, they warm a step (up to two hearts).
//   11 Partner's face: a small portrait of your partner on the shift card reacts to what you do: a nod (proud) or a
//      grin (laugh, once they trust you) at a good choice, a wince (worried) or a glare (angry, while trust is low) at a
//      bad one, a wince when you stop hard with them in the car; it trusts its way from one to the other.
//   20 Edge pulse: something that needs you (a cue someone is waving you to, a unit asking for help) starts off screen:
//      a soft glow pulses at the edge of the screen on its side, with a two-note tone panned to that side.
// Loop: drive the city (pings, waves, pulses on the way) -> learning as play (the review) and the city remembers (a
// regular's trust). Reads learn.js's facts and review clock, the props near you, the regulars' greeting barks
// (polish.js), the cues (cues.js); feeds the review (S.fdue, the due-day RP in mechb.js), regulars' trust and the cues
// you choose to go to. Pacing: a ping waits its turn in PACE.beat (never on a call, never beside another beat), one at
// a time, a minute and a half apart at least, five a shift at most. Cheap: one check a second over the props in the
// view's screen buckets (the spatial index), one element per ping or pulse, moved only while it lives.
import { answer } from './answer.js';
let H = null, S = null, CSS = false;
const q = (k) => typeof location !== 'undefined' && new RegExp('[?&]' + k + '\\b').test(location.search), off = (k) => q('mock') && !q(k); /* test runs opt in with &fping, &waveb, &edge, &ptface */
const pc = () => (typeof window !== 'undefined' && window.__pc) || null;
const esc = (t) => String(t == null ? '' : t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const busy = () => { const q = (s) => { const e = document.querySelector(s); return !!(e && e.getClientRects().length); }; return q('#dlg:not([hidden])') || q('.modal.open') || q('#modal:not([hidden])') || q('.scBox') || q('.promo') || q('.paySlip') || q('.jBook') || !!document.querySelector('.ringOn, .callCard.on'); };
const toastUp = () => { const t = document.getElementById('toast'); return !!(t && !t.hidden && t.getClientRects().length && +getComputedStyle(t).opacity > .1); }; /* one thing at a time: a ping waits out a toast */
function css() { if (CSS) return; CSS = true; const s = document.createElement('style'); s.textContent =
  '.fPing{position:fixed;left:0;top:0;z-index:55;display:flex;align-items:center;gap:5px;padding:3px 9px 3px 3px;border:1.5px solid #f5b800;border-radius:999px;background:rgba(11,22,48,.86);color:#ffe9a8;font:700 12px/1 Meridian,sans-serif;letter-spacing:.04em;cursor:pointer;box-shadow:0 0 0 1px rgba(12,16,28,.6),0 0 14px rgba(245,184,0,.45);opacity:0;transform:translate(-50%,-100%) scale(.6);transition:opacity .25s,transform .3s cubic-bezier(.2,1.4,.4,1);min-height:30px}' +
  '.fPing::after{content:"";position:absolute;left:50%;bottom:-7px;margin-left:-6px;border:6px solid transparent;border-top-color:#f5b800;border-bottom:0}.fPing.on{opacity:1;transform:translate(-50%,-100%) scale(1)}.fPing.out{opacity:0;transform:translate(-50%,-110%) scale(.8)}' +
  '.fPing i{width:22px;height:22px;border-radius:50%;background:#f5b800;color:#13244a;display:flex;align-items:center;justify-content:center;font-style:normal;font-size:13px;position:relative}' +
  '.fPing i::after{content:"";position:absolute;inset:-3px;border-radius:50%;border:2px solid rgba(245,184,0,.8);animation:fPg 1.4s ease-out infinite}' +
  '@keyframes fPg{from{transform:scale(.8);opacity:.9}to{transform:scale(1.9);opacity:0}}' +
  '.wvHeart{position:fixed;z-index:55;pointer-events:none;color:#f472b6;font:700 18px/1 Meridian,sans-serif;text-shadow:0 0 0 #3b0a1e,0 1px 0 rgba(12,16,28,.7);transform:translate(-50%,-50%);animation:wvH 1.3s ease-out forwards}.wvHeart.up{font-size:26px;color:#fb7185}' +
  '@keyframes wvH{0%{transform:translate(-50%,-30%) scale(.5);opacity:0}20%{transform:translate(-50%,-60%) scale(1.15);opacity:1}to{transform:translate(-50%,-190%) scale(1);opacity:0}}' +
  '.edgeP{position:fixed;z-index:59;pointer-events:none;width:150px;height:150px;margin:-75px 0 0 -75px;border-radius:50%;background:radial-gradient(circle,rgba(253,230,138,.8),rgba(245,184,0,.32) 38%,rgba(245,184,0,0) 70%);animation:edP 1.1s ease-in-out 2 forwards;opacity:0}' +
  '.edgeP::after{content:"";position:absolute;left:50%;top:50%;width:16px;height:16px;margin:-8px 0 0 -8px;border:solid #fff8e1;border-width:4px 4px 0 0;filter:drop-shadow(0 0 1.5px rgba(12,16,28,.8));transform:rotate(var(--a)) translate(-4px,4px) rotate(45deg)}' +
  '.edgeP.hot{background:radial-gradient(circle,rgba(254,202,202,.65),rgba(248,113,113,.25) 40%,rgba(248,113,113,0) 70%)}' +
  '@keyframes edP{0%{opacity:0;transform:scale(.6)}45%{opacity:1;transform:scale(1)}to{opacity:0;transform:scale(1.2)}}' +
  '.ptFace{width:22px;height:22px;border-radius:6px;flex:none;image-rendering:pixelated;box-shadow:0 0 0 1px rgba(245,184,0,.55);background:#0f172a}' +
  '.ptFace.nod{animation:ptN .5s ease-in-out 2}.ptFace.shk{animation:ptS .38s ease-in-out 2}' +
  '@keyframes ptN{50%{transform:translateY(2px)}}@keyframes ptS{25%{transform:translateX(-1.5px)}75%{transform:translateX(1.5px)}}' +
  '@media (prefers-reduced-motion: reduce){.ptFace.nod,.ptFace.shk{animation:none}.fPing i::after{animation:none}.edgeP{animation:edPm 2.2s ease-in-out forwards}@keyframes edPm{30%{opacity:.9}to{opacity:0}}}';
  document.head.appendChild(s); }
// a soft two-note tone panned toward a side of the screen (-1 left, 1 right), through the game's own audio context
function panTone(pan, f1, f2, vol) { const p = pc(); if (!S || !S.sound || !p || !p.AC) return; const a = p.AC(); if (!a || !a.createStereoPanner) return;
  try { const v = (vol || .02) * (S.cfg && S.cfg.sfx != null ? S.cfg.sfx : .8), pn = a.createStereoPanner(); pn.pan.value = Math.max(-1, Math.min(1, pan)); pn.connect(a.destination);
    [[f1, 0], [f2, .11]].forEach(([f, w]) => { const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + w; o.type = 'sine'; o.frequency.value = f; o.connect(g); g.connect(pn); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + .32); o.start(t); o.stop(t + .36); }); } catch (e) {} }
// ---------------------------------------------------------------- 7: fact ping on the street
// what in the world a fact can be about, and which facts (by their own words, in any of the three chapters) it shows
export const SEE = [
  { t: ['car'], k: 'Cover', re: /engine block|cover is anything|bullet-resistant|cover to cover|cover can be concealment|trees and cars/i },
  { t: ['car'], k: 'Parked car', re: /parked cars? with engines|cars parked so they block/i },
  { t: ['bush', 'tree'], k: 'Concealment', re: /concealment is|examples of concealment|bushes, trees/i },
  { t: ['cone'], k: 'Work zone', re: /cones or flares|work zones?|construction zones?/i },
  { t: ['lamp'], k: 'Low light', night: 1, re: /darkness|at night|flashlight's main|illumination for|in silhouette/i },
  { t: ['bike'], k: 'Bicycle', re: /bicyclists|bicycle\b/i }];
let IDX = null, IDXN = -1; const pinged = new Set(); let pingEl = null, pingT = -1e9, pingSh = -1, pingN = 0, waiting = false;
function index() { const p = pc(), all = (p && p.L && p.L.allFacts && p.L.allFacts()) || []; if (IDX && IDXN === all.length) return IDX; IDXN = all.length; IDX = SEE.map((s) => all.filter((f) => s.re.test(f.text)).map((f) => f.id)); return IDX; }
const known = () => { let n = 0; for (const k in (S.facts || {})) n++; return n; };
const nightNow = () => { const p = pc(), h = p && p.hourNow ? p.hourNow() : 12; return h >= 18 || h < 6; };
// the fact this thing shows: one you know, not pinged this shift, asked longest ago
function factFor(i) { const ids = index()[i] || [], fs = S.fseen || {}, F = S.facts || {}; let best = null, bt = Infinity; for (const id of ids) { if (!F[id] || pinged.has(id)) continue; const t = fs[id] || 0; if (t < bt) { bt = t; best = id; } } return best; }
function onScreen(p, x, y, m) { const s = p.scr(x, y); return s[0] > m && s[0] < innerWidth - m && s[1] > m + 40 && s[1] < innerHeight - m - 60 ? s : null; }
// something near you, on screen, that a fact you know is about
function spot() { const p = pc(); if (!p || !p.W || !p.P || !p.eachVisProp) return null; const P = p.P, night = nightNow(), seen = [];
  const c = p.cam; if (!c) return null; p.eachVisProp(c.x - 420, c.y - 320, c.x + 420, c.y + 320, (o) => /* the index is in screen buckets around the camera */ { if (seen.length < 24 && Math.hypot(o.x - P.x, o.y - P.y) < 4.5) seen.push(o); });
  for (const w of p.peds || []) if (w.bike && Math.hypot(w.x - P.x, w.y - P.y) < 4.5) seen.push({ t: 'bike', x: w.x, y: w.y, ent: w });
  for (let i = 0; i < SEE.length; i++) { const s = SEE[i]; if (s.night && !night) continue; const o = seen.find((x) => s.t.indexOf(x.t) >= 0 && onScreen(p, x.x, x.y, 30)); if (!o) continue; const id = factFor(i); if (id) return { o, id, k: s.k }; }
  return null; }
function pingCheck() { const p = pc(); if (off('fping') || !p || !p.W || !H.PACE || pingEl || waiting) return; const sh = (p.MEM && p.MEM.shiftNo) || 0; if (sh !== pingSh) { pingSh = sh; pingN = 0; pinged.clear(); }
  if (pingN >= 5 || performance.now() - pingT < 90000 || known() < 3 || p.inside || p.P.boat || !p.free || busy() || toastUp()) return; /* introduced once you know a few facts; never more than one at a time */
  if (!spot()) return; waiting = true; H.PACE.beat(() => { waiting = false; const s = spot(); if (s && !busy() && !toastUp()) ping(s); }, { key: 'factping' }); setTimeout(() => { waiting = false; }, 30000); }
function ping(s) { const p = pc(); css(); pingT = performance.now(); pingN++; pinged.add(s.id); const el = document.createElement('button'); el.type = 'button'; el.className = 'fPing'; el.innerHTML = '<i>📓</i>' + esc(s.k); el.setAttribute('aria-label', s.k + ': something you have studied. Tap to review it.'); el.dataset.fid = s.id; document.body.appendChild(el); pingEl = el;
  const ent = s.o.ent || s.o, t0 = performance.now(); let raf = 0; const place = () => { if (!el.isConnected) return; const pos = p.scr(ent.x, ent.y), lift = 7 - 4 * ((p.cam && p.cam.z) || 1); /* scr() is head height; the pointer sits on the thing's top */ el.style.left = Math.round(pos[0]) + 'px'; el.style.top = Math.round(pos[1] - lift) + 'px'; el.style.visibility = busy() ? 'hidden' : ''; if (performance.now() - t0 > 9000) return gone(); raf = requestAnimationFrame(place); };
  const gone = () => { cancelAnimationFrame(raf); el.classList.remove('on'); el.classList.add('out'); setTimeout(() => el.remove(), 320); if (pingEl === el) pingEl = null; };
  place(); requestAnimationFrame(() => el.classList.add('on')); if (S.sound && H.beep) { H.beep(1568, .05, 'triangle', .014); H.beep(2093, .08, 'triangle', .011, .06); }
  el.onclick = (e) => { e.stopPropagation(); gone(); review(s.id, s.k, el); }; if (H.stat) H.stat('factPing'); }
// tap: the fact comes due today and you answer it here, one question (learn.js record pays the due-day review)
export function review(id, k, at) { const p = pc(); if (!p || !p.factQ || !p.runQuestions) return; const q = p.factQ(id); if (!q) return; S.fdue = S.fdue || {}; S.fdue[id] = Date.now() - 1000; if (H.saveS) H.saveS();
  answer('tap', at); if (H.stat) H.stat('factPingTap');
  p.runQuestions('<h2>📓 Today\'s review</h2><p class="mSub">One question from your notebook. Answered here, it counts as today\'s review.</p>', [q], () => { try { p.closeModal(); } catch (e) {} }); }
// ---------------------------------------------------------------- 35: wave back at a regular who waves
// polish.js marks the moment a regular greets you with a wave (r._greet); game.js asks VAR.waveB before a talk opens
export function waveB(r) { const p = pc(); if (off('waveb') || !r || !r.n || r.n.cat || !r._greet || performance.now() - r._greet > 5000 || r._wb === r._greet || !p || !p.P || p.P.inCar) return false; r._wb = r._greet;
  try { if (p.ia && p.ia.anim) p.ia.anim('talk', r.x, r.y); } catch (e) {} /* your officer raises a hand; they wave again */
  const id = r.n.id, day = (S.cal && S.cal.day) || 1, W = (S.waveB = S.waveB || {}), w = W[id] || (W[id] = [0, 0]); let up = false; css();
  if (w[1] !== day) { w[1] = day; w[0]++; const h = (S.npc || {})[id] || 0; if (w[0] % 3 === 0 && h < 2 && p.trustSet) { p.trustSet(id, h + 1); up = true; } if (H.stat) H.stat('waveBack'); if (H.saveS) H.saveS();
    const pos = p.scr(r.x, r.y), el = document.createElement('div'); el.className = 'wvHeart' + (up ? ' up' : ''); el.textContent = '♥'; el.style.left = Math.round(pos[0]) + 'px'; el.style.top = Math.round(pos[1] - 58 * ((p.cam && p.cam.z) || 1)) + 'px'; document.body.appendChild(el); setTimeout(() => el.remove(), 1400);
    answer(up ? 'small' : 'tap', { x: pos[0], y: pos[1] - 40 }); }
  else if (S.sound && H.beep) H.beep(880, .05, 'sine', .015);
  return true; }
// ---------------------------------------------------------------- 11: your partner's face on the shift card
// game.js's ptReact (a choice your partner has a view on) calls VAR.ptFace; the trust pips' up/down pulse and a hard stop
// in the car (a new skid mark) read here. The portrait is drawn once per expression (game.js caches each look's sprite)
// and only redrawn when the expression changes.
let face = null, faceEx = '', faceT = 0, faceK = '', faceObs = null, skids = 0, faceIn = 0;
function faceEl() { const box = document.getElementById('hPtn'), p = pc(); if (off('ptface') || !box || box.hidden || !p || !p.VAR || !p.drawFace) return null; const pt = p.VAR.partner && p.VAR.partner(); if (!pt) return null;
  if (!face || !face.isConnected) { css(); face = document.createElement('canvas'); face.className = 'ptFace'; face.width = face.height = 44; face.setAttribute('aria-hidden', 'true'); faceK = ''; }
  if (face.parentNode !== box || box.firstChild !== face) box.insertBefore(face, box.firstChild);
  const k = pt.id + '|' + faceEx; if (k !== faceK) { const r = p.drawFace(face, pt.id, faceEx || ''); if (r) faceK = k; } return face; }
export function react(good, why) { const p = pc(), pt = p && p.VAR && p.VAR.partner && p.VAR.partner(); if (!pt) return; const tr = (p.PART && p.PART.trust) ? p.PART.trust(pt.k) : 50;
  faceEx = good ? (tr >= 70 ? 'laugh' : 'proud') : (tr < 35 ? 'angry' : why === 'stop' ? 'worried' : tr >= 70 ? 'worried' : 'hurt'); faceT = performance.now() + 1700; { const box = document.getElementById('hPtn'); if (box && box.hidden && p.inside && !off('ptface')) { box.hidden = false; faceIn = 1; } } /* indoors the partner line is put away; the face comes out for its reaction, then goes back (nothing important happens silently) */ const el = faceEl(); if (!el) return;
  el.classList.remove('nod', 'shk'); void el.offsetWidth; el.classList.add(good ? 'nod' : 'shk'); if (H.stat) H.stat('ptFace'); }
function faceTick() { const p = pc(); if (faceEx && performance.now() > faceT) { faceEx = ''; if (face) face.classList.remove('nod', 'shk'); if (faceIn) { faceIn = 0; try { p.ptnHud(); } catch (e) {} } } faceEl();
  const box = document.getElementById('hPtn'); if (box && !faceObs && typeof MutationObserver !== 'undefined') { let was = ''; faceObs = new MutationObserver(() => { const now = box.classList.contains('up') ? 'up' : box.classList.contains('dn') ? 'dn' : ''; if (now && now !== was) react(now === 'up', 'trust'); was = now; if (face && box.firstChild !== face) faceEl(); }); /* the pips' own pulse class, read, never removed */ faceObs.observe(box, { attributes: true, attributeFilter: ['class'], childList: true }); }
  const n = (p && p.FEEL && p.FEEL.skidN) || 0; if (p && p.P && p.P.inCar && n > skids && p.VAR && p.VAR.partner && p.VAR.partner()) react(false, 'stop'); skids = n; }
// ---------------------------------------------------------------- 20: a pulse at the edge for what needs you off screen
let edgeT = -1e9;
function edgeCheck() { const p = pc(), C = p && p.ia && p.ia.CUES; if (off('edge') || !C || !p.W || p.inside || busy() || performance.now() - edgeT < 6000) return; const tn = performance.now();
  for (const c of C.list) { if (c._edge || (c.w || 1) < 2 || tn - (c.born || 0) > 20000) continue; const e = c.ent, x = e ? e.x : c.x, y = e ? e.y : c.y; if (x == null) continue; const s = p.scr(x, y), m = 12;
    if (s[0] > m && s[0] < innerWidth - m && s[1] > m && s[1] < innerHeight - m) { c._edge = 1; continue; } /* it started on screen: its own ring is enough */
    c._edge = 1; edgeT = tn; pulse(s, (c.w || 1) >= 3); if (H.stat) H.stat('edgePulse'); return; } }
export function pulse(s, hot) { css(); const cx = innerWidth / 2, cy = innerHeight / 2, dx = s[0] - cx, dy = s[1] - cy, k = Math.min(Math.abs((cx - 18) / (dx || 1e-6)), Math.abs((cy - 18) / (dy || 1e-6)), 1), el = document.createElement('div');
  el.className = 'edgeP' + (hot ? ' hot' : ''); el.style.setProperty('--a', Math.round(Math.atan2(dy, dx) * 180 / Math.PI) + 'deg'); /* the chevron points the way */ el.style.left = Math.round(cx + dx * k) + 'px'; el.style.top = Math.round(cy + dy * k) + 'px'; el.setAttribute('aria-hidden', 'true'); document.body.appendChild(el); setTimeout(() => el.remove(), 2400);
  panTone(dx / cx, hot ? 988 : 880, hot ? 1319 : 1175, .018); return el; }
export function installJuice2(H0) { H = H0; S = H.S; const p = pc(); if (p && p.VAR) { p.VAR.waveB = waveB; p.VAR.ptFace = (g) => { try { react(g); } catch (e) {} }; }
  setInterval(() => { try { pingCheck(); } catch (e) {} }, 1000); setInterval(() => { try { edgeCheck(); } catch (e) {} try { faceTick(); } catch (e) {} }, 300);
  return { react, faceTick, get faceEx() { return faceEx; }, pingCheck, spot, ping, review, waveB, pulse, edgeCheck, get pingEl() { return pingEl; }, reset: () => { pingT = -1e9; pingN = 0; pinged.clear(); edgeT = -1e9; } }; }

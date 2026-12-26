// Monthly firearms qualification (mechanics item 136). Once a month, after you know some of Lesson 1.1, the range master
// calls you in: three safety checks first (the facts, through the same record as every question: missed ones come
// back for review), then a sim course of fire on a paper target: three strings at 7, 15 and 25 yards, each against the
// clock. The front sight drifts with your breathing; you press when it settles. Once in the second string the pistol
// clicks: tap, rack, then keep firing (Phase I clearance, Lesson 3.4). The score sets a badge: Marksman, Sharpshooter or
// Expert, shown on your ID card, with qualification pay and RP. Under the line is a remedial session next shift with
// the range master, never a lost career. Sim rounds only, on a training range.
// Loop: learning as play -> your career grows. Reads the Safety facts (learn.js) and the month; feeds the ID card
// (S.qual), cash and RP, and spaced review. Loaded only when the range calls you in (mechb.js imports it lazily).
// Cheap: one small canvas, drawn only while a string is live.
import { qualBadge } from './mechb.js';
import { factList, factQ, record } from './learn.js';
const BADGES = [[90, 'Expert', 60, 40], [80, 'Sharpshooter', 40, 30], [70, 'Marksman', 25, 20]];
// the qualification target: a silhouette on a paper backer, like the one on a real line (a dark torso and head with
// light scoring rings), lit from the upper left with the ink outline. Painted once per string into its own canvas.
export function silhouette(R, CX, CY) { const c = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(520, 300) : Object.assign(document.createElement('canvas'), { width: 520, height: 300 }), g = c.getContext('2d');
  const bw = R * 1.25, top = Math.max(4, CY - R * 1.25); g.fillStyle = '#d9cba8'; g.fillRect(CX - bw, top - 2, bw * 2, 300 - top + 2); /* the paper backer */
  const sh = g.createLinearGradient(CX - bw, top, CX + bw, 300); sh.addColorStop(0, 'rgba(255,248,230,.35)'); sh.addColorStop(1, 'rgba(60,70,110,.18)'); g.fillStyle = sh; g.fillRect(CX - bw, top - 2, bw * 2, 300 - top + 2);
  g.strokeStyle = 'rgba(12,16,28,.5)'; g.lineWidth = 1.5; g.strokeRect(CX - bw + .5, top - 1.5, bw * 2 - 1, 300 - top + 2);
  const hy = CY - R * 1.0, hr = R * .2; g.fillStyle = '#1d2333'; g.beginPath(); g.ellipse(CX, hy, hr * .85, hr, 0, 0, 7); g.fill(); /* head */
  g.beginPath(); g.moveTo(CX - hr * .5, hy + hr * .8); g.lineTo(CX + hr * .5, hy + hr * .8); g.lineTo(CX + hr * .6, CY - R * .72); g.lineTo(CX - hr * .6, CY - R * .72); g.fill(); /* neck */
  g.beginPath(); g.moveTo(CX - R * .3, CY - R * .78); g.quadraticCurveTo(CX - R * 1.0, CY - R * .74, CX - R * 1.02, CY - R * .3); g.lineTo(CX - R * .92, 300); g.lineTo(CX + R * .92, 300); g.lineTo(CX + R * 1.02, CY - R * .3); g.quadraticCurveTo(CX + R * 1.0, CY - R * .74, CX + R * .3, CY - R * .78); g.closePath(); g.fill(); /* shoulders and torso */
  const hl = g.createRadialGradient(CX - R * .5, CY - R * .7, 2, CX - R * .5, CY - R * .7, R * .9); hl.addColorStop(0, 'rgba(150,170,220,.22)'); hl.addColorStop(1, 'rgba(150,170,220,0)'); g.fillStyle = hl; g.fill(); /* the upper-left key on the cloth */
  g.strokeStyle = 'rgba(12,16,28,.5)'; g.lineWidth = 2; g.stroke();
  [[1.0, .35], [.75, .5], [.5, .65], [.25, .8]].forEach(([f, a]) => { g.strokeStyle = 'rgba(232,220,192,' + a + ')'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(CX, CY, R * .8 * f, R * f, 0, 0, 7); g.stroke(); }); /* the scoring rings, light on the dark */
  g.fillStyle = 'rgba(232,220,192,.7)'; g.font = Math.round(R * .12 + 6) + 'px Meridian, sans-serif'; g.textAlign = 'center'; g.fillText('X', CX, CY + R * .05); return c; }
// Phase I clearance as the book teaches it (Lesson 3.4): finger off and muzzle safe in your workspace, then tap, rack, ready
const JAM = [['idx', 'Finger off, muzzle safe', 'Not yet. Finger off the trigger and the muzzle safe first.'], ['tap', 'Magazine: tap it home', 'Not yet. Tap the magazine home first.'], ['rack', 'Slide: rack it', 'Not yet. Rack the slide first.'], ['ready', 'Ready: back on target', 'Not yet. Back on target comes last.']];
const STR = [{ yd: 7, n: 6, t: 9, r: 1 }, { yd: 15, n: 6, t: 12, r: .72, jam: 1 }, { yd: 25, n: 4, t: 12, r: .52 }];
export const monthKey = () => new Date().toISOString().slice(0, 7);
export const badgeFor = (pct) => (BADGES.find((b) => pct >= b[0]) || null);
// the safety checks: three Lesson 1.1 facts, unlearned first
function checks(S) { const fs = factList([0]).slice().sort((a, b) => ((S.facts || {})[a.id] ? 1 : 0) - ((S.facts || {})[b.id] ? 1 : 0) || Math.random() - .5); const out = []; for (const f of fs) { const q = factQ(f.id); if (q && !q.multi && q.opts && q.opts.length >= 3) out.push(q); if (out.length === 3) break; } return out; }
export function openQual(H, done) {
  const S = H.S, el = document.createElement('div'); el.className = 'gunG qualG'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Range qualification');
  el.innerHTML = '<div class="ggBox"><small>ACADEMY RANGE · MONTHLY QUALIFICATION · SIM ROUNDS</small><h3></h3><p class="qP"></p><div class="qBody"></div><div class="ggAct"><button type="button" class="ghost ggLeave">Step away</button></div></div>';
  document.body.appendChild(el); requestAnimationFrame(() => el.classList.add('in'));
  const q = (s) => el.querySelector(s), body = q('.qBody'); let live = true, raf = 0;
  const close = (r) => { if (!live) return; live = false; cancelAnimationFrame(raf); document.removeEventListener('keydown', key); el.classList.remove('in'); setTimeout(() => el.remove(), 220); done && done(r); };
  const key = (e) => { if (e.key === 'Escape') close(null); if (e.key === ' ' && fire) { e.preventDefault(); fire(); } }; document.addEventListener('keydown', key); q('.ggLeave').onclick = () => close(null);
  let fire = null;
  // stage 1: three safety checks; two right lets you on the line
  const qs = checks(S); let k = 0, right = 0;
  function ask() { const x = qs[k]; q('h3').textContent = 'Safety check ' + (k + 1) + ' of ' + qs.length; q('.qP').textContent = 'The range master wants the rules before anyone goes to the line.';
    body.innerHTML = '<p style="color:#eef2fa">' + H.esc(x.stem) + '</p><div class="ggOpts">' + x.opts.map((o, i) => '<button type="button" data-o="' + i + '">' + H.esc(o) + '</button>').join('') + '</div><div class="ggOut"></div>';
    body.querySelectorAll('[data-o]').forEach((b) => b.onclick = () => { if (body.dataset.lock) return; body.dataset.lock = 1; const ok = +b.dataset.o === x.c; if (ok) right++; try { record(S, x, ok); } catch (e) {} H.beep(ok ? 880 : 220, .1, ok ? 'triangle' : 'sine', .04); H.PREM.buzz(ok ? 'touch' : 'confirm');
      b.style.borderColor = ok ? '#22c55e' : '#ef4444'; body.querySelector('.ggOut').textContent = ok ? 'Good.' : 'No. ' + (x.ex || x.fact || ''); setTimeout(() => { delete body.dataset.lock; k++; if (k < qs.length) ask(); else if (right >= 2) line(); else fail('safety'); }, ok ? 700 : 2200); }); }
  // stage 2: the course of fire
  let si = 0, pts = 0, shots = [], jamGold = false;
  const RDY = !!S.wReady; /* a clean weapon from the armory bench: the sights settle a little steadier (item 144, career16.js) */
  function line() { const st = STR[si]; q('h3').textContent = 'String ' + (si + 1) + ' of 3 · ' + st.yd + ' yards · ' + st.n + ' rounds in ' + st.t + ' seconds'; q('.qP').textContent = (RDY ? 'READY · you cleaned it yourself, and it shows. ' : '') + 'Press when the front sight settles in the middle. Tap the target or press Space.';
    body.innerHTML = '<canvas class="qCv" width="520" height="300" style="width:100%;border-radius:10px;background:#1a2236;touch-action:none"></canvas><div class="ggOut" aria-live="polite"></div><div class="ggAct" style="justify-content:space-between"><span class="qLeft"></span><div class="qJam" hidden role="group" aria-label="Clear the malfunction" style="display:flex;flex-wrap:wrap;gap:6px;justify-content:flex-end"></div></div>';
    const cv = body.querySelector('.qCv'), g = cv.getContext('2d'), out = body.querySelector('.ggOut'), jamB = body.querySelector('.qJam'), left = body.querySelector('.qLeft'); let jamAt = 0, jamStep = 0, jamMiss = 0, n = 0, t0 = performance.now(), jam = st.jam ? 2 + ((Math.random() * 3) | 0) : -1, jammed = false, hits = [], ph = Math.random() * 6, last = 0;
    const R = 120 * st.r, CX = 260, CY = 150;
    const sight = (now) => { const s = (now - t0) / 1000, sway = 1 + Math.max(0, s - 3) * .12, a = R * .55 * sway * (RDY ? .88 : 1); return [CX + Math.sin(s * 1.7 + ph) * a * .6 + Math.sin(s * 4.3) * a * .18, CY + Math.cos(s * 1.3 + ph) * a * .5 + Math.sin(s * 3.1 + 1) * a * .16]; };
    const paper = silhouette(R, CX, CY); /* drawn once a string, not every frame */
    function draw(now) { g.clearRect(0, 0, 520, 300); g.drawImage(paper, 0, 0);
      g.fillStyle = '#f4ead2'; g.strokeStyle = 'rgba(12,16,28,.6)'; g.lineWidth = 1; hits.forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 3.2, 0, 7); g.fill(); g.stroke(); }); /* holes show light through the dark cloth */
      const [sx, sy] = sight(now); g.strokeStyle = '#f5b800'; g.lineWidth = 2; g.beginPath(); g.arc(sx, sy, 9, 0, 7); g.moveTo(sx - 15, sy); g.lineTo(sx + 15, sy); g.moveTo(sx, sy - 15); g.lineTo(sx, sy + 15); g.stroke();
      const s = Math.max(0, st.t - (now - t0) / 1000); g.fillStyle = s < 3 ? '#ef4444' : '#f5b800'; g.fillRect(0, 294, 520 * s / st.t, 6); left.textContent = (st.n - n) + ' left'; }
    const loop = (now) => { if (!live) return; draw(now); if ((now - t0) / 1000 >= st.t) return end(); raf = requestAnimationFrame(loop); }; raf = requestAnimationFrame(loop);
    fire = () => { const now = performance.now(); if (!live || n >= st.n || jammed || now - last < 220) return; last = now;
      if (n === jam) { jammed = true; jam = -1; jamAt = performance.now(); jamStep = 0; jamMiss = 0; jamB.innerHTML = JAM.slice().sort(() => Math.random() - .5).map((x) => '<button type="button" data-j="' + x[0] + '" style="font:inherit;font-size:.82rem;padding:7px 10px;border-radius:9px;border:1px solid rgba(245,184,0,.45);background:#13244a;color:#eef2fa">' + x[1] + '</button>').join(''); jamB.hidden = false; out.textContent = 'Click. Nothing. Clear it in order.'; H.beep(160, .05, 'square', .03); H.PREM.buzz('confirm'); return; }
      const [sx, sy] = sight(now), dx = (sx - CX) / (R * .8), dy = (sy - CY) / R, d = Math.hypot(dx, dy), p = d < .25 ? 5 : d < .5 ? 4 : d < .75 ? 3 : d < 1.05 ? 2 : 0; hits.push([sx, sy]); pts += p; n++; shots.push(p);
      H.beep(90, .07, 'square', .05); H.PREM.buzz('touch'); out.textContent = p === 5 ? 'X ring.' : p ? p + ' points.' : 'Off the scoring rings.'; t0 -= 0; if (n >= st.n) setTimeout(end, 350); };
    // the malfunction drill (mechanics item 137): Phase I clearance in the book's order, against its own clock. A clean
    // clear (in order, inside four seconds) adds points to the string and a gold on the drill; a step out of order says
    // what comes first. Tapping the row (old saves' habit) takes the next step for you, slower.
    jamB.onclick = (e) => { if (!jammed) return; const b = e.target.closest && e.target.closest('[data-j]'), want = JAM[jamStep][0], got = b ? b.dataset.j : want;
      if (got !== want) { jamMiss++; b.animate && b.animate([{ transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'none' }], 240); out.textContent = JAM[jamStep][2]; H.beep(200, .05, 'sine', .03); return; }
      const bt = jamB.querySelector('[data-j="' + want + '"]'); if (bt) { bt.disabled = true; bt.style.opacity = '.45'; } H.beep(520 + jamStep * 90, .04, 'triangle', .03); jamStep++; if (jamStep < JAM.length) { out.textContent = JAM[jamStep - 1][1] + '.'; return; }
      jammed = false; jamB.hidden = true; const fast = (performance.now() - jamAt) / 1000 <= 4, gold = fast && !jamMiss && !!b; if (gold) { pts += 3; jamGold = true; } out.textContent = gold ? 'Cleared clean: tap, rack, ready. Gold on the drill.' : 'Cleared. Back on target.'; H.beep(gold ? 880 : 600, .06, 'triangle', .03); if (H.stat) { H.stat('qualJam'); if (gold) H.stat('qualJamGold'); } };
    cv.onpointerdown = (e) => { e.preventDefault(); if (fire) fire(); };
    let ended = false; function end() { if (ended) return; ended = true; fire = null; cancelAnimationFrame(raf); for (let i = n; i < st.n; i++) shots.push(0); si++; if (si < STR.length) setTimeout(line, 700); else result(); } }
  function result() { const max = STR.reduce((a, s) => a + s.n * 5, 0), pct = Math.min(100, Math.round(pts / max * 100)), b = badgeFor(pct), Q = (S.qual = S.qual || { hist: [] });
    if (RDY) { S.wReady = 0; H.stat && H.stat('wReadyUsed'); } /* the Ready mark is spent on a course of fire you finished */
    Q.m = monthKey(); Q.hist.push([Q.m, pct]); if (jamGold) Q.jg = (Q.jg | 0) + 1; /* golds on the malfunction drill */ if (Q.hist.length > 12) Q.hist.shift();
    if (!b) return fail('score', pct);
    const better = !Q.b || BADGES.findIndex((x) => x[1] === Q.b) > BADGES.indexOf(b) || Q.bm !== Q.m; Q.b = b[1]; Q.bm = Q.m; Q.pct = pct; Q.rem = 0; H.saveS();
    q('h3').textContent = b[1].toUpperCase() + ' · ' + pct + '%'; q('.qP').textContent = 'Qualified for the month. The badge goes on your ID card.';
    body.innerHTML = '<p><span class="ggStamp">' + H.esc(b[1].toUpperCase()) + '</span> ' + qualBadge(b[1], 64) + '</p><p>' + shots.filter((x) => x === 5).length + ' in the X ring · ' + shots.filter((x) => !x).length + ' off the rings' + (jamGold ? ' · malfunction drill: gold' : '') + '</p>' +
      '<style>.qSlip{display:grid;grid-template-columns:1fr auto;gap:2px 12px;margin:8px 0;padding:10px 12px;border-radius:8px;background:#f1ead8;color:#1d2333;font:13px/1.45 ui-monospace,Menlo,monospace;border:1px dashed #9a8a66}.qSlip small{grid-column:1/-1;color:#6b5a36;letter-spacing:.12em;font-size:.7rem}.qSlip b{text-align:right}.ggStamp+.qBadge{vertical-align:middle;margin-left:10px}</style><div class="qSlip"><small>PAY STUB · ' + H.esc(String(S.cs || 'Cadet')) + ' · ' + H.esc(monthKey()) + '</small><span>Qualification pay, ' + H.esc(b[1]) + '</span><b>$' + b[2] + '.00</b><span>Range points</span><b>' + b[3] + ' RP</b><span>Worn on the uniform</span><b>' + H.esc(b[1]) + ' bar</b></div>'; /* the pay you earned, on paper */
    q('.ggLeave').textContent = 'Back to patrol'; q('.ggLeave').onclick = () => { close({ b: b[1], pct }); S.cash = (S.cash || 0) + b[2]; H.award(b[3], 'range qualification: ' + b[1]); H.banner('🎯', 'Qualified: ' + b[1], pct + '% on the course. +$' + b[2] + ' qualification pay.'); if (H.stat) H.stat('qual' + b[1]); };
    try { H.PREM.buzz('event'); const m = window.__pc && window.__pc.music; if (S.sound && m && m.isOn && m.isOn()) m.sting('leadOpen'); } catch (e) {} if (better && H.stat) H.stat('qualBest'); }
  function fail(why, pct) { const Q = (S.qual = S.qual || { hist: [] }); Q.rem = 1; H.saveS(); q('h3').textContent = 'Not today'; q('.qP').textContent = '';
    body.innerHTML = '<p>' + (why === 'safety' ? 'The range master keeps you off the line until the safety rules are solid. The ones you missed will come back for review.' : 'Under the line at ' + pct + '%. The range master books you a remedial session next shift. Same course, a coach beside you.') + '</p>';
    q('.ggLeave').textContent = 'Back to patrol'; q('.ggLeave').onclick = () => close({ fail: why }); }
  if (qs.length) ask(); else line();
  return { fire: () => fire && fire(), get stage() { return qs.length && k < qs.length ? 'checks' : si < STR.length ? 'line' : 'done'; } };
}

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
import { factList, factQ, record } from './learn.js';
const BADGES = [[90, 'Expert', 60, 40], [80, 'Sharpshooter', 40, 30], [70, 'Marksman', 25, 20]];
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
  let si = 0, pts = 0, shots = [];
  function line() { const st = STR[si]; q('h3').textContent = 'String ' + (si + 1) + ' of 3 · ' + st.yd + ' yards · ' + st.n + ' rounds in ' + st.t + ' seconds'; q('.qP').textContent = 'Press when the front sight settles in the middle. Tap the target or press Space.';
    body.innerHTML = '<canvas class="qCv" width="520" height="300" style="width:100%;border-radius:10px;background:#1a2236;touch-action:none"></canvas><div class="ggOut" aria-live="polite"></div><div class="ggAct" style="justify-content:space-between"><span class="qLeft"></span><button type="button" class="qJam" hidden>Tap, rack</button></div>';
    const cv = body.querySelector('.qCv'), g = cv.getContext('2d'), out = body.querySelector('.ggOut'), jamB = body.querySelector('.qJam'), left = body.querySelector('.qLeft'); let n = 0, t0 = performance.now(), jam = st.jam ? 2 + ((Math.random() * 3) | 0) : -1, jammed = false, hits = [], ph = Math.random() * 6, last = 0;
    const R = 120 * st.r, CX = 260, CY = 150;
    const sight = (now) => { const s = (now - t0) / 1000, sway = 1 + Math.max(0, s - 3) * .12, a = R * .55 * sway; return [CX + Math.sin(s * 1.7 + ph) * a * .6 + Math.sin(s * 4.3) * a * .18, CY + Math.cos(s * 1.3 + ph) * a * .5 + Math.sin(s * 3.1 + 1) * a * .16]; };
    function draw(now) { g.clearRect(0, 0, 520, 300); g.fillStyle = '#e8dcc0'; g.beginPath(); g.ellipse(CX, CY + 4, R * .82, R * 1.1, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(12,16,28,.5)'; g.lineWidth = 2; g.stroke(); /* paper target, lit from the upper left */
      g.fillStyle = 'rgba(255,255,255,.25)'; g.beginPath(); g.ellipse(CX - R * .3, CY - R * .5, R * .3, R * .35, -.5, 0, 7); g.fill();
      [[.75, '#7a6a4e'], [.5, '#7a6a4e'], [.25, '#7a6a4e']].forEach(([f, c]) => { g.strokeStyle = c; g.lineWidth = 1.5; g.beginPath(); g.ellipse(CX, CY, R * .8 * f, R * f, 0, 0, 7); g.stroke(); });
      g.fillStyle = '#1e293b'; hits.forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 3.2, 0, 7); g.fill(); });
      const [sx, sy] = sight(now); g.strokeStyle = '#f5b800'; g.lineWidth = 2; g.beginPath(); g.arc(sx, sy, 9, 0, 7); g.moveTo(sx - 15, sy); g.lineTo(sx + 15, sy); g.moveTo(sx, sy - 15); g.lineTo(sx, sy + 15); g.stroke();
      const s = Math.max(0, st.t - (now - t0) / 1000); g.fillStyle = s < 3 ? '#ef4444' : '#f5b800'; g.fillRect(0, 294, 520 * s / st.t, 6); left.textContent = (st.n - n) + ' left'; }
    const loop = (now) => { if (!live) return; draw(now); if ((now - t0) / 1000 >= st.t) return end(); raf = requestAnimationFrame(loop); }; raf = requestAnimationFrame(loop);
    fire = () => { const now = performance.now(); if (!live || n >= st.n || jammed || now - last < 220) return; last = now;
      if (n === jam) { jammed = true; jam = -1; jamB.hidden = false; out.textContent = 'Click. Nothing. Tap, rack.'; H.beep(160, .05, 'square', .03); H.PREM.buzz('confirm'); return; }
      const [sx, sy] = sight(now), dx = (sx - CX) / (R * .8), dy = (sy - CY) / R, d = Math.hypot(dx, dy), p = d < .25 ? 5 : d < .5 ? 4 : d < .75 ? 3 : d < 1.05 ? 2 : 0; hits.push([sx, sy]); pts += p; n++; shots.push(p);
      H.beep(90, .07, 'square', .05); H.PREM.buzz('touch'); out.textContent = p === 5 ? 'X ring.' : p ? p + ' points.' : 'Off the paper.'; t0 -= 0; if (n >= st.n) setTimeout(end, 350); };
    jamB.onclick = () => { if (!jammed) return; jammed = false; jamB.hidden = true; out.textContent = 'Cleared. Back on target.'; H.beep(600, .05, 'triangle', .03); if (H.stat) H.stat('qualJam'); };
    cv.onpointerdown = (e) => { e.preventDefault(); if (fire) fire(); };
    let ended = false; function end() { if (ended) return; ended = true; fire = null; cancelAnimationFrame(raf); for (let i = n; i < st.n; i++) shots.push(0); si++; if (si < STR.length) setTimeout(line, 700); else result(); } }
  function result() { const max = STR.reduce((a, s) => a + s.n * 5, 0), pct = Math.round(pts / max * 100), b = badgeFor(pct), Q = (S.qual = S.qual || { hist: [] });
    Q.m = monthKey(); Q.hist.push([Q.m, pct]); if (Q.hist.length > 12) Q.hist.shift();
    if (!b) return fail('score', pct);
    const better = !Q.b || BADGES.findIndex((x) => x[1] === Q.b) > BADGES.indexOf(b) || Q.bm !== Q.m; Q.b = b[1]; Q.bm = Q.m; Q.pct = pct; Q.rem = 0; H.saveS();
    q('h3').textContent = b[1].toUpperCase() + ' · ' + pct + '%'; q('.qP').textContent = 'Qualified for the month. The badge goes on your ID card.';
    body.innerHTML = '<p><span class="ggStamp">' + H.esc(b[1].toUpperCase()) + '</span></p><p>' + shots.filter((x) => x === 5).length + ' in the X ring · ' + shots.filter((x) => !x).length + ' off the paper</p>';
    q('.ggLeave').textContent = 'Back to patrol'; q('.ggLeave').onclick = () => { close({ b: b[1], pct }); S.cash = (S.cash || 0) + b[2]; H.award(b[3], 'range qualification: ' + b[1]); H.banner('🎯', 'Qualified: ' + b[1], pct + '% on the course. +$' + b[2] + ' qualification pay.'); if (H.stat) H.stat('qual' + b[1]); };
    try { H.PREM.buzz('event'); const m = window.__pc && window.__pc.music; if (S.sound && m && m.isOn && m.isOn()) m.sting('leadOpen'); } catch (e) {} if (better && H.stat) H.stat('qualBest'); }
  function fail(why, pct) { const Q = (S.qual = S.qual || { hist: [] }); Q.rem = 1; H.saveS(); q('h3').textContent = 'Not today'; q('.qP').textContent = '';
    body.innerHTML = '<p>' + (why === 'safety' ? 'The range master keeps you off the line until the safety rules are solid. The ones you missed will come back for review.' : 'Under the line at ' + pct + '%. The range master books you a remedial session next shift. Same course, a coach beside you.') + '</p>';
    q('.ggLeave').textContent = 'Back to patrol'; q('.ggLeave').onclick = () => close({ fail: why }); }
  if (qs.length) ask(); else line();
  return { fire: () => fire && fire(), get stage() { return qs.length && k < qs.length ? 'checks' : si < STR.length ? 'line' : 'done'; } };
}

// Tap a meter to see what filled it (mechanics item 1). The HUD's meters (the ID card's rank line with RP and pay, the
// facts ring, morale, and the district's trust and exploring under the minimap) each keep a short log of what moved
// them, with where and when. A tap opens one small card beside the meter with the last five, and a "Next" line from
// Your Path, so the player learns which work pays which meter and can go do more of it.
// Loaded after boot by rewards.js (no preload, nothing at boot). Cost: award() pushes one row; a one-second check
// compares four numbers (the facts list is read only when its count moves); the card is built only when tapped.
import { factById, lessonName } from './learn.js';
import { tapw } from './inputword.js';
const N = 5, KEEP = 8;
const NAMES = { rp: ['RANK · RP AND PAY', 'What filled your rank'], facts: ['FACTS', 'What you learned'], morale: ['MORALE', 'What moved your morale'], trust: ['TRUST AND EXPLORING', 'What moved this district'] };
export function installMeters(H) {
  const S = H.S, esc = H.esc, $ = (id) => document.getElementById(id);
  const log = () => { const m = S.mlog && typeof S.mlog === 'object' ? S.mlog : (S.mlog = {}); for (const k in NAMES) if (!Array.isArray(m[k])) m[k] = []; return m; };
  // where: the nearest named place within a short walk, else the district; when: the shift clock on the HUD
  function where() { const W = H.W && H.W(), P = H.P; if (!W) return ''; if (H.inside && H.inside()) return ($('hDist') || {}).textContent || W.D.name; let best = null, bd = 64;
    for (const l of W.lots) { if (!l.name || !l.door) continue; const d = (l.door[0] - P.x) ** 2 + (l.door[1] - P.y) ** 2; if (d < bd) { bd = d; best = l; } } return best ? best.name + ', ' + W.D.name : W.D.name; }
  const clock = () => { const m = (($('hClock') || {}).textContent || '').match(/\b\d{4}\b/); return m ? m[0] + ' hrs' : ''; };
  let lastWhy = '', lastWhyT = 0;
  function push(k, d, why) { if (!d) return; const L = log()[k], at = where(), now = Date.now(), top = L[L.length - 1];
    if (top && top[2] === why && top[3] === at && now - top[0] < 4000) { top[1] += d; top[0] = now; return; } /* the same cause twice in a breath is one row */
    L.push([now, d, String(why || '').slice(0, 48), at, clock()]); if (L.length > KEEP) L.splice(0, L.length - KEEP); }
  const clean = (why) => String(why || '').split(' · ')[0].replace(/^[^A-Za-z0-9]+/, '').replace(/^./, (c) => c.toUpperCase());
  function onAward(xp, why) { if (!(xp > 0)) return; const w = clean(why); lastWhy = w; lastWhyT = Date.now(); push('rp', xp, w); }
  // the one-second check: facts (only when the learn counter moved), morale (a rise is always something you did; the slow
  // on-duty drain is summed into one row), and the district's trust and explored share
  let f0 = null, nf0 = -1, m0 = null, drain = 0, tr0 = null, did0 = -1, ex0 = null;
  const cause = (dflt) => (Date.now() - lastWhyT < 5000 && lastWhy ? lastWhy : dflt);
  function tick() { if (document.hidden) return; const W = H.W && H.W();
    let nf = 0; for (const _ in S.facts || {}) nf++; /* counted without building a list */
    if (nf !== nf0) { const ks = Object.keys(S.facts || {}); if (f0) for (const id of ks) if (!f0.has(id)) { const f = factById(id), t = f ? f.text.replace(/\s+/g, ' ') : id; push('facts', 1, (f ? 'Lesson ' + lessonName(f.les).split(':')[0] + ': ' : '') + (t.length > 44 ? t.slice(0, 43) + '…' : t)); }
      f0 = new Set(ks); nf0 = nf; }
    const m = S.morale; if (typeof m === 'number') { if (m0 != null) { const d = m - m0; if (d >= 1) { push('morale', Math.round(d), cause(S.offDuty ? 'Time off duty' : 'A good moment')); m0 = m; } else if (d <= -1) { drain += d; m0 = m; if (drain <= -3 || d <= -2) { push('morale', Math.round(drain), d <= -2 ? cause('A hard moment') : 'The shift wears on you'); drain = 0; } } } else m0 = m; }
    if (W) { const t0 = (S.trust || {})[W.did], t = typeof t0 === 'number' ? t0 : 50, ex = parseInt((($('hExp') || {}).textContent || '').replace(/\D+/g, ''), 10);
      if (W.did !== did0) { did0 = W.did; tr0 = t; ex0 = ex; }
      if (Math.abs(t - tr0) >= 1) { push('trust', Math.round(t - tr0), cause(t > tr0 ? 'People here noticed' : 'People here noticed, badly')); tr0 = t; }
      if (ex > (ex0 || 0) && ex0 != null && !isNaN(ex0)) { push('trust', ex - ex0, 'Explored new streets'); } if (!isNaN(ex)) ex0 = ex; }
  }
  setInterval(tick, 1000);
  // the card
  let CARD = null, CK = '', CT = 0;
  function ago(t) { const s = Math.round((Date.now() - t) / 1000); return s < 60 ? 'just now' : s < 3600 ? Math.round(s / 60) + ' min ago' : s < 86400 ? Math.round(s / 3600) + ' h ago' : Math.round(s / 86400) + ' d ago'; }
  function unit(k, d, why) { const sg = d > 0 ? '+' : ''; return k === 'rp' ? sg + d + ' RP · $' + Math.round(d * .4) : k === 'facts' ? '+' + d + ' fact' : k === 'morale' ? sg + d + ' morale' : /^Explored/.test(why) ? sg + d + '% map' : sg + d + ' trust'; }
  function close() { if (CARD) { CARD.remove(); CARD = null; CK = ''; } clearTimeout(CT); }
  function open(k, anchor) { if (CK === k) { close(); return; } close(); const L = log()[k].slice(-N).reverse(), nm = NAMES[k];
    let next = null; try { const p = globalThis.__pc && globalThis.__pc.PATH; next = p && p.nextStep ? p.nextStep() : null; } catch (e) {}
    const rows = L.length ? L.map((r) => '<li class="' + (r[1] < 0 ? 'dn' : 'up') + '"><em>' + esc(unit(k, r[1], r[2])) + '</em><span><b>' + esc(r[2] || 'Work') + '</b><small>' + esc([r[3], r[4], ago(r[0])].filter(Boolean).join(' · ')) + '</small></span></li>').join('')
      : '<li class="none"><span><b>Nothing yet this time.</b><small>' + esc({ rp: 'Calls, people and lessons all pay RP.', facts: 'Calls, drills and people on your beat teach facts.', morale: 'Meals, breaks and a partner\'s story lift it.', trust: 'Helping people here raises it; new streets fill the map.' }[k]) + '</small></span></li>';
    const c = document.createElement('div'); c.className = 'mtCard'; c.setAttribute('role', 'dialog'); c.setAttribute('aria-label', nm[1]); c.dataset.k = k;
    // phones have no trust chip on the HUD: the rank card carries the district's trust in one line (the meter people
    // tap first), and that line opens the trust card in place
    let tl = ''; { const hx = $('hExp'), W = H.W && H.W(); if (k === 'rp' && W && !(hx && hx.getClientRects().length)) { const t0 = (S.trust || {})[W.did], t = Math.round(typeof t0 === 'number' ? t0 : 50), lt = log().trust.slice(-1)[0];
      tl = '<button type="button" class="mtTrust"><b>' + esc(W.D.name) + ' trust ' + t + '/100</b><i style="--t:' + t + '%"></i><small>' + esc(lt ? unit('trust', lt[1], lt[2]) + ' · ' + (lt[2] || '') + ' · ' + ago(lt[0]) : 'Helping people here raises it.') + '</small></button>'; } }
    c.innerHTML = '<b class="mtK">' + nm[0] + '</b><h3>' + esc(nm[1]) + '</h3><ul>' + rows + '</ul>' + tl + (next && next.t ? '<p class="mtNext">' + esc((next.icon ? next.icon + ' ' : '') + 'Next: ' + next.t) + '</p>' : '');
    document.body.appendChild(c); CARD = c; CK = k; style();
    const r = anchor.getBoundingClientRect(), w = c.offsetWidth, h = c.offsetHeight, below = r.bottom + 6 + h < innerHeight - 8;
    c.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left)) + 'px'; c.style.top = (below ? r.bottom + 6 : Math.max(8, r.top - h - 6)) + 'px';
    if (H.buzz) H.buzz('tap'); if (H.stat) H.stat('meterTap'); S.mtSeen = 1; CT = setTimeout(close, 9000); }
  // taps: on the meter itself; a tap anywhere else closes the card. Capture, so the phone's own handlers on the cards
  // (the shift card's clean view) never see a meter tap
  const METERS = [['#hMast', 'facts'], ['.hMe .hId', 'rp'], ['#offHud > span[title="Morale"]', 'morale'], ['#hExp', 'trust']];
  document.addEventListener('click', (e) => { const t = e.target; if (!t || !t.closest) return; if (CARD && t.closest('.mtTrust')) { e.stopPropagation(); const a = CARD; CARD = null; CK = ''; open('trust', a); a.remove(); return; }
    if (CARD && t.closest('.mtCard')) { close(); return; }
    for (const [q, k] of METERS) { const el = t.closest(q); if (el) { e.stopPropagation(); open(k, el); return; } } if (CARD) close(); }, true);
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && CARD) close(); });
  // the first time the "what paid" line shows a few rewards, it says once that the card is a tap away (one line, where
  // the player is already looking: no new chip)
  let hintAt = 0; function hint() { if (S.mtSeen || log().rp.length < 3 || (S.mtHint && !hintAt)) return ''; if (!hintAt) { hintAt = Date.now(); S.mtHint = 1; } return Date.now() - hintAt < 2500 ? tapw('tap to see what filled it') : ''; }
  let styled = false; function style() { if (styled) return; styled = true; const s = document.createElement('style'); s.textContent =
    '.mtCard{position:fixed;z-index:19;width:min(300px,calc(100vw - 16px));box-sizing:border-box;padding:10px 12px 8px;border-radius:10px;background:#0b1630;border:1px solid rgba(245,184,0,.45);box-shadow:0 10px 28px rgba(0,0,0,.5);color:#eef2fa;font:600 .78rem Meridian,system-ui;animation:mtIn .18s ease-out both}' +
    '.mtCard .mtK{display:block;font-size:.6rem;letter-spacing:.14em;color:#f5b800}.mtCard h3{margin:2px 0 6px;font-size:.92rem}.mtCard ul{list-style:none;margin:0;padding:0;display:grid;gap:5px}' +
    '.mtCard li{display:flex;gap:8px;align-items:flex-start}.mtCard li em{flex:none;min-width:64px;font-style:normal;font-weight:800;color:#86efac}.mtCard li.dn em{color:#fca5a5}.mtCard li.dn em::before{content:"▼ ";font-size:.6rem}.mtCard li.up em::before{content:"▲ ";font-size:.6rem}' +
    '.mtCard li span{display:grid;min-width:0}.mtCard li b{font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.mtCard li small{color:#a5b0c7;font-size:.66rem}.mtCard .mtNext{margin:7px 0 0;padding-top:6px;border-top:1px solid rgba(255,255,255,.1);color:#fde68a;font-size:.72rem}' +
    '.ordList>div.pen span{text-decoration:none;position:relative}.ordList>div.pen span::after{content:"";position:absolute;left:0;right:0;top:55%;height:1.5px;background:var(--soft,#a5b0c7);transform-origin:left;animation:penIn .45s ease-out both}@keyframes penIn{from{transform:scaleX(0)}}.ordHead span.bump{display:inline-block;animation:ordBump .45s cubic-bezier(.2,1.6,.4,1)}@keyframes ordBump{35%{transform:scale(1.35);color:#f5b800}}@media (prefers-reduced-motion:reduce){.ordList>div.pen span::after,.ordHead span.bump{animation:none}}' +
    '.mtCard .mtTrust{display:grid;gap:3px;width:100%;margin:8px 0 0;padding:6px 8px;border-radius:8px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.04);color:inherit;font:inherit;text-align:left;cursor:pointer}.mtCard .mtTrust b{font-size:.74rem}.mtCard .mtTrust i{display:block;height:4px;border-radius:2px;background:linear-gradient(90deg,#f5b800 var(--t),rgba(255,255,255,.14) var(--t))}.mtCard .mtTrust small{color:#a5b0c7;font-size:.64rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '.hMe .hId,#hMast,#hExp,#offHud>span[title="Morale"]{cursor:pointer}@keyframes mtIn{from{opacity:0;transform:translateY(-4px)}}@media (prefers-reduced-motion:reduce){.mtCard{animation:none}}';
    document.head.appendChild(s); }
  setTimeout(style, 0);
  // shift order tick-off (mechanics item 19): when an order completes, the panel redraws; the newly done line gets a pen
  // stroke drawn across it under the completion chime, and the 0/3 counter bounces. One observer on the orders panel, which
  // only fires when it redraws
  let ordDone = -1; const ordEl = $('orders');
  if (ordEl && typeof MutationObserver !== 'undefined') new MutationObserver(() => { const rows = ordEl.querySelectorAll('.ordList > div'), d = ordEl.querySelectorAll('.ordList > div.ok').length;
    if (ordDone >= 0 && d > ordDone) { const ok = ordEl.querySelectorAll('.ordList > div.ok'); const fresh = ok[ok.length - 1]; if (fresh) fresh.classList.add('pen'); const sp = ordEl.querySelector('.ordHead span'); if (sp) sp.classList.add('bump');
      /* the completion chime already plays (game.js); the stroke lands under it, with the nib's scratch */ setTimeout(() => { try { const F = globalThis.__pc && globalThis.__pc.FEEL; if (F && F.UI && F.UI.pen) F.UI.pen(); } catch (e) {} }, 60); }
    ordDone = rows.length ? d : ordDone; }).observe(ordEl, { childList: true });
  return { onAward, open, close, tick, hint, log, get card() { return CARD; } };
}

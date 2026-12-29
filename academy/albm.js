// Satisfaction 92 (Mech-AH): your best moments, in a photo album in your locker at the station. Each shift's moment
// that mattered most (watchlog.js S.moments: the call, the court date, the regular, the pursuit you called off, what
// your partner said) becomes a page: a snapshot of the place and the hour, what happened, why it mattered, the shift
// and the district. Your locker is the one by the locker-room door; when a page has gone in since you last looked, a
// fresh photo is taped to its door (a small light catches it), the in-world lead. Open the locker and browse (arrows,
// swipe, or the buttons). The first look at a new page pays: the page you made, 5 RP for it, and a line from your
// partner or the sergeant about that day.
// Loop: the city remembers -> your career grows (a record you can hold). Reads watchlog's moments, the partner
// (S.partner) and the station interior (precinct.js calls it; interiors.js draws 'albump' and skips the locker's
// stand-in staff); feeds RP (award) and the How to Play stat albumSeen; the voice over your shoulder is your partner (S.vpart) or Castillo. Save: S.prec.albAt (the newest page you've
// seen). Cheap: nothing per frame; the album is HTML built when you open it.
const pc = () => globalThis.__pc || {};
const ICON = { court: '⚖', echo: '📬', dilemma: '🤔', regular: '🤝', pursuit: '🚓', back: '🔁', scene: '🔎', call: '📻', partner: '👮', passed: '✋' };
const SKY = [['#f6c177', '#7aa2c9'], ['#9cc5e8', '#5b8fbf'], ['#e8946a', '#4b4a7a'], ['#1e2a4a', '#0b1020']]; // dawn, day, dusk, night
const SAYS = ['That one. I still think about that day.', 'Good page. Keep it where you can see it.', 'You were green then. Look at you.', 'Hang onto that one. Nights like that are why we do this.'];
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const pages = (S) => (S.moments || []).slice().sort((a, b) => (a.at || 0) - (b.at || 0));
export const unseen = (S) => pages(S).filter((m) => (m.at || 0) > ((S.prec || {}).albAt || 0)).length;
// the locker: the nearest locker to the locker-room door, a stand-in that answers when you tap it, and the taped photo
export function place(I, S) {
  if (!I || !pages(S).length) return null; I.props = I.props.filter((p) => p.k !== 'albump'); I.staff = (I.staff || []).filter((s) => !s.thing);
  const door = I.door || [0, 0], walk = new Set(I.walk.map(([x, y]) => y * 1000 + x));
  const L = I.props.filter((p) => p.t === 'furn' && p.k === 'L').map((p) => { const fx = Math.floor(p.x), fy = Math.floor(p.y) + 1; return walk.has(fy * 1000 + fx) ? { p, fx, fy } : null; }).filter(Boolean).sort((a, b) => Math.hypot(a.fx - door[0], a.fy - door[1]) - Math.hypot(b.fx - door[0], b.fy - door[1]))[0];
  if (!L) return null; const n = unseen(S);
  if (n) I.props.push({ t: 'furn', k: 'albump', x: L.p.x, y: L.p.y, dz: .03, block: false, seed: n });
  const th = { thing: 1, x: L.p.x, y: L.p.y + .02, act: () => open(S), locker: 1 }; I.staff.push(th); return th; }
function snap(m, i) { const hr = (m.hr != null ? m.hr : [7, 13, 19, 1][(m.sh || i) % 4]), sky = SKY[hr < 6 || hr >= 21 ? 3 : hr < 9 ? 0 : hr < 17 ? 1 : 2], night = sky === SKY[3];
  return '<div class="alSnap" style="background:linear-gradient(' + sky[0] + ',' + sky[1] + ')"><i class="alSky' + (night ? ' n' : '') + '"></i><b>' + (ICON[m.k] || '★') + '</b></div>'; }
function page(S, i) { const P = pages(S), m = P[i]; if (!m) return ''; const isNew = (m.at || 0) > ((S.prec || {}).albAt || 0), day = m.at ? new Date(m.at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : '';
  return '<div class="alPage"><div class="alPol' + (i % 2 ? ' r' : '') + '">' + (isNew ? '<span class="alNew">NEW</span>' : '') + snap(m, i) + '<p class="alCap">' + esc(m.why || m.text) + '</p></div>' +
    '<p class="alMeta">Shift ' + ((m.sh || 0) + 1) + ' · ' + esc(m.district || '') + (day ? ' · ' + esc(day) : '') + '</p>' + (m.text && m.text !== m.why ? '<p class="alTxt">' + esc(m.text) + '</p>' : '') + '</div>'; }
let CSS = false;
function css() { if (CSS || typeof document === 'undefined') return; CSS = true; const st = document.createElement('style'); st.textContent = '.alBook{display:flex;flex-direction:column;align-items:center;gap:10px;padding:4px 0 2px}.alBook h3{margin:0;font:700 15px Meridian,system-ui;letter-spacing:.06em;color:#e9c46a}' +
  '.alPage{display:flex;flex-direction:column;align-items:center;gap:6px;min-height:300px;animation:alIn .28s ease-out}@keyframes alIn{from{opacity:0;transform:translateX(14px)}to{opacity:1;transform:none}}' +
  '.alPol{position:relative;width:min(72vw,250px);padding:10px 10px 12px;background:#f5f1e6;border-radius:3px;box-shadow:0 6px 18px rgba(0,0,0,.45);transform:rotate(-1.4deg)}.alPol.r{transform:rotate(1.2deg)}' +
  '.alSnap{position:relative;height:150px;border-radius:2px;overflow:hidden;display:flex;align-items:center;justify-content:center}.alSnap b{position:relative;font-size:52px;line-height:1;filter:drop-shadow(0 3px 0 rgba(0,0,0,.3))}' +
  '.alSky{position:absolute;left:0;right:0;bottom:0;height:46px;background:linear-gradient(90deg,#2b3446 0 12%,transparent 12% 15%,#323c52 15% 34%,transparent 34% 37%,#2b3446 37% 52%,transparent 52% 55%,#323c52 55% 78%,transparent 78% 81%,#2b3446 81%);clip-path:polygon(0 30%,12% 30%,12% 0,34% 0,34% 40%,52% 40%,52% 12%,78% 12%,78% 35%,100% 35%,100% 100%,0 100%)}.alSky.n{background:#141a28}' +
  '.alCap{margin:9px 2px 0;font:italic 600 13px/1.35 "Meridian Text",system-ui;color:#2a2620;text-align:center}.alNew{position:absolute;top:-8px;right:-8px;z-index:2;padding:2px 6px;border-radius:3px;background:#e9c46a;color:#1a1408;font:700 10px Meridian,system-ui;transform:rotate(8deg)}' +
  '.alMeta{margin:4px 0 0;font:600 11px Meridian,system-ui;color:#9fb0c8;letter-spacing:.04em}.alTxt{margin:0;max-width:300px;font:12px/1.35 "Meridian Text",system-ui;color:#cbd5e1;text-align:center}' +
  '.alNav{display:flex;align-items:center;gap:14px}.alNav span{font:600 12px Meridian,system-ui;color:#9fb0c8;min-width:48px;text-align:center}.alSay{margin:0;font:italic 12px "Meridian Text",system-ui;color:#fde68a;text-align:center;max-width:300px}'; document.head.appendChild(st); }
export function open(S) {
  const P = pages(S), p = pc(); if (!P.length || !p.openModal) return; css(); const Z = (S.prec = S.prec || {}), first = P.findIndex((m) => (m.at || 0) > (Z.albAt || 0)); let i = first >= 0 ? first : P.length - 1; const fresh = first >= 0;
  p.openModal('<div class="alBook" id="alBook"><h3>📷 YOUR ALBUM</h3><div id="alPg">' + page(S, i) + '</div><div class="alNav"><button type="button" class="ghost" id="alPrev">‹ Back</button><span id="alN">' + (i + 1) + ' / ' + P.length + '</span><button type="button" class="ghost" id="alNext">Next ›</button></div><p class="alSay" id="alSay"></p><div class="qAct"><button type="button" id="alShut">Close the locker</button></div></div>');
  const pg = document.getElementById('alPg'), nEl = document.getElementById('alN'), go = (d) => { const j = Math.max(0, Math.min(P.length - 1, i + d)); if (j === i) return; i = j; pg.innerHTML = page(S, i); nEl.textContent = (i + 1) + ' / ' + P.length; if (p.FEEL && p.FEEL.UI && p.FEEL.UI.tick) try { p.FEEL.UI.tick(); } catch (e) {} };
  const prev = document.getElementById('alPrev'), next = document.getElementById('alNext'); prev.onclick = () => go(-1); next.onclick = () => go(1); document.getElementById('alShut').onclick = () => p.closeModal();
  const key = (e) => { if (!document.getElementById('alBook')) { removeEventListener('keydown', key, true); return; } if (e.key === 'ArrowLeft') { go(-1); e.preventDefault(); } else if (e.key === 'ArrowRight') { go(1); e.preventDefault(); } }; addEventListener('keydown', key, true);
  let x0 = null; pg.addEventListener('pointerdown', (e) => { x0 = e.clientX; }); pg.addEventListener('pointerup', (e) => { if (x0 != null && Math.abs(e.clientX - x0) > 40) go(e.clientX < x0 ? 1 : -1); x0 = null; }); /* swipe a page */
  S.stat = S.stat || {}; S.stat.albumOpen = (S.stat.albumOpen || 0) + 1;
  if (fresh) { const n = P.filter((m) => (m.at || 0) > (Z.albAt || 0)).length; Z.albAt = P[P.length - 1].at || Date.now(); S.stat.albumSeen = (S.stat.albumSeen || 0) + n; const who = ({ walsh: 'Walsh', park: 'Park', castillo: 'Castillo' })[S.vpart] || 'Castillo', say = document.getElementById('alSay');
    if (say) say.textContent = who + ', over your shoulder: "' + SAYS[(S.stat.albumSeen || 0) % SAYS.length] + '"'; try { if (p.award) p.award(5 * Math.min(3, n), 'a page for the album'); } catch (e) {} try { if (p.PREM) p.PREM.buzz('good'); } catch (e) {}
    const W = p.W; if (W && W.props) W.props = W.props.filter((q) => q.k !== 'albump'); /* the taped photo goes into the album */ if (p.saveS) try { p.saveS(); } catch (e) {} }
}

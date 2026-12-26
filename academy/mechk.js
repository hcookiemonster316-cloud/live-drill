// Investigation mechanics from the 500-item list, mech-k (2026-12-25). Loaded when an investigation opens
// (investigate.js asks for it), so nothing here costs the boot. Each piece reads the investigation's own notes and spec
// and feeds what the player is already looking at: the notes strip, the BOLO, the case file and RP.
//
// Item 82, weigh what a witness saw. Once both witnesses have talked, each says in one line where they were, what the
// light was doing and how long they looked. You mark the three things; each mark is checked on the spot, with the reason.
// A view that holds (two of the three good) makes their notes "strong view", one that doesn't makes them "weak view", and
// that label rides on their chips and in the BOLO's choices, so you know whose color to trust before it goes out.
// Loop: choose how to handle it -> the BOLO. Reads the spec (the streetlight that shifts a color, the seed, the shift);
// feeds the notes, the BOLO, RP and insight (the Observer build, builds.js).
//
// Item 96, links the notes suggest. When two notes from different sources say the same thing, a dotted string runs
// between their chips, one at a time. Confirm it if both sources stand on their own; cut it if they only agree because of
// a rumor, a leading question or the wrong person on camera. A right call pays and counts toward the Observer build.
import { dcast } from './districts.js';
import { MB } from './mechb.js';
const R = (a, s) => a[Math.floor((s == null ? Math.random() : s) * a.length) % a.length];
const pc = () => (typeof window !== 'undefined' && window.__pc) || {};
export const insight = (S, n) => { S.insight = (S.insight | 0) + n; }; // read by builds.js for the Observer build

// ---------------------------------------------------------------- 82: the view
// truth for each witness: near or far, good or poor light, a long look or a glance
export function viewTruth(sp, k, night) { const s = sp.seed || 0;
  if (k === 'w1') return { near: s < .45, good: !sp.lit && !night, long: true };
  return { near: true, good: !night, long: false }; }
// the one line that tells you, said the way people say it (never the words on the buttons)
const NEAR = ['I was right there, maybe ten feet from the door.', 'I was close enough to hear the latch go.'], FAR = ['I was all the way across the lot, by the carts.', 'I was across the street, at the bus shelter.'];
const GOOD = ['Plenty of light, the sun was still up.', 'The store lights were all on.'], POOR = ['It was under that orange streetlight.', 'It was already getting dark out.'];
const LONG = ['I watched the whole time, maybe a minute.', 'I couldn\'t look away. A good while.'], SHORT = ['Only a second, then I kept walking.', 'Just a glance as I went by.'];
export function viewLine(sp, k, night) { const t = viewTruth(sp, k, night), s = (sp.seed || 0) * 7 + (k === 'w1' ? 0 : .5);
  return R(t.near ? NEAR : FAR, s % 1) + ' ' + R(t.good ? GOOD : POOR, (s * 3) % 1) + ' ' + R(t.long ? LONG : SHORT, (s * 5) % 1); }
const ASK = [['near', 'Distance', 'Close', 'Far off', 'Far off, a face is a smudge; close, details hold.'], ['good', 'Light', 'Good light', 'Poor light', 'Poor light turns colors; an orange streetlight makes red look orange.'], ['long', 'How long', 'A long look', 'A glance', 'A glance gets the coat, not the face.']];
export const strong = (t) => (t.near ? 1 : 0) + (t.good ? 1 : 0) + (t.long ? 1 : 0) >= 2;

// draw the weigh panel into el; X = { H, sp, notes, names: [[name, k]], esc, done(changed) }
export function weigh(el, X) { const { H, sp, esc } = X, S = H.S, night = S.shift === 'night'; sp.view = sp.view || {};
  const left = X.names.filter(([, k]) => !sp.view[k]); if (!left.length) { el.innerHTML = ''; return; }
  const [nm, k] = left[0], tag = nm.split(' ').pop(), t = viewTruth(sp, k, night), pick = {};
  el.innerHTML = '<div class="mkView"><small>WEIGH WHAT ' + esc(tag.toUpperCase()) + ' SAW</small><p class="ivSay"><b>' + esc(nm) + ':</b> “' + esc(viewLine(sp, k, night)) + '”</p>' +
    ASK.map(([r, lab, a, b]) => '<div class="mkVRow" data-r="' + r + '"><span>' + lab + '</span><button type="button" data-v="1">' + esc(a) + '</button><button type="button" data-v="0">' + esc(b) + '</button><i></i></div>').join('') + '</div>';
  el.querySelectorAll('.mkVRow').forEach((row) => { const r = row.dataset.r; row.querySelectorAll('button').forEach((b) => { b.onclick = () => { if (r in pick) return; const v = b.dataset.v === '1', ok = v === t[r]; pick[r] = ok;
    b.classList.add(ok ? 'ok' : 'no'); row.querySelectorAll('button').forEach((x) => { x.disabled = true; }); if (ok) b.textContent += ' ✓'; else row.querySelector('i').textContent = '✗ ' + ASK.find((q) => q[0] === r)[4];
    if (H.tone) { if (ok) H.tone(660, .07, 'triangle', .03); else H.tone(220, .1, 'sine', .03); } if (H.buzz) H.buzz(ok ? 'ok' : 'tap');
    if (Object.keys(pick).length === 3) settle(); }; }); });
  function settle() { const n = Object.values(pick).filter(Boolean).length, st = strong(t); sp.view[k] = { st, n };
    X.notes.forEach((m) => { if (m.src.split(',')[0] === tag) m.w = st ? 'strong' : 'weak'; });
    const pay = n + (n === 3 ? 3 : 0); if (pay && H.award) H.award(pay, n === 3 ? 'a witness weighed right' : 'weighing a witness'); if (n === 3) insight(S, 1); if (H.stat) H.stat('viewRate');
    if (H.tone && n === 3) { H.tone(784, .08, 'triangle', .04); H.tone(1047, .14, 'triangle', .04, .09); }
    const out = document.createElement('p'); out.className = 'ivLink'; out.textContent = (st ? 'A strong view: ' : 'A weak view: ') + tag + '\'s notes say so from now on.' + (n === 3 ? ' All three right.' : ''); el.querySelector('.mkView').appendChild(out);
    setTimeout(() => { if (X.done) X.done(true); }, 1100); }
}
// what a note's weight adds to its label in the BOLO
export const wLab = (n) => (n.w === 'strong' ? ' · strong view' : n.w === 'weak' ? ' · weak view' : '');

// ---------------------------------------------------------------- 96: links the notes suggest
const base = (src) => String(src).split(',')[0];
export function nextLink(notes, sp) { const cut = (sp.cut = sp.cut || []);
  for (let i = 0; i < notes.length; i++) for (let j = i + 1; j < notes.length; j++) { const a = notes[i], b = notes[j];
    if (a.row !== b.row || a.val !== b.val || base(a.src) === base(b.src) || (a.conf && b.conf)) continue; const key = a.row + a.val + base(a.src) + base(b.src);
    if (cut.includes(key)) continue; return [a, b, key]; } return null; }
// the dotted string between two chips, drawn over the notes strip; the buttons sit under it
export function drawLink(box, X) { const { H, sp, notes, esc } = X, S = H.S; const old = box.querySelector('.mkLink'); if (old) old.remove(); const old2 = box.querySelector('.mkLinkSvg'); if (old2) old2.remove();
  let L = nextLink(notes, sp); const SA = !!(S.cfg && S.cfg.storyAssist); while (SA && L && (L[0].bad || L[1].bad)) { sp.cut.push(L[2]); L = nextLink(notes, sp); } /* story assist (465): a wrong link is cut for you */ if (!L) return; const [a, b, key] = L, ca = box.querySelector('[data-ni="' + notes.indexOf(a) + '"]'), cb = box.querySelector('[data-ni="' + notes.indexOf(b) + '"]'); if (!ca || !cb) return;
  const r0 = box.getBoundingClientRect(), ra = ca.getBoundingClientRect(), rb = cb.getBoundingClientRect(), x1 = ra.left + ra.width / 2 - r0.left, y1 = ra.top + ra.height / 2 - r0.top, x2 = rb.left + rb.width / 2 - r0.left, y2 = rb.top + rb.height / 2 - r0.top;
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('class', 'mkLinkSvg'); svg.setAttribute('width', r0.width); svg.setAttribute('height', r0.height);
  const lift = Math.max(14, Math.abs(x2 - x1) * .18); svg.innerHTML = '<path d="M' + x1 + ' ' + y1 + ' Q' + (x1 + x2) / 2 + ' ' + (Math.min(y1, y2) - lift) + ' ' + x2 + ' ' + y2 + '" fill="none" stroke="#f5b800" stroke-width="2" stroke-dasharray="4 5" stroke-linecap="round"/>';
  box.style.position = 'relative'; box.appendChild(svg); ca.classList.add('mkPair'); cb.classList.add('mkPair');
  const bar = document.createElement('div'); bar.className = 'mkLink'; bar.innerHTML = '<span>' + esc(base(a.src)) + ' and ' + esc(base(b.src)) + ' say the same thing.</span><button type="button" data-l="1"' + (SA ? ' class="mkSure"' : '') + '>Confirm the link</button><button type="button" data-l="0">Cut it</button>'; box.appendChild(bar);
  const real = !a.bad && !b.bad, HN = X.partner || 'Castillo';
  bar.querySelectorAll('button').forEach((bt) => { bt.onclick = () => { const yes = bt.dataset.l === '1', right = yes === real; let say;
    if (yes) { if (real) { a.conf = b.conf = 1; say = 'Two sources that stand on their own. Confirmed.'; } else { sp.cut.push(key); say = HN + ': "Do they? One of them only knows it because somebody told them."'; } }
    else { sp.cut.push(key); say = real ? HN + ': "That one was real, you know. Two people saw it."' : 'Cut. They only agree because of where one of them got it.'; }
    if (right) { if (H.award) H.award(yes ? 3 : 4, yes ? 'a link confirmed' : 'a false link cut'); insight(S, 1); if (H.tone) { H.tone(587, .06, 'triangle', .03); H.tone(880, .12, 'triangle', .03, .07); } if (H.buzz) H.buzz('ok'); }
    else if (H.tone) H.tone(240, .1, 'sine', .03); if (H.stat) H.stat(right ? 'linkRight' : 'linkWrong');
    ca.classList.remove('mkPair'); cb.classList.remove('mkPair'); if (X.redraw) X.redraw(); const p = document.createElement('p'); p.className = 'ivLink'; p.textContent = say; box.appendChild(p); }; }); }

let CSS = false;
export function css() { if (CSS || typeof document === 'undefined') return; CSS = true; const s = document.createElement('style'); s.textContent =
  '.mkView{margin:8px 0;padding:8px 10px;border:1px solid #334155;border-radius:10px;background:#0f172acc}.mkView small{color:#f5b800;letter-spacing:.06em;font-size:.7rem}' +
  '.mkVRow{display:flex;align-items:center;gap:6px;margin:4px 0;flex-wrap:wrap}.mkVRow span{width:72px;font-size:.8rem;color:#a5b0c7}.mkVRow button{font:inherit;font-size:.8rem;padding:4px 10px;border-radius:8px;border:1px solid #475569;background:#1e293b;color:#e5e7eb;min-height:32px}' +
  '.mkVRow button.ok{border-color:#22c55e;background:#14532d}.mkVRow button.no{border-color:#ef4444;background:#450a0a}.mkVRow i{font-style:normal;font-size:.76rem;color:#cbd5e1;flex-basis:100%;padding-left:78px}.mkVRow i:empty{display:none}' +
  '.mkLinkSvg{position:absolute;left:0;top:0;pointer-events:none;overflow:visible}.mkLinkSvg path{animation:mkDash 1.2s linear infinite}@keyframes mkDash{to{stroke-dashoffset:-18}}.ivChip.mkPair{outline:2px dashed #f5b800;outline-offset:2px}' +
  '.mkLink .mkSure{box-shadow:0 0 0 2px #34d399,0 0 14px rgba(52,211,153,.55);border-color:#34d399}' +
  '.mkLink{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-top:6px;font-size:.8rem}.mkLink span{color:#fde68a}.mkLink button{font:inherit;font-size:.78rem;padding:4px 10px;border-radius:8px;border:1px solid #f5b800;background:#1e293b;color:#f8fafc;min-height:32px}.mkLink button[data-l="0"]{border-color:#64748b}' +
  '@media (prefers-reduced-motion:reduce){.mkLinkSvg path{animation:none}}';
  document.head.appendChild(s); }

// ---------------------------------------------------------------- 83: the canvass, drawn as the block
// The six doors around the scene as a little street plan: each knocked door takes the color of what it gave you (saw
// something, a camera, a rumor, nobody home with your card in the door, nothing), and the doors beside one that saw
// something glow warm, since they share the same view. Finish the canvass (every door that answered asked, a card in
// every door that didn't) and it pays; a finished canvass that missed the camera hears about it from the last neighbor.
// Reads the investigation's doors; feeds the camera tab, the case file and RP.
const HUE = { Camera: '#3b82f6', 'Saw something': '#f5b800', 'A rumor': '#ea580c', 'Nobody home': '#e5e7eb', 'Saw nothing': '#475569', "Won't talk": '#7f1d1d', 'Card left': '#e5e7eb' };
export function heat(el, X) { const { sp, esc } = X, D = sp.doors; if (!el || !D) return;
  const warm = (i) => !D[i].k && [i - 1, i + 1, i + 3, i - 3].some((j) => D[j] && (D[j].k === 'Saw something' || D[j].k === 'Camera') && (Math.abs(j - i) === 3 || Math.floor(j / 3) === Math.floor(i / 3)));
  const box = (d, i) => { const x = 14 + (i % 3) * 96, y = i < 3 ? 10 : 92, c = d.k ? HUE[d.k] || '#64748b' : '#1e293b';
    return '<g><rect x="' + x + '" y="' + y + '" width="80" height="46" rx="6" fill="' + c + '" fill-opacity="' + (d.k ? .9 : 1) + '" stroke="' + (warm(i) ? '#f59e0b' : '#334155') + '" stroke-width="' + (warm(i) ? 3 : 1.5) + '"' + (warm(i) ? ' stroke-dasharray="5 3"' : '') + '/>' +
      '<text x="' + (x + 40) + '" y="' + (y + 27) + '" text-anchor="middle" font-size="10" fill="' + (d.k && !/Saw nothing|Won/.test(d.k) ? '#0f172a' : '#cbd5e1') + '" font-family="Meridian Text, monospace">' + esc(d.k ? (d.k === 'Nobody home' && d.card ? 'Card left' : d.k) : warm(i) ? 'Try here' : '?') + '</text></g>'; };
  el.innerHTML = '<svg class="mkHeat" viewBox="0 0 302 148" role="img" aria-label="The canvass so far"><rect x="0" y="62" width="302" height="24" fill="#27272a"/><g fill="#eab308">' + [0, 1, 2, 3, 4, 5, 6, 7].map((k) => '<rect x="' + (6 + k * 38) + '" y="73" width="18" height="2"/>').join('') + '</g>' + D.map(box).join('') + '<circle cx="151" cy="74" r="7" fill="#dc2626" stroke="#fff" stroke-width="1.5"/></svg>'; }
// the canvass on the full map (mech-k's note): each knocked door is a real door near the scene (investigate.js spec),
// kept on the save for three shifts with what it gave you, so the AVL shows the block as you worked it (mechb.js marks)
export function keep(H, sp, c) { const S = H.S, p = typeof window !== 'undefined' && window.__pc, d = p && p.W ? p.W.did : 0, sh = p && p.MEM ? p.MEM.shiftNo : 0; if (!sp.doors) return;
  const ds = sp.doors.filter((x) => x.k && x.x != null).map((x) => ({ x: x.x, y: x.y, k: x.k === 'Nobody home' && x.card ? 'Card left' : x.k })); if (!ds.length) return;
  const L = (S.canv = (S.canv || []).filter((v) => sh - v.sh <= 2 && v.id !== (c.inc || c.title))); L.push({ id: c.inc || c.title, d, sh, w: c.where || '', ds }); while (L.length > 3) L.shift(); }
export const HUES = HUE;
// called after each knock: a finished canvass pays once, and tells you about the camera if you missed it
export function canvassDone(X) { const { H, sp } = X, D = sp.doors; if (sp.cvDone) return null;
  const answered = D.filter((d) => d.r !== 'none'), shut = D.filter((d) => d.r === 'none');
  if (!(answered.every((d) => d.k) && shut.every((d) => d.card)) && !(X.knocks === 0 && D.filter((d) => d.k).length >= 4 && shut.every((d) => !d.k || d.card))) return null;
  sp.cvDone = 1; if (H.award) H.award(6, 'a full canvass'); if (H.stat) H.stat('canvassFull'); if (H.tone) { H.tone(523, .07, 'triangle', .03); H.tone(659, .07, 'triangle', .03, .08); H.tone(784, .12, 'triangle', .03, .16); }
  const cam = D.find((d) => d.r === 'cam'); if (cam && !cam.k) { cam.k = 'Camera'; return 'Before you go, the neighbor points down the block: "' + cam.name + ' has a camera on the street, you know." The camera tab is open.'; }
  return 'Every door that answered, asked; a card in every one that didn\'t. The canvass is done.'; }

// ---------------------------------------------------------------- 93: lifting a print
// Dust the surface until the ridges come up, lay the tape, then lift it in one steady drag. A clean lift is a latent
// print in the evidence bag (the case file, the debrief, and the booking match when the BOLO finds them); a smear
// costs the print, never the case. Reads the scene photos (you dust after you photograph); feeds the case file, the
// debrief row and RP.
export function lift(el, X) { const { H, sp, c, K, esc } = X; if (!el) return; if (sp.print != null) { el.innerHTML = '<p class="ivSay">' + (sp.print ? 'A clean latent print from ' + esc(K.where) + ' is bagged and tagged.' : 'The print smeared on the lift. The scene still has everything else.') + '</p>'; return; }
  el.innerHTML = '<p class="ivSay"><b>' + esc(K.where.charAt(0).toUpperCase() + K.where.slice(1)) + '</b> is smooth enough to hold a print.</p><canvas class="mkPr" width="300" height="150"></canvas><p class="mkPrSay">Dust it: brush back and forth over the surface.</p>';
  const cv = el.querySelector('canvas'), g = cv.getContext('2d'), say = el.querySelector('.mkPrSay'); let stage = 0, dust = 0; const cells = new Uint8Array(60), path = [];
  const ridge = (al) => { g.save(); g.globalAlpha = al; g.strokeStyle = '#0f172a'; g.lineWidth = 1.6; for (let k = 0; k < 9; k++) { g.beginPath(); g.ellipse(150, 78, 10 + k * 5, 14 + k * 6, .3, Math.PI * (.1 + k * .03), Math.PI * (1.9 - k * .02)); g.stroke(); } g.restore(); };
  const base = () => { g.fillStyle = '#94a3b8'; g.fillRect(0, 0, 300, 150); g.fillStyle = '#cbd5e1'; g.fillRect(0, 0, 300, 6); };
  base(); const at = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * 300 / r.width, (e.clientY - r.top) * 150 / r.height]; };
  let down = false;
  cv.onpointerdown = (e) => { down = true; cv.setPointerCapture && cv.setPointerCapture(e.pointerId); const [x, y] = at(e); if (stage === 1) { stage = 2; g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(70, 30, 160, 96); g.strokeStyle = '#e2e8f0'; g.strokeRect(70, 30, 160, 96); if (H.tone) H.tone(500, .04, 'triangle', .02); say.textContent = 'Tape down. Now lift it: one steady drag from the left edge to the right.'; down = false; return; } if (stage === 2) { path.length = 0; path.push([x, y, performance.now()]); } };
  cv.onpointermove = (e) => { if (!down) return; const [x, y] = at(e);
    if (stage === 0) { g.fillStyle = 'rgba(30,41,59,.18)'; g.beginPath(); g.arc(x, y, 12, 0, 7); g.fill(); const k = Math.min(59, Math.max(0, Math.floor(x / 30) + Math.floor(y / 30) * 10)); if (!cells[k]) { cells[k] = 1; dust++; }
      if (dust >= 14) { stage = 1; base(); g.fillStyle = 'rgba(30,41,59,.25)'; g.fillRect(60, 22, 180, 112); ridge(.9); if (H.tone) { H.tone(660, .06, 'triangle', .03); H.tone(880, .1, 'triangle', .03, .07); } say.textContent = 'Ridges. Lay the tape: tap the print once.'; } }
    else if (stage === 2) path.push([x, y, performance.now()]); };
  cv.onpointerup = () => { down = false; if (stage !== 2 || path.length < 4) return; const xs = path.map((p) => p[0]), ys = path.map((p) => p[1]), span = Math.max(...xs) - Math.min(...xs), wob = Math.max(...ys) - Math.min(...ys);
    let back = 0, pause = 0; for (let i = 1; i < path.length; i++) { if (path[i][0] < path[i - 1][0] - 2) back++; if (path[i][2] - path[i - 1][2] > 600) pause++; /* a real stop, not a dropped frame on a slow phone */ }
    if (span < 120) { say.textContent = 'Drag all the way across, edge to edge.'; return; }
    const clean = wob < 34 && back <= 1 && !pause; stage = 3; sp.print = clean ? 1 : 0; base(); if (clean) { g.fillStyle = '#f8fafc'; g.fillRect(70, 30, 160, 96); ridge(1); } else { g.fillStyle = '#f8fafc'; g.fillRect(70, 30, 160, 96); g.save(); g.translate(14, 6); g.scale(1.15, .8); ridge(.45); g.restore(); }
    if (clean) { if (H.award) H.award(8, 'a clean lift'); if (H.evid) H.evid('Print', 'Latent print lifted from ' + K.where + ' at ' + c.where + ', on the card and sealed', 'Your lift'); if (H.tone) { H.tone(784, .08, 'triangle', .04); H.tone(1175, .16, 'triangle', .04, .09); } if (H.buzz) H.buzz('ok'); }
    else if (H.tone) H.tone(200, .12, 'sine', .03); if (H.stat) H.stat(clean ? 'printClean' : 'printSmear');
    c.mbRows = (c.mbRows || []).concat([['🖐', 'Latent print', clean ? 5 : 1, 5, clean ? 'Lifted clean and sealed on the card' : 'Smeared on the lift' + (wob >= 34 ? ' (the drag wandered)' : back > 1 ? ' (the tape went back)' : ' (the drag stopped partway)')]]);
    say.textContent = clean ? 'Clean. The whorl is all there. It goes on the card and in the bag.' : 'Smeared: ' + (wob >= 34 ? 'the drag wandered up and down.' : back > 1 ? 'the tape went back on itself.' : 'it stopped partway.') + ' The rest of the scene is still yours.'; };
}

// ---------------------------------------------------------------- 84: the sketch from your interviews
// Over the BOLO, the person your witnesses described, drawn feature by feature: a feature you got from an open question
// is drawn solid; one that came from a question you led, a rushed one, a rumor or nobody is drawn as a guess with a
// question mark. A sketch with four solid features goes out with the BOLO (the stopping unit says it matched) and into
// the case file. Reads the interview log (how you asked each witness) and the notes; feeds the BOLO's ending, the case
// file and RP.
const FEAT = [['top', 'Top'], ['col', 'Color'], ['hat', 'Hat'], ['bag', 'Carrying'], ['mark', 'Distinctive']];
export function sketchFeat(notes, asked, sp) { const openSrc = new Set([[sp.w1, 'w1'], [sp.w2, 'w2']].filter(([, k]) => asked[k] === 'open').map(([n]) => n.split(' ').pop()));
  return FEAT.map(([r, lab]) => { const solid = notes.find((n) => n.row === r && openSrc.has(base(n.src)) && !n.bad), any = notes.find((n) => n.row === r);
    return { r, lab, solid: !!solid, val: (solid || any || {}).val || null }; }); }
export function sketch(el, X) { const { sp, notes, asked, esc, ROWS } = X; if (!el) return; const F = sketchFeat(notes, asked, sp), n = F.filter((f) => f.solid).length; sp.sketch = n; sp.skf = {}; F.forEach((f) => { if (f.solid && f.val) sp.skf[f.r] = f.val; }); /* the solid features go with the case (the walker Look closely flags, mechb.js) */
  el.innerHTML = '<div class="mkSk"><div class="mkSkPic"></div><div><small>YOUR SKETCH · ' + n + ' OF 5 FROM OPEN ANSWERS</small>' + F.map((f) => '<div class="mkSkF' + (f.solid ? '' : ' guess') + '"><span>' + f.lab + '</span><b>' + (f.val ? esc(ROWS.find((x) => x[0] === f.r)[2][f.val]) : '—') + (f.solid ? '' : ' ?') + '</b></div>').join('') +
    '<p>' + (n >= 4 ? 'Good enough to go out with the BOLO.' : 'A guess where a witness didn\'t tell it their way.') + '</p></div></div>';
  if (X.draw) X.draw(el.querySelector('.mkSkPic'), F); }

let CSS2 = false;
export function css2() { if (CSS2 || typeof document === 'undefined') return; CSS2 = true; const s = document.createElement('style'); s.textContent =
  '.mkHeat{width:100%;max-width:340px;display:block;margin:4px auto 8px}.mkPr{width:100%;max-width:360px;display:block;margin:6px auto;border-radius:8px;touch-action:none;cursor:crosshair}.mkPrSay{font-size:.86rem;color:#fde68a;text-align:center;margin:2px 0 8px}' +
  '.mkSk{display:flex;gap:10px;align-items:center;margin:6px 0 10px;padding:8px;border:1px dashed #64748b;border-radius:10px;background:#f8fafc0d}.mkSkPic{width:64px;height:86px;flex:none;background:#e2e8f0;border-radius:6px;image-rendering:pixelated}.mkSkPic canvas{width:100%;height:100%;image-rendering:pixelated}' +
  '.mkSk small{color:#f5b800;font-size:.68rem;letter-spacing:.06em}.mkSkF{display:flex;gap:6px;font-size:.8rem}.mkSkF span{width:76px;color:#a5b0c7}.mkSkF.guess b{color:#94a3b8;font-weight:400;font-style:italic}.mkSk p{margin:3px 0 0;font-size:.78rem;color:#cbd5e1}';
  document.head.appendChild(s); }

// ---------------------------------------------------------------- 88: the interview in five stages (PEACE)
// Plan (separate them or not), Engage (how you open with each one), Account (how you ask), Closure (read it back and
// ask what's missing), Evaluate (weigh what they saw, item 82). A strip over the witness tab lights each stage as you do
// it. Rapport when you engage, an open question for the account and a read-back at closure each earn a detail you'd
// otherwise not have; pressure earns nothing. Reads the investigation's witnesses and talkstate's want/fear for them
// (shaken, in a hurry); feeds the notes, the BOLO and RP.
const STAGES = [['plan', 'Plan'], ['eng', 'Engage'], ['acc', 'Account'], ['clo', 'Closure'], ['eva', 'Evaluate']];
export function peace(sp, sep, asked) { const on = { plan: sep !== null, eng: !!(sp.eng && Object.keys(sp.eng).length), acc: Object.keys(asked || {}).length > 0, clo: !!(sp.clo && Object.keys(sp.clo).length), eva: !!(sp.view && Object.keys(sp.view).length) };
  return '<div class="mkPeace" aria-label="Interview stages">' + STAGES.map(([k, t], i) => '<span class="' + (on[k] ? 'on' : '') + '">' + (i + 1) + ' ' + t + '</span>').join('') + '</div>'; }
const ENG = [['rap', '"Are you hurt? Take a breath. I\'m listening when you\'re ready."', 'Build rapport'], ['cut', '"I need a description. What did the person look like?"', 'Straight to it'], ['deal', '"Help me out here, and this goes a lot faster for you."', 'Lean on them']];
export function engage(body, X) { const { H, sp, k, nm, esc, done } = X, w1 = k === 'w1';
  body.innerHTML = '<p class="ivSay"><b>' + esc(nm) + '</b> ' + (w1 ? 'is still shaking, arms crossed.' : 'keeps glancing at the bus schedule.') + ' How do you open?</p>' + ENG.slice().sort(() => Math.random() - .5).map(([o, t, lab]) => '<button type="button" class="woOpt" data-e="' + o + '">' + esc(t) + '<small class="wlv">' + lab + '</small></button>').join('');
  body.querySelectorAll('[data-e]').forEach((b) => { b.onclick = () => { const o = b.dataset.e; (sp.eng = sp.eng || {})[k] = o; if (H.stat) H.stat('peaceEng'); if (H.beep) H.beep();
    const say = o === 'rap' ? (w1 ? 'Okay. ...Okay. Thank you. I can do this.' : 'I\'ve got a few minutes. Thanks for asking first.') : o === 'cut' ? (w1 ? 'I... yeah. Okay.' : 'Sure. Quickly.') : (w1 ? 'Faster for me? I\'m the one who got robbed.' : 'I\'m doing you a favor, officer.');
    if (o === 'rap' && H.tone) { H.tone(587, .06, 'triangle', .03); H.tone(740, .1, 'triangle', .03, .07); }
    body.innerHTML = '<p class="ivSay"><b>' + esc(nm) + ':</b> “' + esc(say) + '”</p><button type="button" id="mkEngOn">Go on</button>'; body.querySelector('#mkEngOn').onclick = done; }; }); }
// what rapport and an open question add, and what a read-back adds, per witness
export const EXTRA = { w1: { acc: 'hat', clo: 'bag' }, w2: { acc: 'dir', clo: 'top' } };
export function closure(el, X) { const { H, sp, k, nm, esc, note, ROWS, drawNotes } = X; if (!el || (sp.clo || {})[k]) return;
  el.innerHTML = '<button type="button" class="woOpt" id="mkClo">' + esc('"Let me read that back to you. Did I miss anything?"') + '<small class="wlv">Closure</small></button>';
  el.querySelector('#mkClo').onclick = () => { (sp.clo = sp.clo || {})[k] = 1; const r = EXTRA[k].clo, v = sp.cul[r], good = sp.eng && sp.eng[k] === 'rap'; let say;
    if (good) { note(r, v, nm.split(' ').pop() + ', read-back'); say = 'That\'s right. Oh, and ' + ROWS.find((x) => x[0] === r)[2][v].toLowerCase() + '. I forgot that.'; if (H.award) H.award(3, 'a read-back that paid'); if (H.tone) { H.tone(659, .07, 'triangle', .03); H.tone(988, .12, 'triangle', .03, .08); } }
    else say = 'That\'s it. That\'s all I\'ve got.'; if (H.stat) H.stat('peaceClose');
    el.innerHTML = '<p class="ivSay"><b>' + esc(nm) + ':</b> “' + esc(say) + '”</p>'; if (drawNotes) drawNotes(); }; }

let CSS3 = false;
export function css3() { if (CSS3 || typeof document === 'undefined') return; CSS3 = true; const s = document.createElement('style'); s.textContent =
  '.mkPeace{display:flex;gap:4px;margin:0 0 6px;flex-wrap:wrap}.mkPeace span{font-size:.68rem;letter-spacing:.04em;padding:2px 7px;border-radius:999px;border:1px solid #334155;color:#64748b}.mkPeace span.on{border-color:#f5b800;color:#fde68a;background:#3b2f0b}';
  document.head.appendChild(s); }

// ---------------------------------------------------------------- 90: the alibi, checked by phone
// The person your BOLO got stopped says where they were. One chip: have dispatch call the place. The answer comes over
// the radio after your next call, in your district dispatcher's voice. A broken alibi is a lead for the case file (and
// the court date, if a lineup follows); a confirmed one clears someone fast, and the case goes back to cold, not shut.
// Reads the BOLO's outcome and the district's dispatcher (districts.js); feeds the case file, RP and the cold cases.
const SPOTS = ['Pho 88', 'Suds Laundromat', 'the Corner Market', 'Hair by Jolene', 'the Auto Glass shop'];
export function alibiOffer(H, c, sp, out) { const p = pc(), S = H.S, M = MB.H; if (!M || !M.PACE || !M.ackChip) return; const place = SPOTS[Math.floor((sp.seed || Math.random()) * SPOTS.length) % SPOTS.length];
  S.alibi = { out, place, w: c.where, t: c.title, st: 'offer', n: 0, he: sp.cul && sp.cul.sex === 'f' ? 'she' : 'he' };
  M.PACE.beat(() => M.ackChip('📞 The person stopped says ' + S.alibi.he + ' was at ' + place + ': have dispatch check', () => { const A = S.alibi; if (!A || A.st !== 'offer') return; A.st = 'asked'; A.n = 0; const d = dsp(); if (p.late && p.late.radio) p.late.radio(d, 'Copy. I\'ll call ' + place + '. I\'ll get back to you after your next call.'); if (H.stat) H.stat('alibiAsk'); }), { key: 'alibi' }); }
const dsp = () => { try { return dcast(pc().W.did).disp.short; } catch (e) { return 'Dispatch'; } };
export function alibiReply(H) { const p = pc(), S = H.S, A = S.alibi; if (!A || A.st !== 'asked' || A.n < 1) return false; A.st = 'done'; const d = dsp(), broke = A.out === 'solved';
  const line = broke ? A.place + '\'s manager says ' + A.he + ' left before one and never came back. The alibi doesn\'t hold.' : A.place + ' confirms it: on the clock all afternoon, on their camera at the register. They\'ve been released, with an apology.';
  if (p.late && p.late.radio) p.late.radio(d, line);
  if (H.award) H.award(broke ? 12 : 6, broke ? 'an alibi that broke' : 'the wrong person cleared fast');
  const C = p.CASE || H.CASE; if (C && C.evid) C.evid('Statement', (broke ? 'Alibi broken: ' : 'Alibi confirmed: ') + A.place + ', for ' + A.t.toLowerCase() + ' at ' + A.w + '. ' + line, d + ', by phone', A.w);
  if (H.stat) H.stat(broke ? 'alibiBroke' : 'alibiHeld'); if (H.saveS) H.saveS(); return true; }

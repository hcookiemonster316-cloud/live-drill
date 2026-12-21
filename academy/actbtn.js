// The action button (owner's call, 2026-12-20: "Can we change the way the player interacts with the world around
// them?" -> "Action button"). On a phone or any touch screen, one big button in thumb reach does whatever the nearest
// usable thing asks for, and says so: Talk, Enter, Look, Search, Help, Cuff, Copy, Respond. It reads the same
// nearest-thing pick the E key uses on desktop (nearuse.js), so the two never disagree, and it answers a dispatch call
// waiting on the CAD card with Copy. Empty when nothing is in reach; a soft pulse and a tick when a new thing comes into
// reach; a press answers in picture (the button and a ring), sound and a buzz, scaled to how much the action matters,
// and your officer acts it out on the street (game.js actAnim). Beside it sits the Look closely button (lookclose.js).
// Loop: drive the city -> take a call / choose how to handle it. Reads nearuse's pick, the call card and the cue weights
// (cues.js); feeds every interaction the tap already opens, the call card's Respond and the cadet's street animation.
// Cheap: checked six times a second on touch screens only; the DOM is written only when the verb or target changes.
import { svg } from './icons.js';
export const VERBS = [[/^Copy\b/i, 'Copy', 'radio', 3], [/^Respond\b/i, 'Respond', 'siren', 3], [/^Cuff\b/i, 'Cuff', 'cuffs', 3], [/^Help\b/i, 'Help', 'hand_up', 2],
  [/^(Search|Check)\b/i, 'Search', 'magnifier', 2], [/^(Talk|Ask|See what)\b/i, 'Talk', 'speech', 1], [/^(Go into|Enter)\b/i, 'Enter', 'door', 1], [/^Read about\b/i, 'Read', 'book', 1], [/^Look\b/i, 'Examine', 'magnifier', 1]]; /* never 'Look': that is the Look closely button beside it (two LOOKs side by side read as a bug) */
// what the button would do with a pick's label: [verb, icon, weight, the rest of the label]
export function verbOf(label) { const s = String(label || ''); for (const [re, v, ic, w] of VERBS) if (re.test(s)) return [v, ic, w, s.replace(re, '').replace(/^[:\s]+/, '').replace(/^(to|about|into)\s+/i, '').trim()]; return ['Use', 'hand_up', 1, s]; }
// the caption over the button: a person by first name ("Talk to Elena"), a place in full when it fits
export function short(r) { const s = String(r || '').replace(/\s*["\u201c][^"\u201d]*["\u201d]\s*/g, ' ').replace(/\s+/g, ' ').trim(); if (s.length <= 16) return s; const w = s.split(' '); let o = w[0]; for (let i = 1; i < w.length && (o.length < 6 || /^(the|a|an|block)$/i.test(w[i - 1])) && (o + ' ' + w[i]).length <= 16; i++) o += ' ' + w[i]; return o; }
// a person's whole first name ("Elena" from Elena "Tiny" Duarte); a title keeps the surname ("Mrs. Lyle")
export function first(n) { const w = String(n || '').replace(/\s*["\u201c][^"\u201d]*["\u201d]\s*/g, ' ').trim().split(/\s+/); return /^(Mr|Mrs|Ms|Dr|Sgt|Ofc|Det|Capt)\.?$/i.test(w[0]) && w.length > 1 ? w[0] + ' ' + w[w.length - 1] : w[0]; }
export const ANIM = { Talk: 'talk', Enter: 'enter', Look: 'look', Read: 'look', Examine: 'look', Search: 'search', Help: 'help', Cuff: 'cuff', Copy: 'copy', Respond: 'copy', Use: 'talk' };
export function installActBtn(H) {
  const body = document.body; let el = null, lk = null, cur = null, key = '', touch = false, lastSig = '', lastT = 0;
  try { const mq = matchMedia('(pointer:coarse)'); touch = mq.matches || 'ontouchstart' in window; mq.addEventListener && mq.addEventListener('change', (e) => { touch = e.matches; }); } catch (e) {}
  const want = () => touch || body.classList.contains('phHud') || /[?&]actbtn\b/.test(location.search);
  function build() { el = document.createElement('button'); el.type = 'button'; el.id = 'actBtn'; el.className = 'actBtn idle'; el.setAttribute('aria-label', 'Action'); el.innerHTML = '<i class="abIc"></i><b class="abV"></b><small class="abT"></small><em class="abRing"></em>'; body.appendChild(el);
    el.addEventListener('click', (e) => { e.stopPropagation(); press(); });
    if (H.look) { lk = document.createElement('button'); lk.type = 'button'; lk.id = 'lookBtn'; lk.className = 'lookBtn'; lk.setAttribute('aria-label', 'Look closely'); lk.innerHTML = '<i>' + svg('eyes') + '</i><small>Look</small>'; body.appendChild(lk); lk.addEventListener('click', (e) => { e.stopPropagation(); H.look(); }); } }
  // what the button offers right now: a call waiting on the card first (it is time-sensitive), then the nearest thing
  function target() { const c = H.call && H.call(); if (c && !c.accepted && H.cardUp()) return { label: 'Copy ' + (c.where || 'the call'), copy: 1, w: c.prio === 1 ? 3 : 2 };
    if (!H.free()) return null; const t = H.pick(); if (!t) return null; return t; }
  function tick() { if (document.hidden) return; if (!want()) { if (el && !el.hidden) { el.hidden = true; if (lk) lk.hidden = true; } return; } if (!el) build();
    const on = H.street(); if (el.hidden === on) { el.hidden = !on; if (lk) lk.hidden = !on; } if (!on) return; { const P1 = H.pos && H.pos(), car = !!(P1 && (P1.inCar || P1.boat)); if (body.classList.contains('abCar') !== car) body.classList.toggle('abCar', car); } /* in the car it moves beside the radio, clear of the cruiser panel */
    if (lk) { const lo = !!(H.lookOn && H.lookOn()), P0 = H.pos && H.pos(), hide = !!(P0 && (P0.inCar || P0.boat)); if (lk.hidden !== hide) lk.hidden = hide; /* Look closely is on foot */ if (lk.classList.contains('on') !== lo) lk.classList.toggle('on', lo); }
    /* the pick runs only when you moved, a call changed or half a second passed (it ran six times a second for nothing while you stood still) */ const P = H.pos && H.pos(), c0 = H.call && H.call(), sig = (P ? Math.round(P.x * 5) + ',' + Math.round(P.y * 5) : '') + '|' + (c0 ? c0.inc + (c0.accepted ? 'a' : '') : '') + '|' + H.cardUp(), tn = performance.now(); if (sig === lastSig && tn - lastT < 480) return; lastSig = sig; lastT = tn;
    const t = target(); const k = t ? t.label + '|' + Math.round(t.x || 0) + ',' + Math.round(t.y || 0) : '';
    if (k === key) return; const was = key; key = k; cur = t;
    if (!t) { el.classList.add('idle'); el.querySelector('.abIc').innerHTML = ''; el.querySelector('.abV').textContent = ''; el.querySelector('.abT').textContent = ''; el.setAttribute('aria-label', 'Nothing in reach'); return; }
    const [v, ic, w0, rest] = verbOf(t.label), w = t.w || (H.weight && H.weight(t)) || w0; cur.v = v; cur.w = w;
    el.classList.remove('idle'); el.dataset.w = w; el.querySelector('.abIc').innerHTML = svg(ic); el.querySelector('.abV').textContent = v; el.querySelector('.abT').textContent = v === 'Talk' && /^[A-Z]/.test(rest) ? 'Talk to ' + first(rest) : v === 'Help' && /^the /i.test(rest) ? 'Help ' + rest : short(rest); /* the caption says what the press does */ el.setAttribute('aria-label', t.label);
    /* a new thing came into reach: a gentle pulse and a soft tick, never for the same thing twice in a row */ if (was.split('|')[0] !== t.label) { el.classList.remove('pulse'); void el.offsetWidth; el.classList.add('pulse'); if (H.beep) H.beep(w >= 3 ? 990 : 740, .03, 'sine', .018); } }
  // the press answers back, scaled to what it does: a small tap for a word, a full ring, a chord and a moment buzz for a call or the cuffs
  function press() { const t = cur; if (!t) { el.classList.remove('nope'); void el.offsetWidth; el.classList.add('nope'); if (H.beep) H.beep(170, .05, 'sine', .02); if (H.buzz) H.buzz('touch'); return; }
    const w = t.w || 1; el.classList.remove('hit', 'w1', 'w2', 'w3'); void el.offsetWidth; el.classList.add('hit', 'w' + w); clearTimeout(press._t); press._t = setTimeout(() => el.classList.remove('hit'), 520);
    if (w >= 3) { body.classList.remove('actFlash'); void body.offsetWidth; body.classList.add('actFlash'); setTimeout(() => body.classList.remove('actFlash'), 420); }
    if (H.beep) { if (w >= 3) { H.beep(660, .05, 'triangle', .035); H.beep(880, .05, 'triangle', .035, .06); H.beep(1175, .08, 'triangle', .035, .12); } else if (w === 2) { H.beep(620, .045, 'triangle', .03); H.beep(930, .06, 'triangle', .03, .06); } else H.beep(820, .04, 'triangle', .025); }
    if (H.buzz) H.buzz(w >= 3 ? 'moment' : w === 2 ? 'confirm' : 'touch'); if (H.stat) H.stat('actBtn');
    if (t.copy) { if (H.anim) H.anim('copy'); H.copy(); key = ''; lastSig = ''; return; }
    if (H.anim) H.anim(ANIM[t.v] || 'talk', t.x, t.y); H.use(); key = ''; lastSig = ''; }
  setInterval(() => { try { tick(); } catch (e) {} }, 160);
  return { tick, press, get cur() { return cur; }, get el() { return el; } };
}

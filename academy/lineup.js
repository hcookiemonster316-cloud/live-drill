// A fair photo lineup (mechanics item 72, mech-j, 2026-12-25). When your BOLO gets someone stopped (investigate.js), the
// detective has them in her office and your witness on a bench outside, and nothing gets charged until the witness
// looks at photos. You build the array: five fillers from the file who match what the witness described, so your
// suspect doesn't stand out; you choose who shows it (someone who doesn't know which one he is, or someone who does);
// and you choose what the witness hears first. Then the photos go by one at a time and the witness stops, or doesn't.
// Two shifts later the court date reads it back: a fair, blind array holds and the witness's own words reach the jury;
// a suggestive one is attacked on cross and suppressed, and how you answer for it matters. A witness who picks a
// filler is the procedure working, not a failure: it pays the same, and the case stands on the stolen property.
// Loop: choose how to handle it -> the city remembers -> your career grows. Reads the investigation's suspect (what
// they wore, from the same record the footage drew) and witness; feeds court.js (a court date with its own cross and a
// case-strength chip), the case file, RP and the hooks ledger (cliff.js 'lu'). Lazy: loads when the detective asks.
// Cheap: nine portraits painted once into small canvases when the sheet opens; nothing per frame.
import { sprite } from './pixelfolk.js';
import { lookD, LOOKS } from './investigate.js';
import { css } from './mechb.js';

const { COLS, MIX, TOP, HAT } = LOOKS;
const pc = () => (typeof window !== 'undefined' && window.__pc) || {};
const shNow = () => { const p = pc(); return p.MEM ? p.MEM.shiftNo : 0; };
const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const P = (sex) => (sex === 'f' ? { he: 'she', him: 'her', his: 'her', man: 'woman' } : { he: 'he', him: 'him', his: 'his', man: 'man' });
// what a witness described, in words: "a man in a red hoodie and a ball cap"
export const descOf = (p) => 'a ' + P(p.sex).man + ' in ' + (/^[aeiou]/.test(p.col) ? 'an ' : 'a ') + p.col + ' ' + TOP[p.top].toLowerCase() + (p.hat === 'none' ? ', no hat' : ' and a ' + HAT[p.hat].toLowerCase());
// the one thing a filler that doesn't fit gets wrong, said the way the defense would say it
const OFF = { col: (p, s) => 'a ' + s.col + ' ' + TOP[s.top].toLowerCase() + ', not ' + p.col, hat: (p, s) => (s.hat === 'none' ? 'no hat' : 'a ' + HAT[s.hat].toLowerCase()) + ', not ' + (p.hat === 'none' ? 'bareheaded' : 'a ' + HAT[p.hat].toLowerCase()), top: (p, s) => 'a ' + TOP[s.top].toLowerCase() + ', not a ' + TOP[p.top].toLowerCase(), sex: (p) => (p.sex === 'f' ? 'a man' : 'a woman'), age: (p, s) => (s.old ? 'gray-haired, years older than' : 'years younger than') + ' your suspect', build: (p, s) => (s.build === 'heavy' ? 'heavyset' : 'slight') + ', not built like your suspect' };
// the file's photos: five who fit the description and four who are off in one thing each (a near color under the same
// light that fooled the witness, the other hat, another top, the other sex). Kept on the save so a reopened sheet matches.
export function pool(q) { if (q.pool) return q.pool; const p = q.cul, out = [];
  const old = !!p.old, build = p.build || 'avg', B = { old, build }; /* age and build match too: a filler twenty years older or twice as wide makes the suspect stand out */
  for (let i = 0; i < 5; i++) out.push({ sex: p.sex, top: p.top, col: p.col, hat: p.hat, ph: (p.ph + 97 * (i + 1)) % 999, ok: 1, ...B });
  out.push({ sex: p.sex, top: p.top, col: p.col, hat: p.hat, ph: (p.ph + 503) % 999, off: 'age', old: !old, build });
  out.push({ sex: p.sex, top: p.top, col: p.col, hat: p.hat, ph: (p.ph + 557) % 999, off: 'build', old, build: build === 'heavy' ? 'slim' : 'heavy' });
  const hats = Object.keys(HAT).filter((h) => h !== p.hat), tops = Object.keys(TOP).filter((t) => t !== p.top);
  out.push({ sex: p.sex, top: p.top, col: MIX[p.col] || 'gray', hat: p.hat, ph: (p.ph + 611) % 999, off: 'col' , ...B });
  out.push({ sex: p.sex, top: p.top, col: p.col, hat: hats[(p.ph | 0) % hats.length], ph: (p.ph + 733) % 999, off: 'hat' , ...B });
  out.push({ sex: p.sex, top: tops[(p.ph | 0) % tops.length], col: p.col, hat: p.hat, ph: (p.ph + 857) % 999, off: 'top' , ...B });
  out.push({ sex: p.sex === 'f' ? 'm' : 'f', top: p.top, col: p.col, hat: p.hat, ph: (p.ph + 919) % 999, off: 'sex' , ...B });
  return (q.pool = shuffle(out)); }
// a booking-style photo: head and shoulders against the height board, painted once per sheet
const PHOTO = new Map();
function photo(p, w) { const k = [p.sex, p.top, p.col, p.hat, p.ph, p.old ? 1 : 0, p.build || '', w].join(); if (PHOTO.has(k)) return PHOTO.get(k); const c = document.createElement('canvas'); c.width = 72; c.height = 84; const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  const bg = g.createLinearGradient(0, 0, 72, 84); bg.addColorStop(0, '#d5d8df'); bg.addColorStop(1, '#aeb3bf'); g.fillStyle = bg; g.fillRect(0, 0, 72, 84);
  g.fillStyle = 'rgba(30,38,58,.28)'; for (let y = 8; y < 84; y += 12) g.fillRect(0, y, y % 24 === 8 ? 12 : 7, 1); /* the height board */
  const s = sprite(lookD({ bag: 'none', ...p }), 0, 0, false); g.drawImage(s, 7, 3, 36, 42, 0, 0, 72, 84); /* head and shoulders: what they wore shows */
  g.fillStyle = 'rgba(255,248,230,.10)'; g.fillRect(0, 0, 72, 36); /* the one light, from above */
  g.strokeStyle = 'rgba(12,16,28,.5)'; g.lineWidth = 2; g.strokeRect(1, 1, 70, 82); if (PHOTO.size > 40) PHOTO.clear(); PHOTO.set(k, c); return c; }
const CSS2 = '.luG .luTop{display:flex;gap:10px;align-items:center;margin:0 0 8px}.luG .luTop canvas{width:64px;height:75px;border-radius:6px;image-rendering:pixelated;flex:none}.luG .luTop p{margin:0}' +
  '.luG .luGrid{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}@media (min-width:700px){.luG .luGrid{grid-template-columns:repeat(4,1fr)}}.luG .luGrid button{position:relative;padding:4px;border-radius:10px;border:2px solid #13244a;background:#13244a;color:#eef2fa;font:inherit;font-size:.74rem;display:grid;justify-items:center;gap:2px}' +
  '.luG .luGrid button canvas{width:100%;max-width:84px;aspect-ratio:72/84;height:auto;border-radius:6px;image-rendering:pixelated}.luG .luGrid button.on{border-color:#f5b800;box-shadow:0 0 0 2px rgba(245,184,0,.35)}' +
  '.luG .luGrid button.on::after{content:"✓";position:absolute;top:4px;right:6px;background:#f5b800;color:#0b1630;border-radius:99px;width:18px;height:18px;line-height:18px;font-weight:700;animation:ggIn .25s ease-out}' +
  '.luG .luCount{font-size:.8rem;color:#fde68a;margin:6px 0 0}.luG .luShow{display:grid;justify-items:center;gap:6px;min-height:210px}.luG .luShow canvas{width:132px;height:154px;border-radius:8px;image-rendering:pixelated;animation:luFlip .28s ease-out}' +
  '.luG .luShow .luNo{font:700 12px Meridian,sans-serif;letter-spacing:.14em;color:#a5b0c7}.luG .luShow .luSay{min-height:2.6em;text-align:center;color:#eef2fa;font-size:.92rem;margin:0}.luG .luShow .luStamp{font:700 15px Meridian,sans-serif;color:#f5b800;border:2px solid #f5b800;border-radius:6px;padding:2px 10px;animation:ggStamp .3s ease-out}' +
  '.luG .luRow{display:flex;gap:8px;align-items:flex-start;margin:4px 0;font-size:.86rem}.luG .luRow b{flex:none;width:22px;height:22px;border-radius:99px;display:grid;place-items:center;font-size:.8rem}.luG .luRow.y b{background:rgba(34,197,94,.2);color:#86efac}.luG .luRow.m b{background:rgba(245,184,0,.2);color:#fde68a}.luG .luRow.n b{background:rgba(239,68,68,.2);color:#fca5a5}' +
  '@keyframes luFlip{from{transform:rotateY(70deg);opacity:.2}}';
let CSSON = false;
// who shows it and what the witness hears first: one right way each, the other two sound reasonable
const WHO = (S) => { const a6 = S && S.ever && S.ever.a6, cadet = a6 ? 'Cadet Brandt' : 'Officer Pike'; /* the cadet you mentor (arc6.js) once you have one; before that Pike, from your academy class (squadroom.js) */ return [['blind', cadet + (a6 ? ', who doesn\'t know which one is the suspect' : ', your classmate, who doesn\'t know the case'), cadet], ['you', 'You, since you know this case better than anyone', 'You'], ['det', 'Det. Sgt. Rourke, who has the suspect in her office', 'Det. Sgt. Rourke']]; };
const SAY = (x) => [['may', '"' + cap(x.he) + ' may or may not be here. You don\'t have to pick."'], ['caught', '"We caught ' + x.him + ' today. Take your time and find ' + x.him + '."'], ['close', '"Look at all six and pick the one closest to ' + x.him + '."']];
const NOPE = ['No.', 'Not that one.', 'No. The face is wrong.', 'I don\'t think so.', 'No. Older than that.'];

// the sheet: fillers, then who shows it, then what the witness hears, then the six go by one at a time
export function openLineup(H, q) { if (!q || typeof document === 'undefined' || document.querySelector('.luG')) return; const S = H.S, esc = H.esc, sus = q.cul, x = P(sus.sex); css();
  if (!CSSON) { CSSON = true; const st = document.createElement('style'); st.textContent = CSS2; document.head.appendChild(st); }
  const P9 = pool(q), pick = new Set(), st = { who: null, say: null }; let stage = 'fill';
  const el = document.createElement('div'); el.className = 'gunG luG'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Photo lineup'); document.body.appendChild(el); requestAnimationFrame(() => el.classList.add('in'));
  const close = () => { el.classList.remove('in'); setTimeout(() => el.remove(), 220); };
  const head = (h, p) => '<small>PHOTO LINEUP · ' + esc(String(q.w).toUpperCase()) + '</small><h3>' + esc(h) + '</h3>' + (p ? '<p>' + esc(p) + '</p>' : '');
  const susCard = () => '<div class="luTop"><canvas data-sus width="72" height="84"></canvas><p><b>Your suspect</b>, from the stop. ' + esc(q.wit) + ' described ' + esc(descOf(sus)) + '.</p></div>';
  const paint = () => { el.querySelectorAll('canvas[data-sus]').forEach((c) => c.getContext('2d').drawImage(photo(sus, 72), 0, 0)); el.querySelectorAll('canvas[data-i]').forEach((c) => c.getContext('2d').drawImage(photo(P9[+c.dataset.i], 72), 0, 0)); };
  function draw() {
    if (stage === 'fill') { el.innerHTML = '<div class="ggBox">' + head('Pick five fillers', 'Five photos from the file to stand beside your suspect. Each one should fit what the witness described, so nobody stands out.') + susCard() +
        '<div class="luGrid">' + P9.map((p, i) => '<button type="button" data-i="' + i + '" aria-pressed="' + pick.has(i) + '" class="' + (pick.has(i) ? 'on' : '') + '"><canvas data-i="' + i + '" width="72" height="84"></canvas>' + 'ABCDEFGHIJKL'[i] + '</button>').join('') + '</div>' +
        '<p class="luCount">' + pick.size + ' of 5 picked</p><div class="ggAct"><button type="button" class="ghost ggLeave">Not now</button><button type="button" class="luNext"' + (pick.size === 5 ? '' : ' disabled') + '>Next</button></div></div>';
      paint(); el.querySelectorAll('.luGrid button').forEach((b) => { b.onclick = () => { const i = +b.dataset.i; if (pick.has(i)) pick.delete(i); else if (pick.size < 5) pick.add(i); else { b.animate && b.animate([{ transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'none' }], 240); return; } if (H.beep) H.beep(); draw(); }; }); }
    else if (stage === 'who' || stage === 'say') { const opts = stage === 'who' ? shuffle(WHO(S)) : shuffle(SAY(x)); el.innerHTML = '<div class="ggBox">' + head(stage === 'who' ? 'Who shows the photos?' : 'What does ' + q.wit + ' hear first?', stage === 'who' ? 'One photo at a time, then the next. Whoever holds them is the only other person in the room.' : 'Before the first photo. What a witness hears first shapes what they do with the six.') +
        '<div class="ggOpts" style="grid-template-columns:1fr">' + opts.map((o) => '<button type="button" data-o="' + o[0] + '">' + esc(o[1]) + '</button>').join('') + '</div><div class="ggAct"><button type="button" class="ghost ggLeave">Not now</button></div></div>';
      el.querySelectorAll('[data-o]').forEach((b) => { b.onclick = () => { if (H.beep) H.beep(); st[stage] = b.dataset.o; stage = stage === 'who' ? 'say' : 'show'; draw(); }; }); }
    else if (stage === 'show') show();
    const lv = el.querySelector('.ggLeave'); if (lv) lv.onclick = () => close(); /* walk away: the detective asks again next shift */
    const nx = el.querySelector('.luNext'); if (nx) nx.onclick = () => { if (pick.size !== 5) return; if (H.beep) H.beep(); stage = 'who'; draw(); };
  }
  // the six go by: the witness stops at one, the words are written down as said
  function show() { const fill = [...pick].map((i) => P9[i]), mism = fill.filter((p) => !p.ok).length, blind = st.who === 'blind', neutral = st.say === 'may', W = WHO(S).find((w) => w[0] === st.who);
    const six = shuffle(fill.concat([Object.assign({ sus: 1 }, sus)])), at = six.findIndex((p) => p.sus);
    let k = at, kind; if (mism >= 2) kind = 'out'; else if (!blind) kind = 'tell'; else if (neutral) kind = q.key ? 'sure' : (q.pool.length + (sus.ph | 0)) % 2 ? 'mid' : 'none'; /* an honest witness who isn't sure says so */ else if (q.key) kind = 'mid'; else { kind = 'fil'; k = (at + 1 + Math.floor(Math.random() * 5)) % 6; }
    const said = { sure: '"Number ' + (k + 1) + '. That\'s ' + x.him + '. I passed ' + x.him + ' close enough to touch."', mid: '"Number ' + (k + 1) + ', I think. Pretty sure. Not all the way."', out: '"Number ' + (k + 1) + '. ' + cap(x.he) + '\'s the only one who looks like it."', tell: '"That one? ...Yes. Number ' + (k + 1) + '."', fil: '"Number ' + (k + 1) + '. ...Yeah. I think that\'s ' + x.him + '."', none: '"I don\'t see ' + x.him + ' here. I\'m sorry. I\'d rather say that than guess."' }[kind]; if (kind === 'none') k = 5;
    let i = 0, tm = null; const nope = shuffle(NOPE);
    const frame = () => { const p = six[i], last = i === k, nopick = last && kind === 'none'; el.innerHTML = '<div class="ggBox">' + head('Number ' + (i + 1) + ' of 6', null) + '<div class="luShow"><canvas width="72" height="84"></canvas><span class="luNo">' + esc(q.wit.toUpperCase()) + '</span><p class="luSay">' +
        esc(nopick ? said : last ? (kind === 'tell' ? W[2] + (W[0] === 'you' ? ' hold this one a beat longer than the others. ' : ' holds this one a beat longer than the others. ') + q.wit + ' looks up, then back. ' : '') + said : nope[i % nope.length]) + '</p>' + (nopick ? '<span class="luStamp">NO PICK</span>' : last ? '<span class="luStamp">PICKED · NUMBER ' + (k + 1) + '</span>' : '') + '</div></div>';
      el.querySelector('.luShow canvas').getContext('2d').drawImage(photo(p, 72), 0, 0); if (H.tone) H.tone(last ? 523 : 330, .05, 'triangle', .025);
      el.onclick = null; setTimeout(() => { el.onclick = last ? () => { clearTimeout(tm); el.onclick = null; result(); } : () => { clearTimeout(tm); frame(); }; }, 0); /* a tap skips ahead; not the tap that started it */
      if (last) { if (H.buzz) H.buzz('ok'); tm = setTimeout(result, 2200); return; } i++; tm = setTimeout(frame, 1050); };
    // what it came to: three rows, the detective's word, the court date
    function result() { el.onclick = null; const offs = fill.filter((p) => !p.ok), fair = !mism && blind && neutral, picked = six[k], counts = fair || (mism === 1 && blind && neutral), pickS = kind === 'none' ? 'none' : picked.sus ? 'sus' : 'fil';
      const offAt = offs[0] ? six.indexOf(offs[0]) + 1 : 0, rows = [
        [mism ? mism === 1 ? 'm' : 'n' : 'y', 'Fillers', !mism ? 'All five fit ' + descOf(sus) + '.' : mism === 1 ? 'Number ' + offAt + ' is off: ' + OFF[offs[0].off](sus, offs[0]) + '. One is a soft spot, not a hole.' : mism + ' of your five don\'t fit the description. Your suspect stands out.'],
        [blind ? 'y' : 'n', 'Who showed it', blind ? W[2] + ' didn\'t know which one was the suspect, so there was nothing to read.' : W[2] + (W[0] === 'you' ? ' knew which one was the suspect. Witnesses read faces.' : ' knew which one was the suspect. One pause is enough.')],
        [neutral ? 'y' : 'n', 'What ' + q.wit + ' heard', neutral ? 'That ' + x.he + ' may not be there and no pick is fine.' : st.say === 'caught' ? '"We caught ' + x.him + '" tells a witness to pick someone.' : '"The closest one" asks for a comparison, not a memory.']];
      const proc = !mism && blind && neutral, rp = proc ? 40 : counts ? 25 : 10, taint = [mism >= 2 ? 'fill' : null, blind ? null : 'who', neutral ? null : 'say'].filter(Boolean);
      const L = (S.lu = S.lu || { n: 0, fair: 0 }), n = L.n++; if (proc) L.fair++;
      const lu = { n, counts: counts && pickS === 'sus', pick: pickS, k: k + 1, mism, offK: offAt, offWhat: offs[0] ? OFF[offs[0].off](sus, offs[0]) : '', blind, admin: W[2], instr: st.say, said, taint, wit: q.wit, sex: sus.sex, col: sus.col, top: sus.top, hat: sus.hat };
      const word = lu.pick === 'none' ? 'No pick. That\'s the procedure working: a witness who isn\'t sure should say so. The stolen property carries the case.' : lu.pick === 'fil' ? 'A filler. Tell a witness we caught ' + x.him + ' and they pick someone. Here, the wrong someone.' : lu.counts ? 'Clean array. Blind, fair, and the words on paper as said. That holds.' : 'The defense is going to take that array apart. ' + (taint[0] === 'fill' ? 'Five fillers who fit, every time.' : taint[0] === 'who' ? 'Whoever holds the photos can\'t know.' : 'They hear that the suspect may not be there. Every time.');
      el.innerHTML = '<div class="ggBox">' + head(lu.counts ? 'The identification will hold' : lu.pick === 'none' ? 'No pick, and that\'s honest' : lu.pick === 'fil' ? 'The witness picked a filler' : 'The defense will come for this array', null) +
        rows.map((r) => '<div class="luRow ' + r[0] + '"><b>' + (r[0] === 'y' ? '✓' : r[0] === 'm' ? '~' : '✗') + '</b><span><b style="all:unset;font-weight:700">' + esc(r[1]) + ':</b> ' + esc(r[2]) + '</span></div>').join('') +
        '<p style="margin-top:8px"><b>Det. Sgt. Rourke:</b> "' + esc(word) + '"</p><p><small style="letter-spacing:0;color:#a5b0c7">Florida\'s eyewitness law asks for an administrator who doesn\'t know the suspect and for those instructions first; fillers who fit the description are the rest of a fair array. Court date in two shifts.</small></p>' +
        '<div class="ggAct"><button type="button" class="luDone">Done · +' + rp + ' RP</button></div></div>';
      if (H.tone) { if (proc) { H.tone(523, .08, 'triangle', .04); H.tone(784, .1, 'triangle', .04, .09); H.tone(1047, .18, 'triangle', .04, .2); } else H.tone(262, .14, 'sine', .03); }
      // it lands now, not when the card closes: the case file, the court date, the hook
      S.luQ = null; H.award(rp, proc ? 'a fair photo lineup' : 'a photo lineup'); if (H.stat) { H.stat('lineup'); if (proc) H.stat('lineupFair'); }
      const note = 'Photo lineup, ' + q.t + ' at ' + q.w + ': ' + q.wit + (lu.pick === 'none' ? ' picked no one and said ' : ' picked number ' + (k + 1) + (lu.pick === 'fil' ? ' (a filler)' : '') + ' and said ') + said + ' Fillers that fit: ' + (5 - mism) + ' of 5. Shown by ' + W[2] + '.';
      if (H.CASE && H.CASE.note) H.CASE.note(note); else if (pc().caseNote) pc().caseNote(note);
      if (H.COURT && H.COURT.file) H.COURT.file({ how: 'arrest', title: q.t, les: q.les, filed: true, procOk: 3, where: q.w, x: q.x, y: q.y, did: q.d, miss: [], mir: -1, lu });
      { const AR = pc().UC && pc().UC.AR; if (AR && AR.hooks) AR.hooks.open('lu', { d: n, wit: q.wit, k: k + 1 }); }
      import('./mechb.js').then((m) => m.MB.chainStart && m.MB.chainStart(q, lu)).catch(() => {}); /* the rest of the property, next shift (casechain.js) */
      H.saveS(); el.querySelector('.luDone').onclick = () => close(); }
    frame(); }
  draw(); return el; }

// ---------- the court date (court.js asks through MB.luCourt / luScore / luWhy / luDone) ----------
const ATK = { fill: (L) => 'Officer, my client is the only one in this array who fits the description. Who chose the other five?', who: () => 'Officer, the person holding those photos knew which one was my client. Didn\'t they?',
  say: (L) => 'Officer, before the first photo your witness was told, and I quote: ' + (SAY(P(L.sex)).find((s) => s[0] === L.instr) || [0, '""'])[1] + ' Is that right?' };
export function courtLines(p, def, ada, st) { const L = p.lu, x = P(L.sex), out = [];
  if (L.counts) { out.push([def, 'Your Honor, the defense moves to suppress the identification. Officer, who showed the witness those photos?'], ['narr', '"' + L.admin + ', who didn\'t know which one was the suspect. One photo at a time, after the instructions."']);
    if (L.mism === 1) out.push([def, 'Number ' + L.offK + ' has ' + L.offWhat + '. Your array wasn\'t perfect, was it?'], ['narr', 'The judge studies the six photos for a long moment. One filler is off. The identification stands.']);
    out.push(['narr', 'Motion denied. What ' + L.wit + ' said that day is read to the jury, word for word: ' + L.said]); return out.concat(wrLines(L, def, ada)); }
  if (L.pick === 'fil' || L.pick === 'none') { out.push([ada, 'Your Honor, the State will not offer the photo identification.'], [def, L.pick === 'none' ? 'Because the only eyewitness looked at my client\'s photo and didn\'t know him. Isn\'t that right, officer?' : 'Because the only eyewitness picked someone else. Isn\'t that right, officer?'],
      ['choice', [{ t: L.pick === 'none' ? '"That\'s right. No pick, and it\'s in my report."' : '"That\'s right. It was a filler, and it\'s in my report."', fx: () => { st.luOwn = 1; if (st.honest == null) st.honest = true; }, reply: [[def, '...It is in your report. Thank you, officer.'], ['narr', 'The case stands on the rest: what was in ' + x.his + ' hands when your BOLO stopped ' + x.him + '.']] },
        { t: L.pick === 'none' ? '"The witness was rattled. They knew who it was."' : '"The witness was rattled. That was the wrong photo."', fx: () => { st.luOwn = 0; st.honest = false; }, reply: [[def, L.pick === 'none' ? 'You know what the witness knew? Nothing further.' : 'You know which photo the witness meant? Nothing further.'], ['narr', 'The jury heard you speak for a witness who had already spoken.']] }].sort(() => Math.random() - .5), 'The defense has your lineup report']); return out.concat(wrLines(L, def, ada)); }
  out.push([def, ATK[L.taint[0] || 'fill'](L)],
    ['choice', [{ t: '"That\'s right. It should have been done differently."', fx: () => { st.luOwn = 1; if (st.honest == null) st.honest = true; }, reply: [[def, '...Thank you, officer.'], ['narr', 'The judge suppresses the identification. Owning it keeps the rest of what you say believable.']] },
      { t: '"The array was fair. The witness chose on their own."', fx: () => { st.luOwn = 0; st.honest = false; }, reply: [[def, 'The jury can look at the six photos themselves, officer.'], ['narr', 'The judge suppresses the identification anyway, and the jury watched you defend it.']] }].sort(() => Math.random() - .5), 'The defense has your array']);
  return out.concat(wrLines(L, def, ada)); }
// Pike's own payoff (mech-l's note): the classmate who held the photos hears how the court took them. A line of his
// after Rourke's (a beat later, through the pacing director), and it stays under his name in the class room
// (squadroom.js), so the favor he did you is remembered where you see him. Only when Pike was the one who showed it.
const PIKE = { held: ['Heard the ID held. I still don\'t know which one was him. Castillo says that\'s the whole point.', 'They asked who held the photos and the answer was me. Me, not knowing a thing. Best I\'ve felt all month.'],
  clean: ['The ruling went the other way, but nobody touched the array. I held those photos like you said.', 'Not our day in court, but the part I did stood up. I\'ll take it.'],
  taint: ['They took the array apart, but not the part I held. Next one, let me help with the fillers.', 'I read about the ruling. If you need someone blind again, I\'m still blind. Mostly.'],
  none: ['Your witness didn\'t pick him, and I didn\'t know who to hope for. Which I guess was the job.', 'No pick. I kept my face blank the whole time. My mom would never believe it.'] };
function pikeAfter(H, L, v) { if (!/Pike/.test(L.admin || '')) return; const k = L.counts ? (v === 'held' ? 'held' : 'clean') : L.pick === 'fil' || L.pick === 'none' ? 'none' : 'taint', line = PIKE[k][(L.n | 0) % 2], S = H.S;
  S.pikeLu = { k, t: line, n: L.n }; if (H.stat) H.stat('pikeLu');
  const go = () => { const p = pc(); if (p.late && p.late.radio) p.late.radio('Officer Pike', line); }; if (H.PACE) H.PACE.beat(go, { key: 'luPike', after: 20 }); else setTimeout(go, 4000); }
// the property the warrant recovered (casechain.js): a clean search comes in without a fight; a place opened outside the warrant gets asked about
const wrLines = (L, def, ada) => (!L.wr ? [] : L.wr.slips ? [[def, 'Officer, the warrant named ' + L.wr.items + '. So why did you open something they couldn\'t fit in?'], ['narr', 'The judge lets the property in. The jury heard the question anyway.']] : [[ada, 'The State offers ' + L.wr.items + ', recovered under Judge Alvarez\'s warrant.'], ['narr', 'No objection. Every place you searched was one they could have been.']]);
export const score = (p, st) => { const L = p.lu; return (L.wr && !L.wr.slips ? 1 : 0) + (L.counts ? 1 : L.pick === 'fil' || L.pick === 'none' ? (st.luOwn ? 0 : -1) : (st.luOwn ? -1 : -2)); };
export const why = (p, st) => { const L = p.lu; return L.counts ? 'Your photo array was fair, shown blind, and the witness\'s words were written down as said.' : L.pick === 'fil' || L.pick === 'none' ? (st.luOwn ? 'Your witness ' + (L.pick === 'none' ? 'made no pick' : 'picked a filler') + ', and you said so on the stand.' : 'Your witness ' + (L.pick === 'none' ? 'made no pick' : 'picked a filler') + ', and you spoke for them on the stand.') : (st.luOwn ? 'Your photo array was suggestive, and you owned it on the stand.' : 'Your photo array was suggestive, and you defended it on the stand.'); };
export function done(H, p, v) { const L = p.lu, AR = pc().UC && pc().UC.AR; if (AR && AR.hooks) AR.hooks.event('lu:' + L.n, v); const S = H.S, R = (S.lu = S.lu || { n: 0, fair: 0 }); if (v === 'held' && L.counts) { R.held = (R.held || 0) + 1; if (H.stat) H.stat('lineupHeld'); }
  pikeAfter(H, L, v);
  if (H.PACE && pc().late && pc().late.radio) H.PACE.beat(() => pc().late.radio('Det. Sgt. Rourke', L.counts ? (v === 'held' ? 'Heard it held. Your array is going in my training binder.' : 'The array held up. The rest of the case is on the rest of us.') : 'Saw the ruling on the array. Next one, build it like the defense is watching. They are.'), { key: 'luct' }); H.saveS(); }

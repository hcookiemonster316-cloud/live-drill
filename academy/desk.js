// The case desk (mech-k, 2026-12-25): what a patrol officer does with open cases between calls. Loaded only when one
// of its moments comes (mechb.js holds the hooks: the shift's start, the shift report).
//
// Item 94, the pawn log sweep. Once a week, when you have an open theft that never closed, the pawn shops' logs come in
// at the start of the shift as one chip. Match an item to the theft it came from by the mark the victim described (a
// store sticker, a cut lock, ground-off initials); a match takes a hold order, which needs the one fact the book gives
// about it, and the case closes. Reads the cold cases (investigate.js) and Lesson 13's pawn and hold-order facts; feeds
// the case-closed ceremony, the case file and RP.
//
// Item 95, the cross-district request. From the same desk, one open case can go to another district's detective with
// what you have. Their answer comes next shift, on the radio in their own voice, with the name that closes it. Reads the
// cold case and which district you're in (any order: you ask anywhere but home); feeds the ceremony, the case file and
// the detective you'll hear from again.
//
// Item 91, the property room clerk. At the end of a watch with evidence on it, the shift report has a line for the
// property room: Ms. Ida Bell checks each tag before it goes on her shelf. Catch the bad tag yourself (no time, no seal,
// no initials) and the drop is clean; clean drops build her trust, and at three she starts telling you about patterns
// across cases, which closes one. Reads this shift's evidence (casefile.js S.evid); feeds her trust, RP, a lead and the
// court's chain of custody line in the case file.
const pc = () => (typeof window !== 'undefined' && window.__pc) || {};
const shNow = () => (pc().MEM ? pc().MEM.shiftNo : 0);
// what a theft left that turns up at a pawn counter, by the investigation's kind (investigate.js KINDS order)
export const PAWN = { 0: 'Two laptops, one with a store inventory sticker half peeled off', 1: 'Three cordless tool kits, still boxed, the same lot number', 2: 'A phone in a cracked purple case, the ID slot empty',
  3: 'A blue commuter bike with a cut cable lock still on the frame', 4: 'A red toolbox, initials ground off the lid', 6: 'A nail gun with a contractor\'s orange paint mark' };
const DECOY = ['A gold chain, the seller\'s receipt on file', 'An acoustic guitar, the seller\'s own serial on file', 'A game console in its box, receipt stapled to it', 'A pallet jack sold by a closing warehouse, with papers'];
export const DET = [{ n: 'Det. Sgt. Rourke', d: 'Central', say: (x) => 'Rourke. Ran your ' + x + '. ' }, { n: 'Det. Marisol Fuentes', d: 'Eastside', say: (x) => 'Fuentes, Eastside. Your ' + x + '. Short version: ' },
  { n: 'Det. Hollis Beaumont', d: 'Riverside', say: (x) => 'Beaumont, down on the river. Took my time with your ' + x + ', and it paid. ' }, { n: 'Det. Gus Pajari', d: 'Industrial Park', say: (x) => 'Pajari. Before the six o\'clock bell, your ' + x + '. ' },
  { n: 'Det. Imani Clarke', d: 'Justice Row', say: (x) => 'Clarke, Justice Row. For the record, on your ' + x + ': ' }];
// the five detectives' faces (the shadow day, the radio card)
export const DLOOK = [{ shirt: '#334155', pants: '#1f2937', hair: '#7c2d12', skin: '#e0b48f' }, { shirt: '#7f1d1d', pants: '#111827', hair: '#111827', skin: '#a26a42' }, { shirt: '#14532d', pants: '#334155', hair: '#d1d5db', skin: '#6b4226' }, { shirt: '#78350f', pants: '#1f2937', hair: '#facc15', skin: '#f1c9a5' }, { shirt: '#1e3a8a', pants: '#0f172a', hair: '#1f2937', skin: '#8d5524' }];
const open = (S) => (Array.isArray(S.cold) ? S.cold : []).filter((k) => !k.done && !k.myst && k.sp && PAWN[k.sp.k] != null);
export const canSweep = (S) => open(S).length > 0 && shNow() - ((S.desk || {}).pw == null ? -99 : S.desk.pw) >= 7;

let CSS = false;
function css() { if (CSS) return; CSS = true; const s = document.createElement('style'); s.textContent =
  '.dkG{position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;background:#020617cc;opacity:0;transition:opacity .2s}.dkG.in{opacity:1}' +
  '.dkP{width:min(640px,96vw);max-height:94vh;overflow:auto;background:#111827;border:1px solid #334155;border-radius:14px;padding:12px 14px;color:#e5e7eb;font:15px "Meridian Text",system-ui,sans-serif}' +
  '.dkP small.k{color:#f5b800;letter-spacing:.06em;font-size:.72rem}.dkP h3{margin:2px 0 6px;font:700 1.12rem Meridian,system-ui}.dkCols{display:grid;grid-template-columns:1fr 1fr;gap:10px}@media (max-width:560px){.dkCols{grid-template-columns:1fr}}' +
  '.dkCols h4{margin:4px 0;font-size:.78rem;color:#a5b0c7;letter-spacing:.05em}.dkCols button,.dkAct button,.dkTag button{display:block;width:100%;text-align:left;font:inherit;font-size:.84rem;padding:7px 9px;margin:4px 0;border-radius:9px;border:1px solid #475569;background:#1e293b;color:#f8fafc;min-height:40px}' +
  '.dkCols button.on{border-color:#f5b800;background:#3b2f0b}.dkCols button.ok{border-color:#22c55e;background:#14532d}.dkCols button small{display:block;color:#a5b0c7;font-size:.74rem}.dkSay{margin:8px 0;font-size:.88rem;min-height:1.2em}.dkSay b{color:#fde68a}' +
  '.dkTag{display:grid;grid-template-columns:auto 1fr;gap:2px 10px;padding:8px 10px;margin:6px 0;border:1px dashed #94a3b8;border-radius:8px;background:#f8fafc12;font-size:.82rem}.dkTag span{color:#a5b0c7}.dkTag .x{color:#fca5a5}.dkTag div{grid-column:1/3;display:flex;gap:6px}.dkTag div button{width:auto;flex:1;text-align:center}' +
  '.dkAct{display:flex;gap:8px}.dkAct button{width:auto;flex:1;text-align:center}';
  document.head.appendChild(s); }
function sheet(html) { css(); const el = document.createElement('div'); el.className = 'dkG'; el.innerHTML = '<div class="dkP" role="dialog">' + html + '</div>'; document.body.appendChild(el); requestAnimationFrame(() => el.classList.add('in')); return el; }
const shut = (el) => { el.classList.remove('in'); setTimeout(() => el.remove(), 200); };
const tone = (H, ok) => { if (!H.beep) return; if (ok) { H.beep(660, .06, 'triangle', .03); setTimeout(() => H.beep(990, .1, 'triangle', .03), 80); } else H.beep(230, .1, 'sine', .03); };

// ---------------------------------------------------------------- 94 + 95: the desk
export function desk(H) { LAST.H = H; const S = H.S, D = (S.desk = S.desk || {}), esc = H.esc || ((x) => String(x)), cases = open(S); D.pw = shNow(); H.saveS();
  const items = cases.map((k) => ({ t: PAWN[k.sp.k], k })).concat(DECOY.slice().sort(() => Math.random() - .5).slice(0, Math.max(2, 5 - cases.length)).map((t) => ({ t }))).sort(() => Math.random() - .5);
  const here = pc().W ? pc().W.did : 0; let selC = null, held = null;
  const el = sheet('<small class="k">THE CASE DESK · PAWN LOGS</small><h3>Anything from your open cases?</h3><p class="dkSay">Tap an open case, then the item that came from it. Read the marks: a pawn log only says what the seller let it say.</p><div class="dkCols"><div><h4>YOUR OPEN THEFTS</h4><div class="dkC"></div></div><div><h4>THIS WEEK\'S PAWN LOGS</h4><div class="dkI"></div></div></div><p class="dkSay dkOut"></p><div class="dkAct"><button type="button" data-x>Done at the desk</button></div>');
  const out = el.querySelector('.dkOut'), KT = (k) => (k.sp && k.sp.k != null ? ['the register drawer and two laptops', 'a pallet jack and three boxes of power tools', 'a purse with her phone and ID', 'a blue commuter bike, lock cut', 'a mower and a toolbox', 'three packages', 'a saw, a drill and a nail gun'][k.sp.k] : '');
  function draw() { el.querySelector('.dkC').innerHTML = cases.map((k, i) => '<button type="button" data-c="' + i + '" class="' + (k.done ? 'ok' : selC === i ? 'on' : '') + '"' + (k.done ? ' disabled' : '') + '>' + esc(k.t) + ' · ' + esc(k.w) + '<small>Taken: ' + esc(KT(k)) + (k.xd ? ' · asked ' + esc(DET[k.xd.det].d) : '') + '</small></button>' +
      (k.done || k.xd ? '' : '<button type="button" data-xd="' + i + '" style="font-size:.76rem;min-height:32px;padding:4px 9px;color:#cbd5e1">Ask another district\'s detective</button>')).join('');
    el.querySelector('.dkI').innerHTML = items.map((it, j) => '<button type="button" data-i="' + j + '" class="' + (it.used ? 'ok' : '') + '"' + (it.used ? ' disabled' : '') + '>' + esc(it.t) + '</button>').join('');
    el.querySelectorAll('[data-c]').forEach((b) => { b.onclick = () => { selC = +b.dataset.c; if (H.beep) H.beep(720, .03, 'triangle', .02); draw(); }; });
    el.querySelectorAll('[data-i]').forEach((b) => { b.onclick = () => match(+b.dataset.i); });
    el.querySelectorAll('[data-xd]').forEach((b) => { b.onclick = () => ask(+b.dataset.xd); }); }
  function match(j) { if (selC == null) { out.innerHTML = 'Pick the open case first.'; return; } const it = items[j], k = cases[selC];
    if (it.k !== k) { tone(H, false); out.innerHTML = it.k ? 'That one\'s from a different case. Look at what each was missing.' : 'The papers check out on that one. It isn\'t yours.'; if (H.stat) H.stat('pawnMiss'); return; }
    tone(H, true); held = { it, k }; const opts = [['90', 'No more than 90 days, unless a court extends it'], ['30', 'Thirty days, then it goes back on the shelf'], ['any', 'As long as the case is open, however long']].sort(() => Math.random() - .5);
    out.innerHTML = '<b>A match.</b> You put a written hold order on it. How long can the hold last?' + opts.map(([k2, t]) => '<button type="button" data-h="' + k2 + '" style="display:block;width:100%;text-align:left;font:inherit;font-size:.84rem;padding:7px 9px;margin:4px 0;border-radius:9px;border:1px solid #475569;background:#1e293b;color:#f8fafc">' + esc(t) + '</button>').join('');
    out.querySelectorAll('[data-h]').forEach((b) => { b.onclick = () => { const right = b.dataset.h === '90'; try { const f = (H.factList ? H.factList([13]) : []).find((x) => /hold order of no more than 90 days/i.test(x.text)); if (f && H.record) H.record({ id: 'desk:hold', les: 13, fid: f.id, stem: 'How long can a hold order on pawned property last?' }, right); } catch (e) {}
      it.used = 1; close(k, 'pawn', right ? 'Ninety days, and only one hold. The pawnbroker\'s seller log has a name and a thumbprint.' : 'The clerk at the pawn shop corrects you: ninety days at most, unless a court extends it. The seller log has a name.'); selC = null; draw(); }; }); }
  function ask(i) { const k = cases[i], opts = DET.map((d, j) => [d, j]).filter(([, j]) => j !== (k.d | 0) && j !== here).slice(0, 2);
    out.innerHTML = 'Who gets it? ' + opts.map(([d, j]) => '<button type="button" data-det="' + j + '" style="display:inline-block;width:auto;margin:4px 6px 0 0;font:inherit;font-size:.82rem;padding:6px 11px;border-radius:9px;border:1px solid #475569;background:#1e293b;color:#f8fafc">' + esc(d.n + ', ' + d.d) + '</button>').join('');
    out.querySelectorAll('[data-det]').forEach((b) => { b.onclick = () => { const j = +b.dataset.det; k.xd = { det: j, sh: shNow() }; H.saveS(); tone(H, true); if (H.stat) H.stat('xdAsk'); out.innerHTML = 'Sent to <b>' + esc(DET[j].n) + '</b>: the description, the window and what was taken. Their answer comes next shift.'; draw(); }; }); }
  draw(); el.querySelector('[data-x]').onclick = () => { shut(el); (LAST.pend || []).splice(0).forEach((C) => { if (MBX.caseClosed) MBX.caseClosed(C); }); }; LAST.el = el; LAST.cases = cases; LAST.items = items; return el; }

// a case closes from the desk: the ceremony, RP and the case file
function close(k, how, line) { const H = LAST.H; k.done = 1; if (!H) return; H.saveS(); const S = H.S;
  if (H.award) H.award(how === 'pawn' ? 40 : 35, how === 'pawn' ? 'a pawn log match' : 'a cross-district lead'); if (H.stat) H.stat(how === 'pawn' ? 'pawnHit' : 'xdHit');
  if (H.CASE && H.CASE.note) H.CASE.note('Closed: ' + k.t + ' at ' + k.w + '. ' + line);
  const steps = how === 'pawn' ? [['📒', 'The pawn log'], ['🔍', 'The mark that matched'], ['⏳', 'A hold order'], ['🪪', 'The seller\'s name']] : [['📨', 'Your request'], ['🕵', DET[k.xd.det].n], ['🪪', 'A name'], ['🚓', 'The pickup']];
  const C = { t: k.t, w: k.w, steps }; if (how === 'pawn' && LAST.el && LAST.el.isConnected) (LAST.pend = LAST.pend || []).push(C); /* the ceremony waits until you're done at the desk */ else if (MBX.caseClosed) MBX.caseClosed(C); }
export const MBX = {}; export const LAST = {};

// next shift: the detective's answer, said on the radio (mechb.js calls this through PACE.beat)
export function xdReply(H) { LAST.H = H; const S = H.S, k = open(S).find((x) => x.xd && x.xd.sh < shNow() && !x.xd.a); if (!k) return false; k.xd.a = 1; const d = DET[k.xd.det], took = ['laptops', 'power tools', 'purse', 'bike', 'mower and toolbox', 'packages', 'tools'][k.sp.k] || 'case';
  const line = d.say('case at ' + k.w) + 'Same ' + took + ' came through on one of ours. The seller has a name now, and an address on your side. It\'s on your desk.';
  /* the detective's face comes with the voice (mech-k's note): the answer plays as a radio card with their portrait, the
     same face as on the shadow day (mechl.js reads DLOOK too) */
  const p = pc(), id = p.sayAs ? p.sayAs('ml_det' + k.xd.det, { name: d.n, icon: '📻', role: 'Detective, ' + d.d + ' · on the radio', look: DLOOK[k.xd.det] }) : null;
  if (id && p.dlg) p.dlg([['narr', 'Your radio clicks. Another district\'s detective, on the case you sent over.', { ks: { topic: 'radio', bridge: 1 } }], [id, line]]); else if (p.late && p.late.radio) p.late.radio(d.n, line); close(k, 'xd', d.n + ' (' + d.d + ') tied it to a case of theirs and sent the name.'); return true; }

// ---------------------------------------------------------------- 91: the property room
export const CLERK = 'Ms. Ida Bell';
export function items(S) { const sh = shNow(); return (S.evid || []).filter((r) => r.sh === sh && !/Statement|Vehicle/.test(r.k)).slice(-4); }
export function clerk(H, onDone) { LAST.H = H; const S = H.S, C = (S.clerk = S.clerk || { t: 0, n: 0, sh: -1 }), esc = H.esc || ((x) => String(x)), L = items(S); if (!L.length) return;
  const FLAW = [['time', 'Time', 'blank'], ['seal', 'Seal', 'not sealed'], ['init', 'Your initials', 'missing']], bad = Math.random() < .7 ? Math.floor(Math.random() * L.length) : -1, flaw = FLAW[Math.floor(Math.random() * 3)];
  let caught = bad < 0, wrong = 0, logged = 0; C.sh = shNow();
  const el = sheet('<small class="k">PROPERTY ROOM · END OF WATCH</small><h3>' + CLERK + ' checks your tags</h3><p class="dkSay">"Every tag gets a time, a seal and your initials, or it doesn\'t go on my shelf." Log the good ones. Fix any that aren\'t.</p><div class="dkTags"></div><p class="dkSay dkOut"></p>');
  const out = el.querySelector('.dkOut');
  const draw = () => { el.querySelector('.dkTags').innerHTML = L.map((r, i) => r.done ? '<div class="dkTag"><span>Logged</span><b>' + esc(r.k) + ' · ' + esc((r.text || '').slice(0, 46)) + '</b></div>' : '<div class="dkTag"><span>Item</span><b>' + esc(r.k) + ' · ' + esc((r.text || '').slice(0, 60)) + '</b>' +
      FLAW.map(([k, lab]) => '<span>' + lab + '</span><b' + (i === bad && !caught && flaw[0] === k ? ' class="x"' : '') + '>' + (i === bad && !caught && flaw[0] === k ? flaw[2] : k === 'time' ? 'Shift ' + ((r.sh || 0) + 1) + ', ' + new Date(r.t || Date.now()).toTimeString().slice(0, 5) : k === 'seal' ? 'Sealed, signed across' : (S.cs || '1-A').replace(/[^A-Z0-9]/g, '').slice(0, 3)) + '</b>').join('') +
      '<div><button type="button" data-l="' + i + '">Log it</button><button type="button" data-f="' + i + '">Fix the tag</button></div></div>').join('');
    el.querySelectorAll('[data-l]').forEach((b) => { b.onclick = () => { const i = +b.dataset.l; if (i === bad && !caught) { wrong++; tone(H, false); out.innerHTML = '<b>' + CLERK + ':</b> "' + flaw[1] + ': ' + flaw[2] + '. If it\'s not on the tag, a defense lawyer will say it never happened. Fix it."'; return; } L[i].done = 1; logged++; tone(H, true); draw(); check(); }; });
    el.querySelectorAll('[data-f]').forEach((b) => { b.onclick = () => { const i = +b.dataset.f; if (i === bad && !caught) { caught = true; tone(H, true); out.innerHTML = 'You fill in the ' + flaw[1].toLowerCase() + ' before she has to ask.'; } else { out.innerHTML = '<b>' + CLERK + ':</b> "That one\'s fine. Don\'t make work."'; } draw(); }; }); };
  function check() { if (logged < L.length) return; const clean = !wrong; if (clean) C.t = Math.min(5, C.t + 1); C.n++; H.saveS(); if (H.stat) H.stat(clean ? 'clerkClean' : 'clerkFix');
    if (H.award) H.award(clean ? 6 + L.length * 2 : 3, clean ? 'a clean drop at the property room' : 'evidence logged');
    let tip = ''; if (clean && C.t >= 3 && shNow() - (C.tip == null ? -9 : C.tip) >= 3) { const k = open(S)[0]; if (k) { C.tip = shNow(); tip = ' She lowers her voice. "Your ' + k.t.toLowerCase() + ' at ' + k.w + '. Same pry marks came in on a case from last week, and that one has a name. I put the numbers together for the detectives."'; setTimeout(() => close(k, 'clerk', CLERK + ' saw the same pry marks on another case and matched them.'), 600); } }
    out.innerHTML = '<b>' + CLERK + ':</b> "' + (clean ? ['Clean. That\'s how it\'s done.', 'Every tag right. I notice that.', 'You I don\'t have to check twice.'][Math.min(2, C.t - 1)] : 'All in now. Next time, catch it before I do.') + '"' + tip + '<div class="dkAct" style="margin-top:8px"><button type="button" data-x>End of watch</button></div>';
    out.querySelector('[data-x]').onclick = () => { shut(el); if (onDone) onDone(clean); };
    if (H.CASE && H.CASE.note) H.CASE.note('Property room: ' + L.length + ' item' + (L.length > 1 ? 's' : '') + ' logged with ' + CLERK + (clean ? ', every tag right. Chain of custody starts clean.' : '; a tag was fixed at the window.')); }
  draw(); LAST.clerk = { el, bad, flaw }; return el; }

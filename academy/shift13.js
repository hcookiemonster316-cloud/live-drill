// Shift structure and pacing (mechanics 500, polish13). One lazy host, loaded by polish.js right after boot, so the
// start screen can carry the shift length. Nothing here runs per frame: a 2 s tick, the weave's events and one
// MutationObserver on the start screen. Every message goes through pacing.js's beat queue (PACE.beat).
//
//  396 + 412  the shift length on the start screen: short (8 min), full (16) or relaxed (24). Calls come at the same
//             real-time rate, so every length pays the same per minute; the clock and the shift arc stretch to fit.
//  411        halfway through a clean shift the game saves a checkpoint, so a discipline reload costs half a shift,
//             never the whole one. Not after a wrong in that shift (a reload would only replay it).
//  399        after a call clears with nothing pending, a small "Good place to stop" tick under the clock, once a shift,
//             from 15 minutes of play or the last third of a shift.
//  417        the end-of-watch report gets a title from the shift's biggest moment (The Morning of the Raccoon); the
//             career journal keeps it and the Share this shift card uses it.
//  419        after an hour of play, your partner suggests stretching your legs (Settings can turn it off). Take a real
//             break (pause or leave the tab for two minutes) and you come back to a morale lift and a line about it.
//  405        dispatch warns once before the shift's peak; Top off (a chip under the radio) pays 15 RP when the peak
//             call clears.
//  409        after the peak call clears, the board holds for a stretch and your partner names someone on your beat to
//             check on; talking to them in that quiet pays.
//  401 + 413 one condition named at the start of a shift, with what it pays: rain (traffic calls), a cold snap (welfare
//             checks), a weekend crowd (disturbances and thefts), or short-staffed (you cover two beats: calls come faster
//             and each pays 8 RP more; the next roll call thanks you, with a little standing).
//  404        ask for a busy or a quiet shift on the shift's call card (reach.js YOUR CALL): busy brings calls faster and
//             pays 5 RP a call; quiet slows them and pays 5 RP for each regular you stop to talk to.
//  408        night shifts pay a night differential on every call (the payslip's ledger reads it).
//  410        once an academy week the sergeant sets a challenge for a shift (every radio chip answered, three regulars,
//             five calls); meeting it earns a challenge coin, 30 RP and her word at the next roll call.
//  430        the first time you use a mechanic, a chip under the radio offers its How to Play page (one every three
//             minutes at most, never on a call)
//  445        what's new: once a shift, the sergeant names one mechanic added lately, with a chip to read about it
// Loop: the shift (drive, take a call, the city remembers). Reads shiftarc.js, conduct.js, watchlog.js, the weave and
// the regulars; feeds the clock, the checkpoint, the report, morale, RP and the people on your beat.
import { cadType } from './gametext.js';
import { MB } from './mechb.js';
const MOCK = typeof location !== 'undefined' && /[?&]mock\b/.test(location.search);
const pc = () => (typeof window !== 'undefined' ? window.__pc : null);
const rnd = (a) => a[(Math.random() * a.length) | 0];
export const LEN = { short: [2, 'Short', '8 min'], full: [1, 'Full', '16 min'], relaxed: [.67, 'Relaxed', '24 min'] };
let CSS = false;
function css() { if (CSS || typeof document === 'undefined') return; CSS = true; const s = document.createElement('style'); s.textContent =
  '.stLen{display:flex;gap:6px;margin:2px 0 4px}.stLen button{flex:1;padding:8px 6px;border-radius:10px;border:1px solid rgba(255,255,255,.14);background:rgba(15,23,42,.55);color:#cbd5e1;font:600 .82rem/1.2 "Meridian Text",system-ui;text-align:center}' +
  '.stLen button b{display:block;font:700 .9rem "Meridian",system-ui;color:#e6ebf5}.stLen button.on{border-color:#f5b800;background:rgba(245,184,0,.12)}.stLen button.on b{color:#f5b800}' +
  '.s13Tick{position:fixed;z-index:30;left:50%;transform:translate(-50%,-4px);padding:3px 10px 3px 8px;border-radius:999px;background:rgba(6,11,24,.82);border:1px solid rgba(52,211,153,.45);color:#d1fae5;font:600 .72rem/1.3 "Meridian Text",system-ui;letter-spacing:.02em;opacity:0;transition:opacity .35s,transform .35s;pointer-events:none;white-space:nowrap}' +
  '.s13Tick.in{opacity:1;transform:translate(-50%,0)}.s13Tick i{font-style:normal;color:#34d399;margin-right:5px}' +
  '.s13Pace{margin:10px 0 2px}.s13Pace small{display:block;font:700 .62rem "Meridian",system-ui;letter-spacing:.14em;text-transform:uppercase;color:#94a3b8;margin-bottom:4px}.shCond{margin:4px 0 0;font:600 .74rem/1.35 "Meridian Text",system-ui;color:#cbd5e1}' +
  '.rkL{display:flex;flex-direction:column-reverse;gap:3px;margin-top:5px}.rkL i{font:600 .72rem "Meridian Text",system-ui;font-style:normal;color:#94a3b8;padding-left:10px;border-left:2px solid rgba(148,163,184,.35)}.rkL i:first-child{color:#cbd5e1;border-left-color:#34d399}' +
  '.rkL b{display:block;font:700 .8rem "Meridian Text",system-ui;color:#f5b800;padding:2px 8px 2px 10px;border-left:2px solid #f5b800;border-radius:0 6px 6px 0;background:linear-gradient(90deg,rgba(245,184,0,.22) var(--p),rgba(245,184,0,.05) var(--p))}.rkL b small{font-weight:600;color:#e6ebf5;margin-left:4px}' +
  '.shTitle{margin:8px 0 2px;text-align:center}.shTitle small{display:block;font:700 .62rem "Meridian",system-ui;letter-spacing:.16em;color:#94a3b8}.shTitle b{display:block;font:800 1.15rem/1.25 "Meridian",system-ui;color:#f5b800;margin-top:2px}';
  document.head.appendChild(s); }

// ---------- 417: a title from the shift's biggest moment ----------
// the thing at the heart of the moment, found in its words; the first that matches names the shift
const NOUN = [[/raccoon/i, 'the Raccoon'], [/skater|skateboard/i, 'the Skater'], [/space heater|smok|fire/i, 'the Smoke'], [/dog|puppy|stray/i, 'the Stray'], [/cat\b|kitten/i, 'the Cat'],
  [/goat|chicken|horse|cow|alligator|gator|snake/i, 'the Loose Animal'], [/pursuit|fleeing|chase/i, 'the Chase'], [/garage|top deck|rail|bridge/i, 'the High Rail'], [/party|music|noise/i, 'the Loud Party'],
  [/landlord|tenant|evict/i, 'the Landlord'], [/tree|fence|neighbor/i, 'the Neighbors'], [/warrant/i, 'the Warrant'], [/gun|pistol|firearm|shots/i, 'the Gun'], [/alarm/i, 'the Alarm'],
  [/missing|lost|playground|memory loss/i, 'the Search'], [/fender|crash|collision|hit and run/i, 'the Crash'], [/graffiti|paint|mural/i, 'the Spray Paint'], [/shoplift|store security|theft|stolen|burglar/i, 'the Stolen Goods'],
  [/court|judge|testif/i, 'the Testimony'], [/domestic|raised voices/i, 'the Raised Voices'], [/welfare|cold-night|check on/i, 'the Welfare Check'], [/ticket|traffic|red light|speed/i, 'the Traffic Stop'],
  [/storm|rain|flood|water over/i, 'the Rain'], [/festival|parade|game day/i, 'the Crowd'], [/regular|friend/i, 'an Old Friend']];
const WHEN = (h) => (h >= 5 && h < 12 ? 'The Morning of ' : h >= 12 && h < 17 ? 'The Afternoon of ' : h >= 17 && h < 21 ? 'The Evening of ' : 'The Night of ');
export function titleFor(texts, hour) {
  for (const t of texts) for (const [re, n] of NOUN) if (re.test(t || '')) return WHEN(hour) + n;
  return texts.length ? WHEN(hour) + 'the Long Watch' : 'A Quiet ' + (hour >= 5 && hour < 17 ? 'Day' : hour >= 17 && hour < 21 ? 'Evening' : 'Night');
}

export function install(H) {
  const P = pc(); if (!P || install.done) return; install.done = true; css();
  import('./a11y13.js').then((m) => m.install(H)).catch(() => {}); /* accessibility settings (items 451-468) */ import('./shift14.js').then((m) => m.install(H, window.__s13)).catch(() => {}); import('./warm.js').then((m) => m.install(H)).catch(() => {}); /* a turned-around district looks it (satisfaction 88) */ /* the rest of Shift (398, 402, 403, 408, 414, 420) */
  const S = H.S; S.cfg = S.cfg || {}; const X = (S.s13 = S.s13 || {}); if (S.cfg.breakRem == null) S.cfg.breakRem = true;
  const shNo = () => (P.MEM && P.MEM.shiftNo) || 0, stat = (k) => { try { H.stat(k); } catch (e) {} };
  const radio = (w, m) => { try { P.late.radio(w, m); } catch (e) {} };
  const ptn = () => { try { const p = P.VAR.partner(); return p && p.p && p.p.name ? p.p.name : 'Sgt. Castillo'; } catch (e) { return 'Sgt. Castillo'; } };
  const beat = (fn, o) => (P.PACE && P.PACE.beat ? P.PACE.beat(fn, o) : fn());
  // show, don't tell (satisfaction 100): a pay here starts where it was earned (the person, your officer, the tick) and flies to the RP meter
  const fly = (src) => { try { const to = document.getElementById('hRank'); if (!P.flySpark || !to || !src) return; let el = src; if (src.x != null && !src.getBoundingClientRect) { const q = P.scr(src.x, src.y); el = document.createElement('i'); el.style.cssText = 'position:fixed;width:2px;height:2px;pointer-events:none;left:' + Math.round(q[0]) + 'px;top:' + Math.round(q[1] - 28) + 'px'; document.body.appendChild(el); setTimeout(() => el.remove(), 60); } P.flySpark(el, to); } catch (e) {} };
  const regAt = (id) => (P.regs || []).find((x) => x && x.n && x.n.id === id);
  // a small pill under the clock: where the player already looks for time, so a save or a stop reads there
  function tick(text, ms) { const c0 = document.getElementById('hClock'), c = c0 && (c0.closest('.hCard') || c0); if (!c) return; const r = c.getBoundingClientRect(); /* under the whole shift card, never over its district or partner line */ if (!r.height) return; const t = document.createElement('div'); t.className = 's13Tick'; t.innerHTML = '<i>✓</i>' + H.esc(text); t.style.top = Math.round(r.bottom + 6) + 'px'; t.style.left = Math.round(r.left + r.width / 2) + 'px'; document.body.appendChild(t); requestAnimationFrame(() => t.classList.add('in')); try { H.buzz && H.buzz('tap'); } catch (e) {} setTimeout(() => { t.classList.remove('in'); setTimeout(() => t.remove(), 400); }, ms || 3600); return t; }

  // ---------- 396 + 412: the shift length on the start screen ----------
  function lenRow() { const st = document.getElementById('start'); if (!st || st.hidden || st.querySelector('.stLen')) return; const picks = [...st.querySelectorAll('.stS')].find((x) => x.querySelector('[data-s]')); if (!picks) return;
    const cur = LEN[S.cfg.shiftLen] ? S.cfg.shiftLen : 'full'; const lab = document.createElement('label'); lab.className = 'stL'; lab.textContent = 'Shift length';
    const row = document.createElement('div'); row.className = 'stLen'; row.setAttribute('role', 'group'); row.setAttribute('aria-label', 'Shift length');
    row.innerHTML = ['short', 'full', 'relaxed'].map((k) => '<button type="button" data-len="' + k + '" class="' + (k === cur ? 'on' : '') + '" aria-pressed="' + (k === cur) + '"><b>' + LEN[k][1] + '</b>' + LEN[k][2] + '</button>').join('');
    const note = document.createElement('p'); note.className = 'stNote'; note.textContent = 'Calls come at the same pace on every length, so each pays the same per minute.';
    picks.after(lab, row, note); row.onclick = (e) => { const b = e.target.closest('[data-len]'); if (!b) return; S.cfg.shiftLen = b.dataset.len; row.querySelectorAll('button').forEach((x) => { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); }); try { H.tick && H.tick(1); } catch (er) {} H.saveS(); stat('shiftLen'); }; }
  { const st = document.getElementById('start'); if (st) { new MutationObserver(lenRow).observe(st, { childList: true, attributes: true, attributeFilter: ['hidden'] }); lenRow(); } }

  // ---------- the weave: calls, the end of watch, talks ----------
  let hooked = false; function hook() { const w = P.WV && P.WV(); if (!w || !w.on || hooked) return; hooked = true;
    w.on('shift', () => { X.sh = shNo(); X.stop = 0; X.peakW = 0; X.prep = 0; X.lull = null; onShift(); });
    w.on('accept', (c) => { try { if (c && c.s13ph == null && P.S.arc && P.S.arc.slot != null) c.s13ph = phaseAt(P.S.arc.slot - 1); } catch (e) {} }); /* the slot moved on when dispatch sent it */
    w.on('call', (c) => { afterCall(c); payCall(c); });
    w.on('talk', (r) => { onTalk(r); const L = X.lull; if (L && r && r.n && r.n.id === L.id && Date.now() < L.until && !L.paid) { L.paid = 1; H.saveS(); beat(() => { H.award(10, 'Used the quiet: checked on ' + L.name); fly(regAt(L.id) || P.P); stat('lullPaid'); }, { pay: true, any: true }); } });
    w.on('end', () => endTitle()); }
  // the shift arc's phase for a slot (shiftarc.js ARC; the tail never peaks)
  const ARC = ['calm', 'calm', 'rise', 'rise', 'peak', 'cool', 'cool', 'rise', 'cool'];
  const phaseAt = (i) => (i < 0 ? 'calm' : i < ARC.length ? ARC[i] : ['cool', 'rise'][(i - ARC.length) % 2]);

  // ---------- 405: the peak warning, and Top off ----------
  function peakWatch() { const A = P.S.arc; if (!A || X.peakW === shNo() || A.slot !== 4 || P.curCall) return; X.peakW = shNo(); H.saveS();
    beat(() => { radio('Dispatch', rnd([S.cs + ', heads up: the board is about to fill. If you need fuel or a coffee, now is the time.', S.cs + ', it is about to get busy out there. Top off while you can.'])); stat('peakWarn');
      try { P.late.ackChip('Top off', () => { X.prep = shNo(); H.saveS(); radio(S.cs, 'Copy. Topping off now.'); stat('peakPrep'); }); } catch (e) {} }, { key: 's13peak' }); }
  // ---------- 409 + the peak payoff, and 399 ----------
  function afterCall(c) { if (!c) return; const peak = c.s13ph === 'peak';
    if (peak && X.prep === shNo() && !c.overtime) { X.prep = -1; beat(() => { H.award(15, 'Topped off before the rush'); radio(ptn().replace(/^Ofc\. /, ''), 'Good thing we filled up before that one.'); stat('prepPaid'); }, { pay: true, any: true, after: 2 }); }
    if (peak && c.prio === 1 && !X.lull && P.clock < 720 * .8) lull();
    X.stopDue = 1; }
  function lull() { const regs = (P.regs || []).filter((r) => r && r.n && !r.n.cat && r.n.name && P.W && Math.hypot(r.x - P.P.x, r.y - P.P.y) < 40), r = regs.sort((a, b) => Math.hypot(a.x - P.P.x, a.y - P.P.y) - Math.hypot(b.x - P.P.x, b.y - P.P.y))[0];
    try { P.holdCalls(80); } catch (e) {} X.lull = r ? { id: r.n.id, name: r.n.name, until: Date.now() + 150000 } : { id: '', name: '', until: Date.now() + 150000 }; H.saveS(); stat('lull');
    const at = r && r.lot && r.lot.name ? ' at ' + r.lot.name : ''; const who = ptn().replace(/^Ofc\. /, '');
    beat(() => radio(who, r ? 'Board\'s quiet for a bit after that. Good time to check on ' + r.n.name + at + '.' : 'Board\'s quiet for a bit after that. Good time to walk the beat and say hello.'), { after: 6, key: 's13lull' }); }
  // 399: the tick, once a shift, only when nothing is pending: no call, no beat waiting, nothing on screen
  const T0 = Date.now(); function stopWatch() { if (!X.stopDue || X.stop === shNo()) return; const late = P.clock > 720 * .66, long = Date.now() - T0 > 15 * 60000; if (!late && !long) { X.stopDue = 0; return; }
    if (P.curCall || !P.free || document.querySelector('.ackChip')) return; /* the beat queue itself keeps it apart from anything else waiting */ X.stopDue = 0; X.stop = shNo(); H.saveS();
    beat(() => { H.saveS(); tick('Saved · good place to stop', 4200); stat('stopTick'); }, { key: 's13stop' }); }

  // ---------- 411: halfway, a checkpoint ----------
  function halfWatch() { if (X.half === shNo() || P.clock < 360 || P.clock > 700 || P.scene || P.curCall && P.curCall.accepted) return; const k = S.cond || {}; if ((k.pending || []).some((p) => p.sh === shNo())) { X.half = shNo(); return; } /* a wrong this shift: the start of the shift stays the checkpoint */
    X.half = shNo(); S.ckMid = shNo(); try { P.COND.checkpoint(); } catch (e) {} H.saveS(); stat('halfSave'); beat(() => tick('Halfway · checkpoint saved', 3200), { key: 's13half' }); }

  // ---------- 419: the break reminder ----------
  let play = 0, last = Date.now(), away = 0, awayAt = 0;
  function breakWatch() { const now = Date.now(), dt = Math.min(5000, now - last); last = now; const off = document.hidden || P.paused;
    if (off) { if (!awayAt) awayAt = now; return; } if (awayAt) { away = now - awayAt; awayAt = 0; if (X.brkAsk && away >= 120000 && now - X.brkAsk < 20 * 60000) { X.brkAsk = 0; H.saveS(); const who = ptn().replace(/^Ofc\. /, ''); beat(() => { radio(who, rnd(['Better? Me too. Let\'s go.', 'There you are. Legs work again? Good.'])); try { P.S.morale = Math.min(100, (P.S.morale == null ? 70 : P.S.morale) + 4); } catch (e) {} stat('breakTaken'); }, { after: 3, key: 's13back' }); } }
    play += dt; if (!S.cfg.breakRem || play < 60 * 60000 || X.brkSaid && now - X.brkSaid < 60 * 60000) return; if (P.curCall || !P.free) return;
    X.brkSaid = now; X.brkAsk = now; play = 0; H.saveS(); const who = ptn().replace(/^Ofc\. /, ''); beat(() => { radio(who, rnd(['We\'ve been at it an hour. Stretch your legs; the city will keep.', 'An hour in. Get up, walk around, drink some water. I\'ll hold the car.'])); stat('breakAsk'); }, { key: 's13brk' }); }

  // ---------- 417 at end of watch ----------
  function endTitle() { const J = S.journal || [], e = J[J.length - 1]; if (!e) return ''; const M = (S.moments || []).find((m) => m.at === e.at); const texts = [M && M.text, M && M.why].concat((e.lines || []).slice().reverse()).filter(Boolean).map((l) => String(l).replace(/^\d{4} · /, ''));
    const hr = (() => { try { return P.hourNow(); } catch (er) { return 12; } })(); const t = titleFor(texts, hr); e.title = t; S.shTitle = { sh: shNo(), t }; H.saveS(); stat('shTitle');
    setTimeout(() => { const el = document.querySelector('#modal .shTitle'), hd = document.querySelector('#modal .rptHead'); if (el && hd) hd.after(el); }, 0); /* the title goes right under the report's head, where the eye starts */
    return '<div class="shTitle"><small>THIS SHIFT</small><b>' + H.esc(t) + '</b>' + condRow() + '</div>'; }

  // ---------- 401 + 413, 404, 408, 410: what this shift is, and what it pays ----------
  const COND = { rain: ['🌧', 'Wet roads tonight', 'Traffic calls pay 10 RP more.', (c) => /TRAFFIC/.test(c.cad)], cold: ['🧣', 'A cold snap', 'Welfare checks pay 10 RP more.', (c) => /WELFARE/.test(c.cad)],
    crowd: ['🎉', 'A weekend crowd downtown', 'Disturbances and thefts pay 10 RP more.', (c) => /DISTURB|THEFT/.test(c.cad)], short: ['📋', 'Short-staffed: you cover two beats', 'Calls come faster, and each pays 8 RP more.', () => true] };
  function pickCond() { const FX = P.FX || {}, day = ((S.cal && S.cal.day) || 1) % 7, night = S.shift === 'night' || S.shift === 'mid';
    if (night && shNo() > 3 && Math.random() < .22) return 'short'; if (FX.rain || FX.storm) return 'rain'; if (FX.cold) return 'cold'; if ((day === 6 || day === 0) && Math.random() < .5) return 'crowd'; return ''; }
  const sgtName = () => 'Sgt. Castillo';
  // the condition is picked once a shift, as early as roll call asks for it (the Briefing Room's screen, shift14.js)
  function condNow() { if (X.condSh !== shNo()) { X.cond = pickCond(); X.condSh = shNo(); H.saveS(); } return X.cond; }
  function onShift() { condNow(); X.pace = X.paceSh === shNo() ? X.pace : ''; X.talked = {}; const cs = S.cs || 'Cadet';
    if (X.covered && X.covered.sh === shNo() - 1 && !X.covered.thanked) { X.covered.thanked = 1; beat(() => { radio(sgtName(), cs + ', thanks for covering two beats last night. It was noticed.'); try { P.COND.bump(1); } catch (e) {} stat('coverThanks'); }, { after: 8, key: 's13cov' }); }
    if (X.chMet && X.chMet.sh === shNo() - 1 && !X.chMet.said) { X.chMet.said = 1; beat(() => radio(sgtName(), 'Before you go out: ' + cs + ' met this week\'s challenge. That coin is earned.'), { after: 10, key: 's13chsaid' }); }
    const wk = Math.floor((((S.cal && S.cal.day) || 1) - 1) / 7); if (X.chWk !== wk && shNo() > 2) { X.chWk = wk; const k = rnd(['acks', 'people', 'calls']); X.ch = { k, sh: shNo(), a0: S.acks || 0, c0: S.calls || 0, n: 0, done: 0 }; beat(() => { radio(sgtName(), CH[k][0]); stat('chSet'); }, { after: 45, key: 's13ch' }); }
    if (!MOCK) newsBeat();
    if (X.cond && X.condSaid !== shNo()) { const C = COND[X.cond]; beat(() => { radio(sgtName(), C[1] + '. ' + C[2]); stat('cond_' + X.cond); }, { after: 4, key: 's13cond' }); } /* said on the air only when roll call didn't put it on the screen */
    H.saveS(); }
  const CH = { acks: ['This week\'s challenge, for this shift: answer every radio chip that comes your way. Four or more, none missed.', 'radio chips answered', 4],
    people: ['This week\'s challenge, for this shift: stop and talk to three of the regulars on your beat.', 'regulars talked to', 3], calls: ['This week\'s challenge, for this shift: clear five calls.', 'calls cleared', 5] };
  const chHave = () => { const c = X.ch; if (!c || c.sh !== shNo()) return 0; return c.k === 'acks' ? (S.acks || 0) - c.a0 : c.k === 'calls' ? (S.calls || 0) - c.c0 : c.n; };
  function chCheck() { const c = X.ch; if (!c || c.sh !== shNo() || c.done) return; if (chHave() < CH[c.k][2]) return; c.done = 1; X.coins = (X.coins || 0) + 1; X.chMet = { sh: shNo() }; H.saveS(); stat('chMet');
    beat(() => { H.award(30, 'The sergeant\'s challenge: a coin'); fly(tick('Challenge met · coin earned', 3600)); }, { pay: true, any: true }); }
  // the pace you asked for, and the condition, move dispatch's clock (nightrun.js's pace is the one knob it reads)
  try { const NR = P.NR, p0 = NR.pace.bind(NR); NR.pace = () => p0() * (X.cond === 'short' && X.condSh === shNo() ? 1.35 : 1) * (X.paceSh === shNo() ? (X.pace === 'busy' ? 1.3 : X.pace === 'quiet' ? .7 : 1) : 1); } catch (e) {}
  function payCall(c) { if (!c || !c.title) return; let cad = ''; try { cad = cadType(c.title) || ''; } catch (e) {} if (!cad) cad = c.title.toUpperCase(); const o = { cad: cad + ' ' + c.title.toUpperCase() };
    const pays = []; if (X.cond && X.condSh === shNo() && COND[X.cond][3](o)) pays.push([X.cond === 'short' ? 8 : 10, X.cond === 'short' ? 'Short-staffed: covering two beats' : 'Today\'s conditions: ' + COND[X.cond][1].toLowerCase()]);
    if (X.cond === 'short' && X.condSh === shNo()) X.covered = { sh: shNo() };
    if (X.paceSh === shNo() && X.pace === 'busy') pays.push([5, 'Asked for a busy one']); if (S.shift === 'night') pays.push([5, 'Night differential']);
    pays.forEach((p, i) => beat(() => { H.award(p[0], p[1]); fly(P.P); stat('s13pay'); }, { pay: true, any: true, after: 2 + i })); chCheck(); }
  function onTalk(r) { if (!r || !r.n || r.n.cat) return; const id = r.n.id; X.talked = X.talked || {}; if (X.talked[id] === shNo()) return; X.talked[id] = shNo();
    if (X.ch && X.ch.k === 'people' && X.ch.sh === shNo()) { X.ch.n++; chCheck(); }
    if (X.paceSh === shNo() && X.pace === 'quiet') beat(() => { H.award(5, 'Asked for a quiet one: time for ' + r.n.name); fly(r); stat('quietPay'); }, { pay: true, any: true }); H.saveS(); }
  // 404: the ask, on the shift's call card (reach.js YOUR CALL); also reachable from tests
  function setPace(k) { X.pace = k; X.paceSh = shNo(); H.saveS(); stat('pace_' + k); if (k) beat(() => radio('Dispatch', k === 'busy' ? 'Copy, ' + S.cs + '. You asked for it: I\'ll keep them coming.' : 'Copy, ' + S.cs + '. I\'ll send the others first when I can.'), { after: 3, key: 's13pace' }); }
  function paceRow() { const m = document.getElementById('modal'); if (!m || m.hidden || m.querySelector('.s13Pace') || !/What's this shift for\?/.test(m.textContent)) return; const q = m.querySelector('.qAct'); if (!q) return; const d = document.createElement('div'); d.className = 's13Pace';
    d.innerHTML = '<small>How busy do you want it?</small><div class="stLen">' + [['', 'Usual', 'as it comes'], ['busy', 'Busy', '+5 RP a call'], ['quiet', 'Quiet', '+5 RP a regular']].map(([k, b, t]) => '<button type="button" data-pace="' + k + '" class="' + ((X.paceSh === shNo() ? X.pace : '') === k ? 'on' : '') + '"><b>' + b + '</b>' + t + '</button>').join('') + '</div>';
    q.before(d); d.onclick = (e) => { const b = e.target.closest('[data-pace]'); if (!b) return; d.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b)); setPace(b.dataset.pace); try { H.tick && H.tick(2); } catch (er) {} }; }
  { const m = document.getElementById('modal'); if (m) new MutationObserver(paceRow).observe(m, { childList: true, attributes: true, attributeFilter: ['hidden'] }); }
  function condRow() { const out = []; if (X.cond && X.condSh === shNo()) out.push(COND[X.cond][0] + ' ' + COND[X.cond][1]); const c = X.ch; if (c && c.sh === shNo()) out.push((c.done ? '🪙 Challenge met: ' : '📋 Challenge: ') + Math.min(chHave(), CH[c.k][2]) + ' of ' + CH[c.k][2] + ' ' + CH[c.k][1]); return out.length ? '<p class="shCond">' + out.map(H.esc).join(' · ') + '</p>' : ''; }

  // ---------- 430: the first time you use something, its page is a tap away ----------
  const htOpen = (k) => { try { P.late.HOWTO.open(null, k); stat('jitOpen'); } catch (e) {} };
  let jitLast = 0, jitBase = null; function jitWatch() { const U = MB.htUSE; if (!U || !MB.htName) return; const st = S.stat || {}; if (!jitBase) { jitBase = {}; for (const k in U) jitBase[k] = U[k] === '#calls' ? 1 : st[U[k]] || 0; return; }
    if (Date.now() - jitLast < 180000 || P.curCall || !P.free || document.querySelector('.ackChip')) return; X.jit = X.jit || {};
    for (const k in U) { if (U[k] === '#calls' || X.jit[k]) continue; const n = st[U[k]] || 0; if (n >= 1 && jitBase[k] === 0) { X.jit[k] = 1; jitBase[k] = n; jitLast = Date.now(); H.saveS(); const nm = MB.htName(k); if (!nm) return; try { P.late.ackChip('New to you: ' + nm, () => htOpen(k)); stat('jit'); } catch (e) {} return; } } }
  // ---------- 445: what's new, at the start of a shift ----------
  const NEWS = ['shiftlen', 'cond', 'pace', 'sgtch', 'weakpick', 'peakwarn', 'halfsave', 'openreq', 'tac', 'mdt', 'chan'];
  function newsBeat(after) { if ((((S.stat || {}).shifts) || 0) < 3) return; X.news = X.news || {}; const k = NEWS.find((x) => !X.news[x] && !(MB.htUSE && MB.htUSE[x] && ((S.stat || {})[MB.htUSE[x]] || 0) > 0)); if (!k) return;
    beat(() => { const nm = MB.htName ? MB.htName(k) : ''; if (!nm) return; X.news[k] = shNo(); H.saveS(); radio(sgtName(), 'Something new on the board: ' + nm + '. It\'s in How to Play if you want the short version.'); try { P.late.ackChip('Read: ' + nm, () => htOpen(k)); } catch (e) {} stat('newsSaid'); }, { after: after != null ? after : 90, key: 's13news' }); }
  setInterval(() => { try { hook(); peakWatch(); stopWatch(); halfWatch(); breakWatch(); chCheck(); if (!MOCK) jitWatch(); } catch (e) {} }, 2000); /* on ?mock (tests) the How to Play chips come only when asked for, as game.js firstLook does */
  const api = { condNow, COND, shNo, beat, radio, ptn, tick, titleFor, lenRow, X, endTitle, onShift, jitWatch, newsBeat, setPace, payCall, onTalk, chCheck, condRow, playFor: (ms) => { play = ms; }, ready: () => hooked }; if (typeof window !== 'undefined') window.__s13 = api; /* tests reach the installed copy here */
  return api;
}

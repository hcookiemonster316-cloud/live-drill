// Shift structure, the rest (mechanics 500, polish14). Loaded by shift13.js once it is installed. Nothing per frame: a
// 2 s tick, the weave's events, and observers on the start screen and the modal. Every message goes through pacing.js's
// beat queue (PACE.beat); every offer is one chip under the radio (ackChip's queue keeps them one at a time).
//
//  398  plan your week: the evening card (offtime.js) carries the academy week's plan, seven evenings (friends, study,
//       rest), filled with a sensible mix so one look is enough. Keep five of seven and the sergeant pays 40 RP and a
//       morale lift at the week's end. From the third shift on.
//  402  the end-of-watch checklist on the shift report: evidence logged, reports written, gear checked, promises noted.
//       Rows already done tick in one by one; four clean rows pay a tidy-shift bonus. An open row can be closed with one
//       tap (no bonus), and one left open is mentioned at the next roll call. From the second shift on.
//  403  parked work: parked with nothing on for a while, a chip offers a small task: write up a call (closes the
//       checklist's reports row), run the MDT (a lead), or review a fact (one question). At most once every five minutes.
//  408  night shifts: the night differential (shift13.js), a quieter radio (epic.js) and rare finds more often
//       (rarefinds.js); the start screen says so under the night pick.
//  414  highlights: the end of watch shows the shift's three best moments as short clips, each a frame grabbed from
//       the street when it happened, slowly panned, with the time and what you did. The best one goes on the share card.
//  420  locker prep: before the shift, on the start screen, pick one: stretch (quicker in a foot chase), a study card
//       (one review question once you're out), or a word with a classmate (district trust). From the second shift on.
//  + 401/413 in the Briefing Room: today's condition goes on roll call's projector screen (mechb.js MB.rcScr).
// Loop: the shift (drive, take a call, the city remembers, your career grows). Reads the weave, the evening, the
// premium report, the case file, the ledger and the start screen; feeds RP, morale, trust, the case file, the review
// queue, the foot chase and the share card.
import { MB } from './mechb.js';
import { rcSlot } from './rollscreen.js';
const MOCK = typeof location !== 'undefined' && /[?&]mock\b/.test(location.search);
const pc = () => (typeof window !== 'undefined' ? window.__pc : null);
const rnd = (a) => a[(Math.random() * a.length) | 0];
// the evening kinds the plan speaks in, and what each offtime.js option counts as
export const KIND = { friends: ['👥', 'Friends'], study: ['📚', 'Study'], rest: ['🛏️', 'Rest'] };
export const KOF = { partner: 'friends', regular: 'friends', pal: 'friends', cwc: 'friends', read: 'friends', study: 'study', course: 'study', scan: 'study', rest: 'rest' };
const ORDER = ['friends', 'study', 'rest'], MIX = ['study', 'friends', 'rest', 'study', 'friends', 'friends', 'rest'];
const COND_SAY = { rain: 'Drive like it\'s ice out there. It pays.', cold: 'Knock on the doors nobody else will.', crowd: 'Walk downtown. Be seen.', short: 'Two beats, one of you. I know. Thank you.' };
let CSS = false;
function css() { if (CSS || typeof document === 'undefined') return; CSS = true; const s = document.createElement('style'); s.textContent =
  '.s14Wk{margin:2px 0 10px}.s14Wk small{display:block;font:700 .62rem "Meridian",system-ui;letter-spacing:.14em;text-transform:uppercase;color:#94a3b8;margin-bottom:4px}.s14Wk small i{font-style:normal;color:#f5b800;letter-spacing:.04em;text-transform:none;margin-left:6px}' +
  '.s14Days{display:flex;gap:4px}.s14Days button{flex:1;min-width:0;padding:5px 0 4px;border-radius:8px;border:1px solid rgba(255,255,255,.12);background:rgba(15,23,42,.55);color:#cbd5e1;font:600 .66rem/1.15 "Meridian Text",system-ui;text-align:center}' +
  '.s14Days button b{display:block;font-size:1rem;line-height:1.2}.s14Days button.now{border-color:#f5b800;background:rgba(245,184,0,.12)}.s14Days button.past{opacity:.55}.s14Days button.kept{border-color:rgba(52,211,153,.6)}.s14Days button:disabled{cursor:default}' +
  '.otPick .s14Pl{display:inline-block;margin-left:6px;padding:0 6px;border-radius:999px;background:rgba(245,184,0,.16);color:#f5b800;font:700 .62rem/1.5 "Meridian",system-ui;letter-spacing:.06em;vertical-align:middle}' +
  '.s14Chk{margin:10px 0 4px;padding:8px 10px;border-radius:10px;background:rgba(15,23,42,.5);border:1px solid rgba(255,255,255,.08)}.s14Chk>small{display:block;font:700 .62rem "Meridian",system-ui;letter-spacing:.14em;color:#94a3b8;margin-bottom:4px}' +
  '.s14Chk li{list-style:none;display:flex;align-items:center;gap:8px;padding:3px 0;font:600 .78rem/1.3 "Meridian Text",system-ui;color:#cbd5e1;opacity:.35;transition:opacity .3s}.s14Chk li.in{opacity:1}.s14Chk ul{margin:0;padding:0}' +
  '.s14Chk li i{flex:0 0 18px;height:18px;border-radius:5px;border:1.5px solid #64748b;font-style:normal;text-align:center;line-height:16px;color:#0b1220;font-size:.8rem}.s14Chk li.ok i{background:#34d399;border-color:#34d399}.s14Chk li.ok.in i{animation:s14tk .35s ease-out}' +
  '.s14Chk li span{flex:1}.s14Chk li button{padding:3px 9px;border-radius:999px;border:1px solid rgba(245,184,0,.5);background:rgba(245,184,0,.1);color:#f5b800;font:700 .7rem "Meridian Text",system-ui}.s14Chk p{margin:4px 0 0;font:700 .74rem "Meridian Text",system-ui;color:#34d399}' +
  '@keyframes s14tk{0%{transform:scale(.4)}70%{transform:scale(1.25)}100%{transform:scale(1)}}' +
  '.s14Hl{margin:10px 0 4px}.s14Hl>small{display:block;font:700 .62rem "Meridian",system-ui;letter-spacing:.14em;color:#94a3b8;margin-bottom:5px}.s14Clips{display:flex;gap:8px;overflow-x:auto;scroll-snap-type:x mandatory;padding-bottom:2px}' +
  '.s14Clip{flex:0 0 calc(33.3% - 6px);min-width:150px;scroll-snap-align:start;margin:0;border-radius:10px;overflow:hidden;background:#0b1220;border:1px solid rgba(255,255,255,.1)}.s14Clip:first-child{border-color:rgba(245,184,0,.55)}' +
  '.s14Clip div{position:relative;aspect-ratio:16/9;overflow:hidden}.s14Clip img{width:100%;height:100%;object-fit:cover;display:block;animation:s14kb 7s ease-in-out infinite alternate;transform-origin:50% 60%}.s14Clip div b{position:absolute;left:6px;top:5px;padding:1px 6px;border-radius:6px;background:rgba(6,11,24,.8);color:#f5b800;font:700 .62rem "Meridian",system-ui;letter-spacing:.08em}' +
  '.s14Clip figcaption{padding:5px 7px 6px;font:600 .7rem/1.3 "Meridian Text",system-ui;color:#cbd5e1}@keyframes s14kb{from{transform:scale(1.02) translate(0,0)}to{transform:scale(1.16) translate(-4%,-3%)}}body.noMotion .s14Clip img,.a13rf .s14Clip img{animation:none}' +
  '.s14Lk{margin:2px 0 4px}.s14Lk button small{display:block;font:600 .66rem/1.2 "Meridian Text",system-ui;color:#94a3b8;margin-top:1px}.s14Park{display:flex;flex-direction:column;gap:6px;margin-top:8px}.s14Park button{text-align:left;padding:9px 12px}.s14Park button small{display:block;color:#94a3b8;font-weight:600}' +
  '.stNight,.stDM{margin:2px 0 0;font:600 .72rem/1.3 "Meridian Text",system-ui;color:#a5b4fc}.stDM{color:#fcd34d}';
  document.head.appendChild(s); }

export function install(H, S13) {
  const P = pc(); if (!P || install.done) return; install.done = true; css();
  import('./onb14.js').then((m) => m.install(H)).catch(() => {}); import('./a11y14.js').then((m) => m.install(H)).catch(() => {}); /* the rest of Onboarding and Accessibility */
  const S = H.S, X = (S.s14 = S.s14 || {}), shNo = () => (P.MEM && P.MEM.shiftNo) || 0, stat = (k) => { try { H.stat(k); } catch (e) {} };
  const beat = (fn, o) => (P.PACE && P.PACE.beat ? P.PACE.beat(fn, o) : fn()), radio = (w, m) => { try { P.late.radio(w, m); } catch (e) {} }, chip = (l, go) => { try { P.late.ackChip(l, go); } catch (e) {} };
  const shifts = () => ((S.stat || {}).shifts) || 0, esc = H.esc, sgt = 'Sgt. Castillo';
  const ptn = () => { try { const p = P.VAR.partner(); return p && p.p && p.p.name ? p.p.name.replace(/^Ofc\. /, '') : ''; } catch (e) { return ''; } };
  const tick = (t, ms) => { try { S13.tick(t, ms); } catch (e) {} };
  let HLIMG = ''; let SH = { n: shNo(), calls: [], hl: [], parkT: 0, parkLast: 0 }; // this shift, in memory: the calls cleared, the highlight frames

  // ---------- 401/413 in the Briefing Room: the condition on the projector ----------
  rcSlot(MB, 3, 'cond', (free) => { if (!free) return null; /* a letter or a truth has the screen (or it's the roll call card): shift13.js onShift says the condition on the air */ try { const k = S13.condNow(); if (k && S13.COND[k] && S13.X.condSaid !== shNo()) { S13.X.condSaid = shNo(); H.saveS(); stat('condBrief'); const C = S13.COND[k]; return ['Today\'s conditions', C[1] + '. ' + C[2], COND_SAY[k] || 'Play to it.']; } } catch (e) {} return null; });

  // ---------- 408: night says what it brings, under the night pick on the start screen ----------
  // (the quieter radio is epic.js's chatter clock, the rare finds rarefinds.js's window; both read S.shift)
  function nightNote() { const st = document.getElementById('start'); if (!st || st.hidden) return; const nb = st.querySelector('[data-s="night"]'); if (!nb) return; let n = st.querySelector('.stNight'); const on = nb.classList.contains('on');
    { const NT = { day: '☀ Days: people are out. The first two regulars you stop for each lift the block\'s trust.', mid: '🌤 Mids: two squads overlap. +5 RP on every priority 1 or 2 call, and the day unit passes you a name to check on.' } /* paid by career19.js */, k = ['day', 'mid'].find((x) => { const b = st.querySelector('[data-s="' + x + '"]'); return b && b.classList.contains('on'); }); let d = st.querySelector('.stDayMid'); /* days and mids say what they bring too (career19.js) */
      if (!k || !NT[k]) { if (d) d.remove(); } else if (!d || d.dataset.k !== k) { if (d) d.remove(); d = document.createElement('p'); d.className = 'stDM stDayMid'; d.dataset.k = k; d.textContent = NT[k]; const row = nb.parentElement; if (row) row.after(d); } }
    if (!on) { if (n) n.remove(); return; } if (n) return; n = document.createElement('p'); n.className = 'stNight'; n.textContent = '🌙 Nights: +5 RP a call, a quieter radio, and rare finds turn up more often.'; const row = nb.parentElement; if (row) row.after(n); }

  // ---------- 420: locker prep on the start screen ----------
  const LK = { stretch: ['👟', 'Stretch', 'quicker on foot'], card: ['🗂', 'Study card', 'one review'], mate: ['🤝', 'Classmate', 'district trust'] };
  function lockerRow() { const st = document.getElementById('start'); if (!st || st.hidden || st.querySelector('.s14Lk') || shifts() < 1) return; const after = st.querySelector('.stLen'); if (!after) return; const note = after.nextElementSibling && after.nextElementSibling.classList.contains('stNote') ? after.nextElementSibling : after;
    const lab = document.createElement('label'); lab.className = 'stL'; lab.textContent = 'At your locker'; const row = document.createElement('div'); row.className = 'stLen s14Lk'; row.setAttribute('role', 'group'); row.setAttribute('aria-label', 'Locker prep');
    row.innerHTML = Object.keys(LK).map((k) => '<button type="button" data-lk="' + k + '" aria-pressed="' + (X.lkPick === k) + '" class="' + (X.lkPick === k ? 'on' : '') + '"><b>' + LK[k][0] + ' ' + LK[k][1] + '</b><small>' + LK[k][2] + '</small></button>').join('');
    note.after(lab, row); row.onclick = (e) => { const b = e.target.closest('[data-lk]'); if (!b) return; const k = X.lkPick === b.dataset.lk ? '' : b.dataset.lk; X.lkPick = k; row.querySelectorAll('button').forEach((x) => { const on = x.dataset.lk === k; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); }); try { H.tick && H.tick(1); } catch (er) {} H.saveS(); }; }
  MB.fcBoost = () => (X.lk && X.lk.k === 'stretch' && X.lk.sh === shNo() ? 8 : 0); /* footchase.js adds it to your running pace */
  function lockerApply() { const k = X.lkPick; X.lkPick = ''; if (!k) return; X.lk = { k, sh: shNo() }; H.saveS(); stat('lockerPrep'); stat('locker_' + k);
    if (k === 'stretch') beat(() => { tick('Stretched · quicker on foot this shift', 3200); try { P.S.morale = Math.min(100, (P.S.morale == null ? 70 : P.S.morale) + 2); } catch (e) {} }, { after: 3, key: 's14lk' });
    if (k === 'mate') { const who = rnd(['Navarro', 'Pike']); beat(() => { const d = P.W ? P.W.did : 0; S.trust = S.trust || {}; S.trust[d] = Math.min(100, (S.trust[d] == null ? 50 : S.trust[d]) + 2); H.saveS(); radio(who, rnd(['Worked your beat yesterday. Folks asked after you. Don\'t let them down.', 'Told the corner store you\'d be by. They were glad to hear it.'])); tick('A word at the lockers · district trust +2', 3200); }, { after: 12, key: 's14lk' }); }
    if (k === 'card') X.cardDue = shNo(); }
  function cardWatch() { if (X.cardDue !== shNo() || P.curCall || !P.free || document.querySelector('.ackChip') || P.clock < 20) return; X.cardDue = -1; H.saveS();
    chip('Study card', () => { const f = fact(); if (!f) return; P.dialogue([['q', f, 'navarro']], () => { stat('lockerCard'); }); }); }
  const fact = () => { try { return P.L.pickFacts(S, [P.L.weakest(S, P.W.did)], 1)[0]; } catch (e) { return null; } };
  { const st = document.getElementById('start'); if (st) { new MutationObserver(() => { lockerRow(); nightNote(); }).observe(st, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'class'] }); lockerRow(); nightNote(); } }

  // ---------- 398: plan your week, on the evening card ----------
  const day = () => (S.cal && S.cal.day) || 1, wkOf = (d) => Math.floor((d - 1) / 7);
  function plan() { const wk = wkOf(day()); let W = X.wk; if (!W || W.wk !== wk) { if (W && W.wk < wk && !W.paid) settle(W); W = X.wk = { wk, p: MIX.slice(), got: {}, paid: 0 }; H.saveS(); } return W; }
  function settle(W) { const n = Object.keys(W.got).length, kept = Object.keys(W.got).filter((i) => W.got[i] === W.p[i]).length; W.paid = 1; H.saveS(); if (n < 3) return; stat('weekDone');
    if (kept >= Math.min(5, n)) { X.wkKept = (X.wkKept || 0) + 1; H.saveS(); beat(() => { H.award(40, 'Kept the week you planned (' + kept + ' of ' + n + ')'); try { P.S.morale = Math.min(100, (P.S.morale == null ? 70 : P.S.morale) + 5); } catch (e) {} radio(sgt, 'You planned your week and you kept it. ' + kept + ' of ' + n + '. That\'s how careers get built.'); stat('weekKept'); }, { pay: true, any: true, after: 6 }); }
    else beat(() => radio(sgt, 'Your week went its own way: ' + kept + ' of ' + n + ' evenings as planned. Plan the next one like you mean it.'), { after: 8, key: 's14wk' }); }
  function weekRow() { const m = document.getElementById('modal'); if (!m || m.hidden || m.querySelector('.s14Wk') || !/OFF THE CLOCK/.test(m.textContent) || shifts() < 2) return; const list = m.querySelector('.otList'); if (!list) return; if (/Class tonight/.test(list.textContent)) return;
    const W = plan(), now = (day() - 1) % 7, d = document.createElement('div'); d.className = 's14Wk';
    const draw = () => { d.innerHTML = '<small>This week\'s evenings<i>keep 5 of 7: 40 RP</i></small><div class="s14Days">' + W.p.map((k, i) => { const past = i < now || W.got[i] != null, cls = (i === now && W.got[i] == null ? 'now' : past ? 'past' : '') + (W.got[i] != null && W.got[i] === k ? ' kept' : ''); return '<button type="button" data-d="' + i + '" class="' + cls + '"' + (past ? ' disabled' : '') + ' aria-label="Day ' + (W.wk * 7 + i + 1) + ': ' + KIND[k][1] + '"><b>' + KIND[k][0] + '</b>' + (i === now ? 'Tonight' : 'Day ' + (W.wk * 7 + i + 1)) + '</button>'; }).join('') + '</div>';
      list.querySelectorAll('.s14Pl').forEach((x) => x.remove()); const want = W.p[now], b = [...list.querySelectorAll('.otPick')].find((x) => { const o = optAt(+x.dataset.i); return o && KOF[o.k] === want; }); if (b) { const t = b.querySelector('.otT b'); if (t) t.insertAdjacentHTML('beforeend', '<span class="s14Pl">PLANNED</span>'); } };
    d.onclick = (e) => { const b = e.target.closest('[data-d]'); if (!b || b.disabled) return; const i = +b.dataset.d; W.p[i] = ORDER[(ORDER.indexOf(W.p[i]) + 1) % 3]; H.saveS(); stat('weekPlan'); draw(); try { H.tick && H.tick(1); } catch (er) {} };
    list.before(d); draw(); }
  let OPTS = null; const optAt = (i) => { try { if (!OPTS) OPTS = P.OT.options(); return OPTS[i]; } catch (e) { return null; } };
  { const m = document.getElementById('modal'); if (m) new MutationObserver(() => { OPTS = null; weekRow(); }).observe(m, { childList: true, attributes: true, attributeFilter: ['hidden'] }); }
  document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('.otPick'); if (!b || !X.wk) return; const n0 = (S.offLog || []).length; setTimeout(() => { const L = S.offLog || []; if (L.length <= n0) return; const W = plan(), i = (day() - 1) % 7, k = KOF[L[L.length - 1].k]; if (!k || W.got[i] != null) return; W.got[i] = k; H.saveS(); if (k === W.p[i]) stat('weekKeep'); if (i === 6) settle(W); }, 0); }, true);

  // ---------- 403: parked work ----------
  function parkWatch() { const p = P.P; if (!p || !p.inCar || P.curCall || !P.free || P.scene || P.inside || shifts() < 1) { SH.parkT = 0; return; } const still = !(p.path && p.path.length) && (p.vel || 0) < .2; if (!still) { SH.parkT = 0; return; }
    SH.parkT += 2; if (SH.parkT < 24 || Date.now() - SH.parkLast < 300000 || document.querySelector('.ackChip')) return; SH.parkLast = Date.now(); SH.parkT = 0; stat('parkOffer'); chip('Parked: a small task', parkMenu); }
  function parkMenu() { const owed = owedReports(), last = SH.calls.filter((c) => !c.rep && !c.parked).slice(-1)[0];
    P.openModal('<div class="sceneHead"><b>PARKED</b><h2>Quiet minute</h2><p>Use it for one thing.</p></div><div class="s14Park">' + (last ? '<button type="button" data-pk="rep">📝 Write up ' + esc(last.t) + '<small>' + owed + ' short report' + (owed === 1 ? '' : 's') + ' owed this shift</small></button>' : '') +
      '<button type="button" data-pk="mdt">💻 Run the MDT for warrants<small>A lead on your beat</small></button><button type="button" data-pk="fact">🗂 Review a fact<small>One question from your weakest lesson</small></button><button type="button" class="ghost" data-pk="no">Just sit</button></div>');
    const box = document.querySelector('#modal .s14Park'); if (!box) return; box.onclick = (e) => { const b = e.target.closest('[data-pk]'); if (!b) return; const k = b.dataset.pk; P.closeModal(); stat('park_' + k);
      if (k === 'rep' && last) { last.parked = 1; X.parkRep = (X.parkRep || 0) + 1; H.saveS(); try { P.CASE.note('Report written while parked: ' + last.t + (last.where ? ' at ' + last.where : '') + '.'); } catch (er) {} tick('Report filed · ' + last.t, 3000); beat(() => H.award(5, 'Report written while parked'), { pay: true, any: true }); stat('parkWork'); }
      if (k === 'mdt') { try { P.RUM.hear(true); } catch (er) {} beat(() => H.award(5, 'Ran the MDT while parked'), { pay: true, any: true, after: 3 }); stat('parkWork'); }
      if (k === 'fact') { const f = fact(); if (f) { let who = 'navarro'; try { const pt = P.VAR.partner(); if (pt && pt.id) who = pt.id; } catch (er) {} P.dialogue([['q', f, who]], () => stat('parkWork')); } } }; }

  // ---------- the calls this shift (402's reports row, 414's moments) ----------
  try { const R = P.PREM, r0 = R.report.bind(R); R.report = (c, done) => { if (c) c.s14rep = 1; return r0(c, done); }; } catch (e) {}
  const owedReports = () => SH.calls.filter((c) => !c.rep && !c.parked).length;
  // 414: a frame of the street at the moment, kept small (320x180), centred on the moment and only for this shift's best six
  // the frame centres on where the moment happened: the call's spot if it's on screen, else the officer (or the car)
  function focus(cv, at) { const P = pc(), r = cv.getBoundingClientRect(); if (!P || !P.scr || !r.width) return null; const k = cv.width / r.width;
    const pts = []; if (at && isFinite(at.x) && isFinite(at.y)) pts.push(at); const me = P.P && P.P.inCar && P.pcar ? P.pcar : P.P; if (me) pts.push(me);
    for (const q of pts) { try { const [sx, sy] = P.scr(q.x, q.y), x = (sx - r.left) * k, y = (sy - r.top) * k; if (x > 0 && y > 0 && x < cv.width && y < cv.height) return [x, y]; } catch (e) {} } return null; }
  function grab(w, t, kind, at) { if (MOCK && !X.grabOn) return; const cv = document.getElementById('view'); if (!cv || !cv.width) return; const L = SH.hl; if (L.length >= 6 && w <= Math.min(...L.map((x) => x.w))) return;
    try { const c = document.createElement('canvas'); c.width = 320; c.height = 180; const s = c.width / c.height, f = focus(cv, at); if (!f) return; /* the moment isn't on screen: no frame beats a frame of somewhere else */ const z = .4, sw = Math.min(cv.width * z, cv.height * z * s), sh = sw / s;
      const fx = f[0], fy = f[1] - sh * .08, x0 = Math.max(0, Math.min(cv.width - sw, fx - sw / 2)), y0 = Math.max(0, Math.min(cv.height - sh, fy - sh / 2));
      const draw = () => c.getContext('2d').drawImage(cv, x0, y0, sw, sh, 0, 0, 320, 180); const Pc = pc(); if (Pc && Pc.clean) Pc.clean(draw); else draw(); /* a clean frame: no tags, pins or bubbles, only the moment */
      const hr = (() => { try { return P.hourNow(); } catch (e) { return 12; } })(), hh = String(Math.floor(hr) % 24).padStart(2, '0') + String(Math.floor((hr % 1) * 60)).padStart(2, '0');
      L.push({ w, t, kind, hh, c, at: Date.now() }); if (L.length > 6) { L.sort((a, b) => b.w - a.w || a.at - b.at); L.length = 6; } stat('hlGrab'); } catch (e) {} }
  function onCall(c) { if (!c || !c.title) return; const e = { t: c.title.replace(/\.$/, ''), where: c.where || '', rep: !!c.s14rep, c }; SH.calls.push(e);
    const w = 3 + (c.prio === 1 ? 3 : c.prio === 2 ? 1 : 0) + (c.allRight || c.readRight ? 2 : 0) - (c.overtime ? 1 : 0); grab(w, e.t + (e.where ? ' on ' + e.where : ''), 'call', c); }
  function onTalk(r) { if (!r || !r.n || r.n.cat || !r.n.name || (S.npc || {})[r.n.id] < 1) return; if (SH.hl.some((x) => x.kind === 'talk' && x.who === r.n.id)) return; grab(4 + Math.min(3, (S.npc || {})[r.n.id] || 0) * .5, 'Stopped to talk with ' + r.n.name, 'talk', r.n); const L = SH.hl[SH.hl.length - 1]; if (L && L.kind === 'talk') L.who = r.n.id; }

  // ---------- 402 + 414 at end of watch ----------
  function rows() { const sh = shNo(), ev = (S.evid || []).filter((r) => r.sh === sh).length, pr = (S.ledger || []).filter((p) => p.sh === sh), owed = owedReports(), held = !!(S.cond && S.cond.held);
    return [['ev', ev ? (X.evLog === sh ? ev + ' piece' + (ev === 1 ? '' : 's') + ' of evidence logged' : ev + ' piece' + (ev === 1 ? '' : 's') + ' of evidence to log') : 'No evidence collected', !ev || X.evLog === sh, ev ? 'Log' : ''],
      ['rep', owed ? owed + ' short report' + (owed === 1 ? '' : 's') + ' owed' : SH.calls.length ? 'Every call written up' : 'No calls to write up', !owed, owed ? 'Write' : ''],
      ['gear', held ? 'Gear held by the sergeant' : 'Belt, radio and keys checked in', true, ''],
      ['prom', pr.length ? (X.promNote === sh ? pr.length + ' promise' + (pr.length === 1 ? '' : 's') + ' in your notebook' : pr.length + ' promise' + (pr.length === 1 ? '' : 's') + ' made: ' + pr.map((p) => p.n || 'someone').slice(0, 2).join(', ')) : 'No promises made', !pr.length || X.promNote === sh, pr.length ? 'Note' : '']]; }
  function checklist() { if (shifts() < 1) return ''; const R = rows(), clean = R.every((r) => r[2]); X.chkSh = shNo(); X.chkClean = clean; H.saveS(); stat('eowCheck');
    if (clean) { X.tidy = (X.tidy || 0) + 1; H.saveS(); beat(() => { H.award(15, 'Tidy shift: the checklist was clean'); stat('tidyShift'); }, { pay: true, any: true, after: 2 }); }
    setTimeout(() => { const lis = document.querySelectorAll('#modal .s14Chk li'); lis.forEach((li, i) => setTimeout(() => { li.classList.add('in'); if (li.classList.contains('ok')) { try { H.buzz && H.buzz('tap'); } catch (e) {} } }, 260 + i * 220)); }, 0);
    return '<div class="s14Chk" role="group" aria-label="End of watch checklist"><small>END OF WATCH CHECKLIST</small><ul>' + R.map((r) => '<li class="' + (r[2] ? 'ok' : '') + '" data-row="' + r[0] + '"><i>' + (r[2] ? '✓' : '') + '</i><span>' + esc(r[1]) + '</span>' + (!r[2] && r[3] ? '<button type="button" data-fix="' + r[0] + '">' + r[3] + '</button>' : '') + '</li>').join('') + '</ul>' + (clean ? '<p>Clean sheet · tidy-shift bonus</p>' : '') + '</div>'; }
  document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('.s14Chk [data-fix]'); if (!b) return; const k = b.dataset.fix, sh = shNo();
    if (k === 'ev') X.evLog = sh; if (k === 'rep') SH.calls.forEach((c) => { if (!c.rep && !c.parked) { c.parked = 1; try { P.CASE.note('Report: ' + c.t + (c.where ? ' at ' + c.where : '') + '.'); } catch (er) {} } });
    if (k === 'prom') { X.promNote = sh; (S.ledger || []).filter((p) => p.sh === sh).forEach((p) => { try { P.CASE.note('Promised ' + (p.n || 'someone') + ': "' + p.t + '"'); } catch (er) {} }); }
    H.saveS(); stat('eowFix'); const li = b.closest('li'); if (li) { li.classList.add('ok'); li.querySelector('i').textContent = '✓'; b.remove(); const r = rows().find((x) => x[0] === k); if (r) li.querySelector('span').textContent = r[1]; } try { H.tick && H.tick(1); } catch (er) {} }, true);
  function highlights() { const L = SH.hl.slice().sort((a, b) => b.w - a.w || a.at - b.at).slice(0, 3); if (!L.length) return ''; stat('highlights'); let urls; try { urls = L.map((x) => x.c.toDataURL('image/jpeg', .8)); } catch (e) { return ''; }
    X.hl0 = { sh: shNo(), t: L[0].t, hh: L[0].hh }; HLIMG = urls[0]; H.saveS(); /* the picture stays in memory, out of the save */
    return '<div class="s14Hl"><small>HIGHLIGHTS</small><div class="s14Clips">' + L.map((x, i) => '<figure class="s14Clip"><div><img src="' + urls[i] + '" alt="' + esc(x.t) + '"><b>' + x.hh + '</b></div><figcaption>' + esc(x.t) + '</figcaption></figure>').join('') + '</div></div>'; }
  function carryOver() { if (X.chkSh == null || X.chkSh !== shNo() - 1 || X.chkClean || X.carried === X.chkSh) return; X.carried = X.chkSh; H.saveS(); beat(() => radio(sgt, 'Ida Bell says your paperwork from last watch is still open. Finish your checklist before you sign off.'), { after: 20, key: 's14carry' }); }

  // ---------- the weave ----------
  let hooked = false; function hook() { const w = P.WV && P.WV(); if (!w || !w.on || hooked) return; hooked = true;
    w.on('shift', () => { SH = { n: shNo(), calls: [], hl: [], parkT: 0, parkLast: Date.now() }; lockerApply(); carryOver(); plan(); });
    w.on('call', onCall); w.on('talk', onTalk);
    w.on('end', () => highlights() + checklist()); }
  setInterval(() => { try { hook(); parkWatch(); cardWatch(); } catch (e) {} }, 2000);
  const api = { X, SH: () => SH, rows, checklist, highlights, grab, onCall, onTalk, parkMenu, parkWatch, lockerRow, lockerApply, weekRow, plan, settle, owedReports, nightNote, hlImg: () => HLIMG, ready: () => hooked }; if (typeof window !== 'undefined') window.__s14 = api;
  return api;
}

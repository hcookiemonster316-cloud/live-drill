// Onboarding, the rest (mechanics 500, polish14). Loaded by shift14.js. Nothing per frame: event listeners, one
// observer on the modal, and the weave's call events.
//  439  Try it on more How to Play pages: every page whose mechanic is a minigame opens its practice version (the
//       twelve minigames below, against the ten the game had); howto.js asks globalThis.__pr14 first.
//  444  the practice room: every minigame, played freely, no stakes. Bronze for finishing one, silver for doing it
//       well (or three finishes where a minigame keeps no score), gold for three good runs (or five finishes); the
//       first gold of each pays 10 RP. From the How to Play header (Practice room) and the menu's How to Play.
//  443  long-press (or right-click) a HUD element: what it is in one line, and its How to Play page a tap away.
//  447  the first five calls each teach one verb (look, ask, pick a way, the radio, write it up): your partner names it
//       when the call comes, and the call ends on a chip with its How to Play card.
// Loop: learning as play (reading becomes doing). Reads How to Play, the minigames, the HUD and the weave; feeds the
// practice medals, RP and the How to Play cards.
import { MB } from './mechb.js';
const pc = () => (typeof window !== 'undefined' ? window.__pc : null);
const rnd = (a) => a[(Math.random() * a.length) | 0];
// the minigames: icon, name, the How to Play pages that open it, and how to start it (done gets the result)
export const GAMES = {
  stop: ['🪪', 'Traffic stop documents', ['stop'], (P, d) => P.STOPC.open({ tag: 'Florida tag GHT-418', who: 'Dale Mercer' }, rnd(['clean', 'suspended', 'nervous']), d)],
  flares: ['🔥', 'Flares at a crash', ['flares'], (P, d) => P.FLARES.open({ demo: false }, d)],
  tdir: ['🚦', 'Directing traffic', ['tdir'], (P, d) => P.TDIR.open({ demo: false }, d)],
  flash: ['🔦', 'Flashlight on a business check', ['flash'], (P, d) => P.FLASHL.business(d)],
  cuffs: ['🔗', 'Handcuffing', ['cuffs'], (P, d) => P.cuffGame(d)],
  foot: ['🏃', 'Foot pursuit', ['foot'], (P, d) => P.FOOT.open({ wet: false }, d)],
  perim: ['🗺', 'Perimeter', ['perim'], (P, d) => P.PERIM.open({ x: P.P.x, y: P.P.y, dir: [1, 0] }, d)],
  photos: ['📷', 'Evidence photos', ['photos'], (P, d) => P.PHOTOS.open({}, d)],
  deesc: ['🗣', 'De-escalation', ['deesc', 'moves'], (P, d) => P.DE.start({ deesc: P.DE.ENCOUNTERS[0].id, title: P.DE.ENCOUNTERS[0].title }, d)],
  casings: ['📍', 'Marking casings', ['casings'], (P, d, H) => import('./casings.js').then((m) => m.open(H, { title: 'Practice: shots heard behind the range', where: 'the academy range' }, d))],
  qual: ['🎯', 'Range qualification', ['qual'], (P, d, H) => import('./qual.js').then((m) => m.openQual(H, d))],
  seat: ['🎧', 'Call taker and dispatcher', ['seat'], (P) => P.DSEAT.open(), 1]
};
export const PAGE = {}; for (const k in GAMES) GAMES[k][2].forEach((p) => { PAGE[p] = k; });
// what each HUD element is: [name, one line, How to Play page]
export const HUD = {
  hMast: ['Mastery', 'How much of this district\'s lessons you have down. Master them all for the District Final Call.', 'rank'], hRank: ['Rank', 'Your rank and RP. The thin bar is how close the next promotion is.', 'rank'],
  hCs: ['Your call sign', 'How dispatch and other units know you on the air.', 'radio'], hUnit: ['Your unit', 'Patrol to start. Specialty units are earned.', 'units'],
  hClock: ['Shift clock', 'The time on your shift. The curve under it is the shift\'s shape: a quiet start, one peak, then it settles.', 'arc'], hArc: ['The shape of the shift', 'Where you are in tonight\'s three acts.', 'arc'],
  hDist: ['District', 'Where you are patrolling. Each district has its own lessons, people and story.', 'districts'], hOn: ['Units on shift', 'Other cadets on duty right now.', 'shared'],
  hPtn: ['Your partner', 'Who rides with you. Their trust grows with how you work.', 'partner'], hStreak: ['Streak', 'Right answers in a row.', 'answers'], hCombo: ['Combo', 'Good calls in a row this shift.', 'answers'],
  hBwc: ['Body camera', 'On before contact, and the footage backs you up in court.', 'bwc'], hEye: ['Officer\'s eye', 'What a trained eye catches. Tap it, or press Q.', 'bwc'],
  radio: ['The radio', 'Everything said on the air. Chips under it answer for you.', 'radio'], orders: ['Shift orders', 'Three goals for this shift. Each pays when you meet it.', 'goals'],
  goalHud: ['Next goals', 'What is closest to paying off right now.', 'goals'], objBar: ['Objective', 'Your current step. The gold arrow points the way.', 'path'],
  mini: ['Minimap', 'You at the center, the route line and what is near.', 'route'], hExp: ['Explored', 'How much of the district you have walked or driven.', 'wayfind'],
  bCar: ['Car', 'In or out of your patrol car.', 'rides'], bRadio: ['Radio log', 'The whole log of what was said on the air.', 'radio'], bMap: ['Full map', 'The district, with every marker you know about.', 'fullmap'],
  bPause: ['Menu', 'Pause, settings, your journal, the case file and more.', 'pause'], bMe: ['Back to you', 'Brings the camera back to your officer.', 'move'], bLock: ['Camera lock', 'Keeps the camera on you as you move.', 'move'],
  bSnd: ['Sound', 'Turns the game\'s sound on or off.', 'settings'], callCard: ['The call card', 'The call dispatch is offering: what, where, how urgent.', 'calls'], zIn: ['Zoom in', 'Closer to the street.', 'move'], zOut: ['Zoom out', 'See more of the district.', 'move']
};
const HUDC = [['.actBtn', ['Action button', 'Does the one thing that fits where you stand: talk, look, open a door.', 'actbtn']], ['.lookBtn', ['Look closely', 'Slows time and outlines what a trained eye would catch.', 'lookclose']]];
// 447: the first five calls, one verb each
export const VERBS = [['look', 'Look first', 'This one, look before you say a word. Read the scene, then talk.'], ['topics', 'Ask about it', 'When they mention something, ask about it. People tell you more when you listen.'],
  ['ways', 'Pick a way', 'There are three ways through a call. Pick the one that fits the person.'], ['radio', 'Use the radio', 'Keep dispatch in the loop. Answer the radio when it asks you something.'],
  ['debrief', 'Write it up', 'After this one, the report. Write what you saw, not what you guess.']];

let CSS = false;
function css() { if (CSS || typeof document === 'undefined') return; CSS = true; const s = document.createElement('style'); s.textContent =
  '.prRoom{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px;margin:6px 0 4px}.prRoom button{display:flex;flex-direction:column;align-items:flex-start;gap:2px;padding:10px;text-align:left;border-radius:12px}' +
  '.prRoom button b{font:700 .84rem/1.2 "Meridian Text",system-ui}.prRoom button i{font-style:normal;font-size:1.3rem}.prRoom button small{font:600 .68rem "Meridian Text",system-ui;color:#94a3b8}.prRoom button em{font-style:normal;font:700 .66rem "Meridian",system-ui;letter-spacing:.08em}' +
  '.prM0{color:#64748b}.prM1{color:#d08a4e}.prM2{color:#cbd5e1}.prM3{color:#f5b800}.prRoomBtn{margin:0 0 8px;padding:6px 12px;border-radius:999px;font:700 .76rem "Meridian Text",system-ui}' +
  '.hudTip{position:fixed;z-index:80;max-width:260px;padding:9px 11px;border-radius:12px;background:rgba(6,11,24,.95);border:1px solid rgba(245,184,0,.45);color:#e6ebf5;font:600 .76rem/1.35 "Meridian Text",system-ui;box-shadow:0 8px 24px rgba(0,0,0,.45);opacity:0;transform:translateY(4px);transition:opacity .18s,transform .18s}' +
  '.hudTip.in{opacity:1;transform:none}.hudTip b{display:block;font:700 .82rem "Meridian",system-ui;color:#f5b800;margin-bottom:2px}.hudTip button{margin-top:6px;padding:4px 10px;border-radius:999px;font:700 .72rem "Meridian Text",system-ui}';
  document.head.appendChild(s); }

export function install(H) {
  const P = pc(); if (!P || install.done) return; install.done = true; css();
  const S = H.S, X = (S.onb14 = S.onb14 || { m: {}, w: {} }), esc = H.esc, stat = (k) => { try { H.stat(k); } catch (e) {} };
  const htOpen = (k) => { try { P.late.HOWTO.open(null, k); } catch (e) {} };
  const beat = (fn, o) => (P.PACE && P.PACE.beat ? P.PACE.beat(fn, o) : fn()), chip = (l, go) => { try { P.late.ackChip(l, go); } catch (e) {} };
  // practice: a host with no stakes (nothing is paid or written to the case file)
  const PH = () => Object.assign({}, MB.H || {}, { S, esc, stat, saveS: () => H.saveS(), award: () => {}, banner: () => {}, CASE: { note: () => {} }, PREM: P.PREM, beep: (MB.H && MB.H.beep) || (() => {}) });
  const medal = (k) => { const m = X.m[k] || {}, g = GAMES[k], scored = !g[4]; const n = m.n || 0, ok = m.ok || 0; if (scored) return ok >= 3 || n >= 5 && !m.sc ? 3 : ok >= 1 || n >= 3 && !m.sc ? 2 : n >= 1 ? 1 : 0; return n >= 1 ? 1 : 0; };
  const MED = ['Not tried', 'Bronze', 'Silver', 'Gold'];
  function result(k, r) { const m = (X.m[k] = X.m[k] || { n: 0, ok: 0 }), was = medal(k); m.n++; if (r !== undefined) m.sc = 1; if (r === true || (typeof r === 'number' && r > 0) || (r && typeof r === 'object' && !r.fail && r.ok !== false)) m.ok++; H.saveS(); stat('practice'); const now = medal(k);
    if (now > was) { try { P.late.radio('Range office', GAMES[k][1] + ': ' + MED[now].toLowerCase() + ' in the practice room.'); } catch (e) {} try { H.buzz && H.buzz(now === 3 ? 'final' : 'ok'); } catch (e) {} stat('practiceMedal'); if (now === 3 && !m.paid) { m.paid = 1; H.saveS(); beat(() => H.award(10, 'Practice room gold: ' + GAMES[k][1]), { pay: true, any: true }); } } }
  function run(k, back, cb) { const g = GAMES[k]; if (!g) return false; stat('practiceRun'); try { P.closeModal(); } catch (e) {} const done = (r) => { result(k, r); if (cb) try { cb(r); } catch (e) {} /* a certification refresher (career20.js) */ if (back) setTimeout(room, 500); };
    try { const Q = new Proxy(P, { get: (o, k) => (o[k] !== undefined ? o[k] : (o.late || {})[k]) }); /* most minigames hang off __pc.late */ g[3](Q, done, PH()); if (g[4]) done(undefined); } catch (e) { return false; } return true; }
  function room() { stat('practiceRoom'); const tiles = Object.keys(GAMES).map((k) => { const g = GAMES[k], md = medal(k); return '<button type="button" data-pr="' + k + '"><i>' + g[0] + '</i><b>' + esc(g[1]) + '</b><em class="prM' + md + '">' + MED[md].toUpperCase() + '</em>' + (((X.m[k] || {}).n || 0) ? '<small>' + X.m[k].n + (X.m[k].n === 1 ? ' run' : ' runs') + '</small>' : '') + '</button>'; }).join('');
    const golds = Object.keys(GAMES).filter((k) => medal(k) === 3).length;
    P.openModal('<div class="sceneHead"><b>THE ACADEMY · PRACTICE ROOM</b><h2>Practice anything</h2><p>No stakes, no grades on your record. Bronze for finishing, silver for doing it well, gold for three good runs. ' + golds + ' of ' + Object.keys(GAMES).length + ' gold.</p></div><div class="prRoom">' + tiles + '</div><div class="qAct"><button type="button" id="mDone">Close</button></div>');
    const m = document.getElementById('modal'); m.querySelector('.prRoom').onclick = (e) => { const b = e.target.closest('[data-pr]'); if (b) run(b.dataset.pr, true); }; const d = document.getElementById('mDone'); if (d) d.onclick = () => P.closeModal(); }
  const api = { has: (p) => !!PAGE[p], run: (p, cb) => run(PAGE[p] || p, false, cb), room, medal, result, GAMES, X }; globalThis.__pr14 = api;
  // the room's door: a button at the top of How to Play
  { const m = document.getElementById('modal'); if (m) new MutationObserver(() => { const t = m.querySelector('.htTabs'); if (!t || m.querySelector('.prRoomBtn')) return; const q = m.querySelector('.htQ') || t; const b = document.createElement('button'); b.type = 'button'; b.className = 'ghost prRoomBtn'; b.textContent = '🎯 Practice room'; b.onclick = () => room(); q.before(b); }).observe(m, { childList: true, subtree: true }); }

  // ---------- 443: long-press or right-click explains the HUD ----------
  let tip = null, lp = null, ate = false;
  const what = (el) => { if (!el || !el.closest) return null; for (const id in HUD) { const e = el.closest('#' + id); if (e) return [e, HUD[id]]; } for (const [sel, d] of HUDC) { const e = el.closest(sel); if (e) return [e, d]; } return null; };
  function show(e, d) { hide(); const r = e.getBoundingClientRect(); tip = document.createElement('div'); tip.className = 'hudTip'; tip.setAttribute('role', 'tooltip'); tip.innerHTML = '<b>' + esc(d[0]) + '</b>' + esc(d[1]) + '<br><button type="button" class="ghost">How to Play ›</button>'; document.body.appendChild(tip);
    const w = tip.offsetWidth, h = tip.offsetHeight, x = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)), y = r.bottom + 8 + h < innerHeight ? r.bottom + 8 : Math.max(8, r.top - h - 8); tip.style.left = x + 'px'; tip.style.top = y + 'px'; requestAnimationFrame(() => tip && tip.classList.add('in'));
    tip.querySelector('button').onclick = (ev) => { ev.stopPropagation(); hide(); htOpen(d[2]); stat('hudTipOpen'); }; try { H.buzz && H.buzz('tap'); } catch (er) {} stat('hudTip'); X.tips = (X.tips || 0) + 1; }
  function hide() { if (tip) { tip.remove(); tip = null; } }
  addEventListener('contextmenu', (e) => { const w = what(e.target); if (!w) return; e.preventDefault(); show(w[0], w[1]); }, true);
  addEventListener('pointerdown', (e) => { if (tip && !tip.contains(e.target)) hide(); if (e.pointerType === 'mouse') return; const w = what(e.target); if (!w || (S.cfg.lookHold && w[1][2] === 'lookclose')) return; const x0 = e.clientX, y0 = e.clientY; clearTimeout(lp && lp.t);
    lp = { x0, y0, t: setTimeout(() => { ate = true; show(w[0], w[1]); }, 550) }; }, true);
  addEventListener('pointermove', (e) => { if (lp && Math.hypot(e.clientX - lp.x0, e.clientY - lp.y0) > 10) { clearTimeout(lp.t); lp = null; } }, true);
  ['pointerup', 'pointercancel'].forEach((t) => addEventListener(t, () => { if (lp) { clearTimeout(lp.t); lp = null; } }, true));
  addEventListener('click', (e) => { if (ate) { ate = false; if (!(tip && tip.contains(e.target))) { e.preventDefault(); e.stopPropagation(); } } }, true); /* the tap that ends a long-press doesn't also press the button */

  // ---------- 447: the first five calls teach one verb each ----------
  const verbN = () => Object.keys(X.w).length;
  let hooked = false; function hook() { const w = P.WV && P.WV(); if (!w || !w.on || hooked) return; hooked = true;
    w.on('accept', (c) => { if (!c || c.o14v != null || (S.calls || 0) > 8 || verbN() >= VERBS.length) return; const i = VERBS.findIndex((v) => !X.w[v[0]]); if (i < 0) return; c.o14v = i; X.cur = i; H.saveS();
      const who = (() => { try { const p = P.VAR.partner(); return p && p.p && p.p.name ? p.p.name.replace(/^Ofc\. /, '') : 'Sgt. Castillo'; } catch (e) { return 'Sgt. Castillo'; } })();
      beat(() => { try { P.late.radio(who, VERBS[i][2]); } catch (e) {} stat('verbSaid'); }, { after: 2, any: true, key: 'o14verb' }); });
    w.on('call', (c) => { const i = c && c.o14v != null ? c.o14v : null; if (i == null || X.w[VERBS[i][0]]) return; X.w[VERBS[i][0]] = 1; H.saveS(); stat('verbLearned'); beat(() => chip('Learned: ' + VERBS[i][1], () => htOpen(VERBS[i][0])), { after: 3, any: true, key: 'o14chip' }); }); }
  setInterval(() => { try { hook(); } catch (e) {} }, 2000);
  return api;
}

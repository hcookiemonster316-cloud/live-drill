// Career and progression, part five (mech-o, 2026-12-26). Lazy: loaded by career16.js; ticks from career14.js's tick
// (mechb.js's idle loop) and hooks the call scene through career14.js's gen. Nothing here runs per frame.
//
// Item 146, the promotion oral board. Three ranks carry a board: Guide, President and State Certified. In the last
// three ranks before one, Castillo offers the board on a chip at the start of a shift. Three officers (Castillo,
// Lt. Keel of SWAT, Det. Sgt. Rourke) each ask one scenario question drawn from facts you've already mastered. Two of
// three and the board recommends you: the new rank on the spot (the RP to its first step), the seal in the career
// log, a stat for the ribbons. A miss lists the facts to study (they go into the review queue, as any miss does) and
// the board sits again next shift. RP alone still gets you there; the board is the faster way and the scene with
// weight. Reads learn.js's mastered facts and the rank; feeds the promotion (award), practice (spaced review) and the
// career log.
//
// Item 147, the monthly awards ceremony. The first shift of a new month, if anything was earned last month (ribbons,
// certifications, phases, units, standing tiers), Castillo calls you to the front of the briefing room with your
// partner beside you. Each item is read with what got it; the partner says one line; RP per item, partner trust, and
// a card you can share. Reads the career log (career15.js S.carLog), the ribbons and partners.js; feeds RP, partner
// trust, the share card and the graduation reel (the ceremony goes in the career log).
//
// Item 148, call-type mastery medals. Every CAD call type (callcards.js) earns bronze (3 cleared), silver (3 cleared at
// A or better) and gold (8 at A or better). Medals show on the call card squares. Gold adds a fourth choice on that
// kind of call for good: a veteran's move written for the type (once a shift per type), paying block trust and RP.
// Reads callcards.js's record (S.ccard) and the scene's three ways; feeds block trust, RP and the journal.
import { MB } from './mechb.js';
import { RANKS } from './data.js';
import { examQsSingle, rankFull, factList } from './learn.js';
import { medal } from './medal.js';
import { cadType } from './gametext.js';
import { RIB } from './career14.js';

const pc = () => (typeof window !== 'undefined' && window.__pc) || {};
const shNow = () => (pc().MEM ? pc().MEM.shiftNo : 0);
const E = (x) => String(x == null ? '' : x).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const rnd = (a) => a[(Math.random() * a.length) | 0];
const buzz = (k) => { try { H.PREM.buzz(k); } catch (e) {} };
const mock = typeof location !== 'undefined' && /[?&]mock\b/.test(location.search);
const monthKey = () => new Date().toISOString().slice(0, 7);
let H = null;
const free = (fn, n) => { const d = document.getElementById('dlg'), m = document.getElementById('modal'); if ((d && !d.hidden) || (m && !m.hidden) || document.querySelector('.promo, .rv')) { if ((n || 0) < 120) setTimeout(() => free(fn, (n || 0) + 1), 500); return; } fn(); };

// ------------------------------------------------------------------ 146: the oral board
export const BOARD = { 5: 'Guide', 7: 'President', 8: 'State Certified' };
const PANEL = ['castillo', 'swatkeel', 'detrourke'];
const ASK = { castillo: ['Scenario one. Take your time.', 'First one is mine.'], swatkeel: ['Mine. Think about it the way you\'d do it, not the way you\'d say it.', 'Next. Short answer.'], detrourke: ['Last one. Make it count.', 'One more from me.'] };
export function boardDue(S) { const rf = rankFull(S.xp || 0), t = rf.tier + 1; if (!BOARD[t] || rf.sub < 8) return null; if ((S.board || {})[t]) return null; return t; }
let bOff = -1;
function boardTick() { const S = H.S, sh = shNow(), t = boardDue(S); if (!t || bOff === sh || (S.board && S.board.no === sh)) return; if (mock && !/[?&]board\b/.test(location.search)) return; bOff = sh;
  H.PACE.beat(() => H.ackChip('🎖 Oral board for ' + BOARD[t], () => free(() => board(t))), { key: 'board' }); }
export function board(t, done) { const S = H.S, p = pc(); t = t || boardDue(S); if (!t) return false; const B = (S.board = S.board || {});
  const known = factList([...Array(13).keys()]).filter((f) => (S.facts || {})[f.id]).map((f) => f.id), ids = (known.length >= 3 ? known : factList([...Array(13).keys()]).map((f) => f.id)).slice().sort(() => Math.random() - .5);
  const qs = examQsSingle(ids.slice(0, 8)).slice(0, 3); if (qs.length < 3) return false; let right = 0; const miss = [];
  const L = [['narr', 'Conference room B. A pitcher of water, three chairs on one side of the table, one on yours.'], ['castillo', B.tries ? 'Back for the board. Good. Same rules: three questions, take your time.' : 'Oral board for ' + BOARD[t] + '. Three of us, one question each. Answer like it\'s the street.']];
  qs.forEach((q, i) => { const sp = PANEL[i]; q.react = (ok) => { if (ok) { right++; H.beep(660 + i * 120, .07, 'triangle', .035); buzz('touch'); } else miss.push(q.fact || q.ex || q.stem); return [[sp, ok ? rnd(['Mm-hm.', 'Good.', 'That\'s it.']) : rnd(['Hm. Noted.', 'Okay. Moving on.', 'Write that down for later.'])]]; }; L.push([sp, rnd(ASK[sp])]); L.push(['q', q, sp]); });
  B.tries = (B.tries || 0) + 1; H.stat('boardSat'); H.saveS();
  p.dialogue(L, () => { const pass = right >= 2; if (pass) { B[t] = shNow() || 1; B.tries = 0; H.stat('boardPass'); (S.carLog = S.carLog || []).push(['board', 'Oral board passed: ' + BOARD[t], shNow(), right + ' of 3']); } else B.no = shNow(); H.saveS();
    const lines = pass ? [['castillo', 'Step outside a minute.'], ['narr', 'Ninety seconds in the hallway. The door opens.'], ['swatkeel', 'Unanimous.'], ['castillo', 'Congratulations, ' + BOARD[t] + '. Go tell your partner before the radio does.']]
      : [['castillo', right ? 'Close. Not today. Here\'s what to read tonight, and we\'ll sit again next shift.' : 'Not today. Nobody passes these cold. Study what we asked, and come back next shift.']];
    p.dialogue(lines, () => { if (pass) { const need = Math.max(0, RANKS[t][0] - (S.xp || 0)); [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => H.beep(f, .12, 'triangle', .04), 120 + i * 110)); buzz('final'); setTimeout(() => H.award(need + 20, 'the oral board'), 500); }
      else card(miss); done && done(pass); }, { kicker: 'ORAL BOARD · ' + BOARD[t].toUpperCase() }); }, { kicker: 'ORAL BOARD · ' + BOARD[t].toUpperCase() });
  return true; }
function card(miss) { const p = pc(); css(); p.openModal('<div class="c17C"><div class="sceneHead"><b>ORAL BOARD · NOT TODAY</b><h2>What to study</h2><p>The board sits again next shift. These are in your review queue.</p></div><ul class="c17L">' + miss.map((m) => '<li>' + E(m) + '</li>').join('') + '</ul><div class="qAct"><button type="button" id="c17Ok">Got it</button></div></div>');
  const b = document.getElementById('c17Ok'); if (b) b.onclick = () => p.closeModal(); }
export function boardRow() { if (!H) return ''; const S = H.S, rf = rankFull(S.xp || 0), t = rf.tier + 1; if (!BOARD[t] || (S.board || {})[t]) return ''; const due = rf.sub >= 8;
  return '<div class="pathNext"><i>🎖</i><span><small>Oral board</small><b>' + E(BOARD[t]) + (due ? ': ready to sit' : '') + '</b><em>' + E(due ? 'Castillo offers it at the start of a shift. Two of three passes and the rank is yours.' : 'Opens in the last three ranks before ' + BOARD[t] + '. Mastered facts are what they ask.') + '</em></span></div>'; }

// ------------------------------------------------------------------ 147: the monthly ceremony
const WHAT = { title: '🏷️', ribbon: '🎗', phase: '🔰', cert: '🎓', board: '🎖', unit: '🚓', tier: '⭐', ceremony: '🏛' };
const ribName = (t) => String(t).replace(/^Pinned the (\w+) ribbon$/, (m, k) => 'Pinned the ' + ((RIB.find((r) => r[0] === k) || [0, k])[1]) + ' ribbon'); /* older logs kept the ribbon's id */
export function ceremonyItems(S) { const m = (S.cere || {}).m, last = (S.cere || {}).at || 0; return (S.carLog || []).filter((x, i) => i >= last && x[0] !== 'ceremony' && x[0] !== 'rank').slice(0, 8); }
let cOff = -1;
function cereTick() { const S = H.S, sh = shNow(), C = (S.cere = S.cere || { m: monthKey(), at: (S.carLog || []).length }); if (C.m === monthKey() || cOff === sh) return; if (mock && !/[?&]cere\b/.test(location.search)) return; cOff = sh;
  if (!ceremonyItems(S).length) { C.m = monthKey(); C.at = (S.carLog || []).length; H.saveS(); return; } /* nothing earned last month: no ceremony, the month just turns */
  H.PACE.beat(() => H.ackChip('🏛 Awards at HQ this morning', () => free(() => ceremony())), { key: 'cere' }); }
export function ceremony(done) { const S = H.S, p = pc(), items = ceremonyItems(S); if (!items.length) return false; const C = (S.cere = S.cere || {});
  let pt = null; try { pt = p.VAR && p.VAR.partner && p.VAR.partner(); } catch (e) {} const ptId = pt && pt.id, ptName = pt && (pt.name || (pt.p && pt.p.name));
  const L = [['narr', 'Briefing Room B, standing room only. Castillo calls your name and you walk to the front.' + (ptName ? ' ' + ptName + ' is in the second row.' : '')]];
  items.forEach((x, i) => { L.push(['castillo', (i ? 'And ' : 'For ') + ribName(x[1]).replace(/^Pinned the /, 'the ').replace(/^Certified: (.*)$/, 'certification in $1').replace(/^Signed (.*)$/, 'signing $1').replace(/^Oral board passed: (.*)$/, 'passing the oral board for $1') + (x[3] ? '. ' + 'The call: ' + String(x[3]).slice(0, 60) + '.' : '.')]); });
  if (ptId) L.push([ptId, rnd(['Told you. Didn\'t I tell you?', 'Somebody frame that. I mean it.', 'Don\'t let it go to your head. Okay, a little.'])]);
  const sty = MB.c19cere ? MB.c19cere(S) : null; if (sty) L.push(['castillo', sty.say]); /* your style, named (career19.js) */
  L.push(['narr', 'Applause. Somebody whistles. Castillo shakes your hand and doesn\'t let go right away.']);
  p.dialogue(L, () => { C.m = monthKey(); C.at = (S.carLog || []).length; C.n = (C.n || 0) + 1; (S.carLog = S.carLog || []).push(['ceremony', 'Monthly awards: ' + items.length + ' read at HQ', shNow(), '']); C.at = S.carLog.length; H.stat('ceremony'); H.saveS();
    try { if (pt && p.pmem) { const m = p.pmem(pt.k); m.t = Math.min(100, m.t + 2); } } catch (e) {}
    css(); [392, 523, 659, 784].forEach((f, i) => setTimeout(() => H.beep(f, .14, 'triangle', .04), 100 + i * 140)); buzz('final');
    p.openModal('<div class="c17C"><div class="sceneHead"><b>MONTHLY AWARDS · PATROL HQ</b><h2>' + E(S.cs || 'Cadet') + '</h2><p>' + items.length + ' read at the front of the room' + (ptName ? ', ' + E(ptName) + ' clapping loudest' : '') + '.</p></div><ul class="c17L c17A">' + items.map((x) => '<li><i>' + (WHAT[x[0]] || '🎖') + '</i>' + E(ribName(x[1])) + '</li>').join('') + (sty ? '<li class="c19Cs"><i>🧭</i>Your style: ' + E(sty.name) + '</li>' : '') + '</ul><p class="c17Got">+' + 15 * items.length + ' RP' + (ptName ? ' · ' + E(ptName) + '\'s trust +2' : '') + '</p><div class="qAct"><button type="button" class="ghost" id="c17Sh">Share</button><button type="button" id="c17Ok">Carry on</button></div></div>');
    const ok = document.getElementById('c17Ok'), sh = document.getElementById('c17Sh'); let paid = false; const pay = () => { if (paid) return; paid = true; setTimeout(() => H.award(15 * items.length, 'the monthly awards'), 300); if (sty && MB.c19cerePay) { const got = MB.c19cerePay(sty); if (got) setTimeout(() => { try { p.toast('🧭 ' + sty.name + ': ' + got); } catch (e) {} }, 1500); } };
    if (ok) { ok.focus({ preventScroll: true }); ok.onclick = () => { p.closeModal(); pay(); done && done(); }; }
    if (sh) sh.onclick = () => import('./sharecard.js').then((m) => m.shareCard({ kick: 'MONTHLY AWARDS', icon: '🎖', title: 'Awards at HQ', sub: (S.cs || '') + ' · ' + items.length + ' this month', rows: items.map((x) => [WHAT[x[0]] || '🎖', ribName(x[1])]), file: 'awards' }, { stat: (k) => H.stat(k), toast: (t) => p.toast(t) })).catch(() => {});
    const iv = setInterval(() => { const m = document.getElementById('modal'); if (m && (m.hidden || !m.querySelector('.c17C'))) { clearInterval(iv); pay(); } }, 500); }, { kicker: 'PATROL HQ · MONTHLY AWARDS' });
  return true; }

// ------------------------------------------------------------------ 148: call-type medals
export const tierFor = (e) => (!e ? 0 : (e.a || 0) >= 8 ? 3 : (e.a || 0) >= 3 ? 2 : e.n >= 3 ? 1 : 0);
export function medalFor(S, k) { const t = tierFor((S.ccard || {})[k]); return t ? medal(t, k.toLowerCase()) : ''; }
// the veteran's move for each type: what you say or do, and what you get back
const VET = {
  'WEAPONS CALL': ['🥇 Set the perimeter before anyone asks', 'You give the arriving units their corners before you\'re asked. Nobody walks into the open.'],
  'ARREST / FORCE REVIEW': ['🥇 Narrate it for the camera as it happens', 'Every step said out loud for the body camera. The review will take four minutes.'],
  'RANGE / FIREARMS': ['🥇 Call the line safe and walk it yourself', 'You check every lane before anyone moves. The range master just nods.'],
  'ANIMAL CALL': ['🥇 Get low, go slow, let it come to you', 'You crouch side-on and wait. The dog decides you\'re fine.'],
  'WELFARE CHECK': ['🥇 Check with the neighbor who sees everything', 'The neighbor knows the routine to the minute, and what changed this week.'],
  'TRAFFIC': ['🥇 Flares, cones and the flow in one motion', 'Flares out, cones down, traffic moving. It looks easy because you\'ve done it a hundred times.'],
  'FIRE / SMOKE': ['🥇 Clear the doors and meet the engine at the hydrant', 'Everyone out, and you\'re at the hydrant when the engine arrives. The captain notices.'],
  'MEDICAL ASSIST': ['🥇 Have the history ready when the medics walk in', 'Name, meds, what happened and when. The medics don\'t have to ask twice.'],
  'HAZARD': ['🥇 Close it at the last safe turnoff, not at the hazard', 'You close it a block back where people can still turn. No pile-up behind you.'],
  'ALARM': ['🥇 Walk the outside first, all the way around', 'One lap of the building before the door. The open window is around back.'],
  'THEFT / BURGLARY': ['🥇 Ask what they touched before you came', 'You ask what they moved since they found it. The point of entry is still clean.'],
  'MISSING PERSON': ['🥇 Ask where they go when they\'re upset', 'The place they go when they\'re upset. That\'s where you look first.'],
  'DISTURBANCE': ['🥇 Separate them before anyone gets loud', 'Two rooms, two officers, one calm question each. It\'s over before it starts.'],
  'SUSPICIOUS': ['🥇 Say hello first and let them explain', 'A friendly hello and an open question. Most of the time there\'s a good reason.'],
  'FOUND PROPERTY': ['🥇 Log it, photo it, and look for a name inside', 'A name on a receipt in the inside pocket. It goes home tonight.'],
  'CALL FOR SERVICE': ['🥇 Fix it, then leave a card with your name', 'Done in ten minutes, and a card on the counter with your name on it.'] };
export function gen(c, lines, cid) { if (!H || !c || c.ftp || c.ops || c.deesc || c.pursuit) return; const S = H.S, k = cadType(c.title || ''), e = (S.ccard || {})[k]; if (tierFor(e) < 3 || !VET[k]) return;
  const V = (S.vetM = S.vetM || {}); if (V[k] === shNow()) return;
  const ch = lines.slice().reverse().find((l) => l && l[0] === 'choice' && Array.isArray(l[1]) && l[1].filter((o) => o && o.wayName).length >= 3); if (!ch || ch[1].some((o) => o && o.sig)) return; /* one extra choice at a time: a signature move offered here wins */
  const base = ch[1].find((o) => o && o.wayName && o.eff === 'direct') || ch[1].find((o) => o && o.wayName); if (!base) return; const who = cid || 'caller';
  ch[1].push({ t: VET[k][0], lv: 5, wayName: 'Gold · ' + k.toLowerCase(), feeds: 'once a shift', eff: base.eff, mast: true, vet: k,
    reply: [['narr', VET[k][1]], [who, rnd(['...Huh. You\'ve done this before.', 'Okay. That was quick.', 'Thank you. Really.'])]],
    fx: () => { base.fx && base.fx(); V[k] = shNow(); H.stat('vetMove'); try { pc().blockTrust(2); } catch (er) {} H.award(20, 'gold on ' + k.toLowerCase()); H.beep(988, .08, 'triangle', .04); setTimeout(() => H.beep(1319, .12, 'triangle', .04), 90); buzz('ok'); H.saveS(); } });
  H.stat('vetOffer'); }

// ------------------------------------------------------------------ 149: try a skill for a shift
// one skill at a time, once a shift: it's yours until the end of the watch (S.skills[id] = 'try', which skills.js's
// points and prerequisites ignore), then it goes back. Learn it for real and the loan just becomes yours.
export function skTryB(k, has, open) { if (!H || has || !open) return ''; const S = H.S, T = S.skTry || {}, on = T.id === k.id && T.sh === shNow() && (S.skills || {})[k.id] === 'try';
  if (on) return '<div class="c17Try on">⏳ Trying ' + E(k.name) + ' this shift. Learn it to keep it.</div>';
  if (T.sh === shNow()) return ''; return '<button type="button" class="c17Try" data-sktry="' + k.id + '">Try ' + E(k.name) + ' for a shift</button>'; }
export function skTry(id) { const S = H.S; if ((S.skTry || {}).sh === shNow() || (S.skills || {})[id]) return false; S.skills = S.skills || {}; S.skills[id] = 'try'; S.skTry = { id, sh: shNow() }; H.stat('skTry'); H.saveS(); H.beep(659, .08, 'triangle', .035); buzz('tap'); try { pc().toast('⏳ On loan until the end of this shift. Learn it in the skill tree to keep it.'); } catch (e) {} return true; }
function skBack() { const S = H.S, T = S.skTry; if (T && T.sh !== shNow() || T && arguments[0]) { if ((S.skills || {})[T.id] === 'try') { delete S.skills[T.id]; H.stat('skTryBack'); } else if ((S.skills || {})[T.id]) H.stat('skTryKept'); S.skTry = { sh: T.sh }; H.saveS(); } }

// ------------------------------------------------------------------ 153: command of a perimeter at rank
const SIGNS = ['1-Bravo-7', '2-Baker-4', '3-Charlie-9', '4-David-2', '5-Edward-6']; /* the squad on the air (unitcalls.js) */
export const CMD_RANK = 3; /* Squad Leader 2 */
export function perimSigns() { const p = pc(); if (!H || !p.rankIdx || p.rankIdx() < CMD_RANK) return null; const o = SIGNS.slice().sort(() => Math.random() - .5); return o.slice(0, 3); }
export function perimCmd(ok, who) { const S = H.S, p = pc(); H.stat('perimCmd'); if (!ok) { H.saveS(); return; } H.stat('perimCmdHeld'); try { p.COND.bump(1); } catch (e) {} S.r11 = S.r11 || {}; S.r11.owe = { u: who || SIGNS[0], sh: shNow() }; /* that unit owes you one (holding.js) */ H.saveS();
  setTimeout(() => { H.award(20, 'your perimeter held'); buzz('ok'); }, 900); }

let CSS = false;
function css() { if (CSS || typeof document === 'undefined') return; CSS = true; const s = document.createElement('style'); s.textContent =
  '.c17L{margin:6px 0 10px;padding-left:18px;color:#e5e7eb;font-size:.9rem}.c17L li{margin:0 0 6px}.c17A{list-style:none;padding-left:0}.c17A li{display:flex;gap:8px;align-items:center;padding:7px 9px;border-radius:9px;background:#13244a;border:1px solid #f5b80055;animation:c17In .4s both}' +
  '.c17A li:nth-child(2){animation-delay:.12s}.c17A li:nth-child(3){animation-delay:.24s}.c17A li:nth-child(4){animation-delay:.36s}.c17A li:nth-child(n+5){animation-delay:.48s}@keyframes c17In{from{opacity:0;transform:translateY(8px)}}' +
  '.c17Try{display:block;width:100%;margin:2px 0 4px;font:600 .74rem "Meridian Text",system-ui;padding:5px 8px;border-radius:8px;border:1px dashed #64748b;background:transparent;color:#cbd5e1;text-align:left}.c17Try.on{border-style:solid;border-color:#f5b800;color:#fde68a}' +
  '.c17Got{color:#86efac;font-size:.86rem;margin:0 0 8px}@media (prefers-reduced-motion:reduce){.c17A li{animation:none}}';
  document.head.appendChild(s); }

export function tick() { if (!H) return; try { boardTick(); } catch (e) {} try { cereTick(); } catch (e) {} }
export function install(h) { H = h; import('./career18.js').then((m) => m.install(h)).catch(() => {}); /* 154, 155 */ try { skBack(); } catch (e) {} { const w = pc().WV && pc().WV(); if (w && w.on) w.on('end', () => { try { skBack(1); } catch (e) {} }); } css(); Object.assign(MB, { perimSigns, perimCmd, skTryB, skTry, c17tick: tick, c17gen: gen, boardRow, ccMedal: (k) => medalFor(H.S, k), board, ceremony }); return { tick, gen, board, ceremony }; }

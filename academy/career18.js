// Career and progression, part six (mech-o, 2026-12-26). Lazy: loaded by career17.js. Hooks only (the evening card,
// the shift rotation); nothing per frame.
//
// Item 154, shift bid by seniority. Every shift you work is seniority. On the first evening of each academy week (the
// calendar's days 1, 6, 11, 16), the evening card opens the shift bid: day, mid or night. For the rest of that week, each
// time the watch rotates there's a chance you get your bid instead of the next shift in the rotation, and the chance
// grows with seniority (40% at the start, up to 85%). Reads the calendar (calendar.js), shifts worked and the rotation in
// game.js; feeds which shift you play (and so night pay, the night's rare finds, the shift's people).
//
// Item 155, extra-duty details. A paid detail on the evening card, two a week at most and never beside another special
// evening: traffic outside the stadium (the traffic direction minigame, trafficdir.js) or a post at the riverfront
// festival (a short scene with one call to make). Cash by how it went, scaled with rank; a detail done well gets
// the organizer's thanks on the radio next shift. Reads the evening card (offtime.js) and the wallet; feeds cash (and
// so spend.js's courses and causes) and the radio.
import { MB } from './mechb.js';
import { UNITS, DISTRICTS, RANKS } from './data.js';
import { UNIT_REQ } from './units.js';
import { CERTS } from './certs.js';

const pc = () => (typeof window !== 'undefined' && window.__pc) || {};
const shNow = () => (pc().MEM ? pc().MEM.shiftNo : 0);
const E = (x) => String(x == null ? '' : x).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const rnd = (a) => a[(Math.random() * a.length) | 0];
const buzz = (k) => { try { H.PREM.buzz(k); } catch (e) {} };
const weekOf = (S) => Math.floor(((S.cal && S.cal.day) || 1) / 5); /* academy weeks: days 1-4 are week 0, 5-9 week 1, ... */
let H = null;

// ------------------------------------------------------------------ 154: the shift bid
const NAMES = { day: 'Day', mid: 'Mid', night: 'Night' };
export const chance = (S) => Math.min(.85, .4 + .05 * Math.floor((((S.stat || {}).shifts) || 0) / 5));
export const bidOpen = (S) => { const B = S.bid || {}; return B.wk !== weekOf(S) && (((S.stat || {}).shifts) || 0) >= 3; };
export function bidRow() { if (!H) return ''; const S = H.S, B = S.bid || {}, open = bidOpen(S), cur = B.wk === weekOf(S) ? B.s : null; if (!open && !cur) return '';
  css(); return '<div class="c18Bid"><small>📋 SHIFT BID · seniority ' + (((S.stat || {}).shifts) || 0) + ' shifts · ' + Math.round(chance(S) * 100) + '% to get it</small><div>' + ['day', 'mid', 'night'].map((k) => '<button type="button" data-bid="' + k + '" class="' + (cur === k ? 'on' : '') + '"' + (cur && cur !== k ? ' disabled' : '') + '>' + NAMES[k] + '</button>').join('') + '</div>' + (cur ? '<em>Your bid this week: ' + NAMES[cur] + '.</em>' : '<em>Bid once for this academy week.</em>') + '</div>'; }
export function bidWire() { document.querySelectorAll('[data-bid]').forEach((b) => b.onclick = (e) => { e.stopPropagation(); const S = H.S; if (!bidOpen(S)) return; S.bid = { wk: weekOf(S), s: b.dataset.bid, got: 0 }; H.stat('shiftBid'); H.saveS(); H.beep(660, .07, 'triangle', .035); buzz('tap');
  const row = b.closest('.c18Bid'); if (row) { row.querySelectorAll('[data-bid]').forEach((x) => { x.classList.toggle('on', x === b); x.disabled = x !== b; }); const em = row.querySelector('em'); if (em) em.textContent = 'Your bid this week: ' + NAMES[b.dataset.bid] + '. Seniority decides how often you get it.'; } }); }
// the rotation asks: next shift in the rotation, or your bid?
export function bidShift(next) { if (!H) return next; const S = H.S, B = S.bid; if (!B || B.wk !== weekOf(S) || !B.s || B.s === next) return next; if (Math.random() >= chance(S)) return next;
  B.got = (B.got || 0) + 1; H.stat('bidGot'); S.bidSay = B.s; return B.s; }
export function bidLine() { const S = H.S; if (!S.bidSay) return null; const k = S.bidSay; S.bidSay = null; H.saveS(); return ['Dispatch', 'Seniority came through. You\'re on ' + NAMES[k].toLowerCase() + ' shift, like you bid.']; }

// ------------------------------------------------------------------ 155: extra-duty details
const DET = [{ k: 'stadium', icon: '🦺', t: 'Extra duty: stadium traffic', sub: 'Paid detail. Direct the crowd out after the game.' },
  { k: 'fest', icon: '🦺', t: 'Extra duty: riverfront festival post', sub: 'Paid detail. A corner of the festival is yours.' }];
const payFor = (base) => Math.round(base * (1 + .25 * Math.max(0, pc().rankIdx ? pc().rankIdx() : 0)) / 5) * 5;
export function xdOpt(S) { if (!H || (S.calls || 0) < 6) return null; const X = (S.xduty = S.xduty || { wk: -1, n: 0 }), wk = weekOf(S); if (X.wk !== wk) { X.wk = wk; X.n = 0; } if (X.n >= 2 || X.sh === shNow()) return null;
  if ((shNow() + (S.cal && S.cal.day || 0)) % 2) return null; /* posted every other evening, so it never crowds the card */ const d = DET[(X.k || 0) % DET.length]; return Object.assign({ k: 'xduty' }, d, { sub: d.sub + ' $' + payFor(d.k === 'stadium' ? 120 : 100) + ' if it goes well. ' + (2 - X.n) + ' left this week.' }); }
export function xdPlay(o, next) { const S = H.S, p = pc(), X = S.xduty; X.n++; X.sh = shNow(); X.k = (X.k || 0) + 1; H.saveS();
  const paid = (q, base, why) => { const cash = Math.round(payFor(base) * (q === 2 ? 1 : q === 1 ? .7 : .4)); S.cash = (S.cash || 0) + cash; H.stat('xduty'); if (q === 2) { H.stat('xdutyGood'); S.xdThanks = { sh: shNow() + 1, k: o.d || DET.find((d) => d.t === o.t).k }; } H.saveS(); try { p.hud && p.hud(); } catch (e) {}
    setTimeout(() => { H.banner('💵', 'Detail pay: $' + cash, why); buzz(q === 2 ? 'ok' : 'tap'); [523, 659].forEach((f, i) => H.beep(f, .08, 'triangle', .035, i * .09)); }, 300); next(); };
  if (/stadium/.test(o.t)) { p.dialogue([['narr', 'The Hornets\' stadium lets out at ten. Your post is the intersection by Lot C, and the signals are flashing red.']], () => { const TD = p.TDIR || (p.late && p.late.TDIR); if (!TD) return paid(1, 120, 'Stadium traffic'); TD.open({ demo: false }, (r) => paid(r ? r.res : 0, 120, r && r.res === 2 ? 'The lot emptied in record time.' : 'Everyone got home.')); }, { kicker: 'EXTRA DUTY · STADIUM' }); return; }
  let q = 1; p.dialogue([['narr', 'Riverfront festival, the corner by the food trucks. Music, a crowd, and a woman pushing toward you.'], ['narr', '"My son. He was right here. Red shirt, he\'s six."'],
    ['choice', [{ t: '"Stay right here so he can find you. I\'ll put it out on the radio."', fx: () => { q = 2; }, reply: [['narr', 'You radio the description to every post. Four minutes later a vendor walks him over, sticky with cotton candy.']] },
      { t: '"Go check the food trucks. I\'ll check the stage."', fx: () => { q = 0; }, reply: [['narr', 'Now two people are lost. A post by the stage finds the boy; it takes twenty minutes to find his mother.']] },
      { t: '"Wait at the info tent. They handle lost kids."', fx: () => { q = 1; }, reply: [['narr', 'The tent finds him eventually. It takes a while, and nobody on the radio knew.']] }].sort(() => Math.random() - .5)]],
    () => paid(q, 100, q === 2 ? 'A lost boy home in four minutes.' : 'The festival went off fine.'), { kicker: 'EXTRA DUTY · FESTIVAL' }); }
export function xdLine() { const S = H.S, T = S.xdThanks; if (!T || T.sh > shNow()) return null; S.xdThanks = null; H.saveS(); return ['Dispatch', T.k === 'stadium' ? 'The stadium\'s event manager called to say the lot cleared faster than it ever has. They asked for you next time.' : 'The festival committee sent a note: the lost-child call by the food trucks. They\'ll ask for you next year.']; }

// ------------------------------------------------------------------ 158: the unlock tree on Your Path
// everything you can open, in four columns (districts, ranks, units, certifications), each item lit or greyed with what
// it needs. Reads data.js, units.js's bars and stages, certs.js and the save; feeds Your Path.
export function treeCount() { if (!H) return [0, 0]; const L = tree(); let a = 0, n = 0; L.forEach(([, rows]) => rows.forEach((r) => { n++; if (r[2]) a++; })); return [a, n]; }
function tree() { const S = H.S, p = pc(), X = p.UNITX, rk = p.rankIdx ? p.rankIdx() : 0, cl = S.cleared || [], un = S.unlocked || [0];
  const dist = DISTRICTS.map((D, d) => [D.icon || '🏙', D.name, un.includes(d), cl.includes(d) ? 'Cleared' : un.includes(d) ? 'Open: learn its facts, then its Final Call' : 'Opens when you clear a district and choose it next']);
  const ranks = RANKS.map(([xp, nm], t) => ['⭐', nm, (S.xp || 0) >= xp, (S.xp || 0) >= xp ? 'Reached' : xp + ' RP' + ({ 5: ' · oral board', 7: ' · oral board', 8: ' · oral board' }[t] || '')]);
  const units = UNITS.filter((u) => u.id !== 'patrol').map((U) => { const R = UNIT_REQ[U.id], st = X && X.stage ? X.stage(U.id) : 'locked', open = st === 'in';
    return [U.icon, U.name, open, open ? 'Earned' : R ? (st === 'tryout' ? 'Tryout ready' : st === 'bar' ? 'Quests done · meet the bar' : st === 'quests' ? 'On the lead\'s quests' : 'Rank ' + (RANKS[R.rank] ? RANKS[R.rank][1] : R.rank) + ', standing ' + R.standing + ', then two quests and a tryout') : '']; });
  const certs = CERTS.map((c) => [c.icon, c.name, !!(S.certs || {})[c.id], (S.certs || {})[c.id] ? c.what : c.id === 'cit' ? 'The CIT course, then its role-play' : c.id === 'judg' ? 'Full marks in the judgment simulator' : 'Gold on its driving drills']);
  return [['Districts', dist], ['Ranks', ranks], ['Specialty units', units], ['Certifications', certs]]; }
export function utree() { const p = pc(); css(); H.stat('utree'); const L = tree(), [a, n] = treeCount();
  p.openModal('<div class="c18T"><div class="sceneHead"><b>YOUR PATH · WHAT UNLOCKS WHAT</b><h2>' + a + ' of ' + n + ' open</h2><p>Lit is yours. Grey says what it needs.</p></div>' + L.map(([h, rows]) => '<p class="finLbl">' + E(h) + '</p><ul>' + rows.map((r) => '<li class="' + (r[2] ? 'on' : '') + '"><i>' + r[0] + '</i><span><b>' + E(r[1]) + '</b><small>' + E(r[3]) + '</small></span></li>').join('') + '</ul>').join('') + '<div class="qAct"><button type="button" id="c18Tb">Back</button></div></div>');
  const b = document.getElementById('c18Tb'); if (b) b.onclick = () => { p.closeModal(); try { p.late.PATH ? p.late.PATH.panel() : null; } catch (e) {} }; }

// ------------------------------------------------------------------ 160: mentor choice
// from Squad Leader 3, Castillo says pick a mentor among the unit leads. Your mentor's unit asks 20% less on its bar
// (units.js), and once a shift, on a call, their advice comes over the radio and marks the way they'd take it; follow
// it and it pays. Change mentors once an academy week from Your Path. Reads units.js's leads; feeds the unit bar, the
// call scene's ways and RP.
const MENT = { swat: ['Slow is smooth. Cover first, then the door.', 'direct'], k9: ['Let the scene settle before you walk it. Dogs and people both.', 'observe'], neg: ['Name the feeling before you try to fix the problem.', 'quiet'],
  marine: ['Read the water before you read the people. Then go slow.', 'direct'], brt: ['Ask what they need today, not what they did.', 'quiet'], hoi: ['Ask their name and use it. That\'s the whole first step.', 'quiet'],
  det: ['Write down the first thing they say. It\'s usually the truest.', 'observe'], sro: ['People test you once. Be the same on the second answer.', 'quiet'] };
const PITCH = { swat: 'I\'ll teach you to slow down when everything says hurry.', k9: 'I\'ll teach you to notice what the scene is telling you.', neg: 'I\'ll teach you to talk to people at the worst moment of their lives.', marine: 'I\'ll teach you the river and the people on it.', brt: 'I\'ll teach you to find what someone needs.', hoi: 'I\'ll teach you the people nobody else learns the names of.', det: 'I\'ll teach you to build a case from the first word.', sro: 'I\'ll teach you what kids actually need from a cop.' };
const leadOf = (u) => (UNIT_REQ[u] || {}).lead;
const nameOf = (id) => { try { return pc().speakerOf(id) || { name: id }; } catch (e) { return { name: id }; } };
export function mentorPick() { const S = H.S, p = pc(), own = S.units || {}; css(); const us = Object.keys(MENT).filter((u) => UNIT_REQ[u] && !own[u]).slice(0, 8);
  p.openModal('<div class="c18M"><div class="sceneHead"><b>MENTOR</b><h2>Who do you want in your corner?</h2><p>Their unit asks a little less of you, and their advice comes with you on calls.</p></div><div class="c18Ml">' + us.map((u) => { const U = UNITS.find((x) => x.id === u), w = nameOf(leadOf(u));
    return '<button type="button" data-ment="' + u + '"' + (S.mentor && S.mentor.u === u ? ' class="on"' : '') + '><i>' + (U ? U.icon : '🎖') + '</i><span><b>' + E(w.name || '') + '</b><small>' + E((U ? U.name + ' · ' : '') + PITCH[u]) + '</small></span></button>'; }).join('') + '</div><div class="qAct"><button type="button" class="ghost" id="c18Mx">Not now</button></div></div>');
  document.querySelectorAll('[data-ment]').forEach((b) => b.onclick = () => { const u = b.dataset.ment, was = S.mentor && S.mentor.u; S.mentor = { u, wk: weekOf(S), sh: shNow() }; H.stat('mentorPick'); H.saveS(); p.closeModal(); buzz('ok');
    p.dialogue([[leadOf(u), was ? 'Heard you switched to me. Good. ' + MENT[u][0] : 'Castillo said you\'d ask. Here\'s the first thing: ' + MENT[u][0]]], () => H.banner('🎖', 'Mentor: ' + nameOf(leadOf(u)).name, 'Their unit asks a little less of you. Their advice comes on calls.'), { kicker: 'MENTOR' }); });
  const x = document.getElementById('c18Mx'); if (x) x.onclick = () => { S.mentorNo = shNow(); H.saveS(); p.closeModal(); }; }
export function mentorRow() { if (!H) return ''; const S = H.S, p = pc(), M = S.mentor; if (!M) return ''; const can = M.wk !== weekOf(S), w = nameOf(leadOf(M.u));
  return '<div class="pathNext"><i>🎖</i><span><small>Mentor</small><b>' + E(w.name || '') + '</b><em>' + E(MENT[M.u][0]) + '</em>' + (can ? '<button type="button" class="ghost" data-mentch="1" style="margin-top:6px">Change mentor</button>' : '') + '</span></div>'; }
function mentorOffer() { const S = H.S, p = pc(); if (S.mentor || (S.mentorNo != null && shNow() - S.mentorNo < 3) || !p.rankIdx || p.rankIdx() < 2) return; if (typeof location !== 'undefined' && /[?&]mock\b/.test(location.search) && !/[?&]mentor\b/.test(location.search)) return;
  H.PACE.beat(() => H.ackChip('🎖 Castillo: pick a mentor', () => { const go = (n) => { const d = document.getElementById('dlg'), m = document.getElementById('modal'); if ((d && !d.hidden) || (m && !m.hidden)) { if (n < 120) setTimeout(() => go(n + 1), 500); return; } mentorPick(); }; go(0); }), { key: 'mentor' }); }
export function gen(c, lines, cid) { if (!H || !c || c.ops || c.deesc || c.pursuit || c.ftp) return; const S = H.S, M = S.mentor; if (!M || M.tip === shNow() || !MENT[M.u]) return;
  const ch = lines.slice().reverse().find((l) => l && l[0] === 'choice' && Array.isArray(l[1]) && l[1].filter((o) => o && o.wayName).length >= 3); if (!ch) return; const o = ch[1].find((x) => x && x.wayName && x.eff === MENT[M.u][1]); if (!o) return;
  M.tip = shNow(); H.saveS(); const lead = leadOf(M.u); lines.splice(lines.indexOf(ch), 0, [lead, '(over the radio) ' + MENT[M.u][0]]); o.mentor = 1; const f0 = o.fx; o.fx = (r) => { if (f0) f0(r); H.stat('mentorTip'); H.award(10, 'your mentor\'s advice'); }; H.stat('mentorOffer'); }

// ------------------------------------------------------------------ 161: rank changes how the street treats you
// from Squad Leader 3, once a shift another unit asks your advice over the radio (a chip, through the pacing director):
// three answers, one by the book; the right one pays RP and that unit owes you a call (holding.js). The first shift
// after a new tier, dispatch says what's different now. Reads the rank and unitcalls.js's units; feeds RP and the
// unit that owes you.
const ASKS = [
  ['I\'ve got a driver who won\'t sign the citation. Do I arrest him?', ['Explain signing isn\'t admitting guilt, and give him the choice again', 'Arrest him for refusing; that\'s the rule on any citation', 'Tear it up and give him a warning instead'], 'Copy. Explained it twice and he signed.'],
  ['Neighbor says the guy next door is "acting crazy." No crime yet. What do I do?', ['Make contact, check he\'s safe, and ask what\'s going on', 'Leave it; there\'s no crime, so it\'s not our call', 'Wait for him to do something, then move in'], 'Thanks. Turned out his meds ran out. Got him help.'],
  ['Pursuit\'s heading into the school zone. Keep going?', ['Terminate and let Air One track it from above', 'Stay on him but kill the siren in the zone', 'Push harder so it ends before the school'], 'Terminated. Air One has him. Thanks for the sanity check.'],
  ['Found a wallet with cash and no ID on a call. Where does it go?', ['Into property with a receipt and a report', 'Back to the caller who handed it to me', 'Hold it in the car until somebody claims it'], 'Logged and receipted. Ida Bell says hi.']];
const PERK = { 2: 'Units will start asking your advice on the air.', 4: 'Dispatch knows the name now: the hard calls come to you first.', 6: 'Rookies in the hallway stand up a little straighter when you walk by.' };
function rankPerks() { const S = H.S, p = pc(), t = p.rankIdx ? p.rankIdx() : 0, R = (S.rperk = S.rperk || { t, ask: -1 });
  if (t > R.t) { const said = [2, 4, 6].filter((k) => k > R.t && k <= t).pop(); R.t = t; H.saveS(); if (said) H.PACE.beat(() => { try { p.radio('Dispatch', PERK[said]); } catch (e) {} }, { key: 'rperk' }); }
  if (t < 2 || R.ask === shNow()) return; if (typeof location !== 'undefined' && /[?&]mock\b/.test(location.search) && !/[?&]rperk\b/.test(location.search)) return; R.ask = shNow(); H.saveS();
  const u = rnd(['1-Bravo-7', '2-Baker-4', '3-Charlie-9', '4-David-2', '5-Edward-6']), q = ASKS[shNow() % ASKS.length];
  H.PACE.beat(() => H.ackChip('📻 ' + u + ' asks your advice', () => { const go = (n) => { const d = document.getElementById('dlg'), m = document.getElementById('modal'); if ((d && !d.hidden) || (m && !m.hidden)) { if (n < 120) setTimeout(() => go(n + 1), 500); return; } askPlay(u, q); }; go(0); }), { key: 'rperk' }); }
export function askPlay(u, q) { const p = pc(); p.sayAs('ucask', { name: u, icon: '📻', role: 'On the air' }); let ok = false;
  p.dialogue([['ucask', '(over the radio) ' + q[0]], ['choice', q[1].map((t, i) => ({ t: '"' + t + '."', good: i === 0 ? 1 : 0, fx: () => { ok = i === 0; }, reply: [['ucask', i === 0 ? q[2] : 'Copy... I\'ll run it by the sergeant too.']] })).sort(() => Math.random() - .5)]], () => {
    H.stat('rankAsk'); if (ok) { H.stat('rankAskGood'); const S = H.S; S.r11 = S.r11 || {}; if (!S.r11.owe) S.r11.owe = { u, sh: shNow() }; H.saveS(); H.award(10, 'advice on the air'); buzz('ok'); } }, { kicker: 'RADIO · ' + u }); }

// ------------------------------------------------------------------ 169: the graduation card (and 166's share)
const callMost = (S) => { const L = (S.carLog || []).filter((x) => x[3]); return L.length ? String(L[L.length - 1][3]) : String(S.hubLast || ''); };
export function gradCard() { if (!H) return ''; const S = H.S, st = S.stat || {}, rib = Object.keys(S.ribs || {}).length; css();
  return '<div class="c18G"><small>HOW YOU GOT HERE</small><p><b>' + (st.shifts || 0) + '</b> shifts · <b>' + Object.keys(S.facts || {}).length + '</b> facts · <b>' + rib + '</b> ribbon' + (rib === 1 ? '' : 's') + ' · <b>' + (S.calls || 0) + '</b> calls</p>' + (callMost(S) ? '<p>The call that mattered: <b>' + E(callMost(S)) + '</b></p>' : '') + '<button type="button" class="ghost" data-c18share="grad">Share your graduation card</button></div>'; }
function shareGrad(kind) { const S = H.S, st = S.stat || {}, p = pc(); H.stat('gradShare');
  const rows = kind === 'log' ? (S.carLog || []).slice(-9).map((x) => [({ ribbon: '🎗', phase: '🔰', cert: '🎓', board: '🎖', ceremony: '🏛' })[x[0]] || '⭐', String(x[1]).slice(0, 44)])
    : [['📅', (st.shifts || 0) + ' shifts'], ['📚', Object.keys(S.facts || {}).length + ' facts learned'], ['🎗', Object.keys(S.ribs || {}).length + ' ribbons'], ['🚓', (S.calls || 0) + ' calls'], ['⭐', 'The call that mattered: ' + callMost(S).slice(0, 34)]];
  import('./sharecard.js').then((m) => m.shareCard({ kick: kind === 'log' ? 'CAREER LOG' : 'GRADUATION', icon: kind === 'log' ? '📜' : '🎓', title: kind === 'log' ? 'My career so far' : 'Graduated', sub: (S.cs || '') + ' · Port Meridian Police Academy', rows, file: kind === 'log' ? 'career-log' : 'graduation' }, { stat: (k) => H.stat(k), toast: (t) => p.toast(t) })).catch(() => {}); }
let shareOn = false; function shareWire() { if (shareOn || typeof document === 'undefined') return; shareOn = true; document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('[data-c18share]'); if (b) shareGrad(b.dataset.c18share); }, true);
  /* the career log (166) gets its share button where its Done button is */ new MutationObserver(() => { const l = document.querySelector('#modal .c15Log'); if (!l || l.dataset.sh) return; l.dataset.sh = 1; const a = document.querySelector('#modal .qAct'); if (a) { const b = document.createElement('button'); b.type = 'button'; b.className = 'ghost'; b.dataset.c18share = 'log'; b.textContent = 'Share'; a.prepend(b); } }).observe(document.getElementById('modal'), { childList: true }); }

let CSS = false;
function css() { if (CSS || typeof document === 'undefined') return; CSS = true; const s = document.createElement('style'); s.textContent =
  '.c18G{margin:8px 0;padding:9px 11px;border-radius:10px;background:#13244a;border:1px solid #f5b80066}.c18G small{color:#f5b800;letter-spacing:.08em;font-size:.7rem}.c18G p{margin:4px 0;font-size:.88rem}.c18G button{margin-top:4px}' +
  '.c18Ml{display:grid;gap:6px;margin:0 0 8px}.c18Ml button{display:flex;gap:10px;align-items:flex-start;text-align:left;font:inherit;padding:9px 10px;border-radius:10px;border:1px solid #334155;background:#111a2e;color:#e5e7eb}.c18Ml button.on{border-color:#f5b800}.c18Ml i{font-style:normal;font-size:1.2rem}.c18Ml b{display:block}.c18Ml small{color:#a5b0c7}' +
  '.c18T ul{list-style:none;margin:0 0 6px;padding:0;display:grid;gap:5px}.c18T li{display:flex;gap:8px;align-items:flex-start;padding:6px 8px;border-radius:9px;background:#111a2e;opacity:.55}.c18T li.on{opacity:1;background:#13244a;box-shadow:inset 0 0 0 1px #f5b80066}.c18T li i{font-style:normal;width:22px;text-align:center}.c18T li b{display:block;font-size:.88rem}.c18T li small{color:#a5b0c7;font-size:.76rem}' +
  '.c18Bid{margin:0 0 10px;padding:8px 10px;border-radius:10px;border:1px solid #334155;background:#0f1a33}.c18Bid small{display:block;color:#f5b800;font-size:.7rem;letter-spacing:.06em}.c18Bid div{display:flex;gap:6px;margin:6px 0 4px}' +
  '.c18Bid button{flex:1;font:inherit;font-weight:700;min-height:40px;border-radius:9px;border:1px solid #475569;background:#1e293b;color:#e5e7eb}.c18Bid button.on{background:#f5b800;color:#0b1630;border-color:#f5b800}.c18Bid button:disabled:not(.on){opacity:.4}.c18Bid em{font-size:.78rem;color:#a5b0c7}';
  document.head.appendChild(s); }

export function install(h) { H = h; import('./career19.js').then((m) => m.install(h)).catch(() => {}); /* playstyles in the career (mech-p) */ shareWire(); Object.assign(MB, { gradCard, askPlay, mentorRow, mentorPick, c18gen: gen, utree, treeCount, bidRow, bidWire, bidShift, bidLine, xdOpt, xdPlay, xdLine }); { const w = pc().WV && pc().WV(); if (w && w.on) w.on('shift', () => { try { mentorOffer(); } catch (e) {} try { rankPerks(); } catch (e) {} const l = bidLine() || xdLine(); if (l) H.PACE.beat(() => { try { pc().radio(l[0], l[1]); } catch (e) {} }, { key: 'bid' }); }); } return {}; }

// Career and progression, part two (mech-g, 2026-12-26). Lazy: mechb.js loads it in idle time after boot (its 15 s
// tick) and hands it the call scene through MB.gen; nothing here runs per frame.
//
// Item 139, field training phases with a sign-off ride. Real field training runs in phases, each closed by a ride where
// the training officer only watches. Here: four phases with Castillo. When a phase's bar is met (shifts and calls for
// Phase I, then a rank and a daily observation report averaging 5 or better) she offers the sign-off ride on a chip at
// the start of a shift. Say yes and your next call is the ride: the game's hard mode for that one call (no hints, no
// notebook, no board, no second try, no rewind, more select-all questions, no partner suggestion). Pass (two thirds
// right and no bad choice) and the phase is signed: RP, a signed evaluation card, and two new kinds of call join
// dispatch's rotation. Phase IV signed adds the Field Training ribbon (140) and the Solo Officer title. A miss costs
// nothing; she says what to work on and rides again next shift. Districts never wait on a phase: every district, story
// and unit opens exactly as before, the phases only add.
// Loop: take a call -> your career grows. Reads the daily observation report (talk2.js S.dor), your rank and shifts;
// feeds dispatch (vdir.js), RP, Your Path, titles and the ribbons.
//
// Item 140, ribbons on the uniform. Department ribbons for real kinds of service, in order of precedence: Life Saving,
// Crisis De-escalation, Field Training, Community Service, Investigations, Commendation, Marksmanship, Safe Driving.
// Castillo pins a new one at the end of a watch (a row on the shift report, RP). The top three show on your cadet's
// chest (pixelfolk.js kit marks) and the full rack on the ID card.
// Loop: your career grows. Reads the stats the debrief and the trophies count; feeds the sprite, the ID card and RP.
//
// Item 141, a signature move at mastery. At Level 5 in a way of handling calls, once a shift, the call that fits it
// offers a fourth choice: the Talker's "Hear me out" (an angry or nervous person: they tell you the rest, trust, and
// next shift they call in a tip and ask for you), the Observer's "Second look" (a story that doesn't add up: one more
// look finds what everyone walked past; it goes into evidence for the property room, the case file and the Observer
// build), By the book's "Exact procedure" (a calm person who wants it handled: every step said as you do it, so it
// costs no trust (+1 block trust instead) and the sergeant reads it out at the next roll call: standing and RP). Each is
// lawful, never skips a step, and never answers a knowledge check for you.
// Loop: choose how to handle it -> the city remembers. Reads way levels (game.js S.ways) and the call's read; feeds
// block trust, follow-up calls, evidence, insight and roll call.
import { setHard } from './learn.js';
import { MB } from './mechb.js';

const pc = () => (typeof window !== 'undefined' && window.__pc) || {};
const shNow = () => (pc().MEM ? pc().MEM.shiftNo : 0);
const E = (x) => String(x == null ? '' : x).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const rnd = (a) => a[(Math.random() * a.length) | 0];
let H = null; const mock = typeof location !== 'undefined' && /[?&]mock\b/.test(location.search);

// ------------------------------------------------------------------ 139: field training phases
const RANKN = ['Cadet', 'Squad Leader 4', 'Squad Leader 3', 'Squad Leader 2', 'Squad Leader 1', 'Guide', 'Vice President'];
export const PH = [null,
  { n: 'I', name: 'Ride and watch', rank: 0, rp: 40, sign: 'You run the call. I write. Good.',
    calls: [['Repo agent and an owner facing off over a car', 2, 'houses', 'A tow truck has a car half hooked. The owner is standing in front of it, and the repo agent wants an officer there.'],
      ['Older driver stopped on the shoulder, confused', 2, 'any', 'A caller says an older man is parked on the shoulder with his hazards on and can\'t say where he was going.']] },
  { n: 'II', name: 'You drive, I talk', rank: 2, rp: 60, sign: 'I didn\'t open my mouth once. You didn\'t need me to.',
    calls: [['Civil standby: a tenant collecting belongings', 3, 'apartments', 'A tenant has a court order to pick up her things. The roommate says no one is coming in.'],
      ['Welfare check: mail piled up for a week', 2, 'houses', 'A daughter in another state can\'t reach her father. His mailbox is full and the porch light is on in daylight.']] },
  { n: 'III', name: 'You run it, I back you', rank: 4, rp: 80, sign: 'That\'s a call I\'d have been proud of at your age.',
    calls: [['Hit-and-run car found parked two blocks away', 2, 'any', 'A witness followed the car that clipped a cyclist. It\'s parked with the engine still ticking, and the driver went inside.'],
      ['Back door open at a closed business', 2, 'any', 'Patrol noticed the back door propped open at a shop that closed at six. No alarm. Someone may still be inside.']] },
  { n: 'IV', name: 'Shadow phase', rank: 6, rp: 120, sign: 'I was never here. Signed. You\'re a solo officer.',
    calls: [['Unit asks for a second officer on a family call', 2, 'houses', 'Another unit is on a loud argument at a house and wants a second officer before they knock.'],
      ['Child alone at the bus stop after dark', 1, 'any', 'A driver says a boy of about eight has been at the stop for an hour. No adult in sight.']] }];
const FT = () => { const S = H.S; return (S.ftp = S.ftp || { ph: 1, tries: 0 }); };
const dorAvg = (S, n) => { const D = (S.dor || []).slice(-(n || 1)); if (!D.length) return 0; return Math.min(...D.map((d) => d.r.reduce((a, b) => a + b, 0) / d.r.length)); };
export function ready(S, p) { const F = S.ftp || { ph: 1 }, P = PH[F.ph]; if (!P || S.fto) return false; const st = S.stat || {};
  if (F.ph === 1) return (st.shifts || 0) >= 2 && (S.calls || 0) >= 5;
  return !!p.rankIdx && p.rankIdx() >= P.rank && dorAvg(S, F.ph === 4 ? 2 : 1) >= 5; }
// what's next, for Your Path (where the player already looks)
export function pathRow() { if (!H) return ''; const S = H.S, F = S.ftp || { ph: 1 }; if (S.fto) return ''; const P = PH[F.ph];
  if (!P) return '<div class="pathNext"><i>🔰</i><span><small>Field training</small><b>Signed off: all four phases</b><em>You ride solo. The Field Training ribbon is on your uniform.</em></span></div>';
  const rd = ready(S, pc()), need = F.ph === 1 ? 'two shifts and five calls behind you' : RANKN[P.rank] + ' and a daily observation report averaging 5' + (F.ph === 4 ? ' two shifts running' : '');
  return '<div class="pathNext"><i>🔰</i><span><small>Field training · Phase ' + P.n + ' of IV</small><b>' + E(P.name) + (rd ? ': sign-off ride ready' : '') + '</b><em>' + E(rd ? 'Castillo offers the ride at the start of a shift. She only watches.' : 'Sign-off ride at ' + need + '.') + '</em></span></div>'; }
let offSh = -1;
export function tick() { if (!H) return; if (C15) C15.tick(); if (MB.c17tick) MB.c17tick(); /* 146, 147 (career17.js) */ const S = H.S, p = pc(), F = FT(), sh = shNow(); unlock(); ribTick(); if (rideOn && rideC && p.curCall !== rideC && document.getElementById('dlg').hidden) { hardOff(); rideC = null; } /* a ride call dropped or handed off: the hard rules end with it (it stays armed for the next call) */
  if (mock && !/[?&]ftp\b/.test(location.search)) return; if (!PH[F.ph] || offSh === sh || F.rd === sh || F.no === sh || !ready(S, p)) return; offSh = sh;
  H.PACE.beat(() => H.ackChip('🔰 Sign-off ride: Phase ' + PH[F.ph].n, () => free(offer)), { key: 'ftp' }); }
function free(fn, n) { const d = document.getElementById('dlg'), m = document.getElementById('modal'); if ((d && !d.hidden) || (m && !m.hidden)) { if ((n || 0) < 120) setTimeout(() => free(fn, (n || 0) + 1), 500); return; } fn(); }
function offer() { const S = H.S, p = pc(), F = FT(), P = PH[F.ph], c = 'castillo', sh = shNow(); if (!P || !p.dlg) return;
  const again = F.tries > 0;
  p.dlg([['narr', 'Castillo is leaning on your car with a clipboard under one arm.', { ks: { topic: 'ftp', learn: 'ftp:offer' } }],
    [c, again ? 'Phase ' + P.n + ' again. Same deal: next call, I ride and I don\'t say a word.' : 'Phase ' + P.n + ' sign-off. Next call, I ride and I don\'t say a word.', { ks: { topic: 'ftp', bridge: 1 } }],
    [c, 'No hints, no notes, no second tries. You run it like I\'m not there.', { ks: { topic: 'ftp' } }],
    ['choice', [{ t: '"I\'m ready. Next call."', fx: () => { F.rd = sh; H.saveS(); H.stat('ftpRide'); }, reply: [[c, '(she clicks her pen) Then I\'m furniture.']] },
      { t: '"Give me one more shift."', fx: () => { F.no = sh; H.saveS(); }, reply: [[c, 'Fine. I\'ll ask again tomorrow.']] }], 'Castillo waits']], () => { H.saveS(); if (F.rd === sh && p.toast) p.toast('🔰 Sign-off ride: your next call. Castillo only watches.'); }); }
// the ride itself: the game's hard mode (S.fto) for this one call, never saved (the property isn't enumerable)
let rideOn = false;
function hardOn() { const S = H.S; if (rideOn || S.fto) return; rideOn = true; Object.defineProperty(S, 'fto', { configurable: true, enumerable: false, get: () => rideOn, set(v) { delete S.fto; S.fto = v; } }); try { setHard(true); } catch (e) {} }
function hardOff() { const S = H.S; if (!rideOn) return; rideOn = false; const d = Object.getOwnPropertyDescriptor(S, 'fto'); if (d && d.get) delete S.fto; try { setHard(!!S.fto); } catch (e) {} }
export const riding = () => rideOn;
function rideFits(c) { return c && !c.pursuit && !c.thread && !c.keeper && !c.ops; }
let rideC = null;
export function onAccept(c) { if (!H || !c) return; const F = FT(); if (F.rd !== shNow() || c.ftp || !rideFits(c)) return; c.ftp = F.ph; rideC = c; hardOn(); const p = pc(); if (p.radio) setTimeout(() => p.radio('Sgt. Castillo', 'Sign-off ride. From here on, I\'m not here.'), 900); }
export function onCall(c, res) { if (!H || !c || !c.ftp) return; hardOff(); const S = H.S, F = FT(), P = PH[c.ftp]; if (!P || F.ph !== c.ftp) return; F.rd = null;
  const acc = res && res.n ? res.right / res.n : 1, bad = !!(res && (res.choices || []).some((o) => o && (o.bad || o.good === 0))), pass = acc >= .66 && !bad;
  if (pass) { F.ph++; F.tries = 0; unlock(); (F.log = F.log || []).push([P.n, shNow()]); if (F.ph > 4) { S.titles = S.titles || {}; S.titles['Solo Officer'] = 1; } H.stat('ftpPass'); (S.carLog = S.carLog || []).push(['phase', 'Signed field training Phase ' + P.n, shNow(), String(c.title || '').slice(0, 60)]); /* the career log (166, career15.js) */ } else { F.tries = (F.tries || 0) + 1; H.stat('ftpMiss'); }
  H.saveS(); H.PACE.beat(() => card(P, pass, acc, bad), { after: 2, key: 'ftpCard' }); } /* a beat after the debrief, never over a call */
// the sign-off card: an evaluation form, Castillo's signature drawn across it and the stamp
// one interaction at a time: the card waits while a talk, a sheet, a minigame overlay or another card is up
export function busy() { if (typeof document === 'undefined') return false; const d = document.getElementById('dlg'), m = document.getElementById('modal'); return !!((d && !d.hidden) || (m && !m.hidden) || document.querySelector('.flashG, .photoG, .tdirG, .flareG, .stopC, .cuffG, .stakeVig, .rplG, .footG, .perG, .gunG.in, .promo, .rv, .mlG.in, .lorePop')); }
function card(P, pass, acc, bad, n) { if (busy()) { if ((n || 0) < 40) H.PACE.beat(() => card(P, pass, acc, bad, (n || 0) + 1), { after: 2, key: 'ftpCard' + ((n || 0) + 1) }); return; } css(); const S = H.S, F = FT(), nx = PH[F.ph], p = pc();
  const why = bad ? 'One choice out there would have hurt someone\'s trust or broken policy. Run it clean.' : 'You were under two in three on what the book says. Read it again, then ride.';
  const html = '<div class="c14P c14In"><small class="k">FIELD TRAINING EVALUATION · PHASE ' + P.n + '</small><h3>' + E(pass ? 'Phase ' + P.n + ' signed: ' + P.name : 'Not yet: Phase ' + P.n) + '</h3>' +
    '<div class="c14Form"><p><b>Trainee</b><span>' + E(S.cs || 'Cadet') + '</span></p><p><b>Book</b><span>' + Math.round(acc * 100) + '% right</span></p><p><b>Conduct</b><span>' + (bad ? 'A choice to fix' : 'Clean') + '</span></p>' +
    '<svg class="c14Sig" viewBox="0 0 220 46" aria-hidden="true">' + (pass ? '<path d="M6 34c10-22 18-26 20-14s-6 16 2 8 10-20 16-14-2 18 6 10 8-14 14-8 4 10 10 4 14-12 20-6 2 8 10 2 22-6 30-4 20 2 30-2" />' : '') + '</svg>' +
    '<em class="c14Who">Sgt. R. Castillo, training officer</em>' + (pass ? '<i class="c14Stamp">SIGNED</i>' : '') + '</div>' +
    '<p class="c14Say">“' + E(pass ? P.sign : why) + '”</p>' +
    (pass ? '<div class="c14Rows"><p>+' + P.rp + ' RP</p><p>New on the radio: ' + E(P.calls.map((x) => x[0].toLowerCase()).join('; ')) + '</p>' + (nx ? '<p>Next: Phase ' + nx.n + ', ' + E(nx.name) + ', at ' + E(RANKN[nx.rank]) + '</p>' : '<p>The Field Training ribbon and the Solo Officer title are yours</p>') + '</div>' : '<div class="c14Rows"><p>Nothing lost. She rides again next shift.</p></div>') +
    '<div class="qAct c14Act"><button type="button" id="c14Ok">' + (pass ? 'Shake her hand' : 'Next shift, then') + '</button></div></div>';
  p.openModal(html); /* the game's own modal: every other prompt, talk and minigame waits while it's up */
  if (pass) { [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => H.beep(f, .12, 'triangle', .04), 250 + i * 110)); setTimeout(() => { try { H.PREM.buzz('final'); } catch (e) {} }, 900); }
  else { H.beep(330, .1, 'sine', .03); setTimeout(() => H.beep(262, .16, 'sine', .03), 140); }
  let paid = !pass; const pay = () => { if (paid) return; paid = true; setTimeout(() => H.award(P.rp, 'Phase ' + P.n + ' signed'), 250); }; /* the RP flies to the meter once the card is down, so nothing covers either */
  const b = document.getElementById('c14Ok'); if (b) { setTimeout(() => b.focus({ preventScroll: true }), 60); b.onclick = () => { p.closeModal(); unlock(); pay(); }; }
  const iv = setInterval(() => { const m = document.getElementById('modal'); if (m && (m.hidden || !m.querySelector('.c14P'))) { clearInterval(iv); pay(); } }, 500); }
// passed phases add their calls to dispatch's rotation (the variety director serves the one you haven't seen longest)
function unlock() { const p = pc(), V = p.VDIR || (p.late && p.late.VDIR), F = (H.S.ftp || { ph: 1 }); if (!V || !V.MECHS) return; for (let i = 1; i < Math.min(5, F.ph); i++) PH[i].calls.forEach((c, j) => { const k = 'ft' + i + j; if (!V.MECHS.some((m) => m.k === k)) V.MECHS.push({ k, c: () => c.slice() }); }); }

// ------------------------------------------------------------------ 140: ribbons
// [id, name, what for, earned?, stripes (left to right), the color the sprite shows]
export const RIB = [
  ['life', 'Life Saving', 'Found someone in time', (st) => (st.welfSaved || 0) + (st.gridFind || 0) >= 1, ['#b91c1c', '#f8fafc', '#b91c1c', '#f8fafc', '#b91c1c'], '#c62828'],
  ['deesc', 'Crisis De-escalation', 'Five tense talks ended without force', (st) => (st.deescWin || 0) >= 5, ['#1e3a8a', '#93c5fd', '#f8fafc', '#93c5fd', '#1e3a8a'], '#3b6fd8'],
  ['fto', 'Field Training', 'Signed off on all four phases', (st, S) => !!(S.ftp && S.ftp.ph > 4), ['#166534', '#f5b800', '#166534', '#f5b800', '#166534'], '#2f8f4e'],
  ['comm', 'Community Service', 'Eight times you made time for people', (st) => (st.kneelKid || 0) + (st.textWarm || 0) + (st.rumorFixed || 0) + (st.coffee || 0) + (st.readClass || 0) + (st.waveBack || 0) >= 8, ['#f8fafc', '#15803d', '#f8fafc', '#15803d', '#f8fafc'], '#e8efe9'],
  ['inv', 'Investigations', 'Three cases closed', (st) => (st.caseClosed || 0) + (st.casesClosed || 0) >= 3, ['#4c1d95', '#a78bfa', '#4c1d95', '#a78bfa', '#4c1d95'], '#6d3fc0'],
  ['comd', 'Commendation', 'Three residents wrote in about you', (st, S) => ((S.mail && S.mail.cmd) || 0) >= 3, ['#f5b800', '#1e3a8a', '#f5b800', '#1e3a8a', '#f5b800'], '#e0a800'],
  ['mark', 'Marksmanship', 'Qualified Expert on the range', (st, S) => !!(S.qual && /Expert/.test(S.qual.b || '')), ['#7c2d12', '#f8fafc', '#7c2d12', '#f8fafc', '#7c2d12'], '#9a3b17'],
  ['teach', 'Field Instructor', 'Coached a classmate through a shift', (st) => (st.ftoMate || 0) >= 1, ['#0e7490', '#f8fafc', '#f5b800', '#f8fafc', '#0e7490'], '#1b8aa6'], /* 162 (career21.js) */
  ['drive', 'Safe Driving', 'Three pursuits ended safely', (st) => (st.pursuitSafe || 0) >= 3, ['#0f172a', '#f5b800', '#f8fafc', '#f5b800', '#0f172a'], '#2a3550']];
export const earned = (S) => RIB.filter((r) => (S.ribs || {})[r[0]]);
function ribTick() { const S = H.S, st = S.stat || {}; S.ribs = S.ribs || {}; for (const r of RIB) if (!S.ribs[r[0]] && !(S.ribQ || []).includes(r[0]) && r[3](st, S)) (S.ribQ = S.ribQ || []).push(r[0]); }
export function ribSVG(r, w) { const W = w || 30, Hh = Math.round(W / 3), n = r[4].length; return '<svg width="' + W + '" height="' + Hh + '" viewBox="0 0 30 10" aria-label="' + E(r[1]) + ' ribbon" role="img" style="vertical-align:middle;border-radius:1px;box-shadow:0 1px 0 #0006">' + r[4].map((c, i) => '<rect x="' + (i * 30 / n).toFixed(2) + '" width="' + (30 / n + .05).toFixed(2) + '" height="10" fill="' + c + '"/>').join('') + '<rect width="30" height="10" fill="none" stroke="#0005" stroke-width=".6"/></svg>'; }
export function rack(S, w) { const R = earned(S); if (!R.length) return ''; let out = ''; R.forEach((r, i) => { out += ribSVG(r, w); if (i % 3 === 2 && i < R.length - 1) out += '<br>'; }); return '<span class="c14Rack" style="display:inline-block;line-height:0;text-align:center">' + out + '</span>'; }
// at the end of the watch Castillo pins what you earned (one row on the shift report)
export function ribEnd() { if (!H) return ''; ribTick(); const S = H.S, q = (S.ribQ || []).splice(0); if (!q.length) return ''; q.forEach((k) => { S.ribs[k] = shNow(); (S.carLog = S.carLog || []).push(['ribbon', 'Pinned the ' + ((RIB.find((r) => r[0] === k) || [0, k])[1]) + ' ribbon', shNow(), String(S.lastCallT || '')]); }); H.stat('ribbon', q.length); H.saveS(); const rs = RIB.filter((r) => q.includes(r[0]));
  setTimeout(() => { H.award(30 * rs.length, rs.length > 1 ? rs.length + ' ribbons' : 'the ' + rs[0][1] + ' ribbon'); try { H.PREM.buzz('ok'); } catch (e) {} H.beep(784, .1, 'triangle', .04); setTimeout(() => H.beep(1175, .14, 'triangle', .04), 120); }, 900);
  return '<div class="t2Line c14Rib"><small>RIBBON' + (rs.length > 1 ? 'S' : '') + ' · Sgt. Castillo pins ' + (rs.length > 1 ? 'them' : 'it') + ' on</small>' + rs.map((r) => '<p>' + ribSVG(r, 42) + ' <b>' + E(r[1]) + '</b> <span>' + E(r[2]) + '.</span></p>').join('') + '<p style="font-size:.78rem;color:#a5b0c7">It shows on your uniform and your ID card. +' + 30 * rs.length + ' RP</p></div>'; }
// the top three, in precedence order, on the chest (pixelfolk.js 'rib:' mark)
export function ribMark() { if (!H) return null; const R = earned(H.S).slice(0, 3); return R.length ? 'rib:' + R.map((r) => r[5]).join(',') : null; }
export function ribId() { if (!H) return ''; const S = H.S, R = earned(S); return (C15 ? C15.tierId() : '') + (MB.c19id ? MB.c19id() : '') /* foot, bike, horse titles (career19.js) */ + (R.length ? '</p><p class="c14IdR">' + rack(S, 30) + ' <small>' + R.length + ' ribbon' + (R.length > 1 ? 's' : '') + ': ' + E(R.map((r) => r[1]).join(', ')) + '</small>' : ''); }

// ------------------------------------------------------------------ 141: signature moves
const LV = (S, k) => Math.min(5, 1 + Math.floor(Math.sqrt(((S.ways || {})[k] || 0) / 2)));
export const SIG = {
  talk: { name: 'Hear me out', fits: (c) => /nervous|angry/.test((c.rules || {}).intent || '') },
  observe: { name: 'Second look', fits: (c) => (c.rules || {}).intent === 'lying' || /theft|stolen|burglar|shoplift|break|suspicious/i.test(c.title || '') },
  enforce: { name: 'Exact procedure', fits: (c) => (c.rules || {}).intent === 'calm' || /traffic|parking|crash|alarm|noise/i.test(c.title || '') },
  drive: { name: 'Shield the scene', fits: (c) => /crash|traffic|road|lane|stalled|debris|hazard|vehicle|fender|hit and run/i.test(c.title || '') } }; /* the Driver's signature (playstyle audit, mech-o): the one build that had none */
export const sigReady = (S, k) => (k === 'drive' ? (S.build === 'driver' || /driver/.test(S.buildHy || '') || Object.values(S.drills || {}).filter((d) => d && d.m === 3).length >= 4) : LV(S, k) >= 5) && (S.sigM || {}).sh !== shNow();
// MB.gen: the scene's three ways get a fourth choice when one of your mastered ways fits this person
export function gen(c, lines, cid) { if (H && c && !c.ftp) onAccept(c); try { genSig(c, lines, cid); } finally { if (MB.c17gen) try { MB.c17gen(c, lines, cid); } catch (e) {} if (MB.c18gen) try { MB.c18gen(c, lines, cid); } catch (e) {} } } /* and your mentor's advice (160, career18.js) */ /* gold on a call type (148, career17.js) runs after the signature move, which wins the slot */
function genSig(c, lines, cid) { if (!H || !c || c.ftp || (mock && !/[?&]sig\b/.test(location.search)) || c.ops || c.deesc || c.pursuit) return; const S = H.S; if ((S.sigM || {}).sh === shNow()) return;
  const ch = lines.slice().reverse().find((l) => l && l[0] === 'choice' && Array.isArray(l[1]) && l[1].filter((o) => o && o.wayName).length >= 3); if (!ch) return;
  const k = ['drive', 'talk', 'observe', 'enforce'].find(/* a road call is the Driver's: the narrowest fit goes first, so a talker who also drives isn't handed Hear me out on a crash */(w) => sigReady(S, w) && SIG[w].fits(c)); if (!k) return; const base = ch[1].find((o) => o && o.wayName && o.eff === (k === 'talk' ? 'quiet' : k === 'observe' ? 'observe' : 'direct')); if (!base) return;
  ch[1].push(move(k, c, cid, base)); H.stat('sigOffer'); }
const SIGT = { talk: '💬 "Hear me out. Take all the time you need."', observe: '👀 Take a second look before you go', enforce: '📋 Say every step out loud as you do it', drive: '🚓 Angle the car as a shield and light the scene' };
function move(k, c, cid, base) { const S = H.S, p = pc(), who = cid || 'caller', did = p.W && p.W.did;
  const o = { t: SIGT[k], lv: 5, wayName: 'Signature · ' + SIG[k].name, feeds: 'once a shift', eff: base.eff, mast: true, sig: k };
  if (k === 'talk') { o.reply = [['narr', 'You sit down on the step so you\'re below their eye line, and you stop talking.'], [who, rnd(['(a long breath) Okay. Okay, it wasn\'t only today. It\'s been going on since spring.', '(quieter) Nobody let me finish before. Here\'s the part I didn\'t say.', '(looks at you a while) Fine. I\'ll tell you the part that actually matters.'])], ['narr', 'They tell you the rest. You write down a name and a time.']];
    o.fx = () => { base.fx && base.fx(); spend('talk'); try { p.blockTrust(2); } catch (e) {} if (did != null && c.x != null) (S.followCalls = S.followCalls || []).push({ did, sh: shNow() + 1, x: Math.floor(c.x), y: Math.floor(c.y), title: 'The caller from ' + (c.where || 'last shift') + ' asked for you by name', prio: 3, text: 'They called back with a name and a time, and they want you, not another unit.', sig: 1 }); H.award(25, 'Hear me out'); H.saveS(); }; }
  else if (k === 'observe') { const F = rnd([['a pawn ticket folded into the planter', 'Pawn ticket'], ['a second set of shoe prints by the side gate', 'Shoe print photo'], ['a receipt on the dash with today\'s time on it', 'Receipt'], ['a sticker torn off the window, left in the gutter', 'Torn sticker']]);
    o.reply = [['narr', 'Everyone is ready to wrap it up. You walk the edge of the scene one more time, slowly.'], ['narr', 'There: ' + F[0] + '. Nobody looked twice at it.'], [who, '...I didn\'t think anyone would see that.']];
    o.fx = () => { base.fx && base.fx(); spend('observe'); S.insight = (S.insight || 0) + 2; try { (S.evid = S.evid || []).push({ k: F[1], at: c.where || '', sh: shNow(), sig: 1 }); } catch (e) {} try { H.CASE && H.CASE.note('Second look at ' + (c.where || 'the scene') + ': ' + F[0] + '.'); } catch (e) {} H.award(25, 'Second look'); H.saveS(); }; }
  else if (k === 'drive') { o.reply = [['narr', 'You stop the cruiser at an angle a car length back, wheels turned away, every light on. Traffic bends around you before anyone steps out.'], [who, '(exhales) Okay. Nobody\'s going to hit us now.']];
    o.fx = () => { base.fx && base.fx(); spend('drive'); try { p.blockTrust(1); } catch (e) {} H.stat('sceneShield'); H.award(25, 'Shield the scene'); H.saveS(); }; }
  else { o.reply = [['narr', 'You say each step before you take it: who you are, why you\'re here, what happens next and how long it takes.'], [who, '(nods along) Okay. That\'s fair. Thanks for telling me what you\'re doing.'], ['narr', 'It goes quick, and nobody argues.']];
    o.fx = () => { base.fx && base.fx(); spend('enforce'); try { p.blockTrust(1); } catch (e) {} S.sigRoll = { sh: shNow() + 1, where: c.where || '' }; H.award(25, 'Exact procedure'); H.saveS(); }; }
  return o; }
function spend(k) { const S = H.S; S.sigM = { sh: shNow(), k }; H.stat('sig_' + k); H.stat('sigUsed'); H.beep(988, .08, 'triangle', .04); setTimeout(() => H.beep(1319, .12, 'triangle', .04), 90); try { H.PREM.buzz('ok'); } catch (e) {} H.banner(k === 'talk' ? '💬' : k === 'observe' ? '👀' : k === 'drive' ? '🚓' : '📋', SIG[k].name, 'Your signature move. Back next shift.'); }
// the next roll call reads out an exact procedure (the sergeant's word, standing)
export function rollLine() { if (!H) return null; const S = H.S, R = S.sigRoll; if (!R || R.sh > shNow()) return null; S.sigRoll = null; H.stat('sigRoll'); try { pc().COND.bump(1); } catch (e) {} H.saveS(); setTimeout(() => H.award(10, 'the sergeant read out your procedure'), 1500);
  return ['The sergeant', 'Last shift, ' + (S.cs || 'our cadet') + ' walked a person at ' + (R.where || 'a call') + ' through every step, out loud. Nobody argued.', 'Exact procedure, read at roll call: +1 standing, +10 RP']; }

let CSS = false;
function css() { if (CSS) return; CSS = true; const s = document.createElement('style'); s.textContent =
  '.c14G{position:fixed;inset:0;z-index:62;display:flex;align-items:center;justify-content:center;background:#020617cc;opacity:0;transition:opacity .22s}.c14G.in{opacity:1}' +
  '.c14P{color:#e5e7eb;font:15px "Meridian Text",system-ui,sans-serif}.c14In{animation:c14Up .28s ease-out}@keyframes c14Up{from{opacity:0;transform:translateY(10px)}}' +
  '.c14P small.k{color:#f5b800;letter-spacing:.08em;font-size:.72rem}.c14P h3{margin:2px 0 8px;font:700 1.12rem Meridian,system-ui}' +
  '.c14Form{position:relative;background:#f4efe1;color:#1f2937;border-radius:8px;padding:10px 12px 8px;box-shadow:inset 0 0 0 1px #d6ccb0}.c14Form p{display:flex;justify-content:space-between;margin:0 0 3px;font-size:.84rem;border-bottom:1px dashed #cdbf98}.c14Form b{font-weight:700}' +
  '.c14Sig{display:block;width:70%;height:46px;margin:4px 0 0}.c14Sig path{fill:none;stroke:#1e3a8a;stroke-width:2;stroke-linecap:round;stroke-dasharray:420;stroke-dashoffset:420;animation:c14Sign 1.1s .35s ease-out forwards}' +
  '.c14Who{display:block;font-size:.72rem;color:#6b5f45;border-top:1px solid #8a7d5c;width:70%;padding-top:2px}' +
  '.c14Stamp{position:absolute;right:12px;bottom:12px;font:700 1.1rem Meridian,system-ui;letter-spacing:.12em;color:#b91c1c;border:3px solid #b91c1c;border-radius:6px;padding:2px 8px;transform:rotate(-12deg);opacity:0;animation:c14Stamp .3s 1.3s cubic-bezier(.2,1.6,.4,1) forwards}' +
  '.c14Say{margin:10px 0 6px;font-size:.9rem;color:#fde68a}.c14Rows p{margin:0 0 4px;font-size:.84rem;color:#cbd5e1}.c14Rows p:first-child{color:#86efac;font-weight:700}' +
  '.c14Act{display:flex;justify-content:flex-end;margin-top:8px}.c14Act button{font:inherit;font-weight:700;padding:9px 16px;border-radius:10px;border:0;background:#f5b800;color:#0b1630;min-height:42px}' +
  '@keyframes c14Sign{to{stroke-dashoffset:0}}@keyframes c14Stamp{from{opacity:0;transform:rotate(-12deg) scale(2.2)}to{opacity:.9;transform:rotate(-12deg) scale(1)}}' +
  '.c14Rib p{display:flex;align-items:center;gap:8px;margin:4px 0}.c14Rib span{color:#a5b0c7;font-size:.82rem}.c14IdR small{color:#a5b0c7}' +
  '@media (prefers-reduced-motion:reduce){.c14P *{animation:none!important}.c14Sig path{stroke-dashoffset:0}.c14Stamp{opacity:.9}}';
  document.head.appendChild(s); }

let C15 = null; export const c15 = () => C15;
export function install(h) { H = h; unlock(); import('./career15.js').then((m) => { C15 = m.install(h); }).catch(() => {}); /* 159, 163, 166 */ import('./career16.js').then((m) => m.install(h)).catch(() => {}); /* 143, 144, 145 */ const w = pc().WV && pc().WV(); if (w && w.on) { w.on('accept', (c) => { try { onAccept(c); } catch (e) {} }); w.on('call', (c, res) => { try { onCall(c, res); } catch (e) {} }); w.on('end', () => { try { return ribEnd(); } catch (e) { return ''; } }); } return { tick, gen, onAccept, pathRow, ribMark, ribId, rollLine, riding, c15: () => C15 }; }

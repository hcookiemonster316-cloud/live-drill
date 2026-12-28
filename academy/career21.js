// Career and progression, part nine (mech-p, 2026-12-26). Lazy: loaded by career20.js. The weave's events, a hook on
// MB.gen (through career18's slot) and one delegated click; nothing per frame.
//
// Item 162, field training officer for a classmate. From Squad Leader 2, before graduation, Castillo asks once whether
// you'll ride with Cadet Pike for a shift (a chip at the start of a shift; one prompt). On the next two calls that
// have the three ways, Pike asks which way to take and you coach him: the way that fits this person (builds.js BEST:
// calm by the book, nervous or angry talk it through, a liar look it over first). He plays it your way and the scene
// says how it went. Two coached calls end the ride: Pike's thanks, the Field Instructor ribbon (career14.js RIB), and
// explaining it counts as a review of that lesson's weakest fact (learn.js record). Reads the call's person and the
// fact record; feeds the ribbons, recall and RP.
//
// Item 164, the tier's capstone call. At the tenth rank of a tier, dispatch sends one capstone call: a hard call
// from the tier's district, said on the air as the capstone. Clear it with every question right and it's passed: 60
// RP, standing +2, a line in the career log (so the awards read it) and Castillo's word. Miss and
// it comes back next shift, never a fail. Reads the rank and the district's lessons; feeds the career log, standing
// and the promotion.
//
// Item 165, a career track from Guide. At Guide, Castillo asks which way your late game goes: patrol supervisor,
// investigations or community policing. Each leans the call mix (MB.ptLean multiplies by it) and pays its own way
// (supervisor: hot calls and backup pay +5 RP; investigations: thefts and suspicious calls give insight; community:
// neighborhood calls lift block trust). Switch any time from Your Path. Reads the rank and the call; feeds dispatch.
import { MB } from './mechb.js';
import { BEST } from './builds.js';

const pc = () => (typeof window !== 'undefined' && window.__pc) || {};
const shNow = () => (pc().MEM ? pc().MEM.shiftNo : 0);
const E = (x) => String(x == null ? '' : x).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const rnd = (a) => a[(Math.random() * a.length) | 0];
const buzz = (k) => { try { H.PREM.buzz(k); } catch (e) {} };
let H = null;
const beat = (fn, o) => H.PACE.beat(() => { try { fn(); } catch (e) {} }, o || {});
const radio = (w, t) => { try { pc().radio(w, t); } catch (e) {} };
const rf = () => { const L = pc().L; return L && L.rankFull ? L.rankFull(H.S.xp || 0) : { tier: 0, sub: 1 }; };

// ------------------------------------------------------------------ 162: coach a classmate
const WAYS = { talk: ['"Talk it through. They\'re scared, not dangerous."', 'talk'], observe: ['"Look it over first. Something doesn\'t add up."', 'observe'], enforce: ['"Straight to it, by the book. They just want clear steps."', 'enforce'] };
const FT = () => (H.S.fto2 = H.S.fto2 || {});
export const canOffer = (S) => !S.graduated && !FT().done && !FT().sh && rf().tier >= 3 && (((S.stat || {}).shifts) || 0) >= 8 && (FT().off || -9) < shNow() - 3;
function offer() { const S = H.S; if (!canOffer(S)) return; FT().off = shNow(); H.saveS();
  beat(() => H.ackChip('🎓 Castillo: ride with Pike this shift?', () => { const F = FT(); F.sh = shNow(); F.n = 0; F.ok = 0; H.stat('ftoMateStart'); H.saveS(); radio('Sgt. Castillo', 'Pike\'s struggling. He rides with you today. Two calls: you coach, he does the talking. Don\'t do it for him.'); }), { after: 20, key: 'c21fto' }); }
const riding = () => FT().sh === shNow() && FT().n < 2 && !FT().done;
function genFto(c, lines) { if (!H || !riding() || !c || c.ops || c.deesc || c.pursuit || c.ftp || c.cap) return; const i = lines.findIndex((l) => l && l[0] === 'choice' && Array.isArray(l[1]) && l[1].filter((o) => o && o.wayName).length >= 3); if (i < 0) return;
  const want = BEST[(c.rules || {}).intent] || null, F = FT(), id = 'pike';
  const opts = Object.keys(WAYS).map((k) => ({ t: WAYS[k][0], keepT: 1, fx: () => { F.last = { k, ok: !want || want === k, les: c.les }; H.saveS(); }, reply: [[id, !want || want === k ? rnd(['Okay. Okay, yeah. I see it now.', 'That makes sense. I\'ll do that.']) : rnd(['You sure? Okay. Your call.', 'I... okay. I\'ll try it.'])]] })).sort(() => Math.random() - .5);
  lines.splice(i, 0, [id, rnd(['(quietly) I don\'t know which way to go with this one. What do I do?', '(under his breath) Help me out. Which way?'])], ['choice', opts, 'Pike is waiting on you. Coach him.']); c.ftoMate = 1; H.stat('ftoCoach'); }
function onCallFto(c, res) { if (!c || !c.ftoMate || !riding()) return; const F = FT(), L = F.last || {}; F.n++; if (L.ok) F.ok++; H.saveS();
  beat(() => radio('Cadet Pike', L.ok ? rnd(['That worked. That actually worked. Thanks.', 'They calmed right down. You called it.']) : rnd(['That went sideways. I think it was the wrong way for them.', 'Okay, that one didn\'t land. What would you have done?'])), { after: 3, key: 'c21ftoL' });
  if (F.n < 2) return; F.done = shNow(); H.stat('ftoMate'); review(L.les); H.saveS();
  beat(() => { H.award(F.ok >= 2 ? 50 : 30, 'Coached Pike through a shift'); radio('Sgt. Castillo', F.ok >= 2 ? 'Pike asked if he can ride with you again. That\'s the best review I can give you. Explaining it to him? That\'s you studying.' : 'Pike learned something today, and so did you. Explaining it counts as studying it.'); buzz('final'); }, { pay: true, any: true, after: 8, key: 'c21ftoE' }); }
function review(les) { try { const L = pc().L, S = H.S; if (!L || !L.allFacts) return; const fs = L.allFacts().filter((f) => les == null || f.les === les); const miss = fs.filter((f) => (S.fmiss || {})[f.id]); const f = (miss.length ? miss : fs)[0]; if (f) { L.record(S, { id: 'T' + f.id, fid: f.id, les: f.les }, true); H.stat('ftoReview'); } } catch (e) {} }

// ------------------------------------------------------------------ 164: the capstone call
const CAP = [['Cover requested: man with a bat', 1, 'Officer reports a man holding a bat and yelling at a neighbor. Officer is requesting cover. This one is your capstone.'], ['Person asleep in a running car', 2, 'Caller says a man has been slumped over the wheel for an hour with the engine running. Castillo is listening: your capstone.'], ['Customer keeps threatening an employee', 2, 'Manager says a former customer keeps coming back and telling a cashier she\'ll regret it. Capstone call: the sergeant is on the channel.'], ['Child called 911 and hung up', 2, 'Open line, a child\'s voice, then it disconnected. Callback goes to voicemail. Capstone: take your time and do it right.']];
const CP = () => (H.S.cap = H.S.cap || { done: {} });
export const capDue = () => { const r = rf(), C = CP(); return r.sub >= 10 && !C.done[r.tier] && r.tier < 9 && (H.S.calls || 0) >= 7; }; /* a hard call waits out day one (variety.js dayOneW: the seventh call opens the whole mix) */
function capTick() { const S = H.S, C = CP(), p = pc(), W = p.W; if (!capDue() || !W || C.sh === shNow() || (S.followCalls || []).some((f) => f.cap)) return; const lots = (W.lots || []).filter((l) => l.name && l.door); if (!lots.length) return;
  const k = CAP[(C.n || 0) % CAP.length], l = rnd(lots); C.sh = shNow(); C.title = k[0]; C.t = rf().tier; H.saveS(); (S.followCalls = S.followCalls || []).push({ did: W.did, sh: shNow(), x: l.door[0], y: l.door[1], title: k[0], prio: k[1], text: k[2], cap: 1 }); H.stat('capSent');
  beat(() => radio('Sgt. Castillo', 'Rank ' + rf().rank + '. Before you go up a tier, one call that tests all of it. Dispatch is sending it now. It\'s your capstone.'), { after: 2, key: 'c21cap' }); }
function onCallCap(c, res) { const C = CP(); if (!c || !C.title || c.title !== C.title || C.done[C.t]) return; const n = (res && res.n) || 0, right = (res && res.right) || 0, ok = n ? right >= n : true;
  if (!ok) { C.title = null; C.n = (C.n || 0) + 1; H.stat('capMiss'); H.saveS(); beat(() => radio('Sgt. Castillo', right + ' of ' + n + '. Close. It comes back next shift: the capstone waits for you, it doesn\'t fail you.'), { after: 4, key: 'c21capM' }); return; }
  C.done[C.t] = shNow(); C.title = null; C.last = { t: C.t, sh: shNow() }; H.stat('capPass'); try { pc().COND.bump(2); } catch (e) {} (H.S.carLog = H.S.carLog || []).push(['capstone', 'Capstone call passed: ' + (c.title || ''), shNow(), c.title || '']); H.saveS();
  beat(() => { H.award(60, 'Capstone call passed'); H.banner('🏁', 'Capstone passed', 'Every question right on the call that tests the tier. Standing +2.'); buzz('final'); [392, 523, 659, 784, 1047].forEach((f, i) => H.beep(f, .12, 'triangle', .04, i * .11)); radio('Sgt. Castillo', 'That\'s the tier. Clean. I\'ll say so when they pin the next one on you.'); }, { pay: true, any: true, after: 4, key: 'c21capP' }); }

// ------------------------------------------------------------------ 165: a career track from Guide
export const TRK = { sup: ['Patrol supervisor', '🧭', /cover|fight|weapon|bat\b|assist|backup|crash|officer/i, 'Hot calls and backup pay +5 RP'], inv: ['Investigations', '🔎', /theft|stolen|suspicious|burglar|missing|found|\bID\b|fraud/i, 'Thefts and suspicious calls give insight +1'], com: ['Community policing', '🤝', /neighbor|noise|loiter|welfare|family|shelter|kids|school|complain/i, 'Neighborhood calls lift block trust'] };
const TIER_AT = 5; /* Guide */
export function trackLean(c) { const k = H && H.S.track2, T = TRK[k]; if (!T || !c) return 1; return T[2].test(c[0] + ' ' + (c[3] || '')) ? 1.4 : 1; }
function trackOffer() { const S = H.S; if (S.track2 || rf().tier < TIER_AT || (S.trkOff || -9) > shNow() - 4) return; S.trkOff = shNow(); H.saveS(); beat(() => H.ackChip('🧭 Castillo: pick your track', () => trackPick()), { after: 25, key: 'c21trk' }); }
export function trackPick() { const p = pc(), S = H.S; css(); H.stat('trackOpen');
  p.openModal('<div class="sceneHead"><b>YOUR TRACK · GUIDE</b><h2>Where does your career go?</h2><p>Castillo: "You lead now. Pick what kind of work fills your shift. You can change your mind any time."</p></div><div class="c21T">' + Object.keys(TRK).map((k) => '<button type="button" data-trk="' + k + '" class="' + (S.track2 === k ? 'on' : '') + '"><i>' + TRK[k][1] + '</i><b>' + E(TRK[k][0]) + '</b><small>' + E(TRK[k][3]) + '; dispatch leans that way.</small></button>').join('') + '</div><div class="qAct"><button type="button" class="ghost" id="mClose">Not now</button></div>');
  const cl = document.getElementById('mClose'); if (cl) cl.onclick = () => p.closeModal(); }
function setTrack(k) { const S = H.S, was = S.track2; if (!TRK[k]) return; S.track2 = k; H.stat('trackSet'); if (!was) (S.carLog = S.carLog || []).push(['title', 'Track: ' + TRK[k][0], shNow(), '']); H.saveS(); try { pc().closeModal(); } catch (e) {}
  H.banner(TRK[k][1], 'Track: ' + TRK[k][0], TRK[k][3] + '. Switch any time from Your Path.'); buzz('ok'); H.beep(660, .08, 'triangle', .035); radio('Dispatch', was ? 'Copy, ' + (S.cs || 'unit') + ': ' + TRK[k][0].toLowerCase() + ' now. I\'ll route them that way.' : 'Copy, ' + (S.cs || 'unit') + '. ' + TRK[k][0] + '. I\'ll route them that way.'); }
function onCallTrack(c) { const k = H.S.track2, T = TRK[k]; if (!T || !c || !T[2].test((c.title || '') + ' ' + (c.text || ''))) return; H.stat('trackPay');
  if (k === 'sup') beat(() => H.award(5, 'Patrol supervisor: you ran it'), { pay: true, any: true, after: 5 });
  else if (k === 'inv') { H.S.insight = (H.S.insight | 0) + 1; H.saveS(); beat(() => H.award(3, 'Investigations: insight +1'), { pay: true, any: true, after: 5 }); }
  else { try { pc().blockTrust(1); } catch (e) {} beat(() => H.award(3, 'Community policing: the block noticed'), { pay: true, any: true, after: 5 }); } }
export function trackRow() { if (!H || rf().tier < TIER_AT) return ''; const k = H.S.track2; css(); return '<div class="c21Row"><small>🧭 YOUR TRACK</small><p>' + (k ? '<b>' + E(TRK[k][0]) + '</b> · ' + E(TRK[k][3]) : 'Not picked yet. Pick the work that fills your shift.') + '</p><button type="button" class="ghost" data-trkopen="1">' + (k ? 'Switch track' : 'Pick a track') + '</button></div>'; }

let CSS = false;
function css() { if (CSS || typeof document === 'undefined') return; CSS = true; const s = document.createElement('style'); s.textContent =
  '.c21T{display:grid;gap:7px;margin:0 0 8px}.c21T button{display:grid;grid-template-columns:28px 1fr;column-gap:8px;text-align:left;font:inherit;padding:10px;border-radius:10px;border:1px solid #334155;background:#111a2e;color:#e5e7eb}.c21T button.on{border-color:#f5b800}.c21T i{font-style:normal;grid-row:span 2;font-size:1.3rem}.c21T small{color:#a5b0c7;font-size:.78rem}' +
  '.c21Row{margin:8px 0;padding:9px 11px;border-radius:10px;background:#13244a;border:1px solid #f5b80066}.c21Row small{color:#f5b800;letter-spacing:.08em;font-size:.7rem}.c21Row p{margin:4px 0;font-size:.86rem}'; document.head.appendChild(s); }

export function install(h) { H = h; import('./career22.js').then((m) => m.install(h)).catch(() => {}); /* 156 */
  const lean0 = MB.ptLean; MB.ptLean = (c) => (lean0 ? lean0(c) : 1) * trackLean(c); /* the track leans the call mix beside the partner (career19.js) */
  const g18 = MB.c18gen; MB.c18gen = (c, l, cid) => { if (g18) g18(c, l, cid); try { genFto(c, l); } catch (e) {} };
  const mr = MB.mentorRow; MB.mentorRow = () => (mr ? mr() : '') + trackRow(); Object.assign(MB, { trackPick, capDue });
  document.addEventListener('click', (e) => { const t = e.target && e.target.closest; if (!t) return; const a = e.target.closest('[data-trk]'), o = e.target.closest('[data-trkopen]'); if (a) { e.stopPropagation(); setTrack(a.dataset.trk); } else if (o) { e.stopPropagation(); trackPick(); } }, true);
  const w = pc().WV && pc().WV(); if (w && w.on) { w.on('shift', () => { try { offer(); trackOffer(); } catch (e) {} }); w.on('call', (c, res) => { try { onCallFto(c, res); onCallCap(c, res); onCallTrack(c); capTick(); } catch (e) {} }); }
  setInterval(() => { try { capTick(); } catch (e) {} }, 5000);
  return { genFto, onCallFto, onCallCap, capTick, setTrack, trackLean, review }; }

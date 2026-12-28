// Sim rounds against the class (mechanics 277, 293, 294, 296; Mech-Z 2026-12-27). Lazy: loaded by the judgment
// simulator's end card (judge.js), so it costs nothing until a sim round is over.
//
// 277, same scenario, two cadets: when you finish a scenario, a classmate has run the same one. One button on the end
// card opens the split screen: your choice and theirs, beat by beat, the points for each, and where you split, the
// reason the better choice was better (the rule from the chapter). The better policy score wins the round: 10 RP and
// +1 trust with them; an even round is 5 RP. Never a harm score: it is the review board's points, nothing else.
// 293, fair matchmaking by facts: the classmate you face is the one whose fact count is nearest yours (their count
// grows with the shifts, each at their own pace), so the round is close and winnable; the end card says why it's them.
// 294, quick lines only: after the round you answer with one of three quick lines, never free text; they answer in
// their own voice (the "show me" line names the beat you split on and the rule). Answering is +1 trust, once a round.
// 296, rematch with the rival: Cadet Vance runs every scenario too (he's first in the class). When his score beats
// yours his name stays on the screen, and the sim room's next invite is the rematch on that scenario (mechb.js). Beat
// his score and he talks to you differently (his line follows how many you've taken from him and whether you've met
// his father's story), 25 RP, and his journal page (castbook.js) gets its arc.
//
// Loop: learning as play -> your career grows, with the class. Reads the simulator's scenarios and your picks, the
// facts you know (matchmaking) and Vance's arc (S.side.vance3); feeds RP, classmate trust (S.npc, the Friends board),
// the sim record (S.jsim) and Vance's page. Cheap: built once per round, static markup, no loop.
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[m]);
// the class (same people as classmates.js; how many facts each knows grows with the shifts, each at their own pace) and
// what each tends to get wrong when they do: Pike goes in fast, Navarro waits for more, Mbeki holds distance, Tremblay
// talks on the radio first
export const CLASS = [
  { id: 'pike', n: 'Cadet Pike', base: 4, rate: 2.4, bias: /Draw|Close|Chase|Fire|Walk straight|Leave cover|Step/ },
  { id: 'navarro', n: 'Cadet Navarro', base: 12, rate: 3.1, bias: /Wait|Let him|statement|Keep talking|Tell him/ },
  { id: 'mbeki', n: 'Cadet Mbeki', base: 2, rate: 1.9, bias: /Hold|distance|cover|Back|out of sight/ },
  { id: 'tremblay', n: 'Cadet Tremblay', base: 7, rate: 2.6, bias: /radio|Order|order|broadcast/ }];
const QL = ['Good round.', 'Show me where we split.', 'Same time next week.'];
// their answers to the first and third quick line: [they won, they lost or it was even]
const REPLY = {
  pike: [['Good round. Told you I\'d get there first.', 'Good round. Don\'t tell Navarro.'], ['Next week. Bring something better.', 'Next week. I\'m getting that one back.']],
  navarro: [['Good round. I wrote down where we split.', 'Good round. That one\'s going on my cards.'], ['Same time. I\'ll bring the notes.', 'Same time. I\'ll have studied.']],
  mbeki: [['Good round. I just kept my distance.', 'Good round. My hands were shaking on the first one.'], ['Next week. Same seat.', 'Next week. I\'ll breathe first.']],
  tremblay: [['Good round. Logged it: you, me, the score.', 'Good round. I timed you, too. You were faster.'], ['Next week. Same frequency.', 'Next week. I\'m keeping the log.']],
  vance: [['Good round? I won. That\'s the round.', 'Yeah. Good round. Don\'t make it weird.'], ['Whenever. It\'ll go the same.', 'Next week. I want it back.']] };
// Vance after a rematch: [lost to you once, twice or more, after his father's story] and when he holds his score
const VANCE = { beat1: 'Fine. Fine. Run it again next week. I want that back.', beat2: 'Twice. Okay. You actually read the chapter.', beatArc: 'You took it from me. Dad would\'ve liked that answer. Don\'t tell anyone I said that.',
  held: 'Still mine. Come back when you\'ve read it twice.', tie: 'Tie. I hate ties. We go again.' };
const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const rng = (seed) => { let a = seed || 1; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const known = (S) => Object.keys(S.facts || {}).length;
export const factsOf = (m, sh) => Math.round(m.base + m.rate * Math.max(0, sh));
// 293: the classmate nearest your fact count; a tie goes to the one you faced longest ago
export function match(S, sh) { const me = known(S), R = (S.jsim && S.jsim.vs) || {}; return CLASS.slice().sort((a, b) => Math.abs(factsOf(a, sh) - me) - Math.abs(factsOf(b, sh) - me) || ((R[a.id] || {}).sh || -1) - ((R[b.id] || {}).sh || -1))[0]; }
// how a cadet runs the scenario: a skill (how often the best choice) from their facts against yours, and their own
// kind of mistake. Seeded by scenario, cadet and shift, so a round replays the same.
export function runAs(sim, who, skill, seed) { const r = rng(seed); return sim.beats.map(([, opts]) => { const best = opts.map((o, i) => i).filter((i) => opts[i][1] === 2), mid = opts.map((o, i) => i).filter((i) => opts[i][1] === 1), bad = opts.map((o, i) => i).filter((i) => opts[i][1] === 0), x = r();
  const pick = (L) => { const b = who.bias ? L.filter((i) => who.bias.test(opts[i][0])) : []; return (b.length ? b : L)[Math.floor(r() * (b.length ? b : L).length)]; };
  return x < skill && best.length ? best[0] : x < skill + (1 - skill) * .65 && mid.length ? pick(mid) : bad.length ? pick(bad) : pick(mid.length ? mid : best); }); }
let cssOn = false;
function css() { if (cssOn) return; cssOn = true; const c = document.createElement('style'); c.textContent = '.svGrid{display:grid;grid-template-columns:1fr 1fr;gap:6px 10px;margin:6px 0 4px}.svGrid>b{font:600 .76rem/1.2 "Meridian Text",sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#a5b0c7}.svGrid>b.svWin{color:#f5b800}.svBeat{grid-column:1/-1;margin:6px 0 0;font-size:.8rem;color:#a5b0c7;line-height:1.3}' +
  '.svC{display:block;padding:7px 8px;border-radius:8px;background:#13244a;font-size:.84rem;line-height:1.3;border-left:3px solid #6b7280}.svC i{display:block;font-style:normal;font-size:.76rem;color:#a5b0c7;margin-top:3px}.svC.p2{border-left-color:#22c55e}.svC.p1{border-left-color:#f5b800}.svC.p0{border-left-color:#ef4444}.svWhy{grid-column:1/-1;font-size:.8rem;color:#eef2fa;background:rgba(245,184,0,.1);border-left:3px solid #f5b800;border-radius:8px;padding:6px 8px;line-height:1.35}' +
  '.svRes{font:700 1rem/1.3 Meridian,sans-serif;margin:8px 0 2px}.svMm{font-size:.78rem;color:#a5b0c7;margin:0 0 6px}.svQ{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.svQ button{flex:1 1 30%;min-height:44px;font-size:.84rem;background:#13244a;color:#eef2fa;border:1px solid rgba(245,184,0,.45);border-radius:10px;padding:6px 8px;cursor:pointer}.svQ button.sel{background:#f5b800;color:#0b1630}.svQ button:disabled:not(.sel){opacity:.5}.svSay{margin:8px 0 0;font-size:.88rem;line-height:1.4}.svSay b{color:#f5b800}.svRe{color:#f5b800;font-size:.82rem;margin:4px 0 0}.svScrim>div{display:flex;flex-direction:column;gap:6px}'; document.head.appendChild(c); }
const label = (p) => p === 2 ? '2 points' : p === 1 ? '1 point' : '0 points';
// the end card of a sim round: one button (the comparison), or straight to the rematch's split screen
export function endCard(H, sim, log, el, pts, max) { const S = H.S, J = (S.jsim = S.jsim || { best: {} }), sh = (window.__pc && window.__pc.MEM && window.__pc.MEM.shiftNo) || 0; css();
  J.v = J.v || {}; J.vs = J.vs || {}; const rematch = J.re === sim.id;
  if (J.v[sim.id] == null) J.v[sim.id] = Math.max(1, max - (hash(sim.id + (S.cs || '')) % 2)); /* Vance's score on this scenario, set the first time you run it: full marks or one off */
  const act = el.querySelector('.ggAct');
  if (!rematch && J.v[sim.id] > pts && !J.re) { J.re = sim.id; H.saveS(); const p = document.createElement('p'); p.className = 'svRe'; p.textContent = 'Cadet Vance: ' + J.v[sim.id] + ' of ' + max + ' on this one. His name stays on the screen.'; el.querySelector('.qBody').appendChild(p); }
  if (!rematch && (J.n || 0) >= 3 && (J.n || 0) % 3 === 0) { const b2 = document.createElement('button'); b2.type = 'button'; b2.className = 'svGo'; b2.textContent = 'Scrimmage: Class 26-11 ran it too'; act.insertBefore(b2, act.firstChild); b2.onclick = () => { b2.remove(); scrim(H, sim, log, el, pts, max, sh); }; return; } /* item 287: every third round, the class against the class */
  const opp = rematch ? { id: 'vance', n: 'Cadet Vance' } : match(S, sh);
  const b = document.createElement('button'); b.type = 'button'; b.className = 'svGo'; b.textContent = rematch ? 'See Vance\'s run' : 'Compare with ' + opp.n; act.insertBefore(b, act.firstChild);
  b.onclick = () => { b.remove(); split(H, sim, log, el, pts, max, opp, rematch, sh); }; }
function split(H, sim, log, el, pts, max, opp, rematch, sh) { const S = H.S, J = S.jsim, me = known(S), body = el.querySelector('.qBody');
  const picks = rematch ? (() => { const tgt = J.v[sim.id], r = runAs(sim, {}, 1, hash(sim.id + 'vance')); let tot = r.reduce((a, j, k) => a + sim.beats[k][1][j][1], 0); for (let k = sim.beats.length - 1; k >= 0 && tot > tgt; k--) { const o = sim.beats[k][1], j = o.findIndex((x) => x[1] === 1); if (j >= 0 && o[r[k]][1] === 2) { r[k] = j; tot--; } } return r; })() /* his run matches his score */
    : runAs(sim, opp, Math.max(.35, Math.min(.9, .62 + (factsOf(opp, sh) - me) / 40)), hash(sim.id + opp.id + sh));
  const their = picks.map((j, k) => sim.beats[k][1][j]), tp = their.reduce((a, o) => a + o[1], 0), win = pts > tp ? 1 : pts < tp ? -1 : 0, short = (t) => t.length > 64 ? t.slice(0, 62).replace(/\s+\S*$/, '') + '…' : t;
  let firstSplit = -1; const rows = sim.beats.map(([see], k) => { const a = log[k], o = their[k], diff = a[0] !== o[0]; if (diff && firstSplit < 0 && a[1] !== o[1]) firstSplit = k;
    return '<p class="svBeat">' + (k + 1) + '. ' + esc(short(see)) + '</p><span class="svC p' + a[1] + '">' + esc(a[0]) + '<i>' + label(a[1]) + '</i></span><span class="svC p' + o[1] + '">' + esc(o[0]) + '<i>' + label(o[1]) + '</i></span>' + (diff && a[1] !== o[1] ? '<p class="svWhy">' + esc((a[1] > o[1] ? a : o)[3]) + '</p>' : ''); }).join('');
  const nm = opp.n.replace(/^Cadet /, ''), res = win > 0 ? 'You take the round, ' + pts + ' to ' + tp : win < 0 ? nm + ' takes the round, ' + tp + ' to ' + pts : 'Dead even, ' + pts + ' to ' + tp;
  const mm = rematch ? 'The rematch: his score on the screen since last time.' : 'Matched by what you know: ' + nm + ' has about ' + factsOf(opp, sh) + ' facts down, you have ' + me + '.';
  body.innerHTML = '<p class="svRes">' + esc(res) + '</p><p class="svMm">' + esc(mm) + '</p><div class="svGrid"><b' + (win > 0 ? ' class="svWin"' : '') + '>You · ' + pts + '</b><b' + (win < 0 ? ' class="svWin"' : '') + '>' + esc(nm) + ' · ' + tp + '</b>' + rows + '</div><div class="svOut"></div><div class="svQ">' + QL.map((q, i) => '<button type="button" data-ql="' + i + '">' + esc(q) + '</button>').join('') + '</div>';
  // the payoff, right where the score is
  const out = body.querySelector('.svOut'), R = (J.vs[opp.id] = J.vs[opp.id] || { w: 0, l: 0 }); R.sh = sh; let rp = 0, line = '';
  if (rematch) { if (win > 0) { J.vw = (J.vw || 0) + 1; J.re = null; rp = 25; line = ((S.side || {}).vance3 || 0) >= 1 ? VANCE.beatArc : J.vw >= 2 ? VANCE.beat2 : VANCE.beat1; H.stat('vanceRematch'); } else line = win < 0 ? VANCE.held : VANCE.tie; }
  else { if (win > 0) { R.w++; rp = 10; trust(S, opp.id); } else if (win === 0) rp = 5; else R.l++; H.stat('simVs'); if (win > 0) H.stat('simVsWin'); }
  H.saveS(); if (line) out.innerHTML = '<p class="svSay"><b>Cadet Vance:</b> ' + esc(line) + '</p>';
  if (rp) { H.award(rp, rematch ? 'sim room: rematch with Vance' : 'sim round: ' + opp.n); }
  try { H.PREM.buzz(win > 0 ? 'moment' : 'confirm'); } catch (e) {} H.beep(win > 0 ? 784 : 523, .1, 'triangle', .04); if (win > 0) setTimeout(() => H.beep(1047, .12, 'triangle', .04), 110);
  // 294: quick lines only; they answer in their own voice
  body.querySelectorAll('[data-ql]').forEach((q) => q.onclick = () => { const i = +q.dataset.ql, they = win < 0 ? 0 : 1, rp2 = REPLY[opp.id] || REPLY.pike;
    const say = i === 1 ? (firstSplit < 0 ? 'We ran it the same where it counted. Nothing to show.' : ((k, mineB) => 'Beat ' + (k + 1) + '. ' + (mineB ? 'You had it: ' : 'I went with ') + lc(mineB ? log[k][0] : their[k][0]) + '. ' + first((mineB ? log[k] : their[k])[3]))(firstSplit, log[firstSplit][1] > their[firstSplit][1])) : rp2[i ? 1 : 0][they];
    body.querySelectorAll('[data-ql]').forEach((x) => { x.disabled = true; }); q.classList.add('sel'); const p = document.createElement('p'); p.className = 'svSay'; p.innerHTML = '<b>' + esc(opp.n) + ':</b> ' + esc(say); body.querySelector('.svQ').after(p);
    if (!rematch && !body.dataset.tr) { body.dataset.tr = 1; trust(S, opp.id); H.saveS(); } H.stat('simQuick'); try { H.PREM.buzz('touch'); } catch (e) {} H.beep(659, .05, 'triangle', .03); }); }
// 287, squad scrimmage (solo: the class as the squad): every third sim round your class runs it against Class 26-11,
// three cadets a side, the same scenario in turns. You and the two classmates nearest your fact count against three of
// theirs. The higher total wins the class cup (S.jsim.cup, on your ID card line): 15 RP and +1 trust with both
// teammates; a loss shows which beat cost the class. Sim rounds, review-board points only.
const RIVAL = [{ id: 'ortiz', n: 'Cadet Ortiz', bias: /Draw|Fire|Close/ }, { id: 'bell', n: 'Cadet Bell', bias: /Wait|Keep talking/ }, { id: 'hanley', n: 'Cadet Hanley', bias: /Order|radio/ }];
function scrim(H, sim, log, el, pts, max, sh) { const S = H.S, J = S.jsim, me = known(S), body = el.querySelector('.qBody'), mates = CLASS.slice().sort((a, b) => Math.abs(factsOf(a, sh) - me) - Math.abs(factsOf(b, sh) - me)).slice(0, 2);
  const run = (c, sk) => { const r = runAs(sim, c, sk, hash(sim.id + c.id + sh)); return { c, r, t: r.reduce((a, j, k) => a + sim.beats[k][1][j][1], 0) }; };
  const ours = [{ c: { id: 'you', n: 'You' }, r: null, t: pts }].concat(mates.map((m) => run(m, Math.max(.4, Math.min(.88, .62 + (factsOf(m, sh) - me) / 40))))), theirs = RIVAL.map((c, i) => run(c, .55 + i * .08 + (sh % 3) * .03));
  const A = ours.reduce((a, x) => a + x.t, 0), B = theirs.reduce((a, x) => a + x.t, 0), win = A > B ? 1 : A < B ? -1 : 0;
  const lost = sim.beats.map((b, k) => ours.filter((x) => x.r).reduce((a, x) => a + (2 - sim.beats[k][1][x.r[k]][1]), 2 - log[k][1])), worst = lost.indexOf(Math.max(...lost));
  const col = (L, nm, tot, w) => '<div><b' + (w ? ' class="svWin"' : '') + '>' + esc(nm) + ' · ' + tot + '</b>' + L.map((x) => '<span class="svC p' + (x.t >= max ? 2 : x.t >= max / 2 ? 1 : 0) + '">' + esc(x.c.n) + '<i>' + x.t + ' of ' + max + '</i></span>').join('') + '</div>';
  body.innerHTML = '<p class="svRes">' + esc(win > 0 ? 'Class 26-10 takes the cup, ' + A + ' to ' + B : win < 0 ? 'Class 26-11 takes it, ' + B + ' to ' + A : 'Dead even, ' + A + ' to ' + B + '. The cup stays put.') + '</p><p class="svMm">Same scenario, three cadets a side, review-board points only.</p><div class="svGrid svScrim">' + col(ours, 'Class 26-10', A, win > 0) + col(theirs, 'Class 26-11', B, win < 0) + '</div>' +
    (lost[worst] > 0 ? '<p class="svWhy">Beat ' + (worst + 1) + ' cost the class most. ' + esc(sim.beats[worst][1].find((o) => o[1] === 2)[3]) + '</p>' : '');
  H.stat('scrim'); if (win > 0) { J.cup = (J.cup || 0) + 1; mates.forEach((m) => trust(S, m.id)); H.stat('scrimWin'); try { H.award(15, 'class scrimmage: the cup'); } catch (e) {} } H.saveS();
  try { H.PREM.buzz(win > 0 ? 'moment' : 'confirm'); } catch (e) {} H.beep(win > 0 ? 784 : 523, .1, 'triangle', .04); if (win > 0) setTimeout(() => H.beep(1047, .12, 'triangle', .04), 110); }
const lc = (t) => t.charAt(0).toLowerCase() + t.slice(1), first = (t) => (t.match(/^[^.:]*[.:]/) || [t])[0].replace(/:$/, '.');
const trust = (S, id) => { const N = (S.npc = S.npc || {}); N[id] = Math.min(6, (N[id] || 0) + 1); };
// his journal page (castbook.js adds it at install): his arc is the rematch
export const VANCE_SHEET = { id: 'vance', name: 'Cadet Devin Vance', icon: '🎖️', how: 'take his challenges and the sim room',
    want: ['To be first in the class. Every week, at everything.', (S) => (S.side || {}).vance1 != null || ((S.jsim || {}).n || 0) >= 1],
    flaw: ['Can\'t stand losing, so he never asks for help where anyone can see.', (S) => (S.side || {}).vance2 != null || ((S.jsim || {}).vw || 0) >= 1],
    secret: ['His father worked River Stadium detail for twenty years and died in Vance\'s first academy year. Being first is how he keeps up with him.', (S) => ((S.side || {}).vance3 || 0) >= 1],
    arc: ['The sim room rematch: his score on the screen, and whether you take it from him.', (S) => ((S.jsim || {}).vw || 0) + ((S.vfc || {}).w || 0) >= 1, (S) => ((S.jsim || {}).vw || 0) + ((S.vfc || {}).w || 0) >= 2 ? 'You beat him twice now. He stopped pretending he doesn\'t study.' : 'You beat him once. He wants it back.'] };

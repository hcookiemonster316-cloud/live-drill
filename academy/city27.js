// The city remembers, part two (mechanics 500, mech-s, 2026-12-26). Lazy: loaded by city26.js. One 3-second look at
// the block you stand on (only while the street is yours), the weave's call-end event, the trust map's own click, and
// one hook on MB.gen (the unscripted call's lines); nothing per frame.
//
// Item 179, trust perks on the map. Tap a block on the Community Trust map and it says what that block gives you now
// and what it gives at the next step: +3 a doorbell camera for your registry (mechb.js camOffer), +5 the neighbors tip
// you off (on a call there a neighbor says how the person is, and the way that fits them wears your read mark), +7 the
// block's phone tree (item 184). Cells that give you something wear a small gold mark. Reads block trust and the camera
// registry; feeds the call's read and its questions, so trust is a set of tools you can plan a patrol around.
//
// Item 184, the city's thanks are tools. The first time a block reaches +7, someone from it catches you after a call
// with a thank-you you can use: their phone tree. On calls there (and the blocks beside it), the neighbors have already
// told you what they saw, so the first question loses one wrong answer. Reads block trust and the call's end; feeds the
// call's questions and the map.
//
// Item 185, repair a bad reputation. A block at -2 or worse shows on the map why (the call that went badly there, the
// mistake you made on it, the shift you parked on it) and two ways back: walk onto it between calls and ask at a door
// what went wrong (a short talk: owning it and explaining it both work, getting defensive doesn't), or work a clean
// call there (each one pays an extra +1 and says so). No dead ends: every red block has a way back. Reads block trust
// and what lowered it (approach.js mistakes, scene endings, city26.js's watched block); feeds block trust and RP.
//
// Item 177, adopt a block. Once a season (the real-date chapter, seasons.js), tap a block on the trust map and adopt it.
// It wears a house mark on the map, its info says how its trust has moved and how many calls you've worked there since,
// and when the season turns it pays: 10 RP for every point of trust it gained (up to 60, with its block captain's word
// on the radio), or a word about trying again if it slid. Reads block trust, the season and the call's end; feeds RP,
// the radio and the map.
//
// Loop: the city remembers -> your next call there is easier. Each piece reads block trust and feeds a call or the map.
import { MB } from './mechb.js';

const pc = () => (typeof window !== 'undefined' && window.__pc) || {};
const shNow = () => (pc().MEM ? pc().MEM.shiftNo : 0);
const E = (x) => String(x == null ? '' : x).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const shuf = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
let H = null, TK = null;
const X = () => (H.S.c27 = H.S.c27 || { why: {}, ask: {}, tree: {}, thx: {} });
const beat = (fn, o) => H.PACE.beat(() => { try { fn(); } catch (e) {} }, o || {});
const blk = (x, y) => Math.floor((x - 2) / 11) + ',' + Math.floor((y - 2) / 11);
const didNow = () => (pc().W || {}).did;
const bt = (did, k) => ((((H.S.btrust || {})[did]) || {})[k]) || 0;
function bump(did, k, n) { const S = H.S; S.btrust = S.btrust || {}; const d = (S.btrust[did] = S.btrust[did] || {}); d[k] = Math.max(-10, Math.min(10, (d[k] || 0) + n)); }
const near = (D, k) => { if (!D) return null; const [x, y] = k.split(',').map(Number); for (const q in D) { const [a, b] = q.split(',').map(Number); if (Math.abs(a - x) <= 1 && Math.abs(b - y) <= 1) return D[q]; } return null; };
// the read the neighbors give you, by how the person is (the same fit as the game's intent read)
const BEST = { calm: 'enforce', nervous: 'talk', angry: 'talk', lying: 'observe' };
const TIP = { calm: ['A neighbor on the steps: "They\'re fine, they just want it handled. Don\'t make a meal of it."', 'Someone at the fence: "Calm as anything. They just want it written down and done."'],
  nervous: ['A neighbor on the steps, quietly: "They\'ve been jumpy all night. Go slow."', 'Someone at a window: "Scared, not hiding anything. Give them a minute."'],
  angry: ['A neighbor at the gate: "They\'re hot. Let them get it out before you ask anything."', 'Someone by the mailbox: "Furious, not dangerous. Let them talk first."'],
  lying: ['A neighbor, low: "That\'s not how it went. Watch what they do, not what they say."', 'Someone on a porch: "That story changed twice already. Look before you ask."'] };

// ------------------------------------------------------------------ what lowered a block (185)
export function why(c, t) { if (!H || !c || c.x == null) return; const did = c.did != null ? c.did : didNow(); if (did == null) return; const Z = X(), D = (Z.why[did] = Z.why[did] || {}); D[blk(c.x, c.y)] = [String(t).slice(0, 120), shNow()]; H.saveS(); }
function whyOf(did, k) { const r = ((X().why[did]) || {})[k]; if (r) return r[0]; const d = (H.S.doneCalls || []).slice().reverse().find((x) => x && !x.good && x.x != null && blk(x.x, x.y) === k); if (d) return 'The call at ' + d.where + ' went badly, and the block saw it.'; return 'Word got around about a stop on this block. Nobody here has told you which one.'; }

// ------------------------------------------------------------------ 179: what each block gives you
export function perks(did, k) { const v = bt(did, k), out = [], cam = near(((H.S.camReg || {})[did]), k), tree = ((X().tree[did]) || {})[k] || near((X().tree[did]), k);
  if (cam) out.push('a doorbell camera on your registry'); else if (v >= 3) out.push('a doorbell camera, offered after a good call here');
  if (v >= 5) out.push('neighbors who tip you off on calls here'); if (tree) out.push('their phone tree: the first question on calls here loses a wrong answer');
  const next = v < 3 ? [3, 'a doorbell camera'] : v < 5 ? [5, 'neighbors who tip you off'] : v < 7 && !tree ? [7, 'their thanks: a phone tree'] : null; return { v, out, next }; }
function mapInfo(did, k, nm) { const P = perks(did, k), v = P.v; let h = '';
  if (P.out.length) h += '<span class="c27P">🔑 This block gives you: ' + E(P.out.join('; ')) + '.</span>';
  if (P.next && v > -2) h += '<span class="c27N">Next, at +' + P.next[0] + ': ' + E(P.next[1]) + '.</span>';
  h += adoptInfo(did, k, nm);
  if (v <= -2) h += '<span class="c27R">Why: ' + E(whyOf(did, k)) + '</span><span class="c27N">Two ways back: ask at a door here between calls what went wrong, or work a clean call on this block (+1 more each time).</span>';
  return h; }
// the map's own click fills #tmInfo first; this adds the block's tools under it, and marks the cells that give you something
function onMapClick(e) { const b = e.target && e.target.closest && e.target.closest('.tmCell'); if (!b) return; const g = b.parentElement, i = [...g.children].indexOf(b), did = mapDid(), k = (i % 13) + ',' + Math.floor(i / 13), inf = document.getElementById('tmInfo'); if (!inf || did == null) return;
  const h = mapInfo(did, k, (b.dataset.tc || '').split('|')[0]); if (h) { inf.insertAdjacentHTML('beforeend', '<span class="c27Box">' + h + '</span>'); H.stat('trustPerk'); } }
const mapDid = () => { const on = document.querySelector('.lkTabs [data-td].on'); return on ? +on.dataset.td : didNow(); };
function markMap() { const g = document.querySelector('.tmGrid'); if (!g || g.dataset.c27) return; g.dataset.c27 = '1'; const did = mapDid(); if (did == null) return; [...g.children].forEach((b, i) => { const k = (i % 13) + ',' + Math.floor(i / 13), P = perks(did, k); if (P.out.length) b.classList.add('c27Has'); else if (P.v <= -2) b.classList.add('c27Low'); const A = adopted(); if (A && A.did === did && A.k === k) b.classList.add('c27Ad1'); }); }

// ------------------------------------------------------------------ the call: neighbors' tip (+5) and the phone tree (184)
function gen(c, lines) { if (!c || c.x == null || c.ops || c.deesc || c.pursuit || !Array.isArray(lines)) return; const did = c.did != null ? c.did : didNow(), k = blk(c.x, c.y), v = bt(did, k), it = (c.rules || {}).intent;
  if (v >= 5 && it && TIP[it]) { const i = lines.findIndex((l) => l && l[0] === 'choice'); if (i > 0) { const best = BEST[it]; lines[i][1].forEach((o) => { if (o && o.wayName && !o.sig && { quiet: 'talk', observe: 'observe', direct: 'enforce' }[o.eff] === best) o.read = true; }); lines.splice(i, 0, ['narr', TIP[it][Math.floor(Math.random() * TIP[it].length)]]); c.c27tip = 1; H.stat('nbrTip'); } }
  const tree = ((X().tree[did]) || {})[k] || near((X().tree[did]), k); if (tree) Promise.resolve().then(() => { const ql = lines.find((l) => l && l[0] === 'q' && l[1] && !l[1].multi && Array.isArray(l[1].opts) && l[1].opts.length > 2); if (ql) { const q = ql[1], w = q.opts.findIndex((o, n) => n !== q.c); if (w >= 0) { q.opts.splice(w, 1); if (w < q.c) q.c--; q.tree = 1; const at = lines.indexOf(ql); lines.splice(at, 0, ['narr', '📞 The phone tree got here before you: the neighbors already told you what they saw.']); H.stat('treeUsed'); } } }); } /* the call's questions are added after MB.gen, in the same build: a microtask sees them before the player reaches one */

// ------------------------------------------------------------------ the call's end: a way back (185), a thank-you (184)
const clean = (c, res) => { const ch = (res && res.choices) || []; if (ch.some((o) => o && (o.bad || o.trust < 0))) return false; if (c.ended && c.ended.good === false) return false; return !((res && res.qs) || []).some((q) => q && q.ok === false); };
function onCall(c, res) { if (!c || c.x == null || c.pursuit || c.ops) return; const did = c.did != null ? c.did : didNow(), k = blk(c.x, c.y), v = bt(did, k), Z = X();
  { const A = adopted(); if (A && A.did === did && A.k === k && A.sea === season()) { A.n++; H.saveS(); } }
  if (c.ended && c.ended.good === false) why(c, 'The call at ' + (c.where || 'this block') + ' went badly, and the block saw it.');
  if (v <= -1 && clean(c, res)) { bump(did, k, 1); H.stat('repCall'); H.saveS(); beat(() => { try { pc().jot('🧱 ' + (c.where || 'That block') + ': a clean call on a block that doubted you. +1 trust, on top of the call.'); } catch (e) {} H.award(8, 'A way back on a block that doubted you'); try { H.PREM.buzz('ok'); } catch (e) {} }, { any: true, after: 4, key: 'c27r' }); return; }
  const T = (Z.thx[did] = Z.thx[did] || {}); if (v >= 7 && !T[k] && clean(c, res)) { T[k] = shNow(); H.saveS(); const who = String(c.where || 'the block');
    beat(() => H.ackChip('📞 ' + who + ' has something for you', () => thanks(did, k, who)), { key: 'c27t', after: 6 }); } }
function thanks(did, k, who) { const p = pc(), sid = p.sayAs ? p.sayAs('c27thx', { name: 'Block captain', icon: '🏠', role: who }) : 'narr';
  const give = (n) => () => { const Z = X(); (Z.tree[did] = Z.tree[did] || {})[k] = shNow(); H.stat('treeGot'); H.saveS(); H.award(10, 'A phone tree on ' + who); try { H.PREM.buzz('ok'); } catch (e) {} if (n) bump(did, k, 1); };
  const L = [[sid, 'Officer. Got a second? The block talked it over. You\'ve been good to us, so we set something up.'], [sid, 'A phone tree. Anything happens here, we call each other, and whoever saw it is waiting for you with what they saw.'],
    ['choice', shuf([{ t: '"Thank you. Tell me what you saw, and let me do the rest."', fx: give(1), reply: [[sid, 'That\'s the deal. We watch, you handle it. Nobody plays cop.']] },
      { t: '"Thanks. Call 911 first, every time, then tell me on scene."', fx: give(1), reply: [[sid, 'Nine-one-one first. Then we\'re on the curb waiting for you.']] },
      { t: '"Great. Call me direct and skip dispatch, it\'s faster."', fx: give(0), reply: [[sid, 'Skip dispatch? Okay...'], ['narr', 'It\'s not faster: nobody else knows where you are or what you\'re walking into. You set them straight. The tree still works, just through 911.']] }]), 'What do you tell them?']];
  if (p.dialogue) p.dialogue(L, () => {}, { kicker: 'A THANK-YOU YOU CAN USE · ' + String(who).toUpperCase(), ts: { kind: 'street', place: who, mood: 'warm', cast: { c27thx: { name: 'Block captain', want: 'to help without getting in the way', fear: 'being a nuisance', hides: 'that they argued about it first' } } } }); }

// ------------------------------------------------------------------ 177: your block this season
let SEAS = null; const season = () => { try { return SEAS ? SEAS.chapterOn().id : null; } catch (e) { return null; } };
const adopted = () => X().ad || null;
export function adopt(did, k, name) { const sea = season(); if (!sea) return false; const Z = X(); if (Z.ad && Z.ad.sea === sea) return false; Z.ad = { did, k, name: String(name || 'your block').slice(0, 40), sea, v0: bt(did, k), n: 0, sh: shNow() }; H.stat('adopted'); H.saveS(); try { H.PREM.buzz('ok'); } catch (e) {} H.beep(660, .07, 'triangle', .035); setTimeout(() => H.beep(880, .1, 'triangle', .035), 90); return true; }
function adoptInfo(did, k, name) { const A = adopted(), sea = season(); if (A && A.did === did && A.k === k) { const dv = bt(did, k) - A.v0; return '<span class="c27P">🏠 Your block this season: trust ' + (dv >= 0 ? '+' : '') + dv + ' since you adopted it, ' + A.n + (A.n === 1 ? ' call' : ' calls') + ' worked here. When the season turns, every point it gained pays 10 RP.</span>'; }
  if (sea && (!A || A.sea !== sea)) return '<span class="c27N"><button type="button" class="c27Ad" data-c27ad="' + did + '|' + k + '|' + E(name) + '">🏠 Adopt this block for the season</button></span>'; return ''; }
function seasonTurn() { const A = adopted(), sea = season(); if (!A || !sea || A.sea === sea || A.paid) return; A.paid = 1; const dv = bt(A.did, A.k) - A.v0; H.saveS();
  beat(() => { if (dv > 0) { const rp = Math.min(60, dv * 10); radio('Block captain, ' + A.name, 'Season\'s over, Officer. ' + A.name + ' is a different place than when you picked it. People noticed.'); H.award(rp, 'Your adopted block: +' + dv + ' trust this season'); H.stat('adoptPaid'); try { H.PREM.buzz('ok'); } catch (e) {} }
    else radio('Block captain, ' + A.name, 'Season\'s over. Rough one here. Pick us again next season, we\'re not done with you.'); }, { pay: dv > 0, any: true, after: 10, key: 'c27s' }); }
const radio = (w, t) => { try { pc().radio(w, t); } catch (e) {} };

// ------------------------------------------------------------------ 185: ask at a door what went wrong
function tick() { const p = pc(), me = p.P, W = p.W; if (!H || !me || !W || p.inside || p.curCall || (p.streetFree && !p.streetFree(true)) || (typeof document !== 'undefined' && document.hidden)) return;
  const did = W.did, k = blk(me.x, me.y); if (bt(did, k) > -2) return; const Z = X(), A = (Z.ask[did] = Z.ask[did] || {}); if (A[k] != null && shNow() - A[k] < 3) return; A[k] = shNow(); H.saveS();
  beat(() => H.ackChip('🚪 Ask at a door what went wrong here', () => askTalk(did, k)), { key: 'c27a', after: 2 }); }
export function askTalk(did, k) { const p = pc(), sid = p.sayAs ? p.sayAs('c27res', { name: 'Resident', icon: '🏠', role: 'On a block that doubts you' }) : 'narr', w = whyOf(did, k);
  const res = (n, rp, t) => () => { bump(did, k, n); H.stat(n > 0 ? 'repTalk' : 'repTalkBad'); H.saveS(); if (rp) { H.award(rp, t); try { H.PREM.buzz('ok'); } catch (e) {} } };
  const L = [['narr', 'You knock. A resident opens the door a hand\'s width and looks at your badge before your face.'], [sid, 'You want to know why nobody waves? ' + w.replace(/\.$/, '') + '. People talk.'],
    ['choice', shuf([{ t: '"That\'s fair. I got it wrong, and I want to do better here."', fx: res(2, 15, 'Owning it on a block that doubted you'), reply: [[sid, 'Huh. Didn\'t expect that. Okay. I\'ll tell the others you came by.']] },
      { t: '"Here\'s what I was doing and why. Ask me anything about it."', fx: res(2, 15, 'Explaining yourself on a block that doubted you'), reply: [[sid, 'Okay. That makes more sense than what we heard. Thanks for explaining.']] },
      { t: '"I hear you. Call me next time something happens, okay?"', fx: res(1, 5, 'Listening on a block that doubted you'), reply: [[sid, 'Maybe. We\'ll see.']] },
      { t: '"I did my job. Take it up with my sergeant if you want."', fx: res(-1, 0, ''), reply: [[sid, 'Right. That\'s what we figured.'], ['narr', 'The door closes. Getting defensive told them they were right about you.']] }]), 'They\'re waiting to see what you say.']];
  if (p.dialogue) p.dialogue(L, () => {}, { kicker: 'A BLOCK THAT DOUBTS YOU', ts: { kind: 'street', place: 'a front door', mood: 'tense', cast: { c27res: { name: 'Resident', want: 'to be heard', fear: 'that nothing changes', hides: 'that they called it in themselves' } } } }); }

function css() { if (typeof document === 'undefined' || document.getElementById('c27Css')) return; const s = document.createElement('style'); s.id = 'c27Css';
  s.textContent = '.c27Box{display:block;margin-top:6px}.c27Box>span{display:block;margin-top:3px;font-size:.8rem;line-height:1.35}.c27P{color:#fcd34d}.c27N{color:#cbd5e1}.c27R{color:#fca5a5}.tmCell.c27Has{box-shadow:inset 0 0 0 2px rgba(252,211,77,.85)}.tmCell.c27Low{box-shadow:inset 0 0 0 2px rgba(252,165,165,.6)}.tmCell.c27Ad1{box-shadow:inset 0 0 0 3px #fde68a,0 0 8px rgba(253,230,138,.7)}.tmCell.c27Ad1::after{content:"";position:absolute;inset:24%;background:#fde68a;clip-path:polygon(50% 0,100% 45%,84% 45%,84% 100%,16% 100%,16% 45%,0 45%);pointer-events:none}.c27Ad{margin-top:4px;padding:5px 10px;font-size:.78rem;border:1px solid rgba(253,230,138,.6);border-radius:6px}';
  document.head.appendChild(s); }

export function install(h) { H = h; css();
  import('./seasons.js').then((m) => { SEAS = m; }).catch(() => {});
  import('./city28.js').then((m) => m.install(h)).catch(() => {}); /* the council report, the safety board, the season on the map (mech-t) */
  const w = pc().WV && pc().WV(); if (w && w.on) { w.on('call', (c, res) => { try { onCall(c, res); } catch (e) {} }); w.on('shift', () => { try { seasonTurn(); } catch (e) {} }); }
  { const g0 = MB.gen; MB.gen = (c, lines, cid) => { const r = g0 ? g0(c, lines, cid) : undefined; try { gen(c, lines); } catch (e) {} return r; }; } /* after approach.js has drawn the call's own moves */
  if (typeof document !== 'undefined') { document.addEventListener('click', (e) => { const ad = e.target && e.target.closest && e.target.closest('[data-c27ad]'); if (ad) { const [d, k, n] = ad.dataset.c27ad.split('|'); if (adopt(+d, k, n)) { ad.parentElement.outerHTML = adoptInfo(+d, k, n); const g = document.querySelector('.tmGrid'); if (g) { const [x, y] = k.split(',').map(Number); const cel = g.children[y * 13 + x]; if (cel) cel.classList.add('c27Ad1'); } } return; } try { onMapClick(e); } catch (er) {} }); const mo = new MutationObserver(() => { if (document.querySelector('.tmGrid:not([data-c27])')) try { markMap(); } catch (e) {} }); mo.observe(document.body, { childList: true, subtree: false }); const m = document.getElementById('modal'); if (m) mo.observe(m, { childList: true, subtree: true }); }
  if (!TK) TK = setInterval(() => { try { tick(); } catch (e) {} }, 3000);
  Object.assign(MB, { c27: { why, perks, askTalk, thanks, gen, onCall, tick, X, adopt, seasonTurn, season } });
  return MB.c27; }

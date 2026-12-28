// Squads, part one (mechanics 500, mech-w, 2026-12-27). Lazy: loaded by mates5.js.
//
// Item 253, squad roles. Each member picks a role for the academy week in the squad room: Lead (clean arrests, talks
// you calm down, squadmates who answer your rally), Scribe (what you write down, clean evidence, the details), Scout
// (looks that find something, BOLO spots, vantage points) or Radio (clear radio, the right location, clues shared on
// the air). The work you already do earns shelf points for your role (at most 40 a shift), and the squad's points add
// up on the room's shelf: bronze, silver and brass for the week, each paying everyone in the squad. Reads the squad
// (game.js COMMS through CMH) and your stats; feeds the squad room's shelf, RP and mmo/sq/{code}/rl/{week}/{uid}.
//
// Item 270, the squad emblem. The leader builds it from the game's own shapes, colors and marks in the squad room;
// it's drawn on the room's header, beside every name on the roster and on the roof of every squad car on the street
// (yours and your squadmates'), so you can pick your people out of traffic. Until the leader picks one, the squad's
// code makes one. Reads the squad room; feeds the cruiser and the roster (mmo/sq/{code}/em).
//
// Item 274, the squad callsign. The same record holds a word (Harbor, Granite, Lantern...). Dispatch puts it in
// front of your number ("Harbor 1-Alpha-12, ..."), and the first time a shift it goes out with a squadmate on in your
// district, dispatch says so and the squad's shelf gets a point. Reads the squad room; feeds the radio (game.js
// radio() asks self.__pcRadio, one line).
//
// Loop: take a call -> choose how to handle it -> your career grows, with your squad. Squads are training: sim
// rounds only. Cheap: one 3 s tick (stat deltas, the listeners' code check), the records written at most once every
// 30 s, the emblem drawn once per spec and size and reused; the roof decals are two drawImage calls a frame.
import { MB } from './mechb.js';
import { XDRAW } from './rewards.js';
import { iso, hiCanvas, RES } from './world.js';

const pc = () => (typeof window !== 'undefined' && window.__pc) || {};
const shNow = () => (pc().MEM ? pc().MEM.shiftNo : 0);
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[m]);
let H = null;
export const CM = () => pc().CMH || null;
export const net = () => { const c = CM(); return c && c.net; };
export const sq = () => { const c = CM(); return (c && c.COMMS && c.COMMS.squad) || null; }; /* { code, i, m } */
export const me = () => { const c = CM(); return c && c.myUid; };
export const weekKey = () => { const d = new Date(), j = new Date(Date.UTC(d.getUTCFullYear(), 0, 1)), w = Math.ceil(((d - j) / 864e5 + j.getUTCDay() + 1) / 7); return d.getUTCFullYear() + 'w' + String(w).padStart(2, '0'); }; /* the same week as together.js */
export const dayKey = () => new Date().toISOString().slice(0, 10).replace(/-/g, '');
export const mates = () => { const s = sq(), u = me(); return s && s.m ? Object.keys(s.m).filter((k) => k !== u).map((k) => Object.assign({ uid: k }, s.m[k])) : []; };
/* squadmates on shift in this district (presence: others[k].g is their squad code) */
export const onNow = () => { const s = sq(), o = (CM() && CM().others) || {}; return s ? Object.keys(o).filter((k) => o[k] && o[k].g === s.code) : []; };
const path = (p) => 'mmo/sq/' + sq().code + '/' + p;

// ------------------------------------------------------------------ 253: roles
export const ROLES = {
  lead: ['🧭', 'Lead', 'clean arrests, talks you calm down and squadmates who answer your rally', { arrestClean: 3, deescWin: 3, sqRallyIn: 2, sqLend: 3 }],
  scribe: ['📝', 'Scribe', 'what you write down, clean chain of custody and the details you catch', { wroteDown: 1, evidenceRuns: 3, details: 1, notesHelpful: 2, sqLend: 3 }],
  scout: ['🔭', 'Scout', 'looks that find something, BOLO spots and vantage points', { lookRight: 1, boloSpot: 3, vantage: 2, sqRallyAns: 2, sqLend: 3 }],
  radio: ['📻', 'Radio', 'clear radio, the right location and clues shared on the air', { clearRadio: 2, locRight: 1, sharedClues: 3, mdtMsg: 2, sqLend: 3 }]
};
const SHIFT_CAP = 40;
export const TIERS = [[15, 'Bronze', '#cd7f32', 20], [40, 'Silver', '#c9d2dc', 40], [80, 'Brass', '#d4a537', 60]]; /* points per member, color, RP each */
export const R = () => { const S = H.S, w = weekKey(); let Z = S.sqRole; if (!Z || Z.w !== w) Z = S.sqRole = { w, r: null, p: 0, base: {}, sh: -1, shp: 0, tier: 0, sent: -1 }; return Z; };
let RL = {}, EM = null, stops = [], code = null, sentT = 0;
export function pickRole(r) { if (!ROLES[r] || !sq()) return false; const Z = R(); if (Z.r) return false; Z.r = r; Z.base = snap(); H.stat('sqRole'); H.saveS(); flush(true); try { H.PREM.buzz('tap'); } catch (e) {} H.beep(523, .05, 'triangle', .03); return true; }
const snap = () => { const st = H.S.stat || {}, o = {}; Object.keys(ROLES).forEach((r) => Object.keys(ROLES[r][3]).forEach((k) => { o[k] = st[k] || 0; })); return o; };
/* points from the work you do anyway: the change in each counted stat since the last look, capped per shift */
function earn() { const Z = R(); if (!Z.r || !sq()) return; const st = H.S.stat || {}, W = ROLES[Z.r][3], sh = shNow(); if (Z.sh !== sh) { Z.sh = sh; Z.shp = 0; } let add = 0;
  Object.keys(W).forEach((k) => { const n = st[k] || 0, b = Z.base[k] == null ? n : Z.base[k]; if (n > b) add += (n - b) * W[k]; Z.base[k] = n; });
  if (!add) return; add = Math.min(add, SHIFT_CAP - Z.shp); if (add <= 0) return; Z.p += add; Z.shp += add; H.saveS(); point(add); shelfCheck(); }
export function bonus(n) { const Z = R(); if (!Z.r || !sq() || n <= 0) return 0; const sh = shNow(); if (Z.sh !== sh) { Z.sh = sh; Z.shp = 0; } n = Math.min(n, SHIFT_CAP - Z.shp); if (n <= 0) return 0; Z.p += n; Z.shp += n; H.saveS(); point(n); shelfCheck(); return n; }
function point(n) { const Z = R(), [ic, nm] = ROLES[Z.r]; try { pc().toast(ic + ' +' + n + ' shelf point' + (n > 1 ? 's' : '') + ' as ' + nm + '.'); } catch (e) {} }
function flush(now) { const n = net(), u = me(), Z = R(); if (!n || !u || !sq() || !Z.r) return; if (!now && (Z.sent === Z.p || Date.now() - sentT < 30000)) return; sentT = Date.now(); Z.sent = Z.p; try { n.gset(path('rl/' + Z.w + '/' + u), { r: Z.r, p: Math.min(5000, Z.p), t: n.TS }); } catch (e) {} }
/* the squad's week: everyone's record, with yours always current */
export function week() { const Z = R(), u = me(), out = Object.assign({}, RL); if (u && Z.r) out[u] = { r: Z.r, p: Z.p }; return out; }
export function shelf() { const s = sq(), W = week(), n = Math.max(1, s && s.m ? Object.keys(s.m).length : 1), tot = Object.values(W).reduce((a, x) => a + (x.p || 0), 0); let tier = 0; TIERS.forEach((t, i) => { if (tot >= t[0] * n) tier = i + 1; }); return { tot, n, tier, next: tier < 3 ? TIERS[tier][0] * n : 0 }; }
function shelfCheck() { const Z = R(), sh = shelf(); if (sh.tier <= (Z.tier || 0)) return; const from = Z.tier || 0; Z.tier = sh.tier; H.saveS();
  for (let i = from; i < sh.tier; i++) { const t = TIERS[i]; H.stat('sqShelf'); try { H.PACE.beat(() => { try { H.award(t[3], 'squad shelf: ' + t[1].toLowerCase()); pc().toast('🏆 ' + sqName() + ' reached ' + t[1] + ' on the squad shelf this week, for everyone on it.'); H.PREM.buzz('ok'); } catch (e) {} H.beep(523, .06, 'triangle', .03); setTimeout(() => H.beep(784, .1, 'triangle', .03), 110); }, { pay: true, after: 1, key: 'sqshelf' + i }); } catch (e) {} } }
export const sqName = () => { const s = sq(); return (s && s.i && s.i.n) || (H.S.squad && H.S.squad.name) || 'Your squad'; };

// ------------------------------------------------------------------ 270 + 274: emblem and callsign
export const SHAPES = ['Shield', 'Roundel', 'Star', 'Diamond', 'Hexagon', 'Pennant'];
export const COLORS = ['#1e3a8a', '#b91c1c', '#166534', '#d4a537', '#111827', '#0284c7', '#6d28d9', '#e5e7eb'];
export const MARKS = ['Star', 'Chevron', 'Bolt', 'Anchor', 'Wing', 'Tower', 'Key', 'Wave'];
export const WORDS = ['Anchor', 'Beacon', 'Cedar', 'Falcon', 'Granite', 'Harbor', 'Lantern', 'Ridge', 'Summit', 'Timber'];
const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
/* the squad's emblem: the leader's, or until then one the code makes */
export function emblem() { const s = sq(); if (!s) return null; if (EM && EM.n) return EM; const h = hash(s.code); let a = h % 8, b = (h >>> 3) % 8; if (b === a) b = (a + 3) % 8; return { s: (h >>> 6) % 6, a, b, g: (h >>> 9) % 8, n: WORDS[(h >>> 12) % WORDS.length], auto: 1 }; }
export const callsign = () => { const e = emblem(); return e ? e.n : null; };
export function saveEmblem(e) { const n = net(), s = sq(); if (!n || !s || !s.i || s.i.l !== me()) return false; const rec = { s: e.s | 0, a: e.a | 0, b: e.b | 0, g: e.g | 0, n: WORDS.indexOf(e.n) >= 0 ? e.n : WORDS[0], t: n.TS }; EM = Object.assign({}, rec); SPR.clear(); try { n.gset(path('em'), rec); } catch (e2) {} H.stat('sqEmblem'); H.saveS(); return true; }
const SPR = new Map();
function shapePath(g, s) { g.beginPath();
  if (s === 0) { g.moveTo(4, 4); g.lineTo(28, 4); g.lineTo(28, 15); g.quadraticCurveTo(27, 25, 16, 30); g.quadraticCurveTo(5, 25, 4, 15); g.closePath(); }
  else if (s === 1) g.arc(16, 16, 13, 0, 6.2832);
  else if (s === 2) { for (let i = 0; i < 12; i++) { const r = i % 2 ? 9 : 14.5, a = -Math.PI / 2 + i * Math.PI / 6; g.lineTo(16 + Math.cos(a) * r, 16 + Math.sin(a) * r); } g.closePath(); }
  else if (s === 3) { g.moveTo(16, 2); g.lineTo(30, 16); g.lineTo(16, 30); g.lineTo(2, 16); g.closePath(); }
  else if (s === 4) { for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + i * Math.PI / 3; g.lineTo(16 + Math.cos(a) * 14, 16 + Math.sin(a) * 14); } g.closePath(); }
  else { g.moveTo(5, 3); g.lineTo(27, 3); g.lineTo(27, 29); g.lineTo(16, 22); g.lineTo(5, 29); g.closePath(); } }
function markPath(g, m) { g.beginPath();
  if (m === 0) { for (let i = 0; i < 10; i++) { const r = i % 2 ? 2.6 : 6.4, a = -Math.PI / 2 + i * Math.PI / 5; g.lineTo(16 + Math.cos(a) * r, 16 + Math.sin(a) * r); } g.closePath(); g.fill(); }
  else if (m === 1) { g.moveTo(9, 13); g.lineTo(16, 8); g.lineTo(23, 13); g.lineTo(23, 17); g.lineTo(16, 12); g.lineTo(9, 17); g.closePath(); g.moveTo(9, 19); g.lineTo(16, 14); g.lineTo(23, 19); g.lineTo(23, 23); g.lineTo(16, 18); g.lineTo(9, 23); g.closePath(); g.fill(); }
  else if (m === 2) { g.moveTo(18, 7); g.lineTo(11, 17); g.lineTo(15.5, 17); g.lineTo(13, 25); g.lineTo(21, 14); g.lineTo(16.5, 14); g.closePath(); g.fill(); }
  else if (m === 3) { g.lineWidth = 2.2; g.arc(16, 9.5, 2.2, 0, 6.2832); g.moveTo(16, 11.7); g.lineTo(16, 24); g.moveTo(12, 14.5); g.lineTo(20, 14.5); g.moveTo(9.5, 19); g.quadraticCurveTo(10.5, 24.5, 16, 24.5); g.quadraticCurveTo(21.5, 24.5, 22.5, 19); g.stroke(); }
  else if (m === 4) { g.moveTo(8, 21); g.quadraticCurveTo(11, 10, 24, 9); g.quadraticCurveTo(20, 12, 21, 14); g.quadraticCurveTo(17, 15, 18, 17); g.quadraticCurveTo(14, 18, 15, 20); g.closePath(); g.fill(); }
  else if (m === 5) { g.moveTo(12, 24); g.lineTo(12, 12); g.lineTo(11, 12); g.lineTo(11, 8); g.lineTo(13, 8); g.lineTo(13, 10); g.lineTo(15, 10); g.lineTo(15, 8); g.lineTo(17, 8); g.lineTo(17, 10); g.lineTo(19, 10); g.lineTo(19, 8); g.lineTo(21, 8); g.lineTo(21, 12); g.lineTo(20, 12); g.lineTo(20, 24); g.closePath(); g.fill(); }
  else if (m === 6) { g.lineWidth = 2.4; g.arc(12, 16, 3.6, 0, 6.2832); g.moveTo(15.6, 16); g.lineTo(24, 16); g.moveTo(21, 16); g.lineTo(21, 20); g.moveTo(24, 16); g.lineTo(24, 19.5); g.stroke(); }
  else { g.lineWidth = 2.4; for (let k = 0; k < 2; k++) { const y = 13.5 + k * 6; g.moveTo(7, y); g.quadraticCurveTo(9.5, y - 4, 12, y); g.quadraticCurveTo(14.5, y + 4, 17, y); g.quadraticCurveTo(19.5, y - 4, 22, y); g.quadraticCurveTo(24, y + 3, 25.5, y); } g.stroke(); } }
/* one light (top left), one line (a dark outline at one weight): the art guide */
export function emblemCanvas(e, px, k) { k = k || 1; const key = [e.s, e.a, e.b, e.g, px, k].join('|'); let c = SPR.get(key); if (c) return c; if (SPR.size > 40) SPR.clear();
  const made = hiCanvas(px, px, k), cv = made[0], g = made[1]; g.save(); g.scale(px / 32, px / 32);
  shapePath(g, e.s); g.fillStyle = COLORS[e.a]; g.fill(); { const lg = g.createLinearGradient(4, 2, 26, 30); lg.addColorStop(0, 'rgba(255,255,255,.28)'); lg.addColorStop(.55, 'rgba(255,255,255,0)'); lg.addColorStop(1, 'rgba(0,0,0,.22)'); g.fillStyle = lg; g.fill(); }
  g.lineWidth = 2; g.strokeStyle = '#0b0f17'; g.lineJoin = 'round'; g.stroke();
  g.fillStyle = COLORS[e.b]; g.strokeStyle = COLORS[e.b]; g.lineCap = 'round'; markPath(g, e.g); g.restore(); cv.lw = px; cv.lh = px; SPR.set(key, cv); return cv; }
export const emblemImg = (e, px) => { try { return '<img class="sqEm" alt="" width="' + px + '" height="' + px + '" src="' + emblemCanvas(e, px, 2).toDataURL() + '">'; } catch (er) { return ''; } };
/* the radio: dispatch puts the squad's word in front of your number */
let heardSh = -1;
function radioHook(who, msg) { try { if (who !== 'Dispatch' || typeof msg !== 'string' || !sq()) return msg; const cs = H.S.cs, n = callsign(), at = cs ? msg.indexOf(cs) : -1; if (!n || at < 0 || at > 30 || (/[,.!?]/.test(msg.slice(0, at)) && !/^[A-Z][A-Za-z]*(?: [A-Za-z]+)*(?: \d+)?, $/.test(msg.slice(0, at))) || /* a rank address in front ('Squad Leader 2, ') keeps the squad's word on the call sign (game.js radio) */ msg.slice(0, at).indexOf(n) >= 0) return msg; /* "1-Alpha-12, ...", "Squad Leader 2 1-Alpha-12, ..." or "Squad Leader 2, 1-Alpha-12, ..." */
    const out = msg.slice(0, at) + n + ' ' + msg.slice(at), sh = shNow(); H.stat('sqCallHeard');
    { const Z = R(), on = onNow(); if (!H.S.sqCsTold) { H.S.sqCsTold = 1; heardSh = sh; H.saveS(); H.PACE.beat(() => { try { pc().toast('📻 Dispatch calls you ' + n + ' now: your squad\'s callsign. The leader can change it in the squad room.'); } catch (e) {} }, { after: 2, key: 'sqcs' }); }
      else if (heardSh !== sh && on.length) { heardSh = sh; setTimeout(() => { try { pc().late.radio('Dispatch', n + ' units, ' + (on.length + 1) + ' of you on in ' + ((pc().W && pc().W.D && pc().W.D.name) || 'the district') + '. Good to have you together.'); } catch (e) {} bonus(1); }, 2600); } }
    return out; } catch (e) { return msg; } }
/* roof decals: your car and every squadmate's car carry the emblem */
const IT = [0, 1, 2, 3, 4, 5].map(() => ({ d: 0, sx: 0, sy: 0, f: null })); let CTX = null, ESPR = null;
IT.forEach((it) => { it.f = () => { const c = ESPR; if (c) CTX.drawImage(c, it.sx - 5, it.sy - 23, 10, 7); /* painted flat on the roof */ }; });
function draw(list, vis, ctx) { const p = pc(); if (!H || p.inside || !sq()) return; const e = emblem(); if (!e) return; ESPR = emblemCanvas(e, 10, Math.max(1, Math.min(3, RES || 1))); CTX = ctx; let n = 0;
  const add = (x, y) => { if (n >= IT.length) return; const [sx, sy] = iso(x, y); if (!vis(sx, sy)) return; const it = IT[n++]; it.d = x + y + .06; it.sx = sx; it.sy = sy; list.push(it); };
  const P = p.P, car = p.late && p.late.pcar; if (P && P.inCar) add(P.x, P.y); else if (car && car.x != null) add(car.x, car.y);
  const o = (CM() && CM().others) || {}, code = sq().code; for (const k in o) { const v = o[k]; if (v && v.g === code && v.v === 1 && v.rx != null) add(v.rx, v.ry); } }

// ------------------------------------------------------------------ the room: roles, shelf, emblem and callsign
function roleHtml() { const s = sq(); if (!s) return ''; const Z = R(), W = week(), sh = shelf(), names = s.m || {};
  const rows = Object.keys(W).filter((u) => W[u] && W[u].r && names[u]).map((u) => { const r = ROLES[W[u].r]; return '<div class="sqRrow' + (u === me() ? ' me' : '') + '"><span>' + r[0] + ' <b>' + esc((names[u] || {}).c || 'Cadet') + '</b> · ' + r[1] + '</span><em>' + (W[u].p || 0) + '</em></div>'; }).join('');
  const pick = Z.r ? '<p class="wkLine">You\'re <b>' + ROLES[Z.r][1] + '</b> this week: ' + esc(ROLES[Z.r][2]) + ' earn shelf points (' + Z.p + ' so far).</p>'
    : '<p class="wkLine">Pick your role for the week. The work you already do earns shelf points for it.</p><div class="wkPick">' + Object.keys(ROLES).map((k) => '<button type="button" data-sqr="' + k + '"><b>' + ROLES[k][0] + ' ' + ROLES[k][1] + '</b><small>' + esc(ROLES[k][2]) + '</small></button>').join('') + '</div>';
  const bar = '<div class="sqShelf">' + TIERS.map((t, i) => '<span class="' + (sh.tier > i ? 'on' : '') + '" style="--c:' + t[2] + '">🏆<small>' + t[1] + ' · ' + t[0] * sh.n + '</small></span>').join('') + '</div><div class="wkBar"><i style="width:' + Math.round(Math.min(1, sh.tot / (TIERS[2][0] * sh.n)) * 100) + '%"></i></div><p class="lkSum">' + sh.tot + ' shelf points this week' + (sh.next ? ' · ' + (sh.next - sh.tot) + ' to the next cup' : ' · every cup is on the shelf') + '</p>';
  return '<h3 class="srH">Squad roles</h3>' + pick + (rows ? '<div class="sqRoles">' + rows + '</div>' : '') + bar; }
let ED = null;
function emHtml() { const s = sq(); if (!s) return ''; const e = emblem(), lead = s.i && s.i.l === me(); if (!ED || !lead) ED = Object.assign({}, e);
  const row = (k, list, lab) => '<div class="emRow"><i>' + lab + '</i>' + list.map((x, i) => '<button type="button" data-em="' + k + '" data-v="' + i + '" class="' + (ED[k] === i ? 'on' : '') + '"' + (k === 'a' || k === 'b' ? ' style="--c:' + x + '" aria-label="Color ' + (i + 1) + '">' : '>' + (k === 's' || k === 'g' ? emblemImg(Object.assign({}, ED, k === 's' ? { s: i } : { g: i }), 26) : '') + '<small>' + esc(x) + '</small>') + '</button>').join('') + '</div>';
  const top = '<div class="emTop"><span class="emBig">' + emblemImg(ED, 64) + '</span><div><b>' + esc(ED.n) + '</b><small>' + (lead ? 'Dispatch puts this word in front of your numbers. Pick, then save.' : (e.auto ? 'Your leader hasn\'t picked one yet; this is the one your squad\'s code makes.' : 'Your leader set this. Dispatch puts the word in front of your numbers.')) + '</small></div></div>';
  return '<h3 class="srH">Squad emblem and callsign</h3>' + top + (lead ? '<details class="emEd"><summary>Change the emblem or the callsign</summary>' + row('s', SHAPES, 'Shape') + row('a', COLORS, 'Field') + row('g', MARKS, 'Mark') + row('b', COLORS, 'Mark color') + row('n', WORDS, 'Callsign').replace(/data-em="n" data-v="(\d+)" class="([^"]*)"/g, (m0, i, c) => 'data-em="n" data-v="' + i + '" class="' + (ED.n === WORDS[+i] ? 'on' : '') + '"') + '<div class="qAct"><button type="button" id="emSave">Save the emblem</button></div></details>' : ''); }
export function html() { if (!sq()) return ''; setTimeout(wire, 0); return roleHtml() + emHtml(); }
function rerender() { const m = document.getElementById('modal'), box = m && m.querySelector('.sqBox'); if (box) { box.innerHTML = roleHtml() + emHtml(); wire(); } }
function wire() { const m = document.getElementById('modal'); if (!m || m.hidden) return;
  m.querySelectorAll('[data-sqr]').forEach((b) => { b.onclick = () => { if (pickRole(b.dataset.sqr)) rerender(); }; });
  m.querySelectorAll('[data-em]').forEach((b) => { b.onclick = () => { const k = b.dataset.em, v = +b.dataset.v; ED[k] = k === 'n' ? WORDS[v] : v; try { H.PREM.buzz('tap'); } catch (e) {} H.beep(660, .03, 'triangle', .02); const d = m.querySelector('.emEd'), open = d && d.open; rerender(); const d2 = m.querySelector('.emEd'); if (d2 && open) d2.open = true; }; });
  const sv = m.querySelector('#emSave'); if (sv) sv.onclick = () => { if (!saveEmblem(ED)) return; try { H.PREM.buzz('ok'); } catch (e) {} H.beep(523, .05, 'triangle', .03); setTimeout(() => H.beep(784, .08, 'triangle', .03), 90); try { pc().toast('🛡️ Saved. ' + ED.n + ' is on the air, and the emblem is on every squad car.'); } catch (e) {} rerender(); patch(); };
  patch(); }
/* the roster and the header wear the emblem */
function patch() { const m = document.getElementById('modal'), e = emblem(); if (!m || !e) return; const h2 = m.querySelector('.sceneHead h2'); if (h2 && !h2.querySelector('.sqEm')) h2.insertAdjacentHTML('afterbegin', emblemImg(e, 30) + ' ');
  m.querySelectorAll('.srWho > span').forEach((s0) => { const old = s0.querySelector('.sqEm'); if (old) old.remove(); s0.insertAdjacentHTML('afterbegin', emblemImg(e, 18)); }); }

// ------------------------------------------------------------------ listeners and the tick
function attach() { const s = sq(), c = s ? s.code : null, w = weekKey(); if (c === code && (!c || RL._w === w)) return; stops.forEach((f) => { try { f(); } catch (e) {} }); stops = []; code = c; RL = { }; EM = null; SPR.clear(); const n = net(); if (!n || !c) return;
  Object.defineProperty(RL, '_w', { value: w, enumerable: false, writable: true });
  stops.push(n.gon('mmo/sq/' + c + '/rl/' + w, (v) => { const k0 = RL._w; RL = Object.assign({}, v || {}); Object.defineProperty(RL, '_w', { value: k0, enumerable: false, writable: true }); shelfCheck(); }));
  stops.push(n.gon('mmo/sq/' + c + '/em', (v) => { EM = v && v.n ? v : null; SPR.clear(); }));
  if (MB.sq3 && MB.sq3.attach) MB.sq3.attach(c, n, stops); }
function reattach() { code = '\u0000'; attach(); }
function tick() { if (!H) return; attach(); if (!sq()) return; earn(); flush(false); if (MB.sq3 && MB.sq3.tick) MB.sq3.tick(); }
let CSS = false, TK = 0;
function css() { if (CSS || typeof document === 'undefined') return; CSS = true; const s = document.createElement('style'); s.textContent = '.sqEm{vertical-align:middle;image-rendering:auto}.wkPick button small{display:block;font-size:.78em;opacity:.8;margin-top:2px}.sqRoles{margin:6px 0}.sqRrow{display:flex;justify-content:space-between;padding:4px 8px;border-radius:8px;background:rgba(148,163,184,.1);margin:3px 0}.sqRrow.me{background:rgba(245,184,0,.14)}.sqRrow em{font-style:normal;color:#fde68a}.sqShelf{display:flex;gap:6px;margin:8px 0 4px}.sqShelf span{flex:1;text-align:center;padding:6px 4px;border-radius:10px;background:rgba(255,255,255,.05);filter:grayscale(1);opacity:.5}.sqShelf span.on{filter:none;opacity:1;background:color-mix(in srgb,var(--c) 22%,transparent);box-shadow:inset 0 0 0 1px var(--c)}.sqShelf small{display:block;font-size:.74em}.emTop{display:flex;gap:12px;align-items:center;margin:6px 0}.emTop small{display:block;opacity:.8}.emTop b{font-size:1.15em;letter-spacing:.06em;color:#fde68a}.emRow{display:flex;flex-wrap:wrap;gap:4px;align-items:center;margin:6px 0}.emRow i{width:84px;font-style:normal;font-size:.8em;opacity:.75}.emRow button{min-width:44px;min-height:44px;border-radius:9px;border:1px solid #475569;background:rgba(255,255,255,.04);color:inherit;font:inherit;font-size:.72em;cursor:pointer;display:inline-flex;flex-direction:column;align-items:center;justify-content:center;padding:2px 4px}.emRow button[style]{background:var(--c)}.emRow button.on{border-color:#f5b800;box-shadow:0 0 0 2px #f5b80088}.emEd summary{cursor:pointer;color:#fde68a;margin:4px 0;min-height:32px}'; document.head.appendChild(s); }
export function install(h) { H = h; css();
  self.__pcRadio = radioHook;
  if (!MB._sq2) { MB._sq2 = 1; const m0 = MB.mail; MB.mail = function (e) { let r = ''; try { r = m0 ? m0.call(this, e) : ''; } catch (er) {} try { if (sq()) r += '<div class="sqBox">' + html() + '</div>' + (MB.sq3 && MB.sq3.html ? MB.sq3.html() : ''); } catch (er) {} return r; }; }
  XDRAW.push(draw);
  if (!TK) TK = setInterval(() => { try { tick(); } catch (e) {} }, 3000);
  Object.assign(MB, { sq2: { R, ROLES, pickRole, week, shelf, bonus, emblem, callsign, saveEmblem, emblemCanvas, radioHook, html, tick, attach, reattach, mates, onNow, TIERS, sqName } });
  import('./squad3.js').then((m) => m.install(h)).catch(() => {}); /* rally, the vote, lend-a-tool, the squad photo */
  return MB.sq2; }

// Co-op, part one (mechanics 500, mech-w, 2026-12-27). Lazy: loaded by squad3.js.
//
// Item 290, leaderboards for good things only. The weekly boards count doing it right: clean calls (no wrong choice),
// de-escalations that worked and reports filed perfect, beside the S-rank calls, lore, friends and scenes processed
// that were already there. Arrests, tickets and pursuits never count, and the page says so. Each board says how far
// you are from the next name up ("2 more clean calls passes 1-Bravo-7"), so there's always a near goal. Reads the call
// tally (mates.js TALLY via the afterCall wrapper) and your stats; feeds mmo/ev/{week}/lb_{board} (rules already open
// per player) and the boards. Replaces epic.js's boards (EP.boards, the menu's Leaderboards tile).
//
// Item 299, friends-only boards. One toggle on the same page: Everyone, or Squad and partners (your squad's members
// and anyone you're partnered with in co-op), so there's a board you can actually climb. Reads the squad (CMH) and
// coop.js partners.
//
// Item 291, commend a teammate: coop.js already lets you commend a co-op partner (one of six), titles at 3/10/25. The
// commendations now go on your ID card (how many, and the one you get most). Reads coop.js's commendations; feeds
// the ID card (mechb.js MB.id).
//
// Loop: take a call -> your career grows, measured on doing it right. Cheap: one push every two minutes, boards read
// only when the page is open.
import { MB } from './mechb.js';

const pc = () => (typeof window !== 'undefined' && window.__pc) || {};
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[m]);
let H = null;
const st = (k) => ((H.S.stat || {})[k]) || 0;
const CM = () => pc().CMH || null, net = () => { const c = CM(); return c && c.net; };
const weekKey = () => { const d = new Date(), j = new Date(Date.UTC(d.getUTCFullYear(), 0, 1)), w = Math.ceil(((d - j) / 864e5 + j.getUTCDay() + 1) / 7); return d.getUTCFullYear() + 'w' + String(w).padStart(2, '0'); };
export const CATS = [['clean', '🧹', 'Clean calls', 'clean calls', () => st('cleanCall')], ['deesc', '🕊', 'De-escalations', 'de-escalations', () => st('deescWin')], ['rep', '📝', 'Perfect reports', 'perfect reports', () => st('reportPerfect')],
  ['s', '⭐', 'S-rank calls', 'S-rank calls', () => st('callS')], ['fr', '💛', 'Friends', 'friends', () => Object.keys(H.S.npc || {}).filter((k) => H.S.npc[k] >= 3).length], ['lore', '📖', 'Lore found', 'lore entries', () => Object.keys(H.S.lore || {}).length], ['inv', '🔎', 'Scenes processed', 'scenes processed', () => st('investigate')]];
const MINE = ['clean', 'deesc', 'rep']; /* epic.js keeps pushing its own boards */
let pushT = 0;
const wkBase = () => { const wk = weekKey(), W = (H.S.lbWk = H.S.lbWk && H.S.lbWk.w === wk ? H.S.lbWk : { w: wk, base: {} }); CATS.filter((c) => MINE.indexOf(c[0]) >= 0).forEach((c) => { if (W.base[c[0]] == null) W.base[c[0]] = c[4]() || 0; }); return W; }; /* the week counts from its first look */
function push(force) { const n = net(); if (!n || (!force && Date.now() - pushT < 120000)) return; pushT = Date.now(); const wk = weekKey(), W = wkBase();
  CATS.filter((c) => MINE.indexOf(c[0]) >= 0).forEach((c) => { const v = c[4](); if (W.base[c[0]] == null) W.base[c[0]] = v; try { n.gset('mmo/ev/' + wk + '/lb_' + c[0] + '/' + n.uid, Math.max(0, Math.min(1000, v - W.base[c[0]]))); } catch (e) {} }); }
const weekVal = (c) => { const W = wkBase(); if (MINE.indexOf(c[0]) < 0) return c[4]() || 0; return Math.max(0, (c[4]() || 0) - ((W && W.w === weekKey() && W.base[c[0]] != null) ? W.base[c[0]] : c[4]())); };
/* who counts as a friend here: your squad and your co-op partners */
export function friend(id) { const s = CM() && CM().COMMS && CM().COMMS.squad; if (s && s.m && s.m[id]) return true; try { return !!(pc().COOP && pc().COOP.partnerOf(id)); } catch (e) { return false; } }
let VIEW = 'all';
export async function boards(cat, view) { cat = cat || (H.S.lbCat || 'clean'); if (view) VIEW = view; H.S.lbCat = cat; const n = net(), wk = weekKey(), C = CATS.find((c) => c[0] === cat) || CATS[0]; let rows = [];
  if (n) { try { push(true); const v = await n.gget('mmo/ev/' + wk + '/lb_' + cat), lb = await n.gget('mmo/lb/' + wk), names = Object.fromEntries(Object.entries(lb || {}).map(([k, x]) => [k, x && x.c])), s = CM() && CM().COMMS && CM().COMMS.squad;
      rows = Object.entries(v || {}).map(([k, x]) => ({ id: k, c: names[k] || (s && s.m && s.m[k] && s.m[k].c) || (k === n.uid ? H.S.cs : 'Cadet'), n: +x || 0 })); } catch (e) {} }
  const me = n ? n.uid : 'me'; rows = rows.filter((r) => r.id !== me); rows.push({ id: me, c: H.S.cs, n: weekVal(C) });
  if (VIEW === 'fr') rows = rows.filter((r) => r.id === me || friend(r.id)); rows.sort((a, b) => b.n - a.n); const top = rows.slice(0, 3), at = rows.findIndex((r) => r.id === me), up = at > 0 ? rows[at - 1] : null;
  const near = at === 0 ? (rows.length > 1 ? 'You\'re on top of this board. ' + (rows[0].n - rows[1].n) + ' ahead of ' + esc(rows[1].c) + '.' : (VIEW === 'fr' ? 'Nobody from your squad or partners is on this board yet.' : 'You\'re the only one on this board so far.')) : (up.n - rows[at].n + 1) + ' more ' + esc(C[3]) + ' passes ' + esc(up.c) + '.';
  const html = '<div class="sceneHead"><b>LEADERBOARDS · THIS WEEK</b><h2>' + C[1] + ' ' + esc(C[2]) + '</h2><p>Boards count doing it right. Arrests, tickets and pursuits never count. Resets every Monday.</p></div>' +
    '<div class="lkTabs lbView"><button type="button" data-lv="all" class="' + (VIEW === 'all' ? 'on' : '') + '">Everyone</button><button type="button" data-lv="fr" class="' + (VIEW === 'fr' ? 'on' : '') + '">Squad and partners</button></div>' +
    '<div class="lkTabs">' + CATS.map((c) => '<button type="button" data-lc="' + c[0] + '" class="' + (c[0] === cat ? 'on' : '') + '">' + c[1] + ' ' + esc(c[2]) + '</button>').join('') + '</div>' +
    '<p class="lbNear">' + near + '</p>' +
    '<div class="podium">' + [1, 0, 2].map((i) => top[i] ? '<div class="pd p' + (i + 1) + (top[i].id === me ? ' me' : '') + '"><b>' + esc(top[i].c) + '</b><i>' + top[i].n + '</i><span>' + (i + 1) + '</span></div>' : '<div class="pd p' + (i + 1) + ' empty"><span>' + (i + 1) + '</span></div>').join('') + '</div>' +
    '<div class="mgList">' + rows.slice(0, 25).map((r, i) => '<div class="mgRow' + (r.id === me ? ' me' : '') + '"><i>' + (i + 1) + '</i><b>' + esc(r.c) + '</b><small>' + (r.id !== me && friend(r.id) ? 'squad or partner' : '') + '</small><strong>' + r.n + '</strong></div>').join('') + '</div><div class="qAct"><button type="button" id="mClose">Close</button></div>';
  pc().openModal(html); const x = document.getElementById('mClose'); if (x) x.onclick = () => pc().closeModal();
  document.querySelectorAll('#modal [data-lc]').forEach((b) => { b.onclick = () => { try { H.PREM.buzz('tap'); } catch (e) {} boards(b.dataset.lc); }; });
  document.querySelectorAll('#modal [data-lv]').forEach((b) => { b.onclick = () => { if (b.dataset.lv === 'fr') H.stat('lbFriends'); try { H.PREM.buzz('tap'); } catch (e) {} boards(cat, b.dataset.lv); }; });
  H.stat('lbGood'); return rows; }
/* a clean call: the call's tally (mates.js) has right choices and no wrong one */
function afterCall(c) { if (!c || c._c2) return; c._c2 = 1; const t = MB.mates && MB.mates.TALLY && MB.mates.TALLY.get(c); if (t && !t.b && t.g) { H.stat('cleanCall'); } }
// ------------------------------------------------------------------ 291: commendations on the ID card
const CMN = ['Good cover', 'Calm under pressure', 'Clear radio', 'By the book', 'Great teamwork', 'Fast response'];
export function idRow() { const C = H.S.comms2 || {}, tot = Object.values(C).reduce((a, b) => a + (b || 0), 0); if (!tot) return ''; const best = Object.keys(C).sort((a, b) => C[b] - C[a])[0]; return ' · 🎖️ ' + tot + ' commendation' + (tot > 1 ? 's' : '') + ' from cadets (most: ' + esc(CMN[+best] || 'Good cover') + ')'; }
let CSS = false, TK = 0;
function css() { if (CSS || typeof document === 'undefined') return; CSS = true; const s = document.createElement('style'); s.textContent = '.lbView{margin-bottom:4px}.lbNear{margin:6px 0;color:#fde68a;font-size:.92em}'; document.head.appendChild(s); }
export function install(h) { H = h; css(); wkBase();
  { const EP = pc().EP; if (EP && !EP._c2) { EP._c2 = 1; EP.boards = (c) => boards(c); if (EP.afterCall) { const a0 = EP.afterCall; EP.afterCall = function (c, done) { try { afterCall(c); } catch (e) {} return a0.call(this, c, done); }; } } }
  if (!MB._c2) { MB._c2 = 1; const i0 = MB.id; MB.id = function () { let r = ''; try { r = i0 ? i0.apply(this, arguments) : ''; } catch (e) {} try { r += idRow(); } catch (e) {} return r; }; }
  if (!TK) TK = setInterval(() => { try { push(false); } catch (e) {} }, 30000);
  import('./coop3.js').then((m) => m.install(h)).catch(() => {}); /* co-op 289 join a call in progress, 300 co-op cuffing (mech-x) */
  import('./factnote.js').then((m) => m.install(h)).catch(() => {}); /* learning 309 fact of the shift, 312 the Missed-it notebook (mech-x) */
  import('./classmates.js').then((m) => m.install(h)).catch(() => {}); /* the class as stand-ins for solo cadets: rally, review, lend, photo (mech-x) */
  MB.coop2 = { boards, friend, idRow, CATS, push, afterCall }; return MB.coop2; }

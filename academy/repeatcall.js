// Satisfaction 5 (Mech-AI): when a kind of call comes back, one thing the player notices first is different: the place.
// Dispatch's pick puts a call at the nearest lot of its kind, so the third noise complaint used to be the same laundromat
// on the same corner. Now a repeat goes to another lot of that kind nearby (never the one it was at last time, never one
// whose name the call's own words give), and the call card, the map pin and the scene follow it. When there's no other
// place of that kind in reach, the opener changes instead (variety.js already rotates dispatch's opener per call).
// Loop: drive the city -> take a call (the same kind of call, somewhere new: a block you haven't stood on). Reads the
// lots (W.lots), the call as dispatch announced it (MB.reach, wrapped: bikefirst.js's walk-only relocation runs first);
// feeds the call's place (x, y, where, kind), the How to Play stat rptMoved. Save: S.rptc { key: { n, l } } (last place
// per kind of call, capped at 80). Cheap: once per call, one pass over the lots.
import { MB } from './mechb.js';
const pc = () => globalThis.__pc || {};
const SKIP = (c) => !c || !c.title || c.prio === 1 || c.pursuit || c.ops || c.deesc || c.cons || c.rep || c.follow || c.thread || c.keeper || c.tip || c.reach || c.ftp || c.sq || c.overtime;
let H = null;
export function relocate(cc) {
  const S = H && H.S, p = pc(), W = p.W; if (!S || !W || !W.lots || p.inside || SKIP(cc)) return null;
  const R = (S.rptc = S.rptc || {}), k = String(cc.title).split(':')[0].trim().toLowerCase().slice(0, 48), r = R[k];
  if (!r) { R[k] = { n: 1, l: cc.where || '' }; trim(R); return null; }
  r.n++; cc.rptN = r.n; /* twist.js: a repeat's scene gets a twist it hasn't had */ const txt = (cc.title + ' ' + (cc.text || '')).toLowerCase(), me = p.P || { x: cc.x, y: cc.y };
  if (!cc.kind || cc.kind === 'street' || cc.kind === 'parking' || (cc.where && txt.indexOf(String(cc.where).toLowerCase()) >= 0)) { r.l = cc.where || r.l; return null; } /* a call that names its place stays there */
  if (cc.where && cc.where !== r.l) { r.l = cc.where; return null; } /* it's already somewhere new */
  const at = W.lots.find((l) => l.door && Math.abs(l.door[0] + .5 - cc.x) < .6 && Math.abs(l.door[1] + .5 - cc.y) < .6), kind = (at && at.kind) || cc.kind, word = (txt.match(/\b(pharmac(?:y|ies)|laundromat|motel|diner|church|school|marina|bank|bar|cafe|pizza|barber|gym|library|clinic|hospital)\b/) || [])[1]; /* the lot it is really at (a pharmacy, not just a shop), and the kind of place its words name */
  const alt = W.lots.filter((l) => l.kind === kind && (!word || new RegExp(word.slice(0, 6), 'i').test(l.kind + ' ' + (l.name || '') + ' ' + (l.sign || ''))) && l.door && l.name && l.name !== r.l && l.name !== cc.where && txt.indexOf(l.name.toLowerCase()) < 0 && !(W.walkable && !W.walkable(l.door[0], l.door[1] + 1) && !W.walkable(l.door[0], l.door[1])))
    .map((l) => ({ l, d: Math.hypot(l.door[0] - me.x, l.door[1] - me.y) })).filter((o) => o.d < 46).sort((a, b) => a.d - b.d)[0];
  if (!alt) { r.l = cc.where || r.l; return null; }
  Object.assign(cc, { x: alt.l.door[0] + .5, y: alt.l.door[1] + .5, where: alt.l.name, rptMoved: 1 }); r.l = alt.l.name; H.stat && H.stat('rptMoved'); return alt.l; }
function trim(R) { const ks = Object.keys(R); if (ks.length > 80) ks.slice(0, ks.length - 80).forEach((x) => delete R[x]); }
export function install(h) { H = h; if (MB._rpt) return; MB._rpt = 1; import('./twist.js').then((m) => m.install(h)).catch(() => {}); /* satisfaction 6 */ const r0 = MB.reach; MB.reach = function (cc) { try { if (r0) r0.apply(this, arguments); } catch (e) {} try { relocate(cc); } catch (e) {} }; return { relocate }; }

// The city remembers (mechanics 500, mech-p, 2026-12-26). Lazy: loaded by career22.js. The weave's events and one
// hook in the foot chase; nothing per frame.
//
// Item 174, helpers in a chase. In a foot pursuit (footchase.js), regulars on this beat who count you a friend
// (friendship 3 or more) step in: one points the way (you get a burst of speed toward the right corner), another
// swings a gate shut in the suspect's path (they stall). Up to two a chase, the closest friends first. Afterwards each
// helper gets your thanks: 10 RP and their word on the radio. Reads the regulars' friendship (S.npc) and the
// chase; feeds the chase, RP and the regular's memory.
//
// Item 187, calls that stop happening. When you clear a call well (every question right, or the right call made) at a place,
// and no call comes from that place for three shifts, dispatch says so once: "Quiet at the marina lot three shifts
// now." 10 RP and the block's trust. Reads the call history (this module's own ledger of places); feeds the radio,
// RP and block trust.
import { MB } from './mechb.js';

const pc = () => (typeof window !== 'undefined' && window.__pc) || {};
const shNow = () => (pc().MEM ? pc().MEM.shiftNo : 0);
const rnd = (a) => a[(Math.random() * a.length) | 0];
let H = null;
const X = () => (H.S.c23 = H.S.c23 || { fix: {}, helped: [] });
const beat = (fn, o) => H.PACE.beat(() => { try { fn(); } catch (e) {} }, o || {});
const radio = (w, t) => { try { pc().radio(w, t); } catch (e) {} };

// ------------------------------------------------------------------ 174
export function fcHelp() { if (!H) return []; const S = H.S, p = pc(), seen = {}, R = (p.regs || []).filter((r) => r && r.n && !r.n.cat && (S.npc[r.n.id] || 0) >= 3 && !seen[r.n.id] && (seen[r.n.id] = 1)).sort((a, b) => (S.npc[b.n.id] || 0) - (S.npc[a.n.id] || 0)).slice(0, 2);
  return R.map((r, i) => { const n = r.n, first = n.name.split(' ')[0], k = i ? 'gate' : 'point';
    return { at: i ? 16 : 7, k, who: n.id, say: k === 'point' ? first + ' leans out of a doorway: "That way! He cut left at the corner!"' : first + ' swings the alley gate shut in his path. He stops dead.', fire: () => { const Z = X(); Z.helped.push({ id: n.id, name: n.name, k, sh: shNow() }); if (Z.helped.length > 20) Z.helped.shift(); H.stat('chaseHelp'); H.saveS();
      beat(() => { H.award(10, first + ' helped in the chase'); radio('Dispatch', rnd([n.name + ' called in to make sure the officer was okay. Said to tell you: anytime.', 'Witness on scene, ' + n.name + ', says the officer can count on that block.'])); }, { pay: true, any: true, after: 6, key: 'c23h' + n.id }); } }; }); }
export const helpedBy = (id) => X().helped.filter((h) => h.id === id).slice(-1)[0] || null;

// ------------------------------------------------------------------ 187
function onCall(c, res) { if (!c || !c.where) return; const Z = X(), key = (c.did != null ? c.did : ((pc().W || {}).did)) + ':' + c.where; const clean = !!res && (res.n ? res.right >= res.n : (res.choices || []).some((o) => o && (o.ok || o.good)));
  if (Z.fix[key] && !Z.fix[key].said) delete Z.fix[key]; /* it came back: no claim */ if (clean) Z.fix[key] = { sh: shNow(), t: c.title || '', where: c.where }; H.saveS(); }
function onShift() { const Z = X(), sh = shNow(), did = (pc().W || {}).did; const k = Object.keys(Z.fix).find((x) => { const f = Z.fix[x]; return !f.said && sh - f.sh >= 3 && x.split(':')[0] === String(did); }); if (!k) return; const f = Z.fix[k]; f.said = sh; H.stat('quietHeld'); H.saveS();
  beat(() => { radio('Dispatch', 'Quiet at ' + f.where + ' ' + (sh - f.sh) + ' shifts now. Nothing since you handled "' + String(f.t).slice(0, 48) + '". Whatever you did there held.'); H.award(10, 'A fix that lasted: ' + f.where); try { pc().blockTrust(1); } catch (e) {} }, { pay: true, any: true, after: 12, key: 'c23q' });
  Object.keys(Z.fix).forEach((x) => { if (Z.fix[x].said && sh - Z.fix[x].said > 10) delete Z.fix[x]; }); }

export function install(h) { H = h; import('./city24.js').then((m) => m.install(h)).catch(() => {}); /* indoor calls */ Object.assign(MB, { fcHelp });
  const w = pc().WV && pc().WV(); if (w && w.on) { w.on('call', (c, res) => { try { onCall(c, res); } catch (e) {} }); w.on('shift', () => { try { onShift(); } catch (e) {} }); }
  return { fcHelp, onCall, onShift, helpedBy }; }

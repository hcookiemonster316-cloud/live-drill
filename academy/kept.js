// Satisfaction 65 (Mech-AF): the people you know keep what you gave them or got back for them, where you can see it.
//   a coffee you gave   the regular holds the cup for the rest of the shift; the first time you pass them after, they
//                       lift it to you and say a word (the shown stage), 3 RP
//   a thing you got     a regular who knows you (two hearts) tells you, in their talk, about something they lost near a
//   back for them       place in their district (reading glasses, a father's old cap, a knitted scarf, library books,
//                       binoculars). Say you'll keep an eye out, and from the next shift, when you're on foot near that
//                       place, a passer-by walks up holding it ("Officer? These were on the bench..."). Bring it to them:
//                       they light up, put it on or take it under an arm, and from then on they wear it or use it every
//                       time you see them (their own sprite, changed for good); now and then, passing, they say so.
// Loop: the people you know -> the city remembers. Reads hearts (S.npc), the coffee gift (S.gift), the district's lots;
// feeds their trust (+1 heart), RP, the street (their sprite, a passer-by) and How to Play's count (keptBack, keptSeen).
// Save: S.lost = { id, k, did, sh, at, st: 'open' | 'carry' }, S.kept = { [id]: { k, sh, w } }, S.lostSh.
// Dialogue rides meche.js's talk beat (talkstate through the scene) and the street lines go through shown.js's stage.
// Cheap: one look a second; a regular's sprite is re-keyed once when what they wear changes, then cached as before.
const pc = () => globalThis.__pc || {};
export const THINGS = [
  { k: 'glasses', what: 'reading glasses', lost: 'I lost my reading glasses somewhere around {place}. I can\'t read a menu without them.', find: 'Officer? These were on the bench by {place}. Somebody\'s reading glasses.', give: 'Found your reading glasses. A man had them, by {place}.', back: 'My glasses! Now I can see who I\'m thanking.', narr: 'They put them on right there and read the name on your shirt out loud.', wear: { glasses: 'square' }, worn: ['Wearing them right now. Read the whole paper this morning.', 'Still on my nose. Haven\'t lost them since.'] },
  { k: 'cap', what: 'ball cap', lost: 'My father\'s old ball cap blew off by {place}. Red, faded. It\'s silly, I know.', find: 'Officer, this was caught in the hedge at {place}. A red cap. Somebody looking for it?', give: 'Is this the cap? It was in the hedge at {place}.', back: 'That\'s his. That\'s his cap. I don\'t know what to say.', narr: 'They turn it over once in their hands, then put it on.', wear: { hat: { kind: 'cap', patch: 1, button: 1 }, cols: { hat: '#9f1d1d', hat2: '#6e1414' } }, worn: ['I wear it every day now. Dad would have liked you.', 'Still on my head. It isn\'t going anywhere again.'] },
  { k: 'scarf', what: 'scarf', lost: 'I left my scarf somewhere near {place}. My sister knitted it. Purple. You can\'t miss it.', find: 'Officer! Is this anybody\'s? A purple scarf, on the rail by {place}.', give: 'A purple scarf, knitted? Somebody found it at {place}.', back: 'My sister\'s scarf! She\'d never have let me hear the end of it.', narr: 'They wind it twice around their neck before they say anything else.', wear: { scarf: 1, cols: { scarf: '#7c3aed' } }, worn: ['Warm as anything. I told my sister a cop found it.', 'Wearing it. My sister says thank you, by the way.'] },
  { k: 'books', what: 'library books', lost: 'Three library books, gone. I set them down near {place} and turned around. They\'re due Friday.', find: 'Officer, somebody left these library books on the wall at {place}.', give: 'Three library books? They were on the wall at {place}.', back: 'All three! No late fee. You saved me four dollars and my pride.', narr: 'They hug the books to their chest like they might walk off again.', wear: { prop: 'books' }, worn: ['Finished the first one. A mystery. I guessed wrong.', 'On to the next three. Not losing these.'] },
  { k: 'binoculars', what: 'binoculars', lost: 'My bird glasses, the binoculars. I put them down by {place} for one minute.', find: 'Officer, there\'s a pair of binoculars on the steps at {place}. Somebody lose these?', give: 'Binoculars? They were on the steps at {place}.', back: 'My binoculars! There\'s a heron by the water I\'ve been watching all week.', narr: 'They lift them to their eyes at once, looking for the heron.', wear: { prop: 'binoculars' }, worn: ['Saw the heron this morning. Wish you\'d been there.', 'Never without them now. Thank you again.'] }];
const BY = Object.fromEntries(THINGS.map((t) => [t.k, t]));
const HELDP = { glasses: 'hglasses', cap: 'hcap', scarf: 'hscarf', books: 'books', binoculars: 'binoculars' }; /* what the finder carries (pixelfolk.js held props) */
const FOLK = [{ skin: '#c68e63', hair: '#3b2a20', shirt: '#4b6584', pants: '#2d3436' }, { skin: '#8d5524', hair: '#111111', shirt: '#b45309', pants: '#374151' }, { skin: '#f1c27d', hair: '#a16207', shirt: '#0f766e', pants: '#1f2937' }, { skin: '#5a3620', hair: '#9ca3af', shirt: '#7f1d1d', pants: '#44403c' }]; /* a neighbor, not the same jacket every time */
const COFFEE = ['Still warm. Well, it was. Thank you again.', 'Best coffee I\'ve had all week, and I didn\'t even pay for it.', 'You\'re a bad influence. I\'m on my second cup now.'];
const fill = (s, o) => s.replace(/\{place\}/g, o.at || 'the corner');
export function installKept(H) {
  const S = H.S, sh = () => (pc().MEM ? pc().MEM.shiftNo : 0), K = () => (S.kept = S.kept || {}), SW = () => globalThis.__pcShown;
  const stat = (k) => { try { (H.stat || pc().stat)(k); } catch (e) {} }, award = (n, why) => { try { (H.award || pc().award)(n, why); } catch (e) {} };
  const pay = (e, n, why) => { try { const sw = SW(); if (sw && sw.flySpark && e) sw.flySpark(e); } catch (x) {} award(n, why); }; /* a spark flies from them to the RP meter, then the pay lands */
  const hearts = (id) => (S.npc || {})[id] || 0, first = (n) => String(n.name || '').replace(/^(Mr|Mrs|Ms|Dr|Miss)\.\s+/, '').split(' ')[0];
  const free = () => { const sw = SW(), p = pc(); return !!(sw && sw.bark && !(sw.stage && sw.stage()) && !(sw.quiet && !sw.quiet()) && !p.curCall && !p.inside); };
  // ---------- what they wear: the regular's own sprite, patched ----------
  function patch(r, w) { const o = r._o; if (!o || !o.folk) return; if (!r._kBase || r._kO !== o) { r._kBase = o.folk; r._kO = o; r._kSig = ''; } const sig = w ? JSON.stringify(w) : ''; if (r._kSig === sig && (!sig || String(r._key || '').indexOf('|kept') >= 0)) return; r._kSig = sig; /* regO re-keys a regular when their pose phase moves: put the mark back */
    o.folk = w ? Object.assign({}, r._kBase, w, { cols: Object.assign({}, r._kBase.cols, w.cols || {}) }) : r._kBase; r._key = String(r._key || ('rg' + r.n.id)).split('|kept')[0] + (sig ? '|kept' + sig.length + (w.prop || w.glasses || (w.hat && 'cap') || (w.scarf && 'scarf') || '') : ''); }
  function wearOf(id) { const k = K()[id]; if (k && BY[k.k]) return BY[k.k].wear; if ((S.gift || {})[id] === sh()) return { prop: 'coffee' }; return null; }
  // ---------- the talk beat (meche.js): the payoff first, then the ask ----------
  function talk(H2, n, sid, now) { const L = S.lost; if (!L || L.st !== 'carry' || L.id !== n.id) return null; const t = BY[L.k]; if (!t) return null;
    K()[n.id] = { k: L.k, sh: now, w: now }; S.lost = null; S.lostSh = now; try { if (pc().trustSet) pc().trustSet(n.id, hearts(n.id) + 1); } catch (e) {} H.saveS && H.saveS(); stat('keptBack');
    try { const P = pc().PACE; if (P && P.beat) P.beat(() => pay((pc().regs || []).find((q) => q.n.id === n.id), 20, 'got back what ' + first(n) + ' lost'), { after: 1.2, pay: true, any: true }); else setTimeout(() => pay((pc().regs || []).find((q) => q.n.id === n.id), 20, 'got back what ' + first(n) + ' lost'), 1500); } catch (e) {}
    return [['@you', fill(t.give, L)], [sid, t.back, { expr: 'laugh' }], ['narr', t.narr]]; }
  function ask(H2, n, sid, now) { if (n.cat || hearts(n.id) < 2 || K()[n.id] || (S.lost && now - S.lost.sh < 6) || (S.lostSh != null && now - S.lostSh < 3)) return null; const W = pc().W; if (!W) return null;
    const r = (pc().regs || []).find((q) => q.n.id === n.id), lots = (W.lots || []).filter((l) => l.door && l.name && !/Patrol HQ|Substation/i.test(l.name)), me = r || pc().P;
    const lot = lots.filter((l) => me && Math.hypot(l.door[0] - me.x, l.door[1] - me.y) > 6).sort((a, b) => Math.hypot(a.door[0] - me.x, a.door[1] - me.y) - Math.hypot(b.door[0] - me.x, b.door[1] - me.y))[0]; if (!lot) return null; /* somewhere near them, not their own front step */
    const used = Object.values(K()).map((x) => x.k), t = THINGS.filter((x) => !used.includes(x.k))[(n.id.length + Object.keys(K()).length) % Math.max(1, THINGS.filter((x) => !used.includes(x.k)).length)] || THINGS[n.id.length % THINGS.length], o = { at: lot.name };
    return [[sid, fill(t.lost, o), { expr: 'sad' }], ['choice', [
      { t: 'Say you\'ll keep an eye out for it around ' + lot.name, fx: () => { S.lost = { id: n.id, k: t.k, did: W.did, sh: now, at: lot.name, st: 'open' }; H.saveS && H.saveS(); stat('keptAsked'); }, reply: [[sid, 'Would you? I\'d be so grateful. I\'ve looked everywhere twice.', { expr: 'calm' }]] },
      { t: 'Figure it\'ll turn up on its own, and move on', fx: () => { S.lostSh = now; H.saveS && H.saveS(); }, reply: [[sid, 'Maybe. Things don\'t usually, around here.', { expr: 'hurt' }]] }]], first(n) + ' lost something']; }
  // ---------- the street: the passer-by who found it, the cup lifted, the thing worn ----------
  let FIND = null, said = {};
  function tick() { const p = pc(), P = p.P, W = p.W, n = sh(); if (!W || !P) return;
    for (const r of p.regs || []) { if (r.n && !r.n.cat) try { patch(r, wearOf(r.n.id)); } catch (e) {} }
    if (!free() || P.inCar) return; const L = S.lost;
    if (L && L.st === 'open' && L.did === W.did && n > L.sh && !FIND) { const lot = (W.lots || []).find((l) => l.name === L.at && l.door); if (lot && Math.hypot(lot.door[0] - P.x, lot.door[1] - P.y) < 9 && H.spawn) { const t = BY[L.k], ox = lot.door[0] + .5, oy = lot.door[1] + 1.4;
        const lk = FOLK[(n + L.k.length) % FOLK.length], e = H.spawn(ox, oy, Object.assign({}, lk, { acc: 'none', top: 'jacket', ph: 7 + n % 5, kit: Object.assign({}, lk, { prop: HELDP[L.k] }) })); if (e) { /* someone from the block, the thing in their hands as they come up */ FIND = { e, t, at: performance.now() }; e.path = [[P.x + .7, P.y + .7]]; e.wait = 0; e.keep = 1; } } }
    if (FIND) { const e = FIND.e, d = Math.hypot(e.x - P.x, e.y - P.y), age = performance.now() - FIND.at;
      if (!FIND.said && d < 1.8) { FIND.said = 1; e.path = []; e.wait = 1e9; e.face = P.x < e.x ? -1 : 1; e.gest = 'raise'; e.gestT = performance.now() + 2600; try { SW().bark(e, fill(FIND.t.find, S.lost || {}), 4600); } catch (x) {} stat('keptFound'); try { (p.PREM || H.PREM).buzz('good'); } catch (x) {}
        setTimeout(() => { if (S.lost && S.lost.st === 'open') { S.lost.st = 'carry'; H.saveS && H.saveS(); } if (FIND && FIND.e.kit) { delete FIND.e.kit.prop; delete FIND.e._pk; } /* it leaves their hands for yours as the spark flies */ pay(FIND && FIND.e, 5, 'took a lost ' + FIND.t.what + ' in hand'); }, 2000);
        setTimeout(() => { if (!FIND) return; const f = FIND; f.e.path = [[f.e.x + 4, f.e.y + 3]]; f.e.wait = 0; setTimeout(() => { try { H.unspawn && H.unspawn(f.e); } catch (x) {} if (FIND === f) FIND = null; }, 5000); }, 5200); }
      else if (!FIND.said && age > 25000) { try { H.unspawn && H.unspawn(e); } catch (x) {} FIND = null; } return; }
    // passing someone who has your coffee, or wears what you got back for them
    for (const r of p.regs || []) { if (!r.n || r.n.cat || Math.hypot(r.x - P.x, r.y - P.y) > 3) continue; const id = r.n.id, o = r._o, kp = K()[id];
      if ((S.gift || {})[id] === n && !said['c' + id + n]) { if (!said['t' + id]) { said['t' + id] = performance.now(); continue; } if (performance.now() - said['t' + id] < 45000) continue; said['c' + id + n] = 1; if (o) { o.gest = 'raise'; o.gestT = performance.now() + 2200; } try { SW().bark(r, COFFEE[(id.length + n) % COFFEE.length], 4200); } catch (x) {} stat('keptSeen'); setTimeout(() => pay(r, 3, 'a coffee, still in hand'), 1600); return; }
      if (kp && BY[kp.k] && n - (kp.w || 0) >= 3) { kp.w = n; H.saveS && H.saveS(); if (o) { o.wave = true; setTimeout(() => { o.wave = false; }, 1600); } try { SW().bark(r, BY[kp.k].worn[(kp.n = (kp.n || 0) + 1) % 2], 4400); } catch (x) {} stat('keptSeen'); setTimeout(() => pay(r, 3, 'still has it'), 1600); return; } } }
  setInterval(() => { try { tick(); } catch (e) {} }, 1000);
  const api = { talk, ask, tick, wearOf, THINGS, get finder() { return FIND && { x: FIND.e.x, y: FIND.e.y, said: !!FIND.said, prop: (FIND.e.kit || {}).prop || null }; } };
  globalThis.__pcKept = api; return api;
}

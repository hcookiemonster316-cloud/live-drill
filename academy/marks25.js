// Shown, part five (satisfaction list, show-don't-tell 89): a witness you treated well comes back.
//  89  A call where someone gave you a statement and it ended well (you listened, the call closed good) keeps that
//      person. On a later shift in the same district, on another call where somebody saw something, they step into the
//      scene before the statement, in their own look and with their own face: "It's Dana, from the Oak Ave break-in. I saw
//      this one too." What they say is the true description from this call's incident sheet (witness.js c.wp), so the
//      wrong piece in the statement that follows is easier to catch: a lead, from a person you were decent to.
//      Once per witness, one a shift; 5 RP and +1 block trust once the statement they helped with is done.
//  81  Someone you arrested is back on the block three shifts later: working there if every step of the arrest was by
//      the book, leaning by the same spot with their back to you if it wasn't. Each says one line, once.
// Loop: take a call -> choose how to handle it -> the city remembers. Reads the weave's call event (the statement, how it
//      ended, the caller), the call's incident sheet and the dialogue's lines (game.js dialogue -> interact.js inject ->
//      self.__pcInj); feeds the scene (a line and a face), RP, block trust and the stat How to Play counts (witnessBack).
// Cheap: one look at a call's lines when its scene opens; capped list.
// Save key: S.j25 = { w: [{ who, lk, where, did, sh, used }], sh, r: [{ x, y, did, sh, clean, hex, sex, what, said }] }.
import { mline, personLook, nameLook } from './markline.js';
const pc = () => globalThis.__pc || {};
// 81: what the person you arrested says when they're back on the block (talkstate picks, markline.js)
const BACK = { clean: (w) => ['You were straight with me that day. Cuffs and all. I\'m doing it right this time.', 'Got a job on this block now. Didn\'t think anybody would hire me. ' + (w ? 'Not after ' + w + '.' : ''), { t: 'Morning shift, every day. You can check. I want you to.', is: 'morning' }, { t: 'Still here, still working. You didn\'t make it worse than it had to be. I remember that.', is: '!morning' }],
  rough: () => ['Look who it is.', 'Back on the block. No thanks to you.', { t: 'Out after dark again. Go ahead, ask me what I\'m doing.', is: 'night' }, 'Keep walking, Officer.'] };
const first = (n) => String(n || '').replace(/^(Mr|Mrs|Ms|Dr|Miss)\.?\s+/, '').split(' ')[0];

export function installMarks25(H, SH) {
  const S = H.S, J = () => (S.j25 = S.j25 || { w: [] }), save = () => H.saveS && H.saveS();
  const sh = () => (pc().MEM ? pc().MEM.shiftNo : 0), did = () => (pc().W || {}).did;
  const good = (c, res) => (c.ended ? c.ended.good !== false : !((res && res.choices) || []).some((o) => o && (o.bad || o.trust < 0)));
  const look = (name) => personLook(name); /* one look for them, shared (markline.js) */
  function onCall(c, res) { if (!c || c.ops) return; const Z = J();
    if (c.procOk != null && c.x != null) { const p = c.wp || {}; (Z.r = Z.r || []).push({ x: c.x, y: c.y, did: c.did != null ? c.did : did(), sh: sh(), clean: (c.procOk || 0) >= 3, hex: p.hex || null, sex: p.sex || null, what: String(c.title || '').toLowerCase().slice(0, 40), said: 0 }); while (Z.r.length > 6) Z.r.shift(); save(); } /* an arrest: how it went (every step by the book or not) and what they wore (the incident sheet) */
    if (c.wvol) return;
    if (!c.wp || c.caught == null || !c.vcn || !/^[A-Z]/.test(c.vcn) || !good(c, res)) return; if (Z.w.some((x) => x.who === c.vcn)) return;
    Z.w.push({ who: String(c.vcn).slice(0, 30), lk: look(c.vcn), where: String(c.where || 'that call').slice(0, 40), what: String(c.title || '').toLowerCase().slice(0, 40), did: c.did != null ? c.did : did(), sh: sh(), used: 0 }); while (Z.w.length > 8) Z.w.shift(); save(); }
  { const w = pc().WV && pc().WV(); if (w && w.on) w.on('call', (c, res) => { try { onCall(c, res); } catch (e) {} }); }
  // the scene's lines on their way in: before the statement, the witness who came back says what they saw
  function inj(lines) { try { const Z = J(), n = sh(); if (!Array.isArray(lines) || Z.sh === n) return lines; const i = lines.findIndex((l) => l && l[0] === 'statement'); if (i < 0) return lines; const c = (lines[i][1] || {}).wc || pc().curCall; /* the statement carries its call (witness.js) */ if (!c || !c.wp || c.wvol || c.ops) return lines;
      const w = Z.w.find((x) => !x.used && x.did === did() && n > x.sh && x.who !== c.vcn); if (!w) return lines; const p = c.wp;
      const id = H.sayAs ? H.sayAs('cp_j25w', { /* cp_: a call's person, so they walk onto the stage when they speak */ name: w.who, role: 'came forward again', icon: '🙋', look: w.lk || (w.lk = nameLook(w.who)) }) : 'narr';
      const desc = (p.who ? 'A ' + p.who : 'Somebody') + (p.col && p.top ? ' in a ' + p.col + ' ' + p.top : '') + (p.veh ? ', in a ' + p.veh : ', on foot') + (p.dir ? ', toward ' + p.dir : '') + '.';
      w.used = n; Z.sh = n; c.wvol = w; save(); if (H.buzz) H.buzz('tap');
      { const st = lines[i][1], f0 = st.fx; st.fx = (ok) => { if (f0) f0(ok); if (H.stat) H.stat('witnessBack'); setTimeout(() => { if (H.award) H.award(5, 'A witness came back'); if (H.trust) H.trust(1); }, 1200); }; } /* paid when the statement they helped with is done */
      const add = [['narr', 'Someone at the edge of the scene raises a hand. You know them.'], [id, 'Officer. It\'s ' + first(w.who) + ', from ' + (w.what ? 'the ' + w.what.replace(/^(a|an|the)\s+/, '') + ' at ' : '') + w.where + '. I saw this one too. ' + desc, { ks: { topic: 'witness', learn: 'witnessBack' } }], ['@think', 'Hold on to that. Check what comes next against it.']];
      const tl = lines.findIndex((l, k) => k < i && l && l[0] === 'narr' && /^Before you talk to anyone/.test(String(l[1] || ''))); /* a tool pick before the statement (core11.js tools): she raises her hand as you arrive, before it, and the pick no longer says nobody has talked to you yet */
      if (tl >= 0) { const L2 = lines.slice(); L2[tl] = ['narr', 'Before you take a statement, how do you want to work it?']; return L2.slice(0, tl).concat(add, L2.slice(tl)); }
      return lines.slice(0, i).concat(add, lines.slice(i)); } catch (e) { return lines; } }
  self.__pcInj = inj;
  // ---------- 81: the person you arrested, back on the block ----------
  // Three or more shifts later, near where it happened: a clean arrest (every step by the book) and they're working on
  // the block (an apron, a box of stock), they turn to you and say so (+1 block trust, 5 RP); a rough one and they're
  // leaning by the same spot, back to you, and they have nothing good to say (no reward: a cost you see).
  const live = []; const hsx = (t) => { let h = 7; for (const ch of String(t)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };
  function tick() { const me = pc().P, W = pc().W; if (!me || !W || pc().inside || W.inside || !SH) { live.splice(0).forEach((L) => { try { H.unspawn(L.e); } catch (e) {} }); return; } const Z = J(), n = sh(), d = did();
    for (const L of live.slice()) if (Math.hypot(L.r.x - me.x, L.r.y - me.y) > 24 || (L.bye && performance.now() > L.bye)) { try { H.unspawn(L.e); } catch (e) {} live.splice(live.indexOf(L), 1); }
    for (const r of Z.r || []) { if (r.said || r.did !== d || n - r.sh < 3) continue; const dist = Math.hypot(r.x - me.x, r.y - me.y); let L = live.find((x) => x.r === r);
      if (!L && dist < 14 && H.spawn) { const h = hsx(r.what + r.x), lk = { skin: ['#f1c27d', '#c68642', '#8d5524', '#e0ac69', '#a56b46'][h % 5], shirt: r.hex || ['#475569', '#7f1d1d', '#1e3a8a'][h % 3], pants: '#1e293b', sex: r.sex === 'f' || r.sex === 'woman' ? 'f' : undefined, face: -1 };
        const e = H.spawn(r.x + 1.1, r.y + .9, r.clean ? Object.assign({}, lk, { kit: Object.assign({}, lk, { apron: '#14532d', prop: 'box' }) }) : lk); if (e) e.back = !r.clean; L = { r, e }; live.push(L); } /* the same shirt they were arrested in, when the sheet had one */
      if (L && L.e && !L.said && dist < 3.5 && SH.quiet() && !SH.stage()) { L.said = 1; r.said = n; save(); const e = L.e; if (r.clean) { e.back = (me.x + me.y) < (e.x + e.y); e.face = Math.sign((me.x - me.y) - (e.x - e.y)) || 1; }
        SH.say(e, mline(r.clean ? 'relClean' : 'relRough', BACK[r.clean ? 'clean' : 'rough'](r.what ? 'the ' + r.what : ''), { who: 'released', place: 'the block', mood: r.clean ? 'warm' : 'tense', topic: 'arrest' })); if (H.stat) H.stat(r.clean ? 'releasedBack' : 'releasedCold'); if (H.buzz) H.buzz('tap');
        if (r.clean) setTimeout(() => { if (H.trust) H.trust(1); if (H.award) H.award(5, 'Doing it right this time'); }, 2400); L.bye = performance.now() + 15000; return; } } }
  const api = { onCall, inj, tick, list: () => J().w, back: () => J().r || [], live: () => live.length };
  globalThis.__pcMarks25 = api; return api;
}

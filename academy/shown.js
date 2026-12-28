// Shown, not told (satisfaction list 51 and 55, journey). Two payoffs that were a radio line or a portrait are now people
// in the street, where you already look:
//  51  A safe route to school that worked (city31.js item 182, S.c31.sr[did].st 4): in the school hours (7 to 9 and 14 to
//      16) a crossing guard in a vest and cap stands at her post by the school, and a few kids walk the sidewalk to the
//      gate and go in. Walk or drive past and the guard says a word about the morning count; a kid waves.
//  55  A person you helped changes (city29.js item 188): when they wave you down, they are drawn crossing the street to
//      you, waving, while the chip is up. After that talk, on a later shift in that district, you see them living the new
//      life they told you about (an apron at a shop, books by the school, a coffee outside the church, walking with family,
//      a neighbor beside them) and they say a line as you pass. Every third shift at most, three times, then they're part of
//      the street.
//  74  A dog you got home (a good animal call with a named caller) is seen on a later shift out on a walk with its owner,
//      near where it happened, and the owner says so as you pass.
//  75  A neighbor you came out for (a good welfare, wandering, fall, smoke or alarm call with a named caller) walks up to
//      your car on a later night shift with a coffee, says why, and you get 10 RP for the cup.
//  97  Someone you talked down (a de-escalation won, S.deSeen) finds you on the street two or more shifts later, walks up
//      and thanks you in person, in the district where it happened.
// Loop: drive the city (a face you know) -> the city remembers (what you did is standing there). Reads city31's route
// state, city29's helped people (city29 calls __pcShown.wave and .changed, one line each), the weave's calls (a dog got
// home) and the de-escalation record (S.deSeen, names from deesc.js and deescvar.js); feeds the street (peds), the
// bark lane (POL.barks), the stats How to Play counts (routeSeen, changedSeen) and the buzz.
// Cheap: nothing per frame; one look a hooks2 tick, a walk-tile search once per walker (capped), at most six walkers.
// Save key: S.j17 = { cp: [{ who, t, where, did, x, y, sh, k, seen: [shift...] }], rs: { did: shift }, de: { '<id>:<take>:<shift>': { did, at, said } }, vi: [{ who, did, sh, said }] }.
const pc = () => globalThis.__pc || {};
const STEPS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1], [2, 0], [-2, 0], [0, 2], [0, -2], [3, 0], [-3, 0], [0, 3], [0, -3]]; // sidewalk tiles have gaps (a driveway, a two-lane street): a hop of up to three tiles crosses it, the way a kid crosses at the corner
const hash = (s) => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
const SKIN = ['#f1c27d', '#e0ac69', '#c68642', '#8d5524', '#ffdbac', '#a56b46'], HAIR = ['#1c1917', '#4a3728', '#8b5a2b', '#d6b370', '#6b7280', '#2a1b12'],
  SHIRT = ['#2563eb', '#16a34a', '#dc2626', '#7c3aed', '#0891b2', '#ea580c', '#be185d', '#475569'], PANTS = ['#1e293b', '#3b4a5c', '#5d4037', '#334155'];
// what the change was, by the call's title (the same groups as city29's CHANGE lines), where they turn up, and what they say
const KINDS = [
  ['family', /domestic|family|dispute|argu/i, /house|home|apart|resid|park/, { prop: 'basket' }, ['My sister says hi. We\'re walking to the market.', 'New key\'s still on my ring. Still nobody yelling.', 'We sleep through the night now. All of us.']],
  ['call', /welfare|crisis|mental|suicid|wander|confused|check on/i, /park|plaza|cafe|house|home/, { prop: 'phone' }, ['That\'s my daughter on the phone. Every morning, like I said.', 'Tuesday again tomorrow. I keep going.', 'Out for a walk. I do that now.']],
  ['work', /shoplift|theft|stole|steal|trespass/i, /cafe|diner|bak|market|shop|store|groc|rest|pizza|deli|mall|gas/, { apron: true, prop: 'box' }, ['On my break. Still got the job.', 'Morning shift again. Boss gave me a key.', 'Paid it all back, like I told you. Every cent.']],
  ['sober', /drunk|intox|disorder|overdose|substance/i, /church|park|plaza|cafe/, { prop: 'coffee' }, ['Still terrible coffee. Still coming.', 'Another month on the chip, Officer.', 'Meeting\'s at seven. I\'m early.']],
  ['school', /runaway|kid|juvenile|truan|teen|curfew|missing/i, /school|park|stad/, { prop: 'books' }, ['Got a B on the test. A real B.', 'Practice after school. I start in spring.', 'Late for class. Kidding. I\'m early.']],
  ['neighbor', /noise|neighbor|party|parking|fence|dog/i, /house|home|apart|resid/, { prop: 'plant' }, ['Me and him are fixing the other fence Saturday.', 'Group chat\'s busy tonight. Nobody\'s calling you on us.', 'Watching his dog again. She likes me now.']],
  ['pet', /\bdog|pupp/i, /park|plaza|house|home|apart|resid/, {}, ['He hasn\'t dug out once since. Fixed the fence.', 'Say hi to the officer. He remembers you.', 'Two walks a day now. He sleeps like a rock.']],
  ['walk', /./, /./, {}, ['Still better, Officer.', 'Good day today. Thought you should know.', 'Just out. Doing all right.']]];
const GUARD = ['Morning, Officer. Forty-two kids this morning.', 'Slow down, they\'re crossing. Oh, it\'s you. Thank you.', 'Not one near miss all week on this corner.', 'The little ones high-five me now. Every single one.'];
const THANKS = ['You listened that day. I kept it together after.', 'I never said thank you. So: thank you.', 'It worked out. You had a lot to do with that.'];
const COFFEE = ['Night shift again? Brought you a coffee. For the other night.', 'Here. It\'s hot. Least I can do after you came out for us.', 'Saw your car from the window. Cream, no sugar. Thank you, really.'];
const KIDS = [{ shirt: '#f59e0b', pants: '#1e3a8a' }, { shirt: '#22c55e', pants: '#334155' }, { shirt: '#ec4899', pants: '#1e293b' }, { shirt: '#38bdf8', pants: '#3b4a5c' }];

export function installShown(H) {
  const S = H.S, J = () => (S.j17 = S.j17 || { cp: [], rs: {} }), P = pc();
  const sh = () => (pc().MEM ? pc().MEM.shiftNo : 0), did = () => (pc().W || {}).did, hour = () => (pc().hourNow ? pc().hourNow() : 12);
  let walk = null, walkW = null; const live = []; // { e, role, goal, t0, who }
  const W0 = () => (H.W ? H.W() : pc().W);
  function tiles() { const W = W0(); if (!W) return null; if (walkW !== W) { walkW = W; walk = new Set((W.walk || []).map((t) => t[0] + ',' + t[1])); } return walk; }
  // a sidewalk path from one tile to another (breadth first over the walk tiles, capped), as points the walker follows
  function route(sx, sy, tx, ty) { const T = tiles(); if (!T) return null; sx |= 0; sy |= 0; tx |= 0; ty |= 0; const k0 = sx + ',' + sy, kt = tx + ',' + ty; if (!T.has(k0) || !T.has(kt)) return null;
    const prev = new Map([[k0, null]]), q = [k0]; let n = 0; while (q.length && n++ < 4000) { const k = q.shift(); if (k === kt) break; const [x, y] = k.split(',').map(Number); for (const [dx, dy] of STEPS) { const nk = (x + dx) + ',' + (y + dy); if (T.has(nk) && !prev.has(nk)) { prev.set(nk, k); q.push(nk); } } }
    if (!prev.has(kt)) return null; const out = []; for (let k = kt; k; k = prev.get(k)) { const [x, y] = k.split(',').map(Number); out.unshift([x + .5, y + .5]); } return out; }
  function nearWalk(x, y, lo, hi) { const W = W0(); if (!W || !W.walk) return null; let best = null, bd = 1e9; for (const t of W.walk) { const d = Math.hypot(t[0] + .5 - x, t[1] + .5 - y); if (d >= lo && d <= hi && d < bd) { bd = d; best = t; } } return best; }
  function farWalk(x, y, lo, hi) { const W = W0(); if (!W || !W.walk) return null; const c = W.walk.filter((t) => { const d = Math.hypot(t[0] - x, t[1] - y); return d >= lo && d <= hi; }); return c.length ? c[(Math.random() * c.length) | 0] : null; }
  const lookOf = (who) => { const h = hash(who); return { skin: SKIN[h % 6], hair: HAIR[(h >> 3) % 6], shirt: SHIRT[(h >> 6) % 8], pants: PANTS[(h >> 9) % 4] }; };
  function put(x, y, look, kit, role, extra) { if (!H.spawn) return null; const e = H.spawn(x, y, Object.assign({}, look, kit ? { kit: Object.assign({}, look, kit) } : {}, extra || {}, { face: -1 })); live.push(Object.assign({ e, role, t0: performance.now() }, extra && extra.meta)); return e; }
  function drop(L) { const i = live.indexOf(L); if (i >= 0) live.splice(i, 1); if (H.unspawn) try { H.unspawn(L.e); } catch (e) {} }
  const quiet = () => { if (pc().curCall || document.querySelector('.cutscene, .cn, .brief.sc:not(.out), .lorePop, .rv')) return false; const m = document.getElementById('modal'), d = document.getElementById('dlg'); return (!m || m.hidden) && (!d || d.hidden); }; /* a clear screen: no call, scene, sheet, dialogue or keepsake reveal (a reveal also waits while the stage is ours: items.js reads .pcStage) */
  // a shown payoff has the stage to itself for its moment: name tags and pins fade (game.js LBLA reads body.pcStage), the
  // prompts and chips near the bottom fade, and other people's bubbles are held, so the line is never covered
  if (typeof document !== 'undefined' && !document.getElementById('pcStageCss')) { const st = document.createElement('style'); st.id = 'pcStageCss'; st.textContent = 'body.pcStage .usePrompt,body.pcStage .hoverTag,body.pcStage .useRing,body.pcStage .pageChip,body.pcStage .wordChip,body.pcStage .ackChip,body.pcStage #actBtn,body.pcStage #lookBtn{opacity:0!important;pointer-events:none!important;transition:opacity .25s}'; document.head.appendChild(st); }
  let stageT = 0, stageE = null, stageB = null;
  function holdBarks(A) { if (!A) return; for (let i = A.length - 1; i >= 0; i--) if (A[i] !== stageB) A.splice(i, 1); if (!Object.prototype.hasOwnProperty.call(A, 'push')) A.push = function (...x) { return Array.prototype.push.apply(this, stageE ? x.filter((b) => b === stageB) : x); }; } /* anyone else's bubble waits its turn (held at the push, not swept after) */
  function stage(e, ms) { stageE = e; const B = document.body.classList, P = pc().POL, A = P && P.barks; B.add('pcStage'); clearTimeout(stageT);
    holdBarks(A);
    clearInterval(stage.iv); stage.iv = setInterval(() => { if (stageE) holdBarks((pc().POL || {}).barks); }, 100); /* and a sweep for any bubble added another way */
    stageT = setTimeout(() => { stageT = 0; stageE = null; stageB = null; clearInterval(stage.iv); B.remove('pcStage'); }, ms); }
  const bark = (e, text) => { const B = pc().POL && pc().POL.barks; if (B && e) { stage(e, 4600); stageB = { e, text, t: 4.6, t0: 4.6 }; B.push(stageB); } };
  const faceMe = (e) => { const me = pc().P; if (me && e) { e.face = Math.sign((me.x - me.y) - (e.x - e.y)) || 1; e.back = (me.x + me.y) < (e.x + e.y); } };
  // every shown moment starts through the pacing director, spaced from the other beats and only on a free street
  const TESTNOW = typeof location !== 'undefined' && /[?&]shown\b/.test(location.search), beat = (f, key) => (H.beat && !TESTNOW ? H.beat(f, { key, after: 2, any: true }) : f()); /* &shown (tests): no queue to wait behind */ /* any: the director spaces it from the other beats; the spawn checks the clear screen itself (quiet) */
  const walkTo = (e, path, delay) => { if (!e || !path) return; e.path = path; e.wait = delay || 0; e.keep = 1; };

  // ---------- 51: the kids walk the safe route, the guard at her post ----------
  const school = () => { const W = W0(); return W && (W.lots || []).find((l) => l.kind === 'school' && l.door); };
  const inHours = () => { const h = hour(); return (h >= 7 && h < 9) || (h >= 14 && h < 16); };
  function routeTick(me) { const d = did(), R = ((S.c31 || {}).sr || {})[d], s = school(); const on = live.filter((L) => L.role === 'guard' || L.role === 'kid');
    if (!R || R.st < 4 || !s || !inHours() || Math.hypot(s.door[0] - me.x, s.door[1] - me.y) > 26) { on.forEach(drop); return; }
    let g = on.find((L) => L.role === 'guard'); if (!routeTick.post || routeTick.post[0] !== s) routeTick.post = [s, nearWalk(s.door[0], s.door[1], 2, 5) || [s.door[0] + 2, s.door[1] + 2]]; const post = routeTick.post[1]; /* the post found once per school, not a scan of every walk tile each tick */
    if (!g) { const e = put(post[0] + .5, post[1] + .5, { skin: '#8d5524', hair: '#1c1917', shirt: '#f97316', pants: '#1e293b' }, { vest: true, hat: 'cap', hatCol: '#f97316' }, 'guard', { meta: { said: 0 } }); g = live[live.length - 1]; if (e) faceMe(e); }
    const kids = on.filter((L) => L.role === 'kid'); if (kids.length < 3 && (!routeTick.next || performance.now() > routeTick.next)) { routeTick.next = performance.now() + 2200 + Math.random() * 2400; const st = farWalk(post[0], post[1], 8, 15), path = st && route(st[0], st[1], post[0], post[1]);
      if (path) { const k = KIDS[(Math.random() * KIDS.length) | 0], e = put(st[0] + .5, st[1] + .5, { skin: SKIN[(Math.random() * 6) | 0], hair: HAIR[(Math.random() * 6) | 0], ...k }, Math.random() < .5 ? { prop: 'books' } : null, 'kid', { kid: true, s: .72, sp: .9 + Math.random() * .3 }); walkTo(e, path.concat([[s.door[0] + .5, s.door[1] + .5]])); } }
    kids.forEach((L) => { const e = L.e; if (!e.path || !e.path.length || Math.hypot(e.x - s.door[0] - .5, e.y - s.door[1] - .5) < 1) drop(L); else if (Math.hypot(e.x - me.x, e.y - me.y) < 2.4 && !L.waved) { L.waved = 1; e.wave = true; setTimeout(() => { e.wave = false; }, 1800); } });
    if (g && g.e) { faceMe(g.e); const Z = J(), n = sh(); if (Z.rs[d] !== n && quiet() && Math.hypot(g.e.x - me.x, g.e.y - me.y) < 4.5) { Z.rs[d] = n; H.saveS && H.saveS(); bark(g.e, GUARD[(n + d) % GUARD.length]); g.e.wave = true; setTimeout(() => { g.e.wave = false; }, 1600); if (H.stat) H.stat('routeSeen'); if (H.buzz) H.buzz('tap'); } } }

  // ---------- 55: the person who changed, waving you down, then living it ----------
  const kindOf = (t) => KINDS.find((k) => k[1].test(t || '')) || KINDS[KINDS.length - 1];
  function wave(h) { const me = pc().P; if (!me || !h || live.some((L) => L.role === 'waver')) return; const st = farWalk(me.x, me.y, 4, 7), path = st && route(st[0], st[1], ...(nearWalk(me.x, me.y, 0, 2.5) || [me.x, me.y]));
    if (!st) return; const e = put(st[0] + .5, st[1] + .5, lookOf(h.who), null, 'waver', { sp: 1.6, meta: { who: h.who } }); if (!e) return; e.wave = true; if (path) walkTo(e, path); }
  function changed(h) { const Z = J(), k = h.k || kindOf(h.t)[0]; if (!Z.cp.some((c) => c.who === h.who && c.where === h.where)) { Z.cp.push({ who: h.who, t: h.t, where: h.where, did: h.did, x: h.x, y: h.y, sh: sh(), k, seen: [] }); while (Z.cp.length > 12) Z.cp.shift(); H.saveS && H.saveS(); }
    const L = live.find((x) => x.role === 'waver'); if (L) { L.e.wave = false; L.leave = performance.now() + 9000; faceMe(L.e); } }
  function waverTick(me) { live.filter((L) => L.role === 'waver').forEach((L) => { const e = L.e, t = performance.now(); if (L.leave) { if (t > L.leave) drop(L); else if (!e.path || !e.path.length) { const f = farWalk(e.x, e.y, 6, 10), p = f && route(e.x, e.y, f[0], f[1]); if (p) walkTo(e, p); e.wave = false; } return; }
    if (!e.path || !e.path.length) faceMe(e); if (t - L.t0 > 30000 || Math.hypot(e.x - me.x, e.y - me.y) > 30) drop(L); }); }
  function lifeTick(me) { const Z = J(), d = did(), n = sh(); let L = live.find((x) => x.role === 'life');
    if (L) { const e = L.e, c = L.c; if (Math.hypot(e.x - me.x, e.y - me.y) > 34 || did() !== c.did || L.n !== n) { /* left behind, another district, or a new shift */ live.filter((x) => x.role === 'life' || x.role === 'lifeMate').forEach(drop); return; }
      if (!L.said && quiet() && Math.hypot(e.x - me.x, e.y - me.y) < 4) { L.said = 1; c.seen.push(n); H.saveS && H.saveS(); faceMe(e); e.wave = true; setTimeout(() => { e.wave = false; }, 1600); const K = KINDS.find((k) => k[0] === c.k) || KINDS[6]; bark(e, K[4][(c.seen.length - 1) % K[4].length]); if (H.stat) H.stat('changedSeen'); if (H.buzz) H.buzz('tap'); L.leave = performance.now() + 20000; } else if (L.leave && performance.now() > L.leave) live.filter((x) => x.role === 'life' || x.role === 'lifeMate').forEach(drop); return; } /* said their line: back to their day, and the street is free for the next face */
    if (lifeTick.at === n || !quiet()) return; const c = Z.cp.filter((x) => x.did === d && n > x.sh && x.seen.length < 3 && (!x.seen.length || n - x.seen[x.seen.length - 1] >= 3)).sort((x, y) => x.seen.length - y.seen.length || y.sh - x.sh)[0]; /* one face a shift: someone you haven't seen yet first */ if (!c) return; lifeTick.at = n; beat(() => spawnLife(c, n), 'shLife'); }
  function spawnLife(c, n) { const me = pc().P; if (!me || !quiet() || live.some((x) => x.role === 'life')) { lifeTick.at = -1; return; } let L;
    const W = W0(), K = KINDS.find((k) => k[0] === c.k) || KINDS[6], lots = (W.lots || []).filter((l) => l.door && K[2].test(l.kind || '')), lot = lots.sort((a, b) => Math.hypot(a.door[0] - c.x, a.door[1] - c.y) - Math.hypot(b.door[0] - c.x, b.door[1] - c.y))[0];
    const spot = lot ? nearWalk(lot.door[0], lot.door[1], .5, 3) : nearWalk(c.x, c.y, 0, 4); if (!spot) return; const lk = lookOf(c.who), kid = c.k === 'school';
    put(spot[0] + .5, spot[1] + .5, lk, K[3], 'life', Object.assign({ meta: { c } }, kid ? { s: .86 } : {}, c.k === 'pet' ? { dog: true, sp: .8 } : {})); L = live[live.length - 1]; L.c = c; L.n = n;
    if (c.k === 'pet') { const f = farWalk(spot[0], spot[1], 4, 7), p = f && route(spot[0], spot[1], f[0], f[1]); if (p) walkTo(L.e, p.concat(p.slice().reverse())); } /* out on the walk, there and back */
    if (c.k === 'family' || c.k === 'neighbor') { const m = nearWalk(spot[0] + 1, spot[1], .8, 2); if (m) { const e2 = put(m[0] + .5, m[1] + .5, lookOf(c.who + '+'), null, 'lifeMate'); if (e2) { e2.face = -1; L.e.face = 1; } } } }

  // ---------- 74: a dog you got home (the weave's call event) ----------
  function onCall(c, res) { if (!c || c.ops || !c.vcn || !/^[A-Z]/.test(c.vcn) || !/\bdog|pupp/i.test((c.title || '') + ' ' + (c.desc || ''))) return; const good = c.ended ? c.ended.good !== false : !((res && res.choices) || []).some((o) => o && (o.bad || o.trust < 0)); if (!good) return;
    changed({ k: 'pet', who: String(c.vcn).slice(0, 30), t: String(c.title || ''), where: String(c.where || '').slice(0, 40), x: c.x, y: c.y, did: c.did != null ? c.did : did() }); }
  const RESCUE = /welfare|wander|fell\b|fall|elder|older|confused|stuck|trapped|smoke|check on|locked out|alarm/i;
  function onVisit(c, res) { if (!c || c.ops || !c.vcn || !/^[A-Z]/.test(c.vcn) || !RESCUE.test(c.title || '')) return; const good = c.ended ? c.ended.good !== false : !((res && res.choices) || []).some((o) => o && (o.bad || o.trust < 0)); if (!good) return;
    const Z = J(); Z.vi = Z.vi || []; if (Z.vi.some((v) => v.who === c.vcn)) return; Z.vi.push({ who: String(c.vcn).slice(0, 30), did: c.did != null ? c.did : did(), sh: sh(), said: 0 }); while (Z.vi.length > 8) Z.vi.shift(); H.saveS && H.saveS(); }
  { const w = pc().WV && pc().WV(); if (w && w.on) w.on('call', (c, res) => { try { onCall(c, res); } catch (e) {} try { onVisit(c, res); } catch (e) {} }); }
  // ---------- 97: the person you talked down thanks you in person ----------
  let DE = null, DV = null; import('./deesc.js').then((M) => { DE = M.ENCOUNTERS; }).catch(() => {}); import('./deescvar.js').then((M) => { DV = M.VAR; }).catch(() => {});
  function deScan() { const Z = J(); Z.de = Z.de || {}; /* a handful of encounters: cheap to look at each tick */ for (const [id, z] of Object.entries(S.deSeen || {})) { if (!z || (z.o || {})[z.v || 0] !== 'win' || z.sh == null) continue; const k = id + ':' + (z.v || 0) + ':' + z.sh; if (!Z.de[k]) { Z.de[k] = { did: did(), at: z.sh }; H.saveS && H.saveS(); } } }
  function whoOf(k) { const [id, v] = k.split(':'), e = (DE || []).find((x) => x.id === id), V = +v && DV && DV[id] && DV[id][+v - 1]; return (V && V.who) || (e && e.who) || null; }
  function thankTick(me) { const Z = J(), n = sh(), d = did(); deScan(); let L = live.find((x) => x.role === 'thanks');
    if (L) { const e = L.e; if (!L.said && quiet() && Math.hypot(e.x - me.x, e.y - me.y) < 2.6) { L.said = 1; Z.de[L.k].said = n; H.saveS && H.saveS(); e.wave = false; e.path = []; e.wait = 1e9; faceMe(e); bark(e, 'It\'s ' + L.who.split(' ')[0] + '. ' + THANKS[Object.values(Z.de).filter((x) => x.said).length % THANKS.length]); L.leave = performance.now() + 7000; if (H.stat) H.stat('thankedInPerson'); if (H.buzz) H.buzz('moment'); }
      else if (L.leave && performance.now() > L.leave) drop(L); else if (!L.said && performance.now() - L.t0 > 40000) drop(L); else if (!L.said && (!e.path || !e.path.length)) { const t = nearWalk(me.x, me.y, 0, 2.5), p = t && route(e.x, e.y, t[0], t[1]); if (p) walkTo(e, p); } return; }
    if (thankTick.at === n || !quiet() || (pc().P || {}).inCar) return; const k = Object.keys(Z.de || {}).find((x) => { const r = Z.de[x]; return r.did === d && !r.said && n - r.at >= 2; }); if (!k) return; const who = whoOf(k); if (!who) return; thankTick.at = n; beat(() => spawnThanks(k, who), 'shThanks'); }
  function spawnThanks(k, who) { const me = pc().P; if (!me || !quiet() || live.some((x) => x.role === 'thanks')) { thankTick.at = -1; return; } let L;
    const st = farWalk(me.x, me.y, 5, 8); if (!st) return; const e = put(st[0] + .5, st[1] + .5, lookOf(who), null, 'thanks', { sp: 1.3 }); if (!e) return; L = live[live.length - 1]; L.k = k; L.who = who; e.wave = true; const t = nearWalk(me.x, me.y, 0, 2.5), p = t && route(st[0], st[1], t[0], t[1]); if (p) walkTo(e, p); }

  // ---------- 75: coffee to the car on a night shift ----------
  const night = () => { const h = hour(); return h >= 19 || h < 5; };
  function visitTick(me) { const Z = J(), n = sh(), d = did(); let L = live.find((x) => x.role === 'coffee');
    if (L) { const e = L.e; if (!L.said && quiet() && Math.hypot(e.x - me.x, e.y - me.y) < 2.4) { L.said = 1; L.v.said = n; H.saveS && H.saveS(); e.path = []; e.wait = 1e9; faceMe(e); bark(e, COFFEE[(Z.vi.filter((v) => v.said).length - 1 + COFFEE.length) % COFFEE.length]); { const nm = L.v.who.split(' ')[0]; setTimeout(() => { if (H.award) H.award(10, 'A coffee from ' + nm); }, 2600); } /* the line first, then the reward flies to the meter */ if (H.stat) H.stat('coffeeVisit'); if (H.buzz) H.buzz('moment'); L.leave = performance.now() + 7000; }
      else if ((L.leave && performance.now() > L.leave) || (!L.said && performance.now() - L.t0 > 45000)) drop(L); else if (!L.said && (!e.path || !e.path.length)) { const t = nearWalk(me.x, me.y, 0, 2.5), p = t && route(e.x, e.y, t[0], t[1]); if (p) walkTo(e, p.concat([[me.x + .6, me.y + .4]])); } return; }
    if (visitTick.at === n || !night() || !quiet() || !me.inCar || me.moving) return; const v = (Z.vi || []).find((x) => x.did === d && !x.said && n - x.sh >= 2); if (!v) return; visitTick.at = n;
    beat(() => spawnVisit(v), 'shCoffee'); }
  function spawnVisit(v) { const me = pc().P, n = sh(); if (!me || !quiet() || live.some((x) => x.role === 'coffee')) { visitTick.at = -1; return; } let L;
    const st = farWalk(me.x, me.y, 5, 8); if (!st) return; const e = put(st[0] + .5, st[1] + .5, lookOf(v.who), { prop: 'coffee' }, 'coffee', { sp: 1.1 }); if (!e) return; L = live[live.length - 1]; L.v = v; const t = nearWalk(me.x, me.y, 0, 2.5), p = t && route(st[0], st[1], t[0], t[1]); if (p) walkTo(e, p.concat([[me.x + .6, me.y + .4]])); }

  const CALM = typeof location !== 'undefined' && /[?&]calm\b/.test(location.search) && !/[?&]shown\b/.test(location.search); /* &calm holds the city's own moments (these too); &shown lets a test see them */
  function tick() { const me = pc().P, W = W0(); if (CALM || !me || !W || W.inside || pc().inside) { live.slice().forEach(drop); return; } if (stageE) { const P = pc().POL; holdBarks(P && P.barks); if (P && P.barks && stageB && stageB.t > 0 && P.barks.indexOf(stageB) < 0) P.barks.push(stageB); } /* the bark list can be swapped for a new array: hold that one too */ const G = pc().peds || []; live.slice().forEach((L) => { if (!G.includes(L.e)) { const i = live.indexOf(L); if (i >= 0) live.splice(i, 1); } });
    try { routeTick(me); } catch (e) {} try { waverTick(me); } catch (e) {} try { lifeTick(me); } catch (e) {} try { thankTick(me); } catch (e) {} try { visitTick(me); } catch (e) {} }
  const api = { tick, wave, changed, onCall, deScan,  live: () => live.map((L) => ({ role: L.role, x: L.e.x, y: L.e.y, kit: L.e.kit, wave: !!L.e.wave, dog: !!L.e.dog, path: (L.e.path || []).length })), route, state: J, KINDS };
  globalThis.__pcShown = api; return api;
}

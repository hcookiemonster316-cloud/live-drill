// Shown, part three (satisfaction list, show-don't-tell 66 and 90): the good and the bad both leave something you see.
//  66  A good call with a family (a lost kid found, a runaway home, a domestic settled, a welfare check with children)
//      sends a thank-you: on a later shift, inside Patrol HQ, a crayon drawing is pinned on the board by the lockers (a
//      police car, a big sun, THANK YOU in red). Walk past it and you read who it's from, once; Castillo leaves it up.
//  90  Lost trust shows too: a shop call that went badly leaves that shop's blinds down to you for three shifts (the door
//      shade drawn, the OPEN sign turned), and someone passing tells you the owner stopped calling. A regular who used to
//      wave already turns away on a block that lost faith (record.js); this is the business that gave up on you.
// Loop: the city remembers -> your career grows (a thank-you you keep) or costs you (a door that stays shut). Reads the
// weave's call event (title, caller, kind of place, how it ended) and the interior you're in; feeds the street and HQ
// (lazy draw lists self.__pcDL and self.__pcDLi), shown.js's stage for the line, morale and RP for the drawing, and the
// stats How to Play counts (cardPinned, shopShut).
// Cheap: a few strokes, drawn only when on screen; one check a second; capped lists.
// Save key: S.j23 = { cards: [{ who, sh, seen }], shut: [{ x, y, did, sh, w, said }] }.
import { iso } from './world.js';
import { mline, personLook } from './markline.js';
const pc = () => globalThis.__pc || {};
const FAMILY = /domestic|family|lost child|missing (?:child|kid|boy|girl)|runaway|kid|child|baby|toddler|teen|son\b|daughter|mother|father|parents|custody|welfare check/i;
const SHOPK = /shop|pawn|pharmacy|mall|diner|gas|market|bak|cafe|store|deli|groc|strip/;
// the passer-by at a shop that gave up on you (picked through talkstate, markline.js)
const LOST = (w) => ['The owner stopped calling you people after last time. Says what\'s the point.', 'Blinds have been down since your last visit. The owner handles their own problems now.', 'Used to call about everything, that shop. Not since that day.',
  { t: 'They open the back door for regulars only now. ' + (w || 'That place') + ' used to be open till nine.', is: 'evening' }, { t: 'Even the morning crowd goes around the side now. Shade stays down.', is: 'morning' }];
const KIDN = ['Mia', 'Leo', 'Ava', 'Noah', 'Zoe', 'Eli', 'Luna', 'Sam', 'Rosie', 'Theo'];
const hs = (s) => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };

export function installMarks23(H, SH) {
  const S = H.S, J = () => (S.j23 = S.j23 || { cards: [], shut: [] }), save = () => H.saveS && H.saveS();
  const sh = () => (pc().MEM ? pc().MEM.shiftNo : 0), did = () => (pc().W || {}).did;
  const good = (c, res) => (c.ended ? c.ended.good !== false : !((res && res.choices) || []).some((o) => o && (o.bad || o.trust < 0)));
  function onCall(c, res) { if (!c || c.ops || c.x == null) return; const Z = J(), t = (c.title || '') + ' ' + (c.desc || c.text || ''), ok = good(c, res);
    if (ok && FAMILY.test(t)) { const who = String(c.vcn || c.caller || '').trim(), fam = who ? who.split(' ').slice(-1)[0] : ''; Z.cards.push({ who: fam ? 'the ' + fam + ' kids' : 'a family on ' + (c.where || 'your beat'), sh: sh(), seen: 0, par: /^[A-Z]/.test(who) ? who.slice(0, 30) : '', kid: KIDN[hs(who + (c.title || '')) % KIDN.length], where: String(c.where || '').slice(0, 40), lk: parLook(who) }); while (Z.cards.length > 5) Z.cards.shift(); save(); }
    if (!ok && SHOPK.test(c.kind || '')) { const W = pc().W, l = W && (W.lots || []).filter((q) => q.door).sort((a, b) => Math.hypot(a.door[0] - c.x, a.door[1] - c.y) - Math.hypot(b.door[0] - c.x, b.door[1] - c.y))[0]; if (l) { const ds = (pc().doorSpot && pc().doorSpot(l)) || [l.door[0] + .5, l.door[1] - .2]; Z.shut = Z.shut.filter((s) => !(s.did === (c.did != null ? c.did : did()) && Math.hypot(s.x - ds[0], s.y - ds[1]) < 2)); Z.shut.push({ x: ds[0], y: ds[1] + .35, did: c.did != null ? c.did : did(), sh: sh(), w: l.name || '', said: 0, lk: parLook(String(c.vcn || '')) }); while (Z.shut.length > 4) Z.shut.shift(); save(); } } }
  { const w = pc().WV && pc().WV(); if (w && w.on) w.on('call', (c, res) => { try { onCall(c, res); } catch (e) {} }); }
  const parLook = (name) => personLook(name); /* the caller as the call ends: the parent at HQ is that person */
  const shutNow = () => { const n = sh(), d = did(); return J().shut.filter((s) => s.did === d && n > s.sh && !s.mend); }; /* down until you mend it (the knock) */
  // a shop that gave up on you doesn't call: dispatch's lot pick skips it (echoes.js settled() reads this), so its calls
  // stop until the owner talks to you again
  self.__pcShut = (where) => { if (!where) return false; const n = sh(), d = did(); return J().shut.some((s) => s.w === where && s.did === d && n > s.sh && !s.mend); };
  const pinned = () => { const n = sh(); return J().cards.filter((c) => n > c.sh).slice(-3); }; /* up to three on the board, newest last */

  // ---------- 90: the blinds down at the shop that gave up on you ----------
  function blinds(ctx, s) { const [sx, sy] = iso(s.x, s.y - .4); ctx.save(); ctx.fillStyle = 'rgba(12,16,28,.5)'; ctx.fillRect(sx - 8.5, sy - 25.5, 17, 19); ctx.fillStyle = '#d6cfc2'; ctx.fillRect(sx - 8, sy - 25, 16, 18); ctx.fillStyle = '#b8af9f'; for (let i = 0; i < 6; i++) ctx.fillRect(sx - 8, sy - 23 + i * 3, 16, .8); /* a pull shade over the glass */
    ctx.fillStyle = '#7f1d1d'; ctx.fillRect(sx - 5, sy - 15, 10, 4.4); ctx.fillStyle = '#fecaca'; ctx.fillRect(sx - 4, sy - 13.6, 8, 1.2); /* the sign turned to its red side */ ctx.restore(); }
  let cache = null, cacheT = 0;
  function draw(list, vis, ctx, now) { if (pc().inside) return; if (!cache || now - cacheT > 1000) { cache = shutNow(); cacheT = now; } for (const s of cache) { const [sx, sy] = iso(s.x, s.y); if (vis(sx, sy)) list.push({ d: s.x + s.y + 3.8, f: () => blinds(ctx, s) }); } }
  (self.__pcDL = self.__pcDL || []).push(draw);
  function shutTick(me) { if (!SH.quiet() || SH.stage()) return; for (const s of cache || shutNow()) { if (s.said || Math.hypot(s.x - me.x, s.y - me.y) > 5) continue;
      const p = (pc().peds || []).filter((q) => !q.keep && !q.dog && !q.bike && !q.kid && Math.hypot(q.x - s.x, q.y - s.y) < 7).sort((a, b) => Math.hypot(a.x - me.x, a.y - me.y) - Math.hypot(b.x - me.x, b.y - me.y))[0]; if (!p) return;
      s.said = sh(); save(); p.path = []; p.wait = 6; SH.say(p, mline('lost', LOST(s.w), { who: 'passer-by', place: s.w, mood: 'tense', topic: 'shop' })); if (H.stat) H.stat('shopShut'); if (H.buzz) H.buzz('tap'); return; } } /* no reward: a cost you see, and a reason to win the block back */

  // ---------- mending it: a knock at the shade ----------
  // On foot at the door of a shop whose blinds are down for you, one chip: Knock. The owner lifts the shade and talks
  // through the glass (a face in the dialogue box); you can listen, own it, or stand on procedure. The two that mend it
  // lift the blinds for good: the OPEN sign turns back, the shop calls dispatch again (next shift it calls and asks for
  // you by name, S.followCalls), +2 block trust, 10 RP. Standing on procedure keeps the shade down (try again next shift).
  // Reads the shut list and talkstate (the dialogue's ts); feeds dispatch (echoes.js settled), block trust, RP, the
  // follow-up call and the stats How to Play counts (shopKnock, shopMended).
  let knockS = null;
  function knockSnd() { try { if (S.sound === false) return; const A = pc().AC && pc().AC(); if (!A || !A.createOscillator) return; for (let i = 0; i < 3; i++) { const t = A.currentTime + i * .17, o = A.createOscillator(), g = A.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(240 - i * 8, t); o.frequency.exponentialRampToValueAtTime(90, t + .06); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.12, t + .004); g.gain.exponentialRampToValueAtTime(.0001, t + .09); o.connect(g); g.connect(A.destination); o.start(t); o.stop(t + .1); } } catch (e) {} } /* knuckles on glass: a short falling thump, three times */
  function knockTick(me) { if (me.inCar || pc().curCall || !SH.quiet() || SH.stage()) return; const n = sh(); for (const s of cache || shutNow()) { if (s.kn === n || Math.hypot(s.x - me.x, s.y - me.y) > 1.9) continue; if (knockS === s) return; knockS = s;
      const ack = H.ackChip || globalThis.__pcAck; if (!ack) return; ack('Knock at ' + (s.w || 'the shop'), () => knock(s)); return; } }
  // the owner talks to you from behind their own door glass: on the stage they stand a step back inside, under a pane
  // with its frame, a cool tint and two streaks of reflection, the shade pulled up only a few inches above their head;
  // own it or listen and the shade rolls the rest of the way up, stand on procedure and it comes back down over them.
  // Drawn on the stage's own canvas through its moment hooks (st.mo edits the cast, st.moAfter paints the pane), so
  // nothing sits over the conversation; one rect, two lines and a gradient a frame, only while this talk is up.
  function glass(id, kOf) { let tries = 0; const on = () => { const st = pc().SC && pc().SC.stageOn; if (!st || st.car) { if (++tries < 20 && !document.getElementById('dlg').hidden) setTimeout(on, 100); return; } if (st.mo || st.moAfter) return; /* a partner moment has the stage */
      let who = null, sh0 = .3, t0 = performance.now(); const lit = !!(pc().S && pc().S.cfg && pc().S.cfg.motion === false);
      st.mo = (now, cast) => { if (document.getElementById('dlg').hidden) { st.mo = null; st.moAfter = null; return null; } const e = cast.find((x) => x[8] === id); if (e) { e[2] *= .9; e[6] = (e[6] || 0) - 12; who = e; } return null; };
      st.moAfter = (g, now) => { const e = who; if (!e) return; const k = kOf(), to = k === 2 ? 1 : k >= 0 ? -.05 : .3, dt = Math.min(.05, (now - t0) / 1000); t0 = now; sh0 = lit ? to : sh0 + (to - sh0) * Math.min(1, dt * 2.4);
        const sc = e[2], x = e[1], fy = st.set.fl + 20 + (e[6] || 0), top = fy - 61 * sc - 6, w = 26 * sc, x0 = x - w, x1 = x + w, hgt = fy + 3 - top;
        g.save(); const gr = g.createLinearGradient(x0, top, x1, fy); gr.addColorStop(0, 'rgba(150,190,220,.30)'); gr.addColorStop(1, 'rgba(70,100,140,.22)'); g.fillStyle = gr; g.fillRect(x0, top, x1 - x0, hgt);
        g.strokeStyle = 'rgba(255,255,255,.16)'; g.lineWidth = 3 * sc; g.beginPath(); g.moveTo(x0 + w * .3, fy); g.lineTo(x0 + w * 1.1, top); g.moveTo(x0 + w * .95, fy); g.lineTo(x0 + w * 1.45, top + hgt * .35); g.stroke();
        const shy = Math.max(0, Math.min(1, sh0)); if (shy > 0) { g.fillStyle = '#d6c7a1'; g.fillRect(x0, top, x1 - x0, hgt * shy); g.fillStyle = 'rgba(0,0,0,.14)'; for (let yy = top + 3; yy < top + hgt * shy - 1; yy += 3.2 * sc) g.fillRect(x0, yy, x1 - x0, .8); g.fillStyle = '#8a7a55'; g.fillRect(x0, top + hgt * shy - 2, x1 - x0, 2); }
        const op = k === 0 || k === 1, sw = 19 * sc, sx = x - sw / 2 - 4 * sc, sy = top + hgt * Math.max(.3, Math.min(.62, shy)) + 4; g.fillStyle = '#f8fafc'; g.fillRect(sx, sy, sw, 8 * sc); g.fillStyle = op ? '#15803d' : '#b91c1c'; g.font = '800 ' + Math.round(5.4 * sc) + 'px "Meridian",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(op ? 'OPEN' : 'CLOSED', sx + sw / 2, sy + 4.2 * sc); /* the sign on the glass turns with the answer */
        g.fillStyle = 'rgba(15,23,42,.5)'; g.fillRect(x0, fy - 9 * sc, x1 - x0, 9 * sc + 3); /* the kick plate */ g.strokeStyle = '#1f2937'; g.lineWidth = 3.2; g.strokeRect(x0, top, x1 - x0, hgt); g.fillStyle = '#cbd5e1'; g.fillRect(x1 - 6 * sc, fy - 30 * sc, 2.4 * sc, 6 * sc); /* the frame and its handle */ g.restore(); };
    }; on(); }
  function knock(s) { const n = sh(); if (s.kn === n || s.mend) return; s.kn = n; save(); if (H.stat) H.stat('shopKnock'); if (H.buzz) H.buzz('tap'); knockSnd(); /* three knocks on glass */
    const lk = s.lk || { sex: hs(s.w) & 1 ? 'f' : 'm', shirt: '#14532d', pants: '#1e293b', skin: ['#f1c27d', '#c68642', '#8d5524', '#e0ac69'][hs(s.w) % 4], hair: '#2a1b12' };
    const own = H.sayAs ? H.sayAs('j23own', { name: 'The owner', role: s.w || 'the shop', icon: '🏪', look: { shirt: lk.shirt, pants: lk.pants, hair: lk.hair, skin: lk.skin, sex: lk.sex, ph: hs(s.w) % 997, acc: 'none' } }) /* a civilian look (a kit would dress them in a uniform) */ : 'narr';
    let k = -1; const opts = [
      { t: '"Tell me how that call went from your side. I\'m listening."', keepT: 1, fx: () => { k = 0; }, reply: [[own, '(a long breath) You came in, you talked over me, you left. I had to clean up after.'], [own, '(the shade goes up the rest of the way) Okay. Okay. I\'ll call next time.']] },
      { t: '"That call went wrong, and some of that is on us. I\'m sorry."', keepT: 1, fx: () => { k = 1; }, reply: [[own, 'Huh. Nobody said that. Not once.'], [own, '(they turn the sign back to OPEN) All right. Door\'s open. Phone too.']] },
      { t: '"We followed procedure that day. There\'s nothing to fix here."', keepT: 1, fx: () => { k = 2; }, reply: [[own, 'Then we\'re done here, Officer.'], ['narr', 'The shade comes back down.']] }];
    const lines = [['narr', 'You knock on the glass. The shade lifts a few inches, and the owner looks out at you from behind the door.'], [own, 'Oh. It\'s you.'], ['choice', opts, 'At the door', { noIdle: 1, noQuiet: 1 }]];
    const done = () => { if (k < 0) return; if (k === 2) { if (H.stat) H.stat('shopRebuffed'); return; } s.mend = n; save(); cache = null; if (H.stat) H.stat('shopMended'); if (H.buzz) H.buzz('moment');
      setTimeout(() => { if (H.trust) { H.trust(1); H.trust(1); } if (H.award) H.award(10, 'Mended it with ' + (s.w || 'the shop')); }, 900);
      (S.followCalls = S.followCalls || []).push({ did: s.did, sh: n + 1, x: Math.floor(s.x), y: Math.floor(s.y - .35), title: (s.w || 'A shop owner') + ' calls in, asks for you by name', prio: 3, text: '(over the radio) The owner at ' + (s.w || 'the shop') + ' is calling again. Says somebody keeps parking across the loading door, and asked for you.' }); save(); };
    if (H.dialogue) { H.dialogue(lines, done, { kicker: (s.w || 'THE SHOP').toUpperCase() + ' · THE SHADE', focus: [s.x, s.y], ts: { kind: 'talk', place: s.w || 'shop', mood: 'tense', cast: { j23own: { name: 'The owner', want: 'to be heard', fear: 'being talked over again', hides: 'that they miss calling' } } } }); glass(own, () => k); } }

  // ---------- 66: the drawing on the board at HQ ----------
  // inside HQ the board by the lockers is the interior's 'detail' furniture (interiors.js DETAILS.hq); a card is pinned on
  // its cork, drawn over the board's face, and the line is the detail you notice once a visit
  const board = () => { const W = pc().W; return W && (W.props || []).find((p) => p.t === 'furn' && p.k === 'detail' && p.obj === 'board'); };
  const atHQ = () => { const I = pc().inside; return !!I && /hq|patrol hq|police/i.test(String((I.lot && (I.lot.kind + ' ' + (I.lot.name || ''))) || I.key || '')); };
  function card(ctx, sx, sy, i, n) { const x = sx - 7 + i * 5, y = sy - 28 + (i % 2) * 1.5; ctx.save(); ctx.translate(x + 2, y + 2); ctx.rotate((i - 1) * .12); ctx.translate(-(x + 2), -(y + 2));
    ctx.fillStyle = 'rgba(12,16,28,.5)'; ctx.fillRect(x - .5, y - .5, 6, 5); ctx.fillStyle = '#fffbeb'; ctx.fillRect(x, y, 5, 4); ctx.fillStyle = '#facc15'; ctx.fillRect(x + 3.2, y + .4, 1.2, 1.2); /* the big sun */ ctx.fillStyle = '#1d4ed8'; ctx.fillRect(x + .6, y + 2.2, 2.6, 1); ctx.fillStyle = '#dc2626'; ctx.fillRect(x + .5, y + .5, 2, .6); /* a police car, THANK YOU in red */ ctx.fillStyle = '#ef4444'; ctx.fillRect(x + 2.1, y - .6, .8, .8); /* the pin */ ctx.restore(); void n; }
  function drawIn(list, vis, ctx) { if (!atHQ()) return; const b = board(), P = pinned(); if (!b || !P.length) return; const [sx, sy] = iso(b.x, b.y); if (!vis(sx, sy)) return; list.push({ d: b.x + b.y + .02, f: () => P.forEach((c, i) => card(ctx, sx, sy, i, P.length)) }); }
  (self.__pcDLi = self.__pcDLi || []).push(drawIn);
  // the line comes the interior's own way: the board is the room's telling detail (W.details, game.js), noticed as a
  // caption when you walk past; the card goes at the front of it, and it counts once the caption has played
  // 66 with a face: on the first visit after it's pinned, the kid who drew it is at the board with their parent (the
  // caller from that day, in their own look). Walk up (or tap them) and the kid shows you the drawing in the dialogue
  // box, the parent says why they came in, and you get a word back (two lines that fit; talkstate). Then the card is
  // the board's detail, read as you pass on later visits.
  let fam = null;
  function famPlace(W, b, c) { if (fam && fam.W === W) return fam; if (!c.kid) c.kid = KIDN[hs(c.who) % KIDN.length]; const L = c.lk || {}, h = hs(c.kid + c.who), kidLk = { shirt: ['#f59e0b', '#22c55e', '#ec4899', '#38bdf8'][h % 4], pants: '#1e3a8a' }, sexK = /^(Mia|Ava|Zoe|Luna|Rosie)$/.test(c.kid) ? 'f' : 'm';
    const mk = (x, y, kit, skin, sex, kid) => ({ x, y, kit: Object.assign({ hat: 'none', j23: kid ? 'k' : 'p' }, kit), skin, j23f: 1, _look: Object.assign({ kit: Object.assign({ hat: 'none', j23: kid ? 'k' : 'p' }, kit), skin, sex, moving: false, face: -1 }, kid ? { kid: true, s: .72 } : {}) });
    const skin = L.skin || ['#f1c27d', '#c68642', '#8d5524', '#e0ac69'][h % 4], kd = mk(b.x + .7, b.y + .9, kidLk, skin, sexK, true), pa = mk(b.x + 1.5, b.y + .7, { shirt: L.shirt || '#475569', pants: L.pants || '#1e293b' }, skin, L.sex || (h & 2 ? 'f' : 'm'), false);
    kd.act = pa.act = () => famTalk(c); (W.staff = W.staff || []).push(kd, pa); fam = { W, c, kd, pa, t: performance.now() }; return fam; }
  function famTalk(c) { if (!fam || fam.said || !H.dialogue) return; fam.said = 1; if (!c.kid) c.kid = KIDN[hs(c.who) % KIDN.length]; const pn = c.par || 'Their parent', first = pn.split(' ')[0];
    const kid = H.sayAs ? H.sayAs('j23kid', { name: c.kid, role: c.who, icon: '🖍️', look: { shirt: fam.kd.kit.shirt, pants: fam.kd.kit.pants, skin: fam.kd.skin, hair: '#2a1b12', kid: true, top: 'jacket', build: 'heavy', sex: fam.kd._look.sex, ph: hs(c.kid) % 997, acc: 'none' } /* the jacket two sizes too big */ }) : 'narr';
    const par = H.sayAs ? H.sayAs('j23par', { name: pn, role: c.where ? 'from ' + c.where : 'a parent', icon: '👪', look: { shirt: fam.pa.kit.shirt, pants: fam.pa.kit.pants, skin: fam.pa.skin, hair: (c.lk || {}).hair || '#2a1b12', sex: fam.pa._look.sex, ph: hs(pn) % 997 } }) : 'narr';
    const opts = [{ t: '"Did you draw the sun first, or the car?"', keepT: 1, fx: () => {}, reply: [[kid, 'The sun. It\'s always the sun first. Then you.']] }, { t: '"That\'s staying up all year. Thank you, ' + c.kid + '."', keepT: 1, fx: () => {}, reply: [[kid, '(to ' + first + ') All YEAR. It\'s staying all year.']] }];
    const lines = [['narr', 'A kid in a jacket two sizes too big is waiting for you by the board, pointing at a crayon drawing.'], [kid, 'That\'s you! That\'s your car. The sun is because you came.'], [par, 'We wanted to bring it in ourselves. The sergeant said she\'d pin it where you\'d see it.'], ['choice', opts, 'A word back', { noIdle: 1, noQuiet: 1 }], ['narr', 'Castillo walks past, looks at the drawing, and leaves it right where it is.']];
    const dlg = document.getElementById('dlg'), noCard = () => { const bt = dlg && dlg.querySelector('[data-c=card]'), nm = dlg && dlg.querySelector('.dlgPlate b'); if (bt && !bt.hidden && dlg.textContent.indexOf(c.kid) >= 0 && nm && nm.textContent.trim() === c.kid) bt.hidden = true; }, mo = dlg && typeof MutationObserver === 'function' ? new MutationObserver(noCard) : null; /* nobody swaps numbers with a child */
    if (mo) mo.observe(dlg, { subtree: true, childList: true, attributes: true, attributeFilter: ['hidden'] });
    H.dialogue(lines, () => { if (mo) mo.disconnect(); c.seen = sh(); save(); if (H.stat) { H.stat('cardPinned'); H.stat('cardFamily'); } if (H.buzz) H.buzz('moment'); setTimeout(() => { if (H.award) H.award(5, 'A thank-you on the board'); }, 900); const W = pc().W; if (W && W.staff && fam) W.staff = W.staff.filter((x) => x !== fam.kd && x !== fam.pa); },
      { kicker: 'PATROL HQ · THE BOARD', focus: [fam.kd.x, fam.kd.y], ts: { kind: 'talk', place: 'Patrol HQ', mood: 'warm', cast: { j23kid: { name: c.kid, want: 'you to see the drawing' }, j23par: { name: pn, want: 'to say thank you in person' } } } }); }
  function cardTick(me) { if (!atHQ()) return; const b = board(), W = pc().W; if (!b || !W) return; const P = pinned(), c = P.find((x) => !x.seen);
    if (!c) { const l = P[P.length - 1]; if (!l) return; const D = (W.details = W.details || []); if (!D.some((x) => x.j23 === l)) { const t = 'Pinned to the board: ' + (l.kid ? l.kid + '\'s' : 'a') + ' crayon police car under a big sun, THANK YOU in red. From ' + l.who + '. Castillo left it up.', d0 = D.find((x) => Math.hypot(x.x - b.x, x.y - b.y) < .6); let d = d0; if (d) { d.text = t; d.seen = false; } else D.push(d = { x: b.x, y: b.y, text: t, id: 'hqcard' }); Object.defineProperty(d, 'j23', { value: l, configurable: true }); } return; } /* later visits: the drawing is the board's detail, noticed as you pass */
    if (!c.met) { const F = famPlace(W, b, c); if (!F.said && Math.hypot(F.kd.x - me.x, F.kd.y - me.y) < 2.2 && SH.quiet() && performance.now() - F.t > 1200) { c.met = 1; famTalk(c); } return; } /* the family first; the caption on later visits */
    const D = (W.details = W.details || []); let d = D.find((x) => x.j23 === c) ; if (!d) { const t = 'Pinned to the board: a crayon police car under a big sun, THANK YOU in red. From ' + c.who + '. Castillo left it up.'; d = D.find((x) => Math.hypot(x.x - b.x, x.y - b.y) < .6); if (d) { d.text = t; d.seen = false; } else D.push(d = { x: b.x, y: b.y, text: t, id: 'hqcard' }); Object.defineProperty(d, 'j23', { value: c, configurable: true }); }
    if (!d.seen) return; c.seen = sh(); save(); if (H.stat) H.stat('cardPinned'); if (H.buzz) H.buzz('moment'); setTimeout(() => { if (H.award) H.award(5, 'A thank-you on the board'); }, 1800); }
  // ---------- 57: how the sheriff's story ended rolls up with your backup ----------
  // S.sher.end (sheriff.js): 'ally' and the closest unit to a backup request is often a county car (tan and green,
  // SHERIFF on the doors) whose deputy asks where you want them; 'rival' and the county car that comes is cold about it.
  // The car, its call sign on the air and the deputy's line all change; dispatch still sends it (game.js aiBackup).
  const COUNTY = { ally: ['County 14. Dekker said when the city calls, we come. Where do you want me?', 'County 9, I was closer. Your scene, your call. I\'ve got the corner.', 'County 22. Heard you on the mutual aid channel. Tell me what you need.'], rival: ['County 14. City\'s scene. I\'ll hold the corner, nothing else.', 'County 9. Dekker says hello. He says you owe him one now.', 'County 22. You asked, we came. Write that down somewhere.'] };
  let bkSeen = null;
  // The county car only comes where the county is next door: Justice Row, the district the road to the county line leaves
  // from (fullmap.js). A classmate's rally there can be answered by the county too, on the ally ending only (a rival
  // county doesn't cover for your class): dispatch cancels the classmate, the classmate says so, and the class still gets
  // its credit for passing it on (classmates.js reads c.clsR.county).
  const countyNear = () => did() === 4;
  function bkTick() { const c = pc().curCall, end = (S.sher || {}).end; if (!c || !c.aiBk || !end || !COUNTY[end] || !countyNear()) return; const B = c.aiBk, cls = /^cls_/.test(B.n || '');
    if (bkSeen !== B) { bkSeen = B; if (cls && end !== 'ally') return; const n = (S.j23c = (S.j23c || 0) + 1); if (end === 'ally' ? n % 3 === 0 : n % 4 === 0) return; /* not every time: the county is sometimes closest, not always */ const city = B.name.replace(/ \(.*\)/, ''); B.county = end; B.name = ['County 14', 'County 9', 'County 22'][n % 3]; if (cls && c.clsR) c.clsR.county = B.name; { const R = pc().late && pc().late.radio; if (R) setTimeout(() => { try { R('Dispatch', 'Cancel that, ' + city + '. ' + B.name + ' is closer on mutual aid.'); if (cls) setTimeout(() => R(city, 'Copy. I\'m stuck behind a crash on the ring road anyway. Tell County I owe them one.'), 1300); setTimeout(() => R(B.name, end === 'ally' ? 'County copies. On my way to the city car.' : 'County copies. En route.'), cls ? 3000 : 1400); } catch (e) {} }, 2600); } /* the air says the swap, after the city unit's copy */ if (B.car && B.car.v) B.car.v = Object.assign({}, B.car.v, { body: '#e7dcc4', side: '#14532d', doors: '#14532d', text: 'SHERIFF', bar: 'full' }); save(); return; }
    const clear = () => { const m = document.getElementById('modal'), d = document.getElementById('dlg'); return (!m || m.hidden) && (!d || d.hidden); }; /* on a call: no card or conversation up (shown's quiet() waits for no call at all) */
    if (B.county && B.arrived && !B.said && clear() && !SH.stage()) { B.said = performance.now(); const t = mline('county:' + B.county, COUNTY[B.county].map((x) => ({ t: x, when: () => x.indexOf(B.name) === 0 || !COUNTY[B.county].some((y) => y.indexOf(B.name) === 0) })).concat(B.county === 'ally' && cls ? [{ t: B.name + '. Your classmate called it in. I\'ve got their corner.' }] : []), { who: B.name, place: c.where, mood: B.county === 'ally' ? 'warm' : 'tense', topic: 'backup' }); SH.say({ x: B.car.x, y: B.car.y }, t); if (H.stat) H.stat(B.county === 'ally' ? 'countyAlly' : 'countyRival'); if (H.buzz) H.buzz('tap'); } }
  let M25 = null; import('./marks25.js').then((M) => { M25 = M.installMarks25(H, SH); }).catch(() => {}); /* a witness you treated well comes back (satisfaction 89) */
  let GR = null; import('./grown.js').then((M) => { GR = M.installGrown(H, SH); globalThis.__pcGrown = GR; }).catch(() => {}); /* kids you helped grow up (satisfaction 86) */
  let FE = null; import('./fest.js').then((M) => { FE = M.installFest(H, SH); globalThis.__pcFest = FE; }).catch(() => {}); /* a season closes with a party you can walk into (satisfaction 84) */
  let M24 = null; import('./marks24.js').then((M) => { M24 = M.installMarks24(H, SH); }).catch(() => {}); /* murals on blocks you turned around (satisfaction 60) */
  let DR = null; import('./drill.js').then((M) => { DR = M.installDrill(H, SH); }).catch(() => {}); /* classmates drill what you showed them, on the academy grounds (satisfaction 91) */
  function tick() { try { bkTick(); } catch (e) {} if (DR) try { DR.tick(); } catch (e) {} if (M24) try { M24.tick(); } catch (e) {} if (M25) try { M25.tick(); } catch (e) {} if (FE) try { FE.tick(); } catch (e) {} if (GR) try { GR.tick(); } catch (e) {} const me = pc().P; if (!me) return; try { if (pc().inside) cardTick(me); else { shutTick(me); knockTick(me); } } catch (e) {} }
  const api = { tick, onCall, knock, has: () => ['ackChip', 'dialogue', 'sayAs', 'trust', 'buzz', 'award', 'stat', 'saveS'].filter((k) => typeof H[k] === 'function'), live: () => ({ shut: shutNow(), cards: pinned(), hq: atHQ(), board: !!board(), fam: fam ? { said: !!fam.said, kid: [fam.kd.x, fam.kd.y] } : null }), state: J, refresh: () => { cache = null; } };
  globalThis.__pcMarks23 = api; return api;
}

// Pacing for tone, not only intensity. After a heavy call (a death notification, a weapon call, a pursuit or a talk-down
// that went wrong) the next moment on the street is a light one: a short breather with your partner or someone on your
// beat. And hints, so no case is ever lost: when the case you're on hasn't moved for a while, your partner says over the
// radio exactly what's holding it up (another district, not enough facts yet, or where that person is right now).
const rnd = (a) => a[(Math.random() * a.length) | 0];
// lessons whose calls weigh on you: emergency runs (crashes with injuries, officer needs help) and pursuits
const HEAVY_LES = { 10: 1, 11: 1 };
const HEAVY_DEED = { deeslose: 1, purbad: 1, harsh: 1 };
const STALL = 300; // seconds of free patrol on the same step before a hint

export function installPacing(H) {
  const S = H.S; S.pace = S.pace || { seen: {} };
  // ---------- breathers ----------
  let due = 0, cool = 0, why = '';
  function heavy(reason) { if (cool > 0) return; due = 25; why = reason || ''; }
  const afterCall = (c) => { if (c && (c.prio === 1 || HEAVY_LES[c.les])) heavy('call'); };
  const onNote = (d) => { if (HEAVY_DEED[d.k]) heavy(d.k); };
  const SCENES = {
    coffee: (p, sp) => [['narr', p + ' pulls into the lot of an all-night diner without asking.'], [sp, 'Ten minutes. Coffee. That last one was a lot, and the radio knows where to find us.'],
      ['choice', [{ t: 'Black, no sugar.', reply: [[sp, 'Of course you are. Cop coffee it is.']] }, { t: 'Whatever\'s sweetest on the menu.', reply: [[sp, 'Now you\'re talking. Two of whatever has whipped cream.']] }], 'Coffee order'],
      ['narr', 'For ten minutes, nobody needs anything from you. The waitress refills your cup without asking.']],
    dog: (p, sp) => [['narr', 'A golden retriever trots out of an open gate, a tennis ball in its mouth, and drops it at your feet.'], [sp, 'Well. You\'ve been chosen. You can\'t say no to that face.'],
      ['choice', [{ t: 'Throw the ball. Once. Okay, three times.', reply: [['narr', 'The dog brings it back every time, proud as anything. Its owner jogs up, laughing and apologizing.']] }, { t: 'Walk him back to his yard.', reply: [['narr', 'He leans on your leg the whole way. The owner hands you a dog treat "for next time."']] }], 'The dog waits'],
      [sp, 'Best call of the night, and it wasn\'t even a call.']],
    kid: (p, sp) => [['narr', 'A kid on the sidewalk is holding a toy police car and staring at yours.'], [sp, 'You\'ve got a fan. Go on.'],
      ['choice', [{ t: 'Show her the lights for a second.', reply: [['narr', 'You flip the light bar on and off. She shrieks with joy. Her dad mouths "thank you."']] }, { t: 'Give her a junior officer sticker.', reply: [['narr', 'She sticks it to her forehead and salutes. You salute back.']] }], 'Your fan'],
      [sp, 'Remember that one. On the hard nights, remember that one.']],
    talk: (p, sp) => [['narr', 'Your partner parks facing the water and turns the engine off.'], [sp, 'You okay? Calls like that stay with you. It\'s normal, and it\'s okay to say so.'],
      ['choice', [{ t: 'Honestly? It got to me a little.', reply: [[sp, 'Good. It should. The ones it doesn\'t get to worry me. Peer support is down the hall from roll call, any time. I\'ve used it.']] }, { t: 'I\'m fine. Can we just sit a minute?', reply: [[sp, 'We can sit as long as the radio lets us.'], ['narr', 'The water is quiet. Neither of you says anything for a while, and that\'s fine.']] }], 'Your partner waits'],
      [sp, 'Okay. Whenever you\'re ready, we\'ll get back to it.']],
    friend: (p, sp, f) => [['narr', f.name + ' spots your car and waves you over, already holding something wrapped in foil.'], [f.id, 'You look like you had a rough one. Here. On the house. Don\'t argue.'],
      ['choice', [{ t: 'Thank you. Really.', reply: [[f.id, 'Go on, eat. The city can wait five minutes.']] }, { t: 'You didn\'t have to do that.', reply: [[f.id, 'I know. That\'s what makes it nice.']] }], f.name],
      ['narr', 'It\'s still warm. For a minute, the night feels smaller.']]
  };
  function friendHere() { const did = H.did(); const f = (H.NPCS || []).filter((n) => n.d === did && (S.npc || {})[n.id] >= 3).sort((a, b) => S.npc[b.id] - S.npc[a.id])[0]; return f ? { id: H.sayAs('pace_' + f.id, { name: f.name, icon: f.icon, role: f.role, look: f.look }), name: f.name } : null; }
  function breather() {
    const pt = H.partner(), sp = pt ? pt.id : 'castillo', pn = pt ? (pt.p.name || 'Your partner') : 'Sgt. Castillo', f = friendHere();
    const keys = Object.keys(SCENES).filter((k) => (k !== 'friend' || f) && (k !== 'talk' || why === 'notify' || why === 'deeslose' || Math.random() < .5));
    const k = keys.slice().sort((a, b) => (S.pace.seen[a] || 0) - (S.pace.seen[b] || 0))[0] || 'coffee'; // the one you've seen least
    S.pace.seen[k] = Date.now(); H.saveS(); cool = 480;
    const talk = () => H.dialogue(SCENES[k](pn, sp, f), () => { if (H.mood) H.mood(4); H.saveS(); }, { kicker: 'BREATHER' });
    if (globalThis.__pcScene) globalThis.__pcScene('sig:lull', talk, { pt: pt ? 'partner' : null, cs: S.cs, wet: !!(H.wet && H.wet()) }); else talk(); // the night lull first, once, between two and five (scene rec 437)
  }
  // ---------- hints ----------
  let stallT = 0, stallK = '', hinted = 0;
  function hint() {
    const did = H.did(), tq = S.track && S.track !== 'main' ? H.sideQ(S.track) : null;
    if (tq && tq.d !== did && !H.sideClosed(tq)) return 'Your tracked case, ' + tq.title + ', is in ' + H.districtName(tq.d) + '. Head for the district line when you\'re ready.';
    const a = H.activeQ(); if (!a) return 'No open case in ' + H.districtName(did) + ' right now. Your Path in the menu shows the next step.';
    if (!a.side && H.LF && H.LF.mainNeed) { const need = H.LF.mainNeed(a.q, a.i), have = H.factsHere(); if (have < need) return 'The next part of ' + a.title + ' opens at ' + need + ' facts in ' + H.districtName(did) + '. You have ' + have + '. Calls, drills and the people on your beat all count.'; }
    const st = a.step || {}, t = H.stepTarget(), place = t && t.lot ? (t.lot.name || t.lot.kind) : st.at;
    if (st.npc) { const r = H.regs().find((x) => x.n.id === st.npc), n = (H.NPCS || []).find((x) => x.id === st.npc); const nm = n ? n.name : 'The person you need';
      if (!r) return nm + ' isn\'t out on the street yet. Learn a few more facts in ' + H.districtName(did) + ' and they\'ll turn up.';
      return nm + ' is at ' + (r.lot && r.lot.name ? r.lot.name : place) + ' right now. Follow the marker on your map.'; }
    return (st.goal ? st.goal.replace(/\.$/, '') + '. ' : '') + (place ? 'It\'s at ' + place + '. Follow the marker on your map.' : 'Follow the marker on your map.');
  }
  // first nudge: an event with a clue (stallclue.js, journey 111)
  function stallEvent() { import('./stallclue.js').then((M) => { const t = M.stall(H, hint); if (t) last = t; else say(hint()); }).catch(() => say(hint())); }
  let last = '';
  function say(text) { last = text; const pt = H.partner(), who = pt ? (pt.p.name || 'Partner').replace(/^Ofc\. /, '') : 'Castillo'; H.radio(who, text); if (H.objectiveFlash) H.objectiveFlash(); }
  // the beat queue (owner's pacing rule, 2026-12-24: "too fast the player can't keep up, too slow they lose interest"):
  // story and payoff beats that would have fired on their own timers wait here instead. A beat runs once its delay is up,
  // the street is free (no dialogue, no card, not mid-call) unless it says any, and at least GAP seconds after the last
  // beat, so two never land together; payoffs (pay) only need PAYGAP after another payoff. key drops a duplicate.
  const BQ = [], GAP = 8, PAYGAP = 1.4; let bLast = -1e9, pLast = -1e9, bClock = 0;
  // one cinematic at a time (scene recs 349, 489, 490): no beat lands while a cut scene is up (the story stage, a call's
  // shot list or a call intro), and the street gets CINE_GAP seconds of free play after one before the next beat
  const CINE_GAP = 4; let cineT = -1e9; const cineUp = () => { const e = typeof document !== 'undefined' && document.querySelector('.brief.sc:not(.out), .cn, .cIntro'); if (e) cineT = bClock; return !!e || bClock - cineT < CINE_GAP; };
  function beat(fn, o) { o = o || {}; if (o.key && BQ.some((b) => b.key === o.key)) return; BQ.push({ fn, at: bClock + (o.after || 0), any: !!o.any, pay: !!o.pay, now: !!o.now, key: o.key || null }); } /* now: the answer to something you just did (walking up to a call in progress): no gap behind the other beats and no drip lane (your tap goes at once), but it still waits for a free, clear street */
  function beatTick(dt) { bClock += dt; if (self.__pcStg) return; /* a shown moment has the stage (shown.js): beats wait, none are dropped */ const lb = BQ.length && laneBusy(); /* once a frame, not once a beat */ for (let i = 0; i < BQ.length; i++) { const b = BQ[i]; if (b.at > bClock) continue; if (b.now ? bClock - bLast < 1.5 : b.pay ? bClock - pLast < PAYGAP || bClock - bLast < 2 : bClock - bLast < GAP || bClock - pLast < 4) continue; /* a breath between a reward and an announcement, either way (polish15) */ if (lb && !b.now && !(b.pay && H.onCall && H.onCall())) continue; /* polish30: the drip after the paperwork, one thing at a time */ if (!b.any && (!H.free() || (H.onCall && H.onCall()) || cineUp() || ft() || (!MQ && performance.now() < breathTo + 1000))) continue; /* and not on the guided first shift (polish26): the tutorial's step has the stage */ /* never on a call: driving there and arriving are yours, and answer at once */
      BQ.splice(i, 1); if (b.pay) pLast = bClock; else bLast = bClock; try { b.fn(); } catch (e) {} return; } }
  // a quiet search indoors gets a breath (polish17; inside as well as outside, owner's call 2026-12-26): walk into a room
  // with search spots you haven't found and dispatch holds routine calls for up to a minute, released when you've found
  // them all or step back out. The 4 Hz tick notes when you went in; pick() asks.
  let IN = { o: null, t: 0 };
  function indoorHold() { const p = typeof window !== 'undefined' && window.__pc, io = p && p.inside; if (!io) { IN.o = null; return 0; } if (IN.o !== io) { IN = { o: io, t: performance.now() }; try { const l = io.lot, oW = io.O && io.O.W, S0 = p.S; if (l && l.name && oW && S0) (S0.inLots = S0.inLots || {})[oW.did + ':' + l.name] = 1; const bn = document.getElementById('banner'); if (bn && !bn.hidden && /Discovered/.test(bn.textContent) && !(l.name && bn.textContent.indexOf(l.name) >= 0)) bn.classList.add('bow'); /* a street discovery steps out as you go in: inside shows the room's own things */ } catch (e) {} } /* the full map marks the places you've been inside (fullmap.js) */
    { const to = document.getElementById('toast'); if (to && !to.hidden && /^(Tonight|This shift):/.test(to.textContent)) to.hidden = true; } /* the shift's condition tag stays outside (the radio already said it) */
    const W = p.W, S = p.S || {}, left = W && (W.secrets || []).some((x) => !(S.found || {})[x.id]); if (!left) return 0; const rest = 60 - (performance.now() - IN.t) / 1000; return rest > 0 ? Math.max(5, Math.ceil(rest)) : 0; }
  function tick(dt) { beatTick(dt); if (!MQ) { ftEdge(performance.now()); bigTick(dt); } try { indoorHold(); } catch (e) {}
    // a call left on the card (pacing rule: never leave the player stuck): halfway to it going to another unit, dispatch
    // asks once, on the radio, in the dispatcher's plain words; the card gives one soft pulse. No pop-up.
    { const c = H.call && H.call(); if (c && !c.accepted && !c.nudged && H.clock() - c.t0 > H.callWait() * .5) { c.nudged = 1; H.radio('Dispatch', rnd([S.cs + ', you still with me? ' + c.title + ' at ' + c.where + ' is holding for you.', S.cs + ', that ' + String(c.title).toLowerCase() + ' at ' + c.where + ' is still waiting on a unit.', S.cs + ', can you take ' + c.where + '? It\'s been holding a while.'])); const el = document.getElementById('callCard'); if (el) { el.classList.remove('ccNudge'); void el.offsetWidth; el.classList.add('ccNudge'); } } }
    if (due > 0) { due -= dt; if (due <= 0) { if (H.free()) breather(); else due = 4; } }
    if (cool > 0) cool -= dt;
    if (!H.free()) return; const a = H.activeQ(), k = (a ? a.title + '#' + a.i : 'none') + '|' + H.did() + '|' + (S.track || '');
    if (k !== stallK) { stallK = k; stallT = 0; hinted = 0; return; }
    stallT += dt; if (stallT >= STALL * (hinted + 1) && hinted < 2) { hinted++; if (hinted === 1) stallEvent(); else say(hint()); }
  }
  // ---------- the shift storyteller: reads how the shift is going and picks what comes next ----------
  // tired (calls back to back, or morale running low): the radio goes quiet for a bit and a breather comes;
  // a hot streak (the last calls graded A or better): the next one is harder, and dispatch says it's yours;
  // a missed fact still fresh: the next call comes from that lesson, and your partner says why;
  // otherwise the usual mix. The choice is made when dispatch is about to send a call.
  const recent = [], grades = [];
  function onCallDone() { recent.push(Date.now()); while (recent.length > 8) recent.shift(); DQ = { t: performance.now(), up: 0 }; pArm = performance.now(); pUp = 0; }
  function onGrade(g) { grades.push(g); while (grades.length > 5) grades.shift(); }
  function mood() { const now = Date.now(), last12 = recent.filter((t) => now - t < 12 * 60000).length, morale = S.morale == null ? 70 : S.morale;
    if ((last12 >= 4 || morale < 35) && cool <= 0) return { k: 'tired' };
    if (grades.length >= 3 && grades.slice(-3).every((g) => g === 'A' || g === 'S')) return { k: 'hot' };
    const miss = S.fmiss || {}, fresh = Object.keys(miss).filter((f) => now - miss[f] < 15 * 60000).sort((a, b) => miss[b] - miss[a])[0];
    if (fresh) { const les = H.lessonOfFact ? H.lessonOfFact(fresh) : null; if (les != null && (H.districtLessons ? H.districtLessons() : []).indexOf(les) >= 0) return { k: 'review', les, fid: fresh }; }
    { const old = Object.keys(miss).filter((f) => now - miss[f] >= 15 * 60000 && now - miss[f] < 7 * 864e5 && !(S.fback || {})[f]).sort((a, b) => miss[a] - miss[b])[0]; /* missed on an earlier day: it comes back as a situation, not a quiz (interaction rec 97) */
      if (old && Math.random() < .4) { const les = H.lessonOfFact ? H.lessonOfFact(old) : null; if (les != null && (H.districtLessons ? H.districtLessons() : []).indexOf(les) >= 0) { S.fback = S.fback || {}; S.fback[old] = now; return { k: 'review', les, fid: old, late: 1 }; } } }
    return { k: 'steady' }; }
  let lastPick = '';
  function pick() { { let ih = 0; try { ih = indoorHold(); } catch (e) {} if (ih) return { k: 'steady', hold: ih }; } const m = mood(); if (m.k === lastPick && m.k !== 'steady' && m.k !== 'review') return { k: 'steady' }; lastPick = m.k;
    if (m.k === 'tired') { heavy('tired'); due = 3; H.radio('Dispatch', 'Board\'s quiet for a minute. Take five, you\'ve been running all shift.'); return { k: 'tired', hold: 45 }; }
    if (m.k === 'hot') { grades.length = 0; setTimeout(() => H.radio('Dispatch', "You're on a roll. This next one's a priority, and it's yours."), 400); return { k: 'hot', prio: 1 }; }
    if (m.k === 'review') { setTimeout(() => say(m.late ? 'Heads up. This one\'s the kind that tripped you up last time. Same rules apply out here.' : 'This one\'s like the one you missed earlier. Slow down and get it right this time.'), 2500); return m; }
    return m; }
  // ---------- the shift's opening (owner's rules, 2026-12-24: pacing, one thing at a time) ----------
  // the first minute of a shift used to land six radio lines in four seconds (the weather twice, the rush, a lane
  // closure, the sergeant, the academy calendar) on top of the toasts and the first call. Now the ambient radio of the
  // first minute comes one line at a time, OPEN_GAP apart, in the order it was said (and the first 15 s of toasts share the
  // same lane); anything to do with a call (your
  // callsign in it, you speaking, a call you've taken) goes straight through, and after the first minute nothing waits.
  const OPEN_GAP = 5200, OPEN_MS = 60000, OQ = []; let oLast = -1e9, oT = 0, oBy = false, oBoot = 0;
  // polish26 (satisfaction 201/202, the first-hour playtest: 20-26 messages in a new cadet's first minute against ~12):
  // on the guided first shift (until the tutorial is done) only what answers you gets through: your own lines, lines
  // that name you, your partner on a call, and a toast within 1.5 s of your tap or key (if fewer than two prompts are
  // up). Everything ambient waits in the opening queue and is let out one at a time once the tutorial is done; what has
  // waited over two minutes is stale and dropped (a "morning rush" line four minutes late is noise). Dispatch's echo of
  // your en route is dropped there (your own Copy carries it). Any time, the same line from the same voice is never
  // said twice within three minutes (the in-car "Panicked and stopped dead" ran every 20 s), and a toast that arrives
  // while two prompts are already up waits its turn (up to 45 s) so the screen never holds three new things at once.
  const MQ = typeof location !== 'undefined' && /[?&]mock\b/.test(location.search) && !/[?&]quiet\b/.test(location.search);
  const ft = () => !S.tutDone && !MQ; let inT = -1e9; const SAID = new Map();
  try { for (const k of ['pointerdown', 'keydown']) document.addEventListener(k, () => { inT = performance.now(); }, true); } catch (e) {}
  const PSEL = '.ackChip:not(.sent), .ntCard, .tCard, .lorePop, .fPing, .s13Tick, .coach:not(.hide), #toast:not([hidden]), #banner:not([hidden]), #callCard:not([hidden])';
  function prompts() { let n = 0; try { for (const e of document.querySelectorAll(PSEL)) if (e.getClientRects().length && getComputedStyle(e).opacity > .3) n++; } catch (e) {} return n; }
  const ptn = (who) => { const pt = H.partner && H.partner(), nm = pt && String(pt.p.name || '').split(' ').pop(); return !!(nm && String(who).indexOf(nm) >= 0); };
  // when the tutorial ends, what it held is from the shift's opening and is dropped, and the next minute is a second
  // opening (one ambient line at a time, toasts sharing the lane for 15 s): the first call's rewards land on their own
  let ftWas = false, ftEnd = 0;
  function ftEdge(now) { const f = ft(); if (ftWas && !f) { ftEnd = now; for (let i = OQ.length - 1; i >= 0; i--) if (OQ[i][4]) OQ.splice(i, 1); } ftWas = f; }
  const echo = (who, msg, tst) => !tst && /^Dispatch/.test(who) && typeof msg === 'string' && msg.length < 90 && (/\bcopy\b/i.test(msg) && /en route/i.test(msg) || /^Show you on scene|on scene\.$|advise if you need another unit/i.test(msg));
  // polish27: the second opening runs 2.5 minutes after the tutorial (minute 2 was ~24 messages): dispatch's echo stays
  // dropped, ambient lines come one every 10 s, and on a call only one line that isn't yours gets through every 10 s
  // (the partner's tip, the sergeant's tip and a rank shout-out used to land within five seconds of each other)
  const SEC_MS = 150000, SEC_GAP = 10000; let sLast = -1e9; const sec = (now) => ftEnd > 0 && now - ftEnd < SEC_MS; const gap = () => (sec(performance.now()) ? SEC_GAP : drip() ? DRIP_GAP : OPEN_GAP);
  // a shown moment has the stage (shown.js, self.__pcStg): the city's radio chatter waits and comes after it, a breath
  // apart (coordinator, 2026-12-28: a roll-call line sat under a payoff's bubble); your own lines and a live call's don't
  const STGQ = []; let STGB = 0, STGT = 0, STG0 = 0;
  function stgHold(who, msg) { if (STGB || !self.__pcStg || typeof msg !== 'string' || who === S.cs || msg.indexOf(S.cs) >= 0 || (H.onCall && H.onCall()) || STGQ.length > 6) return false; STGQ.push([who, msg]); if (!STGT) STG0 = performance.now();
    if (!STGT) STGT = setInterval(() => { if (self.__pcStg && performance.now() - STG0 < 25000) return; /* every held line comes back: moments staged back to back never hold one past 25 s */ clearInterval(STGT); STGT = 0; STGQ.splice(0).forEach(([w, m], i) => setTimeout(() => { STGB = 1; try { H.radio(w, m); } catch (e) {} STGB = 0; }, 1200 + i * 1500)); }, 400); return true; }
  function hold(who, msg, tst) { if (stgHold(who, msg)) return true; if (!oBy && !tst && typeof msg === 'string' && who !== S.cs && msg.indexOf(S.cs) < 0 && chg() && bigUp()) { if (OQ.length >= 6) OQ.shift(); OQ.push([who, msg, 0, performance.now()]); if (!oT) oT = setTimeout(openPump, 1500); return true; } /* polish31: the shift change's radio waits for the card or the conversation to close */ if (oBy || !H.t0 || H.t0() === 0) return false; /* t0 0: tests on ?mock without &quiet, which get every line at once, as the 20 s quiet window does */ const now = performance.now(); ftEdge(now); const t0 = Math.max(ftEnd, H.t0() > 0 ? H.t0() : (oBoot || (oBoot = now)));
    if (!tst && typeof msg === 'string' && who !== S.cs && msg.indexOf(S.cs) < 0) { const k = who + '|' + msg, t = SAID.get(k); if (t && now - t < 180000) return true; SAID.set(k, now); if (SAID.size > 160) SAID.delete(SAID.keys().next().value); }
    if (ft()) { const onc = H.onCall && H.onCall();
      if (echo(who, msg, tst)) return true; /* dispatch's echo of your en route or on scene (the ring answers your arrival) */
      const mine = tst ? now - inT < 1500 : (who === S.cs || (typeof msg === 'string' && msg.indexOf(S.cs) >= 0) || (onc && ptn(who)));
      if (mine) { if (tst && prompts() >= 2) return true; if (!tst) oLast = now; return false; }
      if (OQ.length >= 6) OQ.shift(); OQ.push([who, msg, tst, now, 1]); if (!oT) oT = setTimeout(openPump, 2000); return true; }
    if (sec(now) && !tst && typeof msg === 'string') { if (echo(who, msg)) return true; if (who !== S.cs && msg.indexOf(S.cs) < 0 && H.onCall && H.onCall()) { if (now - sLast < SEC_GAP) return true; sLast = now; } }
    if (tst && (prompts() >= 2 || ((breath() || laneBusy()) && now - inT > 1500))) { if (OQ.length >= 6) OQ.shift(); OQ.push([who, msg, tst, now]); if (!oT) oT = setTimeout(openPump, 1500); return true; } if (now - t0 > (tst ? 15000 : sec(now) ? SEC_MS : OPEN_MS) && !(drip(now) && !tst)) return false; /* polish30: in the drip the city's radio keeps to one line every DRIP_GAP */ /* a toast waits only in the first 15 s, before you've had time to do anything it would answer */ /* lines said while the shift loads, before its clock starts, count as its opening too */ if (who === S.cs || (typeof msg === 'string' && msg.indexOf(S.cs) >= 0) || (H.onCall && H.onCall())) { oLast = now; if (oT) { clearTimeout(oT); oT = setTimeout(openPump, OPEN_GAP); } return false; } /* a call's line goes now, and the queue steps back from it */
    const chip = () => { const c = document.querySelector('.wordChip, .lorePop'); return !!(c && c.getClientRects().length && getComputedStyle(c).opacity > .5); }; /* a chip already up holds a toast: one new thing on screen at a time */
    if (!OQ.length && now - oLast >= gap() && !(tst && chip())) { oLast = now; return false; } if (OQ.length >= 6) OQ.shift(); OQ.push(sec(now) || drip(now) ? [who, msg, tst, now] : [who, msg, tst]); if (!oT) oT = setTimeout(openPump, Math.max(200, gap() - (now - oLast))); return true; }
  function openPump() { oT = 0; if (ft() || (chg() && bigUp())) { oT = setTimeout(openPump, 2000); return; } const pn = performance.now();
    while (OQ.length && OQ[0][3] && (OQ[0][4] || !OQ[0][2]) && pn - OQ[0][3] > 120000) OQ.shift(); /* what waited out the first shift over two minutes is stale */
    const nx = OQ[0]; if (!nx) return; if (nx[2] && nx[3] && !nx[4] && pn - nx[3] < 45000 && (prompts() >= 2 || breath() || laneBusy())) { oT = setTimeout(openPump, 1500); return; } /* a toast past its 45 s wait shows anyway */ if (nx[2]) { const c = document.querySelector('.wordChip, .lorePop'); if (c && c.getClientRects().length && getComputedStyle(c).opacity > .5 && performance.now() - oLast < 20000) { oT = setTimeout(openPump, 1500); return; } } const it = OQ.shift(); oLast = performance.now(); oBy = true; try { if (it[2]) H.toast(it[1]); else H.radio(it[0], it[1]); } finally { oBy = false; } if (OQ.length) oT = setTimeout(openPump, gap()); }
  // satisfaction 205: a breather after every big moment. When a card, a conversation, a promotion or a loot reveal
  // closes, the next chip, banner or ambient toast waits about 3 s, and story beats about 4 s, so the moment lands
  // before the next thing asks for you. A quarter-second look at four selectors; nothing per frame.
  let bigOn = false, breathTo = 0, bigT = 0; const BIG = '#modal:not([hidden]), #dlg:not([hidden]), .promo, .rv';
  function bigTick(dt) { bigT -= dt; if (bigT > 0) return; bigT = .25; let up = false; try { up = !!document.querySelector(BIG); } catch (e) {} if (bigOn && !up) breathTo = performance.now() + 3000; bigOn = up; dripTick(performance.now()); }
  // polish30: the drip after the paperwork. The third debrief of a first shift let about ten things land inside 40 s (a
  // rank line, the menu banner, a Learned chip, a level banner, the Explorer banner, Top off, the season's opener, the
  // radio between). From the moment the clear's paperwork closes, DRIP_MS of play runs one thing at a time: SETTLE_MS of
  // nothing new first, then a banner, chip, toast, beat or story opener only once the screen has held no prompt for
  // LANE_MS, and the city's radio one line every DRIP_GAP. What answers you (your tap, your callsign, a live call) still
  // goes at once. A 4 Hz look, only while armed or dripping.
  const DRIP_MS = 90000, SETTLE_MS = 6000, LANE_MS = 4500, DRIP_GAP = 9000; let pArm = 0, pUp = 0, dripT = -1e9, laneT = -1e9;
  const PAPER = '#modal:not([hidden]), #dlg:not([hidden]), .beatCard, .promo, .rv, .brief.sc:not(.out), .cIntro:not(.out)';
  function dripTick(n) { if (MQ) return; if (DQ) { try { if (document.querySelector(DQSEL)) DQ.up = n; } catch (e) {} } /* polish31: the call's hold sees a card that opens and closes between dispatch's looks (a reveal inside its breath) */ const cg = chg(n); if (cg && !pArm) { let up = false; try { up = !!document.querySelector(PAPER); } catch (e) {} if (up) { pArm = n; pUp = n; } } /* polish31: in a shift change each card that opens later (the Since card, a promotion, a reveal) gets its own settle after it */
    if (pArm) { let up = false; try { up = !!document.querySelector(PAPER); } catch (e) {} if (up) pUp = n; else if (pUp && n - pUp > (cg ? 2500 : 400)) { dripT = pUp; pArm = 0; pUp = 0; } else if (!pUp && n - pArm > 30000) pArm = 0; if (pArm && n - Math.max(pArm, pUp) > 240000) pArm = 0; }
    if (n - dripT < DRIP_MS && prompts() > 0) laneT = n; }
  const drip = (n) => !MQ && (n || performance.now()) - dripT < DRIP_MS;
  // polish31: the shift change. The phone run's minute 21 had the shift report, the evening, a rank card, two loot
  // reveals, the Since card, four radio lines (under the evening's conversation) and the next call inside ~30 s. From end
  // of watch until 75 s of play after the last card (5 minutes at most), the report, the evening and every card after
  // them are one stretch of paperwork: the drip starts once no card has been up for 2.5 s, the city's radio waits while
  // a card or a conversation is up, the Since card, a promotion and a reveal wait for a clear lane (chgHold), and the
  // first call comes 12 s after the last card closes.
  let chgT = 0; const chg = (n) => { if (!chgT || MQ) return false; n = n || performance.now(); if (n - chgT > 300000 || (dripT > chgT && n - dripT > 75000)) { chgT = 0; return false; } return true; };
  const bigUp = () => { try { return !!document.querySelector(BIG); } catch (e) { return false; } };
  const lanePrompts = () => { try { for (const e of document.querySelectorAll(PSEL)) if (e.getClientRects().length) return true; } catch (e) {} return false; }; /* one fading in counts already: two asking in the same moment can't both get through */
  const laneBusy = () => { const n = performance.now(); if (!drip(n)) return false; if (n - dripT < SETTLE_MS) return true; if (lanePrompts()) { laneT = n; return true; } return n - laneT < LANE_MS; };
  const breath = () => { if (MQ) return false; if (bigOn) { let up = true; try { up = !!document.querySelector(BIG); } catch (e) {} if (!up) { bigOn = false; breathTo = performance.now() + 3000; } } return performance.now() < breathTo; }; /* polish28: a close is seen when asked, not up to 0.25 s later at bigTick (a banner and a chip came in that gap after the debrief) */
  // polish29: the next call waits for the paperwork. From the clear, through the resolve shot, the report, the beat card
  // and the debrief, dispatch holds; once the last of them closes it gives a 6 s breath, then sends. Before, the next
  // call's radio line and CAD card could land while the debrief was still up. A debrief that never comes lets go after
  // 30 s; a debrief left open past 4 minutes lets go too. game.js asks only from dispatchCall (one call every 2 s at most).
  let DQ = null; const DQSEL = '#modal:not([hidden]), #dlg:not([hidden]), .beatCard, .promo, .rv, .brief.sc:not(.out), .cIntro:not(.out)'; /* polish31: a story scene is paperwork too (a call came the second one closed) */
  function dispHold() { if (MQ || !DQ) return 0; const n = performance.now(); let up = false; try { up = !!document.querySelector(DQSEL); } catch (e) {} if (up) DQ.up = n;
    if (n - DQ.t > 240000) { DQ = null; return 0; } if (up) return 2; if (!DQ.up) { if (n - DQ.t < 30000) return 2; DQ = null; return 0; } const br = DQ.long ? 12000 : 6000; if (n - DQ.up < br) return Math.min(2, Math.max(.5, (br - (n - DQ.up)) / 1000)); DQ = null; return 0; }
  const full = () => !MQ && (breath() || prompts() >= 2 || laneBusy()); /* two prompts up: the next chip or banner waits its turn (satisfaction 202) */
  return { paper: () => { const n = performance.now(); pArm = n; pUp = 0; chgT = n; DQ = { t: n, up: n, long: 1 }; }, chg: () => chg(), chgHold: () => chg() && full(), /* polish30: the shift report and the evening between shifts are paperwork too: the next shift's opening drips (the phone run had eight radio lines in 15 s after a shift change) */ beat, cineUp, full, dispHold, laneBusy, get drip() { return drip(); }, get dq() { return DQ; }, get beats() { return BQ.length; }, hold, indoorHold, pick, onCallDone, onGrade, mood, afterCall, onNote, heavy, breather, hint, say, tick, SCENES, get lastHint() { return last; }, get dbg() { return { due, cool, stallT, hinted, free: H.free(), bClock: +bClock.toFixed(1), bLast: +bLast.toFixed(1), pLast: +pLast.toFixed(1), cine: cineUp(), q: BQ.map((b) => [+b.at.toFixed(1), b.key, b.any, b.pay]) }; } };
}

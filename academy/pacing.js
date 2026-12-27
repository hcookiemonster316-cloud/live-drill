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
  // the first nudge on a stalled step is an event in the world with a clue (stallclue.js, journey 111); the hint is second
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
  function beat(fn, o) { o = o || {}; if (o.key && BQ.some((b) => b.key === o.key)) return; BQ.push({ fn, at: bClock + (o.after || 0), any: !!o.any, pay: !!o.pay, key: o.key || null }); }
  function beatTick(dt) { bClock += dt; for (let i = 0; i < BQ.length; i++) { const b = BQ[i]; if (b.at > bClock) continue; if (b.pay ? bClock - pLast < PAYGAP || bClock - bLast < 2 : bClock - bLast < GAP || bClock - pLast < 4) continue; /* a breath between a reward and an announcement, either way (polish15) */ if (!b.any && (!H.free() || (H.onCall && H.onCall()) || cineUp())) continue; /* never on a call: driving there and arriving are yours, and answer at once */
      BQ.splice(i, 1); if (b.pay) pLast = bClock; else bLast = bClock; try { b.fn(); } catch (e) {} return; } }
  // a quiet search indoors gets a breath (polish17; inside as well as outside, owner's call 2026-12-26): walk into a room
  // with search spots you haven't found and dispatch holds routine calls for up to a minute, released when you've found
  // them all or step back out. The 4 Hz tick notes when you went in; pick() asks.
  let IN = { o: null, t: 0 };
  function indoorHold() { const p = typeof window !== 'undefined' && window.__pc, io = p && p.inside; if (!io) { IN.o = null; return 0; } if (IN.o !== io) { IN = { o: io, t: performance.now() }; try { const l = io.lot, oW = io.O && io.O.W, S0 = p.S; if (l && l.name && oW && S0) (S0.inLots = S0.inLots || {})[oW.did + ':' + l.name] = 1; const bn = document.getElementById('banner'); if (bn && !bn.hidden && /Discovered/.test(bn.textContent) && !(l.name && bn.textContent.indexOf(l.name) >= 0)) bn.classList.add('bow'); /* a street discovery steps out as you go in: inside shows the room's own things */ } catch (e) {} } /* the full map marks the places you've been inside (fullmap.js) */
    { const to = document.getElementById('toast'); if (to && !to.hidden && /^Tonight:/.test(to.textContent)) to.hidden = true; } /* the shift's condition tag stays outside (the radio already said it) */
    const W = p.W, S = p.S || {}, left = W && (W.secrets || []).some((x) => !(S.found || {})[x.id]); if (!left) return 0; const rest = 60 - (performance.now() - IN.t) / 1000; return rest > 0 ? Math.max(5, Math.ceil(rest)) : 0; }
  function tick(dt) { beatTick(dt); try { indoorHold(); } catch (e) {}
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
  function onCallDone() { recent.push(Date.now()); while (recent.length > 8) recent.shift(); }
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
  function hold(who, msg, tst) { if (oBy || !H.t0 || H.t0() === 0) return false; /* t0 0: tests on ?mock without &quiet, which get every line at once, as the 20 s quiet window does */ const now = performance.now(), t0 = H.t0() > 0 ? H.t0() : (oBoot || (oBoot = now)); if (now - t0 > (tst ? 15000 : OPEN_MS)) return false; /* a toast waits only in the first 15 s, before you've had time to do anything it would answer */ /* lines said while the shift loads, before its clock starts, count as its opening too */ if (who === S.cs || (typeof msg === 'string' && msg.indexOf(S.cs) >= 0) || (H.onCall && H.onCall())) { oLast = now; if (oT) { clearTimeout(oT); oT = setTimeout(openPump, OPEN_GAP); } return false; } /* a call's line goes now, and the queue steps back from it */
    const chip = () => { const c = document.querySelector('.wordChip, .lorePop'); return !!(c && c.getClientRects().length && getComputedStyle(c).opacity > .5); }; /* a chip already up holds a toast: one new thing on screen at a time */
    if (!OQ.length && now - oLast >= OPEN_GAP && !(tst && chip())) { oLast = now; return false; } if (OQ.length >= 6) OQ.shift(); OQ.push([who, msg, tst]); if (!oT) oT = setTimeout(openPump, Math.max(200, OPEN_GAP - (now - oLast))); return true; }
  function openPump() { oT = 0; const nx = OQ[0]; if (!nx) return; if (nx[2]) { const c = document.querySelector('.wordChip, .lorePop'); if (c && c.getClientRects().length && getComputedStyle(c).opacity > .5 && performance.now() - oLast < 20000) { oT = setTimeout(openPump, 1500); return; } } const it = OQ.shift(); oLast = performance.now(); oBy = true; try { if (it[2]) H.toast(it[1]); else H.radio(it[0], it[1]); } finally { oBy = false; } if (OQ.length) oT = setTimeout(openPump, OPEN_GAP); }
  return { beat, cineUp, get beats() { return BQ.length; }, hold, indoorHold, pick, onCallDone, onGrade, mood, afterCall, onNote, heavy, breather, hint, say, tick, SCENES, get lastHint() { return last; }, get dbg() { return { due, cool, stallT, hinted, free: H.free() }; } };
}

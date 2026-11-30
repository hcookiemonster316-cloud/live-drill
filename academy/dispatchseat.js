// The dispatcher seat (rec 56): sit at a console in the Dispatch Center and route three calls to the units on shift.
// Good routing is the nearest free unit that fits the call: a K9 for a search, a supervisor for a complaint, never a
// rookie alone on a priority call. Cadets online in your district are on the board with your classmates (Pike,
// Navarro, Mbeki, Tremblay), so it works at 3 a.m. too. A call you route to a real cadet lands on their screen as an
// assignment; when they take it, you get credit for the routing.
// Loop: take a call (from the other side of the radio); reads the cadets on shift and the call list, feeds Velvet's
// radio and the other cadets' calls. Cheap: the console only checks where you stand twice a second, and only indoors.
const CLASS = [['pike', 'Pike', 'patrol', 4], ['navarro', 'Navarro', 'det', 14], ['mbeki', 'Mbeki', 'k9', 18], ['tremblay', 'Tremblay', 'sup', 26]];
const UNIT = { patrol: ['🚓', 'Patrol'], k9: ['🐕', 'K9'], det: ['🕵️', 'Detective'], sup: ['⭐', 'Supervisor'], swat: ['🛡️', 'SWAT'], neg: ['🗣️', 'Negotiator'], traffic: ['🏍️', 'Traffic'], marine: ['🚤', 'Marine'] };
// what a call needs, read from its title: a search wants a dog, a complaint wants a supervisor, a theft a detective
const NEED = [[/\b(lost|missing|ran off|fled on foot|run(away)?|wander(ed|ing)? off|track)\b/i, 'k9', 'Someone has to be found on foot.'], [/\b(complain(t|ing)|use of force|officer injured|supervisor|angry at an officer)\b/i, 'sup', 'Someone wants a supervisor.'],
  [/\b(burglar(y|ized)|theft|stolen|shoplift|fraud|forg|pawn)\b/i, 'det', 'Something was taken. It needs working, not just a report.']];
export function installDispatchSeat(H) {
  const S = H.S, esc = H.esc; let me = null, stop = null, t = 0, chip = null, sent = {};
  const card = (id, cls) => { let el = document.getElementById(id); if (!el) { el = document.createElement('div'); el.id = id; el.className = cls; el.hidden = true; document.body.appendChild(el); } return el; };
  // ---------- the console ----------
  function tick(dt) { if ((t -= dt) > 0) return; t = .5; const lot = H.inside(); const at = lot && lot.kind === 'dispatch' && (H.W().props || []).some((p) => p.k === 'k' && Math.hypot(p.x - H.P.x, p.y - H.P.y) < 1.7);
    chip = chip || card('dsChip', 'dsChip'); if (at && chip.hidden && H.free()) { chip.innerHTML = '<button type="button">🎧 Take the dispatcher seat</button>'; chip.hidden = false; chip.querySelector('button').onclick = () => { chip.hidden = true; open(); }; } else if (!at && !chip.hidden) chip.hidden = true; }
  function units() { const real = Object.entries(H.others() || {}).filter(([, o]) => o && o.c && (o.n == null || o.n < 0)).slice(0, 4).map(([uid, o]) => { const r = +(((o.r || '') + '').match(/Rank (\d+)/) || [])[1] || 1; return { id: uid, name: o.c, u: UNIT[o.u] ? o.u : 'patrol', busy: o.st === 'call', dist: Math.max(1, Math.min(9, Math.round(Math.hypot((o.rx || o.x || 0) - H.street().x, (o.ry || o.y || 0) - H.street().y) / 6))), rook: r < 10, real: true }; });
    const ai = CLASS.map(([id, name, u, r]) => ({ id, name, u, busy: false, dist: 1 + Math.floor(Math.random() * 8), rook: r < 10 })); const busy = ai[Math.floor(Math.random() * ai.length)]; busy.busy = true; return real.concat(ai); }
  function judge(c, list, pick) { const need = (NEED.find(([re]) => re.test(c.l)) || [])[1], free = list.filter((u) => !u.busy && !(c.p === 1 && u.rook)), fit = need && free.some((u) => u.u === need) ? free.filter((u) => u.u === need) : free, best = fit.length ? Math.min(...fit.map((u) => u.dist)) : 0;
    if (pick.busy) return [false, pick.name + ' is still tied up on a call. Check status before you send anyone.'];
    if (c.p === 1 && pick.rook) return [false, 'A rookie alone on a priority call is how people get hurt. Send someone with time on the job.'];
    if (need && pick.u !== need && fit.length && fit[0].u === need) return [false, 'This one needs a ' + UNIT[need][1] + '. ' + fit.sort((a, b) => a.dist - b.dist)[0].name + ' was free.'];
    if (pick.dist > best) return [false, fit.sort((a, b) => a.dist - b.dist)[0].name + ' was closer. The nearest free unit that fits gets the call.'];
    return [true, need && pick.u === need ? 'Right unit, closest one free. That is the whole job.' : 'Nearest free unit. Clean.']; }
  function open() { const lots = H.outW().lots.filter((l) => l.name && l.door), titles = H.callTitles(); if (!lots.length || !titles.length) return;
    const pickT = () => { const want = Math.random() < .55 ? titles.filter((x) => NEED.some(([re]) => re.test(x[0]))) : titles; const t0 = want[Math.floor(Math.random() * want.length)] || titles[0]; const l = lots[Math.floor(Math.random() * lots.length)]; return { l: (t0[0] + ' · ' + l.name).slice(0, 48), title: t0[0], where: l.name, p: t0[1] === 1 ? 1 : 2, x: l.door[0] + .5, y: l.door[1] + .5 }; };
    const rounds = [pickT(), pickT(), pickT()]; let i = 0, good = 0, list = units(), done = false;
    // the call-taking seat (interaction rec 21, 911 Operator): the first call comes in on the 911 line before it's on
    // the board. The caller is scared and the line is bad; you get three questions before it drops. Location first,
    // always (a call with no address can't be sent), then what's happening, then whatever makes it safe for the unit
    // that goes. What you ask fills the call card the unit will read.
    const QS = [['where', 'Where are you right now?', 'LOCATION'], ['what', 'What\'s happening?', 'NATURE'], ['weap', 'Does anyone have a weapon?', 'WEAPONS'], ['hurt', 'Is anyone hurt?', 'INJURIES'], ['look', 'What do they look like?', 'DESCRIPTION']];
    const take = (c, done2) => { const asked = [], card = {}, wep = c.p === 1 ? 'A knife, I think. He keeps waving something.' : 'No, no weapons. I don\'t think so.', said = { where: 'I\'m at ' + c.where + '. By the front.', what: ['I need somebody here. ', 'Can you send someone? ', 'Please, I need help. '][(c.title || '').length % 3] + 'It\'s ' + String(c.title || 'something').toLowerCase().replace(/ reported$/, '') + '.', weap: wep, hurt: c.p === 1 ? 'There\'s a man on the ground, he\'s moving.' : 'Nobody\'s hurt. Not yet.', look: 'Gray hoodie, tall. I can\'t see his face.' }, val = { where: c.where, what: c.title, weap: c.p === 1 ? 'Possible knife' : 'None seen', hurt: c.p === 1 ? 'One down, conscious' : 'None', look: 'Gray hoodie, tall' };
      const paint = (line) => { H.openModal('<div class="sceneHead p1"><b>911 · LINE 2 · CALL TAKER</b><h2>' + (asked.length < 3 ? 'Ask what the unit needs' : 'The line drops') + '</h2><p>Three questions before the line drops. ' + (asked.length ? (3 - asked.length) + ' left.' : 'The caller is talking fast.') + '</p></div><p class="ctSay">' + esc(line) + '</p>' +
        '<div class="ctCard">' + QS.map(([k, , lab]) => '<p class="' + (card[k] ? 'k' : '') + '"><i>' + lab + '</i><b>' + esc(card[k] || '—') + '</b></p>').join('') + '</div>' +
        (asked.length < 3 ? '<div class="ctQs">' + QS.filter(([k]) => asked.indexOf(k) < 0).map(([k, q]) => '<button type="button" class="woOpt" data-q="' + k + '">' + esc(q) + '</button>').join('') + '</div>' : '<div class="qAct"><button type="button" id="ctSend">Put it on the board</button></div>'));
        document.querySelectorAll('.ctQs [data-q]').forEach((b) => b.onclick = () => { const k = b.dataset.q; asked.push(k); card[k] = val[k]; H.beep(asked.length === 1 && k === 'where' ? 990 : 720, .05, 'triangle', .03); H.buzz('tap'); paint('Caller: "' + said[k] + '"' + (asked.length === 3 ? ' ...hello? Hello? (the line goes dead)' : '')); });
        const sb = document.getElementById('ctSend'); if (sb) sb.onclick = () => { const first = asked[0] === 'where', safe = asked.indexOf('weap') >= 0 || asked.indexOf('hurt') >= 0, ok = first && safe; c.taken = { asked, ok }; c.info = asked.filter((k) => k !== 'where' && k !== 'what').map((k) => QS.find((q) => q[0] === k)[2] + ': ' + val[k]).join(' · '); H.stat(ok ? 'callTakeGood' : 'callTake'); if (ok) H.award(15, 'a clean call card');
          H.radio('Velvet', ok ? 'Location first, then what keeps the unit safe. That\'s the card I want.' : !first ? 'Get the location first. If the line drops, an address is the one thing you can\'t do without.' : 'You got the address. Now ask what keeps the unit safe: weapons, anyone hurt.'); done2(); }; };
      paint('Caller: "Hello? Police? There\'s, he\'s, oh God, please send someone!"'); };
    const draw = (fb) => { const c = rounds[i], need = NEED.find(([re]) => re.test(c.l)); if (i === 0 && !c.taken && !fb && !H.noTake) { take(c, () => draw()); return; }
      H.openModal('<div class="sceneHead"><b>DISPATCH CENTER · CONSOLE 3</b><h2>' + (c.p === 1 ? '🚨 ' : '📻 ') + esc(c.title) + '</h2><p>' + esc(c.where) + (need ? '. ' + need[2] : '. Routine.') + ' Call ' + (i + 1) + ' of 3.</p></div>' +
        '<div class="dsUnits">' + list.map((u, k) => '<button type="button" data-u="' + k + '"' + (fb ? ' disabled' : '') + ' class="' + (u.busy ? 'busy' : '') + '"><b>' + UNIT[u.u][0] + ' ' + esc(u.name) + (u.real ? ' <em>online</em>' : '') + '</b><small>' + UNIT[u.u][1] + (u.rook ? ' · rookie' : '') + ' · ' + (u.busy ? 'on a call' : u.dist + (u.dist === 1 ? ' block' : ' blocks') + ' out') + '</small></button>').join('') + '</div>' +
        (fb ? '<p class="dsFb ' + (fb[0] ? 'ok' : 'no') + '">' + esc(fb[1]) + '</p><div class="qAct"><button type="button" id="dsNext">' + (i < 2 ? 'Next call' : 'Hand back the headset') + '</button></div>' : '<div class="qAct"><button type="button" class="ghost" id="dsQuit">Get up</button></div>'));
      document.querySelectorAll('.dsUnits [data-u]').forEach((b) => b.onclick = () => { const u = list[+b.dataset.u], r = judge(c, list, u); if (r[0]) good++; H.beep(r[0] ? 880 : 300, .08, 'triangle', .035); H.buzz(r[0] ? 'ok' : 'bad');
        if (u.real && !u.busy) send(u, c); else H.radio(u.name, r[0] ? 'Copy, en route to ' + c.where + '.' : 'Copy... en route.'); u.busy = true; draw(r); });
      const nx = document.getElementById('dsNext'); if (nx) nx.onclick = () => { i++; if (i < 3) { list.forEach((u) => { if (!u.real && Math.random() < .5) u.busy = false; u.dist = Math.max(1, Math.min(9, u.dist + (Math.random() < .5 ? -2 : 2))); }); draw(); } else finish(); };
      const q = document.getElementById('dsQuit'); if (q) q.onclick = () => { H.closeModal(); }; };
    const finish = () => { if (done) return; done = true; H.closeModal(); H.stat('dispatchSeats'); if (good) { H.award(good * 25, good === 3 ? 'clean routing' : 'dispatch'); H.stat('dispatchGood', good); }
      H.radio('Velvet', good === 3 ? 'Three for three. Nice routing. I might take a long lunch.' : good ? 'Not bad. ' + good + ' of 3 went to the right unit. It gets easier when you know the board.' : 'Everybody gets that chair wrong the first time. Check status, then distance, then what the call needs.'); };
    draw(); }
  // ---------- the inbox: calls other cadets route to you, and word when yours are taken ----------
  function send(u, c) { const n = H.net(); if (!n || !me) return; sent[u.id] = c.l; try { n.gset('mmo/dp/' + u.id + '/' + me, { x: c.x, y: c.y, l: c.l, d: H.outW().did || 0, p: c.p, c: S.cs, i: c.info || '', t: n.TS }); } catch (e) {} H.toast('🎧 Routed to ' + u.name + ': ' + c.l); }
  function online(uid) { if (me === uid) return; me = uid; if (stop) stop(); const n = H.net(); if (!n) return; stop = n.gon('mmo/dp/' + uid, inbox); }
  const seen = {};
  function inbox(v) { if (!v) return; Object.keys(v).forEach((from) => { const a = v[from]; if (!a || seen[from + (a.l || '') + (a.ok ? 'ok' : '')]) return; seen[from + (a.l || '') + (a.ok ? 'ok' : '')] = 1;
    if (a.ok) { if (sent[from]) { delete sent[from]; H.award(20, 'your routing was taken'); H.toast('🎧 ' + (a.c || 'A cadet') + ' took the call you routed.'); } return; } offer(from, a); }); }
  function offer(from, a) { const el = card('dpCard', 'coCard'), here = H.outW().did === a.d && !H.inside();
    el.innerHTML = '<div class="coTop"><b>🎧 DISPATCH · ' + esc(a.c || 'Cadet') + '</b></div><p>You\'re assigned: <b>' + esc(a.l) + '</b></p>' + (a.i ? '<p class="dpInfo">From the caller: ' + esc(a.i) + '</p>' : '') + '<div class="coBtns"><button type="button" id="dpYes">' + (here ? 'Copy, en route' : 'Can\'t, not on the street') + '</button><button type="button" class="ghost" id="dpNo">Decline</button></div>';
    el.hidden = false; el.classList.remove('in'); void el.offsetWidth; el.classList.add('in'); H.buzz('backup');
    el.querySelector('#dpNo').onclick = () => { el.hidden = true; };
    el.querySelector('#dpYes').onclick = () => { el.hidden = true; if (!here) return; H.squadCall({ x: a.x, y: a.y, l: a.l, p: a.p, d: a.d, by: 'dispatch' }, () => { H.award(30, 'dispatched call'); H.stat('dpTaken'); }); try { H.net().gset('mmo/dp/' + from + '/' + me, { ok: true, c: S.cs, t: H.net().TS }); } catch (e) {} }; }
  return { tick, open, online, judge, units };
}
